-- Imitação mínima do banco (só o que submit_run, start_run e o passe usam) para testar v30_23 num Postgres local.
do $$ begin create role anon nologin; exception when duplicate_object then null; end $$;
do $$ begin create role authenticated nologin; exception when duplicate_object then null; end $$;
create schema auth;
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('qz.uid', true), '')::uuid $$;
create table public.runs (id bigserial primary key, user_id uuid, map_id text, started_at timestamptz default now(), ended_at timestamptz, wave int, kills int, seconds int, shots int, hits int, bosses int, won boolean, accepted boolean, reason text, challenge date);
create table public.profiles (id uuid primary key, name text, last_seen timestamptz);
create table public.player_stats (user_id uuid primary key, matches int default 0, wins int default 0, kills int default 0, deaths int default 0, shots int default 0, hits int default 0, bosses int default 0, best_wave int default 0, play_seconds int default 0, updated_at timestamptz);
create table public.map_stats (user_id uuid, map_id text, matches int, wins int, kills int, play_seconds int, best_wave int, best_kills int, best_seconds int, best_at timestamptz, primary key (user_id, map_id));
create table public.meta_config (id int primary key, coins_wave int, coins_kill numeric, win_coins int, xp_wave numeric, xp_kill numeric, win_xp int, pass_wave int, pass_kill_div int, pass_kill_cap int, pass_boss int, pass_day_full int, pass_day_rate numeric);
insert into public.meta_config values (1, 6, 0.4, 400, 45, 2, 250, 12, 5, 40, 80, 2000, 0.5);
create table public.pass_progress (user_id uuid, season int, xp int not null default 0, day date, day_xp int not null default 0, primary key (user_id, season));
create table public.wallets (user_id uuid primary key, coins int default 0);
create table public.mission_week (week date, slot int, kind text);
create table public.mission_progress (user_id uuid, week date, slot int, progress int default 0, claimed boolean default false, primary key (user_id, week, slot));
create table public.boxes (id bigserial, user_id uuid, source text, run_id bigint);
create function public.xp_mult() returns numeric language sql stable as $$ select 1::numeric $$;
create function public.cur_season() returns int language sql stable as $$ select 1 $$;
create function public.ensure_week() returns date language sql stable as $$ select date '2026-12-21' $$;
create function public.wallet_add(u uuid, k text, a int, w text, x text, r bigint) returns void language sql as $$ insert into public.wallets values (u, a) on conflict (user_id) do update set coins = public.wallets.coins + excluded.coins $$;
create function public.char_xp_add(u uuid, x int) returns jsonb language sql as $$ select jsonb_build_object('level', 1, 'xp', x, 'need', 9999, 'ups', 0) $$;
-- o que está no banco hoje
create function public.start_run(p_map text) returns bigint language plpgsql security definer set search_path to '' as $f$
declare uid uuid := auth.uid(); rid bigint;
begin
  if uid is null then raise exception 'SEM_LOGIN'; end if;
  update public.runs set ended_at = now(), accepted = false, reason = 'abandonada' where user_id = uid and ended_at is null;
  insert into public.runs (user_id, map_id) values (uid, p_map) returning id into rid;
  return rid;
end $f$;
create function public.pass_add_match(p_uid uuid, p_season integer, p_wave integer, p_kills integer, p_bosses integer) returns jsonb language sql as $$ select '{}'::jsonb $$;
insert into public.profiles values ('00000000-0000-0000-0000-00000000000a', 'A'), ('00000000-0000-0000-0000-00000000000b', 'B');
insert into public.player_stats (user_id) select id from public.profiles;
