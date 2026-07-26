'use client';

import Link from 'next/link';
import { useCart } from './CartContext';

export default function Header() {
  const { itemCount } = useCart();

  return (
    <header className="border-b border-forest/10 bg-cream sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="font-display italic text-2xl text-forest focus-ring">
          Rooted Wellness
        </Link>
        <nav className="flex items-center gap-6 text-sm font-medium text-ink">
          <Link href="/shop" className="hover:text-sage focus-ring">
            Shop
          </Link>
          <Link href="/shop?category=drink" className="hover:text-sage focus-ring hidden sm:inline">
            Drink
          </Link>
          <Link href="/shop?category=nourish" className="hover:text-sage focus-ring hidden sm:inline">
            Nourish
          </Link>
          <Link href="/shop?category=care" className="hover:text-sage focus-ring hidden sm:inline">
            Care
          </Link>
          <Link
            href="/cart"
            className="relative bg-forest text-cream rounded-sm px-4 py-2 hover:bg-forest/90 focus-ring"
          >
            Cart
            {itemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-gold text-ink text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
