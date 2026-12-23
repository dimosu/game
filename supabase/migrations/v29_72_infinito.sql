-- v29.72: MODO INFINITO sem o limite da onda 20.
-- A partida do infinito passa da onda 20, com chefe a cada 7 ondas. Antes o servidor recusava (motivo 'onda' acima de 20 e 'chefes' acima de 3)
-- e a partida não dava moeda, XP nem passe. Muda só essas duas checagens; o resto é a definição que está no banco em 23/12/2026.
-- Teto novo: onda 200 (bem acima do que dá para jogar), chefes até onda/7 + 1. As outras travas continuam: tempo real
-- (20 s por onda no mínimo), abates por onda, tiros, cabeças, e vitória só com onda 20 ou mais.
-- Quem aplica: o dono, no SQL Editor do Supabase (projeto quebrada-z-br). Pode rodar de novo sem problema.

create or replace function public.submit_run(p_run bigint, p_wave integer, p_kills integer, p_seconds integer, p_shots integer, p_hits integer, p_bosses integer, p_won boolean, p_heads integer default 0, p_night boolean default false)
 returns jsonb
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare uid uuid := auth.uid(); r public.runs; real_s int; why text := null; ok boolean; w date; s int; pxp int := 0; px jsonb; box bigint;
  c public.meta_config; v_coins int; cxp int; lv jsonb;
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
  perform public.wallet_add(uid, 'coin', v_coins, 'partida ' || r.map_id, null, p_run);
  lv := public.char_xp_add(uid, cxp);
  s := public.cur_season();
  if s is not null then px := public.pass_add_match(uid, s, p_wave, p_kills, p_bosses); pxp := (px ->> 'xp')::int; end if;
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
    'coins', v_coins, 'char_xp', cxp, 'wallet_coins', (select w2.coins from public.wallets w2 where w2.user_id = uid),
    'level', lv -> 'level', 'xp', lv -> 'xp', 'need', lv -> 'need', 'ups', lv -> 'ups');
end $function$;
