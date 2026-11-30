(()=>{
const cv=document.getElementById('c'),g=cv.getContext('2d'),probe=document.getElementById('safe'),TC=window.TC;
const fxCanvas=document.createElement('canvas'),fxCtx=fxCanvas.getContext('2d',{alpha:false});
const root=document.documentElement,body=document.body,actBtn=document.getElementById('act'),actL=document.getElementById('actL'),muBtn=document.getElementById('mu'),fireLabel=document.querySelector('#fire span');
let W,H,S,DPR=1,safe={t:0,b:0,l:0,r:0};
function resize(){W=innerWidth;H=innerHeight;DPR=Math.min(2,window.devicePixelRatio||1);
cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);fxCanvas.width=cv.width;fxCanvas.height=cv.height;cv.style.width=W+'px';cv.style.height=H+'px';
S=Math.min(H/760,W/560);
const cs=getComputedStyle(probe);safe={t:parseFloat(cs.paddingTop)||0,b:parseFloat(cs.paddingBottom)||0,l:parseFloat(cs.paddingLeft)||0,r:parseFloat(cs.paddingRight)||0}}
addEventListener('resize',resize);addEventListener('orientationchange',()=>setTimeout(resize,250));
if(window.visualViewport)visualViewport.addEventListener('resize',resize);
resize();
const touchUI=()=>root.classList.contains('touch');
const L=CFG.lane,half=L*CFG.lanes/2,lim=half+10,laneX=i=>-half+L*(i+.5);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a);
const keys={},P=[],K=[],lk=[null,null],GR=[0,170,360,580,830,1150];
let Kcursor=0,saveCash=0;
const projectedInterior=[];
const impactMarks=[];
let shotFeedback={t:0,hit:false,label:''},shotTrace=null,gunRecoil=0,walkCameraLift=0,interiorLookPitch=0,interiorImpactT=0,interiorImpactHit=false;
let state='play',mode='drive',shake=0,best=0,dist=0,bonus=0,score=0,newBest=false,camX=0,camY=0,camZ=1,camLA=0,zz=1,shx=0,shy=0,
overAt=0,crashT=0,paused=false,muted=false,tm=0,combo=0,comboT=0,pop=null,nos=1,nosOn=false,steerSm=0,gear=0,rpm=0,skid=false,gpAct=0,nb=0,night=0,coins=[],cn=0,topV=0,mile=0,skin=0,garageHit=[],garageStartHit=null;
try{best=+localStorage.getItem('tr_best')||0;saveCash=Math.max(0,+localStorage.getItem('tr_money')||0)}catch(e){}
try{const saved=localStorage.getItem('tr_car');skin=saved!==null?Math.max(0,Math.min(9,+saved||0)):Math.min(4,+localStorage.getItem('tr_skin')||0);muted=localStorage.getItem('tr_mute')=='1'}catch(e){}
function saveMute(){try{localStorage.setItem('tr_mute',muted?1:0)}catch(e){}}
function applyCarSkin(o){const model=Sprites.garageCars[skin]||Sprites.garageCars[0];o.s=model.sprite;o.w=model.sprite.width/2-8;o.h=model.sprite.height/2-8}
function setSkin(i){skin=(i+Sprites.garageCars.length)%Sprites.garageCars.length;if(car)applyCarSkin(car);try{localStorage.setItem('tr_car',skin)}catch(e){}}
function startGame(){state='play';car.v=260;clearInput()}
// ---------- Ses (WebAudio, dosyasız): motor + vites, rüzgâr, nitro, fren, kaza ----------
let AC,eo,eo2,ef,eg,nf,ng,sirenOsc,sirenGain;
function audioInit(){try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();
  eo=AC.createOscillator();eo2=AC.createOscillator();ef=AC.createBiquadFilter();eg=AC.createGain();eo.type='sawtooth';eo2.type='square';ef.type='lowpass';eg.gain.value=0;
  eo.connect(ef);eo2.connect(ef);ef.connect(eg);eg.connect(AC.destination);eo.start();eo2.start();
  const b=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const s=AC.createBufferSource();s.buffer=b;s.loop=true;nf=AC.createBiquadFilter();nf.type='bandpass';ng=AC.createGain();ng.gain.value=0;s.connect(nf);nf.connect(ng);ng.connect(AC.destination);s.start();
  sirenOsc=AC.createOscillator();sirenGain=AC.createGain();sirenOsc.type='square';sirenGain.gain.value=0;sirenOsc.connect(sirenGain);sirenGain.connect(AC.destination);sirenOsc.start();
  }if(AC.state==='suspended')AC.resume();}catch(e){AC=null}}

function sfx(dt){if(!AC||!eg)return;const t=AC.currentTime,on=!paused&&!muted&&state!='over'&&state!='title',drv=mode=='drive'&&state=='play',thr=drv&&(keys.ArrowUp||keys.KeyW||TC.gas)?1:0;
nb*=Math.exp(-dt*5);
const f=45+rpm*80+gear*9+(nosOn?18:0);eo.frequency.setTargetAtTime(f,t,.05);eo2.frequency.setTargetAtTime(f*.5,t,.05);ef.frequency.setTargetAtTime(380+rpm*700+thr*300,t,.08);
eg.gain.setTargetAtTime(on?(drv?.05+.045*thr+.03*rpm:state=='crash'?.02:.012):0,t,.06);
const wind=drv?clamp(car.v/1300,0,1)*.06:0;
ng.gain.setTargetAtTime(on?wind+(nosOn?.12:0)+(skid?.09:0)+nb:0,t,.05);
nf.frequency.setTargetAtTime(skid?1700:nosOn?600:250+car.v*.5,t,.08);if(sirenGain&&sirenOsc){const sirenOn=on&&wanted>0;sirenGain.gain.setTargetAtTime(sirenOn?.018*Math.min(1,wanted/2):0,t,.12);sirenOsc.frequency.setTargetAtTime(620+180*Math.sin(t*5.2),t,.05)}}
function blip(){if(!AC||muted||paused)return;try{const t=AC.currentTime,o=AC.createOscillator(),q=AC.createGain();o.type='square';o.frequency.setValueAtTime(880,t);o.frequency.setValueAtTime(1320,t+.06);
q.gain.setValueAtTime(.06,t);q.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(q);q.connect(AC.destination);o.start(t);o.stop(t+.17)}catch(e){}}
function gunSfx(){if(!AC||muted||paused)return;try{const t=AC.currentTime,o=AC.createOscillator(),q=AC.createGain(),hi=AC.createOscillator(),hq=AC.createGain();o.type='triangle';o.frequency.setValueAtTime(118,t);o.frequency.exponentialRampToValueAtTime(42,t+.13);q.gain.setValueAtTime(.14,t);q.gain.exponentialRampToValueAtTime(.001,t+.15);o.connect(q);q.connect(AC.destination);hi.type='square';hi.frequency.setValueAtTime(1700,t);hi.frequency.exponentialRampToValueAtTime(260,t+.028);hq.gain.setValueAtTime(.045,t);hq.gain.exponentialRampToValueAtTime(.001,t+.035);hi.connect(hq);hq.connect(AC.destination);o.start(t);hi.start(t);o.stop(t+.16);hi.stop(t+.04)}catch(e){}}
// ---------- Parçacıklar ----------
const pt=o=>{if(P.length<320){o.m=o.l;P.push(o)}};
const smoke=(x,y,a,r)=>pt({x,y,vx:rnd(-12,12),vy:rnd(-6,6),l:rnd(.5,.9),r:r||4,gr:16,a:a||.3,k:0});
const sparks=(x,y,s)=>{for(let i=0;i<6;i++)pt({x,y:y+rnd(-20,20),vx:-s*rnd(20,120),vy:rnd(-260,60)-car.v*.3,l:rnd(.15,.35),k:1})};
function debris(x,y){for(let i=0;i<24;i++)pt({x:x+rnd(-14,14),y:y+rnd(-30,30),vx:rnd(-240,240),vy:rnd(-320,120)-car.v*.3,l:rnd(.5,1.2),k:3,c:i%3?'#2b9bc4':'#d9dcde'});
for(let i=0;i<10;i++)smoke(x+rnd(-12,12),y+rnd(-20,20),.5,8)}
// ---------- Araçlar / trafik ----------
const hs=n=>{n=Math.sin(n*127.1+311.7)*43758.5453;return n-Math.floor(n)};
const mkV=(s,x,y,v)=>({k:s,s:Sprites[s],x,y,v,ang:0,yaw:0,vx:0,spin:0,w:Sprites[s].width/2-8,h:Sprites[s].height/2-8,tx:x,nx:x,sig:0,sigT:0,lt:rnd(2,7),nm:0,br:0});
const TYPES=['red','white','dark','grey','white','truck','truckRed'];
let car,ped,npcs,spawnT,pedHitT=0;
let buildings=WorldData.makeBuildings(lim),currentBuilding=null,inside=null,lastJumpHeld=false,bankStates={};
const pat={grass:g.createPattern(Sprites.grassTile,'repeat'),road:g.createPattern(Sprites.roadTile,'repeat')};
function reset(){car=mkV('player',laneX(2),0,260);applyCarSkin(car);ped={x:0,y:0,a:0,vx:0,vy:0,ph:0,sp:0,jumpT:0,jumpDuration:.72,jumpH:0,jumpVx:0};currentBuilding=null;inside=null;lastJumpHeld=false;npcs=[];coins=[];pedHitT=0;cn=topV=mile=0;P.length=K.length=0;lk[0]=lk[1]=null;spawnT=0;
state='play';mode='drive';dist=bonus=score=0;shake=0;camX=camY=camLA=0;camZ=1;walkCameraLift=0;interiorLookPitch=0;shotTrace=null;shotFeedback={t:0,hit:false,label:''};gunRecoil=0;interiorImpactT=0;interiorImpactHit=false;impactMarks.length=0;combo=comboT=0;pop=null;nos=1;steerSm=0;crashT=0;paused=false;newBest=false;Kcursor=0;guards=[];people=[];police=[];wanted=0;escapeProgress=0;carriedCash=0;bagCount=0;bankStates={};securityAlarm=false;vaultLootRemaining=0;weapon='fists';selectedBag=0;ammo=33;playerHealth=100;carHealth=100;damageFlash=0;slowAim=0;shotCooldown=0;punchCooldown=0;guardHitCooldown=0;wheel=false;wheelPage='main';vaultBroken=false;vaultProgress=0;clearInput();
for(let i=0;i<6;i++)spawn(-300-i*260,false)}
function spawn(y,fast){const lv=Math.min(1,dist/8000),x=laneX((Math.random()*CFG.lanes)|0);
if(npcs.some(n=>Math.abs(n.x-x)<L*.6&&Math.abs(n.y-y)<260))return;
const k=Math.random()<.055?'police':TYPES[(Math.random()*TYPES.length)|0],n=mkV(k,x,y,fast?rnd(600,750)+lv*150:rnd(200,520)+lv*140);
if(k.startsWith('truck')){n.v*=.8;n.lt=1e9}npcs.push(n)}
function spawnCoins(y){const x=laneX((Math.random()*CFG.lanes)|0),n=4+((Math.random()*4)|0);
if(npcs.some(b=>Math.abs(b.x-x)<L*.6&&Math.abs(b.y-y)<400))return;for(let i=0;i<n;i++)coins.push({x,y:y-i*64,t:Math.random()*6})}
// Trafik yapay zekası: öndekini takip, sinyal verip şerit değiştirme
function npcAI(n,dt){n.br=Math.max(0,n.br-dt);
if(n.sig){n.sigT-=dt;if(n.sigT<=0){n.tx=n.nx;n.sig=0;n.lt=rnd(5,12)}}
else{n.lt-=dt;if(n.lt<=0){n.lt=rnd(3,8);const d=Math.random()<.5?-1:1,li=Math.round((n.tx+half)/L-.5)+d;
if(li>=0&&li<CFG.lanes){const nx=laneX(li);
if(!npcs.some(b=>b!==n&&Math.abs(b.x-nx)<L*.6&&Math.abs(b.y-n.y)<(b.h+n.h)/2+130)&&!(mode=='drive'&&Math.abs(car.x-nx)<L*.6&&Math.abs(car.y-n.y)<300)){n.sig=d;n.nx=nx;n.sigT=.9}}}}
n.x+=(n.tx-n.x)*Math.min(1,dt*2.4);n.ang=clamp((n.tx-n.x)*.011,-.22,.22)}
const nearCar=()=>Math.hypot(ped.x-car.x,ped.y-car.y)<80;
function nearestNPC(){let best=null,bd=72;for(const n of npcs){const d=Math.hypot(ped.x-n.x,ped.y-n.y);if(d<bd){best=n;bd=d}}return best}
function nearestBuilding(){let best=null,bd=82;for(const b of buildings){const d=Math.hypot(ped.x-b.door.x,ped.y-b.door.y);if(d<bd){best=b;bd=d}}return best}
function nearestInteriorProp(){if(!inside)return null;let best=null,bd=1.65;for(const o of inside.props){const d=Math.hypot(inside.x-o.x,inside.y-o.y);if(d<bd&&interiorLOS(inside.x,inside.y,o.x,o.y)){best=o;bd=d}}return best}
function enterBuilding(b){currentBuilding=b;inside=WorldData.createInterior(b);inside.x=inside.entrance.x;inside.y=inside.entrance.y;inside.yaw=0;mode='interior';spawnInteriorNPCs();const bs=bankStates[b.id];securityAlarm=!!(bs&&bs.alarm);vaultBroken=!!(bs&&bs.open);vaultProgress=bs?bs.progress||0:0;vaultLootRemaining=bs?bs.loot||0:0;clearInput();pop={t:1.8,s:b.name+'  •  İÇERİ GİRDİN'};blip()}
function exitBuilding(){if(!currentBuilding)return;const b=currentBuilding;storeBankState();ped.x=b.door.x-b.side*24;ped.y=b.door.y;ped.vx=ped.vy=ped.sp=0;ped.jumpT=ped.jumpH=0;inside=null;currentBuilding=null;mode='walk';clearInput();pop={t:1.35,s:'DIŞARI ÇIKTIN'};blip()}
function toggle(){if(state!='play'||paused)return;
if(mode=='interior'){
  if(inside&&Math.hypot(inside.x-inside.entrance.x,inside.y-inside.entrance.y)<1.65){exitBuilding();return}
  if(vaultBroken){pickCash();return}const prop=nearestInteriorProp();if(prop){pop={t:1.35,s:prop.label.toLocaleUpperCase('tr-TR')+'  •  İNCELEDİN'};blip()}return;
}
if(mode=='drive'&&car.v<CFG.exitSpeed){mode='walk';car.vx=0;steerSm=0;const side=car.x>=0?1:-1;ped.x=car.x+side*(car.w/2+16);ped.y=car.y+car.h*.1;ped.vx=ped.vy=ped.sp=0;ped.a=side*1.2;ped.jumpT=ped.jumpH=0}
else if(mode=='walk'){
  const building=nearestBuilding();if(building){enterBuilding(building);return}
  const target=nearestNPC();if(target){if(!target.windowBroken){target.windowBroken=true;target.v=0;target.br=1.2;target.sig=0;debris(target.x,target.y);pop={t:1.5,s:'CAM KIRILDI! TEKRAR E: ARACA BİN'};nb=.35;try{navigator.vibrate&&navigator.vibrate(90)}catch(e){}}else{const idx=npcs.indexOf(target);if(idx>=0)npcs.splice(idx,1);if(carriedCash>0)saveCashOnVehicle();car=target;carHealth=100;if(car.k!=='police')applyCarSkin(car);else{car.s=Sprites.police;car.w=Sprites.police.width/2-8;car.h=Sprites.police.height/2-8;}car.v=0;car.vx=0;car.ang=car.yaw=0;car.spin=0;car.nm=0;mode='drive';steerSm=0;ped.vx=ped.vy=0;lk[0]=lk[1]=null;pop={t:1.5,s:'ARACI ELE GEÇİRDİN!'};blip()}}
  else if(nearCar()){mode='drive';car.v=Math.min(car.v,60);ped.vx=ped.vy=0;if(carriedCash>0)saveCashOnVehicle()}}
}
function tryJump(dx){
  if(mode!=='walk'||ped.jumpT>0||Math.abs(dx)<.2)return false;
  const edge=lim+10,dir=Math.sign(dx),side=ped.x>edge?1:ped.x< -edge?-1:(dir>0?1:-1),barrier=side*edge;
  const d=Math.abs(ped.x-barrier);
  // Zıplama yalnızca karakterin önündeki demirlik hedeflenebiliyorsa başlar.
  if(d>58||Math.sign(barrier-ped.x)!==dir)return false;
  ped.jumpT=ped.jumpDuration=.72;ped.jumpVx=dir*(d+24)/ped.jumpDuration;ped.jumpH=0;ped.vx=ped.vy=0;
  pop={t:.8,s:'DEMİRLİĞİN ÜZERİNDEN ATLADIN'};blip();
  try{navigator.vibrate&&navigator.vibrate(35)}catch(e){}
  return true;
}
function updateInterior(dt){
  if(!inside)return;
  const turn=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0);
  if(!touchUI())inside.yaw+=turn*dt*2.1;
  else inside.yaw+=TC.jx*dt*1.9;
  const forward=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)+(touchUI()?-TC.jy:0);
  const strafe=(keys.KeyD?1:0)-(keys.KeyA?1:0);
  const run=!!(keys.ShiftLeft||keys.ShiftRight||TC.run),speed=run?3.65:2.25;
  const fx=Math.sin(inside.yaw),fy=-Math.cos(inside.yaw),rx=Math.cos(inside.yaw),ry=Math.sin(inside.yaw);
  const mx=(fx*forward+rx*strafe)*speed*dt,my=(fy*forward+ry*strafe)*speed*dt;
  const radius=.22,free=(x,y)=>{
    const gx=Math.floor(x),gy=Math.floor(y);
    if(gy<0||gy>=inside.h||gx<0||gx>=inside.w||inside.map[gy][gx]!==0)return false;
    for(const o of inside.props){if(Math.abs(x-o.x)<(o.blockX||.32)+radius*.35&&Math.abs(y-o.y)<(o.blockY||.28)+radius*.35)return false}
    return true;
  };
  const canMove=(x,y)=>free(x-radius,y-radius)&&free(x+radius,y-radius)&&free(x-radius,y+radius)&&free(x+radius,y+radius);
  if(canMove(inside.x+mx,inside.y))inside.x+=mx;
  if(canMove(inside.x,inside.y+my))inside.y+=my;
  inside.x=clamp(inside.x,1.2,inside.w-1.2);inside.y=clamp(inside.y,1.2,inside.h-1.2);
  if(Math.abs(forward)+Math.abs(strafe)>.1)ped.ph+=dt*7;
}
function clearInput(){for(const k in keys)keys[k]=0;TC.reset()}
function pad(){const o={steer:0,ay:0,gas:0,brake:0,nos:0};try{const list=navigator.getGamepads&&navigator.getGamepads(),p=list&&(list[0]||list[1]||list[2]||list[3]);
if(p){const ax=p.axes[0]||0,b=i=>!!(p.buttons[i]&&p.buttons[i].pressed);o.steer=Math.abs(ax)>.12?ax:0;const ay=p.axes[1]||0;o.ay=Math.abs(ay)>.12?ay:0;o.gas=b(7)||b(0);o.brake=b(6)||b(1);o.nos=b(5)||b(2);
const a=b(3);if(a&&!gpAct)toggle();gpAct=a}}catch(e){}return o}
function crash(n){if(n.k==='police')addWanted(2);state='crash';crashT=0;shake=1;car.spin=(Math.random()<.5?-1:1)*(3+car.v/260);car.vx+=(car.x>=n.x?1:-1)*240;n.v*=.5;
debris(car.x,car.y);nb=.7;combo=0;comboT=0;clearInput();try{navigator.vibrate&&navigator.vibrate(220)}catch(e){}}
function finish(){state='over';overAt=performance.now();score=dist+bonus;newBest=score>best;
if(newBest){best=score;try{localStorage.setItem('tr_best',best)}catch(e){}}}
function skidMarks(on){if(!on){lk[0]=lk[1]=null;return}
const c=Math.cos(car.yaw),s=Math.sin(car.yaw),oy=car.h*.3;
for(let i=0;i<2;i++){const ox=(i?1:-1)*car.w*.34,x=car.x+ox*c-oy*s,y=car.y+ox*s+oy*c;if(lk[i]){const seg=[lk[i][0],lk[i][1],x,y];if(K.length<600)K.push(seg);else{K[Kcursor]=seg;Kcursor=(Kcursor+1)%600}}lk[i]=[x,y]}}
function update(dt,realDt=dt){
  shotFeedback.t=Math.max(0,shotFeedback.t-dt);gunRecoil=Math.max(0,gunRecoil-dt*7.5);interiorImpactT=Math.max(0,interiorImpactT-dt);if(shotTrace){shotTrace.t=Math.max(0,shotTrace.t-dt);if(shotTrace.t<=0)shotTrace=null;}for(let i=impactMarks.length-1;i>=0;i--){impactMarks[i].t-=dt;if(impactMarks[i].t<=0)impactMarks.splice(i,1)}
if(state==='over')return;if(shake>0)shake=Math.max(0,shake-dt*1.5);shotCooldown=Math.max(0,shotCooldown-dt);punchCooldown=Math.max(0,punchCooldown-dt);if(slowAim>0)slowAim=Math.max(0,slowAim-realDt);if(damageFlash>0)damageFlash=Math.max(0,damageFlash-realDt);updatePolice(dt);if(state==='over')return;
for(let i=P.length-1;i>=0;i--){const p=P[i];p.l-=dt;if(p.l<=0){P[i]=P[P.length-1];P.pop();continue}p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.gr)p.r+=p.gr*dt}
if(comboT>0){comboT-=dt;if(comboT<=0)combo=0}if(pop){pop.t-=dt;if(pop.t<=0)pop=null}
night=Math.pow(clamp(.5+.5*Math.sin(dist/2000-1.1),0,1),1.4)*.9;
if(state=='over')return;
nosOn=false;skid=false;if(mode==='drive'&&carHealth<58&&Math.random()<dt*(carHealth<28?9:4)){smoke(car.x+rnd(-car.w*.2,car.w*.2),car.y+rnd(-car.h*.2,car.h*.2),carHealth<28?.48:.28,carHealth<28?8:5);if(carHealth<24&&Math.random()<.25)sparks(car.x,car.y,1)}
if(state=='crash'){
car.v*=1-Math.min(1,dt*2.4);car.spin*=1-Math.min(1,dt*1.8);car.ang+=car.spin*dt;car.yaw=car.ang;car.x=clamp(car.x+car.vx*dt,-(lim-car.w/2),lim-car.w/2);car.vx*=1-Math.min(1,dt*2);car.y-=car.v*dt;
if(Math.random()<dt*30)smoke(car.x,car.y,.4,6);crashT+=dt;if(crashT>1.1)finish()}
else if(mode=='drive'){
const gp=pad(),up=keys.ArrowUp||keys.KeyW||TC.gas||gp.gas,dn=keys.ArrowDown||keys.KeyS||keys.Space||TC.brake||gp.brake;
nosOn=!!(keys.ShiftLeft||keys.ShiftRight||TC.nos||gp.nos)&&nos>.02&&car.v>120&&!dn;
const top=CFG.maxSpeed*(nosOn?CFG.nosTop:1);let a;
if(dn)a=-CFG.brake;else if(up||nosOn)a=CFG.accel*Math.max(.12,1-Math.pow(car.v/top,1.7));else a=-(35+car.v*.1);
if(nosOn){a+=CFG.nosAcc;nos=Math.max(0,nos-dt*.28)}else nos=Math.min(1,nos+dt*(up?.03:.07));
car.v+=a*dt;if(car.v>top)car.v-=(car.v-top)*Math.min(1,dt*2);car.v=Math.max(0,car.v);topV=Math.max(topV,car.v);
// direksiyon: yumuşak giriş, hıza göre azalan yetki, kaymalı tutuş
const raw=clamp(((keys.ArrowRight||keys.KeyD)?1:0)-((keys.ArrowLeft||keys.KeyA)?1:0)+TC.steer+gp.steer,-1,1);
steerSm+=(raw-steerSm)*Math.min(1,dt*(raw?(Math.sign(raw)==Math.sign(steerSm)||!steerSm?7:14):10));
const sp=Math.min(1,car.v/CFG.maxSpeed),auth=Math.min(1,car.v/140)*(1-.4*sp);
car.ang+=(steerSm*CFG.steerAng*auth-car.ang)*Math.min(1,dt*9);
const tv=Math.sin(car.ang)*Math.min(car.v,640)*1.5,slide=dn&&car.v>420;
car.vx+=(tv-car.vx)*Math.min(1,dt*(slide?CFG.drift:CFG.grip));car.x+=car.vx*dt;
car.yaw=car.ang+clamp((tv-car.vx)*.0011,-.4,.4)*(slide?1:.4);
const mx=lim-car.w/2;
if(Math.abs(car.x)>mx){const s=Math.sign(car.x);if(Math.abs(car.vx)>30&&car.v>150)sparks(car.x+s*car.w/2,car.y,s);
car.x=s*mx;car.vx*=-.25;car.ang*=-.3;car.v*=1-Math.min(.9,dt*1.4);shake=Math.max(shake,.22)}
car.y-=car.v*dt;dist=Math.max(dist,(-car.y/10)|0);
skid=(dn&&car.v>380)||Math.abs(tv-car.vx)>150;skidMarks(skid);if(skid&&Math.random()<dt*40)smoke(car.x,car.y+car.h*.3,.35,5);
if(up&&car.v<500&&Math.random()<dt*14)smoke(car.x+rnd(-8,8),car.y+car.h*.5,.22,3);
if(nosOn)for(let i=0;i<2;i++)pt({x:car.x+rnd(-5,5),y:car.y+car.h*.5,vx:rnd(-20,20),vy:rnd(40,160),l:.2,r:7,gr:-22,a:.9,k:2});
let gi=0;while(gi<4&&car.v>=GR[gi+1])gi++;gear=gi;rpm=clamp((car.v-GR[gi])/(GR[gi+1]-GR[gi]),0,1);
}else if(mode=='walk'){
car.ang*=.9;car.yaw=car.ang;car.vx=0;skidMarks(false);gear=0;rpm=0;
if(car.v>0){car.v=Math.max(0,car.v-CFG.brake*.7*dt);car.y-=car.v*dt}
// Yürüme / koşma ve nesne odaklı demirlik atlayışı.
const gp=pad();
let dx=((keys.KeyD||keys.ArrowRight)?1:0)-((keys.KeyA||keys.ArrowLeft)?1:0)+TC.jx+gp.steer,dy=((keys.KeyS||keys.ArrowDown)?1:0)-((keys.KeyW||keys.ArrowUp)?1:0)+TC.jy+gp.ay;
const l=Math.hypot(dx,dy),run=!!(keys.ShiftLeft||keys.ShiftRight||TC.run||gp.nos);let tx=0,ty=0;
const jumpHeld=!!(keys.Space||keys.KeyJ||TC.jump);if(jumpHeld&&!lastJumpHeld&&ped.jumpT<=0)tryJump(dx);lastJumpHeld=jumpHeld;
let jumpVX=0,jumpingThisFrame=ped.jumpT>0;if(jumpingThisFrame){jumpVX=ped.jumpVx;ped.jumpT=Math.max(0,ped.jumpT-dt);const p=1-ped.jumpT/Math.max(.01,ped.jumpDuration);ped.jumpH=Math.sin(p*Math.PI)*54;if(ped.jumpT===0){ped.jumpH=0;ped.jumpVx=0}}
if(pedHitT>0){pedHitT=Math.max(0,pedHitT-dt);tx=0;ty=0;ped.vx*=Math.max(0,1-dt*2.1);ped.vy*=Math.max(0,1-dt*2.1)}
else if(l>.15){const sp=(run?CFG.run:CFG.walk)*Math.min(1,l);tx=dx/l*sp;ty=dy/l*sp}
const k=Math.min(1,dt*(l>.15&&pedHitT<=0?9:13));if(pedHitT<=0){ped.vx+=(tx-ped.vx)*k;ped.vy+=(ty-ped.vy)*k}
const prevX=ped.x,nextX=ped.x+(jumpingThisFrame?jumpVX:ped.vx)*dt,nextY=ped.y+(jumpingThisFrame?0:ped.vy*dt),edge=lim+10;
let blocked=false;if(!jumpingThisFrame){for(const side of[-1,1]){const wall=side*edge;if((prevX-wall)*(nextX-wall)<=0&&Math.abs(nextX-prevX)>.001){ped.x=wall-side*10;ped.vx=0;blocked=true;break}}}
const inBuilding=(x,y)=>buildings.some(b=>Math.abs(x-b.x)<b.width/2-5&&Math.abs(y-b.y)<b.depth/2-5);
if(!blocked){if(jumpingThisFrame){ped.x=nextX}else{if(!inBuilding(nextX,ped.y))ped.x=nextX;else ped.vx=0;if(!inBuilding(ped.x,nextY))ped.y=nextY;else ped.vy=0}}
const s=Math.hypot(ped.vx,ped.vy);ped.sp=s;
if(s>10){let d=Math.atan2(ped.vx,-ped.vy)-ped.a;d=Math.atan2(Math.sin(d),Math.cos(d));ped.a+=d*Math.min(1,dt*14);ped.ph+=s*dt*.085}
if(run&&s>CFG.walk*1.3&&Math.random()<dt*14)smoke(ped.x-ped.vx*.05,ped.y-ped.vy*.05,.18,2.5)
}else{
updateInterior(dt);updateHostiles(dt);if(state==='over')return
}
if(state=='play'&&dist>=(mile+1)*1000){mile++;bonus+=50;pop={t:1.6,s:'MESAFE '+mile*1000+' m  +50'}}
score=dist+bonus;
if(mode!='interior'){
const f=mode=='drive'||state=='crash'?car:ped;
spawnT-=dt;if(spawnT<=0){const lv=Math.min(1,dist/8000);spawnT=rnd(.5,1.1)*(1.25-.5*lv);Math.random()<.25?spawn(f.y+850,true):spawn(f.y-1000-Math.random()*300,false);if(Math.random()<.2)spawnCoins(f.y-1150)}
for(const a of npcs)for(const b of npcs)if(a!==b&&Math.abs(a.x-b.x)<L*.55&&b.y<a.y&&a.y-b.y<(a.h+b.h)/2+60&&a.v>b.v){a.v=b.v;a.br=.25}
for(const n of npcs){npcAI(n,dt);n.hitFlash=Math.max(0,(n.hitFlash||0)-dt);
// Yaya aracın önünde durursa sürücü fren yapar; diğer araçlar da çarpabilir.
if(state=='play'&&mode=='walk'&&pedHitT<=0){const ahead=n.y-ped.y;if(ahead>0&&ahead<125&&Math.abs(n.x-ped.x)<n.w*.48+13){n.v=Math.max(0,n.v-900*dt);n.br=.3}}
n.y-=n.v*dt} 
// Yaya ile trafik çarpışması: kısa sersemleme ve fiziksel savrulma.
if(state=='play'&&mode=='walk'&&pedHitT<=0){for(const n of npcs){if(Math.abs(n.x-ped.x)<(n.w/2+9)&&Math.abs(n.y-ped.y)<(n.h/2+10)&&n.v>35){if(n.k==='police')addWanted(2);const side=ped.x>=n.x?1:-1;ped.vx=side*(180+n.v*.22);ped.vy=(ped.y<n.y?-1:1)*(100+n.v*.12);pedHitT=1.05;ped.sp=0;shake=Math.max(shake,.5);debris(ped.x,ped.y);pop={t:1.2,s:'ARABA ÇARPTI!'};try{navigator.vibrate&&navigator.vibrate(180)}catch(e){}break}}}
let nw=0;for(let i=0;i<npcs.length;i++){const n=npcs[i];if(Math.abs(n.y-f.y)<1800)npcs[nw++]=n}npcs.length=nw;let cw=0;for(let i=0;i<coins.length;i++){const c=coins[i];if(Math.abs(c.y-f.y)<1800)coins[cw++]=c}coins.length=cw;
if(state=='play')for(let i=coins.length-1;i>=0;i--){const c=coins[i],o=mode=='drive'?car:ped,hw=mode=='drive'?car.w/2+14:20,hh=mode=='drive'?car.h/2+14:20;if(Math.abs(c.x-o.x)<hw&&Math.abs(c.y-o.y)<hh){coins.splice(i,1);cn++;bonus+=5;blip()}}
if(state=='play'&&mode=='drive')for(const n of npcs){
const dx=Math.abs(n.x-car.x)-(n.w+car.w)/2*.9,dy=Math.abs(n.y-car.y)-(n.h+car.h)/2*.92;
if(dx<0&&dy<0){crash(n);break}
if(!n.nm&&dy<0&&dx<22&&car.v>260){n.nm=1;combo=comboT>0?combo+1:1;comboT=3;const p=10*combo;bonus+=p;pop={t:1.4,s:'YAKIN GEÇİŞ +'+p+(combo>1?'  x'+combo:'')};nb=Math.max(nb,.2)}}}
}
// ---------- Serbest oyun sistemleri: seçim menüsü, güvenlik, banka, polis ----------
let weapon='fists',wheel=false,wheelPage='main',selectedBag=0,bankCash=0,carriedCash=0,bagCount=0,guards=[],people=[],police=[],wanted=0,slowAim=0,shotCooldown=0,securityAlarm=false,vaultLootRemaining=0;
let ammo=33,vaultBroken=false,vaultProgress=0,playerHealth=100,carHealth=100,damageFlash=0,escapeProgress=0,policeDamageClock=0,punchCooldown=0,guardHitCooldown=0;
function storeBankState(){if(currentBuilding&&currentBuilding.type==='bank')bankStates[currentBuilding.id]={alarm:securityAlarm,open:vaultBroken,progress:vaultProgress,loot:vaultLootRemaining};}
const bagNames=['Sırt Çantası','Spor Çanta','Kanvas Çanta','Küçük Çanta','Büyük Çanta','Seyahat Çantası','Koyu Çanta','Gri Çanta','Kırmızı Çanta','Nexus Çanta'];
const weaponNames=['YUMRUK','GLOCK 19','ÇANTA'];
function spawnInteriorNPCs(){
  guards=[];people=[];if(!currentBuilding)return;
  const candidates=[],canStand=(x,y)=>{
    for(const [sx,sy] of [[-.08,-.08],[.08,-.08],[-.08,.08],[.08,.08]]){
      const px=x+sx,py=y+sy,gx=Math.floor(px),gy=Math.floor(py);
      if(gx<0||gy<0||gx>=inside.w||gy>=inside.h||inside.map[gy][gx]!==0)return false;
      for(const o of inside.props)if(Math.abs(px-o.x)<(o.blockX||.32)+.077&&Math.abs(py-o.y)<(o.blockY||.28)+.077)return false;
    }return true;
  };
  // NPC'leri yalnızca girişten yürüyerek ulaşılabilen boş hücrelere yerleştir.
  const sx=Math.floor(inside.entrance.x),sy=Math.floor(inside.entrance.y),queue=[[sx,sy]],seen=new Set([sx+','+sy]);
  for(let qi=0;qi<queue.length;qi++){
    const [x,y]=queue[qi],cx=x+.5,cy=y+.5;
    if(canStand(cx,cy)&&!(currentBuilding.type==='bank'&&Math.hypot(cx-inside.entrance.x,cy-inside.entrance.y)<3.6))candidates.push({x:cx,y:cy});
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy,k=xx+','+yy;if(seen.has(k)||xx<1||yy<1||xx>=inside.w-1||yy>=inside.h-1||inside.map[yy][xx]!==0||!canStand(xx+.5,yy+.5))continue;seen.add(k);queue.push([xx,yy]);}
  }
  for(let i=candidates.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[candidates[i],candidates[j]]=[candidates[j],candidates[i]]}
  let at=0;
  if(currentBuilding.type==='bank'){
    const count=[2,5,13][currentBuilding.index%3];
    for(let i=0;i<count&&at<candidates.length;i++)guards.push({...candidates[at++],hp:1,armed:i<count-Math.max(1,Math.floor(count*.25)),active:true,attackT:.7+Math.random()*.9,alert:false});
  }
  const n=currentBuilding.type==='bank'?4:currentBuilding.type==='home'?1:2;
  for(let i=0;i<n&&at<candidates.length;i++)people.push({...candidates[at++],ph:Math.random()*6,active:true,goalT:1+Math.random()*2,tx:candidates[at-1].x,ty:candidates[at-1].y,panic:0});
}
function addWanted(n=1){wanted=Math.min(5,wanted+n);escapeProgress=0;pop={t:1.4,s:'POLİS ALARMI  •  '+wanted+' SEVİYE'};}
function hurtPlayer(amount,source='TEHDİT'){
  playerHealth=Math.max(0,playerHealth-amount);damageFlash=Math.max(damageFlash,.32);shake=Math.max(shake,.16);
  pop={t:.8,s:source+'  •  -'+Math.round(amount)+' CAN'};
  try{navigator.vibrate&&navigator.vibrate(45)}catch(e){}
  if(playerHealth<=0){state='over';overAt=performance.now();pop={t:2,s:'KARAKTER YERE YIĞILDI'}}
}
function hurtCar(amount){
  carHealth=Math.max(0,carHealth-amount);damageFlash=Math.max(damageFlash,.18);shake=Math.max(shake,.2);
  if(carHealth<=0){state='crash';crashT=0;car.v=Math.min(car.v,180);pop={t:1.5,s:'ARAÇ DEVRE DIŞI KALDI'}}
}
function interiorLOS(x1,y1,x2,y2){
  if(!inside)return false;const d=Math.hypot(x2-x1,y2-y1),steps=Math.max(2,Math.ceil(d*8));
  for(let i=1;i<steps;i++){const t=i/steps,x=x1+(x2-x1)*t,y=y1+(y2-y1)*t,gx=Math.floor(x),gy=Math.floor(y);if(gx<0||gy<0||gx>=inside.w||gy>=inside.h||inside.map[gy][gx]!==0)return false;for(const o of inside.props){const bx=o.blockX||.32,by=o.blockY||.28,isTarget=Math.abs(x2-o.x)<bx&&Math.abs(y2-o.y)<by;if(!isTarget&&Math.abs(x-o.x)<bx&&Math.abs(y-o.y)<by)return false}}
  return true;
}
function aimedAt(x,y,range,cone=.48){
  if(!inside)return false;const dx=x-inside.x,dy=y-inside.y,d=Math.hypot(dx,dy);if(d<.1||d>range)return false;
  const fx=Math.sin(inside.yaw),fy=-Math.cos(inside.yaw),dot=(dx*fx+dy*fy)/d;
  return dot>cone&&interiorLOS(inside.x,inside.y,x,y);
}
function nearestVault(){if(!inside||!currentBuilding||currentBuilding.type!=='bank')return null;let best=null,bd=Infinity;for(const o of inside.props){if(o.type!=='vault')continue;const d=Math.hypot(o.x-inside.x,o.y-inside.y);if(d<bd){bd=d;best=o}}return best&&bd<2.9?best:null}
function wrapAngle(a){while(a>Math.PI)a-=Math.PI*2;while(a<-Math.PI)a+=Math.PI*2;return a}
function nearestWalkAimTarget(maxRange=260,cone=.72){
  if(mode!=='walk')return null;const fx=Math.sin(ped.a),fy=-Math.cos(ped.a);let best=null,bd=maxRange;
  for(const n of npcs){const dx=n.x-ped.x,dy=n.y-ped.y,d=Math.hypot(dx,dy);if(d>.1&&d<bd&&(dx*fx+dy*fy)/d>cone){best={object:n,kind:'traffic',x:n.x,y:n.y,d};bd=d}}
  for(const q of police){const dx=q.x-ped.x,dy=q.y-ped.y,d=Math.hypot(dx,dy);if(d>.1&&d<bd&&(dx*fx+dy*fy)/d>cone){best={object:q,kind:'police',x:q.x,y:q.y,d};bd=d}}
  return best;
}
function addImpactMark(x,y,hit=false){if(impactMarks.length>=24)impactMarks.shift();impactMarks.push({x,y,t:6,hit});}
function drawWalkAimTarget(){
  if(mode!=='walk'||weapon!=='gun')return;const t=nearestWalkAimTarget(260,.72);if(!t)return;
  const pulse=1+Math.sin(tm*8)*.08,r=17*pulse;g.save();g.translate(t.x,t.y);g.strokeStyle='rgba(255,205,105,.95)';g.lineWidth=2;
  for(const sx of[-1,1])for(const sy of[-1,1]){g.beginPath();g.moveTo(sx*r,sy*(r*.5));g.lineTo(sx*r,sy*r);g.lineTo(sx*r*.5,sy*r);g.stroke()}
  g.fillStyle='rgba(8,12,17,.78)';g.beginPath();g.roundRect(-29,-r-22,58,17,7);g.fill();g.fillStyle='#ffe0a0';g.font='800 10px system-ui';g.textAlign='center';g.fillText('HEDEF  '+Math.round(t.d/10)+' m',0,-r-10);g.textAlign='left';g.restore();
}
function drawImpactMarks(){for(const m of impactMarks){const a=Math.min(1,m.t/1.2)*.72;g.save();g.globalAlpha=a;g.fillStyle='rgba(10,12,14,.8)';g.beginPath();g.ellipse(m.x,m.y,3.5,2.4,0,0,Math.PI*2);g.fill();g.strokeStyle=m.hit?'rgba(255,170,90,.75)':'rgba(210,215,220,.45)';g.lineWidth=1;g.beginPath();g.arc(m.x,m.y,5+Math.sin(tm*5+m.x)*.5,0,Math.PI*2);g.stroke();g.restore()}}
function drawWorldShotTrace(){if(!shotTrace||shotTrace.inside||shotTrace.t<=0)return;const a=clamp(shotTrace.t/shotTrace.max,0,1);g.save();g.globalAlpha=a*.8;g.strokeStyle=shotTrace.hit?'rgba(255,240,190,.95)':'rgba(255,220,160,.7)';g.lineWidth=shotTrace.hit?2.2:1.4;g.beginPath();g.moveTo(shotTrace.x1,shotTrace.y1);g.lineTo(shotTrace.x2,shotTrace.y2);g.stroke();g.restore()}
function punch(){
  if(state!=='play'||paused||mode!=='interior'||wheel||punchCooldown>0)return;
  punchCooldown=.48;let target=null,bd=1.6;
  for(const n of [...guards,...people]){if(!n.active)continue;const d=Math.hypot(n.x-inside.x,n.y-inside.y);if(d<bd&&aimedAt(n.x,n.y,1.7,.05)){target=n;bd=d}}
  if(target){target.hp=(target.hp??1)-1;target.alert=true;target.panic=2;securityAlarm=currentBuilding?.type==='bank'||securityAlarm;storeBankState();if(target.hp<=0){target.active=false;pop={t:1.1,s:'YAKIN DÖVÜŞ  •  HEDEF DÜŞTÜ'};if(target.armed){ammo+=50;pop={t:1.3,s:'SİLAHLI GÜVENLİK  •  +50 MERMİ'};}addWanted(1)}else pop={t:.7,s:'YUMRUK İSABET ETTİ'};
  }else pop={t:.55,s:'YUMRUK BOŞA GİTTİ'};
}
function shoot(){
  if(state!=='play'||paused||mode==='drive'||wheel||shotCooldown>0)return;
  if(weapon==='fists'){punch();return}
  if(weapon==='bag'){pop={t:.8,s:'ÇANTA SEÇİLİ  •  GLOCK İÇİN Q MENÜSÜ'};return}
  if(ammo<=0){pop={t:1,s:'MERMİ BİTTİ'};return}
  ammo--;shotCooldown=.24;slowAim=.48;gunRecoil=1;interiorImpactT=mode==='interior'?.42:0;interiorImpactHit=false;shake=Math.max(shake,.2);nb=.32;gunSfx();
  const fx=mode==='interior'?Math.sin(inside.yaw):Math.sin(ped.a),fy=mode==='interior'?-Math.cos(inside.yaw):-Math.cos(ped.a),range=mode==='interior'?10:260;
  const origin=mode==='interior'?{x:inside.x,y:inside.y}:{x:ped.x,y:ped.y};
  shotTrace={t:.16,max:.16,inside:mode==='interior',x1:origin.x,y1:origin.y,x2:origin.x+fx*range,y2:origin.y+fy*range,hit:false};
  shotFeedback={t:.38,hit:false,label:'ISABET YOK'};
  if(mode==='interior'&&currentBuilding?.type==='bank'){
    securityAlarm=true;storeBankState();
    const vault=nearestVault();
    if(vault&&aimedAt(vault.x,vault.y,3.1,.42)){
      shotTrace.x2=vault.x;shotTrace.y2=vault.y;shotTrace.hit=true;interiorImpactHit=true;shotFeedback={t:.48,hit:true,label:'KASA ISABETI'};sparks(vault.x,vault.y,1);vaultProgress++;
      if(vaultProgress>=3){vaultBroken=true;vaultLootRemaining=Math.max(vaultLootRemaining,10000);securityAlarm=true;storeBankState();addWanted(2);pop={t:1.6,s:'KASA KİLİDİ KIRILDI  •  E: PARAYI AL'};}
      else pop={t:.8,s:'KASA KİLİDİ HASAR ALDI  •  '+vaultProgress+'/3'};storeBankState();return;
    }
  }
  let target=null;
  if(mode==='interior'&&inside){
    let bd=10;
    for(const n of [...guards,...people]){if(!n.active)continue;const d=Math.hypot(n.x-inside.x,n.y-inside.y);if(d<bd&&aimedAt(n.x,n.y,10,.62)){target=n;bd=d}}
  }
  if(target){
    shotTrace.x2=target.x;shotTrace.y2=target.y;shotTrace.hit=true;interiorImpactHit=true;shotFeedback={t:.48,hit:true,label:'ISABET'};sparks(target.x,target.y,1);target.hitFlash=.24;target.hp=(target.hp??1)-1;target.alert=true;target.panic=3;securityAlarm=currentBuilding?.type==='bank'||securityAlarm;storeBankState();
    if(target.hp<=0){target.active=false;if(target.armed){ammo+=50;pop={t:1.3,s:'SİLAHLI GÜVENLİK ETKİSİZ  •  +50 MERMİ'};}else pop={t:1.1,s:'GÜVENLİK ETKİSİZ'};addWanted(1)}
    else pop={t:.7,s:'HEDEF VURULDU'};
  }else if(mode==='walk'){
    const aim=nearestWalkAimTarget(260,.72);
    if(aim?.kind==='police'){
      const patrol=aim.object;shotTrace.x2=patrol.x;shotTrace.y2=patrol.y;shotTrace.hit=true;shotFeedback={t:.48,hit:true,label:'ARAÇ İSABETİ'};sparks(patrol.x,patrol.y,1);addImpactMark(patrol.x,patrol.y,true);patrol.hp=(patrol.hp??3)-1;patrol.fireT=.15;addWanted(1);pop={t:.8,s:'POLİS ARACI VURULDU'};if(patrol.hp<=0){const pi=police.indexOf(patrol);if(pi>=0)police.splice(pi,1);pop={t:1.1,s:'POLİS ARACI DEVRE DIŞI'};}
    }else if(aim?.kind==='traffic'){
      const hit=aim.object;shotTrace.x2=hit.x;shotTrace.y2=hit.y;shotTrace.hit=true;shotFeedback={t:.48,hit:true,label:'ARAÇ İSABETİ'};sparks(hit.x,hit.y,1);addImpactMark(hit.x,hit.y,true);hit.damage=(hit.damage||0)+1;hit.v=Math.max(0,hit.v-90);hit.br=.55;hit.windowBroken=hit.damage>=2;hit.hitFlash=.3;addWanted(1);pop={t:.8,s:'ARAÇ İSABET ALDI'};
    }else{addImpactMark(shotTrace.x2,shotTrace.y2,false);addWanted(1);pop={t:.65,s:'ATEŞ EDİLDİ  •  MERMİ YERE DÜŞTÜ'};}
  }else{addWanted(1);pop={t:.65,s:'ATEŞ EDİLDİ'};}
}

function pickCash(){
  if(!vaultBroken||!currentBuilding||currentBuilding.type!=='bank')return;
  const vault=nearestVault(),capacity=bagNames.length*1000;
  if(!vault){pop={t:.8,s:'PARA ALMAK İÇİN KASAYA YAKLAŞ'};return}
  if(carriedCash>=capacity){pop={t:1,s:'10 ÇANTA DOLDU'};return}
  if(vaultLootRemaining<=0){vaultBroken=false;storeBankState();pop={t:1,s:'KASA BOŞALTILDI'};return}
  const amount=Math.min(1000,capacity-carriedCash,vaultLootRemaining);carriedCash+=amount;vaultLootRemaining-=amount;bagCount=Math.ceil(carriedCash/1000);addWanted(1);
  if(vaultLootRemaining<=0)vaultBroken=false;
  storeBankState();pop={t:1.5,s:'+'+amount+'$ ÇANTAYA KONDU  •  '+bagCount+'/10  •  KALAN '+vaultLootRemaining+'$'};
}

function saveCashOnVehicle(){
  if(carriedCash<=0)return;saveCash+=carriedCash;carriedCash=0;bagCount=0;
  try{localStorage.setItem('tr_money',String(saveCash))}catch(e){}
  pop={t:1.2,s:'PARA GÜVENE ALINDI  •  '+saveCash+'$'};
}
function updateHostiles(dt){
  if(!inside)return;guardHitCooldown=Math.max(0,guardHitCooldown-dt);
  const move=(n,tx,ty,speed)=>{const dx=tx-n.x,dy=ty-n.y,d=Math.hypot(dx,dy);if(d<.05)return;const step=Math.min(d,speed*dt),ux=dx/d,uy=dy/d;
    const free=(x,y)=>{const gx=Math.floor(x),gy=Math.floor(y);return gx>0&&gy>0&&gx<inside.w-1&&gy<inside.h-1&&inside.map[gy][gx]===0&&!inside.props.some(o=>Math.abs(x-o.x)<(o.blockX||.32)+.12&&Math.abs(y-o.y)<(o.blockY||.28)+.12)};
    const options=[[n.x+ux*step,n.y+uy*step],[n.x+ux*step,n.y],[n.x,n.y+uy*step],[n.x-uy*step*.8,n.y+ux*step*.8],[n.x+uy*step*.8,n.y-ux*step*.8]];
    for(const [nx,ny] of options)if(free(nx,ny)){n.x=nx;n.y=ny;break;}
  };
  for(const n of guards){if(!n.active)continue;n.hitFlash=Math.max(0,(n.hitFlash||0)-dt);const d=Math.hypot(inside.x-n.x,inside.y-n.y);n.attackT=Math.max(0,(n.attackT||0)-dt);
    if(securityAlarm||d<2.35)n.alert=true;
    if(n.alert){if(d>1.25)move(n,inside.x,inside.y,n.armed?1.65:1.35);else if(n.attackT<=0&&guardHitCooldown<=0){n.attackT=n.armed?1.15:1.55;guardHitCooldown=.42;n.fireT=n.armed?.12:0;hurtPlayer(n.armed?4:2.5,n.armed?'GÜVENLİK ATEŞİ':'GÜVENLİK YUMRUĞU')}}
  }
  for(const n of people){if(!n.active)continue;n.hitFlash=Math.max(0,(n.hitFlash||0)-dt);n.goalT-=dt;n.panic=Math.max(0,(n.panic||0)-dt);
    const fleeing=n.panic>0||guards.some(q=>q.alert&&q.active);
    if(n.goalT<=0){n.goalT=fleeing?1.2+Math.random()*1.4:2+Math.random()*3;const spread=fleeing?5:1.4;n.tx=clamp(n.x+(Math.random()-.5)*spread,1.5,inside.w-1.5);n.ty=clamp(n.y+(Math.random()-.5)*spread,1.5,inside.h-1.5)}
    move(n,n.tx??n.x,n.ty??n.y,fleeing?1.1:.35);
  }
}
function updatePolice(dt){
  if(wanted<=0){police=[];escapeProgress=0;return}
  const ref=mode==='drive'?car:ped;
  while(police.length<wanted){const i=police.length;police.push({x:ref.x+(i%2?100:-100),y:ref.y+650+i*145,v:360+wanted*80,hp:3,attackT:1+Math.random(),sirenT:Math.random()*2,fireT:0})}
  if(police.length>wanted)police.length=wanted;
  let nearest=Infinity;
  for(let i=0;i<police.length;i++){
    const q=police[i],dx=ref.x-q.x,dy=ref.y-q.y,d=Math.hypot(dx,dy);nearest=Math.min(nearest,d);
    const targetSpeed=360+wanted*92;q.v+=(targetSpeed-q.v)*Math.min(1,dt*1.8);
    const step=Math.min(d,q.v*dt);if(d>.1){q.x+=dx/d*step*.62;q.y+=dy/d*step}
    q.sirenT=(q.sirenT||0)+dt;q.attackT=Math.max(0,(q.attackT||0)-dt);
    if(mode!=='interior'&&d<210&&q.attackT<=0){q.attackT=wanted>=3?1.12:1.5;q.fireT=.13;if(mode==='drive')hurtCar(wanted>=4?4:3);else hurtPlayer(wanted>=4?3:2,'POLİS ATEŞİ')}
    q.fireT=Math.max(0,(q.fireT||0)-dt)
    if(mode==='drive'&&d<52&&Math.abs(q.x-car.x)<38){car.v=Math.max(0,car.v-170*dt);q.bumpT=(q.bumpT||0)-dt;if(q.bumpT<=0){q.bumpT=.35;sparks(car.x,car.y,Math.sign(car.x-q.x)||1)}}
  }
  if(mode==='drive'&&car.v>790&&nearest>850){escapeProgress+=dt;if(escapeProgress>7){wanted=Math.max(0,wanted-1);escapeProgress=0;pop={t:1.5,s:wanted?'POLİS TAKİBİ ZAYIFLIYOR':'POLİSİ ATLATTIN'};}}
  else escapeProgress=Math.max(0,escapeProgress-dt*.5);
}
function drawWheel(){
  if(!wheel)return;
  g.setTransform(DPR,0,0,DPR,0,0);g.fillStyle='rgba(3,6,12,.84)';g.fillRect(0,0,W,H);
  g.textAlign='center';g.fillStyle='#fff';g.font='900 19px system-ui';g.fillText(wheelPage==='main'?'EKİPMAN SEÇ':'ÇANTA SEÇ',W/2,H*.17);
  if(wheelPage==='main'){
    const opts=[['YUMRUK','fists'],['GLOCK 19','gun'],['ÇANTA','bag']],gap=Math.min(W*.27,118);
    opts.forEach(([v,k],i)=>{const x=W/2+(i-1)*gap,y=H*.49,selected=weapon===k;g.fillStyle=selected?'#8c6b2e':'#263447';g.strokeStyle=selected?'#ffd779':'rgba(255,255,255,.45)';g.lineWidth=2;g.beginPath();g.arc(x,y,Math.min(52,W*.14),0,Math.PI*2);g.fill();g.stroke();
      g.fillStyle='#fff';g.font='800 12px system-ui';g.fillText(v,x,y+4);if(k==='gun'){g.font='700 10px system-ui';g.fillText('GEN 6 • SUSTURUCU',x,y+20);g.fillText(ammo+' MERMİ',x,y+33)}});
    g.fillStyle='rgba(255,255,255,.7)';g.font='600 12px system-ui';g.fillText('Seçmek için simgeye dokun  •  Q / basılı tut: aç',W/2,H*.69);
  }else{
    const cols=2,gapX=Math.min(135,W*.34),gapY=Math.min(58,H*.09),startY=H*.29;
    bagNames.forEach((name,i)=>{const x=W/2+(i%2?gapX/2:-gapX/2),y=startY+Math.floor(i/2)*gapY;g.fillStyle=i===selectedBag?'#7a5b2c':'#263447';g.strokeStyle=i===selectedBag?'#ffd779':'rgba(255,255,255,.32)';g.lineWidth=1.5;g.beginPath();g.roundRect(x-gapX*.43,y-20,gapX*.86,40,10);g.fill();g.stroke();g.fillStyle='#fff';g.font='700 11px system-ui';g.fillText((i+1)+'. '+name,x,y+4,gapX*.78)});
    g.fillStyle='rgba(255,255,255,.7)';g.font='600 11px system-ui';g.fillText('10 çanta türünden birini seç  •  Geri: Q',W/2,H*.84);
  }
  g.textAlign='left';
}
// ---------- Arayüz senkronu ----------
let uiMode='',uiAct='';
function syncUI(){muBtn.classList.toggle('off',muted);if(fireLabel)fireLabel.textContent=weapon==='fists'?'VUR':weapon==='gun'?'ATEŞ':'ÇANTA';root.classList.toggle('title',state=='title');root.classList.toggle('equipment',wheel);const m=state=='over'||state=='title'?'over':mode;
if(m!=uiMode){body.classList.toggle('walk',m=='walk');body.classList.toggle('interior',m=='interior');body.classList.toggle('over',m=='over');uiMode=m}
let a='';if(state=='play'){
  if(mode=='drive')a=car.v<CFG.exitSpeed?'İN':'';
  else if(mode=='walk'){const b=nearestBuilding(),target=nearestNPC();a=b?'GİR':target?(target.windowBroken?'BİN':'CAM KIR'):(nearCar()?'BİN':'')}
  else if(mode=='interior'&&inside){const exitNear=Math.hypot(inside.x-inside.entrance.x,inside.y-inside.entrance.y)<1.65;a=exitNear?'ÇIK':nearestInteriorProp()?'ETKİLE':''}
}
if(a!=uiAct){actBtn.classList.toggle('show',!!a);if(a)actL.textContent=a;uiAct=a}}
// ---------- Çizim ----------
function wt(){g.setTransform(DPR,0,0,DPR,0,0);g.translate(W/2+shx,H*.66+shy);g.scale(zz,zz);g.translate(-camX,-camY)}
function spr(o,x,y,a){const c=o.s||o;g.save();g.translate(x,y);g.rotate(a||0);g.drawImage(c,-c.width/4,-c.height/4,c.width/2,c.height/2);g.restore()}
function drawVehicleDamage(v,level){
  if(level<=0)return;const c=v.s||v,w=c.width/2,h=c.height/2,amount=clamp(level,0,4);g.save();g.translate(v.x,v.y);g.rotate(v===car?(v.yaw||v.ang||0):(v.ang||v.yaw||0));
  // Ön camdaki çatlak, kaportadaki çizikler ve ezik paneller hasar seviyesiyle belirginleşir.
  g.globalAlpha=Math.min(.92,.3+amount*.16);g.strokeStyle='rgba(16,20,25,.9)';g.lineWidth=1.5+amount*.35;g.beginPath();g.moveTo(-2,-h*.24);g.lineTo(-w*.11,-h*.33);g.lineTo(-w*.02,-h*.37);g.lineTo(w*.06,-h*.27);g.lineTo(w*.16,-h*.34);g.moveTo(-w*.02,-h*.37);g.lineTo(-w*.07,-h*.18);g.moveTo(w*.06,-h*.27);g.lineTo(w*.13,-h*.14);g.stroke();
  g.strokeStyle='rgba(226,229,225,.6)';g.lineWidth=.8;g.beginPath();g.moveTo(-w*.02,-h*.36);g.lineTo(-w*.10,-h*.28);g.moveTo(w*.06,-h*.27);g.lineTo(w*.18,-h*.31);g.stroke();
  if(amount>1){g.strokeStyle='rgba(20,24,27,.78)';g.lineWidth=2;g.beginPath();g.moveTo(-w*.43,h*.03);g.lineTo(-w*.27,h*.08);g.lineTo(-w*.32,h*.16);g.moveTo(w*.42,h*.22);g.lineTo(w*.25,h*.26);g.lineTo(w*.31,h*.32);g.stroke();}
  if(amount>2){g.fillStyle='rgba(12,15,18,.48)';g.beginPath();g.ellipse(w*.31,h*.1,w*.13,h*.07,-.25,0,Math.PI*2);g.fill();g.fillStyle='rgba(255,220,150,.72)';g.fillRect(-w*.45,-h*.46,5,2);}
  g.restore();
}
function gl(img,x,y,sz,a){g.globalAlpha=a;g.drawImage(img,x-sz/2,y-sz/2,sz,sz)}
function decor(pass,top,bot){for(let k=Math.floor(top/110);k<=Math.floor(bot/110);k++)for(const s of[-1,1]){
const h=n=>hs(k*13.7+s*5.3+n),r=h(1),t=r<.38?'palm':r<.52?'rock':r<.64?'agave':null;
if(!t||(t=='palm')!=(pass==1))continue;
const c=Sprites[t],sc=.8+h(4)*.6;g.save();g.translate(s*(lim+50+h(2)*220),k*110+h(3)*110);g.rotate(h(5)*6.28);g.scale(sc,sc);
g.drawImage(c,-c.width/4,-c.height/4,c.width/2,c.height/2);g.restore()}}

// ---------- Yol kenarı yapıları ----------
function drawBuildings(top,bot){
  for(const b of buildings){if(b.y<top-250||b.y>bot+250)continue;
    const side=b.side,inner=side*(lim+10),doorX=b.door.x,ix=b.x-b.width/2;
    // Yaya yolu ve binaya çıkan kısa kaldırım.
    g.fillStyle='#aaa79e';g.fillRect(Math.min(inner,doorX),b.y-22,Math.abs(doorX-inner),44);
    g.fillStyle='rgba(255,255,255,.22)';g.fillRect(Math.min(inner,doorX),b.y-22,Math.abs(doorX-inner),4);
    g.fillStyle='rgba(0,0,0,.24)';g.fillRect(b.x-b.width/2+7,b.y-b.depth/2+10,b.width,b.depth);
    const base=b.palette[b.index%b.palette.length][0],accent=b.palette[b.index%b.palette.length][2];
    g.fillStyle='#5b5148';g.fillRect(b.x-b.width/2,b.y-b.depth/2,b.width,b.depth);
    g.fillStyle=base;g.fillRect(b.x-b.width/2+5,b.y-b.depth/2+5,b.width-10,b.depth-10);
    // Çatı çizgileri ve havalandırma detayları.
    g.fillStyle='rgba(0,0,0,.22)';for(let i=0;i<5;i++)g.fillRect(b.x-b.width/2+14+i*25,b.y-b.depth/2+18,13,b.depth-36);
    g.fillStyle=accent;g.fillRect(b.x-b.width/2+9,b.y-b.depth/2+9,b.width-18,9);
    // Yol tarafındaki cephe, vitrin ve giriş kapısı.
    const face=side<0?b.x+b.width/2:b.x-b.width/2;
    g.fillStyle='#e4e3dc';g.fillRect(face-5,b.y-b.depth/2+18,10,b.depth-36);
    g.fillStyle='#6e9aa4';g.fillRect(face-8,b.y-62,16,36);g.fillRect(face-8,b.y+26,16,36);
    g.fillStyle='#493a32';g.fillRect(face-10,b.y-19,20,38);
    g.fillStyle='#d7b36b';g.beginPath();g.arc(face-side*2,b.y,2.5,0,Math.PI*2);g.fill();
    // Tabela.
    const signW=Math.min(132,Math.max(72,b.name.length*5.1));
    g.fillStyle='#222a32';g.fillRect(b.x-signW/2,b.y-b.depth/2+22,signW,22);
    g.fillStyle='#fff1ce';g.font='bold 10px system-ui,sans-serif';g.textAlign='center';g.fillText(b.name,b.x,b.y-b.depth/2+37,signW-8);
    g.fillStyle=accent;g.font='800 8px system-ui,sans-serif';g.fillText(b.category,b.x,b.y-b.depth/2+56,signW-8);g.textAlign='left';
    // Kapı önünde belirgin eşik ışığı.
    g.fillStyle='rgba(255,220,145,.65)';g.fillRect(face-side*2,b.y-19,4,38);
  }
}

// ---------- Birinci şahıs iç mekân render motoru ----------
const INTERIOR_FOV=Math.PI/3.05;
let wallDepthCache=new Float32Array(512);
function drawInteriorProp(o,sx,baseY,unit,theme){
  const w=o.w*unit,h=o.h*unit;if(w<2||h<2)return;
  g.save();g.translate(sx,baseY);
  g.fillStyle='rgba(0,0,0,.24)';g.beginPath();g.ellipse(0,2,w*.62,Math.max(2,h*.09),0,0,Math.PI*2);g.fill();
  const wood='#80634c',dark='#3c3938',fabric='#657b83',accent=theme.accent;
  const box=(x,y,bw,bh,c,r=3)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,bw,bh,r);g.fill()};
  switch(o.type){
    case 'sofa':
      box(-w*.52,-h*.58,w*1.04,h*.55,dark,8);box(-w*.46,-h*.57,w*.92,h*.28,fabric,7);
      box(-w*.53,-h*.43,w*.16,h*.42,'#4d626b',5);box(w*.37,-h*.43,w*.16,h*.42,'#4d626b',5);box(-w*.18,-h*.56,w*.36,h*.16,'#a9b8b5',5);break;
    case 'bed':
      box(-w*.5,-h*.72,w,h*.68,wood,5);box(-w*.46,-h*.7,w*.92,h*.55,'#dedbd3',5);box(-w*.42,-h*.68,w*.36,h*.19,'#fff7e8',5);box(w*.06,-h*.68,w*.36,h*.19,'#fff7e8',5);box(-w*.5,-h*.82,w,h*.12,wood,3);break;
    case 'shelf':case 'bookshelf':case 'wardrobe':case 'locker':
      box(-w*.45,-h,w*.9,h,dark,3);box(-w*.4,-h*.96,w*.8,h*.9,wood,2);
      for(let i=1;i<4;i++){const yy=-h+i*h*.23;box(-w*.4,yy,w*.8,Math.max(2,h*.035),'#d2b18b',1);}
      if(o.type==='bookshelf'){for(let row=0;row<3;row++)for(let j=0;j<5;j++)box(-w*.35+j*w*.15,-h*.88+row*h*.25,w*.09,h*.2,['#a65b4b','#557f82','#c49a57','#6e6b8e'][((j+row)%4)],1)}
      if(o.type==='wardrobe'||o.type==='locker'){g.strokeStyle='#d3c6af';g.lineWidth=Math.max(1,unit*.018);g.beginPath();g.moveTo(0,-h*.96);g.lineTo(0,-h*.08);g.stroke()}break;
    case 'counter':case 'desk':case 'display':case 'vault':case 'atm':case 'elevator':
      box(-w*.5,-h*.58,w,h*.56,wood,4);g.fillStyle='#c29b70';g.beginPath();g.moveTo(-w*.56,-h*.58);g.lineTo(-w*.38,-h*.76);g.lineTo(w*.56,-h*.76);g.lineTo(w*.5,-h*.58);g.closePath();g.fill();
      if(o.type==='display'){box(-w*.4,-h*.95,w*.8,h*.34,'rgba(160,205,207,.8)',3);g.fillStyle=accent;for(let i=0;i<4;i++){g.beginPath();g.arc(-w*.28+i*w*.18,-h*.79,Math.max(2,unit*.055),0,7);g.fill()}}
      if(o.type==='atm'){box(-w*.25,-h*.93,w*.5,h*.32,'#303c4b',3);box(-w*.18,-h*.88,w*.36,h*.12,'#72b7c2',2);box(-w*.11,-h*.68,w*.22,h*.04,'#c9c4b8',1)}
      if(o.type==='vault'){box(-w*.42,-h*.98,w*.84,h*.42,'#45515c',4);g.strokeStyle='#b9c5c7';g.lineWidth=Math.max(1,unit*.025);g.beginPath();g.arc(0,-h*.77,w*.18,0,7);g.stroke()}
      if(o.type==='elevator'){box(-w*.42,-h*.98,w*.84,h*.42,'#879397',2);g.fillStyle='#27343c';g.fillRect(-w*.15,-h*.92,w*.3,h*.3);}
      break;
    case 'table':
      g.fillStyle=wood;g.beginPath();g.ellipse(0,-h*.53,w*.58,h*.22,0,0,7);g.fill();g.fillRect(-w*.38,-h*.5,w*.09,h*.48);g.fillRect(w*.29,-h*.5,w*.09,h*.48);break;
    case 'chair':
      box(-w*.36,-h*.62,w*.72,h*.22,accent,3);box(-w*.36,-h,w*.72,h*.38,wood,3);g.fillStyle=dark;g.fillRect(-w*.28,-h*.42,w*.09,h*.4);g.fillRect(w*.19,-h*.42,w*.09,h*.4);break;
    case 'plant':
      g.fillStyle='#9c6545';g.beginPath();g.moveTo(-w*.3,-h*.27);g.lineTo(w*.3,-h*.27);g.lineTo(w*.2,0);g.lineTo(-w*.2,0);g.closePath();g.fill();
      g.fillStyle='#47775c';for(let i=0;i<5;i++){g.beginPath();g.ellipse((i-2)*w*.11,-h*(.45+((i%2)*.12)),w*.16,h*.32,(i-2)*.22,0,7);g.fill()}break;
    case 'fridge':
      box(-w*.42,-h,w*.84,h,'#aab4b4',4);g.strokeStyle='#6b7778';g.lineWidth=Math.max(1,unit*.02);g.beginPath();g.moveTo(-w*.4,-h*.48);g.lineTo(w*.4,-h*.48);g.stroke();g.fillStyle='#4d6268';g.fillRect(w*.25,-h*.86,Math.max(2,w*.035),h*.22);break;
    case 'mirror':
      box(-w*.42,-h,w*.84,h,'#826e5e',5);box(-w*.34,-h*.94,w*.68,h*.86,'#9fc1c4',4);g.fillStyle='rgba(255,255,255,.32)';g.fillRect(-w*.24,-h*.88,w*.09,h*.68);break;
    case 'shower':case 'sink':
      box(-w*.48,-h*.5,w*.96,h*.46,'#c5d4d3',5);g.fillStyle='#e6eeee';g.beginPath();g.ellipse(0,-h*.47,w*.34,h*.1,0,0,7);g.fill();break;
    case 'tv':
      box(-w*.5,-h*.68,w,h*.55,'#20272e',4);box(-w*.43,-h*.63,w*.86,h*.44,'#76a3a7',2);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(-w*.36,-h*.56,w*.38,h*.025);break;
    case 'oven':
      box(-w*.45,-h,w*.9,h,'#55595c',4);box(-w*.32,-h*.68,w*.64,h*.38,'#20262a',3);g.fillStyle='#d6a65e';for(let i=0;i<4;i++){g.beginPath();g.arc(-w*.24+i*w*.16,-h*.84,Math.max(2,unit*.045),0,7);g.fill()}break;
    case 'piano':
      box(-w*.52,-h*.64,w*1.04,h*.58,'#252a2e',4);g.fillStyle='#eee7d8';for(let i=0;i<8;i++)g.fillRect(-w*.43+i*w*.11,-h*.62,w*.09,h*.18);g.fillStyle='#181b20';for(let i=0;i<6;i++)g.fillRect(-w*.37+i*w*.11,-h*.62,w*.045,h*.11);break;
    case 'aquarium':
      box(-w*.5,-h*.76,w,h*.72,'#4b5b5a',4);box(-w*.43,-h*.7,w*.86,h*.54,'#5fabb6',3);g.fillStyle='rgba(210,244,240,.48)';g.fillRect(-w*.4,-h*.68,w*.8,h*.08);g.fillStyle='#e5b65b';g.beginPath();g.ellipse(w*.12,-h*.45,w*.12,h*.055,0,0,7);g.fill();g.fillStyle='#47775c';g.fillRect(-w*.28,-h*.36,w*.07,h*.17);break;
    case 'fireplace':
      box(-w*.5,-h*.92,w,h*.92,'#795846',3);box(-w*.31,-h*.58,w*.62,h*.5,'#25282b',2);g.fillStyle='#e38b3b';g.beginPath();g.moveTo(-w*.18,-h*.12);g.quadraticCurveTo(-w*.27,-h*.45,0,-h*.5);g.quadraticCurveTo(w*.3,-h*.38,w*.17,-h*.12);g.fill();break;
    case 'lamp':
      g.fillStyle=dark;g.fillRect(-w*.035,-h*.55,w*.07,h*.55);g.fillStyle='#d3b777';g.beginPath();g.moveTo(-w*.3,-h*.55);g.lineTo(-w*.22,-h);g.lineTo(w*.22,-h);g.lineTo(w*.3,-h*.55);g.closePath();g.fill();break;
    case 'queue':
      g.strokeStyle='#b28b55';g.lineWidth=Math.max(2,unit*.05);g.beginPath();g.moveTo(-w*.42,-h*.75);g.lineTo(w*.42,-h*.75);g.stroke();g.fillStyle=wood;for(const x of[-w*.42,w*.42]){g.beginPath();g.arc(x,-h*.6,Math.max(2,unit*.04),0,7);g.fill()}break;
    default:
      box(-w*.45,-h*.7,w*.9,h*.65,accent,4);box(-w*.36,-h*.92,w*.72,h*.2,'#d7d1c7',3);
  }
  g.restore();
}
function drawInteriorScene(){
  if(!inside)return;
  g.setTransform(DPR,0,0,DPR,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
  const horizon=clamp(H*.455+interiorLookPitch,H*.34,H*.58),theme=inside.theme;
  const ceiling=g.createLinearGradient(0,0,0,horizon);ceiling.addColorStop(0,theme.ceiling);ceiling.addColorStop(1,'#aaa9a3');g.fillStyle=ceiling;g.fillRect(0,0,W,horizon);
  const floor=g.createLinearGradient(0,horizon,0,H);floor.addColorStop(0,'#88847b');floor.addColorStop(.25,theme.floor);floor.addColorStop(1,'#3b3937');g.fillStyle=floor;g.fillRect(0,horizon,W,H-horizon);
  // Zemindeki perspektifli karo çizgileri.
  g.strokeStyle='rgba(35,31,28,.18)';g.lineWidth=1;
  for(let i=1;i<=13;i++){const t=i/13,y=horizon+Math.pow(t,2.05)*(H-horizon);g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
  for(let i=-8;i<=8;i++){const x=W/2+i*W/16;g.beginPath();g.moveTo(W/2+(x-W/2)*.08,horizon);g.lineTo(x,H);g.stroke()}
  const dirX=Math.sin(inside.yaw),dirY=-Math.cos(inside.yaw),planeX=Math.cos(inside.yaw)*Math.tan(INTERIOR_FOV/2),planeY=Math.sin(inside.yaw)*Math.tan(INTERIOR_FOV/2);
  const strip=Math.max(3,Math.ceil(W/240)),wallDepth=wallDepthCache;wallDepth.fill(0);
  for(let sx=0;sx<W;sx+=strip){
    const cameraX=2*sx/W-1,rayX=dirX+planeX*cameraX,rayY=dirY+planeY*cameraX;
    let mapX=Math.floor(inside.x),mapY=Math.floor(inside.y),side=0,hit=0;
    const deltaX=Math.abs(1/(rayX||.00001)),deltaY=Math.abs(1/(rayY||.00001));
    let stepX,stepY,sideX,sideY;
    if(rayX<0){stepX=-1;sideX=(inside.x-mapX)*deltaX}else{stepX=1;sideX=(mapX+1-inside.x)*deltaX}
    if(rayY<0){stepY=-1;sideY=(inside.y-mapY)*deltaY}else{stepY=1;sideY=(mapY+1-inside.y)*deltaY}
    let guard=0;while(!hit&&guard++<48){if(sideX<sideY){sideX+=deltaX;mapX+=stepX;side=0}else{sideY+=deltaY;mapY+=stepY;side=1}
      if(mapY<0||mapY>=inside.h||mapX<0||mapX>=inside.w||inside.map[mapY][mapX]>0)hit=1;}
    let distance=side===0?(mapX-inside.x+(1-stepX)/2)/(rayX||.00001):(mapY-inside.y+(1-stepY)/2)/(rayY||.00001);
    distance=Math.max(.08,Math.abs(distance));wallDepth[Math.floor(sx/strip)]=distance;
    const wallH=Math.min(H*1.7,H*.93/distance),top=horizon-wallH*.5,bottom=horizon+wallH*.5;
    g.fillStyle=theme.wall;g.fillRect(sx,top,strip+1,wallH);
    const shade=clamp(distance/11+(side?.16:0),.08,.78);g.fillStyle='rgba(0,0,0,'+shade+')';g.fillRect(sx,top,strip+1,wallH);
    // Duvar sıvası ve pervaz hissi.
    if((mapX+mapY)%3===0){g.fillStyle='rgba(255,255,255,.08)';g.fillRect(sx,top+wallH*.24,1,wallH*.28)}
    g.fillStyle='rgba(30,28,25,.42)';g.fillRect(sx,bottom-wallH*.075,strip+1,wallH*.075);
    if(wallH>H*.25){g.fillStyle='rgba(255,255,255,.10)';g.fillRect(sx,top+wallH*.10,strip+1,Math.max(1,wallH*.012))}
  }
  // Objeleri uzaklıktan yakına çiz; gerçek birinci şahıs derinlik sıralaması.
  const focal=W/(2*Math.tan(INTERIOR_FOV/2)),rightX=Math.cos(inside.yaw),rightY=Math.sin(inside.yaw);
  const projected=projectedInterior;projected.length=0;
  for(const o of inside.props){const dx=o.x-inside.x,dy=o.y-inside.y,forward=dx*dirX+dy*dirY,side=dx*rightX+dy*rightY;if(forward>.35){const x=W/2+side*focal/forward;if(x>-W*.35&&x<W*1.35)projected.push({o,x,forward})}}
  projected.sort((a,b)=>b.forward-a.forward);
  for(const p of projected){const col=clamp(Math.floor(p.x/strip),0,wallDepth.length-1);if(p.forward>wallDepth[col]+.08)continue;const unit=Math.min(W,H)*.42/p.forward,base=horizon+H*.31/p.forward;drawInteriorProp(p.o,p.x,base,unit,theme)}
  // İç mekân NPC'leri: basit derinlikte çizilmiş ziyaretçi ve güvenlik figürleri.
  const drawPerson=n=>{if(n.active===false)return;const dx=n.x-inside.x,dy=n.y-inside.y,fw=dx*dirX+dy*dirY,sd=dx*rightX+dy*rightY;if(fw>.4){const x=W/2+sd*focal/fw,col=clamp(Math.floor(x/strip),0,wallDepth.length-1);if(fw>wallDepth[col]+.08)return;const unit=Math.min(W,H)*.22/fw,base=horizon+H*.22/fw,sw=Math.sin(tm*2.1+(n.ph||0))*unit*.025;g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.ellipse(x,base+unit*.04,unit*.29,unit*.08,0,0,Math.PI*2);g.fill();g.fillStyle=n.armed?'#34465b':n.alert?'#704346':'#8a674b';g.beginPath();g.roundRect(x-unit*.27+sw,base-unit*1.1,unit*.54,unit*.9,Math.max(2,unit*.1));g.fill();g.fillStyle=n.armed?'#273542':'#b98d6c';g.fillRect(x-unit*.35+sw,base-unit*.8,unit*.13,unit*.45);g.fillRect(x+unit*.22+sw,base-unit*.8,unit*.13,unit*.45);g.fillStyle='#d6a77f';g.beginPath();g.arc(x+sw*.4,base-unit*1.3,unit*.23,0,Math.PI*2);g.fill();if(n.armed){g.fillStyle='#1b2027';g.fillRect(x+unit*.19,base-unit*.78,unit*.34,Math.max(2,unit*.09));g.fillStyle='#aab2b5';g.fillRect(x+unit*.45,base-unit*.79,unit*.12,Math.max(1,unit*.06))}if(n.hitFlash>0){g.strokeStyle='rgba(255,235,190,'+Math.min(1,n.hitFlash*4)+')';g.lineWidth=Math.max(1,unit*.035);g.beginPath();g.ellipse(x,base-unit*.65,unit*.38,unit*.65,0,0,Math.PI*2);g.stroke()}if(weapon==='gun'&&aimedAt(n.x,n.y,10,.62)){const r=unit*.46;g.strokeStyle='#ffcc78';g.lineWidth=Math.max(1.2,unit*.025);g.beginPath();g.moveTo(x-r,base-unit*1.48);g.lineTo(x-r,base-unit*.95);g.lineTo(x-r*.55,base-unit*.95);g.moveTo(x+r,base-unit*1.48);g.lineTo(x+r,base-unit*.95);g.lineTo(x+r*.55,base-unit*.95);g.moveTo(x-r,base-unit*.15);g.lineTo(x-r,base-unit*.52);g.lineTo(x-r*.55,base-unit*.52);g.moveTo(x+r,base-unit*.15);g.lineTo(x+r,base-unit*.52);g.lineTo(x+r*.55,base-unit*.52);g.stroke()}}};
  for(const n of people)drawPerson(n);for(const n of guards)drawPerson(n);
  // İnce nişangâh ve elde/kol ucunda hafif görünüm.
  const aimExists=weapon==='gun'&&([...guards,...people].some(n=>n.active&&aimedAt(n.x,n.y,10,.62)));g.strokeStyle=aimExists?'rgba(255,112,92,.95)':'rgba(255,255,255,.72)';g.lineWidth=1.5;g.beginPath();g.moveTo(W/2-9,H*.49);g.lineTo(W/2-3,H*.49);g.moveTo(W/2+3,H*.49);g.lineTo(W/2+9,H*.49);g.moveTo(W/2,H*.49-9);g.lineTo(W/2,H*.49-3);g.moveTo(W/2,H*.49+3);g.lineTo(W/2,H*.49+9);g.stroke();
  const bob=Math.sin(tm*8.5)*1.5;
  if(weapon==='gun'&&Sprites.glock){const gunW=Math.min(W*.45,230),gunH=gunW*.64,recoil=gunRecoil*8;g.save();g.globalAlpha=.98;g.drawImage(Sprites.glock,W-gunW-18,H-gunH+16+bob+recoil,gunW,gunH);if(gunRecoil>.48){const flash=g.createRadialGradient(W-70,H-gunH+34+bob+recoil,2,W-70,H-gunH+34+bob+recoil,30);flash.addColorStop(0,'rgba(255,250,218,.95)');flash.addColorStop(.35,'rgba(255,190,95,.65)');flash.addColorStop(1,'rgba(255,150,50,0)');g.fillStyle=flash;g.fillRect(W-104,H-gunH+2+bob+recoil,68,68)}g.restore()}
  if(shotTrace?.inside&&shotTrace.t>0){const a=shotTrace.t/shotTrace.max;g.save();g.globalAlpha=a*.68;g.strokeStyle='#ffe3a6';g.lineWidth=2;g.beginPath();g.moveTo(W*.79,H*.84);g.lineTo(W*.52,H*.50);g.stroke();g.restore()}
  if(interiorImpactT>0){const a=Math.min(1,interiorImpactT/.12);g.save();g.globalAlpha=a;const ix=W*.5,iy=H*.49;g.fillStyle=interiorImpactHit?'rgba(255,196,105,.92)':'rgba(13,16,19,.88)';g.beginPath();g.arc(ix,iy,interiorImpactHit?4:3,0,Math.PI*2);g.fill();g.strokeStyle=interiorImpactHit?'rgba(255,224,160,.9)':'rgba(220,225,228,.72)';g.lineWidth=1.6;g.beginPath();g.arc(ix,iy,interiorImpactHit?12:8,0,Math.PI*2);g.stroke();g.restore()}
  g.fillStyle='rgba(0,0,0,.24)';g.beginPath();g.ellipse(W/2,H+10,Math.min(120,W*.22),26,0,Math.PI,Math.PI*2);g.fill();
  // İç mekân bilgi paneli.
  g.fillStyle='rgba(7,12,18,.72)';g.beginPath();g.roundRect(12+safe.l,12+safe.t,Math.min(260,W*.62),58,12);g.fill();
  g.textAlign='left';g.fillStyle='#fff';g.font='800 15px system-ui,sans-serif';g.fillText(currentBuilding?currentBuilding.name:'İÇ MEKÂN',24+safe.l,36+safe.t,Math.min(232,W*.56));
  g.fillStyle=theme.accent;g.font='700 10px system-ui,sans-serif';g.fillText((currentBuilding?currentBuilding.category:'')+'  •  BİRİNCİ ŞAHIS',24+safe.l,54+safe.t);
  g.fillStyle='rgba(7,12,18,.72)';g.beginPath();g.roundRect(W-164-safe.r,12+safe.t,152,58,12);g.fill();g.fillStyle='#fff';g.font='800 12px system-ui';g.textAlign='right';g.fillText(weapon==='gun'?'GLOCK 19 GEN 6':weapon==='bag'?'ÇANTA':'YUMRUK',W-24-safe.r,34+safe.t);g.font='700 11px system-ui';g.fillStyle=weapon==='gun'?'#ffd779':'#d7e0e8';g.fillText('MERMİ '+ammo+'  •  CAN '+Math.ceil(playerHealth),W-24-safe.r,53+safe.t);g.textAlign='left';
  const exitNear=Math.hypot(inside.x-inside.entrance.x,inside.y-inside.entrance.y)<1.65,prop=nearestInteriorProp();
  let hint=exitNear?'E: DIŞARI ÇIK':prop?'E: '+prop.label.toLocaleUpperCase('tr-TR'):'WASD / SOL JOYSTICK: GEZ  •  E: ETKİLE';
  if(touchUI())hint=exitNear?'ÇIK: DIŞARI ÇIK':prop?'ETKİLE: '+prop.label.toLocaleUpperCase('tr-TR'):'JOYSTICK: İLERİ / GERİ • YATAY: BAKIŞ';
  g.font='700 12px system-ui,sans-serif';const hw=Math.min(W-24,g.measureText(hint).width+28);g.fillStyle='rgba(0,0,0,.7)';g.beginPath();g.roundRect(W/2-hw/2,H-42-safe.b,hw,28,14);g.fill();g.fillStyle='#fff';g.textAlign='center';g.fillText(hint,W/2,H-23-safe.b);g.textAlign='left';
  drawShotFeedback();
if(pop){g.globalAlpha=Math.min(1,pop.t*2);g.fillStyle='#ffe09a';g.font='800 16px system-ui,sans-serif';g.textAlign='center';g.fillText(pop.s,W/2,H*.25);g.textAlign='left';g.globalAlpha=1}
  if(wanted>0){g.fillStyle='#ff6262';g.font='800 12px system-ui';g.textAlign='right';g.fillText('POLİS '+wanted+' ★',W-18-safe.r,86+safe.t);g.textAlign='left'}
  if(damageFlash>0){g.fillStyle='rgba(165,25,25,'+(damageFlash*.55)+')';g.fillRect(0,0,W,H)}
  if(paused){g.fillStyle='rgba(0,0,0,.62)';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='900 30px system-ui,sans-serif';g.textAlign='center';g.fillText('DURAKLATILDI',W/2,H/2);g.font='14px system-ui,sans-serif';g.fillText('Devam etmek için P veya dokun',W/2,H/2+30);g.textAlign='left'}
}
function lights(v,ang,nt,brake,isP){const c=Math.cos(ang),s=Math.sin(ang),hw=v.w*.3,hh=v.h/2;
for(const sx of[-1,1]){
gl(Sprites.glowR,v.x+sx*hw*c-hh*s,v.y+sx*hw*s+hh*c,brake?58:34,brake?.95:.3+.3*nt);
if(nt>.05)gl(Sprites.glowW,v.x+sx*hw*c+hh*s,v.y+sx*hw*s-hh*c,52,.9*nt)}
if(nt>.05){g.save();g.translate(v.x+hh*s,v.y-hh*c);g.rotate(ang);g.globalAlpha=nt*(isP?1:.45);g.drawImage(Sprites.cone,-45,-300,90,300);g.restore()}
if(v.sig&&Math.floor(tm*5)%2){for(const e of[-1,1])gl(Sprites.glowO,v.x+v.sig*v.w*.5*c-e*hh*s,v.y+v.sig*v.w*.5*s+e*hh*c,34,.95)}}
// Yürüyen karakter: yukarıdan görünüm, kol-bacak sallanır, koşarken daha hızlı ve geniş
function drawPed(){const amp=Math.min(1,ped.sp/110),run=ped.sp>CFG.walk*1.3,sw=Math.sin(ped.ph)*(run?7:4.5)*amp,sh=Skin.shirt();
g.save();g.translate(ped.x,ped.y);g.rotate(ped.a);g.scale(1.15,1.15);
g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.ellipse(2,3,10,8,0,0,7);g.fill();g.translate(0,-(ped.jumpH||0));
g.fillStyle='#222a3a';for(const e of[-1,1]){g.beginPath();g.ellipse(e*3.3,e*sw+1,2.6,4.2,0,0,7);g.fill()}
g.fillStyle=sh;for(const e of[-1,1]){g.beginPath();g.ellipse(e*8.6,-e*sw*.8-.5,2.5,5,0,0,7);g.fill()}
g.fillStyle='#e0b48a';for(const e of[-1,1]){g.beginPath();g.arc(e*8.6,-e*sw*.8-5,2,0,7);g.fill()}
if(carriedCash>0){const bagTones=['#263b49','#594b40','#355c50','#8a806d','#423b56','#45505a','#24282d','#777b80','#a64a45','#344a63'];g.fillStyle=bagTones[selectedBag]||'#263b49';g.beginPath();g.roundRect(-7,-7,14,14,4);g.fill();g.strokeStyle='rgba(230,230,230,.45)';g.lineWidth=1;g.beginPath();g.moveTo(-5,-8);g.quadraticCurveTo(0,-13,5,-8);g.stroke()}
if(weapon==='gun'&&Sprites.glock){g.save();g.translate(9,-16);g.rotate(-Math.PI/2);g.drawImage(Sprites.glock,-5,-4,10,16);if(shotCooldown>.15){g.fillStyle='rgba(255,220,135,.85)';g.beginPath();g.arc(0,-13,4+Math.random()*2,0,Math.PI*2);g.fill()}g.restore()}
g.fillStyle=sh;g.beginPath();g.ellipse(0,0,8,5.2,0,0,7);g.fill();
g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.ellipse(-1.5,-1.2,4.5,2,0,0,7);g.fill();
g.fillStyle='#2b1d14';g.beginPath();g.arc(0,.6,4.7,0,7);g.fill();
g.fillStyle='#e0b48a';g.beginPath();g.arc(0,-.9,3.8,0,7);g.fill();
g.restore()}
const Skin={shirt:()=>((Sprites.garageCars[skin]||Sprites.garageCars[0]).color)};
// Araba ekran dışında kaldıysa kenarda yön oku + mesafe göster
function carLocator(){const sx=W/2+shx+(car.x-camX)*zz,sy=H*.66+shy+(car.y-camY)*zz,m=34;
if(sx>-10&&sx<W+10&&sy>-10&&sy<H+10)return;
const cx=W/2,cy=H/2,a=Math.atan2(sy-cy,sx-cx),px=clamp(sx,m+safe.l,W-m-safe.r),py=clamp(sy,m+safe.t+120*(sx<260?1:0),H-m-safe.b-(touchUI()?150:0));
g.save();g.translate(px,py);g.fillStyle='rgba(0,0,0,.55)';g.beginPath();g.arc(0,0,22,0,7);g.fill();
g.rotate(a);g.fillStyle=Skin.shirt();g.beginPath();g.moveTo(15,0);g.lineTo(-6,-10);g.lineTo(-2,0);g.lineTo(-6,10);g.closePath();g.fill();g.restore();
g.fillStyle='#fff';g.font='700 12px system-ui,sans-serif';g.textAlign='center';g.fillText('Araba '+Math.round(Math.hypot(car.x-ped.x,car.y-ped.y)/10)+' m',clamp(px,40+safe.l,W-40-safe.r),py>H/2?py-30:py+38);g.textAlign='left'}
function applySlowMotionFX(){if(slowAim<=0)return;fxCtx.filter='grayscale(1) contrast(1.08)';fxCtx.drawImage(cv,0,0);g.setTransform(1,0,0,1,0,0);g.globalAlpha=.94;g.drawImage(fxCanvas,0,0);g.globalAlpha=1;g.filter='none';g.fillStyle='rgba(115,120,128,.09)';g.fillRect(0,0,cv.width,cv.height)}
function drawShotFeedback(){
  if(!shotFeedback||shotFeedback.t<=0||state!=='play'||mode==='drive')return;
  const alpha=Math.min(1,shotFeedback.t/.12);g.setTransform(DPR,0,0,DPR,0,0);
  const x=W*.5,y=H*.5,sz=12;
  g.save();g.globalAlpha=alpha;g.lineWidth=2.4;g.strokeStyle=shotFeedback.hit?'#7dffb0':'#ffcf72';
  g.beginPath();g.moveTo(x-sz,y-sz);g.lineTo(x-sz*.35,y-sz*.35);g.moveTo(x+sz,y-sz);g.lineTo(x+sz*.35,y-sz*.35);
  g.moveTo(x-sz,y+sz);g.lineTo(x-sz*.35,y+sz*.35);g.moveTo(x+sz,y+sz);g.lineTo(x+sz*.35,y+sz*.35);g.stroke();
  if(shotFeedback.hit){g.font='bold 13px system-ui';g.textAlign='center';g.fillStyle='#7dffb0';g.fillText(shotFeedback.label,x,y-30);g.textAlign='left'}
  g.restore();
}
function draw(dt){
if(mode==='interior'){drawInteriorScene();if(damageFlash>0){g.setTransform(DPR,0,0,DPR,0,0);g.fillStyle='rgba(180,22,22,'+(damageFlash*.45)+')';g.fillRect(0,0,W,H)}if(state==='over'){g.setTransform(DPR,0,0,DPR,0,0);g.fillStyle='rgba(0,0,0,.58)';g.fillRect(0,0,W,H);g.textAlign='center';g.fillStyle='#fff';g.font='900 '+Math.min(48,W/8)+'px system-ui,sans-serif';g.fillText('KARAKTER BAYILDI',W/2,H*.46);g.font='700 16px system-ui,sans-serif';g.fillText(touchUI()?'Tekrar denemek için dokun':'Boşluk / tıkla: yeniden başla',W/2,H*.52);g.textAlign='left'}if(paused){g.setTransform(DPR,0,0,DPR,0,0);g.fillStyle='rgba(0,0,0,.58)';g.fillRect(0,0,W,H);g.textAlign='center';g.fillStyle='#fff';g.font='900 34px system-ui,sans-serif';g.fillText('DURAKLATILDI',W/2,H/2);g.font='600 14px system-ui,sans-serif';g.fillText(touchUI()?'Devam etmek için dokun':'P / ESC: devam et',W/2,H/2+28);g.textAlign='left'}drawWheel();applySlowMotionFX();return}
const f=mode=='drive'?car:ped;
camLA+=((mode=='drive'?clamp(car.v*.15,0,170):0)-camLA)*Math.min(1,dt*3);
camZ+=((1-.2*Math.min(1,car.v/CFG.maxSpeed)-(nosOn?.05:0)+(mode=='walk'?.25:0))-camZ)*Math.min(1,dt*2.5);
camX+=((mode=='walk'?ped.x:car.x*.35)-camX)*Math.min(1,dt*6);camY=f.y-camLA-(mode==='walk'?walkCameraLift:0);
zz=S*camZ;shx=(Math.random()-.5)*shake*16;shy=(Math.random()-.5)*shake*16;
g.setTransform(DPR,0,0,DPR,0,0);g.fillStyle='#000';g.fillRect(0,0,W,H);wt();
const vh=H*.7/zz+140,top=camY-vh,bot=camY+vh,lx=camX-W/zz/2-140,rx=camX+W/zz/2+140;
g.fillStyle=pat.grass;g.fillRect(lx,top,rx-lx,bot-top);
decor(0,top,bot);
g.fillStyle=pat.road;g.fillRect(-lim-6,top,(lim+6)*2,bot-top);
g.fillStyle='rgba(0,0,0,.07)';for(let i=0;i<CFG.lanes;i++){const cx=laneX(i);g.fillRect(cx-22,top,9,bot-top);g.fillRect(cx+13,top,9,bot-top)}
g.fillStyle='rgba(255,255,255,.5)';for(let y=Math.floor(top/24)*24;y<bot;y+=24){g.fillRect(-half-8,y,8,12);g.fillRect(half,y,8,12)}
g.fillStyle=CFG.pal.line;g.fillRect(-half+2,top,4,bot-top);g.fillRect(half-6,top,4,bot-top);
const y0=Math.floor(top/80)*80;
for(let i=1;i<CFG.lanes;i++){const x=-half+L*i;if(i==CFG.lanes/2){g.fillStyle='#e8c547';g.fillRect(x-5,top,3,bot-top);g.fillRect(x+2,top,3,bot-top);g.fillStyle=CFG.pal.line}else for(let y=y0;y<bot;y+=80)g.fillRect(x-2,y,4,40)}
g.strokeStyle='rgba(12,12,12,.42)';g.lineWidth=4;g.lineCap='round';g.beginPath();for(const k of K)if(k&&k[1]>top&&k[1]<bot){g.moveTo(k[0],k[1]);g.lineTo(k[2],k[3])}g.stroke();
for(const s of[-1,1]){const x=s*(lim+10);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x-4+s*5,top,10,bot-top);
g.fillStyle=CFG.pal.rail;g.fillRect(x-4,top,8,bot-top);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(x-1,top,2,bot-top);
g.fillStyle=CFG.pal.railPost;for(let y=Math.floor(top/60)*60;y<bot;y+=60)g.fillRect(x-6,y,12,5)}
for(const c of coins){const k=Math.abs(Math.cos(tm*4+c.t));g.save();g.translate(c.x,c.y);g.scale(.25+.75*k,1);g.drawImage(Sprites.coin,-12,-12,24,24);g.restore()}
for(const n of npcs){spr(n,n.x,n.y,n.ang);if((n.damage||0)>0||n.windowBroken)drawVehicleDamage(n,Math.max(n.damage||0,n.windowBroken?2:0));if(n.hitFlash>0){g.save();g.globalAlpha=Math.min(.7,n.hitFlash*2.8);g.fillStyle='#ffe2aa';g.beginPath();g.arc(n.x,n.y-n.h*.25,9,0,Math.PI*2);g.fill();g.restore()}}
spr(car,car.x,car.y,car.yaw);drawVehicleDamage(car,Math.ceil((100-carHealth)/25));for(const q of police){spr(Sprites.police||Sprites.dark,q.x,q.y,0);if(q.fireT>0&&mode!=='interior'){g.save();g.strokeStyle='rgba(255,210,120,'+Math.min(1,q.fireT*8)+')';g.lineWidth=2;g.beginPath();g.moveTo(q.x,q.y);g.lineTo(mode==='drive'?car.x:ped.x,mode==='drive'?car.y:ped.y);g.stroke();g.restore()}g.save();g.translate(q.x,q.y);g.fillStyle=Math.floor((q.sirenT||0)*8)%2?'#ef4545':'#287cf1';g.fillRect(-12,-31,12,5);g.fillStyle=Math.floor((q.sirenT||0)*8)%2?'#287cf1':'#ef4545';g.fillRect(0,-31,12,5);g.restore();}
decor(1,top,bot);
drawBuildings(top,bot);
if(mode=='walk'){drawPed();drawWalkAimTarget()}
drawImpactMarks();drawWorldShotTrace();
for(const p of P){const q=p.l/p.m;
if(p.k==0){g.fillStyle='rgba(150,150,150,'+p.a*q+')';g.beginPath();g.arc(p.x,p.y,Math.max(.5,p.r),0,7);g.fill()}
else if(p.k==1){g.strokeStyle='rgba(255,190,80,'+q+')';g.lineWidth=2;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*.04,p.y-p.vy*.04);g.stroke()}
else if(p.k==2){g.globalCompositeOperation='lighter';g.fillStyle='rgba(90,170,255,'+p.a*q+')';g.beginPath();g.arc(p.x,p.y,Math.max(.5,p.r*q),0,7);g.fill();g.globalCompositeOperation='source-over'}
else{g.fillStyle=p.c;g.globalAlpha=q;g.fillRect(p.x-2,p.y-2,4,4);g.globalAlpha=1}}
// gece: karartma + farlar, stop lambaları, sinyaller (toplamsal ışık)
if(night>.01){g.setTransform(DPR,0,0,DPR,0,0);g.fillStyle='rgba(4,8,30,'+.66*night+')';g.fillRect(0,0,W,H);wt()}
g.globalCompositeOperation='lighter';
const dnk=keys.ArrowDown||keys.KeyS||keys.Space||TC.brake;
for(const n of npcs)lights(n,n.ang,night,n.br>0,false);
lights(car,car.yaw,night,mode=='walk'||(state=='play'&&dnk&&car.v>0),true);
g.globalCompositeOperation='source-over';g.globalAlpha=1;
if(damageFlash>0){g.setTransform(DPR,0,0,DPR,0,0);g.fillStyle='rgba(180,22,22,'+(damageFlash*.45)+')';g.fillRect(0,0,W,H)}
// ekran efektleri: hız çizgileri, vinyet, nitro
g.setTransform(DPR,0,0,DPR,0,0);
const sp=mode=='drive'?car.v/CFG.maxSpeed:0;
if(sp>.45){g.strokeStyle='rgba(255,255,255,'+Math.min(.3,(sp-.45)*.5+(nosOn?.12:0))+')';g.lineWidth=2;g.beginPath();
for(let i=0;i<16;i++){const xx=W/2+(i%2?1:-1)*(W*.28+hs(i*3.1)*W*.28),len=60+sp*160,yy=((hs(i*7.7)*H*1.4+tm*car.v*1.6)%(H+200))-100;g.moveTo(xx,yy);g.lineTo(xx,yy+len)}g.stroke()}
const vg=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.75);
vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,nosOn?'rgba(20,70,190,.5)':'rgba(0,0,0,'+(.3+.15*night)+')');g.fillStyle=vg;g.fillRect(0,0,W,H);
if(mode=='walk'&&state=='play')carLocator();
// HUD
const tu=touchUI(),hx=12+safe.l,hy=12+safe.t,kmh=Math.round(car.v*.2);
g.fillStyle='rgba(0,0,0,.58)';g.beginPath();g.roundRect(hx,hy,212,194,12);g.fill();
g.fillStyle='#fff';g.font='800 30px system-ui,sans-serif';g.fillText(kmh,hx+12,hy+34);const tw=g.measureText(kmh).width;
g.font='600 12px system-ui,sans-serif';g.fillStyle='rgba(255,255,255,.7)';g.fillText('km/h',hx+18+tw,hy+34);
g.textAlign='right';g.font='700 14px system-ui,sans-serif';g.fillStyle='#fff';g.fillText(mode=='drive'?(gear+1)+'. vites':'park',hx+184,hy+32);g.textAlign='left';
g.fillStyle='rgba(255,255,255,.18)';g.fillRect(hx+12,hy+44,188,6);g.fillRect(hx+12,hy+56,188,6);
g.fillStyle='hsl('+(120-rpm*120)+',85%,55%)';g.fillRect(hx+12,hy+44,188*rpm,6);
g.fillStyle=nosOn?'#9fdcff':'#3b9bff';g.fillRect(hx+12,hy+56,188*nos,6);
g.fillStyle='#fff';g.font='13px system-ui,sans-serif';g.fillText('Skor '+score+'  •  Rekor '+best,hx+12,hy+84);
g.drawImage(Sprites.coin,hx+10,hy+98,18,18);g.fillStyle='#ffd84a';g.font='800 15px system-ui,sans-serif';g.fillText(cn,hx+34,hy+112);g.fillStyle='#fff';g.font='700 12px system-ui';g.fillText((weapon==='gun'?'GLOCK 19 GEN 6':weapon==='bag'?bagNames[selectedBag]:'YUMRUK')+'  •  '+ammo+' M',hx+12,hy+132);g.fillText('ÇANTA '+carriedCash+'$  ('+bagCount+'/10)',hx+12,hy+149);g.fillText('BANK '+saveCash+'$  •  CAN '+Math.ceil(mode==='drive'?carHealth:playerHealth),hx+12,hy+166);if(wanted>0){g.fillStyle='#ff6666';g.fillText('POLİS '+wanted+' ★',hx+12,hy+182)}
g.textAlign='center';
drawShotFeedback();
if(pop){g.globalAlpha=Math.min(1,pop.t*2);g.fillStyle='#ffd84a';g.font='800 '+Math.round(20+Math.max(0,pop.t-1.1)*50)+'px system-ui,sans-serif';g.fillText(pop.s,W/2,H*.3);g.globalAlpha=1}
const hintY=tu?hy+148:H-30-safe.b;let hint='';
if(state=='play'&&mode=='drive'&&car.v<CFG.exitSpeed)hint=tu?'İN ile arabadan in':'E: arabadan in';
else if(state=='play'&&mode=='drive'&&dist<40)hint=tu?'Gaz: ilerle  •  NOS: hızlan':'W/↑ gaz  •  Shift nitro  •  P duraklat';
if(state=='play'&&mode=='walk'){const b=nearestBuilding();hint=b?('E: '+b.name+'  •  GİR'):(tu?'Sol joystick: yürü  •  Sağdaki BAKIŞ alanını sürükle  •  ZIPLA: demirlik':'WASD: yürü  •  Sağ tuşla sürükle: bakış  •  Space: demirlik zıplaması  •  E: kapı / araç')}
if(hint){g.font='600 14px system-ui,sans-serif';const w=g.measureText(hint).width+24;g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.roundRect(W/2-w/2,hintY-19,w,28,14);g.fill();g.fillStyle='#fff';g.fillText(hint,W/2,hintY)}
if(state=='title'){
  g.fillStyle='rgba(0,0,0,.80)';g.fillRect(0,0,W,H);
  g.textAlign='center';g.fillStyle='#fff';g.font='900 '+Math.min(39,W/9)+'px system-ui,sans-serif';g.fillText('FOREVYE VICE',W/2,H*.105);
  g.fillStyle='#ffd84a';g.font='800 13px system-ui,sans-serif';g.fillText('GARAJ  •  ARACINI SEÇ',W/2,H*.145);
  const model=Sprites.garageCars[skin]||Sprites.garageCars[0];
  // Seçili aracın büyük önizlemesi
  const px=12,py=H*.175,pw=W-24,ph=H*.32;
  g.fillStyle='rgba(15,19,30,.86)';g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=1;
  g.beginPath();g.roundRect(px,py,pw,ph,18);g.fill();g.stroke();
  g.fillStyle='rgba(255,255,255,.58)';g.font='700 10px system-ui,sans-serif';g.fillText('SEÇİLİ ARAÇ',W/2,py+18);
  const previewH=Math.min(112,H*.175),previewW=previewH*(model.sprite.width/model.sprite.height);
  g.save();g.shadowColor=model.color;g.shadowBlur=17;g.drawImage(model.sprite,W/2-previewW/2,py+24,previewW,previewH);g.restore();
  g.fillStyle='#fff';g.font='900 '+Math.min(22,W/15)+'px system-ui,sans-serif';g.fillText(model.name,W/2,py+previewH+43);
  g.fillStyle='rgba(255,255,255,.68)';g.font='600 11px system-ui,sans-serif';g.fillText(model.desc,W/2,py+previewH+60);
  // Beş eski seçenek ve beş yeni araç aynı garajda, iki satır halinde
  const count=5,gap=6,tw=Math.min(92,(W-36-gap*4)/count),th=Math.min(65,H*.095),total=tw*count+gap*4,x0=(W-total)/2;
  const y1=H*.535,y2=y1+th+7;garageHit=[];
  for(let i=0;i<10;i++){
    const col=i%5,row=Math.floor(i/5),x=x0+col*(tw+gap),y=row?y2:y1,v=Sprites.garageCars[i],selected=i===skin;
    g.fillStyle=selected?'rgba(255,216,74,.22)':'rgba(255,255,255,.075)';g.strokeStyle=selected?'#ffd84a':'rgba(255,255,255,.18)';g.lineWidth=selected?2:1;
    g.beginPath();g.roundRect(x,y,tw,th,9);g.fill();g.stroke();
    const iw=Math.min(24,tw*.38),ih=th*.58;g.drawImage(v.sprite,x+tw/2-iw/2,y+3,iw,ih);
    g.fillStyle=selected?'#ffe08a':'rgba(255,255,255,.88)';g.font='800 '+Math.max(8,Math.min(10,tw*.145))+'px system-ui,sans-serif';g.fillText(v.short,x+tw/2,y+th-6,tw-4);
    garageHit.push([x,y,tw,th,i]);
  }
  const bw=Math.min(260,W-64),bh=Math.max(42,Math.min(54,H*.075)),bx=(W-bw)/2,by=H*.795;
  g.fillStyle='#ffd84a';g.beginPath();g.roundRect(bx,by,bw,bh,14);g.fill();
  g.fillStyle='#171717';g.font='900 15px system-ui,sans-serif';g.fillText('SÜRÜŞE BAŞLA',W/2,by+bh*.63);garageStartHit=[bx,by,bw,bh];
  g.fillStyle='rgba(255,255,255,.62)';g.font='600 10px system-ui,sans-serif';g.fillText(tu?'Aracı seç ve sürüşe başla':'← / → araç seç  •  ENTER başla',W/2,H*.91);
  g.fillStyle='rgba(255,255,255,.48)';g.font='10px system-ui,sans-serif';g.fillText('Rekor '+best+'  •  v1.9.0  •  45 KEŞFEDİLEBİLİR MEKÂN',W/2,H*.945);
  g.textAlign='left';
}
if(state=='over'){g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='800 '+Math.min(56,W/7)+'px system-ui,sans-serif';g.fillText('KAZA!',W/2,H/2-10);
g.font='700 20px system-ui,sans-serif';g.fillStyle=newBest?'#ffd84a':'#fff';g.fillText(newBest?'YENİ REKOR!  Skor '+score:'Skor '+score+'  •  Rekor '+best,W/2,H/2+26);
g.fillStyle='#fff';g.font='16px system-ui,sans-serif';g.fillText(tu?'Tekrar denemek için dokun':'Boşluk / tıkla: tekrar dene',W/2,H/2+56);
g.fillStyle='rgba(255,255,255,.7)';g.font='14px system-ui,sans-serif';g.fillText('Altın '+cn+'  •  En yüksek hız '+Math.round(topV*.2)+' km/h',W/2,H/2+86)}
if(paused){g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='800 '+Math.min(44,W/9)+'px system-ui,sans-serif';g.fillText('DURAKLATILDI',W/2,H/2);
g.font='16px system-ui,sans-serif';g.fillText(tu?'Devam için dokun':'P: devam  •  M: ses aç/kapa',W/2,H/2+34)}
g.textAlign='left';drawWheel();applySlowMotionFX()}
// ---------- Kamera bakışı: mobil sağ bakış pedi + PC sağ tuş sürükleme ----------
const lookPad=document.getElementById('lookPad'),lookKnob=document.getElementById('lookKnob');let lookId=null,lookLastX=0,lookLastY=0,mouseLookId=null;
function cameraLook(dx,dy){if(!Number.isFinite(dx)||!Number.isFinite(dy))return;if(mode==='interior'&&inside){inside.yaw=wrapAngle(inside.yaw+dx*.008);interiorLookPitch=clamp(interiorLookPitch-dy*.42,-58,58)}else if(mode==='walk'){ped.a=wrapAngle(ped.a+dx*.008);walkCameraLift=clamp(walkCameraLift-dy*.62,-100,100)}}
function updateLookPad(dx,dy){const max=lookPad?lookPad.clientWidth*.22:22;const x=clamp(dx/90,-1,1)*max,y=clamp(dy/90,-1,1)*max;if(lookKnob)lookKnob.style.transform=`translate(${x}px,${y}px)`}
if(lookPad){lookPad.addEventListener('pointerdown',e=>{if(state!=='play'||paused){e.preventDefault();e.stopPropagation();return}if(wheel){e.preventDefault();e.stopPropagation();return}lookId=e.pointerId;lookLastX=e.clientX;lookLastY=e.clientY;try{lookPad.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault();e.stopPropagation()});lookPad.addEventListener('pointermove',e=>{if(e.pointerId!==lookId)return;const dx=e.clientX-lookLastX,dy=e.clientY-lookLastY;cameraLook(dx,dy);lookLastX=e.clientX;lookLastY=e.clientY;updateLookPad(dx,dy);e.preventDefault();e.stopPropagation()});const endLook=e=>{if(e.pointerId!==lookId)return;lookId=null;if(lookKnob)lookKnob.style.transform='translate(0,0)';e.preventDefault();e.stopPropagation()};lookPad.addEventListener('pointerup',endLook);lookPad.addEventListener('pointercancel',endLook)}
addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===2&&state==='play'&&!paused&&!wheel&&!e.target.closest('#ui,#lookPad')){mouseLookId=e.pointerId;lookLastX=e.clientX;lookLastY=e.clientY;e.preventDefault()}});
addEventListener('pointermove',e=>{if(e.pointerId!==mouseLookId)return;const dx=e.clientX-lookLastX,dy=e.clientY-lookLastY;cameraLook(dx,dy);lookLastX=e.clientX;lookLastY=e.clientY;e.preventDefault()});
const endMouseLook=e=>{if(e.pointerId===mouseLookId)mouseLookId=null};addEventListener('pointerup',endMouseLook);addEventListener('pointercancel',endMouseLook);
// ---------- Girdi olayları ----------
addEventListener('keydown',e=>{audioInit();keys[e.code]=1;
if(state=='title'){if(e.code=='ArrowLeft')setSkin(skin-1);else if(e.code=='ArrowRight')setSkin(skin+1);else if(e.code=='Space'||e.code=='Enter')startGame()}
if(e.code=='KeyE'&&!e.repeat)toggle();if(e.code=='KeyF'&&!e.repeat)shoot();if(e.code=='KeyR'&&!e.repeat&&vaultBroken)pickCash();if(e.code=='KeyQ'&&!e.repeat){wheel=!wheel;wheelPage='main';clearInput()}
if(e.code==='Escape'&&wheel){wheel=false;wheelPage='main'}else if((e.code=='KeyP'||e.code=='Escape')&&!e.repeat&&state!='over'&&state!='title')paused=!paused;
if(e.code=='KeyM'&&!e.repeat){muted=!muted;saveMute()}
if((e.code=='Space'||e.code=='Enter')&&state=='over'&&performance.now()-overAt>500)reset();
if(e.code.startsWith('Arrow')||e.code=='Space')e.preventDefault()});
addEventListener('keyup',e=>keys[e.code]=0);
addEventListener('pointerdown',e=>{audioInit();if(e.target.closest&&e.target.closest('#ps,#mu'))return;if(wheel){
  if(wheelPage==='main'){
    const gap=Math.min(W*.27,118),r=Math.min(52,W*.14),opts=[{k:'fists',x:W/2-gap,y:H*.49},{k:'gun',x:W/2,y:H*.49},{k:'bag',x:W/2+gap,y:H*.49}];
    let bestOpt=null,bd=Infinity;for(const o of opts){const d=Math.hypot(e.clientX-o.x,e.clientY-o.y);if(d<bd){bd=d;bestOpt=o}}
    if(bestOpt&&bd<r+22){if(bestOpt.k==='bag'){wheelPage='bags';return}weapon=bestOpt.k;wheel=false;wheelPage='main';pop={t:1,s:weapon==='gun'?'GLOCK 19 GEN 6 SEÇİLDİ':'YUMRUK SEÇİLDİ'};return}
    if(e.clientY>H*.72){wheel=false;wheelPage='main'}
  }else{
    const gapX=Math.min(135,W*.34),gapY=Math.min(58,H*.09),startY=H*.29;let bi=-1,bd=Infinity;
    for(let i=0;i<bagNames.length;i++){const x=W/2+(i%2?gapX/2:-gapX/2),y=startY+Math.floor(i/2)*gapY,d=Math.hypot(e.clientX-x,e.clientY-y);if(d<bd){bd=d;bi=i}}
    if(bd<Math.max(34,gapX*.48)){selectedBag=bi;weapon='bag';wheel=false;wheelPage='main';pop={t:1,s:bagNames[bi].toLocaleUpperCase('tr-TR')+' SEÇİLDİ'};return}
    if(e.clientY<H*.22){wheelPage='main';return}
  }
  return;
}
if(state=='title'){const hit=garageHit.find(h=>e.clientX>=h[0]&&e.clientX<=h[0]+h[2]&&e.clientY>=h[1]&&e.clientY<=h[1]+h[3]);if(hit)setSkin(hit[4]);else if(garageStartHit&&e.clientX>=garageStartHit[0]&&e.clientX<=garageStartHit[0]+garageStartHit[2]&&e.clientY>=garageStartHit[1]&&e.clientY<=garageStartHit[1]+garageStartHit[3])startGame();return}
if(paused){paused=false;return}if(state=='over'&&performance.now()-overAt>700)reset()});
let wheelHoldTimer=0;addEventListener('pointerdown',e=>{if(e.button===2||e.target.closest&&e.target.closest('#ui,#lookPad'))return;if(state!=='play'||paused)return;wheelHoldTimer=setTimeout(()=>{wheel=true;wheelPage='main';clearInput()},520)});addEventListener('pointerup',()=>clearTimeout(wheelHoldTimer));addEventListener('pointercancel',()=>clearTimeout(wheelHoldTimer));
TC.onAct=toggle;TC.onTap=k=>{if(k=='fire')shoot();else if(k=='ps'&&state=='play')paused=!paused;else if(k=='mu'){muted=!muted;saveMute()}};
const autoPause=()=>{clearInput();if(state=='play')paused=true};
addEventListener('blur',autoPause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause();last=performance.now()});
let last=performance.now(),accumulator=0;const FIXED_DT=1/60;
reset();state='title';
(function loop(t){
  const frameDt=Math.min(.05,Math.max(0,(t-last)/1000));last=t;
  if(state==='title'){clearInput();car.v=0;accumulator=0}
  else if(!paused){accumulator=Math.min(.12,accumulator+frameDt);let steps=0;while(accumulator>=FIXED_DT&&steps<5){const slow=slowAim>0?.32:1,simDt=FIXED_DT*slow;tm+=simDt;update(simDt,FIXED_DT);accumulator-=FIXED_DT;steps++}}
  syncUI();draw(paused?0:frameDt);sfx(frameDt);requestAnimationFrame(loop)
})(last);
})();
