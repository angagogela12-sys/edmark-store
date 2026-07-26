-- Run this in the Supabase SQL editor to set up the store.

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category text not null check (category in ('drink', 'nourish', 'care')),
  description text not null default '',
  price_cents int not null,
  image_url text,
  in_stock boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  shipping_address text not null,
  payment_method text not null check (payment_method in ('payfast', 'eft')),
  status text not null default 'pending_payment'
    check (status in ('pending_payment', 'paid', 'eft_awaiting_proof', 'fulfilled', 'cancelled')),
  total_cents int not null,
  created_at timestamptz not null default now()
);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid not null references products(id),
  product_name text not null,
  unit_price_cents int not null,
  quantity int not null
);

-- Row Level Security: products are publicly readable, orders are write-only
-- from the client (reads happen via the service role key on the server).
alter table products enable row level security;
create policy "Public can read products" on products
  for select using (true);

alter table orders enable row level security;
alter table order_items enable row level security;

-- Placeholder catalog so the storefront has something to show immediately.
insert into products (slug, name, category, description, price_cents, image_url) values
  ('alka-vitality-stick', 'Alka Vitality Stick', 'drink', 'Daily alkaline sachet for water, on the go.', 24900, null),
  ('herbal-vitality-coffee', 'Herbal Vitality Coffee', 'drink', 'Smooth herbal-blend coffee, no bitterness.', 18900, null),
  ('daily-greens-capsules', 'Daily Greens Capsules', 'nourish', '60-capsule bottle of daily plant nutrients.', 32900, null),
  ('omega-balance-softgels', 'Omega Balance Softgels', 'nourish', 'Essential fatty acids for everyday balance.', 27900, null),
  ('gentle-glow-soap', 'Gentle Glow Soap', 'care', 'Plant-based bar soap for daily use.', 8900, null),
  ('herbal-toothpaste', 'Herbal Toothpaste', 'care', 'Fluoride-free, herbal fresh toothpaste.', 6900, null)
on conflict (slug) do nothing;
