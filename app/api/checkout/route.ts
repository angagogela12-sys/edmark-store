import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { getServiceClient } from '@/lib/supabase';
import { buildPayfastFields, payfastProcessUrl } from '@/lib/payfast';
import { sendOrderNotification } from '@/lib/notify';

type CheckoutLine = {
  productId: string;
  name: string;
  unitPriceCents: number;
  quantity: number;
};

export async function POST(request: Request) {
  const body = await request.json();
  const {
    customerName,
    customerEmail,
    customerPhone,
    shippingAddress,
    paymentMethod,
    lines,
  }: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    shippingAddress: string;
    paymentMethod: 'payfast' | 'eft';
    lines: CheckoutLine[];
  } = body;

  if (!customerName || !customerEmail || !customerPhone || !shippingAddress || !lines?.length) {
    return NextResponse.json({ error: 'Missing required order details.' }, { status: 400 });
  }

  const totalCents = lines.reduce((sum, l) => sum + l.unitPriceCents * l.quantity, 0);
  const orderId = randomUUID();

  const service = getServiceClient();
  if (service) {
    const { error: orderError } = await service.from('orders').insert({
      id: orderId,
      customer_name: customerName,
      customer_email: customerEmail,
      customer_phone: customerPhone,
      shipping_address: shippingAddress,
      payment_method: paymentMethod,
      status: paymentMethod === 'eft' ? 'eft_awaiting_proof' : 'pending_payment',
      total_cents: totalCents,
    });
    if (orderError) {
      return NextResponse.json({ error: 'Could not save the order.' }, { status: 500 });
    }

    const itemRows = lines.map((l) => ({
      order_id: orderId,
      product_id: l.productId,
      product_name: l.name,
      unit_price_cents: l.unitPriceCents,
      quantity: l.quantity,
    }));
    await service.from('order_items').insert(itemRows);
  }
  // In demo mode (no Supabase configured) the order still flows through
  // checkout and notification, it's just not persisted to a database.

  await sendOrderNotification({
    orderId,
    customerName,
    customerEmail,
    customerPhone,
    shippingAddress,
    paymentMethod,
    totalCents,
    lines,
  });

  if (paymentMethod === 'payfast') {
    const payfastFields = buildPayfastFields({
      orderId,
      amountCents: totalCents,
      itemName: `Rooted Wellness order ${orderId.slice(0, 8)}`,
      customerEmail,
      customerFirstName: customerName.split(' ')[0] || customerName,
    });
    return NextResponse.json({
      orderId,
      payfastFields,
      payfastProcessUrl: payfastProcessUrl(),
    });
  }

  return NextResponse.json({ orderId });
}
