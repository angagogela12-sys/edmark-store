-- Rooted Wellness store. Run this whole file in the Supabase SQL editor.
-- It is safe to run again, and safe to run over the first version of the store.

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

-- in_stock  = show this product in the shop
-- stock     = how many are left; empty means "don't count"
-- details   = the longer text on the product page
alter table products add column if not exists stock int check (stock >= 0);
alter table products add column if not exists details text not null default '';
create index if not exists order_items_order_id on order_items (order_id);
create index if not exists orders_created_at on orders (created_at desc);

-- Anyone may read products. Orders are only reachable from the server.
alter table products enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
drop policy if exists "Public can read products" on products;
create policy "Public can read products" on products for select using (in_stock);

-- Places an order. Prices come from the products table, never from the
-- customer's browser, and stock is taken in the same step so two people
-- can't buy the last bottle.
create or replace function place_order(
  p_id uuid, p_name text, p_email text, p_phone text, p_address text,
  p_method text, p_lines jsonb
) returns int language plpgsql set search_path = public as $$
declare
  line record; item products%rowtype; total int := 0;
begin
  insert into orders (id, customer_name, customer_email, customer_phone, shipping_address, payment_method, status, total_cents)
  values (p_id, p_name, p_email, p_phone, p_address, p_method,
          case p_method when 'eft' then 'eft_awaiting_proof' else 'pending_payment' end, 0);

  for line in
    select (l->>'productId')::uuid as product_id, sum((l->>'quantity')::int)::int as quantity
    from jsonb_array_elements(p_lines) l group by 1 order by 1
  loop
    select * into item from products where id = line.product_id and in_stock for update;
    if not found or item.price_cents <= 0 then
      raise exception 'UNAVAILABLE:%', coalesce(item.name, 'An item in your cart');
    end if;
    if item.stock is not null and item.stock < line.quantity then
      raise exception 'STOCK:%:%', item.stock, item.name;
    end if;
    update products set stock = stock - line.quantity where id = item.id and stock is not null;
    insert into order_items (order_id, product_id, product_name, unit_price_cents, quantity)
    values (p_id, item.id, item.name, item.price_cents, line.quantity);
    total := total + item.price_cents * line.quantity;
  end loop;

  if total = 0 then raise exception 'EMPTY'; end if;
  update orders set total_cents = total where id = p_id;
  return total;
end $$;

-- Changes an order's status. Cancelling puts the stock back, once.
-- Returns true only if something changed.
create or replace function set_order_status(p_id uuid, p_status text)
returns boolean language plpgsql set search_path = public as $$
declare old text;
begin
  select status into old from orders where id = p_id for update;
  if old is null or old = p_status then return false; end if;
  if p_status = 'cancelled' then
    update products p set stock = p.stock + i.quantity
    from order_items i where i.order_id = p_id and p.id = i.product_id and p.stock is not null;
  elsif old = 'cancelled' then
    update products p set stock = greatest(p.stock - i.quantity, 0)
    from order_items i where i.order_id = p_id and p.id = i.product_id and p.stock is not null;
  end if;
  update orders set status = p_status where id = p_id;
  return true;
end $$;

revoke all on function place_order(uuid, text, text, text, text, text, jsonb) from public, anon, authenticated;
revoke all on function set_order_status(uuid, text) from public, anon, authenticated;
grant execute on function place_order(uuid, text, text, text, text, text, jsonb) to service_role;
grant execute on function set_order_status(uuid, text) to service_role;

-- Where product photos uploaded from the private page are kept.
insert into storage.buckets (id, name, public) values ('product-photos', 'product-photos', true)
on conflict (id) do nothing;

-- Starting catalogue. A price of 0 shows as "Price coming soon" and can't be bought.
insert into products (slug, name, category, description, price_cents) values
  ('splina-liquid-chlorophyll', 'Splina Liquid Chlorophyll', 'drink', 'A 500 ml bottle of liquid chlorophyll, to stir into water.', 0),
  ('alka-vitality-stick', 'Alka Vitality Stick', 'drink', 'Daily alkaline sachet for water, on the go.', 24900),
  ('herbal-vitality-coffee', 'Herbal Vitality Coffee', 'drink', 'Smooth herbal-blend coffee, no bitterness.', 18900),
  ('daily-greens-capsules', 'Daily Greens Capsules', 'nourish', '60-capsule bottle of daily plant nutrients.', 32900),
  ('omega-balance-softgels', 'Omega Balance Softgels', 'nourish', 'Essential fatty acids for everyday balance.', 27900),
  ('gentle-glow-soap', 'Gentle Glow Soap', 'care', 'Plant-based bar soap for daily use.', 8900),
  ('herbal-toothpaste', 'Herbal Toothpaste', 'care', 'Fluoride-free, herbal fresh toothpaste.', 6900)
on conflict (slug) do nothing;
