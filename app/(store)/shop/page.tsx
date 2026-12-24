import type { Metadata } from 'next';
import ShopView from '@/components/ShopView';

export const metadata: Metadata = { title: 'Shop' };
export const revalidate = 60;

export default function ShopPage() { return <ShopView />; }
