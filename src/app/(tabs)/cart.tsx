import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";
import { colors, radius, spacing } from "@/lib/theme";

export default function CartScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { items, updateQuantity, removeItem, totalPrice } = useCart();

  const shipping = totalPrice > 150 || totalPrice === 0 ? 0 : 9.99;

  if (items.length === 0) {
    return (
      <View style={[styles.empty, { paddingTop: insets.top }]}>
        <Ionicons name="bag-outline" size={48} color={colors.muted} />
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Pressable
          style={styles.shopBtn}
          onPress={() => router.push("/(tabs)")}
        >
          <Text style={styles.shopBtnText}>Continue Shopping</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Text style={styles.title}>Shopping Cart</Text>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.lg }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.itemRow}>
            <Image
              source={{ uri: item.image }}
              style={styles.itemImage}
              contentFit="cover"
            />
            <View style={styles.itemBody}>
              <Text style={styles.itemName} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.itemPrice}>
                {formatPrice(item.price * item.quantity)}
              </Text>
              <View style={styles.itemControls}>
                <View style={styles.stepper}>
                  <Pressable
                    onPress={() => updateQuantity(item.id, item.quantity - 1)}
                    style={styles.stepBtn}
                  >
                    <Ionicons name="remove" size={16} color={colors.ink} />
                  </Pressable>
                  <Text style={styles.qty}>{item.quantity}</Text>
                  <Pressable
                    onPress={() => updateQuantity(item.id, item.quantity + 1)}
                    style={styles.stepBtn}
                  >
                    <Ionicons name="add" size={16} color={colors.ink} />
                  </Pressable>
                </View>
                <Pressable onPress={() => removeItem(item.id)}>
                  <Ionicons name="trash-outline" size={18} color={colors.muted} />
                </Pressable>
              </View>
            </View>
          </View>
        )}
      />

      <View style={[styles.summary, { paddingBottom: insets.bottom + spacing.md }]}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryMuted}>Subtotal</Text>
          <Text style={styles.summaryValue}>{formatPrice(totalPrice)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryMuted}>Shipping</Text>
          <Text style={styles.summaryValue}>
            {shipping === 0 ? "Free" : formatPrice(shipping)}
          </Text>
        </View>
        <View style={[styles.summaryRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>
            {formatPrice(totalPrice + shipping)}
          </Text>
        </View>
        <Pressable
          style={styles.checkoutBtn}
          onPress={() => router.push("/checkout")}
        >
          <Text style={styles.checkoutText}>Proceed to Checkout</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.ink,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
    backgroundColor: colors.cream,
  },
  emptyTitle: { fontSize: 20, fontWeight: "600", color: colors.ink },
  shopBtn: {
    marginTop: spacing.sm,
    backgroundColor: colors.ink,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  shopBtnText: { color: colors.cream, fontWeight: "600" },
  itemRow: {
    flexDirection: "row",
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemImage: {
    width: 80,
    height: 100,
    borderRadius: radius.md,
    backgroundColor: colors.sand,
  },
  itemBody: { flex: 1, justifyContent: "space-between" },
  itemName: { fontSize: 15, fontWeight: "500", color: colors.ink },
  itemPrice: { marginTop: 2, fontSize: 14, color: colors.ink },
  itemControls: {
    marginTop: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
  },
  stepBtn: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  qty: { minWidth: 28, textAlign: "center" },
  summary: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: colors.sand,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: spacing.xs,
  },
  summaryMuted: { color: colors.muted },
  summaryValue: { color: colors.ink },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: spacing.xs,
    paddingTop: spacing.sm,
  },
  totalLabel: { fontSize: 16, fontWeight: "700", color: colors.ink },
  totalValue: { fontSize: 16, fontWeight: "700", color: colors.ink },
  checkoutBtn: {
    marginTop: spacing.md,
    backgroundColor: colors.ink,
    borderRadius: radius.pill,
    paddingVertical: spacing.lg,
    alignItems: "center",
  },
  checkoutText: { color: colors.cream, fontSize: 16, fontWeight: "600" },
});
