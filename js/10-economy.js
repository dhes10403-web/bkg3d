/* 積木創作家 3D 模組 10-economy：經營、公司、帳號 */

/* ================= v38 政府體系・行業證照・從政・警界・廉政司法（參考台灣政府體制；遊戲虛構情節） ================= */
var G38_KEY=LS+'g38';
function g38Default(){ return {v:1,clock:0,dirty:0,dirtyTot:0,hidden:0,heat:0,rep:10,merit:0,rec:0,jail:0,lic:{},pol:null,polMax:-1,cop:null,copMax:-1,camp:null,cs:null,ev:[],off:{},co:[],goods:{},esc:[],orders:[],
  mods:{eth:0,ia:0,just:0,fee:1,justT:0,feeT:0,boostT:0,boost:1,ethT:0,iaT:0},crew:0,ach:{},log:[],cd:{},opts:{licOn:true,ev:true},gf:0,salT:0,netT:0,evT:0,offerT:0,tipT:0,dutyT:0,crony:0,fled:0}; }
var G38=null;
function g38Load(){ var o=null; try{ o=JSON.parse(localStorage.getItem(G38_KEY)||'null'); }catch(e){ bkgErr(e,'g38 load'); } var d=g38Default();
  if(!o||typeof o!=='object') o=d; else Object.keys(d).forEach(function(k){ if(o[k]===undefined||o[k]===null&&d[k]!==null&&typeof d[k]==='object') o[k]=d[k]; });
  if(!Array.isArray(o.ev)) o.ev=[]; if(!Array.isArray(o.co)) o.co=[]; if(!Array.isArray(o.log)) o.log=[]; if(!Array.isArray(o.esc)) o.esc=[]; if(!Array.isArray(o.orders)) o.orders=[];
  ['dirty','dirtyTot','hidden','heat','rep','merit','rec','jail','clock'].forEach(function(k){ o[k]=+o[k]||0; }); G38=o; }
function g38Save(){ try{ localStorage.setItem(G38_KEY,JSON.stringify(G38)); }catch(e){ bkgErr(e,'g38 save'); } }
g38Load();
function fm(n){ return fmtB(n); }
function g38log(t){ G38.log.unshift({t:Math.round(G38.clock),m:t}); if(G38.log.length>60) G38.log.length=60; }
function clamp38(v,a,b){ return Math.max(a,Math.min(b,v)); }
function rnd38(a,b){ return a+Math.random()*(b-a); }
function payClean(v,why,quiet){ v=Math.round(v); if((CAR.money||0)<v){ toast('\uD83D\uDCB0 錢不夠（需要 '+fm(v)+'，你有 '+fm(CAR.money||0)+'）'); snd('err'); return false; } CAR.money-=v; try{ carSave(); carHud(); }catch(e){ bkgErr(e,'g38 pay'); } if(why&&!quiet) toast('\uD83D\uDCB8 '+why+'：-'+fm(v)); return true; }
function gainClean(v,why,quiet){ v=Math.round(v); if(v<=0) return; CAR.money=(CAR.money||0)+v; try{ carSave(); carHud(); }catch(e){ bkgErr(e,'g38 gain'); } if(!quiet){ snd('pick'); if(why) toast('\uD83D\uDCB0 '+why+'：+'+fm(v)); } }
/* 付錢：黑錢優先（賄賂、買票都可以用黑錢），不夠再用乾淨的錢 */
function payAny(v,why){ v=Math.round(v); var d=Math.min(G38.dirty,v), c=v-d; if((CAR.money||0)<c){ toast('\uD83D\uDCB0 錢不夠（需要 '+fm(v)+'：黑錢 '+fm(G38.dirty)+'＋現金 '+fm(CAR.money||0)+'）'); snd('err'); return false; }
  G38.dirty-=d; if(c) CAR.money-=c; try{ carSave(); carHud(); }catch(e){ bkgErr(e,'g38 payAny'); } if(why) toast('\uD83D\uDCB8 '+why+'：-'+fm(v)+(d?'（黑錢 '+fm(d)+'）':'')); return {d:d,c:c}; }
function refundAny(r){ if(!r) return; G38.dirty+=r.d; if(r.c) CAR.money+=r.c; try{ carSave(); carHud(); }catch(e){ bkgErr(e,'g38 refund'); } }
function gainDirty(v,why){ v=Math.round(v); if(v<=0) return; G38.dirty+=v; G38.dirtyTot+=v; snd('pick'); if(why) toast('\uD83E\uDDE7 '+why+'：黑錢 +'+fm(v)); achCheck(); }
function heat(n,why){ var o=G38.heat; G38.heat=clamp38(G38.heat+n,0,100); if(n>=8&&why) toast('\uD83D\uDC40 '+why+'（被查風險 '+Math.round(o)+'→'+Math.round(G38.heat)+'%）'); }
function inJail(){ return G38.jail>G38.clock; }
/* ---- 人名、各城市官員（每個世界、每座城市固定；被抓或撤換會換人） ---- */
var SUR38='陳林黃張李王吳劉蔡楊許鄭謝郭洪曾邱廖賴周徐蘇葉莊呂江何蕭羅高'.split(''), GIV38='志明國華文俊建宏家偉淑美麗雅婷怡冠宇承翰信德正忠義嘉振榮金水坤輝'.split('');
function hrand(s){ var h=2166136261>>>0; s=String(s); for(var i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } return function(){ h^=h<<13; h>>>=0; h^=h>>>17; h^=h<<5; h>>>=0; return (h%100000)/100000; }; }
function g38name(r){ return SUR38[Math.floor(r()*SUR38.length)]+GIV38[Math.floor(r()*GIV38.length)]+GIV38[Math.floor(r()*GIV38.length)]; }
var OFFP=[{k:'clerk',n:'建管處承辦員',lv:1},{k:'chief',n:'經濟發展局長',lv:2},{k:'eth',n:'市府政風處長',lv:2},{k:'cou',n:'市議會議長',lv:3},{k:'pchief',n:'警察局長',lv:3},{k:'ia',n:'警察局督察長',lv:2},{k:'pros',n:'地檢署檢察官',lv:3},{k:'mayor',n:'市長',lv:4}];
var NATP=[{k:'pres',n:'總統',lv:6},{k:'pm',n:'行政院長',lv:5},{k:'mj',n:'法務部長',lv:5},{k:'aac',n:'法務部廉政署長',lv:4},{k:'npa',n:'內政部警政署長',lv:4},{k:'cy',n:'監察院監察委員',lv:4}];
var BREF=[0,600,3000,12000,60000,300000,1500000];
function offMake(seed,P,gen){ var r=hrand(seed+'#'+P.k+'#'+gen); return {k:P.k,n:P.n,lv:P.lv,nm:g38name(r),hon:Math.round((0.05+r()*0.9)*100)/100,rel:0,gen:gen}; }
function offs(town){ var key=S.seed+'|'+town, o=G38.off[key]; if(!o){ o={}; OFFP.forEach(function(P){ o[P.k]=offMake(key,P,1); }); G38.off[key]=o; } return o; }
function nat(){ var key=S.seed+'|國', o=G38.off[key]; if(!o){ o={}; NATP.forEach(function(P){ o[P.k]=offMake(key,P,1); }); G38.off[key]=o; } return o; }
function offReplace(town,k,honLo,honHi){ var key=town?S.seed+'|'+town:S.seed+'|國', o=town?offs(town):nat(), P=(town?OFFP:NATP).filter(function(p){ return p.k===k; })[0]; var n=offMake(key,P,(o[k].gen||1)+1); if(honLo!==undefined) n.hon=Math.round(rnd38(honLo,honHi)*100)/100; o[k]=n; return n; }
/* ---- 政府服務中心：每座城市市中心旁的一個街廓改成廣場＋政府大樓 ---- */
ACC.govSign=(function(){ var c=document.createElement('canvas'); c.width=512; c.height=96; var x=c.getContext('2d'); x.fillStyle='#14324f'; x.fillRect(0,0,512,96); x.strokeStyle='#e8c66a'; x.lineWidth=6; x.strokeRect(6,6,500,84);
  x.fillStyle='#fff'; x.font='bold 52px sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText('政府服務中心',256,50); var t=new T.CanvasTexture(c); return SM({map:t,roughness:0.5,emissive:0x0a1a2a}); })();
ACC.govFlag=SM({color:0x2a62c9,roughness:0.6,side:T.DoubleSide});
D('GOVC','政府服務中心 20×16（申辦證照・公司登記・參選・檢舉）','fact',20,16,30,function(){ var p=[];
  p.push([bx(19.6,0.8,13.2,0,0.4,-1.4),1]); for(var i=0;i<3;i++) p.push([bx(12.4-i*0.4,0.27*(3-i),0.9,0,0.135*(3-i),5.65+i*0.8),1]);
  p.push([bx(16,6.4,8.6,0,4.0,-3.0),0]); p.push([bx(16.3,0.3,8.9,0,1.0,-3.0),1]); p.push([bx(16.3,0.3,8.9,0,4.0,-3.0),1]);
  [-1,1].forEach(function(f){ var zf=f>0?1.32:-7.32; for(var fl=0;fl<2;fl++) for(var w=0;w<7;w++){ var x=-6.6+w*2.2; if(f>0&&Math.abs(x)<2.5&&fl===0) continue; p.push([bx(1.3,1.8,0.08,x,2.25+fl*3.0,zf),5]); p.push([bx(1.5,0.12,0.12,x,1.3+fl*3.0,zf+f*0.05),1]); } });
  [-1,1].forEach(function(s){ for(var fl=0;fl<2;fl++) for(var w=0;w<3;w++) p.push([bx(0.08,1.8,1.4,s*8.02,2.25+fl*3.0,-5.6+w*2.6),5]); });
  p.push([bx(3.2,3.0,0.1,0,2.3,1.34),7]); p.push([bx(0.08,3.0,0.12,0,2.3,1.4),3]);
  for(var c=0;c<6;c++){ var cx=-5.0+c*2.0; p.push([cyl(0.36,0.4,5.0,14,cx,3.3,4.6),1]); p.push([bx(0.95,0.3,0.95,cx,0.95,4.6),1]); p.push([bx(0.95,0.3,0.95,cx,5.9,4.6),1]); }
  p.push([bx(12.6,0.7,4.4,0,6.4,3.2),0]); p.push([bx(12.8,0.18,4.6,0,6.82,3.2),1]);
  var sh=new T.Shape(); sh.moveTo(-6.3,0); sh.lineTo(6.3,0); sh.lineTo(0,1.9); sh.closePath(); var g=new T.ExtrudeGeometry(sh,{depth:0.5,bevelEnabled:false}); g.translate(0,6.9,4.9); p.push([g,0]);
  p.push([bx(7.2,1.2,0.1,0,6.35,5.43),6]);
  p.push([bx(16.8,0.4,9.4,0,7.4,-3.0),2]); p.push([bx(9.6,2.6,5.6,0,8.9,-3.4),0]); p.push([bx(10.2,0.35,6.2,0,10.35,-3.4),2]);
  for(var w2=0;w2<4;w2++) p.push([bx(1.2,1.4,0.08,-3.3+w2*2.2,8.9,-0.58),5]);
  p.push([cyl(1.7,2.0,1.0,16,0,11.0,-3.4),1]); p.push([sph(1.75,0,11.4,-3.4,16,8),2]);
  [-1,1].forEach(function(s){ p.push([cyl(0.09,0.11,9.4,8,s*8.6,5.5,6.9),3]); p.push([sph(0.18,s*8.6,10.25,6.9,8,6),3]); p.push([bx(0.04,1.3,2.1,s*8.6,9.4,5.8),4]);
    p.push([bx(1.2,0.5,1.2,s*6.6,1.05,6.9),1]); p.push([sph(0.6,s*6.6,1.6,6.9,10,6),8]); });
  return {parts:p}; },{acc:[ACC.white,ACC.dark,ACC.steel,ACC.govFlag,ACC.glass,ACC.govSign,ACC.black,ACC.leaf],dc:8,gov:1});
function govBlock(c){ var m=Math.floor((c.N-1)/2); return [m,m+1]; }
function govPos(c){ var gb=govBlock(c); return {x:(c.x0+gb[0]*TP+TR+2)*VS+3, z:(c.z0+gb[1]*TP+TR+2)*VS+5, y:(c.h+1)*VH, Y:Math.round((c.h+1)*VH/PH)}; }
var _townBlock38=townBlock; townBlock=function(c,bi,bj){ var gb=govBlock(c); if(bi===gb[0]&&bj===gb[1]){ c.bl=c.bl||{}; var key='b'+bi+','+bj; if(!c.bl[key]) c.bl[key]={kind:'gov',bs:[]}; return c.bl[key]; } return _townBlock38(c,bi,bj); };
var _townSpawn38=townSpawn; townSpawn=function(ch){ _townSpawn38(ch); try{ var ox=ch.cx*CH, oz=ch.cz*CH, c=null;
    [[0,0],[15,0],[0,15],[15,15],[8,8]].forEach(function(o){ var t=townAt(ox+o[0],oz+o[1]); if(t&&t.d===0) c=t.c; }); if(!c) return;
    var gp=govPos(c), vx=Math.floor(gp.x/VS), vz=Math.floor(gp.z/VS); if(vx<ox||vx>=ox+CH||vz<oz||vz>=oz+CH) return; var id='G'+c.i+','+c.j; if(townDone.has(id)) return; townDone.add(id);
    addPiece({t:'GOVC',x:gp.x,y:gp.Y,z:gp.z,r:0,c:8,m:0},true); }catch(e){ bkgErr(e,'g38 townSpawn'); } };
var GOVL=[], govScanT=0, govLabels={}, G38N=null;
function govScan(){ GOVL=[]; pieces.forEach(function(p){ if(p.t==='GOVC') GOVL.push(p); }); }
function govTownName(x,z){ var t=townAt(Math.floor(x/VS),Math.floor(z/VS)); if(t) return t.c.name; var L=nearestTowns(x,z,1)[0]; return L?L.c.name:'本地'; }
function govNear(){ var P=PP(), best=null; GOVL.forEach(function(p){ var d=Math.hypot(p.x+10-P.x,p.z+8-P.z); if(d<19&&(!best||d<best.d)) best={p:p,d:d}; }); return best?{p:best.p,town:govTownName(best.p.x+10,best.p.z+8)}:null; }
function govLabelTick(){ var P=PP(), keep={}; GOVL.forEach(function(p){ var k=p.x+','+p.y+','+p.z, d=Math.hypot(p.x+10-P.x,p.z+8-P.z); if(d>160) return; keep[k]=1; var s=govLabels[k];
    if(!s){ s=govLabels[k]=m37label('\uD83C\uDFDB '+govTownName(p.x+10,p.z+8)+' 政府服務中心','#ffcf33'); s.scale.set(14,3.1,1); s.position.set(p.x+10,p.y*PH+15,p.z+8); } });
  Object.keys(govLabels).forEach(function(k){ if(keep[k]) return; var s=govLabels[k]; scene.remove(s); if(s.material.map) s.material.map.dispose(); s.material.dispose(); delete govLabels[k]; }); }
function navToGov(){ var P=PP(), L=nearestTowns(P.x,P.z,1)[0]; if(!L){ toast('附近找不到城市'); return; } var c=L.c, gp=govPos(c), X=gp.x+10, Z=gp.z+20;
  if(S.mode==='creative'&&!S.driving){ getChunk(Math.floor(X/VS/CH),Math.floor(Z/VS/CH)); if(S.walking) spawnHeroAt(X,Z,gp.y+2); cam.target.set(X,gp.y,Z); toast('\uD83C\uDFDB 已前往 '+c.name+' 政府服務中心'); }
  else { navTarget={n:c.name+' 政府服務中心',x:X,y:gp.y,z:Z}; toast('\uD83E\uDDED 導航到 '+c.name+' 政府服務中心（小地圖有方向）'); } }
/* ---- 行業證照 ---- */
var LIC38={
  cons:{n:'營造業登記證（土木包工業）',fee:3000,q:'cons',d:'承包施工、整地、重鋪路面、道路工程、建築承包'},
  build:{n:'建造執照（都市開發）',fee:4000,q:'cons',d:'城市分區規劃與興建建築'},
  freight:{n:'汽車貨運業營業執照',fee:2500,q:'traffic',d:'物流訂單、貨運司機'},
  transit:{n:'汽車客運業營業執照',fee:3000,q:'traffic',d:'經營公車／鐵道路線、公車司機'},
  taxi:{n:'計程車駕駛人執業登記證',fee:600,q:'traffic',d:'計程車司機'},
  repair:{n:'汽車修理業登記',fee:1500,q:'safety',d:'修車廠接單、拖吊技師'},
  farm:{n:'農業經營登記（農地農用）',fee:300,q:'farm',d:'出售農作物、農夫'},
  waste:{n:'甲級廢棄物清除許可',fee:3500,q:'waste',d:'經營資源回收場'},
  mine:{n:'礦業執照（採礦權）',fee:8000,q:'mine',d:'成立採礦公司、申請礦區、礦工'},
  biz:{n:'營利事業登記',fee:800,q:'biz',d:'擺攤、外送、生意人'},
  emt:{n:'緊急救護技術員（EMT）證書',fee:800,q:'safety',d:'救護員'},
  fire:{n:'消防人員任用資格',fee:0,q:'safety',d:'消防員'},
  police:{n:'警察人員任用資格（警察特考）',fee:0,q:'police',d:'警察工作，也是加入警界、一路升到探長的第一步'}};
var CAR2LIC={police:'police',medic:'emt',fire:'fire',tow:'repair',road:'cons',builder:'cons',taxi:'taxi',bus:'transit',truck:'freight',farmer:'farm',miner:'mine',biz:'biz'};
var QZ38={
  traffic:[['看到前方施工的箭頭看板指向左邊，應該？',['提早減速，依指示往左變換車道','加速通過施工區','停在施工區前面等'],0],['職業駕駛載客、載貨前，最重要的是？',['持有合格駕照並做好車輛檢查','趕時間就不用檢查','喝一點酒提神'],0],['貨車載運貨物應該？',['不超載，貨物綁緊固定','載越多越賺','只要沒被看到就可以超載'],0]],
  cons:[['在道路上施工前，應該先做什麼？',['擺設交通錐、警示標誌與交維車輛','直接開挖比較快','等車少時再隨便擺'],0],['進入工地應該配戴？',['安全帽與反光背心','墨鏡','拖鞋'],0],['刨除舊柏油後，接下來通常是？',['鋪設新的瀝青再用壓路機壓實','直接開放通車','灑水就好'],0]],
  safety:[['發現有人倒地沒有反應、也沒有正常呼吸，應該？',['叫救護車並開始胸部按壓（CPR）','先拍照','讓他自己休息'],0],['修車時要把車子頂高，應該？',['用安全支架撐住，不能只靠千斤頂','只用千斤頂就好','先躺到車底再頂'],0],['電器起火時應該？',['先切斷電源，再用適合的滅火器','直接潑水','打開窗戶就好'],0]],
  farm:[['噴灑農藥之後，什麼時候可以採收？',['過了安全採收期才可以','噴完馬上採最新鮮','什麼時候都可以'],0],['農地依法主要應該做什麼用途？',['農業使用','蓋工廠出租','堆放廢棄物'],0]],
  waste:[['寶特瓶回收前應該？',['倒空、稍微沖洗再回收','裝著飲料直接丟','和廚餘一起丟'],0],['清運廢棄物的車輛應該？',['依許可運到合法的處理場','倒在空地就好','倒進河裡'],0]],
  mine:[['在礦區開採前，必須先取得？',['礦業權與相關許可','什麼都不用','村長口頭同意就好'],0],['在河川任意挖取砂石（盜採砂石）會怎樣？',['違法，還可能危害橋墩與河道安全','合法又環保','晚上挖就沒關係'],0]],
  biz:[['做生意收到的錢應該？',['依法開立發票或收據並申報','不用報稅','只收現金就不用管'],0],['在路邊擺攤之前應該？',['確認是合法攤位或取得許可','擋住人行道也沒關係','佔用車道最好'],0]],
  police:[['公務員收受和職務有關的金錢或好處，是？',['違法的貪污行為','合法的小費','金額小就沒事'],0],['警察執行職務時應該？',['依法行政、公正執法','看心情決定','收錢就放人'],0],['民眾發現公務員貪污，可以向哪裡檢舉？',['法務部廉政署或機關的政風單位','只能放在心裡','網路匿名罵一罵就好'],0]]};
function licFee(k){ return Math.round(LIC38[k].fee*(G38.mods.fee||1)); }
function licOK(k){ if(!G38.opts.licOn) return true; var L=G38.lic[k]; return !!(L&&!L.rev); }
function licGrant(k,shady,quiet){ G38.lic[k]={s:shady?'shady':'ok',t:Math.round(G38.clock)}; g38log((shady?'\uD83E\uDDE7 用紅包取得 ':'\uD83E\uDEAA 考取 ')+LIC38[k].n); if(!quiet) toast((shady?'\uD83E\uDDE7 承辦「通融」核發：':'\uD83E\uDEAA 取得證照：')+LIC38[k].n); g38Save(); }
function licRevoke(k,why){ if(!G38.lic[k]) return; delete G38.lic[k]; g38log('❌ 撤銷 '+LIC38[k].n+'（'+why+'）'); }
/* 用「通融」拿到的證照：每次營業都有風險，政風稽查可能抓到 */
function shadyUse(k){ heat(1); if(Math.random()>0.03) return; var town=govTownName(PP().x,PP().z), o=offs(town).eth;
  if(o.hon>0.7){ licRevoke(k,'政風稽查發現是關說取得'); caseAdd(22,'以不法方式取得'+LIC38[k].n); heat(15,'政風稽查'); toast('\uD83D\uDEA8 政風稽查：你的「'+LIC38[k].n+'」是關說來的，已被撤銷並移送！'); }
  else { var r=payAny(Math.round(BREF[2]*0.4),'塞紅包給稽查人員'); if(r){ heat(3); o.rel+=3; } else { licRevoke(k,'稽查'); caseAdd(15,'無照營業'); } } }
/* 每種行業開工前都會檢查證照；沒有證照就不能施作，除非塞紅包 */
function needLic(k,again){ if(inJail()){ toast('⛓ 你正在服刑，還不能營業（剩 '+Math.ceil(G38.jail-G38.clock)+' 秒）'); snd('err'); return false; }
  if(licOK(k)){ if(G38.lic[k]&&G38.lic[k].s==='shady') shadyUse(k); return true; }
  var L=LIC38[k], near=govNear(), amt=Math.round((licFee(k)+BREF[1])*(near?1.6:2.4));
  choice('\uD83E\uDEAA 需要「'+L.n+'」','沒有這張證照不能施作（'+L.d+'）。',[
    {l:near?'\uD83C\uDFDB 現在就在政府中心申辦':'\uD83C\uDFDB 到政府中心申辦',s:'考試＋規費 '+fm(licFee(k))+(near?'':'，會導航到最近的政府服務中心'),fn:function(){ if(near){ g38open('lic'); } else navToGov(); }},
    {l:'\uD83E\uDDE7 塞紅包請人「通融」',s:'約 '+fm(amt)+(near?'（直接給承辦員）':'（找白手套代辦，比較貴）')+'，免考免排隊；之後營業可能被稽查抓到',fn:function(){ var town=near?near.town:govTownName(PP().x,PP().z), o=offs(town).clerk;
      bribe(o,amt,'通融核發'+L.n,function(){ licGrant(k,true); if(again) setTimeout(again,300); }); }},
    {l:'取消',fn:function(){}}]); return false; }
var _ss38=startShift; startShift=function(id){ var k=CAR2LIC[id]; if(k&&!needLic(k,function(){ startShift(id); })) return; _ss38(id); if(id==='police'&&!G38.cop){ copJoin(govTownName(PP().x,PP().z),true); } };
var _conNew38=conNew; conNew=function(kind){ if(!needLic('cons',function(){ conNew(kind); })) return; return _conNew38(kind); };
var _ordTake38=ordTake; ordTake=function(i){ if(!needLic('freight',function(){ ordTake(i); })) return; return _ordTake38(i); };
var _repJob38=repJob; repJob=function(){ if(!needLic('repair',function(){ repJob(); })) return; return _repJob38(); };
var _traNew38=traNew; traNew=function(kind){ if(!needLic('transit',function(){ traNew(kind); })) return; return _traNew38(kind); };
var _cityZone38=cityZone; cityZone=function(t){ if(!needLic('build',function(){ cityZone(t); })) return; return _cityZone38(t); };
var _sellCrops38=v37SellCrops; v37SellCrops=function(gw,gc){ if(G38.opts.licOn&&!licOK('farm')){ toast('\uD83C\uDF3E 沒有「農業經營登記」不能賣作物（到政府中心申辦，作物先留在車上）'); return false; } return _sellCrops38(gw,gc); };
/* ---- 行賄與調查 ---- */
function bribe(o,amt,purpose,onOk){ var r=payAny(amt,'紅包給 '+o.n+' '+o.nm); if(!r) return false; var ref=BREF[o.lv]||600;
  var p=0.32+Math.min(0.5,amt/ref*0.3)+o.rel/200-o.hon*0.6+(G38.pol?0.06:0)+(G38.cop&&G38.cop.r>=3?0.06:0);
  if(Math.random()<p){ o.rel=Math.min(100,o.rel+6); heat(4+o.lv*2.5,'行賄'+o.n); g38log('\uD83E\uDDE7 送 '+o.n+' '+o.nm+' '+fm(amt)+'：'+purpose); snd('pick'); onOk(); g38Save(); return true; }
  if(o.hon>0.78){ heat(18,'行賄被拒'); caseAdd(25,'向'+o.n+o.nm+'行賄（對方向政風檢舉）'); toast('\uD83D\uDE31 '+o.nm+' 拒收紅包，還向政風單位檢舉你！紅包被扣作證物'); g38log('\uD83D\uDE31 行賄 '+o.nm+' 失敗被檢舉'); snd('err'); }
  else { refundAny(r); o.rel=Math.max(-50,o.rel-4); toast('\uD83D\uDE45 '+o.nm+' 沒收（嫌太少或怕被抓），紅包退回'); }
  g38Save(); return false; }
/* 人脈保護：跟本地政風、檢察官、督察交情好，調查會變慢；黑道保護傘、高階警官也有效 */
function protNet(){ var town=(G38.cop&&G38.cop.town)||(G38.pol&&G38.pol.town)||govTownName(PP().x,PP().z), O=offs(town), f=1; ['eth','pros','ia'].forEach(function(k){ if(O[k].rel>=60) f*=0.75; }); if(G38.cop&&G38.cop.r>=4) f*=0.8; if(G38.gang&&G38.gang.umbT>G38.clock) f*=0.5; return f; }
function tipOff(){ var town=(G38.cop&&G38.cop.town)||govTownName(PP().x,PP().z), O=offs(town), who=null; ['eth','pros','ia','pchief'].forEach(function(k){ if(!who&&O[k].rel>=50) who=O[k]; }); if(!who&&G38.cop&&G38.cop.r>=3) who={n:'警界',nm:'老同事'}; if(!who&&G38.gang&&G38.gang.r>=2) who={n:'道上',nm:'兄弟'};
  if(who){ toast('\uD83D\uDCDE '+who.n+' '+who.nm+' 通風報信：「'+(G38.cs?G38.cs.ag:'檢調')+'開始查你了，最近低調點」'); g38log('\uD83D\uDCDE 收到風聲：被立案調查'); } }
function agencyName(){ return G38.cop?'警察局督察室':G38.pol?'法務部廉政署':'法務部調查局'; }
function caseAdd(ev,why){ if(!G38.cs){ G38.cs={ag:agencyName(),st:0,ev:0,t:G38.clock,why:[],trial:0}; g38log('\uD83D\uDD75 '+G38.cs.ag+' 暗中立案調查'); } var c=G38.cs; c.ev=clamp38(c.ev+ev,0,100); if(c.why.indexOf(why)<0) c.why.push(why); if(c.why.length>8) c.why.shift(); }
var CASE38=['祕密蒐證','約談到案','搜索扣押','起訴審判'];
function legImmune(){ return G38.pol&&POL38[G38.pol.o].k==='leg'&&(G38.clock%600)<400; }
function g38CaseTick(){ var c=G38.cs, m=G38.mods, prot=(G38.cop?(m.iaT>G38.clock?0.45:1):(m.ethT>G38.clock?0.45:1))*(m.justT>G38.clock?0.5:1);
  prot*=protNet(); if(!c){ if(G38.heat<25) return; var p=Math.pow((G38.heat-20)/80,2)*0.025*prot; if(G38.dirty>5e6) p+=0.001; if(Math.random()<p){ caseAdd(5+G38.heat/8,'可疑金流'); tipOff(); } return; }
  c.ev=clamp38(c.ev+(G38.heat/100*0.7-0.3)*prot,0,100);
  if(c.ev<=0&&c.st<3){ g38log('\uD83D\uDCC4 '+c.ag+' 查無實證，簽結'); toast('\uD83D\uDCC4 調查簽結（不起訴），風聲過了'); G38.cs=null; return; }
  if(c.st===0&&c.ev>=30){ c.st=1; snd('err'); toast('\uD83D\uDCE8 '+c.ag+' 寄來通知：請你到案說明（約談）'); g38log('\uD83D\uDCE8 被約談'); }
  else if(c.st===1&&c.ev>=55){ if(legImmune()){ if(!c._imm){ c._imm=1; toast('\uD83C\uDFDB 立法院會期中，不逮捕特權擋下了搜索'); } return; } c.st=2; var seize=Math.round(G38.dirty*0.4); G38.dirty-=seize; snd('crash'); toast('\uD83D\uDE93 檢調大搜索！扣押黑錢 '+fm(seize)); g38log('\uD83D\uDE93 被搜索，扣押 '+fm(seize)); heat(10); }
  else if(c.st===2&&c.ev>=75){ if(legImmune()) return; c.st=3; c.trial=G38.clock+60; toast('⚖ 檢察官起訴了！60 秒後宣判'); g38log('⚖ 被起訴'); }
  else if(c.st===3&&G38.clock>=c.trial){ verdict(); } }
function verdict(){ var c=G38.cs, guilty=c.ev+rnd38(-12,12)>=68; G38.cs=null;
  if(!guilty){ heat(-30); G38.rep=clamp38(G38.rep+4,0,100); toast('⚖ 判決無罪！'); g38log('⚖ 判決無罪'); snd('pick'); return; }
  var fine=Math.round(Math.min((CAR.money||0)*0.3,5e6)), lost=G38.dirty, yrs=Math.round(1+c.ev/12); CAR.money-=fine; G38.dirty=0; G38.rec++; G38.rep=clamp38(G38.rep-30,0,100);
  var lostJob=[]; if(G38.pol){ lostJob.push(POL38[G38.pol.o].n); G38.pol=null; } if(G38.cop){ lostJob.push(COP38[G38.cop.r].n); G38.cop=null; } G38.camp=null;
  Object.keys(G38.lic).forEach(function(k){ if(G38.lic[k].s==='shady') licRevoke(k,'判決確定'); });
  G38.jail=G38.clock+120+c.ev*2; G38.heat=10; try{ carSave(); carHud(); }catch(e){ bkgErr(e,'verdict'); }
  choice('⚖ 有罪判決','依貪污治罪條例等罪名判刑 '+yrs+' 年（遊戲中服刑 '+Math.round(G38.jail-G38.clock)+' 秒）。沒收犯罪所得 '+fm(lost)+'、罰金 '+fm(fine)+(lostJob.length?'，並解除 '+lostJob.join('、')+' 職務':'')+'。用「通融」取得的證照全部撤銷。藏在海外的錢沒有被查到。',[{l:'⛓ 入監服刑',fn:function(){}}]);
  g38log('⛓ 判刑 '+yrs+' 年，沒收 '+fm(lost)); snd('crash'); g38Save(); }
/* ---- 從政（里長 → 市議員 → 市長 → 立法委員 → 行政院長 → 總統） ---- */
var POL38=[{k:'li',n:'里長',sal:150,dep:1000,rep:5,riv:30,votes:3000,need:-1},{k:'cou',n:'市議員',sal:500,dep:8000,rep:18,riv:40,votes:60000,need:0},{k:'mayor',n:'市長',sal:1500,dep:40000,rep:35,riv:50,votes:600000,need:1},
  {k:'leg',n:'立法委員',sal:2500,dep:80000,rep:45,riv:52,votes:180000,need:1},{k:'pm',n:'行政院長',sal:5000,app:1,rep:55,need:2},{k:'pres',n:'總統',sal:9000,dep:300000,rep:65,riv:58,votes:13000000,need:2}];
var COP38=[{n:'警員',m:0,sal:120},{n:'巡佐',m:120,sal:200},{n:'小隊長',m:350,sal:320},{n:'偵查隊長（探長）',m:800,sal:500},{n:'分局長',m:1600,sal:800},{n:'警察局長',m:3200,sal:1300},{n:'警政署長',m:6500,sal:2200}];
var TERM38=1200;
function polTitle(){ var a=[]; if(G38.pol) a.push((G38.pol.town&&POL38[G38.pol.o].k!=='pres'&&POL38[G38.pol.o].k!=='pm'&&POL38[G38.pol.o].k!=='leg'?G38.pol.town:'')+POL38[G38.pol.o].n); if(G38.cop) a.push(G38.cop.town+COP38[G38.cop.r].n); return a.join('・')||'平民'; }
function cd38(k,s){ var t=G38.cd[k]||0; if(t>G38.clock) return Math.ceil(t-G38.clock); if(s) G38.cd[k]=G38.clock+s; return 0; }
function campStart(o,town,bonus){ var P=POL38[o]; if(inJail()){ toast('⛓ 服刑中不能參選'); return; } if(G38.camp){ toast('\uD83D\uDDF3 你已經在選舉中'); return; }
  if(G38.rec>0&&o>=2){ toast('⚖ 有貪污前科，依法不能登記參選'+P.n); return; }
  if(G38.polMax<P.need){ toast('\uD83D\uDDF3 資歷不夠：要先當過'+POL38[P.need].n); return; } if(G38.rep<P.rep){ toast('\uD83D\uDDF3 聲望不夠（需要 '+P.rep+'，你有 '+Math.round(G38.rep)+'）'); return; }
  function go(){ if(!payClean(P.dep,'選舉保證金')) return; var r=hrand(S.seed+':riv:'+o+':'+Math.round(G38.clock)); G38.camp={o:o,town:town,sup:clamp38(18+G38.rep*0.45-P.riv*0.25+(bonus||0)+(P.k==='pres'&&G38.partyNom?12:0)+rnd38(-3,3),5,70),riv:g38name(r),end:G38.clock+150,bought:0};
    g38log('\uD83D\uDDF3 登記參選 '+(o<=2?town:'')+P.n); toast('\uD83D\uDDF3 登記參選'+P.n+'！150 秒後投票，快去拜票造勢'); g38Save(); g38render(); }
  if(G38.cop){ choice('\uD83D\uDDF3 參選需要辭去警職','依法公務員參選要先辭職。辭去「'+COP38[G38.cop.r].n+'」並參選'+P.n+'？',[{l:'辭職參選',fn:function(){ G38.cop=null; go(); }},{l:'取消',fn:function(){}}]); return; } go(); }
function campAct(a){ var C=G38.camp; if(!C) return; var P=POL38[C.o], cdk='c_'+a, s=0;
  if(a==='street'){ if(C.o<=2&&govTownName(PP().x,PP().z)!==C.town&&!govNear()){ toast('\uD83D\uDEB6 掃街要到 '+C.town+' 才有用'); return; } if((s=cd38(cdk))){ toast('⏳ '+s+' 秒後再掃街'); return; } cd38(cdk,18); C.sup+=rnd38(1.5,3.5); G38.rep+=0.5; toast('\uD83D\uDE47 掃街拜票，握手、發面紙… 支持度上升'); }
  else if(a==='rally'){ if((s=cd38(cdk))){ toast('⏳ '+s+' 秒後再辦'); return; } if(!payClean(Math.round(P.dep*0.3),'造勢晚會')) return; cd38(cdk,40); C.sup+=rnd38(4,7); toast('\uD83C\uDFA4 造勢晚會人山人海！'); }
  else if(a==='ad'){ if((s=cd38(cdk))){ toast('⏳ '+s+' 秒後再買'); return; } if(!payClean(Math.round(P.dep*0.15),'網路與電視廣告')) return; cd38(cdk,25); C.sup+=rnd38(2,4); }
  else if(a==='buy'){ if((s=cd38(cdk))){ toast('⏳ '+s+' 秒後'); return; } if(!payAny(Math.round(P.dep*0.5),'買票（賄選）')) return; cd38(cdk,15); C.sup+=rnd38(6,10); C.bought++; heat(14,'賄選');
    var eth=offs(C.town||govTownName(PP().x,PP().z)).pros; if(Math.random()<0.06+eth.hon*0.15){ C.sup-=6; caseAdd(30,'賄選'); toast('\uD83D\uDEA8 查賄小組抓到你的樁腳在發錢！上新聞了'); g38log('\uD83D\uDEA8 賄選被查獲'); } }
  else if(a==='smear'){ if((s=cd38(cdk))){ toast('⏳ '+s+' 秒後'); return; } cd38(cdk,30); if(Math.random()<0.65){ C.sup+=rnd38(3,5); toast('\uD83D\uDDDE 爆料對手 '+C.riv+' 的醜聞，對手支持度下滑'); } else { C.sup-=3; G38.rep-=3; toast('\uD83D\uDDDE 抹黑被拆穿，反而扣分'); } }
  else if(a==='drop'){ if(!payAny(P.dep*2,'私下「補償」對手退選')) return; heat(20,'收買對手退選'); if(Math.random()<0.35){ C.sup=99; toast('\uD83E\uDD1D 對手 '+C.riv+' 突然宣布退選！'); } else { toast('\uD83D\uDE45 對手不吃這套，錢收了沒退選'); } }
  else if(a==='quit'){ G38.camp=null; toast('退出選舉（保證金不退）'); }
  if(G38.camp) C.sup=clamp38(C.sup,1,99); g38Save(); g38render(); }
function campTick(){ var C=G38.camp; if(!C||G38.clock<C.end) return; var P=POL38[C.o], share=clamp38(C.sup+rnd38(-6,6),1,99.5), win=share>50, tot=P.votes*(0.62+Math.random()*0.12);
  var me=Math.round(tot*share/100), them=Math.round(tot-me); G38.camp=null; if(share>=10) gainClean(P.dep,'保證金退還',true);
  if(win){ G38.pol={o:C.o,town:C.town,t0:G38.clock,end:G38.clock+TERM38}; G38.polMax=Math.max(G38.polMax,C.o); G38.rep=clamp38(G38.rep+5,0,100); g38log('\uD83C\uDF89 當選 '+(C.o<=2?C.town:'')+P.n);
    if(P.k==='pres') nat().pres={k:'pres',n:'總統',lv:6,nm:'（你）',hon:0.5,rel:100,gen:99,me:1}; if(P.k==='mayor') offs(C.town).mayor.me=1; achCheck(); }
  else { G38.rep=clamp38(G38.rep-2,0,100); g38log('\uD83D\uDE1E 落選 '+P.n); }
  choice(win?'\uD83C\uDF89 當選！':'\uD83D\uDE1E 落選','開票結果：你 '+me.toLocaleString('en-US')+' 票（'+share.toFixed(1)+'%），對手 '+C.riv+' '+them.toLocaleString('en-US')+' 票。'+(win?'恭喜當選'+P.n+'，任期 '+Math.round(TERM38/60)+' 分鐘。':'下次再來！'),[{l:'好',fn:function(){ g38render(); }}]); snd(win?'pick':'err'); g38Save(); }
/* 職權：每個職位都有正當的施政，也有「在職權上取得利益」的灰色手段 */
var POWERS={
  li:[['serve','\uD83C\uDFD8 里民服務','聲望 +2',45],['petty','\uD83E\uDDF1 社區小工程發包給自己人','黑錢、風險 +6',60]],
  cou:[['ask','\uD83C\uDF99 市政總質詢','聲望 +3',45],['lobby','\uD83E\uDD1D 幫業者關說','黑錢、風險 +8',60],['budget','\uD83D\uDCBC 卡預算向市府要好處','大筆黑錢、風險 +14',120],['recall','\uD83D\uDDF3 發動罷免市長（奪權）','成功就能馬上參選市長',300]],
  mayor:[['tender','\uD83D\uDCE2 公開招標市政建設','聲望 +4',60],['rig','\uD83C\uDFAF 綁標給自己人','黑錢、風險 +15',90],['zone','\uD83D\uDDFA 都市計畫變更（炒地皮）','大筆黑錢、風險 +22',180],['eth','\uD83D\uDD01 撤換政風處長（換自己人）','10 分鐘內政風調查變慢',300],['party','\uD83D\uDC51 黨內逼宮（搶總統提名）','成功後參選總統支持度 +12',400]],
  leg:[['ask','\uD83C\uDF99 質詢行政院長','聲望 +4',45],['fee','\uD83D\uDCDC 修法調降證照規費','所有證照規費 6 折（10 分鐘）',300],['donor','\uD83D\uDCB0 收受不入帳的政治獻金','大筆黑錢、風險 +16',120],['noconf','⚔ 發動倒閣（不信任案）','需要大筆錢買票；成功可能被任命為行政院長',300],['party','\uD83D\uDC51 黨內逼宮（搶總統提名）','成功後參選總統支持度 +12',400]],
  pm:[['infra','\uD83C\uDFD7 推動重大建設','聲望 +6',60],['kick','\uD83D\uDCB4 重大建設回扣','巨額黑錢、風險 +20',150],['mj','\uD83D\uDD01 撤換法務部長','10 分鐘內所有調查減半',600]],
  pres:[['speech','\uD83C\uDFA4 國情報告','聲望 +6',60],['fund','\uD83D\uDDC4 國務機要費虛報核銷','巨額黑錢、風險 +22',150],['crony','\uD83E\uDD1D 任命自己人當行政院長','之後每分鐘有回扣',600],['intel','\uD83D\uDEF0 掌控情治系統','10 分鐘內政風與督察都放水',600],['pardon','\uD83D\uDD4A 特赦盟友','黨內與官場人脈大增',600]]};
function polAct(a){ var Pk=G38.pol&&POL38[G38.pol.o].k; if(!Pk){ toast('你沒有公職'); return; } if(inJail()) return; var row=(POWERS[Pk]||[]).filter(function(r){ return r[0]===a; })[0]; if(!row) return; var s=cd38('p_'+a); if(s){ toast('⏳ '+s+' 秒後才能再做'); return; }
  var town=G38.pol.town||govTownName(PP().x,PP().z), sc=[1,4,15,40,120,350][G38.pol.o]||1; cd38('p_'+a,row[3]);
  if(a==='serve'||a==='ask'||a==='tender'||a==='infra'||a==='speech'){ var r=a==='serve'?2:a==='ask'?3:a==='tender'?4:6; G38.rep=clamp38(G38.rep+r,0,100); toast('\uD83D\uDC4D '+row[1].slice(2)+'，聲望 +'+r); }
  else if(a==='petty'||a==='lobby'||a==='budget'||a==='rig'||a==='zone'||a==='donor'||a==='kick'||a==='fund'){ var base={petty:5000,lobby:16000,budget:36000,rig:20000,zone:40000,donor:25000,kick:40000,fund:60000}[a], h={petty:3,lobby:5,budget:8,rig:9,zone:13,donor:10,kick:12,fund:13}[a];
    gainDirty(Math.round(base*sc*rnd38(0.7,1.4)),row[1].slice(2)); heat(h,row[1].slice(2)); if(a==='rig'||a==='zone') G38.rep=clamp38(G38.rep-1,0,100); }
  else if(a==='eth'){ if(!payAny(20000,'安插人事')) return; var n=offReplace(town,'eth',0.08,0.3); G38.mods.ethT=G38.clock+600; heat(10,'撤換政風處長'); toast('\uD83D\uDD01 新任政風處長 '+n.nm+' 是自己人'); }
  else if(a==='mj'){ var n2=offReplace(null,'mj',0.1,0.3); G38.mods.justT=G38.clock+600; heat(18,'撤換法務部長'); toast('\uD83D\uDD01 新任法務部長 '+n2.nm+' 上任，調查大幅放慢'); }
  else if(a==='intel'){ G38.mods.ethT=G38.mods.iaT=G38.clock+600; heat(25,'掌控情治系統'); toast('\uD83D\uDEF0 情治系統聽你的了（10 分鐘）'); }
  else if(a==='fee'){ G38.mods.fee=0.6; G38.mods.feeT=G38.clock+600; G38.rep=clamp38(G38.rep+2,0,100); toast('\uD83D\uDCDC 三讀通過：證照規費 6 折'); }
  else if(a==='crony'){ var n3=offReplace(null,'pm',0.05,0.2); n3.rel=90; G38.crony=1; heat(8); toast('\uD83E\uDD1D 任命 '+n3.nm+' 為行政院長，之後每分鐘「孝敬」你'); }
  else if(a==='pardon'){ G38.rep=clamp38(G38.rep-4,0,100); Object.keys(nat()).forEach(function(k){ nat()[k].rel=Math.min(100,nat()[k].rel+20); }); toast('\uD83D\uDD4A 特赦盟友，官場人脈大增（輿論不滿，聲望 -4）'); }
  else if(a==='recall'){ if(!payClean(50000,'罷免連署與宣傳')) { G38.cd['p_'+a]=0; return; } if(Math.random()<0.3+G38.rep/250){ var m=offReplace(town,'mayor'); toast('\uD83D\uDDF3 罷免成功！'+town+'市長下台，補選開始'); g38log('\uD83D\uDDF3 罷免 '+town+' 市長成功'); campStartForce(2,town,10); } else toast('\uD83D\uDDF3 罷免案沒過門檻'); }
  else if(a==='party'){ if(G38.rep<60){ toast('聲望不到 60，黨內不服'); G38.cd['p_'+a]=0; return; } if(!payAny(2000000,'黨內各派系「打點」')){ G38.cd['p_'+a]=0; return; } heat(12,'黨內金權交易'); if(Math.random()<0.5){ G38.partyNom=1; toast('\uD83D\uDC51 拿下總統提名！參選總統支持度 +12'); } else toast('\uD83D\uDC51 黨內大老不買帳，逼宮失敗'); }
  else if(a==='noconf'){ if(!payAny(1000000,'私下買立委的票')){ G38.cd['p_'+a]=0; return; } heat(12,'倒閣金權交易'); if(Math.random()<0.45+G38.rep/300){ var pres=nat().pres; if(pres.me||pres.rel>=40||Math.random()<0.35){ G38.pol={o:4,town:'',t0:G38.clock,end:G38.clock+TERM38}; G38.polMax=Math.max(G38.polMax,4); toast('⚔ 倒閣成功！總統任命你為行政院長'); g38log('⚔ 倒閣成功，出任行政院長'); }
      else { offReplace(null,'pm'); toast('⚔ 倒閣成功，但總統任命了別人當院長'); } } else toast('⚔ 不信任案沒過'); }
  g38Save(); g38render(); }
function campStartForce(o,town,bonus){ var P=POL38[o]; if(G38.camp) return; var r=hrand(S.seed+':riv:'+o+':'+Math.round(G38.clock)); if(G38.cop) G38.cop=null; G38.camp={o:o,town:town,sup:clamp38(18+G38.rep*0.45-P.riv*0.25+(bonus||0),5,80),riv:g38name(r),end:G38.clock+150,bought:0}; }
function polTick(dt){ if(!G38.pol) return; var P=POL38[G38.pol.o];
  if(G38.clock>=G38.pol.end){ var o=G38.pol.o, town=G38.pol.town; G38.pol=null; if(P.app){ toast('\uD83D\uDCC5 行政院長任期結束（內閣總辭）'); g38log('\uD83D\uDCC5 卸任行政院長'); }
    else choice('\uD83D\uDCC5 '+P.n+'任期屆滿','要競選連任嗎？（連任支持度 +8）',[{l:'\uD83D\uDDF3 競選連任',fn:function(){ campStartForce(o,town,8); g38render(); }},{l:'光榮卸任',fn:function(){ g38log('\uD83D\uDCC5 卸任'+P.n); }}]); return; } }
/* ---- 警界：警員一路升到警政署長；可以依法辦案，也可以收紅包、建「保護網」收規費 ---- */
var BIZ38=[['無照攤販占用道路',2400],['酒駕司機',1800],['地下賭場',18000],['地下錢莊',24000],['砂石車超載',7500],['盜採砂石',27000],['走私私菸',15000],['違法電子遊藝場',21000],['無照KTV',12000],['假冒名牌倉庫',10500]];
function copJoin(town,quiet){ if(G38.cop) return; if(!licOK('police')){ needLic('police',function(){ copJoin(town); }); return; } if(G38.pol){ toast('現任公職不能兼任警察'); return; }
  G38.cop={r:0,town:town,duty:false,net:[],t0:G38.clock}; G38.copMax=Math.max(G38.copMax,0); g38log('\uD83D\uDC6E 加入 '+town+' 警察局'); if(!quiet) toast('\uD83D\uDC6E 你成為 '+town+' 警察局的警員！打開「警界」分頁開始巡邏'); g38Save(); g38render(); }
function copPromo(){ var C=G38.cop; if(!C) return; while(C.r<COP38.length-1&&G38.merit>=COP38[C.r+1].m){ C.r++; G38.copMax=Math.max(G38.copMax,C.r); toast('\uD83C\uDF96 升官！你現在是 '+COP38[C.r].n); g38log('\uD83C\uDF96 升任 '+COP38[C.r].n); snd('pick'); } }
function copEvent(){ var C=G38.cop, P=PP(); if(!C||!C.duty||inJail()) return; var t=townAt(Math.floor(P.x/VS),Math.floor(P.z/VS)); if(!t||t.d>0){ return; }
  var b=BIZ38[Math.floor(Math.random()*BIZ38.length)], r=hrand(Math.random()+''), boss=g38name(r)+(b[1]>3000?'（綽號「'+['阿忠','黑仔','肥龍','跛豪','阿標','大頭'][Math.floor(Math.random()*6)]+'」）':''), mult=1+C.r*0.9, amt=Math.round(b[1]*mult*rnd38(0.7,1.3));
  var opts=[{l:'\uD83D\uDE94 依法取締',s:'功績 +'+Math.round(b[1]/80+8)+'、聲望 +1',fn:function(){ G38.merit+=Math.round(b[1]/80+8); G38.rep=clamp38(G38.rep+1,0,100); copPromo(); toast('\uD83D\uDE94 依法取締 '+b[0]+'，功績上升');
      if(Math.random()<0.25){ var town=t.c.name, o=offs(town)[['chief','clerk','cou'][Math.floor(Math.random()*3)]]; evAdd(town,o.k,o.nm,o.n,b[0]+'背後的保護傘',35); } g38Save(); }},
    {l:'\uD83E\uDDE7 收紅包放水',s:'黑錢 '+fm(amt)+'、風險 +'+(3+C.r),fn:function(){ gainDirty(amt,'放水 '+b[0]); heat(3+C.r); g38Save(); }}];
  if(C.r>=2&&C.net.length<8+C.r*8) opts.push({l:'\uD83D\uDD78 納入保護網（每分鐘收規費）',s:'現在先拿 '+fm(Math.round(amt*0.5))+'，之後固定進帳；風險 +6',fn:function(){ C.net.push({nm:boss,k:b[0],v:b[1]}); gainDirty(Math.round(amt*0.5),'入會費'); heat(6,'經營保護網'); g38Save(); }});
  opts.push({l:'\uD83E\uDD10 當作沒看到',fn:function(){}});
  choice('\uD83D\uDC6E 巡邏發現：'+b[0],'負責人：'+boss+'。'+(C.net.length?'你的保護網目前有 '+C.net.length+' 家。':''),opts); }
function copNetTick(){ var C=G38.cop; if(!C||!C.net.length||inJail()) return; var mult=(1+C.r*0.9)*(G38.mods.boostT>G38.clock?G38.mods.boost:1), v=0; C.net.forEach(function(n){ v+=n.v*mult*1.0; }); gainDirty(Math.round(v),null); heat(0.12*C.net.length/6); C._last=Math.round(v); }
var CPOW=[['collect','\uD83D\uDCBC 親自收規費','保護網立刻再收一輪；風險 +6',120,3],['inform','\uD83D\uDD75 布建線民','取得官員收賄的證據',90,1],['ia','\uD83D\uDD01 調走督察（換自己人）','10 分鐘內督察室放水',400,5],['unite','\uD83E\uDD1D 整合黑白兩道','10 分鐘內保護網收入 ×2',600,5],['nation','\uD83D\uDDFA 全國統一收規','10 分鐘內保護網收入 ×3',600,6],['buy','\uD83C\uDF96 打點升官','花錢買功績',120,0]];
function copAct(a){ var C=G38.cop; if(!C||inJail()) return; var row=CPOW.filter(function(r){ return r[0]===a; })[0]; if(!row) return; if(C.r<row[4]){ toast('要升到 '+COP38[row[4]].n+' 才能'+row[1].slice(2)); return; } var s=cd38('c_'+a); if(s){ toast('⏳ '+s+' 秒後'); return; } cd38('c_'+a,row[3]);
  if(a==='collect'){ if(!C.net.length){ toast('保護網還沒有店家'); G38.cd['c_'+a]=0; return; } var v=0; C.net.forEach(function(n){ v+=n.v*(1+C.r*0.9)*0.6; }); gainDirty(Math.round(v),'親自收規費'); heat(6); }
  else if(a==='inform'){ var town=C.town, ks=['clerk','chief','cou','pchief','mayor'], k=ks[Math.floor(Math.random()*ks.length)], o=offs(town)[k]; if(o.hon<0.5) evAdd(town,k,o.nm,o.n,'收受業者賄賂',rnd38(30,60)); else toast('\uD83D\uDD75 線民回報：'+o.n+o.nm+' 看起來很清廉'); }
  else if(a==='ia'){ if(!payAny(30000,'人事安排')) return; offReplace(C.town,'ia',0.05,0.25); G38.mods.iaT=G38.clock+600; heat(12,'撤換督察'); toast('\uD83D\uDD01 督察換成自己人了'); }
  else if(a==='unite'){ G38.mods.boost=2; G38.mods.boostT=G38.clock+600; heat(20,'整合黑白兩道'); toast('\uD83E\uDD1D 黑白兩道都聽你的，規費加倍（10 分鐘）'); }
  else if(a==='nation'){ G38.mods.boost=3; G38.mods.boostT=G38.clock+600; heat(25,'全國統一收規'); toast('\uD83D\uDDFA 全國統一收規，收入 ×3（10 分鐘）'); }
  else if(a==='buy'){ var need=(COP38[Math.min(C.r+1,COP38.length-1)].m-G38.merit); if(C.r>=COP38.length-1){ toast('已經是最高階'); return; } if(need<=0){ copPromo(); g38render(); return; } var cost=Math.round(need*400*(1+C.r)); if(!payAny(cost,'打點長官')) return; G38.merit+=need; heat(8,'買官'); copPromo(); }
  g38Save(); g38render(); }
/* ---- 證據與檢舉 ---- */
function evAdd(town,k,nm,post,crime,s){ var e=G38.ev.filter(function(x){ return x.town===town&&x.nm===nm; })[0]; if(e){ e.s=clamp38(e.s+s*0.6,0,100); } else { e={id:Date.now()+Math.random(),town:town,k:k,nm:nm,post:post,crime:crime,s:clamp38(s,0,100)}; G38.ev.unshift(e); if(G38.ev.length>20) G38.ev.pop(); }
  toast('\uD83D\uDCC1 取得證據：'+post+' '+nm+'（'+crime+'，證據力 '+Math.round(e.s)+'）'); snd('pick'); g38Save(); }
function evReport(id){ var e=G38.ev.filter(function(x){ return x.id==id; })[0]; if(!e) return; G38.ev=G38.ev.filter(function(x){ return x!==e; });
  if(e.pl){ xSend(e.pl,{t:'case',ev:Math.round(e.s*0.5),why:'被'+NET.name+'檢舉：'+e.crime}); G38.rep+=2; toast('\uD83D\uDCE8 已向廉政署檢舉玩家 '+e.nm); g38Save(); g38render(); return; }
  var o=e.town?offs(e.town)[e.k]:null, lv=o?o.lv:2; if(o&&o.nm!==e.nm){ toast('這位官員已經不在職了'); return; }
  var p=e.s/100*(1-lv*0.06)*(o&&o.rel>60?0.7:1);
  if(Math.random()<p){ var reward=Math.round(BREF[lv]*0.8+2000); gainClean(reward,'檢舉獎金'); G38.rep=clamp38(G38.rep+5,0,100); if(G38.cop){ G38.merit+=lv*40; copPromo(); } if(e.town) offReplace(e.town,e.k);
    choice('\uD83C\uDFDB 檢舉成功','廉政署依你的檢舉偵辦，'+e.post+' '+e.nm+' 因「'+e.crime+'」被羈押起訴。你獲得檢舉獎金 '+fm(reward)+'，檢舉人身分依法保密。',[{l:'好',fn:function(){}}]); g38log('\uD83C\uDFDB 檢舉 '+e.nm+' 成功'); }
  else { toast('\uD83D\uDCC4 證據不足，'+e.nm+' 沒被起訴'); if(o&&o.rel>50){ heat(15,'對方得知你檢舉，反咬一口'); } }
  g38Save(); g38render(); }
/* NPC 主動送紅包或索賄 */
function offerTick(){ var town=govTownName(PP().x,PP().z);
  if((G38.pol||(G38.cop&&G38.cop.r>=1))&&Math.random()<0.5){ var lv=G38.pol?G38.pol.o+1:G38.cop.r, amt=Math.round(BREF[Math.min(6,Math.max(1,lv))]*rnd38(1,3)), who=g38name(hrand(Math.random()+''))+['建設','營造','開發','砂石','資源回收','娛樂'][Math.floor(Math.random()*6)]+'老闆';
    choice('\uD83C\uDF81 '+who+' 來拜訪','「一點小意思，以後請多關照。」紅包 '+fm(amt),[{l:'\uD83E\uDDE7 收下',s:'黑錢 +'+fm(amt)+'，風險 +'+Math.round(3+lv),fn:function(){ gainDirty(amt,'收受'+who+'紅包'); heat(3+lv); g38Save(); }},
      {l:'\uD83D\uDE45 婉拒',fn:function(){}},{l:'\uD83D\uDCE8 收下後交給政風並檢舉',s:'聲望 +5、檢舉獎金',fn:function(){ G38.rep=clamp38(G38.rep+5,0,100); gainClean(Math.round(amt*0.5),'檢舉行賄獎金'); if(G38.cop){ G38.merit+=25; copPromo(); } g38log('\uD83D\uDCE8 檢舉行賄的'+who); g38Save(); }}]); return; }
  if(Math.random()<0.4){ var ks=['clerk','chief','pchief','cou'], k=ks[Math.floor(Math.random()*ks.length)], o=offs(town)[k]; if(o.hon>0.45) return;
    choice('\uD83D\uDC42 線報','聽說 '+town+' 的'+o.n+' '+o.nm+' 收了業者的好處。',[{l:'\uD83D\uDD75 暗中蒐證',s:'花 '+fm(3000)+' 請徵信社，取得證據',fn:function(){ if(!payClean(3000,'徵信社')) return; evAdd(town,k,o.nm,o.n,'收受業者賄賂',rnd38(25,55)); }},{l:'\uD83E\uDD1D 主動結交（以後好辦事）',s:'送禮 '+fm(BREF[o.lv]),fn:function(){ bribe(o,BREF[o.lv],'結交',function(){ o.rel=Math.min(100,o.rel+15); toast('\uD83E\uDD1D 和 '+o.nm+' 成了「好朋友」'); }); }},{l:'不關我的事',fn:function(){}}]); } }
/* ---- 成就 ---- */
var ACH38=[['laolei','\uD83D\uDCB0 五億探長','黑錢累計 5 億（雷洛等級的傳奇）',function(){ return G38.dirtyTot>=5e8; }],['top','\uD83D\uDC6E 警政署長','升到警政署長',function(){ return G38.copMax>=6; }],['pres','\uD83C\uDFDB 總統','當選總統',function(){ return G38.polMax>=5; }],['clean','\uD83D\uDD4A 清廉之光','聲望 90 以上且沒有前科',function(){ return G38.rep>=90&&!G38.rec; }],['tycoon','\uD83C\uDFED 企業家','同時經營 3 家公司',function(){ return G38.co.length>=3; }]];
function achCheck(){ ACH38.forEach(function(a){ if(!G38.ach[a[0]]&&a[3]()){ G38.ach[a[0]]=Math.round(G38.clock); toast('\uD83C\uDFC6 成就達成：'+a[1]+'！'); g38log('\uD83C\uDFC6 '+a[1]); snd('pick'); } }); }

/* ================= v38 經濟：物資市場、資源回收業、採礦公司、玩家轉帳與交易 ================= */
var GD38={paper:{n:'紙類',u:'公斤',p:6,r:1},plas:{n:'塑膠',u:'公斤',p:10,r:1},iron:{n:'廢鐵',u:'公斤',p:14,r:1},alu:{n:'鋁罐',u:'公斤',p:60,r:1},cu:{n:'廢銅',u:'公斤',p:220,r:1},glass:{n:'玻璃',u:'公斤',p:4,r:1},ew:{n:'電子廢料',u:'公斤',p:90,r:1},
  sand:{n:'砂石',u:'噸',p:15,o:1},coal:{n:'煤礦',u:'噸',p:120,o:1},fe:{n:'鐵礦砂',u:'噸',p:200,o:1},cuo:{n:'銅礦',u:'噸',p:450,o:1},crys:{n:'水晶原礦',u:'噸',p:1500,o:1},au:{n:'金礦石',u:'噸',p:2500,o:1},gem:{n:'寶石原礦',u:'顆',p:6000,o:1}};
var REC_MIX=[['paper',0.3],['plas',0.25],['iron',0.15],['alu',0.08],['glass',0.15],['cu',0.02],['ew',0.05]];
var ORE2GD={9:'coal',10:'fe',11:'au',15:'crys',50:'cuo',51:'gem',52:'gem',3:'sand',4:'sand',8:'sand'};
var ITEM2GD={coal:'coal',crystal:'crys',b9:'coal',b10:'fe',b11:'au',b15:'crys',b50:'cuo',b51:'gem',b52:'gem'};
if(!G38.mkt) G38.mkt={}; Object.keys(GD38).forEach(function(k){ if(!(G38.mkt[k]>0)) G38.mkt[k]=1; });
function gdPrice(k){ return GD38[k].p*(G38.mkt[k]||1); }
function gdAdd(bag,k,q){ bag[k]=Math.round(((bag[k]||0)+q)*10)/10; if(bag[k]<=0.05) delete bag[k]; }
function gdList(bag){ var a=[]; Object.keys(bag||{}).forEach(function(k){ if(GD38[k]&&bag[k]>0) a.push(GD38[k].n+' '+bag[k]+' '+GD38[k].u); }); return a.join('、')||'（空的）'; }
function gdValue(bag,f){ var v=0; Object.keys(bag||{}).forEach(function(k){ if(GD38[k]) v+=bag[k]*gdPrice(k)*(f||1); }); return Math.round(v); }
function mktDrift(){ Object.keys(GD38).forEach(function(k){ var m=G38.mkt[k]*(1+rnd38(-0.06,0.06)); m+= (1-m)*0.05; G38.mkt[k]=clamp38(m,0.6,1.6); }); }
/* ---- 個人撿回收：走路靠近藍綠色回收桶 ---- */
function recPick(){ var P=PP(); if(S.driving){ toast('下車才能用手撿'); return; } var n=litTake(P.x,P.z,4.5,['rec'],3); if(!n){ toast('♻ 附近 4 格內沒有回收物（藍綠色的回收桶／袋）'); return; }
  var got={}; for(var i=0;i<n;i++){ var r=Math.random(), acc=0; for(var j=0;j<REC_MIX.length;j++){ acc+=REC_MIX[j][1]; if(r<acc||j===REC_MIX.length-1){ var q=Math.round(rnd38(1.5,5)*10)/10; gdAdd(G38.goods,REC_MIX[j][0],q); got[REC_MIX[j][0]]=(got[REC_MIX[j][0]]||0)+q; break; } } }
  snd('pick'); toast('♻ 撿到 '+gdList(got)); g38Save(); }
function recNear(){ var P=PP(); return LIT.some(function(l){ return l.k==='rec'&&Math.hypot(l.x-P.x,l.z-P.z)<4.5; }); }
/* 個人把物資賣給 NPC 回收商（政府中心旁的回收站，或任何不是你的回收場） */
function sellBagNPC(){ var near=govNear()||yardNear(false); if(!near){ toast('要到政府服務中心或回收站附近才能賣給回收商'); return; } var raw={}, v=0; Object.keys(G38.goods).forEach(function(k){ if(GD38[k]&&GD38[k].r){ raw[k]=G38.goods[k]; v+=G38.goods[k]*gdPrice(k)*0.75; } });
  if(!v){ toast('背包沒有回收物'); return; } Object.keys(raw).forEach(function(k){ delete G38.goods[k]; }); gainClean(Math.round(v),'賣給回收商（'+gdList(raw)+'）'); g38Save(); g38render(); }
function sellOreNPC(bag,f,why,co){ var v=0, sold={}; Object.keys(bag).forEach(function(k){ if(GD38[k]&&GD38[k].o){ v+=bag[k]*gdPrice(k)*f; sold[k]=bag[k]; } }); if(!v){ toast('沒有礦石可以賣'); return 0; } Object.keys(sold).forEach(function(k){ delete bag[k]; }); coIncome(co,Math.round(v),why+'（'+gdList(sold)+'）'); g38Save(); return v; }
/* ---- 公司（登記要到政府服務中心；資源回收場要甲級清除許可，採礦公司要礦業執照） ---- */
var CO38={rec:{n:'資源回收場',lic:'waste',fee:5000,build:20000,wage:300},mine:{n:'採礦公司',lic:'mine',fee:10000,claim:15000,wage:400}};
function myCos(type){ return G38.co.filter(function(c){ return c.seed===S.seed&&(!type||c.type===type); }); }
function coNew(type,name){ var near=govNear(); if(!near){ toast('公司登記要到政府服務中心辦理'); navToGov(); return; } var C=CO38[type]; if(!needLic(C.lic,function(){ coNew(type,name); })) return;
  name=cleanName(name||'',16)||(near.town+({rec:'環保資源回收場',mine:'礦業股份有限公司',cons:'營造工程有限公司',log:'物流運輸有限公司',fac:'工業股份有限公司',agri:'畜牧場',energy:'能源股份有限公司'}[type]||'有限公司')); if(!payClean(Math.round(C.fee*(G38.mods.fee||1)),'公司登記規費')) return;
  var co={id:Date.now()*1000+Math.floor(Math.random()*1000),type:type,name:name,town:near.town,seed:S.seed,stock:{},pk:{},buy:{},workers:0,t0:Math.round(G38.clock),earn:0}; if(type==='rec') REC_MIX.forEach(function(m){ co.buy[m[0]]=Math.round(GD38[m[0]].p*0.55*10)/10; });
  G38.co.push(co); g38log('\uD83C\uDFE2 登記成立「'+name+'」'); toast('\uD83C\uDFE2 「'+name+'」登記完成！'+({rec:'接著在空地「興建回收場」',mine:'接著到城市外「申請礦區」',fac:'接著在管理中心「興建廠房」',agri:'接著在管理中心「興建畜牧場」'}[type]||'到「\uD83C\uDF9B 管理中心」招募員工')); achCheck(); g38Save(); g38render(); }
D('RECYARD','資源回收場 16×12（打包機・分類區・磅秤）','fact',16,12,14,function(){ var p=[]; p.push([bx(16,0.3,12,0,0.15,0),1]);
  for(var x=-7.5;x<=7.5;x+=1.5){ p.push([bx(0.12,2.2,0.12,x,1.4,-5.9),2]); } p.push([bx(15.2,1.8,0.04,0,1.45,-5.9),3]); [-1,1].forEach(function(s){ for(var z=-5.2;z<=5.2;z+=1.5) p.push([bx(0.12,2.2,0.12,s*7.9,1.4,z),2]); p.push([bx(0.04,1.8,11.2,s*7.9,1.45,0),3]); });
  p.push([bx(4.2,3.2,3.0,-4.6,1.9,-3.6),0]); p.push([bx(4.4,0.25,3.2,-4.6,3.6,-3.6),2]); p.push([bx(1.4,1.6,0.1,-4.6,1.4,-2.05),1]); p.push([cyl(0.25,0.25,2.4,8,-3.2,4.6,-3.6),2]);
  [[2.2,-3,0x6a7a8a],[4.6,-2.6,0x9a8060],[2.4,0.6,0x5a8ad0],[5.2,1.2,0xc0b090]].forEach(function(a,i){ var g=new T.DodecahedronGeometry(1.4+i*0.15,0); g.scale(1,0.6,1); g.translate(a[0],0.9,a[1]); p.push([g,4+i]); });
  for(var b=0;b<6;b++) p.push([bx(1.1,0.9,1.1,-6.5+(b%3)*1.2,0.75+Math.floor(b/3)*0.9,1.5),8]);
  p.push([bx(4.0,0.2,2.6,-2.4,0.4,3.8),2]); p.push([bx(0.8,1.4,0.8,-0.2,1.0,3.8),1]); p.push([bx(0.7,0.4,0.05,-0.2,1.5,4.22),9]);
  p.push([bx(5,1.3,0.12,2.5,3.6,-5.8),9]);
  return {parts:p}; },{acc:[ACC.dark,ACC.steel,SM({color:0x8a9aa8,roughness:0.6,transparent:true,opacity:0.55}),SM({color:0x6a7a8a,roughness:0.9}),SM({color:0x9a8060,roughness:0.9}),SM({color:0x5a8ad0,roughness:0.8}),SM({color:0xc0b090,roughness:0.9}),SM({color:0x7a9a6a,roughness:0.9}),SM({color:0x2fae66,roughness:0.6,emissive:0x0a3018})],dc:12,depot:1,rec:1});
function yardOf(co){ if(!co.yard) return null; var p=null; pieces.forEach(function(q){ if(!p&&q.t==='RECYARD'&&q.x===co.yard.x&&q.z===co.yard.z) p=q; }); return p; }
function yardNear(mine){ var P=PP(), best=null; pieces.forEach(function(q){ if(q.t!=='RECYARD') return; var d=Math.hypot(q.x+8-P.x,q.z+6-P.z); if(d<26&&(!best||d<best.d)) best={p:q,d:d}; }); if(!best) return null; var co=myCos('rec').filter(function(c){ return c.yard&&c.yard.x===best.p.x&&c.yard.z===best.p.z; })[0]; if(mine&&!co) return null; if(mine===false&&co) return null; return {p:best.p,co:co}; }
function yardBuild(co){ if(co.yard&&yardOf(co)){ toast('回收場已經蓋好了'); return; } if(S.driving){ toast('先下車'); return; } var P=PP(), y=Math.round(groundAt(P.x,P.z,P.y+6)/PH), spot=null;
  [[6,-6],[-22,-6],[6,8],[-22,8],[-8,14],[-8,-20]].some(function(o){ var x=Math.round(P.x+o[0]), z=Math.round(P.z+o[1]); if(fits('RECYARD',x,y,z,0)){ spot={x:x,z:z}; return true; } return false; });
  if(!spot){ toast('附近沒有 16×12 的空地，換個空曠的地方再試'); return; } if(!payClean(CO38.rec.build,'興建回收場')) return; addPiece({t:'RECYARD',x:spot.x,y:y,z:spot.z,r:0,c:12,m:0},false); co.yard={x:spot.x,y:y,z:spot.z}; changed(); toast('\uD83C\uDFD7 「'+co.name+'」回收場完工！資源回收車可以開來卸貨'); g38Save(); g38render(); }
/* 回收車到自己的回收場卸貨：變成場內庫存（之後分類打包賣得更貴） */
var _engUnload38=engUnload; engUnload=function(it){ var d=DEF[it.t], e=engEx(it); if(d&&d.garb==='rec'&&e.load&&veh){ var yn=yardNear(true); if(yn){ var got={}; for(var i=0;i<e.load;i++){ var r=Math.random(), acc=0; for(var j=0;j<REC_MIX.length;j++){ acc+=REC_MIX[j][1]; if(r<acc||j===REC_MIX.length-1){ var q=rnd38(2,6); gdAdd(yn.co.stock,REC_MIX[j][0],q); got[REC_MIX[j][0]]=(got[REC_MIX[j][0]]||0)+Math.round(q); break; } } }
      if(d.hyd){ e.lift=1; setTimeout(function(){ e.lift=0; },1800); } toast('♻ 卸進自家回收場：'+gdList(got)); e.load=0; e.pay=0; e.comp=false; e._f=0; snd('hyd'); g38Save(); return; } } return _engUnload38(it); };
function recTick(co){ var y=co.yard&&yardOf(co); if(!y) return; var n=Math.floor(rnd38(0,3.2)*(1+coStaffPower(co,'buyer')*0.6)*cityPopF(co.town)), bought={}, spent=0;
  for(var i=0;i<n;i++){ var m=REC_MIX[Math.floor(Math.random()*REC_MIX.length)][0], want=gdPrice(m)*0.5*rnd38(0.85,1.2), q=Math.round(rnd38(4,25)); if((co.buy[m]||0)<want) continue; var cost=Math.round(q*co.buy[m]); if(!coPay(co,cost,'收購回收物')) break; spent+=cost; gdAdd(co.stock,m,q); bought[m]=(bought[m]||0)+q; }
  if(spent){ co.lastBuy='拾荒長輩送來 '+gdList(bought)+'，付了 '+fm(spent); }
  var cap=Math.round(coStaffPower(co,'sorter')*40); Object.keys(co.stock).forEach(function(k){ if(cap<=0) return; var q=Math.min(cap,co.stock[k]); gdAdd(co.stock,k,-q); gdAdd(co.pk,k,q); cap-=q; }); }
function recSell(co){ if(!licOK('waste')){ needLic('waste'); return; } var v=gdValue(co.pk,1.3)+gdValue(co.stock,0.9); if(!v){ toast('場內沒有貨'); return; } co.pk={}; co.stock={}; co.earn+=v; coIncome(co,v,'「'+co.name+'」出貨給再生工廠'); g38Save(); g38render(); }
function bagToYard(co){ var n=0; Object.keys(G38.goods).forEach(function(k){ if(GD38[k].r){ gdAdd(co.stock,k,G38.goods[k]); delete G38.goods[k]; n++; } }); toast(n?'♻ 背包裡的回收物放進自家回收場':'背包沒有回收物'); g38Save(); g38render(); }
/* ---- 採礦公司：礦區、礦工、出貨 ---- */
function claimAt(vx,vz){ var hit=null; G38.co.forEach(function(c){ if(c.seed===S.seed&&c.claim&&vx>=c.claim.x0&&vx<=c.claim.x1&&vz>=c.claim.z0&&vz<=c.claim.z1) hit=c; }); return hit; }
function claimNew(co){ if(co.claim){ toast('這家公司已經有礦區'); return; } var P=PP(), vx=Math.floor(P.x/VS), vz=Math.floor(P.z/VS); if(townAt(vx,vz)){ toast('⛔ 城市裡不能開礦，到郊外或山區再申請'); return; }
  var c={x0:vx-12,z0:vz-12,x1:vx+12,z1:vz+12}; for(var a=c.x0;a<=c.x1;a+=6) for(var b=c.z0;b<=c.z1;b+=6){ if(claimAt(a,b)){ toast('⛔ 和別的礦區重疊'); return; } if(townAt(a,b)){ toast('⛔ 礦區範圍碰到城市'); return; } }
  if(!payClean(Math.round(CO38.mine.claim*(G38.mods.fee||1)),'礦區申請與礦業權費')) return; var rich=0, tot=0;
  for(var i=0;i<120;i++){ var x=c.x0+Math.floor(Math.random()*25), z=c.z0+Math.floor(Math.random()*25), sy=surfaceY(x,z); for(var y=Math.max(1,sy-14);y<sy;y++){ tot++; var t=getVoxel(x,y,z); if(ORE2GD[t]&&ORE2GD[t]!=='sand') rich++; } }
  c.rich=tot?rich/tot:0; co.claim=c; toast('⛏ 礦區核准！礦藏豐度 '+(c.rich*100).toFixed(1)+'%。挖這個範圍裡的方塊（或請礦工），礦石會進公司庫存'); g38log('⛏ 取得礦區'); claimVis(); g38Save(); g38render(); }
var claimMeshes=[];
function claimVis(){ claimMeshes.forEach(function(m){ scene.remove(m); if(m.geometry&&!m.isSprite) m.geometry.dispose(); if(m.material){ if(m.material.map) m.material.map.dispose(); m.material.dispose(); } }); claimMeshes=[];
  myCos('mine').forEach(function(co){ var c=co.claim; if(!c) return; var cx=(c.x0+c.x1+1)/2, cz=(c.z0+c.z1+1)/2, y=(surfaceY(Math.round(cx),Math.round(cz))+1)*VH; claimMeshes.push(m37box(c.x0*VS,c.z0*VS,(c.x1+1)*VS,(c.z1+1)*VS,y+0.3,0xffaa00)); var s=m37label('⛏ '+co.name+' 礦區','#ffaa00'); s.position.set(cx*VS,y+8,cz*VS); claimMeshes.push(s); }); }
var MINE_ON=0;
var _setVoxel38=setVoxel; setVoxel=function(vx,vy,vz,t){ if(t===0&&MINE_ON&&gameOn()&&(S.mode!=='survival'||S.driving)){ var co=claimAt(vx,vz); if(co){ var old=getVoxel(vx,vy,vz), k=ORE2GD[old]; if(k){ gdAdd(co.stock,k,1); co.mined=(co.mined||0)+1; } } } return _setVoxel38(vx,vy,vz,t); };
function mineTick(co){ var c=co.claim; if(!c||!co.workers) return; var got={};
  for(var w=0,W=Math.round(coStaffPower(co,'miner')*(1+coStaffPower(co,'foreman')*0.15));w<W;w++){ var done=false; for(var tries=0;tries<30&&!done;tries++){ var x=c.x0+Math.floor(Math.random()*25), z=c.z0+Math.floor(Math.random()*25); if(!chunks.has(ckey(Math.floor(x/CH),Math.floor(z/CH)))) break; var sy=surfaceY(x,z);
      for(var y=Math.max(2,sy-14);y<=sy;y++){ var t=getVoxel(x,y,z), k=ORE2GD[t]; if(k&&k!=='sand'){ _setVoxel38(x,y,z,0); gdAdd(co.stock,k,1); got[k]=(got[k]||0)+1; done=true; break; } } }
    if(!done){ if(Math.random()<(c.rich||0)*6){ var ks=['coal','fe','fe','cuo','au'], k2=ks[Math.floor(Math.random()*ks.length)]; gdAdd(co.stock,k2,1); got[k2]=(got[k2]||0)+1; } else { gdAdd(co.stock,'sand',2); got.sand=(got.sand||0)+2; } } }
  co.lastMine=gdList(got); flushUrgent(); }
function oreDeliverInv(co){ var n=0; Object.keys(ITEM2GD).forEach(function(id){ if(!ITEMS[id]) return; var q=countItem(id); if(q>0){ takeItem(id,q); gdAdd(co.stock,ITEM2GD[id],q); n+=q; } }); toast(n?'⛏ 把背包裡 '+n+' 個礦石交給公司':'背包裡沒有礦石'); g38Save(); g38render(); }
function oreNearSell(co){ var P=PP(), vx=Math.floor(P.x/VS), vz=Math.floor(P.z/VS); var at=claimAt(vx,vz)===co||govNear(); if(!at){ toast('要在礦區裡或政府服務中心才能賣給收購商'); return; } if(!licOK('mine')){ needLic('mine'); return; } var v=sellOreNPC(co.stock,0.85,'「'+co.name+'」礦石賣給收購商',co); co.earn+=v; g38render(); }
function dumpNear(r){ var P=PP(), best=null; pieces.forEach(function(p){ if(!/^TDUMP/.test(p.t)) return; var d=Math.hypot(p.x-P.x,p.z-P.z); if(d<r&&(!best||d<best.d)) best={p:p,d:d}; }); return best&&best.p; }
function oreLoad(co){ var t=dumpNear(24); if(!t){ toast('附近 24 格內沒有傾卸車（作品集有傾卸車可以叫出來）'); return; } var x=t.ex||(t.ex={}); x.ore=x.ore||{}; var n=0; Object.keys(co.stock).forEach(function(k){ gdAdd(x.ore,k,co.stock[k]); n+=co.stock[k]; }); co.stock={}; x.oreCo=co.id; toast(n?'\uD83D\uDE9A 礦石裝上傾卸車：開到政府服務中心或煉鋼廠交貨，價格比較好':'公司沒有庫存'); g38Save(); g38render(); }
function oreHaulSell(){ var t=dumpNear(30); if(!t||!t.ex||!t.ex.ore){ toast('附近沒有載著礦石的傾卸車'); return; } var P=PP(), ok=govNear(); if(!ok) pieces.forEach(function(p){ if(!ok&&(p.t==='OREHOP'||p.t==='BLASTF')&&Math.hypot(p.x-P.x,p.z-P.z)<40) ok=true; }); if(!ok){ toast('要開到政府服務中心或煉鋼廠（礦石料斗／高爐）旁邊交貨'); return; }
  var co=G38.co.filter(function(c){ return c.id===t.ex.oreCo; })[0]; var v=sellOreNPC(t.ex.ore,1.15,'整車礦石交貨',co); if(co) co.earn+=v; t.ex.ore=null; g38render(); }
/* ---- 公司每 30 秒營運、每分鐘發薪 ---- */
function coTick(){ myCos().forEach(function(co){ try{ if(co.type==='rec') recTick(co); else mineTick(co); }catch(e){ bkgErr(e,'coTick'); } }); }
function coWages(){ var w=0; myCos().forEach(function(co){ w+=co.workers*CO38[co.type].wage; }); if(!w) return; if((CAR.money||0)>=w){ CAR.money-=w; try{ carSave(); carHud(); }catch(e){ bkgErr(e,'wages'); } }
  else { myCos().forEach(function(co){ if(co.workers){ co.workers--; } }); toast('\uD83D\uDCB8 付不出薪水，員工離職了一位'); } }
/* 洗錢：用公司把黑錢做成「營業收入」（7 成），或匯到海外人頭帳戶（不會被扣押） */
function launder(){ var cos=myCos(); if(!cos.length){ toast('要先有公司才能用公司洗錢'); return; } var s=cd38('wash'); if(s){ toast('⏳ '+s+' 秒後才能再洗（太頻繁會被盯上）'); return; } var cap=150000*cos.length, v=Math.min(G38.dirty,cap); if(v<100){ toast('沒有黑錢'); return; }
  cd38('wash',60); G38.dirty-=v; gainClean(Math.round(v*0.7),'透過「'+cos[0].name+'」洗錢（7 成入帳）'); heat(3+v/cap*5,'洗錢'); g38Save(); g38render(); }
function offshore(dir){ if(dir>0){ var v=G38.dirty; if(v<100){ toast('沒有黑錢'); return; } G38.dirty=0; G38.hidden+=Math.round(v*0.9); heat(4,'跨境匯款'); toast('\uD83C\uDFDD 黑錢匯到海外人頭帳戶（手續費 1 成）：'+fm(Math.round(v*0.9))); }
  else { var h=G38.hidden; if(h<100){ toast('海外沒有錢'); return; } G38.hidden=0; G38.dirty+=h; heat(3); toast('\uD83C\uDFDD 海外的錢匯回來變成可用黑錢 '+fm(h)); } g38Save(); g38render(); }
/* ---- NPC 市場掛單（單人也能玩）：賣單把貨先扣起來，買單把錢先扣起來，成交前可以取消 ---- */
function ordPost(side,k,q,price){ q=Math.round(q*10)/10; price=Math.round(price*10)/10; if(!GD38[k]||!(q>0)||!(price>0)){ toast('數量或價格不對'); return; }
  if(side==='sell'){ if((G38.goods[k]||0)<q){ toast('背包裡的'+GD38[k].n+'不夠（有 '+(G38.goods[k]||0)+'）'); return; } gdAdd(G38.goods,k,-q); } else { if(!payClean(Math.round(q*price),'買單預付')) return; }
  G38.orders.push({id:Date.now(),side:side,k:k,q:q,price:price}); toast('\uD83D\uDCCB 已掛'+(side==='sell'?'賣':'買')+'單：'+GD38[k].n+' '+q+' '+GD38[k].u+' @ '+fm(price)); g38Save(); g38render(); }
function ordCancel(id){ var o=G38.orders.filter(function(x){ return x.id==id; })[0]; if(!o) return; G38.orders=G38.orders.filter(function(x){ return x!==o; }); if(o.side==='sell') gdAdd(G38.goods,o.k,o.q); else gainClean(Math.round(o.q*o.price),'取消買單退款',true); g38Save(); g38render(); }
function ordTick(){ G38.orders.slice().forEach(function(o){ var m=gdPrice(o.k), q;
  if(o.side==='sell'){ var ch=1.25-o.price/m; if(Math.random()<ch){ q=Math.min(o.q,Math.max(1,Math.round(o.q*rnd38(0.3,1)))); o.q=Math.round((o.q-q)*10)/10; gainClean(Math.round(q*o.price),'賣單成交 '+GD38[o.k].n+' '+q); } }
  else { var ch2=o.price/m-0.8; if(Math.random()<ch2){ q=Math.min(o.q,Math.max(1,Math.round(o.q*rnd38(0.3,1)))); o.q=Math.round((o.q-q)*10)/10; gdAdd(G38.goods,o.k,q); toast('\uD83D\uDCCB 買單成交：'+GD38[o.k].n+' '+q+' '+GD38[o.k].u); } }
  if(o.q<=0.05) G38.orders=G38.orders.filter(function(x){ return x!==o; }); }); }
/* ================= 多人：玩家轉帳、玩家自建交易（房主轉送，掛單方負責擔保） ================= */
var XN={titles:{},board:[],pend:{},seq:0};
function myNetId(){ return NET.host?'host':(NET.myId||'me'); }
function netNameOf(id){ if(id===myNetId()) return NET.name||'我'; var r=NET.remotes[id]; return r?r.name:(id==='host'?(NET.roomHost||'房主'):'玩家'); }
function xSend(to,m){ if(!netOn()){ toast('要先加入或建立多人房間'); return false; } m.k='x'; m.to=to; m.from=myNetId(); m.fn=NET.name||'玩家';
  if(NET.host){ if(to==='*'){ netBroadcast(m); return true; } if(to==='host') return false; var c=NET.conns[to]; if(!c){ xRecv({k:'x',t:'nf',to:'host',orig:m}); return false; } netSend(c,m); return true; }
  netSend(NET.conn,m); return true; }
/* 房主收到要轉送的訊息 */
function xRoute(id,m){ m.from=id; m.fn=(NET.remotes[id]&&NET.remotes[id].name)||m.fn;
  if(m.t==='pay'&&m.kind==='bribe') xLeak(m);
  if(m.t==='post'){ XN.board=XN.board.filter(function(o){ return o.id!==m.o.id; }); m.o.from=id; m.o.fn=m.fn; XN.board.push(m.o); xBoard(); return; }
  if(m.t==='unpost'){ XN.board=XN.board.filter(function(o){ return o.id!==m.id; }); xBoard(); return; }
  if(m.to==='*'){ netBroadcast(m,id); xRecv(m); return; }
  if(m.to==='host'){ xRecv(m); return; } var c=NET.conns[m.to]; if(c&&c.open) netSend(c,m); else netSend(NET.conns[id],{k:'x',t:'nf',to:id,from:'host',orig:m}); }
function xBoard(){ netBroadcast({k:'x',t:'board',L:XN.board,from:'host',to:'*'}); g38render(true); }
function xLeak(m){ if(Math.random()>0.3) return; var ids=Object.keys(NET.conns).concat(['host']).filter(function(i){ return i!==m.from&&i!==m.to; }); if(!ids.length) return; var w=ids[Math.floor(Math.random()*ids.length)];
  var L={k:'x',t:'leak',to:w,from:'host',a:m.from,an:m.fn,b:m.to,bn:netNameOf(m.to),amt:m.v}; if(w==='host') xRecv(L); else netSend(NET.conns[w],L); }
var _netMsg2_38=netMsg2; netMsg2=function(id,m){ if(m&&m.k==='x'){ try{ if(NET.host) xRoute(id,m); else xRecv(m); }catch(e){ bkgErr(e,'xmsg'); } return; } return _netMsg2_38(id,m); };
function xRecv(m){ var t=m.t;
  if(t==='nf'){ var o=m.orig||{}; if(o.t==='pay'){ refundPay(o); toast('⚠ 對方不在房間，轉帳已退回'); } else if(o.t==='acc'){ refundGoods(o.want); toast('⚠ 掛單的玩家已離開，已退回'); } return; }
  if(t==='role'){ XN.titles[m.from]=String(m.title||'').slice(0,40); g38render(true); return; }
  if(t==='board'){ XN.board=Array.isArray(m.L)?m.L:[]; g38render(true); return; }
  if(t==='pay'){ var v=Math.max(0,Math.round(+m.v||0)); if(!v) return; if(m.src==='dirty'||m.kind==='bribe'){ G38.dirty+=v; G38.dirtyTot+=v; } else gainClean(v,null,true);
    toast('\uD83D\uDCB8 '+m.fn+' 轉給你 '+fm(v)+(m.memo?'：「'+cleanName(m.memo,30)+'」':'')); snd('pick');
    if(m.kind==='bribe') bribeFromPlayer(m); g38Save(); g38render(true); return; }
  if(t==='grant'){ if(LIC38[m.lic]){ licGrant(m.lic,true); toast('\uD83E\uDDE7 '+m.fn+' 幫你「通融」了 '+LIC38[m.lic].n); } return; }
  if(t==='case'){ caseAdd(clamp38(+m.ev||0,0,40),String(m.why||'被檢舉').slice(0,40)); heat(10,'被人檢舉'); toast('\uD83D\uDCE8 有人向檢調檢舉你！'); g38Save(); return; }
  if(t==='leak'){ evAddPl(m.a,m.an,'行賄（'+fm(m.amt)+'）'); evAddPl(m.b,m.bn,'收受賄賂（'+fm(m.amt)+'）'); return; }
  if(t==='acc'){ var mine=G38.esc.filter(function(o){ return o.id===m.id; })[0]; if(!mine){ xSend(m.from,{t:'rej',id:m.id,want:m.want}); return; }
    G38.esc=G38.esc.filter(function(o){ return o!==mine; }); xSend(m.from,{t:'fill',id:m.id,give:mine.give}); creditGoods(mine.want,'交易成交：收到 '+m.fn+' 的'); xUnpost(mine.id); g38Save(); g38render(true); return; }
  if(t==='fill'){ creditGoods(m.give,'交易成交：收到 '+m.fn+' 的'); g38Save(); g38render(true); return; }
  if(t==='rej'){ refundGoods(m.want); toast('這筆交易已經被別人接走或取消了，已退回'); g38render(true); return; } }
function refundPay(o){ var v=Math.round(+o.v||0); if(o.src==='dirty') G38.dirty+=v; else gainClean(v,null,true); g38Save(); }
function creditGoods(b,why){ if(!b) return; if(b.m>0) gainClean(b.m,null,true); Object.keys(b.g||{}).forEach(function(k){ if(GD38[k]) gdAdd(G38.goods,k,+b.g[k]||0); }); toast('\uD83E\uDD1D '+why+(b.m?fm(b.m)+' ':'')+gdList(b.g||{})); snd('pick'); }
function refundGoods(b){ if(!b) return; if(b.m>0) gainClean(b.m,null,true); Object.keys(b.g||{}).forEach(function(k){ if(GD38[k]) gdAdd(G38.goods,k,+b.g[k]||0); }); g38Save(); }
function takeGoods(b){ if((CAR.money||0)<(b.m||0)){ toast('錢不夠'); return false; } var ok=true; Object.keys(b.g||{}).forEach(function(k){ if((G38.goods[k]||0)<b.g[k]) ok=false; }); if(!ok){ toast('背包物資不夠'); return false; }
  if(b.m) CAR.money-=b.m; Object.keys(b.g||{}).forEach(function(k){ gdAdd(G38.goods,k,-b.g[k]); }); try{ carSave(); carHud(); }catch(e){ bkgErr(e,'takeGoods'); } return true; }
function xPay(to,v,memo,kind,lic,useDirty){ v=Math.round(v); if(!(v>0)){ toast('金額要大於 0'); return; } if(to==='me'||to===myNetId()){ toast('不能轉給自己'); return; }
  if(useDirty){ if(G38.dirty<v){ toast('黑錢不夠'); return; } } else if((CAR.money||0)<v){ toast('錢不夠'); return; }
  var m={t:'pay',v:v,memo:cleanName(memo||'',30),kind:kind||'gift',lic:lic||'',src:useDirty?'dirty':'clean'}; if(!xSend(to,m)) return; if(useDirty) G38.dirty-=v; else { CAR.money-=v; try{ carSave(); carHud(); }catch(e){ bkgErr(e,'xPay'); } }
  if(kind==='bribe') heat(8,'對玩家官員行賄'); toast('\uD83D\uDCB8 已轉 '+fm(v)+' 給 '+netNameOf(to)); g38log('\uD83D\uDCB8 轉帳 '+fm(v)+' 給 '+netNameOf(to)+(kind==='bribe'?'（紅包）':'')); g38Save(); g38render(); }
function bribeFromPlayer(m){ var canGrant=G38.pol||(G38.cop&&G38.cop.r>=2), L=LIC38[m.lic];
  var opts=[{l:'\uD83E\uDDE7 收下'+(L&&canGrant?'並核發「'+L.n+'」':''),s:'黑錢 +'+fm(m.v)+'，風險 +10',fn:function(){ heat(10,'收受玩家紅包'); if(L&&canGrant) xSend(m.from,{t:'grant',lic:m.lic}); g38Save(); }},
    {l:'\uD83D\uDCE8 退回並向廉政署檢舉',s:'聲望 +5、檢舉獎金',fn:function(){ G38.dirty=Math.max(0,G38.dirty-m.v); G38.dirtyTot=Math.max(0,G38.dirtyTot-m.v); xSend(m.from,{t:'pay',v:m.v,memo:'退回紅包',kind:'refund',src:'clean'}); xSend(m.from,{t:'case',ev:30,why:'向'+(NET.name||'玩家')+'行賄被檢舉'}); G38.rep=clamp38(G38.rep+5,0,100); gainClean(Math.round(m.v*0.5)+500,'檢舉行賄獎金'); g38Save(); }}];
  choice('\uD83E\uDDE7 '+m.fn+' 送來紅包 '+fm(m.v),(L?'請求：「'+L.n+'」通融核發。':'')+(canGrant?'':'（你沒有公職或警階，就算收了也沒辦法核發證照）'),opts); }
function evAddPl(id,nm,crime){ if(id===myNetId()) return; var e={id:Date.now()+Math.random(),pl:id,nm:nm,post:'玩家',crime:crime,s:55}; G38.ev.unshift(e); if(G38.ev.length>20) G38.ev.pop(); toast('\uD83D\uDC40 你目擊了 '+nm+' 的'+crime+'，證據已存到「廉政」分頁'); g38Save(); }
function xPost(to,give,want){ if(!netOn()){ toast('要先加入多人房間'); return; } if(!takeGoods(give)) return; var o={id:'o'+Date.now()+Math.floor(Math.random()*999),give:give,want:want,to:to||'*'}; G38.esc.push(o);
  if(NET.host){ o.from='host'; o.fn=NET.name; XN.board.push(o); xBoard(); } else xSend('host',{t:'post',o:o}); toast('\uD83D\uDCCB 交易已掛出（東西先由你保管擔保）'); g38Save(); g38render(); }
function xUnpost(id){ if(NET.host){ XN.board=XN.board.filter(function(x){ return x.id!==id; }); xBoard(); } else if(netOn()) xSend('host',{t:'unpost',id:id}); }
function xCancel(id){ var o=G38.esc.filter(function(x){ return x.id===id; })[0]; if(!o) return; G38.esc=G38.esc.filter(function(x){ return x!==o; }); refundGoods(o.give); xUnpost(id); toast('已取消，東西退回'); g38render(); }
function xAccept(id){ var o=XN.board.filter(function(x){ return x.id===id; })[0]; if(!o) return; if(o.from===myNetId()){ toast('這是你自己的單'); return; } if(!takeGoods(o.want)) return; if(!xSend(o.from,{t:'acc',id:id,want:o.want})) refundGoods(o.want); else toast('\uD83E\uDD1D 已送出成交請求…'); }
/* 離開房間或重新整理：自己掛著的單全部退回 */
function escRefundAll(){ if(!G38.esc.length||!CAR) return; G38.esc.forEach(function(o){ refundGoods(o.give); }); G38.esc=[]; g38Save(); }
var _netLeave38=typeof netLeave==='function'?netLeave:null; if(_netLeave38) netLeave=function(a){ try{ escRefundAll(); XN.board=[]; }catch(e){ bkgErr(e,'netLeave38'); } return _netLeave38.apply(this,arguments); };
var _netDrop38=typeof netDropRemote==='function'?netDropRemote:null; if(_netDrop38) netDropRemote=function(id){ try{ if(NET.host&&XN.board.some(function(o){ return o.from===id; })){ XN.board=XN.board.filter(function(o){ return o.from!==id; }); xBoard(); } }catch(e){ bkgErr(e,'netDrop38'); } return _netDrop38.apply(this,arguments); };

/* ================= v38 介面：政府與經濟面板、HUD、政府中心入口、每秒運作 ================= */
(function(){ var css=''; var rules=['{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(600px,95%);max-height:88%;display:none;flex-direction:column;background:rgba(255,255,255,.97);border-radius:16px;box-shadow:0 8px 30px rgba(0,0,0,.35);z-index:60;font-size:14px;color:#222}',
  '.open{display:flex}',' .hd{display:flex;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid #eee;flex-wrap:wrap}',' .hd b{flex:1;font-size:16px}',' .hd .mn{color:#0a7a3a;font-weight:700}',' .hd .dm{color:#9a2a2a;font-weight:700}',
  ' .tb{display:flex;gap:4px;padding:8px 10px;overflow-x:auto;border-bottom:1px solid #eee;flex-shrink:0}',' .hd{flex-shrink:0}',' .tb button{white-space:nowrap}',' .bd{padding:10px 14px;overflow-y:auto}',
  ' button{border:0;border-radius:10px;padding:7px 10px;margin:3px 4px 3px 0;background:#eef2f6;font-size:13px;cursor:pointer;color:#222}',' button.on{background:#ffcf33;font-weight:700}',' button.dim{opacity:.45}',' button.bad{background:#ffe1dc}',' button.good{background:#dff5e6}',
  ' .rw{margin:6px 0;padding:8px;border-radius:10px;background:#f6f8fa;line-height:1.7}',' .rw.on{background:#fff6d6}',' .rw.red{background:#ffecec}',' p{margin:6px 0;line-height:1.6}',' small{opacity:.7}',
  ' .pb{display:inline-block;width:150px;height:9px;border-radius:5px;background:#dde3ea;vertical-align:middle;overflow:hidden}',' .pb i{display:block;height:100%;background:#2fb36a}',' .pb.r i{background:#e0533a}',
  ' input,select{font-size:13px;padding:5px 6px;border:1px solid #ccd;border-radius:8px;margin:2px 4px 2px 0;max-width:150px}',' h4{margin:10px 0 4px;font-size:14px}'];
  rules.forEach(function(r){ css+='#bkg-root .bkg-g38'+r+'\n'; });
  css+='#bkg-root .bkg-g38hud{position:absolute;left:50%;transform:translateX(-50%);top:122px;max-width:70%;text-align:center;padding:5px 10px;border-radius:12px;background:rgba(20,24,30,.72);color:#fff;font-size:12px;z-index:7;pointer-events:none;display:none;line-height:1.5}\n'+
    '#bkg-root .bkg-g38go{position:absolute;left:50%;bottom:150px;transform:translateX(-50%);z-index:9;display:none;border:0;border-radius:14px;padding:10px 16px;background:#14324f;color:#ffe9a8;font-size:15px;font-weight:700;box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:pointer}\n'+
    '#bkg-root .bkg-g38rec{position:absolute;right:12px;bottom:150px;z-index:9;display:none;border:0;border-radius:14px;padding:9px 13px;background:#2fae66;color:#fff;font-size:14px;font-weight:700;cursor:pointer}\n'+
    '#bkg-root.bkg-portrait .bkg-g38hud{top:150px;max-width:86%}\n';
  var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st); })();
var G38TABS=[['gov','\uD83C\uDFDB 政府中心'],['lic','\uD83E\uDEAA 證照'],['pol','\uD83D\uDDF3 從政'],['cop','\uD83D\uDC6E 警界'],['case','⚖ 廉政司法'],['biz','\uD83C\uDFE2 公司・回收・採礦'],['mkt','\uD83D\uDCB1 市場・交易'],['acct','\uD83D\uDC64 帳號']], G38TAB='gov';
function g38el(){ var b=$('.bkg-g38'); if(!b){ b=document.createElement('div'); b.className='bkg-g38'; root.appendChild(b);
    b.addEventListener('pointerdown',function(e){ e.stopPropagation(); b._down=1; }); b.addEventListener('pointerup',function(){ setTimeout(function(){ b._down=0; },60); });
    b.addEventListener('keydown',function(e){ e.stopPropagation(); }); b.addEventListener('keyup',function(e){ e.stopPropagation(); });
    b.addEventListener('click',function(e){ var t=e.target.closest('[data-a]'); if(!t) return; e.stopPropagation(); try{ g38act(t.getAttribute('data-a'),b); }catch(err){ bkgErr(err,'g38act'); } }); } return b; }
function g38open(tab){ var b=g38el(); if(tab) G38TAB=tab; b.classList.add('open'); if(document.pointerLockElement) document.exitPointerLock(); try{ closeMenu(); }catch(e){ bkgErr(e,'g38open'); } g38render(); }
function g38close(){ var b=$('.bkg-g38'); if(b) b.classList.remove('open'); }
function iv(b,n){ var el=b.querySelector('[data-i="'+n+'"]'); return el?el.value:''; }
function bar(v,red){ return '<span class="pb'+(red?' r':'')+'"><i style="width:'+clamp38(v,0,100)+'%"></i></span>'; }
function B38(a,t,cls){ return '<button data-a="'+a+'"'+(cls?' class="'+cls+'"':'')+'>'+t+'</button>'; }
function g38render(auto){ var b=$('.bkg-g38'); if(!b||!b.classList.contains('open')) return; if(auto&&(b._down||(document.activeElement&&b.contains(document.activeElement)&&/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)))) return;
  var h='<div class="hd"><b>\uD83C\uDFDB 政府與經濟</b><span class="mn">\uD83D\uDCB0 '+fm(CAR.money||0)+'</span><span class="dm">\uD83E\uDDE7 '+fm(G38.dirty)+'</span><button data-a="close">✕</button></div><div class="tb">'+G38TABS.map(function(t){ return '<button data-a="tab:'+t[0]+'"'+(t[0]===G38TAB?' class="on"':'')+'>'+t[1]+'</button>'; }).join('')+'</div><div class="bd">';
  try{ h+=(G38V[G38TAB]||G38V.gov)(); }catch(e){ bkgErr(e,'g38render '+G38TAB); h+='<p>畫面出錯了，請換個分頁。</p>'; }
  h+='</div>'; if(b._last!==h){ var sc=b.querySelector('.bd'), st=sc?sc.scrollTop:0; b.innerHTML=h; var sc2=b.querySelector('.bd'); if(sc2) sc2.scrollTop=st; b._last=h; } }
function statusHTML(){ return '<div class="rw">\uD83D\uDC64 身分：<b>'+escHTML(polTitle())+'</b>　聲望 '+Math.round(G38.rep)+' '+bar(G38.rep)+'<br>\uD83D\uDC40 被查風險 '+Math.round(G38.heat)+'% '+bar(G38.heat,1)+(G38.cs?'　⚖ 案件：<b>'+CASE38[G38.cs.st]+'</b>':'')+
  '<br>\uD83E\uDDE7 黑錢 '+fm(G38.dirty)+'　\uD83C\uDFDD 海外 '+fm(G38.hidden)+'　累計黑錢 '+fm(G38.dirtyTot)+(G38.rec?'　\uD83D\uDCD5 前科 '+G38.rec+' 次':'')+(inJail()?'<br>⛓ <b>服刑中</b>，剩 '+Math.ceil(G38.jail-G38.clock)+' 秒':'')+'</div>'; }
var G38V={
  gov:function(){ var n=govNear(), h=statusHTML();
    if(n){ var O=offs(n.town); h+='<p>\uD83D\uDCCD 你在 <b>'+escHTML(n.town)+' 政府服務中心</b>。可以申辦證照、公司登記、登記參選、加入警界、檢舉不法。</p>'+B38('tab:lic','\uD83E\uDEAA 申辦證照')+B38('tab:biz','\uD83C\uDFE2 公司登記')+B38('tab:pol','\uD83D\uDDF3 登記參選')+B38('tab:cop','\uD83D\uDC6E 加入警界')+B38('tab:case','\uD83D\uDCE8 檢舉');
      h+='<h4>\uD83D\uDC54 '+escHTML(n.town)+' 官員名冊</h4>'; OFFP.forEach(function(P){ var o=O[P.k]; if(o.me) return; h+='<div class="rw">'+o.n+' <b>'+escHTML(o.nm)+'</b>　交情 '+Math.round(o.rel)+'<br>'+B38('meet:'+n.town+':'+P.k,'\uD83C\uDF75 吃飯應酬（'+fm(BREF[o.lv])+'）')+B38('ask:'+n.town+':'+P.k,'\uD83E\uDDE7 塞紅包請託（'+fm(BREF[o.lv]*3)+'）','bad')+'</div>'; }); }
    else { h+='<p>政府服務中心在每座城市市中心旁的廣場（藍色招牌）。證照、公司登記、參選都要到那裡辦。</p>'+B38('nav','\uD83E\uDDED 帶我去最近的政府服務中心'); }
    h+='<div class="rw">官場事件彈窗（送紅包、線報）：<b>'+(G38.opts.ev!==false?'開':'關')+'</b> '+B38('evon',G38.opts.ev!==false?'關閉':'開啟')+'</div>';
    h+='<h4>\uD83D\uDCB5 資金</h4>'+B38('wash','\uD83E\uDDFC 用公司洗錢（7 成入帳）')+B38('off:1','\uD83C\uDFDD 黑錢匯到海外')+B38('off:-1','\uD83C\uDFDD 海外資金匯回')+'<p><small>黑錢可以直接拿來送紅包、買票、打點；要變成乾淨的錢只能洗錢。被搜索時會扣押 4 成黑錢，海外的錢不會被查到。</small></p>';
    h+='<h4>\uD83C\uDFC6 成就</h4>'+ACH38.map(function(a){ return '<div class="rw'+(G38.ach[a[0]]?' on':'')+'">'+(G38.ach[a[0]]?'✅ ':'⬜ ')+a[1]+'　<small>'+a[2]+'</small></div>'; }).join('');
    h+='<h4>\uD83D\uDCDC 最近紀錄</h4>'+(G38.log.slice(0,10).map(function(l){ return '<div><small>'+escHTML(l.m)+'</small></div>'; }).join('')||'<small>還沒有</small>'); return h; },
  lic:function(){ var n=govNear(), h='<p>每種行業都要有對應的證照才能營業。'+(n?'你在 <b>'+escHTML(n.town)+'</b> 政府服務中心，可以直接考照。':'<b>要到政府服務中心才能申辦。</b> '+B38('nav','\uD83E\uDDED 導航'))+'</p>';
    h+='<div class="rw">證照制度：<b>'+(G38.opts.licOn?'開啟':'關閉（不檢查證照）')+'</b> '+B38('licon',G38.opts.licOn?'關閉':'開啟')+'</div>';
    Object.keys(LIC38).forEach(function(k){ var L=LIC38[k], s=G38.lic[k]; h+='<div class="rw'+(s?' on':'')+'"><b>'+(s?(s.s==='shady'?'\uD83E\uDDE7 ':'✅ '):'\uD83E\uDEAA ')+L.n+'</b>　規費 '+fm(licFee(k))+'<br><small>'+L.d+(s&&s.s==='shady'?'（關說取得，營業時可能被稽查）':'')+'</small><br>'+
      (s?(s.s==='shady'&&n?B38('exam:'+k,'\uD83D\uDCDD 重新正式考照（洗白）'):''):(n?B38('exam:'+k,'\uD83D\uDCDD 考照申辦'):'')+B38('blic:'+k,'\uD83E\uDDE7 塞紅包通融','bad'))+'</div>'; }); return h; },
  pol:function(){ var h=statusHTML(), n=govNear();
    if(G38.camp){ var C=G38.camp, P=POL38[C.o]; h+='<div class="rw on">\uD83D\uDDF3 參選 <b>'+(C.o<=2?escHTML(C.town):'')+P.n+'</b>　對手：'+escHTML(C.riv)+'<br>民調支持度 '+Math.round(C.sup)+'% '+bar(C.sup)+'<br>⏱ 投票倒數 '+Math.max(0,Math.ceil(C.end-G38.clock))+' 秒</div>'+
      B38('camp:street','\uD83D\uDE47 掃街拜票')+B38('camp:rally','\uD83C\uDFA4 造勢晚會 '+fm(P.dep*0.3))+B38('camp:ad','\uD83D\uDCFA 買廣告 '+fm(P.dep*0.15))+B38('camp:smear','\uD83D\uDDDE 爆料對手')+B38('camp:buy','\uD83D\uDCB5 買票（賄選）','bad')+B38('camp:drop','\uD83E\uDD1D 收買對手退選 '+fm(P.dep*2),'bad')+B38('camp:quit','退選'); return h; }
    if(G38.pol){ var Pk=POL38[G38.pol.o]; h+='<div class="rw on">\uD83C\uDFDB 現任 <b>'+escHTML(polTitle())+'</b>　任期剩 '+Math.max(0,Math.ceil(G38.pol.end-G38.clock))+' 秒　月薪 '+fm(Pk.sal)+'/分鐘'+(Pk.k==='leg'?'<br>立法院'+(legImmune()?'會期中（不逮捕特權有效）':'休會中'):'')+'</div><h4>職權</h4>';
      (POWERS[Pk.k]||[]).forEach(function(r){ var s=cd38('p_'+r[0]); h+=B38('pow:'+r[0],r[1]+(s?'（'+s+'s）':''),(s?'dim ':'')+(/黑錢|風險/.test(r[2])?'bad':''))+'<small>'+r[2]+'</small><br>'; });
      h+=B38('resign','辭職下台'); return h; }
    h+='<p>台灣的民選公職：里長、市議員、市長、立法委員、總統（行政院長由總統任命）。從里長開始累積資歷，聲望越高越容易當選。'+(n?'':'<b>登記參選要到政府服務中心。</b> '+B38('nav','\uD83E\uDDED 導航'))+'</p>';
    POL38.forEach(function(P,i){ var okRun=G38.polMax>=P.need&&G38.rep>=P.rep; h+='<div class="rw">'+(G38.polMax>=i?'✅ ':'')+'<b>'+P.n+'</b>　'+(P.app?'由總統任命（當立委發動倒閣、或和總統交情好）':'保證金 '+fm(P.dep)+'，需要聲望 '+P.rep+(P.need>=0?'、當過'+POL38[P.need].n:''))+'<br>'+
      (!P.app&&n?B38('run:'+i,'\uD83D\uDDF3 登記參選'+(i<=2?' '+escHTML(n.town):''),okRun?'good':'dim'):'')+'</div>'; }); return h; },
  cop:function(){ var h=statusHTML(), C=G38.cop, n=govNear();
    if(!C){ h+='<p>考上警察特考（證照分頁）後，到政府服務中心報到就能加入警界。從警員做起，依法辦案累積功績升官；也可以收紅包、建「保護網」收規費……像傳說中的五億探長。</p>'+(n?B38('join','\uD83D\uDC6E 到 '+escHTML(n.town)+' 警察局報到','good'):B38('nav','\uD83E\uDDED 到政府服務中心報到')); return h; }
    var nx=COP38[C.r+1]; h+='<div class="rw on">\uD83D\uDC6E <b>'+escHTML(C.town)+' '+COP38[C.r].n+'</b>　功績 '+Math.round(G38.merit)+(nx?'（升'+nx.n+'要 '+nx.m+'）':'')+'<br>'+(C.duty?'\uD83D\uDE93 巡邏中：在城市裡會遇到案件':'\uD83D\uDECB 沒在巡邏')+'　保護網 '+C.net.length+' 家'+(C._last?'（上次規費 '+fm(C._last)+'）':'')+(G38.mods.boostT>G38.clock?'　×'+G38.mods.boost:'')+'</div>';
    h+=B38('duty',C.duty?'\uD83D\uDED1 下班':'\uD83D\uDE93 上班巡邏',C.duty?'on':'good'); CPOW.forEach(function(r){ var s=cd38('c_'+r[0]), lock=C.r<r[4]; h+=B38('cpow:'+r[0],r[1]+(lock?'（'+COP38[r[4]].n+'）':s?'（'+s+'s）':''),(lock||s?'dim ':'')+(/規費|兩道|督察|打點/.test(r[1])?'bad':''))+'<small>'+r[2]+'</small><br>'; });
    if(C.net.length) h+='<h4>\uD83D\uDD78 保護網</h4>'+C.net.slice(0,30).map(function(x,i){ return '<div><small>'+escHTML(x.k)+'　'+escHTML(x.nm)+'</small> '+B38('cut:'+i,'切割')+'</div>'; }).join('');
    h+='<br>'+B38('quitcop','辭去警職'); return h; },
  case:function(){ var h=statusHTML(), c=G38.cs;
    if(c){ h+='<div class="rw red">⚖ <b>'+escHTML(c.ag)+'</b> 正在調查你　階段：<b>'+CASE38[c.st]+'</b>'+(c.st===3?'（'+Math.max(0,Math.ceil(c.trial-G38.clock))+' 秒後宣判）':'')+'<br>證據強度 '+Math.round(c.ev)+' '+bar(c.ev,1)+'<br><small>案由：'+escHTML(c.why.join('、'))+'</small></div>'+
      B38('cs:lawyer','\uD83D\uDC68\u200D⚖\uFE0F 請大律師（'+fm(Math.max(3000,Math.round(G38.dirty*0.05)))+'）')+B38('cs:destroy','\uD83D\uDD25 銷毀證據（賭一把）','bad')+B38('cs:fix','\uD83E\uDDE7 關說辦案人員','bad')+B38('cs:goat','\uD83E\uDDCD 找人頂罪（要手下）','bad')+B38('cs:lowkey','\uD83E\uDD2B 低調一陣子')+'<br>'; }
    else h+='<p>目前沒有被調查。風險越高，政風、督察或廉政署立案的機率越高；風險會隨時間慢慢下降。</p>';
    h+='<p>\uD83D\uDC65 手下：'+G38.crew+' 人 '+B38('crew','招募手下（'+fm(5000)+'）')+'</p>';
    h+='<h4>\uD83D\uDCC1 證據與檢舉</h4><p><small>檢舉成功可領檢舉獎金，對方會被撤職法辦（遊戲情節）。蒐證的方法：巡邏辦案、線報、拒絕索賄時錄音、多人遊戲目擊別人行賄。</small></p>';
    h+=(G38.ev.map(function(e){ return '<div class="rw">'+escHTML(e.post)+' <b>'+escHTML(e.nm)+'</b>'+(e.town?'（'+escHTML(e.town)+'）':'')+'：'+escHTML(e.crime)+'　證據力 '+Math.round(e.s)+'<br>'+B38('rep:'+e.id,'\uD83D\uDCE8 向廉政署檢舉','good')+B38('drop:'+e.id,'銷毀')+'</div>'; }).join('')||'<small>還沒有證據</small>'); return h; },
  biz:function(){ var h='<h4>\uD83C\uDF92 你的背包（物資）</h4><div class="rw">'+gdList(G38.goods)+'<br>'+B38('recpick','♻ 撿附近的回收物')+B38('sellbag','\uD83D\uDCB5 回收物賣給 NPC 回收商（7.5 成）')+B38('invore','⛏ 背包礦石換成物資')+'</div>';
    var cos=myCos(); h+='<h4>\uD83C\uDFE2 你的公司（'+cos.length+'）</h4>';
    cos.forEach(function(co){ var C=CO38[co.type]; h+='<div class="rw on"><b>'+(co.type==='rec'?'♻ ':'⛏ ')+escHTML(co.name)+'</b>　'+C.n+'・'+escHTML(co.town)+'　員工 '+co.workers+' 人（每人每分鐘 '+fm(C.wage)+'）　累計營收 '+fm(co.earn||0)+'<br>庫存：'+gdList(co.stock)+(co.type==='rec'?'<br>已打包：'+gdList(co.pk):'')+'<br>';
      h+=B38('hire:'+co.id,'＋僱用')+B38('fire:'+co.id,'－資遣');
      if(co.type==='rec'){ h+=(co.yard&&yardOf(co)?'':B38('yard:'+co.id,'\uD83C\uDFD7 在附近興建回收場 '+fm(CO38.rec.build),'good'))+B38('bag2y:'+co.id,'\uD83C\uDF92 背包回收物放進場')+B38('rsell:'+co.id,'\uD83D\uDE9A 出貨給再生工廠')+'<br><small>收購價（拾荒長輩會照價格決定要不要賣給你）：</small><br>';
        REC_MIX.forEach(function(m){ h+='<small>'+GD38[m[0]].n+'</small> <input data-i="bp_'+co.id+'_'+m[0]+'" type="number" step="0.5" min="0" value="'+co.buy[m[0]]+'" style="width:64px"> '; }); h+=B38('setbuy:'+co.id,'更新收購價')+(co.lastBuy?'<br><small>'+escHTML(co.lastBuy)+'</small>':''); }
      else { h+=(co.claim?'<small>礦區豐度 '+((co.claim.rich||0)*100).toFixed(1)+'%</small> ':B38('claim:'+co.id,'⛏ 以目前位置申請礦區 '+fm(CO38.mine.claim),'good'))+B38('inv2co:'+co.id,'\uD83C\uDF92 背包礦石交給公司')+B38('osell:'+co.id,'\uD83D\uDCB5 賣給收購商（8.5 成）')+B38('oload:'+co.id,'\uD83D\uDE9A 裝上傾卸車')+B38('ohaul','\uD83C\uDFED 整車交貨（11.5 成）')+(co.lastMine?'<br><small>礦工剛挖到：'+escHTML(co.lastMine)+'</small>':''); }
      h+='</div>'; });
    var n=govNear(); h+='<h4>➕ 登記新公司</h4>'+(n?'<input data-i="coname" placeholder="公司名稱（可空白）" maxlength="16"> '+B38('newco:rec','♻ 資源回收場（'+fm(CO38.rec.fee)+'）')+B38('newco:mine','⛏ 採礦公司（'+fm(CO38.mine.fee)+'）'):'<p><small>公司登記要到政府服務中心。</small> '+B38('nav','\uD83E\uDDED 導航')+'</p>');
    h+='<p><small>資源回收場：開資源回收車到自己的回收場卸貨、收購拾荒長輩的回收物、請員工分類打包，再賣給再生工廠。採礦公司：在礦區裡挖到的礦（開工程機具或沙盒無限建造模式）自動入庫，也可以請礦工；生存模式挖到的礦可以從背包交給公司。</small></p>'; return h; },
  mkt:function(){ var h='<h4>\uD83D\uDCC8 今日行情</h4><div class="rw">'+Object.keys(GD38).map(function(k){ var m=G38.mkt[k]; return GD38[k].n+' '+fm(gdPrice(k))+'/'+GD38[k].u+(m>1.05?' \uD83D\uDD3A':m<0.95?' \uD83D\uDD3B':''); }).join('<br>')+'</div>';
    var opt=Object.keys(GD38).map(function(k){ return '<option value="'+k+'">'+GD38[k].n+'</option>'; }).join('');
    h+='<h4>\uD83D\uDCCB 掛單給 NPC 市場（不用連線也能交易）</h4><select data-i="ok">'+opt+'</select><input data-i="oq" type="number" min="1" placeholder="數量" style="width:70px"><input data-i="op" type="number" min="1" placeholder="單價" style="width:70px">'+B38('ord:sell','掛賣單')+B38('ord:buy','掛買單');
    h+=G38.orders.map(function(o){ return '<div class="rw">'+(o.side==='sell'?'賣':'買')+' '+GD38[o.k].n+' '+o.q+' @ '+fm(o.price)+' '+B38('ocan:'+o.id,'取消')+'</div>'; }).join('');
    h+='<h4>\uD83D\uDC65 多人：轉帳與玩家交易</h4>';
    if(!netOn()){ h+='<p><small>加入或建立多人房間後，就能互相轉帳、送紅包給當官的玩家、或自己開交易單讓別人接。</small></p>'; return h; }
    var pl=netPlayers().filter(function(p){ return p.id!=='me'; }), pls=pl.map(function(p){ return '<option value="'+p.id+'">'+escHTML(p.name)+(XN.titles[p.id]?'（'+escHTML(XN.titles[p.id])+'）':'')+'</option>'; }).join('');
    h+='<div class="rw">'+(pl.length?pl.map(function(p){ return '\uD83D\uDC64 '+escHTML(p.name)+'　<small>'+escHTML(XN.titles[p.id]||'平民')+'</small>'; }).join('<br>'):'房間裡只有你')+'</div>';
    if(pl.length){ h+='<h4>\uD83D\uDCB8 轉帳</h4><select data-i="pto">'+pls+'</select><input data-i="pv" type="number" min="1" placeholder="金額" style="width:90px"><input data-i="pm" placeholder="備註" maxlength="30" style="width:120px"><br><select data-i="pk"><option value="gift">一般轉帳</option><option value="bribe">\uD83E\uDDE7 紅包（請託當官的玩家）</option></select><select data-i="pl"><option value="">（紅包請託項目）</option>'+Object.keys(LIC38).map(function(k){ return '<option value="'+k+'">通融：'+LIC38[k].n+'</option>'; }).join('')+'</select><label><input type="checkbox" data-i="pd"> 用黑錢</label> '+B38('pay','送出','good'); }
    h+='<h4>\uD83E\uDD1D 開交易單</h4><small>我給：</small><input data-i="gm" type="number" min="0" placeholder="錢" style="width:70px"><select data-i="gk"><option value="">（物資）</option>'+opt+'</select><input data-i="gq" type="number" min="0" placeholder="數量" style="width:60px"><br><small>我要：</small><input data-i="wm" type="number" min="0" placeholder="錢" style="width:70px"><select data-i="wk"><option value="">（物資）</option>'+opt+'</select><input data-i="wq" type="number" min="0" placeholder="數量" style="width:60px"><select data-i="wto"><option value="*">所有人</option>'+pls+'</select>'+B38('post','掛出','good');
    h+='<h4>\uD83D\uDCCB 交易看板</h4>'+(XN.board.map(function(o){ var mine=o.from===myNetId(); if(o.to!=='*'&&o.to!==myNetId()&&!mine) return ''; function bs(b){ return (b.m?fm(b.m)+' ':'')+(Object.keys(b.g||{}).length?gdList(b.g):''); }
      return '<div class="rw">'+escHTML(o.fn||'玩家')+' 給 <b>'+bs(o.give)+'</b> ⇄ 要 <b>'+bs(o.want)+'</b> '+(mine?B38('xcan:'+o.id,'取消'):B38('xacc:'+o.id,'成交','good'))+'</div>'; }).join('')||'<small>還沒有交易單</small>'); return h; },
  acct:function(){ return typeof acctHTML==='function'?acctHTML():'<p>帳號系統載入中</p>'; } };
function g38act(a,b){ var p=a.split(':'), k=p[0], v=p[1], w=p[2];
  if(k==='close'){ g38close(); return; } if(k==='tab'){ G38TAB=v; g38render(); return; } if(k==='nav'){ g38close(); navToGov(); return; }
  if(k==='evon'){ G38.opts.ev=G38.opts.ev===false; }
  else if(k==='licon'){ G38.opts.licOn=!G38.opts.licOn; toast(G38.opts.licOn?'證照制度開啟':'證照制度關閉：各行業不檢查證照'); }
  else if(k==='exam'){ examStart(v); return; } else if(k==='blic'){ var n=govNear(), o=offs(n?n.town:govTownName(PP().x,PP().z)).clerk; bribe(o,Math.round((licFee(v)+BREF[1])*(n?1.6:2.4)),'通融核發'+LIC38[v].n,function(){ licGrant(v,true); }); }
  else if(k==='meet'){ var o2=offs(v)[w]; if(!payClean(BREF[o2.lv],'和'+o2.nm+'吃飯應酬')) return; o2.rel=Math.min(100,o2.rel+(o2.hon>0.7?3:10)); heat(1); toast('\uD83C\uDF75 和 '+o2.n+o2.nm+' 交情 '+Math.round(o2.rel)); }
  else if(k==='ask'){ var o3=offs(v)[w]; bribe(o3,BREF[o3.lv]*3,'請託',function(){ o3.rel=Math.min(100,o3.rel+15); if(w==='eth'||w==='pros'||w==='ia'){ if(G38.cs){ G38.cs.ev=Math.max(0,G38.cs.ev-25); toast('\uD83E\uDD2B '+o3.nm+' 答應「關照」你的案子'); } else { heat(-10); toast('\uD83E\uDD2B '+o3.nm+' 答應有風聲會先通知你'); } } else if(w==='mayor'||w==='chief'){ gainDirty(BREF[o3.lv]*rnd38(2,5),'拿到內定標案的回扣'); } else toast('\uD83E\uDD1D '+o3.nm+' 收下了，以後辦事方便'); }); }
  else if(k==='wash') launder(); else if(k==='off') offshore(+v);
  else if(k==='run'){ var n2=govNear(); if(!n2){ toast('要到政府服務中心登記'); return; } campStart(+v,n2.town); return; } else if(k==='camp'){ campAct(v); return; }
  else if(k==='pow'){ polAct(v); return; } else if(k==='resign'){ ask('確定要辭職嗎？',function(){ g38log('辭去'+POL38[G38.pol.o].n); G38.pol=null; g38Save(); g38render(); }); return; }
  else if(k==='join'){ var n3=govNear(); if(n3) copJoin(n3.town); return; } else if(k==='duty'){ G38.cop.duty=!G38.cop.duty; G38.dutyT=G38.clock+20; toast(G38.cop.duty?'\uD83D\uDE93 開始巡邏：在城市裡走動或開車，會遇到案件':'\uD83D\uDED1 下班'); }
  else if(k==='cpow'){ copAct(v); return; } else if(k==='cut'){ G38.cop.net.splice(+v,1); heat(-2); } else if(k==='quitcop'){ ask('確定辭去警職？',function(){ G38.cop=null; g38Save(); g38render(); }); return; }
  else if(k==='cs'){ caseResp(v); return; } else if(k==='crew'){ if(payAny(5000,'招募手下')){ G38.crew++; heat(2); } }
  else if(k==='rep'){ evReport(v); return; } else if(k==='drop'){ G38.ev=G38.ev.filter(function(e){ return e.id!=v; }); }
  else if(k==='recpick'){ recPick(); } else if(k==='sellbag'){ sellBagNPC(); return; } else if(k==='invore'){ var n4=0; Object.keys(ITEM2GD).forEach(function(id){ if(!ITEMS[id]) return; var q=countItem(id); if(q>0){ takeItem(id,q); gdAdd(G38.goods,ITEM2GD[id],q); n4+=q; } }); toast(n4?'⛏ '+n4+' 個礦石換成物資':'背包沒有礦石'); }
  else if(k==='newco'){ coNew(v,iv(b,'coname')); return; }
  else if(k==='hire'||k==='fire'||k==='yard'||k==='bag2y'||k==='rsell'||k==='setbuy'||k==='claim'||k==='inv2co'||k==='osell'||k==='oload'){ var co=G38.co.filter(function(c){ return String(c.id)===v; })[0]; if(!co) return;
    if(k==='hire'){ if(co.workers>=12){ toast('最多 12 人'); return; } co.workers++; toast('＋僱用 1 人（'+co.workers+' 人）'); } else if(k==='fire'){ co.workers=Math.max(0,co.workers-1); }
    else if(k==='yard') yardBuild(co); else if(k==='bag2y') bagToYard(co); else if(k==='rsell') recSell(co); else if(k==='claim') claimNew(co); else if(k==='inv2co') oreDeliverInv(co); else if(k==='osell') oreNearSell(co); else if(k==='oload') oreLoad(co);
    else if(k==='setbuy'){ REC_MIX.forEach(function(m){ var x=parseFloat(iv(b,'bp_'+co.id+'_'+m[0])); if(x>=0) co.buy[m[0]]=Math.round(x*10)/10; }); toast('收購價已更新'); } }
  else if(k==='ohaul'){ oreHaulSell(); return; }
  else if(k==='ord'){ ordPost(v,iv(b,'ok'),+iv(b,'oq'),+iv(b,'op')); return; } else if(k==='ocan'){ ordCancel(v); return; }
  else if(k==='pay'){ var cb=b.querySelector('[data-i="pd"]'); xPay(iv(b,'pto'),+iv(b,'pv'),iv(b,'pm'),iv(b,'pk'),iv(b,'pl'),cb&&cb.checked); return; }
  else if(k==='post'){ var give={m:Math.max(0,Math.round(+iv(b,'gm')||0)),g:{}}, want={m:Math.max(0,Math.round(+iv(b,'wm')||0)),g:{}}; if(iv(b,'gk')&&+iv(b,'gq')>0) give.g[iv(b,'gk')]=+iv(b,'gq'); if(iv(b,'wk')&&+iv(b,'wq')>0) want.g[iv(b,'wk')]=+iv(b,'wq');
    if(!give.m&&!Object.keys(give.g).length){ toast('「我給」至少要填一樣'); return; } if(!want.m&&!Object.keys(want.g).length){ toast('「我要」至少要填一樣'); return; } xPost(iv(b,'wto'),give,want); return; }
  else if(k==='xcan'){ xCancel(v); return; } else if(k==='xacc'){ xAccept(v); return; }
  else if(k.indexOf('acct')===0&&typeof acctAct==='function'){ acctAct(k,v,b); return; }
  g38Save(); g38render(); }
function caseResp(a){ var c=G38.cs; if(!c) return; var s=cd38('cs_'+a); if(s){ toast('⏳ '+s+' 秒後'); return; }
  if(a==='lawyer'){ var cost=Math.max(3000,Math.round(G38.dirty*0.05)); if(!payClean(cost,'律師費')) return; cd38('cs_'+a,60); c.ev=Math.max(0,c.ev-15); toast('\uD83D\uDC68\u200D⚖\uFE0F 律師找到程序瑕疵，證據強度 -15'); }
  else if(a==='destroy'){ cd38('cs_'+a,60); if(Math.random()<0.5){ c.ev=Math.max(0,c.ev-25); toast('\uD83D\uDD25 證據燒掉了，證據強度 -25'); } else { c.ev=Math.min(100,c.ev+20); if(c.why.indexOf('湮滅證據')<0) c.why.push('湮滅證據'); heat(10); toast('\uD83D\uDEA8 銷毀證據被拍到，多一條湮滅證據罪！'); } }
  else if(a==='fix'){ var town=G38.cop?G38.cop.town:govTownName(PP().x,PP().z), o=offs(town)[G38.cop?'ia':'pros']; cd38('cs_'+a,90); bribe(o,Math.round(BREF[o.lv]*4+c.ev*500),'關說案件',function(){ c.ev=Math.max(0,c.ev-40); toast('\uD83E\uDD2B '+o.nm+' 收了，案子「冷處理」'); }); if(G38.cs===c&&c.ev>0&&Math.random()<0.2) c.ev+=5; }
  else if(a==='goat'){ if(G38.crew<1){ toast('沒有手下可以頂罪'); return; } if(!payAny(30000+c.ev*800,'安家費')) return; cd38('cs_'+a,120); G38.crew--; c.ev=Math.max(0,c.ev-50); toast('\uD83E\uDDCD 手下出面頂罪，證據強度 -50'); }
  else if(a==='lowkey'){ cd38('cs_'+a,120); heat(-15); toast('\uD83E\uDD2B 低調一陣子，風險下降'); }
  g38Save(); g38render(); }
function examStart(k){ var n=govNear(); if(!n){ toast('考照要到政府服務中心'); navToGov(); return; } if(inJail()){ toast('⛓ 服刑中'); return; } var fee=licFee(k), L=LIC38[k], clerk=offs(n.town).clerk;
  function run(){ var pool=(QZ38[L.q]||QZ38.safety).slice().sort(function(){ return Math.random()-0.5; }).slice(0,2), i=0;
    function q(){ if(i>=pool.length){ if(fee&&!payClean(fee,'證照規費')) return; licGrant(k,false); G38.rep=clamp38(G38.rep+1,0,100); g38render(); return; } var Q=pool[i], ord=[0,1,2].sort(function(){ return Math.random()-0.5; });
      choice('\uD83D\uDCDD '+L.n+'（第 '+(i+1)+'/'+pool.length+' 題）',Q[0],ord.map(function(j){ return {l:Q[1][j],fn:function(){ if(j===Q[2]){ i++; q(); } else { toast('❌ 答錯了，請再考一次（不收費）'); snd('err'); } }}; })); }
    q(); }
  if(clerk.hon<0.35&&Math.random()<0.4){ var amt=Math.round(BREF[1]*rnd38(1,2.5));
    choice('\uD83E\uDD28 承辦員 '+clerk.nm+' 壓低聲音','「這件要排很久喔……如果有一點心意，今天就可以拿到。」（暗示紅包 '+fm(amt)+'）',[
      {l:'\uD83E\uDDE7 給紅包，免考直接拿',s:'風險上升，證照算「關說取得」',fn:function(){ var r=payAny(amt,'紅包給承辦員'); if(!r) return; heat(6,'行賄承辦員'); clerk.rel+=5; licGrant(k,true); g38render(); }},
      {l:'\uD83D\uDE45 照規矩考試',fn:run},{l:'\uD83C\uDF99 偷偷錄音蒐證，再照規矩考',s:'取得索賄證據，可以向廉政署檢舉',fn:function(){ evAdd(n.town,'clerk',clerk.nm,clerk.n,'對民眾索賄',65); run(); }}]); return; }
  run(); }
/* ---- 選單按鈕、HUD、政府中心入口 ---- */
(function(){ var c=$('[data-act=career]'); if(!c) return; var b=document.createElement('button'); b.textContent='\uD83C\uDFDB 政府與經濟'; b.setAttribute('data-x','g38'); b.addEventListener('click',function(e){ e.stopPropagation(); g38open(); }); c.parentNode.insertBefore(b,c); })();
(function(){ var go=document.createElement('button'); go.className='bkg-g38go'; root.appendChild(go); go.addEventListener('pointerdown',function(e){ e.stopPropagation(); }); go.addEventListener('click',function(e){ e.stopPropagation(); g38open('gov'); });
  var rb=document.createElement('button'); rb.className='bkg-g38rec'; rb.textContent='♻ 撿回收'; root.appendChild(rb); rb.addEventListener('pointerdown',function(e){ e.stopPropagation(); }); rb.addEventListener('click',function(e){ e.stopPropagation(); recPick(); }); })();
function g38hud(){ var el=$('.bkg-g38hud'); if(!el){ el=document.createElement('div'); el.className='bkg-g38hud'; root.appendChild(el); } var L=[];
  if(G38.pol||G38.cop) L.push('\uD83C\uDFDB '+polTitle()); if(G38.camp) L.push('\uD83D\uDDF3 支持度 '+Math.round(G38.camp.sup)+'%・投票倒數 '+Math.max(0,Math.ceil(G38.camp.end-G38.clock))+' 秒');
  if(G38.dirty>0||G38.heat>=5) L.push('\uD83E\uDDE7 '+fm(G38.dirty)+'　\uD83D\uDC40 '+Math.round(G38.heat)+'%'); if(G38.cs&&G38.cs.st>0) L.push('⚖ '+CASE38[G38.cs.st]+(G38.cs.st===3?' '+Math.max(0,Math.ceil(G38.cs.trial-G38.clock))+' 秒後宣判':''));
  if(inJail()) L.push('⛓ 服刑中 '+Math.ceil(G38.jail-G38.clock)+' 秒'); var on=L.length&&gameOn()&&$('.bkg-start').style.display==='none';
  el.style.display=on?'block':'none'; var t=L.join('<br>'); if(el._t!==t){ el.innerHTML=t; el._t=t; }
  var go=$('.bkg-g38go'); G38N=gameOn()?govNear():null; if(go){ var show=!!G38N&&!$('.bkg-g38.open'); go.style.display=show?'block':'none'; if(show) go.textContent='\uD83C\uDFDB 進入 '+G38N.town+' 政府服務中心'; }
  var rb=$('.bkg-g38rec'); if(rb) rb.style.display=(gameOn()&&S.walking&&!S.driving&&recNear())?'block':'none'; }
var G38T={a:0,b:0,c:0,ev:40,off:90,role:0,mkt:0,co:0,sal:0,save:0,hud:0};
function g38tick(dt){ if(!gameOn()) return; if(!G38T.esc){ G38T.esc=1; escRefundAll(); } G38.clock+=dt; var T_=G38T; T_.a+=dt; T_.b+=dt; T_.hud+=dt; T_.save+=dt; T_.role+=dt; T_.mkt+=dt; T_.co+=dt; T_.sal+=dt; T_.ev-=dt; T_.off-=dt;
  if(T_.hud>=0.5){ T_.hud=0; g38hud(); }
  if(T_.b>=1){ T_.b=0; govScanT-=1; if(govScanT<=0){ govScanT=4; govScan(); govLabelTick(); } MINE_ON=G38.co.some(function(c){ return c.claim&&c.seed===S.seed; })?1:0; }
  if(T_.a>=2){ T_.a=0; g38CaseTick(); campTick(); polTick(); copPromo(); G38.heat=Math.max(0,G38.heat-0.16); if(G38.mods.feeT&&G38.mods.feeT<G38.clock){ G38.mods.fee=1; G38.mods.feeT=0; } if(G38.mods.boostT&&G38.mods.boostT<G38.clock){ G38.mods.boost=1; }
    if(!G38.gf&&CAR){ G38.gf=1; Object.keys(CAR2LIC).forEach(function(id){ if(jobXP(id)>0&&!G38.lic[CAR2LIC[id]]) licGrant(CAR2LIC[id],false,true); }); } g38render(true); }
  if(T_.co>=30){ T_.co=0; coTick(); ordTick(); }
  if(T_.sal>=60){ T_.sal=0; var s=0; if(G38.pol) s+=POL38[G38.pol.o].sal; if(G38.cop) s+=COP38[G38.cop.r].sal; if(s&&!inJail()) gainClean(s,'薪水',true); copNetTick(); coWages(); if(G38.crony&&G38.pol&&POL38[G38.pol.o].k==='pres') gainDirty(Math.round(BREF[5]*rnd38(0.5,1.2)),null); }
  if(T_.mkt>=60){ T_.mkt=0; mktDrift(); }
  if(T_.ev<=0){ T_.ev=rnd38(40,65); if(G38.cop&&G38.cop.duty) copEvent(); }
  if(T_.off<=0){ T_.off=rnd38(80,130); var P=PP(), t=townAt(Math.floor(P.x/VS),Math.floor(P.z/VS)); if(t&&!inJail()&&G38.opts.ev!==false&&!$('.bkg-vtalk.open')) offerTick(); }
  if(T_.role>=15){ T_.role=0; if(netOn()) xSend('*',{t:'role',title:polTitle()}); }
  if(T_.save>=10){ T_.save=0; g38Save(); } }
var _wuG38=workUpdate; workUpdate=function(dt){ _wuG38(dt); try{ g38tick(Math.min(dt,0.5)); }catch(e){ bkgErr(e,'g38tick'); } };
var _rwG38=resetWorld; resetWorld=function(){ _rwG38(); try{ claimVis(); GOVL=[]; Object.keys(govLabels).forEach(function(k){ scene.remove(govLabels[k]); }); govLabels={}; }catch(e){ bkgErr(e,'g38 reset'); } };
SNAPL.push(function(){ setTimeout(function(){ try{ claimVis(); govScan(); }catch(e){ bkgErr(e,'g38 snapl'); } },500); });
window.addEventListener('beforeunload',function(){ try{ escRefundAll(); g38Save(); }catch(e){ bkgErr(e,'g38 unload'); } });

/* ================= v38 玩家註冊／登入系統＋雲端保存遊戲進度（Apps Script 或自架伺服器，同一套 API） ================= */
/* 密碼只在本機做 SHA-256 雜湊後才送出；本機只存登入憑證（token），不存密碼 */
function sha256hex(str){ var u=unescape(encodeURIComponent(str)), n=u.length, i, j, w=[], H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],
  K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  var bytes=[]; for(i=0;i<n;i++) bytes.push(u.charCodeAt(i)); bytes.push(0x80); while(bytes.length%64!==56) bytes.push(0); var bl=n*8; for(i=7;i>=0;i--) bytes.push(i>3?0:(bl>>>(i*8))&255);
  function r(x,c){ return (x>>>c)|(x<<(32-c)); }
  for(var o=0;o<bytes.length;o+=64){ for(i=0;i<16;i++) w[i]=(bytes[o+i*4]<<24)|(bytes[o+i*4+1]<<16)|(bytes[o+i*4+2]<<8)|bytes[o+i*4+3];
    for(i=16;i<64;i++){ var s0=r(w[i-15],7)^r(w[i-15],18)^(w[i-15]>>>3), s1=r(w[i-2],17)^r(w[i-2],19)^(w[i-2]>>>10); w[i]=(w[i-16]+s0+w[i-7]+s1)|0; }
    var a=H[0],b=H[1],c=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
    for(i=0;i<64;i++){ var t1=(h+(r(e,6)^r(e,11)^r(e,25))+((e&f)^(~e&g))+K[i]+w[i])|0, t2=((r(a,2)^r(a,13)^r(a,22))+((a&b)^(a&c)^(b&c)))|0; h=g; g=f; f=e; e=(d+t1)|0; d=c; c=b; b=a; a=(t1+t2)|0; }
    H[0]=(H[0]+a)|0; H[1]=(H[1]+b)|0; H[2]=(H[2]+c)|0; H[3]=(H[3]+d)|0; H[4]=(H[4]+e)|0; H[5]=(H[5]+f)|0; H[6]=(H[6]+g)|0; H[7]=(H[7]+h)|0; }
  var out=''; for(i=0;i<8;i++){ for(j=7;j>=0;j--) out+=((H[i]>>>(j*4))&15).toString(16); } return out; }
function pwHash(id,pw){ return sha256hex('bkg3d:'+id+':'+pw); }
var ACCT={mode:'login',busy:false,msg:'',top:null,legacy:false};
try{ CLOUD.tok=localStorage.getItem(LS+'gtok')||''; CLOUD.nick=localStorage.getItem(LS+'gnick')||''; if(CLOUD.tok&&localStorage.getItem(LS+'gpw')){ localStorage.removeItem(LS+'gpw'); CLOUD.pw=''; } }catch(e){ bkgErr(e,'acct init'); }
function acctStore(){ try{ localStorage.setItem(LS+'gid',CLOUD.id||''); localStorage.setItem(LS+'gtok',CLOUD.tok||''); localStorage.setItem(LS+'gnick',CLOUD.nick||''); if(CLOUD.tok) localStorage.removeItem(LS+'gpw'); else if(CLOUD.pw) localStorage.setItem(LS+'gpw',CLOUD.pw); else localStorage.removeItem(LS+'gpw'); localStorage.setItem(LS+'gauto',CLOUD.auto?'1':'0'); }catch(e){ bkgErr(e,'acctStore'); } }
function acctStats(){ var a=0; try{ a=Object.keys(G38.ach).length; }catch(e){ bkgErr(e,'acctStats'); } return {nick:CLOUD.nick||CLOUD.id,title:polTitle(),money:Math.round(CAR&&CAR.money||0),ach:a,ver:GAME_VER}; }
var _gasCall38=gasCall; gasCall=function(req){ if(CLOUD.tok&&req.id&&req.action!=='login'&&req.action!=='register'){ req.tok=CLOUD.tok; delete req.pw; } if(req.action==='save'&&(!req.n||req.i===req.n-1)){ try{ req.st=acctStats(); }catch(e){ bkgErr(e,'acct st'); } }
  return _gasCall38(req).catch(function(e){ if(/登入已過期|token/i.test(e.message)){ CLOUD.tok=''; acctStore(); ACCT.msg='⚠\uFE0F 登入已過期，請重新登入'; } throw e; }); };
cloudCred=function(){ if(!CLOUD.gas){ cloudMsg('⚠\uFE0F 還沒設定雲端存檔伺服器網址'); return false; } if(!CLOUD.id||!(CLOUD.pw||CLOUD.tok)){ cloudMsg('⚠\uFE0F 請先登入或註冊帳號（\uD83C\uDFDB 政府與經濟 → \uD83D\uDC64 帳號）'); return false; } return true; };
cloudTick=function(dt){ CLOUD.t+=dt; if(CLOUD.t<300) return; CLOUD.t=0; if(CLOUD.auto&&CLOUD.gas&&CLOUD.id&&(CLOUD.pw||CLOUD.tok)&&!CLOUD.busy) cloudUpload(true); };
function acctSet(m){ ACCT.msg=m; g38render(); }
function acctCheck(id,pw){ if(!/^[A-Za-z0-9_\-一-鿿]{3,24}$/.test(id)){ acctSet('❌ 帳號要 3～24 個字（英文、數字、中文、_ 或 -）'); return false; } if(!pw||pw.length<6){ acctSet('❌ 密碼至少 6 個字'); return false; } if(!CLOUD.gas){ acctSet('❌ 還沒設定伺服器網址'); return false; } return true; }
function acctDone(j,id,nick){ CLOUD.id=id; CLOUD.tok=j.tok||''; CLOUD.nick=nick||j.nick||id; CLOUD.auto=true; ACCT.busy=false; acctStore(); }
function acctRegister(id,pw,pw2,nick){ if(ACCT.busy) return; id=String(id||'').trim(); nick=cleanName(nick||'',12)||id; if(!acctCheck(id,pw)) return; if(pw!==pw2){ acctSet('❌ 兩次密碼不一樣'); return; }
  ACCT.busy=true; acctSet('⏳ 註冊中…'); gasCall({action:'register',id:id,pw:pwHash(id,pw),nick:nick}).then(function(j){ acctDone(j,id,nick); acctSet('\uD83C\uDF89 註冊成功，已登入！正在把目前進度存到雲端…'); toast('\uD83C\uDF89 歡迎 '+nick+'！'); cloudUpload(true); })
  .catch(function(e){ ACCT.busy=false; if(/未知的動作/.test(e.message)){ ACCT.legacy=true; CLOUD.id=id; CLOUD.pw=pwHash(id,pw); CLOUD.nick=nick; CLOUD.auto=true; acctStore(); acctSet('ℹ\uFE0F 這台伺服器是舊版（v28 的 Code.gs），改用相容模式：第一次上傳就會建立帳號'); cloudUpload(true); return; } acctSet('❌ 註冊失敗：'+e.message); }); }
function acctLogin(id,pw){ if(ACCT.busy) return; id=String(id||'').trim(); if(!acctCheck(id,pw)&&!(pw&&pw.length>=4)) return; ACCT.busy=true; acctSet('⏳ 登入中…'); var ph=pwHash(id,pw);
  function ok(j){ acctDone(j,id,j.nick); acctSet('✅ 已登入 '+(j.nick||id)+(j.t?'。雲端有 '+new Date(j.t).toLocaleString()+' 的進度':'')); toast('\uD83D\uDC64 已登入 '+(j.nick||id));
    if(j.t) choice('☁\uFE0F 雲端有你的進度','最後雲端存檔：'+new Date(j.t).toLocaleString()+'。要載入雲端進度（取代這台裝置的進度，會先備份），還是用這台裝置目前的進度覆蓋雲端？',[{l:'⬇ 載入雲端進度',fn:function(){ cloudDownload(); }},{l:'⬆ 用這台的進度上傳',fn:function(){ cloudUpload(); }},{l:'先不要',fn:function(){}}]); }
  gasCall({action:'login',id:id,pw:ph}).then(ok).catch(function(e){
    if(/未知的動作/.test(e.message)){ ACCT.busy=false; ACCT.legacy=true; CLOUD.id=id; CLOUD.pw=ph; CLOUD.nick=id; acctStore(); gasCall({action:'info',id:id,pw:ph}).then(function(j){ acctSet('✅ 相容模式登入（舊版伺服器）'); }).catch(function(e2){
        gasCall({action:'info',id:id,pw:pw}).then(function(){ CLOUD.pw=pw; acctStore(); acctSet('✅ 用舊帳號登入（建議請部落格主人更新伺服器程式）'); }).catch(function(e3){ acctSet('❌ '+e3.message); }); }); return; }
    if(/密碼錯誤/.test(e.message)){ gasCall({action:'login',id:id,pw:pw}).then(function(j){ return gasCall({action:'chpw',id:id,tok:j.tok,npw:ph}).then(function(){ ok(j); acctSet('✅ 已登入，舊密碼格式已自動升級'); }); }).catch(function(){ ACCT.busy=false; acctSet('❌ 帳號或密碼錯誤'); }); return; }
    ACCT.busy=false; acctSet('❌ 登入失敗：'+e.message); }); }
function acctLogout(){ var id=CLOUD.id, tok=CLOUD.tok; if(id&&tok&&CLOUD.gas) gasCall({action:'logout',id:id,tok:tok}).catch(function(){}); CLOUD.id=''; CLOUD.tok=''; CLOUD.pw=''; CLOUD.nick=''; acctStore(); acctSet('已登出（這台裝置的進度還在）'); }
function acctChpw(old,npw,npw2){ if(!CLOUD.tok){ acctSet('相容模式不能改密碼'); return; } if(!npw||npw.length<6||npw!==npw2){ acctSet('❌ 新密碼至少 6 個字，而且兩次要一樣'); return; }
  gasCall({action:'chpw',id:CLOUD.id,pw:pwHash(CLOUD.id,old),npw:pwHash(CLOUD.id,npw)}).then(function(){ acctSet('✅ 密碼已更改'); }).catch(function(e){ acctSet('❌ '+e.message); }); }
function acctTop(){ acctSet('⏳ 讀取排行榜…'); gasCall({action:'top'}).then(function(j){ ACCT.top=j.L||[]; acctSet(''); }).catch(function(e){ acctSet('❌ '+(/未知的動作/.test(e.message)?'這台伺服器是舊版，沒有排行榜':e.message)); }); }
function acctHTML(){ var h='<div class="rw">☁\uFE0F 雲端存檔伺服器：'+(CLOUD.gas?'<b>已設定</b> <small>'+escHTML(CLOUD.gas.slice(0,60))+'</small>':'<b>還沒設定</b>')+'<br><input data-i="srv" placeholder="https://script.google.com/macros/s/…/exec 或自架伺服器網址" style="max-width:100%;width:100%"><br>'+B38('acctsrv','設定網址')+B38('accttest','\uD83D\uDCE1 測試連線')+'</div>';
  if(ACCT.msg) h+='<p><b>'+escHTML(ACCT.msg)+'</b></p>';
  if(CLOUD.id&&(CLOUD.tok||CLOUD.pw)){ h+='<div class="rw on">\uD83D\uDC64 <b>'+escHTML(CLOUD.nick||CLOUD.id)+'</b>（帳號 '+escHTML(CLOUD.id)+(CLOUD.tok?'':'，相容模式')+'）<br>上次雲端存檔：'+(CLOUD.last?new Date(CLOUD.last).toLocaleString():'還沒有')+'<br>'+escHTML(CLOUD.msg||'')+'</div>'+
      B38('acctup','⬆ 立即上傳進度','good')+B38('acctdown','⬇ 從雲端載入進度')+B38('acctauto','\uD83D\uDD04 自動存檔：'+(CLOUD.auto?'開（每 5 分鐘）':'關'))+B38('accttop','\uD83C\uDFC6 排行榜')+B38('acctout','登出');
    if(CLOUD.tok) h+='<h4>\uD83D\uDD11 改密碼</h4><input data-i="op" type="password" placeholder="舊密碼"><input data-i="np" type="password" placeholder="新密碼"><input data-i="np2" type="password" placeholder="再輸入一次">'+B38('acctpw','更改');
    if(ACCT.top) h+='<h4>\uD83C\uDFC6 排行榜（依積木幣）</h4>'+(ACCT.top.map(function(r,i){ return '<div><small>'+(i+1)+'. <b>'+escHTML(String(r.nick||'').slice(0,12))+'</b>　'+escHTML(String(r.title||'').slice(0,30))+'　'+fm(+r.money||0)+'　\uD83C\uDFC6'+(+r.ach||0)+'</small></div>'; }).join('')||'<small>還沒有資料</small>'); }
  else { h+=B38('acctmode:login','登入',ACCT.mode==='login'?'on':'')+B38('acctmode:reg','註冊新帳號',ACCT.mode==='reg'?'on':'')+'<br><input data-i="aid" placeholder="帳號（3～24 字）" maxlength="24"><input data-i="apw" type="password" placeholder="密碼（至少 6 字）">';
    if(ACCT.mode==='reg') h+='<input data-i="apw2" type="password" placeholder="再輸入一次密碼"><input data-i="anick" placeholder="暱稱（排行榜顯示）" maxlength="12"><br>'+B38('acctreg','\uD83D\uDCDD 註冊並登入','good'); else h+='<br>'+B38('acctlogin','\uD83D\uDD13 登入','good'); }
  h+='<p><small>雲端會保存：世界、職業與錢、政府／警界／公司進度、成就等所有存檔。換裝置登入同一個帳號就能接著玩。密碼在你的裝置上先雜湊才送出，伺服器不會看到原始密碼。伺服器可以用部落格主人的 Google Apps Script（免主機），也可以在自己的電腦上架設（附 server.js）。</small></p>'; return h; }
function acctAct(k,v,b){ if(k==='acctsrv'){ var u=iv(b,'srv').trim(); if(u&&!srvOK(u)){ acctSet('❌ 網址要是 https://…（區域網路測試可用 http://192.168.x.x 或 localhost）'); return; } CLOUD.gas=u; try{ localStorage.setItem(LS+'gas',u); }catch(e){ bkgErr(e,'acct srv'); } acctSet(u?'✅ 已設定伺服器':'已清除伺服器網址'); return; }
  if(k==='accttest'){ if(!CLOUD.gas){ acctSet('還沒設定網址'); return; } acctSet('⏳ 測試中…'); gasCall({action:'ping'}).then(function(j){ acctSet('✅ 連線成功：'+(j.msg||'')+(j.ver?'（伺服器版本 '+j.ver+'）':'')); }).catch(function(e){ acctSet('❌ 連線失敗：'+e.message); }); return; }
  if(k==='acctmode'){ ACCT.mode=v; ACCT.msg=''; g38render(); return; } if(k==='acctreg'){ acctRegister(iv(b,'aid'),iv(b,'apw'),iv(b,'apw2'),iv(b,'anick')); return; } if(k==='acctlogin'){ acctLogin(iv(b,'aid'),iv(b,'apw')); return; }
  if(k==='acctout'){ acctLogout(); return; } if(k==='acctup'){ g38Save(); cloudUpload(); setTimeout(function(){ g38render(); },1500); return; } if(k==='acctdown'){ cloudDownload(); return; }
  if(k==='acctauto'){ CLOUD.auto=!CLOUD.auto; acctStore(); g38render(); return; } if(k==='accttop'){ acctTop(); return; } if(k==='acctpw'){ acctChpw(iv(b,'op'),iv(b,'np'),iv(b,'np2')); return; } }
/* 開始畫面加一個「登入／註冊」按鈕 */
(function(){ var fs=$('.bkg-start .bkg-fsbtn'); if(!fs) return; var b=document.createElement('button'); b.className='bkg-resume'; b.setAttribute('data-x','acct'); b.textContent='\uD83D\uDC64 登入／註冊（雲端保存進度）'; b.addEventListener('click',function(e){ e.stopPropagation(); g38open('acct'); }); fs.parentNode.insertBefore(b,fs.nextSibling); })();
/* 重要進度（當選、判決、公司成立）後，已登入就順便自動上傳 */
var _g38log38=g38log; g38log=function(t){ _g38log38(t); if(CLOUD.auto&&CLOUD.gas&&CLOUD.id&&(CLOUD.tok||CLOUD.pw)&&/當選|判刑|登記成立|成就|五億/.test(t)){ clearTimeout(ACCT._t); ACCT._t=setTimeout(function(){ g38Save(); if(!CLOUD.busy) cloudUpload(true); },4000); } };
