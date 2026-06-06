export type Category = "Men" | "Women" | "Accessories";

export type Product = {
  id: string;
  name: string;
  price: number;
  category: Category;
  description: string;
  image: string;
  featured: boolean;
};

export type CartItem = Product & { quantity: number };

export type OrderItem = {
  name?: string;
  quantity?: number;
  amount_total?: number;
};

export type Order = {
  id: string;
  amount_total: number;
  status: string;
  items: OrderItem[];
  created_at: string;
};

export const CATEGORIES = ["All", "Men", "Women", "Accessories"] as const;
