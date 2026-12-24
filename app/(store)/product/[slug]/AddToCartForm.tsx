'use client';

import { useEffect, useRef, useState } from 'react';
import { availability, formatZAR, type Product } from '@/lib/catalogue';
import { useCart } from '@/components/CartContext';
import Quantity from '@/components/Quantity';

export default function AddToCartForm({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const [away, setAway] = useState(false);
  const { addItem, setPanelOpen } = useCart();
  const main = useRef<HTMLButtonElement>(null);
  const state = availability(product);

  // On phones, a bar with the same button follows once the main one has scrolled away.
  // It floats above the bottom corner, where Netlify's free plan puts its badge.
  useEffect(() => {
    if (!main.current) return;
    const io = new IntersectionObserver(([e]) => setAway(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(main.current);
    return () => io.disconnect();
  }, []);

  if (state !== 'buy') return <button className="btn mt-9 w-full sm:w-auto" disabled>{state === 'sold-out' ? 'Sold out' : 'Not on sale yet'}</button>;
  const add = () => { addItem(product, quantity); setPanelOpen(true); };
  return (
    <div className="mt-9">
      <div className="flex gap-3">
        <Quantity value={quantity} max={product.stock ?? 20} onChange={setQuantity} label={`Quantity of ${product.name}`} />
        <button ref={main} className="btn flex-1 !px-4" onClick={add}>Add to cart</button>
      </div>
      {product.stock !== null && product.stock <= 5 && <p className="mt-3 text-leaf">Only {product.stock} left</p>}
      {away && (
        <div className="lg:hidden fixed inset-x-3 bottom-[68px] z-40 rounded-full bg-ivory shadow-[0_8px_30px_rgb(28_51_37/0.2)] pl-6 pr-2 py-2 flex items-center justify-between gap-4">
          <p className="min-w-0"><span className="block truncate font-medium">{product.name}</span><span className="tabular-nums">{formatZAR(product.price_cents * quantity)}</span></p>
          <button className="btn shrink-0 !px-6" onClick={add}>Add to cart</button>
        </div>
      )}
    </div>
  );
}
