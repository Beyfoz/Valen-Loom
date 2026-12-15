import { WorldModule } from '../types';
import { ITEM_ILLUSTRATIONS } from '../ui/itemIllustrations';

export const vaelenWorld: WorldModule = {
  id: 'vaelen',
  title: 'Затопленная цитадель Велена',
  subtitle: 'Готическое фэнтези морских глубин',
  genre: 'Dark Fantasy / Eldritch Depths',
  coverImage: '/images/cover_vaelen.webp',
  artStyleName: 'Кьяроскуро: чернила и масло гримуара',
  artStylePrompt:
    'masterpiece dark fantasy oil and ink grimoire illustration, heavy chiaroscuro, volumetric gloomy candle and bioluminescent brine glow, intricate gothic filigree, wet black stone, tenebrism, hyperdetailed textures',
  theme: {
    primary: '#D97706',
    accent: '#38BDF8',
    border: 'rgba(217, 119, 6, 0.35)',
    bgOverlay: 'rgba(7, 11, 19, 0.92)',
    fontFamilyTitle: "'Cinzel', Georgia, serif",
    fontFamilyBody: "'Lora', Georgia, serif",
    glowColor: '#38BDF8',
  },
  protagonist: {
    id: 'char-kaylen',
    name: 'Кейлен Вэнс',
    role: 'Рыцарь Отлива',
    affiliation: 'Орден Волнолома',
    disposition: 'Protagonist',
    visualDescriptor:
      'tall scarred inquisitor knight in blackened riveted plate armor with corroded brass pauldrons, ragged damp leather cloak',
    statusNote: 'Помнит, как вода поднялась до моста. Что случилось потом, никак не может вспомнить.',
  },
  initialCompanion: {
    id: 'char-sera',
    name: 'Сера Никс',
    role: 'Адептка Соляного Архива',
    affiliation: 'Соляной Архив',
    disposition: 'Loyal',
    visualDescriptor:
      'young pale archivist woman with braided silver-black hair, wearing deep indigo scholar robes embroidered with tidal sigils, silver eye amulet',
    statusNote: 'Слышит шёпот утонувших скрипториев и чувствует приливные течения.',
  },
  initialStats: {
    health: 100,
    maxHealth: 100,
    sanity: 100,
    maxSanity: 100,
  },
  initialAttributes: {
    strength: 14,
    intellect: 11,
    perception: 13,
    charisma: 10,
  },
  endingsList: [
    {
      id: 'v_ending_tide_lord',
      title: 'Владыка Застывших Вод',
      description: 'Держатель спасает Три Гавани. Цену за это он платит с каждым приливом.',
      hint: 'Перед решением у Астролябии сохрани не меньше 40 рассудка.',
      endingType: 'victory',
      cgUrl: '/images/preset_world_eldoria_1791455431121.webp',
    },
    {
      id: 'v_ending_dam_break',
      title: 'Разрушитель Дамбы',
      description: 'Узники соли свободны. Волна от падения Эльтара достигает Трёх Гаваней.',
      hint: 'Разбей Астролябию, если готов рискнуть берегом ради спящих.',
      endingType: 'destruction',
      cgUrl: '/images/preset_world_eldoria_1791453485261.webp',
    },
    {
      id: 'v_ending_seal_ward',
      title: 'Печать Вечного Отлива',
      description: 'Сера запечатывает кольца светом фонаря. Берег уцелел, но до спящих больше не добраться.',
      hint: 'К моменту выбора понадобятся приливный фонарь и доверие Серы не ниже 2.',
      endingType: 'sacrifice',
      cgUrl: '/images/preset_world_eldoria_1791455431121.webp',
    },
  ],
  // These optional flag previews follow one ordinary route via the barracks.
  // They are not save data. Tests replay the route from the crypt without a jump.
  chapters: [
    {
      id: 'vaelen_ch1',
      number: 'Глава I',
      title: 'Волнолом Шепчущих Вод',
      startSceneId: 'v_prologue_salt_vault',
      devPreset: { flags: [] },
    },
    {
      id: 'vaelen_ch2',
      number: 'Глава II',
      title: 'Механизмы Утонувших',
      startSceneId: 'v_sluice_antechamber',
      devPreset: { flags: ['trusted_sera_early', 'knows_lullaby', 'gate_opened_key'] },
    },
    {
      id: 'vaelen_ch3',
      number: 'Глава III',
      title: 'Шепчущий Скрипторий',
      startSceneId: 'v_scriptorium_entry',
      alternateStartSceneIds: ['v_scriptorium_archives'],
      devPreset: { flags: ['trusted_sera_early', 'knows_lullaby', 'gate_opened_key', 'found_barracks', 'knows_eirik_name'] },
    },
    {
      id: 'vaelen_ch4',
      number: 'Глава IV',
      title: 'Врата Бездны',
      startSceneId: 'v_abyssal_chasm',
      alternateStartSceneIds: ['v_bridge_eve'],
      devPreset: { flags: ['trusted_sera_early', 'knows_lullaby', 'gate_opened_key', 'found_barracks', 'knows_eirik_name'] },
    },
    {
      id: 'vaelen_ch5',
      number: 'Глава V',
      title: 'Сердце Прилива',
      startSceneId: 'v_inner_sanctum_approach',
      devPreset: { flags: ['trusted_sera_early', 'knows_lullaby', 'gate_opened_key', 'found_barracks', 'knows_eirik_name', 'sentinel_recalled', 'eirik_at_peace'] },
    },
  ],
  initialInventory: [
    {
      id: 'relic-lantern',
      name: 'Приливный фонарь',
      category: 'Relic',
      rarity: 'relic',
      quantity: 1,
      charges: 3,
      maxCharges: 3,
      usable: true,
      illustrationUrl: ITEM_ILLUSTRATIONS['relic-lantern'],
      description:
        'Латунный фонарь с синей искрой под заслонкой. Её видно даже сквозь мутную воду.',
      loreNote:
        'Рыцари Ордена передавали такой огонь, сменяя друг друга на посту.',
      effectSummary: 'Заряд восстанавливает 10 рассудка. Для освещения достаточно искры, заряды не нужны.',
      acquiredLocation: 'Стартовое снаряжение рыцаря',
      useAction: {
        label: 'Зажечь приливное пламя',
        description: 'Успокоиться у огня и восстановить 10 рассудка. Тратит один заряд.',
        sanityDelta: 10,
        consumedOnUse: false,
      },
    },
    {
      id: 'relic-tuning-fork',
      name: 'Обсидиановый камертон',
      category: 'Relic',
      rarity: 'relic',
      quantity: 1,
      usable: false,
      illustrationUrl: ITEM_ILLUSTRATIONS['relic-tuning-fork'],
      description:
        'Тяжёлый вилообразный жезл из вулканического стекла. При ударе порождает разрушительный акустический резонанс.',
      loreNote:
        'Колебания этого камертона разрушают соляные монолиты и кристаллическую броню древних конструктов.',
      effectSummary: 'Применяется в сценах, где нужен звон. Не расходуется.',
      acquiredLocation: 'Стартовое снаряжение рыцаря',
    },
    {
      id: 'item-salt-distillate',
      name: 'Флакон дистиллята лунной соли',
      category: 'Consumable',
      rarity: 'rare',
      quantity: 2,
      usable: true,
      illustrationUrl: ITEM_ILLUSTRATIONS['item-salt-distillate'],
      description:
        'Прозрачная светящаяся жидкость в опечатанной колбе. Очищает кровь от яда солёной гнили и укрепляет рассудок.',
      loreNote:
        'Секретный рецепт Сестёр Соли, добываемый из кристаллизованных слёз приливных духов.',
      effectSummary: 'Восстанавливает 25 здоровья и 25 рассудка.',
      acquiredLocation: 'Сумка ордена',
      useAction: {
        label: 'Осушить флакон',
        description: 'Восстановить 25 здоровья и 25 рассудка.',
        healthDelta: 25,
        sanityDelta: 25,
        consumedOnUse: true,
      },
    },
    {
      id: 'key-causeway-seal',
      name: 'Печать Волнолома Велена',
      category: 'Key',
      rarity: 'rare',
      quantity: 1,
      illustrationUrl: ITEM_ILLUSTRATIONS['key-causeway-seal'],
      description:
        'Тяжёлая бронзовая пластина с гравировкой переплетённых волн и гербом павшего короля.',
      loreNote: 'Отпирает тяжеловесные шлюзовые затворы нижних ярусов.',
      effectSummary: 'Открывает доступ к шлюзам и тайным хранилищам.',
      acquiredLocation: 'Оружейная Волнолома',
    },
  ],
  initialQuests: [
    {
      id: 'quest-frozen-tides',
      title: 'Корона застывших вод',
      objective: 'Добраться до Астролябии Короля Приливов в затопленном Велене.',
      status: 'active',
      journalEntry:
        'Кто-то стучит, как у нас в казарме. Пора вставать на вахту.',
      subQuests: [
        {
          id: 'sub-causeway',
          text: 'Найти проход за Волнолом',
          status: 'active',
        },
        {
          id: 'sub-sluice',
          text: 'Найти дорогу к Вратам Бездны',
          status: 'active',
        },
        {
          id: 'sub-sentinel',
          text: 'Перейти мост и открыть Врата',
          status: 'active',
        },
        {
          id: 'sub-astrolabe',
          text: 'Добраться до Тронного Зала и решить судьбу Астролябии',
          status: 'active',
        },
      ],
    },
  ],
  startSceneId: 'v_causeway_entrance',
  scenes: {
    // 1. Вход
    v_causeway_entrance: {
      id: 'v_causeway_entrance',
      chapterTitle: 'Глава I: Волнолом Шепчущих Вод',
      location: 'Внешний Волнолом цитадели',
      localImage: '/images/preset_world_eldoria_1791455431121.webp',
      visualPrompt:
        'character in black plate armor with a companion woman holding lantern on a gargantuan cyclopean damp stone sea wall, crashing black stormy waves, ruined gothic spires sinking into ocean',
      actionFocus: 'Перед Кейленом замок и решётка, слева пролом, справа тени у боковой двери.',
      hotspots: [
        {
          id: 'hotspot-v1',
          name: 'Замшелый парапет у водослива',
          description: 'Под плотным слоем мокрых водорослей блестит металлическая пряжка походного подсумка.',
          position: { x: 28, y: 72 },
          check: { attribute: 'perception', dc: 11, label: 'Поиск тайников' },
          rewardHealth: 15,
          rewardItem: {
            id: 'item-salt-bandage',
            name: 'Освящённые соляные бинты',
            category: 'Consumable',
            rarity: 'common',
            quantity: 1,
            usable: true,
            description: 'Полосы льна, пропитанные соляным раствором. Помогают остановить кровь.',
            loreNote: 'Оставлены защитниками волнолома.',
            effectSummary: 'Восстанавливает 20 здоровья.',
            useAction: {
              label: 'Перевязать раны',
              description: 'Восстановить здоровье.',
              healthDelta: 20,
              consumedOnUse: true,
            },
          },
          foundText: 'Ты промываешь ссадины и прячешь в сумку чистый моток бинтов.',
        },
        {
          id: 'hotspot-v2',
          name: 'Затопленный саркофаг рыцаря',
          description: 'Тяжёлая каменная крышка покрыта ракушками. Внутри виднеется тусклый металлический блеск.',
          position: { x: 78, y: 80 },
          check: { attribute: 'strength', dc: 13, label: 'Сдвинуть плиту' },
          rewardSanity: 10,
          rewardItem: {
            id: 'relic-ocean-talisman',
            name: 'Оберег Океанической Брони',
            category: 'Relic',
            rarity: 'relic',
            quantity: 1,
            charges: 2,
            maxCharges: 2,
            usable: true,
            description: 'Амулет из чёрного жемчуга. С каждой перевязкой бледнеет одна из двух бусин.',
            loreNote: 'Принадлежал первому маршалу Волнолома.',
            effectSummary: 'Восстанавливает 25 здоровья за один заряд.',
            useAction: {
              label: 'Активировать оберег',
              description: 'Восстановить 25 здоровья.',
              healthDelta: 25,
              consumedOnUse: false,
            },
          },
          foundText: 'На шее рыцаря уцелела нить чёрного жемчуга. Ты узнаёшь оберег первого маршала.',
        },
      ],
      narrative: [
        'Лодка скребёт днищем по камню. Сера выбирается на лестницу, ты привязываешь лодку к кольцу. Пока поднимаетесь к воротам, вода уже заливает нижнюю ступень.',
        'В бронзовой створке ворот вырез под твою печать. За воротами шлюзы. Дальше Скрипторий, где хранятся книги и свинцовые плиты Реестра. Оттуда через мост можно попасть к трону.',
        'Рядом с замком врезана решётка в форме приоткрытого рта. Кто-то за ней старательно прочищает горло.',
        'Слева в стене пролом в галерею Сестёр. Справа по узкому парапету можно добраться до боковой двери. Между тобой и дверью мелькают сгорбленные тени.',
      ],
      reactivePages: [
        {
          at: 0,
          requiredFlags: ['knows_lullaby'],
          text: '[Сера Никс|neutral] «Если позовут, пой. Вот так: „Спи, пока отлив идёт, лодка имя сбережёт…“ Ну, вместе. Слышишь? Вторых вёсел больше нет».',
        },
        {
          at: 'end',
          requiredFlags: ['recon_causeway_breach'],
          text: 'Только с воды было видно, куда ведут ступени за проломом. Лестница огибает ворота и спускается прямо к шлюзам.',
        },
        {
          at: 'end',
          requiredFlags: ['found_pilgrim_letter'],
          text: 'На косяке ворот тоже остались зарубки роста. Две так близко, что между ними едва уместился бы палец.',
        }
      ],
      choices: [
        {
          id: 'c_causeway_open_seal',
          text: 'Открыть ворота печатью Ордена',
          targetSceneId: 'v_sluice_antechamber',
          tag: 'CAUTIOUS',
          approach: 'Investigative',
          actionFocusPrompt: 'character placing heavy bronze seal into an ancient waterlogged gateway mechanism',
          condition: { hasItem: 'key-causeway-seal' },
          effect: {
            questUpdate: {
              questId: 'quest-frozen-tides',
              subQuestId: 'sub-causeway',
              status: 'completed',
              newJournal: 'За спиной остался Волнолом. Мы у шлюзов.',
            },
            flagsSet: ['gate_opened_key'],
            notification: 'Печать встаёт в паз. За воротами звенит цепь.',
          },
        },
        {
          id: 'c_causeway_stealth',
          text: 'Пройти по парапету, пока шумит прибой',
          targetSceneId: 'v_parapet_ambush',
          tag: 'RECON',
          approach: 'Shadow',
          actionFocusPrompt: 'character creeping along a narrow wet stone parapet above roaring sea waves',
          skillCheck: {
            attribute: 'perception',
            dc: 12,
            label: 'Проверка внимательности на парапете',
            passMessage: 'Ты замечаешь, как одна из теней ползёт вдоль карниза. Есть время предупредить Серу.',
            failEffect: { healthDelta: -10 },
            failMessage: 'Из-под карниза выныривает лапа. Ты отшатываешься и бьёшься плечом о камень.',
          },
        },
        {
          id: 'c_causeway_lantern',
          text: 'Осветить парапет фонарём и разглядеть, кто там прячется',
          targetSceneId: 'v_causeway_illuminated',
          tag: 'RELIC',
          approach: 'Arcane',
          actionFocusPrompt: 'character raising a glowing brass lantern casting bright azure radiance over wet gargoyles',
          condition: { hasItem: 'relic-lantern' },
          effect: {
            sanityDelta: 5,
            relationshipDelta: 1,
            companionToast: 'Сера придвигается поближе к огню.',
            flagsSet: ['lantern_revealed_drowned'],
            notification: 'В свете фонаря видны ступени за парапетом.',
          },
        },
        {
          id: 'c_causeway_explore_cloisters',
          text: 'Войти через пролом в галереи Сестёр',
          targetSceneId: 'v_weeping_cloisters',
          tag: 'RECON',
          approach: 'Investigative',
          actionFocusPrompt: 'characters entering narrow crumbling gothic side cloisters with dripping stalactites',
        },
      ],
    },

    // НОВАЯ СЦЕНА 1: Шепчущие галереи скорби
    v_weeping_cloisters: {
      id: 'v_weeping_cloisters',
      chapterTitle: 'Глава I: Шепчущие Галереи',
      location: 'Галереи Шепчущих Сестёр',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'creepy gothic waterlogged cloisters with dripping black water and salt statues holding weeping faces, candle stubs',
      actionFocus: 'Кейлен и Сера медленно ступают по узкой галерее среди плачущих статуй',
      hotspots: [
        {
          id: 'hotspot-v3',
          name: 'Потайная ниша в стене галереи',
          description: 'За каменным покрывалом статуи слабо мерцает свет. В воздухе держится запах ладана.',
          position: { x: 50, y: 65 },
          check: { attribute: 'perception', dc: 12 },
          rewardSanity: 15,
          rewardItem: {
            id: 'relic-flambeau',
            name: 'Кадило Лунного Флогистона',
            category: 'Relic',
            rarity: 'relic',
            quantity: 1,
            charges: 2,
            maxCharges: 2,
            usable: true,
            description: 'Курильница с кристаллами небесной соли. Очищает воздух от солёного морока.',
            loreNote: 'Использовалась при погребении великих магистров.',
            effectSummary: 'Восстанавливает 30 рассудка. Два заряда.',
            useAction: {
              label: 'Воскурить ладан',
              description: 'Очистить разум от безумия.',
              sanityDelta: 30,
              consumedOnUse: false,
            },
          },
          foundText: 'Под каменным покрывалом спрятано кадило. Внутри ещё тлеют кристаллы.',
        },
      ],
      narrative: [
        'Вы с Серой протискиваетесь в пролом. За поворотом ветер стихает. Теперь каждый шаг слышен дважды: сперва под сапогом, потом где-то под полом.',
        'Вдоль узкой галереи стоят каменные Сёстры. На ладонях у каждой по неглубокой чаше. Вода с потолка бьёт по ним вразнобой, и всё же к концу ряда ты различаешь напев.',
        'В конце галереи ступени спускаются к шлюзам. Над вами гудит колокол. В такт ему дрожит одна из плит в стене.',
        'За опрокинутой статуей кто-то всхлипывает. На этот раз эхо молчит.',
      ],
      reactivePages: [
        {
          at: 0,
          requiredFlags: ['knows_eirik_name'],
          text: '[Сера Никс|anxious] «Кейлен, ты слышал? Ойвин сказал: „Эйрик до сих пор стоит у Врат“. Триста лет прошло. А он всё там?»',
        },
        {
          at: 'end',
          requiredFlags: ['knows_lullaby'],
          text: 'Сера беззвучно шевелит губами: «Спи, пока отлив идёт…» Ты подхватываешь про себя вторую строчку.',
        }
      ],
      choices: [
        {
          id: 'c_cloisters_pray',
          text: 'Прочитать у чаш поминальную молитву и спуститься к шлюзам',
          targetSceneId: 'v_sluice_antechamber',
          tag: 'DIALOGUE',
          approach: 'Diplomatic',
          effect: {
            questUpdate: {
              questId: 'quest-frozen-tides',
              subQuestId: 'sub-causeway',
              status: 'completed',
              newJournal: 'За спиной остался Волнолом. Мы у шлюзов.',
            },
            sanityDelta: 15,
            relationshipDelta: 2,
            companionToast: 'Сера дожидается последнего слова.',
            notification: 'В тишине удаётся перевести дух.',
          },
        },
        {
          id: 'c_cloisters_search_secret',
          text: 'Простучать стену под колокольней',
          targetSceneId: 'v_sunken_belltower',
          tag: 'RECON',
          approach: 'Investigative',
          skillCheck: {
            attribute: 'perception',
            dc: 13,
            label: 'Поиск скрытого прохода',
            passMessage: 'За тонкой плитой нашлась винтовая лестница.',
            failEffect: { healthDelta: -10 },
            failMessage: 'Плита застревает. Ты протискиваешься в щель и раздираешь бок о камень.',
          },
        },
        {
          id: 'c_cloisters_back_gate',
          text: 'Обойти статуи и спуститься к шлюзам',
          targetSceneId: 'v_sluice_antechamber',
          tag: 'CAUTIOUS',
          approach: 'Shadow',
          effect: {
            questUpdate: {
              questId: 'quest-frozen-tides',
              subQuestId: 'sub-causeway',
              status: 'completed',
              newJournal: 'За спиной остался Волнолом. Мы у шлюзов.',
            },
          },
        },
      ],
    },

    // НОВАЯ СЦЕНА 2: Затонувшая колокольня
    v_sunken_belltower: {
      id: 'v_sunken_belltower',
      chapterTitle: 'Глава I: Колокольня Приливного Звона',
      location: 'Затонувшая Колокольня',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'massive submerged bronze cathedral bell hanging in flooded gothic tower, shafts of blue light, green verdigris metal',
      actionFocus: 'Кейлен и Сера осматривают исполинский бронзовый колокол над водной гладью',
      hotspots: [
        {
          id: 'hotspot-v4',
          name: 'Язык приливного колокола',
          description: 'На языке колокола выбита древняя руна акустического резонанса.',
          position: { x: 50, y: 40 },
          check: { attribute: 'intellect', dc: 12 },
          rewardSanity: 15,
          rewardFlag: 'knows_bell_resonance',
          foundText: 'Метка на бронзе совпадает с зарубкой на камертоне. Его делали под этот колокол.',
        },
      ],
      narrative: [
        'За плитой вы с Серой находите винтовую лестницу. Она выводит на площадку под самым колоколом. Зелёная от времени бронза едва касается воды.',
        '[Сера Никс|neutral] «Видишь, как соль забила дверь к шлюзам? У тебя ведь с собой камертон. Если попадёшь в тон колоколу, соль осыплется».',
        'Есть и другой путь. С площадки вниз тянется цепь противовеса. Рядом высечена раскрытая книга. Так в Велене отмечали дорогу в Скрипторий, где хранились городские записи.',
      ],
      choices: [
        {
          id: 'c_bell_strike_tuning',
          text: 'Подстроить камертон под гул колокола и идти к шлюзам',
          targetSceneId: 'v_sluice_antechamber',
          tag: 'RELIC',
          approach: 'Arcane',
          condition: { hasItem: 'relic-tuning-fork' },
          effect: {
            questUpdate: {
              questId: 'quest-frozen-tides',
              subQuestId: 'sub-causeway',
              status: 'completed',
              newJournal: 'За спиной остался Волнолом. Мы у шлюзов.',
            },
            flagsSet: ['bell_resonance_active'],
            notification: 'Со сводов осыпается соль.',
          },
        },
        {
          id: 'c_bell_salvage_chains',
          text: 'Спуститься на противовесе сразу в Скрипторий',
          targetSceneId: 'v_scriptorium_entry',
          tag: 'AUDACIOUS',
          approach: 'Audacious',
          effect: {
            questUpdate: {
              questId: 'quest-frozen-tides',
              subQuestId: 'sub-causeway',
              status: 'completed',
              newJournal: 'За спиной остался Волнолом. Мы в Скриптории.',
            },
          },
        },
      ],
    },

    // 2. Освещённый волнолом
    v_causeway_illuminated: {
      id: 'v_causeway_illuminated',
      chapterTitle: 'Глава I: Лазурный Сполох',
      location: 'Озарённый Волнолом',
      localImage: '/images/preset_world_eldoria_1791455431121.webp',
      visualPrompt:
        'magical azure beam of light slicing through sea fog, revealing crouching drowned ghouls in ancient iron scrap on stone ramparts',
      actionFocus: 'Твари прикрывают глаза от синего света. На опустевшем парапете блестит серебряное кольцо.',
      narrative: [
        'Ты направляешь приливный фонарь на парапет и приподнимаешь заслонку. Синяя искра на миг тускнеет под ветром, потом разгорается так, что на камне видна каждая песчинка.',
        'Две твари на парапете разом закрывают глаза ладонями. На одной истлевшая кольчуга, на другой детская рубаха. Обе скользят за край и исчезают в воде.',
        '[Сера Никс|anxious] «Видел, как они заслонились? Вот так же, как мы с тобой».',
        'Сера отодвигает засов боковой двери. За ней спуск к шлюзам. С камней справа, где прятались твари, к тебе под ноги скатывается серебряное кольцо.',
      ],
      choices: [
        {
          id: 'c_illum_enter_gate',
          text: 'Пройти к шлюзам, пока путь свободен',
          targetSceneId: 'v_sluice_antechamber',
          tag: 'CAUTIOUS',
          approach: 'Audacious',
          effect: {
            flagsSet: ['gained_stealth_entry'],
            questUpdate: {
              questId: 'quest-frozen-tides',
              subQuestId: 'sub-causeway',
              status: 'completed',
              newJournal: 'Волнолом пройден без потерь благодаря приливному фонарю.',
            },
          },
        },
        {
          id: 'c_illum_scavenge',
          text: 'Узнать, откуда взялось кольцо',
          targetSceneId: 'v_ghoul_nest_loot',
          tag: 'RECON',
          approach: 'Investigative',
        },
      ],
    },

    // 3. Засада на парапете
    v_parapet_ambush: {
      id: 'v_parapet_ambush',
      chapterTitle: 'Глава I: Когти из Солёной Пены',
      location: 'Внешний карниз волнолома',
      localImage: '/images/preset_world_eldoria_1791455431121.webp',
      visualPrompt:
        'visceral fight on narrow stone ledge, knight clashing weapon against a horrific barnacle encrusted drowned ghoul in splashing waves',
      actionFocus: 'На парапете Сера бросает соль в глаза нападающей твари. Кейлен заслоняет Серу.',
      narrative: [
        'Вы с Серой на узком парапете. Из-под карниза тянется когтистая лапа. Вторая тварь в ржавой кольчуге уже ползёт к Сере по стене.',
        'Сера швыряет ей в глаза горсть соли. Ты успеваешь встать между ними. До боковой двери у тебя за спиной три шага.',
        'На поясе звякает камертон. Обе твари на миг замирают и поворачивают головы на звук.',
      ],
      choices: [
        {
          id: 'c_parapet_strike',
          text: 'Прикрыть Серу и с боем отойти к двери',
          targetSceneId: 'v_sluice_antechamber',
          tag: 'AUDACIOUS',
          approach: 'Audacious',
          effect: {
            healthDelta: -15,
            screenShake: true,
            notification: 'Сера успевает запереть дверь. По руке под латами течёт кровь.',
            questUpdate: {
              questId: 'quest-frozen-tides',
              subQuestId: 'sub-causeway',
              status: 'completed',
              newJournal: 'Мы прошли парапет. Твари остались за дверью, мы у шлюзов.',
            },
          },
        },
        {
          id: 'c_parapet_tuning',
          text: 'Ударить камертоном по камню и проскользнуть в дверь',
          targetSceneId: 'v_sluice_antechamber',
          tag: 'RELIC',
          approach: 'Arcane',
          condition: { hasItem: 'relic-tuning-fork' },
          effect: {
            sanityDelta: -5,
            flagsSet: ['fork_used_early'],
            notification: 'Резкий звон отгоняет тварей. Ещё долго ты не слышишь собственных шагов.',
            questUpdate: {
              questId: 'quest-frozen-tides',
              subQuestId: 'sub-causeway',
              status: 'completed',
              newJournal: 'Мы прошли парапет. Твари остались за дверью, мы у шлюзов.',
            },
          },
        },
      ],
    },

    // 4. Добыча в гнезде
    v_ghoul_nest_loot: {
      id: 'v_ghoul_nest_loot',
      chapterTitle: 'Глава I: Тлеющие Реликвии',
      location: 'Гнездовище падальщиков',
      localImage: '/images/preset_world_eldoria_1791455431121.webp',
      visualPrompt:
        'knight uncovering a silver relic ring from sea debris and dead shells on a stone parapet alcove',
      actionFocus: 'Осмотр сокровищ утонувшего капеллана среди костей и водорослей',
      narrative: [
        'Ты подбираешь кольцо и заглядываешь за камни. Там застряли лоскуты чёрной сутаны и обломок медной пряжки. Сера поворачивает кольцо к свету и читает крошечные буквы на ободке.',
        '[Сера Никс|neutral] «Валиан. Капеллан Волнолома. Он венчал людей в часовне у шлюзов».',
        'Чуть ниже имени на серебре вырезаны слова из венчального обета: «Я узнаю тебя». Сера возвращает тебе кольцо и указывает на открытую дверь к шлюзам.',
      ],
      choices: [
        {
          id: 'c_nest_take_loot',
          text: 'Взять кольцо Валиана и спуститься к шлюзам',
          targetSceneId: 'v_sluice_antechamber',
          tag: 'RECON',
          approach: 'Investigative',
          effect: {
            questUpdate: {
              questId: 'quest-frozen-tides',
              subQuestId: 'sub-causeway',
              status: 'completed',
              newJournal: 'За спиной остался Волнолом. Мы у шлюзов.',
            },
            sanityDelta: 15,
            itemsAdded: [
              {
                id: 'relic-chaplain-ring',
                name: 'Кольцо Капеллана Прилива',
                category: 'Relic',
                rarity: 'rare',
                quantity: 1,
                description: 'Кольцо из чернёного серебра. Изнутри вырезан обет: «Я узнаю тебя».',
                loreNote: 'Освящено перед Великим Затоплением епископом Велена.',
                effectSummary: 'При находке восстанавливает 15 рассудка. Кольцо узнают в часовне.',
              },
            ],
            flagsSet: ['has_chaplain_ring'],
            notification: 'На пальце серебро понемногу теплеет.',
          },
        },
      ],
    },

    // 5. Преддверие шлюзов
    v_sluice_antechamber: {
      id: 'v_sluice_antechamber',
      chapterTitle: 'Глава II: Механизмы Утонувших',
      location: 'Шлюзовые катакомбы',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'massive flooded gothic subterranean chamber with enormous rusted iron gears, water pouring from vaulted ceilings, moss and luminescent fungi',
      actionFocus: 'Кейлен и Сера сверяют указатель к Скрипторию со спуском под водой у насоса.',
      hotspots: [
        {
          id: 'hotspot-v5',
          name: 'Застрявший сундук интенданта',
          description: 'Чугунный ларь зажат между спицами гигантской шестерни.',
          position: { x: 35, y: 75 },
          check: { attribute: 'strength', dc: 12 },
          rewardItem: {
            id: 'item-salt-distillate',
            name: 'Флакон дистиллята лунной соли',
            category: 'Consumable',
            rarity: 'rare',
            quantity: 1,
            usable: true,
            description: 'Восстанавливает 25 здоровья и 25 рассудка.',
            loreNote: 'Интендантский запас ордена.',
            effectSummary: 'Восстанавливает 25 здоровья и 25 рассудка.',
            useAction: {
              label: 'Осушить флакон',
              description: 'Восстановить силы.',
              healthDelta: 25,
              sanityDelta: 25,
              consumedOnUse: true,
            },
          },
          foundText: 'Ларь поддаётся. Между осколками в соломе уцелел один флакон дистиллята.',
        },
      ],
      narrative: [
        'В зале шлюзов вы с Серой стоите по колено в воде. Над головой три неподвижных колеса. За спицами видна лестница в твои старые казармы, ниже на сухих мостках раскинулся рынок.',
        'Слева за дверью часовни поют Сёстры. Справа на стене мелом нарисована раскрытая книга. Здесь спуск в Скрипторий. Через зал с книгами ты помнишь путь к мосту.',
        'Под водой белеют ступени ещё одной лестницы. Сера проводит ладонью по трубе до самого насоса. Если удастся сдвинуть ржавый вентиль, вода уйдёт.',
        '[Сера Никс|neutral] «За насосом тоже можно спуститься. Там катакомбы и старая шахта. Только держись за цепь. Ступени кончаются раньше, чем вода».',
      ],
      reactivePages: [
        {
          at: 0,
          requiredFlags: ['oyvin_friend'],
          forbiddenFlags: ['found_barracks', 'knows_sentinel_pressure_valve', 'sold_memory_market', 'left_memory_market'],
          text: 'Из водостока доносится голос Ойвина: «А кислые-то самые вкусные, а?» Впервые в жизни ты не знаешь, что на это ответить.',
        },
        {
          at: 0,
          requiredFlags: ['oyvin_coerced'],
          forbiddenFlags: ['found_barracks', 'knows_sentinel_pressure_valve', 'sold_memory_market', 'left_memory_market'],
          text: 'Ойвин захлопывает калитку так, что на пол летят куски старого раствора. Сера стряхивает крошки с твоего плеча.',
        },
        {
          at: 0,
          requiredFlags: ['mara_slain'],
          forbiddenFlags: ['found_barracks', 'knows_sentinel_pressure_valve', 'sold_memory_market', 'left_memory_market'],
          text: 'У самого входа Сера садится на ступеньку и достаёт из рукава белый черепок. Ты даже не видел, когда она успела его подобрать.',
        }
      ],
      choices: [
        {
          id: 'c_sluice_to_scriptorium',
          text: 'Идти к мосту через Скрипторий',
          targetSceneId: 'v_scriptorium_entry',
          tag: 'RECON',
          approach: 'Investigative',
          actionFocusPrompt: 'characters entering a waterlogged ancient library with drowned stone lecterns and scrolls',
        },
        {
          id: 'c_sluice_to_chapel',
          text: 'Зайти в часовню Соляных Сестёр',
          targetSceneId: 'v_salt_chapel',
          tag: 'DIALOGUE',
          approach: 'Arcane',
          actionFocusPrompt: 'characters entering a gothic subterranean chapel lit by blue water reflections and drowned candles',
        },
        {
          id: 'c_sluice_repair_pump',
          text: 'Провернуть вентиль и спустить воду',
          targetSceneId: 'v_pump_mechanism',
          tag: 'AUDACIOUS',
          approach: 'Audacious',
          condition: { minHealth: 60 },
        },
        {
          id: 'c_sluice_coral_mine',
          text: 'Спуститься по цепи в Коралловые катакомбы',
          targetSceneId: 'v_coral_catacombs',
          tag: 'RECON',
          approach: 'Investigative',
        },
      ],
    },

    // НОВАЯ СЦЕНА 3: Коралловые катакомбы
    v_coral_catacombs: {
      id: 'v_coral_catacombs',
      chapterTitle: 'Глава II: Коралловый Лабиринт',
      location: 'Коралловые Катакомбы',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'breathtaking subterranean cavern filled with black and turquoise branching bioluminescent corals, human bones embedded in mineral formations',
      actionFocus: 'Зацепившийся за плащ коралл. Голубые полипы освещают путь в часовню.',
      hotspots: [
        {
          id: 'hotspot-v6',
          name: 'Рукоять в толще коралла',
          description: 'Чёрные ветви сомкнулись вокруг костяной рукояти. В расщелине виден узкий край лезвия.',
          position: { x: 70, y: 55 },
          check: { attribute: 'strength', dc: 13 },
          rewardItem: {
            id: 'item-coral-needle',
            name: 'Стилет из Чёрного Коралла',
            category: 'Weapon',
            rarity: 'rare',
            quantity: 1,
            description: 'Стилет из окаменевшего коралла. У рукояти вырезан герб придворной школы дуэлянтов.',
            loreNote: 'Оружие дуэлянтов павшего двора.',
            effectSummary: 'Герб на рукояти служит пропуском в Скриптории.',
          },
          foundText: 'Ветви расходятся. На рукояти уцелел герб придворной школы дуэлянтов.',
        },
      ],
      narrative: [
        'Вы спускаетесь по цепи в катакомбы. На последней ступени тебя кто-то хватает за полу. Ты оборачиваешься. Ткань прочно сидит на крючке чёрного коралла.',
        '[Сера Никс|anxious] «Руками не трогай. У нас один писец такой веточкой перо чинил. Три дня потом левой писал».',
        'Сверху доносится пение Сестёр. На каждой высокой ноте на стенах распускаются голубые полипы. В их свете виден ход наверх, в часовню. А за частоколом шипов под ногами начинаются ступени в шахту.',
      ],
      choices: [
        {
          id: 'c_coral_advance_chapel',
          text: 'Подняться к часовне, пока полипы освещают путь',
          targetSceneId: 'v_salt_chapel',
          tag: 'CAUTIOUS',
          approach: 'Shadow',
        },
        {
          id: 'c_coral_to_mine_shaft',
          text: 'Пробраться между шипами к спуску в шахту',
          targetSceneId: 'v_salt_mine_shaft',
          tag: 'AUDACIOUS',
          approach: 'Audacious',
          skillCheck: {
            attribute: 'perception',
            dc: 12,
            label: 'Разглядеть шипы в полумраке',
            failEffect: { healthDelta: -15 },
            passMessage: 'Ты находишь просвет и придерживаешь ветви краем наплечника. Сера проскальзывает следом.',
            failMessage: 'Шип проходит сквозь перчатку. До самого локтя по руке растекается жгучая боль.',
          },
        },
      ],
    },

    // НОВАЯ СЦЕНА 4: Соляная шахта
    v_salt_mine_shaft: {
      id: 'v_salt_mine_shaft',
      chapterTitle: 'Глава II: Соляная Штольня',
      location: 'Шахта Первородной Соли',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'colossal subterranean crystalline salt cavern, giant cubes of translucent halite shining with azure light, abandoned wooden mining scaffolds',
      actionFocus: 'У мостков ждёт вагонетка, выше в соли видны следы прерванного обеда.',
      hotspots: [
        {
          id: 'hotspot-v7',
          name: 'Жила кристалла лунной соли',
          description: 'Чистейший крупный кристалл соли, пульсирующий прохладным сиянием.',
          position: { x: 45, y: 50 },
          check: { attribute: 'strength', dc: 12 },
          rewardSanity: 20,
          rewardHealth: 20,
          foundText: 'Ты крошишь лунную соль в ладони. Боль слабеет, в голове проясняется.',
        },
      ],
      narrative: [
        'Из зарослей вы выбираетесь на деревянные мостки. Соль здесь выпиливали кубами в два человеческих роста. Под стеклянной коркой остались следы обеда: нож, две луковицы, хлеб с первым надрезом.',
        'Под мостками стоит вагонетка. Рельсы тянутся вниз до самого Скриптория. На борту надпись мелом: «Книги доставлять под расписку».',
        '[Сера Никс|smiling] «Интересно, за нас тоже распишутся? Если хочешь сам посмотреть, когда ждать прилива, вон лестница в обсерваторию. А тут у стены сухой шурф. Там бы развести огонь».',
      ],
      choices: [
        {
          id: 'c_mine_ride_cart',
          text: 'Сесть в вагонетку до Скриптория',
          targetSceneId: 'v_scriptorium_entry',
          tag: 'AUDACIOUS',
          approach: 'Audacious',
          effect: {
            notification: 'На последнем повороте Сера всё-таки отнимает у тебя тормоз.',
          },
        },
        {
          id: 'c_mine_to_observatory',
          text: 'Подняться в обсерваторию',
          targetSceneId: 'v_abyssal_observatory',
          tag: 'RECON',
          approach: 'Investigative',
        },
      ],
    },

    // НОВАЯ СЦЕНА 5: Глубинная обсерватория
    v_abyssal_observatory: {
      id: 'v_abyssal_observatory',
      chapterTitle: 'Глава II: Око Пучины',
      location: 'Глубинная Обсерватория Приливов',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'submerged gothic dome with huge circular glass viewing portal into ocean abyss, giant bioluminescent squids swimming past, bronze astrolabe models',
      actionFocus: 'Сера нашла сегодняшний день в старых таблицах приливов. В полу светится круг стекла.',
      hotspots: [
        {
          id: 'hotspot-v8',
          name: 'Бронзовая модель трёх лун',
          description: 'Настольный прибор со сферами из лазурита и золота.',
          position: { x: 50, y: 70 },
          check: { attribute: 'intellect', dc: 12 },
          rewardSanity: 25,
          rewardFlag: 'knows_moon_cycles',
          foundText: 'Ты сводишь все три луны на одну черту. Противовес скользит вниз. Даже у этого простого прибора есть второе положение.',
        },
      ],
      narrative: [
        'Вы поднимаетесь в обсерваторию. Над прозрачным куполом проплывает скат, на миг в зале темнеет. Только под ногами ярко светится круг стекла, врезанный в пол.',
        'На столе разложены таблицы приливов. Сера берёт грифель на цепочке и ведёт им вниз по столбцу, пока не добирается до нынешнего года.',
        '[Сера Никс|smiling] «Составителю этих таблиц я бы руку пожала. До нас с тобой досчитал, до самого дня. Дальше только пустые клетки».',
        'За столом две двери. Одна ведёт к книгам Скриптория. Вторая приоткрыта, за ней лестница аварийной шахты. «К Вратам». Здесь можно срезать путь до моста.',
      ],
      choices: [
        {
          id: 'c_observatory_study',
          text: 'Сверить последнюю строку с Серой и идти в Скрипторий',
          targetSceneId: 'v_scriptorium_entry',
          tag: 'DIALOGUE',
          approach: 'Investigative',
          effect: {
            sanityDelta: 20,
            relationshipDelta: 2,
            companionToast: '«Дай-ка сюда грифель. Теперь я хочу знать, что будет завтра».',
            flagsSet: ['studied_lunar_charts'],
            notification: 'Между двумя отметками прилива вы вписываете время отлива.',
          },
        },
        {
          id: 'c_observatory_direct_abyss',
          text: 'Спуститься по аварийной шахте прямо к Вратам',
          targetSceneId: 'v_abyssal_chasm',
          tag: 'AUDACIOUS',
          approach: 'Audacious',
          effect: {
            questUpdate: {
              questId: 'quest-frozen-tides',
              subQuestId: 'sub-sluice',
              status: 'completed',
              newJournal: 'Дорога к Вратам нашлась. За мостом Тронный зал.',
            },
          },
        },
      ],
    },

    // 6. Часовня Соляных Сестер
    v_salt_chapel: {
      id: 'v_salt_chapel',
      chapterTitle: 'Глава II: Безмолвные Обеты',
      location: 'Часовня Соляных Сестёр',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'ancient drowned chapel altar carved from translucent sea salt, statues of veiled nuns weeping black brine, glowing ritual braziers',
      actionFocus: 'Сера смахивает соль с алтаря, открывая бороздку и лунку для подношения.',
      narrative: [
        'У входа в часовню полагается снимать обувь. Ряд деревянных башмаков так и стоит на ступени. Вода качает их с носка на пятку. За алтарём видна дверь в Скрипторий.',
        'По обе стороны от алтаря в нишах стоят Соляные Сёстры. Лиц под покрывалами не видно, но ты ясно слышишь, как они поют.',
        'Сера опускается на колени у алтаря и смахивает с камня соль. Бороздка под её пальцем ведёт к круглой лунке.',
        '[Сера Никс|neutral] «Сюда капали дистиллят лунной соли. Просили у Сестёр защиты перед боем. А если хочешь поговорить с настоятельницей, подойди поближе. Мать Изольда одним ухом слышит хуже».',
        'Из-за алтаря доносится отчётливое покашливание.',
      ],
      reactivePages: [
        {
          at: 'end',
          hasItem: 'relic-chaplain-ring',
          text: 'Кольцо Валиана на твоей руке нагрелось так, что хочется окунуть пальцы в воду.',
        }
      ],
      choices: [
        {
          id: 'c_chapel_pray_distillate',
          text: 'Капнуть на алтарь дистиллятом лунной соли',
          targetSceneId: 'v_chapel_blessing',
          tag: 'SACRIFICE',
          approach: 'Diplomatic',
          condition: { hasItem: 'item-salt-distillate' },
          effect: {
            sanityDelta: 30,
            relationshipDelta: 2,
            companionToast: '«Одной капли хватит. Остальное побереги».',
            flagsSet: ['salt_grace_received'],
            notification: 'Пение становится тише. Теперь ты различаешь голоса.',
          },
        },
        {
          id: 'c_chapel_commune_ring',
          text: 'Приложить к алтарю кольцо Валиана',
          targetSceneId: 'v_chapel_memory_vision',
          tag: 'RELIC',
          approach: 'Arcane',
          hideIfLocked: true,
          condition: { hasItem: 'relic-chaplain-ring' },
        },
        {
          id: 'c_chapel_leave_scriptorium',
          text: 'Пройти через часовню в Скрипторий',
          targetSceneId: 'v_scriptorium_entry',
          tag: 'CAUTIOUS',
          approach: 'Shadow',
        },
      ],
    },

    // 7. Благословение часовни
    v_chapel_blessing: {
      id: 'v_chapel_blessing',
      chapterTitle: 'Глава II: Кристальная Благодать',
      location: 'Освящённый Алтарь Соли',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'ethereal blue spirit hands rising from salt altar, imbuing the knight armor and sword with luminous protective crystallizations',
      actionFocus: 'Из капли на алтаре вырастает круглый щит. Кейлен поднимает его за край.',
      narrative: [
        'Ты роняешь в лунку одну каплю дистиллята. От бороздки во все стороны разбегаются белые жилки. На камне проступает круглый щит Ордена. Таким в карауле укрывали раненого, пока за ним не приходила смена.',
        '[Сера Никс|smiling] «Смотри. Ещё тёплый».',
        'Ты поддеваешь ногтями край. Щит легко отходит от камня. С изнанки на нём отпечатались две ладони. Сера уже придерживает для тебя дверь за алтарём.',
      ],
      choices: [
        {
          id: 'c_blessed_take_aegis',
          text: 'Забрать Эгиду Ордена и идти в Скрипторий',
          targetSceneId: 'v_scriptorium_entry',
          tag: 'RELIC',
          approach: 'Audacious',
          effect: {
            itemsAdded: [
              {
                id: 'relic-salt-aegis',
                name: 'Эгида Затонувшего Ордена',
                category: 'Relic',
                rarity: 'relic',
                quantity: 1,
                charges: 2,
                maxCharges: 2,
                usable: true,
                description: 'Щит из лунной соли. На изнанке два тёплых следа ладоней.',
                loreNote: 'Соткан из молитв последних сестёр перед потопом.',
                effectSummary: 'Дважды восстанавливает по 20 здоровья.',
                useAction: {
                  label: 'Приложить ладонь к Эгиде',
                  description: 'Восстановить 20 здоровья. Тратит один заряд.',
                  healthDelta: 20,
                  consumedOnUse: false,
                },
              },
            ],
            flagsSet: ['has_salt_aegis'],
            notification: 'Ты закрепляешь Эгиду на предплечье.',
          },
        },
      ],
    },

    // 8. Видение капеллана
    v_chapel_memory_vision: {
      id: 'v_chapel_memory_vision',
      chapterTitle: 'Глава II: Память Потопа',
      location: 'Океан воспоминаний',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'ghostly memory spectral projection of ancient king in sunken throne holding golden astrolabe amidst rushing tidal cataclysm',
      actionFocus: 'Глазами Валиана Кейлен видит, как бронзовый гонг крепят на левое плечо Маршала.',
      narrative: [
        'Ты прижимаешь кольцо Валиана к камню. «Я узнаю тебя». Обет с кольца звучит в голосе капеллана. Вместо часовни ты видишь его глазами мост в день потопа.',
        'На колено перед тобой опускается Маршал Врат. Забрало закрыто. Руками Валиана ты снимаешь с походного алтаря маленький бронзовый гонг и крепишь к левому наплечнику Маршала.',
        '[Валиан|neutral] «Здесь теперь будет биться твоё сердце. Береги его от звона. Если бронза треснет, я не сумею призвать тебя назад».',
        'Кольцо остывает в твоей руке. Ты снова в часовне. Сера стоит у двери в Скрипторий и ждёт, пока ты очнёшься. Теперь ты знаешь, что на мосту надо беречь гонг.',
      ],
      choices: [
        {
          id: 'c_vision_to_scriptorium',
          text: 'Забрать кольцо и идти в Скрипторий',
          targetSceneId: 'v_scriptorium_entry',
          tag: 'RECON',
          approach: 'Investigative',
          effect: {
            flagsSet: ['knows_sentinel_secret'],
            sanityDelta: 20,
            notification: 'Звук камертона может разбить гонг. Для Стража это будет смерть.',
          },
        },
      ],
    },

    // 9. Насосный механизм
    v_pump_mechanism: {
      id: 'v_pump_mechanism',
      chapterTitle: 'Глава II: Соляной Рычаг',
      location: 'Опорный насосный узел',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'knight straining all muscle strength against an enormous rusted iron wheel covered in barnacles and sea foam',
      actionFocus: 'Кейлен проворачивает вентиль. Сера показывает вынутый стопор, под водой открывается лестница.',
      narrative: [
        'Вентиль не идёт. Ты упираешься ногой в кладку, тянешь обеими руками. Внезапно обод проворачивается так легко, что ты садишься в воду.',
        'Сера стоит по ту сторону колеса и держит в руке ржавый стопор.',
        '[Сера Никс|smiling] «Мне показалось, он мешает».',
        'Под полом кашляет насос. Вода закручивается в воронку, обнажая лестницу. Внизу видна узкая дверь с надписью «Реестр». За ней хранятся записи о жителях Велена. Насос снова кашляет, на этот раз дольше.',
      ],
      choices: [
        {
          id: 'c_pump_drained',
          text: 'Спуститься к Реестру, пока работает насос',
          targetSceneId: 'v_scriptorium_archives',
          tag: 'AUDACIOUS',
          approach: 'Audacious',
          effect: {
            flagsSet: ['sluice_drained'],
            notification: 'Ты успеваешь открыть дверь до того, как вода снова прибывает.',
          },
        },
      ],
    },

    // 10. Вход в Скрипторий
    v_scriptorium_entry: {
      id: 'v_scriptorium_entry',
      chapterTitle: 'Глава III: Шепчущий Скрипторий',
      location: 'Затопленный Скрипторий',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'flooded gothic scriptorium with towering stone bookshelves, submerged floating manuscripts, glowing blue brine mold',
      actionFocus: 'На подставке в затопленном зале лежит книга с золотыми кольцами на обложке. Сера склоняется над ней.',
      narrative: [
        'В Скриптории вода уже подступает к столам. На каждом лежат щипцы для переворачивания страниц. Один свинцовый лист весит с полную миску похлёбки. Невольно думаешь, какие у здешних писцов были плечи.',
        'Посреди зала на высокой подставке лежит Соляной Кодекс. На обложке золотые кольца Астролябии. Сера наклоняется над книгой.',
        'За подставкой светлая лестница ведёт к мосту перед Вратами, а тёмная спускается в хранилища. На двери реликвария, где держали снаряжение караула, знакомое гнездо для печати.',
      ],
      reactivePages: [
        {
          at: 'end',
          hasItem: 'item-coral-needle',
          forbiddenFlags: ['saw_ledger_entry'],
          text: 'В столешницу врезан герб, как на рукояти твоей находки из катакомб. Рядом надпись: «Вход в Реестр. Для сверки имён перед поединком».',
        },
        {
          at: 'end',
          requiredFlags: ['sera_partial_truth'],
          forbiddenFlags: ['noticed_sera_omission', 'missed_archive_note'],
          text: 'Сера прячет руки за спину. У огня она сделала то же самое, когда ты спросил её про Мелиор.',
        },
        {
          at: 'end',
          requiredFlags: ['missed_archive_note'],
          text: 'Сера отошла от книги. Между свинцовыми пластинами больше не видно тонкого листка, который она читала.',
        },
        {
          at: 'end',
          requiredFlags: ['sera_unconfronted'],
          text: 'В кармане шуршит записка из Кодекса. Сера смотрит на тебя поверх раскрытых страниц и ждёт вопроса, которого ты решил не задавать.',
        },
        {
          at: 'end',
          requiredFlags: ['sera_denounced'],
          text: 'Сера держится в трёх шагах от тебя. Стоит тебе замедлить шаг, как замедляет и она.',
        },
        {
          at: 'end',
          requiredFlags: ['sera_used_cold'],
          text: 'На развилке Сера останавливается и ждёт твоего распоряжения.',
        },
        {
          at: 'end',
          requiredFlags: ['sera_forgiven'],
          text: 'Сера кладёт рядом с твоими щипцами вторые. Вдвоём читать свинец легче.',
        }
      ],
      choices: [
        {
          id: 'c_script_read_codex',
          text: 'Прочесть с Серой, что в Кодексе сказано об Астролябии',
          targetSceneId: 'v_scriptorium_codex',
          tag: 'DIALOGUE',
          approach: 'Investigative',
          actionFocusPrompt: 'two scholars examining an ancient glowing lead manuscript with astronomical tidal charts',
        },
        {
          id: 'c_script_search_reliquary',
          text: 'Открыть печатью реликварий и поискать снаряжение',
          targetSceneId: 'v_scriptorium_reliquary',
          tag: 'RECON',
          approach: 'Shadow',
          condition: { hasItem: 'key-causeway-seal' },
        },
        {
          id: 'c_script_forward_abyss',
          text: 'Идти по светлой лестнице к Вратам',
          targetSceneId: 'v_abyssal_chasm',
          tag: 'AUDACIOUS',
          approach: 'Audacious',
          effect: {
            questUpdate: {
              questId: 'quest-frozen-tides',
              subQuestId: 'sub-sluice',
              status: 'completed',
              newJournal: 'Дорога к Вратам нашлась. За мостом Тронный зал.',
            },
          },
        },
        {
          id: 'c_script_duellist_pass',
          text: 'Приложить герб дуэлянтов к оттиску и пройти к Реестру',
          targetSceneId: 'v_scriptorium_archives',
          tag: 'RECON',
          approach: 'Investigative',
          hideIfLocked: true,
          condition: { hasItem: 'item-coral-needle', forbiddenFlags: ['saw_ledger_entry'] },
          effect: {
            flagsSet: ['duellist_passage'],
            notification: 'За столом открывается узкая дверь. В пороге два следа от истёртых каблуков.',
          },
        },
        {
          id: 'c_script_deep_vaults',
          text: 'Спуститься в нижние хранилища',
          targetSceneId: 'v_drowned_scriptorium_depths',
          tag: 'RECON',
          approach: 'Investigative',
        },
      ],
    },

    // НОВАЯ СЦЕНА 6: Затопленный нижний архив
    v_drowned_scriptorium_depths: {
      id: 'v_drowned_scriptorium_depths',
      chapterTitle: 'Глава III: Свинцовый Архив',
      location: 'Нижние Хранилища Скриптория',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'deep submerged vault with rows of sealed lead containers under black water, glowing phosphorescent water plants, diver knight silhouette',
      actionFocus: 'За полками виден мост. Сера вынимает из воды тубус со схемой доспехов, мимо плывёт листок золота.',
      narrative: [
        'В нижнем хранилище вода доходит до пояса. Ты подбираешь полы плаща, чтобы не зацепиться за стеллажи. К ближайшей полке прилип клочок бумаги. Чернила расплылись, но две строчки ещё можно разобрать: «Доспех Стража. Схема».',
        'Сера выуживает со дна кожаный тубус. Крышка крепко притёрта. На ней тот же номер, что и на полке.',
        'За стеллажами видна дорога к Вратам. Чуть выше неё сухой карниз. С него можно разглядеть мост, прежде чем выходить на открытое место.',
        'К твоей руке прилипает тонкий листок золота. В проломе под водой блестят такие же. Ты видел эту позолоту на дверях крипты Вальдемара, основателя Ордена.',
      ],
      reactivePages: [
        {
          at: 'end',
          requiredFlags: ['knows_sentinel_pressure_valve'],
          text: 'Место, где спина доспеха соединяется с горловиной, ты и так можешь начертить по памяти. А вот как подойти к Стражу с этой стороны?',
        }
      ],
      choices: [
        {
          id: 'c_depths_take_cipher',
          text: 'Вскрыть тубус и взять схему с собой к Вратам',
          targetSceneId: 'v_abyssal_chasm',
          tag: 'RECON',
          approach: 'Investigative',
          effect: {
            questUpdate: {
              questId: 'quest-frozen-tides',
              subQuestId: 'sub-sluice',
              status: 'completed',
              newJournal: 'Дорога к Вратам нашлась. За мостом Тронный зал.',
            },
            flagsSet: ['knows_sentinel_pressure_valve'],
            relationshipDelta: 1,
            companionToast: '«Обрати внимание на верхний шов. Видишь кружок?»',
            notification: 'Клапан на спине стравливает давление. Без него Страж не поднимет руку.',
          },
        },
        {
          id: 'c_depths_to_crypt',
          text: 'Нырнуть под стену в крипту Вальдемара',
          targetSceneId: 'v_forgotten_crypt',
          tag: 'AUDACIOUS',
          approach: 'Audacious',
          skillCheck: {
            attribute: 'strength',
            dc: 13,
            label: 'Нырок через узкий пролом',
            failEffect: { healthDelta: -15 },
            passMessage: 'В проломе как раз хватает места для плеч. Ты выныриваешь у ступеней крипты.',
            failMessage: 'Локоть цепляется за острый край пролома. На другой стороне из рукава сочится кровь.',
          },
        },
      ],
    },

    // НОВАЯ СЦЕНА 7: Забытая крипта командора
    v_forgotten_crypt: {
      id: 'v_forgotten_crypt',
      chapterTitle: 'Глава III: Крипта Командора',
      location: 'Забытая Крипта Командора',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'solemn underwater crypt with the ancient Commander lying in relief on a marble tomb; a separate sword lies across it near his fingers; kneeling knight with empty hands',
      actionFocus: 'Кейлен опускается на колено у надгробия. Поперёк каменной плиты лежит клинок Вальдемара.',
      narrative: [
        'У ног каменного Вальдемара блестит потёртая ступенька. Каждый рыцарь Волнолома опускался на неё правым коленом. Твоё колено по старой памяти находит выемку. Сера останавливается рядом.',
        'Поперёк надгробия лежит клинок основателя Ордена. На стали первая строка присяги: «Пока волна бьёт о камень, мы держим рубеж». За изголовьем две арки: одна выходит к мосту, вторая к Реестру.',
      ],
      reactivePages: [
        {
          at: 'end',
          forbiddenFlags: ['shard_oath'],
          text: 'Каменные пальцы разжимаются. Тому, кто примет клинок, подчинится даже Страж Врат. Ты тянешься к рукояти и слышишь, как из-под плиты Вальдемар продолжает читать присягу. Ещё слово, и пальцы вновь сомкнутся.',
        },
        {
          at: 'end',
          requiredFlags: ['shard_oath'],
          text: 'Каменные пальцы уже сомкнулись на рукояти. В ладони бьётся в такт твоему сердцу крошечный Осколок Присяги. За аркой впереди виден мост.',
        }
      ],
      choices: [
        {
          id: 'c_crypt_take_blade',
          text: 'Взять клинок Командора и выйти к мосту',
          targetSceneId: 'v_abyssal_chasm',
          condition: { forbiddenFlags: ['shard_oath'] },
          hideIfLocked: true,
          tag: 'RELIC',
          approach: 'Audacious',
          effect: {
            questUpdate: {
              questId: 'quest-frozen-tides',
              subQuestId: 'sub-sluice',
              status: 'completed',
              newJournal: 'Дорога к Вратам нашлась. За мостом Тронный зал.',
            },
            sanityDelta: 20,
            itemsAdded: [
              {
                id: 'item-commander-blade',
                name: 'Клинок Командора Вальдемара',
                category: 'Weapon',
                rarity: 'relic',
                quantity: 1,
                description: 'Меч Вальдемара из метеоритной стали. На клинке первая строка присяги Ордена.',
                loreNote: 'Оружие основателя Волнолома.',
                effectSummary: 'Даёт право приказать Стражу преклонить колено.',
              },
            ],
            flagsSet: ['has_commander_blade'],
            notification: 'Голос под плитой смолкает. На клинке проступает знак твоего чина.',
          },
        },
        {
          id: 'c_crypt_leave_respect',
          text: 'Поклониться Вальдемару и выйти к мосту',
          targetSceneId: 'v_abyssal_chasm',
          tag: 'CAUTIOUS',
          approach: 'Diplomatic',
          effect: {
            questUpdate: {
              questId: 'quest-frozen-tides',
              subQuestId: 'sub-sluice',
              status: 'completed',
              newJournal: 'Дорога к Вратам нашлась. За мостом Тронный зал.',
            },
            sanityDelta: 15,
            relationshipDelta: 1,
            companionToast: 'Сера встаёт на одно колено рядом с тобой.',
          },
        },
      ],
    },

    // 11. Соляной Кодекс
    v_scriptorium_codex: {
      id: 'v_scriptorium_codex',
      chapterTitle: 'Глава III: Соляной Кодекс',
      location: 'Скрипторий. Соляной Кодекс',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'close up of ancient lead tome with celestial diagrams of three moons and spiraling tidal vectors glowing cyan',
      actionFocus: 'На развороте свинцовой книги обозначены два положения звезды. Сера ведёт пальцем по строчкам.',
      narrative: [
        'Сера раскрывает Кодекс на рисунке со знаком Астролябии. На нём одна и та же звезда в двух положениях. Между ними стрелка вниз, к морю.',
        '[Сера Никс|neutral] «Звезда называется Эльтар. Король замедлил её падение с помощью колец Астролябии. Видишь две дуги? Здесь написано, как удержать кольца вручную. Того, кто за них возьмётся, называют Держателем».',
      ],
      reactivePages: [
        {
          at: 'end',
          forbiddenFlags: ['noticed_sera_omission', 'sera_confessed', 'knows_archive_plan', 'missed_archive_note'],
          text: 'Между тяжёлыми листами Кодекса тонкий пергамент. Сера читает его вслух и ведёт пальцем по строчкам. Голос ни разу не дрогнул, а вот палец перескочил с середины листа к самой подписи.',
        },
        {
          at: 'end',
          anyFlags: ['noticed_sera_omission', 'sera_confessed', 'knows_archive_plan', 'missed_archive_note'],
          text: 'Пергамента больше нет. В нижнем углу пластины виден знак целиком. Две дуги вместе похожи на раскрытые ладони.',
        }
      ],
      choices: [
        {
          id: 'c_codex_learned',
          text: 'Зарисовать знак колец и идти к Вратам',
          targetSceneId: 'v_abyssal_chasm',
          tag: 'RECON',
          approach: 'Investigative',
          effect: {
            flagsSet: ['knows_astrolabe_cipher'],
            sanityDelta: 20,
            relationshipDelta: 2,
            companionToast: 'Сера поправляет последнюю черту.',
            questUpdate: {
              questId: 'quest-frozen-tides',
              subQuestId: 'sub-sluice',
              status: 'completed',
              newJournal: 'Мы прочли Кодекс и вышли к Вратам. Я запомнил знак Астролябии.',
            },
            notification: 'Знак Астролябии остался у тебя на ладони.',
          },
        },
      ],
    },

    // 12. Реликварий скриптория
    v_scriptorium_reliquary: {
      id: 'v_scriptorium_reliquary',
      chapterTitle: 'Глава III: Сокровищница Архивариуса',
      location: 'Опечатанный Реликварий',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'ornate gothic stone vault door opening, revealing a crystal flask of concentrated astral brine and obsidian daggers',
      actionFocus: 'Сера снимает с крюка именную сумку Кейлена. На дне под бинтами уцелел флакон.',
      narrative: [
        'Печать поворачивается в гнезде. За дверью на крюках висят именные сумки рыцарей. Сера снимает твою. На ней нашивка, которой ты не помнишь: «Утренняя вахта».',
        'Внутри два туго скатанных бинта, хлеб, высохший до каменной твёрдости, и флакон лунной соли. Эйрик всегда клал флакон на самое дно, чтобы не гремел. За стеной слышно, как вода бьёт в опоры моста.',
      ],
      choices: [
        {
          id: 'c_reliquary_take',
          text: 'Перевязать раны и взять флакон на мост',
          targetSceneId: 'v_abyssal_chasm',
          tag: 'RECON',
          approach: 'Investigative',
          effect: {
            questUpdate: {
              questId: 'quest-frozen-tides',
              subQuestId: 'sub-sluice',
              status: 'completed',
              newJournal: 'Дорога к Вратам нашлась. За мостом Тронный зал.',
            },
            healthDelta: 30,
            sanityDelta: 15,
            itemsAdded: [
              {
                id: 'item-salt-distillate',
                name: 'Флакон дистиллята лунной соли',
                category: 'Consumable',
                rarity: 'rare',
                quantity: 1,
                usable: true,
                description: 'Дистиллят из походной сумки утренней вахты.',
                loreNote: 'Выдержанный эликсир из архивов.',
                effectSummary: 'Восстанавливает 25 здоровья и 25 рассудка.',
                useAction: {
                  label: 'Осушить флакон',
                  description: 'Восстановить 25 здоровья и 25 рассудка.',
                  healthDelta: 25,
                  sanityDelta: 25,
                  consumedOnUse: true,
                },
              },
            ],
            notification: 'Ты прячешь флакон на дно сумки, как учил Эйрик.',
          },
        },
      ],
    },

    // 13. Зал перед Боссом (Ключевая сцена с 5 выборами!)
    v_abyssal_chasm: {
      id: 'v_abyssal_chasm',
      chapterTitle: 'Глава IV: Врата Бездны',
      location: 'Пропасть Чёрных Вод',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'perilous narrow stone bridge crossing a bottomless chasm with whirlpool of black glowing brine beneath, massive arched portal',
      actionFocus: 'Страж чертит на мосту линию. За ним видны закрытые Врата, ведущие к трону.',
      cgIllustration: {
        id: 'cg_hollow_sentinel_reveal',
        title: 'Пробуждение Полого Стража',
        subtitle: 'Древний рыцарь цитадели преграждает путь к трону',
        url: '/scenes/v_abyssal_chasm.webp',
      },
      narrative: [
        'На третью ночь после переправы вы с Серой выходите к мосту. За ним Врата Бездны, а дальше святилище и тронный зал. До прилива осталось несколько часов.',
        'Ты узнаёшь место, где выпустил из рук плащ брата. От перил остались только гнёзда в камне. Внизу вода уходит в воронку, со дна бьёт белый свет.',
        'С другого конца моста доносится знакомый стук. На этот раз бронзовый гонг на плече Стража ударяется о нагрудник. Два раза подряд. Пауза. Ещё раз.',
        'Страж выпрямляется во весь рост. С его плеч на мост осыпаются ракушки. Остриём меча он проводит между вами черту.',
        'Ты отступаешь, и Страж протягивает свободную руку ладонью вверх. Так в Велене просят плату. На миг ты видишь перед собой лицо матери. Сера шепчет: «Подумай, прежде чем отдавать».',
      ],
      reactivePages: [
        {
          at: 'end',
          requiredFlags: ['feared_star'],
          text: 'Под ногами та же белая глубина, что и в обсерватории. Ты не смотришь вниз. Пока камень под ступнями, можно дышать.',
        },
        {
          at: 'end',
          requiredFlags: ['saw_star_vision'],
          text: 'В ладони, которой ты коснулся стекла обсерватории, снова бьётся ровный пульс Эльтара.',
        },
        {
          at: 'end',
          anyFlags: ['found_barracks', 'read_ledger', 'knows_eirik_name'],
          text: 'Из-под ракушек на наплечнике проступил сокол с надломленным крылом. Эту вмятину оставил ты. В первый и последний раз, когда тебе удалось одолеть Эйрика на учебном дворе.',
        },
        {
          at: 'end',
          requiredFlags: ['knows_sentinel_secret'],
          text: 'Ты помнишь слова Валиана. Пока гонг цел, можно надеяться, что Страж тебя услышит. Камертон разобьёт бронзу.',
        },
        {
          at: 'end',
          requiredFlags: ['knows_sentinel_pressure_valve'],
          text: 'Когда Страж ставит меч наискось, над его плечом показывается ободок клапана. В точности как на чертеже.',
        }
      ],
      choices: [
        {
          id: 'c_approach_sentinel_fight',
          text: 'Переступить черту и принять бой',
          targetSceneId: 'v_sentinel_combat',
          tag: 'AUDACIOUS',
          approach: 'Audacious',
          actionFocusPrompt: 'knight lunging with war-pick against a colossal eight-foot armored hollow guardian swinging a greatsword',
        },
        {
          id: 'c_approach_sentinel_relics',
          text: 'Достать фонарь и камертон, не переходя черту',
          targetSceneId: 'v_sentinel_relic_choice',
          tag: 'RELIC',
          approach: 'Arcane',
          actionFocusPrompt: 'characters brandishing glowing tuning fork and tide-lantern against the looming titan',
        },
        {
          id: 'c_approach_sentinel_surrender',
          text: 'Предложить Стражу самое дорогое, что помнишь: лицо матери',
          targetSceneId: 'v_sentinel_sacrifice',
          tag: 'SACRIFICE',
          approach: 'Surrender',
          actionFocusPrompt: 'knight kneeling before the titan with open palms, ethereal memory threads swirling between them',
        },
        {
          id: 'c_approach_sentinel_pressure_valve',
          text: 'Обойти Стража и сорвать клапан на спине',
          targetSceneId: 'v_sentinel_defeated',
          tag: 'RECON',
          approach: 'Investigative',
          hideIfLocked: true,
          condition: { requiredFlags: ['knows_sentinel_pressure_valve'] },
          effect: {
            healthDelta: -10,
            flagsSet: ['sentinel_valve_punctured'],
            notification: 'Струя пара обжигает тебе запястье. Руки Стража повисают.',
            questUpdate: {
              questId: 'quest-frozen-tides',
              subQuestId: 'sub-sentinel',
              status: 'completed',
              newJournal: 'Чертёж не подвёл. Из доспехов вышел воздух. Врата открываются.',
            },
          },
        },
        {
          id: 'c_approach_sentinel_commander_blade',
          text: 'Поднять клинок Вальдемара. «Страж, на колено»',
          targetSceneId: 'v_sentinel_relic_lantern',
          tag: 'DIALOGUE',
          approach: 'Diplomatic',
          hideIfLocked: true,
          condition: { hasItem: 'item-commander-blade' },
          effect: {
            sanityDelta: 20,
            relationshipDelta: 3,
            companionToast: '«Он узнал клинок».',
            notification: 'Страж опускается на одно колено.',
            flagsSet: ['shown_commander_blade'],
          },
        },
      ],
    },

    // 14. Босс: Лобовой бой
    v_sentinel_combat: {
      id: 'v_sentinel_combat',
      chapterTitle: 'Глава IV: Сталь против Соли',
      location: 'Мост перед Вратами Бездны',
      isKeyBossEncounter: true,
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'epic brutal duel between human knight and monstrous eight-foot armored hollow guardian on stone bridge, sparks flying from clashing weapons',
      actionFocus: 'Сера бросает соль. Лёд сковывает ноги Стража, и тот замирает над упавшим Кейленом.',
      narrative: [
        'Ты переступаешь черту и едва успеваешь подставить под удар древко клевца. Дерево трещит у самого уха. Второй удар сбивает тебя с ног.',
        'Со своего конца моста Сера бросает горсть соли. Наледь схватывает поножи Стража, и он на миг застывает, склонившись над тобой.',
        'Между шлемом и нагрудником видна щель. В сумке у бедра тихо гудит камертон. Соль на доспехах отзывается тонким звоном.',
      ],
      choices: [
        {
          id: 'c_boss_strike_neck',
          text: 'Ударить клевцом в сочленение доспехов',
          targetSceneId: 'v_sentinel_defeated',
          tag: 'AUDACIOUS',
          approach: 'Audacious',
          skillCheck: {
            attribute: 'strength',
            dc: 13,
            label: 'Сокрушительный выпад клевцом',
            passMessage: 'Тебя задевает падающим щитом, но удар достигает цели. Страж больше не поднимется.',
            failEffect: { healthDelta: -35 },
            failMessage: 'Щит вдавливает тебя в мост. Страж рушится следом, всем весом падая на клевец.',
          },
          effect: {
            healthDelta: -25,
            sanityDelta: -10,
            screenShake: true,
            flagsSet: ['sentinel_killed_combat'],
            notification: 'Страж падает. Ты с трудом высвобождаешь руку из-под щита.',
            questUpdate: {
              questId: 'quest-frozen-tides',
              subQuestId: 'sub-sentinel',
              status: 'completed',
              newJournal: 'Страж пал. Теперь можно пройти к трону.',
            },
          },
        },
        {
          id: 'c_boss_switch_fork',
          text: 'Расколоть доспех и гонг звоном камертона',
          targetSceneId: 'v_sentinel_relic_fork',
          tag: 'RELIC',
          approach: 'Arcane',
          condition: { hasItem: 'relic-tuning-fork' },
        },
      ],
    },

    // 15. Босс: Меню выбора реликвии
    v_sentinel_relic_choice: {
      id: 'v_sentinel_relic_choice',
      chapterTitle: 'Глава IV: Реликвии Против Титана',
      location: 'Мост Врат Бездны',
      isKeyBossEncounter: true,
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'knight holding ancient relics standing firm against towering armored guardian surrounded by dark swirling water',
      actionFocus: 'Огонь фонаря тянется к прорези в шлеме, в другой руке Кейлена дрожит камертон.',
      narrative: [
        'Ты отступаешь от черты на полшага. Страж опускает меч. Пока ты остаёшься по эту сторону, он готов ждать.',
        'В одной руке у тебя камертон. Он дрожит в такт гонгу, с плеча Стража сыплются крупинки соли. В другой руке фонарь. Его огонёк тянется к щели в забрале.',
      ],
      reactivePages: [
        {
          at: 'end',
          anyFlags: ['knows_bell_resonance', 'bell_resonance_active'],
          text: 'Ты уже слышал эту ноту под колоколом. Если её подхватить, осыплется вся соль на мосту. И та, из которой состоит Страж.',
        }
      ],
      choices: [
        {
          id: 'c_relic_fork_shatter',
          text: 'Разбить доспех и гонг звоном камертона',
          targetSceneId: 'v_sentinel_relic_fork',
          tag: 'RELIC',
          approach: 'Arcane',
          condition: { hasItem: 'relic-tuning-fork' },
          actionFocusPrompt: 'character slamming obsidian tuning fork into ground unleashing concentric sonic shockwaves that crack the guardian stone armor',
        },
        {
          id: 'c_relic_lantern_dispel',
          text: 'Повернуть фонарь к Стражу. Пусть увидит твоё лицо',
          targetSceneId: 'v_sentinel_relic_lantern',
          tag: 'RELIC',
          approach: 'Arcane',
          condition: { hasItem: 'relic-lantern' },
          actionFocusPrompt: 'character opening glowing lantern shutter projecting concentrated turquoise beam right into the hollow guardian visor slit',
        },
        {
          id: 'c_relic_direct_clash',
          text: 'Убрать реликвии и вступить в бой',
          targetSceneId: 'v_sentinel_combat',
          tag: 'AUDACIOUS',
          approach: 'Audacious',
        },
      ],
    },

    // 16. Исход Б1: Применение фонаря
    v_sentinel_relic_lantern: {
      id: 'v_sentinel_relic_lantern',
      chapterTitle: 'Глава IV: Свет Истины',
      location: 'Мост Врат Бездны',
      isKeyBossEncounter: true,
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'blinding turquoise beam of light from brass lantern penetrating hollow guardian helmet, dark spirits escaping in mist, giant bowing down',
      actionFocus: 'Страж узнаёт младшего брата и поправляет застёжку на его плече',
      narrative: [
        'Рука в латной перчатке медленно тянется к твоему плечу. Два железных пальца сдвигают вбок застёжку плаща.',
        '[Полый Страж|neutral] «Опять не на ту петлю. Так ведь горло натрёшь».',
        'Ты по привычке поднимаешь подбородок, чтобы ему было сподручнее. Эйрик каждое утро поправлял тебе эту застёжку. Ты смотришь в щель забрала и наконец узнаёшь глаза брата.',
      ],
      reactivePages: [
        {
          at: 0,
          requiredFlags: ['shown_commander_blade'],
          text: 'Страж опускается на одно колено перед клинком Вальдемара. В полированной стали ты видишь рядом своё лицо и приподнятое забрало Стража.',
        },
        {
          at: 0,
          forbiddenFlags: ['shown_commander_blade'],
          text: 'Ты поворачиваешь фонарь на себя. Синий огонь освещает твоё лицо. Страж заслоняется от света, совсем как человек. Потом осторожно разводит пальцы.',
        }
      ],
      choices: [
        {
          id: 'c_lantern_pass',
          text: '«Спасибо, Эйрик». Склонить голову в ответ',
          targetSceneId: 'v_sentinel_defeated',
          tag: 'DIALOGUE',
          approach: 'Diplomatic',
          effect: {
            questUpdate: {
              questId: 'quest-frozen-tides',
              subQuestId: 'sub-sentinel',
              status: 'completed',
              newJournal: 'Путь через мост свободен. За Вратами слышен ход Астролябии.',
            },
            sanityDelta: 25,
            relationshipDelta: 3,
            flagsSet: ['sentinel_redeemed', 'eirik_at_peace'],
            notification: 'Он делает шаг в сторону, освобождая тебе дорогу.',
          },
        },
      ],
    },

    // 17. Исход Б2: Применение камертона
    v_sentinel_relic_fork: {
      id: 'v_sentinel_relic_fork',
      chapterTitle: 'Глава IV: Акустический Разлом',
      location: 'Мост Врат Бездны',
      isKeyBossEncounter: true,
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'violent sonic shockwaves exploding outward from vibrating obsidian fork, the colossal guardian armor shattering into thousands of crystalline salt shards',
      actionFocus: 'Звон раскалывает гонг. На камень осыпается соль, в ней пустые латы.',
      narrative: [
        'Ты ударяешь камертоном по плите. С моста разом взлетает вся соль. В белой взвеси проступает тёмный силуэт человека, который пытается обеими руками зажать уши.',
        'Бронзовый гонг лопается. Одна половинка с дребезгом катится к твоим ногам. Камертон замолкает.',
        'Звук в камне ещё держится. Там, где стоял Страж, на плитах лежит груда пустых лат.',
      ],
      choices: [
        {
          id: 'c_fork_pass',
          text: 'Подойти к тому месту, где стоял Страж',
          targetSceneId: 'v_sentinel_defeated',
          tag: 'AUDACIOUS',
          approach: 'Audacious',
          effect: {
            questUpdate: {
              questId: 'quest-frozen-tides',
              subQuestId: 'sub-sentinel',
              status: 'completed',
              newJournal: 'Путь через мост свободен. За Вратами слышен ход Астролябии.',
            },
            flagsSet: ['sentinel_shattered', 'sentinel_killed_combat'],
            notification: 'Под подошвой хрустит соль.',
          },
        },
      ],
    },

    // 18. Исход В: Жертва воспоминания
    v_sentinel_sacrifice: {
      id: 'v_sentinel_sacrifice',
      chapterTitle: 'Глава IV: Цена Памяти',
      location: 'Мост Врат Бездны',
      isKeyBossEncounter: true,
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'melancholic scene of knight touching hollow guardian chest, silver glowing soul threads detaching from knight head into the titan armor, sad solemn atmosphere',
      actionFocus: 'Страж касается лба Кейлена. В памяти остались руки матери, занятые шитьём.',
      narrative: [
        'Ты протягиваешь пустые руки и стараешься припомнить мать. Вот ваш дом в Эйдерне. За окном уже темно. Мать сидит у стола и чинит рукав твоей рубашки. Сейчас она откусит нитку и поднимет голову.',
        'Страж касается твоего лба холодной перчаткой. Рукав, ножницы, нитка на губах. Ты видишь всё до последнего стежка. Только лица матери больше не помнишь.',
        '[Полый Страж|anxious] «Кей, зачем ты это отдал? У нас с тобой ведь одна мать».',
        'Голос у него такой, каким Эйрик говорил в детстве, когда вы вдвоём натворили бед, а отвечать предстояло одному. Под шлемом твой старший брат.',
      ],
      reactivePages: [
        {
          at: 'end',
          requiredFlags: ['told_sera_mother'],
          text: 'Хорошо, что ты успел рассказать Сере про крыльцо и яблоки. Хоть кому-то, кроме брата.',
        }
      ],
      choices: [
        {
          id: 'c_sacrifice_pass',
          text: 'Попросить брата сберечь её лицо',
          targetSceneId: 'v_sentinel_defeated',
          tag: 'SACRIFICE',
          approach: 'Surrender',
          effect: {
            questUpdate: {
              questId: 'quest-frozen-tides',
              subQuestId: 'sub-sentinel',
              status: 'completed',
              newJournal: 'Путь через мост свободен. За Вратами слышен ход Астролябии.',
            },
            sanityDelta: -30,
            flagsSet: ['memory_sacrificed', 'eirik_at_peace'],
            notification: 'В памяти остались руки матери. Лицо теперь помнит только Эйрик.',
          },
        },
      ],
    },

    // 19. Путь к Тронному Залу
    v_inner_sanctum_approach: {
      id: 'v_inner_sanctum_approach',
      chapterTitle: 'Глава V: Сердце Прилива',
      location: 'Внутренний коридор святилища',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'grand arched hallway with walls of solid water held back by golden forcefields, schools of luminous deep sea fish swimming outside, gilded floor',
      actionFocus: 'В конце водяного коридора Сера узнаёт женщину с тетрадью под золотыми кольцами.',
      narrative: [
        'За Вратами вы с Серой идёте по коридору между двумя стенами из морской воды. Медуза величиной с блюдце плывёт за твоим пальцем до самого конца коридора. Там кончается море и начинаются ступени.',
        'Над ступенями медленно вращаются золотые кольца Астролябии. Женщина в серой мантии держит под ними раскрытую тетрадь. При каждом обороте ставит точку.',
        'Сера узнаёт женщину со спины. «Мелиор Ксайн. Наша прима». Глава Соляного Архива ждёт вас у самого входа в тронный зал.',
      ],
      reactivePages: [
        {
          at: 0,
          requiredFlags: ['read_sentinel_gong'],
          text: 'Шагая от моста, ты слышишь в голове этот стук. Утро за утром он будил тебя, а ты всё спал.',
        },
        {
          at: 'end',
          requiredFlags: ['knows_astrolabe_cipher'],
          text: 'На нижней ступени повторяется знак с твоей ладони. Две дуги. Одну можно проследить пальцем к середине колец, вторую от середины к краю.',
        }
      ],
      choices: [
        {
          id: 'c_sanctum_to_prima',
          text: 'Подняться по ступеням к Мелиор',
          targetSceneId: 'v_throne_prima',
          tag: 'DIALOGUE',
          approach: 'Diplomatic',
        },
      ],
    },

    // 20. Постамент Астролябии (Развилка финалов)
    v_astrolabe_dais: {
      id: 'v_astrolabe_dais',
      chapterTitle: 'Глава V: Выбор Судеб',
      location: 'Тронный Зал Короля Приливов',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'breathtaking climax chamber with glowing golden astrolabe with concentric rotating rings floating above throne, water droplets hovering in mid air',
      actionFocus: 'Перед Кейленом два кольца. На внутреннем отпечатки ладоней, на внешнем проступают имена.',
      cgIllustration: {
        id: 'cg_astrolabe_climax',
        title: 'Астролябия Короля Приливов',
        subtitle: 'Две ладони на внутреннем кольце',
        url: '/scenes/v_astrolabe_dais.webp',
      },
      narrative: [],
      reactivePages: [
        {
          at: 0,
          requiredFlags: ['sera_defied_meliora'],
          forbiddenFlags: ['heard_king'],
          text: '[Сера Никс|angry] «Вот здесь, под синей чертой, мой дом. Я помню, как вы вынесли меня оттуда на руках. А теперь посмотрите на него и попросите Кейлена сами. Я больше не буду».',
        },
        {
          at: 1,
          requiredFlags: ['sera_defied_meliora'],
          forbiddenFlags: ['heard_king'],
          text: 'Мелиор долго смотрит на тебя поверх очков. Потом без единого слова пропускает вас обоих.',
        },
        {
          at: 0,
          requiredFlags: ['meliora_swayed'],
          forbiddenFlags: ['heard_king'],
          text: 'Прима снимает очки и велит Жницам расступиться. На обороте карты пишет: «Сколько времени нужно, чтобы найти другой способ?»',
        },
        {
          at: 0,
          requiredFlags: ['meliora_defeated'],
          forbiddenFlags: ['heard_king'],
          text: 'Жницы остались у подножия лестницы. Прима собственной косынкой перевязывает одной из них руку.',
        },
        {
          at: 0,
          requiredFlags: ['sided_meliora'],
          forbiddenFlags: ['heard_king'],
          text: 'В тетради рядом с твоим именем появляется слово «Согласен». Мелиор промокает чернила и отходит от колец. Ты дал обещание, но руки у тебя пока свободны.',
        },
        {
          at: 'end',
          forbiddenFlags: ['heard_king'],
          text: 'Теперь вы с Серой стоите перед самой Астролябией. За ней на троне скелет в венце. Правая рука вытянута над подлокотником, будто король всё ещё ждёт, когда ты подойдёшь.',
        },
        {
          at: 'end',
          forbiddenFlags: ['heard_king'],
          text: 'На внутреннем кольце два тёмных отпечатка. Сюда ставит ладони Держатель. Со стороны внешнего обода слышен шёпот. Ты наклоняешься и видишь на золоте шевелящиеся губы короля.',
        },
        {
          at: 'end',
          requiredFlags: ['knows_moon_cycles'],
          forbiddenFlags: ['heard_king'],
          text: 'Ты узнал противовес из обсерватории. И здесь, на настоящей Астролябии, есть упор для обратного хода.',
        },
        {
          at: 'end',
          hasItem: 'relic-lantern',
          minRelationship: 2,
          forbiddenFlags: ['heard_king'],
          text: '[Сера Никс|anxious] «Твоим огнём я могу запаять кольца в нынешнем положении. Гавани переживут прилив. Только до спящих мы тогда больше не доберёмся».',
        },
        {
          at: 'end',
          requiredFlags: ['eirik_at_peace'],
          forbiddenFlags: ['heard_king'],
          text: 'От колец к гонгу на мосту тянется бронзовый трос. Ты можешь сменить брата на посту и заплатить за ближайший прилив своей памятью. У Серы будет время найти другой выход.',
        },
        {
          at: 'end',
          requiredFlags: ['heard_king'],
          text: 'Голос короля стихает. Ты убираешь руку с внешнего обода. За первый оборот вспять кольца заберут у тебя всё прошлое. Пока они идут по-старому. Сера, стоя рядом, ждёт твоего решения.',
        },
        {
          at: 'end',
          requiredFlags: ['heard_king'],
          hasItemsAll: ['shard-lullaby', 'shard-oath', 'shard-name'],
          minRelationship: 3,
          text: 'Три осколка тянутся к трём выемкам на ободе. Сера кладёт ладонь на противовес. Одному тебе его не сдвинуть.',
        },
        {
          at: 'end',
          requiredFlags: ['heard_king'],
          hasItemsAll: ['shard-lullaby', 'shard-oath', 'shard-name'],
          maxRelationship: 2,
          text: 'Осколков хватает, но для обратного хода нужны двое. Сера видит, куда ты смотришь. «Не проси меня об этом, Кейлен».',
        }
      ],
      choices: [
        {
          id: 'c_ending_ascend',
          text: 'Стать Держателем и платить за берег своей памятью',
          targetSceneId: 'v_ending_tide_lord',
          tag: 'ENDING',
          approach: 'Arcane',
          condition: { minSanity: 40 },
          effect: {
            questUpdate: {
              questId: 'quest-frozen-tides',
              status: 'completed',
              newJournal: 'Я принимаю пост Держателя. Записываю своё имя, пока помню. Кейлен Вэнс.',
            },
          },
          actionFocusPrompt: 'character grasping the spinning golden astrolabe rings, golden and azure energy flowing into knight eyes and armor',
        },
        {
          id: 'c_ending_shatter',
          text: 'Разбить Астролябию и освободить спящих, рискуя побережьем',
          targetSceneId: 'v_ending_dam_break',
          tag: 'ENDING',
          approach: 'Audacious',
          effect: {
            questUpdate: {
              questId: 'quest-frozen-tides',
              status: 'completed',
              newJournal: 'Я решил разбить кольца. Знаю, до каких домов может дойти волна.',
            },
          },
          actionFocusPrompt: 'knight swinging heavy war-pick with immense power to shatter the glowing golden astrolabe mechanism in an explosion of light',
        },
        {
          id: 'c_ending_seal',
          text: 'Запечатать кольца вместе с Серой и оставить город во сне',
          targetSceneId: 'v_ending_seal_ward',
          tag: 'ENDING',
          approach: 'Diplomatic',
          condition: { hasItem: 'relic-lantern', minRelationship: 2 },
          effect: {
            questUpdate: {
              questId: 'quest-frozen-tides',
              status: 'completed',
              newJournal: 'Мы с Серой решили запечатать кольца. Спящие останутся в соли.',
            },
          },
          actionFocusPrompt: 'two characters weaving complex ritual hand signs and using glowing lantern to weave an impenetrable azure barrier around the throne',
        },
      ],
    },

    // 21. Концовка 1: Владыка Застывших Вод
    v_ending_tide_lord: {
      id: 'v_ending_tide_lord',
      chapterTitle: 'Финал: Владыка Застывших Вод',
      location: 'Трон Вечного Прилива',
      isEnding: true,
      endingType: 'victory',
      endingTitle: 'Владыка Застывших Вод',
      endingEpilogue:
        'Три Гавани остались на карте. С каждым приливом Держатель забывает что-то своё.',
      localImage: '/images/preset_world_eldoria_1791455431121.webp',
      visualPrompt:
        'triumphant majestic scene of knight wearing glowing crown of solidified water, standing atop the grand throne room, oceans parting around the citadel under a starry sky',
      actionFocus: 'На запястье нового Держателя чернеет полоса. Вода на карте останавливается у синей черты.',
      narrative: [
        'Ты садишься на трон Держателя и кладёшь ладони на тёмные отпечатки внутреннего кольца. Чёрная полоса обвивает запястье, как тесный браслет. На карте у Мелиор влага доходит до синей черты и отступает.',
        'К утру из воды показываются крыши Велена. В Трёх Гаванях лавочники выносят на улицу сушить тюки шерсти. Одна девочка весь день собирает с мостовой серебристую рыбёшку.',
        'С трона видно каждое окошко на берегу. Ты знаешь, в какой дом войдёт вода, и лёгким движением руки уводишь её обратно в море. Прилив за приливом.',
        'Однажды вечером ты просишь принести книгу с именами рыцарей. Своё ещё помнишь. А имя брата… Узнаешь, наверное, если увидишь.',
      ],
      reactivePages: [
        {
          at: 3,
          requiredFlags: ['sided_meliora'],
          text: 'На третий прилив Мелиор просит отметить, какую гавань спасать первой. Ты обводишь пером все три. На четвёртый прилив у первой уже стоит галочка. Почерк Мелиор.',
        },
        {
          at: 3,
          requiredFlags: ['sera_denounced'],
          text: 'Сера оставляет у ступеней сухой плащ и уходит с первой лодкой. В караульной книге возле её имени пустует графа «Дата возвращения».',
        }
      ],
      choices: [],
    },

    // 22. Концовка 2: Разрушитель Дамбы
    v_ending_dam_break: {
      id: 'v_ending_dam_break',
      chapterTitle: 'Финал: Разрушитель Дамбы',
      location: 'Рушащийся Тронный Зал',
      isEnding: true,
      endingType: 'destruction',
      endingTitle: 'Разрушитель Дамбы',
      endingEpilogue:
        'Соль отпустила город. Ударная волна дошла до Трёх Гаваней раньше рассвета.',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'dramatic cataclysmic scene of ancient gothic citadel crumbling into roaring massive ocean vortex, knight and companion escaping on boat under lightning',
      actionFocus: 'Спица гнётся, золотые кольца сходят с оси. На рассвете Сера ждёт лодок у Волнолома.',
      narrative: [
        'Ты бьёшь по тонкой спице Астролябии. Спица гнётся почти без звука, кольца срываются с оси. Грохот приходит потом, когда освобождённый Эльтар касается моря.',
        'Соль трескается. От нижних улиц до самой верхней башни в Велене разом распахиваются окна. Ветер выносит на волю тысячи голосов. Многие успевают выговорить только одно слово.',
        'Сера тащит тебя вниз по ступеням к лодке Жниц. На вёслах до Волнолома не дойти. Вы вцепляетесь в железную скобу у воды, и над вами проносит перевёрнутую колокольню.',
        'На рассвете море отступает. Из Трёх Гаваней первой приплывает вывеска пекарни. Потом перевёрнутая детская кроватка. Сера всё смотрит на воду. Она ждёт лодок.',
      ],
      reactivePages: [
        {
          at: 2,
          requiredFlags: ['mara_remembered'],
          text: 'Первой ты слышишь Мару. Она тянет своё имя нараспев, будто хочет, чтобы его услышали до самого берега.',
        },
        {
          at: 2,
          requiredFlags: ['studied_choir_oath'],
          text: '«Пусть никто не разрушит наш хор без нашего согласия». Ты ещё помнишь буквы на алтаре. Изольду среди голосов не различить.',
        }
      ],
      choices: [],
    },

    // 23. Концовка 3: Печать Вечного Отлива
    v_ending_seal_ward: {
      id: 'v_ending_seal_ward',
      chapterTitle: 'Финал: Печать Вечного Отлива',
      location: 'Запечатанный Рубеж Велена',
      isEnding: true,
      endingType: 'sacrifice',
      endingTitle: 'Печать Вечного Отлива',
      endingEpilogue:
        'Берег пережил Ночь Трёх Лун. За печатью по-прежнему слышны спящие.',
      localImage: '/images/preset_world_eldoria_1791455431121.webp',
      visualPrompt:
        'peaceful solemn twilight scene of knight and archivist standing on rebuilt lighthouse bastion overlooking calm quiet ocean with ancient runes glowing on the dam',
      actionFocus: 'Палец Серы и свет фонаря Кейлена сходятся над последним стежком синего шва.',
      narrative: [
        'Сера прижимает палец к внешнему кольцу. Ты открываешь заслонку фонаря и ведёшь светом за её рукой. Там, где огонь касается соли, проступает синий шов. Кольца замедляют ход.',
        'Остался последний стежок. Ты успеваешь прочитать первую букву чьего-то имени, прежде чем её затягивает льдом. Кольца останавливаются. С той стороны больше не слышно голосов.',
        'В Трёх Гаванях отлив начинается на четверть часа раньше расчёта. За весь день у Волнолома ни одной новой трещины. Вода уходит с верхних улиц Велена, обнажая ряды запертых дверей.',
        'Вечером ты садишься у одной из них и прикладываешь ухо к дереву. С той стороны к двери кто-то подвигает стул. Теперь вы сидите рядом. Только спросить, удобно ли ему, уже нельзя.',
      ],
      reactivePages: [
        {
          at: 3,
          requiredFlags: ['sera_forgiven'],
          text: 'Сера остаётся на Волноломе следить за швом. С первой же ночи она снова считает волны и записывает, на какой из них отзывается печать.',
        },
        {
          at: 3,
          requiredFlags: ['mara_spared'],
          text: 'Пальцы в кармане нащупывают крошки. Ты вспоминаешь, с каким хрустом девочка в галерее грызла сухарь.',
        }
      ],
      choices: [],
    },

    // 24. Поражение: Потеря здоровья
    v_ending_defeat_hp: {
      id: 'v_ending_defeat_hp',
      chapterTitle: 'Поражение: Поглощение Пучиной',
      location: 'Тёмные глубины Велена',
      isEnding: true,
      endingType: 'defeat_health',
      endingTitle: 'Поглощение Пучиной',
      endingEpilogue: 'До конца пути не хватило сил. Раны оказались смертельными.',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'dark somber image of shattered knight armor sinking down into black abyssal water surrounded by glowing bioluminescent deep sea creatures',
      actionFocus: 'Сера пытается удержать Кейлена за пояс. Из-под воды он видит её щёку.',
      narrative: [
        'После последнего удара сил встать уже нет. Ты соскальзываешь со ступени в воду. Сера хватает тебя за пояс. Ты хочешь сказать ей, за какую пряжку потянуть, чтобы сбросить нагрудник.',
        'Вместо слов у тебя изо рта выходит маленький пузырёк. Ты видишь, как он поднимается мимо её щеки.',
      ],
      choices: [],
    },

    // 25. Поражение: Потеря рассудка
    v_ending_defeat_sanity: {
      id: 'v_ending_defeat_sanity',
      chapterTitle: 'Поражение: Утопление в Безумии',
      location: 'Омут Потерянных Душ',
      isEnding: true,
      endingType: 'defeat_sanity',
      endingTitle: 'Голоса в соли',
      endingEpilogue: 'Из всех голосов, звучащих в соли, ты больше не различаешь собственный.',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'hallucinatory nightmare painting of knight kneeling with hands on helmet screaming as black water eyes and coral branches sprout from stone walls',
      actionFocus: 'Сера держит Кейлена за плечи, а он вслушивается в голоса из воды.',
      narrative: [
        'Голоса за спиной уже громче прибоя. Сера берёт тебя за плечи и просит назвать её по имени. Имён у тебя теперь сколько угодно. Ты перебираешь их одно за другим, и на каждое из воды отвечает новый голос.',
        'Ты пытаешься вспомнить первое правило Волнолома. Кто-то внизу подсказывает, и ты с благодарностью ему отвечаешь.',
      ],
      choices: [],
    },
  },
};
