import { supabase } from "./supabase";
import type { Product } from "./types";

type ProductRow = {
  id: string;
  name: string;
  price: number | string;
  category: Product["category"];
  description: string | null;
  image: string | null;
  featured: boolean | null;
};

function mapRow(row: ProductRow): Product {
  return {
    id: String(row.id),
    name: row.name,
    price: Number(row.price),
    category: row.category,
    description: row.description ?? "",
    image: row.image ?? "",
    featured: row.featured ?? false,
  };
}

export async function fetchProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data as ProductRow[]).map(mapRow);
}

export async function fetchProductById(id: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data ? mapRow(data as ProductRow) : null;
}
