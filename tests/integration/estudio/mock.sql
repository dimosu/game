-- Tabelas da loja que o estúdio usa (colunas iguais às do Supabase).
create table public.coin_prices (item_id text primary key, price integer not null check (price > 0), active boolean not null default true);
create table public.shop_items (item_id text not null primary key, rarity integer not null, price_z integer, kind text default 'item' not null, active boolean default true not null);
alter table public.items_owned add column source text, add column created_at timestamptz default now();
alter table public.items_owned add primary key (user_id, item_id);
