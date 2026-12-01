(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const app = $('#app');
  const modal = $('#modal');
  const storageKey = 'little-mysteries-spotlight9-v1';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; } catch (_) {}
  const state = {view:'home', story:0, page:0, practice:'words', answers: saved.answers || {}, read: saved.read || {}};
  const word = (text, meaning) => `<button class="word" data-action="word" data-meaning="${meaning}">${text}</button>`;
  const stories = [
    { title:'The lake creature', place:'LOCH NESS · SCOTLAND', image:'assets/lake.png', short:'A ripple, a shadow & a surprise', pages:[
      [
        ` <span class="speaker">Mia:</span> Have you ever heard <b>of</b> the Loch Ness Monster? My cousin and I went to the lake last weekend. It was getting dark, and mist was crawling across the water.`,
        ` <span class="speaker">Leo:</span> Really? Did you see a ${word('creature','существо')}?`,
        ` <span class="speaker">Mia:</span> Well, we came ${word('across','came across = случайно наткнулись на')} a huge ${word('shadow','тень')} in the water. I caught a ${word('glimpse','мельком увидела')} of a long neck!`
      ],[
        ` <span class="speaker">Leo:</span> That sounds mysterious! Were you nervous <b>about</b> it?`,
        ` <span class="speaker">Mia:</span> A little. Something moved silently towards us. Then the “monster” came closer. It was a swan with a scarf around its neck!`,
        ` <span class="speaker">Leo:</span> Your imagination played tricks on you!`,
        ` <span class="speaker">Mia:</span> Maybe. But we came ${word('up with','came up with = придумали')} a great name for it: Nessie the Fashion Queen.`
      ]], questions:[
        {q:'What did Mia see in the water?',options:['A shadow with a long neck','A boat with a flag','A giant fish'],answer:0,explain:'Mia caught a glimpse of a long neck.'},
        {q:'What was the “monster” really?',options:['A mythical creature','A swan wearing a scarf','Leo in a costume'],answer:1,explain:'It was a swan with a scarf.'}
      ]},
    { title:'The friendly ghost', place:'AN OLD HOUSE · ENGLAND', image:'assets/house.png', short:'A strange sound & a new friend', pages:[
      [
        ` <span class="speaker">Leo:</span> My turn! Have you heard <b>about</b> the old house on our street? People say it’s ${word('haunted','населённый привидениями')}.`,
        ` <span class="speaker">Mia:</span> No way! What happened?`,
        ` <span class="speaker">Leo:</span> My sister and I walked down the ${word('corridor','коридор')} and heard a strange noise. The lights flickered, and a door creaked behind us. Then a white ${word('figure','фигура, силуэт')} appeared!`
      ],[
        ` <span class="speaker">Mia:</span> Was it a ghost?`,
        ` <span class="speaker">Leo:</span> The figure slowly turned towards us. Just our neighbour in a white sheet! She was getting ready for a party. We all laughed.`,
        ` <span class="speaker">Mia:</span> Did you succeed <b>in</b> solving the mystery?`,
        ` <span class="speaker">Leo:</span> Yes! And the neighbourhood newsletter came ${word('out','came out = вышло, появилось')} the next day. Her party invitation was in it: “Friendly ghosts welcome!”`
      ]], questions:[
        {q:'Where did Leo hear a strange noise?',options:['In the garden','In the corridor','At the lake'],answer:1,explain:'Leo and his sister were in the corridor.'},
        {q:'Who was the white figure?',options:['A neighbour in a sheet','A real monster','Mia’s sister'],answer:0,explain:'The neighbour was getting ready for a party.'}
      ]}
  ];
  const exercises = {
    words:[
      {q:'A dark shape made when light is blocked is a …',options:['shadow','glimpse','corridor'],answer:0,explain:'A shadow is a dark shape.'},
      {q:'A quick look is a …',options:['creature','glimpse','figure'],answer:1,explain:'Catch a glimpse = see something briefly.'},
      {q:'A house with ghosts is …',options:['similar','haunted','extinct'],answer:1,explain:'Haunted means inhabited by ghosts.'},
      {q:'A dragon is a mythical …',options:['corridor','shadow','creature'],answer:2,explain:'A creature is a living being, real or imaginary.'},
      {q:'A long passage inside a building is a …',options:['corridor','creature','glimpse'],answer:0,explain:'A corridor connects rooms.'},
      {q:'Mia saw a dark ___ in the water.',options:['shadow','newsletter','corridor'],answer:0,explain:'A shadow is a dark shape.'},
      {q:'The white ___ appeared in the old house.',options:['figure','glimpse','idea'],answer:0,explain:'A figure is the shape of a person.'},
      {q:'A creature from legends is …',options:['mythical','nervous','similar'],answer:0,explain:'Mythical = existing in myths and legends.'}
    ],
    phrases:[
      {q:'We came ___ an old photo by chance.',options:['across','up with','out'],answer:0,explain:'Come across = find by chance.'},
      {q:'She came ___ a clever idea.',options:['across','up with','out'],answer:1,explain:'Come up with = think of an idea.'},
      {q:'The new magazine comes ___ next week.',options:['over','across','out'],answer:2,explain:'Come out = be published or appear.'},
      {q:'Have you heard ___ the Loch Ness Monster?',options:['of','in','at'],answer:0,explain:'Hear of = know that something exists.'},
      {q:'Mia was nervous ___ the strange shadow.',options:['in','about','of'],answer:1,explain:'Be nervous about something.'},
      {q:'They succeeded ___ solving the mystery.',options:['about','of','in'],answer:2,explain:'Succeed in doing something.'},
      {q:'I came ___ a strange photo while cleaning.',options:['across','up with','out'],answer:0,explain:'Come across something by chance.'},
      {q:'We need to come ___ a title for our story.',options:['out','up with','across'],answer:1,explain:'Come up with an idea or a title.'},
      {q:'Have you heard ___ the party next week?',options:['about','in','at'],answer:0,explain:'Hear about an event = learn information about it.'},
      {q:'She is nervous ___ speaking in public.',options:['at','of','about'],answer:2,explain:'Be nervous about doing something.'}
    ],
    detective:[
      {q:'Mia saw the monster for just a second. She caught a …',options:['glimpse','corridor','figure'],answer:0,explain:'Catch a glimpse means see briefly.'},
      {q:'The house has ghosts. It is …',options:['haunted','extinct','giant'],answer:0,explain:'A haunted house has ghosts.'},
      {q:'Leo found an old door by chance. He came ___ it.',options:['out','across','up with'],answer:1,explain:'Come across = find by chance.'},
      {q:'We thought of a good plan. We came ___ it.',options:['up with','across','out'],answer:0,explain:'Come up with = think of an idea.'},
      {q:'The new story will be published tomorrow. It comes ___ tomorrow.',options:['across','out','up with'],answer:1,explain:'Come out = be published.'},
      {q:'I know this legend exists. I have heard ___ it.',options:['in','of','at'],answer:1,explain:'Hear of = know that something exists.'},
      {q:'I feel worried ___ the strange noise.',options:['in','about','at'],answer:1,explain:'Nervous or worried about something.'},
      {q:'They managed to solve it. They succeeded ___ solving it.',options:['in','of','about'],answer:0,explain:'Succeed in doing something.'}
    ]
  };
  const moduleQuestions = [
    ["Which word means a living being, real or imaginary?",["reflection","creature","sighting","illusion"],1,"A creature is a living being, such as an animal or a monster in a story."],
    ["A sea monster wrapped its long ___ around the boat.",["tentacles","footprints","shadows","scales"],0,"Tentacles are the long, flexible arms of animals such as squid."],
    ["You saw a bird for a second before it flew away. What did you do?",["stared at it","glared at it","caught a glimpse of it","searched for it"],2,"Catch a glimpse of something means see it briefly."],
    ["Which verb means “look angrily at someone”?",["spot","glance","chase","glare"],3,"Glare means look at someone angrily."],
    ["You wake up frightened after a bad dream. You had a ___.",["relief","nightmare","sighting","reflection"],1,"A nightmare is a frightening dream."],
    ["I felt ___ about the exam and couldn’t stop worrying.",["confident","relieved","anxious","amused"],2,"Anxious means worried or nervous."],
    ["The dog ran after the fox to catch it. What did it do?",["chased it","spotted it","approached it","glanced at it"],0,"Chase means run after someone or something to catch them."],
    ["You can see your face in a still lake. What do you see?",["a footprint","a shadow","a sighting","a reflection"],3,"A reflection is an image you see in a mirror or on a shiny surface."],
    ["A torch shone on a chair. The chair made a dark shape on the wall. What was it?",["a reflection","a sighting","a shadow","a glimpse"],2,"A shadow forms when something blocks the light."],
    ["Two lines look different in length, but they are the same. What is this?",["an optical illusion","a nightmare","a sighting","a reflection"],0,"An optical illusion makes you see something differently from how it really is."],
    ["People say ghosts live in the old house. The house is ___.",["extinct","confident","anxious","haunted"],3,"A haunted place is one where people believe ghosts appear."],
    ["I found a strange photograph by chance. I ___ it.",["came up with","came across","came down with","came over"],1,"Come across means find or meet by chance."],
    ["Our team thought of a new plan. We ___ it.",["came up with","came across","came down with","came over"],0,"Come up with means think of an idea, answer or plan."],
    ["The new book will be published next week. It will ___ on Friday.",["come over","come across","come out","come down with"],2,"Come out can mean be published or released."],
    ["Police interviewed a ___ who saw the accident happen.",["creature","witness","spectator","investigator"],1,"A witness is someone who saw an event happen."],
    ["There are no living members of this species left. It is ___.",["haunted","mythical","similar","extinct"],3,"Extinct means a species has no living members left."]
  ];
  const questionSeconds = 30;
  let round;
  let countdown;
  let advanceTimer;

  function stopModuleTimers() {
    clearInterval(countdown);
    clearTimeout(advanceTimer);
  }

  function startModuleQuiz() {
    stopModuleTimers();
    round = { index:0, score:0, choice:null, missed:[], deadline:Date.now()+questionSeconds*1000 };
    countdown = setInterval(updateModuleClock, 200);
  }

  function updateModuleClock() {
    const seconds = Math.max(0, Math.ceil((round.deadline-Date.now())/1000));
    if (!seconds) {
      finishModuleQuestion(-1);
      return;
    }
    const clock = $('#module-clock');
    if (clock) clock.textContent = seconds+'s';
    const progress = $('#module-time');
    if (progress) progress.value = seconds;
  }

  function finishModuleQuestion(choice) {
    if (!round || round.choice !== null || round.index >= moduleQuestions.length) return;
    stopModuleTimers();
    round.choice = Date.now() >= round.deadline ? -1 : choice;
    round.secondsLeft = Math.max(0, Math.ceil((round.deadline-Date.now())/1000));
    const correct = moduleQuestions[round.index][2];
    if (round.choice === correct) round.score++;
    else round.missed.push(round.index);
    render();
    if (modal.hidden) $('[data-action="module-next"]').focus();
    if (round.choice === -1) advanceTimer = setTimeout(nextModuleQuestion, 2600);
  }

  function nextModuleQuestion() {
    if (state.view !== 'module-quiz' || !round || round.choice === null || round.index >= moduleQuestions.length) return;
    stopModuleTimers();
    round.index++;
    round.choice = null;
    round.deadline = Date.now()+questionSeconds*1000;
    if (round.index < moduleQuestions.length) countdown = setInterval(updateModuleClock, 200);
    render(modal.hidden);
  }

  function save(){ try {localStorage.setItem(storageKey, JSON.stringify({answers:state.answers,read:state.read}));} catch (_) {} }
  function image(s){return `background-image:url('${s.image}')`;}
  function nav(){document.querySelectorAll('[data-nav]').forEach(el=>el.classList.toggle('active',el.dataset.nav===state.view || (state.view==='quiz' && el.dataset.nav==='reading')));}
  function home(){
    const count = Object.keys(state.read).length;
    return `<div class="home-layout"><section class="home-main"><div class="intro"><div><div class="eyebrow">A LITTLE ENGLISH ADVENTURE &nbsp; / &nbsp; VOL. 01</div><h1>Little Mysteries<span style="color:#d89927">.</span></h1><p>Две истории, которыми друзья делятся друг с другом.<br>Загадочные тени и скрип дверей — с неожиданной доброй развязкой.</p></div><div class="stamp">YOUR ENGLISH<br><strong>40 min</strong>ADVENTURE</div></div><div class="story-grid">${stories.map((s,i)=>`<button class="story-card" style="${image(s)}" data-action="story" data-index="${i}"><div class="card-top"><span class="tag">STORY 0${i+1}</span><span class="tag">${state.read[i]?'✓ READ':'2 PAGES'}</span></div><div class="card-bottom"><small>${s.place}</small><h2>${s.title}</h2><p>${s.short}</p><span class="card-arrow">↗</span></div></button>`).join('')}</div><div class="home-footer"><span><strong>${count} of 2</strong> stories explored &nbsp; · &nbsp; Tap a story to begin</span><button class="utility" data-action="glossary">✦ Открыть словарь</button></div></section><aside class="sidebar"><div class="eyebrow gold">YOUR LESSON PLAN</div><h2>Ready to<br>investigate?</h2><p>Сначала слушайте, затем откройте текст, читайте по ролям и обсуждайте.</p><ol class="lesson-list"><li><i>01</i> Warm-up <b>4 min</b></li><li><i>02</i> Two stories <b>16 min</b></li><li><i>03</i> Practice <b>8 min</b></li><li><i>04</i> Vocabulary Quiz <b>10 min</b></li><li><i>05</i> Wrap-up <b>2 min</b></li></ol><div class="sidebar-note"><strong>✳ Для учителя</strong><br>Нажмите «?» для подробного плана урока. Работает без интернета.</div></aside></div>`;
  }
  function reading(){
    const s=stories[state.story];
    const audio=`assets/${state.story===0?'lake':'house'}-${state.page+1}.mp3`;
    return `<div class="reading-layout"><aside class="story-image" style="${image(s)}"><div class="image-caption"><div class="eyebrow gold">STORY 0${state.story+1} &nbsp; / &nbsp; PAGE ${state.page+1} OF 2</div><h1>${s.title}</h1><p>${s.place}</p></div></aside><section class="reading-panel"><div class="reading-top"><div><div class="eyebrow">LISTEN FIRST</div><div class="page-count" style="margin-top:6px">Mia & Leo · Page ${state.page+1} of 2</div></div><div class="page-dots"><i class="on"></i><i class="${state.page?'on':''}"></i></div></div><div class="listen-box"><div><strong>▶ &nbsp; Listen to the story</strong><small>Сначала послушайте, затем откройте текст</small></div><audio controls preload="metadata" src="${audio}">Ваш браузер не поддерживает аудио.</audio></div><details class="story-details"><summary>📖 &nbsp; Открыть текст <span>Show text ↓</span></summary><div class="dialogue">${s.pages[state.page].map(line=>`<p>${line}</p>`).join('')}</div><div class="word-hint" id="word-hint" aria-live="polite">✦ Нажмите на зелёное слово, чтобы увидеть перевод.</div></details><div class="panel-actions"><button class="btn btn-secondary" data-action="back-reading">← Назад</button><button class="utility" data-action="glossary">Словарь</button><button class="btn btn-primary" data-action="next-reading">${state.page===0?'Next page':'Check the story'} &nbsp; →</button></div></section></div>`;
  }
  function cards(items,prefix){return items.map((item,i)=>{const key=prefix+i, selected=state.answers[key];return `<article class="q-card"><div class="eyebrow">QUESTION ${i+1}</div><h2>${item.q}</h2><div class="answers">${item.options.map((option,j)=>`<button class="answer ${selected===j?(j===item.answer?'correct':'wrong'):''}" data-action="answer" data-key="${key}" data-choice="${j}"><span class="letter">${'ABC'[j]}</span>${option}</button>`).join('')}</div><p class="feedback" aria-live="polite">${selected===undefined?'':selected===item.answer?'✓ Correct! '+item.explain:'Not quite. Try again!'}</p></article>`}).join('');}
  function quiz(){const s=stories[state.story];return `<section class="content-panel question-panel"><div class="section-heading"><div><div class="eyebrow">STORY 0${state.story+1} / QUICK CHECK</div><h1>Did you catch that?</h1><p>Обсудите и выберите ответ. Если ошиблись, попробуйте ещё раз.</p></div><div class="counter">${s.title.toUpperCase()}</div></div><div class="question-grid">${cards(s.questions,'s'+state.story+'-')}</div><div class="panel-actions"><button class="btn btn-secondary" data-action="quiz-back">← Back to story</button><button class="btn btn-primary" data-action="quiz-next">${state.story===0?'Next story':'Practice'} &nbsp; →</button></div></section>`;}
  function practice(){const items=exercises[state.practice];const prefix=state.practice+'-';const correct=items.filter((q,i)=>state.answers[prefix+i]===q.answer).length;return `<section class="content-panel question-panel"><div class="section-heading"><div><div class="eyebrow">THE LANGUAGE LAB</div><h1>Crack the clues<span style="color:#cb8b20">.</span></h1><p>Выберите правильный вариант. Объясните свой выбор классу.</p></div><div class="counter">${correct} / ${items.length} CORRECT</div></div><div class="exercise-tabs"><button class="${state.practice==='words'?'active':''}" data-action="practice-tab" data-tab="words">01 &nbsp; Vocabulary</button><button class="${state.practice==='phrases'?'active':''}" data-action="practice-tab" data-tab="phrases">02 &nbsp; Phrasal verbs & prepositions</button><button class="${state.practice==='detective'?'active':''}" data-action="practice-tab" data-tab="detective">03 &nbsp; Detective challenge</button><button class="utility" data-action="glossary">Словарь ↗</button></div><div class="question-grid ${state.practice!=='words'?'three':''}">${cards(items,prefix)}</div><div class="panel-actions"><button class="btn btn-secondary" data-action="home">← Stories</button><button class="btn btn-primary" data-action="${state.practice==='words'?'phrases':state.practice==='phrases'?'detective':'module-quiz'}">${state.practice==='words'?'Phrasal verbs & prepositions':state.practice==='phrases'?'Detective challenge':'Vocabulary Quiz'} &nbsp; →</button></div></section>`;}

  function moduleQuiz() {
    const total = moduleQuestions.length;
    const source = '<p class="module-source">Source: Spotlight 9 · Module 3 · See it to believe it</p>';
    if (!round) return `<section class="module-quiz module-summary">
      <div class="eyebrow gold">SPOTLIGHT 9 · MODULE 3</div><h1>Vocabulary Quiz</h1>
      <p>${total} вопросов · 4 варианта · ${questionSeconds} секунд на вопрос</p>
      <button class="btn btn-primary" data-action="module-start">Start quiz</button>${source}
    </section>`;
    if (round.index === total) return `<section class="module-quiz module-summary">
      <div class="eyebrow gold">QUIZ COMPLETE</div><h1>${round.score} / ${total}</h1><p>Correct answers</p>
      ${round.missed.length ? `<details class="module-review"><summary>Review missed answers (${round.missed.length})</summary><ol>${round.missed.map(i=>{
        const [question, options, correct, explanation] = moduleQuestions[i];
        return `<li><b>${question}</b><br>${options[correct]} — ${explanation}</li>`;
      }).join('')}</ol></details>` : ''}
      <div class="module-actions"><button class="btn btn-light" data-action="home">← Stories</button><button class="btn btn-primary" data-action="module-start">Play again</button></div>${source}
    </section>`;

    const [question, options, correct, explanation] = moduleQuestions[round.index];
    const answered = round.choice !== null;
    const seconds = answered ? round.secondsLeft : Math.max(0, Math.ceil((round.deadline-Date.now())/1000));
    return `<section class="module-quiz">
      <div class="module-meta"><span>Question ${round.index+1} / ${total}</span><span id="module-clock" aria-label="Time left">${seconds}s</span><span>Score ${round.score}</span></div>
      <progress class="module-time" id="module-time" max="${questionSeconds}" value="${seconds}" aria-label="Time remaining"></progress>
      <h1 class="module-question">${question}</h1>
      <div class="module-options">${options.map((option,i)=>{
        const outcome = !answered ? '' : i===correct ? ' is-correct' : i===round.choice ? ' is-wrong' : ' is-muted';
        return `<button class="module-option${outcome}" data-action="module-answer" data-choice="${i}" ${answered?'disabled':''}><span aria-hidden="true">${'ABCD'[i]}</span>${option}</button>`;
      }).join('')}</div>
      <div class="module-feedback" aria-live="polite">${answered ? `<p><b>${round.choice===-1?'Time’s up!':round.choice===correct?'Correct!':'Not quite.'}</b> ${explanation}</p><button class="btn btn-primary" data-action="module-next">${round.index+1===total?'See results':'Next question'} →</button>` : ''}</div>
    </section>`;
  }
  function render(focus=false){nav();app.innerHTML=state.view==='home'?home():state.view==='reading'?reading():state.view==='quiz'?quiz():state.view==='practice'?practice():moduleQuiz();if(focus){window.scrollTo(0,0);app.focus({preventScroll:true});}}
  function showModal(content){modal.innerHTML=`<div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="modal-head"><div><div class="eyebrow">LITTLE MYSTERIES</div><h2 id="modal-title">${content.title}</h2></div><button class="close" data-action="close" aria-label="Закрыть">×</button></div>${content.body}</div>`;modal.hidden=false;$('.close',modal).focus();}
  const glossary={title:'Word bank',body:`<p>Слова и выражения из историй и заданий.</p><div class="glossary"><p><b>creature</b> — существо</p><p><b>shadow</b> — тень</p><p><b>glimpse</b> — короткий взгляд</p><p><b>haunted</b> — с привидениями</p><p><b>corridor</b> — коридор</p><p><b>figure</b> — фигура, силуэт</p><p><b>come across</b> — случайно найти</p><p><b>come up with</b> — придумать</p><p><b>come out</b> — выйти, появиться</p><p><b>hear of / about</b> — слышать о</p><p><b>nervous about</b> — тревожиться из-за</p><p><b>succeed in</b> — преуспеть в</p></div>`};
  const help={title:'План урока · 40 минут',body:`<ol><li><b>Warm-up · 4 мин.</b> Спросите: Have you heard of a mysterious creature? What about a haunted house?</li><li><b>Two stories · 16 мин.</b> По 8 минут на каждую: прослушайте диалог, откройте текст, прочитайте по ролям, нажмите на зелёные слова и ответьте на два вопроса.</li><li><b>Practice · 8 мин.</b> Выберите задания из Vocabulary и Phrasal verbs & prepositions. Detective challenge — дополнительные задания, если останется время или для повторения.</li><li><b>Vocabulary Quiz · 10 мин.</b> Выберите ответ из четырёх вариантов. На каждый вопрос даётся 30 секунд. После ответа обсудите пояснение и перейдите дальше.</li><li><b>Wrap-up · 2 мин.</b> Откройте разбор ошибок и повторите трудные слова.</li></ol><p><b>Для интерактивной доски:</b> включите звук, нажмите ▶ для прослушивания, затем «Открыть текст». Нажимайте на ответы и зелёные слова. Разделы доступны в любом порядке. Прогресс сохраняется в браузере, если это разрешено.</p><p><b>Без интернета:</b> сохраните папку <b>spotlight-9-mystery</b> целиком вместе с папкой assets и откройте index.html в браузере.</p><button class="btn btn-secondary" data-action="reset">↺ Сбросить прогресс</button>`};
  function findQuestion(key){if(key.startsWith('s')){const m=key.match(/^s(\d+)-(\d+)$/);return m && stories[+m[1]].questions[+m[2]];} const m=key.match(/^(words|phrases|detective)-(\d+)$/);return m && exercises[m[1]][+m[2]];}
  document.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action;
    if(b.disabled)return;
    if(a==='word'){const hint=$('#word-hint');hint.innerHTML=`<strong>${b.textContent}</strong> — ${b.dataset.meaning}`;return;}
    if(a==='close'){modal.hidden=true;return;}
    if(a==='glossary'){showModal(glossary);return;}
    if(a==='help'){showModal(help);return;}
    if(a==='reset'){if(confirm('Сбросить все ответы и отметки о прочтении?')){state.answers={};state.read={};stopModuleTimers();round=undefined;save();modal.hidden=true;state.view='home';render(true);}return;}
    if(a==='answer'){const q=findQuestion(b.dataset.key);if(!q)return;state.answers[b.dataset.key]=+b.dataset.choice;save();render();return;}
    if(a==='story'){state.story=+b.dataset.index;state.page=0;state.view='reading';}
    else if(a==='home'){state.view='home';}
    else if(a==='reading'){state.view='reading';}
    else if(a==='practice'){state.view='practice';}
    else if(a==='module-quiz'){state.view='module-quiz';}
    else if(a==='module-start'){startModuleQuiz();}
    else if(a==='module-answer'){finishModuleQuestion(+b.dataset.choice);return;}
    else if(a==='module-next'){nextModuleQuestion();return;}
    else if(a==='practice-tab'){state.practice=b.dataset.tab;}
    else if(a==='phrases'){state.practice='phrases';}
    else if(a==='detective'){state.practice='detective';}
    else if(a==='back-reading'){if(state.page)state.page--;else state.view='home';}
    else if(a==='next-reading'){if(!state.page)state.page=1;else{state.read[state.story]=true;save();state.view='quiz';}}
    else if(a==='quiz-back'){state.view='reading';state.page=1;}
    else if(a==='quiz-next'){if(state.story===0){state.story=1;state.page=0;state.view='reading';}else{state.view='practice';state.practice='words';}}
    else return;
    if (state.view !== 'module-quiz' && round) {
      stopModuleTimers();
      round = undefined;
    }
    render(true);
  });
  modal.addEventListener('click',e=>{if(e.target===modal)modal.hidden=true;});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)modal.hidden=true;});
  render();
})();
