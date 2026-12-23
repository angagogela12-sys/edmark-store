'use client';

import Link from 'next/link';
import { useCart } from './CartContext';

export default function Header() {
  const { itemCount } = useCart();
  return (
    <header className="sticky top-0 z-40 bg-white/[0.985]">
      <div className="page flex items-center justify-between gap-5 h-[68px]">
        <Link href="/" className="font-semibold text-[19px] tracking-tight whitespace-nowrap">Rooted Wellness</Link>
        <nav aria-label="Main" className="flex items-center gap-5 sm:gap-8">
          <Link href="/product/splina-liquid-chlorophyll" className="hidden sm:inline py-2 hover:text-leaf">Splina</Link>
          <Link href="/shop" className="py-2 hover:text-leaf">Shop</Link>
          <Link href="/#delivery" className="hidden sm:inline py-2 hover:text-leaf">Delivery</Link>
          <Link href="/cart" className="py-2 hover:text-leaf whitespace-nowrap">Cart{itemCount > 0 && ` (${itemCount})`}</Link>
        </nav>
      </div>
    </header>
  );
}
