#!/bin/sh
# Testa o passe de skins num Postgres local descartável. Não toca no Supabase.
# Uso: sh tests/integration/passe-skins/run.sh   (como um usuário que pode criar bancos)
set -e
D=$(dirname "$0"); M="$D/../../../supabase/migrations/passe_skins.sql"; B=qz_passe_skins_test
q() { psql -q -v ON_ERROR_STOP=1 -d $B "$@"; }
dropdb --if-exists $B; createdb $B
q -f "$D/mock.sql" -f "$M" -f "$M" -f "$D/test.sql"
dropdb $B
echo "passe de skins: todos os testes passaram (e a migração reaplica)"
