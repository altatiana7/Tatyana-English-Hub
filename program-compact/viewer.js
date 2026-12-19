(() => {
  const partLabels = ['Чтение и идеи', 'Лексика', 'Семьи слов', 'Лексическая практика', 'Говорение', 'Письмо', 'Topic Break', 'Ключи'];
  const manifestURL = new URL('.', document.currentScript.src);
  const chapters = new Map();
  const element = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const button = (label, action, className) => {
    const node = element('button', label, className);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  };
  function loadChapter(id) {
    if (!chapters.has(id)) {
      const request = fetch(new URL(id + '.gz', manifestURL)).then(response => {
        if (!response.ok || !response.body) throw new Error('Chapter unavailable');
        return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json();
      });
      chapters.set(id, request);
      request.catch(() => chapters.delete(id));
    }
    return chapters.get(id);
  }

  const draftKey = source => 'arina-topic-core:v2:' + flat(source).slice(0, 90);

  function bindAnswer(control, key) {
    try { control.value = localStorage.getItem(key) || ''; } catch {}
    control.addEventListener('input', () => {
      try { localStorage.setItem(key, control.value); } catch {}
    });
  }

  function formattedText(source, key, withFields) {
    const body = element('div', '', 'core-source');
    let blank = 0;
    for (const paragraph of source.split(/\n\s*\n/)) {
      if (/^(?:\s*_{8,}\s*)+$/.test(paragraph)) continue;
      const lines = paragraph.split('\n');
      const block = element('div', '', 'core-paragraph');
      body.append(block);
      for (const line of lines) {
        const row = element('div', '', 'core-line');
        block.append(row);
        if (/^\s*(?:\d{1,2}[.)]|[A-H][.)])\s+/.test(line)) row.classList.add('core-task-line');
        else if (/^\s*(?:TASK|EXERCISE|PRACTICE|MISSION|VOCABULARY|READING|SPEAKING|WRITING)\b/i.test(line) || (/^[A-Z][A-Z\s&–—:-]{5,90}$/.test(line.trim()))) row.classList.add('core-heading-line');
        const columns = line.trim().split(/ {3,}/);
        if (columns.length > 1) row.classList.add('core-columns');
        for (const column of columns) {
          const cell = element('span');
          row.append(cell);
          const parts = withFields ? column.split(/(_{3,})/) : [column];
          for (const part of parts) {
            if (withFields && /^_{3,}$/.test(part)) {
              const input = element('input', '', 'core-gap');
              input.autocomplete = 'off';
              input.lang = 'en';
              input.setAttribute('aria-label', 'Ответ ' + (blank + 1));
              bindAnswer(input, key + ':gap:' + blank++);
              cell.append(input);
            } else {
              cell.append(document.createTextNode(part));
            }
          }
        }
      }
    }
    return body;
  }

  function responseBox(key, writing) {
    const box = element('label', '', 'core-response');
    const bar = element('span', 'Ответы и черновик');
    const words = element('span');
    const field = element('textarea');
    field.rows = writing ? 10 : 4;
    field.lang = 'en';
    field.placeholder = 'Напиши ответы по номерам или набери полный текст';
    bindAnswer(field, key + ':draft');
    const count = () => {
      words.textContent = 'Слов: ' + (field.value.trim().match(/\S+/g) || []).length;
    };
    field.addEventListener('input', count);
    count();
    bar.append(words);
    box.append(bar, field);
    return box;
  }

  /* Все материалы части на одном экране: сетка, без перелистывания. */
  const COMMON_MEMO = [
    '□ Назови три конкретных факта или примера из текста.',
    '□ Объясни своими словами два ключевых выражения из AT A GLANCE.',
    '□ Сравни два подхода, категории или персонажа из текста.',
    '□ Составь три своих предложения с выделенными выражениями.',
    'Устное 4: 12–15 фраз, не дольше 3 минут. Письмо 38: план из 5 пунктов, 200–250 слов.'
  ];
  function memoBox() {
    const box = element('details', '', 'core-memo');
    box.append(element('summary', 'Общая памятка к любой теме'));
    const list = element('div', '', 'core-memo-body');
    COMMON_MEMO.forEach(line => list.append(element('p', line)));
    box.append(list);
    return box;
  }
  function materialGrid(items, chapter, part) {
    const keyMode = part === 7 || part === 9;
    const grid = element('div', '', 'core-mat-grid');
    for (const [page, source, images] of items) {
      const card = element('article', '', 'core-material');
      if (materialIsWide(source)) card.classList.add('core-wide');
      const key = draftKey(source);
      if (images.length) {
        const gallery = element('div', '', 'core-gallery');
        images.forEach((pic, index) => {
          const img = element('img');
          img.src = 'data:image/jpeg;base64,' + pic;
          img.alt = 'Иллюстрация к материалу ' + (index + 1);
          img.loading = 'lazy';
          gallery.append(img);
        });
        card.append(gallery);
      }
      card.append(formattedText(source, key, !keyMode));
      if (!keyMode && source.length > 2600) {
        card.classList.add('core-long');
        const more = element('div', '', 'core-more');
        more.append(button('Развернуть полностью', () => {
          card.classList.toggle('core-open');
          more.firstChild.textContent = card.classList.contains('core-open') ? 'Свернуть' : 'Развернуть полностью';
        }));
        card.append(more);
      }
      grid.append(card);
    }
    return grid;
  }

  /* --- Компактная выдача: убираем обрывки и дубли страниц внутри части --- */
  const PAGE_HEADER = /^\s*(?:T\s?O\s?P\s?I\s?C\s*[A-Q]|PA\s*R\s*T\s*0?\d|PART\s*0?\d|TOPIC BREAK)\b/i;
  const flat = text => text.replace(/\s+/g, ' ').trim();
  function trimTrailingHeader(text) {
    const lines = text.split('\n');
    let guard = 0;
    while (guard++ < 40) {
      while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
      if (lines.length <= 3) break;
      const last = lines[lines.length - 1].trim();
      const prev = (lines[lines.length - 2] || '').trim();
      if (!PAGE_HEADER.test(last)) break;
      // заголовок раздела, случайно попавший в конец предыдущей страницы
      lines.pop();
      if (lines.length && PAGE_HEADER.test((lines[lines.length - 1] || '').trim())) lines.pop();
      if (!prev) lines.push('');
    }
    return lines.join('\n').trim();
  }
  function preparePages(items) {
    const uniq = [];
    const seen = new Set();
    for (const item of items || []) {
      const source = trimTrailingHeader(String(item[1] || ''));
      if (!source.trim()) continue;
      const key = flat(source);
      if (seen.has(key)) continue;      // посимвольный дубль страницы
      seen.add(key);
      uniq.push([item[0], source, Array.isArray(item[2]) ? item[2] : []]);
    }
    const merged = [];
    for (const page of uniq) {
      const prev = merged[merged.length - 1];
      if (prev && flat(page[1]).length < 200) {   // «Word count: ___» и прочие огрызки
        prev[1] = prev[1] + '\n\n' + page[1];
        prev[2] = prev[2].concat(page[2]);
        continue;
      }
      merged.push([page[0], page[1], page[2].slice()]);
    }
    return merged;
  }
  function materialIsWide(source) {
    // короткие памятки и списки — в две колонки; тексты и таблицы — на всю ширину
    return source.length > 900;
  }

  const shuffle = values => {
    const items = [...values];
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  };

  function showQuiz(container, pairs) {
    container.replaceChildren();
    if (!Array.isArray(pairs) || !pairs.length) { container.append(element('p','Нет слов для тренировки.')); return; }
    const deck = shuffle(pairs);
    let index = 0;
    let score = 0;
    function next() {
      container.replaceChildren();
      if (index >= deck.length) {
        container.append(element('p', 'Результат: ' + score + ' / ' + deck.length, 'core-result'));
        container.append(button('Повторить', () => showQuiz(container, pairs)));
        return;
      }
      const [term, answer] = deck[index];
      const distractors = shuffle(deck.filter(([name, ru]) => name !== term && ru !== answer));
      const options = shuffle([answer, ...new Set(distractors.map(([, ru]) => ru))].slice(0, 4));
      const actions = element('div', '', 'core-choices');
      const status = element('p');
      status.setAttribute('role', 'status');
      const advance = button('Дальше', () => { index++; next(); });
      advance.disabled = true;
      options.forEach(option => {
        actions.append(button(option, event => {
          if (option === answer) score++;
          status.textContent = option === answer ? 'Верно' : 'Неверно. Повтори слово после завершения теста.';
          for (const child of actions.children) {
            child.disabled = true;
            if (option === answer && child.textContent === answer) child.classList.add('core-correct');
          }
          event.currentTarget.setAttribute('aria-pressed', 'true');
          advance.disabled = false;
          advance.focus();
        }));
      });
      container.append(element('p', (index + 1) + ' / ' + deck.length),
        element('h3', term), actions, status, advance);
    }
    next();
  }


  const workspaceStyle = "\nbody.core-workspace-open{margin:0!important;background:#E7EEE8!important;color:#104536}\nbody.core-workspace-open>header:not(.core-workspace),body.core-workspace-open>.wrap{display:none!important}\n.core-workspace{min-height:100dvh;background:#E7EEE8;color:#104536;font:17px/1.48 system-ui,sans-serif}\n.core-workspace *{box-sizing:border-box}\n.core-workspace .core-bar{position:sticky;top:0;z-index:5;min-height:50px;padding:6px clamp(10px,2vw,24px);background:#FDFCF8;gap:12px;border-bottom:1px solid #CDE1D6}\n.core-workspace .core-bar h2{flex:1;font-size:clamp(18px,2.1vw,25px)}\n.core-workspace .core-layout{display:grid;grid-template-columns:minmax(160px,205px) minmax(0,1fr);gap:12px;max-width:1440px;margin:auto;padding:10px 16px 24px;align-items:start}\n.core-workspace .core-tabs{display:grid;gap:5px;position:sticky;top:60px;border:0;padding:6px;background:#FDFCF8;border-radius:12px;align-content:start}\n.core-workspace button{border:1px solid #CDE1D6;border-radius:8px;background:#FDFCF8;color:#17634D;padding:8px 12px;font:650 15px/1.35 system-ui;cursor:pointer}\n.core-workspace button:hover:not(:disabled){background:#CDE1D6}\n.core-workspace button[aria-pressed=true],.core-workspace .core-primary{background:#17634D;color:#fff;border-color:#17634D}\n.core-workspace button:disabled{opacity:.45;cursor:default}\n.core-workspace button:focus-visible,.core-workspace input:focus-visible,.core-workspace textarea:focus-visible{outline:2px solid #C29B49;outline-offset:2px}\n.core-workspace .core-tabs button{text-align:left;padding:7px 9px;font-size:14.5px}\n.core-workspace .core-content{overflow:visible;min-width:0;padding:0}\n.core-workspace .core-section-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;margin-bottom:10px}\n.core-workspace .core-section-head h3{margin:0;font-size:clamp(21px,2.1vw,27px);line-height:1.15}\n.core-workspace .core-muted{font-size:14px;color:#49675b}\n.core-workspace .core-material{background:#FDFCF8;border:1px solid #CDE1D6;border-radius:12px;padding:clamp(12px,1.6vw,18px);margin:0 0 10px}\n.core-workspace .core-source{font:400 clamp(16px,1.15vw,19px)/1.45 system-ui}\n.core-workspace .core-paragraph{margin:0 0 9px}\n.core-workspace .core-line{min-height:0;margin:2px 0}\n.core-workspace .core-task-line{padding:7px 10px;background:#EDF3EE;border-left:3px solid #C29B49;border-radius:6px;margin:5px 0}\n.core-workspace .core-heading-line{font-weight:750;color:#17634D;margin:12px 0 5px;font-size:1.06em}\n.core-workspace .core-gap{background:#fff;min-width:90px}\n.core-workspace .core-paging{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 0 14px;flex-wrap:wrap}\n.core-workspace .core-paging span{font-size:14px;color:#49675b}\n.core-workspace .core-card{display:grid;place-items:center;min-height:0;width:min(680px,100%);margin:0 auto;text-align:center;padding:22px 18px!important;font-size:clamp(22px,2.6vw,34px)!important;background:#FDFCF8!important;color:#104536!important;border:1px solid #CDE1D6!important}\n.core-workspace .core-card-tools{display:flex;justify-content:center;flex-wrap:wrap;gap:8px}\n.core-workspace .core-choices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}\n.core-workspace button.core-correct{background:#d9efdf;color:#174e30}\n.core-workspace .core-keys{margin-top:12px}\n.core-workspace .core-keys>summary{cursor:pointer}\n.core-workspace .core-mat-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;align-items:start;max-width:1180px}\n.core-workspace .core-mat-grid .core-material{margin:0;height:auto}\n.core-workspace .core-material.core-wide{grid-column:1/-1}\n.core-workspace .core-material.core-long:not(.core-open) .core-source{max-height:420px;overflow:hidden;-webkit-mask-image:linear-gradient(#000 78%,transparent);mask-image:linear-gradient(#000 78%,transparent)}\n.core-workspace .core-more{margin-top:8px}\n.core-workspace .core-more button{padding:6px 10px;font-size:14px}\n@media(max-width:900px){.core-workspace .core-mat-grid{grid-template-columns:minmax(0,1fr)}}\n.core-workspace .core-draft{max-width:920px;margin-top:10px}\n.core-workspace .core-memo{margin-top:10px;background:#F3F8F6;border:1px solid #CDE1D6;border-radius:10px;padding:8px 12px}\n.core-workspace .core-memo>summary{cursor:pointer;font-weight:700;color:#075e58;font-size:15px}\n.core-workspace .core-memo-body p{margin:6px 0;font-size:15px;line-height:1.4;color:#20463b}\n@media(max-width:750px){.core-workspace .core-layout{display:block;padding:8px}.core-workspace .core-tabs{position:static;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));margin-bottom:8px}.core-workspace .core-tabs button{white-space:nowrap;flex:none}.core-workspace .core-choices{grid-template-columns:1fr}.core-workspace .core-card{min-height:0}.core-workspace .core-bar{gap:6px}.core-workspace .core-bar h2{font-size:17px}}\n";
  let activeClose = null;
  function showCards(container, pairs) {
    container.replaceChildren();
    if (!Array.isArray(pairs) || !pairs.length) {
      container.append(element('p','Карточки для этой главы пока не подготовлены.')); return;
    }
    let deck = [...pairs], index = 0, flipped = false;
    const count = element('p','','core-muted');
    const card = button('', () => { flipped = !flipped; paint(); }, 'core-card');
    const prev = button('← Назад', () => { index--; flipped=false; paint(); });
    const advance = button('Дальше →', () => { index++; flipped=false; paint(); });
    const audio = button('🔊 Озвучить', () => {
      if (!('speechSynthesis' in window)) { audio.textContent='Озвучка недоступна'; return; }
      speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(deck[index][0]);
      utterance.lang='en-GB'; utterance.rate=.9;
      const voice=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase()==='en-gb');
      if(voice)utterance.voice=voice;
      speechSynthesis.speak(utterance);
    });
    const flip = button('Перевернуть', () => { flipped=!flipped; paint(); }, 'core-primary');
    const mix = button('Перемешать', () => {deck=shuffle(deck);index=0;flipped=false;paint();});
    const tools = element('div','','core-card-tools');
    tools.append(prev,audio,flip,advance,mix);
    function paint(){
      count.textContent='Карточка '+(index+1)+' / '+deck.length+' · '+(flipped?'Перевод':'English');
      card.textContent=deck[index][flipped?1:0];
      prev.disabled=index===0;advance.disabled=index===deck.length-1;
    }
    container.append(count,card,tools);paint();
  }
  async function open(chapter, requestedPart) {
    if(activeClose)activeClose();
    if(!document.getElementById('core-workspace-style')){
      const style=element('style',workspaceStyle);style.id='core-workspace-style';document.head.append(style);
    }
    const originalScroll=window.scrollY, trigger=document.activeElement;
    const screen=element('main','','core-workspace');
    const bar=element('header','','core-bar');
    const heading=element('h2','TOPIC CORE');
    const back=button('← Программа',close);
    const tabs=element('nav','','core-tabs');tabs.setAttribute('aria-label','Разделы темы');
    const content=element('section','','core-content');content.setAttribute('aria-live','polite');
    const layout=element('div','','core-layout');layout.append(tabs,content);
    bar.append(back,heading);screen.append(bar,layout);
    function close(){
      if(!screen.isConnected)return;
      if('speechSynthesis' in window)speechSynthesis.cancel();
      screen.remove();document.body.classList.remove('core-workspace-open');
      document.removeEventListener('keydown',onKey);
      activeClose=null;window.scrollTo(0,originalScroll);
      if(trigger&&trigger.isConnected)trigger.focus({preventScroll:true});
    }
    function onKey(e){if(e.key==='Escape')close();}
    activeClose=close;document.addEventListener('keydown',onKey);
    document.body.append(screen);document.body.classList.add('core-workspace-open');window.scrollTo(0,0);
    content.append(element('p','Загружаю материалы…'));
    back.focus({preventScroll:true});
    try {
      const data=await loadChapter(chapter);
      if(!screen.isConnected)return;
      heading.textContent=data.title+' · TOPIC CORE';
      const pairs=window.CORE_VOCAB?.[chapter]||[];
      const sections=partLabels.map((label,part)=>[label,part]).filter(([,part])=>data.sections[part]?.length&&part!==7);
      if(pairs.length)sections.splice(Math.min(2,sections.length),0,['Карточки Quizlet',10],['Тест по лексике',8]);
      if(data.sections[7]?.length)sections.push(['Ключи · учителю',7]);
      if(data.notes?.length)sections.push(['От автора · учителю',9]);
      const pageState=new Map();
      function render(part){
        if('speechSynthesis' in window)speechSynthesis.cancel();
        for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(Number(tab.dataset.part)===part));
        content.replaceChildren();window.scrollTo(0,0);
        const title=element('div','','core-section-head');
        title.append(element('h3',sections.find(([,p])=>p===part)?.[0]||'Материалы'),element('span','Teacher · '+data.title,'core-muted'));
        content.append(title);
        if(part===8||part===10){
          const activity=element('div','','core-material');content.append(activity);
          if(part===8)showQuiz(activity,pairs);else showCards(activity,pairs);
          return;
        }
        const items=preparePages(part===9?data.notes:data.sections[part]);
        if(!items.length){content.append(element('p','В этом разделе нет материалов.'));return;}
        const count=element('p','Материалов: '+items.length+' · всё на одном экране','core-muted');
        content.append(count,materialGrid(items,chapter,part));
        if(part===5){const draft=element('div','','core-material core-draft');draft.append(responseBox('arina-topic-core:v2:writing:'+chapter,true));content.append(draft);}
        if(part===0||part===1)content.append(memoBox());
        if(part<7&&data.sections[7]?.length){
          const keys=element('details','','core-material core-keys');
          keys.append(element('summary','Ключи и ответы · для преподавателя'));
          keys.addEventListener('toggle',()=>{if(keys.open&&keys.children.length===1)keys.append(button('Открыть раздел ключей',()=>render(7)));});
          content.append(keys);
        }
      }
      for(const [label,part] of sections){
        const size=(part===8||part===10)?'':String(preparePages(part===9?data.notes:data.sections[part]).length);
        const tab=button(size?label+' · '+size:label,()=>render(part));
        tab.dataset.part=part;tab.title=label;tabs.append(tab);
      }
      if(sections.length)render(sections.some(([,part])=>part===requestedPart)?requestedPart:sections[0][1]);
      else content.replaceChildren(element('p','Нет доступных материалов.'));
    }catch(error){
      if(!screen.isConnected)return;
      content.replaceChildren(element('p','Не удалось загрузить материалы темы.'),button('Повторить',()=>{close();open(chapter,requestedPart);}));
    }
  }
  window.openArinaTopicCore = open;
})();