/* =====================================================================
   Badnotes core.js — 유틸 / 아이콘 / 저장소 / 펜 / 렌더 / 입력 / 카메라
   ===================================================================== */
const $=id=>document.getElementById(id);
const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-4);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(t,ms){const e=$('toast');e.textContent=t;e.style.opacity=1;clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.opacity=0,ms||1900);}
const hexA=(h,a)=>{h=(h||'#000').replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');const n=parseInt(h,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;};
const COVERS=[['#3b5bdb','#7048e8'],['#e8590c','#f59f00'],['#0b7285','#37b24d'],['#c2255c','#e64980'],['#495057','#868e96'],['#1864ab','#15aabf'],['#5f3dc4','#c2255c'],['#2b8a3e','#94d82d']];
const COLORS=['#111111','#e5161c','#1e66f5','#2e9d4f','#f59e0b','#8e44ad','#ff7ab8','#ffe600'];
const FONT='"Noto Sans KR",system-ui,sans-serif';
const grad=i=>`linear-gradient(135deg,${COVERS[i%COVERS.length][0]},${COVERS[i%COVERS.length][1]})`;
const fmtDate=t=>{const d=new Date(t);return `${d.getFullYear()}.${d.getMonth()+1}.${d.getDate()}`;};

/* ---------- 직접 그린 SVG 아이콘 (24x24, 선 아이콘) ---------- */
const ICONS={
 home:'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
 close:'M6 6l12 12M18 6L6 18',
 plus:'M12 5v14M5 12h14',
 minus:'M5 12h14',
 thumbs:'M3 4h18v16H3zM9 4v16',
 hand:'M8 13V6.5a1.5 1.5 0 013 0V11m0-1V4.5a1.5 1.5 0 013 0V11m0-4.5a1.5 1.5 0 013 0V13m0-3a1.5 1.5 0 013 0v5c0 3.5-2.5 6-6 6h-1c-2.5 0-4-1-5.5-3L4 14.5a1.5 1.5 0 012.5-1.5L8 15',
 lasso:'M12 5C7.5 5 4 7 4 10s3.5 5 8 5c1.2 0 2.3-.1 3.3-.4M9.5 15.2c-.6 2 .3 3.6 1.8 4.8M17.5 12.5c1.6-.5 2.5-1.4 2.5-2.5 0-1.6-1.6-3-4-3.7',
 rectsel:'M5 5h3M11 5h2M16 5h3v3M19 11v2M19 16v3h-3M13 19h-2M8 19H5v-3M5 13v-2M5 8V5',
 fountain:'M12 3l5 7-5 11-5-11zM12 10v5M12 8.3v.01',
 ball:'M16 4l4 4-9 9-5 1.5L7.5 13zM14 6l4 4',
 brush:'M20 4c-5.5.8-9 4.5-10 9l2 2c4.5-1 8.2-4.5 8-11zM10 13c-3 0-4.5 1.8-4.5 4 0 1.4-.8 2.4-1.8 3 3.2.8 7.3-.2 8.3-3',
 pencil:'M4 20l1-4.2L16.5 4.3l3.2 3.2L8.2 19zM14 6.8l3.2 3.2M4 20l4.2-1',
 marker:'M6 15l8-10 5 4-8 10zM6 15l-1 4.5 4.5-1M13 5l5 4',
 callig:'M5 20c1.2-4 4-7.5 9.5-14.5l3 2.8C13 14 9.5 18 5 20zM4 21.5h6M12 8l3 2.8',
 crayon:'M8 21V10l4-6.5L16 10v11zM8 14h8M8 17.5h8M12 3.5V6',
 water:'M12 3c4 4.8 6.5 8 6.5 11a6.5 6.5 0 01-13 0C5.5 11 8 7.8 12 3zM9 15c0 1.6 1 2.8 2.6 3',
 hi:'M13.5 4l6.5 6.5-7 7L6.5 11zM9.5 12.5l-3.5 3.5v3l3.2.4 2.3-2.3M4 21.5h10',
 eraser:'M9 20H5.5L3 17.5l11-12.2 6.2 6.2L12 20zM7 12.3l6.6 6.2M11.5 20H20',
 shape:'M3.5 19.5l5-9 5 9zM14 4.5h6.5V11H14zM17.5 21a3 3 0 100-6 3 3 0 000 6',
 text:'M5 6.5V4.5h14v2M12 4.5v15M8.8 19.5h6.4',
 tape:'M3 8h15l3 4-3 4H3zM7.5 8v8M17 11.2l1.4.8',
 image:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M9 9.7a1.5 1.5 0 100-.01',
 elem:'M12 3l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.3l6-.8z',
 zoomwin:'M10.5 4a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM15.5 15.5L21 21M8 10.5h5M10.5 8v5',
 layers:'M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5',
 ai:'M11 3l1.8 5.2L18 10l-5.2 1.8L11 17l-1.8-5.2L4 10l5.2-1.8zM19 15l.8 2.2 2.2.8-2.2.8L19 21l-.8-2.2-2.2-.8 2.2-.8z',
 mic:'M12 3a3 3 0 013 3v5a3 3 0 01-6 0V6a3 3 0 013-3zM6 11a6 6 0 0012 0M12 17v4M9 21h6',
 finger:'M9 11V5a1.5 1.5 0 013 0v6M12 10.5a1.5 1.5 0 013 0V12M15 11.5a1.5 1.5 0 013 0V16c0 3-2 5-5 5h-1.5c-2 0-3.2-1-4.2-2.6L5 14.5a1.5 1.5 0 012.4-1.7L9 15',
 undo:'M8 5L3 10l5 5M3 10h11a6 6 0 010 12h-3',
 redo:'M16 5l5 5-5 5M21 10H10a6 6 0 000 12h3',
 bookmark:'M7 3h10v18l-5-4-5 4z',
 addpage:'M6 3h9l4 4v14H6zM14 3v5h5M12 12v6M9 15h6',
 split:'M3 5h18v14H3zM12 5v14',
 more:'M5 12h.01M12 12h.01M19 12h.01',
 link:'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1',
 lock:'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3',
 unlock:'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 016.8-1.2',
 trash:'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13M10 11v6M14 11v6',
 copy:'M8 8h11v12H8zM5 16V4h11',
 eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6',
 eyeoff:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM4 4l16 16',
 folder:'M3 7h6l2 2h10v11H3z',
 folderplus:'M3 7h6l2 2h10v11H3zM12 12v6M9 15h6',
 star:'M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2 6.4 20.3l1.2-6.3L3 9.6l6.3-.8z',
 cloud:'M7 18a4 4 0 010-8 5 5 0 019.5-1A3.5 3.5 0 0117 18z',
 users:'M9 11a3 3 0 100-6 3 3 0 000 6M3 20c0-3 3-5 6-5s6 2 6 5M17 11a2.5 2.5 0 100-5M16.5 15c3 0 4.5 1.5 4.5 4',
 search:'M10.5 4a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM15.5 15.5L21 21',
 download:'M12 4v11M7 11l5 5 5-5M5 20h14',
 upload:'M12 16V5M7 9l5-5 5 5M5 20h14',
 eyedrop:'M14 6l4 4M16 4.5a2.5 2.5 0 013.5 3.5L9 18.5 4.5 20 6 15.5z',
 rotate:'M19 11a7.5 7.5 0 10-2.2 6M19 5v6h-6',
 fill:'M5 12l7-7 7 7-6 6a2 2 0 01-2.8 0zM20 15.5c0 1.4-.9 2.5-2 2.5s-2-1.1-2-2.5l2-3z',
 doc:'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5',
 board:'M3 4h18v12H3zM8 20l4-4 4 4',
 notebook:'M6 3h12v18H6zM3 7h3M3 12h3M3 17h3M10 8h5',
 planner:'M4 5h16v15H4zM4 10h16M8 3v4M16 3v4M8 14h2M12 14h2M8 17h2',
 line:'M5 19L19 5',
 arrow:'M5 19L19 5M10 5h9v9',
 rect:'M5 6h14v12H5z',
 ell:'M12 5c4.5 0 8 3 8 7s-3.5 7-8 7-8-3-8-7 3.5-7 8-7z',
 tri:'M12 5l8 14H4z',
 diamond:'M12 4l8 8-8 8-8-8z',
 pent:'M12 4l8 6-3 10H7L4 10z',
 chevl:'M15 5l-7 7 7 7',
 chevr:'M9 5l7 7-7 7',
 chevu:'M5 15l7-7 7 7',
 chevd:'M5 9l7 7 7-7',
 check:'M5 12.5l4.5 4.5L19 7',
 alignl:'M4 6h16M4 10h10M4 14h16M4 18h10',
 alignc:'M4 6h16M7 10h10M4 14h16M7 18h10',
 alignr:'M4 6h16M10 10h10M4 14h16M10 18h10',
 list:'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
 olist:'M10 6h10M10 12h10M10 18h10M4 5l1.5-1v4M4 11.5h3l-3 3h3M4 17.5h3v1.5H5v1.5h2',
 page:'M6 3h9l4 4v14H6z',
 share:'M12 15V4M8 8l4-4 4 4M5 13v7h14v-7',
 snap:'M4 4h16v16H4zM9 9l6 6M15 9l-6 6',
 bell:'M6 17V11a6 6 0 0112 0v6l1.5 2h-15zM10 21h4',
 sync:'M20 8a8 8 0 00-14-2M4 4v4h4M4 16a8 8 0 0014 2M20 20v-4h-4',
 mag:'M4 4h16v16H4z',
 move:'M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3',
 sel:'M5 5l5 14 2.2-5.8L18 11z',
 pin:'M12 21v-7M8 14h8l-1-5 2-3H7l2 3z',
 sparkle:'M12 3l1.6 5.4L19 10l-5.4 1.6L12 17l-1.6-5.4L5 10l5.4-1.6z'
};
function ic(n,s){s=s||22;return `<svg class="ic" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[n]||''}"/></svg>`;}

/* ---------- 설정 ---------- */
const PENS={
 fountain:{n:'만년필',d:3,min:1,max:12},ball:{n:'볼펜',d:2.2,min:.8,max:8},brush:{n:'붓펜',d:7,min:2,max:30},
 pencil:{n:'연필',d:2.6,min:1,max:10},marker:{n:'마커',d:9,min:3,max:30},callig:{n:'캘리그래피',d:6,min:2,max:24},
 crayon:{n:'크레용',d:9,min:3,max:30},water:{n:'수채붓',d:16,min:6,max:50},hi:{n:'형광펜',d:18,min:8,max:60}
};
const S={pen:'fountain',penColor:'#111111',hiColor:'#ffe600',sizes:{},shape:'rect',shapeW:3,fill:false,erMode:'stroke',erSize:26,erBack:false,
 textSize:24,bold:false,italic:false,al:0,tapeColor:'#ffd54f',lassoMode:'free',snapShape:true,straightHi:false,presets:[],finger:true,review:false,tpl:null,lastBackup:0,penSeen:false};
for(const k in PENS)S.sizes[k]=PENS[k].d;
try{const s=JSON.parse(localStorage.getItem('bn-set')||'{}');for(const k in s)if(k==='sizes')Object.assign(S.sizes,s.sizes);else S[k]=s[k];}catch(e){}
const saveSet=()=>{try{localStorage.setItem('bn-set',JSON.stringify(S));}catch(e){}};

/* ---------- 저장소 ---------- */
const DB={db:null,mem:new Map(),
 open(){return new Promise(r=>{try{const q=indexedDB.open('badnote',3);q.onupgradeneeded=()=>{if(!q.result.objectStoreNames.contains('docs'))q.result.createObjectStore('docs',{keyPath:'id'});};q.onsuccess=()=>{this.db=q.result;r();};q.onerror=q.onblocked=()=>r();}catch(e){r();}});},
 all(){return new Promise(r=>{const m=()=>r([...this.mem.values()]);if(!this.db)return m();try{const q=this.db.transaction('docs').objectStore('docs').getAll();q.onsuccess=()=>r(q.result);q.onerror=m;}catch(e){m();}});},
 put(d){this.mem.set(d.id,d);return new Promise(r=>{if(!this.db)return r();try{const t=this.db.transaction('docs','readwrite');t.objectStore('docs').put(d);t.oncomplete=t.onerror=t.onabort=()=>r();}catch(e){r();}});},
 del(id){this.mem.delete(id);return new Promise(r=>{if(!this.db)return r();try{const t=this.db.transaction('docs','readwrite');t.objectStore('docs').delete(id);t.oncomplete=t.onerror=t.onabort=()=>r();}catch(e){r();}});}
};

/* ---------- 문서 모델 ---------- */
const DEF_LAYERS=()=>[{n:'배경',v:true,l:false},{n:'필기',v:true,l:false},{n:'주석',v:true,l:false}];
function ensureDoc(d){
  if(!d.layers)d.layers=DEF_LAYERS();if(!d.assets)d.assets={};if(!d.recs)d.recs=[];
  if(d.pages)for(const p of d.pages){if(!p.id)p.id=uid();for(const it of p.items||[])if(!it.id)it.id=uid();}
  return d;
}
function newDoc(o){
  const d={id:uid(),type:o.type||'nb',title:o.title||'제목 없는 노트',cover:o.cover||0,fav:false,parent:o.parent||null,created:Date.now(),updated:Date.now(),lock:null,pages:[],assets:{},layers:DEF_LAYERS(),recs:[]};
  if(d.type==='wb')d.pages=[{id:uid(),w:0,h:0,inf:true,tpl:'dots',items:[],bg:null}];
  else if(d.type==='tx'){d.html='<h1>제목</h1><p>여기에 내용을 입력하세요…</p>';d.pages=[{id:uid(),w:840,h:1188,tpl:'blank',items:[],bg:null}];}
  else{const land=o.land;d.pages=[{id:uid(),w:land?1188:840,h:land?840:1188,tpl:o.tpl||'blank',items:[],bg:null}];}
  return d;
}

/* ---------- 상태 (활성 패널 기준) ---------- */
let doc=null,pi=0,cam={x:0,y:0,z:1},sel=[],undoS=[],redoS=[];
let tool='pen',prevTool='pen',curLayer=1,cur=null,lasso=null,act=null,pinch=null,guides=[],lastPen=0,ta=null,editing=null,P=null,bg,fg,bctx,fctx;
let CD=null,clipboard=null;
const panes=[],touches=new Map(),uiState={};
const page=()=>doc.pages[pi],items=()=>doc.pages[pi].items;
const mctx=document.createElement('canvas').getContext('2d');
const fontOf=it=>`${it.i?'italic ':''}${it.b?'bold ':''}${it.fs}px ${FONT}`;
const rng=seed=>{let s=(seed|0)||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return((s>>>0)%10000)/10000;};};

/* ---------- 이미지 캐시 ---------- */
const imgCache={};let rf=0;
function getImg(id){
  let im=imgCache[id];if(im)return im.complete&&im.naturalWidth?im:null;
  const d=CD||doc;const src=d&&d.assets&&d.assets[id];if(!src)return null;
  im=new Image();imgCache[id]=im;
  im.onload=()=>{cancelAnimationFrame(rf);rf=requestAnimationFrame(()=>{redrawAll();if(typeof refreshThumbs==='function')refreshThumbs();});};
  im.src=src;return null;
}

/* ---------- 도형·변환 ---------- */
const hasRot=it=>it.k==='tx'||it.k==='im'||it.k==='st'||(it.k==='sh'&&(it.s==='rect'||it.s==='ell'));
function txRect(it){mctx.font=fontOf(it);const ls=it.text.split('\n');const w=Math.max(20,...ls.map(l=>mctx.measureText(l).width));return[it.x,it.y,w,ls.length*it.fs*1.3];}
function rectOf(it){
  if(it.k==='tx')return txRect(it);
  if(it.k==='sh')return[Math.min(it.a[0],it.b[0]),Math.min(it.a[1],it.b[1]),Math.abs(it.a[0]-it.b[0]),Math.abs(it.a[1]-it.b[1])];
  return[it.x,it.y,it.w,it.h];
}
function setRect(it,x,y,w,h){if(it.k==='tx'){it.x=x;it.y=y;}else if(it.k==='sh'){it.a=[x,y];it.b=[x+w,y+h];}else{it.x=x;it.y=y;it.w=w;it.h=h;}}
function corners(it){const[x,y,w,h]=rectOf(it),cx=x+w/2,cy=y+h/2,r=it.rot||0,co=Math.cos(r),si=Math.sin(r);return[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([dx,dy])=>[cx+dx*co-dy*si,cy+dx*si+dy*co]);}
function bbox(it){
  if(hasRot(it)){const cs=corners(it),xs=cs.map(q=>q[0]),ys=cs.map(q=>q[1]);return[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];}
  let pts;
  if(it.k==='s')pts=it.p;else if(it.pts)pts=it.pts;else pts=[it.a,it.b];
  let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const q of pts){a=Math.min(a,q[0]);b=Math.min(b,q[1]);c=Math.max(c,q[0]);d=Math.max(d,q[1]);}
  const r=(it.w||2)/2;return[a-r,b-r,c+r,d+r];
}
function selBB(){if(!sel.length)return null;let r=[1e9,1e9,-1e9,-1e9];for(const it of sel){const b=bbox(it);r=[Math.min(r[0],b[0]),Math.min(r[1],b[1]),Math.max(r[2],b[2]),Math.max(r[3],b[3])];}return r;}
function dseg(px,py,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;let t=l?((px-a[0])*dx+(py-a[1])*dy)/l:0;t=clamp(t,0,1);return Math.hypot(px-a[0]-t*dx,py-a[1]-t*dy);}
function inPoly(x,y,pts){let c=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const a=pts[i],b=pts[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;}
function hit(it,x,y,r){
  if(hasRot(it)){const[xx,yy,w,h]=rectOf(it),cx=xx+w/2,cy=yy+h/2,a=-(it.rot||0),dx=x-cx,dy=y-cy;
    const lx=cx+dx*Math.cos(a)-dy*Math.sin(a),ly=cy+dx*Math.sin(a)+dy*Math.cos(a);return lx>=xx-r&&lx<=xx+w+r&&ly>=yy-r&&ly<=yy+h+r;}
  if(it.k==='s'){const p=it.p,th=r+it.w/2;if(p.length===1)return Math.hypot(x-p[0][0],y-p[0][1])<th;for(let i=1;i<p.length;i++)if(dseg(x,y,p[i-1],p[i])<th)return true;return false;}
  if(it.pts){const th=r+it.w/2+3;if(it.fill&&inPoly(x,y,it.pts))return true;for(let i=0;i<it.pts.length;i++){const a=it.pts[i],b=it.pts[(i+1)%it.pts.length];if(dseg(x,y,a,b)<th)return true;}return false;}
  return dseg(x,y,it.a,it.b)<r+(it.w||2)/2+3;
}
function moveIt(it,dx,dy){
  if(it.k==='s')for(const q of it.p){q[0]+=dx;q[1]+=dy;}
  else if(it.pts)it.pts=it.pts.map(q=>[q[0]+dx,q[1]+dy]);
  else if(it.k==='sh'){it.a=[it.a[0]+dx,it.a[1]+dy];it.b=[it.b[0]+dx,it.b[1]+dy];}
  else{it.x+=dx;it.y+=dy;}
}
function scaleIt(it,ox,oy,f){
  const X=v=>ox+(v-ox)*f,Y=v=>oy+(v-oy)*f;
  if(hasRot(it)){const[x,y,w,h]=rectOf(it),cx=X(x+w/2),cy=Y(y+h/2);
    if(it.k==='tx'){it.fs=Math.max(6,it.fs*f);const r=txRect(it);setRect(it,cx-r[2]/2,cy-r[3]/2,r[2],r[3]);}
    else setRect(it,cx-w*f/2,cy-h*f/2,w*f,h*f);
    if(it.k==='sh')it.w*=f;return;}
  if(it.k==='s'){for(const q of it.p){q[0]=X(q[0]);q[1]=Y(q[1]);}it.w*=f;}
  else{if(it.pts)it.pts=it.pts.map(q=>[X(q[0]),Y(q[1])]);else{it.a=[X(it.a[0]),Y(it.a[1])];it.b=[X(it.b[0]),Y(it.b[1])];}it.w*=f;}
}
function rotIt(it,cx,cy,da){
  const co=Math.cos(da),si=Math.sin(da),R=(x,y)=>{const dx=x-cx,dy=y-cy;return[cx+dx*co-dy*si,cy+dx*si+dy*co];};
  if(hasRot(it)){const[x,y,w,h]=rectOf(it),n=R(x+w/2,y+h/2);setRect(it,n[0]-w/2,n[1]-h/2,w,h);it.rot=(it.rot||0)+da;return;}
  if(it.k==='s'){for(const q of it.p){const r=R(q[0],q[1]);q[0]=r[0];q[1]=r[1];}}
  else if(it.pts)it.pts=it.pts.map(q=>R(q[0],q[1]));
  else{it.a=R(it.a[0],it.a[1]);it.b=R(it.b[0],it.b[1]);}
}
const layerOf=it=>(doc||CD).layers[it.ly==null?1:it.ly];
function selectable(it){const L=layerOf(it);return !L||(L.v&&!L.l);}
function hitTop(x,y,r){const its=items();for(let i=its.length-1;i>=0;i--){const it=its[i];if(selectable(it)&&hit(it,x,y,r))return it;}return null;}
const selLocked=()=>sel.some(i=>i.lk);

/* ---------- 도형 만들기 / 자동 변환 ---------- */
function shapeItem(kind,a,b){
  const base={id:uid(),k:'sh',c:S.penColor,w:S.shapeW,fill:S.fill,ly:curLayer};
  const x0=Math.min(a[0],b[0]),y0=Math.min(a[1],b[1]),x1=Math.max(a[0],b[0]),y1=Math.max(a[1],b[1]),cx=(x0+x1)/2,cy=(y0+y1)/2,rx=(x1-x0)/2,ry=(y1-y0)/2;
  if(kind==='tri')return{...base,s:'poly',closed:true,pts:[[cx,y0],[x1,y1],[x0,y1]]};
  if(kind==='diamond')return{...base,s:'poly',closed:true,pts:[[cx,y0],[x1,cy],[cx,y1],[x0,cy]]};
  if(kind==='pent'||kind==='star'){const n=kind==='pent'?5:10,pts=[];for(let i=0;i<n;i++){const an=-Math.PI/2+i*(2*Math.PI/n),k=kind==='star'&&i%2?.42:1;pts.push([cx+rx*k*Math.cos(an),cy+ry*k*Math.sin(an)]);}return{...base,s:'poly',closed:true,pts};}
  return{...base,s:kind,a:[a[0],a[1]],b:[b[0],b[1]]};
}
function rdp(pts,eps){
  if(pts.length<3)return pts;let mx=0,ix=0;const a=pts[0],b=pts[pts.length-1];
  for(let i=1;i<pts.length-1;i++){const d=dseg(pts[i][0],pts[i][1],a,b);if(d>mx){mx=d;ix=i;}}
  if(mx>eps){const l=rdp(pts.slice(0,ix+1),eps),r=rdp(pts.slice(ix),eps);return l.slice(0,-1).concat(r);}
  return[a,b];
}
function bezFit(pts,L,a,b){ // 열린 획을 2차 베지어 곡선 하나로 근사
  let acc=0,m=pts[0];for(let i=1;i<pts.length;i++){const d=dist(pts[i-1],pts[i]);if(acc+d>=L/2){const t=(L/2-acc)/(d||1);m=[pts[i-1][0]+(pts[i][0]-pts[i-1][0])*t,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*t];break;}acc+=d;}
  const c=[2*m[0]-.5*(a[0]+b[0]),2*m[1]-.5*(a[1]+b[1])],out=[];
  for(let i=0;i<=40;i++){const t=i/40,u=1-t;out.push([u*u*a[0]+2*u*t*c[0]+t*t*b[0],u*u*a[1]+2*u*t*c[1]+t*t*b[1]]);}
  let sum=0,mx=0;for(const q of pts){let md=1e9;for(const o of out){const d=Math.hypot(q[0]-o[0],q[1]-o[1]);if(d<md)md=d;}sum+=md;if(md>mx)mx=md;}
  return{out,mean:sum/pts.length,max:mx};
}
function recognize(p){
  const pts=p.map(q=>[q[0],q[1]]);if(pts.length<6)return null;
  let len=0;for(let i=1;i<pts.length;i++)len+=dist(pts[i-1],pts[i]);if(len<24)return null;
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const q of pts){x0=Math.min(x0,q[0]);y0=Math.min(y0,q[1]);x1=Math.max(x1,q[0]);y1=Math.max(y1,q[1]);}
  const bw=x1-x0,bh=y1-y0,diag=Math.hypot(bw,bh),a=pts[0],b=pts[pts.length-1];
  const closed=dist(a,b)<Math.max(14,len*.2);
  if(!closed){
    let md=0;for(const q of pts)md=Math.max(md,dseg(q[0],q[1],a,b));
    if(md<Math.max(5,dist(a,b)*.07))return{kind:'line',a,b};
    if(dist(a,b)>len*.45){const f=bezFit(pts,len,a,b);if(f.mean<len*.035&&f.max<len*.09)return{kind:'curve',pts:f.out};}
    return null;
  }
  const cx=(x0+x1)/2,cy=(y0+y1)/2,rx=bw/2||1,ry=bh/2||1;let err=0;for(const q of pts)err+=Math.abs(Math.hypot((q[0]-cx)/rx,(q[1]-cy)/ry)-1);err/=pts.length;
  const ell=()=>{const ar=bw/(bh||1);if(ar>.85&&ar<1.18){const r=(bw+bh)/4;return{kind:'ell',circle:true,c:[cx,cy],a:[cx-r,cy-r],b:[cx+r,cy+r]};}return{kind:'ell',a:[x0,y0],b:[x1,y1]};};
  if(err<.1)return ell();   // 확실히 둥근 것은 먼저 원/타원으로
  let v=rdp(pts,Math.max(7,diag*.07));if(v.length>2&&dist(v[0],v[v.length-1])<Math.max(14,len*.2))v=v.slice(0,-1);
  if(v.length===3)return{kind:'poly',pts:v};
  if(v.length===4){const cs=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];let e=0;for(const c of cs){e+=Math.min(...v.map(q=>dist(q,c)));}return e/4<diag*.16?{kind:'rect',a:[x0,y0],b:[x1,y1]}:{kind:'poly',pts:v};}
  return err<.2?ell():null;
}
function isScribble(p){
  if(p.length<14)return false;
  let len=0,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(let i=0;i<p.length;i++){if(i)len+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);x0=Math.min(x0,p[i][0]);x1=Math.max(x1,p[i][0]);y0=Math.min(y0,p[i][1]);y1=Math.max(y1,p[i][1]);}
  const diag=Math.hypot(x1-x0,y1-y0);if(diag<12||len/diag<3.6)return false;
  const rev=ax=>{let r=0,dir=0,last=p[0][ax];for(let i=1;i<p.length;i++){const d=p[i][ax]-last;if(Math.abs(d)<diag*.12)continue;const s=Math.sign(d);if(dir&&s!==dir)r++;dir=s;last=p[i][ax];}return r;};
  return Math.max(rev(0),rev(1))>=5;
}

/* ---------- 스티커(요소) 그리기: 단위 정사각형 ---------- */
const stk=(c,col,lw)=>{c.strokeStyle=col;c.fillStyle=col;c.lineWidth=lw||.09;c.lineCap='round';c.lineJoin='round';};
const ST={
 star(c,col){stk(c,col);c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?.2:.48;c.lineTo(.5+r*Math.cos(a),.5+r*Math.sin(a));}c.closePath();c.fill();},
 heart(c,col){stk(c,col);c.beginPath();c.moveTo(.5,.86);c.bezierCurveTo(-.12,.5,.14,.08,.5,.32);c.bezierCurveTo(.86,.08,1.12,.5,.5,.86);c.fill();},
 check(c,col){stk(c,col,.13);c.beginPath();c.moveTo(.14,.55);c.lineTo(.4,.8);c.lineTo(.88,.2);c.stroke();},
 cross(c,col){stk(c,col,.13);c.beginPath();c.moveTo(.2,.2);c.lineTo(.8,.8);c.moveTo(.8,.2);c.lineTo(.2,.8);c.stroke();},
 ring(c,col){stk(c,col,.1);c.beginPath();c.ellipse(.5,.5,.4,.36,-.2,0,7);c.stroke();},
 arrow(c,col){stk(c,col,.1);c.beginPath();c.moveTo(.1,.5);c.lineTo(.88,.5);c.moveTo(.62,.24);c.lineTo(.9,.5);c.lineTo(.62,.76);c.stroke();},
 excl(c,col){stk(c,col,.14);c.beginPath();c.moveTo(.5,.1);c.lineTo(.5,.62);c.stroke();c.beginPath();c.arc(.5,.86,.07,0,7);c.fill();},
 bulb(c,col){stk(c,col,.07);c.beginPath();c.arc(.5,.4,.27,Math.PI*.8,Math.PI*2.2);c.lineTo(.62,.78);c.lineTo(.38,.78);c.closePath();c.stroke();c.beginPath();c.moveTo(.4,.88);c.lineTo(.6,.88);c.moveTo(.45,.95);c.lineTo(.55,.95);c.stroke();},
 smile(c,col){stk(c,col,.07);c.beginPath();c.arc(.5,.5,.4,0,7);c.stroke();c.beginPath();c.arc(.5,.55,.22,.15*Math.PI,.85*Math.PI);c.stroke();c.beginPath();c.arc(.37,.38,.04,0,7);c.arc(.63,.38,.04,0,7);c.fill();},
 sun(c,col){stk(c,col,.07);c.beginPath();c.arc(.5,.5,.18,0,7);c.stroke();for(let i=0;i<8;i++){const a=i*Math.PI/4;c.beginPath();c.moveTo(.5+.28*Math.cos(a),.5+.28*Math.sin(a));c.lineTo(.5+.42*Math.cos(a),.5+.42*Math.sin(a));c.stroke();}},
 cloud(c,col){stk(c,col,.07);c.beginPath();c.moveTo(.25,.7);c.bezierCurveTo(.02,.7,.02,.4,.25,.4);c.bezierCurveTo(.25,.12,.6,.1,.65,.36);c.bezierCurveTo(.92,.3,.98,.7,.72,.7);c.closePath();c.stroke();},
 flag(c,col){stk(c,col,.07);c.beginPath();c.moveTo(.22,.92);c.lineTo(.22,.08);c.stroke();c.beginPath();c.moveTo(.22,.1);c.lineTo(.82,.25);c.lineTo(.22,.5);c.closePath();c.fill();},
 bubble(c,col){stk(c,col,.07);c.beginPath();c.moveTo(.2,.15);c.lineTo(.8,.15);c.quadraticCurveTo(.95,.15,.95,.3);c.lineTo(.95,.55);c.quadraticCurveTo(.95,.7,.8,.7);c.lineTo(.5,.7);c.lineTo(.3,.9);c.lineTo(.32,.7);c.lineTo(.2,.7);c.quadraticCurveTo(.05,.7,.05,.55);c.lineTo(.05,.3);c.quadraticCurveTo(.05,.15,.2,.15);c.stroke();},
 pin(c,col){stk(c,col,.07);c.beginPath();c.arc(.5,.36,.24,0,7);c.fill();c.beginPath();c.moveTo(.5,.58);c.lineTo(.5,.95);c.stroke();},
 stamp1(c,col){stampTxt(c,col,'중요');},stamp2(c,col){stampTxt(c,col,'완료');},stamp3(c,col){stampTxt(c,col,'암기');},stamp4(c,col){stampTxt(c,col,'복습');}
};
function stampTxt(c,col,t){c.save();c.scale(.01,.01);c.strokeStyle=col;c.fillStyle=col;c.lineWidth=5;c.beginPath();c.roundRect?c.roundRect(6,22,88,56,12):c.rect(6,22,88,56);c.stroke();c.font=`bold 34px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText(t,50,51);c.restore();}
const ST_LIST=[['star','#f5b800'],['heart','#e5486b'],['check','#2e9d4f'],['cross','#e5161c'],['ring','#e5161c'],['arrow','#1e66f5'],['excl','#e5161c'],['bulb','#f59e0b'],['smile','#f59e0b'],['sun','#f59e0b'],['cloud','#1e66f5'],['flag','#e5161c'],['bubble','#1e66f5'],['pin','#8e44ad'],['stamp1','#e5161c'],['stamp2','#2e9d4f'],['stamp3','#8e44ad'],['stamp4','#1e66f5']];

/* ---------- 펜 렌더링 (9종) ---------- */
function trace(c,p){c.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length-1;i++)c.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);const l=p[p.length-1];c.lineTo(l[0],l[1]);}
function widths(it,p){
  const n=p.length,t=it.t,w=it.w,o=new Array(n);let sm=0;
  for(let i=0;i<n;i++){
    const pr=p[i][2]==null?.5:p[i][2],sp=i?Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]):0;sm=sm*.7+sp*.3;
    let k=1;
    if(t==='fountain')k=(.5+.85*pr)*clamp(1.5-sm*.1,.5,1.4);
    else if(t==='brush')k=(.2+1.6*pr)*clamp(1.5-sm*.07,.45,1.5);
    else if(t==='pencil')k=.75+.4*pr;
    if(t==='fountain'||t==='brush'){const e=Math.min(i,n-1-i);if(e<4)k*=.55+.45*(e/4);}
    o[i]=Math.max(.3,w*k);
  }
  return o;
}
function grain(c,p,it,spacing,per,spread,alpha,r0,r1){
  const r=rng(it.seed||1);c.globalAlpha=alpha;
  for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]),st=Math.max(1,Math.ceil(d/spacing));
    for(let s=0;s<st;s++){const u=s/st,x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u;
      for(let k=0;k<per;k++){const an=r()*6.283,rad=Math.sqrt(r())*spread;c.beginPath();c.arc(x+Math.cos(an)*rad,y+Math.sin(an)*rad,r0+r()*(r1-r0),0,7);c.fill();}}}
}
function drawStroke(c,it){
  let p=it.p;if(!p||!p.length)return;
  if(it.straight&&p.length>2)p=[p[0],p[p.length-1]];
  const t=it.t,w=it.w;
  c.save();c.lineCap='round';c.lineJoin='round';c.strokeStyle=it.c;c.fillStyle=it.c;
  const path=()=>{c.beginPath();if(p.length===1){c.moveTo(p[0][0],p[0][1]);c.lineTo(p[0][0]+.01,p[0][1]);}else trace(c,p);};
  const pp=p.length===1?[p[0],[p[0][0]+.01,p[0][1],p[0][2]]]:p;
  if(t==='hi'){c.globalAlpha=.42;c.globalCompositeOperation='multiply';c.lineWidth=w;path();c.stroke();}
  else if(t==='marker'){c.globalAlpha=.9;c.lineWidth=w;path();c.stroke();}
  else if(t==='water'){c.globalAlpha=.2;c.lineWidth=w;path();c.stroke();c.lineWidth=w*.72;path();c.stroke();c.globalAlpha=.25;c.lineWidth=w*.4;path();c.stroke();}
  else if(t==='ball'){c.lineWidth=w;path();c.stroke();}
  else if(t==='pencil'){c.globalAlpha=.38;c.lineWidth=w*.6;path();c.stroke();grain(c,pp,it,1.2,3,w*.55,.55,w*.07,w*.2);}
  else if(t==='crayon'){c.globalAlpha=.55;c.lineWidth=w*.75;path();c.stroke();grain(c,pp,it,1.4,Math.ceil(w*.5),w*.55,.75,w*.05,w*.14);}
  else if(t==='callig'){
    const ang=-Math.PI/4;
    for(let i=0;i<pp.length;i++){const a=pp[Math.max(0,i-1)],b=pp[i],k=(.6+.7*(b[2]==null?.5:b[2]))*w/2,nx=Math.cos(ang)*k,ny=Math.sin(ang)*k;
      c.beginPath();c.moveTo(a[0]-nx,a[1]-ny);c.lineTo(a[0]+nx,a[1]+ny);c.lineTo(b[0]+nx,b[1]+ny);c.lineTo(b[0]-nx,b[1]-ny);c.closePath();c.fill();}
  }else{ // fountain, brush : 필압·속도 가변 굵기
    const W=widths(it,pp),n=pp.length,M=i=>[(pp[i][0]+pp[i+1][0])/2,(pp[i][1]+pp[i+1][1])/2];
    if(n===2){c.lineWidth=(W[0]+W[1])/2;c.beginPath();c.moveTo(pp[0][0],pp[0][1]);c.lineTo(pp[1][0],pp[1][1]);c.stroke();}
    else{
      c.lineWidth=W[0];c.beginPath();c.moveTo(pp[0][0],pp[0][1]);let m=M(0);c.lineTo(m[0],m[1]);c.stroke();
      for(let i=1;i<n-1;i++){const m0=M(i-1),m1=M(i);c.lineWidth=W[i];c.beginPath();c.moveTo(m0[0],m0[1]);c.quadraticCurveTo(pp[i][0],pp[i][1],m1[0],m1[1]);c.stroke();}
      m=M(n-2);c.lineWidth=W[n-1];c.beginPath();c.moveTo(m[0],m[1]);c.lineTo(pp[n-1][0],pp[n-1][1]);c.stroke();
    }
    if(p.length===1){c.beginPath();c.arc(p[0][0],p[0][1],W[0]/2,0,7);c.fill();}
  }
  c.restore();
}
function withRot(c,it,fn){const r=it.rot||0;if(!r)return fn();const[x,y,w,h]=rectOf(it);c.save();c.translate(x+w/2,y+h/2);c.rotate(r);c.translate(-(x+w/2),-(y+h/2));fn();c.restore();}
function drawShape(c,it){
  c.save();c.strokeStyle=it.c;c.lineWidth=it.w;c.lineCap='round';c.lineJoin='round';
  const a=it.a,b=it.b;
  if(it.s==='tape'){c.lineCap='butt';c.globalAlpha=it.open?.16:.97;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();c.restore();return;}
  c.beginPath();
  if(it.s==='rect')c.rect(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]));
  else if(it.s==='ell')c.ellipse((a[0]+b[0])/2,(a[1]+b[1])/2,Math.abs(a[0]-b[0])/2,Math.abs(a[1]-b[1])/2,0,0,7);
  else if(it.s==='poly'){it.pts.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));if(it.closed)c.closePath();}
  else{c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);if(it.s==='arrow'){const an=Math.atan2(b[1]-a[1],b[0]-a[0]),L=10+it.w*3;c.moveTo(b[0],b[1]);c.lineTo(b[0]-L*Math.cos(an-.45),b[1]-L*Math.sin(an-.45));c.moveTo(b[0],b[1]);c.lineTo(b[0]-L*Math.cos(an+.45),b[1]-L*Math.sin(an+.45));}}
  if(it.fill&&(it.s==='rect'||it.s==='ell'||it.s==='poly')){c.fillStyle=hexA(it.c,.28);c.fill();}
  c.stroke();c.restore();
}
function drawItem(c,it){
  if(it.k==='s')return drawStroke(c,it);
  if(it.k==='sh')return withRot(c,it,()=>drawShape(c,it));
  if(it.k==='tx')return withRot(c,it,()=>{c.save();c.fillStyle=it.c;c.font=fontOf(it);c.textBaseline='top';const W=txRect(it)[2];it.text.split('\n').forEach((l,i)=>{const lw=c.measureText(l).width;c.fillText(l,it.x+(W-lw)*(it.al||0),it.y+i*it.fs*1.3);});c.restore();});
  if(it.k==='im')return withRot(c,it,()=>{const im=getImg(it.src||it.id);if(im)c.drawImage(im,it.x,it.y,it.w,it.h);});
  if(it.k==='st')return withRot(c,it,()=>{c.save();c.translate(it.x,it.y);c.scale(it.w,it.h);(ST[it.n]||ST.star)(c,it.c);c.restore();});
}
function drawItems(c,p,d){
  d=d||CD||doc;
  for(let li=0;li<d.layers.length;li++){
    if(!d.layers[li].v)continue;
    const its=p.items.filter(it=>(it.ly==null?1:it.ly)===li&&!(editing&&it===editing.item));
    for(const it of its)if(it.k==='s'&&it.t==='hi')drawItem(c,it);
    for(const it of its)if(!(it.k==='s'&&it.t==='hi'))drawItem(c,it);
  }
}
function drawTemplate(c,p){
  if(p.inf)return;
  c.fillStyle='#fff';c.fillRect(0,0,p.w,p.h);
  if(p.bg){const im=getImg(p.bg);if(im)c.drawImage(im,0,0,p.w,p.h);return;}
  c.strokeStyle='#c7d3e6';c.fillStyle='#c7d3e6';c.lineWidth=1;
  const t=p.tpl,L=(x1,y1,x2,y2)=>{c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();};
  if(t==='lines')for(let y=90;y<p.h;y+=34)L(0,y,p.w,y);
  else if(t==='grid'){for(let y=30;y<p.h;y+=30)L(0,y,p.w,y);for(let x=30;x<p.w;x+=30)L(x,0,x,p.h);}
  else if(t==='dots'){for(let y=30;y<p.h;y+=30)for(let x=30;x<p.w;x+=30){c.beginPath();c.arc(x,y,1.3,0,7);c.fill();}}
  else if(t==='cornell'){for(let y=110;y<p.h-190;y+=32)L(0,y,p.w,y);c.strokeStyle='#8fa6c9';c.lineWidth=1.6;L(p.w*.28,70,p.w*.28,p.h-190);L(0,70,p.w,70);L(0,p.h-190,p.w,p.h-190);}
  else if(t==='planner'){c.strokeStyle='#9fb3d1';c.lineWidth=1.4;const h=(p.h-110)/7;for(let i=0;i<=7;i++)L(30,90+i*h,p.w-30,90+i*h);L(p.w/2,90,p.w/2,p.h-20);c.strokeStyle='#c7d3e6';c.lineWidth=1;for(let i=0;i<7;i++)for(let k=1;k<4;k++){L(30,90+i*h+k*h/4,p.w/2,90+i*h+k*h/4);L(p.w/2,90+i*h+k*h/4,p.w-30,90+i*h+k*h/4);}}
  else if(t==='month'){c.strokeStyle='#9fb3d1';c.lineWidth=1.4;const cw=(p.w-60)/7,rh=(p.h-200)/6;for(let i=0;i<=7;i++)L(30+i*cw,150,30+i*cw,150+6*rh);for(let j=0;j<=6;j++)L(30,150+j*rh,p.w-30,150+j*rh);c.fillStyle='#e8eef9';c.fillRect(30,120,p.w-60,30);c.strokeRect(30,120,p.w-60,30);}
}
function drawDots(c,vw,vh){
  const sp=40*cam.z;if(sp<9)return;c.fillStyle='#c4cde0';
  const ox=((cam.x%sp)+sp)%sp,oy=((cam.y%sp)+sp)%sp;
  for(let x=ox;x<vw;x+=sp)for(let y=oy;y<vh;y+=sp){c.beginPath();c.arc(x,y,1.4,0,7);c.fill();}
}

/* ---------- 패널(Pane) / 카메라 ---------- */
function stash(p){p.s={doc,pi,cam,sel,undoS,redoS};}
function activate(p,hook){
  if(P===p){return;}
  if(P)stash(P);
  P=p;({doc,pi,cam,sel,undoS,redoS}=p.s);bg=p.bg;fg=p.fg;bctx=p.bctx;fctx=p.fctx;
  panes.forEach(q=>q.el.classList.toggle('act',q===p&&panes.length>1));
  if(hook&&typeof onPaneActivated==='function')onPaneActivated();
}
function withPane(p,fn){const prev=P;if(prev===p){fn();return;}activate(p);try{fn();}finally{if(prev)activate(prev);}}
function newPane(){
  const el=document.createElement('div');el.className='pane';
  el.innerHTML=`<div class="phead" hidden><span></span><button class="sb pclose"></button></div><div class="vp"><canvas class="bg"></canvas><canvas class="fg"></canvas><div class="pnav"><button class="pp"></button><span class="pl"></span><button class="pn"></button><button class="pa"></button></div><button class="pill back" hidden></button><div class="zwin" hidden><div class="zwh"></div><canvas></canvas></div></div>`;
  const q=s=>el.querySelector(s),vp=q('.vp'),bgc=q('.bg'),fgc=q('.fg'),zcv=q('.zwin canvas');
  q('.pclose').innerHTML=ic('close',18);q('.pp').innerHTML=ic('chevl',18);q('.pn').innerHTML=ic('chevr',18);q('.pa').innerHTML=ic('plus',18);
  const p={el,vp,bg:bgc,fg:fgc,bctx:bgc.getContext('2d'),fctx:fgc.getContext('2d'),pl:q('.pl'),head:q('.phead'),back:q('.back'),
    zw:{on:false,x:100,y:200,w:300,h:60,mag:2.4,cv:zcv,ctx:zcv.getContext('2d'),el:q('.zwin'),bar:q('.zwh')},
    s:{doc:null,pi:0,cam:{x:0,y:0,z:1},sel:[],undoS:[],redoS:[]},vw:300,vh:300,dpr:1,navStack:[],docId:null};
  q('.pp').onclick=()=>{activate(p,true);goPage(pi-1);};q('.pn').onclick=()=>{activate(p,true);goPage(pi+1);};
  q('.pa').onclick=()=>{activate(p,true);addPage();};
  bindInput(fgc,p,e=>ptMain(e),false);bindInput(zcv,p,e=>ptZ(e,p),true);
  new ResizeObserver(()=>resizePane(p)).observe(vp);
  panes.push(p);$('panes').appendChild(el);
  if(typeof initZwBar==='function')initZwBar(p);
  return p;
}
function resizePane(p){
  const r=p.vp.getBoundingClientRect();if(!r.width)return;
  p.vw=r.width;p.vh=r.height;p.dpr=Math.min(window.devicePixelRatio||1,2);
  for(const c of[p.bg,p.fg]){c.width=Math.round(p.vw*p.dpr);c.height=Math.round(p.vh*p.dpr);c.style.width=p.vw+'px';c.style.height=p.vh+'px';}
  withPane(p,()=>{if(doc&&doc.type!=='tx')redraw();});
}
function minZoom(){const p=page();if(!p||p.inf)return .2;return Math.max(.15,Math.min((P.vw-36)/p.w,(P.vh-40)/p.h)*.8);}
function fit(){
  const p=page();
  if(p.inf){cam={x:P.vw/2-300,y:P.vh/2-200,z:1};return;}
  const z=(P.vw-36)/p.w;cam={x:(P.vw-p.w*z)/2,y:Math.min(70,P.vh*.1),z};
}
function loadDocInPane(p,d){
  activate(p);ensureDoc(d);doc=d;const u=uiState[d.id]||{};
  pi=clamp(u.pi||0,0,d.pages.length-1);undoS=u.undoS||[];redoS=u.redoS||[];sel=[];cur=null;lasso=null;act=null;p.docId=d.id;
  if(d.type==='tx'){if(typeof showTx==='function')showTx(p,d);}
  else{if(typeof hideTx==='function')hideTx(p);resizePane(p);if(u.cam)cam={...u.cam};else fit();redraw();}
  if(typeof onPaneDocLoaded==='function')onPaneDocLoaded(p);
}
function stashDocUI(){if(doc){uiState[doc.id]={pi,cam:{...cam},undoS,redoS};}}
function goPage(i){
  commitText();const n=doc.pages.length,z0=cam&&cam.z,wasInf=page()&&page().inf;pi=clamp(i,0,n-1);sel=[];lasso=null;cur=null;fit();
  {const p=page();if(z0&&!p.inf&&!wasInf&&Math.abs(z0-cam.z)>.001){const z=clamp(z0,minZoom(),8);cam.z=z;cam.x=(P.vw-p.w*z)/2;cam.y=Math.min(70,P.vh*.1);}}
  redraw();
  if(typeof updateUI==='function'){updateUI();buildThumbs();positionSbar();}
}
function addPage(){
  const p=page();pushUndo();undoS=[];redoS=[];
  doc.pages.splice(pi+1,0,{id:uid(),w:p.w,h:p.h,inf:p.inf,tpl:p.bg?'blank':p.tpl,items:[],bg:S.tpl&&!p.inf?S.tpl:null});
  changed();goPage(pi+1);
}

/* ---------- 렌더 ---------- */
let rq=0;
function redrawFast(){if(rq)return;rq=requestAnimationFrame(()=>{rq=0;if(doc&&doc.type!=='tx')redraw();});}
function redrawAll(){for(const p of panes){if(!p.docId)continue;withPane(p,()=>{if(doc&&doc.type!=='tx')redraw();});}}
function redraw(){
  if(!doc||doc.type==='tx'||!P)return;
  const p=page(),dpr=P.dpr,vw=P.vw,vh=P.vh;
  // 배경
  bctx.setTransform(1,0,0,1,0,0);bctx.fillStyle=p.inf?'#fff':'#15181c';bctx.fillRect(0,0,bg.width,bg.height);
  bctx.setTransform(dpr,0,0,dpr,0,0);
  if(p.inf)drawDots(bctx,vw,vh);
  bctx.setTransform(dpr*cam.z,0,0,dpr*cam.z,dpr*cam.x,dpr*cam.y);
  if(!p.inf){bctx.save();bctx.shadowColor='#000b';bctx.shadowBlur=26*cam.z;bctx.fillStyle='#fff';bctx.fillRect(0,0,p.w,p.h);bctx.restore();drawTemplate(bctx,p);}
  // 전경
  fctx.setTransform(1,0,0,1,0,0);fctx.clearRect(0,0,fg.width,fg.height);
  fctx.setTransform(dpr*cam.z,0,0,dpr*cam.z,dpr*cam.x,dpr*cam.y);
  fctx.save();if(!p.inf){fctx.beginPath();fctx.rect(0,0,p.w,p.h);fctx.clip();}
  drawItems(fctx,p);if(cur)drawItem(fctx,cur);fctx.restore();
  overlay(fctx);
  if(P.zw.on)drawZw();
}
function overlay(c){
  const z=cam.z;
  if(lasso&&lasso.length>1){c.save();c.setLineDash([6/z,5/z]);c.strokeStyle='#4d8dff';c.lineWidth=1.8/z;c.beginPath();
    if(S.lassoMode==='rect'){const a=lasso[0],b=lasso[lasso.length-1];c.rect(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]));}
    else{c.moveTo(lasso[0][0],lasso[0][1]);for(const q of lasso)c.lineTo(q[0],q[1]);}c.stroke();c.restore();}
  const bb=selBB();
  if(bb){c.save();const lk=selLocked();c.strokeStyle=lk?'#ff9f43':'#4d8dff';c.lineWidth=1.6/z;c.setLineDash([6/z,4/z]);c.strokeRect(bb[0]-3/z,bb[1]-3/z,bb[2]-bb[0]+6/z,bb[3]-bb[1]+6/z);c.setLineDash([]);
    if(!lk){c.fillStyle='#fff';c.beginPath();c.arc(bb[2]+4/z,bb[3]+4/z,7/z,0,7);c.fill();c.stroke();
      const cx=(bb[0]+bb[2])/2;c.beginPath();c.moveTo(cx,bb[1]-3/z);c.lineTo(cx,bb[1]-30/z);c.stroke();c.beginPath();c.arc(cx,bb[1]-30/z,7/z,0,7);c.fill();c.stroke();}
    c.restore();}
  if(guides.length){c.save();c.strokeStyle='#00d4ff';c.lineWidth=1.2/z;c.setLineDash([5/z,4/z]);for(const g of guides){c.beginPath();if(g.x!=null){c.moveTo(g.x,-5000);c.lineTo(g.x,9000);}else{c.moveTo(-5000,g.y);c.lineTo(9000,g.y);}c.stroke();}c.restore();}
  // 링크 / 받아쓰기 표시
  c.save();for(const it of items()){if(!it.link&&!it.rc)continue;const b=bbox(it);c.fillStyle=it.link?'#4d8dff':'#ff9f43';c.beginPath();c.arc(b[2],b[1],5/z,0,7);c.fill();}c.restore();
  if(P.zw.on){c.save();const w=P.zw;c.strokeStyle='#6c8cff';c.lineWidth=2/z;c.setLineDash([8/z,5/z]);c.strokeRect(w.x,w.y,w.w,w.h);c.restore();}
  if(act&&act.type==='erase'&&act.at){c.save();c.strokeStyle='#888';c.lineWidth=1.2/z;c.beginPath();c.arc(act.at[0],act.at[1],S.erSize/2/z,0,7);c.stroke();c.restore();}
  if(typeof drawPeers==='function')drawPeers(c);
}
function drawZw(){
  const w=P.zw,cv=w.cv,r=cv.getBoundingClientRect();if(!r.width)return;
  const dpr=P.dpr;cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);
  w.mag=r.width/w.w;w.h=r.height/w.mag;
  const c=w.ctx,k=dpr*w.mag;c.setTransform(1,0,0,1,0,0);c.fillStyle='#fff';c.fillRect(0,0,cv.width,cv.height);
  c.setTransform(k,0,0,k,-k*w.x,-k*w.y);drawTemplate(c,page());drawItems(c,page());if(cur)drawItem(c,cur);
}
function ptMain(e){const r=fg.getBoundingClientRect();return[(e.clientX-r.left-cam.x)/cam.z,(e.clientY-r.top-cam.y)/cam.z];}
function ptZ(e,p){const r=p.zw.cv.getBoundingClientRect(),mag=r.width/p.zw.w;return[p.zw.x+(e.clientX-r.left)/mag,p.zw.y+(e.clientY-r.top)/mag];}

/* ---------- 실행 취소 / 저장 ---------- */
function pushUndo(){undoS.push({pi,items:JSON.stringify(items())});if(undoS.length>80)undoS.shift();redoS=[];}
function applySnap(s,from,to){const sn={pi:s.pi,items:JSON.stringify(doc.pages[s.pi].items)};to.push(sn);doc.pages[s.pi].items=JSON.parse(s.items);sel=[];if(s.pi!==pi)goPage(s.pi);changed();}
function undo(){const s=undoS.pop();if(s)applySnap(s,undoS,redoS);}
function redo(){const s=redoS.pop();if(s)applySnap(s,redoS,undoS);}
let saveT=0;
function changed(){
  redrawAll();if(typeof updateUI==='function'){updateUI();positionSbar();refreshThumbs();}
  clearTimeout(saveT);saveT=setTimeout(saveNow,700);
  if(typeof collabSend==='function')collabSend();
}
async function saveNow(){if(!doc)return;doc.updated=Date.now();await DB.put(doc);if(typeof cloudQueue==='function')cloudQueue(doc);}

/* ---------- 지우개 ---------- */
function pixelErase(it,x,y,r){
  const p=it.p,q=[];
  for(let i=0;i<p.length;i++){if(i){const a=p[i-1],b=p[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.floor(d/(r*.6));for(let k=1;k<=n;k++){const u=k/(n+1);q.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u]);}}q.push(p[i]);}
  const keep=q.map(pt=>Math.hypot(pt[0]-x,pt[1]-y)>r);if(keep.every(Boolean))return null;
  const outs=[];let seg=[];for(let i=0;i<q.length;i++){if(keep[i])seg.push(q[i]);else{if(seg.length>1)outs.push(seg);seg=[];}}if(seg.length>1)outs.push(seg);
  return outs.map(s=>({...it,id:uid(),p:s,seed:(Math.random()*1e9)|0}));
}
function eraseAt(x,y,a){
  const r=S.erSize/2/cam.z,its=items();a.at=[x,y];
  for(let i=its.length-1;i>=0;i--){
    const it=its[i];if(!selectable(it)||it.lk)continue;
    if(S.erMode==='hi'){if(it.k==='s'&&it.t==='hi'&&hit(it,x,y,r)){if(!a.pushed){pushUndo();a.pushed=true;}its.splice(i,1);}continue;}
    if(S.erMode==='pixel'&&it.k==='s'){const o=pixelErase(it,x,y,r);if(o){if(!a.pushed){pushUndo();a.pushed=true;}its.splice(i,1,...o);}continue;}
    if(hit(it,x,y,r)){if(!a.pushed){pushUndo();a.pushed=true;}its.splice(i,1);}
  }
}

/* ---------- 입력 ---------- */
let holdT=0,recState=null;
function bindInput(cv,pane,map,isZ){
  cv.addEventListener('pointerdown',e=>onDown(e,cv,pane,map,isZ));
  cv.addEventListener('pointermove',e=>onMove(e));
  cv.addEventListener('pointerup',onUp);cv.addEventListener('pointercancel',onUp);
  cv.addEventListener('contextmenu',e=>e.preventDefault());
  if(!isZ)cv.addEventListener('wheel',e=>{activate(pane);e.preventDefault();
    if(e.ctrlKey||e.metaKey)zoomAt(cam.z*(e.deltaY<0?1.1:1/1.1),e.clientX,e.clientY);
    else{cam.x-=e.deltaX;cam.y-=e.deltaY;redrawFast();positionSbar();}},{passive:false});
}
function zoomAt(z,cx,cy){z=clamp(z,minZoom(),8);const r=fg.getBoundingClientRect(),wx=(cx-r.left-cam.x)/cam.z,wy=(cy-r.top-cam.y)/cam.z;cam.z=z;cam.x=cx-r.left-wx*z;cam.y=cy-r.top-wy*z;redrawFast();positionSbar();if(typeof updateUI==='function')updateUI();}
function zoomBy(f){const r=fg.getBoundingClientRect();zoomAt(cam.z*f,r.left+P.vw/2,r.top+P.vh/2);}
function cap(cv,e){try{cv.setPointerCapture(e.pointerId);}catch(_){}}
function canFlip(){const p=page();return !!p&&!p.inf&&p.w*cam.z<=P.vw+3;}
function onDown(e,cv,pane,map,isZ){
  activate(pane,true);
  if(e.pointerType==='pen')lastPen=Date.now();
  if(e.pointerType==='pen'&&!S.penSeen){S.penSeen=true;if(S.finger){S.finger=false;toast('펜 감지 — 손가락은 이동·확대·페이지 넘기기 전용');}saveSet();if(typeof updateUI==='function')updateUI();}
  if(ta)commitText();
  if(typeof hideMenus==='function')hideMenus();
  if(e.pointerType==='touch'&&!isZ){
    if(Date.now()-lastPen<1200)return;
    touches.set(e.pointerId,[e.clientX,e.clientY]);
    if(touches.size>=2){act=null;cur=null;lasso=null;clearTimeout(holdT);const t=[...touches.values()],r=fg.getBoundingClientRect(),cx=(t[0][0]+t[1][0])/2,cy=(t[0][1]+t[1][1])/2;
      pinch={d0:Math.hypot(t[0][0]-t[1][0],t[0][1]-t[1][1])||1,z0:cam.z,wx:(cx-r.left-cam.x)/cam.z,wy:(cy-r.top-cam.y)/cam.z};e.preventDefault();redraw();return;}
    if(!S.finger&&tool!=='hand'){act={type:'pan',id:e.pointerId,lx:e.clientX,ly:e.clientY,sx:e.clientX,sy:e.clientY,t0:Date.now()};cap(cv,e);return;}
  }
  if(act||pinch)return;
  e.preventDefault();cap(cv,e);
  const[x,y]=map(e),id=e.pointerId,pr=e.pointerType==='pen'?(e.pressure||.5):.55;
  act=null;
  switch(tool){
    case 'pen':{sel=[];const hi=S.pen==='hi';
      cur={id:uid(),k:'s',t:S.pen,c:hi?S.hiColor:S.penColor,w:S.sizes[S.pen],p:[[x,y,pr]],ly:curLayer,seed:(Math.random()*1e9)|0};
      if(hi&&S.straightHi)cur.straight=true;if(recState)cur.rc={id:recState.id,t:Date.now()-recState.t0};
      act={type:'draw',id,map,isZ};scheduleHold();break;}
    case 'er':sel=[];act={type:'erase',id,pushed:false,map};eraseAt(x,y,act);break;
    case 'shape':sel=[];act={type:'shape',id,map};cur=shapeItem(S.shape,[x,y],[x,y]);cur._a=[x,y];break;
    case 'tape':{const tp=hitTop(x,y,4);
      if(tp&&tp.s==='tape')act={type:'tapetap',id,tp,sx:x,sy:y,map};
      else{act={type:'tape',id,map,sx:x,sy:y};cur={id:uid(),k:'sh',s:'tape',c:S.tapeColor,w:30,a:[x,y],b:[x,y],open:false,ly:curLayer};}break;}
    case 'text':{const it=[...items()].reverse().find(i=>i.k==='tx'&&selectable(i)&&hit(i,x,y,0));try{cv.releasePointerCapture(id);}catch(_){}openText(x,y,it);return;}
    case 'hand':act={type:'handpan',id,lx:e.clientX,ly:e.clientY,sx:e.clientX,sy:e.clientY,wx:x,wy:y,moved:false,map};break;
    case 'eye':pickColor(e);return;
    case 'lasso':{
      const bb=selBB();
      if(bb){const z=cam.z,hr=18/z,cx=(bb[0]+bb[2])/2,cy=(bb[1]+bb[3])/2,lk=selLocked();
        if(!lk&&dist([x,y],[bb[2]+4/z,bb[3]+4/z])<hr)act={type:'scale',id,ox:bb[0],oy:bb[1],pushed:false,map};
        else if(!lk&&dist([x,y],[cx,bb[1]-30/z])<hr)act={type:'rotate',id,cx,cy,last:Math.atan2(y-cy,x-cx),pushed:false,map};
        else if(x>=bb[0]-6/z&&x<=bb[2]+6/z&&y>=bb[1]-6/z&&y<=bb[3]+6/z){
          act={type:'move',id,sx:x,sy:y,raw:[0,0],applied:[0,0],moved:false,pushed:false,map,lk,
            others:items().filter(i=>!sel.includes(i)&&selectable(i)).map(bbox)};}}
      if(!act){sel=[];lasso=[[x,y]];act={type:'lasso',id,map};}
      break;}
  }
  redraw();positionSbar();
}
function scheduleHold(){
  clearTimeout(holdT);if(!S.snapShape||S.pen==='hi'||!act||act.type!=='draw')return;
  holdT=setTimeout(()=>{if(!act||act.type!=='draw'||!cur||act.snapped)return;const r=recognize(cur.p);if(!r)return;
    if(r.kind==='curve'){cur={...cur,p:r.pts.map(q=>[q[0],q[1],.55])};act.snapped=true;act.snapK='curve';redraw();if(navigator.vibrate)navigator.vibrate(8);return;}
    let it;if(r.kind==='poly')it={id:uid(),k:'sh',s:'poly',closed:true,pts:r.pts};else it={id:uid(),k:'sh',s:r.kind,a:r.a,b:r.b};
    cur={...it,c:cur.c,w:Math.max(2,cur.w),fill:S.fill,ly:curLayer};act.snapped=true;act.snapK=r.kind==='ell'&&r.circle?'circle':r.kind;act.cen=r.c;redraw();if(navigator.vibrate)navigator.vibrate(8);},620);
}
function onMove(e){
  if(touches.has(e.pointerId))touches.set(e.pointerId,[e.clientX,e.clientY]);
  if(pinch){const t=[...touches.values()];if(t.length<2)return;const d=Math.hypot(t[0][0]-t[1][0],t[0][1]-t[1][1]),cx=(t[0][0]+t[1][0])/2,cy=(t[0][1]+t[1][1])/2,r=fg.getBoundingClientRect();
    const z=clamp(pinch.z0*d/pinch.d0,minZoom(),8);cam.z=z;cam.x=cx-r.left-pinch.wx*z;cam.y=cy-r.top-pinch.wy*z;redrawFast();positionSbar();return;}
  if(!act||e.pointerId!==act.id)return;
  e.preventDefault();
  if(act.type==='pan'){if(!canFlip())cam.x+=e.clientX-act.lx;cam.y+=e.clientY-act.ly;act.lx=e.clientX;act.ly=e.clientY;redrawFast();positionSbar();return;}
  if(act.type==='handpan'){if(Math.hypot(e.clientX-act.sx,e.clientY-act.sy)>5)act.moved=true;if(act.moved){cam.x+=e.clientX-act.lx;cam.y+=e.clientY-act.ly;redrawFast();positionSbar();}act.lx=e.clientX;act.ly=e.clientY;return;}
  const evs=(e.getCoalescedEvents&&e.getCoalescedEvents())||[],list=evs.length?evs:[e],map=act.map,z=cam.z;
  for(const ev of list){
    const[x,y]=map(ev),pr=e.pointerType==='pen'?(ev.pressure||.5):.55;
    switch(act.type){
      case 'draw':{if(act.snapped){ // 반듯해진 뒤 계속 끌면 크기·길이 조절
        if(act.snapK==='line'){let bx=x,by=y;const a0=cur.a,ang=Math.atan2(by-a0[1],bx-a0[0]),st=Math.PI/12,sn=Math.round(ang/st)*st;if(Math.abs(ang-sn)<.05){const d=Math.hypot(bx-a0[0],by-a0[1]);bx=a0[0]+d*Math.cos(sn);by=a0[1]+d*Math.sin(sn);}cur.b=[bx,by];}
        else if(act.snapK==='circle'&&act.cen){const r=Math.max(4,Math.hypot(x-act.cen[0],y-act.cen[1]));cur.a=[act.cen[0]-r,act.cen[1]-r];cur.b=[act.cen[0]+r,act.cen[1]+r];}
        break;}
      const l=cur.p[cur.p.length-1];if(Math.hypot(x-l[0],y-l[1])>=.6/z){cur.p.push([x,y,pr]);if(Math.hypot(x-l[0],y-l[1])>2.5/z)scheduleHold();}break;}
      case 'erase':eraseAt(x,y,act);break;
      case 'shape':{cur=Object.assign(shapeItem(S.shape,cur._a,[x,y]),{id:cur.id,_a:cur._a});break;}
      case 'tape':cur.b=[x,y];break;
      case 'lasso':lasso.push([x,y]);break;
      case 'move':{
        if(!act.moved&&Math.hypot(x-act.sx,y-act.sy)<3/z)break;act.moved=true;if(act.lk)break;if(!act.pushed){pushUndo();act.pushed=true;}
        const bb=selBB();let rx=x-act.sx,ry=y-act.sy;
        // 스마트 정렬 가이드
        const w0=bb[2]-bb[0],h0=bb[3]-bb[1],nb=[bb[0]+(rx-act.applied[0]),bb[1]+(ry-act.applied[1])];nb.push(nb[0]+w0,nb[1]+h0);
        const tol=7/z;guides=[];let sx=0,sy=0,bx=tol,by=tol;
        const tx=[],ty=[];const pg=page();if(!pg.inf){tx.push(0,pg.w/2,pg.w);ty.push(0,pg.h/2,pg.h);}
        for(const o of act.others){tx.push(o[0],(o[0]+o[2])/2,o[2]);ty.push(o[1],(o[1]+o[3])/2,o[3]);}
        for(const mx of[nb[0],(nb[0]+nb[2])/2,nb[2]])for(const g of tx){const d=g-mx;if(Math.abs(d)<bx){bx=Math.abs(d);sx=d;guides=guides.filter(q=>q.x==null);guides.push({x:g});}}
        for(const my of[nb[1],(nb[1]+nb[3])/2,nb[3]])for(const g of ty){const d=g-my;if(Math.abs(d)<by){by=Math.abs(d);sy=d;guides=guides.filter(q=>q.y==null);guides.push({y:g});}}
        const want=[rx+sx,ry+sy],dx=want[0]-act.applied[0],dy=want[1]-act.applied[1];
        sel.forEach(it=>moveIt(it,dx,dy));act.applied=want;break;}
      case 'scale':{const bb=selBB();if(!bb)break;const den=bb[2]-act.ox;if(den<8)break;let f=clamp((x-act.ox)/den,.5,2);if(Math.abs(f-1)<.003)break;if(!act.pushed){pushUndo();act.pushed=true;}sel.forEach(it=>scaleIt(it,act.ox,act.oy,f));break;}
      case 'rotate':{const a=Math.atan2(y-act.cy,x-act.cx);let da=a-act.last;if(da>Math.PI)da-=2*Math.PI;if(da<-Math.PI)da+=2*Math.PI;if(!act.pushed){pushUndo();act.pushed=true;}sel.forEach(it=>rotIt(it,act.cx,act.cy,da));act.last=a;break;}
    }
  }
  redrawFast();positionSbar();
}
function onUp(e){
  touches.delete(e.pointerId);
  if(pinch){if(touches.size<2)pinch=null;positionSbar();if(typeof updateUI==='function')updateUI();return;}
  if(!act||e.pointerId!==act.id)return;
  clearTimeout(holdT);
  const a=act;act=null;guides=[];let dirty=false;
  if(a.type==='pan'){const dx=e.clientX-a.sx,dy=e.clientY-a.sy;if(canFlip()&&Date.now()-a.t0<700&&Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.6){const n=pi+(dx<0?1:-1);if(n>=0&&n<doc.pages.length)goPage(n);else toast(dx<0?'마지막 페이지예요':'첫 페이지예요');}return;}
  if(a.type==='draw'&&cur){
    if(!a.snapped&&S.pen!=='hi'&&isScribble(cur.p)){ // 낙서 지우기 제스처
      const pts=cur.p,del=items().filter(i=>selectable(i)&&!i.lk&&pts.some((q,k)=>k%2===0&&hit(i,q[0],q[1],6/cam.z)));
      if(del.length){pushUndo();const its=items();del.forEach(i=>its.splice(its.indexOf(i),1));cur=null;dirty=true;}
    }
    if(cur){pushUndo();items().push(cur);dirty=true;}
  }
  else if(a.type==='shape'&&cur){const b=bbox(cur);if(b[2]-b[0]>4||b[3]-b[1]>4){delete cur._a;pushUndo();items().push(cur);dirty=true;}}
  else if(a.type==='tape'&&cur){if(dist(cur.a,cur.b)>8){pushUndo();items().push(cur);dirty=true;}}
  else if(a.type==='tapetap'){if(Math.hypot(a.sx-a.map(e)[0],a.sy-a.map(e)[1])<6/cam.z){pushUndo();a.tp.open=!a.tp.open;dirty=true;}}
  else if(a.type==='lasso'){
    const pts=lasso;lasso=null;let len=0;for(let i=1;i<pts.length;i++)len+=dist(pts[i-1],pts[i]);
    if(len<8/cam.z){const[x,y]=pts[0],it=hitTop(x,y,6/cam.z);sel=it?[it]:[];}
    else{let test;if(S.lassoMode==='rect'){const A=pts[0],B=pts[pts.length-1],x0=Math.min(A[0],B[0]),x1=Math.max(A[0],B[0]),y0=Math.min(A[1],B[1]),y1=Math.max(A[1],B[1]);test=(cx,cy)=>cx>=x0&&cx<=x1&&cy>=y0&&cy<=y1;}else test=(cx,cy)=>inPoly(cx,cy,pts);
      sel=items().filter(i=>selectable(i)&&!i.lk&&(b=>test((b[0]+b[2])/2,(b[1]+b[3])/2))(bbox(i)));}
  }
  else if(a.type==='erase'){dirty=!!a.pushed;if(S.erBack&&prevTool!=='er'&&prevTool){const t=prevTool;setTool(t);}}
  else if(a.type==='move'){dirty=a.pushed;if(!a.moved&&sel.length===1&&sel[0].k==='tx'){const now=Date.now();if(now-(onUp.lt||0)<380){onUp.lt=0;openText(sel[0].x,sel[0].y,sel[0]);return;}onUp.lt=now;}}
  else if(a.type==='scale'||a.type==='rotate')dirty=a.pushed;
  else if(a.type==='handpan'&&!a.moved&&typeof handleTap==='function')handleTap(a.wx,a.wy);
  // 확대창 자동 이동
  if(a.type==='draw'&&a.isZ&&cur===null){}
  if(a.type==='draw'&&a.isZ){const zr=P.zw.cv.getBoundingClientRect();if(e.clientX-zr.left>zr.width*.86){P.zw.x+=P.zw.w*.6;}}
  cur=null;
  if(dirty)changed();else{redraw();if(typeof updateUI==='function')updateUI();}
  positionSbar();
}
function pickColor(e){
  const r=fg.getBoundingClientRect(),x=Math.round((e.clientX-r.left)*P.dpr),y=Math.round((e.clientY-r.top)*P.dpr);
  let d=fctx.getImageData(x,y,1,1).data;if(d[3]<30)d=bctx.getImageData(x,y,1,1).data;
  const h='#'+[d[0],d[1],d[2]].map(v=>v.toString(16).padStart(2,'0')).join('');
  if(S.pen==='hi'&&prevTool==='pen')S.hiColor=h;else S.penColor=h;saveSet();toast('색상 추출: '+h);setTool(prevTool==='eye'?'pen':prevTool);
}

/* ---------- 텍스트 입력 ---------- */
function openText(x,y,item){
  commitText();
  const fs=item?item.fs:S.textSize,col=item?item.c:S.penColor,b=item?item.b:S.bold,i=item?item.i:S.italic,al=item?(item.al||0):S.al;
  ta=document.createElement('textarea');ta.className='ti';
  const bx=item?item.x:x,by=item?item.y:y;
  ta.style.left=(bx*cam.z+cam.x)+'px';ta.style.top=(by*cam.z+cam.y)+'px';ta.style.fontSize=fs*cam.z+'px';ta.style.color=col;ta.style.fontFamily=FONT;
  ta.style.fontWeight=b?'700':'400';ta.style.fontStyle=i?'italic':'normal';ta.value=item?item.text:'';
  editing={item,x:bx,y:by,fs,c:col,b:!!b,i:!!i,al,pane:P};
  const fit_=()=>{const ls=ta.value.split('\n');mctx.font=`${i?'italic ':''}${b?'bold ':''}${fs}px ${FONT}`;const w=Math.max(90/cam.z,...ls.map(l=>mctx.measureText(l).width+14));ta.style.width=w*cam.z+'px';ta.style.height=Math.max(1,ls.length)*fs*1.3*cam.z+'px';};
  ta.oninput=fit_;ta.onkeydown=e=>{if(e.key==='Escape'){ta.value=item?item.text:'';ta.blur();}};ta.onblur=()=>commitText();
  P.vp.appendChild(ta);fit_();redraw();setTimeout(()=>{if(ta)ta.focus();},40);
}
function commitText(){
  if(!ta)return;const el=ta,e=editing;ta=null;editing=null;const t=el.value;el.remove();
  withPane(e.pane,()=>{
    if(e.item){pushUndo();if(t.trim())e.item.text=t;else{const k=items().indexOf(e.item);if(k>=0)items().splice(k,1);sel=[];}}
    else if(t.trim()){pushUndo();const it={id:uid(),k:'tx',x:e.x,y:e.y,c:e.c,fs:e.fs,b:e.b,i:e.i,al:e.al,text:t,ly:curLayer};items().push(it);sel=[it];}
    changed();
  });
}
function delSel(){if(!sel.length)return;pushUndo();const its=items();sel.forEach(s=>{const k=its.indexOf(s);if(k>=0)its.splice(k,1);});sel=[];changed();}
function setTool(t){
  commitText();if(t==='er'&&tool!=='er')prevTool=tool;else if(t==='eye'&&tool!=='eye')prevTool=tool;else if(t!=='er'&&t!=='eye')prevTool=t;
  tool=t;if(t!=='lasso'){sel=[];lasso=null;}
  if(typeof buildSub==='function'){buildSub();updateUI();positionSbar();}redraw();
}
