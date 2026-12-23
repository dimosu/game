-- v29.68: ESTÚDIO DE ARMAS novo. Duas coisas:
--   1) skin de arma com desenho livre: receita.arte (antes só dava cor em cima da arte de fábrica). As skins antigas não mudam.
--   2) ARMA NOVA feita no estúdio: tabela arm_weapons (desenho + números). O jogo lê arm_weapon_catalog() e põe a arma na loja da partida.
-- Só admin cria e publica (crm_guard), tudo fica no crm_audit, e os limites dos números são conferidos aqui também.
-- Não mexe em Z-Coin nem em compra: arma nova se compra com o R$ da partida; skin continua em coin_prices, como na v29.43.
-- Arma publicada não volta a rascunho nem é apagada: sai de venda (status 'fora') e quem está com ela não perde.
-- arte = {w, h, d (1|2), pal: ["#rrggbb"...até 62], px: [h linhas de w letras], pega: [x,y], ponta: [x,y], apoio: [x,y]|null}
-- Rodar depois de v29_43_estudio_armas. Pode rodar de novo sem apagar nada.

create or replace function public.arm_ponto_ok(p jsonb, w int, h int) returns boolean language plpgsql immutable set search_path = '' as $$
begin
  if p is null or jsonb_typeof(p) <> 'array' or jsonb_array_length(p) <> 2 then return false; end if;
  if jsonb_typeof(p->0) <> 'number' or jsonb_typeof(p->1) <> 'number' then return false; end if;
  return (p->>0)::numeric between 0 and w - 1 and (p->>1)::numeric between 0 and h - 1;
end $$;

create or replace function public.arm_arte_ok(a jsonb) returns boolean language plpgsql immutable set search_path = '' as $$
declare w int; h int; n int; ab text := '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'; tudo text;
begin
  if a is null or jsonb_typeof(a) <> 'object' or jsonb_typeof(a->'w') is distinct from 'number' or jsonb_typeof(a->'h') is distinct from 'number'
     or jsonb_typeof(a->'d') is distinct from 'number' or jsonb_typeof(a->'pal') is distinct from 'array' or jsonb_typeof(a->'px') is distinct from 'array' then return false; end if;
  if (a->>'w') !~ '^[0-9]{1,3}$' or (a->>'h') !~ '^[0-9]{1,2}$' or (a->>'d') !~ '^[12]$' then return false; end if;
  w := (a->>'w')::int; h := (a->>'h')::int; n := jsonb_array_length(a->'pal');
  if w not between 4 and 128 or h not between 4 and 64 or n not between 1 and 62 or jsonb_array_length(a->'px') <> h then return false; end if;
  if exists (select 1 from jsonb_array_elements(a->'pal') e where jsonb_typeof(e.value) <> 'string' or (e.value #>> '{}') !~ '^#[0-9a-f]{6}$') then return false; end if;
  if exists (select 1 from jsonb_array_elements(a->'px') e where jsonb_typeof(e.value) <> 'string' or char_length(e.value #>> '{}') <> w) then return false; end if;
  select string_agg(e.value #>> '{}', '') into tudo from jsonb_array_elements(a->'px') e;
  -- tirando o vazio e as letras da paleta não pode sobrar nada
  if translate(tudo, '.' || left(ab, n), '') <> '' or char_length(replace(tudo, '.', '')) < 6 then return false; end if;
  return public.arm_ponto_ok(a->'pega', w, h) and public.arm_ponto_ok(a->'ponta', w, h)
    and (a->'apoio' is null or jsonb_typeof(a->'apoio') = 'null' or public.arm_ponto_ok(a->'apoio', w, h));
end $$;

-- só os campos conhecidos vão para a tabela
create or replace function public.arm_arte_so(a jsonb) returns jsonb language sql immutable set search_path = '' as $$
  select jsonb_build_object('w', a->'w', 'h', a->'h', 'd', a->'d', 'pal', a->'pal', 'px', a->'px', 'pega', a->'pega', 'ponta', a->'ponta', 'apoio', coalesce(a->'apoio', 'null'::jsonb))
$$;

-- ---------- 1) skin com desenho livre ----------
create or replace function public.arm_studio_save(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare a text := p->>'arma'; slug text := p->>'slug'; id text; rc jsonb := p->'receita'; sl jsonb; pd jsonb; px jsonb;
  st text := coalesce(p->>'status', 'rascunho'); pr int := coalesce((p->>'preco')::int, 0); rr int := coalesce((p->>'r')::int, 1);
  rampas text[] := array['vermelho','vinho','metal','amarelo','madeira','vidroVerde','vidroMarrom','folha','terra','lata','azul','couro',
    'branco','roxo','feltro','pedra','vidro','verde','ferrugem','polimero','aco','areia','tijolo','ouro','mata','rosa','ciano','cromo','sangue','gelo','lima'];
  k text; v jsonb; ar jsonb; s public.arm_skins;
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
  ar := rc->'arte';
  if ar is not null and jsonb_typeof(ar) <> 'null' then
    if not coalesce(public.arm_arte_ok(ar), false) then raise exception 'ARTE_INVALIDA'; end if;
    ar := public.arm_arte_so(ar);
  else
    ar := null;
  end if;
  if ar is null and sl = '{}'::jsonb and pd is null and px = '{}'::jsonb then raise exception 'SKIN_VAZIA'; end if;
  if st not in ('rascunho', 'publicado', 'fora') then raise exception 'STATUS_INVALIDO'; end if;
  if rr not between 0 and 2 then raise exception 'RARIDADE_INVALIDA'; end if;
  if st = 'publicado' and pr <= 0 then raise exception 'PRECO_INVALIDO'; end if;
  -- arte livre leva o desenho inteiro: cor por grupo e pintura por cima não se aplicam
  rc := case when ar is not null then jsonb_build_object('arte', ar) else jsonb_strip_nulls(jsonb_build_object('slots', sl, 'padrao', pd, 'px', case when px <> '{}'::jsonb then px end)) end;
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

-- ---------- 2) arma nova ----------
create table if not exists public.arm_weapons (
  id text primary key check (id ~ '^n[a-z0-9]{2,11}$'),
  name text not null check (char_length(name) between 2 and 24),
  status text not null default 'rascunho' check (status in ('rascunho', 'publicado', 'fora')),
  def jsonb not null,   -- {tipo:'fogo'|'branca', modelo, preco, loja, geladeira, n:{dmg,...}, arte}
  author uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.arm_weapons enable row level security;
revoke all on public.arm_weapons from public, anon, authenticated;

create or replace function public.arm_weapon_json(s public.arm_weapons) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', s.id, 'nome', s.name, 'status', s.status, 'def', s.def, 'at', s.updated_at)
$$;

-- catálogo do jogo: publicadas e fora de venda, sem rascunho. Qualquer um lê.
create or replace function public.arm_weapon_catalog() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(public.arm_weapon_json(s) order by s.created_at), '[]'::jsonb) from public.arm_weapons s where s.status <> 'rascunho'
$$;

create or replace function public.arm_weapon_list() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.crm_guard();
  return coalesce((select jsonb_agg(public.arm_weapon_json(s) order by s.updated_at desc) from public.arm_weapons s), '[]'::jsonb);
end $$;

create or replace function public.arm_weapon_save(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare wid text := p->>'id'; nome text := upper(btrim(coalesce(p->>'nome', ''))); st text := coalesce(p->>'status', 'rascunho'); d jsonb := p->'def';
  tipo text; lims jsonb; k text; v jsonb; nn jsonb := '{}'::jsonb; x numeric; s public.arm_weapons;
begin
  perform public.crm_guard();
  if wid is null or wid !~ '^n[a-z0-9]{2,11}$' then raise exception 'ID_INVALIDO'; end if;
  if char_length(nome) not between 2 and 24 or nome ~ '[<>&"]' then raise exception 'NOME_INVALIDO'; end if;
  if st not in ('rascunho', 'publicado', 'fora') then raise exception 'STATUS_INVALIDO'; end if;
  if d is null or jsonb_typeof(d) <> 'object' or coalesce(d->>'tipo', '') not in ('fogo', 'branca') or coalesce(d->>'modelo', '') !~ '^[a-z0-9]{2,12}$'
     or coalesce(jsonb_typeof(d->'n'), '') <> 'object' or coalesce(jsonb_typeof(d->'preco'), '') <> 'number' then raise exception 'FICHA_INVALIDA'; end if;
  if (d->>'preco')::numeric not between 50 and 35000 then raise exception 'PRECO_INVALIDO'; end if;
  if not coalesce(public.arm_arte_ok(d->'arte'), false) then raise exception 'ARTE_INVALIDA'; end if;
  tipo := d->>'tipo';
  -- mesmos limites da tela (CAMPOS em nucleo.js)
  lims := case tipo when 'fogo' then '{"dmg":[1,1500],"rate":[0.03,3],"pellets":[1,16],"mag":[1,500],"res":[0,2000],"rel":[0.2,8],"spread":[0,0.4],"pierce":[0,12],"shake":[0,8],"range":[80,720]}'::jsonb
    else '{"dmg":[10,1000],"reach":[30,110],"time":[0.2,1.2],"cleave":[1,6],"knock":[0,400]}'::jsonb end;
  for k, v in select * from jsonb_each(lims) loop
    if coalesce(jsonb_typeof(d->'n'->k), '') <> 'number' then raise exception 'FICHA_INVALIDA'; end if;
    x := (d->'n'->>k)::numeric;
    if x < (v->>0)::numeric or x > (v->>1)::numeric then raise exception 'FICHA_INVALIDA'; end if;
    nn := nn || jsonb_build_object(k, x);
  end loop;
  select * into s from public.arm_weapons where id = wid for update;
  if found then
    if coalesce((p->>'nova')::boolean, false) then raise exception 'NOME_USADO'; end if;
    if s.status <> 'rascunho' and st = 'rascunho' then raise exception 'JA_PUBLICADO'; end if;
  end if;
  d := jsonb_build_object('tipo', tipo, 'modelo', d->'modelo', 'preco', (d->>'preco')::numeric::int, 'loja', case when d->>'loja' in ('1', 'true') then 1 else 0 end,
    'geladeira', case when tipo = 'fogo' and d->>'geladeira' in ('1', 'true') then 1 else 0 end, 'n', nn, 'arte', public.arm_arte_so(d->'arte'));
  insert into public.arm_weapons as t (id, name, status, def, author) values (wid, nome, st, d, auth.uid())
    on conflict (id) do update set name = excluded.name, status = excluded.status, def = excluded.def, updated_at = now()
    returning * into s;
  insert into public.crm_audit (admin_id, action, target, detail) values (auth.uid(), 'estudio_arma_nova_' || st, null, wid || ' ' || nome);
  return public.arm_weapon_json(s);
end $$;

create or replace function public.arm_weapon_delete(p_id text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s public.arm_weapons;
begin
  perform public.crm_guard();
  select * into s from public.arm_weapons where id = p_id for update;
  if not found then raise exception 'ITEM_INVALIDO'; end if;
  if s.status <> 'rascunho' then raise exception 'JA_PUBLICADO'; end if;
  delete from public.arm_weapons where id = p_id;
  return jsonb_build_object('ok', true);
end $$;

-- o Supabase dá execute a anon por padrão: tirar de todas e devolver só o que cada um usa
revoke execute on function public.arm_ponto_ok(jsonb, int, int), public.arm_arte_ok(jsonb), public.arm_arte_so(jsonb), public.arm_weapon_json(public.arm_weapons) from public, anon, authenticated;
revoke execute on function public.arm_weapon_catalog(), public.arm_weapon_list(), public.arm_weapon_save(jsonb), public.arm_weapon_delete(text), public.arm_studio_save(jsonb) from public, anon;
grant execute on function public.arm_weapon_catalog() to anon, authenticated;
grant execute on function public.arm_weapon_list(), public.arm_weapon_save(jsonb), public.arm_weapon_delete(text), public.arm_studio_save(jsonb) to authenticated;
