// node render.js stills <outdir> [場景名:秒 ...]   |   node render.js film <outdir> [核心數] [只重算的片段，如 5,6,15]
const {chromium}=require('playwright'),{spawn}=require('child_process'),fs=require('fs'),path=require('path');
const FPS=24,[,,mode,out,...rest]=process.argv;fs.mkdirSync(out,{recursive:true});
async function page(b){const p=await b.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+path.join(__dirname,'film.html'));await p.evaluate(()=>Promise.all([document.fonts.load('50px kai','紙'),document.fonts.load('50px mincho','紙')]));return p}
const shot=(p,T,q)=>p.evaluate(([T,q])=>{const v=document.getElementById('v');render(v,T);return v.toDataURL('image/jpeg',q).split(',')[1]},[T,q]).then(s=>Buffer.from(s,'base64'));
(async()=>{const o={args:['--allow-file-access-from-files']};
if(mode==='stills'){const b=await chromium.launch(o),p=await page(b);const sc=await p.evaluate(()=>SC.map(s=>[s.n,s.d]));let a=0;const st={};for(const[n,d]of sc){st[n]=a;a+=d}console.log('total',a,JSON.stringify(st));
  const L=rest.length?rest.map(r=>r.split(':')):sc.map(([n,d])=>[n,d*.6]);for(const[n,t]of L){const t0=Date.now();fs.writeFileSync(`${out}/${String(sc.findIndex(s=>s[0]===n)).padStart(2,'0')}_${n}_${(+t).toFixed(1)}.jpg`,await shot(p,st[n]+ +t,.9));console.log(n,Date.now()-t0,'ms')}await b.close();return}
const N=+rest[0]||4;let total;{const b=await chromium.launch(o),p=await page(b);total=Math.round(await p.evaluate(()=>TOTAL)*FPS);await b.close()}
const K=N*6,jobs=[...Array(K)].map((_,i)=>[i,Math.floor(total*i/K),Math.floor(total*(i+1)/K)]).filter(([i])=>!rest[1]||rest[1].split(',').includes(String(i)));
await Promise.all([...Array(N)].map(async()=>{const b=await chromium.launch(o),p=await page(b);let j;while(j=jobs.shift()){const[i,f0,f1]=j,f=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',FPS,'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','14','-pix_fmt','yuv420p',`${out}/p${String(i).padStart(2,'0')}.mp4`],{stdio:['pipe','inherit','inherit']});
  for(let k=f0;k<f1;k++){const d=await shot(p,k/FPS,.95);if(!f.stdin.write(d))await new Promise(r=>f.stdin.once('drain',r))}f.stdin.end();await new Promise(r=>f.on('close',r));console.log('part',i,'done')}await b.close()}));
fs.writeFileSync(`${out}/list.txt`,[...Array(K)].map((_,i)=>`file 'p${String(i).padStart(2,'0')}.mp4'`).join('\n'))})();
