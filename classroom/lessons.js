/* Activity builders + four demo lessons (different ages and levels). */
(function(){
'use strict';
const {S,$,$$,el,I,ISVG,pic,loadImg,shuffle,rnd,say,sfx,toast,confetti,COLORS,MAXSTAR,complete}=Object.assign({},window.CR,{complete:window.CR.complete});
const CR=window.CR,B=CR.builders;
/* timers belong to the slide that made them: when the slide is replaced they never fire (stops old timers from drawing random values or changing the new slide) */
const later=(fn,ms)=>{const ep=CR.epoch;if(CR.fast){fn();return 0}return setTimeout(()=>{if(ep===CR.epoch)fn()},ms)};
const W=(w)=>w; 
const prompt=(st,small,html)=>st.append(el('div','prompt',`<small>${small}</small>${html}`));
const fb=(cls,html)=>{const o=el('div','ok '+cls||'');o.innerHTML=html||'';return o};
const shake=x=>{x.classList.add('shake');later(()=>x.classList.remove('shake'),400)};
const pickPal=(onPick,extra)=>{const p=el('div','palette');COLORS.forEach((c,i)=>{const b=el('button','sw'+(i===0?' on':''));b.style.background=c;b.setAttribute('aria-label','colour '+(i+1));b.onclick=()=>{$$('.sw',p).forEach(x=>x.classList.remove('on'));b.classList.add('on');onPick(c);sfx.tap()};p.append(b)});if(extra)extra(p);onPick(COLORS[0]);return p};

/* intro */
B.intro=(st,idx,d)=>{
  st.classList.add('introslide');st.classList.add('th-'+(CR.lessons[S.L].theme||'fest'));
  st.append(el('div','hero',`<h1>${d.h}</h1><p>${d.p}</p>`));
  const g=el('div','vocab');
  d.cards.forEach(k=>{const w=typeof k==='string'?k:k[1],key=typeof k==='string'?k:k[0];const b=el('button','vcard',`${pic(key)}<span>${w}</span>`);b.onclick=()=>{say(w);sfx.tap();b.classList.remove('bounce');void b.offsetWidth;b.classList.add('bounce')};g.append(b)});
  st.append(g);
};
/* flashcards */
B.flash=(st,idx,d)=>{
  prompt(st,'Flashcards'+(d.lvl?`<span class="lvl">${d.lvl}</span>`:''),d.prompt);
  let i=0;const seen=new Set();
  const fc=el('div','fc'),card=el('div','fcard');fc.append(card);
  const nav=el('div','fcnav');const p=el('button','tool','←'),n=el('button','tool','→'),sp=el('button','tool',ISVG('speaker')+' Listen'),cnt=el('span','hintline','');nav.append(p,sp,n,cnt);
  const show=()=>{const c=d.cards[i];card.classList.remove('flip');card.innerHTML=`<div class="front">${pic(c.k)}<span class="hintline">Tap the card</span></div><div class="back"><div class="w">${c.w}</div><div class="ex">${c.ex||''}</div></div>`;cnt.textContent=(i+1)+' / '+d.cards.length;seen.add(i);if(seen.size===d.cards.length)complete(idx)};
  card.onclick=()=>{card.classList.toggle('flip');if(card.classList.contains('flip'))say(d.cards[i].w);sfx.tap()};
  sp.onclick=()=>say(d.cards[i].w+(d.cards[i].ex?'. '+d.cards[i].ex:''));
  p.onclick=()=>{i=(i+d.cards.length-1)%d.cards.length;show()};n.onclick=()=>{i=(i+1)%d.cards.length;show()};
  st.append(fc,nav);show();
};
/* drag to word */
B.dragmatch=(st,idx,d)=>{
  prompt(st,'Drag and drop',d.prompt);
  const tg=el('div','targets');tg.dataset.z='';
  d.items.forEach(([k,w])=>{const z=el('div','drop',`<span>${w}</span>`);z.dataset.zone=1;z.dataset.w=w;tg.append(z)});
  const tray=el('div','row tray');let done=0;const ok=fb('');
  shuffle(d.items).forEach(([k,w])=>{const c=el('div','chip',pic(k));c.dataset.w=w;tray.append(c);
    CR.makeDrag(c,st,(ch,z)=>!z.classList.contains('full')&&z.dataset.w===ch.dataset.w,(ch,z)=>{z.prepend(ch);ch.dataset.locked=1;ch.style.transform='';z.classList.add('full');if(++done===d.items.length){ok.textContent='All matched!';complete(idx)}})});
  st.append(tg,tray,ok);
};
/* sort into 2 buckets */
B.sort=(st,idx,d)=>{
  prompt(st,'Sort it'+(d.lvl?`<span class="lvl">${d.lvl}</span>`:''),d.prompt);
  const tg=el('div','targets');d.cats.forEach(c=>{const z=el('div','drop bucket',`<div class="bl">${c}</div><div class="stack"></div>`);z.dataset.zone=1;z.dataset.cat=c;tg.append(z)});
  const tray=el('div','row tray');let done=0;const ok=fb('');
  shuffle(d.items).forEach(([k,cat,w])=>{const c=el('div','chip',pic(k)+(w?`<span style="font-size:14px">${w}</span>`:''));c.dataset.cat=cat;c.dataset.w=w||k;tray.append(c);
    CR.makeDrag(c,st,(ch,z)=>z.dataset.cat===ch.dataset.cat,(ch,z)=>{$('.stack',z).append(ch);ch.dataset.locked=1;ch.style.transform='';if(++done===d.items.length){ok.textContent='Sorted!';complete(idx)}})});
  st.append(tg,tray,ok);
};
/* match pairs */
B.pairs=(st,idx,d)=>{
  prompt(st,'Match the pairs',d.prompt);
  const m=el('div','match'),L=el('div','col'),R=el('div','col');
  shuffle(d.items).forEach(([k,w])=>{const b=el('button','mbtn',w);b.dataset.k=w;L.append(b)});
  shuffle(d.items).forEach(([k,w])=>{const b=el('button','mbtn',pic(k));b.dataset.k=w;R.append(b)});
  m.append(L,R);const ok=fb('');st.append(m,ok);
  let sel=null,n=0;const pc=['#2a9d4a','#1d9bf0','#ff9f1c','#7b2ff7','#ff6fb5'];
  m.addEventListener('click',e=>{const b=e.target.closest('.mbtn');if(!b||b.classList.contains('done'))return;
    if(b.parentNode===L)say(b.dataset.k);
    if(!sel||sel.parentNode===b.parentNode){if(sel)sel.classList.remove('sel');sel=b;b.classList.add('sel');sfx.tap();return}
    if(sel.dataset.k===b.dataset.k){const c=pc[n++];[sel,b].forEach(x=>{x.classList.remove('sel');x.classList.add('done');x.style.borderColor=c;x.style.background='color-mix(in srgb,'+c+' 18%,transparent)'});sel=null;sfx.good();if(n===d.items.length){ok.textContent='Perfect match!';complete(idx)}}
    else{sfx.bad();const a=sel;sel=null;[a,b].forEach(x=>{x.classList.remove('sel');shake(x)})}});
};
/* circle */
B.circle=(st,idx,d)=>{
  prompt(st,'Circle',d.prompt);
  const g=el('div','items');
  shuffle(d.items).forEach(([k,r])=>{const b=el('button','item',pic(k));b.dataset.r=r;b.onclick=()=>{b.classList.toggle('on');sfx.tap()};g.append(b)});
  const ok=fb(''),cta=el('button','cta','Check');
  cta.onclick=()=>{const bad=$$('.item',g).filter(b=>(b.dataset.r==='1')!==b.classList.contains('on'));
    if(!bad.length){ok.className='ok';ok.textContent=d.good;sfx.good();complete(idx)}else{ok.className='ok bad';ok.textContent='Almost! Look again.';sfx.bad();bad.forEach(shake)}};
  st.append(g,cta,ok);
};
/* multiple choice (one or more questions) */
B.mcq=(st,idx,d)=>{
  prompt(st,'Tick the answer'+(d.lvl?`<span class="lvl">${d.lvl}</span>`:''),d.prompt);
  const wrap=el('div','q');
  d.qs.forEach(q=>{const box=el('div','q',`<h3>${q.q}</h3>${q.k?pic(q.k,'qpic'):''}`);const ops=el('div','opts');
    shuffle(q.o.map((t,i)=>[t,i])).forEach(([t,i])=>{const b=el('button','opt',`<span class="box"></span><span>${t}</span>`);b.dataset.c=i===q.a?1:0;
      b.onclick=()=>{$$('.opt',ops).forEach(x=>{x.classList.remove('on','wrong');x.firstChild.textContent=''});b.classList.add('on');b.firstChild.textContent='✓';sfx.tap()};ops.append(b)});
    box.append(ops);wrap.append(box)});
  const ok=fb(''),cta=el('button','cta','Check');
  cta.onclick=()=>{let all=true;$$('.opts',wrap).forEach(ops=>{const on=$('.opt.on',ops);if(!on||on.dataset.c!=='1'){all=false;if(on){on.classList.add('wrong');shake(on)}}else on.classList.add('right')});
    if(all){ok.className='ok';ok.textContent='All correct!';sfx.good();complete(idx)}else{ok.className='ok bad';ok.textContent='Try again: pick one answer for each question.';sfx.bad()}};
  st.append(wrap,cta,ok);
};
/* true / false */
B.tf=(st,idx,d)=>{
  prompt(st,'True or false?'+(d.lvl?`<span class="lvl">${d.lvl}</span>`:''),d.prompt);
  const g=el('div','q');
  d.items.forEach(([t,a,k])=>{const r=el('div','tfrow',`${k?pic(k):''}<span class="s">${t}</span>`);const b=el('div','b');
    [['T','True',true],['F','False',false]].forEach(([l,n,v])=>{const x=el('button','tfb',n==='True'?'✓':'✗');x.setAttribute('aria-label',n);x.dataset.v=v?1:0;x.onclick=()=>{$$('.tfb',b).forEach(y=>y.classList.remove('on'));x.classList.add('on');r.dataset.a=v?1:0;sfx.tap()};b.append(x)});
    r.dataset.ok=a?1:0;r.append(b);g.append(r)});
  const ok=fb(''),cta=el('button','cta','Check');
  cta.onclick=()=>{let all=true;$$('.tfrow',g).forEach(r=>{r.classList.remove('right','wrongrow');if(r.dataset.a===r.dataset.ok)r.classList.add('right');else{all=false;if(r.dataset.a!==undefined)r.classList.add('wrongrow')}});
    if(all){ok.className='ok';ok.textContent='All correct!';sfx.good();complete(idx)}else{ok.className='ok bad';ok.textContent='Check the red ones and answer all of them.';sfx.bad()}};
  st.append(g,cta,ok);
};
/* colour an animal: tap to fill an area (flood fill on a royalty-free picture) */
B.colour=(st,idx,d)=>{
  prompt(st,'Colour',d.prompt);
  let cur=COLORS[0],name=d.animals[0],filled=0;
  const cb=el('div','colorbox');const cv=el('canvas');cb.append(cv);const g=cv.getContext('2d',{willReadFrequently:true});
  const load=()=>{filled=0;loadImg(`img/animals/${name}.png`,im=>{const s=Math.min(1.6,360/im.naturalWidth);cv.width=Math.round(im.naturalWidth*s);cv.height=Math.round(im.naturalHeight*s);g.clearRect(0,0,cv.width,cv.height);g.drawImage(im,0,0,cv.width,cv.height)})};
  const pal=pickPal(c=>cur=c);
  const ap=el('div','animalpick');d.animals.forEach(a=>{const b=el('button',a===name?'on':'',pic(a));b.onclick=()=>{name=a;$$('button',ap).forEach(x=>x.classList.toggle('on',x===b));load()};ap.append(b)});
  const ok=fb('');
  cv.addEventListener('click',e=>{const r=cv.getBoundingClientRect();const x=Math.floor((e.clientX-r.left)*cv.width/r.width),y=Math.floor((e.clientY-r.top)*cv.height/r.height);
    if(fill(x,y,cur)){sfx.good();if(++filled>=3){ok.textContent='Beautiful colours!';complete(idx)}}else{sfx.bad()}});
  function fill(sx,sy,hex){const w=cv.width,h=cv.height,im=g.getImageData(0,0,w,h),dt=im.data;const i0=(sy*w+sx)*4;const r0=dt[i0],g0=dt[i0+1],b0=dt[i0+2],a0=dt[i0+3];
    if(a0<40||(r0+g0+b0)/3<55)return false;const nr=parseInt(hex.slice(1,3),16),ng=parseInt(hex.slice(3,5),16),nb=parseInt(hex.slice(5,7),16);if(Math.abs(r0-nr)+Math.abs(g0-ng)+Math.abs(b0-nb)<20)return false;
    const tol=70,seen=new Uint8Array(w*h),stack=[sx,sy];const match=i=>dt[i+3]>40&&Math.abs(dt[i]-r0)+Math.abs(dt[i+1]-g0)+Math.abs(dt[i+2]-b0)<tol;
    while(stack.length){const y=stack.pop(),x=stack.pop();if(x<0||y<0||x>=w||y>=h)continue;const p=y*w+x;if(seen[p])continue;const i=p*4;if(!match(i))continue;seen[p]=1;
      const lum=(dt[i]+dt[i+1]+dt[i+2])/3/Math.max(1,(r0+g0+b0)/3);const f=Math.max(.75,Math.min(1.15,lum));dt[i]=Math.min(255,nr*f);dt[i+1]=Math.min(255,ng*f);dt[i+2]=Math.min(255,nb*f);stack.push(x+1,y,x-1,y,x,y+1,x,y-1)}
    for(let p=0;p<w*h;p++){if(seen[p])continue;const x=p%w,y=(p/w)|0;let near=false;if(x>0&&seen[p-1])near=true;else if(x<w-1&&seen[p+1])near=true;else if(y>0&&seen[p-w])near=true;else if(y<h-1&&seen[p+w])near=true;
      if(near&&dt[p*4+3]>40&&(dt[p*4]+dt[p*4+1]+dt[p*4+2])/3>=55){const i=p*4;dt[i]=(dt[i]+nr)/2;dt[i+1]=(dt[i+1]+ng)/2;dt[i+2]=(dt[i+2]+nb)/2}}
    g.putImageData(im,0,0);return true}
  st.append(pal,ap,cb,ok);load();
};
/* free draw */
B.draw=(st,idx,d)=>{
  prompt(st,'Draw',d.prompt);
  let col=COLORS[0],size=10,erase=false,strokes=0,drawing=false,last;
  const cw=el('div','canvaswrap'),cv=el('canvas'),hint=el('div','hint',d.hint||'Use your finger or the mouse');cw.append(cv,hint);const g=cv.getContext('2d');
  const fit=()=>{const r={width:cw.clientWidth,height:cw.clientHeight};if(!r.width)return;const dp=Math.min(devicePixelRatio||1,2);let tmp;if(cv.width){tmp=document.createElement('canvas');tmp.width=cv.width;tmp.height=cv.height;tmp.getContext('2d').drawImage(cv,0,0)}cv.width=Math.round(r.width*dp);cv.height=Math.round(r.height*dp);g.setTransform(dp,0,0,dp,0,0);g.lineCap=g.lineJoin='round';if(tmp)g.drawImage(tmp,0,0,r.width,r.height)};
  const pal=pickPal(c=>{col=c;erase=false;const e=$('#eraserBtn',st);e&&e.classList.remove('on')},p=>{
    [['S',5],['M',10],['L',20]].forEach(([t,s])=>{const b=el('button','tool'+(s===10?' on':''),t);b.dataset.s=s;b.onclick=()=>{size=s;$$('.tool[data-s]',p).forEach(x=>x.classList.toggle('on',x===b))};p.append(b)});
    const er=el('button','tool',ISVG('eraser'));er.id='eraserBtn';er.setAttribute('aria-label','Eraser');er.onclick=()=>{erase=!erase;er.classList.toggle('on',erase)};
    const cl=el('button','tool',ISVG('trash'));cl.setAttribute('aria-label','Clear');cl.onclick=()=>{g.clearRect(0,0,cv.width,cv.height);hint.style.display='';strokes=0};p.append(er,cl)});
  const pt=e=>{const r=cv.getBoundingClientRect();const k=window.CRSC||1;return{x:(e.clientX-r.left)/k,y:(e.clientY-r.top)/k}};
  cv.addEventListener('pointerdown',e=>{drawing=true;cv.setPointerCapture(e.pointerId);hint.style.display='none';last=pt(e);g.globalCompositeOperation=erase?'destination-out':'source-over';g.fillStyle=col;g.beginPath();g.arc(last.x,last.y,(erase?size*2.5:size)/2,0,7);g.fill();e.preventDefault()});
  cv.addEventListener('pointermove',e=>{if(!drawing)return;const p=pt(e);g.globalCompositeOperation=erase?'destination-out':'source-over';g.strokeStyle=col;g.lineWidth=erase?size*2.5:size;g.beginPath();g.moveTo(last.x,last.y);g.lineTo(p.x,p.y);g.stroke();last=p});
  const up=()=>{if(!drawing)return;drawing=false;strokes++;if(strokes>=3&&!erase)complete(idx)};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  st.append(pal,cw);const ro=new ResizeObserver(fit);ro.observe(cw);CR.onLeave(()=>ro.disconnect());
};
/* count */
B.count=(st,idx,d)=>{
  prompt(st,'Count',d.prompt);let round=0,right=0;const box=el('div','countbox'),nb=el('div','numbtns'),ok=fb('');
  const next=()=>{const n=2+rnd(6);box.innerHTML='';for(let k=0;k<n;k++)box.insertAdjacentHTML('beforeend',pic(d.k));nb.innerHTML='';for(let v=1;v<=8;v++){const b=el('button','numbtn',v);b.onclick=()=>{if(v===n){b.classList.add('good');say(String(n));sfx.good();right++;ok.textContent=right+' of '+d.rounds;if(++round>=d.rounds){ok.textContent='Great counting!';complete(idx)}else later(next,700)}else{shake(b);sfx.bad()}};nb.append(b)}};
  st.append(box,nb,ok);next();
};
/* balloon pop */
B.balloons=(st,idx,d)=>{
  /* Static, event-driven balloons: no timers, no spawning, so both screens always show the same balloons */
  const pr=el('div','prompt','<small>Game</small><span id="bq"></span>');const sky=el('div','sky static');const ok=fb('');st.append(pr,sky,ok);
  let round=0,target;const words=shuffle(d.words);
  const deal=()=>{target=words[round%words.length];$('#bq',pr).innerHTML=`Pop the word: <b>${target}</b>`;say(target);sky.innerHTML='';
    const opts=shuffle([target,...shuffle(d.words.filter(x=>x!==target)).slice(0,3)]);
    opts.forEach((t,k)=>{const b=el('button','balloon',`<img src="${(window.CRPHOTOS||{}).balloon||'img/e/1f388.svg'}" alt="" style="filter:hue-rotate(${k*85}deg)"><span>${t}</span>`);b.dataset.w=t;b.style.animationDelay=(k*0.4)+'s';
      b.onclick=()=>{if(b.classList.contains('pop'))return;if(b.dataset.w===target){b.classList.add('pop');sfx.pop();round++;ok.textContent=round+' of '+d.rounds;if(round>=d.rounds){ok.textContent='All popped!';complete(idx);later(()=>{sky.innerHTML='';pr.querySelector('#bq').textContent='Well done!'},350);return}later(deal,450)}else{shake(b);sfx.bad()}};
      sky.append(b)})};
  deal();
};
/* real photos (CC0/PD, ledger: img/photos/ASSETS.md) - keys override Twemoji everywhere */
window.CRPHOTOS={
  burn:'img/photos/burn.svg',
  inhale:'img/photos/inhale.svg',
  avoid:'img/photos/avoid.svg',
  roof:'img/photos/roof.svg',
  fall:'img/photos/fall.svg',
  cavein:'img/photos/cavein.svg',
  mine:'img/photos/mine.svg',
  miner:'img/photos/miner.svg',
  mouth:'img/photos/mouth.svg',
  bath:'img/photos/bath.svg',
  earth:'img/photos/earth.svg',
  drown:'img/photos/drown.svg',
  catch:'img/photos/catch.svg',
  thumb:'img/photos/thumb.svg',
  tooth:'img/photos/tooth.svg',
  three:'img/photos/three.svg',
  lifeguard:'img/photos/lifeguard.svg',
  weld:'img/photos/weld.svg',
  explode:'img/photos/explode.svg',
  repair:'img/photos/repair.svg',
  father:'img/photos/father.svg',
  weather:'img/photos/weather.svg',
  together:'img/photos/together.svg',
  fell:'img/photos/fell.svg',
  suspend:'img/photos/suspend.svg',
  die:'img/photos/die.svg',
  mother:'img/photos/mother.svg',
  brother:'img/photos/brother.svg',
  feather:'img/photos/feather.svg',
  pointing:'img/photos/pointing.svg',
  helmet:'img/photos/helmet.svg',
  firefighter:'img/photos/firefighter.svg',
  woods:'img/photos/woods.svg',
  apple:'img/photos/apple.jpg',
  banana:'img/photos/banana.jpg',
  bike:'img/photos/bike.jpg',
  burger:'img/photos/burger.jpg',
  carrot:'img/photos/carrot.jpg',
  frog:'img/photos/frog.jpg',
  icecream:'img/photos/icecream.jpg',
  movie:'img/photos/movie.jpg',
  orange:'img/photos/orange.jpg',
  pizza:'img/photos/pizza.jpg',
  strawberry:'img/photos/strawberry.jpg',
  whale:'img/photos/whale.jpg',
  balloon:'img/photos/balloon.svg',
  beach:'img/photos/beach.jpg',
  bird:'img/photos/bird.jpg',
  book:'img/photos/book.svg',
  brain:'img/photos/brain.jpg',
  bread:'img/photos/bread.jpg',
  bulb:'img/photos/bulb.jpg',
  cake:'img/photos/cake.jpg',
  calendar:'img/photos/calendar.svg',
  cam:'img/photos/cam.jpg',
  car:'img/photos/car.jpg',
  check:'img/photos/check.png',
  child:'img/photos/child.jpg',
  chocolate:'img/photos/chocolate.jpg',
  clap:'img/photos/clap.jpg',
  egg:'img/photos/egg.jpg',
  f1:'img/photos/tiredface.jpg',
  f5:'img/photos/admireface.jpg',
  festival:'img/photos/festival.jpg',
  fire:'img/photos/fire.jpg',
  football:'img/photos/football.jpg',
  globe:'img/photos/globe.svg',
  guitar:'img/photos/guitar.jpg',
  heart:'img/photos/heart.jpg',
  house:'img/photos/house.jpg',
  light:'img/photos/light.jpg',
  mic:'img/photos/mic.jpg',
  milk:'img/photos/milk.jpg',
  muscle:'img/photos/muscle.jpg',
  music:'img/photos/music.svg',
  party:'img/photos/party.svg',
  pin:'img/photos/pin.jpg',
  rain:'img/photos/rain.jpg',
  run:'img/photos/run.jpg',
  score:'img/photos/score.jpg',
  skyballoon:'img/photos/skyballoon.jpg',
  smile:'img/photos/smile.jpg',
  sparkle:'img/photos/sparkle.jpg',
  star:'img/photos/star.svg',
  sun:'img/photos/sun.jpg',
  tree:'img/photos/tree.jpg',
  wave:'img/photos/wave.svg',
  p1:'img/photos/p1.svg',
  p2:'img/photos/p2.svg',
  p3:'img/photos/p3.svg',
  p4:'img/photos/p4.svg',
  p5:'img/photos/p5.svg',
};

/* memory */
B.memory=(st,idx,d)=>{
  prompt(st,'Memory game',d.prompt);const g=el('div','mem'),ok=fb('');
  const tiles=shuffle([...d.keys,...d.keys]);let first=null,lock=false,got=0,moves=0;
  tiles.forEach(k=>{const t=el('button','tile',`<span class="q">?</span><img src="${CR.picSrc(k)}" alt="${k}">`);t.dataset.k=k;
    t.onclick=()=>{if(lock||t.classList.contains('up')||t.classList.contains('got'))return;t.classList.add('up');sfx.tap();
      if(!first){first=t;return}moves++;
      if(first.dataset.k===k){[first,t].forEach(x=>x.classList.add('got'));say(k);sfx.good();first=null;if(++got===d.keys.length){ok.textContent='All pairs found in '+moves+' moves!';complete(idx)}}
      else{lock=true;const a=first;first=null;later(()=>{a.classList.remove('up');t.classList.remove('up');lock=false;sfx.bad()},900)}};g.append(t)});
  st.append(g,ok);
};
/* unjumble the sentence */
B.unjumble=(st,idx,d)=>{
  prompt(st,'Build the sentence'+(d.lvl?`<span class="lvl">${d.lvl}</span>`:''),d.prompt);const wrap=el('div','q'),ok=fb('');let solved=0;
  d.items.forEach(s=>{const ans=el('div','ans'),bank=el('div','row');const ws=s.split(' ');
    shuffle(ws.map((w,i)=>[w,i])).forEach(([w,i])=>{const c=el('button','wchip',w);c.dataset.i=i;c.onclick=()=>{if(c.classList.contains('used'))return;c.classList.add('used');const a=el('button','wchip',w);a.dataset.i=i;a.onclick=()=>{a.remove();c.classList.remove('used')};ans.append(a);say(w);sfx.tap()};bank.append(c)});
    const chk=el('button','tool','Check');chk.onclick=()=>{const got=$$('.wchip',ans).map(x=>x.textContent).join(' ');if(got===s){if(!ans.dataset.ok){ans.dataset.ok=1;ans.style.borderColor='var(--good)';ans.style.borderStyle='solid';sfx.good();say(s);if(++solved===d.items.length){ok.textContent='All sentences built!';complete(idx)}}}else{shake(ans);sfx.bad()}};
    wrap.append(ans,bank,chk)});
  st.append(wrap,ok);
};
/* fill the gaps */
B.gap=(st,idx,d)=>{
  prompt(st,'Fill the gaps'+(d.lvl?`<span class="lvl">${d.lvl}</span>`:''),d.prompt);const g=el('div','gaps');const blanks=[];let sel=null;
  d.items.forEach(it=>{const line=el('div','gline');const parts=it.t.split('___');parts.forEach((p,i)=>{line.append(document.createTextNode(p));if(i<parts.length-1){const b=el('button','blank','');b.dataset.a=it.a;b.onclick=()=>{if(b.textContent){const c=$$('.wchip.used').find(x=>x.textContent===b.textContent);c&&c.classList.remove('used');b.textContent='';b.classList.remove('right','wrongb')}sel&&sel.classList.remove('sel');sel=b;b.classList.add('sel')};blanks.push(b);line.append(b)}});g.append(line)});
  const bank=el('div','row');shuffle(d.items.map(i=>i.a).concat(d.extra||[])).forEach(w=>{const c=el('button','wchip',w);c.onclick=()=>{if(c.classList.contains('used'))return;const b=sel&&!sel.textContent?sel:blanks.find(x=>!x.textContent);if(!b)return;b.textContent=w;b.classList.remove('sel','wrongb');c.classList.add('used');sel=null;say(w);sfx.tap()};bank.append(c)});
  const ok=fb(''),cta=el('button','cta','Check');
  cta.onclick=()=>{let all=true;blanks.forEach(b=>{b.classList.remove('right','wrongb');if(b.textContent===b.dataset.a)b.classList.add('right');else{all=false;b.classList.add('wrongb')}});if(all){ok.className='ok';ok.textContent='Perfect!';sfx.good();complete(idx)}else{ok.className='ok bad';ok.textContent='Red gaps need another word. Tap a red gap to change it.';sfx.bad()}};
  st.append(g,bank,cta,ok);
};
/* read and highlight */
B.reading=(st,idx,d)=>{
  prompt(st,'Reading'+(d.lvl?`<span class="lvl">${d.lvl}</span>`:''),d.prompt);const p=el('div','passage');
  d.text.split(/(\s+)/).forEach(tok=>{if(!tok.trim()){p.append(document.createTextNode(tok));return}const clean=tok.replace(/[^\w'-]/g,'').toLowerCase();const s=el('span','w',tok);s.dataset.c=clean;s.onclick=()=>{s.classList.toggle('hl');if(s.classList.contains('hl'))say(clean);sfx.tap()};p.append(s)});
  const ok=fb(''),cta=el('button','cta','Check highlights');
  cta.onclick=()=>{const hl=$$('.w.hl',p).map(x=>x.dataset.c);const ok1=d.targets.every(t=>hl.includes(t))&&hl.every(h=>d.targets.includes(h));
    if(ok1){ok.className='ok';ok.textContent='Yes! '+d.good;sfx.good();complete(idx)}else{ok.className='ok bad';ok.textContent=hl.length<d.targets.length?'Find more words ('+d.targets.length+' in total).':'Not quite. Tap a word again to remove the highlight.';sfx.bad()}};
  st.append(p,cta,ok);
};
/* find the mistake */
B.mistake=(st,idx,d)=>{
  prompt(st,'Find the mistake'+(d.lvl?`<span class="lvl">${d.lvl}</span>`:''),d.prompt);const g=el('div','mist'),ok=fb('');let n=0;
  d.items.forEach(([s,bad,fix])=>{const line=el('div','mline');s.split(' ').forEach((w,i)=>{const x=el('span','w',w);x.onclick=()=>{if(line.classList.contains('right'))return;if(i===bad){x.textContent=fix;x.classList.add('fixed');line.classList.add('right');sfx.good();say(s.split(' ').map((y,j)=>j===bad?fix:y).join(' '));if(++n===d.items.length){ok.textContent='Found them all!';complete(idx)}}else{x.classList.add('miss');shake(x);sfx.bad();later(()=>x.classList.remove('miss'),500)}};line.append(x,document.createTextNode(' '))});g.append(line)});
  st.append(g,ok);
};
/* opinion poll */
B.poll=(st,idx,d)=>{
  prompt(st,'Opinion poll'+(d.lvl?`<span class="lvl">${d.lvl}</span>`:''),d.prompt);const g=el('div','poll');const ok=fb('');let n=0;
  d.items.forEach(s=>{const r=el('div','',`<div class="pstate">${s}</div>`);const f=el('div','faces');['p1','p2','p3','p4','p5'].forEach((k,i)=>{const b=el('button','face',pic(k));b.setAttribute('aria-label',['Strongly disagree','Disagree','Not sure','Agree','Strongly agree'][i]);b.onclick=()=>{if(!r.dataset.a)n++;r.dataset.a=1;$$('.face',f).forEach(x=>x.classList.toggle('on',x===b));sfx.tap();if(n===d.items.length){ok.textContent='Thanks! Now explain one of your answers.';complete(idx)}};f.append(b)});r.append(f);g.append(r)});
  st.append(g,el('div','hintline','Strongly disagree ← → Strongly agree'),ok);
};
/* speaking cue card with timers and recording */
B.speaking=(st,idx,d)=>{
  prompt(st,'Speaking'+(d.lvl?`<span class="lvl">${d.lvl}</span>`:''),d.prompt);
  st.append(el('div','cue',`<h3>${d.topic}</h3>You should say:<ul>${d.points.map(p=>`<li>${p}</li>`).join('')}</ul>`));
  const tl=el('div','timerline'),bt=el('div','bigtime','1:00'),pre=el('button','tool','Start 1 min prep'),talk=el('button','tool','Start 2 min talk'),rec=el('button','tool',ISVG('rec')+' Record'),au=el('audio');au.controls=true;au.hidden=true;au.style.maxWidth='100%';
  let iv=null,t=0;const fmt=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
  const run=(sec,done)=>{clearInterval(iv);t=sec;bt.textContent=fmt(t);iv=setInterval(()=>{t--;bt.textContent=fmt(Math.max(0,t));if(t<=0){clearInterval(iv);sfx.alarm();done&&done()}},1000)};
  CR.onLeave(()=>clearInterval(iv));
  pre.onclick=()=>run(60);talk.onclick=()=>{run(120,()=>complete(idx));complete(idx)};
  let mr=null,chunks=[],recording=false;
  rec.onclick=async()=>{if(!recording){try{const s=await navigator.mediaDevices.getUserMedia({audio:true});mr=new MediaRecorder(s);chunks=[];mr.ondataavailable=e=>chunks.push(e.data);mr.onstop=()=>{au.src=URL.createObjectURL(new Blob(chunks,{type:mr.mimeType}));au.hidden=false;s.getTracks().forEach(x=>x.stop())};mr.start();recording=true;rec.classList.add('rec');rec.innerHTML=ISVG('stop')+' Stop'}catch(e){toast('Microphone is not available here')}}else{mr.stop();recording=false;rec.classList.remove('rec');rec.innerHTML=ISVG('rec')+' Record'}};
  tl.append(bt,pre,talk,rec);st.append(tl,au);
};
/* writing box */
B.write=(st,idx,d)=>{
  prompt(st,'Writing'+(d.lvl?`<span class="lvl">${d.lvl}</span>`:''),d.prompt);const ta=el('textarea','wr');ta.placeholder=d.ph||'Write here…';const wc=el('div','wc','0 / '+d.min+' words');
  ta.oninput=()=>{const n=(ta.value.trim().match(/\S+/g)||[]).length;wc.textContent=n+' / '+d.min+' words';if(n>=d.min){wc.style.color='var(--good)';complete(idx)}else wc.style.color=''};
  st.append(ta,wc);
};
/* dialogue with read-aloud */
B.dialogue=(st,idx,d)=>{
  prompt(st,'Dialogue'+(d.lvl?`<span class="lvl">${d.lvl}</span>`:''),d.prompt);const g=el('div','dlg');const played=new Set();let swap=false;
  const lines=d.lines.map((l,i)=>{const r=el('div','dline'+(i%2?' r':''),`<span class="pic av">${pic(l.who).replace(/^<span class="pic ">/,'').replace(/<\/span>$/,'')}</span>`);const b=el('button','bubble',`<small>${l.name}</small>${l.t}`);b.onclick=()=>{say(l.t);b.classList.add('played');played.add(i);if(played.size===d.lines.length)complete(idx)};r.append(b);g.append(r);return b});
  const sw=el('button','tool','Student reads: ' +d.lines[0].name);sw.onclick=()=>{swap=!swap;lines.forEach((b,i)=>b.classList.toggle('you',(i%2===0)===!swap));sw.textContent='Student reads: '+d.lines[swap?1:0].name;sfx.tap()};
  lines.forEach((b,i)=>b.classList.toggle('you',i%2===0));
  st.append(g,sw);
};
/* spin and answer */
B.wheelslide=(st,idx,d)=>{
  prompt(st,'Spin the wheel'+(d.lvl?`<span class="lvl">${d.lvl}</span>`:''),d.prompt);const host=el('div','');host.style.cssText='display:grid;gap:10px;justify-items:center';st.append(host);
  CR.wheel(host,{items:d.items.map(([t,i])=>({t,i})),fixed:true,onResult:it=>complete(idx)});
};
/* gameshow quiz with timer + points */
B.quiz=(st,idx,d)=>{
  /* Same on both screens: no countdown, flat 10 points per right answer */
  prompt(st,'Quiz game'+(d.lvl?`<span class="lvl">${d.lvl}</span>`:''),d.prompt);const sc=el('div','score','Points: 0'),qh=el('div','q'),ok=fb('');st.append(sc,qh,ok);
  let q=0,pts=0;
  const show=()=>{if(q>=d.qs.length){qh.innerHTML='';ok.className='ok';ok.textContent='Final score: '+pts+' points';if(pts>=d.qs.length*5)complete(idx);return}
    const it=d.qs[q];qh.innerHTML=`<h3>${it.q}</h3>`;const ops=el('div','opts grid');let done=false;
    shuffle(it.o.map((t,i)=>[t,i])).forEach(([t,i])=>{const b=el('button','opt',`<span>${t}</span>`);b.onclick=()=>{if(done)return;done=true;if(i===it.a){pts+=10;b.classList.add('right');sfx.good()}else{b.classList.add('wrong');sfx.bad()}sc.textContent='Points: '+pts;q++;later(show,900)};ops.append(b)});qh.append(ops)};
  show();
};

/* open whiteboard */
B.whiteboard=(st,idx,d)=>{prompt(st,'Whiteboard',d.prompt);const p=el('div','wbpaper ruled','Pen tools are open: write or draw here. Student can draw when the teacher allows it.');st.append(p);d.keepAnn=true;later(()=>complete(idx),30000)};
/* finish */
B.finish=(st,idx,d)=>{
  st.classList.add('finish');const cv=el('canvas');cv.id='confetti';
  const h=el('h1','',d.h||'Great job!'),bs=el('div','bigstars');for(let k=0;k<MAXSTAR;k++)bs.append(el('span',k<S.stars?'on':'',ISVG('star')));
  const p=el('p','',S.stars+' of '+MAXSTAR+' stars. '+(d.p||'See you next lesson!'));p.style.cssText='color:var(--mute);margin:0;font-size:18px';
  const again=el('button','cta','Play again');again.style.alignSelf='center';again.onclick=()=>CR.setLesson(S.L,0);
  const next=el('button','cta ghost','Try another lesson');next.style.alignSelf='center';next.onclick=()=>$('#lessonBtn').click();
  const rw=el('div','row');rw.style.justifyContent='center';rw.append(again,next);
  st.append(cv,h,bs,p,rw,el('div','credit','Pictures: Twemoji (CC-BY 4.0) and Kenney Animal Pack (CC0).'));
  requestAnimationFrame(()=>requestAnimationFrame(()=>confetti(cv)));
};

/* ================= lessons ================= */
const V=(k,w)=>({k,w});
CR.lessons=[
{theme:'jungle',title:'Animals & Colours',age:'Ages 4 to 6',level:'Pre-A1',icon:'parrot',tags:'Flashcards · drag · match · circle · count · colouring · drawing · balloon game',blurb:'First words, tapping, dragging and colouring. Big pictures, short tasks.',slides:[
 {t:'intro',title:'Today we learn',h:'Today you will learn',p:'Tap each card and read it out loud.',cards:[['parrot','Key words: parrot, panda, rabbit'],['sparkle','Colours: red, blue and more'],['star','Skills: say it, drag it, colour it!']],note:'Read the three goals together. Ask: "What animal do you like?"'},
 {t:'intro',title:'Welcome',h:'Welcome to Animals & Colours!',p:'Tap an animal to hear its name. Say it out loud!',cards:['parrot','panda','rabbit','monkey','penguin','giraffe'],note:'Greet the student by name. Tap each animal and let the student repeat. Ask: "Which one is your favourite?"'},
 {t:'flash',title:'Flashcards',prompt:'Tap the card to flip it.',cards:[{k:'elephant',w:'elephant',ex:'The elephant is big.'},{k:'hippo',w:'hippo',ex:'The hippo is in the water.'},{k:'parrot',w:'parrot',ex:'The parrot can talk.'},{k:'snake',w:'snake',ex:'The snake is long.'}],note:'Flip each card: say the word first, student repeats, then read the sentence together.'},
 {t:'dragmatch',title:'Drag to the word',prompt:'Drag each animal to its word.',items:[['parrot','parrot'],['panda','panda'],['rabbit','rabbit']],note:'Say the word, student drags. If wrong: "Try again!" with a smile. Ask: "What does a parrot say?"'},
 {t:'pairs',title:'Match the pairs',prompt:'Tap a word, then its picture.',items:[['monkey','monkey'],['penguin','penguin'],['giraffe','giraffe'],['hippo','hippo']],note:'Say each word together when a pair turns green.'},
 {t:'circle',title:'Circle red things',prompt:'Circle all the <span style="color:#e63946">red</span> things.',items:[['apple',1],['banana',0],['strawberry',1],['frog',0],['car',1],['whale',0]],good:'Yes! The apple, strawberry and car are red.',note:'Say: "Circle all the RED things." Then ask what colour the others are.'},
 {t:'count',title:'Count',prompt:'How many apples?',k:'apple',rounds:3,note:'Count out loud together, pointing with the laser pointer or the pen.'},
 {t:'colour',title:'Colour the animal',prompt:'Pick a colour, then tap a part of the animal.',animals:['parrot','rabbit','elephant','giraffe','hippo','penguin'],note:'Ask: "What colour do you want?" Name every colour the student chooses. Try the pen tool to add eyes or a sun.'},
 {t:'balloons',title:'Pop the word',words:['parrot','panda','rabbit','monkey'],rounds:4,note:'The word is spoken aloud. Student pops the matching balloon.'},
 {t:'draw',title:'Draw',prompt:'Draw your favourite animal!',note:'Give the student 1 minute. Then ask: "What is it? What colour is it?"'},
 {t:'finish',title:'Finish',h:'Great job!',note:'Celebrate! Use "Give star" for extra effort or good speaking.'}
]},
{theme:'food',title:'Food & Likes',age:'Ages 7 to 9',level:'A1',icon:'pizza',tags:'Memory · sorting · sentence builder · true/false · wheel · quiz game',blurb:'Food words, "I like…" sentences and games with points.',slides:[
 {t:'intro',title:'Today we learn',h:'Today you will learn',p:'Tap each card and read it out loud.',cards:[['pizza','Key words: pizza, apple, ice cream'],['pin',"Sentences: I like ... / I don't like ..."],['star','Games: memory, wheel, quiz']],note:'Read the three goals together. Ask: "What food do you like?"'},
 {t:'intro',title:'Welcome',h:'Welcome to Food & Likes!',p:'Tap a picture to hear the word.',cards:['pizza','apple','icecream','bread','carrot','milk'],note:'Ask: "What did you eat today?" Let the student answer with a food word.'},
 {t:'memory',title:'Memory',prompt:'Find the matching pairs. Say the word each time.',keys:['pizza','apple','burger','cake','carrot','bread'],note:'The student says the word when they find a pair.'},
 {t:'sort',title:'Sort: fruit or not',lvl:'A1',prompt:'Drag each food to the right box.',cats:['Fruit','Not fruit'],items:[['apple','Fruit','apple'],['banana','Fruit','banana'],['orange','Fruit','orange'],['pizza','Not fruit','pizza'],['bread','Not fruit','bread'],['burger','Not fruit','burger']],note:'Say each word. Ask: "Is it a fruit?"'},
 {t:'unjumble',title:'Build sentences',lvl:'A1',prompt:'Tap the words in the right order.',items:['I like pizza','She does not like carrots'],note:'Read each sentence aloud after the student builds it. Swap the food word and repeat.'},
 {t:'tf',title:'True or false',lvl:'A1',prompt:'Tap ✓ or ✗ for each sentence.',items:[['An apple is a fruit.',1,'apple'],['Pizza is a fruit.',0,'pizza'],['Milk is white.',1,'milk'],['Ice cream is hot.',0,'icecream']],note:'Ask the student to correct each false sentence aloud.'},
 {t:'wheelslide',title:'Spin and ask',lvl:'A1',prompt:'Spin the wheel. Ask: "Do you like …?"',items:[['pizza','pizza'],['carrot','carrot'],['cake','cake'],['burger','burger'],['milk','milk'],['bread','bread']],note:'Student asks you "Do you like …?", then you ask them. Answer: "Yes, I do." or "No, I don\'t."'},
 {t:'quiz',title:'Quiz game',lvl:'A1',prompt:'Fast answers get more points!',qs:[{q:'Which one is a fruit?',o:['Apple','Pizza','Bread','Burger'],a:0},{q:'What colour is milk?',o:['Red','White','Green','Blue'],a:1},{q:'"I ___ ice cream."',o:['like','likes','liking','liked'],a:0},{q:'Which one is a vegetable?',o:['Cake','Apple','Carrot','Milk'],a:2}],note:'Let the student answer alone first. Add bonus points on the scoreboard tool if you like.'},
 {t:'finish',title:'Finish',h:'Delicious work!',note:'Spin the wheel for a reward before you say goodbye.'}
]},
{theme:'sky',title:'Weekend Plans',age:'Ages 11 to 14',level:'A2 to B1',icon:'monkey',tags:'Dialogue · gap fill · reading highlight · find the mistake · opinion poll · whiteboard',blurb:'Talking about plans with "going to". Grammar, reading and opinions.',slides:[
 {t:'intro',title:'Today we learn',h:'Today you will learn',p:'Tap each card and read it out loud.',cards:[['football','Key words: play football, watch a film, go to the beach'],['brain','Grammar: going to'],['mic','Skills: read, talk, give your opinion']],note:'Read the three goals together. Ask: "What are you going to do this weekend?"'},
 {t:'intro',title:'Welcome',h:'Welcome to Weekend Plans!',p:'What do you usually do at the weekend? Tap a picture, then talk.',cards:[['football','play football'],['movie','watch a film'],['beach','go to the beach'],['book','read a book'],['bike','ride a bike'],['guitar','play guitar']],note:'Warm-up: ask "What are you going to do this weekend?" Use the wheel for random questions.'},
 {t:'dialogue',title:'Dialogue',lvl:'A2',prompt:'Tap each line to listen. Then read it with your teacher.',lines:[{who:'panda',name:'Mia',t:'What are you going to do on Saturday?'},{who:'monkey',name:'Sam',t:'I am going to play football with my friends.'},{who:'panda',name:'Mia',t:'That sounds fun! Is it going to rain?'},{who:'monkey',name:'Sam',t:'No, it is going to be sunny. Do you want to come?'}],note:'Read once as a model, then swap roles with the button. Ask follow-up questions about their own weekend.'},
 {t:'gap',title:'Fill the gaps',lvl:'A2',prompt:'Tap a gap, then tap a word.',items:[{t:'I am ___ to visit my grandmother.',a:'going'},{t:'She ___ going to study tonight.',a:'is'},{t:'We ___ going to watch a film.',a:'are'},{t:'They are going ___ swim in the sea.',a:'to'}],extra:['do','at'],note:'Explain: be + going to + verb. Ask for one example about tomorrow.'},
 {t:'reading',title:'Reading',lvl:'B1',prompt:'Read the text. Tap and highlight all the <b>free-time activities</b>.',text:'Last weekend Lina went hiking with her cousins. In the evening they cooked pasta and played chess. On Sunday she went swimming and then watched a film at home.',targets:['hiking','cooked','played','swimming','watched'],good:'These are all activities from the text.',note:'Tap a word to hear it. Ask: "Which one would you like to try?" Use the pen to underline the verbs.'},
 {t:'mistake',title:'Find the mistake',lvl:'B1',prompt:'Tap the wrong word in each sentence.',items:[['She go to school every day.',1,'goes'],['They is going to the cinema.',1,'are'],['I am going to meet my friend yesterday.',5,'tomorrow']],note:'Student taps the mistake and says the correct sentence aloud.'},
 {t:'poll',title:'Opinion poll',lvl:'B1',prompt:'How much do you agree?',items:['Weekends are for relaxing, not for homework.','It is better to go out than to stay at home.','Everyone should do some sport every week.'],note:'Pick one answer and ask "Why?". Encourage "I think… because…".'},
 {t:'whiteboard',title:'Whiteboard',prompt:'Plan your perfect weekend. Draw or write it.',note:'Student draws or writes 3 activities. The pen and sticker tools are open.'},
 {t:'finish',title:'Finish',h:'Nice work!',note:'Give a star for the best sentence.'}
]},
{theme:'pro',title:'IELTS Speaking & Reading',age:'Adults and exam prep',level:'B2',icon:'giraffe',tags:'Cue card + timers + recording · highlight · gap fill · writing · opinions',blurb:'Exam-style speaking card with prep timer, keyword reading, writing.',slides:[
 {t:'intro',title:'The plan',h:'Today you will practice',p:'Three parts. Tap each card and read it.',cards:[['mic','Speaking: Part 2 long turn'],['book','Reading: find key words fast'],['pin','Writing: a short clear answer']],note:'Explain the plan, then start with the speaking card.'},
 {t:'intro',title:'Welcome',h:'Welcome to IELTS Practice!',p:'Speaking Part 2, key-word reading, grammar and short writing.',cards:[['book','Reading'],['mic','Speaking'],['pin','Writing'],['bulb','Vocabulary']],note:'Explain the plan: speaking card, reading skills, grammar gaps, short writing.'},
 {t:'speaking',title:'Speaking Part 2',lvl:'B2',prompt:'Use the 1 minute to prepare, then speak for up to 2 minutes.',topic:'Describe a place you would like to visit.',points:['where it is','how you know about it','what you would do there','and why you want to go'],note:'Start the 1 minute prep. Student may note keywords with the pen. Then 2 minute talk. Record it to play back and discuss.'},
 {t:'reading',title:'Key words',lvl:'B2',prompt:'Highlight the 4 <b>key words</b> that carry the main idea.',text:'Urban gardens are becoming increasingly popular in large cities. Residents use rooftops and empty plots to grow vegetables, which reduces food costs and strengthens community bonds.',targets:['gardens','rooftops','vegetables','community'],good:'Key nouns found.',note:'Key words are usually nouns and verbs that carry meaning. Ask the student to say the main idea in one sentence.'},
 {t:'mcq',title:'Comprehension',lvl:'B2',prompt:'Read again. Choose the best answer.',qs:[{q:'What is the main benefit mentioned?',o:['Lower food costs and stronger community','Less traffic','Faster internet','More tourism'],a:0},{q:'Where do residents grow food?',o:['In schools','On rooftops and empty plots','Only in villages','In factories'],a:1}],note:'Ask the student to find the sentence that proves each answer.'},
 {t:'gap',title:'Academic words',lvl:'B2',prompt:'Complete each sentence with the best word.',items:[{t:'The new law will ___ pollution in cities.',a:'reduce'},{t:'There has been a sharp ___ in house prices.',a:'increase'},{t:'Governments should ___ in public transport.',a:'invest'}],extra:['avoid','decrease'],note:'Ask for a synonym of each word.'},
 {t:'poll',title:'Discussion',lvl:'B2',prompt:'How far do you agree?',items:['Cities should ban cars from the centre.','Working from home is better for everyone.'],note:'Use the answers for an opinion paragraph. Ask for reasons and examples.'},
 {t:'write',title:'Short writing',lvl:'B2',prompt:'In your opinion, how can big cities become greener? Write at least 25 words.',min:25,ph:'Write your answer here…',note:'Check structure: opinion, reason, example. Use the pen tool on screen share to mark corrections.'},
 {t:'finish',title:'Finish',h:'Well done!',note:'Review three new words and set homework.'}
]},
{theme:'fest',title:'My Culture: We Celebrate!',age:'Ages 9 to 11',level:'A2',icon:'party',tags:'Festivals · phonics -ire · celebrate, decorate, gather · don\'t / doesn\'t',blurb:'English for Young Learners · Level 4 · Unit 6 · Lesson 1. Festivals around the world, -ire words and negative contractions.',slides:[
 {t:'intro',title:'Today we learn',h:'Today you will learn',p:'Tap each card and read it out loud.',cards:[['fire','Key words: fire, tired, admire'],['clap','Verbs: to celebrate, to decorate, to gather'],['brain',"Grammar: don't and doesn't"]],note:'Read the three goals together. Ask: "Can you say one festival word you already know?"'},
 {t:'intro',title:'Welcome',h:'Welcome to Unit 6, Lesson 1!',p:'My Culture - festivals and celebrations around the world. Tap a picture to hear it!',cards:['party','balloon','fire','festival'],note:'Greet the student by name. Say: welcome to Unit 6, Lesson 1 - we talk about festivals! Tap each picture, student repeats.'},
 {t:'wheelslide',title:'Warm up: spin and talk',lvl:'A2',prompt:'Spin the wheel. Say the word, then answer: Do you like it? Why?',items:[['a birthday party','party'],['balloons','balloon'],['a fire show','fire'],['festival music','music'],['a festival cake','cake'],['festivals around the world','globe']],note:'Warm-up. Student spins and talks. Model: "I like balloons because they are colourful." Ask: "What festivals do you celebrate at home?"'},
 {t:'flash',title:'Key words',prompt:'Tap the card to flip it. Listen and repeat.',cards:[{k:'fire',w:'fire',ex:'There is a big fire show at the festival.'},{k:'f1',w:'tired',ex:'The boy is tired after the long parade.'},{k:'f5',w:'admire',ex:'We admire the bright lights in the sky.'}],note:'Flip each card: you say the word first, student repeats, then read the sentence together. Ask: "Which word means you look at something beautiful?"'},
 {t:'dragmatch',title:'Check: drag to the word',prompt:'Drag each picture to its word.',items:[['fire','fire'],['f1','tired'],['f5','admire']],note:'Student drags alone. If wrong: "Try again!" Then say all three words together one more time.'},
 {t:'flash',title:'Phonics: -ire',prompt:'These words end in -ire. Tap, listen and repeat.',cards:[{k:'fire',w:'fire',ex:'f + ire. The letters i-r-e say /aɪə/.'},{k:'f1',w:'tired',ex:'t + ired. tired has -ire inside!'},{k:'f5',w:'admire',ex:'ad + mire. admire has -ire inside!'}],note:'Clap the parts: f-ire, t-ired, ad-mire. Student claps and says each word. Ask: "What three letters can you hear at the end?"'},
 {t:'sort',title:'Check: -ire or not?',lvl:'A2',prompt:'Drag each word to the right box.',cats:['has -ire','no -ire'],items:[['fire','has -ire','fire'],['f1','has -ire','tired'],['f5','has -ire','admire'],['cake','no -ire','cake'],['tree','no -ire','tree'],['sun','no -ire','sun']],note:'Say each word out loud before the student drags. Ask: "How do you know? Say the end of the word."'},
 {t:'dialogue',title:'Grammar: don\'t and doesn\'t',lvl:'A2',prompt:'Tap each line to listen. Then read it with your teacher.',lines:[{who:'panda',name:'Mia',t:'Do you like the lantern festival, Sam?'},{who:'monkey',name:'Sam',t:"I like the lights, but I don't like the loud drums."},{who:'panda',name:'Mia',t:'My little brother loves it. He admires the lanterns all evening!'},{who:'monkey',name:'Sam',t:"My sister doesn't go at night. She is always too tired."}],note:'Model the dialogue once, then swap roles. Point at don\'t (I, you, we, they) and doesn\'t (he, she, it).'},
 {t:'gap',title:'Check: fill the gaps',lvl:'A2',prompt:'Tap a gap, then tap don\'t or doesn\'t.',items:[{t:"She ___ like loud music.",a:"doesn't"},{t:"They ___ celebrate in summer.",a:"don't"},{t:"He ___ admire the fireworks.",a:"doesn't"},{t:"I ___ feel tired today.",a:"don't"}],extra:['is','are'],note:'Ask WHY each time: "Because she is one person - doesn\'t!" Student says the full sentence after each answer.'},
 {t:'unjumble',title:'Build the sentences',lvl:'A2',prompt:'Tap the words in the right order.',items:["We don't celebrate in winter","He doesn't like big fires"],note:'Student builds, then reads the sentence aloud. Ask them to make one true sentence about their family with don\'t or doesn\'t.'},
 {t:'balloons',title:'Game: pop the word',words:['fire','tired','admire','celebrate'],rounds:4,note:'Reward game. The word is spoken aloud - student pops the matching balloon. Celebrate every pop!'},
 {t:'quiz',title:'Review quiz',lvl:'A2',prompt:'Fast answers get more points!',qs:[{q:'Which word has -ire inside?',o:['cake','tired','tree','sun'],a:1},{q:'"She ___ like loud drums."',o:["don't","doesn't","isn't","not"],a:1},{q:'Which word means "to look at something beautiful"?',o:['tired','fire','admire','decorate'],a:2},{q:'Which word means "to make a place pretty for a party"?',o:['gather','celebrate','admire','decorate'],a:3}],note:'Let the student answer alone first. Talk about any wrong answer before you move on.'},
 {t:'poll',title:'Free talk',lvl:'A2',prompt:'How much do you agree? Say why!',items:['Big festivals are more fun than small ones.','Fire shows are the best part of a festival.','Every country should have a light festival.'],note:'Free talk. Push for full sentences: "I agree because...". Use don\'t / doesn\'t in the answers if you can!'},
 {t:'finish',title:'Finish',h:'Great job today!',note:'Say goodbye. Give stars for good work. Homework: draw or write about one festival your family celebrates - use celebrate, decorate, gather and one sentence with don\'t or doesn\'t.'}
]},
{theme:'fest',title:'My Culture: Party Time!',age:'Ages 9 to 11',level:'A2',icon:'balloon',tags:'Parties · phonics -ier · invite, give, receive · isn\'t / aren\'t',blurb:'English for Young Learners · Level 4 · Unit 6 · Lesson 2. Parties and invitations, -ier words and isn\'t / aren\'t.',slides:[
 {t:'intro',title:'Today we learn',h:'Today you will learn',p:'Tap each card and read it out loud.',cards:[['smile','Key words: easier, happier, funnier'],['pin','Verbs: to invite, to give, to receive'],['brain',"Grammar: isn't and aren't"]],note:'Read the three goals together. Quick review: ask for the -ire words from Lesson 1 (fire, tired, admire).'},
 {t:'intro',title:'Welcome',h:'Welcome to Unit 6, Lesson 2!',p:'Parties and invitations around the world. Tap a picture to hear it!',cards:['calendar','balloon','cake','heart'],note:'Greet the student. Say: today is Unit 6, Lesson 2 - we talk about parties! Tap each picture, student repeats: calendar, balloon, cake, heart.'},
 {t:'wheelslide',title:'Warm up: spin and talk',lvl:'A2',prompt:'Spin the wheel. Say the word. Do you have it at your parties?',items:[['a cake','cake'],['balloons','balloon'],['music','music'],['a party date','calendar'],['sparklers','sparkle'],['party games','party']],note:'Warm-up. Student spins and talks. Model: "We always have music at our parties." Ask: "When is your next party? Who do you invite?"'},
 {t:'flash',title:'Key words',prompt:'Tap the card to flip it. Listen and repeat.',cards:[{k:'bulb',w:'easier',ex:'The party quiz is easier than the school test.'},{k:'smile',w:'happier',ex:'She is happier when her friends come.'},{k:'clap',w:'funnier',ex:'The clown is funnier than the film.'}],note:'Flip each card: you say the word first, student repeats, then read the sentence together. Ask: "Which word is the opposite of harder?"'},
 {t:'dragmatch',title:'Check: drag to the word',prompt:'Drag each picture to its word.',items:[['bulb','easier'],['smile','happier'],['clap','funnier']],note:'Student drags alone. If wrong: "Try again!" Then say all three words together one more time.'},
 {t:'flash',title:'Phonics: -ier',prompt:'These words end in -ier. Tap, listen and repeat.',cards:[{k:'bulb',w:'easier',ex:'easy -> easier. The y changes to i, then add -er!'},{k:'smile',w:'happier',ex:'happy -> happier. The y changes to i, then add -er!'},{k:'clap',w:'funnier',ex:'funny -> funnier. The y changes to i, then add -er!'}],note:'Show the trick: happy has y, happier has i-e-r. Student says all three pairs: easy/easier, happy/happier, funny/funnier.'},
 {t:'sort',title:'Check: -ier or not?',lvl:'A2',prompt:'Drag each word to the right box.',cats:['has -ier','no -ier'],items:[['bulb','has -ier','easier'],['smile','has -ier','happier'],['clap','has -ier','funnier'],['run','no -ier','faster'],['muscle','no -ier','bigger'],['rain','no -ier','colder']],note:'Say each word out loud before the student drags. Ask: "Does the short word end in y? Then it changes to -ier!"'},
 {t:'dialogue',title:'Grammar: isn\'t and aren\'t',lvl:'A2',prompt:'Tap each line to listen. Then read it with your teacher.',lines:[{who:'panda',name:'Mia',t:'Are you ready for the street party, Sam?'},{who:'monkey',name:'Sam',t:"Almost! The cake isn't ready, and the balloons aren't here yet."},{who:'panda',name:'Mia',t:"Don't worry. The party isn't at three o'clock, it's at four!"},{who:'monkey',name:'Sam',t:"Great! Oh - the guests aren't late, but my little brother isn't awake!"}],note:'Model the dialogue once, then swap roles. Point at isn\'t (one thing or person) and aren\'t (two or more, or we/you/they).'},
 {t:'gap',title:'Check: fill the gaps',lvl:'A2',prompt:'Tap a gap, then tap isn\'t or aren\'t.',items:[{t:"The balloons ___ red. They are blue!",a:"aren't"},{t:"The cake ___ ready yet.",a:"isn't"},{t:"We ___ late for the party.",a:"aren't"},{t:"My friend ___ tired after the games.",a:"isn't"}],extra:["don't","doesn't"],note:'Ask WHY each time: "Balloons are many - aren\'t! The cake is one - isn\'t!" Student says the full sentence after each answer.'},
 {t:'unjumble',title:'Build the sentences',lvl:'A2',prompt:'Tap the words in the right order.',items:["The party isn't finished","The children aren't tired"],note:'Student builds, then reads the sentence aloud. Ask them to make one true sentence about their home with isn\'t or aren\'t.'},
 {t:'balloons',title:'Game: pop the word',words:['easier','happier','funnier','invite'],rounds:4,note:'Reward game. The word is spoken aloud - student pops the matching balloon. Celebrate every pop!'},
 {t:'quiz',title:'Review quiz',lvl:'A2',prompt:'Fast answers get more points!',qs:[{q:'Which word has -ier inside?',o:['faster','happier','bigger','colder'],a:1},{q:'"The drums ___ loud today."',o:["isn't","aren't","don't","not"],a:1},{q:'Which word means "to get something from someone"?',o:['give','invite','receive','gather'],a:2},{q:'Which word means "to ask someone to come"?',o:['receive','invite','celebrate','give'],a:1}],note:'Let the student answer alone first. Talk about any wrong answer before you move on.'},
 {t:'poll',title:'Free talk',lvl:'A2',prompt:'How much do you agree? Say why!',items:['Surprise parties are the best parties.','It is better to give than to receive.','A party isn\'t fun without music.'],note:'Free talk. Push for full sentences: "I agree because...". Listen for isn\'t / aren\'t in the answers and praise them!'},
 {t:'finish',title:'Finish',h:'Wonderful work!',note:'Say goodbye. Give stars for good work. Homework: write three sentences about your last party - one with isn\'t, one with aren\'t, and one with happier or funnier.'}
]},
{theme:'fest',title:'My Culture: Songs and Clothes',age:'Ages 9 to 11',level:'A2',icon:'guitar',tags:'Festival fun · -ire and -ier review · wear, sing, clap · contraction review',blurb:'English for Young Learners · Level 4 · Unit 6 · Lesson 3. Festival clothes and music, -ire and -ier review, all four contractions.',slides:[
 {t:'intro',title:'Today we learn',h:'Today you will learn',p:'Tap each card and read it out loud.',cards:[['fire','Review: -ire and -ier words'],['music','Verbs: to wear, to sing, to clap'],['brain',"Grammar: don't, doesn't, isn't, aren't"]],note:'Read the three goals together. Quick quiz: say two -ire words and two -ier words from Lessons 1 and 2.'},
 {t:'intro',title:'Welcome',h:'Welcome to Unit 6, Lesson 3!',p:'Songs, clothes and festival fun. Tap a picture to hear it!',cards:['guitar','music','clap','sparkle'],note:'Greet the student. Say: today is Unit 6, Lesson 3 - we review and have fun with festival songs and clothes! Tap each picture, student repeats.'},
 {t:'wheelslide',title:'Warm up: spin and talk',lvl:'A2',prompt:'Spin the wheel. Say the word. What do you do with it at a festival?',items:[['a guitar','guitar'],['loud music','music'],['sparkly clothes','sparkle'],['clapping','clap'],['dancing','party'],['balloon hats','balloon']],note:'Warm-up. Student spins and talks. Model: "At festivals I clap with the music." Ask: "What do you wear at a festival? What do you do?"'},
 {t:'flash',title:'Verbs',prompt:'Tap the card to flip it. Listen and repeat.',cards:[{k:'child',w:'to wear',ex:'We wear red shirts at the festival.'},{k:'music',w:'to sing',ex:'They sing happy songs together.'},{k:'clap',w:'to clap',ex:'We clap with the music.'}],note:'Flip each card: you say the word first, student repeats, then read the sentence together. Do the actions: wear (point to clothes), sing, clap!'},
 {t:'dragmatch',title:'Check: drag to the word',prompt:'Drag each picture to its word.',items:[['child','to wear'],['music','to sing'],['clap','to clap']],note:'Student drags alone. If wrong: "Try again!" Say all three verbs together with the actions.'},
 {t:'flash',title:'Phonics review: -ire and -ier',prompt:'Which family is it? Tap, listen, then say -ire or -ier!',cards:[{k:'fire',w:'fire',ex:'-ire family'},{k:'smile',w:'happier',ex:'-ier family'},{k:'f1',w:'tired',ex:'-ire family'},{k:'bulb',w:'easier',ex:'-ier family'},{k:'f5',w:'admire',ex:'-ire family'},{k:'clap',w:'funnier',ex:'-ier family'}],note:'Before you flip, ask the student: "Which family - ire or ier?" Then flip and check together. Six words, three from each family.'},
 {t:'sort',title:'Check: -ire or -ier?',lvl:'A2',prompt:'Drag each word to its family.',cats:['-ire','-ier'],items:[['fire','-ire','fire'],['f1','-ire','tired'],['f5','-ire','admire'],['bulb','-ier','easier'],['smile','-ier','happier'],['clap','-ier','funnier']],note:'All six key words from Lessons 1 and 2. Student says each word, then drags. Any mistakes: clap the word parts again together.'},
 {t:'dialogue',title:'Grammar: all four contractions',lvl:'A2',prompt:'Tap each line to listen. Then read it with your teacher.',lines:[{who:'panda',name:'Mia',t:'The music festival starts at five. Are you coming?'},{who:'monkey',name:'Sam',t:"Yes! My sister doesn't like loud bands, so she isn't coming."},{who:'panda',name:'Mia',t:"That's sad. The food trucks aren't expensive, and the singers are great!"},{who:'monkey',name:'Sam',t:"I don't mind the noise. We aren't tired, we're excited!"}],note:'Model the dialogue once, then swap roles. Find all four contractions together: doesn\'t, isn\'t, aren\'t, don\'t. Ask: which one is for he/she? Which for many people?'},
 {t:'gap',title:'Check: fill the gaps',lvl:'A2',prompt:'Tap a gap, then tap the right word.',items:[{t:"He ___ like slow songs.",a:"doesn't"},{t:"They ___ ready for the show.",a:"aren't"},{t:"I ___ know the words of this song.",a:"don't"},{t:"The stage ___ very big.",a:"isn't"}],extra:['am','not'],note:'Four sentences, four different contractions. Ask WHY each time. Student says the full sentence after each answer.'},
 {t:'unjumble',title:'Build the sentences',lvl:'A2',prompt:'Tap the words in the right order.',items:["She doesn't sing at festivals","We aren't tired after the parade"],note:'Student builds, then reads the sentence aloud. Ask for one true sentence about their family with any contraction.'},
 {t:'balloons',title:'Game: pop the word',words:['wear','sing','clap','admire'],rounds:4,note:'Reward game. The word is spoken aloud - student pops the matching balloon. Celebrate every pop!'},
 {t:'quiz',title:'Review quiz',lvl:'A2',prompt:'Fast answers get more points!',qs:[{q:'Which word is in the -ire family?',o:['easier','admire','happier','funnier'],a:1},{q:'Which word is in the -ier family?',o:['fire','tired','funnier','admire'],a:2},{q:'"The lights ___ bright tonight."',o:["isn't","aren't","don't","doesn't"],a:1},{q:'Which word means "to put on clothes"?',o:['sing','clap','wear','gather'],a:2}],note:'Let the student answer alone first. This quiz mixes Lessons 1, 2 and 3 - praise good memory!'},
 {t:'poll',title:'Free talk',lvl:'A2',prompt:'How much do you agree? Say why!',items:['Singing is easier than dancing.','Everyone looks happier at festivals.',"You don't need money to have fun with friends."],note:'Free talk. Push for full sentences: "I agree because...". Listen for the four contractions and praise them!'},
 {t:'finish',title:'Finish',h:'You are a star!',note:'Say goodbye. Give stars for good work. Homework: write four sentences about a festival - one with don\'t, one with doesn\'t, one with isn\'t, one with aren\'t.'}
]},
{theme:'fest',title:'My Culture: Getting Ready',age:'Ages 9 to 11',level:'A2',icon:'sparkle',tags:'Festival prep · phonics -ore · prepare, light, share · wasn\'t / weren\'t',blurb:'English for Young Learners · Level 4 · Unit 6 · Lesson 4. Getting ready for a festival, -ore words and wasn\'t / weren\'t.',slides:[
 {t:'intro',title:'Today we learn',h:'Today you will learn',p:'Tap each card and read it out loud.',cards:[['globe','Key words: more, before, explore'],['check','Verbs: to prepare, to light, to share'],['brain',"Grammar: wasn't and weren't"]],note:'Read the three goals together. Quick review: ask for the four contractions from Lesson 3.'},
 {t:'intro',title:'Welcome',h:'Welcome to Unit 6, Lesson 4!',p:'Getting ready for a festival. Tap a picture to hear it!',cards:['sparkle','cake','fire','heart'],note:'Greet the student. Say: today is Unit 6, Lesson 4 - we get ready for a festival! Tap each picture, student repeats: sparkles, cake, fire, heart.'},
 {t:'wheelslide',title:'Warm up: spin and talk',lvl:'A2',prompt:'Spin the wheel. Say the word. What do you do before a festival?',items:[['make food','cake'],['decorate with balloons','balloon'],['clean the house','check'],['invite friends','calendar'],['find clothes','sparkle'],['prepare lights','fire']],note:'Warm-up. Student spins and talks. Model: "Before a festival, we clean the house." Ask: "What does your family do before a celebration?"'},
 {t:'flash',title:'Key words',prompt:'Tap the card to flip it. Listen and repeat.',cards:[{k:'cake',w:'more',ex:'Do you want more cake?'},{k:'calendar',w:'before',ex:'We clean the house before the festival.'},{k:'globe',w:'explore',ex:'They explore the night market together.'}],note:'Flip each card: you say the word first, student repeats, then read the sentence together. Ask: "Which word is the opposite of after?"'},
 {t:'dragmatch',title:'Check: drag to the word',prompt:'Drag each picture to its word.',items:[['cake','more'],['calendar','before'],['globe','explore']],note:'Student drags alone. If wrong: "Try again!" Then say all three words together one more time.'},
 {t:'flash',title:'Phonics: -ore',prompt:'These words end in -ore. Tap, listen and repeat.',cards:[{k:'football',w:'score',ex:'sc + ore. Our team can score a goal!'},{k:'beach',w:'shore',ex:'sh + ore. We walk on the shore.'},{k:'cake',w:'more',ex:'m + ore. more has -ore inside!'}],note:'Clap the parts: sc-ore, sh-ore, m-ore. Student claps and says each word. Ask: "What three letters say /ɔː/ in these words?"'},
 {t:'sort',title:'Check: -ore or not?',lvl:'A2',prompt:'Drag each word to the right box.',cats:['has -ore','no -ore'],items:[['football','has -ore','score'],['beach','has -ore','shore'],['cake','has -ore','more'],['car','no -ore','car'],['star','no -ore','star'],['bird','no -ore','bird']],note:'Say each word out loud before the student drags. The no-ore words have -ar and -ir: good contrast practice!'},
 {t:'dialogue',title:'Grammar: wasn\'t and weren\'t',lvl:'A2',prompt:'Tap each line to listen. Then read it with your teacher.',lines:[{who:'panda',name:'Mia',t:'How was the lantern festival yesterday, Sam?'},{who:'monkey',name:'Sam',t:"It was fun! But the parade wasn't long, and the fireworks weren't loud."},{who:'panda',name:'Mia',t:'Oh! Was the food good?'},{who:'monkey',name:'Sam',t:"Yes, but the food tables weren't ready at six, and my brother wasn't happy!"}],note:'Model the dialogue once, then swap roles. Point at wasn\'t (one, in the past) and weren\'t (many or you/we/they, in the past). Compare with isn\'t / aren\'t (now).'},
 {t:'gap',title:'Check: fill the gaps',lvl:'A2',prompt:'Tap a gap, then tap wasn\'t or weren\'t.',items:[{t:"The parade ___ long yesterday.",a:"wasn't"},{t:"The tents ___ ready in the morning.",a:"weren't"},{t:"I ___ tired after the party.",a:"wasn't"},{t:"The children ___ at the show.",a:"weren't"}],extra:["isn't","aren't"],note:'Ask WHY each time: "Yesterday - the past! One thing - wasn\'t, many - weren\'t." The extra buttons are isn\'t and aren\'t: trick answers for NOW, not the past!'},
 {t:'unjumble',title:'Build the sentences',lvl:'A2',prompt:'Tap the words in the right order.',items:["The lights weren't bright last night","The show wasn't boring"],note:'Student builds, then reads the sentence aloud. Ask them to make one true sentence about yesterday with wasn\'t or weren\'t.'},
 {t:'balloons',title:'Game: pop the word',words:['more','before','explore','share'],rounds:4,note:'Reward game. The word is spoken aloud - student pops the matching balloon. Celebrate every pop!'},
 {t:'quiz',title:'Review quiz',lvl:'A2',prompt:'Fast answers get more points!',qs:[{q:'Which word has -ore inside?',o:['car','score','star','bird'],a:1},{q:'"The tents ___ ready yesterday."',o:["isn't","aren't","wasn't","weren't"],a:3},{q:'Which word means "to get ready"?',o:['share','prepare','light','explore'],a:1},{q:'Which word means "to give some of yours to a friend"?',o:['receive','invite','share','prepare'],a:2}],note:'Let the student answer alone first. Talk about any wrong answer before you move on.'},
 {t:'poll',title:'Free talk',lvl:'A2',prompt:'How much do you agree? Say why!',items:['Getting ready is more fun than the festival.','Homemade food is better than festival food.','Sharing makes festivals happier.'],note:'Free talk. Push for full sentences: "I agree because...". Ask one question with wasn\'t / weren\'t: "Was your last festival fun?"'},
 {t:'finish',title:'Finish',h:'Fantastic work!',note:'Say goodbye. Give stars for good work. Homework: write three sentences about your last festival - one with wasn\'t, one with weren\'t, and one with the word before.'}
]},
{theme:'fest',title:'My Culture: Carnival Day',age:'Ages 9 to 11',level:'A2',icon:'music',tags:'Carnival · phonics -ure · dance, dress up, visit · can\'t',blurb:'English for Young Learners · Level 4 · Unit 6 · Lesson 5. Carnival costumes and dancing, -ure words and can\'t.',slides:[
 {t:'intro',title:'Today we learn',h:'Today you will learn',p:'Tap each card and read it out loud.',cards:[['cam','Key words: sure, picture, nature'],['sparkle','Verbs: to dance, to dress up, to visit'],['brain',"Grammar: can't"]],note:'Read the three goals together. Quick review: ask for the -ore words from Lesson 4 (score, shore, more).'},
 {t:'intro',title:'Welcome',h:'Welcome to Unit 6, Lesson 5!',p:'Carnival day: costumes, dancing and fun. Tap a picture to hear it!',cards:['music','sparkle','tree','wave'],note:'Greet the student. Say: today is Unit 6, Lesson 5 - it is carnival day! Tap each picture, student repeats: music, sparkles, tree, wave.'},
 {t:'wheelslide',title:'Warm up: spin and talk',lvl:'A2',prompt:'Spin the wheel. Say the word. Do you like it at a carnival?',items:[['dancing','music'],['costumes','sparkle'],['street bands','clap'],['face paint','party'],['a parade','balloon'],['sweet food','cake']],note:'Warm-up. Student spins and talks. Model: "I like the parade because the costumes are colourful." Ask: "Would you like to dance in a carnival?"'},
 {t:'flash',title:'Key words',prompt:'Tap the card to flip it. Listen and repeat.',cards:[{k:'check',w:'sure',ex:'Are you sure the carnival is today?'},{k:'cam',w:'picture',ex:'We take a picture of the costumes.'},{k:'tree',w:'nature',ex:'The parade walks through the nature park.'}],note:'Flip each card: you say the word first, student repeats, then read the sentence together. Ask: "Which word do you say when you answer yes, of course?"'},
 {t:'dragmatch',title:'Check: drag to the word',prompt:'Drag each picture to its word.',items:[['check','sure'],['cam','picture'],['tree','nature']],note:'Student drags alone. If wrong: "Try again!" Then say all three words together one more time.'},
 {t:'flash',title:'Phonics: -ure',prompt:'These words end in -ure. Tap, listen and repeat.',cards:[{k:'check',w:'sure',ex:'s + ure. The letters u-r-e say /ɔː/ or /ə/ here.'},{k:'cam',w:'picture',ex:'pic + ture. picture has -ture inside!'},{k:'tree',w:'nature',ex:'na + ture. nature has -ture inside!'}],note:'Clap the parts: s-ure, pic-ture, na-ture. Student claps and says each word. Compare with -ire and -ore from earlier lessons.'},
 {t:'sort',title:'Check: -ure or not?',lvl:'A2',prompt:'Drag each word to the right box.',cats:['-ure family','other family'],items:[['check','-ure family','sure'],['cam','-ure family','picture'],['tree','-ure family','nature'],['fire','other family','fire'],['cake','other family','more'],['f1','other family','tired']],note:'The other-family words are from Lessons 1 and 4: fire and tired are -ire, more is -ore. Great spiral review! Say each word before the student drags.'},
 {t:'dialogue',title:'Grammar: can\'t',lvl:'A2',prompt:'Tap each line to listen. Then read it with your teacher.',lines:[{who:'panda',name:'Mia',t:'The carnival parade starts at two. Can you come early?'},{who:'monkey',name:'Sam',t:"I can't come at one, but I can come at half past!"},{who:'panda',name:'Mia',t:"OK! My cousin can't dance today - her foot hurts."},{who:'monkey',name:'Sam',t:"That's sad. She can watch with us. We can't miss the drums!"}],note:'Model the dialogue once, then swap roles. Point at can\'t for every person: I can\'t, you can\'t, she can\'t, we can\'t - it never changes!'},
 {t:'gap',title:'Check: fill the gaps',lvl:'A2',prompt:'Tap a gap, then tap the right word.',items:[{t:"I ___ find my costume!",a:"can't"},{t:"She ___ dance today. Her foot hurts.",a:"can't"},{t:"We ___ be late for the parade!",a:"can't"},{t:"They ___ hear the music from here.",a:"can't"}],extra:["don't","isn't"],note:'Ask WHY each time: "can\'t works for every person!" The extra buttons don\'t and isn\'t are trick answers from earlier lessons.'},
 {t:'unjumble',title:'Build the sentences',lvl:'A2',prompt:'Tap the words in the right order.',items:["We can't see the stage","She can't find her hat"],note:'Student builds, then reads the sentence aloud. Ask for one true sentence with can\'t about today.'},
 {t:'balloons',title:'Game: pop the word',words:['sure','picture','nature','dance'],rounds:4,note:'Reward game. The word is spoken aloud - student pops the matching balloon. Celebrate every pop!'},
 {t:'quiz',title:'Review quiz',lvl:'A2',prompt:'Fast answers get more points!',qs:[{q:'Which word is in the -ure family?',o:['fire','nature','more','tired'],a:1},{q:'"I ___ find my costume!"',o:["don't","isn't","can't","aren't"],a:2},{q:'Which word means "to put on special clothes for fun"?',o:['dress up','visit','share','prepare'],a:0},{q:'Which word means "to go and see someone"?',o:['dance','light','explore','visit'],a:3}],note:'Let the student answer alone first. Talk about any wrong answer before you move on.'},
 {t:'poll',title:'Free talk',lvl:'A2',prompt:'How much do you agree? Say why!',items:['Dancing is the best part of a carnival.','Costumes are more fun than normal clothes.',"You can't have a parade without music."],note:'Free talk. Push for full sentences: "I agree because...". Ask: "What can you do at a carnival? What can\'t you do?"'},
 {t:'finish',title:'Finish',h:'Amazing work!',note:'Say goodbye. Give stars for good work. Homework: draw your carnival costume and write two sentences with can\'t, for example: "I can\'t wait for the carnival!"'}
]},
{theme:'fest',title:'My Culture: Festival Food',age:'Ages 9 to 11',level:'A2',icon:'cake',tags:'Festival food · -ore and -ure review · bake, bring, welcome · contraction review',blurb:'English for Young Learners · Level 4 · Unit 6 · Lesson 6. Festival food and welcoming guests, -ore and -ure review, all contractions.',slides:[
 {t:'intro',title:'Today we learn',h:'Today you will learn',p:'Tap each card and read it out loud.',cards:[['beach','Review: -ore and -ure words'],['cake','Verbs: to bake, to bring, to welcome'],['brain','Grammar: all the contractions']],note:'Read the three goals together. Quick quiz: say one -ore word and one -ure word from Lessons 4 and 5.'},
 {t:'intro',title:'Welcome',h:'Welcome to Unit 6, Lesson 6!',p:'Festival food and welcoming guests. Tap a picture to hear it!',cards:['cake','bread','house','wave'],note:'Greet the student. Say: today is Unit 6, Lesson 6 - festival food and guests! Tap each picture, student repeats: cake, bread, house, wave.'},
 {t:'wheelslide',title:'Warm up: spin and talk',lvl:'A2',prompt:'Spin the wheel. Say the word. Do you eat it at festivals?',items:[['cake','cake'],['bread','bread'],['eggs','egg'],['milk','milk'],['chocolate','chocolate'],['homemade food','heart']],note:'Warm-up. Student spins and talks. Model: "At festivals we bake bread." Ask: "What food does your family make for celebrations?"'},
 {t:'flash',title:'Verbs',prompt:'Tap the card to flip it. Listen and repeat.',cards:[{k:'cake',w:'to bake',ex:'We bake bread for the festival.'},{k:'house',w:'to bring',ex:'They bring food to the party.'},{k:'wave',w:'to welcome',ex:'We welcome our friends at the door.'}],note:'Flip each card: you say the word first, student repeats, then read the sentence together. Do the actions: bake (mix), bring (carry), welcome (open arms)!'},
 {t:'dragmatch',title:'Check: drag to the word',prompt:'Drag each picture to its word.',items:[['cake','to bake'],['house','to bring'],['wave','to welcome']],note:'Student drags alone. If wrong: "Try again!" Say all three verbs together with the actions.'},
 {t:'flash',title:'Phonics review: -ore and -ure',prompt:'Which family is it? Tap, listen, then say -ore or -ure!',cards:[{k:'football',w:'score',ex:'-ore family'},{k:'check',w:'sure',ex:'-ure family'},{k:'beach',w:'shore',ex:'-ore family'},{k:'tree',w:'nature',ex:'-ure family'},{k:'cake',w:'more',ex:'-ore family'},{k:'cam',w:'picture',ex:'-ure family'}],note:'Before you flip, ask the student: "Which family - ore or ure?" Then flip and check together. Six words, three from each family.'},
 {t:'sort',title:'Check: -ore or -ure?',lvl:'A2',prompt:'Drag each word to its family.',cats:['-ore','-ure'],items:[['football','-ore','score'],['beach','-ore','shore'],['cake','-ore','more'],['check','-ure','sure'],['cam','-ure','picture'],['tree','-ure','nature']],note:'All six key words from Lessons 4 and 5. Student says each word, then drags. Any mistakes: clap the word parts again together.'},
 {t:'dialogue',title:'Grammar: contraction review',lvl:'A2',prompt:'Tap each line to listen. Then read it with your teacher.',lines:[{who:'panda',name:'Mia',t:'The food festival was great! Did you bake for it?'},{who:'monkey',name:'Sam',t:"We don't bake at home, so we bought bread. It wasn't expensive!"},{who:'panda',name:'Mia',t:'My aunt brought honey cakes. She doesn\'t live far away.'},{who:'monkey',name:'Sam',t:"Yum! I can't wait for next year. The guests weren't hungry at the end!"}],note:'Model the dialogue once, then swap roles. Find the contractions together: don\'t, wasn\'t, doesn\'t, can\'t, weren\'t. Ask: which are NOW and which are the PAST?'},
 {t:'gap',title:'Check: fill the gaps',lvl:'A2',prompt:'Tap a gap, then tap the right word.',items:[{t:"She ___ welcome guests at the door. Her mum does.",a:"doesn't"},{t:"I ___ come early tomorrow, sorry!",a:"can't"},{t:"The tables ___ full an hour ago.",a:"weren't"},{t:"They ___ eat fish at the festival.",a:"don't"}],extra:["isn't","wasn't"],note:'Ask WHY each time. Now or the past? One person or many? Student says the full sentence after each answer.'},
 {t:'unjumble',title:'Build the sentences',lvl:'A2',prompt:'Tap the words in the right order.',items:["They bring food to the festival","We welcome our friends home"],note:'Student builds, then reads the sentence aloud. Ask for one true sentence about their family with bake, bring or welcome.'},
 {t:'balloons',title:'Game: pop the word',words:['bake','bring','welcome','explore'],rounds:4,note:'Reward game. The word is spoken aloud - student pops the matching balloon. Celebrate every pop!'},
 {t:'quiz',title:'Review quiz',lvl:'A2',prompt:'Fast answers get more points!',qs:[{q:'Which word is in the -ure family?',o:['shore','picture','more','score'],a:1},{q:'Which word is in the -ore family?',o:['sure','nature','shore','picture'],a:2},{q:'"The party ___ fun last night!"',o:["isn't","wasn't","aren't","don't"],a:1},{q:'Which word means "to say hello happily to a guest"?',o:['bake','bring','light','welcome'],a:3}],note:'Let the student answer alone first. This quiz mixes Lessons 4, 5 and 6 - praise good memory!'},
 {t:'poll',title:'Free talk',lvl:'A2',prompt:'How much do you agree? Say why!',items:['Baking is fun.','Guests should bring food to a party.','A friendly welcome is the best part of a visit.'],note:'Free talk. Push for full sentences: "I agree because...". Listen for contractions and praise them!'},
 {t:'finish',title:'Finish',h:'Super work!',note:'Say goodbye. Give stars for good work. Homework: write about festival food your family makes - two sentences with any contractions. Next lesson: the big Unit 6 review game!'}
]},
{theme:'fest',title:'My Culture: Unit 6 Review',age:'Ages 9 to 11',level:'A2',icon:'star',tags:'Review · all phonics families · all verbs · all contractions · star challenge',blurb:'English for Young Learners · Level 4 · Unit 6 · Lesson 7. The big review: every word family, verb and contraction from Unit 6, in games.',slides:[
 {t:'intro',title:'Today we review',h:'Today you will review',p:'Tap each card and read it out loud.',cards:[['fire','Phonics: -ire, -ier, -ore, -ure'],['clap','Verbs: all 18 from Unit 6'],['brain','Grammar: all the contractions']],note:'Read the three goals. Ask: "Which lesson was your favourite?" Quick word race: how many Unit 6 words can the student say in 20 seconds?'},
 {t:'intro',title:'Welcome',h:'Welcome to Unit 6 - Review Day!',p:'Review day! Play the games and show what you know. Tap a picture!',cards:['fire','smile','football','cam'],note:'Greet the student. Say: today we review ALL of Unit 6 with games - phonics, verbs, contractions. The test is next lesson, so this is practice. No stress, just games!'},
 {t:'wheelslide',title:'Warm up: spin and say the family',lvl:'A2',prompt:'Spin the wheel. Say the word AND its family: -ire, -ier, -ore or -ure!',items:[['fire','fire'],['happier','smile'],['score','football'],['nature','tree'],['tired','f1'],['sure','check']],note:'Warm-up. Student spins, says the word and the family. Wrong family? Clap the parts together and try once more.'},
 {t:'sort',title:'Phonics game 1: -ire or -ier?',lvl:'A2',prompt:'Drag each word to its family. Fast!',cats:['-ire','-ier'],items:[['fire','-ire','fire'],['f1','-ire','tired'],['f5','-ire','admire'],['bulb','-ier','easier'],['smile','-ier','happier'],['clap','-ier','funnier']],note:'Time the student with the timer tool - can they sort all six in 30 seconds? Say each word out loud together.'},
 {t:'sort',title:'Phonics game 2: -ore or -ure?',lvl:'A2',prompt:'Drag each word to its family. Fast!',cats:['-ore','-ure'],items:[['football','-ore','score'],['beach','-ore','shore'],['cake','-ore','more'],['check','-ure','sure'],['cam','-ure','picture'],['tree','-ure','nature']],note:'Same game, new families. Beat the last time! Any mistakes: clap the parts again.'},
 {t:'balloons',title:'Phonics game 3: pop the word',words:['admire','funnier','shore','picture'],rounds:4,note:'The word is spoken aloud - student pops the matching balloon. One word from each family!'},
 {t:'dragmatch',title:'Verb game 1',prompt:'Drag each picture to its verb.',items:[['party','to celebrate'],['pin','to invite'],['cake','to bake']],note:'Student drags, then uses each verb in a sentence about a festival.'},
 {t:'dragmatch',title:'Verb game 2',prompt:'Drag each picture to its verb.',items:[['child','to wear'],['music','to dance'],['wave','to welcome']],note:'Student drags, then acts each verb. You guess! Then swap: you act, they guess.'},
 {t:'memory',title:'Verb memory',prompt:'Find the matching pairs. Say the verb each time.',keys:['party','pin','cake','child','music','wave'],note:'The student says the verb when they find a pair. Bonus point if they say it in a sentence!'},
 {t:'quiz',title:'Grammar game: contractions',lvl:'A2',prompt:'Choose the right contraction. Fast answers get more points!',qs:[{q:'"She ___ like loud drums."',o:["don't","doesn't","isn't","aren't"],a:1},{q:'"The tents ___ ready yesterday."',o:["isn't","aren't","wasn't","weren't"],a:3},{q:'"I ___ find my costume!"',o:["can't","don't","isn't","not"],a:0},{q:'"The balloons ___ red. They are blue!"',o:["isn't","wasn't","aren't","doesn't"],a:2}],note:'Let the student answer alone. Wrong answer? Ask: now or past? one or many? Try again together.'},
 {t:'mistake',title:'Find the mistake',lvl:'A2',prompt:'Tap the wrong word in each sentence.',items:[["She don't like big parades.",1,"doesn't"],["The tents wasn't ready.",2,"weren't"],["I can't finds my hat.",2,"find"]],note:'Student taps the mistake and says the full correct sentence aloud.'},
 {t:'unjumble',title:'Build the sentences',lvl:'A2',prompt:'Tap the words in the right order.',items:["We celebrate with our family","The show wasn't boring"],note:'Student builds both sentences and reads them aloud. Ask for one more true sentence with a contraction.'},
 {t:'quiz',title:'Star challenge!',lvl:'A2',prompt:'The hardest questions! Four correct answers = full points.',qs:[{q:'Which word is in the -ier family?',o:['admire','funnier','shore','nature'],a:1},{q:'Which word means "to make a place pretty"?',o:['gather','explore','decorate','receive'],a:2},{q:'"He ___ welcome guests at the door."',o:["don't","doesn't","isn't","aren't"],a:1},{q:'Which word means "to go and see new places"?',o:['explore','prepare','light','wear'],a:0}],note:'The star challenge! Let the student try alone first. Talk about any wrong answer.'},
 {t:'finish',title:'Finish',h:'Review complete!',note:'Celebrate! Give stars for great review work. Tell the student: next lesson is the Unit 6 assessment - they are ready! No homework tonight.'}
]},
{theme:'fest',title:'My Culture: Unit 6 Assessment',age:'Ages 9 to 11',level:'A2',icon:'check',tags:'Assessment · phonics · vocabulary · grammar · reading · speaking',blurb:'English for Young Learners · Level 4 · Unit 6 · Lesson 8. The Unit 6 test: five short parts, then stars and feedback.',slides:[
 {t:'intro',title:'The plan',h:'Today you will show',p:'Five short parts. Tap each card and read it out loud.',cards:[['fire','1. Phonics: which family?'],['clap','2. Words: match and complete'],['brain','3. Grammar: choose the sentence'],['book','4. Reading: read and answer'],['mic','5. Speaking: tell me about a festival']],note:'Read the plan together. Remind them: mistakes are OK, we just want to see what you remember. Keep scores per part (suggest 2 points per part, 10 total).'},
 {t:'intro',title:'Welcome',h:'Welcome to Unit 6 - Quiz Day!',p:'Assessment day. Show what you know - and have fun! Tap a picture!',cards:['check','star','brain','smile'],note:'Greet the student warmly. Say: today you show me everything from Unit 6! It is not scary - it is five short games. Note their scores on each part for the feedback form.'},
 {t:'mcq',title:'Part 1: phonics',lvl:'A2',prompt:'Choose the word from the right family.',qs:[{q:'Which word is in the -ire family?',o:['easier','admire','shore','picture'],a:1},{q:'Which word is in the -ier family?',o:['fire','more','happier','sure'],a:2},{q:'Which word is in the -ore family?',o:['nature','tired','funnier','shore'],a:3},{q:'Which word is in the -ure family?',o:['picture','score','admire','easier'],a:0}],note:'Score: 1 point per 2 correct (max 2). Student answers alone - no help this time, but smile and encourage!'},
 {t:'pairs',title:'Part 2a: match the words',prompt:'Tap a word, then its picture.',items:[['fire','fire'],['f1','tired'],['f5','admire'],['bulb','easier']],note:'Score: all 4 pairs = 2 points, 3 pairs = 1 point. Say each word together when a pair turns green.'},
 {t:'gap',title:'Part 2b: complete the sentences',lvl:'A2',prompt:'Tap a gap, then tap the right word.',items:[{t:"We ___ our friends at the door.",a:"welcome"},{t:"They ___ food to the party.",a:"bring"},{t:"I ___ a red shirt at the festival.",a:"wear"}],extra:['bake','light'],note:'Score: 3 correct = 2 points, 2 correct = 1 point. Student works alone.'},
 {t:'mcq',title:'Part 3: grammar',lvl:'A2',prompt:'Choose the correct sentence.',qs:[{q:'Which sentence is correct?',o:["She don't like parades.","She doesn't like parades.","She isn't like parades.","She not like parades."],a:1},{q:'Which sentence is correct?',o:["The children wasn't tired.","The children aren't tired yesterday.","The children weren't tired.","The children doesn't tired."],a:2},{q:'Which sentence is correct?',o:["I can't find my hat.","I can't finds my hat.","I don't can find my hat.","I isn't find my hat."],a:0}],note:'Score: 3 correct = 2 points, 2 correct = 1 point. Student answers alone.'},
 {t:'reading',title:'Part 4a: reading',lvl:'A2',prompt:'Read the text. Tap and highlight all the <b>action words</b> (verbs).',text:"Last weekend, Tom's family had a street party. They decorated the house with balloons, and Tom baked bread with his dad. The children danced and clapped to the music. At the end, Tom wasn't tired - he was happy!",targets:['decorated','baked','danced','clapped'],good:'These are the four action words!',note:'Score: 4 verbs = 2 points, 3 verbs = 1 point. Student reads aloud first - listen to their reading and note fluency.'},
 {t:'mcq',title:'Part 4b: reading questions',lvl:'A2',prompt:'Read again. Choose the best answer.',qs:[{q:'What did Tom bake?',o:['A cake','Bread','Balloons','Nothing'],a:1},{q:'How did Tom feel at the end?',o:['Tired','Sad','Happy','Angry'],a:2}],note:'Score: both correct = 2 points, one correct = 1 point. Ask the student to show you the sentence that proves each answer.'},
 {t:'speaking',title:'Part 5: speaking',lvl:'A2',prompt:'Tell me about a festival you know. Use the ideas to help you.',topic:'Describe a festival you celebrate or know.',points:['what festival it is','what people do','what food people eat','how you feel about it'],note:'Score: 2 points for 3+ full sentences with a contraction, 1 point for 2 sentences. Give time to think first. Write down one great sentence they say!'},
 {t:'write',title:'Bonus: short writing',lvl:'A2',prompt:'Write 3 sentences about a festival. Use one contraction!',min:10,ph:'Write your answer here…',note:'Bonus part: 2 extra points for 3 sentences with a correct contraction. Check together at the end.'},
 {t:'poll',title:'Feedback',lvl:'A2',prompt:'How did it go? Be honest!',items:['The phonics questions were OK.','The reading was OK.','I am happy with my work today.'],note:'Student answers honestly. Talk about anything that was hard - plan to review it in Unit 7 warm-ups.'},
 {t:'finish',title:'Finish',h:'Unit 6 complete!',note:'Celebrate - Unit 6 is finished! Add up the points and give stars. Tell the student: Unit 7 is Dangerous Jobs - brave work and adventure! Fill the feedback form: phonics / vocabulary / grammar / reading / speaking scores and one comment.'}
]},
{theme:'job',title:'Dangerous Jobs: Danger at Work',age:'Ages 9 to 11',level:'A2',icon:'helmet',tags:'Dangerous jobs · voiced th · fell, suspend, die · and / but / because / for / or',blurb:'English for Young Learners · Level 4 · Unit 7 · Lesson 1. Jobs with risks, the voiced th sound and joining words.',slides:[
 {t:'intro',title:'Today we learn',h:'Today you will learn',p:'Tap each card and read it out loud.',cards:[['mother','Sound: the th in mother, brother, this'],['fell','Verbs: to fell, to suspend, to die'],['brain','Joining words: and, but, because, for, or']],note:'Read the three goals together. Ask: "Can you name one job that is dangerous?"'},
 {t:'intro',title:'Welcome',h:'Welcome to Unit 7, Lesson 1!',p:'Dangerous jobs - people who work with risks and stay safe. Tap a picture to hear it!',cards:['helmet','firefighter','woods','fell','suspend','die'],note:'Greet the student by name. Say: welcome to Unit 7, Lesson 1 - we talk about dangerous jobs! Tap each picture, student repeats.'},
 {t:'wheelslide',title:'Warm up: spin and talk',lvl:'A2',prompt:'Spin the wheel. Say the job or thing. Then answer: Is it dangerous? Why?',items:[['firefighter','firefighter'],['tree worker','fell'],['window cleaner','suspend'],['safety helmet','helmet'],['forest ranger','woods']],note:'Warm-up. Student spins and talks. Model: "A firefighter has a dangerous job because fire is hot." Ask: "Which job would you never do?"'},
 {t:'flash',title:'Key words',prompt:'Tap the card to flip it. Listen and repeat.',cards:[{k:'fell',w:'fell',ex:'The worker will fell the old tree today.'},{k:'suspend',w:'suspend',ex:'Window cleaners suspend themselves on strong ropes.'},{k:'die',w:'die',ex:'Plants die when they get no water.'}],note:'Flip each card: you say the word first, student repeats, then read the sentence together. Ask: "Which word means to cut a tree down?" Keep die gentle - the example is about a plant.'},
 {t:'dragmatch',title:'Check: drag to the word',prompt:'Drag each picture to its word.',items:[['fell','fell'],['suspend','suspend'],['die','die']],note:'Student drags alone. If wrong: "Try again!" Then say all three words together one more time.'},
 {t:'flash',title:'Sound: the voiced th',prompt:'Put your tongue between your teeth and make your voice buzz. Tap, listen and repeat.',cards:[{k:'mother',w:'mother',ex:'mo + ther. Feel the buzz in your throat on th!'},{k:'brother',w:'brother',ex:'bro + ther. The th is voiced too.'},{k:'feather',w:'feather',ex:'fea + ther. Same buzzing th sound.'}],note:'Model it: tongue lightly between the teeth, voice ON. Student puts a hand on the throat to feel the buzz. Then repeat: this, that, the, them, they.'},
 {t:'sort',title:'Check: has the buzzing th?',lvl:'A2',prompt:'Drag each word to the right box.',cats:['has voiced th','no th'],items:[['mother','has voiced th','mother'],['brother','has voiced th','brother'],['feather','has voiced th','feather'],['cake','no th','cake'],['tree','no th','tree'],['sun','no th','sun']],note:'Say each word out loud before the student drags. Ask: "Can you feel the buzz? Say the middle of the word."'},
 {t:'dialogue',title:'Grammar: and, but, because, for, or',lvl:'A2',prompt:'Tap each line to listen. Then read it with your teacher.',lines:[{who:'panda',name:'Ana',t:'My brother is a tree worker. He fells trees and cuts branches.'},{who:'monkey',name:'Ken',t:'That sounds exciting, but it is dangerous!'},{who:'panda',name:'Ana',t:'He wears a helmet because branches can fall. He is careful, for safety is his first rule.'},{who:'monkey',name:'Ken',t:'Would you do that job or choose an office job?'}],note:'Model the dialogue once, then swap roles. Point at and (adds), but (different idea), because and for (reason), or (choice).'},
 {t:'gap',title:'Check: fill the gaps',lvl:'A2',prompt:'Tap a gap, then tap the joining word.',items:[{t:"Tree workers wear helmets ___ boots.",a:"and"},{t:"The work is hard, ___ it is useful.",a:"but"},{t:"They wear helmets ___ branches can fall.",a:"because"},{t:"Does he fell the tree ___ cut one branch?",a:"or"}],extra:['so','if'],note:'Ask WHY each time: "and adds, but shows a difference, because gives a reason, or gives a choice." Student says the full sentence after each answer.'},
 {t:'unjumble',title:'Build the sentences',lvl:'A2',prompt:'Tap the words in the right order.',items:["My brother fells tall trees","He wears a helmet because branches fall"],note:'Student builds, then reads the sentence aloud. Ask them to make one true sentence about a job with and, but or because.'},
 {t:'balloons',title:'Game: pop the word',words:['fell','suspend','die','mother'],rounds:4,note:'Reward game. The word is spoken aloud - student pops the matching balloon. Celebrate every pop!'},
 {t:'quiz',title:'Review quiz',lvl:'A2',prompt:'Fast answers get more points!',qs:[{q:'Which word has the buzzing th inside?',o:['cake','brother','tree','sun'],a:1},{q:'"The job is hard, ___ it is useful."',o:['and','but','or','for'],a:1},{q:'Which word means "to cut a tree down"?',o:['suspend','die','fell','weld'],a:2},{q:'Which word means "to hang from something"?',o:['fell','suspend','die','mother'],a:1}],note:'Let the student answer alone first. Talk about any wrong answer before you move on.'},
 {t:'poll',title:'Free talk',lvl:'A2',prompt:'How much do you agree? Say why!',items:['Dangerous jobs should earn more money.','Safety rules are the most important part of any job.','I would like to work outdoors.'],note:'Free talk. Push for full sentences: "I agree because...". Use and, but, because or or in the answers if you can!'},
 {t:'finish',title:'Finish',h:'Great job today!',note:'Say goodbye. Give stars for good work. Homework: write three sentences about a dangerous job - use fell, suspend or die, one buzzing th word, and one of and, but, because, for, or.'}
]},
{theme:'job',title:'Dangerous Jobs: Fix It Safely',age:'Ages 9 to 11',level:'A2',icon:'weld',tags:'Dangerous jobs · voiced th · weld, explode, repair · joining words',blurb:'English for Young Learners · Level 4 · Unit 7 · Lesson 2. Fixing and building jobs, more voiced th words and joining-word practice.',slides:[
 {t:'intro',title:'Today we learn',h:'Today you will learn',p:'Tap each card and read it out loud.',cards:[['father','Sound: the th in father, weather, together'],['weld','Verbs: to weld, to explode, to repair'],['brain','Practice: and, but, because, or']],note:'Read the three goals together. Ask: "Who in your family can fix things?"'},
 {t:'intro',title:'Welcome',h:'Welcome to Unit 7, Lesson 2!',p:'More dangerous jobs - people who build and fix things safely. Tap a picture to hear it!',cards:['weld','explode','repair','father','weather','together'],note:'Greet the student by name. Say: welcome to Unit 7, Lesson 2 - we talk about jobs that fix and build! Tap each picture, student repeats.'},
 {t:'wheelslide',title:'Warm up: spin and talk',lvl:'A2',prompt:'Spin the wheel. Say the word. Then answer: Do you do this at home? Why or why not?',items:[['weld','weld'],['explode','explode'],['repair','repair'],['father','father'],['weather','weather'],['together','together']],note:'Warm-up. Student spins and talks. Model: "I repair my bike with my father." Ask: "What can you repair?"'},
 {t:'flash',title:'Key words',prompt:'Tap the card to flip it. Listen and repeat.',cards:[{k:'weld',w:'weld',ex:'A welder wears a mask to weld two pieces of metal.'},{k:'explode',w:'explode',ex:'Fireworks explode in the sky with a loud bang.'},{k:'repair',w:'repair',ex:'A mechanic can repair a broken bicycle.'}],note:'Flip each card: you say the word first, student repeats, then read the sentence together. Ask: "Which word means to fix something?"'},
 {t:'dragmatch',title:'Check: drag to the word',prompt:'Drag each picture to its word.',items:[['weld','weld'],['explode','explode'],['repair','repair']],note:'Student drags alone. If wrong: "Try again!" Then say all three words together one more time.'},
 {t:'flash',title:'Sound: the voiced th',prompt:'Tongue between your teeth, voice ON. Tap, listen and repeat.',cards:[{k:'father',w:'father',ex:'fa + ther. Feel the buzz on th!'},{k:'weather',w:'weather',ex:'wea + ther. The th is voiced too.'},{k:'together',w:'together',ex:'to + ge + ther. Same buzzing th at the end.'}],note:'Model it again: tongue lightly between the teeth, hand on the throat. Then repeat: this, that, these, those, with, other.'},
 {t:'sort',title:'Check: has the buzzing th?',lvl:'A2',prompt:'Drag each word to the right box.',cats:['has voiced th','no th'],items:[['father','has voiced th','father'],['weather','has voiced th','weather'],['together','has voiced th','together'],['bike','no th','bike'],['car','no th','car'],['book','no th','book']],note:'Say each word out loud before the student drags. Ask: "Can you feel the buzz? Say the middle of the word."'},
 {t:'dialogue',title:'Practice: and, but, because, or',lvl:'A2',prompt:'Tap each line to listen. Then read it with your teacher.',lines:[{who:'panda',name:'Ana',t:'My father is a welder. He joins metal pipes and repairs old gates.'},{who:'monkey',name:'Ken',t:'Welding looks exciting, but I would not like the hot sparks.'},{who:'panda',name:'Ana',t:'He wears a mask and gloves because safety comes first.'},{who:'monkey',name:'Ken',t:'Will he repair your school gate or fix the old bike first?'}],note:'Model the dialogue once, then swap roles. Ask the student to point at and, but, because and or and say what each one does.'},
 {t:'gap',title:'Check: fill the gaps',lvl:'A2',prompt:'Tap a gap, then tap the joining word.',items:[{t:"He wears a mask ___ gloves.",a:"and"},{t:"The weather is cold, ___ he still works.",a:"but"},{t:"He wears a mask ___ sparks are hot.",a:"because"},{t:"Will he repair the gate ___ the fence?",a:"or"}],extra:['so','if'],note:'Ask WHY each time: "and adds, but shows a difference, because gives a reason, or gives a choice." Student says the full sentence after each answer.'},
 {t:'unjumble',title:'Build the sentences',lvl:'A2',prompt:'Tap the words in the right order.',items:["My father can weld thin metal","The workers repair the bridge together"],note:'Student builds, then reads the sentence aloud. Ask them to make one true sentence about fixing something with and, but or because.'},
 {t:'balloons',title:'Game: pop the word',words:['weld','explode','repair','father'],rounds:4,note:'Reward game. The word is spoken aloud - student pops the matching balloon. Celebrate every pop!'},
 {t:'quiz',title:'Review quiz',lvl:'A2',prompt:'Fast answers get more points!',qs:[{q:'Which word has the buzzing th inside?',o:['bike','weather','car','book'],a:1},{q:'"He wears gloves ___ sparks are hot."',o:['and','but','because','or'],a:2},{q:'Which word means "to join metal with heat"?',o:['repair','explode','weld','fell'],a:2},{q:'Which word means "to fix something broken"?',o:['explode','repair','die','suspend'],a:1}],note:'Let the student answer alone first. Talk about any wrong answer before you move on.'},
 {t:'poll',title:'Free talk',lvl:'A2',prompt:'How much do you agree? Say why!',items:['Everyone should learn to repair simple things.','Working together makes a hard job safer.','Fireworks should only be used by trained people.'],note:'Free talk. Push for full sentences: "I agree because...". Use and, but, because or or in the answers if you can!'},
 {t:'finish',title:'Finish',h:'Great job today!',note:'Say goodbye. Give stars for good work. Homework: write three sentences about fixing or building something - use weld, explode or repair, one buzzing th word, and one of and, but, because, or.'}
]},
{theme:'job',title:'Dangerous Jobs: Stay Safe at Water',age:'Ages 9 to 11',level:'A2',icon:'lifeguard',tags:'Dangerous jobs · unvoiced th · drown, catch · joining words',blurb:'English for Young Learners · Level 4 · Unit 7 · Lesson 3. Water jobs, the quiet th sound and joining-word practice.',slides:[
 {t:'intro',title:'Today we learn',h:'Today you will learn',p:'Tap each card and read it out loud.',cards:[['thumb','Sound: the quiet th in thumb, tooth, three'],['drown','Verbs: to drown, to catch'],['brain','Practice: and, but, because, or']],note:'Read the three goals together. Ask: "Can you swim? Where do you feel safe in water?"'},
 {t:'intro',title:'Welcome',h:'Welcome to Unit 7, Lesson 3!',p:'Jobs near water - people who keep us safe. Tap a picture to hear it!',cards:['drown','catch','lifeguard','thumb','tooth','three'],note:'Greet the student by name. Say: welcome to Unit 7, Lesson 3 - we talk about water jobs! Tap each picture, student repeats.'},
 {t:'wheelslide',title:'Warm up: spin and talk',lvl:'A2',prompt:'Spin the wheel. Say the word. Then say one thing about it.',items:[['lifeguard','lifeguard'],['drown','drown'],['catch','catch'],['thumb','thumb'],['tooth','tooth'],['three','three']],note:'Warm-up. Student spins and talks. Model: "A lifeguard watches the swimmers." Ask: "Who keeps people safe near water in your town?"'},
 {t:'flash',title:'Key words',prompt:'Tap the card to flip it. Listen and repeat.',cards:[{k:'drown',w:'drown',ex:'A lifeguard helps people who cannot swim so they do not drown.'},{k:'catch',w:'catch',ex:'The child can catch the red ball with two hands.'},{k:'lifeguard',w:'lifeguard',ex:'The lifeguard sits high and watches the water.'}],note:'Flip each card: you say the word first, student repeats, then read the sentence together. Keep drown calm and matter-of-fact: it is about water safety and rescue.'},
 {t:'dragmatch',title:'Check: drag to the word',prompt:'Drag each picture to its word.',items:[['drown','drown'],['catch','catch'],['lifeguard','lifeguard']],note:'Student drags alone. If wrong: "Try again!" Then say all three words together one more time.'},
 {t:'flash',title:'Sound: the quiet th',prompt:'Tongue between your teeth, voice OFF. Just air! Tap, listen and repeat.',cards:[{k:'thumb',w:'thumb',ex:'th + umb. No buzz in your throat. Only air!'},{k:'tooth',w:'tooth',ex:'too + th. The th at the end is quiet too.'},{k:'three',w:'three',ex:'th + ree. Blow a little air on th.'}],note:'Contrast with last lesson: hand on the throat. Voiced th buzzes (father). Quiet th does not (thumb). Hold a thin paper in front of the mouth - it moves on quiet th.'},
 {t:'sort',title:'Check: has the quiet th?',lvl:'A2',prompt:'Drag each word to the right box.',cats:['has quiet th','no th'],items:[['thumb','has quiet th','thumb'],['tooth','has quiet th','tooth'],['three','has quiet th','three'],['bike','no th','bike'],['car','no th','car'],['book','no th','book']],note:'Say each word out loud before the student drags. Ask: "Do you hear air? Say the th part."'},
 {t:'dialogue',title:'Practice: and, but, because, or',lvl:'A2',prompt:'Tap each line to listen. Then read it with your teacher.',lines:[{who:'panda',name:'Ana',t:'My aunt is a lifeguard at the beach. She watches the swimmers and checks the flags.'},{who:'monkey',name:'Ken',t:'That is a hard job, but it is very important.'},{who:'panda',name:'Ana',t:'She trains every week because she must act fast if someone starts to drown.'},{who:'monkey',name:'Ken',t:'Does she throw a ring or swim out to help?'}],note:'Model the dialogue once, then swap roles. Ask the student to find and, but, because and or and say what each one does.'},
 {t:'gap',title:'Check: fill the gaps',lvl:'A2',prompt:'Tap a gap, then tap the joining word.',items:[{t:"She watches the swimmers ___ the flags.",a:"and"},{t:"The water looks calm, ___ it can be deep.",a:"but"},{t:"She trains every week ___ she must act fast.",a:"because"},{t:"Does she throw a ring ___ swim out?",a:"or"}],extra:['so','if'],note:'Ask WHY each time: "and adds, but shows a difference, because gives a reason, or gives a choice." Student says the full sentence after each answer.'},
 {t:'unjumble',title:'Build the sentences',lvl:'A2',prompt:'Tap the words in the right order.',items:["The lifeguard watches the water","I can catch the ball with three fingers"],note:'Student builds, then reads the sentence aloud. Ask them to make one true sentence about water safety with and, but or because.'},
 {t:'balloons',title:'Game: pop the word',words:['drown','catch','thumb','tooth'],rounds:4,note:'Reward game. The word is spoken aloud - student pops the matching balloon. Celebrate every pop!'},
 {t:'quiz',title:'Review quiz',lvl:'A2',prompt:'Fast answers get more points!',qs:[{q:'Which word has the quiet th inside?',o:['bike','tooth','car','book'],a:1},{q:'"She trains every week ___ she must act fast."',o:['and','but','because','or'],a:2},{q:'Which word means "to stop a ball in your hands"?',o:['drown','catch','weld','fell'],a:1},{q:'Which word means "to go under water and not be able to breathe"?',o:['repair','drown','catch','explode'],a:1}],note:'Let the student answer alone first. Talk about any wrong answer before you move on.'},
 {t:'poll',title:'Free talk',lvl:'A2',prompt:'How much do you agree? Say why!',items:['Everyone should learn to swim.','Lifeguards have one of the most important jobs.','Children should never swim alone.'],note:'Free talk. Push for full sentences: "I agree because...". Use and, but, because or or in the answers if you can!'},
 {t:'finish',title:'Finish',h:'Great job today!',note:'Say goodbye. Give stars for good work. Homework: write three sentences about staying safe near water - use drown or catch, one quiet th word, and one of and, but, because, or.'}
]},
{theme:'job',title:'Dangerous Jobs: Under the Ground',age:'Ages 9 to 11',level:'A2',icon:'miner',tags:'Dangerous jobs · unvoiced th · cave in, mine · joining words',blurb:'English for Young Learners · Level 4 · Unit 7 · Lesson 4. Tunnel and mining jobs, more quiet th words and joining-word practice.',slides:[
 {t:'intro',title:'Today we learn',h:'Today you will learn',p:'Tap each card and read it out loud.',cards:[['mouth','Sound: the quiet th in mouth, bath, earth'],['cavein','Verbs: to cave in, to mine'],['brain','Practice: and, but, because, or']],note:'Read the three goals together. Ask: "What do you think is under the ground?"'},
 {t:'intro',title:'Welcome',h:'Welcome to Unit 7, Lesson 4!',p:'Jobs under the ground - people who dig and keep tunnels safe. Tap a picture to hear it!',cards:['cavein','mine','miner','mouth','bath','earth'],note:'Greet the student by name. Say: welcome to Unit 7, Lesson 4 - we talk about jobs under the ground! Tap each picture, student repeats.'},
 {t:'wheelslide',title:'Warm up: spin and talk',lvl:'A2',prompt:'Spin the wheel. Say the word. Then say one thing about it.',items:[['miner','miner'],['mine','mine'],['cave in','cavein'],['mouth','mouth'],['bath','bath'],['earth','earth']],note:'Warm-up. Student spins and talks. Model: "A miner wears a helmet with a lamp." Ask: "Why is a lamp important under the ground?"'},
 {t:'flash',title:'Key words',prompt:'Tap the card to flip it. Listen and repeat.',cards:[{k:'cavein',w:'cave in',ex:'Strong supports stop the tunnel roof from caving in.'},{k:'mine',w:'mine',ex:'Workers mine coal and metal from deep under the earth.'},{k:'miner',w:'miner',ex:'The miner wears a helmet with a bright lamp.'}],note:'Flip each card: you say the word first, student repeats, then read the sentence together. Ask: "What does cave in mean? Show me with your hands."'},
 {t:'dragmatch',title:'Check: drag to the word',prompt:'Drag each picture to its word.',items:[['cavein','cave in'],['mine','mine'],['miner','miner']],note:'Student drags alone. If wrong: "Try again!" Then say all three words together one more time.'},
 {t:'flash',title:'Sound: the quiet th',prompt:'Tongue between your teeth, voice OFF. Just air! Tap, listen and repeat.',cards:[{k:'mouth',w:'mouth',ex:'mou + th. Quiet th at the end. Only air!'},{k:'bath',w:'bath',ex:'ba + th. No buzz in your throat.'},{k:'earth',w:'earth',ex:'ear + th. The th is quiet again.'}],note:'Hand on the throat: no buzz on these th sounds. Then read the pairs: three - tree, thumb - sum, bath - bass.'},
 {t:'sort',title:'Check: has the quiet th?',lvl:'A2',prompt:'Drag each word to the right box.',cats:['has quiet th','no th'],items:[['mouth','has quiet th','mouth'],['bath','has quiet th','bath'],['earth','has quiet th','earth'],['bike','no th','bike'],['car','no th','car'],['book','no th','book']],note:'Say each word out loud before the student drags. Ask: "Do you hear air? Say the th part."'},
 {t:'dialogue',title:'Practice: and, but, because, or',lvl:'A2',prompt:'Tap each line to listen. Then read it with your teacher.',lines:[{who:'panda',name:'Ana',t:'My uncle is a miner. He works deep under the earth and wears a helmet and a lamp.'},{who:'monkey',name:'Ken',t:'It is dark down there, but the lamp helps him see.'},{who:'panda',name:'Ana',t:'The team checks the tunnel roof every day because it can cave in.'},{who:'monkey',name:'Ken',t:'Would you work underground or on the surface?'}],note:'Model the dialogue once, then swap roles. Ask the student to find and, but, because and or and say what each one does.'},
 {t:'gap',title:'Check: fill the gaps',lvl:'A2',prompt:'Tap a gap, then tap the joining word.',items:[{t:"He wears a helmet ___ a lamp.",a:"and"},{t:"It is dark down there, ___ the lamp helps.",a:"but"},{t:"They check the roof ___ it can cave in.",a:"because"},{t:"Would you work underground ___ outside?",a:"or"}],extra:['so','if'],note:'Ask WHY each time: "and adds, but shows a difference, because gives a reason, or gives a choice." Student says the full sentence after each answer.'},
 {t:'unjumble',title:'Build the sentences',lvl:'A2',prompt:'Tap the words in the right order.',items:["Miners work deep under the earth","The team checks the tunnel every day"],note:'Student builds, then reads the sentence aloud. Ask them to make one true sentence about a tunnel job with and, but or because.'},
 {t:'balloons',title:'Game: pop the word',words:['mine','miner','mouth','earth'],rounds:4,note:'Reward game. The word is spoken aloud - student pops the matching balloon. Celebrate every pop!'},
 {t:'quiz',title:'Review quiz',lvl:'A2',prompt:'Fast answers get more points!',qs:[{q:'Which word has the quiet th inside?',o:['bike','bath','car','book'],a:1},{q:'"They check the roof ___ it can cave in."',o:['and','but','because','or'],a:2},{q:'Which word means "to dig coal or metal from the ground"?',o:['mine','catch','weld','fell'],a:0},{q:'What happens when a tunnel roof caves in?',o:['It falls down','It gets painted','It grows','It sings'],a:0}],note:'Let the student answer alone first. Talk about any wrong answer before you move on.'},
 {t:'poll',title:'Free talk',lvl:'A2',prompt:'How much do you agree? Say why!',items:['Miners need a lot of training.','A lamp is the most important tool under the ground.','I would like to explore a cave.'],note:'Free talk. Push for full sentences: "I agree because...". Use and, but, because or or in the answers if you can!'},
 {t:'finish',title:'Finish',h:'Great job today!',note:'Say goodbye. Give stars for good work. Homework: write three sentences about a job under the ground - use mine or cave in, one quiet th word, and one of and, but, because, or.'}
]},
{theme:'job',title:'Dangerous Jobs: Roofs and Heights',age:'Ages 9 to 11',level:'A2',icon:'roof',tags:'Dangerous jobs · both th sounds · roof, fall · joining words',blurb:'English for Young Learners · Level 4 · Unit 7 · Lesson 5. Working high up, buzzing and quiet th together, and joining words.',slides:[
 {t:'intro',title:'Today we learn',h:'Today you will learn',p:'Tap each card and read it out loud.',cards:[['father','Sound: the buzzing th and the quiet th'],['fall','Verbs: to fall, a roof'],['brain','Practice: and, but, because, or']],note:'Read the three goals together. Ask: "Which jobs happen high up?"'},
 {t:'intro',title:'Welcome',h:'Welcome to Unit 7, Lesson 5!',p:'Jobs up high - people who work on roofs and tall buildings. Tap a picture to hear it!',cards:['roof','fall','father','weather','thumb','three'],note:'Greet the student by name. Say: welcome to Unit 7, Lesson 5 - we talk about jobs up high! Tap each picture, student repeats.'},
 {t:'wheelslide',title:'Warm up: spin and talk',lvl:'A2',prompt:'Spin the wheel. Say the word. Then say one thing about it.',items:[['roof','roof'],['fall','fall'],['father','father'],['weather','weather'],['thumb','thumb'],['three','three']],note:'Warm-up. Student spins and talks. Model: "A roofer works high above the street." Ask: "What can help a roofer stay safe?"'},
 {t:'flash',title:'Key words',prompt:'Tap the card to flip it. Listen and repeat.',cards:[{k:'roof',w:'roof',ex:'The roofer fixes the roof on a sunny day.'},{k:'fall',w:'fall',ex:'Workers wear a harness so they do not fall.'}],note:'Flip each card: you say the word first, student repeats, then read the sentence together. Ask: "What does fall mean? Show me with your hand."'},
 {t:'dragmatch',title:'Check: drag to the word',prompt:'Drag each picture to its word.',items:[['roof','roof'],['fall','fall']],note:'Student drags alone. If wrong: "Try again!" Then say both words together one more time.'},
 {t:'flash',title:'Sound: two kinds of th',prompt:'Buzzing th: voice ON. Quiet th: voice OFF. Tap, listen and repeat.',cards:[{k:'father',w:'father',ex:'fa + ther. Buzzing th. Feel the buzz!'},{k:'weather',w:'weather',ex:'wea + ther. Buzzing th again.'},{k:'thumb',w:'thumb',ex:'thumb. Quiet th. Only air!'},{k:'three',w:'three',ex:'three. Quiet th. No buzz.'}],note:'Hand on the throat: buzz for father and weather, no buzz for thumb and three. Do it together twice.'},
 {t:'sort',title:'Check: buzzing or quiet th?',lvl:'A2',prompt:'Drag each word to the right box.',cats:['buzzing th','quiet th'],items:[['father','buzzing th','father'],['weather','buzzing th','weather'],['together','buzzing th','together'],['thumb','quiet th','thumb'],['tooth','quiet th','tooth'],['three','quiet th','three']],note:'Say each word out loud before the student drags. Ask: "Is there a buzz in your throat?"'},
 {t:'dialogue',title:'Practice: and, but, because, or',lvl:'A2',prompt:'Tap each line to listen. Then read it with your teacher.',lines:[{who:'panda',name:'Ana',t:'My father is a roofer. He works on tall roofs in all kinds of weather.'},{who:'monkey',name:'Ken',t:'That sounds scary, but he wears a harness.'},{who:'panda',name:'Ana',t:'He stays home on windy days because a worker can fall.'},{who:'monkey',name:'Ken',t:'Would you like to work on a roof or inside a shop?'}],note:'Model the dialogue once, then swap roles. Ask the student to find and, but, because and or and say what each one does.'},
 {t:'gap',title:'Check: fill the gaps',lvl:'A2',prompt:'Tap a gap, then tap the joining word.',items:[{t:"He wears a helmet ___ a harness.",a:"and"},{t:"The job is scary, ___ he likes it.",a:"but"},{t:"He stays home ___ the wind is strong.",a:"because"},{t:"Would you work on a roof ___ in a shop?",a:"or"}],extra:['so','if'],note:'Ask WHY each time: "and adds, but shows a difference, because gives a reason, or gives a choice." Student says the full sentence after each answer.'},
 {t:'unjumble',title:'Build the sentences',lvl:'A2',prompt:'Tap the words in the right order.',items:["Roofers wear a harness so they do not fall","My father works on the roof in good weather"],note:'Student builds, then reads the sentence aloud. Ask them to make one true sentence about working high up with and, but or because.'},
 {t:'balloons',title:'Game: pop the word',words:['roof','fall','father','three'],rounds:4,note:'Reward game. The word is spoken aloud - student pops the matching balloon. Celebrate every pop!'},
 {t:'quiz',title:'Review quiz',lvl:'A2',prompt:'Fast answers get more points!',qs:[{q:'Which word has the buzzing th?',o:['thumb','three','father','tooth'],a:2},{q:'"He stays home ___ a worker can fall."',o:['and','but','because','or'],a:2},{q:'Which word means "to drop down by accident"?',o:['fall','weld','mine','repair'],a:0},{q:'What does a harness do?',o:['It stops a worker falling','It cooks lunch','It paints a roof','It tells the weather'],a:0}],note:'Let the student answer alone first. Talk about any wrong answer before you move on.'},
 {t:'poll',title:'Free talk',lvl:'A2',prompt:'How much do you agree? Say why!',items:['Working high up is scary.','Safety equipment is the most important thing on a roof.','I would like a job with a great view.'],note:'Free talk. Push for full sentences: "I agree because...". Use and, but, because or or in the answers if you can!'},
 {t:'finish',title:'Finish',h:'Great job today!',note:'Say goodbye. Give stars for good work. Homework: write three sentences about a job up high - use roof or fall, one buzzing th word, one quiet th word, and one of and, but, because, or.'}
]},
{theme:'job',title:'Dangerous Jobs: Fire and Smoke',age:'Ages 9 to 11',level:'A2',icon:'burn',tags:'Dangerous jobs · both th sounds · burn, inhale, avoid · joining words',blurb:'English for Young Learners · Level 4 · Unit 7 · Lesson 6. Fire safety, buzzing and quiet th together, and joining words.',slides:[
 {t:'intro',title:'Today we learn',h:'Today you will learn',p:'Tap each card and read it out loud.',cards:[['mouth','Sound: the buzzing th and the quiet th'],['burn','Verbs: to burn, to inhale, to avoid'],['brain','Practice: and, but, because, or']],note:'Read the three goals together. Ask: "Which dangerous jobs deal with fire?"'},
 {t:'intro',title:'Welcome',h:'Welcome to Unit 7, Lesson 6!',p:'Fire and smoke - how workers stay safe. Tap a picture to hear it!',cards:['burn','inhale','avoid','mother','bath','three'],note:'Greet the student by name. Say: welcome to Unit 7, Lesson 6 - we talk about fire safety! Tap each picture, student repeats.'},
 {t:'wheelslide',title:'Warm up: spin and talk',lvl:'A2',prompt:'Spin the wheel. Say the word. Then say one thing about it.',items:[['burn','burn'],['inhale','inhale'],['avoid','avoid'],['mouth','mouth'],['father','father'],['three','three']],note:'Warm-up. Student spins and talks. Model: "Smoke is dangerous to inhale." Ask: "How can we avoid danger at home?"'},
 {t:'flash',title:'Key words',prompt:'Tap the card to flip it. Listen and repeat.',cards:[{k:'burn',w:'burn',ex:'Hot fire can burn your hand.'},{k:'inhale',w:'inhale',ex:'Firefighters wear masks so they do not inhale smoke.'},{k:'avoid',w:'avoid',ex:'Stay low to avoid the smoke.'}],note:'Flip each card: you say the word first, student repeats, then read the sentence together. Ask: "Can you show me inhale? Now exhale."'},
 {t:'dragmatch',title:'Check: drag to the word',prompt:'Drag each picture to its word.',items:[['burn','burn'],['inhale','inhale'],['avoid','avoid']],note:'Student drags alone. If wrong: "Try again!" Then say all three words together one more time.'},
 {t:'flash',title:'Sound: two kinds of th',prompt:'Buzzing th: voice ON. Quiet th: voice OFF. Tap, listen and repeat.',cards:[{k:'mother',w:'mother',ex:'mo + ther. Buzzing th. Feel the buzz!'},{k:'together',w:'together',ex:'to + ge + ther. Buzzing th again.'},{k:'bath',w:'bath',ex:'bath. Quiet th. Only air!'},{k:'mouth',w:'mouth',ex:'mouth. Quiet th at the end.'}],note:'Hand on the throat: buzz for mother and together, no buzz for bath and mouth. Do it together twice.'},
 {t:'sort',title:'Check: buzzing or quiet th?',lvl:'A2',prompt:'Drag each word to the right box.',cats:['buzzing th','quiet th'],items:[['mother','buzzing th','mother'],['father','buzzing th','father'],['weather','buzzing th','weather'],['mouth','quiet th','mouth'],['bath','quiet th','bath'],['three','quiet th','three']],note:'Say each word out loud before the student drags. Ask: "Is there a buzz in your throat?"'},
 {t:'dialogue',title:'Practice: and, but, because, or',lvl:'A2',prompt:'Tap each line to listen. Then read it with your teacher.',lines:[{who:'panda',name:'Ana',t:'My mother is a firefighter. She wears a mask and a thick coat.'},{who:'monkey',name:'Ken',t:'Fire can burn, but her coat protects her.'},{who:'panda',name:'Ana',t:'She covers her mouth because she must not inhale smoke.'},{who:'monkey',name:'Ken',t:'Do you want to be a firefighter or a pilot?'}],note:'Model the dialogue once, then swap roles. Ask the student to find and, but, because and or and say what each one does.'},
 {t:'gap',title:'Check: fill the gaps',lvl:'A2',prompt:'Tap a gap, then tap the joining word.',items:[{t:"She wears a mask ___ a thick coat.",a:"and"},{t:"Fire can burn, ___ the coat protects her.",a:"but"},{t:"She covers her mouth ___ smoke is dangerous.",a:"because"},{t:"Do you want to be a firefighter ___ a pilot?",a:"or"}],extra:['so','if'],note:'Ask WHY each time: "and adds, but shows a difference, because gives a reason, or gives a choice." Student says the full sentence after each answer.'},
 {t:'unjumble',title:'Build the sentences',lvl:'A2',prompt:'Tap the words in the right order.',items:["Firefighters avoid the smoke","My mother wears a mask together with a helmet"],note:'Student builds, then reads the sentence aloud. Ask them to make one true sentence about fire safety with and, but or because.'},
 {t:'balloons',title:'Game: pop the word',words:['burn','inhale','avoid','mother'],rounds:4,note:'Reward game. The word is spoken aloud - student pops the matching balloon. Celebrate every pop!'},
 {t:'quiz',title:'Review quiz',lvl:'A2',prompt:'Fast answers get more points!',qs:[{q:'Which word has the buzzing th?',o:['bath','three','mother','mouth'],a:2},{q:'"She covers her mouth ___ smoke is dangerous."',o:['and','but','because','or'],a:2},{q:'Which word means "to breathe in"?',o:['inhale','burn','avoid','fall'],a:0},{q:'What does avoid mean?',o:['Stay away from something','Walk toward it','Paint it','Count it'],a:0}],note:'Let the student answer alone first. Talk about any wrong answer before you move on.'},
 {t:'poll',title:'Free talk',lvl:'A2',prompt:'How much do you agree? Say why!',items:['Firefighters are very brave.','Every home needs a smoke alarm.','I would like to ride in a fire truck.'],note:'Free talk. Push for full sentences: "I agree because...". Use and, but, because or or in the answers if you can!'},
 {t:'finish',title:'Finish',h:'Great job today!',note:'Say goodbye. Give stars for good work. Homework: write three sentences about fire safety - use burn, inhale or avoid, one buzzing th word, one quiet th word, and one of and, but, because, or.'}
]},
{theme:'job',title:'Dangerous Jobs: Unit 7 Review',age:'Ages 9 to 11',level:'A2',icon:'helmet',tags:'Review · both th sounds · all verbs · joining words · star challenge',blurb:'English for Young Learners · Level 4 · Unit 7 · Lesson 7. The big review: every th sound, verb and joining word from Unit 7, in games.',slides:[
 {t:'intro',title:'Today we review',h:'Today you will review',p:'Tap each card and read it out loud.',cards:[['father','Sound: the buzzing th and the quiet th'],['fell','Verbs: all of them from Unit 7'],['brain','Grammar: and, but, because, for, or']],note:'Read the three goals. Ask: "Which dangerous job was your favourite?" Quick word race: how many Unit 7 words can the student say in 20 seconds?'},
 {t:'intro',title:'Welcome',h:'Welcome to Unit 7 - Review Day!',p:'Review day! Play the games and show what you know. Tap a picture!',cards:['helmet','firefighter','miner','roof'],note:'Greet the student. Say: today we review ALL of Unit 7 with games - th sounds, verbs, joining words. The test is next lesson, so this is practice. No stress, just games!'},
 {t:'wheelslide',title:'Warm up: spin and say the th',lvl:'A2',prompt:'Spin the wheel. Say the word AND say if the th is buzzing or quiet!',items:[['father','father'],['thumb','thumb'],['weather','weather'],['mouth','mouth'],['mother','mother'],['three','three']],note:'Warm-up. Student spins, says the word and the th type. Wrong? Put a hand on the throat and try once more.'},
 {t:'sort',title:'Sound game 1: buzzing or quiet?',lvl:'A2',prompt:'Drag each word to its box. Fast!',cats:['buzzing th','quiet th'],items:[['father','buzzing th','father'],['weather','buzzing th','weather'],['together','buzzing th','together'],['thumb','quiet th','thumb'],['tooth','quiet th','tooth'],['three','quiet th','three']],note:'Time the student with the timer tool - can they sort all six in 30 seconds? Say each word out loud together.'},
 {t:'sort',title:'Sound game 2: buzzing or quiet?',lvl:'A2',prompt:'Drag each word to its box. Fast!',cats:['buzzing th','quiet th'],items:[['mother','buzzing th','mother'],['mouth','quiet th','mouth'],['bath','quiet th','bath'],['earth','quiet th','earth'],['together','buzzing th','together'],['weather','buzzing th','weather']],note:'Same game, new words. Beat the last time! Any mistakes: hand on the throat again.'},
 {t:'balloons',title:'Sound game 3: pop the word',words:['father','thumb','mouth','weather'],rounds:4,note:'The word is spoken aloud - student pops the matching balloon. Two buzzing and two quiet th words!'},
 {t:'dragmatch',title:'Verb game 1',prompt:'Drag each picture to its verb.',items:[['fell','to fell'],['weld','to weld'],['explode','to explode']],note:'Student drags, then uses each verb in a sentence about a dangerous job.'},
 {t:'dragmatch',title:'Verb game 2',prompt:'Drag each picture to its verb.',items:[['drown','to drown'],['cavein','to cave in'],['burn','to burn']],note:'Student drags, then acts each verb. You guess! Then swap: you act, they guess.'},
 {t:'memory',title:'Verb memory',prompt:'Find the matching pairs. Say the verb each time.',keys:['repair','catch','mine','fall','inhale','avoid'],note:'The student says the verb when they find a pair. Bonus point if they say it in a sentence!'},
 {t:'quiz',title:'Grammar game: joining words',lvl:'A2',prompt:'Choose the right joining word. Fast answers get more points!',qs:[{q:'"He wears a helmet ___ gloves."',o:['and','but','because','or'],a:0},{q:'"The job is hard, ___ he loves it."',o:['and','but','because','or'],a:1},{q:'"She wears a mask ___ smoke is dangerous."',o:['and','but','because','or'],a:2},{q:'"Would you work on a roof ___ under the ground?"',o:['and','but','because','or'],a:3}],note:'Let the student answer alone. Wrong answer? Ask: adding, a difference, a reason or a choice? Try again together.'},
 {t:'mistake',title:'Find the mistake',lvl:'A2',prompt:'Tap the wrong word in each sentence.',items:[["The roof can falls down.",3,"fall"],["The job is scary or he likes it.",4,"but"],["Do you want a cave but a mine?",5,"or"]],note:'Student taps the mistake and says the full correct sentence aloud.'},
 {t:'unjumble',title:'Build the sentences',lvl:'A2',prompt:'Tap the words in the right order.',items:["Firefighters avoid the smoke","My father repairs roofs in the weather"],note:'Student builds both sentences and reads them aloud. Ask for one more true sentence with and, but, because or or.'},
 {t:'quiz',title:'Star challenge!',lvl:'A2',prompt:'The hardest questions! Four correct answers = full points.',qs:[{q:'Which word has the buzzing th?',o:['bath','weather','three','earth'],a:1},{q:'Which word means "to join metal with heat"?',o:['weld','catch','avoid','mine'],a:0},{q:'Which word means "to breathe in"?',o:['burn','fall','inhale','drown'],a:2},{q:'"Miners check the tunnel ___ it can cave in."',o:['and','but','because','or'],a:2}],note:'The star challenge! Let the student try alone first. Talk about any wrong answer.'},
 {t:'finish',title:'Finish',h:'Review complete!',note:'Celebrate! Give stars for great review work. Tell the student: next lesson is the Unit 7 assessment - they are ready! No homework tonight.'}
]},
{theme:'job',title:'Dangerous Jobs: Unit 7 Assessment',age:'Ages 9 to 11',level:'A2',icon:'check',tags:'Assessment · th sounds · vocabulary · grammar · reading · speaking',blurb:'English for Young Learners · Level 4 · Unit 7 · Lesson 8. The Unit 7 test: five short parts, then stars and feedback.',slides:[
 {t:'intro',title:'The plan',h:'Today you will show',p:'Five short parts. Tap each card and read it out loud.',cards:[['father','1. Sounds: which th?'],['weld','2. Words: match and complete'],['brain','3. Grammar: choose the sentence'],['book','4. Reading: read and answer'],['mic','5. Speaking: tell me about a job']],note:'Read the plan together. Remind them: mistakes are OK, we just want to see what you remember. Keep scores per part (suggest 2 points per part, 10 total).'},
 {t:'intro',title:'Welcome',h:'Welcome to Unit 7 - Quiz Day!',p:'Assessment day. Show what you know - and have fun! Tap a picture!',cards:['check','star','brain','helmet'],note:'Greet the student warmly. Say: today you show me everything from Unit 7! It is not scary - it is five short games. Note their scores on each part for the feedback form.'},
 {t:'mcq',title:'Part 1: th sounds',lvl:'A2',prompt:'Choose the right word.',qs:[{q:'Which word has the buzzing th?',o:['thumb','father','bath','three'],a:1},{q:'Which word has the quiet th?',o:['mother','weather','together','mouth'],a:3},{q:'Which word has the buzzing th?',o:['weather','tooth','earth','three'],a:0},{q:'Which word has the quiet th?',o:['father','bath','mother','weather'],a:1}],note:'Score: 1 point per 2 correct (max 2). Student answers alone - no help this time, but smile and encourage!'},
 {t:'pairs',title:'Part 2a: match the words',prompt:'Tap a word, then its picture.',items:[['weld','weld'],['explode','explode'],['repair','repair'],['drown','drown']],note:'Score: all 4 pairs = 2 points, 3 pairs = 1 point. Say each word together when a pair turns green.'},
 {t:'gap',title:'Part 2b: complete the sentences',lvl:'A2',prompt:'Tap a gap, then tap the right word.',items:[{t:"Miners ___ coal under the ground.",a:"mine"},{t:"Hot fire can ___ your skin.",a:"burn"},{t:"Workers wear a harness so they do not ___.",a:"fall"}],extra:['catch','avoid'],note:'Score: 3 correct = 2 points, 2 correct = 1 point. Student works alone.'},
 {t:'mcq',title:'Part 3: grammar',lvl:'A2',prompt:'Choose the joining word.',qs:[{q:'"The job is hard, ___ it is exciting."',o:['and','but','because','or'],a:1},{q:'"He wears a helmet ___ the roof can fall."',o:['and','but','because','or'],a:2},{q:'"Would you like to be a miner ___ a firefighter?"',o:['and','but','because','or'],a:3},{q:'"She wears a mask ___ gloves."',o:['and','but','because','or'],a:0}],note:'Score: 4 correct = 2 points, 3 correct = 1 point. Student answers alone.'},
 {t:'reading',title:'Part 4a: reading',lvl:'A2',prompt:'Read the text. Tap and highlight all the <b>action words</b> (verbs).',text:"Last summer, Maya's uncle fixed a roof. He climbed a ladder and repaired the tiles, but the weather turned bad. He avoided the wind and came down. Maya wasn't scared - she was proud of him!",targets:['fixed','climbed','repaired','avoided'],good:'These are the four action words!',note:'Score: 4 verbs = 2 points, 3 verbs = 1 point. Student reads aloud first - listen to their reading and note fluency.'},
 {t:'mcq',title:'Part 4b: reading questions',lvl:'A2',prompt:'Read again. Choose the best answer.',qs:[{q:'What did Maya\'s uncle repair?',o:['A boat','A car','Roof tiles','A ladder'],a:2},{q:'How did Maya feel?',o:['Proud','Scared','Angry','Bored'],a:0}],note:'Score: both correct = 2 points, one correct = 1 point. Ask the student to show you the sentence that proves each answer.'},
 {t:'speaking',title:'Part 5: speaking',lvl:'A2',prompt:'Tell me about a dangerous job. Use the ideas to help you.',topic:'Describe a dangerous job you know about.',points:['what the job is','what the worker does','how the worker stays safe','would you do this job, and why'],note:'Score: 2 points for 3+ full sentences with and, but, because or or, 1 point for 2 sentences. Give time to think first. Write down one great sentence they say!'},
 {t:'write',title:'Bonus: short writing',lvl:'A2',prompt:'Write 3 sentences about a dangerous job. Use because!',min:10,ph:'Write your answer here…',note:'Bonus part: 2 extra points for 3 sentences with a correct because-sentence. Check together at the end.'},
 {t:'poll',title:'Feedback',lvl:'A2',prompt:'How did it go? Be honest!',items:['The th sounds were OK.','The reading was OK.','I am happy with my work today.'],note:'Student answers honestly. Talk about anything that was hard - plan to review it in Unit 8 warm-ups.'},
 {t:'finish',title:'Finish',h:'Unit 7 complete!',note:'Celebrate - Unit 7 is finished! Add up the points and give stars. Fill the feedback form: sounds / vocabulary / grammar / reading / speaking scores and one comment.'}
]}
];
})();
