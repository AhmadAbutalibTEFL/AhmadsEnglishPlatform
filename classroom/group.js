/* Private classroom transport. Legacy booking URLs use it only for the enabled pilot teacher. */
(function(){
  'use strict';
  const db='https://crtxvqamgksiigfpmxvg.supabase.co', key='sb_publishable_yzbx9HqvX-fodzJYbVZLnQ_sx8MS_lf';
  const validId=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
  const secret=/^[a-f0-9]{64}$/;
  const $=s=>document.querySelector(s);
  const mk=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n};
  const button=(title,fn)=>{const b=mk('button',title,'group-button');b.type='button';b.onclick=fn;return b};
  const describe=(b,label)=>{b.title=label;b.setAttribute('aria-label',label);};
  const setIcon=(b,icon)=>{if(b.dataset.icon!==icon){b.dataset.icon=icon;b.innerHTML=CR.ISVG(icon);}};
  let keyTip;
  const hideTip=()=>{if(keyTip)keyTip.hidden=true;};
  const iconButton=(icon,label,fn)=>{
    const b=button('',fn);b.classList.add('group-icon-button');describe(b,label);setIcon(b,icon);
    b.addEventListener('focus',()=>{
      if(!b.matches(':focus-visible'))return;
      if(!keyTip){keyTip=mk('span','','group-key-tip');keyTip.setAttribute('aria-hidden','true');document.body.append(keyTip);}
      keyTip.textContent=b.title;keyTip.hidden=false;
      const r=b.getBoundingClientRect(),w=keyTip.offsetWidth;
      keyTip.style.left=Math.max(6,Math.min(r.left+(r.width-w)/2,innerWidth-w-6))+'px';
      keyTip.style.top=(r.top>keyTip.offsetHeight+10?r.top-keyTip.offsetHeight-5:r.bottom+5)+'px';
    });
    b.addEventListener('blur',hideTip);b.addEventListener('click',hideTip);
    b.addEventListener('keydown',e=>{if(e.key==='Escape')hideTip();});
    return b;
  };
  window.addEventListener('resize',hideTip);
  window.addEventListener('scroll',hideTip,true);
  const store=(type,k,v)=>{try{if(v===undefined)return window[type].getItem(k);if(v===null)window[type].removeItem(k);else window[type].setItem(k,v);}catch{}return null};
  const rnd=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');
  function init(q,bridge,oneToOne){
    const booked=!!oneToOne&&/^[0-9a-f]{32}$/i.test(oneToOne.code);
    if((oneToOne&&!booked)||!window.supabase)return false;
    const bookedId=booked?oneToOne.code.toLowerCase().replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/,'$1-$2-$3-$4-$5'):null;
    const ss=window.supabase.createClient(db,key);
    const hash=location.hash.slice(1),isGroup=q.has('group');
    let id=bookedId||q.get('group'),teacher=booked?oneToOne.role==='teacher':q.get('host')==='1',invite='',device='',invites=[],shared='',state=null,ended=false;
    let lessonClockStarted=false;
    let managed=booked||q.get('join')==='1', isBooking=booked, doorControl, doorToggle, doorModes, doorBusy=false, doorNotice, doorQueue, extraSeats, extraLabel, noticeSeen=new Set();
    let entry,entryMsg,entryForm,entryName,entryButton, entryTimer, entryBusy=false, submitted=false, autoJoin=false;
    let adHocLengths=[30,45,50,60], roomLength, backgroundBtn, backgroundOpen=false;
    let layoutBar, layoutStage, layout='sidebar', pinned='', speaker='', nextSpeaker='', speakerTimer, promoted=false;
    let busy=false,timer=0,queue=[],hand=false,call=null,connecting=false,offset=0,flaky=false,connected=false;
    let groupPanel,roster,status,clock,joinVideo,startVideo,courseBtn,inviteBtn,micBtn,camBtn,handBtn,finishBtn;
    let mediaStatus, leaveVideo, audioButton, screen, screenVideo, screenSound, shareBtn, shareStop, shareAudio, shareAudioLabel, shareAudioToggle, shareLabel;
    let background, backgroundLabel, chatToggle, chatForm, chatInput, chatList, reactionBar, reactToggle;
    let shareAnother, floatButton, floatWin=null, floatBusy=false, screenInk, screenPen, inkClear, inkOn=false, stroke=null;
    const svgNS='http://www.w3.org/2000/svg';
    const reactions={up:['👍','Thumbs up'],clap:['👏','Clap'],heart:['❤️','Love it']}, socialRate=new Map();
    let startingMedia=false, blockedAudio=false, localShare=null, sharePublished=false, shareWatch=0, shareGeneration=0, picking=false, mediaInterrupted=false, readShare=null;
    const canCapture=()=>typeof navigator.mediaDevices?.getDisplayMedia==='function';
    const audio=new Map(),tiles=new Map();
    const sessionKey=()=>`cr.group.invite.${id}`;
    const hostKey=()=>`cr.group.host.${id}`;
    async function request(action,extra={}){
      let token=key;
      if(teacher||action==='create'||action==='enabled'){
        const {data}=await ss.auth.getSession();token=data?.session?.access_token;
        if(!token)throw Object.assign(new Error('Sign in on PassMyEnglish first.'),{status:401});
      }
      const r=await fetch(db+'/functions/v1/group-classroom',{method:'POST',headers:{Authorization:'Bearer '+token,apikey:key,'Content-Type':'application/json'},body:JSON.stringify({action,id,mode:teacher?'teacher':'student',...(!teacher&&{invite,device,booking:isBooking}),...extra}),signal:AbortSignal.timeout(12000)});
      const text=await r.text();let d;try{d=JSON.parse(text);}catch{d={error:'Group classrooms are not available yet.'};}
      if(!r.ok)throw Object.assign(new Error(d.error||'The classroom cannot connect.'),{status:r.status});return d;
    }
    async function bookingRoute(){
      // The public routing probe must not trigger CORS preflight. Supabase's gateway
      // replies 404 to OPTIONS for an undeployed function, masking its NOT_FOUND body.
      const r=await fetch(db+'/functions/v1/group-classroom',{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({action:'booking-route',id}),signal:AbortSignal.timeout(12000),credentials:'omit'});
      const d=await r.json();
      if(r.status===404&&d.code==='NOT_FOUND')return false;
      if(r.ok&&typeof d.managed==='boolean')return d.managed;
      throw new Error('Could not verify the meeting. Reload to try again.');
    }
    function labelControl(b,label){
      describe(b,label);
    }
    function useControl(id,label,click,icon=id){
      const b=managed?$('#'+id):iconButton(icon,label,click);
      if(managed){b.onclick=click;labelControl(b,label);}
      return b;
    }
    function msg(s){if(status)status.textContent=s;}
    function activate(){
      bridge.activate({enqueue,finish},teacher);
      $('#shareBtn').hidden=true;$('#bgBtn').hidden=true;$('#fsHint').hidden=true;
      $('#penBtn').hidden=!teacher;$('#cam').hidden=!managed;$('#mic').hidden=!managed;
      if(managed){document.body.classList.add('group-managed');describe($('#give'),'Give star');}
      groupPanel=mk('section','','group-panel');groupPanel.setAttribute('aria-label','Group classroom');
      const panelTitle=mk('div',managed?'CLASSROOM':'GROUP CLASSROOM','group-panel-title');groupPanel.append(panelTitle);
      const line=mk('div','','group-heading');status=mk('span','Connecting…','group-status');status.setAttribute('role','status');clock=mk('span','','group-clock');
      line.append(status,clock);
      const strip=managed?mk('div','','group-meeting-strip'):groupPanel;
      if(managed){strip.append(panelTitle);groupPanel.append(strip);}
      strip.append(line);
      const controls=mk('div','','group-controls');
      if(teacher){
        inviteBtn=useControl('liveBtn',managed?'Invite student':'Invites',inviteDialog,'invite');
        if(managed){inviteBtn.textContent='Invite student';inviteBtn.hidden=false;}else controls.append(inviteBtn);
        courseBtn=iconButton('lessons','Open EST lesson',()=>enqueue({t:'board',board:state?.board==='est'?'slides':'est'}));
        startVideo=iconButton('cam',managed?'Start call':'Start group call',startCall);controls.append(courseBtn,startVideo);
        if(managed){roomLength=mk('span','','group-clock');controls.append(roomLength);}
      }else{
        handBtn=useControl('handBtn','Raise hand',()=>{hand=!hand;handBtn.setAttribute('aria-pressed',String(hand));labelControl(handBtn,hand?'Lower hand':'Raise hand');enqueue({t:'hand',on:hand})},'hand');
        handBtn.setAttribute('aria-pressed','false');if(!managed)controls.append(handBtn);
      }
      if(teacher&&managed)$('#handBtn').hidden=true;
      joinVideo=iconButton('cam','Join call',joinCall);
      micBtn=useControl('mic','Unmute',()=>changeDevice('audio'));
      camBtn=useControl('cam','Camera on',()=>changeDevice('video'));
      audioButton=iconButton('speaker','Enable sound',async()=>{
        blockedAudio=false;
        const results=await Promise.allSettled([...audio.values(),...(screenSound?.srcObject?[screenSound]:[])].map(el=>el.play()));
        if(ended||!connected)return;
        blockedAudio=results.some(r=>r.status==='rejected');mediaControls();
      });
      leaveVideo=iconButton('callEnd','Leave call',()=>dropVideo('You left the call. The lesson stays open.'));
      if(teacher){
        shareBtn=useControl('shareBtn','Share screen',beginShare,'screen');
        shareAudioLabel=mk('label','','group-option');shareAudio=mk('input');shareAudio.type='checkbox';
        shareAudioLabel.append(shareAudio,mk('span','Offer source sound in the picker'));
        if(managed){
          shareAudioToggle=iconButton('speaker','Offer source sound in the picker',()=>{
            shareAudio.checked=!shareAudio.checked;shareAudioToggle.setAttribute('aria-pressed',String(shareAudio.checked));
          });shareAudioToggle.hidden=true;shareAudioToggle.setAttribute('aria-pressed','false');controls.append(shareAudioToggle);
        }
      }
      backgroundLabel=mk('label','','group-option');backgroundLabel.append(mk('span','Camera background'));
      background=mk('select');background.setAttribute('aria-label','Camera background');
      for(const {id,label} of window.CRBG?.CHOICES||[]){const item=mk('option',label);item.value=id;background.append(item);}
      background.value=window.CRBG?.saved()||'off';background.onchange=async()=>{const c=call;if(c&&!(await window.CRBG.apply(c,background.value))&&c===call)mediaMsg('That camera background could not be applied.');};backgroundLabel.append(background);
      if(managed){backgroundBtn=useControl('bgBtn','Background',()=>{backgroundOpen=!backgroundOpen;if(backgroundOpen)closeSheets('background');mediaControls();if(backgroundOpen)background.focus();});backgroundBtn.innerHTML=CR.ISVG('bg');}
      chatToggle=useControl('chatBtn',managed?'Chat with everyone':'Chat',()=>{chatForm.parentNode.hidden=!chatForm.parentNode.hidden;chatToggle.setAttribute('aria-expanded',String(!chatForm.parentNode.hidden));if(!chatForm.parentNode.hidden){if(managed)closeSheets('chat');labelControl(chatToggle,managed?'Chat with everyone':'Chat');chatInput.focus();}},'chat');
      chatToggle.setAttribute('aria-expanded','false');
      reactToggle=useControl('reactBtn','Reactions',()=>{reactionBar.hidden=!reactionBar.hidden;reactToggle.setAttribute('aria-expanded',String(!reactionBar.hidden));if(managed&&!reactionBar.hidden)closeSheets('reactions');},'reactions');
      reactToggle.setAttribute('aria-expanded','false');
      reactionBar=mk('div','','group-controls group-reactions');reactionBar.hidden=true;
      for(const [k,[symbol,name]] of Object.entries(reactions)){const b=button(symbol,()=>{sendSocial('react',k);reactionBar.hidden=true;reactToggle.setAttribute('aria-expanded','false');});describe(b,name);reactionBar.append(b);}
      const chat=mk('section','','group-chat');chat.hidden=true;
      chatList=mk('div','','group-chat-log');chatList.setAttribute('role','log');chatList.setAttribute('aria-label','Group chat');
      chatForm=mk('form','','group-controls');chatInput=mk('input');chatInput.maxLength=300;chatInput.placeholder='Message everyone';chatInput.setAttribute('aria-label','Message everyone');
      const send=iconButton('send','Send');send.type='submit';chatForm.append(chatInput,send);chat.append(chatList,chatForm);
      chatForm.onsubmit=e=>{e.preventDefault();const text=chatInput.value.trim();if(text&&sendSocial('chat',text))chatInput.value='';};
      finishBtn=useControl('endBtn',managed?(teacher?'End lesson':'Leave lesson'):(teacher?'End group lesson':'Leave group lesson'),finish,'callEnd');
      if(!managed)controls.append(chatToggle,reactToggle,finishBtn);
      (managed?[joinVideo,audioButton]:[joinVideo,micBtn,camBtn,shareBtn,audioButton,leaveVideo]).filter(Boolean).forEach(b=>{b.hidden=true;controls.append(b)});
      if(managed)leaveVideo.hidden=true;
      strip.append(controls);
      if(managed){
        backgroundLabel.classList.add('group-flyout','group-bg-flyout');reactionBar.classList.add('group-flyout','group-react-flyout');chat.classList.add('group-flyout');
        if(teacher){mountDoor();strip.append(doorToggle);}
        groupPanel.append(backgroundLabel,reactionBar,chat);
        $('#frame').addEventListener('keydown',e=>{
          if(e.key!=='Escape')return;
          const open=[[doorToggle,doorControl],[chatToggle,chat],[reactToggle,reactionBar],[backgroundBtn,backgroundLabel]].find(([,sheet])=>sheet&&!sheet.hidden);
          if(open){e.stopPropagation();closeSheets();open[0].focus();}
        });
      }else groupPanel.append(...[shareAudioLabel,backgroundLabel].filter(Boolean),reactionBar,chat);
      mediaStatus=mk('p','','group-media-status');mediaStatus.setAttribute('role','status');mediaStatus.hidden=true;strip.append(mediaStatus);
      screen=mk('section','','group-screen');screen.hidden=true;screen.setAttribute('aria-label','Shared screen');
      const screenMedia=mk('div','','group-screen-media');
      screenVideo=mk('video');screenVideo.setAttribute('aria-label','Live screen share');screenVideo.muted=true;screenVideo.autoplay=true;screenVideo.playsInline=true;screenMedia.append(screenVideo);
      screenInk=document.createElementNS(svgNS,'svg');screenInk.classList.add('group-screen-ink');screenInk.setAttribute('viewBox','0 0 1000 1000');screenInk.setAttribute('preserveAspectRatio','none');screenInk.setAttribute('aria-hidden','true');screenMedia.append(screenInk);screen.append(screenMedia);
      screenVideo.addEventListener('resize',fitInk);new ResizeObserver(fitInk).observe(screenMedia);
      const shareBar=mk('div','','group-screen-bar');shareLabel=mk('span');shareBar.append(shareLabel);
      screenSound=mk('audio');screenSound.autoplay=true;screenSound.hidden=true;screen.append(screenSound);
      if(teacher){
        shareStop=iconButton('stop','Stop sharing',()=>stopShare('Screen sharing stopped.'));
        shareAnother=iconButton('screen','Share another source',()=>{if(!picking){stopShare();beginShare();}});
        floatButton=iconButton('popout','Pop out',popOut);
        screenPen=iconButton('pen','Annotate',()=>{inkOn=!inkOn;syncInkControls();});screenPen.setAttribute('aria-pressed','false');
        inkClear=iconButton('eraser','Clear ink',()=>{clearInk();sendInk('ink-clear',null);});
        screenInk.addEventListener('pointerdown',e=>{if(!inkOn||!e.isPrimary||e.button!==0||!sharePublished)return;e.preventDefault();screenInk.setPointerCapture(e.pointerId);stroke={points:[inkPoint(e)],line:addInk([]),id:e.pointerId};});
        screenInk.addEventListener('pointermove',e=>{if(stroke?.id===e.pointerId&&stroke.points.length<250){stroke.points.push(inkPoint(e));inkPath(stroke.line,stroke.points);}});
        const end=e=>{if(stroke?.id!==e.pointerId)return;const points=stroke.points;stroke=null;if(points.length===1)points.push(inkPoint(e));sendInk('ink',points);};
        screenInk.addEventListener('pointerup',end);screenInk.addEventListener('pointercancel',end);
        const actions=mk('div','','group-controls');actions.append(screenPen,inkClear,shareAnother,floatButton,shareStop);shareBar.append(actions);
      }
      screen.append(shareBar);$('#slidebody').append(screen);
      roster=mk('div','','group-roster');groupPanel.append(roster);
      if(managed){$('.bar').before(groupPanel);roster.hidden=true;}else $('.side').append(groupPanel);
      if(managed){
        layoutStage=mk('section','','group-layout-stage');layoutStage.hidden=true;layoutStage.setAttribute('aria-label','Participant stage');$('#slidebody').append(layoutStage);
        layoutBar=mk('div','','group-controls group-layout-picker');layoutBar.setAttribute('aria-label','Your call layout');layoutBar.setAttribute('role','group');
        for(const [key,label,icon] of [['sidebar','Filmstrip','layoutSide'],['speaker','Speaker','layoutSpeaker'],['gallery','Gallery','layoutGrid']]){const b=iconButton(icon,label,()=>{layout=key;syncLayout();});b.dataset.layout=key;layoutBar.append(b);}
        strip.insertBefore(layoutBar,mediaStatus);
      }
      if(!teacher){$('#stage').inert=true;$('#widgets').inert=true;$('#overlays').inert=true;$('.nav').inert=true;$('#lessonBtn').disabled=true;}
      window.CR_GROUP_COURSE?.mount(teacher,enqueue);
      setInterval(tickClock,1000);
    }
    function render(s,force){
      state=s;isBooking=!!s.booking||booked;offset=s.now-Date.now();
      if(isBooking&&!lessonClockStarted){lessonClockStarted=true;window.CRLESSON?.start(teacher?'teacher':'student',id.replaceAll('-',''),null);}
      const drawing=!!s.oneToOneDrawing;
      if(managed){document.body.classList.toggle('group-book-drawing',drawing);if(!teacher||!drawing)CR.setStudentDraw(!!s.studentDraw);}
      bridge.receive(s,!!force);
      document.body.classList.toggle('group-est-open',s.board==='est');
      window.CR_GROUP_COURSE?.render(s,flaky);
      const peers=s.seats.filter(p=>p.online).length;
      msg(teacher ? (peers?`${peers} of ${s.door?.capacity??s.seats.length} students connected`:'Waiting for students') : s.teacherOnline?'Teacher connected':'Teacher reconnecting…');
      if(teacher){describe(courseBtn,s.board==='est'?'Back to slides':'Open EST lesson');setIcon(courseBtn,s.board==='est'?'slides':'lessons');startVideo.hidden=s.video||!s.videoEnabled;startVideo.disabled=!peers||startingMedia;if(roomLength){roomLength.textContent=`${s.minutes}-minute room`;roomLength.hidden=s.video;}}else{hand=!!s.seats.find(x=>x.id===s.you)?.hand;handBtn.setAttribute('aria-pressed',String(hand));labelControl(handBtn,hand?'Lower hand':'Raise hand');}
      updateRoster(s);if(s.door&&teacher)renderDoor(s.door);
      if(!s.mediaEnabled&&(call||connecting))dropVideo('The call is unavailable. The lesson stays open.');
      drawVideo();mediaControls();tickClock();
      if(s.ended)close('Group lesson ended.');
      if(managed&&autoJoin&&s.video&&!connected&&!connecting){autoJoin=false;joinCall();}
    }
    function updateRoster(s){
      const list=[{id:'teacher',num:0,online:s.teacherOnline},...s.seats];
      for(const p of list){
        let box=tiles.get(p.id);
        if(!box){
          box=mk('div','','group-person');box.append(mk('div','','group-preview'),mk('span','','group-person-label'));
          if(managed){const pin=iconButton('pin','Pin',()=>{pinned=pinned===p.id?'':p.id;if(pinned)layout='speaker';syncLayout();});pin.classList.add('group-pin');box.append(pin);}
          if(teacher&&p.num){const lower=iconButton('hand','Lower hand',()=>enqueue({t:'lower-hand',seat:p.id}));lower.classList.add('group-lower-hand');describe(lower,'Lower Student '+p.num+' hand');lower.hidden=true;box.append(lower);}
          roster.append(box);tiles.set(p.id,box);
        }
        const lower=box.querySelector('.group-lower-hand');if(lower)lower.hidden=!p.hand;
        box.querySelector('.group-person-label').textContent=`${p.num?(p.name||'Student '+p.num):'Teacher'}${p.id===s.you?' (you)':''}${p.hand?' · Hand up':''}${p.online?'':' · Away'}`;
        box.dataset.person=p.name||(p.num?'Student '+p.num:'Teacher');box.classList.toggle('group-online',p.online);
      }
    }
    function closeSheets(except){
      if(except!=='door'&&doorControl){doorControl.hidden=true;doorToggle.setAttribute('aria-expanded','false');}
      if(except!=='chat'){chatForm.parentNode.hidden=true;chatToggle.setAttribute('aria-expanded','false');}
      if(except!=='reactions'){reactionBar.hidden=true;reactToggle.setAttribute('aria-expanded','false');}
      if(except!=='background'){backgroundOpen=false;backgroundLabel.hidden=true;backgroundBtn.setAttribute('aria-expanded','false');}
    }
    function mountDoor(){
      doorToggle=iconButton('doorWaiting','Meeting door',()=>{
        doorControl.hidden=!doorControl.hidden;doorToggle.setAttribute('aria-expanded',String(!doorControl.hidden));
        if(!doorControl.hidden){closeSheets('door');doorModes.get(state?.door?.mode||'waiting')?.focus();}
      });
      doorToggle.setAttribute('aria-expanded','false');doorToggle.setAttribute('aria-controls','meetingDoorOptions');
      doorControl=mk('section','','group-door group-flyout');doorControl.id='meetingDoorOptions';doorControl.hidden=true;const top=mk('div','','group-controls');
      const title=mk('span','Meeting door','group-door-label');top.setAttribute('role','group');top.setAttribute('aria-label','Meeting door');top.append(title);
      doorModes=new Map();
      for(const [id,label,icon] of [['open','Open door','doorOpen'],['waiting','Waiting room','doorWaiting'],['closed','Close door','doorClosed']]){
        const b=iconButton(icon,label,async()=>{
          if(doorBusy||state?.door?.mode===id)return;
          doorBusy=true;for(const item of doorModes.values())item.setAttribute('aria-disabled','true');
          try{await request('door',{door:id});}catch(e){CR.toast(e.message);}
          finally{doorBusy=false;for(const item of doorModes.values())item.removeAttribute('aria-disabled');poll();}
        });b.setAttribute('aria-pressed','false');doorModes.set(id,b);top.append(b);
      }
      doorControl.append(top);
      extraLabel=mk('label','','group-option');extraSeats=mk('input');extraSeats.type='checkbox';extraLabel.append(extraSeats,mk('span','Allow more students'));extraLabel.hidden=true;doorControl.append(extraLabel);
      extraSeats.onchange=async()=>{extraSeats.disabled=true;try{await request('seats',{expand:extraSeats.checked});}catch(e){CR.toast(e.message);}finally{extraSeats.disabled=false;poll();}};
      doorNotice=mk('div','','group-door-notice');doorNotice.setAttribute('role','status');doorControl.append(doorNotice);
      doorQueue=mk('ul','','group-door-queue');doorControl.append(doorQueue); groupPanel.append(doorControl);
    }
    function renderDoor(d){
      if(!doorControl)return;
      for(const [id,b] of doorModes)b.setAttribute('aria-pressed',String(id===d.mode));
      extraLabel.hidden=false;extraSeats.checked=d.capacity>1;extraSeats.disabled=!!d.frozen;
      const pending=d.pending||[], open=d.mode==='waiting';
      setIcon(doorToggle,{open:'doorOpen',waiting:'doorWaiting',closed:'doorClosed'}[d.mode]);
      doorToggle.dataset.waiting=open&&pending.length?String(pending.length):'';
      describe(doorToggle,`Meeting door · ${d.mode==='waiting'?'Waiting room':d.mode==='closed'?'Closed':'Open'}${open&&pending.length?` · ${pending.length} waiting`:''}`);
      doorNotice.textContent=open?(pending.length?`${pending.length} waiting to join`:'Nobody is waiting'):(d.mode==='closed'?(d.closing?'Closing · blocking new joins while existing join passes expire':'New joins are blocked'):'Anyone with your link can request a seat');
      if(open){
        const ids=new Set(pending.map(x=>x.id));
        for(const x of pending)if(!noticeSeen.has(x.id)){noticeSeen.add(x.id);CR.toast(`${x.name} is waiting to join`);}
        for(const li of doorQueue.children)if(!ids.has(li.dataset.id))li.remove();
        for(const x of pending)if(!Array.from(doorQueue.children).some(li=>li.dataset.id===x.id)){
          const li=mk('li','','group-controls');li.dataset.id=x.id;li.append(mk('span',`${x.name} · guest name`));
          for(const [allow,label] of [[true,'Admit'],[false,'Decline']]){
            const b=iconButton(allow?'check':'x',`${label} ${x.name}`,async()=>{for(const el of li.querySelectorAll('button'))el.disabled=true;
              try{await request('decide',{requestId:x.id,admit:allow});li.remove();}catch(e){CR.toast(e.message);for(const el of li.querySelectorAll('button'))el.disabled=false;}finally{poll();}
            });li.append(b);
          }
          doorQueue.append(li);
        }
      }else doorQueue.replaceChildren();
      doorQueue.hidden=!open||!pending.length;
    }
    function syncLayout(){
      if(!layoutBar)return;
      layoutBar.hidden=!connected;roster.hidden=!connected;
      for(const b of layoutBar.children)b.setAttribute('aria-pressed',String(b.dataset.layout===layout));
      const stageOn=connected&&layout!=='sidebar'&&screen.hidden;
      $('#stage').inert=stageOn||(!teacher&&!state?.studentDraw);
      document.body.classList.toggle('group-layout-on',stageOn);
      if(stageOn&&roster.parentNode!==layoutStage)layoutStage.append(roster);
      else if(!stageOn&&roster.parentNode!==groupPanel)groupPanel.append(roster);
      layoutStage.hidden=!stageOn;
      roster.dataset.layout=stageOn?layout:'sidebar';
      const focus=pinned||speaker||'teacher';
      for(const [id,box] of tiles){
        box.classList.toggle('group-speaking',connected&&id===speaker);
        box.classList.toggle('group-focused',id===focus&&stageOn&&layout==='speaker');
        const pin=box.querySelector('.group-pin');pin.hidden=!connected;
        describe(pin,`${id===pinned?'Unpin':'Pin'} ${box.dataset.person}`);pin.setAttribute('aria-pressed',String(id===pinned));
      }
    }
    function selectSpeaker(event){
      const p=Object.values(call?.participants()||{}).find(x=>x.session_id===event?.activeSpeaker?.peerId);
      const uid=p?.user_id===state?.videoTeacherId?'teacher':p?.user_id;
      if(!uid||!tiles.has(uid)||uid===nextSpeaker)return;
      nextSpeaker=uid;clearTimeout(speakerTimer);
      speakerTimer=setTimeout(()=>{speaker=nextSpeaker;syncLayout();},uid==='teacher'?600:850);
    }
    function tickClock(){if(!clock||!state)return;const left=Math.max(0,Math.ceil((state.expires-Date.now()-offset)/1000));clock.textContent=`${Math.floor(left/60)}:${String(left%60).padStart(2,'0')} left`;if(left===0&&!ended)close('Group lesson ended.');}
    function enqueue(event){
      if(ended||(!teacher&&event.t!=='hand'&&!(state?.studentDraw&&event.t==='ann')))return;
      if(event.t==='misc'&&!state?.oneToOneDrawing)return;
      if(event.t==='p'&&event.e==='pointermove'&&!event.d)return;
      if(event.t==='s'||event.t==='ann'||event.t==='est-scroll'){const i=queue.findLastIndex(x=>x.t===event.t&&x.key===event.key);if(i>=0)queue.splice(i,1)}
      if(event.t==='p'&&event.e==='pointermove'&&queue.at(-1)?.e==='pointermove')queue.pop();
      if(queue.length>=400){msg('Too many classroom updates. Pause for a moment.');return}
      queue.push(event);if(!busy){clearTimeout(timer);timer=setTimeout(poll,70)}
    }
    async function poll(){
      if(ended||busy)return;clearTimeout(timer);busy=true;
      let batch=queue.splice(0,45);
      while(batch.length>1&&new TextEncoder().encode(JSON.stringify(batch)).length>58000) queue.unshift(batch.pop());
      if(batch.length===1&&new TextEncoder().encode(JSON.stringify(batch)).length>58000)batch=[];
      try{
        const d=await request('sync',{epoch:state?.epoch??0,events:batch});
        const recovering=flaky;flaky=false;document.body.classList.remove('group-reconnecting');render(d.state,recovering&&teacher&&batch.length===0);
      }catch(e){
        if([401,403,409,410].includes(e.status)){close(e.message);return;}
        // Network replies can be lost after a commit. Do not blindly replay a non-idempotent click.
        flaky=true;document.body.classList.add('group-reconnecting');window.CR_GROUP_COURSE?.render(state,true);if(teacher&&(localShare||picking))stopShare('Screen share stopped while reconnecting. Share again when online.');drawScreen();msg('Reconnecting… The last shared page stays here.');
      }finally{busy=false;if(!ended)timer=setTimeout(poll,queue.length?110:flaky?2100:1650)}
    }
    function inviteDialog(){
      if(!teacher)return;
      if(managed){
        const root=CR.openModal('<h2>Share meeting link <button type="button" aria-label="Close">✕</button></h2><div class="livebox" id="groupLinks"></div>');
        root.querySelector('h2 button').onclick=CR.closeModal2;const list=root.querySelector('#groupLinks'),url=new URL(location.pathname,location.origin);
        if(isBooking){url.searchParams.set('room',id.replaceAll('-',''));url.searchParams.set('role','student');}
        else if(shared){url.searchParams.set('group',id);url.searchParams.set('join','1');url.hash=shared;}
        else {list.append(mk('p','This meeting link stays in the tab that created it. Share it from that tab.'));return;}
        const field=mk('input');field.readOnly=true;field.value=url.href;field.setAttribute('aria-label','Meeting link');
        list.append(mk('p','Send this one link to the students. Your meeting door controls who enters.'),field,button('Copy link',async()=>{try{await navigator.clipboard.writeText(field.value);CR.toast('Link copied');}catch{field.focus();field.select();}}));
        if(navigator.share)list.append(button('Share…',()=>navigator.share({title:'Join my English class',url:field.value}).catch(()=>{})));
        return;
      }
      const root=CR.openModal('<h2>Private group invites <button type="button" aria-label="Close">✕</button></h2><div class="livebox" id="groupLinks"></div>');
      root.querySelector('h2 button').onclick=CR.closeModal2;const list=root.querySelector('#groupLinks');
      list.append(mk('small','Send one link to each student. Each link is for one browser and expires when the lesson ends.'));
      invites.forEach(x=>{const url=new URL(location.pathname,location.origin);url.searchParams.set('group',id);url.hash=x.token;
        const label=mk('label','Student '+x.num), inp=mk('input');inp.readOnly=true;inp.value=url.href;label.append(inp);
        list.append(label,button('Copy student '+x.num+' link',async()=>{try{await navigator.clipboard.writeText(inp.value);CR.toast('Link copied')}catch{inp.focus();inp.select();CR.toast('Select and copy the link')}}));});
      if(!invites.length)list.append(mk('p','Links are only saved in the tab that opened this lesson.'));
    }
    // Same-call chat/reactions only. No messages enter the saved board or group database.
    function showSocial(who,kind,value,mine=false){
      const seat=state?.seats.find(x=>x.id===who),name=mine?'You':who==='teacher'?'Teacher':seat?(seat.name||'Student '+seat.num):'';
      if(!name)return;
      if(kind==='react'){CR.toast(name+' '+reactions[value][0]);return;}
      const row=mk('p','','group-chat-item');row.append(mk('b',name+': '),document.createTextNode(value));chatList.append(row);
      while(chatList.children.length>100)chatList.firstChild.remove();chatList.scrollTop=chatList.scrollHeight;
      if(!mine&&chatForm.parentNode.hidden)labelControl(chatToggle,managed?'Chat with everyone · New message':'Chat · New');
    }
    function sendSocial(kind,value){
      if(!connected||!call||ended)return false;
      try{call.sendAppMessage({classroomGroup:1,kind,value},'*');showSocial(state.you,kind,value,true);return true;}
      catch{mediaMsg('Could not send that to the call.');return false;}
    }
    function receiveSocial(event){
      if(!connected||!call||ended)return;
      const sender=call.participants()[event.fromId],data=event.data;
      if(!sender||sender.local||data?.classroomGroup!==1)return;
      const who=sender.user_id===state?.videoTeacherId?'teacher':sender.user_id;
      if(who!=='teacher'&&!state?.seats.some(x=>x.id===who))return;
      if(data?.classroomGroup===1&&typeof data.kind==='string'&&who==='teacher'&&!teacher&&!screen.hidden){
        if(data.kind==='ink-clear'){clearInk();return;}
        if(data.kind==='ink'&&Array.isArray(data.value)&&data.value.length>=2&&data.value.length<=250&&data.value.every(p=>Array.isArray(p)&&p.length===2&&p.every(x=>Number.isInteger(x)&&x>=0&&x<=1000))){addInk(data.value);return;}
      }
      if(typeof data.value!=='string')return;
      if(!((data.kind==='chat'&&data.value.length<=300&&data.value.trim())||(data.kind==='react'&&Object.hasOwn(reactions,data.value))))return;
      const now=Date.now();if(now-(socialRate.get(who)||0)<350)return;socialRate.set(who,now);
      showSocial(who,data.kind,data.value);
    }
    function mediaMsg(text){if(mediaStatus){mediaStatus.textContent=text;mediaStatus.hidden=!text;}}
    function mediaControls(){
      if(!joinVideo)return;
      document.body.classList.toggle('group-call-connected',connected&&!ended);
      joinVideo.hidden=ended||!state?.video||connected;
      joinVideo.disabled=connecting;
      describe(joinVideo,connecting?'Joining…':'Join call');
      const mediaReady=connected&&!ended, audioOn=!!(mediaReady&&call?.localAudio()), cameraOn=!!(mediaReady&&call?.localVideo());
      if(managed){micBtn.classList.toggle('off',!audioOn);camBtn.classList.toggle('off',!cameraOn);if(!mediaReady)micBtn.disabled=camBtn.disabled=true;else if(!changingDevice)micBtn.disabled=camBtn.disabled=false;}
      else micBtn.hidden=camBtn.hidden=leaveVideo.hidden=!mediaReady;
      labelControl(micBtn, audioOn?'Mute':'Unmute');
      labelControl(camBtn, cameraOn?'Camera off':'Camera on');
      if(!managed){setIcon(micBtn,audioOn?'mic':'micOff');setIcon(camBtn,cameraOn?'cam':'camOff');}
      micBtn.setAttribute('aria-pressed',String(!!(connected&&call?.localAudio())));
      camBtn.setAttribute('aria-pressed',String(!!(connected&&call?.localVideo())));
      audioButton.hidden=ended||!connected||!blockedAudio;
      const backgroundsAvailable=!!(mediaReady&&window.CRBG?.supported());
      if(backgroundBtn){backgroundBtn.hidden=!backgroundsAvailable;backgroundBtn.setAttribute('aria-expanded',String(backgroundsAvailable&&backgroundOpen));}
      backgroundLabel.hidden=!backgroundsAvailable||(managed&&!backgroundOpen);
      chatToggle.disabled=!(connected&&!ended);
      reactToggle.disabled=!(connected&&!ended);
      if(shareBtn){
        const canShare=mediaReady&&canCapture();
        shareBtn.hidden=managed?!canCapture():!canShare;
        shareBtn.disabled=!canShare||picking||mediaInterrupted||flaky;
        shareAudioLabel.hidden=!canShare;shareAudio.disabled=shareBtn.disabled;
        if(shareAudioToggle){shareAudioToggle.hidden=!canShare;shareAudioToggle.disabled=shareBtn.disabled||!!localShare;}
        labelControl(shareBtn,localShare?'Stop sharing':picking?'Choose a tab or window…':'Share screen');
        shareBtn.setAttribute('aria-pressed',String(!!localShare));
        shareBtn.onclick=localShare?()=>stopShare('Screen sharing stopped.'):beginShare;
        shareAnother.disabled=shareBtn.disabled;floatButton.hidden=!window.documentPictureInPicture?.requestWindow;
        updateFloatControls();
      }
    }
    let changingDevice=false;
    async function changeDevice(kind){
      const c=call,b=kind==='audio'?micBtn:camBtn;if(!connected||!c||b.disabled||changingDevice)return;
      b.disabled=true;changingDevice=true;
      try{if(kind==='audio')await c.setLocalAudio(!c.localAudio());else await c.setLocalVideo(!c.localVideo());}
      catch{if(c===call)mediaMsg(kind==='audio'?'Could not change your microphone. Check browser permissions.':'Could not change your camera. Check browser permissions.');}
      finally{changingDevice=false;b.disabled=false;mediaControls();}
    }
    async function startCall(){
      if(startVideo.disabled||ended)return;
      startingMedia=true;startVideo.disabled=true;
      try{await request('start-video');await joinCall();await poll();}
      catch(e){if(!ended)mediaMsg(e.message);}
      finally{startingMedia=false;startVideo.disabled=ended||!state?.seats.some(x=>x.online);}
    }
    const playable=(participant,kind)=>{
      const track=participant?.tracks?.[kind];const media=track?.persistentTrack||track?.track;
      return track?.state==='playable'&&media?.readyState==='live'?media:null;
    };
    function drawScreen(){
      if(!screen)return;
      const teacherId=state?.videoTeacherId;
      const publisher=call&&teacherId&&Object.values(call.participants()).find(p=>p.user_id===teacherId&&p.local===teacher);
      const track=ended||!connected||mediaInterrupted||flaky||!state?.teacherOnline?null:teacher?(sharePublished?localShare?.getVideoTracks()[0]:null):playable(publisher,'screenVideo');
      const active=track?.readyState==='live'&&(!track.muted||teacher);
      if(readShare!==track||!active)clearInk();
      if(readShare!==track){
        if(readShare)for(const e of ['mute','unmute','ended'])readShare.removeEventListener(e,drawScreen);
        readShare=track;
        if(readShare)for(const e of ['mute','unmute','ended'])readShare.addEventListener(e,drawScreen);
      }
      if(active){
        if(screenVideo.srcObject?.getVideoTracks()[0]!==track){screenVideo.srcObject=new MediaStream([track]);screenVideo.play().catch(()=>{});}
      }else screenVideo.srcObject=null;
      const sound=active&&!teacher?playable(publisher,'screenAudio'):null;
      if(sound&&screenSound.srcObject?.getAudioTracks()[0]!==sound){
        screenSound.srcObject=new MediaStream([sound]);screenSound.play().catch(()=>{if(screenSound.srcObject?.getAudioTracks()[0]===sound){blockedAudio=true;mediaControls();}});
      }else if(!sound)screenSound.srcObject=null;
      const hasSound=teacher?localShare?.getAudioTracks().some(t=>t.readyState==='live'):!!sound;
      shareLabel.textContent=(teacher?'You are sharing your screen':'Teacher is sharing their screen')+(hasSound?' · Shared sound':'');
      screen.hidden=!active;
      if(active)fitInk();else if(teacher&&inkOn){inkOn=false;syncInkControls();}
      document.body.classList.toggle('group-screen-live',!!active);syncLayout();
    }
    function fitInk(){
      if(!screenInk||!screenVideo.videoWidth||!screenVideo.videoHeight)return;
      const w=screenVideo.clientWidth,h=screenVideo.clientHeight,d=Math.min(w/screenVideo.videoWidth,h/screenVideo.videoHeight);
      const iw=screenVideo.videoWidth*d,ih=screenVideo.videoHeight*d;
      Object.assign(screenInk.style,{width:iw+'px',height:ih+'px',left:(w-iw)/2+'px',top:(h-ih)/2+'px'});
    }
    function inkPoint(e){const r=screenInk.getBoundingClientRect(),v=(p,o,d)=>Math.round(Math.min(1,Math.max(0,(p-o)/Math.max(1,d)))*1000);return [v(e.clientX,r.left,r.width),v(e.clientY,r.top,r.height)];}
    function inkPath(line,points){line.setAttribute('points',points.map(p=>p.join(',')).join(' '));}
    function addInk(points){const line=document.createElementNS(svgNS,'polyline');inkPath(line,points);screenInk.append(line);while(screenInk.childElementCount>40)screenInk.firstChild.remove();return line;}
    function clearInk(){stroke=null;screenInk?.replaceChildren();}
    function syncInkControls(){if(screenPen){screenPen.setAttribute('aria-pressed',String(inkOn));describe(screenPen,inkOn?'Done annotating':'Annotate');screenInk.classList.toggle('active',inkOn);}}
    function sendInk(kind,value){if(!teacher||!sharePublished||!call)return;try{call.sendAppMessage({classroomGroup:1,kind,value},'*');}catch{mediaMsg('Could not send annotations to the call.');}}
    function updateFloatControls(){
      if(!floatWin||floatWin.closed)return;
      const d=floatWin.document;
      d.querySelector('[data-mic]').textContent=micBtn.getAttribute('aria-label');
      d.querySelector('[data-cam]').textContent=camBtn.getAttribute('aria-label');
      const preview=d.querySelector('video');if(preview.srcObject!==screenVideo.srcObject){preview.srcObject=screenVideo.srcObject;preview.play().catch(()=>{});}
    }
    async function popOut(){
      if(!teacher||!sharePublished||floatBusy||floatWin&&!floatWin.closed)return;
      floatBusy=true;
      try{
        const w=await window.documentPictureInPicture.requestWindow({width:330,height:240});
        if(ended||!sharePublished){w.close();return;}
        const d=w.document;d.title='Group classroom controls';
        d.body.style.cssText='margin:0;padding:10px;display:grid;gap:9px;background:#15182e;color:#fff;font:14px system-ui';
        const video=d.createElement('video');video.muted=true;video.autoplay=true;video.playsInline=true;video.style.cssText='width:100%;max-height:65vh;object-fit:contain;background:#080b1a';d.body.append(video);
        const b=(label,fn)=>{const x=d.createElement('button');x.type='button';x.textContent=label;x.onclick=fn;d.body.append(x);return x;};
        b('Mute',()=>changeDevice('audio')).dataset.mic='';b('Camera off',()=>changeDevice('video')).dataset.cam='';b('Stop sharing',()=>stopShare('Screen sharing stopped.'));
        floatWin=w;w.addEventListener('pagehide',()=>{video.srcObject=null;if(floatWin===w)floatWin=null;},{once:true});updateFloatControls();
      }catch{if(!ended&&sharePublished)mediaMsg('Could not pop out controls in this browser.');}
      finally{floatBusy=false;}
    }
    async function beginShare(){
      const c=call;if(!teacher||!c||!connected||picking||localShare||mediaInterrupted||flaky||ended||!canCapture())return;
      const generation=++shareGeneration;picking=true;mediaControls();let chosen;
      try{
        const wantSound=!!shareAudio.checked;
        chosen=await navigator.mediaDevices.getDisplayMedia({video:true,audio:wantSound,selfBrowserSurface:'exclude',systemAudio:'exclude',windowAudio:wantSound?'window':'exclude'});
        const track=chosen.getVideoTracks()[0];
        if(generation!==shareGeneration||c!==call||!connected||mediaInterrupted||flaky||ended||!track||track.readyState!=='live')return;
        if(!wantSound)for(const audioTrack of chosen.getAudioTracks()){audioTrack.stop();chosen.removeTrack(audioTrack);}
        localShare=chosen;track.addEventListener('ended',()=>{if(localShare===chosen)stopShare('Screen sharing stopped.');},{once:true});
        mediaMsg('Starting screen share…');
        shareWatch=setTimeout(()=>{if(localShare===chosen&&!sharePublished)stopShare('Screen sharing did not start. Try again.');},10000);
        await c.startScreenShare({mediaStream:chosen});
      }catch(e){
        if(localShare===chosen&&chosen)stopShare('Could not share your screen.');
        else if(generation===shareGeneration&&c===call&&!ended)mediaMsg(e?.name==='NotAllowedError'||e?.name==='AbortError'?'Screen sharing canceled.':'Screen sharing needs screen-recording permission on this device.');
      }finally{
        if(chosen&&localShare!==chosen)chosen.getTracks().forEach(t=>t.stop());
        picking=false;mediaControls();
      }
    }
    function stopShare(message){
      const c=call,stream=localShare;shareGeneration++;localShare=null;sharePublished=false;clearTimeout(shareWatch);
      stream?.getTracks().forEach(t=>t.stop());
      if(c&&stream)Promise.resolve().then(()=>c.stopScreenShare()).catch(()=>{});
      if(floatWin&&!floatWin.closed)floatWin.close();floatWin=null;
      drawScreen();mediaControls();if(message&&!ended)mediaMsg(message);
    }
    function drawVideo(){
      if(!call||!connected){drawScreen();return;}
      const active=new Set();
      Object.values(call.participants()).forEach(p=>{
        const who=p.user_id, uid=who===state?.videoTeacherId?'teacher':who;const box=tiles.get(uid);if(!who||!box)return;
        active.add(uid);const preview=box.firstChild, track=playable(p,'video');
        let v=preview.querySelector('video');if(track){if(!v){v=mk('video');v.autoplay=true;v.playsInline=true;v.muted=true;preview.append(v);}if(v.srcObject?.getTracks()[0]!==track){v.srcObject=new MediaStream([track]);v.play().catch(()=>{});}}else if(v){v.srcObject=null;v.remove();}
        const a=!p.local?playable(p,'audio'):null;
        if(a){let el=audio.get(uid);if(!el){el=mk('audio');el.autoplay=true;el.hidden=true;groupPanel.append(el);audio.set(uid,el);}if(el.srcObject?.getTracks()[0]!==a){el.srcObject=new MediaStream([a]);el.play().catch(()=>{if(audio.get(uid)===el&&connected){blockedAudio=true;mediaControls();}});}}
        else if(audio.has(uid))clearAudio(uid);
      });
      if(managed&&!promoted&&[...active].filter(id=>id!=='teacher').length>=2){promoted=true;groupPanel.querySelector('.group-panel-title').textContent='GROUP CALL';groupPanel.classList.add('group-promoted');}
      if(speaker&&!active.has(speaker)){speaker='';nextSpeaker='';clearTimeout(speakerTimer);}
      if(!active.has(pinned))pinned='';
      for(const [uid,box] of tiles)if(!active.has(uid)){const v=box.querySelector('video');if(v){v.srcObject=null;v.remove();}}
      for(const uid of audio.keys())if(!active.has(uid))clearAudio(uid);
      drawScreen();mediaControls();
    }
    function clearAudio(uid){const el=audio.get(uid);if(el){el.srcObject=null;el.remove();audio.delete(uid);}}
    let callGeneration=0;
    async function joinCall(){
      if(connecting||connected||ended)return;const generation=++callGeneration;
      connecting=true;mediaMsg('Joining the call…');mediaControls();
      try{
        if(!window.DailyIframe)throw new Error('Video did not load. Reopen the lesson to try again.');
        const d=await request('video-token');if(ended||generation!==callGeneration)return;
        const c=window.DailyIframe.createCallObject({subscribeToTracksAutomatically:true});call=c;
        const current=()=>c===call&&!ended;
        ['participant-joined','participant-updated','participant-left','track-started','track-stopped'].forEach(e=>c.on(e,()=>{if(current())drawVideo();}));
        if(managed)c.on('active-speaker-change',e=>{if(current())selectSpeaker(e);});
        c.on('left-meeting',()=>{if(current())dropVideo('Call disconnected. Rejoin when ready.');});
        c.on('error',()=>{if(current())dropVideo('Call disconnected. Rejoin when ready.');});
        c.on('camera-error',()=>{if(current())mediaMsg('Check your browser’s camera or microphone permission.');});
        c.on('local-screen-share-started',()=>{if(current()&&localShare&&!mediaInterrupted&&!flaky){
          sharePublished=true;clearTimeout(shareWatch);drawScreen();
          mediaMsg(localShare.getAudioTracks().length?'Sharing picture and source sound. Your mic is separate.':shareAudio.checked?'Picture is sharing, but the selected source did not provide sound. Try a browser tab and select Share tab audio.':'Sharing your screen. Your microphone controls are unchanged.');
        }});
        c.on('local-screen-share-stopped',()=>{if(current()&&localShare)stopShare('Screen sharing stopped.');});
        c.on('nonfatal-error',e=>{if(current()&&localShare&&e.type==='screen-share-error')stopShare('Could not share your screen.');});
        c.on('network-connection',e=>{
          if(!current()||e.type!=='sfu')return;
          if(e.event==='interrupted'){
            mediaInterrupted=true;stopShare();mediaMsg('Call reconnecting… The lesson stays here.');
          }else if(e.event==='connected'&&mediaInterrupted){
            mediaInterrupted=false;mediaMsg(teacher?'Call reconnected. Tap Share screen to share again.':'Call reconnected.');drawVideo();
          }
        });
        c.on('app-message',e=>{if(current())receiveSocial(e);});
        await c.join({url:d.url,token:d.token,startAudioOff:true,startVideoOff:true});if(!current())return;
        if(window.CRBG?.supported()&&background.value!=='off')window.CRBG.apply(c,background.value);
        connected=true;drawVideo();mediaMsg(teacher&&!canCapture()?'Call connected. To share your screen, join from a supported desktop browser.':'Call connected.');
      }catch(e){if(!ended&&generation===callGeneration)dropVideo(e.message||'Video could not connect.');}
      finally{if(generation===callGeneration){connecting=false;mediaControls();}}
    }
    function dropVideo(message){
      clearTimeout(speakerTimer);speaker=nextSpeaker='';
      const old=call;call=null;connected=false;connecting=false;callGeneration++;mediaInterrupted=false;blockedAudio=false;
      stopShare();for(const uid of audio.keys())clearAudio(uid);
      if(chatForm){chatForm.parentNode.hidden=true;chatList.replaceChildren();chatInput.value='';chatToggle.setAttribute('aria-expanded','false');labelControl(chatToggle,managed?'Chat with everyone':'Chat');reactionBar.hidden=true;reactToggle.setAttribute('aria-expanded','false');socialRate.clear();}
      for(const box of tiles.values()){const v=box.querySelector('video');if(v){v.srcObject=null;v.remove();}}
      if(old)Promise.resolve().then(()=>old.destroy()).catch(()=>{});
      if(message&&!ended)mediaMsg(message);mediaControls();
    }
    function close(reason){if(ended)return;ended=true;clearTimeout(timer);bridge.stop();dropVideo();mediaMsg('');msg(reason);
      if(groupPanel)groupPanel.querySelectorAll('button').forEach(b=>{b.disabled=true});if(managed){finishBtn.disabled=true;if(teacher)inviteBtn.disabled=true;else handBtn.disabled=true;}if(teacher)store('sessionStorage',hostKey(),null);else store('sessionStorage',sessionKey(),null);
      const stage=$('#stage');if(stage)stage.inert=true;
    }
    async function finish(){if(ended)return;if(teacher&&!confirm('End this group lesson for everyone?'))return;
      finishBtn.disabled=true;
      try{await request(teacher?'end':'leave');close(teacher?'Group lesson ended.':'You left the group lesson. Reopen your invitation to return.');}catch(e){if(e.status===410)close(e.message);else{msg(e.message);finishBtn.disabled=false;}}
    }
    function showCreate(){
      teacher=true;
      const root=CR.openModal('<h2>Start group lesson <button type="button" aria-label="Close">✕</button></h2><div class="livebox"><p>Invite up to three students to a private call. Only you can share your screen or change the lesson board.</p><label>Students <select id="groupCount"><option>1</option><option>2</option><option selected>3</option></select></label><label>Lesson length <select id="groupDuration"><option>30</option><option>45</option><option selected>50</option><option>60</option></select> minutes</label><button id="groupCreate" type="button" class="cta">Create private room</button><p id="groupCreateMessage" role="status"></p></div>');
      root.querySelector('h2 button').onclick=CR.closeModal2;
      if(managed){
        root.querySelector('h2').firstChild.textContent='Start meeting ';
        const count=root.querySelector('#groupCount');count.value='1';count.closest('label').hidden=true;
        const duration=root.querySelector('#groupDuration');
        for(const option of Array.from(duration.options))option.remove();
        for(const minutes of adHocLengths){const option=mk('option',String(minutes));option.value=String(minutes);duration.append(option);}
        duration.value=String(adHocLengths[0]);
      }
      const b=root.querySelector('#groupCreate');b.onclick=async()=>{b.disabled=true;try{
        const d=await request('create',{count:Number(root.querySelector('#groupCount').value),minutes:Number(root.querySelector('#groupDuration').value)});
        id=d.id;managed=!!d.state.door;shared=d.link||'';invites=d.invites||[];store('sessionStorage',hostKey(),JSON.stringify({invites,shared}));
        const u=new URL(location.href);u.search='';u.searchParams.set('group',id);u.searchParams.set('host','1');if(managed)u.searchParams.set('join','1');u.hash='';history.replaceState(null,'',u);
        CR.closeModal2();$('.group-launch')?.remove();activate();render(d.state,false);bridge.initial();poll();inviteDialog();
      }catch(e){root.querySelector('#groupCreateMessage').textContent=e.message;b.disabled=false;}};
    }
    function bindBrowser(){
      invite=secret.test(hash)?hash:store('sessionStorage',sessionKey());
      if(secret.test(hash)){store('sessionStorage',sessionKey(),hash);history.replaceState(null,'',location.pathname+location.search);}
      const dk=`cr.group.device.${id}`;device=store('localStorage',dk)||rnd();store('localStorage',dk,device);
    }
    function showEntry(){
      if(entry)return;
      document.body.classList.add('group-before-entry');
      entry=mk('main','','group-entry');entry.append(mk('p','BOOKMYCLASS','group-entry-brand'),mk('h1',teacher?'Open your classroom':'Join your English class'));
      entryMsg=mk('p',teacher?'Checking your classroom…':'Checking the meeting…');entryMsg.setAttribute('role','status');entry.append(entryMsg);
      entryForm=mk('form');entryForm.hidden=true;
      const label=mk('label','Your name');entryName=mk('input');entryName.required=true;entryName.autocomplete='name';entryName.maxLength=48;label.append(entryName);entryForm.append(label);
      if(!teacher)ss.auth.getSession().then(({data})=>{const n=data?.session?.user?.user_metadata?.full_name;if(typeof n==='string'&&!entryName.value)entryName.value=n.slice(0,48);}).catch(()=>{});
      entryButton=mk('button','Ask to join','group-button');entryButton.type='submit';entryForm.append(entryButton);
      entryForm.onsubmit=e=>{e.preventDefault();submitted=true;admit(entryName.value);};entry.append(entryForm);document.body.append(entry);
    }
    function hideEntry(){clearTimeout(entryTimer);entry?.remove();entry=null;document.body.classList.remove('group-before-entry');}
    async function admit(name){
      if(!entry||entryBusy)return;entryBusy=true;clearTimeout(entryTimer);entryButton.disabled=true;
      let retry=true;
      try{
        const d=await request('enter',name?{name}:{});
        if(d.join==='admitted'){hideEntry();activate();autoJoin=submitted;poll();return;}
        entryForm.hidden=d.join!=='name';
        if(d.join==='name'){entryMsg.textContent='Enter the name your teacher will recognize.';entryButton.textContent=d.mode==='open'?'Join':'Ask to join';}
        if(d.join==='waiting')entryMsg.textContent='Waiting for your teacher. You’ll join after they admit you.';
        if(d.join==='closed')entryMsg.textContent='The teacher has closed the meeting. This page will check when it reopens.';
        if(d.join==='declined'){entryMsg.textContent='The teacher didn’t admit this request.';retry=false;}
      }catch(e){entryForm.hidden=true;entryMsg.textContent=e.message;retry=!([403,409,410].includes(e.status)&&!(isBooking&&e.status===410));}
      finally{entryBusy=false;if(entry){entryButton.disabled=false;if(retry)entryTimer=setTimeout(()=>admit(),2200);}}
    }
    if(booked){
      showEntry();
      bookingRoute().then(async isManaged=>{
        if(!isManaged){hideEntry();oneToOne.fallback();return;}
        if(teacher){const res=await request('booking-open');hideEntry();activate();render(res.state,true);if(!res.state.nav)bridge.initial();poll();}
        else{bindBrowser();admit();}
      }).catch(e=>{entryMsg.textContent=e instanceof TypeError||e.name==='TimeoutError'?'Could not verify the meeting. Reload to try again.':e.message;});
      return true;
    }
    if(!isGroup){
      ss.auth.getSession().then(async({data})=>{if(!data?.session)return;try{const d=await request('enabled');const active=validId.test(d.active||'')?d.active:null;
        if(d.meet){managed=true;if(Array.isArray(d.lengths)&&d.lengths.length)adHocLengths=d.lengths;}
        const show=active?()=>{const u=new URL(location.pathname,location.origin);u.searchParams.set('group',active);u.searchParams.set('host','1');if(d.meet)u.searchParams.set('join','1');location.assign(u);}:showCreate;
        if(d.meet){const live=$('#liveBtn');live.textContent=active?'Resume meeting':'Start meeting';live.onclick=show;}
        else $('.topr').insertBefore(button(active?'Resume group lesson':'Start group lesson',show),$('#liveBtn')).classList.add('group-launch');
      }catch{/* no pilot for this account */}});
      return false;
    }
    if(!validId.test(id||'')){activate();close('Invalid classroom link.');return true;}
    if(teacher){try{const saved=JSON.parse(store('sessionStorage',hostKey())||'null');invites=Array.isArray(saved)?saved:saved?.invites||[];shared=saved?.shared||'';}catch{} }
    else bindBrowser();
    if(managed&&!teacher){showEntry();admit();return true;}
    activate();
    if(!teacher&&!secret.test(invite||'')){close('Open your private student invitation to join.');return true;}
    if(teacher)flaky=true;
    poll();return true;
  }
  window.CR_GROUP={init};
})();
