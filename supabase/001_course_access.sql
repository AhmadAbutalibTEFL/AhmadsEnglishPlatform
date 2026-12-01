-- PassMyEnglish course access codes (step 1: tables, functions, admin tools).
-- Nothing is locked by this file. It only adds new tables and functions.
-- Uses the existing public.is_admin() from BookMyClass (same Supabase project).

create table if not exists public.access_codes (
  id            uuid primary key default gen_random_uuid(),
  code          text not null unique,
  courses       text[] not null,
  duration_days integer,                       -- null = access never ends
  note          text,
  created_at    timestamptz not null default now(),
  created_by    uuid references auth.users(id) on delete set null,
  redeemed_by   uuid references auth.users(id) on delete set null,
  redeemed_at   timestamptz,
  revoked_at    timestamptz,
  constraint access_codes_courses_ok check (
    cardinality(courses) > 0 and courses <@ array['ielts','toefl','est']::text[]),
  constraint access_codes_days_ok check (duration_days is null or duration_days between 1 and 3650)
);

create table if not exists public.course_access (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  course     text not null check (course in ('ielts','toefl','est')),
  code_id    uuid references public.access_codes(id) on delete set null,
  granted_at timestamptz not null default now(),
  expires_at timestamptz,                      -- null = never ends
  revoked_at timestamptz,
  unique (user_id, course)
);

create table if not exists public.access_code_attempts (
  id         bigserial primary key,
  user_id    uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists access_code_attempts_user_idx on public.access_code_attempts(user_id, created_at);

alter table public.access_codes         enable row level security;
alter table public.course_access        enable row level security;
alter table public.access_code_attempts enable row level security;

revoke all on public.access_codes, public.course_access, public.access_code_attempts from anon, authenticated;
grant select on public.course_access to authenticated;

drop policy if exists course_access_select on public.course_access;
create policy course_access_select on public.course_access
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
-- No policies on access_codes / access_code_attempts: only the functions below can touch them.

-- Redeem a code. One code works once, for the first signed-in student who uses it.
-- Wrong codes return {error: ...} (not an exception) so the failed try is kept for the rate limit.
-- Success returns {courses: [...]}.
create or replace function public.redeem_access_code(p_code text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  v_uid uuid := auth.uid();
  v_norm text := upper(regexp_replace(coalesce(p_code,''), '[^A-Za-z0-9]', '', 'g'));
  v_row public.access_codes%rowtype;
  v_exp timestamptz;
  v_course text;
begin
  if v_uid is null then raise exception 'not_signed_in'; end if;
  if (select count(*) from public.access_code_attempts
        where user_id = v_uid and created_at > now() - interval '15 minutes') >= 8 then
    return jsonb_build_object('error','too_many_attempts');
  end if;

  select * into v_row from public.access_codes where code = v_norm for update;
  if not found or v_row.revoked_at is not null
     or (v_row.redeemed_by is not null and v_row.redeemed_by <> v_uid) then
    insert into public.access_code_attempts(user_id) values (v_uid);
    return jsonb_build_object('error','invalid_code');
  end if;

  if v_row.redeemed_by is null then
    update public.access_codes set redeemed_by = v_uid, redeemed_at = now() where id = v_row.id;
    v_exp := case when v_row.duration_days is null then null
                  else now() + make_interval(days => v_row.duration_days) end;
    foreach v_course in array v_row.courses loop
      insert into public.course_access(user_id, course, code_id, granted_at, expires_at, revoked_at)
      values (v_uid, v_course, v_row.id, now(), v_exp, null)
      on conflict (user_id, course) do update
        set code_id = excluded.code_id, granted_at = now(), revoked_at = null,
            expires_at = case
              when course_access.revoked_at is null and course_access.expires_at is null then null
              when excluded.expires_at is null then null
              else greatest(excluded.expires_at, coalesce(course_access.expires_at, excluded.expires_at)) end;
    end loop;
  end if;
  return jsonb_build_object('courses', public.my_course_access());
end $$;

-- What the signed-in student can open right now.
create or replace function public.my_course_access()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('course', course, 'expires_at', expires_at) order by course), '[]'::jsonb)
  from public.course_access
  where user_id = auth.uid() and revoked_at is null and (expires_at is null or expires_at > now());
$$;

-- Used later by the locked-content step.
create or replace function public.has_course_access(p_course text)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (
    select 1 from public.course_access
    where user_id = auth.uid() and course = p_course and revoked_at is null
      and (expires_at is null or expires_at > now()));
$$;

-- Admin: make a code. Returns it as XXXX-XXXX-XXXX.
create or replace function public.admin_create_access_code(p_courses text[], p_days integer, p_note text default null)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare
  alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  v_code text; v_bytes bytea; i int;
begin
  if not public.is_admin() then raise exception 'admin_only'; end if;
  loop
    v_bytes := gen_random_bytes(12); v_code := '';
    for i in 0..11 loop
      v_code := v_code || substr(alphabet, (get_byte(v_bytes, i) % 31) + 1, 1);
    end loop;
    exit when not exists (select 1 from public.access_codes where code = v_code);
  end loop;
  insert into public.access_codes(code, courses, duration_days, note, created_by)
  values (v_code, p_courses, p_days, nullif(trim(coalesce(p_note,'')), ''), auth.uid());
  return substr(v_code,1,4) || '-' || substr(v_code,5,4) || '-' || substr(v_code,9,4);
end $$;

-- Admin: list codes with who used them.
create or replace function public.admin_list_access_codes()
returns table(id uuid, code text, courses text[], duration_days integer, note text, created_at timestamptz,
              redeemed_at timestamptz, revoked_at timestamptz, student_email text, student_name text)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'admin_only'; end if;
  return query
    select c.id, substr(c.code,1,4)||'-'||substr(c.code,5,4)||'-'||substr(c.code,9,4), c.courses, c.duration_days,
           c.note, c.created_at, c.redeemed_at, c.revoked_at, p.email, p.full_name
    from public.access_codes c left join public.profiles p on p.id = c.redeemed_by
    order by c.created_at desc limit 500;
end $$;

-- Admin: list student access rows.
create or replace function public.admin_list_course_access()
returns table(id uuid, student_email text, student_name text, course text, granted_at timestamptz,
              expires_at timestamptz, revoked_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'admin_only'; end if;
  return query
    select a.id, p.email, p.full_name, a.course, a.granted_at, a.expires_at, a.revoked_at
    from public.course_access a left join public.profiles p on p.id = a.user_id
    order by a.granted_at desc limit 1000;
end $$;

-- Admin: revoke one student's access to one course.
create or replace function public.admin_revoke_course_access(p_access_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'admin_only'; end if;
  update public.course_access set revoked_at = now() where id = p_access_id and revoked_at is null;
end $$;

-- Admin: renew (or restore) access. p_days null = no end.
create or replace function public.admin_renew_course_access(p_access_id uuid, p_days integer)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'admin_only'; end if;
  if p_days is not null and p_days not between 1 and 3650 then raise exception 'bad_days'; end if;
  update public.course_access
     set revoked_at = null,
         expires_at = case when p_days is null then null else now() + make_interval(days => p_days) end
   where id = p_access_id;
end $$;

-- Admin: cancel a code that is not used yet (or block it). Also ends access it gave.
create or replace function public.admin_revoke_access_code(p_code_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'admin_only'; end if;
  update public.access_codes set revoked_at = now() where id = p_code_id and revoked_at is null;
  update public.course_access set revoked_at = now() where code_id = p_code_id and revoked_at is null;
end $$;

revoke all on function
  public.redeem_access_code(text), public.my_course_access(), public.has_course_access(text),
  public.admin_create_access_code(text[], integer, text), public.admin_list_access_codes(),
  public.admin_list_course_access(), public.admin_revoke_course_access(uuid),
  public.admin_renew_course_access(uuid, integer), public.admin_revoke_access_code(uuid)
  from public, anon;
grant execute on function
  public.redeem_access_code(text), public.my_course_access(), public.has_course_access(text),
  public.admin_create_access_code(text[], integer, text), public.admin_list_access_codes(),
  public.admin_list_course_access(), public.admin_revoke_course_access(uuid),
  public.admin_renew_course_access(uuid, integer), public.admin_revoke_access_code(uuid)
  to authenticated;
