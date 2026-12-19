-- Optional rollout restriction. When set, only one named test account can open
-- mocks or generate new attempt/practice records. Expiry fails closed.
begin;
alter table public.est_mock_config
 add column pilot_student uuid references auth.users(id) on delete restrict,
 add column pilot_until timestamptz,
 add constraint est_mock_pilot_pair check ((pilot_student is null) = (pilot_until is null));
create or replace function public.est_mock_access() returns boolean language sql stable security definer set search_path='' as $$
  select auth.uid() is not null and coalesce((select enabled and
    (pilot_student is null or (pilot_student=auth.uid() and pilot_until>statement_timestamp()))
    from public.est_mock_config),false) and coalesce(public.has_course_access('est'),false)
$$;
create or replace function public.est_mock_available() returns boolean language sql stable security definer set search_path='' as $$
  select coalesce((select enabled and
    (pilot_student is null or (pilot_student=auth.uid() and pilot_until>statement_timestamp()))
    from public.est_mock_config),false) and exists(select 1 from public.est_mock_papers where ready)
$$;
commit;
