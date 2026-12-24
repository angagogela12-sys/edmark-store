import type { Metadata } from 'next';
import { CATEGORIES } from '@/lib/catalogue';
import ShopView from '@/components/ShopView';

export const revalidate = 60;
export const dynamicParams = false;
export const generateStaticParams = () => CATEGORIES.map((c) => ({ category: c.value }));

type Props = { params: Promise<{ category: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  return { title: CATEGORIES.find((c) => c.value === category)?.label };
}
export default async function CategoryPage({ params }: Props) { return <ShopView category={(await params).category} />; }
