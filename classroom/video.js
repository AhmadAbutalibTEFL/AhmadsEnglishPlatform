/* Live video (Daily). Teacher gets a private room from the daily-room function; the student's token
   travels over the live channel, never in a link. Nothing is recorded. */
(function(){
"use strict";
var SB_URL="https://crtxvqamgksiigfpmxvg.supabase.co",SB_KEY="sb_publishable_yzbx9HqvX-fodzJYbVZLnQ_sx8MS_lf";
var $=function(s){return document.querySelector(s)};
var V={info:null,call:null,joined:false,role:null,sb:null};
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
  if(!track){if(v)v.remove();t.classList.remove("hasvid");return}
  if(!v){v=document.createElement("video");v.autoplay=true;v.playsInline=true;if(role===V.role)v.muted=true;t.prepend(v)}
  v.srcObject=new MediaStream([track].concat(audioTrack&&role!==V.role?[audioTrack]:[]));t.classList.add("hasvid");v.play&&v.play().catch(function(){});
}
function refresh(){
  if(!V.call)return;var ps=V.call.participants();
  Object.keys(ps).forEach(function(id){var p=ps[id];var role=p.local?V.role:(V.role==="teacher"?"student":"teacher");
    var vt=p.tracks&&p.tracks.video&&p.tracks.video.state==="playable"?p.tracks.video.persistentTrack:null;
    var at=p.tracks&&p.tracks.audio&&p.tracks.audio.state==="playable"?p.tracks.audio.persistentTrack:null;
    setVideo(role,vt,at)});
  var other=Object.keys(ps).some(function(k){return !ps[k].local});
  note(other?"":"Waiting for the other person to turn on video");
}
function join(){
  if(!V.info||!window.DailyIframe){note("Video is not ready");return}
  if(V.joined)return;V.joined=true;note("Connecting…");$("#vidBtn").hidden=true;
  try{
    V.call=window.DailyIframe.createCallObject({subscribeToTracksAutomatically:true});
    ["participant-joined","participant-updated","participant-left","track-started","track-stopped"].forEach(function(e){V.call.on(e,refresh)});
    V.call.on("error",function(){note("Video problem. Reload the page to try again.");V.joined=false});
    V.call.on("camera-error",function(){CR.toast("Camera or mic is blocked. Allow it in your browser, then tap the button again.");$("#vidBtn").hidden=false;V.joined=false;try{V.call.destroy()}catch(e){}});
    V.call.join({url:V.info.url,token:V.info.token,userName:V.role,startVideoOff:false,startAudioOff:false}).then(refresh,function(){note("Could not join video");V.joined=false;$("#vidBtn").hidden=false});
  }catch(e){note("Video is not available");V.joined=false}
}
function wireButtons(){
  var mic=$("#mic"),cam=$("#cam");
  mic&&mic.addEventListener("click",function(){if(V.call)V.call.setLocalAudio(CR.S.mic)});
  cam&&cam.addEventListener("click",function(){if(V.call)V.call.setLocalVideo(CR.S.cam)});
}
/* Student side: token arrives from the teacher */
V.receive=function(m){
  if(V.role!=="student"||!m||!m.url||!m.token)return;
  V.info={url:m.url,token:m.token};ensureUi();$("#vidBtn").hidden=false;note("");
};
/* Teacher side: ask the function for a room, then offer it to the student */
V.start=function(role,room,send){
  V.role=role;V.send=send;ensureUi();wireButtons();
  if(role!=="teacher")return;
  if(!window.supabase){return}
  V.sb=window.supabase.createClient(SB_URL,SB_KEY);
  V.sb.auth.getSession().then(function(r){
    var s=r&&r.data&&r.data.session;
    if(!s){note("Sign in on the account page to turn on video");return}
    V.sb.functions.invoke("daily-room",{body:{room:room}}).then(function(res){
      if(res.data&&res.data.limit){note(res.data.message||"Free video minutes are used up for this month");return}
      if(res.error||!res.data||!res.data.url){note("Video is not set up yet");return}
      V.full=res.data;V.info={url:res.data.url,token:res.data.teacher};$("#vidBtn").hidden=false;V.offer();
    });
  });
};
V.offer=function(){if(V.full&&V.send)V.send({t:"video",url:V.full.url,token:V.full.student})};
window.CRVIDEO=V;
})();
