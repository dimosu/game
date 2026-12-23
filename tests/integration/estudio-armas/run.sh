#!/bin/sh
# Testa o estúdio de armas (v29_43_estudio_armas + v29_68_arma_nova + v29_73_arma_animada) num Postgres local descartável. Não toca no Supabase.
# Uso: sh tests/integration/estudio-armas/run.sh   (como um usuário que pode criar bancos)
set -e
D=$(dirname "$0"); M="$D/../../../supabase/migrations"; B=qz_estudio_armas_test
dropdb --if-exists $B; createdb $B
psql -q -v ON_ERROR_STOP=1 -d $B -f "$D/../crm/mock.sql" -f "$D/../estudio/mock.sql" -f "$M/v29_5_crm.sql" -f "$M/v29_43_estudio_armas.sql" -f "$M/v29_68_arma_nova.sql" -f "$M/v29_73_arma_animada.sql" -f "$D/test.sql"
# aplicar de novo não pode apagar nada
psql -q -v ON_ERROR_STOP=1 -d $B -f "$M/v29_68_arma_nova.sql" -f "$M/v29_73_arma_animada.sql"
test "$(psql -tAq -d $B -c 'select count(*) from public.arm_weapons')" -eq 2
dropdb $B
echo "estudio de armas: todos os testes passaram (e a migração reaplica sem perder nada)"
