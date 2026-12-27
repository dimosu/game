-- v30.33: tabela de Z-Coin em que o pacote maior rende mais por real (antes: 61 por real no menor e 21 no maior).
-- Só muda quanta Z-Coin vem. Os preços em reais e a ordem não mudam, e pedido já aberto fica como estava (zc_orders guarda a sua quantidade).
-- Tabela escolhida pelo dono em 27/12/2026. APLICADO em 27/12/2026, junto com a publicação da v30.33. A tela do jogo lê estes valores por zc_packs_list.
begin;
update public.zc_packs set zcoin = 300,  bonus = 0   where id = 'punhado'; -- R$ 4,90: 300
update public.zc_packs set zcoin = 1200, bonus = 100 where id = 'saco';    -- R$ 20: 1.300
update public.zc_packs set zcoin = 2100, bonus = 300 where id = 'mochila'; -- R$ 35: 2.400
update public.zc_packs set zcoin = 3900, bonus = 900 where id = 'cofre';   -- R$ 65: 4.800
do $$ begin
  if exists (select 1 from (select (zcoin + bonus)::numeric / price_cents r, lag((zcoin + bonus)::numeric / price_cents) over (order by price_cents) a from public.zc_packs where active) t where a is not null and r <= a)
    then raise exception 'pacote maior rendendo menos que o menor'; end if;
end $$;
commit;
