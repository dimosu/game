#!/bin/sh
# Testa a loja do dia (v29_31_loja_dia) num Postgres local descartável. Não toca no Supabase.
# Uso: sh tests/integration/loja-dia/run.sh   (como um usuário que pode criar bancos)
set -e
D=$(dirname "$0"); M="$D/../../../supabase/migrations"
dropdb --if-exists qz_loja_test; createdb qz_loja_test
psql -q -v ON_ERROR_STOP=1 -d qz_loja_test -f "$D/../crm/mock.sql" -f "$D/../estudio/mock.sql" -f "$D/mock.sql" -f "$M/v29_5_crm.sql" -f "$M/v29_29_estudio.sql" -f "$M/v29_31_loja_dia.sql" -f "$D/test.sql"
# aplicar de novo não pode perder configuração nem fixos
psql -q -v ON_ERROR_STOP=1 -d qz_loja_test -f "$M/v29_31_loja_dia.sql"
test "$(psql -tAq -d qz_loja_test -c "select per_type || ':' || count(p.*) from public.shop_rot_cfg c, public.shop_rot_pin p group by per_type")" = "3:2"
dropdb qz_loja_test
echo "loja-dia: todos os testes passaram (e a migração reaplica sem perder nada)"
