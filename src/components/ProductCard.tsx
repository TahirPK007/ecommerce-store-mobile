import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { colors, radius, spacing } from "@/lib/theme";

export default function ProductCard({ product }: { product: Product }) {
  const router = useRouter();

  return (
    <Pressable
      style={styles.card}
      onPress={() => router.push(`/product/${product.id}`)}
    >
      <View style={styles.imageWrap}>
        <Image
          source={{ uri: product.image }}
          style={styles.image}
          contentFit="cover"
          transition={200}
        />
      </View>
      <Text style={styles.category}>{product.category.toUpperCase()}</Text>
      <Text style={styles.name} numberOfLines={1}>
        {product.name}
      </Text>
      <Text style={styles.price}>{formatPrice(product.price)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
  },
  imageWrap: {
    aspectRatio: 3 / 4,
    borderRadius: radius.lg,
    overflow: "hidden",
    backgroundColor: colors.sand,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  category: {
    marginTop: spacing.sm,
    fontSize: 10,
    letterSpacing: 1,
    color: colors.muted,
  },
  name: {
    marginTop: 2,
    fontSize: 14,
    fontWeight: "500",
    color: colors.ink,
  },
  price: {
    marginTop: 2,
    fontSize: 14,
    color: colors.ink,
  },
});
