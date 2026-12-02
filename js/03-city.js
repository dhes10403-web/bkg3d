/* 積木創作家 3D 模組 03-city：道路、城市、環境、村民 */
/* ================= v14 道路工程機具：瀝青鋪路機、推土機、壓路機（實際作業） ================= */
var ASPH=38, ROAD=39, PACKED=40, ROADLINE=41;
ACC.asph=SM({color:0x222226,roughness:0.95});
/* 簡易履帶組（給鋪路機用） */
function trackUnit(p,sp,x,zc,len,r,w){ var y=r;
  p.push([bx(w,0.14,len,x,2*r-0.07,zc),1]); p.push([bx(w,0.14,len,x,0.07,zc),1]); p.push([bx(w*0.6,r*1.2,len-0.2,x,r,zc),2]);
  for(var z=zc-len/2;z<=zc+len/2;z+=0.4) p.push([bx(w+0.02,0.07,0.12,x,2*r+0.02,z),1]);
  [zc+len/2,zc-len/2].forEach(function(ez,i){ var wl=[[cylX(r,w,16,x,y,ez),1],[cylX(r*0.75,w+0.06,12,x,y,ez),3]]; for(var k=0;k<4;k++){ var g=new T.BoxGeometry(w+0.08,0.12,r*1.3); g.rotateX(k*Math.PI/4); g.translate(x,y,ez); wl.push([g,2]); } sp.push({parts:wl,c:[x,y,ez],axis:'x',kind:'wheel',steer:false}); });
}
/* ---- 瀝青鋪路機：前方料斗、輸送螺旋、後方熨平板；開啟鋪路後，經過的路面會變成新鋪柏油 ---- */
D('TPAVER','瀝青鋪路機 6×9（可駕駛・可鋪路）','vehicle',6,9,16,function(){ var p=[], sp=[];
  [-1,1].forEach(function(s){ trackUnit(p,sp,s*2.15,0.9,4.8,0.55,1.2); });
  p.push([bx(4.6,1.4,6.6,0,1.85,0.5),0]); p.push([bx(4.4,0.2,1.6,0,1.35,3.75),0]); p.push([bx(5.6,0.9,0.15,0,1.6,4.55),0]);
  [-1,1].forEach(function(s){ p.push([beam([s*2.3,1.35,2.9],[s*2.9,2.4,3.0],0.12,0.12),0]); p.push([bx(0.12,1.0,1.8,s*2.85,1.95,3.75),0]); p.push([cylX(0.25,0.9,10,s*1.6,0.6,4.6),3]); });
  for(var k=0;k<6;k++) p.push([dode(0.45+(k%3)*0.08,-1.6+k*0.64,1.6,3.6+(k%2)*0.4,0.35),6]);
  p.push([bx(4.0,1.0,2.4,0,3.05,0.3),0]); p.push([bx(4.02,0.1,2.42,0,3.6,0.3),2]); for(var i=0;i<5;i++) p.push([bx(0.04,0.08,1.8,-2.02,2.7+i*0.15,0.3),2]); p.push([cyl(0.12,0.12,1.4,8,-1.5,4.2,-0.4),3]);
  p.push([bx(5.6,0.2,2.6,0,2.75,-2.3),2]); p.push([bx(5.62,0.12,0.12,0,3.6,-3.55),3]);
  [[1.4,0],[-1.4,0]].forEach(function(a){ p.push([bx(1.3,0.35,1.1,a[0],3.3,-2.4),4]); p.push([bx(1.3,1.5,0.25,a[0],4.1,-2.95),4]); p.push([bx(1.0,1.2,0.5,a[0],3.4,-1.45),2]); });
  var sw=new T.TorusGeometry(0.35,0.05,6,16); sw.rotateX(-Math.PI/3); sw.translate(1.4,4.25,-1.6); p.push([sw,2]);
  [[2.75,-3.5],[-2.75,-3.5],[2.75,-1.1],[-2.75,-1.1]].forEach(function(a){ p.push([bx(0.12,3.9,0.12,a[0],4.7,a[1]),2]); }); p.push([bx(5.8,0.15,2.8,0,6.7,-2.3),0]); p.push([cyl(0.25,0.3,0.4,12,0,6.95,-2.3),5]); p.push([bx(0.6,0.3,0.15,1.8,6.5,-0.95),7]); p.push([bx(0.6,0.3,0.15,-1.8,6.5,-0.95),7]);
  p.push([bx(6.0,0.9,1.0,0,0.62,-4.05),0]); p.push([bx(6.0,0.12,1.0,0,0.06,-4.05),2]); [-1,1].forEach(function(s){ p.push([bx(0.12,1.1,1.3,s*3.0,0.62,-4.0),0]); p.push([beam([s*2.3,1.4,1.5],[s*2.5,0.9,-3.6],0.18,0.18),2]); });
  p.push([bx(5.4,0.4,0.2,0,1.2,-4.6),2]); p.push([bx(1.4,0.35,0.06,0,0.75,-4.56),3]);
  var aug=[[cylX(0.12,5.6,8,0,0.45,-3.25),3]]; for(var a=0;a<28;a++){ var t=a/28, ang=a*0.9; aug.push([beam([-2.7+t*5.4,0.45+Math.cos(ang)*0.3,-3.25+Math.sin(ang)*0.3],[-2.7+(t+1/28)*5.4,0.45+Math.cos(ang+0.9)*0.3,-3.25+Math.sin(ang+0.9)*0.3],0.06,0.06),3]); }
  sp.push({parts:aug,c:[0,0.45,-3.25],axis:'x',kind:'always',speed:4});
  return {parts:p,spins:sp}; },{acc:[ACC.rubber,ACC.dark,ACC.steel,ACC.fab,ACC.amber,ACC.asph,ACC.glow],dc:7,seat:1,seatPos:[1.4,2.17,-2.4],engine:'land',root:true,core:1,vmax:4,vacc:4,tank:1,sw:[7],ltype:'head',equip:1});

/* ---- 推土機：上部（駕駛室、引擎）＋前方推土鏟（油壓升降）；搭配履帶底盤 ---- */
D('TDOZER','推土機上部＋推土鏟（可駕駛）','vehicle',6,6,15,function(){ var p=[];
  [-1,1].forEach(function(s){ p.push([bx(1.55,0.12,6.0,s*2.2,0.06,0),0]); });
  p.push([bx(3.4,1.6,3.2,0,0.9,1.3),0]); p.push([bx(3.42,0.12,3.22,0,1.72,1.3),2]); p.push([bx(3.0,1.2,0.08,0,0.9,2.92),2]); for(var i=0;i<5;i++) p.push([bx(3.0,0.07,0.1,0,0.45+i*0.22,2.97),3]);
  p.push([cyl(0.13,0.13,1.6,8,-1.1,2.4,1.9),3]); p.push([cyl(0.22,0.24,0.5,10,0.9,2.0,2.1),2]);
  p.push([bx(3.4,0.8,3.0,0,0.5,-1.6),0]);
  p.push([bx(3.1,0.6,2.9,0,1.15,-1.5),0]); p.push([bx(3.2,0.22,3.1,0,5.75,-1.5),0]);
  [[-1.5,-2.95],[1.5,-2.95],[-1.5,-0.05],[1.5,-0.05]].forEach(function(a){ p.push([bx(0.16,4.4,0.16,a[0],3.55,a[1]),0]); });
  p.push([bx(2.9,3.9,0.06,0,3.55,-0.05),1]); p.push([bx(2.9,3.4,0.06,0,3.8,-2.95),1]); p.push([bx(0.06,3.9,2.8,1.5,3.55,-1.5),1]); p.push([bx(0.06,3.9,2.8,-1.5,3.55,-1.5),1]);
  p.push([bx(1.3,0.35,1.1,0,2.25,-1.7),4]); p.push([bx(1.3,1.6,0.25,0,3.0,-2.3),4]); [-0.85,0.85].forEach(function(x){ p.push([bx(0.3,0.6,0.8,x,2.1,-1.0),2]); p.push([cyl(0.04,0.04,0.5,6,x,2.6,-0.9),2]); });
  p.push([bx(0.5,0.3,0.15,0.9,5.5,0.0),6]); p.push([bx(0.5,0.3,0.15,-0.9,5.5,0.0),6]);
  p.push([bx(2.6,0.5,0.6,0,-0.2,-3.1),0]); p.push([beam([0,-0.2,-3.3],[0,-1.7,-3.7],0.35,0.45),2]); p.push([bx(0.3,0.25,0.5,0,-1.85,-3.65),3]);
  var bl=[]; [-1,1].forEach(function(s){ bl.push([beam([s*2.85,0,0],[s*2.85,-0.25,3.95],0.35,0.45),0]); bl.push([bx(0.25,0.6,0.4,s*3.55,-0.7,4.4),3]); });
  bl.push(extr([[4.05,-1.0],[4.55,-1.0],[4.38,-0.4],[4.28,0.3],[4.38,1.0],[4.62,1.4],[4.42,1.4],[4.12,1.0],[4.02,0.3],[4.06,-0.4]],7.2,0));
  bl.push([bx(7.2,0.25,0.3,0,-0.88,4.45),3]); [-2.4,-0.8,0.8,2.4].forEach(function(x){ bl.push([bx(0.15,2.1,0.35,x,0.25,3.95),0]); }); bl.push([beam([-2.85,0.1,1.2],[1.6,1.1,3.9],0.15,0.15),2]);
  return {parts:p,panel:{parts:bl,hinge:[0,-1.0,1.0],kind:'blade'}}; },
  {acc:[ACC.glass,ACC.dark,ACC.steel,ACC.fab,ACC.hydRod,ACC.glow],dc:7,seat:1,seatPos:[0,0.95,-1.7],engine:'land',core:1,equip:1,sw:[6],ltype:'head',hyd:{rx:[0,-0.25]},
   rams:[{a:[-1.6,1.6,2.75],fa:0,b:[-1.6,1.0,3.6],fb:1,r:0.18,len:1.6,n:2},{a:[1.6,1.6,2.75],fa:0,b:[1.6,1.0,3.6],fb:1,r:0.18,len:1.6,n:2}]});

/* ---- 壓路機：前後雙鋼輪；經過新鋪柏油會壓成柏油路面，泥土／草地／沙會壓成壓實路基 ---- */
D('TROLLER','雙鋼輪壓路機 6×9（可駕駛・可壓路・可振動）','vehicle',6,9,17,function(){ var p=[], sp=[];
  /* 前後鋼輪：鋼輪本體、輪轂端板、刮泥板、灑水管；鋼輪外有ㄈ型輪架 */
  [2.9,-2.9].forEach(function(z){ var f=z>0?1:-1, d=[[cylX(1.1,5.0,30,0,1.1,z),2],[cylX(0.62,5.08,16,0,1.1,z),1],[cylX(0.22,5.2,10,0,1.1,z),2]];
      for(var k=0;k<8;k++){ var g=new T.BoxGeometry(5.1,0.06,0.18); g.translate(0,0.86,0); g.rotateX(k*Math.PI/4); g.translate(0,1.1,z); d.push([g,1]); }
      sp.push({parts:d,c:[0,1.1,z],axis:'x',kind:'wheel',steer:false});
    [-1,1].forEach(function(s){ p.push(extr([[z-1.45,0.7],[z-1.45,2.05],[z-1.0,2.45],[z+1.0,2.45],[z+1.45,2.05],[z+1.45,0.7],[z+0.9,0.55],[z-0.9,0.55]],0.22,0)); p[p.length-1][0].translate(s*2.72,0,0);
      p.push([cylX(0.42,0.12,14,s*2.86,1.1,z),1]); p.push([cylX(0.18,0.18,10,s*2.95,1.1,z),2]); });
    p.push([bx(5.5,0.3,0.32,0,2.3,z+f*1.32),0]);
    p.push([bx(5.0,0.06,0.42,0,0.55,z+f*1.18),1]); p.push([bx(5.0,0.32,0.06,0,0.72,z+f*1.38),1]);
    p.push([cylX(0.06,5.0,6,0,2.05,z+f*1.42),2]); for(var n=0;n<6;n++) p.push([cyl(0.035,0.035,0.18,5,-2.2+n*0.88,1.93,z+f*1.42),2]); });
  /* 前車架：水箱（圓弧頂）＋前燈 */
  p.push(extr([[4.45,2.15],[4.45,3.25],[4.15,3.7],[3.4,3.95],[1.25,3.95],[1.25,2.15]],5.3,0));
  p.push([bx(5.32,0.08,0.06,0,3.3,4.47),1]); p.push([cyl(0.22,0.22,0.12,12,0,4.02,2.4),1]);
  [-1,1].forEach(function(s){ p.push([bx(0.55,0.32,0.08,s*2.15,3.05,4.49),5]); p.push([bx(0.5,0.22,0.06,s*2.15,2.55,4.49),6]); });
  /* 後車架：引擎室（往後下斜的引擎蓋、散熱百葉、側邊檢修門、排氣管） */
  p.push(extr([[-1.25,2.15],[-1.25,4.35],[-1.6,4.45],[-3.7,4.2],[-4.45,3.55],[-4.45,2.15]],5.3,0));
  for(var i=0;i<7;i++){ p.push([bx(4.0,0.07,0.07,0,2.55+i*0.16,-4.49),1]); }
  [-1,1].forEach(function(s){ p.push([bx(0.04,1.6,2.4,s*2.66,3.2,-2.9),1]); for(var j=0;j<5;j++) p.push([bx(0.05,0.06,1.6,s*2.68,2.7+j*0.22,-2.9),3]);
    p.push([bx(0.5,0.25,0.06,s*2.15,2.45,-4.49),9]); p.push([bx(0.5,0.18,0.06,s*2.15,2.2,-4.49),6]); });
  p.push([cyl(0.12,0.12,1.7,8,1.9,5.05,-3.4),1]); p.push([cyl(0.16,0.12,0.2,8,1.9,5.95,-3.4),1]);
  /* 中央鉸接轉向與駕駛平台（踏板、扶手、座椅、轉向柱、儀表） */
  p.push([cyl(0.45,0.45,1.3,14,0,1.9,0),1]); p.push([bx(1.4,0.6,2.6,0,1.9,0),3]);
  p.push([bx(5.3,0.14,2.5,0,2.35,0),1]); for(var q=0;q<6;q++) p.push([bx(5.0,0.03,0.08,0,2.43,-1.0+q*0.4),2]);
  [-1,1].forEach(function(s){ p.push([bx(0.7,0.08,0.4,s*2.85,1.6,0.3),1]); p.push([bx(0.7,0.08,0.4,s*2.85,0.95,0.3),1]); p.push([bx(0.06,1.5,0.06,s*3.15,1.6,0.08),2]); p.push([bx(0.06,1.5,0.06,s*3.15,1.6,0.52),2]);
    p.push([cyl(0.04,0.04,1.1,6,s*2.6,3.0,1.05),2]); p.push([bx(0.06,0.06,2.2,s*2.6,3.55,0),2]); p.push([cyl(0.04,0.04,1.1,6,s*2.6,3.0,-1.05),2]); });
  p.push([bx(1.15,0.28,1.0,0,2.7,-0.35),1]); p.push([bx(1.15,1.0,0.22,0,3.25,-0.88),1]); p.push([bx(0.22,0.25,0.7,-0.68,2.95,-0.35),1]); p.push([bx(0.22,0.25,0.7,0.68,2.95,-0.35),1]);
  p.push([bx(0.5,0.55,0.5,0,2.65,0.25),3]); p.push([beam([0,2.8,0.55],[0,3.55,0.95],0.14,0.14),1]); var sw=new T.TorusGeometry(0.33,0.045,6,18); sw.rotateX(-Math.PI/3.2); sw.translate(0,3.62,0.92); p.push([sw,1]);
  p.push([bx(0.9,0.35,0.12,0,3.55,1.15),3]); p.push([bx(0.7,0.2,0.04,0,3.6,1.09),5]);
  /* 防滾翻護頂架（ROPS）：兩支門型立柱＋頂棚＋旋轉警示燈＋工作燈 */
  [-1,1].forEach(function(s){ p.push([bx(0.16,3.95,0.16,s*2.45,4.42,-1.1),1]); p.push([bx(0.16,3.95,0.16,s*2.45,4.42,1.1),1]); p.push([beam([s*2.45,5.4,-1.1],[s*2.45,4.2,-2.2],0.12,0.12),1]); });
  p.push([bx(5.2,0.12,0.16,0,6.3,-1.1),1]); p.push([bx(5.2,0.12,0.16,0,6.3,1.1),1]);
  p.push(extr([[-1.6,6.38],[-1.6,6.55],[-1.2,6.68],[1.25,6.68],[1.6,6.55],[1.6,6.38]],5.4,0));
  p.push([cyl(0.24,0.28,0.36,12,-1.8,6.86,0),4]); p.push([cyl(0.08,0.08,0.06,8,-1.8,6.7,0),1]);
  [-1,1].forEach(function(s){ p.push([bx(0.42,0.24,0.14,s*1.4,6.3,1.27),5]); p.push([bx(0.42,0.24,0.14,s*1.4,6.3,-1.27),5]); p.push([bx(0.3,0.05,0.5,s*2.85,4.6,1.0),7]); });
  return {parts:p,spins:sp}; },{acc:[ACC.dark,ACC.steel,ACC.fab,ACC.amber,ACC.glow,ACC.rw,ACC.chrome,ACC.dark,ACC.redglow],dc:7,seat:1,seatPos:[0,2.62,-0.3],engine:'land',root:true,core:1,vmax:6,vacc:5,sw:[5],ltype:'head',equip:1});
/* 膠輪壓路機：前 4 後 5 實心光面胎、壓艙箱體、中央駕駛台＋護頂（和鋼輪壓路機一樣會壓實路面） */
D('TPROLL','膠輪壓路機 6×9（可駕駛・可壓路）','vehicle',6,9,17,function(){ var p=[], sp=[];
  function tire(x,z){ var d=[[cylX(0.82,0.78,22,x,0.82,z),1],[cylX(0.5,0.82,14,x,0.82,z),2],[cylX(0.2,0.86,8,x,0.82,z),2]]; sp.push({parts:d,c:[x,0.82,z],axis:'x',kind:'wheel',steer:z>0}); }
  [-2.1,-0.7,0.7,2.1].forEach(function(x){ tire(x+0.35,2.9); }); [-2.4,-1.2,0,1.2,2.4].forEach(function(x){ tire(x,-2.9); });
  [2.9,-2.9].forEach(function(z){ p.push([bx(5.6,0.24,2.1,0,1.85,z),1]); p.push([bx(5.6,0.06,0.12,0,0.85,z+(z>0?1.05:-1.05)),1]); [-1,1].forEach(function(s){ p.push([bx(0.18,1.2,1.9,s*2.82,1.25,z),1]); }); });
  p.push(extr([[4.45,1.95],[4.45,3.3],[4.0,3.75],[-3.9,3.75],[-4.45,3.3],[-4.45,1.95]],5.4,0));
  p.push([bx(5.42,0.08,8.2,0,2.9,0),1]); for(var i=0;i<6;i++) p.push([bx(4.0,0.07,0.07,0,2.3+i*0.18,-4.47),1]);
  [-1,1].forEach(function(s){ p.push([bx(0.5,0.28,0.06,s*2.2,3.1,4.47),5]); p.push([bx(0.5,0.25,0.06,s*2.2,3.1,-4.47),9]); p.push([bx(0.04,0.3,7.6,s*2.73,2.3,0),6]); });
  p.push([bx(5.0,0.14,3.0,0,3.84,0.3),1]); p.push([bx(1.15,0.28,1.0,0,4.12,-0.3),1]); p.push([bx(1.15,1.0,0.22,0,4.68,-0.84),1]);
  p.push([bx(0.5,0.55,0.5,0,4.1,0.55),3]); p.push([beam([0,4.25,0.8],[0,4.95,1.2],0.14,0.14),1]); var sw=new T.TorusGeometry(0.33,0.045,6,18); sw.rotateX(-Math.PI/3.2); sw.translate(0,5.02,1.18); p.push([sw,1]);
  [-1,1].forEach(function(s){ p.push([bx(0.16,2.8,0.16,s*2.45,5.25,-1.1),1]); p.push([bx(0.16,2.8,0.16,s*2.45,5.25,1.6),1]); p.push([cyl(0.04,0.04,0.9,6,s*2.5,4.35,0.3),2]); });
  p.push(extr([[-1.5,6.65],[-1.5,6.82],[-1.1,6.95],[1.65,6.95],[2.0,6.82],[2.0,6.65]],5.4,0)); p.push([cyl(0.24,0.28,0.36,12,-1.8,7.12,0.2),4]);
  p.push([cyl(0.12,0.12,1.4,8,2.0,4.4,-3.6),1]);
  return {parts:p,spins:sp}; },{acc:[ACC.rubber,ACC.steel,ACC.fab,ACC.amber,ACC.glow,ACC.rw,ACC.chrome,ACC.dark,ACC.redglow],dc:7,seat:1,seatPos:[0,4.05,-0.3],engine:'land',root:true,core:1,vmax:7,vacc:5,sw:[5],ltype:'head',equip:1});
/* ---- 作業邏輯 ---- */
var roadT=0, _rp=new V3();
function vSolidBlk(t){ return t&&t!==BEDROCK&&BLK[t]&&BLK[t].hard>=0; }
function baseVox(){ return Math.round(veh.pos.y/VH); }
function vehLocalToWorld(it,x,y,z){ _rp.set(x,y,z); it.obj.localToWorld(_rp); return _rp; }
function roadWork(dt){
  if(!veh) return; var pv=vehItem('TPAVER'), dz=vehItem('TDOZER'), rl=vehItem('TROLLER'); if(!pv&&!dz&&!rl) return;
  veh.g.updateMatrixWorld(true); var bv=baseVox(), sp=veh.speed, ch=false;
  if(pv){ var e=pv.ex||(pv.ex={}); if(pv.obj.userData.spins) pv.obj.userData.spins.forEach(function(s){ if(s.kind==='always'&&e.pave) s.m.rotation.x+=dt*4; });
    if(e.pave&&Math.abs(sp)>0.2){ var half=e.wide?4.0:3.0;
      for(var x=-half+0.5;x<=half-0.4;x+=0.9){ var w=vehLocalToWorld(pv,x,0.1,-4.05), vx=Math.floor(w.x/VS), vz=Math.floor(w.z/VS), t0=getVoxel(vx,bv-1,vz), t1=getVoxel(vx,bv,vz);
        if(vSolidBlk(t1)&&t1!==ASPH){ setVoxel(vx,bv,vz,0); ch=true; }
        var want=(e.line&&Math.abs(x)<0.6)?ROADLINE:ASPH; if(t0!==want&&t0!==BEDROCK&&!(t0===ROAD&&want===ASPH)){ setVoxel(vx,bv-1,vz,want); ch=true; if(S.mode==='survival'){ e.used=(e.used||0)+1; } } }
      roadT-=dt; if(roadT<=0){ roadT=0.25; var w2=vehLocalToWorld(pv,(Math.random()-.5)*4,0.8,-4.3); puff(w2.x,w2.y,w2.z,0xd8d8d8,0.35,1.6); } } }
  if(rl&&Math.abs(sp)>0.2){ [2.9,-2.9].forEach(function(z){ for(var x=-2.4;x<=2.5;x+=0.8){ var w=vehLocalToWorld(rl,x,0.1,z), vx=Math.floor(w.x/VS), vz=Math.floor(w.z/VS), t=getVoxel(vx,bv-1,vz), n=t===ASPH?ROAD:(t===1||t===2||t===4||t===37||t===9)?PACKED:0; if(n){ setVoxel(vx,bv-1,vz,n); ch=true; } } });
    var ex=rl.ex||{}; if(ex.vib){ veh.shake=Math.max(veh.shake||0,0.06); roadT-=dt; if(roadT<=0){ roadT=0.3; snd('hyd'); } } }
  if(dz){ var de=dz.ex||(dz.ex={}), up=(dz._u||0)>0.3, f=dz.obj.userData.frames&&dz.obj.userData.frames[1];
    if(!up&&sp>0.3&&f){ var got=0; for(var bx_=-3.4;bx_<=3.45;bx_+=0.85) for(var by=-0.7;by<=1.3;by+=0.65){ _rp.set(bx_,by,4.75); f.localToWorld(_rp); var vx2=Math.floor(_rp.x/VS), vy2=Math.floor(_rp.y/VH), vz2=Math.floor(_rp.z/VS);
        if(vy2<bv) continue; var tt=getVoxel(vx2,vy2,vz2); if(!vSolidBlk(tt)) continue; if((dz.load||0)>=16){ if(!dz._full){ dz._full=1; toast('推土鏟滿了：倒車就會把土留在原地，或升起鏟刀'); } continue; }
        setVoxel(vx2,vy2,vz2,0); dz.load=(dz.load||0)+1; (dz.loadT=dz.loadT||[]).push(tt); got++; puff(_rp.x,_rp.y+0.6,_rp.z,BLK[tt].sc||0x8a6440,0.5,1.2); }
      if(got){ ch=true; snd('dig'); dozerLoadVis(dz); }
      knockBlade(dz,f); }
    if((sp<-0.4||up)&&dz.load) dozerDump(dz,f); }
  if(ch){ flushUrgent(); }
}
function dozerLoadVis(dz){ var f=dz.obj.userData.frames&&dz.obj.userData.frames[1]; if(!f) return; if(!f.userData.load){ if(!dirtMat) dirtMat=SM({color:0x7a5532,roughness:1}); var m=new T.Mesh(new T.DodecahedronGeometry(1,0),dirtMat); f.add(m); f.userData.load=m; }
  var n=dz.load||0, m2=f.userData.load; m2.visible=n>0; m2.scale.set(1.2+n*0.16,0.4+n*0.07,0.6+n*0.05); m2.position.set(0,-0.9+0.2+n*0.03,5.0+n*0.04); }
function dozerDump(dz,f){ veh.g.updateMatrixWorld(true); (dz.loadT||[]).forEach(function(t,i){ _rp.set((Math.random()-.5)*5.5,-0.2+Math.random()*0.6,5.6+Math.random()*1.4); f.localToWorld(_rp); blockBody(t,_rp.x,_rp.y+0.6,_rp.z,new V3(0,-1,0)); });
  dz.load=0; dz.loadT=[]; dz._full=0; dozerLoadVis(dz); snd('break'); }
function knockBlade(dz,f){ var got=new Set(); for(var x=-3.4;x<=3.45;x+=0.85) for(var y=-0.6;y<=1.4;y+=0.5){ _rp.set(x,y,4.8); f.localToWorld(_rp); var o=occ.get(key(Math.floor(_rp.x),Math.floor(_rp.y/PH),Math.floor(_rp.z))); if(o!==undefined) got.add(o); }
  if(!got.size) return; var fw=new V3(Math.sin(veh.yaw+veh.h0),0,Math.cos(veh.yaw+veh.h0)); got.forEach(function(id){ var p=pieces.get(id); if(!p) return; if(DEF[p.t].bomb){ igniteBomb(p,0.2); return; } var o=detachPiece(p); if(o) pieceBody(o,p,fw.clone().multiplyScalar(Math.max(4,veh.speed*1.3)).add(new V3(0,2.5,0))); }); collapseNear(_rp.x,_rp.y,_rp.z,6); changed(); }
function roadHud(B){ var pv=vehItem('TPAVER'), dz=vehItem('TDOZER'), rl=vehItem('TROLLER');
  if(pv){ var e=pv.ex||(pv.ex={}); B((e.pave?'\uD83D\uDEE3 鋪路中':'\uD83D\uDEE3 開始鋪路'),'開／關鋪路 (Z)',function(){ e.pave=!e.pave; toast(e.pave?'\uD83D\uDEE3 開始鋪路：慢慢往前開，熨平板經過的地面會鋪上新柏油':'停止鋪路'); workHud(); },null,'w2');
    B(e.line?'〰 中線：開':'〰 中線：關','鋪路時在中間畫黃色標線 (X)',function(){ e.line=!e.line; workHud(); }); B(e.wide?'↔ 寬度 8':'↔ 寬度 6','熨平板加寬／縮回',function(){ e.wide=!e.wide; workHud(); }); }
  if(dz){ B('⬇ 放下鏟刀','推土 (Z)',function(){ var e=dz.ex||(dz.ex={}); e.lift=0; dz._arm=null; },null,'w2'); B('⬆ 升起鏟刀','升起後會卸下土 (X)',function(){ var e=dz.ex||(dz.ex={}); e.lift=1; }); B('\uD83E\uDEA8 卸土','把推著的土留在前方',function(){ var f=dz.obj.userData.frames&&dz.obj.userData.frames[1]; if(dz.load&&f) dozerDump(dz,f); }); }
  if(rl){ var r=rl.ex||(rl.ex={}); B(r.vib?'〰 振動：開':'〰 振動：關','振動壓實 (Z)',function(){ r.vib=!r.vib; workHud(); },null,'w2'); }
}
function roadKey(k){ var pv=vehItem('TPAVER'), dz=vehItem('TDOZER'), rl=vehItem('TROLLER');
  if(k==='KeyZ'){ if(pv){ pv.ex.pave=!pv.ex.pave; toast(pv.ex.pave?'\uD83D\uDEE3 開始鋪路':'停止鋪路'); workHud(); return true; } if(dz){ dz.ex.lift=0; return true; } if(rl){ rl.ex.vib=!rl.ex.vib; workHud(); return true; } }
  if(k==='KeyX'){ if(pv){ pv.ex.line=!pv.ex.line; workHud(); return true; } if(dz){ dz.ex.lift=1; return true; } } return false; }
/* ---- 橫向捲動的列（積木列、分類列、顏色列等）：電腦可用滑鼠拖曳與滾輪左右捲動，拖曳時不會誤選 ---- */
(function(){ var drag=null;
  function scroller(el){ while(el&&el!==root){ if(el.scrollWidth>el.clientWidth+4){ var ox=getComputedStyle(el).overflowX; if(ox==='auto'||ox==='scroll') return el; } el=el.parentElement; } return null; }
  root.addEventListener('pointerdown',function(e){ if(e.target===canvas) return; var sc=scroller(e.target); if(!sc) return; drag={el:sc,x:e.clientX,y:e.clientY,sl:sc.scrollLeft,moved:false,id:e.pointerId,touch:e.pointerType!=='mouse'}; },true);
  window.addEventListener('pointermove',function(e){ if(!drag||e.pointerId!==drag.id) return; var dx=e.clientX-drag.x; if(Math.abs(dx)>6) drag.moved=true; if(drag.moved&&!drag.touch){ drag.el.scrollLeft=drag.sl-dx; } },true);
  window.addEventListener('pointerup',function(e){ if(!drag||e.pointerId!==drag.id) return; var d=drag; setTimeout(function(){ if(drag===d) drag=null; },0); },true);
  root.addEventListener('click',function(e){ if(drag&&drag.moved){ e.stopPropagation(); e.preventDefault(); drag=null; } },true);
  root.addEventListener('wheel',function(e){ if(e.target===canvas) return; var sc=scroller(e.target); if(!sc) return; var d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY; if(!d) return; sc.scrollLeft+=d; e.preventDefault(); },{passive:false});
})();
/* 積木列左右箭頭 */
(function(){ var st=$('.bkg-strip'); if(!st) return; var w=document.createElement('div'); w.className='bkg-stripw'; st.parentNode.insertBefore(w,st); w.appendChild(st);
  var L=document.createElement('button'), Rb=document.createElement('button'); L.className='bkg-sarrow l'; Rb.className='bkg-sarrow r'; L.textContent='◀'; Rb.textContent='▶'; w.appendChild(L); w.appendChild(Rb);
  function upd(){ L.classList.toggle('show',st.scrollLeft>4); Rb.classList.toggle('show',st.scrollLeft<st.scrollWidth-st.clientWidth-4); }
  L.addEventListener('click',function(e){ e.stopPropagation(); st.scrollLeft-=st.clientWidth*0.75; setTimeout(upd,350); }); Rb.addEventListener('click',function(e){ e.stopPropagation(); st.scrollLeft+=st.clientWidth*0.75; setTimeout(upd,350); });
  st.addEventListener('scroll',upd); window.addEventListener('resize',upd); setInterval(function(){ if(!document.hidden) upd(); },1500); })();
/* 生存模式快捷列：按住後左右滑動即可換格 */
(function(){ var hb=$('.bkg-hotbar'); if(!hb) return; var down=false;
  hb.addEventListener('pointerdown',function(){ down=true; },true);
  window.addEventListener('pointerup',function(){ down=false; }); window.addEventListener('pointercancel',function(){ down=false; });
  hb.addEventListener('pointermove',function(e){ if(!down) return; var el=document.elementFromPoint(e.clientX,e.clientY); if(!el) return; var kids=Array.prototype.slice.call(hb.children), i=kids.indexOf(el.closest?el.closest('.bkg-hotbar > *'):el); if(i>=0&&i<9&&i!==sel){ sel=i; renderHotbar(); } });
  hb.style.touchAction='none'; })();
/* ================= v15 夾子車：折臂吊＋旋轉夾斗（可旋轉、兩節手臂、夾斗保持垂直，真的能夾取） ================= */
tDump('TDUMP6',6);
D('TGRAB','夾子車折臂吊 6×3（油壓・可夾取）','traffic',6,3,8,function(){ var p=[];
  p.push([bx(5.9,0.8,2.8,0,0.4,0),0]); p.push([cyl(1.0,1.0,0.3,18,0,0.95,0),2]);
  [-1,1].forEach(function(s){ p.push([bx(0.5,0.5,0.6,s*2.95,0.4,0),2]); p.push([cyl(0.17,0.17,1.5,10,s*2.95,-0.6,0),3]); p.push([cyl(0.3,0.3,0.1,12,s*2.95,-1.35,0),2]); });
  var tur=[[cyl(0.7,0.8,2.3,16,0,2.2,0),0],[bx(1.2,0.9,1.4,0,3.3,0.1),0],[bx(0.8,0.4,0.6,0,1.6,-0.6),2],
    [bx(1.1,0.12,0.9,1.25,4.0,0.6),2],[bx(0.9,0.3,0.8,1.25,4.25,0.6),4],[bx(0.9,0.9,0.15,1.25,4.75,0.25),4],[beam([0.7,3.5,0.4],[1.25,3.95,0.6],0.12,0.12),2],[bx(0.1,0.5,0.1,0.85,4.6,1.0),2],[bx(0.1,0.5,0.1,1.65,4.6,1.0),2]];
  var b1=[[bx(0.75,0.8,6.2,0,0,-3.0),0],[cylX(0.4,0.95,12,0,0,0),2],[cylX(0.38,0.85,12,0,0,-6.0),2],[bx(0.6,0.3,0.5,0,-0.5,-2.2),2],[bx(0.6,0.3,0.5,0,0.55,-4.0),2]];
  var b2=[[bx(0.6,0.65,6.6,0,0,-3.2),0],[bx(0.48,0.5,2.6,0,0.02,-5.4),1],[bx(0.5,0.3,0.5,0,0.48,-1.2),2],[cylX(0.3,0.7,10,0,0,-6.5),2]];
  var cw=[[cyl(0.12,0.12,0.5,8,0,-0.25,0),3],[cyl(0.38,0.38,0.35,14,0,-0.65,0),2],[bx(1.6,0.3,0.5,0,-0.95,0),5]];
  return {parts:p,panel:{parts:tur,hinge:[0,0,0],kind:'slew',sub:{parts:b1,hinge:[0,3.4,0],kind:'boom',sub:{parts:b2,hinge:[0,0,-6.0],kind:'boom',sub:{parts:cw,hinge:[0,0,-6.5],kind:'claw'}}}}}; },
  {acc:[ACC.steel,ACC.dark,ACC.chrome,ACC.fab,SM({color:0x3a3a3a,metalness:0.4,roughness:0.5})],dc:7,equip:1,sw:[],ltype:'none',core:1,grab:1,
   hyd:{chain:[null,[0.22,0.55],[-1.45,-1.1],null],slew:1,level:2},
   rams:[{a:[0,1.6,-0.5],fa:1,b:[0,-0.45,-2.2],fb:2,r:0.22,len:1.8,n:3},{a:[0,0.55,-4.0],fa:2,b:[0,0.5,-1.2],fb:3,r:0.18,len:1.9,n:2}]});

var GRAB_LIM=[[-0.15,1.2],[-2.6,0.3]], grabIn={b:0,s:0,sl:0}, _gp=new V3();
/* 夾斗的兩片爪（各三支爪齒），開合角度依 ex.claw */
function grabRig(g,p){ var fr=g.userData.frames; if(!fr||!fr[4]) return; var cf=fr[4], mat=SM({color:0x3a3a3a,metalness:0.4,roughness:0.5}), jaws=[];
  [-1,1].forEach(function(s){ var j=new T.Group(); j.position.set(0,-1.05,s*0.18); for(var k=-1;k<=1;k++){ var t=new T.Group(); [[0,0,0,0,-0.7,s*0.55],[0,-0.7,s*0.55,0,-1.45,s*0.35],[0,-1.45,s*0.35,0,-1.7,s*0.05]].forEach(function(a){ var m=new T.Mesh(beam([k*0.55,a[1],a[2]],[k*0.55,a[4],a[5]],0.16,0.16),mat); m.castShadow=true; t.add(m); }); j.add(t); }
    var bar=new T.Mesh(new T.BoxGeometry(1.4,0.14,0.14),mat); bar.position.set(0,-0.7,s*0.55); j.add(bar); cf.add(j); jaws.push(j); });
  g.userData.jaws=jaws; var ex=p&&p.ex||{}; if(ex.arm&&fr[2]){ fr[2].rotation.x=ex.arm[0]; fr[3].rotation.x=ex.arm[1]; fr[4].rotation.x=-(ex.arm[0]+ex.arm[1]); if(ex.slew) fr[1].rotation.y=ex.slew; updRams(g); }
  setJaws(g,ex.claw?1:0); }
function setJaws(g,c){ var j=g.userData.jaws; if(!j) return; g.userData.clawC=c; j[0].rotation.x=0.75*(1-c); j[1].rotation.x=-0.75*(1-c); }
function grabAngles(it){ if(it._arm) return it._arm.slice(); var ex=exOf(it); if(ex.arm) return ex.arm.slice(); var q=it._u!==undefined?it._u:(ex.lift?1:0), h=DEF.TGRAB.hyd.chain; return [h[1][0]+(h[1][1]-h[1][0])*q,h[2][0]+(h[2][1]-h[2][0])*q]; }
function grabApply(it,a){ it._arm=a; var ex=it.ex||(it.ex={}); ex.arm=a.map(function(q){ return +q.toFixed(3); }); var fr=it.obj.userData.frames; fr[2].rotation.x=a[0]; fr[3].rotation.x=a[1]; fr[4].rotation.x=-(a[0]+a[1]); fr[1].rotation.y=ex.slew||0; updRams(it.obj); it.obj.userData._q=NaN; }
function clawTip(it){ var fr=it.obj.userData.frames; veh.g.updateMatrixWorld(true); _gp.set(0,-1.9,0); fr[4].localToWorld(_gp); return _gp.clone(); }
function grabUpdate(dt){ var it=vehItem('TGRAB'); if(!it){ return; } var ex=it.ex||(it.ex={});
  var b=grabIn.b+((keys.KeyU?1:0)-(keys.KeyJ?1:0)), s=grabIn.s+((keys.KeyI?1:0)-(keys.KeyK?1:0)), sl=grabIn.sl+((keys.KeyN?1:0)-(keys.KeyM?1:0));
  if(work.gHome){ var a0=grabAngles(it), k=Math.min(1,dt*2.5), tg=[0.22,-1.45]; a0[0]+=(tg[0]-a0[0])*k; a0[1]+=(tg[1]-a0[1])*k; ex.slew=(ex.slew||0)*(1-k); grabApply(it,a0); if(Math.abs(a0[0]-tg[0])+Math.abs(a0[1]-tg[1])+Math.abs(ex.slew)<0.02) work.gHome=false; }
  if(b||s||sl){ work.gHome=false; var a=grabAngles(it); a[0]=Math.max(GRAB_LIM[0][0],Math.min(GRAB_LIM[0][1],a[0]+b*dt*0.5)); a[1]=Math.max(GRAB_LIM[1][0],Math.min(GRAB_LIM[1][1],a[1]+s*dt*0.7)); if(sl) ex.slew=(ex.slew||0)+sl*dt*0.8; grabApply(it,a);
    hydSndT-=dt; if(hydSndT<=0){ hydSndT=0.3; snd('hyd'); } }
  var u=it.obj.userData, tc=ex.claw?1:0, c=u.clawC===undefined?tc:u.clawC; if(c!==tc){ c+=Math.sign(tc-c)*Math.min(Math.abs(tc-c),dt*3); setJaws(it.obj,c); }
}
function grabToggle(){ var it=vehItem('TGRAB'); if(!it) return; var ex=it.ex||(it.ex={});
  if(work.grab){ grabRelease(); ex.claw=0; toast('\uD83E\uDD80 放開夾斗'); return; }
  ex.claw=1; var tip=clawTip(it), fr=it.obj.userData.frames[4], held={chunks:[],blocks:[],bodies:[]}, n=0;
  /* 1. 地上的零件、殘骸 */
  bodies.slice().forEach(function(bd){ if(bd.kind==='chunk'||n>=24) return; if(bd.o.position.distanceTo(tip)<2.4){ bodies.splice(bodies.indexOf(bd),1); fr.attach(bd.o); held.bodies.push(bd); n++; } });
  rubble.slice().forEach(function(o){ if(n>=24) return; if(o.position.distanceTo(tip)<2.4){ rubble.splice(rubble.indexOf(o),1); fr.attach(o); held.bodies.push({kind:'mesh',o:o}); n++; } });
  /* 2. 積木（含相連的整組，最多 80 塊） */
  var best=null; pieces.forEach(function(p){ var d=DEF[p.t], dm=dims(d,p.r), cx=p.x+dm[0]/2, cz=p.z+dm[1]/2, cy=(p.y+d.h/2)*PH, dd=Math.hypot(cx-tip.x,cz-tip.z)+Math.abs(cy-tip.y)*0.5; if(dd<2.6+Math.max(dm[0],dm[1])*0.3&&(!best||dd<best.d)) best={p:p,d:dd}; });
  if(best){ var ids=connected(best.p.id,false,80); if(!ids){ toast('這組積木太大（超過 80 塊或連著建築），夾不起來'); snd('err'); } else { var ch=makeChunk(ids,new V3()); if(ch){ fr.attach(ch.o); held.chunks.push(ch); n+=ids.length; collapseNear(tip.x,tip.y-6,tip.z,8); } } }
  /* 3. 地形方塊（夾斗範圍內最多 4 塊） */
  if(!best&&!n){ var cv=[Math.floor(tip.x/VS),Math.floor(tip.y/VH),Math.floor(tip.z/VS)], cand=[];
    for(var dx=-1;dx<=1;dx++) for(var dz=-1;dz<=1;dz++) for(var dy=-1;dy<=0;dy++){ var t=getVoxel(cv[0]+dx,cv[1]+dy,cv[2]+dz); if(t&&t!==BEDROCK&&BLK[t].hard>=0){ var c=[cv[0]+dx,cv[1]+dy,cv[2]+dz]; cand.push([Math.hypot(c[0]*VS+1-tip.x,c[1]*VH+1.2-tip.y,c[2]*VS+1-tip.z),c,t]); } }
    cand.sort(function(a,b){ return a[0]-b[0]; }).slice(0,4).forEach(function(c){ if(c[0]>3.2) return; setVoxel(c[1][0],c[1][1],c[1][2],0); if(!blkGeo) blkGeo=new T.BoxGeometry(1.9,2.3,1.9); var m=new T.Mesh(blkGeo,blkMat(c[2])); m.position.set(c[1][0]*VS+1,c[1][1]*VH+1.15,c[1][2]*VS+1); scene.add(m); fr.attach(m); held.blocks.push({o:m,t:c[2]}); n++; });
    if(held.blocks.length){ flushUrgent(); collapseNear(tip.x,tip.y,tip.z,5); } }
  if(!n){ toast('夾斗下方沒有東西：用手臂把夾斗移到物品上方再夾'); snd('err'); ex.claw=0; return; }
  /* 夾住的東西往夾斗中心收攏一點 */
  var cl=new V3(0,-1.6,0); [].concat(held.chunks.map(function(c){ return c.o; }),held.blocks.map(function(b){ return b.o; }),held.bodies.map(function(b){ return b.o; })).forEach(function(o){ o.position.lerp(cl,0.35); });
  work.grab=held; snd('pick'); buzz(30); changed(); toast('\uD83E\uDD80 夾起 '+n+' 樣東西！按 \uD83E\uDD80 放開');
}
function grabRelease(){ var h=work.grab; if(!h) return; work.grab=null;
  if(veh&&!veh.dead){ var it0=vehItem('TGRAB'); if(it0&&loadOnVehicle(h,clawTip(it0))){ it0.ex.claw=0; snd('break'); toast('\uD83D\uDCE6 放進車斗了，開車時會跟著車子走；傾卸車斗就會倒出來'); return; } }
  h.chunks.forEach(function(ch){ scene.attach(ch.o); ch.o.rotation.set(0,0,0); ch.v=new V3(); ch.cx=Math.round(ch.o.position.x); ch.cz=Math.round(ch.o.position.z); ch.t=0; bodies.push(ch); });
  h.blocks.forEach(function(b){ var wp=new V3(); b.o.getWorldPosition(wp); b.o.parent.remove(b.o); blockBody(b.t,wp.x,wp.y,wp.z,new V3(0,-1,0)); });
  h.bodies.forEach(function(bd){ scene.attach(bd.o); bd.v=new V3(0,-1,0); bd.w=bd.w||new V3(); bd.rest=0; bd.t=0; bodies.push(bd); });
  var it=vehItem('TGRAB'); if(it&&it.ex) it.ex.claw=0; snd('break'); physDirty=true; }
function grabHud(B,H){ var it=vehItem('TGRAB'); if(!it) return; var h;
  B('\uD83E\uDD80 夾／放','夾取或放開 (Z)',grabToggle,null,'w2');
  h=H(grabIn,'sl',1); B('⟲ 旋轉','吊臂左轉 (N)',h[0],h[1]); h=H(grabIn,'sl',-1); B('⟳ 旋轉','吊臂右轉 (M)',h[0],h[1]);
  h=H(grabIn,'b',1); B('大臂⬆','大臂升 (U)',h[0],h[1]); h=H(grabIn,'b',-1); B('大臂⬇','大臂降 (J)',h[0],h[1]);
  h=H(grabIn,'s',1); B('小臂⬆','小臂抬起 (I)',h[0],h[1]); h=H(grabIn,'s',-1); B('小臂⬇','小臂放下 (K)',h[0],h[1]);
  B('↩ 收回','手臂收回車斗上方 (C)',function(){ work.gHome=true; });
  toast('夾子車：\uD83D\uDEE0 面板控制旋轉、大臂、小臂；夾斗移到東西上方按 \uD83E\uDD80 夾起，移到車斗上方再按一次放下'); }
function grabKey(k){ if(!vehItem('TGRAB')) return false; if(k==='KeyZ'){ grabToggle(); return true; } if(k==='KeyC'){ work.gHome=true; return true; } return false; }

/* 放到自己的車斗上：貨物固定在車上一起移動；傾卸或下車時再交給物理 */
var _lv=new V3();
function loadOnVehicle(h,tip){ var top=-1e9; veh.g.updateMatrixWorld(true);
  veh.items.forEach(function(it){ if(!it.obj||it.t==='TGRAB') return; var d=DEF[it.t], dm=dims(d,it.r); it.obj.getWorldPosition(_lv); var rr=Math.max(dm[0],dm[1])/2;
    if(Math.hypot(_lv.x-tip.x,_lv.z-tip.z)<rr*0.75+0.4){ top=Math.max(top,_lv.y+d.h*PH); } });
  if(top<-1e8) return false;
  var objs=[].concat(h.chunks.map(function(c){ return {o:c.o,b:c,k:'chunk'}; }),h.blocks.map(function(b){ return {o:b.o,b:b,k:'block'}; }),h.bodies.map(function(b){ return {o:b.o,b:b,k:'body'}; })), minY=1e9;
  objs.forEach(function(e){ e.o.getWorldPosition(_lv); minY=Math.min(minY,_lv.y-(e.k==='block'?1.15:0)); });
  var dy=top-minY; veh.loads=veh.loads||[];
  objs.forEach(function(e){ scene.attach(e.o); e.o.position.y+=dy; if(e.k==='chunk') e.o.rotation.set(0,e.o.rotation.y,0); veh.tg.attach(e.o); veh.loads.push(e); });
  physDirty=true; return true; }
function spillLoads(v,vel){ if(!v||!v.loads||!v.loads.length) return 0; var n=v.loads.length;
  v.loads.forEach(function(e){ scene.attach(e.o); if(e.k==='chunk'){ e.o.rotation.set(0,0,0); e.b.v=vel?vel.clone():new V3(); e.b.cx=Math.round(e.o.position.x); e.b.cz=Math.round(e.o.position.z); e.b.t=0; bodies.push(e.b); }
    else if(e.k==='block'){ var wp=e.o.position.clone(); scene.remove(e.o); blockBody(e.b.t,wp.x,wp.y,wp.z,vel?vel.clone():new V3()); }
    else { e.b.v=vel?vel.clone():new V3(); e.b.w=e.b.w||new V3(); e.b.rest=0; e.b.t=0; bodies.push(e.b); } });
  v.loads=[]; physDirty=true; return n; }
/* ================= v16 警示燈具與警報喊話器：LED 排燈（燈泡型／中央喇叭型，六種配色）、號角／方形／圓形喇叭、警報器主機 ================= */
var STM={}, LBCOL={RB:['R','B','紅藍'],RR:['R','R','雙紅'],AA:['A','A','雙黃'],BB:['B','B','雙藍'],AR:['A','R','黃紅'],AB:['A','B','黃藍']};
var LBC={R:[0xff3030,0xff1010],B:[0x3a6bff,0x1040ff],A:[0xffa020,0xff8a00]};
function stMat(c,ph){ var k=c+ph; if(!STM[k]){ STM[k]=SM({color:LBC[c][0],emissive:LBC[c][1],emissiveIntensity:0.15,transparent:true,opacity:0.9}); STM[k]._ph=ph; } return STM[k]; }
function lbColMats(a,p){ var def=DEF[p.t], col=LBCOL[(p.ex&&p.ex.col)||def.lbcol]||LBCOL.RB; a=a.slice(); a[1]=stMat(col[0],0); a[2]=stMat(col[1],1); if(def.lbcol2){ a[6]=stMat(col[0],0); a[7]=stMat(col[1],1); } return a; }
(function(){ var _la=lbarAnim; lbarAnim=function(t){ _la(t); var a=t%0.5, on0=(a<0.06||(a>0.1&&a<0.16)), on1=((a>0.25&&a<0.31)||(a>0.35&&a<0.41)); for(var k in STM) STM[k].emissiveIntensity=(STM[k]._ph?on1:on0)?3.4:0.15; }; })();
ACC.clearL=SM({color:0xf4f7fb,roughness:0.1,transparent:true,opacity:0.45,depthWrite:false});
ACC.blackP=SM({color:0x1b1c1f,roughness:0.6});
function halfDome(len,r,x,y,z){ var g=new T.CylinderGeometry(r,r,len,16,1,false,0,Math.PI); g.rotateZ(Math.PI/2); g.translate(x,y,z); return g; }
/* 型號一：燈泡型長排燈（左右多段弧形燈罩、中央透明反光段、圓弧端蓋） */
function plbQ(id,W){ D(id,'警用 LED 排燈（燈泡型）'+W+'×1','vehicle',W,1,2,function(){ var p=[], Lw=W-0.1, n=W>=6?5:3, half=Lw/2-0.45-0.42, seg=half/n;
  p.push([bx(Lw,0.14,0.9,0,0.07,0),3]); p.push([bx(Lw-0.2,0.06,0.92,0,0.58,0),5]);
  [-1,1].forEach(function(s){ for(var i=0;i<n;i++){ var cx=s*(0.45+seg*(i+0.5)); p.push([halfDome(seg*0.94,0.42,cx,0.16,0),s<0?1:2]); for(var k=-1;k<=1;k++) p.push([bx(0.06,0.06,0.06,cx+k*seg*0.25,0.34,0.38),s<0?6:7]); }
    var cap=new T.SphereGeometry(0.42,14,10,0,Math.PI,0,Math.PI/2); cap.rotateY(s<0?Math.PI/2:-Math.PI/2); cap.rotateX(0); cap.translate(s*(Lw/2-0.42),0.16,0); p.push([cap,s<0?1:2]); });
  p.push([halfDome(0.86,0.42,0,0.16,0),4]); p.push([cylZ(0.22,0.1,14,0,0.32,0.15),5]); p.push([sph(0.09,0,0.32,0.18),5]);
  return {parts:p}; },{acc:[null,null,ACC.blackP,ACC.clearL,ACC.chrome,null,null],dc:3,sw:[1,2,6,7],ltype:'strobe',equip:1,lbcol:'RB',lbcol2:1}); }
/* 型號二：中央喇叭型排燈（中央透明圓罩內含警報喇叭、兩端彩色燈段、中段透明燈罩內 LED、固定腳架） */
function plbD(id,W){ D(id,'警用 LED 排燈（中央喇叭型）'+W+'×1','vehicle',W,1,3,function(){ var p=[], Lw=W-0.1, ends=W>=6?1.3:0.9;
  p.push([bx(Lw,0.16,0.85,0,0.18,0),3]);
  [-1,1].forEach(function(s){ var ex0=s*(Lw/2-ends/2); var b=new T.BoxGeometry(ends,0.42,0.8); b.translate(ex0,0.47,0); p.push([b,s<0?1:2]);
    var mid0=s*0.9, mid1=s*(Lw/2-ends), ml=Math.abs(mid1-mid0), mc=(mid0+mid1)/2; p.push([bx(ml,0.42,0.8,mc,0.47,0),4]);
    for(var i=0;i<Math.round(ml/0.22);i++) for(var r=0;r<2;r++) p.push([bx(0.1,0.08,0.05,mid0+s*(0.12+i*0.22),0.38+r*0.16,0.36),(i+r)%2?(s<0?6:7):(s<0?7:6)]);
    p.push([bx(0.3,0.5,0.3,s*Lw*0.34,-0.05,0),3]); p.push([bx(0.55,0.08,0.5,s*Lw*0.34,-0.28,0),3]); });
  var dm=new T.SphereGeometry(0.9,20,12,0,Math.PI*2,0,Math.PI/2); dm.scale(1,0.75,0.5); dm.translate(0,0.26,0); p.push([dm,4]);
  var cone=new T.CylinderGeometry(0.32,0.12,0.35,14,1,true); cone.rotateX(Math.PI/2); cone.translate(0,0.5,0.15); p.push([cone,3]); p.push([cylZ(0.14,0.2,12,0,0.5,-0.08),3]); p.push([bx(1.7,0.05,0.82,0,0.27,0),5]);
  return {parts:p}; },{acc:[null,null,ACC.blackP,ACC.clearL,ACC.chrome,null,null],dc:3,sw:[1,2,6,7],ltype:'strobe',equip:1,siren:1,lbcol:'RB',lbcol2:1}); }
plbQ('PLBQ4',4); plbQ('PLBQ6',6); plbD('PLBD4',4); plbD('PLBD6',6);
/* 警報喇叭與主機 */
D('SPKTR','號角型警報喇叭','vehicle',1,1,2,function(){ var c=new T.CylinderGeometry(0.44,0.13,0.85,18,1,true); c.rotateX(Math.PI/2); c.translate(0,0.5,0.1); var r=new T.TorusGeometry(0.44,0.04,6,18); r.translate(0,0.5,0.53);
  return {parts:[[c,0],[r,0],[cylZ(0.2,0.35,12,0,0.5,-0.45),0],[bx(0.12,0.5,0.12,0,0.2,-0.2),1],[bx(0.6,0.08,0.4,0,0.04,-0.2),1]]}; },{acc:[ACC.steel],dc:3,equip:1,siren:1});
D('SPKSQ','方形號角警報喇叭','vehicle',2,1,2,function(){ var b=new T.BoxGeometry(1.8,0.8,0.9,1,1,1), pa=b.attributes.position; for(var i=0;i<pa.count;i++){ if(pa.getZ(i)<0){ pa.setX(i,pa.getX(i)*0.35); pa.setY(i,pa.getY(i)*0.4); } } b.computeVertexNormals(); b.translate(0,0.5,0.05);
  return {parts:[[b,0],[bx(1.86,0.86,0.06,0,0.5,0.52),1],[bx(1.6,0.62,0.04,0,0.5,0.53),2],[cylZ(0.22,0.4,12,0,0.5,-0.55),0],[bx(0.6,0.08,0.4,0,0.04,-0.1),1]]}; },{acc:[ACC.steel,ACC.blackP],dc:3,equip:1,siren:1});
D('SPKRD','圓形擴音喇叭','vehicle',1,1,2,function(){ var c=new T.CylinderGeometry(0.45,0.2,0.5,18); c.rotateX(Math.PI/2); c.translate(0,0.5,0);
  var p=[[c,0],[cylZ(0.46,0.05,18,0,0.5,0.27),0],[cylZ(0.36,0.04,18,0,0.5,0.3),1],[cylZ(0.16,0.05,14,0,0.5,0.32),0],[cylZ(0.15,0.3,12,0,0.5,-0.38),0]];
  [-1,1].forEach(function(s){ p.push([bx(0.06,0.5,0.1,s*0.5,0.38,0),2]); }); p.push([bx(1.06,0.06,0.1,0,0.14,0),2]); p.push([bx(0.4,0.08,0.4,0,0.04,0),2]); return {parts:p}; },{acc:[ACC.blackP,ACC.steel],dc:0,equip:1,siren:1});
D('SIRENBOX','警報器主機＋麥克風','vehicle',2,2,2,function(){ var p=[[bx(1.7,0.5,1.2,0,0.25,-0.1),0],[bx(1.6,0.4,0.04,0,0.28,0.51),1]];
  [[-0.55,0xd0231a],[-0.3,0x2a7fd4],[-0.05,0xffcf33],[0.2,0x3fb950]].forEach(function(a,i){ p.push([bx(0.18,0.12,0.06,a[0],0.32,0.54),i+2]); }); p.push([cylZ(0.09,0.08,12,0.55,0.3,0.54),1]); p.push([bx(0.3,0.08,0.04,0.55,0.16,0.53),6]);
  for(var k=0;k<9;k++){ var tr=new T.TorusGeometry(0.06,0.015,4,10); tr.rotateY(Math.PI/2); tr.translate(0.7+k*0.04,0.15,0.45+k*0.02); p.push([tr,1]); }
  p.push([bx(0.3,0.5,0.18,0.9,0.3,0.75),0]); p.push([bx(0.24,0.2,0.04,0.9,0.42,0.85),1]); p.push([bx(0.08,0.16,0.06,0.98,0.22,0.84),2]); return {parts:p}; },
  {acc:[ACC.steel,SM({color:0xd0231a}),SM({color:0x2a7fd4}),SM({color:0xffcf33}),SM({color:0x3fb950}),SM({color:0x9ff0a0,emissive:0x40ff60,emissiveIntensity:1.5})],dc:3,equip:1,siren:1});

/* ---- 警笛音效：長音、急促、雙音、空襲長鳴；喊話（語音合成＋文字泡泡） ---- */
var SIREN_M=[['wail','長音'],['yelp','急促'],['hilo','雙音'],['air','長鳴']], sirenA=null, sirenSrc=[], sirenScan=0, sirenT=0;
function sirenFreq(m,t){ if(m==='wail') return 700+800*(0.5-0.5*Math.cos(t*Math.PI/2.2)); if(m==='yelp') return 700+800*((t*3.2)%1); if(m==='hilo') return (Math.floor(t/0.55)%2)?770:960; return 300+500*(0.5-0.5*Math.cos(t*Math.PI/4)); }
function sirenNode(){ if(sirenA) return sirenA; try{ var a=ac(), o=a.createOscillator(), o2=a.createOscillator(), sh=a.createWaveShaper(), f=a.createBiquadFilter(), g=a.createGain(); o.type='sawtooth'; o2.type='square';
  var cv=new Float32Array(256); for(var i=0;i<256;i++){ var x=i/128-1; cv[i]=Math.tanh(x*3); } sh.curve=cv; f.type='bandpass'; f.frequency.value=1200; f.Q.value=0.6; g.gain.value=0;
  o.connect(sh); o2.connect(sh); sh.connect(f); f.connect(g); g.connect(a.destination); o.start(); o2.start(); sirenA={o:o,o2:o2,g:g,a:a}; }catch(e){ bkgErr(e,'w_dy'); } return sirenA; }
function sirenUpdate(dt){ sirenT+=dt; sirenScan-=dt;
  if(sirenScan<=0){ sirenScan=1; sirenSrc=[]; pieces.forEach(function(p){ if(DEF[p.t].siren&&p.ex&&p.ex.siren) sirenSrc.push(p); }); }
  var best=null, lis=S.walking?hero.pos:(veh?veh.pos:cam.target);
  if(veh&&veh.siren) best={m:veh.siren,v:1};
  sirenSrc.forEach(function(p){ if(!pieces.has(p.id)||!p.ex.siren) return; var d=Math.hypot(p.x-lis.x,p.y*PH-lis.y,p.z-lis.z), v=1/(1+d/22); if(!best||v>best.v) best={m:p.ex.siren,v:v}; });
  var A=(best&&S.sound)?sirenNode():sirenA; if(!A) return; var now=A.a.currentTime;
  if(!best||!S.sound||window.speechSynthesis&&speechSynthesis.speaking&&!best.v){ A.g.gain.setTargetAtTime(0,now,0.05); return; }
  var f=sirenFreq(best.m,sirenT), duck=(window.speechSynthesis&&speechSynthesis.speaking)?0.25:1; A.o.frequency.setTargetAtTime(f,now,0.015); A.o2.frequency.setTargetAtTime(f*1.003,now,0.015); A.g.gain.setTargetAtTime(0.09*best.v*duck,now,0.05);
}
function vehHasSiren(){ return veh&&veh.items.some(function(it){ return DEF[it.t].siren; }); }
function setVehSiren(m){ if(!veh) return; veh.siren=m; veh.items.forEach(function(it){ if(DEF[it.t].siren){ it.ex=it.ex||{}; if(m) it.ex.siren=m; else delete it.ex.siren; } });
  if(m) veh.items.forEach(function(it){ if(DEF[it.t].ltype==='strobe'||DEF[it.t].ltype==='beacon'){ if(it.on===false){ it.on=true; rebuildVehItem(it); } } }); }
function rebuildVehItem(it){ var o=it.obj, par=o.parent, n=buildObj(it.t,matsFor(it),it); n.position.copy(o.position); n.rotation.copy(o.rotation); par.remove(o); par.add(n); it.obj=n; }
var bubble=null;
function spriteKill(s){ if(!s) return; scene.remove(s); if(s.material){ if(s.material.map) s.material.map.dispose(); s.material.dispose(); } }
function sayBubble(text,pos){ if(bubble){ spriteKill(bubble.s); } var c=document.createElement('canvas'); c.width=512; c.height=128; var x=c.getContext('2d'); x.fillStyle='rgba(255,255,255,0.95)'; x.strokeStyle='#222'; x.lineWidth=4;
  x.beginPath(); x.moveTo(30,10); x.lineTo(482,10); x.quadraticCurveTo(502,10,502,30); x.lineTo(502,88); x.quadraticCurveTo(502,108,482,108); x.lineTo(280,108); x.lineTo(256,126); x.lineTo(232,108); x.lineTo(30,108); x.quadraticCurveTo(10,108,10,88); x.lineTo(10,30); x.quadraticCurveTo(10,10,30,10); x.fill(); x.stroke();
  x.fillStyle='#111'; x.font='bold 44px sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText('\uD83D\uDCE2 '+text.slice(0,14),256,60);
  var s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false,transparent:true})); s.scale.set(10,2.5,1); s.position.copy(pos); scene.add(s); bubble={s:s,t:4.5}; }
function bubbleUpdate(dt){ if(!bubble) return; bubble.t-=dt; if(veh) bubble.s.position.set(veh.pos.x,veh.pos.y+veh.bb.H+3,veh.pos.z); if(bubble.t<=0){ spriteKill(bubble.s); bubble=null; } }
function speakPA(){ ask('\uD83D\uDCE2 喊話內容（會用語音播出）',function(txt){ txt=String(txt||'').trim(); if(!txt) return; toast('\uD83D\uDCE2 '+txt); var pos=veh?new V3(veh.pos.x,veh.pos.y+veh.bb.H+3,veh.pos.z):new V3(hero.pos.x,hero.pos.y+6,hero.pos.z); sayBubble(txt,pos);
    try{ if(window.speechSynthesis&&S.sound){ speechSynthesis.cancel(); var u=new SpeechSynthesisUtterance(txt); u.lang='zh-TW'; u.rate=0.95; u.pitch=0.85; u.volume=1; var vs=speechSynthesis.getVoices().filter(function(v){ return /zh/i.test(v.lang); }); if(vs.length) u.voice=vs.find(function(v){ return /TW|Hant/i.test(v.lang+v.name); })||vs[0]; speechSynthesis.speak(u); } }catch(e){ bkgErr(e,'w_dy'); } }, '前方車輛請靠右停車'); }
function sirenHud(B){ if(!vehHasSiren()) return; SIREN_M.forEach(function(m){ B((veh.siren===m[0]?'\uD83D\uDD0A ':'\uD83D\uDEA8 ')+m[1],'警笛：'+m[1],function(){ setVehSiren(veh.siren===m[0]?null:m[0]); workHud(); },null,veh.siren===m[0]?'w2':''); });
  B('\uD83D\uDD07 關警笛','關閉警笛',function(){ setVehSiren(null); workHud(); }); B('\uD83D\uDCE2 喊話','用擴音器喊話',speakPA); }
/* \uD83D\uDEA7 設備面板：排燈配色、警報器模式（停放時也能用） */
function equipExtra(sec,btn,T_,has){
  if(has(function(d){ return d.lbcol; })){ var g=sec('排燈配色'), cur=(T_.find(function(p){ return DEF[p.t].lbcol; }).ex||{}).col||'RB';
    Object.keys(LBCOL).forEach(function(k){ btn(g,LBCOL[k][2],cur===k,function(){ T_.forEach(function(p){ if(DEF[p.t].lbcol){ p.ex=p.ex||{}; p.ex.col=k; rebuildItem(p); } }); }); }); }
  if(has(function(d){ return d.siren; })){ var g2=sec('警報器'), sp=T_.find(function(p){ return DEF[p.t].siren; }), cs=(sp.ex||{}).siren||'';
    SIREN_M.forEach(function(m){ btn(g2,m[1],cs===m[0],function(){ T_.forEach(function(p){ if(DEF[p.t].siren){ p.ex=p.ex||{}; p.ex.siren=m[0]; } }); if(eqVeh&&veh) veh.siren=m[0]; sirenScan=0; }); });
    btn(g2,'關閉',!cs,function(){ T_.forEach(function(p){ if(DEF[p.t].siren&&p.ex) delete p.ex.siren; }); if(eqVeh&&veh) veh.siren=null; sirenScan=0; }); btn(g2,'\uD83D\uDCE2 喊話',false,function(){ setTimeout(speakPA,50); }); }
}
/* ================= v17 交通：紅綠燈、AI 車流、事故事件、一鍵交維佈設、橋梁／隧道／高架模組 ================= */
/* ---- 紅綠燈（同方向為 A 相，轉 90 度為 B 相；可切換閃黃燈） ---- */
var TLM={}; ['A','B','F'].forEach(function(ph){ TLM[ph]={R:SM({color:0xff2a2a,emissive:0xff1010,emissiveIntensity:0.1}),Y:SM({color:0xffb020,emissive:0xff9000,emissiveIntensity:0.1}),G:SM({color:0x20e070,emissive:0x00d060,emissiveIntensity:0.1})}; });
var TL_CYCLE=22;
function tlStateAt(ph,t){ if(ph==='F') return (t%1)<0.5?'Y':'-'; var c=t%TL_CYCLE; if(ph==='A') return c<9?'G':c<11?'Y':'R'; return c<11?'R':c<20?'G':'Y'; }
function tlPhase(p){ return (p.ex&&p.ex.flash)?'F':((p.r%2)?'B':'A'); }
function tlAnim(t){ ['A','B','F'].forEach(function(ph){ var s=tlStateAt(ph,t), m=TLM[ph]; m.R.emissiveIntensity=s==='R'?2.6:0.08; m.Y.emissiveIntensity=s==='Y'?2.6:0.08; m.G.emissiveIntensity=s==='G'?2.6:0.08; }); }
D('TLIGHT','紅綠燈（懸臂式）','outdoor',1,1,20,function(){ var p=[[cyl(0.25,0.3,0.3,12,0,0.15,0),2],[cyl(0.15,0.15,7.6,10,0,3.9,0),2],[cylX(0.1,4.2,8,-2.1,7.5,0),2],[beam([0,6.6,0],[-1.6,7.5,0],0.08,0.08),2]];
  var hx=-3.6; p.push([bx(0.55,1.6,0.45,hx,6.9,0),3]); [[7.4,1],[6.9,4],[6.4,5]].forEach(function(a){ p.push([cylZ(0.18,0.06,14,hx,a[0],0.24),a[1]]); p.push([beam([hx-0.22,a[0]+0.2,0.24],[hx+0.22,a[0]+0.2,0.42],0.5,0.05),3]); });
  p.push([bx(0.4,1.1,0.3,0,3.2,0.2),3]); p.push([cylZ(0.13,0.05,12,0,3.5,0.36),1]); p.push([cylZ(0.13,0.05,12,0,2.95,0.36),5]);
  return {parts:p}; },{acc:[null,ACC.steel,ACC.blackP,null,null],dc:15,tlight:1,equip:1});
(function(){ var _mf=matsFor; matsFor=function(p){ var a=_mf(p), d=DEF[p.t]; if(d&&d.tlight){ var m=TLM[tlPhase(p)]; a=a.slice(); a[1]=m.R; a[4]=m.Y; a[5]=m.G; } return a; }; })();
(function(){ var _la=lbarAnim; lbarAnim=function(t){ _la(t); tlAnim(clock+((NET&&NET.clkOff)||0)); }; })();
(function(){ var _ee=equipExtra; equipExtra=function(sec,btn,T_,has){ _ee(sec,btn,T_,has); if(has(function(d){ return d.tlight; })){ var g=sec('紅綠燈'), f=T_.some(function(p){ return p.ex&&p.ex.flash; });
  btn(g,'正常運作',!f,function(){ T_.forEach(function(p){ if(DEF[p.t].tlight){ p.ex=p.ex||{}; delete p.ex.flash; rebuildItem(p); } }); }); btn(g,'閃黃燈',f,function(){ T_.forEach(function(p){ if(DEF[p.t].tlight){ p.ex=p.ex||{}; p.ex.flash=1; rebuildItem(p); } }); }); } }; })();

/* ---- 橋梁、隧道、高架、坡道模組（車輛可以開上去或開進去） ---- */
D('BRIDGE8','橋面板 8×8（附護欄）','outdoor',8,8,2,function(){ var p=[[bx(7.98,0.5,7.98,0,0.55,0),0],[bx(7.6,0.3,7.6,0,0.15,0),1],[bx(0.12,0.02,7.98,0,0.81,0),3]];
  [-1,1].forEach(function(s){ p.push([bx(0.35,0.9,7.98,s*3.82,1.25,0),1]); for(var z=-3.5;z<=3.6;z+=1.75) p.push([bx(0.18,0.6,0.18,s*3.82,0.5,z),1]); p.push([bx(0.04,0.2,7.9,s*3.62,1.45,0),2]); });
  return {parts:p}; },{acc:[SM({color:0xb8b8b2,roughness:0.85}),ACC.rw,SM({color:0xf2f2f2})],dc:2,occ:function(lx,ly,lz){ return ly<2||(lx===0||lx===7)&&ly<4; }});
D('PIER','橋墩 4×4','outdoor',4,4,30,function(){ return {parts:[[bx(2.4,11.2,2.4,0,5.6,0),0],[bx(3.98,0.8,3.98,0,11.6,0),0],[bx(3.0,0.4,3.0,0,0.2,0),0],[bx(2.5,0.12,2.5,0,4,0),1]]}; },{acc:[SM({color:0x9a9a94})],dc:1});
D('TUNNEL8','隧道段 10×8（可開進去）','outdoor',10,8,25,function(){ var p=[], H=10.0;
  var sh=new T.Shape(); sh.moveTo(-5,0); sh.lineTo(5,0); sh.lineTo(5,H); sh.lineTo(-5,H); sh.lineTo(-5,0); var hole=new T.Path(); hole.moveTo(-4.2,0); hole.lineTo(-4.2,4.8); hole.absarc(0,4.8,4.2,Math.PI,0,true); hole.lineTo(4.2,0); hole.lineTo(-4.2,0); sh.holes.push(hole);
  var g=new T.ExtrudeGeometry(sh,{depth:7.98,bevelEnabled:false,curveSegments:16}); g.translate(0,0,-3.99); p.push([g,0]);
  p.push([bx(8.4,0.3,7.98,0,0.15,0),1]); [-1,1].forEach(function(s){ p.push([bx(0.4,0.6,7.98,s*3.9,0.3,0),2]); p.push([bx(0.3,0.25,7.0,s*3.5,6.4,0),3]); });
  for(var z=-3;z<=3.1;z+=3) p.push([bx(0.5,0.1,1.2,0,8.85,z),3]);
  return {parts:p}; },{acc:[SM({color:0x46494e,roughness:0.95}),SM({color:0xd8d4c8}),SM({color:0xfff2b0,emissive:0xffe080,emissiveIntensity:1.6})],dc:1,sw:[3],ltype:'none',occ:function(lx,ly,lz){ return lx<1||lx>8||ly>=23||ly<1; }});
D('TPORTAL','隧道洞口 12×2','outdoor',12,2,26,function(){ var p=[], sh=new T.Shape(); sh.moveTo(-6,0); sh.lineTo(6,0); sh.lineTo(6,10.4); sh.lineTo(-6,10.4); sh.lineTo(-6,0); var h=new T.Path(); h.moveTo(-4.2,0); h.lineTo(-4.2,4.8); h.absarc(0,4.8,4.2,Math.PI,0,true); h.lineTo(4.2,0); sh.holes.push(h);
  var g=new T.ExtrudeGeometry(sh,{depth:1.2,bevelEnabled:false,curveSegments:16}); g.translate(0,0,-0.4); p.push([g,0]); p.push([bx(12.2,0.6,1.6,0,10.6,0.2),1]); p.push([bx(5.2,1.0,0.1,0,9.6,0.82),2]);
  return {parts:p}; },{acc:[SM({color:0xc9c4b8,roughness:0.9}),SM({color:0x8a8478}),SM({color:0x1f5f3a})],dc:1,text:{w:4.8,h:0.85,y:9.6,z:0.88},occ:function(lx,ly,lz){ return lx<2||lx>9||ly>=13; }});
D('RAMP8','引道坡道 8×8','outdoor',8,8,8,function(){ var p=[], H=3.2, g=new T.BufferGeometry(), w=3.99, L=3.99;
  var v=[-w,0,-L, w,0,-L, w,H,L, -w,H,L, -w,0,L, w,0,L]; var idx=[0,2,1, 0,3,2, 1,2,5, 0,4,3, 4,5,2, 4,2,3, 0,1,5, 0,5,4];
  g.setAttribute('position',new T.Float32BufferAttribute(v,3)); g.setIndex(idx); g.computeVertexNormals(); p.push([g,0]);
  [-1,1].forEach(function(s){ p.push([beam([s*3.82,0.9,-3.9],[s*3.82,H+0.9,3.9],0.3,0.8),1]); });
  return {parts:p}; },{acc:[ACC.rw],dc:2,occ:function(lx,ly,lz){ return ly<=Math.floor((lz+0.5)/8*8)||(lx===0||lx===7)&&ly<=Math.floor((lz+0.5)/8*8)+1; }});
D('GUARDR','護欄 8×1','outdoor',8,1,3,function(){ var p=[[bx(7.98,0.35,0.12,0,0.95,0.2),0],[bx(7.98,0.06,0.13,0,0.95,0.27),1]]; for(var x=-3.5;x<=3.6;x+=1.75) p.push([bx(0.15,1.1,0.15,x,0.55,0),2]); return {parts:p}; },{acc:[ACC.rw,ACC.steel],dc:1});

/* ---- 道路判定 ---- */
var ROADV={38:1,39:1,40:1,41:1,47:1}, ROADP={ROAD:1,ROADX:1,BRIDGE8:1,TUNNEL8:1,TPORTAL:1,RAMP8:1};
function roadAt(x,z,yh){ var g=groundAt(x,z,yh+3); if(Math.abs(g-yh)>3) return null; var by=Math.round(g/PH)-1, o=occ.get(key(Math.floor(x),by,Math.floor(z)));
  if(o!==undefined){ var p=pieces.get(o); return p&&ROADP[p.t]?g:null; } var t=getVoxel(Math.floor(x/VS),Math.floor((g-0.2)/VH),Math.floor(z/VS)); return ROADV[t]?g:null; }

/* ---- AI 車流：沿道路右側行駛、遇紅燈停、遇障礙（三角錐、施工）變換車道、聽到警笛讓道 ---- */
var ai=[], aiT=0, AI_MAX=10, AI_BODIES=[['SEDAN',3],['SUV',3],['VAN',4],['PICKUP',3]], AI_COL=[0,1,2,3,4,15,16,12,6,7];
S.traffic=true; S.accidents=true; try{ var _tv=localStorage.getItem(LS+'traffic'); if(_tv!==null) S.traffic=_tv==='1'; }catch(e){ bkgErr(e,'w_city'); }
function aiMake(x,y,z,ang){ var g=new T.Group(), body=AI_BODIES[Math.floor(Math.random()*AI_BODIES.length)], col=AI_COL[Math.floor(Math.random()*AI_COL.length)];
  var ch={t:'CAR',c:3,m:0}, bd={t:body[0],c:col,m:0}, o1=buildObj('CAR',matsFor(ch),ch), o2=buildObj(body[0],matsFor(bd),bd); o1.position.set(0,0,0); o2.position.set(0,1.2,0); g.add(o1); g.add(o2); g.traverse(function(m){ if(m.isMesh) m.castShadow=true; });
  g.position.set(x,y,z); g.rotation.y=ang; scene.add(g); var c={g:g,o1:o1,body:body[0],col:col,ang:ang,ty:ang,sp:0,lat:0,stuck:0,turnCd:0,yieldT:0,alt:0,hp:100}; ai.push(c); return c; }
function aiDir(a){ return [Math.round(Math.sin(a)),Math.round(Math.cos(a))]; }
function aiSpawn(){ var lis=PP();
  for(var k=0;k<30;k++){ var a=Math.random()*Math.PI*2, d=35+Math.random()*55, x=Math.round(lis.x+Math.cos(a)*d), z=Math.round(lis.z+Math.sin(a)*d), g=roadAt(x,z,lis.y); if(g===null) continue;
    var ex=0, ez=0; for(var i=1;i<10;i++){ if(roadAt(x+i,z,g)!==null) ex++; if(roadAt(x-i,z,g)!==null) ex++; if(roadAt(x,z+i,g)!==null) ez++; if(roadAt(x,z-i,g)!==null) ez++; }
    var ang=(ez>=ex?0:Math.PI/2)+(Math.random()<0.5?Math.PI:0), D=aiDir(ang), Rx=-D[1], Rz=D[0], eR=0, eL=0; for(var s=1;s<=14;s++){ if(roadAt(x+Rx*s,z+Rz*s,g)===null) break; eR=s; } for(var s2=1;s2<=14;s2++){ if(roadAt(x-Rx*s2,z-Rz*s2,g)===null) break; eL=s2; }
    if(eR>=14||eL>=14) continue; var w=eR+eL+1, lo=w>=7?eR-(w/4)+0.5:(eR-eL)/2; x+=Rx*lo; z+=Rz*lo;
    if(ai.some(function(c){ return Math.hypot(c.g.position.x-x,c.g.position.z-z)<10; })) continue; aiMake(x+0.5,g,z+0.5,ang); return; } }
var _aiv=new V3();
function aiBlockedAt(x,z,y){ var cy=Math.floor((y+0.7)/PH), cy2=Math.floor((y+1.7)/PH); return isSolid(Math.floor(x),cy,Math.floor(z))||isSolid(Math.floor(x),cy2,Math.floor(z)); }
function aiUpdate(dt){
  if(!S.traffic||S.mode==='survival'&&!S.trafficSurv){ if(ai.length){ ai.forEach(function(c){ scene.remove(c.g); }); ai.length=0; } return; }
  var lis=S.walking?hero.pos:(veh?veh.pos:cam.target); aiT-=dt; if(aiT<=0){ aiT=1.5; if(netNearCount(ai,lis)<AI_MAX) aiSpawn(); netEachRemote(function(c){ if(netNearCount(ai,c)<AI_MAX){ NET.ppo=c; try{ aiSpawn(); } finally{ NET.ppo=null; } } }); }
  var tls=aiTLcache(lis);
  for(var i=ai.length-1;i>=0;i--){ var c=ai[i], p=c.g.position; if(netMinD(p.x,p.z,Math.hypot(p.x-lis.x,p.z-lis.z))>(c.job?420:150)){ scene.remove(c.g); ai.splice(i,1); continue; }
    var D=aiDir(c.ang), Rx=-D[1], Rz=D[0], vmax=c.vmax||9, want=QUAKE?0:vmax, reason='';
    /* 車道：找出左右路緣，靠右行駛 */
    var eR=0, eL=0; for(var s=1;s<=14;s++){ if(roadAt(p.x+Rx*s,p.z+Rz*s,p.y)===null) break; eR=s; } for(var s2=1;s2<=14;s2++){ if(roadAt(p.x-Rx*s2,p.z-Rz*s2,p.y)===null) break; eL=s2; }
    var onRoad=roadAt(p.x,p.z,p.y)!==null, inX=onRoad&&(eR>=14||eL>=14), w=eR+eL+1, laneOff=(!onRoad||inX)?0:((w>=7?eR-(w/4)+0.5:(eR-eL)/2)+(c.alt||0));
    if(c.yieldT>0){ c.yieldT-=dt; if(onRoad&&!inX) laneOff=eR-1.2; want=0; reason='y'; }
    /* 偏離道路：找回最近的路，找不到就消失（避免卡在建築物裡） */
    if(!onRoad){ c.off=(c.off||0)+dt; var best=null; [[Rx,Rz,1],[-Rx,-Rz,-1]].forEach(function(q){ for(var s3=1;s3<=12;s3++){ if(roadAt(p.x+q[0]*s3,p.z+q[1]*s3,p.y)!==null){ if(!best||s3<best.d) best={d:s3,sg:q[2]}; break; } } });
      if(best) laneOff=best.sg*(best.d+2); else if(roadAt(p.x-D[0]*4,p.z-D[1]*4,p.y)!==null&&roadAt(p.x+D[0]*4,p.z+D[1]*4,p.y)===null&&c.turnCd<=0){ c.ang+=Math.PI; c.turnCd=2; D=aiDir(c.ang); }
      want=Math.min(want,3); if(c.off>4){ aiDrop(c,i); continue; } }
    else c.off=0;
    /* 路口：先量出橫向道路的位置，開到正確車道的位置才轉彎（右轉進近車道、左轉進遠車道），不再半路急轉撞牆 */
    c.turnCd-=dt; var mvd=c.sp*dt; if(c.skipD>0) c.skipD-=mvd;
    if(c.plan){ c.plan.dist-=mvd; want=Math.min(want,c.plan.u?3:4.5+Math.max(0,c.plan.dist)*0.5);
      if(c.plan.dist<=0){ if(c.plan.u) c.ang+=Math.PI; else c.ang+=-c.plan.sg*Math.PI/2; D=aiDir(c.ang); Rx=-D[1]; Rz=D[0]; c.plan=null; c.turnCd=1.2; c.alt=0; c.skipD=10; laneOff=0; } }
    else if(onRoad&&!inX&&c.turnCd<=0&&!(c.skipD>0)){
      var endF=0; for(var f=2;f<=40;f+=1){ if(roadAt(p.x+D[0]*f,p.z+D[1]*f,p.y)===null){ endF=f; break; } }
      var sides=[]; [1,-1].forEach(function(sg){ var Lt=(sg>0?eR:eL)+3, f0=null, f1=null, done=false, lim=endF||40; for(var f=0;f<=lim;f++){ var r=roadAt(p.x+D[0]*f+Rx*sg*Lt,p.z+D[1]*f+Rz*sg*Lt,p.y)!==null; if(r){ if(f0===null) f0=f; f1=f; } else if(f0!==null){ done=true; break; } } if(endF&&f0!==null) done=true; if(f0!==null&&done&&f0>=2&&f1-f0>=5) sides.push({sg:sg,f0:f0,f1:f1}); });
      var pick=null; if(endF){ if(sides.length) pick=sides[Math.floor(Math.random()*sides.length)]; else if(endF<=12) c.plan={u:1,dist:Math.max(0,endF-9)}; }
      else if(sides.length){ if(Math.random()<0.4) pick=sides[Math.floor(Math.random()*sides.length)]; else c.skipD=Math.max.apply(null,sides.map(function(q){ return q.f1; }))+4; }
      if(pick){ var wd=pick.f1-pick.f0+1, ft=pick.sg>0?pick.f0+wd/4-0.5:pick.f1+0.5-wd/4; c.plan={sg:pick.sg,dist:ft}; } }
    /* 障礙物：積木、三角錐、地形、其他車、玩家 */
    var look=4+c.sp*0.7, blocked=0;
    for(var d2=2.5;d2<look;d2+=1){ for(var l=-1;l<=1;l++){ var bx_=p.x+D[0]*d2+Rx*l*0.9, bz_=p.z+D[1]*d2+Rz*l*0.9; if(aiBlockedAt(bx_,bz_,p.y)){ blocked=blocked||d2; } } if(blocked) break; }
    if(c.ghost>0) c.ghost-=dt; var carBlk=null; ai.forEach(function(o){ if(o===c) return; var dx=o.g.position.x-p.x, dz=o.g.position.z-p.z, fw=dx*D[0]+dz*D[1], lt=Math.abs(dx*Rx+dz*Rz), OD=aiDir(o.ang), same=OD[0]*D[0]+OD[1]*D[1]; if(c.ghost>0&&same<0.5) return; if(fw>0.8&&fw<look+3&&lt<(same>0.5?2.2:2.8)){ want=Math.min(want,Math.max(0,(fw-5)*1.5)); if(fw<6){ reason=reason||'car'; if(same<0.5) carBlk=o; } } });
    if(carBlk&&c.sp<0.2){ c.jam=(c.jam||0)+dt; if(c.jam>2.5){ c.ghost=2.5; c.jam=0; } } else c.jam=0;
    var others=[]; if(veh){ others.push(veh.pos); var vA=veh.yaw+veh.h0, vL=(Math.abs(Math.sin(veh.h0))>0.5?(veh.bb.maxx-veh.bb.minx):(veh.bb.maxz-veh.bb.minz))/2-1; if(vL>1){ others.push(new V3(veh.pos.x+Math.sin(vA)*vL,veh.pos.y,veh.pos.z+Math.cos(vA)*vL)); others.push(new V3(veh.pos.x-Math.sin(vA)*vL,veh.pos.y,veh.pos.z-Math.cos(vA)*vL)); } } if(S.walking&&!S.driving) others.push(hero.pos); vills.forEach(function(v){ if(v.onRoad&&Math.abs(v.x-p.x)<20&&Math.abs(v.z-p.z)<20) others.push(v.obj.position); });
    others.forEach(function(o){ var dx=o.x-p.x, dz=o.z-p.z, fw=dx*D[0]+dz*D[1], lt=Math.abs(dx*Rx+dz*Rz); if(fw>0&&fw<look+4&&lt<3){ want=Math.min(want,Math.max(0,(fw-5)*1.5)); reason='p'; } });
    if(blocked){ want=Math.min(want,Math.max(0,(blocked-3)*2)); c.stuck+=dt; if(c.stuck>1.4){ c.stuck=0; var cand=[-3.5,3.5,-6,6].filter(function(o){ var lo=laneOff-(c.alt||0)+o; if(lo>eR-0.6||-lo>eL-0.6) return false; for(var dd=2;dd<12;dd+=1.5){ var qx=p.x+Rx*(lo-0)+D[0]*dd, qz=p.z+Rz*(lo-0)+D[1]*dd; if(aiBlockedAt(qx,qz,p.y)||roadAt(qx,qz,p.y)===null) return false; } return true; }); if(cand.length) c.alt=(c.alt||0)+cand[0]; } }
    else { c.stuck=0; if(c.alt&&Math.random()<dt*0.12){ var lo2=laneOff-c.alt, ok=true; for(var dd2=2;dd2<14;dd2+=1.5){ if(aiBlockedAt(p.x+Rx*lo2+D[0]*dd2,p.z+Rz*lo2+D[1]*dd2,p.y)){ ok=false; break; } } if(ok) c.alt=0; } }
    /* 紅綠燈 */
    if(!c.speeder) tls.forEach(function(tp){ var fx=Math.sin(tp.r*Math.PI/2), fz=Math.cos(tp.r*Math.PI/2); if(fx*D[0]+fz*D[1]>-0.7) return; var dx=tp.x+0.5-p.x, dz=tp.z+0.5-p.z, fw=dx*D[0]+dz*D[1], lt=Math.abs(dx*Rx+dz*Rz); if(fw<2||fw>16||lt>14) return; var st=tlStateAt(tlPhase(tp),clock+((NET&&NET.clkOff)||0)); if(st==='R'||(st==='Y'&&fw>6)){ want=Math.min(want,Math.max(0,(fw-4)*1.2)); } });
    /* 警笛讓道 */
    if(veh&&veh.siren&&!c.speeder){ var vx=veh.pos.x-p.x, vz=veh.pos.z-p.z, bw=-(vx*D[0]+vz*D[1]); if(bw>0&&bw<40&&Math.abs(vx*Rx+vz*Rz)<8&&c.yieldT<=0){ c.yieldT=4; } }
    /* 施工區減速 */
    if(c.alt) want=Math.min(want,5);
    if(c.pulled){ want=0; if(!inX&&onRoad) laneOff=eR-0.8; }
    c.sp+=(want-c.sp)*Math.min(1,dt*(want<c.sp?3:1.2)); if(c.sp<0.05) c.sp=0;
    var corr=Math.max(-1.6,Math.min(1.6,laneOff))*Math.min(1,dt*(onRoad?1.5:2.5))*(c.sp>0.3||c.yieldT>0?1:0);
    var nx=p.x+D[0]*c.sp*dt+Rx*corr, nz=p.z+D[1]*c.sp*dt+Rz*corr, g=groundAt(nx,nz,p.y+2.6);
    var gOK=Math.abs(g-p.y)<1.3;
    if(gOK&&!aiBlockedAt(nx+D[0]*2.2,nz+D[1]*2.2,p.y)){ p.x=nx; p.z=nz; p.y+=(g-p.y)*Math.min(1,dt*8); c.wall=0; }
    else if(gOK){ c.sp=0; }
    else { c.sp=0; c.wall=(c.wall||0)+dt; if(c.wall>1.2&&c.turnCd<=0){ c.ang+=Math.PI; c.turnCd=2; c.wall=0; c.plan=null; } if(c.wall>6){ aiDrop(c,i); continue; } }
    var ta=c.ang, da=((ta-c.g.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI; c.g.rotation.y+=da*Math.min(1,dt*4)+(corr*0.4);
    c.o1.userData.spins&&c.o1.userData.spins.forEach(function(s){ s.m.rotation.x+=c.sp*dt/0.6; });
    /* 與玩家車輛相撞 */
    if(veh&&veh.cls==='land'&&aiTouchVeh(p,D)&&Math.abs(veh.pos.y-p.y)<3){ var nrm=new V3(p.x-veh.pos.x,0,p.z-veh.pos.z); if(nrm.lengthSq()<0.01) nrm.set(D[0],0,D[1]); nrm.normalize(); var rel=Math.abs(veh.speed)+c.sp*0.5; if(rel>5){ veh.crashCd=0; crash(rel,new V3(p.x-veh.pos.x,0,p.z-veh.pos.z).normalize()); veh.speed*=0.3; for(var pu=0;pu<20&&aiTouchVeh(p,D,1.2);pu++){ p.x+=nrm.x*0.5; p.z+=nrm.z*0.5; } aiWreck(c,true); ai.splice(i,1); continue; } else { veh.speed*=0.5; c.sp=0; } }
  }
  accidentTick(dt,lis);
}
function aiDrop(c,i){ scene.remove(c.g); ai.splice(i,1); }
var tlc=null, tlcT=0;
function aiTLcache(lis){ tlcT-=1; if(tlc&&tlcT>0) return tlc; tlcT=60; tlc=[]; pieces.forEach(function(p){ if(p.t==='TLIGHT'&&netMinD(p.x,p.z,Math.hypot(p.x-lis.x,p.z-lis.z))<160) tlc.push(p); }); return tlc; }
/* AI 車撞毀：變成真正的積木殘骸（可拖吊、可修理），冒煙、可能起火 */
/* AI 車與玩家車的碰撞：用玩家車的實際長寬判斷，不再用中心距離（以前會先穿進車身才算撞到） */
function aiTouchVeh(p,D,extra){ var v=veh, b=v.bb, cy=Math.cos(v.yaw), sy=Math.sin(v.yaw), m=1.7+(extra||0);
  for(var k=-1;k<=1;k++){ var dx=p.x+D[0]*k*2.6-v.pos.x, dz=p.z+D[1]*k*2.6-v.pos.z, lx=dx*cy-dz*sy, lz=dx*sy+dz*cy; if(lx>b.minx-m&&lx<b.maxx+m&&lz>b.minz-m&&lz<b.maxz+m) return true; } return false; }
function aiWreck(c,fire){ var p=c.g.position, r=((Math.round(c.ang/(Math.PI/2))%4)+4)%4, dm=dims(DEF.CAR,r), x=Math.round(p.x-dm[0]/2), z=Math.round(p.z-dm[1]/2), y=Math.round(p.y/PH);
  scene.remove(c.g); var dent=[(Math.random()-.5)*0.3,(Math.random()-.5)*0.3,0.86,0.82], ok=false;
  for(var dy=0;dy<4&&!ok;dy++){ if(fits('CAR',x,y+dy,z,r)&&fits(c.body,x,y+dy+3,z,r)){ addPiece({t:'CAR',x:x,y:y+dy,z:z,r:r,c:3,m:0,ex:{dent:dent,lw:[Math.floor(Math.random()*4)],mw:1}},true); addPiece({t:c.body,x:x,y:y+dy+3,z:z,r:r,c:c.col,m:0,vhp:15,ex:{dent:dent.slice(),gb:1,mw:1}},true); ok=true; } }
  for(var i=0;i<8;i++) puff(p.x+(Math.random()-.5)*3,p.y+1.5,p.z+(Math.random()-.5)*3,0x444444,0.8,3); snd('crash');
  if(fire&&Math.random()<0.4) setTimeout(function(){ igniteAt(p.x,p.y+1,p.z,2,0.6); },800); changed(); return ok; }
var accT=180;
function accidentTick(dt,lis){ if(!S.accidents||!ai.length) return; accT-=dt; if(accT>0) return; accT=150+Math.random()*180;
  var c=ai.find(function(q){ var d=Math.hypot(q.g.position.x-lis.x,q.g.position.z-lis.z); return d>40&&d<120; }); if(!c) return;
  var pos=c.g.position.clone(); ai.splice(ai.indexOf(c),1); aiWreck(c,true); var c2=ai.find(function(q){ return q.g.position.distanceTo(pos)<20; }); if(c2){ ai.splice(ai.indexOf(c2),1); aiWreck(c2,false); }
  var dx=pos.x-lis.x, dz=pos.z-lis.z, dist=Math.round(Math.hypot(dx,dz)/2); toast('\uD83D\uDEA8 前方約 '+dist+' 公尺發生車禍！派警車封路、救護車救援、拖吊車清場'); siren(); accidentAt=pos; mmAccident=12; }
var accidentAt=null, mmAccident=0;

/* ---- 一鍵交維佈設：依面向在前方佈設施工標誌、漸變段三角錐、縱向錐列、電動旗手、緩撞車、拒馬 ---- */
function autoLayout(){ if(S.mode==='survival'){ toast('一鍵佈設要在沙盒無限建造模式使用'); return; } closeMenu();
  var base=S.walking?hero.pos.clone():cam.target.clone(), th=S.walking?hero.yaw:cam.theta+Math.PI, k=((Math.round(th/(Math.PI/2))%4)+4)%4, D=[Math.round(Math.sin(k*Math.PI/2)),Math.round(Math.cos(k*Math.PI/2))], R=[-D[1],D[0]];
  var placed=0, y0=base.y; pushHist();
  function put(t,s,l,r,c,ex,txt){ var x=base.x+D[0]*s+R[0]*l, z=base.z+D[1]*s+R[1]*l, g=groundAt(x,z,y0+6), y=Math.round(g/PH), dm=dims(DEF[t],r); for(var dy=0;dy<3;dy++){ if(addPiece({t:t,x:Math.round(x-dm[0]/2),y:y+dy,z:Math.round(z-dm[1]/2),r:r,c:c,m:0,ex:ex,txt:txt},true)){ placed++; return; } } }
  var rf=(k+2)%4;
  put('WORKSIGN',6,4,rf,7); put('LBMINI',6,6,rf,3); put('FLAGGER',12,4.5,rf,3);
  for(var i=0;i<8;i++) put('TCONE',16+i*2.5,4-i*0.55,0,6);
  for(var j=0;j<9;j++) put('TCONE',36+j*3,-0.4,0,6);
  put('BARRIER',64,1.5,k%2?1:0,6);
  var t=TPL.g_tmaTruck(), list=t.p.map(function(a){ return {t:a[0],x:a[1],y:a[2],z:a[3],r:a[4]||0,c:a[5]||0,m:a[6]||0,txt:a[7]||undefined,ex:a[8]||undefined}; }), st=stampOf(list);
  for(var q=0;q<k;q++) stampRot(st); var cx=base.x+D[0]*40+R[0]*2.5, cz=base.z+D[1]*40+R[1]*2.5, gy=Math.round(groundAt(cx,cz,y0+6)/PH);
  for(var dy2=0;dy2<4;dy2++){ var sx=Math.round(cx-st.W/2), sz=Math.round(cz-st.D/2); if(stampFits(st,sx,gy+dy2,sz)){ stampPlace(st,sx,gy+dy2,sz); placed+=st.items.length; break; } }
  changed(); toast('\uD83D\uDEA7 已佈設交維：施工標誌→旗手→漸變段 8 支→縱向 9 支→緩撞車→拒馬（共 '+placed+' 件，可復原）'); }
/* ================= v17 機具：拖吊車、混凝土泵浦車、打樁／鑽掘機、聯結車（可連結／分離拖車） ================= */
/* 共用：把一組（可能已旋轉的）零件物件對齊格子、落到地面後放回世界 */
function dropItemsSnap(list){ if(!list.length) return 0; var q=new T.Quaternion();
  var rows=list.map(function(e){ var wp=new V3(); e.obj.updateMatrixWorld(true); e.obj.getWorldPosition(wp); e.obj.getWorldQuaternion(q); _e3.setFromQuaternion(q,'YXZ'); var r=((Math.round(_e3.y/(Math.PI/2))%4)+4)%4, dm=dims(DEF[e.d.t],r);
    return {t:e.d.t,x:Math.round(wp.x-dm[0]/2),y:Math.round(wp.y/PH),z:Math.round(wp.z-dm[1]/2),r:r,c:e.d.c,m:e.d.m,txt:e.d.txt,ex:e.d.ex,on:e.d.on,vhp:e.d.vhp}; });
  list.forEach(function(e){ if(e.obj.parent) e.obj.parent.remove(e.obj); });
  var dy=-6, ok=false; for(;dy<12;dy++){ if(rows.every(function(r){ return fits(r.t,r.x,r.y+dy,r.z,r.r); })){ ok=true; var below=rows.some(function(r){ return !fits(r.t,r.x,r.y+dy-1,r.z,r.r); }); if(below||dy>=11) break; } }
  var n=0; rows.forEach(function(r){ r.y+=ok?dy:0; for(var k=0;k<8;k++){ if(addPiece(r,true)){ n++; return; } r.y++; } }); physDirty=true; changed(); return n; }
function chunkList(ch){ return ch.items.filter(function(it){ return it.obj; }).map(function(it){ return {d:it,obj:it.obj}; }); }

/* ---- 拖吊車：後方托架把車輛前端抬起拖走 ---- */
D('TTOW','拖吊車後斗 6×9（可拖吊）','traffic',6,9,8,function(){ var p=[], L=9, hz=L/2;
  [-1.35,1.35].forEach(function(x){ p.push([bx(0.3,0.4,L,x,0.2,0),2]); }); p.push([bx(5.96,0.25,L-2,0,0.6,1.0),0]);
  [-1,1].forEach(function(s){ p.push([bx(1.4,1.4,4.0,s*2.28,1.4,2.3),0]); for(var i=0;i<2;i++) p.push([bx(0.04,1.1,1.8,s*2.99,1.4,1.2+i*2.1),3]); p.push([bx(0.04,0.16,L-1,s*3.0,0.75,0),4]); });
  p.push([bx(1.4,1.6,1.4,0,1.4,3.6),2]); p.push([cylX(0.5,1.3,14,0,1.6,3.6),3]); p.push([bx(0.5,0.5,6.2,0,1.1,-0.5),2]); p.push([beam([0,1.3,-2.5],[0,0.6,-hz-0.6],0.55,0.45),0]);
  p.push([bx(4.2,0.3,0.6,0,0.45,-hz-0.7),2]); [-1.5,1.5].forEach(function(x){ p.push([bx(0.9,0.5,1.5,x,0.45,-hz-1.3),2]); p.push([bx(0.9,0.12,1.5,x,0.72,-hz-1.3),3]); });
  p.push([beam([0,2.2,3.6],[0,0.8,-hz-0.4],0.04,0.04),3]); p.push([bx(5.8,0.5,0.2,0,1.6,-hz+0.3),2]); [-1,1].forEach(function(s){ p.push([bx(0.6,0.35,0.06,s*2.4,1.6,-hz+0.18),5]); });
  return {parts:p}; },{acc:[ACC.steel,ACC.dark,ACC.chrome,ACC.rw,ACC.redglow],dc:4,core:1,sw:[5],ltype:'tail',towbed:1});
var _tw=new V3();
function towToggle(){ var it=vehItem('TTOW'); if(!it) return; if(veh.towed){ towRelease(); toast('\uD83D\uDD17 放下被拖的車'); return; }
  veh.g.updateMatrixWorld(true); _tw.set(0,0.6,-5.6); it.obj.localToWorld(_tw); var rear=_tw.clone(), best=null;
  pieces.forEach(function(p){ var d=DEF[p.t]; if(!d.seat&&!d.root) return; var dm=dims(d,p.r), cx=p.x+dm[0]/2, cz=p.z+dm[1]/2, dd=Math.hypot(cx-rear.x,cz-rear.z); if(dd<9&&Math.abs(p.y*PH-rear.y)<4&&(!best||dd<best.d)) best={p:p,d:dd}; });
  if(!best){ toast('後方 9 格內沒有可以拖的車輛：倒車靠近事故車再按 \uD83D\uDD17'); snd('err'); return; }
  var ids=connected(best.p.id,true,400); if(!ids){ toast('這台太大了，拖不動'); snd('err'); return; }
  var ch=makeChunk(ids,new V3()); if(!ch) return; var pv=new T.Group(); pv.position.copy(rear); scene.add(pv); pv.attach(ch.o); veh.tg.attach(pv);
  pv.position.y+=0.9; pv.rotation.x-=0.09; veh.towed={ch:ch,pv:pv}; snd('hyd'); collapseNear(rear.x,rear.y,rear.z,6); changed(); toast('\uD83D\uDD17 拖吊中（'+ids.length+' 塊）：開到停車場後按 \uD83D\uDD17 放下');
}
function towRelease(){ var t=veh&&veh.towed; if(!t) return; veh.towed=null; var n=dropItemsSnap(chunkList(t.ch)); if(t.pv.parent) t.pv.parent.remove(t.pv); snd('break'); return n; }

/* ---- 混凝土泵浦車：旋轉台＋三節折疊輸送臂＋垂下的軟管，可以真的澆灌混凝土（約 25 秒後凝固） ---- */
D('TPUMP','混凝土泵浦車上裝 6×9（油壓）','traffic',6,9,8,function(){ var p=[], L=9, hz=L/2, tz=hz-1.6;
  [-1.35,1.35].forEach(function(x){ p.push([bx(0.35,0.5,L-0.2,x,0.25,0),2]); }); p.push([bx(5.6,0.4,L-1,0,0.7,-0.3),2]);
  [-1,1].forEach(function(s){ [tz,-hz+1.0].forEach(function(z){ p.push([bx(1.6,0.5,0.6,s*3.3,0.7,z),0]); p.push([cyl(0.18,0.18,2.2,10,s*3.9,-0.4,z),3]); p.push([cyl(0.35,0.35,0.12,12,s*3.9,-1.5,z),2]); }); });
  p.push([bx(3.4,1.6,2.2,0,1.6,-hz+1.4),0]); var hop=new T.CylinderGeometry(1.3,0.6,1.1,14,1,true); hop.translate(0,2.9,-hz+1.4); p.push([hop,3]); [-0.6,0.6].forEach(function(x){ p.push([cylZ(0.3,4.2,12,x,1.3,-1.0),3]); });
  p.push([bx(5.0,0.12,1.6,0,2.3,-1.0),1]); p.push([beam([2.4,0.7,-hz+0.2],[2.6,2.6,-hz+0.6],0.08,0.08),3]);
  var tur=[[cyl(1.0,1.1,1.6,16,0,1.5,tz),0],[bx(1.6,1.0,1.8,0,2.7,tz),0]];
  var s1=[[bx(0.85,0.9,6.6,0,0,-3.2),0],[cylX(0.45,1.0,12,0,0,0),2],[cylX(0.4,0.95,12,0,0,-6.5),2],[cylZ(0.14,6.2,8,0.55,0.2,-3.2),4]];
  var s2=[[bx(0.7,0.75,6.1,0,0.0,-3.0),0],[cylX(0.35,0.85,12,0,0,-6.0),2],[cylZ(0.12,5.8,8,0.48,0.15,-3.0),4]];
  var s3=[[bx(0.55,0.6,5.6,0,0,-2.8),0],[cylZ(0.12,5.4,8,0.4,0.1,-2.8),4],[cylX(0.28,0.7,10,0,0,-5.5),2]];
  var hs=[[cyl(0.2,0.2,2.6,10,0,-1.3,0),5],[cyl(0.24,0.24,0.2,10,0,-0.05,0),2]];
  return {parts:p,panel:{parts:tur,hinge:[0,0,0],kind:'slew',sub:{parts:s1,hinge:[0,3.1,tz],kind:'boom',sub:{parts:s2,hinge:[0,0.85,-6.5],kind:'boom',sub:{parts:s3,hinge:[0,-0.7,-6.0],kind:'boom',sub:{parts:hs,hinge:[0,0,-5.5],kind:'hose'}}}}}}; },
  {acc:[ACC.steel,ACC.dark,ACC.chrome,SM({color:0x9a9a9a,metalness:0.6,roughness:0.4}),ACC.rubber],dc:7,equip:1,sw:[],ltype:'none',core:1,
   hyd:{chain:[null,[0.06,0.95],[Math.PI,0.2],[Math.PI,0.15],null],slew:1,levelN:5},
   rams:[{a:[0,2.2,1.2],fa:1,b:[0,-0.5,-2.0],fb:2,r:0.24,len:1.6,n:3}]});
var pumpIn={a:0,b:0,c:0,sl:0}, PUMP_LIM=[[0,1.45],[-0.4,Math.PI],[-0.4,Math.PI]], wetCon=[], pourT=0;
function pumpAngles(it){ if(it._arm) return it._arm.slice(); var ex=exOf(it); if(ex.arm) return ex.arm.slice(); var q=it._u!==undefined?it._u:(ex.lift?1:0), h=DEF.TPUMP.hyd.chain; return [1,2,3].map(function(i){ return h[i][0]+(h[i][1]-h[i][0])*q; }); }
function pumpApply(it,a){ it._arm=a; var ex=it.ex||(it.ex={}); ex.arm=a.map(function(q){ return +q.toFixed(3); }); var fr=it.obj.userData.frames; for(var i=0;i<3;i++) fr[i+2].rotation.x=a[i]; fr[5].rotation.x=-(a[0]+a[1]+a[2]); fr[1].rotation.y=ex.slew||0; updRams(it.obj); it.obj.userData._q=NaN; }
function pumpUpdate(dt){ var it=vehItem('TPUMP'); if(!it) return; var ex=it.ex||(it.ex={});
  var a=pumpIn.a+((keys.KeyU?1:0)-(keys.KeyJ?1:0)), b=pumpIn.b+((keys.KeyI?1:0)-(keys.KeyK?1:0)), c=pumpIn.c+((keys.KeyO?1:0)-(keys.KeyP?1:0)), sl=pumpIn.sl+((keys.KeyN?1:0)-(keys.KeyM?1:0));
  if(a||b||c||sl){ var ang=pumpAngles(it); ang[0]=Math.max(PUMP_LIM[0][0],Math.min(PUMP_LIM[0][1],ang[0]+a*dt*0.45)); ang[1]=Math.max(PUMP_LIM[1][0],Math.min(PUMP_LIM[1][1],ang[1]-b*dt*0.8)); ang[2]=Math.max(PUMP_LIM[2][0],Math.min(PUMP_LIM[2][1],ang[2]-c*dt*0.8)); if(sl) ex.slew=(ex.slew||0)+sl*dt*0.6; pumpApply(it,ang); hydSndT-=dt; if(hydSndT<=0){ hydSndT=0.3; snd('hyd'); } }
  if(ex.pour){ pourT-=dt; var fr=it.obj.userData.frames; veh.g.updateMatrixWorld(true); _tw.set(0,-2.7,0); fr[5].localToWorld(_tw); if(Math.random()<dt*14) puff(_tw.x,_tw.y,_tw.z,0x9a9a96,0.25,0.8);
    if(pourT<=0){ pourT=0.18; pourAt(_tw.x,_tw.y,_tw.z); } }
}
function pourAt(x,y,z){ var vx=Math.floor(x/VS), vz=Math.floor(z/VS), top=-1, vy0=Math.floor(y/VH);
  for(var vy=vy0;vy>=Math.max(0,vy0-14);vy--){ if(getVoxel(vx,vy,vz)){ top=vy; break; } } if(top<0||top>=vy0) return;
  var best=[vx,vz,top]; for(var dx=-1;dx<=1;dx++) for(var dz=-1;dz<=1;dz++){ if(!dx&&!dz) continue; var h=-1; for(var y2=top+1;y2>=top-3;y2--){ if(getVoxel(vx+dx,y2,vz+dz)){ h=y2; break; } } if(h>=0&&h<best[2]&&Math.random()<0.7) best=[vx+dx,vz+dz,h]; }
  if(best[2]+1>=vy0) return; setVoxel(best[0],best[2]+1,best[1],42); flushUrgent(); wetCon.push({v:[best[0],best[2]+1,best[1]],t:25}); if(Math.random()<0.3) snd('dig'); }
function cureUpdate(dt){ for(var i=wetCon.length-1;i>=0;i--){ var w=wetCon[i]; w.t-=dt; if(w.t<=0){ if(getVoxel(w.v[0],w.v[1],w.v[2])===42){ setVoxel(w.v[0],w.v[1],w.v[2],43); flushUrgent(); } wetCon.splice(i,1); } } }

/* ---- 打樁／鑽掘機（裝在履帶底盤上）：立柱、上下移動的重錘；打樁會把混凝土樁打進地裡，鑽孔會挖出深孔 ---- */
D('TPILE','打樁／鑽掘機上部（可駕駛）','vehicle',6,6,16,function(){ var p=[];
  p.push([cyl(1.8,1.8,0.3,24,0,0.15,0),2]); p.push([bx(5.6,1.0,5.6,0,0.8,-0.2),0]); p.push([bx(5.6,1.6,1.2,0,1.9,-2.4),0]);
  p.push([bx(2.6,1.2,2.8,-1.4,1.9,-0.6),0]); p.push([cyl(0.1,0.1,1.2,8,-2.2,3.0,-1.2),3]);
  p.push([bx(2.4,0.7,3.0,1.6,1.6,0.6),0]); p.push([bx(2.4,3.6,0.12,1.6,3.6,-0.9),0]); p.push([bx(2.5,0.2,3.1,1.6,5.5,0.6),0]); p.push([bx(2.2,3.3,0.06,1.6,3.6,2.1),1]); p.push([bx(0.06,3.3,2.9,2.8,3.6,0.6),1]); p.push([bx(0.06,3.3,2.9,0.4,3.6,0.6),1]);
  p.push([bx(1.3,0.35,1.1,1.6,2.25,0.1),4]); p.push([bx(1.3,1.6,0.25,1.6,3.0,-0.5),4]);
  p.push([bx(0.8,0.8,0.8,-0.6,1.7,2.6),0]); p.push([bx(0.7,18.5,0.7,-0.6,9.0,4.6),0]); [-1,1].forEach(function(s){ p.push([bx(0.12,18.5,0.12,-0.6+s*0.35,9.0,4.25),2]); }); p.push([beam([-0.6,1.8,1.0],[-0.6,10,4.3],0.3,0.3),2]); p.push([bx(1.4,0.6,1.0,-0.6,18.4,4.6),2]); p.push([cylX(0.3,0.9,10,-0.6,18.8,4.6),3]);
  p.push([beam([-0.6,18.8,4.9],[-0.6,15,5.2],0.04,0.04),3]);
  var hm=[[bx(1.2,2.4,1.2,0,0,0),2],[bx(1.3,0.3,1.3,0,1.3,0),5],[cyl(0.15,0.15,1.6,8,0,-2.0,0),3],[cyl(0.5,0.5,0.4,12,0,-2.9,0),6]];
  hm.forEach(function(e){ e[0].translate(0,12,0); }); return {parts:p,panel:{parts:hm,hinge:[-0.6,0,5.25],kind:'hammer'}}; },{acc:[ACC.glass,ACC.dark,ACC.steel,ACC.fab,ACC.amber,SM({color:0x6a6a6a,metalness:0.6})],dc:7,seat:1,seatPos:[1.6,0.95,0.1],engine:'land',core:1,equip:1});
var pileJob=null;
function pileStart(mode){ var it=vehItem('TPILE'); if(!it||pileJob) return; if(Math.abs(veh.speed)>0.5){ toast('先停車再作業'); return; } pileJob={it:it,mode:mode,t:0,dur:mode==='drill'?4:3.6,hits:0}; toast(mode==='drill'?'\uD83C\uDF00 鑽孔中…':'\uD83D\uDD28 打樁中…'); }
function pileUpdate(dt){ var j=pileJob; if(!j) return; if(!veh||veh.items.indexOf(j.it)<0){ pileJob=null; return; } j.t+=dt; var pv=j.it.obj.userData.pivot;
  if(j.mode==='pile'){ var ph=(j.t*1.6)%1; pv.position.y=(ph<0.75?ph/0.75*4:4*(1-(ph-0.75)/0.25)); if(ph>0.97&&j.last<0.97){ snd('crash'); veh.shake=0.35; boomSnd(0.4); } j.last=ph; }
  else { pv.position.y=-Math.min(1,j.t/j.dur)*6; pv.rotation.y+=dt*9; if(Math.random()<dt*10) snd('dig'); }
  if(j.t>=j.dur){ pileJob=null; pv.position.y=0; pv.rotation.y=0; veh.g.updateMatrixWorld(true); _tw.set(-0.6,-2.0,5.25); j.it.obj.localToWorld(_tw); var vx=Math.floor(_tw.x/VS), vz=Math.floor(_tw.z/VS), top=-1, vy0=Math.floor((veh.pos.y+0.5)/VH);
    for(var vy=vy0;vy>=Math.max(1,vy0-8);vy--){ if(getVoxel(vx,vy,vz)){ top=vy; break; } } if(top<0){ toast('下方沒有地面'); return; }
    if(j.mode==='pile'){ for(var k=0;k<5&&top-k>0;k++) setVoxel(vx,top-k,vz,43); setVoxel(vx,top+1,vz,43); toast('\uD83D\uDD28 打入一支混凝土基樁（深 5 格）'); }
    else { var spoil=[]; for(var k2=0;k2<5&&top-k2>0;k2++){ var t=getVoxel(vx,top-k2,vz); if(t&&t!==BEDROCK){ spoil.push(t); setVoxel(vx,top-k2,vz,0); } } spoil.forEach(function(t,i){ blockBody(t,_tw.x+2.5,_tw.y+3+i*0.5,_tw.z+(Math.random()-.5)*2,new V3(2,1,0)); }); toast('\uD83C\uDF00 鑽出深 '+spoil.length+' 格的孔，挖出的土堆在旁邊'); }
    flushUrgent(); changed(); }
}

/* ---- 聯結車：牽引車第五輪＋低床拖車（可載挖土機），連結後拖車會依物理軌跡跟著轉彎 ---- */
D('TFIFTH','第五輪聯結盤 6×3','vehicle',6,3,1,function(){ var p=[[bx(5.8,0.15,2.8,0,0.08,0),2],[cyl(1.1,1.1,0.22,20,0,0.26,0.3),1],[bx(0.6,0.24,1.0,0,0.27,-0.6),1],[bx(5.8,0.3,0.3,0,0.2,-1.3),0]]; return {parts:p}; },{acc:[ACC.dark,ACC.steel],dc:3,core:1});
D('TTRAILER','低床拖車 6×22（可載重機）','vehicle',6,22,11,function(){ var p=[], sp=[], hz=11;
  p.push([bx(5.9,0.5,15,0,0.9,-3.5),0]); p.push([bx(5.9,0.1,15,0,1.2,-3.5),1]); [-1,1].forEach(function(s){ p.push([bx(0.2,0.5,15,s*2.9,0.9,-3.5),2]); p.push([bx(0.04,0.16,14.5,s*3.01,0.9,-3.5),4]); });
  p.push([beam([0,1.0,3.9],[0,3.6,6.2],3.2,0.9),0]); p.push([bx(3.2,0.8,5.0,0,3.95,8.4),0]); p.push([bx(5.9,0.5,1.2,0,3.7,6.5),0]); p.push([cyl(0.12,0.12,0.25,8,0,3.45,9.5),3]);
  [-1,1].forEach(function(s){ p.push([bx(0.25,2.8,0.25,s*1.3,2.1,6.6),3]); p.push([bx(0.6,0.12,0.6,s*1.3,0.65,6.6),3]); });
  [-1,1].forEach(function(s){ p.push([bx(1.9,0.15,1.8,s*1.6,1.9,-11.8),2]); }); p.push([bx(5.9,0.5,0.25,0,0.9,-hz+0.15),2]); [-1,1].forEach(function(s){ p.push([bx(0.8,0.3,0.06,s*2.2,0.9,-hz+0.02),5]); });
  [-9.2,-7.8,-6.4].forEach(function(z){ p.push([cylX(0.12,4.0,8,0,0.6,z),3]); [-1,1].forEach(function(s){ sp.push({parts:truckWheelS(s*2.45,0.6,z,0.6,0.42,true,s),c:[s*2.45,0.6,z],axis:'x',kind:'wheel',steer:false}); }); });
  return {parts:p,spins:sp}; },{acc:[ACC.steel,SM({color:0x8a6a44,roughness:0.9}),ACC.dark,ACC.rw,ACC.redglow],dc:2,root:true,core:1,sw:[5],ltype:'tail',
   occ:function(lx,ly,lz){ return lz<15?ly<3:(lz<17?ly<9:(ly>=8&&ly<11)); }});
function fifthPos(it){ veh.g.updateMatrixWorld(true); _tw.set(0,0.4,0.3); it.obj.localToWorld(_tw); return _tw.clone(); }
function hitchToggle(silent){ var it=vehItem('TFIFTH'); if(!it) return false; if(veh.trailer){ trailerRelease(); toast('\uD83D\uDD13 拖車已分離'); return true; }
  var H=fifthPos(it), best=null;
  pieces.forEach(function(p){ if(p.t!=='TTRAILER') return; var a=p.r*Math.PI/2, dm=dims(DEF.TTRAILER,p.r), cx=p.x+dm[0]/2, cz=p.z+dm[1]/2, kx=cx+Math.sin(a)*9.5, kz=cz+Math.cos(a)*9.5, d=Math.hypot(kx-H.x,kz-H.z); if(d<5&&(!best||d<best.d)) best={p:p,d:d,k:[kx,p.y*PH+3.45,kz],a:[cx-Math.sin(a)*7.8,cz-Math.cos(a)*7.8]}; });
  if(!best){ if(!silent){ toast('第五輪附近沒有拖車：倒車讓聯結盤對準拖車前端的大栓再按 \uD83D\uDD17'); snd('err'); } return false; }
  var ids=connected(best.p.id,false,800); if(!ids){ toast('拖車上的東西太多了'); return false; }
  var ch=makeChunk(ids,new V3()); if(!ch) return false; var pv=new T.Group(); pv.position.set(best.k[0],best.k[1],best.k[2]); scene.add(pv); pv.attach(ch.o);
  var A=new V3(best.a[0],0,best.a[1]), L=Math.hypot(best.k[0]-A.x,best.k[2]-A.z); veh.trailer={ch:ch,pv:pv,A:A,L:L,yaw0:Math.atan2(best.k[0]-A.x,best.k[2]-A.z),yOff:best.k[1]-H.y};
  snd('hyd'); changed(); if(!silent) toast('\uD83D\uDD17 拖車連結完成（'+ids.length+' 塊，含載運的機具）'); return true; }
function trailerUpdate(dt){ var t=veh&&veh.trailer; if(!t) return; var it=vehItem('TFIFTH'); if(!it){ trailerRelease(); return; } var H=fifthPos(it);
  var dx=t.A.x-H.x, dz=t.A.z-H.z, l=Math.hypot(dx,dz)||1; t.A.x=H.x+dx/l*t.L; t.A.z=H.z+dz/l*t.L; var yaw=Math.atan2(H.x-t.A.x,H.z-t.A.z);
  t.pv.position.set(H.x,H.y+t.yOff,H.z); t.pv.rotation.y=yaw-t.yaw0;
  t.ch.items.forEach(function(i){ var sp=i.obj&&i.obj.userData.spins; if(sp) sp.forEach(function(s){ if(s.kind==='wheel') s.m.rotation.x+=veh.speed*dt/0.6; }); });
  var ang=Math.abs(((yaw-(veh.yaw+veh.h0))+Math.PI*3)%(Math.PI*2)-Math.PI); if(ang>1.45&&!t.warn){ t.warn=1; toast('⚠\uFE0F 拖車折角太大（快要折刀）！'); } if(ang<1.2) t.warn=0; }
function trailerRelease(){ var t=veh&&veh.trailer; if(!t) return; veh.trailer=null; dropItemsSnap(chunkList(t.ch)); if(t.pv.parent) t.pv.parent.remove(t.pv); snd('hyd'); }

/* ---- 作業面板與每格更新 ---- */
function mach2Hud(B,H){ var h;
  if(vehItem('TTOW')) B(veh.towed?'\uD83D\uDD17 放下':'\uD83D\uDD17 拖吊','拖吊後方車輛 (Z)',function(){ towToggle(); workHud(); },null,'w2');
  var pu=vehItem('TPUMP'); if(pu){ var e=pu.ex||(pu.ex={}); B(e.pour?'\uD83D\uDCA7 停止澆灌':'\uD83D\uDCA7 澆灌混凝土','開／關澆灌 (Z)',function(){ e.pour=!e.pour; workHud(); },null,'w2');
    h=H(pumpIn,'sl',1); B('⟲ 旋轉','N',h[0],h[1]); h=H(pumpIn,'sl',-1); B('⟳ 旋轉','M',h[0],h[1]); h=H(pumpIn,'a',1); B('第1節⬆','U',h[0],h[1]); h=H(pumpIn,'a',-1); B('第1節⬇','J',h[0],h[1]);
    h=H(pumpIn,'b',1); B('第2節展開','I',h[0],h[1]); h=H(pumpIn,'b',-1); B('第2節收','K',h[0],h[1]); h=H(pumpIn,'c',1); B('第3節展開','O',h[0],h[1]); h=H(pumpIn,'c',-1); B('第3節收','P',h[0],h[1]); }
  if(vehItem('TPILE')){ B('\uD83D\uDD28 打樁','打入混凝土基樁 (Z)',function(){ pileStart('pile'); },null,'w2'); B('\uD83C\uDF00 鑽孔','鑽出深孔 (X)',function(){ pileStart('drill'); }); }
  if(vehItem('TFIFTH')) B(veh.trailer?'\uD83D\uDD13 分離拖車':'\uD83D\uDD17 連結拖車','連結／分離 (Z)',function(){ hitchToggle(); workHud(); },null,'w2');
}
function mach2Key(k){ if(k==='KeyZ'){ if(vehItem('TTOW')){ towToggle(); workHud(); return true; } var pu=vehItem('TPUMP'); if(pu){ pu.ex.pour=!pu.ex.pour; workHud(); return true; } if(vehItem('TPILE')){ pileStart('pile'); return true; } if(vehItem('TFIFTH')){ hitchToggle(); workHud(); return true; } }
  if(k==='KeyX'&&vehItem('TPILE')){ pileStart('drill'); return true; } return false; }
function mach2Update(dt){ cureUpdate(dt); if(!veh) return; pumpUpdate(dt); pileUpdate(dt); trailerUpdate(dt); }
function mach2Reset(){ if(veh){ if(veh.towed) towRelease(); if(veh.trailer) trailerRelease(); } pileJob=null; for(var k in pumpIn) pumpIn[k]=0; }
/* ================= v17 天氣、夜間反光、拍照錄影、我的作品、換車、任務模式 ================= */
/* ---- 颱風吹倒的樹 ---- */
D('FALLTREE','倒下的樹 2×9','nature',2,9,4,function(){ var g=new T.CylinderGeometry(0.45,0.6,7.0,10); g.rotateX(Math.PI/2); g.translate(0,0.6,-0.8); return {parts:[[g,1],[dode(2.0,0.2,1.4,3.4),0],[dode(1.4,-0.6,1.0,2.4),0],[bx(0.9,0.6,0.5,0,0.4,-4.2),1]]}; },{acc:[SM({color:0x6b4a2b,roughness:0.9})],dc:12});
PIECE_ITEM.FALLTREE='b5';
/* ---- 天氣：晴、雨、颱風、霧 ---- */
S.weather='clear'; var WX={clear:['☀\uFE0F 晴天',1,1],rain:['\uD83C\uDF27 下雨',0.62,0.8],storm:['\uD83C\uDF00 颱風',0.42,0.6],fog:['\uD83C\uDF2B 濃霧',0.8,0.3]}, rain=null, wxBase=null, wxT=0, boltT=8, treeT=10, windA=0;
function wxLabel(){ var b=$('[data-act=weather]'); if(b) b.textContent='\uD83C\uDF26 天氣：'+WX[S.weather][0]; }
function setWeather(w){ S.weather=w; S.wet=(w==='rain'||w==='storm'); wxLabel(); if(rain){ rain.visible=S.wet; } toast(WX[w][0]+(S.wet?'：路面濕滑，車子比較難煞車和轉彎':'')); }
function rainInit(){ var N=1400, pos=new Float32Array(N*6); for(var i=0;i<N;i++){ var x=(Math.random()-.5)*90, y=Math.random()*45, z=(Math.random()-.5)*90; pos.set([x,y,z,x,y-1.1,z],i*6); }
  var g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(pos,3)); rain=new T.LineSegments(g,new T.LineBasicMaterial({color:0xb8c8dc,transparent:true,opacity:0.55})); rain.frustumCulled=false; scene.add(rain); }
var _wxC=new T.Color(0x8a9098);
function envUpdate(dt){
  var w=WX[S.weather]||WX.clear, light=w[1], fogK=w[2];
  /* 光線與霧：先還原上一格自己改過的數值，再套用天氣 */
  if(!wxBase||hemi.intensity!==wxBase.h1||sun.intensity!==wxBase.s1) wxBase={h0:hemi.intensity,s0:sun.intensity,b0:scene.background.clone()};
  if(!scene.background.equals(wxBase.b1||new T.Color(-1,-1,-1))) wxBase.b0=scene.background.clone();
  hemi.intensity=wxBase.h0*(0.35+0.65*light); sun.intensity=wxBase.s0*light; scene.background.copy(wxBase.b0).lerp(_wxC,1-light); wxBase.h1=hemi.intensity; wxBase.s1=sun.intensity; wxBase.b1=scene.background.clone();
  chunkMat.roughness=S.wet?0.38:0.78;
  /* 雨 */
  if(S.wet){ if(!rain) rainInit(); rain.visible=true; var storm=S.weather==='storm', pa=rain.geometry.attributes.position, a=pa.array, cp=camera.position, sp=(storm?42:30)*dt, wx=Math.sin(windA)*(storm?14:2)*dt, wz=Math.cos(windA)*(storm?14:2)*dt, sl=storm?0.45:0.05;
    rain.position.set(Math.round(cp.x/10)*10,Math.round(cp.y/10)*10-12,Math.round(cp.z/10)*10);
    for(var i=0;i<a.length;i+=6){ a[i+1]-=sp; a[i+4]-=sp; a[i]+=wx; a[i+3]+=wx; a[i+2]+=wz; a[i+5]+=wz; if(a[i+1]<0){ var x=(Math.random()-.5)*90, y=40+Math.random()*5, z=(Math.random()-.5)*90; a[i]=x; a[i+1]=y; a[i+2]=z; a[i+3]=x-Math.sin(windA)*sl; a[i+4]=y-1.1; a[i+5]=z-Math.cos(windA)*sl; } }
    pa.needsUpdate=true; rain.material.opacity=storm?0.7:0.5;
    if(fires.size&&Math.random()<dt*3){ var arr=[]; fires.forEach(function(f){ arr.push(f); }); var f=arr[Math.floor(Math.random()*arr.length)]; if(f){ fires.delete(f.k); puff(f.x,f.y+0.5,f.z,0xdddddd,0.5,2); } }
    wxT-=dt; if(wxT<=0&&S.sound){ wxT=0.12; try{ var ax=ac(), t0=ax.currentTime, n=ax.createBufferSource(), fl=ax.createBiquadFilter(), g=ax.createGain(); n.buffer=noiseBuf(ax); fl.type='lowpass'; fl.frequency.value=storm?900:2400; g.gain.value=storm?0.05:0.025; n.connect(fl); fl.connect(g); g.connect(ax.destination); n.start(t0,Math.random()*2,0.14); }catch(e){ bkgErr(e,'w_env'); } }
    if(storm){ windA+=dt*0.05; boltT-=dt; if(boltT<=0){ boltT=6+Math.random()*10; var fl2=$('.bkg-flash'); if(fl2){ fl2.style.transition='none'; fl2.style.opacity=0.55; setTimeout(function(){ fl2.style.transition='opacity 0.6s'; fl2.style.opacity=0; },90); } setTimeout(function(){ boomSnd(3.5); shake(0.25,0.8); },700+Math.random()*1200); }
      treeT-=dt; if(treeT<=0){ treeT=8+Math.random()*10; blowTree(); }
      bodies.forEach(function(b){ if(b.kind!=='chunk'&&!b.ground) { b.v.x+=Math.sin(windA)*dt*6; b.v.z+=Math.cos(windA)*dt*6; } }); }
  } else if(rain) rain.visible=false;
  /* 夜間或天候不佳時，反光材質（反光條、斜紋、反光片）在燈光下發亮 */
  var glow=(isNight()||light<0.7)?0.55:0; [ACC.rw,ACC.chev,ACC.chevV,ACC.refR].forEach(function(m){ if(!m) return; if(m.map&&!m.emissiveMap){ m.emissiveMap=m.map; m.emissive=new T.Color(0xffffff); m.needsUpdate=true; } m.emissiveIntensity=glow+(m===ACC.refR?0.3:0); });
  photoUpdate(dt); missionUpdate(dt);
}
function envFog(){ var w=WX[S.weather]||WX.clear; if(w[2]<1&&(camera.position.y>=WATERY||!waterAt(camera.position.x,camera.position.z))){ scene.fog.color.copy(scene.background); scene.fog.far*=w[2]; scene.fog.near*=w[2]; } }
var TREE_P=/^(TREE|PINE|PALM|BIRCH|OAK)/;
function blowTree(){ var lis=S.walking?hero.pos:(veh?veh.pos:cam.target), list=[]; pieces.forEach(function(p){ if(TREE_P.test(p.t)&&Math.hypot(p.x-lis.x,p.z-lis.z)<70) list.push(p); }); if(!list.length) return;
  var p=list[Math.floor(Math.random()*list.length)], o=p.obj, k=((Math.round(windA/(Math.PI/2))%4)+4)%4, t0=0, dm=dims(DEF[p.t],p.r), cx=p.x+dm[0]/2, cz=p.z+dm[1]/2, y=p.y, ax=new V3(Math.cos(windA),0,-Math.sin(windA));
  var id=p.id; fxAdd(new T.Group(),function(f,kk){ if(!pieces.has(id)) return; o.rotation.set(0,0,0); o.rotateOnWorldAxis(ax,kk*kk*Math.PI/2*0.95); if(kk>=1){ removePiece(id,true); var r=k, fd=dims(DEF.FALLTREE,r), fx=Math.round(cx+Math.sin(k*Math.PI/2)*4-fd[0]/2), fz=Math.round(cz+Math.cos(k*Math.PI/2)*4-fd[1]/2);
      for(var dy=0;dy<4;dy++) if(addPiece({t:'FALLTREE',x:fx,y:y+dy,z:fz,r:r,c:12,m:0},true)) break; snd('crash'); shake(0.3,0.4); for(var i=0;i<6;i++) puff(cx+Math.sin(k*Math.PI/2)*5,y*PH+1,cz+Math.cos(k*Math.PI/2)*5,0x6a8a4a,0.6,1.5); changed(); } },1.6);
  toast('\uD83C\uDF00 強風吹倒了一棵樹！可以用推土機或夾子車清除'); }

/* ---- 拍照模式：隱藏介面、慢動作、拍照、錄影 ---- */
var rec=null, recChunks=[];
function photoMode(on){ root.classList.toggle('bkg-photo',on); if(!on){ S.ts=1; var sb=$('.bkg-photobar [data-p=slow]'); if(sb) sb.classList.remove('on'); if(rec) recStop(); } closeMenu(); if(on) toast('\uD83D\uDCF7 拍照模式：拖曳畫面轉視角、雙指或滾輪縮放'); }
function recStart(){ try{ var stream=canvas.captureStream(30), mt=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm','video/mp4'].find(function(m){ return window.MediaRecorder&&MediaRecorder.isTypeSupported(m); }); if(!mt){ toast('這個瀏覽器不支援錄影'); return; }
  rec=new MediaRecorder(stream,{mimeType:mt,videoBitsPerSecond:6e6}); recChunks=[]; rec.ondataavailable=function(e){ if(e.data.size) recChunks.push(e.data); }; rec.onstop=function(){ var b=new Blob(recChunks,{type:mt}); download('積木創作家-'+Date.now()+(mt.indexOf('mp4')>=0?'.mp4':'.webm'),URL.createObjectURL(b)); toast('\uD83C\uDFA5 影片已下載'); };
  rec.start(500); $('.bkg-photobar [data-p=rec]').classList.add('on'); $('.bkg-photobar [data-p=rec]').textContent='⏹ 停止錄影'; toast('\uD83C\uDFA5 開始錄影'); }catch(e){ toast('無法錄影：'+e.message); } }
function recStop(){ if(!rec) return; try{ rec.stop(); }catch(e){ bkgErr(e,'w_env'); } rec=null; var b=$('.bkg-photobar [data-p=rec]'); if(b){ b.classList.remove('on'); b.textContent='\uD83C\uDFA5 錄影'; } }
function photoUpdate(dt){ var b=$('.bkg-photobar .bkg-rect'); if(b) b.style.display=rec?'inline-block':'none'; }
(function(){ var bar=$('.bkg-photobar'); if(!bar) return; bar.addEventListener('click',function(e){ var b=e.target.closest('[data-p]'); if(!b) return; var k=b.getAttribute('data-p');
  if(k==='shot'){ renderer.render(scene,camera); download('積木創作家-'+Date.now()+'.png',canvas.toDataURL('image/png')); var fl=$('.bkg-flash'); fl.style.transition='none'; fl.style.opacity=0.7; setTimeout(function(){ fl.style.transition='opacity .4s'; fl.style.opacity=0; },60); snd('tick'); }
  else if(k==='rec'){ if(rec) recStop(); else recStart(); }
  else if(k==='slow'){ S.ts=S.ts===1?0.25:1; b.classList.toggle('on',S.ts!==1); toast(S.ts!==1?'\uD83D\uDC22 慢動作 1/4':'正常速度'); }
  else if(k==='exit') photoMode(false); }); })();

/* ---- 我的作品：把正在駕駛的車輛存進作品集 ---- */
var MYGAL=[]; try{ MYGAL=JSON.parse(localStorage.getItem(LS+'mygal')||'[]'); }catch(e){ MYGAL=[]; }
function myGalSync(){ var i=GALLERY.findIndex(function(s){ return s[0]==='我的作品'; }); if(i>=0) GALLERY.splice(i,1);
  if(MYGAL.length) GALLERY.unshift(['我的作品',MYGAL.map(function(g){ TPL['u_'+g.id]=function(){ return {p:g.rows,a:[]}; }; delete galThumbs['u_'+g.id]; return ['u_'+g.id,g.n,g.rows.length+' 塊']; })]); }
function saveMyVehicle(){ if(!veh){ toast('要在駕駛中才能存車'); return; } syncVehOrig(); var mx=1e9,my=1e9,mz=1e9; veh.orig.forEach(function(p){ mx=Math.min(mx,p.x); my=Math.min(my,p.y); mz=Math.min(mz,p.z); });
  var rows=veh.orig.map(function(p){ var ex=p.ex?JSON.parse(JSON.stringify(p.ex)):0; if(ex){ delete ex.dent; delete ex.lw; delete ex.gb; delete ex.cargo; } return [p.t,p.x-mx,p.y-my,p.z-mz,p.r,p.c,p.m,p.txt||0,ex||0]; });
  ask('幫這台車取個名字（會出現在作品集「我的作品」）',function(n){ if(n===null||n===undefined) return; n=String(n||'我的車').slice(0,14); var ex=MYGAL.find(function(g){ return g.n===n; }); if(ex){ ex.rows=rows; } else MYGAL.unshift({id:Date.now().toString(36),n:n,rows:rows}); MYGAL=MYGAL.slice(0,30);
    try{ localStorage.setItem(LS+'mygal',JSON.stringify(MYGAL)); }catch(e){ toast('儲存空間不足'); return; } myGalSync(); toast('⭐ 已存成「'+n+'」，可在作品集最上方找到'); },'我的工程車'); }
setTimeout(myGalSync,0);
/* ---- 換車：直接切換到附近另一台車 ---- */
function switchVehicle(){ var from=veh?veh.pos.clone():hero.pos.clone(), list=[]; pieces.forEach(function(p){ if(DEF[p.t].seat) list.push([Math.hypot(p.x-from.x,p.z-from.z),p]); }); list.sort(function(a,b){ return a[0]-b[0]; }); list=list.filter(function(a){ return a[0]<400; });
  if(!list.length){ toast('附近 400 格內沒有其他車輛'); return; } var p=list[0][1], dm=dims(DEF[p.t],p.r); if(veh){ exitVehicle(); if(veh) return; }
  hero.pos.set(p.x+dm[0]/2,p.y*PH,p.z+dm[1]/2); if(!S.walking) setWalking(true); enterVehicle(p.id); if(veh) toast('\uD83D\uDD01 已換到「'+DEF[p.t].n.replace(/（.*）/,'')+'」'); }

/* ---- 任務模式 ---- */
var MISSIONS=[
  {id:'close',n:'\uD83D\uDEA7 封閉車道',d:'在黃框區域內擺好至少 8 支三角錐，並停放一台交維車（工作車斗、LED 看板或防撞墊）。',time:300},
  {id:'dirt',n:'\uD83D\uDE9A 土方運送',d:'把 A 點的土堆運到黃框 B 區，B 區內至少要有 12 塊土（方塊或土堆積木）。',time:600},
  {id:'rescue',n:'\uD83D\uDE91 緊急救援',d:'前方 60 公尺發生事故：開著警笛已開啟的車子到現場，並撲滅所有火焰。',time:180},
  {id:'pave',n:'\uD83D\uDEE3 鋪設道路',d:'把黃框路段 80% 以上鋪成柏油路面（先用鋪路機鋪，再用壓路機壓實）。',time:900},
  {id:'clear',n:'\uD83D\uDE9B 清理事故車',d:'用拖吊車或夾子車，把黃框裡的事故車全部移出去。',time:420}
], MIS=null, misBest={}; try{ misBest=JSON.parse(localStorage.getItem(LS+'mis')||'{}'); }catch(e){ bkgErr(e,'w_env'); }
function openMissions(){ closeMenu(); var box=$('.bkg-misbody'); box.innerHTML=''; var hd=$('.bkg-missions .bkg-invhead b'); if(hd) hd.textContent='\uD83C\uDFAF 任務模式';
  MISSIONS.forEach(function(m){ var b=document.createElement('button'); b.className='bkg-miscard'; var st=misBest[m.id]||0; b.innerHTML='<b>'+m.n+'</b><span>'+m.d+'</span><em>⏱ '+Math.round(m.time/60)+' 分鐘　'+('★★★'.slice(0,st)+'☆☆☆'.slice(0,3-st))+'</em>'; b.addEventListener('click',function(){ $('.bkg-missions').classList.remove('open'); startMission(m); }); box.appendChild(b); });
  $('.bkg-missions').classList.add('open'); }
function misBase(){ var b=S.walking?hero.pos.clone():(veh?veh.pos.clone():cam.target.clone()), th=veh?veh.yaw+veh.h0:(S.walking?hero.yaw:cam.theta+Math.PI), k=((Math.round(th/(Math.PI/2))%4)+4)%4; return {p:b,k:k,D:[Math.round(Math.sin(k*Math.PI/2)),Math.round(Math.cos(k*Math.PI/2))]}; }
function spawnTpl(key,x,z,k,y0){ var t=TPL[key](), list=t.p.map(function(a){ return {t:a[0],x:a[1],y:a[2],z:a[3],r:a[4]||0,c:a[5]||0,m:a[6]||0,txt:a[7]||undefined,ex:a[8]||undefined}; }), st=stampOf(list); for(var q=0;q<(k||0);q++) stampRot(st);
  var sx=Math.round(x-st.W/2), sz=Math.round(z-st.D/2), gy=Math.round(groundAt(x,z,(y0||0)+12)/PH); for(var dy=0;dy<8;dy++){ if(stampFits(st,sx,gy+dy,sz)){ stampPlace(st,sx,gy+dy,sz); return true; } } return false; }
function zoneMesh(z){ var g=new T.Group(), w=z.hw*2, d=z.hd*2, box=new T.BoxGeometry(w,8,d); box.translate(0,4,0); var e=new T.LineSegments(new T.EdgesGeometry(box),new T.LineBasicMaterial({color:0xffd21a})); g.add(e);
  var pl=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({color:0xffd21a,transparent:true,opacity:0.18,depthWrite:false,side:T.DoubleSide})); pl.rotation.x=-Math.PI/2; pl.position.y=0.15; g.add(pl);
  var bm=new T.Mesh(new T.CylinderGeometry(0.3,0.3,40,8,1,true),new T.MeshBasicMaterial({color:0xffe060,transparent:true,opacity:0.45,depthWrite:false})); bm.position.y=20; g.add(bm); g.position.set(z.cx,z.y,z.cz); scene.add(g); return g; }
function mkZone(b,s,l,hw,hd){ var D=b.D, R=[-D[1],D[0]], cx=b.p.x+D[0]*s+R[0]*l, cz=b.p.z+D[1]*s+R[1]*l, sw=D[0]!==0; return {cx:cx,cz:cz,hw:sw?hd:hw,hd:sw?hw:hd,y:groundAt(cx,cz,b.p.y+12)}; }
function inZone(z,x,zz){ return Math.abs(x-z.cx)<=z.hw&&Math.abs(zz-z.cz)<=z.hd; }
function startMission(m){ if(MIS) endMission(false,true); if(JOB) endJob(false,'改做任務模式'); var b=misBase(), D=b.D, R=[-D[1],D[0]], st={m:m,t:m.time,zones:[],meshes:[],chk:0,base:b};
  if(m.id==='close'){ st.zones.push(mkZone(b,28,0,5,15)); }
  if(m.id==='dirt'){ var A=mkZone(b,22,0,3,3), vx=Math.floor(A.cx/VS), vz=Math.floor(A.cz/VS), vy=Math.floor((A.y+0.2)/VH); for(var x=-2;x<2;x++) for(var z=-2;z<2;z++) for(var y=0;y<2;y++) setVoxel(vx+x,vy+y,vz+z,2); flushUrgent();
    st.zones.push(mkZone(b,22,36,7,7)); st.baseV=Math.floor((st.zones[0].y+0.2)/VH); st.meshes.push(zoneMesh(A)); spawnTpl('g_excav',b.p.x+D[0]*10+R[0]*8,b.p.z+D[1]*10+R[1]*8,b.k,b.p.y); spawnTpl('g_dump',b.p.x+D[0]*10+R[0]*20,b.p.z+D[1]*10+R[1]*20,b.k,b.p.y); }
  if(m.id==='rescue'){ var Z=mkZone(b,60,0,8,8); st.zones.push(Z); st.site=new V3(Z.cx,Z.y,Z.cz); [0,1].forEach(function(i){ var fc={g:new T.Group(),ang:b.k*Math.PI/2+i*0.6,body:['SEDAN','SUV'][i],col:[4,15][i]}; fc.g.position.set(Z.cx+R[0]*(i?3:-2),Z.y,Z.cz+R[1]*(i?3:-2)+D[1]*i*3); scene.add(fc.g); aiWreck(fc,false); });
    setTimeout(function(){ igniteAt(Z.cx,Z.y+1,Z.cz,4,0.9); },300); spawnTpl('g_ambulance',b.p.x+R[0]*8,b.p.z+R[1]*8,b.k,b.p.y); }
  if(m.id==='pave'){ st.zones.push(mkZone(b,26,0,3,12)); spawnTpl('g_paver',b.p.x+R[0]*9,b.p.z+R[1]*9,b.k,b.p.y); spawnTpl('g_roller',b.p.x+R[0]*18,b.p.z+R[1]*18,b.k,b.p.y); }
  if(m.id==='clear'){ var Z2=mkZone(b,30,0,6,6); st.zones.push(Z2); var fc2={g:new T.Group(),ang:b.k*Math.PI/2+0.3,body:'SUV',col:2}; fc2.g.position.set(Z2.cx,Z2.y,Z2.cz); scene.add(fc2.g); aiWreck(fc2,false); spawnTpl('g_tow',b.p.x+R[0]*9,b.p.z+R[1]*9,b.k,b.p.y); }
  st.zones.forEach(function(z){ st.meshes.push(zoneMesh(z)); }); MIS=st; $('.bkg-mission').classList.add('show'); misHud(); changed(); toast('\uD83C\uDFAF 任務開始：'+m.n+'。'+m.d); snd('pick'); }
function endMission(ok,silent){ var st=MIS; if(!st) return; MIS=null; st.meshes.forEach(function(g){ scene.remove(g); }); $('.bkg-mission').classList.remove('show'); if(silent) return;
  if(ok){ var r=st.t/st.m.time, stars=r>0.6?3:r>0.3?2:1; misBest[st.m.id]=Math.max(misBest[st.m.id]||0,stars); try{ localStorage.setItem(LS+'mis',JSON.stringify(misBest)); }catch(e){ bkgErr(e,'w_env'); } if(S.mode==='survival') addItem('coin',stars*4); toast('\uD83C\uDFC6 任務完成！'+'★★★'.slice(0,stars)+'☆☆☆'.slice(0,3-stars)+(S.mode==='survival'?'（獲得 '+stars*4+' 金幣）':'')); snd('pick'); buzz(80); }
  else { toast('⌛ 時間到，任務失敗。可以從選單重新挑戰'); snd('err'); } }
function misHud(){ var st=MIS; if(!st) return; var z=st.zones[0], from=S.walking?hero.pos:(veh?veh.pos:cam.target), dist=Math.round(Math.hypot(z.cx-from.x,z.cz-from.z)/2), mm=Math.floor(st.t/60), ss=Math.floor(st.t%60);
  $('.bkg-misname').textContent=st.m.n; $('.bkg-misinfo').textContent='⏱ '+mm+':'+('0'+ss).slice(-2)+'　\uD83D\uDCCD '+dist+' 公尺　'+(st.prog||''); }
function missionUpdate(dt){ var st=MIS; if(!st) return; st.t-=dt; st.chk-=dt; if(st.t<=0){ endMission(false); return; } if(st.chk>0){ return; } st.chk=0.5; var z=st.zones[st.zones.length-1], ok=false, m=st.m.id;
  if(m==='close'){ var cones=0, tma=false; pieces.forEach(function(p){ var d=DEF[p.t], dm=dims(d,p.r), cx=p.x+dm[0]/2, cz=p.z+dm[1]/2; if(!inZone(z,cx,cz)) return; if(p.t==='TCONE') cones++; if(/TMABODY|TMA6|TLED6|TMA$|ARROWBOARD|LEDBOARD/.test(p.t)) tma=true; }); st.prog='三角錐 '+cones+'/8　交維車 '+(tma?'✔':'✘'); ok=cones>=8&&tma; }
  if(m==='dirt'){ var n=0, vx0=Math.floor((z.cx-z.hw)/VS), vx1=Math.floor((z.cx+z.hw)/VS), vz0=Math.floor((z.cz-z.hd)/VS), vz1=Math.floor((z.cz+z.hd)/VS); for(var vx=vx0;vx<=vx1;vx++) for(var vz=vz0;vz<=vz1;vz++) for(var vy=st.baseV;vy<st.baseV+8;vy++){ var t=getVoxel(vx,vy,vz); if(t===2||t===1||t===3||t===4) n++; }
    pieces.forEach(function(p){ if(p.t==='DIRTPILE'&&inZone(z,p.x+1,p.z+1)) n++; }); st.prog='土 '+n+'/12'; ok=n>=12; }
  if(m==='rescue'){ var near=veh&&veh.siren&&Math.hypot(veh.pos.x-st.site.x,veh.pos.z-st.site.z)<14, fl=0; fires.forEach(function(f){ if(Math.hypot(f.x-st.site.x,f.z-st.site.z)<16) fl++; }); st.prog='警笛到場 '+(near||st.arrived?'✔':'✘')+'　火 '+fl; if(near) st.arrived=true; ok=st.arrived&&fl===0; }
  if(m==='pave'){ var tot=0, good=0, vx2=Math.floor((z.cx-z.hw+0.5)/VS), vx3=Math.floor((z.cx+z.hw-0.5)/VS), vz2=Math.floor((z.cz-z.hd+0.5)/VS), vz3=Math.floor((z.cz+z.hd-0.5)/VS); for(var a=vx2;a<=vx3;a++) for(var c=vz2;c<=vz3;c++){ var g=groundAt(a*VS+1,c*VS+1,z.y+6), t2=getVoxel(a,Math.floor((g-0.2)/VH),c); tot++; if(t2===39||t2===41) good++; } st.prog='柏油路面 '+Math.round(good/Math.max(1,tot)*100)+'%'; ok=good/Math.max(1,tot)>=0.8; }
  if(m==='clear'){ var left=0; pieces.forEach(function(p){ if(p.ex&&p.ex.mw){ var dm2=dims(DEF[p.t],p.r); if(inZone(z,p.x+dm2[0]/2,p.z+dm2[1]/2)) left++; } }); if(veh&&veh.towed) left=Math.max(0,left); st.prog='剩下 '+left+' 件殘骸'; ok=left===0&&!(veh&&(veh.towed||work.grab)&&inZone(z,veh.pos.x,veh.pos.z)); }
  misHud(); if(ok) endMission(true); }
$('.bkg-misabort')&&$('.bkg-misabort').addEventListener('click',function(){ ask('要放棄目前的任務嗎？',function(){ endMission(false,true); toast('已放棄任務'); }); });
$('.bkg-misclose')&&$('.bkg-misclose').addEventListener('click',function(){ $('.bkg-missions').classList.remove('open'); });
(function(){ var sv=$('.bkg-savecar'); if(sv) sv.addEventListener('click',function(e){ e.stopPropagation(); saveMyVehicle(); }); var sw=$('.bkg-switch'); if(sw) sw.addEventListener('click',function(e){ e.stopPropagation(); switchVehicle(); }); })();

/* ================= 城市：無限地圖中自動生成的城市（棋盤街道、紅綠燈、高樓、公園、停車場） ================= */
var TP=24, TR=7, TCS=560, TBL=28, townCache=new Map(), townDone=new Set();
/* ---- 群系特色城市：依城市中心所在的群系決定材質、屋頂、窗戶與公園樹種 ---- */
var CITY_STY={grass:'草原城',snow:'雪城',desert:'沙城',mountain:'山城',swamp:'沼澤城',harbor:'海港城'};
var STYMAT={grass:[[43,44,'full'],[26,44,'full'],[17,45,'alt'],[36,45,'pair'],[16,46,'pair']],
  snow:[[14,46,'full'],[22,46,'full'],[16,45,'alt'],[35,46,'pair'],[14,44,'pair']],
  desert:[[36,13,'full'],[4,13,'full'],[16,45,'alt'],[36,46,'pair'],[16,13,'pair']],
  mountain:[[35,46,'full'],[3,45,'full'],[16,45,'alt'],[35,46,'pair'],[3,46,'pair']],
  swamp:[[7,13,'full'],[5,13,'full'],[7,45,'alt'],[7,46,'pair'],[59,13,'pair']],
  harbor:[[17,44,'full'],[43,44,'full'],[17,45,'alt'],[43,45,'pair'],[17,46,'pair']]};
var STYROOF={grass:26,snow:14,desert:36,mountain:35,swamp:7,harbor:43};
var STYTREE={grass:{trunk:5,leaf:6,cap:6,path:48,pool:22},snow:{trunk:5,leaf:6,cap:14,path:48,pool:22},desert:{trunk:5,leaf:6,cap:6,path:4,pool:73},mountain:{trunk:5,leaf:6,cap:6,path:48,pool:22},swamp:{trunk:5,leaf:62,cap:62,path:59,pool:73},harbor:{trunk:5,leaf:6,cap:6,path:48,pool:73}};
var TCURSTY='grass';
function cityStyle(bi){ return bi==='snow'?'snow':bi==='desert'?'desert':bi==='mountain'?'mountain':bi==='swamp'?'swamp':(bi==='ocean'||bi==='beach')?'harbor':'grass'; }
var TN1=['新','東','西','南','北','雲','海','青','安','和','平','華','光','明','興','嘉','永','長','金','綠','晴','星','松','樂'], TN2=['陽','港','原','川','湖','峰','林','灣','岡','田','崗','瀾','屯','溪','州','濱'];
var _colInfo0=colInfo;
function townCell(i,j){ var k=S.seed+':'+i+','+j; if(townCache.has(k)) return townCache.get(k); var c=null, s=S.seed+77;
  if((i===0&&j===0)||h32(i,j,5,s)<0.5){
    var N=(i===0&&j===0)?6:(h32(i,j,6,s)<0.45?4:6), SZ=N*TP+TR, jit=TCS/2-SZ/2-TBL-6, cx, cz;
    if(i===0&&j===0){ cx=170; cz=0; } else { cx=Math.round(i*TCS+(h32(i,j,7,s)-0.5)*2*jit); cz=Math.round(j*TCS+(h32(i,j,8,s)-0.5)*2*jit); }
    var hs=[]; for(var a=-1;a<=1;a++) for(var b=-1;b<=1;b++) hs.push(_colInfo0(cx+a*SZ*0.35,cz+b*SZ*0.35).h); hs.sort(function(p,q){ return p-q; });
    var h=Math.max(SEA+2,Math.min(22,hs[4]));
    var nm=TN1[Math.floor(h32(i,j,9,s)*TN1.length)]+TN2[Math.floor(h32(i,j,10,s)*TN2.length)]+'市';
    c={i:i,j:j,N:N,SZ:SZ,x0:Math.round(cx-SZ/2),z0:Math.round(cz-SZ/2),cx:cx,cz:cz,h:h,name:nm,biome:_colInfo0(cx,cz).biome};
    c.style=cityStyle(c.biome);
  }
  townCache.set(k,c); return c; }
function townAt(wx,wz){ var i=Math.floor((wx+TCS/2)/TCS), j=Math.floor((wz+TCS/2)/TCS), c=townCell(i,j); if(!c) return null;
  var a=wx-c.x0, b=wz-c.z0, d=Math.max(-a,a-(c.SZ-1),-b,b-(c.SZ-1),0); if(d>TBL) return null; return {c:c,a:a,b:b,d:d}; }
colInfo=function(wx,wz){ var r=_colInfo0(wx,wz), t=townAt(wx,wz); if(!t) return r;
  if(t.d===0) return {h:t.c.h,biome:'city',forest:false};
  var f=sm(t.d/TBL); return {h:Math.round(t.c.h+(r.h-t.c.h)*f),biome:r.biome,forest:r.forest&&t.d>10}; };
/* ---- 街廓規劃 ---- */
function townRnd(c,bi,bj,k){ return h32(bi+c.i*97,bj+c.j*89,k,S.seed+91); }
function townBlock(c,bi,bj){ var key='b'+bi+','+bj; c.bl=c.bl||{}; if(c.bl[key]) return c.bl[key];
  var mid=(c.N-1)/2, dc=Math.max(Math.abs(bi-mid),Math.abs(bj-mid)), r=townRnd(c,bi,bj,1), B={kind:'bld',bs:[]};
  if(r<0.13) B.kind='park'; else if(r<0.21&&dc>1) B.kind='park2'; else if(r<0.3&&dc>0.5) B.kind='lot';
  else { var r2=townRnd(c,bi,bj,2), lay=(dc<1&&r2<0.75)?'one':r2<0.35?'one':r2<0.62?'two':'four', fps=[];
    if(lay==='one') fps.push([1,1,12,12]); else if(lay==='two'){ if(townRnd(c,bi,bj,3)<0.5){ fps.push([0,0,6,13]); fps.push([7,0,13,13]); } else { fps.push([0,0,13,6]); fps.push([0,7,13,13]); } }
    else { fps.push([0,0,6,6]); fps.push([7,0,13,6]); fps.push([0,7,6,13]); fps.push([7,7,13,13]); }
    var maxF=Math.floor((WH-3-c.h)/3);
    fps.forEach(function(fp,k){ var q=townRnd(c,bi,bj,10+k), st=Math.floor(townRnd(c,bi,bj,20+k)*5), fl;
      var cen=1-dc/(c.N/2+0.5);
      if(lay==='one') fl=Math.round(3+(maxF-3)*(0.35+0.65*q)*(0.45+0.55*cen)); else if(lay==='two') fl=2+Math.round(q*Math.max(1,maxF*0.55*(0.4+0.6*cen)-2)); else fl=2+Math.round(q*2);
      fl=Math.max(2,Math.min(maxF,fl));
      var mats=STYMAT[c.style||'grass'], m=mats[st];
      if(lay==='four'&&st<2) m=mats[2+Math.floor(q*3)];
      B.bs.push({x0:fp[0],z0:fp[1],x1:fp[2],z1:fp[3],hb:fl*3,wall:m[0],win:m[1],pat:m[2],roofM:STYROOF[c.style||'grass'],shop:lay!=='one'||townRnd(c,bi,bj,30+k)<0.5,aw:[30,31,32,33][Math.floor(townRnd(c,bi,bj,40+k)*4)],outer:lay==='one',lay:lay,roof:townRnd(c,bi,bj,50+k)}); });
  }
  c.bl[key]=B; return B; }
function townWin(b,wx,y,wz){ if(b.win===44){ return ((wx*7+y*13+wz*5)%7)<2?46:44; } if(b.win===45) return ((wx*3+y*11+wz*7)%5)===0?46:45; return b.win; }
/* 一個柱位（垂直一列）在 y=h+1… 的內容 */
function townBuildCol(d,base,h,b,iu,iv,wx,wz){
  var ex=iu===b.x0||iu===b.x1-1, ez=iv===b.z0||iv===b.z1-1, edge=ex||ez, corner=ex&&ez, top=Math.min(WH-1,h+b.hb+1);
  var len=ex?(b.z1-b.z0):(b.x1-b.x0), k=ex?(iv-b.z0):(iu-b.x0), mid=Math.floor(len/2);
  var outerSide=(iu===b.x0&&(b.outer||b.x0===0))||(iu===b.x1-1&&(b.outer||b.x1===13))||(iv===b.z0&&(b.outer||b.z0===0))||(iv===b.z1-1&&(b.outer||b.z1===13));
  var door=edge&&!corner&&outerSide&&k===mid;
  var dec=(b.shop&&!edge)?shopDecor(b,iu,iv):null; d[base+h]=dec?((iu+iv)%2?35:20):43;
  for(var y=1;y+h<=top;y++){ var t=0, Y=h+y;
    if(y===b.hb+1){ t=edge?b.wall:0; if(!edge&&b.roof<0.5&&b.hb>=9&&Math.abs(iu-(b.x0+b.x1-1)/2)<1&&Math.abs(iv-(b.z0+b.z1-1)/2)<1) t=b.roofM||26; }
    else if(y===b.hb) t=b.wall;
    else if(!edge){ t=(y===3&&b.shop)?(dec&&dec.lamp?49:b.wall):(dec&&y===1?dec.t:(dec&&y===2?dec.t2:0)); }
    else if(corner) t=b.wall;
    else if(y<=2){ t=door?0:(b.shop?13:townWin(b,wx,Y,wz)); }
    else if(y===3&&b.shop) t=b.aw;
    else if(y%3===0) t=b.pat==='full'&&b.wall===26?46:b.wall;
    else { var w=b.pat==='full'||(b.pat==='alt'&&k%2===1)||(b.pat==='pair'&&k%3!==0); t=w?townWin(b,wx,Y,wz):b.wall; }
    d[base+Y]=t; }
  if(b.roof>=0.5&&b.roof<0.62&&b.hb>=12&&Math.abs(iu-(b.x0+b.x1-1)/2)<0.6&&Math.abs(iv-(b.z0+b.z1-1)/2)<0.6){ for(var a2=2;a2<=5&&h+b.hb+a2<WH;a2++) d[base+h+b.hb+a2]=a2===5?49:26; }
}
var TREES4=[[2,2],[2,10],[10,2],[10,10]];
function townParkCol(d,base,h,iu,iv,fountain){
  var T=STYTREE[TCURSTY]||STYTREE.grass, path=(iu===6||iv===6); d[base+h]=path?T.path:1;
  if(fountain){ var dx=iu-6, dz=iv-6, r2=dx*dx+dz*dz; if(r2<=8){ d[base+h]=16; if(r2>=5) d[base+h+1]=16; else if(r2>=1) d[base+h+1]=T.pool; else { d[base+h+1]=16; d[base+h+2]=16; d[base+h+3]=28; } } }
  TREES4.forEach(function(tp){ var dx=iu-tp[0], dz=iv-tp[1], r2=dx*dx+dz*dz;
    if(r2===0){ for(var y=1;y<=4;y++) d[base+h+y]=T.trunk; d[base+h+6]=T.cap; }
    if(r2<=5&&!(dx===0&&dz===0)){ d[base+h+4]=T.leaf; d[base+h+5]=T.leaf; if(r2<=2) d[base+h+6]=T.leaf; } else if(r2===0){ d[base+h+5]=T.leaf; } });
  if(!path&&!fountain&&(iu===1||iu===11)&&(iv===4||iv===8)) d[base+h+1]=7;
}
function townFill(d,cx,cz){
  var ox=cx*CH, oz=cz*CH, t0=townAt(ox+8,oz+8); if(!t0||t0.d>TBL) { var any=false; [[0,0],[15,0],[0,15],[15,15]].forEach(function(o){ if(townAt(ox+o[0],oz+o[1])) any=true; }); if(!any) return; }
  for(var lx=0;lx<CH;lx++) for(var lz=0;lz<CH;lz++){ var wx=ox+lx, wz=oz+lz, t=townAt(wx,wz); if(!t||t.d>0) continue;
    var c=t.c, h=c.h, base=(lx*CH+lz)*WH, a=t.a, b=t.b, pa=a%TP, pb=b%TP, rA=pa<TR, rB=pb<TR; TCURSTY=c.style||'grass';
    for(var y=h+1;y<WH;y++) d[base+y]=0; d[base+h-1]=40;
    if(rA||rB){ var top=39;
      if(rA&&!rB){ if((pb<9||pb>=TP-2)&&b>TR) top=(pa%2===0)?47:39; else if(pa===3&&(b%4)<2) top=41; }
      else if(rB&&!rA){ if((pa<9||pa>=TP-2)&&a>TR) top=(pb%2===0)?47:39; else if(pb===3&&(a%4)<2) top=41; }
      d[base+h]=top; continue; }
    var bi=Math.floor(a/TP), bj=Math.floor(b/TP), u=pa-TR, v=pb-TR;
    if(u<2||u>=15||v<2||v>=15){ d[base+h]=48;
      if(((u===0||u===16)&&v===8)||((v===0||v===16)&&u===8)){ d[base+h+1]=26; d[base+h+2]=26; d[base+h+3]=49; }
      continue; }
    var iu=u-2, iv=v-2, B=townBlock(c,bi,bj);
    if(B.kind==='park'||B.kind==='park2'){ townParkCol(d,base,h,iu,iv,B.kind==='park'); continue; }
    if(B.kind==='lot'){ var row=iv<4||iv>=9; d[base+h]=(row&&iu%3===2)?31:43; if(iv===4||iv===8) d[base+h]=(iu%2)?31:43; continue; }
    var hit=null; for(var q=0;q<B.bs.length;q++){ var bb=B.bs[q]; if(iu>=bb.x0&&iu<bb.x1&&iv>=bb.z0&&iv<bb.z1){ hit=bb; break; } }
    if(!hit){ d[base+h]=48; if(B.bs[0]&&B.bs[0].lay==='one'&&(iu===0||iu===12)&&(iv===0||iv===12)){ d[base+h+1]=1; d[base+h+2]=6; } continue; }
    townBuildCol(d,base,h,hit,iu,iv,wx,wz);
  }
}
/* ---- 路口紅綠燈、停車場車輛（區塊第一次載入時放置成真正的積木，可移動／撞毀） ---- */
function townSpawn(ch){ var ox=ch.cx*CH, oz=ch.cz*CH, c=null;
  [[0,0],[15,0],[0,15],[15,15],[8,8]].forEach(function(o){ var t=townAt(ox+o[0],oz+o[1]); if(t&&t.d===0) c=t.c; }); if(!c) return;
  var Y=Math.round((c.h+1)*VH/PH);
  for(var ia=1;ia<c.N;ia++) for(var ib=1;ib<c.N;ib++){ if((ia+ib)%2) continue; var va=c.x0+ia*TP, vb=c.z0+ib*TP; if(va<ox||va>=ox+CH||vb<oz||vb>=oz+CH) continue;
    var id='L'+c.i+','+c.j+','+ia+','+ib; if(townDone.has(id)) continue; townDone.add(id);
    var X0=va*VS, Z0=vb*VS, W=TR*VS;
    [[X0-1,Z0-1,2],[X0+W,Z0+W,0],[X0-1,Z0+W,3],[X0+W,Z0-1,1]].forEach(function(q){ if(fits('TLIGHT',q[0],Y,q[1],q[2])) addPiece({t:'TLIGHT',x:q[0],y:Y,z:q[1],r:q[2],c:15,m:0},true); }); }
  for(var bi=0;bi<c.N;bi++) for(var bj=0;bj<c.N;bj++){ var B=townBlock(c,bi,bj); if(B.kind!=='lot') continue; var la=c.x0+bi*TP+TR+2, lb=c.z0+bj*TP+TR+2;
    if(la<ox||la>=ox+CH||lb<oz||lb>=oz+CH) continue; var id2='P'+c.i+','+c.j+','+bi+','+bj; if(townDone.has(id2)) continue; townDone.add(id2);
    for(var s=0;s<8;s++){ if(townRnd(c,bi,bj,60+s)>0.5) continue; var iu=(s%4)*3, row=s<4?0:9, x=(la+iu)*VS, z=(lb+row)*VS, r=s<4?0:2, body=['SEDAN','SUV','VAN','PICKUP'][Math.floor(townRnd(c,bi,bj,70+s)*4)], col=[0,1,2,3,4,15,16,12,6,7][Math.floor(townRnd(c,bi,bj,80+s)*10)];
      if(DEF[body]&&fits('CAR',x,Y,z,r)&&fits(body,x,Y+3,z,r)){ addPiece({t:'CAR',x:x,y:Y,z:z,r:r,c:3,m:0},true); addPiece({t:body,x:x,y:Y+3,z:z,r:r,c:col,m:0},true); } } }
}
var _msa0=maybeSpawnAnimals; maybeSpawnAnimals=function(ch){ var had=spawnedChunks.has(ch.k); _msa0(ch); try{ townSpawn(ch); }catch(e){ bkgErr(e,'w_town'); } };
var _rw0=resetWorld; resetWorld=function(){ _rw0(); townDone.clear(); };
/* ---- 找城市、進城提示、夜間窗戶燈光、小地圖 ---- */
function nearestTowns(px,pz,n){ var vx=px/VS, vz=pz/VS, i0=Math.floor((vx+TCS/2)/TCS), j0=Math.floor((vz+TCS/2)/TCS), L=[];
  for(var i=i0-3;i<=i0+3;i++) for(var j=j0-3;j<=j0+3;j++){ var c=townCell(i,j); if(c) L.push({c:c,d:Math.hypot(c.cx-vx,c.cz-vz)}); }
  L.sort(function(a,b){ return a.d-b.d; }); return L.slice(0,n||5); }
var townCur=null, townT=0;
function townUpdate(dt){ var n=curTheme&&curTheme.night||0; if(S.weather==='storm'||S.weather==='fog') n=Math.max(n,0.35); var gi=n*0.85; chunkMat.emissiveIntensity=gi; chunkCutMat.emissiveIntensity=gi;
  townT-=dt; if(townT>0) return; townT=0.8; var p=S.driving&&veh?veh.pos:(S.walking?hero.pos:cam.target), t=townAt(Math.floor(p.x/VS),Math.floor(p.z/VS)), c=t&&t.d===0?t.c:null;
  if(c!==townCur){ if(c) toast('\uD83C\uDFD9 歡迎來到 '+c.name+'！'); townCur=c; } }
function townGo(){ closeMenu(); var p=S.driving&&veh?veh.pos:(S.walking?hero.pos:cam.target), L=nearestTowns(p.x,p.z,6);
  var box=$('.bkg-misbody'); box.innerHTML=''; var hd=$('.bkg-missions .bkg-invhead b'); if(hd) hd.textContent='\uD83C\uDFD9 附近的城市';
  L.forEach(function(e){ var c=e.c, r=document.createElement('button'); r.className='bkg-miscard'; var dir=Math.atan2(c.cx-p.x/VS,-(c.cz-p.z/VS)), dirs=['北','東北','東','東南','南','西南','西','西北'], dn=dirs[((Math.round(dir/(Math.PI/4))%8)+8)%8];
    r.innerHTML='<b>\uD83C\uDFD9 '+c.name+'</b><span>'+dn+'方約 '+Math.round(e.d*VS/2)+' 公尺 · '+c.N+'×'+c.N+' 街廓</span><small>'+(S.mode==='creative'?'點一下直接前往市中心':'點一下開始導航（小地圖顯示方向）')+'</small>';
    r.onclick=function(){ $('.bkg-missions').classList.remove('open'); var X=(c.x0+Math.floor(c.N/2)*TP+3)*VS+1, Z=(c.z0+Math.floor(c.N/2)*TP+TR+8)*VS+1, Yy=(c.h+1)*VH;
      if(S.mode==='creative'){ if(S.driving&&veh){ toast('先下車再傳送'); return; } getChunk(Math.floor(X/VS/CH),Math.floor(Z/VS/CH)); if(S.walking) spawnHeroAt(X,Z,Yy+2); cam.target.set(X,Yy,Z); toast('\uD83C\uDFD9 已前往 '+c.name); }
      else { navTarget={n:c.name,x:X,y:Yy,z:Z}; toast('\uD83E\uDDED 導航到 '+c.name); } };
    box.appendChild(r); });
  $('.bkg-missions').classList.add('open'); }
var _dmo0=drawMMOverlay; drawMMOverlay=function(p){ _dmo0(p); if(!mmCtx) return; var L=nearestTowns(p.x,p.z,3), x=mmCtx, N=48, vx0=p.x/VS, vz0=p.z/VS;
  L.forEach(function(e){ var c=e.c, px=c.cx-vx0+N/2, pz=c.cz-vz0+N/2; if(px>=3&&pz>=3&&px<=N-3&&pz<=N-3) return; var a=Math.atan2(pz-N/2,px-N/2); px=N/2+Math.cos(a)*(N/2-3); pz=N/2+Math.sin(a)*(N/2-3); x.fillStyle='#b06bff'; x.fillRect(Math.round(px)-2,Math.round(pz)-2,4,4); x.fillStyle='#fff'; x.fillRect(Math.round(px)-1,Math.round(pz)-1,2,2); }); };

/* ================= 村民系統：每位村民都有自己的職業、名字、工作行為與對話（取代暗影怪） ================= */
/* 不再生成怪物 */
mobSpawner=function(dt){ while(mobs.length) removeMob(mobs[0]); };
var VSUR=['王','李','陳','林','張','黃','吳','劉','蔡','楊','許','鄭','謝','郭','洪','曾','周','賴','徐','葉'], VGIV=['小明','美玲','志豪','雅婷','建宏','淑芬','家豪','怡君','俊傑','佳穎','宗翰','欣怡','冠宇','思妤','承恩','詩涵','柏翰','品妍','子軒','宥廷'];
function VT(list){ return list.filter(function(t){ return ITEMS[t[2][0]]&&t[1].every(function(q){ return ITEMS[q[0]]; }); }); }
var PROF={
  police:{n:'警察',e:'\uD83D\uDC6E',st:{shirt:0x1f3f8a,pants:0x16244a,hat:'cap',hc:0x16244a},w:3,sp:2.6,
    lines:['注意安全，過馬路要走斑馬線喔！','最近路口車子很多，開車慢一點。','有事故記得通報，我會幫忙封路。','開警車的時候記得開警示燈。'],svc:'\uD83D\uDEA8 回報事故位置'},
  doctor:{n:'醫生',e:'\uD83E\uDDD1\u200D⚕\uFE0F',st:{shirt:0xf4f4f4,pants:0x7fb2e5,hat:'none',hc:0x3a2a1c},w:2,sp:2.3,
    lines:['記得多吃東西、多休息！','受傷了就來找我，我幫你包紮。','開車撞到了嗎？先檢查一下有沒有受傷。'],svc:'\uD83E\uDE79 幫我治療'},
  chef:{n:'廚師',e:'\uD83E\uDDD1\u200D\uD83C\uDF73',st:{shirt:0xffffff,pants:0x333333,hat:'chef',hc:0xffffff},w:2,sp:2.2,
    lines:['今天的招牌是香噴噴的烤肉！','肚子餓了嗎？來買點吃的吧。','生肉賣給我，我幫你煮成美食。'],
    trades:[['買',[['coin',1]],['meat',4]],['買',[['coin',1]],['bread',3]],['買',[['coin',1]],['apple',4]],['買',[['coin',3]],['goldapple',1]],['賣',[['rawmeat',6]],['coin',1]],['賣',[['wheat',10]],['coin',1]]]},
  farmer:{n:'農夫',e:'\uD83E\uDDD1\u200D\uD83C\uDF3E',st:{shirt:0x4b9f4a,pants:0x6b4a2a,hat:'straw',hc:0xe9c46a},w:1,sp:2.2,
    lines:['今年小麥長得很好！','種子種在耕地上，記得要有光。','我這裡有羽毛和絲線，做弓箭用得到。'],
    trades:[['買',[['coin',1]],['seeds',8]],['買',[['coin',1]],['carrot',4]],['買',[['coin',1]],['feather',4]],['買',[['coin',1]],['string',4]],['賣',[['apple',6]],['coin',1]],['賣',[['carrot',8]],['coin',1]]]},
  worker:{n:'建築工人',e:'\uD83D\uDC77',st:{shirt:0xff8a1e,pants:0x2f55b8,hat:'helmet',hc:0xffcf33},w:3,sp:2.3,
    lines:['施工中，請小心！','要蓋房子嗎？我這裡有建材。','混凝土車、鋪路機我都會開喔！'],
    trades:[['買',[['coin',2]],['b16',16]],['買',[['coin',2]],['b43',16]],['買',[['coin',2]],['b17',16]],['買',[['coin',3]],['b44',8]],['買',[['coin',2]],['b48',16]],['買',[['coin',1]],['torch',8]]]},
  firefighter:{n:'消防員',e:'\uD83E\uDDD1\u200D\uD83D\uDE92',st:{shirt:0xd0231a,pants:0x222222,hat:'helmet',hc:0xd0231a},w:2,sp:2.5,
    lines:['哪裡有火災？交給我！','滅火器要隨身帶著。','火場附近不要靠太近！'],svc:'\uD83E\uDDEF 領取滅火器'},
  postman:{n:'郵差',e:'\uD83D\uDCEE',st:{shirt:0x2e8b57,pants:0x1f3a2a,hat:'cap',hc:0x2e8b57},w:2,sp:3.4,
    lines:['今天也要準時送信！','這附近的地址我都熟。','有你的信喔！'],svc:'✉\uFE0F 收信'},
  shop:{n:'商人',e:'\uD83E\uDDD1\u200D\uD83D\uDCBC',st:{shirt:0x7a4fb0,pants:0x333344,hat:'none',hc:0x5a3a1e},w:3,sp:2.2,
    lines:['歡迎光臨！要買點什麼？','挖到的礦可以賣給我。','好東西都在這裡，價格公道！'],trades:'ALL'},
  miner:{n:'礦工',e:'⛏\uFE0F',st:{shirt:0x4a4f55,pants:0x2b2b30,hat:'helmet',hc:0x8a8f96},w:1,sp:2.2,
    lines:['地底下有煤、鐵、金和水晶。','暗影晶？我這裡有一些。','挖礦記得帶火把！'],
    trades:[['賣',[['coal',8]],['coin',1]],['賣',[['iron',3]],['coin',1]],['賣',[['gold',2]],['coin',1]],['買',[['coin',2]],['torch',16]],['買',[['coin',2]],['shard',2]],['買',[['coin',5]],['iron',8]]]},
  teacher:{n:'老師',e:'\uD83E\uDDD1\u200D\uD83C\uDFEB',st:{shirt:0xd9c7a6,pants:0x4a4a5a,hat:'none',hc:0x2a1e14},w:2,sp:2.1,
    lines:['今天來上一堂課吧！','多問問題，進步最快。'],svc:'\uD83D\uDCD6 上一課'},
  musician:{n:'街頭藝人',e:'\uD83C\uDFB8',st:{shirt:0xff5ca8,pants:0x2a2f6a,hat:'cap',hc:0x2a2a2a},w:2,sp:2.0,
    lines:['來聽一首歌吧！','音樂讓城市更有活力～'],svc:'\uD83C\uDFB5 點一首歌'},
  mechanic:{n:'修車師傅',e:'\uD83D\uDD27',st:{shirt:0x2f5f9e,pants:0x2f5f9e,hat:'cap',hc:0x223a5e},w:2,sp:2.3,
    lines:['車子怪怪的？開過來給我看看。','輪胎掉了也能修！','開車時來找我，免費幫你修好。'],svc:'\uD83D\uDD27 修理我的車'}
};
var TIPS=['在選單按「\uD83C\uDFD9 前往城市」可以找到附近的城市。','紅綠燈積木用 ⚙\uFE0F 設定可以改成閃黃燈。','交維車上的 LED 看板可以改字。','開車時按 ⭐ 可以把車子存進「我的作品」。','鋪路機開過去就會鋪上柏油，再用壓路機壓實。','混凝土泵浦車澆下去的混凝土，25 秒後會凝固。','在拍照模式可以錄影和慢動作。','颱風天樹會被吹倒，路上要小心！','拖吊車可以把事故車抬起來拖走。','用「\uD83E\uDDD1 召喚村民」可以把村民放進你蓋的城鎮。'];
var vills=[], nextVid=1, villT=0, vTalk=null;
function villName(){ return VSUR[Math.floor(Math.random()*VSUR.length)]+VGIV[Math.floor(Math.random()*VGIV.length)]; }
function villAcc(g,prof){ var u=g.userData; function bx_(w,h,d,col,x,y,z,par,em){ var m=new T.Mesh(new T.BoxGeometry(w,h,d),SM(em?{color:col,emissive:col,emissiveIntensity:1.2}:{color:col,roughness:0.6})); m.position.set(x,y,z); m.castShadow=true; (par||g).add(m); return m; }
  if(prof==='police'){ bx_(0.22,0.26,0.05,0xffd21a,-0.35,2.65,0.39); bx_(1.38,0.1,0.78,0xf4f4f4,0,1.85,0); }
  else if(prof==='doctor'){ bx_(0.32,0.1,0.05,0xd0231a,0.32,2.6,0.39); bx_(0.1,0.32,0.05,0xd0231a,0.32,2.6,0.39); bx_(1.4,0.9,0.05,0xf4f4f4,0,1.95,0.39); }
  else if(prof==='chef'){ var pan=new T.Mesh(new T.CylinderGeometry(0.35,0.3,0.1,14),SM({color:0x222222})); pan.position.set(0,-1.35,0.35); u.armR.add(pan); }
  else if(prof==='farmer'){ bx_(0.08,2.4,0.08,0x8a6440,0,-0.9,0.3,u.armR); [-0.15,0,0.15].forEach(function(x){ bx_(0.05,0.4,0.05,0x999999,x,0.45,0.3,u.armR); }); }
  else if(prof==='worker'){ bx_(1.4,0.14,0.8,0xc6ff3a,0,2.15,0); bx_(1.4,0.14,0.8,0xc6ff3a,0,2.55,0); bx_(0.08,0.8,0.08,0x7a5532,0,-1.4,0.25,u.armR); bx_(0.4,0.2,0.2,0x666666,0,-1.05,0.25,u.armR); }
  else if(prof==='firefighter'){ bx_(1.4,0.12,0.8,0xffe14a,0,2.1,0); bx_(0.38,0.12,0.47,0xffe14a,0,-0.4,0,u.armL); bx_(0.38,0.12,0.47,0xffe14a,0,-0.4,0,u.armR); var tk=new T.Mesh(new T.CylinderGeometry(0.25,0.25,1.1,12),SM({color:0xd0231a})); tk.position.set(0,2.4,-0.55); g.add(tk); }
  else if(prof==='postman'){ bx_(0.3,0.75,0.75,0x8a5a2b,0.82,1.85,0); bx_(1.5,0.08,0.08,0x5a3a1e,0.1,2.6,0.2); }
  else if(prof==='shop'){ bx_(1.0,1.1,0.05,0x3fa64a,0,1.9,0.39); }
  else if(prof==='miner'){ bx_(0.3,0.22,0.1,0xffe08a,0,4.0,0.55,null,true); bx_(0.07,1.0,0.07,0x7a5532,0,-1.35,0.25,u.armR); bx_(0.9,0.14,0.14,0x888888,0,-0.85,0.25,u.armR); }
  else if(prof==='teacher'){ bx_(0.3,0.12,0.05,0x222222,-0.2,3.55,0.49); bx_(0.3,0.12,0.05,0x222222,0.2,3.55,0.49); bx_(0.5,0.65,0.15,0x2f6fe4,0,-1.35,0.3,u.armL); }
  else if(prof==='musician'){ var gb=bx_(0.9,1.1,0.3,0xb8743a,0.1,2.0,0.6); gb.rotation.z=0.5; var nk=bx_(0.16,1.3,0.12,0x5a3a1e,-0.55,2.8,0.62); nk.rotation.z=0.5; }
  else if(prof==='mechanic'){ bx_(0.1,0.7,0.1,0x9aa0a8,0,-1.4,0.28,u.armR); bx_(0.3,0.18,0.12,0x9aa0a8,0,-1.05,0.28,u.armR); }
}
function villTag(v){ var c=document.createElement('canvas'); c.width=256; c.height=64; var x=c.getContext('2d'); x.fillStyle='rgba(20,26,40,0.78)'; x.beginPath(); if(x.roundRect) x.roundRect(4,8,248,48,20); else x.rect(4,8,248,48); x.fill(); x.fillStyle='#fff'; x.font='bold 26px sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(PROF[v.prof].e+' '+v.name+'・'+PROF[v.prof].n,128,33);
  var s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false,transparent:true})); s.scale.set(3.4,0.85,1); s.position.y=5.3; s.renderOrder=5; return s; }
function addVill(prof,x,y,z,o){ o=o||{}; var P=PROF[prof]; if(!P) return null; var keep=STYLES[0]; STYLES[0]=P.st; var g; try{ g=buildHero(0); } finally{ STYLES[0]=keep; }
  villAcc(g,prof); var v={id:nextVid++,prof:prof,name:o.name||villName(),obj:g,x:x,y:y,z:z,yaw:Math.random()*6.28,timer:Math.random()*2,moving:false,ph:Math.random()*6,keep:!!o.keep,home:o.home||[x,z],follow:false,talkCd:0,act:0,ex:{},greet:0};
  v.tag=villTag(v); g.add(v.tag); g.traverse(function(m){ m.userData.vid=v.id; if(m.isMesh) pickables.push(m); }); g.position.set(x,y,z); scene.add(g); vills.push(v); return v; }
function removeVill(v){ scene.remove(v.obj); v.obj.traverse(function(o){ if(o.geometry&&!o.isSprite) o.geometry.dispose(); var m=o.material; if(m){ (Array.isArray(m)?m:[m]).forEach(function(q){ if(q.map) q.map.dispose(); q.dispose(); }); } }); vills.splice(vills.indexOf(v),1); pickables=pickables.filter(function(o){ return o.userData.vid!==v.id; }); if(vTalk===v) closeVTalk(); }
/* 可以走的地方：不爬牆、不下水；在城市裡走人行道，只從斑馬線過馬路 */
function villGroundType(x,z,g){ return getVoxel(Math.floor(x/VS),Math.floor((g-0.2)/VH),Math.floor(z/VS)); }
function villCanWalk(v,nx,nz,free){ var g=groundAt(nx,nz,v.swim?WATERY+VH*1.3:v.y+1.2);
  var wa=waterAt(nx,nz);
  if(v.swim||((free||v.follow)&&g<WATERY-2.4&&wa)){ if(g<WATERY-2.4&&wa){ var sy=Math.floor((WATERY-2.8)/PH); for(var cy0=sy;cy0<=sy+7;cy0++) if(isSolid(Math.floor(nx),cy0,Math.floor(nz))) return false; return true; } if(g>WATERY+VH*1.15) return false; for(var cy1=Math.floor((g+0.5)/PH);cy1<=Math.floor((g+3.6)/PH);cy1++) if(isSolid(Math.floor(nx),cy1,Math.floor(nz))) return false; return true; }
  if(g>v.y+1.0||g<v.y-2.6||(g<WATERY+0.2&&wa)) return false;
  for(var cy=Math.floor((Math.max(g,v.y)+0.5)/PH);cy<=Math.floor((Math.max(g,v.y)+3.6)/PH);cy++) if(isSolid(Math.floor(nx),cy,Math.floor(nz))) return false;
  if(!free){ var t=villGroundType(nx,nz,g); if(ROADV[t]&&t!==47){ var vx=Math.floor(nx/VS), vy=Math.floor((g-0.2)/VH), vz=Math.floor(nz/VS); if(getVoxel(vx+1,vy,vz)!==47&&getVoxel(vx-1,vy,vz)!==47&&getVoxel(vx,vy,vz+1)!==47&&getVoxel(vx,vy,vz-1)!==47) return false; } }
  return true; }
var vBub=null;
function villSay(v,txt){ if(vBub) spriteKill(vBub.s); txt=String(txt); var lines=[], per=13; for(var i=0;i<txt.length&&lines.length<4;i+=per) lines.push(txt.slice(i,i+per));
  var H=lines.length*50+46, c=document.createElement('canvas'); c.width=512; c.height=H; var x=c.getContext('2d'); x.fillStyle='rgba(255,255,255,0.96)'; x.strokeStyle='#223'; x.lineWidth=4;
  x.beginPath(); x.moveTo(30,6); x.lineTo(482,6); x.quadraticCurveTo(506,6,506,30); x.lineTo(506,H-46); x.quadraticCurveTo(506,H-26,482,H-26); x.lineTo(280,H-26); x.lineTo(256,H-4); x.lineTo(232,H-26); x.lineTo(30,H-26); x.quadraticCurveTo(6,H-26,6,H-46); x.lineTo(6,30); x.quadraticCurveTo(6,6,30,6); x.fill(); x.stroke();
  x.fillStyle='#111'; x.font='bold 38px sans-serif'; x.textAlign='center'; x.textBaseline='middle'; lines.forEach(function(l,k){ x.fillText(l,256,32+k*50); });
  var s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false,transparent:true})); s.scale.set(7,7*H/512,1); s.renderOrder=6; scene.add(s); vBub={s:s,t:5,v:v,h:7*H/512}; }
function villBubUpdate(dt){ if(!vBub) return; vBub.t-=dt; var v=vBub.v; vBub.s.position.set(v.x,v.y+6.2+vBub.h/2,v.z); if(vBub.t<=0||vills.indexOf(v)<0){ spriteKill(vBub.s); vBub=null; } }
function villUpdate(dt){
  if(!started) return; villBubUpdate(dt); var lis=S.driving&&veh?veh.pos:(S.walking?hero.pos:cam.target);
  villT-=dt; if(villT<=0){ villT=1.0; villSpawn(lis); villSpawn(lis); netEachRemote(function(c){ villSpawn(c); villSpawn(c); }); }
  var near=null, nd=1e9;
  for(var i=vills.length-1;i>=0;i--){ var v=vills[i], d=Math.hypot(v.x-lis.x,v.z-lis.z), dm=netMinD(v.x,v.z,d);
    if(!v.keep&&!v.follow&&!v.noTalk&&dm>150){ removeVill(v); continue; } if(v.noTalk&&!v.keep&&dm>260){ removeVill(v); continue; }
    if(dm>(COARSE?110:170)){ v.obj.visible=false; continue; } v.obj.visible=d<=(COARSE?110:170); v.tag.visible=d<30&&d>3&&!v.dead;
    villStep(v,dt,d);
    if(!v.noTalk&&(S.walking||S.driving)&&d<(S.driving?10:7)&&d<nd){ nd=d; near=v; } }
  var tb=$('.bkg-talkbtn'); if(tb){ if(near&&!vTalk){ tb.style.display='block'; tb.textContent='\uD83D\uDCAC 和 '+near.name+'（'+PROF[near.prof].n+'）說話'; tb._v=near; if(near.greet<=0&&!S.driving){ near.greet=40; villSay(near,PROF[near.prof].lines[Math.floor(Math.random()*PROF[near.prof].lines.length)]); } } else tb.style.display='none'; }
}
function villStep(v,dt,dHero){ if(v.dead){ corpseStep(v,dt); return; } var P=PROF[v.prof], sp=P.sp, u=v.obj.userData, free=false;
  v.timer-=dt; v.talkCd-=dt; v.greet-=dt; if(v.act>0) v.act-=dt;
  var tx=null, tz=null, ov=npcOverride(v,dt,dHero); if(v.dead) return;
  if(ov&&ov.stop){ return; }
  else if(ov){ if(ov.x!==undefined){ tx=ov.x; tz=ov.z; sp=ov.sp; free=true; } else { v.moving=false; if(ov.yaw!==undefined) v.yaw=ov.yaw; } }
  else if(vTalk===v){ v.moving=false; v.yaw=Math.atan2(hero.pos.x-v.x,hero.pos.z-v.z); }
  else if(v.hold){ v.moving=false; }
  else if(v.goto){ var gd=Math.hypot(v.goto[0]-v.x,v.goto[1]-v.z); if(gd>2.2&&(v.gst||0)<2.5){ tx=v.goto[0]; tz=v.goto[1]; free=true; sp=3; } else { var cb=v.onArrive; v.goto=null; v.onArrive=null; v.gst=0; v.moving=false; if(cb) cb(v); } }
  else if(v.follow){ var hp=S.driving&&veh?veh.pos:hero.pos, fd=Math.hypot(hp.x-v.x,hp.z-v.z); if(fd>70){ v.x=hp.x-2; v.z=hp.z-2; v.y=groundAt(v.x,v.z,hp.y+4); } if(fd>4.5){ tx=hp.x; tz=hp.z; sp=fd>12?6:3.2; free=true; } else v.moving=false; }
  else if(v.prof==='firefighter'&&fires.size){ var bf=null, bd=80; fires.forEach(function(f){ var dd=Math.hypot(f.x-v.x,f.z-v.z); if(dd<bd){ bd=dd; bf=f; } }); if(bf){ if(bd>5){ tx=bf.x; tz=bf.z; sp=6; free=true; } else { v.moving=false; v.yaw=Math.atan2(bf.x-v.x,bf.z-v.z); if(v.act<=0){ v.act=0.5; var n=extinguishAt(bf.x,bf.y,bf.z,6); puff(bf.x,bf.y+1,bf.z,0xddeeff,0.6,2.5); if(n&&Math.random()<0.3) villSay(v,'\uD83E\uDDEF 火勢控制住了！'); } u.armR.rotation.x=-1.3; u.armL.rotation.x=-1.1; } } }
  else if(v.prof==='doctor'&&S.mode==='survival'&&S.walking&&!hero.dead&&hero.hp<14&&dHero<12){ if(dHero>3){ tx=hero.pos.x; tz=hero.pos.z; sp=4; free=true; } else if(v.act<=0){ v.act=2; hero.hp=Math.min(20,hero.hp+4); renderStats(); villSay(v,'\uD83E\uDE79 別動，我幫你包紮！'); snd('pick'); } }
  if(v.swim&&tx===null&&!(ov&&ov.stop)&&vTalk!==v&&!v.hold){ v.shT=(v.shT||0)-dt; if(v.shT<=0||!v.shore){ v.shT=2; v.shore=villShore(v); } if(v.shore){ tx=v.shore[0]; tz=v.shore[1]; free=true; } }
  if(v.swim) sp=Math.min(sp,2.4);
  if(v.limp>0) sp*=0.45; if(tx!==null){ v.yaw=Math.atan2(tx-v.x,tz-v.z); v.moving=true; }
  else if(!ov&&vTalk!==v&&!v.follow&&v.timer<0){
    var r=Math.random(); v.timer=1.5+Math.random()*4;
    if(r<0.3){ v.moving=false; if(v.prof==='worker'||v.prof==='police'||v.prof==='musician') v.act=v.timer; }
    else { var dirs=[0,Math.PI/2,Math.PI,-Math.PI/2].filter(function(a){ return villCanWalk(v,v.x+Math.sin(a)*3,v.z+Math.cos(a)*3); }); if(v.keep&&Math.hypot(v.x-v.home[0],v.z-v.home[1])>28){ v.yaw=Math.atan2(v.home[0]-v.x,v.home[1]-v.z); free=true; } else if(dirs.length) v.yaw=dirs[Math.floor(Math.random()*dirs.length)]+(Math.random()-0.5)*0.3; else v.yaw+=Math.PI*(0.5+Math.random()); v.moving=true; } }
  if(v.moving){ var nx=v.x+Math.sin(v.yaw)*sp*dt, nz=v.z+Math.cos(v.yaw)*sp*dt;
    if(villCanWalk(v,nx,nz,free||(v.keep&&Math.hypot(v.x-v.home[0],v.z-v.home[1])>28))){ v.x=nx; v.z=nz; } else { if(tx!==null&&free){ var g2=groundAt(nx,nz,v.y+3.0); if(g2<=v.y+2.6&&g2>v.y+0.9){ v.x=nx; v.z=nz; v.y=g2; } else { v.yaw+=Math.PI/2; if(v.goto) v.gst=(v.gst||0)+dt*4; } } else { v.yaw+=Math.PI*(0.5+Math.random()); v.timer=0.5+Math.random(); } }
    v.ph+=dt*sp*2.6; }
  var gy=groundAt(v.x,v.z,(v.swim?WATERY:v.y)+1.2), wasSw=v.swim; v.swim=gy<WATERY-2.4&&waterAt(v.x,v.z);
  if(v.swim){ var fy=WATERY-2.9; v.y+=(fy-v.y)*Math.min(1,dt*(wasSw?3:1.5)); if(!wasSw){ v.shore=null; puff(v.x,WATERY+0.2,v.z,0xffffff,0.5,2); } }
  else v.y=v.y>gy?Math.max(gy,v.y-dt*10):gy;
  var tg=villGroundType(v.x,v.z,v.y); v.onRoad=!!ROADV[tg];
  var sw=v.moving?Math.sin(v.ph)*0.7:0; u.legL.rotation.x=sw; u.legR.rotation.x=-sw;
  if(!(v.prof==='firefighter'&&v.act>0&&!v.moving)){ u.armL.rotation.x=-sw*0.8; u.armR.rotation.x=sw*0.8; }
  if(!v.moving&&v.act>0){ var t=clock*6+v.id;
    if(v.prof==='worker'){ u.armR.rotation.x=-1.2+Math.abs(Math.sin(t))*1.0; if(Math.sin(t)>0.97&&dHero<30) snd('place'); }
    else if(v.prof==='police'){ u.armR.rotation.z=1.4+Math.sin(t*0.5)*0.4; u.armR.rotation.x=0; if(Math.random()<dt*0.15&&dHero<40) villWhistle(dHero); }
    else if(v.prof==='musician'){ u.armR.rotation.x=-0.9+Math.sin(t*1.5)*0.25; u.armL.rotation.x=-1.0; if(dHero<20&&v.talkCd<=0){ v.talkCd=9; villTune(4); } } }
  else u.armR.rotation.z=0;
  if(v.swim&&!v.lying){ var tl=v.moving?1.25:0.3, st2=clock*(v.moving?5:2.4)+v.id; v.obj.rotation.order='YXZ'; v.obj.rotation.x+=(tl-v.obj.rotation.x)*Math.min(1,dt*5);
    if(v.moving){ u.armL.rotation.x=-(st2%(Math.PI*2)); u.armR.rotation.x=-((st2+Math.PI)%(Math.PI*2)); } else { u.armL.rotation.x=u.armR.rotation.x=-1.3+Math.sin(st2*2)*0.35; }
    u.legL.rotation.x=Math.sin(st2*2.2)*0.4; u.legR.rotation.x=-Math.sin(st2*2.2)*0.4; var tx_=v.obj.rotation.x, sn_=Math.sin(tx_);
    v.obj.position.set(v.x-Math.sin(v.obj.rotation.y)*1.7*sn_,v.y+3.2-3.5*Math.cos(tx_),v.z-Math.cos(v.obj.rotation.y)*1.7*sn_); if(v.tag) v.tag.visible=false;
    var dy_=((v.yaw-v.obj.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI; v.obj.rotation.y+=dy_*Math.min(1,dt*7); return; }
  v.obj.position.set(v.x,v.y+(v.moving?Math.abs(Math.sin(v.ph))*0.08:0),v.z); if(v.lying){ v.obj.rotation.x=-Math.PI/2; v.obj.position.y=v.y+0.5; } else if(v.obj.rotation.x) v.obj.rotation.x=0;
  var dy=((v.yaw-v.obj.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI; v.obj.rotation.y+=dy*Math.min(1,dt*7);
}
/* 村民落水時找最近的岸邊游過去 */
function villShore(v){ var best=null, bd=1e9; for(var a=0;a<16;a++){ var A=a*Math.PI/8, sx=Math.sin(A), sz=Math.cos(A); for(var d=4;d<=44;d+=4){ var x=v.x+sx*d, z=v.z+sz*d, g=groundAt(x,z,WATERY+VH*3); if(g>WATERY-0.5||!waterAt(x,z)){ if(g<=WATERY+VH*1.15&&d<bd){ bd=d; best=[x+sx*2,z+sz*2]; } break; } } } return best; }
function villWhistle(d){ try{ var A=ac(), o=A.createOscillator(), gn=A.createGain(), t=A.currentTime, vol=0.12*Math.max(0.1,1-d/40); o.type='sine'; o.frequency.setValueAtTime(2600,t); o.frequency.setValueAtTime(3000,t+0.08); gn.gain.setValueAtTime(vol,t); gn.gain.exponentialRampToValueAtTime(0.001,t+0.35); o.connect(gn); gn.connect(A.destination); o.start(t); o.stop(t+0.36); }catch(e){ bkgErr(e,'w_vill'); } }
var TUNES=[[0,4,7,12,7,4,0],[0,2,4,5,7,9,11,12],[7,4,4,5,2,2,0,4,7,7,7],[0,0,7,7,9,9,7,5,5,4,4,2,2,0],[12,11,9,7,9,11,12]];
function villTune(n){ try{ var A=ac(), t=A.currentTime+0.05, tu=TUNES[n===undefined||n>=TUNES.length?Math.floor(Math.random()*TUNES.length):n], base=330;
  tu.forEach(function(st,i){ var o=A.createOscillator(), gn=A.createGain(); o.type='triangle'; o.frequency.value=base*Math.pow(2,st/12); gn.gain.setValueAtTime(0.0001,t+i*0.26); gn.gain.exponentialRampToValueAtTime(0.09,t+i*0.26+0.02); gn.gain.exponentialRampToValueAtTime(0.0001,t+i*0.26+0.24); o.connect(gn); gn.connect(A.destination); o.start(t+i*0.26); o.stop(t+i*0.26+0.26); }); }catch(e){ bkgErr(e,'w_vill'); } }
/* 城市裡自動出現村民；鄉間偶爾也會遇到農夫、礦工 */
var VCITY=[['police',3],['doctor',2],['chef',2],['worker',3],['firefighter',2],['postman',2],['shop',3],['teacher',2],['musician',1],['mechanic',2],['farmer',0.5],['miner',0.5]], VRURAL=[['farmer',4],['miner',3],['shop',1],['postman',1]];
function pickW(list){ var s=0; list.forEach(function(a){ s+=a[1]; }); var r=Math.random()*s; for(var i=0;i<list.length;i++){ r-=list[i][1]; if(r<=0) return list[i][0]; } return list[0][0]; }
function villSpawn(lis){ if(!S.villagers) return; var t=townAt(Math.floor(lis.x/VS),Math.floor(lis.z/VS)), inCity=t&&t.d<=TBL, cnt=vills.filter(function(v){ return !v.keep&&!v.follow&&!v.shopId&&Math.hypot(v.x-lis.x,v.z-lis.z)<150; }).length, max=inCity?(COARSE?10:16):3;
  if(cnt>=max) return; if(!inCity&&Math.random()>0.08) return;
  for(var k=0;k<14;k++){ var a=Math.random()*Math.PI*2, d=22+Math.random()*70, x=lis.x+Math.cos(a)*d, z=lis.z+Math.sin(a)*d, vx=Math.floor(x/VS), vz=Math.floor(z/VS);
    if(!chunks.get(ckey(Math.floor(vx/CH),Math.floor(vz/CH)))) continue; var sy=surfaceY(vx,vz), tt=getVoxel(vx,sy,vz), gy=(sy+1)*VH; if(gy<WATERY+0.3) continue;
    if(inCity){ if(tt!==48&&tt!==1&&tt!==16) continue; } else if(tt!==1&&tt!==4&&tt!==14) continue;
    var px=vx*VS+1, pz=vz*VS+1; if(isSolid(Math.floor(px),Math.round(gy/PH)+1,Math.floor(pz))) continue;
    addVill(pickW(inCity?VCITY:VRURAL),px,groundAt(px,pz,gy+2),pz); return; } }
/* ---- 對話與服務 ---- */
function villTap(cx,cy){ var h=hitAt(cx,cy); if(!h||h.vid===undefined) return false; var v=vills.find(function(q){ return q.id===h.vid; }); if(!v) return false;
  if(S.mode==='creative'&&S.tool==='eraser'&&!S.walking&&!S.driving){ removeVill(v); snd('remove'); changed(); return true; } openVTalk(v); return true; }
function villTrades(v){ var P=PROF[v.prof]; if(!P.trades) return null; return P.trades==='ALL'?TRADES:VT(P.trades); }
function openVTalk(v){ vTalk=v; ach('mob'); if(document.pointerLockElement) document.exitPointerLock(); primaryDown=false; var P=PROF[v.prof];
  $('.bkg-vtalk .bkg-invhead b').textContent=P.e+' '+v.name+'（'+P.n+'）'; var box=$('.bkg-vtbody'); box.innerHTML='';
  var q=document.createElement('p'); q.className='bkg-vtq'; q.textContent='「'+P.lines[Math.floor(Math.random()*P.lines.length)]+'」'; box.appendChild(q);
  function opt(label,sub,fn){ var b=document.createElement('button'); b.className='bkg-miscard'; b.innerHTML='<b>'+label+'</b>'+(sub?'<span>'+sub+'</span>':''); b.addEventListener('click',fn); box.appendChild(b); }
  var tr=villTrades(v); if(tr) opt('\uD83D\uDCB0 交易',S.mode==='survival'?'用金幣買賣（'+tr.length+' 項商品）':'交易要在生存模式使用',function(){ if(S.mode!=='survival'){ toast('交易要在生存模式使用'); return; } var p={isVill:1,ex:v.ex,trades:tr,name:v.name,title:P.e+' '+v.name+'（'+P.n+'）'}; closeVTalk(true); openTrade(p); });
  if(P.svc) opt(P.svc,'',function(){ villService(v); });
  opt(v.follow?'\uD83C\uDFE0 留在這裡':'\uD83D\uDEB6 跟我走',v.follow?'村民會在附近活動':'村民會一路跟著你（開車也會跟上）',function(){ v.follow=!v.follow; if(!v.follow){ v.keep=true; v.home=[v.x,v.z]; } toast(v.follow?'\uD83D\uDEB6 '+v.name+' 跟著你走':'\uD83C\uDFE0 '+v.name+' 會留在這附近'); closeVTalk(); changed(); });
  if(!v.keep) opt('\uD83C\uDFE1 住在這裡','讓村民永久住在這附近（會一起存檔）',function(){ v.keep=true; v.follow=false; v.home=[v.x,v.z]; toast('\uD83C\uDFE1 '+v.name+' 搬來這裡住了'); closeVTalk(); changed(); });
  else opt('\uD83D\uDC4B 請他離開','村民會離開這裡',function(){ removeVill(v); toast('\uD83D\uDC4B '+v.name+' 揮手道別'); changed(); });
  $('.bkg-vtalk').classList.add('open'); snd('pick'); }
function closeVTalk(keepT){ $('.bkg-vtalk').classList.remove('open'); vTalk=null; }
function villService(v){ var P=PROF[v.prof];
  if(v.prof==='doctor'){ if(S.mode==='survival'){ if(hero.hp>=20){ villSay(v,'你很健康，不用治療喔！'); } else { hero.hp=20; renderStats(); villSay(v,'\uD83E\uDE79 好了，傷口都處理好了！'); snd('pick'); } } else villSay(v,'沙盒無限建造模式不會受傷，放心玩吧！'); }
  else if(v.prof==='police'){ if(accidentAt){ navTarget={n:'事故現場',x:accidentAt.x,y:accidentAt.y,z:accidentAt.z}; villSay(v,'\uD83D\uDEA8 事故在那邊，我把位置標在小地圖上了！'); mmOn=true; } else villSay(v,'目前沒有事故通報，路況良好。'); }
  else if(v.prof==='firefighter'){ if(S.mode==='survival'){ if(v.ex.gave&&Date.now()-v.ex.gave<180000){ villSay(v,'剛剛給過你了，用完再來找我。'); } else { v.ex.gave=Date.now(); var l=addItem('extinguisher',1); if(l) dropItem('extinguisher',l,hero.pos.x,hero.pos.y+1,hero.pos.z); renderHotbar(); villSay(v,'\uD83E\uDDEF 拿去，小心使用！'); } } else villSay(v,'沙盒無限建造模式的武器欄就有滅火器喔！'); }
  else if(v.prof==='postman'){ if(v.ex.mail&&Date.now()-v.ex.mail<180000){ villSay(v,'今天的信已經給你了。'); } else { v.ex.mail=Date.now(); var L=['來自遠方朋友的明信片','城市建設局的感謝函','一張披薩優惠券','鄰居的派對邀請卡','一封神秘的藏寶信'], m=L[Math.floor(Math.random()*L.length)]; if(S.mode==='survival'){ var l2=addItem('coin',1); if(l2) dropItem('coin',l2,hero.pos.x,hero.pos.y+1,hero.pos.z); renderHotbar(); } villSay(v,'✉\uFE0F 你的信：'+m+(S.mode==='survival'?'（附上 1 枚金幣）':'')); } }
  else if(v.prof==='teacher'){ villSay(v,'\uD83D\uDCD6 '+TIPS[Math.floor(Math.random()*TIPS.length)]); }
  else if(v.prof==='musician'){ villTune(); villSay(v,'\uD83C\uDFB5 ♪～'); }
  else if(v.prof==='mechanic'){ if(!veh){ villSay(v,'開車過來找我，我才能幫你修喔！'); } else { veh.hp=100; repairAll(veh); updVhp(); snd('pick'); villSay(v,'\uD83D\uDD27 修好了！跟新的一樣。'); } }
  closeVTalk(); }
$('.bkg-vtclose').addEventListener('click',function(){ closeVTalk(); });
$('.bkg-talkbtn').addEventListener('click',function(e){ e.stopPropagation(); var v=this._v; if(v&&vills.indexOf(v)>=0) openVTalk(v); });
/* 沙盒無限建造模式：召喚村民 */
function openSummon(){ closeMenu(); var box=$('.bkg-misbody'); box.innerHTML=''; var hd=$('.bkg-missions .bkg-invhead b'); if(hd) hd.textContent='\uD83E\uDDD1 召喚村民';
  Object.keys(PROF).forEach(function(k){ var P=PROF[k], b=document.createElement('button'); b.className='bkg-miscard'; b.innerHTML='<b>'+P.e+' '+P.n+'</b><span>'+P.lines[0]+'</span><em>'+(P.svc?P.svc:(P.trades?'\uD83D\uDCB0 可以交易':''))+'</em>';
    b.addEventListener('click',function(){ $('.bkg-missions').classList.remove('open'); var p=S.driving&&veh?veh.pos:(S.walking?hero.pos:cam.target), a=Math.random()*6.28, x=p.x+Math.sin(a)*4, z=p.z+Math.cos(a)*4, v=netUserVill(k,x,groundAt(x,z,p.y+8),z,{keep:true}); if(v){ toast('\uD83E\uDDD1 '+v.name+'（'+P.n+'）搬來了！點他就能聊天'); changed(); } }); box.appendChild(b); });
  var b2=document.createElement('button'); b2.className='bkg-miscard'; b2.innerHTML='<b>'+(S.villagers?'\uD83D\uDE48 城市村民：開':'\uD83D\uDC40 城市村民：關')+'</b><span>城市裡自動出現的村民（你召喚、留下的村民不受影響）</span>'; b2.addEventListener('click',function(){ S.villagers=!S.villagers; try{ localStorage.setItem(LS+'vill',S.villagers?'1':'0'); }catch(e){ bkgErr(e,'w_vill'); } if(!S.villagers) vills.slice().forEach(function(v){ if(!v.keep&&!v.follow) removeVill(v); }); $('.bkg-missions').classList.remove('open'); toast(S.villagers?'城市村民：開':'城市村民：關'); }); box.appendChild(b2);
  $('.bkg-missions').classList.add('open'); }
S.villagers=true; try{ var _vl=localStorage.getItem(LS+'vill'); if(_vl!==null) S.villagers=_vl==='1'; }catch(e){ bkgErr(e,'w_vill'); }
function villSave(){ return vills.filter(function(v){ return (v.keep||v.follow)&&!v.sol&&!v.dead; }).map(function(v){ return [v.prof,v.name,+v.x.toFixed(1),+v.y.toFixed(1),+v.z.toFixed(1),+v.home[0].toFixed(1),+v.home[1].toFixed(1),v.follow?1:0]; }); }
function villLoad(a){ vills.slice().forEach(function(v){ if(v.keep||v.follow) removeVill(v); }); (a||[]).forEach(function(r){ var v=addVill(r[0],r[2],r[3],r[4],{name:r[1],keep:true,home:[r[5],r[6]]}); if(v&&r[7]) v.follow=true; }); }
