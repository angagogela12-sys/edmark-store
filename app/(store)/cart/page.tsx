'use client';

import Link from 'next/link';
import { useCart } from '@/components/CartContext';
import Quantity from '@/components/Quantity';
import { formatZAR } from '@/lib/catalogue';

export default function CartPage() {
  const { lines, updateQuantity, removeItem, totalCents, ready } = useCart();
  if (!ready) return <div className="min-h-[60vh]" />;
  if (!lines.length) return (
    <div className="page py-20 min-h-[60vh]"><h1 className="display">Your cart is empty.</h1><Link href="/shop" className="btn mt-8">Shop everything</Link></div>
  );
  return (
    <div className="page pt-10 sm:pt-16 pb-24 max-w-4xl">
      <h1 className="display mb-10">Your cart</h1>
      <ul className="divide-y divide-line border-y border-line">
        {lines.map((l) => (
          <li key={l.productId} className="py-6 flex flex-wrap items-center gap-x-8 gap-y-3">
            <div className="flex-1 basis-56"><Link href={`/product/${l.slug}`} className="text-lg font-medium hover:underline underline-offset-4">{l.name}</Link><p className="text-soft">{formatZAR(l.price_cents)} each</p></div>
            <Quantity value={l.quantity} onChange={(n) => updateQuantity(l.productId, n)} label={`Quantity of ${l.name}`} />
            <p className="w-20 text-right tabular-nums">{formatZAR(l.price_cents * l.quantity)}</p>
            <button onClick={() => removeItem(l.productId)} className="link py-2" aria-label={`Remove ${l.name}`}>Remove</button>
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-6"><p className="text-2xl font-medium tracking-tight">Total {formatZAR(totalCents)}</p><Link href="/checkout" className="btn">Go to checkout</Link></div>
    </div>
  );
}
