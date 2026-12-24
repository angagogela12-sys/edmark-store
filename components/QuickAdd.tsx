'use client';

import { useCart } from './CartContext';
import type { Product } from '@/lib/catalogue';

export default function QuickAdd({ product }: { product: Product }) {
  const { addItem, setPanelOpen } = useCart();
  return (
    <button type="button" aria-label={`Add ${product.name} to cart`} onClick={() => { addItem(product); setPanelOpen(true); }}
      className="absolute z-10 right-3 bottom-3 grid place-items-center w-12 h-12 rounded-full bg-ivory text-leaf transition-colors duration-300 hover:bg-leaf hover:text-ivory">
      <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M12 4v16M4 12h16" /></svg>
    </button>
  );
}
