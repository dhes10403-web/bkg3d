/* 積木創作家 3D 模組 04-career：職業、戰鬥、戰爭、特效 */

/* ================= 職業生涯系統：上班選職業 → 接案 → 工作 → 領薪升級（案件總線，NPC 補位） ================= */
var COARSE=!!(window.matchMedia&&window.matchMedia('(pointer: coarse)').matches), CS_KEY=LS+'career', CAR=null, SHIFT=null, JOB=null, CASES=[], jobActFn=null;
function carDefault(){ return {v:1,money:500,jobs:{},lic:{},own:{},house:0,daily:null,stats:{done:0,stars3:0,best:0},rep:0}; }
function carLoad(){ try{ CAR=JSON.parse(localStorage.getItem(CS_KEY)||'null'); }catch(e){ CAR=null; } if(!CAR||CAR.v!==1) CAR=carDefault(); ['jobs','lic','own','stats'].forEach(function(k){ if(!CAR[k]) CAR[k]={}; }); }
function carSave(){ try{ localStorage.setItem(CS_KEY,JSON.stringify(CAR)); }catch(e){ if(!carSave.w){ carSave.w=1; toast('⚠\uFE0F 儲存空間已滿，職業進度無法存檔，請到「\uD83D\uDCBC 職業 → 存檔碼」備份'); } } }
carLoad();
var LV_XP=[0,100,500,1200,2500], LV_N=['見習','正式','資深','專家','大師'], LV_B=['\uD83E\uDEA8','⚙\uFE0F','\uD83E\uDD47','\uD83D\uDC9A','\uD83D\uDC8E'];
function jobXP(id){ return (CAR.jobs[id]||{}).xp||0; }
function jobLv(id){ var x=jobXP(id), l=1; for(var i=1;i<5;i++) if(x>=LV_XP[i]) l=i+1; return l; }
function fmtB(n){ return 'B$'+Math.round(n).toLocaleString('en-US'); }
var STY0=STYLES.length; STYLES.push({n:'救護員',shirt:0xf4f4f4,pants:0x1f5fd0,hat:'cap',hc:0xd0231a},{n:'技師',shirt:0x2f5f9e,pants:0x2f5f9e,hat:'cap',hc:0x223a5e},{n:'司機',shirt:0xf7cf2f,pants:0x2a2a2a,hat:'cap',hc:0x2a2a2a},{n:'商人',shirt:0x2f3550,pants:0x22263a,hat:'none',hc:0x3a2a1c},{n:'礦工',shirt:0x4a4f55,pants:0x2b2b30,hat:'helmet',hc:0x8a8f96});
var CAREERS={
  police:{n:'警察',e:'\uD83D\uDC6E',sty:1,veh:['g_police','g_patrol'],tasks:['ticket','speed','cordon','chase'],tool:'測速槍＋規則手冊'},
  medic:{n:'救護員',e:'\uD83D\uDE91',sty:STY0,veh:['g_ambulance'],tasks:['patient','crashaid','multi'],tool:'急救包（CPR）'},
  fire:{n:'消防員',e:'\uD83D\uDE92',sty:4,veh:['g_firetruck','g_water'],tasks:['smallfire','carfire','housefire'],tool:'滅火器＋水砲'},
  tow:{n:'拖吊技師',e:'\uD83D\uDD27',sty:STY0+1,veh:['g_tow','g_rescue'],tasks:['breakdown','clearwreck','tlfix'],tool:'扳手＋拖吊架'},
  road:{n:'道路工程',e:'\uD83D\uDEA7',sty:0,veh:['g_tmaTruck','g_paver','g_roller'],tasks:['pothole','resurface','newroad'],tool:'瀝青＋三角錐'},
  builder:{n:'建築承包',e:'\uD83C\uDFD7\uFE0F',sty:0,veh:['g_excav','g_pump','g_crane'],tasks:['foundation','house','level'],tool:'混凝土＋重機具'},
  taxi:{n:'計程車司機',e:'\uD83D\uDE95',sty:STY0+2,veh:['g_taxi','g_suv'],tasks:['fare','rush'],tool:'計費表'},
  bus:{n:'公車司機',e:'\uD83D\uDE8C',sty:STY0+2,veh:['g_bus'],tasks:['route'],tool:'站牌路線'},
  truck:{n:'貨運司機',e:'\uD83D\uDE9A',sty:STY0+2,veh:['g_cargo','g_semi'],tasks:['freight','hazmat'],tool:'貨運單'},
  farmer:{n:'農夫',e:'\uD83C\uDF3E',sty:3,veh:['g_pickup'],tasks:['plow','plant'],tool:'鋤頭＋種子'},
  miner:{n:'礦工',e:'⛏\uFE0F',sty:STY0+4,veh:['g_excav','g_dump'],tasks:['ore','blast'],tool:'十字鎬＋炸藥'},
  biz:{n:'生意人',e:'\uD83C\uDFEA',sty:STY0+3,veh:['g_smallBox'],tasks:['stall','delivery'],tool:'攤車＋訂價'}
};
var VPRICE=[0,1500,3000], VNAME={g_police:'警車',g_patrol:'巡邏休旅',g_ambulance:'救護車',g_firetruck:'消防水箱車',g_water:'灑水車',g_tow:'拖吊車',g_rescue:'救援工程車',g_tmaTruck:'交維緩撞車',g_paver:'鋪路機',g_roller:'壓路機',g_excav:'挖土機',g_pump:'混凝土泵浦車',g_crane:'吊卡車',g_taxi:'計程車',g_suv:'休旅車',g_bus:'公車',g_cargo:'貨車',g_semi:'聯結車',g_pickup:'皮卡',g_dump:'砂石車',g_smallBox:'小貨車'};
var LIC={big:{n:'大型車駕照',p:800,d:'可購買聯結車、吊卡車'},heavy:{n:'重機具操作證',p:1200,d:'解鎖路面修復、新路鋪設、土方整平'},hazmat:{n:'危險品運輸證',p:1500,d:'解鎖危險品運輸（報酬 +40%）'}};
var VLIC={g_semi:'big',g_crane:'big'};
var HOUSES=[['\uD83C\uDFD5\uFE0F 貨櫃屋',5000,5],['\uD83C\uDFE1 小木屋',20000,10],['\uD83C\uDFE0 透天厝',60000,15],['\uD83C\uDFF0 豪宅',200000,25]];
var TK={
  ticket:{n:'違停開單',lv:1,base:100,xp:10,city:1,d:'找到違規停車，從規則手冊選出正確的違規項目'},
  speed:{n:'測速攔停',lv:1,base:150,xp:12,city:1,d:'開警車追上超速車，開警笛逼它靠邊，再開單或警告'},
  cordon:{n:'事故封路',lv:2,base:250,xp:18,city:1,d:'在事故現場擺至少 3 支三角錐封鎖'},
  chase:{n:'追緝搶匪',lv:4,base:500,xp:30,city:1,d:'開警笛緊跟逃逸車 5 秒逼停，再逮捕（有懸賞金）'},
  patient:{n:'路倒傷患送醫',lv:1,base:200,xp:12,city:1,d:'CPR 急救後載上車，平穩送到醫院'},
  crashaid:{n:'車禍現場急救',lv:2,base:320,xp:18,city:1,d:'到車禍現場急救傷患並送醫'},
  multi:{n:'多傷患分流',lv:4,base:600,xp:32,city:1,d:'兩名傷患，一次只能載一人，依序送醫'},
  smallfire:{n:'路邊火警',lv:1,base:130,xp:10,d:'趕到現場用滅火器或水砲撲滅'},
  carfire:{n:'車輛火災',lv:2,base:250,xp:18,d:'撲滅事故車的火勢'},
  housefire:{n:'住宅火災救人',lv:3,base:500,xp:30,city:1,d:'撲滅建築火勢並救出受困民眾'},
  breakdown:{n:'故障車道路救援',lv:1,base:150,xp:10,city:1,d:'到現場修好拋錨的車'},
  clearwreck:{n:'事故清場拖吊',lv:2,base:260,xp:18,city:1,d:'用拖吊車吊起事故車，送到修車廠'},
  tlfix:{n:'紅綠燈故障搶修',lv:3,base:300,xp:22,city:1,d:'修好閃黃燈的故障號誌'},
  pothole:{n:'坑洞補修',lv:1,base:200,xp:12,city:1,d:'先擺三角錐再填補坑洞（加分）'},
  resurface:{n:'路面修復',lv:2,base:450,xp:24,city:1,lic:'heavy',d:'修好整段道路的 4 個坑洞'},
  newroad:{n:'新路鋪設合約',lv:3,base:1600,xp:60,lic:'heavy',d:'在黃框內鋪好 80% 柏油路面'},
  foundation:{n:'小屋地基',lv:1,base:900,xp:30,d:'在黃框內灌滿 80% 混凝土'},
  house:{n:'蓋一間房子',lv:2,base:1500,xp:45,d:'在黃框內蓋出至少 80 格，蓋越大領越多'},
  level:{n:'土方整平',lv:3,base:1200,xp:40,lic:'heavy',d:'把黃框內的土堆完全剷平'},
  fare:{n:'一般載客',lv:1,base:100,xp:8,city:1,d:'開車接乘客，平穩送達目的地'},
  rush:{n:'趕時間的乘客',lv:3,base:260,xp:18,city:1,d:'限時送達，碰撞扣分加倍'},
  route:{n:'市區公車路線',lv:1,base:220,xp:16,city:1,d:'依序停靠 4 個站牌，每站停 2 秒'},
  freight:{n:'快速貨運',lv:1,base:300,xp:14,d:'到貨運站裝貨，送到指定地點'},
  hazmat:{n:'危險品運輸',lv:3,base:700,xp:30,lic:'hazmat',d:'載運油料，嚴重碰撞會起火！'},
  plow:{n:'翻土整地',lv:1,base:180,xp:10,d:'把黃框內 80% 的地翻成耕地'},
  plant:{n:'播種合約',lv:2,base:320,xp:18,d:'在黃框內種下至少 8 株作物'},
  ore:{n:'採礦委託',lv:1,base:160,xp:12,d:'挖到 6 塊礦石（煤、鐵、金、水晶）'},
  blast:{n:'爆破清障',lv:2,base:380,xp:20,d:'清除黃框內的落石堆（炸藥、挖土機都行）'},
  stall:{n:'攤販營業',lv:1,base:0,xp:14,d:'擺攤、定價，招待 90 秒內上門的客人'},
  delivery:{n:'外送訂單',lv:2,base:180,xp:12,city:1,d:'到餐廳取餐，限時送到客人手上'}
};
/* ---- 小工具 ---- */
function PP(){ return S.driving&&veh?veh.pos:(S.walking?hero.pos:cam.target); }
function dist2(a,x,z){ return Math.hypot(a.x-x,a.z-z); }
function anyCity(){ var p=PP(), L=nearestTowns(p.x,p.z,1)[0]; return L?L.c:null; }
function cityNear(){ var p=PP(), L=nearestTowns(p.x,p.z,1)[0]; return L&&L.d<230?L.c:null; }
function cPt(c,a,b){ return new V3((c.x0+a)*VS+1,(c.h+1)*VH,(c.z0+b)*VS+1); }
function sideSpot(c,minD,maxD){ var p=PP();
  for(var k=0;k<60;k++){ var bi=Math.floor(Math.random()*c.N), bj=Math.floor(Math.random()*c.N), s=Math.floor(Math.random()*4), t=3+Math.floor(Math.random()*11), a, b, rd;
    if(s===0){ a=bi*TP+TR; b=bj*TP+TR+t; rd=[-1,0]; } else if(s===1){ a=bi*TP+TP-1; b=bj*TP+TR+t; rd=[1,0]; } else if(s===2){ a=bi*TP+TR+t; b=bj*TP+TR; rd=[0,-1]; } else { a=bi*TP+TR+t; b=bj*TP+TP-1; rd=[0,1]; }
    if(t===8) continue; var q=cPt(c,a,b), d=dist2(q,p.x,p.z); if(d<minD||d>maxD) continue; if(getVoxel(c.x0+a,c.h+1,c.z0+b)) continue;
    return {p:q,a:a,b:b,rd:rd,bi:bi,bj:bj,s:s,t:t,c:c}; } return null; }
function poi(c,kind){ var N=c.N; if(kind==='hosp') return cPt(c,TP-1,TR+10); if(kind==='depot') return cPt(c,(N-1)*TP+TR,(N-1)*TP+TR+5); if(kind==='freight') return cPt(c,(N-1)*TP+TR+5,TR); return cPt(c,TR+5,(N-1)*TP+TP-1); }
function cityLot(hw,hd){ var c=cityNear(); if(!c) return null; var p=PP(), L=[]; hw=Math.min(hw,12); hd=Math.min(hd,12);
  for(var bi=0;bi<c.N;bi++) for(var bj=0;bj<c.N;bj++){ var B=townBlock(c,bi,bj); if(B.kind==='bld') continue; var q=cPt(c,bi*TP+TR+8,bj*TP+TR+8), d=dist2(q,p.x,p.z); if(d<16) continue; L.push({bi:bi,bj:bj,q:q,d:d}); }
  if(!L.length) return null; L.sort(function(a,b){ return a.d-b.d; }); var e=L[Math.floor(Math.random()*Math.min(3,L.length))], cx=e.q.x-1, cz=e.q.z-1;
  var z={cx:cx,cz:cz,hw:hw,hd:hd,y:(c.h+1)*VH,vy:c.h,vx0:Math.floor((cx-hw)/VS),vx1:Math.floor((cx+hw-0.5)/VS),vz0:Math.floor((cz-hd)/VS),vz1:Math.floor((cz+hd-0.5)/VS)};
  zoneCells(z,function(x,zz){ for(var y=c.h+1;y<WH;y++) if(getVoxel(x,y,zz)) setVoxel(x,y,zz,0); setVoxel(x,c.h,zz,2); });
  pieces.forEach(function(q){ if(q.x>=cx-hw-4&&q.x<=cx+hw+4&&q.z>=cz-hd-4&&q.z<=cz+hd+4&&!DEF[q.t].seat) removePiece(q.id,true); }); flushUrgent(); toast('\uD83C\uDFD7\uFE0F 市政府提供了一塊空地當工地'); return z; }
function findZone(hw,hd,minD,maxD){ var p=PP(); if(cityNear()&&hw>2){ var cz0=cityLot(hw,hd); if(cz0) return cz0; }
  for(var k=0;k<90;k++){ var mx=k<45?maxD:maxD*3, a=Math.random()*6.28, d=minD+Math.random()*(mx-minD), cx=Math.round((p.x+Math.cos(a)*d)/VS)*VS, cz=Math.round((p.z+Math.sin(a)*d)/VS)*VS;
    var vx0=Math.floor((cx-hw)/VS), vx1=Math.floor((cx+hw-0.5)/VS), vz0=Math.floor((cz-hd)/VS), vz1=Math.floor((cz+hd-0.5)/VS), sy=null, ok=true;
    if(!chunks.get(ckey(Math.floor(vx0/CH),Math.floor(vz0/CH)))||!chunks.get(ckey(Math.floor(vx1/CH),Math.floor(vz1/CH)))) continue;
    for(var x=vx0;x<=vx1&&ok;x++) for(var z=vz0;z<=vz1&&ok;z++){ var y=surfaceY(x,z), t=getVoxel(x,y,z); if(sy===null) sy=y; if(y!==sy||!(t===1||t===2||t===4||t===14||t===37||t===43||t===48)||getVoxel(x,y+1,z)) ok=false; }
    if(!ok||(sy+1)*VH<WATERY+0.5) continue; var hit=false; pieces.forEach(function(q){ if(!hit&&q.x>cx-hw-8&&q.x<cx+hw+8&&q.z>cz-hd-8&&q.z<cz+hd+8) hit=true; }); if(hit) continue;
    return {cx:cx,cz:cz,hw:hw,hd:hd,y:(sy+1)*VH,vy:sy,vx0:vx0,vx1:vx1,vz0:vz0,vz1:vz1}; } return null; }
function zoneCells(z,fn){ for(var x=z.vx0;x<=z.vx1;x++) for(var zz=z.vz0;zz<=z.vz1;zz++) fn(x,zz); }
function tagSprite(txt,col){ var c=document.createElement('canvas'); c.width=256; c.height=64; var x=c.getContext('2d'); x.fillStyle=col||'rgba(208,35,26,0.9)'; x.beginPath(); if(x.roundRect) x.roundRect(4,6,248,52,22); else x.rect(4,6,248,52); x.fill(); x.fillStyle='#fff'; x.font='bold 30px sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(txt,128,33);
  var s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false,transparent:true})); s.scale.set(6,1.5,1); s.renderOrder=7; return s; }
var bcn=null;
function setBeacon(pt,col,label){ clearBeacon(); var g=new T.Group(), m=new T.Mesh(new T.CylinderGeometry(1.3,1.3,80,12,1,true),new T.MeshBasicMaterial({color:col||0x4cd2ff,transparent:true,opacity:0.32,depthWrite:false,side:T.DoubleSide})); m.position.y=40; g.add(m);
  var ring=new T.Mesh(new T.TorusGeometry(3.2,0.28,6,28),new T.MeshBasicMaterial({color:col||0x4cd2ff})); ring.rotation.x=Math.PI/2; ring.position.y=0.5; g.add(ring); if(label){ var tg=tagSprite(label,'rgba(20,90,170,0.9)'); tg.position.y=9; g.add(tg); }
  g.position.set(pt.x,pt.y,pt.z); scene.add(g); bcn={g:g,ring:ring}; navTarget={n:label||'目標',x:pt.x,y:pt.y,z:pt.z,job:1}; }
function clearBeacon(){ if(bcn){ scene.remove(bcn.g); bcn.g.traverse(function(o){ if(o.geometry&&!o.isSprite) o.geometry.dispose(); if(o.material){ if(o.material.map) o.material.map.dispose(); o.material.dispose(); } }); bcn=null; } if(navTarget&&navTarget.job) navTarget=null; }
function spawnWreck(pt,ang,body,col){ var before=nextId, fc={g:new T.Group(),ang:ang||0,body:body||['SEDAN','SUV','VAN'][Math.floor(Math.random()*3)],col:col===undefined?[0,4,15,7,2][Math.floor(Math.random()*5)]:col}; fc.g.position.set(pt.x,pt.y,pt.z); scene.add(fc.g); aiWreck(fc,false); var ids=[]; for(var i=before;i<nextId;i++) if(pieces.has(i)) ids.push(i); return ids; }
function idsCenter(ids){ var x=0,z=0,y=0,n=0; ids.forEach(function(id){ var p=pieces.get(id); if(p){ var dm=dims(DEF[p.t],p.r); x+=p.x+dm[0]/2; z+=p.z+dm[1]/2; y+=p.y*PH; n++; } }); return n?new V3(x/n,y/n,z/n):null; }
function roadCell(sp,k){ return {vx:sp.c.x0+sp.a+sp.rd[0]*k, vz:sp.c.z0+sp.b+sp.rd[1]*k}; }
function curSpeed(){ return S.driving&&veh?Math.abs(veh.speed):0; }
function firesNear(pt,r){ var n=0; fires.forEach(function(f){ if(Math.hypot(f.x-pt.x,f.z-pt.z)<r) n++; }); return n; }
function conesNear(pt,r){ var n=0; pieces.forEach(function(p){ if(p.t==='TCONE'&&Math.hypot(p.x+0.5-pt.x,p.z+0.5-pt.z)<r) n++; }); return n; }
/* ---- 上班／下班 ---- */
function startShift(id){ if(JOB) endJob(false,'換班取消目前工作'); var C=CAREERS[id]; if(SHIFT) endShift(true); SHIFT={id:id,conduct:100,earned:0,jobs:0}; CAR.prevStyle=S.style||0; try{ setStyle(C.sty); }catch(e){ bkgErr(e,'w_career'); } carSave(); toast(C.e+' 開始上班：'+C.n+'（'+LV_B[jobLv(id)-1]+' '+LV_N[jobLv(id)-1]+'）。打開「\uD83D\uDCCB 接案」開始工作！'); snd('pick'); carHud(); }
function endShift(silent){ if(!SHIFT) return; if(JOB) endJob(false,'下班'); var s=SHIFT, bonus=s.conduct>=90&&s.earned>0?Math.round(s.earned*0.1):0; if(bonus){ CAR.money+=bonus; } SHIFT=null; try{ setStyle(CAR.prevStyle||0); }catch(e){ bkgErr(e,'w_career'); } carSave(); carHud();
  if(!silent) choice('\uD83D\uDD52 下班結算',CAREERS[s.id].e+' '+CAREERS[s.id].n+'：完成 '+s.jobs+' 件工作，收入 '+fmtB(s.earned)+'，操守分 '+s.conduct+(bonus?'，全勤獎金 '+fmtB(bonus):''),[{l:'\uD83D\uDC4D 好',fn:function(){}}]); }
function conduct(n,why){ if(!SHIFT) return; SHIFT.conduct=Math.max(0,SHIFT.conduct+n); if(n<0) toast('⚠\uFE0F 操守分 '+n+'：'+why+'（目前 '+SHIFT.conduct+'）'); if(SHIFT.conduct<50){ toast('\uD83D\uDEAB 操守分太低，今天提早下班'); endShift(); } carHud(); }
/* ---- 接案 ---- */
function canDo(tk){ var d=TK[tk]; if(!SHIFT) return '先上班'; if(jobLv(SHIFT.id)<d.lv) return 'Lv'+d.lv+' 解鎖'; if(d.lic&&!CAR.lic[d.lic]) return '需要'+LIC[d.lic].n; if(d.city&&!cityNear()) return '要在城市附近'; return ''; }
function acceptJob(tk,cs){ if(JOB){ toast('先完成或放棄目前的工作'); return; } if(typeof MIS!=='undefined'&&MIS) endMission(false,true); var why=canDo(tk); if(why&&!cs){ toast('\uD83D\uDD12 '+why); return; } closeCareer();
  var d=TK[tk], j={tk:tk,d:d,career:SHIFT.id,t:0,lim:240,crash:0,q:1,stage:0,cs:cs||null};
  var ok=false; for(var at=0;at<4&&!ok;at++){ try{ ok=JG[tk].start(j); }catch(e){ console.error(e); ok=false; } }
  if(!ok){ clearJob(j); toast('附近找不到適合的地點，換個位置再試一次'); return; } JOB=j; $('.bkg-jobhud').classList.add('show'); snd('pick'); toast('\uD83D\uDCCB 接案：'+d.n+'。'+d.d); jobHud(); }
function clearJob(j){ clearBeacon(); (j.meshes||[]).forEach(function(g){ scene.remove(g); }); (j.vills||[]).forEach(function(v){ if(vills.indexOf(v)>=0) removeVill(v); }); if(j.aic){ var c=j.aic; c.job=null; c.speeder=false; c.pulled=false; c.vmax=0; if(c.tag){ c.g.remove(c.tag); c.tag=null; } } if(j.tl){ var tp=pieces.get(j.tl); if(tp&&tp.ex&&tp.ex.flash&&j.tlSet){ tp.ex.flash=false; repaint(tp); } } jobActFn=null; }
function endJob(ok,msg,q,extra){ var j=JOB; if(!j) return; JOB=null; clearJob(j); $('.bkg-jobhud').classList.remove('show'); var act=$('.bkg-jobact'); if(act) act.style.display='none';
  if(j.cs&&ok) caseAdvance(j.cs,true); else if(j.cs){ j.cs.taken=false; j.cs.npc=Math.min(j.cs.npc,20); }
  if(!ok){ toast('❌ '+(msg||'工作失敗')); snd('err'); CAR.rep=Math.max(0,CAR.rep-1); carSave(); carHud(); return; }
  q=Math.max(0.5,Math.min(1.5,q===undefined?j.q:q)); var lv=jobLv(j.career), hb=CAR.house?HOUSES[CAR.house-1][2]/100:0, chain=j.cs?(j.cs.pl>=3?0.25:j.cs.pl>=2?0.1:0.05):0;
  var money=Math.round(j.d.base*q*(1+0.1*(lv-1))*(1+chain)); money=Math.min(money,Math.round(j.d.base*2.5*(1+0.1*(lv-1)))); money+=Math.round(extra||0);
  var xp=Math.round(j.d.xp*q*(1+hb)), stars=q>=1.2?3:q>=0.9?2:1, oldLv=lv;
  CAR.money+=money; CAR.jobs[j.career]=CAR.jobs[j.career]||{xp:0}; CAR.jobs[j.career].xp+=xp; CAR.stats.done=(CAR.stats.done||0)+1; if(stars===3) CAR.stats.stars3=(CAR.stats.stars3||0)+1; CAR.rep+=stars;
  if(SHIFT){ SHIFT.earned+=money; SHIFT.jobs++; } dailyProg('jobs',1); if(stars===3) dailyProg('star3',1); dailyProg('careers',j.career);
  if(S.mode==='survival'&&money>=100){ var left=addItem('coin',Math.floor(money/100)); if(left) dropItem('coin',left,hero.pos.x,hero.pos.y+1,hero.pos.z); renderHotbar(); }
  carSave(); carHud(); snd('pick'); var nl=jobLv(j.career);
  toast('✅ '+j.d.n+' 完成！'+'★★★'.slice(0,stars)+'☆☆☆'.slice(0,3-stars)+'　+'+fmtB(money)+'　+'+xp+' 經驗'+(msg?'　'+msg:''));
  if(nl>oldLv) setTimeout(function(){ choice('\uD83C\uDF89 升級！',CAREERS[j.career].e+' '+CAREERS[j.career].n+' 升到 '+LV_B[nl-1]+' '+LV_N[nl-1]+'（Lv'+nl+'）！新的工作已解鎖，報酬也提高了。',[{l:'太好了！',fn:function(){}}]); },900); }
function jobHud(){ var j=JOB; if(!j) return; var p=PP(), tgt=j.tgt, dd=tgt?Math.round(dist2(tgt,p.x,p.z)/2):0, left=Math.max(0,j.lim-j.t), mm=Math.floor(left/60), ss=Math.floor(left%60);
  $('.bkg-jobname').textContent=CAREERS[j.career].e+' '+j.d.n; $('.bkg-jobinfo').textContent='⏱ '+mm+':'+('0'+ss).slice(-2)+(tgt?'　\uD83D\uDCCD '+dd+' 公尺':'')+'　'+(j.msg||''); }
function setAct(label,fn){ var b=$('.bkg-jobact'); if(!b) return; if(!label){ b.style.display='none'; jobActFn=null; return; } b.style.display='block'; var lb=fn&&!COARSE?label+'（Enter）':label; if(b.textContent!==lb) b.textContent=lb; jobActFn=fn; }
/* ---- 選擇對話框（共用村民對話外框） ---- */
function choice(title,text,opts){ if(document.pointerLockElement) document.exitPointerLock(); vTalk=null; $('.bkg-vtalk .bkg-invhead b').textContent=title; var box=$('.bkg-vtbody'); box.innerHTML='';
  if(text){ var q=document.createElement('p'); q.className='bkg-vtq'; q.textContent=text; box.appendChild(q); }
  opts.forEach(function(o){ var b=document.createElement('button'); b.className='bkg-miscard'; b.innerHTML='<b>'+o.l+'</b>'+(o.s?'<span>'+o.s+'</span>':''); b.addEventListener('click',function(){ $('.bkg-vtalk').classList.remove('open'); o.fn(); }); box.appendChild(b); });
  $('.bkg-vtalk').classList.add('open'); }
/* ---- CPR 節奏小遊戲 ---- */
var cprSt=null;
function startCPR(cb){ cprSt={taps:[],cb:cb}; var o=$('.bkg-cpr'); o.classList.add('open'); $('.bkg-cprinfo').textContent='跟著心跳節奏按 10 下（約每 0.6 秒一下）'; snd('pick'); }
$('.bkg-cprbtn').addEventListener('pointerdown',function(e){ e.preventDefault(); e.stopPropagation(); if(!cprSt) return; cprSt.taps.push(performance.now()); var n=cprSt.taps.length; $('.bkg-cprinfo').textContent='\uD83D\uDC93 '+n+' / 10'; buzz(10); try{ var A=ac(), o=A.createOscillator(), g=A.createGain(), t=A.currentTime; o.frequency.value=180; g.gain.setValueAtTime(0.12,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.12); o.connect(g); g.connect(A.destination); o.start(t); o.stop(t+0.13); }catch(er){ bkgErr(er,'w_career'); }
  if(n>=10){ var err=0; for(var i=1;i<n;i++) err+=Math.abs((cprSt.taps[i]-cprSt.taps[i-1])/1000-0.6); err/=n-1; var sc=Math.max(0.5,Math.min(1.5,1.5-err*2.2)); var cb=cprSt.cb; cprSt=null; $('.bkg-cpr').classList.remove('open'); toast(sc>=1.2?'\uD83D\uDC93 完美的 CPR！傷患恢復心跳':sc>=0.9?'\uD83D\uDC93 CPR 成功':'\uD83D\uDC93 節奏有點亂，但傷患撐住了'); cb(sc); } });
/* ---- 各種工作 ---- */
function patientAt(pt){ var v=addVill(['shop','teacher','postman','chef','farmer'][Math.floor(Math.random()*5)],pt.x,pt.y,pt.z,{keep:true}); v.hold=true; v.lying=true; v.noTalk=true; return v; }
function medicFlow(j,list){ j.pats=list.map(function(v){ return {v:v,cpr:0,state:'wait'}; }); j.lim=300; j.stab=100; j.cur=null; j.vills=list.slice(); j.done=0; j.hosp=poi(j.c,'hosp'); setBeacon(new V3(list[0].x,list[0].y,list[0].z),0xff5050,'\uD83D\uDE91 傷患'); return true; }
function medicTick(j,dt){ var p=PP();
  if(j.cur){ var dec=(veh&&veh.siren?0.28:0.45)*dt; j.stab=Math.max(0,j.stab-dec); j.msg='\uD83D\uDECF\uFE0F 傷患穩定度 '+Math.round(j.stab)+'%';
    if(j.stab<=0){ endJob(false,'傷患在途中惡化…下次開穩一點'); return; }
    if(dist2(j.hosp,p.x,p.z)<16){ if(curSpeed()<2) setAct('\uD83C\uDFE5 送進急診',function(){ var P=j.cur; j.cur=null; j.done++; j.sumQ=(j.sumQ||0)+(0.3+P.cpr*0.4+j.stab/100*0.8); if(j.done>=j.pats.length){ endJob(true,'',j.sumQ/j.done); } else { toast('\uD83C\uDFE5 第 '+j.done+' 位傷患送達，快回現場接下一位！'); var nx=j.pats.find(function(q){ return q.state!=='done'&&q!==P; }); setBeacon(new V3(nx.v.x,nx.v.y,nx.v.z),0xff5050,'\uD83D\uDE91 傷患'); j.stab=100; } P.state='done'; }); else setAct('先停車'); }
    else setAct(null); return; }
  var near=null; j.pats.forEach(function(P){ if(P.state!=='done'&&vills.indexOf(P.v)>=0&&dist2(P.v,p.x,p.z)<(S.driving?9:6)) near=P; });
  j.msg='找到傷患並急救'; if(!near){ setAct(null); return; }
  if(near.state==='wait') setAct('\uD83D\uDC93 急救（CPR）',function(){ startCPR(function(sc){ near.cpr=sc; near.state='ok'; if(!S.driving) toast('傷患已穩定！開車靠近後抬上車'); }); });
  else if(near.state==='ok'){ if(S.driving&&curSpeed()<2) setAct('\uD83D\uDECF\uFE0F 抬上車',function(){ j.cur=near; near.state='ride'; removeVill(near.v); j.stab=100; setBeacon(j.hosp,0xff5050,'\uD83C\uDFE5 醫院'); toast('\uD83D\uDECF\uFE0F 傷患上車了，開穩一點送到醫院！'+(veh&&veh.siren?'':'（開警笛可以減緩惡化）')); }); else setAct(S.driving?'先停車':'開車過來載傷患'); } }
function tlSetFlash(p,on){ p.ex=p.ex||{}; p.ex.flash=on; repaint(p); }
var JG={
  ticket:{start:function(j){ var c=cityNear(); j.c=c; var sp=sideSpot(c,30,110); if(!sp) return false; var cross=Math.random()<0.4, Y=Math.round((c.h+1)*VH/PH), x, z, r;
      if(cross){ var vx=c.x0+sp.bi*TP+5, b0=c.z0+sp.bj*TP+TR; x=vx*VS; z=b0*VS; r=0; j.ans='停在斑馬線上'; if(!(fits('CAR',x,Y,z,r)&&fits('SEDAN',x,Y+3,z,r))) cross=false; }
      if(!cross){ j.ans='停在人行道上'; if(sp.s<2){ x=(c.x0+(sp.s===0?sp.bi*TP+TR:sp.bi*TP+TP-2))*VS; z=(c.z0+sp.b)*VS-4; r=0; } else { x=(c.x0+sp.a)*VS-4; z=(c.z0+(sp.s===2?sp.bj*TP+TR:sp.bj*TP+TP-2))*VS; r=1; } }
      var body=['SEDAN','SUV','VAN','PICKUP'][Math.floor(Math.random()*4)]; if(!fits('CAR',x,Y,z,r)||!fits(body,x,Y+3,z,r)) return false; var a=addPiece({t:'CAR',x:x,y:Y,z:z,r:r,c:3,m:0},true), b=addPiece({t:body,x:x,y:Y+3,z:z,r:r,c:[0,4,15,7,12][Math.floor(Math.random()*5)],m:0},true);
      j.ids=[nextId-2,nextId-1]; j.tgt=new V3(x+(r?4:2),Y*PH,z+(r?2:4)); setBeacon(j.tgt,0xffd21a,'\uD83C\uDD7F\uFE0F 違停'); j.lim=180; return true; },
    tick:function(j){ var p=PP(); if(j.asked&&!$('.bkg-vtalk').classList.contains('open')){ var ids=j.ids; setTimeout(function(){ ids.forEach(function(id){ if(pieces.has(id)) removePiece(id,true); }); changed(); },15000); endJob(true,'',1.05); return; } j.msg='找到違停車輛'; if(dist2(j.tgt,p.x,p.z)<9&&!j.asked){ setAct('\uD83D\uDCDD 開罰單',function(){ var opts=['停在人行道上','停在斑馬線上','併排停車','停在消防栓前'].sort(function(){ return Math.random()-0.5; });
        choice('\uD83D\uDCD6 規則手冊：違規項目','車牌 '+(1000+Math.floor(Math.random()*8999))+'。這輛車違反了哪一條？',opts.map(function(o){ return {l:o,fn:function(){ j.asked=1; if(o===j.ans){ choice('\uD83D\uDCDD 罰單已開立','要順便叫拖吊車把它移走嗎？',[{l:'\uD83D\uDE9B 叫拖吊（+10% 報酬）',fn:function(){ var ids=j.ids; setTimeout(function(){ ids.forEach(function(id){ if(pieces.has(id)) removePiece(id,true); }); changed(); toast('\uD83D\uDE9B NPC 拖吊車已把違停車拖走'); },8000); endJob(true,'',1.25); }},{l:'不用了',fn:function(){ var ids=j.ids; setTimeout(function(){ ids.forEach(function(id){ if(pieces.has(id)) removePiece(id,true); }); changed(); },15000); endJob(true,'',1.05); }}]); } else { conduct(-15,'開錯罰單'); endJob(true,'（罰單項目錯誤，報酬減半）',0.5); } }}; })); }); } else setAct(null); } },
  speed:{start:function(j){ var p=PP(), c=null, best=1e9; ai.forEach(function(q){ var d=dist2(q.g.position,p.x,p.z); if(d>25&&d<150&&d<best&&!q.job){ best=d; c=q; } }); if(!c){ aiSpawn(); aiSpawn(); ai.forEach(function(q){ var d=dist2(q.g.position,p.x,p.z); if(!c&&d>20&&!q.job) c=q; }); } if(!c) return false;
      c.job='speed'; c.speeder=true; c.vmax=j.tk==='chase'?17:15; c.tag=tagSprite(j.tk==='chase'?'\uD83E\uDDB9 逃逸車':'\uD83D\uDEA8 超速 '+(60+Math.floor(Math.random()*30))+'km/h'); c.tag.position.y=7; c.g.add(c.tag); j.aic=c; j.lim=j.tk==='chase'?200:150; j.follow=0; return true; },
    tick:function(j,dt){ var c=j.aic, p=PP(); if(ai.indexOf(c)<0){ if(j.tk==='chase'&&j.follow>1.5&&dist2(c.g.position,p.x,p.z)<16){ endJob(true,'\uD83D\uDE94 撞停逮捕！',0.8,200+Math.floor(Math.random()*300)); } else endJob(false,'目標車輛逃逸了'); return; }
      j.tgt=c.g.position; navTarget={n:j.tk==='chase'?'逃逸車':'超速車',x:c.g.position.x,y:c.g.position.y,z:c.g.position.z,job:1}; var d=dist2(c.g.position,p.x,p.z);
      if(!c.pulled){ var need=j.tk==='chase'?5:1.5; if(S.driving&&veh&&veh.siren&&d<(j.tk==='chase'?14:12)) j.follow+=dt; j.msg=(S.driving?(veh.siren?'':'開警笛 ')+'緊跟 '+Math.min(need,j.follow).toFixed(1)+'/'+need+' 秒':'開警車追！'); if(j.follow>=need){ c.pulled=true; toast(j.tk==='chase'?'\uD83D\uDE94 逃逸車被逼停了！快去逮捕':'\uD83D\uDEA8 超速車靠邊停了，過去處理'); } setAct(null); return; }
      j.msg='到車旁處理'; if(d<10) setAct(j.tk==='chase'?'\uD83D\uDE94 逮捕':'\uD83D\uDCDD 處置',function(){ if(j.tk==='chase'){ endJob(true,'\uD83E\uDDB9 懸賞金入帳',1.2,200+Math.floor(Math.random()*400)); return; } choice('\uD83D\uDEA8 測速攔停','駕駛超速被你攔下。要怎麼處理？',[{l:'\uD83D\uDCDD 開罰單',s:'報酬較高',fn:function(){ endJob(true,'',1.2); }},{l:'\uD83D\uDDE3\uFE0F 口頭警告',s:'報酬較低，但城市聲望 +2',fn:function(){ CAR.rep+=2; endJob(true,'',0.95); }}]); }); else setAct(null); } },
  cordon:{start:function(j){ var c=j.cs?anyCity():cityNear(); j.c=c; if(!c) return false; var pt=j.cs?j.cs.pos:null; if(!pt){ var sp=sideSpot(c,40,120); if(!sp) return false; var rc=roadCell(sp,3); pt=new V3(rc.vx*VS+1,(c.h+1)*VH,rc.vz*VS+1); j.ids=spawnWreck(pt,Math.random()*6.28); j.newCase=pt; }
      j.tgt=pt; setBeacon(pt,0xff8a1e,'⚠\uFE0F 事故現場'); j.lim=200; return true; },
    tick:function(j){ var n=conesNear(j.tgt,16); j.msg='三角錐 '+n+'/3'; setAct(null); if(n>=3){ if(j.newCase) caseNew(j.newCase,1); endJob(true,'',1.0+Math.max(0,(120-j.t)/240)); } } },
  patient:{start:function(j){ var c=cityNear(); j.c=c; var sp=sideSpot(c,40,130); if(!sp) return false; return medicFlow(j,[patientAt(sp.p)]); }, tick:function(j,dt){ medicTick(j,dt); } },
  crashaid:{start:function(j){ var c=j.cs?anyCity():cityNear(); j.c=c; if(!c) return false; var pt=j.cs?j.cs.pos:null; if(!pt){ var sp=sideSpot(c,40,130); if(!sp) return false; var rc=roadCell(sp,3); pt=new V3(rc.vx*VS+1,(c.h+1)*VH,rc.vz*VS+1); spawnWreck(pt,Math.random()*6.28); }
      var pp=new V3(pt.x+3,pt.y,pt.z+3); return medicFlow(j,[patientAt(pp)]); }, tick:function(j,dt){ medicTick(j,dt); } },
  multi:{start:function(j){ var c=cityNear(); j.c=c; var sp=sideSpot(c,40,130); if(!sp) return false; var rc=roadCell(sp,3), pt=new V3(rc.vx*VS+1,(c.h+1)*VH,rc.vz*VS+1); spawnWreck(pt,0.4); return medicFlow(j,[patientAt(new V3(sp.p.x,sp.p.y,sp.p.z)),patientAt(new V3(sp.p.x+3*sp.rd[1],sp.p.y,sp.p.z+3*sp.rd[0]+2))]); }, tick:function(j,dt){ medicTick(j,dt); } },
  smallfire:{start:function(j){ var z=findZone(2,2,30,110); if(!z) return false; var vx=Math.floor(z.cx/VS), vz=Math.floor(z.cz/VS); setVoxel(vx,z.vy+1,vz,7); setVoxel(vx+1,z.vy+1,vz,7); setVoxel(vx,z.vy+2,vz,7); flushUrgent(); j.tgt=new V3(z.cx,z.y,z.cz);
      setTimeout(function(){ igniteAt(j.tgt.x,j.tgt.y+2,j.tgt.z,4,1); },100); setBeacon(j.tgt,0xff3b30,'\uD83D\uDD25 火警'); j.lim=200; return true; }, tick:fireTick },
  carfire:{start:function(j){ var c=cityNear(), pt=null; if(j.cs) pt=j.cs.pos; else if(c){ var sp=sideSpot(c,40,130); if(sp){ var rc=roadCell(sp,3); pt=new V3(rc.vx*VS+1,(c.h+1)*VH,rc.vz*VS+1); } } if(!pt){ var z=findZone(4,4,30,110); if(!z) return false; pt=new V3(z.cx,z.y,z.cz); }
      if(!j.cs) spawnWreck(pt,Math.random()*6.28); j.tgt=pt; setTimeout(function(){ igniteAt(pt.x,pt.y+2,pt.z,5,1); },150); setBeacon(pt,0xff3b30,'\uD83D\uDD25 車輛火災'); j.lim=220; return true; }, tick:fireTick },
  housefire:{start:function(j){ var c=cityNear(); j.c=c; for(var k=0;k<20;k++){ var sp=sideSpot(c,40,140); if(!sp) return false; var B=townBlock(c,sp.bi,sp.bj); if(B.kind!=='bld') continue; var ix=-sp.rd[0], iz=-sp.rd[1], vx=c.x0+sp.a+ix, vz=c.z0+sp.b+iz, y=c.h+1;
      for(var m=-1;m<=1;m++){ var ox=vx+(sp.s<2?0:m), oz=vz+(sp.s<2?m:0); if(getVoxel(ox,y,oz)!==0&&getVoxel(ox,y,oz)!==13) continue; setVoxel(ox,y,oz,7); if(getVoxel(ox,y+1,oz)===0||getVoxel(ox,y+1,oz)===13) setVoxel(ox,y+1,oz,20); } flushUrgent();
      j.tgt=sp.p; setTimeout(function(){ igniteAt(sp.p.x-sp.rd[0]*3,sp.p.y+2,sp.p.z-sp.rd[1]*3,5,1); },150); var v=addVill('teacher',sp.p.x+sp.rd[0]*0,sp.p.y,sp.p.z,{keep:true}); v.hold=true; v.noTalk=true; j.vills=[v]; j.trap=v; villSay(v,'救命啊！裡面著火了！'); setBeacon(sp.p,0xff3b30,'\uD83D\uDD25 住宅火災'); j.lim=260; return true; } return false; },
    tick:function(j,dt){ fireTick(j,dt); } },
  breakdown:{start:function(j){ var c=cityNear(); j.c=c; var sp=sideSpot(c,40,130); if(!sp) return false; var rc=roadCell(sp,1), pt=new V3(rc.vx*VS+1,(c.h+1)*VH,rc.vz*VS+1); j.ids=spawnWreck(pt,sp.s<2?0:Math.PI/2); j.ids.forEach(function(id){ var p=pieces.get(id); if(p&&p.ex){ p.ex.dent=[0,0,0.97,0.96]; repaint(p); } }); j.tgt=pt; setBeacon(pt,0x4cd2ff,'\uD83D\uDD27 拋錨車'); j.lim=200; j.rep=0; return true; },
    tick:function(j,dt){ var p=PP(), d=dist2(j.tgt,p.x,p.z); j.msg=j.fixing?'修理中 '+Math.round(j.rep/3*100)+'%':'到拋錨車旁修理'; if(j.fixing){ if(d>10){ j.fixing=false; toast('離太遠了，修理中斷'); } else { j.rep+=dt; if(j.rep>=3){ var ctr=idsCenter(j.ids)||j.tgt, ang=0; j.ids.forEach(function(id){ var q=pieces.get(id); if(q){ ang=q.r*Math.PI/2; removePiece(id,true); } }); changed(); aiMake(ctr.x,ctr.y,ctr.z,ang); toast('\uD83D\uDE4F 車主：太感謝了！'); endJob(true,'',1.0+Math.max(0,(100-j.t)/200)); } } setAct(null); return; }
      if(d<9) setAct('\uD83D\uDD27 修理',function(){ j.fixing=true; snd('place'); }); else setAct(null); } },
  clearwreck:{start:function(j){ var c=j.cs?anyCity():cityNear(); j.c=c; if(!c) return false; if(j.cs){ j.ids=[]; pieces.forEach(function(p){ if(p.ex&&p.ex.mw&&dist2(p,j.cs.pos.x,j.cs.pos.z)<14) j.ids.push(p.id); }); if(!j.ids.length) return false; } else { var sp=sideSpot(c,40,130); if(!sp) return false; var rc=roadCell(sp,3); j.ids=spawnWreck(new V3(rc.vx*VS+1,(c.h+1)*VH,rc.vz*VS+1),Math.random()*6.28); }
      j.tgt=idsCenter(j.ids); j.depot=poi(c,'depot'); setBeacon(j.tgt,0xff8a1e,'\uD83D\uDE97 事故車'); j.lim=300; return true; },
    tick:function(j){ var p=PP(), gone=j.ids.every(function(id){ return !pieces.has(id); });
      if(!gone){ j.stage=0; j.msg='開拖吊車到事故車前方，按 \uD83D\uDD17 拖吊'; setAct(null); if(j.lastSt!==0){ j.lastSt=0; setBeacon(j.tgt,0xff8a1e,'\uD83D\uDE97 事故車'); } return; }
      if(veh&&veh.towed){ if(j.lastSt!==1){ j.lastSt=1; setBeacon(j.depot,0x4cd2ff,'\uD83D\uDD27 修車廠'); } j.msg='拖到修車廠'; if(dist2(j.depot,p.x,p.z)<18&&curSpeed()<2) setAct('✅ 交車',function(){ towRelease(); setTimeout(function(){ pieces.forEach(function(q){ if(q.ex&&q.ex.mw&&dist2(q,j.depot.x,j.depot.z)<26) removePiece(q.id,true); }); changed(); },200); endJob(true,'',1.0+Math.max(0,(200-j.t)/400)-j.crash*0.1); }); else setAct(null); }
      else { j.msg='殘骸被移動了，請用拖吊車吊著送到修車廠'; setAct(null); } } },
  tlfix:{start:function(j){ var p=PP(), best=null, bd=1e9; pieces.forEach(function(q){ if(q.t==='TLIGHT'&&!(q.ex&&q.ex.flash)){ var d=dist2(q,p.x,p.z); if(d>30&&d<250&&d<bd){ bd=d; best=q; } } }); if(!best) return false; tlSetFlash(best,true); j.tl=best.id; j.tlSet=1; j.tgt=new V3(best.x+0.5,best.y*PH,best.z+0.5); setBeacon(j.tgt,0xffd21a,'\uD83D\uDEA6 號誌故障'); j.lim=220; j.rep=0; toast('\uD83D\uDEA6 有個路口的紅綠燈故障，一直閃黃燈！'); return true; },
    tick:function(j,dt){ var p=PP(), d=dist2(j.tgt,p.x,p.z), tp=pieces.get(j.tl); if(!tp){ endJob(false,'號誌不見了'); return; } j.msg=j.fixing?'搶修中 '+Math.round(j.rep/3*100)+'%':'到故障號誌旁搶修';
      if(j.fixing){ if(d>12){ j.fixing=false; } else { j.rep+=dt; if(j.rep>=3){ j.tlSet=0; tlSetFlash(tp,false); endJob(true,'\uD83D\uDEA6 號誌恢復正常',1.0+Math.max(0,(120-j.t)/240)); } } setAct(null); return; } if(d<10) setAct('\uD83D\uDD27 搶修號誌',function(){ j.fixing=true; snd('place'); }); else setAct(null); } },
  pothole:{start:function(j){ return potholes(j,j.tk==='resurface'?4:1); }, tick:potTick },
  resurface:{start:function(j){ return potholes(j,4); }, tick:potTick },
  newroad:{start:function(j){ var z=findZone(4,14,30,90); if(!z) return false; j.z=z; j.meshes=[zoneMesh(z)]; j.tgt=new V3(z.cx,z.y,z.cz); setBeacon(j.tgt,0xffd21a,'\uD83D\uDEE3\uFE0F 新路工地'); j.lim=600; return true; },
    tick:function(j){ var z=j.z, tot=0, good=0; zoneCells(z,function(x,zz){ tot++; var y=surfaceY(x,zz); if(ROADV[getVoxel(x,y,zz)]) good++; }); var r=good/tot; j.msg='柏油 '+Math.round(r*100)+'% / 80%'; setAct(null); if(r>=0.8) endJob(true,'',1.0+Math.max(0,(400-j.t)/800)); } },
  foundation:{start:function(j){ var z=findZone(6,6,24,80); if(!z) return false; j.z=z; j.meshes=[zoneMesh(z)]; j.tgt=new V3(z.cx,z.y,z.cz); setBeacon(j.tgt,0xffd21a,'\uD83C\uDFD7\uFE0F 地基工地'); j.lim=600; return true; },
    tick:function(j){ var z=j.z, tot=0, good=0; zoneCells(z,function(x,zz){ tot++; var t=getVoxel(x,z.vy+1,zz), t2=getVoxel(x,z.vy,zz); if(t===43||t===42||t2===43||t2===42) good++; }); var r=good/tot; j.msg='混凝土 '+Math.round(r*100)+'% / 80%'; setAct(null); if(r>=0.8) endJob(true,'',1.0+Math.max(0,(400-j.t)/800)); } },
  house:{start:function(j){ var z=findZone(8,8,24,80); if(!z) return false; j.z=z; j.meshes=[zoneMesh(z)]; j.tgt=new V3(z.cx,z.y,z.cz); setBeacon(j.tgt,0xffd21a,'\uD83C\uDFE0 建地'); j.lim=1200; j.chk=0; return true; },
    tick:function(j,dt){ j.chk-=dt; if(j.chk>0) return; j.chk=1; var z=j.z, n=0; zoneCells(z,function(x,zz){ for(var y=z.vy+1;y<z.vy+14&&y<WH;y++) if(getVoxel(x,y,zz)) n++; }); pieces.forEach(function(p){ if(inZone(z,p.x+0.5,p.z+0.5)&&p.y*PH>=z.y-0.2){ var d=DEF[p.t]; n+=Math.max(1,Math.round(d.w*d.d*d.h/24)); } }); j.n=n; j.msg='房子 '+n+' 格（至少 80）';
      if(n>=80) setAct('✅ 完工驗收（'+n+' 格）',function(){ endJob(true,'',Math.min(1.5,0.7+n/200)); }); else setAct(null); } },
  level:{start:function(j){ var z=findZone(5,5,24,80); if(!z) return false; zoneCells(z,function(x,zz){ var h=1+((Math.abs(x*7+zz*3))%2); for(var y=1;y<=h;y++) setVoxel(x,z.vy+y,zz,2); }); flushUrgent(); j.z=z; j.meshes=[zoneMesh(z)]; j.tgt=new V3(z.cx,z.y,z.cz); setBeacon(j.tgt,0xffd21a,'\uD83D\uDE9C 整地工地'); j.lim=600; return true; },
    tick:function(j){ var z=j.z, n=0; zoneCells(z,function(x,zz){ for(var y=z.vy+1;y<z.vy+6;y++){ var t=getVoxel(x,y,zz); if(t&&t!==6&&t!==5) n++; } }); pieces.forEach(function(p){ if(p.t==='DIRTPILE'&&inZone(z,p.x+1,p.z+1)) n++; }); j.msg='剩下 '+n+' 塊土'; setAct(null); if(n===0) endJob(true,'',1.0+Math.max(0,(400-j.t)/800)); } },
  fare:{start:function(j){ var c=cityNear(); j.c=c; var sp=sideSpot(c,30,120); if(!sp) return false; var v=addVill(['shop','teacher','doctor','chef','postman','worker'][Math.floor(Math.random()*6)],sp.p.x,sp.p.y,sp.p.z,{keep:true}); v.hold=true; v.noTalk=true; j.vills=[v]; j.pax=v; villSay(v,'\uD83D\uDE4B 計程車！'); j.tgt=sp.p; setBeacon(sp.p,0xf7cf2f,'\uD83D\uDE4B 乘客'); j.lim=180; return true; },
    tick:function(j){ var p=PP(); if(j.stage===0){ j.msg='開車去接乘客'; if(S.driving&&dist2(j.tgt,p.x,p.z)<9){ if(curSpeed()<2) setAct('\uD83D\uDE95 請上車',function(){ var who=j.pax.name; removeVill(j.pax); var c=j.c, dest=null, far=j.tk==='rush'?[120,320]:[100,360]; for(var k=0;k<10&&!dest;k++){ var sp=sideSpot(c,far[0],far[1]); if(sp) dest=sp.p; } if(!dest){ var L=nearestTowns(p.x,p.z,2)[1]; dest=L?poi(L.c,'freight'):poi(c,'depot'); }
            j.stage=1; j.dest=dest; j.tgt=dest; j.dd=dist2(dest,p.x,p.z); j.lim=j.t+(j.tk==='rush'?j.dd/9+20:j.dd/5+60); setBeacon(dest,0xf7cf2f,'\uD83C\uDFC1 目的地'); j.crash=0; toast('\uD83D\uDE95 '+who+'：麻煩到這裡，謝謝！'+(j.tk==='rush'?'我趕時間！':'')); }); else setAct('先停車'); } else setAct(S.driving?null:'開車去接客人'); return; }
      j.msg='送乘客到目的地'+(j.crash?'（碰撞 '+j.crash+' 次）':''); if(dist2(j.tgt,p.x,p.z)<11){ if(curSpeed()<1.5) setAct('\uD83D\uDCB5 收費',function(){ var q=1.25-j.crash*(j.tk==='rush'?0.3:0.15); addVill('shop',j.tgt.x,j.tgt.y,j.tgt.z); endJob(true,'跳表 '+fmtB(j.dd*0.6),q,j.dd*0.6); }); else setAct('先停車'); } else setAct(null); } },
  route:{start:function(j){ var c=cityNear(); j.c=c; j.stops=[]; var last=PP(); for(var k=0;k<40&&j.stops.length<4;k++){ var sp=sideSpot(c,20,9999); if(!sp) continue; var d=dist2(sp.p,last.x,last.z); if(d<60||d>170) continue; j.stops.push(sp.p); last=sp.p; } if(j.stops.length<4) return false; j.si=0; j.wait=0; j.tgt=j.stops[0]; setBeacon(j.tgt,0x23b14d,'\uD83D\uDE8F 站牌 1'); j.lim=420; return true; },
    tick:function(j,dt){ var p=PP(); j.msg='第 '+(j.si+1)+'/4 站'+(j.wait>0?'　上下客 '+j.wait.toFixed(1)+'/2':''); setAct(null); if(!S.driving){ j.msg+='（要開車）'; return; }
      if(dist2(j.tgt,p.x,p.z)<10&&curSpeed()<1){ j.wait+=dt; if(j.wait>=2){ j.wait=0; j.si++; snd('pick'); toast('\uD83D\uDE8F 到站，'+(1+Math.floor(Math.random()*5))+' 位乘客上下車'); if(j.si>=4){ endJob(true,'',1.25-j.crash*0.15-(j.t>300?0.2:0)); return; } j.tgt=j.stops[j.si]; setBeacon(j.tgt,0x23b14d,'\uD83D\uDE8F 站牌 '+(j.si+1)); } } else j.wait=Math.max(0,j.wait-dt); } },
  freight:{start:function(j){ var c=cityNear(), p=PP(); j.pick=c?poi(c,'freight'):null; if(!j.pick){ var z=findZone(3,3,30,90); if(!z) return false; j.pick=new V3(z.cx,z.y,z.cz); }
      var L=nearestTowns(p.x,p.z,3), dest=null; L.forEach(function(e){ if(!dest&&e.d*VS>350&&e.d*VS<1800&&(!c||e.c!==c)) dest=poi(e.c,'freight'); }); if(!dest){ var z2=findZone(3,3,250,420); if(!z2) return false; dest=new V3(z2.cx,z2.y,z2.cz); } j.dest=dest; j.tgt=j.pick; setBeacon(j.pick,0xa66bff,'\uD83D\uDCE6 貨運站'); j.lim=200; j.wait=0; return true; },
    tick:function(j,dt){ var p=PP(); setAct(null); if(!S.driving){ j.msg='開貨車出發'; return; }
      if(j.stage===0){ j.msg='到貨運站裝貨'+(j.wait>0?' '+j.wait.toFixed(1)+'/2':''); if(dist2(j.pick,p.x,p.z)<12&&curSpeed()<1){ j.wait+=dt; if(j.wait>=2){ j.stage=1; j.wait=0; j.crash=0; j.tgt=j.dest; j.dd=dist2(j.dest,p.x,p.z); j.lim=j.t+j.dd/6+90; setBeacon(j.dest,0xa66bff,'\uD83C\uDFC1 收貨點'); toast('\uD83D\uDCE6 裝貨完成！'+(j.tk==='hazmat'?'⚠\uFE0F 載的是油料，小心駕駛！':'送到 '+Math.round(j.dd/2)+' 公尺外')); } } return; }
      j.msg='送貨中'+(j.crash?'（碰撞 '+j.crash+' 次）':''); if(dist2(j.dest,p.x,p.z)<13&&curSpeed()<1){ j.wait+=dt; if(j.wait>=2) endJob(true,'運費 '+fmtB(j.dd*0.45),1.3-j.crash*0.15,j.dd*0.45*(j.tk==='hazmat'?1.4:1)); } } },
  rush:{start:function(j){ return JG.fare.start(j); }, tick:function(j,dt){ JG.fare.tick(j,dt); } },
  chase:{start:function(j){ return JG.speed.start(j); }, tick:function(j,dt){ JG.speed.tick(j,dt); } },
  hazmat:{start:function(j){ return JG.freight.start(j); }, tick:function(j,dt){ JG.freight.tick(j,dt); } },
  plow:{start:function(j){ var z=findZone(5,5,20,80); if(!z) return false; j.z=z; j.meshes=[zoneMesh(z)]; j.tgt=new V3(z.cx,z.y,z.cz); setBeacon(j.tgt,0x8bc34a,'\uD83C\uDF3E 農地'); j.lim=480; return true; },
    tick:function(j){ var z=j.z, tot=0, good=0; zoneCells(z,function(x,zz){ tot++; var y=surfaceY(x,zz); if(getVoxel(x,y,zz)===37) good++; }); var r=good/tot; j.msg='耕地 '+Math.round(r*100)+'% / 80%（沙盒無限建造模式可用方塊「耕地」）'; setAct(null); if(r>=0.8) endJob(true,'',1.0+Math.max(0,(300-j.t)/600)); } },
  plant:{start:function(j){ return JG.plow.start(j); },
    tick:function(j){ var z=j.z, n=0; pieces.forEach(function(p){ if(DEF[p.t].crop&&inZone(z,p.x+1,p.z+1)) n++; }); j.msg='作物 '+n+'/8（自然分類的小麥、胡蘿蔔）'; setAct(null); if(n>=8) endJob(true,'',1.0+Math.max(0,(300-j.t)/600)); } },
  ore:{start:function(j){ j.cnt=0; j.lim=600; j.tgt=null; toast('⛏\uFE0F 往地下挖，石頭裡有黑點（煤）、橘點（鐵）、黃點（金）、紫色（水晶）'); return true; },
    tick:function(j){ j.msg='礦石 '+j.cnt+'/6'; setAct(null); if(j.cnt>=6) endJob(true,'',1.0+Math.max(0,(400-j.t)/800)); } },
  blast:{start:function(j){ var z=findZone(4,4,24,80); if(!z) return false; zoneCells(z,function(x,zz){ var h=1+((Math.abs(x*5+zz*11))%3); for(var y=1;y<=h;y++) setVoxel(x,z.vy+y,zz,(x+zz+y)%3?3:8); }); flushUrgent(); j.z=z; j.meshes=[zoneMesh(z)]; j.tgt=new V3(z.cx,z.y,z.cz); setBeacon(j.tgt,0xff8a1e,'\uD83E\uDEA8 落石'); j.lim=480; return true; },
    tick:function(j){ var z=j.z, n=0; zoneCells(z,function(x,zz){ for(var y=z.vy+1;y<z.vy+6;y++){ var t=getVoxel(x,y,zz); if(t===3||t===8) n++; } }); j.msg='剩下 '+n+' 塊落石'; setAct(null); if(n===0) endJob(true,'',1.0+Math.max(0,(300-j.t)/600)); } },
  stall:{start:function(j){ j.lim=400; j.stage=0; j.tgt=null; return true; },
    tick:function(j,dt){ var p=PP(), m=null; pieces.forEach(function(q){ if(q.t==='MERCHANT'&&dist2(q,p.x,p.z)<26) m=q; });
      if(j.stage===0){ j.msg=m?'在攤位旁開始營業':'先擺一個攤位'; if(S.driving){ setAct(null); return; }
        if(!m) setAct('\uD83C\uDFEA 擺攤（'+fmtB(200)+'）',function(){ if(CAR.money<200){ toast('積木幣不夠'); return; } var b=misBase(), x=Math.round(b.p.x+b.D[0]*6-2), z=Math.round(b.p.z+b.D[1]*6-2), y=Math.round(groundAt(x+2,z+2,b.p.y+6)/PH); if(addPiece({t:'MERCHANT',x:x,y:y,z:z,r:(b.k+2)%4,c:9,m:2,txt:SHIFT?'積木小舖':'積木商店'})){ CAR.money-=200; carSave(); carHud(); changed(); toast('\uD83C\uDFEA 攤位擺好了！'); } else toast('這裡放不下，換個平坦的地方'); });
        else setAct('\uD83D\uDCB0 開始營業',function(){ choice('\uD83C\uDFF7\uFE0F 今天的價格','價格越低客人越多，價格越高每單賺越多。進貨成本約定價的一半。',[{l:'\uD83D\uDE0A 便宜',s:'客人多、利潤薄',fn:function(){ stallGo(j,m,0.8); }},{l:'\uD83D\uDE42 一般',s:'剛剛好',fn:function(){ stallGo(j,m,1.0); }},{l:'\uD83D\uDE0E 高價',s:'客人少、利潤厚',fn:function(){ stallGo(j,m,1.35); }}]); }); return; }
      setAct(null); j.left-=dt; j.msg='營業中 '+Math.ceil(j.left)+' 秒　客人 '+j.cust+'　營收 '+fmtB(j.rev); j.spawnT-=dt;
      if(j.spawnT<=0&&j.left>8){ j.spawnT=(2.6*j.pf)/(1+(cityNear()?0.6:0))*(0.7+Math.random()*0.6); var a=Math.random()*6.28, sx=j.m.x+2+Math.cos(a)*22, sz=j.m.z+2+Math.sin(a)*22, v=addVill(['teacher','postman','doctor','worker','chef','police'][Math.floor(Math.random()*6)],sx,groundAt(sx,sz,j.m.y*PH+8),sz); if(v){ v.noTalk=true; v.goto=[j.m.x+2,j.m.z+4.5]; v.onArrive=function(vv){ var amt=Math.round((6+Math.random()*10)*j.pf); j.rev+=amt; j.cust++; villSay(vv,'\uD83D\uDCB0 '+fmtB(amt)+' 謝謝老闆！'); snd('pick'); vv.goto=[vv.x+Math.cos(a)*30,vv.z+Math.sin(a)*30]; vv.onArrive=function(w){ removeVill(w); }; }; } }
      if(j.left<=0){ var cost=j.rev*0.5/j.pf, profit=Math.round(j.rev-cost-30); endJob(true,'客人 '+j.cust+' 位，扣掉進貨與攤位費淨賺 '+fmtB(profit),Math.min(1.5,0.6+j.cust/12),profit); } } },
  delivery:{start:function(j){ var c=cityNear(); j.c=c; var a=sideSpot(c,30,120); if(!a) return false; j.pick=a.p; j.tgt=a.p; setBeacon(a.p,0xff8a1e,'\uD83C\uDF71 餐廳'); j.lim=200; return true; },
    tick:function(j){ var p=PP(); setAct(null); if(j.stage===0){ j.msg='到餐廳取餐'; if(dist2(j.pick,p.x,p.z)<9&&curSpeed()<1.5) setAct('\uD83C\uDF71 取餐',function(){ var sp=null; for(var k=0;k<10&&!sp;k++) sp=sideSpot(j.c,90,260); if(!sp){ endJob(false,'找不到客人地址'); return; } j.stage=1; j.dest=sp.p; j.tgt=sp.p; j.dd=dist2(sp.p,p.x,p.z); j.lim=j.t+j.dd/5+45; var v=addVill('teacher',sp.p.x,sp.p.y,sp.p.z,{keep:true}); v.hold=true; v.noTalk=true; j.vills=[v]; setBeacon(sp.p,0xff8a1e,'\uD83C\uDFE0 客人'); toast('\uD83C\uDF71 餐點熱騰騰，趁熱送達！'); }); return; }
      j.msg='送餐中'; if(dist2(j.dest,p.x,p.z)<9&&curSpeed()<1.5) setAct('\uD83D\uDECE\uFE0F 送達',function(){ var tip=Math.round(20+Math.max(0,j.lim-j.t)); endJob(true,'小費 '+fmtB(tip),1.2-j.crash*0.15,tip); }); } }
};
function fireTick(j,dt){ var p=PP(), n=firesNear(j.tgt,16); if(!j.arr&&dist2(j.tgt,p.x,p.z)<30){ j.arr=j.t; } j.msg=(j.arr?'火點 '+n:'趕往火場')+(j.trap&&!j.saved?'　受困民眾待救':''); if(j.t<2) return;
  if(j.trap&&!j.saved){ if(n===0&&dist2(j.trap,p.x,p.z)<8) setAct('\uD83E\uDDD1\u200D\uD83D\uDE92 救出受困民眾',function(){ j.saved=1; villSay(j.trap,'得救了！謝謝消防員！'); j.trap.hold=false; j.trap.noTalk=false; j.trap.keep=false; j.vills=[]; }); else setAct(null); if(!(n===0&&j.saved)) return; }
  setAct(null); if(n===0&&j.arr!==undefined){ var q=1.0+Math.max(0,(60-j.arr)/120)+Math.max(0,(120-(j.t-j.arr))/240); endJob(true,'',q); } }
function potholes(j,n){ var c=j.cs?anyCity():cityNear(); j.c=c; if(!c) return false; if(j.cs){ var hx=Math.floor(j.cs.pos.x/VS), hz=Math.floor(j.cs.pos.z/VS); if(ROADV[getVoxel(hx,c.h,hz)]){ setVoxel(hx,c.h,hz,0); flushUrgent(); j.holes=[[hx,c.h,hz]]; j.tgt=new V3(hx*VS+1,c.h*VH,hz*VS+1); setBeacon(j.tgt,0xff8a1e,'\uD83D\uDD73\uFE0F 坑洞'); j.lim=240; return true; } } var sp=null; for(var k=0;k<20;k++){ sp=sideSpot(c,40,140); if(sp&&sp.t>=3&&sp.t<=12-(n>1?3:0)) break; } if(!sp) return false; j.holes=[];
  for(var i=0;i<n;i++){ var rc=roadCell(sp,2+(i%2)*3), vx=rc.vx, vz=rc.vz; if(sp.s<2) vz+=i*2; else vx+=i*2; var t=getVoxel(vx,c.h,vz); if(!ROADV[t]) continue; setVoxel(vx,c.h,vz,0); j.holes.push([vx,c.h,vz]); } flushUrgent(); if(!j.holes.length) return false;
  j.tgt=new V3(j.holes[0][0]*VS+1,(c.h)*VH,j.holes[0][2]*VS+1); setBeacon(j.tgt,0xff8a1e,'\uD83D\uDD73\uFE0F 坑洞'); j.lim=n>1?420:240; return true; }
function potTick(j){ var p=PP(), left=j.holes.filter(function(h){ return !ROADV[getVoxel(h[0],h[1],h[2])]; }), cones=conesNear(j.tgt,18); j.msg='坑洞 '+(j.holes.length-left.length)+'/'+j.holes.length+'　三角錐 '+cones;
  if(!left.length){ endJob(true,cones>=2?'安全措施確實 +加分':'',1.0+(cones>=2?0.3:0)+Math.max(0,(200-j.t)/400)); return; }
  var h=left[0], hp=new V3(h[0]*VS+1,h[1]*VH,h[2]*VS+1); if(dist2(hp,p.x,p.z)<7&&!S.driving) setAct('\uD83E\uDEA3 填補瀝青',function(){ if(cones<2) conduct(-3,'沒有先擺三角錐就施工'); setVoxel(h[0],h[1],h[2],38); flushUrgent(); snd('place'); puff(hp.x,hp.y+2,hp.z,0x333333,0.6,2); }); else setAct(S.driving&&dist2(hp,p.x,p.z)<12?'下車填補坑洞':null); }
function stallGo(j,m,pf){ j.stage=1; j.m=m; j.pf=pf; j.left=90; j.rev=0; j.cust=0; j.spawnT=1; CAR.money-=30; carSave(); carHud(); toast('\uD83C\uDFEA 開始營業！（攤位費 '+fmtB(30)+'）'); }
/* ---- 案件總線：事故 → 封路 → 送醫 → 拖吊 → 修路；玩家沒做的階段由 NPC 補上 ---- */
var CASE_ST=[['police','cordon','\uD83D\uDC6E 封鎖現場'],['medic','crashaid','\uD83D\uDE91 傷患送醫'],['tow','clearwreck','\uD83D\uDD27 拖吊清場'],['road','pothole','\uD83D\uDEA7 路面修復']];
function caseNew(pos,from,quiet){ var cs={id:Date.now()+Math.random(),pos:pos.clone?pos.clone():new V3(pos.x,pos.y,pos.z),st:from||0,npc:50+Math.random()*30,pl:0,taken:false}; if(cs.st>=CASE_ST.length) return; CASES.push(cs); if(!quiet&&SHIFT&&CASE_ST[cs.st][0]===SHIFT.id) toast('\uD83D\uDCFB 無線電：有新的'+CASE_ST[cs.st][2]+'案件，打開 \uD83D\uDCCB 接案'); carHud(); }
function caseAdvance(cs,byPlayer){ if(byPlayer) cs.pl++; cs.taken=false; cs.st++; cs.npc=45+Math.random()*30; if(cs.st>=CASE_ST.length){ CASES.splice(CASES.indexOf(cs),1); if(cs.pl) toast('\uD83D\uDCC1 案件結案！你參與了 '+cs.pl+' 個階段'); return; } if(SHIFT&&CASE_ST[cs.st][0]===SHIFT.id) toast('\uD83D\uDCFB 無線電：'+CASE_ST[cs.st][2]+'需要支援！打開 \uD83D\uDCCB 接案'); }
function caseTick(dt){ for(var i=CASES.length-1;i>=0;i--){ var cs=CASES[i]; if(cs.taken) continue; cs.npc-=dt; if(cs.npc>0) continue; var st=CASE_ST[cs.st];
    if(st[0]==='tow'){ var n=0; pieces.forEach(function(p){ if(p.ex&&p.ex.mw&&dist2(p,cs.pos.x,cs.pos.z)<14){ puff(p.x,p.y*PH+1,p.z,0x888888,0.5,2); removePiece(p.id,true); n++; } }); if(n) changed(); }
    var P=PP(); if(dist2(cs.pos,P.x,P.z)<200) toast('NPC '+st[2]+'完成'); caseAdvance(cs,false); } }
var _lastAcc=null; function caseWatch(){ if(typeof accidentAt!=='undefined'&&accidentAt&&accidentAt!==_lastAcc){ _lastAcc=accidentAt; caseNew(accidentAt,0); } }
/* ---- 每日任務 ---- */
function today(){ var d=new Date(); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); }
function dailyGet(){ if(!CAR.daily||CAR.daily.d!==today()) CAR.daily={d:today(),L:[{k:'jobs',n:3,p:0,r:300,c:0,t:'完成 3 件任何工作'},{k:'star3',n:1,p:0,r:400,c:0,t:'以三星完成 1 件工作'},{k:'careers',n:2,p:0,r:500,c:0,set:[],t:'做過 2 種不同職業的工作'}]}; return CAR.daily; }
function dailyProg(k,v){ var D=dailyGet(); D.L.forEach(function(q){ if(q.k!==k||q.c) return; if(k==='careers'){ if(q.set.indexOf(v)<0) q.set.push(v); q.p=q.set.length; } else q.p+=v; if(q.p>=q.n&&!q.done){ q.done=1; toast('\uD83D\uDCC5 每日任務達成：'+q.t+'（到 \uD83D\uDCBC 領取 '+fmtB(q.r)+'）'); } }); }
/* ---- 叫出工作車 ---- */
function summonVeh(key){ if(S.driving){ toast('先下車'); return false; } var b=misBase(), R=[-b.D[1],b.D[0]], ok=false, offs=[[10,4],[-10,4],[10,-8],[-10,-8],[0,14],[0,-16],[16,0],[-16,0],[22,10],[-22,10],[0,26]];
  for(var i=0;i<offs.length&&!ok;i++){ var o=offs[i]; for(var k=0;k<4&&!ok;k++){ var kk=(b.k+k)%4; ok=spawnTpl(key,b.p.x+R[0]*o[0]+b.D[0]*o[1],b.p.z+R[1]*o[0]+b.D[1]*o[1],kk,b.p.y); } } if(ok){ toast('\uD83D\uDE97 '+(VNAME[key]||'工作車')+'已停在你旁邊'); changed(); closeCareer(); } else toast('旁邊放不下，換個空曠的地方'); return ok; }
/* ---- 職業面板 ---- */
var carTab='job';
function openCareer(tab){ if(tab) carTab=tab; closeMenu(); renderCareer(); $('.bkg-career').classList.add('open'); if(document.pointerLockElement) document.exitPointerLock(); }
function closeCareer(){ $('.bkg-career').classList.remove('open'); }
function renderCareer(){ var box=$('.bkg-carbody'); box.innerHTML=''; $('.bkg-carmoney').textContent='\uD83D\uDCB0 '+fmtB(CAR.money)+'　⭐ 聲望 '+CAR.rep;
  $$('.bkg-cartabs button').forEach(function(b){ b.classList.toggle('on',b.dataset.ct===carTab); });
  function card(html,fn,cls){ var b=document.createElement('button'); b.className='bkg-miscard'+(cls?' '+cls:''); b.innerHTML=html; if(fn) b.addEventListener('click',fn); box.appendChild(b); return b; }
  function note(t){ var p=document.createElement('p'); p.className='bkg-eqnote'; p.textContent=t; box.appendChild(p); }
  if(carTab==='job'){ note(SHIFT?'目前上班：'+CAREERS[SHIFT.id].e+' '+CAREERS[SHIFT.id].n+'　操守分 '+SHIFT.conduct+'　本班收入 '+fmtB(SHIFT.earned):'選一個職業上班，換上制服後就能接案賺積木幣。每個職業都能升到 Lv5 大師。');
    Object.keys(CAREERS).forEach(function(id){ var C=CAREERS[id], lv=jobLv(id), x=jobXP(id), nx=lv<5?LV_XP[lv]:LV_XP[4], pc=lv<5?Math.round((x-LV_XP[lv-1])/(nx-LV_XP[lv-1])*100):100, on=SHIFT&&SHIFT.id===id;
      card('<b>'+C.e+' '+C.n+'　'+LV_B[lv-1]+' Lv'+lv+' '+LV_N[lv-1]+(on?'　\uD83D\uDFE2 上班中':'')+'</b><span>工具：'+C.tool+'　經驗 '+x+(lv<5?' / '+nx:'')+'</span><i class="bkg-xpbar"><i style="width:'+pc+'%"></i></i><em>'+(on?'點一下下班':'點一下上班')+'</em>',function(){ if(on) endShift(); else startShift(id); renderCareer(); },on?'on':''); }); }
  else if(carTab==='task'){ if(!SHIFT){ note('還沒上班。先到「職業」選一個職業上班。'); return; } var C=CAREERS[SHIFT.id];
    if(JOB) card('<b>⏹\uFE0F 放棄目前工作：'+JOB.d.n+'</b><span>放棄會扣一點聲望</span>',function(){ endJob(false,'已放棄工作'); renderCareer(); });
    C.veh.forEach(function(k,i){ var own=i===0||CAR.own[k]; if(own) card('<b>\uD83D\uDE97 叫出'+(VNAME[k]||k)+'</b><span>'+(i===0?'公務車，免費使用':'你的車')+'</span>',function(){ summonVeh(k); }); });
    CASES.forEach(function(cs){ var st=CASE_ST[cs.st]; if(st[0]!==SHIFT.id||cs.taken) return; var P=PP(); card('<b>\uD83D\uDEA8 案件：'+st[2]+'</b><span>\uD83D\uDCCD '+Math.round(dist2(cs.pos,P.x,P.z)/2)+' 公尺　NPC 將在 '+Math.ceil(cs.npc)+' 秒後接手</span><em>連鎖案件，親自處理有額外獎金</em>',function(){ cs.taken=true; acceptJob(st[1],cs); if(!JOB) cs.taken=false; },'hot'); });
    C.tasks.forEach(function(tk){ var d=TK[tk], why=canDo(tk), lv=jobLv(SHIFT.id), est=Math.round(d.base*(1+0.1*(lv-1)));
      card('<b>'+(why?'\uD83D\uDD12 ':'\uD83D\uDCCB ')+d.n+'</b><span>'+d.d+'</span><em>'+(why?why:(d.base?'約 '+fmtB(est)+'　':'依營收　')+'+'+d.xp+' 經驗')+'</em>',function(){ acceptJob(tk); },why?'lock':''); }); }
  else if(carTab==='shop'){ note('車輛、證照、房產都是長期投資。房產可以讓每次工作的經驗值增加。');
    Object.keys(CAREERS).forEach(function(id){ CAREERS[id].veh.forEach(function(k,i){ if(i===0||CAR.own[k]) return; var lic=VLIC[k], pr=VPRICE[i]||1500; card('<b>'+CAREERS[id].e+' 購買'+(VNAME[k]||k)+'　'+fmtB(pr)+'</b><span>'+CAREERS[id].n+'的進階工作車'+(lic?'，需要'+LIC[lic].n:'')+'</span>',function(){ if(lic&&!CAR.lic[lic]){ toast('需要'+LIC[lic].n); return; } if(CAR.money<pr){ toast('積木幣不夠'); return; } CAR.money-=pr; CAR.own[k]=1; carSave(); toast('\uD83C\uDF89 買下'+(VNAME[k]||k)+'！到「接案」就能叫出來'); renderCareer(); }); }); });
    Object.keys(LIC).forEach(function(k){ var L=LIC[k]; card('<b>'+(CAR.lic[k]?'✅ ':'\uD83E\uDEAA ')+L.n+(CAR.lic[k]?'':'　'+fmtB(L.p))+'</b><span>'+L.d+'</span>',CAR.lic[k]?null:function(){ if(CAR.money<L.p){ toast('積木幣不夠'); return; } CAR.money-=L.p; CAR.lic[k]=1; carSave(); toast('\uD83E\uDEAA 取得'+L.n+'！'); renderCareer(); }); });
    HOUSES.forEach(function(h,i){ var own=CAR.house>i; card('<b>'+(own?'✅ ':'')+h[0]+(own?'':'　'+fmtB(h[1]))+'</b><span>工作經驗 +'+h[2]+'%</span>',own||CAR.house!==i?null:function(){ if(CAR.money<h[1]){ toast('積木幣不夠'); return; } CAR.money-=h[1]; CAR.house=i+1; carSave(); toast('\uD83C\uDFE0 恭喜入住'+h[0]+'！'); renderCareer(); },(!own&&CAR.house!==i)?'lock':''); }); }
  else if(carTab==='daily'){ var D=dailyGet(); note('每天 3 個任務，隔天自動更新。'); D.L.forEach(function(q){ card('<b>'+(q.c?'✅ ':q.done?'\uD83C\uDF81 ':'\uD83D\uDCC5 ')+q.t+'</b><span>進度 '+Math.min(q.p,q.n)+' / '+q.n+'</span><em>'+(q.c?'已領取':q.done?'點一下領取 '+fmtB(q.r):'獎勵 '+fmtB(q.r))+'</em>',q.done&&!q.c?function(){ q.c=1; CAR.money+=q.r; carSave(); snd('pick'); toast('\uD83C\uDF81 領到 '+fmtB(q.r)); renderCareer(); }:null); });
    note('累計完成 '+(CAR.stats.done||0)+' 件工作，三星 '+(CAR.stats.stars3||0)+' 次。'); }
  else if(carTab==='save'){ note('職業進度存在這台裝置的瀏覽器裡。Safari 7 天沒開會被清掉，記得定期複製存檔碼備份！');
    var ta=document.createElement('textarea'); ta.className='bkg-carcode'; ta.readOnly=true; ta.value='BKC1:'+btoa(unescape(encodeURIComponent(JSON.stringify(CAR)))); box.appendChild(ta);
    card('<b>\uD83D\uDCCB 複製存檔碼</b>',function(){ ta.select(); try{ navigator.clipboard.writeText(ta.value); }catch(e){ try{ document.execCommand('copy'); }catch(er){ bkgErr(er,'w_career'); } } toast('已複製職業存檔碼'); });
    card('<b>\uD83D\uDCE5 匯入存檔碼</b><span>會覆蓋目前的職業進度</span>',function(){ ask('貼上職業存檔碼：',function(v){ if(!v) return; try{ var s=String(v).trim(); if(s.indexOf('BKC1:')!==0) throw 0; var o=JSON.parse(decodeURIComponent(escape(atob(s.slice(5))))); if(o.v!==1) throw 0; CAR=o; ['jobs','lic','own','stats'].forEach(function(k){ if(!CAR[k]) CAR[k]={}; }); carSave(); carHud(); renderCareer(); toast('✅ 匯入成功'); }catch(e){ toast('存檔碼不正確'); } },''); }); }
}
$$('.bkg-cartabs button').forEach(function(b){ b.addEventListener('click',function(){ carTab=b.dataset.ct; renderCareer(); }); });
$('.bkg-carclose').addEventListener('click',closeCareer);
$('.bkg-carpill').addEventListener('click',function(e){ e.stopPropagation(); openCareer(SHIFT?'task':'job'); });
$('.bkg-jobact').addEventListener('click',function(e){ e.stopPropagation(); var f=jobActFn; if(f){ f(); } });
$('.bkg-jobabort').addEventListener('click',function(e){ e.stopPropagation(); ask('要放棄目前的工作嗎？',function(ok){ if(ok) endJob(false,'已放棄工作'); }); });
function carHud(){ var p=$('.bkg-carpill'); if(!p) return; var hot=SHIFT&&CASES.some(function(cs){ return CASE_ST[cs.st][0]===SHIFT.id&&!cs.taken; }); p.innerHTML=SHIFT?CAREERS[SHIFT.id].e+' Lv'+jobLv(SHIFT.id)+' · '+fmtB(CAR.money)+(hot?' <b>\uD83D\uDEA8</b>':''):'\uD83D\uDCBC 職業 · '+fmtB(CAR.money); }
/* ---- 消防水砲（水箱車） ---- */
var waterOn=false, waterT=0;
function vehHasTank(){ return veh&&veh.items.some(function(it){ return /^TTANK/.test(it.t); }); }
var _m2h0=mach2Hud; mach2Hud=function(B,H){ _m2h0(B,H); if(veh&&veh.cls==='land') B('\uD83C\uDD98 脫困','車子卡住時，移到最近的空曠處',function(){ vehUnstuck(); },null,'w2'); if(vehHasTank()) B(waterOn?'\uD83D\uDCA7 停止':'\uD83D\uDCA7 水砲','噴水滅火',function(){ waterOn=!waterOn; workHud(); },null,'w2'); };
function waterUpdate(dt){ if(!waterOn) return; if(!vehHasTank()){ waterOn=false; return; } waterT-=dt; if(waterT>0) return; waterT=0.12; var th=veh.yaw+veh.h0, fx=Math.sin(th), fz=Math.cos(th), L=(veh.bb.maxz-veh.bb.minz)/2+1, base=veh.pos;
  for(var k=0;k<5;k++){ var d=L+3+k*3, px=base.x+fx*d, pz=base.z+fz*d, py=base.y+veh.bb.H+1-k*0.9; puff(px+(Math.random()-.5),py,pz+(Math.random()-.5),0xbfe3ff,0.35,1.2); if(k>=2) extinguishAt(px,py-1,pz,4.5); } }
/* ---- 碰撞、採礦、修車費用的掛勾 ---- */
var _crash0=crash; crash=function(rel){ if(JOB&&rel>4){ JOB.crash++; if(JOB.cur) JOB.stab=Math.max(0,JOB.stab-rel*2.2); if(JOB.tk==='hazmat'&&JOB.stage===1&&rel>9&&veh){ igniteAt(veh.pos.x,veh.pos.y+1,veh.pos.z,4,1); setTimeout(function(){ endJob(false,'危險品外洩起火！快叫消防員'); conduct(-20,'危險品事故'); },50); } } if(SHIFT&&rel>7) conduct(-4,'駕駛碰撞'); return _crash0.apply(this,arguments); };
var ORE={9:1,10:1,11:1,15:1};
var _sv0=setVoxel; setVoxel=function(vx,vy,vz,t){ if(JOB&&JOB.tk==='ore'&&!t){ var o=getVoxel(vx,vy,vz); if(ORE[o]) JOB.cnt++; } return _sv0.apply(this,arguments); };
var _rv0=repairVehicle; repairVehicle=function(){ if(SHIFT&&veh&&S.mode!=='survival'){ var cost=Math.round((100-(veh.hp||100))*4+veh.items.filter(function(it){ return it.ex&&(it.ex.dent||it.ex.gb); }).length*25); if(cost>0){ if(CAR.money<cost){ toast('修理費 '+fmtB(cost)+'，積木幣不夠'); return; } CAR.money-=cost; carSave(); carHud(); toast('\uD83E\uDDFE 修理費 '+fmtB(cost)); } } return _rv0.apply(this,arguments); };
/* ---- 每格更新 ---- */
var carT=0;
function careerUpdate(dt){ if(!started) return; waterUpdate(dt); caseWatch(); caseTick(dt); carT-=dt; if(carT<=0){ carT=0.5; carHud(); }
  var j=JOB; if(!j){ return; } j.t+=dt; if(j.t>j.lim){ endJob(false,'時間到了'); return; } if(bcn){ bcn.ring.rotation.z+=dt*2; bcn.ring.scale.setScalar(1+Math.sin(clock*4)*0.12); }
  try{ JG[j.tk].tick(j,dt); }catch(e){ console.error(e); endJob(false,'發生錯誤，工作取消'); return; } if(JOB) jobHud(); }
setTimeout(carHud,0);

/* ================= 槍械、瞄準、NPC 受傷（部位傷害、流血、掉落）、警察反擊 ================= */
var GUNS=[
  {id:'pistol',n:'手槍',ico:'\uD83D\uDD2B',cd:0.22,dmg:8,spread:0.014,pel:1,range:160,rec:0.012,item:'pistol'},
  {id:'smg',n:'衝鋒槍',ico:'\uD83D\uDD2B',cd:0.075,dmg:5,spread:0.04,pel:1,range:120,rec:0.008,item:'smg'},
  {id:'rifle',n:'步槍',ico:'\uD83E\uDE96',cd:0.12,dmg:11,spread:0.016,pel:1,range:220,rec:0.014,item:'rifle'},
  {id:'shotgun',n:'散彈槍',ico:'\uD83D\uDCA5',cd:0.8,dmg:6,spread:0.085,pel:8,range:60,rec:0.05,item:'shotgun'},
  {id:'sniper',n:'狙擊槍',ico:'\uD83C\uDFAF',cd:1.3,dmg:48,spread:0.002,pel:1,range:400,rec:0.06,item:'sniper',zoom:5}
];
IT('smg','衝鋒槍',{stack:1,weapon:'pistol'}); IT('rifle','步槍',{stack:1,weapon:'pistol'}); IT('shotgun','散彈槍',{stack:1,weapon:'pistol'}); IT('sniper','狙擊槍',{stack:1,weapon:'pistol'});
RECIPES.push(R_('smg',1,[['iron',6],['powder',1]],18,'武器'),R_('rifle',1,[['iron',8],['b7',2]],18,'武器'),R_('shotgun',1,[['iron',7],['b7',3]],18,'武器'),R_('sniper',1,[['iron',10],['crystal',1],['b13',1]],18,'武器'));
S.gun='pistol'; S.aim=false; S.blood=true; try{ var _bl=localStorage.getItem(LS+'blood'); if(_bl!==null) S.blood=_bl==='1'; }catch(e){ bkgErr(e,'w_combat'); }
var aimFovK=1;
function curGun(){ return GUNS.find(function(g){ return g.id===S.gun; })||GUNS[0]; }
function gunOwned(g){ return S.mode!=='survival'||countItem(g.item)>0; }
function cycleGun(){ var i=GUNS.indexOf(curGun()); for(var k=1;k<=GUNS.length;k++){ var g=GUNS[(i+k)%GUNS.length]; if(gunOwned(g)){ S.gun=g.id; break; } } var g2=curGun(); var w=WEAP.find(function(q){ return q.id==='pistol'; }); if(w){ w.n=g2.n; w.ico=g2.ico; w.cd=g2.cd; w.item=g2.item; } renderWeap(); gunHud(); toast(g2.ico+' 換成'+g2.n+(g2.zoom?'（按 \uD83D\uDD2D 開鏡）':'')); snd('tick'); }
function gunHud(){ var gb=$('.bkg-gunbtn'), ab=$('.bkg-aimbtn'), on=S.walking&&!S.driving&&S.weapon==='pistol'; if(gb){ gb.style.display=on?'block':'none'; gb.textContent='\uD83D\uDD01 '+curGun().n; } if(ab){ ab.style.display=on?'block':'none'; ab.classList.toggle('on',S.aim); } if(!on&&S.aim) setAim(false); }
function setAim(on){ S.aim=!!on; root.classList.toggle('bkg-aiming',S.aim); root.classList.toggle('bkg-scoped',S.aim&&!!curGun().zoom); aimFovK=S.aim?(curGun().zoom?1/curGun().zoom:0.62):1; if(S.aim&&!fpActive()){ cam._r0=cam._r0||cam.radius; cam.radius=Math.min(cam.radius,8); } else if(!S.aim&&cam._r0){ cam.radius=cam._r0; cam._r0=0; } gunHud(); }
$('.bkg-gunbtn').addEventListener('pointerdown',function(e){ e.preventDefault(); e.stopPropagation(); cycleGun(); });
$('.bkg-aimbtn').addEventListener('pointerdown',function(e){ e.preventDefault(); e.stopPropagation(); setAim(!S.aim); snd('tick'); });
/* 射線：同時檢查方塊、積木、動物、怪物、村民（含被打中的身體部位） */
function hitFrom2(o,d,maxT){ ray.ray.origin.copy(o); ray.ray.direction.copy(d); var best=null, vr=voxelRay(o,d,maxT);
  if(vr) best={point:o.clone().addScaledVector(d,vr.t),normal:new V3(vr.n[0],vr.n[1],vr.n[2]),voxel:[vr.vx,vr.vy,vr.vz],vtype:vr.type,dist:vr.t};
  var hs=ray.intersectObjects(pickables,false);
  for(var i=0;i<hs.length;i++){ var ob=hs[i].object; if(!hs[i].face||!ob.visible) continue; if(hs[i].distance>maxT) break; if(best&&best.dist<=hs[i].distance) break; var u=ob.userData; if(u.vid!==undefined){ var vv=villById(u.vid); if(!vv||vv.dead) continue; }
    best={point:hs[i].point,normal:hs[i].face.normal.clone().transformDirection(ob.matrixWorld),pid:u.pid,aid:u.aid,mid:u.mid,vid:u.vid,obj:ob,dist:hs[i].distance}; break; }
  return best; }
function villById(id){ for(var i=0;i<vills.length;i++) if(vills[i].id===id) return vills[i]; return null; }
function bodyPart(v,obj,pt){ var u=v.obj.userData, o=obj; while(o&&o!==v.obj){ if(o===u.armL||o===u.armR) return 'arm'; if(o===u.legL||o===u.legR) return 'leg'; o=o.parent; } var ry=pt.y-v.y; return ry>3.0?'head':ry<1.55?'leg':'torso'; }
var PARTM={head:2.5,torso:1,arm:0.5,leg:0.6}, PARTN={head:'頭部',torso:'身體',arm:'手臂',leg:'腿部'};
/* ---- 開火 ---- */
var _fw0=fireWeapon; fireWeapon=function(cx,cy){ if(S.weapon!=='pistol') return _fw0(cx,cy);
  if(!S.walking||S.driving||hero.dead||wcd>0) return false; var g=curGun(); if(!gunOwned(g)){ toast('還沒有'+g.n+'：在工作台合成（武器分類）'); return true; } if(S.mode==='survival'&&countItem('ammo')<=0){ toast('沒有子彈了'); selWeapon('none'); return true; }
  wcd=g.cd; var hp=hero.pos, hand=new V3(hp.x,hp.y+2.7,hp.z), tp;
  if(S.aim||cx===null){ var hc=hitAt(null,null,g.range); tp=hc?hc.point.clone():ray.ray.origin.clone().addScaledVector(ray.ray.direction,g.range); if(hc&&hc.point.distanceTo(hp)<3){ tp=ray.ray.origin.clone().addScaledVector(ray.ray.direction,40); } }
  else { var A0=aimPoint(cx,cy); tp=A0.pt; }
  var to=tp.clone().sub(hand); hero.yaw=Math.atan2(to.x,to.z); aimT=0.8; if(hero.obj) hero.obj.rotation.y=hero.yaw; var fwd=to.clone().normalize(), muzzle=hand.clone().addScaledVector(fwd,1.1).add(new V3(Math.cos(hero.yaw)*-0.5,0,Math.sin(hero.yaw)*0.5));
  if(S.mode==='survival'){ takeItem('ammo',1); renderWeap(); }
  var moving=Math.abs(hero.vx||0)+Math.abs(hero.vz||0)>1, spr=g.spread*(S.aim?0.5:1.6)*(moving?1.5:1);
  for(var k=0;k<g.pel;k++){ var d=fwd.clone().add(new V3((Math.random()-.5)*2*spr,(Math.random()-.5)*2*spr,(Math.random()-.5)*2*spr)).normalize(), h=hitFrom2(muzzle,d,g.range), end=h?h.point.clone():muzzle.clone().addScaledVector(d,g.range); tracer(muzzle,end); if(h) bulletHit(h,end,d,g.dmg,'player'); }
  shotSnd(); if(g.id==='sniper'||g.id==='shotgun') boomSnd(0.18); cam.phi=Math.max(0.15,cam.phi-g.rec*(S.aim?0.6:1)); return true; };
function bulletHit(h,end,dir,dmg,src){
  if(h.vid!==undefined){ var v=villById(h.vid); if(v) npcHit(v,dmg,bodyPart(v,h.obj,end),dir,end,src); return; }
  if(h.mid!==undefined){ var m=mobs.find(function(q){ return q.id===h.mid; }); if(m){ m.hp-=dmg; m.hurt=0.25; m.kx=dir.x*8; m.kz=dir.z*8; m.vy=3; spark(end,0x8a1010); if(m.hp<=0) killMob(m); } return; }
  if(h.aid!==undefined){ var an=animals.find(function(q){ return q.id===h.aid; }); if(an){ an.hp=(an.hp===undefined?ANIM_HP[an.kind]||6:an.hp)-dmg*0.8; an.flee=3; an.moving=true; bloodFx(end,dir,4); if(an.hp<=0){ if(S.mode==='survival') (ANIM_DROP[an.kind]||[]).forEach(function(q){ dropItem(q[0],q[1],an.x,an.y+0.8,an.z); }); removeAnimal(an.id); changed(); } } return; }
  if(h.pid!==undefined){ var p=pieces.get(h.pid); if(!p) return; var d=DEF[p.t]; spark(end); if(d.bomb){ igniteBomb(p,0.05); return; } if(Math.random()<0.08&&burnable(p)) ignitePiece(p);
    var small=d.w*d.d*d.h<=24||p.m===7||/^WIN|GLASS|BULB|LAMP|CONE|TCONE|FLOWER|VASE|BARREL|BOTTLE/.test(p.t); if(small&&(dmg>=6||Math.random()<0.5)){ var o=detachPiece(p); if(o){ pieceBody(o,p,dir.clone().multiplyScalar(6+dmg).add(new V3(0,4,0))); collapseNear(end.x,end.y,end.z,4); changed(); } } return; }
  if(h.voxel){ spark(end,0xcfc7b0); var t=h.vtype; if(t===13||t===6||t===44||t===45||t===46||(dmg>=40&&(t===7||t===20))){ setVoxel(h.voxel[0],h.voxel[1],h.voxel[2],0); flushUrgent(); for(var i=0;i<5;i++) puff(end.x,end.y,end.z,t===6?0x3f9b3a:0xcfeaff,0.25,1); snd('break'); } }
}
/* ---- 流血效果（可關閉） ---- */
var bloodGeo=new T.BoxGeometry(0.16,0.16,0.16), bloodMat=new T.MeshBasicMaterial({color:0x9a0f12}), bloodDrops=[], decals=[], decalGeo=new T.CircleGeometry(1,14); decalGeo.rotateX(-Math.PI/2);
function bloodFx(pt,dir,n){ if(!S.blood) return; n=Math.min(n,12); for(var i=0;i<n;i++){ if(bloodDrops.length>90) break; var m=new T.Mesh(bloodGeo,bloodMat); m.position.copy(pt); scene.add(m); bloodDrops.push({m:m,v:new V3(dir.x*3+(Math.random()-.5)*4,2+Math.random()*3,dir.z*3+(Math.random()-.5)*4),t:0}); } }
function bloodPool(x,z,y,r){ if(!S.blood) return; if(decals.length>40){ var o=decals.shift(); scene.remove(o.m); o.m.material.dispose(); } var m=new T.Mesh(decalGeo,new T.MeshBasicMaterial({color:0x7a0a0c,transparent:true,opacity:0.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})); m.position.set(x,y+0.06,z); m.scale.setScalar(r*0.3); m.renderOrder=1; scene.add(m); decals.push({m:m,t:0,r:r}); }
function bloodUpdate(dt){ for(var i=bloodDrops.length-1;i>=0;i--){ var d=bloodDrops[i]; d.t+=dt; d.v.y-=22*dt; d.m.position.addScaledVector(d.v,dt); var g=groundAt(d.m.position.x,d.m.position.z,d.m.position.y+0.5); if(d.m.position.y<=g||d.t>2){ if(Math.random()<0.15) bloodPool(d.m.position.x,d.m.position.z,g,0.6); scene.remove(d.m); bloodDrops.splice(i,1); } }
  for(var j=decals.length-1;j>=0;j--){ var c=decals[j]; c.t+=dt; if(c.m.scale.x<c.r) c.m.scale.setScalar(Math.min(c.r,c.m.scale.x+dt*0.6)); if(c.t>30){ c.m.material.opacity-=dt*0.4; if(c.m.material.opacity<=0){ scene.remove(c.m); c.m.material.dispose(); decals.splice(j,1); } } } }
/* ---- 受傷與死亡 ---- */
function npcHit(v,dmg,part,dir,pt,src){ if(v.dead) return; v.hp=(v.hp===undefined?(v.sol?40:30):v.hp); var real=dmg*(PARTM[part]||1); v.hp-=real; v.hurt=0.3;
  bloodFx(pt||new V3(v.x,v.y+2.5,v.z),dir||new V3(0,0,0),Math.round(3+real/3)); v.bleed=Math.min(6,(v.bleed||0)+real*0.06); if(part==='leg') v.limp=10;
  if(src==='player'){ hitMark(part==='head'); if(!v.sol){ affAdd(v,-25); vills.forEach(function(w){ if(w!==v&&!w.sol&&Math.hypot(w.x-v.x,w.z-v.z)<28){ affAdd(w,-6); if(w.prof==='police') w.hostile=30; else w.panic=8; } }); if(v.prof==='police') v.hostile=30; } }
  if(v.hp<=0){ npcDie(v,part,dir,src); return; }
  if(!v.sol){ v.panic=Math.max(v.panic||0,8); v.panicFrom=[pt?pt.x-dir.x*20:hero.pos.x,pt?pt.z-dir.z*20:hero.pos.z]; if(Math.random()<0.6) villSay(v,['啊！好痛！','救命啊！','不要開槍！','我的'+PARTN[part]+'！'][Math.floor(Math.random()*4)]); }
  if(v.obj&&dir){ v.x+=dir.x*0.4; v.z+=dir.z*0.4; } }
function npcDie(v,part,dir,src){ v.dead=true; v.hp=0; v.deadT=0; v.noTalk=true; v.hold=true; v.goto=null; v.tag.visible=false; v.fallDir=dir?Math.atan2(dir.x,dir.z):v.yaw; bloodPool(v.x,v.z,v.y,2.2); bloodFx(new V3(v.x,v.y+2,v.z),dir||new V3(0,0,0),10);
  if(src==='player'&&part==='head') toast('\uD83D\uDCA5 爆頭！');
  if(src==='player'||src==='ally'){ npcLoot(v); if(!v.sol){ CAR.rep=Math.max(0,CAR.rep-3); carSave(); if(SHIFT&&SHIFT.id==='police') conduct(-40,'警察殺害民眾'); } }
  if(v.sol&&typeof warKilled==='function') warKilled(v,src);
  if(vTalk===v) closeVTalk(); }
var LOOT={chef:[['meat',2]],farmer:[['wheat',4],['seeds',4]],miner:[['coal',3],['iron',1]],worker:[['b16',6]],firefighter:[['extinguisher',1]],doctor:[['goldapple',1]],police:[['ammo',6]],postman:[['paper',2]],shop:[['coin',2]],solR:[['ammo',8]],solB:[['ammo',4]]};
var coinsOut=[], coinGeo=new T.CylinderGeometry(0.45,0.45,0.12,14), coinMat=new T.MeshStandardMaterial({color:0xffcf33,metalness:0.6,roughness:0.3,emissive:0x553300});
function npcLoot(v){ var amt=10+Math.floor(Math.random()*70);
  if(S.mode==='survival'){ dropItem('coin',1+Math.floor(Math.random()*3),v.x,v.y+1,v.z); (LOOT[v.prof]||[]).forEach(function(q){ if(ITEMS[q[0]]) dropItem(q[0],q[1],v.x+(Math.random()-.5),v.y+1,v.z+(Math.random()-.5)); }); }
  else { var m=new T.Mesh(coinGeo,coinMat); m.rotation.x=Math.PI/2; m.position.set(v.x+(Math.random()-.5)*2,v.y+0.8,v.z+(Math.random()-.5)*2); scene.add(m); coinsOut.push({m:m,amt:amt,t:0}); } }
function coinUpdate(dt){ var hp=S.driving&&veh?veh.pos:hero.pos; for(var i=coinsOut.length-1;i>=0;i--){ var c=coinsOut[i]; c.t+=dt; c.m.rotation.z+=dt*3; c.m.position.y+=Math.sin(c.t*3)*0.005; if(Math.hypot(c.m.position.x-hp.x,c.m.position.z-hp.z)<3&&(S.walking||S.driving)){ CAR.money+=c.amt; carSave(); toast('\uD83D\uDCB0 撿到 '+fmtB(c.amt)); snd('pick'); scene.remove(c.m); coinsOut.splice(i,1); } else if(c.t>120){ scene.remove(c.m); coinsOut.splice(i,1); } } }
var hitMarkT=0; function hitMark(head){ var c=$('.bkg-cross'); if(c){ c.classList.add(head?'head':'hit'); hitMarkT=0.18; } }
/* 屍體：倒地、流血，40 秒後消失 */
function corpseStep(v,dt){ v.deadT+=dt; var k=Math.min(1,v.deadT/0.45); v.obj.rotation.set(-Math.PI/2*k,v.fallDir,0,'YXZ'); v.obj.position.set(v.x,v.y+0.45*k,v.z); var u=v.obj.userData; u.armL.rotation.z=0.6*k; u.armR.rotation.z=-0.6*k; if(v.deadT>40) removeVill(v); }
/* 每個 NPC 的特殊狀態：恐慌逃跑、跛腳、流血、警察反擊；回傳要去的位置 */
function npcOverride(v,dt,dHero){
  if(v.limp>0) v.limp-=dt; if(v.hurt>0) v.hurt-=dt;
  if(v.bleed>0){ v.hp-=v.bleed*0.25*dt; v.bleed=Math.max(0,v.bleed-dt*0.12); v.dripT=(v.dripT||0)-dt; if(v.dripT<=0){ v.dripT=0.5; if(S.blood) bloodPool(v.x+(Math.random()-.5),v.z+(Math.random()-.5),v.y,0.4+Math.random()*0.3); } if(v.hp<=0){ npcDie(v,'torso',null,'bleed'); return {stop:1}; } }
  if(v.sol&&typeof soldierAI==='function') return soldierAI(v,dt);
  if(v.hostile>0&&v.prof==='police'&&(S.walking||S.driving)){ v.hostile-=dt; var hp=S.driving&&veh?veh.pos:hero.pos, d=Math.hypot(hp.x-v.x,hp.z-v.z); if(d>60){ v.hostile=0; return null; }
    if(d>13) return {x:hp.x,z:hp.z,sp:5}; v.shootT=(v.shootT||0)-dt; if(v.shootT<=0){ v.shootT=1.3; npcShoot(v,hp,3,0.55); if(Math.random()<0.3) villSay(v,'不許動！警察！'); } return {yaw:Math.atan2(hp.x-v.x,hp.z-v.z)}; }
  if(v.panic>0){ v.panic-=dt; var fx=v.panicFrom||[hero.pos.x,hero.pos.z], a=Math.atan2(v.x-fx[0],v.z-fx[1]); return {x:v.x+Math.sin(a)*10,z:v.z+Math.cos(a)*10,sp:v.limp>0?2.4:6}; }
  return null; }
/* NPC 開槍（警察、敵軍）：目標是位置；命中玩家時造成傷害 */
function npcShoot(v,tp,dmg,acc,target){ var o=new V3(v.x+Math.sin(v.yaw)*0.6,v.y+2.7,v.z+Math.cos(v.yaw)*0.6), aim=new V3(tp.x,tp.y+(target&&target.obj?2.4:2.2),tp.z), d=aim.clone().sub(o), dist=d.length(); d.normalize();
  var miss=Math.random()>acc*(1-Math.min(0.6,dist/120)); if(miss){ d.x+=(Math.random()-.5)*0.08; d.y+=(Math.random()-.5)*0.05; d.z+=(Math.random()-.5)*0.08; d.normalize(); }
  var h=hitFrom2(o,d,Math.min(dist+2,200)), end=h?h.point.clone():o.clone().addScaledVector(d,dist); tracer(o,end); if(dist<90) shotSnd();
  if(target&&target.obj&&!miss){ npcHit(target,dmg*2,['torso','torso','leg','arm','head'][Math.floor(Math.random()*5)],d,end,v.sol==='B'?'ally':'enemy'); return; }
  if(!target&&!miss){ if(S.driving&&veh){ veh.hp-=dmg*0.6; updVhp(); spark(end); } else if(S.walking){ hurtHero(dmg*0.5,v.x,v.z,false); hurtFlash=0.2; bloodFx(new V3(hero.pos.x,hero.pos.y+2.5,hero.pos.z),d,3); } } else if(h) bulletHit(h,end,d,dmg,'npc'); }
/* 爆炸也會傷到 NPC；車子高速撞到 NPC 也會受傷 */
var _ex0=explode; explode=function(x,y,z,R,opt){ var r=_ex0.apply(this,arguments); var RR=R*1.3; vills.slice().forEach(function(v){ if(v.dead) return; var d=Math.hypot(v.x-x,v.y+1.5-y,v.z-z); if(d<RR){ var dir=new V3(v.x-x,0.6,v.z-z).normalize(); npcHit(v,(1-d/RR)*90,'torso',dir,new V3(v.x,v.y+2,v.z),'player'); } }); return r; };
function vehNpcHits(){ if(!veh||Math.abs(veh.speed)<4) return; var b=veh.bb, cy=Math.cos(veh.yaw), sy=Math.sin(veh.yaw);
  vills.forEach(function(v){ if(v.dead||Math.abs(v.y-veh.pos.y)>4) return; var dx=v.x-veh.pos.x, dz=v.z-veh.pos.z, lx=dx*cy-dz*sy, lz=dx*sy+dz*cy; if(lx>b.minx-0.8&&lx<b.maxx+0.8&&lz>b.minz-0.8&&lz<b.maxz+0.8){ var A=veh.yaw+veh.h0, dir=new V3(Math.sin(A)*Math.sign(veh.speed),0.4,Math.cos(A)*Math.sign(veh.speed)); npcHit(v,Math.abs(veh.speed)*3.2,'torso',dir,new V3(v.x,v.y+2,v.z),'player'); v.x+=dir.x*3; v.z+=dir.z*3; veh.speed*=0.85; snd('bump'); } }); }
function combatUpdate(dt){ if(S.aim&&S.walking&&!S.driving&&hero.obj&&!fpActive()){ hero.yaw=cam.theta+Math.PI; hero.obj.rotation.y=hero.yaw; aimT=0.3; } bloodUpdate(dt); coinUpdate(dt); vehNpcHits(); if(hitMarkT>0){ hitMarkT-=dt; if(hitMarkT<=0){ var c=$('.bkg-cross'); if(c) c.classList.remove('hit','head'); } } gunHud(); }
/* ---- 車子壞掉不能開 ---- */
var VEH_DEAD=15;
function vehBroken(){ return veh&&veh.hp<=VEH_DEAD; }
var _rv1=repairVehicle; repairVehicle=function(){ var r=_rv1.apply(this,arguments); if(veh){ veh.items.forEach(function(it){ if(it.ex&&it.ex.mw){ delete it.ex.mw; } }); veh.brokenMsg=0; } return r; };

/* ================= 親密值：聊天、送禮培養感情；越親密買東西越便宜，甚至免費 ================= */
var AFF={}; try{ AFF=JSON.parse(localStorage.getItem(LS+'aff')||'{}')||{}; }catch(e){ AFF={}; }
var AFF_LV=[[0,'陌生人','\uD83E\uDD0D',0],[20,'認識','\uD83D\uDC9B',0.05],[40,'朋友','\uD83D\uDC9A',0.15],[60,'好友','\uD83D\uDC99',0.3],[80,'摯友','\uD83D\uDC9C',0.45],[100,'家人','❤\uFE0F',0.6]];
function affKey(v){ return v.prof+':'+v.name; }
function affGet(v){ return (AFF[affKey(v)]||{}).v||0; }
function affSave(){ try{ localStorage.setItem(LS+'aff',JSON.stringify(AFF)); }catch(e){ bkgErr(e,'w_aff'); } }
function affLv(n){ var r=AFF_LV[0]; AFF_LV.forEach(function(l){ if(n>=l[0]) r=l; }); return r; }
function affAdd(v,n){ if(!v||v.sol) return; var k=affKey(v), o=AFF[k]||(AFF[k]={v:0}), before=affLv(o.v); o.v=Math.max(-50,Math.min(100,o.v+n)); var after=affLv(o.v); affSave();
  if(after[0]>before[0]&&n>0) toast(after[2]+' 和 '+v.name+' 的關係變成「'+after[1]+'」！'+(after[3]?'交易打 '+Math.round((1-after[3])*100)/10+' 折':'')); }
function affToday(){ var d=new Date(); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); }
function affHearts(n){ if(n<0) return '\uD83D\uDC94 '+n; var f=Math.round(n/20); return '❤\uFE0F'.repeat(f)+'\uD83E\uDD0D'.repeat(5-f)+' '+n; }
/* 交易打折：金幣費用 × (1－折扣)，向下取整，所以 1 枚金幣的東西在「好友」以上就免費 */
var _vt0=villTrades; villTrades=function(v){ var L=_vt0(v); if(!L) return L; var d=affLv(affGet(v))[3]; if(!d) return L; var fl=d>=0.3;
  return L.map(function(t){ if(t[0]!=='買') return t; var cost=t[1].map(function(q){ if(q[0]!=='coin') return q; var c=fl?Math.floor(q[1]*(1-d)):Math.max(1,Math.round(q[1]*(1-d))); return [q[0],c]; }).filter(function(q){ return q[1]>0; }); return [t[0],cost,t[2]]; }); };
var GIFTS={chef:['meat',3],farmer:['wheat',6],miner:['iron',2],worker:['b16',8],firefighter:['extinguisher',1],doctor:['goldapple',1],police:['ammo',8],postman:['coin',1],shop:['coin',2],teacher:['paper',3],musician:['coin',1],mechanic:['iron',1]};
var _ovt0=openVTalk; openVTalk=function(v){ if(v.dead) return; _ovt0(v); var k=affKey(v), o=AFF[k]||(AFF[k]={v:0}), now=Date.now();
  if(!o.tk||now-o.tk>10*60000){ o.tk=now; affAdd(v,2); }
  var box=$('.bkg-vtbody'), lv=affLv(o.v), info=document.createElement('p'); info.className='bkg-eqnote'; info.innerHTML=lv[2]+' 親密度：<b>'+lv[1]+'</b>　'+affHearts(o.v)+(lv[3]?'　交易 '+Math.round((1-lv[3])*100)/10+' 折':'')+(o.v<0?'　（他很怕你）':''); box.insertBefore(info,box.children[1]||null);
  function opt(label,sub,fn){ var b=document.createElement('button'); b.className='bkg-miscard'; b.innerHTML='<b>'+label+'</b>'+(sub?'<span>'+sub+'</span>':''); b.addEventListener('click',fn); box.insertBefore(b,box.children[2]||null); }
  if(o.v>=60&&o.gd!==affToday()) opt('\uD83C\uDF81 收下 '+v.name+' 的禮物','好友以上每天都會送你東西',function(){ o.gd=affToday(); affSave(); var g=GIFTS[v.prof]||['coin',1];
    if(S.mode==='survival'&&ITEMS[g[0]]){ var l=addItem(g[0],g[1]); if(l) dropItem(g[0],l,hero.pos.x,hero.pos.y+1,hero.pos.z); renderHotbar(); villSay(v,'這個送你！'+ITEMS[g[0]].n+' ×'+g[1]); } else { var amt=50+Math.round(o.v); CAR.money+=amt; carSave(); villSay(v,'一點心意，收下吧！'); toast('\uD83C\uDF81 收到 '+fmtB(amt)); } snd('pick'); closeVTalk(); });
  opt('\uD83C\uDF81 送禮物','親密度 +8'+(S.mode==='survival'?'（1 枚金幣）':'（'+fmtB(60)+'）'),function(){ if(S.mode==='survival'){ if(!countItem('coin')){ toast('沒有金幣可以送'); return; } takeItem('coin',1); renderHotbar(); } else { if(CAR.money<60){ toast('積木幣不夠'); return; } CAR.money-=60; carSave(); }
    affAdd(v,8); villSay(v,['哇，謝謝你！','你人真好！','我很喜歡！','太客氣了啦～'][Math.floor(Math.random()*4)]); snd('pick'); closeVTalk(); }); };

/* ================= 戰爭系統：招募軍隊、下指令、攻打城市、佔領領地收稅 ================= */
PROF.solB={n:'我軍士兵',e:'\uD83E\uDE96',st:{shirt:0x3a5f8a,pants:0x2a3a4a,hat:'helmet',hc:0x2a4060},w:0,sp:4,lines:['長官好！','隨時待命！','跟著您衝鋒！']};
PROF.solR={n:'敵軍士兵',e:'\uD83C\uDF96\uFE0F',st:{shirt:0x8a2a2a,pants:0x3a2a2a,hat:'helmet',hc:0x6a1a1a},w:0,sp:4,lines:['站住！','保衛城市！']};
var WAR={on:false,own:{},army:4,cmd:'follow',tgt:null,taxT:60,atkT:180}; try{ var _wr=JSON.parse(localStorage.getItem(LS+'war')||'null'); if(_wr) for(var _k in _wr) WAR[_k]=_wr[_k]; }catch(e){ bkgErr(e,'w_war'); }
WAR.on=false; var warFlags={}, warGar={}, warCap={}, warT=0, warAtk=null;
function warSave(){ try{ localStorage.setItem(LS+'war',JSON.stringify({own:WAR.own,army:WAR.army,cmd:WAR.cmd})); }catch(e){ bkgErr(e,'w_war'); } }
function cKey(c){ return c.i+','+c.j; }
function cOwner(c){ return WAR.own[cKey(c)]||'R'; }
function cCenter(c){ var m=Math.floor(c.N/2)*TP+3; return new V3((c.x0+m)*VS+1,(c.h+1)*VH,(c.z0+m)*VS+1); }
function soldiers(side){ return vills.filter(function(v){ return v.sol===side&&!v.dead; }); }
function addSoldier(side,x,z,role){ var y=groundAt(x,z,200); var v=addVill(side==='B'?'solB':'solR',x,y,z,{keep:true}); if(!v) return null; v.sol=side; v.noTalk=true; v.hp=40; v.role=role||(side==='B'?'army':'guard'); v.post=[x,z];
  var g=new T.Group(), dk=SM({color:0x2a2c30,metalness:0.4,roughness:0.5}); var b=new T.Mesh(new T.BoxGeometry(0.18,0.22,1.5),dk); b.position.z=0.3; g.add(b); var st=new T.Mesh(new T.BoxGeometry(0.2,0.35,0.5),SM({color:0x5a3a1e})); st.position.set(0,-0.1,-0.45); g.add(st); g.position.set(0,-1.3,0.3); v.obj.userData.armR.add(g); v.obj.userData.armR.rotation.x=-1.2; v.obj.userData.armL.rotation.x=-1.0;
  v.tag.visible=false; v.tag=tagSprite(side==='B'?'\uD83D\uDD35 我軍':'\uD83D\uDD34 敵軍',side==='B'?'rgba(31,95,208,0.85)':'rgba(208,35,26,0.85)'); v.tag.scale.set(3.4,0.85,1); v.tag.position.y=5.3; v.obj.add(v.tag); return v; }
/* 士兵 AI：找最近的敵人，太遠就靠近，夠近就停下開槍；沒有敵人就照指令行動 */
function soldierAI(v,dt){ var foes=[], me=v.sol; vills.forEach(function(w){ if(w.sol&&w.sol!==me&&!w.dead) foes.push({x:w.x,y:w.y,z:w.z,v:w}); });
  if(me==='R'&&WAR.on&&(S.walking||S.driving)&&!hero.dead){ var hp=S.driving&&veh?veh.pos:hero.pos; foes.push({x:hp.x,y:hp.y,z:hp.z,player:1}); }
  var best=null, bd=1e9; foes.forEach(function(f){ var d=Math.hypot(f.x-v.x,f.z-v.z); if(d<bd){ bd=d; best=f; } });
  if(best&&bd<75){ if(bd<34){ v.shootT=(v.shootT||Math.random())-dt; if(v.shootT<=0){ v.shootT=0.9+Math.random()*0.6; v.yaw=Math.atan2(best.x-v.x,best.z-v.z); npcShoot(v,best,best.player?3:6,best.player?0.5:0.6,best.v||null); } return {yaw:Math.atan2(best.x-v.x,best.z-v.z)}; } return {x:best.x,z:best.z,sp:5}; }
  if(me==='B'){ var hp2=S.driving&&veh?veh.pos:hero.pos;
    if(WAR.cmd==='attack'&&WAR.tgt){ var t=WAR.tgt, dd=Math.hypot(t.x-v.x,t.z-v.z); if(dd>8) return {x:t.x+(v.id%5-2)*3,z:t.z+(v.id%3-1)*3,sp:5}; return {yaw:v.yaw}; }
    if(WAR.cmd==='hold'){ var h=v.hold2||(v.hold2=[v.x,v.z]); if(Math.hypot(h[0]-v.x,h[1]-v.z)>3) return {x:h[0],z:h[1],sp:4}; return {yaw:v.yaw}; }
    v.hold2=null; var idx=soldiers('B').indexOf(v), ang=(idx/Math.max(1,WAR.army))*Math.PI*2, fx=hp2.x+Math.sin(ang)*6, fz=hp2.z+Math.cos(ang)*6, fd=Math.hypot(fx-v.x,fz-v.z);
    if(Math.hypot(hp2.x-v.x,hp2.z-v.z)>90){ v.x=fx; v.z=fz; v.y=groundAt(fx,fz,hp2.y+6); } if(fd>2.5) return {x:fx,z:fz,sp:fd>14?7:4.5}; return {yaw:Math.atan2(hp2.x-v.x,hp2.z-v.z)}; }
  if(v.role==='attack'&&v.goal){ var g2=v.goal; if(Math.hypot(g2.x-v.x,g2.z-v.z)>6) return {x:g2.x,z:g2.z,sp:4.5}; return {yaw:v.yaw}; }
  var p=v.post||[v.x,v.z]; if(Math.hypot(p[0]-v.x,p[1]-v.z)>10) return {x:p[0],z:p[1],sp:3}; return null; }
function warKilled(v,src){ if(v.sol==='B'){ WAR.army=Math.max(0,WAR.army-1); warSave(); toast('\uD83E\uDE96 一名我軍士兵陣亡（剩 '+WAR.army+' 人）'); } else if(src==='player'||src==='ally'){ var b=30+Math.floor(Math.random()*30); CAR.money+=b; carSave(); if(Math.random()<0.4) toast('\uD83C\uDF96\uFE0F 擊倒敵兵 +'+fmtB(b)); } }
/* 旗子 */
function warFlag(c){ var k=cKey(c), f=warFlags[k]; if(!f){ var g=new T.Group(), pole=new T.Mesh(new T.CylinderGeometry(0.18,0.22,16,8),SM({color:0xdddddd,metalness:0.5})); pole.position.y=8; g.add(pole); var cl=new T.Mesh(new T.PlaneGeometry(5,3.2),new T.MeshStandardMaterial({color:0xd0231a,side:T.DoubleSide})); cl.position.set(2.6,14.2,0); g.add(cl); var C=cCenter(c); g.position.set(C.x+9,C.y,C.z+9); scene.add(g); f=warFlags[k]={g:g,cl:cl}; }
  f.cl.material.color.setHex(cOwner(c)==='B'?0x1f5fd0:0xd0231a); f.cl.rotation.y=Math.sin(clock*2)*0.25; return f; }
function warUpdate(dt){ if(!WAR.on) return; warT-=dt; var p=S.driving&&veh?veh.pos:(S.walking?hero.pos:cam.target), L=nearestTowns(p.x,p.z,4);
  /* 補足我軍人數 */
  var mine=soldiers('B'); if(mine.length<WAR.army&&warT<=0){ var a=Math.random()*6.28; addSoldier('B',p.x+Math.sin(a)*8,p.z+Math.cos(a)*8); }
  L.forEach(function(e){ var c=e.c, k=cKey(c), C=cCenter(c), d=Math.hypot(C.x-p.x,C.z-p.z); if(d<500) warFlag(c);
    if(cOwner(c)==='R'){ if(d<280&&!warGar[k]){ warGar[k]=1; var n=c.N>=6?9:6; for(var i=0;i<n;i++){ var aa=i/n*6.28, rr=10+Math.random()*28; addSoldier('R',C.x+Math.sin(aa)*rr,C.z+Math.cos(aa)*rr,'guard'); } toast('⚔\uFE0F 接近敵城「'+c.name+'」！消滅守軍並站上旗子旁的佔領區'); }
      if(d>650&&warGar[k]){ warGar[k]=0; vills.slice().forEach(function(v){ if(v.sol==='R'&&Math.hypot(v.x-C.x,v.z-C.z)<120) removeVill(v); }); }
      var foeNear=vills.some(function(v){ return v.sol==='R'&&!v.dead&&Math.hypot(v.x-C.x,v.z-C.z)<40; }), meNear=(S.walking||S.driving)&&Math.hypot(p.x-C.x,p.z-C.z)<16||vills.some(function(v){ return v.sol==='B'&&!v.dead&&Math.hypot(v.x-C.x,v.z-C.z)<16; });
      var cp=warCap[k]||0; if(meNear&&!foeNear){ cp+=dt; if(Math.floor(cp)!==Math.floor(cp-dt)) toast('\uD83D\uDEA9 佔領「'+c.name+'」中… '+Math.floor(cp)+'/8'); } else cp=Math.max(0,cp-dt*2); warCap[k]=cp;
      if(cp>=8){ WAR.own[k]='B'; warCap[k]=0; warGar[k]=0; warSave(); toast('\uD83C\uDFC6 成功佔領「'+c.name+'」！每分鐘可以收稅，也能在這裡招募士兵'); snd('pick'); if(WAR.tgt&&Math.hypot(WAR.tgt.x-C.x,WAR.tgt.z-C.z)<30){ WAR.cmd='follow'; WAR.tgt=null; } } }
    else { var redHere=vills.filter(function(v){ return v.sol==='R'&&!v.dead&&Math.hypot(v.x-C.x,v.z-C.z)<16; }).length, blue=(S.walking||S.driving)&&Math.hypot(p.x-C.x,p.z-C.z)<40||vills.some(function(v){ return v.sol==='B'&&!v.dead&&Math.hypot(v.x-C.x,v.z-C.z)<40; });
      var lc=warCap[k]||0; if(redHere&&!blue){ lc+=dt; if(lc>=10){ WAR.own[k]='R'; lc=0; warSave(); toast('\uD83D\uDC80 「'+c.name+'」被敵軍奪回了！'); } } else lc=Math.max(0,lc-dt); warCap[k]=lc; } });
  if(warT<=0) warT=1.5;
  /* 收稅 */
  WAR.taxT-=dt; if(WAR.taxT<=0){ WAR.taxT=60; var n=Object.keys(WAR.own).filter(function(k){ return WAR.own[k]==='B'; }).length; if(n){ var tax=n*120; CAR.money+=tax; carSave(); toast('\uD83D\uDCB0 領地稅收 +'+fmtB(tax)+'（'+n+' 座城市）'); } }
  /* 敵軍反攻 */
  WAR.atkT-=dt; if(WAR.atkT<=0){ WAR.atkT=150+Math.random()*120; var mineC=L.filter(function(e){ return cOwner(e.c)==='B'&&e.d*VS<400; })[0]; if(mineC){ var C2=cCenter(mineC.c), a2=Math.random()*6.28; for(var i=0;i<5;i++){ var s=addSoldier('R',C2.x+Math.sin(a2)*110+(Math.random()-.5)*10,C2.z+Math.cos(a2)*110+(Math.random()-.5)*10,'attack'); if(s) s.goal=C2; } toast('\uD83D\uDEA8 敵軍正在反攻「'+mineC.c.name+'」！'); siren(); } }
  setAct2(); }
function setAct2(){}
function warStart(on){ WAR.on=on; if(!on){ vills.slice().forEach(function(v){ if(v.sol) removeVill(v); }); for(var k in warFlags){ scene.remove(warFlags[k].g); } warFlags={}; warGar={}; toast('\uD83D\uDD4A\uFE0F 停戰。軍隊已解散回營'); }
  else { toast('⚔\uFE0F 戰爭開始！你的軍隊有 '+WAR.army+' 人。所有城市一開始都被敵軍佔領，去打下來吧'); warT=0; } warSave(); }
function openWar(){ closeMenu(); var box=$('.bkg-misbody'); box.innerHTML=''; var hd=$('.bkg-missions .bkg-invhead b'); if(hd) hd.textContent='⚔\uFE0F 戰爭';
  function card(h,fn,cls){ var b=document.createElement('button'); b.className='bkg-miscard'+(cls?' '+cls:''); b.innerHTML=h; b.addEventListener('click',fn); box.appendChild(b); }
  var cost=S.mode==='survival'?'5 枚金幣':fmtB(200), cmdN={follow:'跟隨我',hold:'原地防守',attack:'進攻'};
  card('<b>'+(WAR.on?'\uD83D\uDD4A\uFE0F 停戰':'⚔\uFE0F 開始戰爭')+'</b><span>'+(WAR.on?'解散軍隊、移除戰場':'招集軍隊，攻打被敵軍佔領的城市')+'</span>',function(){ warStart(!WAR.on); $('.bkg-missions').classList.remove('open'); });
  if(WAR.on){ card('<b>\uD83E\uDE96 招募士兵（'+cost+'）</b><span>我的軍隊 '+WAR.army+' / 12 人　目前指令：'+cmdN[WAR.cmd]+'</span>',function(){ if(WAR.army>=12){ toast('軍隊已滿 12 人'); return; } if(S.mode==='survival'){ if(countItem('coin')<5){ toast('金幣不夠'); return; } takeItem('coin',5); renderHotbar(); } else { if(CAR.money<200){ toast('積木幣不夠'); return; } CAR.money-=200; carSave(); } WAR.army++; warSave(); var p=PP(); addSoldier('B',p.x+3,p.z+3); toast('\uD83E\uDE96 新兵報到！軍隊 '+WAR.army+' 人'); openWar(); });
    card('<b>\uD83D\uDEB6 指令：跟隨我</b><span>士兵圍在你身邊一起移動</span>',function(){ WAR.cmd='follow'; WAR.tgt=null; warSave(); toast('\uD83E\uDE96 全軍跟隨！'); $('.bkg-missions').classList.remove('open'); });
    card('<b>\uD83D\uDEE1\uFE0F 指令：原地防守</b><span>士兵守在目前位置</span>',function(){ WAR.cmd='hold'; vills.forEach(function(v){ if(v.sol==='B') v.hold2=[v.x,v.z]; }); warSave(); toast('\uD83D\uDEE1\uFE0F 原地防守！'); $('.bkg-missions').classList.remove('open'); });
    var p=PP(); nearestTowns(p.x,p.z,6).forEach(function(e){ var c=e.c, own=cOwner(c), C=cCenter(c);
      card('<b>'+(own==='B'?'\uD83D\uDD35 ':'\uD83D\uDD34 ')+c.name+'</b><span>'+(own==='B'?'我方領地（稅收 '+fmtB(120)+'/分）':'敵軍佔領')+'　距離 '+Math.round(e.d*VS/2)+' 公尺</span><em>'+(own==='B'?'點一下導航':'⚔\uFE0F 點一下：全軍進攻這座城市')+'</em>',function(){ if(own==='R'){ WAR.cmd='attack'; WAR.tgt=C; warSave(); toast('⚔\uFE0F 全軍進攻「'+c.name+'」！'); } navTarget={n:c.name,x:C.x,y:C.y,z:C.z}; $('.bkg-missions').classList.remove('open'); },own==='B'?'on':'hot'); }); }
  $('.bkg-missions').classList.add('open'); }

/* ================= 雕刻系統：把任何方塊雕成 8×8×8 的細格，點一下削掉或補回 ================= */
var CVN=8, CVX=VS/CVN, CVY=VH/CVN;
D('CARVE','雕刻方塊','carved',VS,VS,VPL,function(){ return {parts:[[bx(0.02,0.02,0.02,0,0.01,0),0]]}; });
var CV={on:false,mode:'cut',br:1}, cvMat=new T.MeshStandardMaterial({map:ATL.tex,roughness:0.8}), cvGeoCache={};
function cvIdx(x,y,z){ return x+CVN*(z+CVN*y); }
function cvDecode(s){ var a=new Uint8Array(64); if(!s||s==='F'){ a.fill(255); return a; } try{ var b=atob(s); for(var i=0;i<64&&i<b.length;i++) a[i]=b.charCodeAt(i); }catch(e){ a.fill(255); } return a; }
function cvEncode(a){ var full=true; for(var i=0;i<64;i++) if(a[i]!==255){ full=false; break; } if(full) return 'F'; var s=''; for(var j=0;j<64;j++) s+=String.fromCharCode(a[j]); return btoa(s); }
function cvGet(a,x,y,z){ if(x<0||y<0||z<0||x>=CVN||y>=CVN||z>=CVN) return 0; var i=cvIdx(x,y,z); return (a[i>>3]>>(i&7))&1; }
function cvSet(a,x,y,z,v){ var i=cvIdx(x,y,z); if(v) a[i>>3]|=(1<<(i&7)); else a[i>>3]&=~(1<<(i&7)); }
function cvGeometry(b,s){ var key=b+'|'+s; if(cvGeoCache[key]) return cvGeoCache[key]; var a=cvDecode(s), BL=BLK[b]||BLK[3], tiles=BL.t||[3,3,3], P=[], N=[], U=[], I=[];
  var FACES=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  for(var y=0;y<CVN;y++) for(var z=0;z<CVN;z++) for(var x=0;x<CVN;x++){ if(!cvGet(a,x,y,z)) continue;
    FACES.forEach(function(f){ if(cvGet(a,x+f[0],y+f[1],z+f[2])) return; var tile=f[1]>0?tiles[0]:f[1]<0?tiles[2]:tiles[1], uv=ATL.uv(tile), x0=-VS/2+x*CVX, y0=y*CVY, z0=-VS/2+z*CVX, q;
      if(f[0]!==0){ var X=f[0]>0?x0+CVX:x0; q=[[X,y0,z0],[X,y0,z0+CVX],[X,y0+CVY,z0+CVX],[X,y0+CVY,z0]]; if(f[0]>0) q=[q[1],q[0],q[3],q[2]]; }
      else if(f[1]!==0){ var Y=f[1]>0?y0+CVY:y0; q=[[x0,Y,z0],[x0+CVX,Y,z0],[x0+CVX,Y,z0+CVX],[x0,Y,z0+CVX]]; if(f[1]>0) q=[q[3],q[2],q[1],q[0]]; }
      else { var Z=f[2]>0?z0+CVX:z0; q=[[x0,y0,Z],[x0+CVX,y0,Z],[x0+CVX,y0+CVY,Z],[x0,y0+CVY,Z]]; if(f[2]<0) q=[q[1],q[0],q[3],q[2]]; }
      var base=P.length/3; q.forEach(function(v){ P.push(v[0],v[1],v[2]); N.push(f[0],f[1],f[2]);
        var fu, fv; if(f[0]!==0){ fu=(v[2]+VS/2)/VS; fv=v[1]/VH; } else if(f[1]!==0){ fu=(v[0]+VS/2)/VS; fv=(v[2]+VS/2)/VS; } else { fu=(v[0]+VS/2)/VS; fv=v[1]/VH; } U.push(uv[0]+(uv[2]-uv[0])*fu, uv[1]+(uv[3]-uv[1])*fv); });
      I.push(base,base+1,base+2,base,base+2,base+3); }); }
  var g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(P,3)); g.setAttribute('normal',new T.Float32BufferAttribute(N,3)); g.setAttribute('uv',new T.Float32BufferAttribute(U,2)); g.setIndex(I); g.computeBoundingSphere();
  var ks=Object.keys(cvGeoCache); if(ks.length>200){ cvGeoCache[ks[0]].dispose(); delete cvGeoCache[ks[0]]; } cvGeoCache[key]=g; return g; }
var _bo0=buildObj; buildObj=function(t,mats,p){ var g=_bo0(t,mats,p); if(t==='CARVE'&&p&&p.ex){ var m=new T.Mesh(cvGeometry(p.ex.b,p.ex.m),cvMat); m.castShadow=m.receiveShadow=true; g.add(m); } return g; };
function carveToggle(on){ CV.on=on===undefined?!CV.on:on; closeMenu(); root.classList.toggle('bkg-carving',CV.on); if(CV.on){ if(S.mode==='creative'&&!S.walking) setTool('settings'); toast('\uD83D\uDD28 雕刻模式：點方塊就會削掉一小塊（每個方塊可細分成 8×8×8 格）。上方可切換削除／補回與筆刷大小'); } else toast('\uD83D\uDD28 結束雕刻'); carveHud(); }
function carveHud(){ var h=$('.bkg-carvehud'); if(!h) return; h.style.display=CV.on?'flex':'none'; $$('.bkg-carvehud [data-cv]').forEach(function(b){ var k=b.dataset.cv; b.classList.toggle('on',(k==='cut'&&CV.mode==='cut')||(k==='add'&&CV.mode==='add')||(k==='b'+CV.br)); }); }
$$('.bkg-carvehud [data-cv]').forEach(function(b){ b.addEventListener('pointerdown',function(e){ e.preventDefault(); e.stopPropagation(); var k=b.dataset.cv; if(k==='cut'||k==='add') CV.mode=k; else if(k==='off'){ carveToggle(false); return; } else CV.br=+k.slice(1); carveHud(); snd('tick'); }); });
var cvHistT=0;
function carveTap(cx,cy){ if(!CV.on) return false; var h=hitAt(cx,cy,S.walking?24:260); if(!h){ return true; } var p=null;
  if(h.pid!==undefined){ p=pieces.get(h.pid); if(!p||p.t!=='CARVE'){ toast('只能雕刻方塊（地形、建築的方塊）'); return true; } }
  else if(h.voxel){ var t=h.vtype; if(t===BEDROCK||!BLK[t]){ toast('這個方塊不能雕刻'); return true; } if(S.mode==='survival'&&S.walking&&h.point.distanceTo(hero.pos)>10){ toast('太遠了'); return true; }
    var vx=h.voxel[0], vy=h.voxel[1], vz=h.voxel[2]; setVoxel(vx,vy,vz,0); flushUrgent(); if(!addPiece({t:'CARVE',x:vx*VS,y:vy*VPL,z:vz*VS,r:0,c:0,m:0,ex:{b:t,m:'F'}},true)){ setVoxel(vx,vy,vz,t); flushUrgent(); toast('這裡無法雕刻'); return true; } p=pieces.get(nextId-1); }
  else return true;
  if(cvHistT<=0) pushHist(); cvHistT=0.8;
  var a=cvDecode(p.ex.m), sg=CV.mode==='cut'?-1:1, q=h.point.clone().addScaledVector(h.normal,0.03*sg), lx=q.x-p.x, ly=q.y-p.y*PH, lz=q.z-p.z, cx0=Math.floor(lx/CVX), cy0=Math.floor(ly/CVY), cz0=Math.floor(lz/CVX), r=CV.br-1, n=0;
  for(var dx=-r;dx<=r;dx++) for(var dy=-r;dy<=r;dy++) for(var dz=-r;dz<=r;dz++){ if(dx*dx+dy*dy+dz*dz>r*r+0.5) continue; var X=cx0+dx, Y=cy0+dy, Z=cz0+dz; if(X<0||Y<0||Z<0||X>=CVN||Y>=CVN||Z>=CVN) continue; if(cvGet(a,X,Y,Z)!==(sg>0?1:0)){ cvSet(a,X,Y,Z,sg>0); n++; } }
  if(!n){ return true; } var empty=true; for(var i=0;i<64;i++) if(a[i]){ empty=false; break; }
  if(empty){ removePiece(p.id,true); } else { p.ex.m=cvEncode(a); repaint(p); }
  for(var k=0;k<2;k++) puff(h.point.x,h.point.y,h.point.z,(BLK[p.ex.b]||{}).sc||0x999999,0.12,0.8); snd(sg<0?'break':'place'); changed(); return true; }
function carveUpdate(dt){ if(cvHistT>0) cvHistT-=dt; }

/* ================= 光影效果（關／低／中／高）＋開關 ================= */
var FXN=['關','低','中','高'], fxHalos=[];
S.fx=(window.matchMedia&&window.matchMedia('(pointer: coarse)').matches)?1:2; try{ var _fxs=localStorage.getItem(LS+'fx'); if(_fxs!==null) S.fx=+_fxs; }catch(e){ bkgErr(e,'w_fx'); }
function applyFx(){ var f=S.fx, sh=f>=2;
  renderer.shadowMap.enabled=sh; sun.castShadow=sh; var ms=f>=3&&!(window.matchMedia&&window.matchMedia('(pointer: coarse)').matches)?2048:1024; if(sun.shadow.mapSize.x!==ms){ sun.shadow.mapSize.set(ms,ms); if(sun.shadow.map){ sun.shadow.map.dispose(); sun.shadow.map=null; } }
  renderer.shadowMap.type=f>=3?T.PCFSoftShadowMap:T.PCFShadowMap;
  chunks.forEach(function(c){ if(c.mesh){ c.mesh.castShadow=sh; c.mesh.receiveShadow=sh; } });
  renderer.toneMapping=f>=2?T.ACESFilmicToneMapping:T.NoToneMapping; renderer.toneMappingExposure=f>=3?1.12:1.05;
  scene.traverse(function(o){ if(o.material){ (Array.isArray(o.material)?o.material:[o.material]).forEach(function(m){ m.needsUpdate=true; }); } });
  if(f===0) lightPool.forEach(function(l){ l.intensity=0; });
  fxHalos.forEach(function(h){ h.visible=false; });
  var b=$('[data-act=fx]'); if(b) b.textContent='\uD83C\uDF17 光影：'+FXN[f]; try{ localStorage.setItem(LS+'fx',String(f)); }catch(e){ bkgErr(e,'w_fx'); } }
var _aq0=applyQuality; applyQuality=function(){ _aq0.apply(this,arguments); applyFx(); };
/* 夜間城市路燈也會真的照亮路面（中、高） */
var _lc0=lightCands; lightCands=function(){ var L=_lc0(); if(S.fx>=2&&curTheme.night>0.25){ var p=S.driving&&veh?veh.pos:(S.walking?hero.pos:cam.target), t=townAt(Math.floor(p.x/VS),Math.floor(p.z/VS));
    if(t&&t.d===0){ var c=t.c, a0=t.a, b0=t.b; for(var da=-40;da<=40;da++) for(var db=-40;db<=40;db+=(da%TP===0?1:40)){ }
      for(var bi=Math.max(0,Math.floor(a0/TP)-2);bi<=Math.min(c.N-1,Math.floor(a0/TP)+2);bi++) for(var bj=Math.max(0,Math.floor(b0/TP)-2);bj<=Math.min(c.N-1,Math.floor(b0/TP)+2);bj++){
        [[TR,TR+8],[TP-1,TR+8],[TR+8,TR],[TR+8,TP-1]].forEach(function(o){ var x=(c.x0+bi*TP+o[0])*VS+1, z=(c.z0+bj*TP+o[1])*VS+1, d=Math.hypot(x-p.x,z-p.z); if(d<60) L.push({d:d+6,x:x,y:(c.h+3.6)*VH,z:z,col:0xffe2a0,lt:'lamp'}); }); } } L.sort(function(a,b){ return a.d-b.d; }); }
  return L; };
var _lu0=lightsUpdate; lightsUpdate=function(dt){ if(S.fx===0){ return; } _lu0(dt); if(S.fx===1) lightPool.forEach(function(l,i){ if(i>=4) l.intensity=0; });
  if(S.fx>=3){ if(!fxHalos.length){ var cv=document.createElement('canvas'); cv.width=cv.height=64; var x=cv.getContext('2d'), gr=x.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,'rgba(255,240,200,0.9)'); gr.addColorStop(0.35,'rgba(255,210,140,0.35)'); gr.addColorStop(1,'rgba(255,200,120,0)'); x.fillStyle=gr; x.fillRect(0,0,64,64); var tx=new T.CanvasTexture(cv);
      for(var i=0;i<lightPool.length;i++){ var s=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthWrite:false,blending:T.AdditiveBlending})); s.scale.set(5,5,1); scene.add(s); fxHalos.push(s); } }
    lightPool.forEach(function(l,i){ var h=fxHalos[i]; if(!h) return; h.visible=l.intensity>0.2&&curTheme.night>0.3; if(h.visible){ h.position.copy(l.position); h.material.color.setHex(l.color.getHex()); var k=2.5+l.intensity*1.6; h.scale.set(k,k,1); } }); }
  else fxHalos.forEach(function(h){ h.visible=false; }); };
setTimeout(applyFx,0);
