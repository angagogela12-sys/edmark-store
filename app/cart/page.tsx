'use client';

import Link from 'next/link';
import { useCart } from '@/components/CartContext';
import { formatZAR } from '@/lib/products';

export default function CartPage() {
  const { lines, updateQuantity, removeItem, totalCents } = useCart();

  if (lines.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <h1 className="font-display text-3xl text-forest mb-4">Your cart is empty</h1>
        <p className="text-ink/60 mb-8">Nothing here yet. Have a look through the shop.</p>
        <Link
          href="/shop"
          className="inline-block bg-forest text-cream px-6 py-3 rounded-sm font-medium hover:bg-forest/90 focus-ring"
        >
          Shop products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <h1 className="font-display text-3xl text-forest mb-8">Your cart</h1>
      <div className="divide-y divide-forest/10 border-y border-forest/10 mb-8">
        {lines.map((line) => (
          <div key={line.productId} className="py-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-medium text-ink">{line.name}</p>
              <p className="text-sm text-ink/60">{formatZAR(line.price_cents)} each</p>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min={1}
                value={line.quantity}
                onChange={(e) => updateQuantity(line.productId, Number(e.target.value))}
                className="w-16 border border-forest/20 rounded-sm px-2 py-1 focus-ring"
              />
              <p className="w-20 text-right font-medium text-forest">
                {formatZAR(line.price_cents * line.quantity)}
              </p>
              <button
                onClick={() => removeItem(line.productId)}
                className="text-sm text-ink/40 hover:text-ink focus-ring"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between mb-8">
        <p className="font-medium text-ink">Total</p>
        <p className="font-display text-2xl text-forest">{formatZAR(totalCents)}</p>
      </div>
      <Link
        href="/checkout"
        className="block text-center bg-forest text-cream px-6 py-3 rounded-sm font-medium hover:bg-forest/90 focus-ring"
      >
        Checkout
      </Link>
    </div>
  );
}
