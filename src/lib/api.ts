import { Platform } from "react-native";
import { supabase } from "./supabase";
import type { CartItem } from "./types";

// Resolve the backend base URL. Defaults to the configured (deployed) API, with
// a platform-aware localhost fallback for running against a local Next dev server.
function resolveBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (fromEnv && fromEnv.length > 0) return fromEnv.replace(/\/$/, "");
  return Platform.OS === "android"
    ? "http://10.0.2.2:3000"
    : "http://localhost:3000";
}

export const API_BASE_URL = resolveBaseUrl();

type PaymentIntentResponse = {
  clientSecret: string;
  publishableKey: string;
  amount: number;
};

// Asks the backend to create a Stripe PaymentIntent for the current cart.
// Sends the Supabase access token so the order links to the signed-in user.
export async function createPaymentIntent(
  items: CartItem[]
): Promise<PaymentIntentResponse> {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const res = await fetch(`${API_BASE_URL}/api/payment-intent`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(session?.access_token
        ? { Authorization: `Bearer ${session.access_token}` }
        : {}),
    },
    body: JSON.stringify({
      items: items.map((i) => ({ id: i.id, quantity: i.quantity })),
    }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data?.error ?? "Failed to start payment.");
  return data as PaymentIntentResponse;
}

// Records the order right after a successful payment (backstop for the webhook).
export async function confirmOrder(paymentIntentId: string): Promise<void> {
  try {
    await fetch(`${API_BASE_URL}/api/orders/confirm`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ payment_intent_id: paymentIntentId }),
    });
  } catch {
    // Non-blocking — the Stripe webhook is the production backstop.
  }
}
