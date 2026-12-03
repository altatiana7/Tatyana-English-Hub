/* =====================================================================
   СОДЕРЖАНИЕ УРОКА. Для нового урока меняется только этот файл (и папка img/).
   Дизайн и логика лежат в engine.css и engine.js, их не трогать.
   Типы шагов и поля описаны в README.md рядом.
   Пример ниже: урок Crimes and Criminals A2-B1.
   ===================================================================== */
const LESSON = {
  title: 'Crimes and Criminals · A2–B1',
  brand: 'Crimes <span>&amp;</span> Criminals',
  // папка с картинками; в новом уроке оставить 'img/'
  imgBase: '../../crimes-and-criminals-a2b1/img/',

  steps: [
  {type:'cards', tab:'Warm-up', tag:"Let's talk",
   title:'Do you know any of these films or series? What are they about? What do they have in common?',
   answer:'All of these films and series are about crime or mystery: criminal activities, investigations and secrets. Each story is built on crime, investigation and suspense.',
   items:[
    {t:'Knives Out', img:'p2_2.jpg', d:'A movie about a famous writer who is found dead, and a detective investigates to find out who committed the crime. There are many secrets and surprises as the detective tries to solve the mystery.'},
    {t:'Inventing Anna', img:'p2_6.jpg', d:'Inspired by a true story, this series follows a woman named Anna who pretends to be a rich socialite in New York. She gets involved in criminal schemes, including stealing identities and money.'},
    {t:'Money Heist', img:'p2_5.jpg', d:'An exciting series about a group of criminals who plan and carry out a heist on the Royal Mint of Spain. They take hostages and face the police as they try to carry out their plan.'},
    {t:'Sherlock', img:'p2_1.jpg', d:'A TV show about Sherlock Holmes, a brilliant detective in modern-day London. Together with his friend Dr Watson, he solves complex crimes using his amazing observation and deduction skills.'},
    {t:'Death on the Nile', img:'p2_3.jpg', d:'A movie based on an Agatha Christie book. Detective Poirot investigates a murder that takes place during a luxurious boat trip along the Nile. He must find the truth among the lies and secrets of the passengers.'},
    {t:'Enola Holmes', img:'p2_4.jpg', d:'A movie about Sherlock Holmes’ younger sister, Enola, who goes on an adventure to find their missing mother. On the way, she gets involved in a dangerous plot and must use her cleverness to solve the mystery.'}
   ]},

  {type:'table', tab:'Crimes', tag:'Crimes',
   title:'Complete the table: crime, criminal, action. Discuss the meaning of new words.',
   cols:['crime','criminal','action'],
   // [слово, слово, слово, картинка]
   rows:[
    ['theft','thief','to steal','p4_1.jpg'],
    ['robbery','robber','to rob a person or a place','p4_2.jpg'],
    ['burglary','burglar','to break into a house / to burgle','p4_3.jpg'],
    ['mugging','mugger','to mug somebody','p4_4.jpg'],
    ['shoplifting','shoplifter','to steal from a shop / to shoplift','p4_5.jpg'],
    ['arson','arsonist','to set on fire','p4_6.jpg'],
    ['smuggling','smuggler','to smuggle','p4_7.jpg'],
    ['looting','looter','to loot','p4_8.jpg'],
    ['kidnapping','kidnapper','to kidnap','p4_9.jpg'],
    ['murder','murderer','to murder / to kill','p4_10.jpg'],
    ['vandalism','vandal','to damage','p4_11.jpg'],
    ['forgery','forger','to forge money or documents','p4_12.jpg']
   ],
   // какие клетки спрашивать: [строка, столбец], счёт с 0
   blanks:[[0,1],[1,2],[2,1],[4,0],[5,1],[5,2],[6,1],[7,0],[8,1],[9,0],[10,2],[11,2]]},

  {type:'match', tab:'Theft?', tag:'Theft or robbery?',
   title:'Read the definitions. Click a word, then click the matching picture.',
   items:[
    {w:'Mugging', img:'p6_3.jpg', d:'is robbery which takes place against a pedestrian on the street.'},
    {w:'Theft', img:'p6_1.jpg', d:'is the act of taking property or money that does not belong to you, without the owner’s permission.'},
    {w:'Burglary', img:'p6_4.jpg', d:'is the act of entering a building illegally to commit a crime.'},
    {w:'Robbery', img:'p6_2.jpg', d:'is theft by the threat or use of force. One can rob a person or a place.'}
   ],
   discuss:[
    'Have you ever witnessed or experienced a robbery? If so, what happened?',
    'What can people and communities do to protect themselves against burglaries?',
    'Have you ever had something stolen from you? How did it happen? Did you get it back?',
    'Where do you think these crimes are more likely to happen? Why?'
   ]},

  {type:'links', tab:'Crossword', tag:'Crossword', title:'Revise the crime vocabulary and practise spelling.', cols:'1.2fr 1fr',
   cards:[
    {img:'p4_10.jpg', h:'Crime crossword', p:'Complete the crossword together or on your own. The student can open the same link on their device.', url:'https://wordwall.net/resource/56782792', btn:'Open the crossword (Wordwall)'},
    {h:'Before you start', p:'Say the criminal and the action for each crime:', list:['theft','robbery','burglary','mugging','shoplifting','arson'], note:'Words: theft, robbery, burglary, mugging, shoplifting, arson.'}
   ]},

  {type:'meaning', tab:'Phrases', tag:'Police phrases', title:'What does the highlighted phrase mean?',
   // {фраза} подсвечивается; m — правильное значение
   items:[
    {s:'The police {arrested a suspect} who was seen running away from the crime scene.', m:'When the police take someone to the police station because they think this person did something wrong.'},
    {s:'The detectives {have strong evidence} against the suspect, including fingerprints and CCTV footage.', m:'When there is very good proof that shows someone did something wrong.'},
    {s:'The police officers carefully examined the area to {look for clues} that could help solve the crime.', m:'When the police search for small signs or hints that can help them solve a crime.'},
    {s:'Mary {witnessed a crime} and immediately reported it to the police.', m:'When you see something bad happening, like a robbery or any other crime.'},
    {s:'It is important to remember that it is against the law {to commit a crime}.', m:'When someone does something against the law or breaks the rules.'},
    {s:'The police are {investigating the crime} to gather more information and find the person responsible.', m:'When the police try to find out what happened by asking questions and looking for clues.'},
    {s:'If you commit a serious crime, you may have to {go to prison} as a punishment.', m:'When someone is sent to a special place as punishment for doing something against the law.'},
    {s:'It’s important to {report a crime to the police} as soon as possible so they can take action.', m:'When you tell the police about something bad that happened, like a theft or an attack.'}
   ]},

  {type:'gaps', tab:'Dialogue', tag:"Let's practise", title:'Read the dialogue. Click a gap and choose a word.',
   // [кто говорит, реплика]; {слово} становится пропуском
   lines:[
    ['Detective 1','Have you seen the number of {crimes} in our town? It’s really alarming!'],
    ['Detective 2','Yes, it’s shocking! Just last week, there was a {burglary} where someone broke into a house of my neighbours.'],
    ['Detective 1','That’s terrible! We must find the criminal responsible for this. Did you {witness} the crime?'],
    ['Detective 2','Unfortunately, I didn’t see it personally, but my neighbours {reported} the break-in to the police.'],
    ['Detective 1','We need to {investigate} this crime together. Let’s look for {clues} and gather strong {evidence} to help us catch the {suspect}.'],
    ['Detective 2','Absolutely! We can’t let them get away with it. We must {arrest} the suspect and make sure they go to prison for their actions.'],
    ['Detective 1','Agreed. The safety of our community is our top priority, and we won’t rest until justice is served.'],
    ['Detective 2','Let’s work together and make sure our investigation is effective. We owe it to the citizens and our town.']
   ]},

  {type:'video', tab:'Riddle', tag:'Detective riddle', title:'Watch the video and solve the riddle.',
   youtube:'98Qm4-NFn5Q',
   gapsTab:'Complete the sentences',
   sentences:[
    'Mr. Arthur Williams, a rich man who lived in a beautiful house on Baker Street, in London, has been {kidnapped}.',
    'He {searches} the entire house for clues.',
    'I believe that I am {in danger}.',
    'I fear I may {go missing} by the 3rd of February.',
    'There are four {suspects}: Harry Williams (the son), John Brooks (a close friend), June Williams (his wife) and Jack Corbett (the butler).',
    'Arthur knew someone close to him was after him. This is why he left a {clue} in the note.'
   ],
   questionsTab:'Answer the questions',
   questions:[
    ['What did Sherlock Holmes do to search for clues?','He searched the entire house for clues.'],
    ['What did the secret note found by Sherlock Holmes say?','Arthur Williams believed he was in danger and that someone close to him might want to hurt him.'],
    ['How did Sherlock Holmes understand who did it?','From the initials “J.B.” in the note and the dates mentioned.'],
    ['Where did the police find Arthur Williams?','At John Brooks’ house.']
   ]},

  {type:'rules', tab:'Grammar', tag:'Grammar', title:'Past Simple vs. Past Continuous',
   tabs:[
    {name:'When we use it',
     timeline:{long:'was chasing the suspect', short:'tripped and fell', example:'The detective was chasing the suspect when he tripped and fell.'},
     panels:[
      {h:'Past Simple', rules:[
        ['A finished action at a specific time in the past.','Two months ago, the judge punished the criminals.'],
        ['Past events in chronological order.','The thief entered the house, stole jewellery and ran away before the police arrived.'],
        ['Past habits or past states.','Bob really enjoyed detective stories and read a lot.']]},
      {h:'Past Continuous', rules:[
        ['An action in progress at a specific point in the past.','At 3 p.m. yesterday, the detective was interviewing the witness.'],
        ['To set the scene in a story.','It was a dark and stormy night, and the rain was pouring down.'],
        ['A longer action interrupted by a shorter one (past simple).','The detective was chasing the suspect when he tripped and fell.']]}
     ]},
    {name:'How we make it',
     panels:[
      {h:'Past Simple', formula:[
        '<b>+</b> Subject + <code>V2 / -ed</code> — The detective <b>solved</b> the crime.',
        '<b>−</b> Subject + <code>didn\'t + V</code> — The detective <b>didn\'t solve</b> the crime.',
        '<b>?</b> <code>Did</code> + subject + <code>V</code> — <b>Did</b> the detective <b>solve</b> the crime?'],
       markers:['yesterday','last night / week / month / year','… ago','in 2005','in the past']},
      {h:'Past Continuous', formula:[
        '<b>+</b> Subject + <code>was / were + V-ing</code> — The detective <b>was investigating</b> the crime.',
        '<b>−</b> Subject + <code>wasn\'t / weren\'t + V-ing</code> — The detective <b>wasn\'t investigating</b> the crime.',
        '<b>?</b> <code>Was / Were</code> + subject + <code>V-ing</code> — <b>Was</b> the detective <b>investigating</b> the crime?'],
       markers:['while','when','all day','all evening','for hours','at that time','yesterday at 3 am']}
     ],
     after:'Your turn: make your own examples in both tenses about a crime or a detective.'}
   ]},

  {type:'reveal', tab:'Alibis', tag:'What is their alibi?',
   title:'Detective Freedman is investigating a crime. What were the suspects doing at the time? Use the past continuous.',
   items:[
    {n:'Sarah', img:'p17_1.jpg', a:'Sarah was working out in the gym.'},
    {n:'Mark', img:'p17_3.jpg', a:'Mark was playing basketball with his friends.'},
    {n:'Jason, Joe and Sia', img:'p17_5.jpg', a:'They were having a barbecue in the park.'},
    {n:'Lisa', img:'p17_7.jpg', a:'Lisa was dancing at the music festival.'},
    {n:'Emily', img:'p17_2.jpg', a:'Emily was studying for the exam.'},
    {n:'Kate and Rose', img:'p17_4.jpg', a:'They were having coffee in the new local café.'},
    {n:'Mia', img:'p17_6.jpg', a:'Mia was writing a book at home.'},
    {n:'Ryan', img:'p17_8.jpg', a:'Ryan was playing video games with his friends.'}
   ],
   starters:['At the time of the crime, … was …','… couldn\'t do it because … was …','I think …\'s alibi is (not) solid because …','Whose alibi looks solid?']},

  {type:'infogap', tab:'Day off', tag:'Detective Freedman’s day off',
   title:'Work in pairs. Ask about the missing activities. Use the past simple or past continuous.',
   ask:['What was she doing from … to …?','What did she do at …?'],
   // [время, занятие, на какой карточке видно (1, 2, 0 = на обеих), ответ]
   items:[
    ['8 am','wake up',0,'She woke up at 8 am.'],
    ['8.10 – 8.30','have breakfast',2,'She was having breakfast from 8.10 to 8.30.'],
    ['8.30 – 9.30','run in the park',2,'From 8.30 to 9.30, she was running in the park.'],
    ['9.30 – 10.00','take a shower',1,'She was taking a shower from 9.30 to 10.00.'],
    ['10.00 – 11.00','do household chores',2,'She was doing household chores from 10.00 to 11.00.'],
    ['11.00 – 12.00','meet a friend for lunch',1,'She was meeting a friend for lunch from 11.00 to 12.00.'],
    ['12.00 – 2.00','shopping at the mall',1,'She was shopping at the mall from 12.00 to 2.00.'],
    ['2.00 – 3.30','watch a crime movie at home',2,'From 2.00 to 3.30, she was watching a crime movie at home.'],
    ['3.30 – 4.30','read a book',1,'She was reading a book from 3.30 to 4.30.'],
    ['4.30 – 5.30','cook dinner',1,'From 4.30 to 5.30, she was cooking dinner.'],
    ['5.30 – 6.00','have dinner with the family',2,'From 5.30 to 6.00, she was having dinner with her family.'],
    ['6.00 – 8.00','play board games with the family',1,'She was playing board games with the family from 6.00 to 8.00.'],
    ['8.00 – 10.00','relax and watch TV',2,'From 8.00 to 10.00, she was relaxing and watching TV.'],
    ['10.00 – 11.00','browse her work chat',1,'Before bed, she was browsing her work chat.'],
    ['11 pm','go to bed',1,'She went to bed at 11 pm.']
   ]},

  {type:'typed', tab:'Practice', tag:"Let's practise",
   title:'Type the verb in the past simple or past continuous. Press Enter to check.',
   // {подсказка|ответ;другой верный ответ}
   items:[
    {s:'The thief {steal|stole} the famous painting from the museum while the security guards {patrol|were patrolling} the territory.', why:'The guards’ action was in progress (past continuous); the theft is a short, finished action (past simple).'},
    {s:'While the police officer {search|was searching} the suspect’s car, he {find|found} a bag of stolen jewellery.', why:'A longer action in progress (was searching) is interrupted by a shorter one (found).'},
    {s:'The criminal {escape|escaped} from prison while the guards {monitor|were monitoring} the security cameras.', why:'Escaped = a single finished action. While + past continuous = the background action.'},
    {s:'The detective {interview|was interviewing;interviewed} the witness for 3 hours.', why:'The focus is on the action in progress over a period of time, so past continuous is best (past simple is also possible).'},
    {s:'The detective {receive|received} an anonymous call that {help|helped} solve the case.', why:'Two finished actions in the past, one after another: past simple.'},
    {s:'The detective {question|was questioning} the witness when suddenly the lights {go|went} out.', why:'An action in progress (was questioning) is interrupted by a sudden short action (went out).'},
    {s:'Detective Johnson {walk|was walking} down the dark alley when she {hear|heard} a loud noise coming from behind the corner.', why:'Longer action in progress + when + short action in past simple.'},
    {s:'The security cameras {record|were recording;recorded} the suspect’s every move during the burglary.', why:'The recording was in progress during the whole burglary, so past continuous is best (past simple is also possible).'}
   ]},

  {type:'choose', tab:'Case game', tag:'Case game', title:'Choose the correct verb form. Bet double if you are sure!',
   win:'Case closed!', lose:'Out of lives. The suspect got away this time.',
   // {вариант/вариант*}  * = правильный
   items:[
    {s:'The detective {questioned/was questioning*} the suspect while he {sweated/was sweating*} nervously under the bright lights.', why:'While: two long actions in progress at the same time.'},
    {s:'The thief {stole*/was stealing} a sculpture from the museum.', why:'A single finished action: past simple.'},
    {s:'The detective {received*/was receiving} a cryptic message that {led*/was leading} her to an old house.', why:'Two finished actions in sequence: past simple.'},
    {s:'The witness {saw*/was seeing} the suspect running away from the crime scene while she {walked/was walking*} her dog.', why:'Short action (saw) during a longer one (was walking). We don’t usually say “was seeing”.'},
    {s:'While James {shoplifted/was shoplifting*} a wallet from the store, Sarah {kept/was keeping*} a lookout at the door.', why:'While: two actions in progress at the same time.'},
    {s:'While Emma {walked/was walking*} home alone, she was suddenly mugged by someone.', why:'A longer action interrupted by a sudden event.'},
    {s:'She {reported*/was reporting} the crime to the police yesterday.', why:'Finished action at a specific time (yesterday): past simple.'},
    {s:'The police officer {arrived*/was arriving} at the crime scene, {secured*/was securing} the area, and {called*/was calling} for backup.', why:'A chain of actions in chronological order: past simple.'},
    {s:'The witness {described/was describing*} the criminal to the police while the sketch artist {drew/was drawing*} the suspect’s face.', why:'While: two actions in progress at the same time.'},
    {s:'The police {searched/were searching*} for clues the whole night.', why:'An action in progress over a long period (the whole night).'}
   ]},

  {type:'links', tab:'Online', tag:"Let's play!", title:'Finish the lesson with online games.',
   cards:[
    {img:'p24_1.jpg', h:'Breakout: Detectives', p:'Complete the tasks and help solve the case. Write down the numbers you find and add them up to get the secret code.', url:'https://view.genial.ly/646a9ef47f6c5f001a2fc603', btn:'Open the game (Genially)'},
    {img:'p6_4.jpg', h:'Quizlet', p:'Revise the words and do different activities to remember them even better.', url:'https://quizlet.com/_db1w7t?x=1jqt&i=4vrgxy', btn:'Open Quizlet'},
    {img:'p4_10.jpg', h:'Crossword', p:'Practise the spelling of the crime words once more.', url:'https://wordwall.net/resource/56782792', btn:'Open Wordwall'}
   ]}
  ]
};
