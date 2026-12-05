/* Classroom core: state, navigation, stars, annotation layer, teacher tools. */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
let CRand=()=>Math.random();
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(CRand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const rnd=n=>Math.floor(CRand()*n);
const MAXSTAR=5;
const COLORS=['#e63946','#ff9f1c','#ffd60a','#2a9d4a','#1d9bf0','#7b2ff7','#ff6fb5','#8b5a2b','#1b1e3a'];

/* ---- pictures: Twemoji SVG (CC-BY 4.0) and Kenney animal PNG (CC0), all self-hosted ---- */
const IC={star:'2b50',mic:'1f3a4',cam:'1f4f7',pen:'270f',hl:'1f58d',eraser:'1f9fd',trash:'1f5d1',hand:'270b',
 wheel:'1f3af',timer:'23f1',dice:'1f3b2',score:'1f3c6',light:'1f6a6',stamp:'1f44d',laser:'1f534',spot:'1f50d',curtain:'1f3ad',zoom:'1f50e',
 slides:'1f4cb',full:'1f5fa',lessons:'1f4da',child:'1f9d2',play:'25b6',speaker:'1f50a',rec:'23fa',stop:'23f9',tools:'1f9f0',
 cat:'1f431',dog:'1f436',fish:'1f41f',frog:'1f438',bird:'1f426',cow:'1f42e',duck:'1f986',apple:'1f34e',banana:'1f34c',strawberry:'1f353',car:'1f697',whale:'1f433',
 mouse:'1f42d',horse:'1f434',sheep:'1f411',lion:'1f981',bear:'1f43b',pizza:'1f355',burger:'1f354',icecream:'1f368',bread:'1f35e',milk:'1f95b',egg:'1f95a',carrot:'1f955',
 orange:'1f34a',grapes:'1f347',watermelon:'1f349',cake:'1f370',chips:'1f35f',chocolate:'1f36b',broccoli:'1f966',book:'1f4d6',football:'26bd',bike:'1f6b2',plane:'2708',
 house:'1f3e0',school:'1f3eb',sun:'2600',rain:'1f327',tree:'1f333',bus:'1f68c',tv:'1f4fa',phone:'1f4f1',guitar:'1f3b8',swim:'1f3ca',movie:'1f3ac',
 thumbs:'1f44d',heart:'2764',party:'1f389',clap:'1f44f',medal:'1f3c5',fire:'1f525',sparkle:'2728',balloon:'1f388',bulb:'1f4a1',trophy:'1f3c6',wave:'1f44b',think:'1f914',smile:'1f600',
 f1:'1f61e',f2:'1f641',f3:'1f610',f4:'1f60a',f5:'1f60d',tennis:'1f3be',basket:'1f3c0',music:'1f3b5',laptop:'1f4bb',beach:'1f3d6',tent:'1f3d5',calendar:'1f4c5',run:'1f3c3',globe:'1f30d',brain:'1f9e0',muscle:'1f4aa',check:'2705',cross:'274c',pin:'1f4cc',bomb:'1f4a3'};
const code=k=>IC[k]||k;
const I=(k,c='')=>`<img class="ic ${c}" src="img/e/${code(k)}.svg" alt="" draggable="false">`;
const ANIMALS=['elephant','giraffe','hippo','monkey','panda','parrot','penguin','rabbit','snake'];
const pic=(k,cls='')=>{const a=ANIMALS.includes(k);return `<span class="pic ${cls}"><img src="img/${a?'animals/'+k+'.png':'e/'+code(k)+'.svg'}" alt="${k}" draggable="false"></span>`};
const picSrc=k=>ANIMALS.includes(k)?`img/animals/${k}.png`:`img/e/${code(k)}.svg`;
const imgCache={};
function getImg(src,onload){let i=imgCache[src];if(!i){i=imgCache[src]=new Image();i.src=src}if(!(i.complete&&i.naturalWidth)&&onload)i.addEventListener('load',()=>onload(i),{once:true});return i}
function loadImg(src,cb){let i=imgCache[src];if(!i){i=imgCache[src]=new Image();i.src=src}if(i.complete&&i.naturalWidth)cb&&cb(i);else if(cb)i.addEventListener('load',()=>cb(i),{once:true});return i}

/* ---- sound + speech (no files, no network) ---- */
let actx=null;
function tone(f,d,t='sine',v=.15,when=0){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();const o=actx.createOscillator(),g=actx.createGain();o.type=t;o.frequency.value=f;g.gain.value=v;o.connect(g);g.connect(actx.destination);const s=actx.currentTime+when;g.gain.exponentialRampToValueAtTime(.0001,s+d);o.start(s);o.stop(s+d)}catch(e){}}
const sfx={good(){tone(660,.12);tone(880,.18,'sine',.15,.1)},bad(){tone(200,.2,'triangle',.18)},star(){[523,659,784,1046].forEach((f,i)=>tone(f,.2,'sine',.14,i*.08))},tap(){tone(500,.06,'sine',.1)},tick(){tone(900,.03,'square',.05)},pop(){tone(300,.08,'sawtooth',.12);tone(120,.12,'sine',.15,.03)},alarm(){[0,.25,.5].forEach(w=>tone(880,.18,'square',.12,w))}};
function say(w,lang){try{if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(w);u.lang=lang||'en-GB';u.rate=.85;speechSynthesis.speak(u)}catch(e){}}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('show'),2300)}
function confetti(cv){const r=cv.parentNode.getBoundingClientRect();cv.width=r.width;cv.height=r.height;const x=cv.getContext('2d');
  const P=Array.from({length:90},()=>({x:r.width/2,y:r.height*.45,vx:(Math.random()-.5)*12,vy:-Math.random()*13-3,c:COLORS[Math.floor(Math.random()*COLORS.length)],s:5+Math.random()*7,r:Math.random()*6}));
  let f=0;(function step(){x.clearRect(0,0,cv.width,cv.height);P.forEach(p=>{p.vy+=.35;p.x+=p.vx;p.y+=p.vy;p.r+=.2;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/2,p.s,p.s*.6);x.restore()});if(++f<130&&cv.isConnected)requestAnimationFrame(step);else x.clearRect(0,0,cv.width,cv.height)})();sfx.star()}

/* ---- state ---- */
const S={L:0,i:0,stars:0,done:{},teacher:true,mic:true,cam:true,studentDraw:false,earned:[]};
const CR=window.CR={S,$,$$,el,I,pic,picSrc,loadImg,shuffle,rnd,say,sfx,tone,toast,confetti,COLORS,MAXSTAR,builders:{},lessons:[]};
const sk=()=>S.L+':'+S.i;

function renderStars(){const w=$('#stars');w.innerHTML='';for(let k=0;k<MAXSTAR;k++){w.append(el('div','star'+(k<S.stars?' on':''),I('star')))}}
function flyStar(){const F=$('#frame').getBoundingClientRect(),k=SC();const rl=r=>({left:(r.left-F.left)/k,top:(r.top-F.top)/k,width:r.width/k,height:r.height/k});const wrap=rl($('#slidewrap').getBoundingClientRect());const slot=$$('.star')[Math.min(S.stars,MAXSTAR)-1];if(!slot)return;const t=rl(slot.getBoundingClientRect());
  const f=el('img','flystar');f.src='img/e/2b50.svg';f.style.left=(wrap.left+wrap.width/2)+'px';f.style.top=(wrap.top+wrap.height/2)+'px';$('#frame').append(f);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{f.style.transform=`translate(${t.left+t.width/2-(wrap.left+wrap.width/2)}px,${t.top+t.height/2-(wrap.top+wrap.height/2)}px) scale(.25)`;f.style.opacity='.4'}));
  setTimeout(()=>f.remove(),900)}
function addStar(){if(S.stars>=MAXSTAR){toast('All 5 stars are full!');return false}S.stars++;renderStars();sfx.star();flyStar();return true}
CR.addStar=addStar;
function complete(idx){const k=S.L+':'+idx;if(S.done[k])return;S.done[k]=true;addStar();updateNav();setTimeout(()=>toast('Well done! Next slide →'),500)}
CR.complete=complete;
CR.isDone=idx=>!!S.done[S.L+':'+idx];

/* ---- drag helper (pointer events: mouse, pen and touch) ---- */
CR.makeDrag=function(chip,zones,canDrop,onDrop){
  let sx,sy,id=null;
  const hit=(x,y)=>{chip.style.visibility='hidden';const n=document.elementFromPoint(x,y);chip.style.visibility='';const z=n&&n.closest&&n.closest('[data-zone]');return z&&zones.contains(z)?z:null};
  chip.addEventListener('pointerdown',e=>{if(chip.dataset.locked)return;id=e.pointerId;chip.setPointerCapture(id);sx=e.clientX;sy=e.clientY;chip.classList.add('drag');if(chip.dataset.w)say(chip.dataset.w);e.preventDefault()});
  chip.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;chip.style.transform=`translate(${(e.clientX-sx)/SC()}px,${(e.clientY-sy)/SC()}px) scale(1.08)`;const z=hit(e.clientX,e.clientY);$$('[data-zone]',zones).forEach(d=>d.classList.toggle('hot',d===z))});
  chip.addEventListener('pointerup',e=>{if(e.pointerId!==id)return;id=null;chip.classList.remove('drag');$$('[data-zone]',zones).forEach(d=>d.classList.remove('hot'));const z=hit(e.clientX,e.clientY);chip.style.transform='';
    if(z){if(canDrop(chip,z)){onDrop(chip,z);sfx.good()}else{sfx.bad();chip.classList.add('shake');setTimeout(()=>chip.classList.remove('shake'),400)}}});
  chip.addEventListener('pointercancel',e=>{if(e.pointerId===id){id=null;chip.classList.remove('drag');chip.style.transform=''}});
};

/* ---- navigation ---- */
const stage=$('#stage');
CR.go=function(i){
  const L=CR.lessons[S.L];S.i=Math.max(0,Math.min(L.slides.length-1,i));
  cleanupSlide();
  stage.className='stage'+(S.L===0?' v2':'');stage.innerHTML='';void stage.offsetWidth;
  const d=L.slides[S.i];
  const b=CR.builders[d.t];
  if(b)b(stage,S.i,d);
  $('#noteText').textContent=d.note||'';
  $('#note').hidden=!S.teacher;
  stage.scrollTop=0;stage.style.zoom=zoomLevel;
  sizeAnn();redraw();updateNav();
  if(d.t==='whiteboard'&&S.teacher)setTool('pen');
  else if(ann.tool!=='hand'&&!d.keepAnn)setTool('hand',true);
};
let slideCleanups=[];CR.onLeave=f=>slideCleanups.push(f);
function cleanupSlide(){slideCleanups.forEach(f=>{try{f()}catch(e){}});slideCleanups=[];try{speechSynthesis&&speechSynthesis.cancel()}catch(e){}}
function updateNav(){
  const L=CR.lessons[S.L];
  $('#prev').disabled=S.i===0;$('#next').disabled=S.i===L.slides.length-1;
  const d=$('#dots');d.innerHTML='';
  L.slides.forEach((_,k)=>{const b=el('button',(k===S.i?'cur ':'')+(S.done[S.L+':'+k]?'done':''));b.setAttribute('aria-label','Slide '+(k+1));b.onclick=()=>CR.go(k);d.append(b)});
  $('#lessonTitle').textContent=L.title;$('#lessonSub').textContent=L.age+' · '+L.level+' · slide '+(S.i+1)+' of '+L.slides.length;
}
CR.setLesson=function(n,slide){S.L=n;S.stars=0;S.done={};S.earned=[];renderStars();annClearAll();CR.go(slide||0)};

/* ---- annotation layer ---- */
const cv=$('#ann'),cx=cv.getContext('2d');
const ann={tool:'hand',color:COLORS[0],size:5,items:{},stamp:'thumbs',cur:null,fs:0};
const ST=['thumbs','heart','star','party','clap','medal','fire','sparkle','bulb','smile','cross','check'];
const itemsNow=()=>ann.items[sk()]||(ann.items[sk()]=[]);
function annClearAll(){ann.items={}}
const SC=()=>window.CRSC||1;
function fitFrame(){const f=document.getElementById('frame');const vv=window.visualViewport;const W=Math.round((vv&&vv.width)||innerWidth),H=Math.round((vv&&vv.height)||innerHeight);const hint=document.getElementById('rotHint');if(hint){if(!hint._c){hint._c=1;hint.onclick=()=>{hint._x=1;hint.hidden=true}}hint.hidden=!!hint._x||!(W<H&&W<700)}const k=Math.min(W/1440,H/810);window.CRSC=k;f.style.transform=`translate(${(W-1440*k)/2}px,${(H-810*k)/2}px) scale(${k})`}
function sizeAnn(){const b=$('#slidebody');const d=Math.min(window.devicePixelRatio||1,2);cv.width=Math.round(b.clientWidth*d);cv.height=Math.round(b.clientHeight*d);cx.setTransform(d,0,0,d,0,0)}
function W(){return $('#slidebody').clientWidth}function H(){return $('#slidebody').clientHeight}
function drawItem(it){const w=W(),h=H();cx.save();cx.lineCap='round';cx.lineJoin='round';cx.strokeStyle=cx.fillStyle=it.c;
  if(it.k==='pen'||it.k==='hl'){cx.globalAlpha=it.k==='hl'?.35:1;cx.lineWidth=it.k==='hl'?it.s*4:it.s;cx.beginPath();it.p.forEach((p,i)=>i?cx.lineTo(p[0]*w,p[1]*h):cx.moveTo(p[0]*w,p[1]*h));if(it.p.length===1)cx.lineTo(it.p[0][0]*w+.1,it.p[0][1]*h);cx.stroke()}
  else if(it.k==='line'||it.k==='arrow'){const[x1,y1,x2,y2]=[it.a[0]*w,it.a[1]*h,it.b[0]*w,it.b[1]*h];cx.lineWidth=it.s;cx.beginPath();cx.moveTo(x1,y1);cx.lineTo(x2,y2);cx.stroke();
    if(it.k==='arrow'){const a=Math.atan2(y2-y1,x2-x1),l=14+it.s*2;cx.beginPath();cx.moveTo(x2,y2);cx.lineTo(x2-l*Math.cos(a-.45),y2-l*Math.sin(a-.45));cx.moveTo(x2,y2);cx.lineTo(x2-l*Math.cos(a+.45),y2-l*Math.sin(a+.45));cx.stroke()}}
  else if(it.k==='rect'){cx.lineWidth=it.s;cx.strokeRect(it.a[0]*w,it.a[1]*h,(it.b[0]-it.a[0])*w,(it.b[1]-it.a[1])*h)}
  else if(it.k==='ell'){cx.lineWidth=it.s;cx.beginPath();cx.ellipse((it.a[0]+it.b[0])/2*w,(it.a[1]+it.b[1])/2*h,Math.abs(it.b[0]-it.a[0])*w/2,Math.abs(it.b[1]-it.a[1])*h/2,0,0,7);cx.stroke()}
  else if(it.k==='text'){cx.font=`700 ${it.f}px system-ui`;cx.textBaseline='top';cx.fillText(it.t,it.a[0]*w,it.a[1]*h)}
  else if(it.k==='stamp'){const im=getImg(picSrc(it.i),()=>redraw());if(im.complete&&im.naturalWidth)cx.drawImage(im,it.a[0]*w-it.z/2,it.a[1]*h-it.z/2,it.z,it.z)}
  cx.restore()}
function redraw(){cx.clearRect(0,0,W(),H());itemsNow().forEach(drawItem);if(ann.cur)drawItem(ann.cur);if(CR.rcur&&CR.rcurKey===sk())drawItem(CR.rcur)}
CR.redraw=redraw;
const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
let pid=null;
cv.addEventListener('pointerdown',e=>{
  if(ann.tool==='hand')return;e.preventDefault();const p=pt(e);
  if(ann.tool==='text'){textAt(p,e);return}
  if(ann.tool==='stamp'){itemsNow().push({k:'stamp',i:ann.stamp,a:p,z:64});sfx.tap();redraw();return}
  pid=e.pointerId;cv.setPointerCapture(pid);
  if(ann.tool==='eraser'){eraseAt(p);return}
  const k=ann.tool;ann.cur=(k==='pen'||k==='hl')?{k,c:ann.color,s:ann.size,p:[p]}:{k,c:ann.color,s:ann.size,a:p,b:p};redraw()});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;const p=pt(e);
  if(ann.tool==='eraser'){eraseAt(p);return}
  if(!ann.cur)return;if(ann.cur.p)ann.cur.p.push(p);else ann.cur.b=p;redraw()});
const endDraw=e=>{if(e.pointerId!==pid)return;pid=null;if(ann.cur){itemsNow().push(ann.cur);ann.cur=null;redraw()}};
cv.addEventListener('pointerup',endDraw);cv.addEventListener('pointercancel',endDraw);
function eraseAt(p){const w=W(),h=H(),r=18,L=itemsNow();const n=L.length;
  const near=(x,y)=>Math.hypot(x*w-p[0]*w,y*h-p[1]*h)<r;
  for(let i=L.length-1;i>=0;i--){const it=L[i];let hit=false;
    if(it.p)hit=it.p.some(q=>near(q[0],q[1]));
    else if(it.k==='text'||it.k==='stamp')hit=Math.abs(it.a[0]*w-p[0]*w)<(it.z||it.t.length*9)&&Math.abs(it.a[1]*h-p[1]*h)<(it.z||it.f);
    else if(it.a){const x1=Math.min(it.a[0],it.b[0])*w,x2=Math.max(it.a[0],it.b[0])*w,y1=Math.min(it.a[1],it.b[1])*h,y2=Math.max(it.a[1],it.b[1])*h;const px=p[0]*w,py=p[1]*h;
      if(it.k==='rect'||it.k==='ell')hit=px>=x1-r&&px<=x2+r&&py>=y1-r&&py<=y2+r&&!(px>x1+r&&px<x2-r&&py>y1+r&&py<y2-r);else hit=px>=x1-r&&px<=x2+r&&py>=y1-r&&py<=y2+r}
    if(hit){L.splice(i,1);break}}
  if(L.length!==n)redraw()}
function textAt(p,e){const b=$('#slidebody');const inp=el('input','atext');inp.type='text';inp.placeholder='Type…';const r={width:b.clientWidth,height:b.clientHeight};inp.style.left=Math.min(p[0]*r.width,r.width-150)+'px';inp.style.top=p[1]*r.height+'px';b.append(inp);setTimeout(()=>inp.focus(),30);
  const fs=ann.size*3+14;let done=false;const fin=()=>{if(done)return;done=true;const v=inp.value.trim();inp.remove();if(v){itemsNow().push({k:'text',c:ann.color,f:fs,t:v,a:p});redraw()}};
  inp.addEventListener('keydown',ev=>{if(ev.key==='Enter')fin();if(ev.key==='Escape'){done=true;inp.remove()}});inp.addEventListener('blur',fin)}

/* annotation toolbar */
function buildAnnbar(){
  const b=$('#annbar');b.innerHTML='';
  const tl=[['hand',I('hand'),'Hand: use the slide'],['pen',I('pen'),'Pen'],['hl',I('hl'),'Highlighter'],['line','╱','Line'],['arrow','➜','Arrow'],['rect','▭','Box'],['ell','◯','Circle'],['text','T','Text'],['stamp',I('stamp'),'Stickers'],['eraser',I('eraser'),'Eraser']];
  tl.forEach(([k,h,t])=>{const x=el('button','tool'+(ann.tool===k?' on':''),h);x.title=t;x.setAttribute('aria-label',t);x.dataset.tool=k;x.onclick=()=>setTool(k);b.append(x)});
  b.append(el('i','sep'));
  COLORS.slice(0,7).forEach(c=>{const x=el('button','cdot'+(ann.color===c?' on':''));x.style.background=c;x.setAttribute('aria-label','colour');x.onclick=()=>{ann.color=c;if(ann.tool==='hand'||ann.tool==='eraser')setTool('pen');buildAnnbar()};b.append(x)});
  b.append(el('i','sep'));
  [3,6,12].forEach(s=>{const x=el('button','sdot');x.setAttribute('aria-label','size '+s);x.innerHTML=`<i style="width:${s+4}px;height:${s+4}px;${ann.size===s?'background:var(--accent)':''}"></i>`;x.onclick=()=>{ann.size=s;buildAnnbar()};b.append(x)});
  b.append(el('i','sep'));
  const u=el('button','tool','↶');u.title='Undo';u.setAttribute('aria-label','Undo');u.onclick=()=>{itemsNow().pop();redraw()};b.append(u);
  const c=el('button','tool',I('trash'));c.title='Clear slide drawings';c.setAttribute('aria-label','Clear');c.onclick=()=>{ann.items[sk()]=[];redraw()};b.append(c);
  if(S.teacher){const sd=el('button','tool only-t'+(S.studentDraw?' on':''),I('child'));sd.title='Let the student draw';sd.setAttribute('aria-label','Student can draw');sd.onclick=()=>{S.studentDraw=!S.studentDraw;document.body.classList.toggle('sdraw',S.studentDraw);toast(S.studentDraw?'The student can draw now':'Student drawing is off');buildAnnbar()};b.append(sd)}
  const x=el('button','tool','✕');x.title='Close pen';x.setAttribute('aria-label','Close');x.onclick=()=>setTool('hand',true);b.append(x);
  // sticker tray
  let sb=$('#stampbar');if(sb)sb.remove();
  if(ann.tool==='stamp'){sb=el('div','stampbar');sb.id='stampbar';ST.forEach(k=>{const x=el('button',ann.stamp===k?'on':'',I(k));x.onclick=()=>{ann.stamp=k;buildAnnbar()};sb.append(x)});$('#slidebody').append(sb)}
}
function setTool(k,hideBar){
  ann.tool=k;
  const live=k!=='hand';cv.classList.toggle('live',live);cv.style.cursor=k==='text'?'text':k==='eraser'?'cell':'crosshair';
  $('#penBtn').classList.toggle('on',live||(!hideBar&&!$('#annbar').hidden));
  const bar=$('#annbar');
  if(hideBar){bar.hidden=true;const sb=$('#stampbar');if(sb)sb.remove();$('#penBtn').classList.remove('on');return}
  bar.hidden=false;buildAnnbar();
}
CR.setTool=setTool;CR.ann=ann;CR.sk=sk;CR.renderStars=renderStars;CR.setRole=t=>setRole(t);CR.openModal=(h,c)=>openModal(h,c);CR.closeModal2=()=>closeModal();CR.hover=()=>laserOn||!!spotEl;CR.laserOn=()=>laserOn;
$('#penBtn').onclick=()=>{const bar=$('#annbar');if(bar.hidden)setTool(ann.tool==='hand'?'pen':ann.tool);else setTool('hand',true)};

/* ---- widgets (draggable, like Classroomscreen) ---- */
const widgets={};let wz=1;
function openWidget(id,title,build,opts={}){
  if(widgets[id]){closeWidget(id);return}
  const w=el('div','widget');w.style.zIndex=++wz;
  const h=el('div','wh',`<span class="t">${title}</span>`);const x=el('button','',  '✕');x.setAttribute('aria-label','Close');x.onclick=()=>closeWidget(id);h.append(x);
  const bd=el('div','wb');w.append(h,bd);$('#widgets').append(w);
  const n=Object.keys(widgets).length;const area=$('#slidebody');
  w.style.left=Math.max(6,Math.min(area.clientWidth-w.offsetWidth-6,area.clientWidth-w.offsetWidth-14-n*26))+'px';w.style.top=(10+n*26)+'px';
  let sx,sy,ox,oy,pid=null;
  h.addEventListener('pointerdown',e=>{if(e.target===x)return;pid=e.pointerId;h.setPointerCapture(pid);sx=e.clientX;sy=e.clientY;ox=w.offsetLeft;oy=w.offsetTop;w.style.zIndex=++wz});
  h.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;const a=$('#slidebody');w.style.left=Math.max(0,Math.min(a.clientWidth-60,ox+(e.clientX-sx)/SC()))+'px';w.style.top=Math.max(0,Math.min(a.clientHeight-40,oy+(e.clientY-sy)/SC()))+'px'});
  h.addEventListener('pointerup',()=>pid=null);h.addEventListener('pointercancel',()=>pid=null);
  const cleanup=build(bd,w)||null;widgets[id]={w,cleanup};markTools();
}
function closeWidget(id){const o=widgets[id];if(!o)return;if(o.cleanup)o.cleanup();o.w.remove();delete widgets[id];markTools()}
function closeAllWidgets(){Object.keys(widgets).forEach(closeWidget)}
function markTools(){$$('.tbtn[data-w]').forEach(b=>b.classList.toggle('on',!!widgets[b.dataset.w]))}
CR.openWidget=openWidget;

/* wheel */
const WCOL=['#ef476f','#ffd166','#06d6a0','#118ab2','#9b5de5','#f78c6b','#43aa8b','#277da1'];
const PRESETS=[
 {n:'Who starts?',items:[{t:'Teacher'},{t:'Student'}]},
 {n:'Animals',items:['parrot','panda','rabbit','monkey','penguin','giraffe','hippo','elephant'].map(a=>({t:a,i:a}))},
 {n:'Questions',items:['What is your name?','How old are you?','What do you like?','Where do you live?','What is your favourite colour?','Do you have a pet?'].map(t=>({t}))},
 {n:'Rewards',items:[{t:'High five',i:'clap'},{t:'Sticker',i:'star'},{t:'Dance!',i:'music'},{t:'Joke time',i:'smile'},{t:'Song',i:'guitar'},{t:'Bonus star',i:'medal'}]},
];
CR.wheel=function(host,opts={}){
  let items=(opts.items||PRESETS[0].items).slice(),rot=0,spinning=false,removeWin=false;
  const c=el('canvas','wheelcv');c.width=c.height=600;const g=c.getContext('2d');
  const res=el('div','result','Tap the wheel to spin');
  const row=el('div','presets');
  const spinBtn=el('button','cta','Spin');spinBtn.style.alignSelf='center';
  const rem=el('button','tool','Remove winner: off');
  function draw(){g.clearRect(0,0,600,600);const n=items.length,a=2*Math.PI/n;g.save();g.translate(300,300);g.rotate(rot);
    items.forEach((it,k)=>{g.beginPath();g.moveTo(0,0);g.arc(0,0,290,k*a,(k+1)*a);g.closePath();g.fillStyle=WCOL[k%WCOL.length];g.fill();g.strokeStyle='#fff';g.lineWidth=4;g.stroke();
      g.save();g.rotate(k*a+a/2);g.textAlign='right';g.textBaseline='middle';g.fillStyle='#1b1e3a';
      const fs=n>8?24:n>5?30:36;g.font=`700 ${fs}px system-ui`;let t=it.t;const maxw=it.i?150:210;while(g.measureText(t).width>maxw&&t.length>3)t=t.slice(0,-2);if(t!==it.t)t+='…';
      g.fillText(t,it.i?190:268,0);
      if(it.i){const im=getImg(picSrc(it.i),()=>draw());if(im.complete&&im.naturalWidth){g.save();g.translate(236,0);g.rotate(Math.PI/2);g.drawImage(im,-34,-34,68,68);g.restore()}}
      g.restore()});
    g.restore();
    g.beginPath();g.arc(300,300,30,0,7);g.fillStyle='#fff';g.fill();g.strokeStyle='#1b1e3a';g.lineWidth=5;g.stroke();
    g.beginPath();g.moveTo(300,48);g.lineTo(280,4);g.lineTo(320,4);g.closePath();g.fillStyle='#1b1e3a';g.fill();g.strokeStyle='#fff';g.lineWidth=3;g.stroke()}
  function drawPointer(){draw();}
  function spin(){if(spinning||items.length<2)return;spinning=true;res.textContent='…';const n=items.length,a=2*Math.PI/n;const win=rnd(n);
    // pointer is at the top (-90deg). segment k centre angle = rot + k*a + a/2 must equal -PI/2 (mod 2PI)
    let target=-Math.PI/2-(win*a+a/2+(CRand()-.5)*a*.7);const cur=rot%(2*Math.PI);let delta=target-cur;while(delta<0)delta+=2*Math.PI;delta+=2*Math.PI*(4+rnd(3));
    const start=rot,dur=3600+rnd(1200),t0=performance.now();let lastSeg=-1;
    (function step(now){const p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,3.2);rot=start+delta*e;draw();
      const seg=Math.floor((((-Math.PI/2-rot)%(2*Math.PI))+4*Math.PI)%(2*Math.PI)/a);if(seg!==lastSeg){lastSeg=seg;if(p<1)sfx.tick()}
      if(p<1&&c.isConnected)requestAnimationFrame(step);else{spinning=false;const it=items[win];res.innerHTML=(it.i?`<span class="pic" style="display:inline-grid;vertical-align:middle;width:44px;height:44px">${pic(it.i).replace(/^<span class="pic ">/,'').replace(/<\/span>$/,'')}</span> `:'')+it.t;sfx.good();say(it.t);
        if(opts.onResult)opts.onResult(it);
        if(removeWin&&items.length>2){setTimeout(()=>{items.splice(win,1);draw()},900)}}})(t0)}
  c.onclick=spin;spinBtn.onclick=spin;
  rem.onclick=()=>{removeWin=!removeWin;rem.textContent='Remove winner: '+(removeWin?'on':'off');rem.classList.toggle('on',removeWin)};
  function setItems(list,btn){items=list;rot=0;res.textContent='Tap the wheel to spin';draw();$$('button',row).forEach(b=>b.classList.toggle('on',b===btn))}
  if(!opts.fixed){PRESETS.forEach((p,k)=>{const b=el('button',k===0?'on':'',p.n);b.onclick=()=>setItems(p.items.slice(),b);row.append(b)});
    const cu=el('button','','Custom');cu.onclick=()=>{ta.hidden=false;ta.focus();setItems(items,cu)};row.append(cu)}
  const ta=el('textarea');ta.placeholder='One choice per line, then tap away';ta.hidden=true;ta.value='';
  ta.addEventListener('change',()=>{const l=ta.value.split('\n').map(s=>s.trim()).filter(Boolean).map(t=>({t}));if(l.length>=2){items=l;rot=0;draw()}});
  host.append(...(opts.fixed?[]:[row]),c,res,spinBtn);if(!opts.fixed)host.append(rem,ta);
  draw();return{spin,setItems,el:c};
};

/* timer + stopwatch */
function timerWidget(bd){
  let mode='timer',total=180,left=180,run=false,t0=0,base=0,iv=null,sw=0;
  const tabs=el('div','presets');const tT=el('button','on','Timer'),tS=el('button','','Stopwatch');tabs.append(tT,tS);
  const ring=el('div','ring',`<svg viewBox="0 0 180 180"><circle cx="90" cy="90" r="78" fill="none" stroke="var(--soft)" stroke-width="14"/><circle id="rc" cx="90" cy="90" r="78" fill="none" stroke="var(--accent)" stroke-width="14" stroke-linecap="round" stroke-dasharray="490" stroke-dashoffset="0"/></svg><div class="tm" id="tm">3:00</div>`);
  const pre=el('div','presets');[['30s',30],['1 min',60],['3 min',180],['5 min',300],['10 min',600]].forEach(([n,s])=>{const b=el('button','',n);b.onclick=()=>{total=left=s;run=false;draw()};pre.append(b)});
  const ctl=el('div','row');ctl.style.justifyContent='center';const go=el('button','cta','Start'),rs=el('button','tool','Reset');ctl.append(go,rs);
  const fmt=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
  function draw(){const tm=$('#tm',ring),rc=$('#rc',ring);if(mode==='timer'){tm.textContent=fmt(left);rc.style.strokeDashoffset=490*(1-left/total)}else{const s=sw/1000;tm.textContent=Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')+'.'+Math.floor((s%1)*10);rc.style.strokeDashoffset=490*(1-(s%60)/60)}go.textContent=run?'Pause':'Start'}
  function tick(){if(mode==='timer'){left=base-(performance.now()-t0)/1000;if(left<=0){left=0;run=false;clearInterval(iv);ring.classList.remove('alarm');void ring.offsetWidth;ring.classList.add('alarm');sfx.alarm()}}else sw=base+(performance.now()-t0);draw()}
  go.onclick=()=>{if(run){run=false;clearInterval(iv);if(mode==='timer')base=left;else base=sw}else{if(mode==='timer'&&left<=0)left=total;base=mode==='timer'?left:sw;t0=performance.now();run=true;iv=setInterval(tick,100)}draw()};
  rs.onclick=()=>{run=false;clearInterval(iv);left=total;sw=0;base=mode==='timer'?total:0;draw()};
  const setMode=m=>{mode=m;run=false;clearInterval(iv);tT.classList.toggle('on',m==='timer');tS.classList.toggle('on',m==='sw');pre.hidden=m!=='timer';sw=0;left=total;base=m==='timer'?total:0;draw()};
  tT.onclick=()=>setMode('timer');tS.onclick=()=>setMode('sw');
  bd.append(tabs,ring,pre,ctl);draw();return()=>clearInterval(iv);
}
CR.timerWidget=timerWidget;
function diceWidget(bd){
  const P={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
  let two=false;const area=el('div','dice');const out=el('div','result','Tap to roll');
  const mk=n=>{const d=el('div','die');for(let k=0;k<9;k++)d.append(el('i',P[n].includes(k)?'p':''));return d};
  function roll(){area.innerHTML='';const v=[1+rnd(6)];if(two)v.push(1+rnd(6));v.forEach(n=>{const d=mk(n);d.classList.add('roll');area.append(d)});out.textContent='= '+v.reduce((a,b)=>a+b,0);sfx.tick();setTimeout(sfx.good,300)}
  const bt=el('button','cta','Roll');bt.style.alignSelf='center';bt.onclick=roll;area.onclick=roll;
  const tg=el('button','tool','Two dice: off');tg.onclick=()=>{two=!two;tg.textContent='Two dice: '+(two?'on':'off');tg.classList.toggle('on',two);roll()};
  const coin=el('div','coin','?');let flips=0;coin.onclick=()=>{flips++;coin.style.transform=`rotateY(${flips*900}deg)`;setTimeout(()=>{coin.textContent=CRand()<.5?'Heads':'Tails';coin.style.fontSize='20px';sfx.good()},700)};
  area.append(mk(1));bd.append(area,out,bt,tg,el('div','hintline','Coin flip (tap)'),coin);
}
function scoreWidget(bd){const sb=el('div','sb');[['Teacher'],['Student']].forEach(([nm])=>{const d=el('div');const inp=el('input');inp.value=nm;inp.setAttribute('aria-label','name');const n=el('div','n','0');let v=0;const pm=el('div','pm');const m=el('button','','−'),p=el('button','','+');m.onclick=()=>{v=Math.max(0,v-1);n.textContent=v};p.onclick=()=>{v++;n.textContent=v;sfx.good()};pm.append(m,p);d.append(inp,n,pm);sb.append(d)});bd.append(sb)}
function lightWidget(bd){const labels={r:'Stop · listen',a:'Get ready',g:'Go · speak!'};const tl=el('div','tl');const lab=el('div','tlabel','');const bs=[];['r','a','g'].forEach(k=>{const b=el('button',k);b.setAttribute('aria-label',k);b.onclick=()=>{bs.forEach(x=>x.classList.remove('on'));b.classList.add('on');lab.textContent=labels[k];sfx.tap()};bs.push(b);tl.append(b)});bd.append(tl,lab)}
function zoomWidget(bd){const z=el('div','zoomctl');const m=el('button','tool','−'),l=el('b','',Math.round(zoomLevel*100)+'%'),p=el('button','tool','+'),r=el('button','tool','Reset');
  const set=v=>{zoomLevel=Math.max(.6,Math.min(2.5,v));stage.style.zoom=zoomLevel;l.textContent=Math.round(zoomLevel*100)+'%'};m.onclick=()=>set(zoomLevel-.2);p.onclick=()=>set(zoomLevel+.2);r.onclick=()=>set(1);z.append(m,l,p,r);bd.append(z,el('div','hintline','Scroll the slide to move around when zoomed in.'))}
let zoomLevel=1;
function overviewWidget(bd){const L=CR.lessons[S.L];const l=el('div','ovlist');L.slides.forEach((s,k)=>{const b=el('button',k===S.i?'cur':'',`<span class="n">${k+1}</span><span>${s.title||s.t}</span><span class="d">${S.done[S.L+':'+k]?I('check'):''}</span>`);b.onclick=()=>{CR.go(k);closeWidget('slides')};l.append(b)});bd.append(l)}

/* overlays: laser, spotlight, curtain */
let laserOn=false,laserT;
const body=$('#slidebody'),laser=$('#laser');
body.addEventListener('pointermove',e=>{if(!laserOn)return;const r=body.getBoundingClientRect();laser.style.left=((e.clientX-r.left)/SC())+'px';laser.style.top=((e.clientY-r.top)/SC())+'px';laser.hidden=false;laser.style.opacity=1;clearTimeout(laserT);laserT=setTimeout(()=>laser.style.opacity=0,1200)});
function toggleLaser(){laserOn=!laserOn;if(!laserOn)laser.hidden=true;toast(laserOn?'Laser pointer on: move over the slide':'Laser pointer off');markTools()}
let spotEl=null;
function toggleSpot(){if(spotEl){spotEl.remove();spotEl=null;$('#spotchip')&&$('#spotchip').remove();markTools();return}
  const s=el('div','spot');const set=(x,y)=>{const m=`radial-gradient(circle at ${x}px ${y}px,transparent 0,transparent 92px,#000 130px)`;s.style.webkitMaskImage=m;s.style.maskImage=m};const r=body.getBoundingClientRect();set(r.width/SC()/2,r.height/SC()/2);
  s.addEventListener('pointermove',e=>{const r=body.getBoundingClientRect();set((e.clientX-r.left)/SC(),(e.clientY-r.top)/SC())});s.addEventListener('pointerdown',e=>{const r=body.getBoundingClientRect();set((e.clientX-r.left)/SC(),(e.clientY-r.top)/SC())});
  const chip=el('button','ovchip','✕ Close spotlight');chip.id='spotchip';chip.onclick=toggleSpot;$('#overlays').append(s,chip);spotEl=s;markTools()}
let curtain=null;
function toggleCurtain(){if(curtain){curtain.remove();curtain=null;markTools();return}
  const c=el('div','curtain');const h=el('div','h','▲ drag the handle down to reveal ▼');c.append(h);c.style.height='100%';
  let pid=null;h.addEventListener('pointerdown',e=>{pid=e.pointerId;h.setPointerCapture(pid)});h.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;const r=body.getBoundingClientRect();c.style.height=Math.max(46,Math.min(r.height/SC(),(r.bottom-e.clientY)/SC()))+'px'});h.addEventListener('pointerup',()=>pid=null);
  const close=el('button','ovchip','✕ Remove cover');close.onclick=()=>{c.remove();close.remove();curtain=null;markTools()};c.append(close);close.style.top='54px';$('#overlays').append(c);curtain=c;markTools()}

/* tools sheet */
function openModal(html,cls){const m=$('#modal');m.innerHTML='';const s=el('div','sheet '+(cls||''));s.innerHTML=html;m.append(s);m.hidden=false;m.onclick=e=>{if(e.target===m)closeModal()};return s}
function closeModal(){$('#modal').hidden=true;$('#modal').innerHTML=''}
CR.closeModal=closeModal;
function toolsSheet(){
  const L=[['pen','Pen & notes',()=>{closeModal();setTool('pen')}],['wheel','Spin wheel',()=>{closeModal();openWidget('wheel','Spin the wheel',b=>{CR.wheel(b)})}],
   ['timer','Timer',()=>{closeModal();openWidget('timer','Timer',timerWidget)}],['dice','Dice & coin',()=>{closeModal();openWidget('dice','Dice & coin',diceWidget)}],
   ['score','Scoreboard',()=>{closeModal();openWidget('score','Scoreboard',scoreWidget)}],['light','Traffic light',()=>{closeModal();openWidget('light','Traffic light',lightWidget)}],
   ['stamp','Stickers',()=>{closeModal();ann.stamp=ann.stamp||'thumbs';setTool('stamp')}],['laser','Laser pointer',()=>{closeModal();toggleLaser()}],
   ['spot','Spotlight',()=>{closeModal();toggleSpot()}],['curtain','Cover & reveal',()=>{closeModal();toggleCurtain()}],
   ['zoom','Zoom slide',()=>{closeModal();openWidget('zoom','Zoom',zoomWidget)}],['slides','All slides',()=>{closeModal();openWidget('slides','All slides',overviewWidget)}],
   ['lessons','Lessons',()=>{lessonPicker()}],['full','Full screen',()=>{closeModal();fullscreen()}]];
  const s=openModal(`<h2>Teacher tools <button aria-label="Close">✕</button></h2><div class="tgrid"></div>`);
  $('h2 button',s).onclick=closeModal;const g=$('.tgrid',s);
  L.forEach(([k,n,f])=>{const b=el('button','tbtn',`${I(k)}<span>${n}</span>`);b.dataset.w=k;b.onclick=f;g.append(b)});markTools();
}
CR.remoteTool=function(k){const m={wheel:()=>openWidget('wheel','Spin the wheel',b=>{CR.wheel(b)}),timer:()=>openWidget('timer','Timer',timerWidget),dice:()=>openWidget('dice','Dice & coin',diceWidget),score:()=>openWidget('score','Scoreboard',scoreWidget),light:()=>openWidget('light','Traffic light',lightWidget),zoom:()=>openWidget('zoom','Zoom',zoomWidget),slides:()=>openWidget('slides','All slides',overviewWidget),laser:()=>toggleLaser(),spot:()=>toggleSpot(),curtain:()=>toggleCurtain()};if(m[k])m[k]()};
function lessonPicker(){
  const s=openModal(`<h2>Pick a demo lesson <button aria-label="Close">✕</button></h2><div class="lgrid"></div><div class="credit">Pictures: Twemoji by Twitter/jdecked (CC-BY 4.0) and Animal Pack by Kenney (CC0). Everything runs in the browser.</div>`);
  $('h2 button',s).onclick=closeModal;const g=$('.lgrid',s);
  CR.lessons.forEach((l,k)=>{const b=el('button','lcard'+(k===S.L?' cur':''),`${pic(l.icon)}<span><b>${l.title}</b><small>${l.age} · ${l.level} · ${l.slides.length} slides</small><small>${l.blurb}</small><span class="tags">${l.tags}</span></span>`);b.onclick=()=>{closeModal();CR.setLesson(k,0)};g.append(b)})}
function fullscreen(){const d=document.documentElement;if(document.fullscreenElement)document.exitFullscreen();else if(d.requestFullscreen)d.requestFullscreen().catch(()=>toast('Full screen is not available here'));else toast('Full screen is not available here')}

/* roles + controls */
function setRole(t){S.teacher=t;document.body.className=(t?'teacher':'student')+(S.studentDraw?' sdraw':'');$('#rT').setAttribute('aria-pressed',t);$('#rS').setAttribute('aria-pressed',!t);$('#note').hidden=!t;
  if(!t){closeAllWidgets();if(spotEl)toggleSpot();if(curtain)toggleCurtain();if(laserOn)toggleLaser();$('#annbar').hidden||buildAnnbar()}
  else if(!$('#annbar').hidden)buildAnnbar();
  const u=new URL(location.href);t?u.searchParams.delete('view'):u.searchParams.set('view','student');history.replaceState(null,'',u)}
CR.setRand=f=>{CRand=f};
CR.setTheme=(light,quiet)=>{light=!!light;document.documentElement.classList.toggle('light',light);const b=document.getElementById('themeBtn');if(b)b.textContent=light?'☀':'☾';CR.light=light;try{if(!quiet)localStorage.setItem('crLight',light?'1':'0')}catch(e){}};
CR.boot=function(){
  try{CR.setTheme(localStorage.getItem('crLight')==='1',true)}catch(e){CR.setTheme(false,true)}
  const tb=$('#themeBtn');if(tb)tb.onclick=()=>{CR.setTheme(!CR.light);if(CR.themeSend)CR.themeSend(CR.light)};
  fitFrame();const refit=()=>{fitFrame();sizeAnn();redraw()};
  const refitLater=()=>{refit();[100,350,800].forEach(t=>setTimeout(refit,t))};
  addEventListener('orientationchange',refitLater);addEventListener('pageshow',refitLater);
  if(window.visualViewport)visualViewport.addEventListener('resize',refitLater);
  try{matchMedia('(orientation:landscape)').addEventListener('change',refitLater)}catch(e){}
  addEventListener('pointerdown',function once(){removeEventListener('pointerdown',once,true);try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})}catch(e){}},true);
  $('#mic').innerHTML=I('mic');$('#cam').innerHTML=I('cam');$('#penBtn').innerHTML=I('pen');$('#toolsBtn').innerHTML=I('tools');$('#give').innerHTML=I('star')+'<span>Give star</span>';
  $$('.offtag').forEach(o=>o.innerHTML=I('cross'));
  $('#prev').onclick=()=>CR.go(S.i-1);$('#next').onclick=()=>CR.go(S.i+1);
  $('#give').onclick=()=>{if(addStar())toast('Star for the student!')};
  $('#toolsBtn').onclick=toolsSheet;$('#lessonBtn').onclick=lessonPicker;
  $('#rT').onclick=()=>setRole(true);$('#rS').onclick=()=>setRole(false);
  $('#mic').onclick=e=>{S.mic=!S.mic;e.currentTarget.classList.toggle('off',!S.mic)};
  $('#cam').onclick=e=>{S.cam=!S.cam;e.currentTarget.classList.toggle('off',!S.cam);$('#camT').classList.toggle('off',!S.cam)};
  addEventListener('keydown',e=>{if(/INPUT|TEXTAREA/.test((e.target||{}).tagName))return;if(e.key==='ArrowRight')CR.go(S.i+1);if(e.key==='ArrowLeft')CR.go(S.i-1)});
  addEventListener('resize',()=>{fitFrame();sizeAnn();redraw();(CR.onResize||[]).forEach(f=>f())});
  new ResizeObserver(()=>{sizeAnn();redraw()}).observe($('#slidebody'));
  const q=new URLSearchParams(location.search);
  if(q.get('view')==='student')setRole(false);
  renderStars();
  const l=parseInt(q.get('lesson')||'1',10)-1,s=parseInt(q.get('slide')||'1',10)-1;
  S.L=CR.lessons[l]?l:0;CR.go(isNaN(s)?0:s);
};
CR.hooks={complete};
})();
