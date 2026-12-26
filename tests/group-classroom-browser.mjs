// Offline Chromium integration: production Edge handler against an isolated in-memory service double.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { build } from 'esbuild';
import { chromium } from 'playwright';

const repo=resolve(new URL('..',import.meta.url).pathname), rows=new Map(), ledger=new Map(), rooms=new Map(), bookings=new Map();
const teacher='034991c1-51ed-4b40-880b-b63291091fb3';
let teacherDelay=0, reported=0, providerFail=false, providerWrongCap=false, providerP2P=false, providerConfig=null, providerCalls=0;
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
    const item=table==='bookings'?bookings.get(filters.id):table==='classroom_sessions'?ledger.get(filters.room):filters.owner_id?[...rows.values()].find(r=>r.owner_id===filters.owner_id&&r.ended===filters.ended&&r.expires_at>minExpiry):rows.get(filters.id);
    if(!item||('version'in filters&&item.version!==filters.version))return {data:null};
    if(write)Object.assign(item,structuredClone(write));return {data:structuredClone(item)};
  }};return api;}};
};
const fetch0=globalThis.fetch;
const providerTokenRequests=[],providerRoomRequests=[];
globalThis.fetch=async(url,opt)=>{
  if(typeof url!=='string'||!url.startsWith('https://api.daily.co/v1/'))return fetch0(url,opt);
  const u=new URL(url); if(u.pathname==='/v1/meetings')return providerFail?new Response(null,{status:502}):Response.json({data:reported?[{participants:[{duration:reported*60}]}]:[]});
  providerCalls++;
  if(u.pathname==='/v1/rooms'){
    const d=JSON.parse(opt.body);providerRoomRequests.push(d);if(rooms.has(d.name))return new Response(null,{status:400});
    // Daily can omit the default screen-share setting from the response even when asked to enable it.
    const c={...d.properties};delete c.enable_screenshare;
    if(providerWrongCap)c.max_participants=200;if(providerP2P)c.enable_adaptive_simulcast=false;
    if(providerConfig)providerConfig(c);
    const room={name:d.name,privacy:d.privacy,config:c,url:'https://fixture.daily.co/'+d.name};rooms.set(d.name,room);return Response.json(room);
  }
  if(u.pathname==='/v1/meeting-tokens'){
    assert.equal(opt.method,'POST');
    const request=JSON.parse(opt.body);providerTokenRequests.push(request);
    return Response.json({token:JSON.stringify(request.properties)});
  }
  const room=rooms.get(u.pathname.split('/').at(-1));if(opt.method==='DELETE'){rooms.delete(room.name);return Response.json({deleted:true});}
  return Response.json(room||{},{status:room?200:404});
};
const output=await build({entryPoints:[repo+'/supabase/functions/group-classroom/index.ts'],bundle:true,write:false,platform:'node',format:'esm',plugins:[{name:'offline-supabase',setup(b){b.onResolve({filter:/^https:\/\/esm\.sh\//},()=>({path:'client',namespace:'m'}));b.onLoad({filter:/./,namespace:'m'},()=>({contents:'export const createClient=(...args)=>globalThis.fixtureFactory(...args);',loader:'js'}));}}]});
await import('data:text/javascript;base64,'+Buffer.from(output.outputFiles[0].text).toString('base64'));
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'};
const server=createServer(async(req,res)=>{try{
  let p=resolve(repo,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(repo+'/'))throw Error('path');if(p.endsWith('/classroom'))p+='/index.html';
  res.setHeader('Content-Type',mime[extname(p)]||'application/octet-stream');const data=await readFile(p);
  res.end(p.endsWith('/classroom/index.html')&&new URL(req.url,'http://localhost').searchParams.has('missingGateway')?data.toString().replace(/<script src="https:\/\/cdn\.jsdelivr\.net[^>]+><\/script>/g,''):data);
}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
// Use a real cross-origin response here: intercepted fetch mocks do not exercise browser preflight.
const gatewayRequests=[];
const missingGateway=createServer((req,res)=>{
  gatewayRequests.push({method:req.method,headers:req.headers});
  res.writeHead(404,{'Access-Control-Allow-Origin':'*','Content-Type':'application/json'});
  res.end(JSON.stringify({code:'NOT_FOUND',message:'Requested function was not found'}));
});
await new Promise(r=>missingGateway.listen(0,'127.0.0.1',r));
const gateway='http://127.0.0.1:'+missingGateway.address().port;

const shots=process.env.GROUP_SHOTS||'/tmp/group-classroom-shots';await mkdir(shots,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
const errors=[];
// Treat a missing control as a regression quickly.
browser.on('disconnected',()=>{});
const pages=[];
async function ctx(type,viewport,{missing=false,failManagedOpen=false}={}){
  const c=await browser.newContext({viewport});const page=await c.newPage();page.setDefaultTimeout(9000);pages.push(page);
  page.on('pageerror',e=>errors.push(type+': '+e.message));
  await c.addInitScript(({isTeacher,signedGuest})=>{
    let broadcasts=[];
    window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:isTeacher?{access_token:'teacher-fixture'}:signedGuest?{access_token:'guest-fixture',user:{user_metadata:{full_name:'Guest on parent account'}}}:null}})},functions:{invoke:async()=>({data:{}})},channel:()=>{const ch={on(){return ch},subscribe(fn){fn('SUBSCRIBED');return ch},track(){return ch},send(x){broadcasts.push(x);return ch},presenceState(){return {}},untrack(){},unsubscribe(){}};return ch}})};
    window.fixtureBroadcasts=broadcasts;
    const makeVideo=(screen=false)=>{
      const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=560;
      const x=canvas.getContext('2d');x.fillStyle=screen?'#eef1ff':'#38235a';x.fillRect(0,0,1000,560);
      if(!screen){x.fillStyle='#bba9f6';x.beginPath();x.arc(500,208,64,0,Math.PI*2);x.fill();x.beginPath();x.ellipse(500,411,134,94,0,0,Math.PI*2);x.fill();x.font='22px sans-serif';x.fillText('SIMULATED CAMERA',38,526);}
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
        async join(d){const t=JSON.parse(d.token);participants.local={local:true,user_id:t.user_id,session_id:'local',tracks:{}};window.fixtureToken=t;},participants:()=>participants,
        localAudio:()=>mic,localVideo:()=>camera,async setLocalAudio(v){mic=v;emit('participant-updated');},
        async setLocalVideo(v){camera=v;attach(participants.local,'video',v?makeVideo().getVideoTracks()[0]:null);},
        updateInputSettings(opts){window.fixtureBackground=opts;return Promise.resolve();},
        sendAppMessage(data,to){window.fixtureSentSocial={data,to};},
        startScreenShare({mediaStream}){window.fixtureSharedAudio=mediaStream.getAudioTracks()[0]||null;window.fixtureSharedTrack=mediaStream.getVideoTracks()[0];emit('local-screen-share-started');},
        stopScreenShare(){window.fixtureSharedTrack=null;window.fixtureSharedAudio=null;emit('local-screen-share-stopped');},
        destroy(){for(const p of Object.values(participants))for(const t of Object.values(p.tracks))t.persistentTrack.stop();emit('left-meeting');return Promise.resolve();}
      };
      window.fixtureEmit=emit;window.fixtureRemote=(uid,kind,on)=>{
        const user=participants[uid]??(participants[uid]={user_id:uid,session_id:uid,local:false,tracks:{}});
        let track=null;
        if(on&&(kind==='audio'||kind==='screenAudio')){const ac=new AudioContext();track=ac.createMediaStreamDestination().stream.getAudioTracks()[0];}
        if(on&&kind!=='audio'&&kind!=='screenAudio')track=makeVideo(kind==='screenVideo').getVideoTracks()[0];
        attach(user,kind,track);
      };
      return c;
    }};
  },{isTeacher:type==='teacher',signedGuest:type==='signed-guest'});
  if(missing)await c.addInitScript(gateway=>{
    const send=window.fetch.bind(window);
    window.fetch=(url,options)=>send(url==='https://crtxvqamgksiigfpmxvg.supabase.co/functions/v1/group-classroom'?gateway+'/functions/v1/group-classroom':url,options);
  },gateway);
  if(!missing)await c.route('https://crtxvqamgksiigfpmxvg.supabase.co/functions/v1/group-classroom',async route=>{
    const r=route.request(),action=r.method()==='POST'?JSON.parse(r.postData()).action:'';
    if(type==='teacher'&&teacherDelay&&action==='sync'){await route.abort();return;}
    if(failManagedOpen&&action==='booking-open'){await route.fulfill({status:404,json:{code:'NOT_FOUND',error:'Meeting service unavailable'}});return;}
    const rr=await handle(new Request(r.url(),{method:r.method(),headers:r.headers(),...(r.postData()?{body:r.postData()}: {})}));
    await route.fulfill({status:rr.status,headers:Object.fromEntries(rr.headers),body:await rr.text()});
  });
  if(!missing)await c.route('https://cdn.jsdelivr.net/**',route=>route.abort());
  page.on('dialog',d=>d.accept());return {c,page};
}
async function endpoint(payload,token='fixture'){
  const rr=await handle(new Request('https://offline.invalid/group',{method:'POST',headers:{Authorization:'Bearer '+token},body:JSON.stringify(payload)}));
  return {status:rr.status,d:await rr.json()};
}
async function providerContract(){
 env.CLASSROOM_MEET_V2='true';env.CLASSROOM_AD_HOC_MAX_MINUTES='30';
 const cases=[
  ['missing screen-share default',null,200],
  ['explicit true',c=>{c.enable_screenshare=true;},200],
  ['explicit false',c=>{c.enable_screenshare=false;},503],
  ['invalid screen-share value',c=>{c.enable_screenshare='true';},503],
  ['malformed null',c=>{c.enable_screenshare=null;},503],
  ['missing seat cap',c=>{delete c.max_participants;},503],
  ['missing ejection',c=>{delete c.eject_at_room_exp;},503],
  ['wrong expiry',c=>{c.exp+=60;},503],
  ['missing unique identity',c=>{delete c.enforce_unique_user_ids;},503],
  ['missing adaptive simulcast',c=>{delete c.enable_adaptive_simulcast;},503],
  ['recording enabled',c=>{c.enable_recording='cloud';},503],
 ];
 for(const [label,change,expected] of cases){
  const created=await endpoint({action:'create',count:3,minutes:30},'teacher-fixture');assert.equal(created.status,200,label);
  const id=created.d.id, name='group-'+id.replaceAll('-',''),teacherActions={id,mode:'teacher'}, guest={id,invite:created.d.link,device:'6'.repeat(64)};
  assert.equal((await endpoint({...teacherActions,action:'door',door:'open'},'teacher-fixture')).status,200,label);
  assert.equal((await endpoint({...guest,action:'enter',name:'Provider fixture'})).d.join,'admitted',label);
  providerConfig=change;
  const started=await endpoint({...teacherActions,action:'start-video'},'teacher-fixture');
  assert.equal(started.status,expected,`${label}: ${JSON.stringify(started.d)}`);
  assert.equal(ledger.get(name).reserved_pm,120,label);
  assert.equal(providerRoomRequests.at(-1).properties.enable_screenshare,true,label);
  if(label==='missing screen-share default')assert.equal(Object.hasOwn(rooms.get(name).config,'enable_screenshare'),false,label);
  const attempts=providerTokenRequests.length;
  const g=await endpoint({...guest,action:'video-token'});
  if(expected===200){
   assert.equal(g.status,200,label);const tok=JSON.parse(g.d.token);
   assert.equal(tok.enable_screenshare,false,label);assert.equal(tok.is_owner,false,label);
   assert.deepEqual(tok.permissions,{canSend:['audio','video'],canAdmin:false},label);
   assert.ok(!Object.hasOwn(tok,'eject_at_token_exp'),label);assert.ok(tok.exp-Math.floor(Date.now()/1000)<=21,label);
   const h=await endpoint({...teacherActions,action:'video-token'},'teacher-fixture');assert.equal(h.status,200,label);
   const t=JSON.parse(h.d.token);assert.equal(t.enable_screenshare,true,label);
   assert.equal(t.eject_at_token_exp,true,label);assert.equal(t.exp,rooms.get(name).config.exp,label);
  }else{
   assert.equal(g.status,409,label);assert.equal(providerTokenRequests.length,attempts,label);
   assert.equal(rows.get(id).payload.video,null,label);
  }
  assert.equal((await endpoint({...teacherActions,action:'end'},'teacher-fixture')).status,200,label);
  providerConfig=null;
 }
 rows.clear();ledger.clear();rooms.clear();providerCalls=0;providerTokenRequests.length=0;providerRoomRequests.length=0;
 delete env.CLASSROOM_AD_HOC_MAX_MINUTES;delete env.CLASSROOM_MEET_V2;
 console.log('Daily response contract: optional default, teacher/student permissions, hard limits and exact reservation');
}
try{
 await providerContract();
 if(!process.env.PROVIDER_CONTRACT_ONLY){
 {
 const legacyUrl=origin+'/classroom/index.html?room=22eaab4e1a394c2c9e0cb03ed03b7310';
   for(const [role,type] of [['teacher','teacher'],['student','booked-student']]){
     const user=await ctx(type,{width:1280,height:800},{missing:true});
     await user.page.goto(legacyUrl+'&role='+role+'&missingGateway');await user.page.locator('body.inroom.as-'+role).waitFor();
     assert.equal(await user.page.locator('.group-entry,.group-managed').count(),0);await user.c.close();
   }
   assert.deepEqual(gatewayRequests.map(r=>r.method),['POST','POST']);
   for(const {headers} of gatewayRequests){assert.equal(headers['content-type'],'text/plain');assert.equal(headers.authorization,undefined);assert.equal(headers.apikey,undefined);}
   const off=await ctx('teacher',{width:1280,height:800});
   await off.page.goto(legacyUrl+'&role=teacher');await off.page.locator('body.inroom.as-teacher').waitFor();
   assert.equal(await off.page.locator('.group-entry,.group-managed').count(),0);await off.c.close();
   console.log('Legacy booked links work for both roles with an undeployed route; explicitly disabled route also uses 1:1.');
 }
 if(!process.env.MEET_ONLY){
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
 }

 {
 env.CLASSROOM_MEET_V2='true';
 const host=await ctx('teacher',{width:1440,height:900}), t=host.page;
 env.CLASSROOM_AD_HOC_MAX_MINUTES='30';
 assert.deepEqual((await endpoint({action:'enabled'},'teacher-fixture')).d.lengths,[30]);
 assert.equal((await endpoint({action:'create',count:3,minutes:50},'teacher-fixture')).status,409);
 env.CLASSROOM_AD_HOC_MAX_MINUTES='invalid';
 assert.equal((await endpoint({action:'enabled'},'teacher-fixture')).status,503);
 delete env.CLASSROOM_AD_HOC_MAX_MINUTES;
 const tooLong=await endpoint({action:'create',count:3,minutes:50},'teacher-fixture');assert.equal(tooLong.status,200);
 const longId=tooLong.d.id;
 assert.equal((await endpoint({id:longId,mode:'teacher',action:'door',door:'open'},'teacher-fixture')).status,200);
 assert.equal((await endpoint({id:longId,invite:tooLong.d.link,device:'1'.repeat(64),name:'Fixture',action:'enter'})).d.join,'admitted');
 env.CLASSROOM_AD_HOC_MAX_MINUTES='30';
 assert.equal((await endpoint({id:longId,mode:'teacher',action:'start-video'},'teacher-fixture')).status,409);
 assert.equal(ledger.has('group-'+longId.replaceAll('-','')),false);
 assert.equal((await endpoint({id:longId,mode:'teacher',action:'end'},'teacher-fixture')).status,200);
 await t.goto(origin+'/classroom/index.html');assert.equal(await t.locator('#rT,#rS').count(),0);
 await t.getByRole('button',{name:'Start meeting',exact:true}).click();
 assert.equal(await t.getByLabel('Lesson length').inputValue(),'30');
 assert.deepEqual(await t.getByLabel('Lesson length').locator('option').allTextContents(),['30']);
 await t.getByRole('button',{name:'Create private room'}).click();
 await t.getByRole('heading',{name:/Share meeting link/}).waitFor();
 const shared=await t.getByRole('textbox',{name:'Meeting link'}).inputValue(), mid=new URL(shared).searchParams.get('group');
 assert.equal(await t.locator('#groupLinks input').count(),1);
 await t.locator('#modal h2 button').click();
 assert.equal(rows.get(mid).payload.door.capacity,1);
 const doorButton=t.getByRole('button',{name:/^Meeting door/});
 assert.equal(await t.locator('.side').isVisible(),false);
 const stageRect=await t.locator('.slidewrap').boundingBox(), mainRect=await t.locator('.main').boundingBox();
 assert.ok(stageRect.width>mainRect.width*.95,'the lesson should use the full content width');
 const courseIcon=t.getByRole('button',{name:'Open EST lesson',exact:true});
 assert.equal(await courseIcon.innerText(),'');assert.equal(await courseIcon.locator('svg[aria-hidden=true]').count(),1);
 await t.keyboard.press('Tab');await courseIcon.focus();
 await t.getByText('Open EST lesson',{exact:true}).waitFor();await t.keyboard.press('Escape');
 assert.equal(await t.locator('.group-key-tip').isVisible(),false);
 await doorButton.click();
 assert.equal(await t.getByRole('button',{name:'Waiting room',exact:true}).getAttribute('aria-pressed'),'true');
 await t.getByRole('checkbox',{name:'Allow more students'}).check();
 await t.waitForFunction(()=>document.querySelector('.group-door input').checked&&!document.querySelector('.group-door input').disabled);
 assert.equal(rows.get(mid).payload.door.capacity,3);
 const ga=await ctx('signed-guest',{width:390,height:844}), gb=await ctx('guest-two',{width:844,height:390}), gc=await ctx('guest-three',{width:1024,height:768});
 await ga.page.goto(shared);await ga.page.getByRole('button',{name:'Ask to join'}).waitFor();
 assert.equal(await ga.page.getByRole('textbox',{name:'Your name'}).inputValue(),'Guest on parent account');
 await ga.page.getByRole('textbox',{name:'Your name'}).fill('Aisha');await ga.page.getByRole('button',{name:'Ask to join'}).click();
 await ga.page.getByText(/Waiting for your teacher/).waitFor();
 const dev=await ga.page.evaluate(()=>localStorage.getItem('cr.group.device.'+new URL(location.href).searchParams.get('group')));
 assert.equal(await ga.page.locator('#frame').isVisible(),false);
 assert.equal((await endpoint({id:mid,action:'sync',device:dev,events:[]})).status,403);
 assert.equal((await endpoint({id:mid,action:'video-token',device:dev})).status,403);
 const declineDevice='9'.repeat(64), linkSecret=new URL(shared).hash.slice(1);
 assert.equal((await endpoint({id:mid,action:'enter',invite:linkSecret,device:declineDevice,name:'Declined guest'})).d.join,'waiting');
 assert.equal((await endpoint({id:mid,action:'enter',invite:linkSecret,device:declineDevice,name:'Repeat name'})).d.join,'waiting');
 assert.equal(rows.get(mid).payload.door.pending.filter(x=>x.name==='Declined guest').length,1);
 const declined=rows.get(mid).payload.door.pending.find(x=>x.name==='Declined guest');
 assert.equal((await endpoint({id:mid,mode:'teacher',action:'decide',requestId:declined.id,admit:false},'teacher-fixture')).status,200);
 assert.equal((await endpoint({id:mid,action:'enter',invite:linkSecret,device:declineDevice,name:'Declined guest'})).d.join,'declined');
 await ga.page.screenshot({path:shots+'/meet-waiting-portrait.png'});
 await t.getByRole('button',{name:'Admit Aisha'}).waitFor();
 await t.locator('#toast:not(.show)').waitFor();
 await t.screenshot({path:shots+'/meet-door-desktop.png',animations:'disabled'});
 await t.setViewportSize({width:390,height:844});
 await t.screenshot({path:shots+'/meet-door-portrait.png',animations:'disabled',fullPage:true});
 await t.setViewportSize({width:1440,height:900});
 await t.getByRole('button',{name:'Admit Aisha'}).click();await doorButton.click();await ga.page.getByText('Teacher connected',{exact:true}).waitFor();
 await t.getByRole('button',{name:'Start call',exact:true}).click();await t.getByText('Call connected.',{exact:true}).waitFor();
 await ga.page.getByText('Call connected.',{exact:true}).waitFor();
 assert.equal(rooms.get('group-'+mid.replaceAll('-','')).config.max_participants,4);
 assert.equal(ledger.get('group-'+mid.replaceAll('-','')).reserved_pm,120);
 assert.equal(await t.locator('#mic[aria-label=Unmute]').count(),1);
 assert.equal(await t.locator('#cam[aria-label="Camera on"]').count(),1);
 assert.equal(await t.locator('#endBtn[aria-label="End lesson"]').count(),1);
 assert.equal(await t.locator('#shareBtn[aria-label="Share screen"]').count(),1);
 assert.equal(await ga.page.locator('#handBtn[aria-label="Raise hand"]').count(),1);
 assert.equal(await ga.page.locator('#shareBtn').isVisible(),false);
 assert.equal(await ga.page.locator('#rT,#rS').count(),0);
 const aToken=await ga.page.evaluate(()=>window.fixtureToken);const aId=aToken.user_id;
 const roomName='group-'+mid.replaceAll('-','');
 const hostToken=await t.evaluate(()=>window.fixtureToken);
 const guestPayload=providerTokenRequests.find(({properties:p})=>p.room_name===roomName&&p.user_id===aId)?.properties;
 const hostPayload=providerTokenRequests.find(({properties:p})=>p.room_name===roomName&&p.user_id===hostToken.user_id)?.properties;
 assert.ok(guestPayload);assert.equal(Object.hasOwn(guestPayload,'eject_at_token_exp'),false);
 assert.equal(Object.hasOwn(guestPayload,'eject_after_elapsed'),false);
 assert.ok(guestPayload.exp-Math.floor(Date.now()/1000)<=21);
 assert.equal(rooms.get(roomName).config.eject_at_room_exp,true);
 assert.equal(hostPayload?.eject_at_token_exp,true);assert.equal(hostPayload?.exp,rooms.get(roomName).config.exp);
 await t.evaluate(uid=>{window.fixtureRemote(uid,'video',true);},aId);
 assert.equal(await t.locator('.group-promoted').count(),0);
 await gb.page.goto(shared);await gb.page.getByRole('textbox',{name:'Your name'}).fill('Omar');await gb.page.getByRole('button',{name:'Ask to join'}).click();
 await t.getByRole('button',{name:/Meeting door.*1 waiting/}).waitFor();await doorButton.click();
 await t.getByRole('button',{name:'Admit Omar'}).waitFor();assert.equal(await t.locator('.group-promoted').count(),0);
 await t.getByRole('button',{name:'Admit Omar'}).click();await gb.page.getByText('Call connected.',{exact:true}).waitFor();
 assert.equal(await t.locator('.group-promoted').count(),0);
 const bId=await gb.page.evaluate(()=>window.fixtureToken.user_id), hostId=await t.evaluate(()=>window.fixtureToken.user_id);
 await t.evaluate(uid=>{window.fixtureRemote(uid,'video',true);},bId);
 await t.locator('.group-promoted').waitFor();
 assert.equal(await ga.page.evaluate(()=>window.fixtureToken.user_id),aId);
 await doorButton.click();
 await t.locator('#toast:not(.show)').waitFor();
 await t.screenshot({path:shots+'/meet-filmstrip-desktop.png',animations:'disabled'});
 await t.getByRole('button',{name:'Speaker',exact:true}).click();
 await t.evaluate(uid=>window.fixtureEmit('active-speaker-change',{activeSpeaker:{peerId:uid}}),bId);
 await t.locator('.group-focused').getByText('Omar',{exact:true}).waitFor();
 await t.screenshot({path:shots+'/meet-speaker-desktop.png'});
 await t.getByRole('button',{name:'Pin Aisha',exact:true}).click();await t.locator('.group-focused').getByText('Aisha',{exact:true}).waitFor();
 await t.getByRole('button',{name:'Gallery',exact:true}).click();await t.locator('.group-roster[data-layout="gallery"]').waitFor();
 await gb.page.evaluate(([one,two])=>{window.fixtureRemote(one,'video',true);window.fixtureRemote(two,'video',true);},[hostId,aId]);
 await gb.page.getByRole('button',{name:'Gallery',exact:true}).click();await gb.page.locator('.group-roster[data-layout="gallery"]').waitFor();
 await gb.page.screenshot({path:shots+'/meet-gallery-landscape.png'});
 await gb.page.getByRole('button',{name:'Filmstrip'}).click();
 await gb.page.mouse.move(830,10);
 await gb.page.screenshot({path:shots+'/meet-lesson-landscape.png',animations:'disabled'});
 await ga.page.evaluate(uid=>window.fixtureRemote(uid,'video',true),hostId);
 await ga.page.screenshot({path:shots+'/meet-sidebar-portrait.png',fullPage:true});
 assert.equal(await ga.page.locator('.side').isVisible(),false);
 assert.equal(await ga.page.getByRole('button',{name:'Filmstrip'}).getAttribute('aria-pressed'),'true');
 await ga.page.getByRole('button',{name:'Chat with everyone',exact:true}).click();
 assert.equal(await ga.page.getByRole('button',{name:'Send'}).innerText(),'');
 await ga.page.keyboard.press('Escape');
 assert.equal(await ga.page.getByRole('textbox',{name:'Message everyone'}).isVisible(),false);
 const shareAudio=t.getByRole('button',{name:'Offer source sound in the picker'});
 await shareAudio.click();assert.equal(await shareAudio.getAttribute('aria-pressed'),'true');
 await t.getByRole('button',{name:'Share screen',exact:true}).click();await t.locator('.group-screen').waitFor();
 assert.equal(await t.evaluate(()=>window.fixtureCaptureOptions.audio),true);assert.equal(await t.locator('.group-layout-stage').isVisible(),false);
 await doorButton.click();
 await t.getByRole('button',{name:'Close door',exact:true}).click();
 await t.getByText(/Closing · blocking new joins/).waitFor();
 rows.get(mid).payload.door.issuedUntil=Math.floor(Date.now()/1000)-1;
 await t.getByText('New joins are blocked',{exact:true}).waitFor();
 await gc.page.goto(shared);await gc.page.getByText(/teacher has closed the meeting/).waitFor();
 assert.equal((await endpoint({id:mid,action:'video-token',device:dev})).status,403);
 await t.getByRole('button',{name:'Open door',exact:true}).click();
 await gc.page.getByRole('textbox',{name:'Your name'}).fill('Layla');await gc.page.getByRole('button',{name:'Join',exact:true}).click();await gc.page.getByText('Call connected.',{exact:true}).waitFor();
 assert.equal((await endpoint({id:mid,action:'enter',invite:new URL(shared).hash.slice(1),device:'c'.repeat(64),name:'Fifth person'})).status,409);
 await t.getByRole('button',{name:'End lesson',exact:true}).click();await ga.page.getByText('This group lesson has ended.').waitFor();
 assert.equal((await endpoint({id:mid,action:'enter',invite:new URL(shared).hash.slice(1),device:dev,name:'Aisha'})).status,410);
 console.log('Meet classroom: one link, signed-in and guest waiting, deny before entry, same-call group promotion, local layouts, closed, open, fourth-seat cap, end');
 delete env.CLASSROOM_AD_HOC_MAX_MINUTES;
 const bid='acd1bb83-aba6-4bc0-9329-2609af4a0a36';bookings.set(bid,{id:bid,teacher_id:teacher,status:'confirmed',starts_at:new Date(Date.now()-60000).toISOString(),ends_at:new Date(Date.now()+44*60000).toISOString()});
 const bookingUrl=origin+'/classroom/index.html?room='+bid.replaceAll('-','');
 assert.equal((await endpoint({id:bid,action:'booking-route'})).d.managed,false);
 assert.equal((await endpoint({id:bid,action:'booking-open'},'teacher-fixture')).status,403);
 for(const [role,type] of [['teacher','teacher'],['student','booked-student']]){
   const normal=await ctx(type,{width:1280,height:800});
   await normal.page.goto(bookingUrl+'&role='+role);await normal.page.locator('body.inroom.as-'+role).waitFor();
   assert.equal(await normal.page.locator('.group-entry,.group-managed').count(),0);await normal.c.close();
 }
 assert.equal(rows.has(bid),false);
 console.log('Ad-hoc Meet enabled for the named admin; their same booked links still use legacy 1:1 for both roles.');
 env.CLASSROOM_MEET_BOOKINGS='true';
 assert.equal((await endpoint({id:bid,action:'booking-route'})).d.managed,true);
 env.CLASSROOM_MEET_V2='false';
 assert.equal((await endpoint({id:bid,action:'booking-route'})).d.managed,false);
 env.CLASSROOM_MEET_V2='true';
 const blocked=await ctx('teacher',{width:1280,height:800},{failManagedOpen:true});
 await blocked.page.goto(bookingUrl+'&role=teacher');await blocked.page.getByText('Meeting service unavailable',{exact:true}).waitFor();
 assert.equal(await blocked.page.locator('body.inroom').count(),0);
 assert.equal(await blocked.page.evaluate(()=>window.fixtureBroadcasts.length),0);await blocked.c.close();
 const bh=await ctx('teacher',{width:1440,height:900}), bs=await ctx('booked-student',{width:390,height:844});
 await bh.page.goto(bookingUrl+'&role=teacher');await bh.page.getByRole('button',{name:/^Meeting door/}).waitFor();
 assert.equal(rows.get(bid).payload.door.capacity,1);assert.equal(await bh.page.evaluate(()=>window.fixtureBroadcasts.length),0);
 await bs.page.goto(bookingUrl+'&role=student');await bs.page.getByRole('textbox',{name:'Your name'}).fill('Booked guest');await bs.page.getByRole('button',{name:'Ask to join'}).click();
 await bh.page.getByRole('button',{name:/Meeting door.*1 waiting/}).click();
 await bh.page.getByRole('button',{name:'Admit Booked guest'}).waitFor();assert.equal(await bs.page.locator('#frame').isVisible(),false);
 await bh.page.getByRole('button',{name:'Admit Booked guest'}).click();await bs.page.getByText('Teacher connected',{exact:true}).waitFor();
 await bh.page.getByRole('button',{name:'Start call',exact:true}).click();await bs.page.getByText('Call connected.',{exact:true}).waitFor();
 assert.equal(rooms.get('group-'+bid.replaceAll('-','')).config.max_participants,2);assert.equal(ledger.get('group-'+bid.replaceAll('-','')).reserved_pm,2*rows.get(bid).payload.minutes);assert.equal(await bh.page.getByRole('checkbox',{name:'Allow more students'}).isDisabled(),true);
 assert.equal(await bs.page.evaluate(()=>window.fixtureBroadcasts.length),0);
 await bh.page.getByRole('button',{name:'End lesson',exact:true}).click();await bs.page.getByText('This group lesson has ended.').waitFor();
 const expandId='452ad25a-2136-4eea-91de-b6dd07ad0cce';bookings.set(expandId,{...bookings.get(bid),id:expandId});
 const expanded=await endpoint({id:expandId,action:'booking-open'},'teacher-fixture');assert.equal(expanded.status,200);
 assert.equal((await endpoint({id:expandId,mode:'teacher',action:'seats',expand:true},'teacher-fixture')).status,200);
 assert.equal((await endpoint({id:expandId,mode:'teacher',action:'door',door:'open'},'teacher-fixture')).status,200);
 assert.equal((await endpoint({id:expandId,action:'enter',booking:true,device:'e'.repeat(64),name:'First student'})).d.join,'admitted');
 assert.equal((await endpoint({id:expandId,mode:'teacher',action:'start-video'},'teacher-fixture')).status,200);
 const stroke={t:'ann',key:'fixture',items:[{k:'pen',p:[[0,0],[1,1]]}]};
 let epoch=rows.get(expandId).payload.epoch;
 assert.equal((await endpoint({id:expandId,mode:'teacher',action:'sync',epoch,events:[{t:'misc',sd:true}]},'teacher-fixture')).d.state.studentDraw,true);
 assert.equal((await endpoint({id:expandId,action:'sync',device:'e'.repeat(64),epoch,events:[stroke]})).d.state.ink.fixture.length,1);
 assert.equal(rooms.get('group-'+expandId.replaceAll('-','')).config.max_participants,4);
 assert.equal((await endpoint({id:expandId,action:'enter',booking:true,device:'f'.repeat(64),name:'Second student'})).d.join,'admitted');
 assert.equal((await endpoint({id:expandId,action:'sync',device:'e'.repeat(64),epoch,events:[{...stroke,items:[]}]})).d.state.ink.fixture.length,1);
 assert.equal((await endpoint({id:expandId,mode:'teacher',action:'seats',expand:false},'teacher-fixture')).status,409);
 delete env.CLASSROOM_MEET_BOOKINGS;
 assert.equal((await endpoint({id:expandId,action:'video-token',booking:true,device:'e'.repeat(64)})).status,503);
 assert.equal((await endpoint({id:expandId,action:'booking-route'})).d.managed,false);
 assert.equal((await endpoint({id:expandId,mode:'teacher',action:'end'},'teacher-fixture')).status,200);
 assert.deepEqual(errors,[]);console.log('Booked 1:1: old links routed through the common door, one student by default, no legacy broadcasts');
 }
 }
}finally{await browser.close();await Promise.all([new Promise(r=>server.close(r)),new Promise(r=>missingGateway.close(r))]);globalThis.fetch=fetch0;}
