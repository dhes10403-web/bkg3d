/* 積木創作家 3D 模組 15c-v45：v45：自動存檔、銀行、伺服器管理 */

/* ================= v45 自動存檔、銀行、公共伺服器管理（管理員密碼） ================= */
/* ---------- 1. 自動存檔：定時把整個世界、角色位置、背包、經濟進度存起來 ---------- */
var AS45={iv:30,t:0,last:0,fail:0,chip:null};
try{ var _asv=+localStorage.getItem(LS+'autosave45'); if(_asv>=0&&_asv<=600&&localStorage.getItem(LS+'autosave45')!==null) AS45.iv=_asv; }catch(e){}
function canSaveWorld45(){ if(!gameOn()) return false; if(typeof OL!=='undefined'&&OL.on) return false; if(typeof netOn==='function'&&netOn()&&!NET.host) return false; if(typeof ACC43!=='undefined'&&ACC43.restoring) return false; return true; }
function saveAll45(why){ if(!canSaveWorld45()) return false; var ok=true;
  try{ localStorage.setItem(LS+'world',snapshot()); }catch(e){ ok=false; AS45.fail++; if(AS45.fail===1) toast('⚠ 瀏覽器儲存空間滿了，改存到「我的世界存檔」清單'); }
  try{ if(typeof g38Save==='function') g38Save(); }catch(e){ bkgErr(e,'as g38'); } try{ if(typeof carSave==='function') carSave(); }catch(e){ bkgErr(e,'as car'); }
  try{ if(typeof slotSync==='function') slotSync(); }catch(e){ bkgErr(e,'as slot'); }
  AS45.last=Date.now(); as45Chip(why); return ok; }
(function(){ var st=document.createElement('style'); st.textContent='#bkg-root .bkg-as45{position:absolute;left:12px;bottom:12px;z-index:25;padding:3px 10px;border-radius:10px;background:rgba(0,0,0,.55);color:#bff5d0;font:bold 11px sans-serif;opacity:0;transition:opacity .4s;pointer-events:none}#bkg-root .bkg-as45.on{opacity:1}'; root.appendChild(st);
  var c=document.createElement('div'); c.className='bkg-as45'; root.appendChild(c); AS45.chip=c; })();
function as45Chip(why){ var c=AS45.chip; if(!c) return; var d=new Date(); c.textContent='\uD83D\uDCBE '+(why||'已自動存檔')+' '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)+':'+('0'+d.getSeconds()).slice(-2); c.classList.add('on'); clearTimeout(as45Chip._t); as45Chip._t=setTimeout(function(){ c.classList.remove('on'); },2200); }
setInterval(function(){ try{ if(!AS45.iv||!canSaveWorld45()) return; if(Date.now()-AS45.last>=AS45.iv*1000) saveAll45('已自動存檔'); }catch(e){ bkgErr(e,'autosave45'); } },5000);
document.addEventListener('visibilitychange',function(){ if(document.hidden) try{ saveAll45(); }catch(e){} });
window.addEventListener('pagehide',function(){ try{ saveAll45(); }catch(e){} });
window.addEventListener('beforeunload',function(){ try{ saveAll45(); }catch(e){} });
/* 選單：自動存檔間隔＋立即存檔 */
var AS45_OPT=[[15,'每 15 秒'],[30,'每 30 秒'],[60,'每 1 分鐘'],[180,'每 3 分鐘'],[0,'關閉']];
function as45Label(){ var o=AS45_OPT.filter(function(x){ return x[0]===AS45.iv; })[0]; return '\uD83D\uDCBE 自動存檔：'+(o?o[1]:AS45.iv+' 秒'); }
setTimeout(function(){ try{ var M=$('.bkg-menu'); if(!M) return; var sec=[].slice.call(M.querySelectorAll('.bkg-msec44')).filter(function(d){ return /存檔/.test(d.querySelector('summary').textContent); })[0], grid=sec&&sec.querySelector('.bkg-grid2'); if(!grid) return;
  var a=document.createElement('button'); a.textContent=as45Label(); a.addEventListener('click',function(e){ e.stopPropagation(); var i=AS45_OPT.findIndex(function(x){ return x[0]===AS45.iv; }); AS45.iv=AS45_OPT[(i+1)%AS45_OPT.length][0]; try{ localStorage.setItem(LS+'autosave45',AS45.iv); }catch(x){} a.textContent=as45Label(); toast(as45Label()); });
  var b=document.createElement('button'); b.textContent='\uD83D\uDCBE 立即存檔'; b.addEventListener('click',function(e){ e.stopPropagation(); if(!canSaveWorld45()){ toast(typeof OL!=='undefined'&&OL.on?'☁ 線上伺服器的改動已經即時存到雲端':'現在不能存檔（在別人的房間裡）'); return; } if(saveAll45('已存檔')) toast('\uD83D\uDCBE 已存檔'+(typeof ACC43!=='undefined'&&ACC43.key?'，並同步到雲端':'')); if(typeof ACC43!=='undefined'&&ACC43.key) acc43Upload(true); });
  grid.insertBefore(b,grid.firstChild); grid.insertBefore(a,b.nextSibling); }catch(e){ bkgErr(e,'as menu'); } },50);
/* ---------- 2. 銀行：存款、提款、活存利息、定存、交易紀錄 ---------- */
function BK45(){ var b=G38.bank45; if(!b||typeof b!=='object') b=G38.bank45={bal:0,fix:[],log:[],it:0,tot:0}; if(!Array.isArray(b.fix)) b.fix=[]; if(!Array.isArray(b.log)) b.log=[]; return b; }
function bkLog45(t,v){ var b=BK45(); b.log.unshift({t:Date.now(),s:t,v:Math.round(v)}); if(b.log.length>30) b.log.length=30; }
var BK45_RATE=0.002, BK45_FIX=[[10,0.03,'10 分鐘'],[30,0.1,'30 分鐘'],[120,0.45,'2 小時']];
function bkTick45(dt){ var b=BK45(); b.it=(b.it||0)+dt; if(b.it>=300){ b.it=0; if(b.bal>0){ var i=Math.min(500000,Math.floor(b.bal*BK45_RATE)); if(i>0){ b.bal+=i; b.tot=(b.tot||0)+i; bkLog45('活存利息',i); } } }
  var now=Date.now(), done=b.fix.filter(function(f){ return now>=f.end; }); if(done.length){ done.forEach(function(f){ var v=Math.round(f.v*(1+f.r)); b.bal+=v; b.tot=(b.tot||0)+(v-f.v); bkLog45('定存到期（本金 '+fm(f.v)+'）',v); toast('\uD83C\uDFE6 定存到期：'+fm(v)+' 已轉入活存'); }); b.fix=b.fix.filter(function(f){ return now<f.end; }); g38Save(); } }
var BANK45={tab:'main',msg:''};
(function(){ var st=document.createElement('style'); st.textContent='#bkg-root .bkg-bank45{position:absolute;inset:6% 4%;z-index:66;max-width:520px;margin:0 auto;display:none;flex-direction:column;background:linear-gradient(160deg,#0b2a4a,#071a30);color:#fff;border:1px solid #3a8dff;border-radius:16px;box-shadow:0 0 30px rgba(58,141,255,.35);font:14px system-ui,sans-serif}#bkg-root .bkg-bank45.open{display:flex}#bkg-root .bkg-bank45 .hd{display:flex;align-items:center;gap:6px;padding:10px 12px;border-bottom:1px solid rgba(255,255,255,.12)}#bkg-root .bkg-bank45 .hd b{flex:1;font-size:17px}#bkg-root .bkg-bank45 .bd{overflow:auto;padding:10px 12px}#bkg-root .bkg-bank45 .card{padding:14px;border-radius:14px;background:linear-gradient(135deg,#1e6bd6,#0c3a80);margin-bottom:10px}#bkg-root .bkg-bank45 .card big{display:block;font-size:26px;font-weight:900;margin:4px 0}#bkg-root .bkg-bank45 input{width:100%;box-sizing:border-box;padding:9px;border-radius:9px;border:1px solid #3a6aa8;background:#06142a;color:#fff;font-size:15px;margin:4px 0}#bkg-root .bkg-bank45 button{border:0;border-radius:10px;padding:8px 12px;margin:3px 2px;background:#3a8dff;color:#fff;font-weight:bold;cursor:pointer}#bkg-root .bkg-bank45 button.g{background:rgba(255,255,255,.12)}#bkg-root .bkg-bank45 .row{display:flex;gap:6px;flex-wrap:wrap}#bkg-root .bkg-bank45 .lg{font-size:12px;opacity:.85;border-top:1px solid rgba(255,255,255,.08);padding:5px 0;display:flex}#bkg-root .bkg-bank45 .lg span{flex:1}#bkg-root .bkg-bank45 .msg{min-height:18px;color:#bfe0ff;font-size:13px;margin-top:6px}'; root.appendChild(st);
  var b=document.createElement('div'); b.className='bkg-bank45'; root.appendChild(b); b.addEventListener('click',function(e){ e.stopPropagation(); var t=e.target.closest('[data-b45]'); if(t) bank45Act(t.dataset.b45); }); ['pointerdown','keydown','wheel','keyup'].forEach(function(ev){ b.addEventListener(ev,function(e){ e.stopPropagation(); }); }); })();
function bank45Open(where){ BANK45.msg=where?'\uD83C\uDFE6 歡迎光臨 積木商業銀行'+(where==='app'?'（網路銀行）':''):''; $('.bkg-bank45').classList.add('open'); if(document.pointerLockElement) document.exitPointerLock(); bank45Render(); }
function bank45Render(){ var el=$('.bkg-bank45'); if(!el.classList.contains('open')) return; var b=BK45(), now=Date.now(), amt=(el.querySelector('input[data-f=amt]')||{}).value||'';
  var h='<div class="card">\uD83D\uDCB3 活期存款<big>'+fm(b.bal)+'</big><small>活存利率：每 5 分鐘 '+(BK45_RATE*100).toFixed(1)+'%　累計利息 '+fm(b.tot||0)+'<br>存在銀行的錢不會因為倒地、被搶而損失</small></div>'+
    '<div style="font-size:13px;margin-bottom:4px">\uD83D\uDCB5 身上現金 '+fm(CAR.money||0)+(G38.dirty>0?'　\uD83E\uDDE7 黑錢 '+fm(G38.dirty)+'（黑錢不能直接存，請先到當鋪銷贓）':'')+'</div>'+
    '<input data-f="amt" inputmode="numeric" placeholder="金額（可輸入 5萬、1.2億）" value="'+escHTML(amt)+'"><div class="row"><button data-b45="dep">⬇ 存款</button><button data-b45="wd">⬆ 提款</button><button class="g" data-b45="depall">全部存入</button><button class="g" data-b45="wdall">全部領出</button></div>'+
    '<h4 style="margin:12px 0 4px">\uD83D\uDCC8 定期存款（到期自動轉回活存）</h4><div class="row">'+BK45_FIX.map(function(f,i){ return '<button class="g" data-b45="fix:'+i+'">'+f[2]+'・利息 '+Math.round(f[1]*100)+'%</button>'; }).join('')+'</div>'+
    (b.fix.length?b.fix.map(function(f){ return '<div class="lg"><span>\uD83D\uDD12 定存 '+fm(f.v)+'（利率 '+Math.round(f.r*100)+'%）</span><span style="flex:none">剩 '+Math.max(0,Math.ceil((f.end-now)/60000))+' 分鐘</span></div>'; }).join(''):'<div class="lg"><span>目前沒有定存</span></div>')+
    '<h4 style="margin:12px 0 4px">\uD83E\uDDFE 交易紀錄</h4>'+(b.log.length?b.log.slice(0,12).map(function(l){ var d=new Date(l.t); return '<div class="lg"><span>'+escHTML(l.s)+'</span><span style="flex:none;color:'+(l.v>=0?'#7dffb0':'#ff9a9a')+'">'+(l.v>=0?'+':'')+fm(l.v)+'</span><span style="flex:none;opacity:.6;margin-left:8px">'+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)+'</span></div>'; }).join(''):'<div class="lg"><span>還沒有交易</span></div>');
  el.innerHTML='<div class="hd"><b>\uD83C\uDFE6 積木商業銀行</b><button class="g" data-b45="close">✖</button></div><div class="bd">'+h+'<div class="msg">'+escHTML(BANK45.msg)+'</div></div>'; }
function bank45Amt(){ var i=$('.bkg-bank45 input[data-f=amt]'); var v=i?parseAmt40(i.value):0; return Math.round(v||0); }
function bank45Msg(m){ BANK45.msg=m; toast(m); try{ g38Save(); carSave(); carHud(); }catch(e){} bank45Render(); }
function bank45Act(a){ var b=BK45(), p=a.split(':'), v;
  if(a==='close'){ $('.bkg-bank45').classList.remove('open'); return; }
  if(a==='dep'||a==='depall'){ v=a==='depall'?Math.floor(CAR.money||0):bank45Amt(); if(!(v>0)){ bank45Msg('請輸入金額'); return; } if((CAR.money||0)<v){ bank45Msg('身上現金不夠'); return; } CAR.money-=v; b.bal+=v; bkLog45('存款',v); if(v>=1000000) try{ heat(1,'大額現金存款申報'); }catch(e){} bank45Msg('⬇ 存入 '+fm(v)); return; }
  if(a==='wd'||a==='wdall'){ v=a==='wdall'?b.bal:bank45Amt(); if(!(v>0)){ bank45Msg('請輸入金額'); return; } if(b.bal<v){ bank45Msg('存款不夠'); return; } b.bal-=v; CAR.money=(CAR.money||0)+v; bkLog45('提款',-v); bank45Msg('⬆ 領出 '+fm(v)); return; }
  if(p[0]==='fix'){ var f=BK45_FIX[+p[1]]; v=bank45Amt(); if(!(v>0)){ bank45Msg('先在上面輸入要定存的金額'); return; } if(b.bal<v){ bank45Msg('活存餘額不夠（定存要從活存轉）'); return; } if(b.fix.length>=5){ bank45Msg('最多同時 5 筆定存'); return; } b.bal-=v; b.fix.push({v:v,r:f[1],end:Date.now()+f[0]*60000}); bkLog45('轉定存 '+f[2],-v); bank45Msg('\uD83D\uDD12 定存 '+fm(v)+'，'+f[2]+'後拿回 '+fm(Math.round(v*(1+f[1])))); return; } }
/* 實體分行：放在警察局同一個街廓（新產生的城鎮才有）；也可以用手機、選單的網路銀行 */
ACC.signBank45=signMat39('積木商業銀行 BANK','#0b3a80','#ffffff','#ffd23a');
D('BANK45','積木商業銀行 14×12','fact',14,12,26,shopModel44({w:14,d:12,h:8,extra:function(p,W,D,H){ for(var i=0;i<4;i++) p.push([cyl(0.35,0.35,H*0.6,10,-W/2+2+i*3.3,H*0.3+0.3,D/2+0.3),5]); }}),{acc:[SM({color:0xe9e4d8,roughness:0.7}),SM({color:0x0b3a80}),ACC.glass,ACC.signBank45,SM({color:0xd8d2c2}),SM({color:0xf2eee4}),SM({color:0xffd23a})],dc:0,store:'bank45',uvk:[4]});
DEF.BANK45.noCat=1; STORENAME.bank45='\uD83C\uDFE6 積木商業銀行';
var _townSpawn45=townSpawn; townSpawn=function(ch){ _townSpawn45(ch); try{ var ox=ch.cx*CH, oz=ch.cz*CH, c=null; [[0,0],[15,0],[0,15],[15,15],[8,8]].forEach(function(o){ var t=townAt(ox+o[0],oz+o[1]); if(t&&t.d===0) c=t.c; }); if(!c||c.N<3) return;
    var B=shopBlocks44(c), o=blkOrigin(c,B.pd), vx=Math.floor((o.x+4)/VS), vz=Math.floor((o.z+20)/VS), id='BK45'+c.i+','+c.j; if(vx<ox||vx>=ox+CH||vz<oz||vz>=oz+CH||townDone.has(id)) return; townDone.add(id);
    addPiece({t:'BANK45',x:o.x+4,y:Math.round((c.h+1)*VH/PH),z:o.z+19,r:0,c:0,m:0},true); }catch(e){ bkgErr(e,'bank45 spawn'); } };
var _luxOpen45=luxOpen; luxOpen=function(tab){ if(tab==='bank45'){ bank45Open('branch'); return; } return _luxOpen45(tab); };
/* 手機 App：網路銀行；手機裡的「雲端存檔」改開新的帳號視窗 */
var _devHome45=devHome; devHome=function(){ _devHome45(); try{ var g=DEV.fr.querySelector('.bkg-dev-apps'); if(!g) return; [].slice.call(g.children).forEach(function(b){ if(/雲端存檔/.test(b.textContent)) b.onclick=function(){ devClose(); acc43Open(); }; });
  var bk=document.createElement('button'); bk.innerHTML='<span>\uD83C\uDFE6</span><em>網路銀行</em>'; bk.onclick=function(){ devClose(); bank45Open('app'); }; g.insertBefore(bk,g.firstChild); }catch(e){ bkgErr(e,'dev bank'); } };
/* 倒地時醫藥費只扣身上現金（存款安全）；提示可以把錢存銀行 */
var _wasted45=wasted44; wasted44=function(why){ var had=CAR.money||0; _wasted45(why); if(had>50000&&BK45().bal<had&&!wasted44._tip){ wasted44._tip=1; setTimeout(function(){ toast('\uD83D\uDCA1 小提醒：存在銀行的錢倒地時不會被扣，手機 \uD83D\uDCF1 裡有網路銀行'); },3500); } };
var _wu45=workUpdate; workUpdate=function(dt){ _wu45(dt); if(!gameOn()) return; try{ bkTick45(dt); }catch(e){ bkgErr(e,'bank45'); } };
setTimeout(function(){ try{ var M=$('.bkg-menu'); if(!M) return; var sec=[].slice.call(M.querySelectorAll('.bkg-msec44')).filter(function(d){ return /玩法/.test(d.querySelector('summary').textContent); })[0], grid=sec&&sec.querySelector('.bkg-grid2'); if(!grid) return;
  var b=document.createElement('button'); b.textContent='\uD83C\uDFE6 銀行（存錢・定存）'; b.addEventListener('click',function(e){ e.stopPropagation(); try{ closeMenu(); }catch(x){} bank45Open('app'); }); grid.insertBefore(b,grid.children[1]||null); }catch(e){ bkgErr(e,'bank menu'); } },60);
/* ================= v45 公共伺服器管理：輸入管理員密碼後可以刪除、重置、新增、還原公共伺服器，也能從清單移除私人伺服器 =================
   設定存在 pub/_cfg：hide（隱藏的公共伺服器）、extra（管理員新增的公共伺服器）。密碼只存雜湊值。 */
var ADM45={on:false,hash:'fc41bb964e165d01fb9717f891412461c0675bb4cb6899a2d22c49c991960c24',cfg:null,cfgT:0};
function pubList45(){ var C=ADM45.cfg||{}, hide=C.hide||{}, ex=C.extra||{}, L=PUB43.filter(function(p){ return !hide[p.id]; }); Object.keys(ex).forEach(function(k){ if(!hide[k]&&ex[k]&&ex[k].n) L.push({id:k,n:ex[k].n,seed:ex[k].seed||1,extra:1}); }); return L; }
function cfgLoad45(force){ if(!OL.url) return Promise.resolve(); if(!force&&Date.now()-ADM45.cfgT<15000) return Promise.resolve(); ADM45.cfgT=Date.now(); return fbGet43('pub/_cfg').then(function(c){ ADM45.cfg=c||{}; netRender(); }).catch(function(){}); }
/* 清單改用可管理的伺服器列表 */
var _olList45=olList43; olList43=function(){ cfgLoad45(); var keep=PUB43; PUB43=pubList45(); try{ _olList45(); } finally{ PUB43=keep; } };
var _nr45=netRender; netRender=function(){ var keep=PUB43; PUB43=pubList45(); try{ _nr45(); } finally{ PUB43=keep; } adm45Ui(); };
var _olPub45=olPub43; olPub43=function(p){ return _olPub45(p); };
document.addEventListener('click',function(e){ var t=e.target.closest&&e.target.closest('[data-o43^="pub:"]'); if(!t) return; var id=t.dataset.o43.slice(4); if(PUB43.some(function(q){ return q.id===id; })) return; var p=pubList45().filter(function(q){ return q.id===id; })[0]; if(p){ e.stopPropagation(); e.stopImmediatePropagation(); olPub43(p); } },true);
/* 管理員介面 */
function adm45Ui(){ var b=NET.box; if(!b||b.style.display==='none'||NET.peer||!OL.url) return; var blk=b.querySelector('[data-adm45]'); if(blk) blk.remove(); var d=document.createElement('div'); d.setAttribute('data-adm45','1'); d.style.cssText='margin:-4px 0 12px;padding:8px 10px;border-radius:12px;background:rgba(255,200,60,.08);font-size:12px';
  if(!ADM45.on){ d.innerHTML='<button data-a45="login" style="padding:5px 10px;border:0;border-radius:8px;background:#3a3466;color:#fff;cursor:pointer;font-size:12px">\uD83D\uDD11 管理員</button>'; }
  else { var C=ADM45.cfg||{}, hide=C.hide||{}, all=PUB43.map(function(p){ return {id:p.id,n:p.n}; }).concat(Object.keys(C.extra||{}).map(function(k){ return {id:k,n:C.extra[k].n,extra:1}; }));
    d.innerHTML='<b>\uD83D\uDD11 管理員模式</b> <button data-a45="logout" style="float:right;padding:3px 8px;border:0;border-radius:8px;background:#555;color:#fff;cursor:pointer;font-size:11px">登出</button><div style="clear:both"></div>'+
      all.map(function(p){ var h=!!hide[p.id]; return '<div style="display:flex;align-items:center;gap:6px;margin-top:6px"><span style="flex:1'+(h?';opacity:.5;text-decoration:line-through':'')+'">'+escHTML(p.n)+'</span>'+(h?'<button data-a45="restore:'+p.id+'" style="padding:4px 8px;border:0;border-radius:8px;background:#2e9a5a;color:#fff;cursor:pointer;font-size:11px">還原</button>':'<button data-a45="reset:'+p.id+'" style="padding:4px 8px;border:0;border-radius:8px;background:#b57b00;color:#fff;cursor:pointer;font-size:11px">♻ 重置世界</button><button data-a45="del:'+p.id+'" style="padding:4px 8px;border:0;border-radius:8px;background:#d8344a;color:#fff;cursor:pointer;font-size:11px">\uD83D\uDDD1 刪除</button>')+'</div>'; }).join('')+
      '<button data-a45="add" style="margin-top:8px;width:100%;padding:6px;border:0;border-radius:8px;background:#7a5cff;color:#fff;cursor:pointer">＋ 新增公共伺服器</button>'+
      ((OL.listC.plist||[]).length?'<div style="margin-top:8px;opacity:.8">私人伺服器清單：</div>'+OL.listC.plist.map(function(q){ return '<div style="display:flex;align-items:center;gap:6px;margin-top:4px"><span style="flex:1">\uD83D\uDD12 '+escHTML(q.n)+'</span><button data-a45="pdel:'+q.id+'" style="padding:3px 8px;border:0;border-radius:8px;background:#d8344a;color:#fff;cursor:pointer;font-size:11px">從清單移除</button></div>'; }).join(''):''); }
  var first=b.firstChild&&b.firstChild.nextSibling; b.insertBefore(d,first&&first.nextSibling||null); }
function adm45Patch(path,val){ return fb43('PATCH','pub/_cfg',(function(){ var o={}; o[path]=val; return o; })()).then(function(){ return cfgLoad45(true); }); }
document.addEventListener('click',function(e){ var t=e.target.closest&&e.target.closest('[data-a45]'); if(!t) return; e.stopPropagation(); var a=t.dataset.a45, p=a.split(':'), id=p[1];
  if(a==='login'){ askText('\uD83D\uDD11 請輸入管理員密碼：','',function(pw){ if(!pw) return; if(sha256js43('bkg3d-admin|'+String(pw))===ADM45.hash){ ADM45.on=true; toast('\uD83D\uDD11 已進入管理員模式'); cfgLoad45(true); netRender(); } else toast('❌ 密碼錯誤'); }); return; }
  if(!ADM45.on) return;
  if(a==='logout'){ ADM45.on=false; netRender(); return; }
  if(p[0]==='del'){ ask('確定要刪除「'+(pubList45().concat(PUB43).filter(function(q){ return q.id===id; })[0]||{n:id}).n+'」？\n這個伺服器裡大家蓋的東西都會被清除，清單上也不會再出現。',function(ok){ if(ok===false) return; fb43('DELETE','pub/'+id).catch(function(){}).then(function(){ return adm45Patch('hide/'+id,true); }).then(function(){ OL.listC.t=0; toast('\uD83D\uDDD1 已刪除伺服器'); }).catch(function(er){ toast('❌ 刪除失敗：'+er.message); }); }); return; }
  if(p[0]==='reset'){ ask('確定要重置這個伺服器的世界？所有玩家蓋的東西會被清除（伺服器保留）。',function(ok){ if(ok===false) return; Promise.all(['v','p','s','ev','pl','on'].map(function(k){ return fb43('DELETE','pub/'+id+'/'+k).catch(function(){}); })).then(function(){ toast('♻ 已重置世界'); }); }); return; }
  if(p[0]==='restore'){ adm45Patch('hide/'+id,null).then(function(){ OL.listC.t=0; toast('✅ 已還原伺服器'); }); return; }
  if(a==='add'){ askText('新的公共伺服器名稱：','\uD83C\uDF0F 公共伺服器',function(n){ n=String(n||'').trim().slice(0,24); if(!n) return; var k='x'+Date.now().toString(36); adm45Patch('extra/'+k,{n:n,seed:Math.floor(Math.random()*1e9)}).then(function(){ OL.listC.t=0; toast('✅ 已新增「'+n+'」'); }).catch(function(er){ toast('❌ 新增失敗：'+er.message); }); }); return; }
  if(p[0]==='pdel'){ ask('把這個私人伺服器從公開清單移除？（知道名稱和密碼的人仍然可以進入）',function(ok){ if(ok===false) return; fb43('DELETE','plist/'+id).then(function(){ OL.listC.t=0; OL.listC.plist=(OL.listC.plist||[]).filter(function(q){ return q.id!==id; }); netRender(); toast('\uD83D\uDDD1 已從清單移除'); }).catch(function(er){ toast('❌ 失敗：'+er.message); }); }); return; } },true);
/* 被刪除的伺服器：正在裡面的玩家會被請出來 */
setInterval(function(){ if(!OL.on||OL.priv) return; var id=(OL.base||'').split('/')[1]; cfgLoad45(true).then(function(){ var C=ADM45.cfg||{}; if(C.hide&&C.hide[id]&&OL.on){ toast('⚠ 這個伺服器已被管理員關閉'); netLeave(true); } }); },30000);
/* 確認框、輸入框、選項框要蓋在多人遊戲面板（z-index 9999）上面，不然建立私人伺服器、管理員密碼的輸入框會被擋住 */
(function(){ var st=document.createElement('style'); st.textContent='#bkg-root .bkg-ask{z-index:10002!important}#bkg-root .bkg-vtalk.open{z-index:10001!important}#bkg-root .bkg-nstack,#bkg-root .bkg-toast{z-index:10003}'; root.appendChild(st); })();
(function(){ var st=document.createElement('style'); st.textContent='#bkg-netbox{max-height:90vh;overflow-y:auto;box-sizing:border-box}'; document.head.appendChild(st); })();
