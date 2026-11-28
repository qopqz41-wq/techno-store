create table if not exists public.tech_products (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    model text not null default '',
    category text not null check (category in ('phone', 'laptop', 'computer', 'accessory')),
    price numeric(14, 2) not null check (price >= 0),
    image_url text not null default '',
    description text not null default '',
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    constraint tech_products_name_model_unique unique (name, model)
);

alter table public.tech_products enable row level security;

grant usage on schema public to anon, authenticated;
grant select on public.tech_products to anon, authenticated;

drop policy if exists "Public can read active tech products" on public.tech_products;
create policy "Public can read active tech products"
    on public.tech_products
    for select
    to anon, authenticated
    using (is_active = true);

insert into public.tech_products (name, model, category, price, image_url, description)
values
    ('iPhone 16 Pro', '256 GB · Natural Titanium', 'phone', 15999000,
        'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=800&q=80',
        'A18 Pro chip va professional kamera tizimi.'),
    ('Samsung Galaxy S25 Ultra', '256 GB · Titanium Gray', 'phone', 14999000,
        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80',
        'Yuqori aniqlikdagi kamera va S Pen.'),
    ('MacBook Pro 14”', 'M4 · 16 GB · 512 GB SSD', 'laptop', 22999000,
        'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
        'Ijodkorlar va mutaxassislar uchun kuchli noutbuk.'),
    ('ASUS Zenbook 14', 'Core Ultra 7 · 16 GB · 1 TB', 'laptop', 13999000,
        'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80',
        'Yengil korpus, OLED ekran va uzoq batareya.'),
    ('Gaming PC Aurora', 'RTX 4070 · Core i7 · 32 GB', 'computer', 18999000,
        'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=800&q=80',
        'Yuqori unumdorlikdagi tayyor o‘yin kompyuteri.'),
    ('iMac 24”', 'M4 · 16 GB · 256 GB SSD', 'computer', 19999000,
        'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80',
        'Ish va ijod uchun nafis all-in-one kompyuter.'),
    ('AirPods Pro 2', 'USB-C · Active Noise Cancellation', 'accessory', 2999000,
        'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=800&q=80',
        'Shovqinni faol kamaytirish va tiniq ovoz.'),
    ('Apple Watch Series 10', '46 mm · Jet Black', 'accessory', 5499000,
        'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?auto=format&fit=crop&w=800&q=80',
        'Salomatlik, mashg‘ulot va kundalik bildirishnomalar.')
on conflict (name, model) do nothing;

-- Faqat Supabase Authentication orqali kirgan foydalanuvchilarga yozish huquqi.
drop policy if exists "Authenticated can insert tech products" on public.tech_products;
create policy "Authenticated can insert tech products"
    for insert to authenticated
    with check (true);

drop policy if exists "Authenticated can update tech products" on public.tech_products;
create policy "Authenticated can update tech products"
    for update to authenticated
    using (true)
    with check (true);

drop policy if exists "Authenticated can delete tech products" on public.tech_products;
create policy "Authenticated can delete tech products"
    for delete to authenticated
    using (true);
