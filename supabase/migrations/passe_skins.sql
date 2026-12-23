-- Passe de skins: quem está em skin_vip tem todas as skins do jogo (roupa, arma e granada), para sempre.
-- As skins entram em items_owned (source 'vip'), então loja, vestiário, armário, baús e online já enxergam sem mudar o jogo.
-- Skin lançada depois entra sozinha: os gatilhos abaixo rodam quando ela ganha preço, entra na loja/caixa/passe ou sai do estúdio.
-- Não dá Z-Coin, moedas, nível nem passe de batalha premium, e não vira admin.
-- Dar acesso (nomes não ficam no repositório, que é público):
--   insert into public.skin_vip (user_id) select id from public.profiles where name = '<nome do personagem>' on conflict do nothing;
-- Tirar (o que a pessoa comprou ou ganhou continua dela):
--   delete from public.items_owned where source = 'vip' and user_id = (select id from public.profiles where name = '<nome>');
--   delete from public.skin_vip where user_id = (select id from public.profiles where name = '<nome>');

create table if not exists public.skin_vip (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now()
);
-- Roupas que só existem no index.html (iniciais, de nível e de fase). Roupa nova desse tipo: inserir aqui.
create table if not exists public.skin_extras (item_id text primary key);

-- RLS ligada e nenhuma política: ninguém lê nem escreve direto pela API
alter table public.skin_vip enable row level security;
alter table public.skin_extras enable row level security;
revoke all on public.skin_vip, public.skin_extras from public, anon, authenticated;

create or replace function public.skin_vip_sync()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.items_owned (user_id, item_id, source, created_at)
  select v.user_id, c.item_id, 'vip', now()
  from public.skin_vip v
  cross join (
    select item_id from public.coin_prices where active
    union select item_id from public.shop_items where active and kind <> 'pack'
    union select item_id from public.pass_rewards where item_id is not null
    union select item_id from public.studio_items where status = 'publicado'
    union select item_id from public.arm_skins where status = 'publicado'
    union select item_id from public.skin_extras
  ) c
  on conflict do nothing;
  return null;
end $$;
revoke all on function public.skin_vip_sync() from public, anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['skin_vip', 'skin_extras', 'coin_prices', 'shop_items', 'pass_rewards', 'studio_items', 'arm_skins'] loop
    execute format('drop trigger if exists skin_vip_sync on public.%I', t);
    execute format('create trigger skin_vip_sync after insert or update on public.%I for each statement execute function public.skin_vip_sync()', t);
  end loop;
end $$;

insert into public.skin_extras (item_id) values
  ('jaqueta_preta'), ('jeans_escuro'), ('sapato_preto'), ('oculos_escuro'), ('cachecol_nevoa'), ('bone_salva_vidas'), ('chapeu_malandro'),
  ('lv_bone_cria'), ('lv_bermuda_tactel'), ('lv_regata_bloco'), ('lv_bandana_morro'), ('lv_tenis_corre'), ('lv_camisa_varzea'),
  ('lv_mochila_sobrev'), ('lv_cargo_urbana'), ('lv_corta_madrugada'), ('lv_capacete_obra'), ('lv_moletom_baile'), ('lv_oculos_solda'),
  ('lv_calca_surrada'), ('lv_jaqueta_cobra'), ('lv_chuteira_craque'), ('lv_capa_sobrev'), ('lv_panama_velho'), ('lv_jaqueta_rei'),
  ('v29_bag_entrega'), ('v29_lenco_jasao'), ('v29_faixa_treino')
on conflict do nothing;
