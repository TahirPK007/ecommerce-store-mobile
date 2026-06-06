import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { formatPrice } from "@/lib/format";
import type { Order } from "@/lib/types";
import { colors, radius, spacing } from "@/lib/theme";

export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, loading, signOut } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!user) {
        setOrders([]);
        return;
      }
      let active = true;
      setOrdersLoading(true);
      supabase
        .from("orders")
        .select("id, amount_total, status, items, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .then(({ data }) => {
          if (active) {
            setOrders((data as Order[]) ?? []);
            setOrdersLoading(false);
          }
        });
      return () => {
        active = false;
      };
    }, [user])
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.ink} />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <Ionicons name="person-circle-outline" size={64} color={colors.muted} />
        <Text style={styles.signedOutTitle}>Your Account</Text>
        <Text style={styles.muted}>Sign in to view orders and check out faster.</Text>
        <Pressable style={styles.btn} onPress={() => router.push("/login")}>
          <Text style={styles.btnText}>Sign In</Text>
        </Pressable>
        <Pressable onPress={() => router.push("/signup")}>
          <Text style={styles.link}>Create an account</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <FlatList
        data={orders}
        keyExtractor={(o) => o.id}
        contentContainerStyle={{ padding: spacing.lg }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            <Text style={styles.title}>My Account</Text>
            <View style={styles.profileCard}>
              <Text style={styles.profileLabel}>Signed in as</Text>
              <Text style={styles.profileEmail}>{user.email}</Text>
              <Pressable style={styles.signOutBtn} onPress={signOut}>
                <Text style={styles.signOutText}>Sign Out</Text>
              </Pressable>
            </View>
            <Text style={styles.sectionTitle}>My Orders</Text>
            {ordersLoading && (
              <ActivityIndicator
                style={{ marginTop: spacing.lg }}
                color={colors.ink}
              />
            )}
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.orderCard}>
            <View style={styles.orderRow}>
              <Text style={styles.orderDate}>
                {new Date(item.created_at).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </Text>
              <Text style={styles.orderTotal}>
                {formatPrice(Number(item.amount_total))}
              </Text>
            </View>
            <Text style={styles.orderItems} numberOfLines={2}>
              {(item.items ?? [])
                .map((i) => `${i.name} ×${i.quantity}`)
                .join(", ") || "—"}
            </Text>
            <Text style={styles.orderStatus}>{item.status.toUpperCase()}</Text>
          </View>
        )}
        ListEmptyComponent={
          !ordersLoading ? (
            <Text style={styles.muted}>You haven&apos;t placed any orders yet.</Text>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    padding: spacing.xl,
    backgroundColor: colors.cream,
  },
  muted: { color: colors.muted, textAlign: "center" },
  signedOutTitle: { fontSize: 22, fontWeight: "700", color: colors.ink },
  title: { fontSize: 28, fontWeight: "700", color: colors.ink },
  profileCard: {
    marginTop: spacing.lg,
    backgroundColor: colors.sand,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  profileLabel: { fontSize: 12, color: colors.muted },
  profileEmail: {
    marginTop: 2,
    fontSize: 16,
    fontWeight: "600",
    color: colors.ink,
  },
  signOutBtn: {
    marginTop: spacing.lg,
    borderWidth: 1,
    borderColor: colors.ink,
    borderRadius: radius.pill,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  signOutText: { color: colors.ink, fontWeight: "600" },
  sectionTitle: {
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
    fontSize: 20,
    fontWeight: "700",
    color: colors.ink,
  },
  orderCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  orderRow: { flexDirection: "row", justifyContent: "space-between" },
  orderDate: { fontWeight: "600", color: colors.ink },
  orderTotal: { fontWeight: "700", color: colors.ink },
  orderItems: { marginTop: spacing.xs, color: colors.muted, fontSize: 13 },
  orderStatus: {
    marginTop: spacing.sm,
    fontSize: 11,
    letterSpacing: 1,
    color: colors.accent,
  },
  btn: {
    marginTop: spacing.md,
    backgroundColor: colors.ink,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  btnText: { color: colors.cream, fontWeight: "600" },
  link: { color: colors.accent, fontWeight: "500", marginTop: spacing.sm },
});
