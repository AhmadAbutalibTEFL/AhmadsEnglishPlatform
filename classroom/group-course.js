/* Shared rendering adapter for the public first EST lesson; does not load locked course bundles or account pages. */
(function(){
  'use strict';
  let pane,content,controls,teacher,send,last='',snap=null,scrollTimer=0,rendering=false,measureUntil=0,latest=null,loadState='pending';
  const lesson=()=>window.estPath?.lessons?.central;
  const mk=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
  // Course paragraphs contain inline formatting. Keep text and these formatting tags only.
  function formatted(parent,value){
    if(typeof value!=='string')return;
    const parsed=new DOMParser().parseFromString(value,'text/html').body;
    function add(to,from){for(const part of from.childNodes){if(part.nodeType===3)to.append(document.createTextNode(part.data));else if(part.nodeType===1){if(['B','STRONG','I','EM','BR','U','SUP','SUB','CODE'].includes(part.tagName)){const e=mk(part.tagName.toLowerCase());add(e,part);to.append(e);}else add(to,part);}}}
    add(parent,parsed);
  }
  function button(text,fn){const e=mk('button',text,'group-button');e.type='button';e.onclick=fn;return e;}
  function paragraph(parent,text,kind){const e=mk('p','',kind);formatted(e,text);parent.append(e);}
  function passage(parent,text){const p=mk('blockquote','','group-passage');p.append(mk('span','Reading passage','group-eyebrow'));paragraph(p,text);parent.append(p);}
  function number(n){return String(n).padStart(2,'0');}
  function rail(names,step){
    const list=mk('ol','','group-course-rail');list.setAttribute('aria-label','Lesson sections');
    names.forEach((name,i)=>{
      const item=mk('li');const node=teacher?button('',()=>send({t:'est-step',step:i})):mk('span');
      node.classList.add('group-step');node.classList.toggle('group-step-current',step===i);
      if(teacher)node.setAttribute('aria-pressed',String(step===i));else if(step===i)node.setAttribute('aria-current','step');
      const badge=mk('span',number(i+1),'group-step-number');badge.setAttribute('aria-hidden','true');
      node.append(badge,mk('span',name,'group-step-name'));item.append(node);list.append(item);
    });controls.append(list);
  }
  function choices(parent,obj,answer){
    if(!obj?.c)return;
    if(obj.passage)passage(parent,obj.passage);
    if(obj.q)parent.append(mk('h3',obj.q));
    const choicesList=mk('div','','group-answer-list');
    obj.c.forEach((entry,i)=>{
      const e=teacher?button('',()=>send({t:'est-answer',answer:i})):mk('div');
      e.classList.add('group-course-choice');e.classList.toggle('group-selected',answer===i);
      if(teacher)e.setAttribute('aria-pressed',String(answer===i));
      e.append(mk('span',String.fromCharCode(65+i)+'.','group-choice-letter'),mk('span',entry,'group-choice-text'));
      choicesList.append(e);
    });parent.append(choicesList);
    if(answer!==null&&typeof obj.a==='number'){
      const e=mk('p',answer===obj.a?'Correct':'Not quite','group-course-result');
      const why=Array.isArray(obj.why)?obj.why[answer]:obj.why;if(typeof why==='string')e.append(' · '+why.replace(/^(Correct|Incorrect)\.\s*/,''));parent.append(e);
    }
  }
  function build(est){
    const l=lesson();content.replaceChildren();controls.replaceChildren();
    if(!l||l.locked){content.append(mk('p',loadState==='pending'?'Loading the public EST lesson…':'The public EST lesson is not available.'));return;}
    const names=['Lesson','Top tips','Worked example','Quick check','Practice'];
    rail(names,est.step);
    const hero=mk('header','','group-course-hero');
    const meta=mk('div','','group-course-meta');meta.append(mk('span','EST READING','group-course-tag'),mk('span',`Unit ${l.unit} · ${names[est.step]||'Lesson'}`,'group-course-step-label'));
    hero.append(meta,mk('h2',l.title),mk('p','PassMyEnglish · Shared lesson','group-course-kicker'));content.append(hero);
    if(est.step===0){
      paragraph(content,l.lead,'group-course-lead');
      l.article.forEach((part,i)=>{
        const box=mk('section','','group-article');const open=est.open.includes(i);
        const heading=teacher?button('',()=>send({t:'est-toggle',item:i})):mk('h3');
        heading.classList.add('group-article-title');
        const marker=mk('span',number(i+1),'group-article-number');marker.setAttribute('aria-hidden','true');heading.append(marker,mk('span',part.h));
        if(teacher){heading.setAttribute('aria-expanded',String(open));const glyph=mk('span',open?'−':'+','group-article-toggle');glyph.setAttribute('aria-hidden','true');heading.append(glyph);}
        box.classList.toggle('group-article-open',open);box.append(heading);
        if(open){(part.p||[]).forEach(p=>paragraph(box,p));
          if(part.list?.length){const list=mk('ul');part.list.forEach(line=>{const li=mk('li');formatted(li,line);list.append(li)});box.append(list);}
          if(part.steps?.length){const list=mk('ol');part.steps.forEach(([title,body])=>{const li=mk('li');li.append(mk('b',title+'. '));formatted(li,body);list.append(li)});box.append(list);}}
        content.append(box);
      });
      content.append(mk('h3','Your turn'));choices(content,l.yourTurn,est.answer);
    }else if(est.step===1){
      const list=mk('ol','','group-method');(l.tips||[]).forEach(t=>{const item=mk('li');const text=mk('span');formatted(text,t);item.append(text);list.append(item);});content.append(list);
    }else if(est.step===2){
      const w=l.worked||{};
      if(w.passage)passage(content,w.passage);
      if(w.q)content.append(mk('h3',w.q));
      for(const k of ['model','answer','why','explain','analysis'])if(typeof w[k]==='string')paragraph(content,w[k]);
      const list=mk('ol','','group-method');for(const step of (w.steps||[])){const item=mk('li'),text=mk('span');formatted(text,Array.isArray(step)?step.join(' '):step);item.append(text);list.append(item);}content.append(list);
      if(w.c?.length)choices(content,{...w,passage:null,q:null},est.answer);
    }else if(est.step===3){
      const q=l.quick||{};
      if(q.html)paragraph(content,q.html);
      const list=mk('ol','','group-method');for(const [title,body] of (q.steps||[])){const item=mk('li'),text=mk('span');text.append(mk('strong',title+' · '));formatted(text,body);item.append(text);list.append(item);}content.append(list);
    }else{
      const bank=(l.bank||[]).map(id=>window.estPath.questions?.[id]).filter(Boolean);
      const n=Math.min(est.practice??0,bank.length-1);
      if(n>=0){content.append(mk('h3',`Practice · ${n+1} of ${bank.length}`));choices(content,bank[n],est.answer);
        if(teacher&&n>0)content.append(button('Previous question',()=>send({t:'est-practice',item:n-1})));
        if(teacher&&n+1<bank.length)content.append(button('Next question',()=>send({t:'est-practice',item:n+1})));
      }
    }
    if(l.credit)content.append(mk('p',l.credit,'group-course-kicker'));
  }
  function render(s,paused){
    if(!pane||!s)return;
    latest=[s,paused];
    if(s.board!=='est') {pane.hidden=true;return;}
    pane.hidden=false;const est=s.est;snap=est;
    const signature=JSON.stringify([est.step,est.open,est.answer,est.practice]);
    const changed=signature!==last;
    if(changed){const y=content.scrollTop;last=signature;rendering=true;build(est);content.scrollTop=y;rendering=false;}
    const max=content.scrollHeight-content.clientHeight;
    // Update following browsers from the retained checkpoint; avoid a scroll echo from a remote render.
    if(!teacher||paused||changed||Date.now()>measureUntil){
      const target=(est.scroll||0)*Math.max(0,max);if(Math.abs(content.scrollTop-target)>2){rendering=true;content.scrollTop=target;requestAnimationFrame(()=>{rendering=false;});}
    }
    controls.inert=!!paused;content.classList.toggle('group-passive',!teacher||!!paused);
  }
  function mount(isT,fn){
    teacher=isT;send=fn;
    const script=mk('script');script.src='../est-path-data.js?v=group1';
    script.addEventListener('load',()=>{loadState='ready';last='';if(latest)render(...latest)});
    script.addEventListener('error',()=>{loadState='failed';last='';if(latest)render(...latest)});
    document.head.append(script);pane=mk('section','','group-course');pane.hidden=true;pane.setAttribute('aria-label','Shared EST course');
    controls=mk('div','','group-course-controls');content=mk('article','','group-course-content');pane.append(controls,content);
    document.querySelector('#slidebody').append(pane);
    if(teacher)content.addEventListener('scroll',()=>{if(rendering||!snap)return;measureUntil=Date.now()+1100;clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>{send({t:'est-scroll',scroll:Math.max(0,Math.min(1,content.scrollTop/((content.scrollHeight-content.clientHeight)||1)))});},130)});
  }
  window.CR_GROUP_COURSE={mount,render};
})();
