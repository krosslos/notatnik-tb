create table public.site_stats (
  id text primary key default 'site',
  visit_count bigint not null default 0 check (visit_count >= 0)
);

insert into public.site_stats (id, visit_count) values ('site', 0);

grant select on public.site_stats to anon, authenticated;
grant all on public.site_stats to service_role;
alter table public.site_stats enable row level security;
create policy "Anyone can read visit count" on public.site_stats for select to anon, authenticated using (id = 'site');

create or replace function public.record_visit()
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  new_count bigint;
begin
  update public.site_stats set visit_count = visit_count + 1 where id = 'site' returning visit_count into new_count;
  return new_count;
end;
$$;
revoke all on function public.record_visit() from public;
grant execute on function public.record_visit() to anon, authenticated, service_role;

create table public.admin_passkeys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  credential_id text not null unique,
  public_key text not null,
  counter bigint not null default 0,
  transports text[] not null default '{}',
  created_at timestamptz not null default now(),
  last_used_at timestamptz
);

create index admin_passkeys_user_id_idx on public.admin_passkeys (user_id);
grant all on public.admin_passkeys to service_role;
alter table public.admin_passkeys enable row level security;

create table public.passkey_challenges (
  id uuid primary key default gen_random_uuid(),
  challenge text not null unique,
  user_id uuid,
  kind text not null check (kind in ('registration', 'authentication')),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index passkey_challenges_expires_at_idx on public.passkey_challenges (expires_at);
grant all on public.passkey_challenges to service_role;
alter table public.passkey_challenges enable row level security;

create or replace function public.consume_passkey_challenge(_challenge text, _kind text, _user_id uuid default null)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  consumed text;
begin
  delete from public.passkey_challenges
  where challenge = _challenge
    and kind = _kind
    and expires_at > now()
    and (_kind = 'authentication' or user_id = _user_id)
  returning challenge into consumed;
  return consumed;
end;
$$;
revoke all on function public.consume_passkey_challenge(text, text, uuid) from public, anon, authenticated;
grant execute on function public.consume_passkey_challenge(text, text, uuid) to service_role;