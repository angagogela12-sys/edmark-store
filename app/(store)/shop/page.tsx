import type { Metadata } from 'next';
import Link from 'next/link';
import { CATEGORIES, getAllProducts } from '@/lib/products';
import ProductCard from '@/components/ProductCard';

export const metadata: Metadata = { title: 'Shop' };

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const active = CATEGORIES.find((c) => c.value === category);
  const products = (await getAllProducts()).filter((p) => !active || p.category === active.value);

  return (
    <div className="page pt-10 sm:pt-16 pb-24">
      <h1 className="display mb-8">{active?.label ?? 'Everything'}</h1>
      <nav aria-label="Categories" className="flex flex-wrap gap-x-7 border-b border-line mb-10">
        {[{ value: '', label: 'Everything' }, ...CATEGORIES].map((c) => (
          <Link key={c.value} href={c.value ? `/shop?category=${c.value}` : '/shop'} aria-current={(active?.value ?? '') === c.value ? 'page' : undefined}
            className="py-3 -mb-px border-b-2 border-transparent hover:text-leaf aria-[current=page]:border-leaf aria-[current=page]:font-medium">{c.label}</Link>
        ))}
      </nav>
      {products.length ? (
        <div className="grid gap-x-4 sm:gap-x-6 gap-y-9 sm:gap-y-12 grid-cols-2 lg:grid-cols-3">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      ) : <p className="text-soft">Nothing here just yet. Please check back soon.</p>}
    </div>
  );
}
