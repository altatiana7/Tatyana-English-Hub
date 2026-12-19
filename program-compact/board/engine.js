/* Программа ЕГЭ · Арина · движок интерактивных уроков (Teacher).
   Урок = экран с плитками-блоками; блок открывается по нажатию, назад — кнопкой «Урок».
   Ничего не сохраняется: урок всегда открывается с начала. */
(function(){
'use strict';
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const ICON={
 home:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 7.5 8 2l6 5.5M3.5 6.5V14h9V6.5"/></svg>',
 back:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10 3 5 8l5 5"/></svg>',
 restart:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2.5 8a5.5 5.5 0 1 0 1.7-4M2.5 2.5v3h3"/></svg>',
 expand:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M9 2h5v5M7 14H2V9M14 2 9 7M2 14l5-5"/></svg>'
};
const KIND={warm:'Warm-up',listen:'Listening',vocab:'Vocabulary',gram:'Grammar',read:'Reading',write:'Writing',speak:'Speaking'};
let L,cur=-1,timers=[],standalone=false,__board=false;const isEduLesson=l=>/#edu$/.test(l?.backHref||'');const isEdu=()=>isEduLesson(L);const eduGroup=l=>isEduLesson(l)?pairedLanguageActivities(l.acts):null;
function steps(l){const g=eduGroup(l);return l.acts.map((a,i)=>({a,i})).filter(({i})=>!g||!g.indices.includes(i)||i===Math.min(...g.indices));}
function groupLabel(l,i){const g=eduGroup(l);return g&&g.indices.includes(i)?'Grammar & Vocabulary':l.acts[i].title;}
function updateMini(){const st=steps(L);$('#mini').innerHTML=st.map(({a,i},j)=>`<button class="k-${a.kind}" title="${esc(groupLabel(L,i))}" data-i="${i}">${j+1}</button>`).join('');Array.from(document.querySelectorAll('#mini button')).forEach(b=>b.onclick=()=>{const card=document.querySelector('.bCard[data-act="'+b.dataset.i+'"]');if(card){if(card.querySelector('.bBody').hidden){card.querySelector('.bToggle').click();}card.scrollIntoView({block:'center',behavior:'smooth'});return;}open(+b.dataset.i)});}
function selectEducationLesson(id){const next=L.eduWorkspace?.[id];if(!next||next===L)return;clearLayouts();clearT();unbig();L=next;cur=-1;document.title=L.title+' · Arina EGE - Teacher';$('.pTitle').innerHTML=esc(L.title)+' <span>· '+esc(L.sub||'')+'</span>';$('#programBack').href=L.backHref;const u=new URL(location.href);u.searchParams.set('id',id);history.replaceState(null,'',u.href);updateMini();}
function workspaceHTML(){const entries=Object.entries(L.eduWorkspace);return `<div class="edu-workspace-head"><div><h1>Education and learning</h1><p>Общий рабочий экран · 30.11 – 07.12</p></div><span>Выберите любое упражнение</span></div><div class="edu-workspace">${entries.map(([id,l])=>{const g=eduGroup(l),st=steps(l);return `<section class="edu-lesson-column${l===L?' active':''}"><header><b>${esc(id==='edu-4'?'Урок 4':l.title.replace('Education · ',''))}</b><small>${esc(l.sub||'')}</small></header><div class="edu-activity-list">${st.map(({a,i},j)=>{const paired=g&&g.indices.includes(i);return `<button type="button" class="edu-activity k-${a.kind}" data-edu-id="${esc(id)}" data-edu-i="${i}" title="${esc(paired?'Грамматика и лексика на одном экране':a.note||a.title)}"><span class="edu-activity-number">${String(j+1).padStart(2,'0')}</span><span class="edu-activity-title">${esc(groupLabel(l,i))}</span><small>${esc(paired?'GRAM / LEX':a.ege||KIND[a.kind])}</small></button>`;}).join('')}</div>${l.footer?`<details class="edu-homework"><summary>Домашнее задание</summary><p>${l.footer}</p></details>`:''}</section>`;}).join('')}</div>`;}

function clearT(){try{speechSynthesis.cancel()}catch(e){}timers.forEach(t=>{clearInterval(t);clearTimeout(t)});timers=[];$$('audio').forEach(a=>a.pause());if(window.__au)window.__au.pause()}
function every(fn,ms){const t=setInterval(fn,ms);timers.push(t);return t}
function after(fn,ms){const t=setTimeout(fn,ms);timers.push(t);return t}
function fmt(s){s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}

/* ---------- page ---------- */
window.renderLesson=function(lesson){
 L=lesson;document.body.classList.add('teacher-program-lesson');document.body.classList.toggle('education-lesson',isEdu());document.title=L.title+' · Arina EGE - Teacher';
 document.body.innerHTML=`<header class="pTop"><span class="pTag">Teacher</span><div class="pTitle">${esc(L.title)} <span>· ${esc(L.sub||'')}</span></div><div class="mini" id="mini"></div><span class="sp"></span>
 <button class="pBtn" id="lessonHome" style="display:none">${ICON.back} ${L.eduWorkspace?'Уроки':'Урок'}</button><a class="pBtn" id="programBack" href="${esc(L.backHref||'index.html')}">${ICON.home} Программа</a>${isEdu()?'<a class="pBtn edu-hub" href="../index.html">Home</a>':''}</header>
 <main class="pMain" id="main"></main><div class="shade" id="shade"></div>`;
 $('#lessonHome').onclick=home;$('#shade').onclick=unbig;
 updateMini();
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(document.body.classList.contains('bigOn'))unbig();else if(cur>-1)home()}});
 home();scrollTo(0,0);
};
/* ---------- BOARD: несколько активностей на одном экране ---------- */
const BOARD_GROUPS=[
 {id:'warm',title:'Разминка',hint:'Карточки и короткие устные задания'},
 {id:'vocab',title:'Лексика и словообразование',hint:'25–29, 30–36, коллокации'},
 {id:'read',title:'Чтение',hint:'Тексты и задания 10–18'},
 {id:'gram',title:'Грамматика',hint:'19–24 и 25–29'},
 {id:'listen',title:'Аудирование',hint:'Задания 3–9'},
 {id:'speak',title:'Устная часть',hint:'Задания 2, 3, 4'},
 {id:'write',title:'Письмо',hint:'37 и 38'}
];
function lessonGroups(){
 const groups=[];
 for(const g of BOARD_GROUPS){
  const acts=L.acts.map((a,i)=>({a,i})).filter(({a})=>a.kind===g.id);
  if(acts.length)groups.push(Object.assign({},g,{acts}));
 }
 const known=new Set(BOARD_GROUPS.map(g=>g.id));
 const rest=L.acts.map((a,i)=>({a,i})).filter(({a})=>!known.has(a.kind));
 if(rest.length)groups.push({id:'more',title:'Дополнительно',hint:'Прочие задания урока',acts:rest});
 return groups;
}
function boardCard(x,n){
 const a=x.a;
 const card=document.createElement('section');
 card.className='bCard k-'+(a.kind||'vocab');
 card.dataset.act=x.i;
 const head=document.createElement('div');head.className='bHead';
 const num=document.createElement('span');num.className='n';num.textContent=String(n).padStart(2,'0');
 const mech=document.createElement('span');mech.className='mech';mech.textContent=a.mech||KIND[a.kind]||'';
 const title=document.createElement('h3');title.textContent=a.title||'';
 head.append(num,mech);
 if(a.ege){const ege=document.createElement('span');ege.className='ege';ege.textContent=a.ege;head.append(ege);}
 const sp=document.createElement('span');sp.className='sp';
 const cnt=document.createElement('span');cnt.className='cnt';
 const toggle=document.createElement('button');toggle.type='button';toggle.className='bToggle';toggle.textContent='Открыть';
 head.append(title,sp,cnt,toggle);
 const body=document.createElement('div');body.className='bBody';body.hidden=true;
 card.append(head,body);
 card.__draw=()=>{
  if(card.__drawn)return;
  card.__drawn=true;__scope=card;
  try{
   if(a.pred){const p=document.createElement('p');p.className='bNote';p.innerHTML='<b>Prediction:</b> '+esc(a.pred);body.append(p);}
   const g=__board?null:pairedLanguageActivities(L.acts);
   if(g&&!a.render&&g.indices.includes(x.i))renderLanguagePair(g,x.i,body);
   else if(!renderSpeakingPair(a,x.i,body)){
    const f=a.render||TYPES[a.type];
    if(f)f(a,body);else body.textContent='Тип задания не найден: '+a.type;
   }
  }catch(e){body.textContent='Не удалось открыть задание.';}
  finally{__scope=null;}
 };
 toggle.onclick=()=>{
  if(body.hidden){card.__draw();body.hidden=false;card.classList.remove('closed');toggle.textContent='Свернуть';}
  else{body.hidden=true;card.classList.add('closed');toggle.textContent='Открыть';}
 };
 card.classList.add('closed');
 // интервью и карточки открываем сразу после вставки в документ (см. mountBoard)
 card.dataset.autoOpen=['cards','interview'].includes(a.type)?'1':'0';
 if(a.type!=='cards'&&a.type!=='interview'&&a.type==='kahoot'&&(a.items||[]).length<=3)card.classList.add('wide');
 return card;
}
function renderBoard(){
 $$('.bCard').forEach(c=>{try{c.__draw&&c.__draw()}catch(e){}});
}
function boardHTML(){
 const groups=lessonGroups();
 let n=0;
 return `<div class="boardHead"><h1>${esc(L.head||L.title)}</h1><p>${esc(L.goal||'')}</p>
 <div class='row'><button class='pBtn' type='button' id='boardAll'>Развернуть всё</button><button class='pBtn' type='button' id='boardNone'>Свернуть всё</button></div></div>
 ${groups.map(g=>`<section class="boardGroup"><h2 class="boardTitle">${esc(g.title)} <small>${esc(g.hint)}</small></h2><div class="boardGrid" data-group="${g.id}"></div></section>`).join('')}
 ${L.footer?`<details class="edu-homework"><summary>Домашнее задание и материалы</summary><p class="lNote">${L.footer}</p></details>`:''}`;
}
function mountBoard(){
 __board=true;
 const main=$('#main');
 main.innerHTML=boardHTML();
 main.classList.add('boardOn');
 const boxes=[...main.querySelectorAll('.boardGrid')];
 const groups=lessonGroups();
 let n=0;
 groups.forEach((g,gi)=>{
  const box=boxes[gi];if(!box)return;
  g.acts.forEach(x=>box.append(boardCard(x,++n)));
 });
 $$('.bCard[data-auto-open="1"]').forEach(c=>{const t=c.querySelector('.bToggle');c.__draw();c.querySelector('.bBody').hidden=false;c.classList.remove('closed');t.textContent='Свернуть';});
 const all=$('#boardAll'),none=$('#boardNone');
 if(all)all.onclick=()=>$$('.bCard').forEach(c=>{const t=c.querySelector('.bToggle');if(c.querySelector('.bBody').hidden){c.__draw();c.querySelector('.bBody').hidden=false;c.classList.remove('closed');t.textContent='Свернуть';}});
 if(none)none.onclick=()=>$$('.bCard').forEach(c=>{c.querySelector('.bBody').hidden=true;c.classList.add('closed');c.querySelector('.bToggle').textContent='Открыть';});
}
function home(){
 clearLayouts();clearT();unbig();cur=-1;standalone=false;__board=false;$('#lessonHome').style.display='none';$('#mini').style.display='none';
 if(L.eduWorkspace){$('#main').innerHTML=workspaceHTML();Array.from(document.querySelectorAll('[data-edu-id]')).forEach(b=>b.onclick=()=>{selectEducationLesson(b.dataset.eduId);open(+b.dataset.eduI)});scrollTo(0,0);return;}
 mountBoard();
}
function open(i,solo=false){
 clearLayouts();clearT();unbig();standalone=solo;__board=false;const g=eduGroup(L),st=steps(L);if(g&&!solo&&g.indices.includes(i))i=Math.min(...g.indices);const pos=st.findIndex(x=>x.i===(g&&g.indices.includes(i)?Math.min(...g.indices):i));cur=i;const a=L.acts[i];if(!a)return;
 $('#lessonHome').style.display='';$('#mini').style.display='';
 Array.from(document.querySelectorAll('#mini button')).forEach(b=>b.classList.toggle('on',+b.dataset.i===(st[pos]?.i??i)));
 $('#main').innerHTML=`<section class="act k-${a.kind}" id="act"><div class="aHead"><span class="mech">${esc(a.mech||KIND[a.kind])}</span>${a.ege?`<span class="ege">${esc(a.ege)}</span>`:''}<h2>${esc(a.title)}</h2><span class="sp"></span><span class="cnt" id="cnt"></span>
 ${isEdu()?`<button class="pBtn edu-step" id="eduPrev" ${pos<=0?'disabled':''} title="Предыдущее упражнение">←</button><button class="pBtn edu-step" id="eduNext" ${pos>=st.length-1?'disabled':''} title="Следующее упражнение">→</button>`:''}<button class="iconBtn" id="restart" title="Сначала">${ICON.restart}</button><button class="iconBtn" id="big" title="Развернуть / свернуть">${ICON.expand}</button></div>
 ${a.pred?`<div class="pred"><i>Prediction</i><span>${esc(a.pred)}</span></div>`:''}<div id="body"></div>
 ${a.keys?`<div style="margin-top:10px"><button class="keysBtn" id="keysBtn">Ключи</button><div class="keys" id="keys">${a.keys}</div></div>`:''}</section>`;
 $('#restart').onclick=()=>open(i,solo);$('#big').onclick=toggleBig;if(isEdu()){$('#eduPrev').onclick=()=>{if(pos>0)open(st[pos-1].i)};$('#eduNext').onclick=()=>{if(pos<st.length-1)open(st[pos+1].i)}}
 if(a.keys)$('#keysBtn').onclick=()=>$('#keys').classList.toggle('on');
 const group=solo?null:pairedLanguageActivities(L.acts);
 if(group&&group.indices.includes(i)){renderLanguagePair(group,i,$('#body'));if(isEdu()){const game=group.left.find(({a})=>a.timer);if(game){const b=document.createElement('button');b.className='pBtn';b.textContent='Speed Game';b.onclick=()=>open(game.i,true);$('.aHead .sp').before(b);}}}else if(isEdu()||!renderSpeakingPair(a,i,$('#body'))){const f=a.render||TYPES[a.type];if(f)f(a,$('#body'));else $('#body').textContent='Тип задания не найден: '+a.type;}
 if(solo&&isEdu()&&g){const b=document.createElement('button');b.className='pBtn';b.textContent='Грамматика + лексика';b.onclick=()=>open(i);$('.aHead .sp').before(b);}
 if(a.keys){const keys=$('#keys');$('#keysBtn').onclick=()=>{const dialog=document.createElement('dialog');dialog.className='lesson-keys-dialog';dialog.innerHTML='<form method="dialog"><button class="pBtn">Закрыть</button></form><h3>Ключи для учителя</h3>'+keys.innerHTML;document.body.append(dialog);dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.showModal()};}
 scrollTo(0,0);
}
function toggleBig(){const act=$('#act');const on=act.classList.toggle('big');document.body.classList.toggle('bigOn',on)}
function unbig(){const act=$('#act');if(act)act.classList.remove('big');document.body.classList.remove('bigOn')}
let __scope=null;
const setCnt=t=>{const c=(__scope&&__scope.querySelector('.bHead .cnt'))||$('#cnt');if(c&&(!__scope||__scope.contains(c)))c.innerHTML=t};

/* ---------- types ---------- */
const TYPES={};

/* Quizlet cards: items [front, back, example] */
TYPES.cards=function(a,el,paired=false){
 let i=0;const it=a.shuffle===false?a.items:shuf(a.items);
 const sp=paired?[]:L.acts.map((x,k)=>({x,k})).filter(o=>/Устное/.test(o.x.ege||'')&&o.k!==cur);
 el.innerHTML=`<div class="qz"><div><div class="qzCard" id="qc"><div class="qzIn"><div class="qzF" id="qf"></div><div class="qzB" id="qb"></div></div></div>
 <div class="row qzRow"><button class="pBtn" id="qp">←</button><span class="cnt" id="qn"></span><button class="pBtn" id="qflip">Перевернуть</button><button class="pBtn" id="qsay">Listen</button><button class="pBtn" id="qx">→</button></div></div>
 <div class="qzSide">${sp.length?`<div class="spBox"><i>Speaking</i>${sp.map(o=>`<button class="spBtn k-${o.x.kind}" data-k="${o.k}"><b>${esc(o.x.ege)}</b>${esc(o.x.title)}</button>`).join('')}</div>`:''}</div></div></div>`;
 const show=()=>{const x=it[i];$('#qc').classList.remove('flip');setCnt((i+1)+' / '+it.length);$('#qf').textContent=x[0];$('#qb').innerHTML=esc(x[1])+(x[2]?`<small>${esc(x[2])}</small>`:'');$('#qn').textContent=(i+1)+' / '+it.length};
 $('#qc').onclick=()=>$('#qc').classList.toggle('flip');$('#qflip').onclick=()=>$('#qc').classList.toggle('flip');
 $('#qp').onclick=()=>{i=(i-1+it.length)%it.length;show()};$('#qx').onclick=()=>{i=(i+1)%it.length;show()};
 $('#qsay').onclick=()=>say(it[i][0]);
 $$('.spBtn[data-k]',el).forEach(b=>b.onclick=()=>open(+b.dataset.k));
 show();
};
function say(t){try{const S=window.speechSynthesis;if(!S)return;S.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-GB';u.rate=.9;
 const v=S.getVoices().filter(v=>/en-GB/i.test(v.lang));u.voice=v.find(v=>/Natural|Online|Google UK/i.test(v.name))||v[0]||null;S.speak(u)}catch(e){}}
/* Interview: one card at a time, question only sounds; text on the back; 40 s ring */
TYPES.interview=function(a,el){
 let v=0,q=0,left=40,run=null;const V=a.variants;
 el.innerHTML=`<div class="iv"><div><div class="ring" id="ring"><div><span><b id="sec">40</b><small>секунд</small></span></div></div></div>
 <div><div class="ivCard${V.some(v=>v.qs.some(q=>q.model))?' has-model':''}" id="ivc"><div class="qzIn"><div class="ivF" id="ivFront"><b id="qnum">1</b><span class="ivAsk">Нажми Play</span></div><div class="ivB" id="ivBack" aria-hidden="true"><div class="ivQuestion" id="qtext"></div><div class="ivModel" id="ivModel" hidden><span>Sample answer</span><p id="ivAnswer"></p></div></div></div></div>
 <div class="ctl"><select id="vsel"${V.length<2?' hidden':''}>${V.map((x,k)=>`<option value="${k}">${esc(x.name)}</option>`).join('')}</select><select id="qsel"></select>
 <button id="intro">Intro</button><button class="main" id="play">Play</button><button id="pauseIv" type="button" disabled>Pause</button><button id="replay">Replay</button><button id="stop">Stop</button></div>
 <div class="ctl"><button id="prev">← Назад</button><button id="flip">Перевернуть карточку</button><button id="next">Вперёд →</button></div></div></div>`;
 const au=new Audio(), pauseIv=$('#pauseIv');let utterance=null, speechRun=0;const stopSpeech=()=>{speechRun++;utterance=null;try{window.speechSynthesis?.cancel()}catch{}};layoutClosers.push(stopSpeech);
 const syncPause=()=>{if(utterance){pauseIv.disabled=false;return}pauseIv.disabled=!au.getAttribute('src')||au.ended;pauseIv.textContent=pauseIv.disabled||!au.paused?'Pause':'Resume';};
 au.addEventListener('play',syncPause);au.addEventListener('pause',syncPause);
 pauseIv.onclick=()=>{if(utterance){const s=window.speechSynthesis;if(s.paused){s.resume();pauseIv.textContent='Pause'}else{s.pause();pauseIv.textContent='Resume'}return}if(au.paused)au.play().catch(()=>{});else au.pause();};
 const ring=p=>{$('#ring').style.setProperty('--p',p)};
 const stopT=()=>{if(run){clearInterval(run);run=null}};
 const startT=()=>{stopT();left=40;$('#sec').textContent=40;ring(100);const t0=Date.now();run=every(()=>{left=40-(Date.now()-t0)/1000;$('#sec').textContent=Math.max(0,Math.ceil(left));ring(Math.max(0,left/40*100));if(left<=0)stopT()},100)};
 const fillSel=()=>{$('#qsel').innerHTML=V[v].qs.map((x,k)=>`<option value="${k}">Вопрос ${k+1}</option>`).join('')};
 const resetFlip=()=>{const card=$('#ivc');card.classList.remove('flip');$('#ivFront').setAttribute('aria-hidden','false');$('#ivBack').setAttribute('aria-hidden','true');$('#flip').setAttribute('aria-pressed','false');$('#flip').textContent='Перевернуть карточку'};
 const show=()=>{stopSpeech();stopT();au.pause();au.removeAttribute('src');au.load();syncPause();resetFlip();$('#qnum').textContent=q+1;$('#qtext').textContent=V[v].qs[q].text;$('#ivAnswer').textContent=V[v].qs[q].model||'';$('#ivModel').hidden=!V[v].qs[q].model;$('#qsel').value=q;$('#sec').textContent=40;ring(100);setCnt((q+1)+' / '+V[v].qs.length)};
 const play=(src,words)=>{stopSpeech();au.pause();if(src){au.src=src;au.currentTime=0;au.play().catch(()=>{});return}au.removeAttribute('src');au.load();const s=window.speechSynthesis;if(!s||!window.SpeechSynthesisUtterance){return}const runId=speechRun;const u=new SpeechSynthesisUtterance(words);u.lang='en-GB';u.rate=.88;const voices=s.getVoices();const voice=voices.find(v=>v.lang==='en-GB'&&/Daniel|George|Ryan|Thomas/i.test(v.name))||voices.find(v=>v.lang==='en-GB');if(voice)u.voice=voice;utterance=u;pauseIv.disabled=false;pauseIv.textContent='Pause';u.onend=()=>{if(runId!==speechRun)return;utterance=null;syncPause();if(au.dataset.q==='1')startT()};u.onerror=()=>{if(runId!==speechRun)return;utterance=null;syncPause();setCnt('Речь недоступна — попробуй Play ещё раз')};s.speak(u)};
 au.onended=()=>{syncPause();if(au.dataset.q==='1')startT()};
 const playQuestion=()=>{resetFlip();au.dataset.q='1';stopT();$('#sec').textContent=40;ring(100);const question=V[v].qs[q];play(question.audio||(!window.speechSynthesis?question.sourceAudio:null),question.text)};
 $('#play').onclick=playQuestion;
 $('#replay').onclick=playQuestion;
 $('#intro').onclick=()=>{au.dataset.q='0';stopT();play(V[v].intro,'You are going to give an interview. Answer five questions. You have forty seconds to answer each question.')};
 $('#stop').onclick=()=>{stopSpeech();au.pause();au.removeAttribute('src');au.load();syncPause();stopT();$('#sec').textContent=40;ring(100);};
 $('#flip').onclick=()=>{const flipped=$('#ivc').classList.toggle('flip');$('#ivFront').setAttribute('aria-hidden',String(flipped));$('#ivBack').setAttribute('aria-hidden',String(!flipped));$('#flip').setAttribute('aria-pressed',String(flipped));$('#flip').textContent=flipped?'Скрыть ответ':'Перевернуть карточку'};
 $('#prev').onclick=()=>{if(q>0){q--;show()}};$('#next').onclick=()=>{if(q<V[v].qs.length-1){q++;show()}};
 $('#vsel').onchange=e=>{v=+e.target.value;q=0;fillSel();show()};$('#qsel').onchange=e=>{q=+e.target.value;show()};
 window.__au=au;fillSel();show();
};


let layoutClosers=[];
function clearLayouts(){for(const close of layoutClosers)close();layoutClosers=[];}
function pagerFor(sheet, slot, items, sticky){
 const nav=document.createElement('div');nav.className='compact-pager';nav.hidden=true;
 const prev=document.createElement('button'),next=document.createElement('button'),label=document.createElement('span');
 prev.type=next.type='button';prev.textContent='←';next.textContent='→';prev.setAttribute('aria-label','Предыдущая часть');next.setAttribute('aria-label','Следующая часть');
 nav.append(prev,label,next);slot.append(nav);
 let pages=[],at=0;
 function paint(){items.forEach((item,i)=>item.hidden=!pages[at]?.includes(i));nav.hidden=pages.length<2;prev.disabled=at===0;next.disabled=at>=pages.length-1;label.textContent=(at+1)+' / '+pages.length;sheet.scrollTop=0;}
 function measure(){
  if(!sheet.isConnected)return;
  const keep=pages[at]?.[0]??0;at=0;
  if(!window.matchMedia('(min-width:761px)').matches||sheet.clientHeight<45){pages=[items.map((_,i)=>i)];paint();return;}
  items.forEach(el=>el.hidden=true);pages=[[]];
  items.forEach((el,i)=>{
   let current=pages[pages.length-1];el.hidden=false;
   if(sheet.scrollHeight>sheet.clientHeight+1&&current.length){current.forEach(n=>items[n].hidden=true);current=[];pages.push(current);}
   current.push(i);
  });
  const retained=pages.findIndex(p=>p.includes(keep));if(retained>=0)at=retained;paint();
 }
 prev.onclick=()=>{if(at>0){at--;paint();}};next.onclick=()=>{if(at+1<pages.length){at++;paint();}};
 const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(measure):{disconnect(){}};if(ro.observe)ro.observe(sheet);
 let raf=requestAnimationFrame(measure);
 const close=()=>{cancelAnimationFrame(raf);ro.disconnect();nav.remove();};
 layoutClosers.push(close);
 return {measure,close};
}
function renderSpeakingPair(a,i,host){
 if(__board)return false;
 if(a.type!=='cards'&&a.type!=='interview')return false;
 const nearest=type=>L.acts.map((x,k)=>({x,k})).filter(o=>o.x.type===type&&!o.x.render).sort((a,b)=>Math.abs(a.k-i)-Math.abs(b.k-i))[0];
 const cards=a.type==='cards'?a:nearest('cards')?.x, interview=a.type==='interview'?a:nearest('interview')?.x;
 if(!cards||!interview||cards.render||interview.render)return false;
 const h2=$('.aHead h2'),mechEl=$('.aHead .mech');if(h2)h2.textContent='Topic Vocabulary · Interview';if(mechEl)mechEl.textContent='Speaking';
 host.innerHTML='<div class="master-speaking"><section class="master-panel"><h3>'+esc(cards.title)+'</h3><div id="master-vocab"></div></section><section class="master-panel"><h3>'+esc(interview.title)+'</h3><p class="master-statement"><b>Task:</b> Listen and answer each question. You have 40 seconds per answer. Give two or three sentences.</p><div id="master-interview"></div></section></div>';
 TYPES.cards(cards,$('#master-vocab'),true);
 TYPES.interview(interview,$('#master-interview'));
 return true;
}
/* Kahoot: one question at a time, options in 2 columns. items {q (with ___), a, d[], x?, root?} */
TYPES.kahoot=function(a,el){
 const items=(a.shuffle===false?a.items:shuf(a.items)).map(x=>Object.assign({},x,{o:shuf([x.a].concat(x.d))}));
 let i=0,score=0;const ans=[];
 el.innerHTML=`<div id="kq"><div class="qbox"><div class="qtext" id="qt"></div>${a.root?'<div class="root" id="qr"></div>':''}</div>${a.timer?'<div class="timer"><i id="tb"></i></div>':''}
 <div class="opts" id="ops"></div><div class="expl" id="ex"></div><div class="qnav"><button id="pv">←</button><button class="main" id="nx">Next question →</button></div></div><div id="kd"></div>`;
 const fill=(x,w,bad)=>{$('#qt').innerHTML=esc(x.q).replace('___',`<span class="gap${bad?' bad':''}">${w?esc(w):'&nbsp;'}</span>`)};
 function show(){
  clearT();const x=items[i],st=ans[i];setCnt(`<span class="sc">★ ${score}</span> · ${i+1} / ${items.length}`);
  if(a.root)$('#qr').textContent=x.root;fill(x,st?x.a:'');
  $('#ops').innerHTML=x.o.map((o,k)=>`<button class="opt" data-k="${k}"><span class="l">${'ABCD'[k]}</span>${esc(o)}</button>`).join('');
  $('#ex').classList.toggle('on',!!(st&&x.x));$('#ex').textContent=x.x||'';
  $('#pv').disabled=i===0;$('#nx').textContent=i===items.length-1?'See result':'Next question →';
  $$('#ops .opt').forEach(b=>{const o=x.o[+b.dataset.k];if(st){b.disabled=true;if(o===x.a)b.classList.add('ok');else if(o===st)b.classList.add('no')}else b.onclick=()=>answer(o)});
  if(a.timer&&!st){const T=a.timer*1000,t0=Date.now();every(()=>{const p=1-(Date.now()-t0)/T;$('#tb').style.width=Math.max(0,p*100)+'%';if(p<=0)answer('—')},60)}else if(a.timer)$('#tb').style.width='0%';
 }
 function answer(o){if(ans[i])return;clearT();ans[i]=o;if(o===items[i].a)score++;show()}
 function result(){
  clearT();$('#kq').style.display='none';const wrong=items.map((x,k)=>({x,o:ans[k]})).filter(r=>r.o!==r.x.a);
  $('#kd').innerHTML=`<div class="done"><h3>Result</h3><b class="big">${score} / ${items.length}</b>${wrong.length?`<ul>${wrong.map(r=>`<li>${esc(r.x.q).replace('___',r.o&&r.o!=='—'?`<s>${esc(r.o)}</s> `:'')} <em>${esc(r.x.a)}</em></li>`).join('')}</ul>`:'<p>Без ошибок.</p>'}
  <div class="qnav"><button class="main" id="again">Play again</button></div></div>`;$('#again').onclick=()=>open(cur,standalone);
 }
 $('#pv').onclick=()=>{if(i>0){i--;show()}};$('#nx').onclick=()=>{if(i<items.length-1){i++;show()}else result()};
 show();
};

/* FIPI continuous text: texts [{title, items:[[sentence with ___, ROOT, answer]]}] ; gap opens on click */
TYPES.fipi=function(a,el){
 let t=0;const T=a.texts.map(x=>x.src?fromBank(x.src,x.title,x.first):x);
 const drafts=T.map(()=>Object.create(null));
 const normalize=v=>String(v??'').toUpperCase().replace(/\s+/g,'').replace(/[’‘]/g,"'");
 el.innerHTML='<div class="fTabs" id="ft"></div><div id="fb" class="program-fipi-screen"></div><div class="qnav program-fipi-footer"><span id="fresult" role="status"></span><button class="main" id="fcheck">Проверить задание</button></div>';
 if(a.keys){const keys=$('#keysBtn');if(keys)keys.parentElement.hidden=true;}
 $('#ft').innerHTML=T.length>1?T.map((x,k)=>`<button data-k="${k}">${esc(x.title)}</button>`).join(''):'';
 $('#ft').hidden=T.length<2;
 $$('#ft button').forEach(b=>b.onclick=()=>{t=+b.dataset.k;show()});
 function show(){
  $$('#ft button').forEach(b=>b.classList.toggle('on',+b.dataset.k===t));
  const x=T[t];let n=x.first||a.first||19;
  const rows=x.items.map((r,i)=>{
   const [before,...rest]=r[0].split('___');
   const number=r[1]?n++:'';
   const control=rest.length&&r[1]?EgeWritten.el('input','program-fipi-input'):null;
   if(control){
    control.type='text';control.autocomplete='off';control.spellcheck=false;control.setAttribute('aria-label','Ответ '+number);
    control.value=drafts[t][i]||'';control.dataset.item=i;
    control.oninput=()=>{drafts[t][i]=control.value;control.classList.remove('ok','bad');$('#fresult').textContent='';};
   }
   return {number,before,after:rest.join('___'),base:r[1]?'('+r[1]+')':'',control};
  });
  const task=a.ege==='25–29'||(x.first||a.first||19)>=25?'25–29':'19–24';
  $('#fb').replaceChildren(EgeWritten.render(task,{title:x.title,rows,paragraphSize:3}));
  $('#fresult').textContent='';
  setCnt(T.length>1?(t+1)+' / '+T.length:'');
 }
 $('#fcheck').onclick=()=>{
  const inputs=$$('#fb .program-fipi-input');let correct=0,filled=0;
  inputs.forEach(input=>{
   const answer=T[t].items[Number(input.dataset.item)][2];
   const value=normalize(input.value);if(value)filled++;
   const ok=value!==''&&normalize(answer)===value;
   if(ok)correct++;
   input.classList.toggle('ok',ok);input.classList.toggle('bad',!ok&&value!=='');
  });
  $('#fresult').textContent='Верно: '+correct+' / '+inputs.length+(filled<inputs.length?' · Заполнено: '+filled+' / '+inputs.length:'');
 };
 show();
};

/* MASTER: grammar and vocabulary in two independent panels on one screen. */
function pairedLanguageActivities(acts){
 const entries=acts.map((a,i)=>({a,i})).filter(({a})=>['gram','vocab'].includes(a.kind)&&['fipi','kahoot','sort'].includes(a.type));
 let left=entries.filter(({a})=>a.kind==='gram'),right=entries.filter(({a})=>a.kind==='vocab');
 if(!left.length){left=right.filter(({a})=>a.ege==='25–29');right=right.filter(({a})=>a.ege!=='25–29');}
 if(!left.length||!right.length)return null;
 return {left,right,indices:[...left,...right].map(x=>x.i)};
}
function renderLanguagePair(group,current,host){
 const node=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;};
 const norm=v=>String(v??'').toUpperCase().replace(/\s+/g,'').replace(/[’‘]/g,"'");
 const aHead=$('.aHead h2');if(aHead)aHead.textContent='Грамматика и лексика';
 const mech=$('.aHead .mech');if(mech)mech.textContent='ЕГЭ';
 const badge=$('.aHead .ege');if(badge)badge.hidden=true;
 const pred=$('.pred');if(pred)pred.hidden=true;
 const keys=$('#keysBtn');if(keys)keys.parentElement.hidden=true;
 const wrap=node('div','language-pair');
 function makeSide(entries,label){
  const pane=node('section','language-pane'),top=node('div','language-pane-top'),heading=node('strong','',label),tabs=node('div','language-tabs'),sheet=node('div','language-sheet'),footer=node('div','language-footer'),status=node('span','language-status'),check=node('button','language-check','Проверить раздел');
  check.type='button';status.setAttribute('role','status');top.append(heading,tabs);footer.append(status,check);pane.append(top,sheet,footer);
  const variants=entries.flatMap(({a,i})=>a.type==='fipi'?a.texts.map((x,j)=>({a,i,j,x:x.src?fromBank(x.src,x.title,x.first):x})): [{a,i,j:0}]);
  const drafts=variants.map(()=>Object.create(null));const choices=variants.map(v=>v.a.type==='kahoot'?v.a.items.map(q=>shuf([q.a,...q.d])):null);
  let active=Math.max(0,variants.findIndex(v=>v.i===current)),controls=[],pager=null;
  function render(){
   if(pager){pager.close();pager=null;}const v=variants[active],a=v.a,d=drafts[active];controls=[];sheet.replaceChildren();status.textContent='';
   [...tabs.children].forEach((b,k)=>{b.classList.toggle('on',k===active);b.setAttribute('aria-pressed',String(k===active));});
   const title=node('h3','',v.x?.title||a.title);sheet.append(title);
   function field(key,number,answer,options){
    const e=node(options?'select':'input','language-input');e.setAttribute('aria-label','Ответ '+number);
    if(options)e.append(new Option('…',''),...options.map(s=>new Option(s,s)));
    else{e.type='text';e.autocomplete='off';e.spellcheck=false;}
    e.value=d[key]||'';e.addEventListener('input',()=>{d[key]=e.value;e.classList.remove('ok','bad');status.textContent='';});
    e.addEventListener('change',()=>{d[key]=e.value;e.classList.remove('ok','bad');status.textContent='';});
    controls.push({e,answer});return e;
   }
   function gap(number,key,answer,base,options){
    const g=node('span','language-gap');g.append(node('b','language-number',number),field(key,number,answer,options));
    if(base)g.append(node('b','language-base','('+base+')'));return g;
   }
   if(a.type==='fipi'){
    let n=v.x.first||a.first|| (a.ege==='25–29'?25:19),p;
    v.x.items.forEach((r,j)=>{
     if(j%3===0){p=node('p','language-paragraph');sheet.append(p);}else p.append(' ');
     const [before,...rest]=r[0].split('___');p.append(before);
     if(rest.length&&r[1])p.append(gap(n++,j,r[2],r[1]));
     else if(rest.length)p.append('___');
     p.append(rest.join('___'));
    });
   }else if(a.type==='kahoot'){
    a.items.forEach((q,j)=>{
     const p=node('p','language-question'),[before,...rest]=q.q.split('___'),num=j+1;
     p.append(node('b','language-number',num),' '+before);
     const input=field(j,num,q.a,q.root?null:choices[active][j]);p.append(input);
     if(q.root)p.append(node('b','language-base','('+q.root+')'));
     if(rest.length)p.append(rest.join('___'));sheet.append(p);
    });
   }else if(a.type==='sort'){
    a.items.forEach((q,j)=>{const p=node('p','language-question');p.append(node('b','language-number',j+1),' ',field(j,j+1,a.cols[q[1]],a.cols),' '+q[0]);sheet.append(p);});
   }
   sheet.scrollTop=0;
   pager=pagerFor(sheet,footer,[...sheet.children].slice(1),title);
  }
  variants.forEach((v,k)=>{const b=node('button','',v.x?.title||v.a.title);b.type='button';b.onclick=()=>{active=k;render();};tabs.append(b);});
  if(variants.length===1)tabs.hidden=true;
  check.onclick=()=>{let correct=0,filled=0;controls.forEach(({e,answer})=>{const val=norm(e.value),ok=!!val&&val===norm(answer);if(val)filled++;if(ok)correct++;e.classList.toggle('ok',ok);e.classList.toggle('bad',!!val&&!ok);});status.textContent='Верно: '+correct+' / '+controls.length+(filled<controls.length?' · заполнено '+filled:'');};
  render();return pane;
 }
 wrap.append(makeSide(group.left,group.left.every(v=>v.a.kind==='vocab')?'Словообразование':'Грамматика'),makeSide(group.right,'Лексика и словообразование'));
 host.replaceChildren(wrap);setCnt('');
}

function fromBank(sec,title,first){
 const B=window.FIPI_EXAM&&window.FIPI_EXAM[sec];const x=B&&B.find(y=>y.title===title);
 if(!x)return {title:title+' (не найден)',items:[]};
 return {title:x.title.split(' / ')[0]+(x.title.includes(' / ')?' / '+x.title.split(' / ')[1]:''),first:first,items:x.q.map(r=>[r[0],r[1],fixCase(r[2])])};
}
function fixCase(s){return String(s).replace(/^(arespoken|isspoken|wasbuilt|werebuilt)$/i,m=>m)}

/* Gap match: text with [A]..; parts []; key {A:n} */
TYPES.gapmatch=function(a,el){
 let sel=null,done=0;const N=Object.keys(a.key).length;
 el.innerHTML='<div class="master-reading"><section class="master-panel"><h3>'+esc(a.textTitle||'Reading')+'</h3><div class="master-passage read" id="gt"></div><div class="reading-footer"></div></section><section class="master-panel"><h3>Варианты ответа</h3><div id="gp" class="master-part-list"></div></section></div>';
 const passage=$('#gt'), choiceList=$('#gp');
 a.text.forEach(p=>{const el=document.createElement('p');el.innerHTML=esc(p).replace(/\[([A-G1-9])\]/g,(_,g)=>'<button type="button" class="gbtn slot" data-g="'+g+'">'+g+'</button>');passage.append(el);});
 a.parts.forEach((part,k)=>{const b=document.createElement('button');b.type='button';b.className='part';b.dataset.n=k+1;b.innerHTML='<b class="pn">'+esc(a.partLabels?a.partLabels[k]:k+1)+'</b>'+esc(part);choiceList.append(b);});
 const readPager=pagerFor(passage,$('.reading-footer'),[...passage.children]);
 const cnt=()=>setCnt(done+' / '+N);cnt();
 $$('#gt .slot').forEach(s=>s.onclick=()=>{if(s.classList.contains('fill'))return;$$('#gt .slot').forEach(x=>x.classList.remove('sel','on'));s.classList.add('sel','on');sel=s});
 $$('#gp .part').forEach(b=>b.onclick=()=>{
  if(!sel){const first=$$('#gt .slot').find(s=>!s.classList.contains('fill')&&!s.closest('[hidden]'));if(first){first.classList.add('sel','on');sel=first}else return}
  const g=sel.dataset.g,n=+b.dataset.n;
  if(a.key[g]===n){sel.classList.remove('sel','on');sel.classList.add('fill','ok');sel.textContent=a.parts[n-1];b.classList.add('used');sel=null;done++;cnt();readPager.measure()}
  else{b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake')}
 });
};

/* Listening: audio + kahoot questions with explanation */

function renderEducationListening(a,host){
 const items=a.items.map(x=>({x,options:shuf([x.a,...x.d])})),answers=items.map(()=>null);
 const first=a.ege==='3–9'?3:1;
 host.innerHTML='<div class="master-listen edu-listen"><div class="master-player"><button class="pBtn" id="eduAudioPlay" type="button">Play</button><span id="eduAudioTime">0:00 / 0:00</span><input id="eduAudioSeek" type="range" min="0" max="1" step="0.05" value="0" aria-label="Положение записи" disabled><button id="eduAudioStart" class="pBtn" type="button">С начала</button><audio id="eduAudioTrack" preload="metadata"></audio></div><div class="edu-listen-grid" id="eduListenGrid"></div><div class="edu-listen-bottom"><button id="eduListenCheck" class="pBtn" type="button">Проверить ответы</button><button id="eduListenReset" class="pBtn" type="button">Сбросить ответы</button><span id="eduListenScore" role="status"></span></div></div>';
 const audio=$('#eduAudioTrack'),seek=$('#eduAudioSeek'),play=$('#eduAudioPlay'),status=$('#eduListenScore');
 audio.src=a.audio;
 function update(){if(!audio.isConnected)return;const valid=Number.isFinite(audio.duration)&&audio.duration>0;seek.disabled=!valid;seek.max=valid?audio.duration:1;seek.value=audio.currentTime||0;$('#eduAudioTime').textContent=fmt(audio.currentTime||0)+' / '+fmt(valid?audio.duration:0);play.textContent=audio.paused?'Play':'Pause';}
 ['loadedmetadata','durationchange','timeupdate','play','pause','ended'].forEach(event=>audio.addEventListener(event,update));
 audio.addEventListener('error',()=>{if(audio.isConnected)$('#eduAudioTime').textContent='Аудио недоступно'});
 play.onclick=()=>{if(audio.paused)audio.play().catch(()=>{if(audio.isConnected)$('#eduAudioTime').textContent='Не удалось запустить аудио'});else audio.pause()};
 seek.oninput=()=>{if(Number.isFinite(audio.duration))audio.currentTime=+seek.value};
 $('#eduAudioStart').onclick=()=>{if(Number.isFinite(audio.duration))audio.currentTime=0;update()};
 const grid=$('#eduListenGrid');
 grid.innerHTML=items.map(({x,options},i)=>'<section class="edu-listen-question"><label for="eduListen'+i+'"><b>'+(first+i)+'.</b> '+esc(x.q)+'</label><select id="eduListen'+i+'" data-i="'+i+'"><option value="">Выберите ответ…</option>'+options.map((o,j)=>'<option value="'+j+'">'+(j+1)+'. '+esc(o)+'</option>').join('')+'</select><details class="edu-listen-explanation" hidden><summary>Разбор ответа</summary><p></p></details></section>').join('');
 const fields=Array.from(document.querySelectorAll('#eduListenGrid select'));
 function progress(){setCnt(answers.filter(x=>x!==null).length+' / '+items.length)}
 fields.forEach((field,i)=>field.onchange=()=>{answers[i]=field.value===''?null:+field.value;field.classList.remove('ok','bad');field.closest('section').querySelector('details').hidden=true;status.textContent='';progress()});
 $('#eduListenCheck').onclick=()=>{let correct=0,filled=0;fields.forEach((field,i)=>{const a=answers[i],item=items[i],ok=a!==null&&item.options[a]===item.x.a;if(a!==null)filled++;if(ok)correct++;field.classList.toggle('ok',ok);field.classList.toggle('bad',a!==null&&!ok);const d=field.closest('section').querySelector('details');d.hidden=a===null;d.open=false;d.querySelector('p').textContent=(ok?'Верно. ':'Правильный ответ: '+item.x.a+'. ')+(item.x.x||'');});status.textContent='Верно: '+correct+' / '+items.length+' · заполнено '+filled};
 $('#eduListenReset').onclick=()=>{answers.fill(null);fields.forEach(f=>{f.value='';f.classList.remove('ok','bad');f.closest('section').querySelector('details').hidden=true});status.textContent='';progress()};
 layoutClosers.push(()=>{audio.pause()});
 progress();
}

TYPES.listen=function(a,host){
 if(isEdu()){renderEducationListening(a,host);return;}
 const items=a.items.map(x=>({x,options:shuf([x.a,...x.d])})),answers=items.map(()=>null);
 let index=0,checked=false;
 host.innerHTML='<div class="master-listen"><div class="master-player"><button class="pBtn" id="audioPlay" type="button">Play</button><span id="audioTime">00:00 / 00:00</span><input id="audioSeek" type="range" min="0" max="1" step="0.05" value="0" aria-label="Положение записи" disabled><button id="audioStart" class="pBtn" type="button">С начала</button><audio id="masterTrack" preload="metadata"></audio></div><div class="master-listen-tabs" id="masterListenNav"></div><section class="master-panel"><h3 id="masterQuestion"></h3><div id="masterOptions" class="master-options"></div><p id="masterAudioFeedback" role="status"></p><div class="master-listen-footer"><button id="masterCheck" class="pBtn" type="button">Проверить ответы</button><button id="masterNext" class="pBtn" type="button">Следующий вопрос →</button></div></section></div>';
 const audio=$('#masterTrack'),seek=$('#audioSeek'),play=$('#audioPlay');audio.src=a.audio;
 function update(){const valid=Number.isFinite(audio.duration)&&audio.duration>0;seek.disabled=!valid;seek.max=valid?audio.duration:1;seek.value=audio.currentTime||0;$('#audioTime').textContent=fmt(audio.currentTime||0)+' / '+fmt(valid?audio.duration:0);play.textContent=audio.paused?'Play':'Pause';}
 ['loadedmetadata','durationchange','timeupdate','play','pause','ended'].forEach(x=>audio.addEventListener(x,update));audio.addEventListener('error',()=>{$('#audioTime').textContent='Аудио недоступно';});
 play.onclick=()=>{if(audio.paused)audio.play().catch(()=>{$('#audioTime').textContent='Не удалось запустить аудио';});else audio.pause();};
 seek.oninput=()=>{if(Number.isFinite(audio.duration))audio.currentTime=+seek.value;};
 $('#audioStart').onclick=()=>{audio.currentTime=0;update();};
 function show(){
  const item=items[index];$('#masterQuestion').textContent=(index+3)+'. '+item.x.q;
  $('#masterListenNav').innerHTML=items.map((_,j)=>'<button type="button" class="pBtn '+(index===j?'on':'')+(answers[j]!==null?' filled':'')+'" data-listen-i="'+j+'" aria-pressed="'+(index===j)+'">'+(j+3)+'</button>').join('');
  $('#masterOptions').innerHTML=item.options.map((o,j)=>'<button type="button" class="master-option '+(answers[index]===j?'sel ':'')+(checked?o===item.x.a?'correct':answers[index]===j?'wrong':'':'')+'" aria-pressed="'+(answers[index]===j)+'" '+(checked?'disabled ':'')+'data-listen-opt="'+j+'"><b>'+(j+1)+'</b><span>'+esc(o)+'</span></button>').join('');
  $('#masterAudioFeedback').textContent=checked?(item.x.x||''):'';
  $('#masterCheck').disabled=checked||!answers.some(x=>x!==null);$('#masterNext').disabled=index>=items.length-1;
  setCnt(checked?items.filter((it,j)=>it.options[answers[j]]===it.x.a).length+' / '+items.length+' верно':answers.filter(x=>x!==null).length+' / '+items.length);
  $$('#masterListenNav button').forEach(b=>b.onclick=()=>{index=+b.dataset.listenI;show();});
  $$('#masterOptions button').forEach(b=>b.onclick=()=>{answers[index]=+b.dataset.listenOpt;show();});
 }
 $('#masterNext').onclick=()=>{if(index<items.length-1){index++;show();}};
 $('#masterCheck').onclick=()=>{checked=true;show();};
 show();
};

/* Error hunter: text with {wrong|right} tokens */
TYPES.errorhunt=function(a,el){
 let found=0;const parts=[];let N=0;
 const html=a.text.split(/(\{[^}]*\})/).map(seg=>{
  const m=seg.match(/^\{([^|]*)\|([^}]*)\}$/);
  if(m){N++;return `<span class="w err" data-fix="${esc(m[2])}">${esc(m[1])||'∧'}</span>`}
  return seg.split(/(\s+)/).map(w=>/\S/.test(w)?`<span class="w">${esc(w)}</span>`:w.replace(/\n/g,'<br>')).join('');
 }).join('');
 el.innerHTML=`<div class="eh" id="eh">${html}</div><div class="qnav"><button id="showAll">Показать все ошибки</button></div>`;
 const cnt=()=>setCnt(`<span class="sc">${found}</span> / ${N} ошибок`);cnt();
 const reveal=w=>{if(w.classList.contains('hit')||w.classList.contains('miss'))return;w.classList.add(w.textContent==='∧'?'hit':'miss');w.insertAdjacentHTML('afterend',`<span class="fix">${esc(w.dataset.fix)}</span>`)};
 $$('#eh .w').forEach(w=>w.onclick=()=>{if(w.classList.contains('err')){if(!w.classList.contains('miss')&&!w.classList.contains('hit')){found++;reveal(w);cnt()}}else{w.classList.remove('no');void w.offsetWidth;w.classList.add('no')}});
 $('#showAll').onclick=()=>$$('#eh .err').forEach(reveal);
};

/* Sort: one item at a time into columns */
TYPES.sort=function(a,el){
 const it=shuf(a.items);let i=0,score=0;
 el.innerHTML=`<div class="qbox"><div class="qtext" id="st" style="text-align:center"></div></div><div class="opts">${a.cols.map((c,k)=>`<button class="opt" data-k="${k}" style="justify-content:center;font-weight:700">${esc(c)}</button>`).join('')}</div>
 <div class="so">${a.cols.map((c,k)=>`<div class="col"><h4>${esc(c)}</h4><div id="sc${k}"></div></div>`).join('')}</div>`;
 const show=()=>{setCnt(`<span class="sc">★ ${score}</span> · ${Math.min(i+1,it.length)} / ${it.length}`);$('#st').textContent=i<it.length?it[i][0]:'Готово';};
 $$('.opts .opt',el).forEach(b=>b.onclick=()=>{if(i>=it.length)return;const k=+b.dataset.k,x=it[i];
  if(k===x[1]){score++;$('#sc'+k).insertAdjacentHTML('beforeend',`<span>${esc(x[0])}</span>`);i++;show()}
  else{b.classList.add('no');after(()=>b.classList.remove('no'),500);$('#sc'+x[1]).insertAdjacentHTML('beforeend',`<span style="outline:2px solid var(--no)">${esc(x[0])}</span>`);i++;show()}});
 show();
};

/* Speaking 4: photos + plan + phrases + timers */
TYPES.speak4=function(a,el){
 el.innerHTML=`<div class="sp4"><div><img src="${esc(a.img)}" alt="Photo 1 and Photo 2"><div class="tmr"><span class="clock" id="clk">2:30</span><button class="main" id="prep">Подготовка 2:30</button><button id="go">Ответ 3:00</button><button id="st">Стоп</button></div></div>
 <div><p style="font-size:16.5px;margin-bottom:8px">${esc(a.task)}</p><ul class="plan">${a.plan.map((p,k)=>`<li><b>${k+1}.</b> ${esc(p)}</li>`).join('')}</ul>${a.phrases?`<div class="chips">${a.phrases.map(p=>`<span>${esc(p)}</span>`).join('')}</div>`:''}</div></div>`;
 clock($('#clk'),{prep:150,go:180});
};
function clock(c,set){let run=null;const start=s=>{if(run)clearInterval(run);const t0=Date.now();c.textContent=fmt(s);run=every(()=>{const l=s-(Date.now()-t0)/1000;c.textContent=fmt(l);if(l<=0){clearInterval(run);c.style.color='var(--red)'}},200);c.style.color=''};
 $('#prep').onclick=()=>start(set.prep);$('#go').onclick=()=>start(set.go);$('#st').onclick=()=>{if(run)clearInterval(run)}}

/* Speaking 2: ad + 4 points, 20 s each, model question opens on click */
TYPES.speak2=function(a,el){
 el.innerHTML=`<div class="s2"><div>${a.img?`<img src="${esc(a.img)}" alt="advertisement">`:`<div class="qbox"><div class="qtext" style="text-align:center;font-weight:700">${esc(a.ad)}</div></div>`}<p style="font-size:15.5px;margin-top:6px">${esc(a.task)}</p></div>
 <div><div class="pts">${a.points.map((p,k)=>`<button class="pt" data-k="${k}"><b>${k+1}) ${esc(p)}</b><em>${esc(a.model[k]||'')}</em><div class="bar"><i></i></div></button>`).join('')}</div></div></div>`;
 $$('.pt',el).forEach(b=>b.onclick=()=>{
  if(b.classList.contains('on')){b.classList.add('show');return}
  $$('.pt',el).forEach(x=>x.classList.remove('on'));clearT();b.classList.add('on');const bar=$('i',b),t0=Date.now();
  every(()=>{const p=(Date.now()-t0)/20000;bar.style.width=Math.min(100,p*100)+'%'},100);
 });
};

/* Headings (reading 10): heads [], texts [{label,text}], key {A:n} */
TYPES.headings=function(a,el){
 let t=0,score=0;const got={};
 el.innerHTML=`<div class="hdTabs" id="ht">${a.texts.map((x,k)=>`<button data-k="${k}">${esc(x.label)}</button>`).join('')}</div>
 <div class="hd"><div class="hdText" id="hx"></div><div class="hdList" id="hl">${a.heads.map((h,k)=>`<button class="part" data-n="${k+1}"><span class="pn">${k+1}</span>${esc(h)}</button>`).join('')}</div></div>`;
 const show=()=>{const x=a.texts[t];$$('#ht button').forEach(b=>{const k=+b.dataset.k;b.classList.toggle('on',k===t);b.classList.toggle('ok',!!got[a.texts[k].label])});
  $('#hx').innerHTML=`<span class="lab">${esc(x.label)}</span><div>${esc(x.text)}</div>${got[x.label]?`<div class="got">${got[x.label]}. ${esc(a.heads[got[x.label]-1])}</div>`:''}`;setCnt(`<span class="sc">${Object.keys(got).length}</span> / ${a.texts.length}`)};
 $$('#ht button').forEach(b=>b.onclick=()=>{t=+b.dataset.k;show()});
 $$('#hl .part').forEach(b=>b.onclick=()=>{const x=a.texts[t],n=+b.dataset.n;if(got[x.label])return;
  if(a.key[x.label]===n){got[x.label]=n;b.classList.add('used');show();const nx=a.texts.findIndex(y=>!got[y.label]);if(nx>-1)after(()=>{t=nx;show()},700)}
  else{b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake')}});
 show();
};

/* Image (EXPERT page) with optional timers & audio */
TYPES.image=function(a,el){
 el.innerHTML=`<div class="imgAct"><img src="${esc(a.img)}" alt="${esc(a.title)}"><div class="side">${a.audio?`<div class="player" style="flex-direction:column;align-items:stretch"><span>${esc(a.audioLabel||'Audio')}</span><audio controls preload="metadata" src="${esc(a.audio)}"></audio></div>`:''}
 ${a.timers?`<div class="box"><div class="tmr" style="margin:0;flex-wrap:wrap"><span class="clock" id="clk">${fmt(a.timers[0])}</span><button class="main" id="prep">${esc(a.tl?a.tl[0]:'Подготовка')}</button><button id="go">${esc(a.tl?a.tl[1]:'Ответ')}</button><button id="st">Стоп</button></div></div>`:''}
 ${a.side?`<div class="box">${a.side}</div>`:''}</div></div>`;
 if(a.timers)clock($('#clk'),{prep:a.timers[0],go:a.timers[1]});
};

/* Sequence: put items in order */
TYPES.sequence=function(a,el){
 let next=0;const pool=shuf(a.items.map((x,i)=>i));
 el.innerHTML=`<div class="ord"><div class="slots">${a.items.map((x,i)=>`<div class="oslot" data-i="${i}"><span class="num">${i+1} · ${esc(x[0])}</span><span class="t"></span></div>`).join('')}</div>
 <div class="pool">${pool.map(i=>`<button class="chip" data-i="${i}">${esc(a.items[i][1])}</button>`).join('')}</div></div>`;
 const cnt=()=>setCnt(next+' / '+a.items.length);cnt();
 $$('.chip',el).forEach(c=>c.onclick=()=>{if(+c.dataset.i===next){const s=$(`.oslot[data-i="${next}"]`,el);s.classList.add('fill');$('.t',s).textContent=c.textContent;c.classList.add('used');next++;cnt()}else{c.classList.remove('shake');void c.offsetWidth;c.classList.add('shake')}});
};

/* Match pairs: left -> right */
TYPES.match=function(a,el){
 let sel=null,done=0;const R=shuf(a.pairs.map((p,i)=>i));
 el.innerHTML=`<div class="mt"><div class="colm">${a.pairs.map((p,i)=>`<button class="mi l" data-i="${i}">${esc(p[0])}</button>`).join('')}</div><div class="colm">${R.map(i=>`<button class="mi r" data-i="${i}">${esc(a.pairs[i][1])}</button>`).join('')}</div></div>`;
 const cnt=()=>setCnt(done+' / '+a.pairs.length);cnt();
 $$('.mi.l',el).forEach(b=>b.onclick=()=>{if(b.classList.contains('pair'))return;$$('.mi.l',el).forEach(x=>x.classList.remove('sel'));b.classList.add('sel');sel=b});
 $$('.mi.r',el).forEach(b=>b.onclick=()=>{if(!sel||b.classList.contains('pair'))return;if(b.dataset.i===sel.dataset.i){b.classList.add('pair');sel.classList.remove('sel');sel.classList.add('pair');sel=null;done++;cnt()}else{b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake')}});
};

/* Link to another trainer on the site */
TYPES.link=function(a,el){
 el.innerHTML=`<div class="linkAct"><p>${a.text||''}</p>${a.links.map(l=>`<a href="${esc(l[1])}" ${l[2]?'target="_blank" rel="noopener"':''}>${esc(l[0])}</a>`).join('')}</div>`;
};
})();
