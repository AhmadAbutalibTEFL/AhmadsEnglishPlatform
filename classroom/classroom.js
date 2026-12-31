/* Classroom core: state, navigation, stars, annotation layer, teacher tools. */
(function(){
'use strict';
const $=(s,r)=>r?r.querySelector(s):(document.querySelector(s)||(window.CR&&CR.pipDoc?CR.pipDoc.querySelector(s):null)), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
let CRand=()=>Math.random();
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(CRand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const rnd=n=>Math.floor(CRand()*n);
const MAXSTAR=10;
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
/* Designed UI icons: same stroke family as the website sidebar icons (site-chrome.js ICON_PATHS). Emoji stay for lesson pictures and stickers only. */
const ICV={
 chat:'<path d="M20 15a2 2 0 0 1-2 2H9l-5 4V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/>',
 reactions:'<circle cx="12" cy="12" r="9"/><path d="M8 14a4 4 0 0 0 8 0M9 9h.01M15 9h.01"/>',
 invite:'<circle cx="9" cy="7" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M19 8v6m-3-3h6"/>',
 callEnd:'<path d="M3 16v-3c2.4-2.3 5.4-3.5 9-3.5s6.6 1.2 9 3.5v3h-5l-1-3H9l-1 3z"/>',
 doorOpen:'<path d="M3 21h18M5 21V5h11v16M5 5l7-3v19M9 12h.01"/>',
 doorWaiting:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 doorClosed:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3"/>',
 layoutSide:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 13h18m-12 0v6m6-6v6"/>',
 layoutSpeaker:'<rect x="3" y="4" width="18" height="10" rx="2"/><rect x="4" y="17" width="4" height="3" rx=".6"/><rect x="10" y="17" width="4" height="3" rx=".6"/><rect x="16" y="17" width="4" height="3" rx=".6"/>',
 layoutGrid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 pin:'<path d="m16 3 5 5-2 2-2-.5-3.5 3.5V16H11l-3-3-1-1v-2h3l3.5-3.5L13 5zM10 14l-6 6"/>',
 send:'<path d="m22 2-6.5 20-4.6-8.9L2 8.5zM11 13l6-6"/>',
 popout:'<rect x="3" y="4" width="18" height="16" rx="2"/><rect x="11" y="11" width="7" height="6" rx="1"/>',
 micOff:'<path d="m3 3 18 18M9 9v2a3 3 0 0 0 5 2M9 5a3 3 0 0 1 6 0v4M5 10v1a7 7 0 0 0 12 5M19 10v1l-.1 1M12 18v4M8 22h8"/>',
 camOff:'<path d="m3 3 18 18M3 7v10a1 1 0 0 0 1 1h11M8 6h5a2 2 0 0 1 2 2v2l6-3.5v10"/>',
 star:'<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/>',
 screen:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 13.5V7"/><path d="m8.5 10.5 3.5-3.5 3.5 3.5"/><path d="M8 21h8"/>',
 mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v1a7 7 0 0 0 14 0v-1"/><path d="M12 18v4"/><path d="M8 22h8"/>',
 cam:'<rect x="2" y="6" width="13" height="12" rx="2"/><path d="m15 10 6-3.5v11L15 14"/>',
 bg:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="12" cy="10" r="2.2"/><path d="M7.5 17c.8-2.4 2.5-3.6 4.5-3.6s3.7 1.2 4.5 3.6"/>',
 pen:'<path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>',
 tools:'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
 hand:'<path d="M18 11V6a2 2 0 0 0-4 0"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
 hl:'<path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4Z"/>',
 line:'<path d="M5 19 19 5"/>',
 arrow:'<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
 rect:'<rect x="4" y="6" width="16" height="12" rx="2"/>',
 ell:'<ellipse cx="12" cy="12" rx="9" ry="6.5"/>',
 text:'<path d="M5 7V5h14v2"/><path d="M12 5v14"/><path d="M9 19h6"/>',
 stamp:'<path d="M5 22h14"/><path d="M19.5 13.7A2.5 2.5 0 0 0 17.5 12h-11A2.5 2.5 0 0 0 4 14.5V18a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3.5a2.5 2.5 0 0 0-.5-.8Z"/><path d="M14 12V9.5c1.2-1 2-2.4 2-4a4 4 0 0 0-8 0c0 1.6.8 3 2 4V12"/>',
 eraser:'<path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/>',
 trash:'<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v6"/><path d="M14 11v6"/>',
 undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
 x:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
 child:'<path d="M9 12h.01"/><path d="M15 12h.01"/><path d="M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5"/><path d="M19 6.3a9 9 0 0 1 1.8 3.9 2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5S14.6 8 13.5 8c-.8 0-1.5-.4-1.5-1"/>',
 wheel:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M12 3v6.5"/><path d="m19.8 7.5-5.6 3.3"/><path d="m19.8 16.5-5.6-3.3"/><path d="m4.2 16.5 5.6-3.3"/><path d="m4.2 7.5 5.6 3.3"/><path d="M11 1h2l-1 2.4Z" fill="currentColor" stroke="none"/>',
 timer:'<circle cx="12" cy="13" r="8"/><path d="M12 13l2.5-2.5"/><path d="M9 2h6"/>',
 dice:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.3" cy="8.3" r="1" fill="currentColor" stroke="none"/><circle cx="15.7" cy="8.3" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="8.3" cy="15.7" r="1" fill="currentColor" stroke="none"/><circle cx="15.7" cy="15.7" r="1" fill="currentColor" stroke="none"/>',
 score:'<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
 light:'<rect x="7" y="2" width="10" height="20" rx="2.5"/><circle cx="12" cy="6.8" r="1.1" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none"/><circle cx="12" cy="17.2" r="1.1" fill="currentColor" stroke="none"/>',
 laser:'<path d="m4 20 5.5-5.5"/><path d="M8 14.5 14.5 8 16 9.5 9.5 16Z"/><path d="m13.5 4 .6 2.1"/><path d="m17.9 9.4 2.1.6"/><path d="m16.5 3 .3 1.6"/>',
 spot:'<path d="M8 2h8v3c0 2-2 2-2 4v11a2 2 0 0 1-2 2 2 2 0 0 1-2-2V9c0-2-2-2-2-4Z"/><path d="M8 5h8"/><path d="M12 12v3"/>',
 curtain:'<path d="M3 3h18"/><path d="M5 3c0 7 1.5 13 4 18"/><path d="M5 3h6"/><path d="M19 3c0 7-1.5 13-4 18"/><path d="M19 3h-6"/>',
 zoom:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.8-4.8"/><path d="M11 8.5v5"/><path d="M8.5 11h5"/>',
 slides:'<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
 lessons:'<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2Z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7Z"/>',
 full:'<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>',
 check:'<path d="M20 6 9 17l-5-5"/>',
 speaker:'<path d="M11 5 6 9H3v6h3l5 4Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9.5 9.5 0 0 1 0 13"/>',
 rec:'<circle cx="12" cy="12" r="8" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="10.5"/>',
 stop:'<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>'
};
const ISVG=(k,c='')=>`<svg class="ic icv ${c}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICV[k]||''}</svg>`;
const ANIMALS=['elephant','giraffe','hippo','monkey','panda','parrot','penguin','rabbit','snake'];
const PH=k=>((window.CRPHOTOS||{})[k]);
const picFlat=(k,cls='')=>{const a=ANIMALS.includes(k);return `<span class="pic ${cls}"><img src="img/${a?'animals/'+k+'.png':'e/'+code(k)+'.svg'}" alt="${k}" draggable="false"></span>`}
const pic=(k,cls='')=>{const ph=PH(k);if(ph)return `<span class="pic photo ${cls}"><img src="${ph}" alt="${k}" draggable="false"></span>`;const a=ANIMALS.includes(k);return `<span class="pic ${cls}"><img src="img/${a?'animals/'+k+'.png':'e/'+code(k)+'.svg'}" alt="${k}" draggable="false"></span>`};
const picSrc=k=>PH(k)||(ANIMALS.includes(k)?`img/animals/${k}.png`:`img/e/${code(k)}.svg`);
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
const S={L:0,i:0,stars:0,done:{},teacher:true,mic:true,cam:true,studentDraw:false,earned:[],none:false};
const CR=window.CR={S,$,$$,el,I,ISVG,pic,picSrc,loadImg,shuffle,rnd,say,sfx,tone,toast,confetti,COLORS,MAXSTAR,builders:{},lessons:[]};
const sk=()=>S.L+':'+S.i;

function renderStars(){const w=$('#stars');w.innerHTML='';for(let k=0;k<MAXSTAR;k++){w.append(el('div','star'+(k<S.stars?' on':''),ISVG('star')))}}
function flyStar(){const F=$('#frame').getBoundingClientRect(),k=SC();const rl=r=>({left:(r.left-F.left)/k,top:(r.top-F.top)/k,width:r.width/k,height:r.height/k});const wrap=rl($('#slidewrap').getBoundingClientRect());const slot=$$('.star')[Math.min(S.stars,MAXSTAR)-1];if(!slot)return;const t=rl(slot.getBoundingClientRect());
  const f=el('div','flystar');f.innerHTML=ISVG('star');f.style.left=(wrap.left+wrap.width/2)+'px';f.style.top=(wrap.top+wrap.height/2)+'px';$('#frame').append(f);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{f.style.transform=`translate(${t.left+t.width/2-(wrap.left+wrap.width/2)}px,${t.top+t.height/2-(wrap.top+wrap.height/2)}px) scale(.25)`;f.style.opacity='.4'}));
  setTimeout(()=>f.remove(),900)}
function addStar(){if(S.stars>=MAXSTAR){toast('All 10 stars are full!');return false}S.stars++;renderStars();sfx.star();flyStar();return true}
CR.addStar=addStar;
function complete(idx){const k=S.L+':'+idx;if(S.done[k])return;S.done[k]=true;addStar();updateNav();setTimeout(()=>toast('Well done! Next slide →'),500)}
CR.complete=complete;
CR.isDone=idx=>!!S.done[S.L+':'+idx];

/* ---- drag helper (pointer events: mouse, pen and touch) ---- */
CR.makeDrag=function(chip,zones,canDrop,onDrop){
  let sx,sy,id=null,ph=null;
  const hit=(x,y)=>{chip.style.visibility='hidden';const n=document.elementFromPoint(x,y);chip.style.visibility='';const z=n&&n.closest&&n.closest('[data-zone]');return z&&zones.contains(z)?z:null};
  chip.addEventListener('pointerdown',e=>{if(chip.dataset.locked)return;if(!ph&&chip.parentNode&&!chip.parentNode.closest('[data-zone]')){const r=chip.getBoundingClientRect(),k=SC();ph=document.createElement('div');ph.className='chipph';ph.style.cssText=`width:${r.width/k}px;height:${r.height/k}px;flex:none;visibility:hidden`;chip.parentNode.insertBefore(ph,chip.nextSibling)}id=e.pointerId;chip.setPointerCapture(id);sx=e.clientX;sy=e.clientY;chip.classList.add('drag');if(chip.dataset.w)say(chip.dataset.w);e.preventDefault()});
  chip.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;chip.style.transform=`translate(${(e.clientX-sx)/SC()}px,${(e.clientY-sy)/SC()}px) scale(1.08)`;const z=hit(e.clientX,e.clientY);$$('[data-zone]',zones).forEach(d=>d.classList.toggle('hot',d===z))});
  chip.addEventListener('pointerup',e=>{if(e.pointerId!==id)return;id=null;chip.classList.remove('drag');$$('[data-zone]',zones).forEach(d=>d.classList.remove('hot'));const z=hit(e.clientX,e.clientY);chip.style.transform='';let placed=false;
    if(z){if(canDrop(chip,z)){onDrop(chip,z);sfx.good();placed=true}else{sfx.bad();chip.classList.add('shake');setTimeout(()=>chip.classList.remove('shake'),400)}}
    if(ph&&!placed){ph.remove();ph=null}});
  chip.addEventListener('pointercancel',e=>{if(e.pointerId===id){id=null;chip.classList.remove('drag');chip.style.transform='';if(ph){ph.remove();ph=null}}});
};

/* ---- navigation ---- */
const stage=$('#stage');
CR.go=function(i){
  const L=CR.lessons[S.L];
  if(!L){welcomeStage();return} /* nothing shared yet: the board stays on the waiting screen */
  S.none=false;
  CR.epoch=(CR.epoch||0)+1;
  S.i=Math.max(0,Math.min(L.slides.length-1,i));
  cleanupSlide();
  stage.className='stage v2';stage.innerHTML='';void stage.offsetWidth;
  const d=L.slides[S.i];
  const b=CR.builders[d.t];
  if(b)b(stage,S.i,d);
  $('#noteText').textContent=d.note||'';
  $('#note').hidden=!S.teacher;$('#note').onclick=function(){this.classList.toggle('open')};
  stage.scrollTop=0;stage.style.zoom=zoomLevel;
  sizeAnn();redraw();updateNav();
  if(d.t==='whiteboard'&&S.teacher)setTool('pen');
  else if(ann.tool!=='hand'&&!d.keepAnn)setTool('hand',true);
};
let slideCleanups=[];CR.onLeave=f=>slideCleanups.push(f);
function cleanupSlide(){slideCleanups.forEach(f=>{try{f()}catch(e){}});slideCleanups=[];try{speechSynthesis&&speechSynthesis.cancel()}catch(e){}}
function updateNav(){
  const L=CR.lessons[S.L];if(!L)return;
  $('#prev').disabled=S.i===0;$('#next').disabled=S.i===L.slides.length-1;
  const d=$('#dots');d.innerHTML='';
  L.slides.forEach((_,k)=>{const b=el('button',(k===S.i?'cur ':'')+(S.done[S.L+':'+k]?'done':''));b.setAttribute('aria-label','Slide '+(k+1));b.onclick=()=>CR.go(k);d.append(b)});
  $('#lessonTitle').textContent=L.title;$('#lessonSub').textContent=L.age+' · '+L.level+' · slide '+(S.i+1)+' of '+L.slides.length;
}
CR.setLesson=function(n,slide){
  if(n<0){S.L=-1;S.i=0;S.stars=0;S.done={};S.earned=[];renderStars();annClearAll();welcomeStage();return}
  S.none=false;S.L=n;S.stars=0;S.done={};S.earned=[];renderStars();annClearAll();CR.go(slide||0)};

/* ---- nothing shared yet: the board waits until the teacher shares a lesson, a tab or a window ---- */
function welcomeStage(){
  S.none=true;CR.epoch=(CR.epoch||0)+1;
  cleanupSlide();
  stage.className='stage v2 welcome';stage.innerHTML='';
  const w=el('div','wstage');
  w.append(el('div','wbadge',ISVG('lessons')));
  w.append(el('h2','',S.teacher?'Nothing on the board yet':'Waiting for your teacher'));
  w.append(el('p','',S.teacher?'Your student sees a waiting screen until you share a lesson, a tab or a window.':'Waiting for your teacher. Your lesson will start in a moment.'));
  if(S.teacher){
    const b=el('button','wcta','Share a lesson');b.type='button';b.onclick=()=>lessonPicker();
    w.append(b,el('p','wsmall','Or use the share button to show a tab, a window or your whole screen.'));
  }else w.append(el('div','wdots','<i></i><i></i><i></i>'));
  stage.append(w);
  $('#noteText').textContent='';$('#note').hidden=true;
  $('#prev').disabled=true;$('#next').disabled=true;$('#dots').innerHTML='';
  $('#lessonTitle').textContent=S.teacher?'No lesson shared yet':'Waiting for the teacher';
  $('#lessonSub').textContent=S.teacher?'Pick a lesson when you are ready':'Your lesson will start in a moment';
  stage.scrollTop=0;stage.style.zoom=zoomLevel;
  sizeAnn();redraw();
}
CR.welcome=welcomeStage;CR.isWelcome=()=>!!S.none;

/* ---- annotation layer ---- */
const cv=$('#ann'),cx=cv.getContext('2d');
const ann={tool:'hand',color:COLORS[0],size:5,items:{},stamp:'thumbs',cur:null,fs:0};
const ST=['thumbs','heart','star','party','clap','medal','fire','sparkle','bulb','smile','cross','check'];
const itemsNow=()=>ann.items[sk()]||(ann.items[sk()]=[]);
function annClearAll(){ann.items={}}
const SC=()=>window.CRSC||1;
function fitFrame(){const f=document.getElementById('frame');const vv=window.visualViewport;const W=Math.round((vv&&vv.width)||innerWidth),H=Math.round((vv&&vv.height)||innerHeight);const hint=document.getElementById('rotHint');if(hint){if(!hint._c){hint._c=1;hint.onclick=()=>{hint._x=1;hint.hidden=true}}hint.hidden=!!hint._x||!(W<H&&W<700)}const fluid=document.body.classList.contains('group-pilot')&&((W<=570&&W<H)||(W<=1050&&H<=560&&W>=H));if(fluid){window.CRSC=1;document.documentElement.style.setProperty('--hit','40px');f.style.transform='none';return}const k=Math.min(W/1440,H/810);window.CRSC=k;document.documentElement.style.setProperty('--hit',Math.min(44,Math.ceil(40/k))+'px');f.style.transform=`translate(${(W-1440*k)/2}px,${(H-810*k)/2}px) scale(${k})`}
function sizeAnn(){const b=$('#slidebody');const d=Math.min(window.devicePixelRatio||1,2);cv.width=Math.round(b.clientWidth*d);cv.height=Math.round(b.clientHeight*d);cx.setTransform(d,0,0,d,0,0)}
function W(){return $('#slidebody').clientWidth}function H(){return $('#slidebody').clientHeight}
function drawItem(it){const w=W(),h=H();cx.save();cx.lineCap='round';cx.lineJoin='round';cx.strokeStyle=cx.fillStyle=it.c;
  let fadeA=1;if(it.fx){const left=it.fx-Date.now();fadeA=left<1500?Math.max(0,left/1500):1}
  if(it.k==='pen'||it.k==='hl'){cx.globalAlpha=(it.k==='hl'?.35:1)*fadeA;cx.lineWidth=it.k==='hl'?it.s*4:it.s;cx.beginPath();it.p.forEach((p,i)=>i?cx.lineTo(p[0]*w,p[1]*h):cx.moveTo(p[0]*w,p[1]*h));if(it.p.length===1)cx.lineTo(it.p[0][0]*w+.1,it.p[0][1]*h);cx.stroke()}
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
const canAnnotate=()=>S.teacher||S.studentDraw;
function revokeLocalPen(){
  const pointer=pid;pid=null;ann.cur=null;
  if(pointer!==null&&cv.hasPointerCapture(pointer))cv.releasePointerCapture(pointer);
  $$('.atext',$('#slidebody')).forEach(input=>input.remove());
  setTool('hand',true);redraw();
}
function setStudentDraw(on){
  S.studentDraw=!!on;document.body.classList.toggle('sdraw',S.studentDraw);
  if(!S.studentDraw){
    if(!S.teacher)revokeLocalPen();
    else{CR.rcur=null;CR.rcurKey=null;redraw()}
  }
}
CR.setStudentDraw=setStudentDraw;
cv.addEventListener('pointerdown',e=>{
  if(!canAnnotate()||ann.tool==='hand')return;
  const m=$('#annMenu');if(m&&!m.hidden)return; /* menu open: taps navigate the menu, never draw */
  e.preventDefault();const p=pt(e);
  if(ann.tool==='text'){textAt(p,e);return}
  if(ann.tool==='stamp'){itemsNow().push({k:'stamp',i:ann.stamp,a:p,z:64});sfx.tap();redraw();return}
  pid=e.pointerId;cv.setPointerCapture(pid);
  if(ann.tool==='eraser'){eraseAt(p);return}
  const k=ann.tool==='fade'?'pen':ann.tool;ann.cur=(k==='pen'||k==='hl')?{k,c:ann.color,s:ann.size,p:[p]}:{k,c:ann.color,s:ann.size,a:p,b:p};
  if(ann.tool==='fade')ann.cur.fade=1;
  redraw()});
cv.addEventListener('pointermove',e=>{if(!canAnnotate()||e.pointerId!==pid)return;const p=pt(e);
  if(ann.tool==='eraser'){eraseAt(p);return}
  if(!ann.cur)return;if(ann.cur.p)ann.cur.p.push(p);else ann.cur.b=p;redraw()});
const endDraw=e=>{if(!canAnnotate()||e.pointerId!==pid)return;pid=null;if(ann.cur){
  /* a plain tap with the pen on a button or answer taps that button, like Meet and Zoom whiteboards over content */
  if(e.type==='pointerup'&&ann.cur.p&&ann.cur.p.length<=2){cv.style.pointerEvents='none';const t=document.elementFromPoint(e.clientX,e.clientY);cv.style.pointerEvents='';const hitEl=t&&t.closest&&t.closest('button,input,[role=button],.opt,.numbtn,.mbtn,.balloon,.card');if(hitEl&&$('#stage').contains(hitEl)){ann.cur=null;redraw();hitEl.click();return}}
  if(ann.cur.fade)ann.cur.fx=Date.now()+6000; /* disappearing ink: expires 6s after it lands */
  itemsNow().push(ann.cur);ann.cur=null;redraw()}};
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
  const fs=ann.size*3+14;let done=false;const fin=()=>{if(done)return;done=true;const v=inp.value.trim();inp.remove();if(v&&canAnnotate()){itemsNow().push({k:'text',c:ann.color,f:fs,t:v,a:p});redraw()}};
  inp.addEventListener('keydown',ev=>{if(ev.key==='Enter')fin();if(ev.key==='Escape'){done=true;inp.remove()}});inp.addEventListener('blur',fin)}

/* Annotation tools stay active after the menu closes, until Done annotating. */
function buildStampTray(){
  $('#stampbar')?.remove();
  if(ann.tool!=='stamp')return;
  const tray=el('div','stampbar');tray.id='stampbar';
  ST.forEach(k=>{const x=el('button',ann.stamp===k?'on':'',I(k));x.type='button';x.setAttribute('aria-label',k);x.onclick=()=>{ann.stamp=k;buildStampTray()};tray.append(x)});
  $('#slidebody').append(tray);
}
function setTool(k,hideBar){
  if(!canAnnotate()){k='hand';hideBar=true}
  ann.tool=k;
  const live=k!=='hand';cv.classList.toggle('live',live);cv.style.cursor=k==='text'?'text':k==='eraser'?'cell':'crosshair';
  $('#penBtn').classList.toggle('on',live);
  if(hideBar)closeAnnMenu();
  buildStampTray();updateShareLabel();
}
/* Annotate menu: one labelled flyout behind the pen button (Meet-style), replacing the strip */
function closeAnnMenu(focus=false){const m=$('#annMenu');if(!m||m.hidden)return;m.hidden=true;$('#penBtn').setAttribute('aria-expanded','false');if(focus)$('#penBtn').focus()}
function openAnnMenu(){const m=$('#annMenu');if(!m)return;m._exp=null;buildAnnMenu(m);m.hidden=false;$('#penBtn').setAttribute('aria-expanded','true');m.querySelector('button')?.focus()}
function pickAnn(k){setTool(k);closeAnnMenu(true)}
function buildAnnMenu(m){
  const focused=m.contains(document.activeElement)?document.activeElement.dataset.ann:null;
  const scroll=m.scrollTop;m.innerHTML='';
  const row=(icon,label,fn,on,sub)=>{const x=el('button','annrow'+(on?' on':''),ISVG(icon)+'<span>'+label+'</span>'+(sub?'<span class="annsub-arrow">›</span>':''));x.type='button';x.setAttribute('aria-label',label);x.dataset.ann=label;if(sub)x.setAttribute('aria-expanded',String(sub===m._exp));else if(on!==undefined)x.setAttribute('aria-pressed',String(on));x.onclick=fn;m.append(x)};
  const sep=()=>m.append(el('i','annsep'));
  row('pen','Pen',()=>pickAnn('pen'),ann.tool==='pen');
  row('hl','Highlighter',()=>pickAnn('hl'),ann.tool==='hl');
  row('pen','Disappearing ink',()=>pickAnn('fade'),ann.tool==='fade');
  row('text','Text box',()=>pickAnn('text'),ann.tool==='text');
  row('line','Lines and shapes',()=>{m._exp=m._exp==='shapes'?null:'shapes';buildAnnMenu(m)},['line','arrow','rect','ell'].includes(ann.tool),'shapes');
  if(m._exp==='shapes'){
    [['line','Line'],['arrow','Arrow'],['rect','Box'],['ell','Circle']].forEach(([k,t])=>{
      const x=el('button','annrow annsub'+(ann.tool===k?' on':''),ISVG(k)+'<span>'+t+'</span>');x.type='button';x.onclick=()=>pickAnn(k);m.append(x)});
  }
  row('ell','Colour',()=>{m._exp=m._exp==='colour'?null:'colour';buildAnnMenu(m)},false,'colour');
  if(m._exp==='colour'){
    const wrap=el('div','anncols');
    COLORS.slice(0,7).forEach((c,i)=>{const x=el('button','cdot'+(ann.color===c?' on':''));x.type='button';x.style.background=c;x.dataset.ann='Colour '+i;x.setAttribute('aria-label','Colour '+c);x.setAttribute('aria-pressed',String(ann.color===c));x.onclick=()=>{ann.color=c;buildAnnMenu(m)};wrap.append(x)});
    m.append(wrap);
  }
  row('ell','Stroke size',()=>{m._exp=m._exp==='size'?null:'size';buildAnnMenu(m)},false,'size');
  if(m._exp==='size')[3,6,12].forEach((n,i)=>row('ell',['Thin','Medium','Thick'][i],()=>{ann.size=n;buildAnnMenu(m)},ann.size===n));
  row('stamp','Stickers',()=>pickAnn('stamp'),ann.tool==='stamp');
  sep();
  row('eraser','Eraser',()=>pickAnn('eraser'),ann.tool==='eraser');
  row('undo','Undo',()=>{itemsNow().pop();redraw();closeAnnMenu()});
  row('trash','Clear slide drawings',()=>{ann.items[sk()]=[];redraw();closeAnnMenu()});
  if(S.teacher){
    sep();
    const sd=el('button','annrow'+(S.studentDraw?' on':''),ISVG('child')+'<span>Let the student draw</span><span class="anntog'+(S.studentDraw?' on':'')+'"></span>');
    sd.type='button';sd.dataset.ann='Student drawing';sd.setAttribute('aria-pressed',String(S.studentDraw));
    sd.onclick=()=>{setStudentDraw(!S.studentDraw);toast(S.studentDraw?'The student can draw now':'Student drawing is off');buildAnnMenu(m)};
    m.append(sd);
  }
  sep();
  row('x','Done annotating',()=>{closeAnnMenu(true);setTool('hand',true)});
  m.scrollTop=scroll;
  if(focused)[...m.querySelectorAll('[data-ann]')].find(x=>x.dataset.ann===focused)?.focus({preventScroll:true});
}
CR.setTool=setTool;CR.ann=ann;CR.sk=sk;CR.renderStars=renderStars;CR.setRole=t=>setRole(t);CR.openModal=(h,c)=>openModal(h,c);CR.closeModal2=()=>closeModal();CR.hover=()=>laserOn||!!spotEl;CR.laserOn=()=>laserOn;
$('#penBtn').onclick=()=>{if(!canAnnotate())return;const m=$('#annMenu');if(m.hidden)openAnnMenu();else closeAnnMenu()};

/* ---- widgets (draggable, like Classroomscreen) ---- */
const widgets={};let wz=1;
function openWidget(id,title,build,opts={}){
  if(widgets[id]){closeWidget(id);return}
  const w=el('div','widget');w.style.zIndex=++wz;w.dataset.w=id;
  /* a tool the teacher opened on the student's screen: shown exactly the same, but as a picture they cannot touch */
  if(opts===true||opts.remote){w.classList.add('remote');w.inert=true}
  const h=el('div','wh',`<span class="t">${title}</span>`);const x=el('button','',  '✕');x.setAttribute('aria-label','Close');x.onclick=()=>closeWidget(id);h.append(x);
  const bd=el('div','wb');w.append(h,bd);
  const inPip=!!(CR.pipDoc&&id==='timer');
  if(inPip){w.classList.add('inpipw');CR.pipDoc.querySelector('#pipWidgets').append(w)}else $('#widgets').append(w);
  const n=Object.keys(widgets).length;const area=$('#slidebody');
  if(!inPip)w.style.left=Math.max(6,Math.min(area.clientWidth-w.offsetWidth-6,area.clientWidth-w.offsetWidth-14-n*26))+'px';
  if(!inPip)w.style.top=(64+n*26)+'px';
  let sx,sy,ox,oy,pid=null;
  h.addEventListener('pointerdown',e=>{if(e.target===x||inPip)return;pid=e.pointerId;h.setPointerCapture(pid);sx=e.clientX;sy=e.clientY;ox=w.offsetLeft;oy=w.offsetTop;w.style.zIndex=++wz});
  h.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;const a=$('#slidebody');w.style.left=Math.max(0,Math.min(a.clientWidth-60,ox+(e.clientX-sx)/SC()))+'px';w.style.top=Math.max(0,Math.min(a.clientHeight-40,oy+(e.clientY-sy)/SC()))+'px'});
  h.addEventListener('pointerup',()=>pid=null);h.addEventListener('pointercancel',()=>pid=null);
  const cleanup=build(bd,w)||null;widgets[id]={w,cleanup};markTools();
}
function closeWidget(id){const o=widgets[id];if(!o)return;if(o.cleanup)o.cleanup();o.w.remove();delete widgets[id];markTools()}
function closeAllWidgets(){Object.keys(widgets).forEach(closeWidget)}
function markTools(){$$('.tbtn[data-w]').forEach(b=>b.classList.toggle('on',!!widgets[b.dataset.w]))}
CR.openWidget=openWidget;CR.picFlat=picFlat;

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
function overviewWidget(bd){const L=CR.lessons[S.L];const l=el('div','ovlist');L.slides.forEach((s,k)=>{const b=el('button',k===S.i?'cur':'',`<span class="n">${k+1}</span><span>${s.title||s.t}</span><span class="d">${S.done[S.L+':'+k]?ISVG('check'):''}</span>`);b.onclick=()=>{CR.go(k);closeWidget('slides')};l.append(b)});bd.append(l)}

/* overlays: laser, spotlight, curtain. The teacher's copy is the source of truth: every change is mirrored. */
let laserOn=false,laserT;
function toolChanged(k){if(S.teacher&&CR.toolSend)CR.toolSend(k)}
const body=$('#slidebody'),laser=$('#laser');
body.addEventListener('pointermove',e=>{if(!laserOn||(!S.teacher&&e.isTrusted))return;const r=body.getBoundingClientRect();laser.style.left=((e.clientX-r.left)/SC())+'px';laser.style.top=((e.clientY-r.top)/SC())+'px';laser.hidden=false;laser.style.opacity=1;clearTimeout(laserT);laserT=setTimeout(()=>laser.style.opacity=0,1200)});
function toggleLaser(){laserOn=!laserOn;if(!laserOn)laser.hidden=true;toast(laserOn?'Laser pointer on: move over the slide':'Laser pointer off');markTools();toolChanged('laser')}
let spotEl=null;
function toggleSpot(){if(spotEl){spotEl.remove();spotEl=null;$('#spotchip')&&$('#spotchip').remove();markTools();toolChanged('spot');return}
  const s=el('div','spot');const set=(x,y)=>{const m=`radial-gradient(circle at ${x}px ${y}px,transparent 0,transparent 92px,#000 130px)`;s.style.webkitMaskImage=m;s.style.maskImage=m};const r=body.getBoundingClientRect();set(r.width/SC()/2,r.height/SC()/2);
  /* the student sees the same spotlight but never moves it: only the teacher's own pointer and the teacher's mirrored moves count */
  s.addEventListener('pointermove',e=>{if(!S.teacher&&e.isTrusted)return;const r=body.getBoundingClientRect();set((e.clientX-r.left)/SC(),(e.clientY-r.top)/SC())});s.addEventListener('pointerdown',e=>{if(!S.teacher&&e.isTrusted)return;const r=body.getBoundingClientRect();set((e.clientX-r.left)/SC(),(e.clientY-r.top)/SC())});
  $('#overlays').append(s);
  if(S.teacher){const chip=el('button','ovchip','✕ Close spotlight');chip.id='spotchip';chip.onclick=toggleSpot;$('#overlays').append(chip)}
  spotEl=s;markTools();toolChanged('spot')}
let curtain=null;
function toggleCurtain(){if(curtain){curtain.remove();curtain=null;markTools();toolChanged('curtain');return}
  const c=el('div','curtain');const h=el('div','h','▲ drag the handle down to reveal ▼');c.append(h);c.style.height='100%';
  let pid=null;h.addEventListener('pointerdown',e=>{if(!S.teacher&&e.isTrusted)return;pid=e.pointerId;h.setPointerCapture(pid)});h.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;const r=body.getBoundingClientRect();c.style.height=Math.max(46,Math.min(r.height/SC(),(r.bottom-e.clientY)/SC()))+'px'});h.addEventListener('pointerup',()=>pid=null);
  if(S.teacher){const close=el('button','ovchip','✕ Remove cover');close.onclick=()=>{c.remove();close.remove();curtain=null;markTools()};c.append(close);close.style.top='54px'}
  $('#overlays').append(c);curtain=c;markTools();toolChanged('curtain')}

/* tools sheet */
function openModal(html,cls){const m=$('#modal');m.innerHTML='';const s=el('div','sheet '+(cls||''));s.innerHTML=html;m.append(s);m.hidden=false;m.onclick=e=>{if(e.target===m)closeModal()};return s}
function closeModal(){$('#modal').hidden=true;$('#modal').innerHTML=''}
CR.closeModal=closeModal;
function toolsSheet(){
  const L=[['pen','Annotate',()=>{closeModal();openAnnMenu()}],['wheel','Spin wheel',()=>{closeModal();openWidget('wheel','Spin the wheel',b=>{CR.wheel(b)})}],
   ['timer','Timer',()=>{closeModal();openWidget('timer','Timer',timerWidget)}],['dice','Dice & coin',()=>{closeModal();openWidget('dice','Dice & coin',diceWidget)}],
   ['score','Scoreboard',()=>{closeModal();openWidget('score','Scoreboard',scoreWidget)}],['light','Traffic light',()=>{closeModal();openWidget('light','Traffic light',lightWidget)}],
   ['stamp','Stickers',()=>{closeModal();ann.stamp=ann.stamp||'thumbs';setTool('stamp')}],['laser','Laser pointer',()=>{closeModal();toggleLaser()}],
   ['spot','Spotlight',()=>{closeModal();toggleSpot()}],['curtain','Cover & reveal',()=>{closeModal();toggleCurtain()}],
   ['zoom','Zoom slide',()=>{closeModal();openWidget('zoom','Zoom',zoomWidget)}],['slides','All slides',()=>{closeModal();openWidget('slides','All slides',overviewWidget)}],
   ['lessons','Lessons',()=>{lessonPicker()}],['full','Full screen',()=>{closeModal();fullscreen()}]];
  const s=openModal(`<h2>Teacher tools <button aria-label="Close">✕</button></h2><div class="tgrid"></div>`);
  $('h2 button',s).onclick=closeModal;const g=$('.tgrid',s);
  L.forEach(([k,n,f])=>{const b=el('button','tbtn',`${ISVG(k)}<span>${n}</span>`);b.dataset.w=k;b.onclick=f;g.append(b)});markTools();
}
CR.remoteTool=function(k,remote){
  /* The teacher's tools are mirrored to the student so both screens match. The student operates the dice and
     coin only; everything else arrives as a picture, so only the teacher stays in control. */
  const view=!!remote&&!S.teacher;
  if(view&&(k==='zoom'||k==='slides'))return; /* the teacher's own panels mean nothing on the student's screen */
  const m={wheel:()=>openWidget('wheel','Spin the wheel',b=>{CR.wheel(b)},view),timer:()=>openWidget('timer','Timer',timerWidget,view),dice:()=>openWidget('dice','Dice & coin',diceWidget),score:()=>openWidget('score','Scoreboard',scoreWidget,view),light:()=>openWidget('light','Traffic light',lightWidget,view),zoom:()=>openWidget('zoom','Zoom',zoomWidget,view),slides:()=>openWidget('slides','All slides',overviewWidget,view),laser:()=>toggleLaser(),spot:()=>toggleSpot(),curtain:()=>toggleCurtain()};if(m[k])m[k]()};
function lessonPicker(){
  const s=openModal(`<h2>Pick a demo lesson <button aria-label="Close">✕</button></h2><div class="lgrid"></div><div class="credit">Build ${window.CR_BUILD} · Pictures: Twemoji by Twitter/jdecked (CC-BY 4.0) and Animal Pack by Kenney (CC0). Everything runs in the browser.</div>`);
  $('h2 button',s).onclick=closeModal;const g=$('.lgrid',s);
  CR.lessons.forEach((l,k)=>{const b=el('button','lcard'+(k===S.L?' cur':''),`${pic(l.icon)}<span><b>${l.title}</b><small>${l.age} · ${l.level} · ${l.slides.length} slides</small><small>${l.blurb}</small><span class="tags">${l.tags}</span></span>`);b.onclick=()=>{closeModal();CR.setLesson(k,0)};g.append(b)})}
/* Full screen. Chrome, Edge, Firefox, Android and iPad Safari have the Fullscreen API. Safari on iPhone does not
   (only <video> can go full screen there), so on iPhone we show a focus view instead: header hidden, slide as big as the
   browser allows, plus a one-time tip for the only real full screen on iPhone (Add to Home Screen). */
function fsEl(){return document.fullscreenElement||document.webkitFullscreenElement||null}
function isStandalone(){try{return navigator.standalone===true||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)}catch(e){return false}}
function setFocusView(on){
  document.body.classList.toggle('focusview',on);
  document.querySelectorAll('#fsBtn,.ffs').forEach(b=>{b.classList.toggle('on',on);b.title=on?'Exit full view':'Full screen';b.setAttribute('aria-label',b.title)});
  window.dispatchEvent(new Event('resize'));
}
function fsTip(){
  let seen=false;try{seen=!!sessionStorage.getItem('crFsTip')}catch(e){}
  if(seen)return;try{sessionStorage.setItem('crFsTip','1')}catch(e){}
  const t=el('div','fstip',`<b>Biggest view Safari allows</b><span>Safari on iPhone cannot hide its bars. For true full screen: tap Share, then Add to Home Screen, and open the class from that icon.</span><button type="button">OK</button>`);
  t.querySelector('button').onclick=()=>t.remove();document.body.append(t);setTimeout(()=>t.remove(),12000);
}
function fullscreen(){
  if(fsEl()){const x=document.exitFullscreen||document.webkitExitFullscreen;try{const r=x&&x.call(document);r&&r.catch&&r.catch(()=>{})}catch(e){}return}
  if(document.body.classList.contains('focusview')){setFocusView(false);return}
  const d=document.documentElement,rq=d.requestFullscreen||d.webkitRequestFullscreen;
  const fallback=()=>{setFocusView(true);fsTip()};
  if(!rq){fallback();return}
  try{const r=rq.call(d);if(r&&r.catch)r.catch(fallback)}catch(e){fallback()}
}

/* ---- on-slide full-screen button + first-visit hint ---- */
function hideFsHint(){const h=$('#fsHint');if(h)h.hidden=true;try{sessionStorage.setItem('crFsHint','1')}catch(e){}}
function maybeFsHint(){
  let seen=false;try{seen=!!sessionStorage.getItem('crFsHint')}catch(e){}
  if(seen)return;
  setTimeout(()=>{if(fsEl()||isStandalone()){hideFsHint();return}const h=$('#fsHint');if(h){h.hidden=false;setTimeout(hideFsHint,10000)}},2600);
}
document.addEventListener('fullscreenchange',()=>{if(fsEl())hideFsHint()});document.addEventListener('webkitfullscreenchange',()=>{if(fsEl())hideFsHint()});
if(isStandalone())document.body.classList.add('standalone');

/* ---- share my screen: put the teacher's screen, an open PDF or a browser tab where the slide was.
   Pen, stars, timer and navigation keep working on top; one tap goes back to the slides. ---- */
CR.share={on:false,picking:false};
let shareStream=null,shareLocal=false,shareUiOn=null;
function setShareUi(on,remote){
  const b=$('#shareBtn');if(b){b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));b.title=on?'Back to slides (stop sharing)':'Share my screen (a window, PDF or browser tab)'}
  document.body.classList.toggle('sharing',on);
  /* Only a real change moves windows around. The video refresh repeats this call every 1.5 s, and nothing may
     open or close while the share picker is up: a window taking the focus closes the picker. */
  const changed=shareUiOn!==on;shareUiOn=on;
  if(changed&&!on&&!CR.share.switching&&!CR.share.picking)pipClose();
  const fb=$('#floatBar');if(fb){fb.hidden=!on||!!CR.pipDoc;if(on&&!CR.pipDoc)restoreFloat(fb,'crFloatBar')}
  const side=$('.side');if(on&&side)restoreFloat(side,'crFloatCams');
  if(!on&&side){['left','top','right','bottom','width','transform'].forEach(k=>side.style[k]='')}
  $('#shareBar').hidden=!on;
  $('#shareStop').hidden=!on||remote;
  const pop=$('#sharePop');if(pop)pop.hidden=!(on&&!remote&&!!window.documentPictureInPicture);
  updateShareLabel();
}
function updateShareLabel(){
  const label=$('#shareStatus');
  const text=shareLocal?'Sharing screen'+(ann.tool!=='hand'?' · annotating':''):'The teacher is sharing their screen';
  if(label.textContent!==text)label.textContent=text;
}
function showShare(track,audio,remote){
  const sv=$('#shareView'),v=$('#shareVid');if(!sv||!v)return;
  if(!track){sv.hidden=true;v.srcObject=null;v._sid=null;return}
  v.muted=!remote; /* never echo the teacher's own audio back to them */
  if(v._sid!==track.id){v._sid=track.id;v.srcObject=new MediaStream([track].concat(audio?[audio]:[]));v.play&&v.play().catch(()=>{})}
  sv.hidden=false;pipSyncPreview();
}
CR.screenShare=function(track,audio,remote){
  CR.share.on=!!track;shareLocal=!!track&&!remote;
  if(window.CRVIDEO&&CRVIDEO.shareState)CRVIDEO.shareState(!!track,remote);
  showShare(track,audio,remote);setShareUi(!!track,remote);
};
async function startShare(){
  const V=window.CRVIDEO;
  /* a live lesson shares through the video call: without it only the teacher would see their own screen */
  if(V&&V.role==='teacher'&&V.peerOn&&!V.call){toast(V.canStart?'Start the video lesson first, so your student can see your screen':'Video is off, so your student cannot see your screen. Sign in on the account page to turn video on');return}
  /* Nothing else may run inside this tap: the picker must be the only window the browser opens, or it loses focus and closes. */
  CR.share.picking=true;
  try{
    if(V&&V.call){await V.call.startScreenShare();return} /* the track lands in refresh() -> CR.screenShare */
    if(!navigator.mediaDevices||!navigator.mediaDevices.getDisplayMedia){toast('Screen sharing needs Chrome or Edge on the computer');return}
    shareStream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:true});
    const vt=shareStream.getVideoTracks()[0];if(!vt){stopShare();return}
    vt.addEventListener('ended',()=>stopShare());
    CR.screenShare(vt,shareStream.getAudioTracks()[0]||null,false);
  }catch(e){/* the picker was cancelled or the browser refused */}
  finally{CR.share.picking=false}
}
async function stopShare(){
  if(!shareLocal&&!shareStream)return;
  const V=window.CRVIDEO,btn=$('#shareStop');
  if(btn.disabled)return;
  btn.disabled=true;
  try{
    if(V&&V.call)await V.call.stopScreenShare();
    if(shareStream){shareStream.getTracks().forEach(t=>t.stop());shareStream=null}
    if(shareLocal)CR.screenShare(null,null,false);
  }catch(e){toast('Could not stop sharing. Use the browser’s Stop sharing control.')}
  finally{btn.disabled=false}
}
function toggleShare(){CR.share.on?stopShare():startShare()}

/* ---- floating tools bar + floating cameras while sharing (Zoom/Meet style) ---- */
function makeFloat(el,handle,key){
  let drag=false,sx=0,sy=0,ox=0,oy=0;
  handle.addEventListener('pointerdown',e=>{
    if(e.target.closest('button')||el.classList.contains('inpip'))return; /* buttons stay tappable; the PiP window moves itself */
    drag=true;sx=e.clientX;sy=e.clientY;ox=el.offsetLeft;oy=el.offsetTop;
    try{handle.setPointerCapture(e.pointerId)}catch(_){}
    e.preventDefault();
  });
  handle.addEventListener('pointermove',e=>{
    if(!drag)return;const k=window.CRSC||1,p=el.offsetParent;
    let nx=ox+(e.clientX-sx)/k,ny=oy+(e.clientY-sy)/k;
    nx=Math.max(0,Math.min(nx,p.clientWidth-el.offsetWidth));ny=Math.max(0,Math.min(ny,p.clientHeight-el.offsetHeight));
    el.style.transform='none';el.style.left=nx+'px';el.style.top=ny+'px';el.style.right='auto';el.style.bottom='auto';
  });
  const up=()=>{if(!drag)return;drag=false;try{const p=JSON.parse(sessionStorage.getItem(key)||'{}');p.x=el.offsetLeft;p.y=el.offsetTop;sessionStorage.setItem(key,JSON.stringify(p))}catch(_){}};
  handle.addEventListener('pointerup',up);handle.addEventListener('pointercancel',up);
}
function makeResize(el,handle,key){
  let drag=false,sx=0,ow=0;
  handle.addEventListener('pointerdown',e=>{drag=true;sx=e.clientX;ow=el.offsetWidth;try{handle.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault();e.stopPropagation()});
  handle.addEventListener('pointermove',e=>{if(!drag)return;const k=window.CRSC||1;
    const p=el.offsetParent,hmax=p?Math.floor((p.clientHeight-8)/Math.max(1,el.offsetHeight/Math.max(1,el.offsetWidth))):520;
    el.style.width=Math.max(150,Math.min(ow+(e.clientX-sx)/k,520,hmax))+'px';
    if(p){const nx=Math.max(0,Math.min(el.offsetLeft,p.clientWidth-el.offsetWidth)),ny=Math.max(0,Math.min(el.offsetTop,p.clientHeight-el.offsetHeight));el.style.transform='none';el.style.left=nx+'px';el.style.top=ny+'px';el.style.right='auto';el.style.bottom='auto'}});
  const up=()=>{if(!drag)return;drag=false;try{const p=JSON.parse(sessionStorage.getItem(key)||'{}');p.w=el.offsetWidth;p.x=el.offsetLeft;p.y=el.offsetTop;sessionStorage.setItem(key,JSON.stringify(p))}catch(_){}};
  handle.addEventListener('pointerup',up);handle.addEventListener('pointercancel',up);
}
function restoreFloat(el,key){
  if(el.classList.contains('inpip'))return;
  let p=null;try{p=JSON.parse(sessionStorage.getItem(key)||'null')}catch(_){}
  if(!p)return;const par=el.offsetParent;if(!par)return;
  if(p.x!=null){el.style.transform='none';el.style.left=Math.max(0,Math.min(p.x,par.clientWidth-60))+'px';el.style.top=Math.max(0,Math.min(p.y,par.clientHeight-40))+'px';el.style.right='auto';el.style.bottom='auto'}
  if(p.w)el.style.width=Math.max(150,Math.min(p.w,520))+'px';
}

/* ---- always-on-top controls: Document Picture-in-Picture (Chrome, Edge). The whole floating tool bar and the
   two video panels move into a small window that floats above every tab and app while sharing. Nothing is
   duplicated on the classroom page. If the browser cannot do it, or the window is closed, everything returns to
   the page and the bar shows a Pop out button. ---- */
CR.pip={win:null,pending:null,anchor:null,fbAnchor:null,err:''};
const pipOK=()=>!!window.documentPictureInPicture&&!document.body.classList.contains('student');
const pipSleep=ms=>new Promise(r=>setTimeout(r,ms));
function pipRequest(){
  if(!pipOK()||CR.pip.pending)return;
  if(CR.pip.win&&CR.pip.win.closed){CR.pip.win=null;if(CR.pipDoc)pipDetach()} /* closed behind our back: forget it */
  if(CR.pip.win&&!CR.pip.win.closed){CR.pip.pending=Promise.resolve(CR.pip.win).finally(()=>{CR.pip.pending=null});return}
  CR.pip.pending=(async()=>{
    for(let i=0;i<3;i++){
      try{
        const old=documentPictureInPicture.window; /* a leftover window from an earlier share blocks a new one */
        if(old&&!old.closed){try{old.close()}catch(e){}await pipSleep(250)}
        const w=await documentPictureInPicture.requestWindow({width:420,height:640});
        CR.pip.win=w;CR.pip.err='';return w;
      }catch(e){CR.pip.err=(e&&e.name)||String(e);await pipSleep(300)}
    }
    return null})().finally(()=>{CR.pip.pending=null});
}
async function pipAttach(){
  let w=CR.pip.win;
  if(!w&&CR.pip.pending)w=await CR.pip.pending;
  if(!w||w.closed){if(CR.share.on&&!CR.pipDoc&&pipOK()&&CR.pip.err)toast('Could not float the controls ('+CR.pip.err+'). Tap Pop out to try again');return}
  if(CR.pipDoc||!CR.share.on)return;
  const side=$('.side'),fb=$('#floatBar');if(!side||!fb)return;
  const d=w.document;CR.pipDoc=d;CR.pip.win=w;
  [...document.querySelectorAll('link[rel=stylesheet],style')].forEach(n=>{
    if(n.tagName==='LINK'){const l=d.createElement('link');l.rel='stylesheet';l.href=n.href;d.head.append(l)}else d.head.append(n.cloneNode(true))});
  d.documentElement.className=document.documentElement.className;d.documentElement.style.cssText=document.documentElement.style.cssText;
  d.body.className='teacher sharing pipbody';d.title='Classroom controls';
  CR.pip.anchor=document.createComment('side');side.before(CR.pip.anchor);
  fb.hidden=true; /* the page's own bar steps aside: nothing is shown twice */
  side.classList.add('inpip');
  const ui=pipBuildUi(d,w);
  d.body.append(ui.top,ui.ann,ui.wid,side,ui.bottom);
  pipSyncPreview();
  w.addEventListener('pagehide',pipDetach);
  /* best fit: video tiles in the grid that makes them biggest for the window size, centred */
  const fit=()=>{const W=side.clientWidth,H=side.clientHeight,n=side.querySelectorAll('.cam').length;if(!n)return;if(W<40||H<40){side.style.visibility='hidden';return}side.style.visibility='';
    const g=8;let best={tw:0,c:1};
    for(let r=n;r>=1;r--){const c=Math.ceil(n/r),tw=Math.min((W-(c-1)*g)/c,(H-(r-1)*g)/r*16/9);if(tw>best.tw*1.05)best={tw,c}}
    const tw=Math.floor(best.tw);side.style.setProperty('--cols',best.c);side.style.setProperty('--tw',tw+'px');side.style.setProperty('--th',Math.floor(tw*9/16)+'px')};
  CR.pip.fit=fit;try{const ro=new w.ResizeObserver(fit);ro.observe(d.body);ro.observe(side);ro.observe(ui.top);ro.observe(ui.ann);ro.observe(ui.bottom);ro.observe(ui.wid);CR.pip.ro=ro}catch(e){w.addEventListener('resize',fit)}
  fit();setTimeout(fit,150);
}
/* the compact control panel inside the window: one row of icons, annotations tucked under one button,
   mic and camera switches fixed at the bottom */
function pipBuildUi(d,w){
  const mk=(h,t,f,cls)=>{const x=d.createElement('button');x.type='button';x.className='pbtn'+(cls?' '+cls:'');x.innerHTML=h;x.title=t;x.setAttribute('aria-label',t);x.onclick=f;return x};
  const top=d.createElement('div');top.className='piptop';
  const pa=d.createElement('div');pa.className='pipann';pa.hidden=true;
  const wid=d.createElement('div');wid.id='pipWidgets';
  const bottom=d.createElement('div');bottom.className='pipbottom';
  const fill=()=>{pa.innerHTML='';
    const row=()=>{const r=d.createElement('div');r.className='prow';pa.append(r);return r};
    const r1=row();[['hand','Pointer (use the slide)'],['pen','Pen'],['hl','Highlighter'],['fade','Disappearing ink'],['line','Line'],['arrow','Arrow'],['rect','Box'],['ell','Circle'],['text','Text'],['eraser','Eraser']].forEach(([k,t])=>
      r1.append(mk(ISVG(k==='fade'?'pen':k),t,()=>{if(k==='hand')setTool('hand',true);else setTool(k);fill()},ann.tool===k||(k==='hand'&&ann.tool==='hand')?'on':'')));
    const r2=row();COLORS.slice(0,7).forEach(c=>{const x=d.createElement('button');x.type='button';x.className='pcol'+(ann.color===c?' on':'');x.style.background=c;x.title='Colour';x.setAttribute('aria-label','Colour');x.onclick=()=>{ann.color=c;if(ann.tool==='hand'||ann.tool==='eraser')setTool('pen');fill()};r2.append(x)});
    const sp=d.createElement('i');sp.className='psep';r2.append(sp);
    [3,6,12].forEach(s=>{const x=d.createElement('button');x.type='button';x.className='psz'+(ann.size===s?' on':'');x.title='Pen size';x.setAttribute('aria-label','Pen size '+s);x.innerHTML='<i style="width:'+(s+4)+'px;height:'+(s+4)+'px"></i>';x.onclick=()=>{ann.size=s;fill()};r2.append(x)});
    const sp2=d.createElement('i');sp2.className='psep';r2.append(sp2);
    r2.append(mk(ISVG('undo'),'Undo',()=>{itemsNow().pop();redraw()}),mk(ISVG('trash'),'Clear drawings on this slide',()=>{ann.items[sk()]=[];redraw()}));
  };
  const annBtn=mk(ISVG('pen')+'<span>Annotate</span>','Annotation tools',()=>{pa.hidden=!pa.hidden;annBtn.classList.toggle('on',!pa.hidden);if(!pa.hidden){if(ann.tool==='hand')setTool('pen');fill()}else setTool('hand',true)},'pwide');
  const sd=mk(ISVG('child'),'Let the student draw',()=>{setStudentDraw(!S.studentDraw);toast(S.studentDraw?'The student can draw now':'Student drawing is off');sd.classList.toggle('on',S.studentDraw);sd.title=S.studentDraw?'Student can draw (tap to stop)':'Let the student draw'});
  sd.dataset.ann='Student drawing';sd.classList.toggle('on',S.studentDraw);
  const star=mk(ISVG('star'),'Give star',()=>$('#give').click());
  const tim=mk(ISVG('timer'),'Timer',()=>openWidget('timer','Timer',timerWidget));
  const menu=d.createElement('div');menu.className='pipmenu';menu.hidden=true;
  const shareBtn=mk(ISVG('screen'),'Sharing options',()=>{menu.hidden=!menu.hidden;shareBtn.classList.toggle('on',!menu.hidden)},'pshare');
  const mi=(t,f)=>{const x=d.createElement('button');x.type='button';x.textContent=t;x.onclick=()=>{menu.hidden=true;shareBtn.classList.remove('on');f()};return x};
  menu.append(mi('Share something else',()=>pipSwitchShare(w)),mi('Stop sharing (back to slides)',()=>stopShare()));
  top.append(annBtn,sd,star,tim,shareBtn,menu);
  /* mic and camera: switches that drive the page's own buttons, so the call behaves exactly as before */
  const sw=(id,icon,onTxt,offTxt)=>{const x=d.createElement('button');x.type='button';x.className='pipsw';x.innerHTML=ISVG(icon)+'<span></span>';
    const sync=()=>{const off=document.querySelector(id).classList.contains('off');x.classList.toggle('off',off);x.setAttribute('aria-pressed',String(!off));x.querySelector('span').textContent=off?offTxt:onTxt;x.title=off?offTxt:onTxt};
    x.onclick=()=>{document.querySelector(id).click();setTimeout(sync,50)};
    try{const mo=new MutationObserver(sync);mo.observe(document.querySelector(id),{attributes:true,attributeFilter:['class']});(CR.pip.mos=CR.pip.mos||[]).push(mo)}catch(e){}
    sync();return x};
  bottom.append(sw('#mic','mic','Mic on','Mic off'),sw('#cam','cam','Camera on','Camera off'));
  return {top,ann:pa,wid,bottom};
}
/* share something else, or the same window again, without going back to the classroom tab */
async function pipSwitchShare(w){
  const V=window.CRVIDEO;
  try{
    if(V&&V.call){CR.share.switching=true;try{await V.call.stopScreenShare()}catch(e){}await V.call.startScreenShare();return}
    const md=(w&&w.navigator&&w.navigator.mediaDevices&&w.navigator.mediaDevices.getDisplayMedia)?w.navigator.mediaDevices:navigator.mediaDevices;
    const ns=await md.getDisplayMedia({video:true,audio:true});
    const vt=ns.getVideoTracks()[0];if(!vt){ns.getTracks().forEach(t=>{try{t.stop()}catch(e){}});return}
    const old=shareStream;shareStream=ns;vt.addEventListener('ended',()=>{if(shareStream===ns)stopShare()});
    CR.screenShare(vt,ns.getAudioTracks()[0]||null,false);
    if(old)old.getTracks().forEach(t=>{try{t.stop()}catch(e){}});
  }catch(e){CR.pip.swErr=(e&&e.name)||String(e);if(!CR.share.on)stopShare()}
  finally{CR.share.switching=false}
}
function pipSyncPreview(){ /* 'You're presenting': a live copy of exactly what the student sees, first tile in the PiP */
  const d=CR.pipDoc;if(!d)return;const side=d.querySelector('.side'),sv=document.querySelector('#shareVid');if(!side)return;
  let t=side.querySelector('.cam.prev');
  if(!sv||!sv.srcObject){if(t){t.remove();CR.pip.fit&&CR.pip.fit()}return}
  if(!t){t=d.createElement('div');t.className='cam prev hasvid';const v=d.createElement('video');v.muted=true;v.autoplay=true;v.playsInline=true;
    const n=d.createElement('span');n.className='name';n.textContent="You're presenting";t.append(v,n);side.prepend(t)}
  const v=t.querySelector('video');if(v.srcObject!==sv.srcObject){v.srcObject=sv.srcObject}try{v.play()}catch(e){}
  CR.pip.fit&&CR.pip.fit();
}
function pipDetach(){
  const d=CR.pipDoc;if(!d)return;
  const side=d.querySelector('.side'),wid=d.querySelector('#pipWidgets');
  const a=CR.pip.anchor,fb=document.querySelector('#floatBar');
  CR.pipDoc=null;CR.pip.win=null;
  (CR.pip.mos||[]).forEach(m=>{try{m.disconnect()}catch(e){}});CR.pip.mos=[];
  if(wid){const host=document.querySelector('#widgets');[...wid.children].forEach(w=>{if(host){w.classList.remove('inpipw');host.append(w);w.style.left='20px';w.style.top='80px'}})}
  if(fb){fb.hidden=!CR.share.on;if(CR.share.on)restoreFloat(fb,'crFloatBar');}
  if(side){const pv=side.querySelector('.cam.prev');if(pv)pv.remove()}
  if(side&&a&&a.parentNode){side.classList.remove('inpip');a.parentNode.insertBefore(side,a);['left','top','right','bottom','width','transform','visibility'].forEach(k=>side.style[k]='');if(CR.share.on)restoreFloat(side,'crFloatCams')}
  if(a)a.remove();CR.pip.anchor=null;
  if(ann.tool!=='hand'&&!CR.share.on)setTool('hand',true);
}
function pipClose(){
  const w=CR.pip.win;
  if(CR.pip.pending)CR.pip.pending.then(x=>{if(x&&!CR.share.on){try{x.close()}catch(e){}CR.pip.win=null}});
  if(CR.pipDoc)pipDetach();
  if(w){try{w.close()}catch(e){}}CR.pip.win=null;
}
function pipPopOut(){ /* the Pop out button: a click is the gesture the browser needs */
  if(!pipOK()||CR.pipDoc||!CR.share.on)return;pipRequest();pipAttach();
}
function buildFloatBar(){
  if($('#floatBar'))return;
  const b=el('div','floatbar only-t');b.id='floatBar';b.hidden=true;
  b.append(el('span','fgrip',''));
  /* Sharing keeps its presenter utilities here; drawing lives in Annotate. */
  const star=el('button','fbtn',ISVG('star'));star.type='button';star.title='Give star';star.setAttribute('aria-label','Give star');star.onclick=()=>$('#give').click();b.append(star);
  const tim=el('button','fbtn',ISVG('timer'));tim.type='button';tim.title='Timer';tim.setAttribute('aria-label','Timer');tim.onclick=()=>openWidget('timer','Timer',timerWidget);b.append(tim);
  const fs=el('button','fbtn ffs',ISVG('full'));fs.type='button';fs.title='Full screen';fs.setAttribute('aria-label','Full screen');fs.onclick=()=>{hideFsHint();fullscreen()};b.append(fs);
  $('#slidebody').append(b);
  b.style.left=Math.max(0,($('#slidebody').clientWidth-b.offsetWidth)/2)+'px';b.style.top='64px';
  makeFloat(b,b,'crFloatBar');restoreFloat(b,'crFloatBar');
}
function setupFloatCams(){
  const side=$('.side');if(!side||$('#camGrip'))return;
  const g=el('div','camgrip');g.id='camGrip';g.title='Drag the videos';side.prepend(g);
  const rs=el('div','camresize');rs.title='Drag to resize';side.append(rs);
  makeFloat(side,g,'crFloatCams');makeResize(side,rs,'crFloatCams');
}

/* roles + controls */
function setRole(t){S.teacher=t;const b=document.body;b.classList.toggle('teacher',t);b.classList.toggle('student',!t);b.classList.toggle('sdraw',S.studentDraw);$('#note').hidden=!t;
  if(!t){if(!canAnnotate())revokeLocalPen();closeAllWidgets();if(spotEl)toggleSpot();if(curtain)toggleCurtain();if(laserOn)toggleLaser();if(shareLocal)stopShare()}
  closeAnnMenu();
  const u=new URL(location.href);t?u.searchParams.delete('view'):u.searchParams.set('view','student');history.replaceState(null,'',u)}
CR.setRand=f=>{CRand=f};
window.CR_BUILD='2026-12-31 pre-join and share fixes v17';
CR.setTheme=(light,quiet)=>{light=!!light;document.documentElement.classList.toggle('light',light);const b=document.getElementById('themeBtn');if(b)b.textContent=light?'☀':'☾';CR.light=light;try{if(!quiet)localStorage.setItem('crLight',light?'1':'0')}catch(e){}};
CR.boot=function(){
  try{CR.setTheme(localStorage.getItem('crLight')==='1',true)}catch(e){CR.setTheme(false,true)}
  const tb=$('#themeBtn');if(tb)tb.onclick=()=>{CR.setTheme(!CR.light);if(CR.themeSend)CR.themeSend(CR.light)};
  try{console.info('Classroom build '+window.CR_BUILD);const mk=document.querySelector('.brand .mark');if(mk)mk.title='Build '+window.CR_BUILD}catch(e){}
  fitFrame();const refit=()=>{fitFrame();sizeAnn();redraw()};
  const refitLater=()=>{refit();[100,350,800].forEach(t=>setTimeout(refit,t))};
  addEventListener('orientationchange',refitLater);addEventListener('pageshow',refitLater);
  if(window.visualViewport)visualViewport.addEventListener('resize',refitLater);
  try{matchMedia('(orientation:landscape)').addEventListener('change',refitLater)}catch(e){}
  addEventListener('pointerdown',function once(){removeEventListener('pointerdown',once,true);try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})}catch(e){}},true);
  $('#mic').innerHTML=ISVG('mic');$('#cam').innerHTML=ISVG('cam');$('#penBtn').innerHTML=ISVG('pen')+'<span>Annotate</span>';$('#toolsBtn').innerHTML=ISVG('tools');$('#give').innerHTML=ISVG('star')+'<span>Give star</span>';
  $$('.offtag').forEach(o=>o.innerHTML=ISVG('x'));
  $('#prev').onclick=()=>CR.go(S.i-1);$('#next').onclick=()=>CR.go(S.i+1);
  $('#give').onclick=()=>{if(addStar())toast('Star for the student!')};
  $('#toolsBtn').onclick=toolsSheet;$('#lessonBtn').onclick=lessonPicker;
  const fsB=$('#fsBtn');if(fsB){fsB.innerHTML=ISVG('full');fsB.onclick=()=>{hideFsHint();fullscreen()}}
  const shB=$('#shareBtn');if(shB){shB.innerHTML=ISVG('screen');shB.setAttribute('aria-pressed','false');shB.onclick=toggleShare}
  const popB=$('#sharePop');if(popB){popB.hidden=true;popB.onclick=()=>{if(CR.share.on)pipPopOut()}}
  const fsH=$('#fsHint');if(fsH)fsH.onclick=hideFsHint;
  buildFloatBar();setupFloatCams();
  maybeFsHint();
  /* Expire on both screens, even if no further annotation messages arrive. */
  setInterval(()=>{let dirty=false;const now=Date.now();
    for(const key in ann.items){const L=ann.items[key];if(!L.some(it=>it.fx&&it.fx<=now))continue;ann.items[key]=L.filter(it=>!it.fx||it.fx>now);if(key===sk())dirty=true}
    if(!dirty&&(ann.items[sk()]||[]).some(it=>it.fx&&it.fx-now<1500))dirty=true; /* keep redrawing while a fade is in its last 1.5s */
    if(dirty)redraw()},90);
  $('#shareStop').onclick=stopShare;
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#annMenu').hidden){e.preventDefault();closeAnnMenu(true)}});
  document.addEventListener('pointerdown',e=>{const m=$('#annMenu');const pb=$('#penBtn');if(m&&!m.hidden&&!m.contains(e.target)&&!pb.contains(e.target)){closeAnnMenu();if(e.target===cv){e.preventDefault();e.stopPropagation()}}},true);
  $('#mic').onclick=e=>{S.mic=!S.mic;e.currentTarget.classList.toggle('off',!S.mic)};
  $('#cam').onclick=e=>{S.cam=!S.cam;e.currentTarget.classList.toggle('off',!S.cam);$('#camT').classList.toggle('off',!S.cam)};
  addEventListener('keydown',e=>{if(/INPUT|TEXTAREA/.test((e.target||{}).tagName))return;if(e.key==='ArrowRight')CR.go(S.i+1);if(e.key==='ArrowLeft')CR.go(S.i-1)});
  addEventListener('resize',()=>{fitFrame();sizeAnn();redraw();(CR.onResize||[]).forEach(f=>f())});
  new ResizeObserver(()=>{sizeAnn();redraw()}).observe($('#slidebody'));
  const q=new URLSearchParams(location.search);
  renderStars();
  const l=parseInt(q.get('lesson')||'1',10)-1,s=parseInt(q.get('slide')||'1',10)-1;
  S.L=CR.lessons[l]?l:0;CR.go(isNaN(s)?0:s);
};
CR.hooks={complete};
})();
