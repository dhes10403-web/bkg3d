/* 積木創作家 3D 模組 06-life：雲端存檔、生態、家具、手機、貼紙、食物 */

/* ================= v28 雲端存檔：Blogger → Google Apps Script → 部落格主人的 Google 雲端硬碟（公共帳戶統一管理） ================= */
var CLOUD={gas:'',id:'',pw:'',auto:false,busy:false,last:0,msg:'',t:0};
var GAS_DEFAULT='https://script.google.com/macros/s/AKfycbzuoDYXcsCcEonEE2g4ezT96lDRe2dHMBeRyPQcFfGgwvUt1uIMmcbst-kS5DMbP9bQqA/exec';
try{ var _gs=localStorage.getItem(LS+'gas'); CLOUD.gas=(root.getAttribute('data-gas')||'').trim()||(_gs===null?GAS_DEFAULT:_gs)||''; CLOUD.id=localStorage.getItem(LS+'gid')||''; CLOUD.pw=localStorage.getItem(LS+'gpw')||''; CLOUD.auto=localStorage.getItem(LS+'gauto')==='1'; CLOUD.last=+(localStorage.getItem(LS+'glast')||0); }catch(e){ bkgErr(e,'w_cloud'); }
var CLOUD_SKIP={gas:1,gid:1,gpw:1,gtok:1,gnick:1,gauto:1,glast:1,ythist:1,bak:1,bakmeta:1,errlog:1};
function cloudBundle(){ try{ if($('.bkg-start').style.display==='none') localStorage.setItem(LS+'world',snapshot()); }catch(e){ bkgErr(e,'w_cloud'); } var o={app:'bkg3d',v:28,t:Date.now(),keys:{}};
  for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); if(k&&k.indexOf(LS)===0&&!CLOUD_SKIP[k.slice(LS.length)]) o.keys[k.slice(LS.length)]=localStorage.getItem(k); } return JSON.stringify(o); }
function cloudRestore(txt){ var o; try{ o=JSON.parse(txt); }catch(e){ cloudMsg('❌ 存檔內容損壞，無法讀取'); return false; }
  if(o&&o.app!=='bkg3d'&&o.seed!==undefined){ safeLoad(txt,'雲端世界',function(){ toast('✅ 已載入世界（原本的世界已備份）'); }); return true; }
  if(!o||o.app!=='bkg3d'||!o.keys){ cloudMsg('❌ 這不是積木創作家的存檔'); return false; }
  var wchk=o.keys.world?worldCheck(o.keys.world):null; if(o.keys.world&&!wchk.ok){ cloudMsg('❌ 雲端存檔裡的世界已損壞：'+wchk.err+'。為了保護你的資料，沒有還原。'); return false; }
  var dt=new Date(o.t||0), info='雲端存檔：'+(o.t?(dt.getMonth()+1)+'/'+dt.getDate()+' '+dt.getHours()+':'+('0'+dt.getMinutes()).slice(-2):'時間不明')+'，'+Object.keys(o.keys).length+' 項資料'+(wchk?'，世界 '+wchk.n+' 塊積木':'')+'。\n還原會取代這台裝置的存檔（目前的世界會先備份）。確定嗎？';
  ask(info,function(ok){ if(!ok) return; worldBackup('雲端還原前');
    var old={}; try{ Object.keys(o.keys).forEach(function(k){ if(CLOUD_SKIP[k]) return; old[k]=localStorage.getItem(LS+k); localStorage.setItem(LS+k,o.keys[k]); }); }catch(e){ Object.keys(old).forEach(function(k){ try{ if(old[k]===null) localStorage.removeItem(LS+k); else localStorage.setItem(LS+k,old[k]); }catch(e2){ bkgErr(e2,'w_cloud'); } }); cloudMsg('❌ 這台裝置的儲存空間不足，已復原成還原前的狀態'); return; }
    toast('✅ 存檔已還原，重新載入遊戲中…'); setTimeout(function(){ try{ location.reload(); }catch(e){ bkgErr(e,'w_cloud'); } },900); });
  return true; }
function srvOK(v){ return /^https:\/\/[^\s]+$/.test(v)||/^http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?(\/[^\s]*)?$/.test(v); }
function cloudMsg(m){ CLOUD.msg=m; var el=$('.bkg-cloudmsg'); if(el) el.textContent=m; }
/* 用 text/plain 傳 JSON，不會觸發 CORS 預檢，Apps Script 網頁應用程式可以直接收 */
function gasCall(req){ if(!CLOUD.gas) return Promise.reject(new Error('還沒設定 Apps Script 網址'));
  return fetch(CLOUD.gas,{method:'POST',body:JSON.stringify(req),redirect:'follow'}).then(function(r){ if(!r.ok) throw new Error('伺服器回應 '+r.status); return r.text(); })
    .then(function(t){ var j; try{ j=JSON.parse(t); }catch(e){ throw new Error('伺服器回傳的不是 JSON（請確認部署時「誰可以存取」選「所有人」）'); } if(!j.ok) throw new Error(j.err||'失敗'); return j; }); }
function cloudCred(){ if(!CLOUD.gas){ cloudMsg('⚠\uFE0F 部落格主人還沒設定 Apps Script 網址'); return false; } if(!CLOUD.id||!CLOUD.pw){ cloudMsg('⚠\uFE0F 請先設定你的存檔帳號與密碼'); return false; } return true; }
/* v41：存檔先 gzip 壓縮，超過 4MB 自動切段上傳／下載（伺服器 v41 起沒有大小上限） */
var CLOUD_PART=4000000;
function gzPack(txt){ if(typeof CompressionStream==='undefined') return Promise.resolve(txt);
  return new Response(new Blob([txt]).stream().pipeThrough(new CompressionStream('gzip'))).blob().then(function(b){ return new Promise(function(ok,no){ var rd=new FileReader(); rd.onload=function(){ var u=String(rd.result); ok('gz1:'+u.slice(u.indexOf(',')+1)); }; rd.onerror=function(){ no(rd.error); }; rd.readAsDataURL(b); }); }).catch(function(){ return txt; }); }
function gzUnpack(txt){ txt=String(txt||''); if(txt.indexOf('gz1:')!==0) return Promise.resolve(txt); if(typeof DecompressionStream==='undefined') return Promise.reject(new Error('這個瀏覽器不支援解壓縮，請改用新版 Chrome／Safari'));
  return fetch('data:application/octet-stream;base64,'+txt.slice(4)).then(function(r){ return r.blob(); }).then(function(b){ return new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).text(); }); }
function cloudCaps(){ if(CLOUD.caps&&CLOUD.capsFor===CLOUD.gas) return Promise.resolve(CLOUD.caps); return gasCall({action:'ping'}).then(function(j){ CLOUD.caps=j.caps||[]; CLOUD.capsFor=CLOUD.gas; return CLOUD.caps; }).catch(function(){ return []; }); }
function cloudPut(raw,prog){ return Promise.all([gzPack(raw),cloudCaps()]).then(function(r){ var data=r[0], caps=r[1], n=Math.ceil(data.length/CLOUD_PART);
    if(n<=1) return gasCall({action:'save',id:CLOUD.id,pw:CLOUD.pw,data:data}).then(function(j){ j.sent=data.length; return j; });
    if(caps.indexOf('chunk')<0) throw new Error('存檔壓縮後仍有 '+Math.round(data.length/1048576)+' MB，伺服器是舊版不支援分段上傳，請部落格主人更新 Code.gs 到 v41');
    var up=Date.now().toString(36)+Math.random().toString(36).slice(2,8), i=0;
    function next(){ if(prog) prog(i,n); return gasCall({action:'save',id:CLOUD.id,pw:CLOUD.pw,up:up,i:i,n:n,data:data.slice(i*CLOUD_PART,(i+1)*CLOUD_PART)}).then(function(j){ i++; if(i<n) return next(); j.sent=data.length; return j; }); }
    return next(); }); }
function cloudGet(prog){ return gasCall({action:'load',id:CLOUD.id,pw:CLOUD.pw}).then(function(j){ if(!(j.n>1)) return {t:j.t,raw:j.data}; var parts=[], i=0;
    function next(){ if(prog) prog(i,j.n); return gasCall({action:'loadpart',id:CLOUD.id,pw:CLOUD.pw,i:i}).then(function(p){ parts.push(p.data); i++; if(i<j.n) return next(); return {t:j.t,raw:parts.join('')}; }); }
    return next(); }).then(function(o){ return gzUnpack(o.raw).then(function(txt){ return {t:o.t,data:txt}; }); }); }
function cloudUpload(quiet){ if(CLOUD.busy||!cloudCred()) return; CLOUD.busy=true; if(!quiet) cloudMsg('⏳ 壓縮並上傳中…'); var raw=cloudBundle();
  cloudPut(raw,function(i,n){ if(!quiet) cloudMsg('⏳ 上傳中 '+(i+1)+' / '+n+' 段…'); }).then(function(j){ CLOUD.busy=false; CLOUD.last=j.t||Date.now(); try{ localStorage.setItem(LS+'glast',String(CLOUD.last)); }catch(e){ bkgErr(e,'w_cloud'); } cloudMsg((j.created?'\uD83C\uDF89 帳號建立成功！':'✅ ')+'已存到雲端（'+Math.round(raw.length/1024)+' KB，壓縮後 '+Math.round((j.sent||raw.length)/1024)+' KB）'); if(!quiet) toast('☁\uFE0F 已上傳到雲端'); renderCloud(); })
  .catch(function(e){ CLOUD.busy=false; cloudMsg('❌ 上傳失敗：'+e.message); }); }
function cloudDownload(){ if(CLOUD.busy||!cloudCred()) return; CLOUD.busy=true; cloudMsg('⏳ 下載中…');
  cloudGet(function(i,n){ cloudMsg('⏳ 下載中 '+(i+1)+' / '+n+' 段…'); }).then(function(j){ CLOUD.busy=false; cloudMsg('\uD83D\uDCE6 找到 '+new Date(j.t).toLocaleString()+' 的存檔'); ask('從雲端載入存檔會取代這台裝置上目前的進度，確定嗎？',function(){ cloudRestore(j.data); }); })
  .catch(function(e){ CLOUD.busy=false; cloudMsg('❌ 下載失敗：'+e.message); }); }
function cloudTest(){ if(!CLOUD.gas){ cloudMsg('⚠\uFE0F 還沒設定 Apps Script 網址'); return; } cloudMsg('⏳ 測試連線…'); gasCall({action:'ping'}).then(function(j){ cloudMsg('✅ 連線成功：'+(j.msg||'雲端存檔服務運作中')); }).catch(function(e){ cloudMsg('❌ 連線失敗：'+e.message); }); }
function fileBackup(){ var blob=new Blob([cloudBundle()],{type:'application/json'}), u=URL.createObjectURL(blob), d=new Date(); download('積木創作家存檔_'+d.getFullYear()+(d.getMonth()+1)+d.getDate()+'.json',u); setTimeout(function(){ URL.revokeObjectURL(u); },3000); toast('⬇ 已下載完整存檔（世界＋職業＋親密度＋戰爭等全部進度）'); }
var cloudFileIn=document.createElement('input'); cloudFileIn.type='file'; cloudFileIn.accept='.json,application/json'; cloudFileIn.style.display='none'; root.appendChild(cloudFileIn);
cloudFileIn.addEventListener('change',function(e){ var f=e.target.files&&e.target.files[0]; if(!f) return; var rd=new FileReader(); rd.onload=function(){ ask('讀取這個存檔會取代目前的進度，確定嗎？',function(){ cloudRestore(String(rd.result)); }); }; rd.readAsText(f); e.target.value=''; });
function openCloud(){ var hd=$('.bkg-missions .bkg-invhead b'); if(hd) hd.textContent='☁\uFE0F 雲端存檔'; $('.bkg-missions').classList.add('open'); renderCloud(); if(document.pointerLockElement) document.exitPointerLock(); }
function escHTML(s){ return String(s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
function renderCloud(){ var box=$('.bkg-misbody'); if(!box) return; var hd=$('.bkg-missions .bkg-invhead b'); if(hd&&hd.textContent!=='☁\uFE0F 雲端存檔') return; box.innerHTML='';
  function card(t,s,fn){ var b=document.createElement('button'); b.className='bkg-miscard'; b.innerHTML='<b>'+t+'</b>'+(s?'<span>'+s+'</span>':''); b.onclick=fn; box.appendChild(b); return b; }
  var st=document.createElement('div'); st.style.cssText='padding:8px 10px;margin:4px 0 8px;border-radius:10px;background:rgba(47,111,228,.1);font-size:13px;line-height:1.55';
  st.innerHTML='\uD83D\uDC64 存檔帳號：'+(CLOUD.id?escHTML(CLOUD.id):'（未設定）')+'<br>伺服器：'+(CLOUD.gas?'已設定 ✅':'尚未設定')+'<br>上次雲端備份：'+(CLOUD.last?new Date(CLOUD.last).toLocaleString():'沒有')+'<br><span class="bkg-cloudmsg" style="color:#2f6fe4">'+escHTML(CLOUD.msg||'')+'</span>'; box.appendChild(st);
  card('\uD83D\uDC64 '+(CLOUD.id?'更換':'設定')+'存檔帳號與密碼','第一次上傳會自動建立帳號；換裝置時輸入同一組就能接著玩',function(){ g38open('acct'); });
  card('⬆ 上傳到雲端','把目前的世界與所有進度存到雲端',function(){ cloudUpload(); });
  card('⬇ 從雲端載入','在另一台裝置輸入同一組帳號密碼就能接著玩',function(){ cloudDownload(); });
  card('\uD83D\uDD04 自動備份：'+(CLOUD.auto?'開（每 5 分鐘）':'關'),'',function(){ CLOUD.auto=!CLOUD.auto; try{ localStorage.setItem(LS+'gauto',CLOUD.auto?'1':'0'); }catch(e){ bkgErr(e,'w_cloud'); } renderCloud(); });
  var hp=document.createElement('div'); hp.style.cssText='font-size:12px;line-height:1.6;padding:6px 10px;margin:8px 0;border-radius:10px;background:rgba(255,207,51,.18)';
  hp.innerHTML='<b>部落格主人設定（只要一次）：</b>到 Google Apps Script 貼上本遊戲附的 <code>Code.gs</code>，部署成「網頁應用程式」（執行身分：我；存取權：所有人），把網址填在嵌入碼第一行 <code>data-gas="…"</code>，所有玩家的存檔就會統一放在你的 Google 雲端硬碟「積木創作家雲端存檔」資料夾。'; box.appendChild(hp);
  card('\uD83D\uDD17 '+(CLOUD.gas?'更換':'設定')+' Apps Script 網址',CLOUD.gas?CLOUD.gas.slice(0,46)+'…':'https://script.google.com/macros/s/…/exec',function(){ askText('貼上雲端存檔伺服器網址（Apps Script 的 …/exec，或自架伺服器 https://…）',CLOUD.gas||'',function(v){ if(v===null) return; v=v.trim(); if(v&&!srvOK(v)){ toast('網址要是 https://…（Apps Script 的 …/exec，或你自架伺服器的網址）'); return; } CLOUD.gas=v; try{ localStorage.setItem(LS+'gas',v); }catch(e){ bkgErr(e,'w_cloud'); } renderCloud(); }); });
  if(CLOUD.gas) card('\uD83D\uDCE1 測試連線','',cloudTest);
  var h2=document.createElement('div'); h2.style.cssText='font-size:12px;opacity:.75;margin:10px 4px 4px'; h2.textContent='也可以用存檔檔案備份：'; box.appendChild(h2);
  card('\uD83D\uDCBE 下載完整存檔檔案','一個檔案帶著走',fileBackup); card('\uD83D\uDCC2 讀取存檔檔案','選擇之前下載的 .json 存檔',function(){ cloudFileIn.click(); }); }
function cloudTick(dt){ CLOUD.t+=dt; if(CLOUD.t<300) return; CLOUD.t=0; if(CLOUD.auto&&CLOUD.gas&&CLOUD.id&&CLOUD.pw&&!CLOUD.busy) cloudUpload(true); }

/* ================= v28 生態：礦物、海洋生物、各地形動植物、沼澤氣氛、花草支撐修正 ================= */
IT('ruby','紅寶石',{emo:'\uD83D\uDD34'}); IT('sapphire','藍寶石',{emo:'\uD83D\uDD37'}); IT('amethyst','紫水晶',{emo:'\uD83D\uDFE3'}); IT('silver','銀錠',{emo:'\uD83E\uDD48'}); IT('quartz','石英',{emo:'\uD83D\uDCA0'}); IT('lapis','青金石',{emo:'\uD83D\uDD35'});
IT('shell','貝殼',{emo:'\uD83D\uDC1A'}); IT('starfish','海星',{emo:'⭐'}); IT('pearl','珍珠',{emo:'\uD83E\uDDAA'}); IT('cactusfruit','仙人掌果',{food:3,emo:'\uD83C\uDF35'}); IT('lotus','蓮子',{food:2,emo:'\uD83E\uDEB7'});
[['ruby',69],['sapphire',70],['amethyst',68],['quartz',71],['lapis',72]].forEach(function(a){ RECIPES.push(R_('b'+a[1],1,[[a[0],9]],18,'礦物'),R_(a[0],9,[['b'+a[1],1]],18,'礦物')); });
RECIPES.push(R_('b67',1,[['quartz',4],['pearl',1]],18,'礦物'),R_('pearl',1,[['shell',6]],19,'熔爐'));
if(PROF.miner&&PROF.miner.trades) PROF.miner.trades.push(['賣',[['ruby',1]],['coin',5]],['賣',[['sapphire',1]],['coin',5]],['賣',[['amethyst',2]],['coin',3]],['賣',[['silver',2]],['coin',3]],['賣',[['quartz',6]],['coin',2]],['賣',[['lapis',4]],['coin',2]]);
if(PROF.tackle&&PROF.tackle.trades) PROF.tackle.trades.push(['賣',[['shell',6]],['coin',1]],['賣',[['starfish',3]],['coin',1]],['賣',[['pearl',1]],['coin',4]]);
/* ---------- 各地形的動物 ---------- */
ANIM.penguin={body:[0.55,0.75,0.5,0x222831],legH:0.15,legW:0.12,legs:2,legc:0xff9a20,head:[0.42,0x222831],beak:0xffa020,spd:0.7,swim:true};
ANIM.polarbear={body:[1.3,1.1,2.2,0xf4f4ee],legH:0.7,legW:0.35,legs:4,head:[0.75,0xf4f4ee],snout:[0.4,0.3,0.3,0xe2e2da],ears:'tri',earc:0xe2e2da,spd:0.9};
ANIM.fox={body:[0.5,0.45,0.95,0xf2f2f0],legH:0.38,legW:0.12,legs:4,head:[0.48,0xf2f2f0],snout:[0.22,0.18,0.25,0xffffff],ears:'tri',earc:0xdddddd,tail:[0.22,0.75,0.22,0xffffff,'up'],spd:1.6};
ANIM.camel={body:[0.9,0.9,2.0,0xc9a06a],legH:1.4,legW:0.22,legs:4,head:[0.5,0xc9a06a],snout:[0.3,0.25,0.35,0xb88f5a],ears:'flap',earc:0xb88f5a,tail:[0.08,0.6,0.08,0x8a6a40,'down'],spd:0.8};
ANIM.lizard={body:[0.35,0.2,0.8,0x5fa04a],legH:0.12,legW:0.1,legs:4,head:[0.28,0x6fb05a],spd:2.0};
ANIM.horse={body:[0.9,0.95,2.0,0x8a5a2e],legH:1.1,legW:0.22,legs:4,head:[0.55,0x8a5a2e],snout:[0.36,0.32,0.45,0x7a4a24],ears:'tri',earc:0x6a3a1a,tail:[0.15,0.9,0.15,0x2a1a0a,'down'],spd:1.5};
ANIM.deer={body:[0.7,0.7,1.4,0xb07a45],legH:0.9,legW:0.14,legs:4,head:[0.45,0xb07a45],snout:[0.22,0.2,0.25,0x8a5a30],ears:'flap',earc:0x9a6a3a,tail:[0.18,0.18,0.12,0xffffff,'puff'],spd:1.7};
ANIM.frog={body:[0.45,0.3,0.5,0x4caf50],legH:0.12,legW:0.14,legs:4,head:[0.36,0x58c05c],spd:1.2,swim:true};
ANIM.turtle={body:[0.8,0.3,1.0,0x8aaa5a],legH:0.15,legW:0.18,legs:4,head:[0.3,0x8aaa5a],spd:0.35,swim:true};
ANIM.crab={body:[0.6,0.25,0.45,0xe0502a],legH:0.15,legW:0.07,legs:4,head:[0.18,0xe0502a],spd:1.0};
Object.assign(ANIM_HP,{penguin:6,polarbear:20,fox:6,camel:14,lizard:3,horse:14,deer:10,frog:2,turtle:10,crab:4});
Object.assign(ANIM_DROP,{penguin:[['feather',2]],polarbear:[['rawmeat',4]],fox:[['rawmeat',1]],camel:[['rawmeat',3]],horse:[['rawmeat',3]],deer:[['rawmeat',2]],turtle:[['shell',3]],crab:[['rawmeat',1],['shell',1]]});
var _baE=buildAnimal; buildAnimal=function(kind){ var r=_baE(kind), s=ANIM[kind], g=r.obj, b=s.body, by=s.legH+b[1]/2;
  if(kind==='penguin'){ g.add(box(0.4,0.6,0.06,0xffffff,0,by-0.02,b[2]/2+0.01)); }
  else if(kind==='camel'){ g.add(box(0.6,0.5,0.6,0xb88f5a,0,by+0.65,0.35)); g.add(box(0.6,0.45,0.6,0xb88f5a,0,by+0.62,-0.4)); g.add(box(0.32,1.0,0.32,0xc9a06a,0,by+0.6,b[2]/2+0.1)); r.head.position.y+=0.95; r.head.position.z+=0.25; r.h+=1; }
  else if(kind==='horse'){ g.add(box(0.36,0.9,0.4,0x8a5a2e,0,by+0.5,b[2]/2-0.05)); g.add(box(0.12,0.9,0.3,0x2a1a0a,0,by+0.62,b[2]/2-0.2)); r.head.position.y+=0.7; r.head.position.z+=0.12; r.h+=0.7; }
  else if(kind==='deer'){ [-1,1].forEach(function(sd){ var a=box(0.06,0.5,0.06,0xd9c8a0,sd*0.14,0.62,0.05); a.rotation.z=sd*0.4; r.head.add(a); var a2=box(0.05,0.25,0.05,0xd9c8a0,sd*0.3,0.8,0.05); a2.rotation.z=-sd*0.5; r.head.add(a2); }); }
  else if(kind==='turtle'){ var sh=new T.Mesh(new T.SphereGeometry(0.62,12,8,0,Math.PI*2,0,Math.PI/2),SM({color:0x4f6f2a,roughness:0.6})); sh.scale.set(1,0.7,1.15); sh.position.y=by; g.add(sh); }
  else if(kind==='crab'){ [-1,1].forEach(function(sd){ g.add(box(0.22,0.18,0.25,0xe0502a,sd*0.42,by,0.32)); g.add(box(0.06,0.14,0.06,0x111111,sd*0.1,by+0.2,0.2)); }); }
  else if(kind==='lizard'){ var tl=box(0.12,0.1,0.8,0x4f8f3a,0,by-0.04,-b[2]/2-0.38); g.add(tl); }
  else if(kind==='frog'){ [-1,1].forEach(function(sd){ r.head.add(box(0.12,0.12,0.12,0xffffff,sd*0.12,0.36,0.12)); }); }
  return r; };
var ECO_ANI={snow:[['penguin',1.2],['fox',1],['polarbear',0.35],['rabbit',0.8]],desert:[['camel',1],['lizard',1.5]],grass:[['horse',0.7],['deer',0.8]],swamp:[['frog',2],['duck',1],['turtle',0.4]],beach:[['crab',1.5],['turtle',0.8]],mountain:[['deer',0.6],['fox',0.5]]};
var ECO_GROUND={snow:{14:1,22:1,2:1,1:1},desert:{4:1},grass:{1:1},swamp:{61:1,59:1},beach:{4:1},mountain:{1:1,3:1,8:1}};
function ecoPick(L,r){ var t=0; L.forEach(function(a){ t+=a[1]; }); var x=r*t; for(var i=0;i<L.length;i++){ x-=L[i][1]; if(x<=0) return L[i][0]; } return L[0][0]; }
var _msaE=maybeSpawnAnimals; maybeSpawnAnimals=function(ch){ var had=spawnedChunks.has(ch.k); _msaE(ch); if(had||netAnimNear(ch)>=55) return;
  var r=h32(ch.cx,ch.cz,3,S.seed+19); if(r>0.42) return; var mid=colInfo(ch.cx*CH+8,ch.cz*CH+8), L=ECO_ANI[mid.biome], G=ECO_GROUND[mid.biome]; if(!L) return;
  var kind=ecoPick(L,h32(ch.cx,ch.cz,4,S.seed+19)), n=1+Math.floor(r*7);
  for(var i=0;i<n;i++){ var lx=Math.floor(h32(ch.cx,ch.cz,30+i,S.seed)*CH), lz=Math.floor(h32(ch.cx,ch.cz,40+i,S.seed)*CH), vx=ch.cx*CH+lx, vz=ch.cz*CH+lz, sy=surfaceY(vx,vz), t=getVoxel(vx,sy,vz);
    if(G[t]&&!waterCol(vx,vz)&&!getVoxel(vx,sy+1,vz)) addAnimal(kind,vx*VS+1,(sy+1)*VH,vz*VS+1); } };
/* ---------- 各地形植物（仙人掌、枯草、冰花、雪莓、蘆葦、睡蓮、海帶、海草、海星、貝殼、草叢） ---------- */
function cactusGeo(){ var a=new T.CylinderGeometry(0.32,0.36,2.6,8); a.translate(0,1.3,0); var b=new T.CylinderGeometry(0.2,0.2,0.9,6); b.translate(0.55,1.5,0); var b2=new T.CylinderGeometry(0.2,0.2,0.5,6); b2.rotateZ(Math.PI/2); b2.translate(0.38,1.1,0);
  var c=new T.CylinderGeometry(0.18,0.18,0.7,6); c.translate(-0.5,1.9,0); var c2=new T.CylinderGeometry(0.18,0.18,0.45,6); c2.rotateZ(Math.PI/2); c2.translate(-0.33,1.6,0); return mergeG([a,b,b2,c,c2]); }
function crossGeo(w,h){ var a=new T.PlaneGeometry(w,h), b=a.clone(); b.rotateY(Math.PI/2); var g=mergeG([a,b]); g.translate(0,h/2,0); return g; }
function kelpGeo(){ var L=[]; for(var i=0;i<4;i++){ var p=new T.PlaneGeometry(0.45,1.3); p.translate(Math.sin(i*1.3)*0.15,0.65+i*1.25,0); p.rotateY(i*0.7); L.push(p); } return mergeG(L); }
function starGeo(){ var sh=new T.Shape(); for(var i=0;i<10;i++){ var A=i/10*Math.PI*2, R=i%2?0.16:0.42; if(i===0) sh.moveTo(Math.sin(A)*R,Math.cos(A)*R); else sh.lineTo(Math.sin(A)*R,Math.cos(A)*R); } var g=new T.ExtrudeGeometry(sh,{depth:0.08,bevelEnabled:false}); g.rotateX(-Math.PI/2); return g; }
function lilyGeo(){ var g=new T.CircleGeometry(0.6,12,0.3,Math.PI*1.8); g.rotateX(-Math.PI/2); return g; }
function reedGeo(){ var L=[]; for(var i=0;i<5;i++){ var c=new T.CylinderGeometry(0.04,0.05,2.2+i*0.25,4); c.translate(Math.sin(i*2.1)*0.25,1.1+i*0.12,Math.cos(i*2.1)*0.25); L.push(c); var hd=new T.CylinderGeometry(0.09,0.09,0.45,6); hd.translate(Math.sin(i*2.1)*0.25,2.3+i*0.25,Math.cos(i*2.1)*0.25); L.push(hd); } return mergeG(L); }
function shellGeo(){ var g=new T.SphereGeometry(0.28,8,5,0,Math.PI*2,0,Math.PI/2); g.scale(1,0.6,1.2); return g; }
var BIOF={cactus:{g:cactusGeo,c:0x3f8f3a,item:'cactusfruit',n:28},deadbush:{g:function(){ return crossGeo(0.9,0.8); },c:0x9a7a4a,n:30},iceflower:{g:function(){ return crossGeo(0.55,0.6); },c:0xa8e4ff,n:30,em:0x2a6a8a},
  snowberry:{g:function(){ var s=new T.SphereGeometry(0.42,8,6); s.translate(0,0.32,0); return s; },c:0xe7f0ff,item:'berry',n:24},reed:{g:reedGeo,c:0x8a8a4a,n:40},swampshroom:{g:function(){ var st=new T.CylinderGeometry(0.1,0.12,0.4,6); st.translate(0,0.2,0); var cp=new T.SphereGeometry(0.34,8,5,0,Math.PI*2,0,Math.PI/2); cp.translate(0,0.38,0); return mergeG([st,cp]); },c:0x8a6a4a,item:'mushroom',n:20},
  lily:{g:lilyGeo,c:0x3f9a3a,n:46,water:1},lotus:{g:function(){ var g=new T.ConeGeometry(0.25,0.35,6); g.translate(0,0.2,0); return g; },c:0xff8ac0,item:'lotus',n:12,water:1,em:0x401020},
  kelp:{g:kelpGeo,c:0x2f6f3a,n:60},seagrass:{g:function(){ return crossGeo(0.7,0.9); },c:0x4f9f4a,n:60},starfish:{g:starGeo,c:0xff7a3a,item:'starfish',n:16},shell:{g:shellGeo,c:0xffd9e6,item:'shell',n:16},tallgrass:{g:function(){ return crossGeo(0.8,0.7); },c:0x5aa844,n:70}};
var bioM={}, bioList=[], bioC=null;
function bioBuild(){ for(var k in bioM){ scene.remove(bioM[k]); bioM[k].geometry.dispose(); bioM[k].material.dispose(); } bioM={}; bioList=[]; var f=PP(); bioC=[f.x,f.z]; var cnt={};
  for(var kk in BIOF){ var B=BIOF[kk], m=new T.InstancedMesh(B.g(),new T.MeshStandardMaterial({color:B.c,roughness:0.8,side:T.DoubleSide,emissive:B.em||0x000000}),B.n); m.count=0; m.castShadow=false; m.frustumCulled=false; bioM[kk]=m; scene.add(m); cnt[kk]=0; }
  function put(kind,x,y,z,ry,sc){ var m=bioM[kind]; if(cnt[kind]>=BIOF[kind].n) return; _p4.set(x,y,z); _q4.setFromAxisAngle(_up,ry); _s4.set(sc,sc,sc); _m4.compose(_p4,_q4,_s4); m.setMatrixAt(cnt[kind],_m4); bioList.push({kind:kind,i:cnt[kind],x:x,y:y,z:z,item:BIOF[kind].item,on:true,water:BIOF[kind].water,vx:Math.floor(x/VS),vz:Math.floor(z/VS),vy:Math.round(y/VH)-1}); cnt[kind]++; }
  var CAND=netCand(f,62,1100,11); for(var i=0;i<CAND.length;i++){ var vx=CAND[i][0], vz=CAND[i][1]; netRS(vx,vz,11); if(!chunks.get(ckey(Math.floor(vx/CH),Math.floor(vz/CH)))) continue;
    var sy=surfaceY(vx,vz), t=getVoxel(vx,sy,vz), gy=(sy+1)*VH, px=vx*VS+0.4+netRand()*1.2, pz=vz*VS+0.4+netRand()*1.2, ry=netRand()*6.28, sc=0.8+netRand()*0.5, wet=waterCol(vx,vz)&&!getVoxel(vx,WSURF,vz);
    if(getVoxel(vx,sy+1,vz)) continue;
    if(wet){ if(t===59||t===61){ if(netRand()<0.75) put(netRand()<0.2?'lotus':'lily',px,WATERY+0.03,pz,ry,sc); else put('reed',px,gy,pz,ry,sc); }
      else if(gy<WATERY-1.2){ if(t>=63&&t<=66) continue; put(WATERY-gy>5&&netRand()<0.6?'kelp':'seagrass',px,gy,pz,ry,WATERY-gy>5?1+netRand()*0.6:sc); } continue; }
    if(t===4){ var ci=colInfo(vx,vz); if(ci.biome==='desert') put(netRand()<0.45?'cactus':'deadbush',px,gy,pz,ry,sc); else if(ci.biome==='beach'||gy<WATERY+3) put(netRand()<0.5?'starfish':'shell',px,gy+0.02,pz,ry,sc); }
    else if(t===14) put(netRand()<0.55?'iceflower':'snowberry',px,gy,pz,ry,sc);
    else if(t===61) put(netRand()<0.6?'reed':'swampshroom',px,gy,pz,ry,sc);
    else if(t===1&&netRand()<0.5) put('tallgrass',px,gy,pz,ry,sc); }
  for(var k2 in bioM){ bioM[k2].count=cnt[k2]; bioM[k2].instanceMatrix.needsUpdate=true; } }
function bioHide(o){ o.on=false; var m=bioM[o.kind]; if(!m) return; _s4.set(0,0,0); _p4.set(o.x,o.y,o.z); _q4.identity(); _m4.compose(_p4,_q4,_s4); m.setMatrixAt(o.i,_m4); m.instanceMatrix.needsUpdate=true; }
function floraHide(o){ o.on=false; _s4.set(0,0,0); _p4.set(o.x,o.y,o.z); _q4.identity(); _m4.compose(_p4,_q4,_s4); o.m.setMatrixAt(o.i,_m4); o.m.instanceMatrix.needsUpdate=true; }
function plantFall(o,kind){ if(o.item&&S.mode==='survival') dropItem(o.item,1,o.x,o.y+0.3,o.z); puff(o.x,o.y+0.3,o.z,kind==='flower'?0xf7a8c8:0x6fbf5a,0.3,1); }
/* 下方方塊被挖掉 → 花草跟著掉落（生存模式掉出物品） */
function plantSupport(vx,vy,vz){ bioList.forEach(function(o){ if(o.on&&!o.water&&o.vx===vx&&o.vz===vz&&o.vy===vy){ bioHide(o); plantFall(o,o.kind); } });
  if(typeof floraList!=='undefined') floraList.forEach(function(o){ if(o.on&&Math.floor(o.x/VS)===vx&&Math.floor(o.z/VS)===vz&&Math.round(o.y/VH)-1===vy){ floraHide(o); plantFall(o,'flower'); } }); }
var pieceChk=null;
var _svE=setVoxel; setVoxel=function(vx,vy,vz,t){ var had=t?0:getVoxel(vx,vy,vz); _svE(vx,vy,vz,t);
  if(!t&&had){ plantSupport(vx,vy,vz); var x0=vx*VS-1, x1=vx*VS+VS, y=(vy+1)*VPL; if(!pieceChk) pieceChk=[x0,y,vz*VS-1,x1,y,vz*VS+VS]; else { pieceChk[0]=Math.min(pieceChk[0],x0); pieceChk[1]=Math.min(pieceChk[1],y); pieceChk[2]=Math.min(pieceChk[2],vz*VS-1); pieceChk[3]=Math.max(pieceChk[3],x1); pieceChk[4]=Math.max(pieceChk[4],y); pieceChk[5]=Math.max(pieceChk[5],vz*VS+VS); } } };
function bioPick(){ if(S.mode!=='survival'||!S.walking||S.driving) return; bioList.forEach(function(o){ if(!o.on||!o.item) return; if(Math.hypot(o.x-hero.pos.x,o.z-hero.pos.z)<1.7&&Math.abs(o.y-hero.pos.y)<2.2){ bioHide(o); var l=addItem(o.item,1); if(l) dropItem(o.item,l,o.x,o.y+0.5,o.z); renderHotbar(); snd('pick'); toast('撿到 '+ITEMS[o.item].n); } }); }
/* ---------- 海洋生物：魚群、海豚、海龜、水母、鯨魚 ---------- */
var fishGeo=(function(){ var b=new T.SphereGeometry(0.5,8,6); b.scale(0.32,0.5,1); var t=new T.ConeGeometry(0.32,0.5,4); t.rotateX(-Math.PI/2); t.translate(0,0,-0.62); return mergeG([b,t]); })();
var SEAL={schools:[],big:[],t:0,bt:0,sting:0}, FISHCOL=[0xffa63a,0x4fc3f7,0xffe14a,0xc0c8d0,0xff6f91,0x7ee081];
function seaDepth(x,z){ return waterAt(x,z)?WATERY-groundAt(x,z,WATERY+0.2):-1; }
function seaPoint(f,r0,r1,minD){ for(var k=0;k<14;k++){ var a=Math.random()*6.283, r=r0+Math.random()*(r1-r0), x=f.x+Math.cos(a)*r, z=f.z+Math.sin(a)*r; if(!chunks.get(ckey(Math.floor(x/VS/CH),Math.floor(z/VS/CH)))) continue; var d=seaDepth(x,z); if(d>=minD) return [x,z,d]; } return null; }
function mkSchool(p){ var n=8+Math.floor(Math.random()*8), col=FISHCOL[Math.floor(Math.random()*FISHCOL.length)], m=new T.InstancedMesh(fishGeo,new T.MeshStandardMaterial({color:col,roughness:0.4,metalness:0.3}),n); m.frustumCulled=false; scene.add(m);
  var off=[]; for(var i=0;i<n;i++) off.push([(Math.random()-.5)*4,(Math.random()-.5)*1.6,(Math.random()-.5)*4,Math.random()*6.28,0.7+Math.random()*0.5]);
  var gy=WATERY-p[2]; return {m:m,n:n,off:off,x:p[0],z:p[1],y:gy+1+Math.random()*Math.max(0.5,p[2]-2.5),yaw:Math.random()*6.28,sp:2+Math.random()*1.5,t:0}; }
function seaOK(x,y,z){ if(!waterAt(x,z)) return false; var g=groundAt(x,z,WATERY+0.2); return y>g+0.8&&y<WATERY-0.6; }
function schoolStep(s,dt){ s.t+=dt; var sp=s.sp, P=hero.pos;
  if(S.walking&&!S.driving&&Math.hypot(P.x-s.x,P.z-s.z)<8&&Math.abs(P.y+2-s.y)<5){ s.yaw=Math.atan2(s.x-P.x,s.z-P.z); sp=7; }
  else if(Math.random()<dt*0.4) s.yaw+=(Math.random()-0.5)*1.6;
  var nx=s.x+Math.sin(s.yaw)*sp*dt, nz=s.z+Math.cos(s.yaw)*sp*dt; if(seaOK(nx+Math.sin(s.yaw)*3,s.y,nz+Math.cos(s.yaw)*3)){ s.x=nx; s.z=nz; } else s.yaw+=Math.PI*(0.6+Math.random()*0.8);
  var g=groundAt(s.x,s.z,WATERY+0.2); if(s.y<g+1) s.y+=dt*2; if(s.y>WATERY-0.8) s.y-=dt*2;
  for(var i=0;i<s.n;i++){ var o=s.off[i], c=Math.cos(s.yaw), sn=Math.sin(s.yaw), wob=Math.sin(s.t*3+o[3]);
    _p4.set(s.x+o[0]*c+o[2]*sn+wob*0.15,s.y+o[1]+Math.sin(s.t*1.7+o[3])*0.2,s.z-o[0]*sn+o[2]*c); _q4.setFromAxisAngle(_up,s.yaw+wob*0.25); _s4.set(o[4],o[4],o[4]); _m4.compose(_p4,_q4,_s4); s.m.setMatrixAt(i,_m4); }
  s.m.instanceMatrix.needsUpdate=true; }
function mkBig(kind,p){ var g=new T.Group(), parts={};
  if(kind==='dolphin'){ var b=new T.Mesh(new T.SphereGeometry(0.6,12,8),SM({color:0x7f93a6,roughness:0.35})); b.scale.set(0.7,0.65,2.0); g.add(b); var be=new T.Mesh(new T.SphereGeometry(0.55,10,6),SM({color:0xdfe6ec})); be.scale.set(0.6,0.45,1.7); be.position.y=-0.12; g.add(be);
    var fin=new T.Mesh(new T.ConeGeometry(0.22,0.6,4),SM({color:0x6f8396})); fin.position.set(0,0.5,-0.1); fin.rotation.x=-0.4; g.add(fin); var tl=new T.Mesh(new T.BoxGeometry(1.1,0.08,0.4),SM({color:0x6f8396})); tl.position.z=-1.35; g.add(tl); var bk=new T.Mesh(new T.ConeGeometry(0.15,0.5,6),SM({color:0x7f93a6})); bk.rotation.x=Math.PI/2; bk.position.z=1.35; g.add(bk); }
  else if(kind==='turtle'){ var sh=new T.Mesh(new T.SphereGeometry(0.75,12,8,0,Math.PI*2,0,Math.PI/2),SM({color:0x56743a,roughness:0.6})); sh.scale.set(1,0.55,1.25); g.add(sh); var hd=new T.Mesh(new T.SphereGeometry(0.25,8,6),SM({color:0x9ab06a})); hd.position.z=1.0; g.add(hd);
    parts.fl=[]; [[-1,0.45],[1,0.45],[-1,-0.5],[1,-0.5]].forEach(function(q){ var f=new T.Mesh(new T.BoxGeometry(0.6,0.07,0.3),SM({color:0x8aa86a})); f.position.set(q[0]*0.75,0,q[1]); g.add(f); parts.fl.push(f); }); }
  else if(kind==='jelly'){ var mt=new T.MeshStandardMaterial({color:0xff9ad5,emissive:0xa03a80,emissiveIntensity:0.6,transparent:true,opacity:0.65,roughness:0.2}); var d=new T.Mesh(new T.SphereGeometry(0.6,12,8,0,Math.PI*2,0,Math.PI/2),mt); g.add(d);
    for(var i=0;i<6;i++){ var tt=new T.Mesh(new T.CylinderGeometry(0.03,0.02,1.4,4),mt); tt.position.set(Math.sin(i)*0.35,-0.7,Math.cos(i)*0.35); g.add(tt); } }
  else if(kind==='whale'){ var wb=new T.Mesh(new T.SphereGeometry(1,14,10),SM({color:0x34495e,roughness:0.5})); wb.scale.set(2.2,2,7); g.add(wb); var wl=new T.Mesh(new T.SphereGeometry(1,12,8),SM({color:0xc9d3dc})); wl.scale.set(1.9,1.2,6); wl.position.y=-0.8; g.add(wl);
    var fl=new T.Mesh(new T.BoxGeometry(5,0.25,1.6),SM({color:0x2c3e50})); fl.position.z=-7.5; g.add(fl); }
  var gy=WATERY-p[2], y=kind==='dolphin'?WATERY-1.4:kind==='whale'?Math.max(gy+3,WATERY-4):kind==='jelly'?gy+1+Math.random()*(p[2]-2):gy+1.5+Math.random()*Math.max(0.3,p[2]-3);
  g.position.set(p[0],y,p[1]); scene.add(g); return {kind:kind,g:g,x:p[0],z:p[1],y:y,y0:y,yaw:Math.random()*6.28,sp:kind==='dolphin'?7:kind==='whale'?2.5:kind==='jelly'?0.4:1.4,t:Math.random()*5,leap:0,parts:parts}; }
function bigStep(b,dt){ b.t+=dt; if(Math.random()<dt*(b.kind==='dolphin'?0.5:0.25)) b.yaw+=(Math.random()-0.5)*1.4;
  var nx=b.x+Math.sin(b.yaw)*b.sp*dt, nz=b.z+Math.cos(b.yaw)*b.sp*dt, ahead=b.kind==='whale'?10:4;
  if(seaDepth(nx+Math.sin(b.yaw)*ahead,nz+Math.cos(b.yaw)*ahead)>(b.kind==='whale'?7:2.5)){ b.x=nx; b.z=nz; } else b.yaw+=Math.PI*(0.6+Math.random()*0.6);
  var y=b.y0, pitch=0;
  if(b.kind==='dolphin'){ if(b.leap>0){ b.leap-=dt; var k=1-b.leap/1.3; y=WATERY-1.4+Math.sin(k*Math.PI)*4.2; pitch=-Math.cos(k*Math.PI)*0.8; if(b.leap<=0){ for(var i=0;i<5;i++) puff(b.x,WATERY+0.2,b.z,0xffffff,0.6,2.5); snd('bump'); } }
    else { y=WATERY-1.4+Math.sin(b.t*2)*0.25; if(Math.random()<dt*0.15){ b.leap=1.3; for(var j=0;j<4;j++) puff(b.x,WATERY+0.2,b.z,0xffffff,0.5,2); } } }
  else if(b.kind==='jelly'){ y=b.y0+Math.sin(b.t*1.3)*0.6; b.g.scale.y=1+Math.sin(b.t*3)*0.12; }
  else if(b.kind==='turtle'){ y=b.y0+Math.sin(b.t*0.7)*0.4; if(b.parts.fl) b.parts.fl.forEach(function(f,i){ f.rotation.z=Math.sin(b.t*3+(i%2)*Math.PI)*0.5; }); }
  else if(b.kind==='whale'){ y=b.y0+Math.sin(b.t*0.3)*0.6; if(b.y0>WATERY-5&&Math.random()<dt*0.07){ for(var w=0;w<8;w++) puff(b.x+Math.sin(b.yaw)*4,WATERY+0.6+w*0.5,b.z+Math.cos(b.yaw)*4,0xe8f6ff,0.7,4); } }
  b.y=y; b.g.position.set(b.x,y,b.z); b.g.rotation.order='YXZ'; b.g.rotation.y=b.yaw; b.g.rotation.x=pitch;
  if(b.kind==='jelly'&&S.mode==='survival'&&S.walking&&!S.driving&&clock>SEAL.sting&&Math.hypot(hero.pos.x-b.x,hero.pos.z-b.z)<1.4&&Math.abs(hero.pos.y+2-y)<2){ SEAL.sting=clock+2; hurtHero(2); toast('\uD83E\uDEBC 被水母螫到了！'); } }
function seaUpdate(dt){ var f=PP(), near=seaDepth(f.x,f.z)>-1||SEAL.schools.length||SEAL.big.length; SEAL.t-=dt;
  if(SEAL.t<=0){ SEAL.t=1.5;
    SEAL.schools=SEAL.schools.filter(function(s){ if(Math.hypot(s.x-f.x,s.z-f.z)>110){ scene.remove(s.m); s.m.dispose(); return false; } return true; });
    SEAL.big=SEAL.big.filter(function(b){ if(Math.hypot(b.x-f.x,b.z-f.z)>130){ scene.remove(b.g); return false; } return true; });
    if(SEAL.schools.length<6){ var p=seaPoint(f,15,70,2.6); if(p) SEAL.schools.push(mkSchool(p)); }
    if(SEAL.big.length<4&&Math.random()<0.5){ var q=seaPoint(f,20,80,3); if(q){ var r=Math.random(), kind=q[2]>11&&r<0.18?'whale':q[2]>5&&r<0.55?'dolphin':r<0.78?'jelly':'turtle'; if(kind==='dolphin'){ for(var i=0;i<2+Math.floor(Math.random()*2);i++){ var dd=mkBig('dolphin',[q[0]+i*2.5,q[1]+i*1.5,q[2]]); SEAL.big.push(dd); } } else SEAL.big.push(mkBig(kind,q)); } } }
  SEAL.schools.forEach(function(s){ schoolStep(s,dt); }); SEAL.big.forEach(function(b){ bigStep(b,dt); });
  if(heroSub&&Math.random()<dt*1.5){ var a=Math.random()*6.28, x=hero.pos.x+Math.cos(a)*6, z=hero.pos.z+Math.sin(a)*6; if(waterAt(x,z)) puff(x,groundAt(x,z,WATERY)+0.3,z,0xe8f8ff,0.18,3); } }
/* ---------- 沼澤：螢火蟲、霧氣 ---------- */
var ffly=(function(){ var n=46, g=new T.BufferGeometry(), p=new Float32Array(n*3); g.setAttribute('position',new T.BufferAttribute(p,3)); var m=new T.Points(g,new T.PointsMaterial({color:0xfff27a,size:0.45,transparent:true,opacity:0.9,depthWrite:false,blending:T.AdditiveBlending})); m.frustumCulled=false; m.visible=false; scene.add(m); var seeds=[]; for(var i=0;i<n;i++) seeds.push([Math.random()*30-15,Math.random()*4+0.6,Math.random()*30-15,Math.random()*6]); return {m:m,s:seeds,n:n,c:[0,0,0]}; })();
var ecoBi='grass', ecoBT=0;
function swampFrame(dt){ ecoBT-=dt; if(ecoBT<=0){ ecoBT=1; var f=PP(); ecoBi=colInfo(Math.floor(f.x/VS),Math.floor(f.z/VS)).biome; }
  var on=(ecoBi==='swamp'||ecoBi==='grass')&&isNight(); ffly.m.visible=on; if(!on) return; var f2=PP(); if(Math.hypot(ffly.c[0]-f2.x,ffly.c[2]-f2.z)>20){ ffly.c=[f2.x,groundAt(f2.x,f2.z,f2.y+10),f2.z]; }
  var a=ffly.m.geometry.attributes.position.array; for(var i=0;i<ffly.n;i++){ var s=ffly.s[i]; a[i*3]=ffly.c[0]+s[0]+Math.sin(clock*0.6+s[3])*1.5; a[i*3+1]=ffly.c[1]+s[1]+Math.sin(clock*1.3+s[3]*2)*0.5; a[i*3+2]=ffly.c[2]+s[2]+Math.cos(clock*0.5+s[3])*1.5; } ffly.m.geometry.attributes.position.needsUpdate=true; ffly.m.material.opacity=0.55+Math.sin(clock*4)*0.35; }
var _efS=envFog; envFog=function(){ _efS(); if(ecoBi==='swamp'&&camera.position.y>=WATERY){ scene.fog.color.lerp(new T.Color(0x9fb08a),0.45); scene.fog.far*=0.6; scene.fog.near*=0.4; } };
/* ---------- 每幀 ---------- */
var ecoT=0;
function ecoFrame(dt){ seaUpdate(dt); swampFrame(dt); var f=PP(); if(!bioC||Math.hypot(f.x-bioC[0],f.z-bioC[1])>40) bioBuild(); ecoT-=dt; if(ecoT<=0){ ecoT=0.3; bioPick(); }
  if(pieceChk){ var c=pieceChk; pieceChk=null; try{ collapseCheck(c[0],c[1]-1,c[2],c[3],c[4]+2,c[5]); }catch(e){ bkgErr(e,'w_eco'); } }
  animals.forEach(function(a){ if(a.kind==='frog'&&a.moving) a.obj.position.y+=Math.abs(Math.sin(a.ph*0.5))*0.5; }); }

/* ================= v28 休息系統：體力值、坐下休息、上床睡覺（夢境過場動畫） ================= */
hero.en=100; S.sleeping=false; S.sitRest=null;
(function(){ var st=$('.bkg-stats'); if(st){ var e=document.createElement('div'); e.className='bkg-energy'; st.appendChild(e); } })();
var enMsg=0, enLast=-1;
function renderEnergy(){ var el=$('.bkg-energy'); if(!el) return; var n=Math.ceil(hero.en/10); if(n===enLast) return; enLast=n; var t='⚡'; for(var i=0;i<10;i++) t+=i<n?'▮':'▯'; el.textContent=t; el.classList.toggle('low',hero.en<25); }
function restSlow(run){ if(S.mode!=='survival') return 1; if(hero.en<15) return run?0.6:0.82; return 1; }
var BEDS={BED:1,SBED:1,BUNK:1}, SEATS={CHAIR:1,SOFA:1,BENCH:1,ARMCH:1};
function restFrame(dt){ renderEnergy(); if(S.mode!=='survival'||hero.dead) return;
  if(S.sleeping) return; if(S.sitRest){ hero.en=Math.min(100,hero.en+dt*2.2); return; }
  var k=1/15.6; if(S.walking&&!S.driving){ if(sprintBtn||keys.ShiftLeft||keys.ControlLeft) k*=2; if(heroSwim) k*=1.6; } else if(S.driving) k*=0.6;
  hero.en=Math.max(0,hero.en-dt*k);
  if(hero.en<25&&clock-enMsg>90){ enMsg=clock; toast(hero.en<5?'\uD83D\uDE35 累壞了！走路變慢，快找張床睡覺':'\uD83D\uDE2A 好睏…找張床睡覺，或坐在椅子、沙發上休息'); } }
/* 坐下休息：點椅子、沙發、長椅 */
function sitOn(p){ var dm=dims(DEF[p.t],p.r), cx=p.x+dm[0]/2, cz=p.z+dm[1]/2, top=p.y*PH+(DEF[p.t].h*PH)*0.45; S.sitRest={p:p,x:cx,z:cz,y:top}; hero.pos.set(cx,top,cz); hero.vy=0; hero.yaw=(p.r||0)*Math.PI/2; sitPose(true); toast('\uD83E\uDE91 坐下休息（體力慢慢恢復），移動就會站起來'); }
function standUp(){ if(!S.sitRest) return; var s=S.sitRest; S.sitRest=null; sitPose(false); var P=hero.pos; P.y=s.y+0.5; for(var k=0;k<8&&heroSolid(P.x,P.y,P.z);k++){ P.x+=Math.sin(hero.yaw)*0.6; P.z+=Math.cos(hero.yaw)*0.6; } }
/* 睡覺 */
var DREAMS=[['☁\uFE0F','夢見在雲上蓋了一座積木城堡','castle'],['\uD83D\uDC2C','夢見跟海豚一起在大海裡游泳','dolphin'],['\uD83D\uDC8E','夢見挖到一顆跟房子一樣大的鑽石','gem'],['\uD83D\uDE80','夢見開著積木火箭飛上月球','rocket'],['\uD83D\uDE97','夢見城市裡所有的車都變成玩具車','car'],['\uD83D\uDC0B','夢見一隻鯨魚在天空中游過','whale'],['\uD83C\uDF08','夢見彩虹橋通往一座漂浮的島','rainbow']];
function sleepStart(p){ if(S.sleeping) return; if(S.mode==='survival'&&!isNight()&&hero.en>70){ toast('\uD83D\uDE0A 現在還不睏（晚上或體力低於 70 才睡得著）'); return; }
  S.sleeping=true; standUp(); var dm=dims(DEF[p.t],p.r), cx=p.x+dm[0]/2, cz=p.z+dm[1]/2, A=(p.r||0)*Math.PI/2, top=p.y*PH+(DEF[p.t].h*PH)*0.4;
  hero.pos.set(cx+Math.sin(A)*2,top,cz+Math.cos(A)*2); hero.vy=0; var o=hero.obj; o.rotation.order='YXZ'; o.rotation.y=A; o.rotation.x=-Math.PI/2; o.position.set(cx+Math.sin(A)*2,top+0.45,cz+Math.cos(A)*2);
  hero.bed=[cx,top+0.5,cz]; dreamPlay(DREAMS[Math.floor(Math.random()*DREAMS.length)],function(){ sleepEnd(p); }); }
function sleepEnd(p){ S.sleeping=false; var night=isNight(); if(night){ var hr=(S.time*24+6)%24; if(hr>=18) S.day=(S.day||0)+1; S.time=0.5/24; } else S.time=(S.time+3/24)%1; applyDayTime(S.time);
  hero.en=100; if(S.mode==='survival'){ hero.hp=Math.min(20,hero.hp+8); hero.food=Math.max(0,hero.food-2); renderStats(); }
  hero.spawn=[hero.bed[0],hero.bed[1],hero.bed[2]]; hero.obj.rotation.x=0; hero.tilt=0; var P=hero.pos; P.y=hero.bed[1]+0.6; for(var k=0;k<10&&heroSolid(P.x,P.y,P.z);k++) P.y+=PH;
  toast(night?'☀\uFE0F 早安！睡飽了：體力全滿、生命恢復，重生點設在這張床':'\uD83D\uDE0C 小睡了一下，體力恢復了'); changed(); }
var _huR=heroUpdate; heroUpdate=function(dt){ if(S.sleeping) return; if(S.sitRest){ var ax=inputAxes(); if(Math.abs(ax[0])+Math.abs(ax[1])>0.2||jumpReq){ jumpReq=false; standUp(); } else { hero.pos.set(S.sitRest.x,S.sitRest.y,S.sitRest.z); hero.obj.position.copy(hero.pos); hero.obj.rotation.y=hero.yaw; cam.target.lerp(new V3(hero.pos.x,hero.pos.y+2.4,hero.pos.z),Math.min(1,dt*6)); return; } } _huR(dt); };
var _vtR=villTap; villTap=function(cx,cy){ if(S.walking&&!S.driving){ var h=hitAt(cx,cy); if(h&&h.pid!==undefined){ var p=pieces.get(h.pid); if(p&&(BEDS[p.t]||SEATS[p.t])&&Math.hypot(p.x-hero.pos.x,p.z-hero.pos.z)<12){ if(BEDS[p.t]) sleepStart(p); else sitOn(p); return true; } } } return _vtR(cx,cy); };
/* 夢境過場動畫 */
function dreamPlay(d,done){ var ov=document.createElement('div'); ov.className='bkg-dream'; var cv=document.createElement('canvas'), sk=document.createElement('button'); sk.textContent='跳過 ⏭'; sk.className='bkg-dreamskip'; ov.appendChild(cv); ov.appendChild(sk); root.appendChild(ov);
  var x=cv.getContext('2d'), W, H, t0=performance.now(), end=false, LEN=8, stars=[], cubes=[];
  function rs(){ W=cv.width=ov.clientWidth*(window.devicePixelRatio>1?1.5:1); H=cv.height=ov.clientHeight*(window.devicePixelRatio>1?1.5:1); } rs();
  for(var i=0;i<120;i++) stars.push([Math.random(),Math.random()*0.8,Math.random()*6,0.5+Math.random()*1.6]);
  var CC=['#ff6b6b','#ffd93d','#6bcB77','#4d96ff','#c77dff','#ff9f1c']; for(var j=0;j<16;j++) cubes.push([Math.random(),1+Math.random()*0.6,0.02+Math.random()*0.05,CC[j%CC.length],Math.random()*6,0.025+Math.random()*0.03]);
  function cube(cx,cy,s,col,a){ x.save(); x.translate(cx,cy); x.rotate(a); x.fillStyle=col; x.fillRect(-s/2,-s/2,s,s); x.fillStyle='rgba(255,255,255,0.35)'; x.fillRect(-s/2,-s/2,s,s*0.22); x.fillStyle='rgba(0,0,0,0.18)'; x.fillRect(s*0.28,-s/2,s*0.22,s); x.fillStyle='rgba(255,255,255,0.5)'; x.beginPath(); x.arc(-s*0.18,-s*0.32,s*0.09,0,7); x.arc(s*0.12,-s*0.32,s*0.09,0,7); x.fill(); x.restore(); }
  function theme(k,t){ var m=Math.min(W,H), cx=W/2, cy=H*0.48;
    if(k==='castle'){ x.fillStyle='rgba(255,255,255,0.9)'; [[-0.2,0.06,0.18],[0,0.08,0.22],[0.2,0.06,0.17]].forEach(function(c){ x.beginPath(); x.arc(cx+c[0]*m,cy+m*0.16,c[2]*m,0,7); x.fill(); }); x.fillStyle='#f2c6ff'; x.fillRect(cx-m*0.14,cy-m*0.08,m*0.28,m*0.22); for(var i=0;i<3;i++){ x.fillRect(cx-m*0.16+i*m*0.13,cy-m*0.2,m*0.06,m*0.14); } x.fillStyle='#a06ad8'; x.fillRect(cx-m*0.03,cy+m*0.04,m*0.06,m*0.1); }
    else if(k==='dolphin'||k==='whale'){ var px=((t*0.12)%1.4-0.2)*W, py=cy+Math.sin(t*2)*m*0.06, s=k==='whale'?m*0.22:m*0.1; x.save(); x.translate(px,py); x.rotate(Math.cos(t*2)*0.2); x.fillStyle=k==='whale'?'#5b7da8':'#9fb6c8'; x.beginPath(); x.ellipse(0,0,s*1.6,s*0.55,0,0,7); x.fill(); x.beginPath(); x.moveTo(-s*1.5,0); x.lineTo(-s*2.2,-s*0.5); x.lineTo(-s*2.2,s*0.5); x.fill(); x.fillStyle='#fff'; x.beginPath(); x.arc(s*1.0,-s*0.12,s*0.09,0,7); x.fill(); x.restore(); if(k==='whale'){ x.fillStyle='rgba(200,230,255,0.7)'; for(var w=0;w<5;w++){ x.beginPath(); x.arc(px+s*0.6+Math.sin(t*5+w)*6,py-s*0.6-w*s*0.18-((t*40)%20),s*0.08,0,7); x.fill(); } } }
    else if(k==='gem'){ x.save(); x.translate(cx,cy); x.rotate(Math.sin(t)*0.2); var s=m*0.16; x.fillStyle='#7ff0ff'; x.beginPath(); x.moveTo(0,-s); x.lineTo(s,-s*0.2); x.lineTo(0,s*1.2); x.lineTo(-s,-s*0.2); x.closePath(); x.fill(); x.fillStyle='rgba(255,255,255,0.6)'; x.beginPath(); x.moveTo(0,-s); x.lineTo(s*0.4,-s*0.2); x.lineTo(0,s*1.2); x.lineTo(-s*0.3,-s*0.2); x.closePath(); x.fill(); x.restore(); for(var g=0;g<8;g++){ var A=t*1.5+g*0.785; x.fillStyle='rgba(255,255,255,0.8)'; x.fillRect(cx+Math.cos(A)*m*0.25,cy+Math.sin(A)*m*0.25,4,4); } }
    else if(k==='rocket'){ var ry=cy+m*0.3-((t*0.09)%1)*H*0.9; x.fillStyle='#f4f4f4'; x.fillRect(cx-m*0.03,ry-m*0.1,m*0.06,m*0.16); x.fillStyle='#ff4d4d'; x.beginPath(); x.moveTo(cx-m*0.03,ry-m*0.1); x.lineTo(cx,ry-m*0.16); x.lineTo(cx+m*0.03,ry-m*0.1); x.fill(); x.fillStyle='#ffb020'; x.beginPath(); x.moveTo(cx-m*0.025,ry+m*0.06); x.lineTo(cx,ry+m*0.06+m*0.05*(1+Math.sin(t*20)*0.3)); x.lineTo(cx+m*0.025,ry+m*0.06); x.fill(); }
    else if(k==='car'){ for(var c=0;c<4;c++){ var px2=((t*0.15+c*0.25)%1.2-0.1)*W, py2=cy+m*0.12+(c%2)*m*0.08; x.fillStyle=CC[c]; x.fillRect(px2,py2,m*0.12,m*0.05); x.fillRect(px2+m*0.025,py2-m*0.035,m*0.06,m*0.04); x.fillStyle='#222'; x.beginPath(); x.arc(px2+m*0.025,py2+m*0.05,m*0.014,0,7); x.arc(px2+m*0.095,py2+m*0.05,m*0.014,0,7); x.fill(); } }
    else if(k==='rainbow'){ ['#ff6b6b','#ffd93d','#6bcb77','#4d96ff','#c77dff'].forEach(function(c,i){ x.strokeStyle=c; x.lineWidth=m*0.025; x.beginPath(); x.arc(cx,cy+m*0.3,m*(0.36-i*0.03),Math.PI,0); x.stroke(); }); x.fillStyle='#8fd18f'; x.beginPath(); x.ellipse(cx+m*0.36,cy+m*0.3,m*0.1,m*0.04,0,0,7); x.fill(); } }
  function draw(){ if(end) return; var t=(performance.now()-t0)/1000; if(t>=LEN){ fin(); return; } var a=t<1?t:t>LEN-1.6?Math.max(0,(LEN-t)/1.6):1, sun=t>LEN-2.2?Math.min(1,(t-(LEN-2.2))/1.4):0;
    var g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,'rgb('+Math.round(24+sun*230)+','+Math.round(18+sun*160)+','+Math.round(64+sun*60)+')'); g.addColorStop(1,'rgb('+Math.round(58+sun*197)+','+Math.round(36+sun*190)+','+Math.round(110+sun*40)+')'); x.fillStyle=g; x.fillRect(0,0,W,H);
    x.globalAlpha=a*(1-sun); stars.forEach(function(s){ x.fillStyle='rgba(255,255,240,'+(0.4+0.6*Math.abs(Math.sin(t*1.5+s[2])))+')'; x.fillRect(s[0]*W,s[1]*H,s[3],s[3]); });
    x.fillStyle='#fff7d6'; x.beginPath(); x.arc(W*0.82,H*0.18,Math.min(W,H)*0.07,0,7); x.fill(); x.fillStyle='rgb(24,18,64)'; x.beginPath(); x.arc(W*0.82+Math.min(W,H)*0.03,H*0.17,Math.min(W,H)*0.062,0,7); x.fill();
    cubes.forEach(function(c){ var yy=(c[1]-t*c[5])%1.6; if(yy<-0.2) yy+=1.6; cube(c[0]*W+Math.sin(t+c[4])*20,yy*H,c[2]*Math.min(W,H)*2,c[3],t*0.5+c[4]); });
    if(t>1&&t<LEN-1.4) theme(d[2],t);
    x.globalAlpha=a; x.fillStyle='rgba(255,255,255,0.85)'; x.font='bold '+Math.round(Math.min(W,H)*0.05)+'px sans-serif'; x.textAlign='left'; for(var z=0;z<3;z++){ var zz=(t*0.35+z*0.33)%1; x.globalAlpha=a*(1-zz); x.fillText('Z',W*0.12+zz*W*0.08+z*6,H*0.8-zz*H*0.35); }
    x.globalAlpha=1; x.textAlign='center'; x.fillStyle='#fff'; x.font='bold '+Math.round(Math.min(W,H)*0.045)+'px sans-serif'; x.shadowColor='rgba(0,0,0,0.5)'; x.shadowBlur=8;
    var msg=t<1.6?'\uD83D\uDCA4 進入夢鄉…':(t<LEN-2.2?d[0]+' '+d[1]:(isNight()?'☀\uFE0F 天亮了！':'\uD83D\uDE0C 睡醒了')); x.globalAlpha=Math.min(1,a*1.5); x.fillText(msg,W/2,H*0.88); x.shadowBlur=0; x.globalAlpha=1;
    if(t<0.6){ x.fillStyle='rgba(0,0,0,'+(1-t/0.6)+')'; x.fillRect(0,0,W,H); }
    requestAnimationFrame(draw); }
  function fin(){ if(end) return; end=true; ov.classList.add('out'); setTimeout(function(){ ov.remove(); },500); done(); }
  sk.onclick=function(e){ e.stopPropagation(); fin(); }; ov.addEventListener('pointerdown',function(e){ e.stopPropagation(); });
  snd('pick'); requestAnimationFrame(draw); }
SNAPX.push(function(o){ if(o.pl) o.pl.en=Math.round(hero.en); });
SNAPL.push(function(d){ if(d.pl&&d.pl.en!==undefined) hero.en=d.pl.en; else hero.en=100; enLast=-1; });

/* ================= v28 更多家具（生存模式都能合成） ================= */
var FM={wood:SM({color:0x9a6a3e,roughness:0.7}),cushion:SM({color:0x5b7fc7,roughness:0.9}),porcelain:SM({color:0xf7f7f4,roughness:0.25}),aqua:SM({color:0x4fc3f7,transparent:true,opacity:0.45,roughness:0.05,depthWrite:false}),
  fire:SM({color:0xff9a3a,emissive:0xff6a10,emissiveIntensity:1.8}),leafy:SM({color:0x3f9b3a,roughness:0.8}),pot:SM({color:0xb4643a,roughness:0.7}),fishO:SM({color:0xff8a20,roughness:0.4}),rugA:SM({color:0xc0392b,roughness:1}),rugB:SM({color:0xf2c41d,roughness:1})};
D('SBED','單人床 3×6','furn',3,6,3,function(){ return {parts:[[bx(2.96,0.5,5.96,0,0.25,0),0],[bx(2.96,1.3,0.25,0,0.65,-2.86),0],[bx(2.75,0.4,5.5,0,0.7,0.12),1],[bx(1.9,0.25,0.9,0,1.02,-2.15),1],[bx(2.8,0.14,3.4,0,0.96,1.0),2]]}; },{acc:[ACC.white,ACC.blanket],dc:4,dt:2});
D('BUNK','雙層床 3×6','furn',3,6,10,function(){ var p=[]; [0.25,2.45].forEach(function(y){ p.push([bx(2.96,0.3,5.96,0,y,0),0],[bx(2.75,0.35,5.5,0,y+0.32,0.12),1],[bx(1.8,0.22,0.9,0,y+0.6,-2.15),1]); }); [[-1.38,-2.88],[1.38,-2.88],[-1.38,2.88],[1.38,2.88]].forEach(function(c){ p.push([bx(0.2,3.96,0.2,c[0],1.98,c[1]),0]); }); for(var i=0;i<4;i++) p.push([bx(0.08,0.08,0.8,1.45,0.6+i*0.6,2.4),0]); return {parts:p}; },{acc:[ACC.white],dc:9});
D('NSTAND','床頭櫃 2×2','furn',2,2,5,function(){ return {parts:[[bx(1.9,1.4,1.9,0,0.7,0),0],[bx(1.6,0.5,0.04,0,0.95,0.95),1],[bx(0.3,0.08,0.08,0,0.95,1.0),2],[cyl(0.15,0.3,0.12,10,0.4,1.46,-0.3),2],[cyl(0.04,0.04,0.4,6,0.4,1.7,-0.3),2],[cyl(0.18,0.3,0.32,10,0.4,1.95,-0.3),3]]}; },{acc:[ACC.dwood,ACC.steel,ACC.glow],dc:8,sw:[3],ltype:'bulb'});
D('DESK','書桌 2×4','furn',4,2,7,function(){ return {parts:[[bx(3.96,0.15,1.96,0,2.6,0),0],[bx(0.15,2.55,1.9,-1.9,1.3,0),0],[bx(1.2,2.55,1.9,1.35,1.3,0),0],[bx(1.1,0.6,0.04,1.35,2.0,0.97),1],[bx(1.1,0.6,0.04,1.35,1.2,0.97),1],[bx(0.3,0.06,0.06,1.35,2.0,1.0),2],[bx(0.3,0.06,0.06,1.35,1.2,1.0),2]]}; },{acc:[ACC.dwood,ACC.steel],dc:8});
D('ARMCH','單人沙發 3×3','furn',3,3,5,function(){ return {parts:[[bx(2.9,0.9,2.9,0,0.55,0),0],[bx(2.9,1.5,0.5,0,1.25,-1.2),0],[bx(0.45,1.0,2.9,-1.22,1.1,0),0],[bx(0.45,1.0,2.9,1.22,1.1,0),0],[bx(1.9,0.3,2.2,0,1.13,0.25),1],[bx(0.2,0.1,0.2,-1.2,0.05,1.2),2],[bx(0.2,0.1,0.2,1.2,0.05,1.2),2]]}; },{acc:[FM.cushion,ACC.dwood],dc:4});
D('CTABLE','咖啡桌 2×4','furn',4,2,2,function(){ return {parts:[[bx(3.9,0.12,1.9,0,0.74,0),1],[bx(3.6,0.1,1.6,0,0.25,0),0],[bx(0.12,0.7,0.12,-1.8,0.35,-0.8),0],[bx(0.12,0.7,0.12,1.8,0.35,-0.8),0],[bx(0.12,0.7,0.12,-1.8,0.35,0.8),0],[bx(0.12,0.7,0.12,1.8,0.35,0.8),0]]}; },{acc:[ACC.glass],dc:8});
D('RUG','地毯 4×6','furn',4,6,1,function(){ return {parts:[[bx(3.96,0.06,5.96,0,0.03,0),0],[bx(3.3,0.07,5.3,0,0.035,0),1],[bx(2.4,0.08,4.4,0,0.04,0),2]]}; },{acc:[FM.rugB,FM.rugA],dc:4});
D('TOILET','馬桶 2×2','furn',2,2,5,function(){ return {parts:[[cyl(0.45,0.35,0.9,14,0,0.45,0.2),0],[cyl(0.62,0.6,0.25,16,0,1.0,0.25),0],[cyl(0.55,0.55,0.06,16,0,1.15,0.25),1],[bx(1.5,1.1,0.55,0,1.45,-0.7),0],[bx(0.25,0.06,0.1,0.45,1.95,-0.55),2]]}; },{acc:[ACC.white,ACC.steel],dc:0});
D('WASHER','洗衣機 2×2','furn',2,2,6,function(){ var r=new T.TorusGeometry(0.55,0.08,8,20); r.translate(0,1.05,0.95); var dr=new T.CircleGeometry(0.5,20); dr.translate(0,1.05,0.96); return {parts:[[bx(1.96,2.38,1.9,0,1.19,0),0],[r,1],[dr,2],[bx(1.7,0.25,0.05,0,2.15,0.96),1]]}; },{acc:[ACC.steel,FM.aqua],dc:0});
D('MICRO','微波爐 1×2','furn',2,1,3,function(){ return {parts:[[bx(1.9,1.05,0.95,0,0.53,0),0],[bx(1.2,0.8,0.03,-0.25,0.53,0.48),1],[bx(0.4,0.8,0.03,0.7,0.53,0.48),2]]}; },{acc:[ACC.screen,ACC.dark],dc:0});
D('FAN','電風扇','furn',1,1,8,function(){ var bl=[]; for(var i=0;i<3;i++){ var g=new T.BoxGeometry(0.22,0.5,0.03); g.translate(0,0.28,0); g.rotateZ(i*Math.PI*2/3); bl.push([g,2]); } return {parts:[[cyl(0.4,0.45,0.12,14,0,0.06,0),1],[cyl(0.05,0.05,2.3,8,0,1.2,0),1],[cyl(0.18,0.18,0.3,10,0,2.4,-0.12),1],[new T.TorusGeometry(0.62,0.03,6,24).translate(0,2.45,0.12),1]],spins:[{parts:bl,c:[0,2.45,0.1],rel:1,axis:'z',kind:'always',speed:14}]}; },{acc:[ACC.white,SM({color:0x8fd3ff,roughness:0.3,transparent:true,opacity:0.8})],dc:0});
D('AIRCON','冷氣 4×1','furn',4,1,3,function(){ return {parts:[[bx(3.9,1.05,0.8,0,0.6,0),0],[bx(3.5,0.08,0.3,0,0.18,0.3),1],[bx(0.3,0.08,0.03,1.6,0.9,0.41),2]]}; },{acc:[SM({color:0xd8dde2}),ACC.glow],dc:0});
D('AQUA','魚缸 4×2','furn',4,2,5,function(){ var p=[[bx(3.96,0.3,1.96,0,0.15,0),0],[bx(3.8,1.6,1.8,0,1.1,0),1],[bx(3.7,0.25,1.7,0,0.42,0),3],[bx(3.96,0.1,1.96,0,1.95,0),0]]; [[-1,0.9,0.2],[0.5,1.3,-0.3],[1.2,0.8,0.4],[-0.4,1.5,0.1]].forEach(function(f){ var s=new T.SphereGeometry(0.16,8,6); s.scale(1.6,1,0.5); s.translate(f[0],f[1],f[2]); p.push([s,2]); }); for(var k=0;k<4;k++) p.push([bx(0.08,0.7,0.08,-1.5+k*0.9,0.85,-0.5),4]); return {parts:p}; },{acc:[FM.aqua,FM.fishO,SM({color:0xe6d79c}),FM.leafy],dc:3});
D('FPLACE','壁爐 4×2','furn',4,2,8,function(){ return {parts:[[bx(3.96,3.1,1.9,0,1.55,-0.05),0],[bx(2.2,1.6,1.4,0,0.8,0.3),1],[bx(4.3,0.25,2.1,0,3.15,0),2],[cone(0.35,0.8,6,-0.4,0.45,0.3),3],[cone(0.3,0.65,6,0.35,0.4,0.25),3],[bx(1.6,0.2,0.3,0,0.12,0.3),2]]}; },{acc:[ACC.black,ACC.dwood,FM.fire],dc:17,sw:[3],ltype:'bulb'});
D('LAPTOP','筆記型電腦','furn',2,2,1,function(){ var sc=new T.BoxGeometry(1.5,1.0,0.05); sc.translate(0,0.5,0); sc.rotateX(-0.25); sc.translate(0,0.06,-0.55); var sf=new T.BoxGeometry(1.36,0.86,0.02); sf.translate(0,0.5,0.03); sf.rotateX(-0.25); sf.translate(0,0.06,-0.55); return {parts:[[bx(1.5,0.08,1.1,0,0.04,0),0],[sc,0],[sf,1],[bx(1.2,0.02,0.5,0,0.09,0.05),2]]}; },{acc:[ACC.screen,ACC.dark],dc:1});
D('PLANT2','大型盆栽 2×2','furn',2,2,8,function(){ var p=[[cyl(0.75,0.55,1.2,12,0,0.6,0),0],[cyl(0.06,0.08,1.6,6,0,1.9,0),1]]; for(var i=0;i<7;i++){ var a=i*0.9, s=new T.SphereGeometry(0.5,8,6); s.scale(1,0.35,0.6); s.rotateY(a); s.translate(Math.sin(a)*0.45,2.2+i*0.12,Math.cos(a)*0.45); p.push([s,2]); } return {parts:p}; },{acc:[ACC.dwood,FM.leafy],dc:17});
D('GCLOCK','落地鐘 2×2','furn',2,2,15,function(){ var face=new T.CircleGeometry(0.6,20); face.translate(0,4.6,0.71); return {parts:[[bx(1.6,5.9,1.3,0,2.95,0),0],[face,1],[bx(0.05,0.45,0.02,0,4.75,0.73),2],[bx(0.3,0.05,0.02,0.12,4.6,0.73),2],[cyl(0.18,0.18,0.05,12,0,2.0,0.66),3]]}; },{acc:[ACC.white,ACC.black,ACC.gold],dc:8});
var NEWF=[['SBED','單人床',[['b20',2],['b7',3]]],['BUNK','雙層床',[['b20',4],['b7',6]]],['NSTAND','床頭櫃',[['b7',4],['torch',1]]],['DESK','書桌',[['b7',6]]],['ARMCH','單人沙發',[['b20',3],['b7',2]]],['CTABLE','咖啡桌',[['b13',2],['b7',2]]],['RUG','地毯',[['b30',2],['b31',2]]],['TOILET','馬桶',[['quartz',3],['iron',1]]],['WASHER','洗衣機',[['iron',4],['b13',1],['copper',2]]],['MICRO','微波爐',[['iron',2],['copper',2],['b13',1]]],['FAN','電風扇',[['iron',2],['copper',2]]],['AIRCON','冷氣',[['iron',4],['copper',3],['silver',1]]],['AQUA','魚缸',[['b13',6],['fish_tilapia',2]]],['FPLACE','壁爐',[['b17',8],['coal',2]]],['LAPTOP','筆記型電腦',[['iron',2],['b13',1],['copper',3],['quartz',2],['silver',1]]],['PLANT2','大型盆栽',[['b17',2],['b6',3]]],['GCLOCK','落地鐘',[['b7',6],['gold',1],['b13',1]]]];
NEWF.forEach(function(f){ IT('p_'+f[0],f[1],{piece:f[0],stack:16}); RECIPES.push(R_('p_'+f[0],1,f[2],18,'家具')); });
IT('p_PC','電腦',{piece:'PC',stack:16}); RECIPES.push(R_('p_PC',1,[['iron',3],['b13',2],['copper',4],['quartz',2]],18,'家具'));

/* ================= v28 手機與電腦：瀏覽網頁（Google 搜尋）、YouTube、相機拍照、貼紙、雲端存檔 ================= */
IT('phone','手機',{stack:1,emo:'\uD83D\uDCF1'}); RECIPES.push(R_('phone',1,[['iron',1],['b13',1],['copper',2],['quartz',1]],18,'工具'));
S.phoneInit=false;
SNAPX.push(function(o){ o.phi=S.phoneInit?1:0; }); SNAPL.push(function(d){ S.phoneInit=!!d.phi; });
(function(){ var b=document.createElement('button'); b.className='bkg-phonebtn'; b.title='手機'; b.textContent='\uD83D\uDCF1'; root.appendChild(b);
  b.addEventListener('pointerdown',function(e){ e.preventDefault(); e.stopPropagation(); openPhone(); }); })();
function openPhone(){ if(S.mode==='survival'&&countItem('phone')<1){ if(!S.phoneInit){ S.phoneInit=true; addItem('phone',1); renderHotbar(); toast('\uD83D\uDCF1 你身上帶著一支手機！'); } else { toast('\uD83D\uDCF1 手機不見了，用工作台合成一支（鐵、玻璃、銅、石英）'); snd('err'); return; } } devOpen('phone'); }
var DEV=null;
function devOpen(kind){ devClose(); var ov=document.createElement('div'); ov.className='bkg-dev'; var fr=document.createElement('div'); fr.className='bkg-dev-'+kind; ov.appendChild(fr); root.appendChild(ov); DEV={ov:ov,fr:fr,kind:kind};
  ov.addEventListener('pointerdown',function(e){ e.stopPropagation(); if(e.target===ov) devClose(); }); ov.addEventListener('wheel',function(e){ e.stopPropagation(); },{passive:true});
  if(document.pointerLockElement) document.exitPointerLock(); devHome(); }
function devClose(){ if(DEV){ DEV.ov.remove(); DEV=null; } }
function devBar(title,back,url){ var f=DEV.fr; f.innerHTML=''; var top=document.createElement('div'); top.className='bkg-dev-top';
  var now=new Date(), tm=('0'+now.getHours()).slice(-2)+':'+('0'+now.getMinutes()).slice(-2); top.innerHTML='<span>'+tm+'</span><b>'+title+'</b><span>\uD83D\uDCF6 \uD83D\uDD0B</span>'; f.appendChild(top);
  var nav=document.createElement('div'); nav.className='bkg-dev-nav'; var bb=document.createElement('button'); bb.textContent=back?'◀':'✕'; bb.onclick=function(){ if(back) devHome(); else devClose(); }; nav.appendChild(bb); f.appendChild(nav); return nav; }
function devHome(){ var nav=devBar(DEV.kind==='phone'?'積木手機':'積木電腦',false); var ip=devInput(nav,'搜尋 Google 或輸入網址',function(v){ devWeb(v); });
  var g=document.createElement('div'); g.className='bkg-dev-apps';
  [['\uD83C\uDF10','瀏覽器',function(){ devWeb(''); }],['▶\uFE0F','YouTube',devYT],['\uD83D\uDCF7','相機',devCam],['\uD83D\uDDBC','貼紙',function(){ devClose(); openStickers(); }],['☁\uFE0F','雲端存檔',function(){ devClose(); closeMenu&&closeMenu(); openCloud(); }],['\uD83C\uDF26','天氣與時間',devInfo],['\uD83C\uDFB5','音樂盒',devMusic],['\uD83D\uDCD6','說明',devHelp]].forEach(function(a){ var b=document.createElement('button'); b.innerHTML='<span>'+a[0]+'</span><em>'+a[1]+'</em>'; b.onclick=a[2]; g.appendChild(b); });
  DEV.fr.appendChild(g); }
function devInput(nav,ph,go,val){ var ip=document.createElement('input'); ip.type='text'; ip.placeholder=ph; if(val) ip.value=val; ip.addEventListener('keydown',function(e){ e.stopPropagation(); if(e.isComposing||e.keyCode===229) return; if(e.key==='Enter'){ go(ip.value.trim()); ip.blur(); } }); var b=document.createElement('button'); b.textContent='前往'; b.onclick=function(){ go(ip.value.trim()); }; nav.appendChild(ip); nav.appendChild(b); return ip; }
function urlFor(v){ if(!v) return 'https://www.google.com/webhp?igu=1'; if(/^https?:\/\//i.test(v)) return v; if(/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(v)) return 'https://'+v; return 'https://www.google.com/search?igu=1&q='+encodeURIComponent(v); }
function devFrame(src,title,nav){ var wrap=document.createElement('div'); wrap.className='bkg-dev-view'; var fr=document.createElement('iframe'); fr.src=src; fr.setAttribute('allow','autoplay; encrypted-media; picture-in-picture; fullscreen'); fr.setAttribute('allowfullscreen',''); fr.setAttribute('referrerpolicy','no-referrer-when-downgrade');
  fr.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation'); wrap.appendChild(fr);
  var tip=document.createElement('div'); tip.className='bkg-dev-tip'; tip.textContent='有些網站不允許放在遊戲裡顯示（畫面會空白），請按右上角 ↗ 用新分頁開啟'; wrap.appendChild(tip); DEV.fr.appendChild(wrap);
  var ext=document.createElement('button'); ext.textContent='↗'; ext.title='用新分頁開啟'; ext.onclick=function(){ window.open(DEV.cur||src,'_blank','noopener'); }; nav.appendChild(ext); DEV.cur=src; return fr; }
function devWeb(v){ var nav=devBar('瀏覽器',true), u=urlFor(v); devInput(nav,'搜尋 Google 或輸入網址',function(q){ devWeb(q); },v); var u2=/google\.com\/search/.test(u)?u.replace('igu=1&','').replace('?igu=1','?'):u; var f=devFrame(u,'瀏覽器',nav); DEV.cur=u2;
  if(!v){ var qk=document.createElement('div'); qk.className='bkg-dev-quick'; [['Google','https://www.google.com/webhp?igu=1'],['維基百科','https://zh.m.wikipedia.org/'],['YouTube','yt'],['地圖','https://www.openstreetmap.org/export/embed.html?bbox=121.4,24.9,121.7,25.2']].forEach(function(q){ var b=document.createElement('button'); b.textContent=q[0]; b.onclick=function(){ if(q[1]==='yt') devYT(); else { f.src=q[1]; DEV.cur=q[1]; } }; qk.appendChild(b); }); DEV.fr.insertBefore(qk,DEV.fr.querySelector('.bkg-dev-view')); } }
function ytId(v){ var m=v.match(/(?:youtu\.be\/|v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/); if(m) return m[1]; if(/^[\w-]{11}$/.test(v)) return v; return null; }
function devYT(v){ var nav=devBar('YouTube',true); devInput(nav,'搜尋影片，或貼上 YouTube 影片網址',function(q){ if(!q) return; var id=ytId(q); if(id) devYT(id); else { window.open('https://www.youtube.com/results?search_query='+encodeURIComponent(q),'_blank','noopener'); toast('▶\uFE0F 已用新分頁開啟 YouTube 搜尋結果；複製影片網址貼回來就能在遊戲裡播放'); } });
  if(v){ devFrame('https://www.youtube.com/embed/'+v+'?autoplay=1&playsinline=1&rel=0','YouTube',nav); DEV.cur='https://www.youtube.com/watch?v='+v; return; }
  var box=document.createElement('div'); box.className='bkg-dev-yt'; box.innerHTML='<div class="bkg-dev-ytlogo">▶</div><p>在上面輸入關鍵字搜尋（會用新分頁開啟 YouTube），<br>或貼上影片網址（例如 https://youtu.be/xxxxxxxxxxx）直接在這裡播放。</p>'; DEV.fr.appendChild(box);
  var hist=[]; try{ hist=JSON.parse(localStorage.getItem(LS+'ythist')||'[]'); }catch(e){ bkgErr(e,'w_phone'); } if(hist.length){ var h=document.createElement('div'); h.className='bkg-dev-quick'; hist.slice(0,6).forEach(function(id){ var b=document.createElement('button'); b.textContent='▶ '+id; b.onclick=function(){ devYT(id); }; h.appendChild(b); }); box.appendChild(h); } }
var _ytS=devYT; devYT=function(v){ if(v){ try{ var h=JSON.parse(localStorage.getItem(LS+'ythist')||'[]'); h=[v].concat(h.filter(function(x){ return x!==v; })).slice(0,8); localStorage.setItem(LS+'ythist',JSON.stringify(h)); }catch(e){ bkgErr(e,'w_phone'); } } return _ytS(v); };
function snapGame(){ try{ renderer.render(scene,camera); return renderer.domElement.toDataURL('image/jpeg',0.85); }catch(e){ return null; } }
function devCam(){ var nav=devBar('相機',true); var wasOpen=DEV.ov; wasOpen.style.visibility='hidden'; var url=snapGame(); wasOpen.style.visibility=''; var box=document.createElement('div'); box.className='bkg-dev-cam';
  if(!url){ box.textContent='這台裝置不能拍照'; DEV.fr.appendChild(box); return; } snd('tick'); var im=new Image(); im.src=url; box.appendChild(im);
  var row=document.createElement('div'); row.className='bkg-dev-quick'; [['\uD83D\uDCF8 再拍一張',devCam],['\uD83D\uDDBC 存成貼紙',function(){ stkFromURL(url,function(){ toast('\uD83D\uDDBC 已加入你的貼紙庫（選單 → 貼紙與文字）'); }); }],['⬇ 下載照片',function(){ download('積木相機_'+Date.now()+'.jpg',url); }]].forEach(function(a){ var b=document.createElement('button'); b.textContent=a[0]; b.onclick=a[1]; row.appendChild(b); }); box.appendChild(row); DEV.fr.appendChild(box); }
function devInfo(){ devBar('天氣與時間',true); var box=document.createElement('div'); box.className='bkg-dev-info'; var se=typeof season==='function'?['春','夏','秋','冬'][season()]:''; box.innerHTML='<div style="font-size:42px">'+(isNight()?'\uD83C\uDF19':'☀\uFE0F')+'</div><b>'+clockText()+'</b><p>'+se+'天 · 第 '+((S.day||0)+1)+' 天</p><p>天氣：'+(S.weather||'晴')+'</p><p>'+(S.mode==='survival'?'❤\uFE0F '+hero.hp/2+'　\uD83C\uDF57 '+hero.food/2+'　⚡ '+Math.round(hero.en)+'%':'沙盒無限建造模式')+'</p>'; DEV.fr.appendChild(box); }
var MUSIC=null; function devMusic(){ devBar('音樂盒',true); var box=document.createElement('div'); box.className='bkg-dev-info'; box.innerHTML='<div style="font-size:42px">\uD83C\uDFB5</div><p>簡單的電子音樂盒（原創旋律）</p>'; var b=document.createElement('button'); b.className='bkg-dev-big'; b.textContent=MUSIC?'⏹ 停止':'▶ 播放'; b.onclick=function(){ if(MUSIC){ clearInterval(MUSIC); MUSIC=null; b.textContent='▶ 播放'; } else { var N=[523,659,784,659,587,698,880,698,523,659,784,1047,988,784,659,587], i=0; MUSIC=setInterval(function(){ try{ var A=ac(), o=A.createOscillator(), g=A.createGain(), t=A.currentTime; o.type='triangle'; o.frequency.value=N[i++%N.length]; g.gain.setValueAtTime(0.05,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.28); o.connect(g); g.connect(A.destination); o.start(t); o.stop(t+0.3); }catch(e){ bkgErr(e,'w_phone'); } },300); b.textContent='⏹ 停止'; } }; box.appendChild(b); DEV.fr.appendChild(box); }
function devHelp(){ devBar('說明',true); var box=document.createElement('div'); box.className='bkg-dev-info'; box.style.textAlign='left'; box.innerHTML='<p>\uD83C\uDF10 <b>瀏覽器</b>：輸入關鍵字用 Google 搜尋，或輸入網址。不能內嵌的網站按 ↗ 用新分頁開啟。</p><p>▶\uFE0F <b>YouTube</b>：貼上影片網址就能在遊戲裡播放；搜尋會開新分頁。</p><p>\uD83D\uDCF7 <b>相機</b>：拍下遊戲畫面，可以存成貼紙貼在世界裡。</p><p>\uD83D\uDCBB 點一下世界裡的<b>電腦</b>或<b>筆電</b>家具，會打開大螢幕版。</p>'; DEV.fr.appendChild(box); }
var _vtP=villTap; villTap=function(cx,cy){ if(S.walking&&!S.driving){ var h=hitAt(cx,cy); if(h&&h.pid!==undefined){ var p=pieces.get(h.pid); if(p&&(p.t==='PC'||p.t==='LAPTOP')&&Math.hypot(p.x-hero.pos.x,p.z-hero.pos.z)<12){ devOpen('pc'); return true; } } } return _vtP(cx,cy); };

/* ================= v28 貼紙與文字方塊：預設貼紙、上傳自己的照片、文字方塊，可以貼在任何表面 ================= */
var STK=[], STKIMG={}, STKID=1, STKLIB=[], stkSel=null, stkDel=false, stkGeo=new T.PlaneGeometry(1,1);
try{ STKLIB=JSON.parse(localStorage.getItem(LS+'stklib')||'[]'); }catch(e){ STKLIB=[]; }
var STK_EMO=['\uD83D\uDE00','\uD83D\uDE02','\uD83D\uDE0D','\uD83D\uDE0E','\uD83E\uDD73','\uD83D\uDE34','\uD83D\uDC4D','❤\uFE0F','⭐','\uD83D\uDD25','\uD83C\uDF08','☀\uFE0F','\uD83C\uDF19','⚡','\uD83C\uDF89','\uD83C\uDF88','\uD83C\uDF81','\uD83C\uDFE0','\uD83D\uDE97','✈\uFE0F','\uD83D\uDE80','⚓','\uD83D\uDC36','\uD83D\uDC31','\uD83D\uDC3C','\uD83E\uDD84','\uD83D\uDC1F','\uD83C\uDF38','\uD83C\uDF33','\uD83C\uDF40','\uD83C\uDF4E','\uD83C\uDF54','\uD83C\uDF55','\uD83C\uDF70','☕','⚽','\uD83C\uDFC0','\uD83C\uDFAE','\uD83C\uDFB5','\uD83D\uDCF7','\uD83D\uDC8E','\uD83D\uDC51','\uD83C\uDFC6','⚠\uFE0F','\uD83D\uDEA7','➡\uFE0F','⬅\uFE0F','⬆\uFE0F','⬇\uFE0F','✅','❌','❓','❗','\uD83D\uDCAC','\uD83D\uDCAF','\uD83C\uDD7F\uFE0F','\uD83D\uDEBB','\uD83D\uDED1','♻\uFE0F','\uD83C\uDFC1'];
var STK_TS=[['白底卡片','#222222','#ffffff'],['黃色告示','#222222','#ffd93d'],['黑板','#ffffff','#2d4a3a'],['紅色警告','#ffffff','#e53935'],['藍色招牌','#ffffff','#1e5fd0'],['透明白字','#ffffff',null],['霓虹','#ff4fd8','#140a2a']];
function stkCanvas(s){ var c=document.createElement('canvas'), x=c.getContext('2d');
  if(s.k==='e'){ c.width=c.height=256; x.font='190px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji","Segoe UI Symbol",sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(s.v,128,140); return c; }
  var st=STK_TS[s.st||0], lines=String(s.v).split('\n').slice(0,8), fs=64; x.font='bold '+fs+'px sans-serif'; var w=0; lines.forEach(function(l){ w=Math.max(w,x.measureText(l).width); });
  c.width=Math.min(2048,Math.ceil(w+fs)); c.height=Math.ceil(lines.length*fs*1.25+fs*0.6); x.font='bold '+fs+'px sans-serif'; x.textAlign='center'; x.textBaseline='middle';
  if(st[2]){ x.fillStyle=st[2]; var r=26, W=c.width, H=c.height; x.beginPath(); x.moveTo(r,0); x.lineTo(W-r,0); x.quadraticCurveTo(W,0,W,r); x.lineTo(W,H-r); x.quadraticCurveTo(W,H,W-r,H); x.lineTo(r,H); x.quadraticCurveTo(0,H,0,H-r); x.lineTo(0,r); x.quadraticCurveTo(0,0,r,0); x.fill(); }
  lines.forEach(function(l,i){ var y=fs*0.3+fs*1.25*(i+0.5); if(!st[2]){ x.lineWidth=10; x.strokeStyle='rgba(0,0,0,0.75)'; x.strokeText(l,c.width/2,y); } if(st[0]==='#ff4fd8'){ x.shadowColor='#ff4fd8'; x.shadowBlur=24; } x.fillStyle=st[0]; x.fillText(l,c.width/2,y); x.shadowBlur=0; }); return c; }
function stkMat(s,cb){ var m=new T.MeshBasicMaterial({transparent:true,alphaTest:0.04,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
  if(s.k==='i'){ var src=STKIMG[s.v]; var im=new Image(); im.onload=function(){ var t=new T.Texture(im); t.needsUpdate=true; m.map=t; m.needsUpdate=true; cb(m,im.width/im.height); }; im.src=src||''; return; }
  var c=stkCanvas(s), t=new T.CanvasTexture(c); m.map=t; cb(m,c.width/c.height); }
function stkMesh(s){ stkMat(s,function(m,asp){ if(s.dead) return; var me=new T.Mesh(stkGeo,m); var n=new V3(s.nx,s.ny,s.nz); me.position.set(s.x,s.y,s.z).addScaledVector(n,0.03);
    var up=Math.abs(n.y)>0.9?new V3(Math.sin(s.yaw||0),0,Math.cos(s.yaw||0)).multiplyScalar(n.y>0?-1:1):new V3(0,1,0); var mx=new T.Matrix4().lookAt(new V3(0,0,0),n.clone().negate(),up); me.quaternion.setFromRotationMatrix(mx); me.rotateZ(s.rot||0);
    me.scale.set(s.sz*asp,s.sz,1); me.userData.stk=s.id; s.mesh=me; scene.add(me); }); }
function stkAdd(s,silent){ s.id=STKID++; STK.push(s); stkMesh(s); if(!silent){ changed(); snd('place'); } return s; }
function stkRemove(s){ s.dead=true; if(s.mesh){ scene.remove(s.mesh); if(s.mesh.material.map) s.mesh.material.map.dispose(); s.mesh.material.dispose(); } STK=STK.filter(function(q){ return q!==s; }); changed(); snd('break'); }
function stkClearAll(){ STK.forEach(function(s){ s.dead=true; if(s.mesh){ scene.remove(s.mesh); s.mesh.material.dispose(); } }); STK=[]; }
function stkHash(str){ var h=0; for(var i=0;i<str.length;i+=Math.max(1,Math.floor(str.length/4000))) h=(h*31+str.charCodeAt(i))|0; return 'h'+(h>>>0).toString(36)+str.length.toString(36); }
function stkFromURL(url,cb){ var im=new Image(); im.onload=function(){ var M=320, k=Math.min(1,M/Math.max(im.width,im.height)), c=document.createElement('canvas'); c.width=Math.max(1,Math.round(im.width*k)); c.height=Math.max(1,Math.round(im.height*k)); c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    var d=c.toDataURL('image/webp',0.82); if(d.indexOf('data:image/webp')!==0) d=c.toDataURL('image/png'); if(d.length>260000) d=c.toDataURL('image/jpeg',0.75); var hid=stkHash(d); STKIMG[hid]=d;
    STKLIB=[hid].concat(STKLIB.filter(function(x){ return x!==hid; })).slice(0,24); try{ localStorage.setItem(LS+'stklib',JSON.stringify(STKLIB)); localStorage.setItem(LS+'stkimg_'+hid,d); }catch(e){ toast('⚠\uFE0F 儲存空間不足，這張貼紙可能無法保存'); } if(cb) cb(hid); }; im.onerror=function(){ toast('❌ 讀不到這張圖片'); }; im.src=url; }
function stkImgGet(hid){ if(STKIMG[hid]) return STKIMG[hid]; try{ var d=localStorage.getItem(LS+'stkimg_'+hid); if(d) STKIMG[hid]=d; return d; }catch(e){ return null; } }
var stkFile=document.createElement('input'); stkFile.type='file'; stkFile.accept='image/*'; stkFile.style.display='none'; root.appendChild(stkFile);
stkFile.addEventListener('change',function(e){ var f=e.target.files&&e.target.files[0]; if(!f) return; if(f.size>12*1024*1024){ toast('圖片太大了（上限 12MB）'); return; } var rd=new FileReader(); rd.onload=function(){ stkFromURL(String(rd.result),function(hid){ stkPick({k:'i',v:hid}); toast('\uD83D\uDDBC 上傳完成！點一下世界裡的任何表面把它貼上去'); }); }; rd.readAsDataURL(f); e.target.value=''; });
/* 選貼紙 → 點表面貼上 */
function stkPick(s){ stkSel={k:s.k,v:s.v,st:s.st||0,sz:s.sz||(s.k==='t'?1.6:2.2),rot:0}; stkDel=false; closeStickers(); stkBar(); }
function stkBar(){ var b=$('.bkg-stkbar'); if(!b){ b=document.createElement('div'); b.className='bkg-stkbar'; root.appendChild(b); b.addEventListener('pointerdown',function(e){ e.stopPropagation(); }); }
  if(!stkSel&&!stkDel){ b.style.display='none'; return; } b.style.display='flex'; b.innerHTML='';
  var lab=document.createElement('span'); lab.textContent=stkDel?'\uD83D\uDDD1 點一下要刪除的貼紙':'\uD83D\uDC46 點任何表面貼上'; b.appendChild(lab);
  function btn(t,fn){ var x=document.createElement('button'); x.textContent=t; x.onclick=fn; b.appendChild(x); }
  if(stkSel){ btn('－',function(){ stkSel.sz=Math.max(0.4,stkSel.sz/1.25); toast('大小 '+stkSel.sz.toFixed(1)); }); btn('＋',function(){ stkSel.sz=Math.min(24,stkSel.sz*1.25); toast('大小 '+stkSel.sz.toFixed(1)); }); btn('⟳',function(){ stkSel.rot=(stkSel.rot+Math.PI/8)%(Math.PI*2); toast('旋轉 '+Math.round(stkSel.rot*180/Math.PI)+'°'); }); }
  btn('完成',function(){ stkSel=null; stkDel=false; stkBar(); }); }
function stkTap(cx,cy){ if(stkDel){ var rc=canvas.getBoundingClientRect(); ndc.x=((cx-rc.left)/rc.width)*2-1; ndc.y=-((cy-rc.top)/rc.height)*2+1; ray.setFromCamera(ndc,camera); var ms=STK.filter(function(s){ return s.mesh; }).map(function(s){ return s.mesh; }), hs=ray.intersectObjects(ms,false);
    if(hs.length){ var id=hs[0].object.userData.stk, s=STK.find(function(q){ return q.id===id; }); if(s) stkRemove(s); } else toast('沒有點到貼紙'); return true; }
  if(!stkSel) return false; var h=hitAt(cx,cy); if(!h){ toast('要點在方塊或積木的表面上'); return true; }
  var n=h.normal.clone().normalize(); stkAdd({k:stkSel.k,v:stkSel.v,st:stkSel.st,sz:stkSel.sz,rot:stkSel.rot,x:+h.point.x.toFixed(3),y:+h.point.y.toFixed(3),z:+h.point.z.toFixed(3),nx:+n.x.toFixed(3),ny:+n.y.toFixed(3),nz:+n.z.toFixed(3),yaw:+cam.theta.toFixed(3)}); return true; }
var _vtS=villTap; villTap=function(cx,cy){ if(stkTap(cx,cy)) return true; return _vtS(cx,cy); };
/* 貼紙面板 */
function closeStickers(){ var p=$('.bkg-stkpanel'); if(p) p.remove(); }
function openStickers(){ closeStickers(); var p=document.createElement('div'); p.className='bkg-stkpanel'; p.addEventListener('pointerdown',function(e){ e.stopPropagation(); if(e.target===p) closeStickers(); }); root.appendChild(p); if(document.pointerLockElement) document.exitPointerLock();
  var box=document.createElement('div'); box.className='bkg-stkbox'; p.appendChild(box); box.innerHTML='<div class="bkg-stkhead"><b>\uD83D\uDDBC 貼紙與文字</b><button class="bkg-stkx">✕</button></div>'; box.querySelector('.bkg-stkx').onclick=closeStickers;
  var act=document.createElement('div'); act.className='bkg-stkacts'; box.appendChild(act);
  function A(t,fn){ var b=document.createElement('button'); b.innerHTML=t; b.onclick=fn; act.appendChild(b); }
  A('\uD83D\uDCE4 上傳照片',function(){ stkFile.click(); }); A('\uD83D\uDD24 文字方塊',function(){ stkTextDlg(); }); A('\uD83D\uDDD1 刪除貼紙',function(){ stkSel=null; stkDel=true; closeStickers(); stkBar(); }); A('\uD83E\uDDF9 清除全部',function(){ ask('確定要清除這個世界的全部 '+STK.length+' 張貼紙嗎？',function(){ stkClearAll(); changed(); toast('已清除'); }); });
  if(STKLIB.length){ var h1=document.createElement('div'); h1.className='bkg-stksec'; h1.textContent='我的圖片'; box.appendChild(h1); var g1=document.createElement('div'); g1.className='bkg-stkgrid'; box.appendChild(g1);
    STKLIB.forEach(function(hid){ var d=stkImgGet(hid); if(!d) return; var b=document.createElement('button'); b.style.backgroundImage='url('+d+')'; b.className='img'; b.onclick=function(){ stkPick({k:'i',v:hid}); }; g1.appendChild(b); }); }
  var h2=document.createElement('div'); h2.className='bkg-stksec'; h2.textContent='預設貼紙'; box.appendChild(h2); var g2=document.createElement('div'); g2.className='bkg-stkgrid'; box.appendChild(g2);
  STK_EMO.forEach(function(e){ var b=document.createElement('button'); b.textContent=e; b.onclick=function(){ stkPick({k:'e',v:e}); }; g2.appendChild(b); });
  var tip=document.createElement('div'); tip.className='bkg-stksec'; tip.style.fontWeight='normal'; tip.textContent='選好之後點世界裡任何表面就能貼上；下方工具列可以調整大小和角度。貼紙會跟著世界一起存檔。'; box.appendChild(tip); }
function stkTextDlg(){ var p=$('.bkg-stkpanel .bkg-stkbox'); if(!p) return; p.innerHTML='<div class="bkg-stkhead"><b>\uD83D\uDD24 文字方塊</b><button class="bkg-stkx">✕</button></div><textarea class="bkg-stkta" rows="3" maxlength="120" placeholder="輸入文字（可以換行）"></textarea><div class="bkg-stksec">樣式</div><div class="bkg-stkstyles"></div><button class="bkg-stkok">✅ 選好了，去貼上</button>';
  p.querySelector('.bkg-stkx').onclick=closeStickers; var ta=p.querySelector('textarea'); ['keydown','keyup','keypress','compositionstart','compositionupdate','compositionend','input'].forEach(function(ev){ ta.addEventListener(ev,function(e){ e.stopPropagation(); }); }); var sel=0, sw=p.querySelector('.bkg-stkstyles');
  STK_TS.forEach(function(s,i){ var b=document.createElement('button'); b.textContent=s[0]; b.style.background=s[2]||'linear-gradient(45deg,#888,#444)'; b.style.color=s[1]; if(i===0) b.classList.add('on'); b.onclick=function(){ sel=i; sw.querySelectorAll('button').forEach(function(q){ q.classList.remove('on'); }); b.classList.add('on'); }; sw.appendChild(b); });
  p.querySelector('.bkg-stkok').onclick=function(){ var v=ta.value.trim(); if(!v){ toast('請先輸入文字'); return; } stkPick({k:'t',v:v,st:sel}); toast('\uD83D\uDC46 點一下表面貼上文字方塊'); }; setTimeout(function(){ ta.focus(); },50); }
/* 存檔：貼紙位置存在世界裡，上傳的圖片一起打包 */
SNAPX.push(function(o){ if(!STK.length) return; o.stk=STK.map(function(s){ return [s.k,s.v,s.st||0,s.sz,s.rot||0,s.x,s.y,s.z,s.nx,s.ny,s.nz,s.yaw||0]; }); var im={}; STK.forEach(function(s){ if(s.k==='i'){ var d=stkImgGet(s.v); if(d) im[s.v]=d; } }); if(Object.keys(im).length) o.stki=im; });
SNAPL.push(function(d){ stkClearAll(); if(d.stki) for(var k in d.stki) STKIMG[k]=d.stki[k]; (d.stk||[]).forEach(function(a){ stkAdd({k:a[0],v:a[1],st:a[2],sz:a[3],rot:a[4],x:a[5],y:a[6],z:a[7],nx:a[8],ny:a[9],nz:a[10],yaw:a[11]},true); }); });
var _rwS=resetWorld; resetWorld=function(){ _rwS(); stkClearAll(); };

/* ================= v29 地底無限延伸：沒有基岩封底，往下挖會一直自動生成（越深越多稀有礦、深板岩、岩漿石、地底大洞穴） ================= */
var DEEP=new Map(), DEEPED=new Map(), DSEC=16;
function dKey(cx,cz,s){ return cx+','+cz+','+s; }
function genDeep(cx,cz,s){ var d=new Uint8Array(CH*CH*DSEC), sd=S.seed, ox=cx*CH, oz=cz*CH;
  for(var lx=0;lx<CH;lx++) for(var lz=0;lz<CH;lz++){ var wx=ox+lx, wz=oz+lz, bm=colInfo(wx,wz).biome; for(var ly=0;ly<DSEC;ly++){ var vy=s*DSEC+ly, t;
      var base=vy<-40?74:3, r=h32(wx,vy,wz,sd+57), deepK=Math.min(4,1+(-vy)/40);
      if(vy<-30&&vn3(wx/7,vy/5,wz/7,sd+61)>0.82) t=75;
      else if(r<0.0016*deepK) t=51; else if(r<0.0032*deepK) t=53+(h32(wx,vy+1,wz,sd+58)<0.5?0:1); else if(r<0.0045*deepK) t=15; else if(r<0.0062*deepK) t=55; else { t=oreAt(wx,vy,wz,0,bm,sd); if(t===3) t=base; }
      if(vy<-2&&(vn3(wx/12,vy/8,wz/12,sd+59)>0.76||(vy<-24&&vn3(wx/34,vy/14,wz/34,sd+60)>0.79))) t=0;
      d[(lx*CH+lz)*DSEC+ly]=t; } }
  var em=DEEPED.get(dKey(cx,cz,s)); if(em) em.forEach(function(t,i){ d[i]=t; }); return d; }
function deepSec(cx,cz,s,make){ var k=dKey(cx,cz,s), o=DEEP.get(k); if(!o&&make){ o={cx:cx,cz:cz,s:s,k:k,d:genDeep(cx,cz,s),mesh:null,dirty:true}; DEEP.set(k,o); } return o; }
function deepIdx(vx,vy,vz){ var cx=Math.floor(vx/CH), cz=Math.floor(vz/CH), s=Math.floor(vy/DSEC); return [cx,cz,s,((vx-cx*CH)*CH+(vz-cz*CH))*DSEC+(vy-s*DSEC)]; }
function deepGet(vx,vy,vz){ var q=deepIdx(vx,vy,vz), o=deepSec(q[0],q[1],q[2],true); return o.d[q[3]]; }
function deepPeek(vx,vy,vz){ var q=deepIdx(vx,vy,vz), o=deepSec(q[0],q[1],q[2],false); return o?o.d[q[3]]:3; }
function deepSet(vx,vy,vz,t){ var q=deepIdx(vx,vy,vz), o=deepSec(q[0],q[1],q[2],true); if(o.d[q[3]]===t) return; o.d[q[3]]=t; o.dirty=true;
  var em=DEEPED.get(o.k); if(!em){ em=new Map(); DEEPED.set(o.k,em); } em.set(q[3],t);
  var ly=vy-q[2]*DSEC, lx=vx-q[0]*CH, lz=vz-q[1]*CH;
  function dd(cx,cz,s){ var n=DEEP.get(dKey(cx,cz,s)); if(n) n.dirty=true; }
  if(ly===0) dd(q[0],q[1],q[2]-1); if(ly===DSEC-1){ if(q[2]===-1){ var c=chunks.get(ckey(q[0],q[1])); if(c){ c.dirty=true; c.urgent=true; } } else dd(q[0],q[1],q[2]+1); }
  if(lx===0) dd(q[0]-1,q[1],q[2]); if(lx===CH-1) dd(q[0]+1,q[1],q[2]); if(lz===0) dd(q[0],q[1]-1,q[2]); if(lz===CH-1) dd(q[0],q[1]+1,q[2]);
  var lk=vx+','+vy+','+vz; if(t&&BLK[t]&&BLK[t].light) lightVox.add(lk); else lightVox.delete(lk); }
function deepMesh(o){ if(o.mesh){ scene.remove(o.mesh); o.mesh.geometry.dispose(); o.mesh=null; } o.dirty=false; var P=[],N=[],U=[],C=[],I=[], OX=o.cx*CH, OZ=o.cz*CH, Y0=o.s*DSEC, d=o.d;
  function V(lx,ly,lz){ if(lx>=0&&lx<CH&&lz>=0&&lz<CH&&ly>=0&&ly<DSEC) return d[(lx*CH+lz)*DSEC+ly]; var vy=Y0+ly; if(vy>=0) return getVoxel(OX+lx,vy,OZ+lz); return deepPeek(OX+lx,vy,OZ+lz); }
  for(var lx=0;lx<CH;lx++) for(var lz=0;lz<CH;lz++) for(var ly=0;ly<DSEC;ly++){ var t=d[(lx*CH+lz)*DSEC+ly]; if(!t||t===73) continue; var bk=BLK[t];
    for(var f=0;f<6;f++){ var F=FACES[f], nb=V(lx+F.n[0],ly+F.n[1],lz+F.n[2]); if(nb&&nb!==73&&!BLK[nb].cut) continue;
      var vb=P.length/3, uv=ATL.uv(bk.t[F.s]), L=F.n[1]>0?1:F.n[1]<0?0.55:(F.n[0]?0.78:0.68);
      for(var k=0;k<4;k++){ var cc=F.c[k]; P.push((lx+cc[0])*VS,(Y0+ly+cc[1])*VH,(lz+cc[2])*VS); N.push(F.n[0],F.n[1],F.n[2]); C.push(L,L,L); }
      U.push(uv[0],uv[1],uv[0],uv[3],uv[2],uv[3],uv[2],uv[1]); I.push(vb,vb+1,vb+2,vb,vb+2,vb+3); } }
  if(!P.length) return; var g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(P,3)); g.setAttribute('normal',new T.Float32BufferAttribute(N,3)); g.setAttribute('uv',new T.Float32BufferAttribute(U,2)); g.setAttribute('color',new T.Float32BufferAttribute(C,3));
  g.setIndex(P.length/3>65000?new T.Uint32BufferAttribute(I,1):new T.Uint16BufferAttribute(I,1)); g.computeBoundingSphere(); var m=new T.Mesh(g,chunkMat); m.position.set(OX*VS,0,OZ*VS); m.receiveShadow=true; scene.add(m); o.mesh=m; }
var deepT=0, deepMsg=-1;
function deepFrame(dt){ deepT-=dt; var f=PP(), fy=Math.floor(f.y/VH), fcx=Math.floor(f.x/(CH*VS)), fcz=Math.floor(f.z/(CH*VS)), fs=Math.floor(fy/DSEC);
  if(deepT<=0){ deepT=0.25; var lo=fy<6?fs-1:-1, hi=fy<6?Math.min(-1,fs+1):-1, R=2, want=new Set();
    for(var dx=-R;dx<=R;dx++) for(var dz=-R;dz<=R;dz++) for(var s=hi;s>=lo;s--){ var k=dKey(fcx+dx,fcz+dz,s); if(fy>=6&&!DEEPED.has(k)) continue; want.add(k); }
    DEEP.forEach(function(o,k){ if(!want.has(k)){ o.meshed=false; if(o.mesh){ scene.remove(o.mesh); o.mesh.geometry.dispose(); o.mesh=null; } if(!DEEPED.has(k)&&(Math.abs(o.cx-fcx)>6||Math.abs(o.cz-fcz)>6||Math.abs(o.s-fs)>4)) DEEP.delete(k); } });
    var L=[]; want.forEach(function(k){ var p=k.split(','), o=deepSec(+p[0],+p[1],+p[2],true); if(o.dirty||!o.meshed){ var dd=(o.cx-fcx)*(o.cx-fcx)+(o.cz-fcz)*(o.cz-fcz)+(o.s-fs)*(o.s-fs)*2; L.push([dd,o]); } });
    L.sort(function(a,b){ return a[0]-b[0]; }); var t0=performance.now(); for(var i=0;i<L.length;i++){ deepMesh(L[i][1]); L[i][1].meshed=true; if(performance.now()-t0>10) break; }
    if(fy<-1&&Math.floor(-fy/50)!==deepMsg){ deepMsg=Math.floor(-fy/50); if(deepMsg>0) toast('⛏\uFE0F 地底深度 '+(-fy)+' 格：越深越容易找到鑽石、紅寶石、藍寶石！'); } }
  else DEEP.forEach(function(o){ if(o.dirty&&o.mesh) deepMesh(o); }); }
var _rwD=resetWorld; resetWorld=function(){ _rwD(); DEEP.forEach(function(o){ if(o.mesh){ scene.remove(o.mesh); o.mesh.geometry.dispose(); } }); DEEP.clear(); DEEPED.clear(); };
SNAPX.push(function(o){ if(!DEEPED.size) return; var e={}; DEEPED.forEach(function(m,k){ var a=[]; m.forEach(function(t,i){ a.push(i,t); }); if(a.length) e[k]=a; }); o.de=e; });
SNAPL.push(function(d){ DEEP.forEach(function(o){ if(o.mesh){ scene.remove(o.mesh); o.mesh.geometry.dispose(); } }); DEEP.clear(); DEEPED.clear(); if(d.de) Object.keys(d.de).forEach(function(k){ var m=new Map(), a=d.de[k]; for(var i=0;i<a.length;i+=2) m.set(a[i],a[i+1]); DEEPED.set(k,m); }); chunks.forEach(function(c){ c.dirty=true; }); });
var _efD=envFog, deepSky=null; envFog=function(){ _efD(); if(camera.position.y<-1.5){ if(!deepSky) deepSky=[scene.background.clone(),scene.fog.color.clone()]; var k=Math.min(1,(-1.5-camera.position.y)/8), c=new T.Color(0x16130f); scene.fog.color.copy(deepSky[1]).lerp(c,k); scene.background.copy(deepSky[0]).lerp(c,k); scene.fog.near=Math.min(scene.fog.near,8); scene.fog.far=Math.min(scene.fog.far,70+30*(1-k)); }
  else if(deepSky){ scene.background.copy(deepSky[0]); scene.fog.color.copy(deepSky[1]); deepSky=null; } };

/* ================= v29 水桶與流動的水：舀水、倒水、滅火；水會往下流、往旁邊擴散，挖開旁邊的方塊水會流進去 ================= */
IT('bucket','空水桶',{stack:1,emo:'\uD83E\uDEA3'}); IT('bucket_w','水桶（裝水）',{stack:1,emo:'\uD83D\uDCA7'}); RECIPES.push(R_('bucket',1,[['iron',3]],18,'工具'));
WEAP.push({id:'bucket',ico:'\uD83E\uDEA3',n:'水桶',cd:0.3,item:'bucket'}); S.bucketFull=false;
var WFQ=[], WFN=0;
function isWV(vx,vy,vz){ return getVoxel(vx,vy,vz)===73; }
function voxWL(P){ var vx=Math.floor(P.x/VS), vz=Math.floor(P.z/VS), vy=Math.floor((P.y+0.2)/VH), top=null; for(var y=vy;y<=vy+2;y++){ if(isWV(vx,y,vz)) top=y; else if(top!==null) break; } if(top===null) return -1e9; while(isWV(vx,top+1,vz)) top++; return (top+1)*VH-0.25; }
function waterPour(vx,vy,vz){ var y=vy; while(y>-200&&!getVoxel(vx,y-1,vz)) y--; setVoxel(vx,y,vz,73); var n=1, q=[[vx,y,vz,0]], seen=new Set([vx+','+vz]);
  while(q.length&&n<40){ var c=q.shift(); if(c[3]>=4) continue; [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){ var nx=c[0]+d[0], nz=c[2]+d[1], k=nx+','+nz; if(seen.has(k)||n>=40) return; seen.add(k); if(getVoxel(nx,c[1],nz)) return; if(!getVoxel(nx,c[1]-1,nz)) return; setVoxel(nx,c[1],nz,73); n++; q.push([nx,c[1],nz,c[3]+1]); }); }
  flushUrgent(); changed(); return n; }
function waterScoop(vx,vy,vz){ var q=[[vx,vy,vz]], seen=new Set([vx+','+vy+','+vz]), n=0; while(q.length&&n<48){ var c=q.shift(); if(!isWV(c[0],c[1],c[2])) continue; setVoxel(c[0],c[1],c[2],0); n++;
    [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]].forEach(function(d){ var k=(c[0]+d[0])+','+(c[1]+d[1])+','+(c[2]+d[2]); if(!seen.has(k)){ seen.add(k); q.push([c[0]+d[0],c[1]+d[1],c[2]+d[2]]); } }); }
  flushUrgent(); changed(); return n; }
/* 挖開水旁邊的方塊 → 水流進去（每 0.25 秒流一步） */
function waterFlowQueue(vx,vy,vz,dist){ if(WFQ.length<300) WFQ.push([vx,vy,vz,dist||0]); }
function waterFlowTick(){ var n=0, nq=[]; while(WFQ.length&&n<30){ var c=WFQ.shift(); n++; if(getVoxel(c[0],c[1],c[2])||c[3]>4||WFN>120) continue;
    var src=isWV(c[0],c[1]+1,c[2])||[[1,0],[-1,0],[0,1],[0,-1]].some(function(d){ return isWV(c[0]+d[0],c[1],c[2]+d[1]); });
    if(!src) continue; setVoxel(c[0],c[1],c[2],73); WFN++;
    if(!getVoxel(c[0],c[1]-1,c[2])) nq.push([c[0],c[1]-1,c[2],0]); else [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){ nq.push([c[0]+d[0],c[1],c[2]+d[1],c[3]+1]); }); }
  nq.forEach(function(c){ WFQ.push(c); }); if(n) flushUrgent(); }
var _svB=setVoxel; setVoxel=function(vx,vy,vz,t){ var was=t?0:getVoxel(vx,vy,vz); _svB(vx,vy,vz,t); if(!t&&was&&was!==73){ if(isWV(vx,vy+1,vz)||isWV(vx+1,vy,vz)||isWV(vx-1,vy,vz)||isWV(vx,vy,vz+1)||isWV(vx,vy,vz-1)){ WFN=0; waterFlowQueue(vx,vy,vz,0); } } };
var wfT=0; function bucketFrame(dt){ wfT-=dt; if(wfT<=0){ wfT=0.25; if(WFQ.length) waterFlowTick(); } }
/* 點擊：舀水或倒水 */
function seaHit(cx,cy){ var rc=canvas.getBoundingClientRect(); if(cx===null) ndc.set(0,0); else { ndc.x=((cx-rc.left)/rc.width)*2-1; ndc.y=-((cy-rc.top)/rc.height)*2+1; } ray.setFromCamera(ndc,camera); var o=ray.ray.origin, d=ray.ray.direction; if(d.y>=-0.01||o.y<WATERY) return null; var t=(WATERY-o.y)/d.y; if(t>40) return null; var p=o.clone().addScaledVector(d,t); return waterAt(p.x,p.z)?{p:p,t:t}:null; }
function bucketUse(cx,cy,full,setFull){ var h=hitAt(cx,cy,40), sh=seaHit(cx,cy);
  if(!full){ if(h&&h.voxel&&h.vtype===73){ waterScoop(h.voxel[0],h.voxel[1],h.voxel[2]); setFull(true); snd('pick'); toast('\uD83E\uDEA3 舀了一桶水'); return true; }
    if(sh&&(!h||sh.t<h.dist+0.5)){ setFull(true); snd('pick'); puff(sh.p.x,WATERY+0.2,sh.p.z,0xdff4ff,0.4,2); toast('\uD83E\uDEA3 舀了一桶水'); return true; }
    if(h&&h.voxel){ var vx=h.voxel[0]+(h.normal.x>0.5?1:h.normal.x<-0.5?-1:0), vy=h.voxel[1]+(h.normal.y>0.5?1:h.normal.y<-0.5?-1:0), vz=h.voxel[2]+(h.normal.z>0.5?1:h.normal.z<-0.5?-1:0); if(isWV(vx,vy,vz)){ waterScoop(vx,vy,vz); setFull(true); toast('\uD83E\uDEA3 舀了一桶水'); return true; } }
    toast('\uD83E\uDEA3 對著水面點一下就能舀水'); return true; }
  if(h){ var fx=h.point.x, fy=h.point.y, fz=h.point.z; if(typeof extinguishAt==='function'&&fires&&fires.size){ var near=false; fires.forEach(function(f){ if(Math.hypot(f.x-fx,f.y-fy,f.z-fz)<4) near=true; }); if(near){ extinguishAt(fx,fy,fz,4); setFull(false); for(var i=0;i<6;i++) puff(fx,fy+0.5,fz,0xdff4ff,0.5,2); toast('\uD83D\uDCA6 火被撲滅了！'); return true; } } }
  if(h&&h.voxel){ var nx=h.voxel[0]+Math.round(h.normal.x), ny=h.voxel[1]+Math.round(h.normal.y), nz=h.voxel[2]+Math.round(h.normal.z); if(getVoxel(nx,ny,nz)){ toast('這裡放不下水'); return true; } var n=waterPour(nx,ny,nz); setFull(false); snd('bump'); toast('\uD83D\uDCA7 倒出水（'+n+' 格）'); return true; }
  if(h&&h.pid!==undefined){ toast('要倒在方塊上'); return true; } toast('對著地面點一下倒水'); return true; }
var _fwB=fireWeapon; fireWeapon=function(cx,cy){ if(S.weapon!=='bucket') return _fwB(cx,cy); if(S.driving) return false;
  if(S.mode==='survival'){ var hasF=countItem('bucket_w')>0, hasE=countItem('bucket')>0; if(!hasF&&!hasE){ toast('還沒有水桶：用 3 個鐵錠合成'); return true; }
    return bucketUse(cx,cy,hasF&&!hasE?true:(hasF&&S.bucketPref!=='empty'),function(f){ if(f){ takeItem('bucket',1); addItem('bucket_w',1); } else { takeItem('bucket_w',1); addItem('bucket',1); } renderHotbar(); }); }
  return bucketUse(cx,cy,S.bucketFull,function(f){ S.bucketFull=f; }); };
var _ssB=survivalSecondary; survivalSecondary=function(cx,cy){ var s=selItem(); if(s&&(s.id==='bucket'||s.id==='bucket_w')&&!hero.dead){ bucketUse(cx,cy,s.id==='bucket_w',function(f){ if(f){ takeItem('bucket',1); addItem('bucket_w',1); } else { takeItem('bucket_w',1); addItem('bucket',1); } renderHotbar(); }); return; } return _ssB(cx,cy); };
/* 水方塊的外觀：放進每個區塊的水面網格裡（半透明、會晃動） */
var _wmB=waterMesh; waterMesh=function(ch){ _wmB(ch); if(ch.wvmesh){ scene.remove(ch.wvmesh); ch.wvmesh.geometry.dispose(); ch.wvmesh=null; } if(!ch.data) return; var d=ch.data, P=[],C=[],U=[],I=[], n=0, OX=ch.cx*CH, OZ=ch.cz*CH, has=false;
  for(var i=0;i<d.length;i++) if(d[i]===73){ has=true; break; } if(!has) return;
  function V(lx,vy,lz){ if(vy<0) return 3; if(vy>=WH) return 0; if(lx>=0&&lx<CH&&lz>=0&&lz<CH) return d[(lx*CH+lz)*WH+vy]; return getVoxel(OX+lx,vy,OZ+lz); }
  for(var lx=0;lx<CH;lx++) for(var lz=0;lz<CH;lz++) for(var vy=0;vy<WH;vy++){ if(d[(lx*CH+lz)*WH+vy]!==73) continue; var topW=V(lx,vy+1,lz)===73;
    for(var f=0;f<6;f++){ var F=FACES[f], nb=V(lx+F.n[0],vy+F.n[1],lz+F.n[2]); if(nb===73||(nb&&!BLK[nb].cut)) continue;
      var k=F.n[1]>0?1:0.82; for(var q=0;q<4;q++){ var cc=F.c[q], yy=(vy+cc[1])*VH; if(cc[1]===1&&!topW) yy-=0.3; P.push((lx+cc[0])*VS,yy,(lz+cc[2])*VS); C.push(0.25*k,0.6*k,0.88*k); }
      U.push(0,0,0,1,1,1,1,0); I.push(n,n+1,n+2,n,n+2,n+3); n+=4; } }
  if(!n) return; var g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(P,3)); g.setAttribute('color',new T.Float32BufferAttribute(C,3)); g.setAttribute('uv',new T.Float32BufferAttribute(U,2)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingSphere();
  var me=new T.Mesh(g,WMAT); me.position.set(OX*VS,0,OZ*VS); me.renderOrder=2; scene.add(me); ch.wvmesh=me; };
var _ucB=unloadChunk; unloadChunk=function(ch){ if(ch.wvmesh){ scene.remove(ch.wvmesh); ch.wvmesh.geometry.dispose(); ch.wvmesh=null; } _ucB(ch); };

/* ================= v29 更多樣的食物，而且都能擺出來（放在桌上、地上，點一下就能吃） ================= */
CATS.push(['food','食物']); CATCOLOR.food=6;
var FDM={plate:SM({color:0xffffff,roughness:0.35}),bowl:SM({color:0xf2efe8,roughness:0.3}),cup:SM({color:0xf6f0e6,roughness:0.25,transparent:true,opacity:0.85}),bun:SM({color:0xd9963f,roughness:0.6}),meat:SM({color:0x6b3a1f,roughness:0.7}),
  green:SM({color:0x5bbf4a,roughness:0.7}),cheese:SM({color:0xffcf33,roughness:0.5}),rice:SM({color:0xfafaf2,roughness:0.8}),salmon:SM({color:0xff8a5c,roughness:0.5}),soup:SM({color:0xc77a3a,roughness:0.25}),
  noodle:SM({color:0xf3dc8a,roughness:0.6}),tea:SM({color:0xc8996a,roughness:0.3}),pearl:SM({color:0x2a1a12,roughness:0.3}),cream:SM({color:0xfff4e0,roughness:0.6}),pink:SM({color:0xff8ac0,roughness:0.5}),
  choc:SM({color:0x5a3220,roughness:0.5}),red:SM({color:0xd9362f,roughness:0.5}),fried:SM({color:0xc9802e,roughness:0.75}),yellow:SM({color:0xffe066,roughness:0.6}),orange:SM({color:0xff9a2a,roughness:0.6})};
function fdPlate(){ return cyl(0.75,0.6,0.08,20,0,0.04,0); }
var FOODS=[
 ['pizza','披薩',8,'\uD83C\uDF55',function(){ return [[cyl(0.68,0.68,0.1,20,0,0.13,0),1],[cyl(0.6,0.6,0.04,20,0,0.2,0),2],[cyl(0.1,0.1,0.03,8,0.25,0.23,0.1),3],[cyl(0.1,0.1,0.03,8,-0.2,0.23,-0.2),3],[cyl(0.1,0.1,0.03,8,0.05,0.23,0.35),3]]; },[FDM.bun,FDM.cheese,FDM.red],[['wheat',2],['meat',1],['berry',1]],18],
 ['burger','漢堡',9,'\uD83C\uDF54',function(){ var t=new T.SphereGeometry(0.4,14,8,0,Math.PI*2,0,Math.PI/2); t.translate(0,0.48,0); return [[cyl(0.4,0.38,0.12,16,0,0.16,0),1],[cyl(0.42,0.42,0.1,16,0,0.27,0),2],[cyl(0.44,0.44,0.03,16,0,0.34,0),3],[cyl(0.43,0.43,0.04,16,0,0.38,0),4],[t,1]]; },[FDM.bun,FDM.meat,FDM.cheese,FDM.green],[['bread',1],['meat',1],['carrot',1]],18],
 ['sushi','壽司',6,'\uD83C\uDF63',function(){ var p=[]; for(var i=0;i<3;i++){ p.push([bx(0.3,0.16,0.5,-0.4+i*0.4,0.16,0),1],[bx(0.32,0.06,0.54,-0.4+i*0.4,0.27,0),2]); } return p; },[FDM.rice,FDM.salmon],[['fish_sardine',1],['wheat',1]],18],
 ['ramen','拉麵',10,'\uD83C\uDF5C',function(){ return [[cyl(0.55,0.35,0.42,20,0,0.25,0),1],[cyl(0.5,0.5,0.03,20,0,0.43,0),2],[cyl(0.3,0.3,0.04,12,0.1,0.46,0.05),3],[cyl(0.12,0.12,0.05,10,-0.2,0.47,-0.15),4],[bx(0.25,0.03,0.12,-0.15,0.47,0.2),5]]; },[FDM.bowl,FDM.soup,FDM.noodle,FDM.cream,FDM.meat],[['wheat',2],['meat',1],['mushroom',1]],19],
 ['beefnoodle','牛肉麵',11,'\uD83C\uDF5C',function(){ return [[cyl(0.55,0.35,0.42,20,0,0.25,0),1],[cyl(0.5,0.5,0.03,20,0,0.43,0),2],[bx(0.2,0.1,0.2,0.15,0.47,0.1),3],[bx(0.2,0.1,0.2,-0.15,0.47,-0.05),3],[bx(0.08,0.04,0.08,0,0.48,0.25),4]]; },[FDM.bowl,FDM.soup,FDM.meat,FDM.green],[['wheat',2],['rawmeat',2]],19],
 ['friedrice','炒飯',9,'\uD83C\uDF5B',function(){ var d=new T.SphereGeometry(0.45,14,8,0,Math.PI*2,0,Math.PI/2); d.scale(1,0.55,1); d.translate(0,0.08,0); return [[d,1],[cyl(0.06,0.06,0.04,6,0.15,0.3,0.1),2],[cyl(0.05,0.05,0.04,6,-0.1,0.31,-0.12),3]]; },[FDM.yellow,FDM.green,FDM.orange],[['wheat',2],['carrot',1]],19],
 ['dumpling','水餃',7,'\uD83E\uDD5F',function(){ var p=[]; [[0,0],[0.32,0.2],[-0.32,0.2],[0.3,-0.25],[-0.3,-0.25]].forEach(function(q){ var g=new T.SphereGeometry(0.18,10,6); g.scale(1.3,0.7,0.8); g.translate(q[0],0.16,q[1]); p.push([g,1]); }); return p; },[FDM.cream],[['wheat',2],['rawmeat',1]],19],
 ['milktea','珍珠奶茶',4,'\uD83E\uDDCB',function(){ return [[cyl(0.26,0.2,0.85,14,0,0.5,0),1],[cyl(0.24,0.2,0.6,14,0,0.38,0),2],[cyl(0.18,0.18,0.1,10,0,0.14,0),3],[cyl(0.04,0.04,0.5,6,0.06,1.0,0),4]]; },[FDM.cup,FDM.tea,FDM.pearl,FDM.pink],[['wheat',1],['berry',2]],18],
 ['icecream','冰淇淋',3,'\uD83C\uDF66',function(){ var c=new T.ConeGeometry(0.2,0.55,12); c.rotateX(Math.PI); c.translate(0,0.4,0); return [[c,1],[sph(0.22,0,0.75,0),2],[sph(0.16,0,0.95,0),3]]; },[FDM.bun,FDM.cream,FDM.pink],[['b14',1],['berry',1]],18],
 ['donut','甜甜圈',4,'\uD83C\uDF69',function(){ var a=new T.TorusGeometry(0.28,0.13,10,18); a.rotateX(Math.PI/2); a.translate(0,0.2,0); var b=new T.TorusGeometry(0.28,0.135,10,18,Math.PI*2); b.rotateX(Math.PI/2); b.scale(1,0.5,1); b.translate(0,0.27,0); return [[a,1],[b,2]]; },[FDM.bun,FDM.pink],[['wheat',2],['berry',1]],19],
 ['pancake','鬆餅',6,'\uD83E\uDD5E',function(){ var p=[]; for(var i=0;i<4;i++) p.push([cyl(0.42,0.42,0.08,18,0,0.12+i*0.09,0),1]); p.push([bx(0.16,0.06,0.16,0,0.5,0),2]); p.push([cyl(0.36,0.36,0.02,18,0,0.47,0),3]); return p; },[FDM.bun,FDM.cheese,FDM.choc],[['wheat',2],['apple',1]],19],
 ['salad','沙拉',5,'\uD83E\uDD57',function(){ var p=[[cyl(0.55,0.35,0.3,18,0,0.18,0),1]]; for(var i=0;i<7;i++){ var a=i*0.9; p.push([sph(0.13,Math.sin(a)*0.25,0.36,Math.cos(a)*0.25),i%3===0?3:2]); } return p; },[FDM.bowl,FDM.green,FDM.red],[['carrot',1],['apple',1],['berry',1]],18],
 ['hotdog','熱狗',6,'\uD83C\uDF2D',function(){ return [[bx(0.9,0.18,0.3,0,0.17,0),1],[cylX(0.1,1.0,10,0,0.3,0),2],[bx(0.7,0.03,0.06,0,0.41,0),3]]; },[FDM.bun,FDM.red,FDM.cheese],[['bread',1],['rawmeat',1]],19],
 ['friedchicken','炸雞',9,'\uD83C\uDF57',function(){ var p=[]; [[0,0],[0.3,0.2],[-0.28,0.15]].forEach(function(q,i){ var g=new T.SphereGeometry(0.22,10,8); g.scale(1,0.8,1.4); g.rotateY(i); g.translate(q[0],0.2,q[1]); p.push([g,1]); }); return p; },[FDM.fried],[['rawmeat',2],['wheat',1]],19],
 ['cookie','餅乾',2,'\uD83C\uDF6A',function(){ var p=[]; for(var i=0;i<4;i++) p.push([cyl(0.2,0.2,0.06,14,-0.3+i*0.2,0.12+i*0.02,(i%2)*0.15),1]); return p; },[FDM.fried],[['wheat',1],['berry',1]],19],
 ['fruitplate','水果拼盤',6,'\uD83C\uDF49',function(){ var w=new T.CylinderGeometry(0.35,0.35,0.1,16,1,false,0,Math.PI); w.rotateX(Math.PI/2); w.translate(-0.2,0.3,0); return [[w,1],[sph(0.14,0.25,0.2,0.15),2],[sph(0.12,0.3,0.2,-0.2),3],[sph(0.1,0.05,0.18,0.3),4]]; },[FDM.red,FDM.red,FDM.green,FDM.orange],[['apple',2],['melon',1],['berry',1]],18]];
FOODS.forEach(function(f){ IT(f[0],f[1],{food:f[2],emo:f[3],piece:'FD_'+f[0],stack:16});
  D('FD_'+f[0],f[1],'food',2,2,2,function(){ return {parts:[[fdPlate(),0]].concat(f[4]())}; },{acc:f[5],dc:0,food:f[0]}); RECIPES.push(R_(f[0],f[0]==='cookie'?4:1,f[6],f[7],'食物')); });
[['cake','蛋糕',function(){ return [[cyl(0.55,0.55,0.45,18,0,0.3,0),1],[cyl(0.56,0.56,0.08,18,0,0.55,0),2],[sph(0.08,0,0.66,0),3]]; },[FDM.cream,FDM.pink,FDM.red]],['bento','便當',function(){ return [[bx(1.1,0.25,0.8,0,0.17,0),1],[bx(0.5,0.08,0.7,-0.26,0.3,0),2],[bx(0.25,0.1,0.3,0.2,0.32,0.15),3],[bx(0.25,0.1,0.3,0.2,0.32,-0.18),4]]; },[FDM.choc,FDM.rice,FDM.meat,FDM.green]],
 ['bread','麵包',function(){ var g=new T.SphereGeometry(0.4,12,8); g.scale(1.3,0.6,0.8); g.translate(0,0.25,0); return [[g,1]]; },[FDM.bun]],['apple','蘋果',function(){ return [[sph(0.25,0,0.3,0),1],[cyl(0.03,0.03,0.15,6,0,0.6,0),2]]; },[FDM.red,FDM.choc]]].forEach(function(f){ if(!ITEMS[f[0]]) return; ITEMS[f[0]].piece='FD_'+f[0]; D('FD_'+f[0],f[1],'food',2,2,2,function(){ return {parts:[[fdPlate(),0]].concat(f[2]())}; },{acc:f[3],dc:0,food:f[0]}); });
if(PROF.baker) PROF.baker.trades.push(['買',[['coin',2]],['pizza',1]],['買',[['coin',2]],['burger',1]],['買',[['coin',1]],['milktea',2]],['買',[['coin',1]],['donut',3]]);
if(PROF.chef&&PROF.chef.trades) PROF.chef.trades.push(['買',[['coin',3]],['ramen',1]],['買',[['coin',3]],['beefnoodle',1]],['買',[['coin',2]],['sushi',2]],['買',[['coin',2]],['dumpling',2]],['買',[['coin',2]],['friedchicken',1]]);
if(PROF.fruiter) PROF.fruiter.trades.push(['買',[['coin',2]],['fruitplate',1]],['買',[['coin',1]],['salad',1]]);
/* 生存：拿著食物點桌子（或吃飽時點地面）會擺出來；點擺好的食物就吃掉 */
var _ssF=survivalSecondary; survivalSecondary=function(cx,cy){ var s=selItem(), it=s&&ITEMS[s.id];
  if(it&&it.food&&it.piece&&!hero.dead){ var h=cx===null?hitAt(null,null):hitAt(cx,cy); if(h&&reachOK(h)&&(h.pid!==undefined||hero.food>=20)&&!(h.pid!==undefined&&DEF[(pieces.get(h.pid)||{}).t]&&DEF[pieces.get(h.pid).t].food)){
      var r=((Math.round(-cam.theta/(Math.PI/2))%4)+4)%4, pl=placementFor(h,it.piece,r); if(pl){ addPiece({t:it.piece,x:pl.x,y:pl.y,z:pl.z,r:r,c:0,m:0}); useSel(1); snd('place'); changed(); toast('\uD83C\uDF7D 擺好了！點一下就能吃'); return; } } }
  return _ssF(cx,cy); };
var _vtF=villTap; villTap=function(cx,cy){ if(S.walking&&!S.driving){ var h=hitAt(cx,cy); if(h&&h.pid!==undefined){ var p=pieces.get(h.pid), d=p&&DEF[p.t]; if(d&&d.food&&Math.hypot(p.x-hero.pos.x,p.z-hero.pos.z)<10){ var it=ITEMS[d.food];
      if(S.mode==='survival'){ if(hero.food<20){ hero.food=Math.min(20,hero.food+(it.food||2)); renderStats(); toast('\uD83D\uDE0B 吃了'+it.n); } else { addItem(d.food,1); renderHotbar(); toast('收起了'+it.n); } removePiece(p.id); snd('eat'); changed(); }
      else { snd('eat'); toast('\uD83D\uDE0B '+it.n+'看起來好好吃！（生存模式點一下就能吃）'); } return true; } } } return _vtF(cx,cy); };
