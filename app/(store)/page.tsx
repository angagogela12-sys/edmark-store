import Link from 'next/link';
import { availability, CATEGORIES, getAllProducts, priceLabel } from '@/lib/products';
import { whatsappLink } from '@/lib/contact';
import ProductCard from '@/components/ProductCard';
import Breathe from '@/components/Breathe';
import Delivery from '@/components/Delivery';
import Ink from '@/components/Ink';
import LeafWater from '@/components/LeafWater';
import Mist from '@/components/Mist';

// Made once and shared by everyone, then refreshed at most once a minute.
export const revalidate = 60;

const WHY: [string, string][] = [
  ['Secure payment', 'You pay on PayFast’s own page. We never see your card details.'],
  ['A person to talk to', whatsappLink ? 'Send us a WhatsApp before or after you buy, and a person will answer.' : 'Reply to your order email, and a person will answer.'],
  ['Plain descriptions', 'We say what a product is and how to use it. We don’t promise that it will cure anything.'],
  ['Two ways to get it', 'Delivery around Cape Town, or collection from a PEP store with PAXI.'],
];

export default async function HomePage() {
  const products = await getAllProducts();
  const splina = products.find((p) => p.slug === 'splina-liquid-chlorophyll');
  const featured = [...(splina ? [splina] : []), ...products.filter((p) => p !== splina)].slice(0, splina ? 7 : 8);

  return (
    <>
      <section className="px-3 sm:px-5">
        <div className="soft overflow-hidden bg-leaf text-ivory grid lg:grid-cols-[minmax(0,45fr)_minmax(0,55fr)] lg:h-[min(860px,calc(100svh-104px))] lg:min-h-[600px]">
          <div className="flex flex-col justify-center lg:justify-end px-6 sm:px-12 lg:pl-11 lg:pr-6 xl:pl-14 pt-12 pb-11 lg:pb-16">
            <h1 className="text-[clamp(3.2rem,6vw,6.4rem)] leading-[0.96] tracking-[-0.025em]">Slow down. Have a glass of something green.</h1>
            <p className="mt-7 max-w-[36ch] text-lg text-ivory/85">Splina liquid chlorophyll, stirred into water. A small thing to do for yourself today.</p>
            <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-3">
              <Link href="/product/splina-liquid-chlorophyll" className="btn-light">See Splina</Link>
              <Link href="/shop" className="py-3 underline underline-offset-[6px] decoration-ivory/40 hover:decoration-ivory transition-colors focus-visible:outline-ivory">Shop everything</Link>
            </div>
          </div>
          <div className="relative overflow-hidden h-[430px] sm:h-[560px] lg:h-auto bg-mist bg-cover bg-[70%_50%]" style={{ backgroundImage: 'url(/photos/ink-still.webp)' }}>
            <Ink /><Mist />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/photos/splina-pack.webp" width={1149} height={1145} alt="A box and 500 ml bottle of Edmark Splina Liquid Chlorophyll"
              className="absolute left-1/2 -translate-x-1/2 bottom-5 sm:bottom-8 lg:bottom-[6%] h-[80%] lg:h-[70%] w-auto max-w-[94%] object-contain pointer-events-none" />
          </div>
        </div>
      </section>

      <section className="page band">
        <h2 className="title mb-10 sm:mb-14">Drink, nourish, care.</h2>
        <div className="grid gap-4 sm:gap-6 lg:grid-cols-[1.35fr_1fr] lg:h-[720px]">
          {CATEGORIES.map((c, i) => (
            <Link key={c.value} href={`/shop/${c.value}`} className={`zoom rise soft relative overflow-hidden block text-ivory min-h-[260px] ${i === 0 ? 'lg:row-span-2 min-h-[320px]' : ''}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.photo} alt="" loading="lazy" className={`absolute inset-0 w-full h-full object-cover ${i === 0 ? 'object-[6%_50%] lg:object-[24%_50%]' : ''}`} />
              <span className="absolute inset-0 bg-gradient-to-t from-deep/80 via-deep/15 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 p-6 sm:p-9 flex items-end justify-between gap-4">
                <span><span className="block font-serif text-[clamp(2.4rem,4vw,3.75rem)] leading-none">{c.label}</span><span className="block mt-2.5 text-ivory/90">{c.line}</span></span>
                <svg viewBox="0 0 32 16" width="36" height="18" fill="none" stroke="currentColor" strokeWidth="1.4" className="mb-1.5 shrink-0" aria-hidden="true"><path d="M0 8h30M23 1l7 7-7 7" /></svg>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="page pb-20 sm:pb-28 lg:pb-36">
        <LeafWater />
        <div className="mt-10 sm:mt-14 mx-auto max-w-[48ch] text-center">
          <p className="text-lg">Splina is chlorophyll as a liquid. Measure a tablespoon, stir it into a glass of water and watch it turn. A 500 ml bottle is about 33 glasses.</p>
          {splina && (
            <p className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
              <span className="text-xl">{availability(splina) === 'sold-out' ? 'Sold out' : priceLabel(splina)}</span>
              <Link href={`/product/${splina.slug}`} className="btn-quiet">More about Splina</Link>
            </p>
          )}
        </div>
      </section>

      <section className="page pb-20 sm:pb-28 lg:pb-36">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10 sm:mb-14">
          <h2 className="title">Everyday things, done simply.</h2>
          <Link href="/shop" className="link py-2">Shop everything</Link>
        </div>
        <div className="grid gap-x-4 sm:gap-x-6 gap-y-10 sm:gap-y-16 grid-cols-2 lg:grid-cols-4">
          {featured.map((p) => <ProductCard key={p.id} product={p} wide={p === splina} />)}
        </div>
      </section>

      <section className="px-3 sm:px-5">
        <div className="soft relative overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/photos/beach-friends.webp" width={1800} height={1011} alt="Two friends laughing on a Cape Town beach with glasses of Splina" loading="lazy" className="w-full aspect-[5/4] sm:aspect-[16/9] lg:max-h-[880px] object-cover" />
        </div>
      </section>

      <section id="story" className="page band scroll-mt-20 grid lg:grid-cols-[1.25fr_1fr] gap-12 lg:gap-24 items-center">
        <div>
          <h2 className="title mb-8 sm:mb-12">Good things, kept close to home.</h2>
          <div className="grid sm:grid-cols-2 gap-6 sm:gap-10 max-w-[68ch]">
            <p>Rooted Wellness is an independent Edmark reseller in Cape Town. We sell things for ordinary days: a spoonful in a glass of water, a cup of coffee, a bar of soap at the basin.</p>
            <p>We think looking after yourself should feel calm. So we keep the range short, describe it plainly, and leave the big promises to someone else.</p>
          </div>
        </div>
        <figure className="rise">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/photos/protea.webp" width={1024} height={683} alt="A white king protea" loading="lazy" className="soft w-full aspect-[4/5] object-cover" />
          <figcaption className="mt-3 text-[15px] text-soft">King protea, Table Mountain National Park</figcaption>
        </figure>
      </section>

      <section className="page pb-20 sm:pb-28">
        <h2 className="title mb-10 sm:mb-14">Why shop with us</h2>
        <dl className="border-t border-ink/25 grid sm:grid-cols-2 sm:gap-x-16 lg:gap-x-24">
          {WHY.map(([t, d]) => (
            <div key={t} className="py-7 sm:py-10 border-b border-line"><dt className="font-serif sub">{t}</dt><dd className="mt-2.5 text-soft max-w-[44ch]">{d}</dd></div>
          ))}
        </dl>
      </section>

      <Breathe />
      <Delivery />
    </>
  );
}
