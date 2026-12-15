import type { Item, WorldModule } from '../types';
import { ITEM_ILLUSTRATIONS } from '../ui/itemIllustrations';

const tonic: Item = {
  id: 'item-opiate-tonic', name: 'Аптечный тоник', category: 'Consumable', rarity: 'common',
  quantity: 1, usable: true, illustrationUrl: ITEM_ILLUSTRATIONS['item-opiate-tonic'],
  description: 'Под пробкой пахнет лавандой. С возвращением вкуса к тебе обычно возвращается и способность соображать.',
  loreNote: 'На этикетке зачёркнуто «Для господ офицеров». Лазарет давно выдаёт его всем.',
  effectSummary: 'Восстанавливает до 25 здоровья и 25 рассудка.',
  useAction: {
    label: 'Выпить тоник', description: 'Дрожь в руках унимается.',
    healthDelta: 25, sanityDelta: 25, consumedOnUse: true,
  },
};

const whistle: Item = {
  id: 'relic-whistle', name: 'Медный свисток Вейна', category: 'Relic', rarity: 'rare',
  quantity: 1, usable: false, acquiredLocation: 'Мастерская на Бронзовой улице',
  description: 'Плоский, с потёртой буквой «В». На таком Вивьен училась вызывать помощника мастера.',
  loreNote: 'Вивьен говорит, что с другой стороны цеха её всегда слышал только один ученик. Медный.',
};

const zeroTube: Item = {
  id: 'item-zero-tube', name: 'Расчёты Вейна', category: 'Document', quantity: 1, usable: false,
  description: 'Последний лист ещё пахнет уксусом, которым Вейн сводил ошибки. На полях есть и почерк Вивьен.',
  loreNote: 'На обложке: «Нулевой час». Под заголовком место для двух подписей.',
  acquiredLocation: 'Галерея над Большим Маятником',
};

const progress = (subQuestId: string, newJournal: string) => ({
  questId: 'quest-pendulum-core', subQuestId, status: 'completed' as const, newJournal,
});

// The recording predates the siege by two years. Alister knows the design of
// the Core; he cannot know what Hale will do for his son after the siege.
const cylinder = [
  'На пороге галереи под твоей ногой проседает плита. В груди Секунданта щёлкает пружина. На пол выкатывается коробочка: «Наследнику Стерлинга».',
  'Внутри восковой валик. Вивьен ставит его на фонограф у двери. Из раструба доносится покашливание. Ты сразу узнаёшь отца.',
  '[Алистер Стерлинг|neutral] «Джулс, подвинься к раструбу. Я опять записал слишком тихо».',
  'Ты пододвигаешься. Тебе сорок один год. Отец пропал при аварии семнадцать лет назад, а ты всё ещё слушаешься.',
  '[Алистер Стерлинг|pain] «Мы с Бартом Вейном строили Ядро, чтобы котлы по всему городу работали в такт. Когда оно перегревается, мы отводим жар в Нижний Час. Там за это стареют».',
  '[Алистер Стерлинг|pain] «Я подписал разрешение на первое испытание. Мне сказали, что квартал пуст».',
  '[Алистер Стерлинг|neutral] «Мы нашли обратный ход. Один взмах Маятника назад вернёт людям годы. Теперь Барту надо рассчитать, как сразу после взмаха остановить Ядро».',
  '[Алистер Стерлинг|neutral] «Без моих чертежей не собрать схему. Без его расчётов не остановить Маятник вовремя. Если Барт успел всё закончить, ищи его записи в сейфе».',
  'На валике ещё полминуты слышно, как отец сминает бумагу. Видимо, собирался сказать что-то ещё.',
  'Вивьен распарывает подкладку пальто. У самого локтя застрял узкий жестяной тубус. Тот, что пропал из сейфа Вейна.',
  '[Вивьен Кроу|anxious] «Я взяла его, когда вернулась из литейной. Боялась, что вы сразу отдадите бумаги Хэйлу. Знаю, как давно вы дружите. А без наследника Стерлинга мне сюда было не попасть».',
  'Она разворачивает перед тобой лист с заголовком «Нулевой час». На полях два почерка. «Вот досюда считал мастер. Дальше мы работали вместе».',
];

const disclosure = {
  itemsAdded: [zeroTube],
  flagsSet: ['heard_alistair', 'vivienne_confessed', 'has_zero_tube', 'clue_time_trade', 'vesp_played_cylinder'],
};

const workshop = '/images/preset_world_neoverse_1791455441242.webp';
const underground = '/images/preset_world_neoverse_1791453496951.webp';
const justice = 'Копия для города';
const architect = 'Подпись Стерлинга';
const stop = 'Остановка Большого Маятника';

export const vesperaWorld: WorldModule = {
  id: 'vespera',
  title: 'Медный заговор Новой Весперы',
  subtitle: 'Часовой детектив под газовыми фонарями',
  genre: 'Clockwork Steampunk / Gaslight Noir',
  coverImage: '/images/cover_vespera.webp',
  artStyleName: 'Гуашь и тушь газового света',
  artStylePrompt:
    'Victorian clockwork noir in opaque gouache and ink, warm amber gaslight through cold rainy soot fog, brass gears, charcoal wool and wet copper, dramatic restrained shadows',
  theme: {
    primary: '#F59E0B', accent: '#10B981', border: 'rgba(245, 158, 11, 0.35)',
    bgOverlay: 'rgba(12, 10, 8, 0.94)', fontFamilyTitle: "'Cinzel', Georgia, serif",
    fontFamilyBody: "'Lora', Georgia, serif", glowColor: '#F59E0B',
  },
  protagonist: {
    id: 'char-julian', name: 'Инспектор Джулиан Стерлинг',
    role: 'Следователь Магистрата', affiliation: 'Особый часовой отдел', disposition: 'Protagonist',
    visualDescriptor:
      'weary detective in a charcoal wool trenchcoat with brass buckles, battered felt hat, mechanical monocle over left eye',
    statusNote: 'До службы в Магистрате ты был армейским инженером. Время в протоколе всегда пишешь с точностью до минуты.',
  },
  initialCompanion: {
    id: 'char-vivienne', name: 'Вивьен Кроу',
    role: 'Механик, ученица Бартоломью Вейна', affiliation: 'Лига Свободных Стрелок', disposition: 'Wary',
    visualDescriptor:
      'young freckled mechanic with a dark auburn braid and loose curls, copper goggles, navy wool coat over a stained waistcoat, brass upward clock hand in an open ring on her right collar, workshop key on her belt',
    statusNote: 'Вивьен чинит часы в районе Нижний Час. Сегодня она вернулась в мастерскую раньше тебя.',
  },
  initialStats: { health: 100, maxHealth: 100, sanity: 100, maxSanity: 100 },
  initialAttributes: { strength: 11, intellect: 15, perception: 14, charisma: 12 },
  endingsList: [
    {
      id: 'vesp_ending_justice', title: justice, endingType: 'victory', cgUrl: '/scenes/vesp_ending_justice.webp',
      description: 'Показания ушли во все окружные суды. Теперь город знает цену тёплой воды.',
      hint: 'Оставьте уликам больше одного адресата.',
    },
    {
      id: 'vesp_ending_architect', title: architect, endingType: 'victory', cgUrl: '/scenes/vesp_ending_architect.webp',
      description: 'Власть перешла от Часовой Ложи к одному человеку. Временный приказ всё ещё действует.',
      hint: 'Чтобы взять управление на себя, сохраните ясность рассудка.',
    },
    {
      id: 'vesp_ending_sabotage', title: stop, endingType: 'destruction', cgUrl: '/scenes/vesp_ending_sabotage.webp',
      description: 'Башня больше не назначает Нижнему Часу цену за тепло. Какой ценой далась остановка, помнят на набережной.',
      hint: 'Послушайте, чего хочет Вивьен. У спешки есть своя цена.',
    },
  ],
  chapters: [
    { id: 'vespera_ch1', number: 'Глава I', title: 'Ошибка в протоколе', startSceneId: 'vesp_workshop_scene' },
    { id: 'vespera_ch2', number: 'Глава II', title: 'Нижний Час', startSceneId: 'vesp_catacombs_entry' },
    { id: 'vespera_ch3', number: 'Глава III', title: 'Свидетель', startSceneId: 'vesp_inquisitor_chamber' },
    { id: 'vespera_ch4', number: 'Глава IV', title: 'Две минуты', startSceneId: 'vesp_cathedral_dais' },
  ],
  initialInventory: [
    {
      id: 'relic-reverse-chronometer', name: 'Хронометр с обратным анкером', category: 'Relic', rarity: 'relic',
      quantity: 1, charges: 3, maxCharges: 3, usable: true,
      illustrationUrl: ITEM_ILLUSTRATIONS['relic-reverse-chronometer'],
      description: 'Белая стрелка идёт вперёд. Красная проходит последние пять секунд в обратную сторону.',
      loreNote: 'Неделю назад Вейн оставил его у тебя на хранение. «И не вздумай им лечить похмелье. Пять секунд тебе не помогут».',
      effectSummary: 'Из сумки: до 20 здоровья за заряд. Стрелки работают и без лечебного заряда.',
      useAction: {
        label: 'Вернуть пять секунд', description: 'На миг боль отступает.', healthDelta: 20, consumedOnUse: false,
      },
    },
    {
      id: 'relic-wechsler-revolver', name: 'Табельный Векслер в футляре', category: 'Weapon', rarity: 'rare',
      quantity: 1, usable: false, illustrationUrl: ITEM_ILLUSTRATIONS['relic-wechsler-revolver'],
      description: 'На футляре выбит номер Особого часового отдела. По нему караульные проверяют, кто вправе требовать журнал смены.',
      loreNote: 'Комиссар Хэйл принёс тебе футляр прямо в лазарет. «Теперь всё, сынок. Домой поедешь».',
    },
    { ...tonic, quantity: 2 },
    {
      id: 'key-lodge-cipher', name: 'Шифровальный ключ Часовой Ложи', category: 'Key', rarity: 'rare',
      quantity: 1, usable: false, illustrationUrl: ITEM_ILLUSTRATIONS['key-lodge-cipher'],
      description: 'Перфорированный латунный цилиндр. Им можно прочитать ленту из мастерской.',
      loreNote: 'Вейн носил его во внутреннем кармане. Ты вынул ключ при первом осмотре и вписал в протокол под номером один.',
    },
    {
      id: 'item-father-tube', name: 'Тубус Алистера Стерлинга', category: 'Document', quantity: 1, usable: false,
      description: 'В кожаном тубусе отцовские чертежи паровой сети. Герб на крышке стёрся у тебя под пальцами.',
      loreNote: 'После аварии на Первой станции это было всё, что вернули семье. Сегодня Вейн просил принести чертежи к восьми.',
    },
  ],
  initialQuests: [
    {
      id: 'quest-pendulum-core', title: 'Смерть часового мастера',
      objective: 'Выяснить, как погиб Бартоломью Вейн и зачем он вызвал меня на Бронзовую улицу.',
      status: 'active',
      journalEntry: 'Вейн вызвал меня на Бронзовую улицу. Я опоздал на четверть часа. Комиссар уже знает время смерти. Откуда?',
      subQuests: [
        { id: 'sub-workshop', text: 'Проверить время смерти Вейна', status: 'active' },
        { id: 'sub-catacombs', text: 'Добраться до зала Большого Маятника', status: 'active' },
        { id: 'sub-inquisitor', text: 'Установить, кто был в мастерской до меня', status: 'active' },
        { id: 'sub-cathedral', text: 'Закончить дело Вейна до полуночи', status: 'active' },
      ],
    },
  ],
  startSceneId: 'vesp_workshop_scene',
  scenes: {
    vesp_workshop_scene: {
      id: 'vesp_workshop_scene', chapterTitle: 'Глава I: Ошибка в протоколе',
      location: 'Мастерская на Бронзовой улице · 20:15', localImage: workshop,
      visualPrompt: 'Rain against stained glass, green brass lamp. Left, Vivienne beside an open safe in a navy coat with brass open-ring pin. Right, an elderly clockmaker slumped at his workbench, charred telegram under his fingers and a cracked wristwatch reading 19:47. The detective has a leather tube, not a tin one.',
      actionFocus: 'В мастерской Вейна звонит телефон. Строка «Время смерти» ещё пуста.',
      narrative: [
        'Часовщик Бартоломью Вейн ждал тебя к восьми вечера. Ты опоздал на четверть часа. Его ученица Вивьен Кроу встречает тебя в дверях: «Скорее, инспектор!»',
        'Вейн сидит в кресле у верстака. Ты ставишь на пол кожаный тубус с отцовскими чертежами, которые он просил принести. Берёшь Вейна за запястье. Пульса нет.',
        'В протоколе ты успеваешь вывести «Инспектор Джулиан Стерлинг», когда звонит телефон. В трубке голос твоего начальника, комиссара Хэйла.',
        '[Эдмунд Хэйл|neutral] «Джулс, время смерти ставь 19:47. На руке у него часы, сам посмотри. Подозреваемые из Лиги. Утром заберу протокол».',
        'В трубке уже гудки. На запястье Вейна под треснувшим стеклом и правда 19:47. Ты ещё никому не доложил об осмотре. Откуда Хэйл знает, когда встали часы?',
        '«Девятнадцать сорок семь», — повторяешь ты вслух. Вивьен резко оборачивается от открытого сейфа.',
        '[Вивьен Кроу|angry] «Мы ушли отсюда без десяти восемь. А ровно в восемь мастер позвонил мне в литейную. Просил принести заварки. Я вернулась, а он уже вот так сидел».',
        '[Джулиан Стерлинг|neutral] «Погодите. Кто ещё был здесь с вами?»',
        'Вивьен подносит палец к воротнику своего пальто. На тёмно-синей шерсти блестит значок: латунная стрелка в кольце.',
        '[Вивьен Кроу|angry] «Мы из Лиги Свободных Стрелок. Я и механики из литейной. Поставите 19:47, и выйдет, что мастер умер при нас».',
        'Если она права, Вейн был жив ещё тринадцать минут спустя. Ты оставляешь строку пустой. Вивьен кивает на сейф, прижимая пальто локтем к боку.',
        '[Вивьен Кроу|anxious] «Видите? Золото на месте. А жестяной тубус с расчётами мастера пропал. Я должна была к полуночи отвезти его в Собор Шестерён, к Маятниковому Ядру».',
        'Под пальцами Вейна зажата обгоревшая телеграфная лента. В кармане его сюртука ты находишь латунный цилиндр. Вписываешь в протокол: «№ 1. Шифровальный ключ Часовой Ложи».',
        'От кресла до решётки в полу тянется белый след. Снизу пахнет горячим маслом. Прежде чем обвинять Лигу, надо проверить время смерти.',
      ],
      hotspots: [
        {
          id: 'vesp_safe_key', name: 'Дверца сейфа', position: { x: 24.5, y: 25 },
          description: 'Край замочной скважины блестит. На нижней полке лежит обрывок ткани.',
          rewardFlag: 'clue_safe_opened_by_key',
          foundText: 'Замок цел. Под петлёй зажат лоскут синей саржи. Из прорехи на локте у Вивьен тянется такая же синяя нитка.',
        },
        {
          id: 'vesp_watch_glass', name: 'Трещина на часах Вейна', position: { x: 59.3, y: 52.2 },
          description: 'При косом свете на циферблате проступает тонкая дуга.',
          check: { attribute: 'perception', dc: 11, label: 'Различить царапину' },
          rewardFlag: 'clue_moved_watch',
          foundText: 'Минутная стрелка тащила за собой осколок. Царапина идёт против часовой стрелки, от 20:06 до 19:47. Часы перевели на девятнадцать минут назад.',
          failText: 'Стеклянная крошка ссыпалась на циферблат. Начала царапины уже не разобрать.',
        },
      ],
      choices: [
        {
          id: 'c_vesp_inspect_body', text: 'Вызвать доктора Эшби. Пусть осмотрит Вейна',
          targetSceneId: 'vesp_corpse_clues', approach: 'Investigative', tag: 'RECON',
        },
        {
          id: 'c_vesp_inspect_vents', text: 'Попросить Вивьен показать, куда ведёт белый след',
          targetSceneId: 'vesp_vent_trail', approach: 'Shadow', tag: 'DIALOGUE',
        },
        {
          id: 'c_vesp_decode_tape', text: 'Прочитать ленту с помощью шифровального ключа Часовой Ложи',
          targetSceneId: 'vesp_decoded_telegram', approach: 'Investigative', tag: 'RELIC',
          condition: { hasItem: 'key-lodge-cipher' },
        },
      ],
    },

    vesp_corpse_clues: {
      id: 'vesp_corpse_clues', chapterTitle: 'Глава I: Вызов на дом',
      location: 'У верстака Вейна · 20:29', localImage: workshop,
      visualPrompt: 'A rain-soaked physician with a black bag showing a narrow paper receipt to an inspector by a clockmaker’s bench, apprentice holding a boot.',
      actionFocus: 'Доктор Эшби надписывает заключение на обороте квитанции.',
      narrative: [
        'Ленор Эшби уже была в пути, когда ты позвонил. Доктор снимает мокрые перчатки и протягивает тебе квитанцию городской станции. Вызов от Вейна. 20:03.',
        '[Ленор Эшби|anxious] «Я говорила с ним сама. Он жаловался, что выпадают зубы. Во вторник я ставила ему пломбу. Вот здесь. А сегодня и зуба нет».',
        'Доктор отворачивает воротник Вейна. На шее три широкие вмятины, на равном расстоянии одна от другой.',
        '[Ленор Эшби|neutral] «Похоже, его подняли за шиворот уже после смерти. Сам по себе след захвата ещё не доказывает, что Вейна задушили».',
        'Эшби подписывает заключение на обороте квитанции. Через шестнадцать минут после указанного Хэйлом времени Вейн ещё говорил. Теперь у тебя есть тому подтверждение.',
        'На правом сапоге Вейна болтается каблук. Вивьен отвинчивает его. Из тайника ей на ладонь выпадает плоский медный свисток.',
        '[Вивьен Кроу|pain] «Этим свистком мастер звал Секунданта, своего механического помощника. Когда его забрали в Собор, он был с меня ростом. Там ему надставили ещё два локтя».',
        'Вивьен протягивает тебе свисток. Эшби раскрывает пакет для улик. Если опечатать находку, доктор сразу отвезёт её в суд.',
        '[Вивьен Кроу|anxious] «А можно я возьму его с собой? У Секунданта в Соборе пост. Подойдём поближе, свистну. Вдруг ещё помнит наш сигнал? Я знаю дорогу через Нижний Час».',
      ],
      reactivePages: [
        { at: 2, requiredFlags: ['clue_moved_watch'], text: 'Ты зарисовываешь на полях дугу на стекле. Вызов в 20:03 приходится между двумя отметками: 19:47 и 20:06.' },
      ],
      choices: [
        {
          id: 'c_take_whistle_catacombs', text: 'Доверить свисток Вивьен. Ехать к служебному входу в Собор',
          targetSceneId: 'vesp_catacombs_entry', approach: 'Diplomatic', tag: 'DIALOGUE',
          effect: {
            itemsAdded: [whistle], relationshipDelta: 1,
            flagsSet: ['has_whistle', 'clue_morgue_hands', 'clue_vane_aged', 'vesp_signed_certificate'],
            companionToast: '«Верну, когда кончим. Слово механика».',
            questUpdate: progress('sub-workshop', 'В 20:03 Вейн был жив. Эшби подписала заключение. По её мнению, следы захвата появились после смерти.'),
          },
        },
        {
          id: 'c_vesp_doctor_keep_evidence', text: 'Оставить свисток у Эшби как улику. Расшифровать ленту',
          targetSceneId: 'vesp_decoded_telegram', approach: 'Investigative', tag: 'RECON',
          condition: { hasItem: 'key-lodge-cipher' },
          effect: {
            flagsSet: ['clue_morgue_hands', 'clue_vane_aged', 'vesp_signed_certificate', 'whistle_sealed'],
            notification: 'Свисток остаётся у Эшби. Она унесёт пакет в суд.',
          },
        },
      ],
    },

    vesp_vent_trail: {
      id: 'vesp_vent_trail', chapterTitle: 'Глава I: Свидетель под полом',
      location: 'Служебная шахта · 20:40', localImage: underground,
      visualPrompt: 'An apprentice with a lantern speaking to a young lift attendant through an open service grate, wet brass fittings, white oil on black floorboards.',
      actionFocus: 'Из шахты поднимается мальчик в форменной фуражке.',
      narrative: [
        'Белый след обрывается у шахты служебного лифта. Вивьен стучит ключом по трубе. Снизу отвечают трижды. В щели показываются козырёк фуражки и два испуганных глаза.',
        '[Вивьен Кроу|neutral] «Вылезай, Нед. Это инспектор. Мне тоже неприятно».',
        'Юный лифтёр вытирает о штаны пальцы в той же белой смазке и даёт тебе талон. «20:04. Вейн Б. Подъём из мастерской отменён».',
        '[Нед|anxious] «Сам отменил. Я его ещё спросил, чего он вдруг седой. А в 20:07 я поднял к нему Секунданта. Мисс Кроу, вы уж сами инспектору скажите про тубус».',
        '«Про тубус?» Вивьен не смотрит на тебя. Объясняет только, что Секундант раньше помогал Вейну в мастерской. Теперь этот автомат служит в Соборе Шестерён.',
        'Ты записываешь время отмены и время подъёма. Просишь Неда назвать фамилию. Вивьен кладёт ладонь на бланк.',
        '[Вивьен Кроу|angry] «Дадите караулу имя, и парня заберут на допрос. Вам талона мало? Я сама проведу вас к Секунданту через Нижний Час».',
      ],
      reactivePages: [
        { at: 4, requiredFlags: ['clue_safe_opened_by_key'], text: 'Синяя нитка на локте натянулась. Этой рукой Вивьен всё время придерживает пальто.' },
      ],
      choices: [
        {
          id: 'c_vents_advance', text: 'Отпустить Неда. Вписать в протокол только номер талона',
          targetSceneId: 'vesp_catacombs_entry', approach: 'Shadow', tag: 'DIALOGUE',
          effect: {
            relationshipDelta: 2, flagsSet: ['clue_tube_witness', 'league_ally', 'protected_ned', 'clue_vane_aged'],
            companionToast: 'Вивьен впервые называет тебя по имени.',
            questUpdate: progress('sub-workshop', 'Вейн отменил поездку в 20:04. По словам Неда, в 20:07 к Вейну поднялся Секундант. Талон у меня.'),
          },
        },
        {
          id: 'c_vesp_take_witness_name', text: 'Записать имя свидетеля. Проверить его слова по ленте',
          targetSceneId: 'vesp_decoded_telegram', approach: 'Investigative', tag: 'RECON',
          condition: { hasItem: 'key-lodge-cipher' },
          effect: {
            relationshipDelta: -1, flagsSet: ['clue_tube_witness', 'signed_ned', 'clue_vane_aged'],
            companionToast: '«Подпись-то вы получили. А ночевать ему где?»',
          },
        },
      ],
    },

    vesp_decoded_telegram: {
      id: 'vesp_decoded_telegram', chapterTitle: 'Глава I: Два времени',
      location: 'Телеграф Вейна · 20:51', localImage: workshop,
      visualPrompt: 'A curled scorched telegram strip beneath a warm green-shaded reading lamp, brass cipher cylinder and a black-gloved hand.',
      actionFocus: 'На обороте обгоревшей ленты проступает вторая строка.',
      narrative: [
        'Ты вставляешь в телеграф латунный ключ из кармана Вейна и пропускаешь ленту между валиками. На бумагу ложатся две строки. Всюду вместо буквы «р» пробел.',
        '«20:06. Вейн Б. Взыскать остаток с_ока. 20:07. Секунданту пе_евести часы на 19:47. Основание: п_исутствие Лиги. Э. Х.»',
        '[Вивьен Кроу|angry] «Так вот для чего им эти три минуты. В 19:47 мы ещё были здесь. В 19:50 уже ушли».',
        'Э. Х. Эдмунд Хэйл. В твоём отделе есть машинка, у которой западает «р». Комиссар каждую осень обещает заменить рычажок. Каждую осень ты даришь ему новый.',
        '[Джулиан Стерлинг|neutral] «Взыскать остаток срока… Какого срока? Надо спросить у того, кто получил приказ».',
        '[Вивьен Кроу|neutral] «Секундант служит в Соборе Шестерён. Мастер сам его собрал. Хотите поговорить с машиной, я вас проведу. Садимся в трамвай до Нижнего Часа».',
      ],
      reactivePages: [
        { at: 3, requiredFlags: ['vesp_signed_certificate'], text: 'Между последним звонком Вейна и первым приказом прошло три минуты. Ты скрепляешь квитанцию Эшби с лентой.' },
        { at: 3, requiredFlags: ['signed_ned'], text: 'Второй приказ отдан в ту минуту, когда, по словам Неда, поднялся Секундант. Внизу кто-то поворачивает ключ в дверях лифта.' },
      ],
      choices: [
        {
          id: 'c_telegram_advance', text: 'Отправить копию в окружной суд. Найти Секунданта',
          targetSceneId: 'vesp_catacombs_entry', approach: 'Investigative', tag: 'RECON',
          effect: {
            flagsSet: ['knows_conspiracy', 'clue_hale_hand', 'vesp_decoded_order', 'copy_to_court'],
            questUpdate: progress('sub-workshop', 'Кто-то из Особого отдела приказал Секунданту перевести часы Вейна на 19:47. Подпись: Э. Х.'),
          },
        },
        {
          id: 'c_vesp_hide_tape', text: 'Убрать оригинал в футляр. Хэйл услышит о нём от меня',
          targetSceneId: 'vesp_catacombs_entry', approach: 'Diplomatic', tag: 'DIALOGUE',
          effect: {
            flagsSet: ['knows_conspiracy', 'clue_hale_hand', 'vesp_decoded_order', 'kept_tape'],
            relationshipDelta: -1, companionToast: '«А он вам тоже сначала позвонит?»',
            questUpdate: progress('sub-workshop', 'Время на ленте расходится с тем, что продиктовал Хэйл. Оригинал пока у меня.'),
          },
        },
      ],
    },

    vesp_catacombs_entry: {
      id: 'vesp_catacombs_entry', chapterTitle: 'Глава II: Нижний Час',
      location: 'Паровые катакомбы, трамвайное кольцо · 21:18', localImage: underground,
      visualPrompt: 'A brass tram under the red brick arches of underground Vespera, workers waiting on a footbridge in amber steam. Above, a rain-damp clock and an enamel fare board.',
      actionFocus: 'Женщина у кассы снимает перчатку, чтобы заплатить за проезд.',
      narrative: [
        'Внизу, на конечной, кондуктор объявляет: «Нижний Час. Восемь вечера». На твоём хронометре 21:18. Ты берёшься за заводную головку.',
        '[Вивьен Кроу|neutral] «Не переводите. Это только здесь часы отстают. В мастерской и на городской станции время одно и то же. Наверху опять совпадёт».',
        'У кассы старушка прижимает большой палец к стеклу. Счётчик снимает за проезд три минуты. Кассирша выкатывает на блюдце сдачу: двенадцать секунд в стеклянной бусине.',
        'Ты спрашиваешь у Вивьен, с какого счёта берут эти минуты. «Из жизни, инспектор. Сколько заплатил, столько и не проживёшь».',
        '[Вивьен Кроу|pain] «Тётя Агата, вам до дома два пролёта. Давайте провожу».',
        'Старушка смеётся. «Я не маленькая, Вив. Мне тридцать четыре». Вивьен не смеётся.',
        'От касс к Собору ведёт разводной мост. Сейчас он поднят. Чтобы добраться до пульта, вам надо пройти мимо караулки.',
        'Стражники в серых мундирах Часовой Ложи запирают калитку и гонят ночную смену обратно к кассам. «Сказано же, к полуночи собрать со всех!»',
        '[Вивьен Кроу|angry] «Над будкой есть галерея. Я могу вывести людей по ней. А если дёрнуть шнур тревоги, караул обязан открыть ворота. Только посмотрите, сколько там народу».',
        'На поясе у тебя служебный футляр с номером Магистрата. По этому номеру ты вправе потребовать у караула журнал задержаний.',
      ],
      reactivePages: [
        { at: 2, requiredFlags: ['protected_ned'], text: '[Вивьен Кроу|smiling] «Джулиан, держи». На проездном Неда появился второй оттиск. «Обратно тоже бесплатно. У Лиги память хорошая».' },
        { at: 0, requiredFlags: ['signed_ned'], text: 'Уже на первой остановке патруль снимает с трамвая мальчишку в форменной фуражке. Фуражка остаётся на скамье. Вивьен до самой конечной стоит к тебе спиной.' },
        { at: 0, requiredFlags: ['has_whistle'], text: 'На повороте Вивьен зажимает свисток в кулаке, чтобы тот не стукнул о пряжку. Из её ладони выглядывает одна буква «В».' },
        { at: 0, requiredFlags: ['copy_to_court'], text: 'Когда трамвай ныряет под землю, ты уже в четвёртый раз достаёшь из кармана квитанцию суда: «Копия принята, номер дела 771».' },
      ],
      hotspots: [
        {
          id: 'vesp_till_roll', name: 'Катушка у кассы', position: { x: 67, y: 62 },
          description: 'Под стеклом идёт длинный ряд фамилий. Несколько раз повторяется одно и то же имя.',
          rewardFlag: 'vesp_till_read',
          foundText: '«Кроу, Мэри. Удержано: два года по договорам, двенадцать по распоряжению Ложи». Вивьен просит переписать цифры дважды.',
        },
        {
          id: 'vesp_dividend_receipt', name: 'Оборот квитанции', position: { x: 36, y: 55 },
          description: 'В кассовой корзине лежат слипшиеся от пара копии. На изнанке последней видна печать.',
          check: { attribute: 'intellect', dc: 12, label: 'Прочесть зеркальный оттиск' },
          rewardFlag: 'vesp_pruitt_receipt',
          foundText: '«Получатель дивидендов: леди Оттолин Прюитт. Оплачено из кассы Нижнего Часа». Строка для подписи плательщика пуста.',
          failText: 'Бумага разошлась по мокрому сгибу. Половина печати и обрывок фамилии для суда не годятся.',
        },
      ],
      choices: [
        {
          id: 'c_catacomb_stealth', text: 'Помочь Вивьен вывести смену по верхней галерее',
          targetSceneId: 'vesp_steam_valve_puzzle', approach: 'Shadow', tag: 'CAUTIOUS',
          effect: {
            relationshipDelta: 1, flagsSet: ['league_ally', 'vesp_evacuated', 'clue_time_trade'],
            companionToast: 'Вивьен оставляет тебе хвост колонны. Сама идёт впереди.',
          },
        },
        {
          id: 'c_catacomb_shoot_guards', text: 'Выйти к караулу. По служебному номеру потребовать журнал',
          targetSceneId: 'vesp_guards_firefight', approach: 'Audacious', tag: 'AUDACIOUS',
          condition: { hasItem: 'relic-wechsler-revolver' },
          effect: { flagsSet: ['vesp_challenged_patrol', 'clue_time_trade'] },
        },
        {
          id: 'c_catacomb_overload_pipe', text: 'Поднять паровую тревогу, рискуя вызвать давку',
          targetSceneId: 'vesp_steam_valve_puzzle', approach: 'Audacious', tag: 'SACRIFICE',
          effect: {
            sanityDelta: -30, flagsSet: ['vesp_alarm', 'lower_warned', 'clue_time_trade'],
            notification: 'Сигнал дошёл до жилых улиц. У ворот трамвайного кольца началась давка.',
          },
        },
      ],
    },

    // Stable scene/choice IDs survive the old branch. A confrontation is now
    // resolved by a contested warrant and the cost of standing surety.
    vesp_guards_firefight: {
      id: 'vesp_guards_firefight', chapterTitle: 'Глава II: Поручитель',
      location: 'Будка караула · 21:36', localImage: underground,
      visualPrompt: 'A weary uniformed sergeant behind a rain-streaked brass turnstile, holding out a thick logbook to a detective, workers packed behind him.',
      actionFocus: 'Сержант сверяет номер на служебном футляре с записью в журнале.',
      narrative: [
        'Сержант сверяет номер на твоём футляре со списком и сдувает крошки с журнала. На обложке отпечатался масляный круг от пирога.',
        '[Сержант|neutral] «Стерлинг. Есть такой. Вам, господин инспектор, проход свободный. Только сначала распишитесь, что смену я задержал по закону».',
        'В графе «Основание» чужой рукой выведено: «Недостача времени к полуночи. Задержать до погашения». Ниже пустая строка для поручителя.',
        '[Вивьен Кроу|angry] «Я здесь выросла. Половина этих людей меня в школу по утрам собирала. Вы хоть у одного спросили, брал он у вас в долг?»',
        'Ты переворачиваешь страницу. Мелким шрифтом внизу: «Если за смену поручился служащий Магистрата, взыскать недостачу с него. Рабочих отпустить».',
        'Сзади напирают. Калитка бьёт по косяку. Сержант пододвигает к тебе журнал и кладёт рядом перо.',
      ],
      choices: [
        {
          id: 'c_after_firefight_loot', text: 'Взять журнал для суда. Пройти без рабочих',
          targetSceneId: 'vesp_steam_valve_puzzle', approach: 'Investigative', tag: 'RECON',
          effect: {
            healthDelta: -10, relationshipDelta: -1, flagsSet: ['vesp_patrol_log'], itemsAdded: [tonic],
            notification: 'Калитка ударила по рёбрам. Сержант сунул тебе тоник. За спиной снова щёлкнул замок.',
            companionToast: '«Журнал у нас. Люди у них».',
          },
        },
        {
          id: 'c_vesp_stand_surety', text: 'Выпустить смену, заплатив своим временем',
          targetSceneId: 'vesp_steam_valve_puzzle', approach: 'Surrender', tag: 'SACRIFICE',
          effect: {
            healthDelta: -40, relationshipDelta: 2, flagsSet: ['vesp_surety', 'vesp_evacuated', 'league_ally'],
            notification: 'Касса забрала долг с тебя. До поста пришлось идти, держась за стену.',
            companionToast: '«Обопрись, Джулиан. Я выдержу».',
          },
        },
      ],
    },

    vesp_steam_valve_puzzle: {
      id: 'vesp_steam_valve_puzzle', chapterTitle: 'Глава II: Недостающий такт',
      location: 'Пост разводного моста · 22:16', localImage: underground,
      visualPrompt: 'An auburn-haired mechanic in an oil-dark waistcoat listening at a brass bridge console. White and red clock hands seen through amber steam.',
      actionFocus: 'Вивьен отбивает ключом ритм движения моста.',
      narrative: [
        'На посту никого. Ты тянешь рычаг к себе. Пролёт опускается на ладонь и тут же отскакивает вверх. За рекой, у стен Собора, видна лестница. Другого пути к ней нет.',
        '[Вивьен Кроу|neutral] «За мамой я сюда бегала после уроков. Она разводила мост. Могла закрыть глаза и по звуку сказать, какой из семи клапанов сегодня ленится».',
        'Вивьен по очереди стучит ключом по медным колпачкам на пульте. Шесть звенят. Седьмой отзывается глухо. Вивьен пробует ещё раз и замолкает.',
        '[Вивьен Кроу|pain] «Маму звали Мэри Кроу. Ей было тридцать восемь, когда она умерла. В свидетельстве написали: старость. А меня ещё заставили заплатить за исправление даты рождения».',
        'Удар Большого Маятника. На пульте подпрыгивает чашка. Вивьен берётся за рычаг. Между ударом и рывком моста проходит ровно пять секунд.',
        '[Вивьен Кроу|neutral] «Сама я поймаю такт с третьей попытки. Хотите помочь? Дайте знак перед рывком. Или придержите рычаг, пока я ставлю стопор. Бьёт он крепко».',
        'Ты достаёшь хронометр Вейна. Пока белая стрелка идёт вперёд, красная отсчитывает назад как раз пять секунд.',
        'Рядом с пультом шуршит фонограф. На валике с надписью «Должники» записаны сразу несколько голосов. Пока Вивьен ловит такт, можно попробовать разобрать хоть один.',
      ],
      reactivePages: [
        { at: 4, requiredFlags: ['vesp_till_read'], text: 'Ты отдаёшь ей вторую копию расчёта. Она подчёркивает «двенадцать по распоряжению» и складывает бумажку вчетверо.' },
        { at: 0, requiredFlags: ['vesp_evacuated'], text: 'Последняя из работниц оглядывается с верхней галереи. Поднимает ладонь. Вивьен отвечает тем же жестом.' },
        { at: 0, requiredFlags: ['vesp_patrol_log'], text: 'Ты открываешь журнал на чистой странице, чтобы записать время. Вивьен закрывает его, не дав дотронуться пером до бумаги.' },
        { at: 0, requiredFlags: ['vesp_alarm'], text: 'Из-за ворот всё ещё слышно, как люди зовут потерявшихся в толпе. У тебя в кулаке осталась чья-то пуговица.' },
      ],
      choices: [
        {
          id: 'c_valve_synchronized', text: 'Отсчитать пять секунд по красной стрелке и дать Вивьен знак',
          targetSceneId: 'vesp_inquisitor_chamber', approach: 'Diplomatic', tag: 'RELIC',
          condition: { hasItem: 'relic-reverse-chronometer' },
          effect: {
            relationshipDelta: 1, flagsSet: ['bridge_opened_perfect', 'steam_puzzle_solved', 'vesp_heard_mary'],
            companionToast: '«Теперь!» Мост ложится на опоры. Чашка остаётся целой.',
            questUpdate: progress('sub-catacombs', 'Вивьен опустила мост. За ним зал Секунданта.'),
          },
        },
        {
          id: 'c_valve_brute', text: 'Удержать рычаг плечом, пока Вивьен ставит стопор',
          targetSceneId: 'vesp_inquisitor_chamber', approach: 'Audacious', tag: 'AUDACIOUS',
          effect: {
            healthDelta: -25, screenShake: true, flagsSet: ['vesp_bridge_hurt', 'vesp_heard_mary'],
            notification: 'Удар пришёлся в плечо. Вивьен успела подставить стопор.',
            questUpdate: progress('sub-catacombs', 'Мост опущен. Придётся обойтись одной рукой.'),
          },
        },
        {
          id: 'c_vesp_bridge_list', text: 'Пока Вивьен занята, разобрать голоса должников на валике поста',
          targetSceneId: 'vesp_inquisitor_chamber', approach: 'Investigative', tag: 'RECON',
          effect: {
            flagsSet: ['vesp_heard_mary'],
            questUpdate: progress('sub-catacombs', 'Вивьен опустила мост. У поста записывали голоса должников.'),
          },
          skillCheck: {
            attribute: 'intellect', dc: 13, label: 'Разделить голоса на записи',
            passMessage: 'Третий голос читает номера принудительных списаний. Ты снимаешь копию для суда.',
            failMessage: 'Все голоса слились в один. Вивьен трясёт тебя за плечо: мост уже опущен. Ты всё ещё слышишь их (−35 рассудка).',
            passEffect: { flagsSet: ['vesp_voice_list'] },
            failEffect: { sanityDelta: -35, flagsSet: ['vesp_voices_linger'] },
          },
        },
      ],
    },

    vesp_inquisitor_chamber: {
      id: 'vesp_inquisitor_chamber', chapterTitle: 'Глава III: Свидетель',
      location: 'Зал Большого Маятника · 23:10', isKeyBossEncounter: true, localImage: underground,
      visualPrompt: 'Huge four-armed dark brass automaton in a vaulted civic hall beneath a gilded pendulum. A narrow paper tape runs through its fingers. Two human visitors seen from behind.',
      actionFocus: 'Секундант зачитывает выписку из журнала службы.',
      narrative: [
        'Мост за спиной. На четырёхсотой ступени ты останавливаешься перевести дух. На четыреста первой сидит медный великан. Четырьмя руками он складывает бумажную ленту в гармошку.',
        '«Секундант», — шепчет Вивьен. Над вами качается Большой Маятник. За спиной механического стража видна решётка, за ней галерея к пульту Ядра.',
        '[Секундант|neutral] «Инспектор Стерлинг. Ваша явка зарегистрирована. Оставьте бумаги и покиньте зал».',
        '[Джулиан Стерлинг|neutral] «Сначала зарегистрируй моё заявление. Назови время последнего вызова в мастерскую Вейна и зачитай запись».',
        '[Секундант|neutral] «20:06. С Вейна взыскан остаток жизни. Дыхание прекратилось. 20:07. Прибыл в мастерскую. По приказу перевёл часы Вейна на 19:47. Перенёс тело в кресло».',
        '[Вивьен Кроу|angry] «Кто подписал предписание?»',
        'Секундант зажимает конец ленты с подписью в кулаке. Решётка поднимается. Он встаёт, заполняя собой весь проём.',
        '[Секундант|neutral] «Вход для основателей и их наследников. Инспектор Стерлинг, сдайте чертежи вашего отца на вечное хранение. Возврат не предусмотрен».',
        'Свободной рукой Секундант выводит на бланке «Время передачи, с точностью до секунды». Ты нащупываешь в кармане хронометр Вейна. А если показать ему сразу два времени?',
      ],
      reactivePages: [
        { at: 5, requiredFlags: ['vesp_signed_certificate'], text: 'Ты сверяешь показания с заключением Эшби. Вот откуда три следа на мёртвом теле.' },
        { at: 5, requiredFlags: ['clue_tube_witness'], text: 'Нед запомнил время до минуты. Ты ставишь в блокноте галочку против 20:07.' },
        { at: 5, requiredFlags: ['vesp_decoded_order'], text: 'Теперь ты знаешь, что значило «взыскать остаток срока». А вот под приказом на ленте у тебя пока только инициалы.' },
        { at: 0, requiredFlags: ['vesp_voices_linger'], text: 'На лестнице Вивьен дважды окликает тебя. На третий раз ты понимаешь, что этот голос рядом, а не на валике.' },
      ],
      hotspots: [
        {
          id: 'vesp_seal_imprint', name: 'Край сложенной ленты', position: { x: 55, y: 47 },
          description: 'Из медного кулака торчит уголок бумаги. На нём вдавлен круглый штамп.',
          rewardFlag: 'vesp_read_stamp',
          foundText: 'На штампе номер Особого часового отдела и росчерк комиссара Хэйла. Ты снимаешь оттиск на копировальную бумагу.',
        },
      ],
      choices: [
        {
          id: 'c_boss_combat_shoot', text: 'Силой отнять у Секунданта ленту с подписью',
          targetSceneId: 'vesp_inquisitor_combat', approach: 'Audacious', tag: 'AUDACIOUS',
          effect: { healthDelta: -35, screenShake: true, flagsSet: ['vesp_heard_machine'] },
        },
        {
          id: 'c_boss_relic_chronometer', text: 'Показать Секунданту две стрелки с разным временем',
          targetSceneId: 'vesp_inquisitor_chronometer', approach: 'Arcane', tag: 'RELIC',
          condition: { hasItem: 'relic-reverse-chronometer' },
          effect: { flagsSet: ['vesp_heard_machine'] },
        },
        {
          id: 'c_boss_relic_whistle', text: 'Кивнуть Вивьен. Пусть позовёт помощника, как в мастерской',
          targetSceneId: 'vesp_inquisitor_whistle', approach: 'Diplomatic', tag: 'DIALOGUE',
          condition: { hasItem: 'relic-whistle' }, hideIfLocked: true,
          effect: { flagsSet: ['vesp_heard_machine'] },
        },
        {
          id: 'c_boss_bargain_sacrifice', text: 'Отдать отцовские чертежи навсегда',
          targetSceneId: 'vesp_inquisitor_sacrifice', approach: 'Surrender', tag: 'SACRIFICE',
          condition: { hasItem: 'item-father-tube' }, hideIfLocked: true,
          effect: { sanityDelta: -35, itemsRemoved: ['item-father-tube'], flagsSet: ['vesp_heard_machine'] },
        },
      ],
    },

    vesp_inquisitor_combat: {
      id: 'vesp_inquisitor_combat', chapterTitle: 'Глава III: Подлинник',
      location: 'Галерея над Маятником · 23:42', isKeyBossEncounter: true, localImage: underground,
      visualPrompt: 'Silenced bronze giant leaning against a stone arch, torn paper strip in the hand of a weary inspector. A young mechanic kneels beside a brass phonograph.',
      actionFocus: 'Джулиан расправляет смятую ленту. Вивьен склонилась над Секундантом.',
      narrative: [
        'Ты хватаешься за ленту. Секундант резко подаётся назад. Вы оба падаете, и сверху с треском сыплются камни арки.',
        'Ты приходишь в себя по ту сторону решётки. Под головой свёрнутое пальто. Правая рука не разжимается. В ней конец бумажной ленты.',
        '«Взыскать немедленно. Списать на Лигу. Эдмунд Хэйл». Ты узнаёшь хвостик у последней буквы, как на открытках ко дню рождения.',
        'Секундант лежит под обломками арки. Вивьен держит его за медный палец. Привычное тиканье обрывается.',
        '[Вивьен Кроу|pain] «Когда я была маленькая, он поднимал меня вот на этой руке. Давал заглянуть в витрину кондитерской».',
        ...cylinder,
      ],
      reactivePages: [
        { at: 'end', anyFlags: ['clue_safe_opened_by_key', 'clue_tube_witness'], text: 'Ты вынимаешь из блокнота листок с пометкой «Кроу, тубус» и показываешь ей. Вивьен кивает. «Давно понял?»' },
      ],
      choices: [
        {
          id: 'c_combat_boss_victory', text: 'Приобщить ленту к делу. Дать Вивьен минуту проститься',
          targetSceneId: 'vesp_cathedral_dais', approach: 'Investigative', tag: 'RECON',
          effect: {
            ...disclosure,
            flagsSet: [...disclosure.flagsSet, 'inquisitor_destroyed_combat', 'vesp_signed_warrant', 'clue_hale_ordered'],
            questUpdate: progress('sub-inquisitor', 'Секундант перенёс тело. Приказ взыскать с Вейна остаток жизни подписал Эдмунд Хэйл. Подлинник у меня.'),
          },
        },
      ],
    },

    vesp_inquisitor_chronometer: {
      id: 'vesp_inquisitor_chronometer', chapterTitle: 'Глава III: Исправленному верить',
      location: 'Галерея над Маятником · 23:42', isKeyBossEncounter: true, localImage: underground,
      visualPrompt: 'A brass automaton bent over a pocket watch with two hands, rows of handwritten corrections falling from its palm onto the stone steps.',
      actionFocus: 'Секундант пытается записать время передачи хронометра.',
      narrative: [
        '[Джулиан Стерлинг|neutral] «Начнём с хронометра. Запиши время передачи с точностью до секунды. Показания бери с самого прибора».',
        'Секундант склоняется к циферблату. Записывает время по белой стрелке. Красная идёт назад. Он зачёркивает запись, сверяется с красной. Теперь не сходится белая.',
        'Секундант отступает, чтобы не наступить на собственные исправления. Пока лента ползёт вниз по ступеням, вы проскальзываете мимо него в галерею.',
        '[Вивьен Кроу|smiling] «Пока не закончит, даже не обедает. Характер у него от мастера».',
        ...cylinder,
      ],
      reactivePages: [
        { at: 'end', requiredFlags: ['clue_safe_opened_by_key'], text: 'Ты возвращаешь ей лоскут синей саржи из сейфа. Вивьен прикладывает его к прорехе. «Всё-таки дёрнула слишком сильно».' },
      ],
      choices: [
        {
          id: 'c_chronometer_boss_victory', text: 'Подписать за Секунданта. Забрать хронометр и расчёты',
          targetSceneId: 'vesp_cathedral_dais', approach: 'Diplomatic', tag: 'DIALOGUE',
          effect: {
            ...disclosure, sanityDelta: 10,
            flagsSet: [...disclosure.flagsSet, 'inquisitor_temporal_freeze'],
            questUpdate: progress('sub-inquisitor', 'Вейн был мёртв к приходу машины. На валике отца есть способ вернуть время. Вивьен отдала расчёты.'),
          },
        },
      ],
    },

    vesp_inquisitor_whistle: {
      id: 'vesp_inquisitor_whistle', chapterTitle: 'Глава III: Вторая смена',
      location: 'Галерея над Маятником · 23:42', isKeyBossEncounter: true, localImage: underground,
      visualPrompt: 'An enormous brass assistant bows to an apprentice with copper goggles. A tiny whistle against her palm, tender warm light falling across its lowered hands.',
      actionFocus: 'Услышав зов из мастерской, Секундант опускается на колено.',
      narrative: [
        'Вивьен достаёт из кармана медный свисток Вейна. На последней ноте звук срывается. Она смотрит на Секунданта так, будто сейчас за это влетит.',
        '[Секундант|neutral] «Мастер Вейн, вторая смена прибыла. Запросить у мисс Кроу список работ?»',
        '[Вивьен Кроу|pain] «Запросить. Первая работа: пропусти нас. Вторая: утром придёшь в окружной суд и повторишь всё, что сказал про мастера. И про часы».',
        'Секундант берёт её ладонь, ставит на ней чернильную галочку и опускается на колено. Она гладит его по голове.',
        ...cylinder,
      ],
      reactivePages: [
        { at: 'end', requiredFlags: ['clue_safe_opened_by_key'], text: 'Из прорехи в подкладке торчит клочок копировальной бумаги. Ты молча подаёшь Вивьен лоскут из сейфа. «А я гадала, куда он делся».' },
      ],
      choices: [
        {
          id: 'c_whistle_boss_victory', text: 'Пожать Секунданту руку. Взять расчёты и подняться к пульту',
          targetSceneId: 'vesp_cathedral_dais', approach: 'Diplomatic', tag: 'DIALOGUE',
          effect: {
            ...disclosure, relationshipDelta: 1,
            flagsSet: [...disclosure.flagsSet, 'inquisitor_confused', 'vesp_court_witness'],
            companionToast: '«На троих у меня как раз хватит денег на трамвай».',
            questUpdate: progress('sub-inquisitor', 'Секундант согласился дать показания в суде. У меня отцовская запись и расчёты Вейна.'),
          },
        },
      ],
    },

    vesp_inquisitor_sacrifice: {
      id: 'vesp_inquisitor_sacrifice', chapterTitle: 'Глава III: Вечное хранение',
      location: 'Галерея над Маятником · 23:42', isKeyBossEncounter: true, localImage: underground,
      visualPrompt: 'A leather family document tube vanishing into a civic archive slot. The inspector’s empty hand remains raised, the apprentice at his side.',
      actionFocus: 'Секундант выдаёт квитанцию за чертежи Алистера.',
      narrative: [
        'Ты отдаёшь Секунданту кожаный тубус отца. Медные пальцы гладят потёртый герб. Секундант перечисляет содержимое: восемь чертежей, две сметы, счёт за уголь.',
        '[Секундант|neutral] «Один рисунок. Дом с двумя трубами. Подпись неразборчива».',
        'Там написано «папе». Первая «п» в другую сторону. Ты просишь отдать хотя бы этот лист.',
        '[Секундант|neutral] «Выдача отдельных листов запрещена».',
        'В стене лязгает архивный подъёмник. Отцовский тубус уходит в шахту. Секундант выдаёт тебе квитанцию на одну единицу хранения и освобождает проход.',
        ...cylinder,
      ],
      reactivePages: [
        { at: 'end', text: '[Вивьен Кроу|pain] «Если бы я вам тогда сказала…» Она оставляет у тебя на коленях жестяной тубус Вейна. Над шахтой гаснет последний огонёк.' },
      ],
      choices: [
        {
          id: 'c_sacrifice_boss_advance', text: 'Поднять расчёты Вейна. «У нас ещё есть время»',
          targetSceneId: 'vesp_cathedral_dais', approach: 'Surrender', tag: 'SACRIFICE',
          effect: {
            ...disclosure, flagsSet: [...disclosure.flagsSet, 'father_blueprints_sacrificed'],
            questUpdate: progress('sub-inquisitor', 'Машина пришла после смерти Вейна. Обратный ход требует обоих тубусов. Отцовского у меня больше нет.'),
          },
        },
      ],
    },

    vesp_cathedral_dais: {
      id: 'vesp_cathedral_dais', chapterTitle: 'Глава IV: Две минуты',
      location: 'За циферблатом Собора Шестерён · 23:58', localImage: '/scenes/vesp_cathedral_dais.webp',
      visualPrompt: 'Three figures on the far side of the great rain-streaked clock dial, an exhausted grey-haired commissioner holding two chipped teacups, a faceted amber core and a public telegraph.',
      actionFocus: 'Комиссар пододвигает Джулиану чашку с отбитой ручкой.',
      narrative: [
        'В конце галереи, за циферблатом Собора, вы находите Хэйла. У пульта Ядра накрыто на двоих. «Я ждал только Джулса». Комиссар отдаёт Вивьен свою чашку.',
        'Тебе достаётся та, с отбитой ручкой. Ты пил из неё по воскресеньям, пока отец с Хэйлом спорили над чертежами. Сегодня ты кладёшь между вами бланк протокола.',
        '[Джулиан Стерлинг|neutral] «Для протокола, Эдмунд. Кто приказал взыскать с Вейна остаток жизни?»',
        '[Эдмунд Хэйл|neutral] «Я. Чтобы закончить расчёты, Барт занял у Ложи три месяца жизни. В 20:00 я перестал выдавать ему время. В 20:06 подписал приказ забрать всё, что у него оставалось».',
        'Вивьен ставит чашку перед Хэйлом. «Вы его убили. Боялись, что в полночь мастер пустит Маятник в обратную сторону?»',
        '[Эдмунд Хэйл|pain] «Ошибки боялся. Джулс, мы с твоим отцом видели, что остаётся от улицы, когда под домами лопаются котлы».',
        '[Джулиан Стерлинг|angry] «А часы ты велел перевести на 19:47, потому что Лига ещё была в мастерской?»',
        '[Эдмунд Хэйл|neutral] «Да. Пока вы допрашивали бы Лигу, я успел бы забрать бумаги. Джулс, помнишь лазарет после осады? Тебе тогда и до рассвета не давали. Подними чашку».',
        'Под чашкой твоя больничная карточка. Дата пятнадцатилетней давности. «Стерлинг, Джулиан. Зачислено пятнадцать лет. Источник: Нижний Час». Внизу подпись Хэйла.',
        'Пятнадцать лет ты считал, что тебе просто повезло. За стеклом пульта вспыхивают фамилии рабочих. Напротив каждой стоит «Списать в полночь: один год». До полуночи две минуты.',
        '[Джулиан Стерлинг|anxious] «Вивьен, если сейчас просто остановить Маятник?»',
        '[Вивьен Кроу|anxious] «Больше ни у кого ничего не спишут. Но и прожитых лет не вернут. А весь напор пара придётся на котельную у реки. Надо предупредить набережную».',
        '[Эдмунд Хэйл|pain] «Подай срочное ходатайство. Суд даст месяц отсрочки. Или бери ключи от Ядра, садись в моё кресло и сам отменяй ночной сбор. Вот список на завтра».',
        'Хэйл подписывает протокол. «Если отдашь это судье, приложи свою карточку. Пусть знают, во что обошлись твои пятнадцать лет».',
        'Ты снимаешь трубку. «Общую линию». Пока телефонист соединяет, Вивьен раскладывает расчёты Вейна между двумя рукоятями на пульте.',
      ],
      reactivePages: [
        { at: 9, requiredFlags: ['vesp_pruitt_receipt'], text: 'Ты кладёшь рядом квитанцию леди Прюитт. «Ей из той же кассы платили. А чьи годы пошли на этот платёж?» Хэйл молча разглаживает бумагу.' },
        { at: 2, requiredFlags: ['vesp_signed_warrant'], text: 'Ты расправляешь приказ. Хэйл привычно прижимает ладонью уголок, который всё время заворачивается.' },
        { at: 2, requiredFlags: ['kept_tape'], text: 'Ты выкладываешь на стол ленту без буквы «р». «В суд копию не отправлял. Сначала хотел спросить тебя самого». Хэйл кивает. «Спасибо, Джулс».' },
        { at: 2, requiredFlags: ['vesp_read_stamp'], forbiddenFlags: ['vesp_signed_warrant'], text: 'Ты кладёшь оттиск рядом с подписью комиссара на дежурном листе. Хэйл убирает очки в карман.' },
        { at: 'end', minRelationship: 3, hasItemsAll: ['item-father-tube', 'item-zero-tube', 'relic-reverse-chronometer', 'relic-whistle'], requiredFlags: ['vesp_played_cylinder'],
          text: '[Вивьен Кроу|anxious] «Чертежи отца у тебя. Расчёты я проверила. Подпишем вместе, Джулиан? Ты сверишь стрелки, я дам сигнал свистком. Только твои пятнадцать лет тоже придётся вернуть».',
        },
        { at: 'end', maxRelationship: 2, requiredFlags: ['has_zero_tube'],
          text: '[Вивьен Кроу|neutral] «Чтобы вернуть годы, надо тянуть за обе рукояти разом. Я вас знаю четвёртый час, инспектор. Вторую я вам не доверю».',
        },
        { at: 'end', minRelationship: 3, forbiddenFlags: ['has_whistle'], requiredFlags: ['has_zero_tube'],
          text: '[Вивьен Кроу|pain] «Джулиан, помнишь, что отец сказал про обратный ход? На полях у мастера значок свистка. Чем подать сигнал регулятору, я без него не знаю».',
        },
        { at: 'end', minRelationship: 3, requiredFlags: ['father_blueprints_sacrificed', 'has_whistle'],
          text: '[Вивьен Кроу|pain] «Без отцовского чертежа я не рискну делать обратный ход. Там жилые дома, Джулиан».',
        },
      ],
      choices: [
        {
          id: 'c_vesp_ending_justice', text: 'Запросить отсрочку и передать признание во все окружные суды',
          targetSceneId: 'vesp_ending_justice', approach: 'Diplomatic', tag: 'ENDING',
          effect: {
            flagsSet: ['clue_hale_ordered', 'vesp_heard_hale', 'vesp_public_inquiry'],
            questUpdate: progress('sub-cathedral', 'На общей линии принято заявление об убийстве Вейна. Копии ушли во все округа.'),
          },
        },
        {
          id: 'c_vesp_ending_architect', text: 'Отменить списание своим приказом. Занять место Хэйла',
          targetSceneId: 'vesp_ending_architect', approach: 'Arcane', tag: 'ENDING', condition: { minSanity: 40 },
          effect: {
            flagsSet: ['clue_hale_ordered', 'vesp_heard_hale', 'vesp_took_office'],
            questUpdate: progress('sub-cathedral', 'Я отменил ночное взыскание и принял управление Ядром.'),
          },
        },
        {
          id: 'c_vesp_ending_sabotage', text: 'Предупредить набережную и сразу остановить Маятник',
          targetSceneId: 'vesp_ending_sabotage', approach: 'Audacious', tag: 'ENDING',
          effect: {
            flagsSet: ['clue_hale_ordered', 'vesp_heard_hale', 'vesp_emergency_stop'],
            questUpdate: progress('sub-cathedral', 'Маятник остановлен без обратного хода. Списания прекратились.'),
          },
        },
        {
          id: 'c_vesp_ending_zero_hour', text: 'Поверить расчётам Вивьен. Вернуть годы и остановить Маятник',
          targetSceneId: 'vesp_ending_sabotage', approach: 'Diplomatic', tag: 'ENDING', hideIfLocked: true,
          condition: {
            hasItemsAll: ['item-father-tube', 'item-zero-tube', 'relic-reverse-chronometer', 'relic-whistle'],
            requiredFlags: ['vesp_played_cylinder'], minRelationship: 3,
          },
          effect: {
            flagsSet: ['clue_hale_ordered', 'vesp_heard_hale', 'vesp_zero_hour'],
            questUpdate: progress('sub-cathedral', 'Вивьен сверила оба расчёта. Маятник прошёл один взмах назад и остановился.'),
          },
        },
      ],
    },

    vesp_ending_justice: {
      id: 'vesp_ending_justice', chapterTitle: 'Финал: Копия для города',
      location: 'Окружной суд Нижнего Часа · 06:12', isEnding: true, endingType: 'victory',
      endingTitle: justice, localImage: '/scenes/vesp_ending_justice.webp',
      visualPrompt: 'Dawn in a Victorian district court; ordinary residents copy a public case on the backs of tram tickets and menus. Wet coats along the rail, duty judge at the far bench, warm wick light under a cold tall window. No branch-specific witnesses.',
      actionFocus: 'Жители Нижнего Часа переписывают дело Вейна от руки.',
      narrative: [
        'В полночь телеграфист успевает передать срочное ходатайство об отсрочке. Показания Хэйла и твою карточку из лазарета отправляют следом.',
        'Дежурный судья останавливает взыскания на месяц. К часу ночи из каждого округа приходит расписка. К двум у Хэйла уже нет ключа от Собора.',
        'К рассвету в суде Нижнего Часа очередь за копиями дела Вейна. Копии бесплатные, а вот бумага кончилась. Вивьен пишет на обороте трамвайных билетов. Тебе достаётся пачка старых меню.',
        'На столе у судьи лежит проект нового положения. Если за месяц не найдут другого выхода, плательщиков будут выбирать по жребию. На этот раз из всех округов.',
        '[Вивьен Кроу|neutral] «Пишите и это, инспектор. У меня с той стороны ещё полбилета».',
      ],
      reactivePages: [
        { at: 3, requiredFlags: ['vesp_patrol_log'], text: 'Сержант уверяет, что никого не задерживал. Ты открываешь журнал на странице с круглым пятном от пирога. «А. Эту смену», — говорит он.' },
        { at: 3, requiredFlags: ['vesp_till_read'], text: 'Вивьен просит суд проверить, кто забрал у её матери двенадцать лет. Прикладывает копию кассовой книги. В графе «Заявитель» пишет своё имя.' },
        { at: 3, requiredFlags: ['vesp_voice_list'], text: 'У окна с фонографом очередь. Услышав свой голос, каждый поднимает руку. Писарь впервые просит второй журнал.' },
        { at: 2, requiredFlags: ['vesp_court_witness'], text: 'Без четверти шесть в зал входит Секундант. «Свидетелю встать», — читает пристав и поднимает глаза. «Лучше сидите. Потолок». Вивьен смеётся первой.' },
        { at: 2, requiredFlags: ['vesp_signed_warrant'], text: 'Хэйл отказывается от первой части показаний. Секретарь разворачивает подлинник с его подписью. Комиссар садится обратно.' },
        { at: 2, requiredFlags: ['vesp_signed_certificate'], text: 'Эшби приносит сухие перчатки и подписывает заключение ещё раз, уже при судье. Обвинение с Лиги снимают в тот же час.' },
        { at: 2, requiredFlags: ['copy_to_court'], text: 'К делу номер 771 подшивают приказ с пропущенными буквами. Дежурный машинист приносит из кабинета Хэйла старую машинку.' },
        { at: 2, requiredFlags: ['signed_ned'], text: 'Лифтёра отпускают только после твоего второго требования. Фуражку ему приходится покупать новую.' },
      ],
      choices: [],
    },

    vesp_ending_architect: {
      id: 'vesp_ending_architect', chapterTitle: 'Финал: Подпись Стерлинга',
      location: 'Кабинет над циферблатом · 00:01', isEnding: true, endingType: 'victory',
      endingTitle: architect, localImage: '/scenes/vesp_ending_architect.webp',
      visualPrompt: 'Inspector alone at an inherited dark desk high above the wet city, two chipped teacups, a pen suspended over the last page, amber lamps below.',
      actionFocus: 'Джулиан пробует подписаться на месте комиссара.',
      narrative: [
        'Ты принимаешь у Хэйла ключи от Ядра и подписываешь отмену ночного сбора. Приходится зачеркнуть привычное «следователь». Новая должность не влезает в строку.',
        'Лампы Нижнего Часа загораются одна за другой. С набережной звонит диспетчер. «Спасибо. Мы уж думали, на этот раз со всех сразу снимут».',
        'Ядро гудит всё громче. Если не платить за охлаждение чужими годами, придётся до утра остановить три фабрики. А утром решать, из каких денег платить рабочим.',
        '[Вивьен Кроу|neutral] «Мне нужна копия признания. С подписью того, кто убил учителя».',
        'Ты запираешь дело в столе. Обещаешь ей всё отдать завтра. Она снимает со спинки стула пальто и закрывает дверь с той стороны.',
        'Через год, в этот же вечер, ты впервые достаёшь папку из стола. Под ней лежит бланк продления твоих временных полномочий. На обложке всё ещё виден круг от её чашки.',
      ],
      reactivePages: [
        { at: 5, requiredFlags: ['copy_to_court'], text: 'Из суда приходит повестка по делу 771. На этот раз в графе «Вызвать для дачи показаний» твоя фамилия.' },
        { at: 4, minRelationship: 3, text: '[Вивьен Кроу|pain] «Я думала, мы подпишемся оба, Джулиан». Она протягивает ладонь. Ты на секунду поднимаешь перо.' },
        { at: 4, maxRelationship: 2, text: 'Вивьен так и стоит у двери с протянутой рукой. Ни разу не попросила ключей. Только бумагу.' },
      ],
      choices: [],
    },

    vesp_ending_sabotage: {
      id: 'vesp_ending_sabotage', chapterTitle: 'Финал: Остановка Большого Маятника',
      location: 'Набережная Нижнего Часа · 00:02', isEnding: true, endingType: 'destruction',
      endingTitle: stop, localImage: '/scenes/vesp_ending_sabotage.webp',
      visualPrompt: 'Stopped tower clock seen from the lower quay, workers gathering with storm lanterns, a tired man and mechanic looking across the rain-bright river.',
      actionFocus: 'Уличные часы замолчали. Люди на набережной прислушиваются к башне.',
      narrative: [
        'Только когда Маятник замирает, ты слышишь, как тихо без него в Новой Веспере. Из башни доносится одиннадцатый удар. Двенадцатого все ждут зря.',
        'На улице один за другим открываются окна. Люди высовываются из них по пояс. Над самой рекой мальчик в ночной рубашке спрашивает, который час.',
      ],
      reactivePages: [
        { at: 0, requiredFlags: ['vesp_zero_hour'], text: 'Под расчётами две свежие подписи. Вы с Вивьен берётесь за рукояти. Стрелки сходятся. Ты киваешь. По свистку вы разом тянете на себя. Маятник делает один взмах назад.' },
        { at: 0, forbiddenFlags: ['vesp_zero_hour'], text: 'Ты просишь телефониста предупредить набережную. Вивьен тянет за рычаг аварийной остановки. Пар бьёт по трубам. У самой воды лопаются окна котельной.' },
        { at: 'end', requiredFlags: ['vesp_zero_hour'], text: 'В доме у реки Агата одним движением забирается на подоконник. Пробует дотянуться до балкона сестры, как в детстве. Сестра ловит её за лодыжку. Обе хохочут.' },
        { at: 'end', requiredFlags: ['vesp_zero_hour'], text: 'В кассах гаснут стеклянные бусины. Люди получают обратно годы своей жизни. На твоей карточке проступает штамп «Возвращено». Колено впервые со дня осады ноет к дождю.' },
        { at: 'end', requiredFlags: ['vesp_zero_hour'], text: 'Вивьен снимает трубку. Набирает первую цифру домашнего номера и замирает. Она уже знает: сколько ни звони, мама не подойдёт.' },
        { at: 'end', requiredFlags: ['vesp_zero_hour'], text: '[Вивьен Кроу|smiling] «Инспектор… Джулиан. У тебя седина». Она достаёт из кармана ключ и отбивает по перилам ответ мальчику: «Две минуты первого».' },
        { at: 'end', forbiddenFlags: ['vesp_zero_hour'], anyFlags: ['lower_warned', 'vesp_evacuated'], text: 'Котельная стоит по пояс в воде. На верхней галерее бригадир дважды пересчитывает смену. Поднимает над головой обе руки. Все здесь.' },
        { at: 'end', forbiddenFlags: ['vesp_zero_hour', 'lower_warned', 'vesp_evacuated'], text: 'Бригадир у калитки считает вышедших. Не хватает двоих. Вивьен первой спускается в затопленную котельную. Ты лезешь следом.' },
        { at: 'end', forbiddenFlags: ['vesp_zero_hour'], text: 'Кассирша пробует списать время за проезд. Счётчик застыл на нуле. Она пожимает плечами и рвёт билет пополам. «Сегодня за мой счёт».' },
        { at: 'end', forbiddenFlags: ['vesp_zero_hour'], text: 'Те пятнадцать лет остались при тебе. До рассвета вы с Вивьен стоите в цепочке у её дома и передаёте из рук в руки вёдра с водой.' },
      ],
      choices: [],
    },

    vesp_ending_defeat_hp: {
      id: 'vesp_ending_defeat_hp', chapterTitle: 'Конец смены: Вне очереди',
      location: 'Лазарет у нижнего моста · 23:56', isEnding: true, endingType: 'defeat_health',
      endingTitle: 'Вне очереди', localImage: underground,
      visualPrompt: 'A soaked inspector’s hat and bandaged wrist under a charity ward gaslight. Rain on a frosted window and the blurred silhouette of an apprentice standing by.',
      actionFocus: 'Санитар срезает с Джулиана мокрый рукав.',
      narrative: [
        'Ты успеваешь схватить ленту. Секундант дёргает её к себе. Ступени уходят из-под ног. Дальше ты помнишь только голос Вивьен: «Сюда! Скорее!»',
        'Ты приходишь в себя на носилках у дверей лазарета. До полуночи четыре минуты. Ты пытаешься объяснить, что надо обратно в Собор. Санитар наклоняется к тебе.',
        '[Санитар|neutral] «Успокойтесь, господин инспектор. Для вас у нас приказ. Вне очереди, за счёт города».',
        'В соседней палате начинает звонить касса.',
      ],
      choices: [],
    },

    vesp_ending_defeat_sanity: {
      id: 'vesp_ending_defeat_sanity', chapterTitle: 'Конец смены: Показания',
      location: 'Зал Большого Маятника · 23:56', isEnding: true, endingType: 'defeat_sanity',
      endingTitle: 'Показания', localImage: underground,
      visualPrompt: 'A detective on cold stone steps covering page after page with tiny handwritten names, silent brass clockwork figure keeping watch, amber light from a high door.',
      actionFocus: 'Джулиан записывает голоса, которых больше никто не слышит.',
      narrative: [
        'Секундант принял тубус отца. Вивьен говорит, что проход открыт. Просит встать. Но у тебя на коленях блокнот, а в голове всё ещё звучат голоса с валика у моста.',
        'Обязательно надо спросить каждого, согласен ли он отдать своё время. Очередь тянется от ног Секунданта, по лестнице, до самых трамвайных путей.',
        'Ты уже исписал обложку с обеих сторон. Где-то за стеной бьют часы.',
        '[Джулиан Стерлинг|anxious] «Следующий. Скажите, пожалуйста, вашу фамилию. Помедленнее. Я всех запишу».',
      ],
      choices: [],
    },
  },
};
