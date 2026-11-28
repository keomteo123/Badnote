/* =====================================================================
   Badnotes ui.js — 툴바 / 보관함 / 탭·분할 / 요소 / 링크 / 내보내기
   ===================================================================== */
const docMap={},unlocked=new Set();let tabs=[],libTab='docs',libFolder=null,popAnchor=null,uBtn=null,rBtn=null,navDirty=false;
const TOOLBTN={};

/* ---------- 공통 UI 헬퍼 ---------- */
function B(parent,html,cls,title,fn){const b=document.createElement('button');b.className='sb '+(cls||'');b.innerHTML=html;if(title)b.title=title;if(fn)b.onclick=fn;parent.appendChild(b);return b;}
function G(parent){const g=document.createElement('div');g.className='sg';parent.appendChild(g);return g;}
function popup(anchor,build){
  const el=$('pop');el.innerHTML='';build(el);el.hidden=false;popAnchor=anchor;
  const r=anchor.getBoundingClientRect();el.style.left='0px';el.style.top='0px';
  const w=el.offsetWidth,h=el.offsetHeight;let x=r.left,y=r.bottom+6;
  if(x+w>innerWidth-8)x=innerWidth-w-8;if(y+h>innerHeight-8)y=Math.max(8,r.top-h-6);
  el.style.left=Math.max(8,x)+'px';el.style.top=Math.max(8,y)+'px';
}
function menuItem(el,icon,label,fn,cls){const b=document.createElement('button');b.className='it '+(cls||'');b.innerHTML=(icon?ic(icon,20):'')+`<span>${esc(label)}</span>`;b.onclick=()=>{$('pop').hidden=true;fn();};el.appendChild(b);return b;}
function menuHead(el,t){const h=document.createElement('h4');h.textContent=t;el.appendChild(h);}
function hideMenus(){$('pop').hidden=true;}
document.addEventListener('pointerdown',e=>{const p=$('pop');if(!p.hidden&&!p.contains(e.target)&&!(popAnchor&&popAnchor.contains(e.target)))p.hidden=true;},true);
function modal(html){const m=$('modal');m.innerHTML=`<div class="mbox">${html}</div>`;m.hidden=false;return m.firstChild;}
function closeModal(){$('modal').hidden=true;}
$('modal').addEventListener('pointerdown',e=>{if(e.target===$('modal'))closeModal();});
function askText(title,value,ok,type){
  return new Promise(res=>{const b=modal(`<h3>${esc(title)}</h3><input type="${type||'text'}" id="qa"><div class="mrow"><button class="pill" id="qc">취소</button><button class="pill pri" id="qo">${ok||'확인'}</button></div>`);
    const i=b.querySelector('#qa');i.value=value||'';setTimeout(()=>i.focus(),50);
    b.querySelector('#qc').onclick=()=>{closeModal();res(null);};b.querySelector('#qo').onclick=()=>{closeModal();res(i.value);};
    i.onkeydown=e=>{if(e.key==='Enter'){closeModal();res(i.value);}};});
}
function sheet(title,build){const s=$('sheet');s.hidden=false;s.innerHTML=`<header><span>${esc(title)}</span><button class="sb" id="shx">${ic('close',20)}</button></header><div class="body"></div>`;$('shx').onclick=closeSheet;build(s.querySelector('.body'));}
function closeSheet(){$('sheet').hidden=true;}
async function hashPw(pw,salt){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+':'+pw));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');}catch(e){let h=0;const s=salt+pw;for(let i=0;i<s.length;i++)h=(h*131+s.charCodeAt(i))|0;return'x'+h;}}

/* ---------- 색 / 도구 상태 ---------- */
const curColor=()=>tool==='pen'&&S.pen==='hi'?S.hiColor:S.penColor;
function setColor(c){
  if(sel.length&&tool==='lasso'){pushUndo();sel.forEach(i=>{if(i.k!=='im')i.c=c;});changed();}
  if(tool==='tape')S.tapeColor=c;else if(tool==='pen'&&S.pen==='hi')S.hiColor=c;else S.penColor=c;
  saveSet();buildSub();
}
function colorGroup(s,list){
  const g=G(s);(list||COLORS).forEach(col=>{const b=document.createElement('button');b.className='sw'+(col.toLowerCase()===(tool==='tape'?S.tapeColor:curColor()).toLowerCase()?' on':'');b.style.background=col;b.onclick=()=>setColor(col);g.appendChild(b);});
  if(!list){const ci=document.createElement('input');ci.type='color';ci.value=curColor();ci.onchange=()=>setColor(ci.value);g.appendChild(ci);
    B(g,ic('eyedrop',20),'','스포이드(화면 색 추출)',()=>setTool('eye'));}
}
function slider(g,min,max,val,fn,label){
  const r=document.createElement('input');r.type='range';r.min=min;r.max=max;r.step=.5;r.value=val;const l=document.createElement('span');l.style.cssText='min-width:30px;text-align:center;font-size:12px;opacity:.8';l.textContent=Math.round(val*10)/10;
  r.oninput=()=>{l.textContent=Math.round(r.value*10)/10;fn(+r.value);};g.appendChild(r);g.appendChild(l);
}
function buildSub(){
  const s=$('sub');s.innerHTML='';
  if(!doc||doc.type==='tx'||$('ed').hidden){s.hidden=true;return;}s.hidden=false;
  let g=G(s);uBtn=B(g,ic('undo',22),'','실행 취소',undo);rBtn=B(g,ic('redo',22),'','다시 실행',redo);
  if(tool==='pen'){
    g=G(s);for(const k in PENS)B(g,ic(k,22),'pk'+(S.pen===k?' on':''),PENS[k].n,()=>{S.pen=k;saveSet();buildSub();updateUI();});
    g=G(s);const P0=PENS[S.pen];slider(g,P0.min,P0.max,S.sizes[S.pen],v=>{S.sizes[S.pen]=v;saveSet();});
    colorGroup(s);
    g=G(s);S.presets.forEach((pr,i)=>{const b=B(g,`<span style="color:${pr.c}">${ic(pr.pen,22)}</span>`,'','프리셋 (두 번 누르면 삭제)',()=>{S.pen=pr.pen;if(pr.pen==='hi')S.hiColor=pr.c;else S.penColor=pr.c;S.sizes[pr.pen]=pr.w;saveSet();buildSub();updateUI();});b.ondblclick=()=>{S.presets.splice(i,1);saveSet();buildSub();};});
    B(g,ic('plus',18),'','현재 펜 설정을 프리셋으로 저장',()=>{if(S.presets.length>=8)S.presets.shift();S.presets.push({pen:S.pen,c:curColor(),w:S.sizes[S.pen]});saveSet();buildSub();toast('프리셋 저장');});
    g=G(s);B(g,ic('snap',20),S.snapShape?'on':'','펜을 멈추면 도형 자동 변환',function(){S.snapShape=!S.snapShape;saveSet();this.classList.toggle('on',S.snapShape);toast(S.snapShape?'도형 자동 변환 켬 (그린 뒤 멈추고 기다리기)':'도형 자동 변환 끔');});
    if(S.pen==='hi')B(g,ic('line',20),S.straightHi?'on':'','직선 보정',function(){S.straightHi=!S.straightHi;saveSet();this.classList.toggle('on',S.straightHi);});
  }else if(tool==='er'){
    g=G(s);[['stroke','획 지우개'],['pixel','정밀 지우개'],['hi','형광펜만']].forEach(([m,l])=>B(g,l,'w'+(S.erMode===m?' on':''),l,()=>{S.erMode=m;saveSet();buildSub();}));
    g=G(s);slider(g,10,80,S.erSize,v=>{S.erSize=v;saveSet();});
    g=G(s);B(g,ic('undo',18)+'<span>지운 뒤 이전 도구</span>','w'+(S.erBack?' on':''),'',function(){S.erBack=!S.erBack;saveSet();this.classList.toggle('on',S.erBack);});
  }else if(tool==='shape'){
    g=G(s);['line','arrow','rect','ell','tri','diamond','pent','star'].forEach(k=>B(g,ic(k,22),S.shape===k?'on':'',k,()=>{S.shape=k;saveSet();buildSub();}));
    g=G(s);B(g,ic('fill',20),S.fill?'on':'','내부 채우기(반투명)',function(){S.fill=!S.fill;saveSet();this.classList.toggle('on',S.fill);});
    slider(g,1,14,S.shapeW,v=>{S.shapeW=v;saveSet();});
    colorGroup(s);
  }else if(tool==='text'){
    g=G(s);B(g,'A−','w','',()=>{S.textSize=Math.max(8,S.textSize-2);saveSet();buildSub();});const l=document.createElement('span');l.style.cssText='min-width:30px;text-align:center;font-weight:700';l.textContent=S.textSize;g.appendChild(l);B(g,'A＋','w','',()=>{S.textSize=Math.min(160,S.textSize+2);saveSet();buildSub();});
    B(g,'<b>B</b>',S.bold?'on':'','굵게',function(){S.bold=!S.bold;saveSet();this.classList.toggle('on',S.bold);});
    B(g,'<i>I</i>',S.italic?'on':'','기울임',function(){S.italic=!S.italic;saveSet();this.classList.toggle('on',S.italic);});
    ['alignl','alignc','alignr'].forEach((a,i)=>B(g,ic(a,20),(S.al||0)===i/2?'on':'','정렬',()=>{S.al=i/2;saveSet();buildSub();}));
    colorGroup(s);
    g=G(s);B(g,ic('mic',20),'','받아쓰기로 입력',()=>dictateIntoText());
  }else if(tool==='lasso'){
    g=G(s);B(g,ic('lasso',22),S.lassoMode==='free'?'on':'','자유 올가미',()=>{S.lassoMode='free';saveSet();buildSub();});B(g,ic('rectsel',22),S.lassoMode==='rect'?'on':'','사각형 선택',()=>{S.lassoMode='rect';saveSet();buildSub();});
    colorGroup(s);
  }else if(tool==='tape'){
    g=G(s);colorGroup(s,['#ffd54f','#ff8fab','#7fd1ff','#a5e887','#ffffff']);
    g=G(s);B(g,ic(S.review?'eye':'eyeoff',20)+'<span>복습 모드</span>','w'+(S.review?' on':''),'복습 모드: 아무 도구에서나 테이프를 눌러 가리기/보기',function(){S.review=!S.review;saveSet();buildSub();toast(S.review?'복습 모드: 테이프를 탭하면 가려진 내용이 보여요':'복습 모드 해제');});
  }else if(tool==='hand'){const l=document.createElement('span');l.style.cssText='font-size:13px;opacity:.7;padding:0 8px';l.textContent='끌어서 이동 · 링크/테이프/받아쓰기 표시를 탭';s.appendChild(l);}
  else if(tool==='eye'){const l=document.createElement('span');l.style.cssText='font-size:13px;opacity:.8;padding:0 8px';l.textContent='색을 뽑을 곳을 탭하세요';s.appendChild(l);}
  updateUI();
}

/* ---------- 상단 도구줄 ---------- */
function buildTools(){
  const t=$('tools');t.innerHTML='';
  const add=(id,icon,title,fn,label)=>{const b=document.createElement('button');b.className='tb';b.title=title;b.innerHTML=ic(icon,23)+(label?`<small>${label}</small>`:'');b.onclick=fn;t.appendChild(b);TOOLBTN[id]=b;return b;};
  const sep=()=>{const v=document.createElement('span');v.className='vsep';t.appendChild(v);};
  add('thumb','thumbs','페이지 목록',()=>{$('side').hidden=!$('side').hidden;TOOLBTN.thumb.classList.toggle('on',!$('side').hidden);buildThumbs();});
  sep();
  add('hand','hand','이동·링크',()=>setTool('hand'));add('lasso','lasso','올가미',()=>setTool('lasso'));add('pen','fountain','펜',()=>{if(tool!=='pen')setTool('pen');else popPens();});
  add('er','eraser','지우개',()=>setTool('er'));add('shape','shape','도형',()=>setTool('shape'));add('text','text','텍스트',()=>setTool('text'));
  add('tape','tape','테이프',()=>setTool('tape'));add('img','image','이미지',()=>$('fImg').click());add('elem','elem','요소·스티커',()=>popElements(TOOLBTN.elem));
  sep();
  add('zw','zoomwin','확대창',()=>toggleZw());add('layers','layers','레이어',()=>popLayers(TOOLBTN.layers));add('ai','ai','AI',()=>openAI());add('rec','mic','받아쓰기 기록',()=>toggleRec());add('srch','search','검색',()=>openSearch());
  const sp=document.createElement('span');sp.className='sp';t.appendChild(sp);
  add('finger','finger','손가락 필기 켜기/끄기',()=>{S.finger=!S.finger;saveSet();updateUI();toast(S.finger?'손가락으로도 필기':'손가락은 이동·확대·좌우 스와이프로 페이지 넘기기, 펜/마우스로 필기');});
  add('zout','minus','축소',()=>zoomBy(1/1.2));const zl=document.createElement('span');zl.id='zl';zl.onclick=()=>{fit();redraw();updateUI();};t.appendChild(zl);add('zin','plus','확대',()=>zoomBy(1.2));
  add('bm','bookmark','이 페이지 즐겨찾기',()=>{page().bm=!page().bm;toast(page().bm?'페이지를 즐겨찾기에 추가':'즐겨찾기 해제');changed();});
  add('addp','addpage','페이지 추가',()=>addPage());add('split','split','화면 분할',()=>toggleSplit());
  add('share','share','내보내기',()=>popExport(TOOLBTN.share));add('more','more','메뉴',()=>popMore(TOOLBTN.more));
}
function popPens(){popup(TOOLBTN.pen,el=>{menuHead(el,'펜 종류');for(const k in PENS)menuItem(el,k,PENS[k].n,()=>{S.pen=k;saveSet();buildSub();updateUI();},S.pen===k?'on':'');});}
function updateUI(){
  if(!doc||$('ed').hidden)return;
  const tx=doc.type==='tx';
  for(const k of['hand','lasso','er','shape','text','tape'])TOOLBTN[k].classList.toggle('on',tool===k&&!tx);
  TOOLBTN.pen.classList.toggle('on',tool==='pen'&&!tx);TOOLBTN.pen.innerHTML=ic(S.pen,23);
  TOOLBTN.finger.classList.toggle('on',S.finger);
  TOOLBTN.zw.classList.toggle('on',!!(P&&P.zw.on));
  TOOLBTN.bm.classList.toggle('on',!tx&&!!page().bm);
  if(uBtn){uBtn.disabled=!undoS.length;rBtn.disabled=!redoS.length;}
  const zl=$('zl');if(zl)zl.textContent=tx?'':Math.round(cam.z*100)+'%';
  for(const k of['hand','lasso','pen','er','shape','text','tape','img','elem','zw','layers','finger','zout','zin','bm','addp'])TOOLBTN[k].style.display=tx?'none':'';
  TOOLBTN.rec.classList.toggle('on',!!recState);
  for(const p of panes){if(!p.docId)continue;const d=docMap[p.docId];if(!d||d.type==='tx'){p.pl.textContent='';continue;}
    const cur_=p===P?pi:(p.s.pi||0);p.pl.textContent=`${cur_+1} / ${d.pages.length}`;
    p.back.hidden=!p.navStack.length;p.head.hidden=panes.length<2;p.head.firstChild.textContent=d.title;}
  document.querySelectorAll('.pnav').forEach((n,i)=>{const p=panes[i];if(p)n.style.display=(docMap[p.docId]&&docMap[p.docId].type==='tx')?'none':'';});
}

/* ---------- 선택 바 ---------- */
function positionSbar(){
  const b=$('sbar');
  if(!doc||!sel.length||$('ed').hidden||doc.type==='tx'||tool!=='lasso'){b.hidden=true;return;}
  const bb=selBB();if(!bb){b.hidden=true;return;}
  const isTx=sel.length===1&&sel[0].k==='tx',lk=selLocked();
  b.innerHTML='';
  const mk=(icon,title,fn,cls)=>{const x=document.createElement('button');x.className='sb '+(cls||'');x.title=title;x.innerHTML=typeof icon==='string'&&icon.startsWith('<')?icon:ic(icon,19);x.onclick=e=>{e.stopPropagation();fn(x);};b.appendChild(x);return x;};
  if(isTx&&!lk){
    const t=sel[0];mk('<b>A−</b>','작게',()=>{pushUndo();t.fs=Math.max(6,t.fs-2);S.textSize=t.fs;changed();});
    const n=document.createElement('span');n.className='num';n.textContent=Math.round(t.fs);b.appendChild(n);
    mk('<b>A＋</b>','크게',()=>{pushUndo();t.fs+=2;S.textSize=t.fs;changed();});
    mk('<b>B</b>','굵게',()=>{pushUndo();t.b=!t.b;changed();},t.b?'on':'');mk('<i>I</i>','기울임',()=>{pushUndo();t.i=!t.i;changed();},t.i?'on':'');
    mk(['alignl','alignc','alignr'][Math.round((t.al||0)*2)],'정렬',()=>{pushUndo();t.al=((t.al||0)+.5)%1.5;changed();});
    mk('text','텍스트 편집',()=>openText(t.x,t.y,t));
    const v=document.createElement('span');v.className='vsep';b.appendChild(v);
  }
  mk('copy','복제',()=>{pushUndo();const cl=sel.map(i=>{const c=JSON.parse(JSON.stringify(i));c.id=uid();moveIt(c,24,24);return c;});items().push(...cl);sel=cl;changed();});
  mk('link','링크',()=>askLink(sel[0]),sel.some(i=>i.link)?'on':'');
  mk(lk?'unlock':'lock',lk?'잠금 해제':'고정(잠금)',()=>{pushUndo();const to=!lk;sel.forEach(i=>i.lk=to);changed();toast(to?'개체를 고정했어요':'고정 해제');},lk?'on':'');
  mk('more','더 보기',x=>popSelMore(x));
  mk('trash','삭제',()=>delSel(),'red');
  b.hidden=false;
  const r=fg.getBoundingClientRect(),bw=b.offsetWidth,bh=b.offsetHeight;
  let left=r.left+cam.x+bb[0]*cam.z,top=r.top+cam.y+bb[1]*cam.z-bh-44;
  if(top<r.top+8)top=r.top+cam.y+bb[3]*cam.z+22;
  left=clamp(left,8,innerWidth-bw-8);top=clamp(top,r.top+4,innerHeight-bh-8);
  b.style.left=left+'px';b.style.top=top+'px';
}
function popSelMore(anchor){
  popup(anchor,el=>{
    menuItem(el,'copy','복사',()=>{clipboard=JSON.stringify(sel);toast('복사됨');});
    menuItem(el,'trash','잘라내기',()=>{clipboard=JSON.stringify(sel);delSel();});
    menuItem(el,'chevu','맨 앞으로',()=>{pushUndo();const its=items();sel.forEach(s=>{its.splice(its.indexOf(s),1);its.push(s);});changed();});
    menuItem(el,'chevd','맨 뒤로',()=>{pushUndo();const its=items();[...sel].reverse().forEach(s=>{its.splice(its.indexOf(s),1);its.unshift(s);});changed();});
    menuHead(el,'레이어로 이동');doc.layers.forEach((L,i)=>menuItem(el,'layers',L.n,()=>{pushUndo();sel.forEach(s=>s.ly=i);changed();}));
    menuHead(el,'변환');
    menuItem(el,'image','이미지로 변환(스크린샷)',()=>selToImage());
    menuItem(el,'elem','내 요소로 저장',()=>saveElement());
    menuItem(el,'ai','손글씨 → 텍스트(AI)',()=>convertSelToText());
    menuItem(el,'sparkle','스케치 → 다이어그램(AI)',()=>aiSketch());
  });
}
async function askLink(it){
  const b=modal(`<h3>링크 연결</h3><div class="seg"><button id="lp" class="on">${ic('page',20)}<span>페이지</span></button><button id="lu">${ic('link',20)}<span>웹 주소</span></button></div><div id="lbody"></div><div class="mrow"><button class="pill red" id="lx">링크 삭제</button><button class="pill" id="lc">취소</button><button class="pill pri" id="lo">연결</button></div>`);
  let kind=it.link?(it.link.t==='u'?'u':'p'):'p';
  const body=b.querySelector('#lbody');
  const draw=()=>{b.querySelector('#lp').classList.toggle('on',kind==='p');b.querySelector('#lu').classList.toggle('on',kind==='u');
    body.innerHTML=kind==='p'?`<label>이동할 페이지 번호 (1~${doc.pages.length})</label><input type="number" id="lv" min="1" max="${doc.pages.length}" value="${it.link&&it.link.t==='p'?it.link.n:1}">`:`<label>https:// 주소</label><input type="text" id="lv" value="${it.link&&it.link.t==='u'?esc(it.link.u):'https://'}">`;};
  draw();b.querySelector('#lp').onclick=()=>{kind='p';draw();};b.querySelector('#lu').onclick=()=>{kind='u';draw();};
  b.querySelector('#lc').onclick=closeModal;
  b.querySelector('#lx').onclick=()=>{pushUndo();sel.forEach(i=>delete i.link);closeModal();changed();};
  b.querySelector('#lo').onclick=()=>{const v=b.querySelector('#lv').value.trim();pushUndo();
    if(kind==='p')sel.forEach(i=>i.link={t:'p',n:clamp(parseInt(v)||1,1,doc.pages.length)});
    else{if(!/^https:\/\//i.test(v)){toast('https:// 로 시작하는 주소만 연결할 수 있어요');return;}sel.forEach(i=>i.link={t:'u',u:v});}
    closeModal();changed();toast('링크를 연결했어요 (손 도구로 탭하면 이동)');};
}
function followLink(l){
  if(l.t==='p'){P.navStack.push({pi,cam:{...cam}});goPage(l.n-1);updateUI();}
  else{const b=modal(`<h3>웹 링크</h3><p style="word-break:break-all"><a href="${esc(l.u)}" target="_blank" rel="noopener" style="color:#8ab4ff">${esc(l.u)}</a></p><div class="mrow"><button class="pill pri" id="lc">닫기</button></div>`);b.querySelector('#lc').onclick=closeModal;}
}
function handleTap(x,y){
  const r=6/cam.z,it=[...items()].reverse().find(i=>hit(i,x,y,r));if(!it)return;
  if(it.s==='tape'){pushUndo();it.open=!it.open;changed();return;}
  if(it.link){followLink(it.link);return;}
  if(it.rc){showTranscript(it);return;}
}
function showTranscript(it){
  const txt=typeof transcriptFor==='function'?transcriptFor(it.rc):'';
  document.querySelectorAll('.bubble').forEach(e=>e.remove());
  const bb=bbox(it),d=document.createElement('div');d.className='bubble';d.textContent=txt||'이 시점의 받아쓰기 기록이 없어요';
  d.style.left=clamp(cam.x+bb[0]*cam.z,8,P.vw-240)+'px';d.style.top=clamp(cam.y+bb[3]*cam.z+10,8,P.vh-100)+'px';P.vp.appendChild(d);setTimeout(()=>d.remove(),5000);d.onclick=()=>d.remove();
}

/* ---------- 레이어 / 요소 ---------- */
function popLayers(anchor){
  popup(anchor,el=>{
    menuHead(el,'레이어 (아래가 먼저 그려짐)');
    doc.layers.forEach((L,i)=>{const row=document.createElement('div');row.className='lyr'+(curLayer===i?' on':'');
      row.innerHTML=`<span>${esc(L.n)}</span>`;
      const mkb=(icon,fn,t)=>{const b=document.createElement('button');b.innerHTML=ic(icon,18);b.title=t;b.onclick=e=>{e.stopPropagation();fn();popLayers(anchor);};row.appendChild(b);};
      mkb(L.v?'eye':'eyeoff',()=>{L.v=!L.v;changed();},'보이기/숨기기');mkb(L.l?'lock':'unlock',()=>{L.l=!L.l;changed();},'잠금');
      row.onclick=()=>{curLayer=i;popLayers(anchor);toast(`새 필기는 '${L.n}' 레이어에 그려져요`);};
      row.ondblclick=async()=>{const n=await askText('레이어 이름',L.n);if(n){L.n=n.slice(0,12);changed();}};
      el.appendChild(row);});
    if(doc.layers.length<6)menuItem(el,'plus','레이어 추가',()=>{doc.layers.push({n:'레이어 '+(doc.layers.length+1),v:true,l:false});changed();});
    const h=document.createElement('div');h.style.cssText='font-size:12px;opacity:.55;padding:6px 10px';h.textContent='탭: 현재 레이어 선택 · 두 번 탭: 이름 변경';el.appendChild(h);
  });
}
function stickerCanvas(n,col,sz){const c=document.createElement('canvas');c.width=c.height=sz*2;const x=c.getContext('2d');x.scale(sz*2*.9,sz*2*.9);x.translate(.055,.055);(ST[n])(x,col);return c;}
async function popElements(anchor){
  const saved=(await DB.all()).filter(d=>d.type==='element');
  popup(anchor,el=>{
    menuHead(el,'스티커 · 스탬프');const g=document.createElement('div');g.className='egrid';
    ST_LIST.forEach(([n,col])=>{const b=document.createElement('button');b.appendChild(stickerCanvas(n,col,40));b.onclick=()=>{$('pop').hidden=true;placeItems([{id:uid(),k:'st',n,c:col,x:0,y:0,w:110,h:110,ly:curLayer}]);};g.appendChild(b);});el.appendChild(g);
    menuHead(el,'내 요소 (올가미 → 더 보기 → 내 요소로 저장)');
    if(!saved.length){const h=document.createElement('div');h.style.cssText='font-size:13px;opacity:.5;padding:6px 10px';h.textContent='저장된 요소가 없어요';el.appendChild(h);}
    const g2=document.createElement('div');g2.className='egrid';
    saved.forEach(d=>{const b=document.createElement('button');const p={inf:true,items:d.items};const rc=itemsRect(d.items),cv=renderCanvas(d,p,rc,160,true);b.appendChild(cv);b.onclick=()=>{$('pop').hidden=true;for(const k in d.assets)doc.assets[k]=d.assets[k];placeItems(JSON.parse(JSON.stringify(d.items)).map(i=>({...i,id:uid(),ly:curLayer})));};
      b.oncontextmenu=async e=>{e.preventDefault();await DB.del(d.id);popElements(anchor);};b.title='우클릭/길게 눌러 삭제';g2.appendChild(b);});el.appendChild(g2);
  });
}
function itemsRect(its){if(!its.length)return[0,0,100,100];let r=[1e9,1e9,-1e9,-1e9];for(const it of its){const b=bbox(it);r=[Math.min(r[0],b[0]),Math.min(r[1],b[1]),Math.max(r[2],b[2]),Math.max(r[3],b[3])];}return[r[0]-6,r[1]-6,r[2]+6,r[3]+6];}
function placeItems(its){ // 화면 중앙에 배치
  const rc=itemsRect(its),w=rc[2]-rc[0],h=rc[3]-rc[1],cx=(P.vw/2-cam.x)/cam.z,cy=(P.vh/2-cam.y)/cam.z;
  pushUndo();for(const it of its){moveIt(it,cx-w/2-rc[0],cy-h/2-rc[1]);}items().push(...its);sel=its;setTool('lasso');changed();
}
async function saveElement(){
  if(!sel.length)return;const its=JSON.parse(JSON.stringify(sel)),rc=itemsRect(its);its.forEach(i=>moveIt(i,-rc[0],-rc[1]));
  const assets={};its.forEach(i=>{if(i.k==='im'){const a=i.src||i.id;if(doc.assets[a])assets[a]=doc.assets[a];}});
  await DB.put({id:uid(),type:'element',title:'요소',items:its,assets,created:Date.now(),updated:Date.now()});toast('내 요소에 저장했어요');
}
function selToImage(){
  if(!sel.length)return;const rc=itemsRect(sel),cv=renderCanvas(doc,{inf:true,items:sel},rc,1600,true),aid=uid();doc.assets[aid]=cv.toDataURL('image/png');
  pushUndo();const its=items();sel.forEach(s=>its.splice(its.indexOf(s),1));const it={id:uid(),k:'im',src:aid,x:rc[0],y:rc[1],w:rc[2]-rc[0],h:rc[3]-rc[1],ly:curLayer};its.push(it);sel=[it];changed();toast('이미지로 변환했어요');
}
function insertImage(e){
  const f=e.target.files[0];e.target.value='';if(!f)return;
  const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{
    let w=im.naturalWidth,h=im.naturalHeight;const m=1500;if(Math.max(w,h)>m){const s=m/Math.max(w,h);w=Math.round(w*s);h=Math.round(h*s);}
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(im,0,0,w,h);
    const png=/png|gif|webp/.test(f.type),id=uid();doc.assets[id]=cv.toDataURL(png?'image/png':'image/jpeg',.88);
    const dw=Math.min(500,w);placeItems([{id:uid(),k:'im',src:id,x:0,y:0,w:dw,h:dw*h/w,ly:curLayer}]);
  };im.src=fr.result;};fr.readAsDataURL(f);
}
$('fImg').onchange=insertImage;
$('fTpl').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{
  const cv=document.createElement('canvas'),s=Math.min(1,1400/Math.max(im.naturalWidth,im.naturalHeight));cv.width=im.naturalWidth*s;cv.height=im.naturalHeight*s;cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);
  const id=uid();doc.assets[id]=cv.toDataURL('image/jpeg',.85);const p=page();p.bg=id;if(!p.inf){p.h=Math.round(p.w*cv.height/cv.width);}S.tpl=id;saveSet();
  S.tplData=null;changed();fit();redraw();toast('이 이미지를 템플릿으로 적용했어요 (새 페이지에도 사용됨)');};im.src=fr.result;};fr.readAsDataURL(f);};

/* ---------- 확대창 ---------- */
function initZwBar(p){
  const bar=p.zw.bar;bar.innerHTML='';
  const mk=(icon,fn,t)=>{const b=document.createElement('button');b.innerHTML=ic(icon,18);b.title=t;b.onclick=()=>{activate(p,true);fn();redraw();};bar.appendChild(b);};
  mk('chevl',()=>{P.zw.x-=P.zw.w*.6;},'왼쪽');mk('chevr',()=>{P.zw.x+=P.zw.w*.6;},'오른쪽');mk('chevu',()=>{P.zw.y-=P.zw.h*1.2;},'위 줄');mk('chevd',()=>{P.zw.y+=P.zw.h*1.2;P.zw.x=Math.max(0,P.zw.x-P.zw.w*.6);},'다음 줄');
  const sp=document.createElement('span');sp.textContent='확대창 — 여기에 쓰면 본문에 작게 써져요';bar.appendChild(sp);
  mk('plus',()=>{P.zw.w=Math.max(80,P.zw.w*.8);},'더 확대');mk('minus',()=>{P.zw.w=Math.min(900,P.zw.w*1.25);},'덜 확대');mk('close',()=>toggleZw(),'닫기');
}
function toggleZw(){
  const w=P.zw;w.on=!w.on;w.el.hidden=!w.on;
  if(w.on){w.w=Math.min(300,P.vw/cam.z/1.5);w.x=(P.vw/2-cam.x)/cam.z-w.w/2;w.y=(P.vh/2-cam.y)/cam.z;}
  redraw();updateUI();
}

/* ---------- 썸네일 ---------- */
let thT=0;
function refreshThumbs(){clearTimeout(thT);thT=setTimeout(buildThumbs,250);}
function pageRect(p,d){if(!p.inf)return[0,0,p.w,p.h];if(!p.items.length)return[0,0,800,600];const r=itemsRect(p.items);return[r[0]-40,r[1]-40,r[2]+40,r[3]+40];}
function buildThumbs(){
  const side=$('side');if(side.hidden||!doc||doc.type==='tx'){return;}
  const t=side;t.innerHTML='';
  doc.pages.forEach((p,i)=>{
    const d=document.createElement('div');d.className='th'+(i===pi?' on':'');
    const cv=renderCanvas(doc,p,pageRect(p,doc),220);d.appendChild(cv);
    const l=document.createElement('div');l.textContent=i+1;d.appendChild(l);
    if(p.bm){const u=document.createElement('i');u.innerHTML=ic('bookmark',16);d.appendChild(u);}
    d.onclick=()=>goPage(i);t.appendChild(d);
  });
}
function renderCanvas(d,p,rect,maxW,transparent){
  const w=Math.max(1,rect[2]-rect[0]),h=Math.max(1,rect[3]-rect[1]),k=Math.min(maxW/w,4),cv=document.createElement('canvas');
  cv.width=Math.max(1,Math.round(w*k));cv.height=Math.max(1,Math.round(h*k));const c=cv.getContext('2d');
  if(!transparent){c.fillStyle='#fff';c.fillRect(0,0,cv.width,cv.height);}
  c.setTransform(k,0,0,k,-rect[0]*k,-rect[1]*k);CD=d;try{if(!transparent)drawTemplate(c,p);drawItems(c,p,d);}finally{CD=null;}return cv;
}
function preload(d){return Promise.all(Object.keys(d.assets||{}).map(id=>new Promise(r=>{const e=imgCache[id];if(e&&e.complete&&e.naturalWidth)return r();const im=new Image();imgCache[id]=im;im.onload=im.onerror=()=>r();im.src=d.assets[id];})));}

/* ---------- 메뉴: 더보기 / 내보내기 ---------- */
let delArm=0;
function popMore(anchor){
  popup(anchor,el=>{
    if(doc.type==='tx'){menuItem(el,'ai','AI 글쓰기 도우미',()=>openAI());menuItem(el,'notebook','노트 이름·표지',()=>askNote(doc));menuItem(el,'lock',doc.lock?'잠금 해제':'노트 잠금',()=>setLock(doc));menuItem(el,'sync','지금 동기화',()=>cloudSyncNow());return;}
    menuHead(el,'페이지');
    menuItem(el,'copy','페이지 복제',()=>{const p=JSON.parse(JSON.stringify(page()));p.id=uid();doc.pages.splice(pi+1,0,p);undoS=[];redoS=[];changed();goPage(pi+1);});
    menuItem(el,'chevu','위로 이동',()=>{if(pi>0){const p=doc.pages.splice(pi,1)[0];doc.pages.splice(pi-1,0,p);undoS=[];redoS=[];changed();goPage(pi-1);}});
    menuItem(el,'chevd','아래로 이동',()=>{if(pi<doc.pages.length-1){const p=doc.pages.splice(pi,1)[0];doc.pages.splice(pi+1,0,p);undoS=[];redoS=[];changed();goPage(pi+1);}});
    if(!page().inf){
      const s=document.createElement('select');[['blank','백지'],['lines','줄노트'],['grid','모눈'],['dots','점노트'],['cornell','코넬 노트'],['planner','주간 플래너'],['month','월간 달력']].forEach(([v,l])=>{const o=document.createElement('option');o.value=v;o.textContent='양식: '+l;s.appendChild(o);});
      s.value=page().tpl;s.disabled=!!page().bg;s.onchange=()=>{page().tpl=s.value;changed();};el.appendChild(s);
      menuItem(el,'rotate','가로/세로 전환',()=>{const p=page();[p.w,p.h]=[p.h,p.w];changed();fit();redraw();});
      menuItem(el,'image','이미지를 템플릿으로 적용',()=>$('fTpl').click());
      if(page().bg)menuItem(el,'close','배경/템플릿 이미지 제거',()=>{page().bg=null;S.tpl=null;saveSet();changed();});
    }
    menuItem(el,'download','클립보드에서 붙여넣기',()=>{if(!clipboard){toast('복사한 개체가 없어요');return;}placeItems(JSON.parse(clipboard).map(i=>({...i,id:uid(),ly:curLayer})));});
    menuItem(el,'trash','페이지 삭제',()=>{if(doc.pages.length<2){toast('마지막 페이지는 삭제할 수 없어요');return;}
      if(Date.now()-delArm<4000){doc.pages.splice(pi,1);undoS=[];redoS=[];delArm=0;changed();goPage(Math.min(pi,doc.pages.length-1));}else{delArm=Date.now();toast('한 번 더 누르면 삭제돼요');}},'red');
    menuHead(el,'노트');
    menuItem(el,'notebook','노트 이름·표지',()=>askNote(doc));
    menuItem(el,'lock',doc.lock?'잠금 해제':'노트 잠금(암호)',()=>setLock(doc));
    menuItem(el,'search','필기 인식 인덱싱(검색용, AI)',()=>indexDocOCR(doc));
    menuItem(el,'mic','받아쓰기 기록 보기',()=>showRecs());
    menuItem(el,'users','공동 작업(실시간)',()=>openCollab());
    menuItem(el,'sync','지금 동기화',()=>cloudSyncNow());
  });
}
function popExport(anchor){
  popup(anchor,el=>{
    menuHead(el,'내보내기');
    if(doc.type!=='tx'){menuItem(el,'image','현재 페이지 PNG',()=>exportPng());menuItem(el,'doc','전체 PDF',()=>exportPdf());}
    else menuItem(el,'doc','텍스트 문서 HTML',()=>exportTxHtml());
    menuItem(el,'download','백업 파일(.json)',()=>exportBackup(doc));
  });
}
async function saveFile(name,blob){
  let dl=null;try{if(window.claude&&window.claude.use)dl=await window.claude.use('downloads');}catch(e){}
  if(!dl){ // 아티팩트 밖(GitHub Pages·홈 화면 앱): 공유 시트 → 일반 다운로드 순서로 시도
    try{const file=new File([blob],name,{type:blob.type||'application/octet-stream'});
      if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:name});return true;}}
    catch(e){if(e&&e.name==='AbortError')return false;}
    try{const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);return true;}
    catch(e){toast('파일 저장에 실패했어요');return false;}
  }
  try{await dl.save({filename:name,data:blob});return true;}catch(e){toast('저장이 취소되었거나 실패했어요');return false;}
}
const safeName=s=>(s||'노트').replace(/[\\/:*?"<>|]/g,'_').slice(0,40);
async function exportPng(){
  await preload(doc);const p=page(),cv=renderCanvas(doc,p,pageRect(p,doc),1800);
  cv.toBlob(async b=>{if(await saveFile(`${safeName(doc.title)}_${pi+1}.png`,b))toast('PNG를 저장했어요');},'image/png');
}
async function exportPdf(){
  toast('PDF 만드는 중…',8000);await preload(doc);const pgs=[];
  for(const p of doc.pages){const cv=renderCanvas(doc,p,pageRect(p,doc),1240),b=await new Promise(r=>cv.toBlob(r,'image/jpeg',.88));pgs.push({jpg:new Uint8Array(await b.arrayBuffer()),w:cv.width,h:cv.height});}
  const blob=makePdf(pgs);if(await saveFile(safeName(doc.title)+'.pdf',blob))toast('PDF를 저장했어요');
}
function makePdf(pgs){
  const parts=[],off=[];let len=0;const enc=new TextEncoder();
  const put=u=>{parts.push(u);len+=u.length;},str=s=>put(enc.encode(s)),begin=n=>{off[n]=len;str(`${n} 0 obj\n`);};
  str('%PDF-1.4\n');
  begin(1);str('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  begin(2);str(`<< /Type /Pages /Count ${pgs.length} /Kids [${pgs.map((_,i)=>`${3+i*3} 0 R`).join(' ')}] >>\nendobj\n`);
  pgs.forEach((p,i)=>{const b=3+i*3,pw=595,ph=Math.round(pw*p.h/p.w*100)/100;
    begin(b);str(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 ${b+2} 0 R >> >> /Contents ${b+1} 0 R >>\nendobj\n`);
    const cs=`q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;begin(b+1);str(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream\nendobj\n`);
    begin(b+2);str(`<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpg.length} >>\nstream\n`);put(p.jpg);str('\nendstream\nendobj\n');});
  const n=3+pgs.length*3,xr=len;str(`xref\n0 ${n}\n0000000000 65535 f \n`);
  for(let i=1;i<n;i++)str(String(off[i]).padStart(10,'0')+' 00000 n \n');
  str(`trailer\n<< /Size ${n} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`);
  return new Blob(parts,{type:'application/pdf'});
}
async function exportBackup(d){
  const blob=new Blob([JSON.stringify(d)],{type:'application/json'});if(await saveFile(safeName(d.title)+'.badnotes.json',blob))toast('백업 파일을 저장했어요');
}
async function exportAll(){
  const all=(await DB.all()).filter(d=>d.type!=='element').map(d=>docMap[d.id]||d);
  if(!all.length){toast('백업할 노트가 없어요');return false;}
  toast('전체 백업 만드는 중…',3000);
  const day=new Date().toISOString().slice(0,10),blob=new Blob([JSON.stringify({badnote:2,docs:all})],{type:'application/json'});
  if(await saveFile('Badnotes-전체백업-'+day+'.json',blob)){S.lastBackup=Date.now();saveSet();toast('전체 백업을 저장했어요 ('+all.length+'개)');return true;}
  return false;
}
$('fBak').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const j=JSON.parse(await f.text());let n=0;
    if(j&&Array.isArray(j.docs)){ // 전체 백업: 같은 노트는 더 최근 것만 남김
      const have=await DB.all();
      for(const d of j.docs){if(!d||!d.id||!d.pages&&d.type!=='tx'&&d.type!=='folder')continue;const ex=have.find(x=>x.id===d.id);if(ex&&(ex.updated||0)>=(d.updated||0))continue;ensureDoc(d);await DB.put(d);if(docMap[d.id])Object.assign(docMap[d.id],d);n++;}
      toast(n+'개 노트를 복원했어요');}
    else{const d=j;if(!d||!d.pages||!d.id)throw 0;const ex=(await DB.all()).find(x=>x.id===d.id);if(ex)d.id=uid();d.parent=libFolder;d.updated=Date.now();ensureDoc(d);await DB.put(d);toast('백업을 불러왔어요');}
    renderLib();}
  catch(err){toast('올바른 백업 파일이 아니에요',3000);}
};
// 주 1회 백업 알림
async function backupNudge(){
  try{const docs=(await DB.all()).filter(d=>d.type!=='element'&&(d.type==='tx'?d.html:d.pages&&d.pages.some(p=>p.items.length||p.bg)));
    if(!docs.length)return;
    if(!S.lastBackup){S.lastBackup=Date.now();saveSet();return;}
    if(Date.now()-S.lastBackup<7*864e5)return;
    const b=modal('<h3>백업할 시간이에요</h3><p style="opacity:.75;line-height:1.6;font-size:14px;margin:6px 0 14px">노트는 이 브라우저 안에만 저장돼요. 일주일에 한 번 전체 백업을 파일 앱에 저장해 두면 안전해요.</p><div style="display:flex;gap:8px;justify-content:flex-end"><button class="pill" id="bl">나중에</button><button class="pill pri" id="bn">지금 백업</button></div>');
    b.querySelector('#bl').onclick=()=>{S.lastBackup=Date.now()-5*864e5;saveSet();closeModal();};
    b.querySelector('#bn').onclick=async()=>{closeModal();await exportAll();};
  }catch(e){}
}

/* ---------- 노트 열기 / 탭 / 분할 ---------- */
async function openDoc(d){
  if(d.lock&&!unlocked.has(d.id)){
    const pw=await askText('암호를 입력하세요',"",'열기','password');if(pw==null)return;
    if(await hashPw(pw,d.lock.salt)!==d.lock.hash){toast('암호가 맞지 않아요');return;}unlocked.add(d.id);
  }
  $('lib').hidden=true;$('ed').hidden=false;
  if(!panes.length){newPane();buildTools();}
  const target=P&&panes.includes(P)?P:panes[0];
  if(target.docId&&docMap[target.docId]){withPane(target,()=>{commitText();stashDocUI();});await DB.put(docMap[target.docId]);}
  docMap[d.id]=d;if(!tabs.includes(d.id))tabs.push(d.id);
  loadDocInPane(target,d);activate(target,false);
  renderTabs();buildSub();updateUI();buildThumbs();positionSbar();
}
function onPaneActivated(){renderTabs();buildSub();updateUI();buildThumbs();positionSbar();}
function onPaneDocLoaded(p){updateUI();}
function renderTabs(){
  const t=$('tabs');t.innerHTML='';
  const h=document.createElement('button');h.className='tbtn';h.innerHTML=ic('home',22);h.onclick=showLib;t.appendChild(h);
  tabs.forEach(id=>{const d=docMap[id];if(!d)return;const el=document.createElement('div');el.className='tab'+(doc&&id===doc.id?' on':'');
    el.innerHTML=`<span></span><b>${ic('close',14)}</b>`;el.firstChild.textContent=d.title;
    el.onclick=()=>{if(!doc||id!==doc.id)openDoc(d);};el.lastChild.onclick=ev=>{ev.stopPropagation();closeTab(id);};t.appendChild(el);});
}
async function closeTab(id){
  const d=docMap[id];if(!d)return;
  for(const p of panes)if(p.docId===id)withPane(p,()=>{commitText();});
  await DB.put(d);tabs=tabs.filter(x=>x!==id);
  const holders=panes.filter(p=>p.docId===id);
  for(const p of holders){
    const alt=tabs.map(x=>docMap[x]).find(x=>x&&!panes.some(q=>q!==p&&q.docId===x.id))||tabs.map(x=>docMap[x])[0];
    if(alt){activate(p);loadDocInPane(p,alt);}else if(panes.length>1){removePane(p);}else{p.docId=null;}
  }
  if(!tabs.length)return showLib();
  renderTabs();buildSub();updateUI();buildThumbs();
}
function removePane(p){const i=panes.indexOf(p);if(i<0)return;if(P===p){activate(panes[i===0?1:0]);}p.el.remove();panes.splice(i,1);panes.forEach(q=>q.el.classList.toggle('act',false));updateUI();setTimeout(()=>panes.forEach(resizePane),50);}
function toggleSplit(){
  if(panes.length>1){removePane(panes[1]===P?panes[1]:panes[1]);activate(panes[0],true);return;}
  const p=newPane(),others=tabs.map(x=>docMap[x]).filter(x=>x&&x.id!==doc.id),d=others[0]||doc;
  const prev=P;loadDocInPane(p,d);if(!tabs.includes(d.id))tabs.push(d.id);activate(prev);
  panes[0].el.querySelector('.pclose').onclick=()=>removePane(panes[0]);p.el.querySelector('.pclose').onclick=()=>removePane(p);
  panes.forEach(q=>q.el.addEventListener('pointerdown',()=>activate(q,true),true));
  setTimeout(()=>{panes.forEach(resizePane);panes.forEach(q=>withPane(q,()=>{if(doc&&doc.type!=='tx'){fit();redraw();}}));updateUI();},60);
  toast(others.length?'두 번째 화면에 다른 탭을 열었어요 (탭을 눌러 바꿀 수 있어요)':'같은 노트를 나란히 열었어요');
}
async function showLib(){
  for(const p of panes)if(p.docId)withPane(p,()=>{commitText();stashDocUI();});
  for(const id of tabs)if(docMap[id])await DB.put(docMap[id]);
  $('sbar').hidden=true;$('pop').hidden=true;closeSheet();$('ed').hidden=true;$('lib').hidden=false;renderLib();
}
document.addEventListener('keydown',e=>{
  if($('ed').hidden||ta||['INPUT','TEXTAREA'].includes(e.target.tagName)||e.target.isContentEditable)return;
  const k=e.key.toLowerCase(),m=e.ctrlKey||e.metaKey;
  if(m&&k==='z'){e.preventDefault();e.shiftKey?redo():undo();}else if(m&&k==='y'){e.preventDefault();redo();}
  else if(m&&k==='c'&&sel.length){clipboard=JSON.stringify(sel);toast('복사됨');}
  else if(m&&k==='x'&&sel.length){clipboard=JSON.stringify(sel);delSel();}
  else if(m&&k==='v'&&clipboard){placeItems(JSON.parse(clipboard).map(i=>({...i,id:uid(),ly:curLayer})));}
  else if(e.key==='Delete'||e.key==='Backspace'){if(sel.length){e.preventDefault();delSel();}}
  else if(e.key==='Escape'){sel=[];redraw();positionSbar();}
  else if(e.key==='PageDown')goPage(pi+1);else if(e.key==='PageUp')goPage(pi-1);
});
// 복습 모드: 어느 도구에서나 테이프 탭
document.addEventListener('pointerdown',e=>{
  if(!S.review||!doc||$('ed').hidden||e.target!==fg)return;const[x,y]=ptMain(e),it=[...items()].reverse().find(i=>i.s==='tape'&&hit(i,x,y,2));
  if(it){it.open=!it.open;redraw();e.stopPropagation();}
},true);

/* ---------- 노트 정보 / 잠금 / 폴더 ---------- */
function askNote(d){
  const isF=d.type==='folder';let cv=d.cover||d.color||0;
  const b=modal(`<h3>${isF?'폴더':'노트'} 이름·${isF?'색':'표지'}</h3><input type="text" id="mt" maxlength="60"><div class="covs"></div><div class="mrow"><button class="pill" id="mc">취소</button><button class="pill pri" id="mo">저장</button></div>`);
  b.querySelector('#mt').value=d.title;const cs=b.querySelector('.covs');
  COVERS.forEach((_,i)=>{const x=document.createElement('b');x.style.background=grad(i);if(i===cv)x.classList.add('on');x.onclick=()=>{cv=i;[...cs.children].forEach(y=>y.classList.remove('on'));x.classList.add('on');};cs.appendChild(x);});
  b.querySelector('#mc').onclick=closeModal;
  b.querySelector('#mo').onclick=async()=>{d.title=b.querySelector('#mt').value.trim()||'제목 없는 노트';if(isF)d.color=cv;else d.cover=cv;d.updated=Date.now();await DB.put(d);closeModal();renderTabs();if($('lib').hidden)changed();else renderLib();};
}
async function setLock(d){
  if(d.lock){const pw=await askText('현재 암호를 입력하세요','','잠금 해제','password');if(pw==null)return;if(await hashPw(pw,d.lock.salt)!==d.lock.hash){toast('암호가 맞지 않아요');return;}d.lock=null;await DB.put(d);toast('잠금을 해제했어요');if($('lib').hidden)updateUI();else renderLib();return;}
  const pw=await askText('새 암호 (4자 이상)','','잠금','password');if(!pw)return;if(pw.length<4){toast('4자 이상으로 입력해 주세요');return;}
  const salt=uid();d.lock={salt,hash:await hashPw(pw,salt)};unlocked.add(d.id);await DB.put(d);toast('이 노트는 열 때 암호가 필요해요 (내용 암호화가 아닌 화면 잠금이에요)',3200);if(!$('lib').hidden)renderLib();
}
async function moveToFolder(d){
  const all=await DB.all(),fs=all.filter(x=>x.type==='folder'&&x.id!==d.id);
  const depth=f=>{let n=0,c=f;while(c&&c.parent){c=fs.find(x=>x.id===c.parent);n++;if(n>8)break;}return n;};
  const isDesc=f=>{let c=f;for(let i=0;i<9&&c;i++){if(c.parent===d.id)return true;c=fs.find(x=>x.id===c.parent);}return false;};
  const b=modal(`<h3>폴더로 이동</h3><div id="fl"></div><div class="mrow"><button class="pill" id="mc">취소</button></div>`);
  const fl=b.querySelector('#fl');
  const mk=(label,id,pad)=>{const x=document.createElement('button');x.className='pill';x.style.cssText=`display:flex;width:100%;margin-bottom:6px;padding-left:${14+pad*18}px`;x.innerHTML=ic('folder',18)+`<span>${esc(label)}</span>`;x.onclick=async()=>{d.parent=id;d.updated=Date.now();await DB.put(d);closeModal();renderLib();};fl.appendChild(x);};
  mk('최상위 (문서)',null,0);fs.filter(f=>d.type!=='folder'||!isDesc(f)).sort((a,b)=>a.title.localeCompare(b.title)).forEach(f=>mk(f.title,f.id,depth(f)+1));
  b.querySelector('#mc').onclick=closeModal;
}

/* ---------- 검색 ---------- */
function textOfDoc(d){
  const parts=[d.title];if(d.type==='tx'&&d.html){const t=document.createElement('div');t.innerHTML=d.html;parts.push(t.textContent);}
  return parts.join(' ');
}
async function searchAll(q){
  q=q.trim().toLowerCase();if(!q)return[];const out=[],all=(await DB.all()).map(d=>docMap[d.id]||d);
  for(const d of all){if(d.type==='folder'||d.type==='element')continue;
    if(d.title.toLowerCase().includes(q))out.push({d,pi:0,snip:'제목'});
    if(d.type==='tx'){const t=textOfDoc(d),i=t.toLowerCase().indexOf(q);if(i>=0)out.push({d,pi:0,snip:'…'+t.slice(Math.max(0,i-20),i+40)+'…'});}
    (d.pages||[]).forEach((p,i)=>{
      for(const it of p.items||[])if(it.k==='tx'&&it.text.toLowerCase().includes(q)){out.push({d,pi:i,snip:it.text.slice(0,60)});break;}
      if(p.ocr&&p.ocr.toLowerCase().includes(q)){const k=p.ocr.toLowerCase().indexOf(q);out.push({d,pi:i,snip:'✎ '+p.ocr.slice(Math.max(0,k-20),k+40)});}
    });}
  return out;
}
function openSearch(){
  sheet('검색',body=>{
    body.innerHTML=`<input type="text" id="sq" placeholder="제목·타이핑 글·인식된 손글씨 검색" style="width:100%;padding:11px 12px;border-radius:12px;border:1px solid var(--ln);background:#13161a;margin-bottom:10px;outline:none;-webkit-user-select:text;user-select:text"><div id="sr"></div><p style="font-size:12px;opacity:.55">손글씨는 ‘메뉴 → 필기 인식 인덱싱(AI)’을 실행한 페이지부터 검색돼요.</p>`;
    const i=body.querySelector('#sq'),r=body.querySelector('#sr');let tm=0;
    i.oninput=()=>{clearTimeout(tm);tm=setTimeout(async()=>{const res=await searchAll(i.value);r.innerHTML='';res.slice(0,40).forEach(h=>{const d=document.createElement('div');d.className='res';d.innerHTML=`<b></b><small></small>`;d.firstChild.textContent=h.d.title+' · '+(h.pi+1)+'쪽';d.lastChild.textContent=h.snip;d.onclick=async()=>{uiState[h.d.id]=Object.assign(uiState[h.d.id]||{},{pi:h.pi,cam:null});await openDoc(h.d);closeSheet();};r.appendChild(d);});if(!res.length&&i.value)r.textContent='결과가 없어요';},250);};
    setTimeout(()=>i.focus(),50);
  });
}

/* ---------- 보관함 ---------- */
async function renderLib(){
  const all=(await DB.all()).map(d=>docMap[d.id]||d).filter(d=>d.type!=='element');
  const folders=all.filter(d=>d.type==='folder'),docs=all.filter(d=>d.type!=='folder');
  const q=$('lq')?$('lq').value.trim().toLowerCase():'';
  $('nDocs').innerHTML=ic('folder',22)+'<span>문서</span>';$('nFav').innerHTML=ic('bookmark',22)+'<span>즐겨찾기</span><small id="favN"></small>';
  $('nDocs').classList.toggle('on',libTab==='docs');$('nFav').classList.toggle('on',libTab==='fav');
  const bmN=docs.reduce((n,d)=>n+(d.pages||[]).filter(p=>p.bm).length,0)+docs.filter(d=>d.fav).length;$('favN').textContent=bmN||'';
  $('ltitle').textContent=libTab==='docs'?(libFolder?(folders.find(f=>f.id===libFolder)||{title:'문서'}).title:'문서'):'즐겨찾기';
  // 경로
  const cr=$('crumbs');cr.innerHTML='';
  if(libTab==='docs'&&libFolder){const path=[];let c=folders.find(f=>f.id===libFolder);while(c){path.unshift(c);c=folders.find(f=>f.id===c.parent);}
    const root=document.createElement('button');root.textContent='문서';root.onclick=()=>{libFolder=null;renderLib();};cr.appendChild(root);
    path.forEach(f=>{cr.appendChild(document.createTextNode(' › '));const b=document.createElement('button');b.textContent=f.title;b.onclick=()=>{libFolder=f.id;renderLib();};cr.appendChild(b);});}
  const g=$('lgrid');g.innerHTML='';let n=0;
  const searching=!!q;let hits={};
  if(searching){(await searchAll(q)).forEach(h=>{(hits[h.d.id]=hits[h.d.id]||[]).push(h);});}
  let fl=libTab==='docs'&&!searching?folders.filter(f=>(f.parent||null)===libFolder):[];
  let dl=docs.filter(d=>searching?hits[d.id]:libTab==='fav'?d.fav:(d.parent||null)===libFolder);
  if(searching)fl=folders.filter(f=>f.title.toLowerCase().includes(q));
  dl.sort((a,b)=>b.updated-a.updated);
  fl.forEach(f=>{n++;const c=document.createElement('div');c.className='card';
    c.innerHTML=`<div class="fold" style="background:${grad(f.color||0)}">${ic('folder',64)}</div><button class="dots">${ic('more',18)}</button><div class="cm"><div></div></div>`;c.querySelector('.cm div').textContent=f.title;
    c.querySelector('.fold').onclick=()=>{libFolder=f.id;libTab='docs';$('lq').value='';renderLib();};
    c.querySelector('.dots').onclick=ev=>popup(ev.currentTarget,el=>{menuItem(el,'notebook','이름·색 변경',()=>askNote(f));menuItem(el,'folder','다른 폴더로 이동',()=>moveToFolder(f));
      menuItem(el,'trash','폴더 삭제(안의 노트는 상위로)',async()=>{for(const d of all)if(d.parent===f.id){d.parent=f.parent||null;await DB.put(d);}await DB.del(f.id);renderLib();},'red');});
    g.appendChild(c);});
  dl.forEach(d=>{n++;const c=document.createElement('div');c.className='card';
    const ty=d.type==='wb'?'board':d.type==='tx'?'doc':'notebook';
    c.innerHTML=`<div class="cover ${d.type==='wb'?'wb':''}" style="background-color:${COVERS[d.cover%COVERS.length][0]};background-image:${d.type==='wb'?'':grad(d.cover)}"></div><div class="badge">${ic(ty,14)}${d.lock?ic('lock',13):''}</div><button class="star">${ic('star',17)}</button><button class="dots">${ic('more',18)}</button><div class="cm"><div></div><small>${d.pages.length}쪽 · ${fmtDate(d.updated)}</small></div>`;
    c.querySelector('.cover').textContent=d.title;c.querySelector('.cm div').textContent=d.title;
    const st=c.querySelector('.star');st.style.color=d.fav?'#ffd43b':'#fff';if(d.fav)st.querySelector('path').setAttribute('fill','#ffd43b');
    if(searching&&hits[d.id]){const h=document.createElement('div');h.className='hit';h.textContent=hits[d.id][0].snip;c.querySelector('.cm').appendChild(h);}
    c.querySelector('.cover').onclick=()=>{if(searching&&hits[d.id])uiState[d.id]=Object.assign(uiState[d.id]||{},{pi:hits[d.id][0].pi,cam:null});openDoc(d);};
    st.onclick=async()=>{d.fav=!d.fav;await DB.put(d);renderLib();};
    c.querySelector('.dots').onclick=ev=>popup(ev.currentTarget,el=>{
      menuItem(el,'notebook','이름·표지 변경',()=>askNote(d));menuItem(el,'folder','폴더로 이동',()=>moveToFolder(d));
      menuItem(el,'copy','복제',async()=>{const cp=JSON.parse(JSON.stringify(d));cp.id=uid();cp.title=d.title+' 복사';cp.created=cp.updated=Date.now();cp.fav=false;await DB.put(cp);renderLib();});
      menuItem(el,'lock',d.lock?'암호 해제':'암호 잠금',()=>setLock(d));
      menuItem(el,'download','백업 파일로 저장',()=>exportBackup(d));
      menuItem(el,'trash','삭제',async()=>{tabs=tabs.filter(x=>x!==d.id);delete docMap[d.id];await DB.del(d.id);if(typeof cloudDelete==='function')cloudDelete(d);renderLib();},'red');});
    g.appendChild(c);});
  if(libTab==='fav'&&!searching){ // 즐겨찾기한 페이지
    for(const d of docs)(d.pages||[]).forEach((p,i)=>{if(!p.bm)return;n++;const c=document.createElement('div');c.className='card pgcard';
      const cv=renderCanvas(d,p,pageRect(p,d),300);c.appendChild(cv);const m=document.createElement('div');m.className='cm';m.innerHTML='<div></div><small></small>';m.firstChild.textContent=d.title;m.lastChild.textContent=(i+1)+'쪽';c.appendChild(m);
      cv.onclick=()=>{uiState[d.id]=Object.assign(uiState[d.id]||{},{pi:i,cam:null});openDoc(d);};g.appendChild(c);});
  }
  const em=$('lempty');em.hidden=n>0;
  if(!n){em.innerHTML=libTab==='fav'
    ?`<svg width="150" height="120" viewBox="0 0 150 120" fill="none" stroke="#e8d9a0" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M22 96h106l-8-60H34z" fill="#4b1f3f"/><path d="M34 36l6-14h30l8 10h30"/><path d="M62 70q13 12 26 0"/><circle cx="64" cy="55" r="2.5" fill="#e8d9a0"/><circle cx="86" cy="55" r="2.5" fill="#e8d9a0"/><path d="M104 20l3 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#e5603b" stroke="#e5603b"/></svg><h3>즐겨찾기로 빠르게 찾아보세요</h3><p>노트 카드의 별을 누르거나, 편집 중에 책갈피 버튼으로 페이지를 즐겨찾기하세요.</p>`
    :`<h3>${searching?'검색 결과가 없어요':'아직 아무것도 없어요'}</h3><p>${searching?'':'오른쪽 위 ‘새로 만들기’로 시작하세요.'}</p>`;}
}
function buildLibHead(){
  const h=$('lhead');h.innerHTML='';
  const c=document.createElement('button');c.className='circ';c.innerHTML=ic('thumbs',20);c.onclick=()=>$('lside').classList.toggle('hide');h.appendChild(c);
  const sp=document.createElement('span');sp.style.flex='1';h.appendChild(sp);
  const q=document.createElement('input');q.id='lq';q.placeholder='검색 (제목·글·인식된 손글씨)';q.oninput=()=>{clearTimeout(q.t);q.t=setTimeout(renderLib,250);};h.appendChild(q);
  const nw=document.createElement('button');nw.className='pill pri';nw.innerHTML=ic('plus',18)+'새로 만들기';nw.onclick=()=>popup(nw,el=>{
    menuItem(el,'notebook','노트 · 화이트보드 · 문서 · 플래너',()=>askNew());menuItem(el,'folderplus','새 폴더',async()=>{const n=await askText('폴더 이름','새 폴더','만들기');if(n){await DB.put({id:uid(),type:'folder',title:n,color:Math.floor(Math.random()*COVERS.length),parent:libFolder,created:Date.now(),updated:Date.now()});renderLib();}});
    menuItem(el,'doc','PDF 가져오기(문제집·교재)',()=>$('fPdf').click());menuItem(el,'upload','전체 백업 저장',()=>exportAll());menuItem(el,'upload','백업 파일 불러오기',()=>$('fBak').click());});h.appendChild(nw);
}
function askNew(){
  let type='nb',cv=0,land=false;
  const b=modal(`<h3>새로 만들기</h3><div class="seg" id="mtype"></div><label>제목</label><input type="text" id="mt" maxlength="60"><label id="cl">표지</label><div class="covs"></div><div id="mopt"><label>방향</label><div class="seg" id="mor"><button class="on" data-v="0">세로</button><button data-v="1">가로</button></div><label>속지</label><select id="mtp"><option value="blank">백지</option><option value="lines">줄노트</option><option value="grid">모눈</option><option value="dots">점노트</option><option value="cornell">코넬 노트</option><option value="planner">주간 플래너</option></select></div><div class="mrow"><button class="pill" id="mc">취소</button><button class="pill pri" id="mo">만들기</button></div>`);
  const T=[['nb','notebook','노트북'],['wb','board','화이트보드'],['tx','doc','텍스트 문서'],['pl','planner','플래너']];
  const seg=b.querySelector('#mtype');
  const draw=()=>{seg.innerHTML='';T.forEach(([k,i,l])=>{const x=document.createElement('button');x.className=k===type?'on':'';x.innerHTML=ic(i,24)+`<span>${l}</span>`;x.onclick=()=>{type=k;draw();};seg.appendChild(x);});b.querySelector('#mopt').style.display=type==='nb'?'':'none';b.querySelector('.covs').style.display=type==='tx'||type==='wb'?'none':'';b.querySelector('#cl').style.display=b.querySelector('.covs').style.display;};
  draw();
  const cs=b.querySelector('.covs');COVERS.forEach((_,i)=>{const x=document.createElement('b');x.style.background=grad(i);if(i===0)x.classList.add('on');x.onclick=()=>{cv=i;[...cs.children].forEach(y=>y.classList.remove('on'));x.classList.add('on');};cs.appendChild(x);});
  b.querySelectorAll('#mor button').forEach(x=>x.onclick=()=>{land=x.dataset.v==='1';b.querySelectorAll('#mor button').forEach(y=>y.classList.toggle('on',y===x));});
  b.querySelector('#mc').onclick=closeModal;
  b.querySelector('#mo').onclick=async()=>{const t=b.querySelector('#mt').value.trim()||(type==='wb'?'화이트보드':type==='tx'?'텍스트 문서':type==='pl'?new Date().getFullYear()+' 플래너':'제목 없는 노트');
    let d;if(type==='pl')d=makePlanner({title:t,cover:cv,parent:libFolder});else d=newDoc({type,title:t,cover:cv,land,tpl:b.querySelector('#mtp').value,parent:libFolder});
    await DB.put(d);closeModal();openDoc(d);};
}
$('nDocs').onclick=()=>{libTab='docs';renderLib();};$('nFav').onclick=()=>{libTab='fav';renderLib();};

/* ---------- PDF 가져오기 ---------- */
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('로드 실패'));document.head.appendChild(s);});}
$('fPdf').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  let lock=null;
  try{
    toast('PDF 엔진 불러오는 중…',6000);const Bs='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
    if(!window.pdfjsLib){await loadScript(Bs+'pdf.min.js');await loadScript(Bs+'pdf.worker.min.js');pdfjsLib.GlobalWorkerOptions.workerSrc=Bs+'pdf.worker.min.js';}
    try{if(navigator.wakeLock)lock=await navigator.wakeLock.request('screen');}catch(_){}   // 변환 중 화면 꺼짐 방지
    const pdf=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise,n=Math.min(pdf.numPages,300),d=newDoc({title:f.name.replace(/\.pdf$/i,''),cover:Math.floor(Math.random()*COVERS.length),parent:libFolder});d.pages=[];
    let opened=false,fail=0;
    for(let i=1;i<=n;i++){
      try{const pg=await pdf.getPage(i),v1=pg.getViewport({scale:1}),vp=pg.getViewport({scale:1000/v1.width});
        const cv=document.createElement('canvas');cv.width=Math.round(vp.width);cv.height=Math.round(vp.height);await pg.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;
        const aid=uid();d.assets[aid]=cv.toDataURL('image/jpeg',.78);d.pages.push({id:uid(),w:840,h:Math.round(840*v1.height/v1.width),tpl:'blank',items:[],bg:aid});cv.width=cv.height=0;pg.cleanup();}
      catch(er){fail++;d.pages.push({id:uid(),w:840,h:1188,tpl:'blank',items:[],bg:null});}
      d.updated=Date.now();
      if(i===2||i===n){await DB.put(d);if(!opened){opened=true;await openDoc(d);}}       // 앞 2쪽이 되면 바로 열기
      else if(i%12===0)await DB.put(d);                                                   // 중간 저장 (끊겨도 여기까지는 남음)
      if(opened){toast(i<n?`나머지 변환 중 ${i}/${n} — 지금 보셔도 돼요`:'PDF 변환 완료'+(fail?` (${fail}쪽 실패)`:''),i<n?3000:2500);if(P)withPane(P,()=>{if(doc===d){updateUI();}});}
      else toast(`PDF 변환 중 ${i}/${n}`,4000);
      await new Promise(r=>setTimeout(r,0));                                                // 화면이 멈추지 않게 양보
    }
    if(n<pdf.numPages)toast(`앞 ${n}쪽만 가져왔어요 (전체 ${pdf.numPages}쪽)`,4000);
  }catch(err){toast('PDF를 불러오지 못했어요 ('+(err&&err.message||err)+')',4000);}
  finally{try{lock&&lock.release();}catch(_){}}
};

/* ---------- 시작 ---------- */
async function initApp(){if(innerWidth<760){const l=$('lside');if(l)l.classList.add('hide');}
  buildLibHead();
  await DB.open();
  if(!DB.db)setTimeout(()=>toast('이 환경에서는 저장이 유지되지 않을 수 있어요',3500),900);
  if(!(await DB.all()).filter(d=>d.type!=='element').length){const d=newDoc({title:'내 첫 노트',cover:0,tpl:'lines'});await DB.put(d);}
  renderLib();if(typeof initCloud==='function')initCloud();
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(_){}
  setTimeout(backupNudge,2500);
}
