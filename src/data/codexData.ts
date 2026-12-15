import type { CodexEntry } from '../types';

interface Knowledge {
  flags?: Record<string, boolean>;
  history?: string[];
  inventory?: { id: string }[];
  currentSceneId?: string;
}

/**
 * A subject is not proof: starting with the cipher doesn't mean the telegram
 * has been read. In particular, relatedScenes/items are metadata, not triggers.
 * The current node is already the last history entry while its first page is
 * being typed, so use only completed visits for facts disclosed in prose.
 */
export function isCodexEntryUnlocked(entry: CodexEntry, state: Knowledge): boolean {
  if (!entry || !state) return false;
  if (entry.isStarter) return true;
  if (entry.unlockFlag && state.flags?.[entry.unlockFlag] === true) return true;
  if (entry.anyUnlockFlags?.some(flag => state.flags?.[flag] === true)) return true;
  const history = state.history;
  if (!entry.afterScenes?.length || !Array.isArray(history)) return false;
  const completed = history.length - (history.at(-1) === state.currentSceneId ? 1 : 0);
  return entry.afterScenes.some(scene => {
    const index = history.indexOf(scene);
    return index >= 0 && index < completed;
  });
}

// Wording is limited to what every route to the trigger has in common. Where
// routes reveal different things, keep them as separate, independently read notes.
export const VAELEN_CODEX: CodexEntry[] = [
  {
    id: 'cx_vance', title: 'Кейлен Вэнс', category: 'Персонажи', isStarter: true,
    content: 'Рыцарь Отлива. Стук к утренней вахте он узнаёт и во сне: два коротких, пауза, ещё один. Так будил его Эйрик.',
  },
  {
    id: 'cx_sera', title: 'Сера Никс', category: 'Персонажи', afterScenes: ['v_prologue_salt_vault'],
    content: 'Проводница Соляного Архива. Она была рядом, когда Кейлен снова сделал вдох. С тех пор дорогу к Волнолому они делят на двоих.',
  },
  {
    id: 'cx_three_rules', title: 'Три правила Волнолома', category: 'Лор',
    afterScenes: ['v_prologue_crossing'],
    content: 'Не отвечай эху. Не называй своего имени глубине. Не отдавай память, не поторговавшись.',
  },
  {
    id: 'cx_pilgrim_letter', title: 'Письмо с разбитого судна', category: 'Документы',
    unlockFlag: 'found_pilgrim_letter',
    content: '«Мам, я соврал. На целый палец выше тебя я только в сапогах. Босиком пока вровень. Метку на косяке не стирай».',
  },
  {
    id: 'cx_gatekeeper_oyvin', title: 'Привратник Ойвин', category: 'Персонажи',
    afterScenes: ['v_gate_echo_oyvin'],
    content: 'В бронзовой решётке у нижней калитки загораются два синих огонька. Ойвин берёт пошлину воспоминаниями. За двоих попросил вкус яблока.',
  },
  {
    id: 'cx_gate_law', title: 'Надпись на решётке', category: 'Документы',
    unlockFlag: 'read_gate_law',
    content: '«С владельца печати Ордена пошлины не брать». Ойвин об этой строчке умолчал.',
  },
  {
    id: 'cx_salt_mara', title: 'Мара', category: 'Персонажи',
    unlockFlag: 'mara_remembered',
    content: 'Девочка с осыпающейся солью на щеках. В галерее она пыталась собрать разбитую чашу. Ей никак не давался второй слог собственного имени. Теперь даётся.',
  },
  {
    id: 'cx_star_eltar', title: 'Звезда Эльтар', category: 'Лор',
    afterScenes: ['v_observatory_star'],
    content: 'Эльтар падает уже триста двенадцать лет. В обсерватории Сера показала Кейлену две риски на стекле. Между ними целое столетие. Обе уместились под краем его ногтя.',
  },
  {
    id: 'cx_crown_still_waters', title: 'Корона Застывших Вод', category: 'Локации',
    afterScenes: ['v_observatory_star'],
    content: 'Первые двенадцать лет Короне хватало одной платы в год. Потом за один день она забрала память у сорока тысяч горожан. Так объяснила Сера, глядя сквозь стекло обсерватории.',
  },
  {
    id: 'cx_sister_isolde', title: 'Мать Изольда и Хор', category: 'Персонажи',
    afterScenes: ['v_chapel_isolde'],
    content: 'Когда Изольда заговорила, в часовне стало слышно, как постукивают башмаки у входа. Хор молчал. Сёстры сами встали под треснувший свод, и Изольда просит прежде всего спросить их, хотят ли они уйти.',
  },
  {
    id: 'cx_prima_meliora', title: 'Записка Мелиор Ксайн', category: 'Документы',
    unlockFlag: 'knows_archive_plan',
    content: '«Предупредить спящего» зачёркнуто. Рядом другими чернилами: «Не предупреждать. М. Ксайн». Мелиор знала, что с каждым приливом кольца будут забирать у Держателя память.',
  },
  {
    id: 'cx_salt_ledger', title: 'Реестр Платы', category: 'Документы',
    unlockFlag: 'saw_ledger_entry', afterScenes: ['v_scriptorium_archives'],
    content: 'Две строки на свинцовой плите. С Кейлена плату не взяли. Эйрик отдал сердце, клятву и память.',
  },
  {
    id: 'cx_ledger_margin', title: 'На полях Реестра', category: 'Документы',
    unlockFlag: 'read_ledger_margin',
    content: '«Из памяти младшего исключить последнюю вахту. По просьбе старшего».',
  },
  {
    id: 'cx_hollow_sentinel', title: 'Полый Страж', category: 'Персонажи',
    anyUnlockFlags: ['saw_ledger_entry', 'sentinel_recalled'],
    afterScenes: ['v_scriptorium_archives', 'v_sentinel_defeated'],
    content: 'Под доспехами Стража Врат оказался Эйрик Вэнс, старший брат Кейлена. В своё время они вместе заступали на утреннюю вахту.',
  },
  {
    id: 'cx_sentinel_gong', title: 'Следы на гонге', category: 'Лор',
    unlockFlag: 'read_sentinel_gong',
    content: 'Две вмятины рядом, третья поодаль. Столько лет Эйрик стучал так, словно за стеной всё ещё спал младший брат.',
  },
  {
    id: 'cx_secret_restored_memory', title: 'Слова Короля', category: 'Секреты',
    unlockFlag: 'heard_king',
    content: 'Ауреан предложил повернуть Астролябию вспять. Он назвал три осколка: песнь Хора, клятву Ордена и имя брата. Король верит, что горожане смогут удержать звезду вместе, если к ним вернётся память.',
  },
];

export const ASTRAL_CODEX: CodexEntry[] = [
  {
    id: 'cx_alcyon_corvette',
    title: 'Корвет «Алкион»',
    category: 'Локации',
    isStarter: true,
    content: 'Корабль капитана Лиры Солис. Под ногами у команды доски палубы, под килем облака нижних островов. Штурман Орион Скиталец нанялся на один рейс.',
  },
  {
    id: 'cx_hawk_constellation',
    title: 'Серебряный Ястреб',
    category: 'Лор',
    afterScenes: ['astral_prologue_harbor'],
    content: 'Звезда в правом крыле погасла первой. По счёту Ориона, когда погаснут остальные шесть, ветер перестанет держать нижние острова.',
  },
  {
    id: 'cx_star_whales',
    title: 'Пение китов',
    category: 'Лор',
    afterScenes: ['astral_aurora_drift', 'astral_whale_song'],
    content: 'Песню сперва чувствуешь подошвами. Потом различаешь паузы, как у пловца, который то уходит под воду, то выныривает за воздухом.',
  },
  {
    id: 'cx_harpoon_star',
    title: 'Надпись на гарпуне',
    category: 'Документы',
    afterScenes: ['astral_whale_song'],
    content: '«И. СОЛИС». Ниже, уже ножом: «За четыре тысячи на Осыпающемся. Прости». Лира узнала почерк отца по тому, как сильно вдавлена последняя буква.',
  },
  {
    id: 'cx_idris_solis',
    title: 'Идрис Солис',
    category: 'Персонажи',
    afterScenes: ['astral_lotus_feast'],
    content: 'Отец Лиры. В лазарете Матушки Лотос с него снимали одежду, распоров оба рукава. Руки у него были обожжены до локтей.',
  },
  {
    id: 'cx_vyarel',
    title: 'Вьярэль',
    category: 'Лор',
    afterScenes: ['astral_lotus_feast'],
    content: 'Матушка Лотос запомнила, как светилась в темноте кровь звёздного дракона на сапогах Идриса. Самого дракона она не видела.',
  },
  {
    id: 'cx_admiral_vor',
    title: 'Кассиан Вор',
    category: 'Персонажи',
    content: 'Адмирал ведёт счёт жителям нижних островов. Под угрозой семьдесят тысяч человек. Вор предлагает использовать огонь Солиса для буксировки.',
    afterScenes: ['astral_admiral_ambush', 'astral_admiral_final'],
  },
  {
    id: 'cx_silver_fleet',
    title: 'Серебряный Флот',
    category: 'Фракции',
    content: 'За «Алкионом» сквозь Врата прошли буксиры, потом баржи. Флагман Серебряного Флота, броненосец «Вектор», шёл последним. Его мачты скребли по своду.',
    afterScenes: ['astral_gates_beyond'],
  },
  {
    id: 'cx_orion_siel',
    title: 'Орион и Сиэль',
    category: 'Персонажи',
    unlockFlag: 'orion_exposed',
    content: 'На карту Шпиля упала тень китёнка. Орден записал штурмана под именем Сиэль, последнее дитя Вьярэля.',
  },
  {
    id: 'cx_silent_vault_order',
    title: 'Орден Безмолвного Небосвода',
    category: 'Фракции',
    unlockFlag: 'orion_exposed',
    content: 'Вместо имени в заголовке дела стоит номер: «Субъект 07». Орден связал Сиэля человеческой плотью и велел привести к Колыбели гарпунщика. К поручению добавлены два слова: «Или наследника».',
  },
  {
    id: 'cx_song_of_names',
    title: 'Нить Имён',
    category: 'Лор',
    afterScenes: ['astral_orion_confession'],
    content: 'По словам Сиэля, с возрастом у китов вырастают рог и чешуя. Такому старому киту, его отцу, можно передать песню трёх сестёр. Их голоса хранятся в саду на Селестии. Для каждого на нити своя петля.',
  },
  {
    id: 'cx_beacon_origins',
    title: 'Маяк Первородных Звёзд',
    category: 'Локации',
    afterScenes: ['astral_gates_beyond', 'astral_beacon_ascent'],
    content: 'Белая лестница вьётся от причала на Небесном Пределе до Колыбели. Здесь прежде разводили ветер, который поддерживает острова.',
  },
  {
    id: 'cx_secret_return',
    title: 'Песнь Возвращения',
    category: 'Секреты',
    unlockFlag: 'ending_true_return',
    content: 'В Колыбели вновь лежит искра. Сначала Лира услышала Вьярэля. Потом ему ответили все три сестры.',
  },
];

export const VESPERA_CODEX: CodexEntry[] = [
  {
    id: 'cx_vane_case', title: 'Дело Бартоломью Вейна', category: 'Документы', isStarter: true,
    content: 'Часовщик Бартоломью Вейн найден мёртвым. Бронзовая улица, часовая мастерская. Следователь Джулиан Стерлинг. Время смерти: ______.',
  },
  {
    id: 'cx_pendulum_core', title: 'Маятниковое Ядро', category: 'Локации',
    afterScenes: ['vesp_workshop_scene'],
    content: 'Ядро паровой сети стоит за циферблатом Собора Шестерён. Вейн хотел доставить туда расчёты до полуночи. В сейфе нашлось золото, а тубуса нет.',
  },
  {
    id: 'cx_vesp_safe', title: 'Обрывок синей саржи', category: 'Документы', unlockFlag: 'clue_safe_opened_by_key',
    content: 'На замке сейфа нет следов взлома. У петли застрял лоскут. Та же ткань проглядывает сквозь прореху на локте Вивьен.',
  },
  {
    id: 'cx_vesp_watch', title: 'Дуга на циферблате', category: 'Документы', unlockFlag: 'clue_moved_watch',
    content: 'Минутную стрелку сдвинули против хода. Царапина начинается на шестой минуте, а заканчивается на сорок седьмой.',
  },
  {
    id: 'cx_vesp_doctor', title: 'Заключение Эшби', category: 'Документы', unlockFlag: 'vesp_signed_certificate',
    content: 'Городская станция приняла вызов Вейна в 20:03 по верхнему времени. Эшби говорила с ним сама. По её заключению, Вейна, вероятно, подняли за шиворот уже после смерти. Сам след не устанавливает причину смерти. Подписано доктором Ленор Эшби.',
  },
  {
    id: 'cx_whistle', title: 'Свисток из каблука', category: 'Документы', afterScenes: ['vesp_corpse_clues'],
    content: 'Вивьен вынула медный свисток из правого сапога мастера. Ещё в мастерской Вейн подзывал им своего помощника, Секунданта.',
  },
  {
    id: 'cx_vent_trail', title: 'Талон лифтёра', category: 'Документы', afterScenes: ['vesp_vent_trail'],
    content: 'По следу белой смазки Стерлинг вышел к служебному подъёмнику. В 20:04 Вейн отменил поездку. В 20:07 в мастерскую поднялся Секундант.',
  },
  {
    id: 'cx_telegram', title: 'Обгоревшая перфолента', category: 'Документы', unlockFlag: 'vesp_decoded_order',
    content: 'С Вейна приказано взыскать «остаток срока», время на часах изменить на 19:47. Подпись: «Э. Х.». На машинке, печатавшей приказ, западает «р».',
  },
  {
    id: 'cx_clockwork_lodge', title: 'Часовая Ложа', category: 'Фракции', afterScenes: ['vesp_catacombs_entry'],
    content: 'Серые мундиры на мостках носят люди Ложи. У поста под Собором они задержали ночную смену. В кассах Нижнего Часа с людей берут плату минутами.',
  },
  {
    id: 'cx_vesp_mary', title: 'Мэри Кроу', category: 'Персонажи', unlockFlag: 'vesp_heard_mary',
    content: 'Мать Вивьен на слух узнавала каждый клапан разводного моста. В тридцать восемь лет она умерла от старости.',
  },
  {
    id: 'cx_vesp_till', title: 'Копия кассовой книги', category: 'Документы', unlockFlag: 'vesp_till_read',
    content: '«Кроу, Мэри». Снято по договорам два года, по распоряжению Ложи ещё двенадцать. Внизу две карандашные копии одного и того же подсчёта.',
  },
  {
    id: 'cx_vesp_pruitt', title: 'Дивиденды', category: 'Документы', unlockFlag: 'vesp_pruitt_receipt',
    content: 'Касса Нижнего Часа выплатила леди Оттолин Прюитт дивиденды. Получатель указан. Плательщик под квитанцией не расписался.',
  },
  {
    id: 'cx_automaton_secundant', title: 'Секундант', category: 'Персонажи', unlockFlag: 'vesp_heard_machine',
    content: 'Служебная запись автоматона: Вейн умер в 20:06. На минуту позже Секундант перевёл часы мастера на 19:47 и перенёс тело в кресло.',
  },
  {
    id: 'cx_vesp_stamp', title: 'Оттиск на копирке', category: 'Документы', unlockFlag: 'vesp_read_stamp',
    content: 'На бумажной ленте Секунданта остались печать Особого часового отдела и росчерк Эдмунда Хэйла.',
  },
  {
    id: 'cx_vesp_father', title: 'Алистер Стерлинг', category: 'Персонажи', unlockFlag: 'vesp_played_cylinder',
    content: 'Отец Джулиана подписал разрешение на первое испытание Ядра. Ему сказали, что квартал пуст. До аварии на Первой станции они с Вейном успели найти обратный ход.',
  },
  {
    id: 'cx_vesp_tube', title: 'Вторая половина расчёта', category: 'Документы', unlockFlag: 'vesp_played_cylinder',
    content: 'Вивьен спрятала тубус Вейна в подкладку пальто. Девушка боялась, что Стерлинг отдаст бумаги комиссару. В галерее она передала их инспектору сама.',
  },
  {
    id: 'cx_vesp_hale', title: 'Признание Эдмунда Хэйла', category: 'Секреты', unlockFlag: 'vesp_heard_hale',
    content: 'Хэйл признал, что распорядился взыскать остаток жизни Вейна и подставить Лигу. Пятнадцать лет назад он же подписал перевод пятнадцати лет из Нижнего Часа раненому Стерлингу.',
  },
];

export function getDefaultWorldCodex(worldId: string): CodexEntry[] {
  if (worldId === 'astral') return ASTRAL_CODEX;
  if (worldId === 'vespera') return VESPERA_CODEX;
  if (worldId === 'vaelen') return VAELEN_CODEX;
  return [];
}
