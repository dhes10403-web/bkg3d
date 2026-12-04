/* 積木創作家 3D 模組 15b-v44：v44：通緝、街頭火拚、職位、商店、更多模式、更聰明的車流與行人 */

/* ================= v44 通緝系統、街頭火拚、更高職位、更聰明的車輛與行人 ================= */
/* ---------- 更高的職位 ---------- */
COP38.push({n:'內政部警政總監',m:13000,sal:3600},{n:'國家安全局局長',m:26000,sal:5600});
GANG39.push({n:'跨國集團龍頭',jh:9000},{n:'地下皇帝',jh:18000});
ACH38.push(['emperor','\uD83D\uDC51 地下皇帝','江湖地位到達地下皇帝',function(){ var g=gang(); return !!(g&&g.r>=GANG39.length-1); }],['nsb','\uD83D\uDEE1 國安局長','升到國家安全局局長',function(){ return !!(G38.cop&&G38.cop.r>=COP38.length-1); }],
  ['wanted5','⭐ 頭號通緝犯','通緝等級到達五顆星',function(){ return (G38.wmax44||0)>=5; }],['streetking','\uD83D\uDD2B 街頭之王','贏得 10 場街頭火拚',function(){ return (G38.gw44||0)>=10; }]);
/* ---------- 戰鬥生命值（沙盒模式也會受傷；生存模式用原本的愛心） ---------- */
var CMB44={on:0,armor:0,god:false};
function heroHurt44(d,src){ if(CMB44.god) return; if(S.mode==='survival'){ hurtHero(d/5,undefined,undefined,false); if(hero.hp<=0) wanted44Clear(); return; }
  if(PVP43.inv>0) return; if(CMB44.armor>0){ var a=Math.min(CMB44.armor,d*0.7); CMB44.armor-=a; d-=a; } PVP43.hp-=d; PVP43.inv=0.12; PVP43.flash.style.opacity='1'; setTimeout(function(){ PVP43.flash.style.opacity='0'; },160); snd('hurt'); buzz(40);
  if(PVP43.hp<=0) wasted44(src||'中彈倒地'); }
/* 原本的 NPC 開槍只會傷害生存模式玩家；沙盒模式改用戰鬥生命值 */
var NPCSHOT44=0;
var _npcShoot44=npcShoot; npcShoot=function(v,tp,dmg,acc,target){ NPCSHOT44=dmg; try{ return _npcShoot44(v,tp,dmg,acc,target); } finally{ NPCSHOT44=0; } };
var _hurtHero44=hurtHero; hurtHero=function(d,fx,fz,noArmor){ if(NPCSHOT44&&S.mode!=='survival'){ heroHurt44(NPCSHOT44*4,'被槍擊倒'); return; } return _hurtHero44(d,fx,fz,noArmor); };
function hospital44(){ var P=PP(), L=nearestTowns(P.x,P.z,1)[0]; if(!L) return findSpawn(); var gp=govPos(L.c); return new V3(gp.x-8,gp.y,gp.z+24); }
function wasted44(why){ var lose=Math.min(100000,Math.round((CAR.money||0)*0.1)); if(lose>0){ CAR.money-=lose; try{ carSave(); carHud(); }catch(e){} } PVP43.hp=100; PVP43.inv=4; CMB44.armor=0;
  wanted44Clear(true); gw44End(false,true); if(S.driving) try{ exitVehicle(); }catch(e){} var h=hospital44(); if(S.walking) spawnHeroAt(h.x,h.z);
  banner44('\uD83D\uDC80 你倒下了','醒來時在醫院門口'+(lose?'，醫藥費 '+fm(lose):''),'#ff4a5a'); }
/* ---------- 通緝系統（星星越多警力越強） ---------- */
var W44={lv:0,need:15,seen:0,cool:0,cops:[],spT:0,flash:0,crimeT:{},hud:null,busT:0};
(function(){ var st=document.createElement('style'); st.textContent='#bkg-root .bkg-want44{position:absolute;left:50%;top:92px;transform:translateX(-50%);z-index:30;display:none;padding:2px 12px;border-radius:14px;background:rgba(0,0,0,.55);font:bold 22px sans-serif;letter-spacing:2px;color:#ffd23a;text-shadow:0 0 8px #ff9a00;pointer-events:none}#bkg-root .bkg-want44.cool{animation:bkgw44 0.8s infinite}@keyframes bkgw44{50%{opacity:.25}}#bkg-root .bkg-want44 small{display:block;font-size:11px;letter-spacing:0;color:#fff;text-align:center;text-shadow:none}'+
  '#bkg-root .bkg-ban44{position:absolute;left:0;right:0;top:34%;z-index:90;text-align:center;pointer-events:none;display:none}#bkg-root .bkg-ban44 b{display:block;font:900 46px sans-serif;letter-spacing:6px}#bkg-root .bkg-ban44 span{display:inline-block;margin-top:6px;padding:4px 14px;border-radius:12px;background:rgba(0,0,0,.6);color:#fff;font:bold 15px sans-serif}'; root.appendChild(st);
  var h=document.createElement('div'); h.className='bkg-want44'; root.appendChild(h); W44.hud=h; var b=document.createElement('div'); b.className='bkg-ban44'; b.innerHTML='<b></b><span></span>'; root.appendChild(b); })();
function banner44(t,sub,col){ var b=$('.bkg-ban44'); b.firstChild.textContent=t; b.firstChild.style.color=col||'#fff'; b.firstChild.style.textShadow='0 0 18px '+(col||'#fff'); b.lastChild.textContent=sub||''; b.style.display='block'; clearTimeout(banner44._t); banner44._t=setTimeout(function(){ b.style.display='none'; },3200); }
function copDuty44(){ return !!(G38&&G38.cop&&G38.cop.duty); }
function witness44(x,z,r){ r=r||45; var n=0; vills.forEach(function(v){ if(!v.dead&&v.g44!=='rival'&&v.g44!=='ally'&&Math.hypot(v.x-x,v.z-z)<r) n++; }); return n; }
function wanted44(n,why,x,z){ if(!gameOn()) return; var P=PP(); x=x===undefined?P.x:x; z=z===undefined?P.z:z; if(!witness44(x,z)&&!W44.cops.length&&!(SW40.chase)){ heat(2); return; }
  var k=why, now=clock; if(W44.crimeT[k]&&now-W44.crimeT[k]<4) return; W44.crimeT[k]=now; var old=W44.lv; W44.lv=Math.min(5,Math.max(W44.lv,0)+n); W44.seen=now; W44.cool=0; G38.wmax44=Math.max(G38.wmax44||0,W44.lv);
  if(W44.lv>old){ toast('\uD83D\uDEA8 通緝 '+'★'.repeat(W44.lv)+'☆'.repeat(5-W44.lv)+'：'+why); siren(); heat(3*n); if(W44.lv>=2&&!SW40.chase&&S.driving) chase40('通緝中：'+why); achCheck(); } wanted44Hud(); }
function wanted44Clear(quiet){ W44.lv=0; W44.cool=0; W44.cops.forEach(function(v){ v.g44='cop0'; v.leaveT=0; }); W44.cops=[]; if(SW40.chase){ var C=SW40.chase; C.cars.forEach(function(k){ scene.remove(k.g); }); SW40.chase=null; } wanted44Hud(); if(!quiet) toast('✅ 通緝解除'); }
function wanted44Hud(){ var h=W44.hud; if(!h) return; if(!W44.lv){ h.style.display='none'; return; } h.style.display='block'; var left=Math.max(0,Math.ceil(W44.need-W44.cool)); h.innerHTML='★'.repeat(W44.lv)+'<span style="opacity:.3">'+'★'.repeat(5-W44.lv)+'</span><small>'+(W44.cool>0.5?'躲起來… 再 '+left+' 秒降低通緝':'警方正在追捕你')+'</small>'; h.classList.toggle('cool',W44.cool>0.5); }
/* 犯罪行為：開槍傷人、殺人、殺警、撞人、在警察面前開槍 */
var _npcHit44=npcHit; npcHit=function(v,dmg,part,dir,pt,src){ var was=v.dead; _npcHit44(v,dmg,part,dir,pt,src); if(src!=='player'||was) return;
  if(v.g44==='rival'){ if(copDuty44()){ G38.merit=(G38.merit||0)+(v.dead?15:3); try{ copPromo(); }catch(e){} return; } if(W44.cops.length||witness44(v.x,v.z,30)>2) wanted44(v.dead?1:0,'街頭開槍',v.x,v.z); return; }
  if(v.g44==='ally') return; var cop=v.prof==='police'||v.g44==='cop'; if(cop) wanted44(v.dead?2:1,v.dead?'殺害警察':'攻擊警察',v.x,v.z); else wanted44(v.dead?2:1,v.dead?'殺人':'持槍傷人',v.x,v.z); panic44(v.x,v.z,40); };
var _shootP44=shootPistol; shootPistol=function(muzzle,A){ var r=_shootP44(muzzle,A); try{ var P=PP(); panic44(P.x,P.z,38); var cop=vills.some(function(v){ return !v.dead&&(v.prof==='police'||v.g44==='cop')&&Math.hypot(v.x-P.x,v.z-P.z)<35; }); if(cop&&!copDuty44()&&!GW44.on&&!G38.gunLic44) wanted44(1,'在警察面前開槍'); }catch(e){ bkgErr(e,'shoot44'); } return r; };
var _explode44=explode; explode=function(x,y,z,R,opt){ var r=_explode44(x,y,z,R,opt); if(!netApplying&&!(opt&&opt.remote)){ try{ panic44(x,z,R*6+30); var P=PP(); if(Math.hypot(P.x-x,P.z-z)<120&&witness44(x,z,60)) wanted44(R>6?2:1,'製造爆炸',x,z); }catch(e){ bkgErr(e,'boom44'); } } return r; };
/* 警察（步行）：依星數增派；近距離開槍；貼身又不動就被逮捕 */
function copSpawn44(){ var P=PP(), a=Math.random()*Math.PI*2, d=38+Math.random()*14, x=P.x+Math.cos(a)*d, z=P.z+Math.sin(a)*d, y=groundAt(x,z,P.y+30); if(Math.abs(y-P.y)>18) return;
  var v=addVill('police',x,y,z,{keep:true,name:W44.lv>=4?'特勤隊員':'員警'}); if(!v) return; v.g44='cop'; v.noTalk=true; v.hp=v.max43=W44.lv>=4?90:W44.lv>=3?60:40; v.swat=W44.lv>=4; if(v.swat) v.obj.traverse(function(o){ if(o.isMesh&&o.material&&o.material.color&&o.userData.part!=='skin'){ o.material=o.material.clone(); o.material.color.multiplyScalar(0.35); } }); W44.cops.push(v); }
function copAI44(v,dt){ var P=S.driving&&veh?veh.pos:hero.pos;
  if(v.g44==='cop0'||(!W44.lv&&!GW44.on)){ v.leaveT=(v.leaveT||0)+dt; if(v.leaveT>25||Math.hypot(P.x-v.x,P.z-v.z)>90){ v.keep=false; v.g44=null; } return null; }
  var tgt=null, td=1e9; if(!copDuty44()&&!hero.dead){ tgt={x:P.x,y:P.y,z:P.z,player:1}; td=Math.hypot(P.x-v.x,P.z-v.z); }
  vills.forEach(function(w){ if(w.g44==='rival'&&!w.dead){ var d=Math.hypot(w.x-v.x,w.z-v.z); if(d<td){ td=d; tgt={x:w.x,y:w.y,z:w.z,v:w}; } } });
  if(!tgt) return null; if(td<45) W44.seen=clock;
  if(tgt.player&&td<3.2&&S.walking&&!S.driving){ W44.busT+=dt; if(W44.busT>2.2) busted44(); }
  if(td>(v.swat?26:22)){ unstuck44(v,tgt.x,tgt.z,dt); return {x:tgt.x,z:tgt.z,sp:v.swat?6.5:5.5}; }
  v.shootT=(v.shootT===undefined?Math.random():v.shootT)-dt; if(v.shootT<=0){ v.shootT=(v.swat?0.55:1.1)+Math.random()*0.5; v.yaw=Math.atan2(tgt.x-v.x,tgt.z-v.z); npcShoot(v,tgt,(v.swat?4:3)+W44.lv*0.5,0.42+W44.lv*0.06,tgt.v||null); if(Math.random()<0.15) villSay(v,tgt.player?['警察！不許動！','放下武器！','嫌犯在這裡！'][Math.floor(Math.random()*3)]:'全部趴下！'); }
  if(tgt.player&&td<6&&!S.driving) return {x:tgt.x,z:tgt.z,sp:3};
  return {yaw:Math.atan2(tgt.x-v.x,tgt.z-v.z)}; }
function busted44(){ var lv=W44.lv; W44.busT=0; var fine=lv*20000; wanted44Clear(true); gw44End(false,true); banner44('\uD83D\uDE94 被逮捕了','通緝 '+lv+' 星：罰款 '+fm(fine)+'，拘留 '+(lv*20)+' 秒','#4aa8ff'); try{ payAny(Math.min(fine,(CAR.money||0)+G38.dirty),'通緝罰款'); }catch(e){} arrest40('通緝 '+lv+' 星被捕',lv*20); }
function wanted44Tick(dt){ if(!W44.lv){ W44.busT=0; wanted44Hud(); return; } var P=PP();
  W44.cops=W44.cops.filter(function(v){ return !v.dead&&vills.indexOf(v)>=0&&v.g44==='cop'; });
  var want=[0,2,3,5,7,9][W44.lv]; W44.spT-=dt; if(W44.spT<=0&&W44.cops.length<want){ W44.spT=2.5; copSpawn44(); }
  if(W44.lv>=2&&S.driving&&!SW40.chase) chase40('通緝 '+W44.lv+' 星');
  var near=W44.cops.some(function(v){ return Math.hypot(v.x-P.x,v.z-P.z)<45; })||(SW40.chase&&SW40.chase.cars.some(function(k){ return Math.hypot(k.g.position.x-P.x,k.g.position.z-P.z)<60; }));
  if(near) W44.seen=clock; W44.need=10+W44.lv*5; W44.cool=clock-W44.seen>3?clock-W44.seen-3:0;
  if(W44.cool>=W44.need){ W44.lv--; W44.seen=clock; W44.cool=0; if(W44.lv<=0){ wanted44Clear(true); toast('\uD83D\uDE2E\u200D\uD83D\uDCA8 甩掉警方，通緝解除了'); } else toast('⭐ 通緝降為 '+W44.lv+' 星'); }
  if(W44.busT>0&&!W44.cops.some(function(v){ return Math.hypot(v.x-hero.pos.x,v.z-hero.pos.z)<3.2; })) W44.busT=Math.max(0,W44.busT-dt*2);
  W44.flash+=dt; if(W44.flash>0.5){ W44.flash=0; wanted44Hud(); } }
/* 原本「警車追上就逮捕」的結果也會清掉通緝 */
var _chaseEnd44=chaseEnd40; chaseEnd40=function(esc){ _chaseEnd44(esc); if(!esc) wanted44Clear(true); else if(W44.lv) { W44.lv=Math.max(0,W44.lv-1); wanted44Hud(); } };
/* 追人時卡住（地形、樹、台階）就往目標方向跳一小步 */
function unstuck44(v,tx,tz,dt){ var m=Math.hypot(v.x-(v.lx44||0),v.z-(v.lz44||0)); if(m<0.05) v.st44=(v.st44||0)+dt; else v.st44=0; v.lx44=v.x; v.lz44=v.z;
  if(v.st44>1.2){ v.st44=0; var a=Math.atan2(tx-v.x,tz-v.z), nx=v.x+Math.sin(a)*2.5, nz=v.z+Math.cos(a)*2.5, ny=groundAt(nx,nz,v.y+6); if(Math.abs(ny-v.y)<7){ v.x=nx; v.z=nz; v.y=ny; v.obj.position.set(nx,ny,nz); } } }
/* ---------- 街頭火拚 ---------- */
var GW44={on:false,t:0,rival:'',allies:[],foes:[],x:0,z:0,cop:false,ev:0,evT:180+Math.random()*240};
function gwRivalName44(){ var g=gang(), L=GNAMES39.filter(function(n){ return !g||n!==g.nm; }); return L[Math.floor(Math.random()*L.length)]; }
function gwSpawnPt44(P,dmin,dmax){ for(var k=0;k<14;k++){ var a=Math.random()*Math.PI*2, d=dmin+Math.random()*(dmax-dmin), x=P.x+Math.cos(a)*d, z=P.z+Math.sin(a)*d, y=groundAt(x,z,P.y+30); if(Math.abs(y-P.y)<12) return {x:x,y:y,z:z}; } return {x:P.x+dmin,y:P.y,z:P.z}; }
function gwNpc44(team,x,y,z,name,col){ var v=addVill(team==='ally'?'worker':'mechanic',x+(Math.random()-0.5)*4,y,z+(Math.random()-0.5)*4,{keep:true,name:name}); if(!v) return null; v.g44=team; v.noTalk=true; v.hp=v.max43=team==='rival'?45:55;
  var cap=new T.Mesh(new T.BoxGeometry(1.15,0.32,1.15),SM({color:col,emissive:col,emissiveIntensity:0.35})); cap.position.y=4.05; v.obj.add(cap); var band=new T.Mesh(new T.BoxGeometry(0.5,0.25,0.5),SM({color:col})); band.position.set(0.75,2.6,0); v.obj.add(band); return v; }
function gw44Start(opt){ if(GW44.on){ toast('火拚還在進行中'); return; } if(!gameOn()||!S.walking&&!S.driving){ toast('要先進入角色模式（走路或開車）'); return; } opt=opt||{}; var P=PP(), g=gang();
  GW44.on=true; GW44.t=0; GW44.cop=!!opt.cop; GW44.rival=opt.rival||gwRivalName44(); GW44.allies=[]; GW44.foes=[];
  var nF=opt.n||Math.min(12,4+(g?g.r:1)), c=gwSpawnPt44(P,30,42); GW44.x=c.x; GW44.z=c.z;
  for(var i=0;i<nF;i++){ var v=gwNpc44('rival',c.x,c.y,c.z,GW44.rival+'打手',0xc0262a); if(v){ v.smg=Math.random()<0.3; GW44.foes.push(v); } }
  if(opt.cop){ for(var j=0;j<3;j++){ var cp=gwSpawnPt44(P,6,12), cv=addVill('police',cp.x,cp.y,cp.z,{keep:true,name:'支援員警'}); if(cv){ cv.g44='cop'; cv.noTalk=true; cv.hp=cv.max43=60; GW44.allies.push(cv); W44.cops.push(cv); } } }
  else if(g){ var nA=Math.min(8,Math.max(1,G38.crew||1)); for(var k=0;k<nA;k++){ var ap=gwSpawnPt44(P,4,8), a=gwNpc44('ally',ap.x,ap.y,ap.z,g.nm+'兄弟',0x1f4fd0); if(a) GW44.allies.push(a); } }
  navTarget={n:'⚔ '+GW44.rival,x:c.x,y:c.y,z:c.z}; banner44('⚔ 街頭火拚','對手：'+GW44.rival+'（'+nF+' 人）'+(opt.cop?'　你是警方，把他們全部制伏':''),'#ff5a3a'); siren(); }
function gwAI44(v,dt){ var P=S.driving&&veh?veh.pos:hero.pos, foes=[];
  if(v.g44==='rival'){ if(!hero.dead) foes.push({x:P.x,y:P.y,z:P.z,player:1}); vills.forEach(function(w){ if(!w.dead&&(w.g44==='ally'||w.g44==='cop')) foes.push({x:w.x,y:w.y,z:w.z,v:w}); }); }
  else if(v.g44==='ally'){ vills.forEach(function(w){ if(!w.dead&&w.g44==='rival') foes.push({x:w.x,y:w.y,z:w.z,v:w}); }); }
  var best=null, bd=1e9; foes.forEach(function(f){ var d=Math.hypot(f.x-v.x,f.z-v.z); if(d<bd){ bd=d; best=f; } });
  if(v.g44==='ally'&&(!best||bd>60)){ var fd=Math.hypot(P.x-v.x,P.z-v.z); if(fd>70){ v.x=P.x-3; v.z=P.z-3; v.y=groundAt(v.x,v.z,P.y+6); } if(fd>5){ unstuck44(v,P.x,P.z,dt); return {x:P.x+(v.id%3-1)*3,z:P.z+(v.id%2?3:-3),sp:fd>14?7:4.5}; } return {yaw:Math.atan2(P.x-v.x,P.z-v.z)}; }
  if(!best) return null;
  if(bd>(v.smg?18:26)){ unstuck44(v,best.x,best.z,dt); return {x:best.x+(v.id%5-2)*2,z:best.z+(v.id%3-1)*2,sp:5.5}; }
  v.shootT=(v.shootT===undefined?Math.random()*1.2:v.shootT)-dt; if(v.shootT<=0){ v.shootT=v.smg?0.35+Math.random()*0.3:0.9+Math.random()*0.7; v.yaw=Math.atan2(best.x-v.x,best.z-v.z); npcShoot(v,best,v.g44==='ally'?6:(v.smg?2:3),best.player?0.4:0.55,best.v||null); if(Math.random()<0.08) villSay(v,v.g44==='rival'?['敢踩我們地盤？','給我上！','砍死他！'][Math.floor(Math.random()*3)]:['大哥小心！','掩護我！','衝啊！'][Math.floor(Math.random()*3)]); }
  /* 被打的時候找掩護：往側邊移動一點 */
  if(v.hurt>0&&Math.random()<0.4){ var s=v.id%2?1:-1, a=Math.atan2(best.x-v.x,best.z-v.z)+s*Math.PI/2; return {x:v.x+Math.sin(a)*3,z:v.z+Math.cos(a)*3,sp:5}; }
  return {yaw:Math.atan2(best.x-v.x,best.z-v.z)}; }
function gw44Tick(dt){ GW44.ev-=dt; if(!GW44.on){ gw44Random(dt); return; } GW44.t+=dt; var alive=GW44.foes.filter(function(v){ return !v.dead&&vills.indexOf(v)>=0; });
  if(!alive.length){ gw44End(true); return; } var P=PP(); if(Math.hypot(P.x-GW44.x,P.z-GW44.z)>200&&GW44.t>20){ gw44End(false); return; }
  if(W44.lv<1&&!GW44.cop&&GW44.t>6&&witness44(GW44.x,GW44.z,70)>1) wanted44(1,'街頭火拚',GW44.x,GW44.z);
  if(GW44.t>40&&!GW44.cop&&W44.lv<2&&Math.random()<dt*0.05) wanted44(1,'火拚持續擴大'); }
function gw44End(win,quiet){ if(!GW44.on) return; GW44.on=false; navTarget=null; var g=gang();
  GW44.foes.concat(GW44.allies).forEach(function(v){ if(!v.dead){ v.keep=false; v.g44=v.g44==='cop'?'cop0':null; v.panic=6; } });
  if(quiet) return;
  if(win){ G38.gw44=(G38.gw44||0)+1; if(GW44.cop){ var m=60+GW44.foes.length*10; G38.merit=(G38.merit||0)+m; try{ copPromo(); }catch(e){} gainClean(30000+GW44.foes.length*8000,'平息街頭火拚獎金'); banner44('\uD83C\uDFC5 火拚平息','功績 +'+m,'#4aa8ff'); }
    else { var cash=Math.round((60000+GW44.foes.length*15000)*(1+(g?g.r*0.5:0))); gainDirty(cash,'贏得火拚：'+GW44.rival+' 的地盤收入'); if(g){ gJh(30+GW44.foes.length*4); if(g.turf.length<12&&Math.random()<0.6){ var P=PP(), L=nearestTowns(P.x,P.z,1)[0]; if(L&&g.turf.indexOf(L.c.name)<0){ g.turf.push(L.c.name); toast('\uD83D\uDEA9 拿下 '+L.c.name+' 的地盤'); } } } banner44('\uD83C\uDFC6 火拚勝利',GW44.rival+' 被打跑了，黑錢 +'+fm(cash),'#ffd23a'); }
    achCheck(); g38Save(); }
  else toast('\uD83C\uDFC3 火拚結束：'+GW44.rival+' 沒有被打跑'); }
/* 隨機事件：在道上的人偶爾被尋仇；值勤警察會接到火拚報案 */
function gw44Random(dt){ if(GW44.ev>0||!gameOn()||!S.walking&&!S.driving||inJail()) return; GW44.ev=(typeof MODE44!=='undefined'&&MODE44.k==='cops'?120:300)+Math.random()*240;
  var g=gang(); if(g&&Math.random()<0.5){ choice('⚠ 有人來尋仇',gwRivalName44()+' 的人在附近堵你，兄弟們已經到了。',[{l:'⚔ 迎戰',fn:function(){ gw44Start(); }},{l:'\uD83C\uDFC3 先避一避（江湖地位 -10）',fn:function(){ gJh(-10); }}]); }
  else if(copDuty44()&&Math.random()<0.6){ choice('\uD83D\uDCFB 勤務中心呼叫','附近發生幫派火拚，請求支援！',[{l:'\uD83D\uDE93 前往處理',fn:function(){ gw44Start({cop:true,n:5+Math.floor(Math.random()*4)}); }},{l:'稍後',fn:function(){}}]); } }
/* NPC 行為：通緝的警察、火拚雙方 */
var _npcO44=npcOverride; npcOverride=function(v,dt,dHero){ var r=_npcO44(v,dt,dHero); if(v.dead) return r; try{
  if(v.g44==='cop'||v.g44==='cop0') return copAI44(v,dt)||r; if(v.g44==='rival'||v.g44==='ally') return gwAI44(v,dt)||r;
  if(!v.sol) return civAI44(v,dt)||r; }catch(e){ bkgErr(e,'npc44'); } return r; };
/* ---------- 更聰明的行人：會閃車、聽到槍聲逃跑、被槍指著會舉手 ---------- */
function panic44(x,z,r){ vills.forEach(function(v){ if(v.dead||v.g44||v.sol||v.prof==='police') return; if(Math.hypot(v.x-x,v.z-z)<r){ v.panic=Math.max(v.panic||0,6+Math.random()*4); v.panicFrom=[x,z]; if(Math.random()<0.12) villSay(v,['救命啊！','有人開槍！','快跑！','報警！'][Math.floor(Math.random()*4)]); } });
  ai.forEach(function(c){ var p=c.g.position; if(Math.hypot(p.x-x,p.z-z)<r){ c.flee44=6; } }); }
function civAI44(v,dt){ if(v.dodge44>0){ v.dodge44-=dt; return {x:v.dx44,z:v.dz44,sp:7}; }
  /* 車子衝過來就跳開 */
  var cars=[]; ai.forEach(function(c){ if(c.sp>2) cars.push({p:c.g.position,a:c.ang,sp:c.sp}); }); if(veh&&Math.abs(veh.speed)>3) cars.push({p:veh.pos,a:veh.yaw+veh.h0+(veh.speed<0?Math.PI:0),sp:Math.abs(veh.speed)});
  for(var i=0;i<cars.length;i++){ var c=cars[i], dx=v.x-c.p.x, dz=v.z-c.p.z, d=Math.hypot(dx,dz); if(d>4+c.sp*0.9) continue; var fx=Math.sin(c.a), fz=Math.cos(c.a), fw=dx*fx+dz*fz, lt=dx*fz-dz*fx; if(fw>0&&Math.abs(lt)<2.6){ var s=lt>=0?1:-1; v.dodge44=0.8; v.dx44=v.x+fz*s*4; v.dz44=v.z-fx*s*4; if(Math.random()<0.4) villSay(v,['小心！','喂！看路啊！','哇！'][Math.floor(Math.random()*3)]); return {x:v.dx44,z:v.dz44,sp:7}; } }
  /* 被槍指著：舉手不動 */
  if(S.walking&&S.aim&&S.weapon==='pistol'){ var dx2=v.x-hero.pos.x, dz2=v.z-hero.pos.z, d2=Math.hypot(dx2,dz2); if(d2<16){ var a=hero.yaw+Math.PI, ax=Math.sin(a), az=Math.cos(a); if((dx2*ax+dz2*az)/d2>0.9){ var u=v.obj.userData; if(u.armL){ u.armL.rotation.x=-2.8; u.armR.rotation.x=-2.8; } if(!v.hu44){ v.hu44=1; villSay(v,['別開槍！','錢都給你！','我什麼都沒看到！'][Math.floor(Math.random()*3)]); } return {stop:true}; } } }
  if(v.hu44){ v.hu44=0; var u2=v.obj.userData; if(u2.armL){ u2.armL.rotation.x=0; u2.armR.rotation.x=0; } }
  return null; }
/* ---------- 更聰明的車流：受驚加速逃離、被擋住會按喇叭、讓行人 ---------- */
var _aiUpd44=aiUpdate; aiUpdate=function(dt){ var keep=[]; ai.forEach(function(c){ if(c.flee44>0){ c.flee44-=dt; if(!c.vm44) c.vm44=c.vmax||9; c.vmax=c.vm44*1.6; c.speeder=1; keep.push(c); } else if(c.vm44){ c.vmax=c.vm44; c.vm44=0; c.speeder=0; } }); _aiUpd44(dt);
  ai.forEach(function(c){ if(c.sp<0.3&&!c.plan){ c.wait44=(c.wait44||0)+dt; var p=c.g.position, P=S.driving&&veh?veh.pos:hero.pos; if(c.wait44>3&&Math.hypot(P.x-p.x,P.z-p.z)<12&&(S.walking||S.driving)){ c.wait44=-6; if(Math.hypot(P.x-p.x,P.z-p.z)<20){ horn(); popText44(p,['叭叭！','讓一下！','快點啦！'][Math.floor(Math.random()*3)]); } } } else c.wait44=0; }); };
function popText44(p,t){ try{ var s=m37label(t,'#ffffff'); s.scale.set(5,1.1,1); s.position.set(p.x,p.y+5,p.z); scene.add(s); setTimeout(function(){ scene.remove(s); if(s.material.map) s.material.map.dispose(); s.material.dispose(); },1600); }catch(e){ bkgErr(e,'pop44'); } }
/* ---------- 每幀更新 ---------- */
var _wu44=workUpdate; workUpdate=function(dt){ _wu44(dt); if(!gameOn()) return; try{ wanted44Tick(dt); gw44Tick(dt); }catch(e){ bkgErr(e,'v44 tick'); } };
/* 進入角色模式後才顯示戰鬥生命值（受傷時才出現） */
var _pvpHud44=pvpHud43; pvpHud43=function(){ _pvpHud44(); var h=PVP43.hudEl, show=(typeof netOn==='function'&&netOn())||W44.lv>0||GW44.on||PVP43.hp<100; if(S.mode==='survival') show=false; h.style.display=show&&S.walking?'block':'none'; if(show) h.firstChild.textContent='❤ '+Math.max(0,Math.ceil(PVP43.hp))+' / 100'+(CMB44.armor>0?'　\uD83D\uDEE1 '+Math.ceil(CMB44.armor):''); };
var _m37label44=m37label; m37label=function(t,c){ return _m37label44(t,c||'#ffffff'); };

/* ================= v44 實體店面：槍械行、當鋪、夜店、便利商店、警察局（政府中心附近的街廓） ================= */
ACC.signGun44=signMat39('槍械行 GUN SHOP','#141414','#ff6a3a'); ACC.signPawn44=signMat39('大發當鋪','#2a1a05','#ffd36a'); ACC.signClub44=signMat39('NEON 夜店','#14002a','#ff4fd8','#33e1ff');
ACC.signConv44=signMat39('24H 便利商店','#ffffff','#0a8a3a','#ff6a00'); ACC.signCop44=signMat39('警察局 POLICE','#0a2a6a','#ffffff');
function shopModel44(o){ return function(){ var p=[], W=o.w, Dd=o.d, H=o.h; p.push([bx(W,0.3,Dd,0,0.15,0),5]); p.push([bx(W-0.4,H,Dd-0.6,0,H/2+0.3,-0.3),1]);
  p.push([bx(W-1.6,H*0.5,0.06,0,H*0.3+0.3,Dd/2-0.58),3]); p.push([bx(2.2,H*0.55,0.12,0,H*0.28+0.3,Dd/2-0.5),2]);
  p.push([bx(W*0.75,1.5,0.14,0,H*0.72+0.3,Dd/2-0.5),4]); p.push([bx(W,0.3,2.2,0,H*0.58+0.3,Dd/2+0.6),6]); p.push([bx(W,0.4,Dd,0,H+0.5,-0.3),2]);
  if(o.extra) o.extra(p,W,Dd,H); return {parts:p}; }; }
D('GUNSHOP44','槍械行 12×10','fact',12,10,22,shopModel44({w:12,d:10,h:7,extra:function(p,W,D){ p.push([bx(0.4,3,0.4,-W/2+1,1.8,D/2+0.2),2]); p.push([bx(0.4,3,0.4,W/2-1,1.8,D/2+0.2),2]); }}),{acc:[SM({color:0x3a3d42,roughness:0.8}),ACC.dark,ACC.glass,ACC.signGun44,SM({color:0x55585e}),SM({color:0xc0392b})],dc:0,store:'gun44',uvk:[4]});
D('PAWN44','大發當鋪 10×10','fact',10,10,20,shopModel44({w:10,d:10,h:6}),{acc:[SM({color:0x6b4a2a,roughness:0.8}),ACC.gold,ACC.glass,ACC.signPawn44,SM({color:0x4a3018}),SM({color:0x8a1f1f})],dc:0,store:'pawn44',uvk:[4]});
D('CLUB44','NEON 夜店 14×12','fact',14,12,24,shopModel44({w:14,d:12,h:8,extra:function(p,W,D,H){ for(var i=0;i<5;i++) p.push([bx(0.2,H-1,0.2,-W/2+1.5+i*2.7,H/2,D/2-0.45),7]); }}),{acc:[SM({color:0x140a24,roughness:0.5}),ACC.neonP,ACC.blackG,ACC.signClub44,SM({color:0x2a1040}),SM({color:0x6a00a0,emissive:0x400060}),ACC.neonB],dc:0,store:'club44',uvk:[4]});
D('CONV44','24H 便利商店 12×8','fact',12,8,18,shopModel44({w:12,d:8,h:5.6}),{acc:[SM({color:0xf2f2ee}),SM({color:0x0a8a3a}),ACC.glass,ACC.signConv44,SM({color:0xffffff}),SM({color:0xff6a00})],dc:0,store:'conv44',uvk:[4]});
D('POLICE44','警察局 16×12','fact',16,12,30,shopModel44({w:16,d:12,h:9,extra:function(p,W,D,H){ p.push([bx(1.2,0.6,0.6,-2,H+1.1,0),7]); p.push([bx(1.2,0.6,0.6,2,H+1.1,0),8]); p.push([cyl(0.12,0.12,6,6,W/2-1,3,D/2+1.2),2]); }}),{acc:[SM({color:0xdfe6ef}),SM({color:0x1a3a7a}),ACC.glass,ACC.signCop44,SM({color:0x24447a}),SM({color:0x1a3a7a}),ACC.redglow,SM({color:0x2a6aff,emissive:0x1040ff,emissiveIntensity:1.4})],dc:0,store:'police44',uvk:[4]});
['GUNSHOP44','PAWN44','CLUB44','CONV44','POLICE44'].forEach(function(id){ DEF[id].noCat=1; });
STORENAME.gun44='\uD83D\uDD2B 槍械行'; STORENAME.pawn44='\uD83D\uDC8D 大發當鋪'; STORENAME.club44='\uD83E\uDEA9 NEON 夜店'; STORENAME.conv44='\uD83C\uDFEA 24H 便利商店'; STORENAME.police44='\uD83D\uDE93 警察局';
/* 城鎮產生時，在政府中心旁再放一個商店街廓、一個警察局街廓 */
function shopBlocks44(c){ var m=Math.floor((c.N-1)/2); return {st:[Math.min(c.N-1,m+1),Math.max(0,m-1)],pd:[Math.max(0,m-1),Math.max(0,m-1)]}; }
var _townBlock44=townBlock; townBlock=function(c,bi,bj){ if(c.N>=3){ var B=shopBlocks44(c), gb=govBlock(c), L=luxBlocks(c); [B.st,B.pd].forEach(function(b){ if(bi===b[0]&&bj===b[1]&&!(bi===gb[0]&&bj===gb[1])&&!(b[0]===L.mall[0]&&b[1]===L.mall[1])&&!(b[0]===L.cas[0]&&b[1]===L.cas[1])){ c.bl=c.bl||{}; var key='b'+bi+','+bj; if(!c.bl[key]) c.bl[key]={kind:'gov',bs:[]}; } }); } return _townBlock44(c,bi,bj); };
var _townSpawn44=townSpawn; townSpawn=function(ch){ _townSpawn44(ch); try{ var ox=ch.cx*CH, oz=ch.cz*CH, c=null; [[0,0],[15,0],[0,15],[15,15],[8,8]].forEach(function(o){ var t=townAt(ox+o[0],oz+o[1]); if(t&&t.d===0) c=t.c; }); if(!c||c.N<3) return;
    var B=shopBlocks44(c), gb=govBlock(c), L=luxBlocks(c), Y=Math.round((c.h+1)*VH/PH);
    function put(id,blk,list){ if(blk[0]===gb[0]&&blk[1]===gb[1]) return; if(blk[0]===L.mall[0]&&blk[1]===L.mall[1]||blk[0]===L.cas[0]&&blk[1]===L.cas[1]) return; var o=blkOrigin(c,blk), vx=Math.floor(o.x/VS), vz=Math.floor(o.z/VS); if(vx<ox||vx>=ox+CH||vz<oz||vz>=oz+CH) return; if(townDone.has(id)) return; townDone.add(id); list.forEach(function(q){ addPiece({t:q[0],x:o.x+q[1],y:Y,z:o.z+q[2],r:0,c:0,m:0},true); }); }
    put('ST44'+c.i+','+c.j,B.st,[['GUNSHOP44',0,1],['PAWN44',16,1],['CONV44',0,16],['CLUB44',14,14]]); put('PD44'+c.i+','+c.j,B.pd,[['POLICE44',4,4]]); }catch(e){ bkgErr(e,'shop44 spawn'); } };
/* ---------- 店內面板 ---------- */
var SHOP44={k:'',msg:''};
(function(){ var st=document.createElement('style'); st.textContent='#bkg-root .bkg-shop44{position:absolute;inset:6% 4%;z-index:64;max-width:560px;margin:0 auto;display:none;flex-direction:column;background:#120c22;color:#fff;border:1px solid #6b4cff;border-radius:16px;box-shadow:0 0 30px rgba(255,79,216,.3);font:14px system-ui,sans-serif}#bkg-root .bkg-shop44.open{display:flex}#bkg-root .bkg-shop44 .hd{display:flex;align-items:center;padding:10px 12px;border-bottom:1px solid #2c2450}#bkg-root .bkg-shop44 .hd b{flex:1;font-size:17px}#bkg-root .bkg-shop44 .bd{overflow:auto;padding:10px 12px}#bkg-root .bkg-shop44 .it{display:flex;align-items:center;gap:8px;padding:8px;border:1px solid #2c2450;border-radius:12px;margin:6px 0}#bkg-root .bkg-shop44 .it span{flex:1}#bkg-root .bkg-shop44 .it small{opacity:.7}#bkg-root .bkg-shop44 button{border:0;border-radius:10px;padding:7px 12px;background:#ff4fd8;color:#fff;font-weight:bold;cursor:pointer}#bkg-root .bkg-shop44 button.g{background:#3a3466}#bkg-root .bkg-shop44 .msg{min-height:18px;color:#ffd6f5;font-size:13px;margin-top:6px}'; root.appendChild(st);
  var b=document.createElement('div'); b.className='bkg-shop44'; root.appendChild(b); b.addEventListener('click',function(e){ e.stopPropagation(); var t=e.target.closest('[data-s44]'); if(t) shop44Act(t.dataset.s44); }); ['pointerdown','keydown','wheel'].forEach(function(ev){ b.addEventListener(ev,function(e){ e.stopPropagation(); }); }); })();
var _luxOpen44=luxOpen; luxOpen=function(tab){ if(tab&&/44$/.test(tab)){ shop44Open(tab); return; } return _luxOpen44(tab); };
function shop44Open(k){ SHOP44.k=k; SHOP44.msg=''; $('.bkg-shop44').classList.add('open'); if(document.pointerLockElement) document.exitPointerLock(); shop44Render(); }
function money44(){ return '\uD83D\uDCB5 現金 '+fm(CAR.money||0)+(G38.dirty>0?'　\uD83E\uDDE7 黑錢 '+fm(G38.dirty):''); }
function it44(t,sub,act,btn,cls){ return '<div class="it"><span>'+t+'<br><small>'+sub+'</small></span><button data-s44="'+act+'"'+(cls?' class="'+cls+'"':'')+'>'+btn+'</button></div>'; }
var GUNUP44=[0,50000,150000,400000], GUNP44={pistol:8000,smg:20000,rifle:35000,shotgun:15000,sniper:45000};
function gunPrice44(G){ return GUNP44[G.id]||Math.round(10000+G.dmg*2000); }
function shop44Render(){ var b=$('.bkg-shop44'); if(!b.classList.contains('open')) return; var k=SHOP44.k, h='', g=gang();
  if(k==='gun44'){ h+=it44('\uD83D\uDEE1 防彈背心','擋下 70% 傷害，共 100 點（目前 '+Math.ceil(CMB44.armor)+'）','armor','B$15,000');
    h+=it44('\uD83E\uDE79 急救包','立刻回復 60 生命值','med','B$3,000');
    var lv=G38.gunUp44||0; h+=lv<3?it44('\uD83D\uDD27 槍械改裝 Lv.'+(lv+1),'所有槍的傷害 +'+((lv+1)*20)+'%','gunup',fm(GUNUP44[lv+1])):it44('\uD83D\uDD27 槍械改裝','已改到最高級（傷害 +60%）','none','滿級','g');
    if(S.mode==='survival') GUNS.forEach(function(G,i){ if(i>0) h+=it44(G.ico+' '+G.n,'傷害 '+Math.round(G.dmg)+'・射程 '+G.range,'gun:'+G.id,fm(gunPrice44(G))); });
    else h+='<div style="opacity:.75;font-size:12px;margin:6px 0">沙盒模式所有槍都能用（按 \uD83D\uDD01 切換），生存模式才需要在這裡買槍。</div>';
    if(g&&g.r>=2) h+=it44('\uD83E\uDDE8 黑市：火箭筒彈藥 ×5','只賣給道上的人，用黑錢付','rocket','黑錢 B$60,000');
    h+=it44('\uD83E\uDEAA 合法持槍證','有持槍證在街上拿槍，警察比較不會找你麻煩（通緝門檻提高）','lic',G38.gunLic44?'已持有':'B$80,000',G38.gunLic44?'g':''); }
  else if(k==='pawn44'){ var L=lux(), items=ITEMS39.filter(function(it){ return (L.items[it.k]||0)>0; });
    h+=it44('\uD83D\uDCB1 銷贓（黑錢換現金）','手續費 35%，不會留下紀錄；每次最多 B$500 萬','fence',G38.dirty>0?'換 '+fm(Math.min(G38.dirty,5000000)):'沒有黑錢',G38.dirty>0?'':'g');
    items.forEach(function(it){ h+=it44(it.n,'你有 '+L.items[it.k]+' 件，當鋪收購價 55%','sellit:'+it.k,'賣 '+fm(Math.round(it.p*0.55))); });
    if(!items.length) h+='<div style="opacity:.7;font-size:12px;margin:6px 0">身上沒有精品可以典當（精品在精品百貨買）。</div>';
    h+=it44('\uD83D\uDCB3 典當借款','借 B$20 萬，5 分鐘內要還 B$26 萬（沒還會被討債）',G38.loan44?'repay':'loan',G38.loan44?'還款 '+fm(G38.loan44.v):'借錢'); }
  else if(k==='club44'){ h+=it44('\uD83C\uDF78 喝一杯','回復 30 生命值、心情變好','drink','B$800');
    h+=it44('\uD83E\uDD42 開 VIP 包廂','身價和名氣上升，結交人脈','vip','B$300,000');
    h+=g?it44('\uD83E\uDD1D 招募小弟','小弟越多，收入越高、火拚帶的人越多（目前 '+(G38.crew||0)+' 人）','crew','黑錢 B$30,000'):it44('\uD83E\uDD1D 認識道上的人','在這裡可以拜碼頭加入幫派','join','拜碼頭 B$20,000');
    h+=it44('\uD83D\uDC42 打聽消息','打聽敵對幫派的據點，主動去火拚','intel','B$10,000');
    h+=it44('\uD83D\uDC83 跳舞','純粹放鬆一下','dance','免費','g'); }
  else if(k==='conv44'){ h+=it44('\uD83E\uDD64 能量飲料','回復 20 生命值','eat:20:60','B$60'); h+=it44('\uD83C\uDF71 便當','回復 50 生命值','eat:50:120','B$120'); h+=it44('\uD83C\uDF59 飯糰','回復 10 生命值','eat:10:35','B$35');
    h+=it44('\uD83C\uDFAB 刮刮樂','頭獎 B$200 萬','lotto','B$200'); h+=it44('\uD83D\uDCF0 買報紙','看看今天的新聞','news','B$20','g'); }
  else if(k==='police44'){ var lv=W44.lv; h+=lv?it44('\uD83D\uDE4B 自首','通緝 '+lv+' 星：繳罰款 '+fm(lv*10000)+' 就不用坐牢','surrender','自首'):'<div class="it"><span>✅ 你目前沒有被通緝</span></div>';
    if(lv&&g&&g.r>=3) h+=it44('\uD83E\uDD2B 打點關係','用黑錢讓這件事「消失」','bribe','黑錢 '+fm(lv*40000));
    h+=G38.cop?it44('\uD83D\uDC6E 我的警職：'+COP38[G38.cop.r].n,'功績 '+Math.round(G38.merit||0)+(COP38[G38.cop.r+1]?'，升「'+COP38[G38.cop.r+1].n+'」要 '+COP38[G38.cop.r+1].m:'，已是最高階'),'copui',G38.cop.duty?'下班':'上班巡邏'):it44('\uD83D\uDC6E 報考警察','加入警界，從警員一路升到國家安全局局長','copjoin','報名');
    h+=G38.cop?it44('\uD83D\uDCFB 接受火拚報案','前往處理一場幫派火拚，立功升官','copgw','出勤'):'';
    h+=it44('\uD83D\uDEA8 自己的通緝紀錄','最高曾被通緝 '+(G38.wmax44||0)+' 星；贏過 '+(G38.gw44||0)+' 場火拚','none','—','g'); }
  if(k==='club44'||k==='pawn44'){ }
  if(g&&k!=='police44') h+=it44('⚔ 發動街頭火拚','帶小弟去踩敵對幫派的地盤','gw','開戰','g');
  b.innerHTML='<div class="hd"><b>'+STORENAME[k]+'</b><button class="g" data-s44="close">✖</button></div><div class="bd"><div style="font-size:13px;opacity:.85;margin-bottom:4px">'+money44()+'</div>'+h+'<div class="msg">'+escHTML(SHOP44.msg)+'</div></div>'; }
function shop44Msg(m){ SHOP44.msg=m; toast(m); shop44Render(); }
function heal44(n){ if(S.mode==='survival'){ hero.hp=Math.min(20,hero.hp+n/5); renderStats(); } else PVP43.hp=Math.min(100,PVP43.hp+n); }
function shop44Act(a){ var p=a.split(':'), g=gang(), k=p[0];
  if(k==='close'){ $('.bkg-shop44').classList.remove('open'); return; } if(k==='none') return;
  if(k==='armor'){ if(payClean(15000,'防彈背心')){ CMB44.armor=100; shop44Msg('\uD83D\uDEE1 穿上防彈背心'); } }
  else if(k==='med'){ if(payClean(3000,'急救包')){ heal44(60); shop44Msg('\uD83E\uDE79 傷口處理好了'); } }
  else if(k==='gunup'){ var lv=G38.gunUp44||0; if(lv<3&&payClean(GUNUP44[lv+1],'槍械改裝')){ G38.gunUp44=lv+1; gunUp44Apply(); shop44Msg('\uD83D\uDD27 改裝完成：傷害 +'+(G38.gunUp44*20)+'%'); } }
  else if(k==='gun'){ var G=GUNS.find(function(q){ return q.id===p[1]; }), i=GUNS.indexOf(G); if(G&&payClean(gunPrice44(G),'購買'+G.n)){ addItem(G.item,1); renderHotbar(); shop44Msg('\uD83D\uDD2B 買了 '+G.n); } }
  else if(k==='rocket'){ if(G38.dirty>=60000){ G38.dirty-=60000; if(S.mode==='survival') addItem('rocket',5); shop44Msg('\uD83E\uDDE8 火箭彈到手（不要在警察面前用）'); gHeat(3); } else shop44Msg('黑錢不夠'); }
  else if(k==='lic'){ if(!G38.gunLic44&&payClean(80000,'持槍證')){ G38.gunLic44=1; shop44Msg('\uD83E\uDEAA 取得合法持槍證'); } }
  else if(k==='fence'){ var v=Math.min(G38.dirty,5000000); if(v>0){ G38.dirty-=v; gainClean(Math.round(v*0.65),'當鋪銷贓'); shop44Msg('\uD83D\uDCB1 '+fm(v)+' 黑錢換成 '+fm(Math.round(v*0.65))+' 現金'); } }
  else if(k==='sellit'){ var L=lux(), it=ITEMS39.find(function(q){ return q.k===p[1]; }); if(it&&L.items[it.k]>0){ L.items[it.k]--; gainClean(Math.round(it.p*0.55),'典當 '+it.n); shop44Msg('\uD83D\uDC8D 賣掉 '+it.n); } }
  else if(k==='loan'){ G38.loan44={v:260000,due:G38.clock+300}; gainClean(200000,'當鋪借款'); shop44Msg('\uD83D\uDCB3 借到 B$20 萬，5 分鐘內要還 B$26 萬'); }
  else if(k==='repay'){ if(G38.loan44&&payClean(G38.loan44.v,'還當鋪借款')){ G38.loan44=null; shop44Msg('✅ 借款還清了'); } }
  else if(k==='drink'){ if(payClean(800,'喝一杯')){ heal44(30); shop44Msg('\uD83C\uDF78 好喝！'); } }
  else if(k==='vip'){ if(payClean(300000,'VIP 包廂')){ G38.rep=Math.min(100,(G38.rep||0)+6); shop44Msg('\uD83E\uDD42 今晚全場你買單，名氣上升！'); } }
  else if(k==='crew'){ if(G38.dirty>=30000){ G38.dirty-=30000; G38.crew=(G38.crew||0)+1; shop44Msg('\uD83E\uDD1D 收了一個小弟（共 '+G38.crew+' 人）'); } else shop44Msg('黑錢不夠'); }
  else if(k==='join'){ gJoin(GNAMES39[Math.floor(Math.random()*GNAMES39.length)]); }
  else if(k==='intel'){ if(payClean(10000,'打聽消息')){ var r=gwRivalName44(); $('.bkg-shop44').classList.remove('open'); choice('\uD83D\uDC42 打聽到消息',r+' 的人今晚在附近收保護費。要去教訓他們嗎？',[{l:'⚔ 帶人過去',fn:function(){ gw44Start({rival:r}); }},{l:'先不要',fn:function(){}}]); return; } }
  else if(k==='dance'){ shop44Msg('\uD83D\uDC83 你在舞池裡跳得很開心'); }
  else if(k==='eat'){ if(payClean(+p[2],'便利商店')){ heal44(+p[1]); shop44Msg('\uD83D\uDE0B 吃飽了（+'+p[1]+'）'); } }
  else if(k==='lotto'){ if(payClean(200,'刮刮樂')){ var r2=Math.random(), win=r2<0.0008?2000000:r2<0.01?20000:r2<0.06?1000:r2<0.2?200:0; if(win) gainClean(win,'刮刮樂中獎'); shop44Msg(win?'\uD83C\uDF89 中了 '+fm(win)+'！':'\uD83D\uDE22 沒中，下次再來'); } }
  else if(k==='news'){ if(payClean(20,'報紙')){ var n=['本市警方宣布加強掃黑','名店街新開幕豪車展示中心','夜店業者抱怨生意變差','當鋪金價創新高','有民眾目擊街頭火拚'][Math.floor(Math.random()*5)]; shop44Msg('\uD83D\uDCF0 頭條：'+n); } }
  else if(k==='surrender'){ var lv2=W44.lv, fine=lv2*10000; if(payAny(fine,'自首罰款')){ wanted44Clear(true); shop44Msg('\uD83D\uDE4B 自首完成，繳了 '+fm(fine)+'，通緝解除'); G38.rec=(G38.rec||0)+1; } }
  else if(k==='bribe'){ var c=W44.lv*40000; if(G38.dirty>=c){ G38.dirty-=c; wanted44Clear(true); shop44Msg('\uD83E\uDD2B 這件事就當沒發生過'); heat(5); } else shop44Msg('黑錢不夠'); }
  else if(k==='copjoin'){ var P=PP(), L2=nearestTowns(P.x,P.z,1)[0]; copJoin(L2?L2.c.name:'本市'); }
  else if(k==='copui'){ if(G38.cop){ G38.cop.duty=!G38.cop.duty; shop44Msg(G38.cop.duty?'\uD83D\uDE93 開始巡邏，遇到火拚會接到報案':'\uD83D\uDED1 下班了'); } }
  else if(k==='copgw'){ if(!G38.cop) return; G38.cop.duty=true; $('.bkg-shop44').classList.remove('open'); gw44Start({cop:true,n:5+Math.floor(Math.random()*4)}); return; }
  else if(k==='gw'){ $('.bkg-shop44').classList.remove('open'); gw44Start(); return; }
  try{ g38Save(); carHud(); }catch(e){} shop44Render(); }
/* 槍械改裝：傷害加成 */
var GUNBASE44=GUNS.map(function(G){ return G.dmg; });
function gunUp44Apply(){ var k=1+(G38&&G38.gunUp44||0)*0.2; GUNS.forEach(function(G,i){ G.dmg=GUNBASE44[i]*k; }); }
setTimeout(function(){ try{ gunUp44Apply(); }catch(e){} },3000);
/* 當鋪借款到期沒還：被討債 */
setInterval(function(){ try{ if(!gameOn()||!G38||!G38.loan44) return; if(G38.clock>G38.loan44.due){ G38.loan44.due=G38.clock+180; G38.loan44.v=Math.round(G38.loan44.v*1.2); toast('\uD83D\uDCDE 當鋪：借款逾期，利息加 20%（現在要還 '+fm(G38.loan44.v)+'）'); if(gang()) {} else if(GW44&&!GW44.on&&Math.random()<0.4) gw44Start({rival:'討債集團',n:3}); } }catch(e){ bkgErr(e,'loan44'); } },5000);

/* ================= v44 更多模式：警匪城市、白手起家、街頭賽車（都建在沙盒世界上，世界存檔記得是哪種模式） ================= */
var MODE44={k:'',pend:'',init:false,race:null,ty:{t:0}};
var MODES44={cops:{n:'\uD83D\uDE93 警匪城市',d:'選擇當警察或混黑幫・通緝・街頭火拚'},tycoon:{n:'\uD83D\uDCBC 白手起家',d:'只有 B$5,000 起家・蓋房收租・每塊積木都要錢'},race:{n:'\uD83C\uDFC1 街頭賽車',d:'超跑在城市道路上競速・挑戰最快紀錄'}};
SNAPX.push(function(o){ if(MODE44.k) o.m44=MODE44.k; if(MODE44.k==='tycoon') o.ty44=MODE44.ty; });
SNAPL.push(function(d){ MODE44.k=d.m44||''; MODE44.ty=d.ty44||{t:0}; MODE44.init=!!d.m44; mode44Hud(); });
(function(){ var st=document.createElement('style'); st.textContent='#bkg-root .bkg-modes44{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px}#bkg-root .bkg-modes44 button{border:1px solid #4a3d8a;border-radius:12px;padding:10px 6px;background:rgba(122,92,255,.16);color:#fff;font-weight:bold;font-size:13px;cursor:pointer}#bkg-root .bkg-modes44 button small{display:block;font-weight:normal;font-size:11px;opacity:.75;margin-top:3px}#bkg-root .bkg-modes44 button:hover{background:rgba(255,79,216,.28)}'+
  '#bkg-root .bkg-mhud44{position:absolute;left:50%;top:52px;transform:translateX(-50%);z-index:26;display:none;padding:4px 10px;border-radius:10px;background:rgba(0,0,0,.55);color:#fff;font:bold 12px sans-serif;max-width:min(320px,70%);text-align:center}#bkg-root .bkg-mhud44 button{margin-left:6px;border:0;border-radius:8px;padding:2px 8px;background:#ff4fd8;color:#fff;font-size:11px;cursor:pointer}'; root.appendChild(st);
  var pick=$('.bkg-start .bkg-modepick'); if(pick){ var w=document.createElement('div'); w.className='bkg-modes44'; w.innerHTML=Object.keys(MODES44).map(function(k){ return '<button data-mode44="'+k+'">'+MODES44[k].n+'<small>'+MODES44[k].d+'</small></button>'; }).join(''); pick.parentNode.insertBefore(w,pick.nextSibling);
    w.addEventListener('click',function(e){ var b=e.target.closest('[data-mode44]'); if(!b) return; e.stopPropagation(); MODE44.pend=b.dataset.mode44; var c=$('[data-start=creative]'); if(c) c.click(); }); }
  var h=document.createElement('div'); h.className='bkg-mhud44'; root.appendChild(h); h.addEventListener('click',function(e){ var t=e.target.closest('[data-m44]'); if(!t) return; e.stopPropagation(); if(t.dataset.m44==='race') race44Start(); else if(t.dataset.m44==='side') cops44Pick(); }); h.addEventListener('pointerdown',function(e){ e.stopPropagation(); }); })();
/* 按下一般的「沙盒」開始時，如果不是從模式按鈕來的就清掉模式 */
document.addEventListener('click',function(e){ var b=e.target.closest&&e.target.closest('[data-start=creative],[data-start=survival]'); if(!b) return; if(MODE44.pend){ MODE44.k=MODE44.pend; MODE44.pend=''; MODE44.init=false; MODE44.ty={t:0}; } else if(e.isTrusted){ MODE44.k=''; } },true);
function mode44Hud(){ var h=$('.bkg-mhud44'); if(!h) return; var k=MODE44.k; if(!k||!gameOn()){ h.style.display='none'; return; } h.style.display='block';
  if(k==='cops'){ var side=G38.cop?'\uD83D\uDC6E '+COP38[G38.cop.r].n:gang()?'\uD83D\uDC09 '+gTitle():'還沒選邊'; h.innerHTML='\uD83D\uDE93 警匪城市・'+escHTML(side)+(!G38.cop&&!gang()?'<button data-m44="side">選擇身分</button>':''); }
  else if(k==='tycoon'){ var t=MODE44.ty; h.innerHTML='\uD83D\uDCBC 白手起家・資產 '+fm(t.val||0)+'<br>每分鐘租金 '+fm(Math.round((t.val||0)*0.03))+'　蓋得越多賺越多'; }
  else if(k==='race'){ var R=MODE44.race; h.innerHTML=R&&R.on?'\uD83C\uDFC1 檢查點 '+R.i+' / '+R.pts.length+'　⏱ '+R.t.toFixed(1)+' 秒':'\uD83C\uDFC1 街頭賽車・最佳 '+(race44Best()?race44Best().toFixed(1)+' 秒':'—')+'<button data-m44="race">開始比賽</button>'; } }
function mode44Init(){ if(MODE44.init||!MODE44.k||!gameOn()) return; MODE44.init=true; var k=MODE44.k;
  var P=PP(), L=nearestTowns(P.x,P.z,1)[0]; try{ if(L){ var gp=govPos(L.c); if(!S.walking) setWalking(true); spawnHeroAt(gp.x+4,gp.z+26); } }catch(e){ bkgErr(e,'mode44 spawn'); }
  if(k==='cops'){ banner44('\uD83D\uDE93 警匪城市','選擇你要當警察還是混黑幫','#4aa8ff'); setTimeout(cops44Pick,1200); GW44.ev=60; }
  else if(k==='tycoon'){ CAR.money=5000; G38.dirty=0; try{ carSave(); carHud(); }catch(e){} MODE44.ty={t:0,val:0}; banner44('\uD83D\uDCBC 白手起家','只有 B$5,000。蓋房子會花錢，蓋好的東西每分鐘收租','#ffd23a'); }
  else if(k==='race'){ banner44('\uD83C\uDFC1 街頭賽車','準備好超跑，按左上角「開始比賽」','#33e1ff'); setTimeout(function(){ race44Car(); },800); }
  mode44Hud(); }
/* ---------- 警匪城市 ---------- */
function cops44Pick(){ if(G38.cop||gang()){ mode44Hud(); return; } var P=PP(), L=nearestTowns(P.x,P.z,1)[0], town=L?L.c.name:'本市';
  choice('\uD83D\uDE93 警匪城市：選擇身分','兩條路都能爬到最高：警察可以升到國家安全局局長，黑幫可以做到地下皇帝。',[
    {l:'\uD83D\uDC6E 當警察',s:'抓通緝犯、平息街頭火拚、立功升官',fn:function(){ G38.cop={r:0,town:town,duty:true,net:[],t0:G38.clock}; G38.lic=G38.lic||{}; G38.lic.police={s:'ok',t:Math.round(G38.clock)}; gainClean(20000,'警察到職獎金'); toast('\uD83D\uDC6E 你是 '+town+' 警察局的警員，已經開始值勤'); g38Save(); mode44Hud(); GW44.ev=40; }},
    {l:'\uD83D\uDC09 混黑幫',s:'收保護費、搶地盤、和敵對幫派火拚',fn:function(){ G38.gang={nm:GNAMES39[Math.floor(Math.random()*GNAMES39.length)],r:0,jh:0,turf:[],casino:{},biz:0,umbT:0,smug:[],t0:G38.clock}; G38.crew=Math.max(G38.crew||0,3); gainDirty(20000,'入幫紅包'); toast('\uD83D\uDC09 你加入了 '+G38.gang.nm+'，身邊有 3 個小弟'); g38Save(); mode44Hud(); GW44.ev=60; }}]); }
/* ---------- 白手起家：每塊積木要錢、拆掉退一半、按資產收租 ---------- */
var PLACE44=0;
function price44(t){ var d=DEF[t]; if(!d) return 10; return Math.max(5,Math.round(d.w*d.d*d.h*0.8)+5); }
var _act44=act; act=function(cx,cy){ PLACE44++; try{ return _act44(cx,cy); } finally{ PLACE44--; } };
var _addPiece44=addPiece; addPiece=function(o,a,b){ if(PLACE44&&MODE44.k==='tycoon'&&!netApplying&&o&&DEF[o.t]){ var c=price44(o.t); if((CAR.money||0)<c){ if(!addPiece._w||clock-addPiece._w>2){ addPiece._w=clock; toast('\uD83D\uDCB0 錢不夠（這塊要 '+fm(c)+'），等房租進帳再蓋'); } return false; } var r=_addPiece44(o,a,b); if(r){ CAR.money-=c; MODE44.ty.val=(MODE44.ty.val||0)+c; try{ carHud(); }catch(e){} } return r; } return _addPiece44(o,a,b); };
var _removePiece44=removePiece; removePiece=function(id,q){ if(PLACE44&&MODE44.k==='tycoon'&&!netApplying){ var p=pieces.get(id); if(p&&DEF[p.t]){ var c=price44(p.t); CAR.money=(CAR.money||0)+Math.round(c*0.5); MODE44.ty.val=Math.max(0,(MODE44.ty.val||0)-c); } } return _removePiece44(id,q); };
function tycoon44Tick(dt){ var t=MODE44.ty; t.t=(t.t||0)+dt; if(t.t>=60){ t.t=0; var rent=Math.round((t.val||0)*0.03); if(rent>0){ CAR.money=(CAR.money||0)+rent; try{ carSave(); carHud(); }catch(e){} toast('\uD83C\uDFE0 收到租金 '+fm(rent)); } } }
/* ---------- 街頭賽車 ---------- */
function race44Best(){ try{ return +localStorage.getItem(LS+'race44_'+S.seed)||0; }catch(e){ return 0; } }
function race44Car(){ if(S.driving) return; var car={t:'SUPERCAR',n:'超級跑車',p:0,c:4}, P=PP(), pts=race44Track(), near=null; if(pts){ var b=pts.slice().sort(function(a,c){ return Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(c.x-P.x,c.z-P.z); })[0]; near={x:b.x-7,y:Math.round(b.y/PH),z:b.z-16}; } if(carSpawn(car,near)&&car.pid){ if(near) navTarget={n:'\uD83C\uDFCE 你的超跑',x:near.x+7,y:b.y,z:near.z+16}; toast('\uD83C\uDFCE 超跑已經停在旁邊，走過去按 E 上車'); MODE44.carId=car.pid; } }
function race44Track(){ var P=PP(), L=nearestTowns(P.x,P.z,1)[0]; if(!L) return null; var c=L.c, cx=(c.x0+c.N*TP/2)*VS, cz=(c.z0+c.N*TP/2)*VS, R=c.N*TP*VS*0.36, pts=[];
  for(var i=0;i<10;i++){ var a=i/10*Math.PI*2, x=cx+Math.cos(a)*R, z=cz+Math.sin(a)*R, best=null;
    for(var r=0;r<40&&!best;r+=2) for(var k=0;k<12&&!best;k++){ var b=k/12*Math.PI*2, qx=x+Math.cos(b)*r, qz=z+Math.sin(b)*r, y=groundAt(qx,qz,P.y+30); if(roadAt(qx,qz,y)!==null) best={x:qx,y:y,z:qz}; }
    if(best) pts.push(best); } return pts.length>=5?pts:null; }
function race44Start(){ if(MODE44.race&&MODE44.race.on){ toast('比賽進行中'); return; } var pts=race44Track(); if(!pts){ toast('附近找不到城市道路'); return; } if(!S.driving){ toast('先坐上車（超跑在旁邊，或按 E 上任何一台車）'); race44Car(); return; }
  var R={on:true,pts:pts,i:0,t:0,cd:3,marks:[]}; MODE44.race=R;
  pts.forEach(function(p,i){ var g=new T.Group(), ring=new T.Mesh(new T.TorusGeometry(5,0.35,8,32),new T.MeshBasicMaterial({color:i===pts.length-1?0xffd23a:0x33e1ff,transparent:true,opacity:0.85})); ring.position.y=5; g.add(ring); var beam=new T.Mesh(new T.CylinderGeometry(0.3,0.3,60,6),new T.MeshBasicMaterial({color:0x33e1ff,transparent:true,opacity:0.25})); beam.position.y=30; g.add(beam); g.position.set(p.x,p.y,p.z); g.visible=i<2; scene.add(g); R.marks.push(g); });
  banner44('3','準備……','#33e1ff'); }
function race44Tick(dt){ var R=MODE44.race; if(!R||!R.on) return; if(R.cd>0){ var o=Math.ceil(R.cd); R.cd-=dt; var n=Math.ceil(R.cd); if(n!==o) banner44(n>0?String(n):'GO!',n>0?'準備……':'衝向第一個檢查點','#33e1ff'); if(veh&&R.cd>0) veh.speed=0; return; }
  R.t+=dt; var p=R.pts[R.i], P=PP(); R.marks.forEach(function(g,i){ g.visible=i===R.i||i===R.i+1; g.children[0].rotation.y+=dt*2; }); navTarget={n:'\uD83C\uDFC1 檢查點 '+(R.i+1),x:p.x,y:p.y,z:p.z};
  if(Math.hypot(P.x-p.x,P.z-p.z)<9){ R.i++; snd('pick'); if(R.i>=R.pts.length){ race44End(true); return; } toast('✅ 檢查點 '+R.i+' / '+R.pts.length+'（'+R.t.toFixed(1)+' 秒）'); }
  if(!S.driving&&R.t>3){ R.off=(R.off||0)+dt; if(R.off>8) race44End(false); } else R.off=0;
  mode44HudT+=dt; if(mode44HudT>0.2){ mode44HudT=0; mode44Hud(); } }
var mode44HudT=0;
function race44End(fin){ var R=MODE44.race; if(!R) return; R.on=false; R.marks.forEach(function(g){ scene.remove(g); }); navTarget=null;
  if(fin){ var best=race44Best(), rec=!best||R.t<best, prize=Math.round(Math.max(5000,60000-R.t*500))+(rec?50000:0); if(rec) try{ localStorage.setItem(LS+'race44_'+S.seed,R.t.toFixed(2)); }catch(e){} gainClean(prize,'賽車獎金'); banner44(rec?'\uD83C\uDFC6 新紀錄！':'\uD83C\uDFC1 完賽',R.t.toFixed(1)+' 秒・獎金 '+fm(prize),rec?'#ffd23a':'#33e1ff'); }
  else toast('\uD83C\uDFC1 比賽中止'); mode44Hud(); }
/* ---------- 每幀 ---------- */
var _wu44c=workUpdate; workUpdate=function(dt){ _wu44c(dt); if(!gameOn()) return; try{ if(MODE44.k&&!MODE44.init) mode44Init(); if(MODE44.k==='tycoon') tycoon44Tick(dt); if(MODE44.k==='race') race44Tick(dt); MODE44.hT=(MODE44.hT||0)+dt; if(MODE44.hT>2){ MODE44.hT=0; mode44Hud(); } }catch(e){ bkgErr(e,'mode44'); } };
var _toMenu44=toMenu42; toMenu42=function(){ if(MODE44.race&&MODE44.race.on) race44End(false); var r=_toMenu44.apply(this,arguments); mode44Hud(); return r; };

/* ================= v44 選單整理：重複的功能合併、所有項目分成幾個可以收合的區塊 =================
   只搬動原本的按鈕（功能、事件都不變），重複的項目收進同一個入口。 */
var MENU44={done:false};
function menu44Reorg(){ if(MENU44.done) return; var M=$('.bkg-menu'); if(!M) return; MENU44.done=true;
  var cre=M.querySelector('.bkg-cre'); if(cre){ [].slice.call(cre.querySelectorAll('button')).forEach(function(b){ b.classList.add('bkg-creonly'); }); var th=cre.querySelector('.bkg-themes'); if(th) th.classList.add('bkg-creonly'); }
  var all=[].slice.call(M.querySelectorAll('button')), modes=M.querySelector('.bkg-modes'), styles=M.querySelector('.bkg-styles'), mk=M.querySelector('.bkg-mklist'), slots=M.querySelector('.bkg-slots'), themes=M.querySelector('.bkg-themes');
  function find(re){ return all.filter(function(b){ return !b._used44&&!(modes&&modes.contains(b))&&!(styles&&styles.contains(b))&&!(themes&&themes.contains(b))&&!(slots&&slots.contains(b))&&!(mk&&mk.contains(b))&&(re.test?re.test(b.textContent)||re.test(b.getAttribute('data-act')||''):false); })[0]||null; }
  function take(re){ var b=find(re); if(b) b._used44=1; return b; }
  var hidden=document.createElement('div'); hidden.style.display='none'; hidden.className='bkg-menuhide44';
  function hide(b){ if(b){ hidden.appendChild(b); } return b; }
  function hub(label,title,desc,items){ var b=document.createElement('button'); b.textContent=label; b.addEventListener('click',function(e){ e.stopPropagation(); var L=items.filter(function(q){ return q.b; }); choice(title,desc,L.map(function(q){ return {l:q.l||q.b.textContent.trim(),s:q.s||'',fn:function(){ var M2=$('.bkg-menu'); if(M2&&!M2.classList.contains('open')&&q.keep) M2.classList.add('open'); q.b.click(); }}; })); }); return b; }
  /* 先抓出重複或要合併的按鈕 */
  var bNet=take(/^\uD83D\uDC65/), bEco=take(/經營玩法/), bLux=take(/奢華人生/), bAdm=take(/管理中心/), bGov=take(/政府與經濟/), bCar=take(/職業生涯/), bComp=take(/公司經營/);
  var bCloud=take(/雲端存檔$|^☁\uFE0F 雲端存檔/), bAcct=take(/帳號與雲端/), bShot=take(/^\uD83D\uDCF7 截圖/), bPhoto=take(/拍照/), bExp=take(/匯出世界/), bImp=take(/匯入世界/), bSW=take(/世界分享碼/), bSS=take(/作品分享碼/), bPaste=take(/貼上分享碼/), bRest=take(/還原備份/);
  var eco=hub('\uD83D\uDCB0 經濟・職業・公司・奢華','\uD83D\uDCB0 經濟・職業・公司・奢華','原本分散在 6 個地方的經濟功能都在這裡：',[
    {b:bGov,s:'公職、證照、從政、警界、司法、投標'},{b:bCar,s:'警察、消防、計程車…等工作'},{b:bComp,s:'工廠生產線與出貨'},{b:bAdm,s:'城市、交通、電力、軍事等管理'},{b:bEco,s:'工程施工、物流、農業、大眾運輸'},{b:bLux,s:'豪車、豪宅、精品、賭場'}]);
  [bGov,bCar,bComp,bAdm,bEco,bLux].forEach(hide);
  var share=hub('\uD83D\uDCE6 匯出・匯入・分享碼','\uD83D\uDCE6 匯出・匯入・分享碼','把世界存成檔案、分享給朋友，或從檔案、分享碼載入：',[{b:bExp,s:'下載整個世界的存檔檔案'},{b:bImp,s:'從存檔檔案載入世界'},{b:bSW,s:'產生整個世界的分享碼'},{b:bSS,s:'把選取的作品變成分享碼'},{b:bPaste,s:'貼上別人給的分享碼'},{b:bRest,s:'還原自動備份'},{b:bCloud,l:'☁\uFE0F 舊版雲端存檔（Apps Script）',s:'以前的雲端存檔面板，新帳號請用「\uD83D\uDC64 帳號」'}]);
  [bExp,bImp,bSW,bSS,bPaste,bRest,bCloud].forEach(hide);
  var cam=hub('\uD83D\uDCF7 拍照・截圖・錄影','\uD83D\uDCF7 拍照・截圖・錄影','',[{b:bShot,s:'馬上存一張目前畫面'},{b:bPhoto,s:'隱藏介面、調整角度拍照或錄影'}]); [bShot,bPhoto].forEach(hide);
  /* 分區 */
  var SECT=[
    ['\uD83C\uDFAE 玩法',[bNet,eco,take(/任務模式/),take(/^⚔\uFE0F/),take(/天災/),take(/前往城市/),take(/召喚村民/),take(/手機/),take(/成就/)],true],
    ['\uD83D\uDEE0 建造工具',[take(/作品集/),take(/貼紙/),take(/燈光控制/),take(/雕刻/),take(/交維佈設/),take(/結構物理/),take(/物理強度/),take(/清除我的作品/)]],
    ['\uD83C\uDF24 天空・天氣・時間',[themes,take(/天氣/),take(/日夜循環/),take(/時間流速/),take(/季節/),take(/AI 車流/),take(/事故事件/)]],
    ['\uD83D\uDDA5 畫面・聲音・操作',[take(/畫質分級/),take(/^✨ 畫質/),take(/自動效能/),take(/光影/),take(/^\uD83D\uDD2D/),take(/視野角度/),take(/視角/),take(/介面大小/),take(/靈敏度/),take(/音效/),take(/震動/),take(/流血/),take(/角色飛行/)]],
    ['\uD83E\uDDCD 角色外觀',[styles]],
    ['\uD83D\uDCCD 地點',[take(/標記目前位置/),take(/小地圖/),take(/回到出生點/),mk]],
    ['\uD83D\uDCBE 存檔・帳號・世界',[bAcct,take(/建立新世界/),take(/回到主選單/),share,cam,slots],true],
    ['❓ 說明',[take(/操作說明/),take(/錯誤紀錄/)]]];
  var left=all.filter(function(b){ return !b._used44&&!(modes&&modes.contains(b))&&!(styles&&styles.contains(b))&&!(themes&&themes.contains(b))&&!(slots&&slots.contains(b))&&!(mk&&mk.contains(b))&&hidden.contains(b)===false; });
  /* 重建選單：最上面保留模式切換 */
  var keepTop=modes; [].slice.call(M.children).forEach(function(ch){ if(ch!==keepTop) ch.remove(); }); if(keepTop){ var h=document.createElement('h4'); h.textContent='遊戲模式'; M.insertBefore(h,keepTop); }
  var open={}; try{ open=JSON.parse(localStorage.getItem(LS+'menu44')||'{}'); }catch(e){}
  SECT.forEach(function(s){ var items=s[1].filter(Boolean); if(!items.length) return; var d=document.createElement('details'); d.className='bkg-msec44'; d.open=open[s[0]]!==undefined?open[s[0]]:!!s[2]; var sm=document.createElement('summary'); sm.textContent=s[0]; d.appendChild(sm);
    var grid=document.createElement('div'); grid.className='bkg-grid2'; items.forEach(function(b){ if(b.tagName==='BUTTON') grid.appendChild(b); else { if(grid.children.length){ d.appendChild(grid); grid=document.createElement('div'); grid.className='bkg-grid2'; } b.style.gridColumn='1 / -1'; d.appendChild(b); } }); if(grid.children.length) d.appendChild(grid);
    d.addEventListener('toggle',function(){ open[s[0]]=d.open; try{ localStorage.setItem(LS+'menu44',JSON.stringify(open)); }catch(e){} }); M.appendChild(d); });
  if(left.length){ var d2=document.createElement('details'); d2.className='bkg-msec44'; var s2=document.createElement('summary'); s2.textContent='➕ 其他'; d2.appendChild(s2); var g2=document.createElement('div'); g2.className='bkg-grid2'; left.forEach(function(b){ g2.appendChild(b); }); d2.appendChild(g2); M.appendChild(d2); }
  M.appendChild(hidden); }
(function(){ var st=document.createElement('style'); st.textContent='#bkg-root .bkg-msec44{border-top:1px solid #eef0f4;padding:2px 0}#bkg-root .bkg-msec44 summary{cursor:pointer;font-weight:bold;font-size:14px;padding:9px 2px;color:#2a3140;list-style:none}#bkg-root .bkg-msec44 summary::-webkit-details-marker{display:none}#bkg-root .bkg-msec44 summary::after{content:"▾";float:right;opacity:.5}#bkg-root .bkg-msec44:not([open]) summary::after{content:"▸"}#bkg-root.bkg-surv .bkg-creonly{display:none!important}#bkg-root .bkg-msec44 .bkg-grid2,#bkg-root .bkg-msec44 .bkg-grid4{margin-bottom:8px}'; root.appendChild(st); })();
setTimeout(function(){ try{ menu44Reorg(); }catch(e){ bkgErr(e,'menu44'); } },0);
/* ☁\uFE0F 舊版雲端存檔：主選單入口改到帳號視窗（舊面板仍可從「匯出・匯入・分享碼」打開） */
var _cloudTick44=cloudTick; cloudTick=function(dt){ if(ACC43.key) return; return _cloudTick44(dt); };
/* 開始畫面只留一個帳號入口（舊的「登入／註冊（雲端保存進度）」改由新的帳號按鈕取代） */
setTimeout(function(){ try{ [].slice.call(root.querySelectorAll('.bkg-start .bkg-resume')).forEach(function(b){ if(/登入／註冊（雲端/.test(b.textContent)) b.style.display='none'; }); var fs=root.querySelector('.bkg-start .bkg-fsbtn'), ab=root.querySelector('.bkg-acctbtn43'); if(fs&&ab) fs.parentNode.insertBefore(ab,fs); }catch(e){ bkgErr(e,'acct dup'); } },0);
