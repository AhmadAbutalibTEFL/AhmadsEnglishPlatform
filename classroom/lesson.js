/* Lesson clock. Shows the booked time on the classroom page for both people:
   before the lesson a red countdown, during it "Minute X of Y" with a progress bar, after it red again.
   The times come from the booking when the room code is a booking id (the stable link of a booked lesson),
   or from the lesson the teacher matched. Read-only, nothing is stored. */
(function(){
"use strict";
var SB_URL="https://crtxvqamgksiigfpmxvg.supabase.co",SB_KEY="sb_publishable_yzbx9HqvX-fodzJYbVZLnQ_sx8MS_lf";
var STUDENT_SEES_TIMER=true; /* standard apps (Zoom, LearnCube) show the timer to the teacher only; set false to match */
var $=function(s){return document.querySelector(s)};
var L={sched:null,offset:0,role:null,send:null,room:null,timer:null,warned:{},cancelled:false};
function now(){return Date.now()+L.offset}
function pad(n){return(n<10?"0":"")+n}
function mmss(sec){sec=Math.max(0,Math.floor(sec));var h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;return h?h+":"+pad(m)+":"+pad(s):pad(m)+":"+pad(s)}
function el(){
  var e=$("#lessonTimer");if(e)return e;
  var p=$("#livePill");if(!p)return null;
  e=document.createElement("span");e.id="lessonTimer";e.className="lessontimer";e.hidden=true;
  e.innerHTML='<b class="lt-txt"></b><i class="lt-bar"><u></u></i>';
  p.parentNode.insertBefore(e,p.nextSibling);return e;
}
function render(){
  var e=el();if(!e)return;
  if(L.role==="student"&&!STUDENT_SEES_TIMER){e.hidden=true;return}
  if(L.cancelled){e.hidden=false;e.className="lessontimer off";e.querySelector(".lt-txt").textContent="This lesson was cancelled";e.querySelector(".lt-bar").hidden=true;return}
  var s=L.sched;if(!s){e.hidden=true;return}
  var n=now(),txt,cls,pct=0,bar=false,len=(s.end-s.start)/60000;
  if(n<s.start){cls="before";var d=(s.start-n)/1000;
    txt=d>=86400?"Lesson on "+new Date(s.start).toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short"})+" "+pad(new Date(s.start).getHours())+":"+pad(new Date(s.start).getMinutes()):"Starts in "+mmss(d)}
  else if(n<s.end){var el_=(n-s.start)/60000,min=Math.min(Math.floor(el_)+1,Math.round(len));
    cls=(s.end-n)<=300000?"last":"during";txt="Minute "+min+" of "+Math.round(len);bar=true;pct=Math.min(100,el_/len*100)}
  else{cls="after";txt="Lesson time is over · "+mmss((n-s.end)/1000)+" over"}
  e.hidden=false;e.className="lessontimer "+cls;e.querySelector(".lt-txt").textContent=txt;
  var b=e.querySelector(".lt-bar");b.hidden=!bar;if(bar)b.firstChild.style.width=pct+"%";
  e.title=new Date(s.start).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})+" to "+new Date(s.end).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
  alerts(n,s);
}
/* Same three alerts the big classrooms use: 5 min before the end, at the end, 5 min after */
function alerts(n,s){
  var W=L.warned,t=window.CR&&CR.toast;if(!t||n<s.start)return;
  if(n>=s.end+300000){if(!W.a3&&n<s.end+900000){W.a3=1;W.a2=1;W.a1=1;t("The lesson ended 5 minutes ago")}W.a3=1;W.a2=1;W.a1=1}
  else if(n>=s.end){if(!W.a2){W.a2=1;W.a1=1;t("Lesson time is up")}}
  else if(n>=s.end-300000){if(!W.a1){W.a1=1;t("5 minutes left in this lesson")}}
}
function setSched(start,end,fromPeer){
  if(!(start&&end&&end>start))return;
  if(L.sched&&L.sched.start===start&&L.sched.end===end)return;
  L.sched={start:start,end:end};L.warned={};render();
  if(!fromPeer&&L.role==="teacher"&&L.send)L.send({t:"sched",start:start,end:end});
}
function tick(){if(!L.timer)L.timer=setInterval(render,1000)}
L.start=function(role,room,send){
  L.role=role;L.send=send;L.room=room;tick();
  if(!window.supabase)return;
  var sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  sb.functions.invoke("daily-room",{body:{info:room}}).then(function(r){
    var d=r&&r.data;if(!d)return;
    if(d.now)L.offset=d.now-Date.now();
    if(d.found){
      if(d.status==="cancelled"){L.cancelled=true;render();return}
      L.booking=true;setSched(Date.parse(d.start),Date.parse(d.end),true);
    }
  },function(){});
};
/* Teacher: a lesson matched from the schedule (rooms that are not booking links) */
L.matched=function(lesson,serverNow){
  if(serverNow)L.offset=serverNow-Date.now();
  if(L.booking||!lesson)return;
  var st=Date.parse(lesson.startsAt);setSched(st,st+lesson.minutes*60000,false);
};
L.receive=function(m){if(L.role==="student"&&!L.booking)setSched(m.start,m.end,true)};
L.offer=function(){if(L.role==="teacher"&&L.sched&&!L.booking&&L.send)L.send({t:"sched",start:L.sched.start,end:L.sched.end})};
window.CRLESSON=L;
})();
