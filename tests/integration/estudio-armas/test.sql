-- Testes do estúdio de armas v29.68 (Postgres local; ver run.sh).
\set ON_ERROR_STOP 1
insert into public.crm_admins (user_id) values ('00000000-0000-0000-0000-00000000000a');

create function pg_temp.erro(q text) returns text language plpgsql as $$ begin execute q; return 'PASSOU'; exception when others then return sqlerrm; end $$;

do $$ declare r jsonb; arte jsonb; fogo jsonb; branca jsonb; arma jsonb; sk jsonb;
begin
  arte := '{"w":6,"h":4,"d":2,"pal":["#010101","#aabbcc"],"px":["..00..",".0110.",".0110.","..00.."],"pega":[1,2],"ponta":[5,1],"apoio":null,"lixo":"<script>"}';
  fogo := jsonb_build_object('tipo', 'fogo', 'modelo', 'shotgun', 'preco', 1100, 'loja', 1, 'geladeira', 1, 'lixo', 1, 'arte', arte,
    'n', '{"dmg":38,"rate":0.8,"pellets":8,"mag":6,"res":42,"rel":2.3,"spread":0.16,"pierce":0,"shake":4,"range":350,"lixo":9}'::jsonb);
  branca := jsonb_build_object('tipo', 'branca', 'modelo', 'taco', 'preco', 800, 'loja', 1, 'geladeira', 1, 'arte', arte, 'n', '{"dmg":120,"reach":58,"time":0.5,"cleave":2,"knock":170}'::jsonb);
  arma := jsonb_build_object('id', 'ngarrucha', 'nome', 'Garrucha', 'status', 'rascunho', 'nova', true, 'def', fogo);
  sk := jsonb_build_object('arma', 'rifle', 'slug', 'do-dono', 'n', 'Do dono', 'r', 1, 'preco', 600, 'status', 'publicado', 'receita', jsonb_build_object('arte', arte));

  -- jogador comum não entra
  perform set_config('qz.uid', '00000000-0000-0000-0000-00000000000b', false);
  assert pg_temp.erro(format('select public.arm_weapon_save(%L)', arma)) = 'SEM_ACESSO', 'jogador salvou arma';
  assert pg_temp.erro(format('select public.arm_studio_save(%L)', sk)) = 'SEM_ACESSO', 'jogador salvou skin';
  assert pg_temp.erro('select public.arm_weapon_list()') = 'SEM_ACESSO', 'jogador listou';
  assert pg_temp.erro('select public.arm_weapon_delete(''ngarrucha'')') = 'SEM_ACESSO', 'jogador apagou';

  perform set_config('qz.uid', '00000000-0000-0000-0000-00000000000a', false);
  -- validações da arma
  assert pg_temp.erro(format('select public.arm_weapon_save(%L)', arma || '{"id":"rifle"}')) = 'ID_INVALIDO', 'id de arma do jogo';
  assert pg_temp.erro(format('select public.arm_weapon_save(%L)', arma || '{"nome":"<b>"}')) = 'NOME_INVALIDO', 'nome com marcação';
  assert pg_temp.erro(format('select public.arm_weapon_save(%L)', arma || '{"status":"x"}')) = 'STATUS_INVALIDO', 'status';
  assert pg_temp.erro(format('select public.arm_weapon_save(%L)', jsonb_set(arma, '{def,n,dmg}', '99999'))) = 'FICHA_INVALIDA', 'dano absurdo';
  assert pg_temp.erro(format('select public.arm_weapon_save(%L)', arma #- '{def,n,mag}')) = 'FICHA_INVALIDA', 'falta número';
  assert pg_temp.erro(format('select public.arm_weapon_save(%L)', jsonb_set(arma, '{def,preco}', '1'))) = 'PRECO_INVALIDO', 'preço';
  assert pg_temp.erro(format('select public.arm_weapon_save(%L)', arma #- '{def,arte}')) = 'ARTE_INVALIDA', 'sem arte';
  assert pg_temp.erro(format('select public.arm_weapon_save(%L)', arma #- '{def,arte,w}')) = 'ARTE_INVALIDA', 'arte sem largura';
  assert pg_temp.erro(format('select public.arm_weapon_save(%L)', jsonb_set(arma, '{def,arte,px,1}', '".0220."'))) = 'ARTE_INVALIDA', 'cor fora da paleta';
  assert pg_temp.erro(format('select public.arm_weapon_save(%L)', jsonb_set(arma, '{def,arte,px,1}', '"."'))) = 'ARTE_INVALIDA', 'linha torta';
  assert pg_temp.erro(format('select public.arm_weapon_save(%L)', jsonb_set(arma, '{def,arte,pal,0}', '"red"'))) = 'ARTE_INVALIDA', 'cor ruim';
  assert pg_temp.erro(format('select public.arm_weapon_save(%L)', jsonb_set(arma, '{def,arte,ponta}', '[99,0]'))) = 'ARTE_INVALIDA', 'marca fora';

  -- rascunho não aparece para os jogadores; campo desconhecido não é guardado
  r := public.arm_weapon_save(arma);
  assert r->>'nome' = 'GARRUCHA' and r->'def'->'lixo' is null and r->'def'->'n'->'lixo' is null and r->'def'->'arte'->'lixo' is null, r::text;
  assert public.arm_weapon_catalog() = '[]'::jsonb, 'rascunho no catálogo';
  assert pg_temp.erro(format('select public.arm_weapon_save(%L)', arma)) = 'NOME_USADO', 'sobrescreveu outra arma';
  -- publicar, mudar, tirar de venda
  r := public.arm_weapon_save((arma - 'nova') || '{"status":"publicado"}');
  assert jsonb_array_length(public.arm_weapon_catalog()) = 1 and public.arm_weapon_catalog()->0->'def'->'n'->>'dmg' = '38', 'catálogo';
  assert pg_temp.erro(format('select public.arm_weapon_save(%L)', arma - 'nova')) = 'JA_PUBLICADO', 'publicada voltou a rascunho';
  assert pg_temp.erro('select public.arm_weapon_delete(''ngarrucha'')') = 'JA_PUBLICADO', 'apagou publicada';
  r := public.arm_weapon_save((arma - 'nova') || '{"status":"fora"}');
  assert public.arm_weapon_catalog()->0->>'status' = 'fora', 'fora continua no catálogo';
  -- branca não vai para a geladeira
  r := public.arm_weapon_save(jsonb_build_object('id', 'ntaco', 'nome', 'Taco', 'nova', true, 'status', 'publicado', 'def', branca));
  assert r->'def'->>'geladeira' = '0' and r->'def'->'n'->>'reach' = '58', r::text;
  -- rascunho pode ser apagado
  perform public.arm_weapon_save(arma || '{"id":"nlixo","nome":"Lixo"}');
  perform public.arm_weapon_delete('nlixo');
  assert jsonb_array_length(public.arm_weapon_list()) = 2, 'lista';

  -- skin com desenho livre entra à venda; a antiga (cor) continua igual
  r := public.arm_studio_save(sk);
  assert r->>'id' = 'wsk_rifle_e-do-dono' and r->'receita'->'arte'->>'w' = '6' and r->'receita'->'arte'->'lixo' is null, r::text;
  assert (select price from public.coin_prices where item_id = 'wsk_rifle_e-do-dono' and active) = 600, 'preço';
  assert pg_temp.erro(format('select public.arm_studio_save(%L)', jsonb_set(sk, '{receita,arte,w}', '7'))) = 'ARTE_INVALIDA', 'arte torta na skin';
  assert pg_temp.erro(format('select public.arm_studio_save(%L)', sk || '{"receita":{}}')) = 'SKIN_VAZIA', 'skin vazia';
  r := public.arm_studio_save(sk || '{"slug":"antiga","receita":{"slots":{"corpo":"ouro"},"px":{"1,2":"#ff0000"}}}');
  assert r->'receita' = '{"slots":{"corpo":"ouro"},"px":{"1,2":"#ff0000"}}'::jsonb, r::text;
  -- skin para uma arma nova
  r := public.arm_studio_save(sk || '{"arma":"ngarrucha"}');
  assert r->>'id' = 'wsk_ngarrucha_e-do-dono', r::text;
  assert (select count(*) from public.crm_audit where action like 'estudio_arma_nova_%') = 5, 'auditoria';

  -- animação: guarda os quadros conhecidos, recusa a torta e não mexe na arte parada
  declare an jsonb := jsonb_build_object('ms', 120, 'modo', 'tiro', 't', '[1,3]'::jsonb, 'lixo', 1,
      'q', jsonb_build_array((select jsonb_agg(case when i = 1 then to_jsonb(repeat('0', (sk->'receita'->'arte'->>'w')::int)) else '"="'::jsonb end) from generate_series(1, (sk->'receita'->'arte'->>'h')::int) i)));
    ska jsonb; ruim jsonb;
  begin
    ska := jsonb_set(sk || '{"slug":"viva"}', '{receita,arte,anim}', an);
    r := public.arm_studio_save(ska);
    assert r->'receita'->'arte'->'anim' = an - 'lixo', r::text;
    foreach ruim in array array['{"ms":10}', '{"modo":"pisca"}', '{"t":[1]}', '{"t":[1,0]}', '{"q":[]}', '{"q":[["="]]}', '{"q":"x"}', '{"ms":null}', '{"t":null}']::jsonb[] loop
      assert pg_temp.erro(format('select public.arm_studio_save(%L)', jsonb_set(ska, '{receita,arte,anim}', an || ruim))) = 'ARTE_INVALIDA', 'animação torta passou: ' || ruim::text;
    end loop;
    assert pg_temp.erro(format('select public.arm_studio_save(%L)', jsonb_set(ska, '{receita,arte,anim,q,0,0}', to_jsonb(repeat('z', (sk->'receita'->'arte'->>'w')::int))))) = 'ARTE_INVALIDA', 'cor fora da paleta';
    assert pg_temp.erro(format('select public.arm_studio_save(%L)', jsonb_set(ska, '{receita,arte,anim,q,0,0}', '"0="'))) = 'ARTE_INVALIDA', 'linha torta';
    r := public.arm_studio_save(sk || '{"slug":"parada"}');
    assert not (r->'receita'->'arte' ? 'anim'), 'arte parada ganhou anim';
    r := public.arm_weapon_save(jsonb_set(arma || '{"id":"nviva","nome":"Viva"}', '{def,arte,anim}', jsonb_set(an, '{q}', jsonb_build_array((select jsonb_agg('"="'::jsonb) from generate_series(1, (arma->'def'->'arte'->>'h')::int))))));
    assert r->'def'->'arte'->'anim'->>'modo' = 'tiro', r::text;
    perform public.arm_weapon_delete('nviva');
    assert not has_function_privilege('authenticated', 'public.arm_anim_ok(jsonb, int, int, text)', 'execute'), 'arm_anim_ok aberta';
  end;

  -- permissões
  assert has_function_privilege('anon', 'public.arm_weapon_catalog()', 'execute'), 'anon lê o catálogo';
  assert not has_function_privilege('anon', 'public.arm_weapon_save(jsonb)', 'execute') and not has_function_privilege('anon', 'public.arm_studio_save(jsonb)', 'execute')
    and not has_function_privilege('anon', 'public.arm_weapon_list()', 'execute') and not has_function_privilege('authenticated', 'public.arm_arte_ok(jsonb)', 'execute'), 'anon sem escrita';
  assert not has_table_privilege('anon', 'public.arm_weapons', 'select') and not has_table_privilege('authenticated', 'public.arm_weapons', 'insert'), 'tabela fechada';
  assert (select relrowsecurity from pg_class where oid = 'public.arm_weapons'::regclass), 'RLS';
end $$;
