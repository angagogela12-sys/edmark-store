import Link from 'next/link';
import { CATEGORIES, getAllProducts } from '@/lib/products';
import ProductCard from '@/components/ProductCard';

export default async function ShopView({ category }: { category?: string }) {
  const active = CATEGORIES.find((c) => c.value === category);
  const products = (await getAllProducts()).filter((p) => !active || p.category === active.value);

  const lead = active ? undefined : products.find((p) => p.slug === 'splina-liquid-chlorophyll');
  const list = lead ? [lead, ...products.filter((p) => p !== lead)] : products;

  return (
    <div className="page pt-10 sm:pt-16 pb-24 sm:pb-36">
      <h1 className="text-[clamp(3.4rem,9vw,8.5rem)] leading-[0.95] tracking-[-0.03em]">{active?.label ?? 'The shop'}</h1>
      <p className="mt-4 sm:mt-6 text-lg text-soft">{active?.line ?? 'Everything we sell, in one place.'}</p>
      <nav aria-label="Categories" className="flex gap-x-6 sm:gap-x-9 border-b border-line mt-9 sm:mt-14 mb-8 sm:mb-12 overflow-x-auto">
        {[{ value: '', label: 'Everything' }, ...CATEGORIES].map((c) => (
          <Link key={c.value} href={c.value ? `/shop/${c.value}` : '/shop'} aria-current={(active?.value ?? '') === c.value ? 'page' : undefined}
            className="py-3.5 text-soft border-b-2 border-transparent transition-colors hover:text-ink aria-[current=page]:border-leaf aria-[current=page]:text-ink">{c.label}</Link>
        ))}
      </nav>
      {products.length ? (
        <div className={`grid gap-x-4 sm:gap-x-6 gap-y-10 sm:gap-y-16 grid-cols-2 ${lead ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>{list.map((p) => <ProductCard key={p.id} product={p} wide={p === lead} />)}</div>
      ) : <p className="text-soft">Nothing here just yet. Please check back soon.</p>}
    </div>
  );
}
