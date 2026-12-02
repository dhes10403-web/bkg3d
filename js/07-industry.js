/* 積木創作家 3D 模組 07-industry：鐵路、工廠、燈光、引擎 */

/* ================= v29 火車與軌道：直軌、長直軌、彎軌、車擋、車站月台；火車沿著軌道行駛，可手動駕駛或自動駕駛（到站停車、到底折返） ================= */
CATS.push(['rail','鐵道']); CATCOLOR.rail=8;
var RM={tie:SM({color:0x6b4a2e,roughness:0.8}),steel:SM({color:0xaab0b8,metalness:0.7,roughness:0.3}),ball:SM({color:0x8a857c,roughness:0.95}),plat:SM({color:0xd9d2c4,roughness:0.8}),roof:SM({color:0x2f6fe4,roughness:0.5}),yel:SM({color:0xffcf33,roughness:0.5})};
function railStraight(len){ var p=[[bx(1.98,0.16,len-0.02,0,0.08,0),0],[bx(0.12,0.14,len,0.55,0.31,0),2],[bx(0.12,0.14,len,-0.55,0.31,0),2]]; for(var z=-len/2+0.5;z<len/2;z+=1) p.push([bx(1.7,0.1,0.32,0,0.21,z),1]); return {parts:p}; }
D('RAIL','鐵軌（直）','rail',2,2,1,function(){ return railStraight(2); },{acc:[RM.tie,RM.steel],dc:2,track:[[1,0],[1,2]]});
D('RAIL4','鐵軌（長直 2×8）','rail',2,8,1,function(){ return railStraight(8); },{acc:[RM.tie,RM.steel],dc:2,track:[[1,0],[1,8]]});
var RAILC_PTS=(function(){ var a=[]; for(var i=0;i<=12;i++){ var th=Math.PI-i/12*Math.PI/2; a.push([6+5*Math.cos(th),5*Math.sin(th)]); } return a; })();
D('RAILC','鐵軌（彎道 6×6）','rail',6,6,1,function(){ var p=[], rg=new T.RingGeometry(4,6,16,1,-Math.PI,Math.PI/2); rg.rotateX(-Math.PI/2); rg.translate(3,0.16,-3); p.push([rg,0]);
    for(var i=0;i<12;i++){ var t0=Math.PI-i/12*Math.PI/2, t1=Math.PI-(i+1)/12*Math.PI/2, tm=(t0+t1)/2, yaw=Math.atan2(-Math.sin(tm),Math.cos(tm));
      [4.45,5.55].forEach(function(R){ var L=R*Math.PI/24+0.02, g=new T.BoxGeometry(0.12,0.14,L); g.rotateY(Math.atan2(Math.sin(tm),-Math.cos(tm))*0+(-tm)); g.translate(3+R*Math.cos(tm),0.31,-3+R*Math.sin(tm)); p.push([g,2]); });
      var s=new T.BoxGeometry(1.7,0.1,0.32); s.rotateY(-tm); s.translate(3+5*Math.cos(tm),0.21,-3+5*Math.sin(tm)); p.push([s,1]); }
    return {parts:p}; },{acc:[RM.tie,RM.steel],dc:2,track:RAILC_PTS});
D('RAILEND','軌道車擋','rail',2,2,3,function(){ return {parts:[[bx(1.98,0.16,1.98,0,0.08,0),0],[bx(1.9,0.6,0.4,0,0.7,0.6),1],[bx(0.2,0.8,0.8,-0.7,0.5,0.3),2],[bx(0.2,0.8,0.8,0.7,0.5,0.3),2],[bx(1.6,0.25,0.12,0,0.75,0.84),3]]}; },{acc:[RM.tie,RM.steel,RM.yel],dc:2});
D('STATION','火車站月台 2×8','rail',2,8,3,function(){ var p=[[bx(1.98,1.1,7.98,0,0.55,0),0],[bx(0.2,0.04,7.9,-0.88,1.11,0),1],[bx(1.9,0.15,7.6,0.1,3.55,0),2],[bx(0.12,2.4,0.12,0.6,2.3,-3.2),3],[bx(0.12,2.4,0.12,0.6,2.3,3.2),3],[bx(0.1,0.5,1.6,0.75,2.9,0),4]];
    p.push([bx(1.0,0.12,0.4,0.4,1.5,-1.5),3],[bx(1.0,0.12,0.4,0.4,1.5,1.5),3]); return {parts:p}; },{acc:[RM.yel,RM.roof,RM.steel,SM({color:0x1e5fd0,emissive:0x0a2a70,emissiveIntensity:0.5})],dc:0});
IT('trainkit','火車組（車頭＋3 節車廂）',{stack:4,emo:'\uD83D\uDE82'});
[['RAIL','鐵軌',4,[['iron',1],['stick',2],['b8',1]]],['RAIL4','長鐵軌',1,[['iron',3],['stick',6],['b8',3]]],['RAILC','彎道鐵軌',1,[['iron',4],['stick',6],['b8',4]]],['RAILEND','軌道車擋',1,[['iron',2],['b7',2]]],['STATION','火車站月台',1,[['b35',6],['iron',2],['b13',1]]]].forEach(function(r){ IT('p_'+r[0],r[1],{piece:r[0],stack:64}); RECIPES.push(R_('p_'+r[0],r[2],r[3],18,'鐵道')); });
RECIPES.push(R_('trainkit',1,[['iron',12],['copper',4],['coal',4],['b13',2]],18,'鐵道'));
/* ---------- 軌道網 ---------- */
var TRK={dirty:true,segs:[],nodes:new Map(),stations:[],near:false};
function trkKey(x,z,y){ return Math.round(x*4)+','+Math.round(z*4)+','+y; }
function trkBuild(){ TRK.dirty=false; TRK.segs=[]; TRK.nodes=new Map(); TRK.stations=[];
  pieces.forEach(function(p){ var d=DEF[p.t]; if(!d) return; if(p.t==='STATION'){ var dm0=dims(d,p.r); TRK.stations.push({id:p.id,x:p.x+dm0[0]/2,z:p.z+dm0[1]/2}); return; } if(!d.track) return;
    var dm=dims(d,p.r), c=COS[p.r], s=SIN[p.r], W=dm[0], Dd=dm[1], y=p.y*PH+0.4;
    var pts=d.track.map(function(q){ var rx=q[0]-d.w/2, rz=q[1]-d.d/2; return [p.x+W/2+rx*c+rz*s,p.z+Dd/2-rx*s+rz*c]; });
    var cum=[0]; for(var i=1;i<pts.length;i++) cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
    var sg={pid:p.id,pts:pts,cum:cum,len:cum[cum.length-1],y:y,nk:[trkKey(pts[0][0],pts[0][1],p.y),trkKey(pts[pts.length-1][0],pts[pts.length-1][1],p.y)]}, idx=TRK.segs.length; TRK.segs.push(sg);
    [0,1].forEach(function(e){ var L=TRK.nodes.get(sg.nk[e]); if(!L){ L=[]; TRK.nodes.set(sg.nk[e],L); } L.push({seg:idx,end:e}); }); }); }
function segAt(sg,s){ s=Math.max(0,Math.min(sg.len,s)); var c=sg.cum, i=1; while(i<c.length-1&&c[i]<s) i++; var a=sg.pts[i-1], b=sg.pts[i], L=c[i]-c[i-1]||1, k=(s-c[i-1])/L; return {x:a[0]+(b[0]-a[0])*k,z:a[1]+(b[1]-a[1])*k,tx:(b[0]-a[0])/L,tz:(b[1]-a[1])/L}; }
function carAdv(c,dist){ var g=0; while(Math.abs(dist)>1e-6&&g++<30){ var sg=TRK.segs[c.seg]; if(!sg) return false; var mv=dist>0?c.d:-c.d, room=mv>0?sg.len-c.s:c.s, st=Math.min(Math.abs(dist),room);
    c.s+=mv*st; dist-=(dist>0?1:-1)*st; if(Math.abs(dist)<=1e-6) break;
    var e=mv>0?1:0, T0=segAt(sg,e?sg.len:0), tx=T0.tx*mv, tz=T0.tz*mv, best=null, bd=-2;
    (TRK.nodes.get(sg.nk[e])||[]).forEach(function(o){ if(o.seg===c.seg) return; var s2=TRK.segs[o.seg], q=o.end===0?segAt(s2,0):segAt(s2,s2.len), lx=o.end===0?q.tx:-q.tx, lz=o.end===0?q.tz:-q.tz, dt=tx*lx+tz*lz; if(dt>bd){ bd=dt; best=o; } });
    if(!best||bd<0.3) return false; var s3=TRK.segs[best.seg], nm=best.end===0?1:-1; c.seg=best.seg; c.s=best.end===0?0:s3.len; c.d=dist>0?nm:-nm; }
  return true; }
function nearestTrack(x,z,maxD){ if(TRK.dirty) trkBuild(); var best=null, bd=maxD*maxD; TRK.segs.forEach(function(sg,i){ for(var s=0;s<=sg.len;s+=0.5){ var q=segAt(sg,s), d=(q.x-x)*(q.x-x)+(q.z-z)*(q.z-z); if(d<bd){ bd=d; best={seg:i,s:s,q:q}; } } }); return best; }
/* ---------- 火車模型 ---------- */
function trainMesh(kind,col){ var g=new T.Group(), M=function(c,o){ return SM(Object.assign({color:c,roughness:0.5},o||{})); }, body=M(col), dark=M(0x22262c), glass=M(0x2a3a4a,{metalness:0.3,roughness:0.2}), wh=M(0x333333,{metalness:0.6});
  function B(w,h,d,m,x,y,z){ var mm=new T.Mesh(new T.BoxGeometry(w,h,d),m); mm.position.set(x,y,z); mm.castShadow=true; g.add(mm); return mm; }
  B(2.2,0.35,6.4,dark,0,0.75,0); [-2.3,-1.4,1.4,2.3].forEach(function(z){ [-0.62,0.62].forEach(function(x){ var w=new T.Mesh(new T.CylinderGeometry(0.42,0.42,0.18,14),wh); w.rotation.z=Math.PI/2; w.position.set(x,0.55,z); g.add(w); }); });
  if(kind==='loco'){ B(2.5,2.2,4.4,body,0,2.0,-0.9); B(2.6,2.4,1.9,body,0,2.1,2.25); B(2.62,0.9,0.05,glass,0,2.7,3.21); B(0.05,0.8,1.2,glass,1.31,2.7,2.3); B(0.05,0.8,1.2,glass,-1.31,2.7,2.3); B(2.7,0.22,6.6,M(0xf2f2f2),0,3.35,0);
    B(2.52,0.25,4.42,M(0xffcf33),0,1.35,-0.9); var hl=new T.Mesh(new T.CylinderGeometry(0.22,0.22,0.1,12),SM({color:0xfff6c0,emissive:0xfff0a0,emissiveIntensity:1.6})); hl.rotation.x=Math.PI/2; hl.position.set(0,1.7,3.22); g.add(hl); B(0.5,0.6,0.5,dark,0,3.7,-1.8); }
  else if(kind==='pass'){ B(2.5,2.4,6.6,body,0,2.15,0); B(2.54,0.7,5.6,glass,0,2.7,0); B(2.6,0.2,6.7,M(0xf2f2f2),0,3.45,0); [-1.27,1.27].forEach(function(x){ B(0.06,1.6,0.9,M(0xdddddd),x,1.95,0); }); }
  else { B(2.5,1.6,6.4,body,0,1.75,0); B(2.3,0.3,6.2,M(0x9a8f80),0,2.5,0); for(var i=0;i<5;i++) B(0.6,0.4,0.6,M(0x7a7066),(i%2?0.4:-0.4),2.7,-2.4+i*1.2); }
  scene.add(g); return g; }
/* ---------- 火車 ---------- */
var TRAINS=[], TRIDE=null, TSP=7.4;
function trainSpawn(){ if(TRK.dirty) trkBuild(); var P=hero.pos, nt=nearestTrack(P.x,P.z,16); if(!nt){ toast('\uD83D\uDE86 附近沒有鐵軌（先用「鐵道」分類鋪軌道）'); return null; }
  if(S.mode==='survival'){ if(countItem('trainkit')<1){ toast('\uD83D\uDE82 需要「火車組」（工作台：鐵 12、銅 4、煤 4、玻璃 2）'); snd('err'); return null; } takeItem('trainkit',1); renderHotbar(); }
  if(TRAINS.length>=3){ trainRemove(TRAINS[0]); }
  var fw=new V3(-Math.sin(cam.theta),0,-Math.cos(cam.theta)), q=nt.q, d=(q.tx*fw.x+q.tz*fw.z)>=0?1:-1, cols=[0xd9362f,0x2f6fe4,0x3fa64a,0xff9a2a], col=cols[TRAINS.length%cols.length];
  var tr={cars:[],v:0,auto:false,stopT:0,lastSt:null,id:Date.now(),wait:0,adir:1};
  var c0={seg:nt.seg,s:nt.s,d:d,kind:'loco'}; tr.cars.push(c0);
  ['pass','pass','cargo'].forEach(function(k,i){ var c={seg:c0.seg,s:c0.s,d:c0.d,kind:k}; if(carAdv(c,-TSP*(i+1))) tr.cars.push(c); });
  tr.cars.forEach(function(c,i){ c.g=trainMesh(c.kind,c.kind==='loco'?col:(c.kind==='pass'?0x2e8b57:0x6b6f76)); });
  TRAINS.push(tr); trainPlace(tr); snd('place'); toast('\uD83D\uDE86 火車來了！'+(tr.cars.length<4?'（軌道太短，只放得下 '+tr.cars.length+' 節）':'')); return tr; }
function trainRemove(tr){ tr.cars.forEach(function(c){ scene.remove(c.g); }); TRAINS=TRAINS.filter(function(t){ return t!==tr; }); if(TRIDE===tr) trainExit(); }
function trainPlace(tr){ tr.cars.forEach(function(c){ var sg=TRK.segs[c.seg]; if(!sg) return; var q=segAt(sg,c.s), fx=q.tx*c.d, fz=q.tz*c.d; c.g.position.set(q.x,sg.y,q.z); c.g.rotation.y=Math.atan2(fx,fz); c.x=q.x; c.z=q.z; c.y=sg.y; c.fx=fx; c.fz=fz; }); }
function trainStep(tr,dt){ if(TRK.dirty){ trkBuild(); } if(tr.cars.some(function(c){ return !TRK.segs[c.seg]||!pieces.has(TRK.segs[c.seg].pid); })){ toast('\uD83D\uDE86 軌道被拆掉了，火車停駛移除'); trainRemove(tr); return; }
  var acc=0, mine=TRIDE===tr;
  if(mine&&!tr.auto){ var f=inputAxes()[0]+(TRK.btn||0); acc=f*6; if(!f) tr.v*=Math.pow(0.85,dt); }
  else if(tr.auto){ var tgt=18*tr.adir, lead=tr.adir>0?tr.cars[0]:tr.cars[tr.cars.length-1];
    if(tr.wait>0){ tr.wait-=dt; tgt=0; if(tr.wait<=0&&tr.revNext){ tr.adir*=-1; tr.revNext=false; } }
    else TRK.stations.forEach(function(st){ var dd=Math.hypot(st.x-lead.x,st.z-lead.z); if(dd<9&&tr.lastSt!==st.id){ tgt=Math.sign(tgt)*Math.max(0,dd-2.5)*2; if(Math.abs(tr.v)<0.6&&dd<5){ tr.wait=5; tr.lastSt=st.id; snd('pick'); if(mine) toast('\uD83D\uDE89 到站了，停車 5 秒'); } } else if(dd>16&&tr.lastSt===st.id) tr.lastSt=null; });
    acc=Math.max(-8,Math.min(5,(tgt-tr.v)*1.5)); }
  tr.v+=acc*dt; tr.v=Math.max(-12,Math.min(30,tr.v)); if(Math.abs(tr.v)<0.02&&!acc) tr.v=0;
  var dist=tr.v*dt; if(dist){ var lead2=dist>0?tr.cars[0]:tr.cars[tr.cars.length-1], probe={seg:lead2.seg,s:lead2.s,d:lead2.d};
    if(!carAdv(probe,dist)){ tr.v=0; if(tr.auto&&tr.wait<=0){ tr.wait=2; tr.revNext=true; if(mine) toast('\uD83D\uDD1A 軌道盡頭，2 秒後折返'); } else if(mine) toast('\uD83D\uDD1A 前面沒有軌道了'); }
    else tr.cars.forEach(function(c){ carAdv(c,dist); }); }
  trainPlace(tr);
  if(Math.abs(tr.v)>4&&S.walking&&!TRIDE){ tr.cars.forEach(function(c){ if(Math.hypot(hero.pos.x-c.x,hero.pos.z-c.z)<2.6&&Math.abs(hero.pos.y-c.y)<3){ var nx=-c.fz, nz=c.fx, sd=((hero.pos.x-c.x)*nx+(hero.pos.z-c.z)*nz)>=0?1:-1; hero.pos.x=c.x+nx*sd*3; hero.pos.z=c.z+nz*sd*3; if(S.mode==='survival'&&clock-(tr.hitT||0)>1.5){ tr.hitT=clock; hurtHero(4); toast('\uD83D\uDE86 小心火車！'); } } }); }
  if(Math.abs(tr.v)>1&&Math.random()<dt*Math.abs(tr.v)*0.08){ var L=tr.cars[0]; puff(L.x-L.fx*1.8,L.y+4.1,L.z-L.fz*1.8,0xdddddd,0.4,2); } }
function trainEnter(tr){ TRIDE=tr; S.trainRide=true; root.classList.add('bkg-train'); hero.vy=0; toast('\uD83D\uDE86 上車了！W／⏫ 前進，S／⏬ 煞車或倒車，\uD83E\uDD16 自動駕駛，E／\uD83D\uDEAA 下車'); trainHud(); }
function trainExit(){ var tr=TRIDE; TRIDE=null; S.trainRide=false; root.classList.remove('bkg-train'); TRK.btn=0; if(tr){ var L=tr.cars[0], nx=-L.fz, nz=L.fx, P=hero.pos; P.set(L.x+nx*3,L.y+0.2,L.z+nz*3); for(var k=0;k<12&&heroSolid(P.x,P.y,P.z);k++) P.y+=PH; hero.obj.visible=S.view!=='fp'; if(tr.auto) toast('\uD83E\uDD16 火車會繼續自動行駛'); } }
function trainHud(){ var h=$('.bkg-trainhud'); if(!h){ h=document.createElement('div'); h.className='bkg-trainhud'; root.appendChild(h); h.addEventListener('pointerdown',function(e){ e.stopPropagation(); });
    h.innerHTML='<b class="tspd">0 km/h</b><button data-t="back">⏬</button><button data-t="fwd">⏩</button><button data-t="auto">\uD83E\uDD16 自動</button><button data-t="exit">\uD83D\uDEAA 下車</button>';
    h.querySelectorAll('button').forEach(function(b){ var t=b.dataset.t; if(t==='fwd'||t==='back'){ var on=function(e){ e.preventDefault(); TRK.btn=t==='fwd'?1:-1; }, off=function(){ TRK.btn=0; }; b.addEventListener('pointerdown',on); b.addEventListener('pointerup',off); b.addEventListener('pointerleave',off); b.addEventListener('pointercancel',off); }
      else b.onclick=function(){ if(t==='exit') trainExit(); else if(TRIDE){ TRIDE.auto=!TRIDE.auto; TRIDE.adir=TRIDE.v<0?-1:1; b.classList.toggle('on',TRIDE.auto); toast(TRIDE.auto?'\uD83E\uDD16 自動駕駛：到站停 5 秒，軌道盡頭自動折返':'\uD83D\uDD79 手動駕駛'); } }; }); } }
var _huT=heroUpdate; heroUpdate=function(dt){ if(!TRIDE) return _huT(dt); var L=TRIDE.cars[0], P=hero.pos; P.set(L.x+L.fx*2.2,L.y+1.0,L.z+L.fz*2.2); hero.vy=0; hero.fallV=0; var o=hero.obj; o.position.copy(P); o.rotation.y=Math.atan2(L.fx,L.fz); o.rotation.x=0; o.visible=false;
  if(S.view==='fp'){ cam.theta+=((Math.atan2(-L.fx,-L.fz)-cam.theta+Math.PI*3)%(Math.PI*2)-Math.PI)*Math.min(1,dt*1.5); } cam.target.lerp(new V3(P.x,P.y+2.4,P.z),Math.min(1,dt*8)); jumpReq=false; };
function trainKey(){ if(TRIDE){ trainExit(); return; } var tr=trainNear(); if(tr) trainEnter(tr); else { var n=trainSpawn(); if(n) trainEnter(n); } }
function trainNear(){ var best=null, bd=7; TRAINS.forEach(function(tr){ tr.cars.forEach(function(c){ var d=Math.hypot(hero.pos.x-c.x,hero.pos.z-c.z); if(d<bd){ bd=d; best=tr; } }); }); return best; }
var trT=0;
function trainFrame(dt){ TRAINS.slice().forEach(function(tr){ trainStep(tr,dt); }); var h=$('.bkg-trainhud'); if(h&&TRIDE){ var sp=h.querySelector('.tspd'), t=Math.round(Math.abs(TRIDE.v)*3.6*1.7)+' km/h'+(TRIDE.v<-0.1?' ⟲':''); if(sp.textContent!==t) sp.textContent=t; }
  trT-=dt; if(trT<=0){ trT=0.5; if(TRK.dirty) trkBuild(); var near=false; if(S.walking&&!S.driving&&!TRIDE&&TRK.segs.length){ var nt=nearestTrack(hero.pos.x,hero.pos.z,14); near=!!nt; } var b=$('.bkg-trainbtn'); if(b){ var tn=trainNear(); b.style.display=(near||tn)&&!TRIDE?'block':'none'; b.textContent=tn?'\uD83D\uDE86 上火車':'\uD83D\uDE86 召喚火車'; } } }
(function(){ var b=document.createElement('button'); b.className='bkg-trainbtn'; b.textContent='\uD83D\uDE86 召喚火車'; root.appendChild(b); b.addEventListener('pointerdown',function(e){ e.preventDefault(); e.stopPropagation(); trainKey(); }); })();
window.addEventListener('keydown',function(e){ if(TRIDE&&e.code==='KeyE'){ e.stopImmediatePropagation(); e.preventDefault(); trainExit(); } },true);
var _apR=addPiece; addPiece=function(p,silent){ var r=_apR(p,silent); if(r!==false&&DEF[p.t]&&DEF[p.t].cat==='rail') TRK.dirty=true; return r; };
var _rpR=removePiece; removePiece=function(id,silent){ var p=pieces.get(id); var r=_rpR(id,silent); if(p&&DEF[p.t]&&DEF[p.t].cat==='rail') TRK.dirty=true; return r; };
var _ldR=loadData; loadData=function(s){ TRAINS.slice().forEach(trainRemove); var r=_ldR(s); TRK.dirty=true; return r; };

/* ================= v29 工廠流水線＋公司經營：輸送帶把原料送進機器，一站一站加工，最後到出貨站賣錢 =================
   煉鋼廠：鐵礦料斗 → 高爐 → 轉爐 → 連鑄機 → 軋鋼機（鋼筋）
   塑膠廠：原油儲槽 → 裂解塔 → 聚合反應槽 → 造粒機 → 射出成型機（塑膠玩具）
   砂石場：採石機台 → 顎式碎石機 → 振動篩分機 → 洗砂機（洗選砂）
   共用：包裝機（售價 ×1.4）、出貨站、機械手臂、煙囪、輸送帶 */
CATS.push(['fact','工廠']); CATCOLOR.fact=1;
var GOODS={ore:['鐵礦石',0x8a5a46,2],pigiron:['生鐵',0x4a4a50,6],steel:['鋼水',0xff7a2a,12],billet:['鋼胚',0xa0a6ae,17],rebar:['鋼筋',0x5d6168,28],
  crude:['原油',0x161616,3],naphtha:['石腦油',0xe8d070,8],resin:['塑膠原料',0xf2f2f2,14],pellet:['塑膠粒',0x6ac8ff,20],toy:['塑膠玩具',0xff5a8a,44],
  rock:['原石',0x8c9196,1],gravel:['碎石',0xa09888,3],sand:['砂',0xe0cf92,6],wsand:['洗選砂',0xf5e6b0,10]};
var FX={dark:SM({color:0x3a3f46,roughness:0.6,metalness:0.4}),steel:SM({color:0xb0b6be,roughness:0.35,metalness:0.6}),fire:SM({color:0xff8a2a,emissive:0xff5a10,emissiveIntensity:1.8}),yel:SM({color:0xffc21a,roughness:0.5}),
  rust:SM({color:0x8a5a46,roughness:0.9}),glass:SM({color:0x6fd0ff,transparent:true,opacity:0.6,roughness:0.1}),scr:SM({color:0x1e3a5a,emissive:0x2a7ad0,emissiveIntensity:0.8}),rubber:SM({color:0x222222,roughness:0.9}),white:SM({color:0xeeeeee,roughness:0.5})};
var beltTex=(function(){ var c=document.createElement('canvas'); c.width=32; c.height=64; var x=c.getContext('2d'); x.fillStyle='#2a2c30'; x.fillRect(0,0,32,64); x.fillStyle='#3a3d42'; for(var i=0;i<8;i++) x.fillRect(0,i*8,32,3); x.fillStyle='#ffc21a'; x.beginPath(); x.moveTo(16,6); x.lineTo(26,20); x.lineTo(6,20); x.fill(); var t=new T.CanvasTexture(c); t.wrapS=t.wrapT=T.RepeatWrapping; return t; })();
var BELTM=new T.MeshStandardMaterial({map:beltTex,roughness:0.8});
D('CONV','輸送帶（箭頭方向）','fact',2,2,1,function(){ var top=new T.BoxGeometry(1.8,0.06,1.98); top.translate(0,0.36,0); return {parts:[[bx(1.98,0.3,1.98,0,0.15,0),0],[bx(0.12,0.2,1.98,0.94,0.38,0),1],[bx(0.12,0.2,1.98,-0.94,0.38,0),1],[top,2]]}; },{acc:[FX.yel,BELTM],dc:3,fac:{k:'belt'}});
function fbase(){ return [bx(3.96,0.3,3.96,0,0.15,0),1]; }
function M4(id,n,h,geo,fac,dc,acc){ D(id,n,'fact',4,4,h,function(){ var g=geo(); g.parts.unshift(fbase()); return g; },{acc:[FX.dark].concat(acc||[FX.steel,FX.fire,FX.yel]),dc:dc||0,fac:fac}); }
M4('OREHOP','鐵礦料斗（原料）',10,function(){ var f=new T.CylinderGeometry(1.8,0.5,1.8,4,1,true); f.rotateY(Math.PI/4); f.translate(0,2.6,0); var p=[[f,2],[bx(0.9,0.5,1.6,0,1.4,1.2),2]]; [[-1.4,-1.4],[1.4,-1.4],[-1.4,1.4],[1.4,1.4]].forEach(function(q){ p.push([cyl(0.12,0.12,3.4,6,q[0],1.9,q[1]),2]); }); p.push([new T.DodecahedronGeometry(1.1,0).translate(0,3.6,0),5]); return {parts:p}; },{k:'src',out:'ore',time:2.5,cost:2},1,[FX.steel,FX.fire,FX.yel,FX.rust]);
M4('BLASTF','高爐',24,function(){ var p=[[cyl(1.2,1.5,6.5,16,0,3.6,0),0],[cyl(0.6,1.2,1.4,16,0,7.5,0),2],[cyl(0.35,0.35,1.6,10,0,8.9,0),2],[new T.TorusGeometry(1.55,0.18,8,20).rotateX(Math.PI/2).translate(0,1.3,0),3],[bx(0.8,0.6,0.8,0,0.9,1.6),3]]; p.push([cyl(0.25,0.25,6,8,1.6,3.6,-1.2),2]); return {parts:p}; },{k:'proc',in:{ore:2},out:'pigiron',time:5},5);
M4('BOF','轉爐',14,function(){ var v=new T.CylinderGeometry(1.1,1.3,2.6,16); v.rotateX(0.35); v.translate(0,2.6,0); return {parts:[[v,0],[new T.CylinderGeometry(0.75,0.75,0.2,16).rotateX(0.35).translate(0,3.95,-0.45),3],[bx(0.3,3,0.5,-1.6,1.8,0),2],[bx(0.3,3,0.5,1.6,1.8,0),2],[cylX(0.25,3.6,10,0,2.6,0),2]]}; },{k:'proc',in:{pigiron:1},out:'steel',time:4},8);
M4('CASTER','連鑄機',7,function(){ var rl=[]; for(var i=0;i<5;i++) rl.push([cylX(0.22,3.2,10,0,0,-1.6+i*0.8),1]); return {parts:[[bx(3.6,0.5,3.8,0,0.55,0),0],[bx(3.8,0.2,0.3,0,1.25,-1.85),2],[bx(3.8,0.2,0.3,0,1.25,1.85),2],[bx(1.2,1.6,1.2,0,1.6,-1.2),0],[bx(1.0,0.15,3.4,0,1.15,0),3]],spins:[{parts:rl,c:[0,1.0,0],rel:1,axis:'x',kind:'fact'}]}; },{k:'proc',in:{steel:1},out:'billet',time:3},3);
M4('ROLLMILL','軋鋼機',9,function(){ var rl=[[cylX(0.55,3.0,16,0,0.6,0),1],[cylX(0.55,3.0,16,0,-0.6,0),1]]; return {parts:[[bx(0.5,3.2,1.4,-1.7,1.9,0),0],[bx(0.5,3.2,1.4,1.7,1.9,0),0],[bx(3.9,0.4,1.4,0,3.5,0),0],[bx(2.8,0.3,1.2,0,0.6,1.4),2],[bx(0.8,0.8,0.8,1.6,3.9,0),4]],spins:[{parts:rl,c:[0,1.9,0],rel:1,axis:'x',kind:'fact'}]}; },{k:'proc',in:{billet:1},out:'rebar',time:3},2);
M4('OILTANK','原油儲槽（原料）',12,function(){ var p=[[cyl(1.85,1.85,3.6,20,0,2.1,0),0],[cyl(1.9,1.6,0.4,20,0,4.1,0),0],[bx(0.08,3.6,0.4,1.88,2.1,0.6),2],[bx(0.7,0.6,1.0,0,0.7,1.8),2]]; for(var i=0;i<6;i++) p.push([bx(0.4,0.04,0.06,1.95,0.6+i*0.6,0.6),2]); return {parts:p}; },{k:'src',out:'crude',time:3,cost:3},0);
M4('CRACKER','裂解塔',28,function(){ var p=[[cyl(0.85,0.95,9.6,14,0,5.1,0),0],[cyl(0.5,0.85,0.8,14,0,10.3,0),2]]; for(var i=1;i<5;i++) p.push([new T.TorusGeometry(1.05,0.08,6,18).rotateX(Math.PI/2).translate(0,i*2,0),4]); p.push([cyl(0.18,0.18,9,8,1.4,4.8,1.2),2],[bx(1.6,0.3,0.3,0.6,9.2,1.2),2],[sph(0.12,0,10.9,0),3]); return {parts:p}; },{k:'proc',in:{crude:1},out:'naphtha',time:4},0);
M4('REACTOR','聚合反應槽',13,function(){ var p=[[sph(1.45,0,2.9,0,18,12),0],[cyl(0.35,0.35,1.0,10,0,4.6,0),2],[bx(0.6,0.5,0.6,0,5.2,0),4]]; [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(q){ p.push([cyl(0.12,0.12,2.2,6,q[0],1.3,q[1]),2]); }); p.push([bx(0.5,1.2,0.3,0,1.9,1.55),5]); return {parts:p}; },{k:'proc',in:{naphtha:1},out:'resin',time:5},0,[FX.steel,FX.fire,FX.yel,FX.scr]);
M4('PELLETIZER','造粒機',8,function(){ var h=new T.CylinderGeometry(0.9,0.35,1.1,4,1,true); h.rotateY(Math.PI/4); h.translate(0,2.6,-0.8); return {parts:[[bx(3.2,1.4,2.4,0,1.0,-0.4),0],[h,2],[cylZ(0.35,2.0,12,0,1.2,1.0),2],[bx(0.8,0.8,0.5,1.2,1.2,1.3),4]]}; },{k:'proc',in:{resin:1},out:'pellet',time:3},9,[FX.steel,FX.fire,FX.yel,FX.scr]);
M4('MOLDER','射出成型機',8,function(){ return {parts:[[bx(3.6,1.2,3.8,0,0.9,0),0],[bx(1.8,1.3,1.6,0,2.15,-0.9),0],[cylZ(0.3,1.8,12,0,2.0,0.8),2],[bx(0.9,0.6,0.08,1.3,1.7,1.92),5],[bx(1.2,0.6,0.6,0,2.9,-0.9),3]]}; },{k:'proc',in:{pellet:2},out:'toy',time:4},4,[FX.steel,FX.fire,FX.yel,FX.scr]);
M4('DIGGER','採石機台（原料）',10,function(){ var bw=[]; for(var i=0;i<6;i++){ var a=i/6*Math.PI*2; bw.push([bx(0.15,0.4,0.4,0,Math.sin(a)*1.1,Math.cos(a)*1.1),4]); } bw.push([cylX(1.1,0.2,16,0,0,0),1]); return {parts:[[new T.DodecahedronGeometry(1.3,0).translate(-0.6,1.4,-0.8),5],[bx(1.2,1.4,1.2,1.2,1.0,-1.0),0],[bx(1.0,0.3,2.0,0.6,0.8,1.0),2]],spins:[{parts:bw,c:[-0.6,2.2,0.6],rel:1,axis:'x',kind:'fact'}]}; },{k:'src',out:'rock',time:2,cost:1},1,[FX.steel,FX.fire,FX.yel,SM({color:0x8c9196,roughness:0.9})]);
M4('CRUSHER','顎式碎石機',10,function(){ var fw=[[cylX(0.9,0.25,16,1.75,0,0),1],[cylX(0.9,0.25,16,-1.75,0,0),1]]; return {parts:[[bx(3.0,2.4,3.0,0,1.5,0),0],[new T.CylinderGeometry(1.4,0.8,1.0,4,1,true).rotateY(Math.PI/4).translate(0,3.2,0),2],[bx(2.0,0.4,1.0,0,0.6,1.6),2]],spins:[{parts:fw,c:[0,2.0,-0.6],rel:1,axis:'x',kind:'fact'}]}; },{k:'proc',in:{rock:1},out:'gravel',time:3},1);
M4('VSCREEN','振動篩分機',8,function(){ var d=new T.BoxGeometry(3.0,0.25,3.6); d.rotateX(-0.25); d.translate(0,2.1,0); var d2=d.clone().translate(0,-0.6,0); return {parts:[[d,0],[d2,2],[bx(0.2,1.6,0.2,-1.4,1.0,-1.4),2],[bx(0.2,1.6,0.2,1.4,1.0,-1.4),2],[bx(0.2,1.0,0.2,-1.4,0.8,1.4),2],[bx(0.2,1.0,0.2,1.4,0.8,1.4),2],[bx(0.6,0.5,0.6,1.7,1.5,0),4]]}; },{k:'proc',in:{gravel:1},out:'sand',time:3,shake:1},2);
M4('SANDWASH','洗砂機',8,function(){ var wh=[]; for(var i=0;i<8;i++){ var a=i/8*Math.PI*2; wh.push([bx(0.15,0.35,0.5,0,Math.sin(a)*1.2,Math.cos(a)*1.2),1]); } wh.push([cylX(1.25,0.12,18,0,0,0),1]); return {parts:[[bx(3.4,1.2,3.0,0,0.9,-0.3),0],[bx(3.0,0.1,2.6,0,1.45,-0.3),5]],spins:[{parts:wh,c:[0,1.9,0.4],rel:1,axis:'x',kind:'fact'}]}; },{k:'proc',in:{sand:1},out:'wsand',time:3},9,[FX.steel,FX.fire,FX.yel,FX.glass]);
M4('PACKER','包裝機（售價 ×1.4）',8,function(){ var p=[[bx(3.2,1.8,2.4,0,1.2,0),0],[bx(2.6,0.6,0.1,0,1.6,1.22),5],[bx(0.7,0.7,0.7,-1.2,0.65,1.7),4],[bx(0.7,0.7,0.7,-1.2,1.35,1.7),4]]; return {parts:p}; },{k:'pack',time:2.5},2,[FX.steel,FX.fire,SM({color:0xc49a5c,roughness:0.8}),FX.scr]);
M4('SHIPDOCK','出貨站（自動販售）',7,function(){ var p=[[bx(3.8,0.6,3.8,0,0.6,0),0],[bx(3.8,2.4,0.2,0,2.1,-1.8),0],[bx(2.6,0.7,0.1,0,2.6,-1.68),4],[bx(1.0,0.6,1.0,-0.9,1.2,0.4),5],[bx(1.0,0.6,1.0,0.9,1.2,0.4),5],[bx(1.0,0.6,1.0,-0.9,1.8,0.4),5]]; return {parts:p}; },{k:'sink'},6,[FX.steel,FX.fire,FX.yel,SM({color:0xc49a5c,roughness:0.8})]);
M4('ROBOT','機械手臂',10,function(){ var arm=[[cyl(0.35,0.4,0.5,12,0,0,0),1],[bx(0.3,2.0,0.3,0,1.2,0),4],[bx(0.3,0.3,1.6,0,2.2,0.7),4],[bx(0.5,0.3,0.3,0,2.0,1.5),1]]; return {parts:[[cyl(0.7,0.8,0.6,14,0,0.6,0),0]],spins:[{parts:arm,c:[0,1.1,0],rel:1,axis:'y',kind:'always',speed:0.8}]}; },{k:'deco'},2);
M4('CHIMNEY','工廠煙囪',30,function(){ return {parts:[[cyl(0.7,1.1,11.4,14,0,5.9,0),0],[new T.TorusGeometry(0.75,0.12,6,16).rotateX(Math.PI/2).translate(0,10.4,0),4],[new T.TorusGeometry(0.85,0.12,6,16).rotateX(Math.PI/2).translate(0,8.0,0),4]]}; },{k:'deco',smoke:1},5);
var FACPRICE={CONV:20,OREHOP:400,BLASTF:1200,BOF:900,CASTER:800,ROLLMILL:1000,OILTANK:500,CRACKER:1300,REACTOR:1100,PELLETIZER:800,MOLDER:1400,DIGGER:300,CRUSHER:600,VSCREEN:500,SANDWASH:700,PACKER:900,SHIPDOCK:300,ROBOT:400,CHIMNEY:200};
Object.keys(FACPRICE).forEach(function(k){ IT('p_'+k,DEF[k].n,{piece:k,stack:k==='CONV'?64:8,emo:k==='CONV'?'➡\uFE0F':'\uD83C\uDFED'}); });
/* ---------- 運轉 ---------- */
var FAC={dirty:true,belts:new Map(),macs:new Map(),items:[],sold:0,soldT:0,warnT:0}, BELT_SPD=0.9, FIM={};
function facFwd(r){ return [[0,1],[1,0],[0,-1],[-1,0]][((r%4)+4)%4]; }
function facAt(x,y,z){ for(var dy=0;dy<=1;dy++){ var o=occ.get(key(Math.floor(x),y+dy,Math.floor(z))); if(o!==undefined) return o; } var o2=occ.get(key(Math.floor(x),y-1,Math.floor(z))); return o2; }
function facBuild(){ FAC.dirty=false; var nb=new Map(), nm=new Map();
  pieces.forEach(function(p){ var d=DEF[p.t]; if(!d||!d.fac) return; var dm=dims(d,p.r), cx=p.x+dm[0]/2, cz=p.z+dm[1]/2, fw=facFwd(p.r);
    if(d.fac.k==='belt'){ var old=FAC.belts.get(p.id); nb.set(p.id,{p:p,fw:fw,cx:cx,cz:cz,y:p.y*PH+0.62,items:old?old.items:[],front:facAt(cx+fw[0]*1.5,p.y,cz+fw[1]*1.5)}); }
    else { var om=FAC.macs.get(p.id), Dd=(fw[0]?dm[0]:dm[1]); nm.set(p.id,om?Object.assign(om,{p:p,fw:fw,cx:cx,cz:cz,outAt:facAt(cx+fw[0]*(Dd/2+0.5),p.y,cz+fw[1]*(Dd/2+0.5))}):{p:p,f:d.fac,fw:fw,cx:cx,cz:cz,buf:{},busy:false,prog:0,out:[],srcT:d.fac.time||2,outAt:facAt(cx+fw[0]*(Dd/2+0.5),p.y,cz+fw[1]*(Dd/2+0.5)),run:0}); } });
  FAC.belts.forEach(function(b,id){ if(!nb.has(id)) b.items.forEach(function(it){ scene.remove(it.m); }); }); FAC.belts=nb; FAC.macs=nm; }
function goodMesh(g,pk){ var k=g+(pk?'_p':''), m=FIM[k]; if(!m){ m=FIM[k]=new T.MeshStandardMaterial({color:pk?0xc49a5c:GOODS[g][1],roughness:0.6,emissive:g==='steel'?0xff4a00:0x000000,emissiveIntensity:g==='steel'?1.2:0}); }
  var geo=pk?new T.BoxGeometry(0.7,0.55,0.7):g==='rebar'?new T.CylinderGeometry(0.08,0.08,1.3,6).rotateZ(Math.PI/2):g==='billet'?new T.BoxGeometry(0.5,0.4,1.1):g==='toy'?new T.DodecahedronGeometry(0.32,0):g==='crude'||g==='naphtha'?new T.CylinderGeometry(0.3,0.3,0.6,10):new T.DodecahedronGeometry(0.28,0);
  var me=new T.Mesh(geo,m); me.castShadow=true; scene.add(me); return me; }
function beltRoom(b){ return b.items.every(function(it){ return it.t>=0.5; })&&b.items.length<2; }
function beltPut(b,g,pk){ var it={g:g,pk:!!pk,t:0,m:goodMesh(g,pk)}; b.items.push(it); posItem(b,it); }
function posItem(b,it){ it.m.position.set(b.cx+b.fw[0]*(it.t*2-1),b.y+0.2,b.cz+b.fw[1]*(it.t*2-1)); it.m.rotation.y=Math.atan2(b.fw[0],b.fw[1]); }
function facSpd(){ return 1+Math.min(10,COMP.staff||0)*0.08; }
function macAccept(m,it){ var f=m.f; if(f.k==='sink'){ facSell(m,it.g,it.pk); return true; }
  if(f.k==='pack'){ if(it.pk) return false; var n=0; for(var k in m.buf) n+=m.buf[k].length||0; if((m.pq||[]).length>=3) return false; (m.pq=m.pq||[]).push(it.g); return true; }
  if(f.k!=='proc'||!f.in[it.g]) return false; if((m.buf[it.g]||0)>=f.in[it.g]*3) return false; m.buf[it.g]=(m.buf[it.g]||0)+1; return true; }
function facSell(m,g,pk){ var v=Math.round(GOODS[g][2]*(pk?1.4:1)*(1+0.05*((COMP.level||1)-1))); CAR.money+=v; COMP.rev=(COMP.rev||0)+v; COMP.today=(COMP.today||0)+v; FAC.sold+=v; COMP.made=COMP.made||{}; COMP.made[g]=(COMP.made[g]||0)+1;
  (COMP.orders||[]).forEach(function(o){ if(!o.done&&o.g===g){ o.have++; if(o.have>=o.q){ o.done=true; CAR.money+=o.r; COMP.rev+=o.r; toast('\uD83D\uDCCB 訂單完成！'+o.who+'付了獎金 '+fmtB(o.r)); snd('pick'); } } });
  compLevel(); FAC.dirtyMoney=true; puff(m.cx,m.p.y*PH+2.5,m.cz,0xffd23a,0.3,1.5); }
function facStep(dt){ if(FAC.dirty) facBuild(); var spd=facSpd();
  FAC.belts.forEach(function(b){ if(!b.items.length) return; b.items.sort(function(a,c){ return c.t-a.t; }); var lim=1;
    b.items.forEach(function(it){ it.t=Math.min(lim,it.t+dt*BELT_SPD*spd); lim=it.t-0.5; posItem(b,it); });
    var h=b.items[0]; if(h&&h.t>=1&&b.front!==undefined){ var nb2=FAC.belts.get(b.front); if(nb2&&nb2!==b){ if(beltRoom(nb2)){ b.items.shift(); h.t=0; nb2.items.push(h); posItem(nb2,h); } }
      else { var m=FAC.macs.get(b.front); if(m&&macAccept(m,h)){ b.items.shift(); scene.remove(h.m); } } } });
  FAC.macs.forEach(function(m){ var f=m.f; if(f.k==='deco'){ if(f.smoke&&Math.random()<dt*1.5) puff(m.cx,m.p.y*PH+12,m.cz,0xbbbbbb,0.9,3); return; }
    if(m.out.length){ var ob=FAC.belts.get(m.outAt); if(ob&&beltRoom(ob)){ var o=m.out.shift(); beltPut(ob,o[0],o[1]); } }
    m.run=Math.max(0,m.run-dt);
    if(f.k==='src'){ if(m.out.length<2){ m.srcT-=dt*spd; if(m.srcT<=0){ var c=S.mode==='survival'||S.facCost?f.cost:0; if(c&&CAR.money<c){ m.srcT=1; if(clock-FAC.warnT>20){ FAC.warnT=clock; toast('\uD83C\uDFED 積木幣不足，原料進不來（需要 '+fmtB(c)+'）'); } } else { CAR.money-=c; COMP.cost=(COMP.cost||0)+c; COMP.todayC=(COMP.todayC||0)+c; m.out.push([f.out,false]); m.srcT=f.time; m.run=f.time; FAC.dirtyMoney=true; } } } }
    else if(f.k==='proc'||f.k==='pack'){ if(!m.busy&&m.out.length<3){ if(f.k==='pack'){ if(m.pq&&m.pq.length){ m.cur=m.pq.shift(); m.busy=true; m.prog=0; } }
        else { var ok=true; for(var g in f.in) if((m.buf[g]||0)<f.in[g]) ok=false; if(ok){ for(var g2 in f.in) m.buf[g2]-=f.in[g2]; m.busy=true; m.prog=0; } } }
      if(m.busy){ m.prog+=dt*spd/f.time; m.run=0.5; if(m.prog>=1){ m.busy=false; m.out.push(f.k==='pack'?[m.cur,true]:[f.out,false]); } } }
    if(m.run>0){ var u=m.p.obj&&m.p.obj.userData; if(u&&u.spins) u.spins.forEach(function(s){ if(s.kind==='fact') s.m.rotation[s.axis||'x']+=dt*4; }); if(f.shake&&m.p.obj) m.p.obj.position.y+=Math.sin(clock*60)*0.01;
      var ht=DEF[m.p.t].h*PH; if(ht>5&&Math.random()<dt*0.9) puff(m.cx,m.p.y*PH+ht+0.3,m.cz,m.p.t==='BLASTF'||m.p.t==='BOF'?0x999999:0xdddddd,0.6,2.5); } });
  beltTex.offset.y=(beltTex.offset.y-dt*BELT_SPD*spd*0.5)%1; FX.fire.emissiveIntensity=1.5+Math.sin(clock*9)*0.3;
  FAC.soldT-=dt; if(FAC.soldT<=0){ FAC.soldT=12; if(FAC.sold){ toast('\uD83C\uDFED 出貨收入 +'+fmtB(FAC.sold)); FAC.sold=0; } if(FAC.dirtyMoney){ FAC.dirtyMoney=false; try{ carSave(); carHud(); }catch(e){ bkgErr(e,'w_fact'); } } } }
var _apFa=addPiece; addPiece=function(p,silent){ var r=_apFa(p,silent); if(r!==false&&DEF[p.t]&&DEF[p.t].fac) FAC.dirty=true; return r; };
var _rpFa=removePiece; removePiece=function(id,silent){ var p=pieces.get(id); var r=_rpFa(id,silent); if(p&&DEF[p.t]&&DEF[p.t].fac){ FAC.dirty=true; var b=FAC.belts.get(id); if(b){ b.items.forEach(function(it){ scene.remove(it.m); }); b.items=[]; } } return r; };
var _ldFa=loadData; loadData=function(s){ FAC.belts.forEach(function(b){ b.items.forEach(function(it){ scene.remove(it.m); }); }); FAC.belts=new Map(); FAC.macs=new Map(); var r=_ldFa(s); FAC.dirty=true; return r; };
/* ---------- 公司經營 ---------- */
var COMP={};
var CLV=[0,3000,12000,40000,120000,400000];
function compLevel(){ var lv=1; for(var i=1;i<CLV.length;i++) if((COMP.rev||0)>=CLV[i]) lv=i+1; if(COMP.name&&lv>(COMP.level||1)){ COMP.level=lv; toast('\uD83C\uDFE2 '+COMP.name+' 升到 Lv.'+lv+'！出貨售價 +'+(lv-1)*5+'%'); snd('pick'); } COMP.level=Math.max(COMP.level||1,lv); }
var CITYN=['安田市','青川市','北港市','南灣市','東陵市'], ORDG=['rebar','billet','toy','pellet','wsand','gravel','sand'];
function compOrders(){ COMP.orders=(COMP.orders||[]).filter(function(o){ return !o.done&&o.due>(COMP.day||0); }); while(COMP.orders.length<3){ var g=ORDG[Math.floor(Math.random()*ORDG.length)], q=10+Math.floor(Math.random()*4)*10; COMP.orders.push({g:g,q:q,have:0,r:Math.round(GOODS[g][2]*q*1.6/10)*10,due:(COMP.day||0)+3,who:CITYN[Math.floor(Math.random()*CITYN.length)]+'建設'}); } }
var compT=0, DAYLEN=360;
function compFrame(dt){ if(!COMP.name) return; COMP.dayT=(COMP.dayT||0)+dt; if(COMP.dayT>=DAYLEN){ COMP.dayT=0; COMP.day=(COMP.day||0)+1; var sal=(COMP.staff||0)*40; CAR.money-=sal; var pr=(COMP.today||0)-(COMP.todayC||0)-sal;
    toast('\uD83D\uDCCA '+COMP.name+' 第 '+COMP.day+' 營業日結算：營收 '+fmtB(COMP.today||0)+'、原料 '+fmtB(COMP.todayC||0)+'、薪水 '+fmtB(sal)+'，'+(pr>=0?'獲利 ':'虧損 ')+fmtB(Math.abs(pr)));
    COMP.hist=(COMP.hist||[]).concat([[COMP.day,COMP.today||0,(COMP.todayC||0)+sal]]).slice(-7); COMP.today=0; COMP.todayC=0; compOrders(); try{ carSave(); carHud(); }catch(e){ bkgErr(e,'w_fact'); } } }
function openCompany(){ var hd=$('.bkg-missions .bkg-invhead b'); if(hd) hd.textContent='\uD83C\uDFED 公司經營'; $('.bkg-missions').classList.add('open'); renderCompany(); if(document.pointerLockElement) document.exitPointerLock(); }
function renderCompany(){ var box=$('.bkg-misbody'); if(!box) return; var hd=$('.bkg-missions .bkg-invhead b'); if(hd&&hd.textContent!=='\uD83C\uDFED 公司經營') return; box.innerHTML='';
  function card(t,s,fn){ var b=document.createElement('button'); b.className='bkg-miscard'; b.innerHTML='<b>'+t+'</b>'+(s?'<span>'+s+'</span>':''); if(fn) b.onclick=fn; else b.style.opacity=0.8; box.appendChild(b); return b; }
  function sec(t){ var d=document.createElement('div'); d.style.cssText='font-size:13px;font-weight:bold;margin:10px 2px 4px;color:#555'; d.textContent=t; box.appendChild(d); }
  if(!COMP.name){ card('\uD83C\uDFE2 創立公司（'+fmtB(300)+'）','可以雇用員工提高產能、接訂單賺獎金；工廠產品賣出的錢會進你的積木幣',function(){ if(CAR.money<300){ toast('積木幣不夠（需要 '+fmtB(300)+'）'); return; } askText('幫你的公司取名字（可以用中文）',(CITYN[0])+'積木工業',function(n){ if(!n) return; n=n.trim().slice(0,16); if(!n) return; CAR.money-=300; COMP={name:n,level:1,rev:0,cost:0,staff:0,day:0,dayT:0,today:0,todayC:0,orders:[],made:{}}; compOrders(); try{ carSave(); carHud(); }catch(e){ bkgErr(e,'w_fact'); } toast('\uD83C\uDF89 '+n+' 成立了！'); renderCompany(); }); }); }
  else { var st=document.createElement('div'); st.style.cssText='padding:9px 11px;margin:4px 0 6px;border-radius:12px;background:linear-gradient(135deg,rgba(47,111,228,.12),rgba(255,194,26,.14));font-size:13px;line-height:1.6';
    var mk=0, run=0; FAC.macs.forEach(function(m){ if(m.f.k!=='deco'){ mk++; if(m.run>0) run++; } });
    st.innerHTML='<b style="font-size:16px">\uD83C\uDFE2 '+escHTML(COMP.name)+'</b>　Lv.'+(COMP.level||1)+'<br>\uD83D\uDCB0 積木幣 '+fmtB(CAR.money)+'　\uD83D\uDCC8 累計營收 '+fmtB(COMP.rev||0)+'<br>今日：營收 '+fmtB(COMP.today||0)+'／原料 '+fmtB(COMP.todayC||0)+'　\uD83D\uDC77 員工 '+(COMP.staff||0)+' 人（產能 ×'+facSpd().toFixed(2)+'）<br>\uD83C\uDFED 機台 '+mk+' 台（運轉中 '+run+'）　下次結算：'+Math.ceil((DAYLEN-(COMP.dayT||0))/60)+' 分鐘後'+((COMP.level||1)<CLV.length?'<br>升級還差 '+fmtB(Math.max(0,CLV[COMP.level||1]-(COMP.rev||0))):'');
    box.appendChild(st);
    sec('\uD83D\uDC77 員工'); card('➕ 招募員工（'+fmtB(150)+'，日薪 '+fmtB(40)+'）','每位員工讓所有機台快 8%（最多 10 人）',function(){ if((COMP.staff||0)>=10){ toast('已經 10 人了'); return; } if(CAR.money<150){ toast('積木幣不夠'); return; } CAR.money-=150; COMP.staff=(COMP.staff||0)+1; toast('\uD83D\uDC77 新員工報到！'); try{ carSave(); carHud(); }catch(e){ bkgErr(e,'w_fact'); } renderCompany(); });
    if(COMP.staff) card('➖ 資遣一位員工','',function(){ COMP.staff--; renderCompany(); });
    sec('\uD83D\uDCCB 訂單（出貨就會自動累計）'); compOrders(); COMP.orders.forEach(function(o){ card((o.done?'✅ ':'\uD83D\uDCE6 ')+o.who+'：'+GOODS[o.g][0]+' '+o.have+'/'+o.q,'獎金 '+fmtB(o.r)+'　期限：第 '+o.due+' 營業日',null); });
    if(COMP.hist&&COMP.hist.length){ sec('\uD83D\uDCCA 最近營業日'); card(COMP.hist.map(function(h){ return '第'+h[0]+'天 '+(h[1]-h[2]>=0?'+':'')+fmtB(h[1]-h[2]); }).join('　'),'',null); } }
  sec('\uD83C\uDFED 一鍵放置整條產線（沙盒無限建造模式）');
  [['g_steel','\uD83D\uDD25 煉鋼廠','鐵礦石 → 生鐵 → 鋼水 → 鋼胚 → 鋼筋 → 包裝 → 出貨'],['g_plastic','\uD83E\uDDEA 塑膠廠','原油 → 石腦油 → 塑膠原料 → 塑膠粒 → 塑膠玩具 → 包裝 → 出貨'],['g_quarry','⛰\uFE0F 砂石場','原石 → 碎石 → 砂 → 洗選砂 → 出貨']].forEach(function(t){ card(t[1],t[2],function(){ if(S.mode==='survival'){ toast('生存模式請用下面的「購買機台」，自己擺放'); return; } $('.bkg-missions').classList.remove('open'); if(S.walking) setWalking(false); loadTemplate(t[0]); toast('\uD83D\uDC46 點地面放下整條產線（記得留空間）'); }); });
  sec('\uD83D\uDED2 購買機台（放進背包，生存模式用）'); Object.keys(FACPRICE).forEach(function(k){ card(DEF[k].n+'　'+fmtB(FACPRICE[k]),'',function(){ if(CAR.money<FACPRICE[k]){ toast('積木幣不夠'); return; } CAR.money-=FACPRICE[k]; addItem('p_'+k,1); renderHotbar(); try{ carSave(); carHud(); }catch(e){ bkgErr(e,'w_fact'); } toast('\uD83D\uDED2 買了 '+DEF[k].n+'，在背包裡'); renderCompany(); }); });
  var tip=document.createElement('div'); tip.style.cssText='font-size:12px;opacity:.75;margin:10px 4px'; tip.textContent='玩法：原料機台的出口（箭頭方向）接上輸送帶，輸送帶的箭頭對準下一台機器，最後送到出貨站就會自動賣錢。輸送帶可以轉彎，也可以用「連續拖曳」一次鋪一排。'; box.appendChild(tip); }
SNAPX.push(function(o){ if(COMP.name) o.comp=COMP; }); SNAPL.push(function(d){ COMP=(d.comp&&typeof d.comp==='object')?d.comp:{}; if(COMP.name!==undefined) COMP.name=cleanName(COMP.name,16); });
function facFrame(dt){ facStep(dt); compFrame(dt); }

/* ================= v29 響應式介面（RWD）：依螢幕大小自動縮放介面；電腦用鍵盤滑鼠、手機用觸控，各自顯示適合的按鈕 ================= */
var UIZ=[['auto','自動'],[0.8,'小'],[0.9,'偏小'],[1,'標準'],[1.15,'大'],[1.3,'特大']];
S.uiz='auto'; try{ var _u=localStorage.getItem(LS+'uiz'); if(_u) S.uiz=_u==='auto'?'auto':+_u; }catch(e){ bkgErr(e,'w_rwd'); }
var IS_TOUCH=('ontouchstart' in window)||(navigator.maxTouchPoints>0), IS_FINE=window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches;
(function(){ try{ if(!document.querySelector('meta[name=viewport]')){ var m=document.createElement('meta'); m.name='viewport'; m.content='width=device-width, initial-scale=1'; document.head.appendChild(m); } }catch(e){ bkgErr(e,'w_rwd'); } })();
function uiVK(){ if(!IS_TOUCH||!screen.width) return 1; var sw=Math.min(screen.width,screen.height), lw=Math.min(innerWidth,innerHeight); return Math.max(1,Math.min(2.6,lw/sw)); }
function uiAuto(){ var vk=uiVK(), w=(root.clientWidth||innerWidth)/vk, h=(root.clientHeight||innerHeight)/vk, sh=Math.min(w,h), z;
  z=sh<360?0.78:sh<430?0.86:sh<560?0.93:(w>=1700&&h>=900)?1.15:(w>=1300&&h>=760)?1.05:1; return z*vk; }
function uiAuto0(){ var w=root.clientWidth||innerWidth, h=root.clientHeight||innerHeight, sh=Math.min(w,h);
  if(sh<360) return 0.78; if(sh<430) return 0.86; if(sh<560) return 0.93; if(w>=1700&&h>=900) return 1.15; if(w>=1300&&h>=760) return 1.05; return 1; }
function uiApply(){ var z=S.uiz==='auto'?uiAuto():S.uiz; root.style.setProperty('--uiz',String(z)); root.classList.toggle('bkg-touch',IS_TOUCH); root.classList.toggle('bkg-desk',!IS_TOUCH&&IS_FINE);
  var vk=uiVK(), w=(root.clientWidth||innerWidth)/vk, h=(root.clientHeight||innerHeight)/vk; root.classList.toggle('bkg-portrait',h>w*1.1); root.classList.toggle('bkg-narrow',w<520); root.classList.toggle('bkg-wide',w>=1200);
  var b=$('[data-act=uiz]'); if(b){ var e=UIZ.find(function(q){ return q[0]===S.uiz; })||UIZ[0]; b.textContent='\uD83D\uDDA5 介面大小：'+e[1]+(S.uiz==='auto'?'（'+Math.round(z*100)+'%）':''); } }
function uiCycle(){ var i=UIZ.findIndex(function(q){ return q[0]===S.uiz; }); S.uiz=UIZ[(i+1)%UIZ.length][0]; try{ localStorage.setItem(LS+'uiz',String(S.uiz)); }catch(e){ bkgErr(e,'w_rwd'); } uiApply(); toast($('[data-act=uiz]')?$('[data-act=uiz]').textContent:'介面大小已調整'); }
window.addEventListener('resize',function(){ clearTimeout(uiApply.t); uiApply.t=setTimeout(uiApply,150); }); window.addEventListener('orientationchange',function(){ setTimeout(uiApply,300); });
if(window.ResizeObserver){ try{ new ResizeObserver(function(){ clearTimeout(uiApply.t); uiApply.t=setTimeout(uiApply,150); }).observe(root); }catch(e){ bkgErr(e,'w_rwd'); } }
uiApply();
/* 電腦版：鍵盤說明（H 開關），以及額外快捷鍵 */
(function(){ var k=document.createElement('div'); k.className='bkg-keyhelp'; k.innerHTML='<b>⌨\uFE0F 鍵盤操作</b><span>WASD 移動　滑鼠 轉視角</span><span>空白 跳／上浮　Shift 跑步／下潛</span><span>E 上下車　V 切換視角　I 背包</span><span>C 瞄準　G 換槍　T 換武器　B 引爆</span><span>Shift+T 火車　Shift+P 手機　Shift+B 貼紙</span><span>Shift+L 燈光面板　Shift+H 關閉說明</span>'; root.appendChild(k);
  k.addEventListener('pointerdown',function(e){ e.stopPropagation(); k.classList.add('hide'); try{ localStorage.setItem(LS+'keyhelp','0'); }catch(er){ bkgErr(er,'w_rwd'); } });
  try{ if(localStorage.getItem(LS+'keyhelp')==='0') k.classList.add('hide'); }catch(e){ bkgErr(e,'w_rwd'); } })();
window.addEventListener('keydown',function(e){ var tg=e.target&&e.target.tagName; if(tg==='INPUT'||tg==='TEXTAREA') return; if($('.bkg-start')&&$('.bkg-start').style.display!=='none') return;
  var c=e.code, hit=true;
  if(e.shiftKey&&c==='KeyT'&&S.walking&&!S.driving&&typeof trainKey==='function') trainKey();
  else if(e.shiftKey&&c==='KeyB'){ if($('.bkg-stkpanel')) closeStickers(); else openStickers(); }
  else if(e.shiftKey&&c==='KeyP'){ if(typeof DEV!=='undefined'&&DEV) devClose(); else if(S.walking&&!S.driving) openPhone(); }
  else if(e.shiftKey&&c==='KeyL'&&typeof lt2Open==='function'){ if($('.bkg-ltpanel.open')) lt2Close(); else lt2Open(); }
  else if(e.shiftKey&&c==='KeyK'&&typeof lt2CycleMode==='function') lt2CycleMode();
  else if(e.shiftKey&&c==='KeyH'){ var k=$('.bkg-keyhelp'); if(k) k.classList.toggle('hide'); }
  else hit=false;
  if(hit){ e.preventDefault(); e.stopImmediatePropagation(); } },true);

/* ================= v30 專業警示燈 V2：獨立 LED 燈珠、多種閃爍模式、燈罩透光、光暈、真實點光源／聚光燈、旋轉光束、燈光控制面板 =================
   做法：燈具外殼照舊，燈罩改成半透明（不再整塊一起閃）；每顆 LED 由一個共用 InstancedMesh 畫（核心高亮）＋一組 Points 畫光暈；
   最近的幾組燈具才分配真正的 PointLight / SpotLight（數量依「光影」等級，手機低效能可關）。 */
var LT2={on:true,maxLED:2400,fx:[],t:0,lastScan:-9,pl:[],sl:[],sel:null};
var LT2_IDS={LIGHTBAR:'bar',STROBE:'bar',STROBE6:'bar',LBSLIM:'bar',LBRB:'bar',LBRED:'bar',LB2T:'bar2',LBOX:'bar2',LBMINI:'ring',LBSEQ:'bar',PLBQ4:'bar',PLBQ6:'bar',PLBD4:'bar',PLBD6:'bar',ROTBEACON:'ring',ROTRED:'ring',ROTBLUE:'ring',ROTGREEN:'ring',BEACON:'ring'};
var LTCOL={R:[0xff2a1a],B:[0x2f5bff],Y:[0xffb000],O:[0xff6a00],W:[0xf4f8ff],G:[0x20e060],RB:[0xff2a1a,0x2f5bff],RW:[0xff2a1a,0xf4f8ff],YW:[0xffb000,0xf4f8ff]};
var LTCOLN=[['R','紅'],['B','藍'],['Y','黃'],['O','橘'],['W','白'],['G','綠'],['RB','紅藍'],['RW','紅白'],['YW','黃白']];
var LTMODE=[['burst','多段爆閃'],['alt','左右交替'],['fast','單顆快閃'],['out','中央擴散'],['in','兩側集中'],['flow','流水'],['cross','雙排交錯'],['rotate','旋轉'],['ring','環形旋轉'],['marquee','跑馬燈'],['arrowL','⬅ 箭頭'],['arrowR','➡ 箭頭'],['steady','恆亮']];
function lt2Default(t,p){ var col=p&&p.ex&&p.ex.col, m={PLBQ4:1,PLBQ6:1,PLBD4:1,PLBD6:1}, c='Y', md='burst', sp=1;
  if(m[t]) c={RB:'RB',RR:'R',AA:'Y',BB:'B',AR:'RB',AB:'YW'}[col||'RB']||'RB'; else if(t==='LBRB'||t==='LIGHTBAR') c='RB'; else if(t==='LBRED') c='RW'; else if(t==='ROTRED') c='R'; else if(t==='ROTBLUE') c='B'; else if(t==='ROTGREEN') c='G'; else if(t==='STROBE'||t==='STROBE6'||t==='LB2T'||t==='LBOX') c='YW';
  if(LT2_IDS[t]==='ring') md='rotate'; if(t==='LBSEQ') md='arrowR'; if(t==='LBMINI'){ md='fast'; sp=0.5; } if(t==='LB2T'||t==='LBOX') md='cross'; if(m[t]||t==='LBRB'||t==='LBRED') md='alt';
  return {on:true,md:md,col:c,br:1,sp:sp,zL:1,zC:1,zR:1}; }
function lt2Cfg(p){ if(!p.ex) p.ex={}; if(!p.ex.lt) p.ex.lt=lt2Default(p.t,p); return p.ex.lt; }
/* ---- 每種燈具的 LED 排列（依外型包圍盒自動算） ---- */
var LT2_LAY={};
function lt2Layout(t){ if(LT2_LAY[t]) return LT2_LAY[t]; var o=_boL(t,matsFor({t:t,c:DEF[t].dc||0,m:0}),{t:t,c:0,m:0}); o.updateMatrixWorld(true); var bb=new T.Box3().setFromObject(o), L=[], k=LT2_IDS[t];
  var cx=(bb.min.x+bb.max.x)/2, cz=(bb.min.z+bb.max.z)/2, w=bb.max.x-bb.min.x, d=bb.max.z-bb.min.z, h=bb.max.y-bb.min.y;
  if(k==='ring'){ var r=Math.min(w,d)*0.32, y=bb.min.y+h*0.58, n=10; for(var i=0;i<n;i++){ var a=i/n*Math.PI*2; L.push({x:cx+Math.cos(a)*r,y:y,z:cz+Math.sin(a)*r,xn:Math.cos(a),side:Math.cos(a)<-0.3?-1:Math.cos(a)>0.3?1:0,i:i,n:n,row:0,ang:a}); } }
  else { var rows=k==='bar2'?2:1, n=Math.max(4,Math.min(22,Math.round(w/0.3))); for(var rw=0;rw<rows;rw++){ var y2=rows===2?bb.min.y+h*(rw?0.72:0.38):bb.min.y+h*0.62; [1,-1].forEach(function(face){ for(var i=0;i<n;i++){ var xn=(i+0.5)/n*2-1; L.push({x:cx+xn*w*0.45,y:y2,z:face>0?bb.max.z+0.03:bb.min.z-0.03,xn:xn,side:Math.abs(xn)<0.14?0:(xn<0?-1:1),i:i,n:n,row:rw,ang:0,face:face}); } }); } }
  LT2_LAY[t]={leds:L,c:new V3(cx,bb.min.y+h*0.6,cz),r:Math.max(w,d)}; return LT2_LAY[t]; }
/* ---- 閃爍模式（每顆 LED 有自己的相位小偏移，不會整排一起） ---- */
function lt2Rnd(i){ var x=Math.sin(i*127.1+311.7)*43758.5453; return x-Math.floor(x); }
function lt2B(c,e,T){ var md=c.md, xn=e.xn, u, s=e.side, j=lt2Rnd(e.i+e.row*31+(e.face||0)*7)*0.012;
  if(s<0&&!c.zL||s>0&&!c.zR||s===0&&!c.zC) return 0;
  switch(md){
    case 'steady': return 1;
    case 'fast': return ((T*6.5+lt2Rnd(e.i*3+e.row)*0.9)%1)<0.28?1:0;
    case 'alt': u=(T+j)%0.9; var lf=(u<0.06||(u>0.11&&u<0.17)), rt=(u>0.45&&u<0.51)||(u>0.56&&u<0.62); return s<0?(lf?1:0):s>0?(rt?1:0):((lf||rt)?1:0);
    case 'burst': u=(T+j)%1.2; var win=u<0.5?-1:(u>0.6&&u<1.1?1:2); if(win===2) return 0; var q=((u-(win<0?0:0.6))*9)%1; if((win<0&&s>0)||(win>0&&s<0)) return 0; return q<0.42?1:0;
    case 'out': u=(T*1.3)%1.25; return Math.abs(Math.abs(xn)-u)<0.2?1:0;
    case 'in': u=1-((T*1.3)%1.25); return Math.abs(Math.abs(xn)-u)<0.2?1:0;
    case 'flow': u=(T*1.1)%1; var x01=(xn+1)/2, dd=Math.abs(x01-u); dd=Math.min(dd,1-dd); return dd<0.12?1:(dd<0.2?0.35:0);
    case 'cross': u=(T*2+j)%1; var g=((e.i+e.row)%2===0); return (g?u<0.4:(u>0.5&&u<0.9))?1:0;
    case 'rotate': if(e.face===undefined) return Math.pow(Math.max(0,Math.cos(e.ang-T*Math.PI*2.4)),5); return Math.pow(Math.max(0,Math.cos(Math.PI*(xn-Math.sin(T*Math.PI*1.6))*0.9)),6);
    case 'ring': var k=Math.floor(T*e.n*1.6)%e.n; return (e.i===k||e.i===(k+1)%e.n)?1:(e.i===(k+e.n-1)%e.n?0.3:0);
    case 'marquee': return ((e.i+Math.floor(T*9))%4)<2?1:0;
    case 'arrowL': case 'arrowR': u=(T*0.9)%1.35; var ord=md==='arrowR'?(xn+1)/2:(1-xn)/2; return u<1.05?(ord<u?1:0):(u<1.2?1:0);
  } return 0; }
function lt2Color(c,e){ var L=LTCOL[c.col]||LTCOL.Y; if(L.length===1) return L[0]; if(e.side<0) return L[0]; if(e.side>0) return L[1]; return L[(e.i+e.row)%2]; }
/* ---- 共用網格：LED 核心＋光暈 ---- */
var lt2Core=new T.InstancedMesh(new T.BoxGeometry(0.2,0.12,0.05),new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}),LT2.maxLED); lt2Core.count=0; lt2Core.frustumCulled=false; lt2Core.instanceColor=new T.InstancedBufferAttribute(new Float32Array(LT2.maxLED*3),3); scene.add(lt2Core);
var lt2Hot=new T.InstancedMesh(new T.BoxGeometry(0.12,0.05,0.03),new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}),LT2.maxLED); lt2Hot.count=0; lt2Hot.frustumCulled=false; lt2Hot.instanceColor=new T.InstancedBufferAttribute(new Float32Array(LT2.maxLED*3),3); lt2Hot.renderOrder=6; scene.add(lt2Hot);
var _lt2wq=new T.Quaternion(), _lt2rq=new T.Quaternion(), _lt2ax=new V3(0,1,0), _lt2s2=new V3(), _lt2m2=new T.Matrix4(), _lt2v2=new V3(0,0,0);
var lt2HaloTex=(function(){ var c=document.createElement('canvas'); c.width=c.height=64; var x=c.getContext('2d'), g=x.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(0.18,'rgba(255,255,255,0.75)'); g.addColorStop(0.45,'rgba(255,255,255,0.18)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,64,64); return new T.CanvasTexture(c); })();
var lt2HaloG=new T.BufferGeometry(); lt2HaloG.setAttribute('position',new T.BufferAttribute(new Float32Array(LT2.maxLED*3),3)); lt2HaloG.setAttribute('color',new T.BufferAttribute(new Float32Array(LT2.maxLED*3),3)); lt2HaloG.setDrawRange(0,0);
var lt2Halo=new T.Points(lt2HaloG,new T.PointsMaterial({size:1.1,map:lt2HaloTex,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,sizeAttenuation:true,toneMapped:false})); lt2Halo.frustumCulled=false; lt2Halo.renderOrder=5; scene.add(lt2Halo);
/* ---- 燈罩：不再整塊閃，改成半透明燈罩（看得到裡面的 LED） ---- */
var LT2_LENS=new Map();
function lt2IsFlash(m){ if(!m) return false; if(m._ph!==undefined) return true; return m===ACC.strA||m===ACC.strW||m===ACC.stR||m===ACC.stB||m===ACC.stA2||(ACC.sq&&ACC.sq.indexOf(m)>=0); }
var LT2_LC={};
function lt2LensC(m,hex,lv){ var k=m.uuid+'_'+hex+'_'+lv, L=LT2_LC[k]; if(!L){ L=m.clone(); L.color.setHex(hex); L.emissive.setHex(hex); L.emissiveIntensity=[0.12,0.5,1.1][lv]; L.opacity=[0.5,0.62,0.78][lv]; L.transparent=true; L.depthWrite=false; L.roughness=0.1; LT2_LC[k]=L; } return L; }
function lt2Lens(m){ var L=LT2_LENS.get(m); if(!L){ L=m.clone(); L.emissiveIntensity=0.22; L.opacity=0.55; L.transparent=true; L.depthWrite=false; L.roughness=0.08; LT2_LENS.set(m,L); } return L; }
var BEAMM={};
function lt2BeamMat(col){ if(!BEAMM[col]) BEAMM[col]=new T.MeshBasicMaterial({color:col,transparent:true,opacity:0.16,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false}); return BEAMM[col]; }
var _boL=buildObj; buildObj=function(t,mats,p){ var g=_boL(t,mats,p); if(!LT2_IDS[t]||!p) return g;
  var swm=((DEF[t]&&DEF[t].sw)||[]).map(function(i){ return mats[i]; }).filter(Boolean), lens=[]; g.traverse(function(o){ if(!o.isMesh) return; var arr=Array.isArray(o.material); (arr?o.material:[o.material]).forEach(function(m,i){ if(!lt2IsFlash(m)&&swm.indexOf(m)<0) return; if(!o.geometry.boundingBox) o.geometry.computeBoundingBox(); var bc=o.geometry.boundingBox.getCenter(new V3()); lens.push({o:o,i:i,arr:arr,m:m,x:bc.x}); if(arr){ o.material=o.material.slice(); o.material[i]=lt2Lens(m); } else o.material=lt2Lens(m); }); }); g.userData.lt2lens=lens;
  if(LT2_IDS[t]==='ring'&&p.t){ var lay=lt2Layout(t), bm=new T.Group(); bm.position.copy(lay.c); [0,Math.PI].forEach(function(a){ var c=new T.ConeGeometry(1.0,4.2,14,1,true); c.translate(0,-2.1,0); c.rotateZ(Math.PI/2); var m=new T.Mesh(c,lt2BeamMat(0xffb000)); m.rotation.y=a; bm.add(m); }); bm.visible=false; g.add(bm); g.userData.lt2beam=bm; }
  return g; };
/* ---- 光源池（數量固定，避免一直重新編譯著色器） ---- */
function lt2PoolSize(){ var f=S.fx===undefined?2:S.fx; return f<=0?0:f===1?2:f===2?4:6; }
(function(){ for(var i=0;i<6;i++){ var l=new T.PointLight(0xffffff,0,16,2); l.visible=false; scene.add(l); LT2.pl.push(l); } for(var j=0;j<2;j++){ var s=new T.SpotLight(0xffb000,0,30,0.32,0.5,1.6); s.visible=false; scene.add(s); scene.add(s.target); LT2.sl.push(s); } })();
/* ---- 收集燈具（場景上的積木＋正在開的車） ---- */
function lt2Scan(){ var L=[]; pieces.forEach(function(p){ if(LT2_IDS[p.t]&&p.obj) L.push(p); }); if(typeof veh!=='undefined'&&veh) veh.items.forEach(function(it){ if(LT2_IDS[it.t]&&it.obj) L.push(it); }); LT2.fx=L; }
var _lt2v=new V3(), _lt2m=new T.Matrix4(), _lt2c=new T.Color(), _lt2q=new T.Quaternion(), _lt2s=new V3(), _lt2p=new V3();
function lt2Frame(dt){ LT2.t+=dt; if(clock-LT2.lastScan>0.6){ LT2.lastScan=clock; lt2Scan(); }
  var fx=S.fx===undefined?2:S.fx, night=curTheme?curTheme.night:0, cam0=camera.position, n=0, hp=lt2HaloG.attributes.position.array, hc=lt2HaloG.attributes.color.array, groups=[];
  lt2Halo.material.size=(fx<=0?0:(0.9+night*0.9)); lt2Halo.visible=fx>0;
  for(var f=0;f<LT2.fx.length;f++){ var p=LT2.fx[f], o=p.obj; if(!o||!o.parent) continue; var c=lt2Cfg(p); o.getWorldPosition(_lt2p); var dist=_lt2p.distanceTo(cam0); if(dist>180) continue;
    var lay=lt2Layout(p.t), on=c.on&&p.on!==false, T0=LT2.t*c.sp+lt2Rnd(p.id||f)*3, sum=0, sr=0, sg=0, sb=0;
    if(o.userData.lt2beam){ var bm=o.userData.lt2beam, rot=on&&(c.md==='rotate'||c.md==='ring')&&fx>0; bm.visible=rot; if(rot){ bm.rotation.y=-T0*Math.PI*2.4; var bc=LTCOL[c.col]||LTCOL.Y; bm.children.forEach(function(ch,i){ ch.material=lt2BeamMat(bc[i%bc.length]); }); } }
    if(o.userData.lt2lens&&o.userData.lt2lens.length){ var Lc=LTCOL[c.col]||LTCOL.Y, lc0=lay.c.x, lvl=!on?0:(c.md==='steady'?2:1), lens=o.userData.lt2lens;
      for(var li=0;li<lens.length;li++){ var ln=lens[li], hx=Lc.length>1?(ln.x<lc0-0.05?Lc[0]:ln.x>lc0+0.05?Lc[1]:Lc[0]):Lc[0], key=hx+'_'+lvl; if(ln.k===key) continue; ln.k=key; var nm=lt2LensC(ln.m,hx,lvl); if(ln.arr) ln.o.material[ln.i]=nm; else ln.o.material=nm; } }
    var step=dist>110?2:1; o.getWorldQuaternion(_lt2wq);
    for(var i=0;i<lay.leds.length&&n<LT2.maxLED;i+=step){ var e=lay.leds[i], b=on?lt2B(c,e,T0)*c.br:0, col=lt2Color(c,e);
      _lt2v.set(e.x,e.y,e.z).applyMatrix4(o.matrixWorld); var sc=(0.75+Math.min(1.3,b)*0.55)*(dist>60?1+dist/120:1); _lt2s.set(sc,sc,sc); _lt2rq.copy(_lt2wq); if(e.face===undefined){ _lt2q.setFromAxisAngle(_lt2ax,Math.PI/2-e.ang); _lt2rq.multiply(_lt2q); } else if(e.face<0){ _lt2q.setFromAxisAngle(_lt2ax,Math.PI); _lt2rq.multiply(_lt2q); } _lt2m.compose(_lt2v,_lt2rq,_lt2s); lt2Core.setMatrixAt(n,_lt2m); lt2Hot.setMatrixAt(n,_lt2m);
      _lt2c.setHex(col); var k=b>0.02?Math.min(2.2,0.35+b*1.6):0.07; lt2Core.instanceColor.setXYZ(n,_lt2c.r*k,_lt2c.g*k,_lt2c.b*k); var hw=b>0.02?Math.min(1.6,0.5+b*0.9):0, hh=Math.min(1,k*0.25); lt2Hot.instanceColor.setXYZ(n,Math.min(2,_lt2c.r*0.5*k+hw*0.9),Math.min(2,_lt2c.g*0.5*k+hw*0.9),Math.min(2,_lt2c.b*0.5*k+hw*0.9)); if(!b||b<=0.02) lt2Hot.instanceColor.setXYZ(n,0.02,0.02,0.02);
      hp[n*3]=_lt2v.x; hp[n*3+1]=_lt2v.y; hp[n*3+2]=_lt2v.z; var hk=b*(0.35+night*0.75)*(fx>=2?1:0.7); hc[n*3]=_lt2c.r*hk; hc[n*3+1]=_lt2c.g*hk; hc[n*3+2]=_lt2c.b*hk;
      if(b>0.05){ sum+=b; sr+=_lt2c.r*b; sg+=_lt2c.g*b; sb+=_lt2c.b*b; } n++; }
    if(sum>0) groups.push({d:dist,p:_lt2p.clone(),r:sr/sum,g:sg/sum,b:sb/sum,s:Math.min(1,sum/(lay.leds.length*0.35))*c.br,rot:o.userData.lt2beam&&o.userData.lt2beam.visible?o.userData.lt2beam:null,col:(LTCOL[c.col]||LTCOL.Y)[0]}); }
  lt2Core.count=n; lt2Hot.count=n; lt2Core.instanceMatrix.needsUpdate=true; lt2Core.instanceColor.needsUpdate=true; lt2Hot.instanceMatrix.needsUpdate=true; lt2Hot.instanceColor.needsUpdate=true; lt2HaloG.setDrawRange(0,n); lt2HaloG.attributes.position.needsUpdate=true; lt2HaloG.attributes.color.needsUpdate=true;
  /* 只有最近的幾組燈具配真正的光源 */
  var np=lt2PoolSize(); groups.sort(function(a,b){ return a.d-b.d; }); var gi=0;
  for(var li=0;li<LT2.pl.length;li++){ var l=LT2.pl[li], gr=li<np?groups[gi++]:null; if(gr&&gr.d<70){ l.visible=true; l.position.copy(gr.p).add(new V3(0,0.6,0)); l.color.setRGB(gr.r,gr.g,gr.b); l.intensity=gr.s*(2.2+night*6); l.distance=10+night*10; } else { l.visible=li<np; l.intensity=0; } }
  var rg=groups.filter(function(g){ return g.rot; }); for(var si=0;si<LT2.sl.length;si++){ var sl=LT2.sl[si], r=si<(np>=4?2:np>=2?1:0)?rg[si]:null; if(r&&r.d<80){ sl.visible=true; sl.color.setHex(r.col); sl.intensity=(1.5+night*7)*r.s; sl.position.copy(r.p).add(new V3(0,0.4,0)); var a=r.rot.rotation.y, wq=new T.Quaternion(); r.rot.getWorldQuaternion(wq); var dir=new V3(1,-0.25,0).applyQuaternion(wq); sl.target.position.copy(sl.position).addScaledVector(dir,10); } else { sl.visible=si<(np>=4?2:np>=2?1:0); sl.intensity=0; } } }
/* ---- 燈光控制面板 ---- */
var LT2PRE=[['工程車黃燈',{md:'burst',col:'Y',sp:1,br:1}],['警車紅藍',{md:'alt',col:'RB',sp:1,br:1.1}],['救援紅白',{md:'burst',col:'RW',sp:1.1,br:1}],['道路維護黃白',{md:'cross',col:'YW',sp:1,br:1}],['箭頭向左',{md:'arrowL',col:'Y',sp:1,br:1}],['箭頭向右',{md:'arrowR',col:'Y',sp:1,br:1}],['旋轉黃燈',{md:'rotate',col:'Y',sp:1,br:1}]];
function lt2Targets(){ if(S.driving&&veh) return veh.items.filter(function(it){ return LT2_IDS[it.t]; }); var c=S.walking?hero.pos:cam.target, L=[]; pieces.forEach(function(p){ if(LT2_IDS[p.t]&&Math.hypot(p.x-c.x,p.z-c.z)<36) L.push(p); }); return L.slice(0,24); }
function lt2Open(){ var T0=lt2Targets(); if(!T0.length){ toast('\uD83D\uDCA1 附近沒有警示燈（車上或身邊 36 格內）'); return; } LT2.sel='all'; var p=$('.bkg-ltpanel'); if(!p){ p=document.createElement('div'); p.className='bkg-ltpanel'; root.appendChild(p); p.addEventListener('pointerdown',function(e){ e.stopPropagation(); if(e.target===p) lt2Close(); }); }
  p.classList.add('open'); if(document.pointerLockElement) document.exitPointerLock(); lt2Render(); }
function lt2Close(){ var p=$('.bkg-ltpanel'); if(p) p.classList.remove('open'); changed(); }
function lt2Render(){ var p=$('.bkg-ltpanel'); if(!p) return; var L=lt2Targets(), tg=LT2.sel==='all'?L:L.filter(function(q,i){ return i===LT2.sel; }), c0=tg[0]?lt2Cfg(tg[0]):lt2Default('STROBE');
  function name(q){ return (DEF[q.t].n||q.t).replace(/（.*?）/g,''); }
  var h='<div class="bkg-ltbox"><div class="bkg-lthead"><b>\uD83D\uDCA1 燈光控制</b><span>'+(S.driving?'這台車上 ':'附近 ')+L.length+' 組燈具</span><button data-a="close">✕</button></div>';
  h+='<div class="bkg-ltsec">控制對象</div><div class="bkg-ltchips"><button data-s="all" class="'+(LT2.sel==='all'?'on':'')+'">全部</button>'+L.map(function(q,i){ var c=lt2Cfg(q); return '<button data-s="'+i+'" class="'+(LT2.sel===i?'on':'')+'">'+(c.on?'\uD83D\uDFE2':'⚫')+' '+name(q)+'</button>'; }).join('')+'</div>';
  h+='<div class="bkg-ltrow"><button data-a="on" class="big '+(c0.on?'on':'')+'">'+(c0.on?'\uD83D\uDCA1 已開啟':'⚫ 已關閉')+'</button></div>';
  h+='<div class="bkg-ltsec">閃爍模式</div><div class="bkg-ltchips">'+LTMODE.map(function(m){ return '<button data-m="'+m[0]+'" class="'+(c0.md===m[0]?'on':'')+'">'+m[1]+'</button>'; }).join('')+'</div>';
  h+='<div class="bkg-ltsec">顏色</div><div class="bkg-ltchips">'+LTCOLN.map(function(m){ var L2=LTCOL[m[0]], bg=L2.length>1?'linear-gradient(90deg,#'+('00000'+L2[0].toString(16)).slice(-6)+' 50%,#'+('00000'+L2[1].toString(16)).slice(-6)+' 50%)':'#'+('00000'+L2[0].toString(16)).slice(-6); return '<button data-c="'+m[0]+'" class="col '+(c0.col===m[0]?'on':'')+'"><i style="background:'+bg+'"></i>'+m[1]+'</button>'; }).join('')+'</div>';
  h+='<div class="bkg-ltsec">亮度 <em>'+Math.round(c0.br*100)+'%</em></div><input type="range" min="20" max="200" value="'+Math.round(c0.br*100)+'" data-r="br">';
  h+='<div class="bkg-ltsec">閃爍速度 <em>×'+c0.sp.toFixed(2)+'</em></div><input type="range" min="25" max="300" value="'+Math.round(c0.sp*100)+'" data-r="sp">';
  h+='<div class="bkg-ltsec">燈光區域（左／中／右獨立控制）</div><div class="bkg-ltchips"><button data-z="zL" class="'+(c0.zL?'on':'')+'">⬅ 左側</button><button data-z="zC" class="'+(c0.zC?'on':'')+'">⏺ 中間</button><button data-z="zR" class="'+(c0.zR?'on':'')+'">右側 ➡</button></div>';
  var my=[]; try{ my=JSON.parse(localStorage.getItem(LS+'ltpre')||'[]'); }catch(e){ bkgErr(e,'w_light2'); }
  h+='<div class="bkg-ltsec">燈光配置</div><div class="bkg-ltchips">'+LT2PRE.map(function(q,i){ return '<button data-p="'+i+'">'+q[0]+'</button>'; }).join('')+my.map(function(q,i){ return '<button data-u="'+i+'">⭐ '+q.n+'</button>'; }).join('')+'<button data-a="save">\uD83D\uDCBE 儲存目前配置</button>'+(my.length?'<button data-a="clr">\uD83D\uDDD1 清除自訂</button>':'')+'</div>';
  h+='<div class="bkg-lttip">L 開關車燈（原本的快捷鍵保留）　Shift+L 打開這個面板　Shift+K 切換閃爍模式。光影設定「關／低」時不使用真實光源，手機會比較順。</div></div>';
  p.innerHTML=h;
  function apply(fn){ tg.forEach(function(q){ fn(lt2Cfg(q)); }); lt2Render(); }
  p.querySelectorAll('button').forEach(function(b){ b.onclick=function(){ var d=b.dataset;
    if(d.a==='close') return lt2Close(); if(d.s!==undefined){ LT2.sel=d.s==='all'?'all':+d.s; return lt2Render(); }
    if(d.a==='on'){ var v=!c0.on; return apply(function(c){ c.on=v; }); } if(d.m) return apply(function(c){ c.md=d.m; }); if(d.c) return apply(function(c){ c.col=d.c; }); if(d.z) { var v2=c0[d.z]?0:1; return apply(function(c){ c[d.z]=v2; }); }
    if(d.p!==undefined){ var pr=LT2PRE[+d.p][1]; return apply(function(c){ Object.assign(c,pr,{on:true,zL:1,zC:1,zR:1}); }); }
    if(d.u!==undefined){ var u=my[+d.u]; L.forEach(function(q,i){ var c=u.cfg[i%u.cfg.length]; if(c) Object.assign(lt2Cfg(q),c); }); return lt2Render(); }
    if(d.a==='save'){ askText('幫這組燈光配置取名字','我的配置 '+(my.length+1),function(n){ if(!n) return; my.push({n:n.slice(0,12),cfg:L.map(function(q){ return Object.assign({},lt2Cfg(q)); })}); try{ localStorage.setItem(LS+'ltpre',JSON.stringify(my.slice(-8))); }catch(e){ bkgErr(e,'w_light2'); } toast('\uD83D\uDCBE 已儲存燈光配置「'+n+'」'); lt2Render(); }); return; }
    if(d.a==='clr'){ try{ localStorage.removeItem(LS+'ltpre'); }catch(e){ bkgErr(e,'w_light2'); } return lt2Render(); } }; });
  p.querySelectorAll('input[type=range]').forEach(function(r){ r.oninput=function(){ var v=+r.value/100, k=r.dataset.r; tg.forEach(function(q){ lt2Cfg(q)[k]=v; }); var em=r.previousElementSibling&&r.previousElementSibling.querySelector('em'); if(em) em.textContent=k==='br'?Math.round(v*100)+'%':'×'+v.toFixed(2); }; r.onchange=function(){ changed(); }; r.addEventListener('pointerdown',function(e){ e.stopPropagation(); }); }); }
function lt2CycleMode(){ var L=lt2Targets(); if(!L.length){ toast('\uD83D\uDCA1 附近沒有警示燈'); return; } var c=lt2Cfg(L[0]), i=LTMODE.findIndex(function(m){ return m[0]===c.md; }), nm=LTMODE[(i+1)%LTMODE.length]; L.forEach(function(q){ lt2Cfg(q).md=nm[0]; }); toast('\uD83D\uDCA1 閃爍模式：'+nm[1]); changed(); }

(function(){ var b=document.createElement('button'); b.className='bkg-ltbtn'; b.textContent='\uD83D\uDCA1 燈光'; root.appendChild(b); b.addEventListener('pointerdown',function(e){ e.preventDefault(); e.stopPropagation(); lt2Open(); }); })();
var ltbT=0; function lt2Btn(dt){ ltbT-=dt; if(ltbT>0) return; ltbT=0.7; var b=$('.bkg-ltbtn'); if(!b) return; var show=S.driving?!!(veh&&veh.items.some(function(it){ return LT2_IDS[it.t]; })):false; b.style.display=show?'block':'none'; }
/* ================= v30：工程與環保車輛（裝載機、平路機、正面吊、清掃車、壓縮垃圾車、資源回收車、吸水車、標線車、發電機車、維修工程車） ================= */
/* 每台都有：可駕駛、模型、機構動畫（油壓臂／刷子／升降桅杆）、警示燈（燈光 V2 自動套用）、聲音、存檔（item.ex）、手機按鈕（workHud）、真正的功能 */
function engWheels(sp,list,r,wd){ list.forEach(function(a){ var d=[[cylX(r,wd,18,a[0],r,a[1]),1],[cylX(r*0.55,wd+0.06,12,a[0],r,a[1]),2]]; for(var k=0;k<4;k++){ var g=new T.BoxGeometry(wd+0.08,0.14,r*0.5); g.rotateX(k*Math.PI/4); g.translate(a[0],r,a[1]); d.push([g,1]); } sp.push({parts:d,c:[a[0],r,a[1]],axis:'x',kind:'wheel',steer:!!a[2]}); }); }
function engCab(p,x,y,z,w,d,h){ [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(s){ p.push([bx(0.14,h,0.14,x+s[0]*w/2,y+h/2,z+s[1]*d/2),2]); });
  p.push([bx(w-0.1,h-0.2,0.05,x,y+h/2,z+d/2),3]); p.push([bx(w-0.1,h-0.4,0.05,x,y+h/2+0.1,z-d/2),3]); p.push([bx(0.05,h-0.3,d-0.1,x-w/2,y+h/2,z),3]); p.push([bx(0.05,h-0.3,d-0.1,x+w/2,y+h/2,z),3]);
  p.push([bx(w+0.2,0.18,d+0.2,x,y+h+0.05,z),0]); p.push([bx(1.0,0.3,0.9,x,y+0.45,z-0.2),2]); p.push([bx(1.0,1.2,0.2,x,y+1.1,z-0.65),2]); }
var ENGACC=function(){ return [ACC.dark,ACC.steel,ACC.glass,ACC.amber,ACC.glow,ACC.hydRod,ACC.rw]; };

/* 輪式裝載機（鏟裝機）：前方大鏟斗＋雙舉升臂，放下鏟斗往前開就能鏟土，升起後按傾倒卸到砂石車上 */
D('TLOADER','輪式裝載機 6×12（可駕駛・可鏟裝）','vehicle',6,12,16,function(){ var p=[], sp=[];
  engWheels(sp,[[-2.55,3.0,0],[2.55,3.0,0],[-2.55,-3.2,0],[2.55,-3.2,0]],1.35,1.1);
  p.push([bx(3.6,1.2,10.4,0,1.6,-0.2),1]); p.push([bx(4.6,2.2,3.6,0,3.1,-3.9),0]); p.push([bx(4.62,0.15,3.62,0,4.25,-3.9),1]); for(var i=0;i<6;i++) p.push([bx(0.05,0.12,2.6,2.32,2.4+i*0.3,-3.9),1]);
  p.push([cyl(0.16,0.16,1.6,8,1.4,5.0,-4.8),2]); [-1,1].forEach(function(s){ p.push([bx(1.2,0.12,2.6,s*2.6,2.75,3.0),0]); p.push([bx(1.2,0.12,2.6,s*2.6,2.75,-3.2),0]); });
  p.push([bx(4.0,0.4,3.0,0,2.4,0.4),0]); engCab(p,0,2.6,0.2,3.4,2.8,3.4); p.push([bx(0.6,0.3,0.15,1.2,5.8,1.65),5]); p.push([bx(0.6,0.3,0.15,-1.2,5.8,1.65),5]); p.push([bx(4.6,0.3,0.15,0,4.0,-5.75),7]);
  var arm=[]; [-1,1].forEach(function(s){ arm.push([beam([s*1.55,0,0],[s*1.55,-1.2,4.6],0.45,0.6),0]); });
  arm.push([bx(3.6,0.4,0.4,0,-0.6,2.4),0]); arm.push([bx(5.8,0.12,1.9,0,-2.25,5.2),2]); arm.push([bx(5.8,1.6,0.14,0,-1.5,4.3),2]); [-1,1].forEach(function(s){ arm.push([bx(0.14,1.6,1.9,s*2.9,-1.5,5.2),2]); });
  arm.push([bx(5.8,0.25,0.25,0,-2.3,6.15),1]); for(var t=0;t<6;t++) arm.push([bx(0.22,0.18,0.4,-2.5+t*1.0,-2.3,6.4),2]);
  return {parts:p,spins:sp,panel:{parts:arm,hinge:[0,3.6,1.0],kind:'loader'}}; },
  {acc:ENGACC(),dc:7,seat:1,seatPos:[0,3.05,0.0],engine:'land',root:true,core:1,vmax:9,vacc:6,sw:[5],ltype:'head',equip:1,hyd:{rx:[0.18,-0.55]},
   rams:[{a:[-1.2,2.4,0.8],fa:0,b:[-1.2,-0.6,2.4],fb:1,r:0.18,len:2.0,n:2},{a:[1.2,2.4,0.8],fa:0,b:[1.2,-0.6,2.4],fb:1,r:0.18,len:2.0,n:2}]});

/* 平路機：長前梁＋中間刮刀，刮刀放下往前開，會把凸起削平、把坑洞用削下的土填平 */
D('TGRADER','平路機 6×18（可駕駛・可整平）','vehicle',6,18,16,function(){ var p=[], sp=[];
  engWheels(sp,[[-2.5,7.6,1],[2.5,7.6,1],[-2.5,-4.6,0],[2.5,-4.6,0],[-2.5,-7.4,0],[2.5,-7.4,0]],1.1,0.9);
  p.push([bx(1.2,1.0,12,0,3.0,2.4),0]); p.push([bx(4.4,0.5,1.2,0,2.6,7.6),0]); p.push([bx(1.6,1.4,1.6,0,3.0,8.3),0]);
  p.push([bx(4.4,1.8,6.0,0,2.2,-6.0),0]); p.push([bx(4.42,0.12,6.02,0,3.15,-6.0),1]); for(var i=0;i<8;i++) p.push([bx(0.05,0.1,4.6,2.22,1.6+i*0.18,-6.2),1]); p.push([cyl(0.13,0.13,1.4,8,1.4,3.8,-7.6),2]);
  [-1,1].forEach(function(s){ p.push([bx(0.9,0.12,3.6,s*2.5,2.3,-6.0),0]); p.push([bx(0.9,0.12,1.6,s*2.5,2.3,7.6),0]); });
  engCab(p,0,2.8,-2.4,3.4,2.6,3.4); p.push([bx(0.6,0.3,0.15,1.2,6.0,-1.05),5]); p.push([bx(0.6,0.3,0.15,-1.2,6.0,-1.05),5]); p.push([bx(4.4,0.3,0.14,0,2.6,-9.05),7]);
  var bl=[]; bl.push([cyl(1.5,1.5,0.2,20,0,-0.2,0),2]); bl.push([beam([0,-0.2,0],[0,-1.2,1.8],0.4,0.4),2]);
  var bg=new T.BoxGeometry(6.6,1.0,0.16); bg.rotateY(0.35); bg.translate(0,-1.6,0.4); bl.push([bg,2]); var be=new T.BoxGeometry(6.6,0.2,0.3); be.rotateY(0.35); be.translate(0,-2.08,0.5); bl.push([be,1]);
  return {parts:p,spins:sp,panel:{parts:bl,hinge:[0,2.0,1.6],kind:'blade'}}; },
  {acc:ENGACC(),dc:7,seat:1,seatPos:[0,3.25,-2.6],engine:'land',root:true,core:1,vmax:8,vacc:5,sw:[5],ltype:'head',equip:1,hyd:{rx:[0,-0.22]}});

/* 正面吊（貨櫃堆高機）：可伸縮斜臂＋吊具，對準貨櫃按 \uD83E\uDE9D 抓起，升臂後移到別處放下 */
D('TREACH','貨櫃正面吊 6×14（可駕駛・可吊貨櫃）','vehicle',6,14,16,function(){ var p=[], sp=[];
  engWheels(sp,[[-2.4,4.2,0],[2.4,4.2,0],[-2.4,-4.4,1],[2.4,-4.4,1]],1.4,1.2);
  p.push([bx(3.6,1.4,13,0,1.8,0),1]); p.push([bx(4.8,2.6,3.6,0,3.2,-5.0),0]); p.push([bx(4.0,1.2,2.0,0,1.4,-6.6),1]);
  engCab(p,-1.2,2.6,0.6,2.2,2.6,3.4); p.push([bx(0.5,0.3,0.15,-1.2,5.7,1.95),5]); p.push([bx(4.8,0.3,0.14,0,3.4,-6.85),7]);
  var bm=[]; bm.push([bx(1.4,1.4,11.5,0,0.5,4.6),0]); bm.push([bx(1.0,1.0,4.0,0,0.5,11.4),2]); bm.push([bx(0.5,2.0,0.5,0,-0.6,13.2),2]);
  bm.push([bx(6.2,0.45,0.7,0,-1.85,13.2),0]); [-1,1].forEach(function(s){ bm.push([bx(0.5,0.5,1.6,s*2.9,-2.1,13.2),1]); bm.push([bx(0.18,0.4,0.18,s*2.9,-2.5,13.2),2]); });
  return {parts:p,spins:sp,panel:{parts:bm,hinge:[1.0,4.6,-4.2],kind:'reach'}}; },
  {acc:ENGACC(),dc:7,seat:1,seatPos:[-1.2,3.05,0.4],engine:'land',root:true,core:1,vmax:6,vacc:4,sw:[5],ltype:'head',equip:1,hyd:{rx:[0.22,-0.4]},
   rams:[{a:[1.0,2.2,-0.8],fa:0,b:[1.0,0.0,3.6],fb:1,r:0.22,len:2.6,n:2}]});

/* 20 呎貨櫃（物流用、可被正面吊吊起） */
D('CONT20','20 呎貨櫃 6×12','traffic',6,12,15,function(){ var p=[]; p.push([bx(5.9,5.6,11.9,0,3.0,0),0]);
  for(var i=0;i<14;i++){ p.push([bx(0.08,5.2,0.35,-2.97,3.0,-5.5+i*0.85),0]); p.push([bx(0.08,5.2,0.35,2.97,3.0,-5.5+i*0.85),0]); }
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(s){ p.push([bx(0.4,6.0,0.4,s[0]*2.8,3.0,s[1]*5.8),1]); });
  p.push([bx(5.6,5.2,0.08,0,3.0,6.0),0]); [-1.4,1.4].forEach(function(x){ p.push([bx(0.1,5.0,0.1,x,3.0,6.06),2]); p.push([bx(0.1,5.0,0.1,x*0.4,3.0,6.06),2]); });
  return {parts:p}; },{acc:[ACC.dark,ACC.steel],dc:6,cont:1});

/* ---- 裝在卡車大梁上的上裝（6×9，放在 rig() 底盤上） ---- */
/* 道路清掃車：兩個側掃刷會轉、中間吸嘴、後方集塵斗 */
D('TSWEEP','道路清掃車上裝 6×9（掃垃圾）','traffic',6,9,12,function(){ var p=[], sp=[];
  p.push([bx(5.6,3.6,7.4,0,2.2,-0.6),0]); p.push([bx(5.62,0.12,7.42,0,4.05,-0.6),1]); p.push([bx(5.0,0.6,0.15,0,1.6,-4.35),7]); p.push([bx(4.0,0.6,1.2,0,-2.1,0.5),1]); p.push([cyl(0.35,0.35,2.4,10,0,-0.9,0.5),1]);
  [-1,1].forEach(function(s){ p.push([beam([s*2.2,0,3.2],[s*2.7,-2.2,3.9],0.2,0.2),2]); var d=[[cyl(1.0,1.0,0.25,14,s*2.7,-2.45,3.9),1]]; for(var k=0;k<12;k++){ var a=k/12*Math.PI*2, g=new T.BoxGeometry(0.08,0.3,1.1); g.rotateY(a); g.translate(s*2.7+Math.sin(a)*0.75,-2.7,3.9+Math.cos(a)*0.75); d.push([g,4]); } sp.push({parts:d,c:[s*2.7,-2.45,3.9],axis:'y',kind:'brush'}); });
  p.push([bx(5.6,0.1,7.4,0,0.35,-0.6),2]); p.push([bx(1.2,0.8,0.8,1.8,4.5,-3.6),2]);
  return {parts:p,spins:sp}; },{acc:[ACC.dark,ACC.steel,ACC.rubber,ACC.amber,ACC.chrome,ACC.glow,ACC.rw],dc:15,core:1,equip:1,sweep:1});

/* 壓縮垃圾車／資源回收車：車廂＋後方翻斗（收垃圾時舉起），壓縮板 */
function garbBody(blue){ return function(){ var p=[]; p.push([bx(5.8,4.6,6.6,0,2.7,0.6),0]); p.push([bx(5.82,0.12,6.62,0,5.05,0.6),1]); for(var i=0;i<7;i++) p.push([bx(5.9,0.12,0.12,0,1.0+i*0.62,-2.75),1]);
  p.push([bx(5.8,0.5,0.15,0,1.0,-2.9),7]); if(blue){ p.push([bx(0.06,1.6,1.6,2.93,3.0,1.0),5]); p.push([bx(0.06,1.6,1.6,-2.93,3.0,1.0),5]); }
  var tg=[]; tg.push([bx(5.6,4.4,2.6,0,-1.2,-1.4),0]); tg.push([bx(5.62,0.12,2.62,0,1.02,-1.4),1]); tg.push([bx(4.6,1.4,0.3,0,-3.0,-2.7),2]); tg.push([bx(5.0,0.2,0.3,0,-3.7,-2.9),3]);
  [-1,1].forEach(function(s){ tg.push([bx(0.3,0.3,1.6,s*2.4,-2.6,-3.3),3]); }); tg.push([bx(1.0,0.3,0.12,-2.0,-0.6,-2.75),6]); tg.push([bx(1.0,0.3,0.12,2.0,-0.6,-2.75),6]);
  return {parts:p,panel:{parts:tg,hinge:[0,4.6,-2.7],kind:'tailgate'}}; }; }
D('TGARB','壓縮垃圾車上裝 6×9（收垃圾）','traffic',6,9,13,garbBody(false),{acc:[ACC.dark,ACC.steel,ACC.chrome,ACC.rubber,ACC.lens,ACC.redglow,ACC.rw],dc:2,core:1,equip:1,hyd:{rx:[0,0.9]},garb:'bag'});
D('TRECYC','資源回收車上裝 6×9（收回收物）','traffic',6,9,13,garbBody(true),{acc:[ACC.dark,ACC.steel,ACC.chrome,ACC.rubber,ACC.lens,ACC.redglow,ACC.rw],dc:6,core:1,equip:1,hyd:{rx:[0,0.9]},garb:'rec'});

/* 吸水車（水肥／抽水車）：大圓桶＋後方吸管臂，可以把淹水、積水、水桶倒的水全部抽乾 */
D('TSUCK','吸水車上裝 6×9（抽水）','traffic',6,9,12,function(){ var p=[];
  p.push([cylZ(2.5,7.4,22,0,2.9,-0.3),0]); p.push([cylZ(2.55,0.25,22,0,2.9,3.4),1]); p.push([cylZ(2.55,0.25,22,0,2.9,-4.0),1]); p.push([cylZ(2.2,0.2,18,0,2.9,-4.15),2]);
  [-1,1].forEach(function(s){ p.push([bx(0.4,0.5,7.0,s*1.6,0.4,-0.3),1]); }); p.push([cylX(0.6,2.2,14,0,5.6,1.8),2]); p.push([bx(0.8,0.8,0.8,0,5.6,-2.6),1]);
  var hs=[]; hs.push([beam([0,0,0],[0,-0.4,-3.0],0.35,0.35),1]); hs.push([beam([0,-0.4,-3.0],[0,-3.6,-3.6],0.3,0.3),3]); hs.push([cyl(0.3,0.4,0.5,10,0,-3.8,-3.6),1]);
  return {parts:p,panel:{parts:hs,hinge:[0,5.2,-3.8],kind:'hose'}}; },{acc:[ACC.dark,ACC.steel,ACC.chrome,ACC.rubber],dc:1,core:1,equip:1,hyd:{rx:[-0.9,0.15]},suck:1});

/* 標線車：漆料桶＋後方噴槍架，開著經過柏油就會畫上黃色標線（中線／雙邊線） */
D('TMARK','道路標線車上裝 6×9（畫標線）','traffic',6,9,10,function(){ var p=[];
  p.push([bx(5.8,0.3,8.6,0,0.15,0),1]); [-1.4,1.4].forEach(function(x){ p.push([cyl(1.0,1.0,2.6,14,x,1.6,1.8),0]); p.push([cyl(1.02,1.02,0.2,14,x,2.95,1.8),1]); });
  p.push([bx(5.0,1.8,2.6,0,1.2,-1.6),1]); p.push([bx(5.8,0.25,0.25,0,-2.2,-4.6),1]); [-2.6,0,2.6].forEach(function(x){ p.push([cyl(0.15,0.1,0.6,8,x,-2.55,-4.6),2]); });
  p.push([beam([-2.6,0,-4.2],[-2.6,-2.1,-4.6],0.18,0.18),1]); p.push([beam([2.6,0,-4.2],[2.6,-2.1,-4.6],0.18,0.18),1]); p.push([bx(5.8,0.6,0.15,0,0.6,-4.35),3]);
  return {parts:p}; },{acc:[ACC.dark,ACC.steel,ACC.amber,ACC.rw],dc:3,core:1,equip:1,mark:1});

/* 移動式發電機車：靜音發電機箱＋可升起的照明燈塔（夜間照明＋替附近電路供電） */
D('TGEN','移動發電機車上裝 6×9（供電／照明）','traffic',6,9,12,function(){ var p=[];
  p.push([bx(5.6,3.4,6.0,0,1.9,0.8),0]); p.push([bx(5.62,0.12,6.02,0,3.65,0.8),1]); for(var i=0;i<10;i++){ p.push([bx(0.06,2.4,0.14,2.82,1.9,-1.6+i*0.5),1]); p.push([bx(0.06,2.4,0.14,-2.82,1.9,-1.6+i*0.5),1]); }
  p.push([cyl(0.2,0.2,1.4,8,1.8,4.3,2.6),2]); p.push([bx(1.4,1.0,0.12,-1.5,2.4,3.82),3]); p.push([bx(0.4,0.4,0.06,-1.5,2.4,3.9),4]);
  var ms=[]; ms.push([bx(0.4,0.4,7.4,0,0.2,-3.7),1]); ms.push([bx(0.28,0.28,1.0,0,0.2,-7.6),1]); ms.push([bx(3.0,0.3,0.3,0,0.2,-8.1),1]);
  [-1.1,0,1.1].forEach(function(x){ ms.push([bx(0.8,0.6,0.5,x,0.2,-8.4),2]); ms.push([bx(0.68,0.08,0.4,x,0.52,-8.4),5]); });
  return {parts:p,panel:{parts:ms,hinge:[0,4.0,3.4],kind:'mast'}}; },{acc:[ACC.dark,ACC.steel,ACC.chrome,ACC.glow,ACC.glow],dc:3,core:1,equip:1,hyd:{rx:[0,1.5707]},sw:[5],ltype:'head',gen:1});

/* 移動維修車：工具櫃＋小吊臂，可以修好附近的車（自己的車、停放的車、事故車） */
D('TREPAIR','移動維修車上裝 6×7（修車）','traffic',6,7,12,function(){ var p=[];
  [-1,1].forEach(function(s){ p.push([bx(1.8,3.0,6.8,s*2.0,1.7,0),0]); for(var i=0;i<3;i++){ p.push([bx(0.05,1.2,2.0,s*2.92,2.2,-2.2+i*2.2),1]); p.push([bx(0.06,0.12,0.5,s*2.96,2.0,-1.6+i*2.2),2]); } p.push([bx(0.06,0.6,6.6,s*2.94,0.6,0),4]); });
  p.push([bx(2.2,0.2,6.8,0,0.3,0),1]); p.push([bx(1.4,0.8,1.0,0,0.8,-2.0),3]); p.push([cyl(0.6,0.6,0.5,14,0,0.7,1.2),2]);
  var cr=[]; cr.push([cyl(0.3,0.35,1.2,10,0,0.6,0),1]); cr.push([beam([0,1.1,0],[0,2.2,-5.0],0.4,0.4),3]); cr.push([cyl(0.04,0.04,1.8,6,0,1.3,-5.0),2]); cr.push([bx(0.3,0.4,0.2,0,0.3,-5.0),1]);
  return {parts:p,panel:{parts:cr,hinge:[0,3.2,2.6],kind:'svc'}}; },{acc:[ACC.dark,ACC.steel,ACC.amber,ACC.rw],dc:15,core:1,equip:1,hyd:{rx:[0.25,-0.3]},repair:1});

/* 垃圾／資源回收處理場（城市設施）：壓縮垃圾車、回收車、清掃車開到旁邊卸載就能拿到錢 */
D('DEPOT','垃圾與資源回收處理場 12×12','traffic',12,12,24,function(){ var p=[];
  p.push([bx(12,0.4,12,6,0.2,6),1]); p.push([bx(11.6,6.0,5.0,6,3.4,9.3),0]); p.push([bx(11.8,0.4,5.4,6,6.6,9.3),1]);
  [2,6,10].forEach(function(x){ p.push([bx(3.0,4.0,0.1,x,2.6,6.78),2]); }); p.push([bx(6.0,1.4,0.12,6,7.6,6.7),3]);
  [[1.5,'#'],[4.5],[7.5],[10.5]].forEach(function(a,i){ p.push([bx(2.4,2.0,2.4,a[0],1.4,2.0),i%2?4:5]); p.push([bx(2.5,0.15,2.5,a[0],2.45,2.0),1]); });
  p.push([bx(0.2,9,0.2,0.4,4.9,0.4),1]); p.push([bx(1.4,1.0,0.12,0.4,8.8,0.5),3]);
  return {parts:p}; },{acc:[ACC.steel,ACC.dark,ACC.amber,ACC.fab,ACC.glass],dc:15,depot:1});

/* ================= 街道垃圾（城市裡會慢慢出現：紙屑、垃圾袋、回收物） ================= */
var LIT=[], litT=0, litGeo=null, litMat=null, ENG={t:0,suckT:0,markT:0,genT:0};
function litInit(){ if(litGeo) return; litGeo={trash:new T.BoxGeometry(0.5,0.08,0.4),bag:new T.DodecahedronGeometry(0.55,0),rec:new T.BoxGeometry(0.9,1.2,0.9)};
  litMat={trash:[SM({color:0xeeeeee,roughness:1}),SM({color:0xc83a2a,roughness:0.6}),SM({color:0x7aa0c8,roughness:0.7})],bag:[SM({color:0x1e1e22,roughness:0.5})],rec:[SM({color:0x2a6ed0,roughness:0.6}),SM({color:0x3aa05a,roughness:0.6})]}; }
function litAdd(kind,x,y,z){ litInit(); var ms=litMat[kind], m=new T.Mesh(litGeo[kind],ms[Math.floor(Math.random()*ms.length)]); m.position.set(x,y+(kind==='bag'?0.4:kind==='rec'?0.6:0.04),z); m.rotation.y=Math.random()*6.3; if(kind==='bag') m.scale.set(1,0.8,1); m.castShadow=kind!=='trash'; scene.add(m); LIT.push({m:m,k:kind,x:x,z:z}); }
function litClear(){ LIT.forEach(function(l){ scene.remove(l.m); }); LIT=[]; }
function litSpawn(){ if(!S.walking&&!S.driving) return; var pp=PP(); if(!pp) return; var tw=typeof townAt==='function'?townAt(pp.x,pp.z):null; if(!tw) return;
  var cap=(S.fx===0)?24:60; if(LIT.length>=cap) return;
  for(var n=0;n<3;n++){ var a=Math.random()*6.283, r=10+Math.random()*34, x=pp.x+Math.cos(a)*r, z=pp.z+Math.sin(a)*r; if(!townAt(x,z)) continue; var gy=groundAt(x,z,pp.y+8); if(Math.abs(gy-pp.y)>8||gy<WATERY+0.1) continue;
    var road=typeof roadAt==='function'&&roadAt(x,z,gy); var vt=getVoxel(Math.floor(x/VS),Math.round(gy/VH)-1,Math.floor(z/VS)); if(!road&&vt!==ASPH&&vt!==ROAD&&vt!==ROADLINE&&Math.random()<0.7) continue;
    var rr=Math.random(); litAdd(rr<0.55?'trash':rr<0.82?'bag':'rec',x,gy,z); } }
function litFrame(dt){ litT-=dt; if(litT<=0){ litT=2.5; litSpawn(); var pp=PP(); if(pp) for(var i=LIT.length-1;i>=0;i--){ if(Math.hypot(LIT[i].x-pp.x,LIT[i].z-pp.z)>110){ scene.remove(LIT[i].m); LIT.splice(i,1); } } } }
function litTake(x,z,r,kinds,max){ var got=0; for(var i=LIT.length-1;i>=0&&got<max;i--){ var l=LIT[i]; if(kinds.indexOf(l.k)<0) continue; if(Math.hypot(l.x-x,l.z-z)<=r){ scene.remove(l.m); puff(l.x,l.m.position.y,l.z,0xcfc8b8,0.3,1.2); LIT.splice(i,1); got++; } } return got; }

/* ================= 共用工具 ================= */
var _ew=new V3();
function engW(it,x,y,z){ veh.g.updateMatrixWorld(true); _ew.set(x,y,z); it.obj.localToWorld(_ew); return _ew; }
function engPiv(it,x,y,z){ var pv=it.obj.userData.pivot||it.obj; veh.g.updateMatrixWorld(true); _ew.set(x,y,z); pv.localToWorld(_ew); return _ew; }
function engEx(it){ return it.ex||(it.ex={}); }
function depotNear(x,z,r){ var best=null; pieces.forEach(function(p){ if(!DEF[p.t]||!DEF[p.t].depot) return; var dm=dims(DEF[p.t],p.r), d=Math.hypot(p.x+dm[0]/2-x,p.z+dm[1]/2-z); if(d<r&&(!best||d<best.d)) best={p:p,d:d}; }); return best; }
function engPay(v,why){ v=Math.round(v); if(v<=0) return; if(typeof CAR==='object'&&CAR){ CAR.money=(CAR.money||0)+v; } snd('pick'); toast('\uD83D\uDCB0 '+why+'：+$'+v); }
function solidV(t){ return t&&t!==73&&(typeof vSolidBlk!=='function'||vSolidBlk(t)); }

/* ---- 裝載機：鏟斗放下往前開就會鏟土（最多 14 格），升起後按「傾倒」把土倒在前方（可直接倒進砂石車斗） ---- */
function loaderWork(dt,it){ var e=engEx(it), f=it.obj.userData.pivot; if(!f) return; var up=(it._u||0)>0.3, sp=veh.speed, bv=Math.round(veh.pos.y/VH);
  if(!up&&sp>0.3&&(it.load||0)<14){ var got=0; for(var x=-2.6;x<=2.65;x+=0.85) for(var y=-2.2;y<=-0.8;y+=0.7){ _ew.set(x,y,6.3); veh.g.updateMatrixWorld(true); f.localToWorld(_ew); var vx=Math.floor(_ew.x/VS), vy=Math.floor(_ew.y/VH), vz=Math.floor(_ew.z/VS);
      if(vy<bv) continue; var tt=getVoxel(vx,vy,vz); if(!solidV(tt)||tt===BEDROCK) continue; if((it.load||0)>=14) break; setVoxel(vx,vy,vz,0); it.load=(it.load||0)+1; (it.loadT=it.loadT||[]).push(tt); got++; puff(_ew.x,_ew.y+0.5,_ew.z,(BLK[tt]&&BLK[tt].sc)||0x8a6440,0.5,1.2); }
    if(got){ flushUrgent(); snd('dig'); loaderVis(it); if(it.load>=14) toast('\uD83E\uDEA3 鏟斗滿了：升起鏟斗（X）再按傾倒（C）'); } }
  e.load=it.load||0; }
function loaderVis(it){ var f=it.obj.userData.pivot; if(!f) return; if(!f.userData.load){ var m=new T.Mesh(new T.DodecahedronGeometry(1,0),SM({color:0x7a5532,roughness:1})); f.add(m); f.userData.load=m; }
  var n=it.load||0, m2=f.userData.load; m2.visible=n>0; m2.scale.set(1.6+n*0.08,0.3+n*0.05,0.6+n*0.03); m2.position.set(0,-1.6+n*0.03,5.2); }
function loaderDump(it){ if(!it.load){ toast('鏟斗是空的'); return; } var f=it.obj.userData.pivot; veh.g.updateMatrixWorld(true);
  (it.loadT||[]).forEach(function(t){ _ew.set((Math.random()-.5)*4.6,-1.0+Math.random()*0.6,6.2+Math.random()*1.2); f.localToWorld(_ew); blockBody(t,_ew.x,_ew.y,_ew.z,new V3(0,-2,0)); });
  toast('\uD83E\uDEA8 倒出 '+it.load+' 格土石'); it.load=0; it.loadT=[]; engEx(it).load=0; loaderVis(it); snd('break'); }

/* ---- 平路機：刮刀放下＋開啟整平，往前開會把車底這層以上的凸起削掉、下一層的坑填滿 ---- */
function graderWork(dt,it){ var e=engEx(it); if(!e.grade||(it._u||0)>0.4||Math.abs(veh.speed)<0.3) return; var bv=Math.round(veh.pos.y/VH), ch=false;
  for(var x=-3.0;x<=3.05;x+=0.75){ var w=engW(it,x,0.3,0.4), vx=Math.floor(w.x/VS), vz=Math.floor(w.z/VS);
    for(var h=0;h<2;h++){ var t=getVoxel(vx,bv+h,vz); if(solidV(t)&&t!==BEDROCK){ setVoxel(vx,bv+h,vz,0); e.soil=Math.min(60,(e.soil||0)+1); ch=true; } }
    var t0=getVoxel(vx,bv-1,vz); if(!solidV(t0)&&(e.soil||0)>0){ setVoxel(vx,bv-1,vz,PACKED); e.soil--; ch=true; }
    else if(t0===1||t0===2||t0===37){ setVoxel(vx,bv-1,vz,PACKED); ch=true; } }
  if(ch){ flushUrgent(); ENG.t-=dt; if(ENG.t<=0){ ENG.t=0.3; snd('dig'); var w2=engW(it,0,0.3,0.4); puff(w2.x,w2.y+0.4,w2.z,0x9a8060,0.5,1.4); } } }

/* ---- 正面吊：吊具下方的貨櫃／積木組（最多 600 塊）可以抓起來、移動、放下 ---- */
function reachToggle(it){ if(veh.carry){ var c=veh.carry; veh.carry=null; var n=dropItemsSnap(chunkList(c.ch)); if(c.pv.parent) c.pv.parent.remove(c.pv); snd('break'); toast('\uD83D\uDCE6 放下（'+(n||0)+' 塊）'); workHud(); return; }
  var tip=engPiv(it,0,-2.6,13.2).clone(), best=null;
  pieces.forEach(function(p){ var d=DEF[p.t]; if(!d||d.voxel||d.animal) return; var dm=dims(d,p.r), cx=p.x+dm[0]/2, cz=p.z+dm[1]/2, top=(p.y+d.h)*PH, dd=Math.hypot(cx-tip.x,cz-tip.z); if(dd<4.5&&top<=tip.y+1.2&&top>tip.y-7&&(!best||(d.cont&&!best.c)||dd<best.d)) best={p:p,d:dd,c:!!d.cont}; });
  if(!best){ toast('吊具正下方沒有貨櫃：把吊臂移到貨櫃上方（吊具離貨櫃頂 1 格內）再按 \uD83E\uDE9D'); snd('err'); return; }
  var ids=connected(best.p.id,true,600); if(!ids){ toast('太大了，吊不起來（上限 600 塊）'); snd('err'); return; }
  if(ids.some(function(id){ return veh.items.some(function(v){ return v.id===id; }); })){ toast('不能吊自己'); return; }
  var ch=makeChunk(ids,new V3()); if(!ch) return; var pv=new T.Group(); pv.position.copy(tip); scene.add(pv); pv.attach(ch.o); (it.obj.userData.pivot||it.obj).attach(pv); pv.position.y+=0.3;
  veh.carry={ch:ch,pv:pv}; snd('hyd'); collapseNear(tip.x,tip.y,tip.z,6); changed(); toast('\uD83E\uDE9D 吊起 '+ids.length+' 塊：升臂（X）移到目的地再按 \uD83E\uDE9D 放下'); workHud(); }

/* ---- 清掃車：側刷轉動，經過的路面紙屑、垃圾袋會被吸進集塵斗 ---- */
function sweepWork(dt,it){ var e=engEx(it), on=!!e.on, u=it.obj.userData; if(u.spins) u.spins.forEach(function(s){ if(s.kind==='brush'&&on) s.m.rotation.y+=dt*(s.c[0]>0?-9:9); });
  if(!on) return; ENG.swT=(ENG.swT||0)-dt; if(Math.random()<dt*8){ var w=engW(it,(Math.random()<.5?-2.7:2.7),-2.6,3.9); puff(w.x,w.y+0.2,w.z,0xb8a888,0.35,0.8); }
  if(ENG.swT>0) return; ENG.swT=0.2; if((e.load||0)>=80){ if(!e._f){ e._f=1; toast('\uD83E\uDDF9 集塵斗滿了：開到處理場卸載'); } return; }
  var a=engW(it,0,-2.6,3.2), n=litTake(a.x,a.z,4.2,['trash','bag'],4); if(n){ e.load=(e.load||0)+n; e.pay=(e.pay||0)+n*4; snd('tick'); } }

/* ---- 壓縮垃圾車／回收車：翻斗舉起收後方 7 格內的垃圾袋（回收車收藍綠回收桶），壓縮後可裝更多，到處理場卸載拿錢 ---- */
function garbCollect(it){ var d=DEF[it.t], e=engEx(it), cap=d.garb==='rec'?30:40, eff=(e.load||0)*(e.comp?0.5:1); if(eff>=cap){ toast('車斗滿了：先按 \uD83D\uDDDC 壓縮，或開去處理場卸載'); snd('err'); return; }
  var r=engW(it,0,0,-6.5), n=litTake(r.x,r.z,7.5,d.garb==='rec'?['rec']:['bag','trash'],6); e.lift=1; setTimeout(function(){ e.lift=0; },1600);
  if(!n){ toast(d.garb==='rec'?'後方沒有回收桶：倒車靠近藍綠色回收桶':'後方 7 格內沒有垃圾袋：倒車靠近黑色垃圾袋'); return; }
  e.load=(e.load||0)+n; e.comp=false; e.pay=(e.pay||0)+n*(d.garb==='rec'?18:12); snd('hyd'); toast((d.garb==='rec'?'♻ 收到 ':'\uD83D\uDDD1 收到 ')+n+' 件，車斗 '+e.load+' 件'); }
function garbCompress(it){ var e=engEx(it); if(!e.load){ toast('車斗是空的'); return; } if(e.comp){ toast('已經壓縮過了'); return; } e.comp=true; snd('hyd'); veh.shake=Math.max(veh.shake||0,0.12); toast('\uD83D\uDDDC 壓縮完成：還可以再裝一倍'); }
function engUnload(it){ var e=engEx(it); if(!e.load){ toast('車上沒有可以卸的東西'); return; } var dp=depotNear(veh.pos.x,veh.pos.z,26);
  if(!dp){ toast('附近 26 格內沒有「垃圾與資源回收處理場」：在城市設施分類放一座（或用作品集的環保車隊）'); snd('err'); return; }
  var d=DEF[it.t], amt=e.pay||e.load*5; if(d.garb==='rec'&&S.mode==='survival'){ var k=Math.max(1,Math.floor(e.load/3)); if(ITEMS.iron) addItem('iron',k); if(ITEMS.glass) addItem('glass',k); renderHotbar&&renderHotbar(); toast('♻ 回收分類：得到鐵錠、玻璃各 '+k); }
  if(d.hyd) { e.lift=1; setTimeout(function(){ e.lift=0; },1800); } var n=e.load; e.load=0; e.pay=0; e.comp=false; e._f=0; engPay(amt,'卸下 '+n+' 件'); }

/* ---- 吸水車：吸管放下＋開啟，會抽乾吸管周圍 5 格內的水（水桶倒的水、挖開後灌進來的海水） ---- */
function suckWork(dt,it){ var e=engEx(it); if(!e.on) return; ENG.suckT-=dt; if(ENG.suckT>0) return; ENG.suckT=0.25; var cap=400;
  if((e.tank||0)>=cap){ if(!e._f){ e._f=1; toast('\uD83D\uDEB0 水槽滿了：按「排水」把水排掉'); } return; }
  var h=engPiv(it,0,-3.8,-3.6), cx=Math.floor(h.x/VS), cz=Math.floor(h.z/VS), cy=Math.floor(h.y/VH), n=0, dirty=new Set();
  for(var dx=-3;dx<=3&&n<12;dx++) for(var dz=-3;dz<=3&&n<12;dz++){ if(dx*dx+dz*dz>10) continue;
    for(var dy=2;dy>=-6;dy--){ if(getVoxel(cx+dx,cy+dy,cz+dz)===73){ setVoxel(cx+dx,cy+dy,cz+dz,0); n++; break; } }
    var k=(cx+dx)+','+(cz+dz); if(WFLOOD.has(k)){ WFLOOD.delete(k); n+=2; dirty.add(ckey(Math.floor((cx+dx)/CH),Math.floor((cz+dz)/CH))); } }
  dirty.forEach(function(k){ var c=chunks.get(k); if(c&&typeof waterMesh==='function') waterMesh(c); });
  if(n){ e.tank=(e.tank||0)+n; flushUrgent(); puff(h.x,h.y+0.5,h.z,0xdff4ff,0.4,1.5); if(Math.random()<0.5) snd('bump'); if(e.tank%40<n) toast('\uD83D\uDEB0 抽水中：水槽 '+Math.min(cap,e.tank)+' / '+cap); } }
function suckDrain(it){ var e=engEx(it); if(!e.tank){ toast('水槽是空的'); return; } var w=engW(it,0,1,-4.4); for(var i=0;i<10;i++) puff(w.x+(Math.random()-.5),w.y,w.z-1,0xdff4ff,0.6,0.5); var dp=depotNear(veh.pos.x,veh.pos.z,26);
  if(dp) engPay(e.tank*2,'污水處理 '+e.tank+' 單位'); else toast('\uD83D\uDCA7 已排出 '+e.tank+' 單位的水'); e.tank=0; e._f=0; snd('splash'); }

/* ---- 標線車：開啟後經過柏油／柏油路面會畫上黃色標線；模式：中線、雙邊線、三線 ---- */
var MARKM=[['中線',[0]],['雙邊線',[-2.6,2.6]],['三線',[-2.6,0,2.6]]];
function markWork(dt,it){ var e=engEx(it); if(!e.on||Math.abs(veh.speed)<0.25) return; var bv=Math.round(veh.pos.y/VH), ch=0, xs=MARKM[e.md||0][1];
  xs.forEach(function(x){ var w=engW(it,x,0,-4.6), vx=Math.floor(w.x/VS), vz=Math.floor(w.z/VS); for(var dy=-1;dy>=-2;dy--){ var t=getVoxel(vx,bv+dy,vz); if(t===ASPH||t===ROAD){ if(!e.dash||Math.floor((vx+vz)/2)%2===0){ setVoxel(vx,bv+dy,vz,ROADLINE); ch++; } break; } if(t) break; } });
  if(ch){ flushUrgent(); e.paint=(e.paint||0)+ch; ENG.markT-=dt; if(ENG.markT<=0){ ENG.markT=0.3; var w2=engW(it,0,-2.4,-4.6); puff(w2.x,w2.y,w2.z,0xffd23a,0.25,0.6); snd('paint'); } } }

/* ---- 發電機車：啟動後 30 格內的電池視為有電（電路），燈塔升起時夜間會照亮工地 ---- */
var GENS=[];
function genWork(dt,it){ var e=engEx(it); ENG.genT-=dt; if(e.on&&ENG.genT<=0){ ENG.genT=1.2; snd('hyd'); var w=engW(it,1.8,5.0,2.6); puff(w.x,w.y,w.z,0x666666,0.35,1.6); } }
function genScan(){ GENS=[]; if(veh) veh.items.forEach(function(it){ if(it.t==='TGEN'&&it.ex&&it.ex.on){ var w=engW(it,0,0,0); GENS.push([w.x,w.z]); } });
  pieces.forEach(function(p){ if(p.t==='TGEN'&&p.ex&&p.ex.on) GENS.push([p.x+3,p.z+4.5]); }); }
if(typeof circSrc==='function'){ var _csG=circSrc; circSrc=function(p){ var r=_csG(p); if(r||!GENS.length) return r; if(circKind(p)!=='batt') return r; var dm=dims(DEF[p.t],p.r), x=p.x+dm[0]/2, z=p.z+dm[1]/2; return GENS.some(function(g){ return Math.hypot(g[0]-x,g[1]-z)<30; }); }; }

/* ---- 維修車：修好 16 格內所有停放的車（凹痕、破玻璃、爆胎、耐久）＋自己這台 ---- */
function repairNear(it){ var e=engEx(it); e.lift=1; setTimeout(function(){ e.lift=0; },1500); var n=0;
  pieces.forEach(function(p){ if(!p.ex||!(p.ex.dent||p.ex.gb||p.ex.lw||(p.vhp!==undefined&&p.vhp<100))) return; if(Math.hypot(p.x-veh.pos.x,p.z-veh.pos.z)>16) return; delete p.ex.dent; delete p.ex.gb; delete p.ex.lw; if(p.vhp!==undefined) p.vhp=100; repaint(p); n++; });
  if(veh.hp<100||veh.items.some(function(i){ return i.ex&&(i.ex.dent||i.ex.gb||i.ex.lw); })){ veh.hp=100; repairAll(veh); updVhp(); n++; }
  snd('pick'); if(n){ changed(); toast('\uD83D\uDD27 修好 '+n+' 台（塊）車輛零件'); if(S.mode!=='survival') engPay(n*30,'維修費'); } else toast('\uD83D\uDD27 附近 16 格內沒有需要修理的車'); }

/* ================= 接到原本的作業系統（按鈕、快捷鍵、每格更新） ================= */
var _m2HudE=mach2Hud; mach2Hud=function(B,H){ _m2HudE(B,H); var it, e;
  if((it=vehItem('TLOADER'))){ e=engEx(it); B('⬇ 放下鏟斗','鏟土 (Z)',function(){ e.lift=0; },null,'w2'); B('⬆ 舉起鏟斗','(X)',function(){ e.lift=1; }); B('\uD83E\uDEA8 傾倒'+(it.load?'（'+it.load+'）':''),'把鏟斗的土倒在前方 (C)',function(){ loaderDump(it); workHud(); }); }
  if((it=vehItem('TGRADER'))){ e=engEx(it); B(e.grade?'\uD83D\uDE9C 整平中':'\uD83D\uDE9C 開始整平','放下刮刀並整平 (Z)',function(){ e.grade=!e.grade; e.lift=e.grade?0:1; toast(e.grade?'\uD83D\uDE9C 刮刀放下：慢慢往前開，凸起會被削平、坑洞會被填平':'刮刀升起'); workHud(); },null,'w2'); }
  if((it=vehItem('TREACH'))){ e=engEx(it); B(veh.carry?'\uD83E\uDE9D 放下':'\uD83E\uDE9D 抓起','抓起／放下吊具下方的貨櫃 (Z)',function(){ reachToggle(it); },null,'w2'); B('⬆ 升臂','(X)',function(){ e.lift=Math.min(1,(e.lift||0)+0.25); }); B('⬇ 降臂','(C)',function(){ e.lift=Math.max(0,(e.lift||0)-0.25); }); }
  if((it=vehItem('TSWEEP'))){ e=engEx(it); B(e.on?'\uD83E\uDDF9 清掃中（'+(e.load||0)+'）':'\uD83E\uDDF9 開始清掃','開／關掃刷 (Z)',function(){ e.on=!e.on; toast(e.on?'\uD83E\uDDF9 掃刷啟動：開過路面就會把紙屑、垃圾袋掃進集塵斗':'掃刷停止'); workHud(); },null,'w2'); B('⬇ 卸載','在處理場旁卸下 (X)',function(){ engUnload(it); workHud(); }); }
  ['TGARB','TRECYC'].forEach(function(t){ var g=vehItem(t); if(!g) return; var ge=engEx(g); B((t==='TRECYC'?'♻ 收回收物':'\uD83D\uDDD1 收垃圾')+'（'+(ge.load||0)+'）','翻斗收後方的垃圾 (Z)',function(){ garbCollect(g); workHud(); },null,'w2'); B('\uD83D\uDDDC 壓縮','(X)',function(){ garbCompress(g); workHud(); }); B('⬇ 卸載','在處理場旁卸下 (C)',function(){ engUnload(g); workHud(); }); });
  if((it=vehItem('TSUCK'))){ e=engEx(it); B(e.on?'\uD83D\uDEB0 抽水中（'+(e.tank||0)+'）':'\uD83D\uDEB0 開始抽水','放下吸管並抽水 (Z)',function(){ e.on=!e.on; e.lift=e.on?1:0; workHud(); },null,'w2'); B('\uD83D\uDCA7 排水','把水槽的水排掉 (X)',function(){ suckDrain(it); workHud(); }); }
  if((it=vehItem('TMARK'))){ e=engEx(it); B(e.on?'\uD83D\uDD8C 畫線中':'\uD83D\uDD8C 開始畫線','開／關噴槍 (Z)',function(){ e.on=!e.on; toast(e.on?'\uD83D\uDD8C 開著經過柏油就會畫上標線':'停止畫線'); workHud(); },null,'w2'); B('〰 '+MARKM[e.md||0][0],'切換線型 (X)',function(){ e.md=((e.md||0)+1)%MARKM.length; workHud(); }); B(e.dash?'┅ 虛線':'━ 實線','實線／虛線 (C)',function(){ e.dash=!e.dash; workHud(); }); }
  if((it=vehItem('TGEN'))){ e=engEx(it); B(e.on?'⚡ 發電中':'⚡ 啟動發電','30 格內電池有電 (Z)',function(){ e.on=!e.on; genScan(); if(typeof CIRC==='object') CIRC.force=1; toast(e.on?'⚡ 發電機啟動：附近 30 格的電路電池都有電了':'⚡ 發電機關閉'); workHud(); },null,'w2'); B((e.lift?'\uD83D\uDDFC 收燈塔':'\uD83D\uDDFC 升燈塔'),'照明燈塔 (X)',function(){ e.lift=e.lift?0:1; workHud(); }); }
  if((it=vehItem('TREPAIR'))) B('\uD83D\uDD27 修理附近車輛','修好 16 格內的車 (Z)',function(){ repairNear(it); },null,'w2');
};
var _m2KeyE=mach2Key; mach2Key=function(k){ if(_m2KeyE(k)) return true; var it, e;
  if((it=vehItem('TLOADER'))){ e=engEx(it); if(k==='KeyZ'){ e.lift=0; return true; } if(k==='KeyX'){ e.lift=1; return true; } if(k==='KeyC'){ loaderDump(it); workHud(); return true; } }
  if((it=vehItem('TGRADER'))&&k==='KeyZ'){ e=engEx(it); e.grade=!e.grade; e.lift=e.grade?0:1; workHud(); return true; }
  if((it=vehItem('TREACH'))){ e=engEx(it); if(k==='KeyZ'){ reachToggle(it); return true; } if(k==='KeyX'){ e.lift=Math.min(1,(e.lift||0)+0.25); return true; } if(k==='KeyC'){ e.lift=Math.max(0,(e.lift||0)-0.25); return true; } }
  if((it=vehItem('TSWEEP'))){ e=engEx(it); if(k==='KeyZ'){ e.on=!e.on; workHud(); return true; } if(k==='KeyX'){ engUnload(it); workHud(); return true; } }
  var g=vehItem('TGARB')||vehItem('TRECYC'); if(g){ if(k==='KeyZ'){ garbCollect(g); workHud(); return true; } if(k==='KeyX'){ garbCompress(g); return true; } if(k==='KeyC'){ engUnload(g); workHud(); return true; } }
  if((it=vehItem('TSUCK'))){ e=engEx(it); if(k==='KeyZ'){ e.on=!e.on; e.lift=e.on?1:0; workHud(); return true; } if(k==='KeyX'){ suckDrain(it); workHud(); return true; } }
  if((it=vehItem('TMARK'))){ e=engEx(it); if(k==='KeyZ'){ e.on=!e.on; workHud(); return true; } if(k==='KeyX'){ e.md=((e.md||0)+1)%MARKM.length; workHud(); return true; } if(k==='KeyC'){ e.dash=!e.dash; workHud(); return true; } }
  if((it=vehItem('TGEN'))){ e=engEx(it); if(k==='KeyZ'){ e.on=!e.on; genScan(); workHud(); return true; } if(k==='KeyX'){ e.lift=e.lift?0:1; return true; } }
  if((it=vehItem('TREPAIR'))&&k==='KeyZ'){ repairNear(it); return true; }
  return false; };
var _m2UpdE=mach2Update; mach2Update=function(dt){ _m2UpdE(dt); litFrame(dt); ENG.scan=(ENG.scan||0)-dt; if(ENG.scan<=0){ ENG.scan=1; genScan(); }
  if(!veh) return; var it;
  if((it=vehItem('TLOADER'))) loaderWork(dt,it); if((it=vehItem('TGRADER'))) graderWork(dt,it); if((it=vehItem('TSWEEP'))) sweepWork(dt,it);
  if((it=vehItem('TSUCK'))) suckWork(dt,it); if((it=vehItem('TMARK'))) markWork(dt,it); if((it=vehItem('TGEN'))) genWork(dt,it); };
var _m2ResE=mach2Reset; mach2Reset=function(){ if(veh&&veh.carry){ var c=veh.carry; veh.carry=null; dropItemsSnap(chunkList(c.ch)); if(c.pv.parent) c.pv.parent.remove(c.pv); } _m2ResE(); };
if(typeof resetWorld==='function'){ var _rwE=resetWorld; resetWorld=function(){ _rwE(); litClear(); }; }

/* ---- 生存模式：工作台可以合成 ---- */
IT('p_DEPOT','垃圾與資源回收處理場',{piece:'DEPOT',stack:4}); IT('p_CONT20','20 呎貨櫃',{piece:'CONT20',stack:8});
['loader','grader','reach','sweeper','garbage','recycle','suction','marker','gensetT','repairT'].forEach(function(k){ IT('kit_'+k,{loader:'輪式裝載機',grader:'平路機',reach:'貨櫃正面吊',sweeper:'道路清掃車',garbage:'壓縮垃圾車',recycle:'資源回收車',suction:'吸水車',marker:'標線車',gensetT:'移動發電機車',repairT:'移動維修車'}[k],{kit:k,stack:1}); });
RECIPES.push(R_('p_DEPOT',1,[['iron',10],['b13',6]],18,'交通'),R_('p_CONT20',1,[['iron',8]],18,'交通'),
  R_('kit_loader',1,[['iron',22],['coal',6],['b13',2]],18,'載具'),R_('kit_grader',1,[['iron',22],['coal',6],['b13',2]],18,'載具'),R_('kit_reach',1,[['iron',26],['coal',6],['b13',2]],18,'載具'),
  R_('kit_sweeper',1,[['iron',16],['coal',4],['b13',2]],18,'載具'),R_('kit_garbage',1,[['iron',18],['coal',4],['b13',2]],18,'載具'),R_('kit_recycle',1,[['iron',18],['coal',4],['b13',2]],18,'載具'),
  R_('kit_suction',1,[['iron',18],['coal',4],['b13',2]],18,'載具'),R_('kit_marker',1,[['iron',14],['coal',4],['b13',2]],18,'載具'),R_('kit_gensetT',1,[['iron',16],['coal',8],['crystal',1]],18,'載具'),R_('kit_repairT',1,[['iron',16],['coal',4],['b13',2]],18,'載具'));
