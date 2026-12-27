-- Cada linha levanta exceção se o resultado não for o esperado.
create function pg_temp.eq(a anyelement, b anyelement, what text) returns void language plpgsql as $$
begin if a is distinct from b then raise exception 'FALHOU %: esperado %, veio %', what, b, a; end if; raise notice 'ok  %', what; end $$;
-- partida de s segundos, enviada; o passe do dia zera antes de cada uma quando z
create function pg_temp.joga(s int, w int, k int, b int, st int, z boolean default true) returns jsonb language plpgsql as $$
declare i bigint := public.start_run('adega'); begin
  if z then update public.pass_progress set day_xp = 0; end if;
  update public.runs set started_at = now() - make_interval(secs => s) where id = i;
  return public.submit_run(i, w, k, s, 900, 500, b, false, 10, true, st); end $$;
set qz.uid = '00000000-0000-0000-0000-00000000000a';
create temp table t (n text, r jsonb);
insert into t values ('inf', pg_temp.joga(900, 15, 470, 2, 0)), ('caiu', pg_temp.joga(900, 15, 470, 2, 1)), ('venceu', pg_temp.joga(900, 15, 470, 2, 2)), ('mentira', pg_temp.joga(900, 7, 100, 1, 2)), ('longe', pg_temp.joga(900, 25, 470, 2, 2));
create function pg_temp.v(a text, k text) returns int language sql as $$ select (r ->> k)::int from pg_temp.t where n = a $$;
select pg_temp.eq(pg_temp.v('inf', 'char_xp'), 1615, 'infinito: XP igual ao de antes');
select pg_temp.eq(pg_temp.v('inf', 'pass_xp'), 434, 'infinito: passe igual ao de antes');
select pg_temp.eq(pg_temp.v('inf', 'story_xp') + pg_temp.v('inf', 'story_pass'), 0, 'infinito: sem bônus');
select pg_temp.eq(pg_temp.v('caiu', 'char_xp'), 2019, 'capítulo sem completar: XP x1,25');
select pg_temp.eq(pg_temp.v('caiu', 'pass_xp'), 543, 'capítulo sem completar: passe x1,25');
select pg_temp.eq(pg_temp.v('venceu', 'char_xp'), 2269, 'capítulo completo: +250 XP');
select pg_temp.eq(pg_temp.v('venceu', 'pass_xp'), 643, 'capítulo completo: +100 no passe');
select pg_temp.eq(pg_temp.v('venceu', 'story_xp'), 654, 'a tela recebe quanto veio da história (XP)');
select pg_temp.eq(pg_temp.v('venceu', 'story_pass'), 209, 'a tela recebe quanto veio da história (passe)');
select pg_temp.eq(pg_temp.v('venceu', 'coins'), pg_temp.v('inf', 'coins'), 'moedas não mudam');
select pg_temp.eq(pg_temp.v('mentira', 'char_xp'), 644, 'completo na onda 7 vale só como capítulo');
select pg_temp.eq(pg_temp.v('longe', 'story_xp'), 0, 'onda 25 não é história');
-- limite do dia continua: já com 1.900, sobram 100 inteiros e o resto pela metade
update public.pass_progress set day_xp = 1900;
select pg_temp.eq((pg_temp.joga(900, 15, 470, 2, 2, false) ->> 'pass_xp')::int, 371, 'passe: limite do dia vale para o bônus');
-- o jogo antigo manda sem p_story
do $$ declare i bigint := public.start_run('adega'); r jsonb; begin
  update public.runs set started_at = now() - interval '900 s' where id = i;
  r := public.submit_run(p_run => i, p_wave => 15, p_kills => 470, p_seconds => 900, p_shots => 900, p_hits => 500, p_bosses => 2, p_won => false, p_heads => 10, p_night => true);
  perform pg_temp.eq((r ->> 'char_xp')::int, 1615, 'jogo antigo continua funcionando'); end $$;
-- continuar a partida
do $$ declare a bigint; b bigint; c bigint; r jsonb; s int; begin
  a := public.start_run('adega'); update public.runs set started_at = now() - interval '600 s' where id = a;
  perform pg_temp.eq(public.resume_run(a, 'adega'), a, 'volta do checkpoint: a mesma partida');
  b := public.start_run('lava'); -- jogou outra coisa no meio: a primeira ficou com 600 s
  update public.runs set started_at = now() - interval '50 s' where id = b;
  perform pg_temp.eq(public.resume_run(a, 'adega'), a, 'volta depois de jogar outra coisa');
  select extract(epoch from now() - started_at)::int into s from public.runs where id = a;
  perform pg_temp.eq(s, 600, 'só vale o tempo em que ficou aberta');
  perform pg_temp.eq((select count(*)::int from public.runs where user_id = auth.uid() and ended_at is null), 1, 'uma partida aberta por vez');
  r := public.submit_run(a, 15, 470, 600, 900, 500, 2, false, 10, true, 2);
  perform pg_temp.eq(r ->> 'ok', 'true', 'vencer logo depois de voltar é aceito');
  c := public.resume_run(a, 'adega'); perform pg_temp.eq(c <> a, true, 'partida já paga não volta: abre outra');
  r := public.submit_run(c, 15, 470, 5, 900, 500, 2, false, 10, true, 2); perform pg_temp.eq(r ->> 'reason', 'rapido demais', 'partida nova continua com a trava de tempo');
  b := public.start_run('adega'); perform pg_temp.eq(public.resume_run(b, 'lava') <> b, true, 'mapa diferente não continua');
  b := public.start_run('adega'); perform set_config('qz.uid', '00000000-0000-0000-0000-00000000000b', false);
  perform pg_temp.eq(public.resume_run(b, 'adega') <> b, true, 'ninguém continua a partida de outro'); end $$;
-- quem pode chamar
select pg_temp.eq(has_function_privilege('anon', 'public.resume_run(bigint,text)', 'execute'), false, 'visitante não chama resume_run');
select pg_temp.eq(has_function_privilege('authenticated', 'public.resume_run(bigint,text)', 'execute'), true, 'jogador chama resume_run');
select pg_temp.eq(has_function_privilege('anon', 'public.submit_run(bigint,integer,integer,integer,integer,integer,integer,boolean,integer,boolean,integer)', 'execute'), false, 'visitante não chama submit_run');
select pg_temp.eq(has_function_privilege('authenticated', 'public.pass_add_match(uuid,integer,integer,integer,integer,numeric,integer)', 'execute'), false, 'jogador não soma passe na mão');
