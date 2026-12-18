import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,dirname,extname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';

const repo=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'};
const server=createServer(async(req,res)=>{try{const p=resolve(repo,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(repo+'/'))throw Error('path');res.setHeader('Content-Type',mime[extname(p)]||'application/octet-stream');res.end(await readFile(p));}catch(_){res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await puppeteer.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
const base=`http://127.0.0.1:${server.address().port}/index.html`;
const dir=process.env.EST_MOCK_SHOTS||'/tmp/est-mock-proof';await mkdir(dir,{recursive:true});

async function fixture(sessionName,viewport){
    const context=await browser.createBrowserContext();const page=await context.newPage();await page.setViewport(viewport);
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.setRequestInterception(true);
    page.on('request',r=>{if(!r.url().startsWith(base.split('/index.html')[0]))r.abort();else r.continue();});
    await page.evaluateOnNewDocument(name=>{
        const paper='2026-jan-v1',id='fixture-attempt',link='https://drive.google.com/file/d/SYNTHETIC_ONLY/view';
        const user=name==='anon'?null:{id:name}; let offline=false;
        const s=()=>{try{return JSON.parse(sessionStorage.getItem('fixture-attempt')||'null');}catch(_){return null;}};
        const write=a=>{sessionStorage.setItem('fixture-attempt',JSON.stringify(a));return a;};
        function reply(a){const secs=[35,25,25];const n=secs[a.module-1];const fields={...a,id,paper,label:'January 2026',testMs:37000,totalMs:97000};if(a.phase==='running')return {...fields,items:Array.from({length:n},(_,i)=>({n:i+1,passageId:1,stem:`Which detail best supports the claim? (Fixture question ${i+1})`,choices:['The garden changed over time.','The garden stayed empty.','The builders worked in winter.','The visitors preferred the river.']})),passages:{1:{title:'The school garden (test fixture)',paragraphs:['The school garden started with three small beds. Students planted tomatoes and peas, then kept notes to see how the beds changed over a year.',['By spring the ',{u:'results were clear'},': more flowers brought more insects and more visitors.']]}}};if(a.phase==='submitted')return {...fields,keyLink:link,sections:[{module:1,correct:20,total:35,blank:2},{module:2,correct:18,total:25,blank:1},{module:3,correct:22,total:25,blank:0}],skills:[{lesson:'central',correct:2,total:6},{lesson:'inferences',correct:4,total:5}]};return fields;}
        window.supabase={createClient:()=>window.fixtureClient};
        window.fixtureOnline=v=>{offline=!v;dispatchEvent(new Event(v?'online':'offline'));};
        window.fixtureClient={auth:{getSession:async()=>({data:{session:user?{user}:null}}),onAuthStateChange:()=>{}},rpc:async(op,p={})=>{
            if(offline)return {error:{message:'Fixture offline'}};
            if(op==='get_my_teacher'||op==='teacher_heartbeat')return {data:null};
            if(op==='est_mock_available')return {data:true};
            if(op==='est_teacher_available')return {data:name==='teacher'};
            if(op==='est_practice_available')return {data:false};
            if(op==='est_my_data_notice')return {data:{enabled:true,hasRecords:!!s(),retentionMonths:6,trackedPractice:false}};
            if(op==='est_delete_my_activity'){sessionStorage.removeItem('fixture-attempt');return {data:{attempts:1,practice:0}};}
            if(op==='has_course_access')return {data:false};
            if(op==='est_teacher_activity')return {data:name==='teacher'?[{student_name:'Synthetic student',activity:'January 2026',event_at:'2026-12-18T14:02:00Z',status:'submitted',active_seconds:37,total_seconds:97,kind:'mock'}]:null};
            if(name!=='student')return {data:null};
            if(op==='est_mock_catalog')return {data:[{id:paper,label:'January 2026',paperLink:link,inProgress:s()&&s().phase!=='submitted'?id:null,lastResult:s()?.phase==='submitted'?id:null},{id:'2026-mar-v1',label:'March 2026',paperLink:link},{id:'2026-may-v1',label:'May 2026',paperLink:link}]};
            if(op==='est_mock_print_key')return {data:link};
            if(op==='est_mock_start')return {data:reply(write(s()||{phase:'running',module:1,revision:0,remainingMs:1800000,answers:{}}))};
            if(op==='est_mock_step'){
                let a=s();const action=p.p_action;
                if(a.phase==='running'&&['save','pause','finish'].includes(action)){
                    Object.entries(p.p_answers || {}).forEach(([n,v])=>{if(v===null)delete a.answers[n];else a.answers[n]=v;});
                    if(action==='pause')a.phase='paused';
                    if(action==='finish')a.phase=a.module===3?'submitted':'between';
                    a.revision++;write(a);
                }
                if(action==='resume'){a.phase='running';a.revision++;write(a);}
                if(action==='next'){a.phase='running';a.module++;a.revision++;a.answers={};write(a);}
                return {data:reply(a)};
            }
            return {data:null};
        }};
    },sessionName);
    return {context,page,errors};
}
const waitText=(p,t)=>p.waitForFunction(s=>!document.getElementById('site-splash')&&document.querySelector('.em')?.innerText.toLowerCase().includes(s.toLowerCase()),{timeout:8000},t);
try {
    for(const [mode,width,height] of [['phone',375,812],['desktop',1280,900]]){
        const {context,page,errors}=await fixture('student',{width,height});
        await page.goto(base+'#/est/path/mocks');await waitText(page,'Print original paper');
        await page.screenshot({path:join(dir,mode+'-catalog.png')});
        assert.equal(await page.$$eval('.em-papers article',n=>n.length),3);
        await page.click('.em-papers article:first-child summary');await page.click('#em-print-key-2026-jan-v1');await waitText(page,'Open original answer key');
        await page.click('#em-start-2026-jan-v1');await waitText(page,'What is recorded');await waitText(page,'Records are kept for 6 months');await page.click('#em-begin');await waitText(page,'Fixture question 1');
        assert.equal(await page.$$('.em-map button').then(x=>x.length),35);assert(!(await page.$('.em a[href*="drive.google"]')));
        await page.screenshot({path:join(dir,mode+'-exam.png')});
        await page.evaluate(()=>window.fixtureOnline(false));await page.click('input[value="A"]');await waitText(page,'Not synced yet');
        await page.reload();await waitText(page,'Resume timed mock');await page.click('#em-start-2026-jan-v1');await waitText(page,'Saved to your account');assert.equal(await page.$eval('input[value="A"]',el=>el.checked),true);
        await page.click('#em-flag');assert.match(await page.$eval('.em-map button',n=>n.getAttribute('aria-label')),/flagged/);
        await page.click('#em-pause');await waitText(page,'Mock paused');assert(!(await page.$('.em-question')));
        await page.click('#em-forward');await waitText(page,'Module 1: Writing');
        for(let m=1;m<=3;m++){
            await page.click('#em-review');await waitText(page,`Finish Module ${m}?`);await page.click('#em-confirm');
            if(m<3){await waitText(page,`Module ${m} finished`);await page.click('#em-forward');await waitText(page,`Module ${m+1}:`);}
        }
        await waitText(page,'Your mock results');await waitText(page,'including pauses');await waitText(page,'Inferences');
        assert(await page.$('[data-course-lesson="central"][data-step="0"]'));assert(await page.$('[data-course-lesson="central"][data-step="4"]'));assert(!(await page.$('[data-course-lesson="inferences"][data-step="4"]')));
        await page.screenshot({path:join(dir,mode+'-results.png')});
        assert.equal(await page.$eval('body',b=>b.scrollWidth<=innerWidth),true);
        await page.click('[data-course-lesson="central"][data-step="0"]');await page.waitForFunction(()=>location.hash.endsWith('/lesson/central/0')&&document.querySelector('#est-path-body')?.innerText.match(/central idea/i)&&!document.querySelector('.em'));
        await page.goto(base+'#/est/path/mock-privacy');await waitText(page,'My EST mock and activity data');await page.click('#em-delete');await waitText(page,'cannot be recovered');await page.click('#em-delete-cancel');await page.click('#em-delete');await page.click('#em-delete-confirm');await waitText(page,'records were deleted');assert.equal(await page.$('#em-delete'),null);
        assert.deepEqual(errors,[]);await context.close();console.log(mode+': catalog, print/key, answer/offline/reload, flag, pause, three module transitions, result and lesson navigation passed');
    }
    const teacher=await fixture('teacher',{width:375,height:812});await teacher.page.goto(base+'#/est/path/mock-activity');await waitText(teacher.page,'Synthetic student');await teacher.page.screenshot({path:join(dir,'phone-teacher.png')});assert.deepEqual(teacher.errors,[]);await teacher.context.close();
    const anon=await fixture('anon',{width:375,height:812});await anon.page.goto(base+'#/est/path/mocks');await waitText(anon.page,'Sign in and check access');assert(!(await anon.page.$('.em-papers')));assert.deepEqual(anon.errors,[]);await anon.context.close();
    console.log('Teacher screen inspected with fake activity; signed-out deep links show no paper or answer-key links.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
