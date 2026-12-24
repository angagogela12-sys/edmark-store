import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAllProducts, getProductBySlug, priceLabel, productPhoto } from '@/lib/products';
import AddToCartForm from './AddToCartForm';

export const revalidate = 60;
export const generateStaticParams = async () => (await getAllProducts()).map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  return p ? { title: p.name, description: p.description } : {};
}

export default async function ProductPage({ params }: Props) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();
  const photo = productPhoto(product);
  const isSplina = product.slug === 'splina-liquid-chlorophyll';

  return (
    <>
      <div className="page pt-4 sm:pt-8 pb-20 grid gap-8 md:grid-cols-[1.2fr_1fr] lg:gap-20 items-start">
        <figure>
          <div className={`soft relative overflow-hidden aspect-square bg-mist`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.src} alt={photo.kind === 'mood' ? '' : product.name} className={`w-full h-full object-cover ${photo.kind === 'scene' ? 'object-[70%_50%]' : ''}`} />
          </div>
          {isSplina && (
            <div className="grid grid-cols-2 gap-3 sm:gap-6 mt-3 sm:mt-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/photos/splina-beach.webp" alt="Splina and a glass of it on the beach, with Table Mountain behind" loading="lazy" className="w-full aspect-square object-cover object-[48%_50%] rounded-[24px] sm:rounded-[36px]" />
              <div className="aspect-square rounded-[24px] sm:rounded-[36px] bg-cover bg-right" style={{ backgroundImage: 'url(/photos/hero-valley.webp)' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/photos/splina-pack.webp" alt="The Splina box and 500 ml bottle" loading="lazy" className="w-full h-full object-contain p-[8%]" />
              </div>
            </div>
          )}
          {photo.kind === 'mood' && <figcaption className="text-soft text-[15px] mt-3">A photo of the product itself is on its way.</figcaption>}
        </figure>
        <div className="md:sticky md:top-24 md:pt-6">
          <h1 className="title">{product.name}</h1>
          <p className="text-xl mt-4">{priceLabel(product)}</p>
          <p className="mt-5 text-soft max-w-[46ch]">{product.description}</p>
          <AddToCartForm product={product} />
          {product.details && <p className="mt-8 pt-8 border-t border-line whitespace-pre-line">{product.details}</p>}
          {isSplina && (
            <dl className="mt-10 divide-y divide-line border-y border-line">
              {[['Size', '500 ml'], ['One serving', '1 tablespoon (15 ml), about 33 in a bottle'], ['How to have it', 'Stir a serving into a glass of water and drink.']].map(([t, d]) => (
                <div key={t} className="py-4 grid sm:grid-cols-[8.5rem_1fr] gap-1"><dt className="font-medium">{t}</dt><dd className="text-soft">{d}</dd></div>
              ))}
            </dl>
          )}
          <p className="mt-6 text-[15px] text-soft">Always read the label and follow the directions on the pack.</p>
        </div>
      </div>
    </>
  );
}
