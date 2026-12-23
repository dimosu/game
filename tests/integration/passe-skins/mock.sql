-- só as colunas que a migração usa
do $$ begin create role anon; exception when duplicate_object then null; end $$;
do $$ begin create role authenticated; exception when duplicate_object then null; end $$;
create table public.profiles (id uuid primary key, name text);
create table public.items_owned (user_id uuid references public.profiles (id) on delete cascade, item_id text, source text, created_at timestamptz, primary key (user_id, item_id));
create table public.coin_prices (item_id text primary key, price int, active boolean);
create table public.shop_items (item_id text primary key, rarity int, price_z int, kind text, active boolean);
create table public.pass_rewards (season int, level int, track text, kind text, amount int, item_id text);
create table public.studio_items (item_id text primary key, status text);
create table public.arm_skins (item_id text primary key, status text);
insert into public.profiles values ('00000000-0000-0000-0000-000000000001', 'vip'), ('00000000-0000-0000-0000-000000000002', 'comum');
insert into public.coin_prices values ('roupa', 100, true), ('aposentada', 100, false);
insert into public.shop_items values ('caixa1', 1, null, 'box', true), ('pacote', 1, 9, 'pack', true);
insert into public.pass_rewards values (1, 1, 'free', 'item', 1, 'passe1'), (1, 2, 'free', 'coins', 50, null);
insert into public.items_owned values ('00000000-0000-0000-0000-000000000001', 'roupa', 'moedas', now());
