'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Product } from '@/lib/products';
import { formatZAR } from '@/lib/products';
import { useCart } from '@/components/CartContext';

export default function AddToCartForm({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();
  const router = useRouter();

  return (
    <div>
      <p className="font-medium text-forest text-2xl mb-6">{formatZAR(product.price_cents)}</p>
      <div className="flex items-center gap-4 mb-6">
        <label htmlFor="quantity" className="text-sm text-ink/70">
          Quantity
        </label>
        <input
          id="quantity"
          type="number"
          min={1}
          value={quantity}
          onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
          className="w-20 border border-forest/20 rounded-sm px-3 py-2 focus-ring"
        />
      </div>
      <div className="flex gap-3">
        <button
          onClick={() => {
            addItem(product, quantity);
            setAdded(true);
            setTimeout(() => setAdded(false), 1500);
          }}
          className="bg-forest text-cream px-6 py-3 rounded-sm font-medium hover:bg-forest/90 focus-ring"
        >
          {added ? 'Added' : 'Add to cart'}
        </button>
        <button
          onClick={() => {
            addItem(product, quantity);
            router.push('/cart');
          }}
          className="border border-forest text-forest px-6 py-3 rounded-sm font-medium hover:bg-sand focus-ring"
        >
          Buy now
        </button>
      </div>
    </div>
  );
}
