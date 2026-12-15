import { StoryPack } from './storyKit';

export const vaelenStory: StoryPack = {
  worldId: 'vaelen',
  startSceneId: 'v_prologue_salt_vault',
  scenes: {
    // ----------------------------------------------------
    // ГЛАВА I: ВОЛНОЛОМ
    // ----------------------------------------------------

    // 1. v_prologue_salt_vault (старт)
    v_prologue_salt_vault: {
      id: 'v_prologue_salt_vault',
      chapterTitle: 'Глава I: Волнолом Шепчущих Вод',
      location: 'Склеп у Волнолома. Соляной саркофаг',
      localImage: '/images/preset_world_eldoria_1791455431121.webp',
      visualPrompt:
        'young knight waking inside translucent salt sarcophagus in dark flooded crypt, salt crystals breaking, lantern light reflecting in saltwater pool, mysterious young scholar woman waiting',
      actionFocus: 'Сера пробивает крышку саркофага. Кейлен вспоминает, как выпустил плащ брата.',
      narrative: [
        'Два коротких стука. Пауза. Ещё один. Так твой старший брат Эйрик будит тебя к утренней вахте, чтобы не поднять всю казарму.',
        'Ты тянешься сбросить одеяло и обдираешь костяшки о соль. Прямо над лицом мутная крышка. Справа и слева в плечи упирается камень.',
        'За крышкой дрожит огонёк. Ты стучишь в ответ.',
        '[Сера Никс|anxious] «Живой! Слышите меня? Отвернитесь, сейчас посыплется».',
        'С третьего удара крышка лопается. Ты садишься, отплёвываясь. Над тобой склонилась незнакомая девушка. Она откладывает молоток и протягивает руку.',
        '[Сера Никс|neutral] «Сэр Кейлен Вэнс? Я Сера Никс. Меня прислал Соляной Архив. Вы в склепе у Волнолома, на берегу пролива».',
        'Ты узнаёшь арку над саркофагом. Здесь хоронили рыцарей твоего Ордена. «Сколько я тут пролежал?»',
        '[Сера Никс|anxious] «Триста лет».',
        'В последний раз ты видел Эйрика на мосту. Вода уже хлестала через перила. Ты держал брата за край плаща, а потом разжал пальцы.',
        'Помнишь даже, как мелькнуло: теперь я успею спастись. А что стало с братом? Дальше в памяти пусто. Ты смотришь на протянутую ладонь Серы.',
      ],
      choices: [
        {
          id: 'c_vault_ask_brother',
          text: '«На мосту я выпустил из рук плащ брата. Что с Эйриком?»',
          targetSceneId: 'v_prologue_crossing',
          tag: 'DIALOGUE',
          approach: 'Investigative',
          effect: {
            sanityDelta: -3,
            flagsSet: ['asked_about_eirik'],
            questUpdate: {
              questId: 'quest-frozen-tides',
              status: 'active',
              newJournal: 'Остался ли Эйрик на мосту? Я помню только, как отпустил его плащ.',
            },
            notification: 'Пока спрашиваешь о брате, пальцы снова немеют, как на мосту.',
          },
        },
        {
          id: 'c_vault_suspect_archive',
          text: '«Зачем Архиву будить меня именно сейчас?»',
          targetSceneId: 'v_prologue_crossing',
          tag: 'CAUTIOUS',
          approach: 'Shadow',
          effect: {
            relationshipDelta: -1,
            flagsSet: ['suspects_archive'],
            questUpdate: {
              questId: 'quest-frozen-tides',
              status: 'active',
              newJournal: 'Архив разбудил меня после трёх веков сна. Почему именно сегодня?',
            },
            companionToast: 'Сера убирает руку.',
            notification: 'Ты потребовал объяснений.',
          },
        },
        {
          id: 'c_vault_trust_silent',
          text: 'Взяться за её руку и вместе выбраться из склепа',
          targetSceneId: 'v_prologue_crossing',
          tag: 'DIALOGUE',
          approach: 'Diplomatic',
          effect: {
            relationshipDelta: 2,
            sanityDelta: 5,
            flagsSet: ['trusted_sera_early'],
            questUpdate: {
              questId: 'quest-frozen-tides',
              status: 'active',
              newJournal: 'Сера Никс помогла мне выбраться из саркофага. Не знаю, сколько бы я там пролежал без неё.',
            },
            companionToast: '«Только не тяните. Я вас не удержу».',
            notification: 'Сера помогла тебе встать.',
          },
        },
      ],
    },

    // 2. v_prologue_crossing
    v_prologue_crossing: {
      id: 'v_prologue_crossing',
      chapterTitle: 'Глава I: Волнолом Шепчущих Вод',
      location: 'Затопленный пролив — Могила Кораблей',
      localImage: '/images/preset_world_eldoria_1791455431121.webp',
      visualPrompt:
        'wooden rowboat navigating dark foggy waters between jagged black shipwrecks, distant titanic cyclopean citadel wall looming, pale dawn sky, three faint moons',
      actionFocus: 'Лодка скользит между остовами паломнических судов навстречу громаде Волнолома',
      hotspots: [
        {
          id: 'hotspot-crossing-wreck',
          name: 'Обломки паломнической бригантины',
          description:
            'У самой воды с разбитого борта свисает верёвка. На конце покачивается запечатанная трубка для писем.',
          position: { x: 33.7, y: 73.2 },
          check: {
            attribute: 'perception',
            dc: 11,
            label: 'Осмотреть обломки судна',
          },
          rewardFlag: 'found_pilgrim_letter',
          foundText:
            '«Мам, я соврал. На целый палец выше тебя я только в сапогах. Босиком пока вровень. Метку на косяке не стирай».',
        },
      ],
      narrative: [
        'С того утра прошло одиннадцать дней. Ты заново научился ходить, а Сера отвыкла звать тебя сэром. Сегодня вода наконец отступила от ворот Велена.',
        'На рассвете вы отчаливаете от ступеней склепа. Сера берётся за вёсла, ты ставишь у ног свой приливный фонарь. За проливом, за обломками кораблей, видна стена, на которой ты нёс караул.',
        'Волнолом почти ушёл под воду. Над самой водой темнеют ворота. Ты нащупываешь на груди бронзовую печать Ордена. Этой печатью рыцари открывали ворота, когда шли на смену.',
        'Сера показывает на три луны над городом. Серебряная и красная почти сошлись. Между ними в рассветном небе проступает тёмный круг третьей.',
        '[Сера Никс|neutral] «Через трое суток они выстроятся в ряд. Тогда вода перехлестнёт через стену и затопит Три Гавани. Там мой дом, Кейлен».',
        '[Сера Никс|neutral] «В тронном зале есть механизм, который сдерживает прилив. Астролябия Короля Приливов. Надо успеть её настроить. Для начала выручит твоя печать от ворот».',
        'У самой лодки из воды торчит борт разбитой бригантины. Из пустого трюма доносится плеск ещё двух вёсел. Сера кладёт свои поперёк лодки. Плеск продолжается.',
        '[Сера Никс|anxious] «Помнишь три правила Волнолома? Не отвечай эху. Не называй своего имени над глубиной. А если попросят заплатить памятью, сначала поторгуйся».',
        'Течение тащит лодку боком к сломанной мачте. Сера выравнивает её одним гребком. Теперь отсюда хорошо видны и ворота, и стена по обе стороны от них.',
      ],
      reactivePages: [
        {
          at: 0,
          requiredFlags: ['asked_about_eirik'],
          text: '[Сера Никс|neutral] «У нас в Архиве есть список тех, кто ушёл с моста. Имени Эйрика мы там не нашли. Надо проверить ещё городской Реестр. Его вели на свинцовых плитах в самом Велене».',
        },
        {
          at: 0,
          requiredFlags: ['suspects_archive'],
          text: '[Сера Никс|neutral] «Скоро отлив. Мы сможем войти в город, а у вас на шее печать от ворот. Остальное спросите у примы. Она у нас в Архиве за всё отвечает».',
        },
        {
          at: 0,
          requiredFlags: ['trusted_sera_early'],
          text: 'На первой ступеньке у саркофага Сера поскальзывается. Ты еле стоишь на ногах, а подхватить её всё-таки успеваешь. Из склепа вы выходите, держась за руки.',
        }
      ],
      choices: [
        {
          id: 'c_crossing_row_hard',
          text: 'Сменить Серу за вёслами и провести лодку между мачтами',
          targetSceneId: 'v_causeway_entrance',
          tag: 'AUDACIOUS',
          approach: 'Audacious',
          skillCheck: {
            attribute: 'strength',
            dc: 12,
            label: 'Удержать лодку на течении',
            passMessage: 'На третьем гребке руки вспоминают своё дело. Нос лодки мягко касается ступеней.',
            failMessage: 'Весло заклинивает между обломками. Ты вырываешь его, сдирая кожу с ладоней. До ступеней ещё два гребка.',
            passEffect: {
              healthDelta: 0,
              sanityDelta: 5,
              notification: 'До ворот добрались раньше, чем поднялась вода.',
            },
            failEffect: {
              healthDelta: -5,
              sanityDelta: 0,
              notification: 'На рукояти весла осталась кровь.',
            },
          },
        },
        {
          id: 'c_crossing_recon_citadel',
          text: 'С лодки поискать обходной путь за стену',
          targetSceneId: 'v_causeway_entrance',
          tag: 'RECON',
          approach: 'Investigative',
          effect: {
            sanityDelta: 3,
            flagsSet: ['recon_causeway_breach'],
            notification: 'Слева от ворот виден пролом в галерею.',
          },
        },
        {
          id: 'c_crossing_talk_rules',
          text: '«А если из воды позовут? Чему вас учили в Архиве?»',
          targetSceneId: 'v_causeway_entrance',
          tag: 'DIALOGUE',
          approach: 'Diplomatic',
          effect: {
            relationshipDelta: 1,
            flagsSet: ['knows_lullaby'],
            companionToast: 'Сера повторяет напев, пока ты не подхватишь.',
            notification: 'Ты запомнил веленскую колыбельную.',
          },
        },
      ],
    },

    // 4. v_gate_echo_oyvin (Привратник Ойвин)
    v_gate_echo_oyvin: {
      id: 'v_gate_echo_oyvin',
      chapterTitle: 'Глава I: Волнолом Шепчущих Вод',
      location: 'Внешние Ворота Волнолома — Ниша Привратника',
      localImage: '/images/preset_world_eldoria_1791455431121.webp',
      visualPrompt:
        'massive rusted iron gate set in cyclopean sea wall, carved stone mouth weeping salt crystals with faint blue eyes inside dark grille, salt merchant spirit',
      actionFocus: 'Ойвин просит у Кейлена вкус яблок из дома в обмен на проход к шлюзам.',
      hotspots: [
        {
          id: 'hotspot-oyvin-grille',
          name: 'Бронзовая решётка рта',
          description:
            'Мелкие буквы на бронзе наполовину забиты солью. Последнюю строку кто-то старательно замазал.',
          position: { x: 50, y: 30 },
          check: {
            attribute: 'intellect',
            dc: 12,
            label: 'Прочесть закон пошлины',
          },
          rewardFlag: 'read_gate_law',
          foundText:
            '«С владельца печати Ордена пошлины не брать». Ойвин вдруг начинает разглядывать потолок.',
        },
      ],
      narrative: [
        'В бронзовых губах загораются два синих огонька. Один гаснет. Кажется, тебе подмигнули.',
        '[Привратник Ойвин|smiling] «Ойвин, привратник. С тебя пошлина за двоих. Серебро не беру, уже триста лет как не на что тратить. Дай-ка лучше попробовать то, что у вас там в саду росло».',
        'Откуда он знает про ваш сад? Ты уже видишь, как мать режет яблоко на дольки. Сердцевину с косточками всегда отдавали тебе.',
        'Ты сглатываешь. На языке кисло. Сера придерживает тебя за локоть: «Осторожно. Что отдашь ему, сам уже не вспомнишь».',
        '[Сера Никс|neutral] «Ойвин, за один вкус откроешь нам калитку к шлюзам. И сад ему оставишь. И мать».',
        '[Привратник Ойвин|smiling] «Сад-то мне на что? Я отсюда и шагу ступить не могу».',
        'Рядом с решёткой проступают буквы старого закона. В карауле тебе бывало достаточно назвать фамилию. Но внизу под решёткой плещется вода.',
      ],
      choices: [
        {
          id: 'c_oyvin_show_seal',
          text: 'Показать печать и прочесть Ойвину последнюю строку закона',
          targetSceneId: 'v_sluice_antechamber',
          tag: 'RECON',
          approach: 'Investigative',
          hideIfLocked: true,
          condition: { requiredFlags: ['read_gate_law'], hasItem: 'key-causeway-seal' },
          effect: {
            questUpdate: {
              questId: 'quest-frozen-tides',
              subQuestId: 'sub-causeway',
              status: 'completed',
              newJournal: 'Законы Ордена ещё в силе. Мы у шлюзов.',
            },
            flagsSet: ['gate_opened_key'],
            notification: '«И кто только чистит эту решётку…» Ойвин открывает калитку.',
          },
        },
        {
          id: 'c_oyvin_give_apples',
          text: 'Согласиться. Отдать только вкус яблок из Эйдерна',
          targetSceneId: 'v_sluice_antechamber',
          tag: 'SACRIFICE',
          approach: 'Surrender',
          effect: {
            questUpdate: {
              questId: 'quest-frozen-tides',
              subQuestId: 'sub-causeway',
              status: 'completed',
              newJournal: 'За спиной остался Волнолом. Мы у шлюзов.',
            },
            sanityDelta: -8,
            flagsSet: ['oyvin_friend', 'mem_apples_given'],
            notification:
              'Калитка открылась. Ты помнишь и кожицу, и косточки. А вкус?',
          },
        },
        {
          id: 'c_oyvin_speak_vance_name',
          text: 'Назвать себя: «Кейлен Вэнс. Пропусти нас»',
          targetSceneId: 'v_weeping_cloisters',
          tag: 'AUDACIOUS',
          approach: 'Audacious',
          effect: {
            relationshipDelta: -1,
            flagsSet: ['knows_eirik_name'],
            companionToast: '«Тише! Тебя и под водой слышно».',
            notification:
              '«Вэнс? Так твой брат Эйрик до сих пор стоит у Врат! Ступай галереей».',
          },
        },
        {
          id: 'c_oyvin_intimidate',
          text: '«Открывай, пока я не выбил решётку»',
          targetSceneId: 'v_sluice_antechamber',
          tag: 'DIALOGUE',
          approach: 'Arcane',
          skillCheck: {
            attribute: 'charisma',
            dc: 12,
            label: 'Заставить Ойвина уступить',
            passMessage: 'Ойвин отодвигает засов. «А ведь могли по-хорошему…»',
            failMessage: 'Ойвин поднимает такой крик, что с карниза на вас сыплются ракушки. Приходится бежать.',
            passEffect: {
              questUpdate: {
                questId: 'quest-frozen-tides',
                subQuestId: 'sub-causeway',
                status: 'completed',
                newJournal: 'За спиной остался Волнолом. Мы у шлюзов.',
              },
              flagsSet: ['oyvin_coerced'],
              notification: 'Ойвин заворчал и открыл боковой лаз без платы.',
            },
            failEffect: {
              healthDelta: -10,
              notification: 'Ты срываешься с последней ступени. На парапете уже ждут.',
            },
            failTargetSceneId: 'v_parapet_ambush',
          },
        },
        {
          id: 'c_oyvin_back_causeway',
          text: 'Отказаться от сделки и свернуть в галерею',
          targetSceneId: 'v_weeping_cloisters',
          tag: 'CAUTIOUS',
          approach: 'Shadow',
        },
      ],
    },

    // 6. v_cloister_mara (Маленькая Мара)
    v_cloister_mara: {
      id: 'v_cloister_mara',
      chapterTitle: 'Глава I: Волнолом Шепчущих Вод',
      location: 'Плачущий Клуатр — Запустелый Неф',
      localImage: '/images/preset_world_eldoria_1791455431121.webp',
      visualPrompt:
        'young frail girl covered in encrusted salt crystals huddling behind broken weeping saint statue, feral posture, wide fearful human eyes reflecting lantern light, compassionate knight kneeling',
      actionFocus: 'Фонарь выхватывает из тьмы не чудовище, а маленькую соляную девочку',
      narrative: [
        'Ты заглядываешь за статую. Девочка подбирает осколок чаши и пробует приладить его к отбитому краю. На каждом пальце белый коготь.',
        'Увидев тебя, она роняет черепок и вжимается в стену. Соль на щеках трескается. Девочка шевелит губами, но выходит один и тот же звук: «Ма… Ма…»',
        '[Сера Никс|anxious] «Спрячь железо, пожалуйста. Когда соль осыпается, первым забываешь своё имя. Потом уже не узнаёшь и чужих лиц».',
        'На твою ладонь падает крупинка соли. Вспоминается первый снег в Эйдерне. «А если отдать ей что-нибудь моё?» Сера кивает: «Только то, с чем готов расстаться».',
      ],
      reactivePages: [
        {
          at: 'end',
          requiredFlags: ['knows_lullaby'],
          text: 'Сера напевает первые два такта. Девочка всё ещё прячет лицо, но пальцы на камне отбивают мелодию до конца.',
        }
      ],
      choices: [
        {
          id: 'c_mara_give_memory',
          text: 'Отдать ей воспоминание о первом снеге в Эйдерне',
          targetSceneId: 'v_sluice_antechamber',
          tag: 'SACRIFICE',
          approach: 'Surrender',
          effect: {
            questUpdate: {
              questId: 'quest-frozen-tides',
              subQuestId: 'sub-causeway',
              status: 'completed',
              newJournal: 'За спиной остался Волнолом. Мы у шлюзов.',
            },
            sanityDelta: -10,
            relationshipDelta: 2,
            flagsSet: ['mara_remembered'],
            companionToast: 'Сера опускается на колени рядом с девочкой.',
            notification:
              '«Мара! Меня зовут Мара». Какой на ощупь снег, ты теперь не помнишь.',
          },
        },
        {
          id: 'c_mara_sing_lullaby',
          hideIfLocked: true,
          text: 'Допеть колыбельную до конца',
          targetSceneId: 'v_scriptorium_archives',
          tag: 'DIALOGUE',
          approach: 'Diplomatic',
          condition: {
            requiredFlags: ['knows_lullaby'],
          },
          effect: {
            questUpdate: {
              questId: 'quest-frozen-tides',
              subQuestId: 'sub-causeway',
              status: 'completed',
              newJournal: 'За спиной остался Волнолом. По тайному ходу мы вышли к Реестру.',
            },
            sanityDelta: 15,
            relationshipDelta: 3,
            flagsSet: ['mara_remembered', 'mara_guided_secret'],
            companionToast: 'Сера уступает девочке последнюю строчку.',
            notification:
              '«Меня зовут Мара. За мной, тут сухо!» Она отводит вас в потайной ход.',
          },
        },
        {
          id: 'c_mara_spare',
          text: 'Оставить рядом сухарь и отойти',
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
            flagsSet: ['mara_spared'],
            notification: 'Позади хрустит сухарь. Ты не оборачиваешься.',
          },
        },
        {
          id: 'c_mara_slay',
          text: 'Убить девочку, пока она не напала',
          targetSceneId: 'v_sluice_antechamber',
          tag: 'AUDACIOUS',
          approach: 'Audacious',
          effect: {
            questUpdate: {
              questId: 'quest-frozen-tides',
              subQuestId: 'sub-causeway',
              status: 'completed',
              newJournal: 'За спиной остался Волнолом. Мы у шлюзов.',
            },
            sanityDelta: -12,
            relationshipDelta: -3,
            flagsSet: ['mara_slain'],
            companionToast: '«Не трогай меня, Кейлен».',
            notification: 'На полу осталась половина каменной чаши.',
          },
        },
      ],
    },
    // ----------------------------------------------------
    // ГЛАВА II: МЕХАНИЗМЫ УТОНУВШИХ
    // ----------------------------------------------------

    // 9. v_tidewarden_barracks
    v_tidewarden_barracks: {
      id: 'v_tidewarden_barracks',
      chapterTitle: 'Глава II: Механизмы Утонувших',
      location: 'Казармы Ордена Волнолома — Покои Рыцарей',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'flooded knight barracks, stone bunks covered in barnacles and dried salt, rusted weapon racks, heavy iron chest embossed with a hawk soaring over waves emblem, melancholic atmospheric light',
      actionFocus: 'Письмо из-под подушки. Кейлен сидит на сундуке у заправленной койки, Сера ждёт у двери.',
      hotspots: [
        {
          id: 'hotspot-vance-chest',
          name: 'Кованый сундук с соколом над волной',
          description: 'На крышке растопырил крылья медный сокол. Сквозь прореху в обивке видно что-то блестящее.',
          position: { x: 63, y: 61 },
          check: {
            attribute: 'perception',
            dc: 11,
            label: 'Вскрыть гербовый замок',
          },
          rewardFlag: 'found_barracks',
          foundText:
            'В дно врос медальон с вашим гербом. На краю Эйрик выцарапал две косые черты. Столько раз ты спасал его от взыскания за опоздание.',
        },
      ],
      narrative: [
        'Ты и в темноте нашёл бы свою койку. От двери одиннадцать шагов, на двенадцатом ударишься коленом. Сколько раз ты просил Эйрика переставить этот сундук. Одеяло аккуратно заправлено.',
        'Под подушкой хрустит промасленный свёрток. На листе четыре строки. У каждой буквы «т» перекладина идёт чуть вкось, задевает соседнюю. Узнаёшь почерк брата. Эйрик всегда спешил.',
        '«Кей, я не дал тебе остаться. Ты поклялся стоять со мной у Врат, а ты своё слово держишь. Вот мне и пришлось забрать у тебя этот день. Прости».',
        'На обороте в самом углу: «Одеяло я заправил. А ты хоть раз за меня заступи на утреннюю».',
        'Ты садишься на сундук. С тех пор как очнулся, ты был уверен, что бросил брата на мосту. А он сам велел тебе уйти? Сера ждёт на пороге. Отсюда ей не разобрать ни строчки.',
      ],
      choices: [
        {
          id: 'c_barracks_read_aloud',
          text: 'Прочесть Сере письмо и приписку, потом вернуться к шлюзам',
          targetSceneId: 'v_sluice_antechamber',
          tag: 'DIALOGUE',
          approach: 'Diplomatic',
          effect: {
            sanityDelta: -5,
            relationshipDelta: 2,
            flagsSet: ['knows_eirik_name', 'found_barracks'],
            companionToast: '«Про одеяло он зря. С этим ты и сам справишься».',
            notification: 'На последней строчке у тебя срывается голос.',
          },
        },
        {
          id: 'c_barracks_grieve_silent',
          text: 'Завернуть письмо как было и вернуться к шлюзам',
          targetSceneId: 'v_sluice_antechamber',
          tag: 'CAUTIOUS',
          approach: 'Shadow',
          effect: {
            flagsSet: ['knows_eirik_name', 'found_barracks'],
            notification: 'Сера ждёт у двери. Она ни о чём не спрашивает.',
          },
        },
      ],
    },

    // 10. v_memory_market (Рынок Памяти)
    v_memory_market: {
      id: 'v_memory_market',
      chapterTitle: 'Глава II: Механизмы Утонувших',
      location: 'Осушенный Шлюзовой Базар — Рынок Памяти',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'underwater subterranean market hall dimly lit by bioluminescent sea lamps, hooded faceless salt merchant behind brass counter displaying rows of glowing glass vials filled with swirling memories',
      actionFocus: 'Ростовщик взвешивает запечатанный в стекле дом. На соседней чаше лежит гирька.',
      hotspots: [
        {
          id: 'hotspot-memory-vials',
          name: 'Прилавок с запечатанными фиалами',
          description: 'Флаконы из дутого стекла, внутри которых мерцают чужие присяги, признания и закаты.',
          position: { x: 45, y: 60 },
          check: {
            attribute: 'perception',
            dc: 12,
            label: 'Изучить флаконы с воспоминаниями',
          },
          rewardFlag: 'studied_memory_market',
          foundText:
            'На этикетке вес до и после сделки. Полгода ученичества у каменщика весят вдвое меньше, чем первый день в собственной мастерской.',
        },
      ],
      narrative: [
        'На сухих мостках у шлюзов Сера подводит тебя к прилавку Соляного Ростовщика. Здесь торгуют воспоминаниями. На одной чаше его весов гирька, на другой пузырёк.',
      ],
      reactivePages: [
        {
          at: 'end',
          forbiddenFlags: ['sold_memory_market', 'knows_sentinel_pressure_valve', 'left_memory_market'],
          text: 'Внутри, на самом донышке, мальчик встаёт на цыпочки и тянется к щеколде. Пока купец вытаскивает пробку, мальчик успевает вырасти и выйти из дома. Чаша весов подскакивает.',
        },
        {
          at: 'end',
          forbiddenFlags: ['sold_memory_market', 'knows_sentinel_pressure_valve', 'left_memory_market'],
          text: '[Соляной Ростовщик|neutral] «Убыль при хранении. Извольте по такому случаю платить вперёд».',
        },
        {
          at: 'end',
          anyFlags: ['sold_memory_market', 'knows_sentinel_pressure_valve', 'left_memory_market'],
          text: 'Дом в пузырьке уже пуст. Дверь осталась нараспашку. Купец капает сургуч на пробку.',
        },
        {
          at: 'end',
          requiredFlags: ['mem_apples_given'],
          forbiddenFlags: ['sold_memory_market', 'knows_sentinel_pressure_valve', 'left_memory_market'],
          text: '[Соляной Ростовщик|smiling] «Эйдернские яблоки? Запах остался, вкус уже продали. Ойвину, поди. У него на них целая полка».',
        },
        {
          at: 'end',
          forbiddenFlags: ['sold_memory_market'],
          text: '[Соляной Ростовщик|neutral] «Есть глоток дождя с материка. Затягивает раны. Возьму за него тепло одного летнего полудня. Как день прошёл, будете помнить. Как солнце припекало, забудете».',
        },
        {
          at: 'end',
          forbiddenFlags: ['knows_sentinel_pressure_valve'],
          text: 'Под локтем купца чертёж доспехов Стража, который охраняет мост к трону. Край листа продран. «За него, сударь, возьму дорогу домой. Одну, на ваш выбор».',
        },
        {
          at: 'end',
          requiredFlags: ['sold_memory_market', 'knows_sentinel_pressure_valve'],
          text: '[Соляной Ростовщик|neutral] «И дождь кончился, и чертёж ушёл. Остались только ваши воспоминания. Извольте дать им настояться».',
        }
      ],
      choices: [
        {
          id: 'c_market_sell_memory',
          text: 'Отдать тепло летнего полудня за глоток целебного дождя',
          targetSceneId: 'v_sluice_antechamber',
          condition: { forbiddenFlags: ['sold_memory_market'] },
          hideIfLocked: true,
          tag: 'SACRIFICE',
          approach: 'Surrender',
          effect: {
            sanityDelta: -10,
            healthDelta: 15,
            flagsSet: ['sold_memory_market'],
            notification:
              'Дождь на губах пресный. На память о том полудне у тебя осталась длинная тень под яблоней.',
          },
        },
        {
          id: 'c_market_buy_secret',
          text: 'Купить чертёж доспехов за воспоминание о дороге домой',
          targetSceneId: 'v_sluice_antechamber',
          condition: { forbiddenFlags: ['knows_sentinel_pressure_valve'] },
          hideIfLocked: true,
          tag: 'RECON',
          approach: 'Investigative',
          effect: {
            sanityDelta: -5,
            flagsSet: ['knows_sentinel_pressure_valve'],
            notification:
              'Дороги домой ты больше не помнишь. Зато видишь на чертеже клапан: открой его на спине Стража, и доспехи потеряют силу.',
          },
        },
        {
          id: 'c_market_haggle',
          text: 'Указать на прореху в чертеже. Какая за такой плата?',
          targetSceneId: 'v_sluice_antechamber',
          condition: { forbiddenFlags: ['knows_sentinel_pressure_valve'] },
          hideIfLocked: true,
          tag: 'DIALOGUE',
          approach: 'Diplomatic',
          skillCheck: {
            attribute: 'charisma',
            dc: 13,
            label: 'Заключить выгодную сделку с ростовщиком',
            passMessage: 'Купец снимает чертёж с прилавка. «Извольте забрать брак».',
            failMessage: '«За прореху можно не платить». К твоему запястью уже прижато горлышко флакона.',
            passEffect: {
              flagsSet: ['knows_sentinel_pressure_valve'],
              notification: 'У Стража на спине клапан сброса. Линия к нему как раз уцелела.',
            },
            failEffect: {
              sanityDelta: -10,
              flagsSet: ['knows_sentinel_pressure_valve'],
              notification: 'Ты забыл дорогу от дома до реки. Зато теперь знаешь, где на спине Стража клапан сброса.',
            },
          },
        },
        {
          id: 'c_market_leave',
          text: 'Отойти от прилавка и вернуться к шлюзам',
          targetSceneId: 'v_sluice_antechamber',
          tag: 'CAUTIOUS',
          approach: 'Shadow',
          effect: { flagsSet: ['left_memory_market'] },
        },
      ],
    },

    // 12. v_camp_salt_fire
    v_camp_salt_fire: {
      id: 'v_camp_salt_fire',
      chapterTitle: 'Глава II: Механизмы Утонувших',
      location: 'Опорный шурф — Соляной Привал',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'quiet camp in a deep dry salt cavern, blue fire glowing softly on crystalline hearth, tired female scholar and weary knight resting, warm intimate gothic atmosphere',
      actionFocus: 'У синего огня Кейлен отодвигает сапог Серы из-под капели, пока она считает волны.',
      narrative: [
        'Вы разводите в сухом шурфе синий огонь. Плащи висят на рукоятях двух кирок. Вода с твоего капает на горячий камень, с Сериного прямо в сапог. Она не замечает.',
        '[Сера Никс|neutral] «Сорок четыре, сорок пять… Волны считаю. Мне было шесть, когда прима Мелиор забрала меня с берега в Архив. Там так тихо, что я по ночам спускалась в подвал. Из стока слышно море».',
        'Ты переставляешь её сапог поближе к огню. За стеной снова запели Сёстры. Сера на миг прислушивается и кивает на вагонетку: «Как обсохнем, поедем дальше, к книгам».',
        '[Сера Никс|neutral] «А у тебя дома что было слышно по ночам?»',
      ],
      reactivePages: [
        {
          at: 'end',
          requiredFlags: ['mem_apples_given'],
          text: 'Яблоки падали на крышу крыльца и скатывались по доскам. Вот что было слышно. Как хорошо, что у Ойвина хватило совести оставить тебе хоть это.',
        }
      ],
      choices: [
        {
          id: 'c_camp_tell_mother',
          text: 'Рассказать, как мать ловила в подол яблоки с крыши',
          targetSceneId: 'v_scriptorium_entry',
          tag: 'DIALOGUE',
          approach: 'Diplomatic',
          effect: {
            relationshipDelta: 2,
            sanityDelta: -5,
            flagsSet: ['told_sera_mother'],
            companionToast: '«Кто вставал раньше? Ты или брат?»',
            notification: 'Ты смеёшься, пока не замечаешь, что рассказываешь о матери в настоящем времени.',
          },
        },
        {
          id: 'c_camp_ask_archive',
          text: '«Сера, зачем приме Мелиор Астролябия?»',
          targetSceneId: 'v_scriptorium_entry',
          tag: 'RECON',
          approach: 'Investigative',
          effect: {
            flagsSet: ['sera_partial_truth'],
            companionToast: '«Сорок шесть… сорок…»',
            notification:
              '«Она хочет спасти побережье. Об остальном спроси её сам».',
          },
        },
        {
          id: 'c_camp_ask_whispers',
          text: '«Давай подпоём Сёстрам и пойдём на голоса»',
          targetSceneId: 'v_salt_chapel',
          tag: 'DIALOGUE',
          approach: 'Arcane',
          effect: {
            relationshipDelta: 1,
            flagsSet: ['knows_lullaby'],
            companionToast: '«Спи, пока отлив идёт, лодка имя сбережёт…»',
            notification: 'Ты подхватываешь напев. По голосам в стене можно выйти прямо к часовне.',
          },
        },
        {
          id: 'c_camp_rest_silent',
          text: 'Подвинуть сапоги к огню и вздремнуть',
          targetSceneId: 'v_scriptorium_entry',
          tag: 'CAUTIOUS',
          approach: 'Surrender',
          effect: {
            healthDelta: 20,
            sanityDelta: 10,
            notification: 'Когда ты просыпаешься, Сера уже обута.',
          },
        },
      ],
    },

    // 13. v_observatory_star (Иллюминатор в Пропасть: Падающая звезда Эльтар)
    v_observatory_star: {
      id: 'v_observatory_star',
      chapterTitle: 'Глава II: Механизмы Утонувших',
      location: 'Глубинная Обсерватория — Иллюминатор в Пропасть',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'titanic cosmic fallen star trapped at the bottom of underwater oceanic abyss inside glowing frozen time sphere, ancient bronze armillary sphere model, breathtaking majestic gothic sci-fantasy',
      actionFocus: 'Край ногтя закрывает две вековые риски на стеклянном полу. Внизу горит Эльтар.',
      hotspots: [
        {
          id: 'hotspot-observatory-crown',
          name: 'Бронзовая модель Короны',
          description:
            'Медные кольца посажены на общую ось. На внутренней стороне каждого виден ряд крошечных насечек.',
          position: { x: 50, y: 70 },
          check: {
            attribute: 'intellect',
            dc: 13,
            label: 'Изучить гравировку Короны',
          },
          rewardFlag: 'knows_crown_truth',
          foundText:
            'Под линзой насечки складываются в списки имён. У основания оси приписка: «При возврате называть каждого».',
        },
      ],
      narrative: [
        'Ты опускаешься на колени у стеклянного пола. Далеко внизу горит целый город огней. Потом свет меняется, и ты видишь одно сплошное пламя, разрезанное на улицы тенью колец.',
        '[Сера Никс|neutral] «Это Эльтар, падающая звезда. Триста двенадцать лет назад король построил Корону, чтобы удержать её над морем. Смотри, от этой риски до этой звезда опустилась за сто лет».',
        'Ты прикладываешь ноготь к стеклу. Его край закрывает обе риски. У стекла стоит бронзовая модель Короны. В её центре ты узнаёшь кольца Астролябии.',
        '[Сера Никс|anxious] «Раз в год жители Велена отдавали Короне часть воспоминаний. Через двенадцать лет этого стало мало. Тогда за один день сорок тысяч человек отдали почти всё, что помнили».',
        'Над стеклом тихо звенят кольца модели. Ты наклоняешься ближе. На обороте под слоем зелени проступают мелкие буквы. Сера открывает дверь в Скрипторий, но тебя не торопит.',
      ],
      choices: [
        {
          id: 'c_star_study_model',
          text: 'Прочитать надпись на обороте модели Короны',
          targetSceneId: 'v_scriptorium_entry',
          tag: 'RECON',
          approach: 'Investigative',
          effect: {
            sanityDelta: 10,
            relationshipDelta: 1,
            flagsSet: ['knows_crown_truth'],
            notification: 'Вместо делений на шкале имена. На обороте те же имена идут в обратном порядке.',
          },
        },
        {
          id: 'c_star_touch_glass',
          text: 'Коснуться стекла над Эльтаром',
          targetSceneId: 'v_scriptorium_entry',
          tag: 'AUDACIOUS',
          approach: 'Audacious',
          skillCheck: {
            attribute: 'perception',
            dc: 12,
            label: 'Выдержать звёздный взор Эльтара',
            passMessage: 'Под ладонью бьётся ровный пульс. Когда ты убираешь руку, пламя ещё миг светится на коже.',
            failMessage: 'На одно страшное мгновение ты перестаёшь чувствовать стекло под рукой.',
            passEffect: {
              sanityDelta: 15,
              flagsSet: ['saw_star_vision'],
              notification: 'Звезда далеко внизу. Под коленями снова твёрдое стекло.',
            },
            failEffect: {
              sanityDelta: -10,
              flagsSet: ['feared_star'],
              notification: 'Сера успевает подхватить тебя под локоть.',
            },
          },
        },
        {
          id: 'c_star_turn_away',
          text: 'Отступить от стекла и идти в Скрипторий',
          targetSceneId: 'v_scriptorium_entry',
          tag: 'CAUTIOUS',
          approach: 'Shadow',
        },
      ],
    },

    // 14. v_chapel_isolde (Хор Соляных Сестёр и Мать Изольда)
    v_chapel_isolde: {
      id: 'v_chapel_isolde',
      chapterTitle: 'Глава II: Механизмы Утонувших',
      location: 'Соляная Капелла — Алтарь Застывшего Хора',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'crystalline sunken chapel with towering statues of weeping veiled nuns made entirely of translucent white salt, blue spectral light from choir, venerable salt mother spirit standing before altar',
      actionFocus: 'Изольда поправляет Кейлену воротник. В нишах за ней Сёстры подпирают треснувший свод.',
      hotspots: [
        {
          id: 'hotspot-choir-altar',
          name: 'Соляной алтарь с отпечатками ладоней',
          description: 'У отпечатков ладоней разные размеры. Под каждым в соль вдавлена одна и та же короткая строка.',
          position: { x: 50, y: 70 },
          check: {
            attribute: 'intellect',
            dc: 12,
            label: 'Прочесть присягу сестёр',
          },
          rewardFlag: 'studied_choir_oath',
          foundText:
            'Запись на алтаре: «Мы встали щитом добровольно. Пусть никто не разрушит наш хор без нашего согласия».',
        },
      ],
      narrative: [
        'Из-за алтаря выходит пожилая женщина и поправляет тебе отсыревший воротник. С её пальцев на ткань сыплется белая крупа. Сера смущённо кланяется настоятельнице.',
        '[Мать Изольда|neutral] «Я слышу обоими ушами, дитя. Одним тебя, другим их».',
        'Под сводами разом смолкают голоса Сестёр. Теперь ты слышишь, как постукивают башмаки у входа. За спиной Изольды по камню тянется трещина. По обе стороны от неё в свод упираются белые ладони.',
        '[Мать Изольда|neutral] «Когда треснул свод, мы сами встали под него. Так и держим. Если пришёл нас отпустить, сперва спроси, хотим ли мы уйти».',
        '[Мать Изольда|smiling] «А пока спой с нами. Помнишь, под что в Велене укачивали детей?»',
      ],
      reactivePages: [
        {
          at: 'end',
          requiredFlags: ['mara_remembered'],
          text: 'Ты вспоминаешь, с какой радостью девочка в галерее произнесла собственное имя. Мара. Два слога, на которые хватит полтакта.',
        }
      ],
      choices: [
        {
          id: 'c_isolde_sing_lullaby',
          text: 'Запеть: «Спи, пока отлив идёт…»',
          targetSceneId: 'v_scriptorium_entry',
          tag: 'RELIC',
          approach: 'Arcane',
          hideIfLocked: true,
          condition: {
            requiredFlags: ['knows_lullaby'],
          },
          effect: {
            sanityDelta: 20,
            relationshipDelta: 1,
            flagsSet: ['shard_lullaby'],
            itemsAdded: [
              {
                id: 'shard-lullaby',
                name: 'Осколок Колыбельной',
                category: 'Relic',
                rarity: 'relic',
                quantity: 1,
                description: 'Кристаллизованное созвучие Хора Сестёр. Один из трёх Осколков Памяти.',
                loreNote: 'Хранит чистую память тех, кто ушёл в соль добровольно ради спасения города.',
                effectSummary: 'Отзывается на движение колец Астролябии.',
                acquiredLocation: 'Соляная Капелла',
                usable: false,
              },
            ],
            notification: 'Хор подхватывает песню. У тебя в ладони звенит Осколок Колыбельной.',
          },
        },
        {
          id: 'c_isolde_sera_sings',
          text: 'Попросить Серу спеть для Сестёр',
          targetSceneId: 'v_scriptorium_entry',
          tag: 'DIALOGUE',
          approach: 'Diplomatic',
          condition: {
            minRelationship: 3,
          },
          effect: {
            relationshipDelta: 2,
            sanityDelta: 15,
            flagsSet: ['shard_lullaby'],
            itemsAdded: [
              {
                id: 'shard-lullaby',
                name: 'Осколок Колыбельной',
                category: 'Relic',
                rarity: 'relic',
                quantity: 1,
                description: 'Кристаллизованное созвучие Хора Сестёр. Один из трёх Осколков Памяти.',
                loreNote: 'Хранит чистую память тех, кто ушёл в соль добровольно ради спасения города.',
                effectSummary: 'Отзывается на движение колец Астролябии.',
                acquiredLocation: 'Соляная Капелла',
                usable: false,
              },
            ],
            companionToast: '«Лодка имя сбережёт…»',
            notification: 'Сёстры подстраиваются под голос Серы. Изольда даёт тебе Осколок Колыбельной.',
          },
        },
        {
          id: 'c_isolde_leave',
          text: 'Поклониться Сёстрам и уйти в Скрипторий',
          targetSceneId: 'v_scriptorium_entry',
          tag: 'CAUTIOUS',
          approach: 'Shadow',
        },
      ],
    },
    // ----------------------------------------------------
    // ГЛАВА III: ШЕПЧУЩИЙ СКРИПТОРИЙ
    // ----------------------------------------------------

    // 17. v_scriptorium_truth
    v_scriptorium_truth: {
      id: 'v_scriptorium_truth',
      chapterTitle: 'Глава III: Шепчущий Скрипторий',
      location: 'Скрипторий — записка примы',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'ancient waterlogged archive room with towering bookshelves encrusted with salt, glowing parchment with handwritten margin notes, pale scholar woman caught looking pale and guilty',
      actionFocus: 'На записке между страницами зачёркнуто предупреждение. Другими чернилами проставлены инициалы примы.',
      narrative: [
        'Ты поворачиваешь пергамент к свету. Три строки стиснуты между расчётом прилива и списком припасов для экспедиции.',
        '«Держатель не вернётся. С каждым приливом кольца будут отнимать у него воспоминания, пока от него не останется такая же скорлупа, как от Маршала Врат».',
        'Третью строчку «Предупредить спящего» зачеркнули. Рядом другими чернилами: «Не предупреждать. М. Ксайн».',
        '[Сера Никс|anxious] «Это рука Мелиор Ксайн, главы нашего Архива. Она нашла твой склеп сорок лет назад».',
        '«Спящий». Ты ещё раз читаешь зачёркнутую строку. Сера убирает руку с пергамента и отступает от книги.',
      ],
      choices: [
        {
          id: 'c_truth_confront_sera',
          text: '«Когда ты открывала склеп, ты уже знала?»',
          targetSceneId: 'v_sera_confession',
          tag: 'DIALOGUE',
          approach: 'Diplomatic',
          effect: {
            flagsSet: ['noticed_sera_omission', 'knows_archive_plan'],
            notification: 'Сера отходит от аналоя. Ты идёшь за ней.',
          },
        },
        {
          id: 'c_truth_stay_silent',
          text: 'Сложить записку, спрятать в карман и промолчать',
          targetSceneId: 'v_scriptorium_entry',
          tag: 'CAUTIOUS',
          approach: 'Shadow',
          effect: {
            relationshipDelta: -1,
            flagsSet: ['noticed_sera_omission', 'knows_archive_plan', 'sera_unconfronted'],
            notification: 'Сера видит, куда ты убрал записку. Вы оба молчите.',
          },
        },
      ],
    },

    // 18. v_sera_confession
    v_sera_confession: {
      id: 'v_sera_confession',
      chapterTitle: 'Глава III: Шепчущий Скрипторий',
      location: 'Скрипторий — Уединённый Свод',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'young dark-haired female scholar crying softly in shadowy flooded cloister, hand clutching brass signet ring, knight standing solemnly before her, candle-like salt lanterns',
      actionFocus: 'Сера показывает на ладони латунный знак проводника. Вместо герба на металле затёртая ямка.',
      narrative: [
        '[Сера Никс|neutral] «Да. Мне велели разбудить тебя, довести до трона и уговорить стать Держателем».',
        'Внизу под сводом плещет вода. Сера начинает считать волны и трижды подряд повторяет «девять». Ты ждёшь.',
        '[Сера Никс|angry] «В Трёх Гаванях двести тысяч человек, Кейлен. Я жила у самой воды. Знаю, в какие дома она придёт сначала. И я сама попросила Мелиор послать меня».',
        'Сера снимает с пояса латунный знак проводника Соляного Архива и кладёт на раскрытую ладонь. Там, где она годами тёрла его большим пальцем, от герба осталась ямка.',
        '[Сера Никс|pain] «Возьми мой знак. Если Мелиор скажет, что ты дал согласие, я сама скажу ей, как мы его добивались».',
        'У неё за спиной дверь в Реестр. Там можно проверить, чем заплатили за Велен до тебя. Сера всё ещё держит ладонь на весу.',
      ],
      reactivePages: [
        {
          at: 3,
          requiredFlags: ['trusted_sera_early'],
          text: '[Сера Никс|pain] «А потом я поскользнулась на ступеньках у склепа. Ты еле стоял на ногах. Зачем ты меня подхватил?»',
        },
        {
          at: 3,
          requiredFlags: ['suspects_archive'],
          text: '[Сера Никс|pain] «Ты спросил, зачем понадобился Архиву. Одиннадцать дней у меня было на ответ».',
        },
        {
          at: 3,
          requiredFlags: ['asked_about_eirik'],
          text: '[Сера Никс|pain] «Первым делом ты спросил о брате. А меня учили, что проснувшийся спросит, как ему исполнить свой долг».',
        }
      ],
      choices: [
        {
          id: 'c_confess_forgive',
          text: 'Принять знак. «Я тебя прощаю. Дальше читай вслух до конца»',
          targetSceneId: 'v_scriptorium_archives',
          tag: 'DIALOGUE',
          approach: 'Diplomatic',
          effect: {
            relationshipDelta: 3,
            sanityDelta: 10,
            flagsSet: ['sera_confessed', 'sera_forgiven'],
            itemsAdded: [
              {
                id: 'item-archive-sign',
                name: 'Знак Соляного Архива',
                category: 'Curio',
                rarity: 'rare',
                quantity: 1,
                description: 'Латунная печать проводника Архива, переданная Серой в знак искупления.',
                loreNote: 'Сера сама попросила отправить её к склепу и сама сняла знак перед тобой.',
                effectSummary: 'Символ доверия и раскаяния спутницы.',
                acquiredLocation: 'Шепчущий Скрипторий',
                usable: false,
              },
            ],
            companionToast: '«Даже список припасов?»',
            notification: 'Ты берёшь знак Архива. К Реестру вы идёте рядом.',
          },
        },
        {
          id: 'c_confess_denounce',
          text: 'Оттолкнуть её руку. «Скажешь это Мелиор при мне»',
          targetSceneId: 'v_scriptorium_archives',
          tag: 'AUDACIOUS',
          approach: 'Audacious',
          effect: {
            relationshipDelta: -3,
            sanityDelta: -10,
            flagsSet: ['sera_confessed', 'sera_denounced'],
            companionToast: 'Сера застёгивает знак обратно на поясе.',
            notification: 'До самого Реестра ты слышишь её шаги далеко позади.',
          },
        },
        {
          id: 'c_confess_use_cold',
          text: 'Забрать знак. «Покажи мне дорогу. Больше ничего»',
          targetSceneId: 'v_scriptorium_archives',
          tag: 'CAUTIOUS',
          approach: 'Shadow',
          effect: {
            flagsSet: ['sera_confessed', 'sera_used_cold'],
            itemsAdded: [
              {
                id: 'item-archive-sign',
                name: 'Знак Соляного Архива',
                category: 'Curio',
                rarity: 'rare',
                quantity: 1,
                description: 'Латунная печать проводника Архива, изъятая у Серы.',
                loreNote: 'Знак проводника. На месте герба ямка от большого пальца Серы.',
                effectSummary: 'Свидетельство невыполненного приказа.',
                acquiredLocation: 'Шепчущий Скрипторий',
                usable: false,
              },
            ],
            notification: 'Сера указывает на дверь Реестра и отступает, пропуская тебя вперёд.',
          },
        },
      ],
    },

    // 19. v_scriptorium_archives (Осушенный Реестр — закрывает битую ссылку!)
    v_scriptorium_archives: {
      id: 'v_scriptorium_archives',
      chapterTitle: 'Глава III: Шепчущий Скрипторий',
      location: 'Тайный Архив Скриптория — Свинцовый Реестр',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'vast cavernous flooded library drained of black water, towering lead tablets inscribed with thousands of names in gold leaf, quiet awe-inspiring sanctuary of solemn memory',
      actionFocus: 'В свете фонаря Кейлен находит на свинцовой плите две строки под знаком сокола над волной.',
      hotspots: [
        {
          id: 'hotspot-ledger-vance',
          name: 'Свинцовая плита рода Вэнсов',
          description:
            'На отогнутом краю свинцового листа ещё одна строчка. Её почти стёрли пальцами.',
          position: { x: 47.5, y: 76 },
          check: {
            attribute: 'intellect',
            dc: 11,
            label: 'Разобрать приписку на полях',
          },
          rewardFlag: 'read_ledger_margin',
          foundText:
            '«Из памяти младшего исключить последнюю вахту. По просьбе старшего». Всё это время ты помнил, что разжал пальцы, но не помнил, кто тебя об этом попросил.',
        },
        {
          id: 'hotspot-ledger-valve',
          name: 'Дневник главного инженера дамбы',
          description: 'Из-под края клеёнчатой обложки выглядывает уголок сложенного вчетверо чертежа.',
          position: { x: 75, y: 73 },
          check: {
            attribute: 'perception',
            dc: 11,
            label: 'Изучить инженерный дневник',
          },
          rewardFlag: 'knows_sentinel_pressure_valve',
          foundText:
            'Чертёж доспехов. У Стража на спине, сразу под горловиной, клапан сброса. Когда он открыт, руки Стража бессильно повисают.',
        },
      ],
      narrative: [
        'Над дверью Реестра вырезано: «Проверяйте имена до уплаты». За дверью сорок тысяч записей на листах свинца. У каждой семьи своя петля на стене.',
        'Сера ведёт фонарём вдоль стены. За рядом плит видны вход в крипту Командора и тёмная лестница в нижние хранилища. Из зала с книгами сюда доносится плеск воды.',
      ],
      reactivePages: [
        {
          at: 0,
          requiredFlags: ['duellist_passage'],
          forbiddenFlags: ['saw_ledger_entry'],
          text: 'Герб на рукояти открывает вам проход за столом. У входа в Реестр стоят два кресла для свидетелей поединка. Сера обходит их по стеночке, стараясь не потревожить пыль.',
        },
        {
          at: 0,
          requiredFlags: ['mara_guided_secret'],
          forbiddenFlags: ['saw_ledger_entry'],
          text: 'Мара ведёт вас за собой по сухому ходу и отпускает твою руку у двери. «Я дальше не пойду. Там запишут, а потом опять забуду». И бросается бегом обратно к свету.',
        },
        {
          at: 'end',
          forbiddenFlags: ['saw_ledger_entry'],
          text: 'Ты находишь родовой знак, сокола над волной. Вторая плита от края. Под большим пальцем проступают буквы: «Вэнс, Кейлен. От платы освобождён. Соляной Сон по приказу Короля и Маршала».',
        },
        {
          at: 'end',
          forbiddenFlags: ['saw_ledger_entry'],
          text: 'Строкой ниже: «Вэнс, Эйрик. Уплачено сердцем, клятвой и памятью. Назначен Стражем Врат».',
        },
        {
          at: 'end',
          forbiddenFlags: ['saw_ledger_entry'],
          text: 'Значит, дорогу к трону теперь охраняет твой старший брат. Ты пробуешь снять лист с петли и не можешь. Три века назад кто-то заклепал её наглухо.',
        },
        {
          at: 'end',
          requiredFlags: ['saw_ledger_entry'],
          text: 'Лист Вэнсов по-прежнему висит криво. Ты выправляешь его и на этот раз проходишь мимо.',
        }
      ],
      choices: [
        {
          id: 'c_archives_to_crypt',
          text: 'Спуститься из Реестра в крипту Командора',
          targetSceneId: 'v_forgotten_crypt',
          tag: 'RECON',
          approach: 'Investigative',
          effect: {
            flagsSet: ['knows_eirik_name', 'read_ledger', 'saw_ledger_entry'],
            notification: 'Ты оставляешь лист Вэнсов на петле.',
          },
        },
        {
          id: 'c_archives_to_depths',
          text: 'Пройти через нижние хранилища к мосту',
          targetSceneId: 'v_drowned_scriptorium_depths',
          tag: 'AUDACIOUS',
          approach: 'Audacious',
          effect: {
            flagsSet: ['knows_eirik_name', 'read_ledger', 'saw_ledger_entry'],
            notification: 'Теперь ты знаешь, кто ждёт тебя у Врат.',
          },
        },
        {
          id: 'c_archives_return_scriptorium',
          text: 'Пройти в зал с книгами Скриптория',
          targetSceneId: 'v_scriptorium_entry',
          tag: 'CAUTIOUS',
          approach: 'Shadow',
          effect: { flagsSet: ['knows_eirik_name', 'read_ledger', 'saw_ledger_entry'] },
        },
      ],
    },
    // ----------------------------------------------------
    // ГЛАВА IV: ВРАТА БЕЗДНЫ И ПОЛЫЙ СТРАЖ
    // ----------------------------------------------------

    // 21. v_bridge_eve (Канун Моста)
    v_bridge_eve: {
      id: 'v_bridge_eve',
      chapterTitle: 'Глава IV: Врата Бездны',
      location: 'Базальтовый выступ — Канун Моста Бездны',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'solemn moonlit cliff edge overlooking immense bottomless black abyss, three moons in dark violet sky, distant colossal guardian standing silent on cyclopean bridge, knight and scholar resting by campfire',
      actionFocus: 'С карниза над мостом виден неподвижный часовой. Сера встряхивает флягу.',
      narrative: [
        'Вы с Серой выбираетесь из хранилищ на сухой карниз над мостом. Ты расстилаешь плащ. Ветер тотчас заворачивает полы, приходится придавить их сапогами.',
        'В щели между скалами видны три луны. Чёрный Орм уже надкусывает край серебряной Ниэль. За те дни, что вы провели под землёй, они почти сошлись.',
        'На мосту стоит часовой. Сколько ты ни смотришь, он ни разу не переминается с ноги на ногу. Сера встряхивает флягу. Воды осталось на два глотка.',
      ],
      reactivePages: [
        {
          at: 'end',
          anyFlags: ['found_barracks', 'read_ledger', 'knows_eirik_name'],
          text: 'Столько раз ты сменял Эйрика на этом посту. Теперь даже не знаешь, как подступиться к тому, кто там стоит.',
        },
        {
          at: 'end',
          requiredFlags: ['sera_forgiven'],
          text: '[Сера Никс|neutral] «Я обещала читать до конца. В списке припасов у Мелиор пара сухих носков. На двоих, Кейлен. Тебе правый или левый?»',
        },
        {
          at: 'end',
          requiredFlags: ['sera_denounced'],
          text: 'Сера молча отодвигает в твою сторону флягу. Сама садится на другом конце карниза.',
        },
        {
          at: 'end',
          requiredFlags: ['sera_used_cold'],
          text: '[Сера Никс|neutral] «До моста сорок шагов. Первые восемь скользкие. Я пойду следом».',
        },
        {
          at: 'end',
          requiredFlags: ['sera_unconfronted'],
          text: 'Ветер треплет край записки в твоём кармане. Ты всё ждёшь, что Сера сама начнёт разговор.',
        }
      ],
      choices: [
        {
          id: 'c_bridge_eve_camp',
          text: 'Разделить с Серой последнюю воду и немного отдохнуть',
          targetSceneId: 'v_abyssal_chasm',
          tag: 'CAUTIOUS',
          approach: 'Surrender',
          effect: {
            healthDelta: 20,
            sanityDelta: 15,
            notification: 'Сера ставит пустую флягу под капель. Ко времени ухода она опять наполовину полна.',
          },
        },
        {
          id: 'c_bridge_eve_advance',
          text: 'Свернуть плащ и выйти на мост',
          targetSceneId: 'v_abyssal_chasm',
          tag: 'AUDACIOUS',
          approach: 'Audacious',
        },
      ],
    },

    // 23. v_sentinel_recall (Имя пробивает броню)
    v_sentinel_recall: {
      id: 'v_sentinel_recall',
      chapterTitle: 'Глава IV: Врата Бездны',
      location: 'Мост Врат Бездны — Рубеж Стража',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'armored eight-foot giant guardian freezing mid-strike, tears of pure saltwater breaking through dark iron helm visor, glowing memories surrounding kneeling younger knight',
      actionFocus: 'Два удара костяшками по клинку. На третьем Страж отвечает и тянется к плащу Кейлена.',
      narrative: [
        'Ты зовёшь Стража по имени. Его меч описывает короткую дугу и останавливается у самой застёжки твоего плаща.',
        'Ты дважды стучишь костяшками по плоской стороне клинка. Ждёшь. Прежде чем ты успеваешь постучать в третий раз, с другого конца меча приходит ответный стук.',
        '[Полый Страж|pain] «Кей?»',
        'Он выпускает меч и тянется к тебе. Край твоего плаща застревает в складке латной перчатки. На этот раз ты не отступаешь.',
        '[Полый Страж|neutral] «Тогда, на мосту, я сам велел тебе отпустить меня. Ты бы иначе не ушёл».',
      ],
      reactivePages: [
        {
          at: 'end',
          requiredFlags: ['found_barracks'],
          text: '[Кейлен Вэнс|neutral] «Одеяло до сих пор заправлено. Ты уж прости, что я так долго шёл на смену».',
        }
      ],
      choices: [
        {
          id: 'c_recall_to_resolution',
          text: 'Освободить край плаща и взять брата за руку',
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
            sanityDelta: 30,
            relationshipDelta: 3,
            flagsSet: ['sentinel_recalled', 'eirik_at_peace'],
            companionToast: 'Сера перестаёт считать волны.',
            notification: 'Страж отвечает на рукопожатие.',
          },
        },
      ],
    },

    // 25. v_sentinel_defeated (Развязка босса — закрывает вторую битую ссылку!)
    v_sentinel_defeated: {
      id: 'v_sentinel_defeated',
      chapterTitle: 'Глава IV: Врата Бездны',
      location: 'Мост у открытых Врат',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'massive hollow guardian armor kneeling down solemnly or dissipating into shimmering crystalline salt dust on bridge, open doorway to inner sanctum behind him glowing with golden ethereal light',
      actionFocus: 'Врата открыты. Свет из святилища пересекает черту на мосту.',
      hotspots: [
        {
          id: 'hotspot-sentinel-gong',
          name: 'Бронзовый гонг Маршала',
          description:
            'Поперёк левого крыла сокола тянется цепочка мелких вмятин.',
          position: { x: 50, y: 60 },
          check: {
            attribute: 'intellect',
            dc: 10,
            label: 'Разобрать метки на бронзе',
          },
          requiredFlag: 'eirik_at_peace',
          rewardFlag: 'read_sentinel_gong',
          foundText:
            'Две вмятины рядом, третья поодаль. И снова две рядом, третья поодаль. Он будил тебя каждое утро.',
        },
      ],
      narrative: [
        'Путь свободен. На дальнем конце моста расходятся створки Врат. Из святилища на мост ложится полоса света, всё шире и шире.',
      ],
      reactivePages: [
        {
          at: 'end',
          requiredFlags: ['sentinel_recalled'],
          text: '[Полый Страж|smiling] «На рассвете смена, Кей. Если я задремлю, разбудишь?»',
        },
        {
          at: 'end',
          requiredFlags: ['sentinel_redeemed'],
          text: '[Полый Страж|neutral] «Вот теперь вижу. Вырос ты. Или я слишком долго помнил тебя маленьким?»',
        },
        {
          at: 'end',
          requiredFlags: ['memory_sacrificed'],
          text: '[Полый Страж|neutral] «У неё на щеке след от подушки. Видно, задремала за шитьём. Я запомню».',
        },
        {
          at: 'end',
          requiredFlags: ['eirik_at_peace'],
          text: 'Эйрик поддевает ногтем соляную пластинку на краю гонга и протягивает её тебе. Ты узнаёшь собственный детский почерк. По буквам, неровно, выведено имя брата.',
        },
        {
          at: 'end',
          requiredFlags: ['sentinel_shattered'],
          text: 'Среди осколков видна половина соколиного крыла. На второй половине буквы, вырезанные детской рукой. Твоей. Ты ещё путал «э» и «е», когда писал на бронзе имя старшего брата. Эйрик.',
        },
        {
          at: 'end',
          requiredFlags: ['sentinel_killed_combat'],
          forbiddenFlags: ['sentinel_shattered'],
          text: 'Выбитое забрало лежит в стороне. Лицо под ним такое молодое, что на миг тебе кажется, будто ты сам лежишь на камнях. Потом ты видишь шрам на левой брови. Эйрик.',
        },
        {
          at: 'end',
          requiredFlags: ['sentinel_valve_punctured'],
          text: 'Из клапана выходит последний воздух. Вместе с ним из-под забрала вырывается тихое «Кей». Только один человек звал тебя так. Ты бросаешься к Эйрику, но его рука уже не сжимает твою.',
        },
        {
          at: 'end',
          anyFlags: ['sentinel_killed_combat', 'sentinel_valve_punctured'],
          text: 'Два раза подряд ты стучишь по камню. Ждёшь. Потом стучишь в третий раз сам.',
        }
      ],
      choices: [
        {
          id: 'c_defeated_take_shard_name',
          text: 'Принять у Эйрика Осколок Имени и пройти за Врата',
          targetSceneId: 'v_inner_sanctum_approach',
          tag: 'RELIC',
          approach: 'Arcane',
          hideIfLocked: true,
          condition: {
            anyFlags: ['sentinel_recalled', 'sentinel_redeemed', 'memory_sacrificed', 'eirik_at_peace'],
          },
          effect: {
            flagsSet: ['shard_name'],
            itemsAdded: [
              {
                id: 'shard-name',
                name: 'Осколок Имени',
                category: 'Relic',
                rarity: 'relic',
                quantity: 1,
                description: 'Тонкая пластинка соли с именем Эйрика. Буквы на ней вывел ты, когда только учился писать.',
                loreNote: 'На краю осталась вмятина от ногтя Эйрика.',
                effectSummary: 'Отзывается на движение колец Астролябии.',
                acquiredLocation: 'Мост Врат Бездны',
                usable: false,
              },
            ],
            notification: 'Ты прячешь Осколок Имени за застёжку плаща.',
          },
        },
        {
          id: 'c_defeated_honor_fallen',
          text: 'Преклонить колено у черты брата и пройти за Врата',
          targetSceneId: 'v_inner_sanctum_approach',
          tag: 'SACRIFICE',
          approach: 'Surrender',
          effect: {
            sanityDelta: 5,
            notification: 'Ты остаёшься у черты, пока свет от Врат не доходит до твоих рук.',
          },
        },
        {
          id: 'c_defeated_proceed_sanctum',
          text: 'Перейти черту и войти в святилище',
          targetSceneId: 'v_inner_sanctum_approach',
          tag: 'AUDACIOUS',
          approach: 'Audacious',
        },
      ],
    },
    // ----------------------------------------------------
    // ГЛАВА V: СЕРДЦЕ ПРИЛИВА И ФИНАЛЫ
    // ----------------------------------------------------

    // 27. v_throne_prima (Прима Мелиор Ксайн)
    v_throne_prima: {
      id: 'v_throne_prima',
      chapterTitle: 'Глава V: Сердце Прилива',
      location: 'Преддверие Тронного Зала — Пост Примы',
      localImage: '/images/preset_world_eldoria_1791455431121.webp',
      visualPrompt:
        'grand flooded antechamber with marble columns covered in crystalline salt, formidable elderly matriarch in scholar robes flanked by six masked salt reapers with scythes, tense dramatic standoff',
      actionFocus: 'Жницы преграждают дорогу. Мелиор показывает синюю черту на карте, палец Серы ложится на дом у берега.',
      narrative: [
        'Шесть Жниц Соли в белых масках преграждают вам дорогу к Астролябии. Одна подаёт приме очки. Мелиор долго всматривается в Серу и только потом встаёт тебе навстречу.',
        '[Прима Мелиор Ксайн|neutral] «Сэр Кейлен. Осторожно, здесь пролито масло. Дайте покажу, что случится с берегом, когда сойдутся луны».',
        'Мелиор разворачивает карту Трёх Гаваней. Синяя черта пересекает пристани, пекарню и крошечный сквер с фонтаном. Сера прижимает палец к дому ниже черты.',
        '[Прима Мелиор Ксайн|neutral] «Вот докуда дойдёт вода, если мы оставим всё как есть. В Трёх Гаванях живут двести тысяч человек».',
        'Прима подводит тебя к краю ступеней. Внизу, прямо под Веленом, горит звезда. По пламени ползут тени колец.',
        '[Прима Мелиор Ксайн|neutral] «Эту звезду зовут Эльтар. Три века назад горожане отдали почти всю свою память, чтобы удержать её над морем. С тех пор они спят в соли».',
        '[Прима Мелиор Ксайн|neutral] «Всё это сооружение мы зовём Короной. Астролябия управляет ею. Разобьёте кольца, и город вырвется из соли. А звезда упадёт в море. Тогда придётся закрасить весь лист».',
        '[Прима Мелиор Ксайн|neutral] «Чтобы удержать звезду и остановить прилив, нам нужен Держатель. Из всех рыцарей только вы не платили Короне. Положите руки на внутреннее кольцо. Дальше мы вам поможем».',
      ],
      reactivePages: [
        {
          at: 'end',
          requiredFlags: ['knows_archive_plan'],
          text: 'Под картой знакомые слова: «Держатель не вернётся». Почерк Мелиор ты теперь узнаёшь даже вверх ногами. С каждым приливом кольца будут отнимать у тебя воспоминания.',
        },
        {
          at: 'end',
          forbiddenFlags: ['knows_archive_plan'],
          text: 'Внизу, под картой, приписано: «Каждый прилив забирает часть памяти Держателя. К концу службы узнавать близких не будет».',
        },
        {
          at: 'end',
          requiredFlags: ['sera_denounced'],
          text: '[Сера Никс|pain] «Я обещала при нём сказать, как было. У нас не было его согласия, прима».',
        },
        {
          at: 'end',
          requiredFlags: ['sera_used_cold'],
          hasItem: 'item-archive-sign',
          text: 'Мелиор замечает у тебя на поясе латунный знак проводника. Сера смотрит в пол.',
        },
        {
          at: 'end',
          requiredFlags: ['sera_unconfronted'],
          text: 'Ты вынимаешь записку и кладёшь на карту. Прима машинально разглаживает сгиб. Сера так и не решается поднять глаза.',
        },
        {
          at: 'end',
          requiredFlags: ['sera_forgiven'],
          text: 'Сера закрывает тетрадь примы, не убирая пальца со своего дома. Смотрит на тебя и набирает воздух, чтобы заговорить.',
        }
      ],
      choices: [
        {
          id: 'c_prima_let_sera_answer',
          text: 'Дать Сере самой ответить на приказ примы',
          targetSceneId: 'v_astrolabe_dais',
          tag: 'DIALOGUE',
          approach: 'Diplomatic',
          hideIfLocked: true,
          condition: { requiredFlags: ['sera_confessed', 'sera_forgiven'], hasItem: 'item-archive-sign', minRelationship: 5 },
          effect: {
            relationshipDelta: 2,
            flagsSet: ['sera_defied_meliora'],
            notification: 'Сера кладёт тетрадь Мелиор на ступени.',
          },
        },
        {
          id: 'c_prima_sway',
          text: '«Когда я забуду родного брата, кого вы разбудите следующим?»',
          targetSceneId: 'v_astrolabe_dais',
          tag: 'DIALOGUE',
          approach: 'Diplomatic',
          skillCheck: {
            attribute: 'charisma',
            dc: 14,
            label: 'Заставить приму усомниться в расчёте',
            passMessage: 'Мелиор снимает очки. «Следующего у нас нет».',
            failMessage: '«Следующего будет искать другой архивист. Я отвечаю за этот прилив».',
            passEffect: {
              flagsSet: ['meliora_swayed'],
              notification: 'Мелиор велит Жницам отойти.',
            },
            failEffect: {
              notification: 'Мелиор указывает на внутреннее кольцо.',
            },
          },
        },
        {
          id: 'c_prima_side',
          text: 'Пообещать занять трон ради Трёх Гаваней',
          targetSceneId: 'v_astrolabe_dais',
          tag: 'SACRIFICE',
          approach: 'Surrender',
          effect: {
            relationshipDelta: -3,
            flagsSet: ['sided_meliora'],
            companionToast: '«Ты хоть дочитал, Кейлен?»',
            notification: 'Прима записывает время твоего согласия.',
          },
        },
        {
          id: 'c_prima_combat',
          text: 'Силой прорваться сквозь строй Жниц',
          targetSceneId: 'v_astrolabe_dais',
          tag: 'AUDACIOUS',
          approach: 'Audacious',
          effect: {
            healthDelta: -15,
            flagsSet: ['meliora_defeated'],
            notification: 'На ступенях остаются сломанный серп и кровь с твоего плеча.',
          },
        },
      ],
    },

    // 28. v_king_echo (Голос Короля Ауреана)
    v_king_echo: {
      id: 'v_king_echo',
      chapterTitle: 'Глава V: Сердце Прилива',
      location: 'Алтарь Астролябии — Резонанс Короны',
      localImage: '/images/preset_world_eldoria_1791453485261.webp',
      visualPrompt:
        'spinning golden rings of giant astrolabe, spectral golden crowned king silhouette speaking gently, glowing memory fragments swirling in air, profound spiritual atmosphere',
      actionFocus: 'Кейлен касается внешнего обода и видит короля с чёрными следами на руках.',
      narrative: [
        'Ты касаешься внешнего обода. Со ступеней доносится тихий кашель. На месте скелета сидит усталый человек в съехавшем набок венце. Когда он говорит, за ним слово в слово повторяет шёпот в кольце.',
        '[Король Ауреан III|pain] «Когда я попросил у горожан память, на площади так притихли, что было слышно, как скрипит перо моего писца. Каждому выдали расписку: через год я верну всё, что взял».',
        'Король показывает тебе обе руки. От запястий до сгибов локтей тянутся две чёрные полосы. Такие же следы ты видел на внутреннем кольце.',
        '[Король Ауреан III|neutral] «Кольца можно повернуть обратно. Три осколка удержат их на ходу. Колыбельная Хора, присяга Ордена и имя того, кто сторожит мост. Попроси спутницу взяться за противовес».',
        '[Король Ауреан III|pain] «За первый оборот заплатишь всем, что помнишь. Дальше читайте имена на золоте. Пусть каждый получит своё и сам решит, поможет ли удержать звезду».',
        '[Король Ауреан III|pain] «Если кто-то спросит обо мне… Скажи, что я помню про этот год».',
      ],
      reactivePages: [
        {
          at: 'end',
          requiredFlags: ['knows_crown_truth'],
          text: 'Под пальцами ты ощущаешь гравировку. Как на модели в обсерватории, имена идут в обе стороны.',
        },
        {
          at: 'end',
          hasItemsAll: ['shard-lullaby', 'shard-oath', 'shard-name'],
          text: 'Из-за пазухи пробивается свет. Ты достаёшь три осколка. Ни один больше не холодит ладонь.',
        },
        {
          at: 'end',
          forbiddenFlags: ['shard_lullaby'],
          text: 'Выемка в форме ладони остаётся тёмной. В час последнего прилива уже не вернуться к Хору.',
        },
        {
          at: 'end',
          requiredFlags: ['shard_lullaby'],
          forbiddenFlags: ['shard_oath'],
          text: 'На ободе выбита первая строка присяги Ордена. Последнюю ты так и не услышал.',
        },
        {
          at: 'end',
          requiredFlags: ['shard_lullaby', 'shard_oath'],
          forbiddenFlags: ['shard_name'],
          text: 'Третья выемка подходит под тонкую пластинку с именем Стража. Такой у тебя нет.',
        }
      ],
      choices: [
        {
          id: 'c_king_heard',
          text: 'Отнять руку от обода и вернуться к Сере',
          targetSceneId: 'v_astrolabe_dais',
          tag: 'DIALOGUE',
          approach: 'Diplomatic',
          effect: {
            sanityDelta: 25,
            flagsSet: ['heard_king'],
            questUpdate: {
              questId: 'quest-frozen-tides',
              status: 'active',
              newJournal: 'Для обратного хода нужны Колыбельная, Присяга и Имя. За первый оборот кольца заберут у меня всё прошлое.',
            },
            notification: 'Король умолкает. Ты вновь слышишь ход колец.',
          },
        },
      ],
    },

    // 30. v_ending_return (Истинный финал — «Возвращённая Память»)
    v_ending_return: {
      id: 'v_ending_return',
      chapterTitle: 'Финал: Возвращённая Память',
      location: 'Возрождённый Велен — Рассвет над Морем',
      isEnding: true,
      endingType: 'victory',
      endingTitle: 'Возвращённая Память',
      endingEpilogue:
        'У берега появился остров Эльтар. В лазарете два брата заново знакомятся друг с другом.',
      localImage: '/scenes/v_ending_return.webp',
      visualPrompt:
        'A cold stone infirmary at dawn. A cloaked man in an old shoulder plate peels an apple above linen, making one continuous ribbon, and the new island is visible through a narrow window',
      actionFocus: 'Обратный ход колец собирает у обода руки горожан. Утром у постели Кейлена гость чистит яблоко.',
      narrative: [
        'Ты вставляешь в кольцо три осколка. Первый звенит колыбельной. Второй отзывается голосом Вальдемара. Третий, с именем брата, ты прижимаешь большим пальцем. Сера повисает на противовесе.',
        'Кольца идут вспять. С ладони исчезает одна линия. За ней ещё одна. Ты не знаешь, кто эта девушка, зачем она плачет и почему ты должен держать руку на холодном ободе.',
        'Девушка читает вслух имя на золоте. Из темноты кто-то откликается и называет соседа. Тот зовёт жену. Жена зовёт сына. Ещё держится последняя нота колыбельной, а уже целая улица перекликается в темноте.',
        'По ступеням поднимаются люди. С их мокрых рук сыплется соль. Одна за другой рядом с твоей ладонью ложатся другие. Вместе вы придерживаете звезду, пока она медленно опускается в залив. Когда расходится пар, у берега виден новый остров.',
        '[Сера Никс|smiling] «Я сбилась со счёта. Слышишь? За все эти годы первый раз не хочется начинать сначала».',
        'На следующее утро в дверь лазарета дважды стучат. Пока ты ждёшь третьего удара, в палату входит человек с надломленным соколом на плече. Садится рядом, расстилает на коленях платок и принимается чистить яблоко.',
        'Он срезает кожицу одной длинной лентой. Ты не знаешь, откуда тебе это известно, но сердцевину он оставит тебе.',
      ],
      reactivePages: [
        {
          at: 3,
          requiredFlags: ['mara_remembered'],
          text: 'Среди первых голосов детский: «Мара!» Девочка в галерее ставит на место последний черепок и зовёт ту, с кем пила из этой чаши.',
        },
        {
          at: 3,
          requiredFlags: ['mara_slain'],
          text: 'Из-за опрокинутой статуи в галерее никто не отвечает. Рядом с разбитой чашей так и лежит черепок.',
        },
        {
          at: 3,
          requiredFlags: ['mara_spared'],
          text: 'Из-за статуи высовывается рука с белыми коготками. Кто-то вкладывает в неё целую булку. У булки отломан краешек, оттуда идёт пар.',
        },
        {
          at: 5,
          requiredFlags: ['found_pilgrim_letter'],
          text: '[Сера Никс|neutral] «У меня тут письмо из разбитой бригантины. Кто мерил сына у дверного косяка? Он просит не стирать зарубку».',
        },
        {
          at: 'end',
          requiredFlags: ['mem_apples_given'],
          text: 'На первой дольке сводит скулы. Кислое. Ты просишь ещё одну. А потом просишь повторить, откуда яблоки. Из Эйдерна.',
        },
        {
          at: 'end',
          requiredFlags: ['memory_sacrificed'],
          text: 'Человек рядом говорит, что у матери на щеке была складка от подушки. Ты закрываешь глаза и видишь её лицо. Она вот-вот откусит нитку.',
        },
        {
          at: 'end',
          text: '[Эйрик Вэнс|smiling] «Я пока за двоих помню. С чего начнём, Кей?»',
        }
      ],
      choices: [],
    },

    // 31. v_ending_new_sentinel (Самопожертвование — «Вахта Вэнсов»)
    v_ending_new_sentinel: {
      id: 'v_ending_new_sentinel',
      chapterTitle: 'Финал: Вахта Вэнсов',
      location: 'Мост Врат Бездны — Вечный Пост',
      isEnding: true,
      endingType: 'sacrifice',
      endingTitle: 'Вахта Вэнсов',
      endingEpilogue:
        'На мосту сменился часовой. У Серы печать Ордена и год на поиски ответа.',
      localImage: '/scenes/v_ending_new_sentinel.webp',
      visualPrompt:
        'melancholic twilight scene on cyclopean bridge, young knight donning the heavy salt guardian armor while older brother leaves into the dawn with tears, sad brave heroine looking back from rowboat',
      actionFocus: 'Брат помогает застегнуть ремень гонга на плече Кейлена. Печать Ордена теперь у Серы.',
      narrative: [
        'Ты передаёшь Сере бронзовую печать Ордена и тянешь за трос, который ведёт к мосту. Кольца делают ещё один оборот. Внизу отзывается гонг. Вы спускаетесь обратно к Вратам.',
        'Эйрик снимает с плеча гонг и протягивает тебе. Ремень коротковат. Пока ты возишься с пряжкой, брат машинально берётся тебе помочь.',
        '[Кейлен Вэнс|neutral] «Иди спать. Сегодня моя вахта».',
        'Волна бьётся в опору моста и отступает. Соль поднимается по твоим ногам. С первым приливом ты забываешь дорогу из казармы к мосту. Пока стоишь здесь, дорога не нужна.',
        '[Сера Никс|neutral] «У меня год до следующей платы. Я вернусь раньше. На всякий случай запиши, как меня зовут».',
        'Ты выводишь остриём на внутренней стороне наплечника: «Сера Никс». Подумав, добавляешь: «Пропустить без пошлины».',
      ],
      reactivePages: [
        {
          at: 3,
          requiredFlags: ['found_barracks'],
          text: '«Только одеяло заправь сам». Брат смеётся. Ты успеваешь услышать, как он, уже за первой аркой, смеётся снова.',
        }
      ],
      choices: [],
    },
  },

  patches: {

    // Патч v_causeway_entrance

    v_causeway_entrance: {
      prependChoices: [
        {
          id: 'c_causeway_shout_oyvin',
          text: 'Постучать в решётку. «Кто там?»',
          targetSceneId: 'v_gate_echo_oyvin',
          tag: 'DIALOGUE',
          approach: 'Diplomatic',
        },
      ],
    },

    // Патч v_weeping_cloisters
    v_weeping_cloisters: {
      prependChoices: [
        {
          id: 'c_cloisters_hear_mara',
          text: 'Заглянуть за упавшую статую',
          targetSceneId: 'v_cloister_mara',
          tag: 'RECON',
          approach: 'Investigative',
        },
      ],
    },

    // Патч v_sluice_antechamber: выбор казарм и рынка
    v_sluice_antechamber: {
      prependChoices: [
        {
          id: 'c_sluice_to_barracks',
          text: 'Подняться в казармы Ордена',
          targetSceneId: 'v_tidewarden_barracks',
          condition: { forbiddenFlags: ['found_barracks'] },
          hideIfLocked: true,
          tag: 'RECON',
          approach: 'Investigative',
        },
        {
          id: 'c_sluice_to_market',
          text: 'Спуститься на Рынок Памяти',
          targetSceneId: 'v_memory_market',
          tag: 'DIALOGUE',
          approach: 'Diplomatic',
        },
      ],
    },

    // Патч v_salt_mine_shaft: привал у синего огня
    v_salt_mine_shaft: {
      appendChoices: [
        {
          id: 'c_shaft_to_camp',
          text: 'Развести огонь и передохнуть в шурфе',
          targetSceneId: 'v_camp_salt_fire',
          tag: 'CAUTIOUS',
          approach: 'Shadow',
        },
      ],
    },

    // Патч v_abyssal_observatory: взгляд на застывшую звезду Эльтар
    v_abyssal_observatory: {
      prependChoices: [
        {
          id: 'c_observatory_to_star',
          text: 'Посмотреть вниз сквозь стеклянный пол',
          targetSceneId: 'v_observatory_star',
          tag: 'RECON',
          approach: 'Investigative',
        },
      ],
    },

    // Патч v_salt_chapel: разговор с Изольдой
    v_salt_chapel: {
      prependChoices: [
        {
          id: 'c_chapel_to_isolde',
          text: 'Подойти к матери Изольде',
          targetSceneId: 'v_chapel_isolde',
          tag: 'DIALOGUE',
          approach: 'Diplomatic',
        },
      ],
    },

    // Патч v_scriptorium_codex: проверка на пропущенную строку
    v_scriptorium_codex: {
      prependChoices: [
        {
          id: 'c_codex_check_omission',
          text: '«Погоди. Дай мне самому прочесть середину»',
          targetSceneId: 'v_scriptorium_truth',
          condition: { forbiddenFlags: ['noticed_sera_omission', 'sera_confessed', 'knows_archive_plan', 'missed_archive_note'] },
          hideIfLocked: true,
          tag: 'RECON',
          approach: 'Investigative',
          skillCheck: {
            attribute: 'perception',
            dc: 13,
            label: 'Заметить сокрытую строку в фолианте',
            passMessage: 'В косом свете видна даже зачёркнутая строка.',
            failMessage: 'Пергамент ускользает из-под твоих пальцев. Сера смыкает свинцовые пластины.',
            passEffect: {
              flagsSet: ['noticed_sera_omission'],
              notification: 'Подпись на полях: «М. Ксайн».',
            },
            failEffect: {
              flagsSet: ['missed_archive_note'],
              relationshipDelta: -1,
              notification: 'Сера убирает записку в рукав и отходит от аналоя.',
            },
            failTargetSceneId: 'v_scriptorium_entry',
          },
        },
      ],
    },

    // Патч v_forgotten_crypt: Осколок Присяги
    v_forgotten_crypt: {
      prependChoices: [
        {
          id: 'c_crypt_oath_shard',
          text: 'Оставить клинок, дослушать присягу и выйти к Реестру',
          targetSceneId: 'v_scriptorium_archives',
          condition: { forbiddenFlags: ['shard_oath'] },
          hideIfLocked: true,
          tag: 'SACRIFICE',
          approach: 'Surrender',
          effect: {
            sanityDelta: 10,
            flagsSet: ['shard_oath'],
            itemsAdded: [
              {
                id: 'shard-oath',
                name: 'Осколок Присяги',
                category: 'Relic',
                rarity: 'relic',
                quantity: 1,
                description: 'Крохотная пластинка соли с последней строкой присяги Вальдемара.',
                loreNote: '«А когда волна отступит, проводим спящих домой».',
                effectSummary: 'Отзывается на движение колец Астролябии.',
                acquiredLocation: 'Забытая Крипта',
                usable: false,
              },
            ],
            notification:
              '«А когда волна отступит, проводим спящих домой». В руку падает Осколок Присяги.',
          },
        },
      ],
    },

    // Патч v_drowned_scriptorium_depths: перенаправление к кануну моста
    v_drowned_scriptorium_depths: {
      prependChoices: [
        {
          id: 'c_depths_to_bridge_eve',
          text: 'Выбраться на сухой карниз над мостом',
          targetSceneId: 'v_bridge_eve',
          tag: 'RECON',
          approach: 'Investigative',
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

    // Патч v_abyssal_chasm: скрытый выбор окликнуть брата
    v_abyssal_chasm: {
      prependChoices: [
        {
          id: 'c_chasm_call_eirik_name',
          text: '«Эйрик, посмотри на меня»',
          targetSceneId: 'v_sentinel_recall',
          tag: 'DIALOGUE',
          approach: 'Diplomatic',
          hideIfLocked: true,
          condition: {
            anyFlags: ['knows_eirik_name', 'read_ledger', 'found_barracks'],
          },
        },
      ],
    },

    // Патч v_astrolabe_dais: истинный финал, эхо короля и вахта
    v_astrolabe_dais: {
      prependChoices: [
        {
          id: 'c_dais_true_return',
          text: 'Вместе с Серой повернуть кольца вспять и отдать своё прошлое',
          targetSceneId: 'v_ending_return',
          tag: 'ENDING',
          approach: 'Arcane',
          hideIfLocked: true,
          condition: {
            requiredFlags: ['heard_king'],
            hasItemsAll: ['shard-lullaby', 'shard-oath', 'shard-name'],
            minRelationship: 3,
          },
          effect: {
            sanityDelta: 50,
            relationshipDelta: 5,
            flagsSet: ['ending_returned_memory'],
            itemsRemoved: ['shard-lullaby', 'shard-oath', 'shard-name'],
            questUpdate: {
              questId: 'quest-frozen-tides',
              status: 'completed',
              newJournal: 'Вставлю три осколка в кольца. Сера возьмётся за противовес. На случай, если завтра я не узнаю свой почерк, подпишусь. Кейлен Вэнс.',
            },
            notification: 'Первые капли воды срываются с колец.',
          },
        },
        {
          id: 'c_dais_vance_watch',
          text: 'Сменить Эйрика на мосту. Заплатить памятью за отсрочку',
          targetSceneId: 'v_ending_new_sentinel',
          tag: 'SACRIFICE',
          approach: 'Surrender',
          hideIfLocked: true,
          condition: {
            anyFlags: ['eirik_at_peace', 'sentinel_recalled', 'sentinel_redeemed', 'memory_sacrificed'],
          },
          effect: {
            flagsSet: ['ending_vance_watch'],
            itemsRemoved: ['key-causeway-seal'],
            questUpdate: {
              questId: 'quest-frozen-tides',
              status: 'completed',
              newJournal: 'Эйрик заступил на вахту триста лет назад. Сегодня я его сменю.',
            },
            notification: 'Ты передаёшь Сере печать Ордена.',
          },
        },
        {
          id: 'c_dais_consult_king',
          text: 'Коснуться внешнего кольца и выслушать короля',
          targetSceneId: 'v_king_echo',
          condition: { forbiddenFlags: ['heard_king'] },
          hideIfLocked: true,
          tag: 'DIALOGUE',
          approach: 'Diplomatic',
        },
      ],
    },

  },

  redirects: {},

  endingsList: [
    {
      id: 'v_ending_return',
      title: 'Возвращённая Память',
      description: 'Кейлен отдаёт своё прошлое. Велен просыпается и вместе удерживает Эльтар.',
      hint: 'Собери осколки Колыбельной, Присяги и Имени. Выслушай короля. Доверие Серы должно быть не ниже 3.',
      endingType: 'victory',
      cgUrl: '/scenes/v_ending_return.webp',
    },
    {
      id: 'v_ending_new_sentinel',
      title: 'Вахта Вэнсов',
      description: 'Кейлен встаёт на мост, принимая соляные доспехи Полого Стража, чтобы старший брат Эйрик мог наконец уйти на покой.',
      hint: 'Помоги брату вспомнить себя на мосту и предложи сменить его на посту.',
      endingType: 'sacrifice',
      cgUrl: '/scenes/v_ending_new_sentinel.webp',
    },
  ],
};

