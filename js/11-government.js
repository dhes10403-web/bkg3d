/* 積木創作家 3D 模組 11-government：政府機關、軍事、標案 */

/* ================= v39 核心：版本化存檔（world.meta / world.v39）＋統一經濟系統 Economy ================= */
var V39={};
var V39W={day:0,cities:{},seen:{}};      /* 世界資料：跟著世界存檔走 */
var V39P=(function(){ var o=null; try{ o=JSON.parse(localStorage.getItem(LS+'v39')||'null'); }catch(e){ bkgErr(e,'v39 load'); } if(!o||typeof o!=='object') o={}; if(!Array.isArray(o.ledger)) o.ledger=[]; if(!Array.isArray(o.refs)) o.refs=[]; o.last=o.last||{}; return o; })();
function v39SaveP(){ try{ localStorage.setItem(LS+'v39',JSON.stringify(V39P)); }catch(e){ bkgErr(e,'v39 save'); } }
/* ---- Economy：所有收支的唯一入口 ---- */
V39.Economy=(function(){ var seq=0, refSet={}; V39P.refs.forEach(function(r){ refSet[r]=1; });
  var CAP=1e13;
  function coOf(id){ var c=null; G38.co.forEach(function(x){ if(String(x.id)===String(id)) c=x; }); return c; }
  function cityOf(n){ return n&&V39W.cities[n]?V39W.cities[n]:null; }
  /* 帳戶：player（現金）、black（黑錢）、co:<公司id>、city:<城市名>、world（外部世界，無限） */
  function get(a){ if(a==='world') return Infinity; if(a==='player') return CAR?Math.round(CAR.money||0):NaN; if(a==='black') return Math.round(G38.dirty||0);
    if(a.indexOf('co:')===0){ var c=coOf(a.slice(3)); return c?Math.round(c.funds||0):NaN; } if(a.indexOf('city:')===0){ var t=cityOf(a.slice(5)); return t?Math.round(t.funds||0):NaN; } return NaN; }
  function set(a,v){ if(a==='world') return; if(a==='player'){ CAR.money=v; V39P.last.player=v; return; } if(a==='black'){ G38.dirty=v; V39P.last.black=v; return; }
    if(a.indexOf('co:')===0){ coOf(a.slice(3)).funds=v; return; } if(a.indexOf('city:')===0){ cityOf(a.slice(5)).funds=v; } }
  function log(tx){ V39P.ledger.unshift(tx); if(V39P.ledger.length>300) V39P.ledger.length=300; }
  function plBook(a,amt,inc,cat){ if(a.indexOf('co:')!==0) return; var c=coOf(a.slice(3)); if(!c||!c.pl) return; if(cat==='capital'||cat==='loan') return; var d=c.pl.today||(c.pl.today={r:0,e:0}); if(inc){ c.pl.rev+=amt; d.r+=amt; } else { c.pl.exp+=amt; d.e+=amt; } }
  function createTransaction(o){ o=o||{}; var amt=Math.round(+o.amt), from=String(o.from||''), to=String(o.to||''), why=String(o.reason||'').slice(0,60);
    if(!isFinite(amt)||amt<=0) return {ok:false,err:'金額不合法'}; if(amt>CAP) return {ok:false,err:'金額超過上限'}; if(from===to) return {ok:false,err:'同一個帳戶'};
    var bf=get(from), bt=get(to); if(isNaN(bf)) return {ok:false,err:'找不到付款帳戶'}; if(isNaN(bt)) return {ok:false,err:'找不到收款帳戶'};
    if(o.ref){ if(refSet[o.ref]) return {ok:false,err:'重複的交易（已經入帳過）',dup:true}; }
    if(bf<amt) return {ok:false,err:'餘額不足'};
    if(from!=='world') set(from,bf-amt); if(to!=='world') set(to,bt+amt);
    if(o.ref){ refSet[o.ref]=1; V39P.refs.push(o.ref); if(V39P.refs.length>600){ var old=V39P.refs.shift(); delete refSet[old]; } }
    var tx={id:Date.now().toString(36)+(seq++).toString(36),t:Date.now(),d:V39W.day,from:from,to:to,amt:amt,why:why,cat:o.cat||''}; log(tx);
    plBook(from,amt,false,o.cat); plBook(to,amt,true,o.cat);
    if(to.indexOf('co:')===0&&o.cat==='rev') bizTax(to,amt);
    if((from==='player'||to==='player')&&CAR){ try{ carSave(); carHud(); }catch(e){ bkgErr(e,'eco hud'); } }
    clearTimeout(V39.Economy._st); V39.Economy._st=setTimeout(v39SaveP,800); return {ok:true,id:tx.id}; }
  /* 營業稅：公司營收的 5% 進公司總部所在城市的市庫 */
  function bizTax(acct,amt){ var c=coOf(acct.slice(3)); if(!c||!c.town) return; var city=V39.City.ensure(c.town), tax=Math.round(amt*0.05); if(tax>0&&city) createTransaction({from:acct,to:'city:'+c.town,amt:tax,reason:'營業稅 5%',cat:'tax'}); }
  function deposit(a,amt,why,ref,cat){ return createTransaction({from:'world',to:a,amt:amt,reason:why,ref:ref,cat:cat||'rev'}); }
  function withdraw(a,amt,why,ref,cat){ return createTransaction({from:a,to:'world',amt:amt,reason:why,ref:ref,cat:cat||'exp'}); }
  function transfer(f,t,amt,why,ref,cat){ return createTransaction({from:f,to:t,amt:amt,reason:why,ref:ref,cat:cat||'transfer'}); }
  /* 稽核：舊程式直接改 CAR.money／G38.dirty 的地方，差額記成「其他收支」；壞掉的數字（NaN、無限大）會被還原 */
  function audit(){ if(!CAR) return; [['player',function(){ return CAR.money; },function(v){ CAR.money=v; }],['black',function(){ return G38.dirty; },function(v){ G38.dirty=v; }]].forEach(function(a){
      var v=a[1](), last=V39P.last[a[0]]; if(!isFinite(v)){ a[2](isFinite(last)?last:0); bkgErr(new Error('帳戶數值異常，已還原：'+a[0]),'eco audit'); return; }
      v=Math.round(v); if(last===undefined){ V39P.last[a[0]]=v; return; } var d=v-last; if(d){ log({id:'a'+Date.now().toString(36)+(seq++),t:Date.now(),d:V39W.day,from:d>0?'world':a[0],to:d>0?a[0]:'world',amt:Math.abs(d),why:a[0]==='black'?'其他黑錢收支':'其他收支（工作、商店、合成等）',cat:'legacy'}); V39P.last[a[0]]=v; } }); }
  function ledger(acct,n){ return V39P.ledger.filter(function(t){ return !acct||t.from===acct||t.to===acct; }).slice(0,n||50); }
  return {getBalance:get,createTransaction:createTransaction,deposit:deposit,withdraw:withdraw,transfer:transfer,audit:audit,ledger:ledger,coOf:coOf}; })();
var Economy=V39.Economy;
function acctName(a){ if(a==='player') return '你的現金'; if(a==='black') return '黑錢'; if(a==='world') return '外部'; if(a.indexOf('co:')===0){ var c=Economy.coOf(a.slice(3)); return c?c.name:'公司'; } if(a.indexOf('city:')===0) return a.slice(5)+' 市庫'; return a; }
/* 公司收支的捷徑（v38 回收場／採礦公司的營收改進公司帳戶） */
function coIncome(co,v,why){ if(!co){ gainClean(v,why); return; } var r=Economy.deposit('co:'+co.id,v,why,null,'rev'); if(r.ok){ snd('pick'); toast('\uD83C\uDFE2 「'+co.name+'」營收 +'+fm(v)+'：'+why); } }
function coPay(co,v,why){ return Economy.withdraw('co:'+co.id,v,why,null,'exp').ok; }
/* ---- 舊的收支函式改走 Economy（介面與提示訊息不變） ---- */
engPay=function(v,why){ v=Math.round(v); if(v<=0) return; if(typeof CAR==='object'&&CAR) Economy.deposit('player',v,why,null,'job'); snd('pick'); toast('\uD83D\uDCB0 '+why+'：+$'+v); };
m37money=function(v,why){ v=Math.round(v); if(!v) return; if(v>0) engPay(v,why); else { var r=Economy.withdraw('player',-v,why,null,'exp'); if(!r.ok){ CAR.money=(CAR.money||0)+v; Economy.audit(); } toast('\uD83D\uDCB8 '+why+'：-$'+(-v)); } };
m37pay=function(cost,why){ cost=Math.round(cost); if(!(cost>0)) return true; var r=Economy.withdraw('player',cost,why,null,'exp'); if(!r.ok){ toast('\uD83D\uDCB0 錢不夠（需要 $'+cost+'，目前 $'+Math.round(CAR.money||0)+'）'); snd('err'); return false; } toast('\uD83D\uDCB8 '+why+'：-$'+cost); return true; };
payClean=function(v,why,quiet){ v=Math.round(v); if(!(v>0)) return true; var r=Economy.withdraw('player',v,why||'支出',null,'exp'); if(!r.ok){ toast('\uD83D\uDCB0 錢不夠（需要 '+fm(v)+'，你有 '+fm(CAR.money||0)+'）'); snd('err'); return false; } if(why&&!quiet) toast('\uD83D\uDCB8 '+why+'：-'+fm(v)); return true; };
gainClean=function(v,why,quiet){ v=Math.round(v); if(v<=0) return; Economy.deposit('player',v,why||'收入',null,'rev'); if(!quiet){ snd('pick'); if(why) toast('\uD83D\uDCB0 '+why+'：+'+fm(v)); } };
payAny=function(v,why){ v=Math.round(v); var d=Math.min(Math.round(G38.dirty),v), c=v-d; if((CAR.money||0)<c){ toast('\uD83D\uDCB0 錢不夠（需要 '+fm(v)+'：黑錢 '+fm(G38.dirty)+'＋現金 '+fm(CAR.money||0)+'）'); snd('err'); return false; }
  if(d>0) Economy.withdraw('black',d,why||'支出',null,'exp'); if(c>0) Economy.withdraw('player',c,why||'支出',null,'exp'); if(why) toast('\uD83D\uDCB8 '+why+'：-'+fm(v)+(d?'（黑錢 '+fm(d)+'）':'')); return {d:d,c:c}; };
refundAny=function(r){ if(!r) return; if(r.d>0) Economy.deposit('black',r.d,'退回',null,'refund'); if(r.c>0) Economy.deposit('player',r.c,'退回',null,'refund'); };
gainDirty=function(v,why){ v=Math.round(v); if(v<=0) return; Economy.deposit('black',v,why||'黑錢收入',null,'black'); G38.dirtyTot+=v; snd('pick'); if(why) toast('\uD83E\uDDE7 '+why+'：黑錢 +'+fm(v)); achCheck(); };
/* ---- 版本化存檔：meta.version=39、v39 區塊；讀到舊版存檔先備份、補齊欄位 ---- */
V39.Save={version:39,
  pack:function(o){ o.meta={app:'bkg3d',version:39,saved:Date.now()}; o.v39={day:V39W.day,cities:V39W.cities,companies:myCos().map(function(c){ return JSON.parse(JSON.stringify(c)); })}; },
  unpack:function(d){ var ver=d&&d.meta&&+d.meta.version||0;
    if(ver<39&&d&&Array.isArray(d.p)&&d.p.length){ var bk=localStorage.getItem(LS+'v39up')||''; var key=String(S.seed)+':'+d.p.length; if(bk!==key){ try{ worldBackup('升級成 v39 前自動備份（'+(d.gv||'舊版')+'）',JSON.stringify(d)); localStorage.setItem(LS+'v39up',key); }catch(e){ bkgErr(e,'v39 backup'); } } }
    var v=d&&d.v39&&typeof d.v39==='object'?d.v39:{}; V39W.day=+v.day||0; V39W.cities={}; V39W.seen={};
    if(v.cities&&typeof v.cities==='object') Object.keys(v.cities).forEach(function(n){ var c=v.cities[n]; if(c&&typeof c==='object') V39W.cities[cleanName(n,20)||n]=V39.City.fix(c); });
    if(Array.isArray(v.companies)) v.companies.forEach(function(c){ if(!c||typeof c!=='object'||!c.id||!CO38[c.type]) return; if(G38.co.some(function(x){ return String(x.id)===String(c.id); })) return; c.seed=S.seed; G38.co.push(c); });
    myCos().forEach(function(c){ V39.Company.upgrade(c); }); g38Save(); }};
SNAPX.push(function(o){ V39.Save.pack(o); });
SNAPL.push(function(d){ V39.Save.unpack(d); });
var _rwV39=resetWorld; resetWorld=function(){ _rwV39(); V39W.day=0; V39W.cities={}; V39W.seen={}; };

/* ================= v39 企業經營（公司資金、員工、資產、損益、信用評等）＋城市資料系統 ================= */
CO38.cons={n:'營造工程公司',lic:'cons',fee:6000,wage:380};
CO38.log={n:'物流運輸公司',lic:'freight',fee:5000,wage:420};
var ROLES39={rec:[['sorter','分類員',300,'把回收物分類打包（每人每 30 秒約 40 公斤）'],['buyer','收購專員',350,'吸引更多拾荒長輩來賣']],mine:[['miner','礦工',400,'在礦區實際開挖礦石'],['foreman','礦場工頭',600,'礦工效率 +15%']],
  cons:[['crew','鋪路工',380,'實際施工：刨除、鋪柏油、壓實、畫線'],['op','機具操作員',520,'施工速度大幅提升']],log:[['driver','貨車司機',420,'接單配送到其他城市'],['disp','調度員',450,'運費 +10%、降低延誤']]};
var RATE39=[['AAA',85,500000],['AA',75,300000],['A',65,150000],['BBB',55,80000],['BB',45,40000],['B',35,15000],['C',0,0]];
function roleInfo(t,r){ return (ROLES39[t]||[]).filter(function(a){ return a[0]===r; })[0]||[r,r,300,'']; }
function hourNow(){ return ((S.time||0)*24)%24; }
function onShift(s){ if(S.cycle===false) return true; var h=hourNow(); return s.sh==='n'?(h>=19||h<7):(h>=7&&h<19); }
function staffEff(s){ return (0.55+s.skill*0.6)*(0.6+s.mor/250); }
function coStaffPower(co,role){ if(!co.staff) return role===(ROLES39[co.type]||[[]])[0][0]?(co.workers||0):0; var p=0; co.staff.forEach(function(s){ if(s.role===role&&onShift(s)) p+=staffEff(s); }); return p; }
function coOnShift(co){ return (co.staff||[]).filter(onShift).length; }
V39.Company={
  upgrade:function(c){ if(G38.co.some(function(o){ return o!==c&&String(o.id)===String(c.id); })) c.id=Date.now()*1000+Math.floor(Math.random()*1000); if(c.v===39) return c; c.v=39; c.funds=Math.max(0,Math.round(+c.funds||0)); c.rep=c.rep||50; c.pl=c.pl||{rev:0,exp:0,today:{r:0,e:0},days:[]}; c.debt=+c.debt||0; c.unpaid=0;
    if(!Array.isArray(c.staff)){ c.staff=[]; var n=c.workers||0, R=ROLES39[c.type][0]; for(var i=0;i<n;i++) c.staff.push(V39.Company.person(c.type,R[0],0.4)); } c.orders=c.orders||[]; c.trips=c.trips||[]; c.auto=c.auto!==false; c.created=c.created||Date.now(); V39.Company.sync(c); return c; },
  person:function(type,role,skill){ var r=hrand(Math.random()+':'+Date.now()), R=roleInfo(type,role), sk=skill!==undefined?skill:Math.round((0.12+r()*0.8)*100)/100; return {id:Date.now().toString(36)+Math.floor(r()*1e6).toString(36),nm:g38name(r),role:role,skill:sk,wage:Math.round(R[2]*(0.8+sk*0.6)),ask:Math.round(R[2]*(0.8+sk*0.6)),mor:80,sh:'d',xp:0}; },
  cands:function(co,role){ co._cand=co._cand||{}; if(!co._cand[role]){ co._cand[role]=[0,1,2].map(function(){ return V39.Company.person(co.type,role); }); } return co._cand[role]; },
  sync:function(c){ c.workers=(c.staff||[]).filter(function(s){ return s.role===ROLES39[c.type][0][0]; }).length; },
  hire:function(co,role,idx){ var L=V39.Company.cands(co,role), p=L[idx]; if(!p) return; if((co.staff||[]).length>=20){ toast('一家公司最多 20 人'); return; } co.staff.push(p); L.splice(idx,1,V39.Company.person(co.type,role)); V39.Company.sync(co); toast('\uD83E\uDD1D 僱用 '+p.nm+'（'+roleInfo(co.type,role)[1]+'，技能 '+Math.round(p.skill*100)+'，月薪 '+fm(p.wage)+'/分鐘）'); g38Save(); },
  fire:function(co,id){ var s=co.staff.filter(function(x){ return x.id===id; })[0]; if(!s) return; var sev=s.wage; if(!coPay(co,sev,'資遣費 '+s.nm)) toast('⚠ 公司帳戶付不出資遣費，聲望下降'),co.rep=Math.max(0,co.rep-3); co.staff=co.staff.filter(function(x){ return x!==s; }); co.trips=(co.trips||[]).filter(function(t){ if(t.drv===id){ var o=co.orders.filter(function(q){ return q.id===t.oid; })[0]; if(o) o.taken=0; return false; } return true; }); V39.Company.sync(co); g38Save(); },
  payroll:function(){ myCos().forEach(function(co){ V39.Company.upgrade(co); if(!co.staff.length) return; var tot=0; co.staff.forEach(function(s){ tot+=Math.round(s.wage*(s.sh==='n'?1.2:1)); });
    if(coPay(co,tot,'員工薪資（'+co.staff.length+' 人）')){ co.unpaid=0; co.staff.forEach(function(s){ s.mor=clamp38(s.mor+(s.wage>=s.ask?2:-5),0,100); }); }
    else { co.unpaid=(co.unpaid||0)+1; co.rep=Math.max(0,co.rep-4); co.staff.forEach(function(s){ s.mor=clamp38(s.mor-15,0,100); }); toast('⚠ 「'+co.name+'」帳戶付不出薪水 '+fm(tot)+'！請從「管理中心」注資或貸款'); }
    var q=co.staff.filter(function(s){ return s.mor<25; }); if(q.length){ var s=q[0]; V39.Company.fire(co,s.id); toast('\uD83D\uDEAA '+s.nm+' 離職了（士氣太低）'); } }); },
  credit:function(co){ var d=co.pl.days||[], avg=d.length?d.reduce(function(a,x){ return a+x.r-x.e; },0)/d.length:0, sc=50+clamp38((co.funds||0)/5000,0,20)+clamp38(avg/400,-20,20)-(co.unpaid||0)*15-clamp38((co.debt||0)/Math.max(1,(co.funds||0)+20000)*20,0,30)+(co.rep-50)*0.3;
    for(var i=0;i<RATE39.length;i++) if(sc>=RATE39[i][1]) return {r:RATE39[i][0],lim:RATE39[i][2],sc:Math.round(sc)}; return {r:'C',lim:0,sc:Math.round(sc)}; },
  loan:function(co,amt){ amt=Math.round(amt); var c=V39.Company.credit(co); if(!(amt>0)) return; if((co.debt||0)+amt>c.lim){ toast('\uD83C\uDFE6 信用評等 '+c.r+' 最多只能借到 '+fm(c.lim)); return; } var r=Economy.deposit('co:'+co.id,amt,'銀行貸款',null,'loan'); if(r.ok){ co.debt=(co.debt||0)+amt; toast('\uD83C\uDFE6 貸款入帳 '+fm(amt)+'（每天利息 1%）'); g38Save(); } },
  repay:function(co,amt){ amt=Math.min(Math.round(amt),Math.round(co.debt||0)); if(!(amt>0)) return; var r=Economy.withdraw('co:'+co.id,amt,'償還貸款',null,'loan'); if(r.ok){ co.debt-=amt; toast('\uD83C\uDFE6 已還款 '+fm(amt)); g38Save(); } else toast('公司帳戶不夠'); },
  inject:function(co,amt){ var r=Economy.transfer('player','co:'+co.id,Math.round(amt),'股東注資',null,'capital'); toast(r.ok?'\uD83D\uDCBC 注資 '+fm(amt)+' 到「'+co.name+'」':'❌ '+r.err); g38Save(); },
  dividend:function(co,amt){ var r=Economy.transfer('co:'+co.id,'player',Math.round(amt),'領取股利',null,'capital'); toast(r.ok?'\uD83D\uDCBC 從「'+co.name+'」領出 '+fm(amt):'❌ '+r.err); g38Save(); },
  closeDay:function(){ myCos().forEach(function(co){ V39.Company.upgrade(co); var t=co.pl.today||{r:0,e:0}; co.pl.days.push({d:V39W.day,r:t.r,e:t.e}); if(co.pl.days.length>7) co.pl.days.shift(); co.pl.today={r:0,e:0};
    if(co.debt>0){ var it=Math.max(1,Math.round(co.debt*0.01)); if(!coPay(co,it,'貸款利息')){ co.debt+=it; co.rep=Math.max(0,co.rep-2); } } }); },
  /* ---- 員工實際工作：營造公司施工隊（真的改變路面方塊）、物流公司司機（接單配送） ---- */
  work:function(){ myCos().forEach(function(co){ V39.Company.upgrade(co); try{ if(co.type==='cons') consWork(co); else if(co.type==='log') logWork(co); co.staff.forEach(function(s){ if(onShift(s)) s.skill=Math.min(1,Math.round((s.skill+0.003)*1000)/1000); }); }catch(e){ bkgErr(e,'v39 work'); } }); }};
function townByName(n){ var c=V39W.cities[n]; var P=PP(), L=nearestTowns(c&&c.cx?c.cx:P.x,c&&c.cz?c.cz:P.z,16); for(var i=0;i<L.length;i++) if(L[i].c.name===n) return L[i].c; return null; }
function townCenter(t){ return {x:(t.x0+t.N*TP/2)*VS,z:(t.z0+t.N*TP/2)*VS}; }
/* 營造公司：在總部城市找一段柏油路接重鋪工程，施工隊照工序做：刨除 → 鋪柏油 → 壓實 → 畫中線 */
function consJob(co){ var t=townByName(co.town); if(!t){ co.msg='找不到總部城市（離太遠），靠近 '+co.town+' 一點'; return null; } var cc=townCenter(t), r=hrand(co.id+':'+V39W.day+':'+(co.jobsDone||0)), seed=null;
  for(var tries=0;tries<40&&!seed;tries++){ var vx=Math.floor(cc.x/VS+(r()-0.5)*t.N*TP*0.9), vz=Math.floor(cc.z/VS+(r()-0.5)*t.N*TP*0.9), sy=surfaceY(vx,vz), tt=getVoxel(vx,sy,vz); if(tt===39||tt===41) seed=[vx,vz]; }
  if(!seed){ co.msg='這次沒找到要重鋪的路段，下一輪再找'; return null; } function isR(x,z){ var q=getVoxel(x,surfaceY(x,z),z); return q===39||q===41; }
  var runX=0,runZ=0; for(var k=-8;k<=8;k++){ if(isR(seed[0]+k,seed[1])) runX++; if(isR(seed[0],seed[1]+k)) runZ++; } var ax=runX>=runZ?'x':'z', lo=-3, hi=3, cells=[];
  for(var a=-6;a<6;a++) for(var b=lo;b<=hi;b++){ var x2=ax==='x'?seed[0]+a:seed[0]+b, z2=ax==='x'?seed[1]+b:seed[1]+a; if(!isR(x2,z2)) continue; cells.push({x:x2,y:surfaceY(x2,z2),z:z2,ctr:b===0,st:0}); }
  if(cells.length<16){ co.msg='找到的路段太短，下一輪再找'; return null; } return {name:co.town+' 道路重鋪 '+cells.length+' 格',cells:cells,budget:cells.length*22,t0:G38.clock,x:seed[0]*VS,z:seed[1]*VS}; }
var STAGE39=[null,PACKED,ASPH,ROAD,ROADLINE];
function consWork(co){ if(!co.job){ if(!co.auto) return; if(!licOK('cons')){ co.msg='沒有營造業登記，施工隊不能開工'; return; } co.job=consJob(co); if(co.job){ toast('\uD83D\uDEA7 「'+co.name+'」接到工程：'+co.job.name); } return; }
  var J=co.job, pw=Math.round(coStaffPower(co,'crew')*3+coStaffPower(co,'op')*6); if(!pw){ co.msg=coOnShift(co)?'施工隊沒有鋪路工':'下班時間，施工隊休息中'; return; }
  for(var n=0;n<pw;n++){ var lo=9; J.cells.forEach(function(q){ var tgt=q.ctr?4:3; if(q.st<tgt) lo=Math.min(lo,q.st); }); if(lo===9) break; var q=J.cells.filter(function(c){ return c.st===lo&&c.st<(c.ctr?4:3); })[0]; if(!q) break; q.st++; setVoxel(q.x,q.y,q.z,STAGE39[q.st]); }
  var done=J.cells.every(function(q){ return q.st>=(q.ctr?4:3); }); co.msg='施工中：'+J.name+'（'+Math.round(J.cells.reduce(function(s,q){ return s+q.st/(q.ctr?4:3); },0)/J.cells.length*100)+'%）'; flushUrgent();
  if(done){ var sk=0, n2=0; co.staff.forEach(function(s){ if(s.role==='crew'||s.role==='op'){ sk+=s.skill; n2++; } }); var qa=Math.round(clamp38(58+(n2?sk/n2:0)*36+rnd38(0,6),0,100)), pay=Math.round(J.budget*qa/100);
    var city=V39.City.ensure(co.town), src=city&&city.funds>=pay?'city:'+co.town:'world', r=Economy.createTransaction({from:src,to:'co:'+co.id,amt:pay,reason:'工程驗收 '+qa+' 分：'+J.name,cat:'rev',ref:'job:'+co.id+':'+J.t0});
    if(r.ok){ co.rep=clamp38(co.rep+(qa-75)/5,0,100); co.jobsDone=(co.jobsDone||0)+1; if(city) city.roads=(city.roads||0)+1; toast('✅ 「'+co.name+'」完工驗收 '+qa+' 分，工程款 '+fm(pay)+(src==='world'?'（中央補助）':'（市府支付）')); } co.job=null; } }
/* 物流公司：調度訂單、司機出車、途中可能延誤或貨損，送達後收運費 */
function logOrders(co){ var t=townByName(co.town); if(!t) return; var c0=townCenter(t), L=nearestTowns(c0.x,c0.z,8).filter(function(x){ return x.c.name!==co.town; }); if(!L.length) return; var K=['建材','食品','家電','鋼材','農產品','日用品'];
  var city=V39.City.ensure(co.town), want=3+Math.min(3,Math.floor((city.pop||1000)/3000)); co.orders=co.orders.filter(function(o){ return !o.done; });
  while(co.orders.length<want){ var d=L[Math.floor(Math.random()*Math.min(L.length,5))], dc=townCenter(d.c), dist=Math.round(Math.hypot(dc.x-c0.x,dc.z-c0.z)), w=Math.round(rnd38(2,18)); co.orders.push({id:'o'+Date.now().toString(36)+Math.floor(Math.random()*999),to:d.c.name,k:K[Math.floor(Math.random()*K.length)],w:w,dist:dist,pay:Math.round(60+dist*0.3+w*14),due:Math.round(dist/5+90),taken:0}); } }
function logWork(co){ if(!licOK('freight')){ co.msg='沒有汽車貨運業執照，司機不能出車'; return; } logOrders(co); co.trips=co.trips||[]; var disp=coStaffPower(co,'disp');
  co.trips.slice().forEach(function(tr){ var s=co.staff.filter(function(x){ return x.id===tr.drv; })[0], o=co.orders.filter(function(q){ return q.id===tr.oid; })[0]; if(!s||!o){ co.trips=co.trips.filter(function(x){ return x!==tr; }); return; }
    tr.left-=30; if(tr.left>0) return; co.trips=co.trips.filter(function(x){ return x!==tr; }); o.done=1; var pay=o.pay*(1+disp*0.1), note='';
    if(Math.random()<(1-s.skill)*0.12){ pay*=0.6; co.rep=Math.max(0,co.rep-1); note='（貨損理賠）'; } if(G38.clock-tr.t0>o.due*(1+disp*0.15)){ pay*=0.7; note+='（延誤）'; }
    var r=Economy.createTransaction({from:'world',to:'co:'+co.id,amt:Math.round(pay),reason:s.nm+' 送達 '+o.to+'：'+o.k+' '+o.w+' 噸'+note,cat:'rev',ref:'trip:'+o.id}); if(r.ok){ co.delivered=(co.delivered||0)+1; var dc=V39.City.ensure(o.to); if(dc) dc.sup=(dc.sup||0)+o.w; } });
  co.staff.forEach(function(s){ if(s.role!=='driver'||!onShift(s)||co.trips.some(function(t){ return t.drv===s.id; })) return; var o=co.orders.filter(function(q){ return !q.taken&&!q.done; })[0]; if(!o) return; o.taken=1; co.trips.push({drv:s.id,oid:o.id,left:Math.round(o.dist/(9*staffEff(s))+20),t0:G38.clock}); });
  co.msg=co.trips.length?co.trips.length+' 台車在路上':(co.staff.some(function(s){ return s.role==='driver'; })?(coOnShift(co)?'等待訂單':'下班時間'):'還沒有司機'); }
/* v38 的「每分鐘薪水」改成各公司從自己的帳戶發薪 */
coWages=function(){ V39.Company.payroll(); };
var _coNew39=coNew; coNew=function(type,name){ var n0=G38.co.length; _coNew39(type,name); if(G38.co.length>n0){ var c=G38.co[G38.co.length-1]; V39.Company.upgrade(c); V39.City.ensure(c.town); g38Save(); } };
/* ================= 城市資料系統 ================= */
var WORKS39=[['park','\uD83C\uDF33 公園',12000,'環境 +6'],['clinic','\uD83C\uDFE5 診所',18000,'城市評價 +5'],['school','\uD83C\uDFEB 學校',20000,'就業機會 +6%'],['transit','\uD83D\uDE8C 轉運站',25000,'人口上限 +6%、商業需求上升']];
V39.City={
  fix:function(c){ var o={funds:Math.round(+c.funds||0),tax:clamp38(+c.tax||0.08,0.03,0.2),pop:Math.max(0,Math.round(+c.pop||0)),sup:Math.max(0,+c.sup||0),roads:Math.max(0,+c.roads||0),w:{},hist:Array.isArray(c.hist)?c.hist.slice(-10):[],cx:+c.cx||0,cz:+c.cz||0,N:+c.N||0};
    WORKS39.forEach(function(k){ o.w[k[0]]=Math.max(0,Math.min(20,Math.round(+(c.w&&c.w[k[0]])||0))); }); return o; },
  ensure:function(n){ if(!n) return null; var c=V39W.cities[n]; if(!c){ c=V39W.cities[n]=V39.City.fix({funds:20000,tax:0.08}); var t=townByName(n); if(t){ var cc=townCenter(t); c.cx=cc.x; c.cz=cc.z; c.N=t.N; c.pop=t.N*t.N*120; } } return c; },
  stats:function(n){ var c=V39.City.ensure(n); if(!c) return null; var N=c.N||5, base=N*N*120, zp=0, zj=0, zi=0, mines=0, yards=0;
    try{ M37.city.zones.forEach(function(q){ if(Math.hypot(q.x*VS-c.cx,q.z*VS-c.cz)<N*TP*VS*0.8){ var lv=q.lv||1; if(q.t==='R') zp+=lv*15; else if(q.t==='C') zj+=lv*8; else { zj+=lv*12; zi++; } } }); }catch(e){ bkgErr(e,'city zones'); }
    var staff=0; myCos().forEach(function(co){ if(co.town===n) staff+=(co.staff||[]).length; if(co.claim&&Math.hypot((co.claim.x0+12)*VS-c.cx,(co.claim.z0+12)*VS-c.cz)<600) mines++; if(co.type==='rec'&&co.yard&&Math.hypot(co.yard.x-c.cx,co.yard.z-c.cz)<500) yards++; });
    var w=c.w, env=clamp38(74-mines*9-yards*4-zi*3+w.park*6,0,100), cap=(base+zp*10)*(1+w.transit*0.06)*(0.75+env/200), jobs=base*0.5*(1+w.school*0.06)+staff*10+zj*10, pop=Math.max(c.pop||cap*0.8,1);
    var emp=clamp38(jobs/(pop*0.55),0,1), dR=clamp38((jobs-pop*0.55)/(pop*0.55),-1,1), dC=clamp38((pop*0.1*(1+w.transit*0.05)-base*0.1-c.sup*3)/(pop*0.1),-1,1), dI=clamp38((pop*0.55-jobs)/(pop*0.55),-1,1);
    var svc=clamp38(45+w.clinic*5+(c.roads||0)*2+(c.funds>0?10:-25),0,100), rating=Math.round(env*0.35+emp*100*0.35+svc*0.3), lv=1+(pop>3000?1:0)+(pop>6000?1:0)+(pop>10000?1:0)+(pop>15000&&rating>70?1:0);
    return {pop:Math.round(pop),cap:Math.round(cap),jobs:Math.round(jobs),emp:emp,dR:dR,dC:dC,dI:dI,env:Math.round(env),svc:Math.round(svc),rating:rating,lv:lv,mines:mines,yards:yards,staff:staff}; },
  tick:function(){ var P=PP(); nearestTowns(P.x,P.z,3).forEach(function(L){ V39.City.ensure(L.c.name); });
    Object.keys(V39W.cities).forEach(function(n){ var c=V39W.cities[n], s=V39.City.stats(n); if(!s) return; c.pop=Math.round(c.pop+(s.cap-c.pop)*0.08); V39W.seen[n]=s; }); },
  day:function(){ Object.keys(V39W.cities).forEach(function(n){ var c=V39W.cities[n], s=V39W.seen[n]||V39.City.stats(n); if(!s) return;
    var inc=Math.round(c.pop*c.tax*0.6), exp=Math.round(c.pop*0.04+WORKS39.reduce(function(a,k){ return a+c.w[k[0]]*60; },0));
    if(inc>0) Economy.deposit('city:'+n,inc,'市民稅收（稅率 '+Math.round(c.tax*100)+'%）',null,'tax'); if(exp>0){ var r=Economy.withdraw('city:'+n,exp,'市政支出',null,'exp'); if(!r.ok){ c.funds=0; } }
    c.sup=Math.round(c.sup*0.85); c.hist.push({d:V39W.day,pop:c.pop,inc:inc,exp:exp,r:s.rating}); if(c.hist.length>10) c.hist.shift(); }); },
  isMayor:function(n){ return !!(G38.pol&&POL38[G38.pol.o].k==='mayor'&&G38.pol.town===n); },
  setTax:function(n,t){ if(!V39.City.isMayor(n)){ toast('只有 '+n+' 市長可以調整稅率'); return; } var c=V39.City.ensure(n); c.tax=clamp38(t,0.03,0.2); toast('\uD83C\uDFDB '+n+' 稅率調整為 '+Math.round(c.tax*100)+'%'); },
  build:function(n,k){ var W=WORKS39.filter(function(x){ return x[0]===k; })[0], c=V39.City.ensure(n); if(!W||!c) return; if(!V39.City.isMayor(n)){ toast('只有 '+n+' 市長可以動用市庫興建公共建設（一般玩家可以捐款）'); return; } var cost=W[2]*(1+c.w[k]*0.5);
    var r=Economy.withdraw('city:'+n,Math.round(cost),'興建'+W[1].slice(2),null,'exp'); if(!r.ok){ toast('市庫不夠（需要 '+fm(cost)+'）'); return; } c.w[k]++; G38.rep=clamp38(G38.rep+2,0,100); toast('\uD83C\uDFD7 '+n+' 新建'+W[1]+'（'+W[3]+'）'); },
  donate:function(n,amt){ var r=Economy.transfer('player','city:'+n,Math.round(amt),'捐款給 '+n+' 市府',null,'donate'); if(r.ok){ G38.rep=clamp38(G38.rep+Math.min(5,amt/5000),0,100); toast('\uD83D\uDE4F 捐款 '+fm(amt)+' 給 '+n+' 市府，聲望上升'); } else toast('❌ '+r.err); }};
function cityPopF(n){ var c=V39W.cities[n]; return c?clamp38((c.pop||1000)/3000,0.5,2):1; }
/* ---- 分時更新：稽核 2 秒、城市 10 秒、公司工作 30 秒、一天 300 秒 ---- */
var V39T={a:0,c:0,w:0,d:0};
var _wuV39=workUpdate; workUpdate=function(dt){ _wuV39(dt); if(!gameOn()) return; dt=Math.min(dt,0.5); var T_=V39T; T_.a+=dt; T_.c+=dt; T_.w+=dt; T_.d+=dt;
  try{ if(T_.a>=2){ T_.a=0; Economy.audit(); } if(T_.c>=10){ T_.c=0; V39.City.tick(); } if(T_.w>=30){ T_.w=0; V39.Company.work(); }
    if(T_.d>=300){ T_.d=0; V39W.day++; V39.City.day(); V39.Company.closeDay(); v39SaveP(); g38Save(); } }catch(e){ bkgErr(e,'v39 tick'); } };

/* ================= v39 管理中心（深色半透明卡片式介面、手機橫向／直向各自排版） ================= */
(function(){ var R='#bkg-root .bkg-v39', css=[
  R+'{position:absolute;right:12px;top:60px;bottom:16px;width:min(640px,94%);display:none;flex-direction:column;background:rgba(14,18,26,.9);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);color:#e8edf4;border:1px solid rgba(255,255,255,.12);border-radius:16px;box-shadow:0 10px 34px rgba(0,0,0,.45);z-index:62;font-size:14px}',
  R+'.open{display:flex}', R+' .hd{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid rgba(255,255,255,.1);flex-shrink:0}', R+' .hd b{flex:1;font-size:16px;letter-spacing:.5px}', R+' .hd .k{color:#7fe0a4;font-weight:700}',
  R+' .tb{display:flex;gap:6px;padding:8px 10px;overflow-x:auto;flex-shrink:0;border-bottom:1px solid rgba(255,255,255,.08)}', R+' .bd{padding:10px 14px;overflow-y:auto;flex:1}',
  R+' button{border:1px solid rgba(255,255,255,.14);border-radius:10px;padding:8px 11px;margin:3px 4px 3px 0;background:rgba(255,255,255,.07);color:#e8edf4;font-size:13px;cursor:pointer;white-space:nowrap;min-height:36px}', R+' button.on{background:#ffcf33;color:#1a1a1a;border-color:#ffcf33;font-weight:700}', R+' button.go{background:rgba(47,179,106,.25);border-color:#2fb36a}', R+' button.no{background:rgba(224,83,58,.2);border-color:#e0533a}',
  R+' .cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px;margin:6px 0 10px}', R+' .cd{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:8px 10px}', R+' .cd small{display:block;opacity:.65;font-size:11.5px}', R+' .cd b{font-size:17px}',
  R+' .rw{background:rgba(255,255,255,.05);border-radius:12px;padding:8px 10px;margin:6px 0;line-height:1.65}', R+' .rw.sel{outline:2px solid #ffcf33}', R+' h4{margin:12px 0 6px;font-size:14px;color:#ffcf33}', R+' small{opacity:.7}',
  R+' .mt{display:inline-block;width:120px;height:8px;border-radius:4px;background:rgba(255,255,255,.12);vertical-align:middle;overflow:hidden;position:relative}', R+' .mt i{position:absolute;top:0;bottom:0;background:#2fb36a}', R+' .mt.d i{background:#4aa3ff}', R+' .mt.n i{background:#e0533a}',
  R+' table{width:100%;border-collapse:collapse;font-size:12.5px}', R+' td,'+R+' th{padding:5px 4px;border-bottom:1px solid rgba(255,255,255,.07);text-align:left;vertical-align:middle}', R+' th{opacity:.6;font-weight:400}',
  R+' input,'+R+' select{background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(255,255,255,.18);border-radius:8px;padding:6px 7px;font-size:13px;max-width:120px;margin:2px 4px 2px 0}', R+' .pos{color:#7fe0a4}', R+' .neg{color:#ff8a78}',
  '#bkg-root.bkg-portrait .bkg-v39{left:0;right:0;top:auto;bottom:0;width:auto;height:74%;border-radius:16px 16px 0 0}',
  '@media (max-height:520px){#bkg-root .bkg-v39{top:6px;bottom:6px;width:min(520px,58%);right:96px} #bkg-root .bkg-v39 .bd{padding:8px 10px}}'];
  var st=document.createElement('style'); st.textContent=css.join('\n'); document.head.appendChild(st); })();
var V39UI={tab:'home',co:null,city:null,led:'all'};
var V39TABS=[['home','\uD83D\uDCCA 總覽'],['city','\uD83C\uDFD9 城市管理'],['co','\uD83C\uDFE2 公司管理'],['led','\uD83D\uDCD2 交易紀錄'],['road','\uD83D\uDDFA 開發進度']];
function v39el(){ var b=$('.bkg-v39'); if(!b){ b=document.createElement('div'); b.className='bkg-v39'; root.appendChild(b);
    ['pointerdown','wheel','touchstart'].forEach(function(ev){ b.addEventListener(ev,function(e){ e.stopPropagation(); if(ev==='pointerdown'){ b._down=1; } },{passive:true}); }); b.addEventListener('pointerup',function(){ setTimeout(function(){ b._down=0; },60); });
    b.addEventListener('keydown',function(e){ e.stopPropagation(); }); b.addEventListener('keyup',function(e){ e.stopPropagation(); });
    b.addEventListener('click',function(e){ var t=e.target.closest('[data-v]'); if(!t) return; e.stopPropagation(); try{ v39act(t.getAttribute('data-v'),b); }catch(err){ bkgErr(err,'v39act'); } }); } return b; }
function v39open(tab){ var b=v39el(); if(tab) V39UI.tab=tab; b.classList.add('open'); if(document.pointerLockElement) document.exitPointerLock(); try{ closeMenu(); }catch(e){ bkgErr(e,'v39open'); } v39render(); }
function v39close(){ var b=$('.bkg-v39'); if(b) b.classList.remove('open'); }
function VB(a,t,c){ return '<button data-v="'+a+'"'+(c?' class="'+c+'"':'')+'>'+t+'</button>'; }
function vI(b,n){ var el=b.querySelector('[data-vi="'+n+'"]'); return el?el.value:''; }
function meter(v,kind){ v=clamp38(v,-1,1); if(kind==='d'){ var w=Math.abs(v)*50; return '<span class="mt '+(v<0?'n':'d')+'"><i style="left:'+(v<0?50-w:50)+'%;width:'+w+'%"></i></span> '+(v>0?'+':'')+Math.round(v*100); } return '<span class="mt"><i style="left:0;width:'+clamp38(v,0,1)*100+'%"></i></span> '+Math.round(v*100); }
function vcard(k,v){ return '<div class="cd"><small>'+k+'</small><b>'+v+'</b></div>'; }
function v39render(auto){ var b=$('.bkg-v39'); if(!b||!b.classList.contains('open')) return; if(auto&&(b._down||(document.activeElement&&b.contains(document.activeElement)&&/INPUT|SELECT/.test(document.activeElement.tagName)))) return;
  var h='<div class="hd"><b>\uD83C\uDF9B 管理中心</b><span class="k">'+fm(CAR?CAR.money:0)+'</span><button data-v="close">✕</button></div><div class="tb">'+V39TABS.map(function(t){ return VB('tab:'+t[0],t[1],t[0]===V39UI.tab?'on':''); }).join('')+'</div><div class="bd">';
  try{ h+=V39V[V39UI.tab](); }catch(e){ bkgErr(e,'v39render'); h+='<p>畫面出錯，請換個分頁。</p>'; } h+='</div>'; if(b._h!==h){ var sc=b.querySelector('.bd'), st=sc?sc.scrollTop:0; b.innerHTML=h; var s2=b.querySelector('.bd'); if(s2) s2.scrollTop=st; b._h=h; } }
function pn(v){ v=Math.round(v); return '<span class="'+(v<0?'neg':'pos')+'">'+(v<0?'-':'+')+fm(Math.abs(v))+'</span>'; }
var V39V={
  home:function(){ var cos=myCos(), funds=0, staff=0; cos.forEach(function(c){ V39.Company.upgrade(c); funds+=c.funds||0; staff+=(c.staff||[]).length; }); var P=PP(), near=nearestTowns(P.x,P.z,1)[0];
    var h='<div class="cards">'+vcard('你的現金',fm(CAR?CAR.money:0))+vcard('黑錢',fm(G38.dirty))+vcard('公司資金合計',fm(funds))+vcard('公司／員工',cos.length+' 家／'+staff+' 人')+vcard('經營天數','第 '+(V39W.day+1)+' 天')+vcard('身分',escHTML(polTitle()))+'</div>';
    if(near){ var s=V39W.seen[near.c.name]||V39.City.stats(near.c.name); if(s) h+='<h4>\uD83D\uDCCD 最近的城市：'+escHTML(near.c.name)+'</h4><div class="cards">'+vcard('人口',s.pop.toLocaleString('en-US'))+vcard('就業率',Math.round(s.emp*100)+'%')+vcard('城市評價',s.rating+' / 100')+vcard('發展等級','Lv.'+s.lv)+'</div>'+VB('city:'+near.c.name,'\uD83C\uDFD9 打開城市管理'); }
    h+='<h4>\uD83C\uDFE2 公司快覽</h4>'+(cos.length?cos.map(function(c){ var cr=V39.Company.credit(c); return '<div class="rw">'+(c.type==='rec'?'♻':c.type==='mine'?'⛏':c.type==='cons'?'\uD83D\uDEA7':'\uD83D\uDE9A')+' <b>'+escHTML(c.name)+'</b>　資金 '+fm(c.funds)+'　信用 '+cr.r+'　員工 '+c.staff.length+'<br><small>'+escHTML(c.msg||'')+'</small> '+VB('co:'+c.id,'管理')+'</div>'; }).join(''):'<p><small>還沒有公司。到任何城市的政府服務中心登記：營造工程、物流運輸、資源回收、採礦。</small></p>');
    h+='<h4>⚙\uFE0F 效能</h4><div class="rw">畫質：'+(typeof PERF==='object'?escHTML(String(PERF.name||PERF.tier||'')):'')+'　v39 模擬：城市每 10 秒、公司每 30 秒、帳本稽核每 2 秒更新，不每幀運算。</div>'; return h; },
  city:function(){ var P=PP(); nearestTowns(P.x,P.z,3).forEach(function(L){ V39.City.ensure(L.c.name); }); var names=Object.keys(V39W.cities); if(!V39UI.city||!V39W.cities[V39UI.city]) V39UI.city=names[0]; var n=V39UI.city; if(!n) return '<p>附近沒有城市。</p>';
    var c=V39W.cities[n], s=V39W.seen[n]||V39.City.stats(n), mayor=V39.City.isMayor(n), last=c.hist[c.hist.length-1];
    var h='<div>'+names.map(function(x){ return VB('city:'+x,escHTML(x),x===n?'on':''); }).join('')+'</div>';
    h+='<div class="cards">'+vcard('人口',s.pop.toLocaleString('en-US')+' <small>上限 '+s.cap.toLocaleString('en-US')+'</small>')+vcard('就業率',Math.round(s.emp*100)+'%')+vcard('工作機會',s.jobs.toLocaleString('en-US'))+vcard('環境品質',s.env)+vcard('公共服務',s.svc)+vcard('城市評價',s.rating)+vcard('發展等級','Lv.'+s.lv)+vcard('市庫',fm(c.funds))+'</div>';
    h+='<h4>\uD83D\uDCC8 需求（正數＝需要更多）</h4><div class="rw">\uD83C\uDFE0 住宅 '+meter(s.dR,'d')+'<br>\uD83C\uDFEA 商業 '+meter(s.dC,'d')+'<br>\uD83C\uDFED 工業 '+meter(s.dI,'d')+'</div>';
    h+='<h4>\uD83D\uDCB0 財政</h4><div class="rw">稅率 '+Math.round(c.tax*100)+'%'+(last?'　上一天：稅收 '+fm(last.inc)+'、支出 '+fm(last.exp):'')+'<br><small>市庫收入：市民稅收＋總部在這裡的公司營業稅 5%。支出：市政與公共建設維護。工程款由市庫支付給營造公司。</small><br>'+
      (mayor?'<small>你是市長：</small>'+VB('tax:'+n+':-1','稅率 −1%')+VB('tax:'+n+':1','稅率 +1%'):'<small>只有這座城市的市長能調稅率、動用市庫（從政路線在「\uD83C\uDFDB 政府與經濟」）。</small>')+'<br><input data-vi="don" type="number" min="100" step="100" placeholder="捐款金額"> '+VB('don:'+n,'\uD83D\uDE4F 捐款給市府')+'</div>';
    h+='<h4>\uD83C\uDFD7 公共建設</h4>'+WORKS39.map(function(W){ return '<div class="rw">'+W[1]+' ×'+c.w[W[0]]+'　<small>'+W[3]+'</small><br>'+(mayor?VB('build:'+n+':'+W[0],'興建（市庫 '+fm(W[2]*(1+c.w[W[0]]*0.5))+'）','go'):'')+'</div>'; }).join('');
    h+='<h4>\uD83D\uDD17 連動</h4><div class="rw"><small>總部在這裡的公司員工 '+s.staff+' 人；附近礦場 '+s.mines+' 座、回收場 '+s.yards+' 座（影響環境）；物流送進來的貨會滿足商業需求；人口越多，回收物來源和貨運訂單越多。</small></div>';
    if(c.hist.length) h+='<h4>\uD83D\uDCC5 最近幾天</h4><table><tr><th>天</th><th>人口</th><th>稅收</th><th>支出</th><th>評價</th></tr>'+c.hist.slice().reverse().map(function(x){ return '<tr><td>'+(x.d+1)+'</td><td>'+x.pop+'</td><td>'+fm(x.inc)+'</td><td>'+fm(x.exp)+'</td><td>'+x.r+'</td></tr>'; }).join('')+'</table>';
    return h; },
  co:function(){ var cos=myCos(); cos.forEach(function(c){ V39.Company.upgrade(c); }); if(!cos.length){ var n0=govNear(); return '<p>還沒有公司。公司要到政府服務中心登記，並且要有對應的行業證照。</p>'+(n0?coRegHTML():VB('nav','\uD83E\uDDED 帶我去最近的政府服務中心')); }
    if(!cos.some(function(c){ return String(c.id)===String(V39UI.co); })) V39UI.co=cos[0].id; var co=cos.filter(function(c){ return String(c.id)===String(V39UI.co); })[0], cr=V39.Company.credit(co), T=CO38[co.type], t=co.pl.today||{r:0,e:0};
    var h='<div>'+cos.map(function(c){ return VB('co:'+c.id,escHTML(c.name),String(c.id)===String(co.id)?'on':''); }).join('')+'</div>';
    h+='<div class="cards">'+vcard(T.n,escHTML(co.town))+vcard('公司資金',fm(co.funds))+vcard('今日損益',pn(t.r-t.e))+vcard('累計營收',fm(co.pl.rev))+vcard('信用評等',cr.r+' <small>'+cr.sc+' 分</small>')+vcard('公司聲望',Math.round(co.rep))+vcard('貸款',fm(co.debt||0))+vcard('員工',co.staff.length+' 人（值班 '+coOnShift(co)+'）')+'</div>';
    h+='<div class="rw">\uD83D\uDCCC '+escHTML(co.msg||'營運中')+(co.job?'<br>\uD83D\uDEA7 '+escHTML(co.job.name)+'：預算 '+fm(co.job.budget):'')+'</div>';
    if(co.type==='log'){ h+='<h4>\uD83D\uDE9A 訂單與車輛</h4>'+(co.orders.filter(function(o){ return !o.done; }).map(function(o){ var tr=(co.trips||[]).filter(function(x){ return x.oid===o.id; })[0]; return '<div class="rw">→ '+escHTML(o.to)+'　'+o.k+' '+o.w+' 噸　'+o.dist+' 公尺　運費 '+fm(o.pay)+'<br><small>'+(tr?'\uD83D\uDE9A 運送中，約 '+Math.max(0,tr.left)+' 秒到':'等待司機')+'</small></div>'; }).join('')||'<small>沒有訂單</small>'); }
    h+='<h4>\uD83D\uDCBC 財務</h4><div class="rw"><input data-vi="amt" type="number" min="100" step="100" placeholder="金額"> '+VB('inj:'+co.id,'注資')+VB('div:'+co.id,'領股利')+VB('loan:'+co.id,'貸款')+VB('pay:'+co.id,'還款')+'<br><small>可借額度 '+fm(Math.max(0,cr.lim-(co.debt||0)))+'；每天利息 1%。營收要繳 5% 營業稅給總部城市。</small></div>';
    var days=co.pl.days||[]; if(days.length) h+='<table><tr><th>天</th><th>收入</th><th>支出</th><th>損益</th></tr>'+days.slice().reverse().map(function(d){ return '<tr><td>'+(d.d+1)+'</td><td>'+fm(d.r)+'</td><td>'+fm(d.e)+'</td><td>'+pn(d.r-d.e)+'</td></tr>'; }).join('')+'</table>';
    h+='<h4>\uD83D\uDC77 員工</h4>'+(co.staff.length?'<table><tr><th>姓名</th><th>職位</th><th>技能</th><th>效率</th><th>士氣</th><th>薪資/分</th><th>班別</th><th></th></tr>'+co.staff.map(function(s){ return '<tr><td>'+escHTML(s.nm)+(onShift(s)?' \uD83D\uDFE2':'')+'</td><td>'+roleInfo(co.type,s.role)[1]+'</td><td>'+Math.round(s.skill*100)+'</td><td>'+Math.round(staffEff(s)*100)+'%</td><td>'+Math.round(s.mor)+'</td><td>'+fm(s.wage)+'</td><td>'+(s.sh==='n'?'夜班':'日班')+'</td><td>'+VB('wage:'+co.id+':'+s.id+':1','加薪')+VB('sh:'+co.id+':'+s.id,'換班')+VB('fire:'+co.id+':'+s.id,'資遣','no')+'</td></tr>'; }).join('')+'</table><small>日班 7–19 點、夜班 19–7 點（夜班薪水 ×1.2）。士氣太低會離職；薪水低於期望會降士氣。</small>':'<p><small>還沒有員工。</small></p>');
    h+='<h4>➕ 招募</h4>'+ROLES39[co.type].map(function(R){ return '<div class="rw"><b>'+R[1]+'</b>　<small>'+R[3]+'</small><br>'+V39.Company.cands(co,R[0]).map(function(p,i){ return VB('hire:'+co.id+':'+R[0]+':'+i,escHTML(p.nm)+'・技能 '+Math.round(p.skill*100)+'・'+fm(p.wage)+'/分','go'); }).join('')+'</div>'; }).join('');
    h+='<h4>\uD83C\uDFF7 資產</h4><div class="rw">'+([co.yard?'♻ 回收場（'+Math.round(co.yard.x)+', '+Math.round(co.yard.z)+'）':'',co.claim?'⛏ 礦區 25×25':'',co.job?'\uD83D\uDEA7 進行中工程':'',(co.delivered?'\uD83D\uDE9A 已完成配送 '+co.delivered+' 趟':''),(co.jobsDone?'✅ 已完工 '+co.jobsDone+' 件':'')].filter(Boolean).join('<br>')||'<small>還沒有固定資產（回收場、礦區在「\uD83C\uDFDB 政府與經濟 → 公司」建立）</small>')+'</div>';
    if(co.type==='cons'||co.type==='log') h+=VB('auto:'+co.id,co.auto?'⏸ 暫停自動接單':'▶ 恢復自動接單');
    if(govNear()) h+='<h4>➕ 登記新公司</h4>'+coRegHTML(); return h; },
  led:function(){ var F=V39UI.led, L=Economy.ledger(F==='all'?null:F,80), opts=[['all','全部'],['player','我的現金'],['black','黑錢']].concat(myCos().map(function(c){ return ['co:'+c.id,c.name]; }));
    return '<div>'+opts.map(function(o){ return VB('led:'+o[0],escHTML(o[1]),o[0]===F?'on':''); }).join('')+'</div><table><tr><th>時間</th><th>從</th><th>到</th><th>金額</th><th>摘要</th></tr>'+L.map(function(t){ var d=new Date(t.t); return '<tr><td>'+d.getHours()+':'+('0'+d.getMinutes()).slice(-2)+'</td><td>'+escHTML(acctName(t.from))+'</td><td>'+escHTML(acctName(t.to))+'</td><td>'+fm(t.amt)+'</td><td><small>'+escHTML(t.why)+'</small></td></tr>'; }).join('')+'</table>'+(L.length?'':'<p><small>還沒有紀錄</small></p>')+'<p><small>所有收支都經過統一經濟系統；舊系統直接加減的錢會被稽核記成「其他收支」。最多保留最近 300 筆。</small></p>'; },
  road:function(){ var P=[['Phase 1 核心架構','完成','版本化存檔、統一經濟、公司（資金・員工・損益・信用）、城市資料、管理中心'],['Phase 2 產業經營','規劃中','工程合約擴充（坑洞、拓寬、橋梁、隧道）、八種工廠、倉儲物流、農業畜牧'],['Phase 3 世界模擬','規劃中','NPC 生活排程、交通車道與壅塞、電力網'],['Phase 4 娛樂探索','規劃中','隱藏地點、遊樂設施、觀光與遊客'],['Phase 5 多人市場','規劃中','房主驗證帳本、權限分級、合作公司'],['Phase 6 全面測試','規劃中','效能、手機、Blogger 部署']];
    return '<p>v39 依規格分階段開發，每個階段都是可以遊玩、測試過的版本。</p>'+P.map(function(p){ return '<div class="rw"><b>'+p[0]+'</b>　'+(p[1]==='完成'?'✅ ':'⏳ ')+p[1]+'<br><small>'+p[2]+'</small></div>'; }).join(''); } };
function coRegHTML(){ return '<div class="rw"><input data-vi="cname" placeholder="公司名稱（可空白）" maxlength="16"><br>'+[['cons','\uD83D\uDEA7 營造工程（營造業登記）'],['log','\uD83D\uDE9A 物流運輸（汽車貨運業執照）'],['rec','♻ 資源回收（甲級清除許可）'],['mine','⛏ 採礦（礦業執照）']].map(function(x){ return VB('reg:'+x[0],x[1]+' '+fm(CO38[x[0]].fee),'go'); }).join('')+'</div>'; }
function v39act(a,b){ var p=a.split(':'), k=p[0], v=p[1], w=p[2], x=p[3];
  if(k==='close'){ v39close(); return; } if(k==='tab'){ V39UI.tab=v; } else if(k==='nav'){ v39close(); navToGov(); return; }
  else if(k==='city'){ V39UI.tab='city'; V39UI.city=v; } else if(k==='co'){ V39UI.tab='co'; V39UI.co=v; } else if(k==='led'){ V39UI.led=a.slice(4); }
  else if(k==='tax'){ var c=V39W.cities[v]; if(c) V39.City.setTax(v,c.tax+(+w)/100); } else if(k==='build'){ V39.City.build(v,w); } else if(k==='don'){ var amt=+vI(b,'don'); if(amt>0) V39.City.donate(v,amt); }
  else if(k==='reg'){ coNew(v,vI(b,'cname')); }
  else { var co=myCos().filter(function(c){ return String(c.id)===v; })[0]; if(!co){ v39render(); return; } var amt2=+vI(b,'amt');
    if(k==='inj'&&amt2>0) V39.Company.inject(co,amt2); else if(k==='div'&&amt2>0) V39.Company.dividend(co,amt2); else if(k==='loan'&&amt2>0) V39.Company.loan(co,amt2); else if(k==='pay'&&amt2>0) V39.Company.repay(co,amt2);
    else if(k==='hire') V39.Company.hire(co,w,+x); else if(k==='fire'){ ask('確定資遣？會付一個月薪水的資遣費',function(){ V39.Company.fire(co,w); v39render(); }); return; }
    else if(k==='wage'){ var s=co.staff.filter(function(q){ return q.id===w; })[0]; if(s){ s.wage=Math.round(s.wage*1.1); s.mor=clamp38(s.mor+10,0,100); toast(s.nm+' 加薪到 '+fm(s.wage)+'/分鐘'); } }
    else if(k==='sh'){ var s2=co.staff.filter(function(q){ return q.id===w; })[0]; if(s2) s2.sh=s2.sh==='n'?'d':'n'; } else if(k==='auto'){ co.auto=!co.auto; } }
  g38Save(); v39SaveP(); v39render(); }
/* 選單按鈕（放在「政府與經濟」前面），面板開著時每秒更新數字 */
(function(){ var c=$('[data-x=g38]')||$('[data-act=career]'); if(!c) return; var b=document.createElement('button'); b.textContent='\uD83C\uDF9B 管理中心'; b.setAttribute('data-x','v39'); b.addEventListener('click',function(e){ e.stopPropagation(); v39open(); }); c.parentNode.insertBefore(b,c); })();
setInterval(function(){ try{ v39render(true); }catch(e){ bkgErr(e,'v39 ui'); } },1000);

/* ================= v39 Phase 2：工廠生產、農牧經營、倉儲與內部調撥、工程工項擴充 ================= */
(function(){ var G={steel:['鋼材','噸',900],pellet:['塑膠粒','公斤',25],log:['原木','根',60],plank:['木板','片',30],agg:['骨材','噸',40],conc:['預拌混凝土','立方',180],asph:['瀝青混凝土','噸',220],chip:['電子零件','個',400],rpaper:['再生紙','公斤',12],
    grain:['穀物','公斤',8],veg:['蔬菜','公斤',12],milk:['牛奶','公升',18],egg:['雞蛋','顆',4],meat:['肉品','公斤',120],feed:['飼料','公斤',6],food:['加工食品','箱',160]};
  Object.keys(G).forEach(function(k){ GD38[k]={n:G[k][0],u:G[k][1],p:G[k][2],i:1}; if(!(G38.mkt[k]>0)) G38.mkt[k]=1; }); })();
LIC38.fac={n:'工廠登記證',fee:3000,q:'safety',d:'經營工廠（鋼鐵、塑膠、木材、砂石、食品、電子、回收加工、建材）'};
CO38.fac={n:'工廠',lic:'fac',fee:8000,wage:450}; CO38.agri={n:'農牧場',lic:'farm',fee:3000,wage:320};
ROLES39.fac=[['oper','作業員',450,'操作生產線，人越多產量越高'],['tech','維修技師',600,'每輪修復設備、降低故障']];
ROLES39.agri=[['hand','農場工人',320,'餵食、收集牛奶雞蛋（每人照顧約 20 頭）'],['vet','獸醫',650,'維持動物健康、提高繁殖']];
ROLES39.cons.push(['eng','工地主任',700,'品質評分 +8、可以承接基礎工程']);
var FAC39={steel:{n:'\uD83D\uDD25 鋼鐵廠',kw:60,R:[{in:{fe:2,coal:1},out:{steel:1}}]},plastic:{n:'\uD83E\uDDEA 塑膠廠',kw:30,R:[{in:{plas:20},out:{pellet:15}}]},wood:{n:'\uD83E\uDEB5 木材加工廠',kw:20,R:[{in:{log:2},out:{plank:6}}]},
  sand:{n:'⛰ 砂石廠',kw:25,R:[{in:{sand:4},out:{agg:3}}]},food:{n:'\uD83E\uDD6B 食品工廠',kw:30,R:[{in:{grain:6,milk:2},out:{food:2}},{in:{meat:2,veg:4},out:{food:3}},{in:{egg:12,grain:4},out:{food:2}}]},
  elec:{n:'\uD83D\uDD0C 電子加工廠',kw:40,R:[{in:{ew:6,cu:1},out:{chip:3}}]},recyc:{n:'♻ 資源回收加工廠',kw:20,R:[{in:{paper:20},out:{rpaper:16}},{in:{iron:40},out:{steel:1}},{in:{plas:20},out:{pellet:12}}]},
  build:{n:'\uD83E\uDDF1 建材工廠',kw:35,R:[{in:{agg:3,steel:1},out:{conc:8}},{in:{agg:4,coal:1},out:{asph:4}}]}};
var ANI39={cow:{n:'\uD83D\uDC04 乳牛',buy:2500,feed:2,out:'milk',q:3,br:0.02},chick:{n:'\uD83D\uDC14 蛋雞',buy:120,feed:0.2,out:'egg',q:1,br:0.1},pig:{n:'\uD83D\uDC16 肉豬',buy:900,feed:1.5,out:null,q:0,br:0.06,meat:60}};
var EQUIP39={mill:['瀝青刨除機',90000],roller:['壓路機',60000],excav:['挖土機',80000],dump:['傾卸車',45000]};
var JOBK39={repave:{n:'道路重鋪',eq:['mill','roller'],per:22,mat:{asph:0.15}},pothole:{n:'道路坑洞修補',eq:['roller'],per:60,mat:{asph:0.3}},widen:{n:'道路拓寬',eq:['excav','roller'],per:35,mat:{asph:0.2,agg:0.1}},found:{n:'建築基礎（開挖＋灌漿）',eq:['excav','dump'],per:30,mat:{conc:0.3},eng:1}};
var CONC39=(function(){ var f=0; for(var i=1;i<BLK.length;i++){ var b=BLK[i]; if(b&&b.n&&b.n.indexOf('混凝土')>=0&&b.n.indexOf('濕')<0){ f=i; break; } } return f||8; })();
/* ---- 倉儲：每家公司有倉庫容量，可以升級；公司之間可以調撥（自己有物流公司就派車，否則外包 5%） ---- */
function whCap(co){ return 400*(co.whLv||1); }
function whUsed(co){ var n=0; [co.stock,co.pk].forEach(function(b){ Object.keys(b||{}).forEach(function(k){ n+=b[k]; }); }); return Math.round(n); }
function whRoom(co){ return Math.max(0,whCap(co)-whUsed(co)); }
function mktTrade(k,q,buy){ var m=G38.mkt[k]||1, imp=Math.min(0.08,q*GD38[k].p/250000); G38.mkt[k]=clamp38(m*(buy?1+imp:1-imp),0.5,1.8); }
function coBuy(co,k,q,why){ q=Math.round(q*10)/10; if(!(q>0)) return true; if(whRoom(co)<q){ co.msg='倉庫滿了，買不進'+GD38[k].n; return false; } var cost=Math.round(q*gdPrice(k)*1.05)+20; if(!coPay(co,cost,why||('採購 '+GD38[k].n+' '+q))) { co.msg='公司資金不夠採購'+GD38[k].n; return false; } gdAdd(co.stock,k,q); mktTrade(k,q,true); return true; }
function coSell(co,k,q,f){ q=Math.min(q,co.stock[k]||0); if(!(q>0)) return 0; var v=Math.round(q*gdPrice(k)*(f||0.95)); gdAdd(co.stock,k,-q); mktTrade(k,q,false); Economy.deposit('co:'+co.id,v,'出售 '+GD38[k].n+' '+q+' '+GD38[k].u,null,'rev'); return v; }
function coTransfer(a,b,k,q){ q=Math.round(Math.min(q,a.stock[k]||0)*10)/10; if(!(q>0)){ toast('庫存不夠'); return; } if(whRoom(b)<q){ toast('「'+b.name+'」倉庫放不下'); return; } var L=myCos('log').filter(function(c){ return c.staff&&c.staff.some(function(s){ return s.role==='driver'; }); })[0];
  gdAdd(a.stock,k,-q); if(L&&L!==a&&L!==b){ L.orders=L.orders||[]; var dist=Math.round(Math.hypot(((a.yard||a.fac||{}).x||0)-((b.yard||b.fac||{}).x||0),((a.yard||a.fac||{}).z||0)-((b.yard||b.fac||{}).z||0)))||300; L.orders.push({id:'i'+Date.now().toString(36),internal:1,fa:a.id,fb:b.id,ik:k,iq:q,to:b.town,k:GD38[k].n,w:Math.max(1,Math.round(q/50)),dist:dist,pay:Math.round(80+dist*0.2),due:Math.round(dist/5+120),taken:0}); toast('\uD83D\uDE9A 已交給「'+L.name+'」配送 '+GD38[k].n+' '+q+' 到「'+b.name+'」'); }
  else { var fee=Math.round(q*gdPrice(k)*0.05)+50; if(!coPay(a,fee,'外包物流費')) { gdAdd(a.stock,k,q); toast('公司資金不夠付物流費'); return; } gdAdd(b.stock,k,q); toast('\uD83D\uDCE6 已外包配送 '+GD38[k].n+' '+q+' 到「'+b.name+'」（物流費 '+fm(fee)+'）'); } g38Save(); }
/* 物流公司送達內部調撥：貨物入庫、向寄件公司收運費 */
var _logWork39=logWork; logWork=function(co){ _logWork39(co);
  co.orders.forEach(function(o){ if(!o.internal||!o.done||o.paid) return; o.paid=1; var b=G38.co.filter(function(c){ return c.id===o.fb; })[0], a=G38.co.filter(function(c){ return c.id===o.fa; })[0]; if(b){ gdAdd(b.stock,o.ik,o.iq); } if(a) Economy.transfer('co:'+a.id,'co:'+co.id,o.pay,'內部運費',null,'rev'); }); };
/* logWork 內建的運費入帳是外部收入；內部單改由寄件公司付，所以先把內部單的外部入帳扣回來 */
var _ctx39=Economy.createTransaction; Economy.createTransaction=function(o){ if(o&&o.ref&&String(o.ref).indexOf('trip:i')===0&&o.from==='world') return {ok:true,id:'internal'}; return _ctx39(o); };
/* ---- 實體設施：工廠廠房、畜牧場（放在玩家附近的空地） ---- */
D('FAC39','工廠廠房 16×12（v39 工廠經營）','fact',16,12,22,function(){ var p=[]; p.push([bx(16,0.3,12,0,0.15,0),1]); p.push([bx(14,5.6,9,0,3.1,-1),0]);
  var sh=new T.Shape(); sh.moveTo(-7.3,0); sh.lineTo(7.3,0); sh.lineTo(7.3,0.4); sh.lineTo(0,2.2); sh.lineTo(-7.3,0.4); sh.closePath(); var g=new T.ExtrudeGeometry(sh,{depth:9.4,bevelEnabled:false}); g.translate(0,5.9,-5.7); p.push([g,2]);
  for(var i=0;i<4;i++) p.push([bx(2.2,0.05,0.9,-4.5+i*3,7.2,-1),4]); p.push([bx(4,3.8,0.1,-3,2.2,3.55),1]); for(var j=0;j<6;j++) p.push([bx(3.9,0.06,0.04,-3,0.6+j*0.6,3.62),2]);
  p.push([cyl(0.55,0.7,6,12,5,6,-3.5),2]); p.push([cyl(0.6,0.6,0.4,12,5,9.1,-3.5),3]); for(var w=0;w<3;w++) p.push([bx(1.4,1.2,0.08,2+w*1.9,3.6,3.56),4]);
  p.push([bx(5,1.0,0.1,3.4,5.2,3.6),5]); p.push([bx(3,0.9,4,5.5,0.75,6.2-1),3]); return {parts:p}; },{acc:[ACC.dark,ACC.steel,ACC.redglow,ACC.glass,SM({color:0x2a62c9,roughness:0.5,emissive:0x0a1a3a})],dc:9});
D('BARN39','畜牧場 16×12（牛舍・雞舍・飼料塔）','fact',16,12,20,function(){ var p=[]; p.push([bx(16,0.2,12,0,0.1,0),5]); p.push([bx(9,4.2,7,-3,2.3,-1.5),0]);
  var sh=new T.Shape(); sh.moveTo(-4.8,0); sh.lineTo(4.8,0); sh.lineTo(0,2.6); sh.closePath(); var g=new T.ExtrudeGeometry(sh,{depth:7.4,bevelEnabled:false}); g.translate(-3,4.4,-5.2); p.push([g,1]);
  p.push([bx(3,3.2,0.1,-3,1.8,2.05),2]); p.push([bx(0.12,3.2,0.12,-3,1.8,2.1),3]); p.push([cyl(1.3,1.3,7,14,5.2,3.7,-3.5),3]); p.push([sph(1.32,5.2,7.2,-3.5,14,8),3]);
  for(var x=-7.6;x<=7.6;x+=1.9){ p.push([bx(0.14,1.2,0.14,x,0.8,5.8),4]); } p.push([bx(15.4,0.1,0.08,0,1.2,5.8),4]); p.push([bx(15.4,0.1,0.08,0,0.7,5.8),4]); p.push([bx(4.5,1.6,3.0,4.5,1.0,2.6),0]);
  return {parts:p}; },{acc:[SM({color:0x6b3a2a,roughness:0.8}),ACC.white,ACC.dark,ACC.steel,SM({color:0x8a6a3a,roughness:0.9})],dc:11});
function siteBuild(co,t,key,cost,what){ if(siteOK(co,t,key)){ toast(what+'已經蓋好了'); return; } if(S.driving){ toast('先下車'); return; }
  var P=PP(), d=DEF[t], W=Math.ceil(d.w/VS), Dp=Math.ceil(d.d/VS), best=null;
  for(var ring=1;ring<=6&&!best;ring++) for(var a=0;a<8;a++){ var ang=a*Math.PI/4, x=Math.round((P.x+Math.cos(ang)*(10+ring*12))/VS)*VS, z=Math.round((P.z+Math.sin(ang)*(10+ring*12))/VS)*VS, vx=Math.floor(x/VS), vz=Math.floor(z/VS), lo=1e9, hi=-1e9, wet=false, town=false;
    for(var i=0;i<W;i++) for(var j=0;j<Dp;j++){ var sy=surfaceY(vx+i,vz+j), tt=getVoxel(vx+i,sy,vz+j); if(tt===73) wet=true; if(tt===39||tt===41||tt===38) town=true; lo=Math.min(lo,sy); hi=Math.max(hi,sy); }
    if(wet||town||hi-lo>4) continue; var hitP=false; pieces.forEach(function(q){ if(hitP) return; var dq=DEF[q.t]; if(!dq) return; var dm=dims(dq,q.r); if(q.x<x+d.w+2&&q.x+dm[0]>x-2&&q.z<z+d.d+2&&q.z+dm[1]>z-2) hitP=true; }); if(hitP) continue; var cand={x:x,z:z,vx:vx,vz:vz,gy:Math.round((lo+hi)/2),v:hi-lo}; if(!best||cand.v<best.v) best=cand; }
  if(!best){ toast('附近找不到能整地的空地（避開水面、道路），換個地方再試'); return; } if(!coPay(co,cost,'興建'+what+'（含整地）')){ toast('公司資金不夠（需要 '+fm(cost)+'，先注資）'); return; }
  for(var i2=0;i2<W;i2++) for(var j2=0;j2<Dp;j2++){ var X=best.vx+i2, Z=best.vz+j2, sy2=surfaceY(X,Z); for(var y=best.gy+1;y<=Math.max(sy2,best.gy)+12;y++) if(getVoxel(X,y,Z)) setVoxel(X,y,Z,0); for(var y2=sy2+1;y2<=best.gy;y2++) setVoxel(X,y2,Z,2); setVoxel(X,best.gy,Z,40); }
  var Y=Math.round((best.gy+1)*VH/PH); if(addPiece({t:t,x:best.x,y:Y,z:best.z,r:0,c:d.dc,m:0},false)===false){ Economy.deposit('co:'+co.id,cost,'興建失敗退款',null,'refund'); toast('⚠ 這塊地放不下'+what+'，已退款，換個地方再試'); return; } co[key]={x:best.x,y:Y,z:best.z}; flushUrgent(); changed(); toast('\uD83C\uDFD7 「'+co.name+'」'+what+'完工！'); g38Save(); }
function siteOK(co,t,key){ if(!co[key]) return false; var ok=false; pieces.forEach(function(q){ if(!ok&&q.t===t&&q.x===co[key].x&&q.z===co[key].z) ok=true; }); return ok; }
/* ---- 工廠生產 ---- */
function facWork(co){ var F=FAC39[co.sub]; if(!F) return; if(!siteOK(co,'FAC39','fac')){ co.msg='還沒有廠房：在管理中心按「興建廠房」'; return; } if(!licOK('fac')){ co.msg='沒有工廠登記證，不能開工'; return; }
  co.cond=clamp38(co.cond===undefined?100:co.cond,0,100); var tech=coStaffPower(co,'tech'); co.cond=Math.min(100,co.cond+tech*2.5); if(co.cond<=0){ co.msg='⚠ 設備故障停機，需要維修'; return; }
  var R=F.R[co.rec||0]||F.R[0], pw=coStaffPower(co,'oper'); if(!pw){ co.msg=coOnShift(co)?'沒有作業員':'下班時間'; return; } var pr=typeof powRatio==='function'?powRatio(co.town):1; if(pr<0.15){ co.msg='⚡ '+co.town+' 停電，工廠停工'; return; } var want=Math.max(1,Math.round(pw*2*(co.cond<30?0.5:1)*Math.min(1,pr)));
  if(co.autoBuy!==false) Object.keys(R.in).forEach(function(k){ var need=R.in[k]*want-(co.stock[k]||0); if(need>0) coBuy(co,k,need,'自動補料 '+GD38[k].n); });
  var n=want; Object.keys(R.in).forEach(function(k){ n=Math.min(n,Math.floor((co.stock[k]||0)/R.in[k])); }); var outQ=0; Object.keys(R.out).forEach(function(k){ outQ+=R.out[k]; }); if(co.autoSell===false) n=Math.min(n,Math.floor(whRoom(co)/Math.max(1,outQ)));
  if(n<=0){ co.msg='原料不夠或倉庫滿了'; return; } var bill=Math.round(F.kw*1.5*n/want+F.kw*0.5); var ec=typeof powSeller==='function'?powSeller(co.town):null; if(ec&&ec!==co){ if(!Economy.transfer('co:'+co.id,'co:'+ec.id,bill,'購電（'+F.kw+' kW）',null,'rev').ok){ co.msg='付不出電費，停工'; return; } } else if(!coPay(co,bill,'工業用電（'+F.kw+' kW）')){ co.msg='付不出電費，停工'; return; }
  Object.keys(R.in).forEach(function(k){ gdAdd(co.stock,k,-R.in[k]*n); }); Object.keys(R.out).forEach(function(k){ gdAdd(co.stock,k,R.out[k]*n); }); co.cond=Math.max(0,co.cond-1.2*n/Math.max(1,want)-0.6); co.made=(co.made||0)+n;
  if(co.autoSell!==false) Object.keys(R.out).forEach(function(k){ coSell(co,k,co.stock[k]||0,0.95); });
  co.msg='生產中：'+n+' 批（'+Object.keys(R.out).map(function(k){ return GD38[k].n; }).join('、')+'）　設備 '+Math.round(co.cond)+'%'; }
function facRepair(co){ var need=100-(co.cond||0); if(need<1){ toast('設備狀況良好'); return; } var cost=Math.round(need*120); if(coPay(co,cost,'設備維修')){ co.cond=100; toast('\uD83D\uDD27 設備修好了（'+fm(cost)+'）'); } else toast('公司資金不夠'); }
/* ---- 農牧場 ---- */
function agriWork(co){ co.herd=co.herd||{cow:{ad:0,yg:0,hp:100},chick:{ad:0,yg:0,hp:100},pig:{ad:0,yg:0,hp:100}}; if(!siteOK(co,'BARN39','barn')){ co.msg='還沒有畜牧場：在管理中心按「興建畜牧場」'; return; }
  var hands=coStaffPower(co,'hand'), vet=coStaffPower(co,'vet'), cap=hands*20, tot=0, made={}; Object.keys(ANI39).forEach(function(k){ tot+=co.herd[k].ad+co.herd[k].yg; });
  var care=tot?Math.min(1,cap/tot):1, feedNeed=0; Object.keys(ANI39).forEach(function(k){ var h=co.herd[k]; feedNeed+=(h.ad+h.yg*0.5)*ANI39[k].feed; }); feedNeed=Math.round(feedNeed*10)/10;
  if(feedNeed>0){ var have=co.stock.feed||0; if(have<feedNeed&&(co.stock.grain||0)>0){ var g=Math.min(co.stock.grain,feedNeed-have); gdAdd(co.stock,'grain',-g); gdAdd(co.stock,'feed',g); } if((co.stock.feed||0)<feedNeed&&co.autoBuy!==false) coBuy(co,'feed',feedNeed-(co.stock.feed||0),'自動採購飼料'); }
  var fed=feedNeed?Math.min(1,(co.stock.feed||0)/feedNeed):1; if(feedNeed) gdAdd(co.stock,'feed',-Math.min(co.stock.feed||0,feedNeed)); if(tot) coPay(co,Math.round(tot*2),'動物飲水與水電');
  Object.keys(ANI39).forEach(function(k){ var A=ANI39[k], h=co.herd[k]; if(!h.ad&&!h.yg) return; h.hp=clamp38(h.hp+(fed>=1?4:-15*(1-fed))+(care<1?-6*(1-care):1)+vet*3,0,100);
    var dead=h.hp<25?Math.ceil((h.ad+h.yg)*0.1):0; if(dead){ var dy=Math.min(dead,h.yg); h.yg-=dy; h.ad=Math.max(0,h.ad-(dead-dy)); co.rep=Math.max(0,co.rep-2); }
    var gr=Math.ceil(h.yg*0.25); h.yg-=gr; h.ad+=gr; if(h.hp>70&&h.ad>=2) h.yg+=Math.floor(h.ad*A.br*(1+vet*0.3)+Math.random()); if(A.out){ var q=Math.round(h.ad*A.q*care*(h.hp/100)); if(q>0&&whRoom(co)>=q){ gdAdd(co.stock,A.out,q); made[A.out]=(made[A.out]||0)+q; } } });
  if(co.autoSell!==false){ ['milk','egg'].forEach(function(k){ if((co.stock[k]||0)>50) coSell(co,k,co.stock[k]-20,0.95); }); }
  co.msg='飼養 '+tot+' 頭（照顧量 '+Math.round(care*100)+'%、餵食 '+Math.round(fed*100)+'%）'+(Object.keys(made).length?'　產出：'+gdList(made):''); }
function agriBuy(co,k,n){ var A=ANI39[k]; if(!siteOK(co,'BARN39','barn')){ toast('先興建畜牧場'); return; } var cost=A.buy*n; if(!coPay(co,cost,'購買'+A.n.slice(2)+' ×'+n)){ toast('公司資金不夠（需要 '+fm(cost)+'）'); return; } co.herd=co.herd||{cow:{ad:0,yg:0,hp:100},chick:{ad:0,yg:0,hp:100},pig:{ad:0,yg:0,hp:100}}; co.herd[k].yg+=n; toast('\uD83D\uDC23 買進 '+n+' 隻'+A.n.slice(2)+'（幼體，養大後開始生產）'); g38Save(); }
function agriSlaughter(co){ var h=co.herd&&co.herd.pig; if(!h||!h.ad){ toast('沒有成年肉豬'); return; } var n=h.ad, q=n*ANI39.pig.meat; if(whRoom(co)<q){ toast('倉庫放不下'); return; } h.ad=0; gdAdd(co.stock,'meat',q); toast('\uD83E\uDD69 '+n+' 頭肉豬送屠宰場，得到肉品 '+q+' 公斤'); g38Save(); }
/* 收割機賣作物：有農牧場時可以選擇「作物入庫」，並記錄輪作（連續種同一種作物地力下降） */
var _sell39=v37SellCrops; v37SellCrops=function(gw,gc){ var co=myCos('agri').filter(function(c){ return c.intake; })[0]; if(!co) return _sell39(gw,gc);
  var maj=gw>=gc?'w':'c'; co.fert=co.fert||1; if(co.lastCrop===maj) co.fert=Math.max(0.6,co.fert-0.06); else if(co.lastCrop) co.fert=Math.min(1.2,co.fert+0.1); co.lastCrop=maj;
  var g=Math.round(gw*3*co.fert), v=Math.round(gc*1.2*co.fert); if(g) gdAdd(co.stock,'grain',g); if(v) gdAdd(co.stock,'veg',v); toast('\uD83C\uDF3E 作物入庫「'+co.name+'」：穀物 '+g+' 公斤、蔬菜 '+v+' 公斤（地力 '+Math.round(co.fert*100)+'%'+(co.fert<0.95?'，建議輪作':'')+'）'); g38Save(); return true; };
/* ---- 工程：更多工項、設備、材料 ---- */
function consPick(co){ var ks=Object.keys(JOBK39).filter(function(k){ return (!JOBK39[k].eng||coStaffPower(co,'eng')>0||(co.staff||[]).some(function(s){ return s.role==='eng'; })); }); var pref=co.jpref&&JOBK39[co.jpref]?co.jpref:null; return pref||ks[(co.jrot||0)%ks.length]; }
function consJob39(co,kind){ var J=consJob(co); if(!J) return null; var K=JOBK39[kind];
  if(kind==='pothole'){ J.cells=J.cells.filter(function(q,i){ return i%5===0; }).slice(0,10); J.cells.forEach(function(q){ setVoxel(q.x,q.y,q.z,0); q.steps=[[0,PACKED],[0,ASPH],[0,ROAD]]; }); }
  else if(kind==='widen'){ var seen={}, out=[]; J.cells.forEach(function(q){ seen[q.x+','+q.z]=1; }); J.cells.forEach(function(q){ [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){ var x=q.x+d[0], z=q.z+d[1], k=x+','+z; if(seen[k]) return; seen[k]=1; var sy=surfaceY(x,z), t=getVoxel(x,sy,z); if(Math.abs(sy-q.y)<=1&&t!==39&&t!==41&&t!==38&&t!==73&&t!==0) out.push({x:x,y:q.y,z:z,steps:[[1,0],[2,0],[0,PACKED],[0,ASPH],[0,ROAD]],st:0}); }); }); J.cells=out.slice(0,30); }
  else if(kind==='found'){ var t=townByName(co.town), c0=townCenter(t), rr=hrand(J.x+':'+J.z), cells=[], bx0=0, bz0=0;
    for(var tries=0;tries<12&&cells.length<30;tries++){ var ang=rr()*Math.PI*2, dist=t.N*TP*(0.55+rr()*0.25); bx0=Math.floor(c0.x/VS+Math.cos(ang)*dist); bz0=Math.floor(c0.z/VS+Math.sin(ang)*dist); cells=[];
      for(var a=0;a<6;a++) for(var b=0;b<6;b++){ var x=bx0+a, z=bz0+b, sy=surfaceY(x,z), tq=getVoxel(x,sy,z); if(sy<4||tq===73||tq===39||tq===41||tq===38) continue; cells.push({x:x,y:sy,z:z,steps:[[1,0],[0,0],[-1,0],[-1,CONC39]],st:0}); } }
    J.cells=cells; J.name=co.town+' 郊區建築基礎 6×6'; J.x=bx0*VS; J.z=bz0*VS; }
  else J.cells.forEach(function(q){ q.steps=q.ctr?[[0,PACKED],[0,ASPH],[0,ROAD],[0,ROADLINE]]:[[0,PACKED],[0,ASPH],[0,ROAD]]; });
  if(J.cells.length<4) return null; J.kind=kind; J.id=Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36); if(kind!=='found') J.name=co.town+' '+K.n+' '+J.cells.length+' 格'; J.budget=Math.round(J.cells.length*K.per*(1+(co.rep-50)/200));
  var mat={}; Object.keys(K.mat).forEach(function(k){ mat[k]=Math.round(K.mat[k]*J.cells.length*10)/10; }); J.mat=mat; return J; }
function consMat(co,J){ var ok=true; Object.keys(J.mat||{}).forEach(function(k){ if(!ok) return; var need=J.mat[k]-(co.stock[k]||0); if(need>0){ var src=myCos('fac').filter(function(f){ return (f.stock[k]||0)>=need; })[0]; if(src){ gdAdd(src.stock,k,-need); gdAdd(co.stock,k,need); Economy.transfer('co:'+co.id,'co:'+src.id,Math.round(need*gdPrice(k)),'向自家工廠調料 '+GD38[k].n,null,'rev'); } else if(!coBuy(co,k,need,'工程材料 '+GD38[k].n)) ok=false; } });
  if(ok) Object.keys(J.mat||{}).forEach(function(k){ gdAdd(co.stock,k,-J.mat[k]); }); return ok; }
consWork=function(co){ co.eq=co.eq||{}; if(!co.job){ if(!co.auto) return; if(!licOK('cons')){ co.msg='沒有營造業登記，施工隊不能開工'; return; } var kind=consPick(co), K=JOBK39[kind], miss=K.eq.filter(function(e){ return !co.eq[e]; });
    var J=consJob39(co,kind); co.jrot=(co.jrot||0)+1; if(!J){ if(co.jpref) co.msg='附近找不到適合「'+JOBK39[kind].n+'」的地點'; return; } if(!consMat(co,J)){ co.msg='材料不夠（'+gdList(J.mat)+'），公司資金也不夠採購'; return; } J.slow=miss.length?1+miss.length*0.8:1; co.job=J; toast('\uD83D\uDEA7 「'+co.name+'」接到工程：'+J.name+(miss.length?'（缺少設備：'+miss.map(function(e){ return EQUIP39[e][0]; }).join('、')+'，進度變慢）':'')); return; }
  var J=co.job; J.cells.forEach(function(q){ if(!q.steps) q.steps=q.ctr?[[0,PACKED],[0,ASPH],[0,ROAD],[0,ROADLINE]]:[[0,PACKED],[0,ASPH],[0,ROAD]]; });
  var pw=Math.round((coStaffPower(co,'crew')*3+coStaffPower(co,'op')*6+coStaffPower(co,'eng')*2)/(J.slow||1)); if(!pw){ co.msg=coOnShift(co)?'施工隊沒有人':'下班時間，施工隊休息中'; return; }
  for(var n=0;n<pw;n++){ var lo=9; J.cells.forEach(function(q){ if(q.st<q.steps.length) lo=Math.min(lo,q.st); }); if(lo===9) break; var q=J.cells.filter(function(c){ return c.st===lo&&c.st<c.steps.length; })[0]; if(!q) break; var s=q.steps[q.st]; q.st++; setVoxel(q.x,q.y+s[0],q.z,s[1]); }
  var tot=0, dn=0; J.cells.forEach(function(q){ tot+=q.steps.length; dn+=q.st; }); co.msg='施工中：'+J.name+'（'+Math.round(dn/tot*100)+'%）'; flushUrgent();
  if(dn>=tot){ var sk=0, n2=0; co.staff.forEach(function(s){ if(s.role==='crew'||s.role==='op'){ sk+=s.skill; n2++; } }); var qa=Math.round(clamp38(56+(n2?sk/n2:0)*34+(coStaffPower(co,'eng')>0?8:0)-((J.slow||1)-1)*10+rnd38(0,6),0,100)), pay=Math.round(J.budget*qa/100);
    var city=V39.City.ensure(co.town), src=city&&city.funds>=pay?'city:'+co.town:'world', r=Economy.createTransaction({from:src,to:'co:'+co.id,amt:pay,reason:'驗收 '+qa+' 分：'+J.name,cat:'rev',ref:'job:'+co.id+':'+(J.id||J.t0)});
    if(r.ok){ co.rep=clamp38(co.rep+(qa-75)/5,0,100); co.jobsDone=(co.jobsDone||0)+1; if(city) city.roads=(city.roads||0)+1; toast('✅ 「'+co.name+'」'+J.name+' 驗收 '+qa+' 分，工程款 '+fm(pay)); } co.job=null; } };
function eqBuy(co,e){ co.eq=co.eq||{}; if(co.eq[e]){ toast('已經有了'); return; } var E=EQUIP39[e]; if(!coPay(co,E[1],'購置設備：'+E[0])){ toast('公司資金不夠（'+fm(E[1])+'）'); return; } co.eq[e]=1; toast('\uD83D\uDE9C 「'+co.name+'」購置 '+E[0]); g38Save(); }
/* 工作循環加入工廠與農牧 */
var _work39=V39.Company.work; V39.Company.work=function(){ _work39(); myCos().forEach(function(co){ try{ if(co.type==='fac') facWork(co); else if(co.type==='agri') agriWork(co); }catch(e){ bkgErr(e,'v39 work2'); } }); };
var _coNew39b=coNew; coNew=function(type,name,sub){ sub=sub||coNew._sub; coNew._sub=sub; if(type==='fac'&&!FAC39[sub]){ toast('請選擇工廠類型'); return; } var n0=G38.co.length; _coNew39b(type,name); if(G38.co.length>n0){ var c=G38.co[G38.co.length-1]; if(type==='fac'){ c.sub=sub; c.rec=0; c.cond=100; if(!name) c.name=c.town+FAC39[sub].n.slice(2); } if(type==='agri'&&!name) c.name=c.town+'畜牧場'; g38Save(); } };

yardBuild=function(co){ siteBuild(co,'RECYARD','yard',CO38.rec.build,'回收場'); };

/* ================= v39 更多洗錢管道、新載具、管理中心擴充 ================= */
/* ---- 洗錢管道（全部經過 Economy：黑錢帳戶 → 外部 → 現金或公司帳戶） ---- */
function washInit(){ var w=G38.wash; if(!w||typeof w!=='object') w=G38.wash={}; w.cas=w.cas||null; w.art=Array.isArray(w.art)?w.art:[]; w.home=Array.isArray(w.home)?w.home:[]; w.heads=+w.heads||0; w.hd=w.hd||{t:0,used:0}; w.cq=+w.cq||0; w.cp=+w.cp||1000; w.inv=w.inv||{d:-1,used:0}; return w; }
function wOut(v,why){ var r=Economy.withdraw('black',Math.round(v),why,null,'wash'); if(!r.ok){ toast('黑錢不夠（有 '+fm(G38.dirty)+'）'); return false; } return true; }
function wIn(v,why){ v=Math.round(v); if(v>0) Economy.deposit('player',v,why,null,'wash'); }
var WASH39={
  invoice:function(co,amt){ var w=washInit(); if(!co){ toast('先選一家公司'); return; } var d=co.pl&&co.pl.days||[], rev=d.slice(-3).reduce(function(a,x){ return a+x.r; },0)+(co.pl&&co.pl.today?co.pl.today.r:0); if(w.inv.d!==V39W.day) w.inv={d:V39W.day,used:0};
    var cap=Math.max(0,Math.round(rev*0.3)-w.inv.used); amt=Math.min(Math.round(amt),cap); if(amt<100){ toast('今天這家公司最多只能虛報 '+fm(cap)+'（近三天營收的 3 成）'); return; } if(!wOut(amt,'假發票虛增營收')) return; w.inv.used+=amt;
    Economy.deposit('co:'+co.id,Math.round(amt*0.9),'營業收入（假發票）',null,'rev'); heat(4,'虛開發票'); if(Math.random()<0.06*(1+amt/Math.max(1,cap))){ caseAdd(25,'虛開發票、逃漏稅'); var fine=Math.round(amt*0.5); coPay(co,Math.min(fine,co.funds),'國稅局補稅罰鍰'); toast('\uD83E\uDDFE 國稅局查帳！「'+co.name+'」被補稅罰鍰，還移送檢調'); } else toast('\uD83E\uDDFE 透過「'+co.name+'」虛報營收洗白 '+fm(amt*0.9)+'（進公司帳戶）'); },
  bank:function(amt){ amt=Math.min(Math.round(amt),2000000); if(amt<1000){ toast('地下錢莊最少 1000'); return; } if(!wOut(amt,'交給地下錢莊')) return; heat(6,'地下錢莊');
    var safe=veh&&veh.items&&veh.items.some(function(it){ return it.t==='CASHVAN'; }), scam=safe?0.02:0.08; if(Math.random()<scam){ toast('\uD83D\uDE31 地下錢莊捲款跑路，'+fm(amt)+' 全沒了'+(safe?'':'（下次開運鈔車押運比較安全）')); g38log('\uD83D\uDE31 地下錢莊黑吃黑 '+fm(amt)); return; } wIn(amt*0.8,'地下錢莊匯兌（8 成）'); toast('\uD83C\uDFE6 地下錢莊換成乾淨的錢 '+fm(amt*0.8)); },
  casino:function(amt){ var w=washInit(); if(w.cas){ if(G38.clock<w.cas.t){ toast('還在「洗碼」，'+Math.ceil(w.cas.t-G38.clock)+' 秒後才能兌現'); return; } var v=Math.round(w.cas.a*rnd38(0.78,0.95)); w.cas=null; wIn(v,'賭場籌碼兌現'); toast('\uD83C\uDFB0 籌碼兌現 '+fm(v)+'（帳面上是贏來的錢）'); return; }
    amt=Math.round(amt); if(amt<1000){ toast('最少 1000'); return; } if(!wOut(amt,'賭場買籌碼')) return; heat(3); w.cas={a:amt,t:G38.clock+120}; toast('\uD83C\uDFB0 買了 '+fm(amt)+' 籌碼，小玩一下，120 秒後兌現'); },
  head:function(){ var w=washInit(); if(!wOut(5000,'收購人頭帳戶')) return; w.heads++; heat(2); toast('\uD83E\uDEAA 多一個人頭帳戶（共 '+w.heads+' 個，每個每分鐘可匯 1 萬）'); },
  smurf:function(){ var w=washInit(); if(!w.heads){ toast('先收購人頭帳戶'); return; } if(G38.clock-w.hd.t>=60) w.hd={t:G38.clock,used:0}; var cap=w.heads*10000-w.hd.used, amt=Math.min(cap,Math.round(G38.dirty)); if(amt<100){ toast('這一分鐘的額度用完了（'+w.heads+' 個人頭 × 1 萬）'); return; }
    if(!wOut(amt,'人頭帳戶分散匯款')) return; w.hd.used+=amt; heat(1); if(Math.random()<0.03*w.heads){ w.heads--; toast('\uD83D\uDEAB 一個人頭帳戶被列為警示帳戶，作廢了'); } wIn(amt*0.93,'人頭帳戶小額匯入（93%）'); },
  artBuy:function(amt){ var w=washInit(); amt=Math.round(amt); if(amt<5000){ toast('藝術品最少 5000'); return; } if(!wOut(amt,'地下管道買藝術品')) return; heat(2); var N=['清代青花瓷','民初山水畫','西洋油畫','明代銅佛','古董玉器','當代雕塑']; w.art.push({n:N[Math.floor(Math.random()*N.length)],p:amt,t:G38.clock+180}); toast('\uD83D\uDDBC 買進一件藝術品，放 3 分鐘再透過拍賣行賣出'); },
  artSell:function(i){ var w=washInit(), a=w.art[i]; if(!a) return; if(G38.clock<a.t){ toast('太快轉手會被盯上，'+Math.ceil(a.t-G38.clock)+' 秒後'); return; } w.art.splice(i,1); var v=Math.round(a.p*rnd38(0.75,1.2)); wIn(v,'拍賣行賣出 '+a.n); toast('\uD83D\uDDBC '+a.n+' 拍出 '+fm(v)+'（成本 '+fm(a.p)+'）'); },
  cryBuy:function(amt){ var w=washInit(); amt=Math.round(amt); if(amt<1000){ toast('最少 1000'); return; } if(!wOut(amt,'場外交易買虛擬貨幣')) return; heat(4); w.cq+=amt/w.cp; toast('\uD83E\uDE99 買進 '+(amt/w.cp).toFixed(3)+' 枚（單價 '+fm(w.cp)+'）'); },
  crySell:function(){ var w=washInit(); if(w.cq<0.0005){ toast('沒有虛擬貨幣'); return; } var v=Math.round(w.cq*w.cp*0.97); w.cq=0; heat(1); wIn(v,'虛擬貨幣賣出到交易所'); toast('\uD83E\uDE99 全部賣出換成 '+fm(v)); },
  homeBuy:function(amt){ var w=washInit(); amt=Math.round(amt); if(amt<200000){ toast('房子最少 20 萬'); return; } if(!wOut(amt,'人頭購屋')) return; heat(5,'人頭購屋'); w.home.push({v:amt,t:G38.clock+300,d:V39W.day}); toast('\uD83C\uDFE0 用人頭買了一間房子，每天收租，5 分鐘後可以轉賣'); },
  homeSell:function(i){ var w=washInit(), h=w.home[i]; if(!h) return; if(G38.clock<h.t){ toast(Math.ceil(h.t-G38.clock)+' 秒後才能轉賣'); return; } w.home.splice(i,1); var v=Math.round(h.v*rnd38(0.9,1.25)); wIn(v,'房屋轉賣'); toast('\uD83C\uDFE0 房子賣了 '+fm(v)); },
  day:function(){ var w=washInit(); w.home.forEach(function(h){ wIn(h.v*0.015,'房租收入'); }); w.cp=Math.max(50,Math.round(w.cp*(1+rnd38(-0.15,0.17)))); } };
var _dayV39=V39.City.day; V39.City.day=function(){ _dayV39(); try{ WASH39.day(); }catch(e){ bkgErr(e,'wash day'); } };
setInterval(function(){ try{ if(!gameOn()) return; var w=washInit(); w.cp=Math.max(50,Math.round(w.cp*(1+rnd38(-0.05,0.055)))); }catch(e){ bkgErr(e,'wash cp'); } },30000);
G38TABS.splice(5,0,['wash','\uD83E\uDDFC 洗錢']);
G38V.wash=function(){ var w=washInit(), cos=myCos(), h='<p>黑錢 <b>'+fm(G38.dirty)+'</b>　被查風險 '+Math.round(G38.heat)+'%。不同管道的成本、速度和風險都不一樣。</p>';
  h+='<input data-i="wamt" type="number" min="1000" step="1000" placeholder="金額"> <small>（下面需要金額的都用這個）</small>';
  h+='<h4>\uD83E\uDDFE 假發票虛增營收（9 成，進公司帳戶）</h4><div class="rw">'+(cos.length?'<select data-i="wco">'+cos.map(function(c){ return '<option value="'+c.id+'">'+escHTML(c.name)+'</option>'; }).join('')+'</select> '+B38('w:inv','虛報營收','bad'):'<small>要先有公司</small>')+'<br><small>每天最多近三天營收的 3 成；可能被國稅局查帳。</small></div>';
  h+='<h4>\uD83C\uDFE6 地下錢莊（8 成，立即）</h4><div class="rw">'+B38('w:bank','交給錢莊匯兌','bad')+'<br><small>單筆最多 200 萬；有 8% 機率被黑吃黑（開運鈔車押運降到 2%）。</small></div>';
  h+='<h4>\uD83C\uDFB0 賭場洗碼（78～95%，等 120 秒）</h4><div class="rw">'+(w.cas?'籌碼 '+fm(w.cas.a)+'　'+(G38.clock<w.cas.t?'還要 '+Math.ceil(w.cas.t-G38.clock)+' 秒':'可以兌現')+' '+B38('w:cas','兌現'):B38('w:cas','買籌碼','bad'))+'</div>';
  h+='<h4>\uD83E\uDEAA 人頭帳戶分散匯款（93%，每個人頭每分鐘 1 萬）</h4><div class="rw">人頭帳戶 '+w.heads+' 個 '+B38('w:head','收購人頭（5000）','bad')+B38('w:smurf','分散匯入')+'<br><small>人頭越多，被列為警示帳戶的機率越高。</small></div>';
  h+='<h4>\uD83D\uDDBC 藝術品（75～120%，放 3 分鐘）</h4><div class="rw">'+B38('w:art','買藝術品','bad')+w.art.map(function(a,i){ return '<br>'+escHTML(a.n)+' 成本 '+fm(a.p)+' '+B38('w:artsell:'+i,G38.clock<a.t?'等 '+Math.ceil(a.t-G38.clock)+' 秒':'拍賣賣出'); }).join('')+'</div>';
  h+='<h4>\uD83E\uDE99 虛擬貨幣（看行情，賣出 97%）</h4><div class="rw">單價 '+fm(w.cp)+'　持有 '+w.cq.toFixed(3)+' 枚（約 '+fm(w.cq*w.cp)+'）<br>'+B38('w:cry','買進','bad')+B38('w:crysell','全部賣出')+'</div>';
  h+='<h4>\uD83C\uDFE0 人頭購屋（收租＋轉賣 90～125%）</h4><div class="rw">'+B38('w:home','用人頭買房（最少 20 萬）','bad')+w.home.map(function(x,i){ return '<br>房子 '+fm(x.v)+'　每天租金 '+fm(x.v*0.015)+' '+B38('w:homesell:'+i,G38.clock<x.t?'等 '+Math.ceil(x.t-G38.clock)+' 秒':'轉賣'); }).join('')+'</div>';
  h+='<h4>其他</h4>'+B38('wash','\uD83E\uDDFC 用公司洗錢（7 成）')+B38('off:1','\uD83C\uDFDD 匯到海外')+B38('off:-1','\uD83C\uDFDD 海外匯回'); return h; };
var _g38act39=g38act; g38act=function(a,b){ var p=a.split(':'); if(p[0]!=='w') return _g38act39(a,b); var amt=+iv(b,'wamt')||0, k=p[1];
  if(k==='inv'){ var co=myCos().filter(function(c){ return String(c.id)===iv(b,'wco'); })[0]; WASH39.invoice(co,amt); } else if(k==='bank') WASH39.bank(amt); else if(k==='cas') WASH39.casino(amt); else if(k==='head') WASH39.head(); else if(k==='smurf') WASH39.smurf();
  else if(k==='art') WASH39.artBuy(amt); else if(k==='artsell') WASH39.artSell(+p[2]); else if(k==='cry') WASH39.cryBuy(amt); else if(k==='crysell') WASH39.crySell(); else if(k==='home') WASH39.homeBuy(amt); else if(k==='homesell') WASH39.homeSell(+p[2]);
  g38Save(); g38render(); };
/* ---- 新載具（單件式，可直接駕駛） ---- */

var VA39=function(){ return [ACC.dark,ACC.steel,ACC.glass,ACC.chrome,ACC.glow,ACC.redglow,ACC.amber,ACC.rw]; };
function cab39(p,zr,zf,w,y0,h){ p.push(extr([[zr,y0],[zf,y0],[zf,y0+h*0.42],[zf-0.25,y0+h*0.55],[zf-0.85,y0+h],[zr,y0+h]],w,0)); p.push([beam([0,y0+h*0.6,zf-0.28],[0,y0+h*0.96,zf-0.82],w-0.3,0.05),3]);
  [-1,1].forEach(function(s){ p.push([bx(0.04,h*0.34,(zf-zr)*0.45,s*(w/2+0.01),y0+h*0.75,zr+(zf-zr)*0.45),3]); p.push([bx(0.5,0.28,0.06,s*(w/2-0.45),y0+h*0.3,zf+0.02),5]); p.push([bx(0.12,0.5,0.06,s*(w/2+0.12),y0+h*0.7,zf-0.6),1]); });
  p.push([bx(w*0.5,h*0.25,0.05,0,y0+h*0.25,zf+0.02),1]); p.push([bx(w+0.1,0.3,0.25,0,y0+0.15,zf+0.1),2]); }
function tail39(p,z,w,y){ [-1,1].forEach(function(s){ p.push([bx(0.4,0.25,0.06,s*(w/2-0.35),y,z-0.02),6]); p.push([bx(0.3,0.12,0.06,s*(w/2-0.35),y-0.25,z-0.02),8]); }); }
var VOPT39=function(o){ var b={acc:VA39(),dc:o.dc,seat:1,seatPos:o.seat,engine:'land',root:true,core:1,vmax:o.vmax||14,vacc:o.vacc||6,sw:[5],ltype:'head'}; Object.keys(o).forEach(function(k){ if(['dc','seat','vmax','vacc'].indexOf(k)<0) b[k]=o[k]; }); return b; };
D('SCOOTER','機車 2×4（可駕駛）','vehicle',2,4,7,function(){ var p=[], sp=[]; engWheels(sp,[[0,1.3,1],[0,-1.25,0]],0.45,0.24);
  p.push([bx(0.7,0.18,1.6,0,0.6,0.05),1]); p.push(extr([[-1.65,0.55],[-0.35,0.55],[-0.35,1.25],[-1.75,1.35],[-1.9,0.95]],0.85,0)); p.push([bx(0.62,0.16,1.0,0,1.42,-1.0),1]);
  p.push(extr([[0.75,0.6],[1.15,0.6],[1.05,1.75],[0.9,1.9],[0.7,1.2]],0.8,0)); p.push([beam([0,0.9,1.3],[0,2.0,1.0],0.12,0.12),2]); p.push([bx(0.9,0.06,0.06,0,2.05,0.98),1]); p.push([bx(0.3,0.2,0.05,0,1.7,1.16),5]); p.push([bx(0.3,0.12,0.05,0,1.15,-1.92),6]);
  return {parts:p,spins:sp}; },VOPT39({dc:4,seat:[0,1.55,-0.6],vmax:20,vacc:10}));
D('TANKER','油罐車 4×12（可駕駛・載液體）','vehicle',4,12,11,function(){ var p=[], sp=[]; engWheels(sp,[[-1.7,4.3,1],[1.7,4.3,1],[-1.7,-2.4,0],[1.7,-2.4,0],[-1.7,-4.1,0],[1.7,-4.1,0]],0.58,0.42);
  cab39(p,3.0,6.0,3.9,0.6,3.2); p.push([bx(1.4,0.3,9.0,0,0.95,-1.5),1]); p.push([cylZ(1.55,8.6,24,0,2.65,-1.6),2]); p.push([sph(1.55,0,2.65,2.7,20,10),2]); p.push([sph(1.55,0,2.65,-5.9,20,10),2]);
  for(var i=0;i<3;i++){ p.push([cyl(0.35,0.35,0.3,12,0,4.3,-4.4+i*2.7),1]); p.push([cylZ(1.6,0.08,24,0,2.65,-4.3+i*2.7+1.3),1]); } p.push([bx(0.9,0.08,8.4,0,4.25,-1.6),1]);
  [-1,1].forEach(function(s){ p.push([bx(0.04,0.4,8,s*1.56,2.0,-1.6),7]); }); p.push([bx(1.0,0.5,0.3,0,1.2,-6.0),1]); tail39(p,-6.05,3.9,1.1); return {parts:p,spins:sp}; },VOPT39({dc:13,seat:[-0.9,1.8,4.3],vmax:12,vacc:5}));
D('REEFER','冷藏車 4×10（可駕駛・載生鮮）','vehicle',4,10,12,function(){ var p=[], sp=[]; engWheels(sp,[[-1.7,3.3,1],[1.7,3.3,1],[-1.7,-3.0,0],[1.7,-3.0,0]],0.55,0.42);
  cab39(p,2.4,5.0,3.9,0.6,3.0); p.push([bx(3.9,3.3,7.0,0,2.35,-1.15),0]); p.push([bx(3.0,1.0,0.6,0,3.5,2.65),1]); for(var i=0;i<4;i++) p.push([bx(2.6,0.05,0.04,0,3.15+i*0.2,2.96),2]);
  [-1,1].forEach(function(s){ p.push([bx(0.04,0.25,6.8,s*1.97,1.0,-1.15),7]); p.push([bx(0.04,0.4,6.8,s*1.96,3.2,-1.15),4]); }); p.push([bx(0.05,3.1,0.05,0,2.35,-4.66),1]); tail39(p,-4.7,3.9,1.0); return {parts:p,spins:sp}; },VOPT39({dc:0,seat:[-0.9,1.75,3.4]}));
D('CASHVAN','運鈔車 4×8（可駕駛・裝甲）','vehicle',4,8,10,function(){ var p=[], sp=[]; engWheels(sp,[[-1.65,2.5,1],[1.65,2.5,1],[-1.65,-2.6,0],[1.65,-2.6,0]],0.55,0.4);
  cab39(p,1.4,4.0,3.8,0.6,2.8); p.push([bx(3.8,2.9,5.3,0,2.05,-1.25),0]); [-1,1].forEach(function(s){ p.push([bx(0.04,0.25,0.5,s*1.91,2.6,-0.5),3]); p.push([cyl(0.08,0.08,0.06,8,s*1.92,2.2,-2.0),1]); p.push([bx(0.04,0.12,5.2,s*1.92,1.3,-1.25),7]); });
  p.push([bx(1.6,2.4,0.06,0,1.9,-3.92),1]); p.push([cyl(0.2,0.2,0.06,10,0,2.0,-3.95),2]); p.push([bx(1.2,0.25,0.4,0,3.62,-0.5),6]); tail39(p,-3.95,3.8,1.0); return {parts:p,spins:sp}; },VOPT39({dc:12,seat:[-0.9,1.7,2.6],vmax:13}));
D('MINETRUCK','礦用大卡車 8×14（可駕駛・載礦石）','vehicle',8,14,20,function(){ var p=[], sp=[]; engWheels(sp,[[-3.0,4.8,1],[3.0,4.8,1],[-2.6,-3.6,0],[2.6,-3.6,0],[-3.5,-3.6,0],[3.5,-3.6,0]],1.45,0.9);
  p.push([bx(4.6,1.0,12.4,0,2.2,0),1]); p.push([bx(7.2,0.4,2.8,0,3.0,5.6),0]); p.push(extr([[-6.8,3.0],[3.6,3.0],[4.5,7.2],[-6.4,6.4],[-6.8,5.0]],7.4,0)); p.push([bx(7.6,0.3,3.0,0,7.3,5.5),0]);
  p.push([bx(2.0,2.0,2.0,-2.2,4.3,5.6),0]); p.push([bx(1.9,0.9,0.05,-2.2,4.6,6.62),3]); p.push([bx(0.05,0.9,1.6,-3.21,4.6,5.6),3]); p.push([bx(3.4,1.6,0.3,1.4,3.9,6.8),1]); for(var i=0;i<6;i++) p.push([bx(3.2,0.06,0.05,1.4,3.3+i*0.22,6.97),2]);
  [-1,1].forEach(function(s){ p.push([bx(0.5,0.3,0.06,s*2.8,3.6,6.98),4]); for(var st=0;st<5;st++) p.push([bx(0.9,0.06,0.3,3.2*s,1.2+st*0.45,6.9),2]); }); p.push([cyl(0.2,0.2,2.5,8,3.0,4.6,4.3),1]); p.push([cyl(0.25,0.28,0.3,10,-1.0,7.7,5.6),6]); tail39(p,-6.85,7.0,3.4);
  return {parts:p,spins:sp}; },VOPT39({dc:7,seat:[-2.2,4.3,5.4],vmax:9,vacc:3,equip:1}));
D('SKID','小山貓 3×4（可駕駛）','vehicle',3,4,8,function(){ var p=[], sp=[]; engWheels(sp,[[-1.25,1.0,0],[1.25,1.0,0],[-1.25,-1.0,0],[1.25,-1.0,0]],0.45,0.4);
  p.push([bx(2.0,1.1,2.8,0,1.15,-0.2),0]); p.push([bx(1.6,1.4,1.4,0,2.4,0.1),1]); p.push([bx(1.5,1.2,0.05,0,2.45,0.82),3]); [-1,1].forEach(function(s){ p.push([beam([s*1.1,1.2,-1.4],[s*1.1,2.2,1.4],0.2,0.25),0]); p.push([beam([s*1.1,1.5,-0.6],[s*1.1,1.0,1.3],0.1,0.1),6]); });
  p.push(extr([[1.45,0.15],[2.05,0.1],[2.15,0.95],[1.5,0.95]],2.6,1)); p.push([bx(2.0,0.15,0.2,0,1.4,-1.65),1]); return {parts:p,spins:sp}; },VOPT39({dc:7,seat:[0,2.0,0],vmax:7,vacc:6,equip:1}));
D('BACKHOE','挖掘裝載機 4×10（可駕駛）','vehicle',4,10,13,function(){ var p=[], sp=[]; engWheels(sp,[[-1.6,2.6,1],[1.6,2.6,1]],0.6,0.45); engWheels(sp,[[-1.55,-1.4,0],[1.55,-1.4,0]],0.95,0.6);
  p.push([bx(2.2,1.3,4.0,0,1.5,1.4),0]); p.push(extr([[0.8,1.1],[3.5,1.1],[3.4,2.4],[1.0,2.6]],2.0,0)); p.push([bx(2.6,0.3,3.0,0,1.8,-1.3),1]); p.push([bx(2.4,2.1,2.2,0,3.0,-1.3),0]); p.push([bx(2.2,1.6,0.05,0,3.2,-0.18),3]); p.push([bx(0.05,1.5,1.8,1.21,3.2,-1.3),3]); p.push([bx(2.6,0.15,2.5,0,4.15,-1.3),1]);
  [-1,1].forEach(function(s){ p.push([beam([s*1.2,1.6,0.6],[s*1.2,1.2,4.3],0.18,0.3),0]); }); p.push(extr([[4.1,0.2],[4.9,0.2],[4.9,1.3],[4.3,1.4]],3.0,1));
  p.push([beam([0,1.6,-2.6],[0,3.6,-4.0],0.35,0.4),0]); p.push([beam([0,3.6,-4.0],[0,1.0,-4.9],0.3,0.32),0]); p.push(extr([[-4.7,0.3],[-5.3,0.3],[-5.3,1.2],[-4.9,1.3]],0.8,1)); [-1,1].forEach(function(s){ p.push([bx(0.3,0.9,0.3,s*1.5,0.6,-2.6),1]); });
  p.push([cyl(0.12,0.12,1.2,8,0.7,3.6,2.8),1]); return {parts:p,spins:sp}; },VOPT39({dc:7,seat:[0,2.4,-1.2],vmax:8,vacc:5,equip:1}));
D('FLADDER39','消防雲梯車 4×13（可駕駛）','vehicle',4,13,13,function(){ var p=[], sp=[]; engWheels(sp,[[-1.7,4.4,1],[1.7,4.4,1],[-1.7,-2.8,0],[1.7,-2.8,0],[-1.7,-4.4,0],[1.7,-4.4,0]],0.58,0.42);
  cab39(p,3.0,6.4,3.9,0.6,3.0); p.push([bx(3.9,1.8,9.2,0,1.6,-1.6),0]); [-1,1].forEach(function(s){ for(var i=0;i<4;i++) p.push([bx(0.04,1.3,1.9,s*1.97,1.6,-5.2+i*2.2),1]); p.push([bx(0.04,0.2,9.2,s*1.98,0.85,-1.6),8]); });
  p.push([cyl(1.0,1.0,0.5,16,0,2.8,-4.6),1]); p.push([beam([0,3.2,-4.6],[0,4.0,4.8],1.0,0.25),2]); p.push([beam([-0.45,3.5,-4.6],[-0.45,4.3,4.8],0.08,0.4),2]); p.push([beam([0.45,3.5,-4.6],[0.45,4.3,4.8],0.08,0.4),2]);
  for(var r=0;r<18;r++){ var t=r/17; p.push([bx(0.9,0.05,0.05,0,3.6+t*0.8,-4.4+t*9),2]); } p.push([bx(1.4,0.9,1.0,0,4.4,5.4),2]); p.push([bx(2.2,0.25,0.6,0,4.05,1.6),6]); tail39(p,-6.45,3.9,1.2);
  return {parts:p,spins:sp}; },VOPT39({dc:4,seat:[-0.9,1.8,4.5],vmax:12,vacc:5,ltype:'strobe'}));
D('CARCAR','汽車運輸車 4×16（可駕駛・雙層載車）','vehicle',4,16,14,function(){ var p=[], sp=[]; engWheels(sp,[[-1.7,6.4,1],[1.7,6.4,1],[-1.7,-4.6,0],[1.7,-4.6,0],[-1.7,-6.2,0],[1.7,-6.2,0]],0.55,0.42);
  cab39(p,5.2,8.0,3.9,0.6,3.0); p.push([bx(1.6,0.4,14,0,0.95,-0.8),1]); p.push([bx(3.9,0.15,12.6,0,1.5,-1.5),1]); p.push(extr([[-7.8,3.9],[4.9,3.9],[5.3,4.3],[-7.8,4.3]],3.9,1));
  [-1,1].forEach(function(s){ for(var i=0;i<6;i++) p.push([bx(0.12,2.8,0.12,s*1.9,2.85,-7.6+i*2.5),1]); });
  var cols=[5,2]; [[1.6,-4.6],[1.6,0.4],[4.4,-4.6],[4.4,0.6]].forEach(function(a,i){ p.push(extr([[a[1]-2.0,a[0]],[a[1]+2.0,a[0]],[a[1]+2.0,a[0]+0.6],[a[1]+1.0,a[0]+0.7],[a[1]+0.6,a[0]+1.25],[a[1]-1.2,a[0]+1.25],[a[1]-2.0,a[0]+0.7]],3.0,i%2?3:2)); });
  tail39(p,-7.95,3.9,1.2); return {parts:p,spins:sp}; },VOPT39({dc:13,seat:[-0.9,1.8,6.6],vmax:11,vacc:4}));
D('DDBUS','雙層觀光巴士 4×11（可駕駛・載客）','vehicle',4,11,19,function(){ var p=[], sp=[]; engWheels(sp,[[-1.72,3.6,1],[1.72,3.6,1],[-1.72,-3.4,0],[1.72,-3.4,0]],0.6,0.42);
  p.push(extr([[-5.45,0.55],[5.45,0.55],[5.45,3.3],[5.2,3.6],[-5.45,3.6]],4,0)); p.push(extr([[-5.45,3.6],[5.2,3.6],[5.2,5.6],[-5.45,5.6]],4,0)); p.push([bx(3.8,1.7,0.05,0,2.4,5.47),3]); p.push([bx(3.8,1.4,0.05,0,4.6,5.22),3]);
  [-1,1].forEach(function(s){ for(var z=-4.7;z<=3.8;z+=1.25){ p.push([bx(0.04,1.0,1.05,s*2.01,2.55,z),3]); p.push([bx(0.04,1.1,1.05,s*2.01,4.65,z),3]); } p.push([bx(0.03,0.2,10.8,s*2.02,3.6,0),7]); p.push([bx(0.7,0.3,0.08,s*1.3,1.15,5.47),5]); p.push([bx(0.4,1.0,0.08,s*1.65,1.8,-5.47),6]); });
  p.push([bx(4.0,0.12,10.8,0,5.62,0),1]); p.push([bx(2.4,0.5,0.06,0,5.1,5.24),4]); return {parts:p,spins:sp}; },VOPT39({dc:4,seat:[-0.95,1.55,3.9],vmax:12,vacc:5,bus:1}));
D('FEEDT','飼料散裝車 4×10（可駕駛・載飼料）','vehicle',4,10,13,function(){ var p=[], sp=[]; engWheels(sp,[[-1.7,3.3,1],[1.7,3.3,1],[-1.7,-2.4,0],[1.7,-2.4,0],[-1.7,-3.9,0],[1.7,-3.9,0]],0.55,0.42);
  cab39(p,2.2,5.0,3.9,0.6,3.0); p.push([bx(1.4,0.3,8,0,0.95,-0.8),1]); for(var i=0;i<3;i++){ var z=-3.8+i*2.0; p.push(extr([[z-0.95,1.6],[z+0.95,1.6],[z+0.95,4.6],[z-0.95,4.6]],3.6,0)); p.push([beam([0,1.6,z-0.6],[0,1.15,z],1.2,0.6),0]); p.push([cyl(0.3,0.3,0.25,10,0,4.75,z),1]); }
  p.push([beam([1.6,2.0,-4.6],[1.6,4.2,1.6],0.28,0.28),2]); p.push([beam([1.6,4.2,1.6],[3.2,4.0,2.0],0.26,0.26),2]); tail39(p,-4.95,3.9,1.1); return {parts:p,spins:sp}; },VOPT39({dc:12,seat:[-0.9,1.75,3.4]}));
Object.assign(CARGOCAP,{TANKER:8,REEFER:6,FEEDT:6,CARCAR:6,CASHVAN:2,MINETRUCK:10});
dumpNear=function(r){ var P=PP(), best=null; pieces.forEach(function(p){ if(!/^TDUMP|^MINETRUCK/.test(p.t)) return; var d=Math.hypot(p.x-P.x,p.z-P.z); if(d<r&&(!best||d<best.d)) best={p:p,d:d}; }); return best&&best.p; };
(function(){ var V=[['scooter','SCOOTER',4,'機車','台灣街頭最常見的代步工具'],['tanker','TANKER',13,'油罐車','載液體貨物'],['reefer','REEFER',0,'冷藏車','載生鮮、乳品'],['cashvan','CASHVAN',12,'運鈔車','裝甲車身；押運時地下錢莊比較不會黑吃黑'],['minetruck','MINETRUCK',7,'礦用大卡車','可以裝礦石整車交貨'],['skid','SKID',7,'小山貓','小型工地機具'],['backhoe','BACKHOE',7,'挖掘裝載機','前鏟後挖'],['ladder','FLADDER39',4,'消防雲梯車','長雲梯＋轉台'],['carcar','CARCAR',13,'汽車運輸車','雙層載車'],['ddbus','DDBUS',4,'雙層觀光巴士','觀光載客'],['feedt','FEEDT',12,'飼料散裝車','載飼料到畜牧場']];
  var L=[]; V.forEach(function(v){ var f=function(){ var b=TB(); b.add(v[1],0,0,0,0,v[2],0); return {p:b.L,a:[]}; }; TPL['g_'+v[0]]=f; MORE_GAL[v[0]]=f; KITS[v[0]]=function(){ return f().p; }; IT('kit_'+v[0],v[3],{kit:v[0],stack:1}); RECIPES.push(R_('kit_'+v[0],1,[['iron',v[0]==='scooter'?4:14],['b13',v[0]==='scooter'?1:3]],v[0]==='scooter'?6:16,'交通')); L.push(['g_'+v[0],v[3],v[4]]); });
  GALLERY.splice(8,0,['新車款（v39）',L]); })();
/* ---- 管理中心：工廠、農牧、工程設備、倉儲調撥 ---- */
var _coV39=V39V.co; V39V.co=function(){ var h=_coV39(), co=myCos().filter(function(c){ return String(c.id)===String(V39UI.co); })[0]; if(!co) return h; var x='';
  x+='<h4>\uD83D\uDCE6 倉庫</h4><div class="rw">容量 '+whUsed(co)+' / '+whCap(co)+'　'+VB('wh:'+co.id,'擴建倉庫（'+fm(15000*(co.whLv||1))+'）')+'<br>庫存：'+gdList(co.stock)+(co.pk&&Object.keys(co.pk).length?'<br>已打包：'+gdList(co.pk):'')+'<br>'+VB('csell:'+co.id,'\uD83D\uDCB5 庫存全部賣到市場')+'</div>';
  var others=myCos().filter(function(c){ return c!==co; }); if(others.length&&Object.keys(co.stock).length) x+='<div class="rw">\uD83D\uDD01 調撥到 <select data-vi="xto">'+others.map(function(c){ return '<option value="'+c.id+'">'+escHTML(c.name)+'</option>'; }).join('')+'</select><select data-vi="xk">'+Object.keys(co.stock).map(function(k){ return '<option value="'+k+'">'+GD38[k].n+'</option>'; }).join('')+'</select><input data-vi="xq" type="number" min="1" placeholder="數量" style="width:70px">'+VB('xfer:'+co.id,'調撥')+'<br><small>有自己的物流公司（且有司機）會派車送，否則外包收 5% 運費。</small></div>';
  if(co.type==='fac'){ var F=FAC39[co.sub]; x+='<h4>'+F.n+'</h4><div class="rw">'+(siteOK(co,'FAC39','fac')?'\uD83C\uDFED 廠房運作中':VB('fbuild:'+co.id,'\uD83C\uDFD7 在附近興建廠房（60,000）','go'))+'<br>設備狀況 '+meter((co.cond||0)/100)+' '+VB('frep:'+co.id,'\uD83D\uDD27 維修')+'　用電 '+F.kw+' kW<br>配方：'+F.R.map(function(R,i){ return VB('frec:'+co.id+':'+i,Object.keys(R.in).map(function(k){ return GD38[k].n+R.in[k]; }).join('＋')+' → '+Object.keys(R.out).map(function(k){ return GD38[k].n+R.out[k]; }).join('＋'),(co.rec||0)===i?'on':''); }).join('')+'<br>'+VB('fab:'+co.id,co.autoBuy===false?'自動補料：關':'自動補料：開')+VB('fas:'+co.id,co.autoSell===false?'自動出貨：關（留著自用）':'自動出貨：開')+'<br><small>累計生產 '+(co.made||0)+' 批</small></div>'; }
  if(co.type==='agri'){ var H=co.herd||{}; x+='<h4>\uD83D\uDC04 畜牧</h4><div class="rw">'+(siteOK(co,'BARN39','barn')?'\uD83C\uDFE1 畜牧場運作中':VB('abuild:'+co.id,'\uD83C\uDFD7 在附近興建畜牧場（40,000）','go'))+'<br>'+Object.keys(ANI39).map(function(k){ var h2=H[k]||{ad:0,yg:0,hp:100}; return ANI39[k].n+' 成年 '+h2.ad+'、幼體 '+h2.yg+'、健康 '+Math.round(h2.hp)+' '+VB('abuy:'+co.id+':'+k,'買 '+(k==='chick'?20:2)+' 隻（'+fm(ANI39[k].buy*(k==='chick'?20:2))+'）'); }).join('<br>')+'<br>'+VB('aslau:'+co.id,'\uD83E\uDD69 成年肉豬送屠宰')+VB('aint:'+co.id,co.intake?'\uD83C\uDF3E 收割作物：入庫':'\uD83C\uDF3E 收割作物：直接賣')+VB('fab:'+co.id,co.autoBuy===false?'自動買飼料：關':'自動買飼料：開')+'<br><small>地力 '+Math.round((co.fert||1)*100)+'%（同一種作物連續收割會下降，輪作會恢復）。飼料不夠時會先用庫存穀物。</small></div>'; }
  if(co.type==='cons'){ co.eq=co.eq||{}; x+='<h4>\uD83D\uDE9C 設備與工項</h4><div class="rw">'+Object.keys(EQUIP39).map(function(e){ return co.eq[e]?'✅ '+EQUIP39[e][0]:VB('eq:'+co.id+':'+e,'購置'+EQUIP39[e][0]+'（'+fm(EQUIP39[e][1])+'）'); }).join(' ')+'<br>承接工項：'+VB('jp:'+co.id+':',co.jpref?'輪流':'✔ 輪流',co.jpref?'':'on')+Object.keys(JOBK39).map(function(k){ return VB('jp:'+co.id+':'+k,JOBK39[k].n,co.jpref===k?'on':''); }).join('')+'<br><small>每種工項需要的設備：'+Object.keys(JOBK39).map(function(k){ return JOBK39[k].n+'（'+JOBK39[k].eq.map(function(e){ return EQUIP39[e][0]; }).join('、')+(JOBK39[k].eng?'、工地主任':'')+'）'; }).join('；')+'。缺設備進度會變慢、品質下降。材料會先向自家工廠調，不夠再從市場買。</small></div>'; }
  return h+x; };
coRegHTML=function(){ return '<div class="rw"><input data-vi="cname" placeholder="公司名稱（可空白）" maxlength="16"><br>'+[['cons','\uD83D\uDEA7 營造工程（營造業登記）'],['log','\uD83D\uDE9A 物流運輸（汽車貨運業執照）'],['rec','♻ 資源回收（甲級清除許可）'],['mine','⛏ 採礦（礦業執照）'],['agri','\uD83D\uDC04 農牧場（農業經營登記）']].map(function(x){ return VB('reg:'+x[0],x[1]+' '+fm(CO38[x[0]].fee),'go'); }).join('')+'<br>\uD83C\uDFED 工廠（工廠登記證，'+fm(CO38.fac.fee)+'）：'+Object.keys(FAC39).map(function(k){ return VB('regf:'+k,FAC39[k].n,'go'); }).join('')+'</div>'; };
var _v39act2=v39act; v39act=function(a,b){ var p=a.split(':'), k=p[0], v=p[1];
  if(k==='regf'){ coNew('fac',vI(b,'cname'),v); g38Save(); v39render(); return; }
  var co=myCos().filter(function(c){ return String(c.id)===v; })[0], hit=true;
  if(!co||['wh','csell','xfer','fbuild','frep','frec','fab','fas','abuild','abuy','aslau','aint','eq','jp'].indexOf(k)<0) return _v39act2(a,b);
  if(k==='wh'){ var cost=15000*(co.whLv||1); if(coPay(co,cost,'擴建倉庫')){ co.whLv=(co.whLv||1)+1; toast('\uD83D\uDCE6 倉庫擴建到 '+whCap(co)); } else toast('公司資金不夠'); }
  else if(k==='csell'){ var tot=0; Object.keys(co.stock).forEach(function(g){ tot+=coSell(co,g,co.stock[g],0.92); }); toast(tot?'\uD83D\uDCB5 庫存賣出 '+fm(tot):'沒有庫存'); }
  else if(k==='xfer'){ var to=myCos().filter(function(c){ return String(c.id)===vI(b,'xto'); })[0]; if(to) coTransfer(co,to,vI(b,'xk'),+vI(b,'xq')); }
  else if(k==='fbuild') siteBuild(co,'FAC39','fac',60000,'廠房'); else if(k==='frep') facRepair(co); else if(k==='frec') co.rec=+p[2]; else if(k==='fab') co.autoBuy=co.autoBuy===false; else if(k==='fas') co.autoSell=co.autoSell===false;
  else if(k==='abuild') siteBuild(co,'BARN39','barn',40000,'畜牧場'); else if(k==='abuy') agriBuy(co,p[2],p[2]==='chick'?20:2); else if(k==='aslau') agriSlaughter(co); else if(k==='aint') co.intake=!co.intake;
  else if(k==='eq') eqBuy(co,p[2]); else if(k==='jp') co.jpref=p[2]||null;
  g38Save(); v39SaveP(); v39render(); };
V39TABS[4]=['road','\uD83D\uDDFA 開發進度'];
var _roadV39=V39V.road; V39V.road=function(){ return _roadV39().replace('Phase 2 產業經營</b>　⏳ 規劃中','Phase 2 產業經營</b>　✅ 完成').replace('工程合約擴充（坑洞、拓寬、橋梁、隧道）、八種工廠、倉儲物流、農業畜牧','工程工項（重鋪、坑洞、拓寬、建築基礎）與設備材料、八種工廠、倉儲與調撥、農牧場；橋梁與隧道工項移到 Phase 3'); };

/* ================= v39 Phase 3：NPC 生活作息、交通管理中心、電力網路、橋梁與隧道工程 ================= */
/* ---------- NPC 生活：有限狀態機＋作息表；離玩家遠的村民只算狀態，不算移動 ---------- */
var LIFE39={on:true,stat:{}};
var LIFE_ST={sleep:'\uD83D\uDE34 在家睡覺',commute:'\uD83D\uDEB6 通勤',work:'\uD83D\uDCBC 上班',lunch:'\uD83C\uDF71 用餐',shop:'\uD83D\uDECD 購物',fun:'\uD83C\uDFA1 休閒',sick:'\uD83C\uDFE5 求醫',home:'\uD83C\uDFE0 回家',bus:'\uD83D\uDE8C 等公車'};
function lifeHourState(h,L){ if(L.sick) return 'sick'; if(h<6||h>=23) return 'sleep'; if(h<9) return 'commute'; if(h<12) return 'work'; if(h<13) return 'lunch'; if(h<17) return 'work'; if(h<19) return L.r<0.5?'shop':'commute'; if(h<22) return L.r<0.6?'fun':'home'; return 'home'; }
function lifeInit(v){ if(v.life!==undefined) return v.life; v.life=null; if(v.keep||v.shopId||v.sol||v.follow||v.noTalk||v.hold) return null; var t=townAt(Math.floor(v.x/VS),Math.floor(v.z/VS)); if(!t||t.d>TBL) return null;
  var c=t.c, r=hrand(v.id+':'+c.name), cc=townCenter(c), gp=govPos(c), jobs=myCos().filter(function(co){ return co.town===c.name&&(co.fac||co.yard||co.barn); }), job=jobs.length&&r()<0.4?jobs[Math.floor(r()*jobs.length)]:null, site=job?(job.fac||job.yard||job.barn):null;
  v.life={town:c.name,home:[v.x,v.z],work:site?[site.x+8,site.z+6]:null,coId:job?job.id:null,plaza:[gp.x+10,gp.z+20],cash:Math.round(300+r()*900),wage:Math.round(280+r()*500),sick:r()<0.04,r:r(),st:'',t:0,spent:0}; return v.life; }
function lifeNear(list,x,z,rad){ var best=null, bd=rad; list.forEach(function(p){ var d=Math.hypot(p[0]-x,p[1]-z); if(d<bd){ bd=d; best=p; } }); return best; }
function lifeShops(){ var L=[]; SHOPV.forEach(function(v){ L.push([v.x,v.z]); }); return L; }
function lifeStops(){ var L=[]; pieces.forEach(function(p){ if(p.t==='BUSSTOP') L.push([p.x+1,p.z+1]); }); return L; }
function lifeTick(v,dt,dHero){ var L=lifeInit(v); if(!L||!LIFE39.on) return null; var h=hourNow(), st=lifeHourState(h,L); if(st!==L.st){ L.st=st; L.t=0; L.tgt=null; L.done=false; L.wait=0; L.st2=''; } L.t+=dt; if(L.inside&&(st==='sleep'||st==='home')){ v.obj.visible=false; return {stop:1}; }
  if(dHero>70){ L.far=(L.far||0)+dt; if(L.far<1) return L.tgt?{x:L.tgt[0],z:L.tgt[1],sp:PROF[v.prof].sp}:null; L.far=0; }
  var sp=PROF[v.prof].sp;
  function goTo(p,arrive){ if(!p) return null; var d=Math.hypot(p[0]-v.x,p[1]-v.z); if(d<2.5){ if(arrive) arrive(); return {stop:1}; } L.tgt=p; return {x:p[0],z:p[1],sp:sp*(st==='commute'?1.3:1)}; }
  if(st==='sleep'||st==='home'){ return goTo(L.home,function(){ if(!L.done){ L.done=true; v.obj.visible=false; L.inside=true; v.noTalk=true; } }); }
  if(L.inside){ L.inside=false; v.noTalk=false; v.obj.visible=true; }
  if(st==='commute'){ var stop=lifeNear(lifeStops(),v.x,v.z,60); if(stop) return goTo(stop,function(){ if(!L.wait) L.wait=20+Math.random()*40; L.wait-=dt; L.st2='bus'; if(L.wait<=0&&!L.done){ L.done=true; lifeRide(v,L); } });
    if(L.t>40&&!L.done&&dHero>12){ L.done=true; LIFE39.drove=(LIFE39.drove||0)+1; v.obj.visible=false; setTimeout(function(){ if(vills.indexOf(v)>=0) removeVill(v); },0); return {stop:1}; } return null; }
  if(st==='work'){ if(L.work&&Math.hypot(L.work[0]-v.x,L.work[1]-v.z)<90) return goTo(L.work,function(){ if(!L.done){ L.done=true; } }); return null; }
  if(st==='lunch'||st==='shop'){ var sh=lifeNear(lifeShops(),v.x,v.z,70)||L.plaza; return goTo(sh,function(){ if(!L.done){ L.done=true; lifeSpend(v,L,st==='lunch'?rnd38(60,160):rnd38(120,500)); } }); }
  if(st==='fun') return goTo(L.plaza,null);
  if(st==='sick') return goTo(L.plaza,function(){ L.wait=(L.wait||10)-dt; if(L.wait<=0){ L.sick=false; L.wait=0; var c=V39W.cities[L.town]; if(c){ c.med=(c.med||0)+1; Economy.deposit('city:'+L.town,150,'健保門診收入',null,'tax'); } villSay(v,'看完醫生了，好多了！'); } });
  return null; }
function lifeSpend(v,L,amt){ amt=Math.round(Math.min(amt,L.cash)); if(amt<10) return; L.cash-=amt; L.spent+=amt; var c=V39.City.ensure(L.town); if(!c) return; c.spend=(c.spend||0)+amt; Economy.deposit('city:'+L.town,Math.round(amt*0.05),'營業稅（市民消費）',null,'tax'); mktTrade('food',amt/400,true);
  var shop=myCos().filter(function(co){ return co.town===L.town&&co.type==='fac'&&co.sub==='food'&&(co.stock.food||0)>=1; })[0]; if(shop&&Math.random()<0.5){ gdAdd(shop.stock,'food',-1); Economy.deposit('co:'+shop.id,Math.round(gdPrice('food')*1.1),'市民購買加工食品',null,'rev'); } }
function lifeRide(v,L){ var c=V39.City.ensure(L.town); if(c){ c.riders=(c.riders||0)+1; } var tr=myCos('log').filter(function(co){ return co.town===L.town; })[0]; Economy.deposit(tr?'co:'+tr.id:'city:'+L.town,15,'公車票價',null,tr?'rev':'tax'); villSay(v,'公車來了！'); setTimeout(function(){ if(vills.indexOf(v)>=0) removeVill(v); },1200); }
var _npcOv39=npcOverride; npcOverride=function(v,dt,dHero){ var r=_npcOv39(v,dt,dHero); if(r||v.dead) return r; try{ return lifeTick(v,dt,dHero); }catch(e){ bkgErr(e,'lifeTick'); v.life=null; return null; } };
/* 晚上街上的人比較少；尖峰時段人多 */
var _villSpawn39=villSpawn; villSpawn=function(lis){ var h=hourNow(); if(S.cycle!==false&&(h<6||h>=23)&&Math.random()<0.75) return; return _villSpawn39(lis); };
/* 城市層級的作息統計（遠處的整座城市也照時段算人數） */
function lifeCity(n){ var c=V39W.cities[n], s=V39W.seen[n]; if(!c||!s) return null; var h=hourNow(), pop=c.pop, w=s.emp*pop*0.55, out={};
  out.sleep=Math.round(pop*(h<6||h>=23?0.9:0.05)); out.work=Math.round(h>=9&&h<17&&!(h>=12&&h<13)?w:h>=12&&h<13?w*0.2:0); out.commute=Math.round((h>=7&&h<9)||(h>=17&&h<19)?pop*0.3:pop*0.03);
  out.shop=Math.round((h>=12&&h<13)||(h>=17&&h<20)?pop*0.15:pop*0.02); out.fun=Math.round(h>=19&&h<23?pop*0.2:pop*0.03); out.sick=Math.round(pop*0.01*Math.max(0.3,1-(c.w.clinic||0)*0.15)); return out; }
/* ---------- 交通管理：速限、號誌週期、依人口與尖峰調整車流、壅塞指數、事故通報 ---------- */
var TRAF39={limit:50,cycle:TL_CYCLE,auto:true,inc:true,cong:0,avg:0,n:0,stop:0,hist:[],incT:90,base:AI_MAX};
function trafRush(){ if(S.cycle===false) return 1; var h=hourNow(); return (h>=7&&h<9)||(h>=17&&h<19)?1.6:(h<5?0.4:(h>=22?0.6:1)); }
function trafTick(){ var P=PP(), L=nearestTowns(P.x,P.z,1)[0], pf=L?Math.sqrt(cityPopF(L.c.name)):1, tier=(typeof PERF==='object'&&PERF.tier!==undefined)?PERF.tier:1;
  if(TRAF39.auto){ var m=Math.round(TRAF39.base*trafRush()*pf); AI_MAX=clamp38(m,3,tier===0?6:18); }
  var n=0, sum=0, stop=0; ai.forEach(function(c){ var p=c.g.position; if(Math.hypot(p.x-P.x,p.z-P.z)>120) return; n++; var vm=c.vmax||9; sum+=Math.min(1,(c.sp||0)/vm); if((c.sp||0)<1) stop++; });
  TRAF39.n=n; TRAF39.stop=stop; TRAF39.avg=n?sum/n:1; TRAF39.cong=n?Math.round((1-TRAF39.avg)*100):0; TRAF39.hist.push(TRAF39.cong); if(TRAF39.hist.length>30) TRAF39.hist.shift();
  if(L){ var c=V39W.cities[L.c.name]; if(c) c.cong=TRAF39.cong; }
  if(TRAF39.inc&&S.traffic&&typeof caseNew==='function'){ TRAF39.incT-=5; if(TRAF39.incT<=0){ TRAF39.incT=rnd38(120,300)/trafRush(); var pick=null; ai.forEach(function(c){ var p=c.g.position, d=Math.hypot(p.x-P.x,p.z-P.z); if(!pick&&d>40&&d<130&&(c.sp||0)>3) pick=p; });
    if(pick&&Math.random()<0.5+TRAF39.cong/200){ caseNew(new V3(pick.x,pick.y,pick.z),0,false); TRAF39.lastInc=Math.round(G38.clock); toast('\uD83D\uDEA8 交通事故通報：警察、救護、拖吊、道路搶修依序處理（職業「\uD83D\uDCCB 接案」可以接）'); } } } }
var _aiSpawn39=aiSpawn; aiSpawn=function(){ var n0=ai.length; var r=_aiSpawn39.apply(this,arguments); for(var i=n0;i<ai.length;i++){ var c=ai[i]; c.vmax=(c.vmax||9)*(TRAF39.limit/50); } return r; };
function trafSetCycle(s,quiet){ TRAF39.cycle=clamp38(Math.round(s),14,40); TL_CYCLE=TRAF39.cycle; if(!quiet) toast('\uD83D\uDEA6 號誌週期調整為 '+TRAF39.cycle+' 秒'); }
/* ---------- 電力網路：發電設施 → 變電所 → 城市；簡化節點網路，不做方塊級電路 ---------- */
LIC38.power={n:'電業執照（發電業）',fee:6000,q:'safety',d:'經營發電廠、變電所，賣電給城市與工廠'};
CO38.energy={n:'能源公司',lic:'power',fee:12000,wage:500}; ROLES39.energy=[['opr','電廠運轉員',500,'每座電廠需要人看顧，人手不足會降載'],['lineman','線路技師',550,'降低跳電、維修設備']];
function simpleTower(p,h,mi){ p.push([cyl(0.35,0.6,h,10,0,h/2,0),mi]); }
D('SOLAR39','太陽能板陣列 8×8（發電 120 kW，白天）','fact',8,8,6,function(){ var p=[]; for(var i=0;i<3;i++) for(var j=0;j<2;j++){ var x=-2.6+i*2.6, z=-1.8+j*3.6; p.push([cyl(0.08,0.08,1.0,6,x,0.5,z),2]); var g=new T.BoxGeometry(2.4,0.08,3.2); g.rotateX(-0.45); g.translate(x,1.3,z); p.push([g,1]); }
  p.push([bx(8,0.1,8,0,0.05,0),3]); return {parts:p}; },{acc:[SM({color:0x1b3a6e,roughness:0.25,metalness:0.4}),ACC.steel,ACC.dark],dc:0});
D('WIND39','風力發電機 4×4（發電 0～180 kW，看風）','fact',4,4,90,function(){ var p=[]; p.push([cyl(0.5,0.9,30,12,0,15,0),0]); p.push([bx(1.4,1.2,3.2,0,30.4,0.6),0]); return {parts:p,spins:[{parts:[[sph(0.6,0,0,0,10,8),0],[bx(0.6,13,0.12,0,6.5,0),0],[(function(){ var g=new T.BoxGeometry(0.6,13,0.12); g.translate(0,6.5,0); g.rotateZ(2.094); return g; })(),0],[(function(){ var g=new T.BoxGeometry(0.6,13,0.12); g.translate(0,6.5,0); g.rotateZ(-2.094); return g; })(),0]],c:[0,30.4,2.4],axis:'z',kind:'fan'}]}; },{acc:[ACC.white],dc:0});
D('HYDRO39','小型水力發電站 8×8（發電 200 kW，要靠近水）','fact',8,8,14,function(){ var p=[]; p.push([bx(8,4.6,6,0,2.3,-1),0]); p.push([bx(7,0.4,6.4,0,4.8,-1),1]); for(var i=0;i<3;i++) p.push([cylZ(0.6,2.2,12,-2.4+i*2.4,1.0,3.1),2]); p.push([bx(1.8,2.6,0.1,2.6,1.4,2.02),3]); return {parts:p}; },{acc:[ACC.dark,ACC.steel,ACC.glass],dc:8});
D('BATT39','儲能電池櫃 6×4（容量 800 kWh）','fact',6,4,8,function(){ var p=[]; for(var i=0;i<3;i++){ p.push([bx(1.8,2.8,3.6,-2+i*2,1.4,0),0]); p.push([bx(0.2,0.6,0.05,-2+i*2,2.2,1.82),1]); } return {parts:p}; },{acc:[SM({color:0x2fae66,emissive:0x0a3018})],dc:0});
D('GENSET39','備用發電機 4×6（發電 80 kW，耗柴油）','fact',4,6,8,function(){ var p=[]; p.push([bx(3.6,2.4,5.6,0,1.4,0),0]); for(var i=0;i<6;i++) p.push([bx(3.62,0.06,0.5,0,1.0+i*0.25,-2.2),1]); p.push([cyl(0.15,0.15,1.2,8,1.2,3.1,1.8),1]); return {parts:p}; },{acc:[ACC.dark],dc:7});
D('SUBST39','變電所 8×8（把電廠接上城市電網）','fact',8,8,16,function(){ var p=[]; p.push([bx(8,0.2,8,0,0.1,0),2]); for(var i=0;i<2;i++){ p.push([bx(2.2,2.6,2.2,-2+i*4,1.5,-1.6),0]); p.push([cyl(0.25,0.25,1.6,8,-2+i*4,3.6,-1.6),1]); }
  [[-3.6,-3.6],[3.6,-3.6],[-3.6,3.6],[3.6,3.6]].forEach(function(c){ p.push([bx(0.15,5.6,0.15,c[0],2.8,c[1]),1]); }); p.push([bx(7.4,0.15,0.15,0,5.5,-3.6),1]); p.push([bx(7.4,0.15,0.15,0,5.5,3.6),1]);
  for(var x=-3.9;x<=3.9;x+=0.9){ p.push([bx(0.05,1.8,0.05,x,1.0,3.95),3]); p.push([bx(0.05,1.8,0.05,x,1.0,-3.95),3]); } return {parts:p}; },{acc:[ACC.dark,ACC.steel,ACC.steel],dc:12});
var PLANT39={therm:{t:'POWERPLANT',n:'\uD83C\uDFED 火力發電廠',kw:400,cost:180000,fuel:'coal',fq:0.6,env:8},solar:{t:'SOLAR39',n:'☀ 太陽能',kw:120,cost:60000},wind:{t:'WIND39',n:'\uD83C\uDF2C 風力',kw:180,cost:90000},hydro:{t:'HYDRO39',n:'\uD83D\uDCA7 水力',kw:200,cost:120000,water:1},batt:{t:'BATT39',n:'\uD83D\uDD0B 儲能電池',kw:0,cap:800,cost:70000},gen:{t:'GENSET39',n:'⛽ 備用發電機',kw:80,cost:25000,dies:40},sub:{t:'SUBST39',n:'⚡ 變電所',kw:0,cost:50000}};
var POW39={town:{},wind:0.6};
function plantOut(pl,co){ var P=PLANT39[pl.k], kw=P.kw; if(pl.k==='solar'){ var h=hourNow(); kw*=S.cycle===false?0.7:Math.max(0,Math.sin((h-6)/12*Math.PI)); } if(pl.k==='wind') kw*=POW39.wind; return kw; }
function plantNode(pl){ var best=null, bd=160; myCos('energy').forEach(function(co){ (co.plants||[]).forEach(function(q){ if(q.k!=='sub') return; var d=Math.hypot(q.x-pl.x,q.z-pl.z); if(d<bd){ bd=d; best=q; } }); }); return best; }
function subTown(sub){ var L=nearestTowns(sub.x,sub.z,1)[0]; if(!L) return null; var cc=townCenter(L.c); return Math.hypot(cc.x-sub.x,cc.z-sub.z)<L.c.N*TP*VS*0.7+300?L.c.name:null; }
function powTick(){ POW39.wind=clamp38(POW39.wind+rnd38(-0.15,0.15),0.05,1); var T={}; Object.keys(V39W.cities).forEach(function(n){ var c=V39W.cities[n], h=hourNow(), peak=S.cycle!==false&&((h>=13&&h<16)||(h>=18&&h<21)); var dem=c.pop*0.5*(peak?1.25:1), base=c.pop*0.5*(peak?0.95:1.08);
    myCos('fac').forEach(function(f){ if(f.town===n&&f.fac) dem+=FAC39[f.sub].kw; }); myCos('agri').forEach(function(f){ if(f.town===n&&f.barn) dem+=15; }); T[n]={dem:dem,base:base,pl:0,peak:peak}; });
  myCos('energy').forEach(function(co){ V39.Company.upgrade(co); co.gen=0; co.sold=0; var crew=coStaffPower(co,'opr'), need=(co.plants||[]).filter(function(q){ return q.k!=='sub'&&q.k!=='batt'; }).length, care=need?Math.min(1,crew/need):1;
    (co.plants||[]).forEach(function(pl){ if(pl.k==='sub'||pl.k==='batt') return; if(!siteAt(pl)){ pl.off='設施不見了'; return; } var kw=plantOut(pl,co)*care, P=PLANT39[pl.k];
      if(P.fuel){ if((co.stock[P.fuel]||0)<P.fq&&!coBuy(co,P.fuel,P.fq*4,'電廠燃料')) { pl.off='缺燃料'; return; } gdAdd(co.stock,P.fuel,-P.fq); } if(P.dies&&!coPay(co,P.dies,'柴油')){ pl.off='缺柴油'; return; }
      var node=plantNode(pl), tn=node&&subTown(node); if(!tn||!T[tn]){ pl.off='沒有接上變電所（160 公尺內要有變電所，變電所要在城市附近）'; return; } pl.off=''; pl.out=Math.round(kw); T[tn].pl+=kw; T[tn].src=T[tn].src||[]; T[tn].src.push([co,kw]); co.gen+=kw; }); });
  Object.keys(T).forEach(function(n){ var t=T[n], sup=t.base+t.pl; myCos('energy').forEach(function(co){ (co.plants||[]).forEach(function(b){ if(b.k!=='batt') return; var node=plantNode(b), tn=node&&subTown(node); if(tn!==n) return; b.soc=b.soc||0; if(sup>t.dem){ var ch=Math.min(150,sup-t.dem,PLANT39.batt.cap-b.soc); b.soc+=ch; sup-=ch; } else { var dis=Math.min(150,t.dem-sup,b.soc); b.soc-=dis; sup+=dis; co.gen+=dis; (t.src=t.src||[]).push([co,dis]); } }); });
    t.ratio=sup/Math.max(1,t.dem); var price=t.ratio<1?1.6:0.8; (t.src||[]).forEach(function(s){ var v=Math.round(s[1]*price); if(v>0){ Economy.createTransaction({from:V39W.cities[n].funds>=v?'city:'+n:'world',to:'co:'+s[0].id,amt:v,reason:'售電給 '+n+' 電網（'+Math.round(s[1])+' kW）',cat:'rev'}); s[0].sold+=v; } });
    var c=V39W.cities[n]; c.pow=Math.round(t.ratio*100)/100; if(t.ratio<0.85&&!c._out){ c._out=1; toast('⚡ '+n+' 電力不足（供電 '+Math.round(t.ratio*100)+'%），工廠降載'); } if(t.ratio>=1) c._out=0; });
  POW39.town=T; }
function powRatio(n){ var t=POW39.town[n]; return t&&t.ratio!==undefined?Math.min(1.2,t.ratio):1; }
function powSeller(n){ var t=POW39.town[n]; if(!t||!t.src||!t.src.length) return null; return t.src[0][0]; }
function siteAt(pl){ var ok=false; pieces.forEach(function(q){ if(!ok&&q.t===pl.t&&q.x===pl.x&&q.z===pl.z) ok=true; }); return ok; }
function plantBuild(co,k){ var P=PLANT39[k]; if(!P) return; if(P.water){ var Pp=PP(), wet=false; for(var a=-12;a<=12&&!wet;a+=3) for(var b=-12;b<=12&&!wet;b+=3){ var vx=Math.floor(Pp.x/VS)+a, vz=Math.floor(Pp.z/VS)+b; if(getVoxel(vx,surfaceY(vx,vz),vz)===73) wet=true; } if(!wet){ toast('水力發電要蓋在河邊或湖邊（24 格內要有水）'); return; } }
  var key='_pl'+Date.now(); siteBuild(co,P.t,key,P.cost,P.n.slice(2)); if(co[key]){ co.plants=co.plants||[]; co.plants.push({k:k,t:P.t,x:co[key].x,y:co[key].y,z:co[key].z}); delete co[key]; g38Save(); } }
/* ---------- 橋梁與隧道工程 ---------- */
EQUIP39.crane=['移動式吊車',70000];
JOBK39.bridge={n:'橋梁工程',eq:['crane','roller'],per:140,mat:{conc:0.8,steel:0.15},eng:1};
JOBK39.tunnel={n:'隧道工程',eq:['excav','dump'],per:110,mat:{conc:0.5},eng:1};
function lineScan(c,fn){ var cc=townCenter(c), cx=Math.floor(cc.x/VS), cz=Math.floor(cc.z/VS), R=Math.floor(c.N*TP*0.5); for(var dir=0;dir<4;dir++){ var dx=[1,-1,0,0][dir], dz=[0,0,1,-1][dir]; for(var off=-8;off<=8;off+=4){ var r=fn(cx,cz,dx,dz,R,off); if(r) return r; } } return null; }
function bridgeFind(c){ return lineScan(c,function(cx,cz,dx,dz,R,off){ var px=dz!==0?off:0, pz=dx!==0?off:0, start=null, ry=0;
  for(var s=R-10;s<R+80;s++){ var x=cx+dx*s+px, z=cz+dz*s+pz, sy=surfaceY(x,z), t=getVoxel(x,sy,z); if(!start){ if(t===39||t===41||t===40) { ry=sy; continue; } if(t===73&&ry){ start=s; } else if(t!==73) ry=0; } else if(t!==73){ var len=s-start; if(len>=3&&len<=18&&Math.abs(sy-ry)<=2) return {s0:start,s1:s,dx:dx,dz:dz,px:px,pz:pz,ry:ry,cx:cx,cz:cz}; break; } } return null; }); }
function tunnelFind(c){ return lineScan(c,function(cx,cz,dx,dz,R,off){ var px=dz!==0?off:0, pz=dx!==0?off:0, ry=0, start=null;
  for(var s=R-10;s<R+90;s++){ var x=cx+dx*s+px, z=cz+dz*s+pz, sy=surfaceY(x,z), t=getVoxel(x,sy,z); if(!ry){ if(t===39||t===41||t===40) ry=sy; continue; } if(t===73) return null; if(sy-ry>=5){ if(start===null) start=s; } else if(start!==null){ var len=s-start; if(len>=6&&len<=26) return {s0:start,s1:s,dx:dx,dz:dz,px:px,pz:pz,ry:ry}; return null; } else if(sy<ry-2||sy>ry+4) ry=sy; } return null; }); }
var _consJob39f=consJob39; consJob39=function(co,kind){ if(kind!=='bridge'&&kind!=='tunnel') return _consJob39f(co,kind); var t=townByName(co.town); if(!t) return null; var K=JOBK39[kind], f=kind==='bridge'?bridgeFind(t):tunnelFind(t); if(!f) return null; var cells=[], cc=townCenter(t), cx=Math.floor(cc.x/VS), cz=Math.floor(cc.z/VS);
  for(var s=f.s0;s<f.s1;s++) for(var w=-1;w<=1;w++){ var x=cx+f.dx*s+f.px+(f.dz!==0?w:0), z=cz+f.dz*s+f.pz+(f.dx!==0?w:0), y=f.ry;
    if(kind==='bridge'){ var steps=[]; if(w===0&&(s-f.s0)%4===1){ var by=y-1; while(by>2&&getVoxel(x,by,z)===73) by--; for(var yy=by+1;yy<y;yy++) steps.push([yy-y,CONC39]); } steps.push([0,CONC39]); steps.push([0,ASPH]); steps.push([0,w===0?ROADLINE:ROAD]); if(w!==0) steps.push([1,CONC39]); cells.push({x:x,y:y,z:z,steps:steps,st:0}); }
    else cells.push({x:x,y:y,z:z,steps:[[1,0],[2,0],[3,0],[4,CONC39],[0,PACKED],[0,ROAD]].concat(w!==0?[]:[[0,ROADLINE]]),st:0}); }
  if(kind==='tunnel'){ cells.forEach(function(q,i){ if((i%3)!==1) q.steps=q.steps.concat([[1,0]]); }); }
  var J={name:co.town+' '+K.n+'（'+(f.s1-f.s0)+' 格長）',cells:cells,t0:G38.clock,x:(cx+f.dx*f.s0)*VS,z:(cz+f.dz*f.s0)*VS,kind:kind,id:Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36)};
  J.budget=Math.round((f.s1-f.s0)*3*K.per*(1+(co.rep-50)/200)); var mat={}; Object.keys(K.mat).forEach(function(k){ mat[k]=Math.round(K.mat[k]*cells.length*10)/10; }); J.mat=mat; return J; };
/* ---------- 每 5 秒交通、每 30 秒電網 ---------- */
var V39F={t:0,p:0};
var _wuV39f=workUpdate; workUpdate=function(dt){ _wuV39f(dt); if(!gameOn()) return; dt=Math.min(dt,0.5); V39F.t+=dt; V39F.p+=dt; try{ if(V39F.t>=5){ V39F.t=0; trafTick(); } if(V39F.p>=30){ V39F.p=0; powTick(); } }catch(e){ bkgErr(e,'v39 phase3'); } };
/* ---------- 管理中心：交通、能源、市民分頁＋能源公司 ---------- */
V39TABS.splice(2,0,['life','\uD83D\uDC65 市民生活'],['traf','\uD83D\uDEA6 交通管理'],['pow','⚡ 能源']);
V39V.life=function(){ var P=PP(), cnt={}, n=0; vills.forEach(function(v){ if(!v.life) return; if(Math.hypot(v.x-P.x,v.z-P.z)>170) return; n++; var k=v.life.st2==='bus'&&v.life.st==='commute'?'bus':(v.life.inside?'sleep':v.life.st); cnt[k]=(cnt[k]||0)+1; });
  var h='<p>現在 '+Math.floor(hourNow())+' 點。村民照作息表生活：睡覺 → 通勤 → 上班 → 午餐 → 上班 → 購物或回家 → 休閒 → 回家。附近的人照狀態實際走動；遠處整座城市照時段估算人數。</p><h4>\uD83D\uDCCD 附近 170 公尺內（'+n+' 人）</h4><div class="cards">'+Object.keys(LIFE_ST).map(function(k){ return vcard(LIFE_ST[k],cnt[k]||0); }).join('')+'</div>';
  Object.keys(V39W.cities).slice(0,4).forEach(function(nm){ var o=lifeCity(nm), c=V39W.cities[nm]; if(!o) return; h+='<h4>\uD83C\uDFD9 '+escHTML(nm)+'（全市估算）</h4><div class="cards">'+vcard('\uD83D\uDE34 睡覺',o.sleep)+vcard('\uD83D\uDCBC 上班',o.work)+vcard('\uD83D\uDEB6 通勤',o.commute)+vcard('\uD83D\uDECD 購物',o.shop)+vcard('\uD83C\uDFA1 休閒',o.fun)+vcard('\uD83C\uDFE5 求醫',o.sick)+vcard('\uD83D\uDE8C 公車乘客累計',c.riders||0)+vcard('\uD83D\uDCB3 市民消費累計',fm(c.spend||0))+'</div>'; });
  h+='<div class="rw">'+VB('life:on',LIFE39.on?'⏸ 暫停作息模擬':'▶ 開啟作息模擬')+'<br><small>有公車站牌（作品集「城市設施」）的地方，通勤的人會去等公車；在你公司附近的村民會去你的工廠、回收場、畜牧場上班；購物會付營業稅給市府，也會買你食品工廠的產品。</small></div>'; return h; };
V39V.traf=function(){ var h='<div class="cards">'+vcard('附近車輛',TRAF39.n)+vcard('平均車速',Math.round(TRAF39.avg*100)+'%')+vcard('壅塞指數',TRAF39.cong)+vcard('停等車輛',TRAF39.stop)+vcard('車流上限',AI_MAX+' 台')+vcard('時段',trafRush()>1.2?'尖峰':trafRush()<0.7?'離峰':'一般')+'</div>';
  h+='<div class="rw">\uD83D\uDCC8 最近壅塞：'+TRAF39.hist.slice(-20).map(function(v){ return v>60?'\uD83D\uDFE5':v>30?'\uD83D\uDFE8':'\uD83D\uDFE9'; }).join('')+'</div>';
  h+='<h4>\uD83C\uDF9B 控制</h4><div class="rw">速限 '+[40,50,60].map(function(v){ return VB('tlim:'+v,v+' km/h',TRAF39.limit===v?'on':''); }).join('')+'<br>號誌週期 '+TRAF39.cycle+' 秒 '+VB('tcyc:-4','縮短')+VB('tcyc:4','延長')+'<br>'+VB('tauto',TRAF39.auto?'✔ 車流隨人口與尖峰自動調整':'車流固定')+VB('tinc',TRAF39.inc?'✔ 事故通報開':'事故通報關')+'<br><small>速限影響新出現的車；號誌週期影響全部路口。事故會走既有的多職業接案流程（封鎖、送醫、拖吊、搶修）。</small></div>';
  var jobs=myCos('cons').filter(function(c){ return c.job; }); h+='<h4>\uD83D\uDEA7 施工中路段</h4>'+(jobs.map(function(c){ return '<div class="rw">'+escHTML(c.job.name)+'　<small>'+escHTML(c.name)+'</small></div>'; }).join('')||'<small>沒有</small>'); return h; };
V39V.pow=function(){ var h='<p>簡化電網：發電設施要在 160 公尺內接到變電所，變電所要在城市附近，才算接上那座城市的電網。城市本身有台電基本供電，尖峰時段（13–16、18–21 點）用電上升。供電不足時工廠會降載，賣電價格提高。</p>';
  Object.keys(POW39.town).forEach(function(n){ var t=POW39.town[n]; h+='<div class="rw"><b>'+escHTML(n)+'</b>'+(t.peak?' \uD83D\uDD25尖峰':'')+'　需求 '+Math.round(t.dem)+' kW　基本供電 '+Math.round(t.base)+' kW　民營電廠 '+Math.round(t.pl)+' kW<br>供電率 '+meter(Math.min(1,t.ratio||0))+' '+Math.round((t.ratio||0)*100)+'%</div>'; });
  if(!Object.keys(POW39.town).length) h+='<small>電網資料 30 秒更新一次</small>';
  myCos('energy').forEach(function(co){ h+='<h4>⚡ '+escHTML(co.name)+'</h4><div class="rw">發電 '+Math.round(co.gen||0)+' kW　上一輪售電 '+fm(co.sold||0)+'　風速 '+Math.round(POW39.wind*100)+'%<br>'+(co.plants||[]).map(function(pl){ return PLANT39[pl.k].n+' '+(pl.k==='batt'?'電量 '+Math.round(pl.soc||0)+' kWh':pl.k==='sub'?'':(pl.off?'⚠ '+escHTML(pl.off):(pl.out||0)+' kW')); }).join('<br>')+'</div>'; });
  return h+'<p><small>想自己發電賣電：到政府服務中心登記「能源公司」（要電業執照），再到「公司管理」蓋電廠和變電所。</small></p>'; };
var _coV39f=V39V.co; V39V.co=function(){ var h=_coV39f(), co=myCos().filter(function(c){ return String(c.id)===String(V39UI.co); })[0]; if(!co||co.type!=='energy') return h;
  return h+'<h4>⚡ 興建發電設施（在你目前位置附近）</h4><div class="rw">'+Object.keys(PLANT39).map(function(k){ var P=PLANT39[k]; return VB('pbuild:'+co.id+':'+k,P.n+'（'+fm(P.cost)+'）','go'); }).join('')+'<br><small>火力要燒煤（自動採購）、太陽能只在白天、風力看風、水力要靠水、電池在尖峰放電、備用發電機耗柴油。每座電廠需要一位運轉員。</small><br>'+(co.plants||[]).map(function(pl){ return PLANT39[pl.k].n+(pl.off?' ⚠ '+escHTML(pl.off):''); }).join('、')+'</div>'; };
var _coReg39f=coRegHTML; coRegHTML=function(){ return _coReg39f().replace('<br>\uD83C\uDFED 工廠',VB('reg:energy','⚡ 能源公司（電業執照）'+' '+fm(CO38.energy.fee),'go')+'<br>\uD83C\uDFED 工廠'); };
var _v39act3=v39act; v39act=function(a,b){ var p=a.split(':'), k=p[0];
  if(k==='life'){ LIFE39.on=!LIFE39.on; } else if(k==='tlim'){ TRAF39.limit=+p[1]; toast('\uD83D\uDEA6 速限 '+p[1]+' km/h（新出現的車輛套用）'); } else if(k==='tcyc'){ trafSetCycle(TRAF39.cycle+(+p[1])); } else if(k==='tauto'){ TRAF39.auto=!TRAF39.auto; if(!TRAF39.auto) AI_MAX=TRAF39.base; } else if(k==='tinc'){ TRAF39.inc=!TRAF39.inc; }
  else if(k==='pbuild'){ var co=myCos().filter(function(c){ return String(c.id)===p[1]; })[0]; if(co) plantBuild(co,p[2]); }
  else return _v39act3(a,b); g38Save(); v39render(); };
var _roadV39f=V39V.road; V39V.road=function(){ return _roadV39f().replace('Phase 3 世界模擬</b>　⏳ 規劃中','Phase 3 世界模擬</b>　✅ 完成').replace('NPC 生活排程、交通車道與壅塞、電力網','NPC 作息、交通管理中心（速限、號誌、尖峰車流、壅塞、事故）、電力網（6 種發電＋變電所＋儲能）、橋梁與隧道工程'); };
/* 存檔：交通設定跟世界走 */
SNAPX.push(function(o){ if(o.v39) o.v39.traf={limit:TRAF39.limit,cycle:TRAF39.cycle,auto:TRAF39.auto,inc:TRAF39.inc}; });
SNAPL.push(function(d){ var t=d&&d.v39&&d.v39.traf; if(t){ TRAF39.limit=[40,50,60].indexOf(+t.limit)>=0?+t.limit:50; trafSetCycle(+t.cycle||22,true); TRAF39.auto=t.auto!==false; TRAF39.inc=t.inc!==false; } });

/* ================= v39 江湖路線（虛構幫派）：小弟 → 打手 → 角頭 → 堂主 → 副幫主 → 幫主 → 教父 ================= */
var GANG39=[{n:'小弟',jh:0},{n:'打手',jh:60},{n:'角頭',jh:200},{n:'堂主',jh:500},{n:'副幫主',jh:1100},{n:'幫主',jh:2200},{n:'教父',jh:4500}];
var GNAMES39=['青龍會','鐵鷹盟','赤焰堂','海龍幫'];
function gang(){ var g=G38.gang; if(g&&typeof g==='object'){ g.turf=Array.isArray(g.turf)?g.turf:[]; g.casino=g.casino||{}; g.biz=+g.biz||0; g.jh=+g.jh||0; g.r=+g.r||0; g.smug=Array.isArray(g.smug)?g.smug:[]; } return g||null; }
function gTitle(){ var g=gang(); return g?g.nm+' '+GANG39[g.r].n:''; }
function gJoin(nm){ if(gang()){ toast('你已經在道上了'); return; } if(inJail()){ toast('⛓ 服刑中'); return; } var r=payAny(20000,'拜碼頭的紅包'); if(!r) return; G38.gang={nm:GNAMES39.indexOf(nm)>=0?nm:GNAMES39[0],r:0,jh:0,turf:[],casino:{},biz:0,umbT:0,smug:[],t0:G38.clock}; G38.crew=Math.max(G38.crew,1); g38log('\uD83D\uDC09 拜碼頭加入 '+G38.gang.nm); toast('\uD83D\uDC09 你成了 '+G38.gang.nm+' 的小弟，先從圍事、討債做起'); g38Save(); g38render(); }
function gJh(n){ var g=gang(); if(!g) return; g.jh+=n; while(g.r<GANG39.length-1&&g.jh>=GANG39[g.r+1].jh){ g.r++; toast('\uD83D\uDC09 江湖地位上升：'+g.nm+' '+GANG39[g.r].n+'！'); g38log('\uD83D\uDC09 升為 '+GANG39[g.r].n); snd('pick'); } }
function gHeat(n,why){ var g=gang(); heat(n*(g&&g.umbT>G38.clock?0.5:1)*(G38.cop?0.8:1),why); }
var GPOW39=[['collect','\uD83D\uDCBC 圍事收保護費',0,60,'黑錢，地盤和店家越多越多'],['debt','\uD83D\uDCA2 幫錢莊討債',0,90,'一次拿一筆，可能有人受傷'],['recruit','\uD83D\uDC65 招兵買馬',0,30,'小弟 +2～5（每人 3 萬）'],['expand','\uD83C\uDFEA 擴張保護店家',1,60,'保護店家增加，被動收入增加'],
  ['turf','\uD83D\uDEA9 搶下這座城市的地盤',2,180,'每塊地盤每分鐘固定進帳'],['casino','\uD83C\uDFB2 開／升級地下賭場',2,60,'要在自己的地盤，收入很高，會被掃蕩'],['umbrella','☂ 買通警界當保護傘',2,300,'15 分鐘內調查減半、賭場不會被抄'],
  ['sand','⛰ 盜採砂石＋圍標工程',3,240,'有營造公司就把錢直接洗進公司'],['smuggle','\uD83D\uDEA2 海上走私',3,200,'投入黑錢，3 分鐘後 1.6～2.6 倍回來，可能被海巡查扣'],['vote','\uD83D\uDDF3 綁樁助選',3,240,'參選時支持度大增；沒參選就賣票給候選人'],['whiten','\uD83E\uDDFC 漂白進公司',4,120,'黑錢 88% 變成公司資金，每次最多 300 萬'],['empire','\uD83D\uDC51 整合全台角頭',5,600,'10 分鐘內所有江湖收入 ×2']];
function gAct(a,amt){ var g=gang(); if(!g){ toast('還沒拜碼頭'); return; } if(inJail()){ toast('⛓ 服刑中'); return; } var row=GPOW39.filter(function(r){ return r[0]===a; })[0]; if(!row) return; if(g.r<row[2]){ toast('要當上 '+GANG39[row[2]].n+' 才能'+row[1].slice(2)); return; } var s=cd38('g_'+a); if(s){ toast('⏳ '+s+' 秒後'); return; }
  var P=PP(), town=govTownName(P.x,P.z), mult=(1+g.r*0.6)*(g.empT>G38.clock?2:1), ok=true;
  if(a==='collect'){ var v=Math.round((8000+g.biz*4000+g.turf.length*20000)*mult*rnd38(0.8,1.3)); gainDirty(v,'圍事保護費'); gHeat(2); gJh(6); }
  else if(a==='debt'){ var v2=Math.round(rnd38(30000,90000)*mult); gainDirty(v2,'討債抽成'); gHeat(3); gJh(10); if(Math.random()<0.12&&G38.crew>1){ G38.crew--; toast('\uD83E\uDE79 對方反抗，一個小弟受傷退出'); } }
  else if(a==='recruit'){ var n=Math.floor(rnd38(2,6)); if(!payAny(n*30000,'安家費')){ ok=false; } else { G38.crew+=n; gJh(n*2); toast('\uD83D\uDC65 收了 '+n+' 個小弟（共 '+G38.crew+' 人）'); } }
  else if(a==='expand'){ var cap=10+g.turf.length*12+g.r*4, add=Math.min(cap-g.biz,1+Math.floor(G38.crew/3)); if(add<=0){ toast('這些地盤的店家都收了（上限 '+cap+'），先搶更多地盤'); ok=false; } else { g.biz+=add; gHeat(2); gJh(add*3); toast('\uD83C\uDFEA 新增 '+add+' 家保護店家（共 '+g.biz+'）'); } }
  else if(a==='turf'){ if(g.turf.indexOf(town)>=0){ toast(town+' 已經是你的地盤'); ok=false; } else { var win=0.35+G38.crew*0.035+g.r*0.06; if(Math.random()<Math.min(0.92,win)){ g.turf.push(town); gJh(60); gHeat(6,'地盤火拼'); toast('\uD83D\uDEA9 拿下 '+town+' 的地盤！'); g38log('\uD83D\uDEA9 拿下 '+town+' 地盤'); } else { G38.crew=Math.max(0,G38.crew-2); gHeat(8,'火拼失敗'); toast('\uD83D\uDCA5 火拼輸了，折損兩個小弟'); } } }
  else if(a==='casino'){ if(g.turf.indexOf(town)<0){ toast('要先拿下 '+town+' 的地盤'); ok=false; } else { var lv=g.casino[town]||0; if(lv>=5){ toast('賭場已經最大'); ok=false; } else if(!payAny((lv+1)*300000,lv?'賭場擴建':'開地下賭場')){ ok=false; } else { g.casino[town]=lv+1; gJh(40); gHeat(5); toast('\uD83C\uDFB2 '+town+' 地下賭場 Lv.'+(lv+1)+'（每分鐘約 '+fm((lv+1)*40000*mult)+'）'); } } }
  else if(a==='umbrella'){ var O=offs(town).pchief, cost=Math.round(500000*(1+g.r*0.5)); ok=false; bribe(O,cost,'保護傘',function(){ g.umbT=G38.clock+900; gJh(30); toast('☂ '+O.nm+' 收下了：15 分鐘內調查減半、賭場不會被抄'); }); cd38('g_'+a,row[3]); g38Save(); g38render(); return; }
  else if(a==='sand'){ var co=myCos('cons')[0], v3=Math.round(rnd38(300000,800000)*mult); if(co){ Economy.deposit('co:'+co.id,v3,'得標工程款（圍標）',null,'rev'); toast('⛰ 圍標成功，「'+co.name+'」入帳 '+fm(v3)+'（已經是乾淨的錢）'); } else gainDirty(Math.round(v3*0.7),'盜採砂石'); gHeat(8,'圍標盜採'); gJh(40); }
  else if(a==='smuggle'){ amt=Math.round(amt||0); if(amt<100000){ toast('最少投入 10 萬（在上面輸入金額）'); ok=false; } else if(G38.dirty<amt){ toast('黑錢不夠'); ok=false; } else { Economy.withdraw('black',amt,'走私本金',null,'black'); g.smug.push({a:amt,t:G38.clock+180}); gHeat(4); toast('\uD83D\uDEA2 船出海了，3 分鐘後回來'); } }
  else if(a==='vote'){ if(G38.camp){ G38.camp.sup=clamp38(G38.camp.sup+12,1,99); if(!payAny(200000,'樁腳走路工')) { ok=false; } else { gHeat(6,'綁樁'); gJh(20); toast('\uD83D\uDDF3 各里樁腳全動起來，支持度 +12'); } } else { gainDirty(Math.round(rnd38(300000,600000)*mult),'幫候選人綁樁'); gHeat(6,'綁樁'); gJh(20); } }
  else if(a==='whiten'){ var co2=myCos()[0]; if(!co2){ toast('要先有公司'); ok=false; } else { var v4=Math.min(G38.dirty,3000000); if(v4<1000){ toast('沒有黑錢'); ok=false; } else { Economy.withdraw('black',v4,'漂白',null,'wash'); Economy.deposit('co:'+co2.id,Math.round(v4*0.88),'營業收入（漂白）',null,'rev'); gHeat(3); toast('\uD83E\uDDFC '+fm(v4)+' 漂白進「'+co2.name+'」（'+fm(v4*0.88)+'）'); } } }
  else if(a==='empire'){ g.empT=G38.clock+600; gHeat(15,'整合全台角頭'); gJh(150); toast('\uD83D\uDC51 全台角頭都來拜碼頭，10 分鐘內江湖收入 ×2'); }
  if(ok) cd38('g_'+a,row[3]); g38Save(); g38render(); }
/* 每分鐘：地盤、店家、賭場的固定收入；走私回航；賭場可能被掃蕩；敵對幫派可能來搶地盤 */
function gTick(){ var g=gang(); if(!g||inJail()) return; var mult=(1+g.r*0.6)*(g.empT>G38.clock?2:1), v=g.turf.length*30000*mult+g.biz*4000*mult, casinoLv=0, umb=g.umbT>G38.clock;
  Object.keys(g.casino).forEach(function(t){ var lv=g.casino[t]; casinoLv+=lv; v+=lv*40000*mult; if(!umb&&!(G38.cop&&G38.cop.r>=3)&&Math.random()<0.04*(typeof rnHasOff==='function'&&rnHasOff('p1')?0.6:1)){ g.casino[t]=Math.max(0,lv-1); heat(8,'賭場被掃蕩'); caseAdd(6,'經營地下賭場'); toast('\uD83D\uDE93 警方掃蕩 '+t+' 的地下賭場，賭場降一級'); if(!g.casino[t]) delete g.casino[t]; } });
  if(v>0){ gainDirty(Math.round(v),null); g.last=Math.round(v); gJh(Math.round(v/50000)); } heat((g.turf.length*0.15+casinoLv*0.2)*(umb?0.4:1)*(G38.cop?0.8:1));
  g.smug=g.smug.filter(function(s){ if(G38.clock<s.t) return true; if(Math.random()<0.15*(typeof smugK40==='function'?smugK40():1)){ toast('\uD83D\uDEA8 海巡查扣走私船，'+fm(s.a)+' 血本無歸'); heat(6,'走私被查'); } else { var back=Math.round(s.a*rnd38(1.6,2.6)); gainDirty(back,'走私獲利'); gJh(25); } return false; });
  if(g.turf.length&&Math.random()<0.06){ var t2=g.turf[Math.floor(Math.random()*g.turf.length)], tribute=Math.round(100000*(1+g.r));
    choice('⚔ 敵對幫派來搶地盤','對方帶人到 '+t2+' 鬧事，要你讓出地盤。',[{l:'\uD83D\uDCAA 帶小弟迎戰',s:'贏了江湖地位大漲；輸了會折損小弟甚至丟地盤',fn:function(){ if(Math.random()<0.4+G38.crew*0.035+g.r*0.05){ gJh(80); toast('\uD83D\uDCAA 守住 '+t2+'！'); } else { G38.crew=Math.max(0,G38.crew-3); if(Math.random()<0.5){ g.turf=g.turf.filter(function(x){ return x!==t2; }); delete g.casino[t2]; toast('\uD83D\uDCA5 守不住，'+t2+' 地盤被搶走了'); } else toast('\uD83D\uDCA5 折損三個小弟，勉強守住'); } heat(6,'街頭火拼'); g38Save(); }},
      {l:'\uD83E\uDD1D 談判付錢了事',s:'付 '+fm(tribute)+'，保住地盤',fn:function(){ if(payAny(tribute,'給敵對幫派的和解金')) toast('\uD83E\uDD1D 談妥了'); else { g.turf=g.turf.filter(function(x){ return x!==t2; }); toast('付不出錢，地盤丟了'); } g38Save(); }},
      {l:'\uD83C\uDFF3 讓出地盤',fn:function(){ g.turf=g.turf.filter(function(x){ return x!==t2; }); delete g.casino[t2]; g38Save(); }}]); } }
var GT39=0;
var _wuG39=workUpdate; workUpdate=function(dt){ _wuG39(dt); if(!gameOn()) return; GT39+=Math.min(dt,0.5); if(GT39>=60){ GT39=0; try{ gTick(); }catch(e){ bkgErr(e,'gTick'); } } };
/* 判刑時黑道勢力也受打擊 */
var _verdict39=verdict; verdict=function(){ var g=gang(), had=G38.cs; _verdict39(); if(g&&had&&inJail()){ g.r=Math.max(0,g.r-1); g.jh=GANG39[g.r].jh; g.biz=Math.floor(g.biz/2); g.casino={}; toast('\uD83D\uDC09 你被關了，幫裡地位降了一級，賭場全被抄'); } };
G38TABS.splice(4,0,['gang','\uD83D\uDC09 江湖']);
G38V.gang=function(){ var g=gang(), h=statusHTML();
  if(!g) return h+'<p>道上的路線（虛構幫派）：拜碼頭當小弟，靠圍事、討債、地盤、地下賭場、走私、圍標賺大錢，一路做到教父。和警界、政界都能互相掩護。</p><div class="rw">選一個堂口：'+GNAMES39.map(function(n){ return B38('gjoin:'+n,'\uD83D\uDC09 拜碼頭：'+n+'（紅包 2 萬）','bad'); }).join('')+'</div>';
  var nx=GANG39[g.r+1], casinos=Object.keys(g.casino);
  h+='<div class="rw on">\uD83D\uDC09 <b>'+escHTML(g.nm)+' '+GANG39[g.r].n+'</b>　江湖地位 '+Math.round(g.jh)+(nx?'（升'+nx.n+'要 '+nx.jh+'）':'')+'<br>\uD83D\uDC65 小弟 '+G38.crew+'　\uD83D\uDEA9 地盤 '+(g.turf.length?g.turf.map(escHTML).join('、'):'沒有')+'　\uD83C\uDFEA 保護店家 '+g.biz+'<br>\uD83C\uDFB2 賭場：'+(casinos.length?casinos.map(function(t){ return escHTML(t)+' Lv.'+g.casino[t]; }).join('、'):'沒有')+'<br>\uD83D\uDCB0 上一分鐘固定收入 '+fm(g.last||0)+(g.umbT>G38.clock?'　☂ 保護傘剩 '+Math.ceil(g.umbT-G38.clock)+' 秒':'')+(g.empT>G38.clock?'　\uD83D\uDC51 收入 ×2':'')+'</div>';
  if(g.smug.length) h+='<div class="rw">\uD83D\uDEA2 走私船：'+g.smug.map(function(s){ return fm(s.a)+'（'+Math.max(0,Math.ceil(s.t-G38.clock))+' 秒）'; }).join('、')+'</div>';
  h+='<input data-i="gamt" type="number" min="100000" step="100000" placeholder="走私投入金額"> ';
  GPOW39.forEach(function(r){ var lock=g.r<r[2], s=cd38('g_'+r[0]); h+='<br>'+B38('gp:'+r[0],r[1]+(lock?'（'+GANG39[r[2]].n+'）':s?'（'+s+'s）':''),(lock||s?'dim ':'')+'bad')+'<small>'+r[4]+'</small>'; });
  h+='<p><small>江湖收入都是黑錢，可以直接送紅包、買票、打點，或到「\uD83E\uDDFC 洗錢」洗白。被判刑會掉一級、賭場全被抄。同時當警察（黑白兩道）或買了保護傘，風險會下降。</small></p>'+B38('gquit','金盆洗手（退出江湖）'); return h; };
var _g38act39g=g38act; g38act=function(a,b){ var p=a.split(':');
  if(p[0]==='gjoin'){ gJoin(p[1]); return; } if(p[0]==='gp'){ gAct(p[1],+iv(b,'gamt')||0); return; } if(p[0]==='gquit'){ ask('確定金盆洗手？地盤、店家、賭場都會交給別人',function(){ G38.gang=null; g38log('\uD83D\uDC09 金盆洗手'); g38Save(); g38render(); }); return; }
  return _g38act39g(a,b); };
ACH38.push(['godfather','\uD83D\uDC09 教父','江湖地位到達教父',function(){ var g=gang(); return !!(g&&g.r>=6); }]);
/* 對話框永遠在面板上面（之前會被政府與經濟、管理中心面板擋住） */
(function(){ var st=document.createElement('style'); st.textContent='#bkg-root .bkg-ask{z-index:80 !important}#bkg-root .bkg-vtalk{z-index:79 !important}'; document.head.appendChild(st); })();
/* 公司改名（管理中心） */
var _coV39g=V39V.co; V39V.co=function(){ var h=_coV39g(); var co=myCos().filter(function(c){ return String(c.id)===String(V39UI.co); })[0]; return co?h.replace('<h4>\uD83D\uDCBC 財務</h4>',VB('rename:'+co.id,'✏ 公司改名')+'<h4>\uD83D\uDCBC 財務</h4>'):h; };
var _v39act4=v39act; v39act=function(a,b){ var p=a.split(':'); if(p[0]==='rename'){ var co=myCos().filter(function(c){ return String(c.id)===p[1]; })[0]; if(!co) return; askText('公司新名稱（可以用中文，最多 16 字）',co.name,function(n){ n=cleanName(n,16); if(!n) return; co.name=n; toast('✏ 公司改名為「'+n+'」'); g38Save(); v39render(); }); return; } return _v39act4(a,b); };
/* ================= 不定時掃黑行動 ================= */
var SWEEPN39=['雷霆','鐵拳','靖平','破浪','斬龍','清源'];
function sweepS(){ var s=G38.sweep; if(!s||typeof s!=='object') s=G38.sweep={next:G38.clock+rnd38(480,1200),end:0,mode:'',name:'',warned:0,listed:0,flee:0}; return s; }
function sweeping(){ var s=sweepS(); return s.end>G38.clock; }
function sweepTarget(){ var g=gang(); return !!(g||(G38.cop&&G38.cop.net&&G38.cop.net.length)); }
function sweepTick(){ var s=sweepS(), g=gang();
  if(!sweeping()&&s.end&&G38.clock>=s.end){ s.end=0; s.mode=''; s.listed=0; toast('✅ 掃黑專案「'+s.name+'」告一段落'); g38log('✅ 掃黑專案結束'); }
  if(!sweeping()){ var lead=s.next-G38.clock;
    if(lead<=90&&lead>0&&!s.warned&&sweepTarget()){ s.warned=1; var O=offs((G38.cop&&G38.cop.town)||govTownName(PP().x,PP().z)), who=null; ['pchief','pros','ia','eth'].forEach(function(k){ if(!who&&O[k].rel>=50) who=O[k]; }); if(!who&&g&&g.umbT>G38.clock) who={n:'保護傘',nm:''}; if(!who&&G38.cop&&G38.cop.r>=2) who={n:'警局',nm:'內部消息'};
      if(who){ toast('\uD83D\uDCDE '+who.n+' '+who.nm+'：「一分半鐘後有大規模掃黑，快準備！」'); snd('err'); } }
    if(G38.clock>=s.next){ var risk=(g?1+g.r*0.15+g.turf.length*0.1:1)*(1+G38.heat/100); s.next=G38.clock+rnd38(600,1500)/Math.min(2,risk); s.warned=0; s.name=SWEEPN39[Math.floor(Math.random()*SWEEPN39.length)]; s.end=G38.clock+180; s.mode='open'; s.flee=0;
      s.listed=g?(Math.random()<0.15+g.r*0.08+G38.heat/250?1:0):0; sweepStart(s); } return; }
  /* 行動中：每 20 秒結算一次 */
  s.acc=(s.acc||0)+1; if(s.acc<4) return; s.acc=0; sweepRound(s); }
function sweepStart(s){ var g=gang(); g38log('\uD83D\uDEA8 掃黑專案「'+s.name+'」開始'); snd('crash');
  if(G38.cop&&!g){ choice('\uD83D\uDEA8 全國掃黑專案「'+s.name+'」','長官下令全面掃蕩幫派與不法場所，3 分鐘行動。',[{l:'\uD83D\uDE94 全力配合掃黑',s:'功績大增、聲望上升；保護網的店家會被抄',fn:function(){ s.mode='cop'; var n=G38.cop.net.length; G38.cop.net=[]; G38.merit+=80+n*15; G38.rep=clamp38(G38.rep+4,0,100); copPromo(); toast('\uD83D\uDE94 帶隊掃蕩，功績大增'+(n?'（自己的保護網也一起切割了）':'')); g38Save(); }},
      {l:'\uD83E\uDD2B 偷偷放水給道上',s:'道上會「感謝」你，風險上升',fn:function(){ s.mode='leak'; gainDirty(Math.round(BREF[Math.min(6,G38.cop.r+2)]*rnd38(1,2.5)),'掃黑前放消息的謝禮'); heat(10,'洩漏偵查機密'); g38Save(); }},
      {l:'照常上班',fn:function(){}}]); return; }
  if(!g){ toast('\uD83D\uDEA8 全國掃黑專案「'+s.name+'」開始，街頭臨檢增加（你沒有涉黑，不受影響）'); return; }
  var O=offs(govTownName(PP().x,PP().z)).pros, cost=Math.round(800000*(1+g.r*0.6));
  choice('\uD83D\uDEA8 掃黑專案「'+s.name+'」來了！',(s.listed?'⚠ 你被列為「治平對象」，專案小組會優先查你。':'這次你不是主要目標，但地盤和賭場都可能被抄。')+'行動持續 3 分鐘。',[
    {l:'\uD83C\uDFE0 避風頭（暫停營業）',s:'這段期間江湖收入歸零，被抄的機率大降',fn:function(){ s.mode='hide'; g38Save(); }},
    {l:'\uD83D\uDCBC 照常營業',s:'收入照拿，但每 20 秒都可能被抄、小弟被抓',fn:function(){ s.mode='open'; g38Save(); }},
    {l:'\uD83E\uDDE7 買通專案小組',s:'約 '+fm(cost)+'；成功就整個專案繞過你，失敗會被重點偵辦',fn:function(){ s.mode='open'; var r=bribe(O,cost,'專案小組放水',function(){ s.mode='bought'; s.listed=0; toast('\uD83E\uDD2B 專案小組「漏掉」了你的地盤'); }); if(!r&&G38.cs){ s.listed=1; } g38Save(); }},
    {l:'✈ 跑路出國',s:'整段期間完全安全，但不能用江湖功能，店家流失 3 成'+(exitBan40()?'（⛔ 你被移民署限制出境）':''),fn:function(){ if(exitBan40()){ toast('\uD83D\uDEC2 移民署：你是刑案被告，限制出境！只能留在國內'); s.mode='hide'; g38Save(); return; } s.mode='flee'; s.flee=1; g.biz=Math.floor(g.biz*0.7); toast('✈ 先到國外避避風頭'); g38Save(); }},
    {l:'\uD83E\uDDCD 交出小弟頂罪',s:'小弟 −3，被列管的話可以脫身',fn:function(){ if(G38.crew<3){ toast('小弟不夠三個'); s.mode='open'; return; } G38.crew-=3; s.listed=0; s.mode='hide'; toast('\uD83E\uDDCD 三個小弟出面扛下來'); g38Save(); }}]); }
function sweepRound(s){ var g=gang(); if(!g||s.mode==='flee'||s.mode==='bought') return; var hide=s.mode==='hide', mod=(g.umbT>G38.clock?0.5:1)*(hide?0.25:1);
  Object.keys(g.casino).forEach(function(t){ if(Math.random()<0.3*mod){ g.casino[t]=Math.max(0,g.casino[t]-1); if(!g.casino[t]) delete g.casino[t]; toast('\uD83D\uDE93 專案小組抄了 '+t+' 的地下賭場'); heat(6); } });
  if(G38.crew>0&&Math.random()<0.35*mod){ var n=Math.min(G38.crew,1+Math.floor(Math.random()*2)); G38.crew-=n; toast('\uD83D\uDE93 '+n+' 個小弟被專案小組帶走'); if(Math.random()<0.4) caseAdd(8,'組織犯罪（小弟供出你）'); }
  if(g.turf.length&&Math.random()<0.12*mod){ var t2=g.turf[Math.floor(Math.random()*g.turf.length)]; g.turf=g.turf.filter(function(x){ return x!==t2; }); delete g.casino[t2]; toast('\uD83D\uDE93 '+t2+' 的據點被拔掉，地盤失守'); }
  if(!hide&&Math.random()<0.4*mod) g.biz=Math.max(0,g.biz-Math.ceil(g.biz*0.15));
  if(s.listed){ caseAdd(hide?6:14,'治平對象：組織犯罪'); heat(hide?3:8,'被列為治平對象'); }
  g38Save(); g38render(true); }
/* 掃黑期間收入：避風頭沒收入、照常營業減半、跑路沒收入、買通照常 */
var _gTick39s=gTick; gTick=function(){ var s=sweepS(); if(sweeping()&&(s.mode==='hide'||s.mode==='flee')){ return; } var g=gang(), before=G38.dirty; _gTick39s(); if(sweeping()&&s.mode==='open'&&g){ var got=G38.dirty-before; if(got>0){ var cut=Math.round(got/2); Economy.withdraw('black',cut,'掃黑期間生意冷清',null,'black'); g.last=Math.round(got-cut); } } };
var _gAct39s=gAct; gAct=function(a,amt){ var s=sweepS(); if(sweeping()&&s.mode==='flee'){ toast('✈ 你人在國外，掃黑結束前不能用江湖功能'); return; } if(sweeping()&&s.mode==='hide'&&['collect','debt','casino','turf','sand','expand'].indexOf(a)>=0){ toast('\uD83C\uDFE0 正在避風頭，掃黑結束（'+Math.ceil(s.end-G38.clock)+' 秒）前先別出手'); return; } return _gAct39s(a,amt); };
var SW39=0;
var _wuSw39=workUpdate; workUpdate=function(dt){ _wuSw39(dt); if(!gameOn()) return; SW39+=Math.min(dt,0.5); if(SW39>=5){ SW39=0; try{ sweepTick(); }catch(e){ bkgErr(e,'sweep'); } } };
/* HUD 與江湖分頁顯示掃黑狀態 */
var _hud39s=g38hud; g38hud=function(){ _hud39s(); var s=sweepS(), el=$('.bkg-g38hud'); if(!el||!sweeping()) return; var t='\uD83D\uDEA8 掃黑專案「'+s.name+'」剩 '+Math.ceil(s.end-G38.clock)+' 秒'+({hide:'（避風頭中）',flee:'（人在國外）',bought:'（已買通）',cop:'（你在帶隊）',leak:''}[s.mode]||''); if(el.innerHTML.indexOf('\uD83D\uDEA8 掃黑')<0){ el.innerHTML=(el.innerHTML?el.innerHTML+'<br>':'')+t; } el.style.display=gameOn()?'block':'none'; el._t=null; };
var _gangV39s=G38V.gang; G38V.gang=function(){ var s=sweepS(), h=_gangV39s(); if(sweeping()) h='<div class="rw red">\uD83D\uDEA8 掃黑專案「'+escHTML(s.name)+'」進行中，剩 '+Math.ceil(s.end-G38.clock)+' 秒　'+({hide:'\uD83C\uDFE0 避風頭中',flee:'✈ 人在國外',bought:'\uD83E\uDD2B 已買通專案小組',open:'\uD83D\uDCBC 照常營業（每 20 秒可能被抄）',cop:'',leak:''}[s.mode]||'')+(s.listed?'<br>⚠ 你被列為治平對象':'')+'</div>'+h; return h; };

/* ================= v39 奢華系統：名店街（豪車展示中心・精品百貨・豪宅建案）、豪車、豪宅、身價 ================= */
function signMat39(txt,bg,fg,bd){ var c=document.createElement('canvas'); c.width=512; c.height=112; var x=c.getContext('2d'); x.fillStyle=bg; x.fillRect(0,0,512,112); x.strokeStyle=bd||fg; x.lineWidth=6; x.strokeRect(6,6,500,100);
  x.fillStyle=fg; x.font='bold 56px sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.shadowColor=fg; x.shadowBlur=14; x.fillText(txt,256,58); return SM({map:new T.CanvasTexture(c),roughness:0.5,emissive:0x222222}); }
ACC.signCar=signMat39('豪車展示中心','#111','#ffd36a'); ACC.signShop=signMat39('精品名店','#0b0b0b','#f4e2b0','#c9a24a'); ACC.signHome=signMat39('豪宅建案中心','#123','#bfe6ff'); ACC.signCas=signMat39('BLOCK VEGAS','#2a0010','#ff3d9a','#ffd36a');
ACC.gold=SM({color:0xd8b04a,roughness:0.25,metalness:0.8}); ACC.neonP=SM({color:0xff3d9a,emissive:0xff2a8a,roughness:0.4}); ACC.neonB=SM({color:0x3dd8ff,emissive:0x1ab8ff,roughness:0.4}); ACC.neonY=SM({color:0xffe14a,emissive:0xffc800,roughness:0.4}); ACC.blackG=SM({color:0x111318,roughness:0.15,metalness:0.6});
D('LUXCAR39','豪車展示中心 14×12','fact',14,12,22,function(){ var p=[]; p.push([bx(14,0.3,12,0,0.15,0),7]); p.push([bx(13.6,0.15,11.6,0,8.0,0),1]); for(var i=0;i<5;i++) p.push([bx(0.25,7.6,0.25,-6.6+i*3.3,4.0,5.6),1]);
  p.push([bx(13.2,7.4,0.08,0,4.0,5.75),3]); p.push([bx(0.08,7.4,11,-6.75,4.0,0),3]); p.push([bx(13.4,7.6,0.3,0,4.0,-5.8),0]); p.push([bx(0.3,7.6,11.6,6.75,4.0,0),0]); p.push([bx(8,1.6,0.15,0,9.0,5.9),4]); p.push([bx(14.2,0.6,12.2,0,8.4,0),5]);
  [[-3.2,1.2,0x6],[3.2,-1.6,0x9]].forEach(function(c,i){ p.push(extr([[c[1]-2.1,0.35],[c[1]+2.1,0.35],[c[1]+2.1,0.75],[c[1]+0.9,0.95],[c[1]+0.2,1.45],[c[1]-1.2,1.5],[c[1]-2.1,0.95]],1.8,i?6:2)); p.push([bx(1.8,0.05,4.4,c[0],0.33,c[1]),5]); });
  return {parts:p}; },{acc:[ACC.white,ACC.dark,ACC.glass,ACC.signCar,ACC.gold,ACC.redglow,ACC.blackG],dc:0,store:'car',uvk:[4]});
D('BOUTIQUE39','精品百貨 12×10','fact',12,10,26,function(){ var p=[]; p.push([bx(12,0.3,10,0,0.15,0),5]); p.push([bx(11.6,9.6,9.4,0,5.1,-0.3),1]); for(var i=0;i<4;i++){ p.push([bx(2.2,4.2,0.06,-4.2+i*2.8,2.6,4.43),3]); p.push([bx(2.4,0.15,0.2,-4.2+i*2.8,4.8,4.45),2]); }
  p.push([bx(11.8,0.4,9.6,0,9.9,-0.3),2]); p.push([bx(7,1.4,0.12,0,7.1,4.5),4]); for(var j=0;j<3;j++) p.push([bx(11.7,0.08,0.08,0,6.3+j*1.2,4.43),2]); p.push([bx(2.6,3.4,0.1,0,1.9,4.48),1]); return {parts:p}; },{acc:[ACC.blackG,ACC.gold,ACC.glass,ACC.signShop,ACC.white],dc:0,store:'shop',uvk:[4]});
D('REALTY39','豪宅建案中心 10×8','fact',10,8,18,function(){ var p=[]; p.push([bx(10,0.3,8,0,0.15,0),5]); p.push([bx(9.6,5.6,7.4,0,3.1,-0.2),1]); p.push([bx(9.2,4.4,0.06,0,2.8,3.53),3]); p.push([bx(10,0.3,8,0,6.0,0),2]); p.push([bx(6.6,1.2,0.1,0,6.9,3.6),4]);
  p.push([cyl(0.08,0.08,5,6,-4.6,3.0,3.8),2]); p.push([bx(0.05,1.4,2.2,-4.6,4.6,2.7),4]); return {parts:p}; },{acc:[ACC.white,ACC.dark,ACC.glass,ACC.signHome,ACC.dark],dc:0,store:'home',uvk:[4]});
D('CASINO39','拉斯維加斯大賭場 BLOCK VEGAS 24×20','fact',24,20,44,function(){ var p=[]; p.push([bx(24,0.4,20,0,0.2,0),6]); p.push([bx(20,12,14,0,6.4,-2.6),1]); p.push([bx(20.4,0.6,14.4,0,12.5,-2.6),2]);
  for(var i=0;i<9;i++){ p.push([bx(1.6,3.2,0.06,-8+i*2,7.4,4.43),3]); p.push([bx(1.6,3.2,0.06,-8+i*2,2.2,4.43),3]); } p.push([bx(6,3.4,0.1,0,1.9,4.5),6]);
  p.push([bx(22,1.0,4.6,0,4.6,6.6),2]); for(var k=0;k<22;k++){ p.push([sph(0.16,-10.8+k*1.03,4.05,8.9,6,4),k%2?4:6]); p.push([sph(0.16,-10.8+k*1.03,5.15,8.9,6,4),k%2?6:4]); }
  for(var c=0;c<4;c++) p.push([cyl(0.35,0.35,4.1,10,-9.5+c*6.33,2.05,8.6),2]);
  p.push([bx(12,3.2,0.3,0,15.0,4.4),4]); p.push([bx(12.6,0.25,0.45,0,13.3,4.4),5]); p.push([bx(12.6,0.25,0.45,0,16.7,4.4),7]);
  p.push([bx(2.4,22,2.4,9.6,11,-6),1]); p.push([bx(2.6,0.4,2.6,9.6,22.2,-6),2]); for(var s=0;s<10;s++) p.push([bx(2.5,0.35,0.06,9.6,3+s*1.9,-4.77),s%3===0?4:s%3===1?6:7]);
  var st=new T.Shape(); for(var a=0;a<10;a++){ var r=a%2?1.2:2.8, an=a*Math.PI/5+Math.PI/2, x=Math.cos(an)*r, y=Math.sin(an)*r; if(a) st.lineTo(x,y); else st.moveTo(x,y); } st.closePath(); var g=new T.ExtrudeGeometry(st,{depth:0.4,bevelEnabled:false}); g.translate(9.6,26.2,-6); p.push([g,7]);
  [-1,1].forEach(function(sd){ p.push([cyl(0.6,0.6,0.5,14,sd*9.5,0.25,8.5),2]); p.push([cyl(0.15,0.15,3,8,sd*9.5,1.9,8.5),2]); p.push([sph(0.7,sd*9.5,3.6,8.5,10,8),8]); });
  return {parts:p}; },{acc:[SM({color:0x3a0c1a,roughness:0.6}),ACC.gold,SM({color:0xffd36a,emissive:0x664400,roughness:0.3}),ACC.signCas,ACC.neonP,ACC.blackG,ACC.neonY,ACC.neonB],dc:0,store:'casino',uvk:[4]});
/* 名店街與賭場的街廓：政府中心兩側 */
function luxBlocks(c){ var m=Math.floor((c.N-1)/2); return {mall:[Math.min(c.N-1,m+1),Math.min(c.N-1,m+1)],cas:[Math.max(0,m-1),Math.min(c.N-1,m+1)]}; }
function blkOrigin(c,b){ return {x:(c.x0+b[0]*TP+TR+2)*VS,z:(c.z0+b[1]*TP+TR+2)*VS}; }
var _townBlock39l=townBlock; townBlock=function(c,bi,bj){ var L=luxBlocks(c), gb=govBlock(c); if(c.N>=3){ [['mall',L.mall],['cas',L.cas]].forEach(function(q){ if(bi===q[1][0]&&bj===q[1][1]&&!(bi===gb[0]&&bj===gb[1])){ c.bl=c.bl||{}; var key='b'+bi+','+bj; if(!c.bl[key]) c.bl[key]={kind:'gov',bs:[]}; } }); } return _townBlock39l(c,bi,bj); };
var _townSpawn39l=townSpawn; townSpawn=function(ch){ _townSpawn39l(ch); try{ var ox=ch.cx*CH, oz=ch.cz*CH, c=null; [[0,0],[15,0],[0,15],[15,15],[8,8]].forEach(function(o){ var t=townAt(ox+o[0],oz+o[1]); if(t&&t.d===0) c=t.c; }); if(!c||c.N<3) return; var L=luxBlocks(c), gb=govBlock(c), Y=Math.round((c.h+1)*VH/PH);
    function put(id,blk,list){ if(blk[0]===gb[0]&&blk[1]===gb[1]) return; var o=blkOrigin(c,blk), vx=Math.floor(o.x/VS), vz=Math.floor(o.z/VS); if(vx<ox||vx>=ox+CH||vz<oz||vz>=oz+CH) return; if(townDone.has(id)) return; townDone.add(id); list.forEach(function(q){ addPiece({t:q[0],x:o.x+q[1],y:Y,z:o.z+q[2],r:0,c:0,m:0},true); }); }
    put('LM'+c.i+','+c.j,L.mall,[['LUXCAR39',0,13],['BOUTIQUE39',14,14],['REALTY39',2,1]]); put('LC'+c.i+','+c.j,L.cas,[['CASINO39',1,3]]); }catch(e){ bkgErr(e,'lux spawn'); } };
/* ---- 豪車 ---- */
function luxCarBody(p,pts,w){ p.push(extr(pts,w,0)); }
D('SUPERCAR','超級跑車 4×9（可駕駛）','vehicle',4,9,6,function(){ var p=[], sp=[]; engWheels(sp,[[-1.72,2.9,1],[1.72,2.9,1],[-1.72,-2.8,0],[1.72,-2.8,0]],0.56,0.5);
  luxCarBody(p,[[-4.4,0.45],[4.45,0.42],[4.5,0.8],[2.7,1.1],[0.9,1.9],[-1.2,1.95],[-3.6,1.4],[-4.4,1.25]],3.8); p.push([beam([0,1.15,2.55],[0,1.88,0.95],3.0,0.05),3]); [-1,1].forEach(function(s){ p.push([bx(0.04,0.55,2.0,s*1.86,1.5,-0.1),3]); p.push([bx(0.06,0.5,1.4,s*1.9,0.75,-1.9),1]); p.push([bx(0.7,0.12,0.06,s*1.3,0.8,4.48),5]); p.push([bx(0.8,0.14,0.06,s*1.3,1.15,-4.42),6]); });
  p.push([bx(3.4,0.08,0.7,0,1.75,-4.0),1]); [-1,1].forEach(function(s){ p.push([bx(0.1,0.4,0.3,s*1.3,1.5,-4.0),1]); }); p.push([bx(1.4,0.2,0.4,0,0.5,-4.42),4]); return {parts:p,spins:sp}; },VOPT39({dc:4,seat:[-0.55,0.95,-0.3],vmax:34,vacc:16}));
D('LUXSEDAN','頂級豪華房車 4×10（可駕駛）','vehicle',4,10,7,function(){ var p=[], sp=[]; engWheels(sp,[[-1.72,3.2,1],[1.72,3.2,1],[-1.72,-3.1,0],[1.72,-3.1,0]],0.58,0.44);
  luxCarBody(p,[[-4.95,0.5],[4.95,0.5],[4.95,1.35],[2.4,1.55],[1.2,2.35],[-1.7,2.4],[-3.3,1.65],[-4.95,1.5]],3.9); p.push([beam([0,1.6,2.35],[0,2.3,1.25],3.3,0.05),3]); p.push([beam([0,2.3,-1.75],[0,1.65,-3.2],3.3,0.05),3]);
  [-1,1].forEach(function(s){ p.push([bx(0.04,0.6,2.8,s*1.96,1.95,-0.2),3]); p.push([bx(0.04,0.08,8.4,s*1.97,1.3,0),4]); p.push([bx(0.7,0.2,0.06,s*1.3,1.15,4.98),5]); p.push([bx(0.8,0.18,0.06,s*1.3,1.3,-4.97),6]); });
  p.push([bx(1.2,0.7,0.08,0,1.0,4.99),4]); for(var i=0;i<6;i++) p.push([bx(0.06,0.6,0.05,-0.5+i*0.2,1.0,5.02),4]); p.push([sph(0.12,0,1.5,4.9,8,6),4]); return {parts:p,spins:sp}; },VOPT39({dc:0,seat:[-0.8,1.2,-0.2],vmax:24,vacc:10}));
D('LUXSUV','豪華休旅車 4×10（可駕駛）','vehicle',4,10,9,function(){ var p=[], sp=[]; engWheels(sp,[[-1.75,3.1,1],[1.75,3.1,1],[-1.75,-3.1,0],[1.75,-3.1,0]],0.7,0.5);
  luxCarBody(p,[[-4.9,0.7],[4.9,0.7],[4.95,1.7],[3.0,1.95],[1.9,3.15],[-4.6,3.2],[-4.9,2.8]],3.95); p.push([beam([0,2.0,2.95],[0,3.1,1.95],3.4,0.05),3]); [-1,1].forEach(function(s){ p.push([bx(0.04,0.8,5.8,s*1.98,2.6,-1.3),3]); p.push([bx(0.12,0.12,6,s*1.4,3.3,-1.3),4]); p.push([bx(0.7,0.24,0.06,s*1.35,1.5,4.97),5]); p.push([bx(0.4,0.6,0.06,s*1.6,2.0,-4.92),6]); });
  p.push([bx(1.8,0.9,0.08,0,1.25,4.99),4]); p.push([bx(4.0,0.3,0.3,0,0.65,5.0),1]); return {parts:p,spins:sp}; },VOPT39({dc:12,seat:[-0.8,1.5,0.4],vmax:22,vacc:9}));
D('LIMO','加長禮車 4×16（可駕駛）','vehicle',4,16,7,function(){ var p=[], sp=[]; engWheels(sp,[[-1.72,6.1,1],[1.72,6.1,1],[-1.72,-5.9,0],[1.72,-5.9,0]],0.58,0.44);
  luxCarBody(p,[[-7.95,0.5],[7.95,0.5],[7.95,1.35],[5.4,1.55],[4.2,2.35],[-6.3,2.4],[-7.3,1.65],[-7.95,1.5]],3.9); p.push([beam([0,1.6,5.35],[0,2.3,4.25],3.3,0.05),3]);
  [-1,1].forEach(function(s){ for(var i=0;i<4;i++) p.push([bx(0.04,0.55,2.0,s*1.96,1.95,2.6-i*2.4),3]); p.push([bx(0.04,0.08,14.6,s*1.97,1.3,0),4]); p.push([bx(0.7,0.2,0.06,s*1.3,1.15,7.98),5]); p.push([bx(0.8,0.18,0.06,s*1.3,1.3,-7.97),6]); }); p.push([bx(1.2,0.7,0.08,0,1.0,7.99),4]); return {parts:p,spins:sp}; },VOPT39({dc:12,seat:[-0.8,1.2,3.0],vmax:20,vacc:7}));
D('SPORTBIKE','大型重機 2×4（可駕駛）','vehicle',2,4,7,function(){ var p=[], sp=[]; engWheels(sp,[[0,1.4,1],[0,-1.35,0]],0.5,0.3);
  p.push(extr([[-1.7,0.9],[-0.6,0.75],[0.9,0.8],[1.45,1.2],[1.1,1.75],[0.2,1.55],[-0.7,1.45],[-1.6,1.3]],0.6,0)); p.push([bx(0.5,0.12,0.9,0,1.55,-0.9),1]); p.push([beam([0,0.9,1.4],[0,1.8,1.05],0.12,0.12),2]); p.push([bx(0.8,0.06,0.06,0,1.85,1.0),1]); p.push([bx(0.3,0.15,0.06,0,1.5,1.5),5]); p.push([cyl(0.08,0.1,0.8,8,0.3,0.7,-1.2),4]); return {parts:p,spins:sp}; },VOPT39({dc:4,seat:[0,1.55,-0.6],vmax:30,vacc:14}));
var CARS39=[{t:'SPORTBIKE',n:'\uD83C\uDFCD 大型重機',p:1200000,c:4},{t:'LUXSEDAN',n:'\uD83D\uDE98 頂級豪華房車',p:6800000,c:0},{t:'LUXSUV',n:'\uD83D\uDE99 豪華休旅車',p:5200000,c:12},{t:'SUPERCAR',n:'\uD83C\uDFCE 超級跑車',p:18000000,c:4},{t:'LIMO',n:'\uD83D\uDE90 加長禮車',p:12000000,c:12}];
var COLORS39=[[4,'法拉利紅'],[0,'珍珠白'],[12,'曜石黑'],[7,'閃電黃'],[13,'鈦銀'],[5,'寶石藍']];
var ITEMS39=[{k:'watch',n:'⌚ 名錶',p:1200000,d:'戴在手上，送紅包成功率提高（最多 3 支有效）'},{k:'bag',n:'\uD83D\uDC5C 名牌包',p:600000,d:'送給官員：交情 +25，比紅包不容易出事'},{k:'jewel',n:'\uD83D\uDC8E 珠寶',p:2500000,d:'送給官員：交情 +45'},{k:'suit',n:'\uD83E\uDD35 訂製西裝',p:300000,d:'穿去掃街拜票，支持度多 +1'},
  {k:'wine',n:'\uD83C\uDF77 頂級紅酒',p:150000,d:'豪宅派對要用'},{k:'art',n:'\uD83D\uDDBC 名畫',p:8000000,d:'身價大增，之後可以拍賣（7～12 成）'},{k:'vip',n:'\uD83C\uDFAB 賭場 VIP 卡',p:3000000,d:'賭場單注上限提高到 1000 萬'},{k:'guard',n:'\uD83D\uDD76 保鑣團（一個月）',p:2000000,d:'敵對幫派火拼勝率 +15%'}];
var HOMES39=[{k:'villa',t:'MANSV39',n:'\uD83C\uDFE1 現代玻璃別墅',p:45000000,cap:20000000},{k:'manor',t:'MANSM39',n:'\uD83C\uDFF0 歐式莊園',p:120000000,cap:60000000},{k:'tower',t:'MANST39',n:'\uD83C\uDF03 摩天頂級豪宅',p:280000000,cap:150000000}];
D('MANSV39','現代玻璃別墅 20×16','fact',20,16,30,function(){ var p=[]; p.push([bx(20,0.3,16,0,0.15,0),5]); p.push([bx(12,4.2,9,-3,2.4,-2.5),0]); p.push([bx(12.6,0.3,9.6,-3,4.6,-2.5),1]); p.push([bx(9,3.8,7,-1,6.7,-3.5),0]); p.push([bx(9.6,0.3,7.6,-1,8.75,-3.5),1]);
  p.push([bx(11.8,3.8,0.06,-3,2.4,2.0),3]); p.push([bx(8.8,3.4,0.06,-1,6.7,0.02),3]); p.push([bx(6,0.25,5,6.5,0.3,3.5),4]); p.push([bx(6.4,0.2,5.4,6.5,0.28,3.5),0]); p.push([bx(0.15,1.1,15.6,9.9,0.85,0),0]);
  for(var i=0;i<4;i++) p.push([sph(0.9,-8.5+i*1.2,1.0,6.8,8,6),6]); p.push([bx(3,1.4,4,7,0.9,-5.5),1]); return {parts:p}; },{acc:[ACC.white,ACC.dark,ACC.glass,SM({color:0x2fb7e8,roughness:0.1,emissive:0x0a3a55}),ACC.steel,ACC.leaf],dc:0});
D('MANSM39','歐式莊園 24×20','fact',24,20,40,function(){ var p=[]; p.push([bx(24,0.3,20,0,0.15,0),7]); p.push([bx(18,8,10,0,4.3,-3.5),1]); var sh=new T.Shape(); sh.moveTo(-9.6,0); sh.lineTo(9.6,0); sh.lineTo(0,3.6); sh.closePath(); var g=new T.ExtrudeGeometry(sh,{depth:10.6,bevelEnabled:false}); g.translate(0,8.3,-8.8); p.push([g,2]);
  for(var c=0;c<6;c++) p.push([cyl(0.35,0.4,7.4,12,-5+c*2,4.0,2.4),3]); p.push([bx(12.4,0.6,2.4,0,8.0,2.4),3]); for(var w=0;w<6;w++){ p.push([bx(1.4,2.2,0.06,-7.5+w*3,2.6,1.52),4]); p.push([bx(1.4,2.2,0.06,-7.5+w*3,6.4,1.52),4]); }
  p.push([cyl(2.4,2.6,0.6,20,0,0.3,6.5),3]); p.push([cyl(0.3,0.3,1.8,8,0,1.2,6.5),3]); p.push([sph(0.5,0,2.3,6.5,8,6),5]); [-1,1].forEach(function(s){ for(var t=0;t<4;t++) p.push([sph(1.0,s*10.5,1.4,6.5-t*4,8,6),6]); p.push([bx(0.3,1.6,18,s*11.8,0.8,0),3]); }); return {parts:p}; },{acc:[SM({color:0xe9dcc0,roughness:0.7}),SM({color:0x5a2f22,roughness:0.6}),ACC.white,ACC.glass,SM({color:0x3a9ad0,emissive:0x0a3050}),ACC.leaf,ACC.leaf],dc:0});
D('MANST39','摩天頂級豪宅 12×12','fact',12,12,105,function(){ var p=[]; p.push([bx(12,0.4,12,0,0.2,0),3]); p.push([bx(10,37,10,0,18.9,0),1]); for(var f=0;f<9;f++){ p.push([bx(10.1,0.25,10.1,0,2+f*4.1,0),3]); } p.push([bx(10.4,3.0,10.4,0,38.9,0),2]); p.push([bx(4,0.25,4,2,40.5,2),4]); p.push([cyl(0.12,0.12,1.4,8,-3,41.1,-3),3]); p.push([sph(0.3,-3,41.9,-3,8,6),5]); return {parts:p}; },{acc:[SM({color:0x3a6a8a,roughness:0.1,metalness:0.4,emissive:0x0a1a2a}),ACC.glass,ACC.steel,SM({color:0x2fb7e8,emissive:0x0a3a55}),ACC.redglow,ACC.redglow],dc:0});
function lux(){ var L=G38.lux; if(!L||typeof L!=='object') L=G38.lux={}; L.cars=Array.isArray(L.cars)?L.cars:[]; L.items=L.items||{}; L.homes=Array.isArray(L.homes)?L.homes:[]; L.chips=+L.chips||0; L.dchips=+L.dchips||0; L.vault=+L.vault||0; L.st=L.st||{bet:0,won:0,big:0}; return L; }
function fame(){ var L=lux(), v=0; L.cars.forEach(function(c){ v+=c.p; }); L.homes.forEach(function(h){ v+=h.v; }); ITEMS39.forEach(function(it){ if(it.k!=='wine') v+=(L.items[it.k]||0)*it.p; }); return Math.round(v/100000); }
/* ---- 名店店面偵測 ---- */
var STOREL=[], STORE_N=null;
function storeScan(){ STOREL=[]; pieces.forEach(function(p){ var d=DEF[p.t]; if(d&&d.store) STOREL.push(p); }); }
function storeNear(){ var P=PP(), best=null; STOREL.forEach(function(p){ var d=DEF[p.t], dm=dims(d,p.r), cx=p.x+dm[0]/2, cz=p.z+dm[1]/2, dd=Math.hypot(cx-P.x,cz-P.z); if(dd<Math.max(dm[0],dm[1])*0.5+9&&(!best||dd<best.d)) best={p:p,d:dd,k:d.store}; }); return best; }
var STORENAME={car:'\uD83C\uDFCE 豪車展示中心',shop:'\uD83D\uDC5C 精品百貨',home:'\uD83C\uDFE1 豪宅建案中心',casino:'\uD83C\uDFB0 BLOCK VEGAS 大賭場'};
/* ---- 購買 ---- */
function luxPay(v,why,dirty){ if(dirty){ var r=payAny(v,why); if(r&&r.d>0) heat(Math.min(15,r.d/2000000*3),'用黑錢現金買'+why.slice(0,6)); return !!r; } return payClean(v,why); }
function carBuy(i,col,dirty){ var C=CARS39[i]; if(!C) return; var n=storeNear(); if(!n||n.k!=='car'){ toast('要到豪車展示中心買車'); return; } if(!luxPay(C.p,'購買'+C.n.slice(2),dirty)) return; var L=lux(), car={t:C.t,n:C.n,p:C.p,c:col===undefined?C.c:col,id:Date.now()};
  L.cars.push(car); carSpawn(car,n.p); toast('\uD83D\uDD11 恭喜交車：'+C.n+'！'); g38log('\uD83D\uDD11 買了'+C.n); achCheck(); g38Save(); luxRender(); }
function carSpawn(car,near){ var P=near?{x:near.x+7,z:near.z+16}:PP(), y0=Math.round(groundAt(P.x,P.z,(near?near.y*PH:PP().y)+8)/PH);
  if(car.pid){ pieces.forEach(function(q){ if(q.id===car.pid) removePiece(q.id,true); }); car.pid=null; }
  for(var i=0;i<16;i++){ var ang=i*Math.PI/4, r=4+Math.floor(i/8)*6, x=Math.round(P.x+Math.cos(ang)*r), z=Math.round(P.z+Math.sin(ang)*r), y=Math.round(groundAt(x,z,y0*PH+8)/PH), o={t:car.t,x:x,y:y,z:z,r:0,c:car.c,m:0}; if(addPiece(o,false)){ car.pid=o.id; changed(); return true; } }
  toast('附近太擠，找不到停車位'); return false; }
function carValet(j){ var L=lux(), car=L.cars[j]; if(!car) return; if(!payClean(2000,'代客泊車送車')) return; if(carSpawn(car,null)) toast('\uD83D\uDE97 '+car.n+' 已經送到你旁邊'); g38Save(); }
function carSell(j){ var L=lux(), car=L.cars[j]; if(!car) return; ask('把'+car.n+'賣回車商？（拿回 6 成）',function(){ if(car.pid) pieces.forEach(function(q){ if(q.id===car.pid) removePiece(q.id,true); }); L.cars.splice(j,1); gainClean(Math.round(car.p*0.6),'二手車收購'); g38Save(); luxRender(); }); }
function itemBuy(k,dirty){ var it=ITEMS39.filter(function(x){ return x.k===k; })[0]; if(!it) return; var n=storeNear(); if(!n||n.k!=='shop'){ toast('要到精品百貨購買'); return; } if(!luxPay(it.p,'購買'+it.n.slice(2),dirty)) return; var L=lux(); L.items[k]=(L.items[k]||0)+1; if(k==='guard') L.guardT=G38.clock+1800; toast('\uD83D\uDECD 買了 '+it.n); achCheck(); g38Save(); luxRender(); }
function artAuction(){ var L=lux(); if(!L.items.art){ toast('沒有名畫'); return; } L.items.art--; var v=Math.round(8000000*rnd38(0.7,1.2)); gainClean(v,'拍賣名畫'); g38Save(); luxRender(); }
function homeBuy(k,dirty){ var H=HOMES39.filter(function(x){ return x.k===k; })[0]; if(!H) return; var n=storeNear(); if(!n||n.k!=='home'){ toast('要到豪宅建案中心簽約'); return; } if(!luxPay(H.p,'購買'+H.n.slice(2),dirty)) return; var L=lux(); L.homes.push({k:k,t:H.t,n:H.n,v:H.p,built:null,rent:false,d:V39W.day,id:Date.now()}); toast('\uD83D\uDCDD 簽約完成：'+H.n+'。到你喜歡的空地，在「我的資產」按「在這裡興建」'); g38log('\uD83C\uDFE1 買下'+H.n); achCheck(); g38Save(); luxRender(); }
function homeBuild(j){ var L=lux(), h=L.homes[j]; if(!h||h.built) return; var fake={id:'lux',funds:1e15,name:'你'}; var keep=coPay; coPay=function(){ return true; }; try{ siteBuild(fake,h.t,'site',0,h.n.slice(2)); }finally{ coPay=keep; } if(fake.site){ h.built=fake.site; h.seed=S.seed; g38Save(); luxRender(); } }
function homeOf(){ return lux().homes.filter(function(h){ return h.built&&h.seed===S.seed; })[0]; }
function homeGo(j){ var h=lux().homes[j]; if(!h||!h.built||h.seed!==S.seed){ toast('這棟豪宅還沒蓋（或在別的世界）'); return; } var X=h.built.x+4, Z=h.built.z-3; if(S.mode==='creative'&&!S.driving){ if(S.walking) spawnHeroAt(X,Z,h.built.y*PH+3); cam.target.set(X,h.built.y*PH,Z); toast('\uD83C\uDFE1 回到'+h.n); } else { navTarget={n:h.n,x:X,y:h.built.y*PH,z:Z}; toast('\uD83E\uDDED 導航回'+h.n); } luxClose(); }
function vaultCap(){ var c=0; lux().homes.forEach(function(h){ c+=HOMES39.filter(function(x){ return x.k===h.k; })[0].cap; }); return c; }
function vaultIn(){ var L=lux(), room=vaultCap()-L.vault, v=Math.min(room,Math.round(G38.dirty)); if(v<1){ toast(room<1?'金庫滿了（容量 '+fm(vaultCap())+'）':'沒有黑錢'); return; } Economy.withdraw('black',v,'放進豪宅金庫',null,'black'); L.vault+=v; toast('\uD83D\uDD10 '+fm(v)+' 放進豪宅金庫（搜索時不會被扣押）'); g38Save(); luxRender(); }
function vaultOut(){ var L=lux(); if(L.vault<1){ toast('金庫是空的'); return; } Economy.deposit('black',L.vault,'從豪宅金庫拿出',null,'black'); L.vault=0; g38Save(); luxRender(); }
function party(j){ var L=lux(), h=L.homes[j]; if(!h||!h.built){ toast('要先把豪宅蓋好'); return; } if(h.rent){ toast('出租中不能辦派對'); return; } if(!L.items.wine){ toast('需要一瓶頂級紅酒（精品百貨）'); return; } var s=cd38('party'); if(s){ toast('⏳ '+s+' 秒後再辦'); return; } if(!payClean(500000,'派對外燴與樂團')) return; cd38('party',300); L.items.wine--;
  var town=govTownName(h.built.x,h.built.z), O=offs(town); Object.keys(O).forEach(function(k){ O[k].rel=Math.min(100,O[k].rel+12); }); G38.rep=clamp38(G38.rep+4,0,100); if(gang()) gJh(30); toast('\uD83E\uDD42 '+h.n+'派對冠蓋雲集！'+town+' 官員交情全部 +12、聲望 +4'); g38Save(); luxRender(); }
function homeSell(j){ var L=lux(), h=L.homes[j]; if(!h) return; ask('賣掉'+h.n+'？（目前估價 '+fm(h.v)+'，扣 3% 仲介費）',function(){ if(h.built) pieces.forEach(function(q){ if(q.t===h.t&&q.x===h.built.x&&q.z===h.built.z) removePiece(q.id,true); }); L.homes.splice(j,1); if(L.vault>vaultCap()){ var over=L.vault-vaultCap(); L.vault-=over; Economy.deposit('black',over,'金庫清出',null,'black'); } gainClean(Math.round(h.v*0.97),'豪宅成交'); changed(); g38Save(); luxRender(); }); }
function giftOfficial(k,town,key){ var L=lux(); if(!(L.items[k]>0)){ toast('沒有這樣禮物'); return; } var o=offs(town)[key]; if(!o) return; L.items[k]--; if(o.hon>0.85&&Math.random()<0.5){ heat(10,'送禮被退回'); toast('\uD83D\uDE45 '+o.nm+' 原封不動退回禮物，還記了一筆'); } else { o.rel=Math.min(100,o.rel+(k==='jewel'?45:25)); heat(2); toast('\uD83C\uDF81 '+o.n+o.nm+' 收下了，交情 '+Math.round(o.rel)); } g38Save(); luxRender(); }
/* 每天：豪宅增值、出租收租 */
var _dayLux=V39.City.day; V39.City.day=function(){ _dayLux(); try{ lux().homes.forEach(function(h){ h.v=Math.round(h.v*(1+rnd38(0.005,0.03))); if(h.rent) gainClean(Math.round(h.v*0.008),'豪宅租金',true); }); }catch(e){ bkgErr(e,'lux day'); } };
/* 名錶讓紅包更容易收下；西裝讓掃街更有效；保鑣讓火拼更容易贏；金庫裡的錢不會被扣押 */
var _bribe39l=bribe; bribe=function(o,amt,purpose,onOk){ var w=Math.min(3,lux().items.watch||0), add=w*10; o.rel+=add; try{ return _bribe39l(o,amt,purpose,onOk); }finally{ o.rel=Math.max(-50,o.rel-add); } };
var _campAct39l=campAct; campAct=function(a){ var C=G38.camp, s0=C&&C.sup; _campAct39l(a); if(a==='street'&&C&&G38.camp&&G38.camp.sup>s0&&lux().items.suit) G38.camp.sup=clamp38(G38.camp.sup+1,1,99); };
var _gAct39l=gAct; gAct=function(a,amt){ var L=lux(); if(L.guardT>G38.clock) G38.crew+=3; try{ return _gAct39l(a,amt); }finally{ if(L.guardT>G38.clock) G38.crew=Math.max(0,G38.crew-3); } };
ACH38.push(['socialite','\uD83E\uDD42 名流','身價達到 1000（1 億）',function(){ return fame()>=1000; }],['whale','\uD83C\uDFB0 豪賭客','賭場累計下注 1 億',function(){ return lux().st.bet>=1e8; }]);
/* ---- 奢華面板 ---- */
(function(){ var R='#bkg-root .bkg-lux', css=[R+'{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(620px,95%);max-height:88%;display:none;flex-direction:column;background:linear-gradient(160deg,#16120a,#2a1d08 60%,#120d05);color:#f6ead0;border:1px solid #c9a24a;border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.6);z-index:63;font-size:14px}',
  R+'.open{display:flex}',R+' .hd{display:flex;gap:8px;align-items:center;padding:10px 14px;border-bottom:1px solid rgba(201,162,74,.4);flex-shrink:0}',R+' .hd b{flex:1;font-size:17px;color:#ffd36a;letter-spacing:1px}',R+' .tb{display:flex;gap:6px;padding:8px 10px;overflow-x:auto;flex-shrink:0}',R+' .bd{padding:10px 14px;overflow-y:auto}',
  R+' button{border:1px solid rgba(201,162,74,.6);border-radius:10px;padding:8px 11px;margin:3px 4px 3px 0;background:rgba(201,162,74,.12);color:#f6ead0;font-size:13px;cursor:pointer;white-space:nowrap;min-height:36px}',R+' button.on{background:#ffd36a;color:#1a1205;font-weight:700}',R+' button.buy{background:linear-gradient(#e8c46a,#b8902a);color:#1a1205;font-weight:700;border-color:#ffe08a}',R+' button.dim{opacity:.4}',
  R+' .it{background:rgba(255,255,255,.05);border:1px solid rgba(201,162,74,.25);border-radius:12px;padding:9px 11px;margin:7px 0;line-height:1.6}',R+' .pr{color:#ffd36a;font-weight:700}',R+' small{opacity:.75}',R+' select{background:#2a1d08;color:#f6ead0;border:1px solid #c9a24a;border-radius:8px;padding:5px}',
  '#bkg-root .bkg-luxgo{position:absolute;left:50%;bottom:205px;transform:translateX(-50%);z-index:9;display:none;border:1px solid #ffe08a;border-radius:14px;padding:10px 16px;background:linear-gradient(#3a2608,#1a1205);color:#ffd36a;font-size:15px;font-weight:700;box-shadow:0 0 18px rgba(255,200,80,.45);cursor:pointer}'];
  var st=document.createElement('style'); st.textContent=css.join('\n'); document.head.appendChild(st); })();
var LUXUI={tab:'mine'};
function luxEl(){ var b=$('.bkg-lux'); if(!b){ b=document.createElement('div'); b.className='bkg-lux'; root.appendChild(b); ['pointerdown','wheel','touchstart'].forEach(function(ev){ b.addEventListener(ev,function(e){ e.stopPropagation(); },{passive:true}); }); b.addEventListener('keydown',function(e){ e.stopPropagation(); });
    b.addEventListener('click',function(e){ var t=e.target.closest('[data-l]'); if(!t) return; e.stopPropagation(); try{ luxAct(t.getAttribute('data-l'),b); }catch(err){ bkgErr(err,'luxAct'); } }); } return b; }
function luxOpen(tab){ var b=luxEl(); if(tab) LUXUI.tab=tab; b.classList.add('open'); if(document.pointerLockElement) document.exitPointerLock(); try{ closeMenu(); }catch(e){ bkgErr(e,'luxOpen'); } luxRender(); }
function luxClose(){ var b=$('.bkg-lux'); if(b) b.classList.remove('open'); }
function LB(a,t,c){ return '<button data-l="'+a+'"'+(c?' class="'+c+'"':'')+'>'+t+'</button>'; }
function luxRender(){ var b=$('.bkg-lux'); if(!b||!b.classList.contains('open')) return; var L=lux(), n=storeNear(), here=n?n.k:null;
  var h='<div class="hd"><b>✨ 奢華人生</b><span>\uD83D\uDCB0 '+fm(CAR.money||0)+'　\uD83E\uDDE7 '+fm(G38.dirty)+'　\uD83D\uDC51 身價 '+fame()+'</span>'+LB('close','✕')+'</div><div class="tb">'+[['car','\uD83C\uDFCE 豪車'],['shop','\uD83D\uDC5C 精品'],['home','\uD83C\uDFE1 豪宅'],['mine','\uD83D\uDCBC 我的資產']].map(function(t){ return LB('tab:'+t[0],t[1],LUXUI.tab===t[0]?'on':''); }).join('')+'</div><div class="bd">';
  var dsel='<label><input type="checkbox" data-li="dirty"> 用黑錢現金付（會增加被查風險）</label>';
  if(LUXUI.tab==='car'){ h+=(here==='car'?'<p>\uD83C\uDFCE 歡迎光臨豪車展示中心。交車後車子停在門口，之後可以隨時叫代客泊車送到你身邊。</p>':'<p><b>要到豪車展示中心才能買車</b>（每座城市市中心旁的名店街）。</p>')+'<div>車色：<select data-li="col">'+COLORS39.map(function(c){ return '<option value="'+c[0]+'">'+c[1]+'</option>'; }).join('')+'</select> '+dsel+'</div>';
    CARS39.forEach(function(C,i){ h+='<div class="it">'+C.n+'　<span class="pr">'+fm(C.p)+'</span><br>'+LB('car:'+i,'購買',here==='car'?'buy':'dim')+'</div>'; }); }
  else if(LUXUI.tab==='shop'){ h+=(here==='shop'?'<p>\uD83D\uDC5C 精品百貨歡迎您。</p>':'<p><b>要到精品百貨才能購買</b>。</p>')+dsel; ITEMS39.forEach(function(it){ h+='<div class="it">'+it.n+'　<span class="pr">'+fm(it.p)+'</span>　擁有 '+(L.items[it.k]||0)+'<br><small>'+it.d+'</small><br>'+LB('item:'+it.k,'購買',here==='shop'?'buy':'dim')+'</div>'; }); }
  else if(LUXUI.tab==='home'){ h+=(here==='home'?'<p>\uD83C\uDFE1 簽約後到你喜歡的空地興建（會自動整地）。豪宅每天增值 0.5～3%，可以出租收租、辦派對結交官員，還有不會被扣押的金庫。</p>':'<p><b>要到豪宅建案中心簽約</b>。</p>')+dsel; HOMES39.forEach(function(H){ h+='<div class="it">'+H.n+'　<span class="pr">'+fm(H.p)+'</span><br><small>金庫容量 '+fm(H.cap)+'</small><br>'+LB('home:'+H.k,'簽約購買',here==='home'?'buy':'dim')+'</div>'; }); }
  else { h+='<div class="it">\uD83D\uDC51 身價 <b>'+fame()+'</b>（約 '+fm(fame()*100000)+'）　\uD83D\uDD10 金庫 '+fm(L.vault)+' / '+fm(vaultCap())+'<br>'+LB('vin','\uD83D\uDD10 黑錢放進金庫')+LB('vout','\uD83D\uDD13 從金庫拿出')+(L.guardT>G38.clock?'<br>\uD83D\uDD76 保鑣團剩 '+Math.ceil(L.guardT-G38.clock)+' 秒':'')+'</div>';
    h+='<h4>\uD83D\uDE97 我的車庫（'+L.cars.length+'）</h4>'+(L.cars.map(function(c,j){ return '<div class="it">'+c.n+'　<small>'+(COLORS39.filter(function(x){ return x[0]===c.c; })[0]||['',''])[1]+'</small><br>'+LB('valet:'+j,'\uD83D\uDE97 叫代客泊車送來（2000）')+LB('csell:'+j,'賣掉')+'</div>'; }).join('')||'<small>還沒有車</small>');
    h+='<h4>\uD83C\uDFE1 我的豪宅（'+L.homes.length+'）</h4>'+(L.homes.map(function(x,j){ return '<div class="it">'+x.n+'　估價 <span class="pr">'+fm(x.v)+'</span>　'+(x.built?(x.seed===S.seed?'已興建':'在別的世界'):'待興建')+(x.rent?'　\uD83D\uDCC3 出租中':'')+'<br>'+(x.built?LB('hgo:'+j,'\uD83C\uDFE0 回家')+LB('party:'+j,'\uD83E\uDD42 辦派對（50 萬＋紅酒）')+LB('rent:'+j,x.rent?'停止出租':'\uD83D\uDCC3 出租（每天收租）'):LB('hbuild:'+j,'\uD83C\uDFD7 在這裡興建','buy'))+LB('hsell:'+j,'賣掉')+'</div>'; }).join('')||'<small>還沒有豪宅</small>');
    var gn=govNear(); h+='<h4>\uD83C\uDF81 送禮給官員</h4>'+(gn?'<div class="it">'+OFFP.map(function(P){ var o=offs(gn.town)[P.k]; return o.me?'':o.n+' '+escHTML(o.nm)+'（交情 '+Math.round(o.rel)+'） '+LB('gift:bag:'+P.k,'\uD83D\uDC5C 送包（'+(L.items.bag||0)+'）')+LB('gift:jewel:'+P.k,'\uD83D\uDC8E 送珠寶（'+(L.items.jewel||0)+'）'); }).join('<br>')+'</div>':'<small>到政府服務中心才能送禮給官員</small>');
    h+='<h4>\uD83D\uDDBC 收藏</h4><div class="it">名錶 '+(L.items.watch||0)+'　名牌包 '+(L.items.bag||0)+'　珠寶 '+(L.items.jewel||0)+'　西裝 '+(L.items.suit||0)+'　紅酒 '+(L.items.wine||0)+'　名畫 '+(L.items.art||0)+(L.items.vip?'　\uD83C\uDFAB VIP':'')+'<br>'+LB('auction','\uD83D\uDD28 拍賣一幅名畫')+'</div>'; }
  h+='</div>'; if(b._h!==h){ var sc=b.querySelector('.bd'), stp=sc?sc.scrollTop:0; b.innerHTML=h; var s2=b.querySelector('.bd'); if(s2) s2.scrollTop=stp; b._h=h; } }
function luxAct(a,b){ var p=a.split(':'), k=p[0], dc=b.querySelector('[data-li=dirty]'), dirty=!!(dc&&dc.checked), col=b.querySelector('[data-li=col]');
  if(k==='close'){ luxClose(); return; } if(k==='tab'){ LUXUI.tab=p[1]; } else if(k==='car') carBuy(+p[1],col?+col.value:undefined,dirty); else if(k==='item') itemBuy(p[1],dirty); else if(k==='home') homeBuy(p[1],dirty);
  else if(k==='valet') carValet(+p[1]); else if(k==='csell'){ carSell(+p[1]); return; } else if(k==='hbuild') homeBuild(+p[1]); else if(k==='hgo'){ homeGo(+p[1]); return; } else if(k==='party') party(+p[1]); else if(k==='rent'){ var x=lux().homes[+p[1]]; if(x) x.rent=!x.rent; } else if(k==='hsell'){ homeSell(+p[1]); return; }
  else if(k==='vin') vaultIn(); else if(k==='vout') vaultOut(); else if(k==='gift'){ var gn=govNear(); if(gn) giftOfficial(p[1],gn.town,p[2]); } else if(k==='auction') artAuction();
  b._h=null; g38Save(); luxRender(); }
/* 店門口按鈕、選單入口 */
(function(){ var go=document.createElement('button'); go.className='bkg-luxgo'; root.appendChild(go); go.addEventListener('pointerdown',function(e){ e.stopPropagation(); }); go.addEventListener('click',function(e){ e.stopPropagation(); var n=storeNear(); if(!n) return; if(n.k==='casino') casOpen(); else luxOpen(n.k); });
  var c=$('[data-x=v39]')||$('[data-act=career]'); if(c){ var b=document.createElement('button'); b.textContent='✨ 奢華人生'; b.setAttribute('data-x','lux'); b.addEventListener('click',function(e){ e.stopPropagation(); luxOpen('mine'); }); c.parentNode.insertBefore(b,c); } })();
var LUXT={s:0,h:0};
var _wuLux=workUpdate; workUpdate=function(dt){ _wuLux(dt); if(!gameOn()) return; LUXT.s-=dt; LUXT.h+=dt; if(LUXT.s<=0){ LUXT.s=4; try{ storeScan(); }catch(e){ bkgErr(e,'storeScan'); } } if(LUXT.h>=0.5){ LUXT.h=0; var go=$('.bkg-luxgo'), n=storeNear(); STORE_N=n; if(go){ var show=!!n&&!$('.bkg-lux.open')&&!$('.bkg-cas.open'); go.style.display=show?'block':'none'; if(show) go.textContent='✨ 進入 '+STORENAME[n.k]; } } };
/* 被搜索、判刑時，金庫裡的錢不會被扣押（金庫本來就不算在黑錢裡）；排行榜多帶身價 */
var _acctStats39=acctStats; acctStats=function(){ var o=_acctStats39(); o.fame=fame(); return o; };
/* 店名霓虹浮空招牌（和政府中心一樣用看板精靈，遠處也看得到） */
var storeLabels={};
function storeLabelTick(){ var P=PP(), keep={}; STOREL.forEach(function(p){ var d=DEF[p.t], dm=dims(d,p.r), k=p.x+','+p.y+','+p.z, cx=p.x+dm[0]/2, cz=p.z+dm[1]/2; if(Math.hypot(cx-P.x,cz-P.z)>170) return; keep[k]=1; var s=storeLabels[k];
  if(!s){ var col={car:'#ffd36a',shop:'#f4e2b0',home:'#bfe6ff',casino:'#ff5aa8'}[d.store]; s=storeLabels[k]=m37label(STORENAME[d.store],col); s.scale.set(d.store==='casino'?18:12,(d.store==='casino'?18:12)*0.22,1); s.position.set(cx,p.y*PH+d.h*PH+3,cz); } });
  Object.keys(storeLabels).forEach(function(k){ if(keep[k]) return; var s=storeLabels[k]; scene.remove(s); if(s.material.map) s.material.map.dispose(); s.material.dispose(); delete storeLabels[k]; }); }
var _storeScan39=storeScan; storeScan=function(){ _storeScan39(); try{ storeLabelTick(); }catch(e){ bkgErr(e,'storeLabels'); } };
var _rwLux=resetWorld; resetWorld=function(){ _rwLux(); Object.keys(storeLabels).forEach(function(k){ scene.remove(storeLabels[k]); }); storeLabels={}; STOREL=[]; };

/* ================= v39 BLOCK VEGAS 大賭場：二十一點、老虎機、輪盤、百家樂、骰寶（遊戲內貨幣，沒有真錢） ================= */
(function(){ var R='#bkg-root .bkg-cas', css=[R+'{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(680px,96%);max-height:92%;display:none;flex-direction:column;background:radial-gradient(ellipse at top,#5a0a24 0%,#2a0010 55%,#12000a 100%);color:#fff3e0;border:2px solid #ffd36a;border-radius:18px;box-shadow:0 0 30px rgba(255,61,154,.45),0 0 60px rgba(255,211,106,.25);z-index:64;font-size:14px}',
  R+'.open{display:flex}',R+' .hd{display:flex;gap:8px;align-items:center;padding:10px 14px;border-bottom:1px solid rgba(255,211,106,.4);flex-shrink:0}',R+' .hd b{flex:1;font-size:19px;color:#ffd36a;text-shadow:0 0 8px #ff3d9a,0 0 16px #ff3d9a;letter-spacing:2px}',
  R+' .tb{display:flex;gap:6px;padding:8px 10px;overflow-x:auto;flex-shrink:0}',R+' .bd{padding:10px 14px;overflow-y:auto}',R+' button{border:1px solid #ffd36a;border-radius:12px;padding:9px 13px;margin:3px 4px 3px 0;background:rgba(255,211,106,.1);color:#fff3e0;font-size:14px;cursor:pointer;white-space:nowrap;min-height:40px}',
  R+' button.on{background:#ffd36a;color:#2a0010;font-weight:800}',R+' button.go{background:linear-gradient(#ff5aa8,#c2185b);border-color:#ffb3d6;font-weight:800;box-shadow:0 0 10px rgba(255,61,154,.6)}',R+' button:disabled{opacity:.35}',
  R+' .felt{background:radial-gradient(ellipse,#0f6b3a,#08391f);border:3px solid #a8742a;border-radius:90px 90px 20px 20px;padding:14px;margin:8px 0;text-align:center;min-height:120px}',R+' .card{display:inline-block;width:46px;height:66px;margin:3px;border-radius:7px;background:#fff;color:#111;font:bold 20px/66px sans-serif;box-shadow:0 2px 4px rgba(0,0,0,.5)}',R+' .card.r{color:#d01c3c}',R+' .card.bk{background:repeating-linear-gradient(45deg,#7a0a2a,#7a0a2a 6px,#a8123c 6px,#a8123c 12px);color:transparent}',
  R+' .reels{display:flex;justify-content:center;gap:10px;margin:10px 0}',R+' .reel{width:84px;height:96px;background:linear-gradient(#fff,#eee 40%,#ccc);border:4px solid #ffd36a;border-radius:12px;font-size:52px;line-height:88px;text-align:center;box-shadow:inset 0 0 12px rgba(0,0,0,.4)}',
  R+' .msg{font-size:16px;font-weight:700;color:#ffd36a;min-height:24px;text-shadow:0 0 6px #ff3d9a}',R+' input,'+R+' select{background:#2a0010;color:#fff3e0;border:1px solid #ffd36a;border-radius:8px;padding:7px;font-size:14px;max-width:130px}',R+' small{opacity:.75}',R+' .chip{display:inline-block;padding:2px 9px;border-radius:12px;background:#ffd36a;color:#2a0010;font-weight:800}',
  R+' .rl{display:grid;grid-template-columns:repeat(12,1fr);gap:2px;margin:8px 0}',R+' .rl span{padding:5px 0;text-align:center;border-radius:4px;font-size:12px;font-weight:700}'];
  var st=document.createElement('style'); st.textContent=css.join('\n'); document.head.appendChild(st); })();
var CAS={tab:'cage',bj:{phase:'bet',shoe:[],p:[],d:[],bet:0,msg:''},sl:{r:['\uD83C\uDFB0','\uD83C\uDFB0','\uD83C\uDFB0'],spin:false,msg:''},rl:{last:null,msg:''},bc:{msg:'',p:[],b:[]},sb:{msg:'',d:[]}};
function casLimit(){ return lux().items.vip?10000000:200000; }
function casOpen(){ var n=storeNear(); if(!n||n.k!=='casino'){ toast('要走進 BLOCK VEGAS 大賭場才能玩（每座城市市中心旁）'); return; } var b=casEl(); b.classList.add('open'); if(document.pointerLockElement) document.exitPointerLock(); try{ closeMenu(); }catch(e){ bkgErr(e,'casOpen'); } casRender(); }
function casClose(){ var b=$('.bkg-cas'); if(b) b.classList.remove('open'); }
function casEl(){ var b=$('.bkg-cas'); if(!b){ b=document.createElement('div'); b.className='bkg-cas'; root.appendChild(b); ['pointerdown','wheel','touchstart'].forEach(function(ev){ b.addEventListener(ev,function(e){ e.stopPropagation(); },{passive:true}); }); b.addEventListener('keydown',function(e){ e.stopPropagation(); });
    b.addEventListener('click',function(e){ var t=e.target.closest('[data-c]'); if(!t||t.disabled) return; e.stopPropagation(); try{ casAct(t.getAttribute('data-c'),b); }catch(err){ bkgErr(err,'casAct'); } }); } return b; }
function CB(a,t,c,dis){ return '<button data-c="'+a+'"'+(c?' class="'+c+'"':'')+(dis?' disabled':'')+'>'+t+'</button>'; }
function cBet(b,id){ var el=b.querySelector('[data-ci="'+(id||'bet')+'"]'); var v=Math.round(+(el&&el.value)||0); return v; }
function takeChips(v){ var L=lux(); if(!(v>=100)){ toast('最少下注 100'); return false; } if(v>casLimit()){ toast('單注上限 '+fm(casLimit())+(lux().items.vip?'':'（買 VIP 卡可以提高到 1000 萬）')); return false; } if(L.chips<v){ toast('籌碼不夠，先到「\uD83D\uDCB1 兌換籌碼」'); return false; } L.chips-=v; L.st.bet+=v; return true; }
function giveChips(v){ var L=lux(); v=Math.round(v); L.chips+=v; L.st.won+=v; if(v>L.st.big) L.st.big=v; achCheck(); }
function cardStr(c){ var r=['A','2','3','4','5','6','7','8','9','10','J','Q','K'][c%13], s=['♠','♥','♦','♣'][Math.floor(c/13)%4]; return '<span class="card'+(s==='♥'||s==='♦'?' r':'')+'">'+r+s+'</span>'; }
function drawCard(B){ if(B.shoe.length<60){ B.shoe=[]; for(var d=0;d<6;d++) for(var i=0;i<52;i++) B.shoe.push(i); for(var j=B.shoe.length-1;j>0;j--){ var k=Math.floor(Math.random()*(j+1)), t=B.shoe[j]; B.shoe[j]=B.shoe[k]; B.shoe[k]=t; } } return B.shoe.pop(); }
/* ---- 二十一點：6 副牌、莊家軟 17 停牌、黑傑克 3 賠 2、可以加倍 ---- */
function bjVal(h){ var v=0, a=0; h.forEach(function(c){ var r=c%13+1; if(r===1){ a++; v+=11; } else v+=Math.min(10,r); }); while(v>21&&a){ v-=10; a--; } return v; }
function bjDeal(b){ var B=CAS.bj, v=cBet(b); if(!takeChips(v)) return; B.bet=v; B.p=[drawCard(B),drawCard(B)]; B.d=[drawCard(B),drawCard(B)]; B.phase='play'; B.msg='';
  var pb=bjVal(B.p)===21, db=bjVal(B.d)===21; if(pb||db){ B.phase='done'; if(pb&&db){ giveChips(v); B.msg='雙方都是黑傑克，平手'; } else if(pb){ giveChips(v*2.5); B.msg='\uD83C\uDCCF 黑傑克！贏 '+fm(v*1.5); snd('pick'); } else B.msg='莊家黑傑克，輸了'; } }
function bjHit(){ var B=CAS.bj; if(B.phase!=='play') return; B.p.push(drawCard(B)); if(bjVal(B.p)>21){ B.phase='done'; B.msg='爆牌（'+bjVal(B.p)+'），輸了 '+fm(B.bet); snd('err'); } else if(bjVal(B.p)===21) bjStand(); }
function bjDouble(){ var B=CAS.bj; if(B.phase!=='play'||B.p.length!==2) return; var L=lux(); if(L.chips<B.bet){ toast('籌碼不夠加倍'); return; } L.chips-=B.bet; L.st.bet+=B.bet; B.bet*=2; B.p.push(drawCard(B)); if(bjVal(B.p)>21){ B.phase='done'; B.msg='加倍後爆牌，輸了 '+fm(B.bet); } else bjStand(); }
function bjStand(){ var B=CAS.bj; if(B.phase!=='play') return; while(bjVal(B.d)<17) B.d.push(drawCard(B)); var p=bjVal(B.p), d=bjVal(B.d); B.phase='done';
  if(d>21||p>d){ giveChips(B.bet*2); B.msg='\uD83C\uDF89 贏了 '+fm(B.bet)+'（你 '+p+'，莊家 '+(d>21?'爆牌':d)+'）'; snd('pick'); } else if(p===d){ giveChips(B.bet); B.msg='平手（'+p+'），退回賭注'; } else { B.msg='輸了（你 '+p+'，莊家 '+d+'）'; } }
/* ---- 老虎機：三輪、回報率約 94% ---- */
var SLOT_S=[['\uD83C\uDF52',30,6],['\uD83C\uDF4B',25,10],['\uD83D\uDD14',18,20],['⭐',12,40],['\uD83D\uDC8E',8,90],['7\uFE0F\u20E3',5,250],['\uD83C\uDFB0',2,2000]];
function slotPick(){ var r=Math.random()*100, a=0; for(var i=0;i<SLOT_S.length;i++){ a+=SLOT_S[i][1]; if(r<a) return i; } return 0; }
function slotSpin(b,v){ var S_=CAS.sl; if(S_.spin) return; if(!takeChips(v)) return; S_.spin=true; S_.msg=''; var res=[slotPick(),slotPick(),slotPick()], t=0, b2=b;
  var iv=setInterval(function(){ t++; for(var i=0;i<3;i++) if(t<8+i*5) S_.r[i]=SLOT_S[Math.floor(Math.random()*SLOT_S.length)][0]; else S_.r[i]=SLOT_S[res[i]][0]; casRender(); if(t>=18){ clearInterval(iv); S_.spin=false;
      var win=0; if(res[0]===res[1]&&res[1]===res[2]) win=v*SLOT_S[res[0]][2]; else if(res.filter(function(x){ return x===0; }).length===2) win=Math.round(v*1.8);
      if(win){ giveChips(win); S_.msg=(SLOT_S[res[0]][0]==='\uD83C\uDFB0'&&win>=v*2000?'\uD83D\uDCB0\uD83D\uDCB0 頭獎 JACKPOT！！ ':'\uD83C\uDF89 ')+'贏 '+fm(win); snd('pick'); } else S_.msg='沒中，再來一把？'; casRender(); } },70); }
/* ---- 輪盤：歐式單零 ---- */
var RED39=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
function rlSpin(b){ var R_=CAS.rl, type=(b.querySelector('[data-ci=rlt]')||{}).value, num=Math.round(+((b.querySelector('[data-ci=rln]')||{}).value)||0), v=cBet(b); if(type==='num'&&!(num>=0&&num<=36)){ toast('號碼要 0～36'); return; } if(!takeChips(v)) return;
  var n=Math.floor(Math.random()*37), red=RED39.indexOf(n)>=0, mult=0;
  if(type==='red'&&red) mult=2; else if(type==='black'&&n&&!red) mult=2; else if(type==='odd'&&n&&n%2) mult=2; else if(type==='even'&&n&&!(n%2)) mult=2; else if(type==='low'&&n>=1&&n<=18) mult=2; else if(type==='high'&&n>=19) mult=2;
  else if(type==='d1'&&n>=1&&n<=12) mult=3; else if(type==='d2'&&n>=13&&n<=24) mult=3; else if(type==='d3'&&n>=25) mult=3; else if(type==='num'&&n===num) mult=36;
  R_.last=n; if(mult){ giveChips(v*mult); R_.msg='\uD83C\uDFA1 開出 '+n+(n?(red?' 紅':' 黑'):' 綠')+'，贏 '+fm(v*(mult-1)); snd('pick'); } else R_.msg='\uD83C\uDFA1 開出 '+n+(n?(red?' 紅':' 黑'):' 綠')+'，沒中'; }
/* ---- 百家樂：標準補牌規則，莊贏抽 5% ---- */
function bcV(h){ return h.reduce(function(a,c){ var r=c%13+1; return a+(r>=10?0:r); },0)%10; }
function bcPlay(b,side){ var C=CAS.bc, v=cBet(b); if(!takeChips(v)) return; var B=CAS.bj, P=[drawCard(B),drawCard(B)], K=[drawCard(B),drawCard(B)], pv=bcV(P), kv=bcV(K), p3=null;
  if(pv<8&&kv<8){ if(pv<=5){ p3=drawCard(B); P.push(p3); } var t=p3===null?null:((p3%13+1)>=10?0:(p3%13+1)); kv=bcV(K);
    var draw=t===null?kv<=5:(kv<=2||(kv===3&&t!==8)||(kv===4&&t>=2&&t<=7)||(kv===5&&t>=4&&t<=7)||(kv===6&&t>=6&&t<=7)); if(draw) K.push(drawCard(B)); }
  pv=bcV(P); kv=bcV(K); C.p=P; C.b=K; var res=pv>kv?'player':kv>pv?'banker':'tie', pay=0;
  if(side===res) pay=side==='player'?v*2:side==='banker'?v*1.95:v*9; else if(res==='tie'&&side!=='tie') pay=v;
  if(pay) giveChips(pay); C.msg=({player:'閒贏',banker:'莊贏',tie:'和局'})[res]+'（閒 '+pv+'：莊 '+kv+'）'+(pay>v?'　\uD83C\uDF89 贏 '+fm(pay-v):pay===v?'　退回賭注':'　沒中'); if(pay>v) snd('pick'); }
/* ---- 骰寶：大小（圍骰通殺）、任意圍骰 30 倍 ---- */
function sbPlay(b,side){ var C=CAS.sb, v=cBet(b); if(!takeChips(v)) return; var d=[1,2,3].map(function(){ return 1+Math.floor(Math.random()*6); }), s=d[0]+d[1]+d[2], tri=d[0]===d[1]&&d[1]===d[2], pay=0;
  if(side==='big'&&!tri&&s>=11) pay=v*2; else if(side==='small'&&!tri&&s<=10) pay=v*2; else if(side==='tri'&&tri) pay=v*31; if(pay) giveChips(pay); C.d=d; C.msg='\uD83C\uDFB2 '+d.join(' ')+'（'+s+(tri?'，圍骰':'')+'）'+(pay?'　\uD83C\uDF89 贏 '+fm(pay-v):'　沒中'); if(pay) snd('pick'); }
/* ---- 籌碼兌換：現金 1:1；黑錢走 VIP 櫃檯（兌現時就洗成乾淨的錢，但會被注意） ---- */
function chipsBuy(v,dirty){ v=Math.round(v); if(!(v>=1000)){ toast('最少換 1000'); return; } var L=lux(); if(dirty){ if(Economy.withdraw('black',v,'VIP 櫃檯換籌碼',null,'casino').ok){ L.chips+=v; L.dchips+=v; heat(Math.min(12,v/1000000*2),'大額黑錢進賭場'); } else toast('黑錢不夠'); } else if(Economy.withdraw('player',v,'換籌碼',null,'casino').ok) L.chips+=v; else toast('現金不夠'); g38Save(); }
function chipsCash(){ var L=lux(), v=Math.round(L.chips); if(v<1){ toast('沒有籌碼'); return; } L.chips=0; var dpart=Math.min(L.dchips,v); L.dchips=0; Economy.deposit('player',v,'籌碼兌現'+(dpart?'（含洗白 '+fm(dpart)+'）':''),null,'casino'); if(dpart) heat(Math.min(8,dpart/1000000),'賭場大額兌現'); toast('\uD83D\uDCB5 兌現 '+fm(v)); g38Save(); }
var CASTABS=[['cage','\uD83D\uDCB1 兌換籌碼'],['bj','\uD83C\uDCCF 二十一點'],['slot','\uD83C\uDFB0 老虎機'],['rl','\uD83C\uDFA1 輪盤'],['bc','\uD83C\uDC04 百家樂'],['sb','\uD83C\uDFB2 骰寶']];
function casRender(){ var b=$('.bkg-cas'); if(!b||!b.classList.contains('open')) return; var L=lux(), lim=casLimit(), keep={}; b.querySelectorAll('[data-ci]').forEach(function(el){ keep[el.getAttribute('data-ci')]=el.value; });
  var betIn='下注 <input data-ci="bet" type="number" min="100" step="100" value="'+(keep.bet||10000)+'"> <small>上限 '+fm(lim)+'</small> ';
  var h='<div class="hd"><b>✦ BLOCK VEGAS ✦</b><span class="chip">\uD83E\uDE99 '+fm(L.chips)+'</span>'+CB('close','✕')+'</div><div class="tb">'+CASTABS.map(function(t){ return CB('tab:'+t[0],t[1],CAS.tab===t[0]?'on':''); }).join('')+'</div><div class="bd">';
  if(CAS.tab==='cage'){ h+='<p>歡迎來到 BLOCK VEGAS！先把錢換成籌碼再上桌。<br><small>遊戲裡的積木幣，沒有真錢。賭場有莊家優勢，長期玩下來會輸一點點。</small></p><div>金額 <input data-ci="amt" type="number" min="1000" step="1000" value="'+(keep.amt||100000)+'"> '+CB('buy','\uD83D\uDCB5 現金換籌碼','go')+CB('buyd','\uD83E\uDDE7 VIP 櫃檯：黑錢換籌碼')+'</div><p>'+CB('cash','\uD83D\uDCB0 全部籌碼兌現')+'</p>'+
    '<p><small>籌碼 '+fm(L.chips)+(L.dchips?'（其中 '+fm(L.dchips)+' 是黑錢換的，兌現時就變乾淨的錢）':'')+'<br>累計下注 '+fm(L.st.bet)+'　累計贏回 '+fm(L.st.won)+'　單次最大彩金 '+fm(L.st.big)+'<br>'+(L.items.vip?'\uD83C\uDFAB VIP 會員：單注上限 1000 萬':'單注上限 20 萬（精品百貨的 VIP 卡可以提高到 1000 萬）')+'</small></p>'; }
  else if(CAS.tab==='bj'){ var B=CAS.bj, hide=B.phase==='play'; h+='<div class="felt"><div>莊家 '+(B.d.length?(hide?'':'（'+bjVal(B.d)+'）'):'')+'</div><div>'+B.d.map(function(c,i){ return hide&&i===1?'<span class="card bk">?</span>':cardStr(c); }).join('')+'</div><div style="margin-top:8px">你 '+(B.p.length?'（'+bjVal(B.p)+'）':'')+'</div><div>'+B.p.map(cardStr).join('')+'</div><div class="msg">'+escHTML(B.msg)+'</div></div>';
    h+=B.phase==='play'?CB('hit','要牌','go')+CB('stand','停牌')+CB('dbl','加倍',null,B.p.length!==2)+'<small>　賭注 '+fm(B.bet)+'</small>':betIn+CB('deal','發牌','go'); h+='<p><small>6 副牌，莊家 17 點停牌（軟 17 也停）。黑傑克 3 賠 2，其他贏 1 賠 1。</small></p>'; }
  else if(CAS.tab==='slot'){ var S_=CAS.sl; h+='<div class="felt" style="background:radial-gradient(ellipse,#6a0a2a,#2a0010)"><div class="reels">'+S_.r.map(function(x){ return '<div class="reel">'+x+'</div>'; }).join('')+'</div><div class="msg">'+escHTML(S_.msg)+'</div></div>'+betIn+CB('spin',S_.spin?'轉動中…':'\uD83C\uDFB0 拉霸','go',S_.spin);
    h+='<p><small>三個一樣：'+SLOT_S.map(function(s){ return s[0]+'×'+s[2]; }).join('　')+'　兩個 \uD83C\uDF52 ×1.8</small></p>'; }
  else if(CAS.tab==='rl'){ var R_=CAS.rl, cells=''; for(var i=1;i<=36;i++) cells+='<span style="background:'+(RED39.indexOf(i)>=0?'#c8102e':'#111')+(R_.last===i?';outline:3px solid #ffd36a':'')+'">'+i+'</span>';
    h+='<div class="felt"><div class="msg">'+(R_.last===null?'下注後轉動輪盤':escHTML(R_.msg))+'</div><div style="margin:6px 0"><span style="background:#0a8a3a;padding:5px 12px;border-radius:4px;font-weight:700'+(R_.last===0?';outline:3px solid #ffd36a':'')+'">0</span></div><div class="rl">'+cells+'</div></div>';
    h+=betIn+'<select data-ci="rlt">'+[['red','紅（1 賠 1）'],['black','黑（1 賠 1）'],['odd','單'],['even','雙'],['low','小 1–18'],['high','大 19–36'],['d1','第一打 1–12（1 賠 2）'],['d2','第二打 13–24'],['d3','第三打 25–36'],['num','單一號碼（1 賠 35）']].map(function(o){ return '<option value="'+o[0]+'"'+(keep.rlt===o[0]?' selected':'')+'>'+o[1]+'</option>'; }).join('')+'</select> 號碼 <input data-ci="rln" type="number" min="0" max="36" value="'+(keep.rln||7)+'" style="width:60px"> '+CB('rspin','\uD83C\uDFA1 轉動','go'); }
  else if(CAS.tab==='bc'){ var C=CAS.bc; h+='<div class="felt"><div>閒 '+(C.p.length?'（'+bcV(C.p)+'）':'')+'　'+C.p.map(cardStr).join('')+'</div><div>莊 '+(C.b.length?'（'+bcV(C.b)+'）':'')+'　'+C.b.map(cardStr).join('')+'</div><div class="msg">'+escHTML(C.msg)+'</div></div>'+betIn+CB('bc:player','押閒（1 賠 1）','go')+CB('bc:banker','押莊（1 賠 0.95）','go')+CB('bc:tie','押和（1 賠 8）','go')+'<p><small>標準百家樂補牌規則；開和局時押莊、押閒退回賭注。</small></p>'; }
  else if(CAS.tab==='sb'){ var D_=CAS.sb, face=['','⚀','⚁','⚂','⚃','⚄','⚅']; h+='<div class="felt"><div style="font-size:54px">'+(D_.d.length?D_.d.map(function(x){ return face[x]; }).join(' '):'\uD83C\uDFB2\uD83C\uDFB2\uD83C\uDFB2')+'</div><div class="msg">'+escHTML(D_.msg)+'</div></div>'+betIn+CB('sb:big','押大 11–17','go')+CB('sb:small','押小 4–10','go')+CB('sb:tri','任意圍骰（1 賠 30）','go')+'<p><small>三顆骰子一樣（圍骰）時，大小通殺。</small></p>'; }
  h+='</div>'; b.innerHTML=h; }
function casAct(a,b){ var p=a.split(':'), k=p[0];
  if(k==='close'){ casClose(); return; } if(k==='tab'){ CAS.tab=p[1]; } else if(k==='buy'||k==='buyd'){ chipsBuy(cBet(b,'amt'),k==='buyd'); } else if(k==='cash') chipsCash();
  else if(k==='deal') bjDeal(b); else if(k==='hit') bjHit(); else if(k==='stand') bjStand(); else if(k==='dbl') bjDouble();
  else if(k==='spin'){ slotSpin(b,cBet(b)); return; } else if(k==='rspin') rlSpin(b); else if(k==='bc') bcPlay(b,p[1]); else if(k==='sb') sbPlay(b,p[1]);
  g38Save(); casRender(); }
