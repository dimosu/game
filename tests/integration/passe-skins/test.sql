create function pg_temp.tem(i text) returns boolean language sql as $$ select exists (select 1 from public.items_owned where user_id = '00000000-0000-0000-0000-000000000001' and item_id = i) $$;
insert into public.skin_vip (user_id) select id from public.profiles where name = 'vip';
do $$ begin
  assert pg_temp.tem('roupa') and pg_temp.tem('caixa1') and pg_temp.tem('passe1') and pg_temp.tem('lv_jaqueta_rei'), 'recebe tudo ao entrar';
  assert not pg_temp.tem('pacote') and not pg_temp.tem('aposentada'), 'pacote e item fora de venda ficam de fora';
  assert (select source from public.items_owned where item_id = 'roupa') = 'moedas', 'o que ja era dele nao muda';
end $$;
insert into public.coin_prices values ('wsk_nova', 300, true);
insert into public.shop_items values ('caixa_nova', 2, null, 'box', true);
insert into public.pass_rewards values (2, 1, 'prem', 'item', 1, 'passe_novo');
insert into public.studio_items values ('st_rascunho', 'rascunho');
insert into public.arm_skins values ('wsk_e', 'rascunho');
do $$ begin
  assert pg_temp.tem('wsk_nova') and pg_temp.tem('caixa_nova') and pg_temp.tem('passe_novo'), 'skin futura entra sozinha';
  assert not pg_temp.tem('st_rascunho') and not pg_temp.tem('wsk_e'), 'rascunho nao entra';
end $$;
update public.studio_items set status = 'publicado';
update public.arm_skins set status = 'publicado';
do $$ begin
  assert pg_temp.tem('st_rascunho') and pg_temp.tem('wsk_e'), 'publicou, entrou';
  assert not exists (select 1 from public.items_owned where user_id = '00000000-0000-0000-0000-000000000002'), 'quem nao tem o passe nao ganha nada';
  assert not has_table_privilege('authenticated', 'public.skin_vip', 'insert') and not has_table_privilege('anon', 'public.skin_vip', 'select'), 'jogador nao mexe na lista';
  assert (select relrowsecurity from pg_class where oid = 'public.skin_vip'::regclass), 'RLS ligada';
end $$;
