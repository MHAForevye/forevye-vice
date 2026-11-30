// Mobil dokunmatik kontroller: direksiyon, gaz, fren, in/bin, yürüme joystick'i (çoklu dokunma destekli)
(()=>{
const root=document.documentElement,ptr=new Map(),joy=document.getElementById('joy'),knob=document.getElementById('knob');
let joyId=null;
const TC=window.TC={steer:0,gas:false,brake:false,nos:false,run:false,jump:false,jx:0,jy:0,onAct:null,
  reset(){ptr.clear();joyId=null;apply();setKnob(0,0)}};
const isTouch=()=>'ontouchstart' in window||navigator.maxTouchPoints>0;
if(isTouch())root.classList.add('touch');
if(document.fullscreenEnabled||document.webkitFullscreenEnabled)root.classList.add('fs-ok');
function apply(){const v=[...ptr.values()];
  TC.steer=(v.includes('right')?1:0)-(v.includes('left')?1:0);TC.gas=v.includes('gas');TC.brake=v.includes('brake');TC.nos=v.includes('nos');TC.run=v.includes('run');TC.jump=v.includes('jump');
  document.querySelectorAll('[data-hold]').forEach(el=>el.classList.toggle('on',v.includes(el.dataset.hold)))}
function setKnob(x,y){TC.jx=x;TC.jy=y;const R=joy.clientWidth*.32;knob.style.transform='translate('+x*R+'px,'+y*R+'px)'}
function joyMove(e){const r=joy.getBoundingClientRect(),R=r.width*.32;
  let x=(e.clientX-(r.left+r.width/2))/R,y=(e.clientY-(r.top+r.height/2))/R;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}setKnob(x,y)}
const holdAt=(x,y)=>{const el=document.elementFromPoint(x,y);return el&&el.closest?el.closest('[data-hold]'):null};
function fullscreen(){const d=document,el=root;
  if(d.fullscreenElement||d.webkitFullscreenElement)(d.exitFullscreen||d.webkitExitFullscreen).call(d);
  else{const p=(el.requestFullscreen||el.webkitRequestFullscreen).call(el);if(p&&p.catch)p.catch(()=>{})}}
addEventListener('pointerdown',e=>{
  if(e.pointerType=='touch'&&!root.classList.contains('touch'))root.classList.add('touch');
  const t=e.target;if(!t.closest)return;
  if(t.closest('#joy')){joyId=e.pointerId;joyMove(e);e.preventDefault();return}
  const tap=t.closest('[data-tap]');
  if(tap){e.preventDefault();const k=tap.dataset.tap;if(k=='act'&&TC.onAct)TC.onAct();else if(TC.onTap)TC.onTap(k);return}
  const h=t.closest('[data-hold]');if(h){ptr.set(e.pointerId,h.dataset.hold);apply();e.preventDefault()}
},{passive:false});
// Parmak butondan butona kaydırılabilir (sol→sağ, gaz→fren)
addEventListener('pointermove',e=>{
  if(e.pointerId===joyId){joyMove(e);return}
  if(!ptr.has(e.pointerId))return;
  const h=holdAt(e.clientX,e.clientY),a=h?h.dataset.hold:'-';
  if(a!==ptr.get(e.pointerId)){ptr.set(e.pointerId,a);apply()}
},{passive:false});
// Tam ekran isteği dokunmada pointerup'ta yapılmalı (tarayıcı kuralı)
addEventListener('pointerup',e=>{const t=e.target;if(t.closest&&t.closest('[data-tap="fs"]'))fullscreen()});
function end(e){if(e.pointerId===joyId){joyId=null;setKnob(0,0)}if(ptr.delete(e.pointerId))apply()}
addEventListener('pointerup',end);addEventListener('pointercancel',end);
addEventListener('blur',()=>TC.reset());
document.addEventListener('visibilitychange',()=>{if(document.hidden)TC.reset()});
// Kaydırma, yakınlaştırma, uzun basma menüsü ve çift dokunma zoom'unu engelle
['touchstart','touchmove','touchend'].forEach(ev=>document.addEventListener(ev,e=>{if(e.cancelable)e.preventDefault()},{passive:false}));
['gesturestart','gesturechange','contextmenu','dblclick','selectstart'].forEach(ev=>document.addEventListener(ev,e=>e.preventDefault()));
})();
