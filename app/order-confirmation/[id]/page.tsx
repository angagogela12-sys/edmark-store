import Link from 'next/link';

export default async function OrderConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ payment?: string }>;
}) {
  const { id } = await params;
  const { payment } = await searchParams;
  const paidViaPayfast = payment === 'success';

  return (
    <div className="max-w-2xl mx-auto px-6 py-20 text-center">
      <div className="w-16 h-16 rounded-sm bg-sand flex items-center justify-center mx-auto mb-6">
        <span className="text-forest text-2xl">✓</span>
      </div>
      <h1 className="font-display text-3xl text-forest mb-4">Thank you for your order</h1>
      <p className="text-ink/70 mb-2">Order reference: {id.slice(0, 8)}</p>
      <p className="text-ink/70 mb-8">
        {paidViaPayfast
          ? 'Your PayFast payment was received. We\u2019ll be in touch to arrange delivery or collection.'
          : 'Your order has been placed. If you chose EFT, please send proof of payment to confirm your order.'}
      </p>
      <Link
        href="/shop"
        className="inline-block bg-forest text-cream px-6 py-3 rounded-sm font-medium hover:bg-forest/90 focus-ring"
      >
        Continue shopping
      </Link>
    </div>
  );
}
