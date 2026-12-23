import { getServiceClient } from './supabase';

export type OrderStatus = 'pending_payment' | 'paid' | 'eft_awaiting_proof' | 'fulfilled' | 'cancelled';
export type OrderItem = { product_name: string; unit_price_cents: number; quantity: number };
export type Order = {
  id: string; customer_name: string; customer_email: string; customer_phone: string; shipping_address: string;
  payment_method: 'payfast' | 'eft'; status: OrderStatus; total_cents: number; created_at: string; order_items: OrderItem[];
};

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending_payment: 'Waiting for PayFast', eft_awaiting_proof: 'Waiting for EFT', paid: 'Paid, ready to send',
  fulfilled: 'Sent', cancelled: 'Cancelled',
};
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getOrder(id: string): Promise<Order | null> {
  const db = getServiceClient();
  if (!db || !UUID.test(id)) return null;
  const { data } = await db.from('shop_orders').select('*, order_items:shop_order_items(*)').eq('id', id).maybeSingle();
  return data as Order | null;
}

export async function getRecentOrders(): Promise<Order[]> {
  const db = getServiceClient();
  if (!db) return [];
  const { data, error } = await db.from('shop_orders').select('*, order_items:shop_order_items(*)').order('created_at', { ascending: false }).limit(200);
  if (error) throw new Error(error.message);
  return data as Order[];
}
