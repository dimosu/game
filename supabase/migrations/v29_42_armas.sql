-- v29.42: skins de arma do ARMÁRIO (remake das armas). Só preços: a compra usa as funções que já existem
-- (buy_look para skin avulsa, buy_kit para kit com 20% de desconto sobre o que falta), então valem as mesmas
-- regras da loja de roupa: saldo conferido no servidor, item repetido recusado, moedas descontadas no livro (wallet_add).
-- Os ids batem com o jogo: wsk_<arma>_<skin> e wkit_<kit> (tools/patches/v29.42-armas/armas.js, tools/ink/armas.json).
-- Pode rodar de novo: atualiza preço e reativa.

insert into public.coin_prices (item_id, price, active) values
('wsk_pistol_benzido', 1200, true),
('wsk_glock_pirulito', 600, true),
('wsk_usp_madrugada', 600, true),
('wsk_fiveseven_pipa', 600, true),
('wsk_deagle_ostentacao', 1200, true),
('wsk_smg_fita-crepe', 300, true),
('wsk_uzi_feira', 300, true),
('wsk_p90_lima-limao', 600, true),
('wsk_shotgun_grafite', 600, true),
('wsk_spas_caveira', 600, true),
('wsk_rifle_pente-duplo', 600, true),
('wsk_m4_ressaca', 600, true),
('wsk_aug_mata-atlantica', 600, true),
('wsk_scar_trem-fantasma', 600, true),
('wsk_awp_coruja', 1200, true),
('wsk_barrett_concreto', 600, true),
('wsk_m249_bloco', 1200, true),
('wsk_m60_ferro-velho', 300, true),
('wsk_rocket_arraial', 600, true),
('wsk_ray_gato-net', 1200, true),
('wsk_pistol_kit-ouro', 250, true),
('wsk_glock_kit-ouro', 250, true),
('wsk_usp_kit-ouro', 250, true),
('wsk_fiveseven_kit-ouro', 250, true),
('wsk_deagle_kit-ouro', 250, true),
('wsk_rifle_kit-camo', 250, true),
('wsk_m4_kit-camo', 250, true),
('wsk_aug_kit-camo', 250, true),
('wsk_scar_kit-camo', 250, true),
('wsk_smg_kit-neon', 250, true),
('wsk_uzi_kit-neon', 250, true),
('wsk_p90_kit-neon', 250, true),
('wsk_shotgun_kit-laje', 250, true),
('wsk_spas_kit-laje', 250, true),
('wsk_awp_kit-cromo', 250, true),
('wsk_barrett_kit-cromo', 250, true),
('wsk_m249_kit-sucata', 250, true),
('wsk_m60_kit-sucata', 250, true),
('wsk_rocket_kit-sucata', 250, true),
('wsk_ray_kit-sucata', 250, true)
on conflict (item_id) do update set price = excluded.price, active = true;

insert into public.coin_kits (kit_id, items, active) values
('wkit_ouro', array['wsk_pistol_kit-ouro', 'wsk_glock_kit-ouro', 'wsk_usp_kit-ouro', 'wsk_fiveseven_kit-ouro', 'wsk_deagle_kit-ouro']::text[], true),
('wkit_camo', array['wsk_rifle_kit-camo', 'wsk_m4_kit-camo', 'wsk_aug_kit-camo', 'wsk_scar_kit-camo']::text[], true),
('wkit_neon', array['wsk_smg_kit-neon', 'wsk_uzi_kit-neon', 'wsk_p90_kit-neon']::text[], true),
('wkit_laje', array['wsk_shotgun_kit-laje', 'wsk_spas_kit-laje']::text[], true),
('wkit_cromo', array['wsk_awp_kit-cromo', 'wsk_barrett_kit-cromo']::text[], true),
('wkit_sucata', array['wsk_m249_kit-sucata', 'wsk_m60_kit-sucata', 'wsk_rocket_kit-sucata', 'wsk_ray_kit-sucata']::text[], true)
on conflict (kit_id) do update set items = excluded.items, active = true;

-- A loja do dia (v29.31, já no banco) faz buy_look recusar o que não está na vitrine de hoje (FORA_DO_DIA).
-- Skin de arma não entra no sorteio da vitrine: é vendida sempre, no ARMÁRIO. Mesmo corpo de antes + a exceção wsk_.
create or replace function public.shop_rot_has(p_item text)
returns boolean language sql stable security definer set search_path to '' as $f$
  select p_item like 'wsk\_%'
    or not (select active from public.shop_rot_cfg where id = 1)
    or exists (select 1 from public.shop_rot_items() i where i.item_id = p_item)
$f$;
