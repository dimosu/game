#!/bin/sh
# Testa a permissão do criador de mapas (v29_80) num Postgres local descartável. Não toca no Supabase.
# Uso: sh tests/integration/criador-mapas/run.sh   (como um usuário que pode criar bancos)
set -e
D=$(dirname "$0"); M="$D/../../../supabase/migrations"; B=qz_criador_test
q() { psql -q -v ON_ERROR_STOP=1 -d $B "$@"; }
dropdb --if-exists $B; createdb $B
q -f "$D/../crm/mock.sql" -f "$D/../estudio/mock.sql" -f "$M/v29_5_crm.sql" -f "$M/v29_29_estudio.sql"
q -f "$M/v29_80_criador_mapas.sql" -f "$M/v29_80_criador_mapas.sql" -f "$D/test.sql"
dropdb $B
echo "criador de mapas: todos os testes passaram (e a migração reaplica)"
