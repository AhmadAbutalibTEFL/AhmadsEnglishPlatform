import {PGlite} from '@electric-sql/pglite';
import puppeteer from 'puppeteer-core';
import {readFile,mkdir} from 'node:fs/promises';
import {createServer} from 'node:http';
import {fileURLToPath} from 'node:url';
import {resolve,dirname,extname,join} from 'node:path';
import assert from 'node:assert/strict';

// End-to-end only in an in-memory database. No network request can reach PassMyEnglish or Supabase.
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const out=process.env.EST_MOCK_SHOTS||'/tmp/est-mock-pilot';await mkdir(out,{recursive:true});
const db=new PGlite();
const id=i=>`00000000-0000-4000-8000-${String(i).padStart(12,'0')}`;
const owner=id(1), otherTeacher=id(2), student=id(3), otherStudent=id(4), noCode=id(5);
const pId='2026-jan-v1', code1=id(11), code2=id(12);
await db.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('app.test_uid',true),'')::uuid$$;
create table public.access_codes(id uuid primary key,created_by uuid,redeemed_by uuid,revoked_at timestamptz);
create table public.course_access(user_id uuid,course text,code_id uuid,revoked_at timestamptz,expires_at timestamptz);
create table public.profiles(id uuid primary key,full_name text);
create function public.has_course_access(crs text) returns boolean language sql stable as $$select exists(select 1 from public.course_access where course=crs and user_id=auth.uid() and revoked_at is null and (expires_at is null or expires_at>now()))$$;`);
await db.exec(await readFile(join(root,'supabase/002_est_mocks.sql'),'utf8'));
await db.query('insert into auth.users select unnest($1::uuid[])',[[owner,otherTeacher,student,otherStudent,noCode]]);
await db.query('insert into public.profiles values($1,$2),($3,$4)',[student,'Synthetic student Alpha',otherStudent,'Synthetic student Beta']);
await db.query('insert into public.access_codes values($1,$2,$3,null),($4,$5,$6,null)',[code1,owner,student,code2,otherTeacher,otherStudent]);
await db.query("insert into public.course_access values($1,'est',$2,null,null),($3,'est',$4,null,null)",[student,code1,otherStudent,code2]);
const realPack=process.env.EST_PRIVATE_IMPORT;
if(realPack){await db.exec(await readFile(realPack,'utf8'));}
else {
    await db.query(`insert into public.est_mock_papers values($1,'Fixture January','https://drive.google.com/file/d/SYNTHETIC_PAPER/view','https://drive.google.com/file/d/SYNTHETIC_KEY/view',false)`,[pId]);
    await db.query(`insert into public.est_mock_passages select $1,m,1,'Synthetic source','["The library grew as more people visited."]',null from generate_series(1,3) m`,[pId]);
    await db.query(`insert into public.est_mock_items select $1,m,1,n,'Which detail best supports the idea?','["Choice A","Choice B","Choice C","Choice D"]','A','inferences' from generate_series(1,3) m cross join lateral generate_series(1,case when m=1 then 35 else 25 end) n`,[pId]);
}
const linkHost='http://127.0.0.1';let tasks=Promise.resolve();
const routes={
est_mock_available:'select public.est_mock_available() as data',est_teacher_available:'select public.est_teacher_available() as data',est_mock_catalog:'select public.est_mock_catalog() as data',est_mock_print_key:'select public.est_mock_print_key($1) as data',est_mock_start:'select public.est_mock_start($1) as data',est_mock_step:'select public.est_mock_step($1,$2,$3,$4) as data',has_course_access:'select public.has_course_access($1) as data',est_my_data_notice:'select public.est_my_data_notice() as data',est_teacher_activity:'select public.est_teacher_activity() as data',est_delete_my_activity:'select public.est_delete_my_activity() as data',est_record_practice_completion:'select public.est_record_practice_completion($1,$2,$3) as data'};
const args=(name,p)=>name==='est_record_practice_completion'?[p.p_event,p.p_activity,p.p_seconds]:name==='est_mock_step'?[p.p_attempt,p.p_action||'read',p.p_revision??null,JSON.stringify(p.p_answers||{})]:name==='est_mock_start'||name==='est_mock_print_key'?[p.p_paper]:name==='has_course_access'?[p.p_course]:[];
function rpc(uid,name,p){
    const deliver=async()=>{
        if(!Object.hasOwn(routes,name))return {data:null};
        try{
            return await db.transaction(async t=>{
                await t.query("select set_config('app.test_uid',$1,true)",[uid||'']);
                await t.exec(uid?'set local role authenticated':'set local role anon');
                return (await t.query(routes[name],args(name,p))).rows[0];
            });
        }catch(e){return {error:{message:e.message}};}
    };
    const next=tasks.then(deliver);tasks=next.then(()=>{});return next;
}
const server=createServer(async(req,res)=>{
    try {
        const p=resolve(root,'.'+new URL(req.url,linkHost).pathname);
        if(!p.startsWith(root+'/'))throw Error('path');
        const type={'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.png':'image/png'}[extname(p)]||'application/octet-stream';
        res.setHeader('Content-Type',type);res.end(await readFile(p));
    } catch(e){res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=linkHost+':'+server.address().port;
const browser=await puppeteer.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
async function pageFor(uid,width=375,height=812){
    const context=await browser.createBrowserContext(),page=await context.newPage();
    await page.setViewport({width,height});await page.setRequestInterception(true);
    page.on('request',r=>r.url().startsWith(origin+'/')?r.continue():r.abort());
    await page.exposeFunction('pilotQuery',(name,p)=>rpc(uid,name,p));
    await page.evaluateOnNewDocument(id=>{
        window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:id?{user:{id}}:null}}),onAuthStateChange:()=>{}},rpc:(name,p={})=>window.pilotQuery(name,p)})};
    },uid);
    return {context,page};
}
const wait=(p,t)=>p.waitForFunction(s=>!document.getElementById('site-splash')&&document.querySelector('#est-path-body')?.innerText.toLowerCase().includes(s.toLowerCase()),{timeout:8000},t);
const page=(p,s)=>{const u=origin+'/index.html#/est/path/'+s;return p.url()===u?p.reload():p.goto(u);};
try {
    // The separately scoped fixture starts with the same default-off settings as production code.
    const S=await pageFor(student);await page(S.page,'mocks');await wait(S.page,'check access');
    assert(!await S.page.$('.em-papers'));assert.equal((await rpc(student,'est_mock_start',{p_paper:pId})).error.message,'est_access_required');
    // Enable only in this disposable local test, never in production.
    await db.query('update public.est_mock_config set enabled=true,teacher_activity_enabled=true,retention_job_ready=true,activity_owner=$1',[owner]);
    await db.exec('update public.est_mock_papers set ready=true');
    const B=await pageFor(otherStudent,1280,900);await page(B.page,'mocks');await wait(B.page,'Print original paper');await B.page.click('#em-start-'+pId);await wait(B.page,'What is recorded');await B.page.click('#em-begin');await wait(B.page,'Module 1: Writing');
    await page(S.page,'lesson/central/4');await wait(S.page,'What is recorded');
    assert(!(await S.page.$('#ep-check')));assert.equal((await db.query('select count(*)::int as n from public.est_practice_completions')).rows[0].n,0);
    await S.page.waitForFunction(()=>{const el=document.querySelector('.em-notice');return !!el&&[el,...(function*(n){for(let p=n.parentElement;p;p=p.parentElement)yield p;})(el)].every(x=>+getComputedStyle(x).opacity>0.98);});
    await S.page.screenshot({path:join(out,'pilot-practice-notice.png')});
    await S.page.click('#em-practice-start');await S.page.waitForSelector('#ep-check');
    for(let i=0;i<5 && await S.page.$('#ep-skip');i++){
        await S.page.click('#ep-skip');await S.page.click('#ep-nextq');
    }
    await S.page.waitForSelector('#ep-again');
    await tasks;
    assert.equal((await db.query('select count(*)::int as n from public.est_practice_completions')).rows[0].n,1);
    await page(S.page,'mocks');await wait(S.page,'Print original paper');await S.page.click('#em-start-'+pId);await wait(S.page,'Records are kept for 6 months');await wait(S.page,'teacher who gave you your code');await S.page.$('.em-notice').then(e=>e.screenshot({path:join(out,'pilot-notice.png')}));
    await S.page.click('#em-begin');await wait(S.page,'Module 1: Writing');
    assert(!(await S.page.$('.em a[href*="drive.google"]')));
    await S.page.click('input[value="A"]');await wait(S.page,'Saved to your account');await S.page.click('#em-pause');await wait(S.page,'Mock paused');
    await S.page.reload();await wait(S.page,'Resume timed mock');await S.page.click('#em-start-'+pId);await wait(S.page,'Mock paused');await S.page.click('#em-forward');await wait(S.page,'Module 1: Writing');assert(await S.page.$eval('input[value="A"]',e=>e.checked));
    for(const m of [1,2,3]){
        await S.page.click('#em-review');await wait(S.page,`Finish Module ${m}?`);await S.page.click('#em-confirm');
        if(m<3){await wait(S.page,`Module ${m} finished`);await S.page.click('#em-forward');await wait(S.page,`Module ${m+1}:`);}
    }
    await wait(S.page,'Your mock results');await wait(S.page,'Open original answer key');
    const T=await pageFor(owner,1280,900);await page(T.page,'mock-activity');await wait(T.page,'Synthetic student Alpha');assert(!(await T.page.$eval('#est-path-body',n=>n.innerText.includes('Synthetic student Beta'))));
    const N=await pageFor(noCode);await page(N.page,'mocks');await wait(N.page,'check access');assert(!await N.page.$('.em-papers'));
    await page(S.page,'mock-privacy');await wait(S.page,'My EST mock and activity data');await S.page.click('#em-delete');await wait(S.page,'cannot be recovered');await S.page.screenshot({path:join(out,'pilot-delete.png')});await S.page.click('#em-delete-confirm');await wait(S.page,'records were deleted');
    await T.page.reload();await wait(T.page,'No activity yet');
    assert.equal((await db.query('select count(*)::int as n from public.est_mock_attempts where student_id=$1',[otherStudent])).rows[0].n,1);
    await db.exec('update public.est_mock_config set teacher_activity_enabled=false,enabled=false,retention_job_ready=false');
    assert.deepEqual(await rpc(student,'est_mock_catalog',{}),{data:null});
    console.log('Integrated local pilot passed: default off, two test students, per-role UI/DB, notice, pause and resume across reload, submit and key, own deletion, teacher lift and rollback. No production traffic.');
} finally {await browser.close();await new Promise(r=>server.close(r));await db.close();}
