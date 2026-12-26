// Private group pilot. Deploy separately after review; both pilot flags default to off.
// Per-seat invites never pass through the 1:1 public broadcast channel.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { append, CAP, groupError as fail, initial, isId, isOnline, PLAN, seatFor, videoNeed, view } from "./state.mjs";
import { admittedSeat, changeDoor, decide, doorView, enter, JOIN_WINDOW_SECONDS, newDoor, setCapacity } from "./admission.mjs";
const env = (k:string) => Deno.env.get(k) ?? "";
const cors = { "Access-Control-Allow-Origin":"*", "Access-Control-Allow-Headers":"authorization, apikey, x-client-info, content-type", "Access-Control-Allow-Methods":"POST, OPTIONS", "Cache-Control":"no-store" };
const reply = (b:unknown,status=200) => new Response(JSON.stringify(b),{status,headers:{...cors,"Content-Type":"application/json"}});
const secretPattern = /^[0-9a-f]{64}$/;
const random = () => Array.from(crypto.getRandomValues(new Uint8Array(32)),byte=>byte.toString(16).padStart(2,"0")).join("");
const hex = async (secret:string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(secret))),byte=>byte.toString(16).padStart(2,"0")).join("");
const callName = (id:string) => "group-"+id.replaceAll("-", "");
const meetMode = () => env("CLASSROOM_MEET_V2") === "true";
const bookedMeet = () => meetMode() && env("CLASSROOM_MEET_BOOKINGS") === "true";
function adHocLengths(){
  const setting=env("CLASSROOM_AD_HOC_MAX_MINUTES");
  if(!setting)return Array.from(PLAN);
  const max=Number(setting);
  if(!PLAN.has(max))throw fail("The room length limit is not available.",503);
  return Array.from(PLAN).filter(n=>n<=max);
}
const day = (n:number) => new Date(n).toISOString();
function videoEnabled(){const paid=env("DAILY_ALLOW_PAID");return env("GROUP_PILOT_DAILY_ENABLED")==="true" && (paid==="" || paid==="false") && !!env("DAILY_API_KEY");}
function groupView(row:any,principal:string,now:number){
  const s=view(row,principal,now), enabled=videoEnabled();
  return {...s,...(row.payload.door?{door:doorView(row.payload,principal==="teacher",now),booking:!!row.payload.booking}:{}),video:s.video&&enabled,mediaEnabled:enabled,videoEnabled:principal==="teacher"&&enabled};
}
function services(){let key=env("SUPABASE_SERVICE_ROLE_KEY");if(!key){const o=JSON.parse(env("SUPABASE_SECRET_KEYS")||"{}"); key=o.default||Object.values(o)[0];}if(!key)throw fail("Groups are not enabled yet.",503);return createClient(env("SUPABASE_URL"),key);}
const open = (row:any,now:number) => !!row && !row.ended && now < Date.parse(row.expires_at);
async function teacher(req:Request){
  const auth=req.headers.get("Authorization")||"";
  if(!auth.startsWith("Bearer ")) throw fail("Sign in as the pilot teacher first.",403);
  const sb=createClient(env("SUPABASE_URL"),env("SUPABASE_ANON_KEY"),{global:{headers:{Authorization:auth}}});
  const {data,error}=await sb.auth.getUser();
  if(error||!data.user||data.user.id!==env("GROUP_PILOT_TEACHER_ID"))throw fail("Group lessons are currently an invite-only teacher pilot.",403);
  const a=await sb.rpc("is_admin");
  if(a.error||a.data!==true) throw fail("This teacher is not enabled for the pilot.",403);
  return data.user.id;
}
async function jsonBody(req:Request){
  const reader=req.body?.getReader(); if(!reader) throw fail("Missing classroom request.",400);
  let count=0;const decoder=new TextDecoder();let text="";
  try {for(;;){const {done,value}=await reader.read();if(done)break;count+=value.length;if(count>68000){await reader.cancel();throw fail("Classroom update is too large.",413);}text+=decoder.decode(value,{stream:true});}text+=decoder.decode();}finally{reader.releaseLock();}
  try {const o=JSON.parse(text);if(!o||Array.isArray(o)||typeof o!=="object")throw new Error();return o;}catch{throw fail("Invalid classroom request.",400);}
}
const api= (path:string,method="GET",body?:unknown) => fetch("https://api.daily.co/v1/"+path,{method,headers:{Authorization:"Bearer "+env("DAILY_API_KEY"),"Content-Type":"application/json"},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(9000)});
async function trackedMinutes(now:number){
  const d=new Date(now);const first=Math.floor(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1)/1000);
  let after="", seconds=0;
  // Do not use a partial, malformed or unavailable provider meter to authorize video.
  for(let page=0;page<20;page++){
    const r=await api("meetings?limit=100&timeframe_start="+first+(after?"&starting_after="+encodeURIComponent(after):""));
    if(!r.ok)throw fail("Could not check the free video balance. The shared classroom still works.",503);
    const o=await r.json();if(!Array.isArray(o?.data))throw fail("Video balance is unavailable.",503);
    for(const m of o.data){
      if(!Array.isArray(m?.participants))throw fail("Video balance is unavailable.",503);
      for(const p of m.participants){const duration=Number(p.duration);const joined=Number(p.join_time);
        if((!Number.isFinite(duration)||duration<=0)&&m.ongoing){if(!Number.isFinite(joined)||joined<=0)throw fail("Video balance is unavailable.",503);seconds+=Math.max(0,now/1000-joined);}
        else if(Number.isFinite(duration)&&duration>=0)seconds+=duration;else throw fail("Video balance is unavailable.",503);
      }
    }
    if(o.data.length<100)return Math.ceil(seconds/60);
    const cursor=o.data.at(-1)?.id;if(typeof cursor!=="string"||cursor===after)break;after=cursor;
  }
  throw fail("Could not finish checking the free video balance.",503);
}
async function load(db:any,id:string){const r=await db.from("classroom_group_pilot").select("id,owner_id,expires_at,ended,version,payload").eq("id",id).maybeSingle();if(r.error)throw fail("The classroom is unavailable. Try again.",503);if(!r.data)throw fail("This classroom has ended or does not exist.",410);return r.data;}
async function save(db:any,row:any){const r=await db.from("classroom_group_pilot").update({payload:row.payload,ended:row.ended,version:row.version+1}).eq("id",row.id).eq("version",row.version).select("version").maybeSingle();if(r.error)throw fail("The classroom is unavailable. Try again.",503);return !!r.data;}
async function flipVideo(db:any,id:string,owner:string,now:number){
  if(!videoEnabled())throw fail("Group video is off for the pilot. You can still share slides.",503);
  let row=await load(db,id);let s=row.payload;
  const enforceLength=()=>{if(!s.booking&&s.door&&!adHocLengths().includes(s.minutes))throw fail("This room is longer than the allowed limit. End it and choose a shorter room.",409);};
  enforceLength();
  if(s.door&&!s.door.frozen){
    if(!open(row,now)||!s.invites.some((x:any)=>isOnline(x.seen,now)))throw fail("Wait for a student before starting video.",409);
    s.door.frozen=true;
    if(!await save(db,row))throw fail("Meeting updated. Try Start call again.",409);
    row=await load(db,id);s=row.payload;enforceLength();
  }
  const exp=Math.floor(s.expires/1000);
  if(!open(row,now)||!s.invites.some((x:any)=>isOnline(x.seen,now)))throw fail("Wait for a student before starting video.",409);
  if(s.video)return;
  if(exp-now/1000<=20 || new Date(s.expires).getUTCMonth()!==new Date(s.start).getUTCMonth())throw fail("This room is too near the lesson or monthly cut-off for a new call.",409);
  const name=callName(id),cap=s.door?s.door.capacity+1:CAP,need=s.door?cap*s.minutes:videoNeed(s.minutes);
  if(!need||!Number.isInteger(need)||cap<2||cap>CAP||!Number.isInteger(exp))throw fail("The room has no valid video reservation.",503);
  const reported=await trackedMinutes(now);
  if(!videoEnabled())throw fail("Group video is off.",503);
  // Same ledger and transaction lock as the deployed v9 1:1 call path. Full class time x four seats even when joining late.
  const {data,error}=await db.rpc("classroom_reserve",{p_teacher:owner,p_booking:s.booking||null,p_room:name,p_planned_min:s.minutes,p_expires:day(s.expires),p_need_pm:need,p_global_cap:9000,p_daily_pm:reported});
  if(error||!data||data.ok!==true)throw fail("Not enough verified free video minutes for all seats. The lesson still works without video.",409);
  const ledger=await db.from("classroom_sessions").select("teacher_id,expires_at,reserved_pm,status").eq("room",name).eq("status","open").maybeSingle();
  if(ledger.error||ledger.data?.teacher_id!==owner||ledger.data?.reserved_pm!==need||Date.parse(ledger.data?.expires_at)!==s.expires)throw fail("Could not verify the full video reservation.",503);
  if(!open(await load(db,id),Date.now())||!videoEnabled())throw fail("Video is no longer available for this room.",409);
  // Admit a single connection per issued identity AND verify the provider's limits before giving anyone a token.
  let r=await api("rooms","POST",{name,privacy:"private",properties:{max_participants:cap,enable_chat:false,enable_screenshare:true,enable_adaptive_simulcast:true,exp,eject_at_room_exp:true,enforce_unique_user_ids:true}});
  if(r.status===400)r=await api("rooms/"+name);
  if(!r.ok)throw fail("The video provider did not accept the four-seat room. No video tokens issued.",503);
  const daily=await r.json(),c=daily?.config;
  // Daily can omit the default room-level screen-share setting even when the request enabled it.
  // The signed participant token, not that room setting, grants the teacher screen tracks and denies them to guests.
  const unexpected=[
    ["room identity",daily?.name!==name||daily?.privacy!=="private"||typeof daily?.url!=="string"||!/^https:\/\/[a-z0-9-]+\.daily\.co\/group-[a-f0-9]{32}$/i.test(daily.url)],
    ["seat cap",c?.max_participants!==cap], ["hard expiry",c?.exp!==exp||c?.eject_at_room_exp!==true],
    ["unique identities",c?.enforce_unique_user_ids!==true], ["adaptive simulcast",c?.enable_adaptive_simulcast!==true],
    ["screen-share setting",c?.enable_screenshare!==undefined&&c.enable_screenshare!==true],
    ["recording setting",c?.enable_recording&&c.enable_recording!=="off"],
  ].filter(([,invalid])=>invalid).map(([field])=>field);
  if(unexpected.length){
    console.warn("Group room configuration rejected:",unexpected.join(", "));
    throw fail("The provider did not confirm the required video limits. No video tokens issued.",503);
  }
  for(let i=0;i<8;i++){
    const fresh=await load(db,id);if(!open(fresh,Date.now())||!videoEnabled()){await api("rooms/"+name,"DELETE");throw fail("This lesson ended.",410);}
    if(fresh.payload.video)return;
    fresh.payload.video={url:daily.url,exp,teacherId:crypto.randomUUID()};if(await save(db,fresh))return;
  }
  throw fail("Video was reserved but could not be opened. Try again.",503);
}
async function videoToken(row:any,principal:string,joinUntil?:number){
  if(!videoEnabled()||!open(row,Date.now())||!row.payload.video)throw fail("Group video has not started.",409);
  const isT=principal==="teacher";
  const seat=row.payload.invites.find((x:any)=>x.id===principal);
  const {exp:roomExpiry,url,teacherId}=row.payload.video;const exp=joinUntil??roomExpiry;
  // Short admission passes limit entry only. An explicit token ejection setting overrides room ejection.
  const r=await api("meeting-tokens","POST",{properties:{room_name:callName(row.id),exp,...(joinUntil===undefined?{eject_at_token_exp:true}:{}),is_owner:false,user_id:isT?teacherId:principal,user_name:isT?"Teacher":(seat.name||"Student "+seat.num),enable_screenshare:isT,permissions:{canSend:isT?["audio","video","screenVideo","screenAudio"]:["audio","video"],canAdmin:false},start_audio_off:true,start_video_off:true}});
  if(!r.ok)throw fail("Video could not connect.",503);const d=await r.json();if(typeof d.token!=="string")throw fail("Video could not connect.",503);
  return {url,token:d.token,exp};
}
// Existing BookMyClass URLs carry an opaque 128-bit booking ID. Keep the same URL, but
// don't use the old broadcast transport for migrated books. Never return booking details to students.
async function lookupBooking(db:any,id:string){
  const r=await db.from("bookings").select("id,teacher_id,status,starts_at,ends_at").eq("id",id).maybeSingle();
  if(r.error)throw fail("Could not check this meeting link.",503);
  return r.data;
}
async function bookingOpen(db:any,b:any,req:Request){
  const owner=await teacher(req),book=await lookupBooking(db,b.id);
  if(!book||book.teacher_id!==owner||book.status!=="confirmed")throw fail("This booking does not belong to you or is no longer confirmed.",403);
  const now=Math.floor(Date.now()/1000)*1000,start=Date.parse(book.starts_at),finish=Date.parse(book.ends_at);
  const exp=Math.floor((finish+5*60_000)/1000)*1000;
  const minutes=Math.ceil((exp-now)/60_000);
  if(!Number.isInteger(minutes)||minutes<1||minutes>125||now<start-15*60_000)throw fail("Open this classroom near the scheduled lesson time.",409);
  const found=await db.from("classroom_group_pilot").select("id").eq("id",b.id).maybeSingle();
  if(found.error)throw fail("Could not open this classroom.",503);
  if(found.data){const existing=await load(db,b.id);if(!open(existing,now)||existing.owner_id!==owner||existing.payload.booking!==b.id)throw fail("This classroom has ended.",410);return {id:b.id,state:groupView(existing,"teacher",now)};}
  const s={...initial(minutes,now,exp,[]),booking:b.id,door:newDoor(null,1)};
  const r=await db.rpc("classroom_group_create",{p_id:b.id,p_owner:owner,p_exp:day(exp),p_payload:s});
  if(r.error||r.data!==true)throw fail("Finish your other lesson or try again in this tab.",409);
  return {id:b.id,state:groupView({id:b.id,ended:false,payload:s},"teacher",now)};
}
Deno.serve(async(req:Request)=>{
  if(req.method==="OPTIONS")return new Response(null,{headers:cors});
  if(req.method!=="POST")return reply({error:"POST only"},405);
  try{
    const b=await jsonBody(req),a=b.action;
    if(a==="booking-route"&&(!bookedMeet()||!isId(env("GROUP_PILOT_TEACHER_ID"))))return reply({managed:false});
    if(!isId(env("GROUP_PILOT_TEACHER_ID")))throw fail("Groups are not enabled yet.",503);
    const db=services();
    if(a==="booking-route"){
      if(!isId(b.id))throw fail("Invalid booking link.",400);
      const book=await lookupBooking(db,b.id);
      return reply({managed:!!book&&book.teacher_id===env("GROUP_PILOT_TEACHER_ID")});
    }
    if(a==="booking-open"){
      if(!bookedMeet()||!isId(b.id))throw fail("This classroom isn't available.",403);
      return reply(await bookingOpen(db,b,req));
    }
    if((a==="enabled"||a==="create")&&!videoEnabled())throw fail("Group calls are not enabled yet.",503);
    if(a==="enabled"){
      const owner=await teacher(req);
      const {data,error}=await db.from("classroom_group_pilot").select("id").eq("owner_id",owner).eq("ended",false).gt("expires_at",day(Date.now())).maybeSingle();
      if(error)throw fail("Groups are not enabled yet.",503);return reply({enabled:true,active:data?.id??null,meet:meetMode(),...(meetMode()?{lengths:adHocLengths()}:{})});
    }
    if(a==="create"){
      const owner=await teacher(req),now=Math.floor(Date.now()/1000)*1000;
      if(!PLAN.has(b.minutes)||!Number.isInteger(b.count)||b.count<1||b.count>=CAP)throw fail("Choose 1 to 3 students and a listed length.",400);
      const id=crypto.randomUUID(),expires=now+b.minutes*60000;
      if(meetMode()){
        if(!adHocLengths().includes(b.minutes))throw fail("Choose a room length within the available limit.",409);
        const code=random(),s={...initial(b.minutes,now,expires,[]),door:newDoor(await hex(code),b.count)};
        const r=await db.rpc("classroom_group_create",{p_id:id,p_owner:owner,p_exp:day(expires),p_payload:s});
        if(r.error||r.data!==true)throw fail("Finish your other meeting before opening a new one.",409);
        return reply({id,link:code,state:groupView({id,ended:false,payload:s},"teacher",now)});
      }
      const invites=await Promise.all(Array.from({length:b.count},async(_,i)=>{const token=random();return {id:crypto.randomUUID(),num:i+1,hash:await hex(token),token};}));
      const s=initial(b.minutes,now,expires,invites.map(({token,...x})=>x));
      const r=await db.rpc("classroom_group_create",{p_id:id,p_owner:owner,p_exp:day(expires),p_payload:s});
      if(r.error)throw fail("Could not create the classroom.",503);if(r.data!==true)throw fail("Finish your other group lesson before opening a new one.",409);
      return reply({id,invites:invites.map(x=>({num:x.num,token:x.token})),state:groupView({id,ended:false,payload:s},"teacher",now)});
    }
    if(!isId(b.id))throw fail("Invalid classroom link.",400);
    if(!["sync","end","start-video","video-token","leave","door","enter","decide","seats"].includes(a))throw fail("Invalid classroom action.",400);
    const isT=b.mode==="teacher";
    let owner="", invite="", device="";
    if(isT) owner=await teacher(req);
    else {
      if(!["sync","video-token","leave","enter"].includes(a))throw fail("Only the teacher can do that.",403);
      if(typeof b.device!=="string"||!secretPattern.test(b.device))throw fail("Use your meeting link to join.",403);
      device=await hex(b.device);
      if(typeof b.invite==="string"&&secretPattern.test(b.invite))invite=await hex(b.invite);
    }
    for(let i=0;i<12;i++){
      const now=Date.now(),row=await load(db,b.id),s=row.payload;
      if(isT&&row.owner_id!==owner)throw fail("You do not own this classroom.",403);
      if(!open(row,now))throw fail("This group lesson has ended.",410);
      if(s.door&&!meetMode())throw fail("This meeting is not available.",503);
      if(s.booking&&(a==="enter"||a==="video-token"||a==="start-video")){
        if(!bookedMeet())throw fail("This booked meeting is not available.",503);
        const book=await lookupBooking(db,s.booking);
        if(!book||book.teacher_id!==row.owner_id||book.status!=="confirmed")throw fail("This booking is no longer open for joins.",403);
      }
      if(a==="enter"){
        if(isT||!s.door)throw fail("This meeting link is not available.",403);
        const before=JSON.stringify(s.door),size=s.invites.length;
        const outcome=enter(s,device,invite,b.name,now,b.booking===true);
        if((before===JSON.stringify(s.door)&&size===s.invites.length)||await save(db,row))return reply(outcome);
        continue;
      }
      if(a==="door"||a==="decide"||a==="seats"){
        if(!isT||!s.door)throw fail("Only the presenter can manage requests.",403);
        if(a==="door")changeDoor(s.door,b.door);
        else if(a==="seats"){if(typeof b.expand!=="boolean")throw fail("Choose whether to admit extra students.",400);setCapacity(s,b.expand);}
        else {if(typeof b.admit!=="boolean"||!isId(b.requestId))throw fail("Invalid admission decision.",400);decide(s,b.requestId,b.admit,now);}
        if(await save(db,row))return reply({state:groupView(row,"teacher",now)});
        continue;
      }
      const seat=isT?null:s.door?admittedSeat(s,device):seatFor(s,invite,device,now,a==="sync");const principal=isT?"teacher":seat.id;
      if(a==="video-token"){
        let joinUntil:number|undefined;
        if(!isT&&s.door){
          if(s.door.mode==="closed")throw fail("The teacher has closed the meeting to new joins.",403);
          if(!s.video||!videoEnabled())throw fail("The call has not started.",409);
          joinUntil=Math.min(s.video.exp,Math.ceil(now/1000)+JOIN_WINDOW_SECONDS);
          if(joinUntil<=Math.ceil(now/1000))throw fail("The meeting is ending.",410);
          // Reserve the outstanding credential lifetime before calling Daily. A concurrent
          // door change must either block this issuance or account for it when closing.
          s.door.issuedUntil=Math.max(s.door.issuedUntil||0,joinUntil);
          if(!await save(db,row))continue;
        }
        const grant=await videoToken(row,principal,joinUntil);
        const latest=await load(db,row.id);
        if(!open(latest,Date.now())||(!isT&&latest.payload.door?.mode==="closed")||(joinUntil&&joinUntil*1000<=Date.now()))throw fail("The meeting closed before you could join.",409);
        return reply(grant);
      }
      if(a==="start-video"){await flipVideo(db,row.id,owner,now);return reply({ok:true});}
      if(a==="end") row.ended=true;
      if(a==="leave"&&seat){seat.seen=0;seat.hand=false;}
      if(a==="sync"){
        if(isT)s.teacherSeen=now;else seat.seen=now;
        append(s,b.events??[],principal,b.epoch,now);
      }
      const response=groupView(row,principal,now);
      if(a==="end")row.payload={expires:s.expires}; // immediately clear temporary board and invite data
      if(await save(db,row)){
        if(a==="end"&&s.video&&env("DAILY_API_KEY")){try{await api("rooms/"+callName(row.id),"DELETE");}catch{/* fixed provider expiry still closes the call */}}
        return reply({state:response});
      }
      await new Promise(resolve=>setTimeout(resolve,20+i*8+Math.random()*30));
    }
    throw fail("The room is busy. Please try again.",503);
  }catch(e){const err=e as {status?:number,message?:string};return reply({error:err.status?err.message:"The classroom service is temporarily unavailable."},err.status||503);}
});
