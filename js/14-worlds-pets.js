/* 積木創作家 3D 模組 14-worlds-pets：存檔清單、通知、星際、寵物、聯機修正 */

/* ================= v42 開場：霓虹載入畫面（蓋到世界真的產生好才淡出）、醒目的「繼續」、多世界存檔清單；通知中心 ================= */
/* ---- 1) 世界存檔清單：每個世界各存一份（IndexedDB，容量大），開新世界不會蓋掉舊的 ---- */
var SLOT42={db:null};
function slotDB(){ return new Promise(function(ok,no){ if(SLOT42.db) return ok(SLOT42.db); if(!window.indexedDB) return no(new Error('no idb')); var r=indexedDB.open('bkg3d_worlds',1); r.onupgradeneeded=function(){ r.result.createObjectStore('w'); }; r.onsuccess=function(){ SLOT42.db=r.result; ok(r.result); }; r.onerror=function(){ no(r.error); }; }); }
function slotPut(id,data){ return slotDB().then(function(db){ return new Promise(function(ok,no){ var tx=db.transaction('w','readwrite'); tx.objectStore('w').put(data,id); tx.oncomplete=function(){ ok(); }; tx.onerror=function(){ no(tx.error); }; }); }); }
function slotGet(id){ return slotDB().then(function(db){ return new Promise(function(ok,no){ var q=db.transaction('w','readonly').objectStore('w').get(id); q.onsuccess=function(){ ok(q.result); }; q.onerror=function(){ no(q.error); }; }); }); }
function slotDel(id){ return slotDB().then(function(db){ return new Promise(function(ok){ var tx=db.transaction('w','readwrite'); tx.objectStore('w').delete(id); tx.oncomplete=function(){ ok(); }; tx.onerror=function(){ ok(); }; }); }); }
function slotList(){ try{ var L=JSON.parse(localStorage.getItem(LS+'slots')||'[]'); return Array.isArray(L)?L:[]; }catch(e){ return []; } }
function slotSave(L){ try{ localStorage.setItem(LS+'slots',JSON.stringify(L)); }catch(e){ bkgErr(e,'slotSave'); } }
function slotCur(){ try{ return localStorage.getItem(LS+'slotCur')||''; }catch(e){ return ''; } }
function slotMeta(str){ var m={mode:'creative',seed:0,n:0}; try{ var d=JSON.parse(str); m.mode=d.mode||d.m||'creative'; m.seed=d.seed||d.sd||0; m.n=Array.isArray(d.p)?d.p.length:(Array.isArray(d.pieces)?d.pieces.length:0); }catch(e){ bkgErr(e,'slotMeta'); } return m; }
/* 把目前 localStorage 裡的世界歸檔到它自己的存檔槽 */
function slotArchive(){ var s=null; try{ s=localStorage.getItem(LS+'world'); }catch(e){ bkgErr(e,'slotArchive'); } if(!s) return Promise.resolve();
  var id=slotCur(), L=slotList(), m=slotMeta(s); if(!id||!L.some(function(x){ return x.id===id; })){ id='w'+Date.now().toString(36); L.unshift({id:id,name:'我的世界 '+(L.length+1),mode:m.mode,seed:m.seed,t:Date.now(),n:m.n,size:s.length}); try{ localStorage.setItem(LS+'slotCur',id); }catch(e){ bkgErr(e,'slotCur'); } }
  else L.forEach(function(x){ if(x.id===id){ x.t=Date.now(); x.n=m.n; x.size=s.length; x.mode=m.mode; } }); slotSave(L); return slotPut(id,s).catch(function(e){ bkgErr(e,'slotPut'); }); }
/* 開新世界時：先把舊世界歸檔，再給新世界一個新的存檔槽 */
function slotNew(mode){ var id='w'+Date.now().toString(36)+Math.floor(Math.random()*99), L=slotList(); L.unshift({id:id,name:(mode==='survival'?'生存世界 ':'沙盒世界 ')+(L.length+1),mode:mode,seed:0,t:Date.now(),n:0,size:0}); slotSave(L); try{ localStorage.setItem(LS+'slotCur',id); }catch(e){ bkgErr(e,'slotNew'); } }
/* 遊戲中每 30 秒、切到背景時，把目前世界同步到它的存檔槽 */
var SLOTT42=0;
function slotSync(){ if(!gameOn()) return; if(typeof NET!=='undefined'&&NET.peer&&!NET.host) return; var id=slotCur(); if(!id) return; var s; try{ s=snapshot(); }catch(e){ return; } var L=slotList(), m=slotMeta(s); L.forEach(function(x){ if(x.id===id){ x.t=Date.now(); x.n=m.n; x.size=s.length; x.seed=m.seed||S.seed; x.mode=S.mode; } }); slotSave(L); slotPut(id,s).catch(function(e){ bkgErr(e,'slotSync'); }); }
document.addEventListener('visibilitychange',function(){ if(document.hidden) slotSync(); });
/* 載入指定的世界：把它放回 localStorage 的「目前世界」，再走原本「繼續」的流程 */
function slotLoad(id){ return slotGet(id).then(function(s){ if(!s){ toast('找不到這個世界的存檔'); return false; } return slotArchive().then(function(){ try{ localStorage.setItem(LS+'world',s); localStorage.setItem(LS+'slotCur',id); }catch(e){ toast('⚠ 瀏覽器空間不足，無法載入'); return false; } return true; }); }); }
/* ---- 2) 霓虹載入畫面：按下開始後一直蓋著，等周圍地形都產生好才淡出 ---- */
(function(){ var css=document.createElement('style'); css.textContent=[
  '#bkg-root .bkg-load42{position:absolute;inset:0;z-index:96;display:none;align-items:center;justify-content:center;flex-direction:column;background:radial-gradient(120% 90% at 50% 10%,#1b0b3a,#05020f 70%);color:#e8f6ff;transition:opacity .6s}',
  '#bkg-root .bkg-load42.show{display:flex}#bkg-root .bkg-load42.out{opacity:0}',
  '#bkg-root .bkg-load42 .lt{font:900 clamp(24px,6vw,38px)/1.2 sans-serif;letter-spacing:.12em;color:#fff;text-shadow:0 0 8px #00f0ff,0 0 22px #ff2ec4}',
  '#bkg-root .bkg-load42 .ls{margin-top:10px;font:700 12px/1.6 ui-monospace,Menlo,monospace;letter-spacing:.3em;color:#7ff7ff;text-shadow:0 0 6px #00f0ff}',
  '#bkg-root .bkg-load42 .bar{width:min(340px,70vw);height:6px;margin-top:18px;border-radius:6px;background:rgba(255,255,255,.08);box-shadow:0 0 10px rgba(0,240,255,.3) inset;overflow:hidden}',
  '#bkg-root .bkg-load42 .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#00f0ff,#ff2ec4,#ffe600);box-shadow:0 0 12px #ff2ec4;transition:width .25s}',
  '#bkg-root .bkg-load42 .cube{width:54px;height:54px;margin-bottom:18px;border:3px solid #00f0ff;border-radius:8px;box-shadow:0 0 14px #00f0ff,inset 0 0 12px #00f0ff;animation:ld42 1.4s ease-in-out infinite}',
  '@keyframes ld42{0%{transform:rotate(0) scale(1);border-color:#00f0ff}50%{transform:rotate(180deg) scale(.8);border-color:#ff2ec4;box-shadow:0 0 18px #ff2ec4}100%{transform:rotate(360deg) scale(1);border-color:#00f0ff}}',
  '#bkg-root .neo40 .bkg-resume[data-start=resume]{display:block;width:100%;margin:6px 0 4px;padding:13px 10px!important;border-radius:12px;font:800 17px sans-serif!important;color:#fff!important;background:linear-gradient(90deg,rgba(255,46,196,.35),rgba(255,230,0,.28))!important;border:2px solid #ff2ec4;text-shadow:0 0 8px #ff2ec4;box-shadow:0 0 14px rgba(255,46,196,.7),inset 0 0 14px rgba(255,46,196,.35);animation:neoUp .7s cubic-bezier(.2,.9,.2,1.2) 1.5s forwards,rs42 2.4s ease-in-out 2.4s infinite}',
  '@keyframes rs42{0%,100%{box-shadow:0 0 12px rgba(255,46,196,.6),inset 0 0 12px rgba(255,46,196,.3)}50%{box-shadow:0 0 26px rgba(255,46,196,.95),inset 0 0 18px rgba(255,46,196,.5)}}',
  '#bkg-root .neo40 .bkg-resume[data-start=resume] small{display:block;font:500 11px sans-serif;opacity:.85;margin-top:2px;text-shadow:none}',
  '#bkg-root .bkg-slots42{margin-top:8px;text-align:left;max-height:210px;overflow:auto;border:1px solid rgba(0,240,255,.35);border-radius:10px;padding:6px;display:none;background:rgba(0,0,0,.3)}',
  '#bkg-root .bkg-slots42.open{display:block}#bkg-root .bkg-slots42 .sl{display:flex;align-items:center;gap:6px;padding:6px;border-bottom:1px solid rgba(255,255,255,.08);color:#e8f6ff;font-size:12px}',
  '#bkg-root .bkg-slots42 .sl b{flex:1;font-size:13px}#bkg-root .bkg-slots42 .sl.cur b::after{content:"　目前";color:#ff7fe0;font-size:11px}',
  '#bkg-root .bkg-slots42 button{padding:4px 8px;border-radius:8px;border:1px solid #00f0ff;background:rgba(0,240,255,.12);color:#cffcff;font-size:12px}#bkg-root .bkg-slots42 button.del{border-color:#ff5a7a;background:rgba(255,90,122,.12);color:#ffc6d2}'
  ].join('\n'); root.appendChild(css);
  var ld=document.createElement('div'); ld.className='bkg-load42'; ld.innerHTML='<div class="cube"></div><div class="lt">建造世界中</div><div class="ls">GENERATING WORLD</div><div class="bar"><i></i></div><div class="ls tip" style="letter-spacing:.05em;color:#c9c2ff;margin-top:14px"></div>'; root.appendChild(ld);
  var st=$('.bkg-start'), rs=st&&st.querySelector('[data-start=resume]'); if(rs){ rs.innerHTML='▶ 繼續上次的世界<small></small>'; var card=st.querySelector('.bkg-card'), pick=st.querySelector('.bkg-modepick'); if(card&&pick) card.insertBefore(rs,pick); }
  var sb=document.createElement('button'); sb.className='bkg-resume bkg-slotsbtn'; sb.textContent='\uD83D\uDCC2 我的世界存檔'; var box=document.createElement('div'); box.className='bkg-slots42';
  if(rs&&rs.parentNode){ rs.parentNode.insertBefore(sb,rs.nextSibling); rs.parentNode.insertBefore(box,sb.nextSibling); }
  sb.addEventListener('click',function(e){ e.stopPropagation(); box.classList.toggle('open'); slotRender(); });
  box.addEventListener('click',function(e){ var b=e.target.closest('[data-sl]'); if(!b) return; e.stopPropagation(); var a=b.dataset.sl.split(':'), id=a[1], L=slotList(), it=L.filter(function(x){ return x.id===id; })[0]; if(!it) return;
    if(a[0]==='load'){ var cur=slotCur(); var go=function(){ var r=$('.bkg-start [data-start=resume]'); r.style.display='block'; r.click(); }; if(id===cur&&localStorage.getItem(LS+'world')){ go(); return; } slotLoad(id).then(function(ok){ if(ok) go(); }); }
    else if(a[0]==='ren'){ askText('幫這個世界取個名字：',it.name,function(v){ if(!v) return; it.name=v.slice(0,20); slotSave(L); slotRender(); }); }
    else if(a[0]==='del'){ ask('刪除「'+it.name+'」？這個世界會永久消失。',function(){ slotSave(L.filter(function(x){ return x.id!==id; })); slotDel(id); if(id===slotCur()){ try{ localStorage.removeItem(LS+'world'); localStorage.removeItem(LS+'slotCur'); }catch(er){ bkgErr(er,'slotdel'); } var r=$('.bkg-start [data-start=resume]'); if(r) r.style.display='none'; } slotRender(); }); } });
  function slotRender(){ var L=slotList(), cur=slotCur(); box.innerHTML=L.length?L.map(function(x){ return '<div class="sl'+(x.id===cur?' cur':'')+'"><b>'+escHTML(x.name)+'<br><small style="font-weight:400;opacity:.75">'+(x.mode==='survival'?'⛏ 生存':'\uD83C\uDFD7 沙盒')+'・積木 '+(x.n||0)+'・'+new Date(x.t).toLocaleString()+'</small></b><button data-sl="load:'+x.id+'">▶ 玩</button><button data-sl="ren:'+x.id+'">✏</button><button class="del" data-sl="del:'+x.id+'">\uD83D\uDDD1</button></div>'; }).join(''):'<div class="sl"><small>還沒有存檔。開一個新世界吧！</small></div>'; }
  SLOT42.render=slotRender;
  /* 啟動時：舊版玩家已經有「目前世界」但還沒有存檔清單 → 先歸檔成第一個存檔 */
  setTimeout(function(){ try{ if(localStorage.getItem(LS+'world')&&!slotList().length) slotArchive(); var L=slotList(), cur=slotCur(), it=L.filter(function(x){ return x.id===cur; })[0], sm=rs&&rs.querySelector('small'); if(sm&&it) sm.textContent=it.name+'・'+new Date(it.t).toLocaleString(); sb.textContent='\uD83D\uDCC2 我的世界存檔（'+L.length+'）'; }catch(e){ bkgErr(e,'slot init'); } },400);
})();
function pendingChunks42(focus){ var fcx=Math.floor(focus.x/(CH*VS)), fcz=Math.floor(focus.z/(CH*VS)), R=Math.min(VIEW_R,3), n=0; for(var dx=-R;dx<=R;dx++) for(var dz=-R;dz<=R;dz++){ if(dx*dx+dz*dz>R*R+1) continue; var c=chunks.get(ckey(fcx+dx,fcz+dz)); if(!c||c.dirty) n++; } return n; }
var LOAD42={t0:0,on:false};
function loaderShow42(mode){ var ld=$('.bkg-load42'); if(!ld) return; var tips=['小提示：在「\uD83C\uDFDB 政府與經濟」可以開公司、投標、從政','小提示：按 F 可以發射載具武器','小提示：豪宅裡的床可以睡覺，在家睡最好','小提示：「\uD83D\uDCC2 我的世界存檔」可以切換不同的世界','小提示：\uD83D\uDD14 通知中心可以回看錯過的訊息'];
  ld.querySelector('.lt').textContent=mode==='survival'?'生存世界載入中':mode==='resume'?'讀取你的世界':'建造沙盒世界'; ld.querySelector('.tip').textContent=tips[Math.floor(Math.random()*tips.length)]; ld.querySelector('.bar i').style.width='8%'; ld.classList.remove('out'); ld.classList.add('show'); LOAD42.t0=performance.now(); LOAD42.on=true; }
function loaderTick42(){ if(!LOAD42.on) return; var ld=$('.bkg-load42'), el=performance.now()-LOAD42.t0, focus=S.walking?hero.pos:cam.target, pend=99; try{ pend=pendingChunks42(focus); }catch(e){ pend=0; } var pct=Math.max(8,Math.min(100,Math.round(100-pend*4)));
  ld.querySelector('.bar i').style.width=Math.max(parseFloat(ld.querySelector('.bar i').style.width)||0,Math.min(pct,Math.round(el/80)))+'%';
  if((pend<=2&&el>1400)||el>9000){ ld.querySelector('.bar i').style.width='100%'; LOAD42.on=false; setTimeout(function(){ ld.classList.add('out'); setTimeout(function(){ ld.classList.remove('show','out'); },650); },250); } }
/* 取代 v40 的轉場：先蓋上載入畫面 → 舊世界歸檔 → 開始產生世界 → 世界好了才淡出 */
(function(){ var st=$('.bkg-start'); if(!st) return; st.addEventListener('click',function(e){ var b=e.target.closest('[data-start]'); if(!b||b._go40) return; e.stopImmediatePropagation(); e.preventDefault(); var v=b.dataset.start; loaderShow42(v);
    var prep=v==='resume'?Promise.resolve():slotArchive().then(function(){ slotNew(v); });
    prep.catch(function(err){ bkgErr(err,'slot prep'); }).then(function(){ requestAnimationFrame(function(){ requestAnimationFrame(function(){ b._go40=1; try{ b.click(); } finally{ b._go40=0; } LOAD42.t0=performance.now(); }); }); }); },true); })();
/* ---- 3) 通知中心：訊息堆疊不互相覆蓋；\uD83D\uDD14 可以回看、忽略、\uD83D\uDCCC 記在心上 ---- */
var NTF42={list:[],unread:0,seq:0,last:'',lastT:0};
(function(){ var css=document.createElement('style'); css.textContent=[
  '#bkg-root .bkg-toast{display:none!important}',
  '#bkg-root .bkg-nstack{position:absolute;top:60px;left:50%;transform:translateX(-50%);z-index:9;display:flex;flex-direction:column;align-items:center;gap:5px;pointer-events:none;width:min(560px,92%)}',
  '#bkg-root .bkg-nstack .n{background:rgba(16,20,32,.9);color:#fff;padding:7px 14px;border-radius:16px;font-size:13px;line-height:1.35;max-width:100%;box-shadow:0 4px 14px rgba(0,0,0,.25);border-left:3px solid #00c8ff;animation:n42in .25s ease;transition:opacity .4s,transform .4s;text-align:center}',
  '#bkg-root .bkg-nstack .n.bye{opacity:0;transform:translateY(-6px)}#bkg-root .bkg-nstack .n.warn{border-left-color:#ff5a5a}#bkg-root .bkg-nstack .n.good{border-left-color:#4ee08a}',
  '@keyframes n42in{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}',
  '#bkg-root .bkg-bell{position:absolute;top:62px;right:12px;z-index:28;width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.92);box-shadow:0 2px 8px rgba(0,0,0,.2);font-size:18px;display:none}',
  '#bkg-root.bkg-playing .bkg-bell{display:block}#bkg-root .bkg-bell i{position:absolute;top:-3px;right:-3px;min-width:17px;height:17px;border-radius:9px;background:#ff3b5c;color:#fff;font:700 10px/17px sans-serif;font-style:normal;padding:0 4px}',
  '#bkg-root .bkg-npanel{position:absolute;top:104px;right:12px;z-index:65;width:min(360px,92%);max-height:62%;overflow:auto;background:#fff;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.3);display:none;font-size:13px}',
  '#bkg-root .bkg-npanel.open{display:block}#bkg-root .bkg-npanel .hd{display:flex;align-items:center;gap:6px;padding:10px 12px;border-bottom:1px solid #eee;position:sticky;top:0;background:#fff}#bkg-root .bkg-npanel .hd b{flex:1}',
  '#bkg-root .bkg-npanel .it{display:flex;gap:6px;align-items:flex-start;padding:8px 12px;border-bottom:1px solid #f2f2f2}#bkg-root .bkg-npanel .it.pin{background:#fff8dc}#bkg-root .bkg-npanel .it span{flex:1}#bkg-root .bkg-npanel .it small{color:#999;display:block}',
  '#bkg-root .bkg-npanel button{border:1px solid #ddd;background:#f6f7f9;border-radius:8px;padding:3px 7px;font-size:12px}',
  '#bkg-root .bkg-pins{position:absolute;left:12px;top:100px;z-index:8;max-width:min(280px,46%);display:flex;flex-direction:column;gap:4px}',
  '#bkg-root .bkg-pins .p{background:rgba(255,236,150,.95);color:#5a4300;border-radius:10px;padding:5px 26px 5px 9px;font-size:12px;position:relative;box-shadow:0 2px 6px rgba(0,0,0,.15)}#bkg-root .bkg-pins .p button{position:absolute;right:4px;top:3px;border:0;background:none;font-size:12px}'
  ].join('\n'); root.appendChild(css);
  var stk=document.createElement('div'); stk.className='bkg-nstack'; root.appendChild(stk);
  var bell=document.createElement('button'); bell.className='bkg-bell'; bell.innerHTML='\uD83D\uDD14<i style="display:none"></i>'; root.appendChild(bell);
  var pan=document.createElement('div'); pan.className='bkg-npanel'; root.appendChild(pan); var pins=document.createElement('div'); pins.className='bkg-pins'; root.appendChild(pins);
  bell.addEventListener('click',function(e){ e.stopPropagation(); pan.classList.toggle('open'); NTF42.unread=0; ntfRender42(); });
  pan.addEventListener('click',function(e){ e.stopPropagation(); var b=e.target.closest('[data-n]'); if(!b) return; var a=b.dataset.n.split(':'), it=NTF42.list.filter(function(x){ return String(x.id)===a[1]; })[0];
    if(a[0]==='pin'&&it){ it.pin=!it.pin; } else if(a[0]==='del'&&it){ NTF42.list=NTF42.list.filter(function(x){ return x!==it; }); } else if(a[0]==='clr'){ NTF42.list=NTF42.list.filter(function(x){ return x.pin; }); } else if(a[0]==='x'){ pan.classList.remove('open'); } ntfRender42(); });
  pins.addEventListener('click',function(e){ var b=e.target.closest('[data-pd]'); if(!b) return; e.stopPropagation(); NTF42.list.forEach(function(x){ if(String(x.id)===b.dataset.pd) x.pin=false; }); ntfRender42(); });
})();
function ntfKind42(m){ return /⚠|\uD83D\uDEA8|❌|失敗|不夠|被捕|⛓|\uD83D\uDCA5|罰|撞毀|拒絕|錯誤/.test(m)?'warn':/✅|\uD83C\uDF89|\uD83C\uDFC6|完工|成功|得標|領到|收入|晉升/.test(m)?'good':''; }
function ntfRender42(){ var pan=$('.bkg-npanel'), bell=$('.bkg-bell'), pins=$('.bkg-pins'); if(!pan) return; var i=bell.querySelector('i'); i.style.display=NTF42.unread?'block':'none'; i.textContent=NTF42.unread>99?'99+':NTF42.unread;
  pan.innerHTML='<div class="hd"><b>\uD83D\uDD14 通知中心</b><button data-n="clr:0">清除（保留\uD83D\uDCCC）</button><button data-n="x:0">✖</button></div>'+(NTF42.list.length?NTF42.list.map(function(x){ return '<div class="it'+(x.pin?' pin':'')+'"><span>'+escHTML(x.m)+'<small>'+new Date(x.t).toLocaleTimeString()+(x.n>1?'　×'+x.n:'')+'</small></span><button data-n="pin:'+x.id+'">'+(x.pin?'\uD83D\uDCCC 已記':'\uD83D\uDCCC 記在心上')+'</button><button data-n="del:'+x.id+'">忽略</button></div>'; }).join(''):'<div class="it"><span>沒有通知</span></div>');
  var P=NTF42.list.filter(function(x){ return x.pin; }).slice(0,5); pins.innerHTML=P.map(function(x){ return '<div class="p">\uD83D\uDCCC '+escHTML(x.m)+'<button data-pd="'+x.id+'">✖</button></div>'; }).join(''); }
toast=function(msg){ msg=String(msg==null?'':msg); var t=$('.bkg-toast'); if(t) t.textContent=msg; if(!msg) return; var now=Date.now();
  if(msg===NTF42.last&&now-NTF42.lastT<1500){ NTF42.lastT=now; return; } NTF42.last=msg; NTF42.lastT=now;
  var top=NTF42.list[0]; if(top&&top.m===msg&&now-top.t<60000){ top.n=(top.n||1)+1; top.t=now; } else { NTF42.list.unshift({id:++NTF42.seq,m:msg,t:now,n:1,pin:false}); if(NTF42.list.length>120){ var keep=NTF42.list.filter(function(x){ return x.pin; }); NTF42.list=NTF42.list.filter(function(x){ return !x.pin; }).slice(0,110).concat(keep); } }
  if(!$('.bkg-npanel').classList.contains('open')) NTF42.unread++;
  var stk=$('.bkg-nstack'); if(stk){ var d=document.createElement('div'); d.className='n '+ntfKind42(msg); d.textContent=msg; stk.appendChild(d); while(stk.children.length>4) stk.removeChild(stk.firstChild); setTimeout(function(){ d.classList.add('bye'); setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d); },420); },3200+Math.min(3000,msg.length*45)); }
  ntfRender42(); };
var _wu42a=workUpdate; workUpdate=function(dt){ _wu42a(dt); try{ loaderTick42(); }catch(e){ bkgErr(e,'loader'); } SLOTT42+=dt; if(SLOTT42>=30){ SLOTT42=0; try{ slotSync(); }catch(e){ bkgErr(e,'slotSync'); } } };
setInterval(function(){ try{ if(LOAD42.on) loaderTick42(); }catch(e){ bkgErr(e,'loader iv'); } },200);
/* ---- 遊戲選單：建立新世界不再蓋掉目前世界；新增「回到主選單（切換世界）」 ---- */
(function(){ var nw=$('[data-act=newworld]'); if(!nw) return; nw.textContent='\uD83C\uDF0D 建立新世界（目前世界會自動存檔）'; var b=document.createElement('button'); b.setAttribute('data-act','tomenu'); b.textContent='\uD83C\uDFE0 回到主選單（切換／管理世界）'; nw.parentNode.insertBefore(b,nw.nextSibling); })();
function toMenu42(){ try{ if(S.driving) exitVehicle(); }catch(e){ bkgErr(e,'toMenu exit'); } try{ localStorage.setItem(LS+'world',snapshot()); }catch(e){ bkgErr(e,'toMenu save'); } slotSync(); try{ closeMenu(); }catch(e){ bkgErr(e,'toMenu close'); }
  var st=$('.bkg-start'), rs=st.querySelector('[data-start=resume]'); st.style.display=''; if(rs){ rs.style.display='block'; var L=slotList(), it=L.filter(function(x){ return x.id===slotCur(); })[0], sm=rs.querySelector('small'); if(sm&&it) sm.textContent=it.name+'・'+new Date(it.t).toLocaleString(); } var sb=st.querySelector('.bkg-slotsbtn'); if(sb) sb.textContent='\uD83D\uDCC2 我的世界存檔（'+slotList().length+'）'; if(SLOT42.render) SLOT42.render(); }
var _doAct42=doAct; doAct=function(a){ if(a==='tomenu'){ toMenu42(); return; } if(a==='newworld'){ ask('建立新的'+(S.mode==='survival'?'生存':'沙盒')+'世界？目前的世界會自動存到「\uD83D\uDCC2 我的世界存檔」，之後可以回來繼續。',function(){ try{ closeMenu(); }catch(e){ bkgErr(e,'nw close'); } try{ localStorage.setItem(LS+'world',snapshot()); }catch(e){ bkgErr(e,'nw save'); } slotArchive().then(function(){ slotNew(S.mode); newWorld(S.mode); toast('\uD83C\uDF0D 新世界已建立（舊世界在「我的世界存檔」）'); }); }); return; } return _doAct42(a); };

/* ================= v42 太空擴充：太空垃圾、小行星帶、流星雨、船體耐久；火星、木星與歐羅巴、外星行星，可以躍遷與登陸 ================= */
var PLAN42={
  moon:{n:'\uD83C\uDF15 月球',pos:[300,160,-2400],r:130,land:1,g:1.62,ground:0x7c7c80,sky:0x000000,res:{k:'he3',n:'氦-3',col:0x8ae8ff,val:3000000},feat:'moon'},
  mars:{n:'\uD83D\uDD34 火星',pos:[-2600,300,-5200],r:220,land:1,g:3.7,ground:0xb0542e,sky:0x3a1a10,fog:0x8a4a2a,res:{k:'hema',n:'赤鐵晶',col:0xff5a3a,val:1500000},feat:'mars',col:0xc1532a},
  jupiter:{n:'\uD83D\uDFE0 木星',pos:[5200,-200,-9000],r:900,land:0,col:0xd9a066,bands:1,gasMsg:'木星是氣態巨行星，沒有地面可以降落（繞一圈有探勘獎金）'},
  europa:{n:'\uD83E\uDDCA 歐羅巴（木衛二）',pos:[4100,250,-7600],r:90,land:1,g:1.31,ground:0xcfe4f0,sky:0x02040a,res:{k:'ice',n:'冰核樣本',col:0x7fd0ff,val:1000000},feat:'ice',col:0xdbe9f2},
  kepler:{n:'\uD83D\uDFE3 克卜勒-442b（外星行星）',pos:[-7000,600,-14000],r:300,land:1,g:7.5,ground:0x4a3a6a,sky:0x1a0a2a,fog:0x3a1a5a,res:{k:'xeno',n:'外星晶體',col:0xff6aff,val:8000000},feat:'alien',col:0x6a4aa8}};
function sp42(){ var V=spState(); V.res=V.res||{}; V.debris=V.debris||0; V.visit=V.visit||{}; return V; }
/* ---- 場景加料（第一次進太空時建立） ---- */
function spExtra42(){ var sc=SP40.scene; if(!sc||SP40.x42) return; SP40.x42={deb:[],ast:[],met:[],pl:{},metT:30}; var X=SP40.x42;
  function tex(col,bands){ var c=document.createElement('canvas'); c.width=256; c.height=128; var g=c.getContext('2d'); g.fillStyle='#'+col.toString(16).padStart(6,'0'); g.fillRect(0,0,256,128); for(var i=0;i<(bands?18:60);i++){ g.fillStyle='rgba('+(bands?'120,70,30':'0,0,0')+','+(0.08+Math.random()*0.2)+')'; if(bands) g.fillRect(0,Math.random()*128,256,3+Math.random()*9); else { g.beginPath(); g.arc(Math.random()*256,Math.random()*128,2+Math.random()*10,0,7); g.fill(); } } return new T.CanvasTexture(c); }
  Object.keys(PLAN42).forEach(function(k){ if(k==='moon') { X.pl.moon=SP40.moon; return; } var P=PLAN42[k], m=new T.Mesh(new T.SphereGeometry(P.r,40,24),new T.MeshStandardMaterial({map:tex(P.col,P.bands),roughness:0.95})); m.position.set(P.pos[0],P.pos[1],P.pos[2]); sc.add(m); X.pl[k]=m;
    if(k==='jupiter'){ var ring=new T.Mesh(new T.RingGeometry(P.r*1.3,P.r*1.7,64),new T.MeshBasicMaterial({color:0xc8a878,transparent:true,opacity:0.35,side:T.DoubleSide})); ring.rotation.x=Math.PI/2.3; ring.position.copy(m.position); sc.add(ring); }
    if(k==='kepler'){ var at=new T.Mesh(new T.SphereGeometry(P.r*1.06,32,20),new T.MeshBasicMaterial({color:0xff6aff,transparent:true,opacity:0.12,side:T.BackSide})); at.position.copy(m.position); sc.add(at); } });
  /* 太空垃圾：在地球軌道附近，撞到會傷船、靠近可以回收 */
  var dm=[SM({color:0xb8bcc2,metalness:0.7,roughness:0.4}),SM({color:0x1a3a8a,emissive:0x0a1a4a}),SM({color:0xd8b04a,metalness:0.8,roughness:0.3})];
  for(var i=0;i<70;i++){ var gg=[new T.BoxGeometry(1.2+Math.random()*2,0.4+Math.random()*0.8,0.6+Math.random()*1.5),new T.CylinderGeometry(0.4,0.5,2+Math.random()*2,8),new T.BoxGeometry(3,0.08,1.4)][i%3], d=new T.Mesh(gg,dm[i%3]); var a=Math.random()*Math.PI*2, rr=40+Math.random()*260; d.position.set(Math.cos(a)*rr,-40+Math.random()*120,-Math.abs(Math.sin(a)*rr)-20); d.userData.spin=new V3(Math.random(),Math.random(),Math.random()).multiplyScalar(0.8); sc.add(d); X.deb.push(d); }
  /* 小行星帶：在月球和火星之間 */
  for(var j=0;j<90;j++){ var r0=3+Math.pow(Math.random(),2.5)*26, geo=new T.IcosahedronGeometry(r0,1), pa=geo.attributes.position; for(var q=0;q<pa.count;q++){ var v=new V3(pa.getX(q),pa.getY(q),pa.getZ(q)); v.multiplyScalar(0.75+Math.random()*0.5); pa.setXYZ(q,v.x,v.y,v.z); } geo.computeVertexNormals();
    var am=new T.Mesh(geo,SM({color:[0x6a6058,0x857a6c,0x4e4a46][j%3],roughness:1,flatShading:true})), t=j/90; am.position.set(-900-Math.random()*1500+Math.sin(t*20)*200,-200+Math.random()*500,-3200-Math.random()*1600); am.userData={r:r0,spin:Math.random()*0.4,ore:r0>10?3+Math.floor(r0/6):0}; sc.add(am); X.ast.push(am); }
  sp42(); }
/* ---- 每幀：垃圾旋轉、碰撞、流星雨、船體 ---- */
function hull42(n,why){ var V=sp42(); SP40.hull=Math.max(0,(SP40.hull===undefined?100:SP40.hull)-n); try{ shake(0.25,0.3); }catch(e){ bkgErr(e,'hull shake'); } toast('\uD83D\uDCA5 '+why+'！船體 '+Math.round(SP40.hull)+'%'); if(SP40.hull<=0){ toast('\uD83C\uDD98 船體嚴重受損，自動啟動緊急返航（這趟採集的東西掉了一半）'); Object.keys(SP40.cargo||{}).forEach(function(k){ V.res[k]=Math.max(0,(V.res[k]||0)-Math.ceil((SP40.cargo[k]||0)/2)); }); spaceExit40(); } }
function space42Tick(dt){ if(!SP40.on||SP40.mode!=='orbit'||!SP40.x42) return; var X=SP40.x42, sh=SP40.ship.position, sp=SP40.vel.length();
  X.deb.forEach(function(d){ d.rotation.x+=d.userData.spin.x*dt; d.rotation.y+=d.userData.spin.y*dt; if(d.visible&&d.position.distanceTo(sh)<2.6&&sp>8){ SP40.vel.multiplyScalar(-0.3); hull42(Math.min(25,sp*0.25),'撞到太空垃圾'); } });
  X.ast.forEach(function(a){ a.rotation.y+=a.userData.spin*dt; var dd=a.position.distanceTo(sh); if(dd<a.userData.r+1.5){ var n=sh.clone().sub(a.position).setLength(a.userData.r+1.6); sh.copy(a.position).add(n); if(sp>6){ hull42(Math.min(40,sp*0.35),'撞上小行星'); } SP40.vel.multiplyScalar(-0.2); } });
  X.metT-=dt; if(X.metT<=0){ X.metT=50+Math.random()*60; var n=6+Math.floor(Math.random()*8); toast('☄ 流星雨接近！小心閃避'); for(var i=0;i<n;i++){ var m=new T.Mesh(new T.SphereGeometry(0.8+Math.random()*1.2,8,6),new T.MeshBasicMaterial({color:0xffa040})), tr=new T.Mesh(new T.ConeGeometry(0.8,9,8,1,true),new T.MeshBasicMaterial({color:0xff6a20,transparent:true,opacity:0.5})); tr.rotation.x=-Math.PI/2; tr.position.z=5; m.add(tr);
      var dir=new V3(Math.random()-0.5,(Math.random()-0.5)*0.4,Math.random()-0.5).normalize(); m.position.copy(sh).addScaledVector(dir,-160-Math.random()*60).add(new V3((Math.random()-0.5)*40,(Math.random()-0.5)*25,(Math.random()-0.5)*40)); m.userData.v=dir.multiplyScalar(70+Math.random()*40); m.lookAt(m.position.clone().add(m.userData.v)); SP40.scene.add(m); X.met.push({m:m,t:6}); } }
  for(var k=X.met.length-1;k>=0;k--){ var M=X.met[k]; M.t-=dt; M.m.position.addScaledVector(M.m.userData.v,dt); if(M.m.position.distanceTo(sh)<2.8){ hull42(30,'被流星擊中'); M.t=0; } if(M.t<=0){ SP40.scene.remove(M.m); X.met.splice(k,1); } }
  Object.keys(PLAN42).forEach(function(k){ var P=PLAN42[k], d=sh.distanceTo(new V3(P.pos[0],P.pos[1],P.pos[2])); if(d<P.r+12){ var V=sp42(); if(!V.visit[k]){ V.visit[k]=1; if(!P.land){ gainClean(20000000,'木星近距離探勘資料'); toast('\uD83D\uDEF0 '+P.gasMsg); } achCheck(); } if(!P.land){ sh.sub(new V3(P.pos[0],P.pos[1],P.pos[2])).setLength(P.r+12).add(new V3(P.pos[0],P.pos[1],P.pos[2])); SP40.vel.multiplyScalar(0.2); } } }); }
/* 找最近的可互動東西 */
function near42(){ var X=SP40.x42, sh=SP40.ship.position, o={deb:null,ast:null,pl:null,pd:1e9}; if(!X) return o; X.deb.forEach(function(d){ if(d.visible&&d.position.distanceTo(sh)<7) o.deb=d; }); X.ast.forEach(function(a){ if(a.userData.ore>0&&a.position.distanceTo(sh)<a.userData.r+8) o.ast=a; });
  Object.keys(PLAN42).forEach(function(k){ var P=PLAN42[k], d=sh.distanceTo(new V3(P.pos[0],P.pos[1],P.pos[2]))-P.r; if(d<o.pd){ o.pd=d; o.pl=k; } }); return o; }
/* ---- 躍遷：直接飛到選定的星球附近 ---- */
function warp42(k){ var P=PLAN42[k]; if(!P||SP40.warp) return; SP40.warp={k:k,t:0}; toast('\uD83C\uDF00 躍遷引擎啟動：前往'+P.n); }
function warpTick42(dt){ var W=SP40.warp; if(!W) return; W.t+=dt; var P=PLAN42[W.k]; SP40.cam.fov=60+Math.min(50,W.t*40); SP40.cam.updateProjectionMatrix(); if(W.t>=1.6){ var c=new V3(P.pos[0],P.pos[1],P.pos[2]), dir=SP40.ship.position.clone().sub(c).normalize(); if(!isFinite(dir.x)) dir.set(0,0,1); SP40.ship.position.copy(c).addScaledVector(dir,P.r+60); SP40.vel.set(0,0,0); SP40.yaw=Math.atan2(c.x-SP40.ship.position.x,c.z-SP40.ship.position.z); SP40.warp=null; SP40.cam.fov=60; SP40.cam.updateProjectionMatrix(); toast('\uD83D\uDCCD 抵達'+P.n); } }
/* ---- 星球表面（月球沿用，其它星球各有顏色、重力、地貌與資源） ---- */
var SURF42={};
function surfBuild42(k){ if(SURF42[k]) return SURF42[k]; var P=PLAN42[k], sc=new T.Scene(); sc.background=new T.Color(P.sky); if(P.fog) sc.fog=new T.Fog(P.fog,60,260);
  var N=900, pos=new Float32Array(N*3); for(var i=0;i<N;i++){ var u=Math.random()*0.95+0.05, a=Math.random()*Math.PI*2, s=Math.sqrt(1-u*u); pos[i*3]=3000*s*Math.cos(a); pos[i*3+1]=3000*u; pos[i*3+2]=3000*s*Math.sin(a); } var sg=new T.BufferGeometry(); sg.setAttribute('position',new T.BufferAttribute(pos,3)); if(!P.fog) sc.add(new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:2,sizeAttenuation:false})));
  sc.add(new T.AmbientLight(P.feat==='alien'?0x6a4a9a:0x505058,0.55)); var sun=new T.DirectionalLight(P.feat==='mars'?0xffd0b0:0xffffff,1.1); sun.position.set(150,300,-350); sc.add(sun);
  var g=new T.PlaneGeometry(500,500,100,100); g.rotateX(-Math.PI/2); var PA=g.attributes.position, cr=[]; for(var c=0;c<(P.feat==='ice'?6:22);c++) cr.push([(Math.random()-0.5)*460,(Math.random()-0.5)*460,4+Math.random()*18]);
  for(var j=0;j<PA.count;j++){ var x=PA.getX(j), z=PA.getZ(j), y=P.feat==='ice'?Math.sin(x*0.02)*0.5:P.feat==='mars'?Math.sin(x*0.018)*4+Math.cos(z*0.015)*3+Math.sin((x+z)*0.05)*0.8:P.feat==='alien'?Math.sin(x*0.03)*2.5+Math.cos(z*0.04)*2:Math.sin(x*0.03)*1.2+Math.cos(z*0.025)*1.4; cr.forEach(function(q){ var d=Math.hypot(x-q[0],z-q[1])/q[2]; if(d<1) y-=(1-d*d)*q[2]*0.35; else if(d<1.35) y+=(1.35-d)*q[2]*0.4; }); PA.setY(j,y); } g.computeVertexNormals();
  sc.add(new T.Mesh(g,SM({color:P.ground,roughness:P.feat==='ice'?0.25:1,metalness:P.feat==='ice'?0.2:0})));
  function hy(x,z){ var n=101, fx=(x+250)/5, fz=(z+250)/5, ii=Math.max(0,Math.min(n-1,Math.round(fx))), jj=Math.max(0,Math.min(n-1,Math.round(fz))); return PA.getY(jj*n+ii); }
  if(P.feat==='mars') for(var r=0;r<60;r++){ var rx=(Math.random()-0.5)*440, rz=(Math.random()-0.5)*440, rk=new T.Mesh(new T.DodecahedronGeometry(0.6+Math.random()*2.5,0),SM({color:0x7a3a20,roughness:1,flatShading:true})); rk.position.set(rx,hy(rx,rz)+0.4,rz); sc.add(rk); }
  if(P.feat==='ice') for(var c2=0;c2<40;c2++){ var cx=(Math.random()-0.5)*440, cz=(Math.random()-0.5)*440, ln=new T.Mesh(new T.BoxGeometry(0.25,0.06,10+Math.random()*30),new T.MeshBasicMaterial({color:0x3a7ab8})); ln.position.set(cx,hy(cx,cz)+0.05,cz); ln.rotation.y=Math.random()*3; sc.add(ln); }
  if(P.feat==='alien'){ for(var f=0;f<70;f++){ var fx2=(Math.random()-0.5)*440, fz2=(Math.random()-0.5)*440, h=2+Math.random()*7, pl=new T.Mesh(new T.ConeGeometry(0.3+Math.random()*0.8,h,6),SM({color:[0x2affc0,0xff4adf,0x8a6aff][f%3],emissive:[0x0a6a50,0x6a0a5a,0x2a1a8a][f%3],emissiveIntensity:1,roughness:0.5})); pl.position.set(fx2,hy(fx2,fz2)+h/2,fz2); sc.add(pl); }
    for(var p2=0;p2<8;p2++){ var px=40+p2*6, pz=-30, pil=new T.Mesh(new T.BoxGeometry(1.6,6+Math.random()*6,1.6),SM({color:0x8a8aa8,roughness:0.7})); pil.position.set(px,hy(px,pz)+4,pz); sc.add(pil); } }
  var earth=new T.Mesh(new T.SphereGeometry(P.feat==='ice'?260:50,32,20),SM({color:P.feat==='ice'?0xd9a066:0x3a78d0,emissive:P.feat==='ice'?0x3a2a10:0x0a2050,roughness:0.8})); earth.position.set(-400,P.feat==='ice'?700:420,-1200); sc.add(earth);
  var lm=new T.Group(), gold=SM({color:0xd8b04a,metalness:0.8,roughness:0.35}), bd=new T.Mesh(new T.BoxGeometry(3,1.6,3),gold); bd.position.y=2; lm.add(bd); var top=new T.Mesh(new T.CylinderGeometry(1.2,1.4,1.4,8),SM({color:0xcfd2d6,metalness:0.5})); top.position.y=3.4; lm.add(top); [[-1.8,-1.8],[1.8,-1.8],[-1.8,1.8],[1.8,1.8]].forEach(function(q){ var l=new T.Mesh(new T.CylinderGeometry(0.08,0.08,2.4,6),gold); l.position.set(q[0]*0.8,0.9,q[1]*0.8); lm.add(l); }); sc.add(lm);
  var as=new T.Group(), wh=SM({color:0xf4f4f4,roughness:0.6}), b2=new T.Mesh(new T.BoxGeometry(0.9,1.1,0.6),wh); b2.position.y=1.3; as.add(b2); var hd=new T.Mesh(new T.SphereGeometry(0.42,14,10),wh); hd.position.y=2.15; as.add(hd); var vz=new T.Mesh(new T.SphereGeometry(0.3,12,8),gold); vz.position.set(0,2.15,0.2); vz.scale.set(1,0.8,0.6); as.add(vz); [-0.25,0.25].forEach(function(x){ var lg=new T.Mesh(new T.BoxGeometry(0.3,0.8,0.3),wh); lg.position.set(x,0.4,0); as.add(lg); }); sc.add(as);
  SURF42[k]={sc:sc,mg:g,astro:as,lander:lm,cr:[]}; return SURF42[k]; }
function land42(k){ var P=PLAN42[k]; if(!P||!P.land){ toast(P?P.gasMsg:'這裡不能降落'); return; } if(k==='moon'&&SP40.mission!=='moon'&&!spState().moonOK&&!SP40.landOK42){ toast('這趟是太空旅遊行程，沒有登陸艇（要買「登月任務」或「星際探索任務」）'); return; }
  var S_=surfBuild42(k); SP40.moonS=S_.sc; SP40.mg=S_.mg; SP40.astro=S_.astro; SP40.lander=S_.lander; SP40.planet=k; SP40.mode='moon';
  S_.lander.position.set(0,moonY40(0,0),0); S_.astro.position.set(4,moonY40(4,0),0); SP40.avy=0; SP40.ayaw=0; S_.cr.forEach(function(m){ S_.sc.remove(m); }); S_.cr=[];
  for(var i=0;i<14;i++){ var x=(Math.random()-0.5)*200, z=(Math.random()-0.5)*200, c=new T.Mesh(new T.OctahedronGeometry(0.7),SM({color:P.res.col,emissive:P.res.col,emissiveIntensity:0.9,roughness:0.2})); c.position.set(x,moonY40(x,z)+0.8,z); S_.sc.add(c); S_.cr.push(c); } SP40.he3=S_.cr;
  var V=sp42(); V.land=V.land||{}; V.land[k]=(V.land[k]||0)+1; if(k==='moon') V.moon++; toast('\uD83D\uDEEC 登陸'+P.n+'！重力 '+P.g+' m/s²，採集發光的「'+P.res.n+'」'); achCheck(); spUI40(); g38Save(); }
/* 取代月球專用的表面邏輯：依星球重力、資源計算 */
moonTick40=function(dt){ var a=SP40.astro, ax=inputAxes(), jump=(keys.Space||flyUp), P=PLAN42[SP40.planet||'moon']; SP40.ayaw-=ax[1]*dt*2.2; var f=new V3(Math.sin(SP40.ayaw),0,Math.cos(SP40.ayaw)); a.position.addScaledVector(f,ax[0]*dt*7); a.position.x=clamp38(a.position.x,-240,240); a.position.z=clamp38(a.position.z,-240,240);
  var gy=moonY40(a.position.x,a.position.z); if(SP40.ground&&jump){ SP40.avy=Math.sqrt(2*P.g*Math.max(0.6,9/P.g)); SP40.ground=false; } SP40.avy-=P.g*dt; a.position.y+=SP40.avy*dt; if(a.position.y<=gy){ a.position.y=gy; SP40.avy=0; SP40.ground=true; } a.rotation.y=SP40.ayaw;
  var V=sp42(), k=P.res.k, mult=(k==='he3'?(V40().mods.he3x||1):1); SP40.cargo=SP40.cargo||{}; for(var i=SP40.he3.length-1;i>=0;i--){ var c=SP40.he3[i]; c.rotation.y+=dt*2; if(c.position.distanceTo(a.position)<2.4){ SP40.moonS.remove(c); SP40.he3.splice(i,1); if(k==='he3') V.he3+=mult; else V.res[k]=(V.res[k]||0)+1; SP40.cargo[k]=(SP40.cargo[k]||0)+mult; toast('\uD83D\uDC8E 採到'+P.res.n+' +'+mult); snd('pick'); } }
  SP40.cam.position.set(a.position.x-f.x*9,a.position.y+5,a.position.z-f.z*9); SP40.cam.lookAt(a.position.x+f.x*4,a.position.y+1.5,a.position.z+f.z*4); SP40.acc+=dt; if(SP40.acc>0.3){ SP40.acc=0; spUI40(); } };
/* ---- 太空 HUD 改版 ---- */
spUI40=function(){ var el=$('.bkg-sp40'); if(!el){ el=document.createElement('div'); el.className='bkg-sp40'; el.style.cssText='position:absolute;left:50%;top:10px;transform:translateX(-50%);z-index:70;background:rgba(6,10,24,.88);color:#dfe8ff;border:1px solid #3d5a9a;border-radius:12px;padding:8px 12px;font:13px sans-serif;max-width:94%;text-align:center;display:none'; el.addEventListener('click',function(e){ var t=e.target.closest('[data-sp]'); if(!t) return; e.stopPropagation(); spAct40(t.getAttribute('data-sp')); }); root.appendChild(el); }
  if(!SP40.on){ el.style.display='none'; return; } el.style.display='block'; var V=sp42(), h='', hull=SP40.hull===undefined?100:SP40.hull, B='<button data-sp="';
  if(SP40.mode==='orbit'){ spExtra42(); var sh=SP40.ship.position, N=near42(), alt=Math.round(sh.distanceTo(SP40.earth.position)-600), ds=Math.round(sh.distanceTo(SP40.station.position));
    h='\uD83D\uDE80 船體 '+Math.round(hull)+'%　高度 '+alt+' km　速度 '+Math.round(SP40.vel.length()*10)+' m/s　最近：'+PLAN42[N.pl].n+' '+Math.max(0,Math.round(N.pd))+'<br>';
    if(ds<26) h+=B+'dock">\uD83D\uDEF0 對接太空站</button> '; if(N.deb) h+=B+'deb">\uD83E\uDDF2 回收太空垃圾（+20 萬）</button> '; if(N.ast) h+=B+'mine">⛏ 開採小行星（剩 '+N.ast.userData.ore+'）</button> '; if(N.pl&&N.pd<45&&PLAN42[N.pl].land) h+=B+'land:'+N.pl+'">\uD83D\uDEEC 降落'+PLAN42[N.pl].n+'</button> ';
    h+='<br>'+Object.keys(PLAN42).map(function(k){ return B+'warp:'+k+'">\uD83C\uDF00 '+PLAN42[k].n.replace(/（.*）/,'')+'</button>'; }).join(' ')+' '+B+'home">\uD83C\uDF0D 返回地球</button>'; }
  else if(SP40.mode==='moon'){ var P=PLAN42[SP40.planet||'moon'], dl=Math.round(SP40.astro.position.distanceTo(SP40.lander.position)); h=P.n+' 表面　重力 '+P.g+'　'+P.res.n+' '+(P.res.k==='he3'?V.he3:(V.res[P.res.k]||0))+'（場上剩 '+SP40.he3.length+'）<br>'+B+'flag">\uD83D\uDEA9 插旗</button> '+(dl<8?B+'orbit">\uD83D\uDE80 起飛回到軌道</button>':'<small>回到登陸艇（'+dl+' 公尺）才能起飛</small>'); }
  el.innerHTML=h; };
var _spAct42=spAct40; spAct40=function(a){ var p=a.split(':'), V=sp42();
  if(p[0]==='land'){ land42(p[1]||'moon'); return; } if(p[0]==='warp'){ warp42(p[1]); return; }
  if(a==='deb'){ var N=near42(); if(!N.deb) return; N.deb.visible=false; V.debris++; gainClean(200000,'國家太空中心：太空垃圾清除獎勵'); toast('\uD83E\uDDF2 回收一塊太空垃圾（共 '+V.debris+' 塊）'); setTimeout(function(){ N.deb.visible=true; },120000); achCheck(); spUI40(); return; }
  if(a==='mine'){ var N2=near42(); if(!N2.ast) return; N2.ast.userData.ore--; V.res.ore=(V.res.ore||0)+1; SP40.cargo=SP40.cargo||{}; SP40.cargo.ore=(SP40.cargo.ore||0)+1; toast('⛏ 採到小行星稀有金屬（共 '+V.res.ore+'）'); spUI40(); return; }
  if(a==='orbit'&&SP40.planet&&SP40.planet!=='moon'){ var P=PLAN42[SP40.planet]; SP40.mode='orbit'; SP40.ship.position.set(P.pos[0],P.pos[1],P.pos[2]+P.r+60); SP40.vel.set(0,0,0); toast('\uD83D\uDE80 回到'+P.n+'軌道'); spUI40(); return; }
  return _spAct42(a); };
var _spaceEnter42=spaceEnter40; spaceEnter40=function(kind,L){ _spaceEnter42(kind,L); SP40.hull=100; SP40.cargo={}; SP40.planet='moon'; SP40.landOK42=kind==='moon'||kind==='deep'; try{ spExtra42(); }catch(e){ bkgErr(e,'spExtra42'); } };
var _spaceTick42=spaceTick40; spaceTick40=function(dt){ _spaceTick42(dt); try{ warpTick42(dt); space42Tick(dt); }catch(e){ bkgErr(e,'space42'); } };
/* ---- 太空分頁：新任務與資源販售 ---- */
var RES42={hema:['\uD83D\uDD34 火星赤鐵晶',1500000],ice:['\uD83E\uDDCA 歐羅巴冰核樣本',1000000],xeno:['\uD83D\uDFE3 外星晶體',8000000],ore:['⛏ 小行星稀有金屬',2000000]};
var _spaceV42=G38V.space; G38V.space=function(){ var h=_spaceV42(), V=sp42(); h=h.replace("\uD83D\uDEF0 發射國家衛星（1 億，捐給國家，聲望 +6）</button>","\uD83D\uDEF0 發射國家衛星（1 億，捐給國家，聲望 +6）</button> "+B38('sl:deep','\uD83C\uDF0C 星際探索任務（12 億，可躍遷並登陸所有星球）','good'));
  h+='<div class="rw"><b>\uD83E\uDE90 太空資源</b><br>'+Object.keys(RES42).map(function(k){ return RES42[k][0]+' × '+(V.res[k]||0)+' '+((V.res[k]||0)?B38('rs42:'+k,'賣出（每個 '+fm(RES42[k][1])+'）'):''); }).join('<br>')+'<br>回收太空垃圾 '+V.debris+' 塊　到過：'+(Object.keys(V.visit||{}).concat(Object.keys(V.land||{})).filter(function(x,i,a){ return a.indexOf(x)===i; }).map(function(k){ return PLAN42[k]?PLAN42[k].n:k; }).join('、')||'還沒有')+'</div>'; return h; };
var _g38act42b=g38act; g38act=function(a,b){ var p=a.split(':'), V=sp42();
  if(p[0]==='rs42'){ var k=p[1], n=V.res[k]||0; if(!n) return; V.res[k]=0; gainClean(n*RES42[k][1],'出售'+RES42[k][0]+' ×'+n); g38Save(); g38render(); return; }
  if(a==='sl:deep'){ var R=spaceSite40(); if(!R||!rocketAt40(R)){ toast('要在國家太空中心、而且火箭待命'); return; } var P=PP(); if(Math.hypot(P.x-(R.x+8),P.z-(R.z+8))>45){ toast('要到發射台附近（45 公尺內）'); return; } if(!payClean(1.2e9,'星際探索任務')) return; g38close(); launch40('deep',null); return; }
  return _g38act42b(a,b); };
ACH38.push(['mars','\uD83D\uDD34 火星人','登陸火星',function(){ var V=spState(); return !!(V.land&&V.land.mars); }],['xeno','\uD83D\uDFE3 第三類接觸','登陸外星行星',function(){ var V=spState(); return !!(V.land&&V.land.kepler); }],['junk','\uD83E\uDDF2 太空清道夫','回收 20 塊太空垃圾',function(){ return (spState().debris||0)>=20; }]);

/* ================= v42 比例修正：人物縮為 0.85（身高約 1.75 公尺），動物依真實肩高放大 ================= */
var HUMAN42=0.85;
var ASCALE42={cat:0.7,dog:1.0,chicken:1.05,pig:1.6,cow:1.5,sheep:1.25,duck:1.1,rabbit:0.8,penguin:1.5,polarbear:1.5,fox:0.95,camel:1.7,lizard:1,horse:1.5,deer:1.2,frog:1,turtle:1.2,crab:1};
var _buildAnimal42=buildAnimal; buildAnimal=function(kind){ var r=_buildAnimal42(kind), k=ASCALE42[kind]||1; if(k!==1){ r.obj.scale.setScalar(k); if(typeof r.h==='number') r.h*=k; } return r; };
try{ hero.obj.scale.setScalar(HUMAN42); }catch(e){ bkgErr(e,'hero scale'); }
var _addVill42=addVill; addVill=function(prof,x,y,z,o){ var v=_addVill42(prof,x,y,z,o); try{ if(v&&v.obj) v.obj.scale.multiplyScalar(HUMAN42); }catch(e){ bkgErr(e,'vill scale'); } return v; };
var _setStyle42=typeof setStyle==='function'?setStyle:null; if(_setStyle42) setStyle=function(i){ var r=_setStyle42(i); try{ hero.obj.scale.setScalar(HUMAN42); }catch(e){ bkgErr(e,'style scale'); } return r; };
/* ================= v42 寵物、養殖與繁殖（遺傳毛色，嚴格遵守生殖隔離：只有同物種、一公一母、成年才能繁殖） ================= */
var SPEC42={
  dog:{n:'狗',pet:1,price:30000,gest:120,lit:[2,5],grow:300,loci:[['B','b']],ph:function(g){ return g[0].indexOf('B')>=0?[0x2b2b2b,'黑色']:[0x8a5a30,'咖啡色']; }},
  cat:{n:'貓',pet:1,price:25000,gest:110,lit:[2,4],grow:240,loci:[['W','w'],['O','o']],ph:function(g){ return g[0].indexOf('W')>=0?[0xf4f4f4,'白色']:g[1].indexOf('O')>=0?[0xf0a040,'橘色']:[0x333333,'黑色']; }},
  rabbit:{n:'兔子',pet:1,price:8000,gest:60,lit:[3,7],grow:150,loci:[['A','a']],ph:function(g){ return g[0].indexOf('A')>=0?[0x9a8a78,'灰褐色']:[0xf2f0ea,'白色']; }},
  chicken:{n:'雞',price:2000,gest:80,lit:[1,3],grow:150,loci:[['I','i']],ph:function(g){ return g[0].indexOf('I')>=0?[0xffffff,'白羽']:[0xc8803a,'黃褐羽']; },prod:{n:'雞蛋',v:300,t:60,fem:1}},
  duck:{n:'鴨',price:3000,gest:80,lit:[1,4],grow:160,loci:[['D','d']],ph:function(g){ return g[0].indexOf('D')>=0?[0xffd23a,'黃羽']:[0xf4f4f4,'白羽']; },prod:{n:'鴨蛋',v:350,t:70,fem:1}},
  pig:{n:'豬',price:15000,gest:150,lit:[3,8],grow:260,loci:[['P','p']],ph:function(g){ return g[0].indexOf('P')>=0?[0xf5a5b5,'粉紅']:[0x3a3030,'黑毛']; },meat:22000},
  sheep:{n:'羊',price:20000,gest:180,lit:[1,2],grow:280,loci:[['W','w']],ph:function(g){ return g[0].indexOf('W')>=0?[0xf4f4ee,'白羊']:[0x2a2a2a,'黑羊']; },prod:{n:'羊毛',v:1500,t:120,fem:0}},
  cow:{n:'牛',price:60000,gest:240,lit:[1,1],grow:360,loci:[['H','h']],ph:function(g){ return g[0].indexOf('H')>=0?[0xffffff,'黑白花']:[0x8a5a2e,'黃牛棕']; },prod:{n:'牛奶',v:2000,t:90,fem:1}},
  horse:{n:'馬',price:120000,gest:300,lit:[1,1],grow:400,loci:[['E','e']],ph:function(g){ return g[0].indexOf('E')>=0?[0x2a2420,'黑馬']:[0x9a5a2a,'栗色']; }}};
function PET(){ var o=G38.pet42; if(!o||typeof o!=='object') o=G38.pet42={seq:1,w:{},prod:{}}; var k=String(S.seed); if(!Array.isArray(o.w[k])) o.w[k]=[]; return o.w[k]; }
function petCfg(){ return G38.pet42||(PET(),G38.pet42); }
var PRT42={};
function rgeno42(kind){ return SPEC42[kind].loci.map(function(L){ return [L[Math.random()<0.5?0:1],L[Math.random()<0.5?0:1]]; }); }
function phen42(p){ return SPEC42[p.kind].ph(p.g.map(function(a){ return a.join(''); })); }
function adult42(p){ return G38.clock-p.born>=SPEC42[p.kind].grow; }
function age42(p){ var a=G38.clock-p.born, g=SPEC42[p.kind].grow; return a<g?'幼年（'+Math.round(a/g*100)+'%）':'成年'; }
function petNew42(kind,sex,x,z,o){ var C=petCfg(), p={id:'p'+(C.seq++),kind:kind,nm:(o&&o.nm)||SPEC42[kind].n,sex:sex||(Math.random()<0.5?'♂':'♀'),born:(o&&o.born!==undefined)?o.born:G38.clock-SPEC42[kind].grow,g:(o&&o.g)||rgeno42(kind),hunger:80,happy:70,hp:(o&&o.hp)||100,mode:SPEC42[kind].pet?'follow':'farm',home:{x:x,z:z},x:x,z:z,par:(o&&o.par)||[],gen:(o&&o.gen)||0,pt:G38.clock}; PET().push(p); return p; }
/* 外觀：用遺傳出來的毛色重新上色，幼年比較小 */
function petMesh42(p){ var R=PRT42[p.id]; if(R) return R; var b=buildAnimal(p.kind), col=phen42(p)[0], base=ANIM[p.kind].body[3];
  b.obj.traverse(function(o){ if(o.isMesh&&o.material&&o.material.color&&o.material.color.getHex()===base){ o.material=o.material.clone(); o.material.color.setHex(col); } });
  var tag=m37label(p.nm,p.sex==='♂'?'#7fc4ff':'#ff9ad0'); tag.scale.set(4,0.9,1); b.obj.add(tag); R=PRT42[p.id]={obj:b.obj,legs:b.legs||[],base:b.obj.scale.x,tag:tag,ph:Math.random()*6}; R.obj.position.set(p.x,groundAt(p.x,p.z,200),p.z); scene.add(R.obj); return R; }
function petDrop42(id){ var R=PRT42[id]; if(R){ scene.remove(R.obj); delete PRT42[id]; } }
/* 每幀移動：跟隨主人／待在原地／在牧場範圍閒晃 */
var PETT42=0;
function petTick42(dt){ var L=PET(), P=S.walking?hero.pos:(S.driving&&veh?veh.pos:cam.target);
  L.forEach(function(p){ var d0=Math.hypot(p.x-P.x,p.z-P.z); if(d0>160&&p.mode!=='follow'){ petDrop42(p.id); return; } var R=petMesh42(p), o=R.obj, tx=p.x, tz=p.z, sp=0, A=adult42(p);
    if(p.mode==='follow'&&S.walking){ if(d0>70){ p.x=P.x+2; p.z=P.z+2; } else if(d0>4.5){ tx=P.x; tz=P.z; sp=Math.min(9,2+d0*0.6); } }
    else { var hx=p.mode==='farm'?p.home.x:p.x, hz=p.mode==='farm'?p.home.z:p.z; if(!p.wt||p.wt<0){ p.wt=3+Math.random()*5; p.wx=hx+(Math.random()-0.5)*(p.mode==='farm'?20:4); p.wz=hz+(Math.random()-0.5)*(p.mode==='farm'?20:4); } p.wt-=dt; tx=p.wx; tz=p.wz; if(Math.hypot(tx-p.x,tz-p.z)>0.5) sp=1.4; }
    if(sp>0){ var dx=tx-p.x, dz=tz-p.z, dd=Math.hypot(dx,dz)||1, st=Math.min(dd,sp*dt); p.x+=dx/dd*st; p.z+=dz/dd*st; o.rotation.y=Math.atan2(dx,dz); R.ph+=dt*sp*2.2; R.legs.forEach(function(l,i){ l.rotation.x=Math.sin(R.ph+(i%2?Math.PI:0))*0.6; }); } else R.legs.forEach(function(l){ l.rotation.x*=0.8; });
    var gy=groundAt(p.x,p.z,o.position.y+3); o.position.set(p.x,o.position.y+(gy-o.position.y)*Math.min(1,dt*10),p.z); var gs=A?1:0.5+0.5*Math.min(1,(G38.clock-p.born)/SPEC42[p.kind].grow); o.scale.setScalar(R.base*gs); R.tag.position.y=(ANIM[p.kind].legH+ANIM[p.kind].body[1]+ANIM[p.kind].head[0])*1.1+0.8; });
  PETT42+=dt; if(PETT42>=1) { PETT42=0; petSlow42(); } }
/* 每秒：飢餓、心情、懷孕、生產、產物 */
function petSlow42(){ var L=PET(), C=petCfg(), now=G38.clock, born=[];
  L.forEach(function(p){ var dt=now-(p.pt||now); p.pt=now; var Sp=SPEC42[p.kind]; if(p.preg&&now>=p.preg.due) petBirth42(p,L,Sp,now,born); if(dt<=0||dt>600) return; p.hunger=Math.max(0,p.hunger-dt/18); p.happy=Math.max(0,Math.min(100,p.happy-dt/40+(p.hunger>60?dt/80:0)));
    if(p.hunger<=0){ p.starve=(p.starve||0)+dt; if(p.starve>240){ p.gone=1; toast('\uD83D\uDE22 '+p.nm+' 餓太久，自己跑走了……'); } } else p.starve=0;
    if(Sp.prod&&adult42(p)&&(!Sp.prod.fem||p.sex==='♀')&&p.hunger>30){ p.pa=(p.pa||0)+dt; if(p.pa>=Sp.prod.t){ p.pa=0; C.prod[p.kind]=(C.prod[p.kind]||0)+1; } }
 });
  born.forEach(function(b){ var c=petNew42(b[0].kind,null,b[0].x+(Math.random()-0.5)*3,b[0].z+(Math.random()-0.5)*3,b[1]); c.mode=b[0].mode==='follow'?'stay':b[0].mode; c.home={x:b[0].home.x,z:b[0].home.z}; });
  if(born.length){ var m=born[0][0]; toast('\uD83C\uDF7C '+m.nm+' 生了 '+born.length+' 隻小'+SPEC42[m.kind].n+'！（'+born.map(function(b){ var t={kind:m.kind,g:b[1].g}; return phen42(t)[1]; }).join('、')+'）'); achCheck(); }
  var gone=L.filter(function(p){ return p.gone; }); gone.forEach(function(p){ petDrop42(p.id); }); if(gone.length) G38.pet42.w[String(S.seed)]=L.filter(function(p){ return !p.gone; }); }
function petBirth42(p,L,Sp,now,born){ var mate=L.filter(function(m){ return m.id===p.preg.mate; })[0]||{g:rgeno42(p.kind),id:p.preg.mate,nm:'?',gen:0}, n=Sp.lit[0]+Math.floor(Math.random()*(Sp.lit[1]-Sp.lit[0]+1)), inbred=p.preg.inb;
      for(var i=0;i<n;i++){ var g=p.g.map(function(pair,li){ return [pair[Math.random()<0.5?0:1],mate.g[li][Math.random()<0.5?0:1]]; }), c={nm:p.nm+'的寶寶'+(i+1),born:now,g:g,par:[p.id,mate.id],gen:Math.max(p.gen||0,mate.gen||0)+1,hp:inbred?70:100}; born.push([p,c]); }
      p.preg=null; p.cool=now+Sp.gest*0.6; }
/* ---- 繁殖規則 ---- */
function related42(a,b){ return a.par.indexOf(b.id)>=0||b.par.indexOf(a.id)>=0||(a.par.length&&b.par.length&&a.par.some(function(x){ return b.par.indexOf(x)>=0; })); }
function breed42(a,b){ var Sa=SPEC42[a.kind];
  if(a.kind!==b.kind) return '\uD83E\uDDEC 生殖隔離：'+SPEC42[a.kind].n+'和'+SPEC42[b.kind].n+'是不同物種，無法交配繁殖';
  if(a.sex===b.sex) return '要一公一母才能繁殖';
  if(!adult42(a)||!adult42(b)) return '還沒成年，等長大再說';
  var f=a.sex==='♀'?a:b, m=f===a?b:a; if(f.preg) return f.nm+' 已經懷孕了'; if(f.cool>G38.clock) return f.nm+' 剛生產完，要休息 '+Math.ceil(f.cool-G38.clock)+' 秒';
  if(a.happy<50||b.happy<50||a.hunger<40||b.hunger<40) return '牠們現在不太想（吃飽、心情好才會配對）';
  if(Math.hypot(a.x-b.x,a.z-b.z)>12) return '兩隻要靠近一點（12 公尺內）';
  f.preg={due:G38.clock+Sa.gest,mate:m.id,inb:related42(a,b)}; return 'OK'+(f.preg.inb?'（⚠ 近親繁殖，寶寶比較虛弱）':''); }
/* ---- \uD83D\uDC3E 面板 ---- */
var PETUI42={tab:'mine',sel:null};
(function(){ var css=document.createElement('style'); css.textContent=['#bkg-root .bkg-pawbtn{position:absolute;top:104px;right:12px;z-index:28;width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.92);box-shadow:0 2px 8px rgba(0,0,0,.2);font-size:18px;display:none}',
  '#bkg-root.bkg-playing .bkg-pawbtn{display:block}#bkg-root .bkg-pet42{position:absolute;inset:6% 4%;z-index:64;background:#fff;border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.35);display:none;flex-direction:column;font-size:13px;max-width:620px;margin:0 auto}',
  '#bkg-root .bkg-pet42.open{display:flex}#bkg-root .bkg-pet42 .hd{display:flex;gap:6px;align-items:center;padding:10px 12px;border-bottom:1px solid #eee}#bkg-root .bkg-pet42 .hd b{flex:1;font-size:15px}#bkg-root .bkg-pet42 .bd{overflow:auto;padding:8px 12px;flex:1}',
  '#bkg-root .bkg-pet42 .cd{border:1px solid #eee;border-radius:12px;padding:8px 10px;margin:6px 0}#bkg-root .bkg-pet42 .cd.sel{border-color:#ff9ad0;box-shadow:0 0 0 2px #ffe0f0}#bkg-root .bkg-pet42 button{border:1px solid #ddd;background:#f6f7f9;border-radius:8px;padding:4px 8px;margin:2px;font-size:12px}#bkg-root .bkg-pet42 button.go{background:#ffe1f0;border-color:#ff9ad0}',
  '#bkg-root .bkg-pet42 .bar{display:inline-block;width:70px;height:6px;background:#eee;border-radius:4px;vertical-align:middle;overflow:hidden}#bkg-root .bkg-pet42 .bar i{display:block;height:100%;background:#4ee08a}',
  '#bkg-root .bkg-petnear{position:absolute;left:50%;bottom:196px;transform:translateX(-50%);z-index:26;display:none;padding:8px 14px;border-radius:14px;border:2px solid #ff9ad0;background:rgba(60,20,40,.85);color:#ffe1f0;font:bold 13px sans-serif}'].join('\n'); root.appendChild(css);
  var b=document.createElement('button'); b.className='bkg-pawbtn'; b.textContent='\uD83D\uDC3E'; root.appendChild(b); var pn=document.createElement('div'); pn.className='bkg-pet42'; root.appendChild(pn); var nb=document.createElement('button'); nb.className='bkg-petnear'; root.appendChild(nb);
  b.addEventListener('click',function(e){ e.stopPropagation(); pn.classList.toggle('open'); petRender42(); });
  nb.addEventListener('click',function(e){ e.stopPropagation(); PETUI42.tab='mine'; PETUI42.sel=nb.dataset.id; pn.classList.add('open'); petRender42(); });
  pn.addEventListener('click',function(e){ e.stopPropagation(); var t=e.target.closest('[data-pa]'); if(!t) return; petAct42(t.dataset.pa); });
  ['keydown','pointerdown','wheel'].forEach(function(ev){ pn.addEventListener(ev,function(e){ e.stopPropagation(); }); }); })();
function bar42(v){ return '<span class="bar"><i style="width:'+Math.round(v)+'%;background:'+(v>50?'#4ee08a':v>25?'#ffc040':'#ff5a5a')+'"></i></span>'; }
function petRender42(){ var pn=$('.bkg-pet42'); if(!pn||!pn.classList.contains('open')) return; var L=PET(), C=petCfg(), h='<div class="hd"><b>\uD83D\uDC3E 寵物與牧場</b><button data-pa="tab:mine"'+(PETUI42.tab==='mine'?' class="go"':'')+'>我的動物（'+L.length+'）</button><button data-pa="tab:shop"'+(PETUI42.tab==='shop'?' class="go"':'')+'>寵物店・牧場</button><button data-pa="close">✖</button></div><div class="bd">';
  if(PETUI42.tab==='shop'){ h+='<small>寵物會跟著你；家畜會待在你買下時的位置（牧場）附近吃草、產出牛奶、雞蛋、羊毛。每隻動物都有遺傳的毛色基因，一公一母、同物種、成年才能繁殖。</small>'; Object.keys(SPEC42).forEach(function(k){ var Sp=SPEC42[k]; h+='<div class="cd"><b>'+(Sp.pet?'\uD83D\uDC3E ':'\uD83D\uDC04 ')+Sp.n+'</b>　'+fm(Sp.price)+'<br><small>懷孕 '+Sp.gest+' 秒・一胎 '+Sp.lit[0]+(Sp.lit[1]>Sp.lit[0]?'～'+Sp.lit[1]:'')+' 隻・長大 '+Sp.grow+' 秒'+(Sp.prod?'・產出'+Sp.prod.n+'（'+fm(Sp.prod.v)+'）':'')+'</small><br><button class="go" data-pa="buy:'+k+':♂">買公的</button><button class="go" data-pa="buy:'+k+':♀">買母的</button></div>'; }); }
  else { var prodK=Object.keys(C.prod||{}).filter(function(k){ return C.prod[k]>0; }); if(prodK.length) h+='<div class="cd">\uD83E\uDDFA 牧場產物：'+prodK.map(function(k){ return SPEC42[k].prod.n+' ×'+C.prod[k]; }).join('、')+' <button class="go" data-pa="sellprod">全部賣出</button></div>';
    if(!L.length) h+='<div class="cd">還沒有動物，到「寵物店・牧場」看看吧！</div>';
    L.forEach(function(p){ var Sp=SPEC42[p.kind], ph=phen42(p), sel=PETUI42.sel===p.id; h+='<div class="cd'+(sel?' sel':'')+'"><b>'+escHTML(p.nm)+'</b> '+p.sex+'　'+Sp.n+'・'+ph[1]+'　<small>基因 '+p.g.map(function(a){ return a.join(''); }).join(' ')+'・第 '+(p.gen||0)+' 代・'+age42(p)+(p.hp<100?'・體質 '+p.hp:'')+'</small><br>飽足 '+bar42(p.hunger)+'　心情 '+bar42(p.happy)+(p.preg?'　\uD83E\uDD30 懷孕中（'+Math.ceil(p.preg.due-G38.clock)+' 秒）':'')+'<br>'+
      '<button data-pa="feed:'+p.id+'">\uD83C\uDF56 餵食（'+fm(Sp.pet?500:300)+'）</button><button data-pa="pat:'+p.id+'">\uD83E\uDD1A 摸摸</button><button data-pa="mode:'+p.id+'">'+({follow:'\uD83D\uDC15 跟著我',stay:'\uD83E\uDE91 待在這',farm:'\uD83C\uDF3E 放牧'}[p.mode])+'（切換）</button><button class="go" data-pa="mate:'+p.id+'">\uD83D\uDC9E 配種</button><button data-pa="ren:'+p.id+'">✏ 改名</button><button data-pa="call:'+p.id+'">\uD83D\uDCE3 叫過來</button><button data-pa="sell:'+p.id+'">\uD83D\uDCB0 '+(Sp.pet?'送養':'出售')+'</button></div>'; }); }
  pn.innerHTML=h+'</div>'; }
function petAct42(a){ var p=a.split(':'), L=PET(), C=petCfg(), x=L.filter(function(q){ return q.id===p[1]; })[0], P=PP();
  if(p[0]==='tab'){ PETUI42.tab=p[1]; } else if(p[0]==='close'){ $('.bkg-pet42').classList.remove('open'); return; }
  else if(p[0]==='buy'){ var Sp=SPEC42[p[1]]; if(!payClean(Sp.price,'購買'+Sp.n)) return; var n=petNew42(p[1],p[2],P.x+2,P.z+2); toast('\uD83D\uDC3E 帶回一隻'+(p[2]==='♂'?'公':'母')+Sp.n+'（'+phen42(n)[1]+'）'+(Sp.pet?'，牠會跟著你':'，會待在這裡當牧場'));
    if(Sp.pet) askText('幫牠取個名字：',Sp.n+(L.length+1),function(v){ if(v) n.nm=v.slice(0,10); petDrop42(n.id); petRender42(); }); PETUI42.tab='mine'; PETUI42.sel=n.id; }
  else if(p[0]==='sellprod'){ var tot=0; Object.keys(C.prod).forEach(function(k){ tot+=C.prod[k]*SPEC42[k].prod.v; C.prod[k]=0; }); if(tot) gainClean(tot,'牧場產物'); }
  else if(!x) return;
  else if(p[0]==='feed'){ if(!payClean(SPEC42[x.kind].pet?500:300,'飼料')) return; x.hunger=100; x.happy=Math.min(100,x.happy+8); toast('\uD83C\uDF56 '+x.nm+' 吃得很開心'); }
  else if(p[0]==='pat'){ x.happy=Math.min(100,x.happy+12); toast('\uD83E\uDD1A '+x.nm+' 搖搖尾巴'); }
  else if(p[0]==='mode'){ x.mode=x.mode==='follow'?'stay':x.mode==='stay'?'farm':'follow'; if(x.mode==='farm') x.home={x:x.x,z:x.z}; }
  else if(p[0]==='ren'){ askText('新名字：',x.nm,function(v){ if(v){ x.nm=v.slice(0,10); petDrop42(x.id); petRender42(); } }); return; }
  else if(p[0]==='call'){ x.x=P.x+2; x.z=P.z+2; toast('\uD83D\uDCE3 '+x.nm+' 跑過來了'); }
  else if(p[0]==='sell'){ var Sp2=SPEC42[x.kind], v=Math.round((Sp2.meat||Sp2.price)*(adult42(x)?0.8:0.4)*(x.hp/100)); ask((Sp2.pet?'把 '+x.nm+' 送養給好人家？（收到 ':'出售 '+x.nm+'？（')+fm(v)+'）',function(){ G38.pet42.w[String(S.seed)]=PET().filter(function(q){ return q!==x; }); petDrop42(x.id); gainClean(v,(Sp2.pet?'送養 ':'出售 ')+x.nm); petRender42(); g38Save(); }); return; }
  else if(p[0]==='mate'){ var cand=L.filter(function(q){ return q!==x&&Math.hypot(q.x-x.x,q.z-x.z)<40; }); if(!cand.length){ toast('附近沒有其他動物'); return; }
    choice('\uD83D\uDC9E 幫 '+x.nm+'（'+SPEC42[x.kind].n+' '+x.sex+'）找對象',('只有同物種、一公一母、成年、吃飽心情好的才能繁殖。'),cand.slice(0,8).map(function(q){ return {l:q.nm+' '+q.sex+'（'+SPEC42[q.kind].n+'）',s:q.kind!==x.kind?'⚠ 不同物種':related42(x,q)?'⚠ 有血緣關係':'',fn:function(){ var r=breed42(x,q); if(r.indexOf('OK')===0){ toast('\uD83D\uDC9E 配對成功！'+(x.sex==='♀'?x.nm:q.nm)+' 懷孕了，'+SPEC42[x.kind].gest+' 秒後生產'+r.slice(2)); x.happy-=10; q.happy-=10; } else toast(r); g38Save(); petRender42(); }}; })); return; }
  g38Save(); petRender42(); }
/* 靠近寵物時顯示名牌按鈕 */
var PETN42=0;
var _wu42c=workUpdate; workUpdate=function(dt){ _wu42c(dt); if(!gameOn()) return; try{ petTick42(Math.min(dt,0.1)); PETN42+=dt; if(PETN42>0.5){ PETN42=0; var P=PP(), nb=$('.bkg-petnear'), best=null, bd=4.5; PET().forEach(function(p){ var d=Math.hypot(p.x-P.x,p.z-P.z); if(d<bd){ bd=d; best=p; } }); if(best&&S.walking){ nb.style.display='block'; nb.dataset.id=best.id; nb.textContent='\uD83D\uDC3E '+best.nm+'（'+SPEC42[best.kind].n+' '+best.sex+'）'; } else nb.style.display='none'; if($('.bkg-pet42').classList.contains('open')&&!SP40.on) petRender42(); } }catch(e){ bkgErr(e,'pet42'); } };
var _rw42=resetWorld; resetWorld=function(){ Object.keys(PRT42).forEach(petDrop42); _rw42.apply(this,arguments); };
ACH38.push(['breeder','\uD83C\uDF7C 育種家','讓動物成功生下寶寶',function(){ var C=G38.pet42; if(!C) return false; return Object.keys(C.w||{}).some(function(k){ return C.w[k].some(function(p){ return p.gen>0; }); }); }],['ranch','\uD83D\uDC04 牧場主人','同時擁有 10 隻動物',function(){ return PET().length>=10; }]);
/* ================= v42.2 手機與電腦聯機修正 =================
   1) 加入 TURN 轉送伺服器設定：手機用行動網路（4G/5G）時，電信業者的 NAT 常常讓兩台裝置無法直接連線，需要轉送伺服器。
   2) 手機切到背景（例如去 LINE 傳房間代碼）時配對伺服器會斷線，回來會自動重連，房間不會消失。
   3) 加入逾時與診斷：連不上時說明原因與解決方法，不會一直卡在「連線中」。
   想讓所有玩家預設就用你的 TURN，把下面 TURN42_DEFAULT 改成 {urls:'turn:主機:埠',username:'帳號',credential:'密碼'} 即可。 */
var TURN42_DEFAULT=null;
function turnCfg42(){ try{ var j=JSON.parse(localStorage.getItem(LS+'turn')||'null'); if(j&&j.urls) return j; }catch(e){ bkgErr(e,'turnCfg'); } return TURN42_DEFAULT; }
function iceList42(){ var L=[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']},{urls:'stun:stun.cloudflare.com:3478'},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}], t=turnCfg42();
  if(t){ var u=String(t.urls).split(/[\s,]+/).filter(Boolean); if(u.length) L.push({urls:u,username:t.username||'',credential:t.credential||''}); } return L; }
netPeerOpts=function(){ var o={debug:0,config:{iceServers:iceList42()}}, t=turnCfg42(); if(t&&t.relay) o.config.iceTransportPolicy='relay'; if(window.__NETCFG) for(var k in window.__NETCFG) o[k]=window.__NETCFG[k]; return o; };
/* 配對伺服器斷線就自動重連（手機切背景、換網路） */
function netKeep42(p){ p.on('disconnected',function(){ if(p.destroyed) return; var n=0; (function retry(){ if(p.destroyed||!p.disconnected) return; if(document.hidden){ setTimeout(retry,1500); return; } try{ p.reconnect(); }catch(e){ bkgErr(e,'reconnect'); } if(++n<20) setTimeout(retry,3000); })(); }); }
document.addEventListener('visibilitychange',function(){ var p=NET.peer; if(!document.hidden&&p&&!p.destroyed&&p.disconnected){ try{ p.reconnect(); netSet('\uD83D\uDD04 重新連上配對伺服器'); }catch(e){ bkgErr(e,'reconnect'); } } });
/* 加入時監看 ICE 狀態；連不上就給清楚的說明 */
function netWatch42(c,p,code){ var t0=Date.now(), relayTried=false, done=false;
  function fail(why){ if(done) return; done=true; clearInterval(iv); if(NET.conn!==c) return; netLeave(false); netHelp42(why); }
  var iv=setInterval(function(){ if(done) return; if(NET.conn!==c){ done=true; clearInterval(iv); return; } if(c.open){ done=true; clearInterval(iv); return; }
    var pc=c.peerConnection, st=pc&&pc.iceConnectionState, el=(Date.now()-t0)/1000;
    if(st==='checking'&&el>6&&!relayTried){ relayTried=true; netSet('連線中…（直連比較慢，正在嘗試轉送伺服器）'); netRender(); }
    if(st==='failed') fail('ice'); else if(el>30) fail('timeout'); }, 500); }
function netBoxHide42(){ if(NET.box) NET.box.style.display='none'; }
function netHelp42(why){ var t=turnCfg42(); netBoxHide42();
  choice('\uD83D\uDCF5 連不上這個房間',(why==='ice'||why==='timeout'?'兩台裝置找不到可以互通的網路路徑。手機用行動網路（4G／5G）、公司或學校網路時最常發生，因為電信業者的 NAT 會擋住點對點連線。':'連線發生錯誤（'+why+'）。')+
    '\n\n可以這樣解決：\n① 手機和電腦連同一個 Wi-Fi 再試（最簡單）\n② 換另一台當房主再試一次\n③ '+(t?'你已設定轉送伺服器，請確認帳號密碼正確，或按「測試網路」檢查':'設定 TURN 轉送伺服器：免費註冊 Metered Open Relay 或 ExpressTURN，把網址、帳號、密碼填進「連線設定」，兩邊都要填'),
    [{l:'⚙ 連線設定',fn:function(){ netTurnUI42(); }},{l:'\uD83E\uDDEA 測試網路',fn:function(){ netProbe42(); }},{l:'知道了',fn:function(){}}]); }
/* 測試網路：看能拿到哪些候選路徑（本機／公網／轉送） */
function netProbe42(cb){ var res={host:0,srflx:0,relay:0}, pc; try{ pc=new RTCPeerConnection({iceServers:iceList42()}); }catch(e){ toast('這個瀏覽器不支援 WebRTC，無法聯機'); return; }
  pc.createDataChannel('t'); pc.onicecandidate=function(e){ if(e.candidate){ var m=/ typ (\w+)/.exec(e.candidate.candidate); if(m&&res[m[1]]!==undefined) res[m[1]]++; } };
  pc.createOffer().then(function(o){ return pc.setLocalDescription(o); }).catch(function(){});
  netSet('\uD83E\uDDEA 正在測試網路（約 6 秒）…'); netRender();
  setTimeout(function(){ try{ pc.close(); }catch(e){} var msg='\uD83E\uDDEA 網路測試：區網 '+(res.host?'✅':'❌')+'　公網直連 '+(res.srflx?'✅':'❌')+'　轉送伺服器 '+(res.relay?'✅':'❌')+
      (res.relay?'（就算行動網路也連得上）':res.srflx?'（同網路或一般家用網路可連；行動網路可能需要轉送伺服器）':'（網路受限，請換 Wi-Fi）'); netSet(msg); netRender(); toast(msg); if(cb) cb(res); },6000); }
function netTurnUI42(){ var t=turnCfg42()||{}; netBoxHide42();
  choice('⚙ 連線設定（TURN 轉送伺服器）','手機用行動網路連不上電腦時才需要。兩邊玩家都要填同一組。到 metered.ca 或 expressturn.com 免費註冊就能拿到網址、帳號、密碼。\n\n目前：'+(t.urls?String(t.urls):'未設定（只用免費公用伺服器）'),
    [{l:'✏ 填寫／修改',fn:function(){ askText('TURN 網址（可多個，用逗號分隔，例如 turn:global.relay.metered.ca:80,turns:global.relay.metered.ca:443?transport=tcp）',t.urls||'',function(u){ if(u===null||u===undefined) return; u=String(u).trim(); if(!u) return;
        askText('TURN 帳號（username）',t.username||'',function(n){ askText('TURN 密碼（credential）',t.credential||'',function(c){ try{ localStorage.setItem(LS+'turn',JSON.stringify({urls:u,username:String(n||''),credential:String(c||'')})); toast('✅ 已儲存，下次建立或加入房間時生效'); netProbe42(); }catch(e){ toast('儲存失敗'); } }); }); }); }},
     {l:'\uD83E\uDDEA 測試網路',fn:function(){ netProbe42(); }},{l:'\uD83D\uDDD1 清除設定',fn:function(){ localStorage.removeItem(LS+'turn'); toast('已清除 TURN 設定'); }},{l:'關閉',fn:function(){}}]); }
/* 聯機面板加入「連線設定」與「測試網路」按鈕 */
var _nr42=netRender; netRender=function(){ _nr42(); var b=NET.box; if(!b||b.style.display==='none') return; var d=document.createElement('div'); d.style.cssText='display:flex;gap:6px;margin-top:10px';
  d.innerHTML='<button data-x42="turn" style="flex:1;padding:6px;border-radius:8px;border:0;background:#3a4466;color:#fff;cursor:pointer;font-size:12px">⚙ 連線設定'+(turnCfg42()?' ✅':'')+'</button><button data-x42="probe" style="flex:1;padding:6px;border-radius:8px;border:0;background:#3a4466;color:#fff;cursor:pointer;font-size:12px">\uD83E\uDDEA 測試網路</button>';
  b.appendChild(d); if(!NET.peer){ var tip=document.createElement('div'); tip.style.cssText='margin-top:6px;font-size:11px;opacity:.65'; tip.textContent='\uD83D\uDCF1 手機和電腦連不上？先連同一個 Wi-Fi；用行動網路時需要在「連線設定」填 TURN 轉送伺服器。房主請不要切到其他 App 太久。'; b.appendChild(tip); }
  d.addEventListener('click',function(e){ var x=e.target.closest('[data-x42]'); if(!x) return; e.stopPropagation(); if(x.dataset.x42==='turn') netTurnUI42(); else netProbe42(); }); };
(function(){ var st=document.createElement('style'); st.textContent='#bkg-root .bkg-vtq{white-space:pre-line}'; document.head.appendChild(st); })();
/* 玩家離開太久被移出後又回來（手機從背景切回）：自動重新加入並同步世界 */
var _nohm42=netOnHostMsg; netOnHostMsg=function(id,m){ if(m&&typeof m==='object'&&m.k!=='hi'&&m.k!=='bye'&&!NET.remotes[id]&&NET.conns[id]&&NET.conns[id].open){ if(!NET.readm42) NET.readm42={}; var t=NET.readm42[id]||0; if(Date.now()-t>5000){ NET.readm42[id]=Date.now(); _nohm42(id,{k:'hi',name:m.n||'玩家'}); } return; } return _nohm42(id,m); };
