/* =====================================================================
   ДВИЖОК УРОКА (дизайн Crimes and Criminals). Не менять при создании урока.
   Урок описывается в lesson.js (объект LESSON). Типы шагов: см. README.md.
   ===================================================================== */
(function(){
const $ = (s, r=document) => r.querySelector(s);
const h = (html) => { const t=document.createElement('template'); t.innerHTML=html.trim(); return t.content.firstElementChild; };
const shuffle = a => { a=[...a]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
const norm = s => s.toLowerCase().replace(/[’']/g,"'").replace(/\s+/g,' ').trim();
const L = LESSON; // объявлен в lesson.js
const BASE = L.imgBase ?? 'img/';
const im = p => !p ? '' : (/^(https?:|data:|\/|\.\.?\/)/.test(p) ? p : BASE + p);
const stage = $('#stage');

document.title = L.title || 'Lesson';
$('.brand').innerHTML = L.brand || L.title || '';

function header(tag, text, right=''){ return `<div class="task"><span class="tag">${tag}</span><span>${text}</span><span class="right">${right}</span></div>`; }

/* ---------- navigation ---------- */
const STEPS = L.steps;
let cur = 0; const visited = new Set();
function renderNav(){
  const s=$('#steps'); s.innerHTML='';
  STEPS.forEach((st,i)=>{const b=h(`<button class="${i===cur?'on':''} ${visited.has(i)&&i!==cur?'done':''}">${st.tab}</button>`); b.onclick=()=>go(i); s.appendChild(b);});
  $('#prev').disabled = cur===0;
  $('#next').textContent = cur===STEPS.length-1 ? 'Start again' : 'Next ›';
  const on=s.children[cur]; on && on.scrollIntoView({inline:'center',block:'nearest'});
}
function go(i){
  cur=i; visited.add(i); stage.innerHTML='';
  const st=STEPS[i], f=TYPES[st.type];
  if(f) f(stage, st); else stage.innerHTML=header('Error','Unknown step type: '+st.type);
  renderNav();
}
$('#prev').onclick=()=>cur>0&&go(cur-1);
$('#next').onclick=()=>go(cur===STEPS.length-1?0:cur+1);

/* ---------- shared engines ---------- */
function quiz(el, cfg){
  let order = shuffle(cfg.items.map((_,i)=>i)), qi=0, score=0, streak=0, mistakes=[];
  function draw(){
    if(qi>=order.length) return finish();
    const it = cfg.make(cfg.items[order[qi]]);
    el.innerHTML = header(cfg.tag, cfg.title, `<span class="pill">${qi+1} / ${order.length}</span><span class="pill">Score: ${score}</span>${streak>1?`<span class="pill">Streak ×${streak}</span>`:''}`)
      + `<div class="bar" style="margin-bottom:12px"><i style="width:${qi/order.length*100}%"></i></div>
         <div class="qwrap">${it.img?`<div class="qimg"><img src="${im(it.img)}" alt=""></div>`:''}
         <div class="qbody"><div class="question">${it.q}</div>${it.extra||''}<div class="opts"></div><div class="fb"></div></div></div>`;
    const box=$('.opts',el);
    if(it.oneCol) box.style.gridTemplateColumns='1fr';
    it.options.forEach(o=>{const b=h(`<button class="opt"></button>`); b.textContent=o; b.onclick=()=>answer(b,o,it); box.appendChild(b);});
  }
  function answer(btn,o,it){
    const ok = o===it.correct;
    el.querySelectorAll('.opt').forEach(b=>{b.disabled=true; if(b.textContent===it.correct) b.classList.add('right');});
    if(!ok){ btn.classList.add('wrong'); streak=0; mistakes.push({q:it.plain||it.q, your:o, right:it.correct}); }
    else { streak++; score += 100 + (streak>1? (streak-1)*20 : 0); }
    const last = qi===order.length-1;
    const fb=h(`<div class="row"><div class="feedback ${ok?'ok':'bad'}" style="flex:1">${ok?'<b>Correct!</b> ':'<b>Not quite.</b> The answer is <b>'+it.correct+'</b>. '}${it.explain||''}</div><button class="btn go">${last?'See result':'Next question ›'}</button></div>`);
    $('.fb',el).appendChild(fb);
    $('button',fb).onclick=()=>{qi++; draw();};
    $('.task .right',el).innerHTML=`<span class="pill">${qi+1} / ${order.length}</span><span class="pill">Score: ${score}</span>`;
  }
  function finish(){
    el.innerHTML = header(cfg.tag, cfg.title) + `<div class="result"><div class="score"><div>Your score</div><b>${score}</b><div>${order.length-mistakes.length} of ${order.length} correct</div><button class="btn alt" style="margin-top:auto">Play again</button></div><div class="review"></div></div>`;
    const r=$('.review',el);
    r.innerHTML = mistakes.length ? '<b>Check your mistakes:</b>' + mistakes.map(m=>`<div class="it">${m.q}<br><span class="x">✕ ${m.your}</span> &nbsp; <span class="v">✓ ${m.right}</span></div>`).join('') : '<b>No mistakes. Excellent work!</b>';
    if(cfg.summary) r.insertAdjacentHTML('beforeend', cfg.summary());
    $('.score button',el).onclick=()=>{order=shuffle(order);qi=0;score=0;streak=0;mistakes=[];draw();};
  }
  draw();
}

function gapFill(container, bankWords, bankEl){
  let sel=null;
  const gaps=[...container.querySelectorAll('.gap')];
  function pick(g){ sel=g; gaps.forEach(x=>x.classList.toggle('sel',x===sel)); }
  gaps.forEach(g=>g.onclick=()=>{ if(g.dataset.v){ g.dataset.v=''; g.textContent='      '; syncBank(); } pick(g); });
  shuffle(bankWords).forEach(w=>{const c=h(`<button class="chip"></button>`); c.textContent=w; c.onclick=()=>{
      if(c.classList.contains('used')) return;
      const target = sel && !sel.dataset.v ? sel : gaps.find(g=>!g.dataset.v); if(!target) return;
      target.dataset.v=w; target.textContent=w; target.classList.remove('right','wrong'); syncBank();
      const nx=gaps.find(g=>!g.dataset.v); pick(nx||null);
    }; bankEl.appendChild(c);});
  function syncBank(){ const used=gaps.map(g=>g.dataset.v).filter(Boolean); [...bankEl.querySelectorAll('.chip')].forEach(c=>c.classList.toggle('used',used.includes(c.textContent))); }
  gaps.forEach(g=>{g.textContent='      ';});
  pick(gaps[0]);
  return {
    check(){ let ok=0; gaps.forEach(g=>{ g.classList.remove('right','wrong'); if(!g.dataset.v) return; const r=g.dataset.v===g.dataset.a; g.classList.add(r?'right':'wrong'); if(r) ok++; }); return ok; },
    show(){ gaps.forEach(g=>{g.dataset.v=g.dataset.a; g.textContent=g.dataset.a; g.classList.remove('wrong'); g.classList.add('right');}); syncBank(); },
    total:gaps.length
  };
}
const withGaps = s => s.replace(/\{([^}]+)\}/g,(_,a)=>`<button class="gap" data-a="${a.replace(/"/g,'&quot;')}"></button>`);
const gapWords = list => list.flatMap(s=>[...s.matchAll(/\{([^}]+)\}/g)].map(m=>m[1]));
const subtabs = (list, on, key='m') => `<div class="subtabs">${list.map(([v,t])=>`<button data-${key}="${v}" class="${v==on?'on':''}">${t}</button>`).join('')}</div>`;

/* ---------- step types ---------- */
const TYPES = {

/* Карточки с картинками; клик открывает описание. Кнопка "Show answer" (если есть answer). */
cards(el, st){
  const n=st.items.length, cols=st.cols||(n<=4?n:Math.ceil(n/2)), rows=Math.ceil(n/cols);
  el.innerHTML = header(st.tag, st.title, st.answer?`<button class="btn small alt" id="common">Show answer</button>`:'')
   + `<div class="grid" style="grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},1fr)"></div>
      <div class="feedback ok hidden" id="commonA" style="margin-top:10px;font-size:19px"></div>`;
  const g=$('.grid',el);
  st.items.forEach(f=>{const b=h(`<button class="film"><img src="${im(f.img)}" alt=""><div class="cap">${f.t}</div></button>`); b.onclick=()=>openCard(f); g.appendChild(b);});
  if(st.answer) $('#common',el).onclick=()=>{const a=$('#commonA',el); a.textContent=st.answer; a.classList.toggle('hidden');};
},

/* Таблица слов: угадать пропущенную клетку. */
table(el, st){
  const R=st.rows, C=st.cols;
  const blanks = st.blanks || R.map((_,r)=>[r, r%C.length]);
  const pool = blanks.map(([r,c])=>({r,c,w:R[r][c]}));
  quiz(el,{tag:st.tag, title:st.title, items:pool,
    make(b){
      const row=R[b.r];
      const cells=C.map((name,c)=>{
        if(c===b.c) return `<div class="vcell target"><small>${name}</small>?</div>`;
        const isBlank = blanks.some(([r,cc])=>r===b.r&&cc===c);
        return `<div class="vcell ${isBlank?'blank':''}"><small>${name}</small>${isBlank?'…':row[c]}</div>`;
      }).join('');
      let same = pool.filter(p=>p.w!==b.w && p.c===b.c).map(p=>p.w);
      if(same.length<3) same = same.concat(R.map(r=>r[b.c]).filter(w=>w!==b.w && !same.includes(w)));
      const other = pool.filter(p=>p.w!==b.w && p.c!==b.c).map(p=>p.w);
      const opts = [...new Set([b.w, ...shuffle(same).slice(0,3), ...shuffle(other)])].slice(0,4);
      const line=row.slice(0,C.length);
      return {q:st.question||'Which word is missing?', extra:`<div class="vrow">${cells}</div>`, options:shuffle(opts), correct:b.w, img:row[C.length],
        plain:line.join(' – '), explain:line.join(' · ')};
    },
    summary(){ return `<div style="margin-top:10px"><b>The full table:</b><table class="vt"><tr>${C.map(c=>`<th>${c[0].toUpperCase()+c.slice(1)}</th>`).join('')}</tr>${R.map(r=>`<tr>${C.map((_,c)=>`<td>${r[c]}</td>`).join('')}</tr>`).join('')}</table></div>`; }
  });
},

/* Соотнести слово с картинкой + вкладка Discuss (если есть discuss). */
match(el, st){
  let mode='match';
  const items=st.items.map((f,i)=>({...f,n:i+1}));
  function draw(){
    el.innerHTML = header(st.tag, mode==='match'?st.title:(st.discussTitle||'Discuss the questions below.'),
      st.discuss?subtabs([['match','Match'],['talk','Discuss']],mode):'');
    el.querySelectorAll('.subtabs button').forEach(b=>b.onclick=()=>{mode=b.dataset.m;draw();});
    if(mode==='talk'){
      const box=h(`<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;flex:1;min-height:0"></div>`);
      st.discuss.forEach((q,i)=>box.appendChild(h(`<div class="qa" style="font-size:22px;line-height:1.45;padding:16px 20px;display:flex;gap:12px;align-items:flex-start"><span class="tag" style="background:var(--ink);color:var(--tape);padding:2px 10px;border-radius:4px;font-weight:700">${i+1}</span><span>${q}</span></div>`)));
      el.appendChild(box); return;
    }
    const placed={}; let selW=null;
    const pics=h(`<div class="grid" style="grid-template-columns:repeat(${items.length},1fr)"></div>`);
    items.forEach(f=>{const p=h(`<button class="pic" data-n="${f.n}"><img src="${im(f.img)}" alt=""><div class="lab"><span class="num">${f.n}</span><span class="w"></span></div></button>`);
      p.onclick=()=>{ if(!selW) return; Object.keys(placed).forEach(k=>{if(placed[k]===selW) delete placed[k];}); placed[f.n]=selW; selW=null; refresh(); };
      pics.appendChild(p);});
    const words=h(`<div class="row" style="margin:10px 0"></div>`);
    const defs=h(`<div class="defs"></div>`);
    shuffle(items).forEach(f=>{
      const c=h(`<button class="chip">${f.w}</button>`); c.onclick=()=>{selW = selW===f.w?null:f.w; refresh();}; words.appendChild(c);
      if(f.d) defs.appendChild(h(`<div class="def"><b>${f.w}</b> ${f.d}</div>`));
    });
    const chk=h(`<button class="btn go" style="margin-left:auto">Check</button>`);
    const rst=h(`<button class="btn alt">Reset</button>`);
    words.append(chk,rst);
    el.append(pics,words,defs);
    function refresh(){
      words.querySelectorAll('.chip').forEach(c=>{c.classList.toggle('sel',c.textContent===selW); c.classList.toggle('used',Object.values(placed).includes(c.textContent));});
      pics.querySelectorAll('.pic').forEach(p=>{p.classList.remove('right','wrong'); p.classList.toggle('sel',!!selW); $('.w',p).textContent=placed[p.dataset.n]||'';});
    }
    chk.onclick=()=>pics.querySelectorAll('.pic').forEach(p=>{const f=items.find(x=>x.n==p.dataset.n); if(placed[f.n]) p.classList.add(placed[f.n]===f.w?'right':'wrong'); else {$('.w',p).textContent='→ '+f.w; p.classList.add('wrong');}});
    rst.onclick=()=>draw();
  }
  draw();
},

/* Карточки со ссылками (Wordwall, Quizlet, игры) или с текстом. */
links(el, st){
  el.innerHTML = header(st.tag, st.title)
   + `<div class="links" ${st.cols?`style="grid-template-columns:${st.cols}"`:''}>${st.cards.map(c=>`
       <div class="lcard">${c.img?`<img src="${im(c.img)}" alt="">`:''}<div class="lt"><h3>${c.h}</h3>${c.p?`<p ${c.img?'':'style="font-size:19px"'}>${c.p}</p>`:''}
       ${c.list?`<table class="vt" style="font-size:18px">${c.list.map(w=>`<tr><td><b>${w}</b></td><td>…</td></tr>`).join('')}</table>`:''}
       ${c.note?`<p class="note">${c.note}</p>`:''}
       ${c.url?`<a class="btn go" href="${c.url}" target="_blank" rel="noopener">${c.btn||'Open'}</a>`:''}</div></div>`).join('')}
     </div>`;
},

/* Значение выделенной фразы: {фраза} в предложении, m = значение. */
meaning(el, st){
  const all=st.items.map(p=>p.m);
  quiz(el,{tag:st.tag, title:st.title, items:st.items,
    make(p){
      const phrase=(p.s.match(/\{([^}]+)\}/)||[,''])[1];
      const wrong = shuffle(all.filter(m=>m!==p.m)).slice(0,3);
      return {q:p.s.replace(/\{([^}]+)\}/,'<span class="gapnow">$1</span>'), plain:`<b>${phrase}</b>`, options:shuffle([p.m,...wrong]), correct:p.m, oneCol:true};
    }});
},

/* Обычный тест с вариантами: {q, options:[...], a, explain?, img?} */
quiz(el, st){
  quiz(el,{tag:st.tag, title:st.title, items:st.items,
    make(it){ return {q:it.q, options:shuffle(it.options), correct:it.a, explain:it.explain||'', img:it.img, oneCol:it.options.some(o=>o.length>40)}; }});
},

/* Текст/диалог с пропусками и банком слов. lines: строки или [кто, реплика]. */
gaps(el, st){
  const texts=st.lines.map(l=>Array.isArray(l)?l[1]:l);
  const bank=st.bank||gapWords(texts);
  el.innerHTML = header(st.tag, st.title, `<span class="pill" id="res">0 / ${gapWords(texts).length}</span><button class="btn small go" id="chk">Check</button><button class="btn small alt" id="ans">Show answers</button><button class="btn small alt" id="rst">Start again</button>`)
   + `<div class="row" id="bank" style="margin-bottom:10px"></div><div class="dialogue">${st.lines.map((l,i)=>Array.isArray(l)?`<p><span class="who">${l[0]}:</span> ${withGaps(l[1])}</p>`:`<p>${st.numbered?`<b>${i+1}.</b> `:''}${withGaps(l)}</p>`).join('')}</div>`;
  const gf=gapFill($('.dialogue',el), bank, $('#bank',el));
  $('#chk',el).onclick=()=>$('#res',el).textContent=`${gf.check()} / ${gf.total}`;
  $('#ans',el).onclick=()=>{gf.show(); $('#res',el).textContent=`${gf.total} / ${gf.total}`;};
  $('#rst',el).onclick=()=>{el.innerHTML=''; TYPES.gaps(el,st);};
},

/* Видео YouTube + предложения с пропусками + вопросы с ответами. */
video(el, st){
  const hasQ=st.questions&&st.questions.length, hasG=st.sentences&&st.sentences.length;
  const tabs=[]; if(hasG) tabs.push(['gaps',st.gapsTab||'Complete the sentences']); if(hasQ) tabs.push(['qs',st.questionsTab||'Answer the questions']);
  const n=hasG?gapWords(st.sentences).length:0;
  el.innerHTML = header(st.tag, st.title, tabs.length>1?subtabs(tabs,tabs[0][0]):'')
   + `<div style="display:flex;gap:16px;flex:1;min-height:0">
        <div style="flex:0 0 41%;display:flex;flex-direction:column;gap:6px">
          <div style="position:relative;width:100%;aspect-ratio:16/9;background:#000;border-radius:10px;overflow:hidden"><iframe src="https://www.youtube-nocookie.com/embed/${st.youtube}?rel=0" title="${st.tag}" style="position:absolute;inset:0;width:100%;height:100%;border:0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe></div>
          <a class="note" href="https://youtu.be/${st.youtube}" target="_blank" rel="noopener">Open the video on YouTube</a>
        </div>
        <div style="flex:1;display:flex;flex-direction:column;gap:8px;min-width:0">
          ${hasG?`<div id="gapsBox" style="display:flex;flex-direction:column;gap:8px;flex:1;min-height:0">
            <div class="row" id="bank"></div>
            <div class="dialogue tight" style="font-size:clamp(17px,2.6vh,21px);line-height:1.6">${st.sentences.map((s,i)=>`<p><b>${i+1}.</b> ${withGaps(s)}</p>`).join('')}</div>
            <div class="row"><button class="btn small go" id="chk">Check</button><button class="btn small alt" id="ans">Show answers</button><span class="pill" id="res">0 / ${n}</span></div>
          </div>`:''}
          ${hasQ?`<div id="qsBox" class="${hasG?'hidden':''}" style="display:flex;flex-direction:column;gap:8px;overflow:auto">
            ${st.questions.map((q,i)=>`<div class="qa" style="font-size:19px"><div style="display:flex;gap:10px;align-items:flex-start"><span style="flex:1"><b>${'abcdefghij'[i]})</b> ${q[0]}</span><button class="btn small alt">Show answer</button></div><div class="a hidden">${q[1]}</div></div>`).join('')}
          </div>`:''}
        </div>
      </div>`;
  if(hasG){
    const gf=gapFill($('#gapsBox .dialogue',el), st.bank||gapWords(st.sentences), $('#bank',el));
    $('#chk',el).onclick=()=>$('#res',el).textContent=`${gf.check()} / ${n}`;
    $('#ans',el).onclick=()=>{gf.show();$('#res',el).textContent=`${n} / ${n}`;};
  }
  el.querySelectorAll('#qsBox .qa button').forEach(b=>b.onclick=()=>{const a=b.closest('.qa').querySelector('.a'); a.classList.toggle('hidden'); b.textContent=a.classList.contains('hidden')?'Show answer':'Hide answer';});
  el.querySelectorAll('.subtabs button').forEach(b=>b.onclick=()=>{const m=b.dataset.m; el.querySelectorAll('.subtabs button').forEach(x=>x.classList.toggle('on',x===b)); $('#gapsBox',el)?.classList.toggle('hidden',m!=='gaps'); $('#qsBox',el)?.classList.toggle('hidden',m!=='qs');});
},

/* Грамматика: вкладки, в каждой две колонки (левая синяя, правая красная). */
rules(el, st){
  let t=0;
  function draw(){
    el.innerHTML = header(st.tag, st.title, st.tabs.length>1?subtabs(st.tabs.map((x,i)=>[i,x.name]),t):'');
    el.querySelectorAll('.subtabs button').forEach(b=>b.onclick=()=>{t=+b.dataset.m;draw();});
    const tab=st.tabs[t]; let html='';
    if(tab.timeline){ const tl=tab.timeline; html+=`<svg viewBox="0 0 1000 70" style="width:100%;height:64px;margin-bottom:8px;background:#fff;border-radius:10px">
      <line x1="40" y1="38" x2="960" y2="38" stroke="#16202e" stroke-width="3"/><polygon points="960,30 976,38 960,46" fill="#16202e"/>
      <text x="930" y="64" font-size="15" fill="#5d6675" font-family="Segoe UI">now</text>
      <rect x="180" y="28" width="420" height="20" rx="4" fill="#c8372d" opacity=".85"/>
      <text x="190" y="22" font-size="17" fill="#c8372d" font-weight="700" font-family="Segoe UI">${tl.long}</text>
      <line x1="470" y1="12" x2="470" y2="62" stroke="#2457a6" stroke-width="5"/>
      <text x="480" y="66" font-size="17" fill="#2457a6" font-weight="700" font-family="Segoe UI">${tl.short}</text>
      <text x="640" y="44" font-size="17" fill="#16202e" font-family="Segoe UI">${tl.example||''}</text></svg>`; }
    if(tab.before) html+=`<div class="feedback" style="margin-bottom:10px">${tab.before}</div>`;
    html+=`<div class="cols">${tab.panels.map((p,i)=>`<div class="panel ${i%2?'pc':'ps'}"><h3>${p.h}</h3>
      ${(p.rules||[]).map(r=>`<p class="rule">${r[0]}${r[1]?`<em>${r[1]}</em>`:''}</p>`).join('')}
      ${p.formula?`<div class="formula">${p.formula.join('<br>')}</div>`:''}
      ${p.markers?`<p class="rule" style="margin-top:10px"><b>${p.markersTitle||'Time words:'}</b></p><div class="markers">${p.markers.map(m=>`<span>${m}</span>`).join('')}</div>`:''}
      ${p.html||''}</div>`).join('')}</div>`;
    if(tab.after) html+=`<div class="feedback" style="margin-top:10px">${tab.after}</div>`;
    el.insertAdjacentHTML('beforeend', html);
  }
  draw();
},

/* Картинки с людьми: клик показывает ответ. Фразы-подсказки внизу. */
reveal(el, st){
  const n=st.items.length, cols=st.cols||(n<=4?n:Math.ceil(n/2)), rows=Math.ceil(n/cols);
  el.innerHTML = header(st.tag, st.title, `<button class="btn small alt" id="all">Show all answers</button>`)
   + `<div class="grid" style="grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},1fr)"></div>
      ${st.starters?`<div class="starters" style="margin-top:10px"><span class="note">Click to start:</span>${st.starters.map(s=>`<button class="starter">${s}</button>`).join('')}</div>
      <div class="row" style="margin-top:8px"><div class="say" contenteditable="true" spellcheck="false"></div><button class="btn small alt" id="clr">Clear</button></div>`:''}`;
  const g=$('.grid',el);
  st.items.forEach(a=>{const c=h(`<button class="alibi"><img src="${im(a.img)}" alt=""><div class="nm">${a.n}</div><div class="ans"></div></button>`); c.onclick=()=>{const x=$('.ans',c); x.textContent = x.textContent?'':a.a;}; g.appendChild(c);});
  $('#all',el).onclick=()=>g.querySelectorAll('.alibi').forEach((c,i)=>$('.ans',c).textContent=st.items[i].a);
  el.querySelectorAll('.starter').forEach(s=>s.onclick=()=>{$('.say',el).textContent=s.textContent; $('.say',el).focus();});
  $('#clr',el)?.addEventListener('click',()=>$('.say',el).textContent='');
},

/* Парная работа: две карточки с разными пропусками (расписание). */
infogap(el, st){
  let card=1; const shown=new Set();
  function draw(){
    el.innerHTML = header(st.tag, st.title, subtabs([[1,'Card 1'],[2,'Card 2'],[0,'Answers']],card,'c'))
      + `<div class="starters" style="margin-bottom:8px"><span class="note">Ask:</span>${(st.ask||[]).map(a=>`<span class="starter">${a}</span>`).join('')}<span class="note">Click a yellow slot to check.</span></div>
         <div class="sched ${card===0||shown.size?'ans':''}"></div>`;
    el.querySelectorAll('.subtabs button').forEach(b=>b.onclick=()=>{card=+b.dataset.c; shown.clear(); draw();});
    const s=$('.sched',el);
    st.items.forEach((d,i)=>{
      const has = card===0 || d[2]===0 || d[2]===card;
      const b=h(`<button class="slot ${has?'':'miss'} ${shown.has(i)?'shown':''}"><span class="t">${d[0]}</span><span>${card===0||shown.has(i)?d[3]:(has?d[1]:'?')}</span></button>`);
      if(!has) b.onclick=()=>{shown.has(i)?shown.delete(i):shown.add(i); draw();};
      s.appendChild(b);
    });
  }
  draw();
},

/* Вписать слово: {подсказка|ответ;другой верный}. */
typed(el, st){
  let order=shuffle(st.items.map((_,i)=>i)), qi=0, score=0, mistakes=[];
  function draw(){
    if(qi>=order.length) return finish();
    const it=st.items[order[qi]];
    let k=0;
    const html=it.s.replace(/\{([^|]+)\|([^}]+)\}/g,(_,base,ans)=>`<input class="tin" data-a="${ans}" placeholder="(${base})" autocomplete="off" spellcheck="false" data-i="${k++}"> <span class="note">(${base})</span>`);
    el.innerHTML = header(st.tag, st.title, `<span class="pill">${qi+1} / ${order.length}</span><span class="pill">Score: ${score}</span>`)
      + `<div class="bar" style="margin-bottom:14px"><i style="width:${qi/order.length*100}%"></i></div>
         <div class="sentence">${html}</div>
         <div class="row" style="margin-top:14px" id="act"><button class="btn go" id="chk">Check</button></div><div id="fb" style="margin-top:12px"></div>`;
    const ins=[...el.querySelectorAll('.tin')]; ins[0].focus();
    ins.forEach((x,i)=>x.onkeydown=e=>{ if(e.key==='Enter'){ if(i<ins.length-1 && !ins[i+1].value) ins[i+1].focus(); else check(); } });
    $('#chk',el).onclick=check;
    let done=false;
    function check(){
      if(done){ qi++; draw(); return; }
      done=true; let all=true;
      ins.forEach(x=>{const acc=x.dataset.a.split(';'); const ok=acc.some(a=>norm(a)===norm(x.value)); x.classList.add(ok?'right':'wrong'); x.disabled=true; if(!ok){all=false; x.insertAdjacentHTML('afterend',` <b style="color:var(--green)">✓ ${acc[0]}</b>`);} });
      if(all) score+=100; else mistakes.push({q:it.s.replace(/\{([^|]+)\|([^;}]+)[^}]*\}/g,'<b>$2</b>'), your:ins.map(x=>x.value||'—').join(' / ')});
      const last=qi===order.length-1;
      $('#fb',el).innerHTML=`<div class="feedback ${all?'ok':'bad'}">${all?'<b>Correct!</b> ':'<b>Not quite.</b> '}${it.why||''}</div>`;
      $('#chk',el).textContent= last?'See result':'Next question ›';
      $('.task .right',el).innerHTML=`<span class="pill">${qi+1} / ${order.length}</span><span class="pill">Score: ${score}</span>`;
      setTimeout(()=>{const b=$('#chk',el); b&&b.focus();},0);
    }
  }
  function finish(){
    el.innerHTML = header(st.tag, st.title) + `<div class="result"><div class="score"><div>Your score</div><b>${score}</b><div>${order.length-mistakes.length} of ${order.length} sentences correct</div><button class="btn alt" style="margin-top:auto">Play again</button></div><div class="review">${mistakes.length?'<b>Check your mistakes:</b>'+mistakes.map(m=>`<div class="it">${m.q}<br><span class="x">✕ you wrote: ${m.your}</span></div>`).join(''):'<b>No mistakes. Excellent work!</b>'}</div></div>`;
    $('.score button',el).onclick=()=>{order=shuffle(order);qi=0;score=0;mistakes=[];draw();};
  }
  draw();
},

/* Игра с жизнями и ставками: {вариант/вариант*}, * = правильный. */
choose(el, st){
  const C=st.items, LIVES=st.lives||3;
  let qs=[];
  C.forEach((c,si)=>{ [...c.s.matchAll(/\{([^}]+)\}/g)].forEach((m,gi)=>qs.push({si,gi})); });
  let qi=0, score=0, lives=LIVES, bet=1, mistakes=[], filled={};
  const rightOf = opts => opts.split('/').find(o=>o.endsWith('*')).replace('*','');
  const livesHTML = () => `<span class="pill lives">Lives${Array.from({length:LIVES},(_,i)=>`<span class="${i<lives?'':'lost'}"></span>`).join('')}</span>`;
  function sentenceHTML(si,gi){
    let k=0;
    return C[si].s.replace(/\{([^}]+)\}/g,(_,opts)=>{ const i=k++;
      if(i<gi) return `<b style="color:var(--green)">${filled[si+'_'+i]||rightOf(opts)}</b>`;
      if(i===gi) return `<span class="gapnow">?</span>`;
      return '<span class="note">_____</span>'; });
  }
  function draw(){
    if(qi>=qs.length || lives<=0) return finish();
    const {si,gi}=qs[qi]; const raw=[...C[si].s.matchAll(/\{([^}]+)\}/g)][gi][1]; const opts=raw.split('/');
    const right=rightOf(raw);
    el.innerHTML = header(st.tag, st.title, `<span class="pill">Sentence ${si+1} / ${C.length}</span><span class="pill">Score: ${score}</span>${livesHTML()}`)
     + `<div class="bar" style="margin-bottom:12px"><i style="width:${qi/qs.length*100}%"></i></div>
        <div class="sentence" style="font-size:29px;padding:22px 26px">${sentenceHTML(si,gi)}</div>
        <div class="bet" style="margin:16px 0"><span>How sure are you?</span><button data-b="1" class="${bet===1?'on':''}">Not sure: 100 points</button><button data-b="2" class="${bet===2?'on':''}">Sure: 200 points, but a wrong answer costs a life and 100 points</button></div>
        <div class="opts"></div><div class="fb" style="margin-top:12px"></div>`;
    el.querySelectorAll('.bet button').forEach(b=>b.onclick=()=>{bet=+b.dataset.b; el.querySelectorAll('.bet button').forEach(x=>x.classList.toggle('on',x===b));});
    const box=$('.opts',el);
    opts.map(o=>o.replace('*','')).forEach(o=>{const b=h(`<button class="opt" style="font-size:25px;text-align:center;padding:20px 14px"></button>`); b.textContent=o; b.onclick=()=>answer(b,o,right,si,gi); box.appendChild(b);});
  }
  function answer(btn,o,right,si,gi){
    const ok=o===right;
    el.querySelectorAll('.opt').forEach(b=>{b.disabled=true; if(b.textContent===right) b.classList.add('right');});
    el.querySelectorAll('.bet button').forEach(b=>b.disabled=true);
    if(ok){ score+=100*bet; }
    else { btn.classList.add('wrong'); lives-=1; if(bet===2) score=Math.max(0,score-100); mistakes.push({q:C[si].s.replace(/\{([^}]+)\}/g,(_,x)=>'<b>'+rightOf(x)+'</b>'), your:o, right}); }
    filled[si+'_'+gi]=right;
    const last = qi===qs.length-1 || lives<=0;
    const fb=h(`<div class="row"><div class="feedback ${ok?'ok':'bad'}" style="flex:1">${ok?'<b>Correct!</b> ':'<b>Not quite.</b> The answer is <b>'+right+'</b>. '}${C[si].why||''}</div><button class="btn go">${last?'See result':'Next question ›'}</button></div>`);
    $('.fb',el).appendChild(fb); $('button',fb).onclick=()=>{qi++; bet=1; draw();};
    $('.task .right',el).innerHTML=`<span class="pill">Sentence ${si+1} / ${C.length}</span><span class="pill">Score: ${score}</span>${livesHTML()}`;
  }
  function finish(){
    const solved = lives>0;
    el.innerHTML = header(st.tag, solved?(st.win||'Well done!'):(st.lose||'Out of lives. Try again!')) + `<div class="result"><div class="score"><div>Your score</div><b>${score}</b><div>${solved?`You solved all ${C.length} sentences.`:'You reached sentence '+(qs[Math.min(qi,qs.length-1)].si+1)+' of '+C.length+'.'}</div><div>Lives left: ${lives}</div><button class="btn alt" style="margin-top:auto">Play again</button></div><div class="review">${mistakes.length?'<b>Check your mistakes:</b>'+mistakes.map(m=>`<div class="it">${m.q}<br><span class="x">✕ ${m.your}</span> &nbsp; <span class="v">✓ ${m.right}</span></div>`).join(''):'<b>No mistakes. Excellent work!</b>'}</div></div>`;
    $('.score button',el).onclick=()=>{qi=0;score=0;lives=LIVES;bet=1;mistakes=[];filled={};draw();};
  }
  draw();
}
};

function openCard(f){
  const o=h(`<div class="overlay"><div class="modal"><img src="${im(f.img)}" alt=""><div class="mt"><h2>${f.t}</h2><p>${f.d||''}</p><div class="row" style="margin-top:auto"><button class="btn">Close</button></div></div></div></div>`);
  o.onclick=e=>{ if(e.target===o||e.target.tagName==='BUTTON') o.remove(); };
  document.body.appendChild(o);
}

go(0);
})();
