// Araçlar, bitkiler ve dokular kodla çizilir (dosya/telif yok, bütçe 0)
const Sprites={};
// Eski iOS/Android tarayıcılar için roundRect desteği
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){r=Math.min(r,w/2,h/2);
this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()};

function mk(w,h,fn){const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const x=c.getContext('2d');x.scale(2,2);fn(x,w,h);return c}
function rr(x,a,b,w,h,r){x.beginPath();x.roundRect(a,b,w,h,r)}
function shade(h,a){const n=parseInt(h.slice(1),16),f=v=>Math.max(0,Math.min(255,v+a));return 'rgb('+f(n>>16)+','+f((n>>8)&255)+','+f(n&255)+')'}
function car(col,w,h,o={}){return mk(w+8,h+8,x=>{x.translate(4,4);
x.fillStyle='rgba(0,0,0,.3)';rr(x,3,5,w,h,11);x.fill();
x.fillStyle='#0c0d0f';for(const yy of[.13,.68])for(const xx of[-2,w-2]){rr(x,xx,h*yy,4,h*.19,2);x.fill()}
const gr=x.createLinearGradient(0,0,w,0);gr.addColorStop(0,shade(col,28));gr.addColorStop(.5,col);gr.addColorStop(1,shade(col,-45));
x.fillStyle=gr;rr(x,0,0,w,h,11);x.fill();
const sh=x.createLinearGradient(0,0,0,h);sh.addColorStop(0,'rgba(255,255,255,.2)');sh.addColorStop(.5,'rgba(255,255,255,0)');sh.addColorStop(1,'rgba(0,0,0,.2)');
x.fillStyle=sh;rr(x,0,0,w,h,11);x.fill();
x.fillStyle=shade(col,-35);rr(x,-3,h*.34,4,6,2);x.fill();rr(x,w-1,h*.34,4,6,2);x.fill();
if(o.stripe){x.fillStyle='rgba(255,255,255,.8)';x.fillRect(w*.42,2,w*.06,h-4);x.fillRect(w*.52,2,w*.06,h-4)}
x.fillStyle='#16222d';rr(x,w*.12,h*(o.van?.1:.27),w*.76,h*.15,4);x.fill();
x.fillStyle='rgba(255,255,255,.22)';x.beginPath();x.moveTo(w*.18,h*(o.van?.11:.28));x.lineTo(w*.42,h*(o.van?.11:.28));x.lineTo(w*.3,h*(o.van?.24:.41));x.lineTo(w*.16,h*(o.van?.24:.41));x.fill();
if(o.van){x.fillStyle=shade(col,12);rr(x,w*.1,h*.28,w*.8,h*.64,6);x.fill()}
else{x.fillStyle='#16222d';rr(x,w*.14,h*.7,w*.72,h*.1,4);x.fill();x.fillStyle=shade(col,15);rr(x,w*.14,h*.42,w*.72,h*.28,5);x.fill()}
x.fillStyle='#ffe9a8';x.fillRect(w*.08,1,w*.2,4);x.fillRect(w*.72,1,w*.2,4);
x.fillStyle='rgba(255,255,255,.24)';x.fillRect(w*.30,h*.08,w*.40,2);x.fillRect(w*.18,h*.64,w*.64,1);
x.fillStyle='#9c1d1d';x.fillRect(w*.08,h-5,w*.22,4);x.fillRect(w*.7,h-5,w*.22,4);
// Lastik yanağı ve jant detayları
x.fillStyle='#0a0c0f';for(const yy of[.16,.72])for(const xx of[-2,w-2]){rr(x,xx,h*yy,4,h*.13,2);x.fill();x.fillStyle='#7d858b';x.fillRect(xx+1,h*yy+h*.045,2,h*.035);x.fillStyle='#0a0c0f'}
if(o.police){x.fillStyle='#f0f1f2';rr(x,w*.08,h*.47,w*.84,h*.12,2);x.fill();x.fillStyle='#1f2d49';x.fillRect(w*.13,h*.48,w*.74,h*.08);x.fillStyle='#242a32';rr(x,w*.29,h*.02,w*.42,5,2);x.fill();x.fillStyle='#e84a4a';rr(x,w*.29,h*.015,w*.18,4,2);x.fill();x.fillStyle='#377de8';rr(x,w*.53,h*.015,w*.18,4,2);x.fill();}})}
function truck(cab,tr,w,h){return mk(w+8,h+8,x=>{x.translate(4,4);
x.fillStyle='rgba(0,0,0,.28)';rr(x,3,4,w,h,5);x.fill();
x.fillStyle='#0c0d0f';for(const yy of[10,h-46,h-26])for(const xx of[-2,w-2]){rr(x,xx,yy,4,18,2);x.fill()}x.fillStyle=cab;rr(x,2,0,w-4,34,7);x.fill();x.fillStyle='#16222d';rr(x,w*.14,8,w*.72,10,3);x.fill();
x.fillStyle=tr;rr(x,0,36,w,h-36,4);x.fill();x.fillStyle='rgba(0,0,0,.12)';
for(let i=46;i<h-6;i+=14)x.fillRect(2,i,w-4,3);x.fillStyle='rgba(255,255,255,.25)';x.fillRect(0,36,w*.3,h-36)})}
function palm(){return mk(120,120,x=>{x.translate(60,60);
x.fillStyle='rgba(0,0,0,.2)';x.beginPath();x.arc(8,8,34,0,7);x.fill();
for(let i=0;i<9;i++){x.save();x.rotate(i*Math.PI*2/9);x.fillStyle=i%2?'#2f6b2a':'#3f8a35';
x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(15,-20,2,-54);x.quadraticCurveTo(-15,-22,0,0);x.fill();x.restore()}
x.fillStyle='#6b4a2a';x.beginPath();x.arc(0,0,6,0,7);x.fill()})}
function rock(){return mk(60,60,x=>{x.translate(30,30);x.fillStyle='rgba(0,0,0,.2)';x.beginPath();x.arc(4,4,22,0,7);x.fill();
x.fillStyle='#8d8f8c';x.beginPath();for(let i=0;i<9;i++){const a=i/9*6.28,r=17+(i*7%5)*2;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.fill();
x.fillStyle='rgba(255,255,255,.2)';x.beginPath();x.arc(-5,-5,9,0,7);x.fill()})}
function agave(){return mk(50,50,x=>{x.translate(25,25);for(let i=0;i<11;i++){x.save();x.rotate(i*.57);x.fillStyle=i%2?'#3d7a45':'#4f9456';
x.beginPath();x.moveTo(-3,0);x.lineTo(0,-22);x.lineTo(3,0);x.fill();x.restore()}})}
function tex(base,fn){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,256,256);fn(x);return c}
function glow(c){return mk(64,64,x=>{const r=x.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,c);r.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=r;x.fillRect(0,0,64,64)})}
function cone(){return mk(90,300,x=>{const r=x.createLinearGradient(0,300,0,0);r.addColorStop(0,'rgba(255,240,190,.5)');r.addColorStop(1,'rgba(255,240,190,0)');x.fillStyle=r;x.beginPath();x.moveTo(33,300);x.lineTo(57,300);x.lineTo(90,0);x.lineTo(0,0);x.fill()})}
function init(){
const P=CFG.pal,C=P.cars;
Sprites.player=car(C.player,40,78,{stripe:1});Sprites.red=car(C.red,38,72);Sprites.dark=car(C.dark,38,74);Sprites.grey=car(C.grey,40,78);
Sprites.white=car(C.white,46,96,{van:1});Sprites.truck=truck('#8d9196','#d9dcde',50,170);Sprites.truckRed=truck(C.redTruck,'#b9bdc0',50,150);
Sprites.glowW=glow('rgba(255,244,205,1)');Sprites.glowR=glow('rgba(255,40,30,1)');Sprites.glowO=glow('rgba(255,160,20,1)');Sprites.cone=cone();
Sprites.police=car('#26364b',40,78,{police:1});
Sprites.glock=mk(220,140,x=>{
  x.save();x.translate(8,8);
  // Silencer: matte metal tube with concentric end cap
  const sil=x.createLinearGradient(0,42,0,68);sil.addColorStop(0,'#555e65');sil.addColorStop(.45,'#1d252c');sil.addColorStop(1,'#687078');
  x.fillStyle='rgba(0,0,0,.3)';x.beginPath();x.ellipse(118,116,88,12,0,0,Math.PI*2);x.fill();
  x.fillStyle=sil;x.beginPath();x.roundRect(65,35,142,28,12);x.fill();x.strokeStyle='#9aa1a5';x.lineWidth=2;x.stroke();
  x.fillStyle='#161b20';x.fillRect(193,40,12,18);x.fillStyle='#899197';x.fillRect(200,43,5,12);
  // Slide and compact pistol frame
  const metal=x.createLinearGradient(0,58,0,98);metal.addColorStop(0,'#4c555d');metal.addColorStop(.5,'#20272e');metal.addColorStop(1,'#677078');
  x.fillStyle=metal;x.beginPath();x.roundRect(30,57,150,37,8);x.fill();x.strokeStyle='#11171d';x.lineWidth=3;x.stroke();
  x.fillStyle='#111820';x.fillRect(42,64,105,4);x.fillStyle='#9aa2a8';x.fillRect(48,72,82,2);
  x.fillStyle='#151b21';x.beginPath();x.moveTo(104,91);x.lineTo(142,91);x.lineTo(136,127);x.quadraticCurveTo(132,134,123,133);x.lineTo(106,126);x.closePath();x.fill();
  const grip=x.createLinearGradient(106,90,140,132);grip.addColorStop(0,'#313a42');grip.addColorStop(1,'#11171d');x.fillStyle=grip;x.beginPath();x.roundRect(105,88,39,49,7);x.fill();
  x.strokeStyle='rgba(220,226,230,.35)';x.lineWidth=2;for(let i=0;i<5;i++){x.beginPath();x.moveTo(111,99+i*6);x.lineTo(137,105+i*6);x.stroke()}
  x.fillStyle='#8b949a';x.fillRect(71,52,8,6);x.fillRect(164,52,8,6);
  x.fillStyle='rgba(255,255,255,.12)';x.beginPath();x.roundRect(38,59,100,5,3);x.fill();
  x.restore();
});
Sprites.palm=palm();Sprites.rock=rock();Sprites.agave=agave();
Sprites.grassTile=tex(P.grass[0],x=>{x.globalAlpha=.35;for(let i=0;i<500;i++){x.fillStyle=P.grass[i%3];const px=Math.random()*256,py=Math.random()*256,r=4+Math.random()*14;
for(const dx of[-256,0,256])for(const dy of[-256,0,256]){x.beginPath();x.arc(px+dx,py+dy,r,0,7);x.fill()}}
x.globalAlpha=.5;for(let i=0;i<900;i++){x.fillStyle=i%2?'#5f6a1d':'#a3ad4a';x.fillRect(Math.random()*255,Math.random()*255,2,3)}});
Sprites.roadTile=tex(P.road,x=>{for(let i=0;i<2500;i++){x.fillStyle=i%2?'rgba(255,255,255,.07)':'rgba(0,0,0,.12)';x.fillRect(Math.random()*255,Math.random()*255,2,2)}});
}
init();

// Araba renk seçenekleri + altın
Sprites.skinCols=['#2b9bc4','#c93a3a','#e8c547','#3fae5a','#8a5bd6'];
Sprites.skins=Sprites.skinCols.map(c=>car(c,40,78,{stripe:1}));
// Garajda seçilebilen 5 yeni model. Tüm araçlar Canvas ile çizilir.
function detailedCar(color,kind){
  const specs={
    murat:{w:42,h:82,roof:[.30,.69],window:.18,shape:'round',accent:'#d8d6c8',trim:true},
    sahin:{w:42,h:84,roof:[.29,.70],window:.16,shape:'box',accent:'#d8d8d2',trim:true},
    toros:{w:44,h:92,roof:[.25,.76],window:.15,shape:'wagon',accent:'#d7d0bd',trim:true},
    egea:{w:44,h:84,roof:[.30,.69],window:.17,shape:'modern',accent:'#a9c3d6'},
    bmw:{w:46,h:80,roof:[.32,.68],window:.17,shape:'sport',accent:'#cbd4dc'}
  }[kind];
  const {w,h,roof,shape,accent}=specs;
  return mk(w+8,h+8,x=>{
    x.translate(4,4);
    // Gölge ve lastikler
    x.fillStyle='rgba(0,0,0,.34)';x.beginPath();x.ellipse(w/2+2,h/2+4,w*.48,h*.48,0,0,Math.PI*2);x.fill();
    x.fillStyle='#101216';
    for(const yy of [.18,.68])for(const xx of [-2,w-3]){rr(x,xx,h*yy,5,h*.17,2);x.fill();}
    // Kaporta silüeti: her modelin gövde oranı farklı
    const body=x.createLinearGradient(0,0,w,0);body.addColorStop(0,shade(color,34));body.addColorStop(.48,color);body.addColorStop(1,shade(color,-42));
    x.fillStyle=body;x.strokeStyle=shade(color,-65);x.lineWidth=1.1;x.beginPath();
    if(shape==='round'){
      x.moveTo(w*.31,0);x.quadraticCurveTo(w*.12,1,w*.10,h*.16);x.lineTo(w*.055,h*.77);x.quadraticCurveTo(w*.07,h*.98,w*.28,h);x.lineTo(w*.72,h);x.quadraticCurveTo(w*.93,h*.98,w*.945,h*.77);x.lineTo(w*.90,h*.16);x.quadraticCurveTo(w*.88,1,w*.69,0);x.closePath();
    }else if(shape==='box'){
      x.moveTo(w*.25,0);x.lineTo(w*.75,0);x.lineTo(w*.90,h*.10);x.lineTo(w*.94,h*.88);x.lineTo(w*.82,h);x.lineTo(w*.18,h);x.lineTo(w*.06,h*.88);x.lineTo(w*.10,h*.10);x.closePath();
    }else if(shape==='wagon'){
      x.moveTo(w*.27,0);x.lineTo(w*.73,0);x.quadraticCurveTo(w*.91,2,w*.92,h*.11);x.lineTo(w*.94,h*.91);x.quadraticCurveTo(w*.93,h,w*.75,h);x.lineTo(w*.25,h);x.quadraticCurveTo(w*.07,h,w*.06,h*.91);x.lineTo(w*.08,h*.11);x.quadraticCurveTo(w*.09,2,w*.27,0);x.closePath();
    }else if(shape==='modern'){
      x.moveTo(w*.34,0);x.quadraticCurveTo(w*.12,0,w*.10,h*.17);x.lineTo(w*.055,h*.76);x.quadraticCurveTo(w*.04,h*.96,w*.25,h);x.lineTo(w*.75,h);x.quadraticCurveTo(w*.96,h*.96,w*.945,h*.76);x.lineTo(w*.90,h*.17);x.quadraticCurveTo(w*.88,0,w*.66,0);x.closePath();
    }else{
      x.moveTo(w*.30,0);x.quadraticCurveTo(w*.10,0,w*.09,h*.18);x.lineTo(w*.015,h*.78);x.quadraticCurveTo(w*.02,h*.97,w*.26,h);x.lineTo(w*.74,h);x.quadraticCurveTo(w*.98,h*.97,w*.985,h*.78);x.lineTo(w*.91,h*.18);x.quadraticCurveTo(w*.90,0,w*.70,0);x.closePath();
    }
    x.fill();x.stroke();
    // Kaput ve bagaj çizgileri
    x.fillStyle='rgba(255,255,255,.13)';rr(x,w*.18,h*.045,w*.64,h*.19,5);x.fill();
    x.strokeStyle='rgba(20,25,30,.28)';x.lineWidth=.8;x.beginPath();x.moveTo(w*.13,h*.27);x.lineTo(w*.87,h*.27);x.moveTo(w*.13,h*.82);x.lineTo(w*.87,h*.82);x.stroke();
    // Camlar / kabin
    const roofTop=h*roof[0],roofBottom=h*roof[1];
    x.fillStyle='#142532';x.strokeStyle='rgba(220,237,245,.45)';x.lineWidth=1;
    x.beginPath();
    if(shape==='box'){
      x.moveTo(w*.19,roofTop+h*.035);x.lineTo(w*.81,roofTop+h*.035);x.lineTo(w*.78,roofBottom-h*.02);x.lineTo(w*.22,roofBottom-h*.02);
    }else if(shape==='wagon'){
      x.moveTo(w*.17,roofTop);x.lineTo(w*.83,roofTop);x.lineTo(w*.84,roofBottom);x.lineTo(w*.16,roofBottom);
    }else if(shape==='sport'){
      x.moveTo(w*.22,roofTop+h*.02);x.lineTo(w*.78,roofTop+h*.02);x.lineTo(w*.73,roofBottom-h*.02);x.lineTo(w*.27,roofBottom-h*.02);
    }else{
      x.moveTo(w*.20,roofTop+h*.03);x.lineTo(w*.80,roofTop+h*.03);x.lineTo(w*.77,roofBottom-h*.02);x.lineTo(w*.23,roofBottom-h*.02);
    }
    x.closePath();x.fill();x.stroke();
    // Ön ve arka camı ayıran çizgi, yan cam bölmeleri
    const glass=x.createLinearGradient(0,roofTop,0,roofBottom);glass.addColorStop(0,'rgba(152,205,226,.56)');glass.addColorStop(.48,'rgba(42,76,94,.4)');glass.addColorStop(1,'rgba(9,23,35,.78)');
    x.fillStyle=glass;x.beginPath();x.moveTo(w*.22,roofTop+h*.05);x.lineTo(w*.78,roofTop+h*.05);x.lineTo(w*.75,roofTop+(roofBottom-roofTop)*.38);x.lineTo(w*.25,roofTop+(roofBottom-roofTop)*.38);x.closePath();x.fill();
    x.fillStyle='rgba(8,19,29,.75)';x.beginPath();x.moveTo(w*.25,roofTop+(roofBottom-roofTop)*.46);x.lineTo(w*.75,roofTop+(roofBottom-roofTop)*.46);x.lineTo(w*.77,roofBottom-h*.04);x.lineTo(w*.23,roofBottom-h*.04);x.closePath();x.fill();
    if(shape==='wagon'){
      x.strokeStyle='rgba(215,231,238,.45)';x.beginPath();x.moveTo(w*.5,roofTop+2);x.lineTo(w*.5,roofBottom-2);x.stroke();
    }
    // Yan ayna, kapı kolları
    x.fillStyle=shade(color,-28);rr(x,w*.025,h*.31,4,6,2);x.fill();rr(x,w*.90,h*.31,4,6,2);x.fill();
    x.fillStyle='rgba(235,240,240,.75)';x.fillRect(w*.08,h*.50,3,2);x.fillRect(w*.89,h*.50,3,2);
    // Ön farlar / panjur / tamponlar
    x.fillStyle=accent;rr(x,w*.09,1,w*.22,4,2);x.fill();rr(x,w*.69,1,w*.22,4,2);x.fill();
    x.fillStyle='#25282a';rr(x,w*.32,2,w*.36,3,1);x.fill();
    if(kind==='murat'){
      x.strokeStyle=accent;x.lineWidth=2;x.beginPath();x.moveTo(w*.11,h*.075);x.lineTo(w*.89,h*.075);x.stroke();
      x.fillStyle=accent;x.beginPath();x.arc(w*.5,h*.055,2,0,7);x.fill();
    }else if(kind==='sahin'){
      x.fillStyle='#303236';x.fillRect(w*.30,h*.045,w*.40,3);
      x.fillStyle='#e8e4d9';x.fillRect(w*.16,h*.055,w*.12,3);x.fillRect(w*.72,h*.055,w*.12,3);
    }else if(kind==='bmw'){
      x.fillStyle='#dfe6e9';rr(x,w*.43,h*.035,w*.055,4,1);x.fill();rr(x,w*.515,h*.035,w*.055,4,1);x.fill();
    }
    x.fillStyle='#a91f22';rr(x,w*.08,h-5,w*.22,4,1);x.fill();rr(x,w*.70,h-5,w*.22,4,1);x.fill();
    x.fillStyle=accent;x.fillRect(w*.14,h-2,w*.72,1);
    // Model farkını belirginleştiren tavan / sportif detaylar
    if(kind==='murat'||kind==='toros'){
      x.strokeStyle='rgba(238,226,193,.75)';x.lineWidth=1;x.beginPath();x.moveTo(w*.15,h*.43);x.lineTo(w*.85,h*.43);x.stroke();
    }
    if(kind==='bmw'){
      x.fillStyle='rgba(0,0,0,.28)';rr(x,w*.20,h*.76,w*.60,5,2);x.fill();
      x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=1;x.beginPath();x.moveTo(w*.18,h*.91);x.lineTo(w*.82,h*.91);x.stroke();
    }
    if(kind==='egea'){
      x.fillStyle='rgba(255,255,255,.28)';rr(x,w*.39,h*.06,w*.22,2,1);x.fill();
    }
  });
}
Sprites.newCars=[
  {name:'Murat 124',short:'MURAT 124',kind:'murat',color:'#4d9b87',desc:'Klasik • nostaljik sedan'},
  {name:'Tofaş Şahin',short:'ŞAHİN',kind:'sahin',color:'#e6e1d4',desc:'Köşeli • yerli klasik'},
  {name:'Renault 12 Toros',short:'TOROS',kind:'toros',color:'#c96b35',desc:'Klasik • geniş aile aracı'},
  {name:'Fiat Egea',short:'EGEA',kind:'egea',color:'#27628e',desc:'Modern • şehir sedanı'},
  {name:'BMW M3',short:'BMW M3',kind:'bmw',color:'#333a42',desc:'Sportif • coupe'}
].map(v=>({...v,sprite:detailedCar(v.color,v.kind)}));
Sprites.garageCars=[
  ...Sprites.skinCols.map((color,i)=>({name:['Spor Mavi','Spor Kırmızı','Spor Sarı','Spor Yeşil','Spor Mor'][i],short:['SPOR MAVİ','SPOR KIRM.','SPOR SARI','SPOR YEŞİL','SPOR MOR'][i],desc:'Spor • klasik model',color,sprite:Sprites.skins[i]})),
  ...Sprites.newCars
];
Sprites.coin=mk(24,24,x=>{const gr=x.createRadialGradient(9,9,2,12,12,12);gr.addColorStop(0,'#fff3b0');gr.addColorStop(.6,'#f5c518');gr.addColorStop(1,'#b8860b');
x.fillStyle=gr;x.beginPath();x.arc(12,12,10.5,0,7);x.fill();x.strokeStyle='#8a6208';x.lineWidth=1.5;x.stroke();
x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=1.2;x.beginPath();x.arc(12,12,6.5,0,7);x.stroke()});
