#!/bin/sh
# Testa a tabela de pacotes da v30.33 num Postgres local descartável. Não toca no Supabase.
# Uso: sh tests/integration/zcoin/tabela.sh   (como um usuário que pode criar bancos)
set -e
D=$(dirname "$0"); M="$D/../../../supabase/migrations"
dropdb --if-exists qz_zcoin_tabela; createdb qz_zcoin_tabela
psql -q -v ON_ERROR_STOP=1 -d qz_zcoin_tabela -f "$D/mock.sql" -f "$M/v29_zcoin_checkout.sql" -f "$M/v29_5_zcoin_pacotes.sql" -f "$M/v30_33_zcoin_tabela.sql"
R=$(psql -At -d qz_zcoin_tabela -c "select string_agg(id || ':' || price_cents || '=' || (zcoin + bonus), ' ' order by price_cents) from public.zc_packs where active")
dropdb qz_zcoin_tabela
[ "$R" = "punhado:490=300 saco:2000=1300 mochila:3500=2400 cofre:6500=4800" ] || { echo "FALHOU: $R"; exit 1; }
echo "tabela de Z-Coin: $R"
