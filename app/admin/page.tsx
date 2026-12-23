import type { Metadata } from 'next';
import AdminBar from '@/components/AdminBar';
import { requireAdmin } from '@/lib/admin';
import { getRecentOrders, STATUS_LABEL, type Order, type OrderStatus } from '@/lib/orders';
import { orderRef } from '@/lib/notify';
import { formatZAR } from '@/lib/products';
import { changeStatus } from './actions';

export const metadata: Metadata = { title: 'Orders', robots: { index: false } };

function StatusButton({ order, status, children, main }: { order: Order; status: OrderStatus; children: React.ReactNode; main?: boolean }) {
  return <form action={changeStatus}><input type="hidden" name="id" value={order.id} /><input type="hidden" name="status" value={status} /><button className={`${main ? 'btn' : 'btn-quiet'} !min-h-[44px] !px-5`}>{children}</button></form>;
}

const GROUPS: [string, OrderStatus[]][] = [
  ['Ready to send', ['paid']], ['Waiting for payment', ['eft_awaiting_proof', 'pending_payment']], ['Done', ['fulfilled', 'cancelled']],
];

export default async function OrdersPage() {
  await requireAdmin();
  const orders = await getRecentOrders();
  return (
    <>
      <AdminBar here="orders" />
      <main className="page max-w-5xl w-full py-10 space-y-14">
        <h1 className="title">Orders</h1>
        {!orders.length && <p className="text-soft">No orders yet. New ones will show up here.</p>}
        {GROUPS.map(([title, statuses]) => {
          const list = orders.filter((o) => statuses.includes(o.status));
          return list.length > 0 && (
            <section key={title}>
              <h2 className="text-2xl mb-4">{title} ({list.length})</h2>
              <ul className="divide-y divide-line border-y border-line">
                {list.map((o) => (
                  <li key={o.id} className="py-6 grid gap-5 sm:grid-cols-[1fr_1fr_auto]">
                    <div>
                      <p className="font-medium">{o.customer_name}</p>
                      <p><a className="link" href={`tel:${o.customer_phone}`}>{o.customer_phone}</a></p>
                      <p className="break-all"><a className="link" href={`mailto:${o.customer_email}`}>{o.customer_email}</a></p>
                      <p className="mt-2 text-soft whitespace-pre-line">{o.shipping_address}</p>
                    </div>
                    <div>
                      {o.order_items.map((i) => <p key={i.product_name}>{i.quantity} &times; {i.product_name}</p>)}
                      <p className="font-medium mt-2">{formatZAR(o.total_cents)}</p>
                      <p className="text-soft">{orderRef(o.id)}, {new Date(o.created_at).toLocaleString('en-ZA', { timeZone: 'Africa/Johannesburg', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
                      <p className="text-soft">{STATUS_LABEL[o.status]}</p>
                    </div>
                    <div className="flex flex-wrap sm:flex-col gap-2 sm:items-stretch">
                      {o.status === 'eft_awaiting_proof' && <StatusButton order={o} status="paid" main>Mark as paid</StatusButton>}
                      {o.status === 'paid' && <StatusButton order={o} status="fulfilled" main>Mark as sent</StatusButton>}
                      {!['cancelled', 'fulfilled'].includes(o.status) && <StatusButton order={o} status="cancelled">Cancel order</StatusButton>}
                      {o.status === 'fulfilled' && <StatusButton order={o} status="paid">Not sent yet</StatusButton>}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </main>
    </>
  );
}
