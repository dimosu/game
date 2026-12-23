-- v29.31: loja do dia. A loja de moedas mostra só N itens de cada tipo (cabeça, peito, pernas, pés, acessórios),
-- sorteados pelo dia de Brasília e iguais para todo mundo. Troca à meia-noite. O admin comanda pelo estúdio:
-- liga/desliga, quantos por tipo, fixa um item (sempre no dia), tira um item do sorteio, sorteia de novo,
-- e põe qualquer item à venda por moedas (ou tira) com o preço que quiser.
-- buy_look passa a vender só o que está no dia (com a loja do dia ligada). Rodar depois de v29_29_estudio.
-- Pode rodar de novo sem perder a configuração nem os fixos.

create table if not exists public.shop_rot_cfg (
  id int primary key default 1 check (id = 1),
  active boolean not null default true,
  per_type int not null default 10 check (per_type between 1 and 40),
  salt int not null default 0,              -- muda quando o admin sorteia de novo
  tz text not null default 'America/Sao_Paulo'
);
insert into public.shop_rot_cfg (id) values (1) on conflict do nothing;

-- tipo de cada item na loja (o mesmo de LOOK.ITEMS.slot no jogo)
create table if not exists public.shop_item_slot (
  item_id text primary key,
  slot text not null check (slot in ('head', 'chest', 'legs', 'feet', 'acc'))
);
-- fixo = sempre na loja do dia; fora = nunca sorteia
create table if not exists public.shop_rot_pin (
  item_id text primary key,
  mode text not null check (mode in ('fixo', 'fora')),
  updated_at timestamptz not null default now()
);
alter table public.shop_rot_cfg enable row level security;
alter table public.shop_item_slot enable row level security;
alter table public.shop_rot_pin enable row level security;

insert into public.shop_item_slot (item_id, slot) values
('bandana_pescoco','acc'), ('bandana_preta','head'), ('bandana_vermelha','head'), ('bermuda','legs'), ('bermuda_praia','legs'), ('bone_azul','head'),
('bone_preto','head'), ('bone_salva_vidas','head'), ('bone_vermelho','head'), ('bone_virado','head'), ('bota','feet'), ('bx_c01','head'),
('bx_c02','chest'), ('bx_c03','chest'), ('bx_c04','legs'), ('bx_c05','legs'), ('bx_c06','acc'), ('bx_c07','acc'),
('bx_c09','chest'), ('bx_c10','feet'), ('bx_l01','head'), ('bx_l02','head'), ('bx_l03','acc'), ('bx_l04','head'),
('bx_l05','acc'), ('bx_l06','chest'), ('bx_l07','chest'), ('bx_l08','acc'), ('bx_l09','acc'), ('bx_l10','head'),
('bx_r01','head'), ('bx_r02','head'), ('bx_r03','chest'), ('bx_r04','chest'), ('bx_r05','acc'), ('bx_r06','acc'),
('bx_r07','acc'), ('bx_r08','acc'), ('bx_r09','legs'), ('bx_r10','head'), ('cachecol_nevoa','acc'), ('calca_cargo','legs'),
('calca_couro','legs'), ('calca_moletom','legs'), ('camisa_havaiana','chest'), ('camisa_social','chest'), ('camisa_tatica','chest'), ('camisa_time','chest'),
('camiseta_preta','chest'), ('capa_chuva','acc'), ('capacete_moto','head'), ('chapeu_malandro','head'), ('chapeu_palha','head'), ('chapeu_pescador','head'),
('chinelo','feet'), ('chuteira','feet'), ('cinto_utilidades','acc'), ('coldre_ombro','acc'), ('coldre_perna','acc'), ('cordao_ouro','acc'),
('corrente_prata','acc'), ('corta_vento_vermelho','chest'), ('coturno','feet'), ('cx_c01','head'), ('cx_c02','head'), ('cx_c03','head'),
('cx_c04','head'), ('cx_c05','head'), ('cx_c06','head'), ('cx_c07','head'), ('cx_c08','head'), ('cx_c09','head'),
('cx_c10','chest'), ('cx_c11','chest'), ('cx_c12','chest'), ('cx_c13','chest'), ('cx_c14','chest'), ('cx_c15','chest'),
('cx_c16','chest'), ('cx_c17','chest'), ('cx_c18','chest'), ('cx_c19','chest'), ('cx_c20','chest'), ('cx_c21','chest'),
('cx_c22','chest'), ('cx_c23','legs'), ('cx_c24','legs'), ('cx_c25','legs'), ('cx_c26','legs'), ('cx_c27','legs'),
('cx_c28','legs'), ('cx_c29','feet'), ('cx_c30','feet'), ('cx_c31','feet'), ('cx_c32','feet'), ('cx_c33','feet'),
('cx_c34','acc'), ('cx_c35','acc'), ('cx_c36','acc'), ('cx_c37','acc'), ('cx_c38','acc'), ('cx_c39','acc'),
('cx_c40','acc'), ('cx_l01','head'), ('cx_l02','head'), ('cx_l03','head'), ('cx_l04','head'), ('cx_l05','head'),
('cx_l06','head'), ('cx_l07','head'), ('cx_l08','head'), ('cx_l09','head'), ('cx_l10','chest'), ('cx_l11','chest'),
('cx_l12','chest'), ('cx_l13','chest'), ('cx_l14','chest'), ('cx_l15','chest'), ('cx_l16','chest'), ('cx_l17','chest'),
('cx_l18','chest'), ('cx_l19','chest'), ('cx_l20','chest'), ('cx_l21','chest'), ('cx_l22','chest'), ('cx_l23','legs'),
('cx_l24','legs'), ('cx_l25','legs'), ('cx_l26','legs'), ('cx_l27','legs'), ('cx_l28','legs'), ('cx_l29','feet'),
('cx_l30','feet'), ('cx_l31','feet'), ('cx_l32','feet'), ('cx_l33','feet'), ('cx_l34','acc'), ('cx_l35','acc'),
('cx_l36','acc'), ('cx_l37','acc'), ('cx_l38','acc'), ('cx_l39','acc'), ('cx_l40','acc'), ('cx_r01','head'),
('cx_r02','head'), ('cx_r03','head'), ('cx_r04','head'), ('cx_r05','head'), ('cx_r06','head'), ('cx_r07','head'),
('cx_r08','head'), ('cx_r09','head'), ('cx_r10','chest'), ('cx_r11','chest'), ('cx_r12','chest'), ('cx_r13','chest'),
('cx_r14','chest'), ('cx_r15','chest'), ('cx_r16','chest'), ('cx_r17','chest'), ('cx_r18','chest'), ('cx_r19','chest'),
('cx_r20','chest'), ('cx_r22','chest'), ('cx_r23','legs'), ('cx_r24','legs'), ('cx_r25','legs'), ('cx_r26','legs'),
('cx_r27','legs'), ('cx_r28','legs'), ('cx_r29','feet'), ('cx_r30','feet'), ('cx_r31','feet'), ('cx_r32','feet'),
('cx_r33','feet'), ('cx_r34','acc'), ('cx_r35','acc'), ('cx_r36','acc'), ('cx_r37','acc'), ('cx_r38','acc'),
('cx_r39','acc'), ('cx_r40','acc'), ('fone','acc'), ('jaqueta_couro','chest'), ('jaqueta_jeans','chest'), ('jaqueta_preta','chest'),
('jeans_claro','legs'), ('jeans_escuro','legs'), ('lv_bandana_morro','head'), ('lv_bermuda_tactel','legs'), ('lv_bone_cria','head'), ('lv_calca_surrada','legs'),
('lv_camisa_varzea','chest'), ('lv_capa_sobrev','acc'), ('lv_capacete_obra','head'), ('lv_cargo_urbana','legs'), ('lv_chuteira_craque','feet'), ('lv_corta_madrugada','chest'),
('lv_jaqueta_cobra','chest'), ('lv_jaqueta_rei','chest'), ('lv_mochila_sobrev','acc'), ('lv_moletom_baile','chest'), ('lv_oculos_solda','acc'), ('lv_panama_velho','head'),
('lv_regata_bloco','chest'), ('lv_tenis_corre','feet'), ('mascara','acc'), ('mochila_escolar','acc'), ('mochila_pequena','acc'), ('mochila_tatica','acc'),
('moletom_capuz','chest'), ('moletom_time','chest'), ('oculos_aviador','acc'), ('oculos_escuro','acc'), ('oculos_redondo','acc'), ('p1_abada_bloco','chest'),
('p1_bermuda_camuflada','legs'), ('p1_boina_vovo','head'), ('p1_calca_rasgada','legs'), ('p1_cangaceiro_couro','head'), ('p1_chinelo_brasil','feet'), ('p1_gas_surrada','acc'),
('p1_listrada_orla','chest'), ('p1_medalha_bronze','acc'), ('p1_prancha_isopor','acc'), ('p1_taco_madeira','acc'), ('p1_tapa_olho','acc'), ('p1_xadrez_flanela','chest'),
('panama','head'), ('pochete','acc'), ('pp_abada_hell','chest'), ('pp_asas_hell','acc'), ('pp_bermuda_listras','legs'), ('pp_boina_vermelha','head'),
('pp_bomber_neon','chest'), ('pp_bomber_vinho','chest'), ('pp_bone_hell','head'), ('pp_bota_cangaco','feet'), ('pp_calca_camo_noite','legs'), ('pp_calca_rasgada_preta','legs'),
('pp_cangaceiro_prata','head'), ('pp_cargo_camo','legs'), ('pp_cartola_malandro','head'), ('pp_caveira_m','acc'), ('pp_caveira_morro','chest'), ('pp_chifres_hell','head'),
('pp_chuteira_neon','feet'), ('pp_coroa_lata','head'), ('pp_gas_neon','acc'), ('pp_listrada_neon','chest'), ('pp_medalha_prata','acc'), ('pp_prancha_fogo','acc'),
('pp_taco_prego','acc'), ('pp_tapa_ouro','acc'), ('pp_tenis_brasa','feet'), ('pp_violao_roda','acc'), ('pp_visor_neon','acc'), ('pp_xadrez_neon','chest'),
('regata_branca','chest'), ('s1_calca_couro_vinho','legs'), ('s1_camisa_tatica_noite','chest'), ('s1_capacete_caveira','head'), ('s1_capacete_neon','head'), ('s1_cordao_diamante','acc'),
('s1_coturno_neve','feet'), ('s1_jaqueta_ouro','chest'), ('s1_jaqueta_vinho','chest'), ('s1_moletom_quebrada','chest'), ('s1_tatica_sangue','chest'), ('sapato_preto','feet'),
('tenis_branco','feet'), ('tenis_preto','feet'), ('touca','head'), ('v29_bag_entrega','acc'), ('v29_basquete_10','chest'), ('v29_bolsa_transversal','acc'),
('v29_camera_live','acc'), ('v29_camisa_neon_beach','chest'), ('v29_durag_roxo','head'), ('v29_faixa_treino','head'), ('v29_jetpack_reveillon','acc'), ('v29_lenco_jasao','acc'),
('v29_mascara_goleiro','acc'), ('v29_oculos_y2k','acc'), ('v29_pipa_rabiola','acc'), ('viseira','head'), ('z_capacete_ouro','head'), ('z_jaqueta_neon','chest'),
('z_jaqueta_zumbi','chest'), ('z_mochila_dragao','acc'), ('z_moletom_roxo','chest'), ('z_tenis_ouro','feet'), ('zc_abada_neon','chest'), ('zc_asas_fenix','acc'),
('zc_aureola_neon','head'), ('zc_aureola_ouro','head'), ('zc_bermuda_rasgada_rosa','legs'), ('zc_boina_neon','head'), ('zc_calca_camo_neve','legs'), ('zc_calca_camo_ouro','legs'),
('zc_camuflada_lava','chest'), ('zc_cangaceiro_ouro','head'), ('zc_cartola_neon','head'), ('zc_caveira_ouro','acc'), ('zc_chifres_ouro','head'), ('zc_coroa_diamante','head'),
('zc_coroa_fogo','head'), ('zc_gas_ouro','acc'), ('zc_listrada_ouro','chest'), ('zc_medalha_ouro','acc'), ('zc_prancha_ouro','acc'), ('zc_taco_neon','acc'),
('zc_taco_ouro','acc'), ('zc_tapa_neon','acc'), ('zc_tenis_cromado','feet'), ('zc_violao_neon','acc'), ('zc_visor_ouro','acc'), ('zc_xadrez_real','chest')
on conflict (item_id) do update set slot = excluded.slot;
-- itens do estúdio
insert into public.shop_item_slot (item_id, slot)
  select item_id, case slot when 'hat' then 'head' when 'face' then 'acc' when 'back' then 'acc' when 'front' then 'acc' else slot end from public.studio_items
  on conflict (item_id) do update set slot = excluded.slot;

create or replace function public.shop_rot_today() returns date language sql stable set search_path = '' as $$
  select (now() at time zone (select tz from public.shop_rot_cfg where id = 1))::date
$$;

-- os itens do dia: fixos primeiro, depois o sorteio (md5 do dia + salt + id: igual para todos, muda a cada dia)
create or replace function public.shop_rot_items() returns table (item_id text, slot text, price int, pin text)
language sql stable security definer set search_path = '' as $$
  with c as (select * from public.shop_rot_cfg where id = 1),
  cand as (
    select cp.item_id, s.slot, cp.price, p.mode,
      row_number() over (partition by s.slot order by (p.mode = 'fixo') desc nulls last, md5(public.shop_rot_today()::text || ':' || (select salt from c) || ':' || cp.item_id)) n
    from public.coin_prices cp
    join public.shop_item_slot s on s.item_id = cp.item_id
    left join public.shop_rot_pin p on p.item_id = cp.item_id
    where cp.active and coalesce(p.mode, '') <> 'fora'
  )
  select item_id, slot, price, mode from cand where n <= (select per_type from c) or mode = 'fixo'
$$;

create or replace function public.shop_rot_has(p_item text) returns boolean language sql stable security definer set search_path = '' as $$
  select not (select active from public.shop_rot_cfg where id = 1) or exists (select 1 from public.shop_rot_items() i where i.item_id = p_item)
$$;

-- o que o jogo mostra (qualquer um pode ler)
create or replace function public.shop_today() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('active', c.active, 'per_type', c.per_type, 'day', public.shop_rot_today(),
    'next_at', ((public.shop_rot_today() + 1)::timestamp at time zone c.tz), 'now', now(),
    'items', case when c.active then coalesce((select jsonb_agg(jsonb_build_object('id', i.item_id, 'slot', i.slot, 'price', i.price, 'pin', i.pin) order by i.slot, i.item_id) from public.shop_rot_items() i), '[]'::jsonb) else '[]'::jsonb end)
  from public.shop_rot_cfg c where c.id = 1
$$;

-- painel do estúdio: tudo que tem tipo, com preço em moedas (ativo ou não), fixo/fora e se está no dia
create or replace function public.shop_admin_list() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.crm_guard();
  return jsonb_build_object('cfg', (select to_jsonb(c) - 'id' from public.shop_rot_cfg c where c.id = 1), 'today', public.shop_rot_today(),
    'items', coalesce((select jsonb_agg(jsonb_build_object('id', s.item_id, 'slot', s.slot, 'price', cp.price, 'sale', coalesce(cp.active, false), 'pin', p.mode,
      'day', exists (select 1 from public.shop_rot_items() i where i.item_id = s.item_id)))
      from public.shop_item_slot s left join public.coin_prices cp on cp.item_id = s.item_id left join public.shop_rot_pin p on p.item_id = s.item_id), '[]'::jsonb));
end $$;

-- p_price: > 0 põe à venda por moedas com esse preço; 0 tira da venda; null não mexe.
-- p_pin: 'fixo' | 'fora' | '' (tira o fixo/fora) | null (não mexe)
create or replace function public.shop_admin_item(p_item text, p_price int default null, p_pin text default null) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform public.crm_guard();
  if not exists (select 1 from public.shop_item_slot where item_id = p_item) then raise exception 'ITEM_INVALIDO'; end if;
  if p_price is not null then
    if p_price < 0 or p_price > 100000 then raise exception 'PRECO_INVALIDO'; end if;
    if p_price > 0 then
      insert into public.coin_prices (item_id, price, active) values (p_item, p_price, true) on conflict (item_id) do update set price = excluded.price, active = true;
    else
      update public.coin_prices set active = false where item_id = p_item;
    end if;
  end if;
  if p_pin is not null then
    if p_pin = '' then delete from public.shop_rot_pin where item_id = p_item;
    elsif p_pin in ('fixo', 'fora') then
      insert into public.shop_rot_pin (item_id, mode) values (p_item, p_pin) on conflict (item_id) do update set mode = excluded.mode, updated_at = now();
    else raise exception 'PIN_INVALIDO'; end if;
  end if;
  insert into public.crm_audit (admin_id, action, target, detail) values (auth.uid(), 'loja_item', null, p_item || ' ' || coalesce(p_price::text, '-') || ' ' || coalesce(p_pin, '-'));
  return public.shop_admin_list();
end $$;

create or replace function public.shop_admin_cfg(p_active boolean default null, p_per_type int default null, p_reroll boolean default false) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform public.crm_guard();
  if p_per_type is not null and (p_per_type < 1 or p_per_type > 40) then raise exception 'QUANTIDADE_INVALIDA'; end if;
  update public.shop_rot_cfg set active = coalesce(p_active, active), per_type = coalesce(p_per_type, per_type),
    salt = salt + case when p_reroll then 1 else 0 end where id = 1;
  insert into public.crm_audit (admin_id, action, target, detail) values (auth.uid(), 'loja_cfg', null,
    coalesce(p_active::text, '-') || ' ' || coalesce(p_per_type::text, '-') || case when p_reroll then ' sorteio' else '' end);
  return public.shop_admin_list();
end $$;

-- compra com moedas: agora só o que está na loja do dia (se a loja do dia estiver ligada)
create or replace function public.buy_look(p_item text)
returns jsonb language plpgsql security definer set search_path to '' as $f$
declare uid uuid := auth.uid(); pr int; have int;
begin
  if uid is null then raise exception 'SEM_LOGIN'; end if;
  select price into pr from public.coin_prices where item_id = p_item and active;
  if not found then raise exception 'ITEM_INVALIDO'; end if;
  if not public.shop_rot_has(p_item) then raise exception 'FORA_DO_DIA'; end if;
  if exists (select 1 from public.items_owned where user_id = uid and item_id = p_item) then raise exception 'JA_TEM'; end if;
  insert into public.wallets (user_id) values (uid) on conflict do nothing;
  select coins into have from public.wallets where user_id = uid for update;
  if have < pr then raise exception 'MOEDAS_INSUFICIENTES'; end if;
  perform public.wallet_add(uid, 'coin', -pr, 'loja ' || p_item);
  insert into public.items_owned values (uid, p_item, 'moedas', now());
  return jsonb_build_object('items', jsonb_build_array(p_item), 'coins', (select coins from public.wallets where user_id = uid));
end $f$;

-- estúdio: item publicado ganha tipo na loja
create or replace function public.studio_slot_sync() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.shop_item_slot (item_id, slot)
    values (new.item_id, case new.slot when 'hat' then 'head' when 'face' then 'acc' when 'back' then 'acc' when 'front' then 'acc' else new.slot end)
    on conflict (item_id) do update set slot = excluded.slot;
  return new;
end $$;
drop trigger if exists studio_slot_sync on public.studio_items;
create trigger studio_slot_sync after insert or update of slot on public.studio_items for each row execute function public.studio_slot_sync();

revoke execute on function public.shop_rot_today(), public.shop_rot_items(), public.shop_rot_has(text), public.studio_slot_sync() from public, anon, authenticated;
revoke execute on function public.shop_today(), public.shop_admin_list(), public.shop_admin_item(text, int, text), public.shop_admin_cfg(boolean, int, boolean) from public, anon;
grant execute on function public.shop_today() to anon, authenticated;
grant execute on function public.shop_admin_list(), public.shop_admin_item(text, int, text), public.shop_admin_cfg(boolean, int, boolean) to authenticated;
revoke execute on function public.buy_look(text) from public, anon;
grant execute on function public.buy_look(text) to authenticated;

-- ---------- estúdio v2: camadas e quadros de animação ----------
-- px.frames: 2 a 8 desenhos (o item anima junto com o passo do personagem, 1 quadro do item a cada px.fdiv quadros dele)
-- px.edit.layers: as camadas do editor (nome, visível, transparência, um desenho por quadro), só para reabrir no estúdio
create or replace function public.studio_rows_n(r jsonb, w int, h int) returns int language plpgsql immutable set search_path = '' as $$
declare x jsonb; n int := 0;
begin
  if jsonb_typeof(r) <> 'array' or jsonb_array_length(r) <> h then return -1; end if;
  for x in select * from jsonb_array_elements(r) loop
    if jsonb_typeof(x) <> 'string' or char_length(x #>> '{}') <> w or (x #>> '{}') !~ '^[.hHldDwkvVrR]+$' then return -1; end if;
    n := n + char_length(replace(x #>> '{}', '.', ''));
  end loop;
  return n;
end $$;

create or replace function public.studio_save(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare id text := p->>'id'; sl text := p->>'slot'; dm int[]; px jsonb := p->'px'; f jsonb; l jsonb; n int; nf int := 1; c jsonb := p->'c';
  st text := coalesce(p->>'status', 'rascunho'); og text := coalesce(p->>'origin', 'moedas'); pr int := coalesce((p->>'price')::int, 0); s public.studio_items;
  fr jsonb := null; ed jsonb := null; fd int := 1;
begin
  perform public.crm_guard();
  if id is null or id !~ '^st_[a-z0-9_]{2,40}$' then raise exception 'ID_INVALIDO'; end if;
  dm := public.studio_dims(sl);
  if dm is null then raise exception 'PONTO_INVALIDO'; end if;
  if jsonb_typeof(px) <> 'object' or (px->>'w')::int <> dm[1] or (px->>'h')::int <> dm[2] then raise exception 'TAMANHO_INVALIDO'; end if;
  n := public.studio_rows_n(px->'rows', dm[1], dm[2]);
  if n < 0 then raise exception 'DESENHO_INVALIDO'; end if;
  if n = 0 then raise exception 'DESENHO_VAZIO'; end if;
  if px ? 'frames' and jsonb_typeof(px->'frames') = 'array' and jsonb_array_length(px->'frames') > 1 then
    nf := jsonb_array_length(px->'frames');
    if nf > 8 then raise exception 'QUADROS_DEMAIS'; end if;
    for f in select * from jsonb_array_elements(px->'frames') loop
      if public.studio_rows_n(f, dm[1], dm[2]) < 0 then raise exception 'DESENHO_INVALIDO'; end if;
    end loop;
    fr := px->'frames';
    fd := least(8, greatest(1, coalesce((px->>'fdiv')::int, 1)));
  end if;
  if px ? 'edit' and jsonb_typeof(px->'edit'->'layers') = 'array' then
    if jsonb_array_length(px->'edit'->'layers') > 8 then raise exception 'CAMADAS_DEMAIS'; end if;
    for l in select * from jsonb_array_elements(px->'edit'->'layers') loop
      if char_length(coalesce(l->>'name', '')) > 24 or jsonb_typeof(l->'cels') <> 'array' or jsonb_array_length(l->'cels') <> nf then raise exception 'CAMADA_INVALIDA'; end if;
      for f in select * from jsonb_array_elements(l->'cels') loop
        if public.studio_rows_n(f, dm[1], dm[2]) < 0 then raise exception 'CAMADA_INVALIDA'; end if;
      end loop;
    end loop;
    ed := jsonb_build_object('layers', (select jsonb_agg(jsonb_build_object('name', left(coalesce(x->>'name', 'Camada'), 24),
      'vis', coalesce((x->>'vis')::boolean, true), 'op', least(1, greatest(0, coalesce((x->>'op')::numeric, 1))), 'cels', x->'cels'))
      from jsonb_array_elements(px->'edit'->'layers') x));
  end if;
  if px ? 'style' and (px->>'style') not in ('tee', 'tank', 'shirt', 'jacket', 'hoodie', 'long', 'shorts', 'sneaker', 'boot') then raise exception 'CORTE_INVALIDO'; end if;
  if jsonb_typeof(c) <> 'array' or jsonb_array_length(c) <> 4
     or exists (select 1 from jsonb_array_elements(c) x where jsonb_typeof(x) <> 'string' or (x #>> '{}') !~ '^#[0-9a-f]{6}$') then raise exception 'CORES_INVALIDAS'; end if;
  if st not in ('rascunho', 'publicado', 'fora') then raise exception 'STATUS_INVALIDO'; end if;
  if og not in ('moedas', 'zcoin', 'caixa') then raise exception 'ORIGEM_INVALIDA'; end if;
  if og in ('moedas', 'zcoin') and st = 'publicado' and pr <= 0 then raise exception 'PRECO_INVALIDO'; end if;
  if char_length(btrim(coalesce(p->>'name', ''))) < 2 then raise exception 'NOME_INVALIDO'; end if;
  px := jsonb_strip_nulls(jsonb_build_object('w', dm[1], 'h', dm[2], 'rows', px->'rows', 'style', px->'style', 'frames', fr, 'fdiv', case when fr is not null then fd end,
    'edit', ed, 'keepHair', case when (px->>'keepHair')::boolean then true end, 'line', case when px ? 'line' then to_jsonb(coalesce((px->>'line')::boolean, true)) end));
  insert into public.studio_items as t (item_id, name, slot, rarity, origin, price, status, colors, px, author)
    values (id, btrim(p->>'name'), sl, coalesce((p->>'rar')::int, 0), og, pr, st, c, px, auth.uid())
    on conflict (item_id) do update set name = excluded.name, slot = excluded.slot, rarity = excluded.rarity, origin = excluded.origin,
      price = excluded.price, status = excluded.status, colors = excluded.colors, px = excluded.px, updated_at = now()
    returning * into s;
  perform public.studio_sync_shop(s);
  insert into public.crm_audit (admin_id, action, target, detail) values (auth.uid(), 'estudio_' || st, null, id || ' ' || og || ' ' || pr);
  return public.studio_json(s);
end $$;
-- o catálogo do jogo não precisa das camadas do editor
create or replace function public.studio_catalog() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(public.studio_json(s) #- '{px,edit}' order by s.created_at), '[]'::jsonb) from public.studio_items s where s.status <> 'rascunho'
$$;
revoke execute on function public.studio_rows_n(jsonb, int, int) from public, anon, authenticated;
revoke execute on function public.studio_save(jsonb) from public, anon;
grant execute on function public.studio_save(jsonb) to authenticated;
grant execute on function public.studio_catalog() to anon, authenticated;
