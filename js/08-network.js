/* 積木創作家 3D 模組 08-network：多人聯機 */
/* ================= 多人遊戲（PeerJS）：房間、玩家可見、世界同步 =================
   架構：房主是「世界的權威」。
   - 加入時，房主把目前整個世界（地形改動、放置的積木、時間、村莊狀態…）打包給新玩家（snapshot，不含玩家個人資料）
   - 之後每個玩家的「方塊改動」與「放置／拆除積木」會打包成小批次（每 0.1 秒一次）送出
     · 房客 → 房主，房主套用後轉發給其他人
     · 房主 → 全部房客
   - 玩家位置、朝向、模式（走路／開車／建造）每 0.1 秒同步一次
   - 只支援「沙盒無限建造模式」聯機。載具、火車、飛散碎片由「擁有者」運算後廣播；動物、村民、車流、火、天氣、時間、天災、工廠、公司由房主運算後廣播（見 w_net2.part）
   - 加入前會把自己的世界備份到 LS+'netbak'，離開房間後可以還原 */
var NET={peer:null,host:false,code:'',conn:null,conns:{},remotes:{},myId:'',name:'',maxP:4,cnt:0,box:null,status:'',loading:null,roomHost:'',vm:new Map(),pops:[],seq:0,ack:0,lc:new Map(),tk:0,clkOff:0};
var netSeedNext=0, netApplying=0, NET_PREFIX='bkgw-', NET_SRC='https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js', NET_CH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function netCode(){ var s=''; for(var i=0;i<6;i++) s+=NET_CH[Math.floor(Math.random()*NET_CH.length)]; return s; }
function netEsc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function netPeerOpts(){ var o={debug:0}; if(window.__NETCFG) for(var k in window.__NETCFG) o[k]=window.__NETCFG[k]; return o; }
function netOn(){ return !!(NET.peer&&(NET.host||NET.conn)); }
function netLoad(cb){ if(window.Peer) return cb(); if(NET.loading){ NET.loading.push(cb); return; } NET.loading=[cb];
  var s=document.createElement('script'); s.src=NET_SRC; s.onload=function(){ var q=NET.loading; NET.loading=null; q.forEach(function(f){ f(); }); };
  s.onerror=function(){ NET.loading=null; netSet('無法載入聯機元件，請檢查網路'); netRender(); }; document.head.appendChild(s); }
function netSet(msg){ NET.status=msg; toast(msg); }
function netNameNew(){ return '玩家'+(Math.floor(Math.random()*90)+10); }
function netPlayers(){ var n=[{id:'me',name:NET.name+(NET.host?'（房主，我）':'（我）')}]; Object.keys(NET.remotes).forEach(function(id){ n.push({id:id,name:NET.remotes[id].name}); }); return n; }
function netSend(conn,msg){ try{ if(conn&&conn.open) conn.send(msg); }catch(e){ bkgErr(e,'w_net'); } }
function netBroadcast(msg,except){ Object.keys(NET.conns).forEach(function(id){ if(id!==except) netSend(NET.conns[id],msg); }); }
function netRoster(){ var o={}; Object.keys(NET.remotes).forEach(function(id){ o[id]=NET.remotes[id].name; }); return o; }

/* ---- 世界改動：蒐集、套用 ---- */
function netPieceData(p){ return {t:p.t,x:p.x,y:p.y,z:p.z,r:p.r,c:p.c,m:p.m,txt:p.txt,ex:p.ex?JSON.parse(JSON.stringify(p.ex)):undefined,on:p.on,vhp:p.vhp}; }
/* 衝突處理：房主決定先後順序。房客每批改動帶序號 s；房主套用後把批次（含 o=來源、s）轉發給「所有人」（包含原送出者），
   原送出者收到自己的回音就知道房主已確認；在確認前，別人對同一格的改動先略過（因為房主最後會以這位房客的改動為準），
   房主放不下的積木會回送修正（拆掉房客那塊、補上房主那邊實際存在的積木），所以最後每台電腦都和房主一致。 */
var NET_AMB={aa:1,ra:1,ig:1,ex:1,av:1,cmp:1,dis:1,env:1};
function netCellKey(op){ return op[0]==='ap'?'p'+op[1].t+'@'+op[1].x+','+op[1].y+','+op[1].z:op[0]==='rp'?'p'+op[1]+'@'+op[2]+','+op[3]+','+op[4]:null; }
function netFlush(){ if(!netOn()||(!NET.vm.size&&!NET.pops.length)) return; var v=[]; NET.vm.forEach(function(a){ v.push(a); }); var msg={k:'b',v:v,p:NET.pops}; NET.vm.clear(); NET.pops=[];
  if(NET.host){ msg.o='host'; netBroadcast(msg); return; }
  var s=msg.s=++NET.seq; v.forEach(function(a){ NET.lc.set('v'+a[0]+','+a[1]+','+a[2],s); }); msg.p.forEach(function(op){ var c=netCellKey(op); if(c) NET.lc.set(c,s); });
  netSend(NET.conn,msg); }
function netSkip(c){ if(NET.host||!c) return false; var s=NET.lc.get(c); return s!==undefined&&s>NET.ack; }
function netApplyOps(m,want){ var fixes=[]; netApplying++; try{
  (m.v||[]).forEach(function(a){ if(!m.fix&&netSkip('v'+a[0]+','+a[1]+','+a[2])) return; setVoxel(a[0],a[1],a[2],a[3]); });
  (m.p||[]).forEach(function(op){ if(NET_AMB[op[0]]) return; if(!m.fix&&netSkip(netCellKey(op))) return;
    if(op[0]==='ap'){ var d=op[1]; if(!DEF[d.t]) return; var ok=false; pieces.forEach(function(q){ if(q.t===d.t&&q.x===d.x&&q.y===d.y&&q.z===d.z) ok=true; });
      if(!ok){ var r=addPiece(Object.assign({},d)); if(!r&&want){ fixes.push(['rp',d.t,d.x,d.y,d.z]); pieces.forEach(function(q){ if(Math.abs(q.x-d.x)<=10&&Math.abs(q.z-d.z)<=10&&Math.abs(q.y-d.y)<=12) fixes.push(['ap',netPieceData(q)]); }); } } }
    else if(op[0]==='rp'){ var hit=null; pieces.forEach(function(q){ if(!hit&&q.t===op[1]&&q.x===op[2]&&q.y===op[3]&&q.z===op[4]) hit=q; }); if(hit) removePiece(hit.id); }
  });
  if(typeof changed==='function') changed(); } finally{ netApplying--; } return fixes; }
var _svN=setVoxel; setVoxel=function(vx,vy,vz,t){ _svN(vx,vy,vz,t); if(!netApplying&&netOn()) NET.vm.set(vx+','+vy+','+vz,[vx,vy,vz,t]); };
var _apN=addPiece; addPiece=function(p,silent){ var r=_apN(p,silent); if(r&&!netApplying&&netOn()) NET.pops.push(['ap',netPieceData(p)]); return r; };
var _rpaN=repaint; repaint=function(p){ _rpaN(p); if(p&&!netApplying&&netOn()){ NET.pops.push(['rp',p.t,p.x,p.y,p.z]); NET.pops.push(['ap',netPieceData(p)]); } };
var _rpN=removePiece; removePiece=function(id,silent){ var q=_rpN(id,silent); if(q&&!netApplying&&netOn()) NET.pops.push(['rp',q.t,q.x,q.y,q.z]); return q; };
var _nwN=newWorld; newWorld=function(mode){ if(netOn()&&!netApplying){ toast('聯機中不能換新世界，請先離開房間'); return; } return _nwN(mode); };
var _ldN=loadData; loadData=function(str){ if(netOn()&&!netApplying){ toast('聯機中不能載入存檔，請先離開房間'); return false; } return _ldN(str); };

/* ---- 房間的網路訊息 ---- */
function netOnHostMsg(id,m){
  if(!m||typeof m!=='object') return;
  if(m.k==='hi'){ if(Object.keys(NET.conns).length+1>=NET.maxP){ netSend(NET.conns[id],{k:'full'}); return; }
    NET.remotes[id]={name:String(m.name||'旅人').slice(0,12),g:null,body:null,lb:null,tgt:null,yaw:0,m:0,seen:Date.now()};
    netAddRemote(id,NET.remotes[id].name);
    netSend(NET.conns[id],{k:'welcome',id:id,host:NET.name,roster:netRoster(),world:snapshot(false)});
    netBroadcast({k:'join',id:id,name:NET.remotes[id].name},id); netSet('\uD83D\uDC4B '+NET.remotes[id].name+' 加入了房間'); netRender(); return; }
  if(m.k==='bye'){ netDropRemote(id); return; }
  if(m.k==="b"){ if(!NET.conns[id]) return; netFlush();
    var cell=[], amb=[]; (m.p||[]).forEach(function(op){ (NET_AMB[op[0]]?amb:cell).push(op); });
    var fixes=netApplyOps({v:m.v,p:cell},true);
    netBroadcast({k:'b',v:m.v||[],p:cell,o:id,s:m.s});
    if(fixes.length) netSend(NET.conns[id],{k:'b',fix:1,p:fixes});
    amb.forEach(function(op){ try{ netAmbOp(id,op); }catch(e){ bkgErr(e,'w_net'); } }); return; }
  if(m.k==='p'){ var r=NET.remotes[id]; if(!r) return; netApplyPos(id,m); netBroadcast(Object.assign({},m,{id:id}),id); return; }
  netMsg2(id,m);
}
function netDropRemote(id){ var br=NET.remotes[id]; if(!br) return; netBroadcast({k:'leave',id:id},id); netRemoveRemote(id); netSet('\uD83D\uDC4B '+br.name+' 離開了房間'); netRender(); }
function netOnGuestMsg(m){
  if(!m||typeof m!=='object') return;
  if(m.k==='welcome'){ NET.myId=m.id; NET.roomHost=m.host;
    netApplying++; try{ _ldN(m.world); } catch(e){ toast('世界載入失敗'); } finally{ netApplying--; }
    var sp=findSpawn(); cam.target.copy(sp); if(S.walking) spawnHeroAt(sp.x,sp.z);
    netAddRemote('host',m.host); Object.keys(m.roster||{}).forEach(function(id){ if(id!==NET.myId) netAddRemote(id,m.roster[id]); });
    netSet('✅ 已加入房間：世界已和房主同步'); netRender(); return; }
  if(m.k==='full'){ netSet('房間已滿（最多 '+NET.maxP+' 人）'); netLeave(false); return; }
  if(m.k==='join'){ netAddRemote(m.id,m.name); netSet('\uD83D\uDC4B '+m.name+' 加入了房間'); netRender(); return; }
  if(m.k==='leave'){ var r=NET.remotes[m.id]; netSet('\uD83D\uDC4B '+(r?r.name:'玩家')+' 離開了房間'); netRemoveRemote(m.id); netRender(); return; }
  if(m.k==='b'){ if(m.o&&m.o===NET.myId){ NET.ack=Math.max(NET.ack,m.s||0); return; } netApplyOps(m); return; }
  if(m.k==='p'){ if(!NET.remotes[m.id]) netAddRemote(m.id,'玩家'); netApplyPos(m.id,m); return; }
  netMsg2('host',m);
}

/* ---- 其他玩家的角色（角色＋名字） ---- */
function netLabel(name){ var c=document.createElement('canvas'); c.width=256; c.height=64; var x=c.getContext('2d'); x.fillStyle='rgba(0,0,0,0.55)'; x.fillRect(0,8,256,48); x.fillStyle='#fff'; x.font='bold 30px sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(String(name).slice(0,8),128,33);
  var sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false,transparent:true})); sp.scale.set(4.2,1.05,1); sp.renderOrder=20; return sp; }
function netAddRemote(id,name){ var r=NET.remotes[id]; if(!r){ r=NET.remotes[id]={name:name||'玩家',g:null,body:null,lb:null,tgt:null,yaw:0,m:0,seen:Date.now()}; } if(r.g) return;
  var g=new T.Group(); var body=buildHero(0); g.add(body); var lb=netLabel(r.name); lb.position.y=6.2; g.add(lb); scene.add(g);
  r.g=g; r.body=body; r.lb=lb; r.tgt={x:cam.target.x,y:cam.target.y,z:cam.target.z}; g.position.copy(r.tgt); }
function netRemoveRemote(id){ var r=NET.remotes[id]; if(!r) return; if(r.g) scene.remove(r.g); netRemoteGone(r); delete NET.remotes[id]; }
function netApplyPos(id,m){ var r=NET.remotes[id]; if(!r) return; if(m.n) r.name=String(m.n).slice(0,12); if(r.lb&&m.n&&!r.named){ r.named=1; } r.tgt={x:+m.x||0,y:+m.y||0,z:+m.z||0}; r.yaw=+m.yaw||0; r.m=m.m|0; r.seen=Date.now(); netPos2(r,m); }
function netUpdate(dt){ if(!NET.peer) return;
  Object.keys(NET.remotes).forEach(function(id){ var r=NET.remotes[id]; if(!r.g||!r.tgt) return; var k=Math.min(1,dt*10);
    r.g.position.x+=(r.tgt.x-r.g.position.x)*k; r.g.position.y+=(r.tgt.y-r.g.position.y)*k; r.g.position.z+=(r.tgt.z-r.g.position.z)*k;
    var dy=((r.yaw-r.body.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI; r.body.rotation.y+=dy*k;
    r.body.visible=r.m!==1&&r.m!==3; r.lb.visible=true; r.lb.position.y=r.m===1?3.4:6.2; }); netUpdate2(dt); }
/* 網路計時器：不依賴畫面更新，背景分頁也會持續送資料 */
function netTick(){ if(!netOn()) return;
  var m=netMyPose(); if(NET.host) m.id='host', netBroadcast(m); else netSend(NET.conn,m);
  netFlush(); try{ netTick2(); }catch(e){ if(!NET.err2){ NET.err2=1; console.warn('netTick2',e); } }
  if(NET.host){ var now=Date.now(); Object.keys(NET.remotes).forEach(function(id){ var r=NET.remotes[id]; var c=NET.conns[id], gone=!c||!c.open; if(gone&&now-r.seen>15000||now-r.seen>180000) netDropRemote(id); else if(r.body) r.idle=now-r.seen>8000; }); } }
setInterval(netTick,100);
function netMyPose(){ var nm=NET.name||'';
  var m;
  if(S.driving&&veh&&veh.g) m={k:'p',n:nm,x:veh.g.position.x,y:veh.g.position.y+1.5,z:veh.g.position.z,yaw:veh.yaw||0,m:1};
  else if(TRIDE&&hero.obj) m={k:'p',n:nm,x:hero.pos.x,y:hero.pos.y,z:hero.pos.z,yaw:hero.yaw||0,m:3};
  else if(S.walking&&hero.obj) m={k:'p',n:nm,x:hero.obj.position.x,y:hero.obj.position.y,z:hero.obj.position.z,yaw:hero.yaw||0,m:0};
  else m={k:'p',n:nm,x:cam.target.x,y:cam.target.y,z:cam.target.z,yaw:cam.theta||0,m:2};
  return netPose2(m); }
var _wuN=workUpdate; workUpdate=function(dt){ _wuN(dt); netUpdate(dt); };

/* ---- 建立 / 加入 / 離開 ---- */
function netCreate(){ if(NET.peer){ toast('你已經在房間裡了'); return; } if(S.mode!=='creative'){ toast('聯機目前只支援沙盒無限建造模式，請先切換成沙盒無限建造模式'); return; }
  netLoad(function(){ NET.name=NET.name||netNameNew(); NET.host=true; netStartHost(0); }); }
function netStartHost(tries){ var code=netCode(), p=new Peer(NET_PREFIX+code,netPeerOpts()); netKeep42(p);
  p.on('open',function(){ if(NET.peer===p){ netSet('\uD83D\uDD04 已重新連上配對伺服器，房間代碼不變：'+code); netRender(); return; } NET.peer=p; NET.code=code; NET.myId='host'; NET.conns={}; NET.remotes={}; NET.vm.clear(); NET.pops=[]; netSet('\uD83C\uDFE0 房間已建立：代碼 '+code); netRender(); });
  p.on('connection',function(conn){ var id='g'+(++NET.cnt); conn.on('open',function(){ NET.conns[id]=conn; }); conn.on('data',function(m){ netOnHostMsg(id,m); }); conn.on('close',function(){ delete NET.conns[id]; if(NET.remotes[id]) netDropRemote(id); }); conn.on('error',function(){}); });
  p.on('error',function(e){ if(e&&e.type==='unavailable-id'&&tries<5){ p.destroy(); netStartHost(tries+1); return; } if(NET.peer===p&&e&&/network|disconnected|server-error|socket/.test(e.type)){ netSet('⚠ 和配對伺服器暫時斷線，正在重新連線…（已在房間裡的玩家不受影響）'); return; } netSet('聯機失敗：'+(e&&e.type||'未知錯誤')); netLeave(false); }); }
function netJoin(code){ code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,''); if(code.length!==6){ toast('房間代碼是 6 碼'); return; } if(NET.peer){ toast('你已經在房間裡了'); return; }
  if(S.mode!=='creative'){ toast('聯機目前只支援沙盒無限建造模式，請先切換成沙盒無限建造模式'); return; }
  if(!localStorage.getItem(LS+'netbak')){ try{ localStorage.setItem(LS+'netbak',snapshot()); }catch(e){ try{ if(typeof slotCur==='function'&&slotCur()){ slotSync(); localStorage.setItem(LS+'netbak','slot:'+slotCur()); } else { toast('自己的世界太大，無法備份，已取消加入'); return; } }catch(e2){ toast('自己的世界太大，無法備份，已取消加入'); return; } } }
  netLoad(function(){ NET.name=NET.name||netNameNew(); NET.host=false; netSet('連線中…');
    var p=new Peer(netPeerOpts());
    netKeep42(p); p.on('open',function(){ if(NET.peer===p) return; NET.peer=p; var c=p.connect(NET_PREFIX+code,{reliable:true}); NET.conn=c; netWatch42(c,p,code); NET.vm.clear(); NET.pops=[];
      c.on('open',function(){ netSend(c,{k:'hi',name:NET.name}); });
      c.on('data',netOnGuestMsg); c.on('close',function(){ if(NET.conn===c){ netSet('房主離開了，房間結束'); netLeave(false); } }); c.on('error',function(){}); });
    p.on('error',function(e){ var t=e&&e.type; if(t==='disconnected'||t==='network'&&NET.conn&&NET.conn.open) return; netSet(t==='peer-unavailable'?'找不到這個房間代碼（房主的畫面如果切到背景或螢幕關閉，房間會暫時消失，請房主回到遊戲畫面再試）':'連線失敗：'+(t||'未知錯誤')); netLeave(false); if(t!=='peer-unavailable') netHelp42(t); }); }); }
function netLeave(restore){ if(NET.peer){ var pp=NET.peer; if(!NET.host&&NET.conn) netSend(NET.conn,{k:'bye'}); setTimeout(function(){ try{ pp.destroy(); }catch(e){ bkgErr(e,'w_net'); } },200); }
  NET.peer=null; NET.conn=null; NET.conns={}; NET.host=false; NET.code=''; NET.roomHost=''; NET.myId=''; NET.vm.clear(); NET.pops=[];
  Object.keys(NET.remotes).forEach(netRemoveRemote); NET.remotes={}; NET.seq=0; NET.ack=0; NET.lc.clear(); try{ netCleanup2(); }catch(e){ bkgErr(e,'w_net'); }
  if(restore) netRestore(); netRender(); }
function netRestore(){ var s=localStorage.getItem(LS+'netbak'); if(!s){ toast('沒有可以還原的備份'); return; } if(s.indexOf('slot:')===0){ slotGet(s.slice(5)).then(function(w){ if(!w){ toast('找不到備份的世界存檔'); return; } netApplying++; try{ _ldN(w); localStorage.removeItem(LS+'netbak'); toast('✅ 已還原你自己的世界'); }catch(e){ toast('還原失敗'); } finally{ netApplying--; } netRender(); }); return; } netApplying++; try{ _ldN(s); localStorage.removeItem(LS+'netbak'); toast('✅ 已還原你自己的世界'); }catch(e){ toast('還原失敗'); } finally{ netApplying--; } netRender(); }

/* ---- 面板 ---- */
function netOpen(){ if(!NET.box){ var b=document.createElement('div'); b.id='bkg-netbox'; b.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9999;background:rgba(20,26,44,0.96);color:#fff;border-radius:14px;padding:16px 18px;min-width:260px;max-width:90vw;font:14px/1.5 sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.5);display:none';
    b.addEventListener('pointerdown',function(e){ e.stopPropagation(); },true);
    (root||document.body).appendChild(b); NET.box=b; }
  NET.box.style.display='block'; netRender(); }
function netClose(){ if(NET.box) NET.box.style.display='none'; }
function netRender(){ var b=NET.box; if(!b||b.style.display==='none') return; var h='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b style="font-size:16px">\uD83D\uDC65 多人遊戲</b><button data-x="close" style="background:none;border:0;color:#fff;font-size:18px;cursor:pointer">✕</button></div>';
  if(!NET.peer){ h+=(localStorage.getItem(LS+'netbak')?'<button data-x="restore" style="width:100%;padding:6px;border-radius:8px;border:0;background:#555;color:#fff;cursor:pointer;margin-bottom:10px">↩ 還原我離開前的世界</button>':'')+'<div style="margin-bottom:10px;opacity:.85">建立房間後把代碼給朋友，朋友輸入代碼就能一起玩（最多 '+NET.maxP+' 人，僅限沙盒無限建造模式）。</div>'+
    '<button data-x="create" style="width:100%;padding:8px;border-radius:8px;border:0;background:#2f7bff;color:#fff;font-size:15px;cursor:pointer;margin-bottom:12px">\uD83C\uDFE0 建立房間</button>'+
    '<div style="display:flex;gap:6px"><input data-x="code" maxlength="6" placeholder="房間代碼" style="flex:1;padding:7px;border-radius:8px;border:0;text-transform:uppercase;font-size:15px"><button data-x="join" style="padding:7px 12px;border-radius:8px;border:0;background:#20b070;color:#fff;cursor:pointer">加入</button></div>'+
    '<div style="margin-top:10px;font-size:12px;opacity:.7">加入房間會換成房主目前的世界；你原本的世界會先備份，離開後可以還原。</div>';
  } else {
    var list=netPlayers(); h+='<div style="margin-bottom:6px">'+(NET.host?'你是房主':'已加入房間')+'</div>';
    if(NET.host) h+='<div style="font-size:22px;letter-spacing:4px;font-weight:bold;margin:6px 0">'+netEsc(NET.code)+'</div><button data-x="copy" style="padding:5px 10px;border-radius:8px;border:0;cursor:pointer;margin-bottom:8px">\uD83D\uDCCB 複製代碼</button>';
    h+='<div style="margin:6px 0 4px">玩家（'+list.length+'／'+NET.maxP+'）：</div><ul style="margin:0 0 10px;padding-left:18px">'+list.map(function(p){ return '<li>'+netEsc(p.name)+'</li>'; }).join('')+'</ul>';
    h+='<button data-x="leave" style="width:100%;padding:7px;border-radius:8px;border:0;background:#c43a3a;color:#fff;cursor:pointer;margin-bottom:6px">離開房間</button>';
    if(!NET.host) h+='<button data-x="restore" style="width:100%;padding:7px;border-radius:8px;border:0;background:#555;color:#fff;cursor:pointer">離開並還原我的世界</button>'; }
  if(NET.status) h+='<div style="margin-top:10px;font-size:12px;opacity:.8">'+netEsc(NET.status)+'</div>';
  b.innerHTML=h;
  b.querySelectorAll('[data-x]').forEach(function(el){ var k=el.getAttribute('data-x');
    if(k==='close') el.onclick=netClose;
    if(k==='create') el.onclick=netCreate;
    if(k==='join') el.onclick=function(){ netJoin(b.querySelector('[data-x=code]').value); };
    if(k==='copy') el.onclick=function(){ try{ navigator.clipboard.writeText(NET.code); toast('已複製代碼 '+NET.code); }catch(e){ toast('代碼：'+NET.code); } };
    if(k==='leave') el.onclick=function(){ netLeave(false); toast('已離開房間'); };
    if(k==='restore') el.onclick=function(){ if(NET.peer) netLeave(true); else netRestore(); }; });
  var ci=b.querySelector('[data-x=code]'); if(ci){ ci.addEventListener('keydown',function(e){ e.stopPropagation(); if(e.isComposing||e.keyCode===229) return; if(e.key==='Enter') netJoin(ci.value); }); ci.addEventListener('keyup',function(e){ e.stopPropagation(); }); ci.addEventListener('focus',function(){ for(var k in keys) keys[k]=false; }); }
}
/* 在「☰ 選單」的第一個按鈕群加入入口 */
(function(){ var g=root.querySelector('.bkg-grid2'); if(!g) return; var nb=document.createElement('button'); nb.textContent='\uD83D\uDC65 多人遊戲'; nb.title='多人遊戲：建立或加入房間'; nb.onclick=function(){ netOpen(); }; g.appendChild(nb); })();
/* ================= v35 聯機第 3 階段：載具、火車、碎片、動物、村民、車流、火、天氣、時間、天災、工廠、公司 =================
   兩種權威：
   1) 擁有者權威：自己開的車、自己召喚的火車、自己炸飛的碎片 → 自己運算，跟著位置訊息（每 0.1 秒）廣播，別人看到一模一樣的複本
   2) 整個世界由房主運算：房主會在「每一位玩家」身邊載入地形、生成並運算動物、村民、店員、交通車流、海洋生物、火、作物、
      結構崩塌、電路；天氣、時間、季節、天災、工廠、公司也只在房主運算。結果每 0.2～1 秒廣播給所有人。
      房客的電腦完全不自己運算這些東西，只顯示房主的結果；房客的操作（放動物、點火、滅火、改天氣、召喚村民、觸發天災、
      開公司、雇員工）都送給房主執行。所以不管玩家走到哪裡，大家看到的都是同一個世界。
   3) 裝飾用的花草、各地形植物改用世界種子決定位置，每台電腦長在一樣的地方。 */
var NET_HR=130, _nv=new V3(), _nq=new T.Quaternion();
NET.ma={}; NET.mv={}; NET.mc={}; NET.tomb={}; NET.hr=null; NET.envLast=null; NET.compLast=null; NET.compJs=''; NET.bnid=0; NET.disEnd={}; NET.mk=0; NET.exT=0;
function netGuest(){ return netOn()&&!NET.host; }
function netInHR(x,z){ return netGuest()&&!!NET.myId; }
/* 房主：所有其他玩家的位置 */
function netEachRemote(fn){ if(!NET.host||!netOn()) return; for(var id in NET.remotes){ var r=NET.remotes[id], t=r.tgt; if(!t) continue; r._v=r._v||new V3(); r._v.set(t.x,t.y,t.z); fn(r._v,id); } }
function netMinD(x,z,d){ if(!NET.host||!netOn()) return d; var m=d; netEachRemote(function(c){ var e=Math.hypot(x-c.x,z-c.z); if(e<m) m=e; }); return m; }
function netNearRemote(x,z,R){ var best=null, bd=R; netEachRemote(function(c){ var e=Math.max(Math.abs(x-c.x),Math.abs(z-c.z)); if(e<bd){ bd=e; best={x:c.x,z:c.z}; } }); return best; }
function netNearCount(arr,c){ var n=0; arr.forEach(function(q){ var p=q.g?q.g.position:q; if(Math.hypot(p.x-c.x,p.z-c.z)<150) n++; }); return n; }
function netShopsNear(R){ var P=PP(), L=shopsNear(P.x,P.z,R); if(NET.host&&netOn()){ var ids={}; L.forEach(function(s){ ids[s.id]=1; }); netEachRemote(function(c){ shopsNear(c.x,c.z,R).forEach(function(s){ if(!ids[s.id]){ ids[s.id]=1; L.push(s); } }); }); } return L; }
function netAnimNear(ch){ if(!netOn()) return animals.length; var x=(ch.cx+0.5)*CH*VS, z=(ch.cz+0.5)*CH*VS, n=0; animals.forEach(function(a){ if(Math.abs(a.x-x)<160&&Math.abs(a.z-z)<160) n++; }); return n; }
function netKeepChunk(c){ if(!NET.host||!netOn()) return false; var k=false; netEachRemote(function(p){ var dx=c.cx-Math.floor(p.x/(CH*VS)), dz=c.cz-Math.floor(p.z/(CH*VS)); if(dx*dx+dz*dz<=36) k=true; }); return k; }
/* 房主在其他玩家身邊載入地形資料（不建模型，只用來運算），並生成那裡的動物 */
function netLoadAround(){ var R=4; netEachRemote(function(c){ var fcx=Math.floor(c.x/(CH*VS)), fcz=Math.floor(c.z/(CH*VS)), want=[];
  for(var dx=-R;dx<=R;dx++) for(var dz=-R;dz<=R;dz++){ if(dx*dx+dz*dz>R*R+1) continue; var k=ckey(fcx+dx,fcz+dz), ch=chunks.get(k); if(!ch||!spawnedChunks.has(k)) want.push([dx*dx+dz*dz,fcx+dx,fcz+dz]); }
  want.sort(function(a,b){ return a[0]-b[0]; }); for(var i=0;i<Math.min(2,want.length);i++){ var ch2=getChunk(want[i][1],want[i][2]); try{ maybeSpawnAnimals(ch2); }catch(e){ bkgErr(e,'w_net2'); } } }); }
/* 世界種子決定的亂數（裝飾植物用，每台電腦一樣） */
var _nrs=1; function netRand(){ _nrs=(_nrs+0x6D2B79F5)|0; var t=Math.imul(_nrs^(_nrs>>>15),1|_nrs); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }
function netRS(vx,vz,salt){ _nrs=(h32(vx,vz,salt+100,S.seed)*4294967296)|0; }
function netCand(f,R,N,salt){ var cx=Math.floor(f.x/VS), cz=Math.floor(f.z/VS), Rv=Math.ceil(R/VS), p=Math.min(1,N/(Math.PI*Rv*Rv)), out=[];
  for(var dx=-Rv;dx<=Rv;dx++) for(var dz=-Rv;dz<=Rv;dz++){ var d2=dx*dx+dz*dz; if(d2>Rv*Rv) continue; if(h32(cx+dx,cz+dz,salt,S.seed+77)<p) out.push([cx+dx,cz+dz,d2]); }
  out.sort(function(a,b){ return a[2]-b[2]; }); return out; }
function nr2(v){ return Math.round((+v||0)*100)/100; }
function nr4(v){ return Math.round((+v||0)*10000)/10000; }
function netPK(p){ return p.t+'@'+p.x+','+p.y+','+p.z; }
function netFindPiece(t,x,y,z){ var hit=null; pieces.forEach(function(q){ if(!hit&&q.t===t&&q.x===x&&q.y===y&&q.z===z) hit=q; }); return hit; }
function netHash(s){ var h=5381; for(var i=0;i<s.length;i++) h=((h<<5)+h+s.charCodeAt(i))|0; return h; }

/* ---------- 1) 擁有者權威：附在自己的位置訊息上 ---------- */
function netPose2(m){ NET.tk2=(NET.tk2||0)+1; var t=NET.tk2;
  if(S.driving&&veh&&veh.g&&veh.tg){ var g=veh.g, tg=veh.tg;
    if(!veh._nrows||t%20===0){ var rows=veh.items.map(function(it){ return [it.t,it.r,it.c,it.m,nr2(it.rx),it.ry,nr2(it.rz),it.txt||'',it.ex||0,it.on===false?0:1]; }), js=JSON.stringify(rows); if(js!==veh._njs){ veh._njs=js; veh._nrows=rows; veh._nsig=netHash(js)+'_'+veh.seatId; } }
    var vh={s:veh._nsig,p:[nr2(g.position.x),nr2(g.position.y),nr2(g.position.z)],q:g.quaternion.toArray().map(nr4),tp:[nr2(tg.position.x),nr2(tg.position.y),nr2(tg.position.z)],tq:tg.quaternion.toArray().map(nr4),lt:veh.lights?1:0};
    if(veh._nsent!==veh._nsig||t%30===0){ vh.rows=veh._nrows; veh._nsent=veh._nsig; }
    m.vh=vh; }
  if(t%2===0){ if(TRAINS.length){ m.tr=TRAINS.map(function(tr){ return [tr.id,tr.cars.map(function(c){ var u=c.g.userData; return [c.kind,u.tc||0,nr2(c.x),nr2(c.y),nr2(c.z),nr4(c.fx),nr4(c.fz)]; }),nr2(tr.v)]; }); NET.hadTr=1; } else if(NET.hadTr){ m.tr=[]; NET.hadTr=0; } }
  else { var bl=[], P=PP(); bodies.forEach(function(b){ if(bl.length>=60||(b.kind!=='piece'&&b.kind!=='block')) return; var o=b.o; if(!o||!o.parent) return; if(Math.abs(o.position.x-P.x)>160||Math.abs(o.position.z-P.z)>160) return;
      if(!b._nid) b._nid=++NET.bnid; var q=o.quaternion; bl.push([b._nid,b.kind==='piece'?[b.d.t,b.d.c,b.d.m]:b.bt,nr2(o.position.x),nr2(o.position.y),nr2(o.position.z),nr4(q.x),nr4(q.y),nr4(q.z),nr4(q.w)]); });
    if(bl.length||NET.hadBd){ m.bd=bl; NET.hadBd=bl.length>0; } }
  return m; }
function netPos2(r,m){ if(m.vh) netVehMirror(r,m.vh); else if(r.vh) netVehDrop(r); if(m.tr) netTrainMirror(r,m.tr); if(m.bd) netBodyMirror(r,m.bd); }
/* 載具複本：用和開車時同一套積木模型組出整台車 */
function netVehBuild(rows){ var g=new T.Group(), tg=new T.Group(), items=[]; g.add(tg);
  rows.forEach(function(w){ try{ var it={t:w[0],r:w[1],c:w[2],m:w[3],txt:w[7]||undefined,ex:w[8]||undefined,on:w[9]!==0}; if(!DEF[it.t]) return; var o=buildObj(it.t,matsFor(it),it); o.position.set(w[4],w[5]*PH,w[6]); o.rotation.y=w[1]*Math.PI/2; o.traverse(function(q){ if(q.isMesh) q.castShadow=true; }); tg.add(o); it.obj=o; items.push(it); }catch(e){ bkgErr(e,'w_net2'); } });
  scene.add(g); return {g:g,tg:tg,items:items}; }
function netVehMirror(r,vh){ var V=r.vh;
  if(vh.rows&&(!V||V.s!==vh.s)){ if(V) netVehDrop(r); var b=netVehBuild(vh.rows); V=r.vh={g:b.g,tg:b.tg,s:vh.s,items:b.items}; b.g.position.fromArray(vh.p); b.g.quaternion.fromArray(vh.q); b.tg.position.fromArray(vh.tp); b.tg.quaternion.fromArray(vh.tq); }
  if(!V) return; V.p=vh.p; V.q=vh.q; V.tp=vh.tp; V.tq=vh.tq; }
function netVehDrop(r){ if(r.vh){ scene.remove(r.vh.g); r.vh=null; } }
/* 火車複本（可以當乘客搭乘） */
var _tmN=trainMesh; trainMesh=function(kind,col){ var g=_tmN(kind,col); g.userData.tk=kind; g.userData.tc=col; return g; };
function netTrainMirror(r,L){ r.trs=r.trs||{}; var seen={};
  L.forEach(function(e){ var tid=e[0]; seen[tid]=1; var M=r.trs[tid];
    if(M&&M.cars.length!==e[1].length){ netTrainDrop(M); M=null; }
    if(!M){ M=r.trs[tid]={net:true,auto:false,v:0,id:'n'+tid,cars:e[1].map(function(c){ var g=trainMesh(c[0],c[1]); g.position.set(c[2],c[3],c[4]); g.rotation.y=Math.atan2(c[5],c[6]); return {g:g,kind:c[0],x:c[2],y:c[3],z:c[4],fx:c[5],fz:c[6],t:[c[2],c[3],c[4]]}; })}; }
    M.v=e[2]; e[1].forEach(function(c,i){ var q=M.cars[i]; q.t=[c[2],c[3],c[4]]; q.fx=c[5]; q.fz=c[6]; }); });
  for(var tid in r.trs) if(!seen[tid]){ netTrainDrop(r.trs[tid]); delete r.trs[tid]; } }
function netTrainDrop(M){ M.cars.forEach(function(c){ scene.remove(c.g); }); if(TRIDE===M) trainExit(); }
var _tnN=trainNear; trainNear=function(){ var t=_tnN(); if(t||!netOn()) return t; var best=null, bd=7;
  Object.keys(NET.remotes).forEach(function(id){ var r=NET.remotes[id]; if(!r.trs) return; for(var tid in r.trs) r.trs[tid].cars.forEach(function(c){ var d=Math.hypot(hero.pos.x-c.x,hero.pos.z-c.z); if(d<bd){ bd=d; best=r.trs[tid]; } }); }); return best; };
var _teN=trainEnter; trainEnter=function(tr){ _teN(tr); if(tr&&tr.net) toast('\uD83D\uDE86 你是乘客：火車由主人駕駛，E／\uD83D\uDEAA 下車'); };
/* 飛散碎片複本 */
function netBodyMirror(r,L){ r.bds=r.bds||{}; var seen={};
  L.forEach(function(e){ var id=e[0]; seen[id]=1; var B=r.bds[id];
    if(!B){ var o; try{ if(Array.isArray(e[1])){ var d={t:e[1][0],c:e[1][1],m:e[1][2]}; if(!DEF[d.t]) return; o=buildObj(d.t,matsFor(d),d); } else { if(!blkGeo) blkGeo=new T.BoxGeometry(1.9,2.3,1.9); o=new T.Mesh(blkGeo,blkMat(e[1])); } }catch(x){ return; }
      o.position.set(e[2],e[3],e[4]); o.quaternion.set(e[5],e[6],e[7],e[8]); scene.add(o); B=r.bds[id]={o:o}; }
    B.p=[e[2],e[3],e[4]]; B.q=[e[5],e[6],e[7],e[8]]; });
  for(var id in r.bds) if(!seen[id]){ scene.remove(r.bds[id].o); delete r.bds[id]; } }
function netRemoteGone(r){ netVehDrop(r); if(r.trs){ for(var tid in r.trs) netTrainDrop(r.trs[tid]); r.trs=null; } if(r.bds){ for(var id in r.bds) scene.remove(r.bds[id].o); r.bds=null; } }
/* 每格畫面：把複本平滑移到最新位置 */
function netUpdate2(dt){ var k=Math.min(1,dt*10);
  Object.keys(NET.remotes).forEach(function(id){ var r=NET.remotes[id];
    if(r.vh&&r.vh.p){ var V=r.vh; V.g.position.lerp(_nv.fromArray(V.p),k); V.g.quaternion.slerp(_nq.fromArray(V.q),k); V.tg.position.lerp(_nv.fromArray(V.tp),k); V.tg.quaternion.slerp(_nq.fromArray(V.tq),k); }
    if(r.trs) for(var tid in r.trs) r.trs[tid].cars.forEach(function(c){ c.g.position.lerp(_nv.fromArray(c.t),k); var ty=Math.atan2(c.fx,c.fz), dy=((ty-c.g.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI; c.g.rotation.y+=dy*k; c.x=c.g.position.x; c.y=c.g.position.y; c.z=c.g.position.z; });
    if(r.bds) for(var bid in r.bds){ var B=r.bds[bid]; if(B.p){ B.o.position.lerp(_nv.fromArray(B.p),k); B.o.quaternion.slerp(_nq.set(B.q[0],B.q[1],B.q[2],B.q[3]),k); } } });
  for(var cid in NET.mc){ var c=NET.mc[cid]; if(!c.t) continue; c.g.position.lerp(_nv.set(c.t[0],c.t[1],c.t[2]),k); var dy2=((c.t[3]-c.g.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI; c.g.rotation.y+=dy2*k; } }

/* ---------- 2) 房主權威：房主廣播世界模擬 ---------- */
function netTick2(){ NET.tk++; var t=NET.tk;
  if(!NET.host){ netGuestTick(t); return; }
  if(!Object.keys(NET.conns).length) return; var P=PP(), w={k:'w'}, any=false;
  var far=function(x,z){ return netMinD(x,z,Math.hypot(x-P.x,z-P.z))>NET_HR+20; };
  netLoadAround();
  if(t%2===0){ w.hr=[nr2(P.x),nr2(P.z),NET_HR];
    w.a=[]; animals.forEach(function(a){ if(far(a.x,a.z)) return; w.a.push([a.id,a.kind,nr2(a.x),nr2(a.y),nr2(a.z),nr2(a.yaw),a.moving?1:0]); });
    w.vl=[]; vills.forEach(function(v){ if(v.dead||far(v.x,v.z)) return; w.vl.push([v.id,v.prof,v.name,nr2(v.x),nr2(v.y),nr2(v.z),nr2(v.yaw||0),v.moving?1:0,v.shopId||0,v.shopName||'',v.hold?1:0]); });
    w.c=[]; ai.forEach(function(c){ var p=c.g.position; if(far(p.x,p.z)) return; if(!c._nid) c._nid=++NET.bnid; w.c.push([c._nid,c.body,c.col,nr2(p.x),nr2(p.y),nr2(p.z),nr4(c.g.rotation.y)]); });
    w.sea={s:SEAL.schools.map(function(q){ if(!q._nid) q._nid=++NET.bnid; return [q._nid,nr2(q.x),nr2(q.y),nr2(q.z),nr4(q.yaw),q.m.material.color.getHex()]; }),b:SEAL.big.map(function(b){ if(!b._nid) b._nid=++NET.bnid; var g=b.g; return [b._nid,b.kind,nr2(g.position.x),nr2(g.position.y),nr2(g.position.z),nr4(g.rotation.y),nr4(g.rotation.x),nr4(g.scale.y)]; })}; any=true; }
  if(t%5===0){ w.f=[]; fires.forEach(function(f){ if(w.f.length<260&&!far(f.x,f.z)) w.f.push([f.k,nr2(f.x),nr2(f.y),nr2(f.z),nr2(f.t),nr2(f.life),nr2(f.h||0),f.v||0]); }); w.fac=netFacState(); any=true; }
  if(t%10===0||NET.envNow){ NET.envNow=0; w.env=netEnvState(); any=true; }
  if((t%20===0||NET.cmpNow)&&COMP.name){ NET.cmpNow=0; w.cmp=COMP; any=true; }
  if(any) netBroadcast(w); }
function netMsg2(id,m){ if(NET.host) return;
  if(m.k==='w'){ if(NET.myId) netApplyW(m); return; }
  if(m.k==='pay'){ var v=m.v|0; if(v>0){ CAR.money+=v; FAC.sold+=v; FAC.dirtyMoney=true; } } }
function netApplyW(w){ if(w.hr) NET.hr=w.hr; if(w.env) netEnvApply(w.env); if(w.a) netSyncAnimals(w.a); if(w.vl) netSyncVills(w.vl); if(w.c) netSyncCars(w.c); if(w.f) netSyncFires(w.f); if(w.sea) netSyncSea(w.sea); if(w.fac) netFacApply(w.fac); if(w.cmp) netCompApply(w.cmp); }
/* 房客：清掉自己在房主範圍內多出來的動物／村民／車流，回報自己改的天氣與公司設定 */
function netGuestTick(t){ if(!NET.myId) return;
  if(t%5===0){ SEAL.schools.slice().forEach(function(q){ if(!q.net){ scene.remove(q.m); q.m.dispose(); } }); SEAL.schools=SEAL.schools.filter(function(q){ return q.net; }); SEAL.big.slice().forEach(function(b){ if(!b.net) scene.remove(b.g); }); SEAL.big=SEAL.big.filter(function(b){ return b.net; });
    animals.slice().forEach(function(a){ if(a._pend&&!a._pt) a._pt=Date.now(); if(!a.net&&netInHR(a.x,a.z)&&!(a._pend&&Date.now()-a._pt<3000)){ NET.mk++; try{ removeAnimal(a.id); } finally{ NET.mk--; } } });
    vills.slice().forEach(function(v){ if(v._pend&&!v._pt) v._pt=Date.now(); if(!v.net&&v!==vTalk&&netInHR(v.x,v.z)&&!(v._pend&&Date.now()-v._pt<3000)) removeVill(v); });
    for(var i=ai.length-1;i>=0;i--){ var p=ai[i].g.position; if(netInHR(p.x,p.z)) aiDrop(ai[i],i); } }
  var L=NET.envLast; if(L){ var e=netEnvMine(); if(e.cy!==L.cy||e.th!==L.th||e.ts!==L.ts||String(e.sm)!==String(L.sm)||e.wx!==L.wx){ NET.pops.push(['env',e]); NET.envLast=e; } }
  var cj=JSON.stringify({n:COMP.name||'',s:COMP.staff||0}); if(NET.compLast===null) NET.compLast=cj; else if(cj!==NET.compLast){ NET.compLast=cj; if(COMP.name) NET.pops.push(['cmp',JSON.parse(JSON.stringify(COMP))]); }
  if(t%50===0) NET.lc.forEach(function(s,c){ if(s<=NET.ack) NET.lc.delete(c); }); }
/* 房主：執行房客送來的請求 */
function netAmbOp(id,op){ var k=op[0];
  if(k==='aa'){ if(ANIM[op[1]]&&animals.length<120){ addAnimal(op[1],op[2],op[3],op[4],op[5]); changed(); } }
  else if(k==='ra'){ removeAnimal(op[1]); changed(); }
  else if(k==='av'){ if(PROF[op[1]]){ addVill(op[1],op[2],op[3],op[4],{keep:true,name:op[5]}); changed(); } }
  else if(k==='ig'){ if(op[1]==='v') igniteVox(op[2],op[3],op[4]); else { var p=netFindPiece(op[2],op[3],op[4],op[5]); if(p) ignitePiece(p); } }
  else if(k==='ex'){ extinguishAt(op[1],op[2],op[3],op[4]); }
  else if(k==='env'){ netEnvSet(op[1]); NET.envNow=1; }
  else if(k==='cmp'){ var c=op[1]; if(!c||!c.name) return; if(!COMP.name){ COMP=JSON.parse(JSON.stringify(c)); COMP.orders=COMP.orders||[]; toast('\uD83C\uDFE2 '+(NET.remotes[id]?NET.remotes[id].name:'玩家')+' 創立了公司：'+COMP.name); } else { COMP.name=String(c.name).slice(0,16); COMP.staff=Math.max(0,Math.min(10,c.staff|0)); } NET.cmpNow=1; }
  else if(k==='dis'){ if(op[1]==='end'){ if(DIS.cur) endDisaster('天災已結束'); } else if(op[1]==='quake'||op[1]==='tsunami'||op[1]==='tornado'){ NET.ppo=new V3(op[2],op[3],op[4]); NET.ppoTg=id; try{ startDisaster(op[1]); } finally{ NET.ppo=null; NET.ppoTg=null; } } } }
var _ppN=PP; PP=function(){ return NET.ppo||_ppN(); };

/* ---------- 動物 ---------- */
function netSyncAnimals(L){ var seen={}, now=Date.now();
  L.forEach(function(e){ var id=e[0]; if(NET.tomb['a'+id]>now) return; seen[id]=1; var a=NET.ma[id];
    if(a&&(animals.indexOf(a)<0||a.kind!==e[1])){ if(animals.indexOf(a)>=0){ NET.mk++; try{ removeAnimal(a.id); } finally{ NET.mk--; } } a=null; }
    if(!a){ if(!ANIM[e[1]]) return; NET.mk++; try{ a=addAnimal(e[1],e[2],e[3],e[4],e[5]); } finally{ NET.mk--; } a.net=id; NET.ma[id]=a; animals.slice().forEach(function(q){ if(q._pend&&q.kind===e[1]&&Math.hypot(q.x-e[2],q.z-e[4])<3){ NET.mk++; try{ removeAnimal(q.id); } finally{ NET.mk--; } } }); }
    a.nt=[e[2],e[3],e[4],e[5]]; a.moving=!!e[6]; });
  for(var id in NET.ma) if(!seen[id]){ var a2=NET.ma[id]; delete NET.ma[id]; if(animals.indexOf(a2)>=0){ NET.mk++; try{ removeAnimal(a2.id); } finally{ NET.mk--; } } } }
var _auN=animalUpdate; animalUpdate=function(a,dt){
  if(!a.net){ if(NET.host&&netOn()&&(Math.abs(a.x-focus.x)>150||Math.abs(a.z-focus.z)>150)){ var c=netNearRemote(a.x,a.z,150); if(!c) return; var fx=focus.x, fz=focus.z; focus.x=c.x; focus.z=c.z; try{ _auN(a,dt); } finally{ focus.x=fx; focus.z=fz; } return; } return _auN(a,dt); } var t=a.nt; if(!t) return; var k=Math.min(1,dt*6);
  a.x+=(t[0]-a.x)*k; a.y+=(t[1]-a.y)*k; a.z+=(t[2]-a.z)*k; a.yaw+=(((t[3]-a.yaw+Math.PI*3)%(Math.PI*2))-Math.PI)*k;
  if(a.moving) a.ph+=dt*a.spd*7; var sw=a.moving?Math.sin(a.ph)*0.6:0; a.legs.forEach(function(l,i){ l.rotation.x=(i%2===(i<2?0:1)?sw:-sw); });
  a.obj.position.set(a.x,a.y,a.z); a.obj.rotation.y=a.yaw; };
var _raN=removeAnimal; removeAnimal=function(aid){ var a=animals.find(function(q){ return q.id===aid; });
  if(a&&a.net&&!NET.mk&&netGuest()){ NET.pops.push(['ra',a.net]); NET.tomb['a'+a.net]=Date.now()+3000; delete NET.ma[a.net]; } return _raN(aid); };
function netUserAnimal(kind,x,y,z,yaw){ var a=addAnimal(kind,x,y,z,yaw); if(a&&netGuest()&&netInHR(x,z)){ a._pend=1; NET.pops.push(['aa',kind,nr2(x),nr2(y),nr2(z),nr2(a.yaw)]); } return a; }

/* ---------- 村民 ---------- */
function netSyncVills(L){ var seen={};
  L.forEach(function(e){ var id=e[0]; seen[id]=1; var v=NET.mv[id]; if(v&&vills.indexOf(v)<0) v=null;
    if(!v){ if(!PROF[e[1]]) return; NET.mk++; try{ v=addVill(e[1],e[3],e[4],e[5],{name:e[2]}); } finally{ NET.mk--; } if(!v) return; v.net=id; NET.mv[id]=v; vills.slice().forEach(function(q){ if(q._pend&&q.prof===e[1]&&Math.hypot(q.x-e[3],q.z-e[5])<3) removeVill(q); }); }
    v.nt=[e[3],e[4],e[5],e[6]]; v.moving=!!e[7]; if(e[8]){ v.shopId=e[8]; v.shopName=e[9]; v.hold=!!e[10]; } });
  for(var id in NET.mv) if(!seen[id]){ var v2=NET.mv[id]; delete NET.mv[id]; if(vills.indexOf(v2)>=0){ if(vTalk===v2) closeVTalk(); removeVill(v2); } } }
var _vsN=villStep; villStep=function(v,dt,d){ if(!v.net) return _vsN(v,dt,d); var t=v.nt; if(!t) return; var k=Math.min(1,dt*6), u=v.obj.userData;
  v.x+=(t[0]-v.x)*k; v.y+=(t[1]-v.y)*k; v.z+=(t[2]-v.z)*k; v.yaw+=(((t[3]-v.yaw+Math.PI*3)%(Math.PI*2))-Math.PI)*k;
  if(v.moving){ v.ph+=dt*6; if(u.legL) u.legL.rotation.x=Math.sin(v.ph)*0.5; if(u.legR) u.legR.rotation.x=-Math.sin(v.ph)*0.5; if(u.armL) u.armL.rotation.x=-Math.sin(v.ph)*0.4; if(u.armR) u.armR.rotation.x=Math.sin(v.ph)*0.4; }
  else { if(u.legL) u.legL.rotation.x=0; if(u.legR) u.legR.rotation.x=0; }
  v.obj.position.set(v.x,v.y+(v.moving?Math.abs(Math.sin(v.ph))*0.08:0),v.z); v.obj.rotation.y=v.yaw; };
var _vspN=villSpawn; villSpawn=function(lis){ if(netGuest()&&lis&&netInHR(lis.x,lis.z)) return; return _vspN(lis); };
function netUserVill(prof,x,y,z,o){ var v=addVill(prof,x,y,z,o); if(v&&netGuest()&&netInHR(x,z)){ v._pend=1; NET.pops.push(['av',prof,nr2(x),nr2(y),nr2(z),v.name]); } return v; }

/* ---------- 交通車流 ---------- */
var _aisN=aiSpawn; aiSpawn=function(){ var l=_ppN(); if(netGuest()&&netInHR(l.x,l.z)) return; return _aisN(); };
function netCarMake(body,col){ var g=new T.Group(), ch={t:'CAR',c:3,m:0}, bd={t:body,c:col,m:0};
  try{ var o1=buildObj('CAR',matsFor(ch),ch), o2=buildObj(body,matsFor(bd),bd); o2.position.set(0,1.2,0); g.add(o1); g.add(o2); }catch(e){ bkgErr(e,'w_net2'); }
  g.traverse(function(m){ if(m.isMesh) m.castShadow=true; }); scene.add(g); return g; }
function netSyncCars(L){ var seen={};
  L.forEach(function(e){ var id=e[0]; seen[id]=1; var c=NET.mc[id]; if(!c){ if(!DEF[e[1]]) return; c=NET.mc[id]={g:netCarMake(e[1],e[2])}; c.g.position.set(e[3],e[4],e[5]); c.g.rotation.y=e[6]; } c.t=[e[3],e[4],e[5],e[6]]; });
  for(var id in NET.mc) if(!seen[id]){ scene.remove(NET.mc[id].g); delete NET.mc[id]; } }

/* ---------- 火 ---------- */
function netSyncFires(L){ fires.forEach(function(f,k){ if(netInHR(f.x,f.z)) fires.delete(k); });
  L.forEach(function(e){ fires.set(e[0],{k:e[0],x:e[1],y:e[2],z:e[3],t:e[4],life:e[5],h:e[6]||undefined,v:e[7]||undefined,sp:1e9,fl:0.6}); }); }
var _spfN=spreadFrom; spreadFrom=function(f){ if(netGuest()&&netInHR(f.x,f.z)) return; return _spfN(f); };
var _boN=burnOut; burnOut=function(f){ if(netGuest()&&netInHR(f.x,f.z)) return; return _boN(f); };
var _ivN=igniteVox; igniteVox=function(vx,vy,vz){ if(netGuest()&&netInHR(vx*VS+1,vz*VS+1)){ if(NET.quiet) return false; NET.pops.push(['ig','v',vx,vy,vz]); } return _ivN(vx,vy,vz); };
var _ipN=ignitePiece; ignitePiece=function(p){ if(p&&netGuest()&&DEF[p.t]&&!DEF[p.t].bomb&&netInHR(p.x,p.z)){ if(NET.quiet) return false; NET.pops.push(['ig','p',p.t,p.x,p.y,p.z]); } return _ipN(p); };
var _exN=extinguishAt; extinguishAt=function(x,y,z,r){ if(netGuest()&&!NET.inDis&&!NET.quiet&&netInHR(x,z)){ var now=Date.now(); if(now-NET.exT>150){ NET.exT=now; NET.pops.push(['ex',nr2(x),nr2(y),nr2(z),r]); } } return _exN(x,y,z,r); };
var _btN=blowTree; blowTree=function(){ if(netGuest()) return; return _btN(); };
var _euN=envUpdate; envUpdate=function(dt){ if(!netGuest()) return _euN(dt); NET.quiet=1; try{ return _euN(dt); } finally{ NET.quiet=0; } };

/* ---------- 天氣、時間、季節、天災 ---------- */
function netEnvMine(){ return {cy:S.cycle?1:0,th:S.theme,ts:S.tspd,sm:S.seasonMode,wx:S.weather}; }
function netDisSer(d){ if(!d) return null; if(!d.nid) d.nid=String(Date.now())+Math.floor(Math.random()*1e4); var o={};
  for(var k in d){ var v=d[k]; if(k==='mesh'||k==='wall'||k==='crest'||k==='fx'||k==='pc') continue; if(v&&v.isVector3) o[k]=[nr2(v.x),nr2(v.y),nr2(v.z)]; else if(typeof v==='number'||typeof v==='string'||typeof v==='boolean') o[k]=v; } return o; }
function netEnvState(){ var e=netEnvMine(); e.tm=S.time; e.dy=S.day||0; e.wa=windA; e.clk=clock; e.dis=netDisSer(DIS.cur); return e; }
function netEnvSet(e){ if(!e) return;
  if(e.wx&&e.wx!==S.weather&&WX[e.wx]) setWeather(e.wx);
  var cy=!!e.cy; if(cy!==!!S.cycle){ S.cycle=cy; var cb=$('[data-act=cycle]'); if(cb) cb.textContent='\uD83D\uDD52 日夜循環：'+(cy?'開':'關'); if(!cy&&typeof e.th==='number') applyTheme(e.th); }
  else if(!cy&&typeof e.th==='number'&&e.th!==S.theme) applyTheme(e.th);
  if(e.ts&&e.ts!==S.tspd){ S.tspd=e.ts; var tb=$('[data-act=tspd]'); if(tb) tb.textContent=tspdLabel(); }
  if(e.sm!==undefined&&String(e.sm)!==String(S.seasonMode)){ S.seasonMode=e.sm; var sb=$('[data-act=season]'); if(sb&&SEASONS) sb.textContent='\uD83C\uDF42 季節：'+(S.seasonMode==='auto'?'自動':SEASONS[S.seasonMode][1]); } }
function netEnvApply(e){ NET.envApplying=1; try{
  netEnvSet(e); NET.clkOff=(+e.clk||0)-clock; windA=+e.wa||0;
  if(typeof e.tm==='number'){ S.time=e.tm; if(S.cycle) applyDayTime(S.time); } S.day=e.dy||0;
  netDisApply(e.dis); NET.envLast=netEnvMine(); } finally{ NET.envApplying=0; } }
function netDisToast(h){ if(h.k==='quake') toast('\uD83D\uDCF3 地震速報！預估規模 '+(h.M||'?')+'，強烈搖晃，請就地掩護！'); else if(h.k==='tsunami') toast('\uD83C\uDF0A 海嘯警報！請立刻往高處避難！'); else if(h.k==='tornado') toast('\uD83C\uDF2A\uFE0F 龍捲風警報！請遠離！'); try{ alarmSnd(h.k==='quake'?'quake':'t'); }catch(e){ bkgErr(e,'w_net2'); } }
function netDisApply(h){ var d=DIS.cur;
  if(!h){ if(d&&d.nid){ NET.disEnd[d.nid]=1; NET.inDis=1; try{ endDisaster(); } finally{ NET.inDis=0; } } return; }
  if(NET.disEnd[h.nid]) return;
  if(d&&d.nid!==h.nid){ NET.inDis=1; try{ endDisaster(); } finally{ NET.inDis=0; } d=null; }
  if(!d){ d=DIS.cur={}; netDisToast(h); }
  for(var k in h){ var v=h[k]; if((k==='org'||k==='pos')&&Array.isArray(v)){ if(d[k]&&d[k].isVector3) d[k].set(v[0],v[1],v[2]); else d[k]=new V3(v[0],v[1],v[2]); } else d[k]=v; }
  d.fx=1e9; d.pc=1e9; }
function netCenterOf(tg){ var r;
  if(NET.host){ r=tg&&NET.remotes[tg]; } else { if(tg===NET.myId) return null; r=NET.remotes[tg||'host']||NET.remotes.host; }
  return r&&r.tgt?new V3(r.tgt.x,r.tgt.y,r.tgt.z):null; }
var _duN=disasterUpdate; disasterUpdate=function(dt){
  if(!netOn()) return _duN(dt);
  var d=DIS.cur;
  if(NET.host){ if(d&&d.tg) NET.ppo=netCenterOf(d.tg); else if(!d) NET.randPick=1; try{ _duN(dt); } finally{ NET.ppo=null; NET.randPick=0; } return; }
  if(!d) return; d.fx=1e9; d.pc=1e9; var id=d.nid; NET.inDis=1; NET.ppo=netCenterOf(d.tg); try{ _duN(dt); } finally{ NET.inDis=0; NET.ppo=null; } if(!DIS.cur&&id) NET.disEnd[id]=1; };
var _sdN=startDisaster; startDisaster=function(kind){ if(netGuest()&&!NET.envApplying){ var P=PP(); NET.pops.push(['dis',kind,nr2(P.x),nr2(P.y),nr2(P.z)]); toast('已通知房主的世界觸發天災'); return; }
  var tg=null; if(NET.host&&netOn()&&NET.randPick){ var ids=['host'].concat(Object.keys(NET.remotes)), pick=ids[Math.floor(Math.random()*ids.length)]; if(pick!=='host'){ tg=pick; NET.ppo=netCenterOf(pick); } }
  if(NET.host&&NET.ppoTg) tg=NET.ppoTg;
  _sdN(kind); if(DIS.cur){ if(!DIS.cur.nid) DIS.cur.nid=String(Date.now())+Math.floor(Math.random()*1e4); if(tg) DIS.cur.tg=tg; } if(NET.host) NET.envNow=1; };
var _edN=endDisaster; endDisaster=function(msg){ if(netGuest()&&!NET.inDis){ NET.pops.push(['dis','end']); if(DIS.cur&&DIS.cur.nid) NET.disEnd[DIS.cur.nid]=1; } var r=_edN(msg); if(NET.host) NET.envNow=1; return r; };
var _swN=setWeather; setWeather=function(w){ var r=_swN(w); if(NET.host) NET.envNow=1; return r; };

/* ---------- 工廠與公司 ---------- */
function netFacState(){ var b=[], r=[]; FAC.belts.forEach(function(be){ if(be.items.length) b.push([netPK(be.p),be.items.map(function(it){ return [it.g,it.pk?1:0,nr2(it.t)]; })]); }); FAC.macs.forEach(function(m){ if(m.run>0) r.push(netPK(m.p)); }); return {b:b,r:r}; }
function netFacApply(F){ if(FAC.dirty) facBuild(); var bm={}, has={}; FAC.belts.forEach(function(be){ bm[netPK(be.p)]=be; });
  (F.b||[]).forEach(function(e){ var be=bm[e[0]]; if(!be) return; has[e[0]]=1; var L=e[1].filter(function(q){ return GOODS[q[0]]; });
    while(be.items.length>L.length){ var x=be.items.pop(); scene.remove(x.m); }
    L.forEach(function(q,i){ var it=be.items[i]; if(it&&(it.g!==q[0]||it.pk!==!!q[1])){ scene.remove(it.m); it=null; } if(!it) it=be.items[i]={g:q[0],pk:!!q[1],t:q[2],m:goodMesh(q[0],!!q[1])}; it.t=q[2]; posItem(be,it); }); });
  for(var k in bm) if(!has[k]&&bm[k].items.length){ bm[k].items.forEach(function(it){ scene.remove(it.m); }); bm[k].items=[]; }
  var rm={}; (F.r||[]).forEach(function(k){ rm[k]=1; }); FAC.macs.forEach(function(m){ m.run=rm[netPK(m.p)]?0.6:0; }); }
var _fsN=facStep; facStep=function(dt){ if(!netGuest()) return _fsN(dt); if(FAC.dirty) facBuild(); var spd=facSpd();
  FAC.belts.forEach(function(b){ if(!b.items.length) return; b.items.sort(function(a,c){ return c.t-a.t; }); var lim=1; b.items.forEach(function(it){ it.t=Math.min(lim,it.t+dt*BELT_SPD*spd); lim=it.t-0.5; posItem(b,it); }); });
  FAC.macs.forEach(function(m){ var f=m.f; if(f&&f.k==='deco'){ if(f.smoke&&Math.random()<dt*1.5) puff(m.cx,m.p.y*PH+12,m.cz,0xbbbbbb,0.9,3); return; }
    if(m.run>0){ m.run=Math.max(0,m.run-dt*0.2); var u=m.p.obj&&m.p.obj.userData; if(u&&u.spins) u.spins.forEach(function(s){ if(s.kind==='fact') s.m.rotation[s.axis||'x']+=dt*4; }); var ht=DEF[m.p.t].h*PH; if(ht>5&&Math.random()<dt*0.9) puff(m.cx,m.p.y*PH+ht+0.3,m.cz,0xdddddd,0.6,2.5); } });
  beltTex.offset.y=(beltTex.offset.y-dt*BELT_SPD*spd*0.5)%1; FX.fire.emissiveIntensity=1.5+Math.sin(clock*9)*0.3;
  FAC.soldT-=dt; if(FAC.soldT<=0){ FAC.soldT=12; if(FAC.sold){ toast('\uD83C\uDFED 工廠分紅 +'+fmtB(FAC.sold)); FAC.sold=0; } if(FAC.dirtyMoney){ FAC.dirtyMoney=false; try{ carSave(); carHud(); }catch(e){ bkgErr(e,'w_net2'); } } } };
var _cfN=compFrame; compFrame=function(dt){ if(netGuest()) return; return _cfN(dt); };
/* 出貨收入：房間裡的玩家平分（房主留下除不盡的零頭） */
var _fslN=facSell; facSell=function(m,g,pk){ var b=CAR.money, r=_fslN(m,g,pk);
  if(NET.host&&netOn()){ var ids=Object.keys(NET.conns), d=CAR.money-b; if(d>0&&ids.length){ var share=Math.floor(d/(ids.length+1)); if(share>0){ CAR.money-=share*ids.length; FAC.sold-=share*ids.length; ids.forEach(function(id){ netSend(NET.conns[id],{k:'pay',v:share}); }); } } } return r; };
function netCompApply(c){ var js=JSON.stringify(c); if(js===NET.compJs) return; NET.compJs=js; COMP=JSON.parse(js); NET.compLast=JSON.stringify({n:COMP.name||'',s:COMP.staff||0});
  var mb=$('.bkg-missions'), hd=$('.bkg-missions .bkg-invhead b'); if(mb&&mb.classList.contains('open')&&hd&&hd.textContent==='\uD83C\uDFED 公司經營') renderCompany(); }

/* ---------- 離開房間：清掉所有複本 ---------- */
function netCleanup2(){ NET.mk++; try{ for(var id in NET.ma){ var a=NET.ma[id]; if(animals.indexOf(a)>=0) removeAnimal(a.id); } for(var j in NET.mv){ var v=NET.mv[j]; if(vills.indexOf(v)>=0){ if(vTalk===v) closeVTalk(); removeVill(v); } } } finally{ NET.mk--; }
  for(var c in NET.mc) scene.remove(NET.mc[c].g);
  NET.ma={}; NET.mv={}; NET.mc={}; NET.tomb={}; NET.hr=null; NET.envLast=null; NET.compLast=null; NET.compJs=''; NET.disEnd={}; NET.clkOff=0; NET.hadTr=0; NET.hadBd=0;
  for(var q in NET.msch){ scene.remove(NET.msch[q].m); } for(var b in NET.mbig){ scene.remove(NET.mbig[b].g); } SEAL.schools=SEAL.schools.filter(function(x){ return !x.net; }); SEAL.big=SEAL.big.filter(function(x){ return !x.net; }); NET.msch={}; NET.mbig={};
  if(TRIDE&&TRIDE.net) trainExit(); }

/* ---------- 房客：這些會改動世界的模擬只在房主運算（結果會用方塊／積木改動同步過來） ---------- */
var _cuN=cropsUpdate; cropsUpdate=function(dt){ if(netGuest()) return; return _cuN(dt); };
var _stN=structUpdate; structUpdate=function(dt){ if(netGuest()){ STR.q.length=0; STR.qs.clear(); STR.trees.length=0; STR.decay.length=0; return; } return _stN(dt); };
var _tfN=treeFallUpdate; treeFallUpdate=function(dt){ if(netGuest()) return; return _tfN(dt); };
var _dcN=decayUpdate; decayUpdate=function(dt){ if(netGuest()) return; return _dcN(dt); };
var _ciN=circUpdate; circUpdate=function(dt){ if(netGuest()) return; return _ciN(dt); };
var _waN=warUpdate; warUpdate=function(dt){ if(netGuest()) return; return _waN(dt); };
var _msaN=maybeSpawnAnimals; maybeSpawnAnimals=function(ch){ if(netGuest()){ spawnedChunks.add(ch.k); return; } return _msaN(ch); };

/* ---------- 海洋生物：房主在每位玩家附近生成，房客顯示複本 ---------- */
NET.msch={}; NET.mbig={};
var _seaN=seaUpdate; seaUpdate=function(dt){ if(!netOn()) return _seaN(dt); if(NET.host) return netSeaHost(dt); netSeaGuest(dt); };
function netSeaHost(dt){ SEAL.t-=dt;
  if(SEAL.t<=0){ SEAL.t=1.5; var C=[_ppN()]; netEachRemote(function(c){ C.push(c.clone()); });
    var md=function(x,z){ var m=1e9; C.forEach(function(c){ m=Math.min(m,Math.hypot(x-c.x,z-c.z)); }); return m; };
    SEAL.schools=SEAL.schools.filter(function(q){ if(md(q.x,q.z)>110){ scene.remove(q.m); q.m.dispose(); return false; } return true; });
    SEAL.big=SEAL.big.filter(function(b){ if(md(b.x,b.z)>130){ scene.remove(b.g); return false; } return true; });
    C.forEach(function(f){
      if(SEAL.schools.filter(function(q){ return Math.hypot(q.x-f.x,q.z-f.z)<110; }).length<6){ var p=seaPoint(f,15,70,2.6); if(p) SEAL.schools.push(mkSchool(p)); }
      if(SEAL.big.filter(function(b){ return Math.hypot(b.x-f.x,b.z-f.z)<130; }).length<4&&Math.random()<0.5){ var q=seaPoint(f,20,80,3); if(q){ var r=Math.random(), kind=q[2]>11&&r<0.18?'whale':q[2]>5&&r<0.55?'dolphin':r<0.78?'jelly':'turtle';
        if(kind==='dolphin'){ for(var i=0;i<2+Math.floor(Math.random()*2);i++) SEAL.big.push(mkBig('dolphin',[q[0]+i*2.5,q[1]+i*1.5,q[2]])); } else SEAL.big.push(mkBig(kind,q)); } } }); }
  SEAL.schools.forEach(function(q){ schoolStep(q,dt); }); SEAL.big.forEach(function(b){ bigStep(b,dt); }); }
function netSyncSea(W){ var seen={};
  (W.s||[]).forEach(function(e){ seen[e[0]]=1; var q=NET.msch[e[0]]; if(!q){ q=mkSchool([e[1],e[3],5]); q.net=e[0]; q.m.material.color.setHex(e[5]); q.x=e[1]; q.y=e[2]; q.z=e[3]; q.yaw=e[4]; NET.msch[e[0]]=q; SEAL.schools.push(q); } q.nt=[e[1],e[2],e[3],e[4]]; });
  for(var id in NET.msch) if(!seen[id]){ var q2=NET.msch[id]; scene.remove(q2.m); q2.m.dispose(); SEAL.schools=SEAL.schools.filter(function(x){ return x!==q2; }); delete NET.msch[id]; }
  var seenB={};
  (W.b||[]).forEach(function(e){ seenB[e[0]]=1; var b=NET.mbig[e[0]]; if(!b){ b=mkBig(e[1],[e[2],e[4],6]); b.net=e[0]; b.g.position.set(e[2],e[3],e[4]); b.g.rotation.order='YXZ'; b.g.rotation.y=e[5]; NET.mbig[e[0]]=b; SEAL.big.push(b); } b.nt=[e[2],e[3],e[4],e[5],e[6],e[7]]; });
  for(var j in NET.mbig) if(!seenB[j]){ var b2=NET.mbig[j]; scene.remove(b2.g); SEAL.big=SEAL.big.filter(function(x){ return x!==b2; }); delete NET.mbig[j]; } }
function netSeaGuest(dt){ var k=Math.min(1,dt*6);
  SEAL.schools.forEach(function(q){ if(!q.nt) return; q.x+=(q.nt[0]-q.x)*k; q.y+=(q.nt[1]-q.y)*k; q.z+=(q.nt[2]-q.z)*k; q.yaw+=(((q.nt[3]-q.yaw+Math.PI*3)%(Math.PI*2))-Math.PI)*k; q.t+=dt;
    var c=Math.cos(q.yaw), sn=Math.sin(q.yaw); for(var i=0;i<q.n;i++){ var o=q.off[i], wob=Math.sin(q.t*3+o[3]); _p4.set(q.x+o[0]*c+o[2]*sn+wob*0.15,q.y+o[1]+Math.sin(q.t*1.7+o[3])*0.2,q.z-o[0]*sn+o[2]*c); _q4.setFromAxisAngle(_up,q.yaw+wob*0.25); _s4.set(o[4],o[4],o[4]); _m4.compose(_p4,_q4,_s4); q.m.setMatrixAt(i,_m4); } q.m.instanceMatrix.needsUpdate=true; });
  SEAL.big.forEach(function(b){ if(!b.nt) return; var g=b.g, n=b.nt; g.position.lerp(_nv.set(n[0],n[1],n[2]),k); g.rotation.y+=(((n[3]-g.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI)*k; g.rotation.x+=(n[4]-g.rotation.x)*k; g.scale.y=n[5]||1; b.x=g.position.x; b.z=g.position.z; }); }
