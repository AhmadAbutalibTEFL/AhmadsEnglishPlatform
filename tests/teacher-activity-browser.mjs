// Offline browser test for the teacher page-open signal on PassMyEnglish and the classroom.
// Install playwright-core. Use CHROME_BIN for Chromium. Synthetic data only; the Supabase library is replaced by a mock.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright-core';
import {createServer} from 'node:http';
import {extname,join} from 'node:path';
const root=new URL('..',import.meta.url).pathname;
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.json':'application/json','.webmanifest':'application/json'};
const server=createServer((q,r)=>{try{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const b=readFileSync(join(root,p));r.writeHead(200,{'content-type':types[extname(p)]||'application/octet-stream'});r.end(b)}catch{r.writeHead(404);r.end()}}).listen(0);
const base=`http://127.0.0.1:${server.address().port}/`;
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',args:['--no-sandbox']});
const errors=[];
async function open(path,{teacher,signedIn=true,hbFalse=false}){
  const context=await browser.newContext({viewport:{width:1280,height:800},serviceWorkers:'block'});
  await context.addInitScript(([teacher,signedIn,hbFalse])=>{
    window.__calls=[];
    const user={id:'t0',email:'demo@example.test'};
    const chain=()=>{const p=new Proxy(function(){},{get(_,k){if(k==='then')return (f,r)=>Promise.resolve({data:[],error:null}).then(f,r);return ()=>p},apply(){return p}});return p};
    window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:signedIn?{user,access_token:'x'}:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),signInWithOAuth:async()=>({}),signOut:async()=>({})},
      from:chain,channel:()=>({on(){return this},subscribe(){return this}}),removeChannel(){},functions:{invoke:async()=>({data:null,error:null})},
      rpc:async(name,p)=>{window.__calls.push([name,p||null]);
        if(name==='get_my_teacher') return {data:teacher?[{id:'t0'}]:[],error:null};
        if(name==='teacher_heartbeat') return {data:!hbFalse,error:null};
        return {data:null,error:null}}})};
  },[teacher,signedIn,hbFalse]);
  await context.route(/cdn\.jsdelivr\.net|daily/,r=>r.fulfill({body:/supabase/.test(r.request().url())?'':'window.DailyIframe={}',contentType:'application/javascript'}));
  const page=await context.newPage(); page.on('pageerror',e=>errors.push(path+': '+e.message));
  await page.clock.install(); await page.goto(base+path); return {context,page};
}
const hb=(page)=>page.evaluate(()=>window.__calls.filter(c=>c[0]==='teacher_heartbeat'&&c[1].p_seconds>0).map(c=>c[1]));
const opens=(page)=>page.evaluate(()=>window.__calls.filter(c=>c[0]==='teacher_heartbeat'&&c[1].p_seconds===0).length);
try{
  // PassMyEnglish: teacher is recorded while active.
  let {context,page}=await open('index.html',{teacher:true});
  await page.clock.runFor(100); assert.equal(await opens(page),1,'one app-open call');
  await page.mouse.move(50,50); await page.clock.runFor(61000);
  let c=await hb(page); assert.equal(c.length,1); assert.equal(c[0].p_platform,'passmyenglish'); assert.ok(c[0].p_seconds>=55&&c[0].p_seconds<=60);
  await page.clock.runFor(400000); c=await hb(page); assert.ok(c.slice(1).reduce((a,x)=>a+x.p_seconds,0)<=60,'idle tab: only the 2 minute grace counts');
  await context.close();
  // Student: never calls the signal, and does not even ask the server to record.
  ({context,page}=await open('index.html',{teacher:false}));
  await page.mouse.move(50,50); await page.clock.runFor(130000); assert.equal((await hb(page)).length,0); assert.equal(await opens(page),0,'students make no call'); await context.close();
  // Signed out: nothing.
  ({context,page}=await open('index.html',{teacher:true,signedIn:false}));
  await page.mouse.move(50,50); await page.clock.runFor(130000); assert.equal((await hb(page)).length,0); await context.close();
  // Tracking off on the server: one call, then it stops.
  ({context,page}=await open('index.html',{teacher:true,hbFalse:true}));
  await page.mouse.move(50,50); await page.clock.runFor(61000); await page.mouse.move(80,80); await page.clock.runFor(300000);
  assert.equal((await hb(page)).length,0); assert.equal(await opens(page),1,'only the app-open call, then it stops'); await context.close();
  // Classroom page loads with the new script and no errors; module present.
  ({context,page}=await open('classroom/index.html',{teacher:true}));
  assert.equal(await page.evaluate(()=>typeof window.PMEActivity.start),'function');
  // A teacher in a joined lesson counts as active with no mouse or keyboard; before joining, an untouched page does not.
  await page.evaluate(()=>{window.CRVIDEO.start('teacher','room',()=>{})}); await page.clock.runFor(200000);
  const idleBefore=(await hb(page)).reduce((a,x)=>a+x.p_seconds,0); assert.ok(idleBefore<=125,'not joined: only the grace period counts, got '+idleBefore);
  await page.evaluate(()=>{window.CRVIDEO.joined=true}); await page.clock.runFor(300000);
  const after=(await hb(page)); assert.ok(after.every(x=>x.p_platform==='classroom')); assert.ok(after.reduce((a,x)=>a+x.p_seconds,0)>=idleBefore+280,'joined lesson counts as active');
  await context.close();
  assert.deepEqual(errors,[]);
  console.log('PME teacher activity browser: all checks passed');
} finally { await browser.close(); server.close(); }
