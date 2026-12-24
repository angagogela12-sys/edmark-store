import type { Metadata } from 'next';
import Link from 'next/link';
import AdminBar from '@/components/AdminBar';
import { requireAdmin } from '@/lib/admin';
import { getProductsForAdmin, priceLabel, productPhoto } from '@/lib/products';

export const metadata: Metadata = { title: 'Products', robots: { index: false } };

export default async function ProductsPage() {
  await requireAdmin();
  const products = await getProductsForAdmin();
  return (
    <>
      <AdminBar here="products" />
      <main className="page max-w-5xl w-full py-10">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8"><h1 className="title">Products</h1><Link href="/admin/products/new" className="btn">Add a product</Link></div>
        <ul className="divide-y divide-line border-y border-line">
          {products.map((p) => {
            const photo = productPhoto(p);
            return (
              <li key={p.id}>
                <Link href={`/admin/products/${p.id}`} className="py-4 flex items-center gap-5 hover:bg-mist">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.src} alt="" className={`w-16 h-16 flex-none rounded-2xl bg-mist ${photo.kind === 'scene' ? 'object-cover object-[70%_50%]' : 'object-cover'}`} />
                  <span className="flex-1 min-w-0"><span className="block font-medium">{p.name}</span>
                    <span className="block text-soft">{priceLabel(p)}, {p.stock === null ? 'stock not counted' : p.stock === 0 ? 'sold out' : `${p.stock} in stock`}{!p.in_stock && ', hidden'}{photo.kind === 'mood' && ', needs a photo'}</span></span>
                  <span className="link pr-3">Edit</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </main>
    </>
  );
}
