import Link from 'next/link';
import type { Product } from '@/lib/products';
import { formatZAR } from '@/lib/products';

const categoryLabel: Record<string, string> = {
  drink: 'Drink',
  nourish: 'Nourish',
  care: 'Care',
};

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/product/${product.slug}`}
      className="group block bg-white border border-forest/10 rounded-sm overflow-hidden hover:border-sage transition-colors focus-ring"
    >
      <div className="aspect-square bg-sand flex items-center justify-center">
        {product.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <span className="font-display italic text-forest/40 text-lg">{product.name}</span>
        )}
      </div>
      <div className="p-4">
        <p className="text-xs uppercase tracking-wide text-sage font-semibold mb-1">
          {categoryLabel[product.category]}
        </p>
        <h3 className="font-display text-lg text-ink leading-snug">{product.name}</h3>
        <p className="text-sm text-ink/60 mt-1 mb-3">{product.description}</p>
        <p className="font-medium text-forest">{formatZAR(product.price_cents)}</p>
      </div>
    </Link>
  );
}
