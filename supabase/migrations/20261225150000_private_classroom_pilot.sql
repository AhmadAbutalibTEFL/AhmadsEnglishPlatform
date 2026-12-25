-- Staged only. Do not apply to production until the v9 function and the pilot rollout are reviewed.
-- All group data is accessed through the group-classroom Edge Function with its service role.
create table public.classroom_group_pilot (
  id uuid primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  expires_at timestamptz not null,
  ended boolean not null default false,
  version bigint not null default 0,
  payload jsonb not null,
  created_at timestamptz not null default now()
);
create index classroom_group_pilot_expiry on public.classroom_group_pilot(expires_at);
alter table public.classroom_group_pilot enable row level security;
revoke all on public.classroom_group_pilot from public, anon, authenticated;
grant select, insert, update, delete on public.classroom_group_pilot to service_role;

create function public.classroom_group_create(p_id uuid, p_owner uuid, p_exp timestamptz, p_payload jsonb)
returns boolean language plpgsql security invoker set search_path = public, pg_temp as $$
begin
  perform pg_advisory_xact_lock(hashtext('classroom:group-owner:' || p_owner::text));
  delete from public.classroom_group_pilot where owner_id = p_owner and expires_at < now() - interval '1 day';
  if exists (select 1 from public.classroom_group_pilot where owner_id = p_owner and not ended and expires_at > now()) then return false; end if;
  insert into public.classroom_group_pilot(id, owner_id, expires_at, payload) values(p_id,p_owner,p_exp,p_payload);
  return true;
end $$;
revoke all on function public.classroom_group_create(uuid,uuid,timestamptz,jsonb) from public, anon, authenticated;
grant execute on function public.classroom_group_create(uuid,uuid,timestamptz,jsonb) to service_role;
