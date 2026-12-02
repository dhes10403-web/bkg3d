/* 積木創作家 3D 模組 05-nature：自然、水、結構、移動工具、電路、商店 */

/* ================= 大自然：洋流、釣魚、挖礦（新礦物＋探測器）、四季、天災 ================= */
IT('copper','銅礦石'); IT('diamond','鑽石'); IT('emerald','綠寶石'); IT('rod','釣竿',{stack:1,weapon:'rod'}); IT('detector','礦物探測器',{stack:1,weapon:'detector'});
IT('flower','野花'); IT('berry','野莓',{food:2}); IT('mushroom','蘑菇',{food:2});
RECIPES.push(R_('rod',1,[['stick',3],['string',2]],0,'工具'),R_('detector',1,[['iron',3],['copper',2],['crystal',1]],18,'工具'));
WEAP.push({id:'rod',ico:'\uD83C\uDFA3',n:'釣竿',cd:0.35,item:'rod'},{id:'detector',ico:'\uD83D\uDCE1',n:'礦物探測器',cd:1.2,item:'detector'});
if(PROF.miner&&PROF.miner.trades) PROF.miner.trades.push(['賣',[['copper',6]],['coin',1]],['賣',[['diamond',1]],['coin',6]],['賣',[['emerald',1]],['coin',4]]);
if(typeof ORE!=='undefined'){ ORE[50]=1; ORE[51]=1; ORE[52]=1; }
var BASE_WY=WATERY;
function setWaterY(y){ WATERY=y; water.position.y=y; S.wl=y/PH; }
/* ---------- 洋流：每片海的流向、流速都不同 ---------- */
function oceanCur(x,z){ var a=vn2(x/350,z/350,S.seed+31)*Math.PI*4, sp=0.5+vn2(x/210,z/210,S.seed+32)*2.4; return {x:Math.sin(a)*sp,z:Math.cos(a)*sp,sp:sp,a:a}; }
function isWater(x,z){ return waterAt(x,z)&&groundAt(x,z,WATERY+0.2)<WATERY-0.6; }
var DIRN=['北','東北','東','東南','南','西南','西','西北'];
function dirName(dx,dz){ var a=Math.atan2(dx,-dz); return DIRN[((Math.round(a/(Math.PI/4))%8)+8)%8]; }
var streaks=null, stData=[], curT=0;
function initStreaks(){ var g=new T.PlaneGeometry(0.25,2.4); g.rotateX(-Math.PI/2); streaks=new T.InstancedMesh(g,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.55,depthWrite:false}),80); streaks.frustumCulled=false; scene.add(streaks); for(var i=0;i<80;i++) stData.push({x:0,z:0,life:0}); }
var _m4=new T.Matrix4(), _q4=new T.Quaternion(), _s4=new V3(1,1,1), _p4=new V3(), _up=new V3(0,1,0);
function currentUpdate(dt){ if(!streaks) initStreaks(); var f=PP(), any=false;
  for(var i=0;i<stData.length;i++){ var s=stData[i]; s.life-=dt; if(s.life<=0||Math.hypot(s.x-f.x,s.z-f.z)>70){ var a=Math.random()*6.28, r=8+Math.random()*60; s.x=f.x+Math.cos(a)*r; s.z=f.z+Math.sin(a)*r; s.life=2+Math.random()*4; s.ok=isWater(s.x,s.z); }
    var c=oceanCur(s.x,s.z); s.x+=c.x*dt*2; s.z+=c.z*dt*2; if(s.ok) any=true; _p4.set(s.x,WATERY+0.06,s.z); _q4.setFromAxisAngle(_up,Math.atan2(c.x,c.z)); var k=s.ok?Math.min(1,s.life)*Math.min(1,c.sp/1.2):0; _s4.set(k,1,k*(0.6+c.sp*0.4)); _m4.compose(_p4,_q4,_s4); streaks.setMatrixAt(i,_m4); }
  streaks.instanceMatrix.needsUpdate=true; streaks.visible=any;
  /* 船、游泳的人、釣魚浮標會隨洋流漂 */
  if(S.driving&&veh&&veh.cls==='sea'){ var c2=oceanCur(veh.pos.x,veh.pos.z), nx=veh.pos.x+c2.x*dt*0.6, nz=veh.pos.z+c2.z*dt*0.6; if(isWater(nx,nz)){ veh.pos.x=nx; veh.pos.z=nz; } }
  else if(S.walking&&!S.driving&&hero.pos.y<WATERY-1.2&&waterAt(hero.pos.x,hero.pos.z)){ var c3=oceanCur(hero.pos.x,hero.pos.z), hx=hero.pos.x+c3.x*dt*0.45, hz=hero.pos.z+c3.z*dt*0.45; if(!heroSolid(hx,hero.pos.y,hz)){ hero.pos.x=hx; hero.pos.z=hz; } }
  curT-=dt; if(curT<=0){ curT=1; var el=$('.bkg-current'), show=(S.driving&&veh&&veh.cls==='sea')||(S.walking&&hero.pos.y<WATERY-1.2&&waterAt(hero.pos.x,hero.pos.z))||(FISH.st!=='idle'); if(el){ el.style.display=show?'block':'none'; if(show){ var p=FISH.bob&&FISH.st!=='idle'?FISH.bob.position:f, c4=oceanCur(p.x,p.z); el.textContent='\uD83C\uDF0A 洋流：往'+dirName(c4.x,c4.z)+' '+(c4.sp*1.2).toFixed(1)+' 節'; } } } }
/* ---------- 釣魚 ---------- */
var FISHES=[
  {id:'tilapia',n:'吳郭魚',hab:'s',se:[0,1,2,3],w:[0.3,1.5],v:12,p:5},{id:'sardine',n:'沙丁魚',hab:'s',se:[0,1],w:[0.1,0.3],v:8,p:5},{id:'crab',n:'螃蟹',hab:'s',se:[0,1,2,3],w:[0.2,1.2],v:18,p:3},
  {id:'clown',n:'小丑魚',hab:'s',se:[1],w:[0.1,0.2],v:60,p:1},{id:'snapper',n:'嘉鱲魚',hab:'d',se:[0],w:[0.8,3],v:45,p:4},{id:'mahi',n:'鬼頭刀',hab:'d',se:[1],w:[3,15],v:70,p:4},
  {id:'saury',n:'秋刀魚',hab:'d',se:[2],w:[0.15,0.3],v:30,p:6},{id:'tuna',n:'黑鮪魚',hab:'d',se:[1,2],w:[30,200],v:300,p:1},{id:'cod',n:'鱈魚',hab:'d',se:[3],w:[2,10],v:60,p:4},
  {id:'mullet',n:'烏魚',hab:'s',se:[3],w:[1,3],v:55,p:4},{id:'squid',n:'魷魚',hab:'d',se:[0,1,2,3],w:[0.3,2],v:35,p:3,night:1},{id:'shark',n:'鯊魚',hab:'d',se:[0,1,2,3],w:[50,300],v:500,p:0.4,deep:14},
  {id:'boot',n:'舊靴子',hab:'a',se:[0,1,2,3],w:[0.5,1],v:1,p:1.5,junk:1},{id:'chest',n:'海底寶箱',hab:'a',se:[0,1,2,3],w:[5,10],v:400,p:0.35,treasure:1}];
FISHES.forEach(function(f){ if(!f.junk&&!f.treasure){ IT('fish_'+f.id,f.n,{food:f.v>100?8:4}); if(PROF.chef&&PROF.chef.trades) PROF.chef.trades.push(['賣',[['fish_'+f.id,f.v>=100?1:Math.max(1,Math.round(60/f.v))]],['coin',Math.max(1,Math.round(f.v/40))]]); } });
var FISH={st:'idle',t:0,bob:null,line:null,fish:null,hits:0,miss:0}, FLOG={}; try{ FLOG=JSON.parse(localStorage.getItem(LS+'fish')||'{}')||{}; }catch(e){ bkgErr(e,'w_nature'); }
function fishPick(depth,pos){ var se=season(), night=isNight(), pool=FISHES.filter(function(f){ if(f.se.indexOf(se)<0) return false; if(f.hab==='s'&&depth>9) return false; if(f.hab==='d'&&depth<5) return false; if(f.deep&&depth<f.deep) return false; if(f.night&&!night) return false; return true; });
  var tot=0; pool.forEach(function(f){ tot+=f.p; }); var r=Math.random()*tot; for(var i=0;i<pool.length;i++){ r-=pool[i].p; if(r<=0) return pool[i]; } return pool[0]; }
function fishCast(cx,cy){ hitAt(cx,cy,60); var o=ray.ray.origin, d=ray.ray.direction; if(d.y>=-0.01){ toast('\uD83C\uDFA3 往水面拋竿'); return; } var t=(WATERY-o.y)/d.y, p=o.clone().addScaledVector(d,t);
  if(cx===null||Math.hypot(p.x-hero.pos.x,p.z-hero.pos.z)>32){ var A=hero.yaw; p=new V3(hero.pos.x+Math.sin(A)*12,WATERY,hero.pos.z+Math.cos(A)*12); }
  var depth=waterAt(p.x,p.z)?WATERY-groundAt(p.x,p.z,WATERY+0.2):-1; if(depth<0.8){ var A2=Math.atan2(p.x-hero.pos.x,p.z-hero.pos.z); for(var dd=4;dd<=34&&depth<0.8;dd+=2){ var tx=hero.pos.x+Math.sin(A2)*dd, tz=hero.pos.z+Math.cos(A2)*dd; var dp=waterAt(tx,tz)?WATERY-groundAt(tx,tz,WATERY+0.2):-1; if(dp>=0.8){ p=new V3(tx,WATERY,tz); depth=dp; } } }
  if(depth<0.8){ toast('\uD83C\uDFA3 前方 34 格內沒有水，面向水面再拋竿'); return; }
  fishReset(); var b=new T.Group(), b1=new T.Mesh(new T.SphereGeometry(0.28,10,8),SM({color:0xff3b30})), b2=new T.Mesh(new T.SphereGeometry(0.28,10,8,0,Math.PI*2,Math.PI/2,Math.PI/2),SM({color:0xffffff})); b.add(b1); b.add(b2); b.position.copy(p); b.position.y=WATERY+0.1; scene.add(b);
  var lg=new T.BufferGeometry().setFromPoints([new V3(),new V3()]), ln=new T.Line(lg,new T.LineBasicMaterial({color:0xeeeeee})); scene.add(ln);
  FISH={st:'wait',t:0,wait:fishWait(),bob:b,line:ln,depth:depth,fish:null,hits:0,miss:0}; hero.yaw=Math.atan2(p.x-hero.pos.x,p.z-hero.pos.z); if(hero.obj) hero.obj.rotation.y=hero.yaw; snd('tick'); puff(p.x,WATERY+0.2,p.z,0xffffff,0.3,1); toast('\uD83C\uDFA3 等魚上鉤…（季節：'+SEASONS[season()][1]+'，水深 '+Math.round(depth/VH)+' 格）'); }
function fishWait(){ var se=season(); return (3+Math.random()*9)*(se===3?1.5:se===1?0.8:1)*(isNight()?0.85:1); }
function fishReset(){ if(FISH.bob){ scene.remove(FISH.bob); } if(FISH.line){ scene.remove(FISH.line); FISH.line.geometry.dispose(); } FISH={st:'idle',t:0,bob:null,line:null}; $('.bkg-fishbar').classList.remove('open'); }
function fishUse(cx,cy){ if(FISH.st==='idle'){ fishCast(cx,cy); return; } if(FISH.st==='bite'){ FISH.fish=fishPick(FISH.depth,FISH.bob.position); FISH.st='reel'; FISH.hits=0; FISH.miss=0; FISH.mk=0; FISH.zone=FISH.fish.v>=200?0.14:FISH.fish.v>=60?0.2:0.3; FISH.zc=0.2+Math.random()*0.6; $('.bkg-fishbar').classList.add('open'); fishBar(); toast('\uD83C\uDFA3 上鉤了！在綠色區域時按「收線」3 次'); return; }
  if(FISH.st==='wait'){ fishReset(); toast('\uD83C\uDFA3 收竿'); return; } }
function fishBar(){ var z=$('.bkg-fishzone'), m=$('.bkg-fishmk'); if(!z) return; z.style.left=((FISH.zc-FISH.zone/2)*100)+'%'; z.style.width=(FISH.zone*100)+'%'; m.style.left=(FISH.mk*100)+'%'; $('.bkg-fishinfo').textContent='收線 '+FISH.hits+'/3　失誤 '+FISH.miss+'/3'; }
$('.bkg-fishbtn').addEventListener('pointerdown',function(e){ e.preventDefault(); e.stopPropagation(); if(FISH.st!=='reel') return; var ok=Math.abs(FISH.mk-FISH.zc)<=FISH.zone/2; if(ok){ FISH.hits++; snd('pick'); FISH.zc=0.15+Math.random()*0.7; } else { FISH.miss++; snd('err'); } fishBar(); if(FISH.hits>=3) fishLand(); else if(FISH.miss>=3){ toast('\uD83D\uDCA8 魚跑掉了…'); fishReset(); } });
function fishLand(){ var f=FISH.fish, w=+(f.w[0]+Math.random()*(f.w[1]-f.w[0])).toFixed(f.w[1]<1?2:1), val=Math.round(f.v*(0.7+0.6*(w-f.w[0])/Math.max(0.01,f.w[1]-f.w[0]))), lg=FLOG[f.id]||(FLOG[f.id]={n:0,best:0}); lg.n++; var rec=w>lg.best; if(rec) lg.best=w; try{ localStorage.setItem(LS+'fish',JSON.stringify(FLOG)); }catch(e){ bkgErr(e,'w_nature'); }
  var msg='\uD83D\uDC1F 釣到「'+f.n+'」'+(f.junk||f.treasure?'':' '+w+' 公斤')+(rec&&!f.junk?'（新紀錄！）':'');
  if(S.mode==='survival'){ if(f.treasure){ var l=addItem('coin',3+Math.floor(Math.random()*6)); if(l) dropItem('coin',l,hero.pos.x,hero.pos.y+1,hero.pos.z); } else if(!f.junk){ var l2=addItem('fish_'+f.id,1); if(l2) dropItem('fish_'+f.id,l2,hero.pos.x,hero.pos.y+1,hero.pos.z); } renderHotbar(); }
  else { CAR.money+=val; carSave(); msg+='　賣了 '+fmtB(val); }
  toast(msg); snd('pick'); ach('fish'); var b=FISH.bob.position; for(var i=0;i<6;i++) puff(b.x,WATERY+0.3,b.z,0xffffff,0.4,2); fishReset(); }
function fishUpdate(dt){ if(FISH.st==='idle') return; var b=FISH.bob; if(!S.walking||S.driving||S.weapon!=='rod'||!b||Math.hypot(b.position.x-hero.pos.x,b.position.z-hero.pos.z)>45){ fishReset(); return; }
  FISH.t+=dt; var c=oceanCur(b.position.x,b.position.z); if(FISH.st!=='reel'){ var nx=b.position.x+c.x*dt*0.25, nz=b.position.z+c.z*dt*0.25; if(isWater(nx,nz)){ b.position.x=nx; b.position.z=nz; } }
  b.position.y=WATERY+0.1+Math.sin(FISH.t*3)*0.05-(FISH.st==='bite'?0.35:0);
  var hand=new V3(hero.pos.x+Math.sin(hero.yaw)*0.8,hero.pos.y+3.4,hero.pos.z+Math.cos(hero.yaw)*0.8), pa=FISH.line.geometry.attributes.position; pa.setXYZ(0,hand.x,hand.y,hand.z); pa.setXYZ(1,b.position.x,b.position.y+0.2,b.position.z); pa.needsUpdate=true;
  if(FISH.st==='wait'&&FISH.t>FISH.wait){ FISH.st='bite'; FISH.bt=0; snd('pick'); puff(b.position.x,WATERY+0.3,b.position.z,0xffffff,0.5,2.5); toast('❗ 魚咬餌了！快點開火鍵（\uD83C\uDFAF）拉竿！'); buzz(80); }
  else if(FISH.st==='bite'){ FISH.bt+=dt; if(FISH.bt>1.6){ FISH.st='wait'; FISH.t=0; FISH.wait=fishWait(); toast('\uD83D\uDCA8 太慢了，魚吃了餌跑掉…再等等'); } }
  else if(FISH.st==='reel'){ FISH.mk=0.5+0.5*Math.sin(FISH.t*(FISH.fish.v>=200?4.2:FISH.fish.v>=60?3.2:2.4)); fishBar(); } }
/* ---------- 礦物探測器 ---------- */
var ORES={9:'煤礦',10:'鐵礦',11:'金礦',15:'水晶礦',50:'銅礦',51:'鑽石礦',52:'綠寶石礦'}, oreMark=null;
function detectOre(){ var hx=Math.floor(hero.pos.x/VS), hy=Math.floor(hero.pos.y/VH), hz=Math.floor(hero.pos.z/VS), best=null, R=12;
  for(var dx=-R;dx<=R;dx++) for(var dz=-R;dz<=R;dz++) for(var dy=-R;dy<=4;dy++){ var y=hy+dy; if(y<1||y>=WH) continue; var t=getVoxel(hx+dx,y,hz+dz); if(!ORES[t]) continue; var d=dx*dx+dy*dy*1.5+dz*dz, sc=d-(t===51?120:t===52?80:t===11?40:0); if(!best||sc<best.sc) best={t:t,x:hx+dx,y:y,z:hz+dz,sc:sc,d:Math.sqrt(dx*dx+dy*dy+dz*dz)}; }
  snd('tick'); if(!best){ toast('\uD83D\uDCE1 附近 12 格內沒有礦物，往更深的地方挖挖看（鑽石在很深的地方）'); return; }
  if(oreMark) scene.remove(oreMark); var g=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(VS+0.1,VH+0.1,VS+0.1)),new T.LineBasicMaterial({color:best.t===51?0x7ff0ff:best.t===52?0x1fd16a:0xffd21a,depthTest:false,transparent:true})); g.renderOrder=9; g.position.set(best.x*VS+1,best.y*VH+VH/2,best.z*VS+1); scene.add(g); oreMark=g; oreMark.userData.t=8;
  toast('\uD83D\uDCE1 '+ORES[best.t]+'：在你'+dirName(best.x-hx,best.z-hz)+'方 '+Math.round(best.d)+' 格'+(best.y<hy?'，往下 '+(hy-best.y)+' 格':best.y>hy?'，往上 '+(best.y-hy)+' 格':'')+'（框線可穿牆看見）'); }
/* 釣竿、探測器接進武器列 */
var _fw2=fireWeapon; fireWeapon=function(cx,cy){ if(S.weapon==='rod'){ if(!S.walking||S.driving||hero.dead) return false; if(S.mode==='survival'&&!countItem('rod')){ toast('還沒有釣竿：用 3 根木棍 + 2 條絲線合成'); return true; } if(wcd>0) return true; wcd=0.35; fishUse(cx,cy); return true; }
  if(S.weapon==='detector'){ if(!S.walking||S.driving) return false; if(S.mode==='survival'&&!countItem('detector')){ toast('還沒有礦物探測器（鐵 3、銅 2、水晶 1）'); return true; } if(wcd>0) return true; wcd=1.2; detectOre(); return true; }
  return _fw2(cx,cy); };
/* ---------- 四季 ---------- */
var SEASONS=[['\uD83C\uDF38','春'],['☀\uFE0F','夏'],['\uD83C\uDF42','秋'],['❄\uFE0F','冬']], SGROW=[1.2,1.5,1.0,0.25], SYIELD=[1,1.3,2,0.5];
S.seasonMode='auto'; S.day=S.day||0; try{ var _sm=localStorage.getItem(LS+'season'); if(_sm!==null) S.seasonMode=_sm==='auto'?'auto':+_sm; }catch(e){ bkgErr(e,'w_nature'); }
function season(){ return S.seasonMode==='auto'?Math.floor((S.day||0)/2)%4:S.seasonMode; }
var seasonShown=-1, lastTime=0, tileOrig=null;
function seasonTiles(se){ var cv=ATL.canvas, x=cv.getContext('2d'), TS=ATL.TS, cols=ATL.cols; function rect(i){ return [(i%cols)*TS,Math.floor(i/cols)*TS]; }
  if(!tileOrig){ tileOrig={}; [0,1,7].forEach(function(i){ var r=rect(i); tileOrig[i]=x.getImageData(r[0],r[1],TS,TS); }); }
  var rr=rng(77+se);
  [0,1,7].forEach(function(i){ var r=rect(i), src=tileOrig[i], img=x.createImageData(TS,TS), d=img.data, s=src.data;
    for(var p=0;p<s.length;p+=4){ var R=s[p], G=s[p+1], B=s[p+2], green=G>R+12&&G>B+8, py=Math.floor(p/4/TS), L=(R+G+B)/3;
      if(green&&se===2){ var n=rr(); R=Math.min(255,L*1.6+60*(n>0.5?1:0.4)); G=Math.min(255,L*0.75+(n>0.7?40:0)); B=L*0.25; }
      else if(green&&se===3){ var sn=(i===1?py<10:true)&&rr()<(i===7?0.6:0.85); if(sn){ R=G=B=Math.min(255,215+rr()*40); } else { R=R*0.7; G=G*0.75; B=B*0.8; } }
      else if(green&&se===0&&i===7&&rr()<0.09){ R=247; G=168; B=200; }
      else if(green&&se===0){ R=Math.min(255,R*1.08); G=Math.min(255,G*1.12); }
      else if(green&&se===1){ R=R*0.85; G=Math.min(255,G*1.02); B=B*0.8; }
      d[p]=R; d[p+1]=G; d[p+2]=B; d[p+3]=s[p+3]; }
    x.putImageData(img,r[0],r[1]); });
  ATL.tex.needsUpdate=true; water.material.color.setHex(se===3?0x8fb8d8:0x3d8fd8); }
/* 季節植物：春天野花、夏天野莓、秋天蘑菇和落葉、冬天雪堆（生存模式走過去會採集） */
var flora=null, floraC=null, floraSe=-1, floraList=[];
var FLORA=[[['flower',0xf7a8c8,'cross'],['flower',0xfff07a,'cross'],['flower',0xb08cf0,'cross']],[['berry',0xd0231a,'bush'],['flower',0xffd21a,'tall'],['berry',0x6a2a8a,'bush']],[['mushroom',0xd9622b,'mush'],['mushroom',0xe8d8b8,'mush'],[null,0xd9772e,'leaf']],[[null,0xf4f8fc,'snow'],[null,0xffffff,'snow'],[null,0xdfe9f2,'snow']]];
function floraGeo(kind){ var g; if(kind==='cross'){ var a=new T.PlaneGeometry(0.6,0.7), b=a.clone(); b.rotateY(Math.PI/2); g=mergeG([a,b]); g.translate(0,0.35,0); } else if(kind==='tall'){ var c=new T.CylinderGeometry(0.06,0.06,1.6,5); c.translate(0,0.8,0); var h=new T.CylinderGeometry(0.4,0.4,0.12,10); h.rotateX(Math.PI/2); h.translate(0,1.6,0.05); g=mergeG([c,h]); } else if(kind==='bush'){ g=new T.SphereGeometry(0.45,8,6); g.translate(0,0.35,0); } else if(kind==='mush'){ var st=new T.CylinderGeometry(0.1,0.12,0.35,6); st.translate(0,0.17,0); var cp=new T.SphereGeometry(0.3,8,5,0,Math.PI*2,0,Math.PI/2); cp.translate(0,0.32,0); g=mergeG([st,cp]); } else if(kind==='leaf'){ g=new T.PlaneGeometry(0.6,0.6); g.rotateX(-Math.PI/2); g.translate(0,0.05,0); } else { g=new T.SphereGeometry(0.7,8,5,0,Math.PI*2,0,Math.PI/2); g.scale(1,0.45,1); } return g; }
function mergeG(L){ var P=[], N=[], I=[], off=0; L.forEach(function(g){ var gi=g.index?g:g, p=g.attributes.position, n=g.attributes.normal; for(var i=0;i<p.count;i++){ P.push(p.getX(i),p.getY(i),p.getZ(i)); N.push(n.getX(i),n.getY(i),n.getZ(i)); } if(g.index){ for(var j=0;j<g.index.count;j++) I.push(g.index.getX(j)+off); } else for(var k=0;k<p.count;k++) I.push(k+off); off+=p.count; }); var o=new T.BufferGeometry(); o.setAttribute('position',new T.Float32BufferAttribute(P,3)); o.setAttribute('normal',new T.Float32BufferAttribute(N,3)); o.setIndex(I); return o; }
function floraBuild(){ if(flora){ flora.forEach(function(m){ scene.remove(m); m.geometry.dispose(); m.material.dispose(); }); } flora=[]; floraList=[]; var se=season(), f=PP(); floraC=[f.x,f.z]; floraSe=se;
  FLORA[se].forEach(function(spec,ti){ var m=new T.InstancedMesh(floraGeo(spec[2]),new T.MeshStandardMaterial({color:spec[1],roughness:0.8,side:T.DoubleSide}),40), n=0;
    var CAND=netCand(f,55,160,20+ti); for(var k=0;k<CAND.length&&n<40;k++){ var vx=CAND[k][0], vz=CAND[k][1]; netRS(vx,vz,20+ti); if(!chunks.get(ckey(Math.floor(vx/CH),Math.floor(vz/CH)))) continue; var sy=surfaceY(vx,vz), t=getVoxel(vx,sy,vz); if(t!==1&&!(se===3&&t===14)) continue; if(getVoxel(vx,sy+1,vz)) continue;
      var px=vx*VS+0.5+netRand(), pz=vz*VS+0.5+netRand(), py=(sy+1)*VH; _p4.set(px,py,pz); _q4.setFromAxisAngle(_up,netRand()*6.28); var sc=0.8+netRand()*0.5; _s4.set(sc,sc,sc); _m4.compose(_p4,_q4,_s4); m.setMatrixAt(n,_m4); floraList.push({m:m,i:n,x:px,y:py,z:pz,item:spec[0],on:true}); n++; }
    m.count=n; m.instanceMatrix.needsUpdate=true; m.castShadow=false; scene.add(m); flora.push(m); }); }
function floraUpdate(){ var f=PP(); if(!flora||floraSe!==season()||Math.hypot(f.x-floraC[0],f.z-floraC[1])>40) floraBuild();
  if(S.mode!=='survival'||!S.walking||S.driving) return; floraList.forEach(function(o){ if(!o.on||!o.item) return; if(Math.hypot(o.x-hero.pos.x,o.z-hero.pos.z)<1.6&&Math.abs(o.y-hero.pos.y)<2){ o.on=false; _s4.set(0,0,0); _p4.set(o.x,o.y,o.z); _q4.identity(); _m4.compose(_p4,_q4,_s4); o.m.setMatrixAt(o.i,_m4); o.m.instanceMatrix.needsUpdate=true; var l=addItem(o.item,1); if(l) dropItem(o.item,l,o.x,o.y+0.5,o.z); renderHotbar(); snd('pick'); } }); }
/* 冬天下雪 */
var snowPts=null;
function snowUpdate(dt){ var on=season()===3&&S.fx>=1&&!(typeof S.weather!=='undefined'&&S.weather==='storm'); if(on&&!snowPts){ var g=new T.BufferGeometry(), a=new Float32Array(600*3); for(var i=0;i<600;i++){ a[i*3]=(Math.random()-.5)*80; a[i*3+1]=Math.random()*40; a[i*3+2]=(Math.random()-.5)*80; } g.setAttribute('position',new T.BufferAttribute(a,3)); snowPts=new T.Points(g,new T.PointsMaterial({color:0xffffff,size:0.35,transparent:true,opacity:0.9,depthWrite:false})); snowPts.frustumCulled=false; scene.add(snowPts); }
  if(snowPts){ snowPts.visible=on; if(on){ var f=PP(), pa=snowPts.geometry.attributes.position; for(var j=0;j<pa.count;j++){ var y=pa.getY(j)-dt*(3+(j%5)); var x=pa.getX(j)+Math.sin(clock+j)*dt*0.6; if(y<-5) y+=45; pa.setXY(j,x,y); } pa.needsUpdate=true; snowPts.position.set(f.x,f.y-5,f.z); } } }
var _cd0=cropDrops; cropDrops=function(p,x,y,z){ var m=SYIELD[season()], n=Math.floor(m)+(Math.random()<m-Math.floor(m)?1:0); if(n===0&&Math.random()<0.5) n=1; for(var i=0;i<n;i++) _cd0(p,x,y,z); if(n>1&&DEF[p.t].stage===3) toast('\uD83C\uDF3E '+SEASONS[season()][1]+'季豐收！收成 ×'+n); };
function seasonGrow(){ return SGROW[season()]; }
function seasonUpdate(dt){ if(S.time<lastTime-0.5){ S.day=(S.day||0)+1; } lastTime=S.time; var se=season();
  if(se!==seasonShown){ var first=seasonShown<0; seasonShown=se; seasonTiles(se); if(!first) toast(SEASONS[se][0]+' '+SEASONS[se][1]+'天到了！'+['作物長得快、野花盛開','魚群最多、野莓成熟','作物收成加倍、楓葉轉紅','作物幾乎不長、下雪了'][se]); }
  var chip=$('.bkg-season'); if(chip){ var t=SEASONS[se][0]+' '+SEASONS[se][1]+(S.seasonMode==='auto'?' · 第 '+((S.day||0)%2+1)+' 天':''); if(chip.textContent!==t) chip.textContent=t; } }
function seasonCycle(){ var o=['auto',0,1,2,3], i=o.indexOf(S.seasonMode); S.seasonMode=o[(i+1)%o.length]; try{ localStorage.setItem(LS+'season',String(S.seasonMode)); }catch(e){ bkgErr(e,'w_nature'); } $('[data-act=season]').textContent='\uD83C\uDF42 季節：'+(S.seasonMode==='auto'?'自動':SEASONS[S.seasonMode][1]); toast(S.seasonMode==='auto'?'季節自動輪替（每 2 個遊戲天換季）':'季節固定為 '+SEASONS[S.seasonMode][1]); }
/* ---------- 天災：地震、海嘯、龍捲風（預設 25～45 分鐘才可能一次） ---------- */
var DIS={on:true,next:1200+Math.random()*900,cur:null}, QUAKE=false, shakeOff=new V3(); try{ var _dz=localStorage.getItem(LS+'disaster'); if(_dz!==null) DIS.on=_dz==='1'; }catch(e){ bkgErr(e,'w_nature'); }
function alarmSnd(kind){ if(!S.sound) return; try{ var a=ac(), t=a.currentTime; for(var i=0;i<(kind==='quake'?6:4);i++){ var o=a.createOscillator(), g=a.createGain(); o.type='square'; o.frequency.value=kind==='quake'?(i%2?988:784):(i%2?660:880); g.gain.setValueAtTime(0.06,t+i*0.35); g.gain.setValueAtTime(0,t+i*0.35+0.3); o.connect(g); g.connect(a.destination); o.start(t+i*0.35); o.stop(t+i*0.35+0.32); } }catch(e){ bkgErr(e,'w_nature'); } }
function disBanner(txt){ var b=$('.bkg-disaster'); if(!b) return; b.style.display=txt?'block':'none'; if(txt) b.textContent=txt; }
function findOcean(){ var f=PP(), best=null; for(var k=0;k<16;k++){ var a=k/16*Math.PI*2; for(var d=60;d<=700;d+=30){ var x=f.x+Math.sin(a)*d, z=f.z+Math.cos(a)*d; if(_colInfo0(Math.floor(x/VS),Math.floor(z/VS)).h<SEA-6){ if(!best||d<best.d) best={a:a,d:d}; break; } } } return best; }
function startDisaster(kind){ if(DIS.cur) return; var f=PP();
  if(kind==='tsunami'){ var oc=findOcean(); if(!oc){ toast('附近沒有大海，不會有海嘯'); return; } DIS.cur={k:'tsunami',t:0,warn:25,a:oc.a,od:oc.d,dist:oc.d+180,org:new V3(f.x,0,f.z),phase:0}; alarmSnd('t'); siren(); toast('\uD83C\uDF0A 海嘯警報！海嘯約 25 秒後從'+dirName(Math.sin(oc.a),Math.cos(oc.a))+'方抵達，請立刻往高處避難！'); }
  else if(kind==='quake'){ var M=+(5.4+Math.random()*1.9).toFixed(1); DIS.cur={k:'quake',t:0,warn:4,dur:13+Math.random()*8,M:M,k2:(M-5)/2.3}; alarmSnd('quake'); toast('\uD83D\uDCF3 地震速報！預估規模 '+M+'，強烈搖晃，請就地掩護！'); }
  else if(kind==='tornado'){ var a=Math.random()*6.28; DIS.cur={k:'tornado',t:0,warn:15,dur:45,pos:new V3(f.x+Math.sin(a)*110,0,f.z+Math.cos(a)*110),hd:a+Math.PI}; alarmSnd('t'); toast('\uD83C\uDF2A\uFE0F 龍捲風警報！龍捲風從'+dirName(Math.sin(a),Math.cos(a))+'方接近，請遠離！'); }
  snd('err'); }
function endDisaster(msg){ var d=DIS.cur; if(!d) return; if(d.mesh){ scene.remove(d.mesh); d.mesh.traverse(function(o){ if(o.geometry) o.geometry.dispose(); if(o.material) o.material.dispose(); }); } QUAKE=false; setWaterY(BASE_WY); DIS.cur=null; disBanner(''); DIS.next=1500+Math.random()*1200; if(msg) toast(msg); }
function disasterUpdate(dt){ var f=PP();
  if(!DIS.cur){ if(DIS.on&&started&&!(typeof MIS!=='undefined'&&MIS)){ DIS.next-=dt; if(DIS.next<=0){ var oc=findOcean(), r=Math.random(), k=oc&&r<0.33?'tsunami':r<0.72?'quake':'tornado'; startDisaster(k); if(!DIS.cur) DIS.next=600; } } return; }
  var d=DIS.cur; d.t+=dt; var inWarn=d.t<d.warn;
  if(d.k==='quake'){ if(inWarn){ disBanner('\uD83D\uDCF3 地震速報：'+Math.ceil(d.warn-d.t)+' 秒後強烈搖晃'); return; } var tt=d.t-d.warn, k=d.k2*(tt<2?tt/2:tt>d.dur-3?Math.max(0,(d.dur-tt)/3):1); QUAKE=true; disBanner('\uD83D\uDCF3 地震中！規模 '+d.M+'　剩 '+Math.ceil(d.dur-tt)+' 秒');
    cam.target.sub(shakeOff); shakeOff.set((Math.random()-.5)*k*1.6,(Math.random()-.5)*k*0.9,(Math.random()-.5)*k*1.6); cam.target.add(shakeOff); if(veh) veh.shake=Math.max(veh.shake,k*0.4);
    d.fx=(d.fx||0)-dt; if(d.fx<=0){ d.fx=0.4; vills.forEach(function(v){ if(!v.sol&&!v.dead) v.panic=3; });
      var hx=Math.floor(f.x/VS), hz=Math.floor(f.z/VS); for(var n=0;n<Math.round(k*6);n++){ var x=hx+Math.floor((Math.random()-.5)*40), z=hz+Math.floor((Math.random()-.5)*40), sy=surfaceY(x,z), gy=Math.floor(colInfo(x,z).h); if(sy>gy+2&&Math.random()<k*0.5){ var t=getVoxel(x,sy,z); if(t&&t!==BEDROCK){ setVoxel(x,sy,z,0); var m=new T.Mesh(new T.BoxGeometry(VS*0.9,VH*0.9,VS*0.9),SM({color:(BLK[t]||{}).sc||0x999999})); m.position.set(x*VS+1,sy*VH+1.2,z*VS+1); scene.add(m); toDebris(m,new V3((Math.random()-.5)*4,2,(Math.random()-.5)*4)); } } }
      flushUrgent(); var near=[]; pieces.forEach(function(p){ if(Math.abs(p.x-f.x)<40&&Math.abs(p.z-f.z)<40) near.push(p); }); for(var j=0;j<Math.round(k*3)&&near.length;j++){ var p=near[Math.floor(Math.random()*near.length)], df=DEF[p.t]; if(df&&!df.seat&&df.w*df.d*df.h<=36&&p.y>2&&Math.random()<k){ var o=detachPiece(p); if(o) pieceBody(o,p,new V3((Math.random()-.5)*5,3,(Math.random()-.5)*5)); } else collapseNear(p.x,p.y*PH,p.z,3); }
      if(Math.random()<k*0.06) igniteAt(f.x+(Math.random()-.5)*40,f.y+3,f.z+(Math.random()-.5)*40,4,0.6); if(S.mode==='survival'&&S.walking&&Math.random()<k*0.15) hurtHero(1,undefined,undefined,true); }
    if(tt>=d.dur){ cam.target.sub(shakeOff); shakeOff.set(0,0,0); changed(); endDisaster('\uD83D\uDCF3 地震結束：芮氏規模 '+d.M+'。檢查一下建築有沒有受損'); } return; }
  if(d.k==='tsunami'){ var sx=Math.sin(d.a), sz=Math.cos(d.a);
    if(inWarn){ disBanner('\uD83C\uDF0A 海嘯警報：'+Math.ceil(d.warn-d.t)+' 秒後抵達！往高處避難'); return; }
    if(!d.mesh){ var g=new T.Group(), wall=new T.Mesh(new T.BoxGeometry(700,1,6),new T.MeshStandardMaterial({color:0x2f78b8,transparent:true,opacity:0.85,roughness:0.2})); wall.position.y=0.5; g.add(wall); var crest=new T.Mesh(new T.BoxGeometry(700,1.2,3),new T.MeshStandardMaterial({color:0xf4fbff,roughness:0.5})); crest.position.set(0,1,-1.5); g.add(crest); g.rotation.y=d.a; scene.add(g); d.mesh=g; d.wall=wall; d.crest=crest; }
    d.dist-=dt*28; var H=10; d.mesh.position.set(d.org.x+sx*d.dist,BASE_WY,d.org.z+sz*d.dist); d.wall.scale.y=H; d.wall.position.y=H/2-1; d.crest.position.y=H;
    var flood=Math.max(0,Math.min(1,(d.od-d.dist)/120)); if(d.dist<-200) d.phase=1; if(d.phase===1){ d.rec=(d.rec||0)+dt; flood=Math.max(0,1-d.rec/35); }
    setWaterY(BASE_WY+flood*VH*2.6); disBanner('\uD83C\uDF0A 海嘯！'+(d.dist>0?'距離 '+Math.round(d.dist/2)+' 公尺':'淹水中，水位 +'+(flood*2.6).toFixed(1)+' 格'));
    fires.forEach(function(fr,key){ if(fr.y<WATERY) extinguishAt(fr.x,fr.y,fr.z,2); });
    var push=function(px,pz,py){ var along=(px-d.org.x)*sx+(pz-d.org.z)*sz; return Math.abs(along-d.dist)<8&&py<BASE_WY+H; };
    if(S.walking&&!S.driving&&push(hero.pos.x,hero.pos.z,hero.pos.y)){ var hx2=hero.pos.x-sx*dt*18, hz2=hero.pos.z-sz*dt*18; if(!heroSolid(hx2,hero.pos.y,hz2)){ hero.pos.x=hx2; hero.pos.z=hz2; } hero.vy=Math.max(hero.vy,3); if(Math.random()<dt*2) hurtHero(1.5,undefined,undefined,true); }
    if(veh&&push(veh.pos.x,veh.pos.z,veh.pos.y)){ veh.pos.x-=sx*dt*14; veh.pos.z-=sz*dt*14; veh.speed*=0.9; if(Math.random()<dt) crash(6,new V3(-sx,0,-sz)); }
    vills.forEach(function(v){ if(!v.dead&&push(v.x,v.z,v.y)){ v.x-=sx*dt*16; v.z-=sz*dt*16; if(Math.random()<dt*0.8) npcHit(v,6,'torso',new V3(-sx,0.3,-sz),new V3(v.x,v.y+2,v.z),'nature'); } });
    d.pc=(d.pc||0)-dt; if(d.pc<=0){ d.pc=0.3; var cnt=0; pieces.forEach(function(p){ if(cnt>=3) return; var df=DEF[p.t]; if(df&&!df.seat&&df.w*df.d*df.h<=48&&push(p.x,p.z,p.y*PH)&&p.y*PH<WATERY){ var o=detachPiece(p); if(o){ pieceBody(o,p,new V3(-sx*10,4,-sz*10)); cnt++; } } }); if(cnt) changed(); }
    if(d.phase===1&&flood<=0) endDisaster('\uD83C\uDF0A 海嘯退去了。災後記得清理道路、修復建築'); return; }
  if(d.k==='tornado'){ if(inWarn){ disBanner('\uD83C\uDF2A\uFE0F 龍捲風警報：'+Math.ceil(d.warn-d.t)+' 秒後接近'); return; }
    if(!d.mesh){ var g2=new T.Group(); for(var i=0;i<7;i++){ var r0=0.8+i*1.3, r1=r0+1.3, c=new T.Mesh(new T.CylinderGeometry(r1,r0,6,16,1,true),new T.MeshStandardMaterial({color:0x8a8d92,transparent:true,opacity:0.45,side:T.DoubleSide,depthWrite:false})); c.position.y=3+i*6; g2.add(c); } scene.add(g2); d.mesh=g2; }
    var tt2=d.t-d.warn; d.hd+=(Math.random()-.5)*dt*0.8; var toP=Math.atan2(f.x-d.pos.x,f.z-d.pos.z); d.hd+=((toP-d.hd+Math.PI*3)%(Math.PI*2)-Math.PI)*dt*0.15; d.pos.x+=Math.sin(d.hd)*dt*7; d.pos.z+=Math.cos(d.hd)*dt*7; var gy2=groundAt(d.pos.x,d.pos.z,120); d.mesh.position.set(d.pos.x,gy2,d.pos.z); d.mesh.rotation.y+=dt*4; d.mesh.children.forEach(function(c,i){ c.rotation.y+=dt*(2+i*0.4); });
    var R=10; disBanner('\uD83C\uDF2A\uFE0F 龍捲風！距離 '+Math.round(Math.hypot(f.x-d.pos.x,f.z-d.pos.z)/2)+' 公尺　剩 '+Math.ceil(d.dur-tt2)+' 秒');
    if(Math.random()<dt*14) puff(d.pos.x+(Math.random()-.5)*8,gy2+Math.random()*20,d.pos.z+(Math.random()-.5)*8,0x7a6a5a,0.6,6);
    var near=function(x,z){ return Math.hypot(x-d.pos.x,z-d.pos.z)<R; };
    if(S.walking&&!S.driving&&near(hero.pos.x,hero.pos.z)){ hero.vy=Math.max(hero.vy,12); var aa=Math.atan2(hero.pos.x-d.pos.x,hero.pos.z-d.pos.z)+0.6; hero.pos.x+=Math.sin(aa)*dt*10; hero.pos.z+=Math.cos(aa)*dt*10; if(Math.random()<dt*1.5) hurtHero(1.5,undefined,undefined,true); }
    if(veh&&near(veh.pos.x,veh.pos.z)&&veh.cls==='land'){ veh.vy=Math.max(veh.vy,10); veh.pos.y+=dt*6; var ab=Math.atan2(veh.pos.x-d.pos.x,veh.pos.z-d.pos.z)+0.6; veh.pos.x+=Math.sin(ab)*dt*9; veh.pos.z+=Math.cos(ab)*dt*9; }
    vills.forEach(function(v){ if(!v.dead&&near(v.x,v.z)&&Math.random()<dt*2){ var ac2=Math.atan2(v.x-d.pos.x,v.z-d.pos.z); npcHit(v,8,'torso',new V3(Math.sin(ac2),1,Math.cos(ac2)),new V3(v.x,v.y+2,v.z),'nature'); v.x+=Math.sin(ac2)*4; v.z+=Math.cos(ac2)*4; } });
    d.pc=(d.pc||0)-dt; if(d.pc<=0){ d.pc=0.3; var cnt2=0; pieces.forEach(function(p){ if(cnt2>=3) return; var df=DEF[p.t]; if(df&&!df.seat&&near(p.x,p.z)&&df.w*df.d*df.h<=60){ var o2=detachPiece(p); if(o2){ var ad=Math.atan2(p.x-d.pos.x,p.z-d.pos.z)+1.2; pieceBody(o2,p,new V3(Math.sin(ad)*12,16,Math.cos(ad)*12)); cnt2++; } } }); if(cnt2) changed();
      var vx=Math.floor(d.pos.x/VS), vz=Math.floor(d.pos.z/VS); for(var q=0;q<6;q++){ var x2=vx+Math.floor((Math.random()-.5)*8), z2=vz+Math.floor((Math.random()-.5)*8), y2=surfaceY(x2,z2), t2=getVoxel(x2,y2,z2); if(t2===6||t2===7||t2===13||t2===20||t2===44||t2===45||t2===46){ setVoxel(x2,y2,z2,0); puff(x2*VS+1,y2*VH+1,z2*VS+1,t2===6?0x3f9b3a:0xbbbbbb,0.4,8); } } flushUrgent(); }
    if(tt2>=d.dur) endDisaster('\uD83C\uDF2A\uFE0F 龍捲風消散了'); return; } }
function openDisaster(){ closeMenu(); var box=$('.bkg-misbody'); box.innerHTML=''; var hd=$('.bkg-missions .bkg-invhead b'); if(hd) hd.textContent='\uD83C\uDF0B 天災';
  function card(h,fn,cls){ var b=document.createElement('button'); b.className='bkg-miscard'+(cls?' '+cls:''); b.innerHTML=h; b.addEventListener('click',function(){ $('.bkg-missions').classList.remove('open'); fn(); }); box.appendChild(b); }
  card('<b>'+(DIS.on?'✅ 隨機天災：開':'⛔ 隨機天災：關')+'</b><span>'+(DIS.on?'約每 25～45 分鐘可能發生一次，'+Math.max(1,Math.round(DIS.next/60))+' 分鐘內不會發生':'不會自動發生天災')+'</span>',function(){ DIS.on=!DIS.on; try{ localStorage.setItem(LS+'disaster',DIS.on?'1':'0'); }catch(e){ bkgErr(e,'w_nature'); } toast(DIS.on?'隨機天災：開':'隨機天災：關'); });
  if(DIS.cur) card('<b>⏹\uFE0F 立刻結束目前的天災</b>',function(){ endDisaster('天災已結束'); });
  card('<b>\uD83D\uDCF3 現在觸發地震</b><span>規模 5.4～7.3，建築上的方塊和積木可能掉落</span>',function(){ startDisaster('quake'); },'hot');
  card('<b>\uD83C\uDF0A 現在觸發海嘯</b><span>需要附近有大海；海水會淹上陸地 2～3 格</span>',function(){ startDisaster('tsunami'); },'hot');
  card('<b>\uD83C\uDF2A\uFE0F 現在觸發龍捲風</b><span>會捲走積木、樹葉、玻璃和人</span>',function(){ startDisaster('tornado'); },'hot');
  $('.bkg-missions').classList.add('open'); }
function natureUpdate(dt){ if(!started) return; currentUpdate(dt); fishUpdate(dt); seasonUpdate(dt); floraUpdate(); snowUpdate(dt); disasterUpdate(dt); if(oreMark){ oreMark.userData.t-=dt; oreMark.material.opacity=0.5+0.5*Math.sin(clock*6); if(oreMark.userData.t<=0){ scene.remove(oreMark); oreMark=null; } } }

/* ================= v28 真實水體：只有真正的海洋、湖泊、沼澤才有水，挖洞不會再冒出水平面；挖開渠道水會流進去；水面波浪與岸邊白浪 ================= */
var SNAPX=[], SNAPL=[];
var WMASK=new Map(), WFLOOD=new Set(), WSURF=Math.floor((WATERY-0.01)/VH);
function natWaterCol(vx,vz){ var ci=colInfo(vx,vz); return ci.biome!=='city'&&ci.h<=SEA-2; }
function wMask(cx,cz){ var k=ckey(cx,cz), m=WMASK.get(k); if(!m){ m=new Uint8Array(CH*CH); for(var lx=0;lx<CH;lx++) for(var lz=0;lz<CH;lz++) m[lx*CH+lz]=natWaterCol(cx*CH+lx,cz*CH+lz)?1:0; WMASK.set(k,m);
    if(WMASK.size>900){ var it=WMASK.keys(); for(var i=0;i<200;i++) WMASK.delete(it.next().value); } } return m; }
function waterCol(vx,vz){ var cx=Math.floor(vx/CH), cz=Math.floor(vz/CH); if(wMask(cx,cz)[(vx-cx*CH)*CH+(vz-cz*CH)]) return true; return WFLOOD.size>0&&WFLOOD.has(vx+','+vz); }
function tsunamiOn(){ return typeof BASE_WY!=='undefined'&&WATERY>BASE_WY+0.3; }
function waterAt(x,z){ if(tsunamiOn()) return true; return waterCol(Math.floor(x/VS),Math.floor(z/VS)); }
/* 水面材質：頂點顏色（深淺、白浪）＋波浪頂點動畫 */
var wRip=(function(){ var c=document.createElement('canvas'); c.width=c.height=128; var x=c.getContext('2d'); x.fillStyle='#e8f4ff'; x.fillRect(0,0,128,128);
  for(var i=0;i<70;i++){ x.strokeStyle='rgba(255,255,255,'+(0.25+Math.random()*0.5)+')'; x.lineWidth=1+Math.random()*1.5; var px=Math.random()*128, py=Math.random()*128, w=8+Math.random()*22; x.beginPath(); x.moveTo(px,py); x.quadraticCurveTo(px+w/2,py-3,px+w,py); x.stroke(); }
  for(var j=0;j<50;j++){ x.fillStyle='rgba(120,170,220,0.18)'; x.fillRect(Math.random()*128,Math.random()*128,6+Math.random()*10,2); }
  var t=new T.CanvasTexture(c); t.wrapS=t.wrapT=T.RepeatWrapping; return t; })();
var WUNI={uTime:{value:0}};
var WMAT=new T.MeshStandardMaterial({vertexColors:true,map:wRip,transparent:true,opacity:0.8,roughness:0.08,metalness:0.25,depthWrite:false,side:T.DoubleSide});
WMAT.onBeforeCompile=function(sh){ sh.uniforms.uTime=WUNI.uTime; sh.vertexShader='uniform float uTime;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vec4 wpW=modelMatrix*vec4(transformed,1.0); transformed.y+=sin(wpW.x*0.33+uTime*1.7)*0.08+cos(wpW.z*0.27+uTime*1.3)*0.08+sin((wpW.x+wpW.z)*0.9+uTime*3.1)*0.025;'); };
var W_DEEP=[0.09,0.3,0.66], W_SHAL=[0.22,0.7,0.76], W_SWMP=[0.3,0.42,0.22];
function waterMesh(ch){ if(ch.wmesh){ scene.remove(ch.wmesh); ch.wmesh.geometry.dispose(); ch.wmesh=null; } if(!ch.data) return;
  var m=wMask(ch.cx,ch.cz), OX=ch.cx*CH, OZ=ch.cz*CH, P=[], C=[], U=[], I=[], n=0;
  for(var lx=0;lx<CH;lx++) for(var lz=0;lz<CH;lz++){ var vx=OX+lx, vz=OZ+lz; if(!(m[lx*CH+lz]||(WFLOOD.size&&WFLOOD.has(vx+','+vz)))) continue;
    var base=(lx*CH+lz)*WH; if(ch.data[base+WSURF]) continue;
    var g=0; for(var y=WSURF-1;y>=0;y--) if(ch.data[base+y]){ g=y+1; break; }
    var dep=WATERY-g*VH, k=Math.max(0,Math.min(1,(dep-1)/9)), shore=0;
    if(!waterCol(vx+1,vz)||getVoxel(vx+1,WSURF,vz)) shore++; if(!waterCol(vx-1,vz)||getVoxel(vx-1,WSURF,vz)) shore++; if(!waterCol(vx,vz+1)||getVoxel(vx,WSURF,vz+1)) shore++; if(!waterCol(vx,vz-1)||getVoxel(vx,WSURF,vz-1)) shore++;
    var sw=ch.data[base+g-1]===59||ch.data[base+g-1]===61, cr=W_SHAL[0]+(W_DEEP[0]-W_SHAL[0])*k, cg=W_SHAL[1]+(W_DEEP[1]-W_SHAL[1])*k, cb=W_SHAL[2]+(W_DEEP[2]-W_SHAL[2])*k;
    if(sw){ cr=W_SWMP[0]; cg=W_SWMP[1]; cb=W_SWMP[2]; } var f=Math.min(0.55,shore*0.22); cr+=(1-cr)*f; cg+=(1-cg)*f; cb+=(1-cb)*f;
    var x0=lx*VS, z0=lz*VS; P.push(x0,0,z0, x0+VS,0,z0, x0+VS,0,z0+VS, x0,0,z0+VS); for(var q=0;q<4;q++) C.push(cr,cg,cb);
    var u0=(vx*VS)/10, v0=(vz*VS)/10, du=VS/10; U.push(u0,v0, u0+du,v0, u0+du,v0+du, u0,v0+du); I.push(n,n+2,n+1,n,n+3,n+2); n+=4; }
  if(!n) return; var gm=new T.BufferGeometry(); gm.setAttribute('position',new T.Float32BufferAttribute(P,3)); gm.setAttribute('color',new T.Float32BufferAttribute(C,3)); gm.setAttribute('uv',new T.Float32BufferAttribute(U,2));
  var nn=new Float32Array(P.length); for(var i=1;i<nn.length;i+=3) nn[i]=1; gm.setAttribute('normal',new T.BufferAttribute(nn,3)); gm.setIndex(I); gm.computeBoundingSphere();
  var me=new T.Mesh(gm,WMAT); me.position.set(OX*VS,WATERY,OZ*VS); me.renderOrder=1; me.userData.water=1; scene.add(me); ch.wmesh=me; }
var _mcW=meshChunk; meshChunk=function(ch){ _mcW(ch); waterMesh(ch); };
var _ucW=unloadChunk; unloadChunk=function(ch){ if(ch.wmesh){ scene.remove(ch.wmesh); ch.wmesh.geometry.dispose(); ch.wmesh=null; } _ucW(ch); };
var _rwW=resetWorld; resetWorld=function(){ _rwW(); WMASK.clear(); WFLOOD.clear(); };
/* 挖開渠道時，水沿著水面高度流進去（最多 1500 格） */
function floodCheck(vx,vz){ if(waterCol(vx,vz)||getVoxel(vx,WSURF,vz)) return; var src=false;
  [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){ if(waterCol(vx+d[0],vz+d[1])&&!getVoxel(vx+d[0],WSURF,vz+d[1])) src=true; }); if(!src) return;
  var q=[[vx,vz]], seen=new Set([vx+','+vz]), add=0, dirty=new Set();
  while(q.length&&add<1500){ var c=q.shift(); if(waterCol(c[0],c[1])) continue; WFLOOD.add(c[0]+','+c[1]); add++; dirty.add(ckey(Math.floor(c[0]/CH),Math.floor(c[1]/CH)));
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){ var nx=c[0]+d[0], nz=c[1]+d[1], k=nx+','+nz; if(seen.has(k)) return; seen.add(k); if(!chunks.has(ckey(Math.floor(nx/CH),Math.floor(nz/CH)))) return; if(!waterCol(nx,nz)&&!getVoxel(nx,WSURF,nz)) q.push([nx,nz]); }); }
  dirty.forEach(function(k){ var ch=chunks.get(k); if(ch) waterMesh(ch); [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){ var cc=k.split(','), n2=chunks.get(ckey(+cc[0]+d[0],+cc[1]+d[1])); if(n2&&!dirty.has(n2.k)) waterMesh(n2); }); });
  if(add){ toast(add>=1500?'\uD83C\uDF0A 大量的水灌進來了！':'\uD83C\uDF0A 水流進挖開的地方了'); snd('bump'); var hp=PP(); for(var i=0;i<6;i++) puff(vx*VS+1,WATERY+0.2,vz*VS+1,0xdff4ff,0.5,2); } }
var _svW=setVoxel; setVoxel=function(vx,vy,vz,t){ var old=t?0:getVoxel(vx,vy,vz); _svW(vx,vy,vz,t); if(!t&&old&&vy<=WSURF&&vy>=WSURF-4) floodCheck(vx,vz); };
function waterFrame(dt){ WUNI.uTime.value=clock; wRip.offset.x=(clock*0.012)%1; wRip.offset.y=(clock*0.007)%1; var ts=tsunamiOn(); water.visible=ts;
  if(Math.abs((waterFrame.ly||0)-WATERY)>0.001){ waterFrame.ly=WATERY; chunks.forEach(function(c){ if(c.wmesh) c.wmesh.position.y=WATERY; }); } }
setWater=function(){ water.visible=tsunamiOn(); };
SNAPX.push(function(o){ if(WFLOOD.size) o.wf=Array.from(WFLOOD).slice(0,20000); });
SNAPL.push(function(d){ WFLOOD=new Set(d.wf||[]); chunks.forEach(function(c){ if(c.mesh||c.cut) waterMesh(c); }); });

/* ================= 結構物理：樹木倒下、沙礫下墜、建築跨距與承重、倒塌後落地毀損 ================= */
var STR={on:true,q:[],qs:new Set(),mute:0,falls:[],trees:[],decay:[]}; try{ var _so=localStorage.getItem(LS+'struct'); if(_so!==null) STR.on=_so==='1'; }catch(e){ bkgErr(e,'w_struct'); }
/* 建材（城市大樓、玩家蓋的方塊）；其他天然地形當作地基 */
var BUILD={7:1,13:1,16:1,17:1,18:1,19:1,20:1,24:1,25:1,26:1,27:1,28:1,29:1,30:1,31:1,32:1,33:1,34:1,35:1,36:1,42:1,43:1,44:1,45:1,46:1,49:1};
var SPAN={7:5,13:2,16:6,17:6,20:2,26:9,27:7,28:3,35:6,36:5,42:3,43:8,44:3,45:4,46:3,49:1,3:4,2:1,1:1,4:0,8:0,5:5,21:4}, CAPV={7:40,13:10,16:80,17:80,20:12,26:200,27:120,35:80,36:70,43:140,44:40,45:50,46:40,3:70,2:20,1:20,5:50};
var GRAV={4:1,8:1};
function vIdx(x,y,z){ var cx=Math.floor(x/CH), cz=Math.floor(z/CH); return {k:ckey(cx,cz),i:vidx(x-cx*CH,y,z-cz*CH)}; }
function vEdited(x,y,z,t){ var r=vIdx(x,y,z), em=edits.get(r.k); return !!(em&&em.get(r.i)===t&&t); }
function isStruct(x,y,z,t){ if(t===undefined) t=getVoxel(x,y,z); if(!t||t===BEDROCK) return false; if(BUILD[t]) return true; return (t===5||t===21||t===22||t===9||t===10||t===11||t===15)&&vEdited(x,y,z,t); }
function isAnchor(x,y,z){ if(y<=0) return true; var t=getVoxel(x,y,z); return !!t&&t!==6&&!isStruct(x,y,z,t)&&!(GRAV[t]&&!getVoxel(x,y-1,z)); }
function isTree(x,y,z,t){ if(t===undefined) t=getVoxel(x,y,z); return (t===5||t===6)&&!vEdited(x,y,z,t); }
function structQueue(x,y,z){ if(!STR.on||STR.mute) return; var k=x+','+y+','+z; if(STR.qs.has(k)) return; STR.qs.add(k); STR.q.push([x,y,z]); }
var _sv1=setVoxel; setVoxel=function(vx,vy,vz,t){ var r=_sv1.apply(this,arguments); if(STR.on&&!STR.mute&&started) structQueue(vx,vy,vz); return r; };
/* ---- 每格處理少量檢查，避免卡頓 ---- */
function structUpdate(dt){ if(!STR.on) return; var budget=40, seen=new Set(), t0=performance.now();
  while(budget>0&&STR.q.length&&(budget>37||performance.now()-t0<5)){ var s=STR.q.shift(); STR.qs.delete(s[0]+','+s[1]+','+s[2]); budget--;
    var N=[[0,0,0],[0,1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,-1,0]];
    for(var i=0;i<N.length;i++){ var x=s[0]+N[i][0], y=s[1]+N[i][1], z=s[2]+N[i][2]; if(y<1||y>=WH) continue; var k=x+','+y+','+z; if(seen.has(k)) continue; var t=getVoxel(x,y,z); if(!t) continue;
      if(GRAV[t]&&!getVoxel(x,y-1,z)){ gravFall(x,y,z,t); continue; }
      if(isTree(x,y,z,t)){ treeCheck(x,y,z,seen); continue; }
      if(isStruct(x,y,z,t)) buildCheck(x,y,z,seen); } }
  fallUpdate(dt); treeFallUpdate(dt); decayUpdate(dt); }
/* ---- 沙子、碎石：下面空了就往下掉 ---- */
function gravFall(x,y,z,t){ var col=[]; for(var yy=y;yy<WH;yy++){ var tt=getVoxel(x,yy,z); if(!GRAV[tt]) break; col.push([x,yy,z,tt]); } spawnFall(col,0.15); }
/* ---- 建築結構：BFS 找出相連的建材，計算支撐（跨距）與承重 ---- */
function buildCheck(x0,y0,z0,seen){ var comp=[], idx=new Map(), q=[[x0,y0,z0]], LIM=3500; idx.set(x0+','+y0+','+z0,0); comp.push([x0,y0,z0,getVoxel(x0,y0,z0)]);
  var D6=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  for(var h=0;h<comp.length;h++){ var c=comp[h]; for(var d=0;d<6;d++){ var nx=c[0]+D6[d][0], ny=c[1]+D6[d][1], nz=c[2]+D6[d][2]; if(ny<1||ny>=WH) continue; var k=nx+','+ny+','+nz; if(idx.has(k)) continue; var t=getVoxel(nx,ny,nz); if(!t||!isStruct(nx,ny,nz,t)) continue; idx.set(k,comp.length); comp.push([nx,ny,nz,t]); if(comp.length>LIM){ comp.forEach(function(q2){ seen.add(q2[0]+','+q2[1]+','+q2[2]); }); return; } } }
  comp.forEach(function(q2){ seen.add(q2[0]+','+q2[1]+','+q2[2]); });
  /* 地基：直接壓在天然地形上的建材（旁邊嵌進山壁也算半個） */
  var st=new Float32Array(comp.length).fill(-1), bases=[], cap=0, front=[];
  comp.forEach(function(c,i){ var below=isAnchor(c[0],c[1]-1,c[2]), side=!below&&(isAnchor(c[0]+1,c[1],c[2])||isAnchor(c[0]-1,c[1],c[2])||isAnchor(c[0],c[1],c[2]+1)||isAnchor(c[0],c[1],c[2]-1));
    if(below||side){ var sp=(SPAN[c[3]]===undefined?3:SPAN[c[3]])+1; st[i]=sp; front.push(i); bases.push(i); cap+=(CAPV[c[3]]||40)*(below?1:0.5); } });
  if(!bases.length){ spawnFallSplit(comp); return; }
  /* 承重：整棟的重量超過地基承受力，地基會被壓碎 */
  if(comp.length>cap+20){ bases.sort(function(a,b){ return (CAPV[comp[a][3]]||40)-(CAPV[comp[b][3]]||40); }); var need=comp.length-cap, n=0;
    for(var b=0;b<bases.length&&n<6&&need>0;b++){ var c2=comp[bases[b]]; need-=(CAPV[c2[3]]||40); crushVoxel(c2[0],c2[1],c2[2],c2[3]); n++; }
    toast('\uD83D\uDCA5 承重不足，'+(n>1?'地基':'支撐')+'被壓垮了！'); return; }
  /* 跨距：從地基往上不減，往旁邊每格減 1（依材質） */
  var qi=0; while(qi<front.length){ var i2=front[qi++], c3=comp[i2], s3=st[i2]; for(var d2=0;d2<6;d2++){ var k2=(c3[0]+D6[d2][0])+','+(c3[1]+D6[d2][1])+','+(c3[2]+D6[d2][2]), j=idx.get(k2); if(j===undefined) continue; var tj=comp[j][3], mx=(SPAN[tj]===undefined?3:SPAN[tj])+1, ns=D6[d2][1]===1?s3:Math.min(s3-1,mx); if(ns>st[j]){ st[j]=ns; front.push(j); } } }
  var fall=[]; comp.forEach(function(c,i){ if(st[i]<=0) fall.push(c); }); if(fall.length) spawnFallSplit(fall); }
function crushVoxel(x,y,z,t){ STR.mute++; setVoxel(x,y,z,0); STR.mute--; flushUrgent(); debrisVox(x,y,z,t,4); snd('break'); structQueue(x,y,z); if(S.mode==='survival'&&Math.random()<0.3&&BLK[t]) dropItem('b'+t,1,x*VS+1,y*VH+1,z*VS+1); }
function debrisVox(x,y,z,t,n){ var col=(BLK[t]||{}).sc||0x999999; for(var i=0;i<n;i++){ var m=new T.Mesh(new T.BoxGeometry(0.6,0.6,0.6),SM({color:col})); m.position.set(x*VS+1+(Math.random()-.5)*1.5,y*VH+1.2+(Math.random()-.5),z*VS+1+(Math.random()-.5)*1.5); scene.add(m); toDebris(m,new V3((Math.random()-.5)*6,2+Math.random()*4,(Math.random()-.5)*6)); } puff(x*VS+1,y*VH+1.2,z*VS+1,0xaaaaaa,0.7,1.5); }
/* 把要掉落的方塊依相連分組，每組變成一個掉落體 */
function spawnFallSplit(list){ var m=new Map(); list.forEach(function(c){ m.set(c[0]+','+c[1]+','+c[2],c); }); var D6=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]], groups=0;
  m.forEach(function(c,k){ if(c.done) return; var g=[c], qq=[c]; c.done=1; while(qq.length){ var a=qq.pop(); for(var d=0;d<6;d++){ var b=m.get((a[0]+D6[d][0])+','+(a[1]+D6[d][1])+','+(a[2]+D6[d][2])); if(b&&!b.done){ b.done=1; g.push(b); qq.push(b); } } } spawnFall(g,0); groups++; });
  if(groups) { snd('crash'); if(list.length>30) toast('\uD83C\uDFDA\uFE0F 結構失去支撐，倒塌了！（'+list.length+' 格）'); } }
/* ---- 掉落體：合併成一個網格往下掉，落地時依衝擊力損毀一部分 ---- */
var fallMat=null;
function voxGeo(cells,ox,oy,oz){ var set=new Set(cells.map(function(c){ return c[0]+','+c[1]+','+c[2]; })), P=[], N=[], U=[], I=[], F=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  cells.forEach(function(c){ var BL=BLK[c[3]]||BLK[3], tl=BL.t||[3,3,3]; F.forEach(function(f){ if(set.has((c[0]+f[0])+','+(c[1]+f[1])+','+(c[2]+f[2]))) return; var uv=ATL.uv(f[1]>0?tl[0]:f[1]<0?tl[2]:tl[1]), x0=c[0]*VS-ox, y0=c[1]*VH-oy, z0=c[2]*VS-oz, X1=x0+VS, Y1=y0+VH, Z1=z0+VS, q;
      if(f[0]===1) q=[[X1,y0,Z1],[X1,y0,z0],[X1,Y1,z0],[X1,Y1,Z1]]; else if(f[0]===-1) q=[[x0,y0,z0],[x0,y0,Z1],[x0,Y1,Z1],[x0,Y1,z0]]; else if(f[1]===1) q=[[x0,Y1,Z1],[X1,Y1,Z1],[X1,Y1,z0],[x0,Y1,z0]]; else if(f[1]===-1) q=[[x0,y0,z0],[X1,y0,z0],[X1,y0,Z1],[x0,y0,Z1]]; else if(f[2]===1) q=[[x0,y0,Z1],[X1,y0,Z1],[X1,Y1,Z1],[x0,Y1,Z1]]; else q=[[X1,y0,z0],[x0,y0,z0],[x0,Y1,z0],[X1,Y1,z0]];
      var b0=P.length/3; q.forEach(function(v){ P.push(v[0],v[1],v[2]); N.push(f[0],f[1],f[2]); }); U.push(uv[0],uv[1],uv[2],uv[1],uv[2],uv[3],uv[0],uv[3]); I.push(b0,b0+1,b0+2,b0,b0+2,b0+3); }); });
  var g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(P,3)); g.setAttribute('normal',new T.Float32BufferAttribute(N,3)); g.setAttribute('uv',new T.Float32BufferAttribute(U,2)); g.setIndex(I); g.computeBoundingSphere(); return g; }
function spawnFall(cells,delay){ if(!cells.length) return; if(!fallMat) fallMat=new T.MeshStandardMaterial({map:ATL.tex,roughness:0.8});
  if(cells.length>2500) cells=cells.slice(0,2500); var ox=0,oz=0, set=new Set(); cells.forEach(function(c){ ox+=c[0]; oz+=c[2]; set.add(c[0]+','+c[1]+','+c[2]); }); ox=ox/cells.length*VS; oz=oz/cells.length*VS;
  STR.mute++; cells.forEach(function(c){ setVoxel(c[0],c[1],c[2],0); }); STR.mute--; flushUrgent();
  var mesh=new T.Mesh(voxGeo(cells,ox,0,oz),fallMat); mesh.castShadow=true; mesh.position.set(ox,0,oz); scene.add(mesh);
  var bottoms=cells.filter(function(c){ return !set.has(c[0]+','+(c[1]-1)+','+c[2]); });
  STR.falls.push({cells:cells,set:set,bottoms:bottoms,mesh:mesh,f:0,lv:0,vy:0,delay:delay||0,tilt:(Math.random()-.5)*0.02,ox:ox,oz:oz}); cells.forEach(function(c){ structQueue(c[0],c[1],c[2]); }); }
function fallBlocked(b,L){ for(var i=0;i<b.bottoms.length;i++){ var c=b.bottoms[i], y=c[1]-L-1; if(y<1) return true; var t=getVoxel(c[0],y,c[2]); if(t&&t!==6) return true; } return false; }
function fallUpdate(dt){ for(var i=STR.falls.length-1;i>=0;i--){ var b=STR.falls[i]; if(b.delay>0){ b.delay-=dt; continue; }
    b.vy=Math.min(b.vy+30*dt,45); b.f+=b.vy*dt; var nl=Math.floor(b.f/VH), landed=false;
    while(b.lv<nl){ if(fallBlocked(b,b.lv)){ b.f=b.lv*VH; landed=true; break; } b.lv++; /* 壓到下面的積木、人、車 */ fallCrush(b,b.lv); }
    if(!landed&&fallBlocked(b,b.lv)&&b.f>=b.lv*VH){ b.f=b.lv*VH; landed=true; }
    b.mesh.position.y=-b.f; b.mesh.rotation.z+=b.tilt*dt*b.vy;
    if(landed){ fallLand(b); STR.falls.splice(i,1); } else if(b.f>WH*VH){ scene.remove(b.mesh); b.mesh.geometry.dispose(); STR.falls.splice(i,1); } } }
function fallCrush(b,L){ var hit=new Set(); b.bottoms.forEach(function(c){ var y=c[1]-L, wy=y*VH; for(var py=Math.floor(wy/PH);py<Math.floor((wy+VH)/PH);py++) for(var dx=0;dx<VS;dx++) for(var dz=0;dz<VS;dz++){ var o=occ.get(key(c[0]*VS+dx,py,c[2]*VS+dz)); if(o!==undefined) hit.add(o); } });
  hit.forEach(function(id){ var p=pieces.get(id); if(!p) return; var o=detachPiece(p); if(o) pieceBody(o,p,new V3((Math.random()-.5)*6,-4,(Math.random()-.5)*6)); });
  var top=-1e9, minx=1e9,maxx=-1e9,minz=1e9,maxz=-1e9; b.bottoms.forEach(function(c){ minx=Math.min(minx,c[0]*VS); maxx=Math.max(maxx,c[0]*VS+VS); minz=Math.min(minz,c[2]*VS); maxz=Math.max(maxz,c[2]*VS+VS); top=Math.max(top,(c[1]-L)*VH); });
  function under(x,y,z){ return x>=minx&&x<=maxx&&z>=minz&&z<=maxz&&y<=top+VH&&y>=top-VH*1.5; }
  if(S.walking&&!S.driving&&under(hero.pos.x,hero.pos.y,hero.pos.z)) hurtHero(4+b.vy*0.3,undefined,undefined,true);
  if(veh&&under(veh.pos.x,veh.pos.y,veh.pos.z)) crash(8+b.vy*0.4,new V3(0,-1,0));
  vills.forEach(function(v){ if(!v.dead&&under(v.x,v.y,v.z)) npcHit(v,20+b.vy,'head',new V3(0,-1,0),new V3(v.x,v.y+3,v.z),'nature'); }); }
var FRAG={13:1.8,44:1.6,45:1.6,46:1.6,6:2,49:1.5,20:0.6,7:0.9,43:0.7,26:0.4,4:0,8:0};
function fallLand(b){ var L=b.lv, v=b.vy, frac=Math.max(0,Math.min(0.7,(v-11)/30)), kept=0, broke=0;
  scene.remove(b.mesh); b.mesh.geometry.dispose(); STR.mute++;
  b.cells.forEach(function(c){ var y=c[1]-L; if(y<1||y>=WH) return; var fr=FRAG[c[3]]; fr=fr===undefined?1:fr; if(Math.random()<frac*fr||getVoxel(c[0],y,c[2])){ broke++; if(broke<24) debrisVox(c[0],y,c[2],c[3],1); if(S.mode==='survival'&&Math.random()<0.15) dropItem('b'+c[3],1,c[0]*VS+1,y*VH+1,c[2]*VS+1); return; } setVoxel(c[0],y,c[2],c[3]); kept++; });
  STR.mute--; flushUrgent(); if(v>6){ snd(v>14?'explode':'crash'); buzz(Math.min(200,v*6)); for(var k=0;k<Math.min(14,2+b.cells.length/20);k++){ var c2=b.cells[Math.floor(Math.random()*b.cells.length)]; puff(c2[0]*VS+1,(c2[1]-L)*VH,c2[2]*VS+1,0xb8aa98,0.9,1.5); } if(b.cells.length>20&&typeof cam!=='undefined') { var p=PP(); if(Math.hypot(p.x-b.ox,p.z-b.oz)<60&&S.walking) hurtFlash=Math.max(hurtFlash||0,0.01); } }
  b.cells.forEach(function(c){ if(getVoxel(c[0],c[1]-L,c[2])) structQueue(c[0],c[1]-L,c[2]); }); collapseNear(b.ox,(b.cells[0][1]-L)*VH,b.oz,8); changed(); }
/* ---- 樹木：砍斷樹幹底部，整棵樹會朝一邊倒下，落地後變成橫躺的原木 ---- */
function treeCheck(x,y,z,seen){ var t=getVoxel(x,y,z), start=null;
  if(t===5) start=[x,y,z]; else { /* 從樹葉找附近的樹幹 */ var q=[[x,y,z,0]], vis=new Set([x+','+y+','+z]); while(q.length&&!start){ var a=q.shift(); if(a[3]>4) continue; for(var dx=-1;dx<=1;dx++) for(var dy=-1;dy<=1;dy++) for(var dz=-1;dz<=1;dz++){ if(Math.abs(dx)+Math.abs(dy)+Math.abs(dz)!==1) continue; var nx=a[0]+dx, ny=a[1]+dy, nz=a[2]+dz, kk=nx+','+ny+','+nz; if(vis.has(kk)) continue; vis.add(kk); var tt=getVoxel(nx,ny,nz); if(tt===5&&!vEdited(nx,ny,nz,5)){ start=[nx,ny,nz]; break; } if(tt===6) q.push([nx,ny,nz,a[3]+1]); } }
    if(!start){ /* 沒有樹幹的樹葉會慢慢枯落 */ vis.forEach(function(k){ var p=k.split(',').map(Number); if(getVoxel(p[0],p[1],p[2])===6&&!seen.has(k)){ seen.add(k); STR.decay.push({x:p[0],y:p[1],z:p[2],t:0.5+Math.random()*3}); } }); return; } }
  /* 找出相連的樹幹 */
  var logs=[start], ls=new Set([start.join(',')]), grounded=false;
  for(var i=0;i<logs.length&&logs.length<60;i++){ var c=logs[i]; if(isAnchor(c[0],c[1]-1,c[2])&&getVoxel(c[0],c[1]-1,c[2])!==5) grounded=true;
    for(var dx2=-1;dx2<=1;dx2++) for(var dy2=-1;dy2<=1;dy2++) for(var dz2=-1;dz2<=1;dz2++){ var n=[c[0]+dx2,c[1]+dy2,c[2]+dz2], k=n.join(','); if(ls.has(k)) continue; if(getVoxel(n[0],n[1],n[2])===5&&!vEdited(n[0],n[1],n[2],5)){ ls.add(k); logs.push(n); } } }
  logs.forEach(function(c){ seen.add(c.join(',')); }); if(grounded) return;
  /* 樹葉：離這些樹幹 3 格以內的 */
  var cells=logs.map(function(c){ return [c[0],c[1],c[2],5]; }), lv=new Set(ls), fq=logs.map(function(c){ return [c[0],c[1],c[2],0]; });
  while(fq.length){ var a2=fq.shift(); if(a2[3]>=3) continue; [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].forEach(function(d){ var nx=a2[0]+d[0], ny=a2[1]+d[1], nz=a2[2]+d[2], k=nx+','+ny+','+nz; if(lv.has(k)) return; if(getVoxel(nx,ny,nz)!==6) return; lv.add(k); cells.push([nx,ny,nz,6]); fq.push([nx,ny,nz,a2[3]+1]); }); }
  var base=logs.reduce(function(m,c){ return c[1]<m[1]?c:m; },logs[0]), p=PP(), dx3=base[0]*VS+1-p.x, dz3=base[2]*VS+1-p.z, dir;
  if(Math.hypot(dx3,dz3)<40){ dir=Math.abs(dx3)>Math.abs(dz3)?[Math.sign(dx3)||1,0]:[0,Math.sign(dz3)||1]; } else dir=[[1,0],[-1,0],[0,1],[0,-1]][Math.floor(Math.random()*4)];
  treeFall(cells,base,dir); }
function treeFall(cells,base,dir){ if(!fallMat) fallMat=new T.MeshStandardMaterial({map:ATL.tex,roughness:0.8}); var px=base[0]*VS+1+dir[0], py=base[1]*VH, pz=base[2]*VS+1+dir[1];
  STR.mute++; cells.forEach(function(c){ setVoxel(c[0],c[1],c[2],0); }); STR.mute--; flushUrgent();
  var piv=new T.Group(); piv.position.set(px,py,pz); var mesh=new T.Mesh(voxGeo(cells,px,py,pz),new T.MeshStandardMaterial({map:ATL.tex,roughness:0.8,side:T.DoubleSide,alphaTest:0.4})); mesh.castShadow=true; piv.add(mesh); scene.add(piv);
  STR.trees.push({cells:cells,base:base,dir:dir,piv:piv,ang:0,av:0.25}); snd('break'); toast('\uD83C\uDF32 樹倒了！'); cells.forEach(function(c){ structQueue(c[0],c[1],c[2]); }); }
function treeFallUpdate(dt){ for(var i=STR.trees.length-1;i>=0;i--){ var t=STR.trees[i]; t.av+=dt*2.6*Math.max(0.3,Math.sin(t.ang+0.15)); t.ang+=t.av*dt; var ax=t.dir[1], az=-t.dir[0];
    t.piv.quaternion.setFromAxisAngle(new V3(ax,0,az),t.ang); if(t.ang<Math.PI/2*0.97) continue;
    scene.remove(t.piv); t.piv.children[0].geometry.dispose(); STR.trees.splice(i,1); snd('crash'); buzz(80);
    STR.mute++; var b=t.base; t.cells.forEach(function(c){ var h=c[1]-b[1]; if(c[3]===5){ var gx=b[0]+t.dir[0]*(h+1), gz=b[2]+t.dir[1]*(h+1), gy=surfaceY(gx,gz)+1; if(gy<WH&&!getVoxel(gx,gy,gz)&&gy<=b[1]+2) setVoxel(gx,gy,gz,5); else debrisVox(gx,gy,gz,5,1); } else if(Math.random()<0.35){ var off=c[0]-b[0]+(c[2]-b[2]), lx=b[0]+t.dir[0]*(h+1)+(t.dir[0]?0:off), lz=b[2]+t.dir[1]*(h+1)+(t.dir[1]?0:off); puff(lx*VS+1,(b[1]+1)*VH,lz*VS+1,0x3f9b3a,0.6,1.5); if(S.mode==='survival'&&Math.random()<0.12) dropItem('apple',1,lx*VS+1,(b[1]+1.5)*VH,lz*VS+1); } });
    STR.mute--; flushUrgent(); changed(); } }
function decayUpdate(dt){ for(var i=STR.decay.length-1;i>=0;i--){ var d=STR.decay[i]; d.t-=dt; if(d.t>0) continue; STR.decay.splice(i,1); if(getVoxel(d.x,d.y,d.z)===6){ STR.mute++; setVoxel(d.x,d.y,d.z,0); STR.mute--; puff(d.x*VS+1,d.y*VH+1,d.z*VS+1,0x3f9b3a,0.4,0.6); if(S.mode==='survival'&&Math.random()<0.05) dropItem('apple',1,d.x*VS+1,d.y*VH+1,d.z*VS+1); } } if(STR.decay.length===0) return; flushUrgent(); }
/* ---- 積木（拼砌積木）也要算承重：一顆積木撐不起整棟 ---- */
function compGround(id,limit,seen){ var q=[id], comp=[id], grounded=false, sup=0, mass=0, supIds=new Set(); seen.add(id);
  while(q.length){ var pid=q.shift(), p=pieces.get(pid); if(!p) continue; var cs=cellsOf(p.t,p.x,p.y,p.z,p.r); if(!cs.length||DEF[p.t].crop){ grounded=true; sup+=99; } mass+=cs.length;
    for(var i=0;i<cs.length;i++){ var c=cs[i];
      if(vSolidP(c[0],c[1]-1,c[2])){ grounded=true; sup++; supIds.add(pid); } else if(!grounded&&(vSolidP(c[0]+1,c[1],c[2])||vSolidP(c[0]-1,c[1],c[2])||vSolidP(c[0],c[1],c[2]+1)||vSolidP(c[0],c[1],c[2]-1))){ grounded=true; sup+=0.5; supIds.add(pid); }
      for(var d=0;d<6;d++){ var o=occ.get(key(c[0]+DIRS[d][0],c[1]+DIRS[d][1],c[2]+DIRS[d][2])); if(o===undefined||seen.has(o)) continue; seen.add(o); q.push(o); comp.push(o); if(comp.length>limit) return {ids:comp,grounded:true,sup:1e9,mass:0}; } } }
  return {ids:comp,grounded:grounded,sup:sup,mass:mass,supIds:supIds}; }
var _cc0=collapseCheck; collapseCheck=function(x0,y0,z0,x1,y1,z1){ var n=_cc0.apply(this,arguments); if(!STR.on) return n;
  var seen=new Set(), crushed=0; pieces.forEach(function(p){ if(crushed>=4||seen.has(p.id)) return; if(!(p.x>=x0-8&&p.x<=x1+2&&p.z>=z0-8&&p.z<=z1+2&&p.y>=y0-4&&p.y<=y1)) return; var r=compGround(p.id,500,seen);
    if(r.grounded&&r.mass>120&&r.mass>r.sup*90){ r.supIds.forEach(function(id){ if(crushed>=4) return; var q=pieces.get(id); if(!q) return; var o=detachPiece(q); if(o){ pieceBody(o,q,new V3((Math.random()-.5)*5,1,(Math.random()-.5)*5)); crushed++; } }); } });
  if(crushed){ toast('\uD83D\uDCA5 積木承重不足，支撐被壓垮了！'); snd('crash'); physDirty=true; setTimeout(function(){ collapseCheck(x0,y0,z0,x1,y1,z1); },120); } return n+crushed; };
/* ---- 車子高速撞牆會撞破較弱的方塊 ---- */
var WEAKV={6:0,13:6,20:8,44:8,45:8,46:8,7:14,30:8,31:8,32:8,33:8,34:8,2:16,4:12,8:12,1:16,14:10,16:22,17:22,36:20,35:22,43:26,3:24};
var _ka0=knockAhead; knockAhead=function(v,A,imp){ var r=_ka0.apply(this,arguments); if(!STR.on) return r; var sg=v.speed>=0?1:-1, fx=Math.sin(A)*sg, fz=Math.cos(A)*sg, bb=v.bb, along=Math.abs(Math.sin(v.h0))>0.5?(bb.maxx-bb.minx):(bb.maxz-bb.minz), P=v.pos, broke=0, done={};
  for(var a=along/2;a<along/2+2.5;a+=0.8) for(var w=-1.5;w<=1.5;w+=1.5) for(var h=0.5;h<bb.H;h+=1.2){ var x=Math.floor((P.x+fx*a+Math.cos(A)*w)/VS), y=Math.floor((P.y+h)/VH), z=Math.floor((P.z+fz*a-Math.sin(A)*w)/VS), k=x+','+y+','+z; if(done[k]) continue; done[k]=1; var t=getVoxel(x,y,z), need=WEAKV[t]; if(!t||need===undefined||imp<need||broke>=5) continue; setVoxel(x,y,z,0); debrisVox(x,y,z,t,3); broke++; }
  if(broke){ flushUrgent(); snd('break'); changed(); } return r||broke>0; };

/* ================= v27 人物移動：游泳、浮力、上岸攀爬、潛水氧氣、跑步、三格跳躍、合理碰撞 ================= */
hero.HW=0.66; hero.HD=0.5; hero.o2=1; hero.tilt=0; hero.climb=null;
var heroMv=[0,0], O2MAX=20, JUMPV=Math.sqrt(2*32*(3*VH+0.3)), swimDnBtn=false, heroSwim=false, heroSub=false, o2T=0, bubT=0, hungryRunMsg=0;
function hasScuba(){ try{ return typeof countItem==='function'&&countItem('scuba')>0; }catch(e){ return false; } }
/* 找得到可以爬上去的平台高度（游泳時可爬約 1.6 格，平地可爬 1 格） */
function heroLedge(nx,nz,reach){ var P=hero.pos, b=Math.floor(P.y/PH+1e-6);
  for(var k=1;k<=Math.ceil(reach/PH)+1;k++){ var y=(b+k)*PH; if(y-P.y>reach+1e-3) break; if(!heroSolid(nx,y,nz)){ if(heroSolid(nx,y-PH*0.5,nz)||heroSolid(nx,y-0.05,nz)){ if(!heroSolid(P.x,y,P.z)) return y; return null; } } }
  return null; }
function heroMoveAxis(dx,dz,lad,inWater,swim,ml){ var P=hero.pos; if(!dx&&!dz) return; var nx=P.x+dx, nz=P.z+dz;
  if(!heroSolid(nx,P.y,nz)){ P.x=nx; P.z=nz; return; }
  var up=(Math.floor(P.y/PH+1e-6)+1)*PH; if(up-P.y<0.02) up+=PH;
  if((hero.ground||lad)&&up-P.y<=PH+0.01&&!heroSolid(nx,up,nz)){ P.y=up; P.x=nx; P.z=nz; return; }
  /* 攀爬：水裡爬上岸、平地翻上一格高的台子 */
  var reach=swim?VH*1.62:(inWater?VH*1.3:(heroQS()?VH*1.05:(hero.ground?VH+0.05:(hero.vy<2?VH*0.6:0))));
  if(reach>0&&ml>0.2&&!hero.climb){ var L=Math.hypot(dx,dz)||1, ux=dx/L, uz=dz/L, y=heroLedge(P.x+ux*0.35,P.z+uz*0.35,reach);
    if(y!==null){ var x1=P.x+ux*1.1, z1=P.z+uz*1.1; if(heroSolid(x1,y,z1)){ x1=P.x+ux*0.4; z1=P.z+uz*0.4; if(heroSolid(x1,y,z1)){ x1=P.x; z1=P.z; } }
      hero.climb={x0:P.x,y0:P.y,z0:P.z,x1:x1,y1:y,z1:z1,t:0,d:swim?0.6:(y-P.y>VH*0.6?0.32:0.2)}; hero.vy=0; if(swim||inWater) snd('bump'); return; } }
  /* 門口輔助：擦到門框時自動往旁邊滑進開口 */
  var mt=Math.hypot(heroMv[0],heroMv[1]); if(mt<0.5||Math.abs(dx?heroMv[0]:heroMv[1])<0.92*mt) return;
  var px=dz?1:0, pz=dx?1:0, offs=[0.15,-0.15,0.3,-0.3,0.42,-0.42];
  for(var i=0;i<offs.length;i++){ var o=offs[i]; if(!heroSolid(nx+px*o,P.y,nz+pz*o)&&!heroSolid(P.x+px*o,P.y,P.z+pz*o)){ var st=Math.sign(o)*Math.min(Math.abs(o),Math.hypot(dx,dz)*0.9+0.02); if(!heroSolid(P.x+px*st,P.y,P.z+pz*st)){ P.x+=px*st; P.z+=pz*st; } return; } }
}
function heroClimbStep(dt){ var c=hero.climb, P=hero.pos; c.t+=dt; var k=Math.min(1,c.t/c.d), ky=Math.min(1,k*1.5), kx=Math.max(0,(k-0.45)/0.55);
  P.y=c.y0+(c.y1-c.y0)*(1-Math.pow(1-ky,2)); var nx=c.x0+(c.x1-c.x0)*kx, nz=c.z0+(c.z1-c.z0)*kx; if(!heroSolid(nx,P.y,nz)){ P.x=nx; P.z=nz; }
  if(k>=1){ hero.climb=null; hero.vy=0; hero.ground=true; hero.fallTop=null; hero.fallV=0; } }
/* 流沙：人物會慢慢陷下去（不算實心），按跳躍掙扎、往邊緣爬 */
function heroSolid(px,py,pz){ var minx=px-hero.HW,maxx=px+hero.HW,minz=pz-hero.HD,maxz=pz+hero.HD,miny=py,maxy=py+hero.HH;
  var x0=Math.floor(minx),x1=Math.floor(maxx-1e-4),z0=Math.floor(minz),z1=Math.floor(maxz-1e-4),y0=Math.floor(miny/PH+1e-6),y1=Math.floor((maxy-1e-4)/PH);
  for(var x=x0;x<=x1;x++) for(var z=z0;z<=z1;z++) for(var y=y0;y<=y1;y++){ var t=voxAtPlate(x,y,z); if(t){ if(t===60||t===73) continue; return true; } if(occ.has(key(x,y,z))) return true; } return false; }
function heroQS(){ var P=hero.pos; return voxAtPlate(Math.floor(P.x),Math.floor((P.y+0.3)/PH),Math.floor(P.z))===60||voxAtPlate(Math.floor(P.x),Math.floor((P.y-0.05)/PH),Math.floor(P.z))===60; }
var qsT=0, qsMsg=0;
function qsFrame(dt){ if(!S.walking||S.driving) return; var P=hero.pos, head=voxAtPlate(Math.floor(P.x),Math.floor((P.y+3.7)/PH),Math.floor(P.z))===60;
  if(heroQS()&&clock-qsMsg>8){ qsMsg=clock; toast('⚠\uFE0F 踩進流沙了！一直按「跳」掙扎，往旁邊的硬地爬出去'); }
  if(head){ qsT-=dt; if(qsT<=0){ qsT=1; if(S.mode==='survival') hurtHero(2,undefined,undefined,true); else { P.y+=VH; toast('流沙把你埋住了，自動拉出來'); } } } else qsT=0.5; }
/* 落地傷害：依照撞地速度計算（約 5 格以內不受傷，落在樹葉、羊毛、雪、泥巴上減半） */
var SOFTL={6:1,62:1,20:1,30:1,31:1,32:1,33:1,34:1,14:1,59:1,60:1,4:0};
function heroImpact(v){ if(S.mode!=='survival'||hero.dead) return; var P=hero.pos, t=voxAtPlate(Math.floor(P.x),Math.floor((P.y-0.1)/PH),Math.floor(P.z)); var d=(v-27)/2.6; if(SOFTL[t]) d*=0.5; d=Math.floor(d); if(d<=0) return; hurtHero(d,undefined,undefined,true); if(d>=4) toast('\uD83E\uDDB4 摔得好痛！（從越高的地方掉下來越痛）'); }
/* 和村民、AI 車輛的身體碰撞（不會穿過去） */
function heroBodyPush(){ var P=hero.pos;
  for(var i=0;i<vills.length;i++){ var v=vills[i]; if(v.dead||!v.obj.visible) continue; var dx=P.x-v.x, dz=P.z-v.z, d=Math.hypot(dx,dz); if(d<1.25&&d>1e-3&&Math.abs(P.y-v.y)<3.5){ var k=(1.25-d)*0.5, vx=v.x-dx/d*k, vz=v.z-dz/d*k; if(!v.hold&&!v.lying&&villCanWalk(v,vx,vz,true)){ v.x=vx; v.z=vz; } } }
  if(typeof ai!=='undefined') for(var j=0;j<ai.length;j++){ var c=ai[j], g=c.g.position; if(Math.abs(g.x-P.x)>7||Math.abs(g.z-P.z)>7||Math.abs(g.y-P.y)>3.4) continue; var D=aiDir(c.ang), ex=P.x-g.x, ez=P.z-g.z, al=ex*D[0]+ez*D[1], ac=ex*(-D[1])+ez*D[0];
    if(Math.abs(al)<4.4&&Math.abs(ac)<2.4){ var pa=4.4-Math.abs(al), pc=2.4-Math.abs(ac), mx_, mz_; if(pc<pa){ var sc=Math.sign(ac)||1; mx_=-D[1]*sc*pc; mz_=D[0]*sc*pc; } else { var sa=Math.sign(al)||1; mx_=D[0]*sa*pa; mz_=D[1]*sa*pa; } if(!heroSolid(P.x+mx_,P.y,P.z+mz_)){ P.x+=mx_; P.z+=mz_; } } }
}
function heroUpdate(dt){
  var ax=inputAxes(), f=ax[0], s=ax[1];
  var fx=-Math.sin(cam.theta), fz=-Math.cos(cam.theta), rx=Math.cos(cam.theta), rz=-Math.sin(cam.theta);
  var mx=fx*f+rx*s, mz=fz*f+rz*s, ml=Math.hypot(mx,mz); if(ml>1){ mx/=ml; mz/=ml; ml=1; }
  heroMv[0]=mx; heroMv[1]=mz; if(clock-(hero.lastUpd||0)>0.5) hero.fallV=0; hero.lastUpd=clock;
  var P=hero.pos, WL=Math.max(waterAt(P.x,P.z)?WATERY:-1e9,voxWL(hero.pos)), flying=S.fly&&S.mode!=='survival', ox0=P.x, oz0=P.z;
  var depth=WL-P.y, inWater=!flying&&depth>0.6, swim=!flying&&depth>2.75;
  var upHeld=!!(keys.Space||flyUp), dnHeld=!!(keys.ShiftLeft||keys.ShiftRight||swimDnBtn);
  var run=!inWater&&!flying&&(keys.ShiftLeft||keys.ShiftRight||keys.ControlLeft||sprintBtn||Math.hypot(joy.x,joy.y)>0.96)&&ml>0.3;
  if(run&&S.mode==='survival'&&hero.food<=6){ run=false; if(clock-hungryRunMsg>20){ hungryRunMsg=clock; toast('\uD83C\uDF5E 肚子太餓跑不動了，先吃點東西'); } }
  var qs=heroQS(); if(qs) run=false; var fastSwim=swim&&(keys.ControlLeft||sprintBtn), spd=swim?(fastSwim?5.8:4.3):inWater?4.8:qs?2.2:(run?12.5:7); if(typeof restSlow==='function') spd*=restSlow(run);
  if(hero.o2<=0&&S.mode!=='survival') dnHeld=false;
  if(hero.climb){ heroClimbStep(dt); }
  else {
    var steps=Math.ceil(dt/0.016), h=dt/steps, lad=ladderCells.size&&onLadder(P.x,P.y,P.z);
    for(var i=0;i<steps&&!hero.climb;i++){
      heroMoveAxis(mx*spd*h,0,lad,inWater,swim,ml); if(hero.climb) break;
      heroMoveAxis(0,mz*spd*h,lad,inWater,swim,ml); if(hero.climb) break;
      depth=WL-P.y; inWater=!flying&&depth>0.6; swim=!flying&&depth>2.75;
      qs=heroQS();
      if(jumpReq&&qs){ hero.vy=4.2; hero.exh+=0.1; puff(P.x,P.y+0.6,P.z,0xcdb67a,0.4,1.5); }
      else if(jumpReq){ if(hero.ground&&!swim){ hero.vy=inWater?JUMPV*0.6:JUMPV; hero.ground=false; if(!inWater){ snd('jump'); hero.exh+=0.2; } } else if(swim&&depth<3.5){ hero.vy=Math.max(hero.vy,9); } }
      jumpReq=false;
      if(lad&&ml>0.1){ hero.vy=5; }
      if(swim){ var fy=WL-3.0, a;
        if(dnHeld) a=-15-hero.vy*2.4;
        else if(upHeld) a=(hero.vy>7?0:18)-hero.vy*1.2;
        else a=(fy-P.y)*9-hero.vy*3.4;
        hero.vy+=a*h; if(hero.vy<-6.5) hero.vy=-6.5; if(hero.vy>10) hero.vy=10;
      } else if(qs){ hero.vy-=6*h; if(hero.vy<-0.7) hero.vy=-0.7; }
      else if(!flying){ hero.vy-=(inWater?20:32)*h; var tv=inWater?-9:-55; if(hero.vy<tv) hero.vy=tv; }
      var ny=P.y+hero.vy*h;
      if(heroSolid(P.x,ny,P.z)){ if(hero.vy<0){ var land=(Math.floor(ny/PH+1e-6)+1)*PH; if(!heroSolid(P.x,land,P.z)) P.y=land; hero.ground=true; } hero.vy=0; }
      else { P.y=ny; hero.ground=!!heroSolid(P.x,P.y-0.02,P.z); }
      if(!hero.ground){ if(!inWater&&!flying&&!lad&&!qs) hero.fallV=Math.max(hero.fallV||0,-hero.vy); else hero.fallV=0; } else { if(hero.fallV>0) heroImpact(hero.fallV); hero.fallV=0; }
      hero.fallTop=null;
      if(P.y<-6000){ P.y=groundAt(P.x,P.z,MAXY*PH); hero.vy=0; }
    }
    heroBodyPush();
  }
  depth=WL-P.y; swim=!flying&&depth>2.75; inWater=!flying&&depth>0.6; heroSwim=swim; qsFrame(dt);
  /* 潛水氧氣 */
  var sub=!flying&&P.y<WL-3.35, cap=O2MAX*(hasScuba()?4.5:1); heroSub=sub;
  if(sub){ hero.o2=Math.max(0,hero.o2-dt/cap); bubT-=dt; if(bubT<=0){ bubT=0.4+Math.random()*0.7; puff(P.x+Math.sin(hero.yaw)*0.6,P.y+3.7,P.z+Math.cos(hero.yaw)*0.6,0xe8f8ff,0.16,1.6); }
    if(hero.o2<=0){ o2T-=dt; if(o2T<=0){ o2T=1; if(S.mode==='survival'){ hurtHero(2,undefined,undefined,true); toast('\uD83E\uDEE7 沒有氧氣了！快浮上水面（放開下潛／按 ⬆）'); } else if(!hero.o2Msg){ hero.o2Msg=1; toast('\uD83E\uDEE7 氧氣用完了，自動浮上水面換氣'); } } } }
  else { hero.o2=Math.min(1,hero.o2+dt*0.45); hero.o2Msg=0; o2T=0; }
  renderO2(sub);
  root.classList.toggle('bkg-swim',swim&&S.walking&&!S.driving);
  var jb=$('.bkg-jump'), jt=swim?'⬆':'跳'; if(jb&&jb.textContent!==jt) jb.textContent=jt;
  /* 姿勢 */
  var o=hero.obj, u=o.userData; o.rotation.order='YXZ';
  if(ml>0.05){ var ty=Math.atan2(mx,mz), dy=((ty-hero.yaw+Math.PI*3)%(Math.PI*2))-Math.PI; hero.yaw+=dy*Math.min(1,dt*12); }
  var tilt=0;
  if(swim){ var mv=ml>0.1; hero.walkT+=dt*(mv?(fastSwim?8:6):2.6); tilt=dnHeld&&mv?1.65:(mv?1.3:0.3); var st=hero.walkT;
    if(mv){ u.armL.rotation.x=-(st%(Math.PI*2)); u.armR.rotation.x=-((st+Math.PI)%(Math.PI*2)); u.armL.rotation.z=u.armR.rotation.z=0; }
    else { u.armL.rotation.x=u.armR.rotation.x=-1.3+Math.sin(st*2)*0.35; u.armL.rotation.z=0.4+Math.sin(st*2)*0.3; u.armR.rotation.z=-0.4-Math.sin(st*2)*0.3; }
    u.legL.rotation.x=Math.sin(st*2.2)*0.4; u.legR.rotation.x=-Math.sin(st*2.2)*0.4; }
  else { u.armL.rotation.z=u.armR.rotation.z=0;
    if(ml>0.05) hero.walkT+=dt*(run?15:10)*ml; else hero.walkT*=0.8;
    var amp=run?1.05:0.7, sw=Math.sin(hero.walkT)*amp*Math.min(1,ml*1.5);
    if(hero.climb){ u.armL.rotation.x=u.armR.rotation.x=-2.7; u.legL.rotation.x=-0.6; u.legR.rotation.x=0.2; }
    else if(!hero.ground&&!inWater&&!flying){ u.armL.rotation.x=u.armR.rotation.x=-2.6; u.legL.rotation.x=u.legR.rotation.x=0; }
    else { u.armL.rotation.x=sw; u.armR.rotation.x=-sw; u.legL.rotation.x=-sw; u.legR.rotation.x=sw; }
    tilt=run&&hero.ground?0.2:0; }
  hero.tilt+=(tilt-hero.tilt)*Math.min(1,dt*6);
  hero.exh+=Math.hypot(P.x-ox0,P.z-oz0)*(run?0.022:swim?0.016:0.008);
  if(S.view==='fp'){ hero.yaw=cam.theta+Math.PI; }
  o.position.copy(P); o.rotation.y=hero.yaw; o.rotation.x=hero.tilt; o.visible=S.view!=='fp';
  if(hero.tilt>0.25&&swim){ var sn=Math.sin(hero.tilt); o.position.y=P.y+3.25-3.5*Math.cos(hero.tilt); o.position.x-=Math.sin(hero.yaw)*1.7*sn; o.position.z-=Math.cos(hero.yaw)*1.7*sn; }
  cam.target.lerp(new V3(P.x,P.y+(swim&&!heroSub?3.4:2.8),P.z),Math.min(1,dt*8));
}
/* 氧氣泡泡條 */
var o2Last=-1;
function renderO2(sub){ var el=$('.bkg-o2'); if(!el) return; var show=S.walking&&!S.driving&&(sub||hero.o2<0.999); el.style.display=show?'block':'none'; if(!show){ o2Last=-1; return; }
  var n=Math.ceil(hero.o2*10-1e-6); if(n===o2Last) return; o2Last=n; var t=''; for(var i=0;i<10;i++) t+=i<n?'\uD83E\uDEE7':'·'; el.textContent=t+(hasScuba()?' \uD83E\uDD3F':''); el.classList.toggle('low',n<=3); }
/* 爬梯、坐下等姿勢切換時把傾斜歸零 */
var _shF=spawnHeroAt; spawnHeroAt=function(a,b,c){ hero.fallV=0; return _shF(a,b,c); };
var _sp0=sitPose; sitPose=function(on){ if(hero.obj){ hero.obj.rotation.x=0; hero.tilt=0; } return _sp0(on); };
(function(){ var rb=$('.bkg-runbtn'); if(rb) rb.addEventListener('pointerdown',function(e){ e.preventDefault(); e.stopPropagation(); sprintBtn=!sprintBtn; rb.classList.toggle('on',sprintBtn); var sb=$('.bkg-sprintbtn'); if(sb) sb.classList.toggle('on',sprintBtn); toast(sprintBtn?'\uD83C\uDFC3 跑步模式：開（再按一次關閉）':'\uD83D\uDEB6 跑步模式：關'); });
  var db=$('.bkg-divebtn'); if(db){ db.addEventListener('pointerdown',function(e){ swimDnBtn=true; e.preventDefault(); e.stopPropagation(); }); ['pointerup','pointercancel','pointerleave'].forEach(function(ev){ db.addEventListener(ev,function(){ swimDnBtn=false; }); }); } })();

/* ================= v27 電路系統：電線、電源、開關、按鈕、壓力板、光感測器、脈衝器、反相器、訊號燈、蜂鳴器；可控制電燈、門、炸藥 ================= */
CATS.push(['circ','電路']); CATCOLOR.circ=3;
var CU_MAT=SM({color:0xc87533,metalness:0.55,roughness:0.35}), CGLOW=SM({color:0xff6a3a,emissive:0xff3a10,emissiveIntensity:1.7,roughness:0.4}), CLEDON=SM({color:0x4dff88,emissive:0x22ff66,emissiveIntensity:1.8}),
  CRED=SM({color:0xe0302a,roughness:0.45}), CYEL=SM({color:0xffcf33,roughness:0.5}), CBLUE=SM({color:0x6fd0ff,roughness:0.15,metalness:0.1,transparent:true,opacity:0.85}), CWHITE=SM({color:0xf6f6f6,roughness:0.5}),
  CLAMPM=SM({color:0xfff2b0,emissive:0xffd860,emissiveIntensity:1.6,roughness:0.3});
D('CWIRE','電線 1×1','circ',1,1,1,function(){ return {parts:[[bx(0.96,0.14,0.96,0,0.07,0),0],[bx(0.96,0.1,0.22,0,0.19,0),1],[bx(0.22,0.1,0.96,0,0.19,0),1],[cyl(0.18,0.18,0.12,10,0,0.2,0),1]]}; },{acc:[CU_MAT],dc:3,circ:'wire'});
D('CWIRE4','電線 1×4','circ',4,1,1,function(){ return {parts:[[bx(3.96,0.14,0.96,0,0.07,0),0],[bx(3.96,0.1,0.22,0,0.19,0),1]]}; },{acc:[CU_MAT],dc:3,circ:'wire'});
D('CBATT','電源（電池）','circ',1,1,3,function(){ return {parts:[[bx(0.94,0.12,0.94,0,0.06,0),3],[cyl(0.4,0.4,0.95,16,0,0.6,0),0],[cyl(0.41,0.41,0.26,16,0,0.62,0),2],[cyl(0.16,0.16,0.14,10,0,1.14,0),1]]}; },{acc:[CU_MAT,CYEL,CWHITE],dc:15,circ:'batt'});
D('CLEVER','拉桿開關','circ',1,1,2,function(){ return {parts:[[bx(0.92,0.3,0.92,0,0.15,0),0],[bx(0.5,0.12,0.3,0,0.34,0),1]]}; },{acc:[SM({color:0x333333,roughness:0.6})],dc:1,circ:'lever'});
D('CBTN','按鈕','circ',1,1,1,function(){ return {parts:[[bx(0.92,0.2,0.92,0,0.1,0),0],[cyl(0.26,0.28,0.14,16,0,0.27,0),1]]}; },{acc:[CRED],dc:1,circ:'btn'});
D('CPLATE','壓力板 2×2','circ',2,2,1,function(){ return {parts:[[bx(1.94,0.14,1.94,0,0.07,0),0],[bx(1.6,0.07,1.6,0,0.17,0),1]]}; },{acc:[SM({color:0x555a60,roughness:0.5,metalness:0.3})],dc:1,circ:'plate'});
D('CSENSOR','光感測器（夜晚通電）','circ',1,1,1,function(){ return {parts:[[bx(0.92,0.24,0.92,0,0.12,0),0],[bx(0.7,0.08,0.7,0,0.28,0),1]]}; },{acc:[CBLUE],dc:9,circ:'sensor'});
D('CCLOCK','脈衝器（定時閃爍）','circ',1,1,2,function(){ var hand=new T.BoxGeometry(0.06,0.05,0.26); hand.translate(0,0.63,0.08); return {parts:[[bx(0.92,0.5,0.92,0,0.25,0),0],[cyl(0.32,0.32,0.08,18,0,0.55,0),1],[hand,2]]}; },{acc:[CWHITE,SM({color:0x222222})],dc:2,circ:'clock'});
D('CNOT','反相器（箭頭方向輸出）','circ',1,1,1,function(){ var s=new T.Shape(); s.moveTo(0,0.38); s.lineTo(0.3,-0.2); s.lineTo(-0.3,-0.2); s.closePath(); var g=new T.ExtrudeGeometry(s,{depth:0.08,bevelEnabled:false}); g.rotateX(Math.PI/2); g.translate(0,0.28,0); return {parts:[[bx(0.92,0.2,0.92,0,0.1,0),0],[g,1]]}; },{acc:[CRED],dc:3,circ:'not'});
D('CLAMP','訊號燈','circ',1,1,2,function(){ return {parts:[[bx(0.92,0.3,0.92,0,0.15,0),0],[sph(0.36,0,0.62,0,16,12),1]]}; },{acc:[CLAMPM],dc:2,circ:'lamp',sw:[1],ltype:'bulb'});
D('CBUZZ','蜂鳴器','circ',1,1,2,function(){ return {parts:[[cyl(0.42,0.45,0.6,18,0,0.3,0),0],[cyl(0.3,0.3,0.06,16,0,0.62,0),1]]}; },{acc:[SM({color:0x222222,roughness:0.7})],dc:3,circ:'buzz'});
var CIRC={dirty:true,nodes:[],root:[],cons:[],nots:[],t:0,on:false,prevCw:new Set()}, CONDUCT={wire:1,batt:1,lever:1,btn:1,plate:1,sensor:1,clock:1};
function circKind(p){ var d=DEF[p.t]; return d?d.circ:null; }
function circConsumer(p){ var d=DEF[p.t]; if(!d) return null; if(d.circ==='buzz') return 'buzz'; if(d.sw) return 'light'; if(d.bomb) return 'bomb'; var u=p.obj&&p.obj.userData; if(u&&u.pivot&&(u.pkind==='slide'||u.pkind==='swing')) return 'door'; return null; }
function circRelevant(p){ var d=DEF[p.t]; if(!d) return false; if(d.circ||d.sw||d.bomb) return true; var u=p.obj&&p.obj.userData; return !!(u&&u.pivot); }
function circFwd(r){ return [[0,1],[1,0],[0,-1],[-1,0]][((r%4)+4)%4]; }
function circBuild(){ CIRC.dirty=false; var nodes=[], idx=new Map(), nots=[];
  pieces.forEach(function(p){ var k=circKind(p); if(k&&CONDUCT[k]){ idx.set(p.id,nodes.length); nodes.push(p); } else if(k==='not') nots.push(p); });
  CIRC.on=nodes.length>0||nots.length>0; var par=nodes.map(function(_,i){ return i; });
  function f(i){ while(par[i]!==i){ par[i]=par[par[i]]; i=par[i]; } return i; }
  var cons=new Map(); function addCon(oid,net){ var q=pieces.get(oid); if(!q||!circConsumer(q)) return; var s=cons.get(oid); if(!s){ s={p:q,nets:[]}; cons.set(oid,s); } if(s.nets.indexOf(net)<0) s.nets.push(net); }
  nodes.forEach(function(p,i){ cellsOf(p.t,p.x,p.y,p.z,p.r).forEach(function(c){ for(var d=0;d<6;d++){ var o=occ.get(key(c[0]+DIRS[d][0],c[1]+DIRS[d][1],c[2]+DIRS[d][2])); if(o===undefined||o===p.id) continue; var j=idx.get(o); if(j!==undefined){ var a=f(i), b=f(j); if(a!==b) par[a]=b; } } }); });
  var root=nodes.map(function(_,i){ return f(i); });
  nodes.forEach(function(p,i){ cellsOf(p.t,p.x,p.y,p.z,p.r).forEach(function(c){ for(var d=0;d<6;d++){ var o=occ.get(key(c[0]+DIRS[d][0],c[1]+DIRS[d][1],c[2]+DIRS[d][2])); if(o===undefined||o===p.id||idx.has(o)) continue; addCon(o,'n'+root[i]); } }); });
  var NT=nots.map(function(p){ var fw=circFwd(p.r), cs=cellsOf(p.t,p.x,p.y,p.z,p.r), inN=[], outN=[];
    cs.forEach(function(c){ var bi=occ.get(key(c[0]-fw[0],c[1],c[2]-fw[1])), fo=occ.get(key(c[0]+fw[0],c[1],c[2]+fw[1])), bj=idx.get(bi), fj=idx.get(fo);
      if(bj!==undefined&&inN.indexOf(root[bj])<0) inN.push(root[bj]);
      if(fj!==undefined){ if(outN.indexOf(root[fj])<0) outN.push(root[fj]); } else if(fo!==undefined&&fo!==p.id) addCon(fo,'g'+p.id); });
    return {p:p,inN:inN,outN:outN,out:false}; });
  var cw=new Set(); cons.forEach(function(s,id){ cw.add(id); s.p.cw=true; }); CIRC.prevCw.forEach(function(id){ if(!cw.has(id)){ var q=pieces.get(id); if(q){ q.cw=false; q.pw=false; } } }); CIRC.prevCw=cw;
  CIRC.nodes=nodes; CIRC.root=root; CIRC.cons=Array.from(cons.values()); CIRC.nots=NT; }
function plateOn(p){ var dm=dims(DEF[p.t],p.r), x0=p.x-0.3, x1=p.x+dm[0]+0.3, z0=p.z-0.3, z1=p.z+dm[1]+0.3, top=(p.y+1)*PH;
  function inside(x,y,z){ return x>x0&&x<x1&&z>z0&&z<z1&&y>top-0.7&&y<top+1.2; }
  if(S.walking&&!S.driving&&inside(hero.pos.x,hero.pos.y,hero.pos.z)) return true;
  if(S.driving&&veh&&inside(veh.pos.x,veh.pos.y,veh.pos.z)) return true;
  for(var i=0;i<vills.length;i++){ var v=vills[i]; if(!v.dead&&inside(v.x,v.y,v.z)) return true; }
  for(var j=0;j<animals.length;j++){ var a=animals[j], ap=a.obj&&a.obj.position; if(ap&&inside(ap.x,ap.y,ap.z)) return true; }
  if(typeof ai!=='undefined') for(var k=0;k<ai.length;k++){ var g=ai[k].g.position; if(Math.abs(g.x-(x0+x1)/2)<4&&Math.abs(g.z-(z0+z1)/2)<4&&Math.abs(g.y-top)<1.5) return true; }
  return false; }
function circSrc(p){ var k=circKind(p); if(k==='batt') return p.on!==false; if(k==='lever') return p.on===true; if(k==='btn') return (p.pulse||0)>clock; if(k==='plate') return plateOn(p); if(k==='sensor') return isNight(); if(k==='clock') return Math.floor(clock/((p.ex&&p.ex.per)||1))%2===0; return false; }
function circBeep(f){ if(!S.sound) return; try{ var A=ac(), o=A.createOscillator(), g=A.createGain(), t=A.currentTime; o.type='square'; o.frequency.value=f||880; g.gain.setValueAtTime(0.06,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.18); o.connect(g); g.connect(A.destination); o.start(t); o.stop(t+0.2); }catch(e){ bkgErr(e,'w_circ'); } }
function circSetLed(p,on){ var u=p.obj&&p.obj.userData; if(u&&u.cled&&u.cled.visible!==on) u.cled.visible=on; }
function circUpdate(dt){ if(CIRC.dirty) circBuild(); if(!CIRC.on) return; CIRC.t-=dt; if(CIRC.t>0&&!CIRC.force) return; CIRC.t=0.1; CIRC.force=false;
  var base={}, src=CIRC.nodes.map(function(p){ return circSrc(p); });
  CIRC.nodes.forEach(function(p,i){ if(src[i]) base[CIRC.root[i]]=true; if(DEF[p.t].circ!=='wire') circSetLed(p,src[i]); });
  var pw=base;
  for(var pass=0;pass<3;pass++){ var nx={}; for(var k in base) nx[k]=true; CIRC.nots.forEach(function(n){ var inp=n.inN.some(function(r){ return pw[r]; }); n.out=!inp; if(n.out) n.outN.forEach(function(r){ nx[r]=true; }); }); pw=nx; }
  CIRC.nodes.forEach(function(p,i){ if(DEF[p.t].circ!=='wire') return; var on=!!pw[CIRC.root[i]]; if(p.pw!==on){ p.pw=on; var u=p.obj&&p.obj.userData; if(u&&u.cglow) u.cglow.visible=on; } });
  CIRC.nots.forEach(function(n){ circSetLed(n.p,n.out); });
  CIRC.cons.forEach(function(s){ var p=s.p; if(!pieces.has(p.id)) return; var on=s.nets.some(function(nt){ if(nt.charAt(0)==='g'){ var id=+nt.slice(1); return CIRC.nots.some(function(n){ return n.p.id===id&&n.out; }); } return !!pw[+nt.slice(1)]; });
    var kind=circConsumer(p), was=!!p.pw; p.pw=on;
    if(kind==='light'){ if((p.on!==false)!==on){ p.on=on; repaint(p); } }
    else if(kind==='bomb'){ if(on&&!was) igniteBomb(p,0.4); }
    else if(kind==='buzz'){ if(on&&(!was||clock-(p.bz||0)>0.55)){ p.bz=clock; var hp=S.walking?hero.pos:(veh?veh.pos:cam.target); if(Math.hypot(p.x-hp.x,p.z-hp.z)<60) circBeep(was?660:880); } } }); }
/* 每個電路積木的指示燈、拉桿把手、電線發光 */
var WGLOW1=merge([[bx(0.96,0.06,0.24,0,0.27,0),0],[bx(0.24,0.06,0.96,0,0.27,0),0]]), WGLOW4=merge([[bx(3.96,0.06,0.24,0,0.27,0),0]]), LEDG=new T.SphereGeometry(0.09,8,6);
var _boC=buildObj; buildObj=function(t,mats,p){ var g=_boC(t,mats,p), d=DEF[t]; if(!d||!d.circ||!p) return g; var k=d.circ;
  if(k==='wire'){ var m=new T.Mesh(t==='CWIRE4'?WGLOW4:WGLOW1,CGLOW); m.visible=!!p.pw; g.add(m); g.userData.cglow=m; }
  else if(k==='lever'){ var hg=new T.Group(); hg.position.set(0,0.36,0); var st=new T.Mesh(new T.BoxGeometry(0.1,0.62,0.1),SM({color:0x8a8f96,metalness:0.5,roughness:0.4})); st.position.y=0.3; hg.add(st); var kn=new T.Mesh(new T.SphereGeometry(0.13,10,8),CRED); kn.position.y=0.62; hg.add(kn); hg.rotation.z=p.on===true?-0.65:0.65; g.add(hg); }
  if(k!=='wire'&&k!=='lamp'&&k!=='buzz'){ var led=new T.Mesh(LEDG,CLEDON); var hh=d.h*PH; led.position.set(0.32,Math.min(hh,0.3)+0.05,0.32); if(k==='plate') led.position.set(0.75,0.2,0.75); if(k==='batt') led.position.set(0,1.25,0); led.visible=k==='batt'?p.on!==false:false; g.add(led); g.userData.cled=led; }
  return g; };
var _apC=addPiece; addPiece=function(p,silent){ var r=_apC(p,silent); if(r!==false&&circRelevant(p)) CIRC.dirty=true; return r; };
var _rpC=removePiece; removePiece=function(id,silent){ var p=pieces.get(id), rel=p&&circRelevant(p); var r=_rpC(id,silent); if(rel) CIRC.dirty=true; return r; };
var _ldC=loadData; loadData=function(s){ var r=_ldC(s); CIRC.dirty=true; CIRC.prevCw=new Set(); return r; };
var _rwC=resetWorld; resetWorld=function(){ _rwC(); CIRC.dirty=true; CIRC.prevCw=new Set(); };
/* 點一下操作：拉桿、按鈕、電源開關、脈衝器速度（角色模式或 ⚙\uFE0F 設定工具） */
function circTap(cx,cy){ if(!(S.walking||S.tool==='settings')) return false; var h=hitAt(cx,cy); if(!h||h.pid===undefined) return false; var p=pieces.get(h.pid); if(!p) return false; var k=circKind(p);
  if(k!=='lever'&&k!=='btn'&&k!=='batt'&&k!=='clock'&&k!=='not') return false;
  if(S.walking&&Math.hypot(p.x-hero.pos.x,p.z-hero.pos.z)>12){ toast('走近一點才能操作'); return true; }
  if(k==='lever'){ p.on=!(p.on===true); repaint(p); snd('tick'); toast(p.on?'\uD83D\uDFE2 開關：通電':'⚫ 開關：斷電'); }
  else if(k==='batt'){ p.on=p.on===false; repaint(p); snd('tick'); toast(p.on!==false?'\uD83D\uDD0B 電源：開':'\uD83D\uDD0B 電源：關'); }
  else if(k==='btn'){ p.pulse=clock+2; snd('tick'); toast('\uD83D\uDD18 按下按鈕：通電 2 秒'); var o=p.obj; if(o){ o.scale.y=0.7; setTimeout(function(){ if(p.obj) p.obj.scale.y=1; },300); } }
  else if(k==='clock'){ var L=[0.5,1,2,4], cur=(p.ex&&p.ex.per)||1, n=L[(L.indexOf(cur)+1)%L.length]; p.ex=p.ex||{}; p.ex.per=n; snd('tick'); toast('⏱ 脈衝器：每 '+n+' 秒切換一次'); }
  else if(k==='not'){ toast('\uD83D\uDD01 反相器：箭頭「後面」沒電時，箭頭「前面」就會有電（用旋轉改方向）'); }
  CIRC.force=true; changed(); return true; }
var _vtC=villTap; villTap=function(cx,cy){ if(circTap(cx,cy)) return true; return _vtC(cx,cy); };

/* ================= v27 城市店面（店內裝潢＋店員交易）、更多食物來源、時間流速 ================= */
IT('cake','蛋糕',{food:7,emo:'\uD83C\uDF70'}); IT('onigiri','飯糰',{food:5,emo:'\uD83C\uDF59'}); IT('bento','便當',{food:12,stack:16,emo:'\uD83C\uDF71'}); IT('juice','果汁',{food:3,emo:'\uD83E\uDDC3'}); IT('melon','西瓜片',{food:3,emo:'\uD83C\uDF49'});
IT('grilled','烤魚',{food:9,emo:'\uD83C\uDF62'}); IT('sandwich','三明治',{food:7,emo:'\uD83E\uDD6A'}); IT('scuba','潛水裝備',{stack:1,emo:'\uD83E\uDD3F'});
(function(){ var E={rod:'\uD83C\uDFA3',detector:'\uD83D\uDCE1',copper:'\uD83D\uDFE4',diamond:'\uD83D\uDC8E',emerald:'\uD83D\uDC9A',flower:'\uD83C\uDF38',berry:'\uD83E\uDED0',mushroom:'\uD83C\uDF44',bread:'\uD83C\uDF5E',wheat:'\uD83C\uDF3E',carrot:'\uD83E\uDD55',seeds:'\uD83C\uDF31',apple:'\uD83C\uDF4E',meat:'\uD83C\uDF56',rawmeat:'\uD83E\uDD69',pie:'\uD83E\uDD67',stew:'\uD83C\uDF72',jam:'\uD83C\uDF6F'};
  for(var k in E) if(ITEMS[k]&&!ITEMS[k].emo) ITEMS[k].emo=E[k]; FISHES.forEach(function(f){ var it=ITEMS['fish_'+f.id]; if(it&&!it.emo) it.emo=f.id==='crab'?'\uD83E\uDD80':f.id==='squid'?'\uD83E\uDD91':f.id==='shark'?'\uD83E\uDD88':f.id==='clown'?'\uD83D\uDC20':'\uD83D\uDC1F'; }); })();
var _icS=iconURL; iconURL=function(id){ var it=ITEMS[id]; if(it&&it.emo&&!iconCache[id]){ var c=document.createElement('canvas'); c.width=c.height=64; var x=c.getContext('2d'); x.font='46px sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(it.emo,32,35); iconCache[id]=c.toDataURL(); return iconCache[id]; } return _icS(id); };
/* 熔爐烤魚、工作台做三明治 */
FISHES.forEach(function(f){ if(f.junk||f.treasure) return; RECIPES.push(R_('grilled',f.v>=200?4:1,[['fish_'+f.id,1],['coal',1]],19,'熔爐')); });
RECIPES.push(R_('sandwich',2,[['bread',1],['meat',1]],18,'食物'),R_('juice',2,[['apple',2]],18,'食物'),R_('onigiri',2,[['wheat',2],['fish_sardine',1]],18,'食物'));
/* 四種店：麵包便當店（紅遮雨棚）、雜貨店（黃）、五金漁具行（藍）、蔬果行（綠） */
PROF.baker={n:'麵包店老闆',e:'\uD83E\uDDD1\u200D\uD83C\uDF73',st:{shirt:0xffffff,pants:0xd0231a,hat:'chef',hc:0xffffff},w:0,sp:2,lines:['剛出爐的麵包喔！','要內用嗎？吃飽才有力氣！','便當今天特價！'],svc:'\uD83C\uDF7D 內用套餐（3 金幣，吃到飽）',
  trades:[['買',[['coin',1]],['bread',3]],['買',[['coin',1]],['onigiri',3]],['買',[['coin',2]],['sandwich',3]],['買',[['coin',3]],['bento',2]],['買',[['coin',2]],['cake',2]],['買',[['coin',1]],['juice',3]],['賣',[['wheat',8]],['coin',1]]]};
PROF.grocer={n:'雜貨店老闆',e:'\uD83E\uDDD1\u200D\uD83D\uDCBC',st:{shirt:0xffcf33,pants:0x333344,hat:'cap',hc:0xd0231a},w:0,sp:2,lines:['歡迎光臨，什麼都有賣！','火把、種子、零食，通通在這裡。','要下水的話，潛水裝備很好用喔！'],
  trades:[['買',[['coin',1]],['torch',8]],['買',[['coin',1]],['seeds',8]],['買',[['coin',1]],['apple',4]],['買',[['coin',1]],['juice',3]],['買',[['coin',2]],['bento',1]],['買',[['coin',8]],['scuba',1]],['買',[['coin',1]],['string',4]],['賣',[['berry',8]],['coin',1]]]};
PROF.tackle={n:'漁具五金行老闆',e:'\uD83C\uDFA3',st:{shirt:0x1f5fd0,pants:0x2b2b30,hat:'cap',hc:0x123a6b},w:0,sp:2,lines:['今天的潮水很適合釣魚！','釣竿、潛水裝備、探測器都有。','釣到大魚記得拿來給我看看！'],
  trades:[['買',[['coin',2]],['rod',1]],['買',[['coin',6]],['scuba',1]],['買',[['coin',6]],['detector',1]],['買',[['coin',3]],['iron',6]],['買',[['coin',1]],['torch',8]],['賣',[['copper',4]],['coin',1]],['賣',[['fish_tilapia',4]],['coin',1]]]};
PROF.fruiter={n:'蔬果行老闆',e:'\uD83E\uDDD1\u200D\uD83C\uDF3E',st:{shirt:0x4b9f4a,pants:0x6b4a2a,hat:'straw',hc:0xe9c46a},w:0,sp:2,lines:['新鮮蔬果，現採的喔！','這一季的水果最甜了。','野莓、蘑菇我也收購。'],
  trades:[['買',[['coin',1]],['apple',5]],['買',[['coin',1]],['carrot',5]],['買',[['coin',1]],['berry',6]],['買',[['coin',1]],['melon',4]],['買',[['coin',1]],['b23',2]],['買',[['coin',1]],['seeds',10]],['賣',[['berry',6]],['coin',1]],['賣',[['mushroom',5]],['coin',1]]]};
var SHOPKIND={30:['food','baker',['幸福麵包坊','晨光烘焙','好味便當','小熊點心屋','巷口早餐店']],31:['general','grocer',['街角雜貨店','便利小舖','萬事通商店','好鄰居超商']],32:['tackle','tackle',['海風漁具行','老王五金','藍鯨釣具','順風五金']],33:['market','fruiter',['青青蔬果行','陽光水果攤','田園市集','鮮果小站']]};
var SHOPRING={food:[19,7,7],general:[29,24,29],tackle:[29,26,24],market:[23,33,31,30]};
function shopInfo(b){ if(b._si) return b._si; var ix0=b.x0+1, ix1=b.x1-2, iz0=b.z0+1, iz1=b.z1-2, W=ix1-ix0+1, Dp=iz1-iz0+1, cx=Math.floor((ix0+ix1)/2), cz=Math.floor((iz0+iz1)/2), mx=b.x0+Math.floor((b.x1-b.x0)/2), mz=b.z0+Math.floor((b.z1-b.z0)/2), free={};
  function F(a,c){ free[a+','+c]=1; }
  if(b.outer||b.x0===0){ F(ix0,mz); F(ix0+1,mz); } if(b.outer||b.x1===13){ F(ix1,mz); F(ix1-1,mz); } if(b.outer||b.z0===0){ F(mx,iz0); F(mx,iz0+1); } if(b.outer||b.z1===13){ F(mx,iz1); F(mx,iz1-1); }
  var big=W>=6&&Dp>=6, kp=big?[cx,cz+1]:[cx,cz]; F(kp[0],kp[1]); if(big){ F(cx-1,cz+1); F(cx+1,cz+1); F(cx,cz-1); }
  b._si={ix0:ix0,ix1:ix1,iz0:iz0,iz1:iz1,cx:cx,cz:cz,big:big,kp:kp,free:free,kind:(SHOPKIND[b.aw]||SHOPKIND[31])}; return b._si; }
function shopDecor(b,iu,iv){ var si=shopInfo(b), r={t:0,t2:0,lamp:false};
  if(iu<si.ix0||iu>si.ix1||iv<si.iz0||iv>si.iz1) return r;
  if(iu===si.cx&&iv===si.cz) r.lamp=true; if(si.big&&Math.abs(iu-si.cx)===3&&Math.abs(iv-si.cz)===3) r.lamp=true;
  if(si.free[iu+','+iv]) return r;
  var ring=iu===si.ix0||iu===si.ix1||iv===si.iz0||iv===si.iz1, L=SHOPRING[si.kind[0]];
  if(ring){ r.t=L[(iu*3+iv*5)%L.length]; if(si.kind[0]==='general'&&r.t===29&&(iu===si.ix0||iu===si.ix1)) r.t2=29; return r; }
  if(si.big&&iv===si.cz&&Math.abs(iu-si.cx)<=1) r.t=iu===si.cx?18:7;
  if(si.big&&si.kind[0]==='market'&&iv===si.cz-3&&Math.abs(iu-si.cx)<=1) r.t=[23,33,31][(iu+30)%3];
  if(si.big&&si.kind[0]==='general'&&(iv===si.cz-3)&&Math.abs(iu-si.cx)<=2&&iu!==si.cx) r.t=29;
  return r; }
/* 店員：靠近店面時出現在櫃檯後面，可以交易 */
var SHOPV=new Map(), shopT=0, shopIn=null;
function shopsNear(px,pz,rad){ var t=townAt(Math.floor(px/VS),Math.floor(pz/VS)), L=[]; if(!t) return L; var c=t.c, bi0=Math.floor(t.a/TP), bj0=Math.floor(t.b/TP);
  for(var bi=Math.max(0,bi0-2);bi<=Math.min(c.N-1,bi0+2);bi++) for(var bj=Math.max(0,bj0-2);bj<=Math.min(c.N-1,bj0+2);bj++){ var B=townBlock(c,bi,bj); if(B.kind!=='bld') continue;
    B.bs.forEach(function(b,k){ if(!b.shop) return; var si=shopInfo(b), ox=c.x0+bi*TP+TR+2, oz=c.z0+bj*TP+TR+2, kx=(ox+si.kp[0])*VS+1, kz=(oz+si.kp[1])*VS+1; if(Math.hypot(kx-px,kz-pz)>rad) return;
      var nm=si.kind[2][Math.floor(townRnd(c,bi,bj,90+k)*si.kind[2].length)];
      L.push({id:c.i+','+c.j+','+bi+','+bj+','+k,c:c,b:b,si:si,x:kx,z:kz,y:(c.h+1)*VH,name:nm,x0:(ox+b.x0)*VS,x1:(ox+b.x1)*VS,z0:(oz+b.z0)*VS,z1:(oz+b.z1)*VS}); }); }
  return L; }
function shopUpdate(dt){ shopT-=dt; if(shopT>0) return; shopT=1.2; if(S.villagers===false) return;
  var p=S.driving&&veh?veh.pos:(S.walking?hero.pos:cam.target), L=netShopsNear(55);
  SHOPV.forEach(function(v,id){ if(vills.indexOf(v)<0||v.dead) SHOPV.delete(id); });
  L.forEach(function(s){ if(SHOPV.has(s.id)) return; var vx=Math.floor(s.x/VS), vz=Math.floor(s.z/VS); if(!chunks.get(ckey(Math.floor(vx/CH),Math.floor(vz/CH)))) return;
    if(getVoxel(vx,s.c.h+1,vz)||getVoxel(vx,s.c.h+2,vz)) return;
    var v=addVill(s.si.kind[1],s.x,s.y,s.z); if(!v) return; v.hold=true; v.shopId=s.id; v.shopName=s.name; v.yaw=s.si.big?Math.PI:v.yaw; v.home=[s.x,s.z]; SHOPV.set(s.id,v); });
  if(S.walking&&!S.driving){ var inS=null; L.forEach(function(s){ if(p.x>s.x0+1&&p.x<s.x1-1&&p.z>s.z0+1&&p.z<s.z1-1) inS=s; });
    if(inS&&(!shopIn||shopIn.id!==inS.id)){ toast('\uD83C\uDFEA 歡迎光臨「'+inS.name+'」！走到店員旁邊按 \uD83D\uDCAC 就能買東西'); snd('pick'); var kv=SHOPV.get(inS.id); if(kv) villSay(kv,'歡迎光臨「'+inS.name+'」！'); } shopIn=inS; } }
var _vsS=villService; villService=function(v){ if(v.prof!=='baker') return _vsS(v);
  if(S.mode!=='survival'){ villSay(v,'\uD83C\uDF7D 慢慢吃，好好休息！（沙盒無限建造模式不會餓）'); return; }
  if(hero.food>=20){ villSay(v,'你看起來很飽喔，等等再來吃！'); return; }
  if(countItem('coin')<3){ villSay(v,'內用套餐要 3 金幣喔～'); snd('err'); return; }
  takeItem('coin',3); hero.food=20; hero.hp=Math.min(20,hero.hp+4); renderStats(); snd('eat'); villSay(v,'\uD83C\uDF71 今天的套餐：便當＋湯＋果汁，請慢用！'); toast('\uD83C\uDF7D 吃飽了！飽食度全滿、回復 2 顆心'); };
/* 肚子餓時提示食物的取得方式（每次遊戲提醒一次） */
var foodTip=false;
function foodTipCheck(){ if(foodTip||S.mode!=='survival'||hero.food>6) return; foodTip=true;
  toast('\uD83C\uDF5E 肚子餓了！食物來源：釣魚（熔爐烤魚）、打獵（熔爐烤肉）、採野莓／蘑菇、打樹葉掉蘋果、種小麥做麵包，或到城市的麵包店／蔬果行購買、內用套餐'); }
/* 時間流速（白天黑夜變慢） */
var TSPD=[[1,'正常（8 分鐘一天）'],[0.5,'慢（16 分鐘一天）'],[0.25,'很慢（32 分鐘一天）'],[0.1,'超慢（80 分鐘一天）']];
S.tspd=0.5; try{ var _ts=localStorage.getItem(LS+'tspd'); if(_ts!==null) S.tspd=+_ts||0.5; }catch(e){ bkgErr(e,'w_shop'); }
function tspdLabel(){ var e=TSPD.find(function(q){ return q[0]===S.tspd; })||TSPD[1]; return '⏱ 時間流速：'+e[1]; }
function tspdCycle(){ var i=TSPD.findIndex(function(q){ return q[0]===S.tspd; }); S.tspd=TSPD[(i+1)%TSPD.length][0]; try{ localStorage.setItem(LS+'tspd',String(S.tspd)); }catch(e){ bkgErr(e,'w_shop'); } var b=$('[data-act=tspd]'); if(b) b.textContent=tspdLabel(); toast(tspdLabel()); }
function clockText(){ var m=Math.floor(((S.time*24+6)%24)*60), hr=Math.floor(m/60), mi=Math.floor(m%60/10)*10; return (isNight()?'\uD83C\uDF19 ':'☀\uFE0F ')+('0'+hr).slice(-2)+':'+('0'+mi).slice(-2); }
function shopFrame(dt){ shopUpdate(dt); foodTipCheck(); }
(function(){ var b=$('[data-act=tspd]'); if(b) b.textContent=tspdLabel(); })();
