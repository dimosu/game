-- v29.66: skins das granadas no ARMÁRIO. Só preços: a compra usa buy_look e buy_kit, que já existem (saldo conferido no
-- servidor, repetido recusado, kit com 20% de desconto) e shop_rot_has já libera tudo que começa com wsk_ (v29.43).
-- Gerado por tools/granadas/gerar.py (não editar à mão). Pode rodar de novo: atualiza preço e reativa.

insert into public.coin_prices (item_id, price, active) values
('wsk_frag_de-feira', 1200, true),
('wsk_frag_blackout', 300, true),
('wsk_frag_arenosa', 300, true),
('wsk_frag_camuflado-laje', 600, true),
('wsk_frag_banhada-a-ouro', 1200, true),
('wsk_molotov_tubaina', 600, true),
('wsk_molotov_azulzinha', 300, true),
('wsk_molotov_pano-vermelho', 300, true),
('wsk_molotov_picho', 600, true),
('wsk_molotov_banhada-a-ouro', 1200, true),
('wsk_quica_bola-de-futebol', 1200, true),
('wsk_quica_chiclete', 300, true),
('wsk_quica_limao', 300, true),
('wsk_quica_basquete', 600, true),
('wsk_quica_bola-oito', 600, true),
('wsk_termica_lata-de-spray', 600, true),
('wsk_termica_oliva', 300, true),
('wsk_termica_mare', 300, true),
('wsk_termica_geladao', 600, true),
('wsk_termica_lava', 1200, true),
('wsk_cacho_de-uva', 1200, true),
('wsk_cacho_blackout', 300, true),
('wsk_cacho_enferrujada', 300, true),
('wsk_cacho_banana', 600, true),
('wsk_cacho_picho', 600, true),
('wsk_frag_kit-sao-joao', 250, true),
('wsk_molotov_kit-sao-joao', 250, true),
('wsk_quica_kit-sao-joao', 250, true),
('wsk_termica_kit-sao-joao', 250, true),
('wsk_cacho_kit-sao-joao', 250, true)
on conflict (item_id) do update set price = excluded.price, active = true;

insert into public.coin_kits (kit_id, items, active) values
('wkit_sao-joao', array['wsk_frag_kit-sao-joao', 'wsk_molotov_kit-sao-joao', 'wsk_quica_kit-sao-joao', 'wsk_termica_kit-sao-joao', 'wsk_cacho_kit-sao-joao']::text[], true)
on conflict (kit_id) do update set items = excluded.items, active = true;
