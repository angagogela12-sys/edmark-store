import Link from 'next/link';
import QuickAdd from './QuickAdd';
import { availability, priceLabel, productPhoto, type Product } from '@/lib/catalogue';

// `wide` takes two columns, with its photo as tall as its neighbours'.
export default function ProductCard({ product, wide = false }: { product: Product; wide?: boolean }) {
  const photo = productPhoto(product), state = availability(product);
  return (
    <article className={`zoom group relative flex flex-col ${wide ? 'col-span-2' : ''}`}>
      <div className={`relative overflow-hidden rounded-[20px] sm:rounded-[26px] bg-mist ${wide ? 'aspect-[4/3] lg:aspect-auto lg:flex-1' : 'aspect-[4/5]'}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo.src} alt="" loading="lazy" className={`absolute inset-0 w-full h-full object-cover ${photo.kind === 'scene' ? (wide ? 'object-[62%_50%]' : 'object-[40%_50%]') : ''}`} />
        {state === 'buy' && <QuickAdd product={product} />}
      </div>
      <div className="pt-4 sm:pt-5">
        <div className="flex flex-wrap justify-between gap-x-4 gap-y-0.5">
          <h3 className="font-sans font-medium text-[16px] sm:text-[18px] tracking-tight leading-snug">
            <Link href={`/product/${product.slug}`} className="after:absolute after:inset-0 group-hover:underline underline-offset-4 decoration-1">{product.name}</Link>
          </h3>
          <p className="tabular-nums">{state === 'sold-out' ? 'Sold out' : priceLabel(product)}</p>
        </div>
        <p className="hidden sm:block text-soft text-[15px] mt-1">{product.description}</p>
      </div>
    </article>
  );
}
