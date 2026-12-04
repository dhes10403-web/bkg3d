/* 積木創作家 3D 模組 13-underworld：掃黑、城市修復、豪車、關係網 */

/* ================= v41 掃黑改版：有原因才會發動的「專案」，情資蒐集 → 監聽 → 收網；全國同步掃黑很少見 ================= */
/* 社會關注度：火拼、開槍、賭場、地盤越大越高；滿 100 才會有專案小組盯上你。平常低調會慢慢下降。 */
var SWN41=['斬龍','靖蛇','除霸','安居','雷霆','破冰','擎天','掃毒','淨土','肅幫'];
function sw41(){ var s=sweepS(); if(s.att===undefined){ s.att=0; s.ph=''; s.ev=0; s.cool=G38.clock+900; s.nat=G38.clock+rnd38(2400,3600); s.next=1e12; } return s; }
var _gHeat41=gHeat; gHeat=function(n,why){ _gHeat41(n,why); try{ var s=sw41(); s.att=Math.min(200,s.att+n*1.1); if(s.ph==='intel'||s.ph==='wire') s.ev=Math.min(100,s.ev+n*(s.ph==='wire'?0.9:0.5)*(rnRole('lawyer')?0.75:1)); }catch(e){ bkgErr(e,'att41'); } };
var _gAct41=gAct; gAct=function(a,amt){ var s=sw41(); if(s.ph==='wire'&&s.target&&['collect','debt','smuggle','casino','turf','sand'].indexOf(a)>=0&&!s.wireWarned){ s.wireWarned=1; if(s.know) toast('\uD83D\uDCF5 你的電話被監聽中，現在交代小弟辦事會留下證據'); }
  _gAct41(a,amt); if(s.target&&(s.ph==='intel'||s.ph==='wire')&&['collect','debt','smuggle','casino','turf','sand','vote'].indexOf(a)>=0) s.ev=Math.min(100,s.ev+(s.ph==='wire'?6:2.5)*(rnRole('lawyer')?0.75:1)); };
function att41Tick(s,g){ var cl=0; Object.keys(g.casino).forEach(function(t){ cl+=g.casino[t]; }); var up=(cl*0.12+g.turf.length*0.1+g.r*0.06)/12, down=s.low?0.25:0.06; s.att=Math.max(0,Math.min(200,s.att+up-down)); }
/* ---- 專案流程 ---- */
function projStart41(s){ var g=gang(); s.ph='intel'; s.target=1; s.phEnd=G38.clock+rnd38(300,420); s.ev=Math.min(35,s.att*0.2); s.know=0; s.legUsed=0; s.wireWarned=0; s.name=SWN41[Math.floor(Math.random()*SWN41.length)]+'專案'; s.listed=1; s.nat=Math.max(s.nat,G38.clock+600);
  g38log('\uD83D\uDD75 警方成立「'+s.name+'」鎖定你的組織（你不一定知道）');
  var p2=rnHasOff('p2'); if(p2){ s.know=1; choice('\uD83D\uDCDE 分局長 '+p2.nm+' 通風報信','「刑大成立了「'+s.name+'」，目標就是你們。他們現在在蒐證，大概 5～7 分鐘後開始監聽，之後就收網。這段時間你自己看著辦。」',[{l:'知道了',fn:function(){}}]); }
  else toast('\uD83D\uDC40 最近街上的生面孔變多了，好像有人在注意你的場子……'); }
function projTick41(s){ var g=gang(); if(!g){ s.ph=''; return; }
  rnOk('crew').forEach(function(n){ if(!n.inf&&n.loy<40&&Math.random()<0.02) { n.inf=1; } if(n.inf&&!n.feed) s.ev=Math.min(100,s.ev+0.35); });
  if(G38.clock<s.phEnd) return;
  if(s.ph==='intel'){ s.ph='wire'; s.phEnd=G38.clock+rnd38(150,210); if(s.know) toast('\uD83D\uDCF5 專案小組開始監聽你的電話（'+Math.round((s.phEnd-G38.clock)/60)+' 分鐘後收網）'); else if(Math.random()<0.4) toast('\uD83D\uDCDE 最近電話裡常有奇怪的雜音……'); }
  else if(s.ph==='wire') netStart41(s,false); }
function netStart41(s,nat){ var g=gang(); s.ph='net'; s.nat41=nat?1:0; s.end=G38.clock+(nat?150:120); s.mode='open'; s.flee=0; s.r41=0; if(!nat&&rnHasOff('p2')) s.ev=Math.max(0,s.ev-15);
  if(nat) s.name='全國同步掃黑'; try{ cpSetup40(s); }catch(e){ bkgErr(e,'cpSetup41'); } siren(); g38log('\uD83D\uDEA8 '+s.name+' 收網行動');
  if(G38.cop&&!g){ sweepStart(s); return; }
  if(!g){ toast('\uD83D\uDEA8 '+s.name+'：今天全國警力上街，主要路口有路檢（你沒有涉黑，不受影響）'); return; }
  var wanted=!nat&&s.ev>=70, home=lux().homes.some(function(h){ return h.real; });
  choice('\uD83D\uDEA8 '+s.name+' 收網！',(nat?'全國警力同步出動，各地賭場、據點都可能被抄。':'專案小組今天收網，手上的證據 '+Math.round(s.ev)+' 分'+(wanted?'，已經聲請到你的拘票！':s.ev>=40?'，你的幹部和場子是主要目標。':'，證據還不夠抓你本人。'))+'行動約 2 分鐘。',[
    {l:'\uD83C\uDFE0 躲起來、全部停業',s:home?'躲在自己的豪宅：被找到的機率低':'沒有豪宅，只能躲朋友家',fn:function(){ s.mode='hide'; g38Save(); }},
    {l:'\uD83D\uDCBC 照常營業',s:'收入照拿，但場子、幹部都可能被抄、被帶走',fn:function(){ s.mode='open'; g38Save(); }},
    {l:'✈ 跑路出國',s:exitBan40()?'⛔ 你被限制出境':'整段期間安全，但店家流失 3 成',fn:function(){ if(exitBan40()){ toast('\uD83D\uDEC2 移民署：限制出境！'); s.mode='hide'; return; } s.mode='flee'; s.flee=1; g.biz=Math.floor(g.biz*0.7); g38Save(); }},
    {l:'\uD83D\uDE4B 主動到案說明',s:'證據 -30、刑期較輕，但要在警局待一陣子',fn:function(){ s.mode='hide'; s.ev=Math.max(0,s.ev-30); arrest40('主動到案說明',45); g38Save(); }}]); }
function netRound41(s){ var g=gang(); if(!g||s.mode==='flee') return; s.r41++; var hide=s.mode==='hide', p1=rnHasOff('p1'), boy=rnRole('boy'), mus=rnRole('muscle'), k=(s.nat41?0.6:0.4+s.ev/120)*(hide?0.45:1)*(p1?0.6:1)*(g.umbT>G38.clock?0.6:1);
  Object.keys(g.casino).forEach(function(t){ if(Math.random()<k*0.7){ g.casino[t]=Math.max(0,g.casino[t]-1); if(!g.casino[t]) delete g.casino[t]; toast('\uD83D\uDE93 '+t+' 的地下賭場被抄'); heat(5); } });
  if(G38.crew>0&&Math.random()<k){ var n=Math.min(G38.crew,1+Math.floor(Math.random()*(s.nat41?3:5))); if(boy||mus) n=Math.ceil(n/2); G38.crew-=n; toast('\uD83D\uDE93 '+n+' 個小弟被帶回警局'); }
  if(!s.nat41) rnOk('crew').forEach(function(n){ if(Math.random()<k*0.35*(0.5+n.risk/100)) rnFall(n,s.name+'收網時'); });
  if(!hide&&Math.random()<k) g.biz=Math.max(0,g.biz-Math.ceil(g.biz*0.15));
  if(!s.nat41&&s.ev>=70&&s.r41===1){ var home=lux().homes.some(function(h){ return h.real; }), found=hide?(home?0.25:0.55):0.9; if(Math.random()<found){ toast('\uD83D\uDE94 專案小組持拘票找到你了！'); caseAdd(20,s.name+'：組織犯罪'); arrest40(s.name+'持拘票逮捕',150); } else toast('\uD83E\uDEE5 專案小組撲空，沒找到你'); }
  g38Save(); g38render(true); }
function sweepEnd41(s,why){ var g=gang(); toast('✅ '+(s.name||'掃黑')+' '+(why||'告一段落')); g38log('✅ '+(s.name||'掃黑')+'結束'); try{ cpClear40(s); }catch(e){ bkgErr(e,'cpClear41'); }
  if(s.target&&g){ var res=s.ev>=70?'證據充足，全案移送地檢署':s.ev>=40?'幾個幹部被起訴，你本人暫時沒事':'證據不足，只抓到幾個小角色'; toast('\uD83D\uDCF0 '+s.name+'結果：'+res); if(s.ev>=40) caseAdd(Math.round(s.ev/5),s.name+'移送'); }
  s.ph=''; s.end=0; s.target=0; s.mode=''; s.listed=0; s.ev=0; s.att=Math.min(s.att,15); s.cool=G38.clock+rnd38(1800,2700); }
/* ---- 取代舊版的「計時掃黑」 ---- */
sweepTick=function(){ var s=sw41(), g=gang();
  if(g) att41Tick(s,g);
  if(s.ph==='net'){ if(G38.clock>=s.end){ sweepEnd41(s); return; } s.acc=(s.acc||0)+1; if(s.acc>=6){ s.acc=0; netRound41(s); } try{ patrol40(); }catch(e){ bkgErr(e,'patrol41'); } return; }
  if(s.ph==='intel'||s.ph==='wire'){ projTick41(s); return; }
  if(g&&s.att>=100&&G38.clock>s.cool&&!inJail()){ projStart41(s); return; }
  if(G38.clock>=s.nat){ s.nat=G38.clock+rnd38(2400,3600); if(Math.random()<0.35){ s.name='全國同步掃黑'; s.target=0; s.ev=0; netStart41(s,true); } } };
sweeping=function(){ var s=sweepS(); return s.ph==='net'&&s.end>G38.clock; };
/* ---- 臨檢站改版：只在收網那 2 分鐘出現、停在路邊不擋路；只攔被通緝或身上大量黑錢的人，海上走私被查率 ×2 ---- */
cpBuild40=function(cp){ cp.ids=[]; };
cpVis40=function(cp){ var Y=cp.y, side=cp.ax==='z'?[1,0]:[0,1], g=new T.Group(), off=8;
  try{ var ch={t:'CAR',c:0,m:0}, bd={t:'SEDAN',c:0,m:0}, lb={t:'LBRB',c:0,m:0}, o1=buildObj('CAR',matsFor(ch),ch), o2=buildObj('SEDAN',matsFor(bd),bd), o3=buildObj('LBRB',matsFor(lb),lb); o2.position.y=1.2; o3.position.y=3.15; o3.scale.set(0.75,1,0.75); g.add(o1); g.add(o2); g.add(o3); }catch(e){ bkgErr(e,'cpVis41'); }
  var gx=cp.x+side[0]*off, gz=cp.z+side[1]*off; g.position.set(gx,groundAt(gx,gz,Y+4),gz); g.rotation.y=cp.ax==='z'?0:Math.PI/2; scene.add(g); SW40.cpMesh.push(g);
  var lab=m37label('\uD83D\uDE94 路檢','#ff6060'); lab.scale.set(6,1.35,1); lab.position.set(gx,Y+6,gz); SW40.cpMesh.push(lab);
  [3,-3].forEach(function(d){ var x=cp.x+side[0]*(off-3)+side[1]*d, z=cp.z+side[1]*(off-3)+side[0]*d, v=addVill('police',x,groundAt(x,z,Y+3),z,{keep:true}); if(v){ v.fix40=1; SW40.fixed.push(v); } }); };
cpCheck40=function(){ var s=sweepS(); if(!sweeping()||!s.cp||!s.cp.length||SW40.chase||inJail()) return; var P=PP(), g=gang();
  s.cp.forEach(function(cp){ if(SW40.busy) return; var d=Math.hypot(P.x-cp.x,P.z-cp.z); if(d>12||Math.abs(P.y-cp.y)>6||cp.cd>G38.clock) return; cp.cd=G38.clock+60;
    if(G38.cop){ G38.merit+=4; toast('\uD83D\uDC6E 你出示警察證，協助路檢（功績 +4）'); return; }
    var wanted=g&&s.target&&s.ev>=70, cash=G38.dirty>1000000&&Math.random()<0.4, mil=S.driving&&veh&&veh.items.some(function(it){ var d2=DEF[it.t]; return d2.mil40!==undefined&&!d2.air40&&!d2.ufo40; })&&!mil40();
    if(!(wanted||cash||mil)){ toast('\uD83D\uDE94 員警看了你一眼，揮手放行'); return; }
    if(wanted&&vehSpeed40()>12){ heat(12,'闖越路檢'); chase40('闖越路檢'); return; } cpStop40(cp); }); };
var _smugK41=smugK40; smugK40=function(){ return _smugK41()*(sweeping()?2:1); };
/* ---- 江湖分頁：關注度、專案狀態、應對 ---- */
var _gangV41=G38V.gang; G38V.gang=function(){ var g=gang(), h=_gangV41(), s=sw41(); if(!g) return h; var ph=s.ph, show=s.know||ph==='net';
  var box='<div class="rw"><b>\uD83D\uDC41 社會關注度</b> '+meter(Math.min(1,s.att/100))+' '+Math.round(s.att)+' / 100　<small>火拼、開槍、地盤和賭場越大越高；滿 100 警方就會成立專案。現在低調 '+(s.low?'✅':'❌')+'</small><br>'+B38('lowkey',s.low?'\uD83D\uDD0A 恢復正常活動':'\uD83E\uDD10 低調收斂（江湖收入 -40%，關注度下降快 4 倍）')+' ';
  if(ph&&ph!=='net') box+='<br>'+(show?'<b class="red">\uD83D\uDD75 '+escHTML(s.name)+'：'+({intel:'蒐證中',wire:'監聽中'}[ph])+'，約 '+Math.ceil((s.phEnd-G38.clock)/60)+' 分鐘後'+(ph==='intel'?'開始監聽':'收網')+'　證據 '+Math.round(s.ev)+' / 100</b>':'<small>（好像有人在注意你，但不確定……有分局長的關係就能打聽到）</small>')+'<br>'+B38('mole','\uD83D\uDD0E 花 50 萬查內鬼')+' '+(rnHasOff('p2')?B38('rn:favor:'+rnHasOff('p2').id,'\uD83D\uDCDE 打給分局長打聽'):'')+(rnHasOff('cou')?B38('rn:favor:'+rnHasOff('cou').id,'\uD83D\uDDE3 找議員關說延後'):'')+(rnHasOff('leg')?B38('rn:favor:'+rnHasOff('leg').id,'\uD83D\uDCDE 找立委高層關說'):'');
  if(!ph&&G38.clock<s.cool) box+='<br><small>上一個專案剛結束，警方短時間內不會再針對你（約 '+Math.ceil((s.cool-G38.clock)/60)+' 分鐘）</small>';
  box+='</div>'; return box+h; };
var _g38act41a=g38act; g38act=function(a,b){ var s=sw41();
  if(a==='lowkey'){ s.low=s.low?0:1; toast(s.low?'\uD83E\uDD10 開始低調：收入減少、關注度下降變快':'\uD83D\uDD0A 恢復正常活動'); g38Save(); g38render(); return; }
  if(a==='mole'){ if(!payAny(500000,'私下查內鬼')) return; var found=rnOk('crew').filter(function(n){ return n.inf; }); found.forEach(function(n){ n.known=1; }); toast(found.length?'\uD83D\uDC00 查到了！'+found.map(function(n){ return n.nm; }).join('、')+' 是警方線人（到關係網處理）':'✅ 幹部裡沒有內鬼'); g38Save(); g38render(); return; }
  return _g38act41a(a,b); };
var _gTick41a=gTick; gTick=function(){ var s=sw41(); if(s.low&&gang()){ var b=G38.dirty; _gTick41a(); var got=G38.dirty-b; if(got>0) Economy.withdraw('black',Math.round(got*0.4),'低調收斂少收的錢',null,'black'); return; } _gTick41a(); };
/* HUD：收網時顯示；蒐證／監聽只有知道的時候才顯示 */
var _hud41=g38hud; g38hud=function(){ _hud41(); var s=sweepS(), el=$('.bkg-g38hud'); if(!el||!gameOn()) return; if(s.ph&&s.ph!=='net'&&s.know&&el.innerHTML.indexOf('專案')<0){ el.innerHTML=(el.innerHTML?el.innerHTML+'<br>':'')+'\uD83D\uDD75 '+escHTML(s.name)+' '+({intel:'蒐證中',wire:'監聽中'}[s.ph])+'（證據 '+Math.round(s.ev)+'）'; el.style.display='block'; } };

/* ================= v41 城市破損修復：爆炸等破壞會記錄下來；工務局會慢慢修；你親手修好可以領修繕費；破損多會發包「災後修復工程」 ================= */
function DMG(){ var o=G38.dmg41; if(!o||o.seed!==S.seed) o=G38.dmg41={seed:S.seed,v:[],p:[],paid:0,crew:0}; return o; }
var _explode41=explode; explode=function(x,y,z,R,opt){ var snapV=[], snapP=[];
  try{ if(townAt(Math.floor(x/VS),Math.floor(z/VS))||townAt(Math.floor((x+R)/VS),Math.floor(z/VS))||townAt(Math.floor((x-R)/VS),Math.floor(z/VS))){ var vx0=Math.floor((x-R)/VS), vx1=Math.floor((x+R)/VS), vz0=Math.floor((z-R)/VS), vz1=Math.floor((z+R)/VS), vy0=Math.max(0,Math.floor((y-R*0.8)/VH)), vy1=Math.min(WH-1,Math.floor((y+R)/VH));
    for(var vx=vx0;vx<=vx1;vx++) for(var vz=vz0;vz<=vz1;vz++){ var tw=townAt(vx,vz); if(!tw||tw.d>0) continue; for(var vy=vy0;vy<=vy1;vy++){ var t=getVoxel(vx,vy,vz); if(t&&t!==BEDROCK&&t!==6) snapV.push([vx,vy,vz,t,tw.c.name]); } }
    pieces.forEach(function(p){ var d=DEF[p.t]; if(!d||d.seat||d.bomb) return; var dm=dims(d,p.r), px=p.x+dm[0]/2, pz=p.z+dm[1]/2; if(Math.hypot(px-x,(p.y+d.h/2)*PH-y,pz-z)<R*1.2){ var tw2=townAt(Math.floor(px/VS),Math.floor(pz/VS)); if(tw2&&tw2.d===0) snapP.push([p.id,{t:p.t,x:p.x,y:p.y,z:p.z,r:p.r,c:p.c,m:p.m},tw2.c.name]); } }); } }catch(e){ bkgErr(e,'dmg snap'); }
  var r=_explode41(x,y,z,R,opt);
  try{ if(snapV.length||snapP.length){ var D=DMG(), now=G38.clock, add=0; snapV.forEach(function(q){ if(!getVoxel(q[0],q[1],q[2])&&D.v.length<6000){ D.v.push([q[0],q[1],q[2],q[3],q[4],now]); add++; } }); snapP.forEach(function(q){ if(!pieces.has(q[0])&&D.p.length<800){ D.p.push({o:q[1],town:q[2],t0:now}); add++; } }); if(add) dmgTender41(); } }catch(e){ bkgErr(e,'dmg rec'); }
  return r; };
/* 修好一處：方塊放回原本的種類；積木放回原位（被碎片擋住就先清掉碎片） */
function dmgFixV(q){ if(getVoxel(q[0],q[1],q[2])) return true; setVoxel(q[0],q[1],q[2],q[3]); return true; }
function dmgFixP(e){ var o=e.o, d=DEF[o.t]; if(!d) return true; var n={t:o.t,x:o.x,y:o.y,z:o.z,r:o.r,c:o.c,m:o.m}; if(addPiece(n,true)) return true;
  var dm=dims(d,o.r), rm=[]; pieces.forEach(function(q){ var dq=DEF[q.t]; if(!dq||dq.seat) return; var dm2=dims(dq,q.r); if(q.x<o.x+dm[0]&&q.x+dm2[0]>o.x&&q.z<o.z+dm[1]&&q.z+dm2[1]>o.z&&q.y<o.y+d.h&&q.y+dq.h>o.y) rm.push(q.id); }); if(rm.length>6) return false; rm.forEach(function(id){ removePiece(id,true); }); return !!addPiece(n,true); }
function dmgNear41(P,R){ var D=DMG(), vs=[], ps=[]; D.v.forEach(function(q,i){ var d=Math.hypot(q[0]*VS+1-P.x,q[2]*VS+1-P.z); if(d<R) vs.push([d,i]); }); D.p.forEach(function(e,i){ var d=Math.hypot(e.o.x-P.x,e.o.z-P.z); if(d<R) ps.push([d,i]); }); vs.sort(function(a,b){ return a[0]-b[0]; }); ps.sort(function(a,b){ return a[0]-b[0]; }); return {v:vs,p:ps}; }
function dmgTownCount(town){ var D=DMG(), n=0; D.v.forEach(function(q){ if(q[4]===town) n++; }); D.p.forEach(function(e){ if(e.town===town) n+=5; }); return n; }
function dmgPay41(town,v,why){ var r=Economy.createTransaction({from:'city:'+town,to:'player',amt:v,reason:why,cat:'job',ref:'dmg:'+G38.clock+':'+Math.random()}); if(!r.ok) Economy.createTransaction({from:'world',to:'player',amt:v,reason:why+'（中央災後補助）',cat:'job',ref:'dmgw:'+G38.clock+':'+Math.random()}); }
var DMGV41=3000, DMGP41=20000;
/* 玩家：一鍵修繕附近 12 處（親手施工，城市付修繕費） */
function dmgFixNear41(){ var P=PP(), N=dmgNear41(P,30), D=DMG(), done=0, pay=0, town='', rmV=[], rmP=[];
  if(!N.v.length&&!N.p.length){ toast('附近 30 公尺內沒有市政破損'); return; }
  N.p.slice(0,3).forEach(function(x){ var e=D.p[x[1]]; if(dmgFixP(e)){ rmP.push(x[1]); pay+=DMGP41; done++; town=e.town; } });
  N.v.slice(0,12-done).forEach(function(x){ var q=D.v[x[1]]; dmgFixV(q); rmV.push(x[1]); pay+=DMGV41; done++; town=q[4]; try{ puff(q[0]*VS+1,q[1]*VH+1.2,q[2]*VS+1,0xffd040,0.5,1); }catch(e){ bkgErr(e,'fixfx'); } });
  D.v=D.v.filter(function(q,i){ return rmV.indexOf(i)<0; }); D.p=D.p.filter(function(e,i){ return rmP.indexOf(i)<0; });
  if(done){ dmgPay41(town,pay,'市政修繕（'+done+' 處）'); D.paid+=pay; snd('pick'); toast('\uD83D\uDEE0 修好 '+done+' 處，'+town+' 付你修繕費 '+fm(pay)); flushUrgent(); changed(); g38Save(); } }
/* 也會偵測你用一般建造工具自己補回去的格子 */
function dmgSelfCheck41(){ var P=PP(), N=dmgNear41(P,40), D=DMG(), rmV=[], pay=0, town=''; N.v.forEach(function(x){ var q=D.v[x[1]]; if(getVoxel(q[0],q[1],q[2])){ rmV.push(x[1]); pay+=DMGV41; town=q[4]; } }); if(!rmV.length) return; D.v=D.v.filter(function(q,i){ return rmV.indexOf(i)<0; }); dmgPay41(town,pay,'自行修補市政破損（'+rmV.length+' 格）'); D.paid+=pay; toast('\uD83D\uDEE0 你補好了 '+rmV.length+' 格破損，領到 '+fm(pay)); g38Save(); }
/* 工務局：破損 3 分鐘後才開始慢慢修（每 5 秒 3 格），讓你有機會先接修繕工作 */
function dmgCrew41(){ var D=DMG(), P=PP(), now=G38.clock, done=0; for(var i=0;i<D.v.length&&done<3;i++){ var q=D.v[i]; if(now-q[5]<180) continue; if(Math.hypot(q[0]*VS-P.x,q[2]*VS-P.z)>220) continue; dmgFixV(q); D.v.splice(i,1); i--; done++; Economy.createTransaction({from:'city:'+q[4],to:'world',amt:1000,reason:'工務局修繕',cat:'exp',ref:'crew:'+now+':'+i+':'+Math.random()}); }
  if(!done) for(var j=0;j<D.p.length;j++){ var e=D.p[j]; if(now-e.t0<240||Math.hypot(e.o.x-P.x,e.o.z-P.z)>220) continue; if(dmgFixP(e)){ D.p.splice(j,1); done++; } else e.t0=now; break; }
  if(done){ D.crew+=done; flushUrgent(); changed(); } }
/* 破損很多時發包「災後修復工程」 */
TK40.repair={n:'災後修復工程',b:3e7,co:'cons',lv:'city',fx:'把城市破損全部修好'};
function dmgTender41(){ var D=DMG(), towns={}; D.v.forEach(function(q){ towns[q[4]]=(towns[q[4]]||0)+1; }); D.p.forEach(function(e){ towns[e.town]=(towns[e.town]||0)+5; });
  Object.keys(towns).forEach(function(t){ if(towns[t]<250) return; if(tend40().some(function(T){ return T.kind==='repair'&&T.city===t&&(T.st==='open'||T.st==='build'||T.st==='review'); })) return; var T=tendNew40('repair',t,'gov'); T.bud=Math.max(T.bud,Math.round(towns[t]*DMGV41*2.2/10000)*10000); T.floor=Math.round(T.bud*0.92); T.est=Math.round(T.bud*0.8); toast('\uD83D\uDCD1 '+t+' 破損嚴重，公告「'+T.n+'」（預算 '+fm(T.bud)+'）'); }); }
var _tendWork41=tendWork40; tendWork40=function(){ var before={}; tend40().forEach(function(T){ if(T.kind==='repair'&&T.st==='build') before[T.id]=T.prog; }); _tendWork41(); tend40().forEach(function(T){ if(T.kind!=='repair'||before[T.id]===undefined) return; var D=DMG(), step=T.prog-before[T.id], tot=dmgTownCount(T.city), n=T.st==='done'?1e9:Math.ceil(tot*step/Math.max(1,100-before[T.id]));
    var fixed=0; D.v=D.v.filter(function(q){ if(fixed<n&&q[4]===T.city){ dmgFixV(q); fixed++; return false; } return true; }); D.p=D.p.filter(function(e){ if(fixed<n&&e.town===T.city&&dmgFixP(e)){ fixed+=5; return false; } return true; }); if(fixed){ flushUrgent(); changed(); } }); };
/* 破損位置用黃色線框標出來 */
var DMGFX41={g:null,t:0};
function dmgFx41(){ var D=DMG(), P=PP(); if(!DMGFX41.g){ DMGFX41.g=new T.Group(); scene.add(DMGFX41.g); DMGFX41.geo=new T.EdgesGeometry(new T.BoxGeometry(VS*0.98,VH*0.98,VS*0.98)); DMGFX41.mat=new T.LineBasicMaterial({color:0xffc040,transparent:true,opacity:0.85}); }
  var G=DMGFX41.g; while(G.children.length) G.remove(G.children[0]); if(!gameOn()||SP40.on) return; var N=dmgNear41(P,45), shown=0;
  N.v.slice(0,160).forEach(function(x){ var q=D.v[x[1]], l=new T.LineSegments(DMGFX41.geo,DMGFX41.mat); l.position.set(q[0]*VS+1,q[1]*VH+VH/2,q[2]*VS+1); G.add(l); shown++; });
  var el=$('.bkg-dmg41'); if(!el){ el=document.createElement('button'); el.className='bkg-dmg41'; el.style.cssText='position:absolute;left:50%;bottom:150px;transform:translateX(-50%);z-index:26;display:none;padding:9px 14px;border-radius:12px;border:2px solid #ffc040;background:rgba(40,28,6,.86);color:#ffe2a0;font:bold 13px sans-serif'; el.addEventListener('click',function(e){ e.stopPropagation(); dmgFixNear41(); }); root.appendChild(el); }
  var n=N.v.length+N.p.length; if(n&&!S.driving){ el.style.display='block'; el.textContent='\uD83D\uDEE0 附近有 '+n+' 處市政破損（黃框）：點我修 12 處，每格 '+fm(DMGV41)+'、每件設施 '+fm(DMGP41); } else el.style.display='none'; }
var DMGT41=0, DMGT41b=0; var _wu41b=workUpdate; workUpdate=function(dt){ _wu41b(dt); if(!gameOn()) return; DMGT41+=dt; DMGT41b+=dt; if(DMGT41>=1){ DMGT41=0; try{ dmgFx41(); }catch(e){ bkgErr(e,'dmgfx'); } } if(DMGT41b>=5){ DMGT41b=0; try{ dmgSelfCheck41(); dmgCrew41(); }catch(e){ bkgErr(e,'dmgcrew'); } } };
var _govV41=G38V.gov; G38V.gov=function(){ var h=_govV41(), D=DMG(), towns={}; D.v.forEach(function(q){ towns[q[4]]=(towns[q[4]]||0)+1; }); D.p.forEach(function(e){ towns[e.town]=(towns[e.town]||0)+1; }); var k=Object.keys(towns);
  return h+'<h4>\uD83D\uDEE0 市政破損與修繕</h4><div class="rw">'+(k.length?k.map(function(t){ return t+'：'+towns[t]+' 處待修'; }).join('　'):'目前沒有破損')+'<br><small>爆炸、戰車、外星人造成的破損會用黃框標出來。工務局 3 分鐘後才會開始慢慢修；你親手修（按畫面上的「\uD83D\uDEE0」按鈕，或自己用方塊補回去）每格 '+fm(DMGV41)+'、每件設施 '+fm(DMGP41)+'。破損超過 250 處會發包「災後修復工程」給營造公司。你總共領了 '+fm(D.paid)+'，工務局修了 '+D.crew+' 處。</small></div>'; };

/* ================= v41 豪車重新建模：平滑曲面車身（逐段放樣）、輪拱、玻璃車艙、多輻輪框、LED 燈條 ================= */
function lerpTab41(tab,z){ if(z<=tab[0][0]) return tab[0][1]; for(var i=1;i<tab.length;i++){ if(z<=tab[i][0]){ var a=tab[i-1], b=tab[i], t=(z-a[0])/(b[0]-a[0]); t=t*t*(3-2*t); return a[1]+(b[1]-a[1])*t; } } return tab[tab.length-1][1]; }
/* 放樣：每個斷面是超橢圓（圓角矩形），tw＝頂部寬度比例（車頂內縮） */
function loft41(secs,ring,e,tw){ var pos=[], idx=[], N=ring, n=secs.length;
  secs.forEach(function(S_){ var yc=(S_.yb+S_.yt)/2, h=(S_.yt-S_.yb)/2; for(var k=0;k<N;k++){ var th=k/N*Math.PI*2, c=Math.cos(th), s=Math.sin(th), px=S_.w*Math.sign(c)*Math.pow(Math.abs(c),2/e), py=h*Math.sign(s)*Math.pow(Math.abs(s),2/e); if(s>0&&tw) px*=1+(tw-1)*Math.pow(s,1.6); pos.push(px,yc+py,S_.z); } });
  for(var i=0;i<n-1;i++) for(var k2=0;k2<N;k2++){ var a=i*N+k2, b=i*N+(k2+1)%N, c2=(i+1)*N+k2, d=(i+1)*N+(k2+1)%N; idx.push(a,b,c2,b,d,c2); }
  [0,n-1].forEach(function(si,j){ var S_=secs[si], ci=pos.length/3; pos.push(0,(S_.yb+S_.yt)/2,S_.z); for(var k3=0;k3<N;k3++){ var a2=si*N+k3, b2=si*N+(k3+1)%N; if(j===0) idx.push(ci,a2,b2); else idx.push(ci,b2,a2); } });
  var g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
/* 車身：側面輪廓 top、平面寬度 plan、輪拱自動挖出（下緣在輪子上方拱起，葉子板順勢鼓起） */
function carBody41(o){ var secs=[], st=o.step||0.22, z0=o.L[0], z1=o.L[1];
  for(var z=z0;z<=z1+1e-6;z+=st){ var yt=lerpTab41(o.top,z), w=lerpTab41(o.plan,z), yb=o.bot;
    (o.wheels||[]).forEach(function(W){ var dz=z-W[0], ar=W[1]+0.16; if(Math.abs(dz)<ar){ var arch=W[1]+Math.sqrt(ar*ar-dz*dz)*0.95; yb=Math.max(yb,arch); yt=Math.max(yt,arch+(o.fender||0.2)); } });
    var endK=Math.min(1,Math.min(z-z0,z1-z)/0.35), shrink=0.82+0.18*Math.sqrt(Math.max(0,endK)); secs.push({z:z,yb:yb+(1-shrink)*0.25,yt:yt-(1-shrink)*0.2,w:w*shrink}); }
  return loft41(secs,22,o.e||3.2,o.tw||0); }
function glass41(o){ var secs=[]; for(var z=o.L[0];z<=o.L[1]+1e-6;z+=0.2){ secs.push({z:z,yb:lerpTab41(o.base,z),yt:lerpTab41(o.top,z),w:lerpTab41(o.plan,z)}); } return loft41(secs,18,o.e||2.6,o.tw||0.72); }
/* 輪子：輪胎＋電鍍輪框＋5 輻＋中心蓋；煞車卡鉗另外放在車身（紅色、不跟著轉） */
function wheels41(sp,p,list,r,wd,cal){ list.forEach(function(a){ var sx=a[0]<0?-1:1, d=[[cylX(r,wd,26,a[0],r,a[1]),1],[cylX(r*0.7,wd+0.03,26,a[0],r,a[1]),4],[cylX(r*0.56,wd+0.05,20,a[0],r,a[1]),1]];
  for(var k=0;k<5;k++){ var g=new T.BoxGeometry(wd+0.07,r*1.18,0.11); g.rotateX(k*Math.PI*2/5); g.translate(a[0],r,a[1]); d.push([g,4]); } d.push([cylX(r*0.16,wd+0.09,12,a[0],r,a[1]),4]);
  sp.push({parts:d,c:[a[0],r,a[1]],axis:'x',kind:'wheel',steer:!!a[2]}); }); }
function mirror41(p,x,y,z,s){ var g=new T.SphereGeometry(0.16,10,8); g.scale(1.6,1,1); g.translate(x+s*0.22,y,z); p.push([g,0]); p.push([bx(0.18,0.05,0.08,x+s*0.08,y-0.05,z),1]); }
function lights41(p,o){ [-1,1].forEach(function(s){ var hl=new T.BoxGeometry(o.hw,0.09,0.12); hl.rotateY(-s*0.25); hl.translate(s*o.hx,o.hy,o.hz); p.push([hl,5]); var d=new T.BoxGeometry(o.hw*0.7,0.05,0.1); d.rotateY(-s*0.25); d.translate(s*o.hx,o.hy-0.14,o.hz-0.04); p.push([d,5]); });
  p.push([bx(o.tw,0.08,0.06,0,o.ty,o.tz),6]); [-1,1].forEach(function(s){ p.push([bx(0.5,0.16,0.07,s*(o.tw/2-0.2),o.ty-0.02,o.tz+0.005),6]); }); }
/* ---- 超級跑車：低趴楔形、玻璃座艙、尾翼、四出排氣 ---- */
DEF.SUPERCAR.build=function(){ var p=[], sp=[], W=[[-1.66,2.85,1],[1.66,2.85,1],[-1.68,-2.75,0],[1.68,-2.75,0]];
  p.push([carBody41({L:[-4.45,4.45],bot:0.34,e:3.4,fender:0.14,wheels:[[2.85,0.58],[-2.75,0.6]],
    top:[[-4.45,1.0],[-3.6,1.16],[-2.4,1.26],[-1.2,1.2],[0.4,1.02],[1.8,0.98],[3.4,0.86],[4.45,0.58]],plan:[[-4.45,1.62],[-3.6,1.9],[-2.6,1.95],[-0.8,1.86],[1.2,1.84],[2.9,1.9],[4.0,1.78],[4.45,1.5]]}),0]);
  p.push([glass41({L:[-2.3,1.9],base:[[-2.3,1.2],[0,1.12],[1.9,1.0]],top:[[-2.3,1.25],[-1.6,1.62],[-0.5,1.76],[0.6,1.66],[1.9,1.04]],plan:[[-2.3,1.0],[-1.2,1.36],[0.4,1.38],[1.9,1.2]],tw:0.68}),3]);
  p.push([bx(3.6,0.07,0.55,0,1.62,-4.05),1]); [-1,1].forEach(function(s){ p.push([bx(0.08,0.36,0.3,s*1.25,1.42,-4.0),1]); p.push([cylZ(0.09,0.3,10,s*0.35,0.45,-4.4),4]); p.push([cylZ(0.09,0.3,10,s*0.6,0.45,-4.4),4]); mirror41(p,s*1.62,1.22,1.55,s);
    p.push([bx(0.06,0.32,1.1,s*1.92,0.82,-1.4),1]); });
  p.push([bx(2.6,0.12,0.25,0,0.42,4.3),1]); p.push([bx(3.2,0.06,0.5,0,0.36,4.2),1]); p.push([bx(2.0,0.2,0.1,0,0.62,-4.43),1]);
  lights41(p,{hw:0.62,hx:1.1,hy:0.66,hz:4.02,tw:3.0,ty:1.0,tz:-4.43}); wheels41(sp,p,W,0.58,0.42,1); return {parts:p,spins:sp}; };
/* ---- 頂級豪華房車：長車頭、直瀑水箱罩、鍍鉻窗框、立標 ---- */
DEF.LUXSEDAN.build=function(){ var p=[], sp=[], W=[[-1.7,3.25,1],[1.7,3.25,1],[-1.7,-3.0,0],[1.7,-3.0,0]];
  p.push([carBody41({L:[-4.95,4.95],bot:0.42,e:3.6,fender:0.12,wheels:[[3.25,0.6],[-3.0,0.6]],top:[[-4.95,1.34],[-4.0,1.48],[-2.6,1.5],[1.4,1.46],[3.4,1.38],[4.95,1.2]],plan:[[-4.95,1.74],[-4.2,1.92],[0,1.96],[4.2,1.92],[4.95,1.72]]}),0]);
  p.push([glass41({L:[-2.9,1.6],base:[[-2.9,1.46],[1.6,1.44]],top:[[-2.9,1.5],[-2.2,2.18],[-0.4,2.32],[0.8,2.22],[1.6,1.5]],plan:[[-2.9,1.52],[-1.6,1.66],[0.6,1.66],[1.6,1.6]],tw:0.78}),3]);
  p.push([bx(1.56,0.06,3.3,0,2.33,-0.55),0]); [-1,1].forEach(function(s){ p.push([bx(0.05,0.05,4.2,s*1.7,1.47,-0.65),4]); p.push([bx(0.04,0.05,9.2,s*1.97,1.0,0),4]); mirror41(p,s*1.78,1.62,1.35,s); p.push([bx(0.04,0.6,0.04,s*1.96,1.0,-0.4),1]); });
  p.push([bx(1.15,0.62,0.1,0,1.0,4.93),4]); for(var i=0;i<8;i++) p.push([bx(0.05,0.56,0.06,-0.5+i*0.143,1.0,4.97),1]); p.push([bx(0.06,0.32,0.06,0,1.56,4.6),4]); p.push([sph(0.1,0,1.75,4.6,8,6),4]);
  p.push([bx(3.4,0.12,0.1,0,0.55,4.95),4]); p.push([bx(3.4,0.12,0.1,0,0.6,-4.95),4]); [-1,1].forEach(function(s){ p.push([cylZ(0.08,0.2,10,s*1.1,0.5,-4.95),4]); });
  lights41(p,{hw:0.62,hx:1.32,hy:1.12,hz:4.78,tw:3.2,ty:1.28,tz:-4.94}); wheels41(sp,p,W,0.6,0.38,0); return {parts:p,spins:sp}; };
/* ---- 豪華休旅：高車身、車頂行李架、塑料護板、大尺寸輪框 ---- */
DEF.LUXSUV.build=function(){ var p=[], sp=[], W=[[-1.72,3.15,1],[1.72,3.15,1],[-1.72,-3.05,0],[1.72,-3.05,0]];
  p.push([carBody41({L:[-4.95,4.95],bot:0.62,e:4.2,fender:0.16,wheels:[[3.15,0.72],[-3.05,0.72]],top:[[-4.95,1.95],[-3.8,2.05],[2.0,2.0],[3.6,1.86],[4.95,1.6]],plan:[[-4.95,1.8],[-4.3,1.96],[4.3,1.96],[4.95,1.78]]}),0]);
  p.push([glass41({L:[-4.6,2.3],base:[[-4.6,1.98],[2.3,1.96]],top:[[-4.6,2.86],[-3.2,3.06],[1.2,3.04],[2.3,2.0]],plan:[[-4.6,1.62],[0,1.72],[2.3,1.66]],tw:0.86,e:3.4}),3]);
  p.push([bx(3.2,0.08,6.0,0,3.07,-1.3),0]); [-1,1].forEach(function(s){ p.push([bx(0.1,0.12,5.6,s*1.4,3.2,-1.3),4]); p.push([bx(0.1,0.18,0.1,s*1.4,3.12,1.2),4]); p.push([bx(0.1,0.18,0.1,s*1.4,3.12,-3.8),4]);
    p.push([bx(0.06,0.3,9.2,s*1.98,0.85,0),1]); p.push([bx(0.06,0.06,9.0,s*1.99,1.5,0),4]); mirror41(p,s*1.82,2.1,1.9,s); p.push([bx(0.16,0.08,2.2,s*2.0,0.66,0.05),2]); });
  p.push([bx(1.9,0.8,0.1,0,1.35,4.94),1]); for(var i=0;i<5;i++) p.push([bx(1.8,0.05,0.06,0,1.05+i*0.15,4.98),4]); p.push([bx(3.4,0.35,0.15,0,0.75,4.95),1]); p.push([bx(3.4,0.35,0.15,0,0.85,-4.95),1]); p.push([bx(1.6,0.06,0.12,0,0.72,-5.02),4]);
  lights41(p,{hw:0.75,hx:1.3,hy:1.72,hz:4.85,tw:3.5,ty:1.9,tz:-4.95}); wheels41(sp,p,W,0.72,0.5,0); return {parts:p,spins:sp}; };
/* ---- 加長禮車：超長車身、六門、車頂天窗、雙色車身 ---- */
DEF.LIMO.build=function(){ var p=[], sp=[], W=[[-1.7,6.2,1],[1.7,6.2,1],[-1.7,-6.0,0],[1.7,-6.0,0]];
  p.push([carBody41({L:[-7.95,7.95],bot:0.42,e:3.6,fender:0.12,wheels:[[6.2,0.6],[-6.0,0.6]],top:[[-7.95,1.32],[-7.0,1.46],[6.2,1.46],[7.95,1.2]],plan:[[-7.95,1.72],[-7.2,1.94],[7.2,1.94],[7.95,1.72]]}),0]);
  p.push([glass41({L:[-6.0,4.6],base:[[-6.0,1.46],[4.6,1.44]],top:[[-6.0,1.5],[-5.4,2.2],[3.6,2.26],[4.6,1.5]],plan:[[-6.0,1.5],[-4.8,1.66],[3.6,1.66],[4.6,1.6]],tw:0.82}),3]);
  p.push([bx(1.62,0.06,8.6,0,2.27,-0.7),1]); p.push([bx(1.0,0.07,1.6,0,2.31,-2.0),3]); p.push([bx(1.0,0.07,1.6,0,2.31,1.2),3]);
  [-1,1].forEach(function(s){ p.push([bx(0.04,0.06,10.2,s*1.71,1.47,-0.7),4]); p.push([bx(0.04,0.05,15.2,s*1.96,1.0,0),4]); [-3.6,-0.6,2.4].forEach(function(z){ p.push([bx(0.03,0.62,0.04,s*1.96,1.02,z),1]); }); mirror41(p,s*1.78,1.62,4.4,s); });
  p.push([bx(1.15,0.62,0.1,0,1.0,7.93),4]); for(var i=0;i<8;i++) p.push([bx(0.05,0.56,0.06,-0.5+i*0.143,1.0,7.97),1]); p.push([sph(0.1,0,1.72,7.6,8,6),4]);
  lights41(p,{hw:0.62,hx:1.32,hy:1.12,hz:7.78,tw:3.2,ty:1.25,tz:-7.94}); wheels41(sp,p,W,0.6,0.38,0); return {parts:p,spins:sp}; };
/* ---- 大型重機：流線整流罩、油箱、單臂、雙出排氣 ---- */
DEF.SPORTBIKE.build=function(){ var p=[], sp=[];
  [[1.42,1],[-1.42,0]].forEach(function(a){ var d=[[cylX(0.5,0.26,26,0,0.5,a[0]),1],[cylX(0.36,0.28,24,0,0.5,a[0]),4]]; for(var k=0;k<3;k++){ var g=new T.BoxGeometry(0.3,0.66,0.07); g.rotateX(k*Math.PI*2/3); g.translate(0,0.5,a[0]); d.push([g,4]); } sp.push({parts:d,c:[0,0.5,a[0]],axis:'x',kind:'wheel',steer:!!a[1]}); });
  var body=loft41([{z:-1.6,yb:1.05,yt:1.2,w:0.12},{z:-1.1,yb:0.95,yt:1.32,w:0.22},{z:-0.4,yb:0.7,yt:1.42,w:0.3},{z:0.3,yb:0.6,yt:1.6,w:0.34},{z:0.9,yb:0.7,yt:1.72,w:0.32},{z:1.35,yb:0.95,yt:1.6,w:0.24},{z:1.6,yb:1.15,yt:1.4,w:0.14}],18,2.8,0.8); p.push([body,0]);
  p.push([bx(0.4,0.1,0.7,0,1.47,-0.65),1]); var sc=new T.BoxGeometry(0.5,0.05,0.45); sc.rotateX(-0.9); sc.translate(0,1.86,1.25); p.push([sc,3]); p.push([bx(0.06,0.06,1.4,0.2,0.62,-0.75),2]); p.push([cylZ(0.07,0.9,10,0.22,0.72,-1.1),4]); p.push([cylZ(0.07,0.9,10,-0.22,0.72,-1.1),4]);
  p.push([beam([0,1.2,1.35],[0,0.55,1.42],0.08,0.08),4]); p.push([bx(0.8,0.05,0.05,0,1.68,0.95),1]); p.push([bx(0.22,0.07,0.06,0,1.4,1.6),5]); p.push([bx(0.22,0.06,0.05,0,1.22,-1.62),6]);
  return {parts:p,spins:sp}; };
/* ================= v41 豪宅外觀升級：前院草皮、步道、樹籬、庭園燈、泳池（別墅）、柱廊＋四坡屋頂＋噴水池（莊園）、金邊帷幕＋屋頂花園＋直升機坪（摩天） ================= */
function houseExterior41(h){ var B=h.box; if(!B) return; var Pl=hPlan40(h), W=B.W, D=B.D, vx=B.vx, vz=B.vz, gy=B.gy, mid=Math.floor(W/2), ux=vx*VS, uz=vz*VS, top=gy+B.F*4, ids=[];
  function sv(i,y,j,t){ setVoxel(vx+i,y,vz+j,t); }
  function put(t,x,z,y,r){ var o={t:t,x:ux+x,y:y===undefined?(gy+1)*VPL:y,z:uz+z,r:r||0,c:DEF[t].dc||0,m:0}; if(addPiece(o,true)) ids.push(o.id); }
  for(var i=-1;i<=W;i++) for(var j=-9;j<0;j++){ var X=vx+i, Z=vz+j, sy=surfaceY(X,Z); for(var y=gy+1;y<=Math.max(sy,gy)+8;y++) if(getVoxel(X,y,Z)) setVoxel(X,y,Z,0); for(var y2=Math.min(sy,gy)+1;y2<gy;y2++) setVoxel(X,y2,Z,2); sv(i,gy,j,1); }
  for(var j2=-9;j2<0;j2++){ sv(mid-1,gy,j2,48); sv(mid,gy,j2,48); }
  for(var i2=-1;i2<=W;i2++){ if(i2<mid-1||i2>mid) sv(i2,gy+1,-9,6); } for(var j3=-9;j3<0;j3++){ sv(-1,gy+1,j3,6); sv(W,gy+1,j3,6); }
  put('LAMP',(mid-2)*VS,-8*VS+1); put('LAMP',(mid+1)*VS+1,-8*VS+1); put('LAMP',(mid-2)*VS,-3*VS); put('LAMP',(mid+1)*VS+1,-3*VS);
  if(h.k==='villa'){ for(var pi=mid+2;pi<=W-2;pi++) for(var pj=-7;pj<=-3;pj++){ var edge=pi===mid+2||pi===W-2||pj===-7||pj===-3; sv(pi,gy,pj,edge?71:70); }
    put('PALM',1*VS,-8*VS); put('PALM',(mid-4)*VS,-5*VS); put('FLOWERBED',2*VS,-3*VS);
    for(var bi=-1;bi<=W;bi++){ sv(bi,gy+4,-1,74); sv(bi,gy+4,-2,74); sv(bi,gy+5,-2,13); } sv(-1,gy+5,-1,13); sv(W,gy+5,-1,13);
    for(var ei=-1;ei<=W;ei++){ sv(ei,top,-2,74); sv(ei,top,-1,74); } for(var bk=0;bk<W;bk++) sv(bk,gy+5,-1,0); }
  if(h.k==='manor'){ put('FOUNTAIN',(mid-6)*VS,-7*VS); put('FOUNTAIN',(mid+3)*VS,-7*VS); put('TREE',0,-8*VS); put('TREE',(W-2)*VS,-8*VS); put('FLOWERBED',(mid-4)*VS,-3*VS); put('FLOWERBED',(mid+2)*VS,-3*VS);
    for(var ci=0;ci<W;ci+=3){ if(ci===mid-1||ci===mid) continue; for(var cy=1;cy<=3;cy++) sv(ci,gy+cy,-2,71); } for(var pi2=-1;pi2<=W;pi2++) for(var pj2=-3;pj2<0;pj2++) sv(pi2,gy+4,pj2,36);
    for(var L=1;L<=4;L++) for(var ri=-1+L;ri<=W-L;ri++) for(var rj=-1+L;rj<=D-L;rj++){ if(ri===-1+L||ri===W-L||rj===-1+L||rj===D-L) sv(ri,top+L,rj,17); } }
  if(h.k==='tower'){ for(var ti=-1;ti<=W;ti++) for(var tj=-1;tj<=D;tj++){ if(ti>=0&&ti<W&&tj>=0&&tj<D) sv(ti,top,tj,1); } put('HELIPAD40',(mid-3)*VS,2*VS,(top+1)*VPL); put('PALM',1*VS,(D-3)*VS,(top+1)*VPL); put('PALM',(W-3)*VS,(D-3)*VS,(top+1)*VPL);
    for(var gi=0;gi<W;gi++){ sv(gi,top+1,0,13); sv(gi,top+1,D-1,13); } for(var gj=0;gj<D;gj++){ sv(0,top+1,gj,13); sv(W-1,top+1,gj,13); } put('PALM',1*VS,-8*VS); put('PALM',(W-3)*VS,-8*VS); }
  h.ext=ids.length; flushUrgent(); changed(); }
var _houseRaise41=houseRaise40; houseRaise40=function(h,spot){ var f=_houseRaise41(h,spot); try{ houseExterior41(h); }catch(e){ bkgErr(e,'house ext'); } return f; };
ACC.tint41=SM({color:0x16202b,roughness:0.12,metalness:0.55,transparent:true,opacity:0.88});
['SUPERCAR','LUXSEDAN','LUXSUV','LIMO','SPORTBIKE'].forEach(function(k){ var d=DEF[k]; if(!d||!d.acc) return; d.acc=d.acc.slice(); d.acc[2]=ACC.tint41; });

/* ================= v41 江湖與黑錢關係網：大哥、幹部、白手套、收黑錢的官員、敵對幫派（虛構人物） ================= */
var SUR41='陳林黃張李王吳劉蔡楊許鄭謝洪郭邱曾廖賴徐周葉蘇莊呂江何蕭羅高潘簡朱鍾彭游詹胡施沈余趙盧梁顏柯翁魏孫戴'.split('');
var GIV41=['志明','建宏','俊傑','家豪','冠宇','承恩','文雄','國華','明德','振興','宗翰','信宏','耀文','金龍','天賜','正雄','永福','清水','坤山','美玲','淑芬','雅婷','秀英','麗華'];
var NICK41=['阿龍','黑狗','小胖','阿凱','刀疤','猴仔','阿彬','老K','大頭','阿忠','瘦皮','阿虎','鐵牛','阿標','白仔','火雞','阿財','金牙','麻吉','阿豹'];
var ROLE41={
  acct:{n:'會計',e:'\uD83E\uDDEE',d:'每天自動把 5% 黑錢做帳洗白（上限 200 萬）',pay:60000},
  muscle:{n:'打手頭',e:'\uD83E\uDD4A',d:'搶地盤、火拼勝率 +15%，被抓的小弟減半',pay:50000},
  casino:{n:'賭場經理',e:'\uD83C\uDFB2',d:'地下賭場收入 +25%',pay:70000},
  lawyer:{n:'律師',e:'⚖',d:'偵查證據累積 -25%，被起訴時刑期較輕',pay:120000},
  glove:{n:'白手套',e:'\uD83E\uDDE4',d:'官員的黑錢經他轉手：官員出事時把你咬出來的機率減半',pay:90000},
  boy:{n:'小弟頭',e:'\uD83D\uDC4A',d:'招小弟便宜一半，掃黑時小弟損失減半',pay:40000}};
var OFF41={
  p1:{n:'派出所所長',tier:1,pay:50000,d:'轄區賭場被抄的機率 -40%'},
  p2:{n:'警察分局長',tier:2,pay:200000,d:'掃黑專案一成立就會通風報信，收網前證據 -15'},
  pros:{n:'地檢署檢察官',tier:2,pay:400000,d:'案件證據累積 -30%，每天可以「壓案」一次'},
  cou:{n:'市議員',tier:3,pay:500000,d:'掃黑專案可以「關說延後」一次；民眾提案通過率 +25%'},
  leg:{n:'立法委員',tier:4,pay:1500000,d:'每個掃黑專案可以「高層關說」一次，有機會讓專案無疾而終'}};
function rnm41(nick){ var used={}; try{ (G38.rn&&G38.rn.nodes||[]).forEach(function(n){ used[n.nm.split('（')[0]]=1; }); }catch(e){ bkgErr(e,'rnm41'); } for(var t=0;t<30;t++){ var s=SUR41[Math.floor(Math.random()*SUR41.length)], nm=nick?NICK41[Math.floor(Math.random()*NICK41.length)]:s+GIV41[Math.floor(Math.random()*GIV41.length)]; if(!used[nm]) return nick?nm+'（'+s+'某）':nm; } return nick?'阿'+SUR41[Math.floor(Math.random()*SUR41.length)]:'某某'; }
/* 你升上去之後，比你低或同級的大哥退居幕後；需要時補上新的上級 */
function rnSync(){ var g=gang(); if(!g) return; rnOk('boss').forEach(function(b){ if(b.lv<=g.r){ b.st='gone'; toast('\uD83D\uDC09 你的地位已經和 '+b.nm+' 平起平坐，他不再管你'); } });
  var bs=rnOk('boss'); if(g.r<GANG39.length-1&&!bs.some(function(b){ return b.lv===g.r+1||(b.role==='big'); })) rnAdd({f:'boss',nm:rnm41(true),role:'big',rk:GANG39[Math.min(GANG39.length-1,g.r+1)].n,lv:Math.min(GANG39.length-1,g.r+1),gnm:g.nm,loy:50,greed:0.15,info:'你的直屬上級，抽你江湖收入的 15%'});
  if(g.r<5&&!rnOk('boss').some(function(b){ return b.role==='top'; })) rnAdd({f:'boss',nm:rnm41(false),role:'top',rk:'幫主',lv:5,gnm:g.nm,loy:50,greed:0.05,info:'幫主，平常不直接管你，但你搶位要過他這關'}); }
var _gJh41=gJh; gJh=function(n){ var g=gang(), r0=g?g.r:0; _gJh41(n); try{ if(g&&g.r!==r0&&RN().nodes.length) rnSync(); }catch(e){ bkgErr(e,'rnSync'); } };
function RN(){ var o=G38.rn; if(!o||typeof o!=='object') o=G38.rn={nodes:[],seq:1,sel:null,stopTrib:0,tribT:0,ev:0,evT:0}; if(!Array.isArray(o.nodes)) o.nodes=[]; return o; }
function rnAdd(n){ var R=RN(); n.id='n'+(R.seq++); n.st=n.st||'ok'; n.loy=n.loy===undefined?55:n.loy; n.risk=n.risk||0; n.miss=0; R.nodes.push(n); return n; }
function rnAll(f){ return RN().nodes.filter(function(n){ return (!f||n.f===f)&&n.st!=='gone'; }); }
function rnOk(f){ return rnAll(f).filter(function(n){ return n.st==='ok'; }); }
function rnRole(r){ return rnOk('crew').filter(function(n){ return n.role===r; })[0]||null; }
function rnHasOff(k){ return rnOk('off').filter(function(n){ return n.role===k&&n.loy>=40; })[0]||null; }
function rnGet(id){ return RN().nodes.filter(function(n){ return n.id===id; })[0]||null; }
/* 第一次上道：建立大哥、幫主、一個小弟頭、兩個敵對幫派 */
function rnInit(){ var g=gang(), R=RN(); if(!g||R.nodes.length) return; var gn=g.nm;
  if(g.r<GANG39.length-1) rnAdd({f:'boss',nm:rnm41(true),role:'big',rk:GANG39[Math.min(GANG39.length-1,g.r+1)].n,lv:Math.min(GANG39.length-1,g.r+1),gnm:gn,loy:60,greed:0.15,info:'你的直屬大哥，抽你江湖收入的 15%'});
  if(g.r<5) rnAdd({f:'boss',nm:rnm41(false),role:'top',rk:'幫主',lv:5,gnm:gn,loy:50,greed:0.05,info:'幫主，平常不直接管你，但你搶位要過他這關'});
  rnAdd({f:'crew',nm:rnm41(true),role:'boy',loy:60,pay:ROLE41.boy.pay});
  rnSync();
  GNAMES39.filter(function(x){ return x!==gn; }).slice(0,2).forEach(function(x){ rnAdd({f:'rival',nm:rnm41(true),role:'rival',gnm:x,loy:30,hos:40,info:x+' 的當家'}); });
  g38log('\uD83D\uDD78 關係網建立：'+rnAll().length+' 個人'); }
/* ---- 每天結算：幹部薪水、官員月費（黑錢）；沒付就掉忠誠／翻臉 ---- */
function rnDay(){ var g=gang(); if(!g) return; rnInit(); rnSync(); var R=RN(), owe=0;
  rnOk().forEach(function(n){ if(!(n.pay>0)||n.f==='boss'||n.f==='rival') return; if(G38.dirty>=n.pay){ Economy.withdraw('black',n.pay,(n.f==='off'?'給 '+OFF41[n.role].n+' 的「月費」':ROLE41[n.role].n+' '+n.nm+' 的薪水'),null,'black'); n.miss=0; n.loy=Math.min(100,n.loy+2); if(n.f==='off') n.risk=Math.min(100,n.risk+(n.via?2:4)); }
    else { n.miss++; n.loy=Math.max(0,n.loy-15); owe+=n.pay; if(n.f==='off'&&n.miss>=2){ n.st='gone'; toast('✂ '+OFF41[n.role].n+' '+n.nm+' 嫌你付不出錢，斷了關係'); g38log('✂ 官員斷線 '+n.nm); } } });
  if(owe) toast('\uD83D\uDCB8 黑錢不夠付關係網的開銷（缺 '+fm(owe)+'），大家開始不滿');
  var acct=rnRole('acct'); if(acct&&G38.dirty>100000){ var v=Math.min(2000000,Math.round(G38.dirty*0.05)); Economy.withdraw('black',v,'會計做帳',null,'wash'); gainClean(Math.round(v*0.9),'會計 '+acct.nm+' 做帳洗白'); acct.risk=Math.min(100,acct.risk+3); }
  rnAll().forEach(function(n){ if(n.st==='ok'&&n.f!=='rival'&&n.risk>60&&Math.random()<0.1*(n.risk/100)) rnFall(n,'被調查局盯上'); });
  var B=rnBoss(); if(B&&R.stopTrib){ B.loy=Math.max(0,B.loy-20); if(B.loy<20) rnBossPunish(B); }
  rnEvent(); g38Save(); }
function rnBoss(){ return rnOk('boss').sort(function(a,b){ return a.lv-b.lv; })[0]||null; }
/* ---- 大哥抽成：江湖收入的 15% 自動上繳 ---- */
var _gTick41=gTick; gTick=function(){ var g=gang(), before=G38.dirty; _gTick41(); if(!g) return; rnInit(); var got=G38.dirty-before; if(got<=0) return;
  var cm=rnRole('casino'); if(cm){ var cl=0; Object.keys(g.casino).forEach(function(t){ cl+=g.casino[t]; }); if(cl){ var bonus=Math.round(cl*40000*(1+g.r*0.6)*0.25); gainDirty(bonus,'賭場經理 '+cm.nm+' 的經營加成'); got+=bonus; } }
  var B=rnBoss(), R=RN(); if(B&&!R.stopTrib){ var t=Math.round(got*0.15); if(t>0&&G38.dirty>=t){ Economy.withdraw('black',t,'上繳大哥 '+B.nm,null,'black'); B.loy=Math.min(100,B.loy+1); R.tribT=(R.tribT||0)+t; } }
  var crewLoy=rnOk('crew'); crewLoy.forEach(function(n){ n.risk=Math.min(100,n.risk+0.6); }); };
function rnBossPunish(B){ var g=gang(); if(!g) return; var r=Math.random(); RN().stopTrib=0;
  if(r<0.4&&g.turf.length){ var t=g.turf.pop(); delete g.casino[t]; toast('\uD83D\uDD2A 大哥 '+B.nm+' 動用家法：收回你在 '+t+' 的地盤'); }
  else if(r<0.75){ var n=Math.min(G38.crew,3+Math.floor(Math.random()*4)); G38.crew-=n; toast('\uD83D\uDD2A 大哥 '+B.nm+' 派人修理你，'+n+' 個小弟被打跑'); }
  else { Economy.withdraw('black',Math.min(G38.dirty,5000000),'被大哥強制「補繳」',null,'black'); toast('\uD83D\uDD2A 大哥 '+B.nm+' 把你的黑錢拿走一大筆'); }
  B.loy=35; g38log('\uD83D\uDD2A 被大哥家法伺候'); }
/* ---- 有人出事：被抓的人可能咬出上下游（連鎖反應） ---- */
function rnFall(n,why){ if(n.st!=='ok') return; n.st='jail'; toast('⛓ '+(n.f==='off'?OFF41[n.role].n:n.f==='crew'?ROLE41[n.role].n:'')+' '+n.nm+' '+why+'被收押'); g38log('⛓ '+n.nm+' 被收押（'+why+'）');
  var lawyer=rnRole('lawyer'), p=(100-n.loy)/100*0.8+(n.f==='off'?0.25:0.1); if(lawyer&&n.f==='crew') p*=0.6;
  if(Math.random()<p){ n.st='flip'; var hitMe=true; if(n.f==='off'&&n.via){ var gl=rnGet(n.via); if(gl&&gl.st==='ok'){ hitMe=Math.random()<0.5; if(Math.random()<0.6) rnFall(gl,'被'+n.nm+'供出'); } }
    if(hitMe){ caseAdd(n.f==='off'?28:18,(n.f==='off'?'行賄公務員（'+n.nm+' 轉為汙點證人）':'組織犯罪（'+n.nm+' 轉為汙點證人）')); heat(12,n.nm+' 供出你'); var s=sweepS(); if(s.ph) s.ev=Math.min(100,(s.ev||0)+20); toast('\uD83D\uDC00 '+n.nm+' 轉當汙點證人，把你供出來了！'); }
    rnOk('off').forEach(function(o){ if(o!==n&&o.via===n.id&&Math.random()<0.5) rnFall(o,'被 '+n.nm+' 咬出'); }); }
  else toast('\uD83E\uDD10 '+n.nm+' 嘴很緊，什麼都沒說'); }
/* ---- 隨機事件：加薪、內鬨、敵對挑釁、官員胃口變大 ---- */
function rnEvent(){ var g=gang(); if(!g||Math.random()<0.45) return; var c=rnOk('crew'), o=rnOk('off'), rv=rnOk('rival'), r=Math.random();
  if(r<0.3&&c.length){ var n=c[Math.floor(Math.random()*c.length)], up=Math.round(n.pay*0.3); choice('\uD83D\uDDE3 '+ROLE41[n.role].n+' '+n.nm+' 來找你',('「老大，最近風險這麼大，薪水是不是該調一下？」（每天多 '+fm(up)+'）'),[{l:'\uD83D\uDCB0 加薪',s:'忠誠 +20',fn:function(){ n.pay+=up; n.loy=Math.min(100,n.loy+20); g38Save(); }},{l:'\uD83D\uDE45 不加',s:'忠誠 -15，可能變成警方線人',fn:function(){ n.loy=Math.max(0,n.loy-15); g38Save(); }}]); }
  else if(r<0.5&&c.length>=2){ var a=c[0], b=c[1]; choice('⚡ 幹部內鬨',a.nm+'（'+ROLE41[a.role].n+'）和 '+b.nm+'（'+ROLE41[b.role].n+'）為了地盤分配吵起來了，你挺誰？',[{l:'挺 '+a.nm,fn:function(){ a.loy=Math.min(100,a.loy+15); b.loy=Math.max(0,b.loy-25); g38Save(); }},{l:'挺 '+b.nm,fn:function(){ b.loy=Math.min(100,b.loy+15); a.loy=Math.max(0,a.loy-25); g38Save(); }},{l:'各打五十大板',fn:function(){ a.loy-=5; b.loy-=5; g38Save(); }}]); }
  else if(r<0.75&&rv.length){ var x=rv[Math.floor(Math.random()*rv.length)]; x.hos=Math.min(100,(x.hos||40)+15); choice('\uD83D\uDD25 '+x.gnm+' 來挑釁','對方當家 '+x.nm+' 的人在你的地盤砸店，道上都在看你怎麼處理。',[{l:'⚔ 帶人討回公道',s:'江湖地位 +，風險 +',fn:function(){ rnWar(x); }},{l:'\uD83C\uDF75 請公親出面談判',s:'花錢了事，敵意下降',fn:function(){ rnTalk(x); }},{l:'忍下來',s:'小弟士氣下降',fn:function(){ c.forEach(function(n){ n.loy-=5; }); g38Save(); }}]); }
  else if(o.length){ var y=o[Math.floor(Math.random()*o.length)], up2=Math.round(y.pay*0.5); choice('\uD83C\uDF7D '+OFF41[y.role].n+' '+y.nm+' 約吃飯','暗示最近「風聲很緊、開銷很大」，月費想多加 '+fm(up2)+'。',[{l:'答應',s:'關係更穩',fn:function(){ y.pay+=up2; y.loy=Math.min(100,y.loy+15); g38Save(); }},{l:'裝傻',s:'關係變差，可能斷線',fn:function(){ y.loy-=20; if(y.loy<15){ y.st='gone'; toast('✂ '+y.nm+' 不再接你電話'); } g38Save(); }}]); } }
function rnWar(x){ var g=gang(), mus=rnRole('muscle'), win=0.4+G38.crew*0.02+g.r*0.05+(mus?0.15:0)-(x.hos||40)/400; gHeat(10,'幫派火拼');
  if(Math.random()<win){ var v=Math.round(rnd38(1e6,4e6)*(1+g.r*0.4)); gainDirty(v,'火拼搶下 '+x.gnm+' 的場子'); gJh(80); x.hos=Math.min(100,x.hos+10); x.loy=Math.max(0,x.loy-20); toast('⚔ 打贏了！搶下 '+x.gnm+' 的場子'); if(x.hos>=90&&Math.random()<0.3){ x.st='gone'; toast('\uD83C\uDFF3 '+x.gnm+' 被你打到解散，地盤併入'); gJh(200); } }
  else { var n=Math.min(G38.crew,2+Math.floor(Math.random()*4)); G38.crew-=n; mus&&!mus._k&&(mus.loy-=5); x.hos=Math.min(100,x.hos+5); toast('\uD83E\uDE78 火拼失利，'+n+' 個小弟掛彩退出'); } g38Save(); }
function rnTalk(x){ var c=Math.round(500000*(1+gang().r*0.5)); if(!payAny(c,'請公親談判的紅包')) return; x.hos=Math.max(0,(x.hos||40)-30); x.loy=Math.min(100,x.loy+15); toast('\uD83C\uDF75 談判桌上把事情壓下來了'); g38Save(); }
/* ---- 動作 ---- */
function rnAct(a,id,arg){ var g=gang(); if(!g){ toast('還沒在道上'); return; } rnInit(); var n=id?rnGet(id):null;
  if(a==='hire'){ var k=arg; if(!ROLE41[k]) return; var slots=1+g.r; if(rnOk('crew').length>=slots){ toast('以你的地位最多帶 '+slots+' 個幹部（升上去才能帶更多）'); return; } if(!payAny(ROLE41[k].pay*5,'延攬幹部的見面禮')) return; var m=rnAdd({f:'crew',nm:rnm41(k!=='lawyer'&&k!=='acct'),role:k,loy:50+Math.round(Math.random()*20),pay:ROLE41[k].pay}); toast('\uD83E\uDD1D '+ROLE41[k].e+' '+m.nm+' 成為你的'+ROLE41[k].n); }
  else if(a==='link'){ var k2=arg, O=OFF41[k2]; if(!O) return; if(rnHasOff(k2)){ toast('已經有'+O.n+'的關係了'); return; } if(O.tier>Math.max(1,g.r-1)){ toast('以你目前的地位搭不上'+O.n+'（要到 '+GANG39[Math.min(6,O.tier+1)].n+'）'); return; } var gl=rnRole('glove'), fee=O.pay*6;
    if(G38.dirty<fee){ toast('要先準備 '+fm(fee)+' 黑錢當見面禮'); return; } Economy.withdraw('black',fee,'搭上'+O.n+'的見面禮',null,'black'); var hon=Math.random();
    if(hon>0.85){ toast('\uD83D\uDEA8 '+O.n+'是清官，當場拒收並移送法辦！'); caseAdd(20,'行賄'+O.n); heat(15,'行賄公務員'); return; }
    var o=rnAdd({f:'off',nm:rnm41(false),role:k2,loy:55,pay:O.pay,via:gl?gl.id:null,town:govTownName(PP().x,PP().z)}); toast('\uD83E\uDD1D 搭上'+O.n+' '+o.nm+(gl?'（透過白手套 '+gl.nm+'）':'（你親自出面，風險較高）')); }
  else if(!n) return;
  else if(a==='gift'){ var c=Math.round((n.pay||200000)*2); if(G38.dirty<c){ toast('黑錢不夠（要 '+fm(c)+'）'); return; } Economy.withdraw('black',c,'送 '+n.nm+' 紅包',null,'black'); n.loy=Math.min(100,n.loy+15); toast('\uD83E\uDDE7 '+n.nm+' 收下了（忠誠 +15）'); }
  else if(a==='fire'){ n.st='gone'; toast('\uD83D\uDEAA '+n.nm+' 離開了'); if(n.loy<30&&Math.random()<0.4){ caseAdd(10,'前幹部 '+n.nm+' 爆料'); toast('\uD83D\uDE20 '+n.nm+' 懷恨在心，跑去爆料'); } }
  else if(a==='purge'){ if(!n.inf||!n.known){ toast('沒有證據證明他是內鬼'); return; } n.st='dead'; gHeat(12,'清理門戶'); var s=sweepS(); if(s.ph) s.ev=Math.max(0,(s.ev||0)-25); rnOk('crew').forEach(function(m){ m.loy=Math.min(100,m.loy+8); }); toast('\uD83D\uDD07 內鬼 '+n.nm+' 「消失」了，專案小組少了一條線（證據 -25）'); }
  else if(a==='feed'){ if(!n.inf||!n.known){ toast('他不是內鬼'); return; } n.feed=1; var s2=sweepS(); if(s2.ph) s2.ev=Math.max(0,(s2.ev||0)-15); toast('\uD83C\uDFAD 透過 '+n.nm+' 放假消息給警方（證據 -15，之後他回報的都是假情報）'); }
  else if(a==='trib'){ var R=RN(); R.stopTrib=R.stopTrib?0:1; toast(R.stopTrib?'✋ 不再上繳大哥（大哥每天忠誠 -20，太低會家法伺候）':'\uD83E\uDD32 恢復上繳'); }
  else if(a==='coup'){ var crew=rnOk('crew'), avg=crew.length?crew.reduce(function(s,m){ return s+m.loy; },0)/crew.length:0, p=0.15+avg/250+G38.crew*0.01-n.loy/200+(rnRole('muscle')?0.15:0);
    ask('對 '+n.nm+'（'+n.rk+'）發動篡位？成功率約 '+Math.round(clamp38(p,0.05,0.9)*100)+'%。失敗會被追殺、地盤和小弟大量流失。',function(){ gHeat(18,'幫派內部火拼'); if(Math.random()<clamp38(p,0.05,0.9)){ n.st='gone'; var need=GANG39[Math.min(6,Math.max(g.r+1,n.lv))].jh; if(g.jh<need) g.jh=need; gJh(0); toast('\uD83D\uDC51 篡位成功！'+n.nm+' 被趕下台，你接手了他的位子'); g38log('\uD83D\uDC51 篡位成功'); }
      else { G38.crew=Math.floor(G38.crew/2); var t=g.turf.splice(0,Math.ceil(g.turf.length/2)); t.forEach(function(x){ delete g.casino[x]; }); crew.forEach(function(m){ if(Math.random()<0.4) m.st='gone'; }); n.loy=5; toast('\uD83E\uDE78 篡位失敗！小弟、地盤折損一半，幹部也跑了幾個'); } g38Save(); g38render(); }); return; }
  else if(a==='war'){ rnWar(n); } else if(a==='talk'){ rnTalk(n); }
  else if(a==='ally'){ if((n.hos||40)>30){ toast('對方敵意太高（要 30 以下），先談判'); return; } n.ally=1; n.hos=0; toast('\uD83C\uDF77 和 '+n.gnm+' 結盟：雙方不再搶地盤，每天互相分潤'); }
  else if(a==='favor'){ rnFavor(n); }
  g38Save(); g38render(); }
function rnFavor(o){ var s=sweepS(), k=o.role; if(cd38('fav_'+o.id)){ toast('⏳ 剛請託過，過一陣子再說'); return; }
  if(k==='pros'){ if(G38.cs){ G38.cs.ev=Math.max(0,(G38.cs.ev||0)-20); toast('\uD83D\uDCC1 檢察官把你的案子「壓」了一下（證據 -20）'); } else toast('目前沒有案子在你身上'); o.risk=Math.min(100,o.risk+10); cd38('fav_'+o.id,300); }
  else if(k==='cou'){ if(s.ph&&s.ph!=='net'){ s.phEnd+=180; toast('\uD83D\uDDE3 議員在質詢台上「關心」警方預算，專案延後 3 分鐘'); o.risk+=8; cd38('fav_'+o.id,600); } else toast('現在沒有針對你的專案'); }
  else if(k==='leg'){ if(s.ph&&s.target&&!s.legUsed){ s.legUsed=1; o.risk=Math.min(100,o.risk+15); if(Math.random()<0.55){ sweepEnd41(s,'高層關切，專案無疾而終'); toast('\uD83D\uDCDE 立委一通電話打到高層，專案「暫緩」了'); } else { s.ev=Math.min(100,s.ev+10); toast('\uD83D\uDCDE 立委關說被媒體爆出來，專案反而加速（證據 +10）'); } cd38('fav_'+o.id,600); } else toast('現在沒有針對你的專案（或這次已經關說過）'); }
  else if(k==='p2'){ if(s.ph){ s.know=1; toast('\uD83D\uDCDE 分局長：「'+({intel:'他們在蒐證，最近低調點',wire:'你電話被監聽了，什麼都別講',net:'今天收網！'}[s.ph])+'」'); } else toast('\uD83D\uDCDE 分局長：「最近沒聽到什麼風聲」'); cd38('fav_'+o.id,120); }
  else toast('這個人幫不上這種忙'); }
/* ---- \uD83D\uDD78 關係網分頁（關係圖＋人物卡） ---- */
G38TABS.splice(G38TABS.findIndex(function(t){ return t[0]==='gang'; })+1,0,['rnet','\uD83D\uDD78 關係網']);
function rnSVG(){ var g=gang(), R=RN(), W=560, H=330, cx=W/2, cy=150, pos={me:[cx,cy]}, h='';
  var bs=rnAll('boss').sort(function(a,b){ return b.lv-a.lv; }), cr=rnAll('crew'), of=rnAll('off'), rv=rnAll('rival');
  bs.forEach(function(n,i){ pos[n.id]=[cx,30+i*55]; if(bs.length===1) pos[n.id]=[cx,62]; });
  cr.forEach(function(n,i){ var a=Math.PI*(0.15+0.7*(cr.length===1?0.5:i/(cr.length-1))); pos[n.id]=[cx-Math.cos(a)*175,cy+45+Math.sin(a)*105]; });
  of.forEach(function(n,i){ pos[n.id]=[W-70,40+i*(250/Math.max(1,of.length-1||1))]; }); rv.forEach(function(n,i){ pos[n.id]=[60,70+i*120]; });
  function line(a,b,col,dash){ if(!pos[a]||!pos[b]) return; h+='<line x1="'+pos[a][0]+'" y1="'+pos[a][1]+'" x2="'+pos[b][0]+'" y2="'+pos[b][1]+'" stroke="'+col+'" stroke-width="2"'+(dash?' stroke-dasharray="5 4"':'')+' opacity=".75"/>'; }
  bs.forEach(function(n,i){ line(n.id,i<bs.length-1?bs[i+1].id:'me','#e8e8ff'); }); cr.forEach(function(n){ line('me',n.id,'#9fe0ff'); }); of.forEach(function(n){ line(n.via&&pos[n.via]?n.via:'me',n.id,'#ffd34a',true); }); rv.forEach(function(n){ line('me',n.id,n.ally?'#5fe08a':'#ff5a5a',!n.ally); });
  function node(id,lab,sub,col,ring,st,sel){ var p=pos[id]; if(!p) return; h+='<g data-a="nsel:'+id+'" style="cursor:pointer"><circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(id==='me'?24:19)+'" fill="'+col+'" stroke="'+(sel?'#fff':'rgba(0,0,0,.4)')+'" stroke-width="'+(sel?3:1.5)+'"/>'+(ring!==null?'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(id==='me'?27:22)+'" fill="none" stroke="'+(ring>=60?'#5fe08a':ring>=35?'#ffd34a':'#ff5a5a')+'" stroke-width="3" stroke-dasharray="'+(ring*1.38)+' 200" transform="rotate(-90 '+p[0]+' '+p[1]+')"/>':'')+
    '<text x="'+p[0]+'" y="'+(p[1]+5)+'" text-anchor="middle" font-size="15">'+lab+'</text><text x="'+p[0]+'" y="'+(p[1]+(id==='me'?42:36))+'" text-anchor="middle" font-size="10.5" fill="#fff">'+escHTML(sub)+'</text>'+(st?'<text x="'+(p[0]+14)+'" y="'+(p[1]-12)+'" font-size="13">'+st+'</text>':'')+'</g>'; }
  node('me','\uD83D\uDE0E',(g?GANG39[g.r].n:'你'),'#7a4dff',null,'',R.sel==='me');
  RN().nodes.forEach(function(n){ if(n.st==='gone'||!pos[n.id]) return; var col={boss:'#b03050',crew:'#2a7ab8',off:'#a07818',rival:'#5a5a5a'}[n.f], lab=n.f==='crew'?ROLE41[n.role].e:n.f==='off'?'\uD83C\uDFDB':n.f==='boss'?'\uD83D\uDC09':'⚔', st=n.st==='jail'?'⛓':n.st==='flip'?'\uD83D\uDC00':n.st==='dead'?'✖':(n.inf&&n.known?'\uD83D\uDC00':''); node(n.id,lab,n.nm.split('（')[0]+(n.f==='boss'?'・'+n.rk:n.f==='off'?'・'+OFF41[n.role].n.slice(-3):''),col,n.f==='rival'?null:n.loy,st,R.sel===n.id); });
  return '<svg viewBox="0 0 '+W+' '+H+'" style="width:100%;max-width:560px;background:#141826;border-radius:12px;display:block;margin:0 auto" xmlns="http://www.w3.org/2000/svg">'+h+'<text x="8" y="'+(H-8)+'" font-size="10" fill="#aab">外圈＝忠誠度（綠高紅低）　白線上下級　藍線幹部　黃虛線黑錢　紅虛線敵對</text></svg>'; }
G38V.rnet=function(){ var g=gang(); if(!g) return '<div class="rw">還沒在道上混。到「\uD83D\uDC09 江湖」分頁拜碼頭後，就會有大哥、幹部、官員和敵對幫派的關係網。</div>'; rnInit(); var R=RN(), n=R.sel&&R.sel!=='me'?rnGet(R.sel):null, h=rnSVG(), s=sweepS();
  h+='<div class="rw">點上面的人物看詳情。幹部 '+rnOk('crew').length+' / '+(1+g.r)+'　官員 '+rnOk('off').length+'　每天固定開銷 '+fm(rnOk().reduce(function(a,m){ return a+(m.f==='crew'||m.f==='off'?m.pay||0:0); },0))+'（黑錢）　已上繳大哥 '+fm(R.tribT||0)+'</div>';
  if(n){ var x='<div class="rw"><b>'+(n.f==='crew'?ROLE41[n.role].e+' '+ROLE41[n.role].n:n.f==='off'?'\uD83C\uDFDB '+OFF41[n.role].n:n.f==='boss'?'\uD83D\uDC09 '+n.rk:'⚔ '+n.gnm+' 當家')+'　'+escHTML(n.nm)+'</b>'+({jail:'　⛓ 收押中',flip:'　\uD83D\uDC00 已轉為汙點證人',dead:'　✖ 已經不在了'}[n.st]||'')+'<br>';
    if(n.f!=='rival') x+='忠誠／關係 '+meter(n.loy/100)+' '+Math.round(n.loy)+'　曝光風險 '+meter(n.risk/100)+' '+Math.round(n.risk)+'<br>';
    x+='<small>'+(n.f==='crew'?ROLE41[n.role].d:n.f==='off'?OFF41[n.role].d+(n.via?'（經白手套轉手）':'（你親自交錢，出事時直接咬到你）'):n.info||'')+(n.pay?'　每天 '+fm(n.pay):'')+(n.f==='rival'?'　敵意 '+Math.round(n.hos||0)+(n.ally?'　\uD83C\uDF77 同盟':''):'')+(n.inf&&n.known?'<br>\uD83D\uDC00 已查出他是警方線人':'')+'</small><br>';
    if(n.st==='ok'){ if(n.f==='crew') x+=B38('rn:gift:'+n.id,'\uD83E\uDDE7 發紅包')+B38('rn:fire:'+n.id,'\uD83D\uDEAA 請他走')+(n.inf&&n.known?B38('rn:purge:'+n.id,'\uD83D\uDD07 清理門戶','red')+B38('rn:feed:'+n.id,'\uD83C\uDFAD 將計就計放假消息'):'');
      if(n.f==='boss') x+=B38('rn:gift:'+n.id,'\uD83C\uDF81 進貢')+B38('rn:trib:'+n.id,R.stopTrib?'\uD83E\uDD32 恢復上繳':'✋ 停止上繳')+B38('rn:coup:'+n.id,'\uD83D\uDC51 篡位','red');
      if(n.f==='off') x+=B38('rn:gift:'+n.id,'\uD83E\uDDE7 加碼打點')+B38('rn:favor:'+n.id,'\uD83D\uDE4F 請託')+B38('rn:fire:'+n.id,'✂ 斷線');
      if(n.f==='rival') x+=B38('rn:talk:'+n.id,'\uD83C\uDF75 談判')+B38('rn:ally:'+n.id,'\uD83C\uDF77 結盟')+B38('rn:war:'+n.id,'⚔ 開戰','red'); }
    h+=x+'</div>'; }
  h+='<h4>➕ 延攬幹部</h4><div class="rw">'+Object.keys(ROLE41).map(function(k){ return B38('rn:hire::'+k,ROLE41[k].e+' '+ROLE41[k].n)+'<small> '+ROLE41[k].d+'（見面禮 '+fm(ROLE41[k].pay*5)+'）</small>'; }).join('<br>')+'</div>';
  h+='<h4>\uD83D\uDD17 搭上官員（收黑錢）</h4><div class="rw"><small>有「白手套」幹部時，錢都經他轉手，官員出事比較不會咬到你。搭線可能遇到清官被移送。</small><br>'+Object.keys(OFF41).map(function(k){ var O=OFF41[k], has=rnHasOff(k); return (has?'✅ ':'')+B38('rn:link::'+k,'\uD83C\uDFDB '+O.n)+'<small> '+O.d+'（月費 '+fm(O.pay)+'／天，地位要 '+GANG39[Math.min(6,O.tier+1)].n+'）</small>'; }).join('<br>')+'</div>';
  return h; };
var _g38act41d=g38act; g38act=function(a,b){ var p=a.split(':'); if(p[0]==='nsel'){ RN().sel=p[1]; g38render(); return; } if(p[0]==='rn'){ rnAct(p[1],p[2]||null,p[3]); return; } return _g38act41d(a,b); };
/* 程式碼裡的 caseAdd 都經過律師、檢察官的減免 */
var _caseAdd41=caseAdd; caseAdd=function(n,why){ var m=1; if(gang()){ if(rnRole('lawyer')) m*=0.75; if(rnHasOff('pros')) m*=0.7; } return _caseAdd41(n*m,why); };
/* 派出所所長：賭場被抄機率下降（暫時把亂數往有利方向推） */
var _gJoin41=gJoin; gJoin=function(nm){ _gJoin41(nm); try{ RN().nodes=[]; rnInit(); }catch(e){ bkgErr(e,'rnInit'); } };
var _cityDay41=V39.City.day; V39.City.day=function(){ _cityDay41.apply(this,arguments); try{ rnDay(); }catch(e){ bkgErr(e,'rnDay'); } };
