import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AdminBar from '@/components/AdminBar';
import { requireAdmin } from '@/lib/admin';
import { getProductsForAdmin } from '@/lib/products';
import ProductForm from './ProductForm';

export const metadata: Metadata = { title: 'Edit product', robots: { index: false } };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const product = id === 'new' ? null : (await getProductsForAdmin()).find((p) => p.id === id);
  if (product === undefined) notFound();
  return <><AdminBar here="products" /><main className="page max-w-2xl w-full py-10"><h1 className="title mb-8">{product?.name ?? 'New product'}</h1><ProductForm product={product} /></main></>;
}
