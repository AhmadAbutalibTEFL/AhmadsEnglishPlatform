// Offline Chromium integration: production Edge handler against an isolated in-memory service double.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { build } from 'esbuild';
import { chromium } from 'playwright';

const repo=resolve(new URL('..',import.meta.url).pathname), rows=new Map(), ledger=new Map(), rooms=new Map();
const teacher='034991c1-51ed-4b40-880b-b63291091fb3';
let teacherDelay=0, reported=0, providerFail=false, providerWrongCap=false, providerP2P=false, providerCalls=0;
const env={GROUP_PILOT_TEACHER_ID:teacher, SUPABASE_SERVICE_ROLE_KEY:'fixture-svc', SUPABASE_URL:'https://offline.invalid',SUPABASE_ANON_KEY:'fixture', GROUP_PILOT_DAILY_ENABLED:'true', DAILY_API_KEY:'fixture-daily'};
let handle;
globalThis.Deno={env:{get:k=>env[k]},serve:fn=>{handle=fn}};
globalThis.fixtureFactory=(url,key,opt)=>{
  const isT=opt?.global?.headers?.Authorization==='Bearer teacher-fixture';
  if(key!=='fixture-svc')return {auth:{getUser:async()=>({data:{user:isT?{id:teacher}:null}})},rpc:async()=>({data:isT})};
  return {rpc:async(action,b)=>{
    if(action==='classroom_group_create'){
      if([...rows.values()].some(r=>!r.ended&&Date.parse(r.expires_at)>Date.now()))return {data:false};
      rows.set(b.p_id,{id:b.p_id,owner_id:b.p_owner,expires_at:b.p_exp,ended:false,version:0,payload:b.p_payload});return {data:true};
    }
    if(action==='classroom_reserve'){
      if(Math.max([...ledger.values()].reduce((a,x)=>a+x.reserved_pm,0),b.p_daily_pm)+b.p_need_pm>b.p_global_cap)return {data:{ok:false,reason:'global_limit'}};
      ledger.set(b.p_room,{teacher_id:b.p_teacher,expires_at:b.p_expires,reserved_pm:b.p_need_pm,status:'open'});return {data:{ok:true}};
    }
    throw Error(action);
  },from(table){let filters={},write,minExpiry;const api={select(){return api},eq(k,v){filters[k]=v;return api;},gt(k,v){if(k==='expires_at')minExpiry=v;return api;},update(v){write=v;return api;},async maybeSingle(){
    const item=table==='classroom_sessions'?ledger.get(filters.room):filters.owner_id?[...rows.values()].find(r=>r.owner_id===filters.owner_id&&r.ended===filters.ended&&r.expires_at>minExpiry):rows.get(filters.id);
    if(!item||('version'in filters&&item.version!==filters.version))return {data:null};
    if(write)Object.assign(item,structuredClone(write));return {data:structuredClone(item)};
  }};return api;}};
};
const fetch0=globalThis.fetch;
globalThis.fetch=async(url,opt)=>{
  if(typeof url!=='string'||!url.startsWith('https://api.daily.co/v1/'))return fetch0(url,opt);
  const u=new URL(url); if(u.pathname==='/v1/meetings')return providerFail?new Response(null,{status:502}):Response.json({data:reported?[{participants:[{duration:reported*60}]}]:[]});
  providerCalls++;
  if(u.pathname==='/v1/rooms'){
    const d=JSON.parse(opt.body);if(rooms.has(d.name))return new Response(null,{status:400});
    const c={...d.properties};if(providerWrongCap)c.max_participants=200;if(providerP2P)c.enable_adaptive_simulcast=false;
    const room={name:d.name,privacy:d.privacy,config:c,url:'https://fixture.daily.co/'+d.name};rooms.set(d.name,room);return Response.json(room);
  }
  if(u.pathname==='/v1/meeting-tokens')return Response.json({token:JSON.stringify(JSON.parse(opt.body).properties)});
  const room=rooms.get(u.pathname.split('/').at(-1));if(opt.method==='DELETE'){rooms.delete(room.name);return Response.json({deleted:true});}
  return Response.json(room||{},{status:room?200:404});
};
const output=await build({entryPoints:[repo+'/supabase/functions/group-classroom/index.ts'],bundle:true,write:false,platform:'node',format:'esm',plugins:[{name:'offline-supabase',setup(b){b.onResolve({filter:/^https:\/\/esm\.sh\//},()=>({path:'client',namespace:'m'}));b.onLoad({filter:/./,namespace:'m'},()=>({contents:'export const createClient=(...args)=>globalThis.fixtureFactory(...args);',loader:'js'}));}}]});
await import('data:text/javascript;base64,'+Buffer.from(output.outputFiles[0].text).toString('base64'));
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'};
const server=createServer(async(req,res)=>{try{
  let p=resolve(repo,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(repo+'/'))throw Error('path');if(p.endsWith('/classroom'))p+='/index.html';
  res.setHeader('Content-Type',mime[extname(p)]||'application/octet-stream');res.end(await readFile(p));
}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const shots=process.env.GROUP_SHOTS||'/tmp/group-classroom-shots';await mkdir(shots,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
const errors=[];
// Treat a missing control as a regression quickly.
browser.on('disconnected',()=>{});
const pages=[];
async function ctx(type,viewport){
  const c=await browser.newContext({viewport});const page=await c.newPage();page.setDefaultTimeout(9000);pages.push(page);
  page.on('pageerror',e=>errors.push(type+': '+e.message));
  await c.addInitScript(isTeacher=>{
    let broadcasts=[];
    window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:isTeacher?{access_token:'teacher-fixture'}:null}})},functions:{invoke:async()=>({data:{}})},channel:()=>{const ch={on(){return ch},subscribe(fn){fn('SUBSCRIBED');return ch},track(){return ch},send(x){broadcasts.push(x);return ch},presenceState(){return {}},untrack(){},unsubscribe(){}};return ch}})};
    window.fixtureBroadcasts=broadcasts;
    const makeVideo=(screen=false)=>{
      const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=560;
      const x=canvas.getContext('2d');x.fillStyle=screen?'#eef1ff':'#38235a';x.fillRect(0,0,1000,560);
      if(screen){x.fillStyle='#242348';x.font='bold 60px serif';x.fillText('Test PDF',64,126);x.font='30px sans-serif';x.fillText('Central ideas and summary',64,201);}
      const stream=canvas.captureStream(3);stream.getVideoTracks()[0].requestFrame();return stream;
    };
    Object.defineProperty(navigator.mediaDevices,'getDisplayMedia',{configurable:true,value:async opts=>{
      window.fixtureCaptureOptions=opts;
      if(window.fixtureCancelShare)throw new DOMException('Canceled','NotAllowedError');
      if(window.fixtureDeferShare)await new Promise(r=>{window.fixtureFinishPicker=r;});
      const stream=makeVideo(true);
      if(opts.audio&&!window.fixtureNoSourceAudio){const ac=new AudioContext();stream.addTrack(ac.createMediaStreamDestination().stream.getAudioTracks()[0]);}
      window.fixtureLastCapture=stream.getVideoTracks()[0];return stream;
    }});
    window.DailyIframe={supportedBrowser:()=>({supportsVideoProcessing:innerWidth>920}),createCallObject:()=>{
      const handlers=new Map();let mic=false,camera=false;
      const participants={};const emit=(kind,event={})=>handlers.get(kind)?.forEach(cb=>cb(event));
      const attach=(p,kind,media)=>{if(p.tracks[kind])p.tracks[kind].persistentTrack.stop();if(media)p.tracks[kind]={state:'playable',persistentTrack:media};else delete p.tracks[kind];emit(media?'track-started':'track-stopped');};
      const c={on(k,cb){handlers.set(k,[...(handlers.get(k)||[]),cb]);return c;},
        async join(d){const t=JSON.parse(d.token);participants.local={local:true,user_id:t.user_id,tracks:{}};window.fixtureToken=t;},participants:()=>participants,
        localAudio:()=>mic,localVideo:()=>camera,async setLocalAudio(v){mic=v;emit('participant-updated');},
        async setLocalVideo(v){camera=v;attach(participants.local,'video',v?makeVideo().getVideoTracks()[0]:null);},
        updateInputSettings(opts){window.fixtureBackground=opts;return Promise.resolve();},
        sendAppMessage(data,to){window.fixtureSentSocial={data,to};},
        startScreenShare({mediaStream}){window.fixtureSharedAudio=mediaStream.getAudioTracks()[0]||null;window.fixtureSharedTrack=mediaStream.getVideoTracks()[0];emit('local-screen-share-started');},
        stopScreenShare(){window.fixtureSharedTrack=null;window.fixtureSharedAudio=null;emit('local-screen-share-stopped');},
        destroy(){for(const p of Object.values(participants))for(const t of Object.values(p.tracks))t.persistentTrack.stop();emit('left-meeting');return Promise.resolve();}
      };
      window.fixtureEmit=emit;window.fixtureRemote=(uid,kind,on)=>{
        const user=participants[uid]??(participants[uid]={user_id:uid,local:false,tracks:{}});
        let track=null;
        if(on&&(kind==='audio'||kind==='screenAudio')){const ac=new AudioContext();track=ac.createMediaStreamDestination().stream.getAudioTracks()[0];}
        if(on&&kind!=='audio'&&kind!=='screenAudio')track=makeVideo(kind==='screenVideo').getVideoTracks()[0];
        attach(user,kind,track);
      };
      return c;
    }};
  },type==='teacher');
  await c.route('https://crtxvqamgksiigfpmxvg.supabase.co/functions/v1/group-classroom',async route=>{
    const r=route.request(),action=r.method()==='POST'?JSON.parse(r.postData()).action:'';
    if(type==='teacher'&&teacherDelay&&action==='sync'){await route.abort();return;}
    const rr=await handle(new Request(r.url(),{method:r.method(),headers:r.headers(),...(r.postData()?{body:r.postData()}: {})}));
    await route.fulfill({status:rr.status,headers:Object.fromEntries(rr.headers),body:await rr.text()});
  });
  await c.route('https://cdn.jsdelivr.net/**',route=>route.abort());
  page.on('dialog',d=>d.accept());return {c,page};
}
async function endpoint(payload,token='fixture'){
  const rr=await handle(new Request('https://offline.invalid/group',{method:'POST',headers:{Authorization:'Bearer '+token},body:JSON.stringify(payload)}));
  return {status:rr.status,d:await rr.json()};
}
try{
 const regular=await ctx('regular',{width:1280,height:800});
 await regular.page.goto(origin+'/classroom/index.html');
 await regular.page.getByRole('button',{name:'Go live',exact:true}).click();
 assert.equal(await regular.page.locator('#modal h2').textContent().then(x=>x.trim().startsWith('Invite your student')),true);
 assert.equal(await regular.page.locator('.group-panel').count(),0);
 const rtc=await ctx('regular-student',{width:390,height:844});
 const regularLink=await regular.page.locator('#stuLink').inputValue();await rtc.page.goto(regularLink);
 assert.equal(await rtc.page.locator('body').evaluate(e=>e.classList.contains('as-student')),true);
 assert.equal(await rtc.page.locator('.group-panel').count(),0);
 console.log('1:1 teacher and student entry paths still use their legacy UI/channel');
 delete env.GROUP_PILOT_DAILY_ENABLED;
 assert.equal((await endpoint({action:'enabled'},'teacher-fixture')).status,503);
 assert.equal((await endpoint({action:'create',count:3,minutes:50},'teacher-fixture')).status,503);
 env.GROUP_PILOT_DAILY_ENABLED='true';
 const teach=await ctx('teacher',{width:1440,height:900});const p=teach.page;
 await p.goto(origin+'/classroom/index.html');await p.getByRole('button',{name:'Start group lesson',exact:true}).click();
 await p.getByRole('button',{name:'Create private room'}).click();
 await p.getByRole('heading',{name:/Private group invites/}).waitFor();
 const links=await p.locator('#groupLinks input').evaluateAll(es=>es.map(e=>e.value));assert.equal(links.length,3);assert.equal(new Set(links.map(x=>new URL(x).hash)).size,3);
 await p.locator('#modal h2 button').click();
 const id=new URL(links[0]).searchParams.get('group');
 assert.equal((await endpoint({action:'create',count:3,minutes:50},'teacher-fixture')).status,409);
 const s1=await ctx('pupil1',{width:390,height:844});await s1.page.goto(links[0]);await s1.page.getByText('Teacher connected',{exact:true}).waitFor();
 const s2=await ctx('pupil2',{width:844,height:390});await s2.page.goto(links[1]);await s2.page.getByText('Teacher connected',{exact:true}).waitFor();
 const s3=await ctx('pupil3',{width:1024,height:768});await s3.page.goto(links[2]);await s3.page.getByText('Teacher connected',{exact:true}).waitFor();
 const s4=await ctx('extra',{width:320,height:760});await s4.page.goto(links[0]);await s4.page.getByText(/This seat is already in use/).waitFor();
 await p.getByText('3 of 3 students connected',{exact:true}).waitFor();
 assert.equal((await endpoint({action:'sync',id,invite:'a'.repeat(64),device:'b'.repeat(64),events:[]})).status,403);
 const rawToken=new URL(links[0]).hash.slice(1);
 const figure=()=>s1.page.evaluate(()=>({invite:sessionStorage.getItem('cr.group.invite.'+new URLSearchParams(location.search).get('group')),device:localStorage.getItem('cr.group.device.'+new URLSearchParams(location.search).get('group'))}));
 const account=await figure();assert.equal(account.invite,rawToken);
 const mutation={id,...account,action:'sync',epoch:rows.get(id).payload.epoch,events:[{t:'go',L:0,i:9,seed:6},{t:'board',board:'est'},{t:'star'}]};
 await endpoint(mutation);assert.notEqual(rows.get(id).payload.nav?.i,9);assert.equal(rows.get(id).payload.board,'slides');assert.equal(rows.get(id).payload.stars,0);
 assert.equal((await endpoint({...mutation,action:'end'})).status,403);
 assert.equal(await s1.page.locator('#stage').evaluate(e=>e.inert),true);assert.equal(await s1.page.getByRole('button',{name:'Open EST lesson'}).count(),0);
 await s1.page.getByRole('button',{name:'Raise hand'}).click();await p.getByText(/Student 1 · Hand up/).waitFor();
 await p.getByRole('button',{name:'Lower Student 1 hand'}).click();
 await s1.page.getByRole('button',{name:'Raise hand'}).waitFor();
 await s1.page.getByRole('button',{name:'Raise hand'}).click();
 await p.getByText(/Student 1 · Hand up/).waitFor();
 await p.locator('#next').click();await s1.page.waitForFunction(()=>window.CR.S.i===1);await s2.page.waitForFunction(()=>window.CR.S.i===1);
 await p.locator('#give').click();await s3.page.waitForFunction(()=>window.CR.S.stars===1);
 await p.evaluate(()=>CR.go(CR.lessons[0].slides.findIndex(s=>s.t==='count')));
 await s1.page.locator('.countbox').waitFor();await s2.page.locator('.countbox').waitFor();
 const count=await p.locator('.countbox > *').count();assert.equal(await s1.page.locator('.countbox > *').count(),count);
 await p.locator('.numbtns button').filter({hasText:new RegExp(`^${count}$`)}).click();await s1.page.locator('#stage').getByText('1 of 3',{exact:true}).waitFor();
 await p.evaluate(()=>CR.go(1));await s1.page.waitForFunction(()=>window.CR.S.i===1);
 await s2.page.reload();await s2.page.getByText('Teacher connected',{exact:true}).waitFor();await s2.page.waitForFunction(()=>window.CR.S.i===1&&window.CR.S.stars===1);
 await p.screenshot({path:shots+'/group-teacher.png'});
 console.log('4-person admission, duplicate/fifth rejection, student read-only server and UI, hand raise, slide and stars sync, reload');
 // Start requires 200 checked participant-minutes before any room creation.
 reported=8850;const b={id,mode:'teacher',action:'start-video'};
 assert.equal((await endpoint(b,'teacher-fixture')).status,409);assert.equal(providerCalls,0);
 reported=0;providerFail=true;assert.equal((await endpoint(b,'teacher-fixture')).status,503);assert.equal(providerCalls,0);providerFail=false;
 env.DAILY_ALLOW_PAID='true';assert.equal((await endpoint(b,'teacher-fixture')).status,503);assert.equal(providerCalls,0);delete env.DAILY_ALLOW_PAID;
 providerWrongCap=true;assert.equal((await endpoint(b,'teacher-fixture')).status,503);assert.equal((await endpoint({id,...account,action:'video-token'})).status,409);
 rooms.clear();providerWrongCap=false;providerP2P=true;
 assert.equal((await endpoint(b,'teacher-fixture')).status,503);
 rooms.clear();providerP2P=false;
 await p.getByRole('button',{name:'Start group call',exact:true}).click();
 await p.getByText('Call connected.',{exact:true}).waitFor();
 assert.equal([...ledger.values()][0].reserved_pm,200);
 const t=await endpoint({id,...account,action:'video-token'});assert.equal(t.status,200);const token=JSON.parse(t.d.token);
 assert.equal(token.eject_at_token_exp,true);assert.equal(token.is_owner,false);assert.equal(token.enable_screenshare,false);assert.equal(token.start_audio_off,true);
 assert.deepEqual(token.permissions,{canSend:['audio','video'],canAdmin:false});
 const t2=await endpoint({id,mode:'teacher',action:'video-token'},'teacher-fixture');assert.equal(t2.status,200);const hostToken=JSON.parse(t2.d.token);
 assert.equal(hostToken.enable_screenshare,true);assert.equal(hostToken.is_owner,false);assert.equal(hostToken.exp,token.exp);
 assert.deepEqual(hostToken.permissions,{canSend:['audio','video','screenVideo','screenAudio'],canAdmin:false});
 const hostMediaId=hostToken.user_id;
 assert.equal((await endpoint({id,mode:'teacher',action:'video-token'},'fixture')).status,403);
 assert.equal((await endpoint({id,invite:'a'.repeat(64),device:'b'.repeat(64),action:'video-token'})).status,403);
 console.log('Edge fail-closed: budget refusal, meter failure, paid override, wrong provider cap, per-seat video issuance');
 await p.getByRole('button',{name:'Open EST lesson'}).click();await s1.page.getByRole('heading',{name:'Central ideas and summary'}).waitFor();
 await s2.page.getByRole('heading',{name:'Central ideas and summary'}).waitFor();
 await s3.page.getByRole('heading',{name:'Central ideas and summary'}).waitFor();
 assert.equal(await s1.page.locator('#fsBtn').isVisible(),true);
 assert.equal(await s1.page.locator('.group-course-rail [aria-current=step]').textContent(), '01Lesson');
 await p.screenshot({path:shots+'/est-glass-dark-teacher.png',animations:'disabled'});
 for(const [name,page] of [['phone',s1.page],['landscape',s2.page],['desktop',s3.page]]){
   assert.equal(await page.evaluate(()=>document.querySelector('.group-course-controls').scrollWidth<=document.querySelector('.group-course-controls').clientWidth),true);
   await page.screenshot({path:shots+`/est-glass-dark-${name}.png`,animations:'disabled'});
 }
 await p.locator('#themeBtn').click();
 for(const [name,page] of [['phone',s1.page],['landscape',s2.page],['desktop',s3.page]]){
   await page.waitForFunction(()=>document.documentElement.classList.contains('light'));
   await page.screenshot({path:shots+`/est-glass-daylight-${name}.png`,animations:'disabled'});
 }
 await p.locator('#themeBtn').click();await s1.page.waitForFunction(()=>!document.documentElement.classList.contains('light'));

 await p.getByRole('button',{name:'Three wrong-answer types'}).click();await s1.page.getByText('Wrong', {exact:false}).first().waitFor();
 await p.getByRole('button',{name:'Top tips',exact:true}).click();await s1.page.getByText('The answer covers the whole passage, not one sentence.',{exact:true}).waitFor();
 await p.getByRole('button',{name:'Worked example',exact:true}).click();await s1.page.getByRole('heading',{name:'What is the central idea of the passage?'}).waitFor();
 await p.getByRole('button',{name:/^C\. The combination/}).click();await s1.page.getByText('Correct',{exact:true}).waitFor();
 await p.locator('.group-course-content').evaluate(e=>e.scrollTop=(e.scrollHeight-e.clientHeight)*.6);
 await s2.page.waitForFunction(()=>{const e=document.querySelector('.group-course-content');return e.scrollTop/(e.scrollHeight-e.clientHeight)>.45;});
 for(const student of [s1,s2,s3]){
   await student.page.getByRole('button',{name:'Join call',exact:true}).click();
   await student.page.getByText('Call connected.',{exact:true}).waitFor();
   assert.equal(await student.page.getByRole('button',{name:'Share screen',exact:true}).count(),0);
 }
 for(const page of [p,s1.page,s2.page,s3.page]){
   await page.getByRole('button',{name:'Unmute',exact:true}).click();await page.getByRole('button',{name:'Mute',exact:true}).waitFor();
   await page.getByRole('button',{name:'Camera on',exact:true}).click();await page.getByRole('button',{name:'Camera off',exact:true}).waitFor();
   await page.locator('.group-preview video').first().waitFor();
 }
 await s1.page.evaluate(uid=>window.fixtureRemote(uid,'screenVideo',true),token.user_id);
 assert.equal(await s1.page.locator('.group-screen').isVisible(),false);
 await s1.page.evaluate(uid=>window.fixtureRemote(uid,'screenVideo',false),token.user_id);
 await p.evaluate(()=>{window.fixtureCancelShare=true;});
 await p.getByRole('button',{name:'Share screen',exact:true}).click();await p.getByText('Screen sharing canceled.',{exact:true}).waitFor();
 await p.evaluate(()=>{window.fixtureCancelShare=false;window.fixtureDeferShare=true;});
 await p.getByRole('button',{name:'Share screen',exact:true}).click();
 await p.waitForFunction(()=>typeof window.fixtureFinishPicker==='function');
 await p.evaluate(()=>{
   window.fixtureEmit('network-connection',{type:'sfu',event:'interrupted'});
   window.fixtureEmit('network-connection',{type:'sfu',event:'connected'});
   window.fixtureDeferShare=false;window.fixtureFinishPicker();
 });
 await p.waitForFunction(()=>window.fixtureLastCapture?.readyState==='ended');
 assert.equal(await p.locator('.group-screen').isVisible(),false);
 await p.getByRole('combobox',{name:'Camera background'}).selectOption('blur');
 assert.equal(await p.evaluate(()=>window.fixtureBackground.video.processor.type),'background-blur');
 await s1.page.getByRole('button',{name:'Chat',exact:true}).click();
 await s1.page.getByRole('textbox',{name:'Message everyone'}).fill('Hello group');
 await s1.page.getByRole('button',{name:'Send',exact:true}).click();
 await s1.page.getByRole('log',{name:'Group chat'}).getByText('Hello group').waitFor();
 const outgoing=await s1.page.evaluate(()=>window.fixtureSentSocial);
 await p.evaluate(([uid,data])=>{window.fixtureRemote(uid,'audio',false);window.fixtureEmit('app-message',{fromId:uid,data});},[token.user_id,outgoing.data]);
 await p.getByRole('button',{name:'Chat · New',exact:true}).click();
 await p.getByRole('log',{name:'Group chat'}).getByText('Student 1: Hello group').waitFor();
 assert.equal(rows.get(id).payload.events.some(event=>event.t==='chat'),false);
 await p.getByRole('button',{name:'Chat',exact:true}).click();
 await s1.page.getByRole('button',{name:'Chat',exact:true}).click();
 await p.getByRole('checkbox',{name:'Offer source sound in the picker'}).check();
 await p.getByRole('button',{name:'Share screen',exact:true}).click();await p.locator('.group-screen').waitFor();
 assert.equal(await p.evaluate(()=>window.fixtureCaptureOptions.audio&&window.fixtureSharedAudio?.readyState==='live'),true);
 await p.locator('.group-screen video').evaluate(el=>el.play());
 await p.screenshot({path:shots+'/group-share-teacher.png'});
 for(const [name,page] of [['phone',s1.page],['landscape',s2.page],['desktop',s3.page]]){
   await page.evaluate(uid=>{window.fixtureRemote(uid,'screenVideo',true);window.fixtureRemote(uid,'screenAudio',true);window.fixtureRemote(uid,'video',true);},hostMediaId);
   await page.locator('.group-screen').waitFor();
   await page.locator('.group-screen video').evaluate(el=>el.play());
   await page.getByText('Teacher is sharing their screen · Shared sound',{exact:true}).waitFor();
   await page.waitForFunction(()=>document.querySelector('.group-screen audio')?.srcObject?.getAudioTracks().length===1);
   assert.equal(await page.locator('#fsBtn').isVisible(),true);
   await page.screenshot({path:shots+`/group-share-student-${name}.png`});
 }
 await p.locator('.group-screen').getByRole('button',{name:'Annotate',exact:true}).click();
 const inkBox=await p.locator('.group-screen-ink').boundingBox();
 assert.ok(inkBox.width>250);
 await p.mouse.move(inkBox.x+80,inkBox.y+80);await p.mouse.down();await p.mouse.move(inkBox.x+200,inkBox.y+180,{steps:5});await p.mouse.up();
 const ink=await p.evaluate(()=>window.fixtureSentSocial.data);
 assert.equal(ink.kind,'ink');
 await s1.page.evaluate(([uid,data])=>{window.fixtureEmit('app-message',{fromId:uid,data});},[hostMediaId,ink]);
 assert.equal(await s1.page.locator('.group-screen-ink polyline').count(),1);
 await s1.page.evaluate(([uid,data])=>{window.fixtureRemote(uid,'audio',false);window.fixtureEmit('app-message',{fromId:uid,data});},[token.user_id,ink]);
 assert.equal(await s1.page.locator('.group-screen-ink polyline').count(),1);
 await p.locator('.group-screen').getByRole('button',{name:'Done annotating',exact:true}).click();
 await s1.page.getByRole('button',{name:'Reactions',exact:true}).click();
 await s1.page.getByRole('button',{name:'Thumbs up'}).click();
 assert.equal(await s1.page.evaluate(()=>window.fixtureSentSocial.data.kind),'react');
 await s1.page.evaluate(uid=>window.fixtureRemote(uid,'audio',true),hostMediaId);
 await s1.page.waitForFunction(()=>document.querySelector('.group-panel audio')?.srcObject?.getAudioTracks().length===1);
 assert.equal(await p.locator('.group-panel audio').count(),0);
 const rejoiningId=await s3.page.evaluate(()=>window.fixtureToken.user_id);
 await s3.page.getByRole('button',{name:'Leave call',exact:true}).click();
 await s3.page.locator('.group-screen').waitFor({state:'hidden'});
 await s3.page.getByRole('button',{name:'Join call',exact:true}).click();
 await s3.page.getByText('Call connected.',{exact:true}).waitFor();
 assert.equal(await s3.page.evaluate(()=>window.fixtureToken.user_id),rejoiningId);
 await p.evaluate(()=>{window.fixtureNoSourceAudio=true;});
 await p.getByRole('button',{name:'Share another source',exact:true}).click();
 await p.getByText(/selected source did not provide sound/).waitFor();
 assert.equal(await p.evaluate(()=>window.fixtureSharedAudio),null);
 await p.locator('.group-screen').getByRole('button',{name:'Stop sharing',exact:true}).click();
 await p.locator('.group-screen').waitFor({state:'hidden'});
 await p.getByRole('checkbox',{name:'Offer source sound in the picker'}).uncheck();
 await p.getByRole('button',{name:'Share screen',exact:true}).click();await p.locator('.group-screen').waitFor();
 await p.evaluate(()=>window.fixtureEmit('network-connection',{type:'sfu',event:'interrupted'}));
 await p.locator('.group-screen').waitFor({state:'hidden'});
 assert.equal(await p.evaluate(()=>window.fixtureSharedTrack),null);
 await p.evaluate(()=>window.fixtureEmit('network-connection',{type:'sfu',event:'connected'}));
 await p.getByText(/Call reconnected/).waitFor();assert.equal(await p.locator('.group-screen').isVisible(),false);
 await s2.page.evaluate(()=>window.fixtureEmit('network-connection',{type:'sfu',event:'interrupted'}));
 await s2.page.locator('.group-screen').waitFor({state:'hidden'});
 assert.equal(await s2.page.locator('.group-screen audio').evaluate(el=>el.srcObject),null);
 await s2.page.evaluate(uid=>{window.fixtureRemote(uid,'screenVideo',false);window.fixtureEmit('network-connection',{type:'sfu',event:'connected'});},hostMediaId);
 assert.equal(await s2.page.locator('.group-screen').isVisible(),false);
 console.log('Group media UI: four joins, devices and backgrounds, same-call chat and reactions, teacher-only screen audio and ink, source switching, fallback, and no auto-restart');
 const before=await s1.page.locator('.group-course-content').textContent();
 teacherDelay=1;rows.get(id).payload.teacherSeen=Date.now()-10000;
 await s1.page.getByText('Teacher reconnecting…',{exact:true}).waitFor();await s1.page.locator('.group-screen').waitFor({state:'hidden'});assert.equal(await s1.page.locator('.group-course-content').textContent(),before);
 await s1.page.reload();await s1.page.getByText('Teacher reconnecting…',{exact:true}).waitFor();assert.equal(await s1.page.locator('.group-course-content').textContent(),before);
 assert.equal(await s1.page.locator('.group-course-content button').count(),0);
 await s1.page.waitForFunction(()=>{const e=document.querySelector('.group-course-content');return e.scrollTop/(e.scrollHeight-e.clientHeight)>.45;});
 assert.equal(await s1.page.evaluate(()=>document.body.scrollWidth<=innerWidth),true);
 await s1.page.screenshot({path:shots+'/group-est-phone-reconnecting.png'});
 await s2.page.screenshot({path:shots+'/group-est-landscape.png'});
 teacherDelay=0;await p.reload();await p.getByRole('heading',{name:'Central ideas and summary'}).waitFor();await s1.page.getByText('Teacher connected',{exact:true}).waitFor();
 await p.screenshot({path:shots+'/group-est-teacher.png'});
 await p.getByRole('button',{name:'Practice',exact:true}).click();await s1.page.getByRole('heading',{name:'Practice · 1 of 4'}).waitFor();
 await p.getByRole('button',{name:'Next question'}).click();await s1.page.getByRole('heading',{name:'Practice · 2 of 4'}).waitFor();
 await s2.page.getByRole('button',{name:'Leave group lesson'}).click();await s2.page.getByText(/You left the group lesson/).waitFor();
 await p.getByText('2 of 3 students connected').waitFor();await s2.page.goto(links[1]);await s2.page.getByRole('heading',{name:'Central ideas and summary'}).waitFor();
 await p.getByRole('button',{name:'End group lesson'}).click();await s1.page.getByText('This group lesson has ended.').waitFor();
 const dead=await endpoint({id,...account,action:'sync',epoch:0});assert.equal(dead.status,410);assert.equal(rows.get(id).payload.invites,undefined);
 const exp=await endpoint({action:'create',count:1,minutes:30},'teacher-fixture');rows.get(exp.d.id).expires_at=new Date(Date.now()-50).toISOString();
 assert.equal((await endpoint({id:exp.d.id,invite:exp.d.invites[0].token,device:'b'.repeat(64),action:'sync'})).status,410);
 assert.deepEqual(errors,[]);console.log('EST lesson and checkpoint across teacher loss, student refresh, teacher rejoin, group leave/rejoin and end');
}finally{await browser.close();await new Promise(r=>server.close(r));globalThis.fetch=fetch0;}
