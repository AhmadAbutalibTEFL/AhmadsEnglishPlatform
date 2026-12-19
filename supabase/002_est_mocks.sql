-- EST Literacy timed mocks. Apply only after review. Both launch switches default off.
-- Private paper versions and Drive links are loaded separately; no originals or keys live in git.
begin;
create table public.est_mock_config (
    singleton boolean primary key default true check (singleton),
    enabled boolean not null default false,
    teacher_activity_enabled boolean not null default false,
    retention_months smallint not null default 6 check (retention_months between 1 and 12),
    retention_job_ready boolean not null default false,
    activity_owner uuid references auth.users(id) on delete set null,
    check (not enabled or retention_job_ready),
    check (not teacher_activity_enabled or (enabled and activity_owner is not null))
);
insert into public.est_mock_config default values;
create table public.est_mock_papers (
    id text primary key check (id ~ '^2026-(jan|mar|may)-v[1-9][0-9]*$'),
    label text not null,
    paper_link text not null check (paper_link ~ '^https://drive[.]google[.]com/file/d/[A-Za-z0-9_-]+/view$'),
    key_link text not null check (key_link ~ '^https://drive[.]google[.]com/file/d/[A-Za-z0-9_-]+/view$'),
    ready boolean not null default false
);
create table public.est_mock_passages (
    paper_id text not null references public.est_mock_papers(id) on delete cascade,
    module smallint not null check (module between 1 and 3),
    passage_id smallint not null check (passage_id between 1 and 25),
    title text not null,
    paragraphs jsonb not null check (jsonb_typeof(paragraphs)='array' and jsonb_array_length(paragraphs)>0),
    figure jsonb,
    primary key (paper_id,module,passage_id)
);
create table public.est_mock_items (
    paper_id text not null,
    module smallint not null,
    passage_id smallint not null,
    number smallint not null check (number between 1 and (case when module=1 then 35 else 25 end)),
    stem text not null,
    choices jsonb not null check (jsonb_typeof(choices)='array' and jsonb_array_length(choices)=4),
    answer text not null check (answer in ('A','B','C','D')),
    lesson text not null check (lesson ~ '^[a-z]+(-[a-z]+)*$'),
    primary key (paper_id,module,number),
    foreign key (paper_id,module,passage_id) references public.est_mock_passages on delete cascade
);
create table public.est_mock_attempts (
    id uuid primary key default gen_random_uuid(),
    student_id uuid not null references auth.users(id) on delete cascade,
    issued_by uuid references auth.users(id) on delete set null,
    paper_id text not null references public.est_mock_papers(id),
    started_at timestamptz not null,
    module_started_at timestamptz,
    completed_at timestamptz,
    module smallint not null default 1 check (module between 1 and 3),
    phase text not null check (phase in ('running','paused','between','submitted')),
    remaining_ms integer not null default 1800000 check (remaining_ms between 0 and 1800000),
    spent_ms integer not null default 0 check (spent_ms between 0 and 5400000),
    answers jsonb not null default '{}',
    revision integer not null default 0,
    check ((phase='running')=(module_started_at is not null)),
    check ((phase='submitted')=(completed_at is not null))
);
create unique index est_mock_attempt_open on public.est_mock_attempts(student_id,paper_id) where phase<>'submitted';
create index est_mock_attempt_owner on public.est_mock_attempts(issued_by,started_at desc);
create table public.est_practice_completions (
    event_id uuid not null,
    student_id uuid not null references auth.users(id) on delete cascade,
    issued_by uuid not null references auth.users(id) on delete cascade,
    activity_id text not null check (activity_id ~ '^(lesson:[a-z]+(-[a-z]+)*|quiz:(u[2-5][qt]|course))$'),
    finished_at timestamptz not null,
    estimated_active_seconds integer not null check (estimated_active_seconds between 0 and 7200),
    primary key (student_id,event_id)
);
create index est_practice_completion_owner on public.est_practice_completions(issued_by,finished_at desc);

alter table public.est_mock_config enable row level security;
alter table public.est_mock_papers enable row level security;
alter table public.est_mock_passages enable row level security;
alter table public.est_mock_items enable row level security;
alter table public.est_mock_attempts enable row level security;
alter table public.est_practice_completions enable row level security;
revoke all on public.est_mock_config,public.est_mock_papers,public.est_mock_passages,public.est_mock_items,public.est_mock_attempts,public.est_practice_completions from public,anon,authenticated;

create function public.est_mock_access() returns boolean language sql stable security definer set search_path='' as $$
  select auth.uid() is not null and coalesce((select enabled from public.est_mock_config),false)
    and coalesce(public.has_course_access('est'),false)
$$;

-- Accepts only an active code actually redeemed by this student. Existing grants with
-- a missing creator/redeemer are not automatically attributed to the teacher.
create function public.est_mock_code_issuer() returns uuid language sql stable security definer set search_path='' as $$
  select c.created_by from public.course_access a join public.access_codes c on c.id=a.code_id
  where a.course='est' and a.user_id=auth.uid() and a.revoked_at is null
    and (a.expires_at is null or a.expires_at>statement_timestamp())
    and c.redeemed_by=auth.uid() and c.revoked_at is null
$$;

create function public.est_mock_catalog() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
  if not public.est_mock_access() then return null; end if;
  return coalesce((select jsonb_agg(jsonb_build_object(
     'id',p.id, 'label',p.label, 'paperLink',p.paper_link,
     'inProgress',(select a.id from public.est_mock_attempts a where a.student_id=auth.uid() and a.paper_id=p.id and a.phase<>'submitted'),
     'lastResult',(select a.id from public.est_mock_attempts a where a.student_id=auth.uid() and a.paper_id=p.id and a.phase='submitted' order by a.completed_at desc limit 1)
  ) order by case split_part(p.id,'-',2) when 'jan' then 1 when 'mar' then 2 else 3 end, p.id)
  from public.est_mock_papers p where p.ready), '[]'::jsonb);
end $$;

create function public.est_mock_available() returns boolean language sql stable security definer set search_path='' as $$
  select coalesce((select enabled from public.est_mock_config),false) and exists(select 1 from public.est_mock_papers where ready)
$$;

create function public.est_teacher_available() returns boolean language sql stable security definer set search_path='' as $$
  select auth.uid() is not null and coalesce((select teacher_activity_enabled and activity_owner=auth.uid() from public.est_mock_config),false)
$$;

create function public.est_practice_available() returns boolean language sql stable security definer set search_path='' as $$
  select public.est_mock_access() and coalesce((select teacher_activity_enabled and activity_owner=public.est_mock_code_issuer() from public.est_mock_config),false)
$$;

-- Separately labelled self-check for learners doing the physical paper; never part of a timed view.
create function public.est_mock_print_key(p_paper text) returns text language plpgsql stable security definer set search_path='' as $$
begin
  if not public.est_mock_access() then return null; end if;
  return (select key_link from public.est_mock_papers where id=p_paper and ready);
end $$;

-- Internal helper. Never grant clients access to this function.
create function public.est_mock_view(a public.est_mock_attempts, t timestamptz) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare
  ms integer := case when a.phase='running' then least(a.remaining_ms,greatest(0,floor(extract(epoch from (t-a.module_started_at))*1000)))::integer else 0 end;
  data jsonb;
begin
  data := jsonb_build_object('id',a.id,'paper',a.paper_id,'label',(select label from public.est_mock_papers where id=a.paper_id),
    'phase',a.phase,'module',a.module,'remainingMs',a.remaining_ms-ms,'testMs',a.spent_ms+ms,
    'totalMs',greatest(0,floor(extract(epoch from (coalesce(a.completed_at,t)-a.started_at))*1000)), 'revision',a.revision);
  if a.phase='running' then
    data := data || jsonb_build_object(
      'items',(select jsonb_agg(jsonb_build_object('n',q.number,'passageId',q.passage_id,'stem',q.stem,'choices',q.choices) order by q.number) from public.est_mock_items q where q.paper_id=a.paper_id and q.module=a.module),
      'passages',(select jsonb_object_agg(p.passage_id,jsonb_build_object('title',p.title,'paragraphs',p.paragraphs,'figure',p.figure)) from public.est_mock_passages p where p.paper_id=a.paper_id and p.module=a.module),
      'answers',coalesce((select jsonb_object_agg(q.number,a.answers->(a.module::text||':'||q.number::text)) from public.est_mock_items q where q.paper_id=a.paper_id and q.module=a.module and a.answers ? (a.module::text||':'||q.number::text)),'{}'::jsonb));
  elsif a.phase='submitted' then
    data := data || jsonb_build_object(
      'keyLink',(select key_link from public.est_mock_papers where id=a.paper_id),
      'sections',(select jsonb_agg(to_jsonb(s) order by s.module) from (
            select q.module,count(*) as total,count(*) filter(where q.answer=a.answers->>(q.module::text||':'||q.number::text)) as correct,
              count(*) filter(where not (a.answers ? (q.module::text||':'||q.number::text))) as blank
            from public.est_mock_items q where q.paper_id=a.paper_id group by q.module) s),
      'skills',(select jsonb_agg(to_jsonb(s) order by s.lesson) from (
            select q.lesson,count(*) as total,count(*) filter(where q.answer=a.answers->>(q.module::text||':'||q.number::text)) as correct
            from public.est_mock_items q where q.paper_id=a.paper_id group by q.lesson) s));
  end if;
  return data;
end $$;

create function public.est_mock_step(p_attempt uuid,p_action text default 'read',p_revision integer default null,p_answers jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare a public.est_mock_attempts; t timestamptz; spent integer; row record; payload jsonb; expired boolean := false; changed boolean := false;
begin
  if not public.est_mock_access() then raise exception 'est_access_required'; end if;
  if p_action is null or p_action not in ('read','save','pause','resume','finish','next') then raise exception 'invalid_mock_action'; end if;
  select * into a from public.est_mock_attempts where id=p_attempt and student_id=auth.uid() for update;
  if not found then raise exception 'mock_attempt_not_found'; end if;
  t := clock_timestamp();
  if a.phase='running' and t>=a.module_started_at+a.remaining_ms*interval '1 millisecond' then
    expired:=true;
    a.spent_ms := a.spent_ms+a.remaining_ms;
    if a.module=3 then a.completed_at:=a.module_started_at+a.remaining_ms*interval '1 millisecond'; a.phase:='submitted';
    else a.phase:='between'; end if;
    a.remaining_ms:=0; a.module_started_at:=null;
    changed:=true;
  elsif p_action<>'read' then
    if p_revision is distinct from a.revision then return public.est_mock_view(a,t)||'{"conflict":true}'::jsonb; end if;
    if p_action in ('save','finish','pause') and a.phase='running' then
      if p_answers is null or jsonb_typeof(p_answers)<>'object' then raise exception 'invalid_mock_answers'; end if;
      for row in select key,value from jsonb_each(p_answers) loop
        if row.key !~ '^[1-9][0-9]?$' or not exists(select 1 from public.est_mock_items q where q.paper_id=a.paper_id and q.module=a.module and q.number::text=row.key)
          or row.value not in ('null'::jsonb,'"A"'::jsonb,'"B"'::jsonb,'"C"'::jsonb,'"D"'::jsonb)
          then raise exception 'invalid_mock_answer'; end if;
        if row.value='null'::jsonb then a.answers:=a.answers-(a.module::text||':'||row.key);
        else a.answers:=a.answers||jsonb_build_object(a.module::text||':'||row.key,row.value); end if;
      end loop;
      changed:=true;
      if p_action<>'save' then
        spent:=greatest(0,least(a.remaining_ms,floor(extract(epoch from (t-a.module_started_at))*1000)))::integer;
        a.spent_ms:=a.spent_ms+spent; a.remaining_ms:=a.remaining_ms-spent; a.module_started_at:=null;
        if p_action='pause' then a.phase:='paused';
        elsif a.module=3 then a.completed_at:=t; a.phase:='submitted';
        else a.phase:='between'; end if;
      end if;
    elsif p_action='resume' and a.phase='paused' then a.phase:='running'; a.module_started_at:=t; changed:=true;
    elsif p_action='next' and a.phase='between' then a.module:=a.module+1; a.remaining_ms:=1800000; a.module_started_at:=t; a.phase:='running'; changed:=true;
    end if;
  end if;
  if changed then
    a.revision:=a.revision+1;
    update public.est_mock_attempts set phase=a.phase,module=a.module,remaining_ms=a.remaining_ms,spent_ms=a.spent_ms,answers=a.answers,
      module_started_at=a.module_started_at,completed_at=a.completed_at,revision=a.revision where id=a.id;
  end if;
  payload := public.est_mock_view(a,t);
  if p_action='save' and a.phase='running' then payload:=payload-'items'-'passages'; end if;
  if expired then payload:=payload||'{"deadline":true}'::jsonb; end if;
  return payload;
end $$;

create function public.est_mock_start(p_paper text) returns jsonb language plpgsql security definer set search_path='' as $$
declare a public.est_mock_attempts;
begin
  if not public.est_mock_access() then raise exception 'est_access_required'; end if;
  if not exists(select 1 from public.est_mock_papers where id=p_paper and ready)
     or 3<>(select count(*) from (select module from public.est_mock_items where paper_id=p_paper group by module having count(*)=(case when module=1 then 35 else 25 end)) s)
    then raise exception 'mock_not_ready'; end if;
  -- Uniqueness makes concurrent clicks idempotent while the attempt is open.
  insert into public.est_mock_attempts(student_id,issued_by,paper_id,started_at,module_started_at,phase)
  values (auth.uid(),case when public.est_practice_available() then public.est_mock_code_issuer() end,p_paper,clock_timestamp(),clock_timestamp(),'running')
  on conflict (student_id,paper_id) where phase<>'submitted' do nothing returning * into a;
  if not found then select * into a from public.est_mock_attempts where student_id=auth.uid() and paper_id=p_paper and phase<>'submitted'; end if;
  return public.est_mock_step(a.id);
end $$;

create function public.est_record_practice_completion(p_event uuid,p_activity text,p_seconds integer) returns boolean
language plpgsql security definer set search_path='' as $$
declare issuer uuid := public.est_mock_code_issuer();
begin
  if not public.est_mock_access() or issuer is null or not coalesce((select teacher_activity_enabled and activity_owner=issuer from public.est_mock_config),false) then return false; end if;
  if p_event is null or p_activity is null or p_activity !~ '^(lesson:[a-z]+(-[a-z]+)*|quiz:(u[2-5][qt]|course))$' or p_seconds is null or p_seconds not between 0 and 7200 then return false; end if;
  insert into public.est_practice_completions(event_id,student_id,issued_by,activity_id,finished_at,estimated_active_seconds)
  values(p_event,auth.uid(),issuer,p_activity,clock_timestamp(),p_seconds) on conflict do nothing;
  return true;
end $$;

create function public.est_teacher_activity() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare viewer uuid:=auth.uid();
begin
  if viewer is null or not coalesce((select teacher_activity_enabled and activity_owner=viewer from public.est_mock_config),false) then return null; end if;
  return (
    select coalesce(jsonb_agg(to_jsonb(s) order by s.event_at desc),'[]'::jsonb) from (
      select * from (
        select coalesce(nullif(p.full_name,''),'Unnamed student') as student_name, q.label as activity,
          a.started_at as event_at, a.completed_at, case when a.phase='running' and statement_timestamp()>=a.module_started_at+a.remaining_ms*interval '1 millisecond' then 'time expired' else a.phase end as status,
          (a.spent_ms + case when a.phase='running' then least(a.remaining_ms,greatest(0,floor(extract(epoch from (statement_timestamp()-a.module_started_at))*1000)))::int else 0 end) / 1000 as active_seconds,
          greatest(0,floor(extract(epoch from (coalesce(a.completed_at,statement_timestamp())-a.started_at))))::integer as total_seconds, 'mock'::text as kind
        from public.est_mock_attempts a join public.est_mock_papers q on q.id=a.paper_id left join public.profiles p on p.id=a.student_id
        where a.issued_by=viewer
        union all
        select coalesce(nullif(p.full_name,''),'Unnamed student'), e.activity_id,e.finished_at,e.finished_at,'completed',e.estimated_active_seconds,null::integer,'practice'
        from public.est_practice_completions e left join public.profiles p on p.id=e.student_id where e.issued_by=viewer
      ) q order by event_at desc limit 200
    ) s);
end $$;

-- Read just enough to show the account owner's notice and deletion controls, even
-- after an EST code expires. Nothing about another user is returned.
create function public.est_my_data_notice() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare me uuid:=auth.uid();
begin
  if me is null then return null; end if;
  return (select jsonb_build_object('retentionMonths',c.retention_months,
     'hasRecords',exists(select 1 from public.est_mock_attempts a where a.student_id=me)
                or exists(select 1 from public.est_practice_completions e where e.student_id=me),
     'enabled',c.enabled,'trackedPractice',public.est_practice_available())
    from public.est_mock_config c);
end $$;

-- Students remove only their own EST attempt/practice rows, not their access code,
-- account, or lesson progress. This remains callable after access is revoked.
create function public.est_delete_my_activity() returns jsonb language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); attempts integer; practice integer;
begin
  if me is null then raise exception 'sign_in_required'; end if;
  delete from public.est_mock_attempts where student_id=me;
  get diagnostics attempts=row_count;
  delete from public.est_practice_completions where student_id=me;
  get diagnostics practice=row_count;
  return jsonb_build_object('attempts',attempts,'practice',practice);
end $$;

-- Run as the database owner from the reviewed retention job. Not a client RPC.
-- The production job is registered and verified separately before any collection.
create function public.est_purge_expired_activity() returns jsonb language plpgsql security definer set search_path='' as $$
declare cutoff timestamptz; attempts integer; practice integer;
begin
  select statement_timestamp()-make_interval(months=>c.retention_months::int) into cutoff from public.est_mock_config c;
  if cutoff is null then raise exception 'retention_not_configured'; end if;
  delete from public.est_mock_attempts where started_at<cutoff;
  get diagnostics attempts=row_count;
  delete from public.est_practice_completions where finished_at<cutoff;
  get diagnostics practice=row_count;
  return jsonb_build_object('attempts',attempts,'practice',practice);
end $$;
create index est_mock_retention on public.est_mock_attempts(started_at);
create index est_practice_retention on public.est_practice_completions(finished_at);
revoke all on function public.est_purge_expired_activity(),public.est_my_data_notice(),public.est_delete_my_activity() from public,anon,authenticated;
grant execute on function public.est_my_data_notice(),public.est_delete_my_activity() to authenticated;

revoke all on function public.est_mock_access(),public.est_mock_code_issuer(),public.est_mock_catalog(),public.est_mock_available(),public.est_teacher_available(),public.est_practice_available(),public.est_mock_print_key(text),public.est_mock_view(public.est_mock_attempts,timestamptz),public.est_mock_start(text),public.est_mock_step(uuid,text,integer,jsonb),public.est_record_practice_completion(uuid,text,integer),public.est_teacher_activity() from public,anon,authenticated;
grant execute on function public.est_mock_available() to anon,authenticated;
grant execute on function public.est_mock_catalog(),public.est_teacher_available(),public.est_practice_available(),public.est_mock_print_key(text),public.est_mock_start(text),public.est_mock_step(uuid,text,integer,jsonb),public.est_record_practice_completion(uuid,text,integer),public.est_teacher_activity() to authenticated;
commit;
