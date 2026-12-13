-- v29.29: estúdio de pixel (criar acessórios dentro do jogo). Só admin cria e publica.
--
-- Quem decide se a pessoa é admin é o banco (crm_is_admin, da v29.5), nunca a página. O desenho fica aqui
-- (studio_items) e o jogo baixa o catálogo publicado por studio_catalog(), que qualquer um pode ler.
-- Publicar põe o item na venda pelo mesmo caminho dos itens normais:
--   moedas -> coin_prices (buy_look)   zcoin -> shop_items kind 'item' (loja Z-Coin)   caixa -> shop_items kind 'box' (baús)
-- Tirar de venda (status 'fora') desliga a venda mas mantém o desenho no catálogo: quem já tem continua vestindo.
-- Rodar depois de v29_5_crm. Pode rodar de novo sem apagar itens.

create table if not exists public.studio_items (
  item_id text primary key check (item_id ~ '^st_[a-z0-9_]{2,40}$'),
  name text not null check (char_length(name) between 2 and 40),
  slot text not null check (slot in ('hat', 'face', 'back', 'front', 'chest', 'legs', 'feet')),
  rarity int not null default 0 check (rarity between 0 and 4),
  origin text not null default 'moedas' check (origin in ('moedas', 'zcoin', 'caixa')),
  price int not null default 0 check (price between 0 and 100000),
  status text not null default 'rascunho' check (status in ('rascunho', 'publicado', 'fora')),
  colors jsonb not null,   -- [base, sombra, realce, detalhe] em #rrggbb
  px jsonb not null,       -- {w, h, rows[], style?, keepHair?, line?}
  author uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.studio_items enable row level security;

-- tamanho do molde de cada ponto (igual aos gabaritos)
create or replace function public.studio_dims(p_slot text) returns int[] language sql immutable set search_path = '' as $$
  select case p_slot when 'hat' then array[28, 28] when 'face' then array[28, 28] when 'back' then array[56, 56] when 'front' then array[56, 56]
    when 'chest' then array[24, 24] when 'legs' then array[8, 26] when 'feet' then array[12, 9] end
$$;

create or replace function public.studio_json(s public.studio_items) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', s.item_id, 'name', s.name, 'slot', s.slot, 'rar', s.rarity, 'origin', s.origin, 'price', s.price,
    'status', s.status, 'c', s.colors, 'px', s.px, 'at', s.updated_at)
$$;

-- catálogo do jogo: tudo que já foi publicado (à venda ou não), sem rascunho
create or replace function public.studio_catalog() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(public.studio_json(s) order by s.created_at), '[]'::jsonb) from public.studio_items s where s.status <> 'rascunho'
$$;

create or replace function public.studio_is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select public.crm_is_admin()
$$;

-- lista do estúdio (com rascunhos)
create or replace function public.studio_list() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.crm_guard();
  return coalesce((select jsonb_agg(public.studio_json(s) order by s.updated_at desc) from public.studio_items s), '[]'::jsonb);
end $$;

-- liga/desliga a venda conforme status e origem
create or replace function public.studio_sync_shop(s public.studio_items) returns void language plpgsql security definer set search_path = '' as $$
declare sale boolean := s.status = 'publicado';
begin
  if sale and s.origin = 'moedas' then
    insert into public.coin_prices (item_id, price, active) values (s.item_id, s.price, true)
      on conflict (item_id) do update set price = excluded.price, active = true;
  else
    update public.coin_prices set active = false where item_id = s.item_id;
  end if;
  if sale and s.origin in ('zcoin', 'caixa') then
    insert into public.shop_items (item_id, rarity, price_z, kind, active)
      values (s.item_id, case when s.rarity >= 4 then 3 when s.rarity >= 2 then 2 else 1 end,
              case when s.origin = 'zcoin' then s.price end, case when s.origin = 'zcoin' then 'item' else 'box' end, true)
      on conflict (item_id) do update set rarity = excluded.rarity, price_z = excluded.price_z, kind = excluded.kind, active = true;
  else
    update public.shop_items set active = false where item_id = s.item_id;
  end if;
end $$;

-- salvar / publicar (o mesmo id atualiza). Confere tudo: tamanho, letras, cores, preço.
create or replace function public.studio_save(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare id text := p->>'id'; sl text := p->>'slot'; dm int[]; px jsonb := p->'px'; r jsonb; n int := 0; c jsonb := p->'c';
  st text := coalesce(p->>'status', 'rascunho'); og text := coalesce(p->>'origin', 'moedas'); pr int := coalesce((p->>'price')::int, 0); s public.studio_items;
begin
  perform public.crm_guard();
  if id is null or id !~ '^st_[a-z0-9_]{2,40}$' then raise exception 'ID_INVALIDO'; end if;
  dm := public.studio_dims(sl);
  if dm is null then raise exception 'PONTO_INVALIDO'; end if;
  if jsonb_typeof(px) <> 'object' or (px->>'w')::int <> dm[1] or (px->>'h')::int <> dm[2] or jsonb_typeof(px->'rows') <> 'array'
     or jsonb_array_length(px->'rows') <> dm[2] then raise exception 'TAMANHO_INVALIDO'; end if;
  for r in select * from jsonb_array_elements(px->'rows') loop
    if jsonb_typeof(r) <> 'string' or char_length(r #>> '{}') <> dm[1] or (r #>> '{}') !~ '^[.hHldDwkvVrR]+$' then raise exception 'DESENHO_INVALIDO'; end if;
    n := n + char_length(regexp_replace(r #>> '{}', '\.', '', 'g'));
  end loop;
  if n = 0 then raise exception 'DESENHO_VAZIO'; end if;
  if px ? 'style' and (px->>'style') not in ('tee', 'tank', 'shirt', 'jacket', 'hoodie', 'long', 'shorts', 'sneaker', 'boot') then raise exception 'CORTE_INVALIDO'; end if;
  if jsonb_typeof(c) <> 'array' or jsonb_array_length(c) <> 4
     or exists (select 1 from jsonb_array_elements(c) x where jsonb_typeof(x) <> 'string' or (x #>> '{}') !~ '^#[0-9a-f]{6}$') then raise exception 'CORES_INVALIDAS'; end if;
  if st not in ('rascunho', 'publicado', 'fora') then raise exception 'STATUS_INVALIDO'; end if;
  if og not in ('moedas', 'zcoin', 'caixa') then raise exception 'ORIGEM_INVALIDA'; end if;
  if og in ('moedas', 'zcoin') and st = 'publicado' and pr <= 0 then raise exception 'PRECO_INVALIDO'; end if;
  -- só guarda as chaves conhecidas do desenho
  px := jsonb_strip_nulls(jsonb_build_object('w', dm[1], 'h', dm[2], 'rows', px->'rows', 'style', px->'style',
    'keepHair', case when (px->>'keepHair')::boolean then true end, 'line', case when px ? 'line' then to_jsonb(coalesce((px->>'line')::boolean, true)) end));
  insert into public.studio_items as t (item_id, name, slot, rarity, origin, price, status, colors, px, author)
    values (id, btrim(p->>'name'), sl, coalesce((p->>'rar')::int, 0), og, pr, st, c, px, auth.uid())
    on conflict (item_id) do update set name = excluded.name, slot = excluded.slot, rarity = excluded.rarity, origin = excluded.origin,
      price = excluded.price, status = excluded.status, colors = excluded.colors, px = excluded.px, updated_at = now()
    returning * into s;
  perform public.studio_sync_shop(s);
  insert into public.crm_audit (admin_id, action, target, detail) values (auth.uid(), 'estudio_' || st, null, id || ' ' || og || ' ' || pr);
  return public.studio_json(s);
end $$;

-- rascunho pode ser apagado; o que já foi publicado só sai de venda (quem tem não perde)
create or replace function public.studio_delete(p_id text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s public.studio_items;
begin
  perform public.crm_guard();
  select * into s from public.studio_items where item_id = p_id for update;
  if not found then raise exception 'ITEM_INVALIDO'; end if;
  if s.status <> 'rascunho' then raise exception 'JA_PUBLICADO'; end if;
  delete from public.studio_items where item_id = p_id;
  return jsonb_build_object('ok', true);
end $$;

-- admin ganha o item para testar vestido numa partida
create or replace function public.studio_give_me(p_id text) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform public.crm_guard();
  if not exists (select 1 from public.studio_items where item_id = p_id and status <> 'rascunho') then raise exception 'ITEM_INVALIDO'; end if;
  insert into public.items_owned (user_id, item_id, source, created_at) values (auth.uid(), p_id, 'estudio', now()) on conflict do nothing;
  return jsonb_build_object('items', jsonb_build_array(p_id));
end $$;

revoke execute on function public.studio_dims(text), public.studio_json(public.studio_items), public.studio_sync_shop(public.studio_items) from public, anon, authenticated;
revoke execute on function public.studio_catalog(), public.studio_is_admin(), public.studio_list(), public.studio_save(jsonb), public.studio_delete(text), public.studio_give_me(text) from public, anon;
grant execute on function public.studio_catalog() to anon, authenticated;
grant execute on function public.studio_is_admin(), public.studio_list(), public.studio_save(jsonb), public.studio_delete(text), public.studio_give_me(text) to authenticated;
