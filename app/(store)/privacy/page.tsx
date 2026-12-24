import type { Metadata } from 'next';
import { CONTACT } from '@/lib/contact';

export const metadata: Metadata = { title: 'Privacy' };

const PARTS: [string, string][] = [
  ['When you order', 'We keep your name, email, phone number and delivery details, so we can send your order and reach you about it.'],
  ['When you pay', 'You pay on PayFast’s own page. We never see or keep your card details. PayFast tells us only that your payment came through.'],
  ['When you join the newsletter', 'We keep your email address, and use it only to send you news from the shop.'],
  ['On your device', 'Your cart is remembered in your own browser. We don’t use advertising or tracking cookies.'],
  ['To stop abuse', 'When you order, sign up or try to sign in, we count tries using a scrambled form of your internet address.'],
  ['Who else sees it', 'We don’t sell your details. The companies that run the shop for us, such as our website host, database, email service and couriers, handle them only to do that job.'],
];

export default function PrivacyPage() {
  return (
    <div className="page pt-10 sm:pt-16 pb-24 max-w-4xl">
      <h1 className="display mb-10">Your privacy</h1>
      <dl className="divide-y divide-line border-y border-line">
        {PARTS.map(([t, d]) => <div key={t} className="py-6 grid sm:grid-cols-[14rem_1fr] gap-1"><dt className="font-medium">{t}</dt><dd className="text-soft max-w-[60ch]">{d}</dd></div>)}
        <div className="py-6 grid sm:grid-cols-[14rem_1fr] gap-1"><dt className="font-medium">Your choice</dt><dd className="text-soft max-w-[60ch]">You can ask to see, correct or delete what we have about you, or to leave the newsletter. {CONTACT.email ? <>Email <a className="link" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.</> : 'Reply to any email from us and we will do it.'}</dd></div>
      </dl>
    </div>
  );
}
