// 共用繪圖工具：雲、草、水、人物、紙飛機
const W=1920,H=1080,TAU=Math.PI*2;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
const seg=(t,a,b)=>clamp((t-a)/(b-a)),ease=x=>x*x*(3-2*x),es=(t,a,b)=>ease(seg(t,a,b));
const rng=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};
const mk=(w,h)=>{const k=document.createElement('canvas');k.width=w;k.height=h;return k};
const store={};const cache=(k,w,h,f)=>{if(!store[k]){const m=mk(w,h);f(m.getContext('2d'),w,h);store[k]=m}return store[k]};
const lin=(c,x0,y0,x1,y1,...s)=>{const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach((q,i)=>Array.isArray(q)?g.addColorStop(q[0],q[1]):g.addColorStop(i/(s.length-1),q));return g};
const rad=(c,x,y,r,...s)=>{const g=c.createRadialGradient(x,y,0,x,y,r);s.forEach((q,i)=>Array.isArray(q)?g.addColorStop(q[0],q[1]):g.addColorStop(i/(s.length-1),q));return g};
const fillAll=(c,f)=>{c.fillStyle=f;c.fillRect(0,0,W,H)};
const poly=(c,p,f)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();if(f){c.fillStyle=f;c.fill()}};
const P=(c,d,f,s,w)=>{const p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=w||4;c.lineCap=c.lineJoin='round';c.stroke(p)}return p};
const glow=(c,x,y,r,col,a=1)=>{c.save();c.globalCompositeOperation='screen';c.globalAlpha=a;c.fillStyle=rad(c,x,y,r,col,'rgba(0,0,0,0)');c.fillRect(x-r,y-r,2*r,2*r);c.restore()};

// 積雨雲
function cloud(key,w,h,seed,light,mid,shade,lx=.5){return cache('cl'+key,w,h,(c)=>{
  const r=rng(seed),tw=[];for(let i=0;i<5;i++)tw.push([.15+.7*r(),.35+.6*r(),.08+.12*r()]);
  tw.push([.5,.97,.13]);
  const env=x=>Math.max(...tw.map(([a,b,s])=>b*Math.exp(-((x-a)**2)/(2*s*s))))*Math.min(1,x*8,(1-x)*8);
  const ps=[];for(let i=0;i<520;i++){const x=.04+.92*r(),e=env(x),v=Math.pow(r(),.6)*e;const R=h*(.035+.075*(1-v)*r()+.02);
    ps.push([w*x,h*.93-v*(h*.8),R])}
  ps.sort((a,b)=>a[1]-b[1]);
  const A=(q,a)=>{const n=parseInt(q.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${a})`};
  c.fillStyle=light;for(const [x,y,R] of ps){c.beginPath();c.arc(x,y,R*.9,0,TAU);c.fill()}
  c.globalCompositeOperation='source-atop';
  const bl=(x,y,R,q,a)=>{const g=c.createRadialGradient(x,y,R*.15,x,y,R);g.addColorStop(0,A(q,a));g.addColorStop(.6,A(q,a*.75));g.addColorStop(1,A(q,0));c.fillStyle=g;c.fillRect(x-R,y-R,2*R,2*R)};
  ps.forEach(([x,y,R],i)=>{if(i%3===0)bl(x-lx*R*1.1,y+R*1.0,R*1.5,shade,.34);if(i%3===1)bl(x-lx*R*.4,y+R*.7,R*1.25,mid,.6);
    if(i%2===0){const X=x+lx*R*.5,Y=y-R*.35,q=R*.8,g=c.createRadialGradient(X-lx*q*.25,Y+q*.35,q*.2,X,Y,q);g.addColorStop(0,A(light,0));g.addColorStop(.75,A(light,.55));g.addColorStop(.97,A(light,.95));g.addColorStop(1,A(light,0));c.fillStyle=g;c.beginPath();c.arc(X,Y,q,Math.PI*(lx>0?1.1:.95),Math.PI*(lx>0?2.05:1.9));c.fill()}});
  c.globalCompositeOperation='source-atop';c.globalAlpha=.6;c.fillStyle=lin(c,0,h*.25,0,h*.95,'rgba(255,255,255,0)',shade);c.fillRect(0,0,w,h);
  c.globalAlpha=1;c.globalCompositeOperation='destination-out';c.fillStyle=lin(c,0,h*.72,0,h*.95,'rgba(0,0,0,0)','#000');c.fillRect(0,h*.7,w,h*.3)})}
// 橫向薄雲
function wisps(c,t,seed,y0,y1,col,n=14,sp=6){const r=rng(seed);c.fillStyle=col;for(let i=0;i<n;i++){const y=lerp(y0,y1,r()),w=200+500*r(),h=5+15*r();let x=((r()*(W+900)+t*sp*(.5+r()))%(W+900))-450;c.globalAlpha=.25+.4*r();
  for(let k=0;k<4;k++){c.beginPath();c.ellipse(x+k*w*.18,y+(k%2)*h*.8,w*(.5-.08*k),h*(1-.18*k),0,0,TAU);c.fill()}}c.globalAlpha=1}
function hills(c,y,amp,seed,col,x0=0){const r=rng(seed),a=r()*9,b=r()*9;c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=12){const X=x+x0;c.lineTo(x,y-amp*(.5*Math.sin(X*.0023+a)+.3*Math.sin(X*.0061+b)+.12*Math.sin(X*.021+a*b)+.05*Math.sin(X*.07)))}c.lineTo(W,H);c.fillStyle=col;c.fill()}
function treesLine(c,y,seed,col,n=90,s=1){const r=rng(seed);c.fillStyle=col;for(let i=0;i<n;i++){const x=W*r()*1.05-40,R=(12+26*r())*s;c.beginPath();c.arc(x,y-R*.4,R,0,TAU);c.arc(x+R*.8,y-R*.1,R*.7,0,TAU);c.fill()}}
function grass(c,t,y,seed,n,hh,cols,wind=1,x0=0,x1=W,slope=()=>0){const r=rng(seed);for(let i=0;i<n;i++){const x=lerp(x0,x1,r()),h=hh*(.4+.8*r()),k=r();const yy=y+slope(x)+r()*hh*.5;
  const sw=wind*h*(.22+.2*Math.sin(t*2.2+x*.006)+.08*Math.sin(t*5+k*9));c.fillStyle=cols[(k*cols.length)|0];const w=hh*.035+1.5;
  c.beginPath();c.moveTo(x-w,yy);c.quadraticCurveTo(x-w+sw*.2,yy-h*.6,x+sw,yy-h);c.quadraticCurveTo(x+w+sw*.25,yy-h*.55,x+w,yy);c.fill()}}
function water(c,t,y0,y1,top,bot,gl,n=170,seed=5){c.fillStyle=lin(c,0,y0,0,y1,top,bot);c.fillRect(0,y0,W,y1-y0);const r=rng(seed);c.fillStyle=gl;for(let i=0;i<n;i++){const v=r()**1.6,y=lerp(y0+2,y1,v),x=r()*W,ph=r()*TAU,w=(12+90*v)*(.6+.6*r());c.globalAlpha=clamp(Math.sin(t*1.8+ph)*.7);c.beginPath();c.ellipse(x+Math.sin(t*.7+ph)*8,y,w,1+3.2*v,0,0,TAU);c.fill()}c.globalAlpha=1}
function village(c,x,y,seed,s,o,n=9){const r=rng(seed);const L=[];for(let i=0;i<n;i++)L.push([x+(i-n/2)*58*s+r()*24*s,y-r()*46*s,.7+r()*.6,r(),r()]);L.sort((a,b)=>a[1]-b[1]);
  for(const [hx,hy,k,a,b] of L){const w=60*s*k,h=36*s*k,rh=30*s*k;c.fillStyle=o.wall;c.fillRect(hx-w/2,hy-h,w,h);c.fillStyle=o.shade;c.fillRect(hx-w/2,hy-h,w*.38,h);
    poly(c,[[hx-w*.64,hy-h+3*s],[hx-w*.34,hy-h-rh],[hx+w*.34,hy-h-rh],[hx+w*.64,hy-h+3*s]],a>.5?o.roof:o.roof2||o.roof);poly(c,[[hx-w*.64,hy-h+3*s],[hx-w*.34,hy-h-rh],[hx-w*.12,hy-h-rh],[hx-w*.3,hy-h+3*s]],o.rs||'rgba(0,0,0,.16)');
    c.fillStyle=(o.lit&&b<o.lit)?'#ffd98a':o.win;c.fillRect(hx-w*.02,hy-h*.72,w*.14,h*.34);c.fillRect(hx+w*.22,hy-h*.72,w*.14,h*.34)}}
// 石拱橋；fall 0..1 中段崩落
function bridge(c,x0,x1,y,h,n,o,fall=0){const w=(x1-x0)/n;for(let i=0;i<n;i++){const mid=Math.abs(i-(n-1)/2)<1.1,f=mid?fall:0;if(f>=1)continue;c.save();const cx=x0+w*(i+.5);c.translate(cx,y+f*f*h*5);c.rotate(f*(i%2?1:-1)*.7);
   c.beginPath();c.moveTo(-w/2-1,-h*.32);c.lineTo(w/2+1,-h*.32);c.lineTo(w/2+1,h);c.lineTo(w*.38,h);c.lineTo(w*.38,h*.5);c.ellipse(0,h*.5,w*.38,h*.52,0,0,Math.PI,true);c.lineTo(-w*.38,h);c.lineTo(-w/2-1,h);c.closePath();c.fillStyle=o.stone;c.fill();
   c.save();c.clip();c.fillStyle=o.shade;c.beginPath();c.ellipse(w*.05,h*.5,w*.42,h*.62,0,0,TAU);c.fill();c.strokeStyle=o.shade;c.lineWidth=Math.max(1,h*.012);for(let k=0;k<4;k++){c.beginPath();c.moveTo(-w/2,-h*.2+k*h*.2);c.lineTo(w/2,-h*.2+k*h*.2);c.stroke()}c.restore();
   c.fillStyle=o.top;c.fillRect(-w/2-2,-h*.42,w+4,h*.12);for(let k=0;k<3;k++)c.fillRect(-w/2+w*(k+.35)/3,-h*.62,w*.05,h*.22);c.fillRect(-w/2-2,-h*.68,w+4,h*.07);c.restore()}}
// 3D 紙飛機
function plane(c,x,y,s,yaw,pitch,roll,o={}){const V=[[1.1,0,0],[-1,.1,.06],[-1,.78,.14],[-1,-.1,.06],[-1,-.78,.14],[-1,0,-.34]];const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
  const T=V.map(([a,b,d])=>{let Y=b*cr-d*sr,Z=b*sr+d*cr,X=a*cp-Z*sp;Z=a*sp+Z*cp;let X2=X*cy-Y*sy,Y2=X*sy+Y*cy;return[X2,Y2,Z]});
  const sc=T.map(p=>[x+p[0]*s,y-p[2]*s-p[1]*s*.42]);const F=[[0,1,2],[0,3,4],[0,1,5],[0,3,5]];
  F.map(f=>{const[a,b,d]=f.map(i=>T[i]);const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;n=n.map(q=>q/l);const z=(a[1]+b[1]+d[1])/3;return{f,z,l:Math.abs(n[0]*.3-n[1]*.35+n[2]*.88)}}).sort((a,b)=>b.z-a.z).forEach(({f,l})=>{const k=clamp(.35+.72*l);const A=o.dark||[120,140,180],B=o.light||[255,253,246];
    poly(c,f.map(i=>sc[i]),`rgb(${A.map((q,i)=>lerp(q,B[i],k)|0)})`);c.strokeStyle=o.line||'rgba(70,80,120,.55)';c.lineWidth=Math.max(1,s*.014);c.lineJoin='round';c.stroke()})}
const planeIcon=(c,x,y,s,a)=>plane(c,x,y,s,a,.12,.35);
function rain(c,t,n,a=.35,len=70,seed=3){const r=rng(seed);c.strokeStyle='#cfdcea';c.lineCap='round';for(let i=0;i<n;i++){const z=.4+r(),x=r()*(W+300),sp=1700*z,y=(r()*H*1.4+t*sp)%(H*1.4)-H*.2;c.globalAlpha=a*z*.7;c.lineWidth=1+1.4*z;c.beginPath();c.moveTo(x-y*.12,y);c.lineTo(x-y*.12+len*z*.12,y-len*z);c.stroke()}c.globalAlpha=1}
function drift(c,t,n,seed,o){const r=rng(seed);for(let i=0;i<n;i++){const z=.35+r(),ph=r()*TAU;const x=((r()*(W+200)+t*o.vx*z+Math.sin(t*1.3+ph)*40)%(W+200)+W+200)%(W+200)-100,y=((r()*(H+100)+t*o.vy*z)%(H+100)+H+100)%(H+100)-50;c.globalAlpha=(o.a||.9)*Math.min(1,z);c.fillStyle=o.cols[(r()*o.cols.length)|0];c.save();c.translate(x,y);
  if(o.petal){c.rotate(t*1.5+ph);c.scale(1,.35+.65*Math.abs(Math.sin(t*2+ph)));P(c,`M0,${-8*z} C${9*z},${-5*z} ${7*z},${7*z} 0,${9*z} C${-7*z},${7*z} ${-9*z},${-5*z} 0,${-8*z}Z`,c.fillStyle)}else{c.beginPath();c.arc(0,0,o.r*z,0,TAU);c.fill()}c.restore()}c.globalAlpha=1}
function smoke(c,t,x,y,s,seed,col,a=.5,rise=60){const r=rng(seed);c.fillStyle=col;for(let i=0;i<26;i++){const p=(r()+t*.07*(.6+r()))%1,R=s*(.12+.5*p);c.globalAlpha=a*Math.sin(Math.PI*Math.min(1,p*1.05))*.55;c.beginPath();c.arc(x+(r()-.3)*s*.6*p*2+p*s*.6,y-p*rise*s/40,R,0,TAU);c.fill()}c.globalAlpha=1}
function boom(c,x,y,s,u){if(u<=0||u>=1)return;const r=rng((x*7+y)|0);glow(c,x,y,s*3.4*(1-u*.4),'rgba(255,150,60,1)',(1-u)**1.5);for(let i=0;i<64;i++){const a=r()*TAU,d=s*(.1+r())*Math.pow(u,.4),R=s*(.1+.22*r())*(1-u*.55);c.globalAlpha=clamp(1.6*(1-u));c.fillStyle=u<.18?'#fff6d2':['#ffd06a','#ff8b3a','#c8432a','#4a2a30'][clamp((u*4+r()*1.4)|0,0,3)];c.beginPath();c.arc(x+Math.cos(a)*d,y+Math.sin(a)*d*.8-u*s*.6,R,0,TAU);c.fill()}c.globalAlpha=1}

// ---------- 人物 ----------
let L1=null,L2=null;
// 把人物畫到圖層，再加上色調與輪廓光
function actor(c,draw,o={}){L1=L1||mk(W,H);L2=L2||mk(W,H);const a=L1.getContext('2d'),b=L2.getContext('2d');a.setTransform(1,0,0,1,0,0);a.globalAlpha=1;a.globalCompositeOperation='source-over';a.clearRect(0,0,W,H);a.save();draw(a);a.restore();
  if(o.rim){b.globalCompositeOperation='source-over';b.clearRect(0,0,W,H);b.drawImage(L1,0,0);b.globalCompositeOperation='source-in';b.fillStyle=o.rim;b.fillRect(0,0,W,H);b.globalCompositeOperation='destination-out';b.drawImage(L1,(o.rx??-7),(o.ry??6))}
  a.globalCompositeOperation='source-atop';
  if(o.mul){a.globalCompositeOperation='multiply';const k=mk(1,1);b.save();const m=cache('mulbuf',W,H,()=>{}),mc=m.getContext('2d');mc.globalCompositeOperation='source-over';mc.clearRect(0,0,W,H);mc.drawImage(L1,0,0);mc.globalCompositeOperation='source-in';mc.fillStyle=o.mul;mc.fillRect(0,0,W,H);a.drawImage(m,0,0);b.restore()}
  if(o.over){a.globalCompositeOperation='source-atop';a.fillStyle=o.over;a.fillRect(0,0,W,H)}
  if(o.rim){a.globalCompositeOperation='source-atop';a.globalAlpha=o.ra??.9;a.drawImage(L2,0,0);a.globalAlpha=1}
  a.globalCompositeOperation='source-over';c.save();c.globalAlpha=o.alpha??1;c.drawImage(L1,0,0);c.restore()}

const HAIR={mio:{b:'#2b2a45',s:'#1a1930',h:'#5d6396',i:['#1d2a5c','#3f7fc4','#a8e4f2']},ren:{b:'#7a4a34',s:'#4d2b26',h:'#c08a5c',i:['#40210f','#a8642a','#ffd37e']}};
function eye(c,x,y,sd,o,k){const S=o.age?1:1.12,WW=37*S*k,HH=60*S*(o.age?.86:1),op=o.open??1;c.save();c.translate(x,y);c.scale(sd,1);const line='#2a1c2a';
  if(op<.12){const d=o.joy?-1:1;P(c,`M${-WW},${d*-2} Q0,${d*22} ${WW*1.05},${d*-6}`,null,line,7);P(c,`M${WW*.8},${d*2} L${WW*1.25},${d*2+3}`,null,line,5);c.restore();return}
  const h=HH*op,up=-h*.6,dn=HH*.42*Math.min(1,op+.25);
  const shape=new Path2D(`M${-WW*.92},${8} C${-WW*.8},${up*.75} ${-WW*.2},${up} ${WW*.18},${up} C${WW*.75},${up} ${WW},${up*.4} ${WW},${0} C${WW*.95},${dn*.75} ${WW*.5},${dn} ${WW*.05},${dn} C${-WW*.5},${dn} ${-WW*.8},${dn*.6} ${-WW*.92},8Z`);
  c.save();c.clip(shape);c.fillStyle='#fdfaf8';c.fillRect(-60,-60,120,120);
  const lx=(o.look?.[0]||0)*sd*12,ly=(o.look?.[1]||0)*10,I=HAIR[o.who].i,ir=25*S*Math.min(1,k+.1),iy=33*S*(o.age?.92:1);
  c.save();c.translate(lx+1,ly-4);c.scale(ir,iy);c.fillStyle=o.dull?lin(c,0,-1,0,1,'#22202a','#5a5560','#8d8890'):lin(c,0,-1,0,1,I[0],[.55,I[1]],[1,I[2]]);c.beginPath();c.arc(0,0,1,0,TAU);c.fill();c.strokeStyle=o.dull?'#1c1a22':I[0];c.lineWidth=.13;c.stroke();
  c.fillStyle='rgba(12,8,24,.88)';c.beginPath();c.ellipse(0,-.05,.4,.46,0,0,TAU);c.fill();if(!o.dull){c.fillStyle='rgba(255,255,255,.32)';c.beginPath();c.ellipse(0,.62,.58,.24,0,0,TAU);c.fill()}c.restore();
  c.fillStyle='rgba(60,50,90,.38)';c.fillRect(-60,up-4,120,h*.24);
  const wob=o.tear?Math.sin(T0*9)*1.5:0;c.fillStyle='#fff';c.globalAlpha=o.dull?.35:1;c.beginPath();c.ellipse(lx-9*sd,ly-20+wob,8.5*S,10.5*S,0,0,TAU);c.fill();c.beginPath();c.arc(lx+11*sd,ly+9-wob,4.5*S,0,TAU);c.fill();c.globalAlpha=1;
  if(o.tear){c.fillStyle='rgba(225,245,255,.85)';c.beginPath();c.ellipse(0,dn+2,WW*.85,7+3*o.tear,0,0,TAU);c.fill()}c.restore();
  P(c,`M${-WW*1.0},${11} C${-WW*.85},${up*.8} ${-WW*.25},${up-3} ${WW*.18},${up-3} C${WW*.8},${up-3} ${WW*1.05},${up*.45} ${WW*1.12},${-4} L${WW*1.38},${-9} L${WW*1.2},${6} L${WW*.98},${8} C${WW*.96},${up*.35} ${WW*.65},${up+9} ${WW*.15},${up+8} C${-WW*.25},${up+8} ${-WW*.7},${up*.65} ${-WW*1.0},11Z`,line);
  P(c,`M${WW*.75},${dn*.72} Q${WW*.3},${dn+3} ${-WW*.25},${dn+1}`,null,'#7b4a4c',2.6);
  P(c,`M${-WW*.55},${up-9} Q${WW*.15},${up-18} ${WW*.85},${up*.8-6}`,null,'rgba(120,70,70,.65)',2.6);c.restore()}
function tufts(c,top,tips,fill,line){let d=top.start;for(const [nx,ny,tx,ty,b] of tips){d+=`Q${lerp(nx,tx,.35)+(b||0)},${lerp(ny,ty,.55)} ${tx},${ty} `;d+=`Q${tx+(b||0)*.6+9},${lerp(ny,ty,.35)} ${nx+(top.dx||34)},${ny} `}d+=top.end;P(c,top.start.split('Z')[0]+'Z',fill,line,3);return P(c,d,fill,line,3)}
// 臉部特寫。原點＝頭部中心，頭寬約 290
function face(c,o){const t=o.t||0,h=HAIR[o.who],mio=o.who==='mio',tn=o.turn||0,ln='#5a2f34',sk=o.skin||'#ffe3cf',ss=o.skinS||'#f0b3a0',w=Math.sin(t*2.4)*7+Math.sin(t*4.1+1)*3,WD=o.wind??1,ww=w*WD+10*WD;
  // 後髮
  if(mio){const l=o.age?230:150;P(c,`M-158,-60 C-190,-250 190,-250 160,-60 C182,40 ${178+ww},${l-60} ${165+ww*2.4},${l+20} Q${120+ww*2},${l-10} ${112+ww*2},${l+34} Q${70+ww},${l-8} ${40+ww},${l+18} L-60,${l+10} Q${-90+ww},${l} ${-120+ww*1.6},${l+30} Q${-128+ww},${l-6} ${-168+ww*1.8},${l+12} C-176,60 -172,20 -158,-60Z`,h.s,'#120f22',3)}
  else P(c,`M-150,-60 C-170,-220 170,-220 152,-60 C166,10 150,70 ${128+ww*.4},112 L105,84 L92,126 L60,95 L-60,95 L-90,124 L-104,84 L${-126+ww*.3},110 C-150,60 -160,10 -150,-60Z`,h.s,'#2b1614',3);
  // 頸與衣服
  const sh=o.age?250:200;P(c,`M-52,110 L-56,232 L56,232 L52,110Z`,sk,ln,4);P(c,`M-54,150 Q0,235 54,132 L54,190 Q10,240 -55,205Z`,ss);
  const cl=o.cloth||{b:'#fff',s:'#c9d4ea',l:'#5a5f82'};P(c,`M-60,205 C-110,232 ${-sh+20},236 ${-sh},300 C${-sh-28},380 ${-sh-34},500 ${-sh-40},760 L${sh+40},760 C${sh+34},500 ${sh+28},380 ${sh},300 C${sh-20},236 110,232 60,205 Q0,262 -60,205Z`,cl.b,cl.l,5);
  P(c,`M-60,206 C-110,232 ${-sh+20},236 ${-sh},300 C${-sh-28},380 ${-sh-34},500 ${-sh-40},760 L${-sh+60},760 C${-sh+70},560 ${-sh+50},420 -120,290Z`,cl.s);
  if(o.uniform){P(c,'M-66,196 L-92,250 L-14,318 L0,262Z',cl.b,cl.l,5);P(c,'M66,196 L92,250 L14,318 L0,262Z',cl.b,cl.l,5);P(c,'M0,300 L4,760',null,cl.l,5);for(const y of[380,480,580]){c.fillStyle='#b9a46a';c.beginPath();c.arc(22,y,10,0,TAU);c.fill()}P(c,`M${sh-110},380 h90 v80 h-90Z M${-sh+30},380 h90 v80 h-90Z`,null,cl.l,4);P(c,`M${-sh+60},246 L${sh-70},760 M${-sh+24},262 L${sh-116},760`,null,cl.l,5)}
  else if(mio){P(c,'M-70,200 L-150,300 L-40,350 L0,268Z',cl.c||'#39508c',cl.l,4);P(c,'M70,200 L150,300 L40,350 L0,268Z',cl.c||'#39508c',cl.l,4);P(c,'M-132,296 L-46,335 L-10,280 M132,296 L46,335 L10,280',null,'#fff',4)}
  else{P(c,'M-64,200 L-104,262 L-30,310 L0,262Z',cl.b,cl.l,4);P(c,'M64,200 L104,262 L30,310 L0,262Z',cl.b,cl.l,4);P(c,'M0,300 L0,760',null,cl.l,4)}
  if(o.scarf){const q=w*WD;P(c,`M70,235 C190,${230+q} 290,${190-q*2} 420,${215+q*3} C400,${240+q*3} 410,${262+q*2} 436,${285+q*3} C300,${262-q} 190,${318+q} 74,292Z`,'#b92e36','#5e1420',4);P(c,`M-112,196 C-70,262 70,266 112,186 C132,214 134,262 112,284 C50,334 -60,334 -116,288 C-134,262 -130,220 -112,196Z`,'#de4148','#5e1420',4);P(c,`M-118,262 C-60,318 60,318 120,250 C126,268 120,280 112,285 C50,334 -60,334 -116,288Z`,'#a8262f');P(c,'M-90,228 C-40,268 30,276 84,238 M-60,286 Q0,306 70,276',null,'#8c1e2a',4)}
  // 耳
  const ex=tn*12;if(!mio){P(c,`M${-138+ex},0 C${-172+ex},-10 ${-164+ex},66 ${-130+ex},62Z`,sk,ln,4);P(c,`M${138+ex},0 C${172+ex},-10 ${164+ex},66 ${130+ex},62Z`,ss,ln,4)}
  // 臉
  const cx=tn*16,ch=o.age?186:172,jw=o.age?96:104;const fp=new Path2D(`M-140,-90 C-148,0 ${-142+ex},46 ${-128+ex},76 C${-jw-10+cx},112 ${-50+cx},${ch-14} ${-14+cx},${ch} Q${cx},${ch+5} ${14+cx},${ch} C${50+cx},${ch-14} ${jw+10+cx},112 ${128+ex},76 C${142+ex},46 148,0 140,-90 C120,-190 -120,-190 -140,-90Z`);
  c.fillStyle=sk;c.fill(fp);c.save();c.clip(fp);P(c,`M-150,-150 H150 V${-8} Q110,30 78,2 Q40,-30 14,6 Q-20,-34 -52,4 Q-84,34 -118,8 L-118,80 Q-112,130 -40,190 H-160Z`,ss);
  if(o.blush??.6){for(const s of[-1,1]){c.globalAlpha=(o.blush??.6);c.fillStyle=rad(c,s*78+tn*22,92,40,'rgba(245,110,100,.75)','rgba(245,110,100,0)');c.fillRect(s*78+tn*22-42,50,84,84);c.globalAlpha=1}}
  if(o.dirt){c.fillStyle='rgba(74,58,48,.5)';for(const[x,y,a,b,r]of[[-92,104,30,10,.4],[70,112,36,9,-.3],[-30,-8,40,9,.1],[-46,138,20,7,.4]]){c.beginPath();c.ellipse(x+cx,y,a,b,r,0,TAU);c.fill()}P(c,`M${84+cx},64 L${104+cx},92`,null,'#a83a3a',5)}c.restore();c.strokeStyle=ln;c.lineWidth=4.5;c.stroke(fp);
  // 五官
  const fx=tn*26,ek=s=>1-Math.max(0,s*tn)*.22,ey=o.age?34:42;eye(c,-68+fx,ey,-1,o,ek(-1));eye(c,68+fx,ey,1,o,ek(1));
  const br=o.brow||0;for(const s of[-1,1]){const by=ey-(o.age?56:64)-(br<0?-10:2);P(c,`M${s*30+fx},${by-br*15+3} Q${s*66+fx},${by-12} ${s*106+fx},${by+br*13} Q${s*66+fx},${by-3} ${s*30+fx},${by-br*15+10}Z`,h.s,h.s,2)}
  P(c,`M${tn*36-2},${82} L${tn*36+7},${100} L${tn*36-5},${102}`,null,'#b0605a',3.5);
  const mx=tn*28,my=o.age?138:134;const m=o.mouth||'smile';
  if(m==='smile')P(c,`M${mx-26},${my-4} Q${mx},${my+14} ${mx+26},${my-5}`,null,'#8a3b3f',4.5);
  else if(m==='flat')P(c,`M${mx-18},${my+3} Q${mx},${my-1} ${mx+18},${my+3}`,null,'#8a3b3f',4.5);
  else if(m==='sad'){const q=Math.sin(T0*11)*1.5;P(c,`M${mx-22},${my+8} Q${mx-8},${my-6+q} ${mx},${my+1} Q${mx+10},${my-6-q} ${mx+23},${my+7}`,null,'#8a3b3f',4.5);P(c,`M${mx-7},${my+17} h14`,null,'#c98078',3)}
  else{const s=m==='gasp'?.62:1,q=new Path2D(`M${mx-32*s},${my-8} Q${mx},${my-(m==='gasp'?16:2)} ${mx+32*s},${my-8} Q${mx+24*s},${my+30} ${mx},${my+30} Q${mx-24*s},${my+30} ${mx-32*s},${my-8}Z`);c.fillStyle='#8c2f38';c.fill(q);c.save();c.clip(q);c.fillStyle='#ee8a86';c.beginPath();c.ellipse(mx,my+30,22*s,12,0,0,TAU);c.fill();c.fillStyle='#fff';if(m!=='gasp')c.fillRect(mx-40,my-12,80,11);c.restore();c.strokeStyle='#5f2229';c.lineWidth=4;c.stroke(q)}
  if(o.tear>0)for(const s of[-1,1]){const p=clamp(o.tear*1.4-(s>0?.35:0)),x=s*80+fx,y0=70;if(p<=0)continue;const y1=y0+p*92;P(c,`M${x-4},${y0} Q${x+s*6},${(y0+y1)/2} ${x-s*2-5},${y1} a7,8 0 0 0 13,0 Q${x+s*12},${(y0+y1)/2} ${x+5},${y0}Z`,'rgba(222,244,255,.88)','rgba(120,160,200,.7)',2);c.fillStyle='#fff';c.beginPath();c.arc(x-s*2,y1-2,3,0,TAU);c.fill()}
  // 前髮
  const g=lin(c,0,-220,0,60,h.b,[.38,h.b],[1,h.s]);const hw=ww*.8;if(o.helmet){c.save();c.beginPath();c.rect(-400,-120,800,900);c.clip()}P(c,mio?'M-152,-60 C-160,-215 160,-215 152,-60 L128,-84 H-128Z':'M-148,-50 C-156,-214 156,-214 148,-50 L126,-82 H-126Z',h.b);
  if(mio){P(c,`M-150,-110 C-172,-20 -166,60 ${-150+hw},${o.age?170:128} Q${-128+hw*.6},100 -120,10 L-104,-60Z`,g,'#120f22',3);P(c,`M150,-110 C174,-20 168,60 ${156+hw},${o.age?176:132} Q${126+hw*.6},100 120,10 L104,-60Z`,g,'#120f22',3);
    tufts(c,{start:'M-160,-40 C-186,-244 186,-244 160,-40 L132,-30 L132,-96 L-140,-96 L-140,-30 Z M-140,-96 ',end:'L140,-140 L-140,-140Z',dx:40},[[-140,-96,-112+hw,16,-4],[-100,-96,-74+hw,-2,-4],[-60,-96,-30+hw,12,-2],[-20,-96,12+hw,-6,2],[20,-96,46+hw,10,4],[60,-96,84+hw,-2,6],[100,-96,118+hw,20,8]],g,null)}
  else tufts(c,{start:`M-156,-10 C-174,-60 -172,-96 -186,-112 Q-158,-122 -152,-146 Q-160,-172 -176,-182 Q-134,-184 -112,-204 Q-108,-226 -120,-246 Q-74,-240 -48,-230 Q-24,-244 ${-6+ww},-272 Q14,-238 46,-228 Q80,-230 ${112+ww},-250 Q104,-214 118,-200 Q146,-188 ${182+ww},-190 Q158,-164 156,-142 Q168,-118 ${190+ww*.6},-108 Q168,-70 158,-10 L128,10 L126,-86 L-126,-86 L-128,8Z M-140,-92 `,end:'L140,-140 L-140,-140Z',dx:46},[[-140,-92,-124+hw,34,-8],[-94,-92,-46+hw,22,-10],[-48,-92,-8+hw,4,-10],[-2,-92,50+hw,26,-6],[44,-92,88+hw,0,0],[90,-92,126+hw,36,8]],g,null);
  if(o.helmet)c.restore();
  if(!o.helmet){c.save();c.globalAlpha=.75;const hy=-128;P(c,`M-118,${hy+14} Q-92,${hy-22} -58,${hy-32} L-66,${hy-12} L-46,${hy-34} L-30,${hy-16} L-14,${hy-40} L14,${hy-18} L34,${hy-40} L50,${hy-14} L72,${hy-32} Q100,${hy-18} 120,${hy+14} Q80,${hy-6} 40,${hy-4} Q0,${hy-10} -40,${hy-4} Q-90,${hy-4} -118,${hy+14}Z`,h.h);c.restore()}
  else{const k=o.helmet;P(c,'M-196,-62 C-206,-300 206,-300 196,-62 C214,-50 226,-34 222,-22 C120,-66 -120,-66 -222,-22 C-226,-34 -214,-50 -196,-62Z',k.b,k.l,6);P(c,'M-196,-62 C-204,-270 -60,-262 -40,-240 C-120,-200 -140,-130 -134,-78 C-170,-72 -200,-50 -222,-22 C-226,-34 -214,-50 -196,-62Z',k.s);P(c,'M60,-216 Q130,-190 150,-120',null,k.h,12);P(c,'M-196,-62 C-110,-100 110,-100 196,-62',null,k.l,4);
    if(k.cross){c.fillStyle='#f4f0e8';c.beginPath();c.arc(0,-160,38,0,TAU);c.fill();c.fillStyle='#cf3038';c.fillRect(-8,-186,16,52);c.fillRect(-26,-168,52,16)}
    P(c,'M-146,-40 L-126,84 Q-60,190 0,194 Q70,190 128,84 L146,-40',null,k.l,8)}
}
// 全身小人物（腳底為原點，成人高約 400）
function fig(c,o){const k=!o.age,t=o.t||0,hr=k?46:36,hy=k?-262:-345,sh=k?-206:-292,hip=k?-112:-178,h=HAIR[o.who],ln=o.ln||'#33253a',wk=o.walk?Math.sin(o.walk*TAU):0,w=Math.sin(t*2.6)*6;c.save();c.translate(o.x,o.y);c.scale(o.s*(o.flip?-1:1),o.s);
  const lg=(s,p)=>{const x=s*(k?13:14),ky=hip*.5,L=Math.max(0,p)*20;P(c,`M${x},${hip+20} L${x+s*2},${ky-L*.3} L${x+s*2},${-14-L}`,null,o.leg||'#ffe0cc',o.long2?29:k?16:19);P(c,`M${x+s*2},${-26-L} V${-6-L}`,null,o.shoe||'#5a3a34',k?20:23)};lg(-1,wk);if(!o.oneleg)lg(1,-wk);else{lg(1,0)}
  const arm=(s,a)=>{const x0=s*(k?25:34),y0=sh+16,l=k?80:112,ax=x0+Math.sin(a)*l*s,ay=y0+Math.cos(a)*l;P(c,`M${x0},${y0} Q${x0+Math.sin(a*.8)*l*.5*s+s*7},${y0+Math.cos(a*.8)*l*.5} ${ax},${ay}`,null,o.sleeve||'#fff',k?17:20);c.fillStyle='#ffdcc6';c.beginPath();c.arc(ax,ay,k?9:10,0,TAU);c.fill();return[ax,ay]};
  const hand=arm(1,o.armR??(.15+wk*.12));arm(-1,o.armL??(.15-wk*.12));
  const bw=k?30:38,sw=k?56:62;
  P(c,`M${-bw},${sh+8} Q0,${sh-10} ${bw},${sh+8} L${bw-6},${hip-8} L${-bw+6},${hip-8}Z`,o.top||'#fff',ln,2.5);P(c,`M${-bw},${sh+8} L${-bw+16},${sh+4} L${-bw+20},${hip-8} L${-bw+6},${hip-8}Z`,o.topS||'#c9d4ea');
  if(o.skirt)P(c,`M${-bw+5},${hip-12} L${bw-5},${hip-12} Q${sw*.8+w},${hip+30} ${sw+w*1.6},${hip+(k?52:86)} Q${10+w},${hip+(k?64:98)} ${-sw+w*1.4},${hip+(k?50:84)} Q${-sw*.8+w},${hip+20} ${-bw+5},${hip-12}Z`,o.skirt,ln,2.5);else P(c,`M${-bw+6},${hip-12} H${bw-6} L${bw-4},${hip+(k?54:30)} H4 L0,${hip+28} L-4,${hip+(k?54:30)} H${-bw+4}Z`,o.pants||'#4c5a7c',ln,2.5);
  if(o.band)P(c,`M-50,${sh+48} h20`,null,'#fff',18);
  P(c,`M0,${sh+6} V${hy+20}`,null,'#ffdcc6',16);
  if(o.front){c.fillStyle='#ffe3cf';c.beginPath();c.ellipse(0,hy+4,hr*.86,hr,0,0,TAU);c.fill();c.fillStyle='#33253a';for(const s of[-1,1]){if(o.joy)P(c,`M${s*hr*.38-7},${hy+11} q7,-9 14,0`,null,'#33253a',3);else{c.beginPath();c.ellipse(s*hr*.38,hy+10,4,7,0,0,TAU);c.fill()}}P(c,`M-7,${hy+25} q7,6 14,0`,null,'#a04a48',2.5)}
  if(o.who==='mio'){const l=k?36:(o.long??64);P(c,o.front?`M${-hr*1.05},${hy+l*.6} C${-hr*1.4},${hy-hr*1.7} ${hr*1.4},${hy-hr*1.7} ${hr*1.05},${hy+l*.6} Q${hr*.86},${hy+10} ${hr*.74},${hy-6} L${hr*.5},${hy+3} L${hr*.2},${hy-7} L${-hr*.12},${hy+3} L${-hr*.42},${hy-6} L${-hr*.74},${hy+2} Q${-hr*.86},${hy+10} ${-hr*1.05},${hy+l*.6}Z`:`M${-hr*1.06},${hy} C${-hr*1.2},${hy-hr*1.6} ${hr*1.2},${hy-hr*1.6} ${hr*1.06},${hy} C${hr*1.15},${hy+l*.5} ${hr*1.05+w},${hy+l*.8} ${hr*1.1+w*2},${hy+l} L${hr*.6+w},${hy+l*.86} L${hr*.2+w},${hy+l*1.06} L${-hr*.3+w},${hy+l*.88} L${-hr*.8+w},${hy+l*1.02} Q${-hr*1.2},${hy+l*.6} ${-hr*1.06},${hy}Z`,h.b,ln,2);P(c,`M${-hr*.7},${hy-hr*.55} Q0,${hy-hr*1.0} ${hr*.7},${hy-hr*.55} Q0,${hy-hr*.72} ${-hr*.7},${hy-hr*.55}Z`,h.h)}
  else{P(c,(o.front?`M${-hr},${hy+8} L${-hr*.8},${hy-10} L${-hr*.4},${hy+4} L0,${hy-12} L${hr*.4},${hy+3} L${hr*.8},${hy-10} L${hr},${hy+8} `:`M${-hr*1.0},${hy+18} L${-hr*.6},${hy+hr*.8} L${-hr*.3},${hy+hr*.66} L0,${hy+hr*.95} L${hr*.3},${hy+hr*.66} L${hr*.62},${hy+hr*.82} L${hr*1.0},${hy+18} `)+`C${hr*1.2},${hy-10} ${hr*1.2},${hy-hr*.6} ${hr*1.15},${hy-hr*.8} L${hr*.8},${hy-hr*.9} L${hr*.5},${hy-hr*1.3} L0,${hy-hr*1.15} L${-hr*.5},${hy-hr*1.32} L${-hr*.75},${hy-hr*.95} L${-hr*1.2},${hy-hr*.7} C${-hr*1.2},${hy-10} ${-hr*1.1},${hy} ${-hr},${hy+8}Z`,h.b,ln,2)}
  if(o.scarf){const q=w;P(c,`M8,${sh-2} C50,${sh-6+q} 80,${sh-26-q} 130,${sh-12+q*2} L134,${sh+12+q*2} C84,${sh+2-q} 50,${sh+24+q} 8,${sh+16}Z`,'#b92e36');P(c,`M-24,${sh-10} Q0,${sh+6} 24,${sh-10} L27,${sh+10} Q0,${sh+26} -27,${sh+10}Z`,'#de4148','#5e1420',2)}
  if(o.crutch){P(c,`M46,${sh+34} L58,0 M34,${sh+34} H58 M40,${hip-20} H62`,null,'#7a5636',8)}
  if(o.hold)plane(c,hand[0]+8,hand[1]-10,30,.2,.25,.4);c.restore()}
// 行軍剪影
function march(c,x,y,s,ph,col,o={}){c.save();c.translate(x,y);c.scale(s*(o.flip?-1:1),s);const a=Math.sin(ph*TAU),b=Math.cos(ph*TAU);c.translate(0,Math.abs(a)*5);
  for(const k of[-1,1]){const u=k*a;P(c,`M0,-95 L${u*22+6},${-50-Math.max(0,k*b)*8} L${u*34-4},${-4-Math.max(0,k*b)*14} h12`,null,col,13)}
  P(c,'M-15,-168 Q0,-180 15,-168 L18,-88 H-17Z',col,col,5);P(c,'M-16,-164 h-20 v48 h20Z',col,col,5);P(c,`M6,-158 L${20-a*6},-124 L${12},-138`,null,col,11);
  if(o.gun)P(c,'M-6,-118 L22,-236',null,col,6);P(c,'M3,-170 V-190',null,col,12);c.fillStyle=col;c.beginPath();c.arc(4,-198,16,0,TAU);c.fill();P(c,'M-19,-200 C-19,-232 26,-232 27,-200 L32,-196 H-22Z',col,col,2);
  if(o.flag){P(c,'M20,-120 L20,-380',null,col,6);const w=Math.sin(T0*5)*8;P(c,`M20,-378 C60,${-395+w} 90,${-360-w} 140,${-378+w} L140,${-300+w} C90,${-282-w} 60,${-316+w} 20,-300Z`,o.flag)}c.restore()}
let T0=0;
