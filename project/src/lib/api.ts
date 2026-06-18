import { supabase } from './supabase';
import type {
  Category, Product, Order, OrderItem, DiscountCode,
  InventoryLog, Post, AnalyticsData, OrderStatus
} from '../types';
import {
  mockCategories, mockProducts, mockOrders, mockOrderItems,
  mockDiscountCodes, mockInventoryLogs, mockPosts, mockProfiles
} from './mockData';

const useMock = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL === 'your-supabase-url';

// ── Categories ──────────────────────────────────────────────────────────────

export async function fetchCategories(): Promise<Category[]> {
  if (useMock) return mockCategories;
  const { data, error } = await supabase.from('categories').select('*').order('name');
  if (error) throw error;
  return data as Category[];
}

export async function createCategory(payload: Omit<Category, 'id' | 'created_at'>): Promise<Category> {
  if (useMock) {
    const item: Category = { ...payload, id: crypto.randomUUID(), created_at: new Date().toISOString() };
    mockCategories.push(item);
    return item;
  }
  const { data, error } = await supabase.from('categories').insert(payload).select().single();
  if (error) throw error;
  return data as Category;
}

export async function updateCategory(id: string, payload: Partial<Category>): Promise<Category> {
  if (useMock) {
    const idx = mockCategories.findIndex(c => c.id === id);
    if (idx === -1) throw new Error('Not found');
    mockCategories[idx] = { ...mockCategories[idx], ...payload };
    return mockCategories[idx];
  }
  const { data, error } = await supabase.from('categories').update(payload).eq('id', id).select().single();
  if (error) throw error;
  return data as Category;
}

export async function deleteCategory(id: string): Promise<void> {
  if (useMock) {
    const idx = mockCategories.findIndex(c => c.id === id);
    if (idx !== -1) mockCategories.splice(idx, 1);
    return;
  }
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw error;
}

// ── Products ─────────────────────────────────────────────────────────────────

export async function fetchProducts(): Promise<Product[]> {
  if (useMock) {
    return mockProducts.map(p => ({
      ...p,
      category: mockCategories.find(c => c.id === p.category_id),
    }));
  }
  const { data, error } = await supabase
    .from('products')
    .select('*, category:categories(*)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as Product[];
}

export async function createProduct(payload: Omit<Product, 'id' | 'created_at' | 'updated_at' | 'category'>): Promise<Product> {
  if (useMock) {
    const item: Product = { ...payload, id: crypto.randomUUID(), created_at: new Date().toISOString(), updated_at: null };
    mockProducts.push(item);
    return item;
  }
  const { data, error } = await supabase.from('products').insert(payload).select().single();
  if (error) throw error;
  return data as Product;
}

export async function updateProduct(id: string, payload: Partial<Omit<Product, 'category'>>): Promise<Product> {
  if (useMock) {
    const idx = mockProducts.findIndex(p => p.id === id);
    if (idx === -1) throw new Error('Not found');
    mockProducts[idx] = { ...mockProducts[idx], ...payload, updated_at: new Date().toISOString() };
    return mockProducts[idx];
  }
  const { data, error } = await supabase
    .from('products')
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as Product;
}

export async function deleteProduct(id: string): Promise<void> {
  if (useMock) {
    const idx = mockProducts.findIndex(p => p.id === id);
    if (idx !== -1) mockProducts.splice(idx, 1);
    return;
  }
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) throw error;
}

// ── Orders ────────────────────────────────────────────────────────────────────

export async function fetchOrders(): Promise<Order[]> {
  if (useMock) {
    return mockOrders.map(o => ({
      ...o,
      profile: mockProfiles.find(p => p.id === o.user_id),
    }));
  }
  const { data, error } = await supabase
    .from('orders')
    .select('*, profile:profiles(*)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as Order[];
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
  if (useMock) {
    const idx = mockOrders.findIndex(o => o.id === id);
    if (idx !== -1) {
      mockOrders[idx].status = status;
      mockOrders[idx].updated_at = new Date().toISOString();
    }
    return;
  }
  const { error } = await supabase
    .from('orders')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
}

export async function fetchOrderItems(orderId: string): Promise<OrderItem[]> {
  if (useMock) {
    return mockOrderItems
      .filter(i => i.order_id === orderId)
      .map(i => ({ ...i, product: mockProducts.find(p => p.id === i.product_id) }));
  }
  const { data, error } = await supabase
    .from('order_items')
    .select('*, product:products(*)')
    .eq('order_id', orderId);
  if (error) throw error;
  return data as OrderItem[];
}

// ── Discount Codes ────────────────────────────────────────────────────────────

export async function fetchDiscountCodes(): Promise<DiscountCode[]> {
  if (useMock) return [...mockDiscountCodes];
  const { data, error } = await supabase
    .from('discount_codes')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as DiscountCode[];
}

export async function createDiscountCode(payload: Omit<DiscountCode, 'id' | 'created_at' | 'updated_at' | 'uses_count'>): Promise<DiscountCode> {
  if (useMock) {
    const item: DiscountCode = { ...payload, id: crypto.randomUUID(), uses_count: 0, created_at: new Date().toISOString(), updated_at: null };
    mockDiscountCodes.push(item);
    return item;
  }
  const { data, error } = await supabase.from('discount_codes').insert(payload).select().single();
  if (error) throw error;
  return data as DiscountCode;
}

export async function updateDiscountCode(id: string, payload: Partial<DiscountCode>): Promise<DiscountCode> {
  if (useMock) {
    const idx = mockDiscountCodes.findIndex(d => d.id === id);
    if (idx === -1) throw new Error('Not found');
    mockDiscountCodes[idx] = { ...mockDiscountCodes[idx], ...payload, updated_at: new Date().toISOString() };
    return mockDiscountCodes[idx];
  }
  const { data, error } = await supabase
    .from('discount_codes')
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as DiscountCode;
}

export async function deleteDiscountCode(id: string): Promise<void> {
  if (useMock) {
    const idx = mockDiscountCodes.findIndex(d => d.id === id);
    if (idx !== -1) mockDiscountCodes.splice(idx, 1);
    return;
  }
  const { error } = await supabase.from('discount_codes').delete().eq('id', id);
  if (error) throw error;
}

// ── Inventory Logs ────────────────────────────────────────────────────────────

export async function fetchInventoryLogs(): Promise<InventoryLog[]> {
  if (useMock) {
    return mockInventoryLogs.map(l => ({
      ...l,
      product: mockProducts.find(p => p.id === l.product_id),
      creator: mockProfiles.find(p => p.id === l.created_by),
    }));
  }
  const { data, error } = await supabase
    .from('inventory_logs')
    .select('*, product:products(*), creator:profiles(*)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as InventoryLog[];
}

export async function createInventoryLog(payload: Omit<InventoryLog, 'id' | 'created_at' | 'product' | 'creator'>): Promise<InventoryLog> {
  if (useMock) {
    const item: InventoryLog = { ...payload, id: crypto.randomUUID(), created_at: new Date().toISOString() };
    mockInventoryLogs.unshift(item);
    const prod = mockProducts.find(p => p.id === payload.product_id);
    if (prod) prod.stock = Math.max(0, prod.stock + payload.change_amount);
    return item;
  }
  const { data, error } = await supabase.from('inventory_logs').insert(payload).select().single();
  if (error) throw error;
  return data as InventoryLog;
}

// ── Posts ─────────────────────────────────────────────────────────────────────

export async function fetchPosts(): Promise<Post[]> {
  if (useMock) {
    return mockPosts.map(p => ({
      ...p,
      author: mockProfiles.find(prof => prof.id === p.author_id),
    }));
  }
  const { data, error } = await supabase
    .from('posts')
    .select('*, author:profiles(*)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as Post[];
}

export async function createPost(payload: Omit<Post, 'id' | 'created_at' | 'updated_at' | 'author'>): Promise<Post> {
  if (useMock) {
    const item: Post = { ...payload, id: crypto.randomUUID(), created_at: new Date().toISOString(), updated_at: null };
    mockPosts.unshift(item);
    return item;
  }
  const { data, error } = await supabase.from('posts').insert(payload).select().single();
  if (error) throw error;
  return data as Post;
}

export async function updatePost(id: string, payload: Partial<Omit<Post, 'author'>>): Promise<Post> {
  if (useMock) {
    const idx = mockPosts.findIndex(p => p.id === id);
    if (idx === -1) throw new Error('Not found');
    mockPosts[idx] = { ...mockPosts[idx], ...payload, updated_at: new Date().toISOString() };
    return mockPosts[idx];
  }
  const { data, error } = await supabase
    .from('posts')
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as Post;
}

export async function deletePost(id: string): Promise<void> {
  if (useMock) {
    const idx = mockPosts.findIndex(p => p.id === id);
    if (idx !== -1) mockPosts.splice(idx, 1);
    return;
  }
  const { error } = await supabase.from('posts').delete().eq('id', id);
  if (error) throw error;
}

// ── Analytics ─────────────────────────────────────────────────────────────────

export async function fetchAnalytics(): Promise<AnalyticsData> {
  const orders = await fetchOrders();
  const products = await fetchProducts();

  const activeOrders = orders.filter(o => o.status !== 'cancelled');
  const totalRevenue = activeOrders.reduce((sum, o) => sum + Number(o.total_amount), 0);
  const pendingOrders = orders.filter(o => o.status === 'pending').length;
  const lowStockProducts = products.filter(p => p.stock < 10).length;

  const revenueByDay = buildRevenueByDay(activeOrders);
  const ordersByStatus = (['pending', 'paid', 'shipped', 'cancelled'] as OrderStatus[]).map(s => ({
    status: s,
    count: orders.filter(o => o.status === s).length,
  }));

  return { totalRevenue, orderCount: orders.length, pendingOrders, lowStockProducts, revenueByDay, ordersByStatus };
}

function buildRevenueByDay(orders: Order[]): { date: string; revenue: number }[] {
  const map = new Map<string, number>();
  orders.forEach(o => {
    const d = o.created_at.slice(0, 10);
    map.set(d, (map.get(d) ?? 0) + Number(o.total_amount));
  });
  return Array.from(map.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-14)
    .map(([date, revenue]) => ({ date, revenue }));
}
