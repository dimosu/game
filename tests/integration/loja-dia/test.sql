-- Testes da loja do dia v29.31 (Postgres local; ver run.sh).
\set ON_ERROR_STOP 1
insert into public.crm_admins (user_id) values ('00000000-0000-0000-0000-00000000000a');
-- 15 itens de cabeça e 4 de pés à venda; 1 de peito fora da venda
insert into public.coin_prices (item_id, price) select 'cab_' || i, 100 + i from generate_series(1, 15) i;
insert into public.coin_prices (item_id, price) select 'pe_' || i, 50 from generate_series(1, 4) i;
insert into public.shop_item_slot (item_id, slot) select 'cab_' || i, 'head' from generate_series(1, 15) i;
insert into public.shop_item_slot (item_id, slot) select 'pe_' || i, 'feet' from generate_series(1, 4) i;
insert into public.shop_item_slot values ('peito_1', 'chest');
update public.wallets set coins = 10000 where user_id = '00000000-0000-0000-0000-00000000000b';

do $$ declare r jsonb; e text; a text[]; b text[]; fora text; dentro text;
begin
  -- anônimo vê a loja do dia: 10 de cabeça + 4 de pés
  perform set_config('qz.uid', '', false);
  r := public.shop_today();
  assert (r->>'active')::boolean and jsonb_array_length(r->'items') = 14, r::text;
  assert (select count(*) from jsonb_array_elements(r->'items') x where x->>'slot' = 'head') = 10, 'dez de cabeça';
  a := array(select x->>'id' from jsonb_array_elements(r->'items') x order by 1);
  assert array(select x->>'id' from jsonb_array_elements(public.shop_today()->'items') x order by 1) = a, 'mesmo sorteio';
  -- jogador não mexe na loja
  perform set_config('qz.uid', '00000000-0000-0000-0000-00000000000b', false);
  begin perform public.shop_admin_cfg(p_reroll => true); assert false, 'jogador sorteou'; exception when others then e := sqlerrm; end;
  assert e = 'SEM_ACESSO', e;
  -- comprar fora do dia: não; do dia: sim
  select x into fora from unnest(array(select 'cab_' || i from generate_series(1, 15) i)) x where not (x = any (a)) limit 1;
  begin perform public.buy_look(fora); assert false, 'comprou fora do dia'; exception when others then e := sqlerrm; end;
  assert e = 'FORA_DO_DIA', e;
  dentro := a[1];
  r := public.buy_look(dentro);
  assert exists (select 1 from public.items_owned where user_id = auth.uid() and item_id = dentro), 'comprou do dia';

  -- admin: fixa o item de fora, tira um de dentro, quantidade 3, sorteia de novo
  perform set_config('qz.uid', '00000000-0000-0000-0000-00000000000a', false);
  perform public.shop_admin_item(fora, null, 'fixo');
  perform public.shop_admin_item(a[2], null, 'fora');
  r := public.shop_admin_cfg(p_per_type => 3);
  b := array(select x->>'id' from jsonb_array_elements(public.shop_today()->'items') x where x->>'slot' = 'head');
  assert array_length(b, 1) = 3 and fora = any (b) and not (a[2] = any (b)), 'fixo entra, fora sai: ' || b::text;
  assert (select count(*) from jsonb_array_elements(public.shop_today()->'items') x where x->>'slot' = 'feet') = 3, 'três de pés';
  r := public.shop_admin_cfg(p_reroll => true);
  assert (r->'cfg'->>'salt')::int = 1, 'salt';
  assert fora = any (array(select x->>'id' from jsonb_array_elements(public.shop_today()->'items') x)), 'fixo continua depois do sorteio';
  -- põe à venda um item que não estava (peito) e ele entra no sorteio
  r := public.shop_admin_item('peito_1', 300, null);
  assert exists (select 1 from jsonb_array_elements(public.shop_today()->'items') x where x->>'id' = 'peito_1' and (x->>'price')::int = 300), 'peito à venda';
  assert exists (select 1 from jsonb_array_elements(r->'items') x where x->>'id' = 'peito_1' and (x->>'sale')::boolean and (x->>'day')::boolean), 'painel mostra';
  r := public.shop_admin_item('peito_1', 0, null);
  assert not exists (select 1 from jsonb_array_elements(public.shop_today()->'items') x where x->>'id' = 'peito_1'), 'peito saiu';
  begin perform public.shop_admin_item('nao_existe', 10, null); assert false, 'item inexistente'; exception when others then e := sqlerrm; end;
  assert e = 'ITEM_INVALIDO', e;
  -- item do estúdio ganha tipo sozinho
  perform public.studio_save(jsonb_build_object('id', 'st_tiara', 'name', 'Tiara', 'slot', 'hat', 'px', jsonb_build_object('w', 28, 'h', 28, 'rows', (select jsonb_agg(case when i = 5 then 'h' || repeat('.', 27) else repeat('.', 28) end) from generate_series(0, 27) i)), 'c', '["#aa0000","#550000","#ff5555","#ffffff"]'::jsonb));
  assert (select slot from public.shop_item_slot where item_id = 'st_tiara') = 'head', 'estúdio -> head';
  -- desligar: loja vazia no jogo e compra volta a valer para qualquer item à venda
  perform public.shop_admin_cfg(p_active => false);
  assert jsonb_array_length(public.shop_today()->'items') = 0, 'desligada';
  perform set_config('qz.uid', '00000000-0000-0000-0000-00000000000b', false);
  perform public.buy_look(a[2]);
  perform set_config('qz.uid', '00000000-0000-0000-0000-00000000000a', false);
  perform public.shop_admin_cfg(p_active => true);
end $$;

do $$ begin
  assert has_function_privilege('anon', 'public.shop_today()', 'execute'), 'anon vê';
  assert not has_function_privilege('anon', 'public.shop_admin_item(text, integer, text)', 'execute'), 'anon mexe';
  assert not has_function_privilege('authenticated', 'public.shop_rot_items()', 'execute'), 'rot_items aberto';
  assert not has_function_privilege('anon', 'public.buy_look(text)', 'execute'), 'anon compra';
end $$;

-- estúdio v2: quadros e camadas
do $$ declare r jsonb; e text; a jsonb; b jsonb;
begin
  perform set_config('qz.uid', '00000000-0000-0000-0000-00000000000a', false);
  a := (select jsonb_agg(case when i = 3 then 'hh' || repeat('.', 10) else repeat('.', 12) end) from generate_series(0, 8) i);
  b := (select jsonb_agg(case when i = 3 then '..hh' || repeat('.', 8) else repeat('.', 12) end) from generate_series(0, 8) i);
  r := public.studio_save(jsonb_build_object('id', 'st_tenis_luz', 'name', 'Tênis de luz', 'slot', 'feet', 'status', 'publicado', 'origin', 'moedas', 'price', 200,
    'px', jsonb_build_object('w', 12, 'h', 9, 'rows', a, 'frames', jsonb_build_array(a, b), 'fdiv', 2,
      'edit', jsonb_build_object('layers', jsonb_build_array(jsonb_build_object('name', 'Base', 'vis', true, 'op', 0.5, 'cels', jsonb_build_array(a, b))))),
    'c', '["#aa0000","#550000","#ff5555","#ffffff"]'::jsonb));
  assert jsonb_array_length(r->'px'->'frames') = 2 and (r->'px'->>'fdiv')::int = 2 and (r->'px'->'edit'->'layers'->0->>'op')::numeric = 0.5, r::text;
  assert not ((public.studio_catalog()->-1)->'px' ? 'edit'), 'catálogo sem camadas';
  assert jsonb_array_length((select x from jsonb_array_elements(public.studio_catalog()) x where x->>'id' = 'st_tenis_luz')->'px'->'frames') = 2, 'catálogo com quadros';
  -- camada com número de quadros errado
  begin perform public.studio_save(jsonb_build_object('id', 'st_tenis_luz', 'name', 'Tênis de luz', 'slot', 'feet',
    'px', jsonb_build_object('w', 12, 'h', 9, 'rows', a, 'frames', jsonb_build_array(a, b), 'edit', jsonb_build_object('layers', jsonb_build_array(jsonb_build_object('name', 'x', 'cels', jsonb_build_array(a))))),
    'c', '["#aa0000","#550000","#ff5555","#ffffff"]'::jsonb)); assert false, 'camada torta passou'; exception when others then e := sqlerrm; end;
  assert e = 'CAMADA_INVALIDA', e;
  begin perform public.studio_save(jsonb_build_object('id', 'st_tenis_luz', 'name', 'Tênis de luz', 'slot', 'feet',
    'px', jsonb_build_object('w', 12, 'h', 9, 'rows', a, 'frames', jsonb_build_array(a, b, a, b, a, b, a, b, a)), 'c', '["#aa0000","#550000","#ff5555","#ffffff"]'::jsonb)); assert false, '9 quadros'; exception when others then e := sqlerrm; end;
  assert e = 'QUADROS_DEMAIS', e;
end $$;
