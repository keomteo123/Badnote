/* =====================================================================
   배드노트 extra.js — 텍스트 문서 / 플래너 / AI / 받아쓰기 / 동기화 / 공동 작업
   ===================================================================== */
let DICT=null,SAMPLE=null,aiLast='';
let recState=null;
async function initCaps(){
  try{if(window.claude&&window.claude.use){
    window.claude.use('dictation').then(d=>{DICT=d;if(d)wireDictation(d);}).catch(()=>{});
    window.claude.use('sample').then(s=>{SAMPLE=s;}).catch(()=>{});
  }}catch(e){}
}

/* ================= 텍스트 문서 ================= */
function showTx(p,d){
  p.bg.style.display=p.fg.style.display='none';p.zw.el.hidden=true;p.zw.on=false;
  let t=p.vp.querySelector('.txd');
  if(!t){t=document.createElement('div');t.className='txd';t.innerHTML='<div class="txbar"></div><div class="txpage" contenteditable="true" spellcheck="false"></div>';p.vp.appendChild(t);buildTxBar(t.querySelector('.txbar'),t.querySelector('.txpage'));}
  t.hidden=false;const pg=t.querySelector('.txpage');pg.innerHTML=d.html||'';
  pg.oninput=()=>{d.html=pg.innerHTML;clearTimeout(pg._t);pg._t=setTimeout(()=>{d.updated=Date.now();DB.put(d);if(typeof cloudQueue==='function')cloudQueue(d);},700);};
  p.vp.querySelector('.pnav').style.display='none';
}
function hideTx(p){const t=p.vp.querySelector('.txd');if(t)t.hidden=true;p.bg.style.display=p.fg.style.display='';const n=p.vp.querySelector('.pnav');if(n)n.style.display='';}
function buildTxBar(bar,pg){
  const run=(c,v)=>{pg.focus();document.execCommand(c,false,v);pg.dispatchEvent(new Event('input'));};
  const mk=(html,title,fn)=>{const b=document.createElement('button');b.innerHTML=html;b.title=title;b.onmousedown=e=>e.preventDefault();b.onclick=fn;bar.appendChild(b);return b;};
  const sel_=document.createElement('select');[['p','본문'],['h1','제목 1'],['h2','제목 2'],['h3','제목 3']].forEach(([v,l])=>{const o=document.createElement('option');o.value=v;o.textContent=l;sel_.appendChild(o);});sel_.onchange=()=>{run('formatBlock','<'+sel_.value+'>');};bar.appendChild(sel_);
  mk('<b>B</b>','굵게',()=>run('bold'));mk('<i>I</i>','기울임',()=>run('italic'));mk('<u>U</u>','밑줄',()=>run('underline'));mk('<s>S</s>','취소선',()=>run('strikeThrough'));
  mk(ic('list',20),'글머리 기호',()=>run('insertUnorderedList'));mk(ic('olist',20),'번호 목록',()=>run('insertOrderedList'));
  mk(ic('alignl',20),'왼쪽 정렬',()=>run('justifyLeft'));mk(ic('alignc',20),'가운데 정렬',()=>run('justifyCenter'));mk(ic('alignr',20),'오른쪽 정렬',()=>run('justifyRight'));
  const col=document.createElement('input');col.type='color';col.value='#d32f2f';col.title='글자색';col.onchange=()=>run('foreColor',col.value);bar.appendChild(col);
  const hl=document.createElement('input');hl.type='color';hl.value='#ffe600';hl.title='형광펜';hl.onchange=()=>run('hiliteColor',hl.value);bar.appendChild(hl);
  mk(ic('undo',20),'실행 취소',()=>run('undo'));mk(ic('redo',20),'다시 실행',()=>run('redo'));
  const sp=document.createElement('span');sp.style.flex='1';bar.appendChild(sp);
  mk(ic('ai',20)+' <span style="font-size:13px">AI</span>','AI 글쓰기 도우미',()=>openAI());
}
function exportTxHtml(){const html=`<!DOCTYPE html><html lang="ko"><meta charset="utf-8"><title>${esc(doc.title)}</title><body style="max-width:780px;margin:40px auto;font:17px/1.7 system-ui">${doc.html||''}</body></html>`;saveFile(safeName(doc.title)+'.html',new Blob([html],{type:'text/html'}));}
function txPage(){const p=P&&P.vp.querySelector('.txpage');return p;}
function txPanel(body){
  body.innerHTML=`<div style="font-size:13px;opacity:.7;margin-bottom:8px">선택한 글이 있으면 선택 부분, 없으면 문서 전체에 적용돼요.</div><div class="sheet-btns" id="tb"></div><textarea id="tq" placeholder="직접 요청 (예: 더 공손한 말투로 바꿔줘)"></textarea><div class="sheet-btns"><button class="pill pri" id="tgo">보내기</button></div><div class="out" id="tout">결과가 여기에 표시돼요</div><div class="sheet-btns" style="margin-top:8px"><button class="pill" id="trep">선택 부분 바꾸기</button><button class="pill" id="tadd">문서 끝에 추가</button></div>`;
  const out=body.querySelector('#tout');let saved=null;
  const grab=()=>{const s=window.getSelection();const t=s&&s.toString().trim();return t||(txPage()?txPage().innerText:'');};
  const go=async(prompt)=>{const src=grab();const s=window.getSelection();saved=(s&&s.rangeCount&&s.toString().trim())?s.getRangeAt(0).cloneRange():null;out.textContent='생각 중…';
    try{const r=await aiAsk(`${prompt}\n\n[본문]\n${src}`,{onText:({text})=>{out.textContent=text;}});out.textContent=r;aiLast=r;}catch(e){aiErr(e,out);}};
  [['맞춤법 교정','다음 글의 맞춤법·띄어쓰기·오탈자를 교정해서 고친 전체 글만 출력해 줘. 설명 없이.'],['문장 다듬기','다음 글을 의미는 유지하면서 더 매끄럽고 읽기 쉽게 다듬은 글만 출력해 줘.'],['요약','다음 글을 핵심만 불릿 5개 이내로 요약해 줘.'],['이어쓰기','다음 글의 흐름과 문체를 이어서 한 문단(3~5문장) 더 써 줘. 이어질 부분만 출력.'],['개요 만들기','다음 글을 바탕으로 보고서 개요(제목 계층 포함)를 만들어 줘.']].forEach(([l,p])=>{const b=document.createElement('button');b.className='pill';b.textContent=l;b.onclick=()=>go(p);body.querySelector('#tb').appendChild(b);});
  body.querySelector('#tgo').onclick=()=>{const q=body.querySelector('#tq').value.trim();if(q)go(q+' (결과 텍스트만 출력)');};
  body.querySelector('#trep').onclick=()=>{const pg=txPage();if(!pg||!aiLast)return;if(saved){const s=window.getSelection();s.removeAllRanges();s.addRange(saved);document.execCommand('insertText',false,aiLast);}else pg.innerText=aiLast;pg.dispatchEvent(new Event('input'));};
  body.querySelector('#tadd').onclick=()=>{const pg=txPage();if(!pg||!aiLast)return;const p=document.createElement('p');p.textContent=aiLast;pg.appendChild(p);pg.dispatchEvent(new Event('input'));};
}

/* ================= 플래너 ================= */
function makePlanner(o){
  const d=newDoc({type:'nb',title:o.title,cover:o.cover,parent:o.parent,tpl:'blank'});d.pages=[];
  const W=840,H=1188,year=new Date().getFullYear();
  const tx=(text,x,y,fs,c,link,b)=>({id:uid(),k:'tx',x,y,c:c||'#222',fs,b:!!b,i:false,al:0,text,ly:1,link});
  const idx={id:uid(),w:W,h:H,tpl:'blank',items:[],bg:null};
  idx.items.push(tx(`${year} 플래너`,60,70,52,'#1f4079',null,true),tx('월을 눌러 이동하세요 (손 도구로 탭)',60,140,18,'#888'));
  for(let m=0;m<12;m++){const col=m%3,row=Math.floor(m/3),x=60+col*240,y=230+row*220;
    idx.items.push({id:uid(),k:'sh',s:'rect',a:[x,y],b:[x+210,y+180],c:'#9fb3d1',w:3,fill:true,ly:1,link:{t:'p',n:2+m}},tx(`${m+1}월`,x+18,y+20,40,'#1f4079',{t:'p',n:2+m},true));}
  d.pages.push(idx);
  const dow=['일','월','화','수','목','금','토'],cw=(W-60)/7,rh=(H-200)/6;
  for(let m=0;m<12;m++){
    const p={id:uid(),w:W,h:H,tpl:'month',items:[],bg:null};
    p.items.push(tx(`${year}년 ${m+1}월`,30,50,40,'#1f4079',null,true),tx('‹ 목차',W-130,64,22,'#4d8dff',{t:'p',n:1},true));
    dow.forEach((n,i)=>p.items.push(tx(n,30+i*cw+cw/2-8,124,18,i===0?'#e5161c':i===6?'#1e66f5':'#333',null,true)));
    const first=new Date(year,m,1).getDay(),days=new Date(year,m+1,0).getDate();
    for(let k=0;k<days;k++){const c=(first+k)%7,r=Math.floor((first+k)/7);p.items.push(tx(String(k+1),30+c*cw+7,150+r*rh+5,16,c===0?'#e5161c':c===6?'#1e66f5':'#333'));}
    d.pages.push(p);
  }
  return d;
}

/* ================= AI (Claude) ================= */
function aiErr(e,out){
  const code=e&&e.code,msg=code==='not_granted'?'AI 사용 권한이 허용되지 않았어요':code==='rate_limited'?'요청이 너무 많아요. 잠시 뒤 다시 시도해 주세요':(e&&(e.message||e.msg))||'AI 요청에 실패했어요';
  if(out)out.textContent='⚠ '+msg;toast(msg,3200);
}
async function aiAsk(prompt,o){
  o=o||{};
  if(!SAMPLE){try{if(window.claude&&window.claude.use)SAMPLE=await window.claude.use('sample');}catch(e){}}
  if(!SAMPLE){toast('이 환경에서는 AI 기능을 쓸 수 없어요');throw new Error('AI를 사용할 수 없어요');}
  const opts={cache:false};
  if(o.onText)opts.onText=o.onText;
  if(o.images&&o.images.length){let lim=null;try{if(SAMPLE.limits)lim=await SAMPLE.limits();}catch(e){}
    if(!lim||!lim.images)throw new Error('이 환경에서는 AI 이미지 입력을 쓸 수 없어요');opts.images=o.images;}
  const r=await SAMPLE(prompt,opts);return r.text;
}
async function targetImage(maxW){
  maxW=maxW||1500;await preload(doc);
  let cv,rc,p=page();
  if(sel.length&&tool==='lasso'){rc=itemsRect(sel);cv=renderCanvas(doc,{inf:false,w:rc[2],h:rc[3],tpl:'blank',bg:null,items:sel},rc,maxW);}
  else{rc=pageRect(p,doc);cv=renderCanvas(doc,p,rc,maxW);}
  const blob=await new Promise(r=>cv.toBlob(r,'image/png'));
  return{blob,rc,k:cv.width/(rc[2]-rc[0]),w:cv.width,h:cv.height,sel:sel.length>0&&tool==='lasso'};
}
function wrapKo(t,n){return String(t).split('\n').map(l=>{const o=[];while(l.length>n){o.push(l.slice(0,n));l=l.slice(n);}o.push(l);return o.join('\n');}).join('\n');}
function insertTextBox(text){placeItems([{id:uid(),k:'tx',x:0,y:0,c:S.penColor,fs:20,b:false,i:false,al:0,text:wrapKo(text,26),ly:curLayer}]);}
const AI_OCR='이 이미지에 있는 손글씨와 인쇄된 글자를 모두 정확히 읽어서 원문 그대로 옮겨 적어 줘. 줄바꿈은 유지하고, 설명이나 머리말 없이 텍스트만 출력해.';
function openAI(){
  if(doc.type==='tx'){sheet('AI 글쓰기 도우미',txPanel);return;}
  sheet('AI 도우미',body=>{
    body.innerHTML=`<div style="font-size:13px;opacity:.7;margin-bottom:8px" id="aitgt"></div><div class="sheet-btns" id="aib"></div><textarea id="aiq" placeholder="직접 물어보기 / 그림 설명 (예: 이 페이지에서 시험에 나올 만한 것은? · 광합성 과정을 단순하게 그려줘)"></textarea><div class="sheet-btns"><button class="pill pri" id="aigo">질문하기</button><button class="pill" id="aisvg">${ic('sparkle',16)}그림 만들기</button></div><div class="out" id="aiout">결과가 여기에 표시돼요</div><div class="sheet-btns" style="margin-top:8px"><button class="pill" id="aiins">노트에 삽입</button><button class="pill" id="aicp">복사</button></div>`;
    const out=body.querySelector('#aiout'),tgt=()=>(sel.length&&tool==='lasso')?'대상: 선택한 영역':'대상: 현재 페이지';
    body.querySelector('#aitgt').textContent=tgt()+' (올가미로 영역을 고르면 그 부분만 분석해요)';
    const run=async prompt=>{out.textContent='생각 중…';try{const ti=await targetImage();const r=await aiAsk(prompt,{images:[ti.blob],onText:({text})=>{out.textContent=text;}});out.textContent=r;aiLast=r;}catch(e){aiErr(e,out);}};
    const acts=[['필기 → 텍스트',AI_OCR],['맞춤법 교정','이미지 속 글(손글씨 포함)을 읽고 한국어 맞춤법·띄어쓰기를 교정해 줘. 형식: 1) 교정한 전체 글 2) 바뀐 부분 목록(원문 → 교정).'],
      ['요약','이 노트 내용을 핵심 위주로 불릿 5개 이내로 요약해 줘.'],['핵심 질문 만들기','이 노트 내용으로 복습용 핵심 질문 5개와 모범 답안을 만들어 줘.'],
      ['할 일 추출','이 노트에서 결정 사항과 할 일(액션 아이템)을 추출해 체크리스트로 정리해 줘. 담당자나 기한이 보이면 함께 적어 줘.'],
      ['수식 풀이','이미지의 손글씨 수식·풀이를 읽어 (1) 읽기 쉬운 텍스트 수식으로 옮기고 (2) 풀이 과정에서 틀린 줄이 있으면 짚고 (3) 단계별 올바른 풀이를 알려 줘.']];
    acts.forEach(([l,pr])=>{const b=document.createElement('button');b.className='pill';b.textContent=l;b.onclick=()=>run(pr);body.querySelector('#aib').appendChild(b);});
    const sk=document.createElement('button');sk.className='pill';sk.textContent='스케치 → 다이어그램';sk.onclick=()=>aiSketch();body.querySelector('#aib').appendChild(sk);
    const ix=document.createElement('button');ix.className='pill';ix.textContent='이 노트 필기 인식 인덱싱';ix.onclick=()=>indexDocOCR(doc);body.querySelector('#aib').appendChild(ix);
    body.querySelector('#aigo').onclick=()=>{const q=body.querySelector('#aiq').value.trim();if(q)run('이 노트 이미지를 보고 다음 요청에 한국어로 답해 줘.\n요청: '+q);};
    body.querySelector('#aisvg').onclick=async()=>{const q=body.querySelector('#aiq').value.trim();if(!q){toast('그리고 싶은 그림을 설명해 주세요');return;}
      out.textContent='그림 그리는 중…';try{const r=await aiAsk(`다음 설명대로 단순하고 깔끔한 선·면 위주의 SVG 일러스트를 그려 줘.\n설명: ${q}\n조건: viewBox="0 0 400 400", 배경은 투명, 외부 리소스·스크립트·이미지 태그 금지. <svg>…</svg> 코드만 출력해(설명·코드블록 표시 없이).`);
        const m=r.match(/<svg[\s\S]*<\/svg>/i);if(!m)throw new Error('그림을 만들지 못했어요');await placeSvg(m[0]);out.textContent='그림을 노트에 넣었어요';}catch(e){aiErr(e,out);}};
    body.querySelector('#aiins').onclick=()=>{if(aiLast)insertTextBox(aiLast);else toast('삽입할 결과가 없어요');};
    body.querySelector('#aicp').onclick=()=>{if(!aiLast)return;try{navigator.clipboard.writeText(aiLast).then(()=>toast('복사했어요'),()=>toast('복사가 막혀 있어요'));}catch(e){toast('복사가 막혀 있어요');}};
  });
}
async function placeSvg(svg){
  svg=svg.replace(/<script[\s\S]*?<\/script>/gi,'').replace(/\son\w+\s*=\s*("[^"]*"|'[^']*')/gi,'').replace(/<image[\s\S]*?>/gi,'').replace(/(xlink:)?href\s*=\s*("[^"]*"|'[^']*')/gi,'');
  if(!/xmlns=/.test(svg))svg=svg.replace(/<svg/i,'<svg xmlns="http://www.w3.org/2000/svg"');
  const im=new Image();await new Promise((res,rej)=>{im.onload=res;im.onerror=()=>rej(new Error('SVG를 그리지 못했어요'));im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);});
  const cv=document.createElement('canvas');cv.width=cv.height=800;cv.getContext('2d').drawImage(im,0,0,800,800);const id=uid();doc.assets[id]=cv.toDataURL('image/png');
  placeItems([{id:uid(),k:'im',src:id,x:0,y:0,w:320,h:320,ly:curLayer}]);
}
async function convertSelToText(){
  if(!sel.length)return;toast('손글씨를 읽는 중…',6000);
  try{const ti=await targetImage(1400),t=(await aiAsk(AI_OCR,{images:[ti.blob]})).trim();if(!t){toast('읽을 글자를 찾지 못했어요');return;}
    const rc=ti.rc,old=[...sel];pushUndo();const its=items();old.forEach(s=>its.splice(its.indexOf(s),1));
    const it={id:uid(),k:'tx',x:rc[0],y:rc[1],c:S.penColor,fs:Math.max(14,Math.min(30,(rc[3]-rc[1])/Math.max(1,t.split('\n').length)/1.5)),b:false,i:false,al:0,text:t,ly:curLayer};its.push(it);sel=[it];changed();toast('텍스트로 바꿨어요');}
  catch(e){aiErr(e);}
}
function boxEdge(n,dx,dy){const hw=n.w/2,hh=n.h/2,t=Math.min(hw/Math.max(Math.abs(dx),1e-6),hh/Math.max(Math.abs(dy),1e-6));return[n.x+n.w/2+dx*t,n.y+n.h/2+dy*t];}
async function aiSketch(){
  toast('스케치를 분석하는 중…',8000);
  try{const ti=await targetImage(1100);
    const r=await aiAsk(`이 손그림 스케치를 깔끔한 다이어그램으로 바꾸려고 해. 이미지 크기는 ${ti.w}x${ti.h} 픽셀이야. 아래 JSON 형식으로만 출력해(설명·코드블록 표시 금지):\n{"nodes":[{"id":"a","shape":"rect|ell|diamond","x":숫자,"y":숫자,"w":숫자,"h":숫자,"text":"내용"}],"edges":[{"from":"a","to":"b"}]}\n좌표와 크기는 이미지 픽셀 단위(좌상단 기준)이고, 노드가 겹치지 않게 정리해 줘.`,{images:[ti.blob]});
    const m=r.match(/\{[\s\S]*\}/);if(!m)throw new Error('다이어그램을 만들지 못했어요');const g=JSON.parse(m[0]);if(!g.nodes||!g.nodes.length)throw new Error('도형을 찾지 못했어요');
    const k=ti.k,ox=ti.rc[0],oy=ti.rc[1],N={},out=[];
    for(const n of g.nodes){const x=ox+n.x/k,y=oy+n.y/k,w=Math.max(40,n.w/k),h=Math.max(30,n.h/k);N[n.id]={x,y,w,h};
      const kind=n.shape==='ell'?'ell':n.shape==='diamond'?'diamond':'rect';
      out.push(shapeItem(kind,[x,y],[x+w,y+h]));
      if(n.text){const fs=clamp(Math.min(w/Math.max(4,n.text.length*1.1),h/2.2),12,26),t={id:uid(),k:'tx',x:0,y:0,c:'#111',fs,b:false,i:false,al:0,text:String(n.text),ly:curLayer},tr=txRect(t);t.x=x+(w-tr[2])/2;t.y=y+(h-tr[3])/2;out.push(t);}}
    for(const e of g.edges||[]){const a=N[e.from],b=N[e.to];if(!a||!b)continue;const dx=b.x+b.w/2-(a.x+a.w/2),dy=b.y+b.h/2-(a.y+a.h/2);if(!dx&&!dy)continue;
      const p1=boxEdge(a,dx,dy),p2=boxEdge(b,-dx,-dy);out.push({id:uid(),k:'sh',s:'arrow',a:p1,b:p2,c:'#333',w:2.5,ly:curLayer});}
    pushUndo();const its=items();if(ti.sel)sel.slice().forEach(s=>its.splice(its.indexOf(s),1));out.forEach(i=>{i.ly=curLayer;});its.push(...out);sel=out;setTool('lasso');changed();toast('다이어그램으로 바꿨어요');
  }catch(e){aiErr(e);}
}
async function indexDocOCR(d){
  if(d.type==='tx'){toast('텍스트 문서는 이미 검색돼요');return;}
  const todo=d.pages.filter(p=>(p.items.length||p.bg)&&p.ocrN!==p.items.length+(p.bg?1:0)).slice(0,30);
  if(!todo.length){toast('인덱싱할 새 페이지가 없어요');return;}
  await preload(d);let n=0;
  try{for(const p of todo){toast(`필기 인식 중 ${++n}/${todo.length}`,6000);const cv=renderCanvas(d,p,pageRect(p,d),1400),blob=await new Promise(r=>cv.toBlob(r,'image/png'));
      p.ocr=(await aiAsk(AI_OCR,{images:[blob]})).slice(0,4000);p.ocrN=p.items.length+(p.bg?1:0);await DB.put(d);}
    toast('인덱싱 완료 — 이제 검색에서 손글씨도 찾아져요',3000);}
  catch(e){aiErr(e);}
}

/* ================= 받아쓰기(음성→글) + 필기 동기화 ================= */
function wireDictation(d){
  d.onFinal(({text})=>{
    if(recState){const seg={t:Date.now()-recState.t0,text};recState.rec.segs.push(seg);}
    if(ta){ta.value+=(ta.value&&!/\s$/.test(ta.value)?' ':'')+text;ta.dispatchEvent(new Event('input'));}
  });
  d.onState(({state})=>{if(state==='idle'){if(recState){recState=null;}dictOn=false;if(typeof updateUI==='function'&&doc)updateUI();}});
}
let dictOn=false;
function toggleRec(){
  if(!DICT){toast('이 환경에서는 받아쓰기를 쓸 수 없어요 (크롬 계열 브라우저에서 사용 가능)');return;}
  if(recState){const d=DICT;recState=null;d.stop().catch(()=>{});toast('받아쓰기 기록을 마쳤어요');updateUI();return;}
  const rec={id:uid(),start:Date.now(),segs:[]};doc.recs.push(rec);recState={id:rec.id,t0:Date.now(),rec};
  DICT.start().then(()=>{dictOn=true;toast('받아쓰기 기록 시작 — 이 동안 쓴 필기에 시간이 연결돼요 (손 도구로 필기를 탭하면 그때 말한 내용이 보여요)',4200);updateUI();}).catch(e=>{recState=null;doc.recs.pop();toast(e&&e.code==='not_granted'?'마이크 사용이 허용되지 않았어요':'받아쓰기를 시작하지 못했어요');updateUI();});
}
function dictateIntoText(){
  if(!DICT){toast('이 환경에서는 받아쓰기를 쓸 수 없어요');return;}
  if(dictOn&&!recState){DICT.stop().catch(()=>{});return;}
  if(!ta)openText((P.vw/2-cam.x)/cam.z-100,(P.vh/2-cam.y)/cam.z,null);
  DICT.start().then(()=>{dictOn=true;toast('말씀하세요 — 텍스트 상자에 입력돼요');}).catch(()=>toast('받아쓰기를 시작하지 못했어요'));
}
function transcriptFor(rc){
  const rec=(doc.recs||[]).find(r=>r.id===rc.id);if(!rec||!rec.segs.length)return'';
  const near=rec.segs.filter(s=>s.t>=rc.t-3000&&s.t<=rc.t+9000);
  if(near.length)return near.map(s=>s.text).join(' ');
  let best=rec.segs[0];for(const s of rec.segs)if(Math.abs(s.t-rc.t)<Math.abs(best.t-rc.t))best=s;return best.text;
}
function showRecs(){
  sheet('받아쓰기 기록',body=>{
    if(!doc.recs.length){body.textContent='아직 기록이 없어요. 상단 마이크 버튼으로 기록을 시작하세요.';return;}
    doc.recs.forEach((r,i)=>{const d=document.createElement('div');d.className='res';d.innerHTML='<b></b><small></small>';d.firstChild.textContent=`기록 ${i+1} · ${new Date(r.start).toLocaleString('ko-KR')}`;d.lastChild.style.whiteSpace='pre-wrap';d.lastChild.textContent=r.segs.map(s=>`[${Math.floor(s.t/60000)}:${String(Math.floor(s.t/1000)%60).padStart(2,'0')}] ${s.text}`).join('\n')||'(내용 없음)';body.appendChild(d);});
  });
}

/* ================= 클라우드 동기화 (db, 실험적) ================= */
let cloudCol=null,cloudTimer=0;const cloudQ=new Map(),cloudAssets=new Set();
function syncInfo(t){const e=$('syncInfo');if(e)e.innerHTML=t;}
async function initCloud(){
  syncInfo('로컬 저장 중 (이 기기)');
  try{
    if(!(window.claude&&window.claude.use))return;
    const user=await window.claude.use('user'),db=await window.claude.use('db');if(!user||!db)return;
    const id=await user.id();cloudCol=db.collection('data/users/'+id);syncInfo(ic('cloud',14)+' 클라우드 동기화 켜짐');await cloudPull();
  }catch(e){cloudCol=null;}
}
function cloudQueue(d){if(!cloudCol||!d||d.type==='element')return;cloudQ.set(d.id,d);clearTimeout(cloudTimer);cloudTimer=setTimeout(cloudFlush,5000);}
async function cset(k,v){return cloudCol.doc(k).set(v);}
async function clist(){
  let s;try{s=await cloudCol.get();}catch(e){s=await new Promise((res,rej)=>{try{const un=cloudCol.onSnapshot(x=>{try{un&&un();}catch(_){}res(x);},rej);}catch(er){rej(er);}});}
  const arr=s.docs||s;return arr.map(d=>({id:d.id,...(typeof d.data==='function'?d.data():d)}));
}
async function cloudFlush(){
  if(!cloudCol)return;const list=[...cloudQ.values()];cloudQ.clear();
  try{for(const d of list){
    const meta={...d};delete meta.pages;delete meta.assets;meta.pids=(d.pages||[]).map(p=>p.id);
    for(const p of d.pages||[]){const j=JSON.stringify(p);if(j.length<900000)await cset(`p_${d.id}_${p.id}`,{j});}
    for(const a in d.assets||{}){if(cloudAssets.has(a))continue;const s=d.assets[a];if(s.length<900000){await cset('a_'+a,{j:s});cloudAssets.add(a);}}
    await cset('d_'+d.id,{j:JSON.stringify(meta),u:d.updated||Date.now()});
  }syncInfo(ic('cloud',14)+' 동기화됨 '+new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'}));}
  catch(e){syncInfo('동기화 오류');}
}
async function cloudPull(){
  if(!cloudCol)return;
  try{
    const rows=await clist(),by={};rows.forEach(r=>by[r.id]=r);
    const local=await DB.all();let changedAny=false;
    for(const r of rows){if(!r.id.startsWith('d_'))continue;const id=r.id.slice(2),loc=local.find(x=>x.id===id);if(loc&&(loc.updated||0)>=(r.u||0))continue;
      const meta=JSON.parse(r.j),pages=[];for(const pid of meta.pids||[]){const pr=by[`p_${id}_${pid}`];if(pr)pages.push(JSON.parse(pr.j));}
      const assets={};for(const pg of pages){const need=[pg.bg,...pg.items.filter(i=>i.k==='im').map(i=>i.src||i.id)];for(const a of need){if(a&&by['a_'+a]){assets[a]=by['a_'+a].j;cloudAssets.add(a);}}}
      const d={...meta,pages,assets};delete d.pids;ensureDoc(d);if(d.type==='tx'||pages.length||d.type==='folder'){await DB.put(d);if(docMap[id])Object.assign(docMap[id],d);changedAny=true;}}
    if(changedAny&&!$('lib').hidden)renderLib();
    syncInfo(ic('cloud',14)+' 동기화됨');
  }catch(e){syncInfo('동기화 오류 (로컬 저장은 정상)');}
}
async function cloudSyncNow(){
  if(!cloudCol){toast('이 환경에서는 클라우드 동기화를 쓸 수 없어요 (로그인 필요)');return;}
  toast('동기화 중…');for(const d of await DB.all())if(d.type!=='element')cloudQ.set(d.id,docMap[d.id]||d);await cloudFlush();await cloudPull();toast('동기화를 마쳤어요');
}
async function cloudDelete(d){try{if(cloudCol)await cloudCol.doc('d_'+d.id).delete();}catch(e){}}

/* ================= 공동 작업 (room, 실험적) ================= */
let ROOM=null,roomCode=null,roomDocId=null,peers=[],myId=uid(),colT=0,curT=0;
function openCollab(){
  sheet('공동 작업 (실시간)',body=>{
    body.innerHTML=`<p style="font-size:13px;opacity:.75;line-height:1.6">같은 방 코드로 들어온 사람끼리 지금 보고 있는 페이지의 필기·커서를 실시간으로 주고받아요. 이 노트를 열어둔 채로 코드를 알려 주세요. (실험 기능 · 저장은 각자 기기에서 따로 돼요)</p>
    <label style="font-size:13px;opacity:.7">방 코드</label><input type="text" id="rc" placeholder="예: 3반-수학" style="width:100%;padding:11px 12px;border-radius:12px;border:1px solid var(--ln);background:#13161a;margin:4px 0 10px;outline:none;-webkit-user-select:text;user-select:text">
    <div class="sheet-btns"><button class="pill pri" id="rh">내 노트로 방 열기</button><button class="pill" id="rg">참여하기(새 노트)</button><button class="pill red" id="rl">나가기</button></div><div id="rs" class="out" style="min-height:40px"></div>`;
    const st=body.querySelector('#rs'),upd=()=>{st.textContent=roomCode?`방 '${roomCode}' 연결됨 · 참여자 ${Math.max(1,peers.length)}명`:'연결되지 않음';};upd();
    body.querySelector('#rh').onclick=()=>joinRoom(body.querySelector('#rc').value.trim(),true).then(upd);
    body.querySelector('#rg').onclick=()=>joinRoom(body.querySelector('#rc').value.trim(),false).then(upd);
    body.querySelector('#rl').onclick=()=>{leaveRoom();upd();};
  });
}
async function joinRoom(code,host){
  if(!code){toast('방 코드를 입력해 주세요');return;}
  try{
    const room=window.claude&&window.claude.use?await window.claude.use('room'):null;if(!room){toast('이 환경에서는 공동 작업을 쓸 수 없어요');return;}
    leaveRoom();const R=await room.join('bn-'+code);ROOM=R;roomCode=code;
    if(host){roomDocId=doc.id;}
    else{const d=newDoc({title:'공동 작업 · '+code,cover:5});d.pages[0].tpl='blank';await DB.put(d);await openDoc(d);roomDocId=d.id;}
    R.on('hello',()=>{if(host&&doc&&doc.id===roomDocId){const pages=doc.pages.map(p=>({...p,bg:null,items:p.items.filter(i=>i.k!=='im')}));if(JSON.stringify(pages).length<600000)R.emit('full',{pages,title:doc.title,layers:doc.layers});}});
    R.on('full',m=>{const d=docMap[roomDocId];if(!d||host)return;const data=m&&(m.data||m);if(!data||!data.pages)return;d.pages=data.pages;ensureDoc(d);if(data.layers)d.layers=data.layers;panes.forEach(p=>{if(p.docId===d.id)withPane(p,()=>{pi=0;fit();redraw();});});updateUI();buildThumbs();});
    R.on('snap',m=>{const data=m&&(m.data||m);if(!data||data.from===myId)return;const d=docMap[roomDocId];if(!d)return;const pg=d.pages.find(p=>p.id===data.pid);
      if(!pg)d.pages.push({id:data.pid,w:data.w||840,h:data.h||1188,tpl:data.tpl||'blank',inf:data.inf,items:data.items,bg:null});else if(!act)pg.items=data.items;redrawAll();refreshThumbs();updateUI();});
    R.onPeers(l=>{peers=(Array.isArray(l)?l:Object.values(l||{})).map(p=>({...(p.state||p.presence||p),you:p.you||p.self||p.isYou,id:p.id}));redrawAll();});
    R.presence({name:'참여자',id:myId});
    if(!host)R.emit('hello',{});
    toast(`방 '${code}'에 연결했어요`);
  }catch(e){toast('공동 작업에 연결하지 못했어요');ROOM=null;roomCode=null;}
}
function leaveRoom(){try{if(ROOM&&ROOM.leave)ROOM.leave();}catch(e){}ROOM=null;roomCode=null;peers=[];}
function collabSend(){
  if(!ROOM||!doc||doc.id!==roomDocId)return;clearTimeout(colT);
  colT=setTimeout(()=>{try{const p=page(),j=JSON.stringify(p.items);if(j.length<200000)ROOM.emit('snap',{from:myId,pid:p.id,items:p.items,w:p.w,h:p.h,tpl:p.tpl,inf:p.inf});}catch(e){}},350);
}
function drawPeers(c){
  if(!ROOM||!doc||doc.id!==roomDocId)return;const z=cam.z,pid=page().id;
  peers.forEach((p,i)=>{if(p.you||p.id===myId||typeof p.x!=='number'||p.pid!==pid)return;c.save();c.fillStyle=COLORS[(i+1)%COLORS.length];c.beginPath();c.arc(p.x,p.y,6/z,0,7);c.fill();c.font=`${12/z}px ${FONT}`;c.fillText(p.name||'참여자',p.x+9/z,p.y-6/z);c.restore();});
}
document.addEventListener('pointermove',e=>{
  if(!ROOM||!doc||doc.id!==roomDocId||e.target!==fg)return;const t=Date.now();if(t-curT<90)return;curT=t;
  try{const[x,y]=ptMain(e);ROOM.presence({name:'참여자',id:myId,x,y,pid:page().id});}catch(_){}
},true);

/* ================= 시작 ================= */
initCaps();
initApp();
