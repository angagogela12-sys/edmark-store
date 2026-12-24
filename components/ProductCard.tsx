import Link from 'next/link';
import { availability, priceLabel, productPhoto, type Product } from '@/lib/catalogue';

export default function ProductCard({ product }: { product: Product }) {
  const photo = productPhoto(product);
  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div className={`aspect-square overflow-hidden rounded-[24px] sm:rounded-[36px] mb-4 ${photo.kind === 'pack' ? 'bg-[url(/photos/hero-valley.webp)] bg-cover bg-right' : 'bg-mist'}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo.src} alt="" loading="lazy"
          className={`w-full h-full transition-transform duration-[1200ms] ease-out group-hover:scale-[1.03] ${photo.kind === 'pack' ? 'object-contain p-[7%]' : 'object-cover'}`} />
      </div>
      <div className="flex flex-wrap justify-between gap-x-4">
        <h3 className="text-[17px] sm:text-[19px] tracking-tight leading-snug group-hover:underline underline-offset-4">{product.name}</h3>
        <p>{availability(product) === 'sold-out' ? 'Sold out' : priceLabel(product)}</p>
      </div>
      <p className="hidden sm:block text-soft mt-1">{product.description}</p>
    </Link>
  );
}
