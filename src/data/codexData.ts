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
    content: 'Когда Изольда заговорила, в часовне стали слышны шаги у входа. Хор молчал. Сёстры сами встали под треснувший свод, и Изольда просит прежде всего спросить их, хотят ли они уйти.',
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
    id: 'cx_alcyon_corvette', title: 'Корвет «Алкион»', category: 'Локации', isStarter: true,
    content: 'Корабль капитана Лиры Солис. Под ногами у команды — доски палубы, под килем — облака нижних островов.',
  },
  {
    id: 'cx_hawk_constellation', title: 'Созвездие Серебряного Ястреба', category: 'Лор',
    afterScenes: ['astral_prologue_harbor'],
    content: 'Первой погасла звезда в правом крыле. Орион насчитал шесть оставшихся. По его словам, когда погаснет последняя, острова сорвутся вниз.',
  },
  {
    id: 'cx_star_whales', title: 'Песня в эфире', category: 'Лор',
    afterScenes: ['astral_aurora_drift', 'astral_whale_song'],
    content: 'Сначала песню чувствуешь подошвами. Потом различаешь паузы, как у пловца, который то уходит под воду, то выныривает за воздухом.',
  },
  {
    id: 'cx_harpoon_star', title: 'Надпись на гарпуне', category: 'Документы',
    afterScenes: ['astral_whale_song'],
    content: '«И. СОЛИС». Ниже, уже ножом: «За четыре тысячи на Осыпающемся. Прости». Лира узнала почерк отца по тому, как сильно вдавлена последняя буква.',
  },
  {
    id: 'cx_idris_solis', title: 'Идрис Солис', category: 'Персонажи',
    afterScenes: ['astral_lotus_feast'],
    content: 'Отец Лиры. Матушка Лотос помнит, как он пришёл с обожжёнными руками и попросил забыть крик раненого дракона.',
  },
  {
    id: 'cx_vyarel', title: 'Вьярэль', category: 'Лор',
    afterScenes: ['astral_lotus_feast'],
    content: 'Дракон, о котором говорила Матушка Лотос. Она видела кровь Вьярэля на сапогах Идриса. Остальное знает с его слов.',
  },
  {
    id: 'cx_admiral_vor', title: 'Адмирал Кассиан Вор', category: 'Персонажи',
    afterScenes: ['astral_admiral_ambush'],
    content: 'Командует «Вектором». Адмирал называет точное число людей, которым грозит падение нижних островов: семьдесят тысяч. В обмен на их спасение он требует Осколок.',
  },
  {
    id: 'cx_silver_fleet', title: 'Серебряный Флот', category: 'Фракции',
    afterScenes: ['astral_admiral_ambush'],
    content: 'Флагман Флота, броненосец «Вектор», вышел наперерез «Алкиону». Его инженеры берутся извлечь энергию из Осколка. Лира пока не видела их расчётов.',
  },
  {
    id: 'cx_orion_siel', title: 'Орион / Сиэль', category: 'Персонажи',
    unlockFlag: 'orion_exposed',
    content: 'На карте обсерватории от Ориона упала тень китёнка. В записях Ордена у штурмана другое имя: Сиэль, последнее дитя Вьярэля.',
  },
  {
    id: 'cx_silent_vault_order', title: 'Орден Безмолвного Небосвода', category: 'Фракции',
    unlockFlag: 'orion_exposed',
    content: 'Вместо имени в заголовке дела стоит номер: «Субъект 07». Орден связал Сиэля человеческой плотью и дал ему одно поручение: привести гарпунщика к колыбели.',
  },
  {
    id: 'cx_song_of_names', title: 'Нить Имён', category: 'Лор',
    afterScenes: ['astral_orion_confession'],
    content: 'Орион показал Лире моток золотой пряжи. Он верит, что вплетённые в нить имена китов вернут Вьярэлю песню.',
  },
  {
    id: 'cx_beacon_origins', title: 'Маяк Первородных Звёзд', category: 'Локации',
    afterScenes: ['astral_gates_beyond', 'astral_beacon_ascent'],
    content: 'На вершине Маяка находится Колыбель. Туда и вёл «Алкион» его штурман.',
  },
  {
    id: 'cx_secret_return', title: 'Песнь Возвращения', category: 'Секреты',
    unlockFlag: 'ending_true_return',
    content: 'Лира вернула Осколок в Колыбель и спела три имени. Тысячи голосов подхватили напев. На палубе «Алкиона» их слышно даже сквозь ветер.',
  },
];

export const VESPERA_CODEX: CodexEntry[] = [
  {
    id: 'cx_vane_case', title: 'Дело Бартоломью Вейна', category: 'Документы', isStarter: true,
    content: 'Мастерская на Бронзовой улице. Часовщик Бартоломью Вейн найден мёртвым. Дело ведёт инспектор Джулиан Стерлинг.',
  },
  {
    id: 'cx_pendulum_core', title: 'Маятниковое Ядро', category: 'Лор',
    afterScenes: ['vesp_workshop_scene'],
    content: 'Ядро регулирует подачу пара в верхние кварталы Весперы. В мастерской Вейна пропал тубус с чертежами. Золото в сейфе осталось нетронутым.',
  },
  {
    id: 'cx_whistle', title: 'Свисток из каблука', category: 'Документы',
    unlockFlag: 'has_whistle',
    content: 'В правом сапоге Вейна оказалось второе дно. Вивьен опознала в медном свистке ключ аварийного сброса автоматонов.',
  },
  {
    id: 'cx_vent_trail', title: 'Белая смазка', category: 'Лор',
    afterScenes: ['vesp_vent_trail'],
    content: 'На полу мастерской остался след эмульсии. Он обрывается у решётки, за которой начинается служебный ход в катакомбы.',
  },
  {
    id: 'cx_telegram', title: 'Обгоревшая перфолента', category: 'Документы',
    afterScenes: ['vesp_decoded_telegram'],
    content: 'На ленте приказ изъять Ядро до полуночи. Перекрыть пар в нижних кварталах, дождаться паники, ввести чрезвычайное правление. Подписи нет.',
  },
  {
    id: 'cx_clockwork_lodge', title: 'Часовая Ложа', category: 'Фракции',
    afterScenes: ['vesp_catacombs_entry'],
    content: 'Наёмники Ложи патрулируют мостки в Паровых Катакомбах. С верхних труб их слышно раньше, чем видно: стальные протезы стучат по настилу.',
  },
  {
    id: 'cx_automaton_secundant', title: 'Автоматон «Секундант»', category: 'Персонажи',
    afterScenes: ['vesp_inquisitor_chamber'],
    content: 'Тяжёлый автоматон с четырьмя манипуляторами охраняет Большой Маятник. Когда Стерлинг вошёл в зал, машина назвала его по фамилии.',
  },
];

export function getDefaultWorldCodex(worldId: string): CodexEntry[] {
  if (worldId === 'astral') return ASTRAL_CODEX;
  if (worldId === 'vespera') return VESPERA_CODEX;
  if (worldId === 'vaelen') return VAELEN_CODEX;
  return [];
}
