-- Testes do estúdio de pixel v29.29 (Postgres local; ver run.sh).
\set ON_ERROR_STOP 1
insert into public.crm_admins (user_id) values ('00000000-0000-0000-0000-00000000000a');

do $$ declare r jsonb; e text; rows jsonb; good jsonb;
begin
  -- linha 10 com 29 de largura: inválido
  rows := (select jsonb_agg(case when i = 10 then '..........hhHl' || repeat('.', 15) else repeat('.', 28) end) from generate_series(0, 27) i);
  good := (select jsonb_agg(case when i = 10 then '..........hhHld.............' else repeat('.', 28) end) from generate_series(0, 27) i);

  -- jogador comum não entra
  perform set_config('qz.uid', '00000000-0000-0000-0000-00000000000b', false);
  assert not public.studio_is_admin(), 'jogador virou admin';
  begin perform public.studio_save(jsonb_build_object('id', 'st_bone', 'name', 'Boné', 'slot', 'hat', 'px', jsonb_build_object('w', 28, 'h', 28, 'rows', good), 'c', '["#aa0000","#550000","#ff5555","#ffffff"]'::jsonb));
    assert false, 'jogador salvou'; exception when others then e := sqlerrm; end;
  assert e = 'SEM_ACESSO', e;
  begin perform public.studio_list(); assert false, 'jogador listou'; exception when others then e := sqlerrm; end;
  assert e = 'SEM_ACESSO', e;

  perform set_config('qz.uid', '00000000-0000-0000-0000-00000000000a', false);
  assert public.studio_is_admin(), 'admin';
  -- validações
  begin perform public.studio_save(jsonb_build_object('id', 'st_bone', 'name', 'Boné', 'slot', 'hat', 'px', jsonb_build_object('w', 28, 'h', 28, 'rows', rows), 'c', '["#aa0000","#550000","#ff5555","#ffffff"]'::jsonb));
    assert false, 'linha torta passou'; exception when others then e := sqlerrm; end;
  assert e = 'DESENHO_INVALIDO', e;
  begin perform public.studio_save(jsonb_build_object('id', 'st_bone', 'name', 'Boné', 'slot', 'back', 'px', jsonb_build_object('w', 28, 'h', 28, 'rows', good), 'c', '["#aa0000","#550000","#ff5555","#ffffff"]'::jsonb));
    assert false, 'tamanho errado passou'; exception when others then e := sqlerrm; end;
  assert e = 'TAMANHO_INVALIDO', e;
  begin perform public.studio_save(jsonb_build_object('id', 'Bone', 'name', 'Boné', 'slot', 'hat', 'px', jsonb_build_object('w', 28, 'h', 28, 'rows', good), 'c', '["#aa0000","#550000","#ff5555","#ffffff"]'::jsonb));
    assert false, 'id ruim passou'; exception when others then e := sqlerrm; end;
  assert e = 'ID_INVALIDO', e;
  begin perform public.studio_save(jsonb_build_object('id', 'st_bone', 'name', 'Boné', 'slot', 'hat', 'px', jsonb_build_object('w', 28, 'h', 28, 'rows', good), 'c', '["red","#550000","#ff5555","#ffffff"]'::jsonb));
    assert false, 'cor ruim passou'; exception when others then e := sqlerrm; end;
  assert e = 'CORES_INVALIDAS', e;
  begin perform public.studio_save(jsonb_build_object('id', 'st_bone', 'name', 'Boné', 'slot', 'hat', 'status', 'publicado', 'origin', 'moedas', 'price', 0, 'px', jsonb_build_object('w', 28, 'h', 28, 'rows', good), 'c', '["#aa0000","#550000","#ff5555","#ffffff"]'::jsonb));
    assert false, 'publicou sem preço'; exception when others then e := sqlerrm; end;
  assert e = 'PRECO_INVALIDO', e;

  -- rascunho: não aparece no catálogo nem na loja
  r := public.studio_save(jsonb_build_object('id', 'st_bone', 'name', 'Boné', 'slot', 'hat', 'rar', 1, 'px', jsonb_build_object('w', 28, 'h', 28, 'rows', good, 'keepHair', true, 'lixo', 1), 'c', '["#aa0000","#550000","#ff5555","#ffffff"]'::jsonb));
  assert r->>'status' = 'rascunho' and r->'px' ? 'keepHair' and not (r->'px' ? 'lixo'), r::text;
  assert jsonb_array_length(public.studio_catalog()) = 0, 'rascunho no catálogo';
  assert not exists (select 1 from public.coin_prices where item_id = 'st_bone'), 'rascunho à venda';
  begin perform public.studio_give_me('st_bone'); assert false, 'ganhou rascunho'; exception when others then e := sqlerrm; end;
  assert e = 'ITEM_INVALIDO', e;

  -- publicado por moedas
  r := public.studio_save(jsonb_build_object('id', 'st_bone', 'name', 'Boné', 'slot', 'hat', 'rar', 1, 'status', 'publicado', 'origin', 'moedas', 'price', 300, 'px', jsonb_build_object('w', 28, 'h', 28, 'rows', good), 'c', '["#aa0000","#550000","#ff5555","#ffffff"]'::jsonb));
  assert (select price from public.coin_prices where item_id = 'st_bone' and active) = 300, 'preço em moedas';
  assert jsonb_array_length(public.studio_catalog()) = 1, 'catálogo';
  -- muda para Z-Coin: sai das moedas, entra na loja Z
  r := public.studio_save(jsonb_build_object('id', 'st_bone', 'name', 'Boné', 'slot', 'hat', 'rar', 4, 'status', 'publicado', 'origin', 'zcoin', 'price', 900, 'px', jsonb_build_object('w', 28, 'h', 28, 'rows', good), 'c', '["#aa0000","#550000","#ff5555","#ffffff"]'::jsonb));
  assert not (select active from public.coin_prices where item_id = 'st_bone'), 'ainda em moedas';
  assert exists (select 1 from public.shop_items where item_id = 'st_bone' and active and kind = 'item' and price_z = 900 and rarity = 3), 'loja Z';
  -- fora de venda: some da loja, continua no catálogo
  r := public.studio_save(jsonb_build_object('id', 'st_bone', 'name', 'Boné', 'slot', 'hat', 'rar', 4, 'status', 'fora', 'origin', 'zcoin', 'price', 900, 'px', jsonb_build_object('w', 28, 'h', 28, 'rows', good), 'c', '["#aa0000","#550000","#ff5555","#ffffff"]'::jsonb));
  assert not (select active from public.shop_items where item_id = 'st_bone'), 'ainda na loja Z';
  assert jsonb_array_length(public.studio_catalog()) = 1, 'sumiu do catálogo';
  begin perform public.studio_delete('st_bone'); assert false, 'apagou publicado'; exception when others then e := sqlerrm; end;
  assert e = 'JA_PUBLICADO', e;
  -- baú
  r := public.studio_save(jsonb_build_object('id', 'st_estampa', 'name', 'Estampa', 'slot', 'chest', 'rar', 2, 'status', 'publicado', 'origin', 'caixa',
    'px', jsonb_build_object('w', 24, 'h', 24, 'style', 'tee', 'rows', (select jsonb_agg(case when i = 5 then 'hhhhhhhhhhhhhhhhhhhhhhhh' else repeat('.', 24) end) from generate_series(0, 23) i)), 'c', '["#aa0000","#550000","#ff5555","#ffffff"]'::jsonb));
  assert exists (select 1 from public.shop_items where item_id = 'st_estampa' and active and kind = 'box' and price_z is null and rarity = 2), 'baú';
  -- admin ganha para testar
  r := public.studio_give_me('st_bone');
  assert exists (select 1 from public.items_owned where user_id = auth.uid() and item_id = 'st_bone' and source = 'estudio'), 'ganhou';
  perform public.studio_give_me('st_bone');
  assert jsonb_array_length(public.studio_list()) = 2, 'lista';
  -- rascunho apaga
  perform public.studio_save(jsonb_build_object('id', 'st_tmp', 'name', 'Tmp', 'slot', 'feet', 'px', jsonb_build_object('w', 12, 'h', 9, 'rows', (select jsonb_agg('h' || repeat('.', 11)) from generate_series(0, 8))), 'c', '["#aa0000","#550000","#ff5555","#ffffff"]'::jsonb));
  perform public.studio_delete('st_tmp');
  assert (select count(*) from public.studio_items) = 2, 'apagou rascunho';
  -- anônimo lê catálogo, sem rascunho
  perform set_config('qz.uid', '', false);
  assert jsonb_array_length(public.studio_catalog()) = 2, 'anônimo';
  begin perform public.studio_list(); assert false, 'anônimo listou'; exception when others then e := sqlerrm; end;
  assert e = 'SEM_ACESSO', e;
end $$;

-- permissões: anon só pode o catálogo
do $$ begin
  assert has_function_privilege('anon', 'public.studio_catalog()', 'execute'), 'anon catálogo';
  assert not has_function_privilege('anon', 'public.studio_save(jsonb)', 'execute'), 'anon salva';
  assert not has_function_privilege('authenticated', 'public.studio_sync_shop(public.studio_items)', 'execute'), 'sync aberto';
  assert (select relrowsecurity from pg_class where oid = 'public.studio_items'::regclass), 'RLS';
end $$;
