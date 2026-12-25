/* Pilot-only transport. No shared editing by pupils. The 1:1 flow never uses this transport. */
(function(){
  'use strict';
  const db='https://crtxvqamgksiigfpmxvg.supabase.co', key='sb_publishable_yzbx9HqvX-fodzJYbVZLnQ_sx8MS_lf';
  const validId=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
  const secret=/^[a-f0-9]{64}$/;
  const $=s=>document.querySelector(s);
  const mk=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n};
  const button=(title,fn)=>{const b=mk('button',title,'group-button');b.type='button';b.onclick=fn;return b};
  const store=(type,k,v)=>{try{if(v===undefined)return window[type].getItem(k);if(v===null)window[type].removeItem(k);else window[type].setItem(k,v);}catch{}return null};
  const rnd=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');
  function init(q,bridge,oneToOne){
    if(oneToOne||!window.supabase)return false;
    const ss=window.supabase.createClient(db,key);
    const hash=location.hash.slice(1),isGroup=q.has('group');
    let id=q.get('group'),teacher=q.get('host')==='1',invite='',device='',invites=[],state=null,ended=false;
    let busy=false,timer=0,queue=[],hand=false,call=null,connecting=false,offset=0,flaky=false,connected=false;
    let groupPanel,roster,status,clock,joinVideo,startVideo,courseBtn,inviteBtn,micBtn,camBtn,handBtn,finishBtn;
    const audio=new Map(),tiles=new Map();
    const sessionKey=()=>`cr.group.invite.${id}`;
    const hostKey=()=>`cr.group.host.${id}`;
    async function request(action,extra={}){
      let token=key;
      if(teacher||action==='create'||action==='enabled'){
        const {data}=await ss.auth.getSession();token=data?.session?.access_token;
        if(!token)throw Object.assign(new Error('Sign in on PassMyEnglish first.'),{status:401});
      }
      const r=await fetch(db+'/functions/v1/group-classroom',{method:'POST',headers:{Authorization:'Bearer '+token,apikey:key,'Content-Type':'application/json'},body:JSON.stringify({action,id,mode:teacher?'teacher':'student',...(!teacher&&{invite,device}),...extra}),signal:AbortSignal.timeout(12000)});
      const text=await r.text();let d;try{d=JSON.parse(text);}catch{d={error:'Group classrooms are not available yet.'};}
      if(!r.ok)throw Object.assign(new Error(d.error||'The classroom cannot connect.'),{status:r.status});return d;
    }
    function msg(s){if(status)status.textContent=s;}
    function activate(){
      bridge.activate({enqueue,finish},teacher);
      $('#shareBtn').hidden=true;$('#bgBtn').hidden=true;$('#fsHint').hidden=true;
      $('#penBtn').hidden=!teacher;$('#cam').hidden=true;$('#mic').hidden=true;
      groupPanel=mk('section','','group-panel');groupPanel.setAttribute('aria-label','Group classroom');
      const panelTitle=mk('div','GROUP CLASSROOM','group-panel-title');groupPanel.append(panelTitle);
      const line=mk('div','','group-heading');status=mk('span','Connecting…','group-status');status.setAttribute('role','status');clock=mk('span','','group-clock');
      line.append(status,clock);groupPanel.append(line);
      const controls=mk('div','','group-controls');
      if(teacher){inviteBtn=button('Invites',()=>inviteDialog());courseBtn=button('Open EST lesson',()=>enqueue({t:'board',board:state?.board==='est'?'slides':'est'}));startVideo=button('Start group video',startCall);controls.append(inviteBtn,courseBtn,startVideo);}
      else{handBtn=button('Raise hand',()=>{hand=!hand;handBtn.setAttribute('aria-pressed',String(hand));handBtn.textContent=hand?'Lower hand':'Raise hand';enqueue({t:'hand',on:hand})});handBtn.setAttribute('aria-pressed','false');controls.append(handBtn);}
      joinVideo=button('Join video',joinCall);micBtn=button('Unmute',async()=>{try{const next=!call.localAudio();await call.setLocalAudio(next);micBtn.textContent=next?'Mute':'Unmute'}catch{msg('Could not change your microphone.')}});
      camBtn=button('Camera on',async()=>{try{const next=!call.localVideo();await call.setLocalVideo(next);camBtn.textContent=next?'Camera off':'Camera on'}catch{msg('Could not change your camera.')}});
      finishBtn=button(teacher?'End group lesson':'Leave group lesson',finish);[joinVideo,micBtn,camBtn].forEach(b=>{b.hidden=true;controls.append(b)});controls.append(finishBtn);groupPanel.append(controls);
      roster=mk('div','','group-roster');groupPanel.append(roster);$('.side').append(groupPanel);
      if(!teacher){$('#stage').inert=true;$('#widgets').inert=true;$('#overlays').inert=true;$('.nav').inert=true;$('#lessonBtn').disabled=true;}
      window.CR_GROUP_COURSE?.mount(teacher,enqueue);
      setInterval(tickClock,1000);
    }
    function render(s,force){
      state=s;offset=s.now-Date.now();bridge.receive(s,!!force);
      document.body.classList.toggle('group-est-open',s.board==='est');
      window.CR_GROUP_COURSE?.render(s,flaky);
      const peers=s.seats.filter(p=>p.online).length;
      msg(teacher ? (peers?`${peers} of ${s.seats.length} students connected`:'Waiting for students') : s.teacherOnline?'Teacher connected':'Teacher reconnecting…');
      if(teacher){courseBtn.textContent=s.board==='est'?'Back to slides':'Open EST lesson';startVideo.hidden=s.video||!s.videoEnabled;startVideo.disabled=!peers;}else{hand=!!s.seats.find(x=>x.id===s.you)?.hand;handBtn.setAttribute('aria-pressed',String(hand));handBtn.textContent=hand?'Lower hand':'Raise hand';}
      updateRoster(s);joinVideo.hidden=!s.video||connected||connecting;micBtn.hidden=camBtn.hidden=!connected;tickClock();
      if(s.ended)close('Group lesson ended.');
    }
    function updateRoster(s){
      const list=[{id:'teacher',num:0,online:s.teacherOnline},...s.seats];
      for(const p of list){
        let box=tiles.get(p.id);
        if(!box){
          box=mk('div','','group-person');box.append(mk('div','','group-preview'),mk('span','','group-person-label'));roster.append(box);tiles.set(p.id,box);
        }
        box.lastChild.textContent=`${p.num?'Student '+p.num:'Teacher'}${p.id===s.you?' (you)':''}${p.hand?' · Hand up':''}${p.online?'':' · Away'}`;
        box.classList.toggle('group-online',p.online);
      }
    }
    function tickClock(){if(!clock||!state)return;const left=Math.max(0,Math.ceil((state.expires-Date.now()-offset)/1000));clock.textContent=`${Math.floor(left/60)}:${String(left%60).padStart(2,'0')} left`;if(left===0&&!ended)close('Group lesson ended.');}
    function enqueue(event){
      if(ended||(!teacher&&event.t!=='hand'))return;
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
        flaky=true;document.body.classList.add('group-reconnecting');window.CR_GROUP_COURSE?.render(state,true);msg('Reconnecting… The last shared page stays here.');
      }finally{busy=false;if(!ended)timer=setTimeout(poll,queue.length?110:flaky?2100:1650)}
    }
    function inviteDialog(){
      if(!teacher)return;
      const root=CR.openModal('<h2>Private group invites <button type="button" aria-label="Close">✕</button></h2><div class="livebox" id="groupLinks"></div>');
      root.querySelector('h2 button').onclick=CR.closeModal2;const list=root.querySelector('#groupLinks');
      list.append(mk('small','Send one link to each student. Each link is for one browser and expires when the lesson ends.'));
      invites.forEach(x=>{const url=new URL(location.pathname,location.origin);url.searchParams.set('group',id);url.hash=x.token;
        const label=mk('label','Student '+x.num), inp=mk('input');inp.readOnly=true;inp.value=url.href;label.append(inp);
        list.append(label,button('Copy student '+x.num+' link',async()=>{try{await navigator.clipboard.writeText(inp.value);CR.toast('Link copied')}catch{inp.focus();inp.select();CR.toast('Select and copy the link')}}));});
      if(!invites.length)list.append(mk('p','Links are only saved in the tab that opened this lesson.'));
    }
    async function startCall(){startVideo.disabled=true;try{await request('start-video');await poll();}catch(e){msg(e.message);startVideo.disabled=false;}}
    function drawVideo(){
      if(!call)return;const active=new Set();
      Object.values(call.participants()).forEach(p=>{
        const who=p.user_id, id2=who===state?.videoTeacherId?'teacher':who;const box=tiles.get(id2);if(!who||!box)return;
        active.add(id2);const preview=box.firstChild, track=p.tracks?.video?.state==='playable'?p.tracks.video.persistentTrack:null;
        let v=preview.querySelector('video');if(track){if(!v){v=mk('video');v.autoplay=true;v.playsInline=true;v.muted=true;preview.append(v);}if(v.srcObject?.getTracks()[0]!==track){v.srcObject=new MediaStream([track]);v.play().catch(()=>{});}}else v?.remove();
        const a=!p.local&&p.tracks?.audio?.state==='playable'?p.tracks.audio.persistentTrack:null;
        if(a){let el=audio.get(who);if(!el){el=mk('audio');el.autoplay=true;el.hidden=true;groupPanel.append(el);audio.set(who,el);}if(el.srcObject?.getTracks()[0]!==a){el.srcObject=new MediaStream([a]);el.play().catch(()=>msg('Tap Join video again to enable sound.'));}}
        else if(audio.has(who)){audio.get(who).remove();audio.delete(who);}
      });
      for(const [uid,box] of tiles)if(!active.has(uid))box.querySelector('video')?.remove();
      for(const [uid,el] of audio)if(!active.has(uid)){el.remove();audio.delete(uid);}
    }
    async function joinCall(){
      if(connecting||connected)return;connecting=true;joinVideo.disabled=true;
      try{
        if(!window.DailyIframe)throw new Error('Video did not load.');
        const d=await request('video-token');if(ended)return;
        call=window.DailyIframe.createCallObject({subscribeToTracksAutomatically:true});
        ['participant-joined','participant-updated','participant-left','track-started','track-stopped'].forEach(e=>call.on(e,drawVideo));
        call.on('left-meeting',dropVideo);
        await call.join({url:d.url,token:d.token,startAudioOff:true,startVideoOff:true});connected=true;drawVideo();joinVideo.hidden=true;micBtn.hidden=camBtn.hidden=false;msg('Group video connected');
      }catch(e){dropVideo();msg(e.message||'Video could not connect.');}
      finally{connecting=false;joinVideo.disabled=false;}
    }
    function dropVideo(){const old=call;call=null;connected=false;for(const el of audio.values())el.remove();audio.clear();for(const box of tiles.values())box.querySelector('video')?.remove();if(old)old.destroy().catch(()=>{});if(joinVideo){joinVideo.hidden=ended||!state?.video;micBtn.hidden=camBtn.hidden=true;}}
    function close(reason){if(ended)return;ended=true;clearTimeout(timer);bridge.stop();dropVideo();msg(reason);
      if(groupPanel)groupPanel.querySelectorAll('button').forEach(b=>{b.disabled=true});if(teacher)store('sessionStorage',hostKey(),null);else store('sessionStorage',sessionKey(),null);
      const stage=$('#stage');if(stage)stage.inert=true;
    }
    async function finish(){if(ended)return;if(teacher&&!confirm('End this group lesson for everyone?'))return;
      finishBtn.disabled=true;
      try{await request(teacher?'end':'leave');close(teacher?'Group lesson ended.':'You left the group lesson. Reopen your invitation to return.');}catch(e){if(e.status===410)close(e.message);else{msg(e.message);finishBtn.disabled=false;}}
    }
    function showCreate(){
      teacher=true;
      const root=CR.openModal('<h2>Start group lesson <button type="button" aria-label="Close">✕</button></h2><div class="livebox"><p>Private pilot. The teacher controls the board. Students view it and can raise a hand.</p><label>Students <select id="groupCount"><option>1</option><option>2</option><option selected>3</option></select></label><label>Lesson length <select id="groupDuration"><option>30</option><option>45</option><option selected>50</option><option>60</option></select> minutes</label><button id="groupCreate" type="button" class="cta">Create private room</button><p id="groupCreateMessage" role="status"></p></div>');
      root.querySelector('h2 button').onclick=CR.closeModal2;
      const b=root.querySelector('#groupCreate');b.onclick=async()=>{b.disabled=true;try{
        const d=await request('create',{count:Number(root.querySelector('#groupCount').value),minutes:Number(root.querySelector('#groupDuration').value)});
        id=d.id;invites=d.invites;store('sessionStorage',hostKey(),JSON.stringify(invites));
        const u=new URL(location.href);u.search='';u.searchParams.set('group',id);u.searchParams.set('host','1');u.hash='';history.replaceState(null,'',u);
        CR.closeModal2();$('.group-launch')?.remove();activate();render(d.state,false);bridge.initial();poll();inviteDialog();
      }catch(e){root.querySelector('#groupCreateMessage').textContent=e.message;b.disabled=false;}};
    }
    if(!isGroup){
      ss.auth.getSession().then(async({data})=>{if(!data?.session)return;try{const d=await request('enabled');const active=validId.test(d.active||'')?d.active:null;$('.topr').insertBefore(button(active?'Resume group lesson':'Start group lesson',active?()=>{const u=new URL(location.pathname,location.origin);u.searchParams.set('group',active);u.searchParams.set('host','1');location.assign(u);}:showCreate),$('#liveBtn')).classList.add('group-launch');}catch{/* no pilot for this account */}});
      return false;
    }
    if(!validId.test(id||'')){activate();close('Invalid group classroom link.');return true;}
    if(teacher){try{invites=JSON.parse(store('sessionStorage',hostKey())||'[]');}catch{invites=[];}}
    else {
      invite=secret.test(hash)?hash:store('sessionStorage',sessionKey());
      if(secret.test(hash)){store('sessionStorage',sessionKey(),hash);history.replaceState(null,'',location.pathname+location.search);}
      const dk=`cr.group.device.${id}`;device=store('localStorage',dk)||rnd();store('localStorage',dk,device);
    }
    activate();
    if(!teacher&&!secret.test(invite||'')){close('Open your private student invitation to join.');return true;}
    if(teacher)flaky=true;
    poll();return true;
  }
  window.CR_GROUP={init};
})();
