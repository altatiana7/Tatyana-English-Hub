"use strict";
const WritingCourse = (() => {
  const email = window.W37 || [];
  const essay = window.W38 || [];
  const emailById = id => email.find(item => item.id === id);
  const essayById = id => essay.find(item => item.id === id);
  const levels = ["A2 · Learn","B1 · Practise","B2 · Challenge"];
  const emailChecks = ["Ответ соответствует вопросу.","Учтены все запрошенные детали.","Формулировка понятная и законченная."];
  const questionChecks = ["Проверен порядок слов.","Вопрос относится к нужной теме.","В конце есть вопросительный знак."];
  const factChecks = ["Названы нужные категории.","Цифры совпадают с данными.","Выбранное сравнение сформулировано точно."];
  const paragraphChecks = ["Выполнен нужный пункт плана.","Детали связаны с темой проекта.","Фразы логически связаны."];
  const cap = value => value.charAt(0).toUpperCase() + value.slice(1);
  const sentence = value => cap(value).replace(/[.!?]?$/, ".");
  const strip = value => value.replace(/[.!?]+$/, "");
  const names = {country:"Факт о стране или регионе",habit:"Личный опыт или привычка",opinion:"Мнение или оценка",past:"Событие в прошлом",future:"Планы на будущее",would:"Воображаемая ситуация или выбор"};
  const hints = [
    "Найди ключевые слова в вопросе и проверь, что ответ сохранил их смысл.",
    "Проверь, какие детали нужны для полного ответа.",
    ""
  ];
  const emailSource = x => "Банк Email · " + x.topic + " · вариант " + x.id;
  const essaySource = x => "Банк Essay · " + x.topic;
  const answer = (base,prompt,options,why,model,checks=emailChecks,context) => ({
    source:base,prompt,options,why,model,checks,context
  });
  const rotate = (xs,n) => xs.slice(n%xs.length).concat(xs.slice(0,n%xs.length));
  const refs = (ids, start=0) => ids.map((id,i) => [id, (i+start)%3]);
  const normal = refs([1,2,4,6,8,9,10,11,12,13,14,16,17,19,21]);
  const exact = [[10,2],[15,2],[13,2],[8,2],[4,1],[5,1],[11,1],[14,1],[6,2],[34,1],[37,1],[43,1],[51,0],[54,2],[61,2]];
  const simple = refs([26,28,29,30,32,33,34,35,36,38,39,40,41,45,47],1);
  const russia = [[1,0],[5,0],[10,1],[12,0],[14,1],[16,0],[18,0],[22,0],[35,1],[42,0],[44,1],[49,0],[56,0],[59,1],[62,1]];
  const emailTopics = [1,2,4,5,6,8,9,10,11,12,13,14,15,16,17];
  const questionTopics = [18,19,20,21,22,23,24,25,26,28,29,30,32,33,34];
  const editTopics = [35,36,37,38,39,40,41,42,45,47,48,49,50,51,52];
  function emailItem(module, n, level) {
    const [id,index] = (module===1 ? normal : module===2 ? normal.slice(0,12) : module===3 ? simple : module===4 ? russia : module===5 ? exact : refs(module===6 ? emailTopics : module===7 ? questionTopics : editTopics))[n];
    const x = emailById(id);
    const q = x.q[index], model = x.ans[index], source = emailSource(x);
    const others = x.ans.filter((_,i)=>i!==index);
    const reference = [x.lead,...x.q.slice(0,index).map(related=>related.t)].filter(Boolean).join(" ");
    if(module===1) {
      return {reference,...answer(source,q.t,[model,...others],"В точном ответе сохраняется предмет вопроса. Остальные фразы отвечают на соседние вопросы того же письма.",model),hint:hints[level],write:"Ответь на вопрос одним предложением."};
    }
    if(module===2) {
      const otherKinds = Object.keys(names).filter(k=>k!==q.k);
      const instruction = q.d ? "Этот вопрос состоит из нескольких частей. Определи главную цель и назови, что нужно добавить." : "Определи, какую информацию ожидает автор письма.";
      return {reference,...answer(source,q.t,[names[q.k],names[otherKinds[(n+1)%otherKinds.length]],names[otherKinds[(n+2)%otherKinds.length]]],"В этом вопросе прежде всего запрашивается следующее: «"+names[q.k].toLowerCase()+"».",model),instruction,write:"Объясни, что требуется в вопросе, и дай свой короткий ответ."};
    }
    if(module===3) {
      const vague = ["That is something I often think about, but it is difficult to give an answer.","People generally have different views about this topic.","There are many things I could say about that."];
      return {reference,...answer(source,q.t,[model,vague[n%3],others[n%2]],"Удачный ответ сразу даёт нужную информацию. Общая фраза уходит от вопроса, соседний ответ меняет тему.",model),write:"Ответь прямо и уложись в одно-два предложения."};
    }
    if(module===4) {
      return {reference,...answer(source,q.t,[model,...others],"Проверь, что фраза прямо отвечает именно на этот вопрос о стране или регионе. Другие факты могут быть верны в другом контексте.",model,["В ответе есть конкретный пример или факт.","Пример подходит к вопросу.","Если просят причину, она объяснена."]),hint:level===0?"Сначала определи, нужен ли факт, пример или объяснение.":"",write:"Дай конкретный ответ на вопрос о стране или регионе."};
    }
    if(module===5) {
      const match = model.match(/^(.+?)(?:,? (?:because|as|since|such as)) .+$/i);
      const partial = match ? strip(match[1])+"." : others[0];
      const other = others.find(value=>value!==partial);
      return {reference,...answer(source,q.t,[model,partial,other],"Полный ответ охватывает все части исходного вопроса. Сопоставь с ним основной ответ и запрошенную деталь или объяснение.",model),hint:level===0?"Подчеркни обе части вопроса, затем найди ответ на каждую.":"",write:"Ответь на каждую часть вопроса. Добавь объяснение или пример, если его просят."};
    }
    const ask = x.ask[index], topic = x.about;
    const second = x.ask[(index+1)%3];
    const nextTopic = email[(email.indexOf(x)+5)%email.length];
    if(module===6) {
      const withoutMark = strip(ask);
      const question = ask.match(/^((?:[\w’']+ ){0,3})(did|do|does|is|are|was|were|will|can|have|has|would) (.+)\?$/i);
      const flipped = question ? question[1]+question[3].split(" ").slice(0,1).join("")+" "+question[2].toLowerCase()+" "+question[3].split(" ").slice(1).join(" ")+"?" : "I would like you to tell me more about "+topic+".";
      return {...answer(source,"Ask a direct question about "+topic+".",[ask,flipped,withoutMark],"Образец оформлен как прямой вопрос: проверены порядок слов, вспомогательный глагол и вопросительный знак.",ask,questionChecks),write:"Составь свой прямой вопрос по заданной теме."};
    }
    if(module===7) {
      const all = x.ask.join("\n");
      return {...answer(source,"Ask three different questions about "+topic+".",[all,[ask,second,ask].join("\n"),[ask,second,nextTopic.ask[0]].join("\n")],"Полный набор содержит три разных вопроса, и каждый относится к заданной теме.",all,["Есть три разных вопроса.","Все вопросы по теме.","Проверены порядок слов и знаки вопроса."]),write:"Напиши три разных вопроса по заданной теме."};
    }
    const corrected = ask.replace(/\?$/, ".");
    return {...answer(source,"Check these questions about "+topic+".",[ask,corrected,nextTopic.ask[index]],"Полный вариант проверяет две вещи: форма прямого вопроса и соответствие заданной теме. Другие варианты теряют вопросительный знак или меняют тему.",ask,questionChecks),write:"Составь прямой вопрос по теме и проверь его по памятке."};
  }

  const essayTopics = [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15];
  const reasons = [
    "Exams may have more immediate consequences for grades, whereas homework deadlines occur throughout the school year.",
    "Teenagers may tidy their own rooms independently, whereas families often share the washing-up.",
    "Snacks are small, regular purchases, whereas teenagers may only need new clothes occasionally.",
    "Students can choose neat clothes before meeting someone, whereas a smile depends on how someone feels at the time.",
    "Honesty may matter more for building trust, whereas humour can make spending time together more enjoyable.",
    "A hot meal may be more filling, whereas sandwiches appeal to students looking for a quicker option.",
    "Sport gives teenagers an activity they can plan with friends, whereas healthy eating often depends on family shopping.",
    "School gives students daily contact with friends, whereas which lessons they enjoy can vary with the timetable.",
    "Practice tests may be easy to find and use at home, whereas a tutor involves extra cost and fixed appointments.",
    "Teenagers may be more motivated by work they already enjoy, whereas a high salary may still seem distant.",
    "A language may be useful throughout a career, whereas travelling abroad may happen only occasionally.",
    "Going online is possible at any time, whereas seeing friends usually requires people to arrange a time.",
    "Comedies offer an easy way to relax, whereas science fiction may appeal mainly to viewers interested in imagined worlds.",
    "Comfort affects how clothes feel every day, whereas price is considered most directly at the moment of purchase.",
    "Pop may reach a broad audience through mainstream playlists, whereas hip-hop may appeal to a more specific group of listeners."
  ];
  const solutionIDs = [2,3,6,7,9,10,11,15,17,19,20,21,22,24,25];
  const solutionAlternatives = [
    ["Families could buy better cleaning equipment.","Family members could tidy their own rooms more often."],
    ["Parents could give teenagers their pocket money in cash.","Teenagers could keep receipts without setting any spending limits."],
    ["Schools could give students more time to eat lunch.","Schools could publish the current menu earlier."],
    ["Teenagers could buy more comfortable sports clothes.","Schools could give students advice on healthy eating."],
    ["Students could buy more revision guides just before the exams.","Schools could explain the exam rules again."],
    ["Schools could ask students to rank careers by salary.","Teenagers could choose the same careers as their friends."],
    ["Students could buy a bilingual dictionary.","Teachers could assign extra written grammar exercises."],
    ["Students could make longer playlists of songs with words.","Students could use better headphones to hear the lyrics clearly."],
    ["Sports clubs could post their timetables online.","Teenagers could buy their own sports clothes."],
    ["Speakers could write longer speeches.","Speakers could change the design of their slides."],
    ["Tourists could pack more clothes for the trip.","Tourists could make a list of famous places to visit at midday."],
    ["Families could buy a new picnic blanket.","Teenagers could choose a different colour of backpack."],
    ["People could buy larger bins without separating anything.","Shops could print their opening hours on more leaflets."],
    ["Users could turn on more news notifications.","Users could share the newest story with friends straight away."],
    ["Teenagers could download more apps to organise their phones.","Teenagers could keep chargers in every room."]
  ];
  const solutionFeedback = ["Согласованное расписание распределяет обязанности. Инвентарь облегчает работу, а уборка своей комнаты оставляет общие обязанности без распределения.","Месячный бюджет заранее резервирует деньги на важное. Наличные меняют форму оплаты, а чеки только фиксируют состоявшиеся покупки.","Доступные и вкусные блюда устраняют оба препятствия. Более длинный обед и ранняя публикация меню не меняют цену или вкус.","Короткие занятия и планирование находят место для спорта в загруженном расписании. Одежда и советы о питании времени не добавляют.","Реалистичный график помогает начать заранее. Пособия в последний момент и повторение правил не решают проблему позднего старта.","Встречи и визиты показывают, как устроена работа. Рейтинг зарплат и выбор друзей не дают такого опыта.","Разговорный клуб даёт реальных собеседников. Словарь и письменная грамматика помогают другим навыкам.","Инструментальная музыка или тишина убирают слова, которые отвлекают. Более длинный плейлист и чёткое звучание сохраняют причину.","Бесплатные площадки в каждом районе устраняют два препятствия. Расписание и собственная одежда не делают клуб ближе или дешевле.","Репетиция помогает спокойнее говорить и услышать собственный темп. Более длинная речь и новый дизайн слайдов не тренируют темп.","Раннее бронирование и менее известные места учитывают и расходы, и толпу. Чемодан и список популярных мест эти препятствия не устраняют.","Прогноз, одежда и вода помогают подготовиться к погоде. Новый плед и цвет рюкзака не защищают от жары или ливня.","Контейнеры для разных отходов дают возможность сортировать. Большой общий бак не разделяет мусор, а часы работы магазинов к делу не относятся.","Сверка независимых источников помогает проверить новость. Уведомления и пересылка её достоверность не проверяют.","Ограничение экранного времени уменьшает саму нагрузку. Новые приложения и зарядки лишь упрощают дальнейшее использование."];
  const plan = [
    ["Введение","Make an opening statement on the subject of the project."],
    ["Факты","Select and report 2–3 facts."],
    ["Сравнение и комментарий","Make 1–2 comparisons where relevant and give your comments."],
    ["Проблема и решение","Outline a relevant problem and suggest a realistic solution."],
    ["Мнение и обоснование","Give and explain your opinion on the point in the task."]
  ];
  const order = plan.map(x=>x[0]);
  const opinionFor = x => (x.id===4
    ? "appearance matters when people first meet because it is one of the few things people can judge before a conversation begins"
    : x.o).replace(/, because /g," because ");
  function essayItem(module,n,level) {
    const x = essayById(module===6 ? solutionIDs[n] : essayTopics[n]);
    const y = essayById(essayTopics[(n+4)%essayTopics.length]);
    const source = essaySource(x), fullRows = x.rows;
    const pair = level===0 ? [0,1] : level===1 ? [1,2] : [2,4];
    const [a,b] = (module===4 ? [0,1] : pair).map(i=>fullRows[i]);
    const rows = level===0 && module!==8 ? fullRows.slice(0,3) : fullRows;
    const context = {question:x.q,rows};
    const fact = r => r[1]+"% of the respondents choose the option “"+r[0]+"”.";
    const comparison = (higher,lower,difference=higher[1]-lower[1]) =>
      "The figure for “"+higher[0]+"” ("+higher[1]+"%) is "+difference+" percentage points higher than the figure for “"+lower[0]+"” ("+lower[1]+"%).";
    const subject = "I am working on a project on "+x.subj+". I have found a table that presents the results of a survey among "+x.who+" in Zetland.";
    if(module===1) {
      const brief = "Project topic: "+x.subj+"\nSource: a table with survey results from "+x.who+" in Zetland.";
      return {...answer(source,brief,[subject,
        "I am working on a project on "+x.subj+". I am conducting my own survey to collect the data.",
        "I am working on a project on "+x.subj+". I have found a table on the subject."],
        "Во вступлении обозначь текущий проект, его точную тему, таблицу, результаты опроса, участников и страну. Автор находит данные, поэтому не приписывает себе проведение опроса.",
        subject,["Обозначены текущий проект и его тема.","Названы опрос, его аудитория и Zetland.","Указана таблица как форма представления результатов."]),
        hint:level===0?"Текущий проект — am working, найденные данные — have found.":null,
        write:"Напиши короткое вступление. Назови тему, источник данных, аудиторию, страну и форму представления данных."};
    }
    if(module===2) return {...answer(source,"Report a fact from the table.",
      [fact(a),fact([a[0],b[1]]),fact([b[0],a[1]])],
      "В таблице доля для «"+a[0]+"» — "+a[1]+"%. Для выбора опции используем Present Simple: choose the option. Проценты пишем цифрами.",
      "According to the table, "+fact(a)+" "+fact(b),
      ["Есть ссылка на таблицу.","Точно названы две опции и их доли.","Проценты записаны цифрами, описание выдержано в одном времени."],context),
      hint:level===0?"Проверь, какие проценты соответствуют названиям опций.":null,
      write:"Запиши два точных факта. Сошлись на таблице, укажи названия опций и проценты."};
    if(module===3) return {...answer(source,"Compare “"+a[0]+"” and “"+b[0]+"”.",
      [comparison(a,b),comparison(b,a,a[1]-b[1]),comparison(a,b,a[1]-b[1]+2)],
      "Разница между "+a[1]+"% и "+b[1]+"% составляет "+(a[1]-b[1])+" процентных пунктов. Обе доли и направление сравнения должны совпадать с таблицей.",
      comparison(a,b),factChecks,context),write:"Сравни указанные категории одним предложением. Приведи обе доли и разницу в процентных пунктах."};
    if(module===4) return {...answer(source,comparison(a,b),[reasons[n],"The difference is "+(a[1]-b[1])+" percentage points.","This proves that all teenagers prefer the first option."],"Хороший комментарий предлагает возможную причину различия и связывает обе категории. Повтор цифр не объясняет разницу, а выборка не доказывает предпочтения всех подростков.",reasons[n],["Упомянуты обе категории.","Предложена причина разницы.","Причина сформулирована как предположение."],context),write:"Предложи возможную причину, почему доля первого варианта выше."};
    if(module===5) return {...answer(source,"Outline a problem that can arise with "+x.problem+".",[sentence(x.p),"This topic can sometimes be difficult for teenagers.",sentence(y.p)],"Точная формулировка описывает конкретную трудность по заданной теме. Общая оценка ничего не уточняет, а другой вариант меняет тему.",sentence(x.p),["Названа конкретная проблема.","Проблема относится к указанной теме.","Ясно, кого она затрагивает и в чём риск или препятствие." ]),write:"Сформулируй одну конкретную проблему по теме."};
    if(module===6) return {...answer(source,"Problem: "+sentence(x.p),[sentence(x.s),...solutionAlternatives[n]],solutionFeedback[n],sentence(x.s),["Понятно, кто может действовать.","Действие конкретное и выполнимое.","Ясно, как оно помогает решить эту проблему." ]),write:"Предложи конкретное решение и объясни, как оно поможет."};
    if(module===7) {
      const opinion = opinionFor(x);
      return {...answer(source,"Give and explain your opinion on "+x.opinion+".",["I believe that "+opinion+".","I believe that "+strip(opinion.split(/,? because /i)[0])+".","In my opinion, "+strip(y.o)+"."],"В заключении нужно высказать мнение именно по заданному вопросу и привести причину. У других вариантов отсутствует объяснение или меняется предмет мнения.","I believe that "+opinion+".",["Видна личная позиция.","Позиция относится к вопросу задания.","Мнение обосновано." ]),write:"Сформулируй своё мнение и поясни его одной конкретной причиной."};
    }
    const orderText = xs=>xs.join(" → ");
    const [higher,lower] = fullRows;
    const parts = [
      subject,
      "According to the table, "+fact(fullRows[2])+" "+fact(fullRows[4]),
      "Turning to the difference between the 2 leading options, "+comparison(higher,lower).replace(/^The/,"the")+" One possible explanation is that "+strip(reasons[n]).replace(/^./,ch=>ch.toLowerCase())+".",
      "However, one problem is that "+strip(x.p)+". To address it, "+strip(x.s)+".",
      "In conclusion, I believe that "+strip(opinionFor(x))+"."
    ];
    if(level===0 && n===0) return {...answer(source,"Put the parts of a project essay in the correct order.",[orderText(order),orderText([order[0],order[2],order[1],order[3],order[4]]),orderText([order[0],order[1],order[2],order[4],order[3]])],"После введения идут факты и сравнение. За проблемой и решением следует заключение с мнением.",orderText(order),paragraphChecks),write:"Запиши пять частей эссе в порядке плана."};
    const part = n % plan.length;
    if(level===0 && n<4) return {...answer(source,parts[part],[order[part],order[(part+1)%5],order[(part+2)%5]],"Этот фрагмент выполняет функцию пункта «"+order[part]+"». Смотри, какие действия выполняет автор.",order[part],paragraphChecks,context),write:"Укажи, какой пункт плана выполняет этот фрагмент."};
    return {...answer(source,plan[part][1],[parts[part],parts[(part+1)%5],parts[(part+2)%5]],"Каждый абзац выполняет отдельную задачу. Для этого пункта подходит фрагмент «"+plan[part][0]+"».",parts[part],paragraphChecks,context),write:"Напиши фрагмент для указанного пункта плана."};
  }

  function spread(factory,module,size) {
    return levels.map((_, level) => Array.from({length:size}, (_, i) => {
      const n=level*size+i, open=i>=size-1-level;
      const item=factory(module,n,level);
      if (open) return {...item,options:null,instruction:item.write};
      const options=rotate(item.options,(i+level+module)%item.options.length);
      return {...item,model:null,options,key:options.indexOf(item.options[0]),instruction:item.instruction || "Выбери наиболее точный вариант."};
    }));
  }
  const emailRoute = [
    ["Reuse the Question","Строй ответ на ключевых словах вопроса."],
    ["Catch the Difference","Различай факт, мнение, привычку, опыт и предположение."],
    ["Make It Simple","Давай короткий и ясный ответ по существу."],
    ["Russia Without Panic","Отвечай на вопросы о России с конкретным примером."],
    ["Answer Every Part","Отвечай на каждую часть составного вопроса."],
    ["Question Builder","Строй прямые вопросы на заданную тему."],
    ["Three Questions Fast","Составляй три разных вопроса для одного письма."],
    ["Question Detective","Проверяй форму вопроса и соответствие теме."],
    ["Email Challenge","Напиши полное письмо и проверь его по памятке."]
  ];
  const essayRoute = [
    ["Decode the Task","Определи тему проекта и участников опроса."],
    ["Data Detective","Читай таблицу и точно передавай факты."],
    ["Compare It Right","Сравнивай показатели и проверяй разницу."],
    ["Comment Builder","Объясняй разницу, учитывая обе категории."],
    ["Problem Generator","Формулируй конкретную проблему по теме."],
    ["Solution Builder","Подбирай действие, которое решает указанную проблему."],
    ["Opinion Made Simple","Выражай мнение и объясняй его."],
    ["Build Your Essay","Соотноси абзацы с планом и проверяй порядок."],
    ["Essay Challenge","Напиши текст целиком и проверь его по памятке."]
  ];
  const route = (rows,factory,special) => rows.map(([title,description],i) => ({
    title,description,
    levels:i===8?null:spread(factory,i+1,i===special?4:5)
  }));
  const finalEmail = emailById(42);
  const finalEssay = essayById(12);
  return {
    levels,plan,
    email:{label:"Email Lab",task:"37",summary:"Ответы на вопросы, темы о России, три своих вопроса и итоговое письмо.",
      modules:route(emailRoute,emailItem,1),
      final:{...finalEmail,source:emailSource(finalEmail),words:[100,140],checks:["Даны полные ответы на все три вопроса.","Заданы три разных вопроса на указанную тему.","Есть приветствие, благодарность, завершающая фраза и подпись.","Письмо разделено на смысловые абзацы." ]}},
    essay:{label:"Essay Lab",task:"38",summary:"Тема проекта, статистика, сравнение, комментарий, проблема, решение и итоговое эссе.",
      modules:route(essayRoute,essayItem,-1),
      final:{...finalEssay,model:"I am working on a project on how teenagers in Zetland spend their free time. I have found a table that presents the results of a survey among teenagers in Zetland about their usual leisure activities. The figures provide a starting point for discussing how teenagers can use their free time.\n\nAccording to the table, 36% of the respondents choose the option “Surfing the Internet”. Another 19% select “Doing sport”, and only 9% opt for “Doing creative hobbies”.\n\nTurning to 2 other options, the figure for “Meeting friends” (24%) is twice the figure for “Reading” (12%). One possible explanation is that meeting friends allows teenagers to talk and share experiences, whereas reading is a quieter activity that usually offers less direct social contact.\n\nHowever, one problem with organising leisure time is that teenagers may spend so long online that they have little time for other activities. They can set a daily limit on recreational screen time and use a specific part of the time they save for an activity they enjoy, such as an after-school club.\n\nIn conclusion, I believe that active hobbies are the best way for teenagers to spend their free time. Regular physical activity helps them relax after school, and joining a sports club lets them develop new skills with other people.",source:essaySource(finalEssay),words:[200,250],checks:["Вступление называет текущий проект, точную тему, результаты опроса, таблицу, аудиторию и страну.","Факты передают 2–3 показателя. Названия опций и цифры совпадают с таблицей.","Дано 1–2 существенных сравнения с цифрами. Комментарий объясняет сравнение.","Проблема относится к указанной сфере, решение реально и связано с проблемой.","В заключении явно выражено и обосновано личное мнение по вопросу из плана.","Текст разделён на абзацы. Переходы отражают ход мысли, стиль нейтральный.","Описание результатов опроса выдержано в Present Simple. Проверены согласование, артикли, написание и пунктуация."]}}
  };
})();
