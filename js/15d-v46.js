/* 積木創作家 3D 模組 15d-v46：v46：聊天、土地、排行榜、公會、任務、技能、搶銀行、股市、手機 App、城市生活 */

/* ================= v46 多人社交：聊天室與私訊、線上伺服器土地所有權、全服排行榜、公會 ================= */
/* ---------- 1. 聊天（線上伺服器與房間聯機都能用）：全頻、公會頻道、私訊 ---------- */
var CH46={list:[],open:false,ch:'all',to:'',last:0,unread:0};
(function(){ var st=document.createElement('style'); st.textContent='#bkg-root .bkg-chat46{position:absolute;left:12px;bottom:84px;z-index:27;width:min(320px,70%);display:none;flex-direction:column;background:rgba(10,8,24,.82);border:1px solid #4a3d8a;border-radius:12px;color:#fff;font:13px system-ui,sans-serif}#bkg-root .bkg-chat46.open{display:flex}#bkg-root .bkg-chat46 .ls{max-height:180px;overflow-y:auto;padding:6px 8px}#bkg-root .bkg-chat46 .ls div{margin:2px 0;word-break:break-all}#bkg-root .bkg-chat46 .ls b{color:#ffb3ef}#bkg-root .bkg-chat46 .ls .dm b{color:#7fd4ff}#bkg-root .bkg-chat46 .ls .gd b{color:#9dff9a}#bkg-root .bkg-chat46 .ls .sys{color:#ffd36a;opacity:.85}#bkg-root .bkg-chat46 .bar{display:flex;gap:4px;padding:6px;border-top:1px solid #2c2450}#bkg-root .bkg-chat46 select,#bkg-root .bkg-chat46 input{background:#0b0820;color:#fff;border:1px solid #4a3d8a;border-radius:8px;padding:5px;font-size:13px}#bkg-root .bkg-chat46 input{flex:1;min-width:0}#bkg-root .bkg-chat46 button{border:0;border-radius:8px;background:#ff4fd8;color:#fff;font-weight:bold;padding:5px 9px;cursor:pointer}'+
  '#bkg-root .bkg-chatbtn46{position:absolute;left:12px;bottom:44px;z-index:27;display:none;border:0;border-radius:18px;padding:6px 12px;background:rgba(10,8,24,.78);color:#fff;font:bold 13px sans-serif;cursor:pointer}#bkg-root .bkg-chatbtn46 i{font-style:normal;background:#ff4a6a;border-radius:9px;padding:0 6px;margin-left:4px}'; root.appendChild(st);
  var c=document.createElement('div'); c.className='bkg-chat46'; c.innerHTML='<div class="ls"></div><div class="bar"><select data-c46="ch"><option value="all">\uD83C\uDF10 全頻</option><option value="guild">\uD83D\uDEE1 公會</option></select><input data-c46="in" maxlength="120" placeholder="說點什麼…（Enter 送出）"><button data-c46="send">送出</button></div>'; root.appendChild(c);
  var b=document.createElement('button'); b.className='bkg-chatbtn46'; b.innerHTML='\uD83D\uDCAC 聊天'; root.appendChild(b);
  b.addEventListener('click',function(e){ e.stopPropagation(); chat46Toggle(); });
  c.addEventListener('click',function(e){ e.stopPropagation(); var t=e.target.closest('[data-c46=send]'); if(t) chat46Send(); var n=e.target.closest('[data-dm]'); if(n){ chat46Dm(n.dataset.dm,n.dataset.dn); } });
  c.addEventListener('change',function(e){ if(e.target.dataset.c46==='ch'){ CH46.ch=e.target.value; if(CH46.ch.indexOf('dm:')===0) CH46.to=CH46.ch.slice(3); } });
  ['pointerdown','wheel','keyup'].forEach(function(ev){ c.addEventListener(ev,function(e){ e.stopPropagation(); }); });
  c.addEventListener('keydown',function(e){ e.stopPropagation(); if(e.key==='Enter'&&!e.isComposing){ e.preventDefault(); chat46Send(); } if(e.key==='Escape'){ chat46Toggle(false); } }); })();
function chat46On(){ return typeof netOn==='function'&&netOn(); }
function chat46Toggle(v){ var c=$('.bkg-chat46'); CH46.open=v===undefined?!CH46.open:v; c.classList.toggle('open',CH46.open); if(CH46.open){ CH46.unread=0; chat46Btn(); chat46Render(); setTimeout(function(){ var i=c.querySelector('[data-c46=in]'); if(i) i.focus(); },30); if(document.pointerLockElement) document.exitPointerLock(); } }
function chat46Btn(){ var b=$('.bkg-chatbtn46'); if(!b) return; b.style.display=chat46On()&&gameOn()?'block':'none'; b.innerHTML='\uD83D\uDCAC 聊天'+(CH46.unread?'<i>'+CH46.unread+'</i>':''); }
function chat46Clean(t){ return String(t||'').replace(/[<>]/g,'').slice(0,120); }
function chat46Add(m){ CH46.list.push(m); if(CH46.list.length>80) CH46.list.shift(); if(!CH46.open){ if(!m.sys&&m.from!==chat46Me()) CH46.unread++; chat46Btn(); if(!m.sys&&m.from!==chat46Me()) toast((m.ch==='dm'?'✉ ':'\uD83D\uDCAC ')+m.fn+'：'+m.txt); } chat46Render(); }
function chat46Me(){ return typeof OL!=='undefined'&&OL.on?OL.uid:(NET.host?'host':NET.myId); }
function chat46Render(){ var c=$('.bkg-chat46'); if(!c||!CH46.open) return; var ls=c.querySelector('.ls'); ls.innerHTML=CH46.list.map(function(m){ if(m.sys) return '<div class="sys">'+escHTML(m.txt)+'</div>'; var cls=m.ch==='dm'?'dm':m.ch==='guild'?'gd':''; var me=m.from===chat46Me();
    return '<div class="'+cls+'">'+(m.ch==='dm'?'✉ ':m.ch==='guild'?'\uD83D\uDEE1 ':'')+'<b'+(me?'':' data-dm="'+escHTML(m.from)+'" data-dn="'+escHTML(m.fn)+'" style="cursor:pointer"')+'>'+escHTML(m.fn)+(m.ch==='dm'&&me?' → '+escHTML(m.tn||''):'')+'</b>：'+escHTML(m.txt)+'</div>'; }).join(''); ls.scrollTop=ls.scrollHeight;
  var sel=c.querySelector('[data-c46=ch]'); var opts='<option value="all">\uD83C\uDF10 全頻</option>'+(GU46.my?'<option value="guild">\uD83D\uDEE1 公會</option>':'')+Object.keys(NET.remotes||{}).map(function(id){ return '<option value="dm:'+escHTML(id)+'">✉ '+escHTML(NET.remotes[id].name)+'</option>'; }).join(''); if(sel.innerHTML!==opts){ sel.innerHTML=opts; sel.value=CH46.ch; if(sel.value!==CH46.ch){ CH46.ch='all'; sel.value='all'; } } }
function chat46Dm(id,n){ CH46.ch='dm:'+id; CH46.to=id; chat46Render(); var i=$('.bkg-chat46 [data-c46=in]'); if(i){ i.placeholder='私訊 '+n+'…'; i.focus(); } }
function chat46Send(){ var i=$('.bkg-chat46 [data-c46=in]'), t=chat46Clean(i&&i.value); if(!t) return; if(!chat46On()){ toast('要先進入多人房間或線上伺服器'); return; } if(Date.now()-CH46.last<800) return; CH46.last=Date.now(); i.value='';
  var ch=CH46.ch.indexOf('dm:')===0?'dm':CH46.ch, m={k:'chat',ch:ch,txt:t,fn:NET.name||'玩家',from:chat46Me(),to:ch==='dm'?CH46.to:'*',tn:ch==='dm'&&NET.remotes[CH46.to]?NET.remotes[CH46.to].name:'',g:ch==='guild'&&GU46.my?GU46.my.id:''};
  if(ch==='guild'&&!GU46.my){ toast('你還沒加入公會'); return; }
  chat46Add(m); if(typeof OL!=='undefined'&&OL.on){ olEvent43(m); return; } if(NET.host){ if(ch==='dm'){ if(NET.conns[m.to]) netSend(NET.conns[m.to],m); } else netBroadcast(m); } else netSend(NET.conn,m); }
function chat46Recv(m){ if(!m||!m.txt) return; m.txt=chat46Clean(m.txt); m.fn=String(m.fn||'玩家').slice(0,16); if(m.ch==='dm'&&m.to!==chat46Me()) return; if(m.ch==='guild'&&(!GU46.my||m.g!==GU46.my.id)) return; chat46Add(m); }
var chatRecv43=chat46Recv;
var _nohm46=netOnHostMsg; netOnHostMsg=function(id,m){ if(m&&m.k==='chat'){ m.from=id; m.fn=(NET.remotes[id]&&NET.remotes[id].name)||m.fn; if(m.ch==='dm'){ if(m.to==='host') chat46Recv(m); else if(NET.conns[m.to]) netSend(NET.conns[m.to],m); } else { netBroadcast(m,id); chat46Recv(m); } return; } return _nohm46(id,m); };
var _nogm46=netOnGuestMsg; netOnGuestMsg=function(m){ if(m&&m.k==='chat'){ chat46Recv(m); return; } return _nogm46(m); };
window.addEventListener('keydown',function(e){ if(e.code!=='Enter'||!chat46On()||!gameOn()) return; var t=e.target; if(t&&/INPUT|TEXTAREA/.test(t.tagName)) return; if(!CH46.open){ e.preventDefault(); e.stopPropagation(); chat46Toggle(true); } },true);
/* ---------- 2. 土地所有權（線上伺服器）：買地後別人不能在你的地上蓋或拆 ---------- */
var LAND46={size:32,price:50000,map:{},lines:null,lT:0};
function landKey46(x,z){ return Math.floor(x/LAND46.size)+'_'+Math.floor(z/LAND46.size); }
function landAt46(x,z){ return LAND46.map[landKey46(x,z)]||null; }
function landMine46(L){ if(!L) return true; if(L.u===OL.uid) return true; if(GU46.my&&L.g&&L.g===GU46.my.id) return true; return false; }
function landPublic46(x,z){ try{ var L=nearestTowns(x,z,1)[0]; if(!L) return false; var gp=govPos(L.c); return Math.hypot(x-gp.x,z-gp.z)<70; }catch(e){ return false; } }
/* 串流收到土地資料 */
var _olWalk46=olWalk43; olWalk43=function(path,data,patch){ var S2=path.split('/').filter(Boolean);
  if(!patch&&!S2.length&&data){ LAND46.map=data.land||{}; landLines46(true); }
  else if(!patch&&S2[0]==='land'){ if(S2.length===1) LAND46.map=data||{}; else if(S2.length===2){ if(data) LAND46.map[S2[1]]=data; else delete LAND46.map[S2[1]]; } landLines46(true); return; }
  return _olWalk46(path,data,patch); };
var _olLeave46=olLeave43; olLeave43=function(){ _olLeave46(); LAND46.map={}; landLines46(true); };
/* 在別人的地上不能放、不能拆 */
function landBlock46(x,z){ if(typeof OL==='undefined'||!OL.on) return false; var L=landAt46(x,z); if(L&&!landMine46(L)){ if(!landBlock46._t||clock-landBlock46._t>1.5){ landBlock46._t=clock; toast('\uD83D\uDEAB 這塊地是「'+L.n+'」的，不能在這裡蓋或拆'); } return true; } return false; }
var _addPiece46=addPiece; addPiece=function(o,a,b){ if(PLACE44&&!netApplying&&o&&landBlock46(o.x,o.z)) return false; return _addPiece46(o,a,b); };
var _removePiece46=removePiece; removePiece=function(id,q){ if(PLACE44&&!netApplying){ var p=pieces.get(id); if(p&&landBlock46(p.x,p.z)) return false; } return _removePiece46(id,q); };
var _setVoxel46=setVoxel; setVoxel=function(vx,vy,vz,t){ if(PLACE44&&!netApplying&&landBlock46(vx*VS+1,vz*VS+1)) return; return _setVoxel46(vx,vy,vz,t); };
/* 地界線：自己的綠色、公會的藍色、別人的紅色 */
function landLines46(force){ if(!force&&clock-LAND46.lT<2) return; LAND46.lT=clock; if(LAND46.lines){ scene.remove(LAND46.lines); LAND46.lines.geometry.dispose(); LAND46.lines=null; } if(typeof OL==='undefined'||!OL.on) return;
  var P=PP(), pos=[], col=[], s=LAND46.size; Object.keys(LAND46.map).forEach(function(k){ var L=LAND46.map[k], a=k.split('_'), x0=+a[0]*s, z0=+a[1]*s; if(Math.hypot(x0+s/2-P.x,z0+s/2-P.z)>160) return; var y=groundAt(x0+s/2,z0+s/2,P.y+20)+0.3, c=L.u===OL.uid?[0.3,1,0.5]:landMine46(L)?[0.3,0.7,1]:[1,0.3,0.3];
    [[x0,z0,x0+s,z0],[x0+s,z0,x0+s,z0+s],[x0+s,z0+s,x0,z0+s],[x0,z0+s,x0,z0]].forEach(function(e){ pos.push(e[0],y,e[1],e[2],y,e[3]); col.push(c[0],c[1],c[2],c[0],c[1],c[2]); }); });
  if(!pos.length) return; var g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(pos,3)); g.setAttribute('color',new T.Float32BufferAttribute(col,3)); LAND46.lines=new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:0.9})); scene.add(LAND46.lines); }
function landBuy46(){ if(typeof OL==='undefined'||!OL.on){ toast('土地只能在線上伺服器購買'); return; } var P=PP(), k=landKey46(P.x,P.z), L=LAND46.map[k];
  if(L){ toast(L.u===OL.uid?'這塊地已經是你的了':'這塊地已經被「'+L.n+'」買走了'); return; } if(landPublic46(P.x,P.z)){ toast('\uD83C\uDFDB 政府中心附近是公有地，不能買'); return; }
  var mine=Object.keys(LAND46.map).filter(function(q){ return LAND46.map[q].u===OL.uid; }).length, price=Math.round(LAND46.price*Math.pow(1.25,mine));
  ask('買下腳下這塊 '+LAND46.size+'×'+LAND46.size+' 的土地？價格 '+fm(price)+'（你已經有 '+mine+' 塊地，買越多越貴）',function(){ if(!payClean(price,'購買土地')) return; var v={u:OL.uid,n:NET.name||'玩家',t:{'.sv':'timestamp'},g:GU46.my?GU46.my.id:''}; fb43('PUT',OL.base+'/land/'+k,v).then(function(){ v.t=Date.now(); LAND46.map[k]=v; landLines46(true); toast('\uD83C\uDFE1 買下土地了！別人不能在這裡蓋或拆'); }).catch(function(e){ gainClean(price,'土地購買失敗退款',true); toast('❌ 購買失敗：'+e.message); }); }); }
function landSell46(){ if(typeof OL==='undefined'||!OL.on) return; var P=PP(), k=landKey46(P.x,P.z), L=LAND46.map[k]; if(!L||L.u!==OL.uid){ toast('腳下這塊不是你的地'); return; }
  ask('把這塊地賣回給政府？可拿回 '+fm(Math.round(LAND46.price*0.6)),function(){ fb43('DELETE',OL.base+'/land/'+k).then(function(){ delete LAND46.map[k]; landLines46(true); gainClean(Math.round(LAND46.price*0.6),'賣出土地'); }).catch(function(e){ toast('❌ '+e.message); }); }); }
function landInfo46(){ var P=PP(), L=landAt46(P.x,P.z); if(typeof OL==='undefined'||!OL.on) return '只有在線上伺服器才有土地'; if(landPublic46(P.x,P.z)) return '\uD83C\uDFDB 腳下是政府公有地'; return L?(L.u===OL.uid?'\uD83C\uDFE1 腳下是你的地':'\uD83D\uDEA7 腳下是「'+L.n+'」的地'+(landMine46(L)?'（公會成員，可以一起蓋）':'')):'\uD83D\uDFE9 腳下是空地，可以購買'; }
/* ---------- 3. 全服排行榜（只要連得上雲端資料庫就會上榜） ---------- */
var LB46={t:0,data:null,tab:'rich'};
function lbMyKey46(){ return (typeof ACC43!=='undefined'&&ACC43.key)?'a'+ACC43.key.slice(-16):'u'+olUid43(); }
function lbStats46(){ var b=typeof BK45==='function'?BK45().bal:0, g=gang(); return {n:String((typeof ACC43!=='undefined'&&ACC43.nick)||NET.name||'玩家').slice(0,16),rich:Math.round((CAR.money||0)+b),want:G38.wmax44||0,race:(function(){ try{ return +localStorage.getItem(LS+'race44_'+S.seed)||0; }catch(e){ return 0; } })(),turf:g?g.turf.length:0,gw:G38.gw44||0,rank:G38.cop?COP38[G38.cop.r].n:g?GANG39[g.r].n:'',ts:{'.sv':'timestamp'}}; }
function lbPush46(){ if(!OL.url) return; fb43('PUT','pub/_lb/'+lbMyKey46(),lbStats46()).catch(function(){}); }
setInterval(function(){ try{ if(gameOn()&&OL.url) lbPush46(); }catch(e){ bkgErr(e,'lb46'); } },120000);
function lbLoad46(){ return olResolve43().then(function(u){ if(!u) throw new Error('連不上雲端'); lbPush46(); return fbGet43('pub/_lb'); }).then(function(d){ LB46.data=d||{}; LB46.t=Date.now(); return LB46.data; }); }
function lbOpen46(){ var cats={rich:['\uD83D\uDCB0 財富','rich',function(v){ return fm(v); }],want:['⭐ 通緝','want',function(v){ return v+' 星'; }],race:['\uD83C\uDFC1 賽車','race',function(v){ return v?v.toFixed(1)+' 秒':''; }],turf:['\uD83D\uDEA9 地盤','turf',function(v){ return v+' 塊'; }],gw:['⚔ 火拚','gw',function(v){ return v+' 勝'; }]};
  function show(){ var C=cats[LB46.tab], L=Object.keys(LB46.data||{}).map(function(k){ var o=LB46.data[k]; o.k=k; return o; }).filter(function(o){ return o&&o[C[1]]>0; });
    L.sort(function(a,b){ return LB46.tab==='race'?a.race-b.race:b[C[1]]-a[C[1]]; }); var me=lbMyKey46();
    choice('\uD83C\uDFC6 全服排行榜・'+C[0],L.length?L.slice(0,15).map(function(o,i){ return (i<3?['\uD83E\uDD47','\uD83E\uDD48','\uD83E\uDD49'][i]:(i+1)+'.')+' '+o.n+(o.rank?'（'+o.rank+'）':'')+'　'+C[2](o[C[1]])+(o.k===me?'　← 你':''); }).join('\n'):'還沒有人上榜',Object.keys(cats).filter(function(k){ return k!==LB46.tab; }).map(function(k){ return {l:cats[k][0],fn:function(){ LB46.tab=k; show(); }}; }).concat([{l:'關閉',fn:function(){}}])); }
  toast('\uD83C\uDFC6 讀取排行榜…'); lbLoad46().then(show).catch(function(e){ toast('❌ '+e.message); }); }
/* ---------- 4. 公會（全服共用）：建立、加入、共用金庫、公會頻道、公會成員的地可以一起蓋 ---------- */
var GU46={my:null,t:0};
function gu46Load(){ try{ var o=JSON.parse(localStorage.getItem(LS+'guild46')||'null'); if(o&&o.id) GU46.my=o; }catch(e){} }
gu46Load();
function gu46Store(){ try{ if(GU46.my) localStorage.setItem(LS+'guild46',JSON.stringify(GU46.my)); else localStorage.removeItem(LS+'guild46'); }catch(e){} }
function gu46Me(){ return lbMyKey46(); }
function gu46Refresh(){ if(!GU46.my) return Promise.resolve(null); return fbGet43('pub/_guild/'+GU46.my.id).then(function(g){ if(!g||!g.mem||!g.mem[gu46Me()]){ toast('\uD83D\uDEE1 你已經不在公會「'+GU46.my.n+'」裡了'); GU46.my=null; gu46Store(); return null; } GU46.my.n=g.n; GU46.data=g; gu46Store(); return g; }); }
function gu46Open(){ olResolve43().then(function(u){ if(!u){ toast('❌ 連不上雲端'); return; } if(GU46.my) return gu46Refresh().then(function(g){ if(g) gu46Panel(g); else gu46Open(); }); return fbGet43('pub/_guild').then(function(all){ var L=Object.keys(all||{}).map(function(k){ var g=all[k]; g.id=k; return g; }).filter(function(g){ return g&&g.n; });
    choice('\uD83D\uDEE1 公會','加入公會後可以使用公會頻道、共用金庫，公會成員買的地大家都能一起蓋。',[{l:'＋ 建立公會（B$100,000）',fn:gu46Create}].concat(L.slice(0,10).map(function(g){ return {l:'\uD83D\uDEE1 '+g.n+'（'+Object.keys(g.mem||{}).length+' 人）',s:g.pw?'\uD83D\uDD12 需要入會密碼':'公開，直接加入',fn:function(){ gu46Join(g); }}; }))); }); }).catch(function(e){ toast('❌ '+e.message); }); }
function gu46Create(){ askText('公會名稱（2～12 字）：','',function(n){ n=String(n||'').trim().slice(0,12); if(n.length<2) return; askText('入會密碼（留空就是公開公會）：','',function(pw){ if(!payClean(100000,'建立公會')) return; var id='g'+Date.now().toString(36), me=gu46Me(), g={n:n,owner:me,pw:pw?sha256js43('g|'+pw):'',vault:0,t:{'.sv':'timestamp'},mem:{}}; g.mem[me]={n:NET.name||(typeof ACC43!=='undefined'&&ACC43.nick)||'玩家',r:'會長'};
  fb43('PUT','pub/_guild/'+id,g).then(function(){ GU46.my={id:id,n:n}; gu46Store(); toast('\uD83D\uDEE1 公會「'+n+'」成立了！'); }).catch(function(e){ gainClean(100000,'建立公會失敗退款',true); toast('❌ '+e.message); }); }); }); }
function gu46Join(g){ function go(){ fb43('PUT','pub/_guild/'+g.id+'/mem/'+gu46Me(),{n:NET.name||(typeof ACC43!=='undefined'&&ACC43.nick)||'玩家',r:'成員'}).then(function(){ GU46.my={id:g.id,n:g.n}; gu46Store(); toast('\uD83D\uDEE1 加入公會「'+g.n+'」'); }).catch(function(e){ toast('❌ '+e.message); }); }
  if(g.pw) askText('「'+g.n+'」的入會密碼：','',function(pw){ if(sha256js43('g|'+String(pw||''))===g.pw) go(); else toast('❌ 入會密碼錯誤'); }); else go(); }
function gu46Panel(g){ var me=gu46Me(), boss=g.owner===me, mem=Object.keys(g.mem||{}).map(function(k){ return g.mem[k].n+(k===g.owner?'（會長）':''); });
  choice('\uD83D\uDEE1 '+g.n,'成員 '+mem.length+' 人：'+mem.slice(0,12).join('、')+'\n\uD83D\uDCB0 公會金庫：'+fm(g.vault||0),[
    {l:'\uD83D\uDCB0 存錢進公會金庫',fn:function(){ askText('要存多少（現金）？','',function(v){ v=Math.round(parseAmt40(v)); if(!(v>0)) return; if(!payClean(v,'存入公會金庫')) return; fbGet43('pub/_guild/'+g.id+'/vault').then(function(cur){ return fb43('PUT','pub/_guild/'+g.id+'/vault',(+cur||0)+v); }).then(function(){ toast('\uD83D\uDCB0 已存入 '+fm(v)); gu46Event('\uD83D\uDCB0 '+(NET.name||'玩家')+' 存入公會金庫 '+fm(v)); }); }); }},
    boss?{l:'\uD83C\uDFE6 從金庫領錢（會長）',fn:function(){ askText('要領多少？','',function(v){ v=Math.round(parseAmt40(v)); if(!(v>0)) return; fbGet43('pub/_guild/'+g.id+'/vault').then(function(cur){ cur=+cur||0; if(cur<v){ toast('金庫不夠'); return; } return fb43('PUT','pub/_guild/'+g.id+'/vault',cur-v).then(function(){ gainClean(v,'公會金庫提領'); }); }); }); }}:null,
    {l:'\uD83D\uDCAC 公會頻道聊天',fn:function(){ CH46.ch='guild'; chat46Toggle(true); }},
    boss?{l:'\uD83D\uDDD1 解散公會',fn:function(){ ask('確定解散「'+g.n+'」？金庫的錢會退給會長。',function(){ fb43('DELETE','pub/_guild/'+g.id).then(function(){ if(g.vault) gainClean(g.vault,'公會解散退回金庫'); GU46.my=null; gu46Store(); toast('公會已解散'); }); }); }}:{l:'\uD83D\uDEAA 退出公會',fn:function(){ fb43('DELETE','pub/_guild/'+g.id+'/mem/'+me).then(function(){ GU46.my=null; gu46Store(); toast('已退出公會'); }); }}].filter(Boolean)); }
function gu46Event(t){ if(typeof OL!=='undefined'&&OL.on&&GU46.my) olEvent43({k:'chat',ch:'guild',g:GU46.my.id,txt:t,fn:'公會',from:'sys'}); }
/* ---------- 每幀：聊天按鈕、地界線 ---------- */
var _wu46a=workUpdate; workUpdate=function(dt){ _wu46a(dt); try{ chat46Btn(); if(typeof OL!=='undefined'&&OL.on) landLines46(false); }catch(e){ bkgErr(e,'v46a'); } };

/* ================= v46 主線任務、每日任務、等級與技能樹 ================= */
/* ---------- 統計（任務和技能都用得到） ---------- */
function ST46(){ var s=G38.st46; if(!s||typeof s!=='object') s=G38.st46={walk:0,placed:0,flowers:0,earned:0,escaped:0,raced:0,shots:0,drive:0,heist:0,day:{}}; if(!s.day) s.day={}; return s; }
function stAdd46(k,n){ var s=ST46(); s[k]=(s[k]||0)+(n||1); s.day[k]=(s.day[k]||0)+(n||1); }
var _gainClean46=gainClean; gainClean=function(v,why,quiet){ var r=_gainClean46(v,why,quiet); if(v>0&&why&&!/退款|退回|提款|領出/.test(why)) stAdd46('earned',Math.round(v)); return r; };
var _floraPick46=floraPick43; floraPick43=function(cx,cy){ var r=_floraPick46(cx,cy); if(r) stAdd46('flowers'); return r; };
var _addPiece46b=addPiece; addPiece=function(o,a,b){ var r=_addPiece46b(o,a,b); if(r&&PLACE44&&!netApplying) stAdd46('placed'); return r; };
var _race46=race44End; race44End=function(fin){ if(fin) stAdd46('raced'); return _race46(fin); };
var _wTick46=wanted44Tick; wanted44Tick=function(dt){ var before=W44.lv; _wTick46(dt); if(before>0&&W44.lv===0&&!W44.busted46) stAdd46('escaped'); W44.busted46=false; };
var _busted46=busted44; busted44=function(){ W44.busted46=true; return _busted46(); };
var LASTP46=null;
function walkTrack46(){ var P=PP(); if(LASTP46){ var d=Math.hypot(P.x-LASTP46.x,P.z-LASTP46.z); if(d<40) stAdd46(S.driving?'drive':'walk',d/VS); } LASTP46={x:P.x,z:P.z}; }
/* ---------- 等級與技能 ---------- */
function LV46(){ var l=G38.lv46; if(!l||typeof l!=='object') l=G38.lv46={xp:0,lv:1,pts:0,sk:{gun:0,drive:0,body:0,biz:0,talk:0}}; if(!l.sk) l.sk={gun:0,drive:0,body:0,biz:0,talk:0}; return l; }
var SK46={gun:{n:'\uD83C\uDFAF 槍法',d:'槍傷害 +8%、散布 -10%（每級）'},drive:{n:'\uD83C\uDFCE 駕駛',d:'被警車追時更好甩開、賽車獎金 +10%（每級）'},body:{n:'\uD83D\uDCAA 體能',d:'生命回復更快、受到傷害 -6%（每級）'},biz:{n:'\uD83D\uDCBC 經商',d:'所有現金收入 +3%（每級）'},talk:{n:'\uD83D\uDDE3 口才',d:'被查風險累積 -8%、打點和自首更便宜（每級）'}};
function xpNeed46(lv){ return Math.round(100*Math.pow(lv,1.45)); }
function xpAdd46(n,why){ var L=LV46(); L.xp+=Math.round(n); var up=0; while(L.xp>=xpNeed46(L.lv)){ L.xp-=xpNeed46(L.lv); L.lv++; L.pts++; up++; } if(up){ banner44('⬆ 升到 Lv.'+L.lv,'獲得 '+up+' 點技能點數（\uD83D\uDCF1 手機 → 技能）','#7dffb0'); snd('pick'); } else if(why) toast('✨ +'+Math.round(n)+' 經驗（'+why+'）'); try{ g38Save(); }catch(e){} lvHud46(); }
function sk46(k){ return LV46().sk[k]||0; }
function skApply46(){ try{ var k=1+(G38.gunUp44||0)*0.2+sk46('gun')*0.08; GUNS.forEach(function(G,i){ G.dmg=GUNBASE44[i]*k; if(G.sp46===undefined) G.sp46=G.spread; G.spread=G.sp46*Math.pow(0.9,sk46('gun')); }); }catch(e){ bkgErr(e,'skApply'); } }
gunUp44Apply=skApply46; setTimeout(skApply46,3200);
var _gainClean46b=gainClean; gainClean=function(v,why,quiet){ if(v>0&&why&&sk46('biz')&&!/退款|退回|提款|領出|公會|轉/.test(why)) v=Math.round(v*(1+sk46('biz')*0.03)); return _gainClean46b(v,why,quiet); };
var _heat46=heat; heat=function(n,why){ if(n>0&&sk46('talk')) n=n*Math.max(0.3,1-sk46('talk')*0.08); return _heat46(n,why); };
var _hh46=heroHurt44; heroHurt44=function(d,src){ return _hh46(d*Math.max(0.5,1-sk46('body')*0.06),src); };
var _pvpTick46=pvpTick43; pvpTick43=function(dt){ _pvpTick46(dt); if(PVP43.hp<100&&PVP43.inv<=0&&sk46('body')) PVP43.hp=Math.min(100,PVP43.hp+dt*sk46('body')*0.8); };
var _w44Tick46=wanted44Tick; wanted44Tick=function(dt){ if(W44.lv&&sk46('drive')&&S.driving&&W44.cool>0) W44.seen-=dt*sk46('drive')*0.12; return _w44Tick46(dt); };
function skillOpen46(){ var L=LV46(); choice('\uD83E\uDDE0 技能（Lv.'+L.lv+'・可用點數 '+L.pts+'）','經驗 '+L.xp+' / '+xpNeed46(L.lv)+'　完成主線、每日任務、火拚、賽車都會得到經驗。每項技能最多 10 級。',Object.keys(SK46).map(function(k){ var lv=L.sk[k]||0; return {l:SK46[k].n+' Lv.'+lv+(lv<10&&L.pts>0?'　＋ 升級':''),s:SK46[k].d,fn:function(){ if(L.pts<=0){ toast('沒有技能點數（升級就會得到）'); return; } if(lv>=10){ toast('已經滿級'); return; } L.pts--; L.sk[k]=lv+1; skApply46(); g38Save(); toast(SK46[k].n+' 升到 Lv.'+(lv+1)); setTimeout(skillOpen46,50); }}; })); }
/* ---------- 主線任務：從新手到頂點 ---------- */
var QL46=[
  {n:'走進城市',d:'走到任何一座城市的政府中心附近',x:60,m:5000,ok:function(){ var P=PP(), L=nearestTowns(P.x,P.z,1)[0]; if(!L) return false; var gp=govPos(L.c); return Math.hypot(P.x-gp.x,P.z-gp.z)<70; }},
  {n:'第一份工作',d:'在「\uD83D\uDCBC 職業生涯」完成一份工作',x:80,m:8000,ok:function(){ return ((CAR.stats&&CAR.stats.done)||0)>0; }},
  {n:'開一個銀行戶頭',d:'把錢存進銀行（\uD83D\uDCF1 手機 → 網路銀行）',x:60,m:5000,ok:function(){ return BK45().bal>0||BK45().fix.length>0; }},
  {n:'考一張證照',d:'在「\uD83C\uDFDB 政府與經濟」考取任何證照',x:80,m:10000,ok:function(){ return Object.keys(G38.lic||{}).length>0; }},
  {n:'當老闆',d:'在「\uD83C\uDFDB 政府與經濟」開一間公司',x:120,m:30000,ok:function(){ return (G38.cos||[]).length>0; }},
  {n:'選一條路',d:'加入警界或加入幫派（槍械行旁的夜店或警察局）',x:150,m:30000,ok:function(){ return !!(G38.cop||gang()); }},
  {n:'街頭洗禮',d:'贏一場街頭火拚（夜店「打聽消息」或警察局「接受火拚報案」）',x:200,m:60000,ok:function(){ return (G38.gw44||0)>=1; }},
  {n:'飆車族',d:'在任何模式完成一次街頭賽車（警匪城市或賽車模式）',x:150,m:50000,ok:function(){ return ST46().raced>0; }},
  {n:'有個家',d:'買一棟房子（✨ 奢華人生 → 豪宅）',x:200,m:100000,ok:function(){ return lux().homes.length>0; }},
  {n:'千萬身價',d:'現金＋存款＋資產超過 B$1,000 萬',x:300,m:300000,ok:function(){ return (CAR.money||0)+BK45().bal+fame()>=1e7; }},
  {n:'獨當一面',d:'警界升到分局長以上，或幫派升到堂主以上',x:400,m:500000,ok:function(){ return !!((G38.cop&&G38.cop.r>=4)||(gang()&&gang().r>=3)); }},
  {n:'金庫大盜或神探',d:'成功搶一次銀行，或在警察局職位升到警政署長以上',x:600,m:1000000,ok:function(){ return ST46().heist>0||!!(G38.cop&&G38.cop.r>=6); }},
  {n:'登峰造極',d:'成為國家安全局局長，或成為地下皇帝',x:2000,m:10000000,ok:function(){ return !!((G38.cop&&G38.cop.r>=COP38.length-1)||(gang()&&gang().r>=GANG39.length-1)); }}];
function QS46(){ var q=G38.q46; if(!q||typeof q!=='object') q=G38.q46={i:0}; return q; }
/* ---------- 每日任務（每天換 3 個） ---------- */
var DAILY46=[{k:'walk',n:'走路 300 格',t:300},{k:'placed',n:'放 40 塊積木',t:40},{k:'flowers',n:'摘 5 朵花',t:5},{k:'earned',n:'賺 B$5 萬',t:50000},{k:'drive',n:'開車 800 格',t:800},{k:'escaped',n:'甩掉一次通緝',t:1},{k:'raced',n:'完成一場賽車',t:1},{k:'gwwin',n:'贏一場火拚',t:1},{k:'deposit',n:'在銀行存款 1 次',t:1}];
function today46(){ var d=new Date(); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); }
function DQ46(){ var s=ST46(), t=today46(); if(G38.dq46&&G38.dq46.d===t) return G38.dq46; var h=hrand('daily:'+t), pool=DAILY46.slice(), pick=[]; while(pick.length<3){ var i=Math.floor(h()*pool.length); pick.push(pool.splice(i,1)[0].k); } s.day={}; G38.dq46={d:t,list:pick,done:{}}; return G38.dq46; }
var _gw46=gw44End; gw44End=function(win,quiet){ var was=GW44.on; _gw46(win,quiet); if(was&&win){ stAdd46('gwwin'); xpAdd46(GW44.cop?60:50,'贏得火拚'); } };
var _bk46=bank45Act; bank45Act=function(a){ var b0=BK45().bal; _bk46(a); if((a==='dep'||a==='depall')&&BK45().bal>b0) stAdd46('deposit'); };
/* ---------- 任務追蹤列 ---------- */
(function(){ var st=document.createElement('style'); st.textContent='#bkg-root .bkg-q46{position:absolute;right:12px;top:330px;z-index:24;width:200px;display:none;padding:6px 9px;border-radius:12px;background:rgba(10,8,24,.62);color:#fff;font:12px system-ui,sans-serif;cursor:pointer}#bkg-root .bkg-q46 b{color:#ffd36a}#bkg-root .bkg-q46 small{display:block;opacity:.8;margin-top:2px}#bkg-root .bkg-q46 .lv{color:#7dffb0;font-weight:bold}#bkg-root .bkg-q46.min small{display:none}'; root.appendChild(st);
  var q=document.createElement('div'); q.className='bkg-q46'; root.appendChild(q); q.addEventListener('click',function(e){ e.stopPropagation(); questOpen46(); }); q.addEventListener('pointerdown',function(e){ e.stopPropagation(); }); })();
function lvHud46(){ var el=$('.bkg-q46'); if(!el) return; if(!gameOn()||S.mode==='survival'&&!S.walking){ el.style.display='none'; return; } var Q=QS46(), L=LV46(), cur=QL46[Q.i], D=DQ46(), s=ST46(), dl=D.list.filter(function(k){ return !D.done[k]; }).length;
  el.style.display=window.innerWidth<520?'none':'block'; el.innerHTML='<span class="lv">Lv.'+L.lv+'</span>'+(L.pts?' <b>（'+L.pts+' 技能點）</b>':'')+'<br>'+(cur?'\uD83D\uDCDC 主線 '+(Q.i+1)+'/'+QL46.length+'：<b>'+cur.n+'</b><small>'+cur.d+'</small>':'\uD83D\uDCDC 主線全部完成 \uD83D\uDC51')+'<small>\uD83D\uDCC5 每日任務剩 '+dl+' 個（點這裡看）</small>'; }
function questTick46(){ var Q=QS46(), cur=QL46[Q.i]; if(cur){ var ok=false; try{ ok=cur.ok(); }catch(e){} if(ok){ Q.i++; gainClean(cur.m,'主線任務：'+cur.n); xpAdd46(cur.x); banner44('\uD83D\uDCDC 主線完成：'+cur.n,'獎勵 '+fm(cur.m)+'・經驗 +'+cur.x,'#ffd36a'); achCheck(); g38Save(); } }
  var D=DQ46(), s=ST46(); D.list.forEach(function(k){ if(D.done[k]) return; var t=DAILY46.filter(function(q){ return q.k===k; })[0]; if(t&&(s.day[k]||0)>=t.t){ D.done[k]=1; var m=20000+LV46().lv*3000; gainClean(m,'每日任務：'+t.n); xpAdd46(40,'每日任務'); toast('\uD83D\uDCC5 每日任務完成：'+t.n); if(D.list.every(function(q){ return D.done[q]; })){ gainClean(100000,'每日任務全部完成'); xpAdd46(100,'每日全勤'); } g38Save(); } }); lvHud46(); }
function questOpen46(){ var Q=QS46(), D=DQ46(), s=ST46(), cur=QL46[Q.i];
  var main=QL46.map(function(q,i){ return (i<Q.i?'✅ ':i===Q.i?'\uD83D\uDC49 ':'\uD83D\uDD12 ')+(i+1)+'. '+q.n+(i===Q.i?'：'+q.d:''); }).join('\n');
  var day=D.list.map(function(k){ var t=DAILY46.filter(function(q){ return q.k===k; })[0]; return (D.done[k]?'✅ ':'⬜ ')+t.n+'（'+Math.min(t.t,Math.round(s.day[k]||0))+' / '+t.t+'）'; }).join('\n');
  choice('\uD83D\uDCDC 任務','【主線】\n'+main+'\n\n【今日任務】每個 B$'+(20000+LV46().lv*3000).toLocaleString()+'＋經驗，三個都完成再加 B$10 萬\n'+day,[{l:'\uD83E\uDDE0 技能（Lv.'+LV46().lv+'，'+LV46().pts+' 點）',fn:skillOpen46},{l:'關閉',fn:function(){}}]); }
var Q46T=0;
var _wu46b=workUpdate; workUpdate=function(dt){ _wu46b(dt); if(!gameOn()) return; Q46T+=dt; if(Q46T<1) return; Q46T=0; try{ walkTrack46(); questTick46(); }catch(e){ bkgErr(e,'quest46'); } };
var _raceEnd46b=race44End; race44End=function(fin){ var r=_raceEnd46b(fin); if(fin){ xpAdd46(40,'完成賽車'); if(sk46('drive')) gainClean(sk46('drive')*6000,'駕駛技能加給'); } return r; };

/* ================= v46 搶銀行任務、股市與房市、災後重建標案 ================= */
/* ---------- 1. 搶銀行：踩點 → 鑽開金庫（守住 30 秒）→ 帶著錢甩掉警察 ---------- */
var HE46={on:false,ph:'',t:0,need:30,x:0,z:0,bag:0,cd:0,bar:null};
(function(){ var st=document.createElement('style'); st.textContent='#bkg-root .bkg-he46{position:absolute;left:50%;top:120px;transform:translateX(-50%);z-index:31;display:none;min-width:240px;padding:6px 12px;border-radius:12px;background:rgba(40,0,10,.75);color:#fff;font:bold 13px sans-serif;text-align:center;border:1px solid #ff4a6a}#bkg-root .bkg-he46 i{display:block;height:7px;margin-top:4px;border-radius:4px;background:#333;overflow:hidden}#bkg-root .bkg-he46 b{display:block;height:100%;background:linear-gradient(90deg,#ffd23a,#ff4a6a)}'; root.appendChild(st);
  var b=document.createElement('div'); b.className='bkg-he46'; b.innerHTML='<span></span><i><b style="width:0"></b></i>'; root.appendChild(b); HE46.bar=b; })();
function bankNear46(r){ var P=PP(), best=null, bd=r||40; pieces.forEach(function(p){ if(p.t!=='BANK45') return; var d=Math.hypot(p.x+7-P.x,p.z+6-P.z); if(d<bd){ bd=d; best=p; } }); return best; }
function heist46Plan(){ if(HE46.on){ toast('行動進行中'); return; } if(HE46.cd>0){ toast('風頭還沒過，'+Math.ceil(HE46.cd)+' 秒後再說'); return; } if(W44.lv>0){ toast('你正被通緝，先避避風頭'); return; } if(copDuty44()){ toast('警察不能搶銀行'); return; }
  var g=gang(), crew=Math.min(6,g?(G38.crew||0):0), bk=bankNear46(60);
  if(!bk){ choice('\uD83C\uDFE6 搶銀行計畫','附近 60 格內沒有銀行分行（新城鎮的警察局旁邊才有）。',[{l:'\uD83C\uDFD7 在這裡蓋一間銀行分行（B$200 萬）',s:'蓋好就能在這裡營業或當作目標',fn:function(){ if(!payClean(2000000,'興建銀行分行')) return; var P=PP(); var r=addPiece({t:'BANK45',x:Math.round(P.x/2)*2+6,y:Math.round(groundAt(P.x,P.z,P.y+10)/PH),z:Math.round(P.z/2)*2+6,r:0,c:0,m:0},true); if(r) toast('\uD83C\uDFE6 銀行分行完工'); else { gainClean(2000000,'興建失敗退款',true); toast('這裡放不下，換個空地再試'); } }},{l:'算了',fn:function(){}}]); return; }
  choice('\uD83C\uDFE6 搶銀行計畫','目標：'+STORENAME.bank45+(g?'\n帶上 '+crew+' 個小弟（小弟越多，鑽金庫越快、掩護火力越強）':'\n一個人單幹很危險，加入幫派可以帶小弟')+'\n\n流程：鑽開金庫（守住 30 秒）→ 拿錢 → 甩掉所有警察才算成功。被抓或倒下，錢就沒了。',
    [{l:'\uD83D\uDCB0 動手！',s:'馬上會被通緝 3 星，特勤隊很快就到',fn:function(){ heist46Start(bk,crew); }},{l:'再想想',fn:function(){}}]); }
function heist46Start(bk,crew){ HE46.on=true; HE46.ph='drill'; HE46.t=0; HE46.need=Math.max(14,30-crew*2.5-sk46('gun')*0.5); HE46.x=bk.x+7; HE46.z=bk.z+6; HE46.bag=0; HE46.allies=[];
  var g=gang(); if(g&&crew>0){ for(var i=0;i<crew;i++){ var P=PP(), a=gwNpc44('ally',P.x+(i%3)*2-2,P.y,P.z+3,g.nm+'兄弟',0x1f4fd0); if(a){ HE46.allies.push(a); } } }
  wanted44(3,'搶銀行',HE46.x,HE46.z); W44.lv=Math.max(W44.lv,3); W44.seen=clock; wanted44Hud(); siren(); banner44('\uD83C\uDFE6 搶銀行開始！','守在金庫旁邊（銀行 10 格內）直到鑽開','#ff4a6a'); navTarget={n:'\uD83C\uDFE6 金庫',x:HE46.x,y:PP().y,z:HE46.z}; }
function heist46Tick(dt){ HE46.cd=Math.max(0,HE46.cd-dt); var bar=HE46.bar; if(!HE46.on){ bar.style.display='none'; return; } bar.style.display='block'; var P=PP(), d=Math.hypot(P.x-HE46.x,P.z-HE46.z);
  if(HE46.ph==='drill'){ if(d<12&&!S.driving){ HE46.t+=dt*(1+HE46.allies.filter(function(v){ return !v.dead; }).length*0.08); } W44.lv=Math.max(W44.lv,3); W44.seen=clock;
    bar.firstChild.textContent=d<12?'\uD83D\uDD29 鑽金庫中… '+Math.floor(HE46.t/HE46.need*100)+'%':'⚠ 回到金庫旁邊（'+Math.round(d)+' 格）'; bar.lastChild.firstChild.style.width=Math.min(100,HE46.t/HE46.need*100)+'%';
    if(HE46.t>=HE46.need){ HE46.ph='run'; var g=gang(); HE46.bag=Math.round((1500000+Math.random()*2500000)*(1+(g?g.r*0.25:0))*(1+HE46.allies.length*0.08)); W44.lv=Math.max(W44.lv,4); W44.seen=clock; navTarget=null; banner44('\uD83D\uDCB0 金庫打開了！','拿到 '+fm(HE46.bag)+'，現在甩掉警察（通緝歸零才算成功）','#ffd23a'); } return; }
  if(HE46.ph==='run'){ bar.firstChild.textContent='\uD83D\uDCB0 '+fm(HE46.bag)+'　\uD83D\uDEA8 甩掉警察！（目前 '+W44.lv+' 星）'; bar.lastChild.firstChild.style.width=(100-W44.lv*20)+'%'; if(W44.lv===0) heist46End(true); } }
function heist46End(ok,why){ if(!HE46.on) return; HE46.on=false; HE46.cd=300; navTarget=null; HE46.allies.forEach(function(v){ if(!v.dead){ v.keep=false; v.g44=null; } }); HE46.allies=[];
  if(ok&&HE46.bag){ gainDirty(HE46.bag,'搶銀行得手'); stAdd46('heist'); xpAdd46(250,'搶銀行成功'); var g=gang(); if(g) gJh(120); banner44('\uD83C\uDFC6 搶案成功','黑錢 +'+fm(HE46.bag)+'（記得去當鋪銷贓）','#ffd23a'); achCheck(); }
  else banner44('\uD83D\uDC80 搶案失敗',why||'錢都被警方查扣了','#ff4a6a'); HE46.bag=0; g38Save(); }
var _busted46c=busted44; busted44=function(){ if(HE46.on) heist46End(false,'被逮捕，贓款全部被查扣'); return _busted46c(); };
var _wasted46c=wasted44; wasted44=function(why){ if(HE46.on) heist46End(false,'倒下了，贓款被警方查扣'); return _wasted46c(why); };
ACH38.push(['heist','\uD83C\uDFE6 金庫大盜','成功搶一次銀行',function(){ return ST46().heist>0; }]);
/* 銀行分行裡加一個「搶銀行」選項（只有在實體分行才看得到） */
var _bkRender46=bank45Render; bank45Render=function(){ _bkRender46(); var el=$('.bkg-bank45 .bd'); if(!el||!bankNear46(25)||copDuty44()) return; if(el.querySelector('[data-b45=heist]')) return; var d=document.createElement('div'); d.innerHTML='<button data-b45="heist" style="width:100%;margin-top:10px;background:#8a1020">\uD83D\uDD2B 搶銀行……</button>'; el.appendChild(d); };
var _bkAct46=bank45Act; bank45Act=function(a){ if(a==='heist'){ $('.bkg-bank45').classList.remove('open'); heist46Plan(); return; } return _bkAct46(a); };
/* ---------- 2. 股市（所有玩家看到同樣的價格）與房市 ---------- */
var STK46=[{k:'BRK',n:'積木電子',p:180,v:0.035},{k:'JLS',n:'嘉瀾航運',p:65,v:0.03},{k:'NEO',n:'霓虹娛樂',p:42,v:0.055},{k:'TSB',n:'台積木半導體',p:620,v:0.025},{k:'CTY',n:'城市建設',p:88,v:0.03},{k:'SPX',n:'太空探索',p:240,v:0.07},{k:'BLK',n:'黑金控股',p:33,v:0.08},{k:'GRN',n:'綠能電力',p:120,v:0.04}];
var STKT46=60000;
function stkNoise46(k,i){ var r=hrand('stk:'+k+':'+i); return (r()+r()+r()-1.5)/1.5; }
function stkPrice46(s,at){ var i=Math.floor((at||Date.now())/STKT46), base=Math.floor(i/200)*200, p=s.p*Math.exp(stkNoise46(s.k,'b'+Math.floor(i/1000))*0.4); for(var j=base;j<=i;j++){ p*=1+stkNoise46(s.k,j)*s.v; } var cyc=Math.sin(i/37+s.p)*0.08; return Math.max(1,Math.round(p*(1+cyc)*100)/100); }
function PF46(){ var p=G38.pf46; if(!p||typeof p!=='object') p=G38.pf46={h:{},cost:{}}; return p; }
function reIndex46(at){ var i=Math.floor((at||Date.now())/STKT46); return Math.round(100*(1+Math.sin(i/90)*0.12+stkNoise46('RE',Math.floor(i/30))*0.05)*10)/10; }
function stkOpen46(){ var P=PF46(), now=Date.now(), tot=0; var rows=STK46.map(function(s){ var p=stkPrice46(s,now), p0=stkPrice46(s,now-STKT46*10), ch=(p/p0-1)*100, h=P.h[s.k]||0; tot+=h*p; return {s:s,p:p,ch:ch,h:h}; });
  choice('\uD83D\uDCC8 積木證券交易所','股價每分鐘變動，所有玩家看到的價格都一樣。\n持股市值 '+fm(Math.round(tot))+'　\uD83C\uDFE0 房市指數 '+reIndex46(now)+'（影響你的豪宅估價）',rows.map(function(r){ return {l:(r.ch>=0?'\uD83D\uDD3A':'\uD83D\uDD3B')+' '+r.s.n+'　$'+r.p.toLocaleString()+'（'+(r.ch>=0?'+':'')+r.ch.toFixed(1)+'%）',s:r.h?'持有 '+r.h+' 股，市值 '+fm(Math.round(r.h*r.p))+'，平均成本 $'+(P.cost[r.s.k]/r.h).toFixed(1):'點一下買賣',fn:function(){ stkTrade46(r.s); }}; }).concat([{l:'關閉',fn:function(){}}])); }
function stkTrade46(s){ var P=PF46(), p=stkPrice46(s), h=P.h[s.k]||0;
  choice('\uD83D\uDCC8 '+s.n+'（'+s.k+'）','現價 $'+p.toLocaleString()+'／股　手續費 0.3%\n你有 '+h+' 股　現金 '+fm(CAR.money||0),[
    {l:'買進（輸入股數）',fn:function(){ askText('買幾股？（現在最多 '+Math.floor((CAR.money||0)/(p*1.003))+' 股）','',function(n){ n=Math.floor(+n||0); if(n<=0) return; var c=Math.round(n*p*1.003); if(!payClean(c,'買進 '+s.n+' '+n+' 股')) return; P.h[s.k]=(P.h[s.k]||0)+n; P.cost[s.k]=(P.cost[s.k]||0)+c; g38Save(); setTimeout(function(){ stkTrade46(s); },50); }); }},
    h?{l:'賣出（輸入股數）',fn:function(){ askText('賣幾股？（有 '+h+' 股）',String(h),function(n){ n=Math.min(h,Math.floor(+n||0)); if(n<=0) return; var v=Math.round(n*stkPrice46(s)*0.997), avg=(P.cost[s.k]||0)/h; P.h[s.k]-=n; P.cost[s.k]=Math.max(0,(P.cost[s.k]||0)-avg*n); if(!P.h[s.k]){ delete P.h[s.k]; delete P.cost[s.k]; } gainClean(v,'賣出 '+s.n+' '+n+' 股'); var pl=v-avg*n; toast(pl>=0?'\uD83D\uDCC8 獲利 '+fm(Math.round(pl)):'\uD83D\uDCC9 虧損 '+fm(Math.round(-pl))); g38Save(); setTimeout(function(){ stkTrade46(s); },50); }); }}:null,
    {l:'⬅ 回到行情',fn:stkOpen46}].filter(Boolean)); }
/* 房市：每天豪宅估價跟著房市指數變動 */
var _day46=V39.City.day; V39.City.day=function(){ var a=reIndex46(Date.now()-STKT46*30), b=reIndex46(); _day46(); try{ var k=b/a; if(Math.abs(k-1)>0.001) lux().homes.forEach(function(h){ h.v=Math.round(h.v*k); }); }catch(e){ bkgErr(e,'re46'); } };
/* 身價也算股票 */
var _fame46=fame; fame=function(){ var v=_fame46(), P=PF46(); try{ STK46.forEach(function(s){ if(P.h[s.k]) v+=P.h[s.k]*stkPrice46(s); }); }catch(e){} return Math.round(v); };
/* ---------- 3. 天災結束後，政府發包災後重建標案 ---------- */
var _endDis46=endDisaster; endDisaster=function(msg){ var d=DIS.cur, k=d&&d.k; _endDis46(msg); if(!k) return; try{ var P=PP(), L=nearestTowns(P.x,P.z,1)[0]; if(!L) return; var T=tendNew40('repair',L.c.name,'gov'); T.bud=Math.max(T.bud,{tsunami:3e8,quake:2e8,tornado:1.2e8}[k]||1e8); T.floor=Math.round(T.bud*0.88); T.n=L.c.name+({tsunami:'海嘯',quake:'地震',tornado:'龍捲風'}[k]||'天災')+'災後重建工程'; toast('\uD83D\uDCD1 政府緊急發包：'+T.n+'（預算 '+fm(T.bud)+'），公司可以去投標'); }catch(e){ bkgErr(e,'dis46'); } };
var _wu46c=workUpdate; workUpdate=function(dt){ _wu46c(dt); if(!gameOn()) return; try{ heist46Tick(dt); }catch(e){ bkgErr(e,'heist46'); } };

/* ================= v46 手機 App 整合、城市生活（夜晚作息、大眾運輸、油料與停車）、線上警匪同步 ================= */
/* ---------- 1. 手機 App：把分散的功能都放進手機 ---------- */
function nav46(){ var P=PP(), L=nearestTowns(P.x,P.z,1)[0], opts=[];
  function add(n,x,y,z){ opts.push({l:n,s:Math.round(Math.hypot(x-P.x,z-P.z)/VS)+' 格',fn:function(){ navTarget={n:n,x:x,y:y,z:z}; toast('\uD83E\uDDED 導航到 '+n+'（看小地圖上的箭頭）'); }}); }
  if(L){ var gp=govPos(L.c); add('\uD83C\uDFDB '+L.c.name+' 政府中心',gp.x,gp.y,gp.z+20); }
  var want={BANK45:'\uD83C\uDFE6 銀行',GUNSHOP44:'\uD83D\uDD2B 槍械行',POLICE44:'\uD83D\uDE93 警察局',CLUB44:'\uD83E\uDEA9 夜店',CONV44:'\uD83C\uDFEA 便利商店',PAWN44:'\uD83D\uDC8D 當鋪',CASINO39:'\uD83C\uDFB0 賭場',LUXCAR39:'\uD83C\uDFCE 豪車展示中心',BUSSTOP:'\uD83D\uDE8C 公車站'}, best={};
  pieces.forEach(function(p){ if(!want[p.t]) return; var d=Math.hypot(p.x-P.x,p.z-P.z); if(!best[p.t]||d<best[p.t].d) best[p.t]={d:d,p:p}; });
  Object.keys(best).forEach(function(k){ var p=best[k].p; add(want[k],p.x+4,p.y*PH,p.z+8); });
  lux().homes.forEach(function(h){ if(h.built&&h.seed===S.seed) add('\uD83C\uDFE0 我的'+h.n,h.built.x,h.built.y*PH||P.y,h.built.z); });
  if(!opts.length){ toast('附近沒有可以導航的地點'); return; } choice('\uD83D\uDDFA 導航','選擇目的地：',opts.concat([{l:'❌ 取消導航',fn:function(){ navTarget=null; }}])); }
function taxi46(){ if(S.driving){ toast('你已經在車上了'); return; } if(!payClean(500,'叫車')) return; if(!summonVeh('g_taxi')) gainClean(500,'叫車失敗退款',true); }
function crew46(){ var g=gang(); if(!g){ toast('要先加入幫派才有小弟'); return; } if(G38.dirty<10000){ toast('叫小弟要 B$1 萬黑錢'); return; } G38.dirty-=10000; var n=Math.min(4,Math.max(1,G38.crew||1)), P=PP(), L=[];
  for(var i=0;i<n;i++){ var a=gwNpc44('ally',P.x+(i%2?3:-3),P.y,P.z-3-i,g.nm+'兄弟',0x1f4fd0); if(a){ a.until46=clock+180; L.push(a); } } toast('\uD83D\uDC65 '+n+' 個小弟來了，跟著你 3 分鐘'); CREW46=CREW46.concat(L); }
var CREW46=[];
function wantedApp46(){ var lv=W44.lv; choice('\uD83D\uDEA8 通緝狀態',lv?'目前通緝 '+'★'.repeat(lv)+'☆'.repeat(5-lv)+'\n躲到警察看不到的地方，一段時間後會降低。':'目前沒有被通緝 ✅\n最高紀錄 '+(G38.wmax44||0)+' 星',lv?[{l:'\uD83D\uDE4B 線上自首（罰款 '+fm(lv*12000)+'）',fn:function(){ if(payAny(lv*12000,'線上自首罰款')){ wanted44Clear(true); toast('\uD83D\uDE4B 自首完成，通緝解除'); } }},gang()&&gang().r>=3?{l:'\uD83E\uDD2B 打電話打點（黑錢 '+fm(Math.round(lv*40000*(1-sk46('talk')*0.05)))+'）',fn:function(){ var c=Math.round(lv*40000*(1-sk46('talk')*0.05)); if(G38.dirty>=c){ G38.dirty-=c; wanted44Clear(true); toast('\uD83E\uDD2B 這件事就當沒發生過'); } else toast('黑錢不夠'); }}:null,{l:'關閉',fn:function(){}}].filter(Boolean):[{l:'關閉',fn:function(){}}]); }
var _devHome46=devHome; devHome=function(){ _devHome46(); try{ var g=DEV.fr.querySelector('.bkg-dev-apps'); if(!g) return;
  [['\uD83D\uDCDC','任務',questOpen46],['\uD83E\uDDE0','技能',skillOpen46],['\uD83D\uDCC8','股票',stkOpen46],['\uD83D\uDEA8','通緝',wantedApp46],['\uD83D\uDDFA','導航',nav46],['\uD83D\uDE95','叫車',taxi46],['\uD83D\uDE87','大眾運輸',function(){ transit46(true); }],['⛽','道路救援',fuelRescue46],['\uD83D\uDC65','叫小弟',crew46],['\uD83D\uDCAC','聊天',function(){ chat46Toggle(true); }],['\uD83C\uDFC6','排行榜',lbOpen46],['\uD83D\uDEE1','公會',gu46Open],['\uD83C\uDFE1','土地',land46App],['\uD83C\uDFE6','搶銀行',heist46Plan]].forEach(function(a){ var b=document.createElement('button'); b.innerHTML='<span>'+a[0]+'</span><em>'+a[1]+'</em>'; b.onclick=function(){ devClose(); a[2](); }; g.appendChild(b); }); }catch(e){ bkgErr(e,'dev46'); } };
function land46App(){ choice('\uD83C\uDFE1 土地（線上伺服器）',landInfo46()+'\n買下的地別人不能蓋或拆；公會成員的地可以一起蓋。',[{l:'\uD83C\uDFE1 買下腳下這塊地',fn:landBuy46},{l:'\uD83D\uDCB1 賣掉腳下這塊地',fn:landSell46},{l:'關閉',fn:function(){}}]); }
/* ---------- 2. 夜晚作息：晚上大部分路人回家，夜店附近反而熱鬧 ---------- */
var CLUBS46={t:-99,L:[]};
function clubs46(){ if(clock-CLUBS46.t>5){ CLUBS46.t=clock; CLUBS46.L=[]; pieces.forEach(function(p){ if(p.t==='CLUB44') CLUBS46.L.push(p); }); } return CLUBS46.L; }
var _civ46=civAI44; civAI44=function(v,dt){ if(isNight()&&v.id%3!==0&&!v.keep){ var nearClub=clubs46().some(function(p){ return Math.hypot(p.x-v.x,p.z-v.z)<60; }); if(!nearClub){ if(!v.home46){ v.home46=1; v.obj.visible=false; } return {stop:true}; } } if(v.home46){ v.home46=0; v.obj.visible=true; } return _civ46(v,dt); };
/* ---------- 3. 大眾運輸：在公車站或政府中心搭公車／捷運到別的城市 ---------- */
function transit46(anywhere){ var P=PP(); var stop=false; pieces.forEach(function(p){ if(!stop&&p.t==='BUSSTOP'&&Math.hypot(p.x-P.x,p.z-P.z)<14) stop=true; }); var L0=nearestTowns(P.x,P.z,1)[0]; if(L0){ var gp=govPos(L0.c); if(Math.hypot(gp.x-P.x,gp.z-P.z)<70) stop=true; }
  if(!stop&&!anywhere){ toast('要在公車站或政府中心附近才能搭車'); return; } if(S.driving){ toast('先下車'); return; }
  var L=nearestTowns(P.x,P.z,7).filter(function(t){ var g=govPos(t.c); return Math.hypot(g.x-P.x,g.z-P.z)>90; }).slice(0,6); if(!L.length){ toast('附近沒有其他城市'); return; }
  choice('\uD83D\uDE87 大眾運輸',(stop?'':'（叫車到最近的站，多收 B$100）\n')+'選擇要去的城市：',L.map(function(t){ var g=govPos(t.c), d=Math.hypot(g.x-P.x,g.z-P.z), fare=Math.round(30+d/VS*0.4)+(stop?0:100); return {l:(d>900?'\uD83D\uDE87 捷運':'\uD83D\uDE8C 公車')+' → '+t.c.name,s:Math.round(d/VS)+' 格・車資 '+fm(fare),fn:function(){ if(W44.lv>0){ toast('\uD83D\uDEA8 你正被通緝，車站有警察，不能搭車'); return; } if(!payClean(fare,'大眾運輸車資')) return; transitGo46(g); }}; })); }
function transitGo46(g){ var f=document.createElement('div'); f.style.cssText='position:absolute;inset:0;z-index:95;background:#000;opacity:0;transition:opacity .6s;display:flex;align-items:center;justify-content:center;color:#fff;font:bold 20px sans-serif'; f.textContent='\uD83D\uDE87 搭乘中……'; root.appendChild(f); setTimeout(function(){ f.style.opacity='1'; },10);
  setTimeout(function(){ if(!S.walking) setWalking(true); spawnHeroAt(g.x+6,g.z+28); stAdd46('walk',30); setTimeout(function(){ f.style.opacity='0'; setTimeout(function(){ f.remove(); },700); },900); },800); }
/* 公車站旁邊顯示搭車按鈕 */
(function(){ var b=document.createElement('button'); b.className='bkg-transit46'; b.style.cssText='position:absolute;left:50%;bottom:196px;transform:translateX(-50%);z-index:26;display:none;padding:8px 14px;border-radius:14px;border:2px solid #33e1ff;background:rgba(5,30,50,.85);color:#dffaff;font:bold 13px sans-serif;cursor:pointer'; b.textContent='\uD83D\uDE8C 搭公車／捷運'; root.appendChild(b); b.addEventListener('click',function(e){ e.stopPropagation(); transit46(false); }); b.addEventListener('pointerdown',function(e){ e.stopPropagation(); }); })();
var TR46T=0;
function transitHint46(dt){ TR46T+=dt; if(TR46T<0.6) return; TR46T=0; var b=$('.bkg-transit46'); if(!b) return; var P=PP(), on=false; if(S.walking&&!S.driving) pieces.forEach(function(p){ if(!on&&p.t==='BUSSTOP'&&Math.hypot(p.x-P.x,p.z-P.z)<8) on=true; }); b.style.display=on?'block':'none'; }
/* ---------- 4. 油料與停車（警匪城市、白手起家、賽車、生存模式才有；沙盒模式不用加油） ---------- */
function fuelOn46(){ return S.mode==='survival'||!!(typeof MODE44!=='undefined'&&MODE44.k); }
function fuel46(){ if(G38.fuel46===undefined) G38.fuel46=100; return G38.fuel46; }
var FUEL46={last:null,warn:0,park:null};
function fuelTick46(dt){ if(!fuelOn46()||!S.driving||!veh){ FUEL46.last=null; return; } var p=veh.pos; if(FUEL46.last){ var d=Math.hypot(p.x-FUEL46.last.x,p.z-FUEL46.last.z); if(d<30) G38.fuel46=Math.max(0,fuel46()-d/35); } FUEL46.last={x:p.x,z:p.z};
  if(fuel46()<=0){ veh.speed=Math.max(-2,Math.min(2,veh.speed)); if(clock-FUEL46.warn>8){ FUEL46.warn=clock; toast('⛽ 沒油了！到政府中心旁加油，或用手機「道路救援」'); } } else if(fuel46()<15&&clock-FUEL46.warn>30){ FUEL46.warn=clock; toast('⛽ 油快沒了（剩 '+Math.round(fuel46())+'%）'); } }
function fuelRescue46(){ if(!payClean(1200,'道路救援加油')) return; G38.fuel46=100; toast('⛽ 救援車幫你加滿油了'); }
function fuelStation46(){ var P=PP(), L=nearestTowns(P.x,P.z,1)[0]; if(!L) return false; var gp=govPos(L.c); return Math.hypot(gp.x-P.x,gp.z-P.z)<70; }
(function(){ var b=document.createElement('button'); b.className='bkg-fuel46'; b.style.cssText='position:absolute;right:12px;top:292px;z-index:26;display:none;padding:5px 10px;border-radius:12px;border:0;background:rgba(0,0,0,.6);color:#fff;font:bold 12px sans-serif;cursor:pointer'; root.appendChild(b); b.addEventListener('click',function(e){ e.stopPropagation(); if(!fuelStation46()){ toast('要到城市政府中心附近才有加油站（或用手機「道路救援」）'); return; } var need=Math.ceil((100-fuel46())*6); if(need<=0){ toast('油箱是滿的'); return; } if(payClean(need,'加油')){ G38.fuel46=100; toast('⛽ 加滿了'); } }); b.addEventListener('pointerdown',function(e){ e.stopPropagation(); }); })();
function fuelHud46(){ var b=$('.bkg-fuel46'); if(!b) return; if(!fuelOn46()||!S.driving){ b.style.display='none'; return; } b.style.display='block'; var f=Math.round(fuel46()); b.textContent='⛽ '+f+'%'+(fuelStation46()&&f<100?'　點我加油':''); b.style.background=f<15?'rgba(160,20,20,.8)':'rgba(0,0,0,.6)'; }
var _exitV46=exitVehicle; exitVehicle=function(){ var r=_exitV46.apply(this,arguments); try{ if(fuelOn46()&&fuelStation46()){ var at=clock; FUEL46.park=at; setTimeout(function(){ if(FUEL46.park===at&&!S.driving&&gameOn()&&Math.random()<0.35){ var fine=600; if(payAny(fine,'\uD83C\uDD7F 違規停車罰單')) toast('\uD83C\uDD7F 你的車停在政府中心前被開罰單 '+fm(fine)); } },90000); } }catch(e){ bkgErr(e,'park46'); } return r; };
var _enterV46=enterVehicle; enterVehicle=function(){ FUEL46.park=null; return _enterV46.apply(this,arguments); };
/* ---------- 5. 線上警匪同步：身分與通緝星數會顯示在其他玩家頭上，警察打倒通緝玩家可以領賞 ---------- */
var _pose46=netMyPose; netMyPose=function(){ var m=_pose46(); if(m){ m.wl=W44.lv||0; m.rl=G38.cop?'c':gang()?'g':''; } return m; };
var _nap46=netApplyPos; netApplyPos=function(id,m){ _nap46(id,m); var r=NET.remotes[id]; if(!r||!r.g) return; var wl=m.wl|0, rl=m.rl||''; if(r.wl46===wl&&r.rl46===rl&&r.nm46===r.name) return; r.wl46=wl; r.rl46=rl; r.nm46=r.name;
  try{ if(r.lb){ r.g.remove(r.lb); if(r.lb.material.map) r.lb.material.map.dispose(); } r.lb=netLabel((rl==='c'?'\uD83D\uDC6E ':rl==='g'?'\uD83D\uDC09 ':'')+r.name+(wl?' '+'★'.repeat(wl):'')); r.lb.position.y=6.2; r.g.add(r.lb); }catch(e){ bkgErr(e,'label46'); } };
var _pvpRecv46=pvpRecv43; pvpRecv43=function(m){
  if(m.k==='kill'){ if(m.byId&&m.byId===chat46Me()&&m.w>0&&G38.cop){ var rw=m.w*30000; gainClean(rw,'通緝犯懸賞：'+m.v); G38.merit=(G38.merit||0)+m.w*20; try{ copPromo(); }catch(e){} xpAdd46(m.w*30,'逮捕通緝玩家'); banner44('\uD83D\uDE94 逮捕通緝犯',m.v+'（'+m.w+' 星）・懸賞 '+fm(rw),'#4aa8ff'); return; } return _pvpRecv46(m); }
  var killer=NET.remotes[m.from], copKill=killer&&killer.rl46==='c'&&W44.lv>0;
  if(copKill&&PVP43.inv<=0&&!hero.dead&&PVP43.hp-m.d<=0){ var lv=W44.lv; PVP43.hp=100; PVP43.inv=3; busted44(); var k={k:'kill',v:NET.name||'玩家',by:m.fn||'警察',byId:m.from,w:lv}; if(typeof OL!=='undefined'&&OL.on) olEvent43(k); else if(NET.host) netBroadcast(k); else if(NET.conn) netSend(NET.conn,k); return; }
  return _pvpRecv46(m); };
/* ---------- 每幀 ---------- */
var _wu46d=workUpdate; workUpdate=function(dt){ _wu46d(dt); if(!gameOn()) return; try{ fuelTick46(dt); fuelHud46(); transitHint46(dt); CREW46=CREW46.filter(function(v){ if(v.dead||clock>v.until46){ if(!v.dead){ v.keep=false; v.g44=null; } return false; } return true; }); }catch(e){ bkgErr(e,'v46d'); } };
