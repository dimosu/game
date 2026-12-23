-- v29.73: ANIMAÇÃO no estúdio de armas. A arte (skin de desenho livre e arma nova) pode levar quadros em arte.anim.
-- Não cria tabela nem mexe em preço, moeda ou permissão: só ensina arm_arte_ok (confere) e arm_arte_so (guarda só o conhecido) sobre o campo novo.
-- anim = {ms: 50..1000, modo: 'sempre'|'vaivem'|'tiro'|'recarga', t: [1..9 por quadro, com o primeiro], q: [quadro 2, quadro 3, ... até 11]}
-- Cada quadro tem h linhas iguais às de arte.px, na mesma paleta; "=" quer dizer "linha igual à do primeiro quadro".
-- Arte sem anim continua valendo como antes. Rodar depois de v29_68_arma_nova. Pode rodar de novo sem apagar nada.

create or replace function public.arm_anim_ok(an jsonb, w int, h int, letras text) returns boolean language plpgsql immutable set search_path = '' as $$
begin
  if an is null or jsonb_typeof(an) = 'null' then return true; end if;
  if jsonb_typeof(an) <> 'object' or jsonb_typeof(an->'ms') is distinct from 'number' or jsonb_typeof(an->'q') is distinct from 'array'
     or jsonb_typeof(an->'t') is distinct from 'array' or coalesce(an->>'modo', '') not in ('sempre', 'vaivem', 'tiro', 'recarga') then return false; end if;
  if (an->>'ms')::numeric not between 50 and 1000 or jsonb_array_length(an->'q') not between 1 and 11
     or jsonb_array_length(an->'t') <> jsonb_array_length(an->'q') + 1 then return false; end if;
  if exists (select 1 from jsonb_array_elements(an->'t') e where jsonb_typeof(e.value) <> 'number' or (e.value #>> '{}') !~ '^[1-9]$') then return false; end if;
  if exists (select 1 from jsonb_array_elements(an->'q') f where jsonb_typeof(f.value) <> 'array') then return false; end if;
  if exists (select 1 from jsonb_array_elements(an->'q') f where jsonb_array_length(f.value) <> h) then return false; end if;
  return not exists (select 1 from jsonb_array_elements(an->'q') f, jsonb_array_elements(f.value) r
    where jsonb_typeof(r.value) <> 'string'
       or ((r.value #>> '{}') <> '=' and (char_length(r.value #>> '{}') <> w or translate(r.value #>> '{}', '.' || letras, '') <> '')));
end $$;

create or replace function public.arm_arte_ok(a jsonb) returns boolean language plpgsql immutable set search_path = '' as $$
declare w int; h int; n int; ab text := '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'; tudo text;
begin
  if a is null or jsonb_typeof(a) <> 'object' or jsonb_typeof(a->'w') is distinct from 'number' or jsonb_typeof(a->'h') is distinct from 'number'
     or jsonb_typeof(a->'d') is distinct from 'number' or jsonb_typeof(a->'pal') is distinct from 'array' or jsonb_typeof(a->'px') is distinct from 'array' then return false; end if;
  if (a->>'w') !~ '^[0-9]{1,3}$' or (a->>'h') !~ '^[0-9]{1,2}$' or (a->>'d') !~ '^[12]$' then return false; end if;
  w := (a->>'w')::int; h := (a->>'h')::int; n := jsonb_array_length(a->'pal');
  if w not between 4 and 128 or h not between 4 and 64 or n not between 1 and 62 or jsonb_array_length(a->'px') <> h then return false; end if;
  if exists (select 1 from jsonb_array_elements(a->'pal') e where jsonb_typeof(e.value) <> 'string' or (e.value #>> '{}') !~ '^#[0-9a-f]{6}$') then return false; end if;
  if exists (select 1 from jsonb_array_elements(a->'px') e where jsonb_typeof(e.value) <> 'string' or char_length(e.value #>> '{}') <> w) then return false; end if;
  select string_agg(e.value #>> '{}', '') into tudo from jsonb_array_elements(a->'px') e;
  -- tirando o vazio e as letras da paleta não pode sobrar nada
  if translate(tudo, '.' || left(ab, n), '') <> '' or char_length(replace(tudo, '.', '')) < 6 then return false; end if;
  return public.arm_ponto_ok(a->'pega', w, h) and public.arm_ponto_ok(a->'ponta', w, h)
    and (a->'apoio' is null or jsonb_typeof(a->'apoio') = 'null' or public.arm_ponto_ok(a->'apoio', w, h))
    and coalesce(public.arm_anim_ok(a->'anim', w, h, left(ab, n)), false);
end $$;

create or replace function public.arm_arte_so(a jsonb) returns jsonb language sql immutable set search_path = '' as $$
  select jsonb_build_object('w', a->'w', 'h', a->'h', 'd', a->'d', 'pal', a->'pal', 'px', a->'px', 'pega', a->'pega', 'ponta', a->'ponta', 'apoio', coalesce(a->'apoio', 'null'::jsonb))
    || case when jsonb_typeof(a->'anim') = 'object'
         then jsonb_build_object('anim', jsonb_build_object('ms', a->'anim'->'ms', 'modo', a->'anim'->'modo', 't', a->'anim'->'t', 'q', a->'anim'->'q'))
         else '{}'::jsonb end
$$;

revoke execute on function public.arm_anim_ok(jsonb, int, int, text), public.arm_arte_ok(jsonb), public.arm_arte_so(jsonb) from public, anon, authenticated;
