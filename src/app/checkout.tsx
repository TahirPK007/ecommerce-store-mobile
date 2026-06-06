import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useStripe } from "@stripe/stripe-react-native";
import { Ionicons } from "@expo/vector-icons";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { createPaymentIntent, confirmOrder } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { colors, radius, spacing } from "@/lib/theme";

export default function CheckoutScreen() {
  const router = useRouter();
  const { items, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const shipping = totalPrice > 150 ? 0 : 9.99;

  async function handlePay() {
    setLoading(true);
    try {
      const { clientSecret } = await createPaymentIntent(items);

      const { error: initError } = await initPaymentSheet({
        merchantDisplayName: "Atelier",
        paymentIntentClientSecret: clientSecret,
        defaultBillingDetails: user?.email
          ? { email: user.email }
          : undefined,
        allowsDelayedPaymentMethods: false,
      });
      if (initError) throw new Error(initError.message);

      const { error: sheetError } = await presentPaymentSheet();
      if (sheetError) {
        // User cancelled or payment failed — not a hard error.
        setLoading(false);
        return;
      }

      // Payment succeeded — record the order (webhook is the prod backstop).
      const paymentIntentId = clientSecret.split("_secret")[0];
      await confirmOrder(paymentIntentId);
      clearCart();
      setDone(true);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Payment failed.";
      // Surface error inline via simple alert-style state.
      alert(message);
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <View style={styles.success}>
        <Ionicons name="checkmark-circle" size={72} color={colors.accent} />
        <Text style={styles.successTitle}>Thank you!</Text>
        <Text style={styles.successText}>
          Your order has been placed. This is a test-mode order — no real charge
          was made.
        </Text>
        <Pressable
          style={styles.primaryBtn}
          onPress={() => router.replace("/(tabs)")}
        >
          <Text style={styles.primaryBtnText}>Continue Shopping</Text>
        </Pressable>
        <Pressable onPress={() => router.replace("/(tabs)/account")}>
          <Text style={styles.link}>View my orders</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg }}>
        <Text style={styles.heading}>Order Summary</Text>
        {items.map((item) => (
          <View key={item.id} style={styles.row}>
            <Text style={styles.rowText} numberOfLines={1}>
              {item.name} × {item.quantity}
            </Text>
            <Text style={styles.rowText}>
              {formatPrice(item.price * item.quantity)}
            </Text>
          </View>
        ))}
        <View style={[styles.row, styles.divider]}>
          <Text style={styles.muted}>Shipping</Text>
          <Text style={styles.rowText}>
            {shipping === 0 ? "Free" : formatPrice(shipping)}
          </Text>
        </View>
        <View style={[styles.row, styles.divider]}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalLabel}>
            {formatPrice(totalPrice + shipping)}
          </Text>
        </View>

        {!user && (
          <Text style={styles.note}>
            You&apos;re checking out as a guest. Sign in to track this order in
            your account.
          </Text>
        )}

        <Text style={styles.testNote}>
          Test card: 4242 4242 4242 4242 · any future date · any CVC
        </Text>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={[styles.primaryBtn, loading && { opacity: 0.6 }]}
          onPress={handlePay}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={colors.cream} />
          ) : (
            <Text style={styles.primaryBtnText}>
              Pay {formatPrice(totalPrice + shipping)}
            </Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  heading: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.ink,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: spacing.sm,
  },
  rowText: { color: colors.ink, flexShrink: 1 },
  muted: { color: colors.muted },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  totalLabel: { fontSize: 16, fontWeight: "700", color: colors.ink },
  note: {
    marginTop: spacing.lg,
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
  },
  testNote: {
    marginTop: spacing.lg,
    color: colors.muted,
    fontSize: 12,
  },
  footer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  primaryBtn: {
    backgroundColor: colors.ink,
    borderRadius: radius.pill,
    paddingVertical: spacing.lg,
    alignItems: "center",
    minWidth: 200,
  },
  primaryBtnText: { color: colors.cream, fontSize: 16, fontWeight: "600" },
  success: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xl,
    gap: spacing.md,
    backgroundColor: colors.cream,
  },
  successTitle: { fontSize: 26, fontWeight: "700", color: colors.ink },
  successText: {
    textAlign: "center",
    color: colors.muted,
    lineHeight: 21,
    marginBottom: spacing.md,
  },
  link: { color: colors.accent, fontWeight: "600", marginTop: spacing.sm },
});
