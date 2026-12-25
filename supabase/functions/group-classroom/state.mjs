// Pure state rules shared by the Edge Function and the offline tests.
export const CAP = 4;
export const PLAN = new Set([30, 45, 50, 60]);
export const PRESENCE = 9000;
const MAX_EVENTS = 1500;
const PUBLIC_EST_PANELS = 16;
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const bounded = (v, low, high) => Number.isFinite(v) && v >= low && v <= high;
const int = (v, low, high) => Number.isInteger(v) && bounded(v, low, high);
const path = x => x && ['stage','widgets','overlays'].includes(x.r) && Array.isArray(x.p) && x.p.length <= 16 && x.p.every(n=>int(n,0,500));
const point = p => Array.isArray(p)&&p.length===2&&p.every(n=>bounded(n,-1,2));
function annotation(x){
  if(!x||typeof x!=="object")return null;
  const k=x.k,c=typeof x.c==="string"&&/^(#[a-fA-F0-9]{3,8}|[a-zA-Z]{3,20})$/.test(x.c)?x.c:"#ffffff";
  const s=bounded(x.s,1,60)?x.s:4,fx=bounded(x.fx,0,10**14)?x.fx:null;
  const base={k,c,s,fx};
  if(k==="pen"||k==="hl")return Array.isArray(x.p)&&x.p.length>0&&x.p.length<=600&&x.p.every(point)?{...base,p:x.p}:null;
  if(["line","arrow","rect","ell"].includes(k))return point(x.a)&&point(x.b)?{...base,a:x.a,b:x.b}:null;
  if(k==="text")return point(x.a)&&bounded(x.f,6,180)&&typeof x.t==="string"&&x.t.length<=250?{...base,a:x.a,f:x.f,t:x.t}:null;
  if(k==="stamp")return point(x.a)&&bounded(x.z,1,180)&&typeof x.i==="string"&&/^[\p{L}\p{N}_.\-\u200d\ufe0f\p{Extended_Pictographic}]{1,36}$/u.test(x.i)?{...base,a:x.a,z:x.z,i:x.i}:null;
  return null;
}
export const groupError = (message, status) => Object.assign(new Error(message), {status});
export const initial = (minutes, start, expires, invites) => ({minutes,start,expires,epoch:0,seq:0,events:[],nav:null,teacherSeen:start,invites,theme:null,board:'slides',est:{scroll:0,step:0,open:[0,1],answer:null,practice:0},stars:0,ink:{},video:null});
export const isOnline = (seen, now) => Number.isFinite(seen) && now - seen < PRESENCE;
export const videoNeed = (minutes) => PLAN.has(minutes) ? CAP * minutes : null;
export function seatFor(s, hash, device, now, allowClaim) {
  const x = s.invites.find(a => a.hash === hash);
  if (!x || now >= s.expires) throw groupError('This invitation is not active.', 403);
  if (!x.device && allowClaim) x.device = device;
  if (!x.device || x.device !== device) throw groupError('This seat is already in use. Reopen the invitation in the original browser.', 409);
  return x;
}
function safeEvent(m) {
  const t=m?.t;
  if (t==='go'||t==='lesson') return int(m.L,0,30)&&int(m.i,0,150)&&int(m.seed,0,4294967295)?{t,L:m.L,i:m.i,seed:m.seed}:null;
  if (t==='p'||t==='c') {
    if(!path(m.pt)||!bounded(m.x,-4000,6000)||!bounded(m.y,-4000,6000)||!(m.seed==null||int(m.seed,0,4294967295))) return null;
    if(t==='p'&&!['pointerdown','pointerup','pointercancel','pointermove'].includes(m.e)) return null;
    return {t,pt:m.pt,x:m.x,y:m.y,seed:m.seed??null,...(t==='p'?{e:m.e,d:m.d===1?1:0}:{})};
  }
  if(t==='i') return path(m.pt)&&typeof m.v==='string'&&m.v.length<=300?{t,pt:m.pt,v:m.v}:null;
  if(t==='s') return bounded(m.top,0,1)?{t,top:m.top}:null;
  if(t==='ann') return typeof m.key==='string'&&/^[a-zA-Z0-9:_-]{1,60}$/.test(m.key)&&Array.isArray(m.items)&&m.items.length<=90&&JSON.stringify(m.items).length<=16000?{t,key:m.key,items:m.items.map(annotation).filter(Boolean)}:null;
  if(t==='theme') return {t,l:!!m.l};
  if(t==='star') return {t};
  if(t==='misc') return {t,sd:!!m.sd};
  if(t==='tool'&&['wheel','timer','dice','score','light','zoom','slides','laser','spot','curtain'].includes(m.w)) return {t,w:m.w};
  if(t==='board'&&['slides','est'].includes(m.board)) return {t,board:m.board};
  if(t==='est-scroll'&&bounded(m.scroll,0,1)) return {t,scroll:m.scroll};
  if(t==='est-toggle'&&int(m.item,0,PUBLIC_EST_PANELS-1)) return {t,item:m.item};
  if(t==='est-practice'&&int(m.item,0,3)) return {t,item:m.item};
  if(t==='est-step'&&int(m.step,0,4)) return {t,step:m.step};
  if(t==='est-answer'&&int(m.answer,0,3)) return {t,answer:m.answer};
  if(t==='hand') return {t,on:!!m.on};
  if(t==='lower-hand'&&typeof m.seat==='string'&&uuid.test(m.seat)) return {t,seat:m.seat};
  return null;
}
export function append(s, messages, principal, epoch, now) {
  if (!Array.isArray(messages)||messages.length>50) throw groupError('Invalid classroom update.',400);
  const isTeacher=principal==='teacher';
  if (epoch!==s.epoch) return;
  for (const incoming of messages) {
    const m=safeEvent(incoming);
    if(!m) continue;
    if(!isTeacher&&m.t==='hand') {const seat=s.invites.find(x=>x.id===principal); if(seat) seat.hand=m.on; continue;}
    if(!isTeacher&&!(m.t==='ann'&&s.booking&&s.invites.length===1&&s.studentDraw))continue;
    if(m.t==='misc'){if(isTeacher&&s.booking&&s.invites.length<=1)s.studentDraw=m.sd;continue;}
    if(m.t==='lower-hand'){const seat=s.invites.find(x=>x.id===m.seat);if(seat)seat.hand=false;continue;}
    if(m.t==='board') {s.board=m.board;s.epoch++;continue;}
    if(m.t==='est-scroll') {if(s.board==='est') s.est.scroll=m.scroll;continue;}
    if(m.t==='est-step') {if(s.board==='est') {s.est.step=m.step;s.est.scroll=0;s.est.answer=null;}continue;}
    if(m.t==='est-practice') {if(s.board==='est'&&s.est.step===4){s.est.practice=m.item;s.est.answer=null;s.est.scroll=0;}continue;}
    if(m.t==='est-answer') {if(s.board==='est') s.est.answer=m.answer;continue;}
    if(m.t==='est-toggle') {if(s.board==='est') {const k=s.est.open.indexOf(m.item);if(k<0)s.est.open.push(m.item);else s.est.open.splice(k,1);}continue;}
    if(m.t==='go'||m.t==='lesson') {s.epoch++;s.nav=m;s.events=[];continue;}
    if(m.t==='theme') {s.theme=m.l;continue;}
    if(m.t==='star') {s.stars=Math.min(10,s.stars+1);continue;}
    if(m.t==='ann') {if(Object.keys(s.ink).length<24||Object.hasOwn(s.ink,m.key)){s.ink[m.key]=m.items;if(!isTeacher)s.studentInkVersion=(s.studentInkVersion||0)+1;}continue;}
    if(s.events.length>=MAX_EVENTS) continue;
    s.events.push({...m, n:++s.seq, who:principal});
  }
}
export function view(row, principal, now) {
  const s=row.payload;
  const t=principal==='teacher';
  return {id:row.id,you:principal,now,ended:row.ended,start:s.start,expires:s.expires,minutes:s.minutes,
    teacherOnline:isOnline(s.teacherSeen,now), epoch:s.epoch, nav:s.nav, events:s.events, theme:s.theme, board:s.board, ink:s.ink, est:s.est, stars:s.stars,
    studentInkVersion:s.studentInkVersion||0,oneToOneDrawing:!!s.booking&&s.invites.length<=1,studentDraw:!!s.booking&&s.invites.length===1&&!!s.studentDraw,
    video:!!s.video && !row.ended, videoTeacherId:s.video?.teacherId??null,
    seats:s.invites.map(x=>({id:x.id,num:x.num,...(s.door?{name:x.name}:{}),online:isOnline(x.seen,now),hand:!!x.hand,...(t?{used:!!x.device}:{})}))};
}
export const isId = v => typeof v==='string' && uuid.test(v);
