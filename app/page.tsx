import Link from 'next/link';
import { getAllProducts } from '@/lib/products';
import ProductCard from '@/components/ProductCard';

export default async function HomePage() {
  const products = await getAllProducts();
  const featured = products.slice(0, 3);

  return (
    <div>
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-20 grid gap-10 sm:grid-cols-2 items-center">
        <div>
          <p className="text-sm uppercase tracking-wide text-sage font-semibold mb-4">
            Edmark, sold direct in Cape Town
          </p>
          <h1 className="font-display text-5xl leading-tight text-forest mb-6">
            Small daily rituals, <span className="italic">steady</span> results.
          </h1>
          <p className="text-ink/70 mb-8 max-w-md">
            A alkaline sachet in your water. A gentler coffee. A soap without the extras. Nothing
            complicated, just the basics done well, ordered online and delivered.
          </p>
          <Link
            href="/shop"
            className="inline-block bg-forest text-cream px-6 py-3 rounded-sm font-medium hover:bg-forest/90 focus-ring"
          >
            Shop the range
          </Link>
        </div>
        <div className="relative aspect-square bg-sand rounded-sm flex items-center justify-center overflow-hidden">
          <div className="ripple" />
          <div className="ripple" style={{ transform: 'scale(1.8)' }} />
          <p className="font-display italic text-3xl text-forest/50 z-10">Rooted Wellness</p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="flex items-baseline justify-between mb-6">
          <h2 className="font-display text-2xl text-forest">Featured</h2>
          <Link href="/shop" className="text-sm text-sage hover:text-forest focus-ring">
            View all products →
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-3">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="bg-sand">
        <div className="max-w-6xl mx-auto px-6 py-16 grid gap-8 sm:grid-cols-3 text-center">
          {[
            { label: 'Drink', desc: 'Alkaline sachets, herbal coffee' },
            { label: 'Nourish', desc: 'Daily capsules and softgels' },
            { label: 'Care', desc: 'Soap and everyday essentials' },
          ].map((cat) => (
            <Link
              key={cat.label}
              href={`/shop?category=${cat.label.toLowerCase()}`}
              className="focus-ring"
            >
              <p className="font-display text-xl text-forest mb-1">{cat.label}</p>
              <p className="text-sm text-ink/60">{cat.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
