-- a = admin, b = só criador de mapas, c = jogador comum (contas do crm/mock.sql)
\set ON_ERROR_STOP 1
insert into public.crm_admins (user_id) values ('00000000-0000-0000-0000-00000000000a') on conflict do nothing;
insert into public.map_creators (user_id) select id from public.profiles where name = 'beto';
set role authenticated;
do $$ declare e text; f text;
begin
  perform set_config('qz.uid', '00000000-0000-0000-0000-00000000000a', false);
  assert public.map_can_create() and public.studio_is_admin(), 'admin continua com tudo';
  perform set_config('qz.uid', '00000000-0000-0000-0000-00000000000c', false);
  assert not public.map_can_create(), 'jogador comum não cria mapa';
  perform set_config('qz.uid', '', false);
  assert not public.map_can_create(), 'sem conta não cria mapa';
  perform set_config('qz.uid', '00000000-0000-0000-0000-00000000000b', false);
  assert public.map_can_create(), 'criador abre o criador';
  assert not public.studio_is_admin() and not public.crm_is_admin(), 'criador não é admin';
  foreach f in array array['select public.studio_list()', 'select public.studio_save(''{}''::jsonb)', 'select public.crm_resumo()', 'select public.crm_leads_lista()'] loop
    begin execute f; e := 'PASSOU'; exception when others then e := sqlerrm; end;
    assert e = 'SEM_ACESSO', f || ' -> ' || e;
  end loop;
  foreach f in array array['select 1 from public.map_creators', 'insert into public.map_creators (user_id) values (''00000000-0000-0000-0000-00000000000c'')'] loop
    begin execute f; e := 'PASSOU'; exception when insufficient_privilege then e := 'NEGADO'; end;
    assert e = 'NEGADO', f || ' -> ' || e;
  end loop;
end $$;
reset role;
set role anon;
do $$ declare e text;
begin
  begin perform public.map_can_create(); e := 'PASSOU'; exception when insufficient_privilege then e := 'NEGADO'; end;
  assert e = 'NEGADO', 'anon chamou map_can_create';
end $$;
reset role;
