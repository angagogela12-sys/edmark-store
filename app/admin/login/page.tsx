import type { Metadata } from 'next';
import LoginForm from './LoginForm';

export const metadata: Metadata = { title: 'Sign in', robots: { index: false } };
export default function LoginPage() {
  return <main className="page w-full max-w-md py-24"><h1 className="title mb-8">Your shop</h1><LoginForm /></main>;
}
