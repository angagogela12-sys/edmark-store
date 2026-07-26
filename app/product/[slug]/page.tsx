import { notFound } from 'next/navigation';
import { getProductBySlug } from '@/lib/products';
import AddToCartForm from './AddToCartForm';

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 grid gap-10 sm:grid-cols-2">
      <div className="aspect-square bg-sand rounded-sm flex items-center justify-center">
        {product.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover rounded-sm"
          />
        ) : (
          <span className="font-display italic text-forest/40 text-2xl px-8 text-center">
            {product.name}
          </span>
        )}
      </div>
      <div>
        <p className="text-xs uppercase tracking-wide text-sage font-semibold mb-2">
          {product.category}
        </p>
        <h1 className="font-display text-3xl text-forest mb-4">{product.name}</h1>
        <p className="text-ink/70 mb-6">{product.description}</p>
        <AddToCartForm product={product} />
      </div>
    </div>
  );
}
