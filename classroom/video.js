/* Live video (Daily). Teacher gets a private room from the daily-room function; the student's token
   travels over the live channel, never in a link. Nothing is recorded. */
(function(){
"use strict";
var SB_URL="https://crtxvqamgksiigfpmxvg.supabase.co",SB_KEY="sb_publishable_yzbx9HqvX-fodzJYbVZLnQ_sx8MS_lf";
var $=function(s){return document.querySelector(s)||(window.CR&&CR.pipDoc?CR.pipDoc.querySelector(s):null)};
var DEFAULT_MIN=60; /* lesson length preselected for the teacher: change this one number (choices are 30/45/60) */
var V={flip:{teacher:false,student:false},lessons:[],info:null,call:null,joined:false,role:null,sb:null,peerOn:false,full:null,exp:0,endsAt:0,warned:0,timer:null};
function tile(role){return $(role==="teacher"?"#camT":"#camS")}
function note(t){var n=$("#vidNote");if(!n)return;n.textContent=t||"";n.hidden=!t}
function ensureUi(){
  if($("#vidBtn"))return;
  var b=document.createElement("button");b.id="vidBtn";b.className="vidbtn";b.type="button";b.hidden=true;b.textContent="Turn on camera and mic";
  var n=document.createElement("span");n.id="vidNote";n.className="vidnote";n.hidden=true;
  var mine=tile(V.role);if(mine){mine.append(b,n)}
  b.onclick=join;
}
function setVideo(role,track,audioTrack){
  var t=tile(role);if(!t)return;var v=t.querySelector("video");
  if(track&&track.muted){
    /* track exists but sends no picture yet (camera covered, starting, or paused): show the avatar, not a black box */
    if(!track._crw){track._crw=1;track.addEventListener("unmute",function(){refresh()});track.addEventListener("mute",function(){refresh()})}
    track=null}
  if(!track){if(v)v.remove();t.classList.remove("hasvid");return}
  if(!v){v=document.createElement("video");v.autoplay=true;v.playsInline=true;if(role===V.role)v.muted=true;t.prepend(v)}
  /* own preview is always mirrored (looks like a mirror). The other person is shown flipped only if they asked for it. */
  v.style.transform=(role===V.role||V.flip[role])?'scaleX(-1)':'';
  if(v._tid!==track.id){v._tid=track.id;v.srcObject=new MediaStream([track].concat(audioTrack&&role!==V.role?[audioTrack]:[]))}t.classList.add("hasvid");v.play&&v.play().catch(function(){});
}
function refresh(){
  if(!V.call)return;var ps=V.call.participants();
  var svt=null,sat=null,sremote=false;
  Object.keys(ps).forEach(function(id){var p=ps[id];var role=p.local?V.role:(V.role==="teacher"?"student":"teacher");
    var vt=p.tracks&&p.tracks.video&&p.tracks.video.state==="playable"?p.tracks.video.persistentTrack:null;
    var at=p.tracks&&p.tracks.audio&&p.tracks.audio.state==="playable"?p.tracks.audio.persistentTrack:null;
    setVideo(role,vt,at);
    var sv=p.tracks&&p.tracks.screenVideo&&p.tracks.screenVideo.state==="playable"?p.tracks.screenVideo.persistentTrack:null;
    if(sv&&!p.local){svt=sv;sremote=true;sat=p.tracks.screenAudio&&p.tracks.screenAudio.state==="playable"?p.tracks.screenAudio.persistentTrack:null}
    else if(sv&&p.local&&!sremote){svt=sv;sremote=false}});
  /* the shared screen fills the slide area on both screens; sound comes only from the other person */
  window.CR&&CR.screenShare&&CR.screenShare(svt,sremote?sat:null,sremote);
  var other=Object.keys(ps).some(function(k){return !ps[k].local});
  note(other?"":"Waiting for the other person to turn on video");
}
function join(){
  if(!V.info||!window.DailyIframe){note("Video is not ready");return}
  if(V.joined)return;V.joined=true;note("Connecting…");$("#vidBtn").hidden=true;
  try{
    V.call=window.DailyIframe.createCallObject({subscribeToTracksAutomatically:true});
    ["participant-joined","participant-updated","participant-left","track-started","track-stopped"].forEach(function(e){V.call.on(e,refresh)});
    V.call.on("left-meeting",function(){if(V.call&&V.exp&&Date.now()/1000>=V.exp-2)clearCall()});
    V.call.on("nonfatal-error",function(e){
      /* the background processor itself failed on this device: fall back to plain video */
      if(e&&(e.type==="video-processor-error"||(e.errorMsg&&/processor/i.test(e.errorMsg)))&&window.CRBG&&CRBG.saved()!=="off"){
        try{localStorage.setItem("cr.bg","off")}catch(err){}
        CR.toast("Backgrounds don't work on this device, so yours is off.");refreshBgUi()}});
    V.call.on("input-settings-updated",function(){refreshBgUi()});
    V.call.on("error",function(){note("Video problem. Reload the page to try again.");V.joined=false});
    V.call.on("camera-error",function(){
      /* camera or mic blocked: still join so this person can see the teacher and the shared screen */
      try{V.call.destroy()}catch(e){}V.call=null;V.joined=false;
      if(!V.viewOnly){V.viewOnly=true;CR.toast("Camera or mic is blocked, so you will only watch and listen. Allow them in your browser to be seen.");join()}
      else{$("#vidBtn").hidden=false}refreshBgUi()});
    V.call.join({url:V.info.url,token:V.info.token,userName:V.role,startVideoOff:!!V.viewOnly,startAudioOff:!!V.viewOnly}).then(function(){refresh();if(V.poll)clearInterval(V.poll);V.poll=setInterval(refresh,1500);
      /* apply the background this person picked last time, then show the control */
      if(window.CRBG&&CRBG.supported()&&CRBG.saved()!=="off")CRBG.apply(V.call,CRBG.saved()).then(function(ok){if(!ok){try{localStorage.setItem("cr.bg","off")}catch(e){}CR.toast("Backgrounds don't work on this device, so yours is off.")}refreshBgUi()});
      refreshBgUi()},function(){note("Could not join video");V.joined=false;$("#vidBtn").hidden=false});
  }catch(e){note("Video is not available");V.joined=false}
}
function wireButtons(){
  var mic=$("#mic"),cam=$("#cam");
  mic&&mic.addEventListener("click",function(){if(V.call)V.call.setLocalAudio(CR.S.mic)});
  cam&&cam.addEventListener("click",function(){if(V.call)V.call.setLocalVideo(CR.S.cam)});
  wireBg();
}
/* Background picker: one button beside mic/cam, only when this device can run Daily's
   video processor and this person is actually publishing video (not watch-only). */
function wireBg(){
  var b=$("#bgBtn");if(!b||b._crw)return;b._crw=1;
  b.innerHTML=(window.CR&&CR.ISVG)?CR.ISVG("bg"):"";
  b.onclick=function(){toggleBgMenu()};
  document.addEventListener("pointerdown",function(e){var m=$("#bgMenu");if(m&&!m.hidden&&!m.contains(e.target)&&e.target!==b&&!b.contains(e.target))m.hidden=true});
}
function refreshBgUi(){
  var b=$("#bgBtn");if(!b||!window.CRBG)return;
  b.hidden=!(CRBG.supported()&&V.joined&&!V.viewOnly);
  b.classList.toggle("on",CRBG.saved()!=="off");
}
function toggleBgMenu(){
  var m=$("#bgMenu");if(!m)return;
  if(!m.hidden){m.hidden=true;return}
  m.innerHTML="";var cur=CRBG.saved();
  CRBG.CHOICES.forEach(function(c){
    var x=document.createElement("button");x.type="button";x.className="bgopt"+(c.id===cur?" on":"");
    var th=document.createElement("span");th.className="bgth "+c.id;
    if(c.img){var im=document.createElement("img");im.src=c.img;im.alt="";th.append(im)}
    var lb=document.createElement("span");lb.textContent=c.label;
    x.append(th,lb);
    x.onclick=function(){chooseBg(c.id)};
    m.append(x);
  });
  m.hidden=false;
}
function chooseBg(id){
  var m=$("#bgMenu");if(m)m.hidden=true;
  CRBG.apply(V.call,id).then(function(ok){
    if(!ok){try{localStorage.setItem("cr.bg","off")}catch(e){}CR.toast("Backgrounds don't work on this device, so yours is off.")}
    refreshBgUi();
  });
  refreshBgUi();
}
/* Student side: token arrives from the teacher */
V.receive=function(m){
  if(V.role!=="student"||!m||!m.url||!m.token)return;
  if(V.joined)return;
  V.info={url:m.url,token:m.token};ensureUi();note("");
  if(window.CRPREJOIN)CRPREJOIN.offer();else $("#vidBtn").hidden=false;
  if(m.exp)startClock(m.exp,m.endsAt||m.exp-300);
  if(V.sharing)shareHint(true);
};
/* Lesson clock: both sides get a gentle heads-up, then Daily itself closes the room at exp */
function clearCall(){
  if(V.timer){clearInterval(V.timer);V.timer=null}
  if(V.poll){clearInterval(V.poll);V.poll=null}
  shareHint(false);
  if(V.call){try{V.call.leave()}catch(e){}try{V.call.destroy()}catch(e){}V.call=null}
  V.joined=false;V.info=null;V.full=null;V.exp=0;V.endsAt=0;V.warned=0;
  setVideo("teacher",null);setVideo("student",null);
  var b=$("#vidBtn");if(b)b.hidden=true;var e=$("#vidEnd");if(e)e.hidden=true;
  var m=$("#bgMenu");if(m)m.hidden=true;refreshBgUi();
  refreshTeacherUi();
}
function startClock(exp,endsAt){
  V.exp=exp;V.endsAt=endsAt;V.warned=0;if(V.timer)clearInterval(V.timer);
  V.timer=setInterval(function(){
    var n=Date.now()/1000;
    if(n>=V.exp){note("Video lesson ended");setTimeout(function(){var n=$("#vidNote");if(n&&n.textContent==="Video lesson ended")note("")},5000);clearCall();return}
    if(n>=V.endsAt&&V.warned<2){V.warned=2;CR.toast("Lesson time is up. Time to say goodbye, video closes in a few minutes.")}
    else if(n>=V.endsAt-300&&V.warned<1){V.warned=1;CR.toast("About 5 minutes left in the video lesson")}
  },1000);
}
/* Teacher side: nothing exists until the teacher starts a video lesson with the student present */
function lessonText(l){return l.minutes+" min lesson + 5 extra"}
function ensureTeacherUi(){
  if($("#vidStart")||V.role!=="teacher")return;var m=tile("teacher");if(!m)return;
  var st=document.createElement("button");st.id="vidStart";st.className="vidbtn";st.type="button";st.hidden=true;st.textContent="Start video lesson";
  var pk=document.createElement("div");pk.id="vidPick";pk.className="vidpick";pk.hidden=true;
  var en=document.createElement("button");en.id="vidEnd";en.className="vidend";en.type="button";en.hidden=true;en.textContent="End video";
  st.onclick=function(){onStart()};
  en.onclick=function(){endAll()};
  m.append(st,pk,en);
}
function refreshTeacherUi(){
  if(V.role!=="teacher")return;ensureTeacherUi();var st=$("#vidStart"),pk=$("#vidPick");if(!st)return;
  var active=!!V.full;st.hidden=active||!V.peerOn||!V.canStart;if(st.hidden&&pk)pk.hidden=true;
  if(!st.hidden){var L=V.lessons||[];st.textContent=L.length===1?"Start video · "+(L[0].student||"lesson")+", "+lessonText(L[0]):"Start video lesson"}
}
/* Ask the schedule (BookMyClass bookings) which lesson is on now: starting from 15 min ago to 60 min ahead */
function lookup(){
  if(!V.sb)return Promise.resolve([]);
  return V.sb.functions.invoke("daily-room",{body:{lookup:true}}).then(function(r){V.lessons=(r.data&&r.data.lessons)||[];refreshTeacherUi();var mine=V.lessons.filter(function(l){return String(l.id).replace(/-/g,"")===V.room})[0];window.CRLESSON&&CRLESSON.matched(mine||(V.lessons.length===1?V.lessons[0]:null),r.data&&r.data.now);return V.lessons},function(){V.lessons=[];return[]});
}
function pickRow(pk,text,fn,on){var o=document.createElement("button");o.type="button";o.textContent=text;if(on)o.className="on";o.onclick=fn;pk.append(o)}
function onStart(){
  var pk=$("#vidPick");if(!pk.hidden){pk.hidden=true;return}
  note("Checking your schedule…");
  lookup().then(function(L){
    note("");
    var mine=L.filter(function(l){return String(l.id).replace(/-/g,"")===V.room})[0];
    if(mine){begin({booking_id:mine.id,minutes:mine.minutes});return}
    if(L.length===1){begin({booking_id:L[0].id,minutes:L[0].minutes});return}
    pk.textContent="";var lab=document.createElement("span");
    if(L.length>1){lab.textContent="Which lesson?";pk.append(lab);
      L.forEach(function(l){var t=new Date(l.startsAt);var hm=("0"+t.getHours()).slice(-2)+":"+("0"+t.getMinutes()).slice(-2);
        pickRow(pk,hm+" "+(l.student||"")+" · "+lessonText(l),function(){begin({booking_id:l.id,minutes:l.minutes})})})}
    else{lab.textContent="No lesson found. Length:";pk.append(lab);
      [30,45,60].forEach(function(mn){pickRow(pk,mn+" min",function(){begin({minutes:mn})},mn===DEFAULT_MIN)})}
    pk.hidden=false;
  });
}
function begin(opts){
  if(V.full||!V.peerOn)return;$("#vidPick").hidden=true;$("#vidStart").hidden=true;note("Starting video…");
  V.sb.functions.invoke("daily-room",{body:{room:V.room,minutes:opts.minutes,booking_id:opts.booking_id}}).then(function(res){
    var d=res.data;
    if(d&&d.limit){note(d.message||"Free video minutes are used up for this month");return}
    if(res.error||!d||!d.url){note("Video is not set up yet");refreshTeacherUi();return}
    V.full=d;V.info={url:d.url,token:d.teacher};note("");
    startClock(d.exp,d.endsAt);$("#vidEnd").hidden=false;V.offer();join();
  },function(){note("Video is not available");refreshTeacherUi()});
}
function endAll(){
  var room=V.room;V.send&&V.send({t:"vidend"});
  V.sb&&V.sb.functions.invoke("daily-room",{body:{room:room,end:true}}).then(function(){},function(){});
  clearCall();note("Video ended");setTimeout(function(){note("")},3000);
}
V.start=function(role,room,send){
  V.role=role;V.send=send;V.room=room;ensureUi();wireButtons();flipUi();refreshBgUi();
  if(role!=="teacher"){window.CRPREJOIN&&CRPREJOIN.open();return}
  if(!window.supabase){return}
  V.sb=window.supabase.createClient(SB_URL,SB_KEY);
  V.sb.auth.getSession().then(function(r){
    var s=r&&r.data&&r.data.session;
    if(!s){note("Sign in on the account page to turn on video");return}
    V.canStart=true;refreshTeacherUi();lookup();
    if(window.PMEActivity&&!V.act)V.act=window.PMEActivity.start(V.sb,"classroom",{keepAlive:function(){return V.joined}});
  });
};
/* Called by the live channel when the other person comes or goes */
V.peer=function(on){V.peerOn=!!on;if(on)sendFlip();refreshTeacherUi();if(on&&V.canStart)lookup()};
V.offer=function(){if(V.role==='teacher'&&V.send&&V.sharing)V.send({t:'share',on:true});if(V.full&&V.send)V.send({t:"video",url:V.full.url,token:V.full.student,exp:V.full.exp,endsAt:V.full.endsAt})};
/* "Flip my video": what the other person sees of me is flipped, so writing held up to my camera reads correctly for them. */
function flipUi(){
  var mine=tile(V.role);if(!mine)return;var b=$("#flipBtn");
  if(!b){b=document.createElement("button");b.id="flipBtn";b.type="button";b.className="flipbtn";b.textContent="Flip my video";b.setAttribute("aria-pressed","false");mine.append(b);
    b.onclick=function(){V.flip[V.role]=!V.flip[V.role];flipUi();sendFlip()}}
  b.setAttribute("aria-pressed",String(!!V.flip[V.role]));b.classList.toggle("on",!!V.flip[V.role]);
  b.title="Turn on so text or books you hold up to your camera read the right way round for the other person";
}
V.sendFlip=sendFlip;function sendFlip(){V.send&&V.send({t:"vflip",on:!!V.flip[V.role]})}
V.onFlip=function(m){var other=V.role==="teacher"?"student":"teacher";V.flip[other]=!!m.on;var v=tile(other)&&tile(other).querySelector("video");if(v)v.style.transform=m.on?"scaleX(-1)":""};
V.stop=function(){if(V.role==="student"){clearCall();note("The teacher ended the video")}};
V.leave=function(){if(V.role==="teacher"&&V.full)endAll();else if(V.call||V.joined)clearCall()};

/* Teacher tells the student a screen share is on, so the student never just sees the slides and wonders.
   If the student has not joined the video yet, the notice has a button that does it. */
V.shareState=function(on,remote){
  if(remote){shareHint(false);return}
  if(V.role==="teacher"){if(V.sharing!==on){V.sharing=on;V.send&&V.send({t:"share",on:on})}}
};
V.onShare=function(m){if(V.role!=="student")return;V.sharing=!!m.on;shareHint(!!m.on)};
function shareHint(on){
  var h=document.getElementById("shareHint");
  if(!on||(window.CR&&CR.share&&CR.share.on)){if(h)h.remove();return}
  if(!h){h=document.createElement("div");h.id="shareHint";h.className="sharehint";document.body.append(h)}
  h.textContent="";var t=document.createElement("span");h.append(t);
  if(V.joined){t.textContent="Your teacher is sharing their screen. Connecting..."}
  else if(V.info){t.textContent="Your teacher is sharing their screen.";var b=document.createElement("button");b.type="button";b.textContent="Tap to watch";b.onclick=function(){if(window.CRPREJOIN)CRPREJOIN.open();else join();shareHint(true)};h.append(b)}
  else{t.textContent="Your teacher is sharing their screen. Waiting for the video link..."}
}
V.shareHint=shareHint;V._join=function(){return join()};
window.CRVIDEO=V;
})();
