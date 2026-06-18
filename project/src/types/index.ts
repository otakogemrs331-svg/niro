export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'cancelled';
export type DiscountType = 'percentage' | 'fixed';
export type PostCategory = 'trail-review' | 'reading-list' | 'editorial';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
}

export interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  is_admin: boolean;
  updated_at: string | null;
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  author: string;
  genre: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  category_id: string | null;
  theme_tags: string[];
  images: string[];
  created_at: string;
  updated_at: string | null;
  category?: Category;
}

export interface DiscountCode {
  id: string;
  code: string;
  type: DiscountType;
  value: number;
  active: boolean;
  max_uses: number | null;
  uses_count: number;
  created_at: string;
  updated_at: string | null;
}

export interface Order {
  id: string;
  user_id: string | null;
  status: OrderStatus;
  subtotal: number;
  discount_code_id: string | null;
  discount_amount: number;
  tax: number;
  shipping: number;
  total_amount: number;
  shipping_address_line1: string;
  shipping_address_line2: string | null;
  shipping_city: string;
  shipping_state: string;
  shipping_postal_code: string;
  shipping_country: string;
  created_at: string;
  updated_at: string | null;
  profile?: Profile;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  quantity: number;
  price_at_purchase: number;
  created_at: string;
  product?: Product;
}

export interface InventoryLog {
  id: string;
  product_id: string;
  change_amount: number;
  reason: string;
  created_by: string | null;
  created_at: string;
  product?: Product;
  creator?: Profile;
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  category: PostCategory;
  published_at: string | null;
  cover_image: string | null;
  author_id: string | null;
  created_at: string;
  updated_at: string | null;
  author?: Profile;
}

export interface AnalyticsData {
  totalRevenue: number;
  orderCount: number;
  pendingOrders: number;
  lowStockProducts: number;
  revenueByDay: { date: string; revenue: number }[];
  ordersByStatus: { status: string; count: number }[];
}
