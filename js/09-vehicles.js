/* 積木創作家 3D 模組 09-vehicles：載具、遊戲模式、效能 */

/* ================= 存檔、復原 ================= */
function snapshot(withPlayer){
  function row(p){ var r=[p.t,p.x,p.y,p.z,p.r,p.c,p.m], ex=p.vhp!==undefined||!!p.ex; if(p.txt||p.on===false||ex) r.push(p.txt||0); if(p.on===false||ex) r.push(p.on===false?0:1); if(ex) r.push(p.vhp===undefined?null:p.vhp); if(p.ex) r.push(p.ex); return r; }
  var a=[]; pieces.forEach(function(p){ a.push(row(p)); });
  if(veh){ syncVehOrig(); veh.orig.forEach(function(p){ a.push(row(p)); }); }
  var chs={}; chestStore.forEach(function(v,k){ if(v.some(Boolean)) chs[k]=v; });
  var o={mk:markers,tut:tutStep,v:3,seed:S.seed,mode:S.mode,p:a,th:S.theme,e:editsJSON(),ch:chs,sc:Array.from(spawnedChunks),tw:Array.from(townDone),day:S.day||0,tv:S.tv||1,vl:villSave(),time:+S.time.toFixed(4),cycle:S.cycle?1:0};
  if(animals.length) o.a=animals.map(function(an){ return [an.kind,+an.x.toFixed(2),+an.y.toFixed(2),+an.z.toFixed(2)]; });
  if(withPlayer!==false){ var hp=S.driving&&veh?veh.pos:(S.walking?hero.pos:cam.target); o.pl={x:+hp.x.toFixed(2),y:+hp.y.toFixed(2),z:+hp.z.toFixed(2),hp:hero.hp,food:hero.food,inv:inv,sel:sel,spawn:hero.spawn,armor:hero.armor,walk:S.walking?1:0,theta:+cam.theta.toFixed(3)}; }
  if(typeof SNAPX!=='undefined') SNAPX.forEach(function(f){ try{ f(o); }catch(e){ bkgErr(e,'v9_js5'); } });
  return JSON.stringify(o);
}
function loadData(str){
  var d; try{ d=typeof str==='string'?JSON.parse(str):str; }catch(e){ toast('檔案格式錯誤'); return false; }
  if(!d||typeof d!=='object'||!Array.isArray(d.p)){ toast('檔案格式錯誤'); return false; }
  if(veh){ scene.remove(veh.g); veh=null; S.driving=false; engineSound(false); root.classList.remove('bkg-driving','bkg-air'); }
  moving=null; stamp=null; physClear();
  clearAll(); nextId=1;
  if(d.v===3){
    if(d.seed!==S.seed||(d.tv||1)!==(S.tv||1)){ resetWorld(); S.seed=d.seed; } S.tv=d.tv||1;
    editsLoad(d.e||null);
    if(d.sc){ spawnedChunks.clear(); d.sc.forEach(function(k){ spawnedChunks.add(k); }); } townDone.clear(); if(d.tw) d.tw.forEach(function(k){ townDone.add(k); }); villLoad(d.vl);
    if(d.time!==undefined) S.time=d.time; S.cycle=!!d.cycle; S.day=d.day||0;
  }
  if(d.th!==undefined) applyTheme(d.th);
  if(typeof SNAPL!=='undefined') SNAPL.forEach(function(f){ try{ f(d); }catch(e){ bkgErr(e,'v9_js5'); } });
  var off=[0,0,0];
  if(d.v!==3){ var sp=findSpawn(); off=[Math.round(sp.x)-24,Math.round(sp.y/PH),Math.round(sp.z)-24]; toast('舊版作品已放到新世界中'); }
  d.p.forEach(function(a){ if(!Array.isArray(a)||!DEF[a[0]]||!isFinite(a[1])||!isFinite(a[2])||!isFinite(a[3])) return; try{ var np={t:a[0],x:a[1]+off[0],y:a[2]+off[1],z:a[3]+off[2],r:a[4]||0,c:a[5]||0,m:a[6]||0,txt:a[7]||undefined}; if(a[8]===0) np.on=false; if(a[9]!==undefined&&a[9]!==null) np.vhp=a[9]; if(a[10]) np.ex=a[10]; addPiece(np,true); }catch(er){ bkgErr(er,'loadData row'); } });
  if(Array.isArray(d.a)) d.a.forEach(function(a){ if(!Array.isArray(a)||!ANIM[a[0]]||!isFinite(a[1])) return; addAnimal(a[0],a[1]+off[0],a[2]+off[1]*PH,a[3]+off[2]); });
  if(d.mk) { markers=d.mk; navTarget=null; renderMarkers(); }
  if(d.tut!==undefined){ tutStep=d.tut; renderTut(); }
  if(d.v===3){ chestStore.clear(); if(d.ch) Object.keys(d.ch).forEach(function(k){ chestStore.set(k,d.ch[k].map(function(q){ return q&&ITEMS[q.id]?q:null; })); }); }
  if(d.pl){ var P=d.pl; hero.armor=(P.armor||[null,null,null,null]).map(function(q){ return q&&ITEMS[q.id]?q:null; }); armorVisual(); if(P.inv){ for(var i=0;i<36;i++) inv[i]=P.inv[i]&&ITEMS[P.inv[i].id]?P.inv[i]:null; } sel=P.sel||0; hero.hp=P.hp===undefined?20:P.hp; hero.food=P.food===undefined?20:P.food; hero.spawn=P.spawn||null; cam.target.set(P.x,P.y,P.z); if(P.theta!==undefined) cam.theta=P.theta; hero.pos.set(P.x,P.y,P.z); d._walk=P.walk; }
  if(d.mode) setMode(d.mode,true,d._walk);
  rebuildLadders(); changed(); renderHotbar(); renderStats(); return true;
}
function pushHist(){ if(S.mode==='survival') return; hist.push(snapshot(false)); if(hist.length>60) hist.shift(); redo=[]; refreshUndo(); }
function undo(){ if(S.driving){ toast('請先下車'); return; } if(moving||stamp){ cancelPending(); return; } if(!hist.length) return; redo.push(snapshot(false)); loadData(hist.pop()); refreshUndo(); snd('undo'); }
function doRedo(){ if(S.driving) return; if(!redo.length) return; hist.push(snapshot(false)); loadData(redo.pop()); refreshUndo(); snd('undo'); }
function refreshUndo(){ $('[data-act=undo]').classList.toggle('dis',!hist.length&&!moving&&!stamp); $('[data-act=redo]').classList.toggle('dis',!redo.length); }
var saveTimer=null;
function changed(){ $('.bkg-count').textContent='積木 '+pieces.size+(animals.length?('・動物 '+animals.length):''); hoverCache=null; clearTimeout(saveTimer); saveTimer=setTimeout(function(){ if(!gameOn()) return; try{ localStorage.setItem(LS+'world',snapshot()); }catch(e){ if(!changed._warned){ changed._warned=1; toast('⚠\uFE0F 瀏覽器儲存空間已滿，無法自動存檔。請到選單「匯出」備份世界，或清除我的作品。'); } } },700); }

/* ================= 工具動作 ================= */
var hoverCache=null;
function groupOf(id){ if(hoverCache&&hoverCache.id===id) return hoverCache.list; var l=connected(id,false,4000)||[id]; hoverCache={id:id,list:l}; return l; }
function bboxOf(ids){ var mx=1e9,my=1e9,mz=1e9,Mx=-1e9,My=-1e9,Mz=-1e9; ids.forEach(function(id){ var p=pieces.get(id); if(!p) return; var dm=dims(DEF[p.t],p.r); mx=Math.min(mx,p.x); my=Math.min(my,p.y); mz=Math.min(mz,p.z); Mx=Math.max(Mx,p.x+dm[0]); My=Math.max(My,p.y+DEF[p.t].h); Mz=Math.max(Mz,p.z+dm[1]); }); return [mx,my,mz,Mx-mx,My-my,Mz-mz]; }
function brushCells(cx,cz){ var R=S.brush-1, out=[]; for(var dx=-R;dx<=R;dx++) for(var dz=-R;dz<=R;dz++){ if(dx*dx+dz*dz>R*R+R) continue; var x=cx+dx, z=cz+dz; out.push([x,z]); } return out; }
function terrCell(h){ if(h.voxel) return [h.voxel[0],h.voxel[2]]; var q=h.point.clone().addScaledVector(h.normal,-0.05); return [Math.floor(q.x/VS),Math.floor(q.z/VS)]; }
function cancelPending(){
  if(moving){ var m=moving; moving=null; m.orig.forEach(function(p){ addPiece(p,true); }); hist.pop(); changed(); }
  stamp=null; refreshUndo(); hideHover(); renderOpts();
}
function updateHover(cx,cy){
  if(S.walking||S.driving){ hideHover(); return; }
  var h=hitAt(cx,cy), tool=S.tool;
  if(tool==='pencil'){
    var def=DEF[S.type];
    if(def.voxel){ if(ghost) ghost.visible=false; var vt=voxelTarget(h); if(vt&&voxelFree(vt)) showBox(VS,VH,VS,vt[0]*VS,vt[1]*VPL,vt[2]*VS,0xffffff); else outline.visible=false; return; }
    if(def.animal){ if(ghost) ghost.visible=false; if(h&&h.normal.y>0.5){ showBox(1,1.2,1,Math.floor(h.point.x),h.point.y/PH,Math.floor(h.point.z),0xffffff); } else outline.visible=false; return; }
    var pl=placementFor(h,S.type,S.rot);
    setGhost('t:'+S.type,function(){ return buildObj(S.type,GM,null); });
    if(pl){ placeObj(ghost,S.type,pl.x,pl.y,pl.z,S.rot); ghostMat.color.setHex(COLORS[S.color]); ghost.visible=true; showOutline(S.type,pl.x,pl.y,pl.z,S.rot,0xffffff); } else hideHover();
    return;
  }
  var st=moving?moving.stamp:(tool==='clone'?stamp:null);
  if(st){
    var sp=stampPlacement(h,st);
    setGhost('s:'+st.ver,stampGhostBuilder(st));
    if(sp){ ghost.position.set(sp.x,sp.y*PH,sp.z); ghost.rotation.y=0; ghostMat.color.setHex(0xbfe0ff); ghost.visible=true; showBox(st.W,st.H*PH,st.D,sp.x,sp.y,sp.z,0x7fd0ff); } else hideHover();
    return;
  }
  if(ghost) ghost.visible=false;
  if(tool==='terrain'){ if(h&&(h.base||h.pid!==undefined)){ var tc=terrCell(h), R=S.brush-1, top=surfaceY(tc[0],tc[1])+1; showBox((R*2+1)*VS,0.6,(R*2+1)*VS,(tc[0]-R)*VS,top*VPL,(tc[1]-R)*VS,S.opt.terrain==='down'?0xff7744:S.opt.terrain==='flat'?0xffee33:0x66ff88); } else outline.visible=false; return; }
  if(h&&h.voxel&&(tool==='eraser'||tool==='picker')&&h.vtype!==BEDROCK){ showBox(VS,VH,VS,h.voxel[0]*VS,h.voxel[1]*VPL,h.voxel[2]*VS,tool==='eraser'?0xff3344:0xffee33); return; }
  if(h&&h.aid!==undefined&&(tool==='eraser')){ var an=animals.find(function(a){ return a.id===h.aid; }); if(an) showBox(1.4,an.h,1.4,an.x-0.7,an.y/PH,an.z-0.7,0xff3344); return; }
  if(h&&h.pid!==undefined&&pieces.has(h.pid)){
    var useGroup=(tool==='eraser'&&S.opt.eraser==='group')||(tool==='paint'&&S.opt.paint==='group')||(tool==='clone'&&S.opt.clone==='group')||(tool==='move'&&S.opt.move==='group')||(tool==='rotate'&&S.opt.rotate==='group');
    var col=tool==='eraser'?0xff3344:tool==='paint'?0x33ddff:tool==='settings'?((DEF[pieces.get(h.pid).t].text||isSw(pieces.get(h.pid).t))?0x66ff88:0x888888):0xffee33;
    if(useGroup){ var bb=bboxOf(groupOf(h.pid)); showBox(bb[3],bb[4]*PH,bb[5],bb[0],bb[1],bb[2],col); }
    else { var p=pieces.get(h.pid); showOutline(p.t,p.x,p.y,p.z,p.r,col); }
  } else outline.visible=false;
}
function editText(p){ ask('輸入看板文字：',function(v){ if(v===null) return; pushHist(); p.txt=v.slice(0,40); repaint(p); changed(); },p.txt||''); }
function act(cx,cy){
  if(S.walking||S.driving) return;
  var h=hitAt(cx,cy), p=(h&&h.pid!==undefined)?pieces.get(h.pid):null, tool=S.tool;
  if(tool==='pencil'){
    var def=DEF[S.type];
    if(def.voxel){ var vt=voxelTarget(h); if(!vt||!voxelFree(vt)){ if(h){ toast('這裡放不下'); snd('err'); } return; } pushHist(); setVoxel(vt[0],vt[1],vt[2],def.voxel); flushUrgent(); changed(); snd('place'); return; }
    if(def.animal){ if(!h||h.normal.y<0.5) return; if(animals.length>=80){ toast('動物最多 80 隻'); return; } pushHist(); netUserAnimal(def.animal,h.point.x,h.point.y,h.point.z,cam.theta); changed(); snd('pick'); return; }
    var pl=placementFor(h,S.type,S.rot);
    if(!pl){ if(h){ toast('這裡放不下'); snd('err'); } return; }
    pushHist(); achStats.placed++; if(achStats.placed>=100) ach('build100'); var np={t:S.type,x:pl.x,y:pl.y,z:pl.z,r:S.rot,c:S.color,m:S.tex}; if(def.text) np.txt='歡迎光臨'; addPiece(np); snd('place'); if(S.type==='LADDER') rebuildLadders();
    if(def.text) editText(np);
  } else if(tool==='eraser'){
    if(h&&h.aid!==undefined){ pushHist(); removeAnimal(h.aid); changed(); snd('remove'); return; }
    if(h&&h.mid!==undefined){ var mm=mobs.find(function(q){ return q.id===h.mid; }); if(mm) removeMob(mm); return; }
    if(h&&h.voxel){ if(h.vtype===BEDROCK){ toast('基岩無法移除'); return; } pushHist(); setVoxel(h.voxel[0],h.voxel[1],h.voxel[2],0); flushUrgent(); changed(); snd('remove'); return; }
    if(!p) return; pushHist();
    if(S.opt.eraser==='group'){ groupOf(p.id).slice().forEach(function(id){ removePiece(id,true); }); changed(); } else removePiece(p.id);
    rebuildLadders(); snd('remove');
  } else if(tool==='paint'){
    if(!p) return; var tgt;
    if(S.opt.paint==='group') tgt=groupOf(p.id).map(function(id){ return pieces.get(id); });
    else if(S.opt.paint==='same'){ var c0=p.c, m0=p.m; tgt=[]; pieces.forEach(function(q){ if(q.c===c0&&q.m===m0) tgt.push(q); }); }
    else tgt=[p];
    tgt=tgt.filter(function(q){ return q&&(q.c!==S.color||q.m!==S.tex); }); if(!tgt.length) return;
    pushHist(); tgt.forEach(function(q){ q.c=S.color; q.m=S.tex; repaint(q); }); changed(); snd('paint');
    if(S.opt.paint==='same') toast('已取代 '+tgt.length+' 塊');
  } else if(tool==='picker'){
    if(h&&h.voxel&&h.vtype!==BEDROCK){ selectType('V_'+h.vtype); setTool('pencil'); toast('已選取：'+BLK[h.vtype].n); snd('paint'); return; }
    if(!p) return; S.color=p.c; S.tex=p.m; S.rot=p.r; selectType(p.t,true); setTool('pencil'); refreshPalette(); toast('已複製：'+DEF[p.t].n); snd('paint');
  } else if(tool==='clone'){
    if(stamp){ var sp=stampPlacement(h,stamp); if(!sp){ toast('這裡放不下'); snd('err'); return; } pushHist(); stampPlace(stamp,sp.x,sp.y,sp.z); if(stamp.animals) stamp.animals.forEach(function(an){ netUserAnimal(an[0],sp.x+an[1],sp.y*PH+an[2],sp.z+an[3]); }); rebuildLadders(); changed(); snd('place'); return; }
    if(!p) return; var ids=S.opt.clone==='group'?groupOf(p.id):[p.id];
    stamp=stampOf(ids.map(function(id){ return pdata(pieces.get(id)); })); toast('已複製 '+ids.length+' 塊，點選位置貼上（R 轉向、Esc 結束）'); snd('pick'); renderOpts(); refreshUndo();
  } else if(tool==='move'){
    if(moving){ var mp=stampPlacement(h,moving.stamp); if(!mp){ toast('這裡放不下'); snd('err'); return; } var mv=moving; moving=null; stampPlace(mv.stamp,mp.x,mp.y,mp.z); rebuildLadders(); snd('place'); refreshUndo(); renderOpts(); return; }
    if(!p) return; var mids=S.opt.move==='group'?groupOf(p.id).slice():[p.id]; pushHist();
    var list=mids.map(function(id){ var d=pdata(pieces.get(id)); d.id=id; return d; });
    mids.forEach(function(id){ removePiece(id,true); }); changed();
    var st=stampOf(list); st.items.forEach(function(it,i){ it.id=list[i].id; });
    moving={stamp:st,orig:list}; snd('pick'); toast('點選新位置放下（R 轉向、Esc 取消）'); refreshUndo(); renderOpts();
  } else if(tool==='rotate'){
    if(!p) return;
    var rids=S.opt.rotate==='group'?groupOf(p.id).slice():[p.id], rl=rids.map(function(id){ var d=pdata(pieces.get(id)); d.id=id; return d; });
    var rst=stampOf(rl); rst.items.forEach(function(it,i){ it.id=rl[i].id; }); var ccx=rst.ox+rst.W/2, ccz=rst.oz+rst.D/2;
    rids.forEach(function(id){ removePiece(id,true); }); stampRot(rst);
    var nx=Math.round(ccx-rst.W/2), nz=Math.round(ccz-rst.D/2);
    if(!stampFits(rst,nx,rst.oy,nz)){ rl.forEach(function(d){ addPiece(d,true); }); changed(); toast('空間不足，無法旋轉'); snd('err'); return; }
    rl.forEach(function(d){ addPiece(d,true); }); pushHist(); rids.forEach(function(id){ removePiece(id,true); });
    stampPlace(rst,nx,rst.oy,nz); rebuildLadders(); snd('place');
  } else if(tool==='terrain'){
    if(!h||!(h.base||h.pid!==undefined)) return;
    var tc=terrCell(h), cells=brushCells(tc[0],tc[1]), target=surfaceY(tc[0],tc[1]), mode=S.opt.terrain, changedAny=false;
    pushHist();
    function colFree(vx,vy,vz){ return voxelFree([vx,vy,vz]); }
    cells.forEach(function(c){ var top=surfaceY(c[0],c[1]), tt=getVoxel(c[0],top,c[1]);
      if(mode==='up'||(mode==='flat'&&top<target)){ var goal=mode==='up'?top+1:target; for(var y=top+1;y<=goal&&y<WH-1;y++){ if(!colFree(c[0],y,c[1])) break; if(tt===1) setVoxel(c[0],y-1,c[1],2); setVoxel(c[0],y,c[1],tt===1||tt===2?(y===goal?1:2):tt); changedAny=true; } }
      else if(mode==='down'||(mode==='flat'&&top>target)){ var low=mode==='down'?top-1:target; for(var y2=top;y2>low&&y2>1;y2--){ setVoxel(c[0],y2,c[1],0); changedAny=true; } var nt=surfaceY(c[0],c[1]); if(tt===1&&getVoxel(c[0],nt,c[1])===2) setVoxel(c[0],nt,c[1],1); }
    });
    if(!changedAny){ hist.pop(); refreshUndo(); return; }
    flushUrgent(); changed(); snd('terrain');
  } else if(tool==='settings'){
    if(!p) return; if(p.t==='MERCHANT'){ openTrade(p); return; } if(DEF[p.t].bomb){ igniteBomb(p); toast('\uD83D\uDD25 引信已點燃！'); return; } if(DEF[p.t].equip){ pushHist(); var grp=connected(p.id,true,600); openEquip(grp?grp.map(function(id){ return pieces.get(id); }):[p],false); }
    else if(isSw(p.t)){ pushHist(); toggleLight(p); } else if(DEF[p.t].text) editText(p); else toast('這個積木沒有可調整的設定（可設定：看板文字、電燈開關）');
  }
  updateHover(cx,cy);
}
function rotateGhost(){ if(moving) stampRot(moving.stamp); else if(stamp&&S.tool==='clone') stampRot(stamp); else S.rot=(S.rot+1)%4; if(lastHover) updateHover(lastHover[0],lastHover[1]); snd('tick'); }

/* ================= 範本（原創設計） ================= */
function TB(){ var L=[], A=[]; return {L:L,A:A,add:function(t,x,y,z,r,c,m,txt){ var a=[t,x,y,z,r||0,c||0,m||0]; if(txt||arguments[8]) a.push(txt||0); if(arguments[8]) a.push(arguments[8]); L.push(a); },ani:function(k,x,y,z){ A.push([k,x,y,z]); }}; }
function fillArea(b,x0,z0,W,Dd,y,c,m,kind){
  var used={}, opts=kind==='T'?[['T8x8',8,8,0],['T4x4',4,4,0],['T2x4',4,2,0],['T2x4',2,4,1],['T2x2',2,2,0],['T1x2',2,1,0],['T1x2',1,2,1],['T1x1',1,1,0]]:[['P8x8',8,8,0],['P6x8',8,6,0],['P6x8',6,8,1],['P4x4',4,4,0],['P2x4',4,2,0],['P2x4',2,4,1],['P2x2',2,2,0],['P1x2',2,1,0],['P1x2',1,2,1],['P1x1',1,1,0]];
  for(var z=z0;z<z0+Dd;z++) for(var x=x0;x<x0+W;x++){
    if(used[x+','+z]) continue;
    for(var i=0;i<opts.length;i++){ var o=opts[i], ok=x+o[1]<=x0+W&&z+o[2]<=z0+Dd;
      for(var a=0;ok&&a<o[1];a++) for(var bb=0;ok&&bb<o[2];bb++) if(used[(x+a)+','+(z+bb)]) ok=false;
      if(ok){ for(a=0;a<o[1];a++) for(bb=0;bb<o[2];bb++) used[(x+a)+','+(z+bb)]=1; b.add(o[0],x,y,z,o[3],c,m); break; } }
  }
}
function wallLine(b,axis,fixed,from,to,y,layer,c,m,skip){
  var seg=[], cur=null;
  for(var i=from;i<=to;i++){ if(skip&&skip(i)){ if(cur){ seg.push(cur); cur=null; } } else { if(!cur) cur=[i,i]; else cur[1]=i; } }
  if(cur) seg.push(cur);
  seg.forEach(function(sg){
    var pos=sg[0], rem=sg[1]-sg[0]+1, first=true;
    while(rem>0){
      var len=(first&&layer%2&&rem>=3)?2:(rem>=4?4:rem); if(rem-len===1&&len>2) len--; first=false;
      if(axis==='x') b.add('B1x'+len,pos,y,fixed,0,c,m); else b.add('B1x'+len,fixed,y,pos,1,c,m);
      pos+=len; rem-=len;
    }
  });
}
var TPL={};
TPL.house=function(){
  var b=TB(), x0=16,z0=17,W=16,Dd=14, x1=x0+W-1, z1=z0+Dd-1, WALL=0, ROOF=4, i, k;
  fillArea(b,x0,z0,W,Dd,0,1,0);
  for(i=0;i<6;i++){ var y=1+i*3, win=(i>=1&&i<=3);
    wallLine(b,'x',z1,x0,x1,y,i,WALL,4,function(x){ return (x>=22&&x<=25)||(win&&((x>=17&&x<=20)||(x>=27&&x<=30))); });
    wallLine(b,'x',z0,x0,x1,y,i+1,WALL,4,function(x){ return win&&x>=22&&x<=25; });
    wallLine(b,'z',x0,z0+1,z1-1,y,i+1,WALL,4,function(z){ return win&&z>=22&&z<=25; });
    wallLine(b,'z',x1,z0+1,z1-1,y,i,WALL,4,function(z){ return win&&z>=22&&z<=25; });
  }
  b.add('DOOR',22,1,z1,0,9,2);
  b.add('WIN4',17,4,z1,0,0,0); b.add('WIN4',27,4,z1,0,0,0); b.add('WIN4',22,4,z0,0,0,0);
  b.add('WIN4',x0,4,22,1,0,0); b.add('WIN4',x1,4,22,1,0,0);
  for(k=0;k<=6;k++){ var yy=19+3*k;
    [15,19,23,27].forEach(function(x){ b.add('S4x2',x,yy,30-k,0,ROOF,0); b.add('S4x2',x,yy,16+k,2,ROOF,0); });
    b.add('S2x2',31,yy,30-k,0,ROOF,0); b.add('S2x2',31,yy,16+k,2,ROOF,0);
    if(18+k<=29-k){ wallLine(b,'z',x0,18+k,29-k,yy,k,WALL,4); wallLine(b,'z',x1,18+k,29-k,yy,k+1,WALL,4); }
  }
  b.add('BED',17,1,19,0,9,2); b.add('TABLE',25,1,20,0,9,2); b.add('CHAIR',25,1,22,2,9,2); b.add('SOFA',18,1,27,2,15,0); b.add('FLAMP',29,1,19,0,0,0);
  for(var pz=31;pz<=42;pz+=2){ b.add('T2x2',22,0,pz,0,8,5); b.add('T2x2',24,0,pz,0,8,5); }
  [17,19,27,29].forEach(function(x){ b.add('FLOWER',x,1,32,0,[4,7,18,0][x%4],0); b.add('FLOWER',x+1,1,33,0,[18,4,7,17][x%4],0); });
  [17,27].forEach(function(x){ b.add('P2x4',x,0,32,0,10,2); });
  b.add('TREE',6,0,19,0,12,0); b.add('TREE',38,0,26,0,12,0); b.add('PINE',8,0,30,0,13,0);
  b.add('BUSH',13,0,30,0,12,0); b.add('BUSH',33,0,30,0,12,0);
  for(i=0;i<3;i++){ b.add('PICKET',10+i*4,0,44,0,0,0); b.add('PICKET',26+i*4,0,44,0,0,0); }
  b.add('SIGN',19,0,40,0,8,2,'我的家'); b.add('LAMP',27,0,40,0,2,0);
  b.ani('cat',20.5,0,37); b.ani('dog',30,0,38);
  return {p:b.L,a:b.A};
};
TPL.castle=function(){
  var b=TB(), C=1, ST=3, i, y, k;
  for(i=0;i<6;i++){ y=i*3;
    wallLine(b,'x',37,12,35,y,i,C,ST,function(x){ return x>=22&&x<=25; });
    wallLine(b,'x',10,12,35,y,i+1,C,ST);
    wallLine(b,'z',10,12,35,y,i,C,ST);
    wallLine(b,'z',37,12,35,y,i+1,C,ST);
  }
  b.add('DOOR',22,0,37,0,10,2);
  for(k=12;k<=35;k+=2){ if(k<22||k>25) b.add('B1x1',k,18,37,0,C,ST); b.add('B1x1',k,18,10,0,C,ST); b.add('B1x1',10,18,k,0,C,ST); b.add('B1x1',37,18,k,0,C,ST); }
  b.add('B1x4',22,18,37,0,C,ST);
  [[8,8],[36,8],[8,36],[36,36]].forEach(function(tw){
    for(i=0;i<9;i++){ y=i*3; if(i%2){ b.add('B2x4',tw[0],y,tw[1],1,2,ST); b.add('B2x4',tw[0]+2,y,tw[1],1,2,ST); } else { b.add('B2x4',tw[0],y,tw[1],0,2,ST); b.add('B2x4',tw[0],y,tw[1]+2,0,2,ST); } }
    b.add('TR4',tw[0],27,tw[1],0,5,0);
  });
  var kx0=20,kz0=18,kx1=27,kz1=25;
  for(i=0;i<8;i++){ y=i*3; var win=(i>=3&&i<=5);
    wallLine(b,'x',kz1,kx0,kx1,y,i,0,ST,function(x){ return i<6&&x>=22&&x<=25; });
    wallLine(b,'x',kz0,kx0,kx1,y,i+1,0,ST,function(x){ return win&&x>=22&&x<=23; });
    wallLine(b,'z',kx0,kz0+1,kz1-1,y,i+1,0,ST,function(z){ return win&&z>=21&&z<=22; });
    wallLine(b,'z',kx1,kz0+1,kz1-1,y,i,0,ST,function(z){ return win&&z>=21&&z<=22; });
  }
  b.add('DOOR',22,0,kz1,0,9,2);
  b.add('WIN2',22,9,kz0,0,0,0); b.add('WIN2',kx0,9,21,1,0,0); b.add('WIN2',kx1,9,21,1,0,0);
  fillArea(b,kx0+1,kz0+1,6,6,23,2,0);
  for(k=kx0;k<=kx1;k+=2){ b.add('B1x1',k,24,kz0,0,0,ST); b.add('B1x1',k,24,kz1,0,0,ST); }
  for(k=kz0+2;k<=kz1-2;k+=2){ b.add('B1x1',kx0,24,k,0,0,ST); b.add('B1x1',kx1,24,k,0,0,ST); }
  b.add('FLAG',23,24,21,0,15,0);
  for(var pz=38;pz<=46;pz+=2){ b.add('T2x2',22,0,pz,0,1,3); b.add('T2x2',24,0,pz,0,1,3); }
  b.add('TREE',2,0,40,0,13,0); b.add('PINE',41,0,41,0,13,0); b.add('PINE',1,0,2,0,13,0);
  b.add('BARREL',14,0,14,0,9,2); b.add('BARREL',15,0,14,0,9,2); b.add('CHEST',14,0,16,0,10,2); b.add('CRATE',30,0,14,0,8,2);
  b.add('LAMP',20,0,38,0,2,0); b.add('LAMP',27,0,38,0,2,0);
  b.ani('chicken',16,0,30); b.ani('chicken',17,0,31); b.ani('sheep',30,0,30); b.ani('cow',6,0,28);
  return {p:b.L,a:b.A};
};
function car(b,ox,oy,oz,c){ b.add('CAR',ox,oy,oz,0,3,0); b.add('SEDAN',ox,oy+3,oz,0,c,0); }
/* 平頭卡車：大梁底盤＋駕駛室＋車斗（oz 為車尾） */
function rig(b,ox,oy,oz,L,c){ b.add('TFR'+L,ox,oy,oz,0,3,0); b.add('TCAB',ox,oy+FRAME_H,oz+L-5,0,c,0); return oy+FRAME_H; }
function truck(b,ox,oy,oz,kind,c){
  if(kind==='tma'||kind==='warn'){ tmaRig(b,ox,oy,oz,kind,0); return; }
  c=c===undefined?7:c; var L=kind==='work'?10:14, y=rig(b,ox,oy,oz,L,c), ry=y+18;
  b.add(kind==='work'?'TFLAT5':'TFLAT9',ox,y,oz,0,1,0);
  b.add('STROBE',ox+1,ry,oz+L-3,0,3,0); b.add('ROTBEACON',ox,ry,oz+L-1,0,3,0); b.add('ROTBEACON',ox+5,ry,oz+L-1,0,3,0);
  if(kind==='tma'){ b.add('ARROWBOARD',ox+1,y+2,oz+1,2,2,0,0,{arrow:'L',lift:1}); b.add('TMA',ox+1,oy+1,oz-1,2,2,0,0,{lift:1}); }
  else if(kind==='warn'){ b.add('LEDBOARD',ox+1,y+2,oz+1,2,2,0,'道路施工 減速慢行',{mode:'fix',lift:1}); }
  else { b.add('TCONE',ox+1,y+2,oz+1,0,6,0); b.add('TCONE',ox+2,y+2,oz+1,0,6,0); b.add('TCONE',ox+3,y+2,oz+2,0,6,0); b.add('OFLAG',ox+4,y+2,oz+1,0,3,0); b.add('BARREL',ox+1,y+2,oz+3,0,6,0); }
}
TPL.roadwork=function(){
  var b=TB(), z, i;
  for(z=0;z<64;z+=8){ b.add('ROAD',0,0,z,0,2,0); b.add('ROAD',8,0,z,0,2,0); }
  truck(b,9,1,4,'warn',7); truck(b,9,1,24,'tma',7); truck(b,9,1,44,'work',6);
  for(i=0;i<9;i++) b.add('TCONE',8-Math.min(4,Math.floor(i/2)),1,16+i*3,0,6,0);
  for(i=0;i<8;i++) b.add('TCONE',4,1,44+i*2,0,6,0);
  b.add('BARRIER',4,1,40,1,0,0); b.add('FLAGGER',6,1,14,2,3,0); b.add('WORKSIGN',2,1,8,2,6,0,'前方施工'); b.add('OFLAG',1,1,12,0,3,0);
  return {p:b.L,a:[]};
};
var KITS={
  car:function(){ var b=TB(); car(b,0,0,0,[4,15,7,0,6][Math.floor(Math.random()*5)]); return b.L; },
  boat:function(){ var b=TB(); b.add('P4x4',0,0,1,0,0,0); b.add('P4x4',0,0,5,0,0,0); b.add('HULL',0,0,9,0,0,0);
    b.add('B1x4',0,1,1,1,0,0); b.add('B1x4',3,1,1,1,0,0); b.add('B1x4',0,1,5,1,0,0); b.add('B1x4',3,1,5,1,0,0); b.add('B1x2',1,1,1,0,4,0);
    b.add('SEAT',1,1,5,0,3,0); b.add('BOATENG',1,0,0,0,3,0); return b.L; },
  tma:function(){ var b=TB(); truck(b,0,0,0,'tma',7); return b.L; },
  warn:function(){ var b=TB(); truck(b,0,0,0,'warn',7); return b.L; },
  heli:function(){ var b=TB(); b.add('B2x4',0,1,6,1,0,0); b.add('B2x4',2,1,6,1,0,0); b.add('B2x4',0,4,6,0,0,0); b.add('B1x2',0,4,8,1,0,0); b.add('B1x2',3,4,8,1,0,0); b.add('SEAT',1,4,8,0,3,0);
    b.add('B2x4',0,7,6,0,0,0); b.add('WSH',0,7,8,0,0,0); b.add('ROTOR',1,10,6,0,1,0); b.add('B1x6',1,4,0,1,0,0); b.add('B1x1',1,7,0,0,4,0); b.add('B1x1',1,7,1,0,4,0);
    b.add('P1x6',0,0,5,1,2,0); b.add('P1x6',3,0,5,1,2,0); return b.L; }
};
TPL.car=function(){
  var b=TB(), z;
  for(z=0;z<48;z+=8){ b.add(z===24?'ROADX':'ROAD',18,0,z,0,2,0); b.add(z===24?'ROADX':'ROAD',22,0,z,0,2,0); }
  fillArea(b,12,0,6,48,0,1,10,'T'); fillArea(b,30,0,6,48,0,1,10,'T');
  car(b,19,1,6,4); car(b,25,1,30,15); car(b,19,1,34,7);
  for(z=4;z<48;z+=12){ b.add('LAMP',13,1,z,0,2,0); b.add('LAMP',34,1,z,0,2,0); }
  b.add('TRAFFIC',17,0,22,0,2,0); b.add('TRAFFIC',30,0,33,0,2,0);
  b.add('TCONE',27,1,12,0,6,0); b.add('TCONE',28,1,14,0,6,0);
  b.add('TREE',4,0,6,0,12,0); b.add('TREE',40,0,18,0,12,0); b.add('PINE',4,0,30,0,13,0); b.add('TREE',40,0,38,0,12,0);
  b.add('BENCH',14,1,20,1,9,2); b.add('BENCH',32,1,28,3,9,2);
  b.add('BOARD',36,0,6,1,7,0,'積木大道');
  for(var x=6;x<10;x++) b.add('FLOWER',x,0,22,0,[4,7,18,17][x%4],0);
  b.ani('dog',8,0,40);
  return {p:b.L,a:b.A};
};
TPL.park=function(){
  var b=TB(), i;
  fillArea(b,26,26,12,10,0,15,6,'T');
  for(i=0;i<48;i+=2){ b.add('T2x2',22,0,i,0,8,5); }
  for(i=0;i<22;i+=2){ b.add('T2x2',i,0,22,0,8,5); }
  for(i=24;i<48;i+=2){ b.add('T2x2',i,0,22,0,8,5); }
  [[3,3],[10,6],[4,12],[30,4],[38,10],[40,40],[6,36],[14,40]].forEach(function(p,j){ b.add(j%3===1?'PINE':j%3===2?'PALM':'TREE',p[0],0,p[1],0,j%3===1?13:12,0); });
  [[15,14],[30,14],[34,38],[10,28]].forEach(function(p){ b.add('BUSH',p[0],0,p[1],0,12,0); });
  var r=rng(7);
  for(i=0;i<40;i++){ b.add('FLOWER',1+Math.floor(r()*20),0,25+Math.floor(r()*8),0,[4,7,18,17,0,6][i%6],0); }
  for(i=0;i<14;i++){ b.add('GRASS',Math.floor(r()*46),0,Math.floor(r()*46),0,11,0); }
  b.add('BENCH',18,0,12,1,9,2); b.add('BENCH',25,0,12,3,9,2); b.add('BENCH',26,0,19,0,9,2);
  b.add('LAMP',20,0,20,0,2,0); b.add('LAMP',25,0,25,0,2,0); b.add('LAMP',20,0,40,0,2,0);
  b.add('FOUNTAIN',16,0,16,0,1,3); b.add('UMBRELLA',30,0,40,0,4,0); b.add('UMBRELLA',36,0,42,0,7,0);
  b.add('ROCK',38,0,24,0,1,3); b.add('ROCK',25,0,36,0,1,3); b.add('CRYSTAL',36,0,35,0,22,7);
  b.add('MUSH',9,0,9,0,4,0); b.add('MUSH',11,0,10,0,4,0); b.add('FLOWERBED',2,0,40,0,18,0); b.add('CACTUS',44,0,4,0,12,0);
  b.add('BOARD',24,0,3,1,13,0,'中央公園'); b.add('FLAG',24,0,20,0,4,0); b.add('TURBINE',42,0,28,0,0,0);
  for(i=0;i<4;i++){ b.add('FENCE',26+i*4,0,37,0,0,2); }
  b.ani('duck',30,0,30); b.ani('duck',33,0,29); b.ani('rabbit',8,0,30); b.ani('rabbit',12,0,33); b.ani('dog',28,0,16); b.ani('cat',14,0,26);
  return {p:b.L,a:b.A};
};
TPL.vehicles=function(){
  var b=TB(), x, z, i;
  fillArea(b,0,0,24,48,0,12,1);
  for(z=0;z<48;z+=8) b.add('ROAD',8,3,z,0,2,0);
  car(b,9,4,14,4); car(b,9,4,30,7);
  b.add('LAMP',6,3,10,0,2,0); b.add('LAMP',6,3,30,0,2,0);
  fillArea(b,16,28,6,8,3,1,0,'T');
  b.add('B2x4',17,4,30,1,0,0); b.add('B2x4',19,4,30,1,0,0);
  b.add('B2x4',17,7,30,0,0,0); b.add('B1x2',17,7,32,1,0,0); b.add('B1x2',20,7,32,1,0,0); b.add('SEAT',18,7,32,0,3,0);
  b.add('B2x4',17,10,30,0,0,0); b.add('WSH',17,10,32,0,0,0); b.add('ROTOR',18,13,30,0,1,0);
  b.add('B1x6',18,7,24,1,0,0); b.add('B1x1',18,10,24,0,4,0); b.add('B1x1',18,10,25,0,4,0);
  b.add('B1x4',17,4,26,1,4,0); b.add('B1x4',20,4,26,1,4,0);
  b.add('BOARD',2,3,40,1,15,0,'載具港口'); b.add('BEACON',16,4,28,0,2,0); b.add('BEACON',21,4,35,0,2,0);
  for(i=0;i<5;i++) b.add('P2x2',22,3-0,4+i*2,0,9,2);
  b.add('P4x4',30,0,18,0,0,0); b.add('P4x4',30,0,22,0,0,0); b.add('HULL',30,0,26,0,0,0);
  b.add('B1x4',30,1,18,1,0,0); b.add('B1x4',33,1,18,1,0,0); b.add('B1x4',30,1,22,1,0,0); b.add('B1x4',33,1,22,1,0,0);
  b.add('B1x2',31,1,18,0,4,0); b.add('SEAT',31,1,22,0,3,0); b.add('BOATENG',31,0,17,0,3,0);
  b.add('FLAG',32,1,19,0,4,0);
  b.add('PINE',2,3,2,0,13,0); b.add('TREE',2,3,20,0,12,0); b.add('PALM',18,3,40,0,12,0);
  b.ani('duck',38,0,12); b.ani('duck',40,0,14); b.ani('chicken',4,3,30);
  return {p:b.L,a:b.A};
};
TPL.room=function(){
  var b=TB(), i, y;
  fillArea(b,12,12,24,24,0,0,10,'T');
  for(i=0;i<6;i++){ y=1+i*3; var win=(i>=1&&i<=4);
    wallLine(b,'x',12,12,35,y,i,8,0,function(x){ return win&&((x>=15&&x<=20)||(x>=27&&x<=32)); });
    wallLine(b,'z',12,13,35,y,i+1,8,0,function(z){ return z>=22&&z<=25; });
  }
  b.add('WIN6',15,4,12,0,0,0); b.add('WIN6',27,4,12,0,0,0); b.add('DOOR',12,1,22,1,9,2);
  b.add('BED',14,1,13,0,9,2); b.add('WARDROBE',19,1,13,0,0,0); b.add('SHELF',24,1,13,0,9,2);
  b.add('FRIDGE',30,1,13,0,0,0); b.add('STOVE',32,1,13,0,0,0); b.add('SINK',34,1,13,0,0,0);
  b.add('TABLE',26,1,22,0,9,2); b.add('CHAIR',26,1,20,0,4,0); b.add('CHAIR',28,1,20,0,4,0); b.add('CHAIR',26,1,24,2,4,0); b.add('CHAIR',28,1,24,2,4,0);
  b.add('PC',27,5,22,0,1,0); b.add('VASE',29,5,23,0,6,0);
  b.add('SOFA',14,1,28,0,15,0); b.add('TABLE',15,1,33,0,3,0); b.add('TV',15,5,33,2,3,0);
  b.add('PIANO',30,1,31,2,3,0); b.add('FLAMP',21,1,29,0,0,0); b.add('VASE',34,1,20,0,6,0); b.add('VASE',13,1,34,0,6,0);
  b.add('BATH',30,1,26,0,0,0); b.add('T4x4',16,1,24,0,4,11);
  b.ani('cat',18,1,22); b.ani('dog',24,1,30);
  return {p:b.L,a:b.A};
};
/* ================= 作品集：預設車輛與場景（原創積木設計） ================= */
function facLine(L,deco){ var b=TB(), z=0; L.forEach(function(t,i){ b.add(t,0,0,z,0,DEF[t].dc||0,0); z+=4; if(i<L.length-1){ b.add('CONV',1,0,z,0,3,0); z+=2; } }); (deco||[]).forEach(function(d){ b.add(d[0],d[1],0,d[2],0,DEF[d[0]].dc||0,0); }); return {p:b.L,a:[]}; }
var GAL={
  cargo:function(){ var b=TB(), y=rig(b,0,0,0,14,15); b.add('TBOX9',0,y,0,0,0,0); return {p:b.L,a:[]}; },
  dump:function(){ var b=TB(), y=rig(b,0,0,0,18,4); b.add('TDUMP13',0,y,0,0,6,0,0,{lift:0}); b.add('ROTBEACON',2,y+18,16,0,3,0); return {p:b.L,a:[]}; },
  mixer:function(){ var b=TB(), y=rig(b,0,0,0,18,15); b.add('TMIX13',0,y,0,0,0,0); b.add('ROTBEACON',2,y+18,16,0,3,0); return {p:b.L,a:[]}; },
  crane:function(){ var b=TB(), y=rig(b,0,0,0,18,0); b.add('TFLAT10',0,y,0,0,1,0); b.add('TCRANE',0,y,10,0,4,0,0,{lift:0}); b.add('STROBE',1,y+18,15,0,3,0); return {p:b.L,a:[]}; },
  excav:function(){ var b=TB(); b.add('TTRACK',0,0,0,0,3,0); b.add('TEXHOUSE',0,5,1,0,7,0,0,{lift:0}); b.add('ROTBEACON',4,20,5,0,3,0); return {p:b.L,a:[]}; },
  ambulance:function(){ var b=TB(); b.add('CAR',0,0,0,0,3,0); b.add('VAN',0,3,0,0,0,0); b.add('PLBQ4',0,15,4,0,3,0,0,{col:'RR'}); b.add('SPKRD',3,15,6,0,0,0); return {p:b.L,a:[]}; },
  police:function(){ var b=TB(); car(b,0,0,0,0); b.add('PLBD4',0,13,3,0,3,0,0,{col:'RB'}); return {p:b.L,a:[]}; },
  tmaTruck:function(){ var b=TB(); truck(b,0,0,1,'tma',7); return {p:b.L,a:[]}; },
  warnTruck:function(){ var b=TB(); truck(b,0,0,0,'warn',7); return {p:b.L,a:[]}; },
  workTruck:function(){ var b=TB(); truck(b,0,0,0,'work',6); return {p:b.L,a:[]}; },
  sportscar:function(){ var b=TB(); car(b,0,0,0,4); return {p:b.L,a:[]}; },
  plane:function(){ var b=TB(); b.add('WHEELS',0,0,6,0,3,0); b.add('WHEELS',1,0,6,0,3,0); b.add('WHEELS',0,0,-3,0,3,0);
    b.add('B2x4',0,3,-4,1,0,0); b.add('B2x4',0,3,0,1,0,0); b.add('B2x4',0,3,4,1,0,0); b.add('PROP',0,3,8,0,4,0);
    b.add('SEAT',0,6,1,0,3,0); b.add('WING',-3,6,4,0,4,0); b.add('P2x6',-2,6,-4,0,4,0); b.add('B1x2',0,7,-4,1,4,0); b.add('B1x2',0,10,-4,1,4,0); return {p:b.L,a:[]}; },
  heli:function(){ return {p:KITS.heli(),a:[]}; },
  steel:function(){ return facLine(['OREHOP','BLASTF','BOF','CASTER','ROLLMILL','PACKER','SHIPDOCK'],[['CHIMNEY',6,6],['CHIMNEY',6,12],['ROBOT',-5,30]]); },
  plastic:function(){ return facLine(['OILTANK','CRACKER','REACTOR','PELLETIZER','MOLDER','PACKER','SHIPDOCK'],[['CHIMNEY',6,6],['ROBOT',-5,24],['ROBOT',-5,30]]); },
  quarry:function(){ return facLine(['DIGGER','CRUSHER','VSCREEN','SANDWASH','SHIPDOCK'],[['ROBOT',-5,12]]); },
  rail_loop:function(){ var b=TB(); b.add('RAILC',0,0,0,3,2,0); b.add('RAILC',22,0,0,2,2,0); b.add('RAILC',0,0,22,0,2,0); b.add('RAILC',22,0,22,1,2,0);
    b.add('RAIL4',0,0,6,0,2,0); b.add('RAIL4',0,0,14,0,2,0); b.add('RAIL4',26,0,6,0,2,0); b.add('RAIL4',26,0,14,0,2,0);
    b.add('RAIL4',6,0,26,1,2,0); b.add('RAIL4',14,0,26,1,2,0); b.add('RAIL4',6,0,0,1,2,0); b.add('RAIL4',14,0,0,1,2,0); b.add('STATION',2,0,8,0,0,0); b.add('STATION',24,0,8,0,0,0); return {p:b.L,a:[]}; },
  boat:function(){ return {p:KITS.boat(),a:[]}; }
};
Object.keys(GAL).forEach(function(k){ TPL['g_'+k]=GAL[k]; });
var GALLERY=[
  ['車輛',[['g_cargo','貨車','平頭駕駛室＋貨櫃廂'],['g_dump','砂石車','三軸、多節油壓缸傾卸'],['g_mixer','混凝土車','攪拌筒會轉'],['g_crane','吊卡車','隨車吊＋平板車斗'],['g_excav','挖土機','履帶＋大臂小臂挖斗'],['g_ambulance','救護車','紅藍警示燈'],['g_police','警車','紅藍警示燈'],['g_sportscar','跑車','經典紅色小車'],['g_rail_loop','環狀鐵道＋車站','站在軌道旁按 \uD83D\uDE86 或 Shift+T 召喚火車'],['g_steel','煉鋼廠產線','鐵礦到鋼筋，全自動'],['g_plastic','塑膠廠產線','原油到塑膠玩具'],['g_quarry','砂石場產線','原石到洗選砂'],['g_plane','螺旋槳飛機','先滑行加速再拉起'],['g_heli','直升機','可起飛'],['g_boat','小船','放在水上開']]],
  ['工程交維',[['g_tmaTruck','交維緩撞車','大型 LED 看板＋全寬防撞墊＋電動旗手'],['g_warnTruck','LED 預警車','大型 LED 看板（箭頭＋字幕輪流）'],['g_workTruck','工作車','閃爍燈＋交通錐'],['roadwork','交維車隊','三車＋交通錐、旗手']]],
  ['建築與場景',[['house','房子','附花園與動物'],['castle','城堡','高塔與城牆'],['car','街道','道路、路燈、汽車'],['park','公園','池塘、樹木、動物'],['vehicles','載具港口','汽車、直升機、船'],['room','室內房間','家具一應俱全']]]
];
var MORE_GAL={
  smallBox:function(){ var b=TB(); b.add('TFR4',0,0,0,0,3,0); b.add('TCAB4',0,5,6,0,0,0); b.add('TBOX4',0,5,0,0,0,0); return {p:b.L,a:[]}; },
  smallFlat:function(){ var b=TB(); b.add('TFR4',0,0,0,0,3,0); b.add('TCAB4',0,5,6,0,15,0); b.add('TFLAT4',0,5,0,0,1,0); b.add('LBMINI',1,22,8,0,3,0); b.add('LBMINI',2,22,8,0,3,0); return {p:b.L,a:[]}; },
  stake:function(){ var b=TB(); b.add('TFR14',0,0,0,0,3,0); b.add('TCABHI',0,7,9,0,4,0); b.add('TSTAKE9',0,7,0,0,9,2); return {p:b.L,a:[]}; },
  longnose:function(){ var b=TB(); b.add('TFR18',0,0,0,0,3,0); b.add('TCABNOSE',0,7,10,0,15,0); b.add('TSTAKE10',0,7,0,0,9,2); return {p:b.L,a:[]}; },
  water:function(){ var b=TB(), y=rig(b,0,0,0,14,0); b.add('TTANK9',0,y,0,0,0,0); b.add('LBSLIM',0,y+18,11,0,3,0); b.add('LBSEQ',0,y+5,-1,2,3,0); return {p:b.L,a:[]}; },
  service:function(){ var b=TB(); b.add('TFR14',0,0,0,0,3,0); b.add('TCABCREW',0,7,7,0,7,0); b.add('TSERV7',0,7,0,0,0,0); b.add('LB2T',0,25,11,0,3,0); return {p:b.L,a:[]}; },
  rescue:function(){ var b=TB(); b.add('TFR14',0,0,0,0,3,0); b.add('TCABCREW',0,7,7,0,4,0); b.add('TSERV7',0,7,0,0,4,0); b.add('PLBD6',0,25,11,0,3,0,0,{col:'RB'}); b.add('SPKSQ',2,25,13,0,3,0); b.add('ROTRED',0,17,1,0,3,0); b.add('ROTBLUE',5,17,1,0,3,0); return {p:b.L,a:[]}; },
  aerial:function(){ var b=TB(), y=rig(b,0,0,0,14,0); b.add('TAERIAL',0,y,0,0,0,0,0,{lift:0}); b.add('LBSLIM',0,y+18,11,0,3,0); b.add('LBOX',0,y+2,0,2,3,0); b.add('LBOX',4,y+2,0,2,3,0); return {p:b.L,a:[]}; },
  pickup:function(){ var b=TB(); b.add('CAR',0,0,0,0,3,0); b.add('PICKUP',0,3,0,0,15,0); return {p:b.L,a:[]}; },
  suv:function(){ var b=TB(); b.add('CAR',0,0,0,0,3,0); b.add('SUV',0,3,0,0,2,0); return {p:b.L,a:[]}; },
  patrol:function(){ var b=TB(); b.add('CAR',0,0,0,0,3,0); b.add('SUV',0,3,0,0,0,0); b.add('PLBQ4',0,13,1,0,3,0,0,{col:'RB'}); return {p:b.L,a:[]}; },
  paver:function(){ var b=TB(); b.add('TPAVER',0,0,0,0,7,0); return {p:b.L,a:[]}; },
  dozer:function(){ var b=TB(); b.add('TTRACK',0,0,0,0,3,0); b.add('TDOZER',0,5,1,0,7,0,0,{lift:0}); b.add('ROTBEACON',3,20,1,0,3,0); return {p:b.L,a:[]}; },
  roller:function(){ var b=TB(); b.add('TROLLER',0,0,0,0,7,0); return {p:b.L,a:[]}; },
  grab:function(){ var b=TB(), y=rig(b,0,0,0,14,7); b.add('TDUMP6',0,y,0,0,2,0,0,{lift:0}); b.add('TGRAB',0,y,6,0,7,0); b.add('ROTBEACON',2,y+18,11,0,3,0); return {p:b.L,a:[]}; },
  lightshow:function(){ var b=TB(), cols=['RB','RR','AA','BB','AR','AB']; cols.forEach(function(c,i){ b.add('PLBD6',0,0,i*2,0,3,0,0,{col:c}); b.add('PLBQ6',8,0,i*2,0,3,0,0,{col:c}); b.add('PLBQ4',16,0,i*2,0,3,0,0,{col:c}); });
    b.add('SPKTR',22,0,0,0,3,0); b.add('SPKSQ',22,0,2,0,3,0); b.add('SPKRD',22,0,4,0,0,0); b.add('SIRENBOX',22,0,6,0,3,0); return {p:b.L,a:[]}; },
  tow:function(){ var b=TB(), y=rig(b,0,0,0,14,4); b.add('TTOW',0,y,0,0,4,0); b.add('LBSLIM',0,y+18,11,0,3,0); return {p:b.L,a:[]}; },
  pump:function(){ var b=TB(), y=rig(b,0,0,0,14,0); b.add('TPUMP',0,y,0,0,7,0,0,{lift:0}); return {p:b.L,a:[]}; },
  pile:function(){ var b=TB(); b.add('TTRACK',0,0,0,0,3,0); b.add('TPILE',0,5,1,0,7,0); return {p:b.L,a:[]}; },
  semi:function(){ var b=TB(); b.add('TFR10',0,0,18,0,3,0); b.add('TCABHI',0,7,23,0,15,0); b.add('TFIFTH',0,7,19,0,3,0); b.add('TTRAILER',0,0,0,0,2,0); b.add('TTRACK',0,3,3,0,3,0); b.add('TEXHOUSE',0,8,4,0,7,0,0,{lift:0}); return {p:b.L,a:[]}; },
  bridge:function(){ var b=TB(); for(var i=0;i<4;i++){ b.add('PIER',2,0,i*8+2,0,1,0); b.add('BRIDGE8',0,30,i*8,0,2,0); } for(var k=1;k<=4;k++) b.add('RAMP8',0,32-8*k,-8*k,0,2,0); return {p:b.L,a:[]}; },
  tunnel:function(){ var b=TB(); b.add('TPORTAL',0,0,0,0,1,0,'積木隧道'); for(var i=0;i<3;i++) b.add('TUNNEL8',1,0,2+i*8,0,1,0); return {p:b.L,a:[]}; },
  cross:function(){ var b=TB(); b.add('ROADX',8,0,8,0,2,0); [[8,0],[8,16],[0,8],[16,8],[8,-8],[8,24],[-8,8],[24,8]].forEach(function(a){ b.add('ROAD',a[0],0,a[1],a[0]===8?0:1,2,0); }); b.add('TLIGHT',7,0,7,2,15,0); b.add('TLIGHT',16,0,16,0,15,0); b.add('TLIGHT',7,0,16,3,15,0); b.add('TLIGHT',16,0,7,1,15,0); return {p:b.L,a:[]}; },
  bus:function(){ var b=TB(); b.add('TFR18',0,0,0,0,3,0); b.add('BUS',0,7,0,0,12,0,'307 捷運站'); return {p:b.L,a:[]}; },
  firetruck:function(){ var b=TB(), y=rig(b,0,0,0,14,4); b.add('TTANK9',0,y,0,0,4,0); b.add('PLBD4',1,y+18,11,0,3,0,0,{col:'RR'}); b.add('LBSEQ',0,y+5,-1,2,3,0); return {p:b.L,a:[]}; },
  taxi:function(){ var b=TB(); car(b,0,0,0,7); b.add('PLBQ4',0,13,3,0,3,0,0,{col:'AA'}); return {p:b.L,a:[]}; }
};
Object.keys(MORE_GAL).forEach(function(k){ TPL['g_'+k]=MORE_GAL[k]; });
GALLERY.splice(2,0,['道路工程',[['g_paver','瀝青鋪路機','開啟鋪路，經過就鋪上柏油'],['g_dozer','推土機','放下鏟刀往前推，削平地形'],['g_roller','壓路機','把新鋪柏油壓成路面'],['g_grab','夾子車','折臂吊＋夾斗，可夾積木、土石、殘骸'],['g_tow','拖吊車','把事故車抬起拖走'],['g_pump','混凝土泵浦車','三節輸送臂，真的能澆灌混凝土'],['g_pile','打樁／鑽掘機','打入基樁或鑽出深孔'],['g_semi','聯結車（載挖土機）','可連結／分離的低床拖車'],['g_bridge','高架橋','橋墩＋橋面板＋引道'],['g_tunnel','隧道','洞口＋三段隧道'],['g_cross','紅綠燈路口','十字路口＋四支紅綠燈，AI 車會停等']]]);
GALLERY.splice(3,0,['職業車輛',[['g_firetruck','消防水箱車','上車後按 \uD83D\uDCA7 水砲噴水滅火'],['g_taxi','計程車','接客載客的黃色小黃'],['g_ambulance','救護車','送傷患到醫院'],['g_police','警車','開警笛攔停超速車']]]);
GALLERY.splice(4,0,['更多車款',[['g_smallBox','小貨車（箱型）','3.5 噸級小貨車'],['g_smallFlat','小貨車（平板）','附吸盤爆閃燈'],['g_stake','柵欄貨車','高頂駕駛室'],['g_longnose','長頭貨車','三軸＋柵欄車斗'],['g_water','灑水車','水箱＋灑水桿＋序列導引燈'],['g_service','工程工具車','雙排座＋工具箱＋雙層爆閃燈'],['g_rescue','救援工程車','紅藍警示排燈'],['g_aerial','高空作業車','兩節斗臂，工作斗保持水平'],['g_pickup','皮卡','後方開放車斗'],['g_suv','休旅車','車頂架＋備胎'],['g_patrol','巡邏休旅','紅白救護排燈'],['g_bus','公車','前方顯示路線'],['g_lightshow','警示燈具展示','六種配色排燈＋警報喇叭＋主機']]]);
var galThumbs={};
function galThumb(key,cb){
  if(galThumbs[key]){ cb(galThumbs[key]); return; }
  var t=TPL[key](), g=new T.Group();
  t.p.forEach(function(a){ var q={t:a[0],c:a[5]||0,m:a[6]||0,txt:a[7]||undefined,ex:a[8]||undefined}; if(!DEF[q.t]||DEF[q.t].animal||DEF[q.t].voxel) return; var o=buildObj(q.t,matsFor(q),q); placeObj(o,q.t,a[1],a[2],a[3],a[4]||0); g.add(o); });
  if(!galR){ try{ galR=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}); galR.setPixelRatio(1); galR.setSize(180,130); }catch(e){ cb(''); return; } galS=new T.Scene(); galS.add(new T.HemisphereLight(0xffffff,0x667788,0.9)); var dl=new T.DirectionalLight(0xffffff,0.8); dl.position.set(5,9,7); galS.add(dl); galC=new T.PerspectiveCamera(30,180/130,0.1,800); }
  galS.add(g); g.updateMatrixWorld(true); var bb=new T.Box3().setFromObject(g), c=bb.getCenter(new V3()), sz=bb.getSize(new V3()).length();
  galC.position.copy(c).add(new V3(0.85,0.6,-0.95).normalize().multiplyScalar(sz*1.55)); galC.lookAt(c); galR.render(galS,galC);
  var url=galR.domElement.toDataURL(); galS.remove(g); galThumbs[key]=url; clearTimeout(galKill); galKill=setTimeout(function(){ if(galR){ try{ galR.dispose(); if(galR.forceContextLoss) galR.forceContextLoss(); }catch(e){ bkgErr(e,'galKill'); } galR=null; } },20000); cb(url);
}
var galR=null, galS=null, galC=null, galKill=null;
function openGallery(){
  if(S.mode==='survival'){ toast('作品集要在沙盒無限建造模式使用；生存模式可以在工作台合成車輛'); return; }
  closeMenu(); var box=$('.bkg-galbody'); box.innerHTML=''; var jobs=[];
  GALLERY.forEach(function(sec){ var h=document.createElement('h4'); h.textContent=sec[0]; box.appendChild(h); var g=document.createElement('div'); g.className='bkg-galgrid'; box.appendChild(g);
    sec[1].forEach(function(it){ var cd=document.createElement('button'); cd.className='bkg-galcard'; var im=document.createElement('div'); im.className='im'; var b=document.createElement('b'); b.textContent=it[1]; var sp=document.createElement('span'); sp.textContent=it[2]; cd.appendChild(im); cd.appendChild(b); cd.appendChild(sp);
      cd.addEventListener('click',function(){ $('.bkg-gallery').classList.remove('open'); loadTemplate(it[0]); }); g.appendChild(cd); jobs.push([it[0],im]); }); });
  $('.bkg-gallery').classList.add('open');
  (function next(){ var j=jobs.shift(); if(!j) return; galThumb(j[0],function(u){ if(u) j[1].style.backgroundImage='url('+u+')'; setTimeout(next,15); }); })();
}
function loadTemplate(name){
  if(S.mode==='survival'){ toast('範本只能在沙盒無限建造模式使用'); return; }
  var t=TPL[name](), list=t.p.map(function(a){ return {t:a[0],x:a[1],y:a[2],z:a[3],r:a[4]||0,c:a[5]||0,m:a[6]||0,txt:a[7]||undefined,ex:a[8]||undefined}; });
  if(S.walking) setWalking(false);
  setTool('clone'); var st=stampOf(list); st.animals=(t.a||[]).map(function(an){ return [an[0],an[1]-st.ox,an[2]-st.oy*PH,an[3]-st.oz]; }); stamp=st;
  renderOpts(); refreshUndo(); cam.radius=Math.max(cam.radius,name.indexOf('g_')===0?40:70); toast('點選地面放進目前的世界（不會清除原本的東西；可連續放置，R 轉向、Esc 結束）');
}
/* v30：工程與環保車款（作品集／生存合成） */
(function(){ var E={
  loader:function(){ var b=TB(); b.add('TLOADER',0,0,0,0,7,0); b.add('ROTBEACON',2,16,5,0,3,0); return {p:b.L,a:[]}; },
  grader:function(){ var b=TB(); b.add('TGRADER',0,0,0,0,7,0); b.add('ROTBEACON',2,16,5,0,3,0); return {p:b.L,a:[]}; },
  reach:function(){ var b=TB(); b.add('TREACH',0,0,0,0,7,0); b.add('ROTBEACON',0,16,1,0,3,0); return {p:b.L,a:[]}; },
  sweeper:function(){ var b=TB(), y=rig(b,0,0,0,14,15); b.add('TSWEEP',0,y,0,0,15,0); b.add('LBSLIM',0,y+18,11,0,3,0); b.add('LBSEQ',0,y+5,-1,2,3,0); return {p:b.L,a:[]}; },
  garbage:function(){ var b=TB(), y=rig(b,0,0,0,14,2); b.add('TGARB',0,y,0,0,2,0); b.add('LBSLIM',0,y+18,11,0,3,0); return {p:b.L,a:[]}; },
  recycle:function(){ var b=TB(), y=rig(b,0,0,0,14,6); b.add('TRECYC',0,y,0,0,6,0); b.add('LBSLIM',0,y+18,11,0,3,0); return {p:b.L,a:[]}; },
  suction:function(){ var b=TB(), y=rig(b,0,0,0,14,1); b.add('TSUCK',0,y,0,0,1,0); b.add('LBSLIM',0,y+18,11,0,3,0); return {p:b.L,a:[]}; },
  marker:function(){ var b=TB(), y=rig(b,0,0,0,14,3); b.add('TMARK',0,y,0,0,3,0); b.add('LBSLIM',0,y+18,11,0,3,0); b.add('LBSEQ',0,y+5,-1,2,3,0); return {p:b.L,a:[]}; },
  gensetT:function(){ var b=TB(), y=rig(b,0,0,0,14,3); b.add('TGEN',0,y,0,0,3,0); b.add('LBSLIM',0,y+18,11,0,3,0); return {p:b.L,a:[]}; },
  repairT:function(){ var b=TB(); b.add('TFR14',0,0,0,0,3,0); b.add('TCABCREW',0,7,7,0,15,0); b.add('TREPAIR',0,7,0,0,15,0); b.add('LB2T',0,25,11,0,3,0); return {p:b.L,a:[]}; },
  lowboy:function(){ var b=TB(); b.add('TFR10',0,0,18,0,3,0); b.add('TCABHI',0,7,23,0,15,0); b.add('TFIFTH',0,7,19,0,3,0); b.add('TTRAILER',0,0,0,0,2,0); b.add('TLOADER',0,3,-5,0,7,0); return {p:b.L,a:[]}; },
  port:function(){ var b=TB(); b.add('TREACH',0,0,0,0,7,0); b.add('ROTBEACON',0,16,1,0,3,0); [[12,0,0,2],[20,0,0,6],[28,0,0,1],[12,15,0,4]].forEach(function(a){ b.add('CONT20',a[0],a[1],a[2],0,a[3],0); }); return {p:b.L,a:[]}; },
  ecofleet:function(){ var b=TB(); b.add('DEPOT',0,0,0,0,15,0); [['TSWEEP',15],['TGARB',2],['TRECYC',6]].forEach(function(a,i){ var x=16+i*8, y=rig(b,x,0,0,14,a[1]); b.add(a[0],x,y,0,0,a[1],0); b.add('LBSLIM',x,y+18,11,0,3,0); }); return {p:b.L,a:[]}; }
};
Object.keys(E).forEach(function(k){ TPL['g_'+k]=E[k]; MORE_GAL[k]=E[k]; });
['loader','grader','reach','sweeper','garbage','recycle','suction','marker','gensetT','repairT'].forEach(function(k){ KITS[k]=function(){ return E[k]().p; }; });
GALLERY.splice(5,0,['重機與環保',[['g_loader','輪式裝載機','放下鏟斗鏟土，升起倒進砂石車'],['g_grader','平路機','刮刀把凸起削平、坑洞填平'],['g_reach','貨櫃正面吊','抓起貨櫃、升臂、搬走放下'],['g_port','貨櫃場','正面吊＋四個 20 呎貨櫃'],['g_lowboy','低床拖車','聯結車＋低床載運裝載機'],
  ['g_sweeper','道路清掃車','側刷旋轉，掃起街道紙屑垃圾袋'],['g_garbage','壓縮垃圾車','翻斗收垃圾袋、壓縮、到處理場卸載'],['g_recycle','資源回收車','收藍綠回收桶，卸載換錢／鐵和玻璃'],['g_suction','吸水車','把淹水、積水全部抽乾'],['g_marker','道路標線車','經過柏油畫中線／雙邊線，可虛線'],
  ['g_gensetT','移動發電機車','升起照明燈塔，30 格內電路有電'],['g_repairT','移動維修車','修好附近所有受損的車'],['g_ecofleet','環保車隊＋處理場','處理場＋清掃車＋垃圾車＋回收車']]]);
if(typeof VNAME==='object'){ VNAME.g_sweeper='道路清掃車'; VNAME.g_garbage='壓縮垃圾車'; VNAME.g_loader='輪式裝載機'; }
})();
/* ================= v37 新載具：瀝青刨除機、堆高機、小型巴士、拖拉機、聯合收割機、棧板貨物；
   作品集新增：移動式吊車、聯結式傾卸車、貨輪；火車新增：貨運、電車、捷運車組 ================= */
var V37ACC=function(){ return [ACC.dark,ACC.steel,ACC.glass,ACC.amber,ACC.glow,ACC.hydRod,ACC.rw]; };
/* ---- 瀝青刨除機：後兩組＋前兩組履帶、中間刨除鼓、前方折疊輸送帶；刨除時經過的柏油變成壓實路基 ---- */
D('TMILL','瀝青刨除機 6×12（可駕駛・可刨除路面・前方輸送帶裝車）','vehicle',6,12,16,function(){ var p=[], sp=[];
  /* 四個履帶單元，每個都有可升降的圓柱支腿 */
  [-1,1].forEach(function(s){ trackUnit(p,sp,s*2.25,-3.6,3.4,0.48,1.0); trackUnit(p,sp,s*2.25,3.7,3.0,0.45,0.95);
    [[-3.6,1.0],[3.7,0.95]].forEach(function(a){ p.push([cyl(0.42,0.42,0.9,14,s*2.25,1.35,a[0]),0]); p.push([cyl(0.3,0.3,0.7,12,s*2.25,1.95,a[0]),7]); p.push([bx(0.9,0.18,0.9,s*2.25,0.98,a[0]),1]); }); });
  /* 主機身：前低後高、斜角護板 */
  p.push(extr([[5.1,1.85],[5.1,2.75],[4.6,3.05],[-4.0,3.25],[-5.75,3.25],[-5.95,2.9],[-5.95,1.85]],4.2,0));
  p.push([bx(4.24,0.1,9.8,0,2.0,-0.4),1]);
  [-1,1].forEach(function(s){ p.push([bx(0.05,0.5,6.0,s*2.13,2.45,-0.6),2]); p.push([bx(0.06,0.12,9.0,s*2.14,2.9,-0.4),6]); });
  /* 刨削鼓室（側邊護板可上下浮動）、刮板 */
  p.push([bx(4.9,1.2,2.2,0,1.2,0.4),1]); [-1,1].forEach(function(s){ p.push([bx(0.12,0.9,2.8,s*2.55,0.75,0.4),2]); p.push([bx(0.14,0.12,2.9,s*2.55,0.32,0.4),1]); });
  p.push([bx(4.8,0.5,0.12,0,0.55,-0.75),2]);
  var drum=[[cylX(0.55,4.6,16,0,0.62,0.4),2]]; for(var a=0;a<24;a++){ var ang=a*Math.PI/12; drum.push([bx(0.14,0.14,0.14,-2.1+(a%12)*0.38,0.62+Math.cos(ang)*0.6,0.4+Math.sin(ang)*0.6),3]); }
  sp.push({parts:drum,c:[0,0.62,0.4],axis:'x',kind:'mill'});
  /* 一次輸送帶（車底往前）＋二次輸送帶（長吊臂、往前上方伸出，可直接裝進前方的傾卸車） */
  p.push([beam([0,0.9,1.6],[0,2.2,5.3],1.0,0.3),1]);
  p.push([beam([0,2.25,5.0],[0,6.0,9.8],1.15,0.22),1]);
  [-1,1].forEach(function(s){ p.push([beam([s*0.62,2.45,5.0],[s*0.62,6.2,9.8],0.08,0.5),0]); });
  for(var k=0;k<11;k++){ var t=k/10; p.push([bx(1.05,0.06,0.14,0,2.42+t*3.75,5.05+t*4.75),3]); }
  p.push([bx(1.4,0.7,0.9,0,6.0,10.05),0]); p.push([bx(1.2,0.12,0.7,0,5.6,10.2),1]);
  p.push([beam([0,1.95,4.6],[0,4.4,7.3],0.16,0.16),7]); p.push([beam([0,2.9,4.8],[0,4.45,7.35],0.22,0.22),1]);
  p.push([bx(2.0,0.6,0.5,0,2.3,4.95),1]); p.push([cylX(0.22,1.5,10,0,2.35,5.25),2]);
  /* 引擎室（後方百葉、排氣管）與水箱 */
  for(var i=0;i<6;i++) p.push([bx(3.6,0.07,0.07,0,2.25+i*0.15,-5.98),1]);
  [-1,1].forEach(function(s){ for(var j=0;j<5;j++) p.push([bx(0.05,0.08,1.4,s*2.12,2.3+j*0.18,-5.0),1]); p.push([bx(0.5,0.25,0.06,s*1.7,2.6,-6.0),4]); });
  p.push([cyl(0.13,0.13,1.5,8,1.5,4.0,-5.4),1]); p.push([cyl(0.17,0.13,0.2,8,1.5,4.85,-5.4),1]);
  /* 操作平台：踏板、欄杆、左右兩座操作台、座椅、梯子 */
  p.push([bx(4.1,0.12,4.4,0,3.33,-1.9),1]); for(var q=0;q<8;q++) p.push([bx(3.9,0.03,0.08,0,3.4,-3.8+q*0.55),2]);
  [-1,1].forEach(function(s){ p.push([bx(0.05,0.05,4.3,s*2.02,4.35,-1.9),2]); for(var r=0;r<4;r++) p.push([cyl(0.035,0.035,1.0,6,s*2.02,3.85,-3.9+r*1.33),2]);
    p.push([bx(0.9,0.95,0.6,s*1.3,3.85,-0.25),1]); p.push([bx(0.95,0.08,0.7,s*1.3,4.36,-0.32),3]); p.push([bx(0.6,0.12,0.08,s*1.3,4.4,-0.02),5]);
    for(var st=0;st<4;st++) p.push([bx(0.7,0.06,0.35,s*2.3,1.1+st*0.55,-4.6),1]); p.push([cyl(0.035,0.035,2.3,6,s*2.55,2.4,-4.4),2]); });
  p.push([bx(0.9,0.25,0.85,-0.6,3.6,-2.1),1]); p.push([bx(0.9,0.85,0.2,-0.6,4.05,-2.55),1]);
  /* 護頂棚（四柱）、旋轉燈、工作燈 */
  [[-1.9,-3.9],[1.9,-3.9],[-1.9,0.1],[1.9,0.1]].forEach(function(c){ p.push([bx(0.13,2.8,0.13,c[0],4.75,c[1]),1]); });
  p.push(extr([[-4.2,6.15],[-4.2,6.3],[-3.9,6.42],[0.15,6.42],[0.45,6.3],[0.45,6.15]],4.4,0));
  p.push([cyl(0.22,0.26,0.34,12,1.6,6.6,-3.7),8]); [-1,1].forEach(function(s){ p.push([bx(0.4,0.22,0.12,s*1.2,6.05,0.5),5]); p.push([bx(0.4,0.22,0.12,s*1.2,6.05,-4.25),5]); });
  return {parts:p,spins:sp}; },{acc:[ACC.dark,ACC.steel,ACC.fab,ACC.redglow,ACC.glow,ACC.rw,ACC.hydRod,ACC.amber],dc:7,seat:1,seatPos:[-0.6,3.75,-1.9],engine:'land',root:true,core:1,vmax:3,vacc:3,sw:[5],ltype:'head',equip:1});
/* ---- 堆高機：後輪轉向、配重、護頂架、門架；貨叉上下移動，可叉起前方的棧板／箱子再放下 ---- */
D('TFORK','堆高機 4×6（可駕駛・可叉起棧板）','vehicle',4,6,13,function(){ var p=[], sp=[];
  engWheels(sp,[[-1.5,1.7,0],[1.5,1.7,0],[-1.5,-1.8,1],[1.5,-1.8,1]],0.6,0.55);
  p.push([bx(2.5,1.0,4.6,0,1.05,-0.1),0]); p.push([bx(3.2,1.5,1.3,0,1.45,-2.35),1]); p.push([bx(3.22,0.1,1.32,0,2.25,-2.35),0]);
  [[-1.25,1.15],[1.25,1.15],[-1.25,-1.6],[1.25,-1.6]].forEach(function(a){ p.push([bx(0.12,2.5,0.12,a[0],2.85,a[1]),2]); });
  p.push([bx(2.7,0.1,2.9,0,4.12,-0.22),2]); for(var i=0;i<6;i++) p.push([bx(0.05,0.06,2.8,-1.1+i*0.44,4.2,-0.22),2]);
  p.push([bx(1.0,0.3,0.9,0,1.75,-0.8),1]); p.push([bx(1.0,1.0,0.2,0,2.25,-1.25),1]);
  var sw=new T.TorusGeometry(0.26,0.04,6,14); sw.rotateX(-Math.PI/3); sw.translate(0,2.55,0.25); p.push([sw,1]);
  [-0.85,0.85].forEach(function(x){ p.push([bx(0.18,5.0,0.26,x,2.95,2.5),2]); }); p.push([bx(1.9,0.15,0.26,0,5.35,2.5),2]); p.push([bx(1.9,0.15,0.26,0,0.6,2.5),2]);
  p.push([cyl(0.08,0.08,3.6,8,0,2.6,2.35),6]); p.push([bx(0.4,0.22,0.1,0.95,3.9,1.2),5]); p.push([bx(0.4,0.22,0.1,-0.95,3.9,1.2),5]); p.push([bx(2.6,0.25,0.1,0,1.5,-3.02),7]);
  var fk=[]; fk.push([bx(1.9,1.1,0.12,0,0.65,0.0),2]); fk.push([bx(1.9,0.12,0.2,0,1.2,0.0),2]); [-0.55,0.55].forEach(function(x){ fk.push([bx(0.22,0.09,2.5,x,0.06,1.25),2]); fk.push([bx(0.22,1.0,0.12,x,0.5,0.06),2]); });
  return {parts:p,spins:sp,panel:{parts:fk,hinge:[0,0.12,2.72],kind:'fork'}}; },
  {acc:V37ACC(),dc:7,seat:1,seatPos:[0,1.95,-0.8],engine:'land',root:true,core:1,vmax:6,vacc:5,sw:[5],ltype:'head',equip:1});

/* ---- 棧板貨物：物流模式的貨物（可用堆高機叉起、放上卡車平板） ---- */
var PALLET_KIND=[['一般雜貨',0x8a6b4a,6],['建材',0x9aa0a6,12],['食品',0xd8b070,5],['電器',0x3d6fb0,8],['化學品',0xe0a020,10]];
D('PALLET','棧板貨物 4×4','fact',4,4,6,function(){ var p=[], r=rng(91);
  p.push([bx(3.8,0.18,3.8,0,0.09,0),1]); [-1.6,0,1.6].forEach(function(x){ p.push([bx(0.4,0.3,3.8,x,0.33,0),1]); }); p.push([bx(3.8,0.12,3.8,0,0.54,0),1]);
  for(var i=0;i<4;i++){ var x=(i%2?0.95:-0.95), z=(i<2?0.95:-0.95), h=0.9+r()*0.3; p.push([bx(1.8,h,1.8,x,0.6+h/2,z),0]); p.push([bx(1.82,0.08,0.3,x,0.6+h-0.15,z),2]); }
  p.push([bx(3.7,0.9,3.7,0,1.6,0),3]); p.push([bx(0.06,0.06,3.9,0,2.06,0),4]); p.push([bx(3.9,0.06,0.06,0,2.06,0),4]);
  return {parts:p}; },{acc:[SM({color:0xb98a52,roughness:0.9}),SM({color:0xf3e3b0,roughness:0.6}),SM({color:0xd8d0c0,transparent:true,opacity:0.35,roughness:0.2}),SM({color:0x2a2a2a})],dc:9});

/* ---- 小型巴士：自帶車輪的 4×10 車身，左右整排車窗、右側自動門（看起來）、車頂冷氣 ---- */
D('MINIBUS','小型巴士 4×10（可駕駛・載客）','vehicle',4,10,12,function(){ var p=[], sp=[];
  engWheels(sp,[[-1.72,3.25,1],[1.72,3.25,1],[-1.72,-3.0,0],[1.72,-3.0,0]],0.6,0.42);
  p.push(extr([[-4.95,0.55],[4.95,0.55],[4.95,1.35],[4.6,1.75],[3.8,1.95],[3.05,4.45],[-4.95,4.45]],4,0));
  p.push([beam([0,2.05,3.75],[0,4.35,2.95],3.6,0.06),3]);
  [-1,1].forEach(function(s){ p.push([bx(0.04,1.15,6.9,s*2.0,3.25,-0.85),3]); for(var z=-4.2;z<=2.6;z+=1.15) p.push([bx(0.05,1.2,0.06,s*2.01,3.25,z),2]);
    p.push([bx(0.03,0.35,9.6,s*2.01,1.55,0),4]); p.push([bx(0.7,0.3,0.08,s*1.3,1.25,4.97),5]); p.push([bx(0.4,1.0,0.08,s*1.65,2.1,-4.97),6]); });
  p.push([bx(0.05,2.9,1.0,2.02,2.2,2.2),3]); p.push([bx(0.06,2.9,0.05,2.03,2.2,2.2),2]);
  p.push([bx(3.6,0.9,0.05,0,3.3,-4.98),3]); p.push([bx(4.0,0.42,0.12,0,0.85,5.0),2]); p.push([bx(4.0,0.42,0.12,0,0.85,-5.0),2]);
  p.push([bx(3.9,0.12,9.9,0,4.5,0),2]); p.push([bx(1.8,0.4,2.2,0,4.75,-1.2),1]); p.push([bx(2.2,0.3,0.1,0,4.2,4.0),5]);
  p.push([bx(1.8,0.5,0.1,0,4.05,3.9),7]);
  return {parts:p,spins:sp}; },{acc:[ACC.dark,ACC.steel,ACC.glass,ACC.chrome,ACC.glow,ACC.redglow,SM({color:0x101010,emissive:0xff8a00,emissiveIntensity:0.9})],dc:14,seat:1,seatPos:[-0.95,1.55,3.0],engine:'land',root:true,core:1,vmax:15,vacc:7,sw:[5,6],ltype:'head',bus:1});

/* ---- 拖拉機：後大輪、前小輪轉向、後方農具（犁／播種機）油壓升降 ---- */
D('TRACTOR','拖拉機 4×8（可駕駛・犁田播種）','vehicle',4,8,12,function(){ var p=[], sp=[];
  engWheels(sp,[[-1.6,-1.3,0],[1.6,-1.3,0]],1.35,0.85); engWheels(sp,[[-1.45,2.7,1],[1.45,2.7,1]],0.72,0.5);
  p.push([bx(1.3,0.9,6.4,0,1.35,0.5),1]); p.push([bx(1.7,1.5,3.0,0,2.25,2.3),0]); p.push([bx(1.72,0.12,3.02,0,3.0,2.3),0]); for(var i=0;i<5;i++) p.push([bx(0.04,0.08,2.2,0.87,1.8+i*0.2,2.4),1]);
  p.push([bx(1.6,0.6,0.1,0,2.0,3.82),1]); p.push([cyl(0.09,0.09,1.6,8,0.55,3.8,1.2),1]);
  [-1,1].forEach(function(s){ p.push([bx(1.0,0.12,2.8,s*1.6,2.85,-1.3),0]); p.push([bx(0.12,0.9,2.8,s*2.05,2.4,-1.3),0]); p.push([bx(0.3,0.22,0.1,s*0.6,2.6,3.84),5]); p.push([bx(0.25,0.25,0.1,s*1.6,2.1,-2.75),7]); });
  engCab(p,0,2.95,-1.2,2.3,2.0,2.4);
  var im=[]; im.push([bx(3.8,0.3,0.35,0,0,-0.9),1]); im.push([beam([0,0.1,0],[0,0,-0.9],0.4,0.3),2]); im.push([bx(3.4,0.75,0.8,0,0.55,-1.5),0]);
  for(var x=-1.5;x<=1.55;x+=0.75){ im.push([beam([x,0,-0.9],[x,-1.05,-1.25],0.12,0.16),2]); im.push([bx(0.35,0.1,0.55,x,-1.1,-1.35),1]); }
  return {parts:p,spins:sp,panel:{parts:im,hinge:[0,1.3,-3.35],kind:'blade'}}; },
  {acc:V37ACC(),dc:12,seat:1,seatPos:[0,3.2,-1.4],engine:'land',root:true,core:1,vmax:7,vacc:5,sw:[5],ltype:'head',equip:1,hyd:{rx:[0,-0.45]}});

/* ---- 聯合收割機：前方割台＋旋轉撥禾輪、大前輪驅動、後輪轉向、糧箱、卸糧螺旋臂 ---- */
D('HARVEST','聯合收割機 6×12（可駕駛・收割）','vehicle',6,12,16,function(){ var p=[], sp=[];
  engWheels(sp,[[-2.35,1.4,0],[2.35,1.4,0]],1.25,0.9); engWheels(sp,[[-1.9,-4.4,1],[1.9,-4.4,1]],0.75,0.55);
  p.push([bx(3.6,2.6,7.4,0,2.7,-1.2),0]); p.push([bx(3.62,0.12,7.42,0,4.05,-1.2),1]); for(var i=0;i<8;i++) p.push([bx(0.04,0.1,3.0,1.82,1.8+i*0.25,-3.2),1]);
  p.push([bx(3.0,1.6,3.2,0,4.9,-2.4),0]); p.push([bx(3.02,0.1,3.22,0,5.72,-2.4),1]); p.push([cyl(0.12,0.12,1.2,8,1.2,5.6,-4.2),1]);
  engCab(p,0,4.05,1.0,2.6,2.0,2.4); p.push([bx(1.8,1.1,2.4,0,1.7,3.3),0]);
  p.push([bx(6.0,0.9,1.7,0,0.75,5.1),0]); p.push([bx(6.0,0.12,1.7,0,0.24,5.1),1]); [-1,1].forEach(function(s){ p.push([bx(0.12,1.4,1.9,s*3.0,0.95,5.1),0]); p.push([beam([s*2.9,1.3,4.3],[s*2.9,1.9,5.6],0.12,0.12),2]); });
  for(var x=-2.7;x<=2.75;x+=0.45) p.push([cyl(0.05,0.02,0.6,4,x,0.35,6.0),2]);
  p.push([beam([1.4,5.3,-1.0],[3.2,5.5,0.2],0.35,0.35),1]); p.push([bx(0.5,0.3,0.15,1.1,6.2,2.25),5]); p.push([bx(0.5,0.3,0.15,-1.1,6.2,2.25),5]); p.push([bx(3.4,0.3,0.14,0,2.0,-4.95),7]);
  var reel=[[cylX(0.12,5.6,8,0,0,0),2]]; for(var a=0;a<6;a++){ var ang=a*Math.PI/3; reel.push([bx(5.5,0.08,0.12,0,Math.cos(ang)*0.75,Math.sin(ang)*0.75),0]); reel.push([beam([0,0,0],[0,Math.cos(ang)*0.75,Math.sin(ang)*0.75],0.06,0.06),2]); }
  sp.push({parts:reel,c:[0,1.75,5.45],axis:'x',kind:'reel'});
  return {parts:p,spins:sp}; },{acc:V37ACC(),dc:12,seat:1,seatPos:[0,4.3,0.9],engine:'land',root:true,core:1,vmax:5,vacc:4,sw:[5],ltype:'head',equip:1});

/* ================= 作業邏輯 ================= */
var V37={t:0,ht:0};
function millWork(dt,it){ var e=engEx(it); if(it.obj.userData.spins) it.obj.userData.spins.forEach(function(s){ if(s.kind==='mill'&&e.on) s.m.rotation.x+=dt*14; });
  if(!e.on||Math.abs(veh.speed)<0.15) return; veh.g.updateMatrixWorld(true); var bv=baseVox(), ch=false;
  for(var x=-2.3;x<=2.35;x+=0.75){ var w=vehLocalToWorld(it,x,0.1,0.4), vx=Math.floor(w.x/VS), vz=Math.floor(w.z/VS), t=getVoxel(vx,bv-1,vz);
    if(t===ASPH||t===ROAD||t===ROADLINE){ if((e.load||0)>=240){ if(!e._full){ e._full=1; toast('⛏ 刨料滿了：按「卸料」把刨料倒到前方（卡車車斗或地上）'); } break; } setVoxel(vx,bv-1,vz,PACKED); e.load=(e.load||0)+1; e.done=(e.done||0)+1; ch=true; } }
  if(ch){ flushUrgent(); V37.t-=dt; if(V37.t<=0){ V37.t=0.2; var w2=vehLocalToWorld(it,(Math.random()-.5)*4,1.0,0.4); puff(w2.x,w2.y,w2.z,0x777777,0.4,1.4); snd('dig'); } } }
function millUnload(it){ var e=engEx(it), n=e.load||0; if(!n){ toast('⛏ 輸送帶上沒有刨料'); return; } veh.g.updateMatrixWorld(true);
  var tgt=null, tip=vehLocalToWorld(it,0,5.0,7.5).clone(); pieces.forEach(function(p){ var d=DEF[p.t]; if(!tgt&&d&&/^TDUMP/.test(p.t)&&Math.hypot(p.x+d.w/2-tip.x,p.z+d.d/2-tip.z)<9) tgt=p; });
  if(tgt){ var x=tgt.ex||(tgt.ex={}); x.mill=(x.mill||0)+n; toast('⛏ 已把 '+n+' 格刨料卸進傾卸車斗（車斗累計 '+x.mill+'）'); }
  else { for(var i=0;i<Math.min(n,18);i++) blockBody(8,tip.x+(Math.random()-.5)*2,tip.y,tip.z+(Math.random()-.5)*2,new V3(0,-1,0)); toast('⛏ 刨料倒在前方地上（'+n+' 格）'); }
  e.load=0; e._full=0; snd('break'); changed(); }
/* 堆高機：貨叉高度、叉起與放下 */
function forkPivot(it){ var u=it.obj&&it.obj.userData; return u&&u.pivot; }
function forkWork(dt,it){ var e=engEx(it), pv=forkPivot(it); if(!pv) return; if(pv._y0===undefined) pv._y0=pv.position.y; e._l=(e._l===undefined?(e.lift||0):e._l); var tgt=e.lift||0; e._l+=(tgt-e._l)*Math.min(1,dt*3); pv.position.y=pv._y0+e._l*4.3; }
function forkTip(it){ var pv=forkPivot(it); veh.g.updateMatrixWorld(true); _rp.set(0,0.3,1.35); pv.localToWorld(_rp); return _rp.clone(); }
function forkToggle(it){ var e=engEx(it), pv=forkPivot(it); if(!pv) return;
  if(it._load){ var d=it._load, tip=forkTip(it), def=DEF[d.t], dm=dims(def,d.r), x=Math.round(tip.x-dm[0]/2), z=Math.round(tip.z-dm[1]/2), top=Math.floor((tip.y-0.25)/PH), g=Math.ceil(groundAt(tip.x,tip.z,tip.y+1)/PH), placed=false;
    for(var y=top;y>=g-1&&!placed;y--){ var sup=y<=g; if(!sup){ for(var a=0;a<dm[0]&&!sup;a++) for(var b=0;b<dm[1]&&!sup;b++) if(occ.get(key(x+a,y-1,z+b))!==undefined) sup=true; } if(!sup) continue;
      var np=Object.assign({},d,{x:x,y:y,z:z}); delete np.id; if(addPiece(np)) placed=true; }
    if(!placed){ toast('\uD83C\uDF74 這裡放不下，換個地方或先降低貨叉'); snd('err'); return; }
    if(it._lm&&it._lm.parent) it._lm.parent.remove(it._lm); it._lm=null; it._load=null; e.carry=null; snd('place'); changed(); toast('\uD83C\uDF74 已放下 '+DEF[d.t].n); if(typeof v37OnDrop==='function') v37OnDrop(d,x,y,z); return; }
  var tip=forkTip(it), best=null, bd=2.6;
  pieces.forEach(function(p){ var d=DEF[p.t]; if(!d||d.seat||d.engine||d.cat==='vehicle'||d.voxel) return; var dm=dims(d,p.r); if(dm[0]>6||dm[1]>6||d.h>15) return;
    var cx=p.x+dm[0]/2, cz=p.z+dm[1]/2, cy=p.y*PH; var dist=Math.hypot(cx-tip.x,cz-tip.z); if(dist>bd||Math.abs(cy-tip.y)>1.2) return; bd=dist; best=p; });
  if(!best){ toast('\uD83C\uDF74 貨叉前方沒有可以叉起的棧板或箱子（貨叉要對準貨物底部）'); return; }
  var d=pdata(best); removePiece(best.id); var o=buildObj(d.t,matsFor(d),d); o.position.set(0,0.12,1.3); o.rotation.y=(d.r||0)*Math.PI/2; pv.add(o); it._lm=o; it._load=d; e.carry=d; snd('pick'); changed(); toast('\uD83C\uDF74 叉起 '+DEF[d.t].n+'：升高貨叉 (X)，開到目的地再按 \uD83C\uDF74 放下');
  if(typeof v37OnPick==='function') v37OnPick(d); }
/* 拖拉機：犁田（草地／泥土→耕地）、播種（耕地→小麥或胡蘿蔔幼苗） */
function tractorWork(dt,it){ var e=engEx(it); if(!e.md||(e.lift||0)>0.5||Math.abs(veh.speed)<0.2) return; V37.ht-=dt; if(V37.ht>0) return; V37.ht=0.12;
  veh.g.updateMatrixWorld(true); var bv=baseVox(), ch=false, planted=0;
  for(var x=-1.6;x<=1.65;x+=0.8){ var w=vehLocalToWorld(it,x,0.1,-5.0), vx=Math.floor(w.x/VS), vz=Math.floor(w.z/VS), t=getVoxel(vx,bv-1,vz), up=getVoxel(vx,bv,vz);
    if(e.md==='plow'){ if((t===1||t===2||t===61)&&!up){ setVoxel(vx,bv-1,vz,37); ch=true; } }
    else if(e.md==='seed'&&t===37&&!up){ var px=vx*VS, py=bv*VPL, pz=vz*VS; if(cropAt(px,py,pz)) continue; var sd=e.seed==='C'?'carrot':'seeds';
      if(S.mode==='survival'){ if(countItem(sd)<1){ if(!e._ns){ e._ns=1; toast('\uD83C\uDF31 種子用完了（需要「'+ITEMS[sd].n+'」）'); } continue; } takeItem(sd,1); }
      if(addPiece({t:'CROP_'+(e.seed||'W')+'0',x:px,y:py,z:pz,r:0,c:12,m:0},true)){ planted++; ch=true; } } }
  if(ch){ flushUrgent(); changed(); if(planted&&S.mode==='survival') renderHotbar(); var w3=vehLocalToWorld(it,0,0.3,-5.2); puff(w3.x,w3.y,w3.z,0x8a6440,0.45,1.0); } }
/* 收割機：割台前方成熟作物（第 4 階段）收進糧箱 */
var CROPV={W:4,C:3};
function harvestWork(dt,it){ var e=engEx(it); if(it.obj.userData.spins) it.obj.userData.spins.forEach(function(s){ if(s.kind==='reel'&&e.on) s.m.rotation.x+=dt*3; });
  if(!e.on||Math.abs(veh.speed)<0.15) return; V37.ht-=dt; if(V37.ht>0) return; V37.ht=0.15; veh.g.updateMatrixWorld(true);
  var pts=[]; for(var x=-2.7;x<=2.75;x+=0.9) pts.push(vehLocalToWorld(it,x,0.5,6.0).clone()); var got=0, cap=300;
  pieces.forEach(function(p){ var d=DEF[p.t]; if(!d||!d.crop||d.stage!==3) return; var cx=p.x+1, cz=p.z+1; if(Math.abs(cx-veh.pos.x)>12||Math.abs(cz-veh.pos.z)>12) return;
    for(var i=0;i<pts.length;i++){ if(Math.abs(pts[i].x-cx)<1.3&&Math.abs(pts[i].z-cz)<1.3){ if((e.gw||0)+(e.gc||0)>=cap){ if(!e._full){ e._full=1; toast('\uD83C\uDF3E 糧箱滿了：按「卸糧」出貨或存起來'); } return; }
      removePiece(p.id,true); if(d.crop==='W') e.gw=(e.gw||0)+3; else e.gc=(e.gc||0)+2; got++; return; } } });
  if(got){ changed(); var w=vehLocalToWorld(it,0,1.4,5.5); puff(w.x,w.y,w.z,0xe8d27a,0.5,1.4); snd('pick'); } }
function harvestUnload(it){ var e=engEx(it), gw=e.gw||0, gc=e.gc||0; if(!gw&&!gc){ toast('\uD83C\uDF3E 糧箱是空的'); return; }
  if(typeof v37SellCrops==='function'&&v37SellCrops(gw,gc)){ }
  else if(S.mode==='survival'){ var p=veh.pos; if(gw) dropItem('wheat',gw,p.x+3,p.y+1,p.z); if(gc) dropItem('carrot',gc,p.x+3,p.y+1,p.z); toast('\uD83C\uDF3E 卸下小麥 '+gw+'、胡蘿蔔 '+gc); }
  else engPay(gw*CROPV.W+gc*CROPV.C,'農產品出貨（小麥 '+gw+'、胡蘿蔔 '+gc+'）');
  e.gw=0; e.gc=0; e._full=0; snd('break'); }
/* ---- 接到作業系統：按鈕（HUD）、快捷鍵、每格更新 ---- */
var _m2HudV=mach2Hud; mach2Hud=function(B,H){ _m2HudV(B,H); var it, e;
  if((it=vehItem('TMILL'))){ e=engEx(it); B(e.on?'⛏ 刨除中（'+(e.load||0)+'）':'⛏ 開始刨除','放下刨除鼓，慢慢開過柏油路 (Z)',function(){ e.on=!e.on; toast(e.on?'⛏ 刨除鼓啟動：開過的柏油會被刨掉，變成壓實路基':'刨除鼓停止'); workHud(); },null,'w2'); B('⬆ 卸料','把刨料送到前方卡車車斗 (X)',function(){ millUnload(it); workHud(); }); }
  if((it=vehItem('TFORK'))){ e=engEx(it); B(it._load?'\uD83C\uDF74 放下貨物':'\uD83C\uDF74 叉起貨物','對準棧板 (Z)',function(){ forkToggle(it); workHud(); },null,'w2'); B('⬆ 貨叉升','(X)',function(){ e.lift=Math.min(1,(e.lift||0)+0.2); }); B('⬇ 貨叉降','(C)',function(){ e.lift=Math.max(0,(e.lift||0)-0.2); }); }
  if((it=vehItem('TRACTOR'))){ e=engEx(it); B(e.md==='plow'?'\uD83D\uDE9C 犁田中':e.md==='seed'?'\uD83C\uDF31 播種中':'\uD83D\uDE9C 農具：停用','切換：犁田 → 播種 → 停用 (Z)',function(){ e.md=e.md==='plow'?'seed':e.md==='seed'?null:'plow'; e.lift=e.md?0:1; e._ns=0; toast(e.md==='plow'?'\uD83D\uDE9C 放下犁：開過的草地、泥土會翻成耕地':e.md==='seed'?'\uD83C\uDF31 播種機：開過耕地會種下'+(e.seed==='C'?'胡蘿蔔':'小麥'):'農具升起'); workHud(); },null,'w2');
    B(e.seed==='C'?'\uD83E\uDD55 種子：胡蘿蔔':'\uD83C\uDF3E 種子：小麥','切換種子 (X)',function(){ e.seed=e.seed==='C'?'W':'C'; workHud(); }); }
  if((it=vehItem('HARVEST'))){ e=engEx(it); B(e.on?'\uD83C\uDF3E 收割中（'+((e.gw||0)+(e.gc||0))+'）':'\uD83C\uDF3E 開始收割','割台啟動，開過成熟作物 (Z)',function(){ e.on=!e.on; toast(e.on?'\uD83C\uDF3E 割台啟動：開過成熟（金黃）作物就會收進糧箱':'割台停止'); workHud(); },null,'w2'); B('⬇ 卸糧','出貨或卸下 (X)',function(){ harvestUnload(it); workHud(); }); }
};
var _m2KeyV=mach2Key; mach2Key=function(k){ if(_m2KeyV(k)) return true; var it, e;
  if((it=vehItem('TMILL'))){ e=engEx(it); if(k==='KeyZ'){ e.on=!e.on; workHud(); return true; } if(k==='KeyX'){ millUnload(it); workHud(); return true; } }
  if((it=vehItem('TFORK'))){ e=engEx(it); if(k==='KeyZ'){ forkToggle(it); workHud(); return true; } if(k==='KeyX'){ e.lift=Math.min(1,(e.lift||0)+0.2); return true; } if(k==='KeyC'){ e.lift=Math.max(0,(e.lift||0)-0.2); return true; } }
  if((it=vehItem('TRACTOR'))){ e=engEx(it); if(k==='KeyZ'){ e.md=e.md==='plow'?'seed':e.md==='seed'?null:'plow'; e.lift=e.md?0:1; workHud(); return true; } if(k==='KeyX'){ e.seed=e.seed==='C'?'W':'C'; workHud(); return true; } }
  if((it=vehItem('HARVEST'))){ e=engEx(it); if(k==='KeyZ'){ e.on=!e.on; workHud(); return true; } if(k==='KeyX'){ harvestUnload(it); workHud(); return true; } }
  return false; };
var _m2UpdV=mach2Update; mach2Update=function(dt){ _m2UpdV(dt); if(!veh) return; var it;
  if((it=vehItem('TMILL'))) millWork(dt,it); if((it=vehItem('TFORK'))) forkWork(dt,it); if((it=vehItem('TRACTOR'))) tractorWork(dt,it); if((it=vehItem('HARVEST'))) harvestWork(dt,it); };
/* 下車時貨叉上還有貨：自動放下（不會讓貨物消失） */
var _exV=exitVehicle; exitVehicle=function(){ try{ var it=veh&&vehItem('TFORK'); if(it&&it._load){ var d=it._load; forkToggle(it); if(it._load){ var np=Object.assign({},d); delete np.id; np.y=Math.ceil(groundAt(veh.pos.x,veh.pos.z,veh.pos.y+4)/PH); np.x=Math.round(veh.pos.x)+4; np.z=Math.round(veh.pos.z); if(!addPiece(np)) toast('⚠\uFE0F 貨物放不下，已退回'); if(it._lm&&it._lm.parent) it._lm.parent.remove(it._lm); it._load=null; it._lm=null; engEx(it).carry=null; } } }catch(e){ bkgErr(e,'fork exit'); } return _exV.apply(this,arguments); };

/* ================= 火車：客運／貨運／電車／捷運 ================= */
var TRAIN_SETS=[{n:'客運列車',loco:'loco',cars:['pass','pass','cargo']},{n:'貨運列車',loco:'loco',cars:['box','flat','tank','box']},{n:'路面電車',loco:'tram',cars:['tram']},{n:'捷運',loco:'metro',cars:['metro','metro','metro']}], TRAIN_TYPE=0;
var _tmV=trainMesh; trainMesh=function(kind,col){ if(['box','flat','tank','tram','metro'].indexOf(kind)<0) return _tmV(kind,col);
  var g=new T.Group(), M=function(c,o){ return SM(Object.assign({color:c,roughness:0.5},o||{})); }, dark=M(0x22262c), glass=M(0x2a3a4a,{metalness:0.3,roughness:0.2}), wh=M(0x333333,{metalness:0.6});
  function B(w,h,d,m,x,y,z){ var mm=new T.Mesh(new T.BoxGeometry(w,h,d),m); mm.position.set(x,y,z); mm.castShadow=true; g.add(mm); return mm; }
  var low=kind==='tram'; B(2.2,0.35,6.4,dark,0,low?0.55:0.75,0); [-2.3,-1.4,1.4,2.3].forEach(function(z){ [-0.62,0.62].forEach(function(x){ var w=new T.Mesh(new T.CylinderGeometry(0.42,0.42,0.18,14),wh); w.rotation.z=Math.PI/2; w.position.set(x,0.55,z); g.add(w); }); });
  if(kind==='box'){ var c=M(0x8a3b24); B(2.5,2.4,6.6,c,0,2.15,0); B(2.6,0.15,6.7,M(0x6a2a18),0,3.4,0); [-1.27,1.27].forEach(function(x){ B(0.06,2.0,1.8,M(0x5a2214),x,2.0,0); }); }
  else if(kind==='flat'){ B(2.5,0.3,6.6,M(0x55595f),0,1.1,0); var cc=[0x2f6fe4,0xd9362f,0x3fa64a][Math.floor(Math.random()*3)]; B(2.3,2.3,5.8,M(cc),0,2.4,0); for(var i=0;i<8;i++) B(2.32,2.1,0.06,M(cc,{roughness:0.8}),0,2.4,-2.6+i*0.75); }
  else if(kind==='tank'){ var t=new T.Mesh(new T.CylinderGeometry(1.2,1.2,6.0,16),M(0xd8d8d8,{metalness:0.4})); t.rotation.x=Math.PI/2; t.position.set(0,2.3,0); t.castShadow=true; g.add(t); B(0.8,0.4,0.8,dark,0,3.6,0); B(2.4,0.2,6.4,M(0x444444),0,1.05,0); }
  else if(kind==='tram'){ var tb=M(col||0xf2c230); B(2.5,2.6,6.6,tb,0,2.0,0); B(2.54,0.9,5.8,glass,0,2.6,0); B(2.4,0.2,6.4,M(0xf2f2f2),0,3.4,0); B(0.3,0.9,0.3,dark,0,3.95,0); var pa=new T.Mesh(new T.BoxGeometry(1.6,0.06,0.06),dark); pa.position.set(0,4.45,0); g.add(pa); B(0.06,0.6,0.06,dark,0.4,4.15,0); B(0.06,0.6,0.06,dark,-0.4,4.15,0); B(2.0,0.8,0.05,glass,0,2.6,3.32); }
  else { var mb=M(0xc8ccd2,{metalness:0.5,roughness:0.35}); B(2.6,2.6,6.7,mb,0,2.15,0); B(2.64,0.8,6.0,glass,0,2.6,0); B(2.66,0.25,6.72,M(0x1f5fd0),0,1.5,0); [-1.31,1.31].forEach(function(x){ [-1.6,1.6].forEach(function(z){ B(0.05,1.8,1.0,M(0x9aa0a6),x,1.95,z); }); }); }
  scene.add(g); return g; };
var _tsV=trainSpawn; trainSpawn=function(){ var set=TRAIN_SETS[TRAIN_TYPE]; if(TRAIN_TYPE===0) return _tsV();
  if(TRK.dirty) trkBuild(); var P=hero.pos, nt=nearestTrack(P.x,P.z,16); if(!nt){ toast('\uD83D\uDE86 附近沒有鐵軌（先用「鐵道」分類鋪軌道）'); return null; }
  if(S.mode==='survival'){ if(countItem('trainkit')<1){ toast('\uD83D\uDE82 需要「火車組」'); snd('err'); return null; } takeItem('trainkit',1); renderHotbar(); }
  if(TRAINS.length>=3) trainRemove(TRAINS[0]);
  var fw=new V3(-Math.sin(cam.theta),0,-Math.cos(cam.theta)), q=nt.q, d=(q.tx*fw.x+q.tz*fw.z)>=0?1:-1, col=[0xf2c230,0x1f5fd0,0xd9362f][TRAINS.length%3];
  var tr={cars:[],v:0,auto:false,stopT:0,lastSt:null,id:Date.now(),wait:0,adir:1,set:TRAIN_TYPE}; var c0={seg:nt.seg,s:nt.s,d:d,kind:set.loco}; tr.cars.push(c0);
  set.cars.slice(set.loco==='tram'?1:0).forEach(function(k,i){ var c={seg:c0.seg,s:c0.s,d:c0.d,kind:k}; if(carAdv(c,-TSP*(i+1))) tr.cars.push(c); });
  tr.cars.forEach(function(c){ c.g=c.kind==='loco'?trainMesh('loco',0x444a52):trainMesh(c.kind,col); });
  TRAINS.push(tr); trainPlace(tr); snd('place'); toast('\uD83D\uDE86 '+set.n+'來了！'); return tr; };
(function(){ var b=document.createElement('button'); b.className='bkg-traintype'; root.appendChild(b); b.style.cssText='position:absolute;right:12px;bottom:200px;z-index:9;display:none;padding:6px 10px;border-radius:10px;border:0;background:rgba(255,255,255,.9);font-size:13px;box-shadow:0 2px 6px rgba(0,0,0,.25)';
  function lbl(){ b.textContent='\uD83D\uDE83 '+TRAIN_SETS[TRAIN_TYPE].n; } lbl(); b.addEventListener('pointerdown',function(e){ e.preventDefault(); e.stopPropagation(); TRAIN_TYPE=(TRAIN_TYPE+1)%TRAIN_SETS.length; lbl(); toast('下次召喚：'+TRAIN_SETS[TRAIN_TYPE].n); });
  setInterval(function(){ var tb=$('.bkg-trainbtn'); b.style.display=tb&&tb.style.display==='block'&&tb.textContent.indexOf('召喚')>=0?'block':'none'; },500); })();

/* ================= 作品集範本、生存合成 ================= */
(function(){ var E={
  mill:function(){ var b=TB(); b.add('TMILL',0,0,0,0,7,0); b.add('ROTBEACON',1,14,-2,0,3,0); return {p:b.L,a:[]}; },
  fork:function(){ var b=TB(); b.add('TFORK',0,0,0,0,7,0); b.add('ROTBEACON',0,13,-1,0,3,0); [[0,10],[6,10],[12,10]].forEach(function(a,i){ b.add('PALLET',a[0],0,a[1],0,i,0,0,{cargo:i}); }); return {p:b.L,a:[]}; },
  minibus:function(){ var b=TB(); b.add('MINIBUS',0,0,0,0,14,0); return {p:b.L,a:[]}; },
  tractor:function(){ var b=TB(); b.add('TRACTOR',0,0,0,0,12,0); return {p:b.L,a:[]}; },
  harvest:function(){ var b=TB(); b.add('HARVEST',0,0,0,0,7,0); b.add('ROTBEACON',0,16,-3,0,3,0); return {p:b.L,a:[]}; },
  mcrane:function(){ var b=TB(), y=rig(b,0,0,0,18,6); b.add('TFLAT10',0,y,0,0,3,0); b.add('TCRANE',0,y,6,0,7,0,0,{lift:0}); b.add('B2x4',0,y,0,0,3,0); b.add('B2x4',4,y,0,0,3,0); b.add('ROTBEACON',2,y+18,16,0,3,0); b.add('ROTBEACON',3,y+18,16,0,3,0); return {p:b.L,a:[]}; },
  artdump:function(){ var b=TB(); b.add('TFR10',0,0,18,0,3,0); b.add('TCABHI',0,7,23,0,4,0); b.add('TFIFTH',0,7,19,0,3,0); b.add('TTRAILER',0,0,0,0,2,0); b.add('TDUMP13',0,3,-2,0,6,0,0,{lift:0}); b.add('ROTBEACON',2,25,27,0,3,0); return {p:b.L,a:[]}; },
  ship:function(){ var b=TB(); for(var x=0;x<12;x+=4) for(var z=0;z<20;z+=4) b.add('P4x4',x,0,z,0,(z<4?3:0),0); [0,4,8].forEach(function(x){ b.add('HULL',x,0,20,0,0,0); });
    for(var z=0;z<20;z+=4){ b.add('B1x4',0,1,z,1,15,0); b.add('B1x4',11,1,z,1,15,0); } b.add('B1x4',1,1,0,0,15,0); b.add('B1x4',5,1,0,0,15,0); b.add('B1x4',7,1,0,0,15,0);
    for(var y=1;y<10;y+=3){ b.add('B1x4',3,y,3,1,0,0); b.add('B1x4',8,y,3,1,0,0); } b.add('P4x4',3,10,3,0,4,0); b.add('P4x4',5,10,3,0,4,0); b.add('SEAT',5,1,4,0,3,0);
    b.add('BOATENG',2,0,0,0,3,0); b.add('BOATENG',8,0,0,0,3,0); [[2,12],[6,12],[2,16],[6,16]].forEach(function(a,i){ b.add('PALLET',a[0],1,a[1],0,i,0,0,{cargo:i}); }); return {p:b.L,a:[]}; }
};
Object.keys(E).forEach(function(k){ TPL['g_'+k]=E[k]; MORE_GAL[k]=E[k]; });
['mill','fork','minibus','tractor','harvest'].forEach(function(k){ KITS[k]=function(){ return E[k]().p; }; });
GALLERY.splice(6,0,['農業・物流・客運（v37）',[['g_mill','瀝青刨除機','刨掉舊柏油，再用鋪路機重鋪'],['g_fork','堆高機＋棧板','叉起棧板、升高貨叉、搬上卡車'],['g_minibus','小型巴士','載客跑路線，到站停車上下客'],['g_tractor','拖拉機','犁田、播種小麥或胡蘿蔔'],['g_harvest','聯合收割機','開過成熟作物收進糧箱、卸糧出貨'],
  ['g_mcrane','移動式吊車','三軸重型底盤＋隨車吊＋配重'],['g_artdump','聯結式傾卸車','聯結車頭＋低床拖車＋傾卸斗'],['g_ship','貨輪','大型船身、駕駛艙、雙船用馬達、甲板貨物']]]);
if(typeof VNAME==='object'){ VNAME.g_mill='瀝青刨除機'; VNAME.g_fork='堆高機'; VNAME.g_minibus='小型巴士'; VNAME.g_tractor='拖拉機'; VNAME.g_harvest='聯合收割機'; }
IT('p_PALLET','棧板貨物',{piece:'PALLET',stack:8});
['mill','fork','minibus','tractor','harvest'].forEach(function(k){ IT('kit_'+k,{mill:'瀝青刨除機',fork:'堆高機',minibus:'小型巴士',tractor:'拖拉機',harvest:'聯合收割機'}[k],{kit:k,stack:1}); });
RECIPES.push(R_('p_PALLET',2,[['b7',4]],18,'交通'),R_('kit_fork',1,[['iron',14],['b13',2]],18,'交通'),R_('kit_minibus',1,[['iron',16],['b13',8]],18,'交通'),R_('kit_tractor',1,[['iron',14],['b13',2]],18,'交通'),R_('kit_harvest',1,[['iron',24],['b13',4]],18,'交通'),R_('kit_mill',1,[['iron',22],['b13',2]],18,'交通'));
})();
/* ================= v37 經營玩法：工程施工、物流運輸、農業經營、車輛維修、大眾運輸、城市建設 =================
   全部建在現有系統上：工程車（刨除／鋪路／壓路／標線）、堆高機與棧板、拖拉機與收割機、損壞系統、公車與火車、地形方塊。
   世界的改變（方塊、積木）照常存檔與聯機同步；各玩法的進度存在世界存檔的 m37 欄位。 */
/* ---- 新積木：公車站牌、排水溝蓋、物流倉庫月台、灑水器、發電廠、水塔、公共服務中心 ---- */
D('BUSSTOP','公車站牌 2×2（大眾運輸）','traffic',2,2,16,function(){ var p=[]; p.push([cyl(0.08,0.08,6.2,8,0,3.1,0),1]); p.push([bx(1.6,1.0,0.08,0,5.7,0),0]); p.push([bx(1.5,0.3,0.1,0,6.05,0.01),2]); p.push([bx(1.1,0.5,0.1,0,5.4,0.02),3]);
  p.push([bx(1.9,0.08,1.9,0,4.3,-0.4),4]); [-0.9,0.9].forEach(function(x){ p.push([cyl(0.05,0.05,4.3,6,x,2.15,-1.2),1]); }); p.push([bx(1.8,0.12,0.5,0,1.0,-1.0),1]); return {parts:p}; },{acc:[SM({color:0x9aa0a6,metalness:0.5}),SM({color:0xffffff}),SM({color:0xffcf33}),SM({color:0xb8e0ff,transparent:true,opacity:0.45})],dc:15});
D('DRAIN','排水溝蓋板 2×4（工程）','traffic',2,4,1,function(){ var p=[]; p.push([bx(1.9,0.3,3.9,0,0.15,0),1]); for(var z=-1.6;z<=1.65;z+=0.4) p.push([bx(1.5,0.08,0.12,0,0.32,z),2]); return {parts:p}; },{acc:[SM({color:0x8c9196}),SM({color:0x2a2a2a,metalness:0.6})],dc:2});
D('WHDOCK','物流倉庫月台 8×8（棧板放在上面就是庫存）','fact',8,8,2,function(){ var p=[]; p.push([bx(7.9,0.7,7.9,0,0.35,0),0]); [-3.7,3.7].forEach(function(a){ p.push([bx(0.2,0.05,7.8,a,0.72,0),1]); p.push([bx(7.8,0.05,0.2,0,0.72,a),1]); }); p.push([bx(1.2,0.05,7.8,0,0.72,0),2]); p.push([cyl(0.06,0.06,4,6,3.6,2.7,3.6),3]); p.push([bx(2.2,1.0,0.1,2.6,4.4,3.6),1]); return {parts:p}; },{acc:[SM({color:0xffcf33}),SM({color:0x222222}),SM({color:0x9aa0a6})],dc:2});
D('SPRINKLER','灑水器 2×2（農地灌溉，6 格內作物長快一倍）','nature',2,2,4,function(){ var p=[]; p.push([cyl(0.1,0.12,1.4,8,0,0.7,0),1]); p.push([cyl(0.35,0.2,0.2,10,0,1.5,0),2]); [0,1,2,3].forEach(function(k){ var a=k*Math.PI/2; p.push([beam([0,1.55,0],[Math.cos(a)*0.6,1.6,Math.sin(a)*0.6],0.06,0.06),2]); }); return {parts:p}; },{acc:[SM({color:0x3d6fb0,metalness:0.4}),SM({color:0x9aa0a6,metalness:0.6})],dc:15});
D('POWERPLANT','發電廠 8×8（城市供電 90 格）','fact',8,8,40,function(){ var p=[]; p.push([bx(5.0,4.0,7.6,-1.3,2.0,0),0]); p.push([bx(5.02,0.2,7.62,-1.3,4.1,0),1]); for(var i=0;i<6;i++) p.push([bx(0.05,0.8,1.0,1.21,2.2,-3+i*1.2),2]);
  var ct=new T.CylinderGeometry(1.3,1.7,14,16,1,true); ct.translate(2.5,7,-1.6); p.push([ct,3]); var ct2=new T.CylinderGeometry(1.3,1.7,14,16,1,true); ct2.translate(2.5,7,1.9); p.push([ct2,3]); p.push([cyl(0.3,0.35,10,10,-3.0,9,-3.0),1]); p.push([bx(0.6,0.6,0.6,-3.0,14.3,-3.0),4]); return {parts:p}; },
  {acc:[SM({color:0x6b6f76}),SM({color:0x3a3d42}),SM({color:0xd8d0c0,side:T.DoubleSide}),SM({color:0xff3030,emissive:0xff2020,emissiveIntensity:1})],dc:1});
D('WATERTOWER','水塔 4×4（城市供水 90 格）','fact',4,4,36,function(){ var p=[]; [[-1.4,-1.4],[1.4,-1.4],[-1.4,1.4],[1.4,1.4]].forEach(function(a){ p.push([beam([a[0],0,a[1]],[a[0]*0.6,9,a[1]*0.6],0.2,0.2),1]); }); p.push([cyl(1.9,1.9,3.2,16,0,10.6,0),0]); p.push([cyl(0.2,1.95,1.0,16,0,12.7,0),1]); p.push([cyl(0.2,0.2,9,8,0,4.5,0),1]); return {parts:p}; },{acc:[SM({color:0x9aa0a6,metalness:0.4})],dc:14});
D('CIVIC','公共服務中心 8×8（診所＋學校＋派出所，提升 70 格內幸福度）','fact',8,8,22,function(){ var p=[]; p.push([bx(7.6,6.0,7.6,0,3.0,0),0]); p.push([bx(7.8,0.3,7.8,0,6.15,0),1]); for(var i=0;i<5;i++){ p.push([bx(1.0,1.4,0.06,-3+i*1.5,4.3,3.81),2]); p.push([bx(1.0,1.4,0.06,-3+i*1.5,1.9,3.81),2]); }
  p.push([bx(2.0,2.4,0.08,0,1.2,3.84),1]); p.push([bx(1.4,0.5,0.1,-2.4,6.8,0),3]); p.push([bx(0.5,1.4,0.1,-2.4,6.8,0),3]); p.push([cyl(0.06,0.06,3.0,6,3.2,7.8,3.2),1]); p.push([bx(1.2,0.8,0.04,3.8,8.8,3.2),4]); return {parts:p}; },
  {acc:[SM({color:0x3a3d42}),SM({color:0xb8e0ff,transparent:true,opacity:0.6}),SM({color:0xd9362f}),SM({color:0x1f5fd0})],dc:0});

var M37={tab:'con',con:null,conDone:0,orders:[],ord:null,logDone:0,farm:{pW:4,pC:3,day:-1,sold:0,inc:0},rep:{parts:{eng:1,tire:2,glass:1,body:1},job:null,done:0},tra:{routes:[],cur:-1,wait:{},onb:[],last:null,lastT:0,earn:0,ontime:0,stops:0},city:{zones:[],cash:0,log:[],t:0,ct:0,vt:0},t:0,vis:{}};
function m37pk(p){ return p.t+'@'+p.x+','+p.y+','+p.z; }
function m37find(t,cx,cz,R){ var L=[]; pieces.forEach(function(p){ if(p.t!==t) return; var d=DEF[t], c=[p.x+d.w/2,p.z+d.d/2]; if(R===undefined||Math.hypot(c[0]-cx,c[1]-cz)<=R) L.push(p); }); return L; }
function m37pc(p){ var d=DEF[p.t], dm=dims(d,p.r); return {x:p.x+dm[0]/2,z:p.z+dm[1]/2,y:p.y*PH}; }
function m37money(v,why){ v=Math.round(v); if(!v) return; if(v>0) engPay(v,why); else { CAR.money=(CAR.money||0)+v; toast('\uD83D\uDCB8 '+why+'：-$'+(-v)); } try{ carSave(); carHud(); }catch(e){ bkgErr(e,'m37money'); } }
function m37pay(cost,why){ if((CAR.money||0)<cost){ toast('\uD83D\uDCB0 錢不夠（需要 $'+cost+'，目前 $'+Math.round(CAR.money||0)+'）'); snd('err'); return false; } CAR.money-=cost; try{ carSave(); carHud(); }catch(e){ bkgErr(e,'m37pay'); } toast('\uD83D\uDCB8 '+why+'：-$'+cost); return true; }
/* 文字標籤（工地、站牌乘客、分區） */
function m37label(txt,col){ var c=document.createElement('canvas'); c.width=320; c.height=72; var s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false,transparent:true})); s.scale.set(9,2,1); s.renderOrder=999; s.userData.cv=c; m37labelSet(s,txt,col); scene.add(s); return s; }
function m37labelSet(s,txt,col){ if(s.userData.txt===txt) return; s.userData.txt=txt; var c=s.userData.cv, g=c.getContext('2d'); g.clearRect(0,0,320,72); g.fillStyle='rgba(20,24,30,.78)'; g.beginPath(); if(g.roundRect) g.roundRect(4,8,312,56,14); else g.rect(4,8,312,56); g.fill(); g.fillStyle=col||'#ffffff'; g.font='bold 30px system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(txt,160,37); s.material.map.needsUpdate=true; }
function m37box(x0,z0,x1,z1,y,col){ var g=new T.BufferGeometry(), h=0.15, v=[x0,y,z0,x1,y,z0, x1,y,z0,x1,y,z1, x1,y,z1,x0,y,z1, x0,y,z1,x0,y,z0, x0,y+h,z0,x1,y+h,z0, x1,y+h,z0,x1,y+h,z1, x1,y+h,z1,x0,y+h,z1, x0,y+h,z1,x0,y+h,z0];
  g.setAttribute('position',new T.Float32BufferAttribute(v,3)); var l=new T.LineSegments(g,new T.LineBasicMaterial({color:col||0xffaa00})); scene.add(l); return l; }
function m37unvis(k){ var o=M37.vis[k]; if(!o) return; (Array.isArray(o)?o:[o]).forEach(function(m){ scene.remove(m); if(m.geometry&&!m.isSprite) m.geometry.dispose(); if(m.material){ if(m.material.map) m.material.map.dispose(); m.material.dispose(); } }); delete M37.vis[k]; }

/* ================= 1) 工程施工：道路重鋪合約、整地合約 ================= */
var ROADT={39:1,41:1,38:1};
function conNew(kind){ if(M37.con){ toast('\uD83D\uDEA7 你已經有一個工程進行中'); return; } var P=PP(), cx=Math.floor(P.x/VS), cz=Math.floor(P.z/VS), con=null;
  if(kind==='repave'){ var seed=null, bd=1e9; for(var dx=-30;dx<=30;dx++) for(var dz=-30;dz<=30;dz++){ var d2=dx*dx+dz*dz; if(d2>=bd) continue; var vx=cx+dx, vz=cz+dz, sy=surfaceY(vx,vz), t=getVoxel(vx,sy,vz); if(t===39||t===41){ bd=d2; seed=[vx,vz]; } }
    if(!seed){ toast('\uD83D\uDEA7 附近 60 格內沒有柏油路：到馬路上再接案，或先用鋪路機鋪一段路'); return; }
    function isR(vx,vz){ var t=getVoxel(vx,surfaceY(vx,vz),vz); return t===39||t===41; }
    var runX=0, runZ=0; for(var k=-8;k<=8;k++){ if(isR(seed[0]+k,seed[1])) runX++; if(isR(seed[0],seed[1]+k)) runZ++; } var ax=runX>=runZ?'x':'z', cells=[];
    var lo=-4, hi=3; while(lo>-6&&(ax==='x'?isR(seed[0],seed[1]+lo-1):isR(seed[0]+lo-1,seed[1]))) lo--; while(hi<5&&(ax==='x'?isR(seed[0],seed[1]+hi+1):isR(seed[0]+hi+1,seed[1]))) hi++;
    for(var a=-8;a<8;a++) for(var b=lo;b<=hi;b++){ var vx2=ax==='x'?seed[0]+a:seed[0]+b, vz2=ax==='x'?seed[1]+b:seed[1]+a; if(!isR(vx2,vz2)) continue; cells.push({x:vx2,y:surfaceY(vx2,vz2),z:vz2,ctr:b===Math.round((lo+hi)/2)}); }
    if(cells.length<24){ toast('\uD83D\uDEA7 這段路太窄或太短（需要至少 24 格柏油），換個地方'); return; }
    con={kind:'repave',name:'道路重鋪 '+cells.length+' 格',cells:cells,ax:ax,budget:cells.length*16,t0:Date.now()}; }
  else { var cells2=[], sum=0; for(var a2=0;a2<8;a2++) for(var b2=0;b2<8;b2++){ var vx3=cx-4+a2, vz3=cz-4+b2, sy3=surfaceY(vx3,vz3); cells2.push({x:vx3,z:vz3,y:sy3}); sum+=sy3; }
    var tgt=Math.round(sum/cells2.length), diff=cells2.reduce(function(s,c){ return s+Math.abs(c.y-tgt); },0); if(diff<6){ toast('\uD83D\uDEA7 這裡已經很平了，找一塊高低不平的地接整地工程'); return; }
    con={kind:'grade',name:'整地土方 8×8（目標高度 '+tgt+'）',cells:cells2,tgt:tgt,budget:180+diff*12,t0:Date.now()}; }
  M37.con=con; conVis(); snd('pick'); toast('\uD83D\uDEA7 接到工程：'+con.name+'，預算 $'+con.budget+'。打開「\uD83C\uDFAE 經營玩法」看施工步驟'); m37render(); }
function conBounds(c){ var x0=1e9,z0=1e9,x1=-1e9,z1=-1e9,y=0; c.cells.forEach(function(q){ x0=Math.min(x0,q.x); z0=Math.min(z0,q.z); x1=Math.max(x1,q.x); z1=Math.max(z1,q.z); y=Math.max(y,q.y); }); return {x0:x0*VS,z0:z0*VS,x1:(x1+1)*VS,z1:(z1+1)*VS,y:(y+1)*VH}; }
function conVis(){ m37unvis('con'); var c=M37.con; if(!c) return; var b=conBounds(c), box=m37box(b.x0,b.z0,b.x1,b.z1,b.y+0.08,0xff9a2a), lb=m37label('\uD83D\uDEA7 '+c.name,'#ffcf33'); lb.position.set((b.x0+b.x1)/2,b.y+6,(b.z0+b.z1)/2); M37.vis.con=[box,lb]; }
function conEval(){ var c=M37.con; if(!c) return null; var r={};
  if(c.kind==='repave'){ var n=c.cells.length, m=0,p=0,k=0,l=0,lc=0;
    c.cells.forEach(function(q){ var t=getVoxel(q.x,q.y,q.z); if(t===PACKED) q.m=1; if(t===ASPH&&q.m) q.p=1; if((t===ROAD||t===ROADLINE)&&q.p) q.c=1; if(q.ctr){ lc++; if(t===ROADLINE&&q.c) q.l=1; if(q.l) l++; } if(q.m) m++; if(q.p) p++; if(q.c) k++; });
    var b=conBounds(c), dr=0; pieces.forEach(function(pp){ if(pp.t!=='DRAIN') return; var pc=m37pc(pp); if(pc.x>b.x0-4&&pc.x<b.x1+4&&pc.z>b.z0-4&&pc.z<b.z1+4) dr++; });
    r.steps=[['1 刨除舊柏油（瀝青刨除機）',m/n],['2 鋪設新柏油（鋪路機）',p/n],['3 壓實（壓路機）',k/n],['4 畫中線（標線車）',lc?l/lc:1],['5 排水溝蓋板 ×2（放置積木）',Math.min(1,dr/2)]]; }
  else { var ok=0; c.cells.forEach(function(q){ if(surfaceY(q.x,q.z)===c.tgt) ok++; }); r.steps=[['整平到目標高度（平路機／推土機／裝載機／挖土機）',ok/c.cells.length]]; }
  r.ready=r.steps.every(function(s){ return s[1]>=(c.kind==='repave'?0.88:0.92); }); r.avg=r.steps.reduce(function(s,a){ return s+Math.min(1,a[1]); },0)/r.steps.length; return r; }
function conAccept(){ var c=M37.con, r=conEval(); if(!c) return; if(!r.ready){ toast('\uD83D\uDD0D 驗收沒通過：每一步都要完成約 9 成'); snd('err'); return; }
  var mins=(Date.now()-c.t0)/60000, limit=c.kind==='repave'?c.cells.length*0.12+4:8, score=Math.round(70+r.avg*25+(mins<limit?5:0)), cost=c.kind==='repave'?c.cells.length*4:Math.round(c.budget*0.15);
  var pay=Math.round(c.budget*score/100)-cost; m37money(pay,'工程驗收通過（'+score+' 分，材料與機具成本 $'+cost+'）'); M37.conDone++; M37.con=null; m37unvis('con'); try{ ach('build'); }catch(e){ bkgErr(e,'ach'); } m37render(); }

/* ================= 2) 物流運輸：倉庫庫存、訂單、裝貨、載重、配送 ================= */
var CARGOCAP={TFLAT5:4,TFLAT7:5,TFLAT9:6,TFLAT10:6,TFLAT4:2,TBOX9:6,TBOX13:8,TBOX4:2,TSTAKE9:6,TSTAKE10:6,TTRAILER:10};
function carrier(){ if(S.driving&&veh){ var cap=0; veh.items.forEach(function(it){ cap+=CARGOCAP[it.t]||0; }); if(veh.cls==='sea') cap=Math.max(cap,12);
    var seat=veh.items.filter(function(it){ return DEF[it.t].seat; })[0]; if(seat&&!seat.ex) seat.ex={}; if(seat&&!seat.ex.cargo) seat.ex.cargo=[]; return {kind:'veh',cap:cap,list:seat?seat.ex.cargo:[],pos:veh.pos,seat:seat}; }
  if(TRIDE&&!TRIDE.net&&TRIDE.set===1){ TRIDE.cargo=TRIDE.cargo||[]; var n=TRIDE.cars.filter(function(c){ return c.kind==='box'||c.kind==='flat'; }).length; var c0=TRIDE.cars[0]; return {kind:'train',cap:n*4,list:TRIDE.cargo,pos:{x:c0.x,y:c0.y,z:c0.z}}; } return null; }
function cargoW(list){ return (list||[]).reduce(function(s,k){ return s+(PALLET_KIND[k]?PALLET_KIND[k][2]:6); },0); }
function whNear(pos,R){ var best=null, bd=R||16; pieces.forEach(function(p){ if(p.t!=='WHDOCK') return; var c=m37pc(p), d=Math.hypot(c.x-pos.x,c.z-pos.z); if(d<bd){ bd=d; best=p; } }); return best; }
function whStock(w){ var L=[]; pieces.forEach(function(p){ if(p.t!=='PALLET') return; var c=m37pc(p); if(c.x>w.x&&c.x<w.x+8&&c.z>w.z&&c.z<w.z+8&&Math.abs(c.y-(w.y*PH+0.8))<3) L.push(p); }); return L; }
function ordGen(){ var P=PP(), T=nearestTowns(P.x,P.z,6).filter(function(t){ return t.d>40; }); if(!T.length) T=nearestTowns(P.x,P.z,6);
  while(M37.orders.length<3&&T.length){ var t=T[Math.floor(Math.random()*T.length)].c, k=Math.floor(Math.random()*PALLET_KIND.length), n=1+Math.floor(Math.random()*4), dist=Math.hypot(t.cx*VS-P.x,t.cz*VS-P.z);
    M37.orders.push({id:Date.now()+Math.random(),k:k,n:n,to:t.name,x:t.cx*VS,z:t.cz*VS,pay:Math.round(80+dist*0.18*n*PALLET_KIND[k][2]/6),lim:Math.round(150+dist/4),t:0}); } }
function ordTake(i){ if(M37.ord){ toast('\uD83D\uDCE6 先完成目前的訂單'); return; } var o=M37.orders.splice(i,1)[0]; if(!o) return; o.t0=Date.now(); M37.ord=o; ordVis(); toast('\uD83D\uDCE6 接單：'+o.n+' 板「'+PALLET_KIND[o.k][0]+'」送到 '+o.to+'，期限 '+o.lim+' 秒'); m37render(); }
function ordVis(){ m37unvis('ord'); var o=M37.ord; if(!o) return; var g=groundAt(o.x,o.z,200), lb=m37label('\uD83D\uDCE6 送貨：'+o.to,'#7fd7ff'); lb.position.set(o.x,g+12,o.z); var bx_=m37box(o.x-20,o.z-20,o.x+20,o.z+20,g+0.2,0x33aaff); M37.vis.ord=[lb,bx_]; }
function whRestock(k){ var w=whNear(PP(),20); if(!w){ toast('\uD83C\uDFEC 要站在物流倉庫月台旁（20 格內）才能進貨'); return; } var cost=30+PALLET_KIND[k][2]*3; if(S.mode==='survival'&&!m37pay(cost,'進貨「'+PALLET_KIND[k][0]+'」')) return;
  var ok=false; for(var a=0;a<2&&!ok;a++) for(var b=0;b<2&&!ok;b++){ if(addPiece({t:'PALLET',x:w.x+a*4,y:w.y+2,z:w.z+b*4,r:0,c:k,m:0,ex:{cargo:k}})) ok=true; }
  if(!ok){ toast('\uD83C\uDFEC 月台上放滿了（最多 4 板一層）'); return; } snd('place'); changed(); if(S.mode!=='survival') toast('\uD83C\uDFEC 進貨：「'+PALLET_KIND[k][0]+'」1 板'); m37render(); }
function cargoLoad(){ var c=carrier(); if(!c){ toast('\uD83D\uDE9A 要開著有車斗的卡車（或貨輪、貨運火車）才能裝貨'); return; } if(!c.cap){ toast('\uD83D\uDE9A 這台車沒有車斗，裝不了棧板'); return; }
  var w=whNear(c.pos,26); if(!w){ toast('\uD83C\uDFEC 開到物流倉庫月台旁（26 格內）再裝貨'); return; } var st=whStock(w), want=M37.ord?M37.ord.k:-1;
  st.sort(function(a,b){ return ((b.ex&&b.ex.cargo===want)?1:0)-((a.ex&&a.ex.cargo===want)?1:0); }); var n=0;
  st.forEach(function(p){ if(c.list.length>=c.cap) return; var k=(p.ex&&p.ex.cargo!==undefined)?p.ex.cargo:(p.c%PALLET_KIND.length); removePiece(p.id); c.list.push(k); n++; });
  if(!n){ toast(st.length?'\uD83D\uDE9A 車斗滿了':'\uD83C\uDFEC 倉庫是空的：先進貨，或用堆高機把棧板放到月台上'); return; } cargoVis(); snd('pick'); changed(); toast('\uD83D\uDE9A 裝了 '+n+' 板（車上 '+c.list.length+'／'+c.cap+'，載重 '+cargoW(c.list)+' 噸）'); m37render(); }
function cargoVis(){ m37unvis('cargo'); var c=carrier(); if(!c||c.kind!=='veh'||!c.list.length) return; var beds=veh.items.filter(function(it){ return CARGOCAP[it.t]; }), L=[], i=0;
  beds.forEach(function(it){ var d=DEF[it.t], n=Math.min(c.list.length-i,CARGOCAP[it.t]); for(var j=0;j<n;j++,i++){ var pd={t:'PALLET',c:c.list[i],m:0,r:0}, o=buildObj('PALLET',matsFor(pd),pd); o.position.set(0,d.h*PH+0.05,-d.d/2+2.2+j*Math.max(2.2,(d.d-2)/Math.max(1,n))); o.scale.set(0.9,0.9,0.5); it.obj.add(o); L.push(o); } });
  M37.vis.cargo=L.map(function(o){ return {isWrap:1,o:o}; }); }
var _unvisM=m37unvis; m37unvis=function(k){ if(k==='cargo'&&M37.vis.cargo){ M37.vis.cargo.forEach(function(w){ if(w.o.parent) w.o.parent.remove(w.o); }); delete M37.vis.cargo; return; } _unvisM(k); };
function cargoDeliver(){ var o=M37.ord, c=carrier(); if(!o){ toast('\uD83D\uDCE6 還沒有接訂單'); return; } if(!c){ toast('\uD83D\uDE9A 要開著載貨的車'); return; }
  var d=Math.hypot(c.pos.x-o.x,c.pos.z-o.z); if(d>40){ toast('\uD83D\uDCCD 還沒到 '+o.to+'（還差 '+Math.round(d)+' 格）'); return; } var have=c.list.filter(function(k){ return k===o.k; }).length; if(have<o.n){ toast('\uD83D\uDCE6 車上「'+PALLET_KIND[o.k][0]+'」只有 '+have+' 板，訂單要 '+o.n+' 板'); return; }
  var left=o.n; for(var i=c.list.length-1;i>=0&&left>0;i--) if(c.list[i]===o.k){ c.list.splice(i,1); left--; } var sec=(Date.now()-o.t0)/1000, late=sec>o.lim, pay=late?Math.round(o.pay*0.6):o.pay;
  m37money(pay,'交貨 '+o.to+(late?'（逾期 '+Math.round(sec-o.lim)+' 秒，打 6 折）':'（準時）')); M37.ord=null; M37.logDone++; m37unvis('ord'); cargoVis(); m37render(); }

/* ================= 3) 農業經營：市場行情、灌溉、出售 ================= */
function farmPrice(){ var d=S.day||0; if(M37.farm.day!==d){ M37.farm.day=d; var f=M37.farm; f.pW=Math.max(3,Math.min(8,f.pW+(Math.random()-0.5)*1.6)); f.pC=Math.max(2,Math.min(6,f.pC+(Math.random()-0.5)*1.2)); } }
function v37SellCrops(gw,gc){ if(S.mode==='survival') return false; farmPrice(); var f=M37.farm, v=Math.round(gw*f.pW+gc*f.pC); f.sold+=gw+gc; f.inc+=v; m37money(v,'農產品出貨（小麥 '+gw+' × $'+f.pW.toFixed(1)+'、胡蘿蔔 '+gc+' × $'+f.pC.toFixed(1)+'）'); return true; }
function farmSellInv(){ var gw=countItem('wheat'), gc=countItem('carrot'); if(!gw&&!gc){ toast('\uD83C\uDF92 背包裡沒有小麥或胡蘿蔔'); return; } if(gw) takeItem('wheat',gw); if(gc) takeItem('carrot',gc); renderHotbar(); v37SellCrops(gw,gc); m37render(); }
function farmBuySeeds(k){ var it=k==='C'?'carrot':'seeds', cost=k==='C'?24:16; if(!m37pay(cost,'買種子 ×8')) return; var l=addItem(it,8); if(l) dropItem(it,l,hero.pos.x,hero.pos.y+1,hero.pos.z); renderHotbar(); }
function farmStats(){ var P=PP(), cx=Math.floor(P.x/VS), cz=Math.floor(P.z/VS), land=0, st=[0,0,0,0], sp=0; for(var a=-30;a<=30;a++) for(var b=-30;b<=30;b++){ var vx=cx+a, vz=cz+b; if(getVoxel(vx,surfaceY(vx,vz),vz)===37) land++; }
  pieces.forEach(function(p){ var d=DEF[p.t]; if(Math.abs(p.x-P.x)>60||Math.abs(p.z-P.z)>60) return; if(d.crop) st[d.stage]++; if(p.t==='SPRINKLER') sp++; }); return {land:land,st:st,sp:sp}; }
/* 灌溉：灑水器 6 格內、或旁邊 2 格有水的作物，每 2 秒多一次生長機會（長快約一倍） */
var irT=0; var _cuF=cropsUpdate; cropsUpdate=function(dt){ _cuF(dt); irT-=dt; if(irT>0) return; irT=2; var spr=[]; pieces.forEach(function(p){ if(p.t==='SPRINKLER') spr.push(m37pc(p)); }); var ch=false;
  pieces.forEach(function(p){ var d=DEF[p.t]; if(!d||!d.crop||d.stage>=3) return; var c={x:p.x+1,z:p.z+1}, wet=spr.some(function(s){ return Math.hypot(s.x-c.x,s.z-c.z)<12; });
    if(!wet){ var vx=Math.floor(c.x/VS), vz=Math.floor(c.z/VS), vy=Math.floor(p.y/VPL)-1; for(var a=-2;a<=2&&!wet;a++) for(var b=-2;b<=2&&!wet;b++) if(getVoxel(vx+a,vy,vz+b)===73||getVoxel(vx+a,vy+1,vz+b)===73) wet=true; }
    if(wet&&Math.random()<(isNight()?0.025:0.045)){ var np=pdata(p); np.t='CROP_'+d.crop+(d.stage+1); np.id=p.id; removePiece(p.id,true); addPiece(np,true); ch=true; } });
  if(ch) changed(); };

/* ================= 4) 車輛維修：零件庫存、修車委託、改裝 ================= */
var PARTS={eng:['\uD83D\uDD29 引擎零件',60],tire:['\uD83D\uDEDE 輪胎',25],glass:['\uD83E\uDE9F 車窗玻璃',30],body:['\uD83D\uDD28 鈑金件',40]};
function partBuy(k){ if(!m37pay(PARTS[k][1],'買'+PARTS[k][0])) return; M37.rep.parts[k]=(M37.rep.parts[k]||0)+1; m37render(); }
function repJob(){ if(M37.rep.job){ toast('\uD83D\uDD27 先修好目前這台車'); return; } var P=PP(), best=null;
  for(var i=0;i<24&&!best;i++){ var a=Math.random()*Math.PI*2, r=18+Math.random()*16, x=Math.round(P.x+Math.cos(a)*r), z=Math.round(P.z+Math.sin(a)*r), g=Math.round(groundAt(x+2,z+4,P.y+30)/PH); var b=TB(); car(b,0,0,0,[4,15,12,6,1][i%5]);
    var ids=[], ok=true; b.L.forEach(function(row){ if(!ok) return; var np={t:row[0],x:x+row[1],y:g+row[2],z:z+row[3],r:row[4],c:row[5],m:row[6]}; if(!addPiece(np)){ ok=false; return; } ids.push(m37pk(np)); });
    if(!ok){ ids.forEach(function(k){ var q=m37byKey(k); if(q) removePiece(q.id); }); continue; } best={keys:ids,x:x+2,z:z+4,y:g*PH}; }
  if(!best){ toast('\uD83D\uDD27 附近沒有空位放故障車，換個開闊的地方'); return; }
  var need=[], dmg=['body','glass','tire','eng']; dmg.sort(function(){ return Math.random()-0.5; }); need=dmg.slice(0,1+Math.floor(Math.random()*3));
  best.keys.forEach(function(k){ var q=m37byKey(k); if(!q) return; q.ex=q.ex||{}; if(need.indexOf('body')>=0) q.ex.dent=[0.06,-0.05,1,0.92]; if(need.indexOf('glass')>=0&&DEF[q.t].seat) q.ex.gb=1; if(need.indexOf('tire')>=0&&q.t==='CAR') q.ex.lw=[0]; if(need.indexOf('eng')>=0&&DEF[q.t].seat) q.vhp=25; try{ repaint(q); }catch(e){ bkgErr(e,'repJob repaint'); } });
  best.need=need; best.pay=need.reduce(function(s,k){ return s+PARTS[k][1]*2; },60); M37.rep.job=best; var lb=m37label('\uD83D\uDD27 故障車：'+need.map(function(k){ return PARTS[k][0].split(' ')[1]; }).join('、'),'#ffb070'); lb.position.set(best.x,best.y+6,best.z); M37.vis.rep=lb; changed();
  toast('\uD83D\uDD27 接到修車委託：'+Math.round(Math.hypot(best.x-P.x,best.z-P.z))+' 格外有一台故障車，需要 '+need.map(function(k){ return PARTS[k][0]; }).join('、')); m37render(); }
function m37byKey(k){ var hit=null; pieces.forEach(function(p){ if(!hit&&m37pk(p)===k) hit=p; }); return hit; }
function repDo(){ var j=M37.rep.job; if(!j){ toast('\uD83D\uDD27 還沒有修車委託'); return; } var P=PP(); if(Math.hypot(P.x-j.x,P.z-j.z)>12){ toast('\uD83D\uDD27 走到故障車旁邊（12 格內）再維修'); return; }
  var lack=j.need.filter(function(k){ return !(M37.rep.parts[k]>0); }); if(lack.length){ toast('\uD83D\uDD27 零件不夠：缺 '+lack.map(function(k){ return PARTS[k][0]; }).join('、')+'（在維修頁購買）'); snd('err'); return; }
  j.need.forEach(function(k){ M37.rep.parts[k]--; }); j.keys.forEach(function(k){ var q=m37byKey(k); if(!q) return; if(q.ex){ delete q.ex.dent; delete q.ex.gb; delete q.ex.lw; } if(q.vhp!==undefined) q.vhp=100; try{ repaint(q); }catch(e){ bkgErr(e,'repDo'); } });
  snd('pick'); m37money(j.pay,'修車完成（工資＋零件）'); M37.rep.done++; M37.rep.job=null; m37unvis('rep'); changed(); var keys=j.keys;
  setTimeout(function(){ keys.forEach(function(k){ var q=m37byKey(k); if(q) removePiece(q.id); }); changed(); toast('\uD83D\uDE97 客人把車開走了，謝謝光臨！'); },4000); m37render(); }
function vehUp(k){ if(!S.driving||!veh){ toast('\uD83D\uDD27 要坐在自己的車上才能改裝'); return; } var seat=veh.items.filter(function(it){ return DEF[it.t].seat; })[0]; if(!seat) return; seat.ex=seat.ex||{}; var up=seat.ex.up=seat.ex.up||{eng:0,tire:0}; if(up[k]>=3){ toast('已經是最高等級'); return; }
  var cost=150*(up[k]+1); if(!m37pay(cost,(k==='eng'?'引擎':'輪胎')+'升級到 Lv.'+(up[k]+1))) return; up[k]++; snd('hyd'); m37render(); }
/* 載重與改裝影響最高速度、加速度 */
var _vuM=vehicleUpdate; vehicleUpdate=function(dt){ var v=veh; if(v){ if(v._vm0===undefined){ v._vm0=v.vmax; v._va0=v.vacc; } var seat=v.items&&v.items.filter(function(it){ return DEF[it.t].seat; })[0], up=seat&&seat.ex&&seat.ex.up||{eng:0,tire:0}, c=seat&&seat.ex&&seat.ex.cargo||[];
    var cap=0; v.items.forEach(function(it){ cap+=CARGOCAP[it.t]||0; }); var w=cargoW(c), load=cap?Math.min(1.3,w/(cap*8)):0;
    var vm=(v._vm0||18)*(1+0.12*up.eng)*(1-0.35*load), va=(v._va0||14)*(1+0.18*up.eng+0.08*up.tire)*(1-0.45*load); v.vmax=vm; v.vacc=va; v.cargoW=w; }
  return _vuM(dt); };

/* ================= 5) 大眾運輸：路線、站牌、候車乘客、上下車、準點率 ================= */
function traRoute(){ return M37.tra.routes[M37.tra.cur]||null; }
function traNew(kind){ var r={name:(kind==='rail'?'鐵道':'公車')+' '+(M37.tra.routes.length+1)+' 號線',kind:kind,stops:[]}; M37.tra.routes.push(r); M37.tra.cur=M37.tra.routes.length-1; toast('\uD83D\uDE8F 建立 '+r.name+'：走到'+(kind==='rail'?'火車站月台':'公車站牌')+'旁按「加入最近的站」'); m37render(); }
function traAdd(){ var r=traRoute(); if(!r){ toast('先建立一條路線'); return; } var P=PP(), t=r.kind==='rail'?'STATION':'BUSSTOP', best=null, bd=14; pieces.forEach(function(p){ if(p.t!==t) return; var c=m37pc(p), d=Math.hypot(c.x-P.x,c.z-P.z); if(d<bd){ bd=d; best=p; } });
  if(!best){ toast('附近 14 格內沒有'+(r.kind==='rail'?'火車站月台':'公車站牌')+'（在「交通」分類放一個）'); return; } var k=m37pk(best); if(r.stops.indexOf(k)>=0){ toast('這一站已經在路線裡了'); return; } r.stops.push(k); toast('\uD83D\uDE8F '+r.name+' 第 '+r.stops.length+' 站'); traVis(); m37render(); }
function traVis(){ m37unvis('tra'); var L=[], seen={}; M37.tra.routes.forEach(function(r){ r.stops.forEach(function(k){ if(seen[k]) return; seen[k]=1; var p=m37byKey(k); if(!p) return; var c=m37pc(p), lb=m37label('\uD83D\uDC65 '+(M37.tra.wait[k]||0)+' 人候車','#bff7c8'); lb.position.set(c.x,c.y+(p.t==='STATION'?4:8),c.z); lb.userData.k=k; L.push(lb); }); }); M37.vis.tra=L; }
function traCap(){ if(S.driving&&veh){ var c=0; veh.items.forEach(function(it){ if(it.t==='BUS') c+=30; if(it.t==='MINIBUS') c+=14; }); return c; } if(TRIDE&&!TRIDE.net) return TRIDE.cars.filter(function(c){ return c.kind==='pass'||c.kind==='tram'||c.kind==='metro'; }).length*20; return 0; }
function traTick(dt){ var T_=M37.tra; T_.wt=(T_.wt||0)-dt; if(T_.wt<=0){ T_.wt=4; var pop=cityStats().pop; T_.routes.forEach(function(r){ r.stops.forEach(function(k){ if(Math.random()<0.45+Math.min(0.4,pop/600)) T_.wait[k]=Math.min(18,(T_.wait[k]||0)+1); }); });
    (M37.vis.tra||[]).forEach(function(lb){ m37labelSet(lb,'\uD83D\uDC65 '+(T_.wait[lb.userData.k]||0)+' 人候車','#bff7c8'); }); }
  var r=traRoute(); if(!r||r.stops.length<2) return; var cap=traCap(); if(!cap) return; var pos, slow;
  if(S.driving&&veh&&r.kind==='bus'){ pos=veh.pos; slow=Math.abs(veh.speed)<0.8; } else if(TRIDE&&!TRIDE.net&&r.kind==='rail'){ var c0=TRIDE.cars[0]; pos={x:c0.x,z:c0.z}; slow=Math.abs(TRIDE.v)<0.5; } else return; if(!slow) return;
  var hit=null; r.stops.forEach(function(k){ if(hit) return; var p=m37byKey(k); if(!p) return; var c=m37pc(p); if(Math.hypot(c.x-pos.x,c.z-pos.z)<(r.kind==='rail'?14:9)) hit=k; }); if(!hit||hit===T_.last) return;
  var now=Date.now(), off=0, fare=0, prev=T_.last?m37byKey(T_.last):null, hp=m37byKey(hit), dist=prev&&hp?Math.hypot(m37pc(prev).x-m37pc(hp).x,m37pc(prev).z-m37pc(hp).z):0;
  T_.onb=T_.onb.filter(function(q){ if(q.d===hit){ off++; fare+=12+Math.round(q.km*0.06); return false; } q.km+=dist; return true; });
  var on=Math.min(T_.wait[hit]||0,cap-T_.onb.length), others=r.stops.filter(function(k){ return k!==hit; }); for(var i=0;i<on;i++) T_.onb.push({d:others[Math.floor(Math.random()*others.length)],km:0}); T_.wait[hit]=(T_.wait[hit]||0)-on;
  var punct=prev&&dist?((now-T_.lastT)/1000<=dist/5+20):true; if(prev){ T_.stops++; if(punct) T_.ontime++; } if(fare&&punct) fare=Math.round(fare*1.2);
  T_.last=hit; T_.lastT=now; if(fare) { T_.earn+=fare; m37money(fare,'車資（下車 '+off+' 人'+(punct?'，準點加成':'')+'）'); } toast('\uD83D\uDE8F 到站：上車 '+on+' 人、下車 '+off+' 人（車上 '+T_.onb.length+'／'+cap+'）'); snd('pick'); traVis(); }

/* ================= 6) 城市建設：分區、供電供水、人口、就業、幸福度、稅收、市民 ================= */
var ZT={R:['\uD83C\uDFE0 住宅區',0x4bd16a,'#7be38f'],C:['\uD83C\uDFEA 商業區',0x3d8cff,'#8fc0ff'],I:['\uD83C\uDFED 工業區',0xffb020,'#ffd27a']}, LOT=6;
function cityZone(t){ var P=PP(), x=Math.floor(P.x/VS/(LOT+1))*(LOT+1), z=Math.floor(P.z/VS/(LOT+1))*(LOT+1); if(M37.city.zones.some(function(q){ return q.x===x&&q.z===z; })){ toast('這一格已經劃過分區了'); return; }
  var y=surfaceY(x+3,z+3); M37.city.zones.push({x:x,z:z,y:y,t:t,lv:0}); cityVis(); snd('place'); toast(ZT[t][0]+' 劃設完成：旁邊要有道路、90 格內要有發電廠與水塔，才會開始蓋房子'); m37render(); }
function cityUnzone(){ var P=PP(), vx=Math.floor(P.x/VS), vz=Math.floor(P.z/VS), n=M37.city.zones.length; M37.city.zones=M37.city.zones.filter(function(q){ return !(vx>=q.x&&vx<q.x+LOT&&vz>=q.z&&vz<q.z+LOT); }); if(M37.city.zones.length===n){ toast('你沒有站在分區裡'); return; } cityVis(); toast('已取消這個分區（已蓋好的建築會留著）'); m37render(); }
function cityFac(){ var F={pw:[],wt:[],cv:[]}; pieces.forEach(function(p){ if(p.t==='POWERPLANT') F.pw.push(m37pc(p)); else if(p.t==='WATERTOWER') F.wt.push(m37pc(p)); else if(p.t==='CIVIC') F.cv.push(m37pc(p)); }); if(typeof GENS!=='undefined') GENS.forEach(function(g){ if(g&&g.x!==undefined) F.pw.push({x:g.x,z:g.z}); }); return F; }
function zoneOK(q,F){ var cx=(q.x+LOT/2)*VS, cz=(q.z+LOT/2)*VS, near=function(L,R){ return L.some(function(f){ return Math.hypot(f.x-cx,f.z-cz)<R; }); };
  var road=false; for(var a=-2;a<LOT+2&&!road;a++) for(var b=-2;b<LOT+2&&!road;b++){ if(a>=0&&a<LOT&&b>=0&&b<LOT) continue; var t=getVoxel(q.x+a,surfaceY(q.x+a,q.z+b),q.z+b); if(t===39||t===41||t===40||t===48||t===38) road=true; }
  return {road:road,pw:near(F.pw,90),wt:near(F.wt,90),cv:near(F.cv,70)}; }
function cityStats(){ var z=M37.city.zones, s={pop:0,jc:0,ji:0,r:0,c:0,i:0}; z.forEach(function(q){ if(q.t==='R'){ s.pop+=q.lv*15; s.r++; } if(q.t==='C'){ s.jc+=q.lv*10; s.c++; } if(q.t==='I'){ s.ji+=q.lv*18; s.i++; } });
  s.jobs=s.jc+s.ji; s.emp=s.pop?Math.min(1,s.jobs/s.pop):0; var F=cityFac(), cov=0, pol=0; z.forEach(function(q){ if(q.t!=='R'||!q.lv) return; var ok=zoneOK(q,F); if(ok.cv) cov++; if(z.some(function(o){ return o.t==='I'&&o.lv&&Math.hypot(o.x-q.x,o.z-q.z)<14; })) pol++; });
  var nr=z.filter(function(q){ return q.t==='R'&&q.lv; }).length; s.happy=Math.round(Math.max(0,Math.min(100,50+(nr?20*cov/nr-15*pol/nr:0)+(s.emp>0.8?15:s.emp>0.5?5:-5)))); s.dR=Math.round(s.jobs-s.pop*0.8+20); s.dC=Math.round(s.pop*0.35-s.jc+5); s.dI=Math.round(s.pop*0.45-s.ji+10); s.F=F; return s; }
var CBLD={R:{wall:17,win:45,roof:36,fl:2},C:{wall:43,win:44,roof:43,fl:3},I:{wall:26,win:46,roof:26,fl:1}};
function cityBuild(q){ var B=CBLD[q.t], lv=q.lv+1, H=(q.t==='I'?2+lv*2:B.fl*lv*2+1), x0=q.x+1, z0=q.z+1, n=LOT-2, y0=q.y+1;
  for(var p of pieces.values()){ if(p.x>=x0*VS-2&&p.x<(x0+n)*VS&&p.z>=z0*VS-2&&p.z<(z0+n)*VS&&p.y*PH<(y0+H+2)*VH&&p.y*PH>=(y0-1)*VH) return false; }
  var built=q.h||0; for(var a=0;a<n;a++) for(var b=0;b<n;b++) for(var y=built?y0+built:y0;y<y0+H;y++){ var t=getVoxel(x0+a,y,z0+b); if(t&&!(built&&y===y0+built)) return false; }
  for(var a2=0;a2<n;a2++) for(var b2=0;b2<n;b2++){ setVoxel(x0+a2,y0-1,z0+b2,q.t==='I'?43:48); var edge=a2===0||b2===0||a2===n-1||b2===n-1;
    for(var y2=y0+(built?built-1:0);y2<y0+H;y2++){ var top=y2===y0+H-1, t2=0; if(top) t2=B.roof; else if(edge){ var lev=(y2-y0)%2; t2=(lev===1&&(a2+b2)%2===1&&!(a2===0&&b2===0)&&!(a2===n-1&&b2===n-1)&&!(a2===0&&b2===n-1)&&!(a2===n-1&&b2===0))?B.win:B.wall; if(y2===y0&&edge&&(a2===Math.floor(n/2))&&b2===0) t2=0; } setVoxel(x0+a2,y2,z0+b2,t2); } }
  if(q.t==='I'){ for(var y3=y0+H;y3<y0+H+4;y3++) setVoxel(x0,y3,z0,16); puff((x0+0.5)*VS,(y0+H+4)*VH,(z0+0.5)*VS,0x999999,0.8,2); }
  q.lv=lv; q.h=H; flushUrgent(); changed(); return true; }
function cityTick(dt){ var C=M37.city; if(!C.zones.length) return; C.t-=dt; C.ct-=dt; C.vt-=dt;
  if(C.t<=0){ C.t=15; var s=cityStats(), F=s.F, order=C.zones.slice().sort(function(){ return Math.random()-0.5; });
    for(var i=0;i<order.length;i++){ var q=order[i]; if(q.lv>=3) continue; var dem=q.t==='R'?s.dR:q.t==='C'?s.dC:s.dI; if(dem<=0&&q.lv>0) continue; var ok=zoneOK(q,F); if(!ok.road||!ok.pw||!ok.wt) continue; if(Math.hypot((q.x+3)*VS-PP().x,(q.z+3)*VS-PP().z)>260) continue;
      if(cityBuild(q)){ toast(ZT[q.t][0]+' 發展到 Lv.'+q.lv+(q.t==='R'?'（人口 +15）':'（工作機會 +'+(q.t==='C'?10:18)+'）')); cityVis(); break; } } }
  if(C.ct<=0){ C.ct=60; var s2=cityStats(); if(s2.pop||s2.jobs){ var tax=Math.round((s2.pop*0.8+s2.jc*1.2+s2.ji*1.5)*(0.5+s2.happy/100)), up=s2.F.pw.length*12+s2.F.wt.length*6+s2.F.cv.length*10, net=tax-up; C.cash+=net; C.log.unshift({t:Date.now(),tax:tax,up:up}); if(C.log.length>8) C.log.pop(); m37money(net,'市政收支（稅收 $'+tax+'－維護 $'+up+'）'); } }
  if(C.vt<=0){ C.vt=8; var s3=cityStats(), want=Math.min(10,Math.floor(s3.pop/8)); if(want>0){ var P=PP(), live=C.zones.filter(function(q){ return q.lv&&(q.t==='R'||q.t==='C')&&Math.hypot((q.x+3)*VS-P.x,(q.z+3)*VS-P.z)<120; });
      if(live.length){ var have=vills.filter(function(v){ return v.cityZ; }).length; if(have<want){ var q2=live[Math.floor(Math.random()*live.length)], px=(q2.x+0.5)*VS, pz=(q2.z+3)*VS, profs=['teacher','chef','postman','worker','doctor','musician'];
          var v=addVill(profs[Math.floor(Math.random()*profs.length)],px,(surfaceY(q2.x,q2.z+3)+1)*VH,pz); if(v){ v.cityZ=1; v.home=[px,pz]; } } } } } }
function cityVis(){ m37unvis('city'); var L=[]; M37.city.zones.forEach(function(q){ var y=(q.y+1)*VH+0.1, b=m37box(q.x*VS,q.z*VS,(q.x+LOT)*VS,(q.z+LOT)*VS,y,ZT[q.t][1]); L.push(b); if(!q.lv){ var lb=m37label(ZT[q.t][0]+'（待開發）',ZT[q.t][2]); lb.position.set((q.x+3)*VS,y+5,(q.z+3)*VS); L.push(lb); } }); M37.vis.city=L; }

/* ================= 面板 UI ================= */
var M37TABS=[['con','\uD83D\uDEA7 工程施工'],['log','\uD83D\uDCE6 物流運輸'],['farm','\uD83C\uDF3E 農業經營'],['rep','\uD83D\uDD27 車輛維修'],['tra','\uD83D\uDE8F 大眾運輸'],['city','\uD83C\uDFD9\uFE0F 城市建設']];
function m37open(){ var b=$('.bkg-m37'); if(!b){ b=document.createElement('div'); b.className='bkg-m37'; root.appendChild(b); b.addEventListener('pointerdown',function(e){ e.stopPropagation(); b._down=1; }); b.addEventListener('pointerup',function(){ setTimeout(function(){ b._down=0; },60); }); b.addEventListener('click',function(e){ var t=e.target.closest('[data-a]'); if(!t) return; e.stopPropagation(); m37act(t.getAttribute('data-a')); }); }
  b.classList.add('open'); if(document.pointerLockElement) document.exitPointerLock(); closeMenu(); m37render(); }
function m37close(){ var b=$('.bkg-m37'); if(b) b.classList.remove('open'); }
function m37act(a){ var p=a.split(':'), k=p[0], v=p[1];
  if(k==='tab'){ M37.tab=v; } else if(k==='close'){ m37close(); return; }
  else if(k==='connew') conNew(v); else if(k==='conok') conAccept(); else if(k==='concancel'){ M37.con=null; m37unvis('con'); toast('已取消工程（沒有收入）'); }
  else if(k==='take') ordTake(+v); else if(k==='refresh'){ M37.orders=[]; ordGen(); } else if(k==='restock') whRestock(+v); else if(k==='load') cargoLoad(); else if(k==='deliver') cargoDeliver(); else if(k==='ordcancel'){ M37.ord=null; m37unvis('ord'); }
  else if(k==='sellinv') farmSellInv(); else if(k==='seed') farmBuySeeds(v);
  else if(k==='buy') partBuy(v); else if(k==='repjob') repJob(); else if(k==='repdo') repDo(); else if(k==='up') vehUp(v);
  else if(k==='tranew') traNew(v); else if(k==='traadd') traAdd(); else if(k==='tracur'){ M37.tra.cur=+v; M37.tra.last=null; } else if(k==='tradel'){ M37.tra.routes.splice(M37.tra.cur,1); M37.tra.cur=M37.tra.routes.length-1; traVis(); }
  else if(k==='zone') cityZone(v); else if(k==='unzone') cityUnzone();
  m37render(); }
function pbar(f){ f=Math.max(0,Math.min(1,f||0)); return '<span class="pb"><i style="width:'+Math.round(f*100)+'%"></i></span> '+Math.round(f*100)+'%'; }
function m37render(auto){ var b=$('.bkg-m37'); if(!b||!b.classList.contains('open')||(auto&&b._down)) return; var h='<div class="hd"><b>\uD83C\uDFAE 經營玩法</b><span class="mn">\uD83D\uDCB0 $'+Math.round(CAR.money||0)+'</span><button data-a="close">✕</button></div><div class="tb">'+M37TABS.map(function(t){ return '<button data-a="tab:'+t[0]+'" class="'+(M37.tab===t[0]?'on':'')+'">'+t[1]+'</button>'; }).join('')+'</div><div class="bd">', T_=M37.tab;
  if(T_==='con'){ var c=M37.con; if(!c){ h+='<p>接道路工程或整地工程，用工程車完成每一步，通過驗收就領工程款。已完成 '+M37.conDone+' 件。</p><button data-a="connew:repave">\uD83D\uDEE3 接「道路重鋪」工程（要站在柏油路附近）</button><button data-a="connew:grade">⛰ 接「整地土方」工程（站在要整平的地方）</button>'; }
    else { var r=conEval(); h+='<p><b>'+escHTML(c.name)+'</b>　預算 $'+c.budget+'　已施工 '+Math.round((Date.now()-c.t0)/60000)+' 分</p>'+r.steps.map(function(s){ return '<div class="rw">'+s[0]+'<br>'+pbar(s[1])+'</div>'; }).join('')+'<button data-a="conok" '+(r.ready?'':'class="dim"')+'>\uD83D\uDD0D 申請驗收</button><button data-a="concancel">取消工程</button>'; } }
  else if(T_==='log'){ ordGen(); var c2=carrier(), w=whNear(PP(),24); h+='<p>倉庫：'+(w?'附近月台庫存 '+whStock(w).length+' 板':'附近 24 格內沒有「物流倉庫月台」（工廠分類）')+'</p>';
    h+='<div class="rw">進貨（棧板放到月台上）：'+PALLET_KIND.map(function(k,i){ return '<button data-a="restock:'+i+'">'+k[0]+'</button>'; }).join('')+'</div>';
    if(c2) h+='<p>\uD83D\uDE9A 車上貨物 '+c2.list.length+'／'+c2.cap+' 板，載重 '+cargoW(c2.list)+' 噸'+(c2.cap&&cargoW(c2.list)>c2.cap*8?'（超載！）':'')+'</p>'; h+='<button data-a="load">⬆ 裝貨（開到月台旁）</button><button data-a="deliver">✅ 交貨（開到目的地 40 格內）</button>';
    if(M37.ord){ var o=M37.ord, left=Math.round(o.lim-(Date.now()-o.t0)/1000); h+='<div class="rw on">\uD83D\uDCE6 目前訂單：'+o.n+' 板「'+PALLET_KIND[o.k][0]+'」→ '+escHTML(o.to)+'　$'+o.pay+'　剩 '+left+' 秒<br>距離 '+Math.round(Math.hypot(o.x-PP().x,o.z-PP().z))+' 格　<button data-a="ordcancel">取消</button></div>'; }
    h+='<p>可接訂單（完成 '+M37.logDone+' 件）：<button data-a="refresh">\uD83D\uDD04</button></p>'+M37.orders.map(function(o,i){ return '<div class="rw">'+o.n+' 板「'+PALLET_KIND[o.k][0]+'」（每板 '+PALLET_KIND[o.k][2]+' 噸）→ '+escHTML(o.to)+'　$'+o.pay+'　限時 '+o.lim+' 秒 <button data-a="take:'+i+'">接單</button></div>'; }).join(''); }
  else if(T_==='farm'){ farmPrice(); var f=farmStats(), F=M37.farm; h+='<p>市場行情（每天變動）：小麥 $'+F.pW.toFixed(1)+'／個、胡蘿蔔 $'+F.pC.toFixed(1)+'／個</p><div class="rw">附近 60 格：耕地 '+f.land+' 格、灑水器 '+f.sp+' 個<br>作物：幼苗 '+f.st[0]+'、成長 '+(f.st[1]+f.st[2])+'、可收成 '+f.st[3]+'</div>';
    h+='<p>流程：拖拉機犁田 → 播種 → 放灑水器（或靠近水）長更快 → 收割機收成 → 卸糧依行情出貨。累計出貨 '+F.sold+' 個、收入 $'+Math.round(F.inc)+'</p><button data-a="sellinv">\uD83D\uDCB0 賣掉背包裡的小麥／胡蘿蔔</button>'+(S.mode==='survival'?'<button data-a="seed:W">買小麥種子 ×8（$16）</button><button data-a="seed:C">買胡蘿蔔 ×8（$24）</button>':''); }
  else if(T_==='rep'){ var R=M37.rep; h+='<div class="rw">零件庫存：'+Object.keys(PARTS).map(function(k){ return PARTS[k][0]+' '+(R.parts[k]||0)+' <button data-a="buy:'+k+'">買 $'+PARTS[k][1]+'</button>'; }).join('　')+'</div>';
    if(R.job){ var j=R.job; h+='<div class="rw on">\uD83D\uDD27 修車委託：'+Math.round(Math.hypot(j.x-PP().x,j.z-PP().z))+' 格外，需要 '+j.need.map(function(k){ return PARTS[k][0]; }).join('、')+'，工資 $'+j.pay+' <button data-a="repdo">\uD83D\uDD27 維修（12 格內）</button></div>'; } else h+='<button data-a="repjob">\uD83D\uDCDE 接修車委託</button>';
    h+='<p>已修好 '+R.done+' 台。改裝（坐在自己的車上）：</p>'; var seat=S.driving&&veh&&veh.items.filter(function(it){ return DEF[it.t].seat; })[0], up=seat&&seat.ex&&seat.ex.up||{eng:0,tire:0};
    h+='<button data-a="up:eng">⚙\uFE0F 引擎 Lv.'+up.eng+' → '+(up.eng+1)+'（$'+150*(up.eng+1)+'，極速與加速提升）</button><button data-a="up:tire">\uD83D\uDEDE 輪胎 Lv.'+up.tire+' → '+(up.tire+1)+'（$'+150*(up.tire+1)+'，加速提升）</button>'; }
  else if(T_==='tra'){ var TR=M37.tra, r=traRoute(); h+='<p>放「公車站牌」或「火車站月台」→ 建立路線 → 依序加入各站 → 開公車／小型巴士（或搭自己召喚的客運列車、電車、捷運）停靠載客。</p><button data-a="tranew:bus">\uD83D\uDE8C 新增公車路線</button><button data-a="tranew:rail">\uD83D\uDE86 新增鐵道路線</button>';
    h+='<div class="rw">'+TR.routes.map(function(q,i){ return '<button data-a="tracur:'+i+'" class="'+(i===TR.cur?'on':'')+'">'+escHTML(q.name)+'（'+q.stops.length+' 站）</button>'; }).join('')+'</div>';
    if(r) h+='<button data-a="traadd">➕ 加入最近的站</button><button data-a="tradel">刪除這條路線</button>'; h+='<p>車上乘客 '+TR.onb.length+'／'+traCap()+'　準點率 '+(TR.stops?Math.round(100*TR.ontime/TR.stops):100)+'%　累計車資 $'+TR.earn+'</p>'; }
  else if(T_==='city'){ var s=cityStats(); h+='<div class="rw">\uD83D\uDC65 人口 '+s.pop+'　\uD83D\uDCBC 工作 '+s.jobs+'（就業率 '+Math.round(s.emp*100)+'%）　\uD83D\uDE0A 幸福度 '+s.happy+'<br>需求：住宅 '+(s.dR>0?'▲':'▽')+s.dR+'　商業 '+(s.dC>0?'▲':'▽')+s.dC+'　工業 '+(s.dI>0?'▲':'▽')+s.dI+'<br>設施：發電廠 '+s.F.pw.length+'、水塔 '+s.F.wt.length+'、公共服務 '+s.F.cv.length+'　市庫 $'+Math.round(M37.city.cash)+'</div>';
    h+='<p>站在空地上劃分區（每格 12×12），旁邊要有道路，90 格內要有發電廠與水塔，就會隨需求慢慢蓋房子；每分鐘結算稅收與維護費。</p>'+Object.keys(ZT).map(function(k){ return '<button data-a="zone:'+k+'">'+ZT[k][0]+'</button>'; }).join('')+'<button data-a="unzone">取消腳下的分區</button>';
    var F2=s.F; h+='<div class="rw">'+M37.city.zones.slice(0,12).map(function(q){ var ok=zoneOK(q,F2); return ZT[q.t][0]+' Lv.'+q.lv+' '+(ok.road?'':'\uD83D\uDEAB路 ')+(ok.pw?'':'\uD83D\uDEAB電 ')+(ok.wt?'':'\uD83D\uDEAB水 '); }).join('<br>')+'</div>'+(M37.city.log[0]?'<p>上次結算：稅收 $'+M37.city.log[0].tax+'、維護 $'+M37.city.log[0].up+'</p>':''); }
  h+='</div>'; if(b._h!==h){ b._h=h; var st=b.querySelector('.bd'), sc=st?st.scrollTop:0; b.innerHTML=h; var nb=b.querySelector('.bd'); if(nb) nb.scrollTop=sc; } }
/* 畫面上方的進度提示 */
function m37hud(){ var el=$('.bkg-m37hud'); if(!el){ el=document.createElement('div'); el.className='bkg-m37hud'; root.appendChild(el); } var L=[];
  if(M37.con){ var r=conEval(); var s=r.steps.filter(function(x){ return x[1]<0.88; })[0]; L.push('\uD83D\uDEA7 '+(s?s[0]+' '+Math.round(s[1]*100)+'%':'可以申請驗收了')); }
  if(M37.ord){ var o=M37.ord; L.push('\uD83D\uDCE6 '+o.to+' '+Math.round(Math.hypot(o.x-PP().x,o.z-PP().z))+' 格，剩 '+Math.round(o.lim-(Date.now()-o.t0)/1000)+' 秒'); }
  var tr=traRoute(); if(tr&&traCap()&&tr.stops.length>1) L.push('\uD83D\uDE8F '+tr.name+'：乘客 '+M37.tra.onb.length+'／'+traCap());
  if(M37.rep.job) L.push('\uD83D\uDD27 故障車 '+Math.round(Math.hypot(M37.rep.job.x-PP().x,M37.rep.job.z-PP().z))+' 格'); if(S.driving&&veh&&veh.cargoW) L.push('\uD83D\uDE9A 載重 '+veh.cargoW+' 噸');
  var t=L.join('　'); if(el.textContent!==t) el.textContent=t; el.style.display=t?'block':'none'; }
var _wuM37=workUpdate; workUpdate=function(dt){ _wuM37(dt); M37.t-=dt; try{ traTick(dt); cityTick(dt); }catch(e){ bkgErr(e,'m37 tick'); } if(M37.t<=0){ M37.t=0.5; try{ m37hud(); if(M37.tab==='con'||M37.tab==='log'||M37.tab==='tra') m37render(true); }catch(e){ bkgErr(e,'m37 hud'); } } };
/* 上下車時重畫車斗貨物 */
var _enM37=enterVehicle; enterVehicle=function(){ var r=_enM37.apply(this,arguments); try{ cargoVis(); }catch(e){ bkgErr(e,'cargoVis'); } return r; };
var _exM37=exitVehicle; exitVehicle=function(){ m37unvis('cargo'); return _exM37.apply(this,arguments); };
/* 存檔：m37 欄位（舊版沒有這個欄位就是全新開始） */
SNAPX.push(function(o){ o.m37={con:M37.con,conDone:M37.conDone,orders:M37.orders,ord:M37.ord,logDone:M37.logDone,farm:M37.farm,rep:{parts:M37.rep.parts,done:M37.rep.done},tra:{routes:M37.tra.routes,cur:M37.tra.cur,wait:M37.tra.wait,earn:M37.tra.earn,ontime:M37.tra.ontime,stops:M37.tra.stops},city:{zones:M37.city.zones,cash:M37.city.cash,log:M37.city.log}}; });
SNAPL.push(function(d){ var m=d&&d.m37; ['con','ord','rep','tra','city','cargo'].forEach(m37unvis); M37.con=null; M37.ord=null; M37.orders=[]; M37.rep.job=null; M37.tra.onb=[]; M37.tra.last=null;
  if(!m||typeof m!=='object'){ M37.conDone=0; M37.logDone=0; M37.tra.routes=[]; M37.tra.cur=-1; M37.tra.wait={}; M37.city.zones=[]; M37.city.cash=0; M37.city.log=[]; return; }
  if(m.con&&Array.isArray(m.con.cells)) M37.con=m.con; M37.conDone=+m.conDone||0; if(Array.isArray(m.orders)) M37.orders=m.orders.filter(function(o){ return o&&PALLET_KIND[o.k]; }); if(m.ord&&PALLET_KIND[m.ord.k]) M37.ord=m.ord; M37.logDone=+m.logDone||0;
  if(m.farm&&typeof m.farm==='object') M37.farm=Object.assign({pW:4,pC:3,day:-1,sold:0,inc:0},m.farm); if(m.rep&&m.rep.parts) M37.rep.parts=m.rep.parts; M37.rep.done=m.rep&&+m.rep.done||0;
  if(m.tra&&Array.isArray(m.tra.routes)){ M37.tra.routes=m.tra.routes.filter(function(r){ return r&&Array.isArray(r.stops); }).map(function(r){ r.name=cleanName(r.name,20); return r; }); M37.tra.cur=+m.tra.cur; M37.tra.wait=m.tra.wait||{}; M37.tra.earn=+m.tra.earn||0; M37.tra.ontime=+m.tra.ontime||0; M37.tra.stops=+m.tra.stops||0; }
  if(m.city&&Array.isArray(m.city.zones)){ M37.city.zones=m.city.zones.filter(function(q){ return q&&ZT[q.t]&&isFinite(q.x)&&isFinite(q.z); }); M37.city.cash=+m.city.cash||0; M37.city.log=Array.isArray(m.city.log)?m.city.log:[]; }
  if(M37.con) conVis(); if(M37.ord) ordVis(); traVis(); cityVis(); });
var _rwM37=resetWorld; resetWorld=function(){ _rwM37.apply(this,arguments); ['con','ord','rep','tra','city','cargo'].forEach(m37unvis); M37.con=null; M37.ord=null; M37.orders=[]; M37.rep.job=null; M37.tra.routes=[]; M37.tra.cur=-1; M37.tra.wait={}; M37.tra.onb=[]; M37.city.zones=[]; M37.city.cash=0; M37.city.log=[]; };
/* 選單按鈕 */
(function(){ var c=$('[data-act=career]'); if(!c) return; var b=document.createElement('button'); b.textContent='\uD83C\uDFAE 經營玩法'; b.setAttribute('data-x','m37'); b.addEventListener('click',function(e){ e.stopPropagation(); m37open(); }); c.parentNode.insertBefore(b,c); })();

/* ================= 介面 ================= */
var toastT=null;
function toast(msg){ var t=$('.bkg-toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(function(){ t.classList.remove('show'); },2200); }
var askCb=null;
function askText(msg,def,cb){ ask(msg,function(v){ cb(v===true?'':String(v||'').trim()); },def||''); }
function ask(msg,cb,input){
  var a=$('.bkg-ask'), inp=$('.bkg-askin'); $('.bkg-askmsg').textContent=msg; askCb=cb;
  a.classList.toggle('input',input!==undefined); if(input!==undefined){ inp.value=input; setTimeout(function(){ try{ inp.focus(); inp.select(); }catch(e){ bkgErr(e,'v9_js7'); } },30); }
  a.classList.add('open');
}
function askDone(ok){ var a=$('.bkg-ask'), c=askCb, inp=$('.bkg-askin'), hasIn=a.classList.contains('input'); a.classList.remove('open'); askCb=null; if(c&&ok) c(hasIn?inp.value:true); }
$('.bkg-yes').addEventListener('click',function(){ askDone(true); });
$('.bkg-no').addEventListener('click',function(){ askDone(false); });
$('.bkg-askin').addEventListener('keydown',function(e){ e.stopPropagation(); if(e.isComposing||e.keyCode===229) return; if(e.key==='Enter') askDone(true); if(e.key==='Escape') askDone(false); });
var OPTS={
  pencil:[['one','單個'],['drag','連續拖曳']],
  eraser:[['one','單塊'],['group','整組'],['drag','連續拖曳']],
  paint:[['one','單塊'],['group','整組'],['same','取代同色']],
  clone:[['one','單塊'],['group','整組']],
  move:[['one','單塊'],['group','整組']],
  rotate:[['one','單塊'],['group','整組']],
  terrain:[['up','⬆ 升高'],['down','⬇ 降低'],['flat','▬ 整平']]
};
function renderOpts(){
  var el=$('.bkg-opts'); while(el.firstChild) el.removeChild(el.firstChild);
  if(S.walking||S.driving) return;
  var o=OPTS[S.tool]; if(!o) return;
  o.forEach(function(op){ var b=document.createElement('button'); b.textContent=op[1]; b.classList.toggle('on',S.opt[S.tool]===op[0]); b.onclick=function(){ S.opt[S.tool]=op[0]; if(S.tool==='clone') stamp=null; renderOpts(); snd('tick'); }; el.appendChild(b); });
  if(S.tool==='terrain'){ var sp=document.createElement('span'); sp.className='sep'; el.appendChild(sp); [[1,'筆刷 小'],[2,'中'],[3,'大']].forEach(function(bs){ var b=document.createElement('button'); b.textContent=bs[1]; b.classList.toggle('on',S.brush===bs[0]); b.onclick=function(){ S.brush=bs[0]; renderOpts(); }; el.appendChild(b); }); }
  if(S.tool==='clone'&&stamp){ var sc=document.createElement('button'); sc.textContent='\uD83D\uDD17 分享碼'; sc.onclick=function(){ shareStamp(); }; el.appendChild(sc); }
  if((S.tool==='clone'&&stamp)||(S.tool==='move'&&moving)){ var c=document.createElement('button'); c.textContent=S.tool==='clone'?'✖ 重新選取':'✖ 取消移動'; c.onclick=function(){ cancelPending(); }; el.appendChild(c); }
}
function setTool(t){
  if(t==='walk'){ if(S.driving) return; setWalking(!S.walking); return; }
  if(S.driving) return;
  if(S.walking) setWalking(false);
  if((moving||stamp)&&t!==S.tool) cancelPending();
  S.tool=t; $$('[data-tool]').forEach(function(b){ b.classList.toggle('on',b.dataset.tool===t); });
  hideHover(); renderOpts(); if(lastHover) updateHover(lastHover[0],lastHover[1]);
}
var thumbEl={};
function hex(c){ return '#'+('00000'+c.toString(16)).slice(-6); }
function buildPalette(){
  var tabs=$('.bkg-tabs');
  CATS.forEach(function(c){ var b=document.createElement('button'); b.textContent=c[1]; b.dataset.cat=c[0]; b.onclick=function(){ S.cat=c[0]; renderStrip(); }; tabs.appendChild(b); });
  var sw=$('.bkg-swatches');
  COLORS.forEach(function(c,i){ var e=document.createElement('div'); e.className='bkg-sw'; e.style.background=hex(c); e.onclick=function(){ S.color=i; refreshPalette(); if(S.tool!=='paint'&&S.tool!=='pencil') setTool('paint'); snd('tick'); }; sw.appendChild(e); });
  var tx=$('.bkg-texs');
  TEX.forEach(function(t,i){ var e=document.createElement('button'); e.textContent=t.n; e.onclick=function(){ S.tex=i; refreshPalette(); snd('tick'); }; tx.appendChild(e); });
  var stl=$('.bkg-styles');
  STYLES.forEach(function(s,i){ var b=document.createElement('button'); b.textContent=s.n; b.onclick=function(){ setStyle(i); snd('tick'); }; stl.appendChild(b); });
  DEFS.forEach(function(d){ var e=document.createElement('div'); e.className='bkg-piece'; e.title=d.n; var lab=document.createElement('i'); lab.textContent=d.n.replace(/^(積木|薄板|平板) /,''); e.appendChild(lab); e.onclick=function(){ selectType(d.id); if(S.tool!=='pencil') setTool('pencil'); snd('tick'); }; thumbEl[d.id]=e; });
  renderStrip(); refreshPalette();
}
function renderStrip(){
  $$('.bkg-tabs button').forEach(function(b){ b.classList.toggle('on',b.dataset.cat===S.cat); });
  var st=$('.bkg-strip'); while(st.firstChild) st.removeChild(st.firstChild);
  DEFS.forEach(function(d){ if(d.cat===S.cat&&!d.hidden) st.appendChild(thumbEl[d.id]); });
  st.scrollLeft=0;
}
function selectType(id,keepColor){
  var d=DEF[id]; S.type=id;
  if(!keepColor&&d.dc!==undefined){ S.color=d.dc; S.tex=d.dt||0; }
  if(d.cat!==S.cat){ S.cat=d.cat; renderStrip(); }
  refreshPalette(); if(lastHover) updateHover(lastHover[0],lastHover[1]);
}
function refreshPalette(){
  $$('.bkg-swatches .bkg-sw').forEach(function(e,i){ e.classList.toggle('on',i===S.color); });
  $$('.bkg-texs button').forEach(function(e,i){ e.classList.toggle('on',i===S.tex); });
  Object.keys(thumbEl).forEach(function(k){ thumbEl[k].classList.toggle('on',k===S.type); });
}
function makeThumbs(){
  var tr; try{ tr=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}); }catch(e){ return; }
  tr.setPixelRatio(1); tr.setSize(116,116);
  var ts=new T.Scene(); ts.add(new T.HemisphereLight(0xffffff,0x667788,0.85)); var dl=new T.DirectionalLight(0xffffff,0.75); dl.position.set(4,8,6); ts.add(dl);
  var tc=new T.PerspectiveCamera(28,1,0.1,400), i=0, dir=new V3(0.62,0.62,0.95).normalize();
  function step(){
    var t0=performance.now();
    while(i<DEFS.length&&performance.now()-t0<14){
      var d=DEFS[i++]; if(d.voxel){ thumbEl[d.id].style.backgroundImage='url('+iconURL('b'+d.voxel)+')'; continue; }
      var ci=d.dc!==undefined?d.dc:CATCOLOR[d.cat], g=buildObj(d.id,matsFor({t:d.id,c:ci,m:d.dt||0}),d.text?{txt:'ABC',c:ci}:null);
      ts.add(g); g.updateMatrixWorld(true);
      var bxx=new T.Box3().setFromObject(g), c=bxx.getCenter(new V3()), sz=bxx.getSize(new V3()).length();
      tc.position.copy(c).addScaledVector(dir,sz*1.75); tc.lookAt(c); tr.render(ts,tc);
      var du=tr.domElement.toDataURL(); (window.__thumbURL=window.__thumbURL||{})[d.id]=du; thumbEl[d.id].style.backgroundImage='url('+du+')';
      ts.remove(g);
    }
    if(i<DEFS.length) setTimeout(step,10); else { tr.dispose(); if(tr.forceContextLoss) tr.forceContextLoss(); Object.keys(iconCache).forEach(function(k){ if(ITEMS[k]&&ITEMS[k].piece) delete iconCache[k]; }); renderHotbar(); if(invOpen) renderInv(); }
  }
  step();
}
function renderSlots(){
  var el=$('.bkg-slots'); while(el.firstChild) el.removeChild(el.firstChild);
  for(var i=1;i<=4;i++)(function(i){
    var row=document.createElement('div'); row.className='bkg-slot'; var info=document.createElement('span'), meta=null;
    try{ meta=JSON.parse(localStorage.getItem(LS+'meta'+i)||'null'); }catch(e){ bkgErr(e,'v9_js7'); }
    info.textContent='欄位 '+i+'：'+(meta?((meta.m||'')+' '+meta.n+' 塊・'+meta.d):'（空）');
    var sv=document.createElement('button'); sv.textContent='儲存'; sv.onclick=function(){ try{ localStorage.setItem(LS+'slot'+i,snapshot()); var dt=new Date(); localStorage.setItem(LS+'meta'+i,JSON.stringify({n:pieces.size,m:S.mode==='survival'?'生存':'創造',d:(dt.getMonth()+1)+'/'+dt.getDate()+' '+dt.getHours()+':'+('0'+dt.getMinutes()).slice(-2)})); toast('已儲存到欄位 '+i); renderSlots(); }catch(e){ toast('儲存失敗（瀏覽器空間不足或被封鎖）'); } };
    var ld=document.createElement('button'); ld.textContent='讀取'; ld.onclick=function(){ var s=null; try{ s=localStorage.getItem(LS+'slot'+i); }catch(e){ bkgErr(e,'v9_js7'); } if(!s){ toast('這個欄位是空的'); return; } closeMenu(); safeLoad(s,'欄位 '+i,function(){ toast('已讀取欄位 '+i); },{noAsk:true,hist:true}); };
    row.appendChild(info); row.appendChild(sv); row.appendChild(ld); el.appendChild(row);
  })(i);
}
function closeMenu(){ $('.bkg-menu').classList.remove('open'); }
function download(name,url){ var a=document.createElement('a'); a.href=url; a.download=name; document.body.appendChild(a); a.click(); setTimeout(function(){ document.body.removeChild(a); },100); }
function toggleFull(){
  var fs=document.fullscreenElement||document.webkitFullscreenElement;
  if(fs){ (document.exitFullscreen||document.webkitExitFullscreen).call(document); return; }
  if(root.classList.contains('bkg-max')){ root.classList.remove('bkg-max'); document.body.style.overflow=''; return; }
  var rq=root.requestFullscreen||root.webkitRequestFullscreen;
  if(rq){ try{ var pr=rq.call(root); if(pr&&pr.then) pr.then(function(){ try{ if(screen.orientation&&screen.orientation.lock&&window.matchMedia('(pointer: coarse)').matches) screen.orientation.lock('landscape').catch(function(){}); }catch(e){ bkgErr(e,'v9_js7'); } }); if(pr&&pr.catch) pr.catch(function(){ root.classList.add('bkg-max'); document.body.style.overflow='hidden'; }); return; }catch(e){ bkgErr(e,'v9_js7'); } }
  root.classList.add('bkg-max'); document.body.style.overflow='hidden';
}
/* ================= v37 效能管理：統一畫質分級（極低／標準／高／自動）＋幀率上限＋粒子與遠處更新節流 =================
   - 分級只在切換時改設定（燈光數量固定），不會每格重新編譯著色器
   - 自動模式有遲滯：連續 5 秒偏慢才降級；連續 10 秒很順、且距上次調整超過 20 秒才升級；升級後 30 秒內又變慢，5 分鐘內不再升級
   - 舊的「畫質／光影／視野／自動效能」按鈕全部保留；手動按它們就改成「自訂」，不會被自動模式蓋掉 */
var TIERN=['極低','標準','高'], PERF={lf:0,tier:1,mode:'auto',lows:0,highs:0,lastChange:0,lastUp:0,lockUp:0,n:0,t:0,scale:1,applying:false};
function perfCap(){ if($('.bkg-start').style.display!=='none') return 12; return PERF.tier===0?30:(PERF.fpsCap||60); }
/* 回傳 true = 這一格跳過（沒有到下一格的時間） */
function perfSkip(now){ var cap=perfCap(); if(cap&&now-PERF.lf<1000/cap-2) return true; PERF.lf=now; return false; }
function tierApply(t,why){ PERF.applying=true; PERF.tier=t; var coarse=COARSE;
  if(t===0){ S.quality='low'; S.fx=0; VIEW_R=3; }
  else if(t===1){ S.quality='low'; S.fx=1; VIEW_R=coarse?3:4; }
  else { S.quality='high'; S.fx=coarse?2:3; VIEW_R=4; }
  try{ applyQuality(); }catch(e){ bkgErr(e,'tierApply'); }
  PERF.scale=1; var base=t===2?Math.min(window.devicePixelRatio||1,2):1; renderer.setPixelRatio(base*(t===0?0.75:1)); resize();
  scene.fog.far=VIEW_R*CH*VS*0.95;
  lightPool.forEach(function(l,i){ l.visible=t===0?false:(t===1?i<4:true); }); spotPool.forEach(function(s,i){ s.visible=t===0?false:(t===1?i<1:true); }); fxLight.visible=t>0;
  var db=$('[data-act=dist]'); if(db) db.textContent='\uD83D\uDD2D 視野：'+({3:'近',4:'中',6:'遠'})[VIEW_R];
  PERF.applying=false; tierLabel(); tierSave(); if(why) toast(why); }
function tierLabel(){ var b=$('[data-x=tier]'); if(b) b.textContent='\uD83C\uDF9A\uFE0F 畫質分級：'+(PERF.mode==='auto'?'自動（'+TIERN[PERF.tier]+'）':PERF.mode==='custom'?'自訂':TIERN[PERF.tier]); }
function tierSave(){ try{ localStorage.setItem(LS+'tier',JSON.stringify({mode:PERF.mode,tier:PERF.tier})); }catch(e){ bkgErr(e,'tierSave'); } }
function tierCycle(){ var order=['auto',0,1,2], cur=PERF.mode==='auto'?'auto':PERF.mode==='custom'?2:PERF.tier, i=(order.indexOf(cur)+1)%order.length, nx=order[i];
  if(nx==='auto'){ PERF.mode='auto'; S.auto=true; tierApply(COARSE?1:2,'\uD83C\uDF9A\uFE0F 自動畫質：會依照順暢度自動調整'); }
  else { PERF.mode='fixed'; S.auto=false; tierApply(nx,'\uD83C\uDF9A\uFE0F 畫質分級：'+TIERN[nx]+(nx===0?'（關陰影、降解析度、30 FPS、減少粒子）':nx===2?'（完整陰影與光影）':'')); }
  try{ saveSet(); }catch(e){ bkgErr(e,'tierCycle'); } }
/* 每 2.5 秒評估一次（取代舊版只會往下調的自動效能） */
perfTick=function(dt,now){ PERF.n++; PERF.t+=dt; if(PERF.t<2.5) return; root.classList.toggle('bkg-playing',$('.bkg-start').style.display==='none'); var fps=PERF.n/PERF.t; PERF.n=0; PERF.t=0; S.fps=fps;
  $('.bkg-perf').textContent=Math.round(fps)+' fps';
  if(PERF.mode!=='auto'||$('.bkg-start').style.display!=='none'||document.hidden) return;
  var cap=perfCap(); now=performance.now();
  if(fps<Math.min(24,cap*0.8)){ PERF.lows++; PERF.highs=0; } else if(fps>cap*0.92){ PERF.highs++; PERF.lows=0; } else { PERF.lows=0; PERF.highs=0; }
  if(PERF.lows>=2&&now-PERF.lastChange>8000){ PERF.lows=0;
    if(PERF.tier>0){ if(now-PERF.lastUp<30000) PERF.lockUp=now+300000; PERF.lastChange=now; tierApply(PERF.tier-1,'已自動調到「'+TIERN[PERF.tier-1]+'」畫質，讓遊戲更流暢'); }
    else if(PERF.scale>0.6){ PERF.scale=Math.max(0.6,PERF.scale-0.15); renderer.setPixelRatio(0.75*PERF.scale); resize(); PERF.lastChange=now; } }
  else if(PERF.highs>=4&&now-PERF.lastChange>20000&&now>PERF.lockUp){ PERF.highs=0;
    if(PERF.tier===0&&PERF.scale<1){ PERF.scale=Math.min(1,PERF.scale+0.15); renderer.setPixelRatio(0.75*PERF.scale); resize(); PERF.lastChange=now; }
    else if(PERF.tier<2&&!(COARSE&&PERF.tier>=1)){ PERF.lastChange=now; PERF.lastUp=now; tierApply(PERF.tier+1,'畫面很順，已自動提升到「'+TIERN[PERF.tier+1]+'」畫質'); } } };
/* 舊按鈕：手動調整就變成「自訂」 */
var _daP=doAct; doAct=function(a){ if(a==='quality'||a==='fx'||a==='dist'){ PERF.mode='custom'; S.auto=false; }
  var r=_daP(a); if(a==='auto'){ PERF.mode=S.auto?'auto':'custom'; } if(a==='quality'||a==='fx'){ PERF.tier=S.quality==='high'?2:S.fx===0?0:1; lightPool.forEach(function(l,i){ l.visible=S.fx===0?false:(S.fx===1?i<4:true); }); spotPool.forEach(function(s,i){ s.visible=S.fx===0?false:(S.fx===1?i<1:true); }); fxLight.visible=S.fx>0; }
  if(a==='quality'||a==='fx'||a==='dist'||a==='auto'){ tierSave(); tierLabel(); } return r; };
/* 粒子：極低畫質少 60%，並限制同時數量 */
var _puffP=puff; puff=function(x,y,z,col,sz,up){ if(PERF.tier===0&&Math.random()<0.6) return; if(puffs.length>(PERF.tier===0?40:160)) return; return _puffP(x,y,z,col,sz,up); };
/* 遠處動物：極低畫質時 70 格外每 3 格才更新一次（時間差會累積，不會變慢） */
var _auP=animalUpdate; animalUpdate=function(a,dt){ if(PERF.tier!==0) return _auP(a,dt); a._acc=(a._acc||0)+dt;
  var far=Math.abs(a.x-focus.x)>70||Math.abs(a.z-focus.z)>70; if(far&&((a._fc=(a._fc||0)+1)%3)) return; var d2=a._acc; a._acc=0; return _auP(a,Math.min(0.15,d2)); };
/* 復原紀錄：改以總大小限制（約 12M 字元），大世界不會吃光記憶體 */
var _phP=pushHist; pushHist=function(){ var r=_phP.apply(this,arguments); var tot=0; for(var i=hist.length-1;i>=0;i--){ tot+=hist[i].length; if(tot>12e6&&i>0){ hist.splice(0,i); break; } } return r; };
/* 初始化：沒有存過分級時，若玩家改過舊設定就沿用（自訂），否則用自動 */
var PERF_OLD=false; try{ PERF_OLD=localStorage.getItem(LS+'quality')!==null||localStorage.getItem(LS+'fx')!==null||localStorage.getItem(LS+'dist')!==null; }catch(e){ bkgErr(e,'tier init'); }
setTimeout(function(){ var sv=null, old=PERF_OLD; try{ sv=JSON.parse(localStorage.getItem(LS+'tier')||'null'); }catch(e){ bkgErr(e,'tier init'); }
  var g=$('[data-act=quality]'); if(g&&g.parentNode){ var b=document.createElement('button'); b.setAttribute('data-x','tier'); b.addEventListener('click',function(e){ e.stopPropagation(); tierCycle(); }); g.parentNode.insertBefore(b,g); }
  if(sv&&sv.mode){ PERF.mode=sv.mode; if(sv.mode==='custom'){ PERF.tier=S.quality==='high'?2:S.fx===0?0:1; lightPool.forEach(function(l,i){ l.visible=S.fx===0?false:(S.fx===1?i<4:true); }); spotPool.forEach(function(s,i){ s.visible=S.fx===0?false:(S.fx===1?i<1:true); }); tierLabel(); } else tierApply(sv.mode==='auto'?(sv.tier!==undefined?sv.tier:(COARSE?1:2)):sv.tier); }
  else if(old){ PERF.mode='custom'; PERF.tier=S.quality==='high'?2:S.fx===0?0:1; lightPool.forEach(function(l,i){ l.visible=S.fx===0?false:(S.fx===1?i<4:true); }); spotPool.forEach(function(s,i){ s.visible=S.fx===0?false:(S.fx===1?i<1:true); }); tierLabel(); }
  else { PERF.mode='auto'; tierApply(COARSE?1:2); }
  S.auto=PERF.mode==='auto'; },0);
/* ================= v37 存檔安全：先驗證、先備份，再取代世界；失敗自動還原 ================= */
var GAME_VER='v39';
/* 只有真正進入遊戲後才自動存檔：在開始畫面重新整理或切換分頁，不會用空世界覆蓋玩家的存檔 */
function gameOn(){ var st=$('.bkg-start'); return !!st&&st.style.display==='none'; }
SNAPX.push(function(o){ o.gv=GAME_VER; });
/* 名稱清理：去掉 HTML 符號與控制字元，限制長度 */
function cleanName(s,n){ return String(s===undefined||s===null?'':s).replace(/[<>&"'`\u0000-\u001f]/g,'').slice(0,n||24); }
/* ---- 錯誤紀錄：原本被靜默吞掉的錯誤，改成記在這裡（最多 60 筆），設定裡可查看 ---- */
var ERRLOG=[];
function bkgErr(e,where){ try{ var m=(e&&e.message)?e.message:String(e); if(/^(SecurityError|QuotaExceededError)/.test(e&&e.name||'')) m=e.name+': '+m;
  var last=ERRLOG[ERRLOG.length-1]; if(last&&last.m===m&&last.w===(where||'')){ last.n++; last.t=Date.now(); return; }
  ERRLOG.push({t:Date.now(),m:m.slice(0,240),w:where||'',n:1}); if(ERRLOG.length>60) ERRLOG.shift(); }catch(x){} }
window.addEventListener('error',function(ev){ if(ev&&ev.filename&&ev.filename.indexOf('three')>=0) return; bkgErr(ev.error||ev.message,'window'); });
window.addEventListener('unhandledrejection',function(ev){ bkgErr(ev.reason,'promise'); });

/* ---- 世界資料檢查：回傳 {ok, err, n 可用積木, bad 損壞列, unk 未知積木, gv 版本} ---- */
function worldCheck(src){ var d=src;
  if(typeof src==='string'){ try{ d=JSON.parse(src); }catch(e){ return {ok:false,err:'不是正確的 JSON 世界檔'}; } }
  if(!d||typeof d!=='object'||Array.isArray(d)) return {ok:false,err:'不是世界資料'};
  if(!Array.isArray(d.p)) return {ok:false,err:'缺少積木清單'};
  if(d.p.length>200000) return {ok:false,err:'積木數量超過 20 萬塊，可能是損壞的檔案'};
  var n=0,bad=0,unk=0; d.p.forEach(function(r){ if(!Array.isArray(r)||typeof r[0]!=='string'||!isFinite(r[1])||!isFinite(r[2])||!isFinite(r[3])){ bad++; return; } if(!DEF[r[0]]){ unk++; return; } n++; });
  if(d.a!==undefined&&!Array.isArray(d.a)) return {ok:false,err:'動物資料格式錯誤'};
  if(d.vl!==undefined&&d.vl!==null&&!Array.isArray(d.vl)) return {ok:false,err:'村民資料格式錯誤'};
  if(d.e!==undefined&&d.e!==null&&typeof d.e!=='object') return {ok:false,err:'地形資料格式錯誤'};
  if(d.mode!==undefined&&d.mode!=='creative'&&d.mode!=='survival') return {ok:false,err:'遊戲模式不明'};
  if(d.p.length&&!n) return {ok:false,err:'檔案裡的積木全部無法辨識'};
  return {ok:true,d:d,n:n,bad:bad,unk:unk,gv:d.gv||(d.v===3?'v36 或更早':'舊版作品'),mode:d.mode,animals:(d.a||[]).length}; }
/* 清理：移除損壞列與未知積木、清理名稱 */
function worldClean(d){ var o={}; for(var k in d) o[k]=d[k];
  o.p=d.p.filter(function(r){ return Array.isArray(r)&&typeof r[0]==='string'&&DEF[r[0]]&&isFinite(r[1])&&isFinite(r[2])&&isFinite(r[3]); });
  if(Array.isArray(d.a)) o.a=d.a.filter(function(a){ return Array.isArray(a)&&ANIM[a[0]]&&isFinite(a[1])&&isFinite(a[2])&&isFinite(a[3]); });
  if(Array.isArray(d.vl)) o.vl=d.vl.filter(function(v){ return Array.isArray(v)&&PROF[v[0]]; }).map(function(v){ var c=v.slice(); c[1]=cleanName(c[1],12); return c; });
  if(o.comp&&typeof o.comp==='object'){ o.comp=JSON.parse(JSON.stringify(o.comp)); o.comp.name=cleanName(o.comp.name,16); }
  if(o.mk&&!Array.isArray(o.mk)) delete o.mk; else if(o.mk) o.mk=o.mk.filter(function(m){ return m&&isFinite(m.x)&&isFinite(m.y)&&isFinite(m.z); }).map(function(m){ return {n:cleanName(m.n,20),x:+m.x,y:+m.y,z:+m.z}; });
  return o; }
/* ---- 備份：取代世界之前，把目前的世界存到備份欄位（不會被自動存檔覆蓋） ---- */
function worldBackup(why,snap){ try{ var s=snap||snapshot(); localStorage.setItem(LS+'bak',s); var dt=new Date();
    localStorage.setItem(LS+'bakmeta',JSON.stringify({why:why||'',n:pieces.size,t:dt.getTime()})); renderBak(); return true; }
  catch(e){ bkgErr(e,'worldBackup'); toast('⚠\uFE0F 儲存空間不足，無法建立備份；建議先用「匯出世界」另存一份'); return false; } }
function bakMeta(){ try{ return JSON.parse(localStorage.getItem(LS+'bakmeta')||'null'); }catch(e){ return null; } }
function fmtT(t){ var d=new Date(t); return (d.getMonth()+1)+'/'+d.getDate()+' '+d.getHours()+':'+('0'+d.getMinutes()).slice(-2); }
/* ---- 安全載入：檢查 → 預覽 → 備份 → 載入 → 失敗自動還原 ---- */
function safeLoad(src,label,after,opt){ opt=opt||{}; label=label||'資料';
  var c=worldCheck(src); if(!c.ok){ toast('❌ '+label+'無法載入：'+c.err+'。原本的世界沒有任何變動'); bkgErr(c.err,'safeLoad '+label); return false; }
  var go=function(){
    if(S.driving){ try{ exitVehicle(); }catch(e){ bkgErr(e,'safeLoad exit'); } }
    var keep=null; try{ keep=snapshot(); }catch(e){ bkgErr(e,'safeLoad snapshot'); }
    if(!opt.noBackup&&keep) worldBackup(label+'前',keep);
    var ok=false; try{ ok=loadData(worldClean(c.d)); }catch(e){ bkgErr(e,'safeLoad '+label); ok=false; }
    if(!ok){ if(keep){ try{ loadData(keep); }catch(e2){ bkgErr(e2,'safeLoad rollback'); } } toast('❌ '+label+'載入失敗，已自動還原成原本的世界'); return; }
    if(opt.hist&&keep){ hist.push(keep); if(hist.length>60) hist.shift(); redo=[]; refreshUndo(); }
    if(c.bad||c.unk) setTimeout(function(){ toast('⚠\uFE0F 已略過 '+(c.bad+c.unk)+' 筆無法辨識的資料（'+c.n+' 塊積木正常載入）'); },2400);
    if(after) after(c); };
  if(opt.noAsk) go();
  else ask(label+'\n版本：'+c.gv+'　模式：'+(c.mode==='survival'?'生存':'創造')+'\n積木 '+c.n+' 塊'+(c.animals?'、動物 '+c.animals+' 隻':'')+(c.bad||c.unk?'\n（有 '+(c.bad+c.unk)+' 筆無法辨識，會略過）':'')+'\n\n會取代目前的世界，目前的世界會先備份，之後可以還原。確定載入嗎？',function(){ go(); });
  return true; }
/* ---- 選單：還原備份、錯誤紀錄 ---- */
function renderBak(){ var b=$('[data-x=restorebak]'); if(!b) return; var m=bakMeta(); b.disabled=!m; b.textContent=m?('↩\uFE0F 還原備份（'+fmtT(m.t)+'・'+m.n+' 塊）'):'↩\uFE0F 還原備份（尚無）'; }
function restoreBak(){ var s=null; try{ s=localStorage.getItem(LS+'bak'); }catch(e){} var m=bakMeta(); if(!s){ toast('目前沒有備份'); return; }
  closeMenu(); safeLoad(s,'備份（'+(m?m.why+'・'+fmtT(m.t):'')+'）',function(){ hist=[]; redo=[]; refreshUndo(); toast('✅ 已還原備份；剛剛的世界也存成新的備份了'); }); }
function openErrLog(){ var L=ERRLOG.slice().reverse(); ask(L.length?('最近的錯誤紀錄（'+L.length+' 筆，最新在上）：\n\n'+L.slice(0,15).map(function(e){ return fmtT(e.t)+(e.n>1?' ×'+e.n:'')+' ['+e.w+'] '+e.m; }).join('\n')):'目前沒有錯誤紀錄 \uD83D\uDC4D',function(){}); }
(function(){ var g=$('[data-act=import]'); if(!g) return; var par=g.parentNode;
  var rb=document.createElement('button'); rb.setAttribute('data-x','restorebak'); rb.addEventListener('click',restoreBak); par.insertBefore(rb,g.nextSibling);
  var eb=document.createElement('button'); eb.setAttribute('data-x','errlog'); eb.textContent='\uD83E\uDDFE 錯誤紀錄'; eb.addEventListener('click',openErrLog); par.appendChild(eb);
  renderBak(); })();

/* ================= v38 車輛：膠輪壓路機、刨除機輸送帶連續裝車 ================= */
(function(){ var E38={ proller:function(){ var b=TB(); b.add('TPROLL',0,0,0,0,7,0); return {p:b.L,a:[]}; },
    roadcrew:function(){ var b=TB(); b.add('TMILL',0,0,0,0,15,0); b.add('TROLLER',8,0,-14,0,7,0); b.add('TPROLL',16,0,-14,0,7,0); return {p:b.L,a:[]}; } };
  Object.keys(E38).forEach(function(k){ TPL['g_'+k]=E38[k]; MORE_GAL[k]=E38[k]; });
  KITS.proller=function(){ return E38.proller().p; };
  GALLERY.splice(7,0,['道路刨鋪壓（v38）',[['g_mill','瀝青刨除機','四履帶升降支腿、長輸送帶直接裝車'],['g_roller','雙鋼輪壓路機','前後鋼輪、中央鉸接、護頂架'],['g_proller','膠輪壓路機','前 4 後 5 光面膠輪，揉壓柏油面層'],['g_roadcrew','刨鋪壓車隊','刨除機＋鋼輪＋膠輪壓路機']]]);
  IT('kit_proller','膠輪壓路機',{kit:'proller',stack:1}); RECIPES.push(R_('kit_proller',1,[['iron',16],['b13',2]],18,'交通'));
  if(typeof VNAME==='object'){ VNAME.g_proller='膠輪壓路機'; }
  try{ if(CAREERS&&CAREERS.road&&CAREERS.road.veh.indexOf('g_proller')<0) CAREERS.road.veh.push('g_proller'); }catch(e){ bkgErr(e,'v38veh'); } })();
/* 膠輪壓路機沿用鋼輪壓路機的壓實邏輯 */
var _vehItem38=vehItem; vehItem=function(t){ var r=_vehItem38(t); if(!r&&t==='TROLLER') r=_vehItem38('TPROLL'); return r; };
/* 刨除機：輸送帶出口在前上方；出口下方有傾卸車就連續裝車（像真的刨除機邊刨邊裝） */
function millTip(it){ return vehLocalToWorld(it,0,5.6,10.1).clone(); }
function millTruck(tip){ var tgt=null, bd=7; pieces.forEach(function(p){ var d=DEF[p.t]; if(!d||!/^TDUMP/.test(p.t)) return; var dm=dims(d,p.r), dd=Math.hypot(p.x+dm[0]/2-tip.x,p.z+dm[1]/2-tip.z); if(dd<bd){ bd=dd; tgt=p; } }); return tgt; }
var _millWork38=millWork; millWork=function(dt,it){ _millWork38(dt,it); var e=engEx(it); if(!e.on||!(e.load>0)) return; e._ct=(e._ct||0)-dt; if(e._ct>0) return; e._ct=0.8;
  veh.g.updateMatrixWorld(true); var tip=millTip(it), tr=millTruck(tip); if(!tr) return; var n=Math.min(e.load,12), x=tr.ex||(tr.ex={}); x.mill=(x.mill||0)+n; e.load-=n; e._full=0;
  puff(tip.x,tip.y-0.5,tip.z,0x555555,0.5,1.4); if(!e._told){ e._told=1; toast('⛏ 輸送帶正在把刨料直接裝進前方的傾卸車'); } };
millUnload=function(it){ var e=engEx(it), n=e.load||0; if(!n){ toast('⛏ 輸送帶上沒有刨料'); return; } veh.g.updateMatrixWorld(true);
  var tip=millTip(it), tgt=millTruck(tip);
  if(tgt){ var x=tgt.ex||(tgt.ex={}); x.mill=(x.mill||0)+n; toast('⛏ 已把 '+n+' 格刨料卸進傾卸車斗（車斗累計 '+x.mill+'）'); }
  else { for(var i=0;i<Math.min(n,18);i++) blockBody(8,tip.x+(Math.random()-.5)*2,tip.y,tip.z+(Math.random()-.5)*2,new V3(0,-1,0)); toast('⛏ 刨料倒在輸送帶前方地上（'+n+' 格）'); }
  e.load=0; e._full=0; snd('break'); changed(); };
