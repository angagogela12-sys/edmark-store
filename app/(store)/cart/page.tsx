'use client';

import Link from 'next/link';
import { useCart } from '@/components/CartContext';
import CartLines from '@/components/CartLines';
import { formatZAR } from '@/lib/catalogue';

export default function CartPage() {
  const { lines, totalCents, ready } = useCart();
  if (!ready) return <div className="min-h-[60vh]" />;
  if (!lines.length) return (
    <div className="page py-20 sm:py-28 min-h-[60vh]"><h1 className="display">Your cart is empty.</h1><Link href="/shop" className="btn mt-10">Shop everything</Link></div>
  );
  return (
    <div className="page pt-10 sm:pt-16 pb-24 sm:pb-32">
      <h1 className="display mb-10 sm:mb-14">Your cart</h1>
      <div className="grid lg:grid-cols-[1.35fr_1fr] gap-12 lg:gap-24 items-start">
        <div className="border-y border-line"><CartLines /></div>
        <div className="soft bg-mist p-6 sm:p-9 lg:sticky lg:top-28">
          <p className="flex justify-between gap-4 text-2xl"><span>Total</span><span className="tabular-nums">{formatZAR(totalCents)}</span></p>
          <p className="mt-4 text-soft">You choose Cape Town delivery or PEP PAXI collection in the next step.</p>
          <Link href="/checkout" className="btn w-full mt-7">Go to checkout</Link>
          <Link href="/shop" className="link block text-center mt-3 py-2">Keep shopping</Link>
        </div>
      </div>
    </div>
  );
}
