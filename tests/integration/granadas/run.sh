#!/bin/sh
# Testa os preços das skins de granada (v29_66_granadas) num Postgres local descartável. Não toca no Supabase.
# Uso: sh tests/integration/granadas/run.sh   (como um usuário que pode criar bancos)
set -e
D=$(dirname "$0"); M="$D/../../../supabase/migrations"; B=qz_granadas_test
q() { psql -q -v ON_ERROR_STOP=1 -d $B "$@"; }
dropdb --if-exists $B; createdb $B
q -f "$D/../crm/mock.sql" -f "$D/../estudio/mock.sql" -f "$D/../loja-dia/mock.sql" -f "$M/v29_5_crm.sql" -f "$M/v29_29_estudio.sql" -f "$M/v29_31_loja_dia.sql"
# kits: a tabela e a função de verdade, tiradas da v28.8
q -c "create table if not exists public.coin_kits (kit_id text primary key, items text[] not null, active boolean not null default true)"
sed -n '/^create or replace function public.buy_kit/,/^end \$f\$;/p' "$M/v28_8_moedas_nivel_servidor.sql" | q
q -f "$M/v29_43_armas.sql" -f "$M/v29_66_granadas.sql" -f "$M/v29_66_granadas.sql" -f "$D/test.sql"
dropdb $B
echo "granadas: todos os testes passaram (e a migração reaplica)"
