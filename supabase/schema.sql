-- Run this in the Supabase SQL Editor to create the storefront products table.
create table if not exists public.products (
  id text primary key,
  name text not null,
  category text not null,
  price integer not null check (price >= 0),
  compare_at_price integer check (compare_at_price is null or compare_at_price >= price),
  image_url text not null,
  badge text,
  color text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;
drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products"
  on public.products for select
  using (is_active = true);

insert into public.products (id, name, category, price, compare_at_price, image_url, badge, color) values
('p1', 'Aura Smart Watch Series 5', 'เทคโนโลยี', 12900, 15900, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85', 'ลด 19%', '#e7e4df'),
('p2', 'Everyday Leather Tote', 'แฟชั่น', 4890, null, 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=85', 'ขายดี', '#e7ddd1'),
('p3', 'Ceramic Morning Set', 'บ้านและไลฟ์สไตล์', 1690, 2190, 'https://images.unsplash.com/photo-1493857671505-72967e2e2760?auto=format&fit=crop&w=900&q=85', 'New in', '#e9e4de'),
('p4', 'Sculpted Home Speaker', 'เทคโนโลยี', 7590, null, 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=85', null, '#e1e3e4'),
('p5', 'Linen Weekend Shirt', 'แฟชั่น', 2290, 2890, 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=85', 'ลด 20%', '#e9e5dc'),
('p6', 'Soft Form Table Lamp', 'บ้านและไลฟ์สไตล์', 3590, null, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=85', null, '#e7e2dc'),
('p7', 'Minimal Analog Watch', 'แฟชั่น', 5990, null, 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=900&q=85', 'ขายดี', '#e4e2de'),
('p8', 'Travel Essentials Kit', 'บ้านและไลฟ์สไตล์', 1890, null, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85', 'New in', '#e6e3de')
on conflict (id) do nothing;
