/* 積木創作家 3D 模組 12-space-company：太空、公司園區、豪宅 */

/* ================= v40 掃黑加強：路面警力、臨檢站、警方追緝 ================= */
var SW40={cars:0,chase:null,acc:0,fixed:[],extra:[],cpMesh:[]};
function sw40Town(){ var P=PP(), L=nearestTowns(P.x,P.z,1)[0]; return L?L.c:null; }
/* ---- 路面警車：掃黑期間新出現的車有一部分是警車（車頂紅藍排燈） ---- */
function copify40(c){ if(c.cop40) return; c.cop40=1; try{ var lb={t:'LBRB',c:0,m:0}, o=buildObj('LBRB',matsFor(lb),lb), bb=new T.Box3().setFromObject(c.g); o.position.set(0,bb.max.y-c.g.position.y+0.05,0); o.scale.set(0.75,1,0.75); c.g.add(o); c.lb40=o;
  var tg=m37label('\uD83D\uDE93 掃黑巡邏','#7fb6ff'); scene.remove(tg); tg.scale.set(6,1.35,1); tg.position.set(0,bb.max.y-c.g.position.y+2.4,0); c.g.add(tg); c.tg40=tg; c.vmax=(c.vmax||9)*1.15; }catch(e){ bkgErr(e,'copify40'); } }
var _aiMake40=aiMake; aiMake=function(x,y,z,ang){ var c=_aiMake40(x,y,z,ang); try{ if(c&&sweeping()&&Math.random()<0.5) copify40(c); }catch(e){ bkgErr(e,'aiMake40'); } return c; };
var _trafTick40=trafTick; trafTick=function(){ _trafTick40(); try{ if(sweeping()){ var tier=(typeof PERF==='object'&&PERF.tier!==undefined)?PERF.tier:1; AI_MAX=Math.min(tier===0?9:22,AI_MAX+6); } }catch(e){ bkgErr(e,'traf40'); } };
function cops40(){ var n=0; ai.forEach(function(c){ if(c.cop40) n++; }); return n+SW40.extra.length+(SW40.chase?SW40.chase.cars.length:0); }
/* ---- 臨檢站：在城市道路上擺拒馬、三角錐、員警與警車，AI 車流會減速繞過 ---- */
function roadSpot40(c,used){ var C=cCenter(c), best=null;
  for(var k=0;k<80&&!best;k++){ var a=Math.random()*Math.PI*2, d=18+Math.random()*60, x=Math.round(C.x+Math.cos(a)*d), z=Math.round(C.z+Math.sin(a)*d), g=roadAt(x,z,C.y); if(g===null) continue;
    if(used.some(function(u){ return Math.hypot(u.x-x,u.z-z)<30; })) continue;
    var ex=0, ez=0; for(var i=1;i<8;i++){ if(roadAt(x+i,z,g)!==null) ex++; if(roadAt(x-i,z,g)!==null) ex++; if(roadAt(x,z+i,g)!==null) ez++; if(roadAt(x,z-i,g)!==null) ez++; }
    if(ex>=13&&ez>=13) continue; best={x:x,z:z,y:g,ax:ez>=ex?'z':'x'}; }
  return best; }
function cpBuild40(cp){ var Y=Math.round(cp.y/PH), along=cp.ax, ids=[];
  function put(t,dx,dz,r){ var o={t:t,x:Math.round(cp.x+(along==='z'?dx:dz)),y:Y,z:Math.round(cp.z+(along==='z'?dz:dx)),r:r||0,c:t==='TCONE'?4:0,m:0}; if(addPiece(o,true)) ids.push({t:t,x:o.x,y:o.y,z:o.z}); }
  put('BARRIER',-3,0,along==='z'?1:0); put('BARRIER',2,0,along==='z'?1:0); [-6,-4,4,6].forEach(function(d){ put('TCONE',d*0.5,-6); put('TCONE',d*0.5,6); }); put('ROTBEACON',-5,1);
  cp.ids=ids; flushUrgent(); }
function cpVis40(cp){ var Y=cp.y, ox=along40(cp,1,0), oz=along40(cp,0,1); var g=new T.Group();
  try{ var ch={t:'CAR',c:0,m:0}, bd={t:'SEDAN',c:0,m:0}, o1=buildObj('CAR',matsFor(ch),ch), o2=buildObj('SEDAN',matsFor(bd),bd), lb={t:'LBRB',c:0,m:0}, o3=buildObj('LBRB',matsFor(lb),lb); o2.position.y=1.2; o3.position.y=3.15; o3.scale.set(0.75,1,0.75); g.add(o1); g.add(o2); g.add(o3); }catch(e){ bkgErr(e,'cpVis40'); }
  g.position.set(cp.x+ox*7,Y,cp.z+oz*7); g.rotation.y=cp.ax==='z'?0:Math.PI/2; scene.add(g); SW40.cpMesh.push(g);
  var lab=m37label('\uD83D\uDE94 掃黑臨檢站','#ff6060'); lab.scale.set(11,2.4,1); lab.position.set(cp.x,Y+7,cp.z); SW40.cpMesh.push(lab);
  [[2.2,-4],[-2.2,-4],[0,5]].forEach(function(q){ var x=cp.x+(cp.ax==='z'?q[0]:q[1]), z=cp.z+(cp.ax==='z'?q[1]:q[0]), v=addVill('police',x,groundAt(x,z,Y+3),z,{keep:true}); if(v){ v.fix40=1; v.yaw=Math.random()*6.28; SW40.fixed.push(v); } }); }
function along40(cp,a,b){ return cp.ax==='z'?a:b; }
function cpClear40(s){ (s&&s.cp||[]).forEach(function(cp){ (cp.ids||[]).forEach(function(q){ pieces.forEach(function(p){ if(p.t===q.t&&p.x===q.x&&p.y===q.y&&p.z===q.z) removePiece(p.id,true); }); }); }); if(s) s.cp=[];
  SW40.cpMesh.forEach(function(m){ scene.remove(m); }); SW40.cpMesh=[]; SW40.fixed.concat(SW40.extra).forEach(function(v){ if(vills.indexOf(v)>=0) removeVill(v); }); SW40.fixed=[]; SW40.extra=[]; try{ flushUrgent(); changed(); }catch(e){ bkgErr(e,'cpClear40'); } }
function cpSetup40(s){ var c=sw40Town(); if(!c) return; s.cp=[]; var n=2+Math.floor(Math.random()*3); for(var i=0;i<n;i++){ var sp=roadSpot40(c,s.cp); if(!sp) break; sp.town=c.name; sp.cd=0; s.cp.push(sp); cpBuild40(sp); cpVis40(sp); }
  if(s.cp.length) toast('\uD83D\uDEA7 '+c.name+' 設立 '+s.cp.length+' 處臨檢站，路上警力增加'); changed(); }
var _sweepStart40=sweepStart; sweepStart=function(s){ _sweepStart40(s); try{ cpSetup40(s); s.cops0=1; }catch(e){ bkgErr(e,'cpSetup40'); } };
var _npcOv40=npcOverride; npcOverride=function(v,dt,dHero){ if(v.fix40){ var P=PP(); v.yaw=Math.atan2(P.x-v.x,P.z-v.z); v.obj.rotation.y=v.yaw; return {stop:true}; } return _npcOv40(v,dt,dHero); };
/* ---- 被攔下臨檢 ---- */
function vehSpeed40(){ return S.driving&&veh?Math.abs(veh.speed||0):0; }
function cpCheck40(){ var s=sweepS(); if(!sweeping()||!s.cp||!s.cp.length||SW40.chase||inJail()) return; var P=PP();
  s.cp.forEach(function(cp){ if(SW40.busy) return; var d=Math.hypot(P.x-cp.x,P.z-cp.z); if(d>9||Math.abs(P.y-cp.y)>6||cp.cd>G38.clock) return; cp.cd=G38.clock+90;
    if(G38.cop){ G38.merit+=4; toast('\uD83D\uDC6E 你出示警察證，順便協助臨檢（功績 +4）'); return; }
    if(vehSpeed40()>12){ heat(12,'高速闖越臨檢站'); chase40('闖越臨檢'); return; }
    cpStop40(cp); }); }
function cpStop40(cp){ SW40.busy=1; var g=gang(), d=G38.dirty, bribeV=Math.round(clamp38(20000+d*0.02,20000,400000));
  choice('\uD83D\uDE94 掃黑臨檢','警員：「掃黑專案臨檢，請出示證件，'+(S.driving?'車子熄火、打開後車廂。':'包包打開讓我們看一下。')+'」',[
    {l:'\uD83E\uDEAA 配合臨檢',s:'沒問題就放行；身上黑錢多或被列管會出事',fn:function(){ SW40.busy=0; cpInspect40(cp); }},
    {l:'\uD83E\uDDE7 塞紅包「通融」',s:'約 '+fm(bribeV)+'，員警可能收、也可能當場逮你行賄',fn:function(){ SW40.busy=0; var r=payAny(bribeV,'臨檢塞紅包'); if(!r) { cpInspect40(cp); return; } var hon=rnd38(0.1,0.95), ok=Math.random()>hon*0.75; if(ok){ heat(3); toast('\uD83E\uDD2B 員警收下，揮手讓你過去'); } else { heat(14,'行賄員警被當場拒絕'); caseAdd(16,'臨檢行賄員警'); toast('\uD83D\uDEA8 員警拒收並依法偵辦行賄（被查風險大增）'); } g38Save(); }},
    {l:S.driving?'\uD83D\uDE97 踩油門闖過去':'\uD83C\uDFC3 拔腿就跑',s:'警方會追你一陣子，被追到就被逮捕',fn:function(){ SW40.busy=0; heat(10,'拒絕臨檢逃逸'); chase40('拒絕臨檢'); }} ]); }
function cpInspect40(cp){ var s=sweepS(), g=gang(), d=G38.dirty, found=[], fine=0;
  if(d>200000&&Math.random()<0.25+(s.listed?0.3:0)+Math.min(0.25,d/2e7)){ var cut=Math.round(d*rnd38(0.2,0.4)); Economy.withdraw('black',cut,'臨檢查扣來源不明現金',null,'black'); found.push('查扣來源不明現金 '+fm(cut)); heat(8); caseAdd(10,'臨檢查獲大量現金'); }
  if(S.weapon&&S.weapon!=='none'&&!mil40()&&Math.random()<0.7){ fine+=30000; found.push('攜帶違禁武器（罰鍰 3 萬，武器收繳）'); try{ selWeapon('none'); }catch(e){ bkgErr(e,'cpInspect40'); } }
  if(S.driving&&veh&&veh.items.some(function(it){ var d=DEF[it.t]; return d.mil40!==undefined&&!d.air40&&!d.ufo40; })&&!mil40()){ fine+=200000; found.push('非軍職人員駕駛軍用車輛（罰鍰 20 萬）'); heat(10); }
  if(g&&s.listed&&Math.random()<0.4){ toast('⛓ 你是治平對象，臨檢時被當場帶回警局'); arrest40('臨檢時被認出是治平對象',90); return; }
  if(fine){ if(!payAny(fine,'臨檢罰鍰')){ Economy.withdraw('player',Math.min(CAR.money||0,fine),'臨檢罰鍰（強制執行）',null,'exp'); } }
  if(found.length){ snd('err'); choice('\uD83D\uDE94 臨檢結果',found.join('；'),[{l:'好',fn:function(){}}]); } else { snd('pick'); toast('✅ 臨檢通過，警員：「謝謝配合，行車平安。」'); } g38Save(); }
function arrest40(why,sec){ var s=sweepS(), keep=Math.round(G38.dirty*0.5); if(keep>0) Economy.withdraw('black',keep,'逮捕時查扣黑錢',null,'black'); G38.jail=G38.clock+(sec||60); G38.rec=(G38.rec||0)+1; heat(-15); g38log('⛓ 被捕：'+why); toast('⛓ 被捕：'+why+'（查扣黑錢一半、拘留 '+(sec||60)+' 秒）'); snd('err');
  try{ if(S.driving) exitVehicle(); }catch(e){ bkgErr(e,'arrest40'); } g38Save(); }
/* ---- 警方追緝：警車直接追你，靠近又停下就被逮 ---- */
function chase40(why){ if(SW40.chase) return; var P=PP(), C={t:0,why:why,cars:[],near:0,far:0}; SW40.chase=C;
  var n=2+(sweeping()?1:0); for(var i=0;i<n;i++){ var a=Math.random()*Math.PI*2, x=P.x+Math.cos(a)*35, z=P.z+Math.sin(a)*35, g=new T.Group();
    try{ var ch={t:'CAR',c:0,m:0}, bd={t:'SEDAN',c:0,m:0}, lb={t:'LBRB',c:0,m:0}, o1=buildObj('CAR',matsFor(ch),ch), o2=buildObj('SEDAN',matsFor(bd),bd), o3=buildObj('LBRB',matsFor(lb),lb); o2.position.y=1.2; o3.position.y=3.15; o3.scale.set(0.75,1,0.75); g.add(o1); g.add(o2); g.add(o3); }catch(e){ bkgErr(e,'chase40'); }
    g.position.set(x,groundAt(x,z,P.y+8),z); scene.add(g); C.cars.push({g:g,sp:0}); }
  siren(); toast('\uD83D\uDEA8 警方追緝中！甩開警車 140 公尺以上，或撐過 75 秒'); }
function chaseUpd40(dt){ var C=SW40.chase; if(!C) return; C.t+=dt; var P=PP(), slow=(S.driving?vehSpeed40()<3:true), minD=1e9, vp=vehSpeed40();
  C.cars.forEach(function(k){ var p=k.g.position, dx=P.x-p.x, dz=P.z-p.z, d=Math.hypot(dx,dz); minD=Math.min(minD,d); var want=Math.min(30,Math.max(12,vp+5)); if(d<6) want=Math.min(want,d); k.sp+=(want-k.sp)*Math.min(1,dt*1.5);
    if(d>0.5){ var st=Math.min(d,k.sp*dt); p.x+=dx/d*st; p.z+=dz/d*st; } var gy=groundAt(p.x,p.z,p.y+4); p.y+=(gy-p.y)*Math.min(1,dt*8); k.g.rotation.y=Math.atan2(dx,dz); });
  if(minD<5.5&&slow){ C.near+=dt; if(C.near>1.5){ chaseEnd40(false); return; } } else C.near=Math.max(0,C.near-dt);
  if(minD>140) C.far+=dt; else C.far=0;
  if(C.far>6||C.t>75){ chaseEnd40(true); } }
function chaseEnd40(esc){ var C=SW40.chase; if(!C) return; C.cars.forEach(function(k){ scene.remove(k.g); }); SW40.chase=null;
  if(esc){ heat(4); toast('\uD83D\uDE2E\u200D\uD83D\uDCA8 甩掉警方了（被查風險 +4）'); g38log('\uD83D\uDE97 甩開警方追緝'); } else arrest40(C.why+'後被警方追上',sweeping()?120:60); g38Save(); }
/* ---- 掃黑期間徒步巡邏的員警 ---- */
function patrol40(){ var s=sweepS(); if(!sweeping()){ return; } var P=PP(), t=townAt(Math.floor(P.x/VS),Math.floor(P.z/VS)); SW40.extra=SW40.extra.filter(function(v){ return vills.indexOf(v)>=0; });
  if(!t||SW40.extra.length>=4) return; var a=Math.random()*6.28, x=P.x+Math.cos(a)*30, z=P.z+Math.sin(a)*30, v=addVill('police',x,groundAt(x,z,P.y+10),z,{keep:true}); if(v){ v.sw40=1; SW40.extra.push(v); } }
/* ---- 掛到現有掃黑流程 ---- */
var _sweepTick40=sweepTick; sweepTick=function(){ var was=sweeping(); _sweepTick40(); var s=sweepS();
  if(was&&!sweeping()){ cpClear40(s); ai.forEach(function(c){ if(c.cop40&&c.tg40){ c.g.remove(c.tg40); } }); }
  if(sweeping()){ if(s.cp&&s.cp.length&&!SW40.cpMesh.length){ s.cp.forEach(function(cp){ var any=0; (cp.ids||[]).forEach(function(q){ pieces.forEach(function(p){ if(p.t===q.t&&p.x===q.x&&p.z===q.z) any=1; }); }); if(!any) cpBuild40(cp); cpVis40(cp); }); } patrol40(); }
  else if(s.cp&&s.cp.length) cpClear40(s); };
var _wu40=workUpdate; workUpdate=function(dt){ _wu40(dt); if(!gameOn()) return; try{ chaseUpd40(Math.min(dt,0.1)); SW40.acc+=dt; if(SW40.acc>=0.5){ SW40.acc=0; cpCheck40(); } }catch(e){ bkgErr(e,'v40a'); } };
var _hud40=g38hud; g38hud=function(){ _hud40(); var el=$('.bkg-g38hud'); if(!el) return; var s=sweepS(), add='';
  if(sweeping()) add='\uD83D\uDE93 路面警力 '+cops40()+'　\uD83D\uDEA7 臨檢站 '+((s.cp||[]).length)+' 處';
  if(SW40.chase) add=(add?add+'<br>':'')+'\uD83D\uDEA8 警方追緝中 '+Math.max(0,Math.ceil(75-SW40.chase.t))+' 秒';
  if(add&&el.innerHTML.indexOf('路面警力')<0&&el.innerHTML.indexOf('追緝中')<0){ el.innerHTML=(el.innerHTML?el.innerHTML+'<br>':'')+add; el.style.display='block'; } };
var _gangV40=G38V.gang; G38V.gang=function(){ var h=_gangV40(), s=sweepS(); if(sweeping()) h=h.replace('</div>','<br>\uD83D\uDE93 路面警力 '+cops40()+' 台／人　\uD83D\uDEA7 臨檢站 '+((s.cp||[]).length)+' 處（'+((s.cp||[])[0]?escHTML(s.cp[0].town):'')+'）：靠近會被攔查，帶大量黑錢、武器或開軍車最危險</div>'); return h; };
var _rw40=resetWorld; resetWorld=function(){ _rw40.apply(this,arguments); try{ if(SW40.chase) chaseEnd40(true); SW40.cpMesh.forEach(function(m){ scene.remove(m); }); SW40.cpMesh=[]; SW40.fixed=[]; SW40.extra=[]; }catch(e){ bkgErr(e,'rw40'); } };

/* ================= v40 中央部會（依台灣政府機關）：國稅局、關務署、海巡署、國際貿易署、民用航空局、移民署、航空公司 ================= */
function V40(){ var o=G38.v40; if(!o||typeof o!=='object') o=G38.v40={}; o.tax=o.tax||{inc:0,dec:-1,owe:0,due:0,late:0,plan:0,y:1,paid:0,hist:[]}; o.site=o.site||{}; o.tend=Array.isArray(o.tend)?o.tend:[]; o.mil=o.mil||null; o.milMax=o.milMax===undefined?-1:o.milMax; o.space=o.space||{sat:[],trips:0,he3:0,moon:0,flag:0}; o.res=o.res||{}; o.mods=o.mods||{}; o.ufo=o.ufo||{seen:0,kill:0,contact:0}; return o; }
if(G38.opts.tax===undefined) G38.opts.tax=true;
LIC38.trade={n:'出進口廠商登記（國際貿易署）',fee:2000,q:'biz',d:'出口公司庫存到國外、合法報關進口'};
LIC38.pilot={n:'航空人員檢定證（民用航空局・駕駛員）',fee:12000,q:'air',d:'合法駕駛飛機、直升機，航空公司機師'};
LIC38.airline={n:'民用航空運輸業許可證（交通部）',fee:80000,q:'air',d:'成立航空公司、經營航線'};
QZ38.air=[['起飛前，機長一定要做的是？',['依檢查表完成飛行前檢查並確認天氣','趕時間就直接起飛','讓乘客決定要不要檢查'],0],['無人機或飛機要在機場附近飛行，應該？',['先取得民航局許可並聽從塔台指示','天氣好就隨便飛','晚上飛就沒人知道'],0],['飛航途中遇到亂流，應該？',['請乘客繫好安全帶並依程序處置','加速穿過去','關掉所有儀表'],0]];
/* ---- 國稅局：綜合所得稅（累進稅率 5%／12%／20%／30%／40%，每 3 天結算一次） ---- */
var TAXB40=[[5900000,0.05],[13300000,0.12],[26600000,0.20],[49800000,0.30],[1e18,0.40]], TAXFREE40=500000;
function taxCalc40(inc){ var t=0, lo=0, v=Math.max(0,inc-TAXFREE40); TAXB40.forEach(function(b){ if(v>lo){ t+=(Math.min(v,b[0])-lo)*b[1]; } lo=b[0]; }); return Math.round(t); }
var _gainClean40=gainClean; gainClean=function(v,why,quiet){ _gainClean40(v,why,quiet); try{ if(v>0&&!/退|還|領回|兌回|提領|取出|轉入|贈與/.test(why||'')) V40().tax.inc+=Math.round(v); }catch(e){ bkgErr(e,'tax inc'); } };
function taxDay40(){ var T=V40().tax; if(!G38.opts.tax) return;
  if(T.owe>0&&V39W.day>=T.due){ T.late++; if(T.late>=2){ var take=Math.min(CAR.money||0,Math.round(T.owe*1.1)); if(take>0) Economy.withdraw('player',take,'國稅局強制執行欠稅',null,'exp'); T.paid+=take; toast('\uD83C\uDFE6 國稅局強制執行，從帳戶扣繳 '+fm(take)); g38log('\uD83C\uDFE6 欠稅被強制執行 '+fm(take)); T.owe=Math.max(0,T.owe-take); heat(4); T.late=0; } else { T.owe=Math.round(T.owe*1.1); toast('⚠ 所得稅逾期未繳，加徵滯納金（目前應繳 '+fm(T.owe)+'）'); } }
  if(V39W.day%3===0&&T.lastY!==V39W.day){ T.lastY=V39W.day; var inc=T.inc, tax=taxCalc40(inc)*(T.plan?0.85:1); T.plan=0; T.hist.unshift({y:T.y,inc:inc,tax:Math.round(tax)}); if(T.hist.length>6) T.hist.pop(); T.y++; T.inc=0;
    if(tax>0){ T.owe+=Math.round(tax); T.due=V39W.day+2; T.dec=-1; T.decInc=inc; T.full=Math.round(tax); toast('\uD83E\uDDFE 國稅局：本期綜合所得 '+fm(inc)+'，應納稅額 '+fm(tax)+'（2 天內申報繳納）'); g38log('\uD83E\uDDFE 所得稅單 '+fm(tax)); } }
  if(T.dec>=0&&T.dec<1&&Math.random()<taxAuditP40()){ taxAudit40(); } }
function taxAuditP40(){ var T=V40().tax, f=typeof fame==='function'?fame():0; return clamp38(0.08+(1-T.dec)*0.35+Math.min(0.3,f/4000),0,0.75); }
function taxPay40(full){ var T=V40().tax; if(!(T.owe>0)){ toast('目前沒有欠稅'); return; } if(full===false){ var part=Math.round(T.owe*0.4); if(!payClean(part,'申報所得稅（短報所得）')) return; T.paid+=part; T.dec=0.4; T.short=T.owe-part; T.owe=0; heat(3); toast('\uD83D\uDCDD 只申報了一部分所得，省下 '+fm(T.short)+'（國稅局之後可能查核）'); }
  else { var v=T.owe; if(!payClean(v,'繳納綜合所得稅')) return; T.paid+=v; T.owe=0; T.dec=1; G38.rep=clamp38(G38.rep+2,0,100); toast('✅ 依法完稅 '+fm(v)+'，聲望 +2'); } T.late=0; g38Save(); g38render(); }
function taxAudit40(){ var T=V40().tax, short=T.short||0, f=typeof fame==='function'?fame():0, src=f>500&&(T.decInc||0)<f*20000; T.dec=1; var fine=Math.round(short*1.5)+(src?2000000:0), tot=short+fine;
  choice('\uD83C\uDFE6 國稅局查核',(src?'你的豪車、豪宅、精品等財產遠超過申報所得（財產來源不明）。':'')+'查出漏報稅額 '+fm(short)+'，連同罰鍰共需補繳 '+fm(tot)+'。',[
    {l:'\uD83D\uDCB8 補稅繳罰鍰',s:'結案，不會移送',fn:function(){ if(!payAny(tot,'補稅＋罰鍰')) { Economy.withdraw('player',Math.min(CAR.money||0,tot),'補稅（強制執行）',null,'exp'); } T.short=0; g38Save(); }},
    {l:'\uD83E\uDDE7 打點查核員',s:'花 '+fm(Math.round(tot*0.25))+'，有機會「查無不法」',fn:function(){ if(!payAny(Math.round(tot*0.25),'打點國稅局查核員')) return; if(Math.random()<0.6){ T.short=0; heat(4); toast('\uD83E\uDD2B 查核員簽了「查無漏稅」'); } else { caseAdd(20,'逃漏稅並行賄稅務員'); heat(15,'行賄稅務人員'); toast('\uD83D\uDEA8 查核員拒收，全案移送地檢署（逃漏稅＋行賄）'); } g38Save(); }},
    {l:'⚖ 不服，提行政救濟',s:'拖延，但會移送偵辦逃漏稅',fn:function(){ caseAdd(14,'逃漏稅'+(src?'、財產來源不明':'')); heat(8); T.short=0; g38Save(); }} ]); }
/* ---- 關務署・海巡署：打點後 10 分鐘內走私被查扣機率大降；也可以合法報關 ---- */
function smugK40(){ var m=V40().mods; return (m.custT>G38.clock?0.35:1)*(m.cgaT>G38.clock?0.5:1); }
function exitBan40(){ return !!(G38.cs&&G38.cs.st>=1)&&!(V40().mods.immT>G38.clock); }
/* ---- 國際貿易署：出口公司庫存（國際價 ×1.25）、違法出口管制品 ---- */
function exportCo40(co){ if(!licOK('trade')){ needLic('trade',function(){ exportCo40(co); }); return; } var tot=0; Object.keys(co.stock||{}).forEach(function(k){ tot+=coSell(co,k,co.stock[k],1.25); }); if(!tot){ toast('「'+co.name+'」沒有庫存可以出口'); return; } var rb=Math.round(tot*0.03); Economy.deposit('co:'+co.id,rb,'外銷沖退稅',null,'rev'); toast('\uD83D\uDEA2 「'+co.name+'」出口貨物 '+fm(tot)+'＋沖退稅 '+fm(rb)); g38Save(); }
function exportIllegal40(){ var cos=myCos('fac').filter(function(c){ return c.sub==='elec'; }); if(!cos.length){ toast('要有電子廠才有管制晶片可以賣'); return; } var co=cos[0], q=(co.stock.chip||0); if(q<5){ toast('電子廠的晶片庫存太少（至少 5）'); return; } var v=Math.round(q*gdPrice('chip')*4); gdAdd(co.stock,'chip',-q); gainDirty(v,'把管制晶片轉賣到受制裁國家'); heat(18,'違反出口管制'); caseAdd(12,'違法出口高科技管制品'); g38Save(); }
/* ---- 民用航空局：無照飛行會被開罰 ---- */
var _enter40b=enterVehicle; enterVehicle=function(id){ _enter40b(id); try{ if(veh){ if(veh.items.some(function(it){ return DEF[it.t].heli; })) veh.heli=true; if(veh.cls==='air'&&G38.opts.licOn&&!licOK('pilot')&&!mil40()) toast('⚠ 你沒有航空人員檢定證，被民用航空局查到會重罰'); } }catch(e){ bkgErr(e,'enter40b'); } };
var FLY40=0; function flyTick40(dt){ if(!(S.driving&&veh&&veh.cls==='air')) return; FLY40+=dt; if(FLY40<20) return; FLY40=0; if(!G38.opts.licOn||licOK('pilot')||mil40()) return; if(Math.random()<0.18){ payAny(600000,'民航局：無照駕駛航空器罰鍰')||Economy.withdraw('player',Math.min(CAR.money||0,600000),'民航局罰鍰（強制執行）',null,'exp'); heat(5); toast('\uD83D\uDEE9 民用航空局：無照駕駛航空器，罰鍰 60 萬'); } }
/* ---- 航空公司（公司類型 air） ---- */
CO38.air={n:'航空公司',lic:'airline',fee:300000,wage:900};
ROLES39.air=[['pilot','機師',1200,'每架飛機要 2 名機師才能排班飛行'],['crew','空服員',600,'提高載客率'],['mech','航空維修技師',900,'維持妥善率、降低飛安事件']];
var PLANE40={s:{n:'螺旋槳客機（70 座）',p:30000000,rev:180000,fuel:0.32},m:{n:'窄體噴射客機（180 座）',p:120000000,rev:600000,fuel:0.36},l:{n:'廣體客機（350 座）',p:420000000,rev:1900000,fuel:0.4}};
function airWork40(co){ co.fleet=co.fleet||{s:0,m:0,l:0}; co.mnt=co.mnt===undefined?90:co.mnt; if(!airport40()){ co.msg='要先有機場（往城市外找「國際機場」，靠近後會自動興建）'; return; }
  if(co.ground>G38.clock){ co.msg='飛安事件停飛調查中，剩 '+Math.ceil(co.ground-G38.clock)+' 秒'; return; }
  var n=co.fleet.s+co.fleet.m+co.fleet.l; if(!n){ co.msg='還沒有飛機：在下方購買客機'; return; }
  var pil=coStaffPower(co,'pilot'), can=Math.min(n,Math.floor(pil/2)); if(can<=0){ co.msg='機師不足（每架要 2 名）'; return; }
  var crew=coStaffPower(co,'crew'), mech=coStaffPower(co,'mech'), lf=clamp38(0.55+crew*0.04+(co.rep||50)/400,0.4,0.97), used=can, rev=0, fuel=0;
  ['l','m','s'].forEach(function(k){ var u=Math.min(co.fleet[k],used); used-=u; rev+=u*PLANE40[k].rev*lf; fuel+=u*PLANE40[k].rev*PLANE40[k].fuel; });
  rev=Math.round(rev*rnd38(0.9,1.1)*(typeof powRatio==='function'?1:1)); co.mnt=clamp38(co.mnt-1.6*n+mech*0.9,0,100);
  if(Math.random()<(100-co.mnt)/900){ co.ground=G38.clock+240; co.rep=clamp38((co.rep||50)-15,0,100); var f=Math.round(rev*3); coPay(co,f,'民航局飛安事件罰鍰'); toast('\uD83D\uDEEC 「'+co.name+'」發生飛安事件！民航局罰鍰 '+fm(f)+'、停飛 4 分鐘'); g38log('\uD83D\uDEEC 飛安事件'); return; }
  Economy.deposit('co:'+co.id,rev,'航線營收（'+can+' 架、載客率 '+Math.round(lf*100)+'%）',null,'rev'); coPay(co,Math.round(fuel),'航空燃油'); co.msg='✈ '+can+' / '+n+' 架執飛中，載客率 '+Math.round(lf*100)+'%、妥善率 '+Math.round(co.mnt)+'%'; }
var _work40=V39.Company.work; V39.Company.work=function(){ _work40(); myCos().forEach(function(co){ try{ if(co.type==='air') airWork40(co); else if(co.type==='space'&&typeof spaceWork40==='function') spaceWork40(co); }catch(e){ bkgErr(e,'v40 work'); } }); };
function planeBuy40(co,k){ var P=PLANE40[k]; if(!P) return; if(!coPay(co,P.p,'購買'+P.n)){ toast('公司資金不夠（需要 '+fm(P.p)+'）'); return; } co.fleet=co.fleet||{s:0,m:0,l:0}; co.fleet[k]++; toast('✈ 「'+co.name+'」交機：'+P.n); g38Save(); }
var _coReg40=coRegHTML; coRegHTML=function(){ return _coReg40().replace('<br>\uD83C\uDFED 工廠',VB('reg:air','✈ 航空公司（民用航空運輸業許可）'+' '+fm(CO38.air.fee),'go')+' '+VB('reg:space','\uD83D\uDE80 太空科技公司（太空發射許可）'+' '+fm(CO38.space?CO38.space.fee:0),'go')+'<br>\uD83C\uDFED 工廠'); };
var _coV40=V39V.co; V39V.co=function(){ var h=_coV40(), co=myCos().filter(function(c){ return String(c.id)===String(V39UI.co); })[0]; if(!co) return h; var x='';
  if(co.type==='air'){ co.fleet=co.fleet||{s:0,m:0,l:0}; x+='<h4>✈ 機隊</h4><div class="rw">'+(co.msg?escHTML(co.msg)+'<br>':'')+Object.keys(PLANE40).map(function(k){ return PLANE40[k].n+' × '+co.fleet[k]+'　'+VB('plane:'+co.id+':'+k,'購買 '+fm(PLANE40[k].p)); }).join('<br>')+'<br>妥善率 '+meter((co.mnt===undefined?90:co.mnt)/100)+' '+VB('amnt:'+co.id,'\uD83D\uDD27 全機隊大修（'+fm(2000000)+'）')+' '+VB('aspawn:'+co.id,'\uD83D\uDEEB 到機場開一架出來飛')+'</div>'; }
  if(co.type==='space'&&typeof spaceCoHTML==='function') x+=spaceCoHTML(co);
  if(Object.keys(co.stock||{}).length) x+='<div class="rw">'+VB('export:'+co.id,'\uD83D\uDEA2 出口庫存到國外（國際價 ×1.25，需出進口廠商登記）','go')+'</div>';
  return h+x; };
var _v39act40=v39act; v39act=function(a,b){ var p=a.split(':'), k=p[0], v=p[1]; var co=myCos().filter(function(c){ return String(c.id)===v; })[0];
  if(!co||['plane','amnt','aspawn','export','sbuy','slaunch','sbuild'].indexOf(k)<0) return _v39act40(a,b);
  if(k==='plane') planeBuy40(co,p[2]); else if(k==='amnt'){ if(coPay(co,2000000,'機隊大修')){ co.mnt=100; toast('\uD83D\uDD27 機隊大修完成，妥善率 100%'); } else toast('公司資金不夠'); }
  else if(k==='aspawn'){ var A=airport40(); if(!A){ toast('還沒有機場'); return; } if(!(co.fleet&&(co.fleet.s+co.fleet.m+co.fleet.l))){ toast('先買一架飛機'); return; } var car={t:'AIRLINER40',c:0,pid:co.apid}; carSpawn(car,{x:A.x+4,y:A.y,z:A.z+40}); co.apid=car.pid; navTarget={n:'機場停機坪',x:A.x+10,y:A.y*PH,z:A.z+56}; toast('\uD83D\uDEEB 客機已推到跑道頭，導航過去'); }
  else if(k==='export') exportCo40(co); else if(typeof spaceAct40==='function') spaceAct40(k,co,p);
  g38Save(); v39SaveP(); v39render(); };
/* ---- \uD83C\uDFE2 中央部會分頁 ---- */
var NAT40=[
  ['tax','\uD83C\uDFE6 財政部 國稅局','綜合所得稅（每 3 天結算，累進稅率 5～40%，免稅額 50 萬）。可以誠實申報、短報所得、找會計師節稅；財產遠高於申報所得會被查核'],
  ['cus','\uD83D\uDEC3 財政部 關務署','打點關員：10 分鐘內走私被查扣機率降到 35%'],
  ['cga','⚓ 海洋委員會 海巡署','打點海巡：10 分鐘內海上走私被攔查機率再減半'],
  ['trade','\uD83D\uDEA2 經濟部 國際貿易署','出進口廠商登記：公司庫存可以用國際價出口；電子廠的管制晶片可以違法轉賣到國外（高風險）'],
  ['caa','\uD83D\uDEE9 交通部 民用航空局','航空人員檢定證（合法駕駛飛機、直升機）、民用航空運輸業許可（開航空公司）'],
  ['air','✈ 航空公司','在管理中心登記成立，買客機、請機師／空服員／維修技師，經營國際機場的航線'],
  ['imm','\uD83D\uDEC2 內政部 移民署','被約談、搜索或起訴期間會被限制出境（掃黑時不能跑路出國），可以打點解除 10 分鐘'],
  ['pcc','\uD83D\uDCD1 行政院 公共工程委員會','政府電子採購網：公開招標、投標、民眾提案，請到「\uD83D\uDCD1 標案」分頁'],
  ['moe','\uD83C\uDF3F 環境部','大型開發案（機場、基地、發射場）需要環境影響評估，可以「關說」環評委員加快通過'],
  ['tasa','\uD83D\uDE80 國家科學及技術委員會 國家太空中心','火箭發射、衛星、太空旅遊、登月，請到「\uD83D\uDE80 太空」分頁'],
  ['mnd','\uD83C\uDF96 國防部','從軍、軍事基地、坦克與戰機、軍購標案，請到「\uD83C\uDF96 國防」分頁'],
  ['nsb','\uD83D\uDD76 國家安全局','秘密研究所（51區）的出入許可與外星事件，請到「\uD83C\uDF96 國防」分頁']];
G38TABS.splice(1,0,['nat','\uD83C\uDFE2 中央部會']);
function sitesNavHTML40(){ return ['air','space','base','a51'].map(function(k){ var S_=SITES40[k]; return B38('snav:'+k,'\uD83E\uDDED '+S_.n); }).join(' '); }
G38V.nat=function(){ var T=V40().tax, m=V40().mods, h='<div class="rw">中央政府機關各有實際功能。部分需要到城市的「政府服務中心」辦理；機場、太空中心、軍事基地在城市外，靠近時會自動興建。<br>'+sitesNavHTML40()+'</div>';
  NAT40.forEach(function(A){ var k=A[0], x='';
    if(k==='tax'){ x='本期累計所得 <b>'+fm(T.inc)+'</b>（預估稅額 '+fm(taxCalc40(T.inc))+'）'+(T.owe>0?'<br><b class="red">應繳 '+fm(T.owe)+'</b>，第 '+T.due+' 天前　'+B38('tpay','✅ 誠實申報繳納','good')+' '+B38('tshort','\uD83D\uDCDD 短報所得（只繳 4 成）'):'<br>目前沒有欠稅')+'<br>'+B38('tplan','\uD83E\uDDEE 請會計師節稅規劃（下期稅額 -15%，費用 20 萬）')+(T.plan?' ✅ 已規劃':'')+' '+B38('topt',G38.opts.tax?'⏸ 關閉稅制':'▶ 開啟稅制')+(T.hist.length?'<br><small>報稅紀錄：'+T.hist.map(function(r){ return '第'+r.y+'期 所得 '+fm(r.inc)+' 稅 '+fm(r.tax); }).join('；')+'</small>':''); }
    else if(k==='cus') x=(m.custT>G38.clock?'✅ 關員已打點，剩 '+Math.ceil(m.custT-G38.clock)+' 秒':B38('cus','\uD83E\uDDE7 打點關員（300 萬黑錢／現金）'));
    else if(k==='cga') x=(m.cgaT>G38.clock?'✅ 海巡已打點，剩 '+Math.ceil(m.cgaT-G38.clock)+' 秒':B38('cga','\uD83E\uDDE7 打點海巡（500 萬）'));
    else if(k==='trade') x=(licOK('trade')?'✅ 已登記出進口廠商　':B38('exam:trade','\uD83E\uDEAA 申辦出進口廠商登記'))+' '+B38('illex','\uD83D\uDC80 違法出口管制晶片（電子廠庫存 ×4 倍黑錢）');
    else if(k==='caa') x=(licOK('pilot')?'✅ 航空人員檢定證':B38('exam:pilot','\uD83E\uDEAA 考航空人員檢定證'))+'　'+(licOK('airline')?'✅ 民用航空運輸業許可':B38('exam:airline','\uD83E\uDEAA 申請民用航空運輸業許可'))+' '+B38('blic:pilot','\uD83E\uDDE7 走後門拿駕駛員執照');
    else if(k==='air') x=myCos('air').length?myCos('air').map(function(c){ return '✈ '+escHTML(c.name)+'：'+escHTML(c.msg||'待命'); }).join('<br>'):'還沒有航空公司（到「\uD83C\uDF9B 管理中心」→ 公司登記）';
    else if(k==='imm') x=exitBan40()?'<b class="red">⛔ 你目前被限制出境</b> '+B38('imm','\uD83E\uDDE7 打點移民署（800 萬，10 分鐘）'):'✅ 可以自由出境';
    else if(k==='moe') x=B38('tab:tend','到標案頁面查看環評');
    else if(k==='tasa') x=B38('tab:space','\uD83D\uDE80 前往太空分頁'); else if(k==='mnd'||k==='nsb') x=B38('tab:mil','\uD83C\uDF96 前往國防分頁'); else if(k==='pcc') x=B38('tab:tend','\uD83D\uDCD1 政府電子採購網');
    h+='<div class="rw"><b>'+A[1]+'</b><br><small>'+A[2]+'</small><br>'+x+'</div>'; });
  return h; };
var _g38act40=g38act; g38act=function(a,b){ var p=a.split(':'), k=p[0], v=p[1], m=V40().mods;
  if(k==='tpay'){ taxPay40(true); return; } if(k==='tshort'){ taxPay40(false); return; }
  if(k==='tplan'){ if(payClean(200000,'會計師節稅規劃')){ V40().tax.plan=1; toast('\uD83E\uDDEE 下期稅額 -15%'); } g38render(); return; }
  if(k==='topt'){ G38.opts.tax=!G38.opts.tax; toast(G38.opts.tax?'\uD83C\uDFE6 稅制開啟':'\uD83C\uDFE6 稅制關閉（不再課所得稅）'); g38Save(); g38render(); return; }
  if(k==='cus'){ if(payAny(3000000,'打點關務署關員')){ m.custT=G38.clock+600; heat(4); toast('\uD83D\uDEC3 關員收下了，10 分鐘內走私比較不會被查'); } g38render(); return; }
  if(k==='cga'){ if(payAny(5000000,'打點海巡署')){ m.cgaT=G38.clock+600; heat(5); toast('⚓ 海巡那邊打點好了'); } g38render(); return; }
  if(k==='imm'){ if(payAny(8000000,'打點移民署解除限制出境')){ m.immT=G38.clock+600; heat(8,'疏通限制出境'); toast('\uD83D\uDEC2 10 分鐘內可以出境'); } g38render(); return; }
  if(k==='illex'){ exportIllegal40(); g38render(); return; }
  if(k==='snav'){ siteNav40(v); g38close(); return; }
  return _g38act40(a,b); };
var _cityDay40=V39.City.day; V39.City.day=function(){ _cityDay40.apply(this,arguments); try{ taxDay40(); }catch(e){ bkgErr(e,'tax day'); } try{ if(typeof tendDay40==='function') tendDay40(); }catch(e){ bkgErr(e,'tend day'); } };
/* ================= 城市外的國家設施：國際機場、國家太空中心、軍事基地、51區（靠近才興建，可自我修復） ================= */
var SITES40={
  air:{n:'國際機場',far:70,list:[['RUNWAY40',0,0],['TERMINAL40',18,4],['ATCT40',18,26],['HANGAR40',18,40]]},
  space:{n:'國家太空中心',far:160,list:[['LAUNCH40',0,0],['LTOWER40',16,6],['ROCKET40',5,5,3],['MCC40',24,0],['HANGAR40',24,14]]},
  base:{n:'陸軍聯合基地',far:120,list:[['MILHQ40',0,0],['HANGAR40',20,0],['RADAR40',0,18],['BUNKER40',14,22],['WTOWER40',-6,-6],['WTOWER40',42,36],['HELIPAD40',26,22],['AHELI40',28,20,1],['TANK40',0,34],['TANK40',10,34],['APC40',20,34],['MTRUCK40',28,36],['FIGHTER40',40,2]]},
  a51:{n:'51區（秘密研究所）',far:260,list:[['ALIENLAB40',0,0],['HANGAR40',22,0],['RADAR40',0,20],['WTOWER40',-6,-6],['WTOWER40',40,30],['UFO40',24,22],['A51SIGN40',10,-6]]}};
function siteRec40(k){ var o=V40().site, key=S.seed+'|'+k; if(!o[key]) o[key]={}; return o[key]; }
function siteAnchor40(k){ var R=siteRec40(k); if(R.cx!==undefined) return R; var L=nearestTowns(0,0,1)[0]; if(!L) return null; var c=L.c, C=cCenter(c), r=hrand(S.seed+':site40:'+k), rad=c.N*TP*VS/2+SITES40[k].far, a=r()*Math.PI*2;
  for(var t=0;t<60;t++){ var x=C.x+Math.cos(a)*rad, z=C.z+Math.sin(a)*rad; var F_=siteFoot40(k), dry=[[0,0],[F_.x1,0],[0,F_.z1],[F_.x1,F_.z1],[F_.x1/2,F_.z1/2]].every(function(q){ return !waterAt(x+q[0],z+q[1])&&!townAt(Math.floor((x+q[0])/VS),Math.floor((z+q[1])/VS)); }); if(dry&&!townAt(Math.floor(x/VS),Math.floor(z/VS))&&!Object.keys(SITES40).some(function(o){ if(o===k) return false; var Q=siteRec40(o); return Q.cx!==undefined&&Math.hypot(Q.cx-x,Q.cz-z)<120; })){ R.cx=Math.round(x); R.cz=Math.round(z); return R; } a+=0.55; rad+=12; }
  R.cx=Math.round(C.x+Math.cos(a)*rad); R.cz=Math.round(C.z+Math.sin(a)*rad); return R; }
function siteFoot40(k){ var x0=1e9,z0=1e9,x1=-1e9,z1=-1e9; SITES40[k].list.forEach(function(q){ var d=DEF[q[0]]; if(!d) return; x0=Math.min(x0,q[1]); z0=Math.min(z0,q[2]); x1=Math.max(x1,q[1]+d.w); z1=Math.max(z1,q[2]+d.d); }); return {x0:x0,z0:z0,x1:x1,z1:z1}; }
function siteHas40(k){ var R=siteRec40(k); if(R.x===undefined) return false; var main=SITES40[k].list[0][0], ok=false; pieces.forEach(function(p){ if(!ok&&p.t===main&&p.x===R.x&&p.z===R.z) ok=true; }); return ok; }
function siteBuild40(k){ var R=siteAnchor40(k); if(!R) return false; var F=siteFoot40(k), W=Math.ceil((F.x1-F.x0)/VS)+2, Dp=Math.ceil((F.z1-F.z0)/VS)+2, best=null;
  for(var ring=0;ring<=7&&!best;ring++) for(var a=0;a<(ring?8:1);a++){ var x=Math.round((R.cx+Math.cos(a*Math.PI/4)*ring*20)/VS)*VS, z=Math.round((R.cz+Math.sin(a*Math.PI/4)*ring*20)/VS)*VS, vx=Math.floor((x+F.x0)/VS)-1, vz=Math.floor((z+F.z0)/VS)-1, lo=1e9, hi=-1e9, wet=0, town=0, sum=0, n=0;
    for(var i=0;i<W;i+=2) for(var j=0;j<Dp;j+=2){ if(townAt(vx+i,vz+j)) town=1; var sy=surfaceY(vx+i,vz+j); if(waterCol(vx+i,vz+j)) wet++; lo=Math.min(lo,sy); hi=Math.max(hi,sy); sum+=sy; n++; }
    if(town||wet>0) continue; var c={x:x,z:z,vx:vx,vz:vz,gy:Math.max(Math.round(sum/n),1),v:hi-lo}; if(!best||c.v<best.v) best=c; }
  var moveOut=false; if(best){ var P_=PP(); if(P_.x>best.x+F.x0-16&&P_.x<best.x+F.x1+16&&P_.z>best.z+F.z0-16&&P_.z<best.z+F.z1+16){ if(S.driving) return false; moveOut=true; } }
  if(!best){ R.tryT=G38.clock+30; R.cx+=Math.round(rnd38(-1,1)*80); R.cz+=Math.round(rnd38(-1,1)*80); return false; }
  for(var i2=0;i2<W;i2++) for(var j2=0;j2<Dp;j2++){ var X=best.vx+i2, Z=best.vz+j2, sy2=surfaceY(X,Z); for(var y=best.gy+1;y<=Math.max(sy2,best.gy)+16;y++) if(getVoxel(X,y,Z)) setVoxel(X,y,Z,0); for(var y2=Math.min(sy2,best.gy)+1;y2<best.gy;y2++) setVoxel(X,y2,Z,2); setVoxel(X,best.gy,Z,k==='a51'?3:40); }
  var Y=Math.round((best.gy+1)*VH/PH), placed=0; SITES40[k].list.forEach(function(q){ var d=DEF[q[0]]; if(!d) return; if(addPiece({t:q[0],x:best.x+q[1],y:Y+(q[3]||0),z:best.z+q[2],r:0,c:d.dc||0,m:0},true)) placed++; });
  R.x=best.x; R.z=best.z; R.y=Y; flushUrgent(); changed(); g38Save(); if(moveOut&&S.walking){ try{ var ox=best.x+(F.x0+F.x1)/2, oz=best.z+F.z0-12; spawnHeroAt(ox,oz,groundAt(ox,oz,(Y*PH)+30)+0.5); }catch(e){ bkgErr(e,'site moveout'); } } if(placed) toast('\uD83C\uDFD7 '+SITES40[k].n+'就在附近'); return placed>0; }
var SITE40T=0; function siteTick40(dt){ SITE40T+=dt; if(SITE40T<3) return; SITE40T=0; var P=PP(); Object.keys(SITES40).forEach(function(k){ var R=siteAnchor40(k); if(!R) return; var cx=R.x!==undefined?R.x:R.cx, cz=R.z!==undefined?R.z:R.cz; if(Math.hypot(P.x-cx,P.z-cz)>95) return; if(R.tryT>G38.clock) return; if(!siteHas40(k)) siteBuild40(k); }); }
function siteNav40(k){ var R=siteAnchor40(k); if(!R){ toast('附近沒有城市可以當參考點'); return; } var x=R.x!==undefined?R.x:R.cx, z=R.z!==undefined?R.z:R.cz; navTarget={n:SITES40[k].n,x:x,y:(R.y||0)*PH,z:z}; toast('\uD83E\uDDED 導航到'+SITES40[k].n+'（小地圖有箭頭）'); }
function airport40(){ return siteHas40('air')?siteRec40('air'):null; }
var _wu40b=workUpdate; workUpdate=function(dt){ _wu40b(dt); if(!gameOn()) return; try{ siteTick40(dt); flyTick40(dt); }catch(e){ bkgErr(e,'v40b'); } };

/* ================= v40 政府電子採購網：公開招標、投標、民眾提案、綁標圍標、回扣、審計查弊 ================= */
var TK40={
  road:{n:'道路拓寬改善工程',b:3.2e+07,co:'cons',lv:'city',fx:'道路 +2'},
  bridge:{n:'跨河大橋新建工程',b:1.2e+08,co:'cons',lv:'city',fx:'道路 +3'},
  park:{n:'都會公園景觀工程',b:2.4e+07,co:'cons',lv:'city',fx:'公園 +1（環境）',w:'park',pc:'FOUNTAIN'},
  school:{n:'國民小學新建校舍',b:1e+08,co:'cons',lv:'city',fx:'學校 +1（就業）',w:'school',pc:'CIVIC'},
  clinic:{n:'區域醫院新建工程',b:1.6e+08,co:'cons',lv:'city',fx:'醫療 +1（城市評價）',w:'clinic'},
  social:{n:'社會住宅興建',b:2.4e+08,co:'cons',lv:'city',fx:'人口 +800'},
  mrt:{n:'捷運延伸線統包工程',b:9e+08,co:'cons',lv:'nat',env:1,fx:'轉運 +2（人口上限）',w:'transit'},
  airport:{n:'國際機場第三航廈',b:1.5e+09,co:'cons',lv:'nat',env:1,fx:'航空公司載客率 +5%'},
  base:{n:'國防部營區整建工程',b:6e+08,co:'cons',lv:'nat',fx:'基地戰備 +1'},
  arms:{n:'國防部主力戰車採購案',b:6e+09,co:'*trade',lv:'nat',fx:'國軍戰車 +2'},
  sat:{n:'國家太空中心 福衛衛星發射服務',b:2.4e+09,co:'space',lv:'nat',fx:'軌道上多一顆國家衛星'},
  it:{n:'政府雲端資訊系統建置',b:1.6e+08,co:'*',lv:'nat',fx:'（純採購）'}};
var NPCB40=['大興','聯合','中華','台灣','永豐','巨城','鼎峰','宏達','國泰','金鷹','太平洋','亞洲'];
function tend40(){ return V40().tend; }
function tendNew40(kind,town,by,infl){ var K=TK40[kind], r=hrand(S.seed+':td:'+kind+':'+G38.clock+':'+Math.random()), est=Math.round(K.b*rnd38(0.8,1.3)/1000)*1000, inf=infl||0, bud=Math.round(est*(1+inf)/1000)*1000;
  var T={id:Date.now()*1000+Math.floor(Math.random()*1000),kind:kind,town:K.lv==='nat'?'中央':town,city:town,n:(K.lv==='nat'?'':town)+K.n,est:est,bud:bud,infl:inf,by:by||'gov',st:by==='player'?'review':'open',t0:G38.clock,end:G38.clock+(by==='player'?60:240),floor:Math.round(bud*rnd38(0.86,0.95)),bids:[],my:null,rig:0,leak:0,kick:0,prog:0,env:K.env?0:1,q:0};
  var nb=2+Math.floor(r()*4); for(var i=0;i<nb;i++) T.bids.push({nm:NPCB40[Math.floor(r()*NPCB40.length)]+(kind==='sat'?'航太':kind==='arms'?'國際貿易':kind==='it'?'資訊':'營造')+'公司',amt:Math.round(bud*rnd38(0.84,1.02)/1000)*1000});
  tend40().unshift(T); if(tend40().length>40){ var keep=tend40().filter(function(t){ return t.st==='open'||t.st==='build'||t.st==='review'; }), old=tend40().filter(function(t){ return keep.indexOf(t)<0; }).slice(0,Math.max(0,40-keep.length)); V40().tend=keep.concat(old); } return T; }
function tendDay40(){ var P=PP(), L=nearestTowns(P.x,P.z,3), open=tend40().filter(function(t){ return t.st==='open'; }).length; if(open>=14) return;
  L.forEach(function(x){ var n=1+Math.floor(Math.random()*2); for(var i=0;i<n;i++){ var ks=Object.keys(TK40).filter(function(k){ return TK40[k].lv==='city'; }); tendNew40(ks[Math.floor(Math.random()*ks.length)],x.c.name,'gov'); } });
  if(true){ var nk=Object.keys(TK40).filter(function(k){ return TK40[k].lv==='nat'; }); var t=tendNew40(nk[Math.floor(Math.random()*nk.length)],L[0]?L[0].c.name:'中央','gov'); toast('\uD83D\uDCD1 政府電子採購網公告：'+t.n+'（預算 '+fm(t.bud)+'）'); } }
function tendCos40(T){ var K=TK40[T.kind]; if(K.co==='*') return myCos(); if(K.co==='*trade') return licOK('trade')?myCos():[]; return myCos(K.co); }
function isOfficial40(){ var k=G38.pol&&POL38[G38.pol.o].k; return k||(V40().mil&&V40().mil.r>=12?'gen':''); }
/* ---- 投標 ---- */
function tendBid40(id,amt,coId){ var T=tend40().filter(function(t){ return String(t.id)===String(id); })[0]; if(!T||T.st!=='open'){ toast('這個標案已經截止'); return; } var co=tendCos40(T).filter(function(c){ return String(c.id)===String(coId); })[0];
  if(!co){ toast(TK40[T.kind].co==='*trade'?'要先有公司並取得出進口廠商登記（當代理商）':'要有「'+((CO38[TK40[T.kind].co]||{}).n||'相關')+'」才能投標'); return; }
  amt=Math.round(+amt||0); if(!(amt>0)){ toast('請輸入投標金額'); return; } if(amt>T.bud){ toast('投標金額不能超過預算 '+fm(T.bud)); return; }
  var bond=Math.round(T.bud*0.02); if(!T.my&&!coPay(co,bond,'押標金（'+T.n+'）')){ toast('公司資金不夠繳押標金 '+fm(bond)); return; }
  T.my={co:co.id,cn:co.name,amt:amt,bond:bond}; toast('\uD83D\uDCE8 「'+co.name+'」投標 '+fm(amt)+'（押標金 '+fm(bond)+'，沒得標會退還）'); g38Save(); g38render(); }
function tendRig40(id,how){ var T=tend40().filter(function(t){ return String(t.id)===String(id); })[0]; if(!T||T.st!=='open') return; var town=T.city, O=offs(town);
  if(how==='leak'){ var o=T.town==='中央'?nat().pm:O.chief; bribe(o,Math.round(T.bud*0.01),'洩漏底價',function(){ T.leak=1; T.kick+=0.01; toast('\uD83E\uDD2B 底價是 '+fm(T.floor)); g38render(); }); }
  else if(how==='spec'){ var o2=T.town==='中央'?nat().pm:O.mayor; bribe(o2,Math.round(T.bud*0.03),'綁標（量身訂做規格）',function(){ T.rig=Math.max(T.rig,1); T.kick+=0.03; T.bids.forEach(function(b){ if(Math.random()<0.7) b.dq=1; }); toast('\uD83D\uDCD0 規格量身訂做，大部分廠商資格不符'); g38render(); }); }
  else if(how==='ring'){ var g=gang(); if(!g||g.r<2){ toast('要在道上混到角頭以上，才找得到人圍標'); return; } if(!payAny(Math.round(T.bud*0.02),'圍標陪標費')) return; T.rig=2; T.bids.forEach(function(b){ b.amt=Math.round(T.bud*rnd38(0.97,1.0)); }); gHeat(6,'圍標'); toast('\uD83D\uDC09 其他廠商都「配合陪標」了'); g38render(); }
  g38Save(); }
/* ---- 當官收回扣：指定得標廠商 ---- */
function tendSell40(id){ var T=tend40().filter(function(t){ return String(t.id)===String(id); })[0]; if(!T||T.st!=='open') return; if(!isOfficial40()){ toast('要有公職（市長、立委、院長…）或將官身分才能「指定」得標廠商'); return; }
  var b=T.bids.filter(function(x){ return !x.dq; })[0]||T.bids[0]; if(!b) return; var rate=rnd38(0.03,0.08), v=Math.round(T.bud*rate); T.st='award'; T.win={nm:b.nm,amt:b.amt,mine:0}; T.sold=1;
  gainDirty(v,b.nm+' 得標後送來的回扣（'+Math.round(rate*100)+'%）'); heat(8+T.bud/1e8,'收受工程回扣'); if(Math.random()<0.2+T.bud/2e10) caseAdd(15,'收受'+T.n+'回扣'); g38log('\uD83E\uDDE7 '+T.n+' 回扣 '+fm(v)); g38Save(); g38render(); }
/* ---- 民眾提案：提出興建案，讓政府出錢；可以灌水預算 ---- */
function tendPropose40(kind,infl,lobby){ var n=govNear(); if(!n){ toast('提案要到政府服務中心遞件'); navToGov(); return; } var K=TK40[kind]; if(!K) return; infl=clamp38(+infl||0,0,1.5);
  if(tend40().filter(function(t){ return t.by==='player'&&(t.st==='review'||t.st==='open'); }).length>=3){ toast('你已經有 3 件提案在審了'); return; }
  if(!payClean(Math.round(K.b*0.002)+20000,'提案規劃設計費')) return; var T=tendNew40(kind,n.town,'player',infl); T.lobby=0;
  if(lobby){ var O=offs(n.town), o=K.lv==='nat'?nat().pm:O.cou; bribe(o,Math.round(T.bud*0.02),'關說預算過關',function(){ T.lobby=1; T.kick+=0.02; toast('\uD83E\uDD1D '+o.n+o.nm+'答應幫你的提案「護航」'); }); }
  toast('\uD83D\uDCDD 已遞交「'+T.n+'」提案（預算 '+fm(T.bud)+(infl?'，含灌水 '+Math.round(infl*100)+'%':'')+'），審議 60 秒'); g38log('\uD83D\uDCDD 提案 '+T.n); g38Save(); g38render(); }
function tendReview40(T){ var O=offs(T.city), K=TK40[T.kind], pk=G38.pol&&POL38[G38.pol.o].k, own=pk&&((pk==='mayor'||pk==='cou')&&G38.pol.town===T.city||pk==='leg'||pk==='pm'||pk==='pres');
  var p=0.35+O.mayor.rel/250+O.cou.rel/250+G38.rep/300-T.infl*0.45+(T.lobby?0.35:0)+(own?0.5:0)+(typeof rnHasOff==='function'&&gang()&&rnHasOff('cou')?0.25:0)-(K.lv==='nat'?0.15:0);
  if(Math.random()<clamp38(p,0.05,0.97)){ T.st='open'; T.end=G38.clock+120; toast('✅ 提案「'+T.n+'」審查通過，已上網公開招標（預算 '+fm(T.bud)+'）'); g38log('✅ 提案通過 '+T.n); if(T.infl>0.3) heat(3+T.infl*6); }
  else { T.st='fail'; toast('❌ 提案「'+T.n+'」被打回票'+(T.infl>0.5?'（議員質疑預算浮編）':'')); } }
/* ---- 開標與履約 ---- */
function tendAward40(T){ var valid=T.bids.filter(function(b){ return !b.dq&&b.amt<=T.floor; }), best=valid.sort(function(a,b){ return a.amt-b.amt; })[0], mine=T.my&&T.my.amt<=T.floor&&(!best||T.my.amt<=best.amt);
  if(T.rig&&T.my&&T.my.amt<=T.bud) mine=true;
  if(mine){ var co=myCos().filter(function(c){ return String(c.id)===String(T.my.co); })[0]; if(!co){ T.st='fail'; return; } T.st='build'; T.win={nm:co.name,amt:T.my.amt,mine:1,co:co.id};
    Economy.deposit('co:'+co.id,T.my.bond,'押標金退還',null,'refund'); var adv=Math.round(T.my.amt*0.3); tendPay40(T,co,adv,'預付款 30%');
    toast('\uD83C\uDFC6 「'+co.name+'」得標：'+T.n+'，決標金額 '+fm(T.my.amt)+'（底價 '+fm(T.floor)+'）'); g38log('\uD83C\uDFC6 得標 '+T.n+' '+fm(T.my.amt)); snd('pick'); }
  else { if(T.my){ var c2=myCos().filter(function(c){ return String(c.id)===String(T.my.co); })[0]; if(c2) Economy.deposit('co:'+c2.id,T.my.bond,'押標金退還',null,'refund'); }
    if(best){ T.st='award'; T.win={nm:best.nm,amt:best.amt,mine:0}; if(T.my) toast('\uD83D\uDCED '+T.n+'：由 '+best.nm+' 以 '+fm(best.amt)+' 得標'); } else { T.st='fail'; if(T.my) toast('\uD83D\uDCED '+T.n+'：所有廠商都高於底價，流標'); } } }
function tendPay40(T,co,v,why){ var src=TK40[T.kind].lv==='city'?'city:'+T.city:'world', r=Economy.createTransaction({from:src,to:'co:'+co.id,amt:v,reason:T.n+' '+why,cat:'rev',ref:'tend:'+T.id+':'+why});
  if(!r.ok) Economy.createTransaction({from:'world',to:'co:'+co.id,amt:v,reason:T.n+' '+why+'（中央補助）',cat:'rev',ref:'tendw:'+T.id+':'+why}); }
function tendWork40(){ tend40().forEach(function(T){ if(T.st!=='build') return; var co=myCos().filter(function(c){ return String(c.id)===String(T.win.co); })[0]; if(!co){ return; }
  var K=TK40[T.kind]; if(!T.env){ co.msg='「'+T.n+'」環評審查中'; T.envT=(T.envT||0)+30; if(T.envT>=(T.envFast?60:240)){ T.env=1; toast('\uD83C\uDF3F 環境部：'+T.n+' 環評有條件通過'); } return; }
  var crew=K.co==='cons'?coStaffPower(co,'crew')+coStaffPower(co,'op')*2:3, step=4+crew*2.2; if(K.co==='space'&&!(co.pad&&siteOK(co,'LAUNCH40','pad'))&&!siteHas40('space')) { co.msg='要有發射台才能履約'; return; }
  var cost=Math.round(T.est*0.55*step/100); if(!coPay(co,cost,T.n+' 施工成本')){ co.msg='公司資金不夠支付「'+T.n+'」施工成本'; return; } T.cost=(T.cost||0)+cost; T.prog=Math.min(100,T.prog+step); T.q=(T.q||0)+crew;
  if(T.prog>=100) tendDone40(T,co); }); }
function tendDone40(T,co){ var K=TK40[T.kind]; T.st='done'; var qa=clamp38(70+Math.min(25,(T.q||0)/6)-T.infl*8+rnd38(-6,6),40,100), rest=Math.round(T.win.amt*0.7*(qa>=60?1:0.85)); tendPay40(T,co,rest,'驗收尾款');
  var c=V39.City.ensure(T.city); if(c){ if(K.w) c.w[K.w]=Math.min(20,(c.w[K.w]||0)+(T.kind==='mrt'?2:1)); if(T.kind==='road') c.roads+=2; if(T.kind==='bridge') c.roads+=3; if(T.kind==='social') c.pop+=800; }
  var M=V40().mods; if(T.kind==='airport') M.airBoost=(M.airBoost||0)+0.05; if(T.kind==='base') M.baseLv=(M.baseLv||0)+1; if(T.kind==='arms') M.tanks=(M.tanks||0)+2; if(T.kind==='sat') V40().space.sat.push({n:'福衛'+(V40().space.sat.length+8)+'號',own:'國家',t:G38.clock});
  if(K.pc) tendAsset40(T,K.pc); co.rep=clamp38((co.rep||50)+(qa-75)/4,0,100); co.jobsDone=(co.jobsDone||0)+1;
  toast('✅ '+T.n+' 驗收 '+Math.round(qa)+' 分，尾款 '+fm(rest)+'。'+K.fx); g38log('✅ 完工 '+T.n);
  var risk=0.06+T.infl*0.35+(T.rig?0.15:0)+(T.lobby?0.05:0)+(T.took?0.1:0); risk*=protNet(); if(Math.random()<risk){ caseAdd(18+T.infl*20,'工程弊案（'+(T.infl?'浮報預算':'')+(T.rig?'綁標圍標':'')+'）'); heat(12+T.infl*10,'審計部查出'+T.n+'有異常'); toast('\uD83D\uDD0D 審計部、監察院介入調查「'+T.n+'」'); } g38Save(); }
function tendAsset40(T,t){ var c=townByName(T.city); if(!c) return; var cc=townCenter(c), P=PP(); if(Math.hypot(cc.x-P.x,cc.z-P.z)>180) return; var d=DEF[t], R=c.N*TP*VS/2+8;
  for(var k=0;k<24;k++){ var a=k*0.785+0.3, x=Math.round((cc.x+Math.cos(a)*(R+Math.floor(k/8)*10))/VS)*VS, z=Math.round((cc.z+Math.sin(a)*(R+Math.floor(k/8)*10))/VS)*VS, g=groundAt(x+d.w/2,z+d.d/2,200), y=Math.round(g/PH);
    if(waterAt(x,z)) continue; if(addPiece({t:t,x:x,y:y,z:z,r:0,c:d.dc||0,m:0},true)){ flushUrgent(); changed(); toast('\uD83C\uDFD7 '+T.city+'外圍蓋好了：'+d.n.split(' ')[0]); return; } } }
/* ---- 從得標工程抽回扣（公司帳上的錢轉成黑錢） ---- */
function tendSkim40(id){ var T=tend40().filter(function(t){ return String(t.id)===String(id); })[0]; if(!T||!T.win||!T.win.mine||T.took) return; var co=myCos().filter(function(c){ return String(c.id)===String(T.win.co); })[0]; if(!co) return;
  var v=Math.round(Math.max(T.win.amt-T.est*0.8,T.win.amt*0.05)*0.6); if(co.funds<v){ v=Math.max(0,Math.floor(co.funds)); } if(v<=0){ toast('公司帳上沒錢可以抽'); return; }
  Economy.createTransaction({from:'co:'+co.id,to:'black',amt:v,reason:'工程款回扣（'+T.n+'）',cat:'black',ref:'skim:'+T.id}); G38.dirtyTot+=v; T.took=1; heat(6+T.infl*8,'抽取工程回扣'); toast('\uD83E\uDDE7 從「'+T.n+'」抽出回扣 '+fm(v)+'（黑錢）'); g38Save(); g38render(); }
var TD40=0; var _wu40c=workUpdate; workUpdate=function(dt){ _wu40c(dt); if(!gameOn()) return; TD40+=dt; if(TD40<1) return; TD40=0; try{ tend40().forEach(function(T){ if(T.st==='review'&&G38.clock>=T.end) tendReview40(T); else if(T.st==='open'&&G38.clock>=T.end) tendAward40(T); });
  if(G38.clock>20&&(!V40().trf||G38.clock-V40().trf>90)){ V40().trf=G38.clock; if(tend40().filter(function(t){ return t.st==='open'; }).length<6) tendDay40(); } }catch(e){ bkgErr(e,'tend tick'); } };
var _work40c=V39.Company.work; V39.Company.work=function(){ _work40c(); try{ tendWork40(); }catch(e){ bkgErr(e,'tendWork'); } };
/* ---- \uD83D\uDCD1 標案分頁 ---- */
G38TABS.splice(2,0,['tend','\uD83D\uDCD1 標案']);
var TDF40='open';
G38V.tend=function(){ var L=tend40(), h='<div class="rw"><b>\uD83D\uDCD1 政府電子採購網</b>（行政院公共工程委員會）<br><small>公開招標採「最低標」：投標金額不能超過預算，且要低於「底價」（不公開）才有效。得標拿 30% 預付款，履約完成驗收後拿尾款。</small><br>'+
    ['open','build','mine','done'].map(function(f){ return B38('tdf:'+f,{open:'\uD83D\uDCE2 招標中',build:'\uD83D\uDEA7 履約中',mine:'\uD83D\uDCDD 我的提案',done:'\uD83D\uDCC1 已決標'}[f],TDF40===f?'good':''); }).join(' ')+'</div>';
  var cos=myCos(), list=L.filter(function(T){ return TDF40==='open'?T.st==='open':TDF40==='build'?T.st==='build':TDF40==='mine'?T.by==='player':(T.st==='award'||T.st==='done'||T.st==='fail'); });
  h+=list.map(function(T){ var K=TK40[T.kind], x='<div class="rw"><b>'+escHTML(T.n)+'</b>　預算 <b>'+fm(T.bud)+'</b>'+(T.by==='player'?'　<small>（你的提案'+(T.infl?'・灌水 '+Math.round(T.infl*100)+'%':'')+'）</small>':'')+'<br><small>效益：'+K.fx+(K.env?'　需要環評':'')+'　資格：'+(K.co==='*'?'任何公司':K.co==='*trade'?'有出進口登記的公司（代理商）':(CO38[K.co]||{}).n)+'</small>';
    if(T.st==='review') x+='<br>⏳ 審議中，剩 '+Math.ceil(T.end-G38.clock)+' 秒'+(T.lobby?'（已關說）':'');
    if(T.st==='open'){ x+='<br>⏳ 截止 '+Math.ceil(T.end-G38.clock)+' 秒　投標廠商 '+T.bids.length+' 家'+(T.leak?'　\uD83E\uDD2B 底價 <b>'+fm(T.floor)+'</b>':'')+(T.rig?'　'+(T.rig===2?'\uD83D\uDC09 已圍標':'\uD83D\uDCD0 已綁標'):'');
      var ok=tendCos40({kind:T.kind}); x+='<br>'+(T.my?'\uD83D\uDCE8 已投標 '+fm(T.my.amt)+'（'+escHTML(T.my.cn)+'）　':'')+(ok.length?'<select data-i="tco'+T.id+'">'+ok.map(function(c){ return '<option value="'+c.id+'">'+escHTML(c.name)+'</option>'; }).join('')+'</select><input data-i="tam'+T.id+'" type="text" inputmode="text" placeholder="金額，例：650萬" style="width:120px">'+B38('tbid:'+T.id,'\uD83D\uDCE8 投標','good'):'<small>你沒有符合資格的公司</small>');
      x+='<br>'+B38('trig:'+T.id+':leak','\uD83E\uDD2B 買底價（'+fm(T.bud*0.01)+'）')+' '+B38('trig:'+T.id+':spec','\uD83D\uDCD0 綁標（'+fm(T.bud*0.03)+'）')+' '+B38('trig:'+T.id+':ring','\uD83D\uDC09 找人圍標')+(isOfficial40()?' '+B38('tsell:'+T.id,'\uD83E\uDDE7 以公職指定得標廠商收回扣'):''); }
    if(T.st==='build'){ x+='<br>\uD83D\uDEA7 '+escHTML(T.win.nm)+' 履約中 '+meter(T.prog/100)+' '+Math.round(T.prog)+'%'+(T.env?'':'　\uD83C\uDF3F 環評審查中 '+B38('tenv:'+T.id,'\uD83E\uDDE7 關說環評委員（'+fm(T.bud*0.01)+'）'))+'<br>決標 '+fm(T.win.amt)+'　已支出成本 '+fm(T.cost||0)+'　'+(T.took?'✅ 已抽回扣':B38('tskim:'+T.id,'\uD83E\uDDE7 抽工程回扣（轉成黑錢）')); }
    if(T.st==='award'||T.st==='done') x+='<br>'+(T.st==='done'?'✅ 完工':'\uD83D\uDD28 已決標')+'：'+escHTML(T.win.nm)+' '+fm(T.win.amt)+(T.sold?'（你收了回扣）':'');
    if(T.st==='fail') x+='<br>'+(T.by==='player'&&!T.win?'❌ 未通過／流標':'❌ 流標');
    return x+'</div>'; }).join('')||'<div class="rw"><small>目前沒有</small></div>';
  h+='<h4>\uD83D\uDCDD 民眾提案（讓政府出錢興建）</h4><div class="rw"><small>到政府服務中心遞件。可以「灌水」預算：通過機率變低、被審計查到的機率變高，但得標後能抽的回扣更多。關說市議會（中央案找行政院）能大幅提高通過率。</small><br><select data-i="pk40">'+Object.keys(TK40).map(function(k){ return '<option value="'+k+'">'+TK40[k].n+'（約 '+fm(TK40[k].b)+'）</option>'; }).join('')+'</select><select data-i="pi40"><option value="0">照實編列</option><option value="0.3">灌水 30%</option><option value="0.6">灌水 60%</option><option value="1">灌水 100%</option><option value="1.5">灌水 150%</option></select><label><input type="checkbox" data-i="pl40"> 關說議員（預算 2%）</label> '+B38('tprop','\uD83D\uDCDD 遞交提案','good')+'</div>';
  return h; };
var _g38act40c=g38act; g38act=function(a,b){ var p=a.split(':'), k=p[0], v=p[1];
  if(k==='tdf'){ TDF40=v; g38render(); return; }
  if(k==='tbid'){ tendBid40(v,iv(b,'tam'+v),iv(b,'tco'+v)); return; }
  if(k==='trig'){ tendRig40(v,p[2]); return; } if(k==='tsell'){ tendSell40(v); return; } if(k==='tskim'){ tendSkim40(v); return; }
  if(k==='tenv'){ var T=tend40().filter(function(t){ return String(t.id)===v; })[0]; if(T&&!T.env){ var n=nat().pm; bribe(n,Math.round(T.bud*0.01),'關說環評',function(){ T.envFast=1; T.kick+=0.01; toast('\uD83C\uDF3F 環評委員答應「加速審查」'); }); } g38render(); return; }
  if(k==='tprop'){ var cb=b.querySelector('[data-i="pl40"]'); tendPropose40(iv(b,'pk40'),+iv(b,'pi40'),!!(cb&&cb.checked)); return; }
  return _g38act40c(a,b); };

/* ================= v40 國防：軍用載具與武器、軍事基地、從軍、51區秘密研究所、外星人、幽浮 ================= */
CATS.push(['mil','國家設施・軍事']); CATCOLOR.mil=2;
ACC.olive=SM({color:0x55603a,roughness:0.8}); ACC.oliveD=SM({color:0x3b432a,roughness:0.85}); ACC.camoT=SM({color:0x8a7f5a,roughness:0.85}); ACC.navy=SM({color:0x5d6b78,roughness:0.6,metalness:0.3}); ACC.concrete=SM({color:0xa8a8a0,roughness:0.95});
ACC.ufoM=SM({color:0xb8c4cc,roughness:0.2,metalness:0.9}); ACC.ufoG=SM({color:0x6dff8a,emissive:0x2aff60,emissiveIntensity:1.4,roughness:0.3}); ACC.alienG=SM({color:0x9dff9a,emissive:0x1a8a2a,roughness:0.4,transparent:true,opacity:0.75});
ACC.signMil=signMat39('陸軍聯合指揮部','#1d2614','#e8e2b0'); ACC.signLab=signMat39('國家秘密研究所','#081410','#7dffa0'); ACC.sign51=signMat39('51區 禁止進入','#f4f4f4','#c4141a','#c4141a'); ACC.signAir=signMat39('國際機場  AIRPORT','#0d2238','#ffffff'); ACC.signSpace=signMat39('國家太空中心','#0b1020','#9fd4ff');
var MA40=function(){ return [ACC.dark,ACC.steel,ACC.glass,ACC.olive,ACC.oliveD,ACC.rubber,ACC.redglow,ACC.glow,ACC.white,ACC.camoT]; };
function MOPT40(o){ var b={acc:MA40(),dc:0,seat:1,seatPos:o.seat,engine:o.engine||'land',root:true,core:1,vmax:o.vmax||12,vacc:o.vacc||5,sw:[5],ltype:'head',mil40:o.lv===undefined?3:o.lv}; ['tank','gun40','heli','ufo40'].forEach(function(k){ if(o[k]!==undefined) b[k]=o[k]; }); return b; }
/* ---- 主力戰車（履帶、120 公厘主砲） ---- */
D('TANK40','主力戰車 8×12（可駕駛・主砲 F 鍵）','mil',8,12,9,function(){ var p=[], sp=[]; [-1,1].forEach(function(s){ p.push([bx(1.6,1.3,11.2,s*3.1,0.72,0),6]); p.push([bx(1.7,0.3,11.6,s*3.1,1.45,0),5]); }); engWheels(sp,[[-3.1,-4.2,0],[3.1,-4.2,0],[-3.1,-1.4,0],[3.1,-1.4,0],[-3.1,1.4,0],[3.1,1.4,0],[-3.1,4.2,0],[3.1,4.2,0]],0.55,1.2);
  p.push(extr([[-5.6,1.2],[5.3,1.2],[5.9,1.7],[4.4,2.3],[-5.6,2.3]],4.6,4)); p.push(extr([[-2.8,2.3],[2.0,2.3],[2.8,2.8],[1.9,3.45],[-2.8,3.45]],3.6,4)); p.push([cylZ(0.2,4.6,12,0,2.85,4.4),2]); p.push([cylZ(0.3,0.9,12,0,2.85,2.6),5]);
  p.push([cyl(0.45,0.5,0.35,12,-0.9,3.6,-1.0),5]); p.push([cylZ(0.06,1.1,6,-0.9,3.95,-0.5),1]); [-1,1].forEach(function(s){ for(var i=0;i<3;i++) p.push([cylZ(0.1,0.4,6,s*1.75,3.0+i*0.15,1.3),1]); }); p.push([bx(1.4,0.5,0.9,0,2.8,-3.2),5]); p.push([bx(0.3,0.12,0.06,1.6,1.9,5.62),8]); p.push([bx(0.3,0.12,0.06,-1.6,1.9,5.62),8]);
  return {parts:p,spins:sp}; },MOPT40({seat:[0.9,2.6,-1.2],vmax:10,vacc:5,tank:1,lv:3,gun40:{k:'cannon',cd:2.2,y:2.85,spd:78,R:7,n:'120 公厘主砲'}}));
D('APC40','八輪裝甲車 6×11（可駕駛・機槍 F 鍵）','mil',6,11,8,function(){ var p=[], sp=[]; engWheels(sp,[[-2.6,-3.7,0],[2.6,-3.7,0],[-2.6,-1.3,0],[2.6,-1.3,0],[-2.6,1.3,1],[2.6,1.3,1],[-2.6,3.7,1],[2.6,3.7,1]],0.68,0.55);
  p.push(extr([[-5.3,0.9],[4.6,0.9],[5.4,1.6],[4.4,2.6],[-5.3,2.6]],4.7,4)); p.push(extr([[-1.4,2.6],[1.2,2.6],[1.5,3.0],[-1.4,3.2]],2.0,5)); p.push([cylZ(0.09,2.4,8,0,2.95,2.4),1]); p.push([bx(4.8,0.12,0.06,0,2.1,-5.32),1]); p.push([bx(1.2,0.6,0.06,0,1.6,5.0),3]);
  [-1,1].forEach(function(s){ p.push([bx(0.3,0.12,0.06,s*1.8,1.9,5.42),8]); p.push([bx(0.06,0.4,1.0,s*2.36,2.0,3.2),3]); }); return {parts:p,spins:sp}; },MOPT40({seat:[-1.2,2.3,2.8],vmax:17,vacc:8,lv:3,gun40:{k:'mg',cd:0.12,y:2.95,n:'12.7 公厘機槍'}}));
D('MTRUCK40','軍用卡車 4×12（可駕駛・運補）','mil',4,12,9,function(){ var p=[], sp=[]; engWheels(sp,[[-1.75,3.6,1],[1.75,3.6,1],[-1.75,-2.4,0],[1.75,-2.4,0],[-1.75,-4.2,0],[1.75,-4.2,0]],0.7,0.5);
  p.push([bx(3.6,0.5,11.6,0,1.15,0),1]); cab39(p,2.4,5.9,3.8,1.4,2.4); p.push([bx(3.9,0.3,8,0,1.55,-1.9),4]); p.push(extr([[-5.8,1.7],[2.2,1.7],[2.2,3.6],[1.6,4.1],[-5.2,4.1],[-5.8,3.6]],3.9,10)); tail39(p,-5.85,3.9,1.2); return {parts:p,spins:sp}; },MOPT40({seat:[-0.8,2.0,4.3],vmax:15,vacc:6,lv:0}));
D('AHELI40','攻擊直升機 6×14（可駕駛・火箭 F 鍵）','mil',6,14,10,function(){ var p=[], sp=[]; var body=new T.SphereGeometry(1.3,16,10); body.scale(1,1,3.0); body.translate(0,2.2,1.5); p.push([body,4]); p.push([cylZ(0.35,6,10,0,2.6,-3.8),4]); p.push([bx(0.15,1.6,1.2,0,3.2,-6.6),4]); p.push([bx(2.4,0.1,0.8,0,2.6,-6.2),4]);
  var cp=new T.SphereGeometry(0.8,12,8); cp.scale(1,0.9,1.6); cp.translate(0,3.0,3.1); p.push([cp,3]); [-1,1].forEach(function(s){ p.push([bx(1.4,0.12,0.7,s*1.6,2.0,0.8),4]); p.push([cylZ(0.28,1.3,8,s*2.3,1.75,0.9),1]); p.push([beam([s*0.9,0.2,2.6],[s*0.9,0.2,-1.6],0.1,0.1),1]); p.push([beam([s*0.9,0.2,1.8],[s*0.6,1.3,1.8],0.08,0.08),1]); p.push([beam([s*0.9,0.2,-0.8],[s*0.6,1.3,-0.8],0.08,0.08),1]); });
  p.push([cylZ(0.08,1.2,6,0,1.4,5.6),1]); p.push([cyl(0.35,0.45,0.6,10,0,3.7,0.6),1]); sp.push({parts:[[bx(12,0.06,0.42,0,0,0),1],[bx(0.42,0.06,12,0,0,0),1],[cyl(0.25,0.25,0.15,10,0,0,0),1]],c:[0,4.15,0.6],rel:1,axis:'y',kind:'prop'});
  sp.push({parts:[[bx(0.05,2.0,0.22,0,0,0),1]],c:[0.18,3.3,-6.7],rel:1,axis:'x',kind:'prop'}); return {parts:p,spins:sp}; },MOPT40({engine:'air',heli:1,seat:[0,2.4,2.4],lv:6,gun40:{k:'rocket',cd:0.45,y:1.75,spd:62,R:6,pitch:-0.16,n:'70 公厘火箭'}}));
D('FIGHTER40','戰鬥機 12×14（可駕駛・飛彈 F 鍵）','mil',12,14,8,function(){ var p=[], sp=[]; engWheels(sp,[[0,4.6,1],[-1.4,-1.2,0],[1.4,-1.2,0]],0.35,0.3);
  p.push(extr([[-6.8,1.2],[4.4,1.2],[6.9,1.8],[4.4,2.5],[-6.8,2.3]],1.8,4)); var cp=new T.SphereGeometry(0.62,12,8); cp.scale(1,0.8,2.4); cp.translate(0,2.6,2.6); p.push([cp,3]);
  p.push(extr([[-4.8,1.55],[2.2,1.55],[-4.8,1.75]],11.8,4)); [-1,1].forEach(function(s){ p.push(extr([[-6.8,2.1],[-4.6,2.1],[-6.6,4.1],[-7,4.1]],0.12,4)); p.push(extr([[-6.8,1.6],[-5.0,1.6],[-6.8,1.7]],2.6,4)); p.push([cylZ(0.08,1.4,6,s*5.8,1.55,-2.6),8]); p.push([bx(0.1,0.1,0.8,s*3.6,1.4,-1.2),6]); });
  p.push([cylZ(0.45,0.4,12,0,1.8,-6.95),7]); p.push([bx(0.2,0.08,0.06,0,1.85,6.95),6]); return {parts:p,spins:sp}; },MOPT40({engine:'air',seat:[0,2.0,2.4],lv:7,gun40:{k:'missile',cd:0.9,y:1.4,spd:96,R:7,n:'響尾蛇空對空飛彈'}}));
D('UFO40','外星飛碟 10×10（可駕駛・需要反重力研究）','mil',10,10,8,function(){ var p=[], sp=[]; var d=new T.CylinderGeometry(4.9,3.2,0.9,32); d.translate(0,1.6,0); p.push([d,0]); var u=new T.CylinderGeometry(3.0,4.9,0.6,32); u.translate(0,2.35,0); p.push([u,0]); var dm=new T.SphereGeometry(2.0,20,12,0,Math.PI*2,0,Math.PI/2); dm.translate(0,2.6,0); p.push([dm,3]);
  for(var i=0;i<12;i++){ var a=i/12*Math.PI*2; p.push([sph(0.22,Math.cos(a)*4.3,1.6,Math.sin(a)*4.3,8,6),2]); } p.push([cyl(1.2,1.6,0.3,20,0,1.05,0),2]); [0,1,2].forEach(function(i){ var a=i/3*Math.PI*2; p.push([beam([Math.cos(a)*2,1.1,Math.sin(a)*2],[Math.cos(a)*2.8,0.1,Math.sin(a)*2.8],0.12,0.12),0]); });
  return {parts:p,spins:sp}; },{acc:[ACC.ufoG,ACC.glass,ACC.ufoM],dc:0,seat:1,seatPos:[0,2.4,0],engine:'air',root:true,core:1,heli:1,ufo40:1,mil40:0,gun40:{k:'laser',cd:0.25,y:1.2,n:'外星光束'}});
D('AIRLINER40','窄體噴射客機 20×22（可駕駛）','mil',20,22,14,function(){ var p=[], sp=[]; engWheels(sp,[[0,8.2,1],[-1.6,-0.4,0],[1.6,-0.4,0]],0.45,0.4); p.push([cylZ(1.45,17,20,0,2.6,0),8]); var n=new T.SphereGeometry(1.45,20,12); n.scale(1,1,2.2); n.translate(0,2.6,8.5); p.push([n,8]); var t=new T.ConeGeometry(1.45,4,20); t.rotateX(-Math.PI/2); t.translate(0,2.9,-10.4); p.push([t,8]);
  p.push(extr([[-2.4,1.9],[2.2,1.9],[-2.0,2.15]],19.6,8)); p.push(extr([[-11.6,3.4],[-9.6,3.4],[-11.4,7.4],[-12.2,7.4]],0.2,4)); p.push(extr([[-11.8,3.3],[-10.4,3.3],[-11.8,3.5]],7,8)); [-1,1].forEach(function(s){ p.push([cylZ(0.6,2.4,14,s*4.2,1.4,1.2),1]); p.push([bx(0.2,0.7,0.6,s*4.2,1.9,1.0),8]); });
  for(var i=0;i<14;i++){ p.push([bx(0.05,0.3,0.3,1.46,3.0,6-i*1.1),3]); p.push([bx(0.05,0.3,0.3,-1.46,3.0,6-i*1.1),3]); } p.push([bx(2.0,0.35,0.6,0,3.1,9.9),3]); p.push([bx(2.92,0.5,17,0,2.0,0),4]); return {parts:p,spins:sp}; },{acc:[ACC.dark,ACC.steel,ACC.glass,SM({color:0x1f5fd0,roughness:0.4}),ACC.redglow,ACC.glow,ACC.white,SM({color:0xf4f6f8,roughness:0.35})],dc:0,seat:1,seatPos:[-0.5,2.6,9.0],engine:'air',root:true,core:1,mil40:0,air40:1});
/* ---- 基地與機場設施（不可駕駛） ---- */
D('HANGAR40','棚廠 20×18','mil',20,18,30,function(){ var p=[], pts=[]; for(var i=0;i<=12;i++){ var a=Math.PI*i/12; pts.push([Math.cos(a)*8.8,0.3+Math.sin(a)*11]); } p.push(extr(pts,19.6,4)); p.push([bx(20,0.3,18,0,0.15,0),2]); p.push([bx(0.1,8,12,9.85,4.3,0),1]); p.push([bx(0.12,0.2,12.4,9.9,8.4,0),7]); return {parts:p}; },{acc:MA40(),dc:0});
D('RADAR40','雷達站 6×6（天線旋轉）','mil',6,6,20,function(){ var p=[]; p.push([bx(5,2.4,5,0,1.2,0),4]); p.push([cyl(0.35,0.5,4,10,0,4.4,0),2]); var dish=new T.SphereGeometry(2.6,18,10,0,Math.PI*2,0,Math.PI/3.2); dish.scale(1,0.45,1); dish.rotateX(Math.PI/2.4);
  return {parts:p,spins:[{parts:[[dish,9],[bx(5.6,0.2,0.3,0,0,0),2],[sph(0.25,0,0.3,1.2,8,6),7]],c:[0,7.0,0],axis:'y',kind:'always',speed:1.3}]}; },{acc:MA40(),dc:0});
D('BUNKER40','碉堡 10×8','mil',10,8,9,function(){ var p=[]; p.push(extr([[-4,0],[4,0],[4,2.4],[2.4,3.4],[-2.4,3.4],[-4,2.4]],9.6,0)); p.push([bx(5,0.35,0.1,0,2.4,4.02),1]); p.push([bx(1.4,2.0,0.1,-3.4,1.0,4.02),1]); return {parts:p}; },{acc:MA40(),dc:7});
D('WTOWER40','哨塔 4×4（探照燈）','mil',4,4,30,function(){ var p=[]; [[-1.6,-1.6],[1.6,-1.6],[-1.6,1.6],[1.6,1.6]].forEach(function(q){ p.push([beam([q[0],0,q[1]],[q[0]*0.8,8.4,q[1]*0.8],0.2,0.2),4]); }); p.push([bx(3.6,0.25,3.6,0,8.5,0),4]); p.push([bx(3.6,1.0,0.1,0,9.1,1.75),4]); p.push([bx(3.6,1.0,0.1,0,9.1,-1.75),4]); p.push([bx(0.1,1.0,3.6,1.75,9.1,0),4]); p.push([bx(4,0.25,4,0,11.2,0),5]);
  [[-1.6,-1.6],[1.6,1.6]].forEach(function(q){ p.push([beam([q[0],8.6,q[1]],[q[0],11.1,q[1]],0.12,0.12),1]); }); p.push([cylZ(0.3,0.5,10,0,10.0,1.9),8]); return {parts:p}; },{acc:MA40(),dc:0});
D('HELIPAD40','直升機停機坪 10×10','mil',10,10,1,function(){ var p=[]; p.push([bx(10,0.3,10,0,0.15,0),1]); var r=new T.TorusGeometry(4.2,0.18,6,32); r.rotateX(Math.PI/2); r.translate(0,0.32,0); p.push([r,10]); p.push([bx(0.5,0.04,3.4,-1.0,0.33,0),9]); p.push([bx(0.5,0.04,3.4,1.0,0.33,0),9]); p.push([bx(1.5,0.04,0.5,0,0.33,0),9]); return {parts:p}; },{acc:[ACC.dark,ACC.steel,ACC.glass,ACC.olive,ACC.oliveD,ACC.rubber,ACC.redglow,ACC.glow,ACC.white,ACC.amber],dc:0});
D('MILHQ40','陸軍聯合指揮部 16×14','mil',16,14,24,function(){ var p=[]; p.push([bx(16,0.4,14,0,0.2,0),11]); p.push([bx(15,7.6,12,0,4.2,-0.6),4]); p.push([bx(15.4,0.5,12.4,0,8.2,-0.6),5]); for(var i=0;i<6;i++){ p.push([bx(1.6,1.6,0.08,-6+i*2.4,5.6,5.42),3]); p.push([bx(1.6,1.6,0.08,-6+i*2.4,2.6,5.42),3]); }
  p.push([bx(8,1.4,0.12,0,7.0,5.5),12]); p.push([cyl(0.08,0.08,9,6,7,4.5,6.6),2]); p.push([bx(0.05,1.2,1.8,7,8.3,7.5),13]); return {parts:p}; },{acc:[ACC.dark,ACC.steel,ACC.glass,ACC.olive,ACC.oliveD,ACC.rubber,ACC.redglow,ACC.glow,ACC.white,ACC.camoT,ACC.concrete,ACC.signMil,ACC.govFlag||ACC.redglow],dc:0,uvk:[12]});
D('ALIENLAB40','秘密研究所 18×14（51區）','mil',18,14,22,function(){ var p=[]; p.push([bx(18,0.4,14,0,0.2,0),1]); p.push([bx(17,4.6,12,0,2.7,-0.8),1]); var dm=new T.SphereGeometry(4.2,24,12,0,Math.PI*2,0,Math.PI/2); dm.translate(-3.4,5.0,-1.2); p.push([dm,3]);
  [[3,1.4],[5.4,1.4],[7.4,1.4]].forEach(function(q){ p.push([cyl(0.8,0.8,3.6,14,q[0],2.2,q[1]+3.6),4]); p.push([cyl(0.9,0.9,0.3,14,q[0],4.1,q[1]+3.6),2]); }); p.push([bx(8,1.2,0.12,2.5,4.0,5.25),5]); p.push([bx(2.4,2.8,0.1,-5,1.6,5.25),2]); p.push([bx(3,0.2,0.2,-5,3.1,5.3),6]);
  return {parts:p}; },{acc:[ACC.concrete,ACC.steel,ACC.glass,ACC.alienG,ACC.signLab,ACC.ufoG],dc:0,uvk:[5]});
D('A51SIGN40','51區警告標誌 4×1','mil',4,1,8,function(){ var p=[]; [-1.5,1.5].forEach(function(x){ p.push([bx(0.15,3,0.15,x,1.5,0),1]); }); p.push([bx(4,1.3,0.1,0,2.5,0.1),2]); return {parts:p}; },{acc:[ACC.steel,ACC.sign51],dc:0,uvk:[2]});
D('TARGET40','射擊靶 2×1','mil',2,1,6,function(){ var p=[]; p.push([bx(0.15,1.6,0.15,0,0.8,0),1]); [1.0,0.7,0.4].forEach(function(r,i){ p.push([cylZ(r,0.06+i*0.02,20,0,2.2,0.05+i*0.02),i%2?3:2]); }); return {parts:p}; },{acc:[ACC.steel,ACC.redglow,ACC.white],dc:0});
D('RUNWAY40','機場跑道 14×120','mil',14,120,1,function(){ var p=[]; p.push([bx(14,0.3,120,0,0.15,0),1]); for(var z=-54;z<=54;z+=6) p.push([bx(0.35,0.04,3,0,0.32,z),2]); [-1,1].forEach(function(s){ for(var i=0;i<6;i++) p.push([bx(0.6,0.04,4,-3.6+i*1.45,0.32,s*56),2]); for(var z2=-58;z2<=58;z2+=8) p.push([sph(0.15,s*6.8,0.35,z2,6,4),3]); }); return {parts:p}; },{acc:[ACC.asph||ACC.dark,ACC.white,ACC.amber],dc:0});
D('TERMINAL40','機場航廈 30×16','mil',30,16,30,function(){ var p=[]; p.push([bx(30,0.4,16,0,0.2,0),1]); p.push([bx(28,8,13,0,4.4,-0.8),2]); var r=extr([[-7.6,8.4],[6.4,8.4],[7.2,9.6],[0,11.4],[-7.6,9.6]],29.4,3); p.push(r); for(var i=0;i<9;i++) p.push([bx(0.2,8,0.2,-13+i*3.25,4.4,5.7),3]); p.push([bx(10,1.4,0.12,0,9.0,6.6),4]); return {parts:p}; },{acc:[ACC.concrete,ACC.glass,ACC.white,ACC.signAir],dc:0,uvk:[4]});
D('ATCT40','塔台 6×6','mil',6,6,60,function(){ var p=[]; p.push([cyl(1.5,2.1,17,12,0,8.5,0),1]); var cab=new T.CylinderGeometry(2.9,2.4,2.6,8); cab.translate(0,18.4,0); p.push([cab,2]); p.push([cyl(3.1,3.1,0.4,8,0,19.9,0),1]); p.push([cyl(0.08,0.08,3,6,0,21.5,0),3]); p.push([sph(0.2,0,23.1,0,8,6),4]); return {parts:p}; },{acc:[ACC.concrete,ACC.glass,ACC.steel,ACC.redglow],dc:0});
/* ---- 載具武器（開車時按 F 或 \uD83C\uDFAF 開火鍵） ---- */
function vGun40(){ if(!S.driving||!veh) return null; for(var i=0;i<veh.items.length;i++){ var d=DEF[veh.items[i].t]; if(d.gun40) return d.gun40; } return null; }
var VF40=0;
function vFire40(){ var G=vGun40(); if(!G||VF40>0) return; if(veh.hp<=15){ toast('載具損壞，武器無法使用'); return; } VF40=G.cd; var A=veh.yaw+veh.h0, dir=new V3(Math.sin(A),G.pitch||0,Math.cos(A)).normalize(), bb=new T.Box3().setFromObject(veh.tg), c=bb.getCenter(new V3()), half=Math.max(bb.max.x-bb.min.x,bb.max.z-bb.min.z)/2;
  if(veh.cls==='air'&&!veh.heli) dir.y=Math.max(-0.5,Math.min(0.5,(veh.vy||0)/40));
  var mz=c.clone().addScaledVector(new V3(dir.x,0,dir.z).normalize(),half+1.2); mz.y=bb.min.y+G.y;
  if(G.k==='mg'||G.k==='laser'){ var h=hitFrom(mz,dir,G.k==='laser'?300:220), pt=h?h.point.clone():mz.clone().addScaledVector(dir,220); if(ufoRayHit40(mz,dir,G.k==='laser'?2:1)) { tracer(mz,mz.clone().addScaledVector(dir,60)); return; }
    if(G.k==='laser'){ laserFx40(mz,pt); if(h) explode(pt.x,pt.y,pt.z,3.2,{}); } else { try{ shootPistol(mz,{h:h,dir:dir,pt:pt}); }catch(e){ bkgErr(e,'vmg40'); } } }
  else { var v=dir.clone().multiplyScalar(G.spd||60); v.y+=G.k==='cannon'?1.5:0; var pr=launch('rocket',mz,v); var last=projs[projs.length-1]; if(last){ last.R=G.R||6.5; last.gv=G.k==='cannon'?3:1.2; last.fuse=G.k==='missile'?6:5; } boomSnd(G.k==='cannon'?0.9:0.35); shake(G.k==='cannon'?0.25:0.08,0.2); }
  if(!mil40()&&townAt(Math.floor(PP().x/VS),Math.floor(PP().z/VS))){ heat(G.k==='mg'?1:4,'在市區動用軍事武器'); } }
function laserFx40(a,b){ var g=new T.BufferGeometry().setFromPoints([a,b]), l=new T.Line(g,new T.LineBasicMaterial({color:0x6dff8a,transparent:true,opacity:1})); fxAdd(l,function(f,k){ f.o.material.opacity=1-k; },0.18); try{ puff(b.x,b.y,b.z,0x6dff8a,0.5,1.2); }catch(e){ bkgErr(e,'laserFx40'); } }
document.addEventListener('keydown',function(e){ if(e.code!=='KeyF'||e.repeat) return; var t=e.target; if(t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName)) return; if(vGun40()){ e.preventDefault(); e.stopPropagation(); vFire40(); } },true);
(function(){ var b=document.createElement('button'); b.className='bkg-vfire40'; b.textContent='\uD83C\uDFAF 開火'; b.style.cssText='position:absolute;right:140px;bottom:70px;z-index:30;display:none;padding:12px 16px;border-radius:14px;border:2px solid #ff6a4a;background:rgba(40,10,6,.82);color:#ffd8c8;font:bold 15px sans-serif;touch-action:none'; b.addEventListener('pointerdown',function(e){ e.preventDefault(); e.stopPropagation(); vFire40(); }); root.appendChild(b); })();
function vFireUI40(dt){ VF40=Math.max(0,VF40-dt); var b=$('.bkg-vfire40'); if(!b) return; var G=vGun40(); b.style.display=G?'block':'none'; if(G) b.textContent='\uD83C\uDFAF '+(G.n||'開火')+(VF40>0.3?' …':''); }
/* ---- 國防部：從軍與軍階 ---- */
var MIL40=[['二兵',0,150],['一兵',30,180],['上兵',80,220],['下士',160,300],['中士',280,380],['上士',450,480],['少尉',700,650],['中尉',1000,800],['上尉',1400,1000],['少校',1900,1300],['中校',2600,1700],['上校',3500,2200],['少將',5000,3200],['中將',7000,4500],['上將',10000,6500]];
function mil40(){ var m=V40().mil; return !!(m&&!inJail()); }
function milRank40(){ var m=V40().mil; return m?m.r:-1; }
function milJoin40(){ var V=V40(); if(V.mil){ toast('你已經是國軍了'); return; } if(inJail()){ toast('⛓ 服刑中'); return; } if(G38.pol){ toast('現任公職人員不能從軍'); return; } if(G38.cop){ toast('現職警察要先離職才能從軍'); return; } if(G38.rec>=3){ toast('前科太多，體檢與身家調查沒過'); return; }
  V.mil={r:0,m:0,t:G38.clock,sal:0,dr:null}; V.milMax=Math.max(V.milMax,0); g38log('\uD83C\uDF96 入伍，二兵'); toast('\uD83C\uDF96 入伍報到！你現在是二兵。到基地執行任務累積功績'); snd('pick'); g38Save(); g38render(); }
function milMerit40(n){ var m=V40().mil; if(!m) return; m.m+=n; while(m.r<MIL40.length-1&&m.m>=MIL40[m.r+1][1]){ m.r++; V40().milMax=Math.max(V40().milMax,m.r); toast('\uD83C\uDF96 晉升為 '+MIL40[m.r][0]+'！'); g38log('\uD83C\uDF96 晉升 '+MIL40[m.r][0]); snd('pick'); } achCheck(); }
function inSite40(k,pad){ var R=siteRec40(k); if(R.x===undefined) return false; var F=siteFoot40(k), P=PP(); pad=pad||6; return P.x>R.x+F.x0-pad&&P.x<R.x+F.x1+pad&&P.z>R.z+F.z0-pad&&P.z<R.z+F.z1+pad; }
var MISS40=[['guard','\uD83E\uDE96 營區站哨巡邏',0,60,'在基地內待滿 30 秒，功績 +10'],['drill','\uD83C\uDFAF 實彈射擊演習',3,180,'在基地旁擺出 5 個靶，用戰車、甲車或直升機打掉，每個功績 +15'],['supply','\uD83D\uDE9A 軍品運補',1,150,'開軍用卡車把物資送到指定城市的政府服務中心，功績 +30'],['a51','\uD83D\uDEF8 51區夜間警戒',8,240,'晚上到 51區巡邏，可能遇到幽浮，功績 +40'],
  ['sell','\uD83D\uDCB0 盜賣軍火給黑道',5,300,'黑錢入袋，風險很高'],['proc','\uD83E\uDDFE 浮報軍品採購',11,400,'少校以上主管採購，浮報差額變黑錢'],['buy','\uD83C\uDF96 打點升官',0,120,'花錢買功績（風險 +）'],['quit','\uD83D\uDEAA 退伍',0,0,'']];
function milAct40(a){ var m=V40().mil; if(!m){ toast('還沒入伍'); return; } var row=MISS40.filter(function(r){ return r[0]===a; })[0]; if(!row) return; if(m.r<row[2]){ toast('要升到 '+MIL40[row[2]][0]+' 才能'+row[1].slice(2)); return; } var s=cd38('m_'+a); if(s){ toast('⏳ '+s+' 秒後才能再做'); return; }
  if(a==='quit'){ ask('確定退伍嗎？（軍階會保留在紀錄裡）',function(){ V40().mil=null; g38log('\uD83D\uDEAA 退伍'); toast('\uD83D\uDEAA 光榮退伍'); g38Save(); g38render(); }); return; }
  if(a==='guard'){ if(!inSite40('base')){ toast('要先到陸軍聯合基地（中央部會分頁可以導航）'); siteNav40('base'); return; } m.task={k:'guard',t:30}; toast('\uD83E\uDEAA 站哨中，留在基地裡 30 秒'); }
  else if(a==='drill'){ if(!inSite40('base',40)){ toast('要在基地附近才能演習'); siteNav40('base'); return; } drillStart40(); }
  else if(a==='supply'){ var P=PP(), L=nearestTowns(P.x,P.z,4), c=L[Math.min(L.length-1,1+Math.floor(Math.random()*Math.max(1,L.length-1)))]; if(!c){ toast('附近沒有城市'); return; } var gp=govPos(c.c); m.task={k:'supply',x:gp.x+10,z:gp.z+20,n:c.c.name,t:600}; navTarget={n:c.c.name+'（軍品運補）',x:gp.x+10,y:gp.y,z:gp.z+20}; toast('\uD83D\uDE9A 開軍用卡車把軍品送到 '+c.c.name+' 政府服務中心'); }
  else if(a==='a51'){ m.task={k:'a51',t:120}; siteNav40('a51'); toast('\uD83D\uDEF8 到 51區附近巡邏 120 秒（晚上比較容易遇到怪事）'); }
  else if(a==='sell'){ var v=Math.round(rnd38(2e6,6e6)*(1+m.r*0.3)); gainDirty(v,'把彈藥、槍枝賣給黑道'); heat(14,'軍火流向不明'); if(gang()) gJh(30); if(Math.random()<0.25) caseAdd(18,'盜賣國軍軍火'); }
  else if(a==='proc'){ var v2=Math.round(rnd38(1e7,4e7)*(1+(m.r-11)*0.5)); gainDirty(v2,'浮報軍品採購價差'); heat(16,'軍購價格異常'); if(Math.random()<0.3) caseAdd(20,'軍購弊案'); }
  else if(a==='buy'){ var c2=Math.round(300000*(1+m.r)); if(!payAny(c2,'打點長官')) return; milMerit40(Math.round(MIL40[Math.min(MIL40.length-1,m.r+1)][1]*0.12)+10); heat(4); }
  cd38('m_'+a,row[3]); g38Save(); g38render(); }
var DRILL40=null;
function drillStart40(){ var R=siteRec40('base'), F=siteFoot40('base'), ids=[]; for(var i=0;i<5;i++){ var x=Math.round(R.x+F.x1+14+i*5), z=Math.round(R.z+F.z0+10+(i%2)*6), y=Math.round(groundAt(x,z,(R.y||0)*PH+20)/PH), o={t:'TARGET40',x:x,y:y,z:z,r:3,c:0,m:0}; if(addPiece(o,true)) ids.push(o.id); }
  if(!ids.length){ toast('靶場位置被擋住了'); return; } DRILL40={ids:ids,t:180,n:ids.length}; flushUrgent(); changed(); toast('\uD83C\uDFAF 演習開始！基地東側有 '+ids.length+' 個靶，180 秒內打掉'); }
function drillTick40(dt){ if(!DRILL40) return; DRILL40.t-=dt; var left=DRILL40.ids.filter(function(id){ return pieces.has(id); }).length, hit=DRILL40.n-left; if(hit>(DRILL40.hit||0)){ milMerit40((hit-(DRILL40.hit||0))*15); DRILL40.hit=hit; toast('\uD83C\uDFAF 命中！（'+hit+'/'+DRILL40.n+'）'); }
  if(!left||DRILL40.t<=0){ DRILL40.ids.forEach(function(id){ if(pieces.has(id)) removePiece(id,true); }); toast(left?'⏱ 演習結束，命中 '+hit+' 個':'\uD83C\uDFC5 全部命中！額外功績 +20'); if(!left) milMerit40(20); DRILL40=null; changed(); g38Save(); } }
var MIL40T=0;
function milTick40(dt){ var m=V40().mil; drillTick40(dt); MIL40T+=dt; if(MIL40T<1) return; MIL40T=0;
  if(m){ m.sal=(m.sal||0)+1; if(m.sal>=60){ m.sal=0; gainClean(MIL40[m.r][2]*10,'國軍薪餉',true); }
    var T_=m.task; if(T_){ T_.t--; if(T_.k==='guard'){ if(!inSite40('base')){ toast('擅離崗位，站哨任務失敗'); m.task=null; } else if(T_.t<=0){ milMerit40(10); toast('\uD83E\uDE96 站哨完成，功績 +10'); m.task=null; } }
      else if(T_.k==='supply'){ var P=PP(); if(S.driving&&veh&&veh.items.some(function(it){ return it.t==='MTRUCK40'; })&&Math.hypot(P.x-T_.x,P.z-T_.z)<16){ milMerit40(30); gainClean(30000,'運補任務加給'); toast('\uD83D\uDE9A 軍品送達 '+T_.n+'，功績 +30'); m.task=null; navTarget=null; } else if(T_.t<=0){ toast('⏱ 運補逾時'); m.task=null; } }
      else if(T_.k==='a51'){ var R=siteRec40('a51'), P2=PP(); if(R.x!==undefined&&Math.hypot(P2.x-R.x,P2.z-R.z)<120){ if(T_.t<=0){ milMerit40(40); toast('\uD83D\uDEF8 51區警戒完成，功績 +40'); m.task=null; } else if(Math.random()<0.01&&!UFO40.list.length) ufoSpawn40(P2.x,P2.z,1,'scout'); } else if(T_.t<=0){ toast('⏱ 沒有到 51區巡邏，任務失敗'); m.task=null; } } } }
  baseGuard40(); }
/* ---- 闖入軍事管制區、偷軍車 ---- */
var TRES40={t:0,warn:0};
function a51Clear40(){ var m=V40().mil; return (m&&m.r>=11)||V40().res.pass>G38.clock||(V40().res.passP); }
function baseGuard40(){ var inB=inSite40('base',4), inA=inSite40('a51',8); if(!(inB||inA)){ TRES40.t=0; TRES40.warn=0; return; } var ok=inA?a51Clear40():mil40(); if(ok){ TRES40.t=0; return; }
  TRES40.t++; if(!TRES40.warn){ TRES40.warn=1; toast(inA?'⚠ 51區：「你已進入最高機密管制區，立刻離開，否則開槍！」':'⚠ 憲兵：「這裡是軍事管制區，民眾請立即離開！」'); snd('err'); }
  if(TRES40.t>8&&TRES40.t%4===0&&Math.random()<(inA?0.45:0.3)){ arrest40(inA?'擅闖 51區最高機密設施':'擅闖軍事管制區',inA?180:60); caseAdd(inA?20:8,inA?'刺探國家機密':'擅闖軍事管制區'); TRES40.t=0; } }
var _enter40d=enterVehicle; enterVehicle=function(id){ _enter40d(id); try{ if(!veh) return; var lv=-1, ufo=false; veh.items.forEach(function(it){ var d=DEF[it.t]; if(d.mil40!==undefined&&d.mil40>lv) lv=d.mil40; if(d.ufo40) ufo=true; });
  if(ufo&&!V40().res.grav){ toast('\uD83D\uDEF8 飛碟毫無反應……要先在秘密研究所完成「反重力引擎」研究'); exitVehicle(); return; }
  if(lv>=0&&!ufo&&!veh.items.some(function(it){ return DEF[it.t].air40; })){ var r=milRank40(); if(r<0){ heat(25,'竊取國軍裝備'); caseAdd(15,'竊取國軍軍用車輛'); toast('\uD83D\uDEA8 你偷開了國軍的軍用載具！憲兵正在追你'); chase40('竊取軍車'); } else if(r<lv){ toast('⚠ 軍階不夠（要 '+MIL40[lv][0]+'），擅自動用裝備會被記過'); V40().mil.m=Math.max(0,V40().mil.m-20); } } }catch(e){ bkgErr(e,'enter40d'); } };
/* ---- 51區秘密研究所：研究外星科技 ---- */
var RES40={decode:{n:'\uD83D\uDCE1 解讀外星訊號',c:3e7,t:180,d:'可以和研究所裡的外星人溝通（第一類接觸）'},grav:{n:'\uD83D\uDEF8 反重力引擎',c:1e8,t:300,d:'讓停在 51區的飛碟可以駕駛'},laser:{n:'\uD83D\uDD06 外星雷射槍',c:6e7,t:240,d:'新武器：外星雷射槍（徒步）'},
  cloak:{n:'\uD83D\uDC7B 光學迷彩',c:1.5e8,t:360,d:'之後所有「被查風險」增加量 -30%'},fusion:{n:'⚛ 外星能源核心',c:2e8,t:420,d:'技術授權，每分鐘 150 萬乾淨收入（需要 20 單位月球氦-3）',he3:20}};
function labNear40(){ var R=siteRec40('a51'); if(R.x===undefined) return false; var P=PP(); return Math.hypot(P.x-(R.x+9),P.z-(R.z+7))<30; }
function resStart40(k){ var R=RES40[k], V=V40(); if(!R) return; if(!a51Clear40()){ toast('你沒有 51區的安全許可'); return; } if(!labNear40()){ toast('要到 51區秘密研究所裡面'); siteNav40('a51'); return; } if(V.res[k]){ toast('已經研究完成'); return; } if(V.res.cur){ toast('研究所一次只能做一個研究'); return; }
  if(R.he3&&(V.space.he3||0)<R.he3){ toast('需要 '+R.he3+' 單位月球氦-3（太空分頁：登月採集）'); return; } if(!payAny(R.c,'研究經費：'+R.n.slice(2))) return; if(R.he3) V.space.he3-=R.he3; V.res.cur={k:k,end:G38.clock+R.t}; toast('\uD83D\uDD2C 開始研究「'+R.n.slice(2)+'」，'+R.t+' 秒'); g38Save(); g38render(); }
function resTick40(){ var V=V40(), c=V.res.cur; if(!c||G38.clock<c.end) return; V.res[c.k]=1; V.res.cur=null; toast('\uD83D\uDD2C 研究完成：'+RES40[c.k].n); g38log('\uD83D\uDD2C 研究完成 '+RES40[c.k].n); snd('pick'); resApply40(); achCheck(); g38Save(); }
function resApply40(){ var V=V40(); if(V.res.laser&&!WEAP.some(function(w){ return w.id==='laser'; })){ WEAP.push({id:'laser',ico:'\uD83D\uDD06',n:'外星雷射槍',cd:0.14}); try{ renderWeap(); }catch(e){ bkgErr(e,'resApply40'); } } }
var _heat40=heat; heat=function(n,why){ if(n>0&&V40().res.cloak) n*=0.7; return _heat40(n,why); };
var _fire40=fireWeapon; fireWeapon=function(cx,cy){ if(S.weapon!=='laser') return _fire40(cx,cy); if(!S.walking||S.driving||hero.dead||wcd>0) return false; wcd=0.14; var A=aimPoint(cx,cy), hp=hero.pos, hand=new V3(hp.x,hp.y+2.7,hp.z), dir=A.pt.clone().sub(hand).normalize(); hero.yaw=Math.atan2(dir.x,dir.z); if(hero.obj) hero.obj.rotation.y=hero.yaw; aimT=0.8;
  if(ufoRayHit40(hand,dir,1)){ laserFx40(hand,hand.clone().addScaledVector(dir,60)); return true; } laserFx40(hand,A.pt); shotSnd(); if(A.h){ if(A.h.mid!==undefined||A.h.aid!==undefined){ try{ shootPistol(hand,A); shootPistol(hand,A); }catch(e){ bkgErr(e,'laser'); } } else explode(A.pt.x,A.pt.y,A.pt.z,2.2,{}); } return true; };
/* ---- 外星人（研究所裡） ---- */
PROF.alien={n:'外星人',e:'\uD83D\uDC7D',st:{shirt:0xa8b8c0,pants:0x8898a0,hat:'helmet',hc:0x7dff8a},w:0,sp:1.6,lines:['\uD800\uDF00\uD800\uDF0D\uD800\uDF0F…（聽不懂的語言）','……','（牠用大大的黑眼睛盯著你）']};
var ALIENS40=[];
function alienTick40(){ var R=siteRec40('a51'), P=PP(); ALIENS40=ALIENS40.filter(function(v){ return vills.indexOf(v)>=0; }); if(R.x===undefined||!siteHas40('a51')||Math.hypot(P.x-R.x,P.z-R.z)>110){ ALIENS40.forEach(function(v){ removeVill(v); }); ALIENS40=[]; return; }
  if(ALIENS40.length<2){ var x=R.x+4+ALIENS40.length*3, z=R.z+3, v=addVill('alien',x,groundAt(x,z,(R.y||0)*PH+8),z,{keep:true,name:['ZETA-'+(7+ALIENS40.length),'灰人'][ALIENS40.length%2]}); if(v){ v.alien40=1; v.obj.scale.set(0.8,0.8,0.8); ALIENS40.push(v); } }
  if(V40().res.decode) ALIENS40.forEach(function(v){ PROF.alien.lines=['我們來自網罟座，離這裡 39 光年。','你們的月球上有很多氦-3，可以做成很好的能源。','有些同伴沒那麼友善……小心天上的光。','謝謝你讓我們安全待在這裡。']; }); }
var _villTalk40=typeof villTalk==='function'?villTalk:null;
function alienContact40(){ var V=V40(); if(!V.res.decode){ toast('\uD83D\uDC7D 聽不懂牠在說什麼（要先研究「解讀外星訊號」）'); return; } if(cd38('alien',600)){ toast('\uD83D\uDC7D 外星人在休息，晚點再來'); return; }
  choice('\uD83D\uDC7D 第一類接觸','外星人用意念傳來訊息：「我們可以交換一些東西。」',[{l:'\uD83D\uDD2D 交換星圖',s:'下一次登月採集的氦-3 加倍',fn:function(){ V.mods.he3x=2; toast('\uD83D\uDD2D 拿到月球氦-3 礦脈的星圖'); g38Save(); }},{l:'\uD83D\uDC8E 交換外星合金',s:'拿去黑市賣 5,000 萬黑錢（國安局會盯上你）',fn:function(){ gainDirty(5e7,'黑市賣出外星合金'); heat(12,'機密物品流出'); g38Save(); }},{l:'\uD83E\uDD1D 只是聊聊',s:'聲望 +5',fn:function(){ G38.rep=clamp38(G38.rep+5,0,100); V.ufo.contact++; achCheck(); g38Save(); }}]); }
/* ---- 幽浮：51區夜晚的目擊、外星人入侵城市 ---- */
var UFO40={list:[],inv:null,acc:0};
function ufoMesh40(){ var g=new T.Group(), d=new T.Mesh(new T.CylinderGeometry(4.2,2.8,0.9,28),ACC.ufoM); g.add(d); var dm=new T.Mesh(new T.SphereGeometry(1.8,16,10,0,Math.PI*2,0,Math.PI/2),ACC.glass); dm.position.y=0.4; g.add(dm);
  for(var i=0;i<10;i++){ var a=i/10*Math.PI*2, l=new T.Mesh(new T.SphereGeometry(0.25,8,6),ACC.ufoG); l.position.set(Math.cos(a)*3.6,0,Math.sin(a)*3.6); g.add(l); } var bm=new T.Mesh(new T.ConeGeometry(3.2,14,20,1,true),new T.MeshBasicMaterial({color:0x7dff9a,transparent:true,opacity:0.0,depthWrite:false,side:T.DoubleSide})); bm.position.y=-7.2; g.add(bm); g.userData.beam=bm; scene.add(g); return g; }
function ufoSpawn40(x,z,n,mode){ for(var i=0;i<n;i++){ var g=ufoMesh40(), a=Math.random()*6.28, r=10+Math.random()*30; g.position.set(x+Math.cos(a)*r,groundAt(x,z,200)+(mode==='inv'?16:24)+Math.random()*10,z+Math.sin(a)*r); UFO40.list.push({g:g,hp:mode==='inv'?4:2,mode:mode,cx:x,cz:z,a:a,r:r,t:0,shot:2+Math.random()*3,life:mode==='inv'?260:60}); } }
function ufoRayHit40(o,d,dmg){ var hit=null, best=1e9; UFO40.list.forEach(function(u){ var c=u.g.position, oc=c.clone().sub(o), t=oc.dot(d); if(t<0||t>320) return; var dist=oc.sub(d.clone().multiplyScalar(t)).length(); if(dist<4.4&&t<best){ best=t; hit=u; } }); if(hit) ufoDmg40(hit,dmg||1); return !!hit; }
function ufoDmg40(u,n){ u.hp-=n; try{ puff(u.g.position.x,u.g.position.y,u.g.position.z,0xffaa40,0.8,2); }catch(e){ bkgErr(e,'ufoDmg40'); } if(u.hp<=0) ufoKill40(u); }
function ufoKill40(u){ var i=UFO40.list.indexOf(u); if(i<0) return; UFO40.list.splice(i,1); var p=u.g.position; scene.remove(u.g); explode(p.x,Math.max(p.y,groundAt(p.x,p.z,p.y)+2),p.z,4,{}); var V=V40(); V.ufo.kill++; var rw=u.mode==='inv'?3000000:1500000; gainClean(rw,'國安局：擊落不明飛行物獎金'); if(mil40()) milMerit40(u.mode==='inv'?50:30); g38log('\uD83D\uDEF8 擊落幽浮'); achCheck(); g38Save(); }
function ufoTick40(dt){ var P=PP(); for(var i=UFO40.list.length-1;i>=0;i--){ var u=UFO40.list[i], p=u.g.position; u.t+=dt; u.life-=dt;
    if(u.mode==='scout'){ u.a+=dt*0.6; var tx=u.cx+Math.cos(u.a)*40, tz=u.cz+Math.sin(u.a)*40; p.x+=(tx-p.x)*Math.min(1,dt*0.8); p.z+=(tz-p.z)*Math.min(1,dt*0.8); p.y+=Math.sin(u.t*2)*0.05; }
    else { u.a+=dt*0.35; var tx2=u.cx+Math.cos(u.a)*u.r, tz2=u.cz+Math.sin(u.a)*u.r; p.x+=(tx2-p.x)*Math.min(1,dt*0.6); p.z+=(tz2-p.z)*Math.min(1,dt*0.6); u.shot-=dt;
      if(u.shot<=0){ u.shot=3+Math.random()*3; var gx=p.x+(Math.random()-0.5)*16, gz=p.z+(Math.random()-0.5)*16, gy=groundAt(gx,gz,p.y); u.g.userData.beam.material.opacity=0.45; laserFx40(p.clone(),new V3(gx,gy,gz)); explode(gx,gy+0.5,gz,2.6,{}); if(Math.hypot(P.x-gx,P.z-gz)<5&&S.walking){ try{ hurtFlash=0.6; }catch(e){ bkgErr(e,'ufo hurt'); } } }
      u.g.userData.beam.material.opacity=Math.max(0,u.g.userData.beam.material.opacity-dt*0.6); }
    u.g.rotation.y+=dt*1.5;
    projs.forEach(function(pr){ if(pr.k!=='rocket'&&pr.k!=='grenade') return; if(pr.o.position.distanceTo(p)<5){ pr.t=pr.fuse; ufoDmg40(u,pr.R>=7?2:1); } });
    if(u.life<=0||Math.hypot(p.x-P.x,p.z-P.z)>500){ scene.remove(u.g); UFO40.list.splice(i,1); if(u.mode==='scout') toast('\uD83D\uDEF8 那道光消失在夜空裡……'); } }
  var I=UFO40.inv; if(I){ var left=UFO40.list.filter(function(u){ return u.mode==='inv'; }).length; if(!left){ UFO40.inv=null; var k=I.n; toast(I.timeout?'\uD83D\uDEF8 外星艦隊撤退了':'\uD83C\uDF89 成功擊退外星人入侵！'+I.town+' 得救了'); if(!I.timeout){ G38.rep=clamp38(G38.rep+10,0,100); V40().ufo.saved=(V40().ufo.saved||0)+1; gainClean(2e7,'行政院頒發保衛家園獎金'); achCheck(); } g38log('\uD83D\uDEF8 外星入侵結束'); g38Save(); } else if(G38.clock>I.end){ I.timeout=1; UFO40.list.forEach(function(u){ if(u.mode==='inv') u.life=0; }); } } }
function invasion40(force){ if(UFO40.inv) return; if(!force&&G38.opts.ufo===false) return; var P=PP(), L=nearestTowns(P.x,P.z,1)[0]; if(!L) return; var C=cCenter(L.c); if(Math.hypot(C.x-P.x,C.z-P.z)>260) return; var n=4+Math.floor(Math.random()*3);
  UFO40.inv={town:L.c.name,n:n,end:G38.clock+240}; ufoSpawn40(C.x,C.z,n,'inv'); siren(); toast('\uD83D\uDEA8 緊急警報：不明飛行物入侵 '+L.c.name+'！用戰車、直升機、戰鬥機或火箭筒擊落它們'); g38log('\uD83D\uDEF8 外星人入侵 '+L.c.name); }
var UFON40=0;
function ufoAmbient40(dt){ UFON40+=dt; if(UFON40<20) return; UFON40=0; var h=hourNow(), night=h>=20||h<5, R=siteRec40('a51'), P=PP();
  if(night&&R.x!==undefined&&Math.hypot(P.x-R.x,P.z-R.z)<300&&!UFO40.list.length&&Math.random()<0.25){ ufoSpawn40(R.x+(Math.random()-0.5)*80,R.z+(Math.random()-0.5)*80,1,'scout'); V40().ufo.seen++; toast('\uD83D\uDEF8 天空出現不明光點，正在低空盤旋……'); achCheck(); }
  if(!UFO40.inv&&G38.opts.ufo!==false&&(V40().res.decode||V39W.day>=5)&&Math.random()<0.004) invasion40(false); }
/* ---- \uD83C\uDF96 國防分頁 ---- */
if(G38.opts.ufo===undefined) G38.opts.ufo=true;
G38TABS.splice(3,0,['mil','\uD83C\uDF96 國防']);
G38V.mil=function(){ var V=V40(), m=V.mil, h='<div class="rw"><b>\uD83C\uDF96 國防部</b><br><small>入伍後在基地出任務升官。下士可開戰車與甲車、少尉可開攻擊直升機、中尉可開戰鬥機。開載具時按 <b>F</b> 或右下角「\uD83C\uDFAF 開火」。平民偷開軍車會被追緝。</small><br>'+B38('snav:base','\uD83E\uDDED 導航到陸軍聯合基地')+' '+B38('snav:a51','\uD83E\uDDED 導航到 51區')+'</div>';
  if(!m) h+='<div class="rw">'+B38('mjoin','\uD83C\uDF96 入伍（志願役）','good')+(V.milMax>=0?'<br><small>最高軍階：'+MIL40[V.milMax][0]+'</small>':'')+'</div>';
  else { var nx=MIL40[m.r+1]; h+='<div class="rw">軍階 <b>'+MIL40[m.r][0]+'</b>　功績 '+Math.round(m.m)+(nx?' / '+nx[1]+'（下一階 '+nx[0]+'）':'')+'　月俸 '+fm(MIL40[m.r][2]*10)+'/分鐘'+(m.task?'<br>\uD83D\uDCCB 任務進行中：'+({guard:'站哨',supply:'運補到 '+(m.task.n||''),a51:'51區警戒'}[m.task.k]||'')+'（'+Math.max(0,Math.round(m.task.t))+' 秒）':'')+(DRILL40?'<br>\uD83C\uDFAF 演習剩 '+Math.ceil(DRILL40.t)+' 秒':'')+'</div>';
    h+=MISS40.map(function(r){ var lock=m.r<r[2], s=cd38('m_'+r[0]); return '<div class="rw">'+B38('mact:'+r[0],r[1],lock?'':'good')+' <small>'+r[4]+(lock?'（'+MIL40[r[2]][0]+'以上）':'')+(s?'　⏳ '+s+' 秒':'')+'</small></div>'; }).join(''); }
  h+='<h4>\uD83D\uDEF8 51區・國家安全局</h4><div class="rw">安全許可：'+(a51Clear40()?'✅ 有':'❌ 沒有')+(a51Clear40()?'':'　'+B38('apass','\uD83E\uDDE7 向國安局買臨時許可（5,000 萬，20 分鐘）')+'<small>（上校以上自動取得）</small>')+'<br>幽浮目擊 '+V.ufo.seen+' 次　擊落 '+V.ufo.kill+' 架　第一類接觸 '+V.ufo.contact+' 次'+(UFO40.inv?'<br><b class="red">\uD83D\uDEA8 外星人正在入侵 '+escHTML(UFO40.inv.town)+'，剩 '+UFO40.list.filter(function(u){ return u.mode==='inv'; }).length+' 架</b>':'')+'<br>'+B38('ufoopt',G38.opts.ufo?'⏸ 關閉外星入侵事件':'▶ 開啟外星入侵事件')+' '+B38('ufonow','\uD83D\uDEF8 立刻觸發外星入侵（測試用）')+'</div>';
  h+='<h4>\uD83D\uDD2C 秘密研究所</h4>'+(V.res.cur?'<div class="rw">研究中：'+RES40[V.res.cur.k].n+'，剩 '+Math.max(0,Math.ceil(V.res.cur.end-G38.clock))+' 秒</div>':'')+Object.keys(RES40).map(function(k){ var R=RES40[k]; return '<div class="rw">'+(V.res[k]?'✅ ':'')+'<b>'+R.n+'</b>　'+fm(R.c)+'・'+R.t+' 秒<br><small>'+R.d+'</small>'+(V.res[k]?'':' '+B38('res:'+k,'開始研究'))+'</div>'; }).join('')+'<div class="rw">'+B38('alien','\uD83D\uDC7D 和外星人溝通')+'<small>（要在研究所旁）</small></div>';
  return h; };
var _g38act40d=g38act; g38act=function(a,b){ var p=a.split(':'), k=p[0], v=p[1];
  if(k==='mjoin'){ milJoin40(); return; } if(k==='mact'){ milAct40(v); return; } if(k==='res'){ resStart40(v); return; }
  if(k==='apass'){ if(payAny(5e7,'國安局臨時安全許可')){ V40().res.pass=G38.clock+1200; heat(6); toast('\uD83D\uDD76 拿到 51區臨時安全許可（20 分鐘）'); } g38render(); return; }
  if(k==='alien'){ if(!labNear40()){ toast('要在 51區秘密研究所旁邊'); return; } alienContact40(); return; }
  if(k==='ufoopt'){ G38.opts.ufo=!G38.opts.ufo; g38Save(); g38render(); return; } if(k==='ufonow'){ invasion40(true); if(!UFO40.inv) toast('要在城市附近（260 公尺內）才能觸發'); g38close(); return; }
  return _g38act40d(a,b); };
ACH38.push(['soldier','\uD83C\uDF96 將軍','在國軍升到少將',function(){ return V40().milMax>=12; }],['ufo','\uD83D\uDEF8 幽浮獵人','擊落 3 架不明飛行物',function(){ return V40().ufo.kill>=3; }],['hero40','\uD83C\uDF0D 地球守護者','擊退一次外星人入侵',function(){ return (V40().ufo.saved||0)>=1; }],['contact','\uD83D\uDC7D 第一類接觸','和外星人溝通',function(){ return V40().ufo.contact>=1; }]);
var _wu40d=workUpdate; workUpdate=function(dt){ _wu40d(dt); if(!gameOn()) return; try{ vFireUI40(dt); milTick40(dt); ufoTick40(dt); ufoAmbient40(dt); resTick40(); if(!alienTick40.t||G38.clock-alienTick40.t>3){ alienTick40.t=G38.clock; alienTick40(); } }catch(e){ bkgErr(e,'v40d'); } };
setTimeout(function(){ try{ resApply40(); }catch(e){ bkgErr(e,'resApply40 init'); } },1500);

/* ================= v40 太空：國家太空中心、火箭發射、太空站、衛星、登月採集氦-3、太空科技公司 ================= */
LIC38.space={n:'太空發射許可（國家太空中心）',fee:200000,q:'air',d:'成立太空科技公司、發射商業衛星、經營太空旅遊'};
ACC.rocketW=SM({color:0xf4f6f8,roughness:0.35}); ACC.rocketB=SM({color:0x1b1d22,roughness:0.5}); ACC.bell=SM({color:0x6b6e74,roughness:0.3,metalness:0.8}); ACC.ylw=SM({color:0xffc21a,roughness:0.6});
D('LAUNCH40','火箭發射台 16×16','mil',16,16,3,function(){ var p=[]; p.push([bx(16,1.1,16,0,0.55,0),1]); p.push([bx(6,0.2,6,0,1.15,0),2]); p.push([bx(16,0.06,0.3,0,1.13,7.85),3]); p.push([bx(16,0.06,0.3,0,1.13,-7.85),3]); p.push([bx(0.3,0.06,16,7.85,1.13,0),3]); p.push([bx(0.3,0.06,16,-7.85,1.13,0),3]); return {parts:p}; },{acc:[ACC.concrete,ACC.rocketB,ACC.ylw],dc:0});
D('LTOWER40','火箭勤務塔 4×4','mil',4,4,100,function(){ var p=[]; [[-1.6,-1.6],[1.6,-1.6],[-1.6,1.6],[1.6,1.6]].forEach(function(q){ p.push([bx(0.3,39,0.3,q[0],19.5,q[1]),1]); }); for(var y=2;y<39;y+=3){ p.push([bx(3.4,0.2,0.2,0,y,1.6),1]); p.push([bx(3.4,0.2,0.2,0,y,-1.6),1]); p.push([beam([-1.6,y,1.6],[1.6,y+3,1.6],0.12,0.12),1]); }
  [12,24,33].forEach(function(y){ p.push([bx(0.5,0.5,5,0,y,-4.2),2]); }); p.push([sph(0.3,0,39.4,0,8,6),3]); return {parts:p}; },{acc:[ACC.redp||ACC.redglow,ACC.steel,ACC.redglow],dc:0});
D('ROCKET40','運載火箭 6×6（可發射）','mil',6,6,85,function(){ var p=[]; p.push([cyl(1.55,1.55,24,20,0,14,0),1]); p.push([cyl(1.6,1.6,0.6,20,0,7,0),2]); p.push([cyl(1.6,1.6,0.6,20,0,20,0),2]); var n=new T.ConeGeometry(1.55,5,20); n.translate(0,28.5,0); p.push([n,1]); p.push([cyl(1.0,1.55,1.2,20,0,26.6,0),2]);
  [-1,1].forEach(function(s){ p.push([cyl(0.75,0.75,14,14,s*2.35,8.6,0),1]); var c=new T.ConeGeometry(0.75,2,14); c.translate(s*2.35,16.6,0); p.push([c,1]); p.push([cyl(0.45,0.65,1.0,12,s*2.35,1.2,0),3]); });
  [0,1,2,3].forEach(function(i){ var f=new T.BoxGeometry(0.12,3,1.6); f.translate(0,3.6,1.9); f.rotateY(i*Math.PI/2+Math.PI/4); p.push([f,2]); }); p.push([cyl(0.7,1.1,1.6,16,0,1.4,0),3]); p.push([bx(0.06,5,1.2,1.56,13,0),2]); return {parts:p}; },{acc:[ACC.rocketW,ACC.rocketB,ACC.bell],dc:0,rocket40:1});
D('MCC40','國家太空中心任務控制大樓 14×10','mil',14,10,22,function(){ var p=[]; p.push([bx(14,0.4,10,0,0.2,0),1]); p.push([bx(13,7,8.6,0,3.9,-0.4),2]); for(var i=0;i<5;i++) p.push([bx(2,4.8,0.08,-4.8+i*2.4,3.6,3.95),3]); p.push([bx(9,1.3,0.12,0,8.0,3.95),4]); var dish=new T.SphereGeometry(1.6,14,8,0,Math.PI*2,0,Math.PI/3); dish.rotateX(-0.6); dish.translate(4.5,8.6,-2); p.push([dish,1]); return {parts:p}; },{acc:[ACC.concrete,ACC.white,ACC.glass,ACC.signSpace],dc:0,uvk:[4]});
/* ---- 狀態 ---- */
var SP40={on:false,mode:'',scene:null,moonS:null,cam:null,ship:null,vel:new V3(),yaw:0,acc:0,mission:null,launch:null,hold:null,sats:[],he3:[],astro:null,avy:0,ground:true,ui:null};
function spState(){ return V40().space; }
function spaceSite40(){ return siteHas40('space')?siteRec40('space'):null; }
function rocketAt40(R){ var hit=null; pieces.forEach(function(p){ if(!hit&&p.t==='ROCKET40'&&Math.abs(p.x-(R.x+5))<3&&Math.abs(p.z-(R.z+5))<3) hit=p; }); return hit; }
/* ---- 發射流程（在世界裡看得到火箭升空） ---- */
function launch40(kind,co){ if(SP40.launch||SP40.on){ toast('已經有任務在進行'); return; } if(S.driving){ toast('先下車，走到發射台旁邊'); return; }
  var R=co?co.pad:spaceSite40(); if(!R){ toast('要先有發射台（往城市外找「國家太空中心」）'); siteNav40('space'); return; }
  var P=PP(), rp=rocketAt40(R); if(!rp){ var w=spState().restock; toast(w&&w>G38.clock?'下一枚火箭還在組裝，剩 '+Math.ceil(w-G38.clock)+' 秒':'發射台上沒有火箭'); return; }
  if(Math.hypot(P.x-(R.x+8),P.z-(R.z+8))>45){ toast('要到發射台附近（45 公尺內）'); navTarget={n:'火箭發射台',x:R.x+8,y:(R.y||0)*PH,z:R.z+8}; return; }
  var crew=kind!=='sat';
  var d=DEF.ROCKET40, o={t:'ROCKET40',c:0,m:0}, mesh=buildObj('ROCKET40',matsFor(o),o); mesh.position.set(rp.x+3,rp.y*PH,rp.z+3); scene.add(mesh); var at={x:rp.x,y:rp.y,z:rp.z}; removePiece(rp.id,true); changed();
  if(!co) spState().restock=G38.clock+120; SP40.launch={k:kind,co:co||null,mesh:mesh,t:-5,vy:0,y0:mesh.position.y,crew:crew,fail:Math.random()<(co?0.06:0.03),at:at,R:R,cd:5};
  if(crew&&S.walking){ SP40.hold={x:hero.pos.x,y:hero.pos.y,z:hero.pos.z}; hero.obj.visible=false; } toast('\uD83D\uDE80 倒數 5 秒……'); snd('tick'); }
function launchTick40(dt){ var L=SP40.launch; if(!L) return; L.t+=dt; var m=L.mesh;
  if(L.t<0){ var c=Math.ceil(-L.t); if(c!==L.cd){ L.cd=c; toast('\uD83D\uDE80 '+c+'……'); snd('tick'); } if(L.t>-1.2) for(var i=0;i<3;i++) puff(m.position.x+(Math.random()-0.5)*4,m.position.y+0.5,m.position.z+(Math.random()-0.5)*4,0xdddddd,0.8,1.5); return; }
  if(!L.ign){ L.ign=1; boomSnd(3); shake(0.5,2.5); toast('\uD83D\uDD25 點火！升空！'); }
  L.vy=Math.min(70,L.vy+dt*(6+L.t*3)); m.position.y+=L.vy*dt; for(var j=0;j<3;j++) puff(m.position.x+(Math.random()-0.5),m.position.y-0.5,m.position.z+(Math.random()-0.5),j?0xffa040:0xcccccc,1.1+Math.random(),1.8);
  if(L.crew){ cam.target.set(m.position.x,m.position.y+10,m.position.z); }
  if(L.fail&&L.t>3.5){ explode(m.position.x,m.position.y+14,m.position.z,8,{}); scene.remove(m); SP40.launch=null; toast('\uD83D\uDCA5 火箭在升空途中爆炸了……任務失敗'); g38log('\uD83D\uDCA5 火箭發射失敗'); if(SP40.hold) spRestore40(); if(L.co) L.co.rep=clamp38((L.co.rep||50)-10,0,100); return; }
  if(L.t>7){ scene.remove(m); SP40.launch=null; launchDone40(L); } }
function launchDone40(L){ var V=spState();
  if(L.k==='sat'){ var nm=(L.co?L.co.name.slice(0,6)+'衛星':'國家衛星')+(V.sat.length+1)+'號'; V.sat.push({n:nm,own:L.co?L.co.id:'國家',t:G38.clock}); if(L.co){ L.co.sats=(L.co.sats||0)+1; L.co.rep=clamp38((L.co.rep||50)+3,0,100); } toast('\uD83D\uDEF0 衛星「'+nm+'」順利進入軌道！'); g38log('\uD83D\uDEF0 發射衛星 '+nm); achCheck(); g38Save(); return; }
  spaceEnter40(L.k,L); }
function spRestore40(){ var h=SP40.hold; SP40.hold=null; if(!h) return; try{ spawnHeroAt(h.x,h.z,h.y+1); hero.obj.visible=true; }catch(e){ bkgErr(e,'spRestore40'); } }
/* ---- 太空場景 ---- */
function spBuild40(){ if(SP40.scene) return; var sc=new T.Scene(); sc.background=new T.Color(0x02030a); var cm=new T.PerspectiveCamera(60,camera.aspect,0.5,9000); SP40.cam=cm;
  var N=1800, pos=new Float32Array(N*3); for(var i=0;i<N;i++){ var u=Math.random()*2-1, a=Math.random()*Math.PI*2, r=5000, s=Math.sqrt(1-u*u); pos[i*3]=r*s*Math.cos(a); pos[i*3+1]=r*u; pos[i*3+2]=r*s*Math.sin(a); } var sg=new T.BufferGeometry(); sg.setAttribute('position',new T.BufferAttribute(pos,3)); sc.add(new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false})));
  sc.add(new T.AmbientLight(0x404050,0.9)); var sun=new T.DirectionalLight(0xffffff,1.6); sun.position.set(800,500,300); sc.add(sun);
  var ec=document.createElement('canvas'); ec.width=512; ec.height=256; var g=ec.getContext('2d'); g.fillStyle='#1b4f9a'; g.fillRect(0,0,512,256); for(var k=0;k<38;k++){ g.fillStyle=k%3?'#3f8a3a':'#8a7a4a'; g.beginPath(); g.ellipse(Math.random()*512,40+Math.random()*176,10+Math.random()*50,6+Math.random()*28,Math.random()*3,0,7); g.fill(); } g.fillStyle='rgba(255,255,255,.55)'; for(var q=0;q<60;q++){ g.beginPath(); g.ellipse(Math.random()*512,Math.random()*256,8+Math.random()*30,2+Math.random()*6,0,0,7); g.fill(); } g.fillStyle='#f4f8ff'; g.fillRect(0,0,512,14); g.fillRect(0,242,512,14);
  var earth=new T.Mesh(new T.SphereGeometry(600,48,32),new T.MeshStandardMaterial({map:new T.CanvasTexture(ec),roughness:0.9})); earth.position.set(0,-660,0); earth.rotation.x=Math.PI/2.2; sc.add(earth); SP40.earth=earth; var atm=new T.Mesh(new T.SphereGeometry(618,48,32),new T.MeshBasicMaterial({color:0x6ab0ff,transparent:true,opacity:0.14,side:T.BackSide})); atm.position.copy(earth.position); sc.add(atm);
  var mc=document.createElement('canvas'); mc.width=256; mc.height=128; var h=mc.getContext('2d'); h.fillStyle='#9a9a9a'; h.fillRect(0,0,256,128); for(var z=0;z<70;z++){ h.fillStyle='rgba(60,60,60,'+(0.2+Math.random()*0.3)+')'; h.beginPath(); h.arc(Math.random()*256,Math.random()*128,2+Math.random()*12,0,7); h.fill(); }
  var moon=new T.Mesh(new T.SphereGeometry(130,40,24),new T.MeshStandardMaterial({map:new T.CanvasTexture(mc),roughness:1})); moon.position.set(300,160,-2400); sc.add(moon); SP40.moon=moon;
  var st=new T.Group(), wm=SM({color:0xd8dde2,metalness:0.6,roughness:0.3}), pm=SM({color:0x1a3a8a,emissive:0x0a1a4a,roughness:0.4}); st.add(new T.Mesh(new T.CylinderGeometry(1.6,1.6,16,14),wm)); st.children[0].rotation.z=Math.PI/2; [-9,9].forEach(function(x){ var pn=new T.Mesh(new T.BoxGeometry(2,0.1,14),pm); pn.position.set(x,0,0); st.add(pn); var pn2=new T.Mesh(new T.BoxGeometry(2,0.1,14),pm); pn2.position.set(x*1.3,0,0); st.add(pn2); }); var md=new T.Mesh(new T.CylinderGeometry(2.2,2.2,6,14),wm); md.rotation.x=Math.PI/2; md.position.set(0,0,4); st.add(md); st.position.set(70,20,-180); sc.add(st); SP40.station=st;
  var sh=new T.Group(), cm2=SM({color:0xf0f0f0,roughness:0.4}); var cap=new T.Mesh(new T.ConeGeometry(1.4,2.4,18),cm2); cap.rotation.x=-Math.PI/2; sh.add(cap); var sv=new T.Mesh(new T.CylinderGeometry(1.4,1.4,2,18),SM({color:0x888c92,metalness:0.6})); sv.rotation.x=Math.PI/2; sv.position.z=-2.1; sh.add(sv); var fl=new T.Mesh(new T.ConeGeometry(0.7,2.4,12),new T.MeshBasicMaterial({color:0xffa040,transparent:true,opacity:0.8})); fl.rotation.x=Math.PI/2; fl.position.z=-4.2; sh.add(fl); SP40.flame=fl; sc.add(sh); SP40.ship=sh;
  SP40.scene=sc; }
function spSats40(){ var sc=SP40.scene; SP40.sats.forEach(function(m){ sc.remove(m); }); SP40.sats=[]; spState().sat.forEach(function(s,i){ var g=new T.Group(), b=new T.Mesh(new T.BoxGeometry(1.2,1.2,1.6),SM({color:0xd8b04a,metalness:0.8,roughness:0.3})); g.add(b); [-1,1].forEach(function(x){ var p=new T.Mesh(new T.BoxGeometry(3,0.06,1.1),SM({color:0x1a3a8a,emissive:0x0a1a4a})); p.position.x=x*2.2; g.add(p); }); g.userData.a=i*1.7; g.userData.r=640+(i%5)*12; g.userData.n=s.n; sc.add(g); SP40.sats.push(g); }); }
function spaceEnter40(kind,L){ spBuild40(); spSats40(); SP40.on=true; SP40.mode='orbit'; SP40.mission=kind; SP40.ship.position.set(0,-40,30); SP40.vel.set(0,6,-8); SP40.yaw=Math.PI; SP40.ship.rotation.set(0,SP40.yaw,0); spState().trips++; if(L) SP40.from=L.R;
  toast(kind==='moon'?'\uD83C\uDF15 進入地球軌道！把太空船開向月亮（W 推進、A/D 轉向、空白鍵／Shift 上升下降）':'\uD83C\uDF0C 歡迎來到太空！可以去對接太空站，或按「返回地球」'); spUI40(); achCheck(); g38Save(); }
function spaceExit40(){ if(!SP40.on) return; SP40.on=false; SP40.mode=''; var R=SP40.from||spaceSite40(); if(SP40.hold){ var h=SP40.hold; SP40.hold=null; var x=R?R.x+20:h.x, z=R?R.z+20:h.z; try{ spawnHeroAt(x,z,groundAt(x,z,200)+1); hero.obj.visible=true; }catch(e){ bkgErr(e,'spaceExit40'); } } spState().moonOK=0; toast('\uD83E\uDE82 太空艙重返大氣層，安全降落在發射場附近'); spUI40(); g38Save(); }
function spaceTick40(dt){ if(!SP40.on) return; if(SP40.hold){ hero.pos.set(SP40.hold.x,SP40.hold.y,SP40.hold.z); hero.vy=0; }
  if(SP40.mode==='moon'){ moonTick40(dt); return; } var ax=inputAxes(), sh=SP40.ship, up=(keys.Space||flyUp)?1:0, dn=(keys.ShiftLeft||keys.ShiftRight)?1:0;
  SP40.yaw-=ax[1]*dt*1.4; var f=new V3(Math.sin(SP40.yaw),0,Math.cos(SP40.yaw)); SP40.vel.addScaledVector(f,ax[0]*dt*45); SP40.vel.y+=(up-dn)*dt*30; SP40.vel.multiplyScalar(Math.pow(0.55,dt)); var sp=SP40.vel.length(); if(sp>120) SP40.vel.multiplyScalar(120/sp);
  sh.position.addScaledVector(SP40.vel,dt); var de=sh.position.distanceTo(SP40.earth.position); if(de<620){ sh.position.sub(SP40.earth.position).setLength(620).add(SP40.earth.position); SP40.vel.multiplyScalar(0.3); }
  var dmn=sh.position.distanceTo(SP40.moon.position); if(dmn<134){ sh.position.sub(SP40.moon.position).setLength(134).add(SP40.moon.position); SP40.vel.set(0,0,0); }
  sh.rotation.set(0,SP40.yaw,0); SP40.flame.material.opacity=ax[0]>0.1?0.55+Math.random()*0.4:0.05;
  var back=new V3(-Math.sin(SP40.yaw)*16,6,-Math.cos(SP40.yaw)*16); SP40.cam.position.copy(sh.position).add(back); SP40.cam.lookAt(sh.position.x+f.x*10,sh.position.y+1,sh.position.z+f.z*10);
  SP40.earth.rotation.y+=dt*0.01; SP40.station.rotation.y+=dt*0.05; SP40.sats.forEach(function(g){ g.userData.a+=dt*0.04; var r=g.userData.r; g.position.set(Math.cos(g.userData.a)*r,SP40.earth.position.y+Math.sin(g.userData.a)*r*0.25,Math.sin(g.userData.a)*r); g.rotation.y+=dt*0.3; });
  SP40.acc+=dt; if(SP40.acc>0.3){ SP40.acc=0; spUI40(); } }
/* ---- 月球表面 ---- */
function moonBuild40(){ if(SP40.moonS) return; var sc=new T.Scene(); sc.background=new T.Color(0x000000); var N=1200, pos=new Float32Array(N*3); for(var i=0;i<N;i++){ var u=Math.random()*0.95+0.05, a=Math.random()*Math.PI*2, s=Math.sqrt(1-u*u); pos[i*3]=3000*s*Math.cos(a); pos[i*3+1]=3000*u; pos[i*3+2]=3000*s*Math.sin(a); } var sg=new T.BufferGeometry(); sg.setAttribute('position',new T.BufferAttribute(pos,3)); sc.add(new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:2,sizeAttenuation:false})));
  sc.add(new T.AmbientLight(0x505058,0.45)); var sun=new T.DirectionalLight(0xffffff,1.15); sun.position.set(150,300,-350); sc.add(sun);
  var g=new T.PlaneGeometry(500,500,100,100); g.rotateX(-Math.PI/2); var P=g.attributes.position, cr=[]; for(var c=0;c<26;c++) cr.push([(Math.random()-0.5)*460,(Math.random()-0.5)*460,4+Math.random()*18]);
  for(var j=0;j<P.count;j++){ var x=P.getX(j), z=P.getZ(j), y=Math.sin(x*0.03)*1.2+Math.cos(z*0.025)*1.4; cr.forEach(function(q){ var d=Math.hypot(x-q[0],z-q[1])/q[2]; if(d<1) y-=(1-d*d)*q[2]*0.35; else if(d<1.35) y+=(1.35-d)*q[2]*0.4; }); P.setY(j,y); } g.computeVertexNormals(); SP40.mg=g;
  sc.add(new T.Mesh(g,SM({color:0x7c7c80,roughness:1}))); var earth=new T.Mesh(new T.SphereGeometry(60,32,20),SM({color:0x3a78d0,emissive:0x0a2050,roughness:0.8})); earth.position.set(-400,420,-900); sc.add(earth);
  var lm=new T.Group(), gold=SM({color:0xd8b04a,metalness:0.8,roughness:0.35}); var bd=new T.Mesh(new T.BoxGeometry(3,1.6,3),gold); bd.position.y=2; lm.add(bd); var top=new T.Mesh(new T.CylinderGeometry(1.2,1.4,1.4,8),SM({color:0xcfd2d6,metalness:0.5})); top.position.y=3.4; lm.add(top); [[-1.8,-1.8],[1.8,-1.8],[-1.8,1.8],[1.8,1.8]].forEach(function(q){ var l=new T.Mesh(new T.CylinderGeometry(0.08,0.08,2.4,6),gold); l.position.set(q[0]*0.8,0.9,q[1]*0.8); l.rotation.z=q[0]*0.2; l.rotation.x=-q[1]*0.2; lm.add(l); }); sc.add(lm); SP40.lander=lm;
  var as=new T.Group(), wh=SM({color:0xf4f4f4,roughness:0.6}); var b2=new T.Mesh(new T.BoxGeometry(0.9,1.1,0.6),wh); b2.position.y=1.3; as.add(b2); var hd=new T.Mesh(new T.SphereGeometry(0.42,14,10),wh); hd.position.y=2.15; as.add(hd); var vz=new T.Mesh(new T.SphereGeometry(0.3,12,8),gold); vz.position.set(0,2.15,0.2); vz.scale.set(1,0.8,0.6); as.add(vz); [-0.25,0.25].forEach(function(x){ var lg=new T.Mesh(new T.BoxGeometry(0.3,0.8,0.3),wh); lg.position.set(x,0.4,0); as.add(lg); }); var pk=new T.Mesh(new T.BoxGeometry(0.8,0.9,0.4),wh); pk.position.set(0,1.4,-0.5); as.add(pk); sc.add(as); SP40.astro=as;
  SP40.moonS=sc; }
function moonY40(x,z){ var P=SP40.mg.attributes.position, n=101, fx=(x+250)/5, fz=(z+250)/5, i=Math.max(0,Math.min(n-1,Math.round(fx))), j=Math.max(0,Math.min(n-1,Math.round(fz))); return P.getY(j*n+i); }
function moonEnter40(){ moonBuild40(); SP40.mode='moon'; SP40.lander.position.set(0,moonY40(0,0),0); SP40.astro.position.set(4,moonY40(4,0),0); SP40.avy=0; SP40.ayaw=0; var V=spState(); V.moon++;
  SP40.he3.forEach(function(m){ SP40.moonS.remove(m); }); SP40.he3=[]; for(var i=0;i<14;i++){ var x=(Math.random()-0.5)*200, z=(Math.random()-0.5)*200, c=new T.Mesh(new T.OctahedronGeometry(0.7),SM({color:0x8ae8ff,emissive:0x2aa8ff,emissiveIntensity:1.2,roughness:0.2})); c.position.set(x,moonY40(x,z)+0.8,z); SP40.moonS.add(c); SP40.he3.push(c); }
  toast('\uD83C\uDF15 登陸月球！走過去採集發光的氦-3 礦石（WASD 移動、空白鍵在低重力下跳躍）'); achCheck(); spUI40(); g38Save(); }
function moonTick40(dt){ var a=SP40.astro, ax=inputAxes(), jump=(keys.Space||flyUp); SP40.ayaw-=ax[1]*dt*2.2; var f=new V3(Math.sin(SP40.ayaw),0,Math.cos(SP40.ayaw)); a.position.addScaledVector(f,ax[0]*dt*7); a.position.x=clamp38(a.position.x,-240,240); a.position.z=clamp38(a.position.z,-240,240);
  var gy=moonY40(a.position.x,a.position.z); if(SP40.ground&&jump){ SP40.avy=5.5; SP40.ground=false; } SP40.avy-=1.62*dt; a.position.y+=SP40.avy*dt; if(a.position.y<=gy){ a.position.y=gy; SP40.avy=0; SP40.ground=true; } a.rotation.y=SP40.ayaw;
  var V=spState(), mult=V40().mods.he3x||1; for(var i=SP40.he3.length-1;i>=0;i--){ var c=SP40.he3[i]; c.rotation.y+=dt*2; if(c.position.distanceTo(a.position)<2.4){ SP40.moonS.remove(c); SP40.he3.splice(i,1); V.he3+=mult; toast('\uD83D\uDC8E 採到氦-3 +'+mult+'（共 '+V.he3+'）'); snd('pick'); } }
  SP40.cam.position.set(a.position.x-f.x*9,a.position.y+5,a.position.z-f.z*9); SP40.cam.lookAt(a.position.x+f.x*4,a.position.y+1.5,a.position.z+f.z*4); SP40.acc+=dt; if(SP40.acc>0.3){ SP40.acc=0; spUI40(); } }
function moonFlag40(){ var V=spState(); if(V.flag){ toast('已經插過旗子了'); return; } var a=SP40.astro, g=new T.Group(), pole=new T.Mesh(new T.CylinderGeometry(0.05,0.05,3,6),ACC.steel); pole.position.y=1.5; g.add(pole); var fl=new T.Mesh(new T.BoxGeometry(1.4,0.9,0.03),SM({color:0x2a5fd0})); fl.position.set(0.72,2.5,0); g.add(fl); g.position.copy(a.position); g.position.x+=1.2; SP40.moonS.add(g); V.flag=1; G38.rep=clamp38(G38.rep+8,0,100); toast('\uD83D\uDEA9 在月球插上旗子！聲望 +8'); achCheck(); g38Save(); }
/* ---- 太空 HUD ---- */
function spUI40(){ var el=$('.bkg-sp40'); if(!el){ el=document.createElement('div'); el.className='bkg-sp40'; el.style.cssText='position:absolute;left:50%;top:10px;transform:translateX(-50%);z-index:70;background:rgba(6,10,24,.86);color:#dfe8ff;border:1px solid #3d5a9a;border-radius:12px;padding:8px 12px;font:13px sans-serif;max-width:92%;text-align:center;display:none';
    el.addEventListener('click',function(e){ var t=e.target.closest('[data-sp]'); if(!t) return; e.stopPropagation(); spAct40(t.getAttribute('data-sp')); }); root.appendChild(el); }
  if(!SP40.on){ el.style.display='none'; return; } el.style.display='block'; var V=spState(), h='';
  if(SP40.mode==='orbit'){ var sh=SP40.ship.position, alt=Math.round(sh.distanceTo(SP40.earth.position)-600), dm=Math.round(sh.distanceTo(SP40.moon.position)-130), ds=Math.round(sh.distanceTo(SP40.station.position));
    h='\uD83C\uDF0C 太空　高度 '+alt+' km　速度 '+Math.round(SP40.vel.length()*10)+' m/s<br>\uD83D\uDEF0 太空站 '+ds+'　\uD83C\uDF15 月球 '+dm+'<br>';
    if(ds<26) h+='<button data-sp="dock">\uD83D\uDEF0 對接太空站</button> '; if(dm<30) h+='<button data-sp="land">\uD83C\uDF15 登陸月球</button> '; h+='<button data-sp="home">\uD83C\uDF0D 返回地球</button>'; }
  else if(SP40.mode==='moon'){ var dl=Math.round(SP40.astro.position.distanceTo(SP40.lander.position)); h='\uD83C\uDF15 月球表面　重力 1/6　氦-3 '+V.he3+'（場上剩 '+SP40.he3.length+'）<br><button data-sp="flag">\uD83D\uDEA9 插旗</button> '+(dl<8?'<button data-sp="orbit">\uD83D\uDE80 登月艇起飛回到軌道</button>':'<small>回到登月艇（'+dl+' 公尺）才能起飛</small>'); }
  el.innerHTML=h; }
function spAct40(a){ var V=spState(); if(a==='home') spaceExit40(); else if(a==='land'){ if(SP40.mission!=='moon'&&!V.moonOK){ toast('這趟是太空旅遊行程，沒有登月艇（要買「登月任務」）'); return; } moonEnter40(); }
  else if(a==='orbit'){ SP40.mode='orbit'; SP40.ship.position.copy(SP40.moon.position).add(new V3(0,0,150)); SP40.vel.set(0,0,0); toast('\uD83D\uDE80 回到月球軌道'); spUI40(); }
  else if(a==='flag') moonFlag40(); else if(a==='dock'){ if(cd38('dock',300)){ toast('剛對接過，晚點再來'); return; } V.dock=(V.dock||0)+1; G38.rep=clamp38(G38.rep+3,0,100); gainClean(500000,'太空站實驗合作獎勵'); toast('\uD83D\uDEF0 對接成功！和太空人一起做了微重力實驗（聲望 +3）'); achCheck(); g38Save(); } }
var _rr40=renderer.render.bind(renderer); renderer.render=function(s,c){ if(SP40.on&&s===scene&&SP40.cam){ if(SP40.cam.aspect!==camera.aspect){ SP40.cam.aspect=camera.aspect; SP40.cam.updateProjectionMatrix(); } return _rr40(SP40.mode==='moon'?SP40.moonS:SP40.scene,SP40.cam); } return _rr40(s,c); };
/* ---- 太空科技公司 ---- */
CO38.space={n:'太空科技公司',lic:'space',fee:20000000,wage:1500};
ROLES39.space=[['eng','火箭工程師',1600,'降低發射失敗率'],['ctrl','任務控制員',1300,'衛星營運收入 +15%']];
function spaceWork40(co){ var n=co.sats||0; co.rockets=co.rockets||0; if(!n){ co.msg=co.pad?'發射台已完工，'+(co.rockets?'有 '+co.rockets+' 枚火箭可發射':'先購買火箭'):'先「興建發射台」'; return; } var ctrl=coStaffPower(co,'ctrl'), rev=Math.round(n*3000000*(1+ctrl*0.15)*rnd38(0.9,1.1)); Economy.deposit('co:'+co.id,rev,n+' 顆衛星的通訊／遙測服務',null,'rev'); coPay(co,Math.round(n*600000),'衛星地面站營運'); co.msg='\uD83D\uDEF0 '+n+' 顆衛星營運中'; }
function spaceCoHTML(co){ co.rockets=co.rockets||0; var x='<h4>\uD83D\uDE80 太空業務</h4><div class="rw">'+(co.msg?escHTML(co.msg)+'<br>':'')+(co.pad&&siteOK(co,'LAUNCH40','pad')?'✅ 自有發射台':VB('sbuild:'+co.id,'\uD83C\uDFD7 在附近興建發射台（'+fm(3e8)+'）','go'))+'　庫存火箭 '+co.rockets+' 枚 '+VB('sbuy:'+co.id,'購買火箭（'+fm(1.5e8)+'）')+'<br>'+VB('slaunch:'+co.id+':sat','\uD83D\uDEF0 發射商業衛星（要人在發射台旁）','go')+' '+VB('slaunch:'+co.id+':tour','\uD83E\uDDD1\u200D\uD83D\uDE80 親自搭乘太空旅遊')+'<br>在軌衛星 '+(co.sats||0)+' 顆（每顆每 30 秒約 300 萬營收）</div>'; return x; }
function spaceAct40(k,co,p){ if(k==='sbuild'){ siteBuild(co,'LAUNCH40','pad',3e8,'發射台'); }
  else if(k==='sbuy'){ if(coPay(co,1.5e8,'購買運載火箭')){ co.rockets=(co.rockets||0)+1; toast('\uD83D\uDE80 火箭交貨（庫存 '+co.rockets+'）'); } else toast('公司資金不夠'); }
  else if(k==='slaunch'){ if(!co.pad||!siteOK(co,'LAUNCH40','pad')){ toast('要先興建自有發射台'); return; } if(!rocketAt40(co.pad)){ if(!(co.rockets>0)){ toast('沒有火箭，先購買'); return; } co.rockets--; var o={t:'ROCKET40',x:co.pad.x+5,y:co.pad.y+3,z:co.pad.z+5,r:0,c:0,m:0}; if(!addPiece(o,true)){ co.rockets++; toast('火箭立不上去（發射台上方被擋住了）'); return; } flushUrgent(); }
    launch40(p[2]==='sat'?'sat':'tour',co); } }
/* ---- \uD83D\uDE80 太空分頁 ---- */
G38TABS.splice(4,0,['space','\uD83D\uDE80 太空']);
G38V.space=function(){ var V=spState(), R=spaceSite40(), h='<div class="rw"><b>\uD83D\uDE80 國家太空中心</b>（國家科學及技術委員會）<br><small>在城市外，靠近時會自動興建發射台、勤務塔與火箭。走到發射台旁就能搭火箭上太空。</small><br>'+B38('snav:space','\uD83E\uDDED 導航到國家太空中心')+(R?'　火箭：'+(rocketAt40(R)?'✅ 待命':'⏳ 組裝中'+(V.restock>G38.clock?' '+Math.ceil(V.restock-G38.clock)+' 秒':'')):'　（還沒到過）')+'</div>';
  h+='<div class="rw">'+B38('sl:tour','\uD83E\uDDD1\u200D\uD83D\uDE80 太空旅遊（2,000 萬）','good')+' '+B38('sl:moon','\uD83C\uDF15 登月任務（5 億，可採集氦-3）','good')+' '+B38('sl:sat','\uD83D\uDEF0 發射國家衛星（1 億，捐給國家，聲望 +6）')+'</div>';
  h+='<div class="rw">搭乘次數 '+V.trips+'　登月 '+V.moon+' 次　對接太空站 '+(V.dock||0)+' 次'+(V.flag?'　\uD83D\uDEA9 已在月球插旗':'')+'<br>\uD83D\uDC8E 月球氦-3 庫存 <b>'+V.he3+'</b> '+B38('he3sell','賣給能源公司（每單位 300 萬）')+'<small>（也可以留著給 51區研究「外星能源核心」）</small></div>';
  h+='<div class="rw"><b>\uD83D\uDEF0 在軌衛星（'+V.sat.length+'）</b><br>'+(V.sat.map(function(s){ return '\uD83D\uDEF0 '+escHTML(s.n); }).join('　')||'<small>還沒有</small>')+'</div>';
  h+='<div class="rw"><small>想自己經營：到「\uD83C\uDF9B 管理中心」登記「太空科技公司」（要有太空發射許可），蓋發射台、買火箭、發射商業衛星收服務費。</small>'+(licOK('space')?'':' '+B38('exam:space','\uD83E\uDEAA 申請太空發射許可'))+'</div>'; return h; };
var _g38act40e=g38act; g38act=function(a,b){ var p=a.split(':'), k=p[0], v=p[1], V=spState();
  if(k==='sl'){ var cost={tour:2e7,moon:5e8,sat:1e8}[v]; var R=spaceSite40(); if(!R){ toast('先到國家太空中心'); siteNav40('space'); g38close(); return; } if(!rocketAt40(R)){ toast('火箭還在組裝'); return; } var P=PP(); if(Math.hypot(P.x-(R.x+8),P.z-(R.z+8))>45){ toast('要到發射台附近（45 公尺內）'); navTarget={n:'火箭發射台',x:R.x+8,y:(R.y||0)*PH,z:R.z+8}; g38close(); return; }
    if(!payClean(cost,{tour:'太空旅遊機票',moon:'登月任務費用',sat:'國家衛星發射經費'}[v])) return; if(v==='moon') V.moonOK=1; if(v==='sat') G38.rep=clamp38(G38.rep+6,0,100); g38close(); launch40(v,null); return; }
  if(k==='he3sell'){ if(!V.he3){ toast('沒有氦-3'); return; } var n=V.he3; V.he3=0; gainClean(n*3000000,'出售月球氦-3 '+n+' 單位'); g38Save(); g38render(); return; }
  return _g38act40e(a,b); };
ACH38.push(['astro','\uD83E\uDDD1\u200D\uD83D\uDE80 太空人','搭火箭上太空',function(){ return spState().trips>=1; }],['moon','\uD83C\uDF15 登月','登陸月球',function(){ return spState().moon>=1; }]);
/* ---- 太空期間關掉一般 UI 互動 ---- */
var SPR40=0; var _wu40e=workUpdate; workUpdate=function(dt){ _wu40e(dt); if(!gameOn()) return; try{ launchTick40(Math.min(dt,0.05)); spaceTick40(Math.min(dt,0.05)); var V=spState(), R=spaceSite40(); SPR40+=dt; if(SPR40>2&&R&&V.restock&&G38.clock>=V.restock&&!SP40.launch){ SPR40=0; var P=PP(); if(Math.hypot(P.x-R.x,P.z-R.z)<140&&!rocketAt40(R)){ if(addPiece({t:'ROCKET40',x:R.x+5,y:R.y+3,z:R.z+5,r:0,c:0,m:0},true)){ V.restock=0; flushUrgent(); toast('\uD83D\uDE80 新的火箭已經豎立在發射台上'); } } } }catch(e){ bkgErr(e,'v40e'); } };
var _rw40e=resetWorld; resetWorld=function(){ _rw40e.apply(this,arguments); try{ if(SP40.on){ SP40.on=false; SP40.hold=null; spUI40(); } if(SP40.launch){ scene.remove(SP40.launch.mesh); SP40.launch=null; } }catch(e){ bkgErr(e,'rw40e'); } };

/* ================= v40.1 修正：面板自動刷新不再清掉輸入內容；投標改用對話框輸入金額 ================= */
function keepInputs40(sel,fn){ var b=$(sel), saved={}; if(b) b.querySelectorAll('[data-i],[data-li]').forEach(function(el){ var k=el.getAttribute('data-i')||('li:'+el.getAttribute('data-li')); saved[k]=el.type==='checkbox'?el.checked:el.value; });
  fn(); b=$(sel); if(b) b.querySelectorAll('[data-i],[data-li]').forEach(function(el){ var k=el.getAttribute('data-i')||('li:'+el.getAttribute('data-li')); if(!(k in saved)) return; if(el.type==='checkbox') el.checked=saved[k]; else if(el.tagName==='SELECT'){ if([].some.call(el.options,function(o){ return o.value===saved[k]; })) el.value=saved[k]; } else el.value=saved[k]; }); }
var _g38render40=g38render; g38render=function(auto){ keepInputs40('.bkg-g38',function(){ _g38render40(auto); }); };
var _v39render40=v39render; v39render=function(auto){ keepInputs40('.bkg-v39',function(){ _v39render40(auto); }); };
/* 「500萬」「1.2億」「3,000,000」都看得懂 */
function parseAmt40(s){ s=String(s||'').replace(/[,，\s元$NT]/gi,''); var m=s.match(/^([0-9]*\.?[0-9]+)(億|萬|千)?$/); if(!m) return NaN; return Math.round(parseFloat(m[1])*({'億':1e8,'萬':1e4,'千':1e3}[m[2]]||1)); }
function tendBidAsk40(id,b){ var T=tend40().filter(function(t){ return String(t.id)===String(id); })[0]; if(!T||T.st!=='open'){ toast('這個標案已經截止了'); g38render(); return; }
  var cos=tendCos40(T); if(!cos.length){ tendBid40(id,0,''); return; }
  var typed=b?iv(b,'tam'+id):'', coSel=b?iv(b,'tco'+id):'';
  function withCo(co){ var amt=parseAmt40(typed); if(typed&&!(amt>0)){ toast('看不懂這個金額：'+typed+'（可以寫 650萬、1.2億 或 6500000）'); return; } if(amt>0){ tendBid40(id,amt,co.id); return; }
    var hint=T.leak?Math.round(T.floor*0.99):Math.round(T.bud*0.9);
    askText('「'+co.name+'」投標「'+T.n+'」\n預算 '+fm(T.bud)+(T.leak?'，底價 '+fm(T.floor):'（底價不公開，通常是預算的 86～95%）')+'\n押標金 '+fm(Math.round(T.bud*0.02))+'（沒得標會退還）\n請輸入投標金額（可以寫 500萬、1.2億）：',String(hint),function(v){ if(!v){ toast('已取消投標'); return; } var a=parseAmt40(v); if(!(a>0)){ toast('看不懂這個金額：'+v); return; } tendBid40(id,a,co.id); }); }
  var pick=cos.filter(function(c){ return String(c.id)===String(coSel); })[0]; if(pick||cos.length===1){ withCo(pick||cos[0]); return; }
  choice('\uD83D\uDCE8 用哪一家公司投標？',T.n,cos.slice(0,6).map(function(c){ return {l:c.name,s:'公司資金 '+fm(c.funds||0),fn:function(){ withCo(c); }}; })); }
var _g38act40f=g38act; g38act=function(a,b){ var p=a.split(':'); if(p[0]==='tbid'){ tendBidAsk40(p[1],b); return; } return _g38act40f(a,b); };

/* ================= v40.1 可以走進去的豪宅：方塊蓋的牆、樓板、窗戶，加上真正能用的門、床、沙發、浴室、廚房 ================= */
D('HOMEMK40','豪宅門牌信箱 1×1','furn',1,1,5,function(){ var p=[]; p.push([bx(0.15,1.6,0.15,0,0.8,0),1]); p.push([bx(0.8,0.6,0.6,0,1.9,0),0]); p.push([bx(0.9,0.06,0.7,0,2.23,0),1]); return {parts:p}; },{acc:[ACC.dark||ACC.steel],dc:4});
/* 樓層高度 4 格（樓板 1 格＋室內 3 格，門 3 格高剛好），各樓層用梯子上下 */
var HPLAN40={
  villa:{W:14,D:12,F:2,wall:71,floor:7,win:44,trim:74,roof:74,part:8,px:9,
    f:[[['SOFA',4,14],['CTABLE',5,17],['TV',5,21],['ARMCH',11,15],['FLAMP',2,20],['PLANT2',2,3],['FRIDGE',24,20],['STOVE',22,20],['TABLE',20,12],['CHAIR',20,9],['CHAIR',22,15]],
       [['BED',4,15],['NSTAND',9,15],['WARDROBE',9,20],['DESK',4,3],['CHAIR',5,6],['FLAMP',2,20],['BATH',20,20],['TOILET',24,15],['PLANT2',20,3]]]},
  manor:{W:18,D:14,F:2,wall:71,floor:7,win:45,trim:36,roof:16,part:10,px:11,
    f:[[['SOFA',4,18],['CTABLE',5,21],['TV',5,25],['ARMCH',12,19],['RUG',12,8],['PIANO',3,8],['FLAMP',2,24],['PLANT2',2,3],['FRIDGE',32,24],['STOVE',30,24],['TABLE',24,14],['CHAIR',24,11],['CHAIR',28,11],['CHAIR',24,17],['CHAIR',28,17],['SHELF',25,25],['PLANT2',24,3]],
       [['BED',4,19],['NSTAND',9,23],['NSTAND',2,23],['WARDROBE',12,24],['DESK',4,3],['CHAIR',5,6],['SHELF',12,3],['FLAMP',15,18],['BED',24,19],['NSTAND',29,23],['BATH',30,12],['TOILET',26,12],['PLANT2',24,3]]]},
  tower:{W:12,D:12,F:3,wall:44,floor:35,win:44,trim:27,roof:35,part:0,
    f:[[['SOFA',4,14],['CTABLE',5,17],['TV',5,21],['ARMCH',12,16],['PIANO',15,3],['FLAMP',2,20],['PLANT2',2,3],['PLANT2',19,20]],
       [['FRIDGE',20,20],['STOVE',18,20],['TABLE',8,12],['CHAIR',8,9],['CHAIR',10,15],['BATH',3,20],['TOILET',3,15],['SHELF',12,21]],
       [['BED',8,14],['NSTAND',13,18],['NSTAND',6,18],['WARDROBE',3,3],['DESK',12,3],['CHAIR',13,6],['FLAMP',2,20],['RUG',16,12]]]}};
function hPlan40(h){ return HPLAN40[h.k]||HPLAN40.villa; }
function houseSpot40(P,W,D,F){ var best=null;
  for(var ring=1;ring<=10&&!best;ring++) for(var a=0;a<12;a++){ var ang=a*Math.PI/6+ring*0.3, vx=Math.floor((P.x+Math.cos(ang)*(12+ring*12))/VS)-Math.floor(W/2), vz=Math.floor((P.z+Math.sin(ang)*(12+ring*12))/VS)-Math.floor(D/2), lo=1e9, hi=-1e9, bad=false;
    for(var i=-1;i<=W&&!bad;i++) for(var j=-9;j<=D&&!bad;j++){ if(townAt(vx+i,vz+j)||waterCol(vx+i,vz+j)) bad=true; var sy=surfaceY(vx+i,vz+j), tt=getVoxel(vx+i,sy,vz+j); if(tt===39||tt===41||tt===38||tt===73) bad=true; lo=Math.min(lo,sy); hi=Math.max(hi,sy); }
    if(bad||hi-lo>9) continue; var x0=(vx-1)*VS, x1=(vx+W+1)*VS, z0=(vz-9)*VS, z1=(vz+D+1)*VS, hitP=false;
    pieces.forEach(function(q){ if(hitP) return; var dq=DEF[q.t]; if(!dq) return; var dm=dims(dq,q.r); if(q.x<x1&&q.x+dm[0]>x0&&q.z<z1&&q.z+dm[1]>z0) hitP=true; }); if(hitP) continue;
    var c={vx:vx,vz:vz,gy:Math.round((lo+hi)/2),v:hi-lo}; if(c.gy+(F||2)*4+3>=WH) continue; if(!best||c.v<best.v) best=c; }
  return best; }
function houseRaise40(h,spot){ var Pl=hPlan40(h), W=Pl.W, D=Pl.D, F=Pl.F, vx=spot.vx, vz=spot.vz, gy=spot.gy, top=gy+F*4, ids=[];
  /* 整地：房子範圍＋前院 3 格 */
  for(var i=-1;i<=W;i++) for(var j=-3;j<=D;j++){ var X=vx+i, Z=vz+j, sy=surfaceY(X,Z); for(var y=gy+1;y<=Math.max(sy,top)+6;y++) if(getVoxel(X,y,Z)) setVoxel(X,y,Z,0); for(var y2=Math.min(sy,gy)+1;y2<gy;y2++) setVoxel(X,y2,Z,2); setVoxel(X,gy,Z,(i<0||i>=W||j<0||j>=D)?(j<0&&(i===Math.floor(W/2)-1||i===Math.floor(W/2))?48:1):Pl.floor); }
  var mid=Math.floor(W/2), hole={x:W-2,z:1};
  for(var f=0;f<F;f++){ var y0=gy+f*4;
    for(var i2=0;i2<W;i2++) for(var j2=0;j2<D;j2++){ var edge=i2===0||j2===0||i2===W-1||j2===D-1, corner=(i2===0||i2===W-1)&&(j2===0||j2===D-1);
      if(f>0&&!(i2===hole.x&&j2===hole.z)) setVoxel(vx+i2,y0,vz+j2,Pl.floor);
      for(var y3=1;y3<=3;y3++){ var Y=y0+y3, t=0;
        if(edge){ var door=f===0&&j2===0&&(i2===mid-1||i2===mid); if(door) t=0; else if(corner) t=Pl.trim; else t=(y3===2||(y3===3&&Pl.win===44))&&((i2+j2)%3!==0||Pl.win===44)?Pl.win:Pl.wall; }
        else if(Pl.part&&i2===Pl.px&&!(j2>=4&&j2<=5)) t=Pl.part;
        setVoxel(vx+i2,Y,vz+j2,t); } } }
  for(var i3=-1;i3<=W;i3++) for(var j3=-1;j3<=D;j3++){ var rim=i3===-1||j3===-1||i3===W||j3===D; if(rim){ setVoxel(vx+i3,top,vz+j3,Pl.trim); } else setVoxel(vx+i3,top,vz+j3,Pl.roof||Pl.trim); if(!rim&&(i3===0||j3===0||i3===W-1||j3===D-1)) setVoxel(vx+i3,top+1,vz+j3,Pl.trim); }
  /* 門、梯子、家具（都是真的積木，可以開門、坐沙發、睡床） */
  var ux=vx*VS, uz=vz*VS, fails=[];
  function put(t,x,z,f,r){ var o={t:t,x:ux+x,y:(gy+f*4+1)*VPL,z:uz+z,r:r||0,c:DEF[t].dc||0,m:0}; if(addPiece(o,true)) ids.push(o.id); else { var why='?'; if(o.y+DEF[t].h>MAXY) why='maxy'; else cellsOf(t,o.x,o.y,o.z,o.r).some(function(c){ var v=voxAtPlate(c[0],c[1],c[2]); if(v){ why='vox'+v+'@'+c.join(','); return true; } var oc=occ.get(key(c[0],c[1],c[2])); if(oc!==undefined){ var q=pieces.get(oc); why='occ:'+(q?q.t:oc); return true; } return false; }); fails.push(t+'('+why+')'); } }
  put('DOOR',(mid-1)*VS,0,0,0);
  for(var f2=0;f2<F-1;f2++){ put('LADDER',hole.x*VS,hole.z*VS+1,f2,0); var o2={t:'LADDER',x:ux+hole.x*VS,y:(gy+f2*4+1)*VPL+18,z:uz+hole.z*VS+1,r:0,c:DEF.LADDER.dc||0,m:0}; if(addPiece(o2,true)) ids.push(o2.id); }
  Pl.f.forEach(function(list,f3){ if(f3>=F) return; list.forEach(function(q){ put(q[0],q[1],q[2],f3,q[3]||0); }); });
  var mk={t:'HOMEMK40',x:ux+(mid+1)*VS+1,y:(gy+1)*VPL,z:uz-2*VS,r:0,c:4,m:0}; addPiece(mk,true);
  h.box={vx:vx,vz:vz,W:W,D:D,F:F,gy:gy}; h.built={x:mk.x,y:mk.y,z:mk.z}; h.t='HOMEMK40'; h.real=1; h.seed=S.seed; h.door={x:ux+mid*VS,z:uz+3*VS,y:(gy+1)*VH};
  try{ rebuildLadders(); }catch(e){ bkgErr(e,'house ladders'); } flushUrgent(); changed(); g38Save();
  if(fails.length) console.warn('house40 skipped',fails.join(',')); return fails; }
homeBuild=function(j){ var L=lux(), h=L.homes[j]; if(!h) return; if(h.built&&h.real){ toast('這棟已經蓋好了'); return; } if(S.driving){ toast('先下車，走到想蓋房子的空地'); return; }
  var Pl=hPlan40(h), spot=houseSpot40(PP(),Pl.W,Pl.D,Pl.F); if(!spot){ toast('附近找不到夠大的平地（要避開城市、道路、水面），換個地方再試'); return; }
  if(h.built&&!h.real) houseOldRemove40(h); houseRaise40(h,spot); toast('\uD83C\uDFD7 '+h.n+' 完工！從正門進去，床可以睡覺、沙發可以坐著休息'); luxRender(); };
function houseOldRemove40(h){ pieces.forEach(function(q){ if(q.t===h.t&&q.x===h.built.x&&q.z===h.built.z) removePiece(q.id,true); }); h.built=null; }
function houseDemolish40(h){ var B=h.box; if(!B) return; var x0=B.vx*VS-2, x1=(B.vx+B.W)*VS+2, z0=(B.vz-9)*VS, z1=(B.vz+B.D)*VS, y0=(B.gy+1)*VPL, y1=(B.gy+B.F*4+2)*VPL, rm=[];
  pieces.forEach(function(q){ if(q.x>=x0-2&&q.x<x1+2&&q.z>=z0&&q.z<z1+2&&q.y>=y0-1&&q.y<=y1) rm.push(q.id); }); rm.forEach(function(id){ removePiece(id,true); });
  for(var i=-1;i<=B.W;i++) for(var j=-9;j<=B.D;j++) for(var y=B.gy+1;y<=B.gy+B.F*4+5;y++) setVoxel(B.vx+i,y,B.vz+j,0);
  for(var i2=-1;i2<=B.W;i2++) for(var j2=-9;j2<=B.D;j2++) setVoxel(B.vx+i2,B.gy,B.vz+j2,1); try{ rebuildLadders(); }catch(e){ bkgErr(e,'demolish'); } flushUrgent(); changed(); }
var _homeSell40=homeSell; homeSell=function(j){ var L=lux(), h=L.homes[j]; if(!h||!h.real){ _homeSell40(j); return; }
  ask('賣掉'+h.n+'？（估價 '+fm(h.v)+'，扣 3% 仲介費；房子和裡面的家具會一起拆除）',function(){ if(h.seed===S.seed) houseDemolish40(h); L.homes.splice(j,1); if(L.vault>vaultCap()){ var over=L.vault-vaultCap(); L.vault-=over; Economy.deposit('black',over,'金庫清出',null,'black'); } gainClean(Math.round(h.v*0.97),'豪宅成交'); g38Save(); luxRender(); }); };
homeGo=function(j){ var h=lux().homes[j]; if(!h||!h.built||h.seed!==S.seed){ toast('這棟豪宅還沒蓋（或在別的世界）'); return; } var X=h.real?h.door.x:h.built.x+4, Z=h.real?h.door.z:h.built.z-3, Y=h.real?h.door.y:h.built.y*PH;
  if(S.mode==='creative'&&!S.driving){ if(S.walking) spawnHeroAt(X,Z,Y+1); cam.target.set(X,Y,Z); toast('\uD83C\uDFE0 回到'+h.n+(h.real?'（在客廳）':'')); } else { navTarget={n:h.n,x:X,y:Y,z:Z}; toast('\uD83E\uDDED 導航回'+h.n); } luxClose(); };
function homeIn40(){ var P=PP(), out=null; lux().homes.forEach(function(h){ if(out||!h.real||h.seed!==S.seed) return; var B=h.box, vx=Math.floor(P.x/VS), vz=Math.floor(P.z/VS), vy=Math.floor(P.y/VH); if(vx>=B.vx&&vx<B.vx+B.W&&vz>=B.vz&&vz<B.vz+B.D&&vy>=B.gy&&vy<=B.gy+B.F*4) out=h; }); return out; }
/* 在自己家：睡覺體力全滿、壓力消除（被查風險 -5）、記為重生點；坐沙發回體力 2 倍 */
var _sleepEnd40=sleepEnd; sleepEnd=function(p){ var h=homeIn40(); _sleepEnd40(p); if(h){ try{ heat(-5); if(typeof hero.hp==='number'&&S.mode==='survival') hero.hp=20; }catch(e){ bkgErr(e,'home sleep'); } toast('\uD83D\uDECF 在'+h.n+'睡了好覺：體力全滿、壓力全消（被查風險 -5），這張床是你的重生點'); } };
var HOMEIN40=null, HOMET40=0;
var _wu40f=workUpdate; workUpdate=function(dt){ _wu40f(dt); if(!gameOn()) return; HOMET40+=dt; if(S.sitRest&&HOMEIN40) hero.en=Math.min(100,hero.en+dt*2.2); if(HOMET40<1) return; HOMET40=0; try{ var h=homeIn40(); if(h&&h!==HOMEIN40) toast('\uD83C\uDFE0 歡迎回家！點床可以睡覺、點沙發或椅子可以坐下休息，上樓走梯子'); HOMEIN40=h; }catch(e){ bkgErr(e,'home in'); } };
/* 豪宅清單：舊的模型豪宅可以「改建成可以進去的豪宅」 */
var _luxRender40=luxRender; luxRender=function(){ _luxRender40(); var b=$('.bkg-lux'); if(!b) return; lux().homes.forEach(function(h,j){ if(h.built&&!h.real&&h.seed===S.seed){ var el=b.querySelector('[data-l="hgo:'+j+'"]'); if(el&&!b.querySelector('[data-l="hre:'+j+'"]')){ var x=document.createElement('button'); x.className='buy'; x.setAttribute('data-l','hre:'+j); x.textContent='\uD83D\uDD28 改建成可以進去的豪宅（免費）'; el.parentNode.insertBefore(x,el); } } }); };
var _luxAct40=luxAct; luxAct=function(a,b){ var p=a.split(':'); if(p[0]==='hre'){ var h=lux().homes[+p[1]]; if(!h) return; ask('把舊的豪宅模型拆掉，在你附近重新蓋一棟可以走進去、有家具的豪宅？',function(){ var Pl=hPlan40(h), spot=houseSpot40(PP(),Pl.W,Pl.D,Pl.F); if(!spot){ toast('附近找不到夠大的平地，換個地方再試'); return; } houseOldRemove40(h); houseRaise40(h,spot); toast('\uD83C\uDFD7 改建完成！'); luxRender(); }); return; } return _luxAct40(a,b); };

/* ================= v40.2 公司設施：移動後自動重新認領、整齊的公司園區、可以走進去的廠房、註銷公司、導航箭頭 ================= */
/* ---- 1) 設施被「移動工具」搬走後不再顯示遺失：找同類型、沒人認領、最近的那個重新認領 ---- */
function claimed40(skip){ var set={}; function add(r){ if(r&&r!==skip&&typeof r.x==='number') set[r.x+','+r.z]=1; }
  G38.co.forEach(function(co){ Object.keys(co).forEach(function(k){ var v=co[k]; if(v&&typeof v==='object'&&!Array.isArray(v)&&typeof v.x==='number'&&typeof v.z==='number') add(v); }); (co.plants||[]).forEach(add); });
  try{ lux().homes.forEach(function(h){ add(h.built); }); }catch(e){ bkgErr(e,'claimed40'); } return set; }
function pieceAt40(t,r){ var hit=null; pieces.forEach(function(q){ if(!hit&&q.t===t&&q.x===r.x&&q.z===r.z) hit=q; }); return hit; }
function relink40(r,t){ var cl=claimed40(r), best=null, bd=600; pieces.forEach(function(q){ if(q.t!==t||cl[q.x+','+q.z]) return; var d=Math.hypot(q.x-r.x,q.z-r.z); if(d<bd){ bd=d; best=q; } }); if(!best) return false;
  var dx=best.x-r.x, dz=best.z-r.z; r.x=best.x; r.y=best.y; r.z=best.z; try{ g38Save(); }catch(e){ bkgErr(e,'relink40'); } return true; }
siteOK=function(co,t,key){ var r=co[key]; if(!r) return false; var tt=r.at||t; return !!pieceAt40(tt,r)||relink40(r,tt); };
var _siteAt40=siteAt; siteAt=function(pl){ return _siteAt40(pl)||relink40(pl,pl.t); };
/* ---- 2) 可以走進去的廠房：方塊外殼＋裡面真正的生產線／畜欄（生產線就是設施本體） ---- */
D('FACM40','工廠生產線 10×4（廠房內設備）','fact',10,4,8,function(){ var p=[]; p.push([bx(10,0.9,1.6,0,0.9,0),1]); for(var i=0;i<10;i++) p.push([cylX(0.18,1.5,8,-4.5+i,1.42,0),2]);
  p.push([bx(10,0.12,1.4,0,1.62,0),3]); [-3,1.5].forEach(function(x){ p.push([bx(2.4,2.4,2.4,x,2.3,0),4]); p.push([bx(0.8,0.4,0.06,x,2.6,1.23),5]); }); p.push([bx(1.2,1.8,0.8,4.2,1.0,1.4),1]); p.push([bx(0.9,0.6,0.06,4.2,1.7,1.82),5]);
  p.push([cyl(0.25,0.3,1.4,8,-0.8,2.4,-1.2),1]); p.push([beam([-0.8,3.1,-1.2],[-0.2,3.4,0],0.15,0.15),6]); for(var k=0;k<3;k++) p.push([bx(0.7,0.5,0.7,-4+k*1.6,2.0,0),7]); return {parts:p}; },{acc:[ACC.steel,ACC.dark,ACC.rubber||ACC.dark,SM({color:0x2f6fb8,roughness:0.5}),ACC.glow,SM({color:0xf0a020,roughness:0.5}),SM({color:0xb08850,roughness:0.8})],dc:0});
D('BARNM40','畜欄與飼料槽 10×6（畜牧場內設備）','fact',10,6,5,function(){ var p=[]; [-2.9,2.9].forEach(function(z){ p.push([bx(10,0.15,0.15,0,1.1,z),1]); p.push([bx(10,0.15,0.15,0,0.5,z),1]); }); for(var x=-5;x<=5;x+=2.5){ p.push([bx(0.2,1.3,0.2,x,0.65,-2.9),1]); p.push([bx(0.2,1.3,0.2,x,0.65,2.9),1]); }
  p.push([bx(10,0.15,0.15,0,1.1,0),1]); p.push([bx(9,0.5,0.8,0,0.25,-2.2),2]); p.push([bx(9,0.1,0.6,0,0.5,-2.2),3]); p.push([bx(9,0.5,0.8,0,0.25,2.2),2]); p.push([bx(9,0.1,0.6,0,0.5,2.2),4]); [-3.5,3.5].forEach(function(x){ p.push([bx(1.4,1,1,x,0.5,0),3]); }); return {parts:p}; },{acc:[SM({color:0x8a6a44,roughness:0.9}),ACC.steel,SM({color:0xd8c060,roughness:1}),SM({color:0x5ab0e0,roughness:0.3})],dc:0});
var SHELL40={
  FAC39:{W:16,D:12,H:5,at:'FACM40',wall:43,roof:26,sky:44,win:44,floor:43,inner:[['FACM40',6,10],['FACM40',6,16],['PALLET',22,4],['PALLET',22,9],['CRATE',2,3],['CRATE',2,6],['CRATE',4,3],['BARREL',27,3],['BARREL',28,5],['TFORK',23,15]]},
  BARN39:{W:14,D:12,H:4,at:'BARNM40',wall:7,roof:17,sky:13,win:13,floor:2,inner:[['BARNM40',4,6],['BARNM40',4,15],['CRATE',20,3],['CRATE',22,3],['BARREL',24,20],['BARREL',25,20]]}};
function shellRaise40(co,t,key,park,slot){ var S_=SHELL40[t], W=S_.W, D=S_.D, H=S_.H, vx=slot.vx, vz=slot.vz, gy=park.gy, ux=vx*VS, uz=vz*VS, top=gy+H+1, ok=0;
  for(var i=0;i<W;i++) for(var j=0;j<D;j++){ var edge=i===0||j===0||i===W-1||j===D-1, door=j===0&&i>=Math.floor(W/2)-2&&i<=Math.floor(W/2)+1;
    setVoxel(vx+i,gy,vz+j,S_.floor); for(var y=1;y<=H;y++){ var t2=0; if(edge&&!(door&&y<=3)) t2=(y===3&&(i+j)%3!==0&&!((i===0||i===W-1)&&(j===0||j===D-1)))?S_.win:S_.wall; setVoxel(vx+i,gy+y,vz+j,t2); }
    setVoxel(vx+i,gy+H+1,vz+j,(!edge&&i%4===2&&j%3===1)?S_.sky:S_.roof); }
  var y0=(gy+1)*VPL, anchor=null, fails=[];
  S_.inner.forEach(function(q,n){ var d=DEF[q[0]]; if(!d) return; var o={t:q[0],x:ux+q[1],y:y0,z:uz+q[2],r:0,c:d.dc||0,m:0}; if(addPiece(o,true)){ if(n===0) anchor=o; } else fails.push(q[0]); });
  if(!anchor) return null; flushUrgent(); changed(); return {x:anchor.x,y:anchor.y,z:anchor.z,at:S_.at,shell:{vx:vx,vz:vz,W:W,D:D,H:H,gy:gy}}; }
function shellDemolish40(r){ var B=r.shell; if(!B) return; var x0=B.vx*VS, x1=(B.vx+B.W)*VS, z0=B.vz*VS, z1=(B.vz+B.D)*VS, ids=[]; pieces.forEach(function(q){ if(q.x>=x0&&q.x<x1&&q.z>=z0&&q.z<z1&&q.y>=(B.gy+1)*VPL-1&&q.y<=(B.gy+B.H+1)*VPL) ids.push(q.id); }); ids.forEach(function(id){ removePiece(id,true); });
  for(var i=0;i<B.W;i++) for(var j=0;j<B.D;j++){ for(var y=1;y<=B.H+1;y++) setVoxel(B.vx+i,B.gy+y,B.vz+j,0); setVoxel(B.vx+i,B.gy,B.vz+j,43); } flushUrgent(); changed(); }
/* ---- 3) 公司園區：所有設施依序排成一排排，地面統一鋪混凝土、同一個高度 ---- */
function footVox40(t){ if(SHELL40[t]) return [SHELL40[t].W,SHELL40[t].D]; var d=DEF[t]; return [Math.ceil(d.w/VS),Math.ceil(d.d/VS)]; }
function parkSlotOK40(vx,vz,W,D,gy){ for(var i=-1;i<=W;i++) for(var j=-1;j<=D;j++){ if(townAt(vx+i,vz+j)||waterCol(vx+i,vz+j)) return false; var sy=surfaceY(vx+i,vz+j), tt=getVoxel(vx+i,sy,vz+j); if(tt===39||tt===41||tt===38) return false; if(Math.abs(sy-gy)>8) return false; }
  var x0=(vx-1)*VS, x1=(vx+W+1)*VS, z0=(vz-1)*VS, z1=(vz+D+1)*VS, hit=false; pieces.forEach(function(q){ if(hit) return; var dq=DEF[q.t]; if(!dq) return; var dm=dims(dq,q.r); if(q.x<x1&&q.x+dm[0]>x0&&q.z<z1&&q.z+dm[1]>z0) hit=true; }); return !hit; }
function parkNew40(co,W,D){ var P=PP(), best=null; W=W||8; D=D||8; for(var ring=1;ring<=10&&!best;ring++) for(var a=0;a<12;a++){ var ang=a*Math.PI/6, vx=Math.floor((P.x+Math.cos(ang)*(10+ring*12))/VS)-Math.floor(W/2), vz=Math.floor((P.z+Math.sin(ang)*(10+ring*12))/VS)-Math.floor(D/2), gy=surfaceY(vx+Math.floor(W/2),vz+Math.floor(D/2)); if(gy+9<WH&&parkSlotOK40(vx,vz,W,D,gy)){ best={vx:vx,vz:vz,gy:gy}; break; } }
  if(!best) return null; co.park={vx:best.vx,vz:best.vz,gy:best.gy,cx:0,cz:0,rowD:0,seed:S.seed}; return co.park; }
function parkSlot40(co,W,D){ var K=co.park; for(var tries=0;tries<14;tries++){ if(K.cx>0&&K.cx+W>48){ K.cz+=K.rowD+3; K.cx=0; K.rowD=0; } var vx=K.vx+K.cx, vz=K.vz+K.cz; if(parkSlotOK40(vx,vz,W,D,K.gy)) return {vx:vx,vz:vz}; K.cx+=Math.max(4,Math.ceil(W/2)); } return null; }
function parkGrade40(K,vx,vz,W,D){ for(var i=-1;i<=W;i++) for(var j=-1;j<=D;j++){ var X=vx+i, Z=vz+j, sy=surfaceY(X,Z); for(var y=K.gy+1;y<=Math.max(sy,K.gy)+14;y++) if(getVoxel(X,y,Z)) setVoxel(X,y,Z,0); for(var y2=Math.min(sy,K.gy)+1;y2<K.gy;y2++) setVoxel(X,y2,Z,2); setVoxel(X,K.gy,Z,43); } }
siteBuild=function(co,t,key,cost,what){ if(siteOK(co,t,key)){ toast(what+'已經蓋好了'); return; } if(S.driving){ toast('先下車'); return; }
  var K=co.park&&co.park.seed===S.seed?co.park:null, P=PP();
  if(K&&Math.hypot(P.x-(K.vx+16)*VS,P.z-(K.vz+12)*VS)>170){ ask('「'+co.name+'」的公司園區在 '+Math.round(Math.hypot(P.x-K.vx*VS,P.z-K.vz*VS))+' 公尺外。要在你附近另開一個新園區嗎？（取消＝導航回原本的園區）',function(){ co.park=null; siteBuild(co,t,key,cost,what); }); navTarget={n:co.name+' 公司園區',x:K.vx*VS+16,y:K.gy*VH,z:K.vz*VS-4}; return; }
  var fv0=footVox40(t); if(!K){ K=parkNew40(co,fv0[0],fv0[1]); if(!K){ toast('附近找不到能開公司園區的空地（避開城市、道路、水面），換個地方再試'); return; } }
  var fv=footVox40(t), slot=parkSlot40(co,fv[0],fv[1]); if(!slot){ toast('公司園區附近沒有空位了，到別的空地「另開新園區」'); co.park=null; return; }
  if(!coPay(co,cost,'興建'+what+'（含整地）')){ toast('公司資金不夠（需要 '+fm(cost)+'，先注資）'); return; }
  parkGrade40(K,slot.vx,slot.vz,fv[0],fv[1]); var rec=null;
  if(SHELL40[t]) rec=shellRaise40(co,t,key,K,slot);
  else { var d=DEF[t], Y=(K.gy+1)*VPL, o={t:t,x:slot.vx*VS,y:Y,z:slot.vz*VS,r:0,c:d.dc||0,m:0}; if(addPiece(o,false)!==false&&pieceAt40(t,o)) rec={x:o.x,y:Y,z:o.z}; }
  if(!rec){ Economy.deposit('co:'+co.id,cost,'興建失敗退款',null,'refund'); toast('⚠ 這塊地放不下'+what+'，已退款，換個地方再試'); return; }
  co[key]=rec; K.cx+=fv[0]+3; K.rowD=Math.max(K.rowD,fv[1]); flushUrgent(); changed(); toast('\uD83C\uDFD7 「'+co.name+'」'+what+'完工！排在公司園區第 '+(Math.round(K.cz/10)+1)+' 排'+(SHELL40[t]?'，可以從大門走進去':'')); g38Save(); };
/* 舊的「整棟模型」廠房 → 改建成可以走進去的廠房 */
function shellRebuild40(co,key){ var r=co[key], t=key==='fac'?'FAC39':'BARN39'; if(!r||r.shell) return; var old=pieceAt40(t,r); if(old) removePiece(old.id,true); delete co[key]; var keepPay=coPay; coPay=function(){ return true; }; try{ siteBuild(co,t,key,0,key==='fac'?'廠房':'畜牧場'); } finally{ coPay=keepPay; } v39render(); }
/* ---- 4) 註銷公司 ---- */
function coDissolve40(co){ var bal=Math.max(0,Math.floor(Economy.getBalance('co:'+co.id)||0)), stockV=0; Object.keys(co.stock||{}).forEach(function(k){ stockV+=Math.round((co.stock[k]||0)*(GD38[k]?gdPrice(k):0)*0.6); });
  var act=tend40().filter(function(T){ return T.st==='build'&&T.win&&String(T.win.co)===String(co.id); });
  ask('確定註銷「'+co.name+'」嗎？\n・公司帳上 '+fm(bal)+' 和庫存變賣約 '+fm(stockV)+' 會轉回你的帳戶\n・員工全部資遣、設施和廠房會拆除'+(act.length?'\n・履約中的 '+act.length+' 件標案會解約（押標金不退、扣違約金）':'')+'\n此動作無法復原。',function(){
    act.forEach(function(T){ T.st='fail'; T.win.mine=0; });
    Object.keys(co).forEach(function(k){ var v=co[k]; if(v&&typeof v==='object'&&!Array.isArray(v)&&typeof v.x==='number'&&typeof v.z==='number'&&k!=='park'){ if(v.shell) shellDemolish40(v); else { var q=null; pieces.forEach(function(p){ if(!q&&p.x===v.x&&p.z===v.z&&p.y===v.y) q=p; }); if(q) removePiece(q.id,true); } } });
    (co.plants||[]).forEach(function(pl){ var q=pieceAt40(pl.t,pl); if(q) removePiece(q.id,true); });
    if(stockV>0) Economy.deposit('co:'+co.id,stockV,'清算變賣庫存',null,'rev'); var tot=Math.max(0,Math.floor(Economy.getBalance('co:'+co.id)||0)), pen=act.length?Math.round(tot*0.1):0; if(pen) Economy.withdraw('co:'+co.id,pen,'標案解約違約金',null,'exp');
    var back=Math.max(0,Math.floor(Economy.getBalance('co:'+co.id)||0)); if(back>0) Economy.transfer('co:'+co.id,'player',back,'註銷公司「'+co.name+'」清算退回',null,'refund');
    G38.co=G38.co.filter(function(c){ return c!==co; }); g38log('\uD83D\uDDD1 註銷公司「'+co.name+'」，退回 '+fm(back)); toast('\uD83D\uDDD1 「'+co.name+'」已註銷，清算退回 '+fm(back)); V39UI.co=null; changed(); flushUrgent(); g38Save(); v39SaveP(); v39render(); }); }
/* ---- 管理中心按鈕：改建廠房、註銷公司、導航到園區 ---- */
var _coV40g=V39V.co; V39V.co=function(){ var h=_coV40g(), co=myCos().filter(function(c){ return String(c.id)===String(V39UI.co); })[0]; if(!co) return h; var x='<h4>\uD83C\uDFE2 公司管理</h4><div class="rw">';
  if(co.park&&co.park.seed===S.seed) x+=VB('pnav:'+co.id,'\uD83E\uDDED 導航到公司園區')+' ';
  ['fac','barn'].forEach(function(k){ var r=co[k]; if(r&&!r.shell&&siteOK(co,k==='fac'?'FAC39':'BARN39',k)) x+=VB('shre:'+co.id+':'+k,'\uD83D\uDD28 把'+(k==='fac'?'廠房':'畜牧場')+'改建成可以走進去的建築（免費）','go')+' '; });
  x+=VB('codel:'+co.id,'\uD83D\uDDD1 註銷公司')+'</div>'; return h+x; };
var _v39act40g=v39act; v39act=function(a,b){ var p=a.split(':'), k=p[0], co=myCos().filter(function(c){ return String(c.id)===p[1]; })[0];
  if(k==='codel'&&co){ coDissolve40(co); return; } if(k==='shre'&&co){ shellRebuild40(co,p[2]); g38Save(); return; }
  if(k==='pnav'&&co&&co.park){ navTarget={n:co.name+' 公司園區',x:co.park.vx*VS+16,y:co.park.gy*VH,z:co.park.vz*VS-4}; toast('\uD83E\uDDED 導航到公司園區'); return; }
  return _v39act40g(a,b); };
/* ---- 5) 畫面上方的導航箭頭（指向目的地、顯示距離，到了自動結束） ---- */
(function(){ var d=document.createElement('div'); d.className='bkg-nav40'; d.style.cssText='position:absolute;left:50%;top:44px;transform:translateX(-50%);z-index:25;display:none;pointer-events:none;text-align:center;color:#fff;font:bold 13px sans-serif;text-shadow:0 1px 3px #000';
  d.innerHTML='<div class="ar" style="font-size:34px;line-height:34px;color:#ffe000">⬆</div><div class="tx"></div>'; root.appendChild(d); })();
function navTick40(){ var el=$('.bkg-nav40'); if(!el) return; if(!navTarget||!started||SP40.on){ el.style.display='none'; return; } var P=S.driving&&veh?veh.pos:(S.walking?hero.pos:cam.target), dx=navTarget.x-P.x, dz=navTarget.z-P.z, dist=Math.hypot(dx,dz);
  if(dist<8&&(S.walking||S.driving)){ toast('\uD83C\uDFC1 已抵達：'+navTarget.n); navTarget=null; el.style.display='none'; return; }
  var s=Math.sin(cam.theta), c=Math.cos(cam.theta), fwd=dx*(-s)+dz*(-c), rgt=dx*c+dz*(-s), ang=Math.atan2(rgt,fwd);
  el.style.display='block'; el.querySelector('.ar').style.transform='rotate('+ang+'rad)'; el.querySelector('.tx').textContent=navTarget.n+'　'+Math.round(dist)+' 公尺'; }
var NAVT40=0; var _wu40g=workUpdate; workUpdate=function(dt){ _wu40g(dt); NAVT40+=dt; if(NAVT40<0.1) return; NAVT40=0; try{ navTick40(); }catch(e){ bkgErr(e,'nav40'); } };

/* ================= v40.3 霓虹開場：逐字點亮的霓虹標題、透視網格、漂浮霓虹積木、進入遊戲的霓虹轉場 ================= */
(function(){
  var st=$('.bkg-start'); if(!st) return; st.classList.add('neo40');
  var css=document.createElement('style'); css.textContent=[
  '#bkg-root .bkg-start.neo40{background:radial-gradient(120% 90% at 50% 0%,#1b0b3a 0%,#08041a 55%,#000 100%);overflow:hidden;perspective:600px}',
  '#bkg-root .neo40 .neo-grid{position:absolute;left:-50%;right:-50%;bottom:-10%;height:70%;transform:rotateX(68deg);transform-origin:50% 100%;background-image:linear-gradient(rgba(255,46,196,.75) 2px,transparent 2px),linear-gradient(90deg,rgba(0,240,255,.6) 2px,transparent 2px);background-size:60px 60px;animation:neoGrid 2.4s linear infinite;-webkit-mask-image:linear-gradient(to top,#000 20%,transparent 95%);mask-image:linear-gradient(to top,#000 20%,transparent 95%);pointer-events:none}',
  '#bkg-root .neo40 .neo-sun{position:absolute;left:50%;bottom:30%;width:260px;height:260px;margin-left:-130px;border-radius:50%;background:linear-gradient(#ffe066,#ff3db8 70%);box-shadow:0 0 60px #ff3db8,0 0 140px rgba(255,61,184,.55);-webkit-mask-image:repeating-linear-gradient(to bottom,#000 0 14px,transparent 14px 20px);mask-image:repeating-linear-gradient(to bottom,#000 0 14px,transparent 14px 20px);opacity:.55;pointer-events:none}',
  '#bkg-root .neo40 .neo-scan{position:absolute;inset:0;background:repeating-linear-gradient(to bottom,rgba(255,255,255,.035) 0 1px,transparent 1px 3px);pointer-events:none;animation:neoScan 7s linear infinite}',
  '#bkg-root .neo40 .neo-brick{position:absolute;width:44px;height:26px;border:2px solid var(--c);border-radius:5px;box-shadow:0 0 8px var(--c),0 0 22px var(--c),inset 0 0 10px var(--c);opacity:0;animation:neoFloat var(--d) linear infinite;animation-delay:var(--dl);pointer-events:none}',
  '#bkg-root .neo40 .neo-brick::before,#bkg-root .neo40 .neo-brick::after{content:"";position:absolute;top:-9px;width:12px;height:7px;border:2px solid var(--c);border-bottom:0;border-radius:4px 4px 0 0;box-shadow:0 0 8px var(--c)}',
  '#bkg-root .neo40 .neo-brick::before{left:6px}#bkg-root .neo40 .neo-brick::after{right:6px}',
  '#bkg-root .neo40 .bkg-card{position:relative;z-index:2;background:rgba(10,6,30,.62);border:1.5px solid rgba(0,240,255,.75);box-shadow:0 0 18px rgba(0,240,255,.45),0 0 60px rgba(255,46,196,.25),inset 0 0 24px rgba(0,240,255,.12);color:#e8f6ff;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);animation:neoCard .9s cubic-bezier(.2,.9,.2,1.15) both}',
  '#bkg-root .neo40 .bkg-logo{font-size:0;height:64px;display:flex;justify-content:center;align-items:center}',
  '#bkg-root .neo40 .neo-logo{width:86px;height:56px;filter:drop-shadow(0 0 6px #00f0ff) drop-shadow(0 0 16px #00f0ff);animation:neoSpin 6s ease-in-out infinite}',
  '#bkg-root .neo40 h2.neo-title{font-size:clamp(30px,8vw,48px);font-weight:900;letter-spacing:.06em;margin:4px 0 0;line-height:1.15;white-space:nowrap}',
  '#bkg-root .neo40 .neo-title .ch{display:inline-block;color:#fff;opacity:0;text-shadow:0 0 4px #fff,0 0 10px var(--c),0 0 22px var(--c),0 0 44px var(--c);animation:neoOn 1.1s steps(1,end) forwards,neoHum 3.2s ease-in-out 1.6s infinite;animation-delay:var(--dl),calc(var(--dl) + 1.2s)}',
  '#bkg-root .neo40 .neo-title .d3{font-size:.45em;vertical-align:super;margin-left:.18em;padding:0 .25em;border:2px solid #ff2ec4;border-radius:8px;color:#ffd6f5;text-shadow:0 0 8px #ff2ec4,0 0 18px #ff2ec4;box-shadow:0 0 10px #ff2ec4,inset 0 0 8px #ff2ec4;opacity:0;animation:neoOn 1s steps(1,end) 1.05s forwards,neoFlick 5s linear 3s infinite}',
  '#bkg-root .neo40 .neo-sub{font:700 12px/1.4 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.42em;color:#7ff7ff;text-shadow:0 0 8px #00f0ff;margin:8px 0 2px;opacity:0;animation:neoFade .8s ease 1.3s forwards}',
  '#bkg-root .neo40 .bkg-card>p{color:#c9c2ff;opacity:0;animation:neoFade .8s ease 1.45s forwards}',
  '#bkg-root .neo40 .bkg-modepick,#bkg-root .neo40 .bkg-resume{opacity:0;animation:neoUp .7s cubic-bezier(.2,.9,.2,1.2) 1.6s forwards}',
  '#bkg-root .neo40 .bkg-resume{animation-delay:1.85s;color:#8fe9ff!important;text-shadow:0 0 6px rgba(0,240,255,.6)}',
  '#bkg-root .neo40 .bkg-big{background:rgba(0,0,0,.35)!important;color:#fff;border:2px solid var(--c);text-shadow:0 0 6px var(--c),0 0 14px var(--c);box-shadow:0 0 10px var(--c),inset 0 0 14px rgba(255,255,255,.04),inset 0 0 18px var(--c2);transition:transform .15s,box-shadow .15s;position:relative;overflow:hidden}',
  '#bkg-root .neo40 .bkg-big{--c:#00f0ff;--c2:rgba(0,240,255,.25)}#bkg-root .neo40 .bkg-big2{--c:#39ff88;--c2:rgba(57,255,136,.22)}',
  '#bkg-root .neo40 .bkg-big::after{content:"";position:absolute;top:0;left:-60%;width:40%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.35),transparent);transform:skewX(-20deg);animation:neoShine 3.6s ease-in-out 2.4s infinite}',
  '#bkg-root .neo40 .bkg-big:hover,#bkg-root .neo40 .bkg-big:focus-visible{transform:translateY(-2px) scale(1.02);box-shadow:0 0 16px var(--c),0 0 38px var(--c),inset 0 0 22px var(--c2)}',
  '#bkg-root .neo40 .bkg-big small{color:#d9fbff;opacity:.85;text-shadow:none}',
  '#bkg-root .neo40 .bkg-small{color:#8d86c9!important}',
  '#bkg-root .bkg-warp40{position:absolute;inset:0;z-index:95;pointer-events:none;overflow:hidden;background:radial-gradient(circle at 50% 50%,rgba(20,6,50,.0),rgba(8,4,26,.9) 70%);animation:neoWarpBg 1.9s ease forwards}',
  '#bkg-root .bkg-warp40 i{position:absolute;left:50%;top:50%;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;border:3px solid var(--c);box-shadow:0 0 12px var(--c),0 0 30px var(--c),inset 0 0 12px var(--c);animation:neoRing 1.2s ease-out forwards;animation-delay:var(--dl)}',
  '#bkg-root .bkg-warp40 b{position:absolute;left:0;right:0;top:50%;margin-top:-16px;text-align:center;font:900 24px/32px sans-serif;letter-spacing:.3em;color:#fff;text-shadow:0 0 8px #00f0ff,0 0 20px #ff2ec4;animation:neoWarpTx 1.8s ease forwards}',
  '@keyframes neoGrid{to{background-position:0 60px,0 0}}',
  '@keyframes neoScan{to{background-position:0 300px}}',
  '@keyframes neoFloat{0%{transform:translateY(40px) rotate(var(--r));opacity:0}12%{opacity:.85}85%{opacity:.85}100%{transform:translateY(-520px) rotate(calc(var(--r) + 160deg));opacity:0}}',
  '@keyframes neoCard{0%{transform:scale(.86) translateY(20px);opacity:0;filter:blur(6px)}100%{transform:none;opacity:1;filter:none}}',
  '@keyframes neoSpin{0%,100%{transform:rotateY(-18deg) rotateX(8deg)}50%{transform:rotateY(18deg) rotateX(-6deg)}}',
  '@keyframes neoOn{0%{opacity:0}10%{opacity:1}18%{opacity:.15}26%{opacity:1}34%{opacity:.3}46%{opacity:1}100%{opacity:1}}',
  '@keyframes neoHum{0%,100%{filter:brightness(1)}50%{filter:brightness(1.25)}}',
  '@keyframes neoFlick{0%,92%,100%{opacity:1}93%{opacity:.25}95%{opacity:1}96%{opacity:.4}97%{opacity:1}}',
  '@keyframes neoFade{to{opacity:1}}',
  '@keyframes neoUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:none}}',
  '@keyframes neoShine{0%{left:-60%}55%,100%{left:130%}}',
  '@keyframes neoRing{0%{transform:scale(.2);opacity:1}100%{transform:scale(34);opacity:0}}',
  '@keyframes neoWarpBg{0%{opacity:0}15%{opacity:1}100%{opacity:0}}',
  '@keyframes neoWarpTx{0%{opacity:0;transform:scale(.7);letter-spacing:1em}30%{opacity:1;transform:scale(1);letter-spacing:.3em}75%{opacity:1}100%{opacity:0;transform:scale(1.4)}}',
  '@media (prefers-reduced-motion:reduce){#bkg-root .neo40 *,#bkg-root .bkg-warp40 *,#bkg-root .bkg-warp40{animation-duration:.01s!important;animation-iteration-count:1!important;animation-delay:0s!important}}'
  ].join('\n'); root.appendChild(css);
  /* 背景：透視網格、夕陽、掃描線、漂浮霓虹積木 */
  var bg=document.createElement('div'); bg.className='neo-sun'; st.insertBefore(bg,st.firstChild);
  var gr=document.createElement('div'); gr.className='neo-grid'; st.insertBefore(gr,st.firstChild);
  var COLS=['#00f0ff','#ff2ec4','#ffe600','#39ff88','#ff8a00','#a66bff'];
  for(var i=0;i<12;i++){ var b=document.createElement('div'); b.className='neo-brick'; b.style.cssText='left:'+(4+Math.random()*90)+'%;bottom:'+(-5+Math.random()*30)+'%;--c:'+COLS[i%COLS.length]+';--d:'+(7+Math.random()*7).toFixed(1)+'s;--dl:'+(-Math.random()*10).toFixed(1)+'s;--r:'+Math.round(Math.random()*40-20)+'deg;transform:scale('+(0.6+Math.random()*0.7).toFixed(2)+')'; st.appendChild(b); }
  var sc=document.createElement('div'); sc.className='neo-scan'; st.appendChild(sc);
  /* 霓虹積木 logo、逐字點亮的標題、副標 */
  var lg=st.querySelector('.bkg-logo'); if(lg) lg.innerHTML='<svg class="neo-logo" viewBox="0 0 86 56" fill="none" stroke="#7ff7ff" stroke-width="3" stroke-linejoin="round"><path d="M8 22 L43 10 L78 22 L43 34 Z"/><path d="M8 22 L8 40 L43 52 L43 34"/><path d="M78 22 L78 40 L43 52" stroke="#ff7fe0"/><ellipse cx="30" cy="18" rx="7" ry="3"/><ellipse cx="56" cy="18" rx="7" ry="3"/><ellipse cx="30" cy="26" rx="7" ry="3"/><ellipse cx="56" cy="26" rx="7" ry="3"/></svg>';
  var h2=st.querySelector('h2'); if(h2){ h2.className='neo-title'; var t='積木創作家', NC=['#00f0ff','#ff2ec4','#ffe600','#39ff88','#ff8a00'], html=''; for(var k=0;k<t.length;k++) html+='<span class="ch" style="--c:'+NC[k]+';--dl:'+(0.15+k*0.17).toFixed(2)+'s">'+t[k]+'</span>'; h2.innerHTML=html+'<span class="d3">3D</span>'; h2.setAttribute('aria-label','積木創作家 3D');
    var sub=document.createElement('div'); sub.className='neo-sub'; sub.textContent='SANDBOX · INFINITE BUILD'; h2.parentNode.insertBefore(sub,h2.nextSibling); }
  var p=st.querySelector('.bkg-card>p'); if(p) p.textContent='無限大的積木世界：沙盒無限建造、開車探險、經營公司，或在生存模式裡採集、合成、熬過黑夜。';
  /* v42：進入遊戲改由 w_v42a 的載入畫面處理 */
  /* 回到主選單時重播開場動畫 */
  var last='';
  new MutationObserver(function(){ var v=st.style.display; if(v!=='none'&&last==='none'){ st.classList.remove('neo40'); void st.offsetWidth; st.classList.add('neo40'); } last=v; }).observe(st,{attributes:true,attributeFilter:['style']});
})();
