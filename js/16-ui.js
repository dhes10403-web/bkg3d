/* 積木創作家 3D 模組 16-ui：介面與除錯介面（必須最後載入） */

/* ================= 生存介面 ================= */
var HEART=(function(){ function mk(fill){ var c=document.createElement('canvas'); c.width=c.height=9; var x=c.getContext('2d'); var px=[[1,1],[2,1],[6,1],[7,1],[0,2],[1,2],[2,2],[3,2],[5,2],[6,2],[7,2],[8,2],[0,3],[1,3],[2,3],[3,3],[4,3],[5,3],[6,3],[7,3],[8,3],[1,4],[2,4],[3,4],[4,4],[5,4],[6,4],[7,4],[2,5],[3,5],[4,5],[5,5],[6,5],[3,6],[4,6],[5,6],[4,7]]; px.forEach(function(p){ x.fillStyle=fill==='e'?'rgba(0,0,0,.45)':(fill==='h'&&p[0]>4?'rgba(0,0,0,.45)':'#e8333a'); x.fillRect(p[0],p[1],1,1); }); if(fill!=='e'){ x.fillStyle='#ff9a9a'; x.fillRect(2,2,1,1); } return c.toDataURL(); } return {f:mk('f'),h:mk('h'),e:mk('e')}; })();
var FOOD=(function(){ function mk(fill){ var c=document.createElement('canvas'); c.width=c.height=9; var x=c.getContext('2d'); var px=[[4,1],[5,1],[3,2],[4,2],[5,2],[6,2],[2,3],[3,3],[4,3],[5,3],[6,3],[2,4],[3,4],[4,4],[5,4],[6,4],[3,5],[4,5],[5,5],[2,6],[1,7],[2,7]]; px.forEach(function(p){ var bone=p[1]>=6; x.fillStyle=fill==='e'?'rgba(0,0,0,.45)':(fill==='h'&&p[0]>=4&&!bone?'rgba(0,0,0,.45)':(bone?'#f2f2ee':'#b8662a')); x.fillRect(p[0],p[1],1,1); }); return c.toDataURL(); } return {f:mk('f'),h:mk('h'),e:mk('e')}; })();
var SHIELD=(function(){ function mk(f){ var c=document.createElement('canvas'); c.width=c.height=9; var x=c.getContext('2d'); for(var y=1;y<8;y++){ var w=y<5?7:9-y*1-(y-5); var x0=Math.floor((9-w)/2); for(var xx=x0;xx<x0+w;xx++){ x.fillStyle=f==='e'?'rgba(0,0,0,.4)':(f==='h'&&xx>4?'rgba(0,0,0,.4)':'#cfd6de'); x.fillRect(xx,y,1,1); } } if(f!=='e'){ x.fillStyle='#fff'; x.fillRect(2,2,1,2); } return c.toDataURL(); } return {f:mk('f'),h:mk('h'),e:mk('e')}; })();
function renderStats(){
  var H=$('.bkg-hearts'), F=$('.bkg-food'); if(!H) return; var AP=$('.bkg-arm'), ap=armorPts(); AP.style.display=ap?'flex':'none'; if(AP.children.length!==10){ AP.innerHTML=''; for(var q=0;q<10;q++) AP.appendChild(document.createElement('i')); } for(q=0;q<10;q++){ var av=ap-q*2; AP.children[q].style.backgroundImage='url('+(av>=2?SHIELD.f:av===1?SHIELD.h:SHIELD.e)+')'; }
  if(H.children.length!==10){ H.innerHTML=''; F.innerHTML=''; for(var i=0;i<10;i++){ H.appendChild(document.createElement('i')); F.appendChild(document.createElement('i')); } }
  for(var j=0;j<10;j++){ var hv=hero.hp-j*2, fv=hero.food-j*2; H.children[j].style.backgroundImage='url('+(hv>=2?HEART.f:hv===1?HEART.h:HEART.e)+')'; F.children[j].style.backgroundImage='url('+(fv>=2?FOOD.f:fv===1?FOOD.h:FOOD.e)+')'; }
}
function slotEl(s,i,cls){
  var e=document.createElement('div'); e.className='bkg-slotc'+(cls?' '+cls:''); e.dataset.i=i;
  if(s){ e.style.backgroundImage='url('+iconURL(s.id)+')'; e.title=ITEMS[s.id].n; if(s.n>1){ var b=document.createElement('b'); b.textContent=s.n; e.appendChild(b); } if(ITEMS[s.id].tool){ var d=document.createElement('s'); var f=s.d/ITEMS[s.id].tool.dur; d.style.width=(f*90)+'%'; d.style.background=f>0.5?'#3c3':f>0.2?'#ec3':'#e33'; e.appendChild(d); } }
  return e;
}
function renderHotbar(){
  var hb=$('.bkg-hotbar'); if(!hb) return; hb.innerHTML='';
  for(var i=0;i<9;i++){ (function(i){ var e=slotEl(inv[i],i,i===sel?'on':''); e.addEventListener('pointerdown',function(ev){ ev.stopPropagation(); sel=i; renderHotbar(); }); hb.appendChild(e); })(i); }
  var s=inv[sel]; if(s&&hbName!==s.id){ hbName=s.id; toast(ITEMS[s.id].n); } else if(!s) hbName=null;
}
var hbName=null, invOpen=false, invStation=0;
var craftCat='全部', craftOnly=false;
function openInv(station,chestKey){
  invOpen=true; invPick=-1; invStation=station||(stationNear(19)?19:stationNear(18)?18:0); openChestKey=chestKey||null;
  if(document.pointerLockElement) document.exitPointerLock();
  primaryDown=false; $('.bkg-inv').classList.add('open'); renderInv();
}
function closeInv(){ invOpen=false; openChestKey=null; $('.bkg-inv').classList.remove('open'); renderHotbar(); updateLockHint(); }
function hasStation(st){ if(!st) return true; if(invStation===st) return true; return stationNear(st); }
/* 格子：'i'+n 背包、'a'+n 裝備、'c'+n 箱子 */
function getSlot(k){ var t=k[0], n=+k.slice(1); if(t==='i') return inv[n]; if(t==='a'){ var a=hero.armor[n]; return a?{id:a.id,n:1,d:a.d}:null; } return chestOf(openChestKey)[n]; }
function setSlot(k,v){ var t=k[0], n=+k.slice(1); if(t==='i') inv[n]=v; else if(t==='a'){ hero.armor[n]=v?{id:v.id,d:v.d}:null; armorVisual(); } else chestOf(openChestKey)[n]=v; }
function slotAccepts(k,v){ if(!v) return true; if(k[0]==='a') return !!(ITEMS[v.id].armor&&ITEMS[v.id].armor.slot===+k.slice(1)); return true; }
function clickSlot(k){
  if(invPick===-1||invPick===null){ if(getSlot(k)) invPick=k; renderInv(); return; }
  if(invPick===k){ invPick=-1; renderInv(); return; }
  var a=getSlot(invPick), b=getSlot(k);
  if(a&&b&&a.id===b.id&&!ITEMS[a.id].tool&&!ITEMS[a.id].armor&&k[0]!=='a'){ var mv=Math.min(a.n,stackOf(a.id)-b.n); b.n+=mv; a.n-=mv; setSlot(k,b); setSlot(invPick,a.n?a:null); }
  else if(slotAccepts(k,a)&&slotAccepts(invPick,b)){ setSlot(invPick,b); setSlot(k,a); }
  else { snd('err'); }
  invPick=-1; renderInv(); renderStats();
}
function quickMove(k){
  var v=getSlot(k); if(!v) return;
  if(k[0]==='i'&&ITEMS[v.id].armor){ var sl=ITEMS[v.id].armor.slot, old=hero.armor[sl]; hero.armor[sl]={id:v.id,d:v.d!==undefined?v.d:ITEMS[v.id].armor.dur}; setSlot(k,old?{id:old.id,n:1,d:old.d}:null); armorVisual(); snd('pick'); }
  else if(k[0]==='a'){ var free=inv.indexOf(null); if(free<0){ toast('背包滿了'); return; } inv[free]={id:v.id,n:1,d:v.d}; hero.armor[+k.slice(1)]=null; armorVisual(); }
  else if(k[0]==='c'){ var left=addItem(v.id,v.n); if(left===v.n) return; v.n=left; setSlot(k,left?v:null); }
  else if(openChestKey){ var c=chestOf(openChestKey), st=stackOf(v.id), n=v.n;
    for(var i=0;i<27&&n>0;i++){ if(c[i]&&c[i].id===v.id&&c[i].n<st&&!ITEMS[v.id].tool){ var m=Math.min(n,st-c[i].n); c[i].n+=m; n-=m; } }
    for(i=0;i<27&&n>0;i++){ if(!c[i]){ c[i]={id:v.id,n:n,d:v.d}; n=0; } } v.n=n; setSlot(k,n?v:null); }
  invPick=-1; renderInv(); renderStats(); renderHotbar();
}
function mkSlot(k,cls,hint){ var v=getSlot(k), e=slotEl(v,k,cls+(invPick===k?' pick':'')); if(!v&&hint){ e.classList.add('hint'); e.textContent=hint; }
  var last=0; e.addEventListener('click',function(){ var now=Date.now(); if(now-last<330){ last=0; invPick=-1; quickMove(k); return; } last=now; clickSlot(k); });
  e.addEventListener('contextmenu',function(ev){ ev.preventDefault(); quickMove(k); }); return e; }
function renderInv(){
  $('.bkg-station').textContent=openChestKey?'\uD83D\uDCE6 箱子':((hasStation(19)?'\uD83D\uDD25 熔爐 ':'')+(hasStation(18)?'\uD83D\uDEE0 工作台 ':'')+((hasStation(18)||hasStation(19))?'在旁邊':'（靠近工作台或熔爐可製作更多）'));
  var ar=$('.bkg-armor'); ar.innerHTML=''; ['頭','身','腿','腳'].forEach(function(h,i){ ar.appendChild(mkSlot('a'+i,'ar',h)); });
  $('.bkg-armorpts').textContent='\uD83D\uDEE1 '+armorPts();
  var ch=$('.bkg-chestgrid'); ch.innerHTML=''; ch.style.display=openChestKey?'grid':'none';
  if(openChestKey) for(var c=0;c<27;c++) ch.appendChild(mkSlot('c'+c,''));
  var g=$('.bkg-invgrid'); g.innerHTML='';
  var order=[]; for(var i=9;i<36;i++) order.push(i); for(i=0;i<9;i++) order.push(i);
  order.forEach(function(i){ g.appendChild(mkSlot('i'+i,i<9?'hb':'')); });
  var pk=invPick&&invPick!==-1?getSlot(invPick):null; $('.bkg-invtip').textContent=pk?('已選取：'+ITEMS[pk.id].n+(pk.d!==undefined&&ITEMS[pk.id].tool?'（耐久 '+pk.d+'/'+ITEMS[pk.id].tool.dur+'）':'')+'，點另一格交換'):'點一格選取再點另一格交換；點兩下（或右鍵）快速移動／穿上裝備。';
  var tabs=$('.bkg-ctabs'); tabs.innerHTML='';
  ['全部','基礎','工具','武器','裝備','方塊','食物','裝飾','電器','交通','載具','熔爐'].forEach(function(cn){ var b=document.createElement('button'); b.textContent=cn; b.classList.toggle('on',craftCat===cn); b.addEventListener('click',function(){ craftCat=cn; renderInv(); }); tabs.appendChild(b); });
  var ob=document.createElement('button'); ob.textContent=craftOnly?'✔ 只顯示可製作':'只顯示可製作'; ob.classList.toggle('on',craftOnly); ob.addEventListener('click',function(){ craftOnly=!craftOnly; renderInv(); }); tabs.appendChild(ob);
  var cl=$('.bkg-craft'), keep=cl.scrollTop; cl.innerHTML='';
  if(openChestKey){ cl.style.display='none'; return; } cl.style.display='';
  var list=RECIPES.filter(function(r){ return craftCat==='全部'||r.cat===craftCat; }).map(function(r){ var ok=r.i.every(function(q){ return countItem(q[0])>=q[1]; }), st=hasStation(r.st); return {r:r,ok:ok&&st,st:st}; });
  if(craftOnly) list=list.filter(function(L){ return L.ok; });
  list.sort(function(a,b){ return (b.ok?2:0)+(b.st?1:0)-((a.ok?2:0)+(a.st?1:0)); });
  if(!list.length){ var em=document.createElement('div'); em.className='bkg-rcempty'; em.textContent='目前沒有可以製作的東西，先去收集材料吧！'; cl.appendChild(em); }
  list.forEach(function(L){ var r=L.r, row=document.createElement('div'); row.className='bkg-rc'+(L.ok?'':' no');
    var ic=document.createElement('div'); ic.className='ic'; ic.style.backgroundImage='url('+iconURL(r.o[0])+')'; row.appendChild(ic);
    var it=ITEMS[r.o[0]], nm=document.createElement('div'); nm.className='nm'; nm.textContent=it.n+(r.o[1]>1?' ×'+r.o[1]:'');
    var sub=it.tool?('攻擊 '+it.tool.dmg+(it.tool.kind!=='sword'?'・速度 '+it.tool.speed:'')+'・耐久 '+it.tool.dur):it.armor?('防禦 +'+it.armor.pts+'・耐久 '+it.armor.dur):it.food?('飽食 +'+it.food+(it.heal?'・回血 +'+it.heal:'')):'';
    if(r.st||sub){ var tg=document.createElement('div'); tg.className='tag'; tg.textContent=[r.st===18?'需要工作台':r.st===19?'需要熔爐':'',sub].filter(Boolean).join('｜'); nm.appendChild(tg); } row.appendChild(nm);
    var ing=document.createElement('div'); ing.className='ing'; r.i.forEach(function(q){ var sp=document.createElement('span'); if(countItem(q[0])<q[1]) sp.className='miss'; var ii=document.createElement('i'); ii.style.backgroundImage='url('+iconURL(q[0])+')'; ii.title=ITEMS[q[0]].n; sp.appendChild(ii); sp.appendChild(document.createTextNode(countItem(q[0])+'/'+q[1])); ing.appendChild(sp); }); row.appendChild(ing);
    var bt=document.createElement('button'); bt.textContent='製作'; bt.addEventListener('click',function(){ if(!L.ok){ snd('err'); return; } r.i.forEach(function(q){ takeItem(q[0],q[1]); }); var left=addItem(r.o[0],r.o[1]); if(left) dropItem(r.o[0],left,hero.pos.x,hero.pos.y+2,hero.pos.z); snd('pick'); buzz(10); renderInv(); }); row.appendChild(bt);
    cl.appendChild(row); });
  cl.scrollTop=keep;
}
function dropSel(fromInv){
  var k=fromInv&&invPick&&invPick!==-1?invPick:'i'+sel, v=getSlot(k); if(!v) return;
  var n=fromInv?v.n:1; dropAhead(v.id,n); v.n-=n; setSlot(k,v.n>0?v:null); invPick=-1; renderHotbar(); renderStats(); if(invOpen) renderInv();
}
function dropAhead(id,n){ var d=new V3(-Math.sin(cam.theta),0,-Math.cos(cam.theta)); dropItem(id,n,hero.pos.x+d.x*2.5,hero.pos.y+3,hero.pos.z+d.z*2.5); var dd=drops[drops.length-1]; dd.age=-1; dd.vx=d.x*5; dd.vz=d.z*5; }
$('.bkg-invclose').addEventListener('click',closeInv);
$('.bkg-dropbtn').addEventListener('click',function(){ dropSel(true); });

/* ================= 模式 ================= */
function setMode(m,silent,walk){
  S.mode=m; root.classList.toggle('bkg-surv',m==='survival');
  $$('.bkg-modes button').forEach(function(b){ b.classList.toggle('on',b.dataset.mode===m); });
  if(m==='survival'){
    if(moving||stamp) cancelPending(); hideHover(); S.fly=false;
    if(!S.walking){ S.walking=true; root.classList.add('bkg-walking'); }
    hero.obj.visible=S.view!=='fp'; if(heroSolid(hero.pos.x,hero.pos.y,hero.pos.z)||hero.pos.y<=0) spawnHeroAt(hero.pos.x,hero.pos.z); else { if(hero.obj.parent!==scene&&!S.driving){ if(hero.obj.parent) hero.obj.parent.remove(hero.obj); scene.add(hero.obj); } }
    if(cam.radius>24) cam.radius=16; renderHotbar(); renderStats();
    if(!silent) toast('生存模式：按住挖掘、點一下放置。城市裡的村民可以交易、幫忙！');
  } else {
    hero.dead=false; $('.bkg-dead').classList.remove('open'); if(invOpen) closeInv();
    if(document.pointerLockElement) document.exitPointerLock();
    mobs.slice().forEach(removeMob);
    if(walk) { if(!S.walking){ S.walking=true; root.classList.add('bkg-walking'); } }
    else if(S.walking&&!S.driving){ cam.target.copy(hero.pos); setWalking(false); }
    if(!silent) toast('沙盒無限建造模式');
  }
  updateFPClass(); refreshUndo(); renderOpts(); renderTut();
}
function updateFPClass(){ root.classList.toggle('bkg-fp',!!fpActive()); }
function setView(v){ S.view=v; $$('[data-act=view]').forEach(function(b){ if(b.parentNode.classList.contains('bkg-grid2')) b.textContent='\uD83D\uDC41 視角：'+(v==='fp'?'第一人稱':'第三人稱'); }); if(S.walking&&!S.driving) hero.obj.visible=v!=='fp'; if(v==='tp'){ cam.radius=Math.min(cam.radius,18); cam.phi=1.15; } updateFPClass(); try{ localStorage.setItem(LS+'view',v); }catch(e){ bkgErr(e,'w_ui2'); } }
function newWorld(mode){
  if(veh){ scene.remove(veh.g); veh=null; S.driving=false; engineSound(false); root.classList.remove('bkg-driving','bkg-air'); }
  moving=null; stamp=null; clearAll(); resetWorld(); drops.forEach(function(d){ scene.remove(d.obj); }); drops=[]; mobs.slice().forEach(removeMob);
  S.seed=(netSeedNext||Math.floor(Math.random()*900000)+1000); S.tv=2; S.time=0.05; hist=[]; redo=[];
  chestStore.clear(); hero.armor=[null,null,null,null]; armorVisual(); arrows.forEach(function(q){ scene.remove(q.m); }); arrows=[];
  for(var i=0;i<36;i++) inv[i]=null; sel=0; hero.hp=20; hero.food=20; hero.exh=0; hero.spawn=null; hero.dead=false;
  var sp=findSpawn(); hero.pos.copy(sp); cam.target.copy(sp); cam.radius=mode==='survival'?16:60; cam.phi=0.95;
  if(mode==='creative'){ S.walking=false; root.classList.remove('bkg-walking'); hero.obj.visible=false; }
  else { S.walking=true; root.classList.add('bkg-walking'); spawnHeroAt(sp.x,sp.z); }
  markers=[]; navTarget=null; renderMarkers(); if(mode==='survival') tutStart(); else { tutStep=-1; renderTut(); }
  setMode(mode,true); updateChunks(sp,40); changed(); renderHotbar(); renderStats(); refreshUndo();
}
function doAct(a){
  if(a==='rot') rotateGhost();
  else if(a==='undo') undo();
  else if(a==='redo') doRedo();
  else if(a==='full') toggleFull();
  else if(a==='menu'){ var m=$('.bkg-menu'); if(!m.classList.contains('open')){ renderSlots(); renderMarkers(); if(document.pointerLockElement) document.exitPointerLock(); } m.classList.toggle('open'); }
  else if(a==='inv'){ if(invOpen) closeInv(); else openInv(); }
  else if(a==='view') setView(S.view==='fp'?'tp':'fp');
  else if(a==='sprint'){ sprintBtn=!sprintBtn; $('.bkg-sprintbtn').classList.toggle('on',sprintBtn); var rb_=$('.bkg-runbtn'); if(rb_) rb_.classList.toggle('on',sprintBtn); }
  else if(a==='respawn') respawn();
  else if(a==='export'){ var blob=new Blob([snapshot()],{type:'application/json'}); var u=URL.createObjectURL(blob); download('my-brick-world.json',u); setTimeout(function(){ URL.revokeObjectURL(u); },3000); }
  else if(a==='import') $('.bkg-file').click();
  else if(a==='shot'){ hideHover(); renderer.render(scene,camera); download('my-bricks.png',canvas.toDataURL('image/png')); toast('截圖已下載'); }
  else if(a==='newworld'){ ask('建立新世界會取代目前的世界（請先用存檔欄位儲存），確定嗎？',function(){ closeMenu(); newWorld(S.mode); toast('新世界已建立'); }); }
  else if(a==='home'){ var sp=hero.spawn?new V3(hero.spawn[0],hero.spawn[1],hero.spawn[2]):findSpawn(); if(S.driving) return; if(S.walking) spawnHeroAt(sp.x,sp.z); cam.target.copy(sp); closeMenu(); toast('已回到出生點'); }
  else if(a==='cycle'){ S.cycle=!S.cycle; $('[data-act=cycle]').textContent='\uD83D\uDD52 日夜循環：'+(S.cycle?'開':'關'); if(!S.cycle) applyTheme(S.theme); }
  else if(a==='fly'){ S.fly=!S.fly; $('[data-act=fly]').textContent='\uD83D\uDD4A 角色飛行：'+(S.fly?'開':'關'); }
  else if(a==='quality'){ S.quality=S.quality==='high'?'low':'high'; applyQuality(); }
  else if(a==='dist'){ VIEW_R=VIEW_R===3?4:VIEW_R===4?6:3; $('[data-act=dist]').textContent='\uD83D\uDD2D 視野：'+({3:'近',4:'中',6:'遠'})[VIEW_R]; scene.fog.far=VIEW_R*CH*VS*0.95; try{ localStorage.setItem(LS+'dist',VIEW_R); }catch(e){ bkgErr(e,'w_ui2'); } }
  else if(a==='sound'){ S.sound=!S.sound; if(!S.sound) engineSound(false); $('[data-act=sound]').textContent=S.sound?'\uD83D\uDD0A 音效：開':'\uD83D\uDD07 音效：關'; try{ localStorage.setItem(LS+'sound',S.sound?'1':'0'); }catch(e){ bkgErr(e,'w_ui2'); } }
  else if(a==='gallery') openGallery();
  else if(a==='mark') addMarker();
  else if(a==='minimap'){ mmOn=!mmOn; $('[data-act=minimap]').textContent='\uD83D\uDDFA 小地圖：'+(mmOn?'開':'關'); try{ localStorage.setItem(LS+'mm',mmOn?'1':'0'); }catch(e){ bkgErr(e,'w_ui2'); } }
  else if(a==='sharestamp'){ closeMenu(); shareStamp(); }
  else if(a==='shareworld'){ closeMenu(); shareWorld(); }
  else if(a==='paste'){ closeMenu(); codeBox('貼上分享碼','','paste'); }
  else if(a==='ach'){ closeMenu(); showAch(); }
  else if(a==='sens'){ S.sens=S.sens===1?1.6:S.sens===1.6?0.6:1; saveSet(); }
  else if(a==='fov'){ S.fov=S.fov===75?90:S.fov===90?65:75; saveSet(); }
  else if(a==='auto'){ S.auto=!S.auto; saveSet(); }
  else if(a==='vibe'){ S.vibe=!S.vibe; saveSet(); buzz(20); }
  else if(a==='phys'){ S.physK=S.physK===1?1.5:S.physK===1.5?0.6:1; try{ localStorage.setItem(LS+'phys',S.physK); }catch(e){ bkgErr(e,'w_ui2'); } physLabel(); }
  else if(a==='mission') openMissions();
  else if(a==='city') townGo();
  else if(a==='career') openCareer();
  else if(a==='fx'){ S.fx=(S.fx+1)%4; applyFx(); toast('\uD83C\uDF17 光影效果：'+FXN[S.fx]+(S.fx===0?'（最省效能）':S.fx===3?'（陰影＋柔光＋燈光光暈，較吃效能）':'')); }
  else if(a==='blood'){ S.blood=!S.blood; try{ localStorage.setItem(LS+'blood',S.blood?'1':'0'); }catch(e){ bkgErr(e,'w_ui2'); } $('[data-act=blood]').textContent='\uD83E\uDE78 流血：'+(S.blood?'開':'關'); toast(S.blood?'\uD83E\uDE78 流血效果：開':'\uD83E\uDE78 流血效果：關（較省效能）'); }
  else if(a==='war') openWar();
  else if(a==='disaster') openDisaster();
  else if(a==='tspd'){ tspdCycle(); }
  else if(a==='stk'){ closeMenu(); openStickers(); }
  else if(a==='lt2'){ closeMenu(); lt2Open(); }
  else if(a==='comp'){ closeMenu(); openCompany(); }
  else if(a==='uiz'){ uiCycle(); }
  else if(a==='phone'){ closeMenu(); openPhone(); }
  else if(a==='cloud'){ closeMenu(); openCloud(); }
  else if(a==='struct'){ STR.on=!STR.on; try{ localStorage.setItem(LS+'struct',STR.on?'1':'0'); }catch(e){ bkgErr(e,'w_ui2'); } $('[data-act=struct]').textContent='\uD83C\uDFD7\uFE0F 結構物理：'+(STR.on?'開':'關'); toast(STR.on?'\uD83C\uDFD7\uFE0F 結構物理：開（樹會倒、沒支撐的建築會倒塌）':'\uD83C\uDFD7\uFE0F 結構物理：關（方塊可以懸空，較省效能）'); }
  else if(a==='season') seasonCycle();
  else if(a==='carve') carveToggle();
  else if(a==='summon') openSummon();
  else if(a==='weather'){ var ws=['clear','rain','storm','fog']; setWeather(ws[(ws.indexOf(S.weather)+1)%4]); }
  else if(a==='photo') photoMode(true);
  else if(a==='traffic'){ S.traffic=!S.traffic; try{ localStorage.setItem(LS+'traffic',S.traffic?'1':'0'); }catch(e){ bkgErr(e,'w_ui2'); } $('[data-act=traffic]').textContent='\uD83D\uDE97 AI 車流：'+(S.traffic?'開':'關'); toast(S.traffic?'\uD83D\uDE97 AI 車流開啟：車子會在道路（道路積木、柏油路面、橋面、隧道）上行駛':'AI 車流關閉'); }
  else if(a==='accid'){ S.accidents=!S.accidents; $('[data-act=accid]').textContent='\uD83D\uDEA8 事故事件：'+(S.accidents?'開':'關'); }
  else if(a==='layout') autoLayout();
  else if(a==='clrgal'){ ask('要刪除「我的作品」裡的全部車輛嗎？',function(){ MYGAL=[]; try{ localStorage.removeItem(LS+'mygal'); }catch(e){ bkgErr(e,'w_ui2'); } myGalSync(); toast('已清除'); }); }
  else if(a==='help'){ $('.bkg-help').classList.add('open'); closeMenu(); }
  else if(a==='closehelp') $('.bkg-help').classList.remove('open');
}
function saveSet(){ $('[data-act=sens]').textContent='\uD83D\uDDB1 靈敏度：'+({0.6:'低',1:'中',1.6:'高'})[S.sens]; $('[data-act=fov]').textContent='\uD83D\uDD0D 視野角度：'+S.fov+'°'; $('[data-act=auto]').textContent='⚡ 自動效能：'+(S.auto?'開':'關'); $('[data-act=vibe]').textContent='\uD83D\uDCF3 震動：'+(S.vibe?'開':'關'); try{ localStorage.setItem(LS+'set',JSON.stringify({sens:S.sens,fov:S.fov,auto:S.auto,vibe:S.vibe})); }catch(e){ bkgErr(e,'w_ui2'); } }
(function(){ S.sens=1; S.fov=75; S.auto=true; S.vibe=true; try{ var o=JSON.parse(localStorage.getItem(LS+'set')||'null'); if(o){ S.sens=o.sens||1; S.fov=o.fov||75; S.auto=o.auto!==false; S.vibe=o.vibe!==false; } }catch(e){ bkgErr(e,'w_ui2'); } })();
function applyQuality(){ var hi=S.quality==='high'; renderer.shadowMap.enabled=hi; sun.castShadow=hi; STUD_R=hi?1:0; renderer.setPixelRatio(hi?Math.min(window.devicePixelRatio||1,2):1); resize(); chunks.forEach(function(c){ if(c.mesh) c.mesh.castShadow=hi; }); scene.traverse(function(o){ if(o.material&&o.material.needsUpdate!==undefined) o.material.needsUpdate=true; }); $('[data-act=quality]').textContent='✨ 畫質：'+(hi?'高':'低'); try{ localStorage.setItem(LS+'quality',S.quality); }catch(e){ bkgErr(e,'w_ui2'); } }
$$('[data-tool]').forEach(function(b){ b.addEventListener('click',function(){ setTool(b.dataset.tool); snd('tick'); }); });
$$('[data-act]').forEach(function(b){ b.addEventListener('click',function(e){ e.stopPropagation(); doAct(b.dataset.act); }); });
$$('[data-tpl]').forEach(function(b){ b.addEventListener('click',function(){ if(S.driving) return; closeMenu(); loadTemplate(b.dataset.tpl); }); });
$$('[data-theme]').forEach(function(b){ b.addEventListener('click',function(){ S.cycle=false; $('[data-act=cycle]').textContent='\uD83D\uDD52 日夜循環：關'; applyTheme(+b.dataset.theme); changed(); }); });
$$('[data-mode]').forEach(function(b){ b.addEventListener('click',function(){ if(S.driving){ toast('請先下車'); return; } closeMenu(); setMode(b.dataset.mode); changed(); }); });
$$('[data-start]').forEach(function(b){ b.addEventListener('click',function(){
  var v=b.dataset.start; $('.bkg-start').style.display='none'; active=true; try{ canvas.focus({preventScroll:true}); }catch(e){ bkgErr(e,'w_ui2'); }
  if(v==='resume'){ var s=null; try{ s=localStorage.getItem(LS+'world'); }catch(e){ bkgErr(e,'w_ui2'); } var rc=s?worldCheck(s):null, okR=false; if(rc&&rc.ok){ try{ okR=loadData(worldClean(rc.d)); }catch(e){ bkgErr(e,'resume'); okR=false; } } if(okR){ updateChunks(S.walking?hero.pos:cam.target,30); if(S.walking){ spawnHeroAt(hero.pos.x,hero.pos.z,hero.pos.y); } } else { if(s){ try{ localStorage.setItem(LS+'bak',s); localStorage.setItem(LS+'bakmeta',JSON.stringify({why:'無法讀取的自動存檔',n:rc&&rc.n||0,t:Date.now()})); }catch(e){ bkgErr(e,'w_ui2'); } toast('⚠\uFE0F 上次的自動存檔無法讀取，已保留在「還原備份」，先開一個新世界'); } newWorld('creative'); } }
  else newWorld(v);
  hist=[]; redo=[]; refreshUndo(); snd('pick');
}); });
$('.bkg-fold').addEventListener('click',function(){ root.classList.toggle('bkg-folded'); });
$('.bkg-exitwalk').addEventListener('click',function(){ if(S.mode!=='survival') setWalking(false); });
$('.bkg-enter').addEventListener('click',function(){ if(nearSeat) enterVehicle(nearSeat); });
$('.bkg-exitcar').addEventListener('click',function(){ exitVehicle(); });
$('.bkg-horn').addEventListener('click',function(){ horn(); });
$('.bkg-lightbtn').addEventListener('click',function(){ vehLightsToggle(); });
$('.bkg-repair').addEventListener('click',function(){ repairVehicle(); });
$('.bkg-equipbtn').addEventListener('click',function(){ if(veh) openEquip(veh.items,true); });
$('.bkg-eqclose').addEventListener('click',closeEquip);
$('.bkg-galclose').addEventListener('click',function(){ $('.bkg-gallery').classList.remove('open'); });
$('.bkg-tutx').addEventListener('click',function(){ tutStep=-1; renderTut(); toast('已略過教學（之後可以在操作說明查看生存要點）'); });
$('.bkg-cbclose').addEventListener('click',closeCodeBox);
$('.bkg-cbcopy').addEventListener('click',function(){ var ta=$('.bkg-codebox textarea'); ta.select(); var ok=false; try{ if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(ta.value).then(function(){ toast('已複製分享碼'); },function(){ try{ document.execCommand('copy'); toast('已複製分享碼'); }catch(e){ toast('請手動選取文字後複製'); } }); ok=true; } }catch(e){ bkgErr(e,'w_ui2'); } if(!ok){ try{ document.execCommand('copy'); toast('已複製分享碼'); }catch(e){ toast('請手動選取文字後複製'); } } });
$('.bkg-cbload').addEventListener('click',function(){ loadCode($('.bkg-codebox textarea').value); });
$('.bkg-codebox textarea').addEventListener('keydown',function(e){ e.stopPropagation(); });
$('.bkg-achclose').addEventListener('click',function(){ $('.bkg-achpanel').classList.remove('open'); });
['.bkg-up','.bkg-down'].forEach(function(sel_,i){ var el=$(sel_), v=i?-1:1; el.addEventListener('pointerdown',function(e){ liftBtn=v; e.preventDefault(); }); ['pointerup','pointerleave','pointercancel'].forEach(function(ev){ el.addEventListener(ev,function(){ liftBtn=0; }); }); });
$('.bkg-file').addEventListener('change',function(e){ var f=e.target.files&&e.target.files[0]; if(!f) return; var rd=new FileReader(); rd.onload=function(){ closeMenu(); safeLoad(rd.result,'匯入檔案「'+cleanName(f.name,30)+'」',function(){ toast('✅ 匯入成功（原本的世界已備份，可在選單按「還原匯入前的世界」）'); hist=[]; redo=[]; refreshUndo(); }); }; rd.readAsText(f); e.target.value=''; });
(function(){ var s=null, st=null, vw=null, q=null, dist=null; try{ s=localStorage.getItem(LS+'world'); st=localStorage.getItem(LS+'style'); vw=localStorage.getItem(LS+'view'); q=localStorage.getItem(LS+'quality'); dist=localStorage.getItem(LS+'dist'); if(localStorage.getItem(LS+'sound')==='0'){ S.sound=false; $('[data-act=sound]').textContent='\uD83D\uDD07 音效：關'; } }catch(e){ bkgErr(e,'w_ui2'); }
  if(st) setStyle(+st||0); if(vw) S.view=vw; setView(S.view);
  var coarse=window.matchMedia&&window.matchMedia('(pointer: coarse)').matches; S.quality=q||(coarse?'low':'high'); if(dist) VIEW_R=+dist||4; else VIEW_R=coarse?3:4;
  $('[data-act=dist]').textContent='\uD83D\uDD2D 視野：'+({3:'近',4:'中',6:'遠'})[VIEW_R];
  $('.bkg-resume').style.display=s?'block':'none'; })();

/* ================= 輸入 ================= */
var joyPid=null, active=false, pointers=new Map(), drag=null, lastHover=null, pinch=null, locked=false, holdT=null;
var survTouch=function(){ return S.mode==='survival'&&!S.driving; };
root.addEventListener('pointerdown',function(){ active=true; },true);
document.addEventListener('pointerdown',function(e){ if(!root.contains(e.target)) active=false; });
canvas.addEventListener('contextmenu',function(e){ e.preventDefault(); });
document.addEventListener('pointerlockchange',function(){ locked=document.pointerLockElement===canvas; root.classList.toggle('bkg-locked',locked); if(!locked) primaryDown=false; updateLockHint(); });
document.addEventListener('pointerlockerror',function(){ lockFailed=true; updateLockHint(); });
var lockFailed=false;
function updateLockHint(){ var coarse=window.matchMedia&&window.matchMedia('(pointer: coarse)').matches; root.classList.toggle('bkg-needlock',S.mode==='survival'&&!locked&&!lockFailed&&!coarse&&!invOpen&&!hero.dead&&$('.bkg-start').style.display==='none'&&!$('.bkg-menu').classList.contains('open')); }
function tryLock(){ if(lockFailed) return false; try{ var r=canvas.requestPointerLock(); if(r&&r.catch) r.catch(function(){ lockFailed=true; updateLockHint(); }); return true; }catch(e){ lockFailed=true; return false; } }
canvas.addEventListener('mousemove',function(e){
  if(!locked) return;
  var mx=e.movementX||0, my=e.movementY||0;
  var k=0.0026*S.sens; cam.theta-=mx*k; if(fpActive()) cam.pitch-=my*k; else cam.phi-=my*k;
});
canvas.addEventListener('mousedown',function(e){
  if(!survTouch()) return;
  if(!locked){ return; }
  e.preventDefault();
  if(e.button===0&&S.walking&&S.weapon!=='none'){ fireWeapon(null,null); return; }
  if(e.button===0){ primaryDown=true; primaryPt=null; var h=hitAt(null,null); if(h&&(h.mid!==undefined||h.aid!==undefined)&&reachOK(h)) attackAt(h); }
  else if(e.button===2){ survivalSecondary(null,null); rightHeld=true; rightT=0.3; }
  else if(e.button===1){ var hp=hitAt(null,null); if(hp&&hp.voxel){ var id='b'+hp.vtype, ix=inv.findIndex(function(q){ return q&&q.id===id; }); if(ix>=0&&ix<9){ sel=ix; renderHotbar(); } else if(ix>=9){ var tmp=inv[sel]; inv[sel]=inv[ix]; inv[ix]=tmp; renderHotbar(); } } }
});
window.addEventListener('mouseup',function(e){ if(e.button===0&&locked) primaryDown=false; if(e.button===2) rightHeld=false; });
var rightHeld=false, rightT=0;
canvas.addEventListener('pointerdown',function(e){
  closeMenu();
  if(S.mode==='survival'&&!S.driving&&e.pointerType==='mouse'&&!lockFailed){ if(!locked){ tryLock(); } return; }
  if(e.pointerType!=='mouse'&&(S.walking||S.driving)){ var rc0=canvas.getBoundingClientRect(); if(e.clientX<rc0.left+rc0.width*0.38&&e.clientY>rc0.top+rc0.height*0.35){ joyApi.startFloating(e); joyPid=e.pointerId; e.preventDefault(); return; } }
  try{ canvas.setPointerCapture(e.pointerId); }catch(er){ bkgErr(er,'w_ui2'); }
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.size===1){
    drag={id:e.pointerId,sx:e.clientX,sy:e.clientY,lx:e.clientX,ly:e.clientY,moved:false,multi:false,touch:e.pointerType!=='mouse',mode:(e.button===2||e.button===1||e.shiftKey)?'pan':'orbit',btn:e.button,held:false};
    if(S.mode==='creative'&&!S.walking&&!S.driving&&(S.tool==='pencil'||S.tool==='eraser')&&S.opt[S.tool]==='drag'&&(e.button===0||e.pointerType!=='mouse')&&!e.shiftKey){ drag.mode='paint'; drag.last=null; pushHist(); paintAt(e.clientX,e.clientY,drag); }
    if(survTouch()){ clearTimeout(holdT); holdT=setTimeout(function(){ if(drag&&!drag.moved&&!drag.multi){ drag.held=true; primaryDown=true; primaryPt=[drag.lx,drag.ly]; } },260); }
  }
  else if(pointers.size===2){ if(drag) drag.multi=true; primaryDown=false; var ps=Array.from(pointers.values()); pinch={d:Math.hypot(ps[0].x-ps[1].x,ps[0].y-ps[1].y),mx:(ps[0].x+ps[1].x)/2,my:(ps[0].y+ps[1].y)/2}; hideHover(); }
  e.preventDefault();
});
canvas.addEventListener('pointermove',function(e){
  if(locked) return; if(e.pointerId===joyPid){ joyApi.move(e); return; }
  if(!pointers.has(e.pointerId)){ if(e.pointerType==='mouse'&&!survTouch()){ lastHover=[e.clientX,e.clientY]; updateHover(e.clientX,e.clientY); } return; }
  var pt=pointers.get(e.pointerId); pt.x=e.clientX; pt.y=e.clientY;
  if(pointers.size>=2&&pinch){
    var ps=Array.from(pointers.values()), d=Math.hypot(ps[0].x-ps[1].x,ps[0].y-ps[1].y), mx=(ps[0].x+ps[1].x)/2, my=(ps[0].y+ps[1].y)/2;
    if(pinch.d>10&&d>10&&!fpActive()) cam.radius*=pinch.d/d;
    if(!S.walking&&!S.driving) panBy(mx-pinch.mx,my-pinch.my);
    pinch.d=d; pinch.mx=mx; pinch.my=my; return;
  }
  if(!drag||drag.id!==e.pointerId) return;
  var dx=e.clientX-drag.lx, dy=e.clientY-drag.ly;
  if(drag.held){ primaryPt=[e.clientX,e.clientY]; drag.lx=e.clientX; drag.ly=e.clientY; return; }
  if(!drag.moved&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>(drag.touch?9:5)){ drag.moved=true; hideHover(); clearTimeout(holdT); }
  if(drag.mode==='paint'){ if(pointers.size===1) paintAt(e.clientX,e.clientY,drag); drag.lx=e.clientX; drag.ly=e.clientY; return; }
  if(drag.moved){ if(drag.mode==='pan'&&!S.walking&&!S.driving) panBy(dx,dy); else { var k=(fpActive()?0.006:0.0085)*S.sens; cam.theta-=dx*k; if(fpActive()) cam.pitch-=dy*k; else cam.phi-=dy*k; } }
  drag.lx=e.clientX; drag.ly=e.clientY;
});
function endPointer(e){
  if(e.pointerId===joyPid){ joyApi.end(e); joyPid=null; return; }
  if(!pointers.has(e.pointerId)) return;
  pointers.delete(e.pointerId); clearTimeout(holdT);
  if(drag&&drag.id===e.pointerId){
    var tap=!drag.moved&&!drag.multi&&!drag.held&&e.type==='pointerup';
    if(tap&&!S.driving&&CV.on&&carveTap(e.clientX,e.clientY)){ }
    else if(tap&&!S.driving&&villTap(e.clientX,e.clientY)){ }
    else if(tap&&S.walking&&!S.driving&&S.weapon!=='none'&&drag.btn!==2){ fireWeapon(e.clientX,e.clientY); }
    else if(survTouch()){ if(drag.held) primaryDown=false; else if(tap){ if(drag.btn===2) survivalSecondary(e.clientX,e.clientY); else { var h=hitAt(e.clientX,e.clientY); if(h&&(h.mid!==undefined||h.aid!==undefined)&&reachOK(h)) attackAt(h); else survivalSecondary(e.clientX,e.clientY); } } }
    else if(drag.mode==='paint'){ if(!drag.count){ hist.pop(); refreshUndo(); } }
    else if(tap&&(drag.touch||drag.btn===0)) act(e.clientX,e.clientY);
    drag=null;
  }
  if(pointers.size<2) pinch=null;
  if(pointers.size===0){ drag=null; if(survTouch()) primaryDown=false; }
  if(e.pointerType==='mouse'&&!survTouch()){ lastHover=[e.clientX,e.clientY]; updateHover(e.clientX,e.clientY); } else hideHover();
}
canvas.addEventListener('pointerup',endPointer);
canvas.addEventListener('pointercancel',endPointer);
canvas.addEventListener('pointerleave',function(e){ if(e.pointerType==='mouse'&&!pointers.size){ hideHover(); lastHover=null; } });
canvas.addEventListener('wheel',function(e){ if(!active&&!locked) return; e.preventDefault(); if(S.mode==='survival'&&!S.driving){ sel=(sel+(e.deltaY>0?1:8))%9; renderHotbar(); return; } cam.radius*=Math.exp(e.deltaY*0.0011); },{passive:false});
window.addEventListener('keydown',function(e){
  if(!active&&!locked) return; var tg=e.target&&e.target.tagName; if(tg==='INPUT'||tg==='TEXTAREA') return;
  if($('.bkg-ask').classList.contains('open')) return;
  var k=e.code;
  if((e.ctrlKey||e.metaKey)&&k==='KeyZ'){ e.preventDefault(); if(e.shiftKey) doRedo(); else undo(); return; }
  if((e.ctrlKey||e.metaKey)&&k==='KeyY'){ e.preventDefault(); doRedo(); return; }
  if(e.ctrlKey||e.metaKey||e.altKey) return;
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].indexOf(k)>=0) e.preventDefault();
  keys[k]=true;
  if(k==='KeyE'&&(S.walking||S.driving)){ if(S.driving) exitVehicle(); else if(nearSeat) enterVehicle(nearSeat); return; }
  if(k==='Enter'||k==='NumpadEnter'){ if(jobActFn){ jobActFn(); return; } var tbn=$('.bkg-talkbtn'); if(tbn&&tbn.style.display==='block'&&tbn._v&&!vTalk){ openVTalk(tbn._v); return; } }
  if(k==='Escape'&&($('.bkg-career').classList.contains('open')||$('.bkg-vtalk').classList.contains('open'))){ closeCareer(); closeVTalk(); return; }
  if(S.walking&&!S.driving&&S.weapon==='pistol'){ if(k==='KeyC'){ setAim(!S.aim); return; } if(k==='KeyG'){ cycleGun(); return; } }
  if(k==='KeyH'&&S.driving){ horn(); return; }
  if(k==='KeyL'&&S.driving){ vehLightsToggle(); return; }
  if(k==='KeyG'&&S.driving&&vehHasEquip()){ openEquip(veh.items,true); return; }
  if(workKey(k)) return;
  if(S.walking&&!S.driving){ if(k==='KeyB'){ detonateAll(); return; } if(k==='KeyT'){ var wi=WEAP.findIndex(function(w){ return w.id===S.weapon; }); for(var wj=1;wj<=WEAP.length;wj++){ var wn=WEAP[(wi+wj)%WEAP.length]; if(wn.id==='none'||weapOK(wn)){ selWeapon(wn.id==='none'?S.weapon:wn.id); if(wn.id==='none') { S.weapon='none'; renderWeap(); } break; } } return; } if(k==='KeyX'&&S.weapon!=='none'){ fireWeapon(null,null); return; } }
  if(k==='Space'&&S.walking&&!S.driving) jumpReq=true;
  if(k==='KeyV'&&S.walking) setView(S.view==='fp'?'tp':'fp');
  if(k==='KeyF'&&S.walking&&S.mode!=='survival') doAct('fly');
  if(k==='Escape'){ if($('.bkg-trade').classList.contains('open')){ closeTrade(); return; } if($('.bkg-equip').classList.contains('open')){ closeEquip(); return; } if(invOpen){ closeInv(); return; } if(S.driving) exitVehicle(); else if(S.walking&&S.mode!=='survival') setWalking(false); else if(moving||stamp) cancelPending(); closeMenu(); $('.bkg-help').classList.remove('open'); }
  if(S.mode==='survival'&&!S.driving){
    if(k==='KeyI'||k==='Tab'){ e.preventDefault(); doAct('inv'); return; }
    if(k==='KeyQ'){ dropSel(false); return; }
    var dn=/^Digit([1-9])$/.exec(k); if(dn){ sel=+dn[1]-1; renderHotbar(); return; }
    return;
  }
  if(S.walking||S.driving) return;
  if(k==='KeyR') rotateGhost();
  var tl={Digit1:'pencil',Digit2:'eraser',Digit3:'paint',Digit4:'picker',Digit5:'clone',Digit6:'move',Digit7:'rotate',Digit8:'terrain',Digit9:'settings',Digit0:'walk'}[k]; if(tl) setTool(tl);
});
window.addEventListener('keyup',function(e){ keys[e.code]=false; });
window.addEventListener('blur',function(){ keys={}; primaryDown=false; });
var joyApi=(function(){
  var j=$('.bkg-joy'), kn=$('.bkg-knob'), jid=null, cx=0, cy=0, home=null;
  function upd(e){ var dx=e.clientX-cx, dy=e.clientY-cy, m=55, l=Math.hypot(dx,dy); if(l>m){ dx*=m/l; dy*=m/l; } joy.x=dx/m; joy.y=dy/m; kn.style.transform='translate('+dx+'px,'+dy+'px)'; }
  function begin(e,floating){ jid=e.pointerId; var rc=j.getBoundingClientRect(), rr=root.getBoundingClientRect();
    if(floating){ j.style.left=(e.clientX-rr.left-60)+'px'; j.style.top=(e.clientY-rr.top-60)+'px'; j.style.bottom='auto'; j.classList.add('float'); cx=e.clientX; cy=e.clientY; }
    else { cx=rc.left+rc.width/2; cy=rc.top+rc.height/2; } upd(e); }
  function end(e){ if(e.pointerId!==jid) return; jid=null; joy.x=joy.y=0; kn.style.transform=''; j.style.left=''; j.style.top=''; j.style.bottom=''; j.classList.remove('float'); }
  j.addEventListener('pointerdown',function(e){ try{ j.setPointerCapture(e.pointerId); }catch(er){ bkgErr(er,'w_ui2'); } begin(e,false); e.preventDefault(); e.stopPropagation(); });
  j.addEventListener('pointermove',function(e){ if(e.pointerId===jid) upd(e); });
  j.addEventListener('pointerup',end); j.addEventListener('pointercancel',end);
  var jb=$('.bkg-jump'); jb.addEventListener('pointerdown',function(e){ jumpReq=true; flyUp=true; e.preventDefault(); e.stopPropagation(); }); ['pointerup','pointercancel','pointerleave'].forEach(function(ev){ jb.addEventListener(ev,function(){ flyUp=false; }); });
  /* 手機動作鍵：⛏ 按住挖掘／攻擊（準心）、✋ 放置／使用 */
  var mine=$('.bkg-mine'), use=$('.bkg-use');
  mine.addEventListener('pointerdown',function(e){ e.preventDefault(); e.stopPropagation(); primaryDown=true; primaryPt=null; mine.classList.add('on'); var h=hitAt(null,null); if(h&&(h.mid!==undefined||h.aid!==undefined)&&reachOK(h)) attackAt(h); });
  ['pointerup','pointercancel','pointerleave'].forEach(function(ev){ mine.addEventListener(ev,function(){ primaryDown=false; mine.classList.remove('on'); }); });
  use.addEventListener('pointerdown',function(e){ e.preventDefault(); e.stopPropagation(); use.classList.add('on'); survivalSecondary(null,null); });
  ['pointerup','pointercancel','pointerleave'].forEach(function(ev){ use.addEventListener(ev,function(){ use.classList.remove('on'); }); });
  return {startFloating:function(e){ try{ canvas.releasePointerCapture(e.pointerId); }catch(er){ bkgErr(er,'w_ui2'); } begin(e,true); }, owns:function(id){ return id===jid; }, move:upd, end:end};
})();
var flyUp=false;
function paintAt(cx,cy,dg){
  var h=hitAt(cx,cy); if(!h) return;
  if(S.tool==='pencil'){ var def=DEF[S.type];
    if(def.voxel){ var vt=voxelTarget(h); if(!vt) return; var k='v'+vt.join(','); if(dg.last===k||!voxelFree(vt)) return; setVoxel(vt[0],vt[1],vt[2],def.voxel); flushUrgent(); dg.last=k; }
    else if(def.animal) return;
    else { var pl=placementFor(h,S.type,S.rot); if(!pl) return; var k2=pl.x+','+pl.y+','+pl.z; if(dg.last===k2) return; var np={t:S.type,x:pl.x,y:pl.y,z:pl.z,r:S.rot,c:S.color,m:S.tex}; if(def.text) np.txt='歡迎光臨'; if(!addPiece(np,true)) return; dg.last=k2; }
    dg.count=(dg.count||0)+1; achStats.placed++; if(achStats.placed>=100) ach('build100'); if(dg.count%2===0) snd('place');
  } else {
    if(h.pid!==undefined){ removePiece(h.pid,true); } else if(h.voxel&&h.vtype!==BEDROCK){ setVoxel(h.voxel[0],h.voxel[1],h.voxel[2],0); flushUrgent(); } else return;
    dg.count=(dg.count||0)+1; if(dg.count%2===0) snd('remove');
  }
  changed(); hideHover();
}

/* ================= 主迴圈 ================= */
var pf={n:0,t:0,scale:1,low:0};
function perfTick(dt,now){
  pf.n++; pf.t+=dt; if(pf.t<2.5) return; var fps=pf.n/pf.t; pf.n=0; pf.t=0; S.fps=fps;
  $('.bkg-perf').textContent=Math.round(fps)+' fps';
  if(!S.auto||$('.bkg-start').style.display!=='none') return;
  var base=S.quality==='high'?Math.min(window.devicePixelRatio||1,2):1;
  if(fps<26){ if(pf.scale>0.6){ pf.scale=Math.max(0.6,pf.scale-0.15); renderer.setPixelRatio(base*pf.scale); resize(); } else if(VIEW_R>3){ VIEW_R--; scene.fog.far=VIEW_R*CH*VS*0.95; toast('已自動降低視野，讓遊戲更流暢'); } else if(S.quality==='high'){ S.quality='low'; applyQuality(); toast('已自動切換為低畫質'); } }
  else if(fps>52&&pf.scale<1){ pf.scale=Math.min(1,pf.scale+0.1); renderer.setPixelRatio(base*pf.scale); resize(); }
}
function resize(){ var w=stage.clientWidth||600, h=stage.clientHeight||400; renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix(); }
if(window.ResizeObserver) new ResizeObserver(resize).observe(stage); else window.addEventListener('resize',resize);
document.addEventListener('fullscreenchange',resize);
var visible=true;
if(window.IntersectionObserver) new IntersectionObserver(function(en){ visible=en[0].isIntersecting; }).observe(root);
var last=performance.now(), clock=0, DAY=480, uwFog=false;
function frame(now){
  requestAnimationFrame(frame);
  if(perfSkip(now)) return;
  var dt=Math.min(0.05,(now-last)/1000)*(S.ts||1); last=now;
  if(!visible||document.hidden) return;
  clock+=dt;
  var started=$('.bkg-start').style.display==='none';
  if(active&&!S.walking&&!S.driving){
    var px=0,pz=0; if(keys.KeyW||keys.ArrowUp) pz-=1; if(keys.KeyS||keys.ArrowDown) pz+=1; if(keys.KeyA||keys.ArrowLeft) px-=1; if(keys.KeyD||keys.ArrowRight) px+=1;
    if(px||pz) panBy(-px*dt*260,-pz*dt*260);
    if(keys.KeyQ) cam.theta+=dt*1.6; if(keys.KeyE) cam.theta-=dt*1.6;
    if(keys.PageUp) cam.target.y+=dt*20; if(keys.PageDown) cam.target.y=Math.max(0,cam.target.y-dt*20);
    var sg=surfaceAtWorld(cam.target.x,cam.target.z); cam.target.y+=(Math.max(sg,cam.target.y>sg+30?cam.target.y:sg)-cam.target.y)*Math.min(1,dt*3);
  }
  if(started&&!hero.dead&&!invOpen){
    if(S.driving&&veh) vehicleUpdate(dt);
    else if(S.walking){
      if(S.fly&&S.mode!=='survival'){ hero.vy=((keys.Space||flyUp)?9:0)-((keys.ShiftLeft||keys.ShiftRight)?9:0); hero.fallTop=null; }
      heroUpdate(dt); scanSeat(dt);
      if(S.fly&&S.mode!=='survival') hero.vy=0;
    }
  }
  var fp=S.driving&&veh?veh.pos:(S.walking?hero.pos:cam.target);
  followFocus(fp);
  if(started) updateChunks(fp,chunks.size<9?12:2);
  if(S.mode==='survival'||S.cycle){ S.time=(S.time+dt*(S.tspd||1)/DAY)%1; applyDayTime(S.time); var ckt=clockText(); if($('.bkg-clock').textContent!==ckt) $('.bkg-clock').textContent=ckt; }
  if(S.mode==='survival'&&started){ survivalPrimary(dt); statsUpdate(dt); mobSpawner(dt); }
  for(var mi=mobs.length-1;mi>=0;mi--) mobUpdate(mobs[mi],dt);
  for(var i=0;i<animals.length;i++) animalUpdate(animals[i],dt);
  dropsUpdate(dt); lightsUpdate(dt); arrowsUpdate(dt); fxUpdate(dt); equipUpdate(dt,clock); physUpdate(dt); weapUpdate(dt); workUpdate(dt); tradeUpdate(dt);
  if(started){ cropsUpdate(dt); tutUpdate(dt); nightWatch(); mmUpdate(dt); } perfTick(dt,now);
  if(rightHeld&&locked&&S.mode==='survival'){ rightT-=dt; if(rightT<=0){ rightT=0.22; var si=selItem(); if(si&&ITEMS[si.id].block) survivalSecondary(null,null); } }
  if(hurtFlash>0){ hurtFlash-=dt; $('.bkg-hurt').style.opacity=Math.min(1,hurtFlash*3); } else $('.bkg-hurt').style.opacity=0;
  var ph=clock%9; ACC.tlG.emissiveIntensity=ph<4?1.4:0; ACC.tlY.emissiveIntensity=(ph>=4&&ph<5.5)?1.4:0; ACC.tlR.emissiveIntensity=ph>=5.5?1.4:0;
  ACC.beacon.emissiveIntensity=(Math.sin(clock*7)>0)?1.6:0.15;
  var sb=Math.sin(clock*9)>0; ACC.sirR.emissiveIntensity=sb?2.2:0.1; ACC.sirB.emissiveIntensity=sb?0.1:2.2;
  var actor=S.driving&&veh?veh.pos:(S.walking?hero.pos:null);
  animated.forEach(function(p){ var u=p.obj&&p.obj.userData; if(!u) return;
    if(u.spins) u.spins.forEach(function(s){ if(s.kind==='always') s.m.rotation[s.axis||'z']+=s.speed*dt; });
    if(u.pivot&&(u.pkind==='slide'||u.pkind==='swing')){ var near=p.cw?!!p.pw:(actor&&actor.distanceTo(p.obj.position)<(p.t==='GARAGE'?7:4.2)), pv=u.pivot;
      if(u.pkind==='slide'){ var ty=near?5.4:0; pv.position.y+=(ty-pv.position.y)*Math.min(1,dt*4); }
      else { var tr=near?-1.45:0; pv.rotation.y+=(tr-pv.rotation.y)*Math.min(1,dt*6); } }
  });
  waterTex.offset.x=(clock*0.02)%1; waterTex.offset.y=(clock*0.013)%1;
  if(ghost&&ghost.visible) ghostMat.opacity=0.45+0.25*Math.sin(now*0.008);
  var wantFov=(fpActive()?S.fov:50)*(typeof aimFovK==='number'?aimFovK:1); if(camera.fov!==wantFov){ camera.fov=wantFov; camera.updateProjectionMatrix(); }
  updateCamera(); updateFPClass();
  var uw=camera.position.y<WATERY&&waterAt(camera.position.x,camera.position.z);
  if(uw){ scene.fog.color.setHex(0x1f4f7a); scene.fog.near=2; scene.fog.far=45; } else { scene.fog.near=Math.min(60,VIEW_R*CH*VS*0.45); scene.fog.far=VIEW_R*CH*VS*0.95; if(uwFog) scene.fog.color.copy(scene.background); }
  uwFog=uw; envFog();
  if(S.mode==='survival'&&locked&&!primaryDown){ var hh=hitAt(null,null,12); if(hh&&hh.voxel&&reachOK(hh)) showBox(VS,VH,VS,hh.voxel[0]*VS,hh.voxel[1]*VPL,hh.voxel[2]*VS,0x111111); else outline.visible=false; }
  else if(S.mode==='survival') outline.visible=false;
  renderer.render(scene,camera);
}
mmInit(); try{ mmOn=localStorage.getItem(LS+'mm')!=='0'; }catch(e){ bkgErr(e,'w_ui2'); } $('[data-act=minimap]').textContent='\uD83D\uDDFA 小地圖：'+(mmOn?'開':'關'); renderAchBtn(); saveSet(); buildPalette(); selectType('B2x4'); setTool('pencil'); applyTheme(0); applyQuality(); refreshUndo(); renderHotbar(); renderStats();
resize(); updateCamera();
requestAnimationFrame(frame);
setTimeout(makeThumbs,50);
/* ---- 穩定性：WebGL 內容遺失、切到背景時暫停聲音與自動存檔、手機陰影貼圖縮小 ---- */
(function(){ var cv=renderer.domElement, lostT=null;
  cv.addEventListener('webglcontextlost',function(e){ e.preventDefault(); try{ if(gameOn()) localStorage.setItem(LS+'world',snapshot()); }catch(er){ bkgErr(er,'w_ui2'); } toast('⚠\uFE0F 畫面暫時中斷，正在恢復…'); clearTimeout(lostT); lostT=setTimeout(function(){ ask('畫面無法自動恢復（手機記憶體不足時會發生）。重新載入遊戲嗎？世界已經自動存檔。',function(ok){ if(ok) location.reload(); }); },4000); },false);
  cv.addEventListener('webglcontextrestored',function(){ clearTimeout(lostT); chunks.forEach(function(c){ c.dirty=true; }); toast('✅ 畫面已恢復'); },false);
  document.addEventListener('visibilitychange',function(){ if(document.hidden){ try{ if(gameOn()) localStorage.setItem(LS+'world',snapshot()); }catch(er){ bkgErr(er,'w_ui2'); } try{ if(actx&&actx.state==='running') actx.suspend(); }catch(er){ bkgErr(er,'w_ui2'); } for(var k in keys) keys[k]=false; }
    else { try{ if(actx&&actx.state!=='closed') actx.resume(); }catch(er){ bkgErr(er,'w_ui2'); } } });
  if(window.matchMedia&&window.matchMedia('(pointer: coarse)').matches) sun.shadow.mapSize.set(1024,1024);
})();
root.__bkgDebug={tierApply:function(t){ PERF.mode="fixed"; tierApply(t); },PERF:PERF,VIEWR:function(){ return VIEW_R; },changed:function(){ changed(); },safeLoad:function(a,b,c,d){ return safeLoad(a,b,c,d); },ERRLOG:ERRLOG,netX:function(){ return {v40:{gu46Create:gu46Create,gu46Join:gu46Join,landAt46:landAt46,landBlock46:landBlock46,landSell46:landSell46,skillOpen46:skillOpen46,heist46End:heist46End,stkTrade46:stkTrade46,PF46:PF46,FUEL46:FUEL46,transitGo46:transitGo46,CH46:CH46,chat46Send:chat46Send,chat46Toggle:chat46Toggle,LAND46:LAND46,landBuy46:landBuy46,landKey46:landKey46,lbOpen46:lbOpen46,lbLoad46:lbLoad46,GU46:GU46,gu46Open:gu46Open,QS46:QS46,LV46:LV46,ST46:ST46,DQ46:DQ46,questOpen46:questOpen46,xpAdd46:xpAdd46,HE46:HE46,heist46Plan:heist46Plan,heist46Start:heist46Start,bankNear46:bankNear46,stkOpen46:stkOpen46,stkPrice46:stkPrice46,STK46:STK46,PF46:PF46,nav46:nav46,transit46:transit46,fuel46:fuel46,BK45:BK45,bank45Open:bank45Open,bank45Act:bank45Act,saveAll45:saveAll45,AS45:AS45,ADM45:ADM45,pubList45:pubList45,ERRLOG:function(){ return ERRLOG; },xPay:function(a,b,c){ return xPay(a,b,c); },race44Track:function(){ var t=race44Track(); return t?t.length:0; },race44Car:race44Car,shopDbg44:function(){ var P=PP(), L=nearestTowns(P.x,P.z,1)[0], c=L.c, B=shopBlocks44(c), o=blkOrigin(c,B.st), o2=blkOrigin(c,B.pd); var key="b"+B.st[0]+","+B.st[1]; return JSON.stringify({N:c.N,st:B.st,pd:B.pd,gov:govBlock(c),o:[o.x,o.z],o2:[o2.x,o2.z],P:[Math.round(P.x),Math.round(P.z)],done:townDone.has("ST44"+c.i+","+c.j),bl:c.bl&&c.bl[key]?c.bl[key].kind:null}); },npcHit44test:function(v){ npcHit(v,500,"torso",new V3(0,0,1),new V3(v.x,v.y+2,v.z),"player"); },PVP43:PVP43,W44:W44,GW44:GW44,MODE44:MODE44,wanted44:wanted44,gw44Start:gw44Start,shop44Open:shop44Open,shop44Act:shop44Act,race44Start:race44Start,ai:function(){ return ai; },g38Save43:function(){ g38Save(); },carSave43:function(){ carSave(); },ACC43:ACC43,acc43Register:acc43Register,acc43Login:acc43Login,acc43Upload:function(q){ return acc43Upload(q); },acc43Logout:acc43Logout,acc43Sig:acc43Sig,hpbList43:function(){ return hpbList43(); },V3:V3,lt2Scan:function(){ lt2Scan(); return LT2.fx.length; },LT2:LT2,camera:function(){ return camera; },canvas:canvas,setSiren43:function(m){ setVehSiren(m); },LT2fx:function(){ return LT2.fx; },OL:OL,PUB43:PUB43,olPub43:olPub43,olEnter43:olEnter43,olPrivKey43:olPrivKey43,fbGet43:fbGet43,fb43:fb43,pvpSend43:function(a,b,c){ return pvpSend43(a,b,c); },PVP43:PVP43,stkAdd:function(s){ return stkAdd(s); },floraPick43:floraPick43,STK:function(){ return STK; },scene:scene,floraList:function(){ return floraList; },bioList:function(){ return bioList; },CAR:function(){ return CAR; },lp42:function(){ return [curTheme.night,lightPool.map(function(l){ return +l.intensity.toFixed(2); }),spotPool.map(function(l){ return +l.intensity.toFixed(2); })]; },night42:function(t){ S.time=t; applyDayTime(t); },vehNow42:function(){ return veh; },vehLightsToggle:function(){ return vehLightsToggle(); },warp42:function(k){return warp42(k);},land42:function(k){return land42(k);},PLAN42:PLAN42,sp42:function(){return typeof sp42==='function'?sp42():null;},PET:PET,petNew42:petNew42,breed42:breed42,petSlow42:petSlow42,petAct42:petAct42,SPEC42:SPEC42,phen42:phen42,spaceEnter40:function(a,b){return spaceEnter40(a,b);},launch40:function(a){return launch40(a);},hero:hero,G38:function(){return G38;},V40:V40,SW40:SW40,SP40:SP40,UFO40:UFO40,SITES40:SITES40,siteRec40:siteRec40,siteBuild40:siteBuild40,siteHas40:siteHas40,siteAnchor40:siteAnchor40,siteNav40:siteNav40,cpSetup40:cpSetup40,cpInspect40:cpInspect40,chase40:chase40,chaseEnd40:chaseEnd40,taxDay40:taxDay40,taxPay40:taxPay40,taxAudit40:taxAudit40,taxCalc40:taxCalc40,tendNew40:tendNew40,tendBid40:tendBid40,tendAward40:tendAward40,tendWork40:tendWork40,tendSkim40:tendSkim40,tendPropose40:tendPropose40,tendReview40:tendReview40,tendSell40:tendSell40,tend40:tend40,milJoin40:milJoin40,milAct40:milAct40,milMerit40:milMerit40,drillStart40:drillStart40,vFire40:vFire40,vGun40:vGun40,invasion40:invasion40,ufoSpawn40:ufoSpawn40,ufoKill40:ufoKill40,resStart40:resStart40,launch40:launch40,spaceEnter40:spaceEnter40,spaceExit40:spaceExit40,moonEnter40:moonEnter40,spAct40:spAct40,rocketAt40:rocketAt40,planeBuy40:planeBuy40,airWork40:airWork40,exportCo40:exportCo40,g38act:function(a,b){ return g38act(a,b); },enterVehicle:function(i){ return enterVehicle(i); },exitVehicle:function(){ return exitVehicle(); },veh:function(){ return veh; },G38:function(){ return G38; },pieces:pieces,sweepStart:function(s){ return sweepStart(s); },sweepS:function(){ return sweepS(); },ai:function(){ return ai; },cam:cam,hero:hero,S:S,DEF:DEF,addPiece:function(o,s){ return addPiece(o,s); },coNew:function(t,n,s){ return coNew(t,n,s); },myCos:function(t){ return myCos(t); },Economy:Economy,UFOL:function(){ return UFO40.list; },projs:function(){ return projs; },cloudGet:cloudGet,cloudPut:cloudPut,cloudDownload:cloudDownload,gzPack:gzPack,gzUnpack:gzUnpack,houseRaise40:houseRaise40,houseSpot40:houseSpot40,houseDemolish40:houseDemolish40,homeIn40:homeIn40,parseAmt40:parseAmt40,tendBidAsk40:tendBidAsk40,lux:function(){ return lux(); },homeBuild:function(j){ return homeBuild(j); },homeGo:function(j){ return homeGo(j); },homeSell:function(j){ return homeSell(j); },HPLAN40:HPLAN40,slotList:slotList,slotSync:slotSync,slotCur:slotCur,toMenu:function(){ return toMenu42(); },toast:function(m){ return toast(m); },RN:RN,rnInit:rnInit,rnAct:rnAct,rnDay:rnDay,rnFall:rnFall,rnEvent:rnEvent,rnOk:rnOk,sw41:sw41,projStart41:projStart41,netStart41:netStart41,netRound41:netRound41,sweepEnd41:sweepEnd41,sweepTick:function(){ return sweepTick(); },DMG:DMG,dmgFixNear41:dmgFixNear41,dmgCrew41:dmgCrew41,explode:function(a,b,c,d,e){ return explode(a,b,c,d,e); },gAct:function(a,b){ return gAct(a,b); },gJoin:function(n){ return gJoin(n); },gang:function(){ return gang(); },coDissolve40:coDissolve40,siteBuild:function(a,b,c,d,e){ return siteBuild(a,b,c,d,e); },siteOK:function(a,b,c){ return siteOK(a,b,c); },shellRebuild40:shellRebuild40,relink40:relink40,SHELL40:SHELL40,navT:function(v){ if(v!==undefined) navTarget=v; return navTarget; },mmArrow:function(){ return cam.theta; },vehObj:function(){ return veh; },movePiece40:function(id,dx,dz){ var p=pieces.get(id); if(!p) return false; var o={t:p.t,x:p.x+dx,y:p.y,z:p.z+dz,r:p.r,c:p.c,m:p.m}; removePiece(id,true); return addPiece(o,true); },g38render:function(a){ return g38render(a); }},v39:{V39:V39,W:function(){ return V39W; },P:function(){ return V39P; },Economy:Economy,v39open:v39open,v39act:v39act,consWork:consWork,logWork:logWork,townByName:townByName,coStaffPower:coStaffPower,FAC39:FAC39,facWork:facWork,agriWork:agriWork,agriBuy:agriBuy,siteBuild:siteBuild,coTransfer:coTransfer,consJob39:consJob39,eqBuy:eqBuy,WASH39:WASH39,washInit:washInit,LIFE39:LIFE39,lux:lux,fame:fame,storeScan:storeScan,storeNear:storeNear,carBuy:carBuy,carValet:carValet,itemBuy:itemBuy,homeBuy:homeBuy,homeBuild:homeBuild,vaultIn:vaultIn,party:party,luxOpen:luxOpen,casOpen:casOpen,CAS:CAS,bjDeal:bjDeal,bjHit:bjHit,bjStand:bjStand,bjVal:bjVal,slotSpin:slotSpin,rlSpin:rlSpin,bcPlay:bcPlay,sbPlay:sbPlay,chipsBuy:chipsBuy,chipsCash:chipsCash,luxBlocks:luxBlocks,blkOrigin:blkOrigin,gJoin:gJoin,gAct:function(a,b){ return gAct(a,b); },gTick:function(){ return gTick(); },sweepS:sweepS,sweepTick:sweepTick,sweepRound:sweepRound,sweeping:sweeping,gang:gang,protNet:protNet,lifeTick:lifeTick,lifeCity:lifeCity,TRAF39:TRAF39,trafTick:trafTick,powTick:powTick,POW39:POW39,plantBuild:plantBuild,powRatio:powRatio,bridgeFind:bridgeFind,tunnelFind:tunnelFind,vills:function(){ return vills; },whCap:whCap,coSell:coSell,coBuy:coBuy},g38:{G:function(){ return G38; },QZ38:QZ38,needLic:needLic,licGrant:licGrant,bribe:bribe,offs:offs,nat:nat,caseAdd:caseAdd,caseTick:g38CaseTick,verdict:verdict,campStart:campStart,campAct:campAct,campTick:campTick,polAct:polAct,copJoin:copJoin,copEvent:copEvent,copAct:copAct,copNetTick:copNetTick,evAdd:evAdd,evReport:evReport,offerTick:offerTick,govNear:govNear,govScan:govScan,govPos:govPos,navToGov:navToGov,g38open:g38open,g38act:g38act,examStart:examStart,coNew:coNew,yardBuild:yardBuild,recTick:recTick,recSell:recSell,claimNew:claimNew,mineTick:mineTick,claimAt:claimAt,oreLoad:oreLoad,oreHaulSell:oreHaulSell,sellBagNPC:sellBagNPC,recPick:recPick,launder:launder,offshore:offshore,ordPost:ordPost,ordTick:ordTick,xPay:xPay,xPost:xPost,xAccept:xAccept,xCancel:xCancel,XN:XN,myCos:myCos,gdPrice:gdPrice,GD38:GD38,LIC38:LIC38,POL38:POL38,COP38:COP38,g38tick:g38tick,g38Save:g38Save,caseResp:caseResp,acctRegister:acctRegister,acctLogin:acctLogin,acctLogout:acctLogout,sha256hex:sha256hex,CLOUD:CLOUD,cloudUpload:cloudUpload,cloudDownload:cloudDownload,millTip:millTip},m37:{zoneOK:zoneOK,cityFac:cityFac,cityBuild:cityBuild,whNear:whNear,whStock:whStock,M37:M37,conNew:conNew,conEval:conEval,conAccept:conAccept,ordGen:ordGen,whRestock:whRestock,cargoLoad:cargoLoad,cargoDeliver:cargoDeliver,carrier:carrier,sell:v37SellCrops,repJob:repJob,repDo:repDo,vehUp:vehUp,traNew:traNew,traAdd:traAdd,traTick:traTick,cityZone:cityZone,cityStats:cityStats,cityTick:cityTick,open:m37open,render:m37render},v37:{forkToggle:forkToggle,forkTip:forkTip,setTrain:function(t){ TRAIN_TYPE=t; }},vehF:function(){ return veh; },vehItem:function(t){ return vehItem(t); },animals:animals,vills:vills,ai:ai,fires:fires,TRAINS:TRAINS,COMP:COMP,FAC:FAC,DIS:DIS,TRIDE:TRIDE,bodies:bodies,clock:clock,setWeather:setWeather,startDisaster:startDisaster,addAnimal:addAnimal,netUserAnimal:netUserAnimal,netUserVill:netUserVill,igniteVox:igniteVox,trainSpawn:trainSpawn,trainEnter:trainEnter,trainExit:trainExit,trainNear:trainNear,enterVehicle:enterVehicle,exitVehicle:exitVehicle,veh:veh,facSell:facSell,netInHR:netInHR,PP:PP,addVill:addVill,aiMake:aiMake,TRK:TRK,summonVeh:summonVeh,removeVill:removeVill,pieceBody:pieceBody,detachPiece:detachPiece,getVoxel:getVoxel,FLAM:FLAM,fl:floraList,bl:bioList,SEAL:SEAL}; },townCell:townCell,cityStyle:cityStyle,S:S,pieces:pieces,occ:occ,act:act,loadTemplate:loadTemplate,setTool:setTool,selectType:selectType,cam:cam,hero:hero,keys:keys,snapshot:snapshot,loadData:loadData,setWalking:setWalking,updateHover:updateHover,hitAt:hitAt,enterVehicle:enterVehicle,exitVehicle:exitVehicle,veh:function(){return veh;},animals:function(){return animals;},mobs:function(){return mobs;},drops:function(){return drops;},inv:inv,addItem:addItem,chunks:chunks,getVoxel:getVoxel,setVoxel:setVoxel,setMode:setMode,newWorld:newWorld,spawnMob:spawnMob,survivalSecondary:survivalSecondary,stamp:function(){return stamp;},stampPlacement:stampPlacement,groupOf:groupOf,openInv:openInv,closeInv:closeInv,RECIPES:RECIPES,setSel:function(i){sel=i;renderHotbar();},primary:function(on,pt){primaryDown=on;primaryPt=pt||null;},nearSeat:function(){return nearSeat;},findSpawn:findSpawn,attackAt:attackAt,equipSel:equipSel,shootBow:shootBow,arrows:function(){return arrows;},placeKit:placeKit,openGallery:openGallery,openEquip:openEquip,closeEquip:closeEquip,encodeCode:encodeCode,decodeCode:decodeCode,loadCode:loadCode,shareStamp:shareStamp,markers:function(){return markers;},tutStep:function(){return tutStep;},repairVehicle:repairVehicle,toggleLight:toggleLight,vehLightsToggle:vehLightsToggle,pickupVehicle:pickupVehicle,quickMove:quickMove,clickSlot:clickSlot,info:function(){return renderer.info.render;},DEF:DEF,TPL:TPL,explode:explode,ai:function(){return ai;},aiSpawn:aiSpawn,startMission:startMission,MISSIONS:MISSIONS,setWeather:setWeather,photoMode:photoMode,townAt:townAt,NET:function(){return NET;},netSeed:function(){return S.seed;},netApply:function(m){ return netApplyOps(m); },repaint:function(p){ return repaint(p); },netDbg:function(id){ var r=NET.remotes[id]; if(!r) return null; var w=new V3(); r.body.getWorldPosition(w); return {g:[r.g.position.x,r.g.position.y,r.g.position.z],tgt:r.tgt,bw:[w.x,w.y,w.z],bv:r.body.visible,ch:r.body.children.length,sc:r.body.scale.x,par:!!r.g.parent,inScene:scene.children.indexOf(r.g)>=0,camT:[cam.target.x,cam.target.y,cam.target.z]}; },fitsP:function(t,x,y,z,r){return fits(t,x,y,z,r);},groundAtW:function(x,z,y){return groundAt(x,z,y);},netCreate:netCreate,netJoin:netJoin,netLeave:netLeave,netOpen:netOpen,netRestore:netRestore,LIT:function(){return LIT;},litAdd:litAdd,litSpawn:litSpawn,reachToggle:reachToggle,loaderDump:loaderDump,loaderWork:loaderWork,graderWork:graderWork,garbCollect:garbCollect,garbCompress:garbCompress,engUnload:engUnload,suckWork:suckWork,suckDrain:suckDrain,markWork:markWork,sweepWork:sweepWork,repairNear:repairNear,genScan:genScan,GENS:function(){return GENS;},workKey:workKey,workHud:workHud,LT2:LT2,lt2Open:lt2Open,lt2Cfg:lt2Cfg,lt2Frame:lt2Frame,lt2Layout:lt2Layout,lt2Core:lt2Core,FAC:FAC,COMP:function(){return COMP;},facBuild:facBuild,openCompany:function(){openCompany();},TRK:TRK,TRAINS:function(){return TRAINS;},trainSpawn:trainSpawn,trainEnter:trainEnter,trainExit:trainExit,TRIDE:function(){return TRIDE;},trainStep:trainStep,trkBuild:trkBuild,deepGet:deepGet,DEEP:DEEP,deepFrame:deepFrame,waterPour:waterPour,bucketUse:bucketUse,facStep:facStep,uiApply:uiApply,colInfo0:_colInfo0,openStickers:function(){openStickers();},stkAdd:function(s){return stkAdd(s);},STK:function(){return STK;},openPhone:function(){openPhone();},devOpen:function(k){devOpen(k);},sleepStart:function(p){sleepStart(p);},SEAL:SEAL,bioList:function(){return bioList;},hitAt:hitAt,floraList:function(){return floraList;},waterAt:waterAt,waterCol:waterCol,WFLOOD:function(){return WFLOOD;},colInfo:colInfo,setVoxelW:function(a,b,c,d){setVoxel(a,b,c,d);},shopsNear:shopsNear,SHOPV:SHOPV,shopUpdate:shopUpdate,tspdCycle:tspdCycle,openCloud:function(){openCloud();},CLOUD:function(){return CLOUD;},cloudBundle:function(){return cloudBundle();},CIRC:CIRC,circUpdate:circUpdate,circTap:circTap,circBuild:circBuild,heroUpdate:heroUpdate,villStep:villStep,getWater:function(){return WATERY;},STR:STR,surfaceY:surfaceY,structUpdate:structUpdate,colInfo:function(x,z){return colInfo(x,z);},renderer:renderer,startDisaster:startDisaster,endDisaster:endDisaster,DIS:DIS,season:season,seasonCycle:seasonCycle,FISH:function(){return FISH;},fishUse:fishUse,detectOre:detectOre,oceanCur:oceanCur,getWY:function(){return WATERY;},floraList:function(){return floraList;},npcHit:npcHit,bulletHit:bulletHit,cycleGun:cycleGun,setAim:setAim,selWeapon:selWeapon,fireWeapon:fireWeapon,applyFx:applyFx,WAR:WAR,warCap:warCap,warGar:warGar,warUpdate:warUpdate,warStart:warStart,openWar:openWar,CV:CV,carveTap:carveTap,carveToggle:carveToggle,AFF:function(){return AFF;},affGet:affGet,affAdd:affAdd,villTrades:function(v){return villTrades(v);},coinsOut:coinsOut,decals:decals,vehHits:vehHits,vehicleUpdate:vehicleUpdate,aiUpdate:aiUpdate,updateChunks:updateChunks,vehHitN:vehHitN,vehRescue:vehRescue,vehFreeAt:vehFreeAt,vehGround:vehGround,vehGroundVox:vehGroundVox,vehStepBad:vehStepBad,vehUnstuck:vehUnstuck,spawnWreck:spawnWreck,aiMake:aiMake,groundAt:groundAt,summonVeh:summonVeh,towRelease:towRelease,extinguishAt:extinguishAt,CAR:function(){return CAR;},JOB:function(){return JOB;},acceptJob:acceptJob,startShift:startShift,endShift:endShift,openCareer:openCareer,jobAct:function(){ if(jobActFn) jobActFn(); return !!jobActFn; },CASES:CASES,caseNew:caseNew,GALLERY:GALLERY,doAct:doAct,vills:vills,mobs:mobs,addItem:addItem,countItem:countItem,addVill:addVill,openVTalk:openVTalk,villService:villService,PROF:PROF,ai:ai,aiSpawn:aiSpawn,roadAt:roadAt,applyTheme:applyTheme,townCell:townCell,nearestTowns:nearestTowns,townGo:townGo,townDone:townDone,saveMyVehicle:saveMyVehicle,openMissions:openMissions,MYGAL:function(){return MYGAL;},pumpApply:pumpApply,pileStart:pileStart,hitchToggle:hitchToggle,towToggle:towToggle,autoLayout:autoLayout,switchVehicle:switchVehicle,setVehSiren:setVehSiren,vehHasSiren:vehHasSiren,sayBubble:sayBubble,openEquip:openEquip,grabApply:grabApply,clawTip:clawTip,grabToggle:grabToggle,fires:fires,fireUpdate:fireUpdate,spreadFrom:spreadFrom,ignitePiece:ignitePiece,burnable:burnable,tradeUpdate:tradeUpdate,igniteAt:igniteAt,openTrade:openTrade,doTrade:doTrade,TRADES:TRADES,repairVehicle:repairVehicle,crash:crash,armIn:armIn,bodies:function(){return bodies;},rubble:function(){return rubble;},fireWeapon:fireWeapon,selWeapon:selWeapon,digStart:digStart,dumpStart:dumpStart,hookToggle:hookToggle,work:work,craneIn:craneIn,igniteBomb:igniteBomb,detonateAll:detonateAll,collapseCheck:collapseCheck,vehItem:vehItem,addPiece:addPiece,removePiece:removePiece,stampOf:stampOf,stampPlace:stampPlace,exOf:exOf};
}
})();
