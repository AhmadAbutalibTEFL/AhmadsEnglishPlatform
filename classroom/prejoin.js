/* Student pre-join lobby: check the camera, the microphone and the sound, then one Join button.
   The classroom stays behind this screen until the student taps Join, and joining turns the camera and
   microphone on, so nobody has to hunt for a start-video button after the lesson has begun. */
(function(){
'use strict';
var $=function(s){return document.querySelector(s)};
var el=function(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
var P={node:null,vid:null,stream:null,ctx:null,analyser:null,raf:0,level:0,media:'idle',offer:false,busy:false,viewOnly:false,msg:''};

function icon(k){return window.CR&&CR.ISVG?CR.ISVG(k):''}

function build(){
  if(P.node)return P.node;
  var n=el('div','pj');n.id='prejoin';n.hidden=true;
  var card=el('div','pjcard');
  card.append(el('h1','','Join your lesson'));
  card.append(el('p','pjsub','Check your camera and microphone, then tap Join lesson.'));
  var box=el('div','pjvid');
  P.vid=el('video');P.vid.id='pjVid';P.vid.autoplay=true;P.vid.playsInline=true;P.vid.muted=true;P.vid.setAttribute('aria-label','Your camera');
  P.off=el('span','pjoff','Camera is off');P.off.id='pjOff';
  box.append(P.vid,P.off);
  var mic=el('div','pjmic');
  mic.append(el('span','pjlabel','Microphone'));
  var bar=el('div','pjbar');P.bar=el('i');P.bar.id='pjLevel';bar.append(P.bar);
  P.micmsg=el('span','pjmsg','');P.micmsg.id='pjMicMsg';
  mic.append(bar,P.micmsg);
  P.sound=el('button','pjbtn','');P.sound.id='pjSound';P.sound.type='button';
  P.sound.innerHTML=icon('speaker')+'<span>Play a test sound</span>';
  P.sound.onclick=function(){try{window.CR&&CR.sfx&&CR.sfx.good()}catch(e){}P.sound.classList.add('ok');setTimeout(function(){P.sound.classList.remove('ok')},1400)};
  P.join=el('button','pjjoin','Join lesson');P.join.id='pjJoin';P.join.type='button';P.join.disabled=true;P.join.onclick=joinNow;
  P.status=el('p','pjstatus','');P.status.id='pjStatus';P.status.setAttribute('role','status');
  P.retry=el('button','pjlink','Allow camera and microphone');P.retry.id='pjRetry';P.retry.type='button';P.retry.hidden=true;P.retry.onclick=preview;
  P.skip=el('button','pjlink','Join without camera');P.skip.id='pjSkip';P.skip.type='button';P.skip.hidden=true;P.skip.onclick=function(){P.viewOnly=true;P.media='skipped';stopPreview();P.micmsg.textContent='Camera and microphone off';say();P.join.disabled=!P.offer};
  card.append(box,mic,P.sound,P.join,P.status,P.retry,P.skip);
  n.append(card);document.body.append(n);
  return P.node=n;
}

function say(){
  if(!P.status)return;
  var t=P.msg;
  if(!t){
    if(P.media==='pending')t='Checking your camera and microphone…';
    else if(P.media==='denied')t='Your camera and microphone are blocked. You can still join to watch and listen.';
    else t=P.offer?'Your teacher is ready. Tap Join lesson.':'Waiting for your teacher to start the lesson…';
  }
  if(P.status.textContent!==t)P.status.textContent=t;
}

function preview(){
  if(P.media==='skipped')return;
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){blocked('This browser cannot use a camera here. You can still join to watch and listen.');return}
  P.retry.hidden=true;P.media='pending';P.msg='';say();
  navigator.mediaDevices.getUserMedia({video:true,audio:true}).then(function(stream){
    if(!P.node||P.node.hidden||P.media==='skipped'){stream.getTracks().forEach(function(t){t.stop()});return}
    P.stream=stream;P.media='ok';
    P.vid.srcObject=stream;P.vid.play&&P.vid.play().catch(function(){});
    P.off.hidden=true;
    meter(stream);P.join.disabled=!P.offer;say();
  },function(err){
    blocked(err&&err.name==='NotAllowedError'?'Your browser is blocking the camera and microphone. Allow them in the address bar, then tap Allow camera and microphone.':'Your camera or microphone is not available. You can still join to watch and listen.');
  });
}

function blocked(msg){
  P.media='denied';stopPreview();P.off.hidden=false;
  P.retry.hidden=false;P.skip.hidden=false;P.micmsg.textContent='Microphone off';
  P.join.disabled=!P.offer;P.msg=msg;say();
}

function meter(stream){
  try{
    P.ctx=P.ctx||new (window.AudioContext||window.webkitAudioContext)();
    if(P.ctx.state==='suspended')P.ctx.resume().catch(function(){});
    try{P.analyser&&P.analyser.disconnect()}catch(e){}
    var src=P.ctx.createMediaStreamSource(stream);
    P.analyser=P.ctx.createAnalyser();P.analyser.fftSize=1024;
    src.connect(P.analyser);
    var buf=new Uint8Array(P.analyser.fftSize),last=-1;
    cancelAnimationFrame(P.raf);
    (function tick(){
      if(!P.analyser||!P.node||P.node.hidden)return;
      P.analyser.getByteTimeDomainData(buf);
      var peak=0;for(var i=0;i<buf.length;i++){var v=Math.abs(buf[i]-128);if(v>peak)peak=v}
      var pct=Math.max(2,Math.min(100,Math.round(peak/60*100)));
      P.bar.style.width=pct+'%';
      var heard=pct>12?'We can hear you':'Say something to test your microphone';
      if(heard!==P.micmsg.textContent)P.micmsg.textContent=heard;
      P.raf=requestAnimationFrame(tick);
    })();
  }catch(e){P.micmsg.textContent='Microphone test is not available in this browser'}
}

function stopPreview(){
  cancelAnimationFrame(P.raf);P.raf=0;
  try{P.analyser&&P.analyser.disconnect()}catch(e){}
  P.analyser=null;
  if(P.stream){P.stream.getTracks().forEach(function(t){try{t.stop()}catch(e){}});P.stream=null}
  if(P.vid)P.vid.srcObject=null;
}

function open(){
  if(window.CR&&CR.S&&CR.S.teacher)return; /* teachers start the lesson themselves */
  build();P.node.hidden=false;document.body.classList.add('prejoining');
  if(!P.stream&&P.media!=='denied')preview();
  P.join.disabled=!P.offer;if(P.media!=='pending'){P.msg='';say()}
  if(P.node.scrollHeight>P.node.clientHeight)P.node.scrollTop=0;
}

function offer(){
  P.offer=true;
  if(!P.node)build();
  if(P.node.hidden)open();else{P.msg='';P.join.disabled=false;say()}
}

function joinNow(){
  if(P.busy||!P.offer)return;
  P.busy=true;P.join.disabled=true;P.msg='Joining…';say();
  stopPreview();
  if(P.node)P.node.hidden=true;
  document.body.classList.remove('prejoining');
  try{if(window.CRVIDEO&&CRVIDEO._join)CRVIDEO._join()}catch(e){}
  if(P.viewOnly)setTimeout(function(){try{var c=window.CRVIDEO&&CRVIDEO.call;if(c){c.setLocalVideo(false);c.setLocalAudio(false)}}catch(e){}},1200);
  setTimeout(function(){
    P.busy=false;
    if(!(window.CRVIDEO&&CRVIDEO.joined)){P.msg='Could not join. Tap Join lesson to try again.';open()}
  },2500);
}

function hide(){stopPreview();if(P.node)P.node.hidden=true;document.body.classList.remove('prejoining')}

window.CRPREJOIN={open:open,offer:offer,hide:hide,state:function(){return {media:P.media,offer:P.offer,open:!!(P.node&&!P.node.hidden)}}};
})();
