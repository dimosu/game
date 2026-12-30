-- v30.49: quem entra no arco de São Paulo enquanto ele está em beta. Lista própria, separada dos admins do CRM.
-- PENDENTE: o dono aplica no SQL Editor ANTES de publicar a v30.49, e inclui só as duas contas (David e Diego):
--   insert into public.sampa_beta (user_id) select id from auth.users where email in ('<e-mail do David>', '<e-mail do Diego>');
-- Os e-mails não ficam no repositório. Para conferir: select count(*) from public.sampa_beta;  -- 2
begin;
create table if not exists public.sampa_beta (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.sampa_beta enable row level security;
revoke all on table public.sampa_beta from public, anon, authenticated;

create or replace function public.sampa_livre() returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and exists (select 1 from public.sampa_beta b where b.user_id = auth.uid())
$$;
revoke execute on function public.sampa_livre() from public, anon;
grant execute on function public.sampa_livre() to authenticated;
commit;
