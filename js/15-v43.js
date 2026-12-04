/* 積木創作家 3D 模組 15-v43：v43 修正：貨幣、花、貼紙、對戰、血條、按鍵、線上伺服器、帳號 */

/* ================= v43 修正包 ================= */
/* ---------- 1. 錢與金幣統一：金幣就是錢（1 枚金幣 = B$100），身上只有一種貨幣 ---------- */
var COIN43=100;
var _countItem43=countItem; countItem=function(id){ var n=_countItem43(id); if(id==='coin') n+=Math.floor((CAR.money||0)/COIN43); return n; };
var _takeItem43=takeItem; takeItem=function(id,n){ if(id!=='coin') return _takeItem43(id,n); var real=_countItem43('coin'), a=Math.min(real,n); if(a) _takeItem43('coin',a); var rest=n-a; if(rest>0){ CAR.money=Math.max(0,(CAR.money||0)-rest*COIN43); try{ carSave(); carHud(); }catch(e){ bkgErr(e,'coin take'); } } renderHotbar(); };
var _addItem43=addItem; addItem=function(id,n){ if(id!=='coin') return _addItem43(id,n); CAR.money=(CAR.money||0)+(n|0)*COIN43; try{ carSave(); carHud(); }catch(e){ bkgErr(e,'coin add'); } return 0; };
ITEMS.coin.n='金幣（B$100）';
/* 背包裡原本的金幣自動換成錢 */
function coinMerge43(){ var got=0; for(var i=0;i<inv.length;i++){ var s=inv[i]; if(s&&s.id==='coin'){ got+=s.n; inv[i]=null; } } if(got){ CAR.money=(CAR.money||0)+got*COIN43; try{ carSave(); carHud(); renderHotbar(); }catch(e){ bkgErr(e,'coin merge'); } toast('\uD83E\uDE99 背包裡的 '+got+' 枚金幣已換成 '+fmtB(got*COIN43)+'（金幣和錢現在是同一種貨幣）'); } }
var _renderTrade43=renderTrade; renderTrade=function(){ _renderTrade43(); var c=$('.bkg-tcoin'); if(c) c.textContent='\uD83D\uDCB0 '+fmtB(CAR.money||0)+'（1 金幣 = '+fmtB(COIN43)+'）'; };
/* ---------- 2. 花草：走過去不會自己掉；用手點（挖）才會摘下，摘下的花會掉在地上可以撿 ---------- */
floraUpdate=function(){ var f=PP(); if(!flora||floraSe!==season()||Math.hypot(f.x-floraC[0],f.z-floraC[1])>40) floraBuild(); };
var FALL43=[], FPICK43=new Set();
var _floraBuild43=floraBuild; floraBuild=function(){ _floraBuild43(); if(FPICK43.size&&typeof floraList!=='undefined') floraList.forEach(function(o){ if(o.on&&FPICK43.has(Math.round(o.x*10)+','+Math.round(o.z*10))) floraHide(o); }); };
function floraPick43(cx,cy){ if(S.driving) return false; var rc=canvas.getBoundingClientRect(); if(cx===null) ndc.set(0,0); else { ndc.x=((cx-rc.left)/rc.width)*2-1; ndc.y=-((cy-rc.top)/rc.height)*2+1; } ray.setFromCamera(ndc,camera);
  var o=ray.ray.origin, d=ray.ray.direction, reach=S.walking?14:60, best=null, bt=1e9, P=new V3();
  function test(e,kind,h){ if(!e.on||e.water) return; P.set(e.x,e.y+h,e.z); var v=P.clone().sub(o), t=v.dot(d); if(t<0||t>reach) return; var perp=v.addScaledVector(d,-t).length(); if(perp<0.75&&t<bt){ bt=t; best={e:e,kind:kind}; } }
  if(typeof floraList!=='undefined') floraList.forEach(function(e){ test(e,'flora',0.35); });
  if(typeof bioList!=='undefined') bioList.forEach(function(e){ test(e,'bio',0.4); });
  if(!best) return false; var vr=voxelRay(o,d,bt); if(vr&&vr.t<bt-0.5) return false;
  var e=best.e, item=e.item||(best.kind==='bio'&&BIOF[e.kind]&&BIOF[e.kind].item)||null, col=best.kind==='flora'&&e.m&&e.m.material?e.m.material.color.getHex():(BIOF[e.kind]?BIOF[e.kind].c:0x6fbf5a);
  if(best.kind==='flora'){ floraHide(e); FPICK43.add(Math.round(e.x*10)+','+Math.round(e.z*10)); if(FPICK43.size>3000) FPICK43.clear(); } else bioHide(e);
  /* 掉落動畫：花往旁邊倒下、落地後變成可以撿的物品 */
  var g=new T.Group(), st=new T.Mesh(new T.CylinderGeometry(0.04,0.04,0.7,5),SM({color:0x3f8f3a})); st.position.y=0.35; g.add(st); var hd=new T.Mesh(new T.SphereGeometry(0.2,8,6),SM({color:col})); hd.position.y=0.72; g.add(hd);
  g.position.set(e.x,e.y,e.z); scene.add(g); FALL43.push({g:g,t:0,vy:3.2,dir:Math.random()*6.28,x:e.x,y:e.y,z:e.z,item:item});
  snd('pick'); puff(e.x,e.y+0.4,e.z,col,0.25,1); return true; }
function fallTick43(dt){ for(var i=FALL43.length-1;i>=0;i--){ var f=FALL43[i]; f.t+=dt; f.vy-=14*dt; f.y+=f.vy*dt; var gy=groundAt(f.x,f.z,f.y+1); if(f.y<gy){ f.y=gy; f.vy=0; }
    f.g.position.set(f.x+Math.sin(f.dir)*f.t*0.6,f.y,f.z+Math.cos(f.dir)*f.t*0.6); f.g.rotation.set(Math.min(1.45,f.t*3)*Math.cos(f.dir),0,-Math.min(1.45,f.t*3)*Math.sin(f.dir));
    if(f.t>0.9){ scene.remove(f.g); f.g.traverse(function(o){ if(o.geometry) o.geometry.dispose(); }); FALL43.splice(i,1);
      if(f.item&&ITEMS[f.item]){ if(S.mode==='survival') dropItem(f.item,1,f.g.position.x,f.y+0.4,f.g.position.z); else { var n=(S.picked43=S.picked43||{}); n[f.item]=(n[f.item]||0)+1; toast('\uD83C\uDF38 摘到 '+ITEMS[f.item].n); } } } } }
/* ---------- 3. 貼紙：生存模式（滑鼠鎖定）也能貼、工具列按鈕看得到、多人同步 ---------- */
var _stkTap43=stkTap; stkTap=function(cx,cy){ if(cx===null&&stkDel){ ndc.set(0,0); ray.setFromCamera(ndc,camera); var ms=STK.filter(function(s){ return s.mesh; }).map(function(s){ return s.mesh; }), hs=ray.intersectObjects(ms,false); if(hs.length){ var id=hs[0].object.userData.stk, s=STK.find(function(q){ return q.id===id; }); if(s) stkRemove(s); } else toast('沒有點到貼紙'); return true; } return _stkTap43(cx,cy); };
function stkKey43(){ return 'k'+Date.now().toString(36)+Math.random().toString(36).slice(2,7); }
function stkData43(s){ return {k:s.k,v:s.v,st:s.st||0,sz:s.sz,rot:s.rot||0,x:s.x,y:s.y,z:s.z,nx:s.nx,ny:s.ny,nz:s.nz,yaw:s.yaw||0,u:s.u,img:s.k==='i'?stkImgGet(s.v):undefined}; }
var _stkAdd43=stkAdd; stkAdd=function(s,silent){ if(!s.u) s.u=stkKey43(); var r=_stkAdd43(s,silent); if(!netApplying&&typeof netOn==='function'&&netOn()) NET.pops.push(['sa',stkData43(s)]); return r; };
var _stkRm43=stkRemove; stkRemove=function(s){ var u=s&&s.u; _stkRm43(s); if(u&&!netApplying&&typeof netOn==='function'&&netOn()) NET.pops.push(['sr',u]); };
function stkApply43(op){ netApplying++; try{ if(op[0]==='sa'){ var d=op[1]; if(!d||STK.some(function(q){ return q.u===d.u; })) return; if(d.k==='i'&&d.img) STKIMG[d.v]=d.img; var s={}; for(var k in d) if(k!=='img') s[k]=d[k]; stkAdd(s,true); }
  else if(op[0]==='sr'){ var q=STK.find(function(x){ return x.u===op[1]; }); if(q) stkRemove(q); } } finally{ netApplying--; } }
var _nao43=netApplyOps; netApplyOps=function(m,want){ var r=_nao43(m,want); (m.p||[]).forEach(function(op){ if(op[0]==='sa'||op[0]==='sr') stkApply43(op); }); return r; };
/* 存檔多存貼紙的唯一代碼 */
SNAPX.push(function(o){ if(o.stk) o.stku=STK.map(function(s){ return s.u||''; }); });
SNAPL.push(function(d){ if(d.stku) STK.forEach(function(s,i){ if(d.stku[i]) s.u=d.stku[i]; }); });
/* ---------- 4. 警示燈：其他玩家車上的警燈也會閃 ---------- */
var _lt2Scan43=lt2Scan; lt2Scan=function(){ _lt2Scan43(); if(typeof NET==='undefined'||!NET.remotes) return; for(var id in NET.remotes){ var V=NET.remotes[id].vh; if(V&&V.items) V.items.forEach(function(it){ if(LT2_IDS[it.t]&&it.obj&&it.obj.parent) LT2.fx.push(it); }); } };
var _setVehSiren43=setVehSiren; setVehSiren=function(m){ _setVehSiren43(m); if(veh){ veh._nrows=null; veh._njs=null; } };
/* ---------- 5. 血條：受傷或正在攻擊的動物、怪物、村民頭上顯示剩餘血量 ---------- */
var HPB43={box:null,pool:[],t:0}, ANAME43={horse:'馬',deer:'鹿',fox:'狐狸',camel:'駱駝',penguin:'企鵝',polarbear:'北極熊',lizard:'蜥蜴',frog:'青蛙',turtle:'烏龜',crab:'螃蟹',wolf:'狼',bear:'熊',goat:'山羊',owl:'貓頭鷹',parrot:'鸚鵡',panda:'熊貓',fish:'魚'};
(function(){ var st=document.createElement('style'); st.textContent='#bkg-root .bkg-hpb{position:absolute;left:0;top:0;z-index:12;pointer-events:none}#bkg-root .bkg-hpb>div{position:absolute;transform:translate(-50%,-100%);min-width:64px;padding:2px 5px 3px;border-radius:7px;background:rgba(0,0,0,.62);color:#fff;font:bold 11px sans-serif;text-align:center;white-space:nowrap}#bkg-root .bkg-hpb i{display:block;height:5px;margin-top:2px;border-radius:3px;background:#444;overflow:hidden}#bkg-root .bkg-hpb b{display:block;height:100%;border-radius:3px}'; root.appendChild(st); var b=document.createElement('div'); b.className='bkg-hpb'; root.appendChild(b); HPB43.box=b; })();
function hpbList43(){ var L=[], P=S.driving&&veh?veh.pos:(S.walking?hero.pos:cam.target), now=clock;
  function add(e,max,name,y,hot){ if(e.hp===undefined||e.hp===null) return; if(!e.max43||e.hp>e.max43) e.max43=Math.max(max||0,e.hp); var hurt=e.hp<e.max43; if(e.hp43!==e.hp){ e.hp43=e.hp; e.ht43=now; } if(!(hurt||hot)) return; if(now-(e.ht43||0)>8&&!hot) return; var d=Math.hypot(e.x-P.x,e.z-P.z); if(d>40) return; var op=e.obj&&e.obj.position; L.push({x:op?op.x:e.x,y:(op?op.y:(e.y||0))+y,z:op?op.z:e.z,hp:Math.max(0,e.hp),max:e.max43,n:name,d:d}); }
  if(typeof mobs!=='undefined') mobs.forEach(function(m){ add(m,16,'\uD83D\uDC7E 積木怪',4.6,m.cd>0||Math.hypot(m.x-P.x,m.z-P.z)<14); });
  if(typeof animals!=='undefined') animals.forEach(function(a){ var A=ANIM[a.kind]; var h=A?(A.legH+A.body[1]+A.head[0])*((typeof ASCALE42!=='undefined'&&ASCALE42[a.kind])||1)+1.2:2.5; add(a,ANIM_HP[a.kind]||6,(DEF['A_'+a.kind]&&DEF['A_'+a.kind].n)||(SPEC42[a.kind]&&SPEC42[a.kind].n)||ANAME43[a.kind]||'動物',h,!!(a.att||a.angry||a.hostile)); });
  if(typeof vills!=='undefined') vills.forEach(function(v){ if(v.hp!==undefined) add(v,v.maxHp||v.hp0||20,v.name||'村民',4.6,v.hostile>0); });
  L.sort(function(a,b){ return a.d-b.d; }); return L.slice(0,10); }
var _hpv43=new V3();
function hpbTick43(dt){ HPB43.t+=dt; if(HPB43.t<0.06) return; HPB43.t=0; camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert(); var L=hpbList43(), box=HPB43.box, rc=canvas.getBoundingClientRect(), rr=root.getBoundingClientRect();
  while(HPB43.pool.length<L.length){ var d=document.createElement('div'); d.innerHTML='<span></span><i><b></b></i>'; box.appendChild(d); HPB43.pool.push(d); }
  HPB43.pool.forEach(function(d,i){ var e=L[i]; if(!e){ d.style.display='none'; return; } _hpv43.set(e.x,e.y,e.z).project(camera); if(_hpv43.z>1||Math.abs(_hpv43.x)>1.1||Math.abs(_hpv43.y)>1.1){ d.style.display='none'; return; }
    d.style.display='block'; d.style.left=(rc.left-rr.left+(_hpv43.x+1)/2*rc.width)+'px'; d.style.top=(rc.top-rr.top+(1-_hpv43.y)/2*rc.height)+'px'; var k=e.hp/e.max, t=e.n+' '+Math.ceil(e.hp)+'/'+Math.round(e.max);
    var sp=d.firstChild; if(sp.textContent!==t) sp.textContent=t; var bar=d.lastChild.firstChild; bar.style.width=Math.round(k*100)+'%'; bar.style.background=k>0.5?'#4ee08a':k>0.25?'#ffc040':'#ff4a4a'; }); }
/* ---------- 6. 玩家互相傷害（多人模式）：手槍、手榴彈、火箭、炸彈、開車撞人 ---------- */
var PVP43={hp:100,inv:0,last:'',killer:'',hudEl:null,carCd:0};
(function(){ var st=document.createElement('style'); st.textContent='#bkg-root .bkg-pvphp{position:absolute;right:12px;top:300px;z-index:27;display:none;min-width:150px;padding:4px 10px;border-radius:12px;background:rgba(0,0,0,.6);color:#fff;font:bold 12px sans-serif;text-align:center}#bkg-root .bkg-pvphp i{display:block;height:7px;margin-top:3px;border-radius:4px;background:#333;overflow:hidden}#bkg-root .bkg-pvphp b{display:block;height:100%;background:#ff4a6a;transition:width .2s}#bkg-root .bkg-pvpflash{position:absolute;inset:0;z-index:11;pointer-events:none;background:radial-gradient(circle,transparent 55%,rgba(255,0,0,.45));opacity:0;transition:opacity .25s}'; root.appendChild(st);
  var h=document.createElement('div'); h.className='bkg-pvphp'; h.innerHTML='<span>❤ 100</span><i><b style="width:100%"></b></i>'; root.appendChild(h); PVP43.hudEl=h; var f=document.createElement('div'); f.className='bkg-pvpflash'; root.appendChild(f); PVP43.flash=f; })();
function pvpOn43(){ return typeof netOn==='function'&&netOn()&&Object.keys(NET.remotes).length>0; }
function pvpHud43(){ var h=PVP43.hudEl, on=typeof netOn==='function'&&netOn(); h.style.display=on&&S.walking?'block':'none'; if(!on) return; h.firstChild.textContent='❤ '+Math.max(0,Math.ceil(PVP43.hp))+' / 100　（多人對戰）'; h.lastChild.firstChild.style.width=Math.max(0,PVP43.hp)+'%'; }
function remoteHit43(o,d,maxT){ var best=null, bt=maxT, P=new V3(); Object.keys(NET.remotes||{}).forEach(function(id){ var r=NET.remotes[id]; if(!r.g||r.m===2) return; for(var hy=0.8;hy<=3.6;hy+=0.7){ P.set(r.g.position.x,r.g.position.y+hy,r.g.position.z); var v=P.clone().sub(o), t=v.dot(d); if(t<0||t>bt) continue; var perp=v.addScaledVector(d,-t).length(); if(perp<0.8){ bt=t; best={id:id,t:t,head:hy>3}; } } }); return best; }
function pvpSend43(to,dmg,why){ if(!pvpOn43()||dmg<=0) return; var r=NET.remotes[to]; var m={k:'pvp',to:to,from:NET.myId||'host',fn:NET.name||'玩家',d:Math.round(dmg),w:why}; if(NET.host) pvpRoute43('host',m); else netSend(NET.conn,m); hitMark(false); toast('\uD83C\uDFAF 命中 '+(r?r.name:'玩家')+'（-'+Math.round(dmg)+'）'); }
/* 房主轉送：收到 pvp 訊息就送給目標（目標是自己就直接受傷） */
function pvpRoute43(from,m){ m.from=from; if(m.to==='host'||m.to===NET.myId&&NET.host){ pvpRecv43(m); return; } if(NET.conns[m.to]) netSend(NET.conns[m.to],m); }
function pvpRecv43(m){ if(m.k==='kill'){ toast('\uD83D\uDC80 '+m.v+' 被 '+m.by+' 擊倒了'); return; } if(PVP43.inv>0||hero.dead) return; PVP43.hp-=m.d; PVP43.inv=0.15; PVP43.flash.style.opacity='1'; setTimeout(function(){ PVP43.flash.style.opacity='0'; },180); snd('hurt'); buzz(60);
  if(S.mode==='survival') hurtHero(m.d/5,undefined,undefined,false);
  if(PVP43.hp<=0){ PVP43.hp=100; PVP43.inv=3; var who=m.fn||'玩家'; toast('\uD83D\uDC80 你被 '+who+' 擊倒了，在出生點重生'); var sp=findSpawn(); if(S.driving) exitVehicle(); if(S.walking) spawnHeroAt(sp.x,sp.z); var k={k:'kill',v:NET.name||'玩家',by:who}; if(NET.host) netBroadcast(k); else if(NET.conn) netSend(NET.conn,k); }
  pvpHud43(); }
var _shootPistol43=shootPistol; shootPistol=function(muzzle,A){ if(pvpOn43()){ var d=A.pt.clone().sub(muzzle), L=d.length(); d.normalize(); var h=remoteHit43(muzzle,d,L+0.5); if(h){ pvpSend43(h.id,h.head?18:10,'pistol'); spark(muzzle.clone().addScaledVector(d,h.t),0x8a1010); shotSnd(); tracer(muzzle,muzzle.clone().addScaledVector(d,h.t)); return; } } return _shootPistol43(muzzle,A); };
var _explode43=explode; explode=function(x,y,z,R,opt){ var r=_explode43(x,y,z,R,opt); if(!netApplying&&pvpOn43()&&!(opt&&opt.remote)){ Object.keys(NET.remotes).forEach(function(id){ var q=NET.remotes[id]; if(!q.g) return; var d=Math.hypot(q.g.position.x-x,q.g.position.y+1.5-y,q.g.position.z-z); if(d<R*1.6) pvpSend43(id,Math.round(70*(1-d/(R*1.6))+10),'boom'); }); } return r; };
/* 房主／房客訊息處理加上 pvp */
var _nohm43=netOnHostMsg; netOnHostMsg=function(id,m){ if(m&&(m.k==='pvp')){ pvpRoute43(id,m); return; } if(m&&m.k==='kill'){ netBroadcast(m,id); pvpRecv43(m); return; } return _nohm43(id,m); };
var _nogm43=netOnGuestMsg; netOnGuestMsg=function(m){ if(m&&(m.k==='pvp'||m.k==='kill')){ pvpRecv43(m); return; } return _nogm43(m); };
function pvpTick43(dt){ PVP43.inv=Math.max(0,PVP43.inv-dt); PVP43.carCd=Math.max(0,PVP43.carCd-dt); if(PVP43.hp<100&&PVP43.inv<=0) PVP43.hp=Math.min(100,PVP43.hp+dt*1.5);
  if(pvpOn43()&&S.driving&&veh&&PVP43.carCd<=0){ var sp=Math.abs(curSpeed()); if(sp>6) Object.keys(NET.remotes).forEach(function(id){ var q=NET.remotes[id]; if(!q.g||q.m!==0) return; if(Math.hypot(q.g.position.x-veh.pos.x,q.g.position.z-veh.pos.z)<3.2&&Math.abs(q.g.position.y-veh.pos.y)<4){ PVP43.carCd=1; pvpSend43(id,Math.min(90,sp*3),'car'); } }); }
  pvpHud43(); }
/* ---------- 7. 按鍵不要和瀏覽器衝突 ---------- */
root.addEventListener('contextmenu',function(e){ var t=e.target; if(t&&/INPUT|TEXTAREA/.test(t.tagName)) return; e.preventDefault(); },true);
root.addEventListener('auxclick',function(e){ if(e.button===3||e.button===4){ e.preventDefault(); } },true);
root.addEventListener('mouseup',function(e){ if(e.button===3||e.button===4){ e.preventDefault(); } },true);
root.addEventListener('mousedown',function(e){ if(e.button===1||e.button===3||e.button===4) e.preventDefault(); },true);
window.addEventListener('keydown',function(e){ if(!active&&!locked) return; var t=e.target; if(t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName)||t&&t.isContentEditable) return;
  var k=e.code, c=e.ctrlKey||e.metaKey;
  if(c&&(k==='KeyS'||k==='KeyD'||k==='KeyP'||k==='KeyG'||k==='KeyH'||k==='KeyJ'||k==='KeyU'||k==='KeyO'||k==='KeyK'||k==='KeyE'||k==='KeyL')){ e.preventDefault(); return; }
  if(!c&&!e.altKey&&['Tab','Backspace','Slash','Quote','PageUp','PageDown','Home','End','F1','F3','F6','F7','AltLeft','AltRight'].indexOf(k)>=0) e.preventDefault();
  if(k==='Escape'&&(locked||document.fullscreenElement)) e.esc43=1; },true);
/* Esc：滑鼠鎖定或全螢幕時，Esc 是瀏覽器用來放開滑鼠／離開全螢幕的，不再同時觸發「下車／停止走路」；只關閉打開的面板 */
var ESC43=0; document.addEventListener('pointerlockchange',function(){ if(!document.pointerLockElement) ESC43=performance.now(); });
document.addEventListener('fullscreenchange',function(){ ESC43=performance.now(); try{ if(document.fullscreenElement&&navigator.keyboard&&navigator.keyboard.lock) navigator.keyboard.lock(['Escape']).catch(function(){}); }catch(e){ bkgErr(e,'kblock'); } });
window.addEventListener('keydown',function(e){ if(e.code!=='Escape') return; var t=e.target; if(t&&/INPUT|TEXTAREA/.test(t.tagName)) return; if(!(e.esc43||locked||performance.now()-ESC43<300)) return;
  var anyOpen=$('.bkg-trade').classList.contains('open')||$('.bkg-equip').classList.contains('open')||invOpen||$('.bkg-career').classList.contains('open')||$('.bkg-vtalk').classList.contains('open')||$('.bkg-stkpanel')||($('.bkg-pet42')&&$('.bkg-pet42').classList.contains('open'));
  if(!anyOpen){ e.stopImmediatePropagation(); } },true);
/* 生存模式（滑鼠鎖定）時：點擊先給貼紙、摘花 */
root.addEventListener('mousedown',function(e){ if(e.button!==0||!locked) return; if(stkSel||stkDel){ stkTap(null,null); e.stopPropagation(); e.preventDefault(); return; } if(S.walking&&S.weapon==='none'&&floraPick43(null,null)){ e.stopPropagation(); e.preventDefault(); } },true);
/* 觸控／一般點擊：在村民判斷之前先試著摘花 */
var _vtF43=villTap; villTap=function(cx,cy){ if(!stkSel&&!stkDel&&(S.walking||S.mode==='survival'||S.tool==='eraser')&&floraPick43(cx,cy)) return true; return _vtF43(cx,cy); };
/* 每幀更新 */
var _wu43=workUpdate; workUpdate=function(dt){ _wu43(dt); try{ fallTick43(dt); hpbTick43(dt); pvpTick43(dt); }catch(e){ bkgErr(e,'v43 tick'); } };
setInterval(function(){ try{ if(typeof inv!=='undefined'&&gameOn()) coinMerge43(); }catch(e){ bkgErr(e,'coinmerge'); } },2000);
/* 版本標籤：開始畫面右下角顯示目前版本，方便確認有沒有更新 */
(function(){ var v=root.getAttribute('data-bkg-mod'), d=document.createElement('div'); d.className='bkg-ver43'; d.textContent=v?('版本 '+v+'・線上自動更新'):'版本 v43・單一檔案版（不會自動更新）'; d.style.cssText='position:absolute;right:10px;bottom:8px;z-index:70;font:11px sans-serif;color:rgba(255,255,255,.75);background:rgba(0,0,0,.35);padding:2px 8px;border-radius:8px;pointer-events:none'; root.appendChild(d);
  setInterval(function(){ var st=$('.bkg-start'); d.style.display=st&&st.style.display!=='none'?'block':'none'; },800); })();

/* ================= v43 線上伺服器：永遠在線的公共伺服器＋要密碼的私人伺服器，所有改動即時存到雲端 =================
   後端用 Firebase Realtime Database（免費方案就夠），只用 REST＋串流，不需要額外套件。
   資料位置：pub/<伺服器>（公共）、priv/<雜湊>（私人，雜湊由名稱＋密碼算出，不知道密碼就找不到）、plist（私人伺服器名稱清單）。
   每個伺服器底下：meta 設定、v 方塊、p 積木、s 貼紙、pl 玩家位置、on 在線時間、ev 事件（對戰、聊天）。 */
var FB43_DEFAULT='', FB43_DB='bkg3d-95363-default-rtdb';
var FB43_CANDS=['https://'+FB43_DB+'.asia-southeast1.firebasedatabase.app','https://'+FB43_DB+'.firebaseio.com','https://'+FB43_DB+'.europe-west1.firebasedatabase.app'];
var OL={on:false,url:'',base:'',name:'',es:null,uid:'',V:new Map(),P:new Map(),S:new Map(),seen:{},evMine:[],ready:false,off:0,q:{},qn:0,busy:false,fail:0,poseT:0,onT:0,lastPose:'',meta:null,priv:false,listC:{t:0,pub:null,plist:null},status:''};
OL.url=olUrl43();
/* 資料庫網址自動偵測：三個可能的區域都試一次，回應正常的那個就是 */
function olResolve43(){ if(OL.url) return Promise.resolve(OL.url); if(OL.rp) return OL.rp; var ok=''; try{ ok=localStorage.getItem(LS+'fbok')||''; }catch(e){}
  var L=ok?[ok].concat(FB43_CANDS.filter(function(u){ return u!==ok; })):FB43_CANDS.slice();
  OL.rp=L.reduce(function(pr,u){ return pr.then(function(found){ if(found) return found; return fetch(u+'/pub/s1/meta.json').then(function(r){ return r.ok?u:''; }).catch(function(){ return ''; }); }); },Promise.resolve('')).then(function(u){ OL.rp=null; if(u){ OL.url=u; try{ localStorage.setItem(LS+'fbok',u); }catch(e){} } return u; });
  return OL.rp; }
var PUB43=[{id:'s1',n:'\uD83C\uDF0F 公共伺服器 1・自由建造',seed:20261201},{id:'s2',n:'\uD83C\uDFD9 公共伺服器 2・城市',seed:1337},{id:'s3',n:'\uD83C\uDFDD 公共伺服器 3・海島冒險',seed:4242}];
function olUrl43(){ var u=(root.getAttribute('data-fb')||'').trim(); if(!u) try{ u=localStorage.getItem(LS+'fburl')||''; }catch(e){ bkgErr(e,'fburl'); } if(!u) u=FB43_DEFAULT; if(!u&&OL&&OL.url) u=OL.url; return u.replace(/\/+$/,''); }
function olUid43(){ var u=''; try{ u=localStorage.getItem(LS+'ouid')||''; if(!u){ u='u'+Date.now().toString(36)+Math.random().toString(36).slice(2,8); localStorage.setItem(LS+'ouid',u); } }catch(e){ u='u'+Math.random().toString(36).slice(2,10); } return u; }
function fb43(method,path,val){ var o={method:method,headers:{'Content-Type':'application/json'}}; if(val!==undefined) o.body=JSON.stringify(val); return fetch(OL.url+'/'+path+'.json',o).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); }); }
function fbGet43(path,url){ return fetch((url||OL.url)+'/'+path+'.json').then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); }); }
function key43(s){ return String(s).replace(/[.#$\[\]\/]/g,function(c){ return '~'+c.charCodeAt(0).toString(16); }); }
function unkey43(s){ return decodeURIComponent(String(s).replace(/%/g,'%25').replace(/~([0-9a-f]{2})/g,'%$1')); }
function pkDecode43(k){ var p=k.split('_'); if(p.length<4) return null; var z=p.pop(), y=p.pop(), x=p.pop(); return {t:unkey43(p.join('_')),x:+unkey43(x),y:+unkey43(y),z:+unkey43(z)}; }
function vk43(x,y,z){ return x+'_'+y+'_'+z; }
function pk43(t,x,y,z){ return key43(t)+'_'+key43(x)+'_'+key43(y)+'_'+key43(z); }
function sha256js43(str){ var b=new TextEncoder().encode(str), K=[], H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19], i, j;
  for(i=0,j=2;i<64;j++){ var pr=true; for(var d=2;d*d<=j;d++) if(j%d===0){ pr=false; break; } if(pr){ K.push((Math.pow(j,1/3)%1)*4294967296|0); i++; } }
  var l=b.length, n=((l+9+63)>>6)<<6, m=new Uint8Array(n); m.set(b); m[l]=0x80; var bl=l*8; for(i=0;i<8;i++) m[n-1-i]=(i<4?(bl>>>(i*8)):Math.floor(bl/4294967296)>>>((i-4)*8))&255;
  var W=new Array(64); function r(x,c){ return (x>>>c)|(x<<(32-c)); }
  for(var o=0;o<n;o+=64){ for(i=0;i<16;i++) W[i]=(m[o+i*4]<<24)|(m[o+i*4+1]<<16)|(m[o+i*4+2]<<8)|m[o+i*4+3]; for(i=16;i<64;i++){ var s0=r(W[i-15],7)^r(W[i-15],18)^(W[i-15]>>>3), s1=r(W[i-2],17)^r(W[i-2],19)^(W[i-2]>>>10); W[i]=(W[i-16]+s0+W[i-7]+s1)|0; }
    var a=H[0],bb=H[1],c=H[2],dd=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
    for(i=0;i<64;i++){ var t1=(h+(r(e,6)^r(e,11)^r(e,25))+((e&f)^(~e&g))+K[i]+W[i])|0, t2=((r(a,2)^r(a,13)^r(a,22))+((a&bb)^(a&c)^(bb&c)))|0; h=g; g=f; f=e; e=(dd+t1)|0; dd=c; c=bb; bb=a; a=(t1+t2)|0; }
    H[0]=(H[0]+a)|0; H[1]=(H[1]+bb)|0; H[2]=(H[2]+c)|0; H[3]=(H[3]+dd)|0; H[4]=(H[4]+e)|0; H[5]=(H[5]+f)|0; H[6]=(H[6]+g)|0; H[7]=(H[7]+h)|0; }
  return H.map(function(x){ return (x>>>0).toString(16).padStart(8,'0'); }).join(''); }
function sha43(s){ if(!(window.crypto&&crypto.subtle)) return Promise.resolve(sha256js43(s)); var b=new TextEncoder().encode(s); return crypto.subtle.digest('SHA-256',b).then(function(h){ return Array.from(new Uint8Array(h)).map(function(x){ return x.toString(16).padStart(2,'0'); }).join(''); }); }
function olSet43(t){ OL.status=t; netSet(t); netRender(); }
/* ---- 套用伺服器上的資料 ---- */
function olVox43(key,val){ var a=key.split('_').map(Number); if(a.length!==3||a.some(isNaN)) return; if(val===null||val===undefined){ OL.V.delete(key); return; } OL.V.set(key,val); if(getVoxel(a[0],a[1],a[2])!==val){ netApplying++; try{ setVoxel(a[0],a[1],a[2],val); } finally{ netApplying--; } } }
function olFindPiece43(d){ var hit=null; pieces.forEach(function(q){ if(!hit&&q.t===d.t&&q.x===d.x&&q.y===d.y&&q.z===d.z) hit=q; }); return hit; }
function olPiece43(key,val){ var d=null; if(val&&typeof val==='string'){ try{ d=JSON.parse(val); }catch(e){ return; } }
  if(!d){ var od=pkDecode43(key); OL.P.set(key,{d:null}); if(od){ var h=olFindPiece43(od); if(h){ netApplying++; try{ removePiece(h.id); } finally{ netApplying--; } } } return; }
  OL.P.set(key,{d:d}); if(!DEF[d.t]) return; var h2=olFindPiece43(d); netApplying++; try{
    if(h2&&(h2.c!==d.c||h2.m!==d.m||h2.r!==d.r||String(h2.txt||'')!==String(d.txt||'')||(h2.on===false)!==(d.on===false)||JSON.stringify(h2.ex||null)!==JSON.stringify(d.ex||null))){ removePiece(h2.id); h2=null; }
    if(!h2) addPiece(Object.assign({},d)); } finally{ netApplying--; } }
function olStk43(key,val){ if(!val){ OL.S.delete(key); stkApply43(['sr',key]); return; } var d=null; try{ d=JSON.parse(val); }catch(e){ return; } d.u=key; OL.S.set(key,d); stkApply43(['sa',d]); }
function olPl43(uid,val){ if(uid===OL.uid){ if(val&&typeof val==='object'&&val.ts) OL.off=val.ts-Date.now(); return; }
  if(!val){ if(NET.remotes[uid]){ netSet('\uD83D\uDC4B '+NET.remotes[uid].name+' 離開了'); netRemoveRemote(uid); netRender(); } return; }
  if(typeof val!=='object'||!val.j) return; if(val.ts&&OL.off!==null&&Date.now()+OL.off-val.ts>30000) return; var m; try{ m=JSON.parse(val.j); }catch(e){ return; }
  if(!NET.remotes[uid]){ netAddRemote(uid,String(m.n||'玩家').slice(0,12)); if(OL.ready) netSet('\uD83D\uDC4B '+(m.n||'玩家')+' 進入了伺服器'); netRender(); }
  netApplyPos(uid,m); }
function olEv43(id,val){ if(!val||typeof val!=='object'||OL.seen[id]) return; OL.seen[id]=1; if(!OL.ready||val.u===OL.uid) return; var m; try{ m=JSON.parse(val.j); }catch(e){ return; }
  if(m.k==='pvp'){ if(m.to===OL.uid) pvpRecv43(m); return; } if(m.k==='kill'){ pvpRecv43(m); return; }
  if(m.k==='chat'&&typeof chatRecv43==='function'){ chatRecv43(m); return; }
  if(m.k==='boom'){ netApplying++; try{ fireball(m.x,m.y,m.z,m.r,false); boomSnd(m.r/2.5); } finally{ netApplying--; } return; } }
/* 把串流事件（路徑＋資料）拆成每一筆 */
function olWalk43(path,data,patch){ var S=path.split('/').filter(Boolean);
  if(patch){ for(var k in data) olWalk43(path.replace(/\/$/,'')+'/'+k,data[k],false); return; }
  if(!S.length){ var d=data||{}; ['v','p','s'].forEach(function(c){ olReplace43(c,d[c]||{}); }); olReplace43('pl',d.pl||{}); var ev=d.ev||{}; for(var e in ev) OL.seen[e]=1; if(d.meta) OL.meta=d.meta; return; }
  var c=S[0]; if(S.length===1){ if(c==='meta'){ OL.meta=data; return; } olReplace43(c,data||{}); return; }
  var key=S[1]; if(S.length>2){ if(c==='pl'||c==='on') return; return; }
  if(c==='v') olVox43(key,data); else if(c==='p') olPiece43(key,data); else if(c==='s') olStk43(key,data); else if(c==='pl') olPl43(key,data); else if(c==='ev') olEv43(key,data); }
function olReplace43(c,obj){ if(c==='v'){ OL.V.forEach(function(v,k){ if(!(k in obj)) OL.V.delete(k); }); for(var k in obj) olVox43(k,obj[k]); }
  else if(c==='p'){ OL.P.forEach(function(v,k){ if(!(k in obj)) olPiece43(k,0); }); var keys=Object.keys(obj); keys.forEach(function(k){ olPiece43(k,obj[k]); }); }
  else if(c==='s'){ OL.S.forEach(function(v,k){ if(!(k in obj)) olStk43(k,null); }); for(var k2 in obj) olStk43(k2,obj[k2]); }
  else if(c==='pl'){ Object.keys(NET.remotes).forEach(function(id){ if(!(id in obj)) olPl43(id,null); }); for(var k3 in obj) olPl43(k3,obj[k3]); }
  else if(c==='ev'){ for(var k4 in obj) olEv43(k4,obj[k4]); } }
/* 新的區塊載入時（城鎮、樹木是本機自動產生的）再把雲端的改動蓋上去 */
function olChunk43(ch){ if(!OL.on) return; var x0=ch.cx*CH, z0=ch.cz*CH;
  OL.V.forEach(function(v,k){ var a=k.split('_'); var vx=+a[0], vz=+a[2]; if(vx>=x0&&vx<x0+CH&&vz>=z0&&vz<z0+CH&&getVoxel(vx,+a[1],vz)!==v){ netApplying++; try{ setVoxel(vx,+a[1],vz,v); } finally{ netApplying--; } } });
  var px0=x0*VS, px1=(x0+CH)*VS, pz0=z0*VS, pz1=(z0+CH)*VS; OL.P.forEach(function(e,k){ var d=e.d; if(d){ if(d.x>=px0&&d.x<px1&&d.z>=pz0&&d.z<pz1&&!olFindPiece43(d)&&DEF[d.t]){ netApplying++; try{ addPiece(Object.assign({},d)); } finally{ netApplying--; } } }
    else { var q=pkDecode43(k); if(q&&q.x>=px0&&q.x<px1&&q.z>=pz0&&q.z<pz1){ var h=olFindPiece43(q); if(h){ netApplying++; try{ removePiece(h.id); } finally{ netApplying--; } } } } }); }
var _msa43=maybeSpawnAnimals; maybeSpawnAnimals=function(ch){ if(!OL.on) return _msa43(ch); var had=spawnedChunks.has(ch.k); netApplying++; try{ _msa43(ch); } finally{ netApplying--; } if(!had) olChunk43(ch); };
/* ---- 送出：把房客要送給房主的訊息改成寫進雲端 ---- */
function olQueue43(path,val){ OL.q[path]=val; OL.qn++; }
function olOut43(m){ if(!OL.on||!m) return;
  if(m.k==='b'){ (m.v||[]).forEach(function(a){ var k=vk43(a[0],a[1],a[2]); OL.V.set(k,a[3]); olQueue43('v/'+k,a[3]); });
    (m.p||[]).forEach(function(op){ if(op[0]==='ap'){ var d=op[1], k=pk43(d.t,d.x,d.y,d.z); OL.P.set(k,{d:d}); olQueue43('p/'+k,JSON.stringify(d)); }
      else if(op[0]==='rp'){ var k2=pk43(op[1],op[2],op[3],op[4]); OL.P.set(k2,{d:null}); olQueue43('p/'+k2,0); }
      else if(op[0]==='sa'){ var d2=op[1]; OL.S.set(d2.u,d2); olQueue43('s/'+d2.u,JSON.stringify(d2)); }
      else if(op[0]==='sr'){ OL.S.delete(op[1]); olQueue43('s/'+op[1],null); } });
    NET.ack=Math.max(NET.ack,m.s||0); return; }
  if(m.k==='p'){ var now=Date.now(); if(now-OL.poseT<180) return; var j=JSON.stringify(m); if(j===OL.lastPose&&now-OL.poseT<3000) return; OL.poseT=now; OL.lastPose=j; fb43('PUT',OL.base+'/pl/'+OL.uid,{j:j,ts:{'.sv':'timestamp'}}).catch(function(){}); if(now-OL.onT>5000){ OL.onT=now; fb43('PUT',OL.base+'/on/'+OL.uid,{'.sv':'timestamp'}).catch(function(){}); } return; }
  if(m.k==='hi') return;
  if(m.k==='bye'){ var b=OL.base; fb43('DELETE',b+'/pl/'+OL.uid).catch(function(){}); fb43('DELETE',b+'/on/'+OL.uid).catch(function(){}); return; }
  olEvent43(m); }
function olEvent43(m){ if(m.k==='pvp'&&m.to==='host') return; fb43('POST',OL.base+'/ev',{u:OL.uid,t:{'.sv':'timestamp'},j:JSON.stringify(m)}).then(function(r){ if(r&&r.name) OL.evMine.push([r.name,Date.now()]); }).catch(function(){}); }
function olKill43(k){ if(OL.on) olEvent43(k); }
/* 即時存檔：每 0.3 秒把累積的改動一次寫上去；失敗就保留下次再送 */
function olFlush43(){ if(!OL.on||OL.busy||!OL.qn) return; var q=OL.q; OL.q={}; OL.qn=0; OL.busy=true;
  fb43('PATCH',OL.base,q).then(function(){ OL.busy=false; OL.fail=0; OL.saved=Date.now(); }).catch(function(){ OL.busy=false; OL.fail++; for(var k in q) if(!(k in OL.q)){ OL.q[k]=q[k]; OL.qn++; } if(OL.fail===3) toast('⚠ 網路不穩，改動先暫存，連上後會自動補存'); }); }
setInterval(function(){ try{ olFlush43(); }catch(e){ bkgErr(e,'olFlush'); } },300);
/* 舊事件清理、離線玩家清理 */
setInterval(function(){ if(!OL.on) return; var now=Date.now(); OL.evMine=OL.evMine.filter(function(e){ if(now-e[1]>30000){ fb43('DELETE',OL.base+'/ev/'+e[0]).catch(function(){}); return false; } return true; });
  Object.keys(NET.remotes).forEach(function(id){ var r=NET.remotes[id]; if(now-r.seen>20000){ netRemoveRemote(id); netRender(); if(now-r.seen<600000) fb43('DELETE',OL.base+'/pl/'+id).catch(function(){}); } }); },5000);
/* ---- 進入／離開 ---- */
function olBackup43(){ if(localStorage.getItem(LS+'netbak')) return true; try{ localStorage.setItem(LS+'netbak',snapshot()); return true; }catch(e){ try{ if(typeof slotCur==='function'&&slotCur()){ slotSync(); localStorage.setItem(LS+'netbak','slot:'+slotCur()); return true; } }catch(e2){ bkgErr(e2,'olBackup'); } } toast('自己的世界太大，無法備份，已取消'); return false; }
function olEnter43(base,meta,isPriv){ if(NET.peer){ toast('你已經在房間或伺服器裡了'); return; } if(!OL.url){ toast('還沒設定線上伺服器'); return; }
  if(S.mode!=='creative'){ toast('線上伺服器目前是沙盒無限建造模式，先切換到沙盒模式再進入'); return; } if(!olBackup43()) return;
  NET.name=NET.name||netNameNew(); OL.uid=olUid43(); OL.base=base; OL.meta=meta; OL.priv=!!isPriv; OL.name=meta.n||'伺服器'; OL.V.clear(); OL.P.clear(); OL.S.clear(); OL.seen={}; OL.ready=false; OL.q={}; OL.qn=0; OL.off=null;
  NET.peer={ol:1,destroyed:false,disconnected:false,destroy:function(){},reconnect:function(){},on:function(){}}; NET.host=false; NET.conn={open:true,send:olOut43}; NET.myId=OL.uid; NET.conns={}; NET.remotes={}; NET.vm.clear(); NET.pops=[]; NET.seq=0; NET.ack=0; NET.lc.clear(); OL.on=true;
  olSet43('\uD83C\uDF10 正在進入「'+OL.name+'」…');
  netApplying++; try{ _ldN(JSON.stringify({v:3,seed:meta.seed||12345,mode:'creative',p:[],e:{},th:meta.th||0,time:0.35,cycle:1,tv:2,sc:[],tw:[]})); } catch(e){ bkgErr(e,'olEnter load'); } finally{ netApplying--; }
  var sp=findSpawn(); try{ var tc=townCell(0,0); if(tc){ var gp=govPos(tc); sp=new V3(gp.x+4,gp.y,gp.z+26); } }catch(e){ bkgErr(e,'ol spawn'); }
  cam.target.copy(sp); if(!S.walking) setWalking(true); spawnHeroAt(sp.x,sp.z); hero.spawn={x:sp.x,z:sp.z};
  fb43('PUT',OL.base+'/pl/'+OL.uid,{j:JSON.stringify(netMyPose()),ts:{'.sv':'timestamp'}}).then(function(v){ if(v&&v.ts) OL.off=v.ts-Date.now(); }).catch(function(){}).then(function(){
    if(!OL.on||OL.base!==base) return; var es=new EventSource(OL.url+'/'+base+'.json'); OL.es=es; var first=true;
    function h(kind){ return function(ev){ OL.evn=(OL.evn||0)+1; var d; try{ d=JSON.parse(ev.data); }catch(e){ return; } if(!d) return; try{ olWalk43(d.path||'/',d.data,kind==='patch'); }catch(e){ bkgErr(e,'ol '+kind); } if(first&&kind==='put'&&d.path==='/'){ first=false; OL.ready=true; var n=OL.P.size; olSet43('✅ 已進入「'+OL.name+'」：世界永遠在線，改動即時存到雲端（'+Object.keys(NET.remotes).length+' 位玩家在線）'); if(typeof loaderHide42==='function') try{ loaderHide42(); }catch(e){} } }; }
    es.addEventListener('put',h('put')); es.addEventListener('patch',h('patch'));
    es.addEventListener('cancel',function(){ olSet43('⛔ 伺服器拒絕連線（資料庫規則不允許）'); });
    es.onerror=function(){ if(OL.on&&OL.es===es) netSet('⚠ 和伺服器的連線中斷，正在自動重新連線…'); }; }); }
function olLeave43(){ if(!OL.on) return; olFlush43(); if(OL.es){ try{ OL.es.close(); }catch(e){} OL.es=null; } OL.on=false; OL.ready=false; OL.V.clear(); OL.P.clear(); OL.S.clear(); }
var _nl43=netLeave; netLeave=function(restore){ var was=OL.on; if(was){ olOut43({k:'bye'}); olFlush43(); } _nl43(restore); if(was) olLeave43(); };
/* ---- 伺服器清單 ---- */
function olPub43(p){ OL.url=olUrl43(); if(!OL.url){ olResolve43().then(function(u){ if(u) olPub43(p); else toast('❌ 連不上線上伺服器，請稍後再試'); }); return; } var base='pub/'+p.id; fbGet43(base+'/meta').then(function(m){ if(!m){ m={n:p.n,seed:p.seed,created:{'.sv':'timestamp'},pub:1}; return fb43('PUT',base+'/meta',m).then(function(){ m.seed=p.seed; return m; }); } return m; }).then(function(m){ m.n=p.n; olEnter43(base,m,false); }).catch(function(e){ toast('❌ 連不上線上伺服器：'+e.message); }); }
function olCount43(base){ return fbGet43(base+'/on').then(function(o){ var n=0, now=Date.now(); for(var k in (o||{})) if(typeof o[k]==='number'&&Math.abs(now-o[k])<25000) n++; return n; }).catch(function(){ return -1; }); }
function olList43(){ if(!OL.url){ olResolve43().then(function(u){ if(u) netRender(); }); return; } var now=Date.now(); if(now-OL.listC.t<12000&&OL.listC.pub) return; OL.listC.t=now; OL.listC.pub=OL.listC.pub||{};
  PUB43.forEach(function(p){ olCount43('pub/'+p.id).then(function(n){ OL.listC.pub[p.id]=n; netRender(); }); });
  fbGet43('plist').then(function(o){ var L=[]; for(var k in (o||{})) if(o[k]&&o[k].n) L.push({id:k,n:o[k].n,ts:o[k].ts||0,by:o[k].by||''}); L.sort(function(a,b){ return b.ts-a.ts; }); OL.listC.plist=L.slice(0,30); netRender(); }).catch(function(){ OL.listC.plist=[]; }); }
function olPrivKey43(name,pw){ OL.url=OL.url||olUrl43(); if(!OL.url) return olResolve43().then(function(){ return olPrivKey43(name,pw); }); return sha43('bkg3d|'+String(name).trim()+'|'+pw).then(function(h){ return 'priv/'+h.slice(0,40); }); }
function olPrivCreate43(){ askText('私人伺服器名稱（2～20 字）：','',function(n){ n=String(n||'').trim(); if(n.length<2) { if(n) toast('名稱太短'); return; } if(n.length>20) n=n.slice(0,20);
  askText('設定密碼（至少 4 個字，加入的人都要輸入）：','',function(pw){ pw=String(pw||''); if(pw.length<4){ if(pw) toast('密碼至少 4 個字'); return; }
    olPrivKey43(n,pw).then(function(base){ return fbGet43(base+'/meta').then(function(m){ if(m){ toast('這個名稱＋密碼的伺服器已經存在，直接進入'); m.n=n; olEnter43(base,m,true); return; }
      var lid='l'+Date.now().toString(36)+Math.random().toString(36).slice(2,6), seed=Math.floor(Math.random()*1e9); m={n:n,seed:seed,created:{'.sv':'timestamp'},lid:lid,by:NET.name||''};
      return fb43('PUT',base+'/meta',m).then(function(){ return fb43('PUT','plist/'+lid,{n:n,ts:{'.sv':'timestamp'},by:NET.name||''}); }).then(function(){ toast('\uD83D\uDD12 私人伺服器「'+n+'」已建立，把名稱和密碼告訴朋友就能一起玩'); OL.listC.t=0; m.seed=seed; olEnter43(base,m,true); }); }); }).catch(function(e){ toast('❌ 建立失敗：'+e.message); }); }); }); }
function olPrivJoin43(name){ function go(n){ askText('「'+n+'」的密碼：','',function(pw){ if(!pw) return; olPrivKey43(n,String(pw)).then(function(base){ return fbGet43(base+'/meta').then(function(m){ if(!m){ toast('\uD83D\uDD12 密碼錯誤，或這個伺服器不存在'); return; } m.n=n; olEnter43(base,m,true); }); }).catch(function(e){ toast('❌ 連線失敗：'+e.message); }); }); }
  if(name) go(name); else askText('私人伺服器名稱：','',function(n){ n=String(n||'').trim(); if(n) go(n); }); }
function olSetup43(){ askText('Firebase Realtime Database 網址（例如 https://xxx-default-rtdb.asia-southeast1.firebasedatabase.app）：',OL.url||'',function(u){ u=String(u||'').trim(); if(!u) return; if(!/^https:\/\/[^\s]+$/.test(u)){ toast('網址格式不對'); return; } try{ localStorage.setItem(LS+'fburl',u.replace(/\/+$/,'')); }catch(e){} OL.url=olUrl43(); OL.listC.t=0; toast('✅ 已設定線上伺服器'); netRender(); }); }
/* ---- 聯機面板：加上線上伺服器區塊 ---- */
var _nr43=netRender; netRender=function(){ OL.url=OL.url||olUrl43(); var b=NET.box; if(!b||b.style.display==='none'){ return _nr43(); }
  if(OL.on){ var n=Object.keys(NET.remotes).length, sv=OL.qn?'⏳ 上傳中…':(OL.saved?'☁ 已即時存檔':'☁ 即時存檔');
    b.innerHTML='<div style="font-weight:bold;font-size:16px;margin-bottom:6px">'+(OL.priv?'\uD83D\uDD12 ':'\uD83C\uDF10 ')+escHTML(OL.name)+'</div><div style="opacity:.85">\uD83D\uDC65 在線 '+(n+1)+' 人（你是 '+escHTML(NET.name||'玩家')+'）　'+sv+'</div><div style="margin:6px 0;font-size:12px;opacity:.75">'+escHTML(OL.status||'')+'</div>'+
      '<div style="max-height:120px;overflow:auto;font-size:12px;margin:6px 0">'+Object.keys(NET.remotes).map(function(id){ return '・'+escHTML(NET.remotes[id].name); }).join('<br>')+'</div>'+
      '<div style="display:flex;gap:6px;margin-top:8px"><button data-o43="leave" style="flex:1;padding:8px;border:0;border-radius:8px;background:#ff5a7a;color:#fff;cursor:pointer">\uD83D\uDEAA 離開伺服器（回到自己的世界）</button><button data-o43="close" style="padding:8px 12px;border:0;border-radius:8px;background:#3a4466;color:#fff;cursor:pointer">關閉</button></div>';
    return; }
  _nr43(); if(NET.peer) return; olList43();
  var d=document.createElement('div'); d.style.cssText='margin:0 0 12px;padding:10px;border-radius:12px;background:rgba(255,255,255,.07)';
  if(!OL.url&&(FB43_DB||OL.rp)){ d.innerHTML='<b>\uD83C\uDF10 線上伺服器（永遠在線）</b><div style="font-size:12px;opacity:.75;margin:4px 0 6px">正在連線到雲端伺服器…（如果一直停在這裡，可能是網路擋住了 Firebase）</div>'; }
  else if(!OL.url){ d.innerHTML='<b>\uD83C\uDF10 線上伺服器（永遠在線）</b><div style="font-size:12px;opacity:.75;margin:4px 0 6px">管理員還沒設定雲端資料庫，暫時只能用下面的房間代碼聯機。</div><button data-o43="setup" style="padding:6px 10px;border:0;border-radius:8px;background:#3a4466;color:#fff;cursor:pointer;font-size:12px">⚙ 設定伺服器網址（管理員）</button>'; }
  else { var C=OL.listC; d.innerHTML='<b>\uD83C\uDF10 公共伺服器（永遠在線・即時存檔）</b>'+PUB43.map(function(p){ var n=C.pub&&C.pub[p.id]; return '<div style="display:flex;align-items:center;gap:8px;margin-top:6px"><span style="flex:1">'+p.n+'<br><small style="opacity:.7">'+(n===undefined?'讀取中…':n<0?'連不上':'\uD83D\uDC65 '+n+' 人在線')+'</small></span><button data-o43="pub:'+p.id+'" style="padding:6px 12px;border:0;border-radius:8px;background:#ff4fd8;color:#fff;font-weight:bold;cursor:pointer">進入</button></div>'; }).join('')+
    '<div style="margin-top:12px"><b>\uD83D\uDD12 私人伺服器（要密碼）</b></div><div style="display:flex;gap:6px;margin-top:6px"><button data-o43="pnew" style="flex:1;padding:6px;border:0;border-radius:8px;background:#7a5cff;color:#fff;cursor:pointer">＋ 建立私人伺服器</button><button data-o43="pjoin" style="flex:1;padding:6px;border:0;border-radius:8px;background:#3a4466;color:#fff;cursor:pointer">輸入名稱加入</button></div>'+
    (C.plist&&C.plist.length?'<div style="max-height:130px;overflow:auto;margin-top:6px">'+C.plist.map(function(q){ return '<div style="display:flex;align-items:center;gap:8px;margin-top:4px;font-size:13px"><span style="flex:1">\uD83D\uDD12 '+escHTML(q.n)+(q.by?' <small style="opacity:.6">by '+escHTML(q.by)+'</small>':'')+'</span><button data-o43="pj:'+encodeURIComponent(q.n)+'" style="padding:4px 10px;border:0;border-radius:8px;background:#3a4466;color:#fff;cursor:pointer;font-size:12px">加入</button></div>'; }).join('')+'</div>':'')+
    '<div style="font-size:11px;opacity:.6;margin-top:8px">進入前會自動備份你自己的世界，離開後還原。下面的「房間代碼」是不經雲端的點對點聯機。</div>'; }
  b.insertBefore(d,b.firstChild.nextSibling||null); };
document.addEventListener('click',function(e){ var t=e.target.closest&&e.target.closest('[data-o43]'); if(!t) return; e.stopPropagation(); var a=t.dataset.o43;
  if(a==='leave') netLeave(true); else if(a==='close'){ NET.box.style.display='none'; } else if(a==='setup') olSetup43(); else if(a==='pnew') olPrivCreate43(); else if(a==='pjoin') olPrivJoin43(); else if(a.indexOf('pj:')===0) olPrivJoin43(decodeURIComponent(a.slice(3))); else if(a.indexOf('pub:')===0){ var p=PUB43.filter(function(q){ return q.id===a.slice(4); })[0]; if(p) olPub43(p); } },true);
/* 線上伺服器裡的爆炸讓其他人也看得到火光 */
var _ex43b=explode; explode=function(x,y,z,R,opt){ var r=_ex43b(x,y,z,R,opt); if(OL.on&&!netApplying&&!(opt&&opt.remote)) olEvent43({k:'boom',x:x,y:y,z:z,r:R}); return r; };
/* 線上伺服器的 pvp：直接寫成事件 */
var _pvpSend43=pvpSend43; pvpSend43=function(to,dmg,why){ if(OL.on){ if(dmg<=0) return; var r=NET.remotes[to]; olEvent43({k:'pvp',to:to,from:OL.uid,fn:NET.name||'玩家',d:Math.round(dmg),w:why}); hitMark(false); toast('\uD83C\uDFAF 命中 '+(r?r.name:'玩家')+'（-'+Math.round(dmg)+'）'); return; } return _pvpSend43(to,dmg,why); };
/* 線上伺服器裡每個玩家都在本機產生城鎮、政府中心、名店街、動物與車流（不是房客模式，不等房主送資料） */
netGuest=function(){ return netOn()&&!NET.host&&!OL.on; };
/* 線上伺服器的轉帳、交易單：沒有房主轉送，直接寫成事件給對方 */
var _olEv43x=olEv43; olEv43=function(id,val){ if(val&&typeof val==='object'&&!OL.seen[id]&&OL.ready&&val.u!==OL.uid){ var m=null; try{ m=JSON.parse(val.j); }catch(e){} if(m&&m.k==='x'){ OL.seen[id]=1; try{
    if(m.t==='post'){ XN.board=XN.board.filter(function(o){ return o.id!==m.o.id; }); m.o.from=m.from; m.o.fn=m.fn; XN.board.push(m.o); g38render(true); }
    else if(m.t==='unpost'){ XN.board=XN.board.filter(function(o){ return o.id!==m.id; }); g38render(true); }
    else if(m.to===OL.uid||m.to==='*') xRecv(m); }catch(e){ bkgErr(e,'ol x'); } return; } } return _olEv43x(id,val); };
var _xSend43=xSend; xSend=function(to,m){ if(OL.on&&to!=='*'&&m.t!=='post'&&m.t!=='unpost'&&!NET.remotes[to]){ toast('⚠ 對方不在線上，沒有送出'); return false; } if(OL.on&&(m.t==='post'||m.t==='unpost')){ m.k='x'; m.to='*'; m.from=OL.uid; m.fn=NET.name||'玩家'; if(m.t==='post'){ m.o.from=OL.uid; m.o.fn=m.fn; XN.board=XN.board.filter(function(o){ return o.id!==m.o.id; }); XN.board.push(m.o); } else XN.board=XN.board.filter(function(o){ return o.id!==m.id; }); olEvent43(m); return true; } return _xSend43(to,m); };

/* ================= v43 帳號系統升級：註冊／登入後，換電腦、換手機都能接著玩 =================
   帳號資料存在 Firebase（和線上伺服器同一個資料庫，免設定、速度快）。
   位置：priv/id_<帳號雜湊>（只記錄帳號名稱已被使用），priv/ac_<帳號＋密碼雜湊>（存檔本體，不知道密碼就找不到）。
   存檔內容：所有遊戲設定、目前的世界、經營／職業／寵物進度，以及「\uD83D\uDCC2 我的世界存檔」清單裡的每個世界。
   登入後每分鐘檢查一次，有變動就自動上傳；切換分頁、關閉前也會再存一次。舊的 Apps Script 帳號第一次登入時會自動搬過來。 */
var ACC43={key:'',id:'',nick:'',t:0,busy:false,msg:'',sig:'',upT:0,tab:'login',lastErr:''};
var ACC43_SKIP={acct43:1,gid:1,gpw:1,gtok:1,gnick:1,gauto:1,glast:1,bak:1,bakmeta:1,errlog:1,netbak:1,fbok:1};
function acc43Load(){ try{ var o=JSON.parse(localStorage.getItem(LS+'acct43')||'null'); if(o&&o.key){ ACC43.key=o.key; ACC43.id=o.id; ACC43.nick=o.nick||o.id; ACC43.t=o.t||0; ACC43.sync=o.sync||0; } }catch(e){ bkgErr(e,'acc43Load'); } }
function acc43Store(){ try{ if(ACC43.key) localStorage.setItem(LS+'acct43',JSON.stringify({key:ACC43.key,id:ACC43.id,nick:ACC43.nick,t:ACC43.t,sync:ACC43.sync||0})); else localStorage.removeItem(LS+'acct43'); }catch(e){ bkgErr(e,'acc43Store'); } }
acc43Load();
function acc43Ids(id,pw){ var lid=String(id).trim().toLowerCase(); return Promise.all([sha43('bkg3d-id|'+lid),pw!==undefined?sha43('bkg3d-acct|'+lid+'|'+pw):Promise.resolve('')]).then(function(h){ return {idp:'priv/id_'+h[0].slice(0,32),ac:h[1]?'priv/ac_'+h[1].slice(0,40):''}; }); }
function acc43Db(){ return olResolve43().then(function(u){ if(!u) throw new Error('連不上雲端資料庫，請稍後再試'); return u; }); }
function acc43Set(m){ ACC43.msg=m; acc43Render(); }
/* ---- 打包：本機所有遊戲資料＋世界存檔清單 ---- */
function acc43Bundle(){ try{ if(gameOn()) localStorage.setItem(LS+'world',snapshot()); }catch(e){ bkgErr(e,'acc43 snap'); }
  var o={app:'bkg3d',v:43,t:Date.now(),keys:{},slots:[]}; for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); if(k&&k.indexOf(LS)===0){ var kk=k.slice(LS.length); if(!ACC43_SKIP[kk]) o.keys[kk]=localStorage.getItem(k); } }
  var L=typeof slotList==='function'?slotList():[]; return L.reduce(function(pr,m){ return pr.then(function(){ return slotGet(m.id).then(function(d){ if(d) o.slots.push({m:m,d:d}); }).catch(function(){}); }); },Promise.resolve()).then(function(){ return JSON.stringify(o); }); }
function acc43Sig(){ var n=0, h=0; try{ for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); if(k&&k.indexOf(LS)===0&&!ACC43_SKIP[k.slice(LS.length)]){ var v=localStorage.getItem(k)||''; n+=v.length; h=(h*31+v.length+v.charCodeAt(v.length>>1|0))|0; } } }catch(e){ return ''; }
  var L=typeof slotList==='function'?slotList():[]; return n+':'+h+':'+L.map(function(x){ return x.id+x.t; }).join(','); }
var ACC43_PART=2500000;
function acc43Upload(quiet){ if(!ACC43.key||ACC43.busy) return Promise.resolve(false); ACC43.busy=true; if(!quiet) acc43Set('⏳ 打包並上傳存檔…');
  var sig=acc43Sig();
  return acc43Db().then(function(){ return acc43Bundle(); }).then(function(raw){ return gzPack(raw); }).then(function(data){
    var n=Math.max(1,Math.ceil(data.length/ACC43_PART)), parts=[]; for(var i=0;i<n;i++) parts.push(data.slice(i*ACC43_PART,(i+1)*ACC43_PART)); var up='u'+Date.now().toString(36);
    return parts.reduce(function(pr,p,i){ return pr.then(function(){ if(!quiet) acc43Set('⏳ 上傳中 '+(i+1)+' / '+n+' 段…'); return fb43('PUT',ACC43.key+'/part/'+up+'_'+i,p); }); },Promise.resolve()).then(function(){
      var t=Date.now(); return fb43('GET',ACC43.key+'/save').then(function(old){ return fb43('PUT',ACC43.key+'/save',{t:t,n:n,up:up,size:data.length,dev:navigator.userAgent.slice(0,60)}).then(function(){
        if(old&&old.up&&old.up!==up) for(var j=0;j<(old.n||1);j++) fb43('DELETE',ACC43.key+'/part/'+old.up+'_'+j).catch(function(){});
        ACC43.t=t; ACC43.sync=t; ACC43.sig=sig; acc43Store(); ACC43.busy=false; if(!quiet) acc43Set('✅ 已存到雲端（'+Math.round(data.length/1024)+' KB）'); else acc43Render(); return true; }); }); }); })
  .catch(function(e){ ACC43.busy=false; ACC43.lastErr=e.message; if(!quiet) acc43Set('❌ 上傳失敗：'+e.message); return false; }); }
function acc43Fetch(){ return fb43('GET',ACC43.key+'/save').then(function(s){ if(!s||!s.up) return null; var parts=[];
  return Array.from({length:s.n||1}).reduce(function(pr,_,i){ return pr.then(function(){ acc43Set('⏳ 下載中 '+(i+1)+' / '+(s.n||1)+' 段…'); return fb43('GET',ACC43.key+'/part/'+s.up+'_'+i).then(function(p){ if(typeof p!=='string') throw new Error('雲端存檔不完整'); parts.push(p); }); }); },Promise.resolve()).then(function(){ return gzUnpack(parts.join('')); }).then(function(raw){ return {t:s.t,raw:raw}; }); }); }
/* 還原：寫回本機資料與世界清單後重新載入 */
function acc43Apply(raw,why){ var o; try{ o=JSON.parse(raw); }catch(e){ acc43Set('❌ 雲端存檔損壞'); return Promise.resolve(false); } if(!o||o.app!=='bkg3d'||!o.keys){ acc43Set('❌ 這不是積木創作家的存檔'); return Promise.resolve(false); }
  try{ worldBackup('雲端還原前'); }catch(e){ bkgErr(e,'acc43 backup'); } ACC43.restoring=true;
  var keep=localStorage.getItem(LS+'acct43');
  try{ var dels=[]; for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); if(k&&k.indexOf(LS)===0&&!ACC43_SKIP[k.slice(LS.length)]&&!(k.slice(LS.length) in o.keys)) dels.push(k); } dels.forEach(function(k){ if(!/world$|slots$|slotCur$/.test(k)) return; localStorage.removeItem(k); });
    Object.keys(o.keys).forEach(function(k){ if(!ACC43_SKIP[k]) localStorage.setItem(LS+k,o.keys[k]); }); if(keep) localStorage.setItem(LS+'acct43',keep); }
  catch(e){ acc43Set('❌ 這台裝置的儲存空間不足，無法還原'); return Promise.resolve(false); }
  return (o.slots||[]).reduce(function(pr,s){ return pr.then(function(){ return slotPut(s.m.id,s.d).catch(function(){}); }); },Promise.resolve()).then(function(){
    ACC43.sync=o.t||Date.now(); ACC43.t=ACC43.sync; acc43Store(); try{ ACC43.sig=acc43Sig(); }catch(e){}
    toast('✅ '+(why||'已載入雲端存檔')+'，重新載入遊戲…'); setTimeout(function(){ try{ location.reload(); }catch(e){ bkgErr(e,'reload'); } },1200); return true; }); }
function acc43Download(confirmIt){ if(!ACC43.key||ACC43.busy) return; function go(){ ACC43.busy=true; acc43Fetch().then(function(r){ ACC43.busy=false; if(!r){ acc43Set('雲端還沒有存檔，先幫你上傳這台的進度'); acc43Upload(); return; } return acc43Apply(r.raw,'已載入 '+new Date(r.t).toLocaleString()+' 的雲端存檔'); }).catch(function(e){ ACC43.busy=false; acc43Set('❌ 下載失敗：'+e.message); }); }
  if(confirmIt) ask('從雲端載入會取代這台裝置目前的進度（會先備份）。確定嗎？',function(ok){ if(ok!==false) go(); }); else go(); }
/* 登入或註冊成功後：決定要下載雲端還是上傳本機 */
function acc43After(isNew){ acc43Store(); acc43Render(); if(isNew){ acc43Upload(); return; }
  fb43('GET',ACC43.key+'/save').then(function(s){ if(!s||!s.up){ acc43Set('✅ 已登入。雲端還沒有存檔，正在上傳這台的進度…'); acc43Upload(); return; }
    var local=acc43Sig(), fresh=!localStorage.getItem(LS+'world')&&!(typeof slotList==='function'&&slotList().length);
    if(fresh||ACC43.sync===0){ if(fresh){ acc43Set('⏳ 正在載入你的雲端存檔…'); acc43Download(false); return; }
      choice('☁ 你的雲端存檔','雲端存檔時間：'+new Date(s.t).toLocaleString()+'\n這台裝置上也有進度。要用哪一份？',[{l:'⬇ 載入雲端存檔（建議，換電腦時選這個）',fn:function(){ acc43Download(false); }},{l:'⬆ 用這台的進度覆蓋雲端',fn:function(){ acc43Upload(); }},{l:'稍後再說',fn:function(){ acc43Set('⚠ 還沒同步，自動上傳已暫停，請在帳號面板選擇'); ACC43.hold=1; }}]); return; }
    if(s.t>ACC43.sync+1000){ acc43Set('⏳ 雲端有比較新的進度（'+new Date(s.t).toLocaleString()+'），正在下載…'); acc43Download(false); return; }
    acc43Set('✅ 已登入，存檔已是最新'); ACC43.sig=local; }).catch(function(e){ acc43Set('⚠ 已登入，但讀取雲端存檔失敗：'+e.message); }); }
function acc43Check(id,pw){ if(!/^[A-Za-z0-9_\-一-鿿]{3,24}$/.test(id)){ acc43Set('❌ 帳號要 3～24 個字（英文、數字、中文、_ 或 -）'); return false; } if(!pw||pw.length<6){ acc43Set('❌ 密碼至少 6 個字'); return false; } return true; }
function acc43Register(id,pw,pw2,nick){ if(ACC43.busy) return; id=String(id||'').trim(); nick=String(nick||'').trim().slice(0,12)||id; if(!acc43Check(id,pw)) return; if(pw!==pw2){ acc43Set('❌ 兩次密碼不一樣'); return; }
  ACC43.busy=true; acc43Set('⏳ 註冊中…'); acc43Db().then(function(){ return acc43Ids(id,pw); }).then(function(k){ return fb43('GET',k.idp).then(function(ex){ if(ex) throw new Error('這個帳號已經有人用了，換一個試試'); return fb43('PUT',k.idp,{t:{'.sv':'timestamp'}}); }).then(function(){ return fb43('PUT',k.ac+'/meta',{id:id,nick:nick,created:{'.sv':'timestamp'}}); }).then(function(){ return k; }); })
    .then(function(k){ ACC43.busy=false; ACC43.key=k.ac; ACC43.id=id; ACC43.nick=nick; ACC43.sync=0; toast('\uD83C\uDF89 註冊成功，歡迎 '+nick+'！'); acc43Set('\uD83C\uDF89 註冊成功！正在把目前進度存到雲端…'); acc43After(true); })
    .catch(function(e){ ACC43.busy=false; acc43Set('❌ 註冊失敗：'+e.message); }); }
function acc43Login(id,pw){ if(ACC43.busy) return; id=String(id||'').trim(); if(!id||!pw){ acc43Set('請輸入帳號和密碼'); return; } ACC43.busy=true; acc43Set('⏳ 登入中…');
  acc43Db().then(function(){ return acc43Ids(id,pw); }).then(function(k){ return fb43('GET',k.ac+'/meta').then(function(m){
      if(m){ ACC43.busy=false; ACC43.key=k.ac; ACC43.id=m.id||id; ACC43.nick=m.nick||id; ACC43.sync=0; toast('\uD83D\uDC64 已登入 '+ACC43.nick); acc43After(false); return; }
      return fb43('GET',k.idp).then(function(ex){ if(ex){ ACC43.busy=false; acc43Set('❌ 密碼錯誤'); return; } return acc43Legacy(id,pw,k); }); }); })
    .catch(function(e){ ACC43.busy=false; acc43Set('❌ 登入失敗：'+e.message); }); }
/* 舊的 Apps Script 帳號：登入成功就把存檔搬到新系統 */
function acc43Legacy(id,pw,k){ if(!CLOUD.gas){ ACC43.busy=false; acc43Set('❌ 找不到這個帳號，請先註冊'); return; } acc43Set('⏳ 新系統找不到這個帳號，正在檢查舊的雲端帳號…');
  var tm=new Promise(function(ok,no){ setTimeout(function(){ no(new Error('舊伺服器沒有回應')); },20000); });
  return Promise.race([gasCall({action:'login',id:id,pw:pwHash(id,pw)}),tm]).then(function(j){ CLOUD.id=id; CLOUD.tok=j.tok||''; acc43Set('⏳ 找到舊帳號，正在搬移存檔…');
      return fb43('PUT',k.idp,{t:{'.sv':'timestamp'},from:'gas'}).then(function(){ return fb43('PUT',k.ac+'/meta',{id:id,nick:j.nick||id,created:{'.sv':'timestamp'},from:'gas'}); }).then(function(){ ACC43.key=k.ac; ACC43.id=id; ACC43.nick=j.nick||id; ACC43.sync=0; acc43Store();
        return cloudGet(function(i,n){ acc43Set('⏳ 從舊伺服器下載 '+(i+1)+' / '+n+' 段…'); }).then(function(r){ ACC43.busy=false; var raw=r&&(r.raw||r.data); if(!raw){ acc43After(true); return; } return gzUnpack(raw).then(function(txt){ return acc43Apply(txt,'舊帳號的存檔已搬到新系統').then(function(){ setTimeout(function(){ acc43Upload(true); },100); }); }); }); }); })
    .catch(function(e){ ACC43.busy=false; acc43Set(/密碼錯誤|不存在|找不到/.test(e.message)?'❌ 找不到這個帳號或密碼錯誤，第一次玩請按「註冊」':'❌ 找不到這個帳號（'+e.message+'），第一次玩請按「註冊」'); }); }
function acc43Logout(){ var go=function(){ ACC43.key=''; ACC43.id=''; ACC43.nick=''; ACC43.sync=0; ACC43.t=0; acc43Store(); acc43Set('已登出。這台裝置上的進度還在，但不會再自動存到雲端。'); };
  if(ACC43.key&&acc43Sig()!==ACC43.sig) acc43Upload(true).then(go); else go(); }
function acc43Chpw(oldpw,npw,npw2){ if(!ACC43.key) return; if(!npw||npw.length<6||npw!==npw2){ acc43Set('❌ 新密碼至少 6 個字，而且兩次要一樣'); return; } ACC43.busy=true; acc43Set('⏳ 更改密碼中…');
  acc43Ids(ACC43.id,oldpw).then(function(k){ if(k.ac!==ACC43.key) throw new Error('目前的密碼不對'); return acc43Ids(ACC43.id,npw); }).then(function(k2){ var old=ACC43.key; return fb43('GET',old).then(function(all){ return fb43('PUT',k2.ac,all); }).then(function(){ return fb43('DELETE',old); }).then(function(){ ACC43.key=k2.ac; acc43Store(); ACC43.busy=false; acc43Set('✅ 密碼已更改'); }); })
    .catch(function(e){ ACC43.busy=false; acc43Set('❌ '+e.message); }); }
/* 自動同步：每 60 秒檢查一次，有變動就上傳；切到背景時也上傳 */
setInterval(function(){ try{ if(!ACC43.key||ACC43.busy||ACC43.hold) return; if(Date.now()-ACC43.upT<55000) return; var s=acc43Sig(); if(s&&s!==ACC43.sig){ ACC43.upT=Date.now(); acc43Upload(true); } }catch(e){ bkgErr(e,'acc43 auto'); } },15000);
document.addEventListener('visibilitychange',function(){ if(document.hidden&&ACC43.key&&!ACC43.busy&&!ACC43.hold){ try{ if(gameOn()) localStorage.setItem(LS+'world',snapshot()); }catch(e){} if(acc43Sig()!==ACC43.sig){ ACC43.upT=Date.now(); acc43Upload(true); } } });
/* ---- 介面：開始畫面的帳號按鈕＋帳號視窗 ---- */
(function(){ var st=document.createElement('style'); st.textContent=['#bkg-root .bkg-acct43{position:absolute;inset:0;z-index:95;display:none;align-items:center;justify-content:center;background:rgba(5,3,20,.72)}',
  '#bkg-root .bkg-acct43.open{display:flex}#bkg-root .bkg-acct43 .bx{width:min(380px,92%);max-height:92%;overflow:auto;background:#141030;color:#fff;border:1px solid #6b4cff;border-radius:16px;box-shadow:0 0 30px rgba(255,79,216,.35);padding:16px;font:14px system-ui,sans-serif}',
  '#bkg-root .bkg-acct43 h3{margin:0 0 10px;font-size:18px;color:#ffe6ff;text-shadow:0 0 10px #ff4fd8}#bkg-root .bkg-acct43 input{width:100%;box-sizing:border-box;margin:4px 0;padding:9px 10px;border-radius:9px;border:1px solid #4a3d8a;background:#0b0820;color:#fff;font-size:15px}',
  '#bkg-root .bkg-acct43 button{border:0;border-radius:10px;padding:9px 12px;margin:4px 0;cursor:pointer;font-weight:bold;font-size:14px;background:#3a3466;color:#fff}#bkg-root .bkg-acct43 button.go{background:linear-gradient(90deg,#ff4fd8,#7a5cff);width:100%}',
  '#bkg-root .bkg-acct43 .tabs{display:flex;gap:6px;margin-bottom:8px}#bkg-root .bkg-acct43 .tabs button{flex:1;margin:0}#bkg-root .bkg-acct43 .tabs button.on{background:#ff4fd8}#bkg-root .bkg-acct43 .msg{min-height:18px;margin-top:8px;font-size:13px;color:#ffd6f5;white-space:pre-line}#bkg-root .bkg-acct43 small{opacity:.7}',
  '#bkg-root .bkg-acctbtn43{display:block;width:100%;margin-top:8px;padding:10px;border-radius:12px;border:2px solid #33e1ff;background:rgba(51,225,255,.12);color:#dffaff;font-weight:bold;font-size:15px;cursor:pointer;box-shadow:0 0 12px rgba(51,225,255,.35)}'].join('\n'); root.appendChild(st);
  var m=document.createElement('div'); m.className='bkg-acct43'; m.innerHTML='<div class="bx"></div>'; root.appendChild(m);
  m.addEventListener('click',function(e){ e.stopPropagation(); if(e.target===m){ m.classList.remove('open'); return; } var t=e.target.closest('[data-a43]'); if(!t) return; acc43Act(t.dataset.a43); });
  ['keydown','pointerdown','wheel','keyup'].forEach(function(ev){ m.addEventListener(ev,function(e){ e.stopPropagation(); if(ev==='keydown'&&e.key==='Enter'){ var g=m.querySelector('button.go'); if(g) g.click(); } }); });
  var stc=$('.bkg-start'), card=stc&&stc.querySelector('.bkg-card'); var b=document.createElement('button'); b.className='bkg-acctbtn43'; b.setAttribute('data-a43btn','1'); (card||root).appendChild(b); b.addEventListener('click',function(e){ e.stopPropagation(); acc43Open(); });
  var nw=$('[data-act=tomenu]')||$('[data-act=newworld]'); if(nw){ var mb=document.createElement('button'); mb.setAttribute('data-act','acct43'); mb.textContent='\uD83D\uDC64 帳號與雲端存檔（換電腦接著玩）'; nw.parentNode.insertBefore(mb,nw); } })();
var _doAct43=doAct; doAct=function(a){ if(a==='acct43'){ try{ closeMenu(); }catch(e){} acc43Open(); return; } return _doAct43(a); };
function acc43Btn(){ var b=$('.bkg-acctbtn43'); if(!b) return; b.innerHTML=ACC43.key?'\uD83D\uDC64 '+escHTML(ACC43.nick)+'・☁ 已登入，自動存到雲端'+(ACC43.t?'<br><small style="font-weight:normal;opacity:.8">最後同步 '+new Date(ACC43.t).toLocaleString()+'</small>':''):'\uD83D\uDC64 登入／註冊帳號<br><small style="font-weight:normal;opacity:.85">換電腦、換手機也能接著玩</small>'; }
function acc43Open(){ $('.bkg-acct43').classList.add('open'); acc43Render(); }
function acc43Render(){ acc43Btn(); var m=$('.bkg-acct43'); if(!m||!m.classList.contains('open')) return; var bx=m.firstChild, h='';
  if(ACC43.key){ h='<h3>\uD83D\uDC64 '+escHTML(ACC43.nick)+'</h3><div>帳號：<b>'+escHTML(ACC43.id)+'</b></div><div style="margin:6px 0">☁ 最後同步：'+(ACC43.t?new Date(ACC43.t).toLocaleString():'還沒有')+'<br><small>有變動會每分鐘自動存到雲端，換電腦登入同一個帳號就會自動載入。</small></div>'+
      '<button class="go" data-a43="up">⬆ 立即存到雲端</button><button data-a43="down" style="width:100%">⬇ 從雲端重新載入</button>'+
      '<details style="margin-top:6px"><summary style="cursor:pointer">\uD83D\uDD11 更改密碼</summary><input type="password" data-f="op" placeholder="目前的密碼"><input type="password" data-f="np" placeholder="新密碼（至少 6 個字）"><input type="password" data-f="np2" placeholder="再輸入一次新密碼"><button data-a43="chpw" style="width:100%">確定更改</button></details>'+
      '<div style="display:flex;gap:6px;margin-top:6px"><button data-a43="logout" style="flex:1">\uD83D\uDEAA 登出</button><button data-a43="close" style="flex:1">關閉</button></div>'; }
  else { var reg=ACC43.tab==='reg'; h='<h3>\uD83D\uDC64 積木創作家帳號</h3><div class="tabs"><button data-a43="tab:login" class="'+(reg?'':'on')+'">登入</button><button data-a43="tab:reg" class="'+(reg?'on':'')+'">註冊新帳號</button></div>'+
      '<input data-f="id" placeholder="帳號（3～24 字，英文、數字或中文）" autocomplete="username" value="'+escHTML(ACC43.lastId||'')+'"><input type="password" data-f="pw" placeholder="密碼（至少 6 個字）" autocomplete="'+(reg?'new-password':'current-password')+'">'+
      (reg?'<input type="password" data-f="pw2" placeholder="再輸入一次密碼" autocomplete="new-password"><input data-f="nick" placeholder="暱稱（可不填）">':'')+
      '<button class="go" data-a43="'+(reg?'reg':'login')+'">'+(reg?'✨ 註冊並把目前進度存到雲端':'\uD83D\uDD13 登入')+'</button><button data-a43="close" style="width:100%">稍後再說</button>'+
      '<div style="font-size:12px;opacity:.7;margin-top:6px">登入後，這台裝置的進度（所有世界、金錢、公司、寵物…）會自動存到雲端；在別台電腦登入同一個帳號就會自動載入。'+(reg?'':' 以前用舊版註冊的帳號也可以直接登入，存檔會自動搬過來。')+'</div>'; }
  var vals={}; bx.querySelectorAll('input[data-f]').forEach(function(i){ vals[i.dataset.f]=i.value; });
  bx.innerHTML=h+'<div class="msg">'+escHTML(ACC43.msg||'')+'</div>'; bx.querySelectorAll('input[data-f]').forEach(function(i){ if(vals[i.dataset.f]!==undefined&&i.type==='password') i.value=vals[i.dataset.f]; else if(vals[i.dataset.f]) i.value=vals[i.dataset.f]; }); }
function acc43Act(a){ var bx=$('.bkg-acct43 .bx'); function f(k){ var i=bx.querySelector('[data-f='+k+']'); return i?i.value:''; }
  if(a.indexOf('tab:')===0){ ACC43.tab=a.slice(4); ACC43.msg=''; acc43Render(); return; }
  if(a==='close'){ $('.bkg-acct43').classList.remove('open'); return; }
  if(a==='login'){ ACC43.lastId=f('id'); acc43Login(f('id'),f('pw')); return; }
  if(a==='reg'){ ACC43.lastId=f('id'); acc43Register(f('id'),f('pw'),f('pw2'),f('nick')); return; }
  if(a==='up'){ ACC43.hold=0; acc43Upload(); return; } if(a==='down'){ acc43Download(true); return; }
  if(a==='logout'){ acc43Logout(); return; } if(a==='chpw'){ acc43Chpw(f('op'),f('np'),f('np2')); return; } }
acc43Btn();
/* 開啟遊戲時，已登入就檢查雲端有沒有比較新的進度（別台電腦玩過） */
setTimeout(function(){ if(!ACC43.key) return; acc43Db().then(function(){ return fb43('GET',ACC43.key+'/save'); }).then(function(s){ if(s&&s.up&&s.t>(ACC43.sync||0)+1000){ ACC43.hold=1; choice('☁ 雲端有比較新的進度','你在 '+new Date(s.t).toLocaleString()+' 用別的裝置玩過。要載入嗎？',[{l:'⬇ 載入雲端進度',fn:function(){ ACC43.hold=0; acc43Download(false); }},{l:'⬆ 保留這台的進度並覆蓋雲端',fn:function(){ ACC43.hold=0; acc43Upload(); }}]); } else ACC43.sig=acc43Sig(); }).catch(function(){}); },2500);
/* 舊的帳號區塊（政府與經濟面板裡）改成打開新的帳號視窗 */
acctHTML=function(){ return '<div class="rw">\uD83D\uDC64 帳號系統已升級：換電腦登入就能接著玩。<br><button data-a43open="1" style="margin-top:6px;padding:8px 14px;border-radius:10px;border:0;background:#7a5cff;color:#fff;font-weight:bold;cursor:pointer">開啟帳號視窗'+(ACC43.key?'（已登入 '+escHTML(ACC43.nick)+'）':'')+'</button></div>'; };
document.addEventListener('click',function(e){ var t=e.target.closest&&e.target.closest('[data-a43open]'); if(!t) return; e.stopPropagation(); acc43Open(); },true);
/* 還原後重新載入前，不要讓關閉頁面時的自動存檔把剛還原的資料蓋掉 */
var _g38Save43=g38Save; g38Save=function(){ if(ACC43.restoring) return; return _g38Save43(); };
var _carSave43=carSave; carSave=function(){ if(ACC43.restoring) return; return _carSave43.apply(this,arguments); };
var _slotSync43=slotSync; slotSync=function(){ if(ACC43.restoring) return; return _slotSync43.apply(this,arguments); };
var _gameOn43=gameOn; gameOn=function(){ return ACC43.restoring?false:_gameOn43(); };
