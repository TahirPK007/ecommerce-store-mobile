import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { StripeProvider } from "@stripe/stripe-react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { colors } from "@/lib/theme";

const stripeKey = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? "";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StripeProvider
          publishableKey={stripeKey}
          merchantIdentifier="merchant.com.atelier"
        >
          <AuthProvider>
            <CartProvider>
              <StatusBar style="dark" />
              <Stack
                screenOptions={{
                  headerShown: false,
                  contentStyle: { backgroundColor: colors.cream },
                  headerStyle: { backgroundColor: colors.cream },
                  headerTintColor: colors.ink,
                  headerShadowVisible: false,
                  headerTitleStyle: { fontWeight: "600" },
                }}
              >
                <Stack.Screen name="(tabs)" />
                <Stack.Screen
                  name="product/[id]"
                  options={{ headerShown: true, title: "" }}
                />
                <Stack.Screen
                  name="checkout"
                  options={{ headerShown: true, title: "Checkout" }}
                />
                <Stack.Screen
                  name="login"
                  options={{
                    headerShown: true,
                    title: "Sign In",
                    presentation: "modal",
                  }}
                />
                <Stack.Screen
                  name="signup"
                  options={{
                    headerShown: true,
                    title: "Create Account",
                    presentation: "modal",
                  }}
                />
              </Stack>
            </CartProvider>
          </AuthProvider>
        </StripeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
