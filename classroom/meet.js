/* Meet-style extras for a live lesson: raise hand, reactions, chat. All travel on the live channel; nothing is stored. */
(function(){
"use strict";
var CR=window.CR,$=CR.$,el=CR.el;
var role=function(){return document.body.classList.contains("student")?"student":"teacher"};
var other=function(){return role()==="student"?"teacher":"student"};
var tile=function(r){return $(r==="teacher"?"#camT":"#camS")};
var send=function(m){CR.liveSend&&CR.liveSend(m)};
var NS="http://www.w3.org/2000/svg";
/* flat original reaction art (fills, not strokes) */
var ART={
 up:'<svg viewBox="0 0 64 64"><path d="M8 28h12v28H8z" fill="#5b7cfa"/><path d="M24 28l12-20c5 0 8 4 6 10l-2 8h14c4 0 7 4 5 8l-6 18c-1 3-4 4-6 4H24z" fill="#ffc83d"/></svg>',
 clap:'<svg viewBox="0 0 64 64"><path d="M14 40l10-22c2-4 8-2 7 3l-3 9 8-10c3-3 8 0 6 4L32 42z" fill="#ffc83d"/><path d="M30 46l14-18c3-3 8 0 6 4l-8 18c-3 7-12 8-18 4z" fill="#f4a21d"/><path d="M10 14l4 6M18 8l2 7M6 24l6 2" stroke="#5b7cfa" stroke-width="3" stroke-linecap="round"/></svg>',
 heart:'<svg viewBox="0 0 64 64"><path d="M32 56C10 40 6 28 8 20c3-10 18-12 24-2 6-10 21-8 24 2 2 8-2 20-24 36z" fill="#ef476f"/><path d="M16 22c1-4 5-6 9-5" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/></svg>'
};
var NAME={up:"Thumbs up",clap:"Clap",heart:"Love it"};
var ICON={
 hand:'<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12"/><path d="M11 11V3.5a1.5 1.5 0 0 1 3 0V12"/><path d="M14 11.5V5.5a1.5 1.5 0 0 1 3 0V13"/><path d="M17 12V8.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1a7 7 0 0 1-5.6-2.8L3.5 15.2a1.6 1.6 0 0 1 2.4-2.1L8 15"/>',
 end:'<path d="M3.5 14.5c5-4.5 12-4.5 17 0l-2 2.6a1.4 1.4 0 0 1-1.8.4l-2.3-1.2a1.4 1.4 0 0 1-.8-1.3v-1.3a10 10 0 0 0-5.6 0v1.3c0 .6-.3 1.1-.8 1.3l-2.3 1.2a1.4 1.4 0 0 1-1.8-.4z"/>',
 chat:'<path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-5.4A8 8 0 1 1 21 12z"/>',
 react:'<circle cx="12" cy="12" r="9"/><path d="M8 14.5a5 5 0 0 0 8 0"/><path d="M9 9.5h.01M15 9.5h.01"/>'
};
CR.ICV&&0;
function icon(k){return '<svg class="ic icv" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+ICON[k]+'</svg>'}
var bar=$(".bar"),mic=$("#cam");
function mk(id,label,k,after){var b=el("button","cbtn live-only");b.id=id;b.type="button";b.setAttribute("aria-label",label);b.title=label;b.innerHTML=icon(k);after.after(b);return b}
var handBtn=mk("handBtn","Raise hand","hand",mic);
var reactBtn=mk("reactBtn","Reactions","react",handBtn);
var chatBtn=mk("chatBtn","Chat with everyone","chat",reactBtn);
var endBtn=mk("endBtn","End lesson","end",chatBtn);endBtn.classList.add("endbtn");
var dot=el("i","udot");dot.hidden=true;chatBtn.append(dot);

/* raise hand */
var hand={teacher:false,student:false};
function showHand(r,on){hand[r]=on;var t=tile(r);if(!t)return;var b=t.querySelector(".handtag");
  if(on&&!b){b=el("button","handtag");b.type="button";b.innerHTML=icon("hand")+"<span>Hand raised</span>";b.title=r===role()?"Lower my hand":"Lower hand";
    b.onclick=function(){if(r===role()){setMine(false)}else{send({t:"hand",lower:true});showHand(r,false)}};t.append(b)}
  if(!on&&b)b.remove();
  if(r===role())handBtn.classList.toggle("on",on)}
function setMine(on){showHand(role(),on);send({t:"hand",on:on})}
handBtn.onclick=function(){setMine(!hand[role()]);CR.sfx&&CR.sfx.tap&&CR.sfx.tap()};

/* reactions */
var pop=el("div","reactpop");pop.hidden=true;
Object.keys(ART).forEach(function(k){var b=el("button");b.type="button";b.setAttribute("aria-label",NAME[k]);b.title=NAME[k];b.innerHTML=ART[k];b.onclick=function(){pop.hidden=true;fly(role(),k);send({t:"react",k:k})};pop.append(b)});
document.body.append(pop);
reactBtn.onclick=function(e){e.stopPropagation();pop.hidden=!pop.hidden;if(!pop.hidden){var r=reactBtn.getBoundingClientRect();pop.style.left=Math.max(6,r.left+r.width/2-pop.offsetWidth/2)+"px";pop.style.bottom=(window.innerHeight-r.top+8)+"px"}};
document.addEventListener("click",function(e){if(!pop.hidden&&!pop.contains(e.target))pop.hidden=true});
function fly(r,k){var t=tile(r);if(!t||!ART[k])return;var s=el("span","flyreact");s.innerHTML=ART[k];s.style.left=(18+Math.random()*50)+"%";t.append(s);setTimeout(function(){s.remove()},2600)}

/* chat */
var panel=el("div","chatpanel");panel.hidden=true;
panel.innerHTML='<div class="chead"><b>Chat</b><button type="button" class="cclose" aria-label="Close chat">&times;</button></div><div class="clist" role="log" aria-live="polite"></div><form class="cform"><input type="text" maxlength="300" placeholder="Type a message" aria-label="Message"><button type="submit">Send</button></form>';
document.body.append(panel);
var list=panel.querySelector(".clist"),inp=panel.querySelector("input"),count=0;
function addMsg(who,text,mine){var d=el("div","cmsg"+(mine?" mine":""));var n=el("small");n.textContent=mine?"You":(who==="teacher"?"Teacher":"Student");var p=el("span");p.textContent=text;d.append(n,p);list.append(d);while(list.children.length>100)list.firstChild.remove();list.scrollTop=list.scrollHeight}
panel.querySelector("form").onsubmit=function(e){e.preventDefault();var t=inp.value.trim().slice(0,300);if(!t)return;inp.value="";addMsg(role(),t,true);send({t:"chat",text:t})};
panel.querySelector(".cclose").onclick=function(){panel.hidden=true};
/* keep the chat beside the video tiles, never on top of them */
function dock(){if(panel.hidden)return;var sd=document.querySelector(".side"),r=sd&&sd.getBoundingClientRect(),W=window.innerWidth;panel.style.right="";if(r&&r.width>0&&r.left>W*0.45){panel.style.right=(W-r.left+10)+"px"}}
window.addEventListener("resize",dock);
chatBtn.onclick=function(e){e.stopPropagation();panel.hidden=!panel.hidden;dock();if(!panel.hidden){dot.hidden=true;setTimeout(function(){inp.focus()},30);list.scrollTop=list.scrollHeight}};

/* end / leave (Meet's red hang-up button) */
function refreshEnd(){var t=role()==="teacher";endBtn.title=endBtn.ariaLabel=t?"End lesson":"Leave lesson";endBtn.setAttribute("aria-label",endBtn.title)}
refreshEnd();new MutationObserver(refreshEnd).observe(document.body,{attributes:true,attributeFilter:["class"]});
endBtn.onclick=function(e){e.stopPropagation();var t=role()==="teacher";
  var s=CR.openModal('<h2>'+(t?"End the lesson?":"Leave the lesson?")+'</h2><div class="livebox"><small>'+(t?"This ends the lesson for everyone. Your student will see that the lesson has ended and the video will close.":"You can come back any time with the same link.")+'</small><div class="row2"><button class="cta endyes" type="button">'+(t?"End lesson":"Leave")+'</button><button class="cta ghost endno" type="button">'+(t?"Keep teaching":"Stay")+'</button></div></div>');
  s.querySelector(".endno").onclick=CR.closeModal2;
  s.querySelector(".endyes").onclick=function(){CR.closeModal2();CR.endLive&&CR.endLive(t?"end":"leave")}};
var sc;
CR.showEnded=function(why,r){
  if(sc)return;sc=el("div","endscreen");sc.setAttribute("role","alertdialog");sc.setAttribute("aria-live","assertive");
  var T,P;
  if(why==="ended"){T="Your teacher ended the lesson";P="Thank you for learning today. See you next time!"}
  else if(why==="leave"){T="You left the lesson";P="You can rejoin with the same link."}
  else{T="Lesson ended";P="Nice work today. Your student has been told."}
  sc.innerHTML='<div class="endcard"><div class="endic">'+icon("end")+'</div><h2></h2><p></p><div class="row2"><button class="cta rj" type="button">Rejoin lesson</button><button class="cta ghost bk" type="button">Back to classroom</button></div></div>';
  sc.querySelector("h2").textContent=T;sc.querySelector("p").textContent=P;
  sc.querySelector(".rj").onclick=function(){location.reload()};
  sc.querySelector(".bk").onclick=function(){var u=new URL(location.href);u.search="";u.hash="";location.href=u.toString()};
  document.body.append(sc);sc.querySelector(".rj").focus();
};
/* incoming */
CR.onLive=function(m){
  if(m.t==="hand"){if(m.lower){showHand(role(),false);return}showHand(m.from,!!m.on);if(m.on&&role()==="teacher"){CR.toast("Student raised a hand");CR.sfx&&CR.sfx.tap&&CR.sfx.tap()}return}
  if(m.t==="left"){CR.toast("Student left the lesson");return}
  if(m.t==="react"){fly(m.from,m.k);return}
  if(m.t==="chat"){addMsg(m.from,String(m.text||"").slice(0,300),false);if(panel.hidden){dot.hidden=false;CR.toast((m.from==="teacher"?"Teacher":"Student")+": "+String(m.text||"").slice(0,60))}return}
};
/* a fresh peer: tell them if my hand is up */
CR.meetHello=function(){if(hand[role()])send({t:"hand",on:true})};
})();
