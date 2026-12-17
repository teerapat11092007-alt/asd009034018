-- Run after schema.sql in the Supabase SQL Editor.
-- This migration adds customer accounts, favorites, inventory, and server-priced orders.

create extension if not exists pgcrypto;

alter table public.products
  add column if not exists stock_quantity integer not null default 100
    check (stock_quantity >= 0);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  is_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default ('LUM-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))),
  user_id uuid not null references auth.users(id) on delete restrict,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  shipping_address text not null,
  shipping_district text not null,
  shipping_province text not null,
  shipping_postal_code text not null,
  subtotal integer not null default 0 check (subtotal >= 0),
  shipping_fee integer not null default 0 check (shipping_fee >= 0),
  total integer not null default 0 check (total >= 0),
  currency text not null default 'thb' check (currency = 'thb'),
  status text not null default 'pending_payment'
    check (status in ('pending_payment', 'paid', 'processing', 'shipped', 'completed', 'cancelled', 'refunded')),
  payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  payment_provider text,
  payment_reference text,
  shipping_carrier text,
  tracking_number text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.orders add column if not exists shipping_carrier text;
alter table public.orders add column if not exists tracking_number text;

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text references public.products(id) on delete set null,
  product_name text not null,
  image_url text not null,
  unit_price integer not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  line_total integer not null check (line_total >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.payment_slips (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null unique,
  review_status text not null default 'pending_review'
    check (review_status in ('pending_review', 'approved', 'rejected')),
  review_note text,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists orders_user_created_idx on public.orders (user_id, created_at desc);
create index if not exists order_items_order_idx on public.order_items (order_id);
create index if not exists payment_slips_review_idx on public.payment_slips (review_status, created_at);
create unique index if not exists payment_slips_one_pending_per_order_idx
  on public.payment_slips (order_id) where review_status = 'pending_review';

alter table public.profiles enable row level security;
alter table public.favorites enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payment_slips enable row level security;

drop policy if exists "Customers can read own profile" on public.profiles;
create policy "Customers can read own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
drop policy if exists "Customers can update own profile" on public.profiles;
create policy "Customers can update own profile" on public.profiles
  for update to authenticated using (id = (select auth.uid()))
  with check (id = (select auth.uid()));
revoke update on public.profiles from authenticated;
grant update (full_name, phone) on public.profiles to authenticated;

drop policy if exists "Customers can manage own favorites" on public.favorites;
create policy "Customers can manage own favorites" on public.favorites
  for all to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "Customers can read own orders" on public.orders;
create policy "Customers can read own orders" on public.orders
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "Customers can read own order items" on public.order_items;
create policy "Customers can read own order items" on public.order_items
  for select to authenticated using (
    exists (
      select 1 from public.orders
      where orders.id = order_items.order_id
        and orders.user_id = (select auth.uid())
    )
  );

drop policy if exists "Customers can read own payment slips" on public.payment_slips;
create policy "Customers can read own payment slips" on public.payment_slips
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "Customers can submit own payment slips" on public.payment_slips;
create policy "Customers can submit own payment slips" on public.payment_slips
  for insert to authenticated with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.orders
      where orders.id = payment_slips.order_id
        and orders.user_id = (select auth.uid())
        and orders.payment_status = 'pending'
    )
  );

drop policy if exists "Admins can read all payment slips" on public.payment_slips;
create policy "Admins can read all payment slips" on public.payment_slips
  for select to authenticated using (
    exists (select 1 from public.profiles where profiles.id = (select auth.uid()) and profiles.is_admin)
  );

drop policy if exists "Admins can read all orders" on public.orders;
create policy "Admins can read all orders" on public.orders
  for select to authenticated using (
    exists (select 1 from public.profiles where profiles.id = (select auth.uid()) and profiles.is_admin)
  );
drop policy if exists "Admins can read all order items" on public.order_items;
create policy "Admins can read all order items" on public.order_items
  for select to authenticated using (
    exists (select 1 from public.profiles where profiles.id = (select auth.uid()) and profiles.is_admin)
  );
drop policy if exists "Admins can manage products" on public.products;
create policy "Admins can manage products" on public.products
  for all to authenticated using (
    exists (select 1 from public.profiles where profiles.id = (select auth.uid()) and profiles.is_admin)
  ) with check (
    exists (select 1 from public.profiles where profiles.id = (select auth.uid()) and profiles.is_admin)
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('payment-slips', 'payment-slips', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "Customers can upload own payment slip files" on storage.objects;
create policy "Customers can upload own payment slip files" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'payment-slips'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
drop policy if exists "Customers and admins can view payment slip files" on storage.objects;
create policy "Customers and admins can view payment slip files" on storage.objects
  for select to authenticated using (
    bucket_id = 'payment-slips'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or exists (select 1 from public.profiles where profiles.id = (select auth.uid()) and profiles.is_admin)
    )
  );

create or replace function public.handle_new_customer()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row execute procedure public.handle_new_customer();

create or replace function public.create_checkout_order(
  p_items jsonb,
  p_customer_name text,
  p_customer_email text,
  p_customer_phone text,
  p_shipping_address text,
  p_shipping_district text,
  p_shipping_province text,
  p_shipping_postal_code text
)
returns table (created_order_id uuid, created_order_number text, created_total integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_order_id uuid;
  v_order_number text;
  v_subtotal integer := 0;
  v_item jsonb;
  v_product_id text;
  v_quantity integer;
  v_product public.products%rowtype;
  v_line_total integer;
  v_shipping_fee integer := 0;
begin
  if v_user_id is null then
    raise exception 'Sign in is required to place an order';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 50 then
    raise exception 'The cart must contain between 1 and 50 items';
  end if;
  if length(trim(coalesce(p_customer_name, ''))) < 2
     or position('@' in coalesce(p_customer_email, '')) < 2
     or length(trim(coalesce(p_customer_phone, ''))) < 8
     or length(trim(coalesce(p_shipping_address, ''))) < 5
     or length(trim(coalesce(p_shipping_district, ''))) < 2
     or length(trim(coalesce(p_shipping_province, ''))) < 2
     or coalesce(p_shipping_postal_code, '') !~ '^[0-9]{5}$' then
    raise exception 'Please provide valid customer and shipping details';
  end if;

  insert into public.orders (
    user_id, customer_name, customer_email, customer_phone,
    shipping_address, shipping_district, shipping_province,
    shipping_postal_code, shipping_fee
  ) values (
    v_user_id, trim(p_customer_name), lower(trim(p_customer_email)), trim(p_customer_phone),
    trim(p_shipping_address), trim(p_shipping_district), trim(p_shipping_province),
    trim(p_shipping_postal_code), v_shipping_fee
  ) returning id, order_number into v_order_id, v_order_number;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_product_id := v_item ->> 'id';
    if coalesce(v_item ->> 'quantity', '') !~ '^[0-9]{1,2}$' then
      raise exception 'Invalid quantity in cart';
    end if;
    v_quantity := (v_item ->> 'quantity')::integer;
    if v_quantity < 1 or v_quantity > 20 then
      raise exception 'Each product quantity must be between 1 and 20';
    end if;

    select * into v_product
    from public.products
    where id = v_product_id and is_active = true
    for update;
    if not found then
      raise exception 'A product in the cart is unavailable';
    end if;
    if v_product.stock_quantity < v_quantity then
      raise exception 'Not enough stock for %', v_product.name;
    end if;

    update public.products
      set stock_quantity = stock_quantity - v_quantity
      where id = v_product.id;
    v_line_total := v_product.price * v_quantity;
    v_subtotal := v_subtotal + v_line_total;
    insert into public.order_items (
      order_id, product_id, product_name, image_url, unit_price, quantity, line_total
    ) values (
      v_order_id, v_product.id, v_product.name, v_product.image_url,
      v_product.price, v_quantity, v_line_total
    );
  end loop;

  update public.orders
    set subtotal = v_subtotal, total = v_subtotal + v_shipping_fee, updated_at = now()
    where id = v_order_id;

  return query select v_order_id, v_order_number, v_subtotal + v_shipping_fee;
end;
$$;

revoke all on function public.create_checkout_order(jsonb, text, text, text, text, text, text, text) from public, anon;
grant execute on function public.create_checkout_order(jsonb, text, text, text, text, text, text, text) to authenticated;

create or replace function public.review_payment_slip(
  p_slip_id uuid,
  p_approved boolean,
  p_review_note text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_slip public.payment_slips%rowtype;
begin
  if v_user_id is null or not exists (
    select 1 from public.profiles where id = v_user_id and is_admin = true
  ) then
    raise exception 'Administrator access is required';
  end if;

  select * into v_slip from public.payment_slips where id = p_slip_id for update;
  if not found then raise exception 'Payment slip not found'; end if;
  if v_slip.review_status <> 'pending_review' then raise exception 'Payment slip has already been reviewed'; end if;

  update public.payment_slips
    set review_status = case when p_approved then 'approved' else 'rejected' end,
        review_note = nullif(trim(coalesce(p_review_note, '')), ''),
        reviewed_by = v_user_id,
        reviewed_at = now()
    where id = p_slip_id;

  if p_approved then
    update public.orders
      set payment_status = 'paid', status = 'processing',
          payment_provider = 'manual_promptpay', updated_at = now()
      where id = v_slip.order_id and payment_status = 'pending';
    if not found then raise exception 'Order is no longer awaiting payment'; end if;
  end if;
end;
$$;

revoke all on function public.review_payment_slip(uuid, boolean, text) from public, anon;
grant execute on function public.review_payment_slip(uuid, boolean, text) to authenticated;

create or replace function public.admin_update_order_fulfillment(
  p_order_id uuid,
  p_status text,
  p_shipping_carrier text default null,
  p_tracking_number text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_order public.orders%rowtype;
  v_line record;
begin
  if v_user_id is null or not exists (
    select 1 from public.profiles where id = v_user_id and is_admin = true
  ) then
    raise exception 'Administrator access is required';
  end if;
  if p_status is null or p_status not in ('processing', 'shipped', 'completed', 'cancelled') then
    raise exception 'Invalid order status';
  end if;
  if p_status = 'shipped' and (length(trim(coalesce(p_shipping_carrier, ''))) < 2 or length(trim(coalesce(p_tracking_number, ''))) < 3) then
    raise exception 'Carrier and tracking number are required before shipping';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then raise exception 'Order not found'; end if;
  if v_order.payment_status <> 'paid' and p_status not in ('cancelled') then
    raise exception 'Only paid orders can be processed';
  end if;
  if p_status = 'cancelled' and v_order.payment_status = 'paid' then
    raise exception 'Paid orders need a manual refund before cancellation';
  end if;
  if p_status = 'cancelled' and v_order.status <> 'cancelled' then
    for v_line in
      select product_id, sum(quantity)::integer as quantity
      from public.order_items where order_id = p_order_id and product_id is not null
      group by product_id
    loop
      update public.products set stock_quantity = stock_quantity + v_line.quantity where id = v_line.product_id;
    end loop;
  end if;

  update public.orders
    set status = p_status,
        payment_status = case when p_status = 'cancelled' then 'failed' else payment_status end,
        shipping_carrier = nullif(trim(coalesce(p_shipping_carrier, '')), ''),
        tracking_number = nullif(trim(coalesce(p_tracking_number, '')), ''),
        updated_at = now()
    where id = p_order_id;
end;
$$;

revoke all on function public.admin_update_order_fulfillment(uuid, text, text, text) from public, anon;
grant execute on function public.admin_update_order_fulfillment(uuid, text, text, text) to authenticated;
