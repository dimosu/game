-- v30.23: o modo história rende mais XP de nível e mais XP do passe que o modo infinito e os minigames.
-- 1) submit_run ganha p_story: 0 = não é história, 1 = capítulo da campanha, 2 = capítulo completo.
--    Capítulo: XP e XP do passe x story_mult (1,25). Completo: mais story_win_xp (250) e story_win_pass (100). Moedas não mudam.
--    O bônus do passe entra na mesma conta do limite do dia (2.000 inteiros, depois metade).
-- 2) resume_run: quem cai e volta do checkpoint continua a mesma partida. Antes a volta abria uma partida nova, a antiga virava
--    'abandonada', e vencer logo depois da volta era recusado ('rapido demais').
-- Os números ficam em meta_config e podem ser mudados sem publicar o jogo. O jogo antigo continua funcionando (p_story vale 0).
-- Aplicar inteira, numa transação só, ANTES de publicar a v30.23. Pode rodar de novo sem problema.

alter table public.meta_config
  add column if not exists story_mult numeric not null default 1.25,
  add column if not exists story_win_xp integer not null default 250,
  add column if not exists story_win_pass integer not null default 100;

-- continua uma partida. A que foi fechada por outra ('abandonada') só volta com o tempo em que esteve aberta de verdade:
-- assim ninguém junta tempo em várias partidas ao mesmo tempo. Sem partida para continuar, abre uma nova.
create or replace function public.resume_run(p_run bigint, p_map text)
returns bigint language plpgsql security definer set search_path to '' as $f$
declare uid uuid := auth.uid(); r public.runs;
begin
  if uid is null then raise exception 'SEM_LOGIN'; end if;
  select * into r from public.runs where id = p_run and user_id = uid and map_id = p_map and challenge is null
    and (ended_at is null or (reason = 'abandonada' and wave is null and ended_at > now() - interval '30 days')) for update;
  if not found then return public.start_run(p_map); end if;
  if r.ended_at is not null then
    update public.runs set ended_at = now(), accepted = false, reason = 'abandonada' where user_id = uid and ended_at is null;
    update public.runs set started_at = now() - (r.ended_at - r.started_at), ended_at = null, accepted = null, reason = null where id = r.id;
  end if;
  update public.profiles set last_seen = now() where id = uid;
  return r.id;
end $f$;
revoke all on function public.resume_run(bigint, text) from public, anon;
grant execute on function public.resume_run(bigint, text) to authenticated;

-- mesma conta de antes, com multiplicador e bônus fixo
drop function if exists public.pass_add_match(uuid, integer, integer, integer, integer);
create or replace function public.pass_add_match(p_uid uuid, p_season integer, p_wave integer, p_kills integer, p_bosses integer, p_mult numeric default 1, p_extra integer default 0)
returns jsonb language plpgsql security definer set search_path to '' as $f$
declare c public.meta_config; pp public.pass_progress; today date := (now() at time zone 'America/Sao_Paulo')::date;
  b0 int; base int; dx int; room int; got0 int; got int;
begin
  select * into c from public.meta_config where id = 1;
  b0 := ((greatest(p_wave, 0) * c.pass_wave + least(greatest(p_kills, 0), c.pass_kill_cap * greatest(p_wave, 1)) / c.pass_kill_div
    + c.pass_boss * greatest(p_bosses, 0)) * public.xp_mult())::int;
  base := round(b0 * p_mult + p_extra * public.xp_mult())::int;
  insert into public.pass_progress (user_id, season) values (p_uid, p_season) on conflict do nothing;
  select * into pp from public.pass_progress where user_id = p_uid and season = p_season for update;
  dx := case when pp.day = today then pp.day_xp else 0 end;
  room := greatest(c.pass_day_full - dx, 0);
  got0 := least(b0, room) + floor((b0 - least(b0, room)) * c.pass_day_rate)::int;
  got := least(base, room) + floor((base - least(base, room)) * c.pass_day_rate)::int;
  update public.pass_progress set xp = xp + got, day = today, day_xp = dx + got where user_id = p_uid and season = p_season;
  return jsonb_build_object('xp', got, 'base', base, 'bonus', got - got0, 'day_xp', dx + got, 'day_full', c.pass_day_full);
end $f$;
revoke all on function public.pass_add_match(uuid, integer, integer, integer, integer, numeric, integer) from public, anon, authenticated;

-- a partida: igual à v29.72, com a história
drop function if exists public.submit_run(bigint, integer, integer, integer, integer, integer, integer, boolean, integer, boolean);
create or replace function public.submit_run(p_run bigint, p_wave integer, p_kills integer, p_seconds integer, p_shots integer, p_hits integer, p_bosses integer, p_won boolean, p_heads integer default 0, p_night boolean default false, p_story integer default 0)
 returns jsonb
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare uid uuid := auth.uid(); r public.runs; real_s int; why text := null; ok boolean; w date; s int; pxp int := 0; px jsonb; box bigint;
  c public.meta_config; v_coins int; cxp int; lv jsonb; st int := 0; cxp0 int;
begin
  if uid is null then raise exception 'SEM_LOGIN'; end if;
  select * into r from public.runs where id = p_run and user_id = uid for update;
  if not found then raise exception 'PARTIDA_DESCONHECIDA'; end if;
  if r.ended_at is not null then raise exception 'PARTIDA_JA_ENVIADA'; end if;
  real_s := extract(epoch from now() - r.started_at)::int;
  if p_wave is null or p_wave < 0 or p_wave > 200 then why := 'onda';
  elsif p_seconds < 0 or p_seconds > real_s + 20 then why := 'tempo maior que o real';
  elsif p_wave > 1 and real_s < (p_wave - 1) * 20 then why := 'rapido demais';
  elsif p_kills < 0 or p_kills > 60 * greatest(p_wave, 1) + 40 then why := 'abates';
  elsif p_shots < 0 or p_hits < 0 or p_hits > p_shots + p_kills * 2 then why := 'tiros';
  elsif p_heads < 0 or p_heads > p_kills then why := 'cabeca';
  elsif p_bosses < 0 or p_bosses > greatest(3, p_wave / 7 + 1) then why := 'chefes';
  elsif p_won and p_wave < 20 then why := 'vitoria';
  end if;
  ok := why is null;
  -- capítulo da campanha vai até a onda 15; completo só chegando nela. Fora disso, conta como partida comum
  if coalesce(p_story, 0) in (1, 2) and p_wave <= 20 and r.challenge is null then st := case when p_story = 2 and p_wave >= 15 then 2 else 1 end; end if;
  update public.runs set ended_at = now(), wave = p_wave, kills = p_kills, seconds = p_seconds, shots = p_shots, hits = p_hits,
    bosses = p_bosses, won = p_won, accepted = ok, reason = why where id = p_run;
  if not ok then return jsonb_build_object('ok', false, 'reason', why); end if;
  update public.player_stats set matches = matches + 1, wins = wins + (case when p_won then 1 else 0 end), kills = kills + p_kills,
    deaths = deaths + (case when p_won then 0 else 1 end), shots = shots + p_shots, hits = hits + p_hits, bosses = bosses + p_bosses,
    best_wave = greatest(best_wave, p_wave), play_seconds = play_seconds + p_seconds, updated_at = now()
  where user_id = uid;
  insert into public.map_stats as m (user_id, map_id, matches, wins, kills, play_seconds, best_wave, best_kills, best_seconds, best_at)
  values (uid, r.map_id, 1, case when p_won then 1 else 0 end, p_kills, p_seconds, p_wave, p_kills, p_seconds, now())
  on conflict (user_id, map_id) do update set
    matches = m.matches + 1, wins = m.wins + excluded.wins, kills = m.kills + excluded.kills, play_seconds = m.play_seconds + excluded.play_seconds,
    best_wave = case when (excluded.best_wave, excluded.best_kills, -excluded.best_seconds) > (m.best_wave, m.best_kills, -m.best_seconds) then excluded.best_wave else m.best_wave end,
    best_kills = case when (excluded.best_wave, excluded.best_kills, -excluded.best_seconds) > (m.best_wave, m.best_kills, -m.best_seconds) then excluded.best_kills else m.best_kills end,
    best_seconds = case when (excluded.best_wave, excluded.best_kills, -excluded.best_seconds) > (m.best_wave, m.best_kills, -m.best_seconds) then excluded.best_seconds else m.best_seconds end,
    best_at = case when (excluded.best_wave, excluded.best_kills, -excluded.best_seconds) > (m.best_wave, m.best_kills, -m.best_seconds) then now() else m.best_at end;
  select * into c from public.meta_config where id = 1;
  v_coins := round(p_wave * c.coins_wave + p_kills * c.coins_kill)::int + (case when p_won then c.win_coins else 0 end);
  cxp := round(p_wave * c.xp_wave + p_kills * c.xp_kill)::int + (case when p_won then c.win_xp else 0 end);
  cxp0 := cxp;
  if st > 0 then cxp := round(cxp * c.story_mult)::int + (case when st = 2 then c.story_win_xp else 0 end); end if;
  perform public.wallet_add(uid, 'coin', v_coins, 'partida ' || r.map_id, null, p_run);
  lv := public.char_xp_add(uid, cxp);
  s := public.cur_season();
  if s is not null then px := public.pass_add_match(uid, s, p_wave, p_kills, p_bosses, case when st > 0 then c.story_mult else 1 end, case when st = 2 then c.story_win_pass else 0 end); pxp := (px ->> 'xp')::int; end if;
  w := public.ensure_week();
  insert into public.mission_progress (user_id, week, slot) select uid, w, slot from public.mission_week where week = w on conflict do nothing;
  update public.mission_progress p set progress = case m.kind
      when 'kills' then p.progress + p_kills when 'heads' then p.progress + p_heads when 'bosses' then p.progress + p_bosses
      when 'matches' then p.progress + 1 when 'wins' then p.progress + (case when p_won then 1 else 0 end)
      when 'wave_any' then greatest(p.progress, p_wave) when 'wave_night' then greatest(p.progress, case when p_night then p_wave else 0 end)
      else p.progress end
    from public.mission_week m where p.user_id = uid and p.week = w and m.week = w and m.slot = p.slot and not p.claimed;
  if p_won then insert into public.boxes (user_id, source, run_id) values (uid, 'vitoria ' || r.map_id, p_run) returning id into box; end if;
  return jsonb_build_object('ok', true, 'pass_xp', pxp, 'pass_base', coalesce((px ->> 'base')::int, 0),
    'pass_day', coalesce((px ->> 'day_xp')::int, 0), 'pass_day_full', coalesce((px ->> 'day_full')::int, 0), 'box', box,
    'story_xp', cxp - cxp0, 'story_pass', coalesce((px ->> 'bonus')::int, 0),
    'coins', v_coins, 'char_xp', cxp, 'wallet_coins', (select w2.coins from public.wallets w2 where w2.user_id = uid),
    'level', lv -> 'level', 'xp', lv -> 'xp', 'need', lv -> 'need', 'ups', lv -> 'ups');
end $function$;
revoke all on function public.submit_run(bigint, integer, integer, integer, integer, integer, integer, boolean, integer, boolean, integer) from public, anon;
grant execute on function public.submit_run(bigint, integer, integer, integer, integer, integer, integer, boolean, integer, boolean, integer) to authenticated;
