-- v29.80: permissão separada só para o CRIADOR DE MAPAS.
-- Quem está em map_creators abre o criador e mais nada: não vira admin, então Estúdio, Estúdio de armas,
-- loja do dia e CRM continuam fechados (eles perguntam a crm_is_admin). Admin continua podendo criar mapas.
-- Dar acesso (não fica no repositório, que é público):
--   insert into public.map_creators (user_id) select id from public.profiles where name = '<nome do personagem>' on conflict do nothing;
-- Tirar: delete from public.map_creators where user_id = (select id from public.profiles where name = '<nome do personagem>');

create table if not exists public.map_creators (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
-- RLS ligada e nenhuma política: ninguém lê nem escreve direto pela API
alter table public.map_creators enable row level security;
revoke all on public.map_creators from public, anon, authenticated;

create or replace function public.map_can_create()
returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and (public.crm_is_admin()
    or exists (select 1 from public.map_creators c where c.user_id = auth.uid()))
$$;
revoke all on function public.map_can_create() from public, anon;
grant execute on function public.map_can_create() to authenticated;
