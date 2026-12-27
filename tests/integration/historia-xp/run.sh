#!/bin/sh
# Testa a v30_23 (história rende mais e partida que continua do checkpoint) num Postgres local descartável. Não toca no Supabase.
# Uso: sh tests/integration/historia-xp/run.sh   (como um usuário que pode criar bancos)
set -e
D=$(cd "$(dirname "$0")" && pwd); M="$D/../../../supabase/migrations/v30_23_historia_rende_mais.sql"; B=qz_historia_xp_test
dropdb --if-exists $B; createdb $B
psql -q -v ON_ERROR_STOP=1 -d $B -f "$D/mock.sql"
psql -q -1 -v ON_ERROR_STOP=1 -d $B -f "$M"
psql -q -1 -v ON_ERROR_STOP=1 -d $B -f "$M" # reaplica
psql -q -v ON_ERROR_STOP=1 -d $B -f "$D/test.sql" > /dev/null
dropdb $B; echo "TUDO OK"
