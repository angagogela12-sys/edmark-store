import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getOrder } from '@/lib/orders';
import { eftDetails, orderRef } from '@/lib/notify';
import { formatZAR } from '@/lib/products';
import AfterOrder from './AfterOrder';

export const metadata: Metadata = { title: 'Your order', robots: { index: false }, referrer: 'no-referrer' };

export default async function OrderConfirmationPage({ params }: { params: Promise<{ id: string }> }) {
  const order = await getOrder((await params).id);
  if (!order) notFound();
  const heading = { pending_payment: 'Checking your payment.', eft_awaiting_proof: 'Thank you. One last step.', paid: 'Thank you. It is all paid.', fulfilled: 'Your order is on its way.', cancelled: 'This order was cancelled.' }[order.status];

  return (
    <div className="page pt-10 sm:pt-16 pb-24 max-w-4xl">
      <AfterOrder waiting={order.status === 'pending_payment'} clearCart={order.status !== 'cancelled'} />
      <h1 className="display">{heading}</h1>
      <p className="mt-6 text-lg">Order reference <strong className="font-semibold">{orderRef(order.id)}</strong></p>
      {order.status === 'pending_payment' && <p className="mt-3 text-soft max-w-[60ch]">PayFast usually confirms within a minute, and this page updates by itself. Please don&rsquo;t pay twice.</p>}
      {order.status === 'eft_awaiting_proof' && (
        <div className="mt-8 bg-mist rounded-[28px] p-6 sm:p-8">
          <p>Please pay <strong className="font-semibold">{formatZAR(order.total_cents)}</strong> and use <strong className="font-semibold">{orderRef(order.id)}</strong> as the reference. Then send us your proof of payment.</p>
          <p className="mt-4 whitespace-pre-line">{eftDetails() || 'We will contact you with the bank details.'}</p>
        </div>
      )}
      <div className="mt-10 border-t border-line pt-6">
        {order.order_items.map((i) => <p key={i.product_name} className="flex justify-between gap-4 py-1.5"><span>{i.quantity} &times; {i.product_name}</span><span>{formatZAR(i.unit_price_cents * i.quantity)}</span></p>)}
        <p className="flex justify-between gap-4 pt-4 mt-4 border-t border-line font-medium"><span>Total</span><span>{formatZAR(order.total_cents)}</span></p>
      </div>
      <Link href="/shop" className="btn-quiet mt-10">Back to the shop</Link>
    </div>
  );
}
