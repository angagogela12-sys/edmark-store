import Link from 'next/link';

export default function NotFound() {
  return <div className="page py-20 sm:py-28 min-h-[60vh]"><h1 className="display">This page has wandered off.</h1><Link href="/shop" className="btn mt-10">Back to the shop</Link></div>;
}
