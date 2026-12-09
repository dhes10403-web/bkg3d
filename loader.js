/* 積木創作家 3D — 模組載入器
   Blogger 文章只需要貼兩行：
     <div id="bkg-root"></div>
     <script src="https://你的網址/loader.js"></script>
   載入器會依照 manifest.json 讀入 game.html、game.css 和 js/ 裡的每個模組，依序組合後執行。
   可以在 div 上加 data-base="https://模組資料夾網址/" 指定模組位置（預設是 loader.js 所在的資料夾），
   data-gas="Apps Script 網址" 這類原本的設定照樣有效。 */
(function(){
  'use strict';
  var me=document.currentScript;
  var ph=document.getElementById('bkg-root');
  if(!ph){ ph=document.createElement('div'); ph.id='bkg-root'; if(me&&me.parentNode) me.parentNode.insertBefore(ph,me); else document.body.appendChild(ph); }
  if(ph.getAttribute('data-bkg-loading')) return; ph.setAttribute('data-bkg-loading','1');
  var base=ph.getAttribute('data-base')||(me&&me.src?me.src.replace(/[?#].*$/,'').replace(/[^\/]*$/,''):'');
  if(base&&!/\/$/.test(base)) base+='/';
  var keep={}; for(var a=0;a<ph.attributes.length;a++){ var at=ph.attributes[a]; if(at.name!=='id'&&at.name!=='data-bkg-loading') keep[at.name]=at.value; }

  /* 先顯示一個輕量的霓虹載入畫面，不用等任何檔案 */
  ph.style.cssText='position:relative;width:100%;height:clamp(300px,78vh,780px);border-radius:14px;overflow:hidden;background:radial-gradient(circle at 50% 40%,#2a1450,#0a0618 70%);font-family:system-ui,-apple-system,"Noto Sans TC","Microsoft JhengHei",sans-serif;color:#fff';
  ph.innerHTML='<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:20px">'+
    '<div style="font-size:clamp(26px,6vw,46px);font-weight:900;letter-spacing:3px;color:#ffe6ff;text-shadow:0 0 8px #ff4fd8,0 0 22px #ff4fd8,0 0 40px #7a5cff">積木創作家 3D</div>'+
    '<div style="font-size:13px;letter-spacing:2px;color:#ffd6f5;opacity:.85;text-shadow:0 0 8px #ff4fd8">🎮 好祥玩遊戲工作室 製作</div>'+
    '<div data-l="msg" style="font-size:14px;opacity:.85">正在載入遊戲模組…</div>'+
    '<div style="width:min(320px,80%);height:8px;border-radius:6px;background:rgba(255,255,255,.12);overflow:hidden"><div data-l="bar" style="height:100%;width:3%;background:linear-gradient(90deg,#ff4fd8,#7a5cff,#33e1ff);box-shadow:0 0 12px #ff4fd8;transition:width .25s"></div></div>'+
    '<div data-l="sub" style="font-size:12px;opacity:.55;min-height:16px"></div></div>';
  function q(k){ return ph.querySelector('[data-l='+k+']'); }
  function prog(p,msg,sub){ var b=q('bar'); if(b) b.style.width=Math.max(3,Math.min(100,p))+'%'; if(msg!=null&&q('msg')) q('msg').textContent=msg; if(sub!=null&&q('sub')) q('sub').textContent=sub; }
  function fail(what,err){ prog(100,'❌ 無法載入遊戲：'+what,'');
    var s=q('sub'); if(s){ s.style.opacity='.85'; s.style.maxWidth='560px'; s.style.lineHeight='1.6';
      s.textContent='模組位置：'+base+'\n請確認：① 檔案都已上傳到這個網址；② 網址結尾有「/」；③ 主機允許跨網域讀取（GitHub＋jsDelivr、GitHub Pages、Netlify、Cloudflare Pages 都可以；Google 雲端硬碟不行）。'+(err?'\n（'+err+'）':''); s.style.whiteSpace='pre-line'; }
    var r=document.createElement('button'); r.textContent='🔄 重新載入'; r.style.cssText='margin-top:6px;padding:8px 18px;border-radius:20px;border:0;background:#ff4fd8;color:#fff;font-weight:bold;cursor:pointer';
    r.onclick=function(){ location.reload(); }; if(s&&s.parentNode) s.parentNode.appendChild(r); }
  function get(url,type){ return fetch(url,{cache:type==='nocache'?'no-cache':'default'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status+' '+url); return type==='json'||type==='nocache'?r.json():r.text(); }); }
  if(!window.fetch||!window.Promise){ fail('瀏覽器太舊，請更新 Chrome、Safari 或 Edge'); return; }

  /* 從 jsDelivr 載入 GitHub 倉庫時：先問 GitHub 最新的版本編號，直接讀那一版（jsDelivr 對固定版本不快取舊檔），
     這樣推上新版後玩家馬上拿到，不用等 CDN 快取過期。問不到就改讀 raw.githubusercontent（約 5 分鐘快取）。 */
  var gh=/^https:\/\/cdn\.jsdelivr\.net\/gh\/([^\/]+)\/([^\/@]+)@([^\/]+)\/(.*)$/.exec(base);
  var ready=Promise.resolve();
  if(gh&&!ph.getAttribute('data-base')){
    var path=gh[4];
    ready=fetch('https://api.github.com/repos/'+gh[1]+'/'+gh[2]+'/commits/'+gh[3],{headers:{Accept:'application/vnd.github.sha'},cache:'no-cache'})
      .then(function(r){ if(!r.ok) throw new Error('api '+r.status); return r.text(); })
      .then(function(sha){ sha=String(sha).trim(); if(!/^[0-9a-f]{40}$/.test(sha)) throw new Error('sha'); base='https://cdn.jsdelivr.net/gh/'+gh[1]+'/'+gh[2]+'@'+sha+'/'+path; })
      .catch(function(){ base='https://raw.githubusercontent.com/'+gh[1]+'/'+gh[2]+'/'+gh[3]+'/'+path; });
  }

  ready.then(function(){ return get(base+'manifest.json','nocache'); }).catch(function(e){ fail('找不到 manifest.json',e.message); throw e; }).then(function(M){
    var v='?v='+encodeURIComponent(M.build||M.v||''), mods=M.mods||[], total=0, got=0, done=0;
    mods.forEach(function(m){ total+=m.size||1; });
    prog(5,'正在載入遊戲模組…（0 / '+mods.length+'）','');
    var shell=Promise.all([get(base+M.html+v),get(base+M.css+v)]);
    var codes=mods.map(function(m){ return get(base+m.f+v).then(function(t){ got+=m.size||1; done++; prog(8+got/total*88,'正在載入遊戲模組…（'+done+' / '+mods.length+'）',m.n); return t; }); });
    return Promise.all([shell,Promise.all(codes)]).then(function(r){
      prog(97,'正在啟動…','');
      var html=r[0][0], css=r[0][1], code=r[1].join('\n');
      var st=document.createElement('style'); st.setAttribute('data-bkg','css'); st.textContent=css; document.head.appendChild(st);
      var tmp=document.createElement('div'); tmp.innerHTML=html; var root=tmp.querySelector('#bkg-root');
      if(!root) throw new Error('game.html 內容不正確');
      for(var k in keep) if(k!=='style') root.setAttribute(k,keep[k]);
      root.setAttribute('data-bkg-mod',M.v||'');
      ph.parentNode.replaceChild(root,ph);
      var s=document.createElement('script'); s.setAttribute('data-bkg','game'); s.text=code+'\n//# sourceURL=bkg-game-'+(M.v||'')+'.js'; document.body.appendChild(s);
    }).catch(function(e){ fail('模組下載失敗',e&&e.message); throw e; });
  }).catch(function(e){ if(window.console) console.error('[積木創作家 3D] 載入失敗',e); });
})();
