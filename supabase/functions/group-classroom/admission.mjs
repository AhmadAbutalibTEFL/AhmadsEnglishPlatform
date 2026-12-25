import { groupError } from './state.mjs';

export const DOORS = new Set(['open', 'waiting', 'closed']);
const MAX_PENDING = 12;
const MAX_DECLINES = 24;
const HOLD = 5 * 60_000;
export const JOIN_WINDOW_SECONDS=20;
export const newDoor = (hash, capacity) => ({ mode:'waiting', hash, capacity, pending:[], declined:[] });
export function guestName(value) {
  return typeof value === 'string' ? value.replace(/[\p{Cc}\p{Cf}]/gu, '').trim().slice(0,48) : '';
}
function prune(d,now){
  d.pending=d.pending.filter(p=>p.until>now);
  d.declined=d.declined.filter(p=>p.until>now);
}
function allocate(s,request,now){
  if(s.invites.length>=s.door.capacity)throw groupError('This meeting is full.',409);
  const seat={id:request.id,num:s.invites.length+1,device:request.device,name:request.name,seen:now};
  s.invites.push(seat);
  if(s.invites.length>1)s.studentDraw=false;
  s.door.pending=s.door.pending.filter(p=>p.id!==seat.id);
  return seat;
}
export function enter(s,device,invite,name,now,isBooking){
  const d=s.door;prune(d,now);
  if(isBooking!==!!s.booking || (!isBooking && (!invite || invite!==d.hash))) throw groupError('This meeting link is not active.',403);
  if(d.mode==='closed')return {join:'closed'};
  if(d.declined.some(p=>p.device===device))return {join:'declined'};
  const existing=s.invites.find(p=>p.device===device);
  if(existing)return {join:'admitted'};
  const pending=d.pending.find(p=>p.device===device);
  if(!pending&&!guestName(name))return {join:'name',mode:d.mode};
  if(d.mode==='open'){
    allocate(s,pending||{id:crypto.randomUUID(),device,name:guestName(name)},now);
    return {join:'admitted'};
  }
  if(!pending){
    if(d.pending.length>=MAX_PENDING)throw groupError('Too many people are waiting. Try again shortly.',429);
    d.pending.push({id:crypto.randomUUID(),device,name:guestName(name),until:now+HOLD});
  }
  return {join:'waiting'};
}
export function changeDoor(d,mode){
  if(!DOORS.has(mode))throw groupError('Choose Open, Waiting room or Closed.',400);
  d.mode=mode;
}
export function decide(s,id,admit,now){
  const d=s.door;prune(d,now);
  if(d.mode!=='waiting')throw groupError('Switch to Waiting room to review requests.',409);
  const p=d.pending.find(x=>x.id===id);
  if(!p)throw groupError('This request is no longer waiting.',409);
  if(admit)allocate(s,p,now);
  else {
    d.pending=d.pending.filter(x=>x!==p);
    d.declined.push({device:p.device,until:Math.min(s.expires,now+HOLD)});
    if(d.declined.length>MAX_DECLINES)d.declined.shift();
  }
}
export function setCapacity(s,expand){
  if(!s.booking||s.door.frozen)throw groupError('Choose group expansion before starting the call.',409);
  const next=expand?3:1;
  if(s.invites.length>next)throw groupError('More than one student is already admitted.',409);
  s.door.capacity=next;
}
export function admittedSeat(s,device){
  const seat=s.invites.find(p=>p.device===device);
  if(!seat)throw groupError('Wait until you are admitted to the meeting.',403);
  return seat;
}
export function doorView(s,teacher,now){
  const d=s.door;
  return { mode:d.mode, closing:d.mode==='closed'&&(d.issuedUntil||0)*1000>now, capacity:d.capacity, ...(teacher?{ frozen:!!d.frozen,pending:d.pending.filter(p=>p.until>now).map(({id,name})=>({id,name})) }:{}) };
}
