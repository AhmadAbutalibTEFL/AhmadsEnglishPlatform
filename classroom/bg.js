/* Virtual backgrounds for the live video lesson, through Daily's built-in video processor.
   Desktop browsers only (Daily gates this: Chrome 77+, Firefox 97+, Safari 15.4+, WebGL2);
   CRBG.supported() is the single check the UI uses, so phones and old browsers never see the control.
   Self-contained on purpose: video.js wires the buttons, this module only knows the call object. */
(function(){
"use strict";
var CHOICES=[
  {id:"off",     label:"No background"},
  {id:"blur",    label:"Blur"},
  {id:"library", label:"Library", img:"img/bg-library.jpg"},
  {id:"studio",  label:"Studio",  img:"img/bg-studio.jpg"}
];
function supported(){
  try{return !!(window.DailyIframe&&DailyIframe.supportedBrowser&&DailyIframe.supportedBrowser().supportsVideoProcessing)}
  catch(e){return false}
}
function saved(){
  try{var s=localStorage.getItem("cr.bg");return CHOICES.some(function(c){return c.id===s})?s:"off"}
  catch(e){return "off"}
}
function payload(id){
  if(id==="blur")return{type:"background-blur",config:{strength:1}};
  var c=CHOICES.filter(function(x){return x.id===id&&x.img})[0];
  if(c)return{type:"background-image",config:{source:new URL(c.img,location.href).href}};
  return{type:"none"};
}
/* Applies the choice to the live call and remembers it. Without a call object it only
   remembers the choice; video.js applies the saved choice when the video lesson starts. */
function apply(call,id){
  try{localStorage.setItem("cr.bg",id)}catch(e){}
  if(!call)return Promise.resolve(true);
  return call.updateInputSettings({video:{processor:payload(id)}}).then(function(){return true},function(){return false});
}
window.CRBG={CHOICES:CHOICES,supported:supported,saved:saved,payload:payload,apply:apply};
})();
