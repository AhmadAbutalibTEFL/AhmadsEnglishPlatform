#!/usr/bin/env bash
# Use a fresh local database. Never run this test against a live or populated DB.
set -euo pipefail
: "${GROUP_LOCAL_PG_SOCKET:?Point to a local, disposable Postgres Unix socket directory}"
: "${GROUP_BOOKING_REPO:?Point to the BookMyClass checkout with the deployed ledger migrations}"
[[ "$GROUP_LOCAL_PG_SOCKET" = /* && -d "$GROUP_LOCAL_PG_SOCKET" ]] || exit 2
export PGHOST="$GROUP_LOCAL_PG_SOCKET" PGPORT="${GROUP_LOCAL_PG_PORT:-55441}" PGDATABASE=postgres
root=$(cd "$(dirname "$0")/.." && pwd)
th=$(mktemp -d); trap 'rm -rf "$th"' EXIT
export PGDATABASE="group_test_${RANDOM}_${RANDOM}"
createdb --maintenance-db=postgres "$PGDATABASE"
trap 'dropdb --maintenance-db=postgres --if-exists "$PGDATABASE"; rm -rf "$th"' EXIT
psql -Xq -v ON_ERROR_STOP=1 <<'SQL'
do $$ begin
  if not exists (select 1 from pg_roles where rolname='anon') then create role anon; end if;
  if not exists (select 1 from pg_roles where rolname='authenticated') then create role authenticated; end if;
  if not exists (select 1 from pg_roles where rolname='service_role') then create role service_role bypassrls; end if;
end $$;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql as $$select null::uuid$$;
create function public.is_admin() returns boolean language sql as $$select false$$;
create table public.teachers(id uuid primary key references auth.users(id));
create table public.admin_audit_log(admin_id uuid,action text,target uuid,detail text);
SQL
psql -Xq -v ON_ERROR_STOP=1 -f "$GROUP_BOOKING_REPO/supabase/migrations/20261205130000_classroom_access.sql"
psql -Xq -v ON_ERROR_STOP=1 -f "$GROUP_BOOKING_REPO/supabase/migrations/20261205140000_classroom_global_pool.sql"
psql -Xq -v ON_ERROR_STOP=1 -f "$root/supabase/migrations/20261225150000_private_classroom_pilot.sql"
psql -Xq -v ON_ERROR_STOP=1 <<'SQL'
insert into auth.users(id) values ('034991c1-51ed-4b40-880b-b63291091fb3'), ('34a991c1-51ed-4b40-880b-b63291091fb3');
insert into public.teachers(id) select id from auth.users;
insert into public.teacher_classroom(teacher_id,enabled,monthly_allowance_min) select id,true,null from auth.users;
insert into public.classroom_sessions(teacher_id,room,expires_at,planned_min,reserved_pm,actual_pm,status) values ('034991c1-51ed-4b40-880b-b63291091fb3','previous-lessons',now()-interval '3 minutes',60,8750,8750,'settled');
do $$ begin
 if has_table_privilege('anon','public.classroom_group_pilot','select') or has_table_privilege('authenticated','public.classroom_group_pilot','update') or has_function_privilege('anon','public.classroom_group_create(uuid,uuid,timestamptz,jsonb)','execute') then raise exception 'Public group access or room creation'; end if;
 if not (select relrowsecurity from pg_class where oid='public.classroom_group_pilot'::regclass) then raise exception 'No RLS'; end if;
end $$;
SQL
pids=()
for n in 1 2; do
 psql -XAtq -v ON_ERROR_STOP=1 -c "set role service_role; select classroom_group_create(gen_random_uuid(),'034991c1-51ed-4b40-880b-b63291091fb3',now()+interval '50 minutes','{}')" > "$th/create$n" & pids+=("$!")
done
for p in "${pids[@]}"; do wait "$p"; done
[[ $(cat "$th"/create* | sort | tr '\n' ' ') == 'f t ' ]]
# Race a teacher group of four (200) against a BookMyClass two-person call (110) against a shared 250-minute remainder.
psql -XAtq -v ON_ERROR_STOP=1 -c "set role service_role; select classroom_reserve('034991c1-51ed-4b40-880b-b63291091fb3',null,'group-test',50,now()+interval '50 minutes',200,9000,8750)->>'ok'" > "$th/group" & a=$!
psql -XAtq -v ON_ERROR_STOP=1 -c "set role service_role; select classroom_reserve('34a991c1-51ed-4b40-880b-b63291091fb3',null,'class-test',50,now()+interval '55 minutes',110,9000,8750)->>'ok'" > "$th/one" & b=$!
wait "$a"; wait "$b"
[[ $(sort "$th/group" "$th/one" | tr '\n' ' ') == 'false true ' ]]
[[ $(psql -XAtq -c "select count(*) from classroom_sessions where status='open'") == 1 ]]
echo 'Real PostgreSQL concurrency passed: only one host room and one shared reservation under the cap; anonymous and student data/creation access denied.'
