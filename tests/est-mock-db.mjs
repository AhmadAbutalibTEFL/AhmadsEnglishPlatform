import { PGlite } from '@electric-sql/pglite';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const db=new PGlite();
const sql=await readFile(new URL('../supabase/002_est_mocks.sql',import.meta.url),'utf8');
await db.exec(`
create role anon;
create role authenticated;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('app.test_uid',true),'')::uuid$$;
create table public.access_codes(id uuid primary key,created_by uuid,redeemed_by uuid,revoked_at timestamptz);
create table public.course_access(user_id uuid,course text,code_id uuid,revoked_at timestamptz,expires_at timestamptz);
create table public.profiles(id uuid primary key,full_name text);
create function public.has_course_access(crs text) returns boolean language sql stable as $$select exists(select 1 from public.course_access where course=crs and user_id=auth.uid() and revoked_at is null and (expires_at is null or expires_at>now()))$$;
`);
await db.exec(sql);
await db.exec(await readFile(new URL('../supabase/003_est_mock_pilot_gate.sql',import.meta.url),'utf8'));
await assert.rejects(db.exec('update public.est_mock_config set enabled=true'),/violates check constraint/);
const A='00000000-0000-4000-8000-000000000001',B='00000000-0000-4000-8000-000000000002',T='00000000-0000-4000-8000-000000000003',U='00000000-0000-4000-8000-000000000004',X='00000000-0000-4000-8000-000000000005',E='00000000-0000-4000-8000-000000000006';
const C1='00000000-0000-4000-8000-000000000011',C2='00000000-0000-4000-8000-000000000012';
if (process.env.EST_PRIVATE_IMPORT) {
    await db.exec(await readFile(process.env.EST_PRIVATE_IMPORT,'utf8'));
    const counts=(await db.query('select paper_id,module,count(*)::int as n from public.est_mock_items group by 1,2 order by 1,2')).rows;
    assert.equal(counts.length,9);
    for (const row of counts) assert.equal(row.n,row.module===1?35:25);
    await db.query('insert into auth.users values ($1)',[A]);
    await db.query("insert into public.course_access values ($1,'est',null,null,null)",[A]);
    await db.exec('update public.est_mock_config set enabled=true,retention_job_ready=true;update public.est_mock_papers set ready=true;');
    for (const {paper_id:p} of counts.filter(x=>x.module===1)) {
        const data=(await db.query('select module,number,answer from public.est_mock_items where paper_id=$1',[p])).rows;
        await db.query("select set_config('app.test_uid',$1,false)",[A]);await db.exec('set role authenticated');
        let a=(await db.query('select public.est_mock_start($1) as r',[p])).rows[0].r;
        for(let mod=1;mod<=3;mod++){
            assert.equal(a.items.length,mod===1?35:25);assert(a.items.every(q=>q.choices.length===4&&a.passages[q.passageId]));assert(a.items.every(q=>!Object.hasOwn(q,'answer')));
            const answers=Object.fromEntries(data.filter(q=>q.module===mod).map(q=>[q.number,q.answer]));
            a=(await db.query("select public.est_mock_step($1,'finish',$2,$3) as r",[a.id,a.revision,JSON.stringify(answers)])).rows[0].r;
            if(mod<3)a=(await db.query("select public.est_mock_step($1,'next',$2) as r",[a.id,a.revision])).rows[0].r;
        }
        assert.equal(a.phase,'submitted');assert.equal(a.sections.reduce((t,s)=>t+s.correct,0),85);assert.equal(a.skills.reduce((t,s)=>t+s.total,0),85);
        await db.exec('reset role');
    }
    assert.equal((await db.query('select count(*)::int as n from public.est_mock_passages where figure is not null')).rows[0].n,2);
    await db.exec('delete from public.est_mock_attempts;delete from public.est_mock_papers;delete from public.course_access;delete from auth.users;update public.est_mock_config set enabled=false;');
    console.log('Three private data packs loaded in the local fixture: 255 items, correct asset linkage and scores of 85/85 for each official key. No live access.');
}

const paper='2026-jan-v1', link='https://drive.google.com/file/d/THIS_IS_A_SYNTHETIC_ID/view';
await db.query('insert into auth.users select unnest($1::uuid[])',[ [A,B,T,U,X,E] ]);
await db.query('insert into public.profiles values ($1,$2),($3,$4)',[A,'Student Alpha',B,'Student Beta']);
await db.query('insert into public.access_codes values ($1,$2,$3,null),($4,$5,$6,null)',[C1,T,A,C2,U,B]);
await db.query(`insert into public.course_access values ($1,'est',$2,null,null),($3,'est',$4,null,null),($5,'est',null,null,now()-interval '1 hour')`,[A,C1,B,C2,E]);
await db.query('insert into public.est_mock_papers values ($1,$2,$3,$3,true)',[paper,'Synthetic January paper',link]);
await db.query(`insert into public.est_mock_passages select $1,m,1,'Synthetic passage','["Synthetic text only"]',null from generate_series(1,3) m`,[paper]);
await db.query(`insert into public.est_mock_items select $1,m,1,n,'Synthetic question','["Good choice","Choice B","Choice C","Choice D"]','A',case when n%2=1 then 'inferences' else 'diction' end from generate_series(1,3) m cross join lateral generate_series(1,case when m=1 then 35 else 25 end) n`,[paper]);
async function ctx(id, role='authenticated') { assert(['authenticated','anon'].includes(role)); await db.exec('reset role');await db.query("select set_config('app.test_uid',$1,false)",[id]);await db.exec(`set role ${role}`); }
async function value(s,p=[]) { return (await db.query(s,p)).rows[0]?.r; }
async function step(a, action='read', answers={}){return value('select public.est_mock_step($1,$2,$3,$4) as r',[a.id,action,a.revision,JSON.stringify(answers)]);}
async function owner(){await db.exec('reset role');}
await ctx(A);assert.equal(await value('select public.est_mock_catalog() as r'),null);
await assert.rejects(value('select public.est_mock_start($1) as r',[paper]),/est_access_required/);
await owner();await db.query('update public.est_mock_config set enabled=true,activity_owner=$1,retention_job_ready=true',[T]);
await ctx('', 'anon');await assert.rejects(value('select public.est_mock_catalog() as r'),/permission denied/);
for(const uid of [X,E]){await ctx(uid);assert.equal(await value('select public.est_mock_catalog() as r'),null);assert.equal(await value('select public.est_mock_print_key($1) as r',[paper]),null);}
await owner();await db.query("update public.est_mock_config set pilot_student=$1,pilot_until=now()+interval '15 minutes'",[A]);
await ctx('', 'anon');assert.equal(await value('select public.est_mock_available() as r'),false);
await ctx(B);assert.equal(await value('select public.est_mock_available() as r'),false);assert.equal(await value('select public.est_mock_catalog() as r'),null);
await ctx(A);assert.equal(await value('select public.est_mock_available() as r'),true);
await owner();await db.exec("update public.est_mock_config set pilot_until=now()-interval '1 second'");
await ctx(A);assert.equal(await value('select public.est_mock_available() as r'),false);assert.equal(await value('select public.est_mock_catalog() as r'),null);
await owner();await db.exec('update public.est_mock_config set pilot_until=null,pilot_student=null');
await ctx(A);assert.equal((await value('select public.est_mock_catalog() as r'))[0].paperLink,link);
assert.equal(await value('select public.est_mock_print_key($1) as r',[paper]),link);
let a=await value('select public.est_mock_start($1) as r',[paper]);
assert.equal(a.items.length,35);assert.equal(a.keyLink,undefined);assert.deepEqual(Object.keys(a.items[0]).sort(),['choices','n','passageId','stem']);
assert.equal((await value('select public.est_mock_start($1) as r',[paper])).id,a.id);
await assert.rejects(value('select count(*) as r from public.est_mock_items'),/permission denied/);
await assert.rejects(step(a,'save',{36:'A'}),/invalid_mock_answer/);
const original=a;a=await step(a,'save',{1:'A',2:'C'});assert.equal(a.answers[1],'A');assert.equal((await step(original,'save',{3:'B'})).conflict,true);
a=await step(a,'pause');assert.equal(a.phase,'paused');assert.equal(a.items,undefined);
await new Promise(r=>setTimeout(r,70));const still=await step(a);assert.equal(still.remainingMs,a.remainingMs);assert(still.totalMs>=a.totalMs+60);
a=await step(still,'resume');assert.equal(a.phase,'running');assert.equal(a.answers[2],'C');
await ctx(B);await assert.rejects(step(a),/mock_attempt_not_found/);const b=await value('select public.est_mock_start($1) as r',[paper]);assert.notEqual(b.id,a.id);
await ctx(A);a=await step(a,'finish');assert.equal(a.phase,'between');a=await step(a,'next');assert.equal(a.module,2);assert.equal(a.items.length,25);
await owner();await db.query("update public.est_mock_attempts set started_at=clock_timestamp()-interval '31 minutes',module_started_at=clock_timestamp()-interval '31 minutes' where id=$1",[a.id]);
await ctx(A);a=await step(a,'save',{1:'A'});assert.equal(a.phase,'between');a=await step(a,'next');assert.equal(a.module,3);a=await step(a,'finish',{1:'A'});assert.equal(a.phase,'submitted');
assert.deepEqual(a.sections.map(s=>[s.correct,s.total,s.blank]),[[1,35,33],[0,25,25],[1,25,24]]);assert.equal(a.keyLink,link);assert(a.totalMs>=a.testMs);
assert.deepEqual((await step(a,'finish',{2:'A'})).sections,a.sections);
assert.equal(await value('select public.est_record_practice_completion($1,$2,$3) as r',[C1,'lesson:inferences',42]),false);
await owner();await db.exec('update public.est_mock_config set teacher_activity_enabled=true');
await ctx(A);const tracked=await value('select public.est_mock_start($1) as r',[paper]);assert(tracked.id);assert.equal(await value('select public.est_record_practice_completion($1,$2,$3) as r',[C1,'lesson:inferences',42]),true);
assert.equal(await value('select public.est_record_practice_completion($1,$2,$3) as r',[C1,'lesson:inferences',42]),true);
assert.equal(await value('select public.est_teacher_activity() as r'),null);
await ctx(B);assert.equal(await value('select public.est_record_practice_completion($1,$2,$3) as r',[C2,'lesson:inferences',42]),false);
await ctx(T);const activity=await value('select public.est_teacher_activity() as r');assert.equal(activity.length,2);assert(activity.every(r=>r.student_name==='Student Alpha'));assert(activity.every(r=>!('answers' in r)&&!('email' in r)));
await ctx(U);assert.equal(await value('select public.est_teacher_activity() as r'),null);
await owner();await db.query('update public.course_access set revoked_at=now() where user_id=$1',[A]);await ctx(A);await assert.rejects(step(a),/est_access_required/);
assert.equal((await value('select public.est_my_data_notice() as r')).hasRecords,true);
await assert.rejects(value('select public.est_purge_expired_activity() as r'),/permission denied/);
const removed=await value('select public.est_delete_my_activity() as r');assert.deepEqual(removed,{attempts:2,practice:1});
await ctx(T);assert.deepEqual(await value('select public.est_teacher_activity() as r'),[]);
await owner();await db.query("update public.est_mock_attempts set started_at=now()-interval '7 months' where id=$1",[b.id]);
await db.query("insert into public.est_practice_completions values ($1,$2,$3,'lesson:inferences',now()-interval '7 months',42),($4,$2,$3,'lesson:inferences',now()-interval '5 months',42)",[C1,B,U,C2]);
assert.deepEqual(await value('select public.est_purge_expired_activity() as r'),{attempts:1,practice:1});
assert.equal(await value('select count(*)::int as r from public.est_practice_completions'),1);
await db.close();console.log('Mock database fixture passed: launch flags, signed-out/no-code/expiry/revocation, no key leak, own attempts, stale saves, pause timer, timeout, scoring and issuer-isolated activity.');
