import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { availability, CATEGORIES, getAllProducts, getProductBySlug, priceLabel, productPhoto } from '@/lib/products';
import { whatsappLink } from '@/lib/contact';
import ProductCard from '@/components/ProductCard';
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

  const category = CATEGORIES.find((c) => c.value === product.category);
  const others = (await getAllProducts()).filter((p) => p.id !== product.id);
  const more = [...others.filter((p) => p.category === product.category), ...others.filter((p) => p.category !== product.category)].slice(0, 4);
  const facts: [string, string][] = isSplina ? [['Size', '500 ml'], ['One serving', '1 tablespoon (15 ml), about 33 in a bottle'], ['How to have it', 'Stir a serving into a glass of water and drink.']] : [];

  return (
    <>
      <div className="page pt-2 sm:pt-4 pb-20 sm:pb-28 grid gap-9 lg:grid-cols-[1.3fr_1fr] lg:gap-20 xl:gap-28 items-start">
        <figure className="grid grid-cols-2 gap-3 sm:gap-5 -mx-2 sm:mx-0">
          <div className="soft col-span-2 overflow-hidden aspect-square bg-mist">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.src} alt={photo.kind === 'mood' ? '' : product.name} className={`w-full h-full object-cover ${photo.kind === 'scene' ? 'object-[70%_50%]' : ''}`} />
          </div>
          {isSplina && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/photos/splina-beach.webp" alt="Splina and a glass of it on the beach, with Table Mountain behind" loading="lazy" className="w-full aspect-square object-cover object-[48%_50%] rounded-[20px] sm:rounded-[26px]" />
              <div className="aspect-square rounded-[20px] sm:rounded-[26px] bg-mist">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/photos/splina-pack.webp" alt="The Splina box and 500 ml bottle" loading="lazy" className="w-full h-full object-contain p-[8%]" />
              </div>
            </>
          )}
          {photo.kind === 'mood' && <figcaption className="col-span-2 text-soft text-[15px] px-2 sm:px-0">A photo of the product itself is on its way.</figcaption>}
        </figure>
        <div className="lg:sticky lg:top-28 lg:pt-6">
          <nav aria-label="Breadcrumb" className="text-soft mb-5"><Link href="/shop" className="hover:underline underline-offset-4">Shop</Link> <span aria-hidden="true">/</span> <Link href={`/shop/${product.category}`} className="hover:underline underline-offset-4">{category?.label}</Link></nav>
          <h1 className="text-[clamp(2.7rem,4.4vw,4.4rem)] leading-none">{product.name}</h1>
          <p className="text-2xl mt-6 tabular-nums">{availability(product) === 'sold-out' ? 'Sold out' : priceLabel(product)}</p>
          <p className="mt-5 text-lg max-w-[42ch]">{product.description}</p>
          <AddToCartForm product={product} />
          <div className="mt-10 border-t border-line divide-y divide-line border-b">
            {(product.details || facts.length > 0) && (
              <details className="fold" open><summary>About this product</summary>
                <div className="pb-6">
                  {product.details && <p className="whitespace-pre-line mb-4">{product.details}</p>}
                  {facts.length > 0 && <dl className="space-y-3">{facts.map(([t, d]) => <div key={t} className="grid grid-cols-[7.5rem_1fr] gap-3"><dt className="text-soft">{t}</dt><dd>{d}</dd></div>)}</dl>}
                </div>
              </details>
            )}
            <details className="fold"><summary>Delivery and collection</summary><p className="pb-6 text-soft max-w-[52ch]">We deliver around Cape Town, or send your parcel to a PEP store with PAXI. You choose at checkout, and we confirm the PEP store with you before we send.</p></details>
            <details className="fold"><summary>Payment</summary><p className="pb-6 text-soft max-w-[52ch]">You pay in rand on PayFast&rsquo;s own secure page. We never see your card details.</p></details>
          </div>
          {whatsappLink && <p className="mt-6"><a className="link py-2" href={`${whatsappLink}?text=${encodeURIComponent(`Hello Rooted Wellness, I have a question about ${product.name}.`)}`} target="_blank" rel="noopener noreferrer">Ask us about this on WhatsApp</a></p>}
          <p className="mt-6 text-[15px] text-soft">Always read the label and follow the directions on the pack.</p>
        </div>
      </div>
      {more.length > 0 && (
        <section className="page pb-24 sm:pb-36">
          <h2 className="title mb-9 sm:mb-12">More from the shop</h2>
          <div className="grid gap-x-4 sm:gap-x-6 gap-y-10 grid-cols-2 lg:grid-cols-4">{more.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </section>
      )}
    </>
  );
}
