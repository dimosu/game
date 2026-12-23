-- carteira mínima para buy_look
create function public.wallet_add(p_uid uuid, p_cur text, p_delta int, p_reason text, p_ref text default null, p_run bigint default null) returns void language sql as $$
  update public.wallets set coins = coins + p_delta where user_id = p_uid $$;
