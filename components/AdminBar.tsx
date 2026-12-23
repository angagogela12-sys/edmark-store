import Link from 'next/link';
import { logout } from '@/app/admin/actions';
import { getServiceClient } from '@/lib/supabase';

export default function AdminBar({ here }: { here: 'orders' | 'products' }) {
  const c = 'py-3 border-b-2 border-transparent aria-[current=page]:border-leaf aria-[current=page]:font-medium';
  return (
    <>
      <header className="border-b border-line bg-white sticky top-0 z-10">
        <div className="page max-w-5xl flex flex-wrap items-center gap-x-7">
          <Link href="/admin" className={c} aria-current={here === 'orders' ? 'page' : undefined}>Orders</Link>
          <Link href="/admin/products" className={c} aria-current={here === 'products' ? 'page' : undefined}>Products</Link>
          <Link href="/" className="py-3 ml-auto">See the shop</Link>
          <form action={logout}><button className="py-3">Sign out</button></form>
        </div>
      </header>
      {!getServiceClient() && <p className="page max-w-5xl w-full mt-6"><span className="block rounded-2xl bg-mist p-4">The database is not connected yet. You are looking at sample products, and nothing can be saved.</span></p>}
    </>
  );
}
