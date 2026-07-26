import { getAllProducts } from '@/lib/products';
import ProductCard from '@/components/ProductCard';

const categories = [
  { value: '', label: 'All' },
  { value: 'drink', label: 'Drink' },
  { value: 'nourish', label: 'Nourish' },
  { value: 'care', label: 'Care' },
];

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const products = await getAllProducts();
  const { category } = await searchParams;
  const activeCategory = category || '';
  const filtered = activeCategory
    ? products.filter((p) => p.category === activeCategory)
    : products;

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <h1 className="font-display text-3xl text-forest mb-6">Shop</h1>
      <div className="flex gap-2 mb-8">
        {categories.map((cat) => (
          <a
            key={cat.value}
            href={cat.value ? `/shop?category=${cat.value}` : '/shop'}
            className={`px-4 py-2 rounded-sm text-sm font-medium border focus-ring ${
              activeCategory === cat.value
                ? 'bg-forest text-cream border-forest'
                : 'border-forest/20 text-ink hover:border-sage'
            }`}
          >
            {cat.label}
          </a>
        ))}
      </div>
      {filtered.length === 0 ? (
        <p className="text-ink/60">No products in this category yet.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
