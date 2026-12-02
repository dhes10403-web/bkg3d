/* 積木創作家 3D 模組 01-core：核心引擎：世界、方塊、相機、角色 */

(function(){
'use strict';
/* 延遲載入：文章頁面先顯示封面，進入畫面或按下開始時才下載 3D 引擎 */
var loading=false, pending=null, started=false;
function load(cb){
  if(window.THREE){ cb(); return; }
  if(loading){ var old=pending; pending=function(){ if(old) old(); cb(); }; return; }
  loading=true; pending=cb;
  var urls=['https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js','https://unpkg.com/three@0.149.0/build/three.min.js'];
  (function next(i){
    if(i>=urls.length){ var r=document.getElementById('bkg-root'); if(r){ var d=document.createElement('div'); d.className='bkg-err'; d.textContent='無法載入 3D 引擎（Three.js），請檢查網路。'; var rb=document.createElement('button'); rb.textContent='\uD83D\uDD04 重試'; rb.style.marginLeft='8px'; rb.onclick=function(){ d.parentNode&&d.parentNode.removeChild(d); loading=false; var f=pending; pending=null; load(f||function(){}); }; d.appendChild(rb); r.appendChild(d);} return; }
    var s=document.createElement('script'); s.src=urls[i]; s.async=true; s.onload=function(){ var f=pending; pending=null; if(f) f(); }; s.onerror=function(){ next(i+1); }; document.head.appendChild(s);
  })(0);
}
function boot(){
  var root=document.getElementById('bkg-root'); if(!root) return;
  function go(){ if(started) return; started=true; start(); }
  root.querySelectorAll('[data-start]').forEach(function(b){
    b.addEventListener('click',function(e){ if(started) return; e.stopImmediatePropagation(); e.preventDefault(); var lbl=b.innerHTML; b.innerHTML='載入中…'; load(function(){ go(); b.innerHTML=lbl; b.click(); }); },true);
  });
  if(window.IntersectionObserver){ var io=new IntersectionObserver(function(en){ if(en[0].isIntersecting){ io.disconnect(); setTimeout(function(){ load(go); },600); } },{rootMargin:'200px'}); io.observe(root); }
  else load(go);
}
if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();

function start(){
var T=window.THREE, V3=T.Vector3;
var root=document.getElementById('bkg-root');
if(!root||root.__bkg) return; root.__bkg=true;
var $=function(s){return root.querySelector(s);}, $$=function(s){return Array.prototype.slice.call(root.querySelectorAll(s));};
var stage=$('.bkg-stage');

/* ================= 常數 ================= */
var MAXY=300, PH=0.4, GAP=0.03, LS='bkg3d_';
var VS=2, VPL=6, VH=2.4, CH=16, WH=48, SEA=14;
var COLORS=[0xf4f4f4,0xa0a5a9,0x5b5e5c,0x222222,0xd0231a,0x7a1712,0xfe8a18,0xf7cf2f,0xe4cd9e,0x9a6233,0x5c3a1e,0xa5d82a,0x4b9f4a,0x23704a,0x6fb4f0,0x1f5fd0,0x123a6b,0x8a2d9a,0xff8fc5,0x0a9da0,0xc9e6f2,0xffd2a8,0xb08cf0,0xff5b5b];
var TEX=[{id:'plain',n:'塑膠'},{id:'grass',n:'草地'},{id:'wood',n:'木頭'},{id:'stone',n:'石頭'},{id:'brick',n:'磚牆'},{id:'sand',n:'沙子'},{id:'water',n:'水面'},{id:'glass',n:'玻璃'},{id:'metal',n:'金屬'},{id:'snow',n:'雪地'},{id:'tiles',n:'磁磚'},{id:'stripe',n:'條紋'}];
var BASECOLORS=[0x4b9f4a,0xa0a5a9,0xe4cd9e,0x6fb4f0,0xf4f4f4,0x5b5e5c];
var CATS=[['block','方塊'],['brick','積木'],['plate','薄板'],['tile','平滑'],['slope','斜坡'],['round','圓形'],['door','門窗'],['furn','家具'],['nature','自然'],['outdoor','戶外'],['vehicle','載具'],['traffic','交通'],['animal','動物']];
var CATCOLOR={block:0,brick:4,plate:15,tile:7,slope:6,round:19,door:0,furn:9,nature:12,outdoor:2,vehicle:4,animal:0,traffic:6};
var THEMES=[
  {n:'白天',sky:0xa8d8ff,fog:[120,280],hs:0xffffff,hg:0x7d8a6e,hi:0.72,sc:0xffffff,si:0.82,sp:[34,70,26],gr:0x8fc27a,glow:0.9},
  {n:'黃昏',sky:0xf2a27a,fog:[90,240],hs:0xffd8b8,hg:0x5f4a6a,hi:0.6,sc:0xffa060,si:0.9,sp:[60,22,10],gr:0x7d9a62,glow:1.2},
  {n:'夜晚',sky:0x0b1430,fog:[70,220],hs:0x7a8ac8,hg:0x1c2236,hi:0.5,sc:0xa8bcff,si:0.36,sp:[-30,60,-20],gr:0x2c4428,glow:2.2},
  {n:'雪地',sky:0xd6e3ef,fog:[70,220],hs:0xffffff,hg:0x9aa8b8,hi:0.85,sc:0xffffff,si:0.62,sp:[30,60,30],gr:0xf2f6fa,glow:1.0}
];
var STYLES=[
  {n:'工人',shirt:0xff8a1e,pants:0x2f55b8,hat:'helmet',hc:0xffcf33},
  {n:'警員',shirt:0x1f3f8a,pants:0x16244a,hat:'cap',hc:0x16244a},
  {n:'廚師',shirt:0xf4f4f4,pants:0x333333,hat:'chef',hc:0xffffff},
  {n:'農夫',shirt:0x4b9f4a,pants:0x6b4a2a,hat:'straw',hc:0xe9c46a},
  {n:'消防員',shirt:0xd0231a,pants:0x222222,hat:'helmet',hc:0xd0231a},
  {n:'太空人',shirt:0xeeeeee,pants:0xdddddd,hat:'space',hc:0xffffff},
  {n:'學生',shirt:0x6fb4f0,pants:0x334455,hat:'none',hc:0x3a2a1c},
  {n:'探險家',shirt:0xc9a46a,pants:0x6b5a3a,hat:'straw',hc:0x8a6a3a}
];

/* ================= 狀態 ================= */
var S={tool:'pencil',type:'B2x4',color:4,tex:0,rot:0,cat:'brick',base:0,sound:true,walking:false,driving:false,
  water:true,wl:SEA*6,theme:0,mode:'creative',view:'fp',cycle:false,quality:'high',seed:12345,time:0.1,style:0,opt:{pencil:'one',eraser:'one',paint:'one',clone:'group',move:'one',rotate:'one',terrain:'up'},brush:1};
var pieces=new Map(), occ=new Map(), nextId=1, pickables=[], animated=new Set();
var hist=[], redo=[], moving=null, stamp=null, veh=null;
var animals=[], nextAid=1;

/* ================= 渲染器 ================= */
var renderer;
try{ renderer=new T.WebGLRenderer({antialias:true}); }catch(e){ var d0=document.createElement('div'); d0.className='bkg-err'; d0.textContent='您的瀏覽器不支援 WebGL，無法執行 3D 遊戲。'; root.appendChild(d0); return; }
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap;
stage.appendChild(renderer.domElement);
var canvas=renderer.domElement; canvas.tabIndex=0;
var scene=new T.Scene();
scene.background=new T.Color(0xa8d8ff);
scene.fog=new T.Fog(0xa8d8ff,120,280);
var camera=new T.PerspectiveCamera(50,1,0.1,700);
var hemi=new T.HemisphereLight(0xffffff,0x7d8a6e,0.72); scene.add(hemi);
var sun=new T.DirectionalLight(0xffffff,0.82);
sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
var sc=sun.shadow.camera; sc.left=-56; sc.right=56; sc.top=56; sc.bottom=-56; sc.near=5; sc.far=300; sun.shadow.bias=-0.0006; sun.shadow.normalBias=0.03;
scene.add(sun); scene.add(sun.target);
var stars=(function(){ var g=new T.BufferGeometry(), a=[], r=rng(99); for(var i=0;i<700;i++){ var th=r()*Math.PI*2, ph=r()*1.3, R=320; a.push(R*Math.sin(ph)*Math.cos(th),R*Math.cos(ph)*0.8+10,R*Math.sin(ph)*Math.sin(th)); } g.setAttribute('position',new T.Float32BufferAttribute(a,3)); var p=new T.Points(g,new T.PointsMaterial({color:0xffffff,size:1.4,sizeAttenuation:false,fog:false})); p.visible=false; scene.add(p); return p; })();

/* ================= 程式產生的貼圖 ================= */
function rng(seed){ seed=seed%2147483647; if(seed<=0) seed+=2147483646; return function(){ seed=(seed*16807)%2147483647; return (seed-1)/2147483646; }; }
var texCache={};
function g2(v){ v=Math.max(0,Math.min(255,v|0)); return 'rgb('+v+','+v+','+v+')'; }
function makeTex(id){
  if(texCache[id]!==undefined) return texCache[id];
  var N=128, c=document.createElement('canvas'); c.width=c.height=N; var x=c.getContext('2d'), r=rng(id.length*977+13), i, k;
  function wrapDraw(fn){ for(var ox=-N;ox<=N;ox+=N) for(var oy=-N;oy<=N;oy+=N){ x.save(); x.translate(ox,oy); fn(); x.restore(); } }
  if(id==='grass'){ x.fillStyle=g2(205); x.fillRect(0,0,N,N); for(i=0;i<900;i++){ var px=r()*N,py=r()*N,l=3+r()*6; x.strokeStyle=g2(150+r()*105); x.lineWidth=1+r(); x.beginPath(); x.moveTo(px,py); x.lineTo(px+(r()-.5)*3,py-l); x.stroke(); } }
  else if(id==='wood'){ x.fillStyle=g2(212); x.fillRect(0,0,N,N); for(i=0;i<20;i++){ var y0=i*6.4+r()*3, ph=r()*6; x.strokeStyle=g2(150+r()*55); x.lineWidth=1+r()*1.8; x.beginPath(); for(k=0;k<=N;k+=4){ var yy=y0+Math.sin(k/N*Math.PI*2+ph)*2.2; if(k===0)x.moveTo(k,yy); else x.lineTo(k,yy);} x.stroke(); } for(i=0;i<3;i++){ x.strokeStyle=g2(140); x.lineWidth=1.5; x.beginPath(); x.ellipse(r()*N,r()*N,6+r()*4,2.5,0,0,Math.PI*2); x.stroke(); } }
  else if(id==='stone'){ x.fillStyle=g2(150); x.fillRect(0,0,N,N); for(var gy=0;gy<4;gy++) for(var gx=0;gx<4;gx++){ (function(){ var cx=gx*32+16+(r()-.5)*8+(gy%2)*16, cy=gy*32+16+(r()-.5)*8, rad=12+r()*5, sh=175+r()*70, pts=[]; for(k=0;k<7;k++){ var a=k/7*Math.PI*2, rr=rad*(.8+r()*.35); pts.push([Math.cos(a)*rr,Math.sin(a)*rr]); } wrapDraw(function(){ x.fillStyle=g2(sh); x.beginPath(); pts.forEach(function(p,j){ if(j)x.lineTo(cx+p[0],cy+p[1]); else x.moveTo(cx+p[0],cy+p[1]); }); x.closePath(); x.fill(); }); })(); } }
  else if(id==='brick'){ x.fillStyle=g2(235); x.fillRect(0,0,N,N); for(var row=0;row<8;row++) for(var col=-1;col<5;col++){ x.fillStyle=g2(165+r()*45); x.fillRect(col*32+(row%2)*16+1.5,row*16+1.5,29,13); } }
  else if(id==='sand'){ x.fillStyle=g2(222); x.fillRect(0,0,N,N); for(i=0;i<3500;i++){ x.fillStyle=g2(170+r()*85); x.fillRect(r()*N,r()*N,1.2,1.2); } }
  else if(id==='water'){ x.fillStyle=g2(200); x.fillRect(0,0,N,N); for(i=0;i<16;i++){ var wy=i*8+r()*4, wp=r()*6; x.strokeStyle='rgba(255,255,255,'+(.35+r()*.4)+')'; x.lineWidth=1.5; x.beginPath(); for(k=0;k<=N;k+=4){ var vy=wy+Math.sin(k/N*Math.PI*4+wp)*2; if(k===0)x.moveTo(k,vy); else x.lineTo(k,vy);} x.stroke(); } }
  else if(id==='metal'){ x.fillStyle=g2(210); x.fillRect(0,0,N,N); for(i=0;i<260;i++){ x.fillStyle=g2(180+r()*65); x.fillRect(0,r()*N,N,1); } }
  else if(id==='snow'){ x.fillStyle=g2(245); x.fillRect(0,0,N,N); for(i=0;i<500;i++){ x.fillStyle=g2(215+r()*40); x.beginPath(); x.arc(r()*N,r()*N,.6+r()*1.6,0,Math.PI*2); x.fill(); } }
  else if(id==='tiles'){ x.fillStyle=g2(170); x.fillRect(0,0,N,N); for(var ty=0;ty<4;ty++) for(var tx=0;tx<4;tx++){ x.fillStyle=g2(225+r()*30); x.fillRect(tx*32+1.5,ty*32+1.5,29,29); } }
  else if(id==='stripe'){ x.fillStyle=g2(250); x.fillRect(0,0,N,N); x.fillStyle=g2(120); for(i=-N;i<N*2;i+=32){ x.beginPath(); x.moveTo(i,0); x.lineTo(i+16,0); x.lineTo(i+16-N,N); x.lineTo(i-N,N); x.closePath(); x.fill(); } }
  else if(id==='tside'){ x.fillStyle=g2(200); x.fillRect(0,0,N,N); for(i=0;i<1600;i++){ x.fillStyle=g2(160+r()*80); x.fillRect(r()*N,r()*N,2,2); } x.fillStyle=g2(120); x.fillRect(0,0,N,5); x.fillStyle=g2(235); x.fillRect(0,5,N,3); }
  else { texCache[id]=null; return null; }
  var t=new T.CanvasTexture(c); t.wrapS=t.wrapT=T.RepeatWrapping; t.anisotropy=4;
  texCache[id]=t; return t;
}
var matCache={};
function getMat(ci,ti){
  var key=ci+'_'+ti; if(matCache[key]) return matCache[key];
  var id=TEX[ti]?TEX[ti].id:'plain';
  var p={color:COLORS[ci]!==undefined?COLORS[ci]:0xffffff,roughness:0.36,metalness:0};
  var map=makeTex(id); if(map){ p.map=map; p.roughness=0.85; }
  if(id==='glass'){ p.transparent=true; p.opacity=0.42; p.roughness=0.05; p.metalness=0.1; p.depthWrite=false; }
  if(id==='water'){ p.transparent=true; p.opacity=0.8; p.roughness=0.12; }
  if(id==='metal'){ p.metalness=0.72; p.roughness=0.3; }
  if(id==='tiles'||id==='stripe'){ p.roughness=0.35; }
  var m=new T.MeshStandardMaterial(p); matCache[key]=m; return m;
}
function SM(o){ return new T.MeshStandardMaterial(o); }
function screenTex(){ var c=document.createElement('canvas'); c.width=128; c.height=80; var x=c.getContext('2d'); var g=x.createLinearGradient(0,0,0,80); g.addColorStop(0,'#3a7bd5'); g.addColorStop(1,'#9ad0f5'); x.fillStyle=g; x.fillRect(0,0,128,80); x.fillStyle='#ffd23a'; x.beginPath(); x.arc(96,22,10,0,7); x.fill(); x.fillStyle='#2e7d4f'; x.beginPath(); x.moveTo(0,80); x.lineTo(30,40); x.lineTo(55,62); x.lineTo(80,34); x.lineTo(128,80); x.fill(); return new T.CanvasTexture(c); }
var ACC={
  glass:SM({color:0xbfe6ff,transparent:true,opacity:0.42,roughness:0.05,metalness:0.1,depthWrite:false}),
  black:SM({color:0x1e1e1e,roughness:0.75}), white:SM({color:0xf6f6f6,roughness:0.5}),
  steel:SM({color:0xb7bbc0,metalness:0.6,roughness:0.3}),
  gold:SM({color:0xffc23d,metalness:0.7,roughness:0.28}),
  trunk:SM({color:0x7a4b25,roughness:0.85,map:makeTex('wood')}),
  dwood:SM({color:0x5c3a1e,roughness:0.85,map:makeTex('wood')}),
  leaf:SM({color:0x3f9b3a,roughness:0.6}), palm:SM({color:0x3faa4a,roughness:0.6,side:T.DoubleSide}),
  yellow:SM({color:0xffd23a,roughness:0.5}),
  glow:SM({color:0xfff4c0,emissive:0xffd860,emissiveIntensity:0.9,roughness:0.4}),
  redglow:SM({color:0xff5040,emissive:0xff2010,emissiveIntensity:0.8,roughness:0.4}),
  beacon:SM({color:0xffa020,emissive:0xff8000,emissiveIntensity:1,roughness:0.3}),
  tlR:SM({color:0x551111,emissive:0xff2010,emissiveIntensity:0}),
  tlY:SM({color:0x554411,emissive:0xffc010,emissiveIntensity:0}),
  tlG:SM({color:0x115522,emissive:0x20ff40,emissiveIntensity:0}),
  dark:SM({color:0x3b3d40,roughness:0.6}),
  blanket:SM({color:0x5a93db,roughness:0.8}),
  screen:SM({color:0xffffff,emissive:0xffffff,emissiveIntensity:0.55,map:screenTex(),emissiveMap:null,roughness:0.3}),
  bookA:SM({color:0xc0392b,roughness:0.7}), bookB:SM({color:0x2e6fd8,roughness:0.7}), bookC:SM({color:0x2e9b57,roughness:0.7})
};
ACC.screen.emissiveMap=ACC.screen.map;

/* ================= 幾何工具 ================= */
function bx(w,h,d,x,y,z){ var g=new T.BoxGeometry(w,h,d); g.translate(x,y,z); return g; }
function cyl(rt,rb,h,seg,x,y,z){ var g=new T.CylinderGeometry(rt,rb,h,seg); g.translate(x,y,z); return g; }
function cylX(r,len,seg,x,y,z){ var g=new T.CylinderGeometry(r,r,len,seg); g.rotateZ(Math.PI/2); g.translate(x,y,z); return g; }
function cylZ(r,len,seg,x,y,z){ var g=new T.CylinderGeometry(r,r,len,seg); g.rotateX(Math.PI/2); g.translate(x,y,z); return g; }
function sph(r,x,y,z,ws,hs){ var g=new T.SphereGeometry(r,ws||12,hs||8); g.translate(x,y,z); return g; }
function dode(r,x,y,z,sy){ var g=new T.DodecahedronGeometry(r,0); if(sy) g.scale(1,sy,1); g.translate(x,y,z); return g; }
function cone(r,h,seg,x,y,z){ var g=new T.ConeGeometry(r,h,seg); g.translate(x,y,z); return g; }
function studs(parts,w,d,top,mi,r){ r=r||0.3; for(var i=0;i<w;i++) for(var j=0;j<d;j++) parts.push([cyl(r,r,0.17,14,-w/2+i+0.5,top+0.085,-d/2+j+0.5),mi||0]); }
var MERGE_UVK=null;
function merge(parts){
  parts.sort(function(a,b){return a[1]-b[1];});
  var pos=[],nor=[],uv=[],groups=[],start=0;
  parts.forEach(function(pp){
    var g=pp[0], mi=pp[1]; if(g.index) { var ng=g.toNonIndexed(); g.dispose(); g=ng; }
    var p=g.attributes.position.array, n=g.attributes.normal.array, cnt=p.length/3, ouv=(MERGE_UVK&&MERGE_UVK.indexOf(mi)>=0&&g.attributes.uv)?g.attributes.uv.array:null;
    for(var i=0;i<cnt;i++){
      if(ouv){ pos.push(p[i*3],p[i*3+1],p[i*3+2]); nor.push(n[i*3],n[i*3+1],n[i*3+2]); uv.push(ouv[i*2],ouv[i*2+1]); continue; }
      var x=p[i*3],y=p[i*3+1],z=p[i*3+2],nx=Math.abs(n[i*3]),ny=Math.abs(n[i*3+1]),nz=Math.abs(n[i*3+2]);
      pos.push(x,y,z); nor.push(n[i*3],n[i*3+1],n[i*3+2]);
      if(ny>=nx&&ny>=nz) uv.push(x*0.25,z*0.25); else if(nx>=nz) uv.push(z*0.25,y*0.25); else uv.push(x*0.25,y*0.25);
    }
    var last=groups[groups.length-1];
    if(last&&last.mi===mi) last.count+=cnt; else groups.push({start:start,count:cnt,mi:mi});
    start+=cnt; g.dispose();
  });
  var geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  groups.forEach(function(g){ geo.addGroup(g.start,g.count,g.mi); });
  geo.computeBoundingSphere(); geo.computeBoundingBox();
  return geo;
}
function brickParts(w,d,h,st){ var H=h*PH, p=[[bx(w-GAP,H-0.004,d-GAP,0,H/2,0),0]]; if(st!==false) studs(p,w,d,H); return p; }
function profile(pts){ var s=new T.Shape(); pts.forEach(function(p,i){ if(i) s.lineTo(-p[0],p[1]); else s.moveTo(-p[0],p[1]); }); s.closePath(); return s; }
function extrudeX(shape,w){ var g=new T.ExtrudeGeometry(shape,{depth:w-GAP,bevelEnabled:false}); g.rotateY(Math.PI/2); g.translate(-(w-GAP)/2,0,0); return g; }
function slopeParts(w,d,h,mode,mi){
  mi=mi||0; var H=h*PH, e=GAP/2, lip=0.12, p=[], hd=d/2;
  if(mode==='inv'){ p.push([extrudeX(profile([[-hd+e,0],[-hd+1,0],[hd-e,H-lip],[hd-e,H],[-hd+e,H]]),w),mi]); studs(p,w,d,H,mi); }
  else if(mode==='ridge'){ p.push([extrudeX(profile([[-hd+e,0],[hd-e,0],[hd-e,lip],[0,H],[-hd+e,lip]]),w),mi]); }
  else { p.push([extrudeX(profile([[-hd+e,0],[hd-e,0],[hd-e,lip],[-hd+1,H],[-hd+e,H]]),w),mi]); for(var i=0;i<w;i++) p.push([cyl(0.3,0.3,0.17,14,-w/2+i+0.5,H+0.085,-hd+0.5),mi]); }
  return p;
}
function wheelParts(r,width,x,y,z,tireMi,rimMi){
  var p=[[cylX(r,width,22,x,y,z),tireMi],[cylX(r*0.55,width+0.04,16,x,y,z),rimMi]];
  for(var i=0;i<3;i++){ var g=new T.BoxGeometry(width+0.06,r*0.12,r*1.6); g.rotateX(i*Math.PI/3); g.translate(x,y,z); p.push([g,rimMi]); }
  return p;
}

/* ================= 積木定義 ================= */
var DEFS=[], DEF={};
function D(id,n,cat,w,d,h,build,opt){ var o={id:id,n:n,cat:cat,w:w,d:d,h:h,build:build,acc:[]}; if(opt) for(var k in opt) o[k]=opt[k]; DEFS.push(o); DEF[id]=o; }
function trunkOcc(ty){ return function(lx,ly,lz){ return ly>=ty||((lx===1||lx===2)&&(lz===1||lz===2)); }; }
/* 基本積木 */
[[1,1],[2,1],[3,1],[4,1],[6,1],[8,1],[2,2],[3,2],[4,2],[6,2],[8,2]].forEach(function(a){ var w=a[0],d=a[1]; D('B'+d+'x'+w,'積木 '+d+'×'+w,'brick',w,d,3,function(){return {parts:brickParts(w,d,3)};}); });
D('B1x1x5','高積木 1×1×5','brick',1,1,15,function(){return {parts:brickParts(1,1,15)};});
D('B1x2x5','高積木 1×2×5','brick',2,1,15,function(){return {parts:brickParts(2,1,15)};});
D('B1x2x2','積木 1×2×2','brick',2,1,6,function(){return {parts:brickParts(2,1,6)};});
D('B2x2x2','積木 2×2×2','brick',2,2,6,function(){return {parts:brickParts(2,2,6)};});
[[1,1],[2,1],[4,1],[6,1],[2,2],[4,2],[6,2],[4,4],[6,4],[8,6],[8,8]].forEach(function(a){ var w=a[0],d=a[1]; D('P'+d+'x'+w,'薄板 '+d+'×'+w,'plate',w,d,1,function(){return {parts:brickParts(w,d,1)};}); });
D('P16x16','大底板 16×16','plate',16,16,1,function(){return {parts:brickParts(16,16,1)};});
[[1,1],[2,1],[4,1],[2,2],[4,2],[4,4],[8,8]].forEach(function(a){ var w=a[0],d=a[1]; D('T'+d+'x'+w,'平板 '+d+'×'+w,'tile',w,d,1,function(){return {parts:brickParts(w,d,1,false)};}); });
D('TR2','圓平板 2×2','tile',2,2,1,function(){return {parts:[[cyl(0.97,0.97,PH-0.004,24,0,PH/2,0),0]]};});
/* 斜坡 */
D('S1x2','斜坡 1×2','slope',1,2,3,function(){return {parts:slopeParts(1,2,3)};});
D('S2x2','斜坡 2×2','slope',2,2,3,function(){return {parts:slopeParts(2,2,3)};});
D('S4x2','斜坡 4×2','slope',4,2,3,function(){return {parts:slopeParts(4,2,3)};});
D('S1x3','緩坡 1×3','slope',1,3,3,function(){return {parts:slopeParts(1,3,3)};});
D('S2x3','緩坡 2×3','slope',2,3,3,function(){return {parts:slopeParts(2,3,3)};});
D('S4x3','緩坡 4×3','slope',4,3,3,function(){return {parts:slopeParts(4,3,3)};});
D('IS1x2','反斜坡 1×2','slope',1,2,3,function(){return {parts:slopeParts(1,2,3,'inv')};});
D('IS2x2','反斜坡 2×2','slope',2,2,3,function(){return {parts:slopeParts(2,2,3,'inv')};});
D('RG2','屋脊 2×2','slope',2,2,3,function(){return {parts:slopeParts(2,2,3,'ridge')};});
D('RG4','屋脊 4×2','slope',4,2,3,function(){return {parts:slopeParts(4,2,3,'ridge')};});
/* 圓形 */
D('RB1','圓積木 1×1','round',1,1,3,function(){ var p=[[cyl(0.47,0.47,1.196,20,0,0.598,0),0]]; studs(p,1,1,1.2); return {parts:p}; });
D('RB2','圓積木 2×2','round',2,2,3,function(){ var p=[[cyl(0.97,0.97,1.196,28,0,0.598,0),0]]; studs(p,2,2,1.2); return {parts:p}; });
D('RP1','圓薄板 1×1','round',1,1,1,function(){ var p=[[cyl(0.47,0.47,0.396,20,0,0.198,0),0]]; studs(p,1,1,0.4); return {parts:p}; });
D('RP2','圓薄板 2×2','round',2,2,1,function(){ var p=[[cyl(0.97,0.97,0.396,28,0,0.198,0),0]]; studs(p,2,2,0.4); return {parts:p}; });
D('CN1','圓錐 1×1','round',1,1,3,function(){ var p=[[cyl(0.2,0.47,1.196,18,0,0.598,0),0]]; studs(p,1,1,1.2,0,0.2); return {parts:p}; });
D('CN2','圓錐 2×2','round',2,2,6,function(){ var p=[[cyl(0.3,0.97,2.396,24,0,1.198,0),0]]; studs(p,1,1,2.4,0,0.28); return {parts:p}; });
D('DM2','圓頂 2×2','round',2,2,3,function(){ var g=new T.SphereGeometry(0.97,24,10,0,Math.PI*2,0,Math.PI/2); g.scale(1,1.19/0.97,1); return {parts:[[g,0]]}; });
D('COL','圓柱 1×1×6','round',1,1,18,function(){ var H=7.2, p=[[bx(0.96,0.4,0.96,0,0.2,0),0],[cyl(0.38,0.38,H-0.8,18,0,H/2,0),0],[bx(0.96,0.4,0.96,0,H-0.2,0),0]]; studs(p,1,1,H); return {parts:p}; });
D('TR4','塔頂 4×4','round',4,4,12,function(){ return {parts:[[cone(2.25,4.7,24,0,2.35,0),0],[sph(0.2,0,4.75,0),1]]}; },{acc:[ACC.gold],dc:5});
D('PIPE','管子 1×4','round',4,1,3,function(){ return {parts:[[cylX(0.4,3.96,16,0,0.6,0),0],[cylX(0.47,0.3,16,-1.8,0.6,0),0],[cylX(0.47,0.3,16,1.8,0.6,0),0]]}; },{dc:1,dt:8});
/* 門窗 */
D('DOOR','門 1×4×6','door',4,1,18,function(){
  var H=7.2,Dd=1-GAP,p=[[bx(4-GAP,1.2,Dd,0,H-0.6,0),0],[bx(1-GAP,6,Dd,-1.5,3,0),0],[bx(1-GAP,6,Dd,1.5,3,0),0]]; studs(p,4,1,H);
  var pp=[[bx(1.96,5.96,0.2,1,2.98,0),0],[bx(1.4,2.2,0.28,1,4.4,0),0],[bx(1.4,2.2,0.28,1,1.6,0),0],[sph(0.12,1.72,3.0,0.2),1],[sph(0.12,1.72,3.0,-0.2),1]];
  return {parts:p,panel:{parts:pp,hinge:[-1,0,0],kind:'swing'}};
},{acc:[ACC.gold],dc:9,dt:2,occ:function(lx,ly){ return lx===0||lx===3||ly>=15; }});
D('GARAGE','車庫門 1×8×6','door',8,1,18,function(){
  var H=7.2,Dd=1-GAP,p=[[bx(8-GAP,1.2,Dd,0,H-0.6,0),0],[bx(1-GAP,6,Dd,-3.5,3,0),0],[bx(1-GAP,6,Dd,3.5,3,0),0]]; studs(p,8,1,H);
  var pp=[]; for(var i=0;i<8;i++) pp.push([bx(5.96,0.72,0.16,0,0.38+i*0.74,0),1]); pp.push([bx(1,0.1,0.1,0,0.6,0.12),2]);
  return {parts:p,panel:{parts:pp,hinge:[0,0,0],kind:'slide'}};
},{acc:[ACC.white,ACC.steel],dc:1,occ:function(lx,ly){ return lx===0||lx===7||ly>=15; }});
function windowParts(w,h){ var H=h*PH,Dd=1-GAP,e=GAP/2,p=[[bx(w-GAP,0.4,Dd,0,0.2,0),0],[bx(w-GAP,0.4,Dd,0,H-0.2,0),0],[bx(0.3,H-0.8,Dd,-w/2+0.15+e,H/2,0),0],[bx(0.3,H-0.8,Dd,w/2-0.15-e,H/2,0),0],[bx(0.1,H-0.8,0.3,0,H/2,0),0],[bx(w-0.6,0.1,0.3,0,H/2,0),0],[bx(w-0.6,H-0.8,0.06,0,H/2,0),1]]; studs(p,w,1,H); return p; }
D('WIN4','窗戶 1×4×3','door',4,1,9,function(){return {parts:windowParts(4,9)};},{acc:[ACC.glass],dc:0});
D('WIN2','小窗 1×2×3','door',2,1,9,function(){return {parts:windowParts(2,9)};},{acc:[ACC.glass],dc:0});
D('WIN6','大窗 1×6×4','door',6,1,12,function(){return {parts:windowParts(6,12)};},{acc:[ACC.glass],dc:0});
D('ROUNDWIN','圓窗 1×2×2','door',2,1,6,function(){ var g=new T.TorusGeometry(0.75,0.18,10,24); g.translate(0,1.2,0); return {parts:[[bx(1.96,0.3,0.96,0,0.15,0),0],[bx(1.96,0.3,0.96,0,2.25,0),0],[g,0],[cylZ(0.7,0.05,24,0,1.2,0),1]]}; },{acc:[ACC.glass],dc:0});
D('GLASS','玻璃牆 1×4×6','door',4,1,18,function(){ var H=7.2,Dd=1-GAP,e=GAP/2,p=[[bx(4-GAP,0.3,Dd,0,0.15,0),0],[bx(4-GAP,0.3,Dd,0,H-0.15,0),0],[bx(0.2,H-0.6,Dd,-2+0.1+e,H/2,0),0],[bx(0.2,H-0.6,Dd,2-0.1-e,H/2,0),0],[bx(3.6,H-0.6,0.06,0,H/2,0),1]]; studs(p,4,1,H); return {parts:p}; },{acc:[ACC.glass],dc:0});
D('FENCE','柵欄 1×4','door',4,1,3,function(){ var p=[]; [-1.8,0,1.8].forEach(function(x){ p.push([bx(0.3,1.18,0.3,x,0.59,0),0]); }); p.push([bx(4-GAP,0.15,0.15,0,0.45,0),0]); p.push([bx(4-GAP,0.15,0.15,0,0.95,0),0]); return {parts:p}; },{dc:0});
D('PICKET','尖頭籬笆 1×4','door',4,1,4,function(){ var p=[]; for(var i=0;i<5;i++){ var x=-1.7+i*0.85; p.push([bx(0.4,1.3,0.12,x,0.65,0),0]); var c=new T.ConeGeometry(0.28,0.3,4); c.rotateY(Math.PI/4); c.translate(x,1.45,0); p.push([c,0]); } p.push([bx(3.96,0.14,0.1,0,0.4,-0.1),0]); p.push([bx(3.96,0.14,0.1,0,1.05,-0.1),0]); return {parts:p}; },{dc:0});
D('ARCH','拱門 1×4×2','door',4,1,6,function(){ var e=GAP/2,H=2.4,s=new T.Shape(); s.moveTo(-2+e,0); s.lineTo(-1,0); s.lineTo(-1,1.0); s.absarc(0,1.0,1,Math.PI,0,true); s.lineTo(1,0); s.lineTo(2-e,0); s.lineTo(2-e,H); s.lineTo(-2+e,H); s.closePath(); var g=new T.ExtrudeGeometry(s,{depth:1-GAP,bevelEnabled:false,curveSegments:14}); g.translate(0,0,-(1-GAP)/2); var p=[[g,0]]; studs(p,4,1,H); return {parts:p}; },{occ:function(lx,ly){ return lx===0||lx===3||ly>=5; }});
D('LADDER','梯子 1×2×6','door',2,1,18,function(){ var p=[[bx(0.14,7.2,0.14,-0.85,3.6,0),0],[bx(0.14,7.2,0.14,0.85,3.6,0),0]]; for(var i=0;i<9;i++) p.push([bx(1.7,0.1,0.1,0,0.4+i*0.8,0),0]); return {parts:p}; },{dc:9,dt:2,occ:function(){ return false; }});
/* 家具 */
D('TABLE','桌子 2×4','furn',4,2,4,function(){ var p=[[bx(3.96,0.2,1.96,0,1.5,0),0]]; [[-1.75,-0.75],[1.75,-0.75],[-1.75,0.75],[1.75,0.75]].forEach(function(a){ p.push([bx(0.2,1.4,0.2,a[0],0.7,a[1]),0]); }); return {parts:p}; },{dc:9,dt:2});
D('CHAIR','椅子 2×2','furn',2,2,5,function(){ var p=[[bx(1.8,0.2,1.8,0,0.8,0),0],[bx(1.8,1.2,0.18,0,1.4,-0.81),0]]; [[-0.8,-0.8],[0.8,-0.8],[-0.8,0.8],[0.8,0.8]].forEach(function(a){ p.push([bx(0.18,0.8,0.18,a[0],0.4,a[1]),0]); }); return {parts:p}; },{dc:9,dt:2});
D('BED','床 4×6','furn',4,6,3,function(){ return {parts:[[bx(3.96,0.5,5.96,0,0.25,0),0],[bx(3.96,1.19,0.25,0,0.6,-2.86),0],[bx(3.7,0.4,5.5,0,0.7,0.12),1],[bx(2.6,0.25,1.0,0,1.02,-2.1),1],[bx(3.76,0.14,3.4,0,0.96,1.0),2]]}; },{acc:[ACC.white,ACC.blanket],dc:9,dt:2});
D('SOFA','沙發 2×6','furn',6,2,4,function(){ var p=[[bx(5.96,0.6,1.96,0,0.3,0),0],[bx(5.96,1.0,0.5,0,1.0,-0.73),0],[bx(0.5,0.6,1.96,-2.73,0.9,0),0],[bx(0.5,0.6,1.96,2.73,0.9,0),0]]; [-1.65,0,1.65].forEach(function(x){ p.push([bx(1.6,0.3,1.4,x,0.75,0.2),0]); }); p.push([bx(0.2,0.15,0.2,-2.6,0.075,0.8),1]); p.push([bx(0.2,0.15,0.2,2.6,0.075,0.8),1]); return {parts:p}; },{acc:[ACC.dark],dc:4});
D('TV','電視 1×4','furn',4,1,6,function(){ return {parts:[[bx(1.2,0.15,0.8,0,0.075,0),1],[bx(0.2,0.6,0.15,0,0.45,0),1],[bx(3.8,2.0,0.15,0,1.3,0),0],[bx(3.5,1.75,0.02,0,1.3,0.085),2]]}; },{acc:[ACC.dark,ACC.screen],dc:3});
D('FRIDGE','冰箱 2×2','furn',2,2,15,function(){ return {parts:[[bx(1.96,5.96,1.8,0,2.98,-0.08),0],[bx(1.9,0.04,0.02,0,4.0,0.83),1],[bx(0.08,0.8,0.1,0.75,4.8,0.86),2],[bx(0.08,1.4,0.1,0.75,2.8,0.86),2]]}; },{acc:[ACC.dark,ACC.steel],dc:0});
D('STOVE','爐台 2×2','furn',2,2,4,function(){ var p=[[bx(1.96,1.56,1.9,0,0.78,0),0],[bx(1.96,0.04,1.9,0,1.58,0),1],[bx(1.5,0.8,0.04,0,0.6,0.96),1],[bx(1.2,0.08,0.08,0,1.1,1.0),2]]; [[-0.45,-0.45],[0.45,-0.45],[-0.45,0.45],[0.45,0.45]].forEach(function(a){ p.push([cyl(0.3,0.3,0.04,14,a[0],1.62,a[1]),2]); }); return {parts:p}; },{acc:[ACC.black,ACC.steel],dc:0});
D('SINK','水槽 2×2','furn',2,2,4,function(){ return {parts:[[bx(1.96,1.3,1.9,0,0.65,0),0],[bx(1.96,0.3,0.3,0,1.45,0.8),0],[bx(1.96,0.3,0.3,0,1.45,-0.8),0],[bx(0.3,0.3,1.3,0.83,1.45,0),0],[bx(0.3,0.3,1.3,-0.83,1.45,0),0],[bx(1.36,0.05,1.3,0,1.33,0),1],[cyl(0.06,0.06,0.5,8,0,1.85,-0.78),1],[bx(0.08,0.08,0.4,0,2.06,-0.62),1]]}; },{acc:[ACC.steel],dc:0});
D('WARDROBE','衣櫃 2×4','furn',4,2,15,function(){ return {parts:[[bx(3.96,5.96,1.96,0,2.98,0),0],[bx(0.04,5.6,0.02,0,3.0,0.99),1],[sph(0.09,-0.25,3.2,1.02),2],[sph(0.09,0.25,3.2,1.02),2]]}; },{acc:[ACC.dark,ACC.gold],dc:9,dt:2});
D('SHELF','書架 1×4','furn',4,1,12,function(){ var p=[[bx(0.15,4.8,0.96,-1.9,2.4,0),0],[bx(0.15,4.8,0.96,1.9,2.4,0),0],[bx(3.96,4.8,0.08,0,2.4,-0.44),0]]; [0.06,1.25,2.45,3.65,4.74].forEach(function(y){ p.push([bx(3.8,0.12,0.9,0,y,0),0]); }); var r=rng(5); [0.12,1.31,2.51,3.71].forEach(function(y0){ var x=-1.75; while(x<1.6){ var w=0.14+r()*0.14, h=0.6+r()*0.4; p.push([bx(w,h,0.7,x+w/2,y0+h/2,0.05),1+Math.floor(r()*3)]); x+=w+0.02; } }); return {parts:p}; },{acc:[ACC.bookA,ACC.bookB,ACC.bookC],dc:9,dt:2});
D('PC','電腦 1×2','furn',2,1,3,function(){ return {parts:[[bx(1.4,0.9,0.1,0,0.85,-0.1),1],[bx(1.25,0.75,0.02,0,0.85,-0.04),2],[bx(0.15,0.4,0.1,0,0.2,-0.15),1],[bx(1.2,0.06,0.35,0,0.03,0.3),0]]}; },{acc:[ACC.dark,ACC.screen],dc:1});
D('CRATE','木箱 2×2','furn',2,2,6,function(){ var p=[[bx(1.9,2.3,1.9,0,1.17,0),0]]; [[0,0.06],[0,2.3]].forEach(function(a){ p.push([bx(1.96,0.14,1.96,0,a[1],0),1]); }); [[-0.92,-0.92],[0.92,-0.92],[-0.92,0.92],[0.92,0.92]].forEach(function(a){ p.push([bx(0.14,2.36,0.14,a[0],1.18,a[1]),1]); }); return {parts:p}; },{acc:[ACC.dwood],dc:8,dt:2});
D('VASE','盆栽 1×1','furn',1,1,4,function(){ return {parts:[[cyl(0.35,0.25,0.6,12,0,0.3,0),0],[dode(0.42,0,0.98,0),1],[dode(0.28,0.18,1.3,0.1),1]]}; },{acc:[ACC.leaf],dc:6});
D('FLAMP','立燈 1×1','furn',1,1,12,function(){ return {parts:[[cyl(0.35,0.4,0.1,14,0,0.05,0),1],[cyl(0.05,0.05,3.9,8,0,2.0,0),1],[cyl(0.32,0.5,0.7,16,0,4.3,0),0],[sph(0.2,0,4.1,0),2]]}; },{acc:[ACC.dark,ACC.glow],dc:0,sw:[2],ltype:'lamp'});
D('BATH','浴缸 2×4','furn',4,2,4,function(){ return {parts:[[bx(3.96,0.2,1.96,0,0.1,0),0],[bx(3.96,1.4,0.2,0,0.8,0.88),0],[bx(3.96,1.4,0.2,0,0.8,-0.88),0],[bx(0.2,1.4,1.56,1.88,0.8,0),0],[bx(0.2,1.4,1.56,-1.88,0.8,0),0],[bx(3.5,0.05,1.5,0,1.1,0),1],[cyl(0.06,0.06,0.6,8,1.7,1.8,-0.8),2]]}; },{acc:[SM({color:0x8fd3ff,transparent:true,opacity:0.7,roughness:0.1}),ACC.steel],dc:0});
D('PIANO','鋼琴 2×4','furn',4,2,6,function(){ var p=[[bx(3.96,2.2,1.0,0,1.3,-0.48),0],[bx(3.96,0.2,0.9,0,1.0,0.5),0],[bx(0.2,0.9,0.9,-1.88,0.45,0.5),0],[bx(0.2,0.9,0.9,1.88,0.45,0.5),0],[bx(3.5,0.08,0.5,0,1.14,0.55),1]]; for(var i=0;i<14;i++) p.push([bx(0.12,0.06,0.3,-1.6+i*0.245+0.12,1.2,0.45),2]); return {parts:p}; },{acc:[ACC.white,ACC.black],dc:3});
/* 自然 */
D('TREE','大樹','nature',4,4,27,function(){ return {parts:[[cyl(0.4,0.55,5,8,0,2.5,0),1],[dode(2.3,0,6.6,0),0],[dode(1.6,1.1,5.7,0.7),0],[dode(1.6,-1.1,5.9,-0.6),0],[dode(1.5,0.2,8.4,-0.2),0]]}; },{acc:[ACC.trunk],dc:12,occ:trunkOcc(11)});
D('PINE','松樹','nature',4,4,30,function(){ return {parts:[[cyl(0.35,0.45,3,8,0,1.5,0),1],[cone(2.2,4,8,0,4.5,0),0],[cone(1.8,3.6,8,0,6.8,0),0],[cone(1.3,3.4,8,0,9.3,0),0]]}; },{acc:[ACC.trunk],dc:13,occ:trunkOcc(7)});
D('PALM','棕櫚樹','nature',4,4,27,function(){ var p=[]; for(var i=0;i<7;i++){ p.push([cyl(0.28-i*0.015,0.33-i*0.015,1.3,8,i*i*0.025,0.65+i*1.25,0),1]); } var tx=36*0.025, ty=8.9; for(var k=0;k<7;k++){ var a=k/7*Math.PI*2, g=new T.BoxGeometry(3.0,0.06,0.7); g.translate(1.5,0,0); g.rotateZ(-0.45); g.rotateY(a); g.translate(tx,ty,0); p.push([g,0]); } p.push([sph(0.22,tx+0.25,ty-0.3,0.15),2]); p.push([sph(0.22,tx-0.2,ty-0.3,-0.1),2]); return {parts:p}; },{acc:[ACC.trunk,ACC.dwood],dc:12,occ:trunkOcc(21)});
D('BUSH','灌木','nature',2,2,4,function(){ return {parts:[[dode(0.95,0,0.85,0),0],[dode(0.6,0.5,0.6,0.4),0],[dode(0.6,-0.5,0.7,-0.3),0]]}; },{dc:12});
D('FLOWER','花','nature',1,1,3,function(){ var p=[[cyl(0.05,0.05,0.9,6,0,0.45,0),1],[bx(0.3,0.05,0.15,0.15,0.4,0),1],[sph(0.1,0,1.0,0),2]]; for(var i=0;i<5;i++){ var a=i/5*Math.PI*2; p.push([sph(0.14,Math.cos(a)*0.18,1.0,Math.sin(a)*0.18),0]); } return {parts:p}; },{acc:[ACC.leaf,ACC.yellow],dc:4});
D('GRASS','草叢','nature',1,1,2,function(){ var p=[]; for(var i=0;i<5;i++){ var a=i/5*Math.PI*2, g=new T.ConeGeometry(0.09,0.7+(i%2)*0.2,4); g.rotateZ(Math.cos(a)*0.3); g.rotateX(Math.sin(a)*0.3); g.translate(Math.cos(a)*0.18,0.38,Math.sin(a)*0.18); p.push([g,0]); } return {parts:p}; },{dc:11});
D('CACTUS','仙人掌','nature',2,2,9,function(){ return {parts:[[cyl(0.42,0.46,3.0,10,0,1.5,0),0],[sph(0.42,0,3.0,0,10,6),0],[cylX(0.18,0.6,8,0.6,1.6,0),0],[cyl(0.22,0.22,1.0,8,0.85,2.0,0),0],[sph(0.22,0.85,2.5,0),0],[cylX(0.18,0.6,8,-0.6,1.2,0),0],[cyl(0.22,0.22,0.8,8,-0.85,1.5,0),0],[sph(0.22,-0.85,1.9,0),0],[sph(0.14,0,3.45,0),1]]}; },{acc:[SM({color:0xff6fa8,roughness:0.6})],dc:12,occ:function(lx,ly){ return true; }});
D('FLOWERBED','花圃 2×4','nature',4,2,2,function(){ var p=[[bx(3.96,0.5,1.96,0,0.25,0),1],[bx(3.7,0.1,1.7,0,0.52,0),2]]; var r=rng(11); for(var i=0;i<8;i++){ var x=-1.5+i%4*1.0+(r()-.5)*0.2, z=(i<4?-0.4:0.4); p.push([cyl(0.03,0.03,0.4,5,x,0.75,z),3]); p.push([sph(0.16,x,0.98,z),0]); } return {parts:p}; },{acc:[ACC.dwood,SM({color:0x4a3220,roughness:1}),ACC.leaf],dc:18});
D('ROCK','岩石','nature',2,2,4,function(){ return {parts:[[dode(0.95,0,0.72,0,0.8),0],[dode(0.45,0.6,0.35,0.5),0]]}; },{dc:1,dt:3});
D('CRYSTAL','水晶','nature',2,2,6,function(){ var p=[], r=rng(3); for(var i=0;i<5;i++){ var g=new T.OctahedronGeometry(0.35,0); g.scale(1,3+r()*1.5,1); g.rotateZ((r()-.5)*0.6); g.rotateX((r()-.5)*0.6); g.translate((r()-.5)*1.0,1.0,(r()-.5)*1.0); p.push([g,0]); } return {parts:p}; },{dc:22,dt:7});
D('MUSH','蘑菇','nature',1,1,3,function(){ var cap=new T.SphereGeometry(0.46,14,8,0,Math.PI*2,0,Math.PI/2); cap.scale(1,0.8,1); cap.translate(0,0.75,0); return {parts:[[cyl(0.15,0.2,0.75,10,0,0.375,0),1],[cap,0]]}; },{acc:[SM({color:0xf3ead6,roughness:0.7})],dc:4});
/* 戶外 */
D('ROAD','道路 8×8','outdoor',8,8,1,function(){ var p=[[bx(7.98,0.39,7.98,0,0.195,0),0],[bx(0.15,0.02,7.98,-3.55,0.4,0),1],[bx(0.15,0.02,7.98,3.55,0.4,0),1]]; [-2.8,0,2.8].forEach(function(z){ p.push([bx(0.22,0.02,1.4,0,0.4,z),1]); }); return {parts:p}; },{acc:[ACC.white],dc:2});
D('ROADX','十字路口 8×8','outdoor',8,8,1,function(){ var p=[[bx(7.98,0.39,7.98,0,0.195,0),0]]; for(var i=0;i<5;i++){ p.push([bx(0.4,0.02,1.2,-1.6+i*0.8,0.4,-3.2),1]); p.push([bx(0.4,0.02,1.2,-1.6+i*0.8,0.4,3.2),1]); p.push([bx(1.2,0.02,0.4,-3.2,0.4,-1.6+i*0.8),1]); p.push([bx(1.2,0.02,0.4,3.2,0.4,-1.6+i*0.8),1]); } return {parts:p}; },{acc:[ACC.white],dc:2});
D('LAMP','路燈','outdoor',1,1,24,function(){ return {parts:[[bx(0.9,0.4,0.9,0,0.2,0),0],[cyl(0.12,0.15,8.4,10,0,4.6,0),0],[bx(0.75,0.25,0.75,0,9.0,0),0],[sph(0.32,0,8.65,0),1]]}; },{acc:[ACC.glow],dc:2,sw:[1],ltype:'lamp'});
D('TRAFFIC','紅綠燈','outdoor',1,1,18,function(){ return {parts:[[bx(0.8,0.3,0.8,0,0.15,0),0],[cyl(0.1,0.12,5.4,10,0,2.9,0),0],[bx(0.55,1.6,0.5,0,6.3,0),0],[sph(0.17,0,6.8,0.24),1],[sph(0.17,0,6.3,0.24),2],[sph(0.17,0,5.8,0.24),3]]}; },{acc:[ACC.tlR,ACC.tlY,ACC.tlG],dc:2,anim:'traffic'});
D('TCONE','三角錐','outdoor',1,1,2,function(){ return {parts:[[bx(0.9,0.08,0.9,0,0.04,0),0],[cone(0.33,0.72,14,0,0.44,0),0],[cyl(0.205,0.26,0.13,14,0,0.42,0),1]]}; },{acc:[ACC.white],dc:6});
D('BEACON','警示燈','outdoor',1,1,3,function(){ var g=new T.SphereGeometry(0.34,14,8,0,Math.PI*2,0,Math.PI/2); g.translate(0,0.4,0); return {parts:[[cyl(0.42,0.45,0.4,14,0,0.2,0),0],[g,1]]}; },{acc:[ACC.beacon],dc:2,sw:[1],ltype:'beacon'});
D('SIGN','告示牌','outdoor',2,1,12,function(){ return {parts:[[cyl(0.1,0.1,3,8,-0.7,1.5,0),1],[cyl(0.1,0.1,3,8,0.7,1.5,0),1],[bx(1.9,1.4,0.15,0,3.5,0),0]]}; },{acc:[ACC.trunk],dc:8,dt:2,text:{w:1.8,h:1.3,y:3.5,z:0.08}});
D('BOARD','文字看板 1×6','outdoor',6,1,9,function(){ return {parts:[[cyl(0.12,0.12,1.6,8,-2.4,0.8,0),1],[cyl(0.12,0.12,1.6,8,2.4,0.8,0),1],[bx(5.96,2.0,0.2,0,2.6,0),0]]}; },{acc:[ACC.dark],dc:0,text:{w:5.7,h:1.8,y:2.6,z:0.11}});
D('BENCH','長椅','outdoor',4,2,4,function(){ return {parts:[[bx(0.2,0.6,1.5,-1.6,0.3,0),1],[bx(0.2,0.6,1.5,1.6,0.3,0),1],[bx(3.9,0.12,0.62,0,0.66,0.35),0],[bx(3.9,0.12,0.62,0,0.66,-0.32),0],[bx(3.9,0.45,0.12,0,1.25,-0.75),0],[bx(0.15,0.7,0.12,-1.6,0.95,-0.75),1],[bx(0.15,0.7,0.12,1.6,0.95,-0.75),1]]}; },{acc:[ACC.dark],dc:9,dt:2});
D('UMBRELLA','陽傘','outdoor',4,4,12,function(){ return {parts:[[cyl(0.5,0.5,0.15,12,0,0.075,0),1],[cyl(0.07,0.07,4.3,8,0,2.2,0),1],[cone(2.2,0.9,8,0,4.5,0),0]]}; },{acc:[ACC.white],dc:4,occ:function(lx,ly,lz){ return ly>=10||((lx===1||lx===2)&&(lz===1||lz===2)&&ly<1); }});
D('FLAG','旗子','outdoor',1,1,30,function(){ return {parts:[[bx(0.9,0.4,0.9,0,0.2,0),1],[cyl(0.08,0.08,11.4,8,0,6.1,0),1],[sph(0.16,0,11.85,0),1],[bx(2.2,1.4,0.05,1.15,10.8,0),0]]}; },{acc:[ACC.steel],dc:4});
D('TURBINE','風車','outdoor',2,2,45,function(){ var hub=[], i; for(i=0;i<3;i++){ var g=new T.BoxGeometry(0.35,4.6,0.08); g.translate(0,2.5,0); g.rotateZ(i*Math.PI*2/3); hub.push([g,0]); } hub.push([sph(0.35,0,0,0),0]);
  return {parts:[[cyl(0.25,0.55,17.4,12,0,8.7,0),0],[bx(0.7,0.6,1.4,0,17.6,0),0]],spins:[{parts:hub,c:[0,17.6,0.85],rel:1,axis:'z',kind:'always',speed:1.2}]}; },{dc:0,occ:function(lx,ly,lz){ return true; }});
D('BARREL','木桶','outdoor',1,1,3,function(){ return {parts:[[cyl(0.42,0.42,1.18,16,0,0.59,0),0],[cyl(0.45,0.45,0.08,16,0,0.25,0),1],[cyl(0.45,0.45,0.08,16,0,0.95,0),1]]}; },{acc:[ACC.dark],dc:9,dt:2});
D('CHEST','寶箱','outdoor',2,1,3,function(){ var cap=new T.CylinderGeometry(0.48,0.48,1.96,14,1,false,0,Math.PI); cap.rotateZ(Math.PI/2); cap.rotateX(Math.PI/2); cap.scale(1,0.6,1); cap.translate(0,0.78,0); return {parts:[[bx(1.96,0.78,0.96,0,0.39,0),0],[cap,0],[bx(0.25,0.3,0.06,0,0.7,0.5),1]]}; },{acc:[ACC.gold],dc:10,dt:2});
D('FOUNTAIN','噴水池 4×4','outdoor',4,4,6,function(){ return {parts:[[cyl(1.95,1.95,0.6,24,0,0.3,0),0],[cyl(1.6,1.6,0.05,24,0,0.62,0),1],[cyl(0.25,0.3,1.4,12,0,1.3,0),0],[cyl(0.8,0.6,0.25,18,0,2.0,0),0],[cyl(0.65,0.65,0.05,18,0,2.13,0),1],[cyl(0.08,0.2,0.6,8,0,2.4,0),1]]}; },{acc:[SM({color:0x6fc3ff,transparent:true,opacity:0.75,roughness:0.05,emissive:0x0a3050})],dc:1,dt:3});
/* 載具 */
D('CAR','汽車底盤 4×8','vehicle',4,8,3,function(){ var p=[[bx(4-GAP,0.4,8-GAP,0,1.0,0),0],[bx(2.6,0.4,7.4,0,0.6,0),0]]; studs(p,4,8,1.2); var sp=[]; [-1.72,1.72].forEach(function(x){ [-2.6,2.6].forEach(function(z){ sp.push({parts:wheelParts(0.6,0.5,x,0.6,z,1,2),c:[x,0.6,z],axis:'x',kind:'wheel'}); }); }); return {parts:p,spins:sp}; },{acc:[ACC.black,ACC.steel],dc:2,root:true});
D('WHEEL','大輪胎','vehicle',1,2,5,function(){ return {parts:[[cylX(0.15,0.3,8,-0.35,0.98,0),1]],spins:[{parts:wheelParts(0.98,0.8,0,0.98,0,1,0),c:[0,0.98,0],axis:'x',kind:'wheel'}]}; },{acc:[ACC.black],dc:1,dt:8,root:true});
D('WHEELS','小輪胎','vehicle',1,1,3,function(){ return {parts:[[cylX(0.1,0.2,8,-0.35,0.58,0),1]],spins:[{parts:wheelParts(0.58,0.6,0,0.58,0,1,0),c:[0,0.58,0],axis:'x',kind:'wheel'}]}; },{acc:[ACC.black],dc:1,dt:8,root:true});
D('SEAT','駕駛座 2×2','vehicle',2,2,3,function(){ var g=new T.TorusGeometry(0.32,0.05,6,18); g.rotateX(-Math.PI/3); g.translate(0,1.15,0.72); return {parts:[[bx(1.96,0.4,1.96,0,0.2,0),1],[bx(1.5,0.3,1.2,0,0.55,-0.15),0],[bx(1.5,1.0,0.25,0,1.0,-0.8),0],[g,1],[cyl(0.05,0.05,0.7,6,0,0.75,0.8),1]]}; },{acc:[ACC.dark],dc:3,seat:1,seatPos:[0,0.35,-0.15]});
D('ENGINE','陸地引擎 2×2','vehicle',2,2,3,function(){ var p=[[bx(1.9,0.8,1.9,0,0.4,0),0]]; [[-0.45,-0.45],[0.45,-0.45],[-0.45,0.45],[0.45,0.45]].forEach(function(a){ p.push([cyl(0.25,0.25,0.4,10,a[0],1.0,a[1]),1]); }); p.push([cylZ(0.12,1.8,8,0.7,0.95,0),1]); return {parts:p}; },{acc:[ACC.steel],dc:4,engine:'land'});
D('BOATENG','船用馬達','vehicle',1,1,6,function(){ var bl=[]; for(var i=0;i<3;i++){ var g=new T.BoxGeometry(0.1,0.5,0.05); g.translate(0,0.25,0); g.rotateZ(i*Math.PI*2/3); bl.push([g,1]); } return {parts:[[bx(0.9,0.9,0.9,0,1.95,0),0],[bx(0.25,1.5,0.3,0,0.9,0.2),1],[cylZ(0.1,0.3,8,0,0.25,0.4),1]],spins:[{parts:bl,c:[0,0.25,0.55],rel:1,axis:'z',kind:'prop'}]}; },{acc:[ACC.dark],dc:3,engine:'sea'});
D('ROTOR','直升機旋翼','vehicle',2,2,3,function(){ return {parts:[[cyl(0.6,0.8,0.8,12,0,0.4,0),0],[cyl(0.1,0.1,0.6,8,0,1.0,0),1]],spins:[{parts:[[bx(5.4,0.06,0.38,0,0,0),1],[bx(0.38,0.06,5.4,0,0,0),1],[cyl(0.2,0.2,0.12,10,0,0,0),0]],c:[0,1.3,0],rel:1,axis:'y',kind:'prop'}]}; },{acc:[ACC.dark],dc:1,engine:'air'});
D('PROP','飛機螺旋槳','vehicle',2,1,6,function(){ var cw=new T.CylinderGeometry(0.66,0.9,0.86,18); cw.rotateX(Math.PI/2); cw.translate(0,1.2,-0.06);
  var ring=new T.TorusGeometry(0.62,0.07,8,20); ring.translate(0,1.2,0.38); var bl=[]; for(var i=0;i<2;i++){ var g=new T.BoxGeometry(0.24,0.86,0.05); g.translate(0,0.56,0); g.rotateY(0.3); g.rotateZ(i*Math.PI); bl.push([g,1]); var tip=new T.BoxGeometry(0.24,0.12,0.06); tip.translate(0,0.93,0); tip.rotateY(0.3); tip.rotateZ(i*Math.PI); bl.push([tip,2]); }
  var sp=new T.ConeGeometry(0.3,0.5,16); sp.rotateX(Math.PI/2); sp.translate(0,0,0.2); bl.push([sp,0]); var hub=new T.CylinderGeometry(0.16,0.16,0.14,12); hub.rotateX(Math.PI/2); bl.push([hub,1]);
  return {parts:[[cw,0],[ring,1],[bx(1.9,0.4,0.9,0,0.2,-0.05),0],[bx(0.7,0.6,0.7,0,0.6,-0.1),1]],spins:[{parts:bl,c:[0,1.2,0.48],rel:1,axis:'z',kind:'prop'}]}; },{acc:[ACC.dark,SM({color:0xffcf33,roughness:0.5})],dc:0,engine:'air'});
D('WSH','擋風玻璃 4×2','vehicle',4,2,3,function(){ var p=slopeParts(4,2,3,null,1); p.splice(1); p.push([bx(4-GAP,0.18,0.3,0,0.09,0.82),0]); p.push([bx(0.12,1.2,1.0,-1.92,0.6,0),0]); p.push([bx(0.12,1.2,1.0,1.92,0.6,0),0]); return {parts:p}; },{acc:[ACC.glass],dc:3});
D('HLIGHT','車頭燈','vehicle',1,1,1,function(){ return {parts:[[bx(0.96,0.396,0.96,0,0.198,0),0],[cylZ(0.3,0.06,14,0,0.2,0.48),1]]}; },{acc:[ACC.glow],dc:0,sw:[1],ltype:'head'});
D('TLIGHT','車尾燈','vehicle',1,1,1,function(){ return {parts:[[bx(0.96,0.396,0.96,0,0.198,0),0],[bx(0.7,0.25,0.06,0,0.2,0.48),1]]}; },{acc:[ACC.redglow],dc:3,sw:[1],ltype:'tail'});
D('BULB','燈泡 1×1','vehicle',1,1,3,function(){ return {parts:[[cyl(0.32,0.38,0.3,12,0,0.15,0),0],[cyl(0.16,0.2,0.25,10,0,0.42,0),2],[sph(0.3,0,0.8,0,14,10),1]]}; },{acc:[SM({color:0xfff6d8,emissive:0xffe9a0,emissiveIntensity:1.2,roughness:0.2}),ACC.steel],dc:2,sw:[1],ltype:'bulb'});
D('SPOT','探照燈 1×1','vehicle',1,1,3,function(){ var g=new T.CylinderGeometry(0.34,0.28,0.7,14); g.rotateX(Math.PI/2); g.translate(0,0.75,0.05); return {parts:[[bx(0.9,0.2,0.9,0,0.1,0),0],[bx(0.12,0.55,0.12,0,0.42,0),0],[g,0],[cylZ(0.3,0.04,14,0,0.75,0.41),1]]}; },{acc:[SM({color:0xffffff,emissive:0xfff2c8,emissiveIntensity:1.5,roughness:0.1})],dc:3,sw:[1],ltype:'spot'});
D('LIGHTBAR','警示燈條 1×2','vehicle',2,1,1,function(){ var a=new T.SphereGeometry(0.34,12,8,0,Math.PI*2,0,Math.PI/2); a.scale(1.2,1,1); a.translate(-0.5,0.34,0); var b=a.clone(); b.translate(1.0,0,0); return {parts:[[bx(1.96,0.34,0.8,0,0.17,0),0],[a,1],[b,2]]}; },{acc:[(ACC.sirR=SM({color:0xff3030,emissive:0xff1010,emissiveIntensity:1.5,transparent:true,opacity:0.9})),(ACC.sirB=SM({color:0x3060ff,emissive:0x1040ff,emissiveIntensity:1.5,transparent:true,opacity:0.9}))],dc:3,sw:[1,2],ltype:'siren'});
D('NEON','霓虹燈條 1×4','vehicle',4,1,1,function(){ return {parts:[[bx(3.96,0.14,0.5,0,0.07,0),3],[cylX(0.12,3.7,10,0,0.3,0),1]]}; },{acc:[null,null,SM({color:0x333333,roughness:0.5})],dc:19,sw:[1],ltype:'neon',neon:1});
D('SPOILER','尾翼 2×4','vehicle',4,2,3,function(){ return {parts:[[bx(0.3,0.8,0.5,-1.4,0.4,0),0],[bx(0.3,0.8,0.5,1.4,0.4,0),0],[bx(3.96,0.12,1.4,0,0.95,-0.1),0]]}; },{dc:3});
D('WING','機翼 4×8','vehicle',8,4,1,function(){ var s=new T.Shape(); s.moveTo(-4,-2); s.lineTo(4,-2); s.lineTo(4,-0.4); s.lineTo(-4,1.98); s.closePath(); var g=new T.ExtrudeGeometry(s,{depth:0.39,bevelEnabled:false}); g.rotateX(Math.PI/2); g.translate(0,0.39,0); var p=[[g,0]]; for(var i=0;i<8;i++) p.push([cyl(0.3,0.3,0.17,12,-3.5+i,0.475,-1.5),0]); return {parts:p}; },{dc:0});
D('HULL','船頭 4×4','vehicle',4,4,3,function(){ var s=new T.Shape(); s.moveTo(-2+0.02,-2+0.02); s.lineTo(2-0.02,-2+0.02); s.lineTo(2-0.02,0); s.quadraticCurveTo(1.6,1.6,0,1.98); s.quadraticCurveTo(-1.6,1.6,-2+0.02,0); s.closePath(); var g=new T.ExtrudeGeometry(s,{depth:1.196,bevelEnabled:false,curveSegments:10}); g.rotateX(-Math.PI/2); g.rotateY(Math.PI); var p=[[g,0]]; studs(p,4,2,1.2); for(var k=p.length-8;k<p.length;k++) p[k][0].translate(0,0,-1); return {parts:p}; },{dc:0});
D('FLOAT','浮筒 2×6','vehicle',6,2,3,function(){ var g=new T.CylinderGeometry(0.85,0.85,5.2,16); g.rotateZ(Math.PI/2); g.translate(0,0.6,0); var a=new T.SphereGeometry(0.85,16,8); a.scale(0.45,1,1); a.translate(2.6,0.6,0); var b=a.clone(); b.translate(-5.2,0,0); return {parts:[[g,0],[a,0],[b,0]]}; },{dc:7,root:true});
D('TORCH','火把','outdoor',1,1,4,function(){ return {parts:[[cyl(0.09,0.11,1.2,6,0,0.6,0),0],[bx(0.3,0.3,0.3,0,1.3,0),1]]}; },{acc:[(window.__torchMat=SM({color:0xffd060,emissive:0xff9a20,emissiveIntensity:1.2}))],dc:9,dt:2,occ:function(){ return true; }});
/* ---- 交通維持設備（參考交維車：排式閃爆燈、旋轉警示燈、LED 標誌顯示板、LED 警示箭頭、緩撞墊、電動旗手） ---- */
function stripeTex(c1,c2,chev){ var c=document.createElement('canvas'); c.width=c.height=64; var x=c.getContext('2d'); x.fillStyle=c1; x.fillRect(0,0,64,64); x.fillStyle=c2; if(chev){ for(var i=-64;i<128;i+=32){ x.beginPath(); x.moveTo(i,64); x.lineTo(i+16,64); x.lineTo(i+32+16,32); x.lineTo(i+16,0); x.lineTo(i,0); x.lineTo(i+32,32); x.closePath(); x.fill(); } } else { for(var j=-64;j<128;j+=32){ x.beginPath(); x.moveTo(j,0); x.lineTo(j+16,0); x.lineTo(j+16+64,64); x.lineTo(j+64,64); x.closePath(); x.fill(); } } var t=new T.CanvasTexture(c); t.wrapS=t.wrapT=T.RepeatWrapping; return t; }
ACC.strA=SM({color:0xffa020,emissive:0xff9000,emissiveIntensity:0.1,transparent:true,opacity:0.92});
ACC.strW=SM({color:0xffffff,emissive:0xffffff,emissiveIntensity:0.1,transparent:true,opacity:0.92});
ACC.rotDome=SM({color:0xffb030,emissive:0xff9a10,emissiveIntensity:0.9,transparent:true,opacity:0.55,depthWrite:false});
ACC.vest=SM({color:0xff7a00,roughness:0.5,emissive:0x331800});
ACC.reflect=SM({color:0xdfe6ee,metalness:0.6,roughness:0.2,emissive:0x222222});
ACC.tmaY=SM({color:0xffd21a,roughness:0.6});
ACC.chev=SM({map:stripeTex('#ffd21a','#111111',true),roughness:0.6});
ACC.rw=SM({map:stripeTex('#ffffff','#d0231a',false),roughness:0.5});
ACC.ledFrame=SM({color:0x1a1a1a,roughness:0.6});
ACC.ledOff=SM({color:0x140c04,roughness:0.5});
D('STROBE','排式閃爆警示燈','traffic',4,1,1,function(){ var p=[[bx(3.96,0.28,0.8,0,0.14,0),0]]; for(var i=0;i<6;i++){ p.push([bx(0.52,0.26,0.62,-1.6+i*0.64,0.41,0),i%2?2:1]); } return {parts:p}; },{acc:[ACC.strA,ACC.strW],dc:3,sw:[1,2],ltype:'strobe',equip:1});
D('ROTBEACON','旋轉警示燈（黃）','traffic',1,1,3,function(){ var dome=new T.CylinderGeometry(0.34,0.38,0.62,16); dome.translate(0,0.55,0); var cap=new T.SphereGeometry(0.34,14,6,0,Math.PI*2,0,Math.PI/2); cap.translate(0,0.86,0); return {parts:[[cyl(0.44,0.46,0.24,16,0,0.12,0),0],[dome,1],[cap,1]],spins:[{parts:[[bx(0.42,0.36,0.04,0,0,0.06),2],[sph(0.1,0,0,-0.02),3]],c:[0,0.55,0],rel:1,axis:'y',kind:'beacon'}]}; },{acc:[ACC.rotDome,ACC.reflect,SM({color:0xffffff,emissive:0xffe0a0,emissiveIntensity:1.5})],dc:3,sw:[1],ltype:'beacon',equip:1});
D('LEDBOARD','LED 標誌顯示板（油壓）','traffic',4,2,3,function(){ var p=[[bx(3.6,0.5,1.7,0,0.25,0),3],[cyl(0.12,0.12,0.7,8,-1.3,0.8,-0.55),4],[cyl(0.12,0.12,0.7,8,1.3,0.8,-0.55),4]];
  var pp=[[bx(0.16,1.4,0.16,-1.3,0.7,0),4],[bx(0.16,1.4,0.16,1.3,0.7,0),4],[bx(4.0,1.9,0.22,0,1.65,0),3],[bx(3.6,0.12,0.1,0,0.66,0.12),4]];
  return {parts:p,panel:{parts:pp,hinge:[0,0.55,-0.55],kind:'hyd'}}; },{acc:[null,null,ACC.ledFrame,ACC.steel],dc:2,sw:[],ltype:'ledb',equip:1,led:{w:3.7,h:1.62,y:1.65,z:0.115,cols:96,rows:24},hyd:{lift:1.3}});
D('ARROWBOARD','LED 警示箭頭標誌（油壓）','traffic',4,2,3,function(){ var p=[[bx(3.6,0.5,1.7,0,0.25,0),3],[cyl(0.12,0.12,0.7,8,-1.3,0.8,-0.55),4],[cyl(0.12,0.12,0.7,8,1.3,0.8,-0.55),4]];
  var pp=[[bx(0.16,1.4,0.16,-1.3,0.7,0),4],[bx(0.16,1.4,0.16,1.3,0.7,0),4],[bx(3.9,2.1,0.22,0,1.75,0),3],[bx(3.6,0.12,0.1,0,0.66,0.12),4]];
  return {parts:p,panel:{parts:pp,hinge:[0,0.55,-0.55],kind:'hyd'}}; },{acc:[null,null,ACC.ledFrame,ACC.steel],dc:2,sw:[],ltype:'ledb',equip:1,arrow:{w:3.6,h:1.9,y:1.75,z:0.115},hyd:{lift:1.4}});
D('TMA','緩撞車防撞墊（油壓）','traffic',4,2,4,function(){ var p=[[bx(3.6,0.5,0.5,0,0.9,0.6),3],[bx(0.3,1.0,0.3,-1.5,0.5,0.6),3],[bx(0.3,1.0,0.3,1.5,0.5,0.6),3],[cyl(0.1,0.1,1.0,8,-1.0,1.0,0.1),4],[cyl(0.1,0.1,1.0,8,1.0,1.0,0.1),4]];
  var pp=[[bx(3.8,1.1,2.6,0,0,-1.3),1],[bx(3.82,1.12,0.05,0,0,-2.62),2],[bx(3.82,0.12,2.62,0,0.56,-1.3),2],[sph(0.13,-1.75,0.62,-2.5),5],[sph(0.13,1.75,0.62,-2.5),5]];
  return {parts:p,panel:{parts:pp,hinge:[0,1.2,-0.2],kind:'tma'}}; },{acc:[ACC.tmaY,ACC.chev,ACC.ledFrame,ACC.steel,ACC.strA],dc:2,sw:[5],ltype:'strobe',equip:1,hyd:{tma:1},occ:function(lx,ly,lz){ return lz===1; }});
D('FLAGGER','電動旗手','traffic',1,1,15,function(){ var p=[[bx(0.9,0.2,0.9,0,0.1,0),0],[cyl(0.08,0.08,1.4,8,0,0.9,0),0],[bx(0.3,1.6,0.34,-0.18,2.4,0),0],[bx(0.3,1.6,0.34,0.18,2.4,0),0],[bx(0.9,1.3,0.5,0,3.85,0),1],[bx(0.92,0.14,0.52,0,3.6,0),2],[bx(0.92,0.14,0.52,0,4.1,0),2],[bx(0.55,0.55,0.55,0,4.85,0),3],[sph(0.36,0,5.18,0),4],[bx(0.22,1.0,0.26,-0.58,4.0,0),1],[sph(0.12,0,5.62,0),5]];
  var arm=[[bx(0.22,1.1,0.26,0,-0.5,0),1],[cyl(0.03,0.03,1.6,6,0,-1.2,0.25),0],[bx(0.04,0.75,1.0,0,-0.65,0.78),6]];
  return {parts:p,panel:{parts:arm,hinge:[0.58,4.5,0],kind:'wave'}}; },{acc:[ACC.vest,ACC.reflect,SM({color:0xffd2a8,roughness:0.6}),SM({color:0xffcf33,roughness:0.4}),ACC.strA,SM({color:0xff3010,roughness:0.6,side:T.DoubleSide})],dc:3,sw:[5],ltype:'strobe',equip:1,occ:function(lx,ly){ return ly<13; }});
D('BARRIER','活動拒馬','traffic',4,1,4,function(){ return {parts:[[bx(0.12,1.5,0.7,-1.7,0.75,0),0],[bx(0.12,1.5,0.7,1.7,0.75,0),0],[bx(3.9,0.36,0.08,0,1.2,0),1],[bx(3.9,0.36,0.08,0,0.7,0),1],[cyl(0.16,0.16,0.18,10,-1.7,1.58,0),2],[cyl(0.16,0.16,0.18,10,1.7,1.58,0),2]]}; },{acc:[ACC.rw,ACC.strA],dc:0,sw:[2],ltype:'strobe',equip:1});
D('OFLAG','橙色旗幟','traffic',1,1,9,function(){ return {parts:[[bx(0.8,0.2,0.8,0,0.1,0),0],[cyl(0.05,0.05,3.4,6,0,1.8,0),1],[bx(1.1,0.75,0.03,0.55,3.1,0),2],[bx(0.03,0.75,1.1,0,2.2,0.55),2]]}; },{acc:[ACC.steel,SM({color:0xff7a00,roughness:0.6,side:T.DoubleSide,emissive:0x331500})],dc:3});
D('DUMPBED','砂石斗（油壓傾卸）','traffic',4,6,6,function(){ var p=[[bx(3.6,0.4,5.8,0,0.2,0),3],[cyl(0.18,0.18,1.2,10,0,0.9,0.8),4]];
  var bed=[[bx(3.96,0.25,5.9,0,0.125,2.95),0],[bx(0.15,1.6,5.9,-1.9,0.9,2.95),0],[bx(0.15,1.6,5.9,1.9,0.9,2.95),0],[bx(3.96,2.0,0.18,0,1.1,5.85),0],[bx(3.96,1.4,0.15,0,0.8,0.08),0],[bx(3.96,0.25,1.2,0,2.1,6.3),0],[dode(1.6,0,1.2,3.2,0.55),1],[dode(1.2,-0.8,1.3,4.4,0.5),1],[dode(1.1,0.9,1.25,2.0,0.5),1]];
  return {parts:p,panel:{parts:bed,hinge:[0,0.4,-2.95],kind:'tip'}}; },{acc:[SM({color:0xc9a66b,roughness:1,map:makeTex('sand')}),ACC.ledFrame,ACC.steel],dc:6,equip:1,sw:[],hyd:{tip:1},ltype:'none'});
D('MIXER','混凝土攪拌筒','traffic',4,6,8,function(){ var drum=new T.CylinderGeometry(1.15,1.75,4.6,18,1,false); drum.rotateX(Math.PI/2); var cone=new T.CylinderGeometry(0.5,1.15,0.9,16,1,false); cone.rotateX(Math.PI/2); cone.translate(0,0,2.75); var back=new T.CylinderGeometry(1.75,1.2,0.8,18); back.rotateX(Math.PI/2); back.translate(0,0,-2.7);
  var stripes=[]; for(var i=0;i<4;i++){ var g=new T.BoxGeometry(0.12,0.12,4.8); g.translate(0,1.55,0); g.rotateZ(i*Math.PI/2); stripes.push([g,2]); }
  return {parts:[[bx(0.4,1.7,0.6,-1.2,0.85,-2.2),3],[bx(0.4,1.7,0.6,1.2,0.85,-2.2),3],[bx(0.4,1.3,0.6,0,0.65,2.4),3],[bx(1.0,0.5,0.8,0,2.6,2.9),3]],spins:[{parts:[[drum,0],[cone,0],[back,0]].concat(stripes),c:[0,2.0,0],axis:'z',kind:'mixer'}]}; },{acc:[null,ACC.steel,SM({color:0xd0231a,roughness:0.5}),ACC.ledFrame],dc:0,equip:1,sw:[],ltype:'none'});
D('CRANE','吊臂（油壓）','traffic',4,2,4,function(){ var p=[[cyl(1.3,1.5,0.6,20,0,0.3,0),3],[bx(2.2,1.0,1.6,0,1.1,-0.1),0],[bx(0.6,0.8,0.6,0,1.6,-0.5),3]];
  var boom=[[bx(0.7,0.7,7.6,0,0,3.6),0],[bx(0.5,0.5,3.0,0,0,8.6),1],[cyl(0.03,0.03,2.2,5,0,-1.1,10.0),3],[bx(0.4,0.4,0.25,0,-2.3,10.0),2]];
  return {parts:p,panel:{parts:boom,hinge:[0,1.7,-0.6],kind:'boom'}}; },{acc:[ACC.steel,SM({color:0xd0231a,roughness:0.5}),ACC.ledFrame],dc:7,equip:1,sw:[],hyd:{boom:1},ltype:'none'});
D('EXCAV','挖土機手臂（油壓）','traffic',2,2,6,function(){ var p=[[bx(1.6,1.2,1.6,0,0.6,0),0],[cyl(0.14,0.14,1.4,8,0.5,1.4,0.4),1]];
  var arm=[[bx(0.5,0.5,4.2,0,0.4,2.0),0],[bx(0.42,3.0,0.42,0,-0.9,4.0),0],[bx(1.3,0.8,0.9,0,-2.6,4.2),2],[cyl(0.1,0.1,2.4,8,0,0.9,1.4),1]];
  return {parts:p,panel:{parts:arm,hinge:[0,1.2,0.4],kind:'boom'}}; },{acc:[ACC.steel,ACC.ledFrame],dc:7,equip:1,sw:[],hyd:{boom:1,dig:1},ltype:'none'});
D('WORKSIGN','施工標誌','traffic',2,1,9,function(){ return {parts:[[cyl(0.05,0.07,2.2,6,-0.6,1.0,0.25),1],[cyl(0.05,0.07,2.2,6,0.6,1.0,0.25),1],[cyl(0.05,0.07,2.2,6,0,1.0,-0.35),1],[bx(1.9,1.2,0.08,0,2.75,0),0]]}; },{acc:[ACC.steel],dc:6,text:{w:1.8,h:1.1,y:2.75,z:0.05}});
/* 農作物（四個生長階段） */
[0,1,2,3].forEach(function(st){
  D('CROP_W'+st,'小麥 '+(st+1)+'/4','nature',2,2,2+st,function(){ var p=[], r=rng(17), h=0.35+st*0.42; for(var i=0;i<14;i++){ var x=-0.75+r()*1.5, z=-0.75+r()*1.5, hh=h*(0.75+r()*0.35); p.push([bx(0.06,hh,0.06,x,hh/2,z),0]); if(st===3) p.push([bx(0.13,0.32,0.13,x,hh+0.14,z),1]); } return {parts:p}; },{acc:[SM({color:0xe4c25a,roughness:0.7})],dc:st===3?13:11,crop:'W',stage:st,hidden:st>0&&st<3,occ:function(){ return false; }});
  D('CROP_C'+st,'胡蘿蔔 '+(st+1)+'/4','nature',2,2,2+st,function(){ var p=[], r=rng(29), h=0.25+st*0.3; for(var i=0;i<5;i++){ var x=-0.55+(i%3)*0.55+(r()-.5)*0.2, z=(i<3?-0.35:0.4); for(var k=0;k<3;k++){ var g=new T.BoxGeometry(0.08,h,0.2); g.translate(0,h/2,0); g.rotateZ((k-1)*0.4); g.translate(x,0,z); p.push([g,0]); } if(st===3) p.push([cyl(0.12,0.05,0.25,8,x,0.08,z),1]); } return {parts:p}; },{acc:[SM({color:0xf08a24,roughness:0.6})],dc:12,crop:'C',stage:st,hidden:st>0&&st<3,occ:function(){ return false; }});
});
/* 動物 */
[['cat','貓'],['dog','狗'],['chicken','雞'],['pig','豬'],['cow','牛'],['sheep','羊'],['duck','鴨子'],['rabbit','兔子']].forEach(function(a){ D('A_'+a[0],a[1],'animal',1,1,3,null,{animal:a[0]}); });

var geoCache={};
function mergeAt(parts,c){ if(c) parts.forEach(function(p){ p[0].translate(-c[0],-c[1],-c[2]); }); return merge(parts); }
function getGeo(def){
  if(geoCache[def.id]) return geoCache[def.id];
  var b=def.build(); MERGE_UVK=def.uvk||null; var r; try{ r={geo:merge(b.parts)}; } finally{ MERGE_UVK=null; }
  function pg(P){ var o={geo:merge(P.parts),hinge:P.hinge,kind:P.kind}; if(P.sub) o.sub=pg(P.sub); return o; }
  if(b.panel) r.panel=pg(b.panel);
  if(b.spins) r.spins=b.spins.map(function(s){ return {geo:s.rel?merge(s.parts):mergeAt(s.parts,s.c),c:s.c,axis:s.axis,kind:s.kind,speed:s.speed||0,steer:s.steer,rx:s.rx||0}; });
  geoCache[def.id]=r; return r;
}
/* ================= v9 機械結構：卡車模組（平頭駕駛室、大梁底盤、轉向軸、雙胎、油壓缸） ================= */
ACC.amber=SM({color:0xffb020,emissive:0xff8a00,emissiveIntensity:0.9,roughness:0.4});
ACC.chrome=SM({color:0xe8ecf0,metalness:0.85,roughness:0.18});
ACC.fab=SM({color:0x3a3f47,roughness:0.9});
ACC.rubber=SM({color:0x18181a,roughness:0.95});
ACC.redp=SM({color:0xd0231a,roughness:0.5});
ACC.hydRod=SM({color:0xf4f6f8,metalness:0.95,roughness:0.08});
ACC.hydBar=SM({color:0x2b2f33,metalness:0.4,roughness:0.5});
/* 幾何小工具 */
function beam(a,b,w,h){ var A=new V3(a[0],a[1],a[2]), B=new V3(b[0],b[1],b[2]), d=B.clone().sub(A), L=d.length(); var g=new T.BoxGeometry(w,h,L);
  var up=Math.abs(d.y/L)>0.98?new V3(0,0,1):new V3(0,1,0); g.applyMatrix4(new T.Matrix4().lookAt(B,A,up)); var c=A.add(B).multiplyScalar(0.5); g.translate(c.x,c.y,c.z); return g; }
function arch(r,t,w,x,y,z){ var s=new T.Shape(); s.absarc(0,0,r,0,Math.PI,false); s.absarc(0,0,r-t,Math.PI,0,true); var g=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:false,curveSegments:14}); g.rotateY(Math.PI/2); g.translate(x-w/2,y,z); return g; }
function extr(pts,w,mi){ return [extrudeX(profile(pts),w+GAP),mi]; }
/* 卡車輪：胎紋、輪圈、輪轂螺帽；dual=後軸雙胎 */
function truckWheel(x,y,z,r,w,dual,side){
  var p=[], offs=dual?[-0.33,0.33]:[0], tw=dual?0.6:w;
  offs.forEach(function(o){ p.push([cylX(r,tw,24,x+o,y,z),1]); p.push([cylX(r*0.6,tw+0.03,18,x+o,y,z),2]);
    for(var i=0;i<14;i++){ var g=new T.BoxGeometry(tw*0.96,0.1,r*0.28); g.translate(0,r,0); g.rotateX(i/14*Math.PI*2); g.translate(x+o,y,z); p.push([g,1]); } });
  var hx=x+side*(dual?0.64:tw/2+0.02); p.push([cylX(r*0.32,0.14,14,hx,y,z),2]); p.push([cylX(r*0.14,0.2,10,hx+side*0.05,y,z),2]);
  for(var k=0;k<8;k++){ var a=k/8*Math.PI*2; p.push([cylX(0.055,0.2,6,hx+side*0.03,y+Math.sin(a)*r*0.43,z+Math.cos(a)*r*0.43),2]); }
  return p;
}
function leafSpring(p,x,y,z,len){ for(var k=0;k<4;k++) p.push([bx(0.3,0.07,len-k*0.5,x,y+k*0.075,z),2]); p.push([bx(0.1,0.5,0.1,x,y+0.45,z+len/2-0.05),3]); p.push([bx(0.1,0.5,0.1,x,y+0.45,z-len/2+0.05),3]); p.push([bx(0.34,0.12,0.4,x,y-0.08,z),3]); }

/* ---- 大梁底盤：前轉向軸＋後驅動軸（雙胎），葉片彈簧、傳動軸、油箱、側邊防護、尾燈 ---- */
var FRAME_H=7;
function tFrame(id,n,L,tandem){
  D(id,n,'vehicle',6,L,FRAME_H,function(){
    var p=[], sp=[], R=1.3, fz=L/2-1.9, rz=tandem?[-L/2+4.8,-L/2+2.0]:[-L/2+2.2], z;
    [-1.35,1.35].forEach(function(x){ p.push([bx(0.3,0.8,L-0.1,x,2.4,0),0]); p.push([bx(0.42,0.08,L-0.1,x,2.0,0),0]); });
    for(z=-L/2+0.6;z<L/2;z+=2.4) p.push([bx(2.4,0.35,0.3,0,2.3,z),0]);
    /* 前軸（工字樑）＋轉向連桿 */
    p.push([bx(4.2,0.26,0.3,0,R,fz),0]); [-1.35,1.35].forEach(function(x){ leafSpring(p,x,R+0.2,fz,2.4); });
    p.push([cylX(0.06,3.9,6,0,R-0.15,fz-0.45),2]); p.push([beam([1.35,1.75,fz+1.25],[2.05,R+0.1,fz+0.35],0.1,0.1),2]);
    /* 變速箱、傳動軸、後軸差速器 */
    p.push([bx(0.8,0.7,1.3,0,1.85,fz-1.3),3]); p.push([beam([0,1.75,fz-1.95],[0,R+0.05,rz[0]+0.45],0.18,0.18),2]);
    if(tandem) p.push([beam([0,R+0.05,rz[0]-0.45],[0,R+0.05,rz[1]+0.45],0.16,0.16),2]);
    rz.forEach(function(zz){ p.push([cylX(0.17,4.0,10,0,R,zz),3]); p.push([sph(0.46,0,R,zz,14,10),3]); p.push([cylZ(0.26,0.2,12,0,R,zz-0.42),2]); [-1.35,1.35].forEach(function(x){ leafSpring(p,x,R+0.2,zz,2.2); }); });
    /* 油箱、電瓶箱、儲氣筒 */
    var zA=rz[0]+1.5, zB=fz-1.5, tl=Math.min(2.4,zB-zA-0.3), tz=(zA+zB)/2;
    if(tl>0.8){ p.push([cylZ(0.5,tl,18,-2.1,1.62,tz),2]); [-1,1].forEach(function(s){ p.push([cylZ(0.53,0.08,18,-2.1,1.62,tz+s*tl*0.3),3]); }); p.push([cyl(0.1,0.1,0.12,8,-2.1,2.16,tz+tl*0.32),2]); p.push([bx(0.62,0.12,0.2,-1.65,2.05,tz),3]);
      p.push([bx(0.9,0.8,Math.min(1.1,tl*0.5),2.05,1.75,tz+0.25),3]); p.push([cylZ(0.22,Math.min(1.4,tl*0.6),10,2.05,1.0,tz-0.3),2]);
      [-2.92,2.92].forEach(function(x){ p.push([bx(0.08,0.16,zB-zA+0.4,x,0.8,tz),4]); p.push([beam([x,0.85,tz-tl*0.35],[Math.sign(x)*1.5,2.05,tz-tl*0.35],0.08,0.08),3]); p.push([beam([x,0.85,tz+tl*0.35],[Math.sign(x)*1.5,2.05,tz+tl*0.35],0.08,0.08),3]); }); }
    /* 後擋泥板、擋泥橡皮、尾燈、後防撞桿 */
    var r0=rz[rz.length-1], span=tandem?rz[0]-r0+2.8:2.8;
    [-2.3,2.3].forEach(function(x){ if(tandem) p.push([bx(1.45,0.08,span,x,2.72,(rz[0]+r0)/2),1]); else p.push([arch(1.5,0.1,1.4,x,R,r0),1]); p.push([bx(1.3,1.1,0.05,x,0.85,r0-1.55),1]); });
    p.push([bx(5.9,0.55,0.16,0,2.35,-L/2+0.1),3]);
    [-1,1].forEach(function(s){ p.push([bx(0.85,0.4,0.06,s*2.1,2.35,-L/2+0.0),5]); p.push([bx(0.4,0.4,0.06,s*2.75,2.35,-L/2+0.0),6]); p.push([beam([s*1.35,2.0,-L/2+0.5],[s*1.7,0.85,-L/2+0.25],0.12,0.12),3]); });
    p.push([bx(5.0,0.35,0.3,0,0.8,-L/2+0.25),4]);
    /* 車輪：前輪會轉向；後輪雙胎 */
    [-1,1].forEach(function(s){ sp.push({parts:truckWheel(s*2.5,R,fz,R,0.8,false,s),c:[s*2.5,R,fz],axis:'x',kind:'wheel'});
      rz.forEach(function(zz){ sp.push({parts:truckWheel(s*2.3,R,zz,R,0.62,true,s),c:[s*2.3,R,zz],axis:'x',kind:'wheel',steer:false}); }); });
    return {parts:p,spins:sp}; },{acc:[ACC.rubber,ACC.steel,ACC.dark,ACC.rw,ACC.redglow,ACC.amber],dc:3,root:true,core:1,sw:[5,6],ltype:'tail',vmax:16,vacc:10});
}
tFrame('TFR10','卡車大梁底盤 6×10（雙軸）',10,false);
tFrame('TFR14','卡車大梁底盤 6×14（雙軸）',14,false);
tFrame('TFR18','卡車大梁底盤 6×18（三軸）',18,true);

/* ---- 平頭駕駛室（座位、方向盤、儀表板、車門、側窗、後照鏡、水箱護罩、保險桿、腳踏、排氣管） ---- */
D('TCAB','卡車駕駛室 6×5（可駕駛）','vehicle',6,5,18,function(){
  var p=[];
  p.push([bx(5.9,0.3,4.9,0,0.15,0),2]);
  [-1,1].forEach(function(s){ var x=s*2.85;
    p.push([bx(0.2,3.85,4.9,x,1.925,0),0]); p.push([bx(0.2,2.6,1.3,x,5.15,-1.85),0]); p.push([bx(0.22,2.6,0.22,x,5.15,2.35),0]); p.push([bx(0.2,0.2,4.9,x,6.5,0),0]);
    p.push([bx(0.08,2.5,3.4,s*2.88,5.15,0.55),1]);
    p.push([bx(0.03,6.1,0.05,s*2.96,3.35,-1.2),2]); p.push([bx(0.05,0.12,0.45,s*2.97,3.4,-0.75),3]);
    /* 前輪拱、腳踏 */
    p.push([arch(1.5,0.14,0.95,s*2.5,-1.5,0.6),0]); p.push([bx(0.2,1.5,1.5,s*2.9,-0.75,-1.72),2]); p.push([bx(0.55,0.08,1.3,s*2.7,-0.55,-1.72),3]); p.push([bx(0.55,0.08,1.3,s*2.7,-1.2,-1.72),3]);
    /* 頭燈、方向燈、霧燈 */
    p.push([bx(1.15,0.7,0.06,s*1.95,1.0,2.5),3]); p.push([bx(1.0,0.55,0.08,s*1.95,1.0,2.53),4]); p.push([bx(0.38,0.55,0.08,s*2.72,1.0,2.53),5]); p.push([cylZ(0.17,0.08,12,s*2.1,-1.0,2.53),4]);
    /* 後照鏡 */
    p.push([beam([x+0.1,5.95,2.1],[s*3.45,5.95,2.1],0.08,0.08),2]); p.push([beam([x+0.1,4.6,2.1],[s*3.45,4.75,2.1],0.08,0.08),2]); p.push([bx(0.12,1.2,0.45,s*3.5,5.3,2.1),2]); p.push([bx(0.1,1.05,0.04,s*3.5,5.3,1.86),3]);
    /* 座椅（駕駛在左＝+x） */
    p.push([bx(1.6,0.4,1.4,s*1.25,3.0,-1.0),6]); p.push([bx(1.2,2.5,1.0,s*1.25,1.55,-1.0),2]); p.push([bx(1.6,2.4,0.3,s*1.25,4.4,-1.85),6]);
  });
  p.push([bx(5.9,3.85,0.25,0,1.925,2.38),0]); p.push([bx(5.5,2.6,0.08,0,5.15,2.38),1]); p.push([bx(5.9,0.3,0.3,0,3.95,2.35),0]); p.push([bx(5.9,0.35,0.3,0,6.45,2.32),0]);
  p.push([bx(2.6,1.6,0.06,0,1.75,2.52),2]); for(var i=0;i<5;i++) p.push([bx(2.6,0.09,0.08,0,1.1+i*0.32,2.56),3]); p.push([bx(0.8,0.28,0.06,0,2.78,2.53),3]);
  p.push([bx(5.96,1.0,0.5,0,-1.0,2.27),2]); p.push([bx(1.2,0.45,0.05,0,-0.95,2.53),3]); p.push([bx(3.4,0.45,0.2,0,-0.25,2.35),2]);
  p.push([beam([-2.0,4.0,2.44],[-0.5,5.0,2.44],0.07,0.05),2]); p.push([beam([0.6,4.0,2.44],[2.1,5.0,2.44],0.07,0.05),2]);
  p.push([bx(5.9,6.6,0.2,0,3.3,-2.4),0]); p.push([bx(5.96,0.5,5.0,0,6.85,0),0]); p.push([bx(5.8,0.12,0.5,0,6.55,2.62),2]);
  for(var j=0;j<5;j++) p.push([bx(0.28,0.15,0.18,-1.2+j*0.6,7.17,2.3),5]);
  p.push([cyl(0.15,0.15,4.6,10,-2.75,4.5,-2.7),3]); p.push([cyl(0.17,0.12,0.25,10,-2.75,6.9,-2.7),2]); p.push([bx(0.36,1.6,0.05,-2.75,4.8,-2.5),3]);
  /* 儀表板、方向盤、引擎包 */
  p.push([bx(5.5,1.0,0.8,0,3.6,1.9),2]); p.push([bx(1.0,1.8,2.2,0,1.2,-1.0),2]);
  var sw=new T.TorusGeometry(0.42,0.06,6,20); sw.rotateX(-Math.PI/3); sw.translate(1.25,4.35,1.05); p.push([sw,2]); p.push([beam([1.25,4.35,1.05],[1.25,3.7,1.5],0.1,0.1),2]);
  return {parts:p}; },{acc:[ACC.glass,ACC.dark,ACC.chrome,ACC.glow,ACC.amber,ACC.fab],dc:0,seat:1,seatPos:[1.25,1.9,-1.0],engine:'land',core:1,sw:[4,5],ltype:'head'});

/* ---- 貨櫃廂：鋁框角柱、補強肋、雙開後門與門閂、反光條、側標燈 ---- */
function tBox(id,L){ D(id,'貨櫃廂 6×'+L,'vehicle',6,L,20,function(){ var p=[], H=8.0, hz=L/2, z;
  p.push([bx(6,0.35,L,0,0.175,0),2]); p.push([bx(6,0.15,L,0,H-0.075,0),0]); p.push([bx(5.76,H-0.5,0.12,0,0.35+(H-0.5)/2,hz-0.08),0]);
  [-1,1].forEach(function(s){ var x=s*2.94; p.push([bx(0.12,H-0.5,L-0.3,x,0.35+(H-0.5)/2,0),0]);
    p.push([bx(0.18,0.25,L,s*2.97,H-0.125,0),1]); p.push([bx(0.18,0.35,L,s*2.97,0.35,0),1]);
    [hz-0.1,-hz+0.1].forEach(function(zz){ p.push([bx(0.22,H,0.22,x,H/2,zz),1]); });
    for(z=-hz+1.6;z<hz-0.8;z+=1.6) p.push([bx(0.05,H-0.8,0.12,s*3.0,H/2,z),1]);
    p.push([bx(0.04,0.2,L-0.6,s*3.02,0.95,0),3]);
    for(z=-hz+1;z<hz;z+=3) p.push([bx(0.04,0.16,0.3,s*3.04,0.35,z),5]); });
  p.push([bx(6,0.35,0.22,0,H-0.2,-hz+0.08),1]);
  [-1,1].forEach(function(s){ p.push([bx(2.85,H-0.7,0.1,s*1.45,H/2,-hz+0.05),0]);
    [0.6,2.3].forEach(function(xx){ p.push([cyl(0.05,0.05,H-0.9,6,s*xx,H/2,-hz-0.04),1]); p.push([bx(0.12,0.4,0.08,s*xx,H*0.45,-hz-0.08),1]); });
    for(var k=0;k<3;k++) p.push([bx(0.3,0.14,0.08,s*2.82,1.2+k*2.6,-hz-0.03),1]);
    p.push([bx(0.3,0.22,0.08,s*2.7,H-0.5,-hz-0.03),4]); });
  p.push([bx(0.05,H-0.7,0.12,0,H/2,-hz+0.02),2]); p.push([bx(5.6,0.2,0.05,0,1.0,-hz-0.03),3]);
  return {parts:p}; },{acc:[ACC.steel,ACC.dark,ACC.rw,ACC.redglow,ACC.amber],dc:0,sw:[4,5],ltype:'tail',core:1}); }
tBox('TBOX9',9); tBox('TBOX13',13);

/* ---- 平板車斗（側欄板、車頭護架） ---- */
function tFlat(id,L){ D(id,'平板車斗 6×'+L,'vehicle',6,L,5,function(){ var p=[], hz=L/2, z;
  [-1.35,1.35].forEach(function(x){ p.push([bx(0.3,0.4,L,x,0.2,0),2]); });
  for(z=-hz+0.4;z<hz;z+=1.0) p.push([bx(5.9,0.22,0.18,0,0.48,z),2]);
  p.push([bx(5.96,0.2,L-0.04,0,0.7,0),0]);
  [-1,1].forEach(function(s){ p.push([bx(0.1,1.15,L-0.2,s*2.95,1.38,0),0]); [1.0,1.45,1.85].forEach(function(y){ p.push([bx(0.06,0.07,L-0.3,s*3.0,y,0),1]); });
    for(z=-hz+0.15;z<hz;z+=Math.max(1.5,(L-0.3)/3)) p.push([bx(0.12,1.2,0.12,s*2.97,1.38,z),1]); p.push([bx(0.03,0.16,L-0.6,s*3.02,1.2,0),3]); });
  p.push([bx(5.8,1.15,0.1,0,1.38,-hz+0.05),0]); p.push([bx(5.4,0.18,0.04,0,1.1,-hz-0.01),3]);
  p.push([bx(5.8,0.15,0.15,0,3.0,hz-0.1),1]); [-2.85,-1,1,2.85].forEach(function(x){ p.push([bx(0.12,2.3,0.12,x,1.95,hz-0.1),1]); }); for(var k=0;k<6;k++) p.push([bx(0.05,2.2,0.05,-2.2+k*0.88,1.95,hz-0.12),1]);
  return {parts:p}; },{acc:[ACC.steel,ACC.dark,ACC.rw],dc:1,core:1,occ:function(lx,ly,lz){ return ly<2||lx===0||lx===5||lz===0||lz===L-1; }}); }
tFlat('TFLAT5',5); tFlat('TFLAT9',9); tFlat('TFLAT10',10);

/* ---- 砂石傾卸斗：前置多節伸縮油壓缸，後端鉸接 ---- */
function tDump(id,L){ var hz=L/2, zb1=L-1.2, zb0=-0.35, LB=zb1-zb0, mid=(zb0+zb1)/2;
  D(id,'砂石傾卸斗 6×'+L+'（油壓）','traffic',6,L,8,function(){ var p=[], bed=[], z;
    [-1.35,1.35].forEach(function(x){ p.push([bx(0.35,0.5,L-0.2,x,0.25,0),2]); p.push([bx(0.45,0.7,0.5,x,0.45,-hz+0.3),2]); });
    p.push([cylX(0.13,3.2,10,0,0.5,-hz+0.3),3]); p.push([bx(2.7,0.3,0.5,0,-0.55,hz-0.45),2]); p.push([bx(0.9,0.4,0.7,0,-0.4,hz-0.45),2]);
    bed.push([bx(5.9,0.3,LB,0,0.15,mid),0]);
    [-1,1].forEach(function(s){ bed.push([bx(0.15,2.2,LB,s*2.88,1.4,mid),0]); bed.push([bx(0.3,0.2,LB,s*2.88,2.5,mid),2]);
      for(z=zb0+1.2;z<zb1;z+=1.6) bed.push([bx(0.12,2.2,0.15,s*2.99,1.4,z),2]);
      bed.push([bx(0.03,0.16,LB-0.4,s*3.0,0.7,mid),6]); bed.push([bx(0.3,0.25,LB,s*1.35,-0.0,mid),2]); });
    bed.push([bx(5.9,2.8,0.2,0,1.7,zb1),0]); bed.push([bx(5.9,0.15,0.9,0,3.05,zb1+0.4),0]); bed.push([bx(0.7,0.55,0.55,0,1.6,zb1+0.32),2]);
    bed.push([bx(5.9,2.2,0.15,0,1.4,zb0+0.07),0]); bed.push([cylX(0.08,6.0,8,0,2.5,zb0),3]); [-2.2,2.2].forEach(function(x){ bed.push([bx(0.15,0.6,0.15,x,0.6,zb0-0.06),3]); });
    for(var k=0;k<Math.round(LB/2.6);k++){ var zz=zb0+1.6+k*2.6; bed.push([dode(1.7,(k%2?0.7:-0.6),1.5,zz,0.5),1]); bed.push([dode(1.3,(k%2?-1.2:1.1),1.6,zz+1.1,0.45),1]); }
    return {parts:p,panel:{parts:bed,hinge:[0,0.5,-hz+0.3],kind:'tip'}}; },
    {acc:[SM({color:0xc9a66b,roughness:1,map:makeTex('sand')}),ACC.ledFrame,ACC.steel,ACC.hydRod,ACC.hydBar,ACC.rw],dc:6,equip:1,sw:[],ltype:'none',core:1,hyd:{rx:[0,-0.8]},
     rams:[{a:[0,-0.55,hz-0.45],fa:0,b:[0,1.6,zb1+0.45],fb:1,r:0.32,len:2.5,n:5}]}); }
tDump('TDUMP9',9); tDump('TDUMP13',13);

/* ---- 混凝土攪拌筒：傾斜筒身、螺旋紋、前後支座、托輪、進料斗、出料槽、爬梯、水箱 ---- */
D('TMIX13','混凝土攪拌筒 6×13','traffic',6,13,14,function(){ var L=13, hz=L/2, p=[], C=[0,3.6,-0.55], prof=[[0.55,5.3],[1.25,4.6],[2.05,2.5],[2.08,0.2],[1.65,-2.6],[1.0,-4.8],[0.8,-5.3]];
  [-1.35,1.35].forEach(function(x){ p.push([bx(0.35,0.4,L-0.2,x,0.2,0),2]); });
  [-1,1].forEach(function(s){ p.push([beam([s*1.7,0.4,hz-1.1],[s*0.55,3.2,hz-1.9],0.3,0.35),2]); p.push([beam([s*2.0,0.4,-hz+2.6],[s*1.1,2.6,-hz+2.3],0.3,0.35),2]); p.push([cylZ(0.25,0.4,12,s*1.0,2.75,-hz+2.3),3]); });
  p.push([cylZ(0.5,0.7,14,0,3.25,hz-1.85),3]); p.push([bx(1.4,0.4,0.6,0,3.0,hz-1.85),2]);
  p.push([cylX(0.5,2.6,16,0,5.0,hz-0.75),0]); p.push([bx(2.0,0.5,0.6,0,4.45,hz-0.75),2]);
  var hop=new T.CylinderGeometry(0.95,0.35,1.0,14,1,true); hop.translate(0,5.3,-hz+0.55); p.push([hop,3]); p.push([beam([0,4.85,-hz+0.6],[0,4.4,-hz+0.2],0.5,0.5),3]);
  p.push([beam([0,4.0,-hz+0.15],[0.0,2.6,-hz-0.7],0.7,0.12),3]); [-0.32,0.32].forEach(function(x){ p.push([beam([x,4.05,-hz+0.15],[x,2.65,-hz-0.7],0.06,0.35),3]); });
  [1.45,2.05].forEach(function(x){ p.push([beam([x,0.4,-hz+0.25],[x,5.2,-hz+0.75],0.08,0.08),3]); }); for(var k=0;k<7;k++){ var t=k/7; p.push([bx(0.68,0.06,0.06,1.75,0.8+t*4.4,-hz+0.3+t*0.45),3]); }
  /* 筒身（以筒軸為中心建模，執行時傾斜） */
  var pts=prof.map(function(a){ return new T.Vector2(a[0],a[1]); }), lat=new T.LatheGeometry(pts,22); lat.rotateX(Math.PI/2); lat.translate(C[0],C[1],C[2]);
  var drum=[[lat,0]];
  function rAt(t){ for(var i=0;i<prof.length-1;i++){ var a=prof[i], b=prof[i+1]; if(t<=a[1]&&t>=b[1]){ return a[0]+(b[0]-a[0])*(a[1]-t)/(a[1]-b[1]); } } return 0.6; }
  [0,Math.PI].forEach(function(ph){ var prev=null; for(var i=0;i<=40;i++){ var t=4.8-i*9.4/40, a=ph+i*0.42, r=rAt(t)+0.04, pt=[C[0]+Math.cos(a)*r,C[1]+Math.sin(a)*r,C[2]+t]; if(prev) drum.push([beam(prev,pt,0.24,0.08),2]); prev=pt; } });
  drum.push([cylZ(0.58,0.12,16,C[0],C[1],C[2]+5.25),3]);
  return {parts:p,spins:[{parts:drum,c:C,axis:'z',kind:'mixer',rx:0.19}]}; },{acc:[ACC.steel,ACC.dark,ACC.redp],dc:0,equip:1,sw:[],ltype:'none',core:1});

/* ---- 隨車吊（伸縮吊臂＋變幅油壓缸，收起時吊臂朝後架在車斗上） ---- */
D('TCRANE','隨車吊 6×3（油壓・可吊貨）','traffic',6,3,8,function(){ var p=[];
  p.push([bx(5.9,0.8,2.8,0,0.4,0),0]); p.push([cyl(1.1,1.1,0.3,18,0,0.95,0),2]); p.push([cyl(0.75,0.85,2.6,16,0,2.3,0),0]);
  [-1,1].forEach(function(s){ p.push([bx(0.5,0.5,0.6,s*2.95,0.4,0),2]); p.push([cyl(0.17,0.17,1.5,10,s*2.95,-0.6,0),3]); p.push([cyl(0.3,0.3,0.1,12,s*2.95,-1.35,0),2]); });
  p.push([bx(0.5,0.9,0.9,2.55,1.25,1.0),2]); for(var i=0;i<3;i++) p.push([cyl(0.04,0.04,0.6,6,2.4+i*0.15,1.95,1.25),3]);
  var tur=[[bx(1.3,0.9,1.6,0,3.5,0.15),0],[cyl(0.8,0.8,0.25,16,0,3.0,0),2],[bx(0.7,0.35,0.6,0,1.9,-0.6),2],[bx(0.9,0.5,0.3,0,1.9,-0.9),2]];
  var bm=[[bx(0.85,0.85,4.6,0,0,-2.0),0],[bx(0.7,0.7,3.8,0,0.02,-5.6),0],[bx(0.55,0.55,2.6,0,0.04,-8.2),1],[cylX(0.32,0.55,12,0,-0.05,-9.5),3],[bx(0.7,0.25,0.6,0,-0.45,-2.6),2],[cylX(0.38,0.95,12,0,0,0.05),2]];
  return {parts:p,panel:{parts:tur,hinge:[0,0,0],kind:'slew',sub:{parts:bm,hinge:[0,3.6,0.6],kind:'boom'}}}; },
  {acc:[ACC.steel,ACC.dark,ACC.chrome,SM({color:0xffcf33,roughness:0.4})],dc:4,equip:1,sw:[],ltype:'none',core:1,hyd:{chain:[null,[0,1.1]],slew:1},hook:1,
   rams:[{a:[0,1.9,-0.6],fa:1,b:[0,-0.45,-2.6],fb:2,r:0.26,len:1.75,n:3}]});

/* ---- 履帶底盤（驅動輪、導輪、支重輪、托帶輪、履帶齒） ---- */
D('TTRACK','履帶底盤 6×8','vehicle',6,8,5,function(){ var p=[], sp=[];
  [-1,1].forEach(function(s){ var x=s*2.2, z;
    p.push([bx(0.9,0.7,5.9,x,0.95,0),0]); p.push([bx(1.5,0.16,6.2,x,1.76,0),1]); p.push([bx(1.5,0.16,6.2,x,0.08,0),1]);
    p.push([cylX(0.92,1.5,18,x,0.92,3.1),1]); p.push([cylX(0.92,1.5,18,x,0.92,-3.1),1]);
    for(z=-3.0;z<=3.0;z+=0.42) p.push([bx(1.52,0.08,0.13,x,1.87,z),1]);
    for(var a=0;a<10;a++){ var an=a/9*Math.PI; [3.1,-3.1].forEach(function(zc){ var g=new T.BoxGeometry(1.52,0.08,0.14); g.translate(0,0.96,0); g.rotateX(an+(zc>0?0:Math.PI)); g.translate(x,0.92,zc); p.push([g,1]); }); }
    for(z=-2.2;z<=2.2;z+=1.1) p.push([cylX(0.26,1.56,10,x,0.42,z),2]);
    [-1.2,1.2].forEach(function(zz){ p.push([cylX(0.18,1.56,8,x,1.52,zz),2]); });
    [[3.1,0],[-3.1,1]].forEach(function(e){ var w=[[cylX(0.72,1.62,14,x,0.92,e[0]),2]]; for(var k=0;k<(e[1]?6:4);k++){ var g=new T.BoxGeometry(1.64,0.14,e[1]?1.3:1.2); g.rotateX(k/(e[1]?6:4)*Math.PI); g.translate(x,0.92,e[0]); w.push([g,3]); } w.push([cylX(0.25,1.68,10,x,0.92,e[0]),3]);
      sp.push({parts:w,c:[x,0.92,e[0]],axis:'x',kind:'wheel',steer:false}); }); });
  p.push([bx(2.6,0.9,3.2,0,1.25,0),0]); p.push([bx(3.4,0.5,1.0,0,1.0,1.0),0]); p.push([bx(3.4,0.5,1.0,0,1.0,-1.0),0]); p.push([cyl(1.6,1.6,0.3,24,0,1.85,0),3]);
  return {parts:p,spins:sp}; },{acc:[ACC.rubber,ACC.steel,ACC.dark],dc:3,root:true,core:1,vmax:6,vacc:6,tank:1});

/* ---- 挖土機上部旋轉體：駕駛室、引擎室、配重、大臂／小臂／挖斗與三組油壓缸 ---- */
D('TEXHOUSE','挖土機上部（可駕駛・油壓）','vehicle',6,6,15,function(){ var p=[];
  p.push([cyl(2.0,2.0,0.3,24,0,0.15,0),2]); p.push([bx(5.8,0.9,5.7,0,0.75,-0.1),0]);
  p.push([bx(5.9,1.7,1.0,0,2.05,-2.45),0]); p.push([bx(5.92,0.18,1.02,0,1.45,-2.45),2]);
  p.push([bx(3.2,1.5,2.2,-1.3,1.95,-0.85),0]); for(var i=0;i<4;i++) p.push([bx(0.04,0.08,1.6,-2.92,1.55+i*0.25,-0.85),2]);
  p.push([cyl(0.1,0.1,1.1,8,-2.1,3.2,-0.5),4]); p.push([bx(1.7,1.2,2.2,-2.05,1.8,1.7),0]); p.push([bx(1.1,1.4,1.0,-0.6,1.9,2.25),0]);
  p.push([beam([-2.9,2.75,-1.9],[-2.9,2.75,0.2],0.06,0.06),4]); p.push([beam([-2.9,2.7,-1.9],[-2.9,2.2,-1.9],0.06,0.06),4]);
  /* 駕駛室 */
  p.push([bx(2.6,0.8,3.65,1.65,1.6,1.125),0]); p.push([bx(2.6,3.95,0.12,1.65,3.975,-0.64),0]); p.push([bx(2.7,0.22,3.75,1.65,5.85,1.125),0]);
  [0.42,2.88].forEach(function(x){ [-0.6,2.88].forEach(function(z){ p.push([bx(0.14,3.75,0.14,x,3.87,z),2]); }); });
  p.push([bx(2.35,3.6,0.06,1.65,3.85,2.9),1]); p.push([bx(0.06,3.6,3.35,2.9,3.85,1.12),1]); p.push([bx(0.06,3.6,3.35,0.4,3.85,1.12),1]);
  p.push([bx(1.3,0.35,1.2,1.65,2.42,0.2),3]); p.push([bx(1.0,0.4,1.0,1.65,2.05,0.2),2]); p.push([bx(1.3,1.9,0.25,1.65,3.5,-0.45),3]);
  [0.75,2.55].forEach(function(x){ p.push([bx(0.32,0.7,1.0,x,2.4,0.3),2]); p.push([cyl(0.04,0.04,0.4,6,x,2.95,0.6),2]); p.push([sph(0.08,x,3.18,0.6),2]); });
  p.push([beam([1.0,2.0,2.85],[1.55,4.6,2.95],0.05,0.05),2]);
  /* 大臂 → 小臂 → 挖斗 */
  var boom=[[beam([0,0,0],[0,2.6,3.0],0.6,0.75),0],[beam([0,2.6,3.0],[0,1.6,6.2],0.55,0.65),0],[cylX(0.42,0.62,12,0,2.6,3.0),0],[cylX(0.36,0.85,12,0,0,0),4],[cylX(0.3,0.75,10,0,1.6,6.2),4],[bx(0.7,0.4,0.5,0,1.15,2.05),2],[bx(0.66,0.35,0.5,0,3.1,2.5),2]];
  var stick=[[beam([0,0.75,-0.5],[0,-3.6,0.6],0.45,0.55),0],[cylX(0.26,0.6,10,0,-3.6,0.6),4],[bx(0.5,0.3,0.4,0,-0.2,0.45),2]];
  var bk=[extr([[0.25,0.2],[-0.35,-0.15],[-0.55,-0.8],[-0.25,-1.3],[0.4,-1.45],[1.0,-1.25],[0.85,-1.0],[0.2,-1.05],[-0.1,-0.75],[0.0,-0.25]],1.3,2)];
  for(var t=0;t<4;t++){ var c=new T.ConeGeometry(0.08,0.35,6); c.rotateX(Math.PI/2); c.rotateX(-0.35); c.translate(-0.45+t*0.3,-1.2,1.12); bk.push([c,4]); }
  return {parts:p,panel:{parts:boom,hinge:[-0.6,2.2,2.4],kind:'arm',sub:{parts:stick,hinge:[0,1.6,6.2],sub:{parts:bk,hinge:[0,-3.6,0.6]}}}}; },
  {acc:[ACC.glass,ACC.dark,ACC.fab,ACC.steel],dc:7,seat:1,seatPos:[1.65,1.3,0.2],engine:'land',equip:1,sw:[],ltype:'none',core:1,
   hyd:{chain:[[0.15,-0.45],[0.6,-0.4],[1.0,-0.2]]},
   rams:[{a:[-1.02,1.3,2.9],fa:0,b:[-0.42,1.22,2.09],fb:1,r:0.2,len:2.3,n:2},{a:[-0.18,1.3,2.9],fa:0,b:[0.42,1.22,2.09],fb:1,r:0.2,len:2.3,n:2},
         {a:[0,3.15,2.5],fa:1,b:[0,0.75,-0.45],fb:2,r:0.18,len:2.9,n:2},{a:[0,-0.2,0.6],fa:2,b:[0,0.3,0.25],fb:3,r:0.15,len:2.85,n:2}]});

/* ---- 轎車／廂型車車身（裝在汽車底盤 4×8 上） ---- */
function carCommon(p,front,back){
  [-1,1].forEach(function(s){ p.push([arch(0.74,0.1,0.55,s*1.72,-0.6,2.6),0]); p.push([arch(0.74,0.1,0.55,s*1.72,-0.6,-2.6),0]); p.push([bx(0.08,0.5,2.9,s*1.98,-0.25,0),0]);
    p.push([bx(0.3,0.25,0.12,s*2.12,1.55,front-2.2),0]); p.push([beam([s*1.95,1.5,front-2.2],[s*2.08,1.55,front-2.2],0.06,0.06),2]); });
  p.push([bx(3.98,0.55,0.32,0,-0.05,front-0.12),2]); p.push([bx(3.98,0.55,0.32,0,-0.05,back+0.12),2]);
  p.push([bx(0.9,0.28,0.04,0,0.0,front+0.05),3]); p.push([bx(0.9,0.28,0.04,0,0.0,back-0.05),3]);
}
D('SEDAN','轎車車身 4×8（可駕駛）','vehicle',4,8,10,function(){ var p=[];
  p.push(extr([[-3.98,0],[3.98,0],[3.98,0.75],[3.75,1.05],[1.9,1.3],[-2.6,1.35],[-3.9,1.25],[-3.98,1.0]],4,0));
  p.push(extr([[-2.5,1.3],[1.75,1.3],[0.55,3.5],[-1.95,3.5]],3.6,1)); p.push([bx(3.7,0.2,2.65,0,3.6,-0.7),0]);
  [-1,1].forEach(function(s){ var x=s*1.82; p.push([beam([x,1.3,1.75],[x,3.5,0.55],0.14,0.14),0]); p.push([beam([x,1.3,-2.5],[x,3.5,-1.95],0.14,0.14),0]); p.push([bx(0.14,2.2,0.18,x,2.4,-0.8),0]);
    [1.6,-0.8,-2.5].forEach(function(z){ p.push([bx(0.02,1.2,0.04,s*1.99,0.7,z),2]); }); [0.3,-1.6].forEach(function(z){ p.push([bx(0.04,0.08,0.32,s*2.0,1.05,z),3]); });
    p.push([bx(0.75,0.3,0.08,s*1.35,0.55,3.97),4]); p.push([bx(0.8,0.3,0.08,s*1.4,0.8,-3.97),5]);
    p.push([bx(1.2,0.3,1.0,s*0.8,0.45,-0.6),6]); p.push([bx(1.2,1.5,0.22,s*0.8,1.2,-1.15),6]); });
  p.push([bx(1.8,0.4,0.06,0,0.75,3.99),2]); p.push([bx(3.4,0.3,0.9,0,0.45,-2.15),6]); p.push([bx(3.4,1.3,0.22,0,1.1,-2.55),6]); p.push([bx(3.6,0.5,0.6,0,1.25,1.35),2]);
  var sw=new T.TorusGeometry(0.3,0.05,6,18); sw.rotateX(-Math.PI/3); sw.translate(0.8,1.5,0.85); p.push([sw,2]);
  carCommon(p,3.98,-3.98);
  return {parts:p}; },{acc:[ACC.glass,ACC.dark,ACC.chrome,ACC.glow,ACC.redglow,ACC.fab],dc:4,seat:1,seatPos:[0.8,-0.7,-0.6],engine:'land',core:1,sw:[4,5],ltype:'head'});
D('VAN','廂型車身 4×8（可駕駛）','vehicle',4,8,12,function(){ var p=[];
  p.push(extr([[-3.98,0],[3.98,0],[3.98,0.95],[3.5,1.35],[2.2,1.5],[1.05,4.35],[-3.98,4.35]],4,0));
  p.push([beam([0,1.6,2.17],[0,4.25,1.1],3.5,0.06),1]);
  [-1,1].forEach(function(s){ p.push([bx(0.04,1.4,1.5,s*2.0,2.9,0.5),1]); p.push([bx(0.04,1.0,2.6,s*2.0,3.4,-2.0),1]);
    p.push([bx(0.03,0.4,7.2,s*2.01,1.7,-0.3),4]); [1.3,-0.4].forEach(function(z){ p.push([bx(0.02,3.0,0.04,s*2.0,1.9,z),2]); }); p.push([bx(0.04,0.08,0.32,s*2.02,1.6,0.9),3]);
    p.push([bx(0.7,0.3,0.08,s*1.35,0.65,3.97),5]); p.push([bx(0.4,1.2,0.08,s*1.7,2.0,-3.99),6]); });
  p.push([bx(1.8,0.45,0.06,0,0.75,3.99),2]); p.push([bx(0.03,3.6,0.04,0,2.2,-4.0),2]); p.push([bx(3.98,0.42,0.03,0,1.7,-4.0),4]); p.push([bx(3.98,0.42,0.03,0,0.9,3.99),4]);
  p.push([bx(3.9,0.12,7.9,0,4.41,0),2]);
  carCommon(p,3.98,-3.98);
  return {parts:p}; },{acc:[ACC.glass,ACC.dark,ACC.chrome,ACC.redp,ACC.glow,ACC.redglow],dc:0,seat:1,seatPos:[0.8,-0.7,0.0],engine:'land',core:1,sw:[5,6],ltype:'head'});

/* ---- 油壓缸：依兩端鉸點即時對齊、多節伸縮 ---- */
var ramGeo=null, _ra=new V3(), _rb=new V3(), _rd=new V3(), _ry=new V3(0,1,0), _rq=new T.Quaternion();
function buildRams(g,rams,def){ if(!ramGeo){ ramGeo=new T.CylinderGeometry(1,1,1,12); }
  if(def&&def.hook){ var hk=new T.Group(), hb=new T.Mesh(new T.BoxGeometry(0.45,0.55,0.3),SM({color:0xffcf33,roughness:0.4})), hc=new T.Mesh(new T.TorusGeometry(0.18,0.05,6,12,Math.PI*1.4),ACC.steel); hc.rotation.y=Math.PI/2; hc.position.y=-0.45; hk.add(hb); hk.add(hc); g.add(hk);
    var cl=new T.Mesh(ramGeo,ACC.dark); g.add(cl); g.userData.hookM=hk; g.userData.cable=cl; }
  g.userData.rams=rams.map(function(R){ var stg=[]; for(var i=0;i<R.n;i++){ var rr=R.r*(1-i*0.42/R.n), m=new T.Mesh(ramGeo,i===0?ACC.hydBar:ACC.hydRod); m.scale.set(rr,R.len,rr); m.castShadow=true; g.add(m); stg.push(m); }
    var e1=new T.Mesh(ramGeo,ACC.hydBar), e2=new T.Mesh(ramGeo,ACC.hydRod); e1.scale.set(R.r*0.8,R.r*1.1,R.r*0.8); e2.scale.copy(e1.scale); e1.rotation.z=e2.rotation.z=Math.PI/2; g.add(e1); g.add(e2);
    return {R:R,stg:stg,e1:e1,e2:e2}; });
}
function updRams(g){ var u=g.userData; if(!u.rams) return; var fr=u.frames||[g], M=[new T.Matrix4()];
  for(var i=1;i<fr.length;i++){ fr[i].updateMatrix(); M[i]=M[i-1].clone().multiply(fr[i].matrix); }
  u.rams.forEach(function(o){ var R=o.R; _ra.fromArray(R.a).applyMatrix4(M[R.fa||0]); _rb.fromArray(R.b).applyMatrix4(M[R.fb===undefined?1:R.fb]||M[0]); _rd.subVectors(_rb,_ra); var Dd=_rd.length()||0.01; _rd.divideScalar(Dd);
    _rq.setFromUnitVectors(_ry,_rd); var step=R.n>1?(Dd-R.len)/(R.n-1):0;
    o.stg.forEach(function(m,i){ m.quaternion.copy(_rq); m.position.copy(_ra).addScaledVector(_rd,R.len/2+i*step); });
    o.e1.position.copy(_ra); o.e2.position.copy(_rb); });
  if(u.hookM&&M[2]){ _ra.set(0,-0.1,-9.55).applyMatrix4(M[2]); u.hookM.position.set(_ra.x,_ra.y-2.4,_ra.z); u.cable.position.set(_ra.x,_ra.y-1.1,_ra.z); u.cable.scale.set(0.03,2.2,0.03); }
}
/* 油壓姿勢：q=0 收起、q=1 作業 */
function hydPose(d,o,q,sl){ var h=d.hyd, u=o.userData; if(!h||!u.pivot) return;
  if(h.chain&&u.frames){ h.chain.forEach(function(rg,i){ var f=u.frames[i+1]; if(f&&rg) f.rotation.x=rg[0]+(rg[1]-rg[0])*q; }); if(h.slew&&u.frames[1]) u.frames[1].rotation.y=sl||0; u._s=sl||0; if(h.levelN&&u.frames[h.levelN]){ var sm_=0; for(var li=2;li<h.levelN;li++) sm_+=u.frames[li].rotation.x; u.frames[h.levelN].rotation.x=-sm_; } if(h.level===2&&u.frames[4]) u.frames[4].rotation.x=-(u.frames[2].rotation.x+u.frames[3].rotation.x); else if(h.level&&u.frames[3]) u.frames[3].rotation.x=-(u.frames[1].rotation.x+u.frames[2].rotation.x); }
  else if(h.rx){ u.pivot.rotation.x=h.rx[0]+(h.rx[1]-h.rx[0])*q; }
  else if(h.tma){ u.pivot.rotation.x=(1-q)*Math.PI/2; }
  else if(h.tip){ u.pivot.rotation.x=-q*0.85; }
  else if(h.boom){ u.pivot.rotation.x=h.dig?(-q*0.9+0.35):(-q*0.95+0.04); }
  else { u.pivot.rotation.x=(1-Math.min(1,q*2))*Math.PI/2; if(u.pm) u.pm.position.y=Math.max(0,q*2-1)*h.lift; }
  if(u.rams) updRams(o); u._q=q;
}

/* ================= 無限方塊世界 ================= */
var COS=[1,0,-1,0], SIN=[0,1,0,-1];
function dims(def,r){ return (r%2)?[def.d,def.w]:[def.w,def.d]; }
function key(x,y,z){ return x+','+y+','+z; }
/* 方塊種類（原創程式繪製的材質） */
var BLK=[null,
  {n:'草地',t:[0,1,2],hard:0.9,tool:'shovel',tier:0,drop:2,sc:0x5fb84a},
  {n:'泥土',t:[2,2,2],hard:0.75,tool:'shovel',tier:0,sc:0x8a6440},
  {n:'石頭',t:[3,3,3],hard:2.2,tool:'pick',tier:1,drop:8,sc:0x8c9196},
  {n:'沙子',t:[4,4,4],hard:0.75,tool:'shovel',tier:0,sc:0xe6d79c},
  {n:'原木',t:[6,5,6],hard:2.0,tool:'axe',tier:0,sc:0x7a5532},
  {n:'樹葉',t:[7,7,7],hard:0.3,tool:'',tier:0,cut:true,drop:0,sc:0x3f9b3a},
  {n:'木板',t:[8,8,8],hard:1.5,tool:'axe',tier:0,sc:0xc49a5c},
  {n:'碎石',t:[9,9,9],hard:2.5,tool:'pick',tier:1,sc:0x7c8084},
  {n:'煤礦',t:[10,10,10],hard:3,tool:'pick',tier:1,drop:'coal',sc:0x8c9196},
  {n:'鐵礦',t:[11,11,11],hard:3.5,tool:'pick',tier:2,sc:0x8c9196},
  {n:'金礦',t:[12,12,12],hard:3.5,tool:'pick',tier:3,sc:0x8c9196},
  {n:'基岩',t:[13,13,13],hard:-1,tool:'pick',tier:9,sc:0x444444},
  {n:'玻璃',t:[14,14,14],hard:0.4,tool:'',tier:0,cut:true,drop:0,sc:0xcfeaff},
  {n:'雪塊',t:[15,16,2],hard:0.6,tool:'shovel',tier:0,sc:0xf4f8fb},
  {n:'水晶礦',t:[17,17,17],hard:4,tool:'pick',tier:3,drop:'crystal',sc:0x8c9196},
  {n:'石磚',t:[18,18,18],hard:2.5,tool:'pick',tier:1,sc:0x9a9ea3},
  {n:'紅磚',t:[19,19,19],hard:2.5,tool:'pick',tier:1,sc:0xb4523a},
  {n:'工作台',t:[20,21,8],hard:1.8,tool:'axe',tier:0,sc:0xa87a48},
  {n:'熔爐',t:[25,22,25],hard:3,tool:'pick',tier:1,sc:0x6f7377},
  {n:'羊毛',t:[24,24,24],hard:0.7,tool:'',tier:0,sc:0xf2f2ee},
  {n:'苔石',t:[26,26,26],hard:2.5,tool:'pick',tier:1,sc:0x6f8a62},
  {n:'冰塊',t:[27,27,27],hard:0.6,tool:'pick',tier:0,cut:true,drop:0,sc:0xa9d8f5},
  {n:'南瓜',t:[28,29,28],hard:1.0,tool:'axe',tier:0,sc:0xe8892a},
  {n:'箱子',t:[31,30,31],hard:1.5,tool:'axe',tier:0,sc:0xa8743a},
  {n:'南瓜燈',t:[28,32,28],hard:1.0,tool:'axe',tier:0,sc:0xe8892a,light:1},
  {n:'鐵塊',t:[33,33,33],hard:4,tool:'pick',tier:2,sc:0xdfe3e8},
  {n:'金塊',t:[34,34,34],hard:4,tool:'pick',tier:3,sc:0xf5c732},
  {n:'水晶塊',t:[35,35,35],hard:4,tool:'pick',tier:3,sc:0x9b5fe0,light:0.6},
  {n:'書架',t:[8,36,8],hard:1.5,tool:'axe',tier:0,sc:0xc49a5c},
  {n:'紅羊毛',t:[37,37,37],hard:0.7,tool:'',tier:0,sc:0xd63a2f},
  {n:'黃羊毛',t:[38,38,38],hard:0.7,tool:'',tier:0,sc:0xf2c41d},
  {n:'藍羊毛',t:[39,39,39],hard:0.7,tool:'',tier:0,sc:0x2f6fe4},
  {n:'綠羊毛',t:[40,40,40],hard:0.7,tool:'',tier:0,sc:0x3fa64a},
  {n:'黑羊毛',t:[41,41,41],hard:0.7,tool:'',tier:0,sc:0x2a2a2e},
  {n:'平滑石',t:[42,42,42],hard:2.2,tool:'pick',tier:1,sc:0xa9adb2},
  {n:'砂岩',t:[43,43,43],hard:1.2,tool:'pick',tier:1,sc:0xe0cf92},
  {n:'耕地',t:[44,2,2],hard:0.6,tool:'shovel',tier:0,drop:2,sc:0x5a3a20},
  {n:'新鋪柏油',t:[45,45,45],hard:1.2,tool:'shovel',tier:0,sc:0x26262a},
  {n:'柏油路面',t:[46,46,46],hard:2.0,tool:'pick',tier:0,sc:0x3c3e42},
  {n:'壓實路基',t:[47,47,47],hard:1.6,tool:'shovel',tier:0,sc:0x8a7e6a},
  {n:'柏油路（標線）',t:[48,46,46],hard:2.0,tool:'pick',tier:0,drop:39,sc:0x3c3e42},
  {n:'濕混凝土',t:[49,49,49],hard:0.8,tool:'shovel',tier:0,sc:0x8e8e8a},
  {n:'混凝土',t:[50,50,50],hard:3.5,tool:'pick',tier:1,sc:0xb4b4ae},
  {n:'帷幕玻璃',t:[51,51,51],hard:1.0,tool:'pick',tier:0,drop:0,sc:0x5d86a8},
  {n:'住宅窗戶',t:[52,52,52],hard:1.0,tool:'pick',tier:0,drop:0,sc:0x6f8aa0},
  {n:'深色玻璃',t:[56,56,56],hard:1.0,tool:'pick',tier:0,drop:0,sc:0x3e5468},
  {n:'斑馬線',t:[53,53,53],hard:2.0,tool:'pick',tier:0,drop:39,sc:0x8a8c90},
  {n:'人行道磚',t:[54,54,54],hard:2.0,tool:'pick',tier:0,sc:0xb9b2a6},
  {n:'路燈燈頭',t:[57,55,55],hard:0.8,tool:'pick',tier:0,sc:0xfff2c0},
  {n:'銅礦',t:[58,58,58],hard:3,tool:'pick',tier:1,drop:'copper',sc:0x8c9196},
  {n:'鑽石礦',t:[59,59,59],hard:5,tool:'pick',tier:3,drop:'diamond',sc:0x8c9196},
  {n:'綠寶石礦',t:[60,60,60],hard:5,tool:'pick',tier:3,drop:'emerald',sc:0x8c9196},
{n:'紅寶石礦',t:[61,61,61],hard:5,tool:'pick',tier:3,drop:'ruby',sc:0x8c9196},
{n:'藍寶石礦',t:[62,62,62],hard:5,tool:'pick',tier:3,drop:'sapphire',sc:0x8c9196},
{n:'紫水晶礦',t:[63,63,63],hard:3.5,tool:'pick',tier:2,drop:'amethyst',sc:0x8c9196},
{n:'銀礦',t:[64,64,64],hard:3.5,tool:'pick',tier:2,drop:'silver',sc:0x8c9196},
{n:'石英礦',t:[65,65,65],hard:3,tool:'pick',tier:1,drop:'quartz',sc:0x8c9196},
{n:'青金石礦',t:[66,66,66],hard:3.5,tool:'pick',tier:2,drop:'lapis',sc:0x8c9196},
{n:'泥巴',t:[67,67,67],hard:0.6,tool:'shovel',tier:0,sc:0x5a4632},
{n:'流沙',t:[68,68,68],hard:0.5,tool:'shovel',tier:0,drop:4,sc:0xcdb67a},
{n:'沼澤草地',t:[69,70,67],hard:0.8,tool:'shovel',tier:0,drop:59,sc:0x5f7a3a},
{n:'沼澤樹葉',t:[71,71,71],hard:0.3,tool:'',tier:0,cut:true,drop:0,sc:0x4a6b2a},
{n:'紅珊瑚',t:[72,72,72],hard:0.8,tool:'pick',tier:0,sc:0xe8453c},
{n:'粉紅珊瑚',t:[73,73,73],hard:0.8,tool:'pick',tier:0,sc:0xff7fb2},
{n:'黃珊瑚',t:[74,74,74],hard:0.8,tool:'pick',tier:0,sc:0xf6c02f},
{n:'紫珊瑚',t:[75,75,75],hard:0.8,tool:'pick',tier:0,sc:0x8f4fe0},
{n:'海燈石',t:[76,76,76],hard:1.0,tool:'pick',tier:0,sc:0xbfe9e4,light:0.9},
{n:'紫水晶塊',t:[77,77,77],hard:3,tool:'pick',tier:1,sc:0x9b5fe0,light:0.4},
{n:'紅寶石塊',t:[78,78,78],hard:4,tool:'pick',tier:2,sc:0xd0233f},
{n:'藍寶石塊',t:[79,79,79],hard:4,tool:'pick',tier:2,sc:0x2550c8},
{n:'石英塊',t:[80,80,80],hard:2.5,tool:'pick',tier:1,sc:0xf2efe8},
{n:'青金石塊',t:[81,81,81],hard:3,tool:'pick',tier:1,sc:0x1f4fb8},
{n:'水',t:[82,82,82],hard:-1,tool:'',tier:0,cut:true,drop:0,sc:0x3d8fd8,water:1},
{n:'深板岩',t:[83,83,83],hard:3.2,tool:'pick',tier:1,sc:0x4a4d55},
{n:'岩漿石',t:[84,84,84],hard:2.5,tool:'pick',tier:1,sc:0xd0461a,light:0.8}
];
var BEDROCK=12;
BLK.forEach(function(b,i){ if(b&&i!==BEDROCK) D('V_'+i,b.n,'block',2,2,6,null,{voxel:i}); });
/* ---- 材質圖集 ---- */
var ATL=(function(){
  var TS=32, cols=8, rows=16, c=document.createElement('canvas'); c.width=TS*cols; c.height=TS*rows; var x=c.getContext('2d');
  function tile(i,fn){ var ox=(i%cols)*TS, oy=Math.floor(i/cols)*TS, r=rng(i*131+7); x.save(); x.beginPath(); x.rect(ox,oy,TS,TS); x.clip(); x.translate(ox,oy); fn(r); x.restore(); }
  function noise(r,base,amp,n,sz){ x.fillStyle=base; x.fillRect(0,0,TS,TS); for(var i=0;i<n;i++){ var v=(r()-0.5)*amp; x.fillStyle='rgba('+(v>0?'255,255,255,':'0,0,0,')+Math.abs(v)+')'; x.fillRect(Math.floor(r()*TS),Math.floor(r()*TS),sz||2,sz||2); } }
  function seam(){ x.fillStyle='rgba(0,0,0,0.22)'; x.fillRect(0,TS-2,TS,2); x.fillRect(TS-2,0,2,TS); x.fillStyle='rgba(255,255,255,0.18)'; x.fillRect(0,0,TS,2); x.fillRect(0,0,2,TS); }
  function spots(r,col,n){ for(var i=0;i<n;i++){ var px=3+r()*24, py=3+r()*24; x.fillStyle=col; x.fillRect(px,py,4,3); x.fillRect(px+1,py-1,2,5); } }
  tile(0,function(r){ noise(r,'#5fb84a',0.25,160,2); seam(); });
  tile(1,function(r){ noise(r,'#8a6440',0.25,140,2); x.fillStyle='#5fb84a'; x.fillRect(0,0,TS,8); for(var i=0;i<TS;i+=3){ x.fillRect(i,8,2,2+Math.floor(r()*5)); } seam(); });
  tile(2,function(r){ noise(r,'#8a6440',0.3,180,2); seam(); });
  tile(3,function(r){ noise(r,'#8c9196',0.22,170,2); x.strokeStyle='rgba(0,0,0,0.18)'; x.lineWidth=1; for(var i=0;i<3;i++){ x.beginPath(); var px=r()*TS, py=r()*TS; x.moveTo(px,py); x.lineTo(px+(r()-.5)*14,py+(r()-.5)*14); x.stroke(); } seam(); });
  tile(4,function(r){ noise(r,'#e6d79c',0.2,220,1); seam(); });
  tile(5,function(r){ x.fillStyle='#7a5532'; x.fillRect(0,0,TS,TS); for(var i=0;i<TS;i+=4){ x.fillStyle='rgba(0,0,0,'+(0.1+r()*0.15)+')'; x.fillRect(i,0,2,TS); } seam(); });
  tile(6,function(r){ x.fillStyle='#b98a52'; x.fillRect(0,0,TS,TS); x.strokeStyle='rgba(90,60,30,0.6)'; for(var k=4;k<16;k+=4){ x.beginPath(); x.arc(16,16,k,0,7); x.stroke(); } x.strokeStyle='#7a5532'; x.lineWidth=3; x.strokeRect(1.5,1.5,TS-3,TS-3); });
  tile(7,function(r){ x.clearRect(0,0,TS,TS); for(var i=0;i<90;i++){ x.fillStyle=['#3f9b3a','#2f7f2e','#57b44a'][Math.floor(r()*3)]; x.fillRect(Math.floor(r()*15)*2,Math.floor(r()*15)*2,4,4); } });
  tile(8,function(r){ x.fillStyle='#c49a5c'; x.fillRect(0,0,TS,TS); for(var k=0;k<4;k++){ x.fillStyle='rgba(0,0,0,0.18)'; x.fillRect(0,k*8+7,TS,1); x.fillStyle='rgba(0,0,0,0.08)'; x.fillRect(Math.floor(r()*28),k*8+2,6,1); } seam(); });
  tile(9,function(r){ x.fillStyle='#5f6367'; x.fillRect(0,0,TS,TS); for(var i=0;i<14;i++){ x.fillStyle=['#8a8f94','#9a9fa4','#7c8084'][Math.floor(r()*3)]; var px=r()*28, py=r()*28; x.beginPath(); x.ellipse(px,py,3+r()*3,2+r()*3,0,0,7); x.fill(); } seam(); });
  tile(10,function(r){ noise(r,'#8c9196',0.2,150,2); spots(r,'#222',5); seam(); });
  tile(11,function(r){ noise(r,'#8c9196',0.2,150,2); spots(r,'#d9a27a',5); seam(); });
  tile(12,function(r){ noise(r,'#8c9196',0.2,150,2); spots(r,'#ffd23a',5); seam(); });
  tile(13,function(r){ noise(r,'#3a3a3a',0.5,260,3); seam(); });
  tile(14,function(r){ x.clearRect(0,0,TS,TS); x.fillStyle='rgba(220,240,255,0.95)'; x.fillRect(0,0,TS,2); x.fillRect(0,TS-2,TS,2); x.fillRect(0,0,2,TS); x.fillRect(TS-2,0,2,TS); x.fillRect(6,6,2,8); x.fillRect(8,6,4,2); });
  tile(15,function(r){ noise(r,'#f4f8fb',0.12,120,2); seam(); });
  tile(16,function(r){ noise(r,'#8a6440',0.25,140,2); x.fillStyle='#f4f8fb'; x.fillRect(0,0,TS,9); for(var i=0;i<TS;i+=3) x.fillRect(i,9,2,1+Math.floor(r()*4)); seam(); });
  tile(17,function(r){ noise(r,'#8c9196',0.2,150,2); for(var i=0;i<4;i++){ var px=4+r()*22, py=4+r()*22; x.fillStyle='#c98cff'; x.beginPath(); x.moveTo(px,py-4); x.lineTo(px+3,py); x.lineTo(px,py+4); x.lineTo(px-3,py); x.fill(); } seam(); });
  tile(18,function(r){ x.fillStyle='#6f7377'; x.fillRect(0,0,TS,TS); [[0,0,15,15],[16,0,16,15],[0,16,8,16],[9,16,15,16],[25,16,7,16]].forEach(function(b){ x.fillStyle='hsl(210,4%,'+(56+r()*8)+'%)'; x.fillRect(b[0]+1,b[1]+1,b[2]-1,b[3]-1); }); seam(); });
  tile(19,function(r){ x.fillStyle='#d8d0c8'; x.fillRect(0,0,TS,TS); for(var row=0;row<4;row++) for(var col=-1;col<3;col++){ x.fillStyle='hsl(12,'+(48+r()*10)+'%,'+(40+r()*8)+'%)'; x.fillRect(col*16+(row%2)*8+1,row*8+1,14,6); } seam(); });
  tile(20,function(r){ x.fillStyle='#c49a5c'; x.fillRect(0,0,TS,TS); x.fillStyle='#8a6440'; x.fillRect(0,0,TS,3); x.fillRect(0,TS-3,TS,3); x.fillRect(0,0,3,TS); x.fillRect(TS-3,0,3,TS); x.fillRect(15,3,2,26); x.fillRect(3,15,26,2); });
  tile(21,function(r){ x.fillStyle='#a87a48'; x.fillRect(0,0,TS,TS); x.fillStyle='#8a6440'; x.fillRect(0,0,TS,5); x.fillStyle='#666'; x.fillRect(6,10,3,14); x.fillRect(4,9,7,3); x.fillStyle='#7a5532'; x.fillRect(20,12,3,13); x.fillStyle='#999'; x.fillRect(17,9,9,4); seam(); });
  tile(22,function(r){ noise(r,'#6f7377',0.2,120,2); x.fillStyle='#2a2a2a'; x.fillRect(8,14,16,12); x.fillStyle='#ff9a2a'; x.fillRect(10,20,12,5); x.fillStyle='#ffd25a'; x.fillRect(13,22,6,3); x.fillStyle='#555'; x.fillRect(6,4,20,4); seam(); });
  tile(23,function(r){ noise(r,'#6f7377',0.2,120,2); seam(); });
  tile(24,function(r){ noise(r,'#f2f2ee',0.12,160,3); seam(); });
  tile(25,function(r){ noise(r,'#5f6367',0.2,120,2); x.fillStyle='#3a3a3a'; x.fillRect(10,10,12,12); seam(); });
  tile(26,function(r){ noise(r,'#7c8084',0.2,150,2); for(var i=0;i<26;i++){ x.fillStyle=['#5a8a4a','#4a7a3a'][i%2]; x.fillRect(Math.floor(r()*28),Math.floor(r()*28),4,3); } seam(); });
  tile(27,function(r){ x.fillStyle='rgba(170,215,245,0.85)'; x.fillRect(0,0,TS,TS); x.strokeStyle='rgba(255,255,255,0.7)'; x.beginPath(); x.moveTo(4,26); x.lineTo(14,12); x.moveTo(18,28); x.lineTo(28,16); x.stroke(); seam(); });
  tile(28,function(r){ x.fillStyle='#e8892a'; x.fillRect(0,0,TS,TS); x.fillStyle='#5a8a3a'; x.fillRect(13,12,6,8); x.strokeStyle='rgba(0,0,0,0.2)'; x.strokeRect(4,4,24,24); seam(); });
  tile(29,function(r){ x.fillStyle='#e8892a'; x.fillRect(0,0,TS,TS); for(var i=4;i<TS;i+=7){ x.fillStyle='rgba(0,0,0,0.14)'; x.fillRect(i,0,2,TS); } x.fillStyle='#3a2410'; x.beginPath(); x.moveTo(7,11); x.lineTo(13,11); x.lineTo(10,16); x.fill(); x.beginPath(); x.moveTo(19,11); x.lineTo(25,11); x.lineTo(22,16); x.fill(); x.fillRect(8,21,16,3); seam(); });
  tile(30,function(r){ x.fillStyle='#a8743a'; x.fillRect(0,0,TS,TS); for(var k=0;k<4;k++){ x.fillStyle='rgba(0,0,0,0.12)'; x.fillRect(0,k*8+7,TS,1); } x.fillStyle='#5c3a1e'; x.fillRect(0,12,TS,3); x.fillStyle='#d9d9d9'; x.fillRect(13,10,6,8); x.fillStyle='#555'; x.fillRect(15,13,2,3); seam(); });
  tile(31,function(r){ x.fillStyle='#b98a52'; x.fillRect(0,0,TS,TS); x.strokeStyle='#5c3a1e'; x.lineWidth=3; x.strokeRect(2.5,2.5,TS-5,TS-5); x.fillStyle='rgba(0,0,0,0.12)'; x.fillRect(4,15,24,2); });
  tile(32,function(r){ x.fillStyle='#e8892a'; x.fillRect(0,0,TS,TS); for(var i=4;i<TS;i+=7){ x.fillStyle='rgba(0,0,0,0.12)'; x.fillRect(i,0,2,TS); } x.fillStyle='#ffe27a'; x.beginPath(); x.moveTo(7,11); x.lineTo(13,11); x.lineTo(10,16); x.fill(); x.beginPath(); x.moveTo(19,11); x.lineTo(25,11); x.lineTo(22,16); x.fill(); x.fillRect(8,21,16,3); x.fillStyle='#fff6c0'; x.fillRect(11,22,10,1); seam(); });
  tile(33,function(r){ noise(r,'#dfe3e8',0.12,80,2); x.strokeStyle='rgba(0,0,0,0.25)'; x.strokeRect(3.5,3.5,25,25); x.fillStyle='rgba(255,255,255,0.5)'; x.fillRect(5,5,8,2); seam(); });
  tile(34,function(r){ noise(r,'#f5c732',0.12,80,2); x.strokeStyle='rgba(120,80,0,0.4)'; x.strokeRect(3.5,3.5,25,25); x.fillStyle='rgba(255,255,255,0.6)'; x.fillRect(5,5,8,2); seam(); });
  tile(35,function(r){ x.fillStyle='#9b5fe0'; x.fillRect(0,0,TS,TS); for(var i=0;i<6;i++){ x.fillStyle='rgba(255,255,255,'+(0.2+r()*0.3)+')'; var px=r()*28, py=r()*28; x.beginPath(); x.moveTo(px,py); x.lineTo(px+4,py+6); x.lineTo(px,py+12); x.lineTo(px-4,py+6); x.fill(); } seam(); });
  tile(36,function(r){ x.fillStyle='#c49a5c'; x.fillRect(0,0,TS,TS); x.fillStyle='#7a5532'; x.fillRect(0,0,TS,3); x.fillRect(0,15,TS,2); x.fillRect(0,29,TS,3); [3,17].forEach(function(y0){ var px=2; while(px<29){ var w=2+Math.floor(r()*3); x.fillStyle=['#c0392b','#2e6fd8','#2e9b57','#e0b020','#7a3aa0'][Math.floor(r()*5)]; x.fillRect(px,y0+1+Math.floor(r()*3),w,11-Math.floor(r()*3)); px+=w+1; } }); });
  [['#d63a2f',37],['#f2c41d',38],['#2f6fe4',39],['#3fa64a',40],['#2a2a2e',41]].forEach(function(a){ tile(a[1],function(r){ noise(r,a[0],0.14,160,3); seam(); }); });
  tile(42,function(r){ noise(r,'#a9adb2',0.1,90,2); x.fillStyle='rgba(0,0,0,0.15)'; x.fillRect(0,15,TS,2); seam(); });
  tile(43,function(r){ x.fillStyle='#e0cf92'; x.fillRect(0,0,TS,TS); x.fillStyle='rgba(150,120,60,0.35)'; x.fillRect(0,9,TS,2); x.fillRect(0,21,TS,2); noise(r,'rgba(0,0,0,0)',0.12,120,1); seam(); });
  tile(44,function(r){ x.fillStyle='#5a3a20'; x.fillRect(0,0,TS,TS); for(var k=0;k<4;k++){ x.fillStyle='#3e2814'; x.fillRect(0,k*8+5,TS,2); x.fillStyle='rgba(255,255,255,0.08)'; x.fillRect(0,k*8+1,TS,2); } noise(r,'rgba(0,0,0,0)',0.15,60,1); seam(); });
  tile(45,function(r){ x.fillStyle='#1f1f22'; x.fillRect(0,0,TS,TS); for(var i=0;i<120;i++){ x.fillStyle=['#38383c','#2c2c30','#4a4a4e','#151517'][Math.floor(r()*4)]; x.fillRect(Math.floor(r()*TS),Math.floor(r()*TS),1+Math.floor(r()*2),1+Math.floor(r()*2)); } x.fillStyle='rgba(255,255,255,0.06)'; x.fillRect(4,6,10,3); x.fillRect(18,20,9,2); });
  tile(46,function(r){ x.fillStyle='#3c3e42'; x.fillRect(0,0,TS,TS); for(var i=0;i<110;i++){ x.fillStyle=['#4a4c50','#34363a','#56585c'][Math.floor(r()*3)]; x.fillRect(Math.floor(r()*TS),Math.floor(r()*TS),1,1); } });
  tile(47,function(r){ noise(r,'#8a7e6a',0.25,200,2); for(var i=0;i<10;i++){ x.fillStyle='rgba(60,50,40,0.35)'; x.fillRect(Math.floor(r()*28),Math.floor(r()*28),3,2); } });
  tile(48,function(r){ x.fillStyle='#3c3e42'; x.fillRect(0,0,TS,TS); for(var i=0;i<100;i++){ x.fillStyle=['#4a4c50','#34363a'][Math.floor(r()*2)]; x.fillRect(Math.floor(r()*TS),Math.floor(r()*TS),1,1); } x.fillStyle='#f2c418'; x.fillRect(11,11,10,10); });
  tile(49,function(r){ x.fillStyle='#86868a'; x.fillRect(0,0,TS,TS); for(var i=0;i<60;i++){ x.fillStyle=['#7a7a7e','#96969a','#6e6e72'][Math.floor(r()*3)]; x.fillRect(Math.floor(r()*TS),Math.floor(r()*TS),2,1); } x.fillStyle='rgba(255,255,255,0.18)'; x.fillRect(3,4,12,2); x.fillRect(16,18,10,2); });
  tile(50,function(r){ noise(r,'#b4b4ae',0.08,140,1); x.strokeStyle='rgba(0,0,0,0.12)'; x.strokeRect(0.5,0.5,TS-1,TS-1); });
  tile(51,function(r){ var g=x.createLinearGradient(0,0,TS,TS); g.addColorStop(0,'#7fa6c6'); g.addColorStop(1,'#46698a'); x.fillStyle=g; x.fillRect(0,0,TS,TS); x.fillStyle='rgba(255,255,255,0.22)'; x.beginPath(); x.moveTo(4,TS); x.lineTo(TS,4); x.lineTo(TS,12); x.lineTo(12,TS); x.fill(); x.fillStyle='#2e3d4c'; x.fillRect(0,0,TS,2); x.fillRect(0,15,TS,2); x.fillRect(0,0,2,TS); x.fillRect(15,0,2,TS); x.fillRect(TS-1,0,1,TS); x.fillRect(0,TS-1,TS,1); });
  tile(56,function(r){ x.fillStyle='#34485b'; x.fillRect(0,0,TS,TS); x.fillStyle='rgba(255,255,255,0.12)'; x.beginPath(); x.moveTo(0,20); x.lineTo(20,0); x.lineTo(26,0); x.lineTo(0,26); x.fill(); x.fillStyle='#1e2a36'; x.fillRect(0,0,TS,2); x.fillRect(0,15,TS,2); x.fillRect(0,0,2,TS); x.fillRect(15,0,2,TS); x.fillRect(TS-1,0,1,TS); x.fillRect(0,TS-1,TS,1); });
  tile(52,function(r){ x.fillStyle='#d9d2c4'; x.fillRect(0,0,TS,TS); x.fillStyle='#6f8aa0'; x.fillRect(5,4,22,22); x.fillStyle='rgba(255,255,255,0.3)'; x.fillRect(7,6,7,8); x.fillStyle='#e8e2d6'; x.fillRect(15,4,2,22); x.fillRect(5,14,22,2); x.fillStyle='#8a8478'; x.fillRect(3,26,26,3); });
  tile(53,function(r){ x.fillStyle='#3c3e42'; x.fillRect(0,0,TS,TS); for(var i=0;i<80;i++){ x.fillStyle=['#4a4c50','#34363a'][Math.floor(r()*2)]; x.fillRect(Math.floor(r()*TS),Math.floor(r()*TS),1,1); } x.fillStyle='#f4f4f0'; x.fillRect(4,0,24,TS); for(var j=0;j<30;j++){ x.fillStyle='rgba(120,120,120,0.35)'; x.fillRect(4+Math.floor(r()*24),Math.floor(r()*TS),1,1); } });
  tile(54,function(r){ x.fillStyle='#b9b2a6'; x.fillRect(0,0,TS,TS); x.fillStyle='rgba(0,0,0,0.16)'; for(var k=0;k<4;k++){ x.fillRect(0,k*8,TS,1); var off=(k%2)*8; for(var m=0;m<3;m++) x.fillRect(off+m*16,k*8,1,8); } noise(r,'rgba(0,0,0,0)',0.1,80,1); });
  tile(55,function(r){ x.fillStyle='#fff6d0'; x.fillRect(0,0,TS,TS); x.fillStyle='#ffe28a'; x.fillRect(6,6,20,20); x.fillStyle='#ffffff'; x.fillRect(11,11,10,10); });
  tile(57,function(r){ x.fillStyle='#4a4f55'; x.fillRect(0,0,TS,TS); x.fillStyle='#5a6067'; x.fillRect(4,4,24,24); x.fillStyle='#3a3e44'; x.fillRect(12,12,8,8); });
  tile(58,function(r){ noise(r,'#8c9196',0.2,150,2); spots(r,'#d9772e',6); spots(r,'#3fb59a',2); seam(); });
  tile(59,function(r){ noise(r,'#7c8186',0.2,150,2); spots(r,'#7ff0ff',5); spots(r,'#ffffff',2); seam(); });
  tile(60,function(r){ noise(r,'#8c9196',0.2,150,2); spots(r,'#1fd16a',5); spots(r,'#9dffc4',1); seam(); });
  [[61,'#e0304a','#ff9aa8'],[62,'#2f5fe0','#9ec2ff'],[63,'#9b5fe0','#e2c8ff'],[64,'#d8dde4','#ffffff'],[65,'#f2efe6','#ffffff'],[66,'#1f4fb8','#f2c41d']].forEach(function(a){ tile(a[0],function(r){ noise(r,'#8c9196',0.2,150,2); spots(r,a[1],5); spots(r,a[2],2); seam(); }); });
  tile(67,function(r){ noise(r,'#5a4632',0.3,200,2); for(var i=0;i<6;i++){ x.fillStyle='rgba(30,20,10,0.35)'; x.beginPath(); x.ellipse(r()*TS,r()*TS,3+r()*3,1.5+r()*1.5,0,0,7); x.fill(); } seam(); });
  tile(68,function(r){ noise(r,'#cdb67a',0.18,200,1); x.strokeStyle='rgba(120,90,40,0.35)'; x.lineWidth=1.5; for(var k=0;k<3;k++){ x.beginPath(); x.arc(16,16,4+k*5,0.3,5.6); x.stroke(); } });
  tile(69,function(r){ noise(r,'#5f7a3a',0.28,160,2); for(var i=0;i<8;i++){ x.fillStyle='rgba(40,60,20,0.4)'; x.fillRect(Math.floor(r()*28),Math.floor(r()*28),4,3); } seam(); });
  tile(70,function(r){ noise(r,'#5a4632',0.25,140,2); x.fillStyle='#5f7a3a'; x.fillRect(0,0,TS,7); for(var i=0;i<TS;i+=3){ x.fillRect(i,7,2,2+Math.floor(r()*6)); } seam(); });
  tile(71,function(r){ x.clearRect(0,0,TS,TS); for(var i=0;i<95;i++){ x.fillStyle=['#4a6b2a','#3a5a22','#5f7f34'][Math.floor(r()*3)]; x.fillRect(Math.floor(r()*15)*2,Math.floor(r()*15)*2,4,4); } for(var j=0;j<5;j++){ x.fillStyle='#4a6b2a'; x.fillRect(Math.floor(r()*30),16,2,16); } });
  [[72,'#e8453c','#ff8a7a'],[73,'#ff7fb2','#ffc2dc'],[74,'#f6c02f','#fff09a'],[75,'#8f4fe0','#d0a8ff']].forEach(function(a){ tile(a[0],function(r){ x.fillStyle=a[1]; x.fillRect(0,0,TS,TS); for(var i=0;i<26;i++){ x.fillStyle=i%2?a[2]:'rgba(0,0,0,0.18)'; x.beginPath(); x.arc(r()*TS,r()*TS,1.5+r()*2.5,0,7); x.fill(); } seam(); }); });
  tile(76,function(r){ x.fillStyle='#bfe9e4'; x.fillRect(0,0,TS,TS); x.fillStyle='#e9fffb'; x.fillRect(6,6,20,20); x.fillStyle='#8fd2ca'; x.fillRect(0,15,TS,2); x.fillRect(15,0,2,TS); seam(); });
  [[77,'#9b5fe0'],[78,'#d0233f'],[79,'#2550c8'],[80,'#f2efe8'],[81,'#1f4fb8']].forEach(function(a){ tile(a[0],function(r){ noise(r,a[1],0.14,110,2); x.strokeStyle='rgba(255,255,255,0.45)'; x.strokeRect(3.5,3.5,25,25); x.fillStyle='rgba(255,255,255,0.35)'; x.fillRect(6,6,7,2); seam(); }); });
  tile(82,function(r){ x.fillStyle='rgba(61,143,216,0.3)'; x.fillRect(0,0,TS,TS); });
  tile(83,function(r){ noise(r,'#4a4d55',0.22,170,2); for(var k=0;k<4;k++){ x.fillStyle='rgba(0,0,0,0.25)'; x.fillRect(0,k*8+3,TS,1); } seam(); });
  tile(84,function(r){ x.fillStyle='#2a1a14'; x.fillRect(0,0,TS,TS); x.strokeStyle='#ff6a1a'; x.lineWidth=2; for(var i=0;i<6;i++){ x.beginPath(); var px=r()*TS, py=r()*TS; x.moveTo(px,py); x.lineTo(px+(r()-.5)*16,py+(r()-.5)*16); x.lineTo(px+(r()-.5)*16,py+(r()-.5)*16); x.stroke(); } });
  var gc=document.createElement('canvas'); gc.width=TS*cols; gc.height=TS*rows; var gx=gc.getContext('2d'); gx.fillStyle='#000'; gx.fillRect(0,0,gc.width,gc.height);
  function glow(i,rects){ var ox=(i%cols)*TS, oy=Math.floor(i/cols)*TS; rects.forEach(function(q){ gx.fillStyle=q[4]; gx.fillRect(ox+q[0],oy+q[1],q[2],q[3]); }); }
  glow(51,[[2,2,13,13,'#ffd98a'],[17,17,14,14,'#ffe7b0']]); glow(56,[[17,2,14,13,'#c9dcff']]); glow(52,[[5,4,10,10,'#ffc86a'],[17,4,10,10,'#ffc86a'],[5,16,10,10,'#ffb24a'],[17,16,10,10,'#ffb24a']]);
  glow(55,[[0,0,TS,TS,'#fff0b8']]); glow(84,[[0,0,TS,TS,'#7a2a08']]); glow(76,[[0,0,TS,TS,'#cffff8']]); glow(77,[[4,4,24,24,'#7a4ac0']]); glow(63,[[6,6,20,20,'#3a1a5a']]); glow(59,[[8,8,16,16,'#1a4a50']]); glow(32,[[6,8,20,16,'#ffb040']]); glow(35,[[4,4,24,24,'#8a5ad8']]);
  var gtex=new T.CanvasTexture(gc); gtex.magFilter=T.NearestFilter; gtex.minFilter=T.NearestFilter; gtex.generateMipmaps=false;
  var tex=new T.CanvasTexture(c); tex.magFilter=T.NearestFilter; tex.minFilter=T.NearestFilter; tex.generateMipmaps=false;
  return {tex:tex,gtex:gtex,canvas:c,TS:TS,cols:cols,rows:rows,uv:function(i){ var e=0.5/(TS*cols), ey=0.5/(TS*rows), u0=(i%cols)/cols+e, u1=((i%cols)+1)/cols-e, v1=1-Math.floor(i/cols)/rows-ey, v0=1-(Math.floor(i/cols)+1)/rows+ey; return [u0,v0,u1,v1]; }};
})();
var chunkMat=new T.MeshStandardMaterial({map:ATL.tex,vertexColors:true,roughness:0.78,emissive:0xffffff,emissiveMap:ATL.gtex,emissiveIntensity:0});
var chunkCutMat=new T.MeshStandardMaterial({map:ATL.tex,vertexColors:true,roughness:0.6,emissive:0xffffff,emissiveMap:ATL.gtex,emissiveIntensity:0,alphaTest:0.4,side:T.DoubleSide,transparent:false});
var studGeo=(function(){ var N=6, r=0.3, h=0.17, p=[], n=[], idx=[];
  for(var i=0;i<N;i++){ var a0=i/N*Math.PI*2, a1=(i+1)/N*Math.PI*2, c0=Math.cos(a0), s0=Math.sin(a0), c1=Math.cos(a1), s1=Math.sin(a1), cm=Math.cos((a0+a1)/2), smm=Math.sin((a0+a1)/2), b=p.length/3;
    p.push(r*c0,0,r*s0, r*c1,0,r*s1, r*c1,h,r*s1, r*c0,h,r*s0); for(var k=0;k<4;k++) n.push(cm,0,smm); idx.push(b,b+2,b+1,b,b+3,b+2); }
  var c=p.length/3; p.push(0,h,0); n.push(0,1,0); for(i=0;i<N;i++){ var a2=i/N*Math.PI*2; p.push(r*Math.cos(a2),h,r*Math.sin(a2)); n.push(0,1,0); }
  for(i=0;i<N;i++) idx.push(c,c+1+((i+1)%N),c+1+i);
  var g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(p,3)); g.setAttribute('normal',new T.Float32BufferAttribute(n,3)); g.setIndex(idx); return g; })();
var studMat=new T.MeshStandardMaterial({color:0xffffff,roughness:0.6});
/* ---- 雜湊與雜訊 ---- */
function h32(a,b,c,s){ var h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(c|0,1274126177)^Math.imul(s|0,2246822519); h=Math.imul(h^(h>>>13),1274126177); h^=h>>>16; return (h>>>0)/4294967296; }
function sm(t){ return t*t*(3-2*t); }
function vn2(x,z,s){ var i=Math.floor(x), j=Math.floor(z), fx=sm(x-i), fz=sm(z-j), a=h32(i,j,0,s), b=h32(i+1,j,0,s), c=h32(i,j+1,0,s), d=h32(i+1,j+1,0,s); return a+(b-a)*fx+(c-a)*fz+(a-b-c+d)*fx*fz; }
function vn3(x,y,z,s){ var i=Math.floor(x), j=Math.floor(y), k=Math.floor(z), fx=sm(x-i), fy=sm(y-j), fz=sm(z-k);
  function L(a,b,t){ return a+(b-a)*t; }
  return L(L(L(h32(i,j,k,s),h32(i+1,j,k,s),fx),L(h32(i,j+1,k,s),h32(i+1,j+1,k,s),fx),fy),L(L(h32(i,j,k+1,s),h32(i+1,j,k+1,s),fx),L(h32(i,j+1,k+1,s),h32(i+1,j+1,k+1,s),fx),fy),fz); }
function colInfo(wx,wz){
  var s=S.seed, c=vn2(wx/90,wz/90,s+1)*0.6+vn2(wx/38,wz/38,s+2)*0.3+vn2(wx/14,wz/14,s+3)*0.1;
  var h=6+c*26, m=vn2(wx/130,wz/130,s+4); if(m>0.62) h+=(m-0.62)*70;
  var nt=(S.tv||1)>=2, cont=1, mt=0;
  if(nt){ cont=vn2(wx/420,wz/420,s+11)*0.75+vn2(wx/160,wz/160,s+14)*0.25; if(cont<0.42){ var ko=(0.42-cont)/0.42; h-=ko*48; }
    var mr=vn2(wx/240,wz/240,s+12); if(mr>0.56&&cont>0.45){ var rid=1-Math.abs(vn2(wx/40,wz/40,s+15)*2-1); mt=(mr-0.56)*2.3; h+=mt*(10+rid*24); } }
  if(nt&&h>36) h=36+(h-36)*0.4; h=Math.max(2,Math.min(nt?WH-4:WH-12,Math.floor(h)));
  var temp=vn2(wx/170,wz/170,s+5), biome=temp<0.33?'snow':temp>0.68?'desert':'grass';
  if(h>=34) biome='snow'; else if(nt&&h>=27&&mt>0.05) biome='mountain'; if(nt&&cont<0.42&&h<SEA-1) biome='ocean'; else if(nt&&h<=SEA+1&&h>=SEA-1&&cont<0.5) biome='beach';
  if(nt&&biome==='grass'&&cont>0.46&&mt<0.04&&h<=SEA+7){ var swv=vn2(wx/110,wz/110,s+40); if(swv>0.6){ var kk=Math.min(1,(swv-0.6)/0.07), pool=vn2(wx/9,wz/9,s+41), tgt=pool<0.4?SEA-2:(pool<0.5?SEA-1:SEA); h=Math.round(h+(tgt-h)*kk); if(kk>0.55) biome='swamp'; } }
  var forest=vn2(wx/55,wz/55,s+6)>0.58;
  return {h:h,biome:biome,forest:forest,temp:temp};
}
/* ---- 礦物生態：不同地形有不同的礦，礦脈成群出現 ---- */
var ORES=[[9,0.015,-2,{mountain:1.3}],[10,0.011,SEA+6,{mountain:1.7}],[50,0.009,26,{desert:1.6,swamp:1.6}],[11,0.0038,13,{desert:2.6}],[56,0.0034,15,{snow:2.4,mountain:1.5}],
  [57,0.0042,20,{desert:2.2,beach:1.6}],[58,0.0034,17,{ocean:2.6,beach:1.6}],[55,0.0026,13,{swamp:2.8}],[15,0.0018,7,{}],[53,0.0014,11,{mountain:3,desert:1.5}],[54,0.0014,11,{snow:3,ocean:1.6}],[51,0.0010,7,{snow:1.4}],[52,0.0008,40,{mountain:3}]];
function oreAt(wx,vy,wz,h,bm,s){ var r=h32(wx,vy,wz,s+7); if(r>0.995) return 21; var vein=vn3(wx/6,vy/5,wz/6,s+31)>0.74?3:1, near=vy>=h-7&&(bm==='mountain'||bm==='snow')?1.4:1, acc=0;
  for(var i=0;i<ORES.length;i++){ var o=ORES[i], my=o[2]<0?h+o[2]:o[2]; if(vy>=my) continue; acc+=o[1]*(o[3][bm]||1)*vein*near; if(r<acc) return o[0]; }
  return 3; }
/* ---- 區塊 ---- */
var chunks=new Map(), edits=new Map(), spawnedChunks=new Set(), lightVox=new Set();
function ckey(cx,cz){ return cx+','+cz; }
function vidx(lx,vy,lz){ return (lx*CH+lz)*WH+vy; }
function genChunk(cx,cz){
  var d=new Uint8Array(CH*CH*WH), s=S.seed, ox=cx*CH, oz=cz*CH, lx, lz, vy, tops=[];
  for(lx=0;lx<CH;lx++) for(lz=0;lz<CH;lz++){
    var wx=ox+lx, wz=oz+lz, ci=colInfo(wx,wz), h=ci.h, base=(lx*CH+lz)*WH;
    var top=ci.biome==='desert'||ci.biome==='beach'?4:(ci.biome==='snow'?14:ci.biome==='mountain'?(h32(wx,1,wz,s+21)<0.3?8:3):1); if(h<=SEA) top=4; if(h<SEA-3) top=ci.biome==='snow'?2:4;
    var under=ci.biome==='desert'||h<=SEA?4:ci.biome==='mountain'?3:2;
    for(vy=0;vy<=h;vy++){
      var t;
      if(vy===0) t=oreAt(wx,vy,wz,h,ci.biome,s);
      else if(vy===h) t=top;
      else if(vy>=h-3) t=under;
      else { t=oreAt(wx,vy,wz,h,ci.biome,s); }
      if(vy>1&&vy<h-3&&vn3(wx/9,vy/6,wz/9,s+8)>0.8) t=0;
      d[base+vy]=t;
    }
    if(h<SEA-1&&ci.biome==='snow'&&h32(wx,1,wz,s+12)<0.5) d[base+h]=22;
    if(ci.biome==='swamp'){ d[base+h]=h<SEA?59:(h32(wx,3,wz,s+43)<0.25?59:61); if(h>2) d[base+h-1]=59; if(h>3) d[base+h-2]=59; }
    else if(ci.biome==='desert'&&h>SEA+1&&vn2(wx/13,wz/13,s+42)>0.76){ for(var q=0;q<3&&h-q>1;q++) d[base+h-q]=60; }
    else if((ci.biome==='ocean'||h<SEA-3)&&ci.biome!=='snow'&&h>=SEA-10&&h<=SEA-3&&(ci.temp||0.5)>0.42){ var rf=vn2(wx/7,wz/7,s+44); if(rf>0.56){ var ct=63+Math.floor(h32(wx,5,wz,s+45)*4); d[base+h]=ct; if(rf>0.64&&h+1<SEA-2&&h32(wx,6,wz,s+45)<0.5) d[base+h+1]=63+Math.floor(h32(wx,7,wz,s+45)*4); } }
    if(h<SEA-6&&h32(wx,8,wz,s+46)<0.0035) d[base+h]=67;
  }
  for(lx=-2;lx<CH+2;lx++) for(lz=-2;lz<CH+2;lz++){
    var tx=ox+lx, tz=oz+lz, r2=h32(tx,0,tz,s+3), ci2=colInfo(tx,tz);
    if(ci2.biome==='city'||ci2.h>WH-9) continue; if((ci2.h<=SEA&&!(ci2.biome==='swamp'&&ci2.h>=SEA))||ci2.biome==='desert') { if(ci2.biome==='desert'&&ci2.h>SEA&&r2<0.003&&lx>=0&&lz>=0&&lx<CH&&lz<CH){ d[(lx*CH+lz)*WH+ci2.h+1]=23; } continue; }
    var swp=ci2.biome==='swamp', LV=swp?62:6; if(swp&&ci2.h<SEA) continue;
    var dens=swp?0.016:ci2.forest?0.045:(ci2.biome==='snow'?0.012:0.006);
    if(r2>=dens) continue;
    if(vn3(tx/9,(ci2.h-1)/6,tz/9,s+8)>0.8) continue;
    var tt=ci2.h+1, th_=4+Math.floor(h32(tx,1,tz,s+3)*2.99), snow=ci2.biome==='snow';
    function put(x,y,z,t,force){ var l1=x-ox, l2=z-oz; if(l1<0||l2<0||l1>=CH||l2>=CH||y<0||y>=WH) return; var i=(l1*CH+l2)*WH+y; if(force||d[i]===0) d[i]=t; }
    for(var k=0;k<th_;k++) put(tx,tt+k,tz,5,true);
    var topY=tt+th_-1;
    for(var dy=-2;dy<=1;dy++){ var rad=snow?(dy<=-2?2:dy<=0?1:0):(dy<=0?2:1); if(snow&&dy===1){ put(tx,topY+1,tz,6); continue; }
      for(var dx=-rad;dx<=rad;dx++) for(var dz=-rad;dz<=rad;dz++){ if(dx*dx+dz*dz>rad*rad+(snow?0:1)) continue; if(rad===2&&Math.abs(dx)===2&&Math.abs(dz)===2) continue; if(dx===0&&dz===0&&dy<=0) continue; put(tx+dx,topY+dy+(snow?1:0),tz+dz,LV);
        if(swp&&dy===-2&&rad===2&&(Math.abs(dx)===2||Math.abs(dz)===2)&&h32(tx+dx,9,tz+dz,s+47)<0.45){ put(tx+dx,topY-3,tz+dz,LV); if(h32(tx+dx,10,tz+dz,s+47)<0.5) put(tx+dx,topY-4,tz+dz,LV); } } }
    if(!snow) put(tx,topY+1,tz,LV);
  }
  townFill(d,cx,cz);
  var em=edits.get(ckey(cx,cz)); if(em) em.forEach(function(t,i){ d[i]=t; });
  return d;
}
function getChunk(cx,cz){ var k=ckey(cx,cz), c=chunks.get(k); if(!c){ c={cx:cx,cz:cz,data:genChunk(cx,cz),mesh:null,cut:null,studs:null,dirty:true,k:k}; chunks.set(k,c); } return c; }
function getVoxel(vx,vy,vz){ if(vy<0) return deepGet(vx,vy,vz); if(vy>=WH) return 0; var cx=Math.floor(vx/CH), cz=Math.floor(vz/CH), c=getChunk(cx,cz); return c.data[vidx(vx-cx*CH,vy,vz-cz*CH)]; }
function setVoxel(vx,vy,vz,t){
  if(vy>=WH) return; if(vy<0){ deepSet(vx,vy,vz,t); return; } var cx=Math.floor(vx/CH), cz=Math.floor(vz/CH), c=getChunk(cx,cz), lx=vx-cx*CH, lz=vz-cz*CH, i=vidx(lx,vy,lz);
  if(c.data[i]===t) return; var old=c.data[i]; c.data[i]=t;
  var lk=vx+','+vy+','+vz; if(t&&BLK[t].light) lightVox.add(lk); else lightVox.delete(lk);
  if(old===24&&t!==24&&typeof onChestRemoved==='function') onChestRemoved(lk,vx,vy,vz);
  var em=edits.get(c.k); if(!em){ em=new Map(); edits.set(c.k,em); } em.set(i,t);
  c.dirty=true; c.urgent=true;
  [[lx===0,-1,0],[lx===CH-1,1,0],[lz===0,0,-1],[lz===CH-1,0,1]].forEach(function(a){ if(a[0]){ var n=chunks.get(ckey(cx+a[1],cz+a[2])); if(n){ n.dirty=true; n.urgent=true; } } });
}
function voxAtPlate(x,y,z){ return getVoxel(Math.floor(x/VS),Math.floor(y/VPL),Math.floor(z/VS)); }
function isSolid(x,y,z){ var t=voxAtPlate(x,y,z); if(t&&t!==73) return true; return occ.has(key(x,y,z)); }
function surfaceY(vx,vz){ for(var vy=WH-1;vy>=0;vy--){ var t=getVoxel(vx,vy,vz); if(t&&t!==6) return vy; } return 0; }
/* ---- 網格化（含環境光遮蔽與凸點） ---- */
var FACES=(function(){
  var defs=[{n:[1,0,0],c:[[1,0,0],[1,1,0],[1,1,1],[1,0,1]],s:1},{n:[-1,0,0],c:[[0,0,1],[0,1,1],[0,1,0],[0,0,0]],s:1},{n:[0,1,0],c:[[0,1,0],[0,1,1],[1,1,1],[1,1,0]],s:0},{n:[0,-1,0],c:[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],s:2},{n:[0,0,1],c:[[1,0,1],[1,1,1],[0,1,1],[0,0,1]],s:1},{n:[0,0,-1],c:[[0,0,0],[0,1,0],[1,1,0],[1,0,0]],s:1}];
  defs.forEach(function(f){
    var a=f.c[0],b=f.c[1],c=f.c[2], e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]], e2=[c[0]-a[0],c[1]-a[1],c[2]-a[2]], cr=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];
    if(cr[0]*f.n[0]+cr[1]*f.n[1]+cr[2]*f.n[2]<0) f.c=[f.c[0],f.c[3],f.c[2],f.c[1]];
    var ax=f.n[0]?0:f.n[1]?1:2; f.ax=ax; f.ua=[0,1,2].filter(function(q){ return q!==ax; });
  });
  return defs;
})();
var AOL=[0.5,0.68,0.84,1];
function meshChunk(ch){
  var cx=ch.cx, cz=ch.cz, data=ch.data, OX=cx*CH, OZ=cz*CH;
  function V(lx,vy,lz){ if(vy<0) return deepPeek(OX+lx,vy,OZ+lz); if(vy>=WH) return 0; if(lx>=0&&lx<CH&&lz>=0&&lz<CH) return data[(lx*CH+lz)*WH+vy]; return getVoxel(OX+lx,vy,OZ+lz); }
  function opq(t){ return t&&!BLK[t].cut; }
  var B=[{p:[],n:[],u:[],c:[],i:[]},{p:[],n:[],u:[],c:[],i:[]}], studs=[];
  for(var lx=0;lx<CH;lx++) for(var lz=0;lz<CH;lz++) for(var vy=0;vy<WH;vy++){
    var t=data[(lx*CH+lz)*WH+vy]; if(!t) continue; var bk=BLK[t], cut=bk.cut?1:0;
    for(var f=0;f<6;f++){
      var F=FACES[f], nx=lx+F.n[0], ny=vy+F.n[1], nz=lz+F.n[2], nb=V(nx,ny,nz);
      if(nb&&(!BLK[nb].cut||(cut&&nb===t))) continue;
      var bu=B[cut], vb=bu.p.length/3, uv=ATL.uv(bk.t[F.s]), ao=[];
      for(var k=0;k<4;k++){
        var cc=F.c[k], px=(lx+cc[0])*VS, py=(vy+cc[1])*VH, pz=(lz+cc[2])*VS;
        bu.p.push(px,py,pz); bu.n.push(F.n[0],F.n[1],F.n[2]);
        var u=F.ua[0], v=F.ua[1], du=[0,0,0], dv=[0,0,0]; du[u]=cc[u]?1:-1; dv[v]=cc[v]?1:-1;
        var s1=opq(V(nx+du[0],ny+du[1],nz+du[2]))?1:0, s2=opq(V(nx+dv[0],ny+dv[1],nz+dv[2]))?1:0, co=opq(V(nx+du[0]+dv[0],ny+du[1]+dv[1],nz+du[2]+dv[2]))?1:0;
        var a=(s1&&s2)?0:3-(s1+s2+co); ao.push(a); var L=AOL[a]; bu.c.push(L,L,L);
      }
      if(F.s===1){ bu.u.push(uv[0],uv[1],uv[0],uv[3],uv[2],uv[3],uv[2],uv[1]); }
      else { bu.u.push(uv[0],uv[1],uv[0],uv[3],uv[2],uv[3],uv[2],uv[1]); }
      if(ao[0]+ao[2]<ao[1]+ao[3]) bu.i.push(vb+1,vb+2,vb+3,vb+1,vb+3,vb); else bu.i.push(vb,vb+1,vb+2,vb,vb+2,vb+3);
    }
    if(!cut&&t!==6&&!V(lx,vy+1,lz)){ var Y=(vy+1)*VH; studs.push(lx*VS+0.5,Y,lz*VS+0.5,bk.sc, lx*VS+1.5,Y,lz*VS+0.5,bk.sc, lx*VS+0.5,Y,lz*VS+1.5,bk.sc, lx*VS+1.5,Y,lz*VS+1.5,bk.sc); }
  }
  [['mesh',0,chunkMat],['cut',1,chunkCutMat]].forEach(function(a){
    var old=ch[a[0]]; if(old){ scene.remove(old); old.geometry.dispose(); ch[a[0]]=null; }
    var bu=B[a[1]]; if(!bu.p.length) return;
    var g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(bu.p,3)); g.setAttribute('normal',new T.Float32BufferAttribute(bu.n,3)); g.setAttribute('uv',new T.Float32BufferAttribute(bu.u,2)); g.setAttribute('color',new T.Float32BufferAttribute(bu.c,3));
    g.setIndex(bu.p.length/3>65000?new T.Uint32BufferAttribute(bu.i,1):new T.Uint16BufferAttribute(bu.i,1)); g.computeBoundingSphere();
    var m=new T.Mesh(g,a[2]); m.position.set(OX*VS,0,OZ*VS); m.castShadow=(S.fx===undefined?S.quality==='high':S.fx>=2); m.receiveShadow=true; m.userData.chunk=ch.k; scene.add(m); ch[a[0]]=m;
  });
  ch.studList=studs; ch.dirty=false; ch.urgent=false;
  if(ch.studs){ removeStuds(ch); buildStuds(ch); }
}
var tmpM=new T.Matrix4(), tmpC=new T.Color();
function buildStuds(ch){
  var L=ch.studList; if(!L||!L.length) return; var n=L.length/4, im=new T.InstancedMesh(studGeo,studMat,n);
  for(var i=0;i<n;i++){ tmpM.makeTranslation(L[i*4],L[i*4+1],L[i*4+2]); im.setMatrixAt(i,tmpM); tmpC.setHex(L[i*4+3]); im.setColorAt(i,tmpC); }
  im.position.set(ch.cx*CH*VS,0,ch.cz*CH*VS); im.instanceMatrix.needsUpdate=true; if(im.instanceColor) im.instanceColor.needsUpdate=true; im.computeBoundingSphere&&im.computeBoundingSphere(); im.frustumCulled=false; scene.add(im); ch.studs=im;
}
function removeStuds(ch){ if(ch.studs){ scene.remove(ch.studs); ch.studs.dispose(); ch.studs=null; } }
function unloadChunk(ch){ ['mesh','cut'].forEach(function(a){ if(ch[a]){ scene.remove(ch[a]); ch[a].geometry.dispose(); ch[a]=null; } }); removeStuds(ch); chunks.delete(ch.k); }
var VIEW_R=4, STUD_R=1;
function updateChunks(focus,budget){
  var fcx=Math.floor(focus.x/(CH*VS)), fcz=Math.floor(focus.z/(CH*VS)), R=VIEW_R, want=[];
  flushUrgent();
  for(var dx=-R;dx<=R;dx++) for(var dz=-R;dz<=R;dz++){ if(dx*dx+dz*dz>R*R+1) continue; var c=chunks.get(ckey(fcx+dx,fcz+dz)); if(!c||c.dirty) want.push([dx*dx+dz*dz,fcx+dx,fcz+dz]); }
  want.sort(function(a,b){ return a[0]-b[0]; });
  var t0=performance.now();
  for(var i=0;i<want.length&&budget>0;i++,budget--){ var ch=getChunk(want[i][1],want[i][2]); meshChunk(ch); maybeSpawnAnimals(ch); if(budget<10&&performance.now()-t0>7) break; }
  chunks.forEach(function(c){ var ddx=c.cx-fcx, ddz=c.cz-fcz, d2=ddx*ddx+ddz*ddz;
    if(d2>(R+2)*(R+2)&&!netKeepChunk(c)) { unloadChunk(c); return; }
    var wantStuds=Math.abs(ddx)<=STUD_R&&Math.abs(ddz)<=STUD_R&&!c.dirty&&c.studList;
    if(wantStuds&&!c.studs) buildStuds(c); else if(!wantStuds&&c.studs) removeStuds(c);
  });
}
function flushUrgent(){ chunks.forEach(function(c){ if(c.urgent&&(c.mesh||c.cut||c.studList)) meshChunk(c); }); }
function resetWorld(){ chunks.forEach(function(c){ unloadChunk(c); }); chunks.clear(); edits.clear(); spawnedChunks.clear(); lightVox.clear(); }
function findSpawn(){
  for(var r=0;r<900;r+=4) for(var a=0;a<12;a++){ var vx=Math.round(Math.cos(a*Math.PI/6)*r), vz=Math.round(Math.sin(a*Math.PI/6)*r), ci=colInfo(vx,vz); if(ci.h>SEA+1&&ci.h<30&&(ci.biome==='grass'||r>800)){ var sy=surfaceY(vx,vz); return new V3(vx*VS+1,(sy+1)*VH,vz*VS+1); } }
  return new V3(1,(WH-4)*VH,1);
}
function editsJSON(){ var o={}; edits.forEach(function(m,k){ var a=[]; m.forEach(function(t,i){ a.push(i,t); }); if(a.length) o[k]=a; }); return o; }
function editsLoad(o){
  var before=new Set(edits.keys()); edits.clear();
  if(o) Object.keys(o).forEach(function(k){ var m=new Map(), a=o[k]; for(var i=0;i<a.length;i+=2) m.set(a[i],a[i+1]); edits.set(k,m); before.add(k); });
  before.forEach(function(k){ var c=chunks.get(k); if(c){ c.data=genChunk(c.cx,c.cz); c.dirty=true; c.urgent=true; } });
  lightVox.clear(); edits.forEach(function(m,k){ var cc=k.split(','), cx=+cc[0], cz=+cc[1]; m.forEach(function(t,i){ if(t&&BLK[t].light){ var vy=i%WH, r2=(i-vy)/WH, lz=r2%CH, lx=(r2-lz)/CH; lightVox.add((cx*CH+lx)+','+vy+','+(cz*CH+lz)); } }); });
}
function cellsOf(t,x,y,z,r){
  var def=DEF[t], dm=dims(def,r), W=dm[0], Dd=dm[1], c=COS[r], s=SIN[r], out=[];
  for(var lx=0;lx<def.w;lx++) for(var lz=0;lz<def.d;lz++){
    var cx=lx+0.5-def.w/2, cz=lz+0.5-def.d/2, rx=cx*c+cz*s, rz=-cx*s+cz*c;
    var wx=Math.round(x+W/2+rx-0.5), wz=Math.round(z+Dd/2+rz-0.5);
    for(var ly=0;ly<def.h;ly++){ if(def.occ&&!def.occ(lx,ly,lz)) continue; out.push([wx,y+ly,wz]); }
  }
  return out;
}
function fits(t,x,y,z,r,ignore){
  var def=DEF[t]; if(!def||def.animal||def.voxel) return false; var dm=dims(def,r);
  if(y<0||y+def.h>MAXY) return false;
  var cs=cellsOf(t,x,y,z,r);
  for(var i=0;i<cs.length;i++){ var c=cs[i]; if(voxAtPlate(c[0],c[1],c[2])) return false; var o=occ.get(key(c[0],c[1],c[2])); if(o!==undefined&&o!==ignore) return false; }
  if(def.occ){ for(var a=0;a<dm[0];a++) for(var b=0;b<dm[1];b++) if(voxAtPlate(x+a,y,z+b)) return false; }
  return true;
}

/* ================= 積木物件 ================= */
var textCache={};
function textMat(txt,ci){
  var k=txt+'|'+ci; if(textCache[k]) return textCache[k];
  var c=document.createElement('canvas'); c.width=512; c.height=160; var x=c.getContext('2d'), col=COLORS[ci]!==undefined?COLORS[ci]:0xffffff;
  var rr=(col>>16)&255, gg=(col>>8)&255, bb=col&255, lum=(rr*299+gg*587+bb*114)/1000;
  x.fillStyle='#'+('00000'+col.toString(16)).slice(-6); x.fillRect(0,0,512,160);
  x.fillStyle=lum>140?'#1d2433':'#ffffff'; x.textAlign='center'; x.textBaseline='middle';
  var fs=96; x.font='bold '+fs+'px system-ui,"Noto Sans TC","Microsoft JhengHei",sans-serif';
  while(x.measureText(txt).width>480&&fs>28){ fs-=6; x.font='bold '+fs+'px system-ui,"Noto Sans TC","Microsoft JhengHei",sans-serif'; }
  x.fillText(txt,256,84);
  var t=new T.CanvasTexture(c); t.anisotropy=4;
  var m=new T.MeshStandardMaterial({map:t,roughness:0.5}); textCache[k]=m; return m;
}
var offCache=new Map(), neonCache={};
function offOf(m){ var o=offCache.get(m); if(!o){ o=new T.MeshStandardMaterial({color:m.color.clone().multiplyScalar(0.55),roughness:0.35,transparent:m.transparent,opacity:m.transparent?0.85:1}); offCache.set(m,o); } return o; }
function neonMat(ci){ if(!neonCache[ci]){ var c=COLORS[ci]; neonCache[ci]=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.6,roughness:0.3}); } return neonCache[ci]; }
function matsFor(p){ var def=DEF[p.t]; var a=[getMat(p.c,p.m)].concat(def.acc);
  if(def.neon) a[1]=neonMat(p.c);
  if(def.lbcol) a=lbColMats(a,p);
  for(var i=0;i<a.length;i++) if(!a[i]) a[i]=a[0];
  if(def.sw&&p.on===false) def.sw.forEach(function(k){ a[k]=offOf(a[k]); });
  if(p.ex&&p.ex.gb) a=a.map(function(m){ return m===ACC.glass?ACC.glassBr:m; });
  while(a.length<8) a.push(a[0]); return a; }
function buildObj(t,mats,p){
  var def=DEF[t];
  if(def.animal){ var an=buildAnimal(def.animal); return an.obj; }
  var G=getGeo(def), g=new T.Group(), m=new T.Mesh(G.geo,mats); m.castShadow=m.receiveShadow=true; g.add(m);
  if(G.panel){ var mk=function(P,par){ var pv=new T.Group(); pv.position.set(P.hinge[0],P.hinge[1],P.hinge[2]); var pm=new T.Mesh(P.geo,mats); pm.castShadow=pm.receiveShadow=true; pv.add(pm); par.add(pv); return [pv,pm]; };
    var a=mk(G.panel,g), fr=[g,a[0]], cur=G.panel; g.userData.pivot=a[0]; g.userData.pkind=G.panel.kind; g.userData.pm=a[1];
    while(cur.sub){ a=mk(cur.sub,fr[fr.length-1]); fr.push(a[0]); cur=cur.sub; } g.userData.frames=fr; }
  if(def.led||def.arrow) attachLED(g,def,p);
  if(G.spins){ g.userData.spins=G.spins.map(function(s){ var sm=new T.Mesh(s.geo,mats), sg=null; sm.castShadow=true;
    if(s.kind==='wheel'){ sg=new T.Group(); sg.position.set(s.c[0],s.c[1],s.c[2]); sg.add(sm); g.add(sg); } else { sm.position.set(s.c[0],s.c[1],s.c[2]); g.add(sm); }
    if(s.rx) sm.rotation.x=s.rx;
    return {m:sm,sg:sg,c:s.c,axis:s.axis,kind:s.kind,speed:s.speed,steer:s.steer}; }); }
  if(def.rams) buildRams(g,def.rams,def);
  if(p&&p.ex&&(p.ex.dent||p.ex.lw)) applyDamageVis(g,p);
  if(def.hyd&&g.userData.pivot) hydPose(def,g,(p&&p.ex&&typeof p.ex.lift==='number')?Math.max(0,Math.min(1,p.ex.lift)):((p&&p.ex&&p.ex.lift)?1:0),p&&p.ex&&p.ex.slew);
  if(p&&p.ex&&(def.hook||def.id==='TEXHOUSE')) machineState(g,def,p);
  if(def.grab) grabRig(g,p);
  if(def.text&&p&&p.txt){ var tm=textMat(p.txt,p.c), tx=def.text; [1,-1].forEach(function(sd){ var pl=new T.Mesh(new T.PlaneGeometry(tx.w,tx.h),tm); pl.position.set(0,tx.y,tx.z*sd); if(sd<0) pl.rotation.y=Math.PI; g.add(pl); }); }
  return g;
}
function placeObj(g,t,x,y,z,r){ var dm=dims(DEF[t],r); g.position.set(x+dm[0]/2,y*PH,z+dm[1]/2); g.rotation.y=r*Math.PI/2; }
function addPiece(p,silent){
  if(!DEF[p.t]||DEF[p.t].animal) return false;
  if(!fits(p.t,p.x,p.y,p.z,p.r)) return false;
  if(p.id===undefined||pieces.has(p.id)) p.id=nextId++; else nextId=Math.max(nextId,p.id+1);
  cellsOf(p.t,p.x,p.y,p.z,p.r).forEach(function(c){ occ.set(key(c[0],c[1],c[2]),p.id); });
  var g=buildObj(p.t,matsFor(p),p); placeObj(g,p.t,p.x,p.y,p.z,p.r); if(p.ex&&p.ex.hslew) g.rotation.y+=p.ex.hslew;
  g.traverse(function(o){ o.userData.pid=p.id; if(o.isMesh) pickables.push(o); });
  scene.add(g); p.obj=g; pieces.set(p.id,p);
  if(g.userData.pivot||g.userData.spins||DEF[p.t].anim) animated.add(p);
  if(!silent) changed();
  return true;
}
function disposeLED(g){ if(!g||!g.userData||!g.userData.led) return; var L=g.userData.led; g.traverse(function(o){ if(o.material&&o.material.map===L.tex){ o.geometry.dispose(); o.material.dispose(); } }); L.tex.dispose(); g.userData.led=null; }
function removePiece(id,silent){
  var p=pieces.get(id); if(!p) return null;
  cellsOf(p.t,p.x,p.y,p.z,p.r).forEach(function(c){ var k=key(c[0],c[1],c[2]); if(occ.get(k)===id) occ.delete(k); });
  scene.remove(p.obj); disposeLED(p.obj); pickables=pickables.filter(function(o){ return o.userData.pid!==id; });
  animated.delete(p); pieces.delete(id); p.obj=null;
  if(!silent) changed();
  return p;
}
function repaint(p){ var g=p.obj; scene.remove(g); disposeLED(g); pickables=pickables.filter(function(o){ return o.userData.pid!==p.id; }); var ng=buildObj(p.t,matsFor(p),p); placeObj(ng,p.t,p.x,p.y,p.z,p.r); ng.traverse(function(o){ o.userData.pid=p.id; if(o.isMesh) pickables.push(o); }); scene.add(ng); p.obj=ng; }
function clearAll(){ pieces.forEach(function(p){ scene.remove(p.obj); disposeLED(p.obj); }); pieces.clear(); occ.clear(); animated.clear(); animals.forEach(function(a){ scene.remove(a.obj); }); animals=[]; pickables=[]; }
function pdata(p){ return {t:p.t,x:p.x,y:p.y,z:p.z,r:p.r,c:p.c,m:p.m,txt:p.txt,ex:p.ex?JSON.parse(JSON.stringify(p.ex)):undefined,on:p.on,vhp:p.vhp}; }

/* ================= 水面、天空 ================= */
var waterTex=makeTex('water').clone(); waterTex.needsUpdate=true; waterTex.repeat.set(80,80);
var water=new T.Mesh(new T.PlaneGeometry(700,700),SM({color:0x3d8fd8,transparent:true,opacity:0.72,roughness:0.15,metalness:0.1,map:waterTex,depthWrite:false,side:T.DoubleSide})); water.rotation.x=-Math.PI/2; water.renderOrder=1; scene.add(water);
var WATERY=SEA*VH-0.25; water.position.y=WATERY; S.wl=WATERY/PH;
function setWater(){ water.visible=true; }
var curTheme={sky:new T.Color(),hs:new T.Color(),hg:new T.Color(),sc:new T.Color(),hi:0.7,si:0.8,glow:1,sunDir:new V3(0.5,1,0.4).normalize(),night:0};
function themeTo(a,b,f){
  var A=THEMES[a], Bt=THEMES[b];
  curTheme.sky.setHex(A.sky).lerp(new T.Color(Bt.sky),f); curTheme.hs.setHex(A.hs).lerp(new T.Color(Bt.hs),f); curTheme.hg.setHex(A.hg).lerp(new T.Color(Bt.hg),f); curTheme.sc.setHex(A.sc).lerp(new T.Color(Bt.sc),f);
  curTheme.hi=A.hi+(Bt.hi-A.hi)*f; curTheme.si=A.si+(Bt.si-A.si)*f; curTheme.glow=A.glow+(Bt.glow-A.glow)*f;
  curTheme.night=(a===2?1-f:0)+(b===2?f:0);
  scene.background.copy(curTheme.sky); scene.fog.color.copy(curTheme.sky); hemi.color.copy(curTheme.hs); hemi.groundColor.copy(curTheme.hg); hemi.intensity=curTheme.hi; sun.color.copy(curTheme.sc); sun.intensity=curTheme.si;
  stars.visible=curTheme.night>0.4; ACC.glow.emissiveIntensity=curTheme.glow; ACC.redglow.emissiveIntensity=curTheme.glow*0.9; ACC.screen.emissiveIntensity=curTheme.night>0.5?0.9:0.55;
  if(window.__torchMat) window.__torchMat.emissiveIntensity=0.8+curTheme.night*1.4;
}
function applyTheme(i){ S.theme=i; themeTo(i,i,0); curTheme.sunDir.set(i===1?0.9:0.45,i===1?0.35:1,0.35).normalize(); $$('.bkg-themes button').forEach(function(b,j){ b.classList.toggle('on',j===i); }); }
function applyDayTime(t){
  /* t: 0..1, 0 = 早晨 */
  var ang=t*Math.PI*2, sy=Math.sin(ang*1.0+0.2);
  curTheme.sunDir.set(Math.cos(ang+0.2),Math.max(0.15,Math.abs(sy)),0.35).normalize();
  if(t<0.42) themeTo(0,0,0); else if(t<0.5) themeTo(0,1,(t-0.42)/0.08); else if(t<0.58) themeTo(1,2,(t-0.5)/0.08); else if(t<0.9) themeTo(2,2,0); else if(t<0.96) themeTo(2,1,(t-0.9)/0.06); else themeTo(1,0,(t-0.96)/0.04);
}
function isNight(){ return S.time>0.55&&S.time<0.93; }
var focus=new V3(0,30,0);
function followFocus(p){
  focus.copy(p); var sx=Math.round(p.x/4)*4, sz=Math.round(p.z/4)*4, sy=Math.max(10,p.y);
  sun.target.position.set(sx,sy-10,sz); sun.position.set(sx+curTheme.sunDir.x*90,sy-10+curTheme.sunDir.y*90,sz+curTheme.sunDir.z*90);
  water.position.x=Math.round(p.x/8)*8; water.position.z=Math.round(p.z/8)*8;
  stars.position.copy(camera.position);
}

/* ================= 預覽（鬼影）與外框 ================= */
var ghostMat=new T.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:0.6,depthWrite:false,roughness:0.4,emissive:0x555555});
var GM=[ghostMat,ghostMat,ghostMat,ghostMat,ghostMat,ghostMat,ghostMat,ghostMat];
var ghost=null, ghostKey=null;
var outline=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1,1,1)),new T.LineBasicMaterial({color:0xffffff,depthTest:false,transparent:true,opacity:0.95}));
outline.renderOrder=999; outline.visible=false; scene.add(outline);
function setGhost(k,builder){
  if(ghost&&ghostKey===k) return;
  if(ghost) scene.remove(ghost);
  ghost=builder(); ghost.traverse(function(o){ if(o.isMesh){ o.castShadow=false; o.receiveShadow=false; o.renderOrder=2; o.material=GM; } }); ghost.visible=false; ghostKey=k; scene.add(ghost);
}
function showBox(W,Hh,Dd,x,y,z,color){ outline.scale.set(W+0.02,Hh+0.02,Dd+0.02); outline.position.set(x+W/2,y*PH+Hh/2,z+Dd/2); outline.material.color.setHex(color); outline.visible=true; }
function showOutline(t,x,y,z,r,color){ var def=DEF[t], dm=dims(def,r); showBox(dm[0],def.h*PH,dm[1],x,y,z,color); }
function hideHover(){ if(ghost) ghost.visible=false; outline.visible=false; }

/* ================= 相機（第三人稱／第一人稱） ================= */
var cam={theta:0.6,phi:0.95,radius:58,target:new V3(0,30,0),pitch:-0.15};
function fpActive(){ return S.view==='fp'&&S.walking&&!S.driving&&hero.obj; }
function updateCamera(){
  cam.radius=Math.max(4,Math.min(170,cam.radius));
  if(fpActive()){
    cam.pitch=Math.max(-1.5,Math.min(1.5,cam.pitch));
    var e=hero.pos, cp=Math.cos(cam.pitch);
    camera.position.set(e.x,e.y+3.2,e.z);
    camera.lookAt(e.x-Math.sin(cam.theta)*cp,e.y+3.2+Math.sin(cam.pitch),e.z-Math.cos(cam.theta)*cp);
    return;
  }
  cam.phi=Math.max(0.12,Math.min(1.53,cam.phi));
  var sp=Math.sin(cam.phi);
  camera.position.set(cam.target.x+cam.radius*sp*Math.sin(cam.theta),cam.target.y+cam.radius*Math.cos(cam.phi),cam.target.z+cam.radius*sp*Math.cos(cam.theta));
  var gy=(surfaceAtWorld(camera.position.x,camera.position.z)+0.6);
  if(camera.position.y<gy) camera.position.y=gy;
  camera.lookAt(cam.target);
}
function surfaceAtWorld(x,z){ var vx=Math.floor(x/VS), vz=Math.floor(z/VS), c=chunks.get(ckey(Math.floor(vx/CH),Math.floor(vz/CH))); if(!c) return 0; for(var vy=WH-1;vy>=0;vy--) if(c.data[vidx(vx-c.cx*CH,vy,vz-c.cz*CH)]) return (vy+1)*VH; return 0; }
function panBy(dx,dy){ var s=cam.radius*0.0016, c=Math.cos(cam.theta), n=Math.sin(cam.theta); cam.target.x+=(-dx*c - dy*n)*s; cam.target.z+=(dx*n - dy*c)*s; }

/* ================= 射線（方塊 DDA ＋ 積木網格） ================= */
var ray=new T.Raycaster(), ndc=new T.Vector2();
function voxelRay(o,d,maxT){
  var ox=o.x/VS, oy=o.y/VH, oz=o.z/VS, dx=d.x/VS, dy=d.y/VH, dz=d.z/VS;
  var x=Math.floor(ox), y=Math.floor(oy), z=Math.floor(oz), sx=dx>0?1:-1, sy=dy>0?1:-1, sz=dz>0?1:-1;
  var tdx=dx?Math.abs(1/dx):1e9, tdy=dy?Math.abs(1/dy):1e9, tdz=dz?Math.abs(1/dz):1e9;
  var tmx=dx>0?(x+1-ox)/dx:dx<0?(x-ox)/dx:1e9, tmy=dy>0?(y+1-oy)/dy:dy<0?(y-oy)/dy:1e9, tmz=dz>0?(z+1-oz)/dz:dz<0?(z-oz)/dz:1e9;
  var n=[0,0,0], t=0;
  for(var i=0;i<600;i++){
    if(y>=0&&y<WH&&i>0){ var c=chunks.get(ckey(Math.floor(x/CH),Math.floor(z/CH))); if(!c) return null; var v=c.data[vidx(x-c.cx*CH,y,z-c.cz*CH)]; if(v) return {vx:x,vy:y,vz:z,t:t,n:n.slice(),type:v}; }
    else if(y<0&&i>0){ var dv=deepGet(x,y,z); if(dv&&dv!==73) return {vx:x,vy:y,vz:z,t:t,n:n.slice(),type:dv}; }
    if(tmx<tmy&&tmx<tmz){ x+=sx; t=tmx; tmx+=tdx; n=[-sx,0,0]; } else if(tmy<tmz){ y+=sy; t=tmy; tmy+=tdy; n=[0,-sy,0]; } else { z+=sz; t=tmz; tmz+=tdz; n=[0,0,-sz]; }
    if(t>maxT) return null;
    if(y>=WH&&sy>0) return null;
  }
  return null;
}
function hitAt(cx,cy,maxT){
  var rc=canvas.getBoundingClientRect();
  if(cx===null){ ndc.set(0,0); } else { ndc.x=((cx-rc.left)/rc.width)*2-1; ndc.y=-((cy-rc.top)/rc.height)*2+1; }
  ray.setFromCamera(ndc,camera); maxT=maxT||260;
  var o=ray.ray.origin, d=ray.ray.direction, best=null;
  var vr=voxelRay(o,d,maxT);
  if(vr) best={point:o.clone().addScaledVector(d,vr.t),normal:new V3(vr.n[0],vr.n[1],vr.n[2]),voxel:[vr.vx,vr.vy,vr.vz],vtype:vr.type,base:true,dist:vr.t};
  var hs=ray.intersectObjects(pickables,false);
  for(var i=0;i<hs.length;i++){ if(!hs[i].face) continue; if(hs[i].distance>maxT) break; if(best&&best.dist<=hs[i].distance) break; var nn=hs[i].face.normal.clone().transformDirection(hs[i].object.matrixWorld); best={point:hs[i].point,normal:nn,pid:hs[i].object.userData.pid,aid:hs[i].object.userData.aid,mid:hs[i].object.userData.mid,vid:hs[i].object.userData.vid,dist:hs[i].distance}; break; }
  return best;
}
function basePlacement(h,W,Dd,Hh,fitFn){
  if(!h) return null;
  var n=h.normal, q=h.point.clone().addScaledVector(n,0.05), x0,z0,y0, ax=Math.abs(n.x), ay=Math.abs(n.y), az=Math.abs(n.z), mode;
  if(ay>=0.5) mode=n.y>0?'top':'bottom'; else mode='side';
  if(mode==='side'&&!h.voxel){
    var bx_=Math.floor(q.x), bz_=Math.floor(q.z), by_=Math.floor(q.y/PH)-1;
    var below=occ.get(key(bx_,by_,bz_)), fr=h.point.y-Math.floor(h.point.y/PH+1e-6)*PH;
    if(below!==undefined&&below===h.pid&&fr<0.19) mode='top';
  }
  if(mode==='side'){
    if(ax>=az){ x0=n.x>0?Math.floor(q.x):Math.floor(q.x)-W+1; z0=Math.round(q.z-Dd/2); }
    else { z0=n.z>0?Math.floor(q.z):Math.floor(q.z)-Dd+1; x0=Math.round(q.x-W/2); }
    y0=Math.floor(q.y/PH);
    if(h.voxel) y0=h.voxel[1]*VPL;
    var hp=h.pid!==undefined?pieces.get(h.pid):null;
    if(hp){ var rel=Math.floor((q.y/PH-hp.y)/Hh)*Hh; y0=hp.y+Math.max(0,Math.min(DEF[hp.t].h-1,rel)); }
  } else {
    x0=Math.round(q.x-W/2); z0=Math.round(q.z-Dd/2);
    y0=mode==='top'?Math.floor(q.y/PH+1e-6):Math.floor(q.y/PH)-Hh+1;
  }
  y0=Math.max(0,y0);
  var tries=0; while(!fitFn(x0,y0,z0)&&tries<120){ y0++; tries++; }
  if(!fitFn(x0,y0,z0)) return null;
  return {x:x0,y:y0,z:z0};
}
function placementFor(h,t,r,ignore){ var def=DEF[t], dm=dims(def,r); return basePlacement(h,dm[0],dm[1],def.h,function(x,y,z){ return fits(t,x,y,z,r,ignore); }); }
/* 方塊放置格 */
function voxelTarget(h){
  if(!h) return null; var q=h.point.clone().addScaledVector(h.normal,0.05);
  if(h.voxel) return [h.voxel[0]+Math.round(h.normal.x),h.voxel[1]+Math.round(h.normal.y),h.voxel[2]+Math.round(h.normal.z)];
  return [Math.floor(q.x/VS),Math.floor(q.y/VH),Math.floor(q.z/VS)];
}
function voxelFree(v){
  if(v[1]>=WH) return false; if(getVoxel(v[0],v[1],v[2])) return false;
  for(var x=0;x<VS;x++) for(var z=0;z<VS;z++) for(var y=0;y<VPL;y++) if(occ.has(key(v[0]*VS+x,v[1]*VPL+y,v[2]*VS+z))) return false;
  var minx=v[0]*VS, maxx=minx+VS, miny=v[1]*VH, maxy=miny+VH, minz=v[2]*VS, maxz=minz+VS;
  function ov(px,py,pz,hw,hh,hd){ return px+hw>minx&&px-hw<maxx&&pz+hd>minz&&pz-hd<maxz&&py+hh>miny&&py<maxy; }
  if(hero.obj&&hero.obj.visible&&ov(hero.pos.x,hero.pos.y,hero.pos.z,hero.HW,hero.HH,hero.HD)) return false;
  for(var i=0;i<animals.length;i++){ var a=animals[i]; if(ov(a.x,a.y,a.z,0.5,a.h,0.5)) return false; }
  return true;
}

/* ================= 整組（樣板）工具 ================= */
function stampOf(list){
  var mx=1e9,my=1e9,mz=1e9,Mx=-1e9,My=-1e9,Mz=-1e9;
  list.forEach(function(p){ var dm=dims(DEF[p.t],p.r); mx=Math.min(mx,p.x); my=Math.min(my,p.y); mz=Math.min(mz,p.z); Mx=Math.max(Mx,p.x+dm[0]); My=Math.max(My,p.y+DEF[p.t].h); Mz=Math.max(Mz,p.z+dm[1]); });
  return {items:list.map(function(p){ return {t:p.t,dx:p.x-mx,dy:p.y-my,dz:p.z-mz,r:p.r,c:p.c,m:p.m,txt:p.txt,ex:p.ex?JSON.parse(JSON.stringify(p.ex)):undefined,on:p.on,vhp:p.vhp}; }),W:Mx-mx,D:Mz-mz,H:My-my,ox:mx,oy:my,oz:mz,ver:Math.random()};
}
function stampRot(st){
  st.items.forEach(function(it){ var dm=dims(DEF[it.t],it.r), cx=it.dx+dm[0]/2, cz=it.dz+dm[1]/2, ncx=cz, ncz=st.W-cx; it.r=(it.r+1)%4; var nd=dims(DEF[it.t],it.r); it.dx=Math.round(ncx-nd[0]/2); it.dz=Math.round(ncz-nd[1]/2); });
  if(st.animals) st.animals.forEach(function(an){ var cx=an[1], cz=an[3]; an[1]=cz; an[3]=st.W-cx; });
  var w=st.W; st.W=st.D; st.D=w; st.ver=Math.random();
}
function stampFits(st,x,y,z){ for(var i=0;i<st.items.length;i++){ var it=st.items[i]; if(!fits(it.t,x+it.dx,y+it.dy,z+it.dz,it.r)) return false; } return true; }
function stampPlace(st,x,y,z){ var ids=[]; st.items.forEach(function(it){ var p={t:it.t,x:x+it.dx,y:y+it.dy,z:z+it.dz,r:it.r,c:it.c,m:it.m,txt:it.txt,ex:it.ex?JSON.parse(JSON.stringify(it.ex)):undefined,on:it.on,vhp:it.vhp}; if(it.id!==undefined) p.id=it.id; if(addPiece(p,true)) ids.push(p.id); }); changed(); return ids; }
function stampPlacement(h,st){ return basePlacement(h,st.W,st.D,st.H,function(x,y,z){ return stampFits(st,x,y,z); }); }
function stampGhostBuilder(st){ return function(){ var g=new T.Group(); st.items.slice(0,500).forEach(function(it){ var o=buildObj(it.t,GM,null); placeObj(o,it.t,it.dx,it.dy,it.dz,it.r); g.add(o); }); return g; }; }
var DIRS=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
function connected(id,forVeh,limit){
  limit=limit||4000; var seen=new Set([id]), q=[id];
  while(q.length){
    var cid=q.shift(), p=pieces.get(cid), root=forVeh&&DEF[p.t].root;
    var cs=cellsOf(p.t,p.x,p.y,p.z,p.r);
    for(var i=0;i<cs.length;i++) for(var d=0;d<6;d++){
      if(root&&DIRS[d][1]<0) continue;
      var o=occ.get(key(cs[i][0]+DIRS[d][0],cs[i][1]+DIRS[d][1],cs[i][2]+DIRS[d][2]));
      if(o===undefined||seen.has(o)) continue;
      if(forVeh){ var op=pieces.get(o), od=DEF[op.t]; if(op.t==='ROAD'||op.t==='ROADX'||(typeof ROADP!=='undefined'&&ROADP[op.t])||op.t==='PIER'||op.t==='GUARDR'||op.t==='TLIGHT'||op.t==='TTRAILER'||(od.w*od.d>=36&&od.h<=1)) continue; if(DIRS[d][1]<0&&!od.root&&voxAtPlate(op.x,op.y-1,op.z)&&!(op.y<S.wl)) continue; }
      seen.add(o); q.push(o); if(seen.size>limit) return null;
    }
  }
  return Array.from(seen);
}

/* ================= 動物 ================= */
function box(w,h,d,col,x,y,z){ var m=new T.Mesh(new T.BoxGeometry(w,h,d),SM({color:col,roughness:0.7})); m.position.set(x,y,z); m.castShadow=true; return m; }
var ANIM={
  cat:{body:[0.55,0.5,1.0,0xf0a040],legH:0.4,legW:0.14,legs:4,head:[0.55,0xf0a040],ears:'tri',tail:[0.1,0.7,0.1,0xd08030,'up'],eye:0x225522,spd:1.4},
  dog:{body:[0.7,0.62,1.3,0xb07840],legH:0.5,legW:0.18,legs:4,head:[0.6,0xb07840],snout:[0.32,0.26,0.3,0xc89060],ears:'flap',earc:0x6a4524,tail:[0.12,0.5,0.12,0x8a5a30,'up'],spd:1.8},
  chicken:{body:[0.45,0.45,0.55,0xffffff],legH:0.32,legW:0.07,legs:2,legc:0xff9a20,head:[0.32,0xffffff],beak:0xffb020,comb:0xe02020,spd:1.0},
  pig:{body:[0.85,0.75,1.3,0xf5a5b5],legH:0.35,legW:0.2,legs:4,head:[0.62,0xf5a5b5],snout:[0.34,0.26,0.12,0xf08aa0],ears:'tri',earc:0xe88aa0,spd:1.0},
  cow:{body:[1.1,1.0,1.9,0xffffff],legH:0.85,legW:0.25,legs:4,head:[0.75,0xffffff],snout:[0.5,0.32,0.2,0xf5b5c0],horns:true,spots:0x222222,tail:[0.08,0.8,0.08,0x222222,'down'],spd:0.8},
  sheep:{body:[0.95,0.85,1.3,0xf4f4ee],wool:true,legH:0.5,legW:0.16,legs:4,legc:0x333333,head:[0.45,0x333333],ears:'flap',earc:0x333333,spd:0.9},
  duck:{body:[0.45,0.42,0.7,0xffd23a],legH:0.2,legW:0.07,legs:2,legc:0xff8a20,head:[0.32,0xffd23a],beak:0xff8a20,spd:0.9,swim:true},
  rabbit:{body:[0.5,0.45,0.75,0xe8e2da],legH:0.2,legW:0.12,legs:4,head:[0.42,0xe8e2da],ears:'long',earc:0xe8e2da,tail:[0.18,0.18,0.18,0xffffff,'puff'],spd:1.6}
};
function buildAnimal(kind){
  var s=ANIM[kind], g=new T.Group(), b=s.body, legs=[], lc=s.legc||b[3];
  var by=s.legH+b[1]/2;
  if(s.wool){ var wm=SM({color:b[3],roughness:1}); [[0,0,0,0.55],[0.25,0.1,0.35,0.42],[-0.25,0.1,0.35,0.42],[0.25,0.1,-0.35,0.42],[-0.25,0.1,-0.35,0.42],[0,0.25,0,0.45]].forEach(function(a){ var m=new T.Mesh(new T.DodecahedronGeometry(a[3],0),wm); m.position.set(a[0],by+a[1],a[2]); m.castShadow=true; g.add(m); }); }
  else g.add(box(b[0],b[1],b[2],b[3],0,by,0));
  if(s.spots){ g.add(box(b[0]+0.02,0.4,0.5,s.spots,0,by+0.15,0.3)); g.add(box(0.5,0.35,0.4,s.spots,b[0]/2-0.2,by-0.05,-0.5)); }
  var hs=s.head[0], hy=by+b[1]*0.35, hz=b[2]/2+hs*0.3, head=new T.Group(); head.position.set(0,hy,hz); g.add(head);
  head.add(box(hs,hs,hs,s.head[1],0,hs*0.3,hs*0.2));
  var ey=hs*0.42, ez=hs*0.71;
  head.add(box(hs*0.14,hs*0.14,0.02,s.eye||0x111111,-hs*0.25,ey,ez)); head.add(box(hs*0.14,hs*0.14,0.02,s.eye||0x111111,hs*0.25,ey,ez));
  if(s.snout) head.add(box(s.snout[0],s.snout[1],s.snout[2],s.snout[3],0,hs*0.15,hs*0.7+s.snout[2]/2));
  if(s.beak) head.add(box(hs*0.4,hs*0.22,hs*0.4,s.beak,0,hs*0.22,hs*0.85));
  if(s.comb) head.add(box(hs*0.12,hs*0.3,hs*0.5,s.comb,0,hs*0.9,hs*0.2));
  if(s.ears==='tri'){ [-1,1].forEach(function(sd){ var c=new T.Mesh(new T.ConeGeometry(hs*0.18,hs*0.35,4),SM({color:s.earc||s.head[1],roughness:0.7})); c.position.set(sd*hs*0.3,hs*0.95,hs*0.1); c.rotation.y=Math.PI/4; g.add(c); head.add(c); }); }
  if(s.ears==='flap'){ [-1,1].forEach(function(sd){ head.add(box(hs*0.15,hs*0.5,hs*0.35,s.earc,sd*hs*0.55,hs*0.35,hs*0.1)); }); }
  if(s.ears==='long'){ [-1,1].forEach(function(sd){ head.add(box(hs*0.18,hs*1.1,hs*0.12,s.earc,sd*hs*0.22,hs*1.2,0)); }); }
  if(s.horns){ [-1,1].forEach(function(sd){ head.add(box(0.1,0.25,0.1,0xeee8d0,sd*hs*0.4,hs*0.9,hs*0.1)); }); }
  if(s.tail){ var t=s.tail, tm=box(t[0],t[1],t[2],t[3],0,0,0); if(t[4]==='up'){ tm.position.set(0,by+b[1]*0.3+t[1]/2,-b[2]/2-0.02); tm.rotation.x=-0.5; } else if(t[4]==='down'){ tm.position.set(0,by-t[1]/2+b[1]*0.3,-b[2]/2-0.03); } else { tm.position.set(0,by+0.05,-b[2]/2-0.06); } g.add(tm); }
  var lx=b[0]/2-s.legW/2-0.02, lz=b[2]/2-s.legW/2-0.05, pos=s.legs===4?[[-lx,lz],[lx,lz],[-lx,-lz],[lx,-lz]]:[[-0.1,0.05],[0.1,0.05]];
  pos.forEach(function(p,i){ var pv=new T.Group(); pv.position.set(p[0],s.legH,p[1]); var l=box(s.legW,s.legH,s.legW,lc,0,-s.legH/2,0); pv.add(l); g.add(pv); legs.push(pv); });
  return {obj:g,legs:legs,h:by+b[1]/2+hs,spd:s.spd,head:head};
}
function groundAt(x,z,yFrom){ var cx=Math.floor(x), cz=Math.floor(z), c0=Math.floor((yFrom+0.45)/PH), lo=Math.min(-1,c0-420); for(var cy=c0;cy>=lo;cy--) if(isSolid(cx,cy,cz)) return (cy+1)*PH; return yFrom>0?0:lo*PH; }
function addAnimal(kind,x,y,z,yaw){
  var b=buildAnimal(kind), a={id:nextAid++,kind:kind,obj:b.obj,legs:b.legs,h:b.h,spd:b.spd,x:x,y:y,z:z,yaw:yaw===undefined?Math.random()*6.28:yaw,timer:Math.random()*2,moving:false,ph:Math.random()*6};
  a.obj.traverse(function(o){ o.userData.aid=a.id; if(o.isMesh) pickables.push(o); });
  a.obj.position.set(x,y,z); a.obj.rotation.y=a.yaw; scene.add(a.obj); animals.push(a); return a;
}
function removeAnimal(aid){ var i=animals.findIndex(function(a){ return a.id===aid; }); if(i<0) return; scene.remove(animals[i].obj); animals.splice(i,1); pickables=pickables.filter(function(o){ return o.userData.aid!==aid; }); }
function animalUpdate(a,dt){
  if(Math.abs(a.x-focus.x)>150||Math.abs(a.z-focus.z)>150) return;
  a.timer-=dt; if(a.flee>0){ a.flee-=dt; a.moving=true; }
  if(a.timer<0){ a.moving=Math.random()<0.6; if(a.moving) a.yaw+=(Math.random()-0.5)*2.2; a.timer=1.2+Math.random()*3; }
  var wl=waterAt(a.x,a.z)?S.wl*PH:-1e9;
  if(a.moving){
    var sp=a.spd*(a.flee>0?2.4:1), nx=a.x+Math.sin(a.yaw)*sp*dt, nz=a.z+Math.cos(a.yaw)*sp*dt, g=groundAt(nx,nz,a.y+VH), blocked=false;
    if(g>a.y+VH+0.05) blocked=true;
    else { var base=Math.max(g,a.y); for(var cy=Math.floor((base+0.05)/PH);cy<=Math.floor((base+Math.min(a.h,1.6))/PH);cy++) if(isSolid(Math.floor(nx),cy,Math.floor(nz))){ blocked=true; break; } }
    if(blocked){ a.yaw+=Math.PI*(0.5+Math.random()*0.8); a.timer=0.6+Math.random(); }
    else { a.x=nx; a.z=nz; }
    a.ph+=dt*a.spd*7;
  }
  var gy=groundAt(a.x,a.z,a.y);
  if(wl>gy+0.1) gy=wl-(ANIM[a.kind].swim?0.15:0.45);
  if(a.y>gy) a.y=Math.max(gy,a.y-dt*8); else a.y=gy;
  var sw=a.moving?Math.sin(a.ph)*0.6:0;
  a.legs.forEach(function(l,i){ l.rotation.x=(i%2===(i<2?0:1)?sw:-sw); });
  a.obj.position.set(a.x,a.y+(a.moving?Math.abs(Math.sin(a.ph))*0.04:0),a.z);
  var dy=((a.yaw-a.obj.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI; a.obj.rotation.y+=dy*Math.min(1,dt*6);
}

/* ================= 角色 ================= */
var hero={pos:new V3(0,40,0),hp:20,food:20,exh:0,inv:0,regenT:0,starveT:0,fallTop:null,spawn:null,vy:0,ground:false,yaw:0,walkT:0,obj:null,HW:0.55,HD:0.45,HH:4.3};
function buildHero(si){
  var st=STYLES[si]||STYLES[0], g=new T.Group();
  function part(w,h,d,col,x,y,z){ var m=new T.Mesh(new T.BoxGeometry(w,h,d),SM({color:col,roughness:0.5})); m.position.set(x,y,z); m.castShadow=true; return m; }
  var hip=new T.Group(); hip.position.y=1.6; g.add(hip);
  var legL=new T.Group(), legR=new T.Group(); legL.position.x=-0.3; legR.position.x=0.3; hip.add(legL); hip.add(legR);
  [legL,legR].forEach(function(l){ l.add(part(0.55,1.6,0.62,st.pants,0,-0.8,0)); l.add(part(0.58,0.3,0.75,0x3a2a1c,0,-1.48,0.06)); });
  g.add(part(1.35,1.4,0.75,st.shirt,0,2.3,0)); g.add(part(1.38,0.18,0.78,0x3a2a1c,0,1.68,0));
  var armL=new T.Group(), armR=new T.Group(); armL.position.set(-0.88,2.9,0); armR.position.set(0.88,2.9,0); g.add(armL); g.add(armR);
  [armL,armR].forEach(function(a){ a.add(part(0.38,1.25,0.45,st.shirt,0,-0.55,0)); a.add(part(0.36,0.3,0.42,0xffd2a8,0,-1.25,0)); });
  var fc=document.createElement('canvas'); fc.width=fc.height=64; var x=fc.getContext('2d'); x.fillStyle='#ffd2a8'; x.fillRect(0,0,64,64); x.fillStyle='#222'; x.beginPath(); x.arc(21,28,4.5,0,7); x.arc(43,28,4.5,0,7); x.fill(); x.strokeStyle='#222'; x.lineWidth=3; x.beginPath(); x.arc(32,36,12,0.25*Math.PI,0.75*Math.PI); x.stroke(); x.fillStyle='rgba(255,120,120,.5)'; x.beginPath(); x.arc(14,40,5,0,7); x.arc(50,40,5,0,7); x.fill();
  var skin=SM({color:0xffd2a8,roughness:0.6}), face=SM({map:new T.CanvasTexture(fc),roughness:0.6});
  var head=new T.Mesh(new T.BoxGeometry(0.95,0.95,0.95),[skin,skin,skin,skin,face,skin]); head.position.y=3.5; head.castShadow=true; g.add(head);
  var hm=SM({color:st.hc,roughness:0.4});
  if(st.hat==='helmet'){ var h1=new T.Mesh(new T.SphereGeometry(0.6,16,8,0,Math.PI*2,0,Math.PI/2),hm); h1.position.y=3.92; g.add(h1); var b1=new T.Mesh(new T.CylinderGeometry(0.72,0.72,0.08,18),hm); b1.position.set(0,3.95,0.08); g.add(b1); }
  else if(st.hat==='cap'){ g.add(part(1.0,0.3,1.0,st.hc,0,4.08,0)); g.add(part(0.9,0.06,0.5,st.hc,0,3.95,0.65)); g.add(part(0.3,0.2,0.04,0xffcf33,0,4.1,0.51)); }
  else if(st.hat==='chef'){ var c1=new T.Mesh(new T.CylinderGeometry(0.5,0.45,0.7,16),hm); c1.position.y=4.3; g.add(c1); var c2=new T.Mesh(new T.SphereGeometry(0.55,14,8),hm); c2.position.y=4.7; c2.scale.y=0.6; g.add(c2); }
  else if(st.hat==='straw'){ var s1=new T.Mesh(new T.CylinderGeometry(0.42,0.5,0.4,16),hm); s1.position.y=4.15; g.add(s1); var s2=new T.Mesh(new T.CylinderGeometry(1.0,1.0,0.06,20),hm); s2.position.y=3.98; g.add(s2); }
  else if(st.hat==='space'){ var sp=new T.Mesh(new T.SphereGeometry(0.78,18,12),SM({color:0xbfe6ff,transparent:true,opacity:0.35,roughness:0.05})); sp.position.y=3.55; g.add(sp); g.add(part(0.9,0.9,0.4,0xdddddd,0,2.4,-0.55)); }
  else { g.add(part(1.0,0.25,1.0,st.hc,0,4.05,-0.02)); g.add(part(1.0,0.5,0.2,st.hc,0,3.75,-0.45)); }
  g.userData={legL:legL,legR:legR,armL:armL,armR:armR};
  return g;
}
function setStyle(i){ S.style=i; var vis=hero.obj?hero.obj.visible:false, par=hero.obj?hero.obj.parent:null, p=hero.obj?hero.obj.position.clone():null, r=hero.obj?hero.obj.rotation.y:0; if(hero.obj&&par) par.remove(hero.obj); hero.obj=buildHero(i); hero.obj.visible=vis; if(par){ par.add(hero.obj); hero.obj.position.copy(p); hero.obj.rotation.y=r; } else scene.add(hero.obj); $$('.bkg-styles button').forEach(function(b,j){ b.classList.toggle('on',j===i); }); if(S.driving) sitPose(true); if(typeof armorVisual==='function'&&hero.armor) armorVisual(); try{ localStorage.setItem(LS+'style',String(i)); }catch(e){ bkgErr(e,'v9_js4'); } }
hero.obj=buildHero(0); hero.obj.visible=false; scene.add(hero.obj);
function sitPose(on){ var u=hero.obj.userData; u.legL.rotation.x=u.legR.rotation.x=on?-1.45:0; u.armL.rotation.x=u.armR.rotation.x=on?-1.0:0; }
/* v37：舊版 heroSolid 已移除（由後面的同名新版取代） */
function onLadder(px,py,pz){ for(var dx=-1;dx<=1;dx++) for(var dz=-1;dz<=1;dz++){ var o=occLadder(Math.floor(px+dx*0.7),Math.floor(py/PH)+1,Math.floor(pz+dz*0.7)); if(o) return true; } return false; }
var ladderCells=new Map();
function occLadder(x,y,z){ return ladderCells.has(key(x,y,z)); }
function rebuildLadders(){ ladderCells.clear(); pieces.forEach(function(p){ if(p.t!=='LADDER') return; var def=DEF[p.t], dm=dims(def,p.r); for(var i=0;i<dm[0];i++) for(var j=0;j<dm[1];j++) for(var y=0;y<def.h;y++) ladderCells.set(key(p.x+i,p.y+y,p.z+j),1); }); }
function spawnHeroAt(px,pz,py){
  if(py===undefined||py===null) py=Math.max(0,groundAt(px,pz,MAXY*PH)); getChunk(Math.floor(px/VS/CH),Math.floor(pz/VS/CH));
  while(heroSolid(px,py,pz)&&py<MAXY*PH) py+=PH;
  hero.pos.set(px,py,pz); hero.vy=0; hero.obj.visible=true;
  if(hero.obj.parent!==scene){ if(hero.obj.parent) hero.obj.parent.remove(hero.obj); scene.add(hero.obj); }
  sitPose(false);
}
var keys={}, joy={x:0,y:0}, jumpReq=false, liftBtn=0, sprintBtn=false;
function inputAxes(){ var f=0,s=0; if(keys.KeyW||keys.ArrowUp) f+=1; if(keys.KeyS||keys.ArrowDown) f-=1; if(keys.KeyD||keys.ArrowRight) s+=1; if(keys.KeyA||keys.ArrowLeft) s-=1; f+=-joy.y; s+=joy.x; return [Math.max(-1,Math.min(1,f)),Math.max(-1,Math.min(1,s))]; }
/* v37：舊版 heroUpdate 已移除（由後面的同名新版取代） */
var nearSeat=null, seatScanT=0;
function scanSeat(dt){
  seatScanT-=dt; if(seatScanT>0) return; seatScanT=0.2; var best=null, bd=4.6;
  pieces.forEach(function(p){ var df=DEF[p.t]; if(!df||!df.seat) return; var dm=dims(df,p.r), cx=p.x+dm[0]/2, cz=p.z+dm[1]/2, d=Math.hypot(cx-hero.pos.x,cz-hero.pos.z)-Math.max(0,Math.max(dm[0],dm[1])/2-1), dyv=Math.abs(p.y*PH-hero.pos.y); if(d<bd&&dyv<3.4){ bd=d; best=p.id; } });
  nearSeat=best; root.classList.toggle('bkg-canenter',!!best&&S.walking&&!S.driving);
}
function setWalking(on){
  S.walking=on; root.classList.toggle('bkg-walking',on&&!S.driving);
  if(on){ cancelPending(); hideHover(); spawnHeroAt(cam.target.x,cam.target.z); rebuildLadders(); if(cam.radius>30) cam.radius=18; cam.phi=Math.min(cam.phi,1.2); if(S.mode!=='survival') toast('角色模式：WASD／搖桿移動，空白鍵跳，F 飛行，靠近駕駛座按 E 開車'); }
  else { hero.obj.visible=false; root.classList.remove('bkg-canenter'); pieces.forEach(function(p){ var pv=p.obj&&p.obj.userData.pivot; if(pv&&!DEF[p.t].hyd){ pv.rotation.y=0; pv.position.y=0; } }); }
  if(typeof renderWeap==='function') renderWeap();
  $$('[data-tool]').forEach(function(b){ b.classList.toggle('on',on?b.dataset.tool==='walk':b.dataset.tool===S.tool); });
  renderOpts();
}

/* ================= 載具 ================= */
function enterVehicle(seatId){
  if(!pieces.has(seatId)) return;
  var comp=connected(seatId,true,700);
  if(!comp){ toast('載具太大，或和地面建築連在一起了'); snd('err'); return; }
  var list=comp.map(function(id){ return pieces.get(id); }), seat=pieces.get(seatId), cls='land', hasEng=false;
  list.forEach(function(p){ var e=DEF[p.t].engine; if(e){ hasEng=true; if(e==='air') cls='air'; else if(e==='sea'&&cls!=='air') cls='sea'; } });
  pushHist();
  var ox=seat.x, oz=seat.z, oy=1e9; list.forEach(function(p){ oy=Math.min(oy,p.y); });
  var bb={minx:1e9,maxx:-1e9,minz:1e9,maxz:-1e9,H:0}, items=[];
  list.forEach(function(p){ var def=DEF[p.t], dm=dims(def,p.r), cx=p.x+dm[0]/2-ox, cz=p.z+dm[1]/2-oz; items.push({t:p.t,r:p.r,c:p.c,m:p.m,txt:p.txt,ex:p.ex?JSON.parse(JSON.stringify(p.ex)):undefined,on:p.on,vhp:p.vhp,id:p.id,rx:cx,rz:cz,ry:p.y-oy});
    bb.minx=Math.min(bb.minx,cx-dm[0]/2); bb.maxx=Math.max(bb.maxx,cx+dm[0]/2); bb.minz=Math.min(bb.minz,cz-dm[1]/2); bb.maxz=Math.max(bb.maxz,cz+dm[1]/2); bb.H=Math.max(bb.H,(p.y-oy+def.h)*PH); });
  var orig=list.map(function(p){ var d=pdata(p); d.id=p.id; return d; });
  list.forEach(function(p){ removePiece(p.id,true); });
  var g=new T.Group(); g.position.set(ox,oy*PH,oz); var tg=new T.Group(); g.add(tg); var spins=[], seatItem=null;
  items.forEach(function(it){ var o=buildObj(it.t,matsFor(it),it); o.position.set(it.rx,it.ry*PH,it.rz); o.rotation.y=it.r*Math.PI/2; o.traverse(function(m){ if(m.isMesh){ m.castShadow=true; } }); tg.add(o); it.obj=o; if(o.userData.spins) o.userData.spins.forEach(function(s){ spins.push(s); }); if(it.id===seatId) seatItem=it; });
  scene.add(g);
  var h0=seat.r*Math.PI/2, f0x=Math.sin(h0), f0z=Math.cos(h0), cmx=(bb.minx+bb.maxx)/2, cmz=(bb.minz+bb.maxz)/2, along=Math.abs(f0x)>0.5?(bb.maxx-bb.minx):(bb.maxz-bb.minz), vmax=99, vacc=99, tank=false;
  items.forEach(function(it){ var df=DEF[it.t]; if(df.vmax) vmax=Math.min(vmax,df.vmax); if(df.vacc) vacc=Math.min(vacc,df.vacc); if(df.tank) tank=true;
    if(it.obj.userData.spins) it.obj.userData.spins.forEach(function(sp){ if(sp.kind!=='wheel'||!sp.sg) return; var a=it.r*Math.PI/2, c=sp.c||[0,0,0], wx=it.rx+c[0]*Math.cos(a)+c[2]*Math.sin(a), wz=it.rz-c[0]*Math.sin(a)+c[2]*Math.cos(a); sp.st=sp.steer!==false&&((wx-cmx)*f0x+(wz-cmz)*f0z)>along*0.18; }); });
  veh={items:items,g:g,tg:tg,pos:new V3(ox,oy*PH,oz),yaw:0,h0:h0,seatId:seatId,vmax:vmax<99?vmax:0,vacc:vacc<99?vacc:0,tank:tank,turnK:Math.max(0.5,Math.min(1,10/Math.max(1,along))),steer:0,speed:0,vy:0,cls:cls,hasEng:hasEng,bb:bb,spins:spins,orig:orig,t:0,hp:items.some(function(it){ return it.ex&&it.ex.mw; })?Math.min(seat.vhp!==undefined?seat.vhp:100,8):(seat.vhp!==undefined?seat.vhp:100),pitch:0,roll:0,smokeT:0,shake:0,crashCd:0};
  veh.heli=cls==='air'&&items.some(function(it){ return it.t==='ROTOR'; });
  $('.bkg-vhp').style.display='block'; updVhp(); updLightBtn(); $('.bkg-equipbtn').style.display=vehHasEquip()?'':'none';
  if(hero.obj.parent) hero.obj.parent.remove(hero.obj); tg.add(hero.obj); hero.obj.visible=true;
  var sP=DEF[seatItem.t].seatPos||[0,0.35,-0.15], hc=Math.cos(veh.h0), hs=Math.sin(veh.h0); hero.obj.position.set(seatItem.rx+sP[0]*hc+sP[2]*hs,seatItem.ry*PH+sP[1],seatItem.rz-sP[0]*hs+sP[2]*hc); hero.obj.rotation.y=veh.h0; sitPose(true);
  S.driving=true; root.classList.remove('bkg-walking','bkg-canenter'); root.classList.add('bkg-driving'); root.classList.toggle('bkg-air',cls==='air');
  if(cls==='sea'&&!S.water){ setWater(true); toast('船需要水面，已開啟水面'); }
  else if(veh.hp<=15) toast('\uD83D\uDEAB 這台車壞了，修好才能開（\uD83D\uDD27 修理／修車師傅）');
  else toast(cls==='air'?(veh.heli?'\uD83D\uDE81 起飛！▲▼／空白鍵與 Shift 自由升降，放開就停在空中':'✈\uFE0F 先加速滑行，再按 ▲／空白鍵拉起；▼／Shift 下降'):cls==='sea'?'出航！':'出發！'+(hasEng?'':'（沒有引擎，速度很慢）'));
  if(cls==='sea'&&waterAt(veh.pos.x,veh.pos.z)&&veh.pos.y<S.wl*PH-0.5) veh.pos.y=S.wl*PH-0.45;
  var sz=Math.max(bb.maxx-bb.minx,bb.maxz-bb.minz); cam.radius=Math.max(14,sz*2.4); cam.phi=1.15;
  engineSound(true); snd('pick'); ach('drive');
}
function vehSamples(px,pz,yaw,cb){
  var b=veh.bb, c=Math.cos(yaw), s=Math.sin(yaw), nx=Math.max(1,Math.ceil((b.maxx-b.minx)/0.9)), nz=Math.max(1,Math.ceil((b.maxz-b.minz)/0.9));
  for(var i=0;i<=nx;i++) for(var j=0;j<=nz;j++){ var lx=b.minx+0.25+(b.maxx-b.minx-0.5)*i/nx, lz=b.minz+0.25+(b.maxz-b.minz-0.5)*j/nz; if(cb(px+lx*c+lz*s,pz-lx*s+lz*c)) return true; }
  return false;
}
var SOFT={FLOWER:1,GRASS:1,BUSH:1,TCONE:1,MUSH:1,FLOWERBED:1,TORCH:1};
function vsolid(cx,cy,cz){ if(cy<0) return true; var t=voxAtPlate(cx,cy,cz); if(t) return t!==6; var o=occ.get(key(cx,cy,cz)); if(o===undefined) return false; var p=pieces.get(o); return !(p&&SOFT[p.t]); }
function vGroundAt(x,z,yFrom){ var cx=Math.floor(x), cz=Math.floor(z); for(var cy=Math.floor((yFrom+0.45)/PH);cy>=0;cy--) if(vsolid(cx,cy,cz)) return (cy+1)*PH; return 0; }
function vehHits(px,py,pz,yaw,clear){
  return vehSamples(px,pz,yaw,function(wx,wz){ var cx=Math.floor(wx), cz=Math.floor(wz); for(var cy=Math.floor((py+clear)/PH);cy<=Math.floor((py+veh.bb.H-0.05)/PH);cy++) if(vsolid(cx,cy,cz)) return true; return false; });
}
function vGroundVox(x,z,yFrom){ var cx=Math.floor(x), cz=Math.floor(z); for(var cy=Math.floor((yFrom+0.45)/PH);cy>=0;cy--){ var t=voxAtPlate(cx,cy,cz); if(t&&t!==6) return (cy+1)*PH; } return 0; }
function vehGroundVox(px,py,pz,yaw){ var g=0; vehSamples(px,pz,yaw,function(wx,wz){ g=Math.max(g,vGroundVox(wx,wz,py)); return false; }); return g; }
/* 車子只能爬上一格方塊的高度；積木（別的車、殘骸、家具）超過 1 個高度就當成障礙，不會再爬到車頂上卡住 */
function vehStepBad(x,y,z,yaw,g){ return g>y+1.0&&g>vehGroundVox(x,y+VH+0.2,z,yaw)+0.05; }
function vehHitN(px,py,pz,yaw,clear){ var n=0; vehSamples(px,pz,yaw,function(wx,wz){ var cx=Math.floor(wx), cz=Math.floor(wz); for(var cy=Math.floor((py+clear)/PH);cy<=Math.floor((py+veh.bb.H-0.05)/PH);cy++) if(vsolid(cx,cy,cz)) n++; return false; }); return n; }
function vehFreeAt(x,y,z,yaw,needTurn,flat){ var CL=VH+0.2, g=vehGround(x,y+CL,z,yaw); if(g>y+CL||vehStepBad(x,y,z,yaw,g)) return null; var yy=Math.max(y,g); if(flat&&yy>y+1.0) return null; if(vehHitN(x,yy,z,yaw,0.35)) return null; if(needTurn&&(vehHitN(x,yy,z,yaw+0.35,0.45)||vehHitN(x,yy,z,yaw-0.35,0.45))) return null; return yy; }
/* 卡進東西裡時，找最近的空位把車移出來；找不到就往上抬 */
function vehRescue(v,maxR,needTurn,noLift){ var P=v.pos; for(var pass=0;pass<2;pass++) for(var r=0.5;r<=maxR;r+=0.5){ var n=Math.max(8,Math.round(r*5)); for(var k=0;k<n;k++){ var a=k/n*Math.PI*2, x=P.x+Math.sin(a)*r, z=P.z+Math.cos(a)*r, y=vehFreeAt(x,P.y,z,v.yaw,needTurn,pass===0); if(y!==null){ P.x=x; P.z=z; P.y=y; v.vy=0; return true; } } }
  if(noLift) return false; for(var dy=1;dy<=16;dy++){ var yy=P.y+dy*VH; if(vehHitN(P.x,yy,P.z,v.yaw,0.05)===0){ P.y=yy; v.vy=0; return true; } } return false; }
function vehCanEscape(v){ var P=v.pos, A=v.yaw+v.h0, CL=VH+0.2; for(var sg=-1;sg<=1;sg+=2){ var tx=P.x+Math.sin(A)*0.5*sg, tz=P.z+Math.cos(A)*0.5*sg, g=vehGround(tx,P.y+CL,tz,v.yaw); if(g>P.y+CL||vehStepBad(tx,P.y,tz,v.yaw,g)) continue; if(vehHitN(tx,Math.max(P.y,g),tz,v.yaw,0.35)===0) return true; } return false; }
function vehUnstuck(){ var v=veh; if(!v) return; if(vehRescue(v,12,true)){ v.speed=0; v.ovT=0; puff(v.pos.x,v.pos.y+1,v.pos.z,0xdddddd,0.8,2); snd('pick'); toast('\uD83C\uDD98 已把車子移到空曠處'); } else toast('附近找不到空位，試試倒車或下車'); }
function vehGround(px,py,pz,yaw){ var g=0; vehSamples(px,pz,yaw,function(wx,wz){ g=Math.max(g,vGroundAt(wx,wz,py)); return false; }); return g; }
/* ---- 載具損毀 ---- */
var debris=[], puffs=[], puffGeo=new T.SphereGeometry(0.5,8,6);
var CORE={SEAT:1,ENGINE:1,CAR:1,WHEEL:1,WHEELS:1,ROTOR:1,PROP:1,BOATENG:1,HULL:1};
function updVhp(){ var v=veh; if(!v) return; var e=$('.bkg-vhp i'); e.style.width=Math.max(0,v.hp)+'%'; e.style.background=v.hp>60?'#4cd964':v.hp>30?'#ffcc00':'#ff3b30'; }
function toDebris(o,vel,it){ if(it){ pieceBody(o,it,vel); return; } o.updateMatrixWorld(true); var m=new T.Matrix4().copy(o.matrixWorld); if(o.parent) o.parent.remove(o); m.decompose(o.position,o.quaternion,o.scale); scene.add(o); debris.push({o:o,v:vel,w:new V3((Math.random()-.5)*6,(Math.random()-.5)*6,(Math.random()-.5)*6),t:0}); }
function detachParts(n,dir){
  var v=veh, cand=v.items.filter(function(it){ return !CORE[it.t]&&!DEF[it.t].core&&it.obj; });
  for(var i=0;i<n&&cand.length;i++){ var k=Math.floor(Math.random()*cand.length), it=cand.splice(k,1)[0];
    v.items.splice(v.items.indexOf(it),1); v.orig=v.orig.filter(function(q){ return q.id!==it.id; });
    toDebris(it.obj,new V3(dir.x*6+(Math.random()-.5)*8,6+Math.random()*6,dir.z*6+(Math.random()-.5)*8),it); }
}
function puff(x,y,z,col,sz,up){ var m=new T.Mesh(puffGeo,new T.MeshBasicMaterial({color:col,transparent:true,opacity:0.7,depthWrite:false})); m.position.set(x,y,z); m.scale.setScalar(sz); scene.add(m); puffs.push({m:m,t:0,up:up||2,life:1.2+Math.random()*0.6,sz:sz}); }
function fxUpdate(dt){
  for(var i=debris.length-1;i>=0;i--){ var d=debris[i]; d.t+=dt; d.v.y-=25*dt; d.o.position.addScaledVector(d.v,dt); d.o.rotation.x+=d.w.x*dt; d.o.rotation.y+=d.w.y*dt; d.o.rotation.z+=d.w.z*dt;
    var g=groundAt(d.o.position.x,d.o.position.z,d.o.position.y+1); if(d.o.position.y<g){ d.o.position.y=g; d.v.multiplyScalar(0.3); d.v.y=Math.abs(d.v.y)*0.3; d.w.multiplyScalar(0.5); }
    if(d.t>3){ d.o.scale.multiplyScalar(Math.pow(0.02,dt)); } if(d.t>4.5){ scene.remove(d.o); debris.splice(i,1); } }
  for(var j=puffs.length-1;j>=0;j--){ var p=puffs[j]; p.t+=dt; p.m.position.y+=p.up*dt; p.m.scale.setScalar(p.sz*(1+p.t*1.5)); p.m.material.opacity=Math.max(0,0.7*(1-p.t/p.life)); if(p.t>p.life){ scene.remove(p.m); p.m.material.dispose(); puffs.splice(j,1); } }
}
function crash(impact,dir){
  var v=veh; if(!v||v.crashCd>0) return; v.crashCd=0.35;
  var dmg=Math.max(0,(impact-4.5)*6); if(dmg<=0){ snd('bump'); return; } ach('crash');
  v.hp-=dmg; v.shake=Math.min(0.6,impact*0.04); snd('crash'); buzz(60); updVhp(); dentVehicle(v,dir&&dir.lengthSq()>0.01?dir:new V3(0,-1,0),impact); if(!veh) return;
  if(S.mode==='survival'&&impact>9) hurtHero((impact-9)*0.7,undefined,undefined,false);
  if(impact>8) detachParts(Math.min(4,1+Math.floor((impact-8)/3)),dir);
  var c=v.g.position; for(var k=0;k<6;k++) puff(c.x+(Math.random()-.5)*2,c.y+1+Math.random(),c.z+(Math.random()-.5)*2,0x9a9a9a,0.5,1.5);
  if(v.hp<=0) wreck();
}
function wreck(){
  workReset(false); var v=veh, c=v.g.position.clone(); snd('explode'); buzz(200);
  for(var k=0;k<24;k++) puff(c.x+(Math.random()-.5)*4,c.y+Math.random()*3,c.z+(Math.random()-.5)*4,k%3?0xff7a1a:0x3a3a3a,0.8+Math.random(),3+Math.random()*3);
  v.g.updateMatrixWorld(true);
  if(hero.obj.parent) hero.obj.parent.remove(hero.obj);
  v.items.slice().forEach(function(it){ if(it.obj) toDebris(it.obj,new V3((Math.random()-.5)*16,8+Math.random()*10,(Math.random()-.5)*16),it); });
  scene.remove(v.g); veh=null; S.driving=false; engineSound(false); root.classList.remove('bkg-driving','bkg-air'); $('.bkg-vhp').style.display='none';
  if(S.mode==='survival') hurtHero(6,undefined,undefined,false);
  spawnHeroAt(c.x+2,c.z+2,c.y+1); S.walking=true; root.classList.add('bkg-walking'); scene.add(hero.obj); sitPose(false);
  changed(); toast('\uD83D\uDCA5 載具撞毀了！'+(S.mode==='survival'?'':'（可用復原找回）'));
}
function vehicleUpdate(dt){
  var v=veh, ax=inputAxes(), f=ax[0], s=ax[1], P=v.pos; v.t+=dt;
  var maxSp=v.cls==='air'?(v.heli?24:34):v.cls==='sea'?13:(v.hasEng?(v.vmax||18):5), acc=v.cls==='air'?10:(v.cls==='land'&&v.vacc?v.vacc:14);
  if(v.cls==='sea'&&!S.water) maxSp=0;
  v.speed+=f*acc*dt; if(Math.abs(f)<0.05) v.speed*=Math.pow(v.cls==='air'?0.6:0.25,dt);
  if(v.hp<=15){ maxSp=0; if(!v.brokenMsg&&Math.abs(f)>0.3){ v.brokenMsg=1; toast('\uD83D\uDEAB 車子壞了，無法行駛！按 \uD83D\uDD27 修理、找修車師傅，或下車'); snd('err'); } }
  if(v.lost) maxSp*=Math.max(0.35,1-0.2*v.lost); v.speed=Math.max(-maxSp*0.45,Math.min(maxSp,v.speed));
  var turn=v.cls==='land'?(v.tank?(Math.abs(v.speed)<0.5?0.6:Math.sign(v.speed)*0.8):Math.max(-1,Math.min(1,v.speed/5))*v.turnK):1;
  v.steer+=((-s*0.5)-v.steer)*Math.min(1,dt*7);
  var dyaw=-s*turn*1.7*dt, clear=v.cls==='land'?0.45:0.12;
  if(dyaw){ if(v.cls==='land'){ var hA=vehHitN(P.x,P.y,P.z,v.yaw+dyaw,clear); if(hA===0||hA<=vehHitN(P.x,P.y,P.z,v.yaw,clear)) v.yaw+=dyaw; } else if(!vehHits(P.x,P.y,P.z,v.yaw+dyaw,clear)) v.yaw+=dyaw; }
  var A=v.yaw+v.h0, nx=P.x+Math.sin(A)*v.speed*dt, nz=P.z+Math.cos(A)*v.speed*dt, blocked=false;
  v.crashCd=Math.max(0,v.crashCd-dt);
  if(v.cls==='land'){
    var CLIMB=VH+0.2, cur=vehHitN(P.x,P.y,P.z,v.yaw,0.35), dist=v.speed*dt, nst=Math.max(1,Math.min(6,Math.ceil(Math.abs(dist)/0.45))), sd=dist/nst;
    for(var st=0;st<nst;st++){ var tx=P.x+Math.sin(A)*sd, tz=P.z+Math.cos(A)*sd, g=vehGround(tx,P.y+CLIMB,tz,v.yaw); if(g>P.y+CLIMB||(cur===0&&vehStepBad(tx,P.y,tz,v.yaw,g))){ blocked=true; break; } var hn=vehHitN(tx,Math.max(P.y,g),tz,v.yaw,0.35); if(hn>0&&!(cur>0&&hn<=cur)){ blocked=true; break; } P.x=tx; P.z=tz; cur=hn; }
    if(cur>0){ v.ovT=(v.ovT||0)+dt; if(v.ovT>0.2){ if(vehRescue(v,10,false,v.ovT<3)) v.ovT=0; else v.ovT-=0.8; } if(blocked&&cur>0) blocked=false; } else v.ovT=0;
    var inp=Math.abs(f)>0.3, mvd=Math.hypot(P.x-(v.lpx===undefined?P.x:v.lpx),P.z-(v.lpz===undefined?P.z:v.lpz)); v.lpx=P.x; v.lpz=P.z;
    if(inp&&mvd<0.01){ v.wedge=(v.wedge||0)+dt; if(v.wedge>1.2){ v.wedge=0; if(!vehCanEscape(v)&&vehRescue(v,10,true,true)){ v.speed=0; toast('\uD83C\uDD98 車子卡住了，已自動移到空曠處'); } } } else v.wedge=0;
    var g2=vehGround(P.x,P.y+CLIMB,P.z,v.yaw); if(vehStepBad(P.x,P.y,P.z,v.yaw,g2)) g2=Math.max(vehGroundVox(P.x,P.y+CLIMB,P.z,v.yaw),Math.min(g2,P.y));
    if(P.y>g2+0.05){ v.vy-=30*dt; var ny2=P.y+v.vy*dt; if(ny2<=g2){ if(v.vy<-17) crash(-v.vy*0.55,new V3(0,0,0)); if(!veh) return; ny2=g2; v.vy=0; } P.y=ny2; }
    else { P.y+=(g2-P.y)*Math.min(1,dt*18); if(g2-P.y>0.35) P.y=g2-0.35; v.vy=0; if(Math.abs(v.speed)>2&&g2>P.y+0.2) v.speed*=Math.pow(0.6,dt); }
    if(Math.abs(v.speed)>2){ var cut=0; vehSamples(P.x,P.z,v.yaw,function(wx,wz){ for(var cy=Math.floor((P.y+0.3)/PH);cy<=Math.floor((P.y+v.bb.H)/PH)&&cut<6;cy+=VPL){ var vx_=Math.floor(wx/VS), vy_=Math.floor(cy/VPL), vz_=Math.floor(wz/VS); if(getVoxel(vx_,vy_,vz_)===6){ setVoxel(vx_,vy_,vz_,0); cut++; puff(vx_*VS+1,vy_*VH+1,vz_*VS+1,0x3f9b3a,0.4,1); } var o_=occ.get(key(Math.floor(wx),cy,Math.floor(wz))); if(o_!==undefined){ var pp=pieces.get(o_); if(pp&&SOFT[pp.t]){ removePiece(o_,true); cut++; } } } return false; }); if(cut){ flushUrgent(); changed(); } }
    if(veh){ var fx=Math.sin(A), fz=Math.cos(A), sx=Math.cos(A), sz=-Math.sin(A), bb=v.bb, along=Math.abs(Math.sin(v.h0))>0.5?(bb.maxx-bb.minx):(bb.maxz-bb.minz), wide=Math.abs(Math.sin(v.h0))>0.5?(bb.maxz-bb.minz):(bb.maxx-bb.minx), hl=Math.max(1,along/2-0.5), hw=Math.max(0.8,wide/2-0.5), yy=P.y+CLIMB;
      /* v40.2：以車身真正的中心取樣（原本以座位角落為中心，會量到車旁的斜坡），每邊取 3 點中位數 */
      var cxl=(bb.minx+bb.maxx)/2, czl=(bb.minz+bb.maxz)/2, cY_=Math.cos(v.yaw), sY_=Math.sin(v.yaw), CX=P.x+cxl*cY_+czl*sY_, CZ=P.z-cxl*sY_+czl*cY_;
      var med3=function(x,z,ox,oz,w){ var a=[vGroundAt(x-ox*w,z-oz*w,yy),vGroundAt(x,z,yy),vGroundAt(x+ox*w,z+oz*w,yy)].sort(function(m,n){ return m-n; }); return a[1]; };
      var gf=med3(CX+fx*hl,CZ+fz*hl,sx,sz,hw*0.6), gb=med3(CX-fx*hl,CZ-fz*hl,sx,sz,hw*0.6), gr=med3(CX+sx*hw,CZ+sz*hw,fx,fz,hl*0.6), gl=med3(CX-sx*hw,CZ-sz*hw,fx,fz,hl*0.6);
      var air=P.y>g2+0.3, tp=air?v.pitch:Math.max(-0.7,Math.min(0.7,Math.atan2(gf-gb,hl*2))), tr=air?v.roll:Math.max(-0.6,Math.min(0.6,Math.atan2(gr-gl,hw*2)+(v.lean||0)));
      v.pitch+=(tp-v.pitch)*Math.min(1,dt*8); v.roll+=(tr-v.roll)*Math.min(1,dt*8);
      var lf=new V3(Math.sin(v.h0),0,Math.cos(v.h0)), ls=new V3(Math.cos(v.h0),0,-Math.sin(v.h0));
      var q1=new T.Quaternion().setFromAxisAngle(ls,-v.pitch), q2=new T.Quaternion().setFromAxisAngle(lf,v.roll); v.tg.quaternion.copy(q1.multiply(q2));
      v.tg.position.y=Math.max(0,(gf+gb)/2-P.y)*0.5; }
  } else if(v.cls==='sea'){
    var wl=S.wl*PH, gs=vehGround(nx,P.y,nz,v.yaw);
    if(gs>wl-0.15||!waterAt(nx,nz)||vehHits(nx,P.y,nz,v.yaw,0.6)) blocked=true; else { P.x=nx; P.z=nz; }
    P.y+=((wl-0.45+Math.sin(v.t*2.2)*0.06)-P.y)*Math.min(1,dt*3);
    v.g.rotation.z=Math.sin(v.t*1.7)*0.03;
  } else {
    var lift=Math.max(-1,Math.min(1,(keys.Space?1:0)-((keys.ShiftLeft||keys.ShiftRight||keys.KeyC)?1:0)+liftBtn)), ceil=WH*VH+45, ga=vehGround(P.x,P.y,P.z,v.yaw), onG=P.y<=ga+0.08;
    if(v.heli){ v.vy+=(lift*11-v.vy)*Math.min(1,dt*(lift?2.6:4)); }
    else { var lf=Math.max(0,Math.min(1,(Math.abs(v.speed)-8)/12)), tgt=lift*10*lf; if(!onG&&lf<0.35) tgt=Math.min(tgt,-7*(1-lf/0.35)); v.vy+=(tgt-v.vy)*Math.min(1,dt*2.2);
      if(lift>0&&onG&&lf<=0&&!v.stallMsg){ v.stallMsg=1; toast('✈\uFE0F 飛機要先往前加速滑行（速度超過 50 km/h）才能拉起來'); } }
    var ny=P.y+v.vy*dt; if(ny>ceil){ ny=ceil; v.vy=Math.min(0,v.vy); }
    if(ny<ga){ if(v.vy<-14) crash(-v.vy*0.5,new V3(0,-1,0)); if(!veh) return; ny=ga; v.vy=Math.max(0,v.vy); }
    if(v.vy>0&&vehHits(P.x,ny,P.z,v.yaw,0.1)){ ny=P.y; v.vy=0; }
    P.y=ny;
    var gnd=vehGround(nx,P.y,nz,v.yaw);
    if(gnd>P.y+0.45||vehHits(nx,Math.max(P.y,gnd),nz,v.yaw,0.12)) blocked=true; else { P.x=nx; P.z=nz; if(gnd>P.y) P.y=gnd; }
    var air_=P.y>ga+0.3, tp_=air_?(v.heli?-Math.max(-0.22,Math.min(0.22,v.speed/maxSp*0.22)):Math.max(-0.35,Math.min(0.35,v.vy*0.035))):0, tr_=air_?-s*0.28*Math.min(1,Math.abs(v.speed)/8):0;
    v.pitch+=(tp_-v.pitch)*Math.min(1,dt*4); v.roll+=(tr_-v.roll)*Math.min(1,dt*4);
    var lfA=new V3(Math.sin(v.h0),0,Math.cos(v.h0)), lsA=new V3(Math.cos(v.h0),0,-Math.sin(v.h0)); v.tg.quaternion.copy(new T.Quaternion().setFromAxisAngle(lsA,-v.pitch).multiply(new T.Quaternion().setFromAxisAngle(lfA,v.roll))); v.g.rotation.z=0; v.g.rotation.x=0;
  }
  if(!veh) return;
  if(blocked){ var imp=Math.abs(v.speed); if(imp>7&&knockAhead(v,A,imp)) v.speed*=0.35; if(imp>3) crash(imp,new V3(Math.sin(A)*Math.sign(v.speed),0,Math.cos(A)*Math.sign(v.speed))); v.speed*=-0.25; if(!veh) return; }
  if(v.hp<50){ v.smokeT-=dt; if(v.smokeT<=0){ v.smokeT=v.hp<25?0.07:0.18; puff(P.x+(Math.random()-.5),P.y+v.bb.H*0.7,P.z+(Math.random()-.5),v.hp<25&&Math.random()<0.5?0xff7a1a:0x777777,0.35,2.2); } }
  v.shake=Math.max(0,v.shake-dt);
  v.g.position.copy(P); v.g.rotation.y=v.yaw;
  v.spins.forEach(function(sp){ if(sp.kind==='wheel'&&v.cls==='land'){ sp.m.rotation.x+=v.speed*dt/0.8; if(sp.st) sp.sg.rotation.y=v.steer; } else if(sp.kind==='prop'){ var rate=v.cls==='air'?26:Math.min(30,6+Math.abs(v.speed)*2.5); if(sp.axis==='y') sp.m.rotation.y+=rate*dt; else sp.m.rotation.z+=rate*dt; } });
  var tgt=new V3(P.x,P.y+v.bb.H*0.6+1,P.z); cam.target.lerp(tgt,Math.min(1,dt*6)); if(v.shake>0){ cam.target.x+=(Math.random()-.5)*v.shake; cam.target.y+=(Math.random()-.5)*v.shake; }
  if(Math.abs(v.speed)>1.5&&!drag){ var want=A+(v.speed>0?Math.PI:0), d=((want-cam.theta+Math.PI*3)%(Math.PI*2))-Math.PI; cam.theta+=d*Math.min(1,dt*1.5); }
  vehWater(v,dt); if(!veh) return; if(v.lost) maxSp*=1;
  var kmh=Math.round(Math.abs(v.speed)*6);
  $('.bkg-speed b').textContent=kmh; $('.bkg-speed i').textContent=v.cls==='air'?('高度 '+Math.round(P.y*2)+' m'):v.cls==='sea'?'船':'車';
  engineSound(true,v);
}
function exitVehicle(){
  var v=veh; if(!v) return; workReset();
  var k=((Math.round(v.yaw/(Math.PI/2))%4)+4)%4, nox=Math.round(v.pos.x), noz=Math.round(v.pos.z), noy=Math.max(0,Math.round(v.pos.y/PH));
  var plan=v.items.map(function(it){ var r=(it.r+k)%4, rx=it.rx*COS[k]+it.rz*SIN[k], rz=-it.rx*SIN[k]+it.rz*COS[k], nd=dims(DEF[it.t],r); return {t:it.t,r:r,c:it.c,m:it.m,txt:it.txt,ex:it.ex?JSON.parse(JSON.stringify(it.ex)):undefined,on:it.on,vhp:DEF[it.t].seat?(v.hp>=99.5?undefined:Math.max(1,Math.round(v.hp))):undefined,id:it.id,bx:Math.round(rx-nd[0]/2),bz:Math.round(rz-nd[1]/2),ry:it.ry}; });
  var offs=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1],[2,0],[-2,0],[0,2],[0,-2]], found=null;
  for(var dy=0;dy<30&&!found;dy++) for(var o=0;o<offs.length&&!found;o++){
    var ok=true; for(var i=0;i<plan.length&&ok;i++){ var p=plan[i]; if(!fits(p.t,nox+offs[o][0]+p.bx,noy+dy+p.ry,noz+offs[o][1]+p.bz,p.r)) ok=false; }
    if(ok) found=[nox+offs[o][0],noy+dy,noz+offs[o][1]];
  }
  if(!found){ toast('這裡無法停放，請移到比較空曠的地方'); snd('err'); work.v=null; return; }
  var seatW=null;
  scene.remove(v.g); if(hero.obj.parent) hero.obj.parent.remove(hero.obj); $('.bkg-vhp').style.display='none';
  plan.forEach(function(p){ var d={t:p.t,x:found[0]+p.bx,y:found[1]+p.ry,z:found[2]+p.bz,r:p.r,c:p.c,m:p.m,txt:p.txt,ex:p.ex?JSON.parse(JSON.stringify(p.ex)):undefined,on:p.on,vhp:p.vhp,id:p.id}; addPiece(d,true); if(DEF[p.t].seat&&(!seatW||p.id===v.seatId)) seatW=d; });
  veh=null; S.driving=false; engineSound(false); root.classList.remove('bkg-driving','bkg-air');
  changed();
  var sdm=seatW?dims(DEF[seatW.t],seatW.r):[2,2], sx=seatW?seatW.x+sdm[0]/2:v.pos.x, sz=seatW?seatW.z+sdm[1]/2:v.pos.z, A=v.yaw+v.h0, side=[Math.cos(A),-Math.sin(A)];
  var tries=[[side[0]*(v.bb.maxx-v.bb.minx)/2+side[0]*1.5,side[1]*(v.bb.maxx-v.bb.minx)/2+side[1]*1.5],[-side[0]*((v.bb.maxx-v.bb.minx)/2+1.5),-side[1]*((v.bb.maxx-v.bb.minx)/2+1.5)],[0,0]], placed=false;
  for(var ti=0;ti<tries.length&&!placed;ti++){ var px=sx+tries[ti][0], pz=sz+tries[ti][1]; var gy=groundAt(px,pz,v.pos.y+1); if(!heroSolid(px,gy,pz)){ hero.obj.visible=true; scene.add(hero.obj); sitPose(false); hero.pos.set(px,gy,pz); hero.vy=0; placed=true; } }
  if(!placed) spawnHeroAt(sx,sz,v.pos.y);
  S.walking=true; root.classList.add('bkg-walking'); hero.obj.position.copy(hero.pos);
  rebuildLadders(); snd('pick');
}

/* ================= 音效 ================= */
var actx=null, eng=null;
function ac(){ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); if(actx.state==='suspended') actx.resume(); return actx; }
function snd(kind){
  if(!S.sound) return;
  try{
    var a=ac(), o=a.createOscillator(), g=a.createGain(), t=a.currentTime, f1=520,f2=260,dur=0.09,type='triangle',vol=0.18;
    if(kind==='remove'){ f1=380; f2=110; dur=0.12; type='sawtooth'; vol=0.08; }
    else if(kind==='paint'){ f1=760; f2=980; dur=0.1; type='sine'; }
    else if(kind==='err'){ f1=170; f2=140; dur=0.15; type='square'; vol=0.06; }
    else if(kind==='pick'){ f1=300; f2=620; dur=0.1; }
    else if(kind==='jump'){ f1=330; f2=660; dur=0.14; type='sine'; vol=0.12; }
    else if(kind==='bump'){ f1=120; f2=60; dur=0.18; type='square'; vol=0.1; }
    else if(kind==='tick'||kind==='undo'){ f1=900; f2=700; dur=0.05; type='sine'; vol=0.08; }
    else if(kind==='terrain'){ f1=200; f2=120; dur=0.12; type='triangle'; vol=0.14; }
    else if(kind==='hyd'){ f1=95; f2=120; dur=0.32; type='sawtooth'; vol=0.035; }
    else if(kind==='crash'){ f1=160; f2=40; dur=0.3; type='sawtooth'; vol=0.16; }
    else if(kind==='explode'){ f1=120; f2=20; dur=0.7; type='sawtooth'; vol=0.22; }
    else if(kind==='hit'){ f1=260; f2=120; dur=0.08; type='square'; vol=0.08; }
    else if(kind==='hurt'){ f1=220; f2=90; dur=0.2; type='sawtooth'; vol=0.12; }
    else if(kind==='dig'){ f1=140+Math.random()*80; f2=90; dur=0.05; type='triangle'; vol=0.07; }
    else if(kind==='break'){ f1=300; f2=80; dur=0.14; type='square'; vol=0.08; }
    else if(kind==='eat'){ f1=500; f2=300; dur=0.12; type='triangle'; vol=0.12; }
    o.type=type; o.frequency.setValueAtTime(f1,t); o.frequency.exponentialRampToValueAtTime(f2,t+dur);
    g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.001,t+dur+0.03);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t+dur+0.05);
  }catch(e){ bkgErr(e,'v9_js4'); }
}
function horn(){ if(!S.sound) return; try{ var a=ac(), t=a.currentTime; [392,494].forEach(function(f){ var o=a.createOscillator(), g=a.createGain(); o.type='square'; o.frequency.value=f; g.gain.setValueAtTime(0.06,t); g.gain.setValueAtTime(0.06,t+0.32); g.gain.exponentialRampToValueAtTime(0.001,t+0.4); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t+0.42); }); }catch(e){ bkgErr(e,'v9_js4'); } }
function engineSound(on,v){
  try{
    if(!on||!S.sound){ if(eng){ eng.g.gain.setTargetAtTime(0,actx.currentTime,0.05); var e0=eng; setTimeout(function(){ try{ e0.o.stop(); }catch(er){ bkgErr(er,'v9_js4'); } },300); eng=null; } return; }
    var a=ac();
    if(!eng){ var o=a.createOscillator(), f=a.createBiquadFilter(), g=a.createGain(); o.type='sawtooth'; f.type='lowpass'; f.frequency.value=400; g.gain.value=0; o.connect(f); f.connect(g); g.connect(a.destination); o.start(); eng={o:o,g:g}; }
    if(v){ var sp=Math.abs(v.speed), base=v.cls==='air'?70:v.cls==='sea'?45:38; eng.o.frequency.setTargetAtTime(base+sp*6,a.currentTime,0.08); eng.g.gain.setTargetAtTime(v.hasEng?0.035+Math.min(0.03,sp*0.002):0.0,a.currentTime,0.1); }
  }catch(e){ bkgErr(e,'v9_js4'); }
}

/* ================= 電燈開關 ================= */
function isSw(t){ return !!(DEF[t]&&DEF[t].sw); }
function toggleLight(p){ if(!isSw(p.t)) return false; ach('light'); p.on=p.on===false?true:false; repaint(p); snd(p.on?'tick':'undo'); toast((p.on?'\uD83D\uDCA1 開燈：':'⚫ 關燈：')+DEF[p.t].n.replace(/ .*/,'')); changed(); return true; }
function vehLightsToggle(){
  var v=veh; if(!v) return; var L=v.items.filter(function(it){ return isSw(it.t); }); if(!L.length){ toast('這台載具沒有裝電燈（載具分類：燈泡、探照燈、警示燈條、車頭燈）'); return; }
  var on=L.some(function(it){ return it.on===false; });
  L.forEach(function(it){ it.on=on; var o=it.obj, par=o.parent, n=buildObj(it.t,matsFor(it),it); n.position.copy(o.position); n.rotation.copy(o.rotation); par.remove(o); par.add(n); it.obj=n; });
  v.orig.forEach(function(q){ if(isSw(q.t)) q.on=on; }); v._nrows=null; v._njs=null;
  snd('tick'); toast(on?'\uD83D\uDCA1 車燈全開':'⚫ 車燈全關'); updLightBtn();
}
function updLightBtn(){ var b=$('.bkg-lightbtn'); if(!b||!veh) return; var L=veh.items.filter(function(it){ return isSw(it.t); }); b.style.display=L.length?'':'none'; b.classList.toggle('on',L.some(function(it){ return it.on!==false; })); }
