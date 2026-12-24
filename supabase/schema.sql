-- Rooted Wellness store. Run this whole file in the Supabase SQL editor.
-- It is safe to run again. Everything is named shop_..., so it can share a
-- project with the first version of the store without touching its tables.

create table if not exists shop_products (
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

create table if not exists shop_orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  shipping_address text not null,
  payment_method text not null check (payment_method = 'payfast'),
  status text not null default 'pending_payment'
    check (status in ('pending_payment', 'paid', 'fulfilled', 'cancelled')),
  total_cents int not null,
  created_at timestamptz not null default now()
);

create table if not exists shop_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references shop_orders(id) on delete cascade,
  product_id uuid not null references shop_products(id),
  product_name text not null,
  unit_price_cents int not null,
  quantity int not null
);

-- in_stock  = show this product in the shop
-- stock     = how many are left; empty means "don't count"
-- details   = the longer text on the product page
alter table shop_products add column if not exists stock int check (stock >= 0);
alter table shop_products add column if not exists details text not null default '';
-- PayFast is the only way to pay.
alter table shop_orders drop constraint if exists shop_orders_payment_method_check;
alter table shop_orders add constraint shop_orders_payment_method_check check (payment_method = 'payfast');
alter table shop_orders drop constraint if exists shop_orders_status_check;
alter table shop_orders add constraint shop_orders_status_check check (status in ('pending_payment', 'paid', 'fulfilled', 'cancelled'));
create index if not exists shop_order_items_order_id on shop_order_items (order_id);
create index if not exists shop_orders_created_at on shop_orders (created_at desc);

-- Anyone may read products. Orders are only reachable from the server.
alter table shop_products enable row level security;
alter table shop_orders enable row level security;
alter table shop_order_items enable row level security;
drop policy if exists "Public can read products" on shop_products;
create policy "Public can read products" on shop_products for select using (in_stock);

revoke all on shop_products, shop_orders, shop_order_items from anon, authenticated;
grant select on shop_products to anon, authenticated;
grant all on shop_products, shop_orders, shop_order_items to service_role;

-- Places an order. Prices come from the products table, never from the
-- customer's browser, and stock is taken in the same step so two people
-- can't buy the last bottle.
create or replace function shop_place_order(
  p_id uuid, p_name text, p_email text, p_phone text, p_address text,
  p_method text, p_lines jsonb
) returns int language plpgsql set search_path = public as $$
declare
  line record; item shop_products%rowtype; total int := 0;
begin
  insert into shop_orders (id, customer_name, customer_email, customer_phone, shipping_address, payment_method, status, total_cents)
  values (p_id, p_name, p_email, p_phone, p_address, p_method, 'pending_payment', 0);

  for line in
    select (l->>'productId')::uuid as product_id, sum((l->>'quantity')::int)::int as quantity
    from jsonb_array_elements(p_lines) l group by 1 order by 1
  loop
    select * into item from shop_products where id = line.product_id and in_stock for update;
    if not found or item.price_cents <= 0 then
      raise exception 'UNAVAILABLE:%', coalesce(item.name, 'An item in your cart');
    end if;
    if item.stock is not null and item.stock < line.quantity then
      raise exception 'STOCK:%:%', item.stock, item.name;
    end if;
    update shop_products set stock = stock - line.quantity where id = item.id and stock is not null;
    insert into shop_order_items (order_id, product_id, product_name, unit_price_cents, quantity)
    values (p_id, item.id, item.name, item.price_cents, line.quantity);
    total := total + item.price_cents * line.quantity;
  end loop;

  if total = 0 then raise exception 'EMPTY'; end if;
  update shop_orders set total_cents = total where id = p_id;
  return total;
end $$;

-- Changes an order's status. Cancelling puts the stock back, once.
-- Returns true only if something changed.
create or replace function shop_set_order_status(p_id uuid, p_status text)
returns boolean language plpgsql set search_path = public as $$
declare old text;
begin
  select status into old from shop_orders where id = p_id for update;
  if old is null or old = p_status then return false; end if;
  if p_status = 'cancelled' then
    update shop_products p set stock = p.stock + i.quantity
    from shop_order_items i where i.order_id = p_id and p.id = i.product_id and p.stock is not null;
  elsif old = 'cancelled' then
    update shop_products p set stock = greatest(p.stock - i.quantity, 0)
    from shop_order_items i where i.order_id = p_id and p.id = i.product_id and p.stock is not null;
  end if;
  update shop_orders set status = p_status where id = p_id;
  return true;
end $$;

revoke all on function shop_place_order(uuid, text, text, text, text, text, jsonb) from public, anon, authenticated;
revoke all on function shop_set_order_status(uuid, text) from public, anon, authenticated;
grant execute on function shop_place_order(uuid, text, text, text, text, text, jsonb) to service_role;
grant execute on function shop_set_order_status(uuid, text) to service_role;

-- Orders that were never paid give their stock back after two hours, so nobody
-- can empty the shop with orders they don't pay for.
create or replace function shop_release_unpaid()
returns int language plpgsql set search_path = public as $$
declare ids uuid[];
begin
  if not pg_try_advisory_xact_lock(hashtext('shop_release_unpaid')) then return 0; end if;
  select array_agg(id) into ids from (
    select id from shop_orders where status = 'pending_payment' and created_at < now() - interval '2 hours'
    order by created_at limit 200 for update skip locked) late;
  if ids is null then return 0; end if;
  -- Same locking order as shop_place_order, so the two never block each other.
  perform 1 from shop_products where id in (select product_id from shop_order_items where order_id = any(ids)) order by id for update;
  update shop_products p set stock = p.stock + b.quantity
  from (select product_id, sum(quantity)::int as quantity from shop_order_items where order_id = any(ids) group by 1) b
  where p.id = b.product_id and p.stock is not null;
  update shop_orders set status = 'cancelled' where id = any(ids);
  return cardinality(ids);
end $$;

-- Counts tries (signing in, ordering, newsletter) and says when it's too many.
create table if not exists shop_limits (
  key text primary key,
  tries int not null,
  until timestamptz not null
);
alter table shop_limits enable row level security;
revoke all on shop_limits from anon, authenticated;
grant all on shop_limits to service_role;
create or replace function shop_allow(p_key text, p_max int, p_seconds int)
returns boolean language plpgsql set search_path = public as $$
declare n int;
begin
  if random() < 0.01 then
    delete from shop_limits where key in (select key from shop_limits where until < now() limit 500 for update skip locked);
  end if;
  insert into shop_limits as l (key, tries, until) values (p_key, 1, now() + make_interval(secs => p_seconds))
  on conflict (key) do update set
    tries = case when l.until < now() then 1 else l.tries + 1 end,
    until = case when l.until < now() then excluded.until else l.until end
  returning tries into n;
  return n <= p_max;
end $$;
revoke all on function shop_release_unpaid() from public, anon, authenticated;
revoke all on function shop_allow(text, int, int) from public, anon, authenticated;
grant execute on function shop_release_unpaid() to service_role;
grant execute on function shop_allow(text, int, int) to service_role;
create index if not exists shop_orders_unpaid on shop_orders (created_at) where status = 'pending_payment';

-- Newsletter sign-ups. Visitors can add an email and nothing else: only the
-- server and the Supabase dashboard can read the list.
create table if not exists shop_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null check (length(email) <= 200 and email = lower(email) and email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  created_at timestamptz not null default now()
);
alter table shop_subscribers enable row level security;
revoke all on shop_subscribers from anon, authenticated;
grant insert (email) on shop_subscribers to anon;
grant all on shop_subscribers to service_role;
drop policy if exists "Anyone can sign up" on shop_subscribers;
create policy "Anyone can sign up" on shop_subscribers for insert to anon with check (length(email) between 6 and 200);

-- Where product photos uploaded from the private page are kept.
insert into storage.buckets (id, name, public) values ('product-photos', 'product-photos', true)
on conflict (id) do nothing;

-- Starting catalogue. A price of 0 shows as "Price coming soon" and can't be bought.
insert into shop_products (slug, name, category, description, price_cents) values
  ('splina-liquid-chlorophyll', 'Splina Liquid Chlorophyll', 'drink', 'A 500 ml bottle of liquid chlorophyll, to stir into water.', 79000),
  ('alka-vitality-stick', 'Alka Vitality Stick', 'drink', 'Daily alkaline sachet for water, on the go.', 24900),
  ('herbal-vitality-coffee', 'Herbal Vitality Coffee', 'drink', 'Smooth herbal-blend coffee, no bitterness.', 18900),
  ('daily-greens-capsules', 'Daily Greens Capsules', 'nourish', '60-capsule bottle of daily plant nutrients.', 32900),
  ('omega-balance-softgels', 'Omega Balance Softgels', 'nourish', 'Essential fatty acids for everyday balance.', 27900),
  ('gentle-glow-soap', 'Gentle Glow Soap', 'care', 'Plant-based bar soap for daily use.', 8900),
  ('herbal-toothpaste', 'Herbal Toothpaste', 'care', 'Fluoride-free, herbal fresh toothpaste.', 6900)
on conflict (slug) do nothing;
