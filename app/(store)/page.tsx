import Link from 'next/link';
import { availability, getAllProducts, priceLabel } from '@/lib/products';
import ProductCard from '@/components/ProductCard';
import Breathe from '@/components/Breathe';
import Ink from '@/components/Ink';
import Mist from '@/components/Mist';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const products = await getAllProducts();
  const splina = products.find((p) => p.slug === 'splina-liquid-chlorophyll');
  const rest = products.filter((p) => p !== splina).slice(0, 6);

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="water absolute inset-x-0 bottom-0 h-[58%] sm:h-full bg-mist bg-cover bg-[70%_50%]" style={{ backgroundImage: 'url(/photos/ink-still.jpg)' }}><Ink /><Mist /><div className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-white to-transparent" /></div>
        <div className="page relative grid sm:grid-cols-[1.1fr_1fr] gap-8 min-h-[min(820px,calc(100svh-68px))]">
          <div className="self-center pt-12 sm:py-16 pointer-events-none">
            <h1 className="display">Slow down.<br />Have a glass of something green.</h1>
            <p className="mt-6 text-lg max-w-[36ch]">Splina liquid chlorophyll, stirred into water. A small thing to do for yourself today.</p>
            <div className="mt-8 flex flex-wrap gap-3 pointer-events-auto">
              <Link href="/product/splina-liquid-chlorophyll" className="btn">See Splina</Link>
              <Link href="/shop" className="btn-quiet bg-white/70">Shop everything</Link>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/photos/splina-pack.webp" width={1149} height={1145} alt="A box and 500 ml bottle of Edmark Splina Liquid Chlorophyll"
            className="self-end justify-self-center w-[min(92%,400px)] sm:w-[min(100%,490px)] h-auto mb-6 sm:mb-12 pointer-events-none" />
        </div>
      </section>

      <section className="page py-20 sm:py-32 grid sm:grid-cols-[1.25fr_1fr] gap-10 sm:gap-20 items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/photos/dew.jpg" width={1024} height={685} alt="A drop of water resting in the centre of a green leaf" loading="lazy" className="soft w-full h-auto" />
        <div>
          <h2 className="title">Chlorophyll is what makes leaves green.</h2>
          <p className="mt-5 text-soft max-w-[44ch]">Splina is chlorophyll as a liquid. Measure a tablespoon, stir it into a glass of water and watch it turn. The box holds 500 ml, which is about 33 glasses.</p>
          {splina && (
            <p className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
              <span className="text-xl">{availability(splina) === 'sold-out' ? 'Sold out' : priceLabel(splina)}</span>
              <Link href={`/product/${splina.slug}`} className="link py-2">More about Splina</Link>
            </p>
          )}
        </div>
      </section>

      <section className="page pb-20 sm:pb-28">
        <div className="flex flex-wrap items-baseline justify-between gap-4 mb-8 sm:mb-12">
          <h2 className="title">Everyday things, done simply</h2>
          <Link href="/shop" className="link py-2">See everything</Link>
        </div>
        <div className="grid gap-x-4 sm:gap-x-6 gap-y-9 sm:gap-y-12 grid-cols-2 lg:grid-cols-3">
          {rest.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <Breathe />

      <section id="delivery" className="page scroll-mt-20 py-16 sm:py-24 grid md:grid-cols-2 gap-6 items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/photos/protea.jpg" width={1024} height={683} alt="A white king protea in Table Mountain National Park" loading="lazy" className="soft w-full aspect-square object-cover" />
        <div className="md:pl-14 lg:pl-20 py-8">
          <h2 className="title mb-8">From us in Cape Town, to you.</h2>
          <dl className="divide-y divide-line border-y border-line">
            {[
              ['Delivery', 'We deliver around Cape Town, or you can collect from a PEP store near you.'],
              ['Payment', 'Pay by card through PayFast, or by EFT. EFT orders are sent once your proof of payment arrives.'],
              ['Questions', 'Reply to your order email and a person will answer.'],
            ].map(([t, d]) => (
              <div key={t} className="py-5 grid sm:grid-cols-[7rem_1fr] gap-1"><dt className="font-medium">{t}</dt><dd className="text-soft">{d}</dd></div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
