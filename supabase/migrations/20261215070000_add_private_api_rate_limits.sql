create schema if not exists private;

create table if not exists private.api_rate_limits (
  key_hash text not null,
  bucket_start timestamptz not null,
  hits integer not null default 0 check (hits >= 0),
  primary key (key_hash, bucket_start)
);

create index if not exists api_rate_limits_bucket_start_idx
  on private.api_rate_limits (bucket_start);

revoke all on schema private from public, anon, authenticated;
grant usage on schema private to service_role;
revoke all on table private.api_rate_limits from public, anon, authenticated;
grant select, insert, update, delete on table private.api_rate_limits to service_role;

create or replace function public.consume_api_rate_limit(
  p_key_hash text,
  p_window_seconds integer,
  p_limit integer
)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_bucket timestamptz;
  v_hits integer;
begin
  if p_key_hash is null or length(p_key_hash) <> 64
     or p_window_seconds < 1 or p_window_seconds > 3600
     or p_limit < 1 or p_limit > 1000 then
    raise exception 'Invalid rate limit parameters';
  end if;

  v_bucket := pg_catalog.to_timestamp(
    pg_catalog.floor(extract(epoch from pg_catalog.now()) / p_window_seconds) * p_window_seconds
  );

  insert into private.api_rate_limits (key_hash, bucket_start, hits)
  values (p_key_hash, v_bucket, 1)
  on conflict (key_hash, bucket_start)
  do update set hits = private.api_rate_limits.hits + 1
  where private.api_rate_limits.hits < p_limit
  returning hits into v_hits;

  delete from private.api_rate_limits
  where key_hash = p_key_hash
    and bucket_start < pg_catalog.now() - interval '1 day';

  return v_hits is not null;
end;
$$;

revoke all on function public.consume_api_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_api_rate_limit(text, integer, integer) to service_role;
