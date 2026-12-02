/* 積木創作家 3D 模組 02-survival：生存、裝備、物理、武器、工程機具 */

/* ================= 生存模式：物品 ================= */
var ITEMS={}, TOOLT={w:{n:'木',tier:1,speed:2,dur:60,col:'#b98a52'},s:{n:'石',tier:2,speed:4,dur:130,col:'#8c9196'},i:{n:'鐵',tier:3,speed:6,dur:250,col:'#dfe3e8'},c:{n:'水晶',tier:4,speed:9,dur:600,col:'#b07cff'},x:{n:'暗影',tier:3,speed:7,dur:400,col:'#7a4cff'}};
function IT(id,n,o){ var it={id:id,n:n,stack:64}; if(o) for(var k in o) it[k]=o[k]; ITEMS[id]=it; return it; }
BLK.forEach(function(b,i){ if(b&&i!==BEDROCK) IT('b'+i,b.n,{block:i}); });
IT('stick','木棍'); IT('coal','煤炭'); IT('iron','鐵錠'); IT('gold','金錠'); IT('crystal','水晶'); IT('shard','暗影晶'); IT('string','絲線'); IT('feather','羽毛');
IT('apple','蘋果',{food:4}); IT('rawmeat','生肉',{food:3}); IT('meat','熟肉',{food:8}); IT('goldapple','金蘋果',{food:10,heal:8}); IT('pie','南瓜派',{food:9}); IT('stew','燉肉湯',{food:12,stack:8}); IT('jam','蘋果醬',{food:6,stack:16});
IT('torch','火把',{piece:'TORCH'}); IT('door','木門',{piece:'DOOR',stack:16}); IT('bed','床',{piece:'BED',stack:1}); IT('ladder','梯子',{piece:'LADDER',stack:16}); IT('lamp','路燈',{piece:'LAMP',stack:16});
IT('bow','弓',{stack:1,bow:true,dur:200}); IT('arrow','箭');
[['pick','鎬',2],['axe','斧',3],['shovel','鏟',1.5],['sword','劍',0]].forEach(function(k){ ['w','s','i','c'].forEach(function(m){ var M=TOOLT[m]; IT(k[0]+'_'+m,M.n+k[1],{stack:1,tool:{kind:k[0],tier:M.tier,speed:M.speed,dur:M.dur,dmg:k[0]==='sword'?[0,4,5,7,8][M.tier]:k[2]+M.tier*0.5}}); }); });
IT('sword_x','暗影劍',{stack:1,tool:{kind:'sword',tier:3,speed:7,dur:400,dmg:10}});
/* 裝備：頭盔、胸甲、護腿、靴子 */
var ARMOR_T={c:{n:'布',col:0xf2f2ee,dur:60,pts:[1,2,2,1],mat:'b20'},g:{n:'金',col:0xf5c732,dur:90,pts:[2,4,3,1],mat:'gold'},i:{n:'鐵',col:0xc9ced4,dur:180,pts:[2,6,5,2],mat:'iron'},x:{n:'水晶',col:0xa77cf0,dur:320,pts:[3,7,6,3],mat:'crystal'}};
var ARMOR_S=[['helm','頭盔',5],['chest','胸甲',8],['legs','護腿',7],['boots','靴子',4]];
Object.keys(ARMOR_T).forEach(function(m){ ARMOR_S.forEach(function(sl,si){ IT(sl[0]+'_'+m,ARMOR_T[m].n+sl[1],{stack:1,armor:{slot:si,pts:ARMOR_T[m].pts[si],dur:ARMOR_T[m].dur,col:ARMOR_T[m].col}}); }); });
/* 可放置的裝飾積木 */
var DECO=[['BULB','燈泡'],['SPOT','探照燈'],['LIGHTBAR','警示燈條'],['NEON','霓虹燈條'],['HLIGHT','車頭燈'],['TLIGHT','車尾燈'],['TABLE','桌子'],['CHAIR','椅子'],['SHELF','書櫃'],['WIN4','窗戶'],['FENCE','柵欄'],['SIGN','告示牌'],['VASE','盆栽'],['BENCH','長椅'],['BARREL','木桶'],['FLAMP','立燈'],['TV','電視'],['SOFA','沙發'],['WARDROBE','衣櫃'],['CRATE','木箱'],['FLAG','旗子'],['BEACON','警示燈'],['STOVE','爐台'],['FRIDGE','冰箱'],['SINK','水槽'],['PIANO','鋼琴'],['FOUNTAIN','噴水池'],['GARAGE','車庫門'],['GLASS','玻璃牆']];
DECO.forEach(function(d){ IT('p_'+d[0],d[1],{piece:d[0],stack:16}); });
/* 載具組（放下就是一台可駕駛的載具） */
IT('kit_boat','小船',{kit:'boat',stack:1}); IT('kit_car','汽車',{kit:'car',stack:1}); IT('kit_heli','直升機',{kit:'heli',stack:1});
var PIECE_ITEM={TORCH:'torch',DOOR:'door',BED:'bed',LADDER:'ladder',LAMP:'lamp'}; DECO.forEach(function(d){ PIECE_ITEM[d[0]]='p_'+d[0]; });
function R_(o,n,ins,st,cat){ return {o:[o,n],i:ins,st:st,cat:cat}; }
var RECIPES=[
  R_('b7',4,[['b5',1]],0,'基礎'),R_('stick',4,[['b7',2]],0,'基礎'),R_('b18',1,[['b7',4]],0,'基礎'),R_('torch',4,[['coal',1],['stick',1]],0,'基礎'),R_('string',2,[['b20',1]],0,'基礎'),
  R_('b19',1,[['b8',8]],18,'基礎'),R_('b24',1,[['b7',8]],18,'基礎'),R_('bed',1,[['b20',3],['b7',3]],18,'基礎'),R_('door',1,[['b7',6]],18,'基礎'),R_('ladder',3,[['stick',7]],18,'基礎'),
  R_('pick_w',1,[['b7',3],['stick',2]],18,'工具'),R_('axe_w',1,[['b7',3],['stick',2]],18,'工具'),R_('shovel_w',1,[['b7',1],['stick',2]],18,'工具'),R_('sword_w',1,[['b7',2],['stick',1]],18,'武器'),
  R_('pick_s',1,[['b8',3],['stick',2]],18,'工具'),R_('axe_s',1,[['b8',3],['stick',2]],18,'工具'),R_('shovel_s',1,[['b8',1],['stick',2]],18,'工具'),R_('sword_s',1,[['b8',2],['stick',1]],18,'武器'),
  R_('pick_i',1,[['iron',3],['stick',2]],18,'工具'),R_('axe_i',1,[['iron',3],['stick',2]],18,'工具'),R_('shovel_i',1,[['iron',1],['stick',2]],18,'工具'),R_('sword_i',1,[['iron',2],['stick',1]],18,'武器'),
  R_('pick_c',1,[['crystal',3],['stick',2]],18,'工具'),R_('axe_c',1,[['crystal',3],['stick',2]],18,'工具'),R_('shovel_c',1,[['crystal',1],['stick',2]],18,'工具'),R_('sword_c',1,[['crystal',2],['stick',1]],18,'武器'),
  R_('sword_x',1,[['shard',3],['crystal',1],['iron',1],['stick',1]],18,'武器'),R_('bow',1,[['stick',3],['string',3]],18,'武器'),R_('arrow',4,[['stick',1],['b8',1],['feather',1]],18,'武器'),
  R_('b16',4,[['b3',4]],18,'方塊'),R_('b20',1,[['string',4]],18,'方塊'),R_('b21',2,[['b8',2],['b6',2]],18,'方塊'),R_('b25',1,[['b23',1],['torch',1]],18,'方塊'),
  R_('b26',1,[['iron',9]],18,'方塊'),R_('iron',9,[['b26',1]],0,'方塊'),R_('b27',1,[['gold',9]],18,'方塊'),R_('gold',9,[['b27',1]],0,'方塊'),R_('b28',1,[['crystal',4]],18,'方塊'),
  R_('b29',1,[['b7',6],['b20',3]],18,'方塊'),R_('b36',4,[['b4',4]],18,'方塊'),
  R_('b30',1,[['b20',1],['apple',1]],0,'方塊'),R_('b31',1,[['b20',1],['gold',1]],0,'方塊'),R_('b32',1,[['b20',1],['crystal',1]],0,'方塊'),R_('b33',1,[['b20',1],['b6',2]],0,'方塊'),R_('b34',1,[['b20',1],['coal',1]],0,'方塊'),
  R_('goldapple',1,[['apple',1],['gold',4]],18,'食物'),R_('pie',1,[['b23',1],['apple',1]],18,'食物'),R_('jam',2,[['apple',3]],18,'食物'),R_('stew',1,[['meat',2],['b23',1]],18,'食物'),
  R_('lamp',2,[['crystal',1],['iron',1]],18,'裝飾'),
  R_('p_TABLE',1,[['b7',4]],18,'裝飾'),R_('p_CHAIR',1,[['b7',3],['stick',2]],18,'裝飾'),R_('p_SHELF',1,[['b7',6]],18,'裝飾'),R_('p_WIN4',1,[['b13',4],['b7',2]],18,'裝飾'),
  R_('p_FENCE',3,[['stick',4],['b7',2]],18,'裝飾'),R_('p_SIGN',1,[['b7',3],['stick',1]],18,'裝飾'),R_('p_VASE',1,[['b17',2],['b6',1]],18,'裝飾'),R_('p_BENCH',1,[['b7',3],['stick',2]],18,'裝飾'),
  R_('p_BARREL',1,[['b7',4]],18,'裝飾'),R_('p_FLAMP',1,[['iron',1],['torch',1]],18,'裝飾'),R_('p_TV',1,[['iron',2],['b13',2],['crystal',1]],18,'裝飾'),R_('p_SOFA',1,[['b20',4],['b7',2]],18,'裝飾'),
  R_('p_WARDROBE',1,[['b7',8]],18,'裝飾'),R_('p_CRATE',1,[['b7',5]],18,'裝飾'),R_('p_FLAG',1,[['stick',3],['b20',2]],18,'裝飾'),R_('p_BEACON',1,[['iron',1],['torch',2]],18,'裝飾'),
  R_('p_STOVE',1,[['iron',3],['coal',2]],18,'裝飾'),R_('p_FRIDGE',1,[['iron',6]],18,'裝飾'),R_('p_SINK',1,[['iron',2],['b3',2]],18,'裝飾'),R_('p_PIANO',1,[['b7',6],['iron',1],['b34',1]],18,'裝飾'),
  R_('p_FOUNTAIN',1,[['b3',6],['crystal',1]],18,'裝飾'),R_('p_GARAGE',1,[['iron',6]],18,'裝飾'),R_('p_GLASS',1,[['b13',6]],18,'裝飾'),
  R_('p_BULB',2,[['iron',1],['b13',1],['torch',1]],18,'電器'),R_('p_SPOT',1,[['iron',2],['b13',1],['crystal',1]],18,'電器'),R_('p_LIGHTBAR',1,[['iron',2],['b30',1],['b32',1]],18,'電器'),
  R_('p_NEON',2,[['b13',2],['crystal',1]],18,'電器'),R_('p_HLIGHT',2,[['iron',1],['b13',1],['torch',1]],18,'電器'),R_('p_TLIGHT',2,[['iron',1],['b30',1]],18,'電器'),
  R_('kit_boat',1,[['b7',10],['iron',2]],18,'載具'),R_('kit_car',1,[['iron',8],['coal',4],['b13',2]],18,'載具'),R_('kit_heli',1,[['iron',12],['crystal',2],['b13',2]],18,'載具'),
  R_('iron',1,[['b10',1],['coal',1]],19,'熔爐'),R_('gold',1,[['b11',1],['coal',1]],19,'熔爐'),R_('b13',1,[['b4',1],['coal',1]],19,'熔爐'),R_('meat',1,[['rawmeat',1],['coal',1]],19,'熔爐'),
  R_('b3',1,[['b8',1],['coal',1]],19,'熔爐'),R_('b35',1,[['b3',1],['coal',1]],19,'熔爐'),R_('coal',1,[['b5',2]],19,'熔爐'),R_('b17',2,[['b4',2],['b2',2]],19,'熔爐')
];
Object.keys(ARMOR_T).forEach(function(m){ ARMOR_S.forEach(function(sl){ RECIPES.push(R_(sl[0]+'_'+m,1,[[ARMOR_T[m].mat,sl[2]]],18,'裝備')); }); });
/* ---- 圖示（原創像素繪製） ---- */
var iconCache={};
function iconURL(id){
  if(iconCache[id]) return iconCache[id];
  var c=document.createElement('canvas'); c.width=c.height=64; var x=c.getContext('2d'), it=ITEMS[id]; x.imageSmoothingEnabled=false;
  if(it&&it.block){ var b=BLK[it.block], TS=ATL.TS, src=ATL.canvas;
    function face(ti,a,bq,cc,d,e,f,shade){ x.save(); x.setTransform(a,bq,cc,d,e,f); x.drawImage(src,(ti%ATL.cols)*TS,Math.floor(ti/ATL.cols)*TS,TS,TS,0,0,TS,TS); if(shade){ x.fillStyle='rgba(0,0,0,'+shade+')'; x.fillRect(0,0,TS,TS); } x.restore(); }
    face(b.t[0],0.82,0.41,-0.82,0.41,32,6,0); face(b.t[1],0.82,0.41,0,0.9,6,19,0.25); face(b.t[1],0.82,-0.41,0,0.9,32,32,0.1);
  } else {
    var P=function(col,px,py,w,h){ x.fillStyle=col; x.fillRect(px*4,py*4,w*4,h*4); };
    if(id==='stick'){ for(var i=0;i<10;i++) P('#7a5532',3+i,12-i,2,2); }
    else if(id==='coal'){ P('#222',4,5,8,7); P('#444',5,6,3,2); P('#111',9,9,3,3); }
    else if(id==='iron'||id==='gold'){ var cc2=id==='iron'?['#dfe3e8','#aab0b8']:['#ffd23a','#d9a21a']; P(cc2[1],2,7,12,5); P(cc2[0],3,6,10,4); P('#fff',4,6,4,1); }
    else if(id==='crystal'){ P('#c98cff',7,2,2,12); P('#c98cff',5,4,6,8); P('#e9ccff',6,5,2,5); }
    else if(id==='shard'){ P('#3a1f6a',6,2,4,12); P('#5a2fa0',4,5,8,6); P('#5ff0ff',7,6,2,2); }
    else if(id==='apple'||id==='goldapple'){ var ac=id==='apple'?'#e03a2a':'#ffcf33'; P(ac,3,5,10,9); P(ac,4,4,8,11); P('#7a5532',7,2,2,3); P('#4b9f4a',9,2,3,2); P('#fff',5,6,2,2); }
    else if(id==='rawmeat'||id==='meat'){ var mc=id==='rawmeat'?['#f08a8a','#c85a5a']:['#a8622a','#7a4018']; P(mc[0],3,4,9,8); P(mc[1],4,10,7,2); P('#f2f2ee',11,9,3,2); P('#f2f2ee',12,8,2,4); }
    else if(id==='torch'){ P('#7a5532',7,6,2,9); P('#ffd23a',6,2,4,4); P('#ff8a20',7,3,2,2); }
    else if(id==='door'){ P('#9a6233',4,1,8,14); P('#7a4a22',5,2,6,5); P('#7a4a22',5,8,6,6); P('#ffd23a',10,8,1,1); }
    else if(id==='bed'){ P('#7a5532',1,9,14,3); P('#f2f2ee',2,7,5,2); P('#4a7ad0',7,6,8,3); P('#7a5532',1,6,1,7); P('#7a5532',14,8,1,5); }
    else if(id==='ladder'){ P('#9a6233',4,1,2,14); P('#9a6233',10,1,2,14); for(var j=2;j<15;j+=3) P('#b98a52',6,j,4,1); }
    else if(id==='lamp'){ P('#5b5e5c',7,4,2,11); P('#5b5e5c',5,2,6,2); P('#fff4c0',6,4,4,3); }
    else if(id==='string'){ for(var q=0;q<12;q++) P('#eeeeee',2+q,8+Math.round(Math.sin(q*0.9)*2),1,1); P('#ddd',2,7,2,3); }
    else if(id==='feather'){ for(var q2=0;q2<10;q2++){ P('#f4f4f4',3+q2,12-q2,2,2); P('#dcdcdc',4+q2,12-q2,1,1); } P('#bbb',2,13,2,1); }
    else if(id==='bow'){ for(var q3=0;q3<11;q3++){ var bx2=3+Math.round(Math.sin(q3/10*Math.PI)*5); P('#8a5a2a',bx2,2+q3,2,2); } P('#eee',3,3,1,11); }
    else if(id==='arrow'){ for(var q4=0;q4<9;q4++) P('#8a5a2a',4+q4,11-q4,1,1); P('#b0b4ba',12,2,2,2); P('#b0b4ba',13,3,1,2); P('#f2f2ee',3,11,2,2); P('#f2f2ee',2,12,2,2); }
    else if(id==='pie'){ P('#c98a3a',2,7,12,6); P('#e8892a',3,6,10,3); P('#f2c27a',4,6,1,1); P('#f2c27a',8,6,1,1); P('#a86a2a',2,12,12,1); }
    else if(id==='stew'){ P('#8a5a2a',2,8,12,5); P('#7a4018',3,7,10,2); P('#c86a3a',5,7,2,1); P('#e8892a',9,7,2,1); }
    else if(id==='jam'){ P('#cfe7f5',4,3,8,11); P('#d0231a',5,6,6,7); P('#7a5532',4,2,8,2); }
    else if(it&&it.armor){ var ac2='#'+('00000'+it.armor.col.toString(16)).slice(-6), sl=it.armor.slot;
      if(sl===0){ P(ac2,3,4,10,5); P(ac2,3,9,2,3); P(ac2,11,9,2,3); P('rgba(0,0,0,.25)',3,8,10,1); }
      else if(sl===1){ P(ac2,2,3,12,4); P(ac2,4,7,8,7); P('rgba(0,0,0,.2)',7,3,2,3); }
      else if(sl===2){ P(ac2,4,3,8,3); P(ac2,4,6,3,8); P(ac2,9,6,3,8); }
      else { P(ac2,3,7,3,5); P(ac2,10,7,3,5); P(ac2,2,11,5,3); P(ac2,9,11,5,3); } }
    else if(it&&it.kit){ var kc={boat:'#f4f4f4',car:'#d0231a',heli:'#f4f4f4'}[it.kit]; if(it.kit==='boat'){ P('#5a9ad8',0,13,16,3); P(kc,2,9,12,4); P(kc,4,13,8,1); P('#d0231a',7,4,1,5); P('#d0231a',8,4,3,2); }
      else if(it.kit==='car'){ P(kc,2,7,12,5); P(kc,4,4,7,3); P('#bfe6ff',5,5,5,2); P('#222',3,11,3,3); P('#222',10,11,3,3); }
      else { P(kc,4,7,8,6); P('#bfe6ff',9,8,3,3); P('#444',1,4,14,1); P('#444',7,5,2,2); P(kc,0,9,4,2); P('#444',4,13,8,1); } }
    else if(it&&it.piece&&window.__thumbURL&&window.__thumbURL[it.piece]){ iconCache[id]=window.__thumbURL[it.piece]; return iconCache[id]; }
    else if(it&&it.tool){ var k=id.split('_'), M=TOOLT[k[1]]; for(var h=0;h<9;h++) P('#7a5532',4+h,12-h,2,2);
      if(k[0]==='pick'){ P(M.col,4,2,9,2); P(M.col,3,3,2,3); P(M.col,12,3,2,3); }
      else if(k[0]==='axe'){ P(M.col,9,2,4,6); P(M.col,8,3,2,3); }
      else if(k[0]==='shovel'){ P(M.col,10,1,4,4); P(M.col,11,5,2,1); }
      else { for(var g=0;g<8;g++) P(M.col,6+g,9-g,3,2); P('#5b3a1e',4,10,5,1); if(k[1]==='x') P('#5ff0ff',9,6,1,1); } }
    else if({powder:'⚫',pistol:'\uD83D\uDD2B',ammo:'\uD83D\uDD38',grenade:'\uD83E\uDDE8',tnt:'\uD83D\uDCA3',rocketl:'\uD83D\uDE80',rocket:'\uD83D\uDD3A',nuke:'☢\uFE0F',lighter:'\uD83D\uDD25',extinguisher:'\uD83E\uDDEF',coin:'\uD83E\uDE99'}[id]){ x.font='44px sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText({powder:'⚫',pistol:'\uD83D\uDD2B',ammo:'\uD83D\uDD38',grenade:'\uD83E\uDDE8',tnt:'\uD83D\uDCA3',rocketl:'\uD83D\uDE80',rocket:'\uD83D\uDD3A',nuke:'☢\uFE0F',lighter:'\uD83D\uDD25',extinguisher:'\uD83E\uDDEF',coin:'\uD83E\uDE99'}[id],32,36); }
    else { x.fillStyle='#ccc'; x.fillRect(16,16,32,32); var tmp=c.toDataURL(); return tmp; }
  }
  iconCache[id]=c.toDataURL(); return iconCache[id];
}
/* ---- 背包 ---- */
var inv=new Array(36).fill(null), sel=0, invPick=-1;
function stackOf(id){ return (ITEMS[id]&&ITEMS[id].stack)||64; }
function addItem(id,n){
  var st=stackOf(id), i;
  for(i=0;i<36&&n>0;i++){ var s=inv[i]; if(s&&s.id===id&&s.n<st&&!ITEMS[id].tool){ var a=Math.min(n,st-s.n); s.n+=a; n-=a; } }
  for(i=0;i<36&&n>0;i++){ if(!inv[i]){ var a2=Math.min(n,st); inv[i]={id:id,n:a2}; if(ITEMS[id].tool) inv[i].d=ITEMS[id].tool.dur; n-=a2; } }
  renderHotbar(); if(invOpen) renderInv(); return n;
}
function countItem(id){ var n=0; inv.forEach(function(s){ if(s&&s.id===id) n+=s.n; }); return n; }
function takeItem(id,n){ for(var i=35;i>=0&&n>0;i--){ var s=inv[i]; if(s&&s.id===id){ var a=Math.min(n,s.n); s.n-=a; n-=a; if(!s.n) inv[i]=null; } } renderHotbar(); }
function selItem(){ return inv[sel]; }
function useSel(n){ var s=inv[sel]; if(!s) return; s.n-=n||1; if(s.n<=0) inv[sel]=null; renderHotbar(); }
function wearSel(){ var s=inv[sel]; if(!s||!ITEMS[s.id].tool) return; s.d--; if(s.d<=0){ inv[sel]=null; snd('err'); toast(ITEMS[s.id].n+' 壞掉了'); } renderHotbar(); }
/* ---- 掉落物 ---- */
var drops=[], itemMat=new T.MeshStandardMaterial({map:ATL.tex,roughness:0.7}), spriteCache={};
function dropItem(id,n,x,y,z){
  var it=ITEMS[id], o;
  if(it.block){ var g=new T.BoxGeometry(0.8,0.8,0.8), b=BLK[it.block], uv=g.attributes.uv, order=[1,1,0,2,1,1];
    for(var f=0;f<6;f++){ var u=ATL.uv(b.t[order[f]]); for(var k=0;k<4;k++){ var vi=f*4+k; uv.setXY(vi,u[0]+(u[2]-u[0])*uv.getX(vi),u[1]+(u[3]-u[1])*uv.getY(vi)); } }
    o=new T.Mesh(g,itemMat); o.castShadow=true; }
  else { if(!spriteCache[id]){ var tl=new T.TextureLoader().load(iconURL(id)); tl.magFilter=T.NearestFilter; spriteCache[id]=new T.SpriteMaterial({map:tl}); } o=new T.Sprite(spriteCache[id]); o.scale.set(1.1,1.1,1.1); }
  o.position.set(x,y,z); scene.add(o);
  drops.push({id:id,n:n,obj:o,x:x,y:y,z:z,vy:4,vx:(Math.random()-0.5)*2,vz:(Math.random()-0.5)*2,age:0});
}
function dropsUpdate(dt){
  for(var i=drops.length-1;i>=0;i--){ var d=drops[i]; d.age+=dt;
    var g=groundAt(d.x,d.z,d.y); if(d.y>g+0.01||d.vy>0){ d.vy-=20*dt; d.y=Math.max(g,d.y+d.vy*dt); d.x+=d.vx*dt; d.z+=d.vz*dt; if(d.y<=g){ d.vy=0; d.vx=d.vz=0; } }
    d.obj.position.set(d.x,d.y+0.6+Math.sin(d.age*3)*0.12,d.z); d.obj.rotation.y+=dt*1.5;
    if(S.walking&&!S.driving&&d.age>0.5&&Math.abs(hero.pos.x-d.x)<2.2&&Math.abs(hero.pos.z-d.z)<2.2&&d.y>hero.pos.y-1.5&&d.y<hero.pos.y+4.5){ var left=addItem(d.id,d.n); if(left<d.n){ snd('pick'); d.n=left; if(!left){ scene.remove(d.obj); drops.splice(i,1); continue; } } }
    if(d.age>300){ scene.remove(d.obj); drops.splice(i,1); }
  }
}
/* ---- 破壞裂痕 ---- */
var crackTex=(function(){ var a=[]; for(var s=0;s<5;s++){ var c=document.createElement('canvas'); c.width=c.height=32; var x=c.getContext('2d'), r=rng(5); x.strokeStyle='rgba(0,0,0,0.75)'; x.lineWidth=1.5; for(var k=0;k<(s+1)*3;k++){ x.beginPath(); var px=16+(r()-.5)*10, py=16+(r()-.5)*10; x.moveTo(px,py); x.lineTo(px+(r()-.5)*(10+s*5),py+(r()-.5)*(10+s*5)); x.stroke(); } var t=new T.CanvasTexture(c); t.magFilter=T.NearestFilter; a.push(t); } return a; })();
var crack=new T.Mesh(new T.BoxGeometry(VS+0.04,VH+0.04,VS+0.04),new T.MeshBasicMaterial({map:crackTex[0],transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
crack.visible=false; scene.add(crack);
/* ---- 怪物：暗影怪（原創） ---- */
var mobs=[], nextMid=1, mobEye=new T.MeshStandardMaterial({color:0x5ff0ff,emissive:0x5ff0ff,emissiveIntensity:1.6});
function buildMob(){
  var g=new T.Group(), body=0x2b2440, dark=0x1c1730, legs=[];
  var torso=box(1.3,1.7,0.9,body,0,2.25,0); g.add(torso);
  var head=new T.Mesh(new T.SphereGeometry(0.72,10,8),SM({color:dark,roughness:0.9})); head.position.set(0,3.55,0.05); head.scale.set(1,0.9,1); head.castShadow=true; g.add(head);
  [-0.28,0.28].forEach(function(x){ var e=new T.Mesh(new T.BoxGeometry(0.22,0.12,0.05),mobEye); e.position.set(x,3.6,0.7); g.add(e); });
  for(var i=0;i<5;i++){ var sp=box(0.18,0.5,0.18,dark,(i-2)*0.28,4.25,-0.1); sp.rotation.z=(i-2)*0.25; g.add(sp); }
  [-0.85,0.85].forEach(function(x){ var pv=new T.Group(); pv.position.set(x,2.95,0); pv.add(box(0.35,1.5,0.35,dark,0,-0.7,0)); g.add(pv); legs.push(pv); });
  [-0.35,0.35].forEach(function(x){ var pv=new T.Group(); pv.position.set(x,1.4,0); pv.add(box(0.45,1.4,0.5,dark,0,-0.7,0)); g.add(pv); legs.push(pv); });
  return {obj:g,legs:legs};
}
function spawnMob(x,y,z){ var b=buildMob(), m={id:nextMid++,obj:b.obj,legs:b.legs,x:x,y:y,z:z,yaw:Math.random()*6.3,hp:16,cd:0,ph:0,hurt:0,kx:0,kz:0,fade:0,vy:0}; m.obj.traverse(function(o){ o.userData.mid=m.id; if(o.isMesh) pickables.push(o); }); scene.add(m.obj); mobs.push(m); return m; }
function removeMob(m){ scene.remove(m.obj); mobs.splice(mobs.indexOf(m),1); pickables=pickables.filter(function(o){ return o.userData.mid!==m.id; }); }
function mobUpdate(m,dt){
  var dx=hero.pos.x-m.x, dz=hero.pos.z-m.z, dist=Math.hypot(dx,dz), chase=S.mode==='survival'&&!hero.dead&&dist<26&&!S.driving;
  if(!isNight()||S.mode!=='survival'){ m.fade+=dt; m.obj.scale.setScalar(Math.max(0.01,1-m.fade/2)); if(m.fade>2){ removeMob(m); return; } }
  if(dist>150){ removeMob(m); return; }
  if(chase) m.yaw=Math.atan2(dx,dz); else if(Math.random()<dt*0.4) m.yaw+=(Math.random()-0.5)*2;
  var spd=chase?3.4:1.2, nx=m.x+Math.sin(m.yaw)*spd*dt+m.kx*dt, nz=m.z+Math.cos(m.yaw)*spd*dt+m.kz*dt; m.kx*=Math.pow(0.02,dt); m.kz*=Math.pow(0.02,dt);
  if(chase&&dist<1.6){ nx=m.x; nz=m.z; }
  var g=groundAt(nx,nz,m.y+VH);
  if(g<=m.y+VH+0.05){ var blocked=false; for(var cy=Math.floor((Math.max(g,m.y)+0.05)/PH);cy<=Math.floor((Math.max(g,m.y)+3.8)/PH);cy++) if(isSolid(Math.floor(nx),cy,Math.floor(nz))){ blocked=true; break; } if(!blocked){ m.x=nx; m.z=nz; if(g>m.y+0.3) m.vy=12; } else m.yaw+=1.2*dt*10; }
  else m.yaw+=Math.PI/2;
  var gy=groundAt(m.x,m.z,m.y+0.5); m.vy-=30*dt; m.y+=m.vy*dt; if(m.y<=gy){ m.y=gy; m.vy=0; }
  m.ph+=dt*spd*3; var sw=Math.sin(m.ph)*0.6; m.legs[0].rotation.x=chase?-1.2:sw; m.legs[1].rotation.x=chase?-1.2:-sw; m.legs[2].rotation.x=-sw; m.legs[3].rotation.x=sw;
  m.obj.position.set(m.x,m.y,m.z); m.obj.rotation.y=m.yaw;
  if(m.hurt>0){ m.hurt-=dt; m.obj.position.y+=0.1; }
  m.cd-=dt;
  if(chase&&dist<2.4&&Math.abs(hero.pos.y-m.y)<3&&m.cd<=0){ m.cd=1.2; hurtHero(3,m.x,m.z); }
}
var mobT=0;
function mobSpawner(dt){
  mobT-=dt; if(mobT>0) return; mobT=2.5;
  if(S.mode!=='survival'||!isNight()||mobs.length>=7||hero.dead) return;
  var a=Math.random()*Math.PI*2, r=24+Math.random()*16, x=hero.pos.x+Math.cos(a)*r, z=hero.pos.z+Math.sin(a)*r;
  var vx=Math.floor(x/VS), vz=Math.floor(z/VS); if(!chunks.get(ckey(Math.floor(vx/CH),Math.floor(vz/CH)))) return;
  var sy=surfaceY(vx,vz); if((sy+1)*VH<WATERY+0.5) return;
  if(nearLight(x,z,16)) return;
  spawnMob(vx*VS+1,(sy+1)*VH,vz*VS+1);
}
/* ---- 光源（火把、路燈） ---- */
var lightPool=[], lightT=0, LCOL={lamp:0xffd27a,bulb:0xfff0c0,head:0xfff6e0,tail:0xff3020,beacon:0xff9020,siren:0xff3030,neon:0xffffff,spot:0xfff6e0,torch:0xffb060,vox:0xffc070};
for(var li=0;li<8;li++){ var pl_=new T.PointLight(0xffb060,0,18,2); scene.add(pl_); lightPool.push(pl_); }
var spotPool=[]; for(var si_=0;si_<3;si_++){ var sp_=new T.SpotLight(0xfff6e0,0,70,0.42,0.55,1.2); scene.add(sp_); scene.add(sp_.target); spotPool.push(sp_); }
var _wp=new V3(), _wd=new V3(), _q=new T.Quaternion();
function lightOn(p){ var d=DEF[p.t]; if(p.t==='TORCH') return true; return !!(d&&d.sw&&p.on!==false); }
function lightCands(){
  var L=[];
  function addObj(p,o){ var d=DEF[p.t], lt=p.t==='TORCH'?'torch':d.ltype; o.updateMatrixWorld(true); o.getWorldPosition(_wp); o.getWorldQuaternion(_q); _wd.set(0,0,1).applyQuaternion(_q);
    var yo=lt==='lamp'?(p.t==='LAMP'?8.6:4.1):lt==='bulb'?0.8:lt==='beacon'?0.4:lt==='spot'?0.75:0.4;
    var col=lt==='neon'?COLORS[p.c]:lt==='siren'?(Math.sin(clock*7)>0?0xff3030:0x3060ff):LCOL[lt]||0xffb060;
    L.push({d:Math.hypot(_wp.x-focus.x,_wp.z-focus.z),x:_wp.x+_wd.x*0.5,y:_wp.y+yo,z:_wp.z+_wd.z*0.5,col:col,spot:lt==='spot'||lt==='head',dir:_wd.clone(),lt:lt}); }
  pieces.forEach(function(p){ if(p.obj&&lightOn(p)) addObj(p,p.obj); });
  if(veh) veh.items.forEach(function(it){ if(it.obj&&lightOn(it)) addObj(it,it.obj); });
  if(typeof NET!=='undefined'&&NET.remotes) for(var rid in NET.remotes){ var RV=NET.remotes[rid].vh; if(RV&&RV.items&&RV.g.visible!==false) RV.items.forEach(function(it){ if(it.obj&&it.obj.parent&&lightOn(it)) addObj(it,it.obj); }); }
  if(typeof fireCands==='function') fireCands(L);
  lightVox.forEach(function(k){ var a=k.split(','), x=a[0]*VS+1, y=a[1]*VH+1.2, z=a[2]*VS+1; L.push({d:Math.hypot(x-focus.x,z-focus.z),x:x,y:y,z:z,col:LCOL.vox}); });
  return L.filter(function(a){ return a.d<70; }).sort(function(a,b){ return a.d-b.d; });
}
function nearLight(x,z,r){ var hit=false; lightVox.forEach(function(k){ if(hit) return; var a=k.split(','); if(Math.hypot(a[0]*VS+1-x,a[2]*VS+1-z)<r) hit=true; }); pieces.forEach(function(p){ if(!hit&&lightOn(p)&&Math.hypot(p.x-x,p.z-z)<r) hit=true; }); return hit; }
function netRemoteVeh42(){ if(typeof NET==='undefined'||!NET.remotes) return false; for(var k in NET.remotes) if(NET.remotes[k].vh) return true; return false; }
function lightsUpdate(dt){
  lightT-=dt; var fast=!!veh||netRemoteVeh42(); if(lightT>0&&!fast) return; lightT=0.3;
  var L=lightCands(), inten=0.45+curTheme.night*1.7, pts=L.filter(function(a){ return !a.spot||a.lt==='head'; }), sps=L.filter(function(a){ return a.spot; });
  lightPool.forEach(function(l,i){ var a=pts[i]; if(a){ l.position.set(a.x,a.y,a.z); l.color.setHex(a.col); l.intensity=a.lt==='head'?inten*0.5:inten; l.distance=a.lt==='neon'||a.lt==='tail'?10:18; } else l.intensity=0; });
  /* 車頭燈與探照燈：投射光束；車頭燈成對時合併成一道 */
  var used=0, heads=sps.filter(function(a){ return a.lt==='head'; }), spots=sps.filter(function(a){ return a.lt==='spot'; }), beams=[];
  if(heads.length){ var hx=0,hy=0,hz=0; heads.forEach(function(a){ hx+=a.x; hy+=a.y; hz+=a.z; }); var n=heads.length; beams.push({x:hx/n,y:hy/n,z:hz/n,dir:heads[0].dir,k:1+Math.min(1,(n-1)*0.4)}); }
  spots.forEach(function(a){ beams.push({x:a.x,y:a.y,z:a.z,dir:a.dir,k:1.3}); });
  spotPool.forEach(function(sl,i){ var b=beams[i]; if(b){ sl.position.set(b.x,b.y,b.z); sl.target.position.set(b.x+b.dir.x*20,b.y+b.dir.y*20-2,b.z+b.dir.z*20); sl.target.updateMatrixWorld(); sl.intensity=(0.5+curTheme.night*2.6)*b.k; } else sl.intensity=0; });
}
/* ---- 戰鬥與生命 ---- */
var atkCd=0;
function curDmg(){ var s=selItem(); return s&&ITEMS[s.id].tool?ITEMS[s.id].tool.dmg:1; }
function attackAt(h){
  if(atkCd>0) return true; atkCd=0.38;
  if(h.mid!==undefined){ var m=mobs.find(function(q){ return q.id===h.mid; }); if(!m) return false; m.hp-=curDmg(); m.hurt=0.25; var a=Math.atan2(m.x-hero.pos.x,m.z-hero.pos.z); m.kx=Math.sin(a)*10; m.kz=Math.cos(a)*10; m.vy=6; snd('hit'); wearSel();
    if(m.hp<=0){ killMob(m); } return true; }
  if(h.aid!==undefined){ var an=animals.find(function(q){ return q.id===h.aid; }); if(!an) return false; if(an.kind==='cat'||an.kind==='dog'){ toast('寵物很可愛，不能攻擊'); return true; }
    an.hp=(an.hp===undefined?ANIM_HP[an.kind]:an.hp)-curDmg(); an.flee=3; an.yaw=Math.atan2(an.x-hero.pos.x,an.z-hero.pos.z); an.moving=true; an.timer=3; snd('hit'); wearSel();
    if(an.hp<=0){ var dr=ANIM_DROP[an.kind]||[]; dr.forEach(function(q){ dropItem(q[0],q[1],an.x,an.y+0.8,an.z); }); removeAnimal(an.id); changed(); snd('remove'); } return true; }
  return false;
}
var ANIM_HP={chicken:4,pig:10,cow:10,sheep:8,duck:4,rabbit:3,cat:6,dog:8};
var ANIM_DROP={chicken:[['rawmeat',1],['feather',2]],pig:[['rawmeat',2]],cow:[['rawmeat',3]],sheep:[['b20',2],['rawmeat',1]],duck:[['rawmeat',1]],rabbit:[['rawmeat',1]]};
var hurtFlash=0;
function hurtHero(d,fx,fz,noArmor){
  if(S.mode!=='survival'||hero.dead||hero.inv>0) return; if(!noArmor){ var ap=armorPts(); d=Math.max(0.5,d*(1-Math.min(0.8,ap*0.04))); wearArmor(); } hero.hp=Math.max(0,Math.round((hero.hp-d)*2)/2); buzz(40); hero.inv=0.5; hurtFlash=0.35; snd('hurt');
  if(fx!==undefined){ var a=Math.atan2(hero.pos.x-fx,hero.pos.z-fz); hero.pos.x+=Math.sin(a)*1.2; hero.pos.z+=Math.cos(a)*1.2; hero.vy=7; if(heroSolid(hero.pos.x,hero.pos.y,hero.pos.z)){ hero.pos.x-=Math.sin(a)*1.2; hero.pos.z-=Math.cos(a)*1.2; } }
  if(hero.hp<=0) die(); renderStats();
}
function onLand(fall){ var vox=fall/VH; if(vox>3.4) hurtHero(Math.floor(vox-3),undefined,undefined,true); }
function die(){ hero.dead=true; primaryDown=false; $('.bkg-dead').classList.add('open'); if(document.pointerLockElement) document.exitPointerLock(); }
function respawn(){ hero.dead=false; hero.hp=20; hero.food=20; hero.exh=0; $('.bkg-dead').classList.remove('open'); var sp=hero.spawn?new V3(hero.spawn[0],hero.spawn[1],hero.spawn[2]):findSpawn(); spawnHeroAt(sp.x,sp.z); renderStats(); }
function statsUpdate(dt){
  if(S.mode!=='survival'||hero.dead) return;
  hero.inv=Math.max(0,hero.inv-dt); atkCd=Math.max(0,atkCd-dt);
  while(hero.exh>=4){ hero.exh-=4; if(hero.food>0) hero.food--; renderStats(); }
  if(hero.food>=18&&hero.hp<20){ hero.regenT+=dt; if(hero.regenT>3){ hero.regenT=0; hero.hp++; hero.exh+=1.5; renderStats(); } }
  if(hero.food<=0){ hero.starveT+=dt; if(hero.starveT>4){ hero.starveT=0; if(hero.hp>1){ hero.hp--; hurtFlash=0.3; renderStats(); } } }
}
/* ---- 生存互動：破壞、放置、使用 ---- */
var primaryDown=false, primaryPt=null, brk={k:null,p:0,need:1};
function reachOK(h){ if(!h) return false; var e=new V3(hero.pos.x,hero.pos.y+3.6,hero.pos.z); return h.point.distanceTo(e)<11.5; }
function breakTime(t){ var b=BLK[t]; if(b.hard<0) return -1; var s=selItem(), tl=s&&ITEMS[s.id].tool, time=b.hard;
  if(tl&&tl.kind===b.tool) time/=tl.speed; if(b.tier>0&&b.tool==='pick'&&(!tl||tl.kind!=='pick'||tl.tier<b.tier)) time*=3.3; return Math.max(0.05,time); }
function canHarvest(t){ var b=BLK[t]; if(!(b.tier>0&&b.tool==='pick')) return true; var s=selItem(), tl=s&&ITEMS[s.id].tool; return !!(tl&&tl.kind==='pick'&&tl.tier>=b.tier); }
function survivalPrimary(dt){
  if(!primaryDown||hero.dead||invOpen){ brk.k=null; crack.visible=false; $('.bkg-breakbar').style.display='none'; return; }
  var h=primaryPt?hitAt(primaryPt[0],primaryPt[1]):hitAt(null,null);
  if(!h||!reachOK(h)){ brk.k=null; crack.visible=false; $('.bkg-breakbar').style.display='none'; return; }
  if(h.mid!==undefined||h.aid!==undefined){ attackAt(h); return; }
  var k, need;
  if(h.voxel){ k='v'+h.voxel.join(','); need=breakTime(h.vtype); if(need<0){ crack.visible=false; return; } }
  else if(h.pid!==undefined){ k='p'+h.pid; var bp=pieces.get(h.pid); need=bp&&DEF[bp.t].crop?0.1:0.5; }
  else return;
  if(brk.k!==k){ brk.k=k; brk.p=0; brk.need=need; }
  brk.p+=dt; var fr=Math.min(1,brk.p/brk.need);
  if(h.voxel){ crack.visible=true; crack.position.set(h.voxel[0]*VS+VS/2,h.voxel[1]*VH+VH/2,h.voxel[2]*VS+VS/2); crack.material.map=crackTex[Math.min(4,Math.floor(fr*5))]; }
  var bb=$('.bkg-breakbar'); bb.style.display='block'; bb.firstChild.style.width=(fr*100)+'%';
  if(Math.random()<dt*6) snd('dig');
  if(brk.p>=brk.need){
    brk.k=null; crack.visible=false; bb.style.display='none'; hero.exh+=0.05;
    if(h.voxel){ var t=h.vtype, b=BLK[t], cx=h.voxel[0]*VS+1, cy=h.voxel[1]*VH+0.6, cz=h.voxel[2]*VS+1;
      setVoxel(h.voxel[0],h.voxel[1],h.voxel[2],0); flushUrgent(); snd('break'); buzz(12);
      if(canHarvest(t)){ var dp=b.drop===undefined?'b'+t:(typeof b.drop==='number'?(b.drop?'b'+b.drop:null):b.drop); if(dp) dropItem(dp,1,cx,cy,cz);
        if(t===6){ var r=Math.random(); if(r<0.08) dropItem('apple',1,cx,cy,cz); else if(r<0.14) dropItem('stick',1,cx,cy,cz); }
        if(t===1&&Math.random()<0.14) dropItem('seeds',1,cx,cy,cz); }
      var s=selItem(); if(s&&ITEMS[s.id].tool&&ITEMS[s.id].tool.kind!=='sword') wearSel();
      settleAbove(h.voxel[0],h.voxel[1],h.voxel[2]); collapseNear(cx,cy,cz,4);
      changed();
    } else { var p=pieces.get(h.pid); if(p&&pickupVehicle(p)) return; if(p&&DEF[p.t].crop){ var cp=p.obj.position.clone(); removePiece(p.id); cropDrops(p,cp.x,cp.y+0.6,cp.z); snd('break'); return; } if(p){ var di=PIECE_ITEM[p.t]; var pos=p.obj.position.clone(); removePiece(p.id); rebuildLadders(); if(di) dropItem(di,1,pos.x,pos.y+0.6,pos.z); snd('break'); collapseNear(pos.x,pos.y,pos.z,4); } }
  }
}
function settleAbove(vx,vy,vz){ for(var y=vy+1;y<WH;y++){ var t=getVoxel(vx,y,vz); if(t!==4) break; setVoxel(vx,y,vz,0); var yy=y-1; while(yy>0&&!getVoxel(vx,yy-1,vz)) yy--; setVoxel(vx,yy,vz,4); } flushUrgent(); }
function stationNear(t){ var vx=Math.floor(hero.pos.x/VS), vy=Math.floor(hero.pos.y/VH), vz=Math.floor(hero.pos.z/VS); for(var x=-3;x<=3;x++) for(var y=-2;y<=3;y++) for(var z=-3;z<=3;z++) if(getVoxel(vx+x,vy+y,vz+z)===t) return true; return false; }
function survivalSecondary(cx,cy){
  if(hero.dead) return; var h=cx===null?hitAt(null,null):hitAt(cx,cy), s=selItem(), it=s&&ITEMS[s.id];
  if(h&&reachOK(h)){
    if(h.vid!==undefined){ villTap(cx===null?null:cx,cy); return; }
    if(h.mid!==undefined||h.aid!==undefined){ attackAt(h); return; }
    if(h.voxel&&(h.vtype===18||h.vtype===19)&&!(it&&it.block&&keys.ShiftLeft)){ openInv(h.vtype); return; }
    if(h.voxel&&h.vtype===24&&!(it&&it.block&&keys.ShiftLeft)){ openInv(0,h.voxel.join(',')); return; }
    if(h.pid!==undefined){ var sp=pieces.get(h.pid); if(sp&&DEF[sp.t].text&&!(it&&(it.block||it.piece))){ editText(sp); return; } }
    if(h.pid!==undefined){ var ep=pieces.get(h.pid); if(ep&&DEF[ep.t].equip&&!(it&&(it.block||it.piece||it.kit))){ var grp=connected(ep.id,true,600); openEquip(grp?grp.map(function(id){ return pieces.get(id); }):[ep],false); return; } }
    if(h.pid!==undefined){ var lp=pieces.get(h.pid); if(lp&&isSw(lp.t)&&!(it&&(it.block||it.piece||it.kit))){ toggleLight(lp); return; } }
    if(h.pid!==undefined){ var mp=pieces.get(h.pid); if(mp&&mp.t==='MERCHANT'){ openTrade(mp); return; } }
    if(h.pid!==undefined){ var p=pieces.get(h.pid); if(p&&p.t==='BED'){ hero.spawn=[hero.pos.x,hero.pos.y,hero.pos.z]; if(isNight()){ S.time=0.02; toast('睡了一覺，天亮了！已設定重生點'); } else toast('已設定重生點（晚上才能睡覺）'); return; } }
  }
  if(it&&(it.plant||(it.tool&&it.tool.kind==='hoe'))&&h&&reachOK(h)&&tryFarm(h,it)) return;
  if(it&&it.bow){ shootBow(); return; }
  if(it&&it.weapon&&S.walking){ if(S.weapon!==it.weapon) selWeapon(it.weapon); fireWeapon(cx,cy); return; }
  if(it&&it.armor){ equipSel(); return; }
  if(it&&it.food){ if(hero.food>=20&&!it.heal){ toast('現在不餓'); return; } hero.food=Math.min(20,hero.food+it.food); if(it.heal) hero.hp=Math.min(20,hero.hp+it.heal); useSel(1); snd('eat'); renderStats(); return; }
  if(!it) return; if(!h||!reachOK(h)){ if(it.block||it.piece||it.kit) toast('太遠了，靠近一點再放'); return; }
  if(it.block){ var v=voxelTarget(h); if(v&&voxelFree(v)){ setVoxel(v[0],v[1],v[2],it.block); flushUrgent(); if(it.block===18) tutFlags.table=true; achStats.placed++; if(achStats.placed>=100) ach('build100'); useSel(1); snd('place'); changed(); } return; }
  if(it.kit){ placeKit(it.kit,h); return; }
  if(it.piece){ var r=((Math.round(-cam.theta/(Math.PI/2))%4)+4)%4; r=(r+2)%4; var pl=placementFor(h,it.piece,r); if(pl){ addPiece({t:it.piece,x:pl.x,y:pl.y,z:pl.z,r:r,c:DEF[it.piece].dc||0,m:DEF[it.piece].dt||0}); useSel(1); snd('place'); rebuildLadders(); if(DEF[it.piece].text){ var np=pieces.get(nextId-1); if(np) editText(np); } } else toast('這裡放不下'); }
}
/* ---- 自然生成動物 ---- */
function maybeSpawnAnimals(ch){
  if(spawnedChunks.has(ch.k)) return; spawnedChunks.add(ch.k); if(netAnimNear(ch)>=50) return;
  var r=h32(ch.cx,ch.cz,1,S.seed+9); if(r>0.4) return;
  var mid=colInfo(ch.cx*CH+8,ch.cz*CH+8); if(mid.biome==='desert'||mid.biome==='city') return;
  var kinds=mid.biome==='snow'?['rabbit','sheep']:['pig','cow','sheep','chicken','rabbit'], kind=kinds[Math.floor(h32(ch.cx,ch.cz,2,S.seed+9)*kinds.length)], n=2+Math.floor(r*8);
  for(var i=0;i<n;i++){ var lx=Math.floor(h32(ch.cx,ch.cz,10+i,S.seed)*CH), lz=Math.floor(h32(ch.cx,ch.cz,20+i,S.seed)*CH), vx=ch.cx*CH+lx, vz=ch.cz*CH+lz, sy=surfaceY(vx,vz), t=getVoxel(vx,sy,vz);
    if((t===1||t===14)&&(sy+1)*VH>WATERY+0.3&&!getVoxel(vx,sy+1,vz)) addAnimal(kind,vx*VS+1,(sy+1)*VH,vz*VS+1); }
}

/* ---- 震動回饋 ---- */
function buzz(ms){ try{ if(S.vibe!==false&&navigator.vibrate&&window.matchMedia&&window.matchMedia('(pointer: coarse)').matches) navigator.vibrate(ms); }catch(e){ bkgErr(e,'w_surv'); } }
/* ---- 怪物掉落 ---- */
function killMob(m){ ach('mob'); if(Math.random()<0.6) dropItem('shard',1,m.x,m.y+1,m.z); if(Math.random()<0.5) dropItem('string',1+Math.floor(Math.random()*2),m.x,m.y+1,m.z); if(Math.random()<0.25) dropItem('coal',1,m.x,m.y+1,m.z); if(Math.random()<0.15) dropItem('arrow',2,m.x,m.y+1,m.z); removeMob(m); snd('remove'); }
/* ---- 裝備 ---- */
hero.armor=[null,null,null,null];
function armorPts(){ var p=0; hero.armor.forEach(function(a){ if(a) p+=ITEMS[a.id].armor.pts; }); return p; }
function wearArmor(){ var broke=false; hero.armor.forEach(function(a,i){ if(!a) return; a.d--; if(a.d<=0){ hero.armor[i]=null; broke=true; toast(ITEMS[a.id].n+' 壞掉了'); } }); if(broke) armorVisual(); renderStats(); }
function equipSel(){ var s=inv[sel]; if(!s) return; var a=ITEMS[s.id].armor; var old=hero.armor[a.slot]; hero.armor[a.slot]={id:s.id,d:s.d!==undefined?s.d:a.dur}; inv[sel]=old?{id:old.id,n:1,d:old.d}:null; armorVisual(); renderHotbar(); renderStats(); snd('pick'); toast('已裝備 '+ITEMS[s.id].n); }
function armorVisual(){
  var g=hero.obj; if(!g) return; var u=g.userData;
  (u.armorParts||[]).forEach(function(m){ if(m.parent) m.parent.remove(m); }); u.armorParts=[];
  function add(par,w,h,d,col,x,y,z){ var m=new T.Mesh(new T.BoxGeometry(w,h,d),SM({color:col,roughness:0.35,metalness:0.4})); m.position.set(x,y,z); m.castShadow=true; par.add(m); u.armorParts.push(m); }
  var A=hero.armor;
  if(A[0]){ var c0=ITEMS[A[0].id].armor.col; add(g,1.08,0.5,1.08,c0,0,3.82,0); add(g,1.08,0.5,0.12,c0,0,3.5,-0.5); }
  if(A[1]){ var c1=ITEMS[A[1].id].armor.col; add(g,1.45,1.25,0.86,c1,0,2.35,0); add(u.armL,0.46,0.5,0.52,c1,0,-0.2,0); add(u.armR,0.46,0.5,0.52,c1,0,-0.2,0); }
  if(A[2]){ var c2=ITEMS[A[2].id].armor.col; add(u.legL,0.62,0.95,0.68,c2,0,-0.55,0); add(u.legR,0.62,0.95,0.68,c2,0,-0.55,0); }
  if(A[3]){ var c3=ITEMS[A[3].id].armor.col; add(u.legL,0.64,0.45,0.82,c3,0,-1.42,0.06); add(u.legR,0.64,0.45,0.82,c3,0,-1.42,0.06); }
}
/* ---- 弓箭 ---- */
var arrows=[], bowCd=0;
var arrowGeo=(function(){ var g=new T.BoxGeometry(0.08,0.08,1.4); return g; })(), arrowMat=SM({color:0x8a5a2a,roughness:0.7});
function shootBow(){
  if(bowCd>0) return; if(countItem('arrow')<=0){ toast('沒有箭了（工作台：木棍＋碎石＋羽毛）'); snd('err'); return; }
  takeItem('arrow',1); bowCd=0.55;
  var d=new V3(); camera.getWorldDirection(d); var o=fpActive()?camera.position.clone():new V3(hero.pos.x,hero.pos.y+3.4,hero.pos.z);
  if(!fpActive()){ var hh=hitAt(null,null,200); if(hh) d=hh.point.clone().sub(o).normalize(); }
  var m=new T.Mesh(arrowGeo,arrowMat); m.position.copy(o).addScaledVector(d,1); scene.add(m);
  arrows.push({m:m,v:d.clone().multiplyScalar(48),age:0,stuck:false});
  var s=inv[sel]; if(s&&ITEMS[s.id].bow){ s.d=(s.d===undefined?ITEMS[s.id].dur:s.d)-1; if(s.d<=0){ inv[sel]=null; toast('弓壞掉了'); } } renderHotbar(); snd('jump');
}
function arrowsUpdate(dt){
  bowCd=Math.max(0,bowCd-dt);
  for(var i=arrows.length-1;i>=0;i--){ var a=arrows[i]; a.age+=dt;
    if(!a.stuck){ var steps=3; for(var k=0;k<steps&&!a.stuck;k++){ var h=dt/steps; a.v.y-=14*h; a.m.position.addScaledVector(a.v,h);
        var p=a.m.position; if(isSolid(Math.floor(p.x),Math.floor(p.y/PH),Math.floor(p.z))){ a.stuck=true; break; }
        for(var j=0;j<mobs.length;j++){ var mb=mobs[j]; if(Math.abs(p.x-mb.x)<0.9&&Math.abs(p.z-mb.z)<0.9&&p.y>mb.y&&p.y<mb.y+4.3){ mb.hp-=7; mb.hurt=0.25; ach('bow'); mb.kx=a.v.x*0.2; mb.kz=a.v.z*0.2; snd('hit'); if(mb.hp<=0) killMob(mb); a.age=99; break; } }
        for(j=0;j<animals.length&&a.age<99;j++){ var an=animals[j]; if(an.kind==='cat'||an.kind==='dog') continue; if(Math.abs(p.x-an.x)<0.8&&Math.abs(p.z-an.z)<0.8&&p.y>an.y&&p.y<an.y+an.h){ attackAt({aid:an.id}); a.age=99; break; } }
        if(a.age>=99) break; }
      a.m.lookAt(a.m.position.clone().add(a.v)); }
    if(a.age>(a.stuck?12:6)){ if(a.stuck&&a.age<99&&Math.random()<0.5) dropItem('arrow',1,a.m.position.x,a.m.position.y,a.m.position.z); scene.remove(a.m); arrows.splice(i,1); }
  }
}
/* ---- 箱子 ---- */
var chestStore=new Map(), openChestKey=null;
function onChestRemoved(k,vx,vy,vz){ var c=chestStore.get(k); if(c){ c.forEach(function(s){ if(s) dropItem(s.id,s.n,vx*VS+1,vy*VH+1,vz*VS+1); }); chestStore.delete(k); } }
function chestOf(k){ var c=chestStore.get(k); if(!c){ c=new Array(27).fill(null); chestStore.set(k,c); } return c; }
/* ---- 載具組 ---- */
function placeKit(kind,h){
  var list=KITS[kind](); var st=stampOf(list.map(function(a){ return {t:a[0],x:a[1],y:a[2],z:a[3],r:a[4]||0,c:a[5]||0,m:a[6]||0,txt:a[7]||undefined,ex:a[8]||undefined}; }));
  var k=((Math.round(-cam.theta/(Math.PI/2))%4)+4)%4; for(var i=0;i<(k+2)%4;i++) stampRot(st);
  var pl=stampPlacement(h,st); if(!pl){ toast('這裡放不下'); return; }
  stampPlace(st,pl.x,pl.y,pl.z); useSel(1); snd('place'); toast((kind==='boat'?'小船放在水上才能開':kind==='heli'?'直升機：靠近駕駛座按 E 起飛':'汽車：靠近駕駛座按 E 上車')+'（破壞任何一塊可收回）');
}
function pickupVehicle(p){
  if(S.mode!=='survival') return false; var ids=connected(p.id,true,400); if(!ids) return false;
  var seat=false, eng=null; ids.forEach(function(id){ var q=pieces.get(id); if(DEF[q.t].seat) seat=true; var e=DEF[q.t].engine; if(e&&(eng!=='air')) eng=e; });
  if(!seat||!eng) return false;
  var hasT=ids.some(function(id){ var q=pieces.get(id); return q&&q.t==='TMA'; }), hasL=ids.some(function(id){ var q=pieces.get(id); return q&&q.t==='LEDBOARD'; });
  var pos=p.obj.position.clone(); ids.forEach(function(id){ removePiece(id,true); }); changed();
  dropItem(eng==='air'?'kit_heli':eng==='sea'?'kit_boat':hasT?'kit_tma':hasL?'kit_warn':'kit_car',1,pos.x,pos.y+1,pos.z); snd('break'); return true;
}

/* ================= 農耕 ================= */
IT('seeds','小麥種子',{plant:'W'}); IT('wheat','小麥'); IT('carrot','胡蘿蔔',{food:3,plant:'C'}); IT('bread','麵包',{food:6});
['w','s','i','c'].forEach(function(m){ var M=TOOLT[m]; IT('hoe_'+m,M.n+'鋤頭',{stack:1,tool:{kind:'hoe',tier:M.tier,speed:M.speed,dur:M.dur,dmg:1}}); });
RECIPES.push(R_('bread',1,[['wheat',3]],0,'食物'),R_('hoe_w',1,[['b7',2],['stick',2]],18,'工具'),R_('hoe_s',1,[['b8',2],['stick',2]],18,'工具'),R_('hoe_i',1,[['iron',2],['stick',2]],18,'工具'),R_('hoe_c',1,[['crystal',2],['stick',2]],18,'工具'),R_('b20',1,[['wheat',4]],18,'方塊'));
function cropAt(x,y,z){ var f=null; pieces.forEach(function(p){ if(!f&&DEF[p.t].crop&&p.x===x&&p.y===y&&p.z===z) f=p; }); return f; }
function tryFarm(h,it){
  if(!h||!h.voxel||h.normal.y<0.5) return false;
  var v=h.voxel, t=h.vtype;
  if(it.tool&&it.tool.kind==='hoe'){ if((t===1||t===2)&&!getVoxel(v[0],v[1]+1,v[2])){ setVoxel(v[0],v[1],v[2],37); flushUrgent(); wearSel(); snd('dig'); ach('till'); changed(); } else toast('鋤頭要對著草地或泥土的上面使用'); return true; }
  if(it.plant){ if(t!==37){ toast('要先用鋤頭把地翻成耕地'); return true; } var x=v[0]*VS, y=(v[1]+1)*VPL, z=v[2]*VS; if(cropAt(x,y,z)||getVoxel(v[0],v[1]+1,v[2])){ toast('這裡已經種了'); return true; }
    addPiece({t:'CROP_'+it.plant+'0',x:x,y:y,z:z,r:0,c:12,m:0}); useSel(1); snd('place'); ach('plant'); changed(); return true; }
  return false;
}
var growT=0;
function cropsUpdate(dt){
  growT-=dt; if(growT>0) return; growT=2;
  var list=[]; pieces.forEach(function(p){ if(DEF[p.t].crop) list.push(p); });
  list.forEach(function(p){ var d=DEF[p.t], below=voxAtPlate(p.x,p.y-1,p.z);
    if(below!==37){ removePiece(p.id,true); if(S.mode==='survival') dropItem(d.crop==='W'?'seeds':'carrot',1,p.x+1,p.y*PH+0.5,p.z+1); changed(); return; }
    if(d.stage<3&&Math.random()<(isNight()?0.025:0.045)*(typeof seasonGrow==='function'?seasonGrow():1)){ var np=pdata(p); np.t='CROP_'+d.crop+(d.stage+1); np.id=p.id; removePiece(p.id,true); addPiece(np,true); changed(); }
  });
}
function cropDrops(p,x,y,z){
  var d=DEF[p.t];
  if(d.crop==='W'){ if(d.stage===3){ dropItem('wheat',1+Math.floor(Math.random()*2),x,y,z); ach('harvest'); } dropItem('seeds',d.stage===3?1+Math.floor(Math.random()*2):1,x,y,z); }
  else { dropItem('carrot',d.stage===3?2+Math.floor(Math.random()*2):1,x,y,z); if(d.stage===3) ach('harvest'); }
}

/* ================= 成就 ================= */
var ACH=[['wood','第一塊原木','採集原木'],['table','工匠起步','做出工作台'],['pick','開始挖礦','做出第一把鎬'],['iron','鐵器時代','煉出鐵錠'],['crystal','閃亮發現','找到水晶'],['armor','全副武裝','穿上任何盔甲'],['fish','第一條魚','用釣竿釣到東西'],['mob','好鄰居','和村民聊天'],['bow','神射手','用弓箭射中目標'],['till','農夫入門','用鋤頭翻土'],['plant','播種','種下第一顆種子'],['harvest','豐收','收成成熟的作物'],['drive','上路囉','開車上路'],['crash','碰！','撞車'],['night','熬過黑夜','在生存模式撐過一整晚'],['build100','小小建築師','放下 100 塊積木或方塊'],['walk1k','探險家','走完 1000 公尺'],['light','點亮夜晚','開關電燈'],['share','分享達人','產生分享碼']];
var achDone={}; try{ achDone=JSON.parse(localStorage.getItem(LS+'ach')||'{}')||{}; }catch(e){ bkgErr(e,'w_v6'); }
var achStats={placed:0,walked:0};
function ach(id){ if(achDone[id]) return; var a=ACH.find(function(q){ return q[0]===id; }); if(!a) return; achDone[id]=Date.now(); try{ localStorage.setItem(LS+'ach',JSON.stringify(achDone)); }catch(e){ bkgErr(e,'w_v6'); }
  var b=$('.bkg-achpop'); b.innerHTML=''; var t=document.createElement('b'); t.textContent='\uD83C\uDFC6 成就解鎖：'+a[1]; var d=document.createElement('span'); d.textContent=a[2]; b.appendChild(t); b.appendChild(d); b.classList.add('show'); clearTimeout(b._t); b._t=setTimeout(function(){ b.classList.remove('show'); },3200); snd('pick'); renderAchBtn(); }
function renderAchBtn(){ var n=Object.keys(achDone).length; $('[data-act=ach]').textContent='\uD83C\uDFC6 成就 '+n+'/'+ACH.length; }
function showAch(){ var L=$('.bkg-achlist'); L.innerHTML=''; ACH.forEach(function(a){ var r=document.createElement('div'); r.className='bkg-achrow'+(achDone[a[0]]?' done':''); var i=document.createElement('i'); i.textContent=achDone[a[0]]?'\uD83C\uDFC6':'\uD83D\uDD12'; var t=document.createElement('b'); t.textContent=a[1]; var s=document.createElement('span'); s.textContent=a[2]; r.appendChild(i); r.appendChild(t); r.appendChild(s); L.appendChild(r); }); $('.bkg-achpanel').classList.add('open'); }

/* ================= 新手教學（生存） ================= */
var TUT=[
  ['走走看','用 WASD 或左下搖桿移動，滑鼠／手指拖曳看四周',function(){ return tutMoved>12; }],
  ['砍樹','對準樹幹按住（手機按住畫面或 ⛏），採集 3 個原木',function(){ return countItem('b5')>=3||countItem('b7')>=4; }],
  ['做木板和木棍','打開背包 \uD83C\uDF92（I 鍵），把原木做成木板，再做木棍',function(){ return countItem('stick')>=2||countItem('b18')>0||tutFlags.table; }],
  ['工作台','合成工作台並放在地上（選取後右鍵／✋）',function(){ return tutFlags.table||stationNear(18); }],
  ['木鎬','站在工作台旁打開背包，做一把木鎬',function(){ return ['pick_w','pick_s','pick_i','pick_c'].some(function(k){ return countItem(k)>0; }); }],
  ['挖石頭','用鎬挖 5 個碎石（石頭在地表下方或山壁）',function(){ return countItem('b8')>=5||countItem('pick_s')>0; }],
  ['石鎬與火把','做石鎬；找黑色斑點的煤礦，做火把照亮夜晚',function(){ return countItem('torch')>0&&(countItem('pick_s')>0||countItem('pick_i')>0); }],
  ['過夜準備','蓋個小屋並插火把；剪羊毛（打羊）做床可以直接睡到天亮',function(){ return countItem('bed')>0||tutFlags.night||tutFlags.shelter; }]
];
var tutStep=-1, tutMoved=0, tutFlags={}, tutLastPos=null;
function tutStart(){ tutStep=0; tutMoved=0; tutFlags={}; renderTut(); }
function renderTut(){ var e=$('.bkg-tut'); if(tutStep<0||tutStep>=TUT.length||S.mode!=='survival'){ e.style.display='none'; return; } e.style.display='block'; e.querySelector('b').textContent='\uD83D\uDCD8 教學 '+(tutStep+1)+'/'+TUT.length+'：'+TUT[tutStep][0]; e.querySelector('span').textContent=TUT[tutStep][1]; }
var tutT=0;
function tutUpdate(dt){
  if(S.walking&&!S.driving){ if(tutLastPos){ var d=Math.hypot(hero.pos.x-tutLastPos.x,hero.pos.z-tutLastPos.z); if(d<5){ tutMoved+=d; achStats.walked+=d*0.4; if(achStats.walked>=1000) ach('walk1k'); } } tutLastPos=hero.pos.clone(); }
  tutT-=dt; if(tutT>0) return; tutT=0.5;
  if(countItem('b5')>0) ach('wood'); if(countItem('b18')>0||stationNear(18)) ach('table'); if(['pick_w','pick_s','pick_i','pick_c'].some(function(k){ return countItem(k)>0; })) ach('pick'); if(countItem('iron')>0) ach('iron'); if(countItem('crystal')>0) ach('crystal'); if(hero.armor&&hero.armor.some(Boolean)) ach('armor');
  if(tutStep<0||tutStep>=TUT.length||S.mode!=='survival') return;
  if(TUT[tutStep][2]()){ tutStep++; snd('pick'); if(tutStep>=TUT.length){ toast('\uD83C\uDF89 教學完成！接著去找鐵礦、做盔甲、種田、合成汽車吧'); } else toast('✅ 完成！下一步：'+TUT[tutStep][0]); renderTut(); }
}
var nightSeen=false;
function nightWatch(){ if(S.mode!=='survival') return; if(isNight()) nightSeen=true; else if(nightSeen&&S.time<0.2){ nightSeen=false; if(!hero.dead){ ach('night'); tutFlags.night=true; } } }

/* ================= 小地圖與地點標記 ================= */
var markers=[], mmOn=true, mmT=0, mmCanvas=null, mmCtx=null, navTarget=null;
function mmInit(){ mmCanvas=$('.bkg-mm canvas'); mmCtx=mmCanvas.getContext('2d'); }
function mmUpdate(dt){
  var box=$('.bkg-mm'), show=mmOn&&(S.mode==='survival'||S.walking||S.driving);
  box.style.display=show?'block':'none'; if(!show) return;
  var p=S.driving&&veh?veh.pos:hero.pos, vx0=Math.floor(p.x/VS), vz0=Math.floor(p.z/VS), vy0=Math.floor(p.y/VH);
  $('.bkg-coord').textContent='X '+vx0+'　Y '+vy0+'　Z '+vz0+(navTarget?'　→ '+navTarget.n+' '+Math.round(Math.hypot(navTarget.x-p.x,navTarget.z-p.z)/VS)+' 格':'');
  mmT-=dt; if(mmT>0) { drawMMOverlay(p); return; } mmT=0.5;
  var N=48, img=mmCtx.createImageData(N,N), d=img.data;
  for(var i=0;i<N;i++) for(var j=0;j<N;j++){
    var vx=vx0-N/2+i, vz=vz0-N/2+j, c=chunks.get(ckey(Math.floor(vx/CH),Math.floor(vz/CH))), col=0x223040, h=0;
    if(c){ var lx=vx-c.cx*CH, lz=vz-c.cz*CH, base=(lx*CH+lz)*WH; for(var y=WH-1;y>=0;y--){ var t=c.data[base+y]; if(t){ col=BLK[t].sc; h=y; break; } } if(h<SEA){ col=0x3d7fd0; } }
    var sh=c?Math.max(0.55,Math.min(1.25,0.7+(h-SEA)*0.025)):1, k=(j*N+i)*4;
    d[k]=Math.min(255,((col>>16)&255)*sh); d[k+1]=Math.min(255,((col>>8)&255)*sh); d[k+2]=Math.min(255,(col&255)*sh); d[k+3]=255;
  }
  mmBase=img; drawMMOverlay(p);
}
var mmBase=null;
function drawMMOverlay(p){
  if(!mmBase) return; var x=mmCtx, N=48; x.putImageData(mmBase,0,0);
  var vx0=p.x/VS, vz0=p.z/VS;
  function dot(mx,mz,col,r){ var px=mx-vx0+N/2, pz=mz-vz0+N/2, edge=false; if(px<2||pz<2||px>N-2||pz>N-2){ var a=Math.atan2(pz-N/2,px-N/2); px=N/2+Math.cos(a)*(N/2-2); pz=N/2+Math.sin(a)*(N/2-2); edge=true; } x.fillStyle=col; x.fillRect(Math.round(px)-r,Math.round(pz)-r,r*2,r*2); return edge; }
  var sp=hero.spawn||null; if(sp) dot(sp[0]/VS,sp[2]/VS,'#ff5bb0',1);
  markers.forEach(function(m){ dot(m.x/VS,m.z/VS,m===navTarget?'#ffe000':'#ff3b30',1); });
  if(navTarget&&markers.indexOf(navTarget)<0) dot(navTarget.x/VS,navTarget.z/VS,'#ffe000',2);
  if(veh===null) pieces.forEach(function(q){ if(DEF[q.t]&&DEF[q.t].seat&&Math.abs(q.x/VS-vx0)<24&&Math.abs(q.z/VS-vz0)<24) dot(q.x/VS,q.z/VS,'#4cd2ff',1); });
  var a=-cam.theta; x.save(); x.translate(N/2,N/2); x.rotate(a); x.fillStyle='#fff'; x.strokeStyle='#000'; x.lineWidth=0.6; x.beginPath(); x.moveTo(0,-3.5); x.lineTo(2.4,2.5); x.lineTo(0,1.2); x.lineTo(-2.4,2.5); x.closePath(); x.fill(); x.stroke(); x.restore();
}
function renderMarkers(){
  var L=$('.bkg-mklist'); L.innerHTML=''; if(!markers.length){ var e=document.createElement('div'); e.className='bkg-mkempty'; e.textContent='還沒有標記。走到喜歡的地方按「標記目前位置」。'; L.appendChild(e); return; }
  markers.forEach(function(m,i){ var r=document.createElement('div'); r.className='bkg-slot'; var s=document.createElement('span'); var p=S.walking?hero.pos:cam.target; s.textContent='\uD83D\uDCCD '+m.n+'（'+Math.round(Math.hypot(m.x-p.x,m.z-p.z)/VS)+' 格）';
    var g=document.createElement('button'); g.textContent=S.mode==='creative'?'前往':(navTarget===m?'取消導航':'導航'); g.onclick=function(){ if(S.mode==='creative'){ if(S.walking&&!S.driving) spawnHeroAt(m.x,m.z,m.y); cam.target.set(m.x,m.y,m.z); closeMenu(); } else { navTarget=navTarget===m?null:m; renderMarkers(); } };
    var del=document.createElement('button'); del.textContent='刪除'; del.onclick=function(){ markers.splice(i,1); if(navTarget===m) navTarget=null; renderMarkers(); changed(); };
    r.appendChild(s); r.appendChild(g); r.appendChild(del); L.appendChild(r); });
}
function addMarker(){ var p=S.driving&&veh?veh.pos:(S.walking?hero.pos:cam.target); ask('幫這個地點取個名字：',function(v){ if(v===null) return; markers.push({n:(v||'地點'+(markers.length+1)).slice(0,16),x:+p.x.toFixed(1),y:+p.y.toFixed(1),z:+p.z.toFixed(1)}); renderMarkers(); changed(); toast('已標記'); },'我的基地'); }

/* ================= 分享碼 ================= */
function b64u(bytes){ var s=''; for(var i=0;i<bytes.length;i+=8192) s+=String.fromCharCode.apply(null,bytes.subarray(i,i+8192)); return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }
function unb64u(str){ str=str.replace(/-/g,'+').replace(/_/g,'/'); while(str.length%4) str+='='; var s=atob(str), a=new Uint8Array(s.length); for(var i=0;i<s.length;i++) a[i]=s.charCodeAt(i); return a; }
function encodeCode(obj){
  var bytes=new TextEncoder().encode(JSON.stringify(obj));
  if(window.CompressionStream){ var cs=new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw')); return new Response(cs).arrayBuffer().then(function(b){ return 'BK2.'+b64u(new Uint8Array(b)); }); }
  return Promise.resolve('BK1.'+b64u(bytes));
}
function decodeCode(code){
  code=(code||'').replace(/\s+/g,''); var m=/^(BK[12])\.([A-Za-z0-9_-]+)$/.exec(code); if(!m) return Promise.reject(new Error('格式不對'));
  var bytes=unb64u(m[2]);
  if(m[1]==='BK1') return Promise.resolve(JSON.parse(new TextDecoder().decode(bytes)));
  if(!window.DecompressionStream) return Promise.reject(new Error('這個瀏覽器不支援解壓縮，請改用新版 Chrome／Safari／Edge'));
  var ds=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new Response(ds).text().then(function(t){ return JSON.parse(t); });
}
function stampCodeObj(st){ return {k:'stamp',v:1,i:st.items.map(function(it){ var r=[it.t,it.dx,it.dy,it.dz,it.r,it.c,it.m]; if(it.txt||it.on===false||it.ex) { r.push(it.txt||0); r.push(it.on===false?0:1); } if(it.ex) r.push(it.ex); return r; }),a:st.animals||[]}; }
function codeBox(title,text,mode){
  var b=$('.bkg-codebox'); b.querySelector('h3').textContent=title; var ta=b.querySelector('textarea'); ta.value=text||''; ta.readOnly=mode==='show';
  b.querySelector('.bkg-cbcopy').style.display=mode==='show'?'':'none'; b.querySelector('.bkg-cbload').style.display=mode==='paste'?'':'none';
  b.querySelector('.bkg-cbinfo').textContent=mode==='show'?('共 '+text.length+' 個字元。複製後貼在部落格文章或留言裡，讀者在選單按「貼上分享碼」就能載入。'):'把別人給你的分享碼貼在這裡（BK1. 或 BK2. 開頭）。';
  b.classList.add('open'); if(document.pointerLockElement) document.exitPointerLock(); setTimeout(function(){ try{ if(mode==='paste') ta.focus(); else ta.select(); }catch(e){ bkgErr(e,'w_v6'); } },50);
}
function shareStamp(){ if(!stamp){ toast('先用 \uD83D\uDCD1 複製工具點選一個作品'); return; } encodeCode(stampCodeObj(stamp)).then(function(c){ codeBox('作品分享碼',c,'show'); ach('share'); }); }
function shareWorld(){ var o=JSON.parse(snapshot(false)); o.k='world'; o.mk=markers; encodeCode(o).then(function(c){ codeBox('世界分享碼',c,'show'); ach('share'); }); }
function loadCode(text){
  decodeCode(text).then(function(o){
    if(o.k==='stamp'){ if(S.mode==='survival'){ toast('作品代碼要在沙盒無限建造模式放置，請先切換到沙盒無限建造模式'); return; }
      if(S.walking) setWalking(false); setTool('clone');
      var list=o.i.filter(function(r){ return DEF[r[0]]; }).map(function(r){ var q={t:r[0],x:r[1],y:r[2],z:r[3],r:r[4]||0,c:r[5]||0,m:r[6]||0}; if(r[7]) q.txt=r[7]; if(r[8]===0) q.on=false; if(r[9]) q.ex=r[9]; return q; });
      if(!list.length){ toast('代碼裡沒有可用的積木'); return; } var st=stampOf(list); st.animals=o.a||[]; stamp=st; renderOpts(); refreshUndo(); closeCodeBox(); closeMenu(); toast('已載入作品（'+list.length+' 塊），點地面放置');
    } else if(o.k==='world'||o.p){ closeCodeBox(); closeMenu(); safeLoad(o,'世界分享碼',function(){ if(Array.isArray(o.mk)){ markers=o.mk.filter(function(m){ return m&&isFinite(m.x)&&isFinite(m.z); }); renderMarkers(); } hist=[]; redo=[]; refreshUndo(); toast('✅ 已載入分享的世界（原本的世界已備份）'); }); }
    else toast('看不懂這個代碼');
  }).catch(function(e){ toast('分享碼無法讀取：'+(e&&e.message||'格式錯誤')); });
}
function closeCodeBox(){ $('.bkg-codebox').classList.remove('open'); }

/* ================= 載具修理 ================= */
function repairVehicle(){
  var v=veh; if(!v) return; if(v.hp>=100&&!v.lost&&!v.items.some(function(it){ return it.ex&&(it.ex.dent||it.ex.gb); })){ toast('載具狀況良好，不需要修理'); return; }
  if(S.mode==='survival'){ if(countItem('iron')<1){ toast('修理需要 1 個鐵錠'); snd('err'); return; } takeItem('iron',1); v.hp=Math.min(100,v.hp+40); }
  else v.hp=100;
  repairAll(v); updVhp(); snd('pick'); toast('\uD83D\uDD27 修好了：耐久 '+Math.round(v.hp)+'%，凹痕、玻璃、輪胎都恢復了');
}

/* ================= 交通維持設備：LED 字幕、箭頭、油壓 ================= */
var LED_PRESETS=['道路施工 減速慢行','道路清潔 減速慢行','前方施工 請改道','車道封閉 請靠右','車道封閉 請靠左','前方事故 小心駕駛','養護作業中','請保持安全距離'];
var ARROW_MODES=[['L','⬅ 向左'],['R','➡ 向右'],['D','⬌ 雙向'],['SL','⏪ 序列左'],['SR','⏩ 序列右'],['C','⚠ 警示']];
var LED_MODES=[['fix','分頁顯示'],['scroll','跑馬燈'],['flash','閃爍']];
function exOf(p){ if(!p.ex) p.ex={}; var d=DEF[p.t]; if(d.led){ if(!p.ex.mode) p.ex.mode='fix'; if(p.txt===undefined) p.txt=LED_PRESETS[0]; } if(d.arrow&&!p.ex.arrow) p.ex.arrow='L'; if(d.hyd&&p.ex.lift===undefined) p.ex.lift=(d.hyd.tma||d.hyd.tip||d.hyd.boom||d.hyd.rx||d.hyd.chain)?0:1; return p.ex; }
function attachLED(g,def,p){
  var big=def.led&&def.led.big, spec=def.led||def.arrow, W=def.led?384:390, H=big?192:(def.led?96:210), c=document.createElement('canvas'); c.width=W; c.height=H;
  var x=c.getContext('2d'), tex=new T.CanvasTexture(c); tex.anisotropy=4;
  var mat=new T.MeshBasicMaterial({map:tex,toneMapped:false}), pl=new T.Mesh(new T.PlaneGeometry(spec.w,spec.h),mat);
  pl.position.set(0,spec.y,spec.z); (g.userData.pm||g).add(pl);
  g.userData.led={c:c,x:x,tex:tex,key:'',kind:big?'big':(def.led?'led':'arrow')};
  ledDraw(g.userData.led,p||{t:def.id,txt:def.led?'LED':'',on:true,ex:{arrow:'L',mode:'fix'}},0,true);
}
var maskCache={};
function textMask(txt,rows){
  var k=txt+'|'+rows; if(maskCache[k]) return maskCache[k];
  var c=document.createElement('canvas'), x=c.getContext('2d'), fs=rows-3; x.font='bold '+fs+'px system-ui,"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
  var w=Math.max(1,Math.ceil(x.measureText(txt).width)+2); c.width=w; c.height=rows; x.font='bold '+fs+'px system-ui,"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif'; x.fillStyle='#fff'; x.textBaseline='middle'; x.fillText(txt,1,rows/2+1);
  var d=x.getImageData(0,0,w,rows).data, m=new Uint8Array(w*rows); for(var i=0;i<w*rows;i++) m[i]=d[i*4+3]>110?1:0;
  var r={w:w,h:rows,m:m}; maskCache[k]=r; return r;
}
var ledBg={};
function ledBackground(kind,W,H,cols,rows,cell){
  var k=kind; if(ledBg[k]) return ledBg[k]; var c=document.createElement('canvas'); c.width=W; c.height=H; var x=c.getContext('2d'); x.fillStyle='#0b0704'; x.fillRect(0,0,W,H);
  x.fillStyle='#2a1a0a'; for(var j=0;j<rows;j++) for(var i=0;i<cols;i++){ if(kind==='arrow'){ x.beginPath(); x.arc(i*cell+cell/2,j*cell+cell/2,cell*0.36,0,7); x.fill(); } else x.fillRect(i*cell+0.6,j*cell+0.6,cell-1.2,cell-1.2); }
  ledBg[k]=c; return c;
}
function arrowCells(mode,t){
  var on=[], add=function(i,j){ on.push(i+j*13); };
  function head(right,x0){ var s=right?1:-1, tip=x0; add(tip,3); [2,3,4].forEach(function(r){ add(tip-s,r); }); [1,2,3,4,5].forEach(function(r){ add(tip-2*s,r); }); [0,1,2,3,4,5,6].forEach(function(r){ add(tip-3*s,r); }); }
  function shaft(a,b){ for(var i=a;i<=b;i++){ add(i,2); add(i,3); add(i,4); } }
  function chev(right,x0){ var s=right?1:-1; [[0,0],[1,1],[2,2],[3,3],[2,4],[1,5],[0,6]].forEach(function(q){ add(x0+q[0]*s,q[1]); add(x0+q[0]*s+s,q[1]); }); }
  var blink=(t%1)<0.62;
  if(mode==='R'){ if(blink){ shaft(0,8); head(true,12); } }
  else if(mode==='L'){ if(blink){ shaft(4,12); head(false,0); } }
  else if(mode==='D'){ if(blink){ shaft(4,8); head(false,0); head(true,12); } }
  else if(mode==='SR'||mode==='SL'){ var st=Math.floor(t*3.2)%4, R=mode==='SR'; for(var k=0;k<st;k++) chev(R,R?k*4:12-k*4); }
  else if(mode==='C'){ var a=(t%1)<0.5; [[0,0],[1,0],[0,1],[1,1]].forEach(function(q){ if(a){ add(q[0],q[1]); add(12-q[0],6-q[1]); } else { add(12-q[0],q[1]); add(q[0],6-q[1]); } }); }
  return on;
}
function ledDraw(L,p,t,force){
  var ex=p.ex||{}, on=p.on!==false, x=L.x, c=L.c, key;
  if(L.kind==='big'){ /* 交維車大型全彩點陣板：箭頭與字幕輪流 */
    var disp=ex.disp||'both', ph=disp==='arrow'?'a':disp==='text'?'t':((t%6)<3?'a':'t'), cell=6, cols=64, rows=32, txt=(p.txt===undefined?LED_PRESETS[0]:String(p.txt))||' ', md=ex.mode||'fix', show=on&&!(md==='flash'&&(t%1.2)>0.8), cells=[], lines=[], off=0, sm=null;
    if(ph==='a') cells=on?arrowCells(ex.arrow||'L',t):[];
    else if(md==='scroll'){ sm=textMask(txt.replace(/\s+/g,'　'),20); off=Math.floor(t*20)%(sm.w+cols)-cols; }
    else { var pages=txt.split(/[\s／\/]+/).filter(Boolean), np=Math.max(1,Math.ceil(pages.length/2)), pi=Math.floor(t/3)%np; lines=[pages[pi*2]||'',pages[pi*2+1]||'']; }
    key=ph+show+cells.join(',')+'|'+lines.join('/')+'|'+off+txt+md; if(!force&&key===L.key) return; L.key=key;
    x.drawImage(ledBackground('big',384,192,cols,rows,cell),0,0);
    if(show){ x.fillStyle='#ffb21c';
      if(ph==='a'){ var cw=384/13, chh=192/7; x.shadowColor='#ff9000'; x.shadowBlur=8; cells.forEach(function(k){ var i=k%13, j=Math.floor(k/13); x.beginPath(); x.arc(i*cw+cw/2,j*chh+chh/2,Math.min(cw,chh)*0.4,0,7); x.fill(); }); x.shadowBlur=0; }
      else { var put=function(m,r0,o){ for(var j=0;j<m.h;j++) for(var i=0;i<cols;i++){ var sx=i+o; if(sx<0||sx>=m.w) continue; if(m.m[j*m.w+sx]) x.fillRect(i*cell+0.6,(j+r0)*cell+0.6,cell-1.2,cell-1.2); } };
        if(sm) put(sm,6,off); else lines.forEach(function(ln,k){ if(!ln) return; var m=textMask(ln,15); put(m,lines[1]?(k?16:1):8,-Math.floor((cols-m.w)/2)); }); } }
    L.tex.needsUpdate=true; return;
  }
  if(L.kind==='arrow'){
    var mode=ex.arrow||'L', cells=on?arrowCells(mode,t):[]; key=on+mode+cells.join(',');
    if(!force&&key===L.key) return; L.key=key;
    var cell=30; x.drawImage(ledBackground('arrow',390,210,13,7,cell),0,0); x.fillStyle='#ffb21c'; x.shadowColor='#ff9000'; x.shadowBlur=10;
    cells.forEach(function(k){ var i=k%13, j=Math.floor(k/13); x.beginPath(); x.arc(i*cell+15,j*cell+15,11,0,7); x.fill(); }); x.shadowBlur=0;
  } else {
    var cols=96, rows=24, cell=4, txt=(p.txt===undefined?LED_PRESETS[0]:String(p.txt))||' ', mode2=ex.mode||'fix', pages=txt.split(/[\s／\/]+/).filter(Boolean), m, off=0, show=on;
    if(mode2==='scroll'){ m=textMask(txt.replace(/\s+/g,'　'),rows); off=Math.floor(t*22)%(m.w+cols)-cols; }
    else { var pg=pages.length?pages[Math.floor(t/2.2)%pages.length]:' '; m=textMask(pg,rows); off=Math.min(0,Math.floor((m.w-cols)/2)); if(m.w>cols) { off=Math.floor(t*22)%(m.w+cols)-cols; } else off=-Math.floor((cols-m.w)/2); if(mode2==='flash') show=on&&(t%1.2)<0.8; }
    key=show+'|'+m.w+'|'+off+'|'+txt+'|'+mode2+(mode2==='fix'?Math.floor(t/2.2):'');
    if(!force&&key===L.key) return; L.key=key;
    x.drawImage(ledBackground('led',384,96,cols,rows,cell),0,0);
    if(show){ x.fillStyle='#ffb21c'; for(var j=0;j<rows;j++) for(var i=0;i<cols;i++){ var sx=i+off; if(sx<0||sx>=m.w) continue; if(m.m[j*m.w+sx]) x.fillRect(i*cell+0.4,j*cell+0.4,cell-0.8,cell-0.8); } }
  }
  L.tex.needsUpdate=true;
}
/* 每格動畫：油壓、字幕、旗手、旋轉燈 */
var hydSndT=0;
function equipAnim(p,o,dt,t){
  var d=DEF[p.t], u=o.userData; if(!d||!d.equip) return;
  var ex=exOf(p), on=p.on!==false;
  if(u.led){ var dist=Math.hypot(o.position.x-focus.x,o.position.z-focus.z); if(dist<140) ledDraw(u.led,p,t,false); }
  if(d.hyd&&u.pivot&&!p._arm){ var tgt=typeof ex.lift==='number'?Math.max(0,Math.min(1,ex.lift)):(ex.lift?1:0); if(p._u===undefined) p._u=tgt; if(p._u!==tgt){ p._u+=Math.sign(tgt-p._u)*Math.min(Math.abs(tgt-p._u),dt*0.55); hydSndT-=dt; if(hydSndT<=0){ hydSndT=0.35; snd('hyd'); } }
    if(u._q!==p._u||(d.hyd.slew&&u._s!==(ex.slew||0))){ u._q=p._u; hydPose(d,o,p._u,ex.slew); } if(d.id.indexOf('TDUMP')===0) tipDump(p,o,!!(veh&&veh.items.indexOf(p)>=0)); }
  if(u.pkind==='wave'&&u.pivot){ u.pivot.rotation.z=on?(-0.4+Math.sin(t*2.6)*0.75):0.25; }
  if(u.spins) u.spins.forEach(function(s){ if(s.kind==='beacon'&&on) s.m.rotation.y+=dt*9; if(s.kind==='mixer'&&on) s.m.rotation.z+=dt*1.6; });
}
function equipUpdate(dt,t){
  var sp=(t%0.7); var a1=(sp<0.06||(sp>0.12&&sp<0.18)), a2=(sp>0.35&&sp<0.41)||(sp>0.47&&sp<0.53);
  ACC.strA.emissiveIntensity=a1?3.2:0.12; ACC.strW.emissiveIntensity=a2?3.2:0.12; if(typeof lbarAnim==='function') lbarAnim(t);
  pieces.forEach(function(p){ if(p.obj&&DEF[p.t].equip) equipAnim(p,p.obj,dt,t); });
  if(veh) veh.items.forEach(function(it){ if(it.obj&&DEF[it.t].equip) equipAnim(it,it.obj,dt,t); });
}
/* ---- 控制面板 ---- */
var eqTargets=null, eqVeh=false;
function equipOf(list){ return list.filter(function(p){ return DEF[p.t]&&(DEF[p.t].equip||DEF[p.t].sw); }); }
function rebuildItem(it){ if(eqVeh){ var o=it.obj, par=o.parent, n=buildObj(it.t,matsFor(it),it); n.position.copy(o.position); n.rotation.copy(o.rotation); par.remove(o); par.add(n); it.obj=n; } else repaint(it); }
function openEquip(list,isVeh){
  eqTargets=equipOf(list); eqVeh=!!isVeh; if(!eqTargets.length){ toast('沒有可以控制的設備'); return; }
  eqTargets.forEach(exOf); if(document.pointerLockElement) document.exitPointerLock(); primaryDown=false;
  renderEquip(); $('.bkg-equip').classList.add('open');
}
function closeEquip(){ $('.bkg-equip').classList.remove('open'); eqTargets=null; changed(); }
function renderEquip(){
  var box=$('.bkg-eqbody'); box.innerHTML=''; var T_=eqTargets;
  var has=function(f){ return T_.some(function(p){ return f(DEF[p.t]); }); };
  var main=T_.find(function(p){ return DEF[p.t].led||DEF[p.t].arrow||DEF[p.t].hyd; })||T_.find(function(p){ return DEF[p.t].equip; })||T_[0];
  $('.bkg-eqtitle').textContent=eqVeh?'\uD83D\uDEA7 車輛設備控制':(T_.length>1?'\uD83D\uDEA7 設備控制（'+T_.length+' 項）':'\uD83D\uDEA7 '+DEF[main.t].n.replace(/（.*）/,''));
  function sec(title){ var h=document.createElement('h4'); h.textContent=title; box.appendChild(h); var g=document.createElement('div'); g.className='bkg-eqgrid'; box.appendChild(g); return g; }
  function btn(g,label,on,fn){ var b=document.createElement('button'); b.textContent=label; if(on) b.classList.add('on'); b.addEventListener('click',function(){ fn(); snd('tick'); buzz(8); renderEquip(); changed(); }); g.appendChild(b); }
  if(typeof equipExtra==='function') equipExtra(sec,btn,T_,has);
  var anyOn=T_.some(function(p){ return DEF[p.t].sw&&p.on!==false; });
  var g0=sec('電源（警示燈、字幕、箭頭）');
  btn(g0,'\uD83D\uDCA1 全部開啟',anyOn&&T_.every(function(p){ return !DEF[p.t].sw||p.on!==false; }),function(){ T_.forEach(function(p){ if(DEF[p.t].sw&&p.on===false){ p.on=true; rebuildItem(p); } }); ach('light'); });
  btn(g0,'⚫ 全部關閉',!anyOn,function(){ T_.forEach(function(p){ if(DEF[p.t].sw&&p.on!==false){ p.on=false; rebuildItem(p); } }); });
  if(has(function(d){ return d.hyd; })){ var g1=sec('油壓');
    var lifted=T_.some(function(p){ return DEF[p.t].hyd&&p.ex.lift; });
    var hl=has(function(d){ return d.hyd&&d.hyd.tip; })?'⬆ 傾卸／升起':has(function(d){ return d.hyd&&d.hyd.boom; })?'⬆ 吊臂／手臂升起':'⬆ 升起／展開';
    btn(g1,hl,lifted,function(){ T_.forEach(function(p){ if(DEF[p.t].hyd){ p.ex.lift=1; p._arm=null; } }); toast('油壓升起中…'); });
    btn(g1,'⬇ 收下／收合',!lifted,function(){ T_.forEach(function(p){ if(DEF[p.t].hyd){ p.ex.lift=0; p._arm=null; } }); toast('油壓收下中…'); });
    var hasTma=has(function(d){ return d.hyd&&d.hyd.tma; }), hasBoard=has(function(d){ return d.hyd&&!d.hyd.tma; });
    if(hasTma&&hasBoard){ btn(g1,'\uD83D\uDEE1 只展開防撞墊',false,function(){ T_.forEach(function(p){ if(DEF[p.t].hyd&&DEF[p.t].hyd.tma) p.ex.lift=1; }); }); btn(g1,'\uD83D\uDCDF 只升起看板',false,function(){ T_.forEach(function(p){ if(DEF[p.t].hyd&&!DEF[p.t].hyd.tma) p.ex.lift=1; }); }); }
  }
  if(has(function(d){ return d.arrow; })){ var g2=sec('LED 警示箭頭'); var cur=(T_.find(function(p){ return DEF[p.t].arrow; })||{}).ex.arrow;
    ARROW_MODES.forEach(function(m){ btn(g2,m[1],cur===m[0],function(){ T_.forEach(function(p){ if(DEF[p.t].arrow){ p.ex.arrow=m[0]; if(p.on===false){ p.on=true; rebuildItem(p); } } }); }); }); }
  if(has(function(d){ return d.led; })){ var lp=T_.find(function(p){ return DEF[p.t].led; }), g3=sec('LED 標誌顯示板：字幕');
    LED_PRESETS.forEach(function(tx){ btn(g3,tx,lp.txt===tx,function(){ T_.forEach(function(p){ if(DEF[p.t].led){ p.txt=tx; if(p.on===false){ p.on=true; rebuildItem(p); } } }); }); });
    btn(g3,'✏\uFE0F 自訂文字…',LED_PRESETS.indexOf(lp.txt)<0,function(){ ask('輸入要顯示的字幕（空格可分頁）：',function(v){ if(v===null) return; T_.forEach(function(p){ if(DEF[p.t].led) p.txt=v.slice(0,40)||' '; }); renderEquip(); changed(); },lp.txt||''); });
    if(has(function(d){ return d.led&&d.led.big; })){ var g5=sec('大型看板顯示內容'); [['both','箭頭＋字幕輪流'],['arrow','只顯示箭頭'],['text','只顯示字幕']].forEach(function(m){ btn(g5,m[1],(lp.ex.disp||'both')===m[0],function(){ T_.forEach(function(p){ if(DEF[p.t].led&&DEF[p.t].led.big) p.ex.disp=m[0]; }); }); }); }
    var g4=sec('顯示方式'); LED_MODES.forEach(function(m){ btn(g4,m[1],lp.ex.mode===m[0],function(){ T_.forEach(function(p){ if(DEF[p.t].led) p.ex.mode=m[0]; }); }); });
  }
  var note=document.createElement('p'); note.className='bkg-eqnote'; note.textContent='提示：箭頭方向是從看板背面（車尾後方）看的方向。開車時按 G 或 \uD83D\uDEA7 可以隨時開啟這個面板。'; box.appendChild(note);
}
function vehHasEquip(){ return !!(veh&&veh.items.some(function(it){ return DEF[it.t].equip; })); }
/* ---- 物品與配方 ---- */
[['STROBE','排式閃爆警示燈'],['ROTBEACON','旋轉警示燈'],['LEDBOARD','LED 標誌顯示板'],['ARROWBOARD','LED 警示箭頭'],['TMA','緩撞墊'],['FLAGGER','電動旗手'],['BARRIER','活動拒馬'],['OFLAG','橙色旗幟'],['WORKSIGN','施工標誌'],['TCONE','交通錐']].forEach(function(d){ if(!ITEMS['p_'+d[0]]) IT('p_'+d[0],d[1],{piece:d[0],stack:16}); PIECE_ITEM[d[0]]='p_'+d[0]; });
IT('kit_tma','交維緩撞車',{kit:'tma',stack:1}); IT('kit_warn','LED 預警車',{kit:'warn',stack:1});
RECIPES.push(R_('p_TCONE',4,[['b30',1],['b20',1]],18,'交通'),R_('p_OFLAG',2,[['stick',2],['b30',1]],18,'交通'),R_('p_WORKSIGN',1,[['iron',1],['b31',1],['stick',2]],18,'交通'),
  R_('p_BARRIER',1,[['b7',3],['b30',1],['torch',1]],18,'交通'),R_('p_STROBE',1,[['iron',2],['b31',2],['b13',1]],18,'交通'),R_('p_ROTBEACON',1,[['iron',1],['b31',1],['b13',1]],18,'交通'),
  R_('p_LEDBOARD',1,[['iron',6],['crystal',2],['b13',2]],18,'交通'),R_('p_ARROWBOARD',1,[['iron',6],['crystal',1],['b31',2]],18,'交通'),R_('p_TMA',1,[['iron',8],['b31',4],['b34',2]],18,'交通'),
  R_('p_FLAGGER',1,[['iron',3],['b30',2],['b31',1]],18,'交通'),R_('kit_tma',1,[['iron',20],['b31',4],['crystal',2],['b13',2]],18,'交通'),R_('kit_warn',1,[['iron',18],['crystal',3],['b13',3]],18,'交通'));
/* ================= v10 物理：零件飛散與落地保留、整組倒塌、爆炸 ================= */
var bodies=[], rubble=[], BODY_MAX=240, GRAV=25, _e3=new T.Euler(), physDirty=false, shakeT=0, shakeA=0;
/* ---- 音效：爆炸、槍聲（雜訊合成） ---- */
var _nb=null;
function noiseBuf(a){ if(_nb) return _nb; var n=a.sampleRate*3, b=a.createBuffer(1,n,a.sampleRate), d=b.getChannelData(0); for(var i=0;i<n;i++) d[i]=Math.random()*2-1; _nb=b; return b; }
function boomSnd(size){ if(!S.sound) return; try{ var a=ac(), t=a.currentTime, n=a.createBufferSource(), f=a.createBiquadFilter(), g=a.createGain(); n.buffer=noiseBuf(a); f.type='lowpass';
  f.frequency.setValueAtTime(size>4?500:1400,t); f.frequency.exponentialRampToValueAtTime(40,t+0.5+size*0.5); g.gain.setValueAtTime(Math.min(1,0.4+size*0.1),t); g.gain.exponentialRampToValueAtTime(0.001,t+0.6+size*0.7);
  n.connect(f); f.connect(g); g.connect(a.destination); n.start(t); n.stop(t+0.7+size*0.8); }catch(e){ bkgErr(e,'w_phys'); } }
function shotSnd(){ if(!S.sound) return; try{ var a=ac(), t=a.currentTime, n=a.createBufferSource(), f=a.createBiquadFilter(), g=a.createGain(); n.buffer=noiseBuf(a); f.type='bandpass'; f.frequency.value=1800; f.Q.value=0.7;
  g.gain.setValueAtTime(0.5,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.16); n.connect(f); f.connect(g); g.connect(a.destination); n.start(t,Math.random()); n.stop(t+0.18); }catch(e){ bkgErr(e,'w_phys'); } }
function shake(a,t){ shakeA=Math.max(shakeA,a); shakeT=Math.max(shakeT,t); }

/* ---- 單塊零件剛體：飛出、翻滾、彈跳，停下後變回真正的積木（不會消失） ---- */
function detachPiece(p){ var o=p.obj; if(!o) return null; removePiece(p.id,true); p.obj=o; return o; }
function pieceBody(o,d,vel,spin){
  o.updateMatrixWorld(true); var m=o.matrixWorld.clone(); if(o.parent) o.parent.remove(o); m.decompose(o.position,o.quaternion,o.scale); scene.add(o);
  var b={kind:'piece',o:o,d:{t:d.t,c:d.c,m:d.m,txt:d.txt,ex:d.ex,on:d.on,vhp:d.vhp},v:vel||new V3(),w:spin||new V3((Math.random()-.5)*6,(Math.random()-.5)*6,(Math.random()-.5)*6),rest:0,t:0};
  bodies.push(b); if(bodies.length>BODY_MAX) settleBody(bodies[0]); return b;
}
var blkGeo=null, blkMats={};
function blkMat(t){ if(!blkMats[t]) blkMats[t]=SM({color:(BLK[t]&&BLK[t].sc)||0x8a6440,roughness:0.9}); return blkMats[t]; }
function blockBody(t,x,y,z,vel){ if(!blkGeo) blkGeo=new T.BoxGeometry(1.9,2.3,1.9); var o=new T.Mesh(blkGeo,blkMat(t)); o.position.set(x,y,z); o.castShadow=true; scene.add(o);
  var b={kind:'block',bt:t,o:o,v:vel||new V3(),w:new V3((Math.random()-.5)*5,(Math.random()-.5)*5,(Math.random()-.5)*5),rest:0,t:0,half:1.15}; bodies.push(b); if(bodies.length>BODY_MAX) settleBody(bodies[0]); return b; }
function bodyStep(b,dt){
  var o=b.o, p=o.position, half=b.half||0; b.t+=dt; if(waterStep(b,dt)) return; b.v.y-=GRAV*dt;
  var nx=p.x+b.v.x*dt, nz=p.z+b.v.z*dt, ny=p.y+b.v.y*dt, cy=Math.floor((p.y-half+0.35)/PH);
  if(isSolid(Math.floor(nx),cy,Math.floor(p.z))){ b.v.x*=-0.3; nx=p.x; }
  if(isSolid(Math.floor(p.x),cy,Math.floor(nz))){ b.v.z*=-0.3; nz=p.z; }
  var g=groundAt(nx,nz,p.y-half+0.4)+half;
  if(ny<=g){ ny=g; var hard=b.v.y<-4; if(hard){ b.v.y=-b.v.y*0.25; if(b.kind==='piece'&&Math.random()<0.4) snd('bump'); } else b.v.y=0; b.v.x*=0.5; b.v.z*=0.5; b.w.multiplyScalar(0.45); b.ground=true;
    var by=Math.round((g-half)/PH)-1; b.onPiece=occ.has(key(Math.floor(nx),by,Math.floor(nz))); }
  else b.ground=false;
  p.set(nx,ny,nz); o.rotation.x+=b.w.x*dt; o.rotation.y+=b.w.y*dt; o.rotation.z+=b.w.z*dt;
  if(b.ground&&b.v.lengthSq()<0.6) b.rest+=dt; else b.rest=0;
  if(b.rest>0.3||b.t>14) settleBody(b);
}
function settleBody(b){
  var i=bodies.indexOf(b); if(i>=0) bodies.splice(i,1); var o=b.o; scene.remove(o); physDirty=true;
  if(b.kind==='block'){ placeBlockAt(b.bt,o.position.x,o.position.y-1.15,o.position.z,b.onPiece); return; }
  if(b.kind==='mesh'){ scene.add(o); rubble.push(o); return; }
  if(b.kind==='chunk'){ landChunk(b,Math.round(o.position.x),Math.max(0,Math.round(o.position.y/PH)),Math.round(o.position.z),0); return; }
  var d=b.d, def=DEF[d.t]; if(!def) return; _e3.setFromQuaternion(o.quaternion,'YXZ'); var r=((Math.round(_e3.y/(Math.PI/2))%4)+4)%4, dm=dims(def,r);
  var bx0=Math.round(o.position.x-dm[0]/2), bz0=Math.round(o.position.z-dm[1]/2), by0=b.floatSettle?Math.round((WATERY-0.3)/PH):Math.max(0,Math.round(groundAt(o.position.x,o.position.z,o.position.y+0.5)/PH));
  var sp=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1],[2,0],[-2,0],[0,2],[0,-2]];
  for(var dy=0;dy<12;dy++) for(var s=0;s<sp.length;s++){ var np={t:d.t,x:bx0+sp[s][0],y:by0+dy,z:bz0+sp[s][1],r:r,c:d.c,m:d.m,txt:d.txt,ex:d.ex,on:d.on,vhp:d.vhp}; if(addPiece(np,true)) return; }
  o.rotation.set(0,r*Math.PI/2,0); o.position.y=by0*PH; scene.add(o); rubble.push(o); if(rubble.length>300){ scene.remove(rubble.shift()); }
}
/* 方塊（泥土等）落地：落在地形上變回方塊；落在積木（例如砂石車斗）上變成土堆積木 */
function placeBlockAt(t,x,y,z,onPiece){
  if(onPiece){ var px=Math.floor(x)-1, pz=Math.floor(z)-1, py=Math.max(0,Math.round(y/PH)), sp=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
    for(var dy=0;dy<8;dy++) for(var s=0;s<sp.length;s++){ if(addPiece({t:'DIRTPILE',x:px+sp[s][0],y:py+dy,z:pz+sp[s][1],r:0,c:9,m:0,ex:{bt:t}},true)) return; } }
  var vx=Math.floor(x/VS), vz=Math.floor(z/VS), vy=Math.max(0,Math.floor((y+0.3)/VH));
  while(vy>0&&!getVoxel(vx,vy-1,vz)) vy--;
  for(var k=0;k<12;k++){ if(!getVoxel(vx,vy,vz)&&voxelFree([vx,vy,vz])){ setVoxel(vx,vy,vz,t); flushUrgent(); return; } vy++; }
}
/* ---- 整組積木（倒塌、吊掛放下）：保持形狀落下，輕落原樣接地，重摔則散成零件 ---- */
function makeChunk(ids,vel){
  var list=ids.map(function(id){ return pieces.get(id); }).filter(Boolean); if(!list.length) return null;
  var mx=1e9,my=1e9,mz=1e9; list.forEach(function(p){ mx=Math.min(mx,p.x); my=Math.min(my,p.y); mz=Math.min(mz,p.z); });
  var g=new T.Group(); g.position.set(mx,my*PH,mz); scene.add(g);
  var items=list.map(function(p){ var d={t:p.t,x:p.x-mx,y:p.y-my,z:p.z-mz,r:p.r,c:p.c,m:p.m,txt:p.txt,ex:p.ex,on:p.on,vhp:p.vhp}, o=detachPiece(p); if(o){ o.position.sub(g.position); g.add(o); } d.obj=o; return d; });
  return {kind:'chunk',o:g,items:items,v:vel||new V3(),cx:mx,cz:mz,t:0};
}
function chunkFits(b,x,y,z){ for(var i=0;i<b.items.length;i++){ var it=b.items[i]; if(!fits(it.t,x+it.x,y+it.y,z+it.z,it.r)) return false; } return true; }
function chunkStep(b,dt){
  var g=b.o, p=g.position; b.t+=dt; b.v.y-=GRAV*dt;
  var nx=p.x+b.v.x*dt, nz=p.z+b.v.z*dt, ny=p.y+b.v.y*dt, ix=Math.round(nx), iz=Math.round(nz), cy=Math.floor(p.y/PH+1e-6), iy=Math.floor(ny/PH+1e-6);
  if((ix!==b.cx||iz!==b.cz)&&!chunkFits(b,ix,cy,iz)){ b.v.x*=-0.15; b.v.z*=-0.15; nx=p.x; nz=p.z; ix=b.cx; iz=b.cz; }
  b.cx=ix; b.cz=iz;
  if(iy<0||(iy<cy&&!chunkFits(b,ix,iy,iz))){ var ly=Math.max(0,iy); while(ly<cy+40&&!chunkFits(b,ix,ly,iz)) ly++; var i=bodies.indexOf(b); if(i>=0) bodies.splice(i,1); landChunk(b,ix,ly,iz,-b.v.y); return; }
  p.set(nx,ny,nz); g.rotation.z=Math.sin(b.t*9)*Math.min(0.04,Math.abs(b.v.y)*0.002);
  if(b.t>15){ var j=bodies.indexOf(b); if(j>=0) bodies.splice(j,1); landChunk(b,ix,Math.max(0,cy),iz,0); }
}
function landChunk(b,x,y,z,impact){
  var g=b.o; g.rotation.set(0,0,0); g.updateMatrixWorld(true); physDirty=true;
  var n=b.items.length, cxw=g.position.x, czw=g.position.z;
  var shatter=impact>(n>40?11:15);
  if(shatter){ shake(Math.min(1.2,impact*0.03+n*0.004),0.5); boomSnd(Math.min(3,1+n*0.02)); for(var k=0;k<Math.min(14,4+n/4);k++) puff(cxw+Math.random()*4,y*PH+Math.random()*2,czw+Math.random()*4,0xb8a98c,0.7+Math.random(),1.5);
    b.items.forEach(function(it,i){ if(!it.obj) return; if(i<120){ var dir=new V3(Math.random()-.5,0,Math.random()-.5).normalize(); pieceBody(it.obj,it,new V3(dir.x*impact*0.3*Math.random(),impact*0.25*Math.random()+2,dir.z*impact*0.3*Math.random())); }
      else { g.remove(it.obj); addPiece({t:it.t,x:x+it.x,y:y+it.y,z:z+it.z,r:it.r,c:it.c,m:it.m,txt:it.txt,ex:it.ex,on:it.on,vhp:it.vhp},true); } });
    if(S.walking&&!S.driving&&Math.hypot(hero.pos.x-cxw,hero.pos.z-czw)<5&&Math.abs(hero.pos.y-y*PH)<4) hurtHero(Math.min(12,impact*0.5),cxw,czw,false);
  } else {
    if(impact>5){ snd('crash'); shake(0.25,0.25); for(var q=0;q<5;q++) puff(cxw+Math.random()*3,y*PH,czw+Math.random()*3,0xb8a98c,0.6,1); }
    b.items.forEach(function(it){ if(it.obj) g.remove(it.obj); var np={t:it.t,x:x+it.x,y:y+it.y,z:z+it.z,r:it.r,c:it.c,m:it.m,txt:it.txt,ex:it.ex,on:it.on,vhp:it.vhp}; if(!addPiece(np,true)&&it.obj){ it.obj.position.set(x+it.x+dims(DEF[it.t],it.r)[0]/2,(y+it.y)*PH,z+it.z+dims(DEF[it.t],it.r)[1]/2); scene.add(it.obj); rubble.push(it.obj); } });
  }
  scene.remove(g); rebuildLadders();
}
/* ---- 結構支撐檢查：沒有接觸地面或地形的積木群會整組掉落 ---- */
function vSolidP(x,y,z){ if(y<0) return true; var t=voxAtPlate(x,y,z); return !!t; }
/* v37：舊版 compGround 已移除（由後面的同名新版取代） */
function collapseCheck(x0,y0,z0,x1,y1,z1){
  var seen=new Set(), cands=[];
  pieces.forEach(function(p){ if(p.x>=x0-8&&p.x<=x1+2&&p.z>=z0-8&&p.z<=z1+2&&p.y>=y0-4&&p.y<=y1) cands.push(p.id); });
  var n=0; cands.forEach(function(id){ if(seen.has(id)||!pieces.has(id)) return; var r=compGround(id,500,seen); if(!r.grounded&&n<6){ var b=makeChunk(r.ids,new V3((Math.random()-.5)*0.6,0,(Math.random()-.5)*0.6)); if(b){ bodies.push(b); n++; } } });
  if(n){ snd('crash'); physDirty=true; }
  return n;
}
function collapseNear(x,y,z,r){ r=r||4; collapseCheck(Math.floor(x-r),Math.floor(y/PH)-6,Math.floor(z-r),Math.ceil(x+r),Math.floor(y/PH)+120,Math.ceil(z+r)); }

/* ---- 爆炸 ---- */
var fxList=[], fxLight=new T.PointLight(0xffaa55,0,60,2); scene.add(fxLight);
function fxAdd(o,upd,life){ scene.add(o); fxList.push({o:o,u:upd,t:0,life:life}); }
function fireball(x,y,z,R,nuke){
  var m=new T.Mesh(new T.SphereGeometry(1,20,14),new T.MeshBasicMaterial({color:nuke?0xfff2c0:0xffa030,transparent:true,opacity:1,depthWrite:false})); m.position.set(x,y,z);
  fxAdd(m,function(f,k){ var s=R*(nuke?0.75:0.85)*Math.min(1,k*4)+0.3; f.o.scale.setScalar(s); f.o.material.opacity=Math.max(0,1-k*1.1); f.o.material.color.setHex(k<0.2?(nuke?0xffffff:0xffe080):(k<0.5?0xff7a20:0x553322)); },nuke?3:0.9);
  fxLight.position.set(x,y+2,z); fxLight.distance=R*(nuke?5:4); fxLight.intensity=nuke?7:5; fxLight._d=nuke?1.6:0.35;
  for(var i=0;i<(nuke?10:Math.min(18,4+R*1.5));i++) puff(x+(Math.random()-.5)*R,y+Math.random()*R*0.6,z+(Math.random()-.5)*R,i%3?0x555555:0x2a2a2a,0.6+R*0.12*Math.random()+0.3,2+R*0.3);
  if(R>=6){ var ring=new T.Mesh(new T.TorusGeometry(1,0.12,6,40),new T.MeshBasicMaterial({color:0xfff0d0,transparent:true,opacity:0.8,depthWrite:false})); ring.rotation.x=Math.PI/2; ring.position.set(x,y-0.3,z);
    fxAdd(ring,function(f,k){ f.o.scale.setScalar(1+k*R*(nuke?5:2)); f.o.material.opacity=0.8*(1-k); },nuke?2.5:0.6); }
  if(nuke) mushroom(x,y,z,R);
}
function mushroom(x,y,z,R){
  var g=new T.Group(); g.position.set(x,y,z); var mat=new T.MeshBasicMaterial({color:0xff8a30,transparent:true,opacity:0.95,depthWrite:false}), mat2=new T.MeshBasicMaterial({color:0xffb060,transparent:true,opacity:0.9,depthWrite:false});
  var stem=new T.Mesh(new T.CylinderGeometry(0.6,1,1,16,1,true),mat); g.add(stem); var cap=new T.Mesh(new T.SphereGeometry(1,22,14),mat2); cap.scale.set(1,0.55,1); g.add(cap); var skirt=new T.Mesh(new T.TorusGeometry(1,0.35,10,30),mat); skirt.rotation.x=Math.PI/2; g.add(skirt);
  fxAdd(g,function(f,k){ var h=R*3.2*Math.min(1,k*2.2)+2; stem.scale.set(R*0.22,h,R*0.22); stem.position.y=h/2; var cs=R*(0.35+Math.min(1,k*2)*0.65); cap.scale.set(cs,cs*0.55,cs); cap.position.y=h+cs*0.15; skirt.scale.setScalar(cs*0.9); skirt.position.y=h-cs*0.1;
    var c=k<0.25?0xff8a30:k<0.6?0xb06a40:0x7a6a62; mat.color.setHex(c); mat2.color.setHex(k<0.25?0xffc070:k<0.6?0xa08070:0x8a8480); mat.opacity=mat2.opacity=Math.max(0,0.95-Math.max(0,k-0.6)*2.3); },22);
  var fl=$('.bkg-flash'); if(fl){ fl.style.transition='none'; fl.style.opacity=1; setTimeout(function(){ fl.style.transition='opacity 3s'; fl.style.opacity=0; },120); }
}
function fxUpdate2(dt){
  for(var i=fxList.length-1;i>=0;i--){ var f=fxList[i]; f.t+=dt; var k=Math.min(1,f.t/f.life); f.u(f,k); if(k>=1){ scene.remove(f.o); f.o.traverse(function(c){ if(c.geometry) c.geometry.dispose(); if(c.material) c.material.dispose(); }); fxList.splice(i,1); } }
  if(fxLight.intensity>0){ fxLight.intensity=Math.max(0,fxLight.intensity-dt*fxLight.intensity/(fxLight._d||0.5)*1.5); if(fxLight.intensity<0.2) fxLight.intensity=0; }
}
function explode(x,y,z,R,opt){
  opt=opt||{}; var nuke=!!opt.nuke, PK=S.physK||1; if(S.mode!=='survival'&&Date.now()-(window.__bkgBoomH||0)>2500){ window.__bkgBoomH=Date.now(); pushHist(); } fireball(x,y,z,R,nuke); boomSnd(nuke?9:R/2.5); var dc=Math.hypot(cam.target.x-x,cam.target.z-z); shake(Math.max(0.15,(nuke?3:R*0.12)*(1-Math.min(1,dc/(R*(nuke?8:5))))),nuke?4:0.6); buzz(nuke?600:120);
  var vx0=Math.floor((x-R)/VS), vx1=Math.floor((x+R)/VS), vz0=Math.floor((z-R)/VS), vz1=Math.floor((z+R)/VS), vy0=Math.max(0,Math.floor((y-R*0.8)/VH)), vy1=Math.min(WH-1,Math.floor((y+R)/VH)), fly=0, drops=0;
  for(var vx=vx0;vx<=vx1;vx++) for(var vz=vz0;vz<=vz1;vz++) for(var vy=vy0;vy<=vy1;vy++){
    var t=getVoxel(vx,vy,vz); if(!t||t===BEDROCK) continue; var cx=vx*VS+1, cy=vy*VH+1.2, cz=vz*VS+1, dd=Math.hypot(cx-x,(cy-y)*1.15,cz-z);
    if(dd>R*(0.78+Math.random()*0.3)) continue; setVoxel(vx,vy,vz,0);
    if(!nuke&&fly<10&&dd>R*0.35&&Math.random()<0.3){ fly++; var dv=new V3(cx-x,0,cz-z).normalize(); blockBody(t,cx,cy,cz,new V3(dv.x*(6+Math.random()*8)*PK,(8+Math.random()*9)*PK,dv.z*(6+Math.random()*8)*PK)); }
    else if(S.mode==='survival'&&!nuke&&drops<10&&Math.random()<0.25){ var b_=BLK[t], dp=b_.drop===undefined?'b'+t:(typeof b_.drop==='number'?(b_.drop?'b'+b_.drop:null):b_.drop); if(dp){ drops++; dropItem(dp,1,cx,cy,cz); } }
  }
  if(nuke){ var sr=R*1.6; for(var sx=Math.floor((x-sr)/VS);sx<=Math.floor((x+sr)/VS);sx++) for(var sz=Math.floor((z-sr)/VS);sz<=Math.floor((z+sr)/VS);sz++){ var d2=Math.hypot(sx*VS+1-x,sz*VS+1-z); if(d2>sr) continue; for(var sy=WH-1;sy>0;sy--){ var st=getVoxel(sx,sy,sz); if(!st) continue; if(st===6){ setVoxel(sx,sy,sz,0); continue; } if(st===1) setVoxel(sx,sy,sz,2); break; } } }
  /* 積木：炸飛成零件（落地後保留），核心區域直接汽化 */
  var hits=[]; pieces.forEach(function(p){ var def=DEF[p.t], dm=dims(def,p.r), px=p.x+dm[0]/2, py=(p.y+def.h/2)*PH, pz=p.z+dm[1]/2, d=Math.hypot(px-x,py-y,pz-z); if(d<R*1.15) hits.push([p,d,px,py,pz]); });
  hits.sort(function(a,b){ return a[1]-b[1]; }); var deb=0, maxDeb=(nuke?110:80)*(S.fps&&S.fps<30?0.5:1);
  hits.forEach(function(h){ var p=h[0]; if(!pieces.has(p.id)) return; var def=DEF[p.t];
    if(def.bomb){ igniteBomb(p,0.12+Math.random()*0.35); return; }
    if((nuke&&h[1]<R*0.55)||deb>=maxDeb){ removePiece(p.id,true); return; }
    var k=1-h[1]/(R*1.15), dir=new V3(h[2]-x,h[3]-y+R*0.35,h[4]-z).normalize(), sp=((nuke?50:18)*k+3)*PK, o=detachPiece(p); if(!o) return; deb++;
    pieceBody(o,p,dir.multiplyScalar(sp),new V3((Math.random()-.5)*12*k,(Math.random()-.5)*12*k,(Math.random()-.5)*12*k)); });
  bodies.forEach(function(b){ if(b.kind==='chunk') return; var d=b.o.position.distanceTo(new V3(x,y,z)); if(d<R*1.2){ var dir=b.o.position.clone().sub(new V3(x,y-1,z)).normalize(); b.v.addScaledVector(dir,(nuke?40:18)*(1-d/(R*1.2))); b.rest=0; } });
  /* 生物與載具 */
  mobs.slice().forEach(function(m){ var d=Math.hypot(m.x-x,m.y+1-y,m.z-z); if(d<R*1.3){ var k=1-d/(R*1.3), a=Math.atan2(m.x-x,m.z-z); m.hp-=(nuke?200:R*4)*k+3; m.hurt=0.3; m.kx=Math.sin(a)*18*k; m.kz=Math.cos(a)*18*k; m.vy=10*k+3; if(m.hp<=0) killMob(m); } });
  animals.slice().forEach(function(an){ var d=Math.hypot(an.x-x,an.y+0.6-y,an.z-z); if(d<R*1.2){ var k=1-d/(R*1.2); an.hp=(an.hp===undefined?ANIM_HP[an.kind]||6:an.hp)-((nuke?200:R*3)*k+2); an.flee=4; if(an.hp<=0){ if(S.mode==='survival') (ANIM_DROP[an.kind]||[]).forEach(function(q){ dropItem(q[0],q[1],an.x,an.y+0.8,an.z); }); removeAnimal(an.id); } } });
  if(S.walking&&!S.driving&&!hero.dead){ var hd=Math.hypot(hero.pos.x-x,hero.pos.y+2-y,hero.pos.z-z); if(hd<R*1.5){ var hk=1-hd/(R*1.5), ha=Math.atan2(hero.pos.x-x,hero.pos.z-z); hero.vy=Math.max(hero.vy,6+hk*14); var mvx=Math.sin(ha)*hk*3, mvz=Math.cos(ha)*hk*3; if(!heroSolid(hero.pos.x+mvx,hero.pos.y+0.5,hero.pos.z+mvz)){ hero.pos.x+=mvx; hero.pos.z+=mvz; } hurtHero((nuke?60:R*2.6)*hk+1,undefined,undefined,false); } }
  if(veh){ var vd=Math.hypot(veh.pos.x-x,veh.pos.y-y,veh.pos.z-z); if(vd<R*1.4){ var vk=1-vd/(R*1.4); veh.vy=Math.max(veh.vy,(nuke?30:10)*vk); veh.crashCd=0; crash((nuke?90:34)*vk+4,new V3(veh.pos.x-x,0,veh.pos.z-z).normalize()); } }
  igniteAt(x,y,z,nuke?R*1.4:R*0.9,nuke?0.45:0.3);
  flushUrgent();
  collapseCheck(Math.floor(x-R-2),Math.floor((y-R)/PH)-4,Math.floor(z-R-2),Math.ceil(x+R+2),Math.floor((y+R)/PH)+160,Math.ceil(z+R+2));
  changed(); if(S.mode==='survival') rebuildLadders();
}
/* ---- 炸彈：點燃、閃爍倒數、連鎖引爆 ---- */
var litBombs=[];
function igniteBomb(p,delay){ if(!p||p._lit||!pieces.has(p.id)) return; var def=DEF[p.t]; p._lit=true; litBombs.push({p:p,t:delay!==undefined?delay:(def.nuke?6:3),tk:0}); if(def.nuke&&delay===undefined) toast('☢\uFE0F 核彈倒數 6 秒！快跑遠一點！'); }
function bombsUpdate(dt){
  for(var i=litBombs.length-1;i>=0;i--){ var L=litBombs[i], p=L.p; L.t-=dt; L.tk-=dt;
    if(!pieces.has(p.id)){ litBombs.splice(i,1); continue; }
    if(p.obj){ var s=1+Math.max(0,Math.sin(clock*(L.t<1?30:12)))*0.06; p.obj.scale.set(s,s,s); }
    if(L.tk<=0){ L.tk=L.t<1?0.15:0.5; snd('tick'); }
    if(L.t<=0){ litBombs.splice(i,1); var def=DEF[p.t], dm=dims(def,p.r), cx=p.x+dm[0]/2, cy=(p.y+def.h/2)*PH, cz=p.z+dm[1]/2; removePiece(p.id,true); explode(cx,cy,cz,def.bomb,{nuke:def.nuke}); }
  }
}
function detonateAll(){ var n=0, f=S.walking?hero.pos:cam.target; pieces.forEach(function(p){ var d=DEF[p.t]; if(d.bomb&&!p._lit&&Math.hypot(p.x-f.x,p.z-f.z)<260){ igniteBomb(p,d.nuke?5:0.25+n*0.18); n++; } });
  if(n){ toast('\uD83D\uDCA5 遙控引爆 '+n+' 顆炸彈！'); snd('tick'); } else toast('附近沒有已放置的炸彈（武器列選 \uD83D\uDCA3 放置）'); }
/* ---- 載具撞擊：把前方的積木撞飛 ---- */
function knockAhead(v,A,imp){
  var sg=v.speed>=0?1:-1, fx=Math.sin(A)*sg, fz=Math.cos(A)*sg, sx=Math.cos(A), sz=-Math.sin(A), bb=v.bb, along=Math.abs(Math.sin(v.h0))>0.5?(bb.maxx-bb.minx):(bb.maxz-bb.minz), wide=Math.abs(Math.sin(v.h0))>0.5?(bb.maxz-bb.minz):(bb.maxx-bb.minx), P=v.pos, got=new Set();
  for(var a=along/2;a<along/2+2.2;a+=0.7) for(var w=-wide/2+0.3;w<=wide/2-0.3;w+=0.8) for(var cy=Math.floor((P.y+0.2)/PH);cy<=Math.floor((P.y+bb.H)/PH);cy++){ var o=occ.get(key(Math.floor(P.x+fx*a+sx*w),cy,Math.floor(P.z+fz*a+sz*w))); if(o!==undefined) got.add(o); }
  var n=0; got.forEach(function(id){ if(n>=14) return; var p=pieces.get(id); if(!p) return; var d=DEF[p.t]; if(d.w*d.d>=36&&d.h<=1) return; if(d.bomb){ igniteBomb(p,0.1); return; } var o=detachPiece(p); if(!o) return; n++;
    pieceBody(o,p,new V3(fx*imp*(0.5+Math.random()*0.4)+(Math.random()-.5)*4,2+Math.random()*imp*0.35,fz*imp*(0.5+Math.random()*0.4)+(Math.random()-.5)*4)); });
  if(n){ collapseNear(P.x+fx*along/2,P.y,P.z+fz*along/2,6); changed(); }
  return n;
}
function physUpdate(dt){
  BODY_MAX=S.fps&&S.fps<30?120:240; fireUpdate(dt);
  dt=Math.min(dt,0.1); var steps=Math.max(1,Math.ceil(dt/0.02)), h=dt/steps;
  for(var s=0;s<steps;s++) for(var i=bodies.length-1;i>=0;i--){ var b=bodies[i]; if(!b) continue; if(b.kind==='chunk') chunkStep(b,h); else bodyStep(b,h); }
  bombsUpdate(dt); fxUpdate2(dt);
  if(shakeT>0){ shakeT-=dt; var a=shakeA*Math.min(1,shakeT*2); cam.target.x+=(Math.random()-.5)*a; cam.target.y+=(Math.random()-.5)*a; cam.target.z+=(Math.random()-.5)*a; if(shakeT<=0) shakeA=0; }
  if(physDirty&&!bodies.some(function(b){ return b.kind==='chunk'; })){ physDirty=false; changed(); }
}
/* ================= v10 武器：手槍、手榴彈、炸彈（遙控引爆）、火箭筒、核彈 ================= */
CATS.push(['weapon','武器']); CATCOLOR.weapon=4;
D('BOMB','炸彈 TNT（可引爆）','weapon',2,2,4,function(){ var p=[];
  [[-0.5,-0.5],[0.5,-0.5],[-0.5,0.5],[0.5,0.5],[0,0]].forEach(function(a){ p.push([cyl(0.42,0.42,1.45,14,a[0],0.73,a[1]),0]); p.push([cyl(0.43,0.43,0.12,14,a[0],1.2,a[1]),3]); });
  p.push([bx(1.9,0.18,1.9,0,0.5,0),2]); p.push([bx(1.9,0.18,1.9,0,1.05,0),2]); p.push([bx(0.9,0.5,0.25,0,1.0,0.98),2]); p.push([bx(0.7,0.25,0.04,0,1.02,1.11),1]);
  p.push([beam([0.3,1.25,0.95],[0.6,1.6,0.3],0.05,0.05),4]); p.push([beam([-0.3,1.25,0.95],[-0.5,1.55,-0.2],0.05,0.05),5]);
  return {parts:p}; },{acc:[SM({color:0xff2020,emissive:0xff0000,emissiveIntensity:1.6}),ACC.dark,SM({color:0xe8e0c8,roughness:0.8}),SM({color:0x2050ff}),SM({color:0xffcc00})],dc:4,bomb:7});
D('NUKEB','核彈（大範圍）','weapon',4,8,9,function(){ var p=[], g=new T.CylinderGeometry(1.5,1.5,5.2,24); g.rotateX(Math.PI/2); g.translate(0,1.7,0.2); p.push([g,0]);
  var n=new T.SphereGeometry(1.5,24,14); n.scale(1,1,1.3); n.translate(0,1.7,2.8); p.push([n,0]); var tl=new T.CylinderGeometry(1.5,0.8,1.6,24); tl.rotateX(Math.PI/2); tl.translate(0,1.7,-3.2); p.push([tl,0]);
  [0,1,2,3].forEach(function(i){ var f=new T.BoxGeometry(0.1,1.9,1.6); f.translate(0,1.0,0); f.rotateZ(i*Math.PI/2+Math.PI/4); f.translate(0,1.7,-3.4); p.push([f,2]); });
  [1.2,-1.6].forEach(function(z){ var r=new T.CylinderGeometry(1.53,1.53,0.4,24); r.rotateX(Math.PI/2); r.translate(0,1.7,z); p.push([r,1]); });
  p.push([bx(0.5,0.6,1.0,0,0.3,-1.4),2]); p.push([bx(0.5,0.6,1.0,0,0.3,1.6),2]); p.push([bx(3.4,0.2,0.6,0,0.1,-1.4),2]); p.push([bx(3.4,0.2,0.6,0,0.1,1.6),2]);
  return {parts:p}; },{acc:[SM({map:stripeTex('#ffd21a','#111111',false),roughness:0.5}),ACC.dark],dc:12,bomb:30,nuke:1});
D('DIRTPILE','土堆','nature',2,2,3,function(){ return {parts:[[dode(1.0,0,0.5,0,0.55),0],[dode(0.6,0.4,0.85,-0.3,0.6),0]]}; },{dc:9,dt:0});
PIECE_ITEM.DIRTPILE='b2';

var WEAP=[{id:'none',ico:'✋',n:'空手'},{id:'pistol',ico:'\uD83D\uDD2B',n:'手槍',cd:0.2,item:'pistol',ammo:'ammo'},{id:'grenade',ico:'\uD83E\uDDE8',n:'手榴彈',cd:0.7,ammo:'grenade'},{id:'bomb',ico:'\uD83D\uDCA3',n:'放炸彈',cd:0.4,ammo:'tnt'},{id:'rocket',ico:'\uD83D\uDE80',n:'火箭筒',cd:0.9,item:'rocketl',ammo:'rocket'},{id:'nuke',ico:'☢\uFE0F',n:'核彈',cd:4,ammo:'nuke'},{id:'fire',ico:'\uD83D\uDD25',n:'打火機',cd:0.3,item:'lighter'},{id:'water',ico:'\uD83E\uDDEF',n:'滅火器',cd:0.07,item:'extinguisher'}];
S.weapon='none';
IT('powder','火藥'); IT('pistol','手槍',{stack:1,weapon:'pistol'}); IT('ammo','子彈'); IT('grenade','手榴彈',{stack:16,weapon:'grenade'}); IT('tnt','炸彈 TNT',{stack:16,weapon:'bomb'}); IT('rocketl','火箭筒',{stack:1,weapon:'rocket'}); IT('rocket','火箭彈',{stack:16}); IT('nuke','核彈',{stack:1,weapon:'nuke'}); IT('lighter','打火機',{stack:1,weapon:'fire'}); IT('extinguisher','滅火器',{stack:1,weapon:'water'});
PIECE_ITEM.BOMB='tnt';
RECIPES.push(R_('powder',2,[['coal',1],['b4',1]],18,'武器'),R_('pistol',1,[['iron',4],['stick',1]],18,'武器'),R_('ammo',8,[['iron',1],['powder',1]],18,'武器'),R_('grenade',2,[['iron',1],['powder',2]],18,'武器'),
  R_('tnt',1,[['powder',4],['b4',2]],18,'武器'),R_('rocketl',1,[['iron',6],['crystal',1]],18,'武器'),R_('rocket',2,[['iron',1],['powder',3]],18,'武器'),R_('lighter',1,[['iron',1],['coal',1]],18,'武器'),R_('extinguisher',1,[['iron',3],['b13',1]],18,'武器'),R_('nuke',1,[['crystal',8],['gold',8],['powder',16],['shard',4]],19,'武器'));

function weapOK(w){ if(S.mode!=='survival') return true; if(w.item&&!countItem(w.item)) return false; return !w.ammo||countItem(w.ammo)>0; }
function renderWeap(){ var box=$('.bkg-weap'); if(!box) return; box.innerHTML='';
  WEAP.forEach(function(w){ var b=document.createElement('button'); b.className=(S.weapon===w.id?'on ':'')+(w.id!=='none'&&!weapOK(w)?'no':''); b.title=w.n; b.innerHTML=w.ico+(S.mode==='survival'&&w.ammo?'<i>'+countItem(w.ammo)+'</i>':'');
    b.addEventListener('pointerdown',function(e){ e.preventDefault(); e.stopPropagation(); selWeapon(w.id); }); box.appendChild(b); });
  var dt=document.createElement('button'); dt.className='det'; dt.title='遙控引爆所有炸彈 (B)'; dt.textContent='\uD83D\uDCA5'; dt.addEventListener('pointerdown',function(e){ e.preventDefault(); e.stopPropagation(); detonateAll(); }); box.appendChild(dt);
  root.classList.toggle('bkg-armed',S.weapon!=='none'); var hb=hero.obj&&hero.obj.userData.gun; if(hb) hb.visible=S.weapon==='pistol'||S.weapon==='rocket'; if(hb){ hb.children[0].visible=S.weapon==='pistol'; hb.children[1].visible=S.weapon==='rocket'; }
}
function selWeapon(id){ var w=WEAP.find(function(q){ return q.id===id; }); if(!w) return;
  if(w.id!=='none'&&!weapOK(w)){ toast(w.item&&!countItem(w.item)?('還沒有'+ITEMS[w.item].n+'：在工作台用鐵和火藥合成'):('沒有'+(ITEMS[w.ammo]?ITEMS[w.ammo].n:'彈藥')+'了，去合成（武器分類）')); snd('err'); return; }
  S.weapon=S.weapon===id?'none':id; ensureGun(); renderWeap(); snd('tick');
  if(S.weapon!=='none') toast(w.ico+' '+w.n+(S.weapon==='rod'?'：點水面拋竿，浮標往下沉時再按一次拉竿':S.weapon==='detector'?'：按一下掃描附近 12 格內的礦物':S.weapon==='bomb'?'：點地面放置，按 \uD83D\uDCA5 遙控引爆':S.weapon==='nuke'?'：點目標位置，核彈會從空中投下（範圍極大）':'：'+(window.matchMedia&&window.matchMedia('(pointer: coarse)').matches?'按 \uD83C\uDFAF 開火（瞄準畫面中央）':'點畫面開火'))); }
function ensureGun(){ if(!hero.obj) return; var u=hero.obj.userData; if(u.gun) return; var g=new T.Group(), dk=SM({color:0x222428,metalness:0.5,roughness:0.4});
  var pis=new T.Group(); pis.add(new T.Mesh(new T.BoxGeometry(0.18,0.22,0.7),dk)); var gr=new T.Mesh(new T.BoxGeometry(0.16,0.4,0.2),dk); gr.position.set(0,-0.25,-0.18); pis.add(gr); pis.position.set(0,-1.3,0.25); g.add(pis);
  var rl=new T.Group(), tube=new T.Mesh(new T.CylinderGeometry(0.22,0.22,2.2,12),SM({color:0x4a5a3a,roughness:0.6})); tube.rotation.x=Math.PI/2; rl.add(tube); rl.position.set(0.1,-0.9,0.2); g.add(rl);
  g.visible=false; u.armR.add(g); u.gun=g; }
var wcd=0, aimT=0, projs=[];
function hitFrom(o,d,maxT){ ray.ray.origin.copy(o); ray.ray.direction.copy(d); var best=null, vr=voxelRay(o,d,maxT);
  if(vr) best={point:o.clone().addScaledVector(d,vr.t),normal:new V3(vr.n[0],vr.n[1],vr.n[2]),voxel:[vr.vx,vr.vy,vr.vz],vtype:vr.type,dist:vr.t};
  var hs=ray.intersectObjects(pickables,false);
  for(var i=0;i<hs.length;i++){ if(!hs[i].face) continue; if(hs[i].distance>maxT) break; if(best&&best.dist<=hs[i].distance) break; var nn=hs[i].face.normal.clone().transformDirection(hs[i].object.matrixWorld); best={point:hs[i].point,normal:nn,pid:hs[i].object.userData.pid,aid:hs[i].object.userData.aid,mid:hs[i].object.userData.mid,dist:hs[i].distance}; break; }
  return best; }
function aimPoint(cx,cy){ var h=hitAt(cx,cy,320), d=ray.ray.direction.clone(), o=ray.ray.origin.clone(), hp=hero.pos;
  if(!fpActive()&&(cx===null||!h||h.point.distanceTo(hp)<5)){ var hand=new V3(hp.x,hp.y+2.7,hp.z), dd=d.clone(); if(cx===null||!h){ dd.y=Math.max(-0.12,Math.min(0.5,dd.y+0.22)); } dd.normalize(); var h2=hitFrom(hand,dd,320); return {h:h2,dir:dd,pt:h2?h2.point.clone():hand.addScaledVector(dd,240)}; }
  return {h:h,dir:d,pt:h?h.point.clone():o.addScaledVector(d,240)}; }
function fireWeapon(cx,cy){
  if(!S.walking||S.driving||hero.dead||wcd>0) return false; var w=WEAP.find(function(q){ return q.id===S.weapon; }); if(!w||w.id==='none') return false;
  if(!weapOK(w)){ selWeapon('none'); toast('彈藥用完了'); return true; }
  wcd=w.cd; var A=aimPoint(cx,cy), hp=hero.pos, hand=new V3(hp.x,hp.y+2.7,hp.z), to=A.pt.clone().sub(hand); hero.yaw=Math.atan2(to.x,to.z); aimT=0.8; if(hero.obj) hero.obj.rotation.y=hero.yaw;
  var fwd=to.clone().normalize(), muzzle=hand.clone().addScaledVector(fwd,1.1).add(new V3(Math.cos(hero.yaw)*-0.5,0,Math.sin(hero.yaw)*0.5));
  if(S.mode==='survival'&&w.ammo){ takeItem(w.ammo,1); renderWeap(); }
  if(w.id==='pistol') shootPistol(muzzle,A);
  else if(w.id==='grenade') launch('grenade',muzzle,fwd.clone().multiplyScalar(20).add(new V3(0,6,0)));
  else if(w.id==='rocket'){ launch('rocket',muzzle,fwd.clone().multiplyScalar(46)); boomSnd(0.3); }
  else if(w.id==='bomb'){ var h=A.h; if(!h||A.pt.distanceTo(hand)>40){ toast('太遠了，靠近一點再放'); if(S.mode==='survival') addItem('tnt',1); return true; } var pl=placementFor(h,'BOMB',0); if(!pl){ toast('這裡放不下'); if(S.mode==='survival') addItem('tnt',1); return true; } addPiece({t:'BOMB',x:pl.x,y:pl.y,z:pl.z,r:0,c:4,m:0}); snd('place'); toast('\uD83D\uDCA3 已放置，按 \uD83D\uDCA5 (B) 遙控引爆，或射擊它'); }
  else if(w.id==='fire'){ var hf=A.h; if(!hf||A.pt.distanceTo(hand)>30){ toast('太遠了，靠近一點點火'); return true; } snd('tick'); for(var fi=0;fi<4;fi++) puff(A.pt.x,A.pt.y,A.pt.z,0xff9a30,0.25,1.5);
    var lit=false; if(hf.pid!==undefined) lit=ignitePiece(pieces.get(hf.pid)); else if(hf.voxel){ lit=igniteVox(hf.voxel[0],hf.voxel[1],hf.voxel[2]); } if(!lit) lit=igniteAt(A.pt.x,A.pt.y,A.pt.z,2.2,1)>0; if(!lit) toast('這裡燒不起來（木頭、樹葉、羊毛、木製積木才會燒）'); }
  else if(w.id==='water'){ var tp=A.pt.distanceTo(hand)>22?hand.clone().addScaledVector(A.dir,22):A.pt; for(var wi=0;wi<4;wi++){ var q=hand.clone().lerp(tp,0.25+wi*0.25); puff(q.x+(Math.random()-.5)*0.6,q.y,q.z+(Math.random()-.5)*0.6,0xeef8ff,0.3+wi*0.15,0.3); } var nx=extinguishAt(tp.x,tp.y,tp.z,4); if(nx) toast('\uD83E\uDDEF 撲滅 '+nx+' 處火焰'); }
  else if(w.id==='nuke'){ var t=A.pt; launch('nuke',new V3(t.x,Math.max(t.y,hp.y)+90,t.z),new V3(0,-40,0)); toast('☢\uFE0F 核彈投下！快逃到 80 格以外！'); siren(); }
  return true;
}
function tracer(a,b){ var g=new T.BufferGeometry().setFromPoints([a,b]), l=new T.Line(g,new T.LineBasicMaterial({color:0xfff2a0,transparent:true,opacity:1})); fxAdd(l,function(f,k){ f.o.material.opacity=1-k; },0.08);
  var fl=new T.Mesh(new T.SphereGeometry(0.22,8,6),new T.MeshBasicMaterial({color:0xffd060,transparent:true})); fl.position.copy(a); fxAdd(fl,function(f,k){ f.o.material.opacity=1-k; f.o.scale.setScalar(1+k); },0.07); }
function spark(p,col){ for(var i=0;i<3;i++) puff(p.x,p.y,p.z,col||0xffd27a,0.18,1.5); }
function shootPistol(muzzle,A){ shotSnd(); var h=A.h, end=A.pt; tracer(muzzle,end); if(!h) return;
  if(h.mid!==undefined){ var m=mobs.find(function(q){ return q.id===h.mid; }); if(m){ m.hp-=7; m.hurt=0.25; m.kx=A.dir.x*8; m.kz=A.dir.z*8; m.vy=3; spark(end,0x8a1010); if(m.hp<=0) killMob(m); } return; }
  if(h.aid!==undefined){ var an=animals.find(function(q){ return q.id===h.aid; }); if(an){ an.hp=(an.hp===undefined?ANIM_HP[an.kind]||6:an.hp)-6; an.flee=3; an.moving=true; spark(end,0x8a1010); if(an.hp<=0){ if(S.mode==='survival') (ANIM_DROP[an.kind]||[]).forEach(function(q){ dropItem(q[0],q[1],an.x,an.y+0.8,an.z); }); removeAnimal(an.id); changed(); } } return; }
  if(h.pid!==undefined){ var p=pieces.get(h.pid); if(!p) return; var d=DEF[p.t]; spark(end);
    if(d.bomb){ igniteBomb(p,0.05); return; }
    if(Math.random()<0.08&&burnable(p)) ignitePiece(p);
    var small=d.w*d.d*d.h<=24||p.m===7||/^WIN|GLASS|BULB|LAMP|CONE|TCONE|FLOWER|VASE|BARREL|BOTTLE/.test(p.t);
    if(small){ var o=detachPiece(p); if(o){ pieceBody(o,p,A.dir.clone().multiplyScalar(12).add(new V3(0,4,0))); collapseNear(end.x,end.y,end.z,4); changed(); } }
    return; }
  if(h.voxel){ spark(end,0xcfc7b0); var t=h.vtype; if(t===13||t===6){ setVoxel(h.voxel[0],h.voxel[1],h.voxel[2],0); flushUrgent(); for(var i=0;i<5;i++) puff(end.x,end.y,end.z,t===13?0xcfeaff:0x3f9b3a,0.25,1); snd('break'); } }
}
var projGeo={};
function launch(kind,pos,vel){ var o;
  if(kind==='grenade'){ o=new T.Mesh(new T.SphereGeometry(0.28,10,8),SM({color:0x3d5a2a,roughness:0.6})); }
  else if(kind==='rocket'){ o=new T.Group(); var b=new T.Mesh(new T.CylinderGeometry(0.16,0.16,1.1,10),SM({color:0x6a7a5a})); b.rotation.x=Math.PI/2; o.add(b); var tip=new T.Mesh(new T.ConeGeometry(0.16,0.35,10),SM({color:0xd0231a})); tip.rotation.x=Math.PI/2; tip.position.z=0.72; o.add(tip); }
  else { o=new T.Group(); var c=new T.Mesh(new T.CylinderGeometry(0.9,0.9,3.2,16),SM({color:0x2e3a2a,metalness:0.4,roughness:0.5})); o.add(c); var nz=new T.Mesh(new T.SphereGeometry(0.9,16,10),c.material); nz.position.y=-1.6; o.add(nz); for(var i=0;i<4;i++){ var f=new T.Mesh(new T.BoxGeometry(0.08,1.0,1.4),SM({color:0xffd21a})); f.position.y=1.8; f.rotation.y=i*Math.PI/2; f.position.x=Math.sin(i*Math.PI/2)*0.6; f.position.z=Math.cos(i*Math.PI/2)*0.6; o.add(f); } }
  o.position.copy(pos); o.castShadow=true; scene.add(o); projs.push({k:kind,o:o,v:vel,t:0,fuse:kind==='grenade'?2.4:kind==='rocket'?5:30,trail:0}); }
function projUpdate(dt){
  for(var i=projs.length-1;i>=0;i--){ var p=projs[i], o=p.o, pos=o.position; p.t+=dt; p.v.y-=(p.gv!==undefined?p.gv:p.k==='rocket'?1.5:p.k==='nuke'?8:GRAV)*dt;
    var np=pos.clone().addScaledVector(p.v,dt), hit=false;
    if(p.k==='grenade'){ var g=groundAt(np.x,np.z,pos.y+0.3); if(isSolid(Math.floor(np.x),Math.floor(pos.y/PH),Math.floor(pos.z))){ p.v.x*=-0.4; np.x=pos.x; } if(isSolid(Math.floor(pos.x),Math.floor(pos.y/PH),Math.floor(np.z))){ p.v.z*=-0.4; np.z=pos.z; }
      if(np.y<g+0.28){ np.y=g+0.28; if(p.v.y<-2){ p.v.y=-p.v.y*0.35; snd('bump'); } else p.v.y=0; p.v.x*=0.7; p.v.z*=0.7; } o.rotation.x+=dt*8; }
    else { var steps=Math.ceil(p.v.length()*dt/0.5); for(var s=1;s<=steps&&!hit;s++){ var q=pos.clone().lerp(np,s/steps); if(q.y<0||isSolid(Math.floor(q.x),Math.floor(q.y/PH),Math.floor(q.z))){ hit=true; np=q; } }
      if(!hit&&p.k==='rocket'){ mobs.concat(animals).forEach(function(m){ if(!hit&&Math.hypot(m.x-np.x,(m.y+1)-np.y,m.z-np.z)<1.6) hit=true; }); }
      var dir=p.v.clone().normalize(); o.lookAt(o.position.clone().add(dir)); if(p.k==='nuke'){ o.rotation.set(0,0,0); }
      p.trail-=dt; if(p.trail<=0){ p.trail=p.k==='rocket'?0.03:0.08; puff(pos.x,pos.y,pos.z,p.k==='rocket'?0xdddddd:0x999999,p.k==='rocket'?0.3:0.6,0.5); } }
    pos.copy(np);
    if(hit||p.t>=p.fuse){ scene.remove(o); projs.splice(i,1); explode(pos.x,pos.y+0.3,pos.z,p.R||(p.k==='grenade'?5.5:p.k==='rocket'?6.5:30),{nuke:p.k==='nuke'}); }
  }
}
function siren(){ if(!S.sound) return; try{ var a=ac(), t=a.currentTime, o=a.createOscillator(), g=a.createGain(); o.type='sawtooth'; o.frequency.setValueAtTime(300,t); for(var i=0;i<4;i++){ o.frequency.linearRampToValueAtTime(800,t+i*0.8+0.4); o.frequency.linearRampToValueAtTime(300,t+i*0.8+0.8); } g.gain.setValueAtTime(0.05,t); g.gain.linearRampToValueAtTime(0.001,t+3.2); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t+3.3); }catch(e){ bkgErr(e,'w_weap'); } }
var weapRT=0;
function weapUpdate(dt){
  wcd=Math.max(0,wcd-dt); projUpdate(dt); if(fireHeld&&(S.weapon==='pistol'||S.weapon==='water')&&wcd<=0) fireWeapon(null,null);
  var on=S.walking&&!S.driving; root.classList.toggle('bkg-armed',on&&S.weapon!=='none');
  if(on&&hero.obj&&S.weapon!=='none'){ var u=hero.obj.userData; if(S.weapon==='pistol'||S.weapon==='rocket'){ u.armR.rotation.x=-1.5; if(S.weapon==='rocket') u.armL.rotation.x=-1.3; } if(aimT>0){ aimT-=dt; hero.obj.rotation.y=hero.yaw; } }
  if(S.mode==='survival'){ weapRT-=dt; if(weapRT<=0){ weapRT=1; var w=WEAP.find(function(q){ return q.id===S.weapon; }); if(w&&w.id!=='none'&&!weapOK(w)) S.weapon='none'; renderWeap(); } }
}
var fireHeld=false;
(function(){ var fb=$('.bkg-fire'); if(!fb) return; fb.addEventListener('pointerdown',function(e){ e.preventDefault(); e.stopPropagation(); fireHeld=true; fireWeapon(null,null); });
  ['pointerup','pointerleave','pointercancel'].forEach(function(ev){ fb.addEventListener(ev,function(){ fireHeld=false; }); }); })();
/* ================= v10 工程機具實際作業：挖土機挖掘／倒土、吊車吊掛、砂石車傾卸 ================= */
var ARMK={T:[0.15,0.6,1.0],reach:[0.05,-0.45,-0.3],down:[0.55,-0.3,-0.3],drag:[0.48,0.4,0.55],lift:[0.0,0.45,1.25],open:[0.0,0.25,-0.5]};
var work={dig:null,cargo:null,v:null}, craneIn={slew:0,boom:0}, dirtMat=null;
function vehItem(t){ return veh?veh.items.find(function(it){ return it.t===t&&it.obj; }):null; }
function armAngles(it){ if(it._arm) return it._arm.slice(); if(it.ex&&it.ex.arm) return it.ex.arm.slice(); var ex=exOf(it), q=it._u!==undefined?it._u:(ex.lift?1:0); return DEF.TEXHOUSE.hyd.chain.map(function(rg){ return rg[0]+(rg[1]-rg[0])*q; }); }
function armApply(it,a){ it._arm=a; (it.ex||(it.ex={})).arm=a.map(function(q){ return +q.toFixed(3); }); var u=it.obj.userData; if(!u.frames) return; for(var i=0;i<3;i++) if(u.frames[i+1]) u.frames[i+1].rotation.x=a[i]; updRams(it.obj); u._q=NaN; }
function setLoadVis(it){ var f=it.obj.userData.frames&&it.obj.userData.frames[3]; if(!f) return; if(!f.userData.load){ if(!dirtMat) dirtMat=SM({color:0x7a5532,roughness:1}); var m=new T.Mesh(new T.DodecahedronGeometry(0.62,0),dirtMat); m.scale.set(1,0.6,1); m.position.set(0,-0.72,0.25); f.add(m); f.userData.load=m; }
  var n=it.load||0; f.userData.load.visible=n>0; f.userData.load.scale.set(0.7+n*0.06,0.45+n*0.05,0.7+n*0.05); }
function digStart(){ var it=vehItem('TEXHOUSE'); if(!it||work.dig) return; if((it.load||0)>=8){ toast('挖斗滿了，按「\uD83E\uDEA3 倒土」'); snd('err'); return; }
  work.dig={it:it,seq:[['reach',0.7],['down',0.8,1],['drag',1.2,1],['lift',0.9]],i:0,t:0,from:armAngles(it),got:0}; }
function dumpStart(){ var it=vehItem('TEXHOUSE'); if(!it||work.dig) return; if(!it.load){ toast('挖斗是空的，先按「⛏ 挖掘」'); return; } work.dig={it:it,seq:[['open',0.8,0,1],['lift',0.7]],i:0,t:0,from:armAngles(it)}; }
function armHome(){ var it=vehItem('TEXHOUSE'); if(!it||work.dig) return; work.dig={it:it,seq:[['T',1.0]],i:0,t:0,from:armAngles(it),home:1}; }
function digUpdate(dt){ var w=work.dig; if(!w) return; if(!veh||veh.items.indexOf(w.it)<0){ work.dig=null; return; }
  var st=w.seq[w.i]; w.t+=dt; var k=Math.min(1,w.t/st[1]), e=k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2, tg=ARMK[st[0]];
  armApply(w.it,w.from.map(function(a,i){ return a+(tg[i]-a)*e; })); if(st[2]) bucketDig(w);
  hydSndT-=dt; if(hydSndT<=0){ hydSndT=0.35; snd('hyd'); }
  if(k>=1){ if(st[3]) bucketDump(w.it); w.from=tg.slice(); w.i++; w.t=0;
    if(w.i>=w.seq.length){ work.dig=null; if(w.got!==undefined&&st[0]==='lift'&&w.seq.length===4) toast(w.got?('⛏ 挖起 '+w.it.load+' 塊土石。開到要放的地方按「\uD83E\uDEA3 倒土」（可以倒進砂石車斗）'):'這裡沒挖到東西：把挖土機開到土堆或地面前方再挖'); if(w.home){ w.it._arm=null; if(w.it.ex) delete w.it.ex.arm; } } }
}
var _bp=new V3();
function bucketDig(w){ var it=w.it, f=it.obj.userData.frames[3]; veh.g.updateMatrixWorld(true); var got=false, hitP=new Set();
  [[-0.5,-1.25,1.0],[0,-1.3,1.0],[0.5,-1.25,1.0],[-0.4,-1.0,0.3],[0.4,-1.0,0.3],[0,-0.6,0.6]].forEach(function(lp){ _bp.set(lp[0],lp[1],lp[2]); f.localToWorld(_bp);
    var vx=Math.floor(_bp.x/VS), vy=Math.floor(_bp.y/VH), vz=Math.floor(_bp.z/VS), t=getVoxel(vx,vy,vz);
    if(t&&t!==BEDROCK&&(it.load||0)<8&&BLK[t].hard>=0){ setVoxel(vx,vy,vz,0); it.load=(it.load||0)+1; (it.loadT=it.loadT||[]).push(t); got=true; w.got++; for(var i=0;i<3;i++) puff(_bp.x,_bp.y+0.5,_bp.z,(BLK[t].sc)||0x7a5532,0.4,1.2); snd('dig'); }
    var o=occ.get(key(Math.floor(_bp.x),Math.floor(_bp.y/PH),Math.floor(_bp.z))); if(o!==undefined) hitP.add(o); });
  if(got){ flushUrgent(); setLoadVis(it); it.ex.load=(it.loadT||[]).slice(); }
  if(hitP.size){ var fw=new V3(Math.sin(veh.yaw+veh.h0),0,Math.cos(veh.yaw+veh.h0)); hitP.forEach(function(id){ var p=pieces.get(id); if(!p) return; if(DEF[p.t].bomb){ igniteBomb(p,0.2); return; } var o=detachPiece(p); if(o) pieceBody(o,p,fw.clone().multiplyScalar(-3).add(new V3(0,6,0))); }); collapseNear(_bp.x,_bp.y,_bp.z,6); changed(); }
}
function bucketDump(it){ var f=it.obj.userData.frames[3]; veh.g.updateMatrixWorld(true); _bp.set(0,-0.8,0.3); f.localToWorld(_bp);
  (it.loadT||[]).forEach(function(t,i){ blockBody(t,_bp.x+(Math.random()-.5)*1.4,_bp.y-0.6-i*0.3,_bp.z+(Math.random()-.5)*1.4,new V3((Math.random()-.5)*2,-2,(Math.random()-.5)*2)); });
  for(var i=0;i<6;i++) puff(_bp.x,_bp.y,_bp.z,0x8a6a48,0.5,0.6); snd('break'); it.load=0; it.loadT=[]; if(it.ex) delete it.ex.load; setLoadVis(it); }

/* ---- 吊車：旋轉、吊臂俯仰、吊鉤抓取積木組或方塊，貨物以單擺物理擺動 ---- */
var HOOK_TIP=[0,-0.1,-9.55];
function hookWorld(it){ var fr=it.obj.userData.frames; if(!fr||!fr[2]) return null; (veh?veh.g:it.obj).updateMatrixWorld(true); var p=new V3(HOOK_TIP[0],HOOK_TIP[1],HOOK_TIP[2]); fr[2].localToWorld(p); return p; }
function craneUpdate(dt){ var it=vehItem('TCRANE'); if(!it){ if(work.cargo) dropCargo(); return; } var ex=exOf(it);
  var sl=craneIn.slew+((keys.KeyN?1:0)-(keys.KeyM?1:0)), bm=craneIn.boom+((keys.KeyU?1:0)-(keys.KeyJ?1:0));
  if(sl){ ex.slew=(ex.slew||0)+sl*dt*0.7; }
  if(bm){ var cur=it._u!==undefined?it._u:(typeof ex.lift==='number'?ex.lift:(ex.lift?1:0)); ex.lift=Math.max(0,Math.min(1,cur+bm*dt*0.3)); it._u=ex.lift; }
  if(sl||bm){ hydSndT-=dt; if(hydSndT<=0){ hydSndT=0.3; snd('hyd'); } }
  var c=work.cargo; if(!c) return; var hp=hookWorld(it); if(!hp) return;
  c.len=Math.max(1.4,c.len-dt*2.2+((keys.KeyK||craneIn.down)?dt*4.4:0));
  c.vel.y-=GRAV*dt; c.vel.multiplyScalar(Math.pow(0.6,dt)); c.pos.addScaledVector(c.vel,dt);
  var d=c.pos.clone().sub(hp), L=d.length(); if(L>c.len){ d.multiplyScalar(1/L); c.pos.copy(hp).addScaledVector(d,c.len); var rv=c.vel.dot(d); if(rv>0) c.vel.addScaledVector(d,-rv); }
  var g=groundAt(c.pos.x,c.pos.z,c.pos.y)+c.top.y; if(c.pos.y<g){ c.pos.y=g; if(c.vel.y<0) c.vel.y=0; c.vel.x*=0.8; c.vel.z*=0.8; }
  c.g.position.set(c.pos.x-c.top.x,c.pos.y-c.top.y,c.pos.z-c.top.z);
  var a=c.line.geometry.attributes.position; a.setXYZ(0,hp.x,hp.y,hp.z); a.setXYZ(1,c.pos.x,c.pos.y+0.3,c.pos.z); a.needsUpdate=true; c.line.geometry.computeBoundingSphere();
  c.hook.position.set(c.pos.x,c.pos.y+0.35,c.pos.z);
}
function hookToggle(){ var it=vehItem('TCRANE'); if(!it) return; if(work.cargo){ dropCargo(); toast('\uD83E\uDE9D 放下貨物'); return; } var hp=hookWorld(it); if(!hp) return;
  var best=null; pieces.forEach(function(p){ var def=DEF[p.t]; if(def.animal) return; var dm=dims(def,p.r), cx=p.x+dm[0]/2, cz=p.z+dm[1]/2, top=(p.y+def.h)*PH, d=Math.hypot(cx-hp.x,cz-hp.z);
    if(d<2.2+Math.max(dm[0],dm[1])*0.35&&top<=hp.y+0.6&&hp.y-top<16){ var sc=d+(hp.y-top)*0.1; if(!best||sc<best.sc) best={p:p,sc:sc}; } });
  if(best){ var ids=connected(best.p.id,false,250); if(!ids){ toast('太重了（超過 250 塊或和地面建築相連），吊不起來'); snd('err'); return; } grabPieces(ids,hp); return; }
  var vx=Math.floor(hp.x/VS), vz=Math.floor(hp.z/VS), vy0=Math.floor(hp.y/VH);
  for(var vy=vy0;vy>=Math.max(1,vy0-7);vy--){ var t=getVoxel(vx,vy,vz); if(t&&t!==BEDROCK&&BLK[t].hard>=0){ setVoxel(vx,vy,vz,0); flushUrgent(); grabBlock(t,vx,vy,vz,hp); return; } }
  toast('吊鉤正下方沒有東西：用 ⟲⟳ 旋轉、⬆⬇ 吊臂或移動車子，把吊鉤對準貨物'); snd('err'); }
function cargoRig(g,top,hp){ var lg=new T.BufferGeometry().setFromPoints([hp.clone(),hp.clone()]), line=new T.Line(lg,new T.LineBasicMaterial({color:0x222222})); scene.add(line);
  var hk=new T.Mesh(new T.BoxGeometry(0.5,0.6,0.35),SM({color:0xffcf33,roughness:0.4})); scene.add(hk);
  var pos=new V3(g.position.x+top.x,g.position.y+top.y,g.position.z+top.z); work.cargo={g:g,top:top,pos:pos,vel:new V3(),len:Math.max(1.4,hp.distanceTo(pos)),line:line,hook:hk}; snd('pick'); }
function grabPieces(ids,hp){ var b=makeChunk(ids,new V3()); if(!b) return; var W=0,H=0,Dd=0; b.items.forEach(function(it){ var dm=dims(DEF[it.t],it.r); W=Math.max(W,it.x+dm[0]); Dd=Math.max(Dd,it.z+dm[1]); H=Math.max(H,(it.y+DEF[it.t].h)*PH); });
  work.cargoChunk=b; cargoRig(b.o,new V3(W/2,H,Dd/2),hp); collapseNear(hp.x,hp.y-10,hp.z,8); changed(); toast('\uD83E\uDE9D 吊起 '+ids.length+' 塊積木！再按一次 \uD83E\uDE9D 放下'); }
function grabBlock(t,vx,vy,vz,hp){ if(!blkGeo) blkGeo=new T.BoxGeometry(1.9,2.3,1.9); var g=new T.Group(), m=new T.Mesh(blkGeo,blkMat(t)); m.position.set(1,1.15,1); m.castShadow=true; g.add(m); g.position.set(vx*VS,vy*VH,vz*VS); scene.add(g);
  work.cargoChunk=null; work.cargoBlock=t; cargoRig(g,new V3(1,2.3,1),hp); toast('\uD83E\uDE9D 吊起一塊'+BLK[t].n+'，再按一次 \uD83E\uDE9D 放下'); }
function dropCargo(){ var c=work.cargo; if(!c) return; scene.remove(c.line); scene.remove(c.hook); work.cargo=null;
  if(work.cargoChunk){ var b=work.cargoChunk; work.cargoChunk=null; b.v=c.vel.clone(); b.cx=Math.round(b.o.position.x); b.cz=Math.round(b.o.position.z); b.t=0; bodies.push(b); }
  else { scene.remove(c.g); blockBody(work.cargoBlock,c.pos.x,c.pos.y-1.15,c.pos.z,c.vel.clone()); } }
/* ---- 砂石車傾卸：斗內的土堆滑落到地上 ---- */
function tipDump(p,o,isVeh){
  if(p._u<0.3){ p._dumped=false; return; } if(p._u<0.6||p._dumped) return; p._dumped=true;
  o.updateMatrixWorld(true); var q=new T.Quaternion(); o.getWorldQuaternion(q); var back=new V3(0,0,-1).applyQuaternion(q), list=[];
  if(isVeh&&veh&&veh.loads&&veh.loads.length){ var nl=spillLoads(veh,back.clone().multiplyScalar(6).add(new V3(0,1,0))); toast('\uD83D\uDE9A 傾卸 '+nl+' 件貨物'); }
  if(isVeh&&veh){ veh.items.slice().forEach(function(it){ if(it.t!=='DIRTPILE'||!it.obj) return; var wp=new V3(); it.obj.getWorldPosition(wp); list.push([wp,(it.ex&&it.ex.bt)||2]); it.obj.parent.remove(it.obj); veh.items.splice(veh.items.indexOf(it),1); veh.orig=veh.orig.filter(function(r){ return r.id!==it.id; }); }); }
  else { var def=DEF[p.t], dm=dims(def,p.r); pieces.forEach(function(q2){ if(q2.t!=='DIRTPILE') return; if(q2.x>=p.x-1&&q2.x<p.x+dm[0]+1&&q2.z>=p.z-1&&q2.z<p.z+dm[1]+1&&q2.y>=p.y&&q2.y<=p.y+def.h+12){ var wp=q2.obj.position.clone(); list.push([wp,(q2.ex&&q2.ex.bt)||2]); removePiece(q2.id,true); } }); }
  list.forEach(function(a,i){ blockBody(a[1],a[0].x,a[0].y+1.2,a[0].z,back.clone().multiplyScalar(7+Math.random()*3).add(new V3((Math.random()-.5)*2,1+i*0.3,(Math.random()-.5)*2))); });
  if(list.length){ snd('break'); toast('\uD83D\uDE9A 傾卸 '+list.length+' 堆土石'); changed(); }
}
/* ---- 駕駛 HUD 上的作業按鈕 ---- */
var workOpen=null;
function workHud(){ var box=$('.bkg-work'); if(!box) return; box.innerHTML=''; var tg=$('.bkg-worktog'); if(tg) tg.remove(); if(!veh){ box.style.display='none'; return; }
  function B(txt,tip,down,up,cls){ var b=document.createElement('button'); b.textContent=txt; b.title=tip; if(cls) b.className=cls; b.addEventListener('pointerdown',function(e){ e.preventDefault(); e.stopPropagation(); b.classList.add('on'); down(); });
    ['pointerup','pointerleave','pointercancel'].forEach(function(ev){ b.addEventListener(ev,function(){ b.classList.remove('on'); if(up) up(); }); }); box.appendChild(b); }
  function H(o,k,v){ return [function(){ o[k]=v; },function(){ o[k]=0; }]; }
  var ex=vehItem('TEXHOUSE'), cr=vehItem('TCRANE'), h;
  if(ex){ B('⛏ 自動挖','自動挖一斗 (Z)',digStart,null,'w2'); B('\uD83E\uDEA3 倒土','倒土 (X)',dumpStart,null,'w2');
    h=H(armIn,'b',1); B('大臂⬆','大臂升 (U)',h[0],h[1]); h=H(armIn,'b',-1); B('大臂⬇','大臂降 (J)',h[0],h[1]);
    h=H(armIn,'s',-1); B('小臂伸','小臂往外伸 (K)',h[0],h[1]); h=H(armIn,'s',1); B('小臂收','小臂往內收 (I)',h[0],h[1]);
    h=H(armIn,'k',1); B('挖斗收','挖斗內收＝挖 (P)',h[0],h[1]); h=H(armIn,'k',-1); B('挖斗開','挖斗打開＝倒 (O)',h[0],h[1]);
    h=H(armIn,'sl',1); B('⟲ 旋轉','上部左轉 (N)',h[0],h[1]); h=H(armIn,'sl',-1); B('⟳ 旋轉','上部右轉 (M)',h[0],h[1]); B('↩ 收臂','手臂收回 (C)',armHome); }
  if(cr){ B('\uD83E\uDE9D 吊掛','吊起／放下 (Z)',hookToggle,null,'w2'); h=H(craneIn,'slew',1); B('⟲','吊臂左轉 (N)',h[0],h[1]); h=H(craneIn,'slew',-1); B('⟳','吊臂右轉 (M)',h[0],h[1]);
    h=H(craneIn,'boom',1); B('⬆ 吊臂','吊臂升 (U)',h[0],h[1]); h=H(craneIn,'boom',-1); B('⬇ 吊臂','吊臂降 (J)',h[0],h[1]); h=H(craneIn,'down',1); B('⤓ 放鋼索','放長鋼索 (K)',h[0],h[1]); }
  roadHud(B); grabHud(B,H); mach2Hud(B,H); sirenHud(B);
  if(!box.children.length){ box.style.display='none'; return; }
  if(workOpen===null) workOpen=!(window.matchMedia&&window.matchMedia('(max-width: 760px)').matches);
  box.style.display=workOpen?'':'none';
  var t=document.createElement('button'); t.className='bkg-worktog'; t.textContent='\uD83D\uDEE0'; t.title='作業面板'; t.addEventListener('click',function(){ workOpen=!workOpen; box.style.display=workOpen?'':'none'; t.classList.toggle('on',workOpen); }); t.classList.toggle('on',workOpen); $('.bkg-dbtns').insertBefore(t,$('.bkg-exitcar'));
  if(!ex&&!cr) return;
  toast(ex?'挖土機：\uD83D\uDEE0 作業面板可分別控制大臂、小臂、挖斗、旋轉；挖斗插進土裡收斗就會挖起來':'吊車：\uD83E\uDE9D 吊掛 (Z)、⟲⟳ 旋轉 (N/M)、⬆⬇ 吊臂 (U/J)');
}
function workKey(k){ if(!S.driving||!veh) return false; if(roadKey(k)||grabKey(k)||mach2Key(k)) return true;
  if(k==='KeyZ'){ if(vehItem('TEXHOUSE')) digStart(); else if(vehItem('TCRANE')) hookToggle(); else return false; return true; }
  if(k==='KeyX'&&vehItem('TEXHOUSE')){ dumpStart(); return true; } if(k==='KeyC'&&vehItem('TEXHOUSE')){ armHome(); return true; } return false; }
function workReset(keep){ mach2Reset(); if(work.grab) grabRelease(); if(veh&&veh.loads) spillLoads(veh,null); var ci=vehItem('TCRANE'); if(work.cargo){ if(keep===false||!ci) dropCargo(); else { ci.ex=ci.ex||{}; ci.ex.cargo=cargoData(); var c=work.cargo; scene.remove(c.line); scene.remove(c.hook); scene.remove(c.g); work.cargo=null; work.cargoChunk=null; } }
  work.dig=null; for(var k in craneIn) craneIn[k]=0; for(var k2 in armIn) armIn[k2]=0; }
function workUpdate(dt){ sirenUpdate(dt); bubbleUpdate(dt); mach2Update(dt); aiUpdate(dt); envUpdate(dt); townUpdate(dt); villUpdate(dt); careerUpdate(dt); combatUpdate(dt); natureUpdate(dt); structUpdate(dt); if(typeof warUpdate==='function') warUpdate(dt); if(typeof carveUpdate==='function') carveUpdate(dt); if(typeof circUpdate==='function') circUpdate(dt); if(typeof shopFrame==='function') shopFrame(dt); if(typeof cloudTick==='function') cloudTick(dt); if(typeof ecoFrame==='function') ecoFrame(dt); if(typeof waterFrame==='function') waterFrame(dt); if(typeof restFrame==='function') restFrame(dt); if(typeof trainFrame==='function') trainFrame(dt); if(typeof facFrame==='function') facFrame(dt); if(typeof deepFrame==='function') deepFrame(dt); if(typeof bucketFrame==='function') bucketFrame(dt); if(typeof lt2Frame==='function'){ lt2Frame(dt); lt2Btn(dt); } if(veh!==work.v){ work.v=veh; if(veh){ var si=veh.items.find(function(it){ return it.ex&&it.ex.siren; }); veh.siren=si?si.ex.siren:null; workRestore(); vehDamageInit(veh); if(vehItem('TFIFTH')) hitchToggle(true); } workHud(); } if(!veh){ if(work.cargo) dropCargo(); return; } digUpdate(dt); armManual(dt); craneUpdate(dt); roadWork(dt); grabUpdate(dt); }

/* ---- 挖土機手動操作：大臂、小臂、挖斗、上部旋轉 ---- */
var armIn={b:0,s:0,k:0,sl:0}, ARM_LIM=[[-0.55,0.62],[-0.55,0.75],[-0.6,1.35]];
function armManual(dt){ var it=vehItem('TEXHOUSE'); if(!it||work.dig) return;
  var b=armIn.b+((keys.KeyU?1:0)-(keys.KeyJ?1:0)), st=armIn.s+((keys.KeyI?1:0)-(keys.KeyK?1:0)), bk=armIn.k+((keys.KeyP?1:0)-(keys.KeyO?1:0)), sl=armIn.sl+((keys.KeyN?1:0)-(keys.KeyM?1:0));
  if(sl){ it.ex=it.ex||{}; it.ex.hslew=+(((it.ex.hslew||0)+sl*dt*0.8)%(Math.PI*2)).toFixed(4); it.obj.rotation.y=it.r*Math.PI/2+it.ex.hslew; }
  if(b||st||bk){ var a=armAngles(it); a[0]=Math.max(ARM_LIM[0][0],Math.min(ARM_LIM[0][1],a[0]-b*dt*0.55)); a[1]=Math.max(ARM_LIM[1][0],Math.min(ARM_LIM[1][1],a[1]+st*dt*0.7)); a[2]=Math.max(ARM_LIM[2][0],Math.min(ARM_LIM[2][1],a[2]+bk*dt*0.9));
    armApply(it,a); bucketDig({it:it,got:0}); if(a[2]<-0.3&&it.load) bucketDump(it); }
  if(b||st||bk||sl){ hydSndT-=dt; if(hydSndT<=0){ hydSndT=0.3; snd('hyd'); } }
}
/* ---- 機具狀態保存：挖斗的土、手臂姿勢、吊在半空的貨物都寫進積木資料（存檔、分享碼都會帶著） ---- */
function cargoData(){ var c=work.cargo; if(!c) return null; var d={top:[+c.top.x.toFixed(3),+c.top.y.toFixed(3),+c.top.z.toFixed(3)],len:+c.len.toFixed(2)};
  if(work.cargoChunk) d.rows=work.cargoChunk.items.map(function(it){ return {t:it.t,x:it.x,y:it.y,z:it.z,r:it.r,c:it.c,m:it.m,txt:it.txt,ex:it.ex,on:it.on,vhp:it.vhp}; }); else d.block=work.cargoBlock; return d; }
function cargoBuild(d){ var g=new T.Group(), items=[];
  if(d.rows) d.rows.forEach(function(r){ var o=buildObj(r.t,matsFor(r),r); placeObj(o,r.t,r.x,r.y,r.z,r.r); o.traverse(function(m){ if(m.isMesh) m.castShadow=true; }); g.add(o); var q={}; for(var k in r) q[k]=r[k]; q.obj=o; items.push(q); });
  else { if(!blkGeo) blkGeo=new T.BoxGeometry(1.9,2.3,1.9); var m=new T.Mesh(blkGeo,blkMat(d.block)); m.position.set(1,1.15,1); g.add(m); }
  return {g:g,items:items}; }
function machineState(g,def,p){ var ex=p.ex, u=g.userData;
  if(def.id==='TEXHOUSE'&&u.frames){ if(ex.arm){ for(var i=0;i<3;i++) if(u.frames[i+1]) u.frames[i+1].rotation.x=ex.arm[i]; updRams(g); }
    if(ex.load&&ex.load.length) setLoadVis({obj:g,load:ex.load.length}); }
  if(def.hook&&ex.cargo&&u.hookM){ var c=ex.cargo, cb=cargoBuild(c), outer=new T.Group(), tip=u.hookM.position.clone(); tip.y+=2.4; outer.position.set(tip.x,tip.y-c.len,tip.z); outer.rotation.y=-(p.r||0)*Math.PI/2; cb.g.position.set(-c.top[0],-c.top[1],-c.top[2]); outer.add(cb.g); g.add(outer); u.cargoG=outer;
    u.hookM.position.y=tip.y-c.len+0.35; u.cable.position.y=tip.y-c.len/2; u.cable.scale.y=c.len; }
}
function workRestore(){
  var ci=vehItem('TCRANE'); if(ci&&ci.ex&&ci.ex.cargo){ var d=ci.ex.cargo; delete ci.ex.cargo; var u=ci.obj.userData; if(u.cargoG){ ci.obj.remove(u.cargoG); u.cargoG=null; } var hp=hookWorld(ci);
    if(hp){ var cb=cargoBuild(d), top=new V3(d.top[0],d.top[1],d.top[2]); cb.g.position.set(hp.x-top.x,hp.y-d.len-top.y,hp.z-top.z); scene.add(cb.g);
      if(d.rows){ work.cargoChunk={kind:'chunk',o:cb.g,items:cb.items,v:new V3(),cx:0,cz:0,t:0}; work.cargoBlock=0; } else { work.cargoChunk=null; work.cargoBlock=d.block; }
      cargoRig(cb.g,top,hp); work.cargo.len=d.len; } }
  var hi=vehItem('TEXHOUSE'); if(hi){ if(hi.ex&&hi.ex.arm){ hi._arm=hi.ex.arm.slice(); } if(hi.ex&&hi.ex.load){ hi.loadT=hi.ex.load.slice(); hi.load=hi.loadT.length; } setLoadVis(hi);
    if(hi.ex&&hi.ex.hslew) hi.obj.rotation.y=hi.r*Math.PI/2+hi.ex.hslew;
    if(veh.seatId===hi.id&&hero.obj){ var sP=DEF.TEXHOUSE.seatPos; if(hero.obj.parent) hero.obj.parent.remove(hero.obj); hi.obj.add(hero.obj); hero.obj.position.set(sP[0],sP[1],sP[2]); hero.obj.rotation.set(0,0,0); } }
}
function syncVehOrig(){ if(!veh) return; veh.items.forEach(function(it){ var o=veh.orig.find(function(r){ return r.id===it.id; }); if(!o) return; o.ex=it.ex?JSON.parse(JSON.stringify(it.ex)):undefined; o.on=it.on; if(DEF[it.t].seat) o.vhp=veh.hp>=99.5?undefined:Math.max(1,Math.round(veh.hp)); if(it.t==='TCRANE'&&work.cargo){ o.ex=o.ex||{}; o.ex.cargo=cargoData(); } }); }
/* ================= v11 載具外觀損毀：凹陷變形、玻璃破裂、輪胎脫落、泡水；修理後恢復 ================= */
ACC.glassBr=(function(){ var c=document.createElement('canvas'); c.width=c.height=128; var x=c.getContext('2d'); x.fillStyle='rgba(200,225,240,0.55)'; x.fillRect(0,0,128,128); x.strokeStyle='rgba(255,255,255,0.95)'; x.lineWidth=1.5;
  for(var k=0;k<3;k++){ var cx=20+Math.random()*88, cy=20+Math.random()*88; for(var i=0;i<9;i++){ var a=i/9*Math.PI*2+Math.random()*0.3, l=25+Math.random()*45; x.beginPath(); x.moveTo(cx,cy); x.lineTo(cx+Math.cos(a)*l*0.5+(Math.random()-.5)*8,cy+Math.sin(a)*l*0.5+(Math.random()-.5)*8); x.lineTo(cx+Math.cos(a)*l,cy+Math.sin(a)*l); x.stroke(); } x.beginPath(); x.arc(cx,cy,6+Math.random()*8,0,7); x.stroke(); }
  var t=new T.CanvasTexture(c); t.wrapS=t.wrapT=T.RepeatWrapping; return SM({map:t,transparent:true,opacity:0.8,roughness:0.2,depthWrite:false}); })();
function applyDamageVis(g,p){ var ex=p&&p.ex; if(!ex) return; var m=g.children[0];
  if(ex.dent&&m){ m.rotation.set(ex.dent[0],0,ex.dent[1]); m.scale.set(1,ex.dent[2],ex.dent[3]||1); }
  if(ex.lw&&g.userData.spins) g.userData.spins.forEach(function(s,i){ if(ex.lw.indexOf(i)>=0){ s.lost=true; if(s.sg) s.sg.visible=false; else s.m.visible=false; } }); }
function setItemMats(it){ var mats=matsFor(it); it.obj.traverse(function(c){ if(c.isMesh&&Array.isArray(c.material)) c.material=mats; }); }
var _dv=new V3(), _dc=new V3();
function dentVehicle(v,dir,impact){
  var k=Math.min(1,Math.max(0.15,(impact-4)/14)); v.g.updateMatrixWorld(true); _dc.copy(v.g.position); _dc.y+=v.bb.H/2;
  var list=v.items.filter(function(it){ return it.obj; }).map(function(it){ it.obj.getWorldPosition(_dv); return [it,_dv.clone().sub(_dc).dot(dir)]; });
  if(!list.length) return; var mx=Math.max.apply(null,list.map(function(a){ return a[1]; }));
  list.filter(function(a){ return a[1]>mx-2.4; }).slice(0,8).forEach(function(a){ var it=a[0], ex=it.ex||(it.ex={}), d=ex.dent||[0,0,1,1];
    d[0]=Math.max(-0.22,Math.min(0.22,d[0]+(Math.random()-.5)*0.18*k)); d[1]=Math.max(-0.22,Math.min(0.22,d[1]+(Math.random()-.5)*0.18*k)); d[2]=Math.max(0.78,d[2]-Math.random()*0.05*k); d[3]=Math.max(0.78,d[3]-0.06*k);
    ex.dent=d.map(function(q){ return +q.toFixed(3); }); applyDamageVis(it.obj,it);
    if(!ex.gb&&DEF[it.t].acc.indexOf(ACC.glass)>=0&&impact>9){ ex.gb=1; setItemMats(it); snd('break'); } });
  if(impact>11&&v.hp<75&&Math.random()<0.55) loseWheel(v,dir,impact);
}
function loseWheel(v,dir,impact){
  var best=null; v.items.forEach(function(it){ var sp=it.obj&&it.obj.userData.spins; if(!sp) return; sp.forEach(function(s,i){ if(s.kind!=='wheel'||s.lost||!s.sg) return; s.sg.getWorldPosition(_dv); var pr=_dv.clone().sub(v.g.position).dot(dir); if(!best||pr>best.pr) best={it:it,s:s,i:i,pr:pr}; }); });
  if(!best) return; var s=best.s, it=best.it, ex=it.ex||(it.ex={}); (ex.lw=ex.lw||[]).push(best.i); s.lost=true;
  var w=s.sg; w.updateMatrixWorld(true); var m=w.matrixWorld.clone(); w.parent.remove(w); m.decompose(w.position,w.quaternion,w.scale); scene.add(w); w.visible=true;
  var b={kind:'mesh',o:w,v:dir.clone().multiplyScalar(impact*0.45).add(new V3((Math.random()-.5)*5,4+Math.random()*3,(Math.random()-.5)*5)),w:new V3(8,0,(Math.random()-.5)*4),rest:0,t:0,half:0}; bodies.push(b);
  v.spins=v.spins.filter(function(q){ return q!==s; }); vehWheelState(v); toast('\uD83D\uDEDE 輪胎掉了！車子會偏向一邊，按 \uD83D\uDD27 修理'); snd('crash');
}
function vehWheelState(v){ v.lost=0; v.lean=0; v.pull=0; var inv=new T.Matrix4().copy(v.g.matrixWorld).invert(), right=new V3(-Math.cos(v.h0),0,Math.sin(v.h0));
  v.items.forEach(function(it){ var sp=it.obj&&it.obj.userData.spins; if(!sp) return; sp.forEach(function(s){ if(s.kind!=='wheel'||!s.lost) return; v.lost++;
    var c=s.c||[0,0,0], a=it.r*Math.PI/2, lx=it.rx+c[0]*Math.cos(a)+c[2]*Math.sin(a), lz=it.rz-c[0]*Math.sin(a)+c[2]*Math.cos(a), side=lx*right.x+lz*right.z>0?1:-1; v.lean+=side*0.07; v.pull-=side*0.025; }); });
  v.lean=Math.max(-0.3,Math.min(0.3,v.lean)); }
function vehDamageInit(v){ if(!v) return; v.g.updateMatrixWorld(true); vehWheelState(v); v.wet=false; }
/* 泡水：陸上載具開進深水會減速、引擎進水；車上的木製零件和浮筒讓它比較慢沉 */
function vehWater(v,dt){
  if(v.pull&&Math.abs(v.speed)>0.5) v.yaw+=v.pull*v.speed*dt*0.06;
  if(v.cls!=='land') return; var wl=WATERY, P=v.pos;
  if(P.y<wl-1.0&&waterAt(P.x,P.z)){ v.speed*=Math.pow(0.35,dt); v.hp-=dt*2.5; updVhp(); if(Math.random()<dt*8) puff(P.x+(Math.random()-.5)*3,wl,P.z+(Math.random()-.5)*3,0xdff4ff,0.35,1.5);
    if(!v.wet){ v.wet=true; toast('\uD83C\uDF0A 車子泡水了！引擎進水，快開上岸'); } if(v.hp<=0) wreck(); }
  else v.wet=false;
}
function repairAll(v){ var old=v.spins.slice();
  v.items.forEach(function(it){ if(!it.ex||!(it.ex.dent||it.ex.lw||it.ex.gb)) return; delete it.ex.dent; delete it.ex.lw; delete it.ex.gb; var o=it.obj, par=o.parent, n=buildObj(it.t,matsFor(it),it); n.position.copy(o.position); n.rotation.copy(o.rotation); if(hero.obj.parent===o){ var hp_=hero.obj.position.clone(); o.remove(hero.obj); n.add(hero.obj); hero.obj.position.copy(hp_); } n.traverse(function(m){ if(m.isMesh) m.castShadow=true; }); par.remove(o); par.add(n);
    if(o.userData.frames&&it._arm){ it.obj=n; armApply(it,it._arm); } it.obj=n; });
  var sp=[]; v.items.forEach(function(it){ if(it.obj&&it.obj.userData.spins) it.obj.userData.spins.forEach(function(s){ sp.push(s); }); });
  var a=v.h0, f0x=Math.sin(a), f0z=Math.cos(a), b=v.bb, cmx=(b.minx+b.maxx)/2, cmz=(b.minz+b.maxz)/2, along=Math.abs(f0x)>0.5?(b.maxx-b.minx):(b.maxz-b.minz);
  v.items.forEach(function(it){ if(it.obj.userData.spins) it.obj.userData.spins.forEach(function(s){ if(s.kind!=='wheel'||!s.sg) return; var ra=it.r*Math.PI/2, c=s.c||[0,0,0], wx=it.rx+c[0]*Math.cos(ra)+c[2]*Math.sin(ra), wz=it.rz-c[0]*Math.sin(ra)+c[2]*Math.cos(ra); s.st=s.steer!==false&&((wx-cmx)*f0x+(wz-cmz)*f0z)>along*0.18; }); });
  v.spins=sp; v.lost=0; v.lean=0; v.pull=0; v.roll=0;
  var hk=v.items.find(function(it){ return it.t==='TEXHOUSE'; }); if(hk) setLoadVis(hk);
}
/* ================= v11 火與水：引燃、蔓延、燒毀、滅火；水中浮力 ================= */
var FLAM={5:0.5,6:0.9,7:0.6,18:0.4,20:0.8,23:0.3,24:0.4,29:0.7,30:0.8,31:0.8,32:0.8,33:0.8,34:0.8};
var BURN_P=/^(TREE|PINE|PALM|BUSH|GRASS|FLOWER|FLOWERBED|BENCH|CHAIR|TABLE|BARREL|CRATE|SHELF|WARDROBE|BED|SOFA|FENCE|DOOR|SIGN|LADDER|CROP_|DIRTPILE_NO|BOOK|PIANO|MUSH|CACTUS|TORCH_NO|UMBRELLA|FLAG|OFLAG|WORKSIGN|BOARD)/;
var fires=new Map(), flamePool=[], flameTex=null, fireT=0, crackT=0;
function burnable(p){ var d=DEF[p.t]; if(!d||d.bomb||d.animal) return false; return p.m===2||p.m===9&&false||BURN_P.test(p.t)||d.cat==='nature'&&p.t!=='DIRTPILE'&&p.t!=='ROCK'&&p.t!=='CRYSTAL'; }
function underWater(y){ return y<WATERY-0.2; }
function igniteVox(vx,vy,vz){ var t=getVoxel(vx,vy,vz); if(!FLAM[t]||fires.size>=220) return false; var k='v'+vx+','+vy+','+vz; if(fires.has(k)) return false; var y=vy*VH+1.2; if(underWater(y)) return false;
  fires.set(k,{k:k,v:[vx,vy,vz],x:vx*VS+1,y:y,z:vz*VS+1,t:0,life:t===6?1.6+Math.random()*2:4+Math.random()*5,sp:Math.random()*0.8,fl:FLAM[t]}); return true; }
function ignitePiece(p){ if(!p||!pieces.has(p.id)||fires.size>=220) return false; if(DEF[p.t].bomb){ igniteBomb(p,0.6); return true; } if(!burnable(p)) return false; var k='p'+p.id; if(fires.has(k)) return false;
  var d=DEF[p.t], dm=dims(d,p.r), y=(p.y+d.h*0.5)*PH; if(underWater(y)) return false; fires.set(k,{k:k,pid:p.id,x:p.x+dm[0]/2,y:y,z:p.z+dm[1]/2,t:0,life:3+Math.random()*4+Math.min(6,d.h*0.3),sp:Math.random()*0.8,fl:0.6,h:d.h*PH}); return true; }
function igniteAt(x,y,z,r,chance){ var n=0, vx0=Math.floor((x-r)/VS), vx1=Math.floor((x+r)/VS), vz0=Math.floor((z-r)/VS), vz1=Math.floor((z+r)/VS), vy0=Math.max(0,Math.floor((y-r)/VH)), vy1=Math.min(WH-1,Math.floor((y+r)/VH));
  for(var vx=vx0;vx<=vx1;vx++) for(var vz=vz0;vz<=vz1;vz++) for(var vy=vy0;vy<=vy1;vy++){ if(n>60) break; var t=getVoxel(vx,vy,vz); if(!FLAM[t]) continue; if(Math.hypot(vx*VS+1-x,vy*VH+1.2-y,vz*VS+1-z)>r) continue; if(Math.random()<chance&&igniteVox(vx,vy,vz)) n++; }
  pieces.forEach(function(p){ if(n>80) return; var d=DEF[p.t], dm=dims(d,p.r); if(Math.hypot(p.x+dm[0]/2-x,(p.y+d.h/2)*PH-y,p.z+dm[1]/2-z)<r&&Math.random()<chance&&ignitePiece(p)) n++; });
  return n; }
function extinguishAt(x,y,z,r){ var n=0; fires.forEach(function(f,k){ if(Math.hypot(f.x-x,f.y-y,f.z-z)<r){ fires.delete(k); n++; puff(f.x,f.y+0.5,f.z,0xeeeeee,0.5,2); } }); return n; }
function spreadFrom(f){
  var vx=Math.floor(f.x/VS), vy=Math.floor(f.y/VH), vz=Math.floor(f.z/VS);
  for(var i=0;i<4;i++){ var dx=Math.floor(Math.random()*3)-1, dy=Math.random()<0.55?1:Math.floor(Math.random()*3)-1, dz=Math.floor(Math.random()*3)-1, t=getVoxel(vx+dx,vy+dy,vz+dz); if(FLAM[t]&&Math.random()<FLAM[t]*0.55) igniteVox(vx+dx,vy+dy,vz+dz); }
  var seen={}, hh=f.h||3; for(var dx=-4;dx<=4;dx+=2) for(var dz=-4;dz<=4;dz+=2) for(var dy=-0.5;dy<=1.01;dy+=0.5){ var o=occ.get(key(Math.floor(f.x+dx),Math.floor((f.y+dy*hh)/PH),Math.floor(f.z+dz))); if(o===undefined||seen[o]) continue; seen[o]=1; if(Math.random()<0.22) ignitePiece(pieces.get(o)); }
}
function burnOut(f){ fires.delete(f.k);
  if(f.v){ var t=getVoxel(f.v[0],f.v[1],f.v[2]); if(FLAM[t]){ setVoxel(f.v[0],f.v[1],f.v[2],0); flushUrgent(); if(S.mode==='survival'&&(t===5||t===7)&&Math.random()<0.3) dropItem('coal',1,f.x,f.y,f.z); collapseNear(f.x,f.y,f.z,3); } }
  else { var p=pieces.get(f.pid); if(p){ removePiece(p.id,true); collapseNear(f.x,f.y,f.z,4); physDirty=true; } }
  for(var i=0;i<3;i++) puff(f.x+(Math.random()-.5),f.y+Math.random(),f.z+(Math.random()-.5),0x3a3a3a,0.45,1.8);
}
function flameMat(){ if(!flameTex){ var c=document.createElement('canvas'); c.width=32; c.height=64; var x=c.getContext('2d'), g=x.createRadialGradient(16,44,2,16,40,26); g.addColorStop(0,'rgba(255,255,210,1)'); g.addColorStop(0.3,'rgba(255,200,60,0.95)'); g.addColorStop(0.65,'rgba(255,90,20,0.6)'); g.addColorStop(1,'rgba(255,40,0,0)');
  x.fillStyle=g; x.beginPath(); x.moveTo(16,0); x.quadraticCurveTo(32,30,28,48); x.quadraticCurveTo(16,66,4,48); x.quadraticCurveTo(0,30,16,0); x.fill(); flameTex=new T.CanvasTexture(c); }
  return new T.SpriteMaterial({map:flameTex,transparent:true,depthWrite:false,opacity:0.95}); }
function fireUpdate(dt){
  if(!fires.size){ flamePool.forEach(function(s){ s.visible=false; }); return; }
  var arr=[], f=S.walking?hero.pos:(veh?veh.pos:cam.target);
  fires.forEach(function(fi){ fi.t+=dt; fi.sp-=dt; if(fi.pid!==undefined&&!pieces.has(fi.pid)){ fires.delete(fi.k); return; } if(fi.v&&!FLAM[getVoxel(fi.v[0],fi.v[1],fi.v[2])]){ fires.delete(fi.k); return; }
    if(underWater(fi.y)){ fires.delete(fi.k); return; } if(fi.sp<=0){ fi.sp=0.7+Math.random()*0.6; spreadFrom(fi); } if(fi.t>=fi.life) burnOut(fi); else arr.push(fi); });
  arr.forEach(function(a){ a.d=Math.hypot(a.x-f.x,a.z-f.z); }); arr.sort(function(a,b){ return a.d-b.d; });
  while(flamePool.length<Math.min(70,arr.length)){ var sp=new T.Sprite(flameMat()); scene.add(sp); flamePool.push(sp); }
  flamePool.forEach(function(s,i){ var a=arr[i]; if(!a||a.d>120){ s.visible=false; return; } s.visible=true; var k=Math.min(1,a.t*2)*(a.t>a.life-1?Math.max(0.2,a.life-a.t):1), sz=(a.h?Math.min(4.2,1.4+a.h*0.4):2.4)*k*(0.85+Math.sin(clock*13+i*1.7)*0.15);
    s.position.set(a.x+Math.sin(clock*7+i)*0.15,a.y+(a.h?a.h*0.3:1.0)+sz*0.4,a.z); s.scale.set(sz*0.75,sz*1.5,1); });
  fireT-=dt; if(fireT<=0){ fireT=0.5;
    arr.slice(0,40).forEach(function(a){ if(Math.random()<0.25) puff(a.x,a.y+2,a.z,0x444444,0.5,2.5);
      if(S.walking&&!S.driving&&Math.hypot(hero.pos.x-a.x,hero.pos.z-a.z)<1.8&&Math.abs(hero.pos.y+1-a.y)<2.6) hurtHero(1,undefined,undefined,true);
      mobs.forEach(function(m){ if(Math.hypot(m.x-a.x,m.z-a.z)<1.8){ m.hp-=1.5; m.hurt=0.2; if(m.hp<=0) killMob(m); } }); }); }
  crackT-=dt; if(crackT<=0&&arr.length&&arr[0].d<30){ crackT=0.25+Math.random()*0.4; if(S.sound) try{ var ax=ac(), t0=ax.currentTime, n=ax.createBufferSource(), fl=ax.createBiquadFilter(), g=ax.createGain(); n.buffer=noiseBuf(ax); fl.type='highpass'; fl.frequency.value=2500; g.gain.setValueAtTime(0.05*Math.min(1,arr.length/6),t0); g.gain.exponentialRampToValueAtTime(0.001,t0+0.05); n.connect(fl); fl.connect(g); g.connect(ax.destination); n.start(t0,Math.random()*2); n.stop(t0+0.06); }catch(e){ bkgErr(e,'w_fire'); } }
}
function fireCands(L){ var f=S.walking?hero.pos:(veh?veh.pos:cam.target), arr=[]; fires.forEach(function(a){ arr.push(a); }); arr.forEach(function(a){ a.d=Math.hypot(a.x-f.x,a.z-f.z); }); arr.sort(function(a,b){ return a.d-b.d; });
  arr.slice(0,3).forEach(function(a){ if(a.d<70) L.push({d:a.d,x:a.x,y:a.y+1.5,z:a.z,col:0xff8030,lt:'torch'}); }); }
/* ---- 水中浮力：木頭類零件浮在水面，其他慢慢沉下去 ---- */
function floats(b){ if(b.kind==='block') return b.bt===5||b.bt===7||b.bt===6; if(b.kind!=='piece') return b.kind==='mesh'; var d=DEF[b.d.t]; return b.d.m===2||/HULL|FLOAT|BOAT|BARREL|CRATE/.test(b.d.t)||d.cat==='nature'; }
function waterStep(b,dt){ var p=b.o.position, wl=WATERY; if(p.y>wl||!waterAt(p.x,p.z)) return false;
  if(floats(b)){ b.v.y+=(GRAV*1.9)*dt; b.v.multiplyScalar(Math.pow(0.15,dt)); if(p.y>wl-0.6&&Math.abs(b.v.y)<1.5){ b.wf=(b.wf||0)+dt; p.y=wl-0.35+Math.sin(clock*2+p.x)*0.08; b.v.y=0; b.o.rotation.x*=0.95; b.o.rotation.z*=0.95; if(b.wf>2.5){ b.floatSettle=true; settleBody(b); } return true; } }
  else { b.v.y+=GRAV*0.6*dt; b.v.multiplyScalar(Math.pow(0.3,dt)); }
  if(!b.splash){ b.splash=true; for(var i=0;i<4;i++) puff(p.x,wl,p.z,0xe8f6ff,0.4,2); }
  return false; }
function physClear(){ bodies.forEach(function(b){ scene.remove(b.o); }); bodies.length=0; rubble.forEach(function(o){ scene.remove(o); }); rubble.length=0; fires.clear(); litBombs.length=0; projs.forEach(function(p){ scene.remove(p.o); }); projs.length=0; if(work.cargo){ scene.remove(work.cargo.line); scene.remove(work.cargo.hook); scene.remove(work.cargo.g); work.cargo=null; } }
/* ---- 設定：物理強度 ---- */
S.physK=1; try{ S.physK=+localStorage.getItem(LS+'phys')||1; }catch(e){ bkgErr(e,'w_fire'); }
function physLabel(){ var b=$('[data-act=phys]'); if(b) b.textContent='\uD83D\uDCA5 物理強度：'+({0.6:'輕',1:'標準',1.5:'強'})[S.physK]; }
physLabel();
/* ================= v11 交易：積木商店（生存模式），金幣買賣 ================= */
IT('coin','金幣');
D('MERCHANT','積木商店（交易）','outdoor',4,4,15,function(){ var p=[];
  p.push([bx(3.9,0.3,3.9,0,0.15,0),1]); p.push([bx(3.8,1.7,1.0,0,1.15,1.35),0]); p.push([bx(3.9,0.12,1.15,0,2.06,1.35),1]);
  [[-1.8,-1.8],[1.8,-1.8],[-1.8,1.8],[1.8,1.8]].forEach(function(a){ p.push([cyl(0.1,0.1,4.6,8,a[0],2.6,a[1]),1]); });
  var aw=new T.BoxGeometry(4.3,0.12,4.4); aw.rotateX(-0.18); aw.translate(0,5.05,0.1); p.push([aw,2]);
  for(var i=0;i<6;i++){ var f=new T.BoxGeometry(0.72,0.45,0.06); f.translate(-1.8+i*0.72,4.55,2.33); p.push([f,i%2?3:2]); }
  p.push([bx(0.9,1.3,0.55,0,2.55,-0.4),4]); p.push([bx(0.95,0.35,0.58,0,2.0,-0.4),5]); p.push([bx(0.75,0.75,0.75,0,3.6,-0.4),6]); p.push([cyl(0.5,0.5,0.1,14,0,4.0,-0.4),5]); p.push([cyl(0.32,0.36,0.4,14,0,4.22,-0.4),5]);
  p.push([bx(0.28,0.95,0.32,-0.62,2.55,-0.25),4]); p.push([bx(0.28,0.95,0.32,0.62,2.55,-0.25),4]);
  [[-1.3,0xd0231a],[-0.8,0xf7cf2f],[0.9,0x4b9f4a],[1.4,0xfe8a18]].forEach(function(a,i){ p.push([sph(0.2,a[0],2.32,1.3),7]); p.push([sph(0.2,a[0]+0.15,2.32,1.55),7]); });
  p.push([bx(0.6,0.5,0.6,0.1,2.37,1.35),1]);
  return {parts:p}; },{acc:[SM({color:0x7a5532,roughness:0.8}),ACC.redp,SM({color:0xffffff,roughness:0.6}),SM({color:0x2e9b57,roughness:0.6}),SM({color:0x5c3a1e,roughness:0.6}),SM({color:0xffd2a8,roughness:0.6}),SM({color:0xff6a3a,roughness:0.5})],dc:9,dt:2,text:{w:2.2,h:0.6,y:5.5,z:2.25},occ:function(lx,ly,lz){ return ly<6||lx===0&&lz===0||lx===3&&lz===0||lx===0&&lz===3||lx===3&&lz===3||ly>=12; }});
PIECE_ITEM.MERCHANT='coin';
/* 交易清單：賣東西換金幣、用金幣買東西（每 8 分鐘補貨） */
var TRADES=[
  ['賣',[['b2',32]],['coin',1]],['賣',[['b5',16]],['coin',1]],['賣',[['b8',24]],['coin',1]],['賣',[['coal',8]],['coin',1]],['賣',[['iron',3]],['coin',1]],['賣',[['gold',2]],['coin',1]],
  ['賣',[['crystal',1]],['coin',3]],['賣',[['rawmeat',6]],['coin',1]],['賣',[['apple',6]],['coin',1]],['賣',[['b20',6]],['coin',1]],['賣',[['shard',2]],['coin',1]],['賣',[['string',8]],['coin',1]],
  ['買',[['coin',1]],['meat',4]],['買',[['coin',1]],['seeds',8]],['買',[['coin',2]],['torch',16]],['買',[['coin',3]],['b13',12]],['買',[['coin',5]],['iron',8]],['買',[['coin',3]],['goldapple',1]],
  ['買',[['coin',4]],['ammo',16]],['買',[['coin',8]],['pistol',1]],['買',[['coin',3]],['grenade',2]],['買',[['coin',4]],['tnt',2]],['買',[['coin',2]],['lighter',1]],['買',[['coin',4]],['extinguisher',1]],
  ['買',[['coin',18]],['rocketl',1]],['買',[['coin',3]],['rocket',2]],['買',[['coin',12]],['kit_car',1]],['買',[['coin',10]],['kit_boat',1]],['買',[['coin',25]],['kit_heli',1]],['買',[['coin',60]],['nuke',1]]
].filter(function(t){ return ITEMS[t[2][0]]&&t[1].every(function(q){ return ITEMS[q[0]]; }); });
var tradeP=null;
function TL(p){ return (p&&p.trades)||TRADES; }
function tradeStock(p){ var ex=p.isVill?p.ex:exOf(p), now=Date.now(), L=TL(p); if(!ex.st||!ex.rt||ex.st.length!==L.length||now-ex.rt>8*60000){ ex.st=L.map(function(){ return 8; }); ex.rt=now; } return ex.st; }
function openTrade(p){ if(S.mode!=='survival'){ toast('\uD83C\uDFEA 交易要在生存模式使用：賣掉挖到的資源換金幣，再買武器、載具'); return; }
  tradeP=p; var th=$('.bkg-trade .bkg-invhead b'); if(th) th.textContent=p.isVill?(p.title||'\uD83E\uDDD1 '+p.name):'\uD83C\uDFEA 積木商店'; if(document.pointerLockElement) document.exitPointerLock(); primaryDown=false; renderTrade(); $('.bkg-trade').classList.add('open'); snd('pick'); ach('trade'); }
function closeTrade(){ $('.bkg-trade').classList.remove('open'); tradeP=null; changed(); }
function renderTrade(){ if(!tradeP) return; var st=tradeStock(tradeP), box=$('.bkg-tbody'); box.innerHTML=''; $('.bkg-tcoin').textContent='\uD83E\uDE99 金幣 '+countItem('coin');
  ['賣','買'].forEach(function(kind){ var h=document.createElement('h4'); h.textContent=kind==='賣'?'賣給'+(tradeP.name||'商店')+'（換金幣）':'向'+(tradeP.name||'商店')+'購買'; box.appendChild(h); var g=document.createElement('div'); g.className='bkg-tgrid'; box.appendChild(g);
    TL(tradeP).forEach(function(t,i){ if(t[0]!==kind) return; var ok=st[i]>0&&t[1].every(function(q){ return countItem(q[0])>=q[1]; }), row=document.createElement('button'); row.className='bkg-trow'+(ok?'':' no');
      function ic(id,n){ return '<span class="ti"><img src="'+iconURL(id)+'"><i>'+n+'</i></span>'; }
      row.innerHTML=t[1].map(function(q){ return ic(q[0],q[1]); }).join('')+'<b>➜</b>'+ic(t[2][0],t[2][1])+'<em>'+(kind==='賣'?'賣 '+ITEMS[t[1][0][0]].n:ITEMS[t[2][0]].n)+'<br><small>剩 '+st[i]+'</small></em>';
      row.title=t[1].map(function(q){ return ITEMS[q[0]].n+'×'+q[1]; }).join('＋')+' → '+ITEMS[t[2][0]].n+'×'+t[2][1];
      row.addEventListener('click',function(){ doTrade(i); }); g.appendChild(row); }); });
  var n=document.createElement('p'); n.className='bkg-eqnote'; n.textContent='商品每 8 分鐘補貨。郵差送信時也會附上金幣。'; box.appendChild(n);
}
function doTrade(i){ var t=TL(tradeP)[i], st=tradeStock(tradeP); if(st[i]<=0){ toast('這個商品賣完了，等一下會補貨'); snd('err'); return; }
  if(!t[1].every(function(q){ return countItem(q[0])>=q[1]; })){ toast('材料不夠：需要 '+t[1].map(function(q){ return ITEMS[q[0]].n+'×'+q[1]; }).join('、')); snd('err'); return; }
  t[1].forEach(function(q){ takeItem(q[0],q[1]); }); var left=addItem(t[2][0],t[2][1]); if(left) dropItem(t[2][0],left,hero.pos.x,hero.pos.y+1,hero.pos.z);
  st[i]--; snd('pick'); buzz(15); renderTrade(); renderHotbar(); if(typeof renderWeap==='function') renderWeap(); }
$('.bkg-tclose').addEventListener('click',closeTrade);
/* 生存模式：附近沒有商店時，會在玩家附近出現一間 */
var tradeT=3, merchCd=0;
function tradeUpdate(dt){ tradeT-=dt; merchCd-=dt; if(tradeT>0) return; tradeT=4;
  if(S.mode!=='survival'||!S.walking||hero.dead||merchCd>0) return; var hp=hero.pos, near=false;
  pieces.forEach(function(p){ if(!near&&p.t==='MERCHANT'&&Math.hypot(p.x-hp.x,p.z-hp.z)<340) near=true; }); if(near) return;
  for(var k=0;k<14;k++){ var a=Math.random()*Math.PI*2, d=12+Math.random()*10, x=Math.round(hp.x+Math.cos(a)*d), z=Math.round(hp.z+Math.sin(a)*d), g=groundAt(x+2,z+2,hp.y+16);
    if(g<WATERY+0.3) continue; var y=Math.round(g/PH); if(Math.abs(groundAt(x,z,hp.y+16)-g)>0.5||Math.abs(groundAt(x+4,z+4,hp.y+16)-g)>0.5) continue;
    if(addPiece({t:'MERCHANT',x:x,y:y,z:z,r:Math.round(((Math.atan2(hp.x-x,hp.z-z)/(Math.PI/2))%4+4))%4,c:9,m:2,txt:'積木商店'})){ merchCd=120; toast('\uD83C\uDFEA 附近出現了一間積木商店！走過去用 ✋（右鍵）點它就能交易'); return; } }
  merchCd=20;
}
var _km=killMob; killMob=function(m){ _km(m); if(S.mode==='survival'&&Math.random()<0.45) dropItem('coin',1+(Math.random()<0.3?1:0),m.x,m.y+1,m.z); };
/* ================= v12 交維車（緩撞車／LED 標誌車）專用模組：參考台灣國道、公路總局交維車外觀 ================= */
/* 倒 V 黃黑斜紋（防撞墊尾面） */
ACC.chevV=(function(){ var c=document.createElement('canvas'); c.width=256; c.height=128; var x=c.getContext('2d'); x.fillStyle='#ffd21a'; x.fillRect(0,0,256,128); x.fillStyle='#111';
  for(var o=-256;o<384;o+=56){ x.beginPath(); x.moveTo(0,o+128); x.lineTo(128,o); x.lineTo(256,o+128); x.lineTo(256,o+156); x.lineTo(128,o+28); x.lineTo(0,o+156); x.closePath(); x.fill(); }
  var t=new T.CanvasTexture(c); return SM({map:t,roughness:0.5,emissive:0x221a00}); })();
ACC.refR=SM({color:0xff2020,emissive:0x550000,roughness:0.3});
ACC.yb=SM({color:0xffc21a,roughness:0.55});

/* ---- 交維車工作車斗：工具箱、側邊黃黑反光斜紋、三角錐架、後角旗桿、後方排式警示燈 ---- */
D('TMABODY','交維車工作車斗 6×9','traffic',6,9,5,function(){ var p=[], L=9, hz=L/2, z;
  [-1.35,1.35].forEach(function(x){ p.push([bx(0.3,0.4,L,x,0.2,0),2]); });
  p.push([bx(5.96,0.2,L-0.04,0,1.9,0),2]);
  [-1,1].forEach(function(s){ p.push([bx(1.4,1.45,L-0.4,s*2.28,1.05,0),0]);
    for(z=-hz+0.6;z<hz-0.6;z+=2.1){ p.push([bx(0.04,1.2,1.9,s*2.99,1.05,z+0.95),0]); p.push([bx(0.05,0.08,0.5,s*3.01,1.35,z+0.95),3]); }
    p.push([bx(0.03,0.34,L-0.5,s*3.02,0.5,0),1]); p.push([bx(0.06,0.12,L,s*2.95,2.05,0),3]);
    p.push([cyl(0.05,0.05,4.2,6,s*2.85,4.0,-hz+0.25),3]); p.push([bx(0.03,0.85,1.2,s*2.85,5.6,-hz+0.85),5]);
    for(z=-hz+1.5;z<hz;z+=3) p.push([bx(0.04,0.16,0.3,s*3.04,1.75,z),6]); });
  p.push([bx(5.9,1.45,0.12,0,1.05,-hz+0.06),0]); p.push([bx(5.6,0.36,0.04,0,0.55,-hz-0.01),1]);
  p.push([bx(5.8,0.25,0.18,0,1.95,-hz+0.1),3]); for(var i=0;i<8;i++) p.push([bx(0.55,0.2,0.12,-2.45+i*0.7,2.1,-hz-0.02),i%2?6:4]);
  p.push([bx(5.8,1.8,0.15,0,2.8,hz-0.1),2]); for(var k=0;k<6;k++) p.push([bx(0.05,1.7,0.05,-2.2+k*0.88,2.8,hz-0.18),3]);
  [-1.4,0,1.4].forEach(function(x){ var cn=new T.ConeGeometry(0.42,1.1,12); cn.translate(x,2.55,hz-0.75); p.push([cn,7]); p.push([cyl(0.31,0.36,0.14,12,x,2.45,hz-0.75),3]); });
  return {parts:p}; },{acc:[ACC.chev,ACC.dark,ACC.steel,ACC.strA,SM({color:0xff7a00,roughness:0.6,side:T.DoubleSide,emissive:0x331500}),ACC.amber,SM({color:0xff6a10,roughness:0.5})],dc:7,core:1,sw:[4,6],ltype:'strobe',equip:1,
   occ:function(lx,ly,lz){ return ly<5||lz===8; }});

/* ---- 大型 LED 點陣看板（全車寬、油壓立起後再升高；箭頭與字幕輪流） ---- */
D('TLED6','交維車大型 LED 看板（油壓）','traffic',6,2,4,function(){ var p=[[bx(5.6,0.45,1.7,0,0.22,0),3]];
  [-2.2,2.2].forEach(function(x){ p.push([bx(0.44,1.7,0.44,x,1.25,-0.55),4]); p.push([bx(0.52,0.12,0.52,x,2.1,-0.55),3]); p.push([beam([x,0.45,0.6],[x,1.9,-0.4],0.14,0.14),4]); });
  var pp=[[bx(0.26,4.6,0.26,-2.2,0.3,0),5],[bx(0.26,4.6,0.26,2.2,0.3,0),5],[bx(5.9,3.3,0.28,0,4.05,0),3],[bx(5.9,0.14,0.1,0,2.45,0.14),4],[bx(5.9,0.14,0.1,0,5.65,0.14),4],[bx(0.14,3.2,0.1,-2.9,4.05,0.14),4],[bx(0.14,3.2,0.1,2.9,4.05,0.14),4],
    [bx(5.6,0.25,0.5,0,5.85,-0.1),3],[cyl(0.22,0.24,0.32,12,-2.65,6.12,0),6],[cyl(0.22,0.24,0.32,12,2.65,6.12,0),6],[bx(1.4,0.5,0.4,0,1.9,-0.25),3]];
  return {parts:p,panel:{parts:pp,hinge:[0,0.5,-0.55],kind:'hyd'}}; },{acc:[null,null,ACC.ledFrame,ACC.steel,ACC.hydRod,ACC.strA],dc:2,sw:[6],ltype:'ledb',equip:1,
   led:{w:5.6,h:2.9,y:4.05,z:0.15,big:1},arrow:{w:5.6,h:2.9,y:4.05,z:0.15},hyd:{lift:1.9}});

/* ---- 全寬防撞緩衝墊 TMA（倒 V 黃黑斜紋、尾燈、反光片，兩支油壓缸收折／放下） ---- */
D('TMA6','緩撞車全寬防撞墊（油壓）','traffic',6,2,4,function(){ var p=[[bx(5.4,0.55,0.5,0,1.35,0.6),2],[bx(0.35,1.5,0.35,-2.4,0.8,0.6),2],[bx(0.35,1.5,0.35,2.4,0.8,0.6),2],[bx(4.6,0.3,0.3,0,0.4,0.6),2],[bx(1.2,0.6,0.5,0,1.35,0.15),3],
    [bx(5.0,0.2,0.3,0,1.75,0.35),3],[cylX(0.18,5.2,10,0,1.4,-0.25),3]];
  /* 防撞墊：前後兩節鋁蜂巢能量吸收匣，中間鉸接；尾面倒 V 黃黑斜紋、尾燈、閃爆燈、反光片 */
  var pp=[];
  [[-0.35,-1.75],[-1.9,-3.2]].forEach(function(seg,si){ var z0=seg[0], z1=seg[1], zc=(z0+z1)/2, L=z0-z1;
    pp.push([bx(5.5,1.36,L,0,0,zc),0]);
    [0.72,-0.72].forEach(function(yy){ pp.push([bx(5.6,0.1,0.12,0,yy,z0-0.06),3]); pp.push([bx(5.6,0.1,0.12,0,yy,z1+0.06),3]); });
    [-1,1].forEach(function(s){ for(var r=0;r<4;r++) pp.push([bx(0.04,1.24,0.06,s*2.77,0,z0-0.18-r*(L-0.36)/3),2]);
      pp.push([bx(0.04,0.22,L-0.2,s*2.78,-0.45,zc),1]); pp.push([bx(0.06,0.06,L,s*2.8,0.72,zc),3]); }); });
  [-1,1].forEach(function(s){ pp.push([cylX(0.12,0.5,10,s*2.4,-0.7,-1.82),3]); pp.push([bx(0.35,0.3,0.25,s*2.4,0.7,-1.82),3]); pp.push([bx(0.2,1.45,0.14,s*2.7,0,-1.82),2]); });
  pp.push([bx(5.62,1.45,0.08,0,0,-3.25),1]); pp.push([bx(5.7,0.12,0.12,0,0.76,-3.25),2]); pp.push([bx(5.7,0.12,0.12,0,-0.76,-3.25),2]);
  [-1,1].forEach(function(s){ pp.push([bx(0.12,1.6,0.12,s*2.83,0,-3.25),2]);
    pp.push([bx(0.62,0.3,0.07,s*2.25,-0.5,-3.31),4]); pp.push([bx(0.36,0.3,0.07,s*1.62,-0.5,-3.31),5]); pp.push([cyl(0.14,0.16,0.22,10,s*2.45,0.9,-3.08),5]); pp.push([bx(0.3,0.12,0.07,s*2.45,0.45,-3.31),6]); });
  pp.push([bx(1.0,0.32,0.07,0,-0.52,-3.31),7]);
  return {parts:p,panel:{parts:pp,hinge:[0,1.4,-0.25],kind:'tma'}}; },{acc:[ACC.chevV,ACC.ledFrame,ACC.steel,ACC.redglow,ACC.strA,ACC.refR,SM({color:0xffffff,roughness:0.4})],dc:7,sw:[4,5],ltype:'strobe',equip:1,hyd:{tma:1},core:1,
   rams:[{a:[-1.6,0.5,0.35],fa:0,b:[-1.6,-0.5,-0.9],fb:1,r:0.16,len:1.4,n:2},{a:[1.6,0.5,0.35],fa:0,b:[1.6,-0.5,-0.9],fb:1,r:0.16,len:1.4,n:2}],
   occ:function(lx,ly,lz){ return lz===1; }});
/* 寬型排式警示燈（駕駛室車頂用） */
D('STROBE6','排式閃爆警示燈（寬）','traffic',6,1,1,function(){ var p=[[bx(5.9,0.3,0.8,0,0.15,0),0],[bx(0.2,0.5,0.2,-2.6,0.25,0.3),2],[bx(0.2,0.5,0.2,2.6,0.25,0.3),2]]; for(var i=0;i<9;i++) p.push([bx(0.56,0.28,0.66,-2.48+i*0.62,0.43,0),i%2?2:1]); return {parts:p}; },{acc:[ACC.strA,ACC.strW],dc:3,sw:[1,2],ltype:'strobe',equip:1});

/* 交維車組裝：大梁底盤＋平頭駕駛室＋工作車斗＋大型 LED 看板（＋緩撞防撞墊） */
function tmaRig(b,ox,oy,oz,kind,c){
  var L=14, y=rig(b,ox,oy,oz,L,c===undefined?0:c), ry=y+18;
  b.add('TMABODY',ox,y,oz,0,7,0);
  b.add('STROBE6',ox,ry,oz+L-2,0,3,0); b.add('ROTBEACON',ox,ry,oz+L-4,0,3,0); b.add('ROTBEACON',ox+5,ry,oz+L-4,0,3,0);
  b.add('TLED6',ox,y+5,oz+1,2,2,kind==='tma'?'道路施工 減速慢行':'前方施工 請改道',{mode:'fix',lift:1,disp:'both',arrow:kind==='tma'?'L':'SL'});
  b.add('FLAGGER',ox+5,y+5,oz+4,2,3,0);
  if(kind==='tma') b.add('TMA6',ox,oy+1,oz-2,0,7,0,0,{lift:1});
}
/* ================= v13 更多型號：排式警示燈、車頭、底盤、車斗、車身 ================= */
function glowM(col,em){ return SM({color:col,emissive:em,emissiveIntensity:0.12,transparent:true,opacity:0.92}); }
ACC.stR=glowM(0xff3030,0xff1010); ACC.stB=glowM(0x3a6bff,0x1040ff); ACC.stA2=glowM(0xffa020,0xff9000); ACC.sq=[]; for(var _i=0;_i<8;_i++) ACC.sq.push(glowM(0xffa020,0xff9000));
ACC.lens=SM({color:0xf0f2f5,roughness:0.2,transparent:true,opacity:0.5,depthWrite:false});
ACC.alu=SM({color:0xb8bec6,metalness:0.7,roughness:0.3});
function lbarAnim(t){ var a=t%0.5; ACC.stR.emissiveIntensity=(a<0.06||(a>0.1&&a<0.16))?3.4:0.12; ACC.stB.emissiveIntensity=((a>0.25&&a<0.31)||(a>0.35&&a<0.41))?3.4:0.12;
  ACC.stA2.emissiveIntensity=(t%1)<0.5?2.6:0.12; var k=Math.floor(t*11)%11; ACC.sq.forEach(function(m,i){ m.emissiveIntensity=(k<8&&i<=k)?3.0:0.12; }); }

/* ---- 排式警示燈 ---- */
D('LBSLIM','超薄 LED 爆閃排燈 6×1','traffic',6,1,1,function(){ var p=[[bx(5.9,0.18,0.7,0,0.09,0),3],[bx(0.25,0.3,0.72,-2.85,0.2,0),3],[bx(0.25,0.3,0.72,2.85,0.2,0),3]];
  for(var i=0;i<12;i++) p.push([bx(0.4,0.16,0.56,-2.52+i*0.458,0.26,0),i%2?2:1]); p.push([bx(5.5,0.04,0.6,0,0.36,0),4]); return {parts:p}; },{acc:[ACC.strA,ACC.strW,ACC.alu,ACC.lens],dc:3,sw:[1,2],ltype:'strobe',equip:1});
D('LBSEQ','方向導引排燈（序列箭頭）6×1','traffic',6,1,2,function(){ var p=[[bx(5.9,0.3,0.8,0,0.15,0),2],[bx(5.9,0.5,0.12,0,0.55,-0.32),2]];
  for(var i=0;i<8;i++) p.push([bx(0.62,0.42,0.5,-2.45+i*0.7,0.52,0.05),i<7?i+1:7]); return {parts:p}; },{acc:[ACC.sq[0],ACC.ledFrame,ACC.sq[2],ACC.sq[3],ACC.sq[4],ACC.sq[5],ACC.sq[7]],dc:3,sw:[1,3,4,5,6,7],ltype:'strobe',equip:1});
/* 上面用到的索引：1 第一顆、2 外框、3~7 其餘；為了不超過 8 種材質，第 2、7 顆共用 */
D('LBRB','紅藍警示排燈 6×1','vehicle',6,1,2,function(){ var p=[[bx(5.9,0.3,0.9,0,0.15,0),3]];
  for(var i=0;i<8;i++){ var d=new T.BoxGeometry(0.66,0.42,0.7); d.translate(-2.45+i*0.7,0.52,0); p.push([d,i<4?1:2]); }
  var dome=new T.CylinderGeometry(0.45,0.45,5.7,16,1,false,0,Math.PI); dome.rotateZ(Math.PI/2); dome.translate(0,0.5,0); p.push([dome,4]); p.push([bx(0.5,0.5,0.92,0,0.45,0),3]); return {parts:p}; },{acc:[ACC.stR,ACC.stB,ACC.ledFrame,ACC.lens],dc:3,sw:[1,2],ltype:'strobe',equip:1});
D('LBRED','紅白救護排燈 4×1','vehicle',4,1,2,function(){ var p=[[bx(3.9,0.3,0.9,0,0.15,0),3]]; for(var i=0;i<6;i++){ p.push([bx(0.58,0.42,0.7,-1.6+i*0.64,0.52,0),i%2?2:1]); } p.push([bx(3.8,0.06,0.74,0,0.76,0),4]); return {parts:p}; },{acc:[ACC.stR,ACC.strW,ACC.ledFrame,ACC.lens],dc:3,sw:[1,2],ltype:'strobe',equip:1});
D('LB2T','雙層爆閃排燈 6×1','traffic',6,1,2,function(){ var p=[[bx(5.9,0.25,0.8,0,0.12,0),3],[bx(0.2,0.8,0.2,-2.8,0.5,0),3],[bx(0.2,0.8,0.2,2.8,0.5,0),3]];
  for(var i=0;i<8;i++){ p.push([bx(0.6,0.3,0.6,-2.45+i*0.7,0.42,0),i%2?2:1]); p.push([bx(0.6,0.3,0.6,-2.45+i*0.7,0.78,0),i%2?1:2]); } return {parts:p}; },{acc:[ACC.strA,ACC.strW,ACC.ledFrame],dc:3,sw:[1,2],ltype:'strobe',equip:1});
D('LBOX','爆閃燈箱 2×1','traffic',2,1,3,function(){ var p=[[bx(1.9,1.1,0.7,0,0.55,0),3]]; [[-0.45,0.8,1],[0.45,0.8,2],[-0.45,0.3,2],[0.45,0.3,1]].forEach(function(a){ p.push([bx(0.75,0.4,0.1,a[0],a[1],0.36),a[2]]); }); p.push([bx(1.96,0.08,0.74,0,1.12,0),4]); return {parts:p}; },{acc:[ACC.strA,ACC.strW,ACC.ledFrame,ACC.steel],dc:3,sw:[1,2],ltype:'strobe',equip:1});
D('LBMINI','吸盤式爆閃燈（慢閃）','traffic',1,1,2,function(){ var d=new T.SphereGeometry(0.38,14,8,0,Math.PI*2,0,Math.PI/2); d.scale(1,1.3,1); d.translate(0,0.2,0); return {parts:[[cyl(0.45,0.48,0.2,14,0,0.1,0),2],[d,1]]}; },{acc:[ACC.stA2,ACC.ledFrame],dc:3,sw:[1],ltype:'strobe',equip:1});
function rotB(id,name,dome,em){ D(id,name,'traffic',1,1,3,function(){ var dm=new T.CylinderGeometry(0.34,0.38,0.62,16); dm.translate(0,0.55,0); var cap=new T.SphereGeometry(0.34,14,6,0,Math.PI*2,0,Math.PI/2); cap.translate(0,0.86,0);
  return {parts:[[cyl(0.44,0.46,0.24,16,0,0.12,0),0],[dm,1],[cap,1]],spins:[{parts:[[bx(0.42,0.36,0.04,0,0,0.06),2],[sph(0.1,0,0,-0.02),3]],c:[0,0.55,0],rel:1,axis:'y',kind:'beacon'}]}; },{acc:[dome,ACC.reflect,SM({color:0xffffff,emissive:em,emissiveIntensity:1.5})],dc:3,sw:[1],ltype:'beacon',equip:1}); }
rotB('ROTRED','旋轉警示燈（紅）',SM({color:0xff3030,emissive:0xff1010,emissiveIntensity:0.9,transparent:true,opacity:0.55,depthWrite:false}),0xffa0a0);
rotB('ROTBLUE','旋轉警示燈（藍）',SM({color:0x3a6bff,emissive:0x1040ff,emissiveIntensity:0.9,transparent:true,opacity:0.55,depthWrite:false}),0xa0c0ff);
rotB('ROTGREEN','旋轉警示燈（綠）',SM({color:0x30d060,emissive:0x10b040,emissiveIntensity:0.9,transparent:true,opacity:0.55,depthWrite:false}),0xa0ffc0);
D('LTOWER','升降照明燈塔 2×2（油壓）','traffic',2,2,4,function(){ var p=[[bx(1.9,0.6,1.9,0,0.3,0),0],[bx(0.5,1.0,0.5,0,1.1,0),2]];
  var pp=[[bx(0.3,3.2,0.3,0,0.2,0),3],[bx(2.4,0.15,0.2,0,1.85,0),2]]; [-0.8,0.8].forEach(function(x){ [1.6,2.15].forEach(function(y){ pp.push([bx(0.7,0.45,0.3,x,y+0.2,0.1),2]); pp.push([bx(0.6,0.36,0.04,x,y+0.2,0.27),1]); }); });
  return {parts:p,panel:{parts:pp,hinge:[0,1.5,0],kind:'hyd'}}; },{acc:[SM({color:0xfffbe8,emissive:0xfff2c0,emissiveIntensity:2}),ACC.ledFrame,ACC.alu],dc:7,sw:[1],ltype:'spot',equip:1,hyd:{lift:2.6}});

/* ---- 小貨車底盤 4×10（3.5 噸級，前轉向、後雙胎） ---- */
D('TFR4','小貨車大梁底盤 4×10','vehicle',4,10,5,function(){ var p=[], sp=[], L=10, R=0.9, fz=L/2-1.5, rz=-L/2+1.8, z;
  [-0.85,0.85].forEach(function(x){ p.push([bx(0.22,0.6,L-0.1,x,1.7,0),0]); }); for(z=-L/2+0.6;z<L/2;z+=2.2) p.push([bx(1.5,0.25,0.22,0,1.6,z),0]);
  p.push([bx(2.9,0.2,0.24,0,R,fz),0]); [-0.85,0.85].forEach(function(x){ leafSpring(p,x,R+0.15,fz,1.7); leafSpring(p,x,R+0.15,rz,1.6); });
  p.push([cylX(0.13,2.8,10,0,R,rz),3]); p.push([sph(0.34,0,R,rz,12,8),3]); p.push([beam([0,1.25,fz-1.2],[0,R,rz+0.35],0.14,0.14),2]); p.push([bx(0.6,0.5,0.9,0,1.3,fz-0.9),3]);
  p.push([cylZ(0.36,1.4,14,-1.4,1.1,0.4),2]); p.push([bx(3.9,0.4,0.12,0,1.65,-L/2+0.06),3]); [-1,1].forEach(function(s){ p.push([bx(0.6,0.3,0.06,s*1.45,1.65,-L/2),5]); p.push([bx(0.28,0.3,0.06,s*1.9,1.65,-L/2),6]); p.push([bx(0.9,0.8,0.04,s*1.45,0.55,rz-1.1),1]); });
  p.push([bx(3.4,0.26,0.24,0,0.6,-L/2+0.2),4]);
  [-1,1].forEach(function(s){ sp.push({parts:truckWheelS(s*1.62,R,fz,R,0.55,false,s),c:[s*1.62,R,fz],axis:'x',kind:'wheel'}); sp.push({parts:truckWheelS(s*1.5,R,rz,R,0.42,true,s),c:[s*1.5,R,rz],axis:'x',kind:'wheel',steer:false}); });
  return {parts:p,spins:sp}; },{acc:[ACC.rubber,ACC.steel,ACC.dark,ACC.rw,ACC.redglow,ACC.amber],dc:3,root:true,core:1,sw:[5,6],ltype:'tail',vmax:20,vacc:13});
function truckWheelS(x,y,z,r,w,dual,side){ var p=[], offs=dual?[-0.23,0.23]:[0], tw=dual?0.42:w;
  offs.forEach(function(o){ p.push([cylX(r,tw,20,x+o,y,z),1]); p.push([cylX(r*0.6,tw+0.03,14,x+o,y,z),2]); for(var i=0;i<12;i++){ var g=new T.BoxGeometry(tw*0.96,0.08,r*0.28); g.translate(0,r,0); g.rotateX(i/12*Math.PI*2); g.translate(x+o,y,z); p.push([g,1]); } });
  var hx=x+side*(dual?0.45:tw/2+0.02); p.push([cylX(r*0.3,0.12,12,hx,y,z),2]); for(var k=0;k<6;k++){ var a=k/6*Math.PI*2; p.push([cylX(0.045,0.16,6,hx+side*0.03,y+Math.sin(a)*r*0.4,z+Math.cos(a)*r*0.4),2]); } return p; }

/* ---- 通用駕駛室產生器：平頭／高頂／雙排座／長頭／小貨車 ---- */
function mkCab(id,name,o){
  var W=o.W, Dd=o.D, hood=o.hood||0, crew=!!o.crew, hw=W/2, FT=o.FT||2.8, WR=o.WR||1.3, wy=WR-FT, wz=Dd/2-(o.wb||1.9), YS=o.YS||3.2, HR=o.HR||6.6, hi=!!o.hi, dx=W>=6?1.25:0.85;
  var cf=Dd/2-hood-0.12, cb=-Dd/2, cl=cf-cb, cm=(cf+cb)/2, yl=YS+0.65, wh=HR-0.15-yl, wmy=yl+wh/2, sz=cf-(W>=6?3.4:3.0), hpl=Math.ceil((HR+0.55+(hi?1.5:0))/PH);
  D(id,name,'vehicle',W,Dd,hpl,function(){ var p=[];
    p.push([bx(W-0.1,0.3,cl,0,0.15,cm),2]); p.push([bx(W-0.1,HR,0.2,0,HR/2,cb+0.1),0]); p.push([bx(W-0.04,0.5,cl+0.08,0,HR+0.25,cm),0]);
    if(hi){ p.push([bx(W-0.3,1.4,cl-0.9,0,HR+1.2,cm-0.4),0]); p.push([beam([0,HR+0.5,cf-0.1],[0,HR+1.9,cf-1.2],W-0.32,0.12),0]); }
    var door=Math.min(W>=6?3.4:2.7,cl-0.6), rearDoor=crew?Math.min(2.4,cl-door-0.5):0;
    [-1,1].forEach(function(s){ var x=s*(hw-0.15);
      p.push([bx(0.2,yl,cl,x,yl/2,cm),0]); p.push([bx(0.2,0.2,cl,x,HR-0.05,cm),0]);
      p.push([bx(0.08,wh-0.1,door-0.4,s*(hw-0.12),wmy,cf-door/2),1]); p.push([bx(0.22,wh,0.22,x,wmy,cf-0.05),0]);
      if(crew){ p.push([bx(0.08,wh-0.1,rearDoor-0.4,s*(hw-0.12),wmy,cf-door-rearDoor/2),1]); p.push([bx(0.22,wh,0.24,x,wmy,cf-door),0]); var rest=cl-door-rearDoor; if(rest>0.05) p.push([bx(0.2,wh,rest,x,wmy,cb+rest/2),0]); p.push([bx(0.03,yl+wh-0.3,0.05,s*(hw-0.04),(yl+wh)/2,cf-door-rearDoor),2]); }
      else { var rest2=cl-door; if(rest2>0.05) p.push([bx(0.2,wh,rest2,x,wmy,cb+rest2/2),0]); }
      p.push([bx(0.03,yl+wh-0.3,0.05,s*(hw-0.04),(yl+wh)/2,cf-door),2]); p.push([bx(0.05,0.12,0.42,s*(hw-0.03),yl-0.3,cf-door+0.4),3]);
      p.push([arch(WR+0.2,0.14,W>=6?0.95:0.7,s*(hw-0.5),wy,wz),0]);
      if(!hood){ p.push([bx(0.2,-wy-0.1,1.4,s*(hw-0.1),wy/2,wz-WR-0.9),2]); p.push([bx(0.5,0.08,1.2,s*(hw-0.3),wy*0.35,wz-WR-0.9),3]); }
      p.push([beam([s*(hw-0.05),wmy+0.7,cf-0.3],[s*(hw+0.45),wmy+0.7,cf-0.3],0.08,0.08),2]); p.push([bx(0.12,W>=6?1.2:0.9,0.42,s*(hw+0.5),wmy+0.1,cf-0.3),2]); p.push([bx(0.1,W>=6?1.05:0.8,0.04,s*(hw+0.5),wmy+0.1,cf-0.54),3]);
      p.push([bx(W>=6?1.6:1.3,0.4,1.3,s*dx*(s>0||W>=6?1:0)+(s<0&&W<6?-0.9:0),YS-0.2,sz),6]); p.push([bx(W>=6?1.6:1.3,2.2,0.3,s*dx*(s>0||W>=6?1:0)+(s<0&&W<6?-0.9:0),YS+1.1,sz-0.8),6]);
    });
    if(crew){ p.push([bx(W-0.6,0.4,1.3,0,YS-0.2,sz-2.3),6]); p.push([bx(W-0.6,2.0,0.3,0,YS+0.9,sz-3.05),6]); }
    var fz=cf;
    p.push([bx(W-0.5,wh,0.08,0,wmy,fz),1]); p.push([bx(W-0.1,0.32,0.3,0,yl,fz-0.02),0]); p.push([bx(W-0.1,0.3,0.3,0,HR-0.12,fz-0.05),0]);
    p.push([beam([-hw*0.65,yl+0.15,fz+0.08],[-hw*0.15,yl+wh*0.4,fz+0.08],0.07,0.05),2]); p.push([beam([hw*0.2,yl+0.15,fz+0.08],[hw*0.7,yl+wh*0.4,fz+0.08],0.07,0.05),2]);
    p.push([bx(W-0.5,1.0,0.8,0,YS+0.45,fz-0.55),2]); var swg=new T.TorusGeometry(W>=6?0.42:0.34,0.06,6,20); swg.rotateX(-Math.PI/3); swg.translate(dx,YS+1.15,fz-1.15); p.push([swg,2]);
    for(var j=0;j<(W>=6?5:3);j++) p.push([bx(0.28,0.15,0.18,-(W>=6?1.2:0.6)+j*0.6,HR+0.57+(hi?1.4:0),hi?cf-1.4:cf-0.1),5]);
    var fy0=wy-0.1, front=Dd/2;
    if(hood){ var hh=yl-0.25; p.push([bx(W-0.7,hh,hood+0.12,0,hh/2,cf+hood/2),0]); p.push([bx(W-0.5,0.12,hood+0.1,0,hh+0.02,cf+hood/2),0]);
      p.push([bx(W*0.5,hh*0.75,0.08,0,hh*0.48,front-0.02),2]); for(var g=0;g<6;g++) p.push([bx(W*0.5,0.08,0.08,0,hh*0.15+g*hh*0.13,front+0.02),3]);
      [-1,1].forEach(function(s){ p.push([bx(0.8,0.5,0.1,s*(hw-0.75),hh*0.7,front-0.02),4]); p.push([bx(0.3,0.3,0.1,s*(hw-0.25),hh*0.7,front-0.05),5]); p.push([bx(0.5,hh,hood-0.4,s*(hw-0.3),hh/2,cf+hood/2+0.1),0]); });
      p.push([cyl(0.15,0.15,HR,10,-(hw-0.25),HR/2+0.6,cb+0.25),3]);
    } else {
      p.push([bx(W-0.1,yl,0.25,0,yl/2,fz),0]); p.push([bx(W*0.43,yl*0.42,0.06,0,yl*0.46,fz+0.14),2]); for(var k=0;k<5;k++) p.push([bx(W*0.43,0.09,0.08,0,yl*0.29+k*yl*0.085,fz+0.18),3]);
      [-1,1].forEach(function(s){ p.push([bx(W>=6?1.15:0.85,0.7,0.06,s*(hw-(W>=6?1.05:0.7)),yl*0.26,fz+0.12),3]); p.push([bx(W>=6?1.0:0.72,0.55,0.08,s*(hw-(W>=6?1.05:0.7)),yl*0.26,fz+0.15),4]); p.push([bx(0.36,0.55,0.08,s*(hw-0.25),yl*0.26,fz+0.15),5]); });
      if(W>=6) p.push([cyl(0.15,0.15,4.6,10,-2.75,4.5,cb-0.2),3]);
    }
    p.push([bx(W-0.04,-fy0*0.6,0.5,0,fy0*0.55,front-0.25),2]); p.push([bx(W*0.2,0.4,0.05,0,fy0*0.55,front+0.02),3]);
    return {parts:p}; },{acc:[ACC.glass,ACC.dark,ACC.chrome,ACC.glow,ACC.amber,ACC.fab],dc:o.dc||0,seat:1,seatPos:[dx,YS-1.3,sz],engine:'land',core:1,sw:[4,5],ltype:'head'});
}
mkCab('TCABHI','高頂平頭駕駛室 6×5',{W:6,D:5,hi:1,dc:4});
mkCab('TCABCREW','雙排座工程車頭 6×7',{W:6,D:7,crew:1,dc:7});
mkCab('TCABNOSE','長頭駕駛室 6×8（車頭在前）',{W:6,D:8,hood:3,wb:1.9,dc:15});
mkCab('TCAB4','小貨車駕駛室 4×4',{W:4,D:4,FT:2.0,WR:0.9,wb:1.5,YS:2.6,HR:5.9,dc:0});

/* ---- 4 寬小貨車車斗 ---- */
function smallFlat(id,L){ D(id,'小貨車平板車斗 4×'+L,'vehicle',4,L,4,function(){ var p=[], hz=L/2; p.push([bx(3.96,0.2,L-0.04,0,0.5,0),0]); [-0.85,0.85].forEach(function(x){ p.push([bx(0.2,0.35,L,x,0.2,0),2]); });
  [-1,1].forEach(function(s){ p.push([bx(0.08,0.9,L-0.1,s*1.95,1.05,0),0]); p.push([bx(0.04,0.06,L-0.2,s*1.99,1.3,0),1]); p.push([bx(0.03,0.14,L-0.4,s*2.0,0.85,0),3]); });
  p.push([bx(3.9,0.9,0.08,0,1.05,-hz+0.04),0]); p.push([bx(3.9,1.6,0.12,0,1.4,hz-0.08),1]); return {parts:p}; },{acc:[ACC.steel,ACC.dark,ACC.rw],dc:1,core:1,occ:function(lx,ly,lz){ return ly<2||lx===0||lx===3||lz===0||lz===L-1; }}); }
smallFlat('TFLAT4',6);
function smallBox(id,L){ D(id,'小貨車貨櫃 4×'+L,'vehicle',4,L,15,function(){ var p=[], H=5.8, hz=L/2; p.push([bx(4,0.3,L,0,0.15,0),2]); p.push([bx(3.9,H-0.4,L-0.1,0,0.3+(H-0.4)/2,0),0]); p.push([bx(4,0.12,L,0,H-0.06,0),1]);
  [-1,1].forEach(function(s){ [hz-0.08,-hz+0.08].forEach(function(z){ p.push([bx(0.16,H,0.16,s*1.96,H/2,z),1]); }); p.push([bx(0.03,0.16,L-0.4,s*2.0,0.7,0),3]); p.push([bx(1.9,H-0.6,0.06,s*0.97,H/2,-hz-0.01),0]); p.push([cyl(0.04,0.04,H-0.8,6,s*0.5,H/2,-hz-0.05),1]); p.push([bx(0.2,0.2,0.06,s*1.7,H-0.4,-hz-0.03),4]); });
  return {parts:p}; },{acc:[ACC.steel,ACC.dark,ACC.rw,ACC.redglow],dc:0,core:1,sw:[4],ltype:'tail'}); }
smallBox('TBOX4',6);

/* ---- 6 寬車斗：柵欄、水箱灑水、工程工具箱、高空作業斗臂、平板 7 ---- */
function tStake(id,L){ D(id,'柵欄車斗 6×'+L,'vehicle',6,L,8,function(){ var p=[], hz=L/2, z;
  [-1.35,1.35].forEach(function(x){ p.push([bx(0.3,0.4,L,x,0.2,0),2]); }); p.push([bx(5.96,0.2,L-0.04,0,0.7,0),0]);
  [-1,1].forEach(function(s){ for(z=-hz+0.15;z<=hz-0.1;z+=1.0) p.push([bx(0.1,2.4,0.1,s*2.95,2.0,z),1]); [1.2,1.9,2.6,3.15].forEach(function(y){ p.push([bx(0.08,0.12,L-0.2,s*2.97,y,0),1]); }); p.push([bx(0.03,0.16,L-0.5,s*3.0,0.9,0),3]); });
  for(var x=-2.6;x<=2.7;x+=0.6) p.push([bx(0.08,2.4,0.08,x,2.0,-hz+0.05),1]); [1.2,2.2,3.15].forEach(function(y){ p.push([bx(5.8,0.12,0.08,0,y,-hz+0.05),1]); });
  p.push([bx(5.8,2.8,0.15,0,2.2,hz-0.08),2]); return {parts:p}; },{acc:[ACC.steel,ACC.dark,ACC.rw],dc:9,dt:2,core:1,occ:function(lx,ly,lz){ return ly<2||lx===0||lx===5||lz===0||lz===L-1; }}); }
tStake('TSTAKE9',9); tStake('TSTAKE10',10);
function tTank(id,L){ D(id,'水箱灑水車斗 6×'+L,'traffic',6,L,10,function(){ var p=[], hz=L/2, tl=L-1.6;
  [-1.35,1.35].forEach(function(x){ p.push([bx(0.35,0.5,L-0.2,x,0.25,0),2]); }); for(var k=-1;k<=1;k++) p.push([bx(3.6,0.5,0.4,0,0.6,k*tl*0.38),2]);
  var tk=new T.CylinderGeometry(1.6,1.6,tl,28); tk.rotateX(Math.PI/2); tk.scale(1.7,1,1); tk.translate(0,2.4,0.2); p.push([tk,0]);
  [-1,1].forEach(function(s){ var cap=new T.SphereGeometry(1.6,24,12,0,Math.PI*2,0,Math.PI/2); cap.rotateX(s*Math.PI/2); cap.scale(1.7,1,0.25); cap.translate(0,2.4,0.2+s*tl/2); p.push([cap,0]); });
  for(var b=0;b<4;b++){ var bd=new T.TorusGeometry(1.62,0.06,6,28); bd.scale(1.7,1,1); bd.translate(0,2.4,0.2-tl/2+0.8+b*(tl-1.6)/3); p.push([bd,1]); }
  p.push([bx(1.6,0.1,tl-0.6,0,4.08,0.2),1]); [-0.75,0.75].forEach(function(x){ p.push([bx(0.05,0.5,tl-0.6,x,4.35,0.2),1]); }); p.push([cyl(0.5,0.5,0.2,16,0,4.1,0.8),1]);
  [1.3,1.6].forEach(function(x){ p.push([beam([x,0.4,-hz+0.15],[x,4.1,-hz+0.6],0.08,0.08),1]); }); for(var r=0;r<7;r++){ var t=r/7; p.push([bx(0.36,0.06,0.06,1.45,0.7+t*3.3,-hz+0.17+t*0.45),1]); }
  p.push([cylX(0.12,5.4,10,0,0.55,-hz+0.15),1]); for(var n=0;n<7;n++) p.push([cyl(0.07,0.05,0.25,6,-2.4+n*0.8,0.4,-hz+0.15),3]);
  p.push([bx(1.4,0.9,1.0,-2.2,0.9,-hz+1.2),2]); p.push([cylX(0.45,0.5,14,2.3,1.2,-hz+1.4),3]); p.push([cylX(0.2,0.55,10,2.3,1.2,-hz+1.4),1]);
  p.push([bx(0.04,0.4,tl*0.7,2.75,2.4,0.2),4]); p.push([bx(0.04,0.4,tl*0.7,-2.75,2.4,0.2),4]);
  return {parts:p}; },{acc:[ACC.steel,ACC.dark,ACC.redp,SM({color:0x2a7fd4,roughness:0.5})],dc:0,core:1}); }
tTank('TTANK9',9);
function tServ(id,L){ D(id,'工程工具箱車斗 6×'+L,'traffic',6,L,10,function(){ var p=[], hz=L/2, H=3.6, z;
  [-1.35,1.35].forEach(function(x){ p.push([bx(0.3,0.4,L,x,0.2,0),2]); }); p.push([bx(1.9,0.2,L-0.1,0,0.5,0),2]);
  [-1,1].forEach(function(s){ p.push([bx(1.9,H,L-0.1,s*2.03,H/2+0.3,0),0]); var n=Math.max(2,Math.round(L/2.2)), dl=(L-0.4)/n;
    for(var i=0;i<n;i++){ z=-hz+0.2+dl*(i+0.5); p.push([bx(0.04,H-0.6,dl-0.15,s*2.99,H/2+0.35,z),1]); for(var k=0;k<5;k++) p.push([bx(0.05,0.04,dl-0.2,s*3.0,0.9+k*0.55,z),3]); p.push([bx(0.06,0.12,0.35,s*3.02,1.0,z),3]); }
    p.push([bx(0.03,0.18,L-0.3,s*3.03,0.45,0),4]); p.push([bx(0.1,0.1,L,s*2.9,H+0.6,0),3]); [hz-0.5,-hz+0.5].forEach(function(zz){ p.push([bx(0.1,1.6,0.1,s*2.9,H+0.6+0.8,zz),3]); }); });
  [-hz+0.5,hz-0.5].forEach(function(zz){ p.push([bx(5.8,0.1,0.1,0,H+2.2,zz),3]); }); [-1.6,1.6].forEach(function(x){ p.push([bx(0.12,0.08,L-0.6,x,H+2.3,0),1]); }); for(var r=0;r<Math.floor(L/0.7);r++) p.push([bx(3.2,0.06,0.06,0,H+2.3,-hz+0.6+r*0.7),1]);
  p.push([bx(5.8,0.25,0.5,0,0.55,-hz+0.25),3]); p.push([bx(1.6,0.08,0.5,0,0.3,-hz-0.1),3]);
  return {parts:p}; },{acc:[ACC.alu,ACC.dark,ACC.steel,ACC.chev],dc:0,core:1,occ:function(lx,ly,lz){ return ly<2||(lx<=1||lx>=4)&&ly<10; }}); }
tServ('TSERV7',7); tServ('TSERV9',9);
tFlat('TFLAT7',7);
/* 高空作業車：轉台、兩節絕緣斗臂（收折時大臂朝前、小臂折回），工作斗自動保持水平 */
D('TAERIAL','高空作業斗臂 6×9（油壓）','traffic',6,9,8,function(){ var L=9, hz=L/2, p=[], tz=-hz+1.6;
  [-1.35,1.35].forEach(function(x){ p.push([bx(0.3,0.4,L,x,0.2,0),2]); }); p.push([bx(5.96,0.2,L-0.04,0,0.7,0),3]);
  [-1,1].forEach(function(s){ p.push([bx(1.6,1.6,L-3.6,s*2.15,1.6,1.4),0]); for(var i=0;i<2;i++) p.push([bx(0.04,1.3,2.3,s*2.97,1.6,0.1+i*2.6),3]); p.push([bx(0.4,0.4,0.6,s*2.8,0.6,-hz+0.6),2]); p.push([cyl(0.15,0.15,1.4,8,s*2.8,-0.4,-hz+0.6),3]); p.push([cyl(0.3,0.3,0.1,12,s*2.8,-1.1,-hz+0.6),2]); });
  p.push([cyl(1.1,1.1,0.4,20,0,1.0,tz),2]); p.push([bx(1.6,1.4,1.6,0,1.9,tz),0]); p.push([bx(1.4,0.9,0.3,0,3.2,hz-0.3),2]);
  var b1=[[bx(0.7,0.7,6.6,0,0,3.1),4],[cylX(0.4,0.9,12,0,0,0),2],[cylX(0.35,0.9,12,0,0,6.4),2]];
  var b2=[[bx(0.55,0.55,6.0,0,0.1,-3.0),4],[bx(0.6,0.5,0.6,0,0,-6.0),2]];
  var bk=[[bx(1.3,1.25,1.1,1.0,-0.55,-0.1),5],[bx(1.36,0.12,1.16,1.0,0.12,-0.1),2],[bx(0.7,0.3,0.4,0.45,0.0,0),2]];
  return {parts:p,panel:{parts:b1,hinge:[0,2.65,tz],kind:'boom',sub:{parts:b2,hinge:[0,0.62,6.4],sub:{parts:bk,hinge:[0,0.1,-6.2]}}}}; },
  {acc:[ACC.alu,ACC.dark,ACC.steel,ACC.chev,SM({color:0xf6f6f2,roughness:0.5}),SM({color:0xffcf33,roughness:0.5})],dc:0,equip:1,sw:[],ltype:'none',core:1,hyd:{chain:[[0,-1.05],[0,2.1],null],level:1},
   rams:[{a:[0,1.6,-2.3],fa:0,b:[0,-0.4,2.0],fb:1,r:0.2,len:1.4,n:2}],occ:function(lx,ly,lz){ return ly<2||(lx<=1||lx>=4)&&lz>=2&&ly<6||lz<3&&lx>=2&&lx<=3&&ly<7; }});

/* ---- 車身：皮卡、休旅車、公車 ---- */
D('PICKUP','皮卡車身 4×8（可駕駛）','vehicle',4,8,10,function(){ var p=[];
  p.push(extr([[-3.98,0],[3.98,0],[3.98,0.9],[3.6,1.25],[1.9,1.38],[-1.45,1.38],[-1.45,0.6],[-3.98,0.6]],4,0));
  p.push(extr([[-1.4,1.38],[1.9,1.38],[0.8,3.5],[-1.3,3.5]],3.6,1)); p.push([bx(3.7,0.2,2.2,0,3.6,-0.25),0]);
  [-1,1].forEach(function(s){ p.push([bx(0.12,0.95,2.5,s*1.94,1.07,-2.72),0]); p.push([bx(0.14,0.06,2.5,s*1.94,1.57,-2.72),3]); p.push([beam([s*1.82,1.38,1.9],[s*1.82,3.5,0.8],0.14,0.14),0]); p.push([bx(0.14,2.1,0.2,s*1.82,2.45,-1.35),0]);
    p.push([bx(0.02,1.2,0.04,s*1.99,0.7,1.7),2]); p.push([bx(0.02,1.2,0.04,s*1.99,0.7,-1.42),2]); p.push([bx(0.75,0.3,0.08,s*1.35,0.6,3.97),4]); p.push([bx(0.3,0.75,0.08,s*1.8,1.05,-3.99),5]);
    p.push([bx(1.2,0.3,1.0,s*0.8,0.45,-0.5),6]); p.push([bx(1.2,1.5,0.22,s*0.8,1.2,-1.05),6]); });
  p.push([bx(3.9,0.95,0.12,0,1.07,-3.92),0]); p.push([bx(1.8,0.45,0.06,0,0.75,3.99),2]); p.push([bx(3.6,0.5,0.6,0,1.25,1.35),2]); p.push([bx(3.6,0.4,0.6,0,0.7,-2.5),2]);
  var sw=new T.TorusGeometry(0.3,0.05,6,18); sw.rotateX(-Math.PI/3); sw.translate(0.8,1.5,0.85); p.push([sw,2]); carCommon(p,3.98,-3.98); return {parts:p}; },
  {acc:[ACC.glass,ACC.dark,ACC.chrome,ACC.glow,ACC.redglow,ACC.fab],dc:15,seat:1,seatPos:[0.8,-0.7,-0.5],engine:'land',core:1,sw:[4,5],ltype:'head'});
D('SUV','休旅車身 4×8（可駕駛）','vehicle',4,8,10,function(){ var p=[];
  p.push(extr([[-3.98,0],[3.98,0],[3.98,0.85],[3.7,1.25],[2.0,1.45],[-3.98,1.45]],4,0)); p.push(extr([[-3.85,1.45],[2.0,1.45],[0.7,3.6],[-3.7,3.6]],3.6,1)); p.push([bx(3.7,0.2,4.5,0,3.7,-1.5),0]);
  [-1,1].forEach(function(s){ var x=s*1.82; p.push([beam([x,1.45,2.0],[x,3.6,0.7],0.14,0.14),0]); p.push([bx(0.14,2.2,0.18,x,2.5,-0.6),0]); p.push([bx(0.14,2.2,0.18,x,2.5,-2.3),0]); p.push([bx(0.14,2.2,0.2,x,2.5,-3.75),0]);
    p.push([bx(0.1,0.1,4.4,s*1.5,3.88,-1.5),3]); [1.7,-0.6,-2.3].forEach(function(z){ p.push([bx(0.02,1.3,0.04,s*1.99,0.75,z),2]); });
    p.push([bx(0.75,0.3,0.08,s*1.35,0.6,3.97),4]); p.push([bx(0.35,0.8,0.08,s*1.75,1.5,-3.99),5]); p.push([bx(1.2,0.3,1.0,s*0.8,0.45,-0.4),6]); p.push([bx(1.2,1.5,0.22,s*0.8,1.2,-0.95),6]); });
  p.push([bx(3.4,0.3,0.9,0,0.45,-2.2),6]); p.push([bx(1.8,0.5,0.06,0,0.8,3.99),2]); p.push([bx(3.6,0.5,0.6,0,1.3,1.4),2]); p.push([cylZ(0.75,0.4,18,0,1.6,-4.15),1]); p.push([cylZ(0.45,0.42,14,0,1.6,-4.15),3]);
  var sw=new T.TorusGeometry(0.3,0.05,6,18); sw.rotateX(-Math.PI/3); sw.translate(0.8,1.5,0.9); p.push([sw,2]); carCommon(p,3.98,-3.98); return {parts:p}; },
  {acc:[ACC.glass,ACC.dark,ACC.chrome,ACC.glow,ACC.redglow,ACC.fab],dc:2,seat:1,seatPos:[0.8,-0.7,-0.4],engine:'land',core:1,sw:[4,5],ltype:'head'});
D('BUS','公車車身 6×18（可駕駛）','vehicle',6,18,25,function(){ var p=[], L=18, hz=L/2, H=9.4, wy=1.3-2.8, z;
  p.push([bx(5.9,0.3,L-0.1,0,0.15,0),2]); p.push([bx(6.0,0.45,L,0,H-0.2,0),0]); p.push([bx(5.4,0.5,L-3,0,H+0.2,-0.5),3]);
  [-1,1].forEach(function(s){ var x=s*2.94; p.push([bx(0.14,3.3,L-0.2,x,1.65,0),0]); p.push([bx(0.14,0.6,L-0.2,x,H-0.7,0),0]);
    for(z=-hz+0.6;z<hz-2.2;z+=2.0){ p.push([bx(0.06,4.1,1.75,s*2.97,5.35,z+0.9),1]); p.push([bx(0.16,4.4,0.25,x,5.35,z),0]); }
    p.push([bx(0.04,0.22,L-1.2,s*3.0,2.9,0),4]); [[hz-1.9,0.9],[-hz+4.8,1.1],[-hz+2.0,1.1]].forEach(function(a){ p.push([arch(1.5,0.14,0.95,s*2.5,wy,a[0]),0]); });
    p.push([bx(0.12,1.3,6.2,x,-0.55,0.3),0]); p.push([bx(0.15,1.3,1.0,x,-0.55,hz-0.5),0]);
    p.push([beam([x,7.6,hz-0.3],[s*3.5,7.4,hz+0.3],0.08,0.08),2]); p.push([bx(0.12,1.3,0.45,s*3.55,6.8,hz+0.3),2]); });
  p.push([bx(0.06,6.0,2.2,-2.98,4.3,hz-2.0),1]); p.push([bx(0.06,6.0,0.05,-2.99,4.3,hz-2.0),2]);
  p.push([bx(5.9,3.3,0.2,0,1.65,hz-0.1),0]); p.push([bx(5.7,4.9,0.08,0,5.75,hz-0.05),1]); p.push([bx(5.9,1.0,0.2,0,8.7,hz-0.1),2]); p.push([bx(4.2,0.7,0.06,0,8.7,hz+0.01),5]);
  [-1,1].forEach(function(s){ p.push([bx(1.0,0.5,0.08,s*2.2,1.3,hz+0.02),5]); p.push([bx(0.35,0.5,0.08,s*2.75,1.3,hz+0.02),6]); p.push([bx(0.8,1.4,0.08,s*2.4,1.8,-hz-0.02),7]); });
  p.push([bx(6.0,0.9,0.5,0,-0.3,hz+0.0),2]); p.push([bx(5.9,H-0.4,0.2,0,H/2,-hz+0.1),0]); p.push([bx(4.5,2.0,0.06,0,6.4,-hz-0.01),1]); p.push([bx(6.0,0.9,0.5,0,-0.3,-hz+0.15),2]);
  p.push([bx(1.6,0.4,1.4,1.6,2.0,hz-2.4),3]); p.push([bx(1.6,2.2,0.3,1.6,3.2,hz-3.1),3]); p.push([bx(4.0,1.0,0.8,0.8,2.4,hz-0.7),2]);
  var sw=new T.TorusGeometry(0.5,0.07,6,20); sw.rotateX(-Math.PI/2.6); sw.translate(1.6,3.3,hz-1.4); p.push([sw,2]);
  for(z=-hz+1.2;z<hz-4.5;z+=1.6){ [-1.8,1.8].forEach(function(x){ p.push([bx(1.6,0.35,1.0,x,1.6,z),3]); p.push([bx(1.6,1.4,0.2,x,2.4,z-0.5),3]); }); }
  [-1.2,1.2].forEach(function(x){ p.push([cyl(0.05,0.05,H-1,6,x,H/2,-2),2]); p.push([bx(0.06,0.06,L-4,x,H-1.0,-1),2]); });
  return {parts:p}; },{acc:[ACC.glass,ACC.dark,ACC.alu,ACC.redp,ACC.glow,ACC.amber,ACC.redglow],dc:12,seat:1,seatPos:[1.6,0.9,hz_b(18)-2.4],engine:'land',core:1,sw:[5,6,7],ltype:'head',vmax:14,vacc:7,
   text:{w:4.0,h:0.62,y:8.7,z:9.05}});
function hz_b(L){ return L/2; }
