-- v29.43: estúdio de ARMAS (lançar skin de arma pelo jogo). Só admin cria e publica, igual ao estúdio de roupa (v29.29).
--
-- A skin do estúdio é uma receita em cima da arte padrão da arma (a folha do dono): rampa de cor por grupo de tom
-- (corpo, acento, mata, detalhe, mira), um padrão opcional (camo, grafite, listras, confete) e pixels pintados à mão
-- por cima. O jogo monta a imagem na hora (tools/patches/v29.43-armas/estudio-armas.js), então o banco só guarda a receita.
-- id da skin: wsk_<arma>_e-<slug>. Publicar põe o preço em coin_prices e a compra é a de sempre (buy_look).
-- Tirar de venda (status 'fora') desliga a venda, mas quem comprou continua usando.
-- Rodar depois de v29_29_estudio e v29_43_armas. Pode rodar de novo sem apagar nada.

create table if not exists public.arm_skins (
  item_id text primary key check (item_id ~ '^wsk_[a-z0-9]{2,12}_e-[a-z0-9-]{2,30}$'),
  arma text not null check (arma ~ '^[a-z0-9]{2,12}$'),
  name text not null check (char_length(name) between 2 and 30),
  rarity int not null default 1 check (rarity between 0 and 2),
  price int not null default 0 check (price between 0 and 100000),
  status text not null default 'rascunho' check (status in ('rascunho', 'publicado', 'fora')),
  receita jsonb not null,   -- {slots:{corpo:'ouro',...}, padrao?:{tipo, em[], cores[]}, px?:{"x,y":"#rrggbb"}}
  author uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.arm_skins enable row level security;

create or replace function public.arm_skin_json(s public.arm_skins) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', s.item_id, 'arma', s.arma, 'skin', substr(s.item_id, char_length(s.arma) + 6), 'n', s.name, 'r', s.rarity,
    'preco', s.price, 'status', s.status, 'receita', s.receita, 'at', s.updated_at)
$$;

-- catálogo do jogo: tudo que já foi publicado (à venda ou fora), sem rascunho. Qualquer um lê.
create or replace function public.arm_catalog() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(public.arm_skin_json(s) order by s.created_at), '[]'::jsonb) from public.arm_skins s where s.status <> 'rascunho'
$$;

create or replace function public.arm_studio_list() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.crm_guard();
  return coalesce((select jsonb_agg(public.arm_skin_json(s) order by s.updated_at desc) from public.arm_skins s), '[]'::jsonb);
end $$;

create or replace function public.arm_studio_save(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare a text := p->>'arma'; slug text := p->>'slug'; id text; rc jsonb := p->'receita'; sl jsonb; pd jsonb; px jsonb;
  st text := coalesce(p->>'status', 'rascunho'); pr int := coalesce((p->>'preco')::int, 0); rr int := coalesce((p->>'r')::int, 1);
  rampas text[] := array['vermelho','vinho','metal','amarelo','madeira','vidroVerde','vidroMarrom','folha','terra','lata','azul','couro',
    'branco','roxo','feltro','pedra','vidro','verde','ferrugem','polimero','aco','areia','tijolo','ouro','mata','rosa','ciano','cromo','sangue','gelo','lima'];
  k text; v jsonb; s public.arm_skins;
begin
  perform public.crm_guard();
  if a is null or a !~ '^[a-z0-9]{2,12}$' then raise exception 'ARMA_INVALIDA'; end if;
  if slug is null or slug !~ '^[a-z0-9-]{2,30}$' then raise exception 'ID_INVALIDO'; end if;
  id := 'wsk_' || a || '_e-' || slug;
  if jsonb_typeof(rc) <> 'object' then raise exception 'RECEITA_INVALIDA'; end if;
  sl := coalesce(rc->'slots', '{}'::jsonb);
  if jsonb_typeof(sl) <> 'object' then raise exception 'RECEITA_INVALIDA'; end if;
  for k, v in select * from jsonb_each(sl) loop
    if k not in ('corpo', 'acento', 'cabo', 'mata', 'detalhe', 'mira') or jsonb_typeof(v) <> 'string' or not ((v #>> '{}') = any(rampas)) then
      raise exception 'COR_INVALIDA'; end if;
  end loop;
  pd := rc->'padrao';
  if pd is not null and jsonb_typeof(pd) <> 'null' then
    if jsonb_typeof(pd) <> 'object' or (pd->>'tipo') not in ('camo', 'grafite', 'listras', 'confete')
       or jsonb_typeof(pd->'em') <> 'array' or jsonb_typeof(pd->'cores') <> 'array' or jsonb_array_length(pd->'cores') not between 1 and 5
       or exists (select 1 from jsonb_array_elements_text(pd->'em') x where x not in ('corpo', 'acento', 'mata'))
       or exists (select 1 from jsonb_array_elements_text(pd->'cores') x where not (x = any(rampas))) then raise exception 'PADRAO_INVALIDO'; end if;
    pd := jsonb_build_object('tipo', pd->'tipo', 'em', pd->'em', 'cores', pd->'cores');
  else
    pd := null;
  end if;
  px := coalesce(rc->'px', '{}'::jsonb);
  if jsonb_typeof(px) <> 'object' or (select count(*) from jsonb_object_keys(px)) > 3000
     or exists (select 1 from jsonb_each(px) e where e.key !~ '^[0-9]{1,3},[0-9]{1,3}$' or jsonb_typeof(e.value) <> 'string'
                or (e.value #>> '{}') !~ '^(#[0-9a-f]{6}|x)$') then raise exception 'PINTURA_INVALIDA'; end if;
  if sl = '{}'::jsonb and pd is null and px = '{}'::jsonb then raise exception 'SKIN_VAZIA'; end if;
  if st not in ('rascunho', 'publicado', 'fora') then raise exception 'STATUS_INVALIDO'; end if;
  if rr not between 0 and 2 then raise exception 'RARIDADE_INVALIDA'; end if;
  if st = 'publicado' and pr <= 0 then raise exception 'PRECO_INVALIDO'; end if;
  rc := jsonb_strip_nulls(jsonb_build_object('slots', sl, 'padrao', pd, 'px', case when px <> '{}'::jsonb then px end));
  insert into public.arm_skins as t (item_id, arma, name, rarity, price, status, receita, author)
    values (id, a, upper(btrim(p->>'n')), rr, pr, st, rc, auth.uid())
    on conflict (item_id) do update set name = excluded.name, rarity = excluded.rarity, price = excluded.price, status = excluded.status,
      receita = excluded.receita, updated_at = now()
    returning * into s;
  if st = 'publicado' then
    insert into public.coin_prices (item_id, price, active) values (id, pr, true)
      on conflict (item_id) do update set price = excluded.price, active = true;
  else
    update public.coin_prices set active = false where item_id = id;
  end if;
  insert into public.crm_audit (admin_id, action, target, detail) values (auth.uid(), 'estudio_arma_' || st, null, id || ' ' || pr);
  return public.arm_skin_json(s);
end $$;

-- rascunho pode ser apagado; o que já foi publicado só sai de venda (quem tem não perde)
create or replace function public.arm_studio_delete(p_id text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s public.arm_skins;
begin
  perform public.crm_guard();
  select * into s from public.arm_skins where item_id = p_id for update;
  if not found then raise exception 'ITEM_INVALIDO'; end if;
  if s.status <> 'rascunho' then raise exception 'JA_PUBLICADO'; end if;
  delete from public.arm_skins where item_id = p_id;
  return jsonb_build_object('ok', true);
end $$;

-- admin ganha a skin para testar numa partida
create or replace function public.arm_studio_give_me(p_id text) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform public.crm_guard();
  if not exists (select 1 from public.arm_skins where item_id = p_id and status <> 'rascunho') then raise exception 'ITEM_INVALIDO'; end if;
  insert into public.items_owned (user_id, item_id, source, created_at) values (auth.uid(), p_id, 'estudio', now()) on conflict do nothing;
  return jsonb_build_object('items', jsonb_build_array(p_id));
end $$;

revoke execute on function public.arm_skin_json(public.arm_skins) from public, anon, authenticated;
revoke execute on function public.arm_catalog(), public.arm_studio_list(), public.arm_studio_save(jsonb), public.arm_studio_delete(text),
  public.arm_studio_give_me(text) from public, anon;
grant execute on function public.arm_catalog() to anon, authenticated;
grant execute on function public.arm_studio_list(), public.arm_studio_save(jsonb), public.arm_studio_delete(text), public.arm_studio_give_me(text) to authenticated;
