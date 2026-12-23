import { getServiceClient } from '@/lib/supabase';
import { verifyPayfastNotice } from '@/lib/payfast';
import { getOrder } from '@/lib/orders';
import { sendOrderEmails } from '@/lib/notify';

// PayFast calls this itself after a payment. It is the only thing that marks
// an order as paid; the customer landing on the thank-you page proves nothing.
export async function POST(request: Request) {
  const fields = await verifyPayfastNotice(await request.text());
  if (!fields) { console.error('PayFast notice refused: not genuine'); return new Response('refused', { status: 400 }); }

  const db = getServiceClient();
  const order = await getOrder(fields.m_payment_id || '');
  if (!db || !order) return new Response('unknown order', { status: 404 });

  if (fields.payment_status === 'COMPLETE') {
    if (Math.abs(Number(fields.amount_gross) * 100 - order.total_cents) > 1) {
      console.error(`PayFast notice refused: wrong amount for order ${order.id}`);
      return new Response('wrong amount', { status: 400 });
    }
    // PayFast repeats notices, so an order that is already paid or sent stays as it is.
    if (order.status === 'pending_payment' || order.status === 'cancelled') {
      const { data: changed, error } = await db.rpc('shop_set_order_status', { p_id: order.id, p_status: 'paid' });
      if (error) return new Response('try again', { status: 500 });
      if (changed) await sendOrderEmails(order, 'paid');
    }
  } else if (fields.payment_status === 'CANCELLED' && order.status === 'pending_payment') {
    const { error } = await db.rpc('shop_set_order_status', { p_id: order.id, p_status: 'cancelled' });
    if (error) return new Response('try again', { status: 500 });
  }
  return new Response('OK');
}
