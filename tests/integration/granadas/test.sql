-- Testes dos preços das skins de granada v29.66 (Postgres local; ver run.sh).
\set ON_ERROR_STOP 1
update public.wallets set coins = 5000 where user_id = '00000000-0000-0000-0000-00000000000b';

do $$ declare r jsonb; e text;
begin
  assert (select count(*) from public.coin_prices where item_id ~ '^wsk_(frag|molotov|quica|termica|cacho)_' and active) = 30, '30 skins';
  assert not exists (select 1 from public.coin_kits k, unnest(k.items) i where k.kit_id = 'wkit_sao-joao'
    and not exists (select 1 from public.coin_prices p where p.item_id = i and p.active)), 'kit com item sem preço';
  perform set_config('qz.uid', '00000000-0000-0000-0000-00000000000b', false);
  -- skin avulsa: vende fora da vitrine do dia, desconta e não vende duas vezes
  r := public.buy_look('wsk_frag_de-feira');
  assert (select coins from public.wallets where user_id = '00000000-0000-0000-0000-00000000000b') = 3800, r::text;
  begin perform public.buy_look('wsk_frag_de-feira'); assert false, 'comprou duas vezes'; exception when others then e := sqlerrm; end;
  assert e = 'JA_TEM', e;
  -- kit: 5 x 250 com 20% de desconto
  r := public.buy_kit('wkit_sao-joao');
  assert (r->>'price')::int = 1000 and (r->>'coins')::int = 2800, r::text;
  begin perform public.buy_kit('wkit_sao-joao'); assert false, 'kit duas vezes'; exception when others then e := sqlerrm; end;
  assert e = 'JA_TEM', e;
  -- sem saldo não compra
  update public.wallets set coins = 100 where user_id = '00000000-0000-0000-0000-00000000000b';
  begin perform public.buy_look('wsk_cacho_blackout'); assert false, 'comprou sem saldo'; exception when others then e := sqlerrm; end;
  assert e = 'MOEDAS_INSUFICIENTES', e;
end $$;
