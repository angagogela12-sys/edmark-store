'use client';

import Link from 'next/link';
import { useState } from 'react';
import { availability, type Product } from '@/lib/catalogue';
import { useCart } from '@/components/CartContext';
import Quantity from '@/components/Quantity';

export default function AddToCartForm({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();
  const state = availability(product);

  if (state !== 'buy') return <button className="btn mt-8" disabled>{state === 'sold-out' ? 'Sold out' : 'Not on sale yet'}</button>;
  return (
    <div className="mt-8">
      <div className="flex flex-wrap gap-3">
        <Quantity value={quantity} max={product.stock ?? 20} onChange={setQuantity} label={`Quantity of ${product.name}`} />
        <button className="btn flex-1 min-w-[180px]" onClick={() => { addItem(product, quantity); setAdded(true); }}>Add to cart</button>
      </div>
      {product.stock !== null && product.stock <= 5 && <p className="mt-3 text-leaf">Only {product.stock} left</p>}
      <p className="mt-3 min-h-[1.6em]" role="status">{added && <>In your cart. <Link href="/cart" className="link">Go to cart</Link></>}</p>
    </div>
  );
}
