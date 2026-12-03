# Шаблон урока (дизайн Crimes and Criminals)

Файлы:
- `index.html`, `engine.css`, `engine.js` — дизайн и логика. **Не менять** при создании урока.
- `lesson.js` — всё содержание урока (объект `LESSON`). Для нового урока меняется только он.
- `img/` — картинки урока (в шаблоне нет; пример берёт их из `crimes-and-criminals-a2b1/img/`).

## Новый урок

```
cp -r templates/lesson-a2 <папка-ученика>/<название-урока>
```
Затем переписать `lesson.js` (`imgBase: 'img/'`), положить картинки в `img/`.

## LESSON

```js
const LESSON = {
  title: 'Заголовок вкладки браузера',
  brand: 'Crimes <span>&amp;</span> Criminals',   // слева в тёмной полосе, <span> = жёлтый
  imgBase: 'img/',
  steps: [ {type, tab, tag, title, ...}, ... ]   // tab = кнопка сверху, tag = жёлтая метка, title = задание
};
```

## Типы шагов

В строках `{...}` отмечает пропуск или ответ.

| type | поля | что это |
|---|---|---|
| `cards` | `items:[{t,img,d}]`, `answer?`, `cols?` | картинки; клик открывает описание; кнопка Show answer |
| `table` | `cols:['crime','criminal','action']`, `rows:[[w,w,w,img]]`, `blanks?:[[r,c]]` | угадать пропущенное слово в таблице; итог — вся таблица |
| `match` | `items:[{w,img,d}]`, `discuss?:[вопросы]` | слово → картинка, определения; вкладка Discuss |
| `links` | `cards:[{img?,h,p?,url?,btn?,list?,note?}]`, `cols?` | карточки со ссылками (Wordwall, Quizlet, Genially) |
| `meaning` | `items:[{s:'... {фраза} ...', m:'значение'}]` | что значит выделенная фраза (неверные варианты = значения других) |
| `quiz` | `items:[{q, options:[...], a, explain?, img?}]` | обычный тест с вариантами |
| `gaps` | `lines:['текст {слово}']` или `[['Кто','реплика {слово}']]`, `bank?`, `numbered?` | текст/диалог с пропусками и банком слов |
| `video` | `youtube:'ID'`, `sentences?:['... {слово}']`, `questions?:[[вопрос,ответ]]` | видео + пропуски + вопросы |
| `rules` | `tabs:[{name, timeline?:{long,short,example}, before?, panels:[{h, rules?:[[правило,пример]], formula?:[html], markers?:[...], html?}], after?}]` | грамматика: 2 колонки (синяя, красная) |
| `reveal` | `items:[{n,img,a}]`, `starters?:[...]`, `cols?` | картинки; клик показывает ответ; фразы-подсказки |
| `infogap` | `items:[[время, занятие, 1/2/0, ответ]]`, `ask?:[...]` | парная работа, Card 1 / Card 2 / Answers |
| `typed` | `items:[{s:'... {подсказка\|ответ;другой} ...', why}]` | вписать форму слова |
| `choose` | `items:[{s:'... {a/b*} ...', why}]`, `lives?`, `win?`, `lose?` | игра с жизнями и ставками, `*` = верный |

Полный пример всех типов — `lesson.js` в этой папке.
