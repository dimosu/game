#!/bin/sh
# Testa o estúdio de pixel (v29_29_estudio) num Postgres local descartável. Não toca no Supabase.
# Uso: sh tests/integration/estudio/run.sh   (como um usuário que pode criar bancos)
set -e
D=$(dirname "$0"); M="$D/../../../supabase/migrations"
dropdb --if-exists qz_estudio_test; createdb qz_estudio_test
psql -q -v ON_ERROR_STOP=1 -d qz_estudio_test -f "$D/../crm/mock.sql" -f "$D/mock.sql" -f "$M/v29_5_crm.sql" -f "$M/v29_29_estudio.sql" -f "$D/test.sql"
# aplicar de novo não pode apagar itens
psql -q -v ON_ERROR_STOP=1 -d qz_estudio_test -f "$M/v29_29_estudio.sql"
test "$(psql -tAq -d qz_estudio_test -c 'select count(*) from public.studio_items')" -eq 2
dropdb qz_estudio_test
echo "estudio: todos os testes passaram (e a migração reaplica sem perder nada)"
