/* Live sync: one teacher and one student see and use the same classroom.
   Uses Supabase Realtime Broadcast only (no database tables). Messages are not stored. */
(function(){
"use strict";
var SB_URL="https://crtxvqamgksiigfpmxvg.supabase.co",SB_KEY="sb_publishable_yzbx9HqvX-fodzJYbVZLnQ_sx8MS_lf";
var $=function(s,r){return (r||document).querySelector(s)};
/* ---- seeded random so both screens build identical slides ---- */
var origRandom=Math.random.bind(Math),seedState=null;
function useSeed(s){seedState=(s==null)?null:(s>>>0)}
Math.random=function(){if(seedState==null)return origRandom();seedState=(seedState+0x6D2B79F5)>>>0;var t=seedState;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
/* content randomness (counts, shuffles, dice, wheel) comes from one stream seeded by the teacher's slide seed, so both screens draw the same values */
var streamState=1;
function streamSeed(s){streamState=(s>>>0)||1}
function streamRand(){streamState=(streamState+0x6D2B79F5)>>>0;var t=streamState;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
var evN=0,beatBad=0;
var newSeed=function(){return Math.floor(origRandom()*4294967295)};
/* synthetic pointer ids cannot be captured: ignore that error */
["setPointerCapture","releasePointerCapture"].forEach(function(n){var o=Element.prototype[n];Element.prototype[n]=function(){try{return o.apply(this,arguments)}catch(e){}}});

var CR=null,ch=null,room=null,role=null,live=false,replaying=false,peerOnline=false,myId=Math.random().toString(36).slice(2,8);
var group=null,groupSeen=0,groupNav="",groupInkSeen=0;
var log=[],lastSeed=null,lastAnn="",lastMisc="";
var ROOTS={stage:"#stage",overlays:"#overlays",widgets:"#widgets"};
function frameRect(){return $("#frame").getBoundingClientRect()}
function sc(){return window.CRSC||1}
function send(m){if(group){if(live&&role==="teacher")group.enqueue(m);return}if(!live||!ch)return;m.from=role;try{ch.send({type:"broadcast",event:"m",payload:m})}catch(e){}}

function pathOf(t){var n=t,idx=[];while(n&&n.parentElement){idx.push(Array.prototype.indexOf.call(n.parentElement.children,n));var pid=n.parentElement.id;for(var k in ROOTS){if(ROOTS[k]==="#"+pid)return{r:k,p:idx.reverse()}}n=n.parentElement}return null}
function find(pt){var root=$(ROOTS[pt.r]);if(!root)return null;var n=root;for(var i=0;i<pt.p.length;i++){n=n.children[pt.p[i]];if(!n)return null}return n}

/* ---- mirror taps, drags and typing inside the slide, tools and overlays ---- */
var pending=null,pendT=null,pressed=false;
function flushMove(){pendT=null;if(pending){send(pending);pending=null}}
function onPtr(e){
  if(!live||replaying||!e.isTrusted)return;
  var pt=pathOf(e.target);if(!pt)return;
  var F=frameRect(),k=sc();
  var m={t:"p",e:e.type,pt:pt,x:(e.clientX-F.left)/k,y:(e.clientY-F.top)/k};
  if(e.type==="pointerdown")pressed=true;
  if(e.type==="pointerup"||e.type==="pointercancel")pressed=false;
  if(e.type==="pointermove"){
    if(!pressed&&!(role==="teacher"&&CR.hover()))return;
    m.d=pressed?1:0;pending=m;if(!pendT)pendT=setTimeout(flushMove,33);return}
  m.seed=newSeed();useSeed(m.seed);setTimeout(function(){useSeed(null)},0);
  flushMove();send(m);evN++;
  if(e.type!=="pointermove")log.push(m);
  if(log.length>1500)log.shift();
}
function onClick(e){
  if(!live||replaying||!e.isTrusted)return;
  var pt=pathOf(e.target);if(!pt)return;
  var F=frameRect(),k=sc();var m={t:"c",pt:pt,x:(e.clientX-F.left)/k,y:(e.clientY-F.top)/k,seed:newSeed()};useSeed(m.seed);setTimeout(function(){useSeed(null)},0);
  flushMove();send(m);evN++;log.push(m);if(log.length>1500)log.shift();
}
function onInput(e){
  if(!live||replaying||!e.isTrusted)return;
  var pt=pathOf(e.target);if(!pt)return;
  var m={t:"i",pt:pt,v:e.target.value};send(m);evN++;
  for(var i=log.length-1;i>=0;i--){if(log[i].t==="i"&&JSON.stringify(log[i].pt)===JSON.stringify(pt)){log.splice(i,1);break}}
  log.push(m);
}
function onScroll(e){if(!live||replaying||e.target.id!=="stage")return;send({t:"s",top:e.target.scrollTop/(e.target.scrollHeight||1)})}
function replay(m){
  var prev=replaying;replaying=true;
  try{
    if(m.seed!=null)useSeed(m.seed);
    var t=find(m.pt);if(!t)return;
    if(m.t==="p"){
      var F=frameRect(),k=sc();
      t.dispatchEvent(new PointerEvent(m.e,{bubbles:true,cancelable:true,composed:true,pointerId:4242,pointerType:"mouse",isPrimary:true,button:0,buttons:(m.e==="pointerup"||m.e==="pointercancel"||(m.e==="pointermove"&&!m.d))?0:1,clientX:F.left+m.x*k,clientY:F.top+m.y*k}));
    }else if(m.t==="c"){
      var F2=frameRect(),k2=sc();t.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true,view:window,clientX:F2.left+(m.x||0)*k2,clientY:F2.top+(m.y||0)*k2}));
    }else if(m.t==="i"){
      t.value=m.v;t.dispatchEvent(new Event("input",{bubbles:true}));
    }
  }catch(err){}
  finally{useSeed(null);replaying=prev}
}

/* ---- navigation, with a shared seed ---- */
function wrapNav(){
  var goO=CR.go,setLessonO=CR.setLesson,remote=false,nest=false;
  function seeded(fn){var s=newSeed();lastSeed=s;useSeed(s);streamSeed(s);CR.slideSeed=s;evN=0;try{fn()}finally{useSeed(null)};return s}
  CR.go=function(i){
    if(!live){return goO(i)}
    if(group&&role==="teacher"&&document.body.classList.contains("group-est-open"))return;
    if(role==="student"&&!remote)return;
    if(role==="student"){return goO(i)}
    if(nest)return goO(i);
    log.length=0;var s=seeded(function(){goO(i)});send({t:"go",L:CR.S.L,i:CR.S.i,seed:s});
  };
  CR.setLesson=function(n,slide){
    if(!live)return setLessonO(n,slide);
    if(group&&role==="teacher"&&document.body.classList.contains("group-est-open"))return;
    if(role==="student"&&!remote)return;
    if(role==="student")return setLessonO(n,slide);
    log.length=0;var s;nest=true;try{seeded(function(){setLessonO(n,slide)})}finally{nest=false}s=lastSeed;send({t:"lesson",L:n,i:CR.S.i,seed:s});
  };
  var finT=null;
  CR._remoteNav=function(m){
    if(finT){clearTimeout(finT);finT=null}
    if(group){doNav(m);return}
    /* the student only gets the celebration screen if the teacher stays on it: skip it when they pass through */
    var Ls=CR.lessons[m.t==="lesson"?m.L:CR.S.L],ds=Ls&&Ls.slides[m.i];
    if(role==="student"&&ds&&ds.t==="finish"&&m.t==="go"&&CR.S.L===m.L&&CR.S.i!==m.i){finT=setTimeout(function(){finT=null;doNav(m)},900);return}
    doNav(m)};
  function doNav(m){remote=true;try{
    useSeed(m.seed);streamSeed(m.seed);CR.slideSeed=m.seed;evN=0;lastSeed=m.seed;
    if(m.t==="lesson"||CR.S.L!==m.L){CR._lessonDirect(m.L,m.i)}else{goO(m.i)}
  }finally{useSeed(null);remote=false}};
  CR._lessonDirect=function(n,slide){setLessonO(n,slide)};
  CR._goDirect=goO;
}

/* ---- annotations, stars, student-draw flag: watched and sent as snapshots ---- */
function snapAnn(){var A=CR.ann,key=CR.sk();return JSON.stringify({key:key,items:A.items[key]||[],cur:A.cur||null})}
function watch(){
  if(!live)return;
  var a=snapAnn();
  if(a!==lastAnn){lastAnn=a;if(role==="teacher"||CR.S.studentDraw){var o=JSON.parse(a);send({t:"ann",key:o.key,items:o.items,cur:o.cur})}}
  var misc=JSON.stringify([CR.S.studentDraw]);
  if(role==="teacher"&&misc!==lastMisc){lastMisc=misc;send({t:"misc",sd:CR.S.studentDraw})}
}
function applyAnn(m){
  var A=CR.ann;
  A.items[m.key]=m.items||[];CR.rcur=m.cur;CR.rcurKey=m.key;
  if(m.key===CR.sk()){lastAnn=snapAnn();CR.redraw()}
}

/* ---- laser, stars, tools ---- */
function wireLocal(){
  var give=$("#give");if(give)give.addEventListener("click",function(){if(live&&role==="teacher")send({t:"star"})},true);
  document.addEventListener("click",function(e){
    if(!live||role!=="teacher"||!e.isTrusted)return;
    var b=e.target.closest&&e.target.closest(".tbtn[data-w]");
    if(b){var k=b.dataset.w;if(["wheel","timer","dice","score","light","zoom","slides"].indexOf(k)>=0)send({t:"tool",w:k});return}
    /* closing a tool from its own ✕ is the same message, so the student's copy closes with it */
    var x=e.target.closest&&e.target.closest(".widget .wh button");
    if(x){var w=x.closest(".widget");if(w&&w.dataset.w)send({t:"tool",w:w.dataset.w})}
  },true);
}

function handle(m){
  if(!m||m.from===role)return;
  if(m.t==="end"&&role==="student"&&m.from==="teacher"){endLive("ended");return}
  if(m.t==="hand"||m.t==="react"||m.t==="chat"||m.t==="left"){CR.onLive&&CR.onLive(m);return}
  if(m.t==="hello"&&role==="teacher"){window.CRVIDEO&&CRVIDEO.sendFlip&&CRVIDEO.sendFlip();window.CRVIDEO&&CRVIDEO.offer();window.CRLESSON&&CRLESSON.offer();
    var S=CR.S;send({t:"state",L:S.L,i:S.i,seed:lastSeed,stars:S.stars,done:S.done,sd:S.studentDraw,ann:CR.ann.items,log:log.slice(),n:evN});return}
  if(m.t==="state"&&role==="student"){
    CR._remoteNav({t:"lesson",L:m.L,i:m.i,seed:m.seed});
    var S2=CR.S;S2.stars=m.stars||0;S2.done=m.done||{};CR.setStudentDraw(m.sd);
    CR.ann.items=m.ann||{};CR.renderStars();CR.redraw();
    CR.fast=true;try{(m.log||[]).forEach(replay)}finally{CR.fast=false}evN=m.n||0;beatBad=0;lastAnn=snapAnn();return}
  if(m.from==="teacher"&&(m.t==="go"||m.t==="lesson")){CR._remoteNav(m);return}
  if(m.t==="beat"&&role==="student"){if(m.th!=null&&!!m.th!==!!CR.light)CR.setTheme(m.th,true);if(CR.S.L===m.L&&CR.S.i===m.i&&m.n!=null&&m.n!==evN){if(++beatBad>=2){beatBad=0;send({t:"hello"})}}else beatBad=0;
    if(CR.S.L!==m.L||CR.S.i!==m.i){CR._remoteNav({t:CR.S.L!==m.L?"lesson":"go",L:m.L,i:m.i,seed:m.seed==null?newSeed():m.seed})}return}
  if(m.t==="p"||m.t==="c"||m.t==="i"){if(!(m.t==="p"&&m.e==="pointermove"))evN++;replay(m);if(role==="teacher"&&!(m.t==="p"&&m.e==="pointermove"))log.push(m);return}
  if(m.t==="s"){var st=$("#stage");if(st){var prev=replaying;replaying=true;st.scrollTop=m.top*st.scrollHeight;setTimeout(function(){replaying=prev},50)}return}
  if(m.t==="ann"){if(m.from==="teacher"||(role==="teacher"&&m.from==="student"&&CR.S.studentDraw))applyAnn(m);return}
  if(m.t==="misc"){if(role==="student"&&m.from==="teacher")CR.setStudentDraw(m.sd);return}
  if(m.t==="star"){CR.addStar();return}
  if(m.t==="video"){window.CRVIDEO&&CRVIDEO.receive(m);return}
  if(m.t==="sched"){window.CRLESSON&&CRLESSON.receive(m);return}
  if(m.t==="theme"&&role==="student"){CR.setTheme(m.l,true);return}
  if(m.t==="share"){window.CRVIDEO&&CRVIDEO.onShare&&CRVIDEO.onShare(m);return}
  if(m.t==="vflip"){window.CRVIDEO&&CRVIDEO.onFlip(m);return}
  if(m.t==="vidend"){window.CRVIDEO&&CRVIDEO.stop();return}
  if(m.t==="tool"&&role==="student"){CR.remoteTool(m.w,true);return}
}

/* ---- presence + UI ---- */
function pill(){
  var p=$("#livePill");if(!p)return;p.hidden=false;
  var txt;p.className="livepill";
  if(role==="teacher"){txt=peerOnline?"Live · student connected":"Live · waiting for student";p.classList.add(peerOnline?"on":"wait")}
  else{txt=peerOnline?"Live · teacher connected":"Waiting for teacher…";p.classList.add(peerOnline?"on":"wait")}
  p.textContent=txt;
  var w=$("#waitS");if(role==="teacher"&&w)w.hidden=peerOnline;
}
function connect(){
  var sb=window.supabase.createClient(SB_URL,SB_KEY,{realtime:{params:{eventsPerSecond:40}},auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  ch=sb.channel("classroom-"+room,{config:{broadcast:{self:false,ack:false},presence:{key:role+"-"+myId}}});
  ch.on("broadcast",{event:"m"},function(r){handle(r.payload)});
  ch.on("presence",{event:"sync"},function(){
    var st=ch.presenceState(),other=role==="teacher"?"student":"teacher",on=false;
    Object.keys(st).forEach(function(k){if(k.indexOf(other+"-")===0)on=true});
    var was=peerOnline;peerOnline=on;pill();window.CRVIDEO&&CRVIDEO.peer&&CRVIDEO.peer(on);
    if(on&&!was){
      if(role==="teacher"){CR.toast("Student connected");window.CRVIDEO&&CRVIDEO.offer();window.CRLESSON&&CRLESSON.offer();var S=CR.S;send({t:"state",L:S.L,i:S.i,seed:lastSeed,stars:S.stars,done:S.done,sd:S.studentDraw,ann:CR.ann.items,log:log.slice(),n:evN})}
      else CR.toast("Teacher connected")}
    if(!on&&was)CR.toast((role==="teacher"?"Student":"Teacher")+" left");
  });
  ch.subscribe(function(status){
    if(status==="SUBSCRIBED"){ch.track({role:role,at:Date.now()});if(role==="student")send({t:"hello"});}
    else if(status==="CHANNEL_ERROR"||status==="TIMED_OUT"){var p=$("#livePill");if(p){p.hidden=false;p.className="livepill wait";p.textContent="Reconnecting…"}}
  });
}
/* End or leave the live lesson: tell the other side, close video, drop the channel, show a clear end screen */
function endLive(why){
  if(!live)return;
  if(why==="end"&&role==="teacher")send({t:"end"});
  if(why==="leave"&&role==="student")send({t:"left"});
  var wasRole=role;
  try{window.CRVIDEO&&CRVIDEO.leave&&CRVIDEO.leave()}catch(e){}
  try{window.documentPictureInPicture&&documentPictureInPicture.window&&documentPictureInPicture.window.close()}catch(e){}
  setTimeout(function(){live=false;try{ch.untrack();ch.unsubscribe()}catch(e){}},350);
  var p=$("#livePill");if(p)p.hidden=true;
  CR.showEnded&&CR.showEnded(why,wasRole);
}
function start(r,ro){
  room=r;role=ro;live=true;CR.liveSend=function(m){send(m)};CR.endLive=endLive;CR.themeSend=function(l){send({t:"theme",l:!!l})};CR.setRand(streamRand);CR.sSeed=streamSeed;CR.toolSend=function(k){send({t:"tool",w:k})};document.body.classList.add("inroom");document.body.classList.add(ro==="student"?"as-student":"as-teacher");
  CR.setRole(role==="teacher");
  /* Nothing is shared until the teacher shares it: the room opens on the waiting screen, unless the link names a lesson. */
  var lq=new URLSearchParams(location.search);
  if(!lq.get("lesson")){if(role==="teacher")CR.setLesson(-1);else CR._lessonDirect(-1,0)}
  var u=new URL(location.href);u.searchParams.set("room",room);u.searchParams.set("role",role);u.searchParams.delete("view");history.replaceState(null,"",u);
  if(role==="teacher"){var cs=$("#camS");if(cs&&!$("#waitS")){var w=document.createElement("span");w.className="wait";w.id="waitS";w.textContent="Waiting for student…";cs.append(w)}
    $("#liveBtn").textContent="Invite student";
    /* rebuild the current slide with a shared seed so both screens match */
    CR._goDirect&&0;var S=CR.S;CR.go(S.i)}
  connect();pill();window.CRVIDEO&&CRVIDEO.start(role,room,send);window.CRLESSON&&CRLESSON.start(role,room,send);
  setInterval(watch,120);
  /* keep both screens on the same slide: the teacher repeats the position, the student follows it */
  if(role==="teacher")setInterval(function(){if(live&&peerOnline){var S=CR.S;send({t:"beat",L:S.L,i:S.i,seed:lastSeed,n:evN,th:!!CR.light})}},1500);
  else{
    var ask=function(){if(live&&ch)send({t:"hello"})};
    document.addEventListener("visibilitychange",function(){if(!document.hidden)ask()});
    addEventListener("online",ask);addEventListener("pageshow",ask);
  }
}
var ALPHA="abcdefghjkmnpqrstuvwxyz23456789";
function newRoom(){var a=new Uint8Array(10);crypto.getRandomValues(a);var s="";for(var i=0;i<10;i++)s+=ALPHA[a[i]%ALPHA.length];return s}
function link(role){var u=new URL(location.href);u.search="";u.hash="";u.searchParams.set("room",room);u.searchParams.set("role",role);return u.toString()}
function inviteSheet(){
  var s=CR.openModal('<h2>Invite your student <button aria-label="Close">✕</button></h2><div class="livebox"><small>Send this link. They open it in any browser on a phone, tablet or computer. No app and no account.</small><input id="stuLink" readonly><div class="row2"><button class="cta" id="cpy" type="button">Copy link</button><button class="tool" id="shr" type="button" style="display:none">Share…</button></div><small>The link works only for this class. Anyone who has it can join, so send it to your student only. Nothing is recorded or saved.</small></div>');
  s.querySelector("h2 button").onclick=CR.closeModal2;
  var inp=s.querySelector("#stuLink");inp.value=link("student");
  s.querySelector("#cpy").onclick=function(){try{navigator.clipboard.writeText(inp.value).then(function(){CR.toast("Link copied")},function(){inp.select();document.execCommand("copy");CR.toast("Link copied")})}catch(e){inp.select();document.execCommand("copy");CR.toast("Link copied")}};
  if(navigator.share){var b=s.querySelector("#shr");b.style.display="";b.textContent="Share…";b.onclick=function(){navigator.share({title:"Join my English class",url:inp.value}).catch(function(){})}}
}
function init(){
  CR=window.CR;wrapNav();wireLocal();
  ["pointerdown","pointermove","pointerup","pointercancel"].forEach(function(t){document.addEventListener(t,onPtr,true)});
  document.addEventListener("click",onClick,true);document.addEventListener("input",onInput,true);document.addEventListener("scroll",onScroll,true);
  var q=new URLSearchParams(location.search),r=q.get("room"),ro=q.get("role");
  var btn=$("#liveBtn");
  function legacy(){
    if(!window.supabase){if(btn)btn.hidden=true;return}
    if(r&&/^[a-z0-9]{6,32}$/.test(r)){start(r,ro==="teacher"?"teacher":"student");if(role==="teacher")btn.onclick=inviteSheet;else btn.hidden=true}
    else btn.onclick=function(){room=newRoom();start(room,"teacher");btn.onclick=inviteSheet;inviteSheet()};
  }
  var pilot=window.CR_GROUP&&CR_GROUP.init(q,{
    activate:function(bridge,teacher){
      group=bridge;role=teacher?"teacher":"student";live=true;
      CR.setRole(teacher);CR.setStudentDraw(false);CR.setRand(streamRand);CR.sSeed=streamSeed;CR.toolSend=function(k){send({t:"tool",w:k})};
      document.body.classList.add("inroom",teacher?"as-teacher":"as-student","group-pilot");
      dispatchEvent(new Event("resize"));
      btn.hidden=true;CR.endLive=function(){bridge.finish()};CR.themeSend=function(l){send({t:"theme",l:!!l})};
      setInterval(watch,250);
    },
    receive:function(s,force){
      if(!group||!live)return;
      if(role==="teacher"&&!force){if(s.studentInkVersion>groupInkSeen){groupInkSeen=s.studentInkVersion;CR.ann.items=s.ink||{};CR.redraw();lastAnn=snapAnn();}return;}
      var key=s.nav&&[s.nav.L,s.nav.i,s.nav.seed].join(":");
      if(key&&groupNav!==key){groupNav=key;groupSeen=0;CR._remoteNav({t:"lesson",L:s.nav.L,i:s.nav.i,seed:s.nav.seed})}
      if(s.theme!==null&&!!CR.light!==!!s.theme)CR.setTheme(s.theme,true);
      if(CR.S.stars!==s.stars){CR.S.stars=s.stars;CR.renderStars()}
      groupInkSeen=s.studentInkVersion||0;CR.ann.items=s.ink||{};CR.redraw();lastAnn=snapAnn();
      var replayingSaved=replaying;replaying=true;CR.fast=true;
      try{s.events.forEach(function(m){if(m.n<=groupSeen)return;groupSeen=m.n;
        if(m.t==="s"){var box=$("#stage");box.scrollTop=m.top*box.scrollHeight}
        else if(m.t==="tool")CR.remoteTool(m.w,true);else replay(m);
      })}finally{CR.fast=false;replaying=replayingSaved}
    },
    initial:function(){CR.go(CR.S.i)},stop:function(){live=false}
  },r?{code:r,role:ro,fallback:()=>{btn.hidden=false;legacy()}}:null);
  if(pilot){btn.hidden=true;return}
  legacy();
}
window.CR_SYNC={useSeed:useSeed};
Object.defineProperty(window,"CR_SYNC_READY",{value:true});
/* CR is created later by classroom.js, so expose init through a stub object */
window.CRSYNC={init:init};
})();
