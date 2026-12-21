(function () {
  "use strict";

  var RUN_STORAGE_KEY = "nihao_run_v1";
  var META_STORAGE_KEY = "nihao_run_meta_v1";
  var TONE_MISS_KEY = "nihao_tone_misses_v1";

  var TOTAL_FLOORS = 6;
  var BASE_MAX_HP = 5;
  var BASE_RELIC_SLOTS = 3;
  var BASE_REROLLS = 1;

  var REALM_META = {
    1: {
      level: 1,
      name: "HSK 1 · Courtyard",
      subtitle: "Four Tones, Everyday Words & Short Phrases",
      boss: {
        id: "crane",
        name: "Four-Tones Crane",
        hanzi: "四声仙鹤",
        art: "assets/art/boss-hsk1.webp",
        baseHp: 96,
        armor: 0,
        subtitle: "Phase 1: Tone Swoops · Phase 2: Cloud Seal"
      }
    },
    2: {
      level: 2,
      name: "HSK 2 · Market",
      subtitle: "Tone Sandhi, Comparisons & Daily Speech",
      boss: {
        id: "serpent",
        name: "Twin-Bridge Serpent",
        hanzi: "双桥墨蛇",
        art: "assets/art/boss-hsk2.webp",
        baseHp: 118,
        armor: 3,
        subtitle: "Phase 1: Sentence-Forge Armor · Phase 2: Sandhi Gale"
      }
    },
    3: {
      level: 3,
      name: "HSK 3 · Citadel",
      subtitle: "Pinyin-Free Reading, Grammar & Fluency",
      boss: {
        id: "emperor_seal",
        name: "Emperor's Broken Seal",
        hanzi: "断玉皇印",
        art: "assets/art/boss-hsk3.webp",
        baseHp: 142,
        armor: 3,
        subtitle: "Phase 1: Pinyin-Free Armor · Phase 2: Inkstorm · Phase 3: Final Mandate"
      }
    }
  };

  var ASCENSIONS = [
    { level: 0, code: "A0", name: "Standard", desc: "Balanced enemies, full tone scaffolding, 2.5s parry window.", bossHpMult: 1.0, enemyHpMult: 1.0, parryMs: 2500, shardMult: 1.0 },
    { level: 1, code: "A1", name: "Mixed Threats", desc: "+15% Boss HP, tighter 2.1s parry window, +15% Shards.", bossHpMult: 1.15, enemyHpMult: 1.05, parryMs: 2100, shardMult: 1.15 },
    { level: 2, code: "A2", name: "Blind Hanzi", desc: "Tone colors stripped on front prompts. +25% Shards.", bossHpMult: 1.15, enemyHpMult: 1.1, parryMs: 2100, shardMult: 1.25 },
    { level: 3, code: "A3", name: "Unguided Boss Seal", desc: "Boss Canvas Seal disables stroke guides. +40% Shards.", bossHpMult: 1.2, enemyHpMult: 1.15, parryMs: 2000, shardMult: 1.4 },
    { level: 4, code: "A4", name: "Fast Ear & Tough Foes", desc: "+25% Boss HP, 1.9s parry window, tougher foes. +60% Shards.", bossHpMult: 1.25, enemyHpMult: 1.22, parryMs: 1900, shardMult: 1.6 },
    { level: 5, code: "A5", name: "Certification Trial", desc: "Requires 80% SM-2 mastery. Blind Hanzi, zero Pinyin hints, no Second Brush. Earns Certification Seal.", bossHpMult: 1.3, enemyHpMult: 1.28, parryMs: 1850, shardMult: 2.0 }
  ];

  var RUN_STYLES = [
    {
      id: "listener",
      name: "Listener",
      tagline: "Sharpened ear & swift tone parries",
      starterRelic: "tone_echo",
      icon: "ear"
    },
    {
      id: "calligrapher",
      name: "Calligrapher",
      tagline: "Brush mastery builds Ink Shield & Finishers",
      starterRelic: "ink_shield",
      icon: "brush"
    },
    {
      id: "reader",
      name: "Reader",
      tagline: "Grammar cues & lethal Sentence Forge crits",
      starterRelic: "clause_cue",
      icon: "scroll"
    }
  ];

  var META_UPGRADES = [
    { id: "maxHp", name: "+1 Max HP", desc: "Start every run with an extra Cinnabar Seal.", costs: [40, 80], max: 2, icon: "heart" },
    { id: "relicSlots", name: "+1 Relic Slot", desc: "Carry an extra Relic per run (up to 6).", costs: [35, 70, 110], max: 3, icon: "gem" },
    { id: "rerolls", name: "+1 Draft Reroll", desc: "Reroll Relic drafts one additional time per run.", costs: [45, 90], max: 2, icon: "refresh" }
  ];

  var RELICS = {
    tone_echo: {
      id: "tone_echo",
      name: "Tone Echo",
      desc: "+4 Listening & Parry DMG; shows tone contour on retry.",
      starter: true,
      icon: "ear"
    },
    ink_shield: {
      id: "ink_shield",
      name: "Ink Shield",
      desc: ">=78% Canvas strike grants +1 Shield & Brush Finisher unlocks at 2+ combo.",
      starter: true,
      icon: "shield"
    },
    clause_cue: {
      id: "clause_cue",
      name: "Clause Cue",
      desc: "Reveals Grammar Tip on Sentence Forge/Cloze & 2x Sentence Crit at 3+ combo.",
      starter: true,
      icon: "scroll"
    },
    contour_echo: {
      id: "contour_echo",
      name: "Contour Echo",
      desc: "First Listening miss per room auto-replays at 0.8x for a free retry.",
      icon: "wave"
    },
    radical_scout: {
      id: "radical_scout",
      name: "Radical Scout",
      desc: "Displays Hanzi component memory hooks during combat.",
      icon: "eye"
    },
    first_stroke_ghost: {
      id: "first_stroke_ghost",
      name: "First-Stroke Ghost",
      desc: "Shows stroke-1 opening cue & adds +8% Finisher stability on unguided seals.",
      icon: "brush"
    },
    hanko_bastion: {
      id: "hanko_bastion",
      name: "Hanko Bastion",
      desc: "Answering a word that has a permanent 优 seal grants +1 Shield.",
      icon: "seal"
    },
    combo_drain: {
      id: "combo_drain",
      name: "Combo Drain",
      desc: "Every 5-hit combo streak restores +1 HP.",
      icon: "flame"
    },
    pinyin_lantern: {
      id: "pinyin_lantern",
      name: "Pinyin Lantern",
      desc: "2x per floor, peek at Pinyin on Blind/HSK 3 prompts (muted on A5).",
      icon: "lantern"
    },
    sentence_crit: {
      id: "sentence_crit",
      name: "Sentence Crit",
      desc: "2x DMG against Realm Bosses on Sentence Forge strikes.",
      icon: "bolt"
    },
    sandhi_compass: {
      id: "sandhi_compass",
      name: "Sandhi Compass",
      desc: "Flags 3+3 / 一 / 不 tone sandhi shifts and awards +2 Shards on parry.",
      icon: "compass"
    },
    srs_surge: {
      id: "srs_surge",
      name: "SRS Surge",
      desc: "+5 bonus DMG whenever striking a due SM-2 review word.",
      icon: "sparkle"
    },
    second_brush: {
      id: "second_brush",
      name: "Second Brush",
      desc: "Once per run (A0-A4), fatal blow triggers a 1-char Canvas trace (>=60% revives at 1 HP).",
      icon: "brush"
    },
    clean_room: {
      id: "clean_room",
      name: "Clean Room",
      desc: "Clearing any combat room with 0 misses awards +12 Shards.",
      icon: "trophy"
    }
  };

  var DRAFTABLE_RELIC_IDS = [
    "contour_echo", "radical_scout", "first_stroke_ghost", "hanko_bastion",
    "combo_drain", "pinyin_lantern", "sentence_crit", "sandhi_compass",
    "srs_surge", "second_brush", "clean_room", "tone_echo", "ink_shield", "clause_cue"
  ];

  var PACTS = [
    {
      id: "blind_hanzi",
      name: "Blind Ink Pact",
      cost: "Tone colors stripped on all combat prompts.",
      reward: "2x Ink Shards for the rest of this run.",
      icon: "eyeOff"
    },
    {
      id: "fast_ear",
      name: "Swift Ear Pact",
      cost: "Tighter 1.9s Perfect Parry window.",
      reward: "Gain +1 random Relic immediately.",
      icon: "ear"
    },
    {
      id: "no_guide",
      name: "Unguided Brush Pact",
      cost: "Stroke guides disabled on all Canvas Finishers.",
      reward: "2x Canvas DMG & +1 Max HP (+1 Heal).",
      icon: "brush"
    },
    {
      id: "lapse_bounty",
      name: "Weak-Word Bounty",
      cost: "Prioritizes your overdue & missed SM-2 words.",
      reward: "+3 Ink Shards per weak SM-2 word defeated.",
      icon: "flame"
    }
  ];

  var ENEMY_ARCHETYPES = {
    tone_mimic: {
      id: "tone_mimic",
      name: "Tone Mimic",
      hanzi: "声影",
      intent: "Tone Parry",
      intentDetail: "Single-syllable & tone-pair ear test",
      baseHp: 46,
      armor: 0,
      moves: ["tone_single", "tone_pair", "cloze"],
      icon: "ear"
    },
    sandhi_specter: {
      id: "sandhi_specter",
      name: "Sandhi Specter",
      hanzi: "变调灵",
      intent: "Sandhi Shift",
      intentDetail: "3+3, 一 & 不 spoken tone shifts",
      baseHp: 54,
      armor: 0,
      moves: ["tone_sandhi", "tone_pair", "cloze"],
      icon: "wave"
    },
    minimal_shade: {
      id: "minimal_shade",
      name: "Minimal-Pair Shade",
      hanzi: "辨音魅",
      intent: "Sound Ambush",
      intentDetail: "zh/z/j, ch/c/q, sh/s/x, u/ü contrasts",
      baseHp: 52,
      armor: 0,
      moves: ["tone_minimal", "tone_pair", "cloze"],
      icon: "compass"
    },
    char_twin: {
      id: "char_twin",
      name: "Character Twin",
      hanzi: "双字俑",
      intent: "Blind Hanzi",
      intentDetail: "Uncolored characters — test pure reading",
      baseHp: 56,
      armor: 0,
      forceBlind: true,
      moves: ["cloze", "meaning", "cloze"],
      icon: "twin"
    },
    measure_golem: {
      id: "measure_golem",
      name: "Measure-Word Golem",
      hanzi: "量词傀",
      intent: "2 Armor · Forge",
      intentDetail: "Shatter Armor with Sentence Forge",
      baseHp: 64,
      armor: 2,
      moves: ["sentence_forge", "cloze", "sentence_forge"],
      icon: "shield"
    },
    syntax_weaver: {
      id: "syntax_weaver",
      name: "Syntax Weaver",
      hanzi: "句法织者",
      intent: "Grammar Forge",
      intentDetail: "Clause order & structure strikes",
      baseHp: 68,
      armor: 2,
      moves: ["sentence_forge", "cloze", "sentence_forge"],
      icon: "scroll"
    }
  };

  var EXTRA_SEGMENT_WORDS = [
    "一个", "这个", "那个", "哪个", "几个", "两个", "三个", "五个", "十个", "一些",
    "一点儿", "什么时候", "多少钱", "怎么样", "为什么", "不客气", "对不起", "没关系",
    "打电话", "火车站", "出租车", "公共汽车", "服务员", "越来越多", "越来越",
    "上面", "下面", "里面", "外面", "前面", "后面", "旁边", "左边", "右边",
    "今天", "明天", "昨天", "今年", "去年", "每天", "早上", "上午", "中午", "下午", "晚上",
    "现在", "时候", "分钟", "星期", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六", "星期天",
    "一点", "两点", "三点", "四点", "五点", "六点", "七点", "八点", "九点", "十点", "十二点", "几点",
    "中国", "北京", "汉语", "汉字", "朋友", "老师", "学生", "同学", "医生", "先生", "小姐", "家人",
    "爸爸", "妈妈", "儿子", "女儿", "名字", "学校", "饭店", "商店", "医院", "桌子", "椅子",
    "电脑", "电视", "电话", "电影", "飞机", "米饭", "水果", "苹果", "杯子", "衣服", "天气", "东西",
    "我们", "你们", "他们", "她们", "这里", "那里", "这儿", "那儿", "哪儿", "什么", "多少", "怎么",
    "没有", "说话", "睡觉", "看见", "学习", "工作", "喜欢", "认识", "下雨", "高兴", "漂亮", "好吃",
    "看书", "吃饭", "喝茶", "喝水", "回家", "起床", "开车", "做饭", "上班", "下班", "可以", "应该",
    "因为", "所以", "虽然", "但是", "如果", "不但", "而且", "或者", "还是", "一边", "除了", "已经",
    "知道", "准备", "希望", "快乐", "休息", "问题", "手机", "咖啡", "游泳", "有意思", "习惯", "健康",
    "关心", "决定", "认真", "容易", "发现", "终于", "锻炼", "重要", "安静", "天气"
  ];

  var FALLBACK_SENTENCES = {
    1: [
      { h: "我是学生。", p: "Wǒ shì xuésheng.", m: "I am a student.", word: "学生" },
      { h: "他是我的好朋友。", p: "Tā shì wǒ de hǎo péngyou.", m: "He is my good friend.", word: "朋友" },
      { h: "我去商店买水果。", p: "Wǒ qù shāngdiàn mǎi shuǐguǒ.", m: "I am going to the store to buy fruit.", word: "水果" },
      { h: "明天我去北京。", p: "Míngtiān wǒ qù Běijīng.", m: "I am going to Beijing tomorrow.", word: "明天" },
      { h: "今天天气很好。", p: "Jīntiān tiānqì hěn hǎo.", m: "The weather is great today.", word: "天气" },
      { h: "桌子上有一本书。", p: "Zhuōzi shàng yǒu yì běn shū.", m: "There is a book on the table.", word: "桌子" }
    ],
    2: [
      { h: "今天比昨天冷。", p: "Jīntiān bǐ zuótiān lěng.", m: "Today is colder than yesterday.", word: "比" },
      { h: "因为下雨所以我没去。", p: "Yīnwèi xiàyǔ suǒyǐ wǒ méi qù.", m: "Because it rained, I did not go.", word: "因为" },
      { h: "我去过北京两次。", p: "Wǒ qùguo Běijīng liǎng cì.", m: "I have been to Beijing twice.", word: "过" },
      { h: "他汉语说得很好。", p: "Tā Hànyǔ shuō de hěn hǎo.", m: "He speaks Chinese very well.", word: "得" }
    ],
    3: [
      { h: "如果明天不下雨我们就去。", p: "Rúguǒ míngtiān bú xiàyǔ wǒmen jiù qù.", m: "If it does not rain tomorrow, we will go.", word: "如果" },
      { h: "请把窗户关好。", p: "Qǐng bǎ chuānghu guān hǎo.", m: "Please close the window properly.", word: "把" },
      { h: "这里不但安静而且很漂亮。", p: "Zhèlǐ búdàn ānjìng érqiě hěn piàoliang.", m: "This place is not only quiet, but also pretty.", word: "不但" },
      { h: "天气越来越暖和了。", p: "Tiānqì yuèláiyuè nuǎnhuo le.", m: "The weather is getting warmer and warmer.", word: "越来越" }
    ]
  };

  var FALLBACK_STORIES = [
    {
      id: "fallback_hsk1_tea",
      level: 1,
      title: "Morning Tea in the Courtyard",
      npc: "Li Laoshi",
      setting: "Courtyard Tea Table",
      lines: [
        { speaker: "Li Laoshi", h: "你好！请坐，喝茶吗？", p: "Nǐ hǎo! Qǐng zuò, hē chá ma?", m: "Hello! Please sit, would you like tea?" },
        { speaker: "You", h: "谢谢老师！今天天气很好。", p: "Xièxie lǎoshī! Jīntiān tiānqì hěn hǎo.", m: "Thank you, teacher! The weather is nice today." },
        { speaker: "Li Laoshi", h: "桌子上还有苹果，请吃一点儿。", p: "Zhuōzi shàng hái yǒu píngguǒ, qǐng chī yìdiǎnr.", m: "There are also apples on the table, please have a little." }
      ],
      question: "What else is on the table besides tea?",
      choices: [
        { label: "Apples", h: "苹果", correct: true, outcome: "Li Laoshi smiles and hands you a fresh apple.", reward: { hp: 1, shards: 12 } },
        { label: "Books", h: "书", correct: false, outcome: "She laughs softly — no books yet, just fresh apples!", reward: { hp: 0, shards: 5 } },
        { label: "Cooked rice", h: "米饭", correct: false, outcome: "Lunch is later; right now there are apples on the table.", reward: { hp: 0, shards: 5 } }
      ]
    },
    {
      id: "fallback_hsk2_market",
      level: 2,
      title: "Rain at the Market Bridge",
      npc: "Shopkeeper Wang",
      setting: "Covered Market Alley",
      lines: [
        { speaker: "Wang", h: "虽然今天下雨，但是商店里人很多。", p: "Suīrán jīntiān xiàyǔ, dànshì shāngdiàn lǐ rén hěn duō.", m: "Although it is raining today, there are many people in the shop." },
        { speaker: "You", h: "我想买两杯热咖啡。", p: "Wǒ xiǎng mǎi liǎng bēi rè kāfēi.", m: "I want to buy two cups of hot coffee." },
        { speaker: "Wang", h: "好的，请稍等五分钟。", p: "Hǎo de, qǐng shāoděng wǔ fēnzhōng.", m: "Sure, please wait five minutes." }
      ],
      question: "How long does Shopkeeper Wang ask you to wait?",
      choices: [
        { label: "Five minutes", h: "五分钟", correct: true, outcome: "Your hot coffee arrives right on time.", reward: { hp: 1, shards: 14 } },
        { label: "Two hours", h: "两个小时", correct: false, outcome: "Only five minutes (五分钟), not two hours!", reward: { hp: 0, shards: 6 } },
        { label: "Until tomorrow", h: "明天", correct: false, outcome: "No need to wait until tomorrow — just five minutes.", reward: { hp: 0, shards: 6 } }
      ]
    },
    {
      id: "fallback_hsk3_citadel",
      level: 3,
      title: "The Quiet Study Hall",
      npc: "Archivist Chen",
      setting: "Citadel Library",
      lines: [
        { speaker: "Chen", h: "这里不但安静，而且书很全。", p: "Zhèlǐ búdàn ānjìng, érqiě shū hěn quán.", m: "This place is not only quiet, but also has a complete collection of books." },
        { speaker: "You", h: "如果每天在这里认真学习，汉语一定越来越好。", p: "Rúguǒ měitiān zài zhèlǐ rènzhēn xuéxí, Hànyǔ yídìng yuèláiyuè hǎo.", m: "If I study earnestly here every day, my Chinese will surely get better and better." }
      ],
      question: "What two qualities does Archivist Chen praise about the hall?",
      choices: [
        { label: "Quiet and well-stocked with books", h: "安静，而且书很全", correct: true, outcome: "Chen nods approvingly and shares a bundle of ink shards.", reward: { hp: 1, shards: 18 } },
        { label: "Lively and close to the station", h: "热闹，离车站近", correct: false, outcome: "Not quite — Chen highlighted 安静 (quiet) and 书很全 (complete books).", reward: { hp: 0, shards: 7 } },
        { label: "Cheap and open all night", h: "便宜，通宵开放", correct: false, outcome: "Look closely at 不但安静，而且书很全.", reward: { hp: 0, shards: 7 } }
      ]
    }
  ];

  var BOSS_SEAL_FALLBACKS = {
    1: ["好", "人", "大", "中", "水", "书", "听", "说", "看", "写"],
    2: ["问", "题", "知", "道", "快", "乐", "希", "望", "准", "备"],
    3: ["决", "定", "习", "惯", "发", "现", "重", "要", "安", "静"]
  };

  var ICONS = {
    speaker: '<svg class="ico" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>',
    ear: '<svg class="ico" viewBox="0 0 24 24"><path d="M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 1 1-7 0"></path><path d="M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4"></path></svg>',
    brush: '<svg class="ico" viewBox="0 0 24 24"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>',
    scroll: '<svg class="ico" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path><path d="M9 7h7M9 11h5"></path></svg>',
    shield: '<svg class="ico" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>',
    sword: '<svg class="ico" viewBox="0 0 24 24"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"></polyline><line x1="13" y1="19" x2="19" y2="13"></line><line x1="16" y1="16" x2="20" y2="20"></line><line x1="19" y1="21" x2="21" y2="19"></line></svg>',
    crown: '<svg class="ico" viewBox="0 0 24 24"><path d="M2 18h20l-2-11-5 4-3-6-3 6-5-4-2 11z"></path><line x1="4" y1="21" x2="20" y2="21"></line></svg>',
    chat: '<svg class="ico" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>',
    shrine: '<svg class="ico" viewBox="0 0 24 24"><path d="M3 10h18M5 6h14M6 10v10M18 10v10M10 10v10M14 10v10M2 20h20"></path></svg>',
    shop: '<svg class="ico" viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>',
    pact: '<svg class="ico" viewBox="0 0 24 24"><polygon points="12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9 12 2"></polygon></svg>',
    wave: '<svg class="ico" viewBox="0 0 24 24"><path d="M2 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0"></path></svg>',
    compass: '<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>',
    twin: '<svg class="ico" viewBox="0 0 24 24"><rect x="3" y="4" width="8" height="16" rx="2"></rect><rect x="13" y="4" width="8" height="16" rx="2"></rect></svg>',
    eye: '<svg class="ico" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>',
    eyeOff: '<svg class="ico" viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"></path><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>',
    seal: '<svg class="ico" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3"></rect><path d="M9 9h6v6H9z"></path></svg>',
    flame: '<svg class="ico" viewBox="0 0 24 24"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path></svg>',
    lantern: '<svg class="ico" viewBox="0 0 24 24"><path d="M9 3h6M12 3v2M8 7h8a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-4a3 3 0 0 1 3-3zM9 17v2a3 3 0 0 0 6 0v-2"></path></svg>',
    bolt: '<svg class="ico" viewBox="0 0 24 24"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>',
    sparkle: '<svg class="ico" viewBox="0 0 24 24"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"></path></svg>',
    trophy: '<svg class="ico" viewBox="0 0 24 24"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path><path d="M4 22h16"></path><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"></path><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"></path><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"></path></svg>',
    heart: '<svg class="ico" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>',
    gem: '<svg class="ico" viewBox="0 0 24 24"><polygon points="6 3 18 3 22 9 12 22 2 9 6 3"></polygon><line x1="2" y1="9" x2="22" y2="9"></line></svg>',
    lock: '<svg class="ico" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>',
    check: '<svg class="ico" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>',
    x: '<svg class="ico" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>',
    play: '<svg class="ico" viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>',
    stop: '<svg class="ico" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"></rect></svg>',
    refresh: '<svg class="ico" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"></polyline><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path></svg>',
    arrowRight: '<svg class="ico" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"></polyline></svg>',
    flag: '<svg class="ico" viewBox="0 0 24 24"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path><line x1="4" y1="22" x2="4" y2="15"></line></svg>'
  };

  function ico(name) {
    return ICONS[name] || ICONS.sparkle;
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizeLevel(lv) {
    var n = Number(lv);
    return n === 3 ? 3 : (n === 2 ? 2 : 1);
  }

  function createRng(seed) {
    var s = (Number(seed) || 1337) >>> 0;
    if (s === 0) s = 1337;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffle(arr, rngFn) {
    var out = arr.slice();
    var rnd = typeof rngFn === "function" ? rngFn : Math.random;
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function pickOne(arr, rngFn) {
    if (!arr || !arr.length) return null;
    var rnd = typeof rngFn === "function" ? rngFn : Math.random;
    return arr[Math.floor(rnd() * arr.length)];
  }

  function isCjkChar(ch) {
    return /[\u4e00-\u9fff]/.test(ch);
  }

  function stripPunctuation(text) {
    return String(text || "").replace(/[。！？，、；：“”‘’（）().,!?;:\s"'—…·]/g, "");
  }

  function extractCjkArray(text) {
    return Array.from(String(text || "")).filter(isCjkChar);
  }

  function buildWordDictSet(wordMap) {
    var set = Object.create(null);
    var i;
    if (wordMap && typeof wordMap === "object") {
      var keys = Object.keys(wordMap);
      for (i = 0; i < keys.length; i++) {
        if (keys[i]) set[keys[i]] = true;
      }
    }
    for (i = 0; i < EXTRA_SEGMENT_WORDS.length; i++) {
      set[EXTRA_SEGMENT_WORDS[i]] = true;
    }
    return set;
  }

  /**
   * Greedy longest-match tokenizer for Dialogue Events.
   * Returns array of { text, word, isWord } so every known HSK word is clickable.
   */
  function tokenizeChinese(text, wordMap) {
    var chars = Array.from(String(text || ""));
    var tokens = [];
    var i = 0;
    var map = wordMap && typeof wordMap === "object" ? wordMap : Object.create(null);

    while (i < chars.length) {
      if (!isCjkChar(chars[i])) {
        var nonCjk = chars[i++];
        while (i < chars.length && !isCjkChar(chars[i])) {
          nonCjk += chars[i++];
        }
        tokens.push({ text: nonCjk, word: null, isWord: false });
        continue;
      }
      var matched = null;
      var maxLen = Math.min(4, chars.length - i);
      for (var len = maxLen; len >= 1; len--) {
        var cand = chars.slice(i, i + len).join("");
        if (Object.prototype.hasOwnProperty.call(map, cand)) {
          matched = cand;
          break;
        }
      }
      if (matched) {
        tokens.push({ text: matched, word: matched, isWord: true });
        i += Array.from(matched).length;
      } else {
        tokens.push({ text: chars[i], word: null, isWord: false });
        i += 1;
      }
    }
    return tokens;
  }

  /**
   * Smart Sentence Forge Chunker:
   * Strips punctuation, runs greedy longest-match against dictionary + compounds,
   * and guarantees 3..6 meaningful chunks (never 12 single characters).
   */
  function segmentSentenceChunks(sentence, wordMap) {
    var clean = stripPunctuation(sentence);
    var chars = Array.from(clean);
    if (chars.length <= 2) return chars.length ? [clean] : [];

    var dict = buildWordDictSet(wordMap);
    var chunks = [];
    var i = 0;
    while (i < chars.length) {
      var found = null;
      var maxLen = Math.min(4, chars.length - i);
      for (var len = maxLen; len >= 2; len--) {
        var sub = chars.slice(i, i + len).join("");
        if (dict[sub]) {
          found = sub;
          break;
        }
      }
      if (found) {
        chunks.push(found);
        i += Array.from(found).length;
      } else {
        chunks.push(chars[i]);
        i += 1;
      }
    }

    var ATTACH_LEFT = { "的": 1, "了": 1, "吗": 1, "呢": 1, "吧": 1, "过": 1, "着": 1, "得": 1, "们": 1, "儿": 1, "上": 1, "下": 1, "里": 1, "点": 1, "分": 1, "岁": 1, "块": 1, "年": 1, "月": 1, "日": 1 };
    var ATTACH_RIGHT = { "很": 1, "太": 1, "不": 1, "没": 1, "都": 1, "也": 1, "在": 1, "一": 1, "二": 1, "三": 1, "四": 1, "五": 1, "两": 1, "这": 1, "那": 1, "哪": 1, "几": 1, "把": 1, "被": 1, "最": 1, "更": 1 };

    while (chunks.length > 6) {
      var bestIdx = 0;
      var bestScore = 9999;
      for (var k = 0; k < chunks.length - 1; k++) {
        var a = chunks[k];
        var b = chunks[k + 1];
        var aLen = Array.from(a).length;
        var bLen = Array.from(b).length;
        var score = (aLen + bLen) * 10;
        if (bLen === 1 && ATTACH_LEFT[b]) score -= 14;
        if (aLen === 1 && ATTACH_RIGHT[a]) score -= 12;
        if (aLen === 1 && bLen === 1) score -= 8;
        if (aLen + bLen > 4) score += 25;
        if (score < bestScore) {
          bestScore = score;
          bestIdx = k;
        }
      }
      chunks.splice(bestIdx, 2, chunks[bestIdx] + chunks[bestIdx + 1]);
    }

    while (chunks.length < 3 && chars.length >= 3) {
      var splitIdx = -1;
      var longest = 1;
      for (var m = 0; m < chunks.length; m++) {
        var cl = Array.from(chunks[m]).length;
        if (cl > longest) {
          longest = cl;
          splitIdx = m;
        }
      }
      if (splitIdx === -1 || longest < 2) break;
      var parts = Array.from(chunks[splitIdx]);
      var cut = Math.ceil(parts.length / 2);
      chunks.splice(splitIdx, 1, parts.slice(0, cut).join(""), parts.slice(cut).join(""));
    }

    return chunks;
  }

  /**
   * Generates a 6-floor branching DAG: 1 -> 2 -> 3 -> 2 -> 2 -> 1 (10 nodes, 6 visited).
   */
  function generateRunMap(seed, level) {
    var rng = createRng(seed);
    var lv = normalizeLevel(level);

    var f2Types = rng() < 0.5 ? ["combat", "story"] : ["story", "combat"];
    var f3EventType = rng() < 0.65 ? "pact" : "story";
    var f3Types = shuffle(["elite_forge", "ambush", f3EventType], rng);
    var f4Types = rng() < 0.5 ? ["shrine", "shop"] : ["shop", "shrine"];
    var f5Types = rng() < 0.5 ? ["elite", "combat"] : ["combat", "elite"];

    var bossInfo = REALM_META[lv].boss;

    function nodeLabel(type) {
      if (type === "skirmish") return { title: "Skirmish", sub: "Warmup · Relic", icon: "sword" };
      if (type === "combat") return { title: "Encounter", sub: "Combat · Relic", icon: "sword" };
      if (type === "story") return { title: "Dialogue", sub: "Branching Story", icon: "chat" };
      if (type === "elite_forge") return { title: "Sentence Forge", sub: "Elite · High Shards", icon: "scroll" };
      if (type === "ambush") return { title: "Tone Ambush", sub: "Ear Parry · Relic", icon: "ear" };
      if (type === "pact") return { title: "Pact Shrine", sub: "Risk & Reward", icon: "pact" };
      if (type === "shrine") return { title: "Study Shrine", sub: "Heal or Sharpen", icon: "shrine" };
      if (type === "shop") return { title: "Ink Peddler", sub: "Spend Shards", icon: "shop" };
      if (type === "elite") return { title: "Elite Guard", sub: "Hard · +35 Shards", icon: "flame" };
      if (type === "boss") return { title: bossInfo.name, sub: "Realm Boss", icon: "crown" };
      return { title: "Room", sub: "", icon: "sparkle" };
    }

    function makeNode(id, floor, col, x, y, type, next) {
      var meta = nodeLabel(type);
      return {
        id: id,
        floor: floor,
        col: col,
        x: x,
        y: y,
        type: type,
        title: meta.title,
        sub: meta.sub,
        icon: meta.icon,
        next: next.slice(),
        cleared: false
      };
    }

    var nodes = [
      makeNode("f1_0", 1, 0, 50, 9, "skirmish", ["f2_0", "f2_1"]),
      makeNode("f2_0", 2, 0, 29, 25, f2Types[0], ["f3_0", "f3_1"]),
      makeNode("f2_1", 2, 1, 71, 25, f2Types[1], ["f3_1", "f3_2"]),
      makeNode("f3_0", 3, 0, 18, 43, f3Types[0], ["f4_0"]),
      makeNode("f3_1", 3, 1, 50, 43, f3Types[1], ["f4_0", "f4_1"]),
      makeNode("f3_2", 3, 2, 82, 43, f3Types[2], ["f4_1"]),
      makeNode("f4_0", 4, 0, 29, 61, f4Types[0], ["f5_0", "f5_1"]),
      makeNode("f4_1", 4, 1, 71, 61, f4Types[1], ["f5_0", "f5_1"]),
      makeNode("f5_0", 5, 0, 29, 77, f5Types[0], ["f6_0"]),
      makeNode("f5_1", 5, 1, 71, 77, f5Types[1], ["f6_0"]),
      makeNode("f6_0", 6, 0, 50, 92, "boss", [])
    ];

    return {
      nodes: nodes,
      edges: (function () {
        var list = [];
        for (var i = 0; i < nodes.length; i++) {
          var n = nodes[i];
          for (var j = 0; j < n.next.length; j++) {
            list.push({ from: n.id, to: n.next[j] });
          }
        }
        return list;
      })()
    };
  }

  /**
   * Pure damage calculator for combat strikes (also testable in unit smoke tests).
   */
  function calcCombatDamage(params) {
    var moveType = params.moveType || "cloze";
    var relics = params.relics || [];
    var pacts = params.pacts || [];
    var combo = Math.max(0, Number(params.combo) || 0);
    var bonusDmg = Math.max(0, Number(params.bonusDmg) || 0);
    var isDue = !!params.isDue;
    var isBoss = !!params.isBoss;
    var enemyArmor = Math.max(0, Number(params.enemyArmor) || 0);
    var isPerfectParry = !!params.isPerfectParry;
    var canvasScore = typeof params.canvasScore === "number" ? params.canvasScore : null;

    var hasRelic = function (id) { return relics.indexOf(id) !== -1; };
    var hasPact = function (id) { return pacts.indexOf(id) !== -1; };

    var dmg = 18;
    var isCrit = false;
    var armorBroken = false;
    var armorChipped = false;
    var tags = [];

    if (moveType === "tone_parry") {
      dmg = 16 + (hasRelic("tone_echo") ? 4 : 0);
      if (isPerfectParry) {
        dmg = Math.round(dmg * 1.25);
        isCrit = true;
        tags.push("PARRY");
      }
    } else if (moveType === "sentence_forge") {
      dmg = 26;
      if (enemyArmor > 0) {
        dmg += 10;
        armorBroken = true;
        tags.push("ARMOR BREAK");
      }
      if (hasRelic("clause_cue") && combo >= 3) {
        dmg = Math.round(dmg * 2);
        isCrit = true;
        tags.push("CLAUSE CRIT");
      }
      if (hasRelic("sentence_crit") && isBoss) {
        dmg = Math.round(dmg * 2);
        isCrit = true;
        tags.push("BOSS CRIT");
      }
    } else if (moveType === "brush_finisher") {
      var effScore = canvasScore == null ? 0 : canvasScore;
      var mult = 0.5;
      if (effScore >= 78) {
        mult = 2.5;
        isCrit = true;
        armorBroken = enemyArmor > 0;
        tags.push("2.5x CRIT");
      } else if (effScore >= 60) {
        mult = 1.6;
        armorBroken = enemyArmor > 0;
        tags.push("1.6x SEAL");
      } else {
        mult = 0.5;
        tags.push("GRAZE");
      }
      dmg = Math.round(20 * mult);
      if (hasPact("no_guide") && effScore >= 60) {
        dmg = Math.round(dmg * 2);
        isCrit = true;
        tags.push("UNGUIDED 2x");
      }
    } else {
      dmg = 18;
    }

    dmg += bonusDmg;
    if (isDue && hasRelic("srs_surge")) {
      dmg += 5;
      tags.push("SRS +5");
    }
    if (combo > 1) {
      dmg += Math.min(10, (combo - 1) * 2);
    }

    if (enemyArmor > 0 && !armorBroken) {
      dmg = Math.max(6, Math.round(dmg * 0.6));
      if (isCrit || isPerfectParry) {
        armorChipped = true;
      }
      tags.push("ARMORED");
    }

    return {
      damage: Math.max(1, dmg),
      isCrit: isCrit,
      armorBroken: armorBroken,
      armorChipped: armorChipped,
      tags: tags
    };
  }

  function createDefaultMeta() {
    return {
      version: 1,
      shards: 0,
      upgrades: { maxHp: 0, relicSlots: 0, rerolls: 0 },
      realms: {
        "1": { clears: 0, bestAsc: -1, a5Cleared: false },
        "2": { clears: 0, bestAsc: -1, a5Cleared: false },
        "3": { clears: 0, bestAsc: -1, a5Cleared: false }
      },
      storiesDone: [],
      totalRuns: 0
    };
  }

  function createDefaultRunsStore() {
    return {
      version: 1,
      byLevel: { "1": null, "2": null, "3": null }
    };
  }

  function sanitizeMeta(raw) {
    var base = createDefaultMeta();
    if (!raw || typeof raw !== "object") return base;
    base.shards = Math.max(0, Math.floor(Number(raw.shards) || 0));
    base.totalRuns = Math.max(0, Math.floor(Number(raw.totalRuns) || 0));
    if (raw.upgrades && typeof raw.upgrades === "object") {
      base.upgrades.maxHp = Math.max(0, Math.min(2, Math.floor(Number(raw.upgrades.maxHp) || 0)));
      base.upgrades.relicSlots = Math.max(0, Math.min(3, Math.floor(Number(raw.upgrades.relicSlots) || 0)));
      base.upgrades.rerolls = Math.max(0, Math.min(2, Math.floor(Number(raw.upgrades.rerolls) || 0)));
    }
    if (raw.realms && typeof raw.realms === "object") {
      ["1", "2", "3"].forEach(function (k) {
        var r = raw.realms[k];
        if (r && typeof r === "object") {
          base.realms[k] = {
            clears: Math.max(0, Math.floor(Number(r.clears) || 0)),
            bestAsc: Math.max(-1, Math.min(5, Math.floor(Number(r.bestAsc != null ? r.bestAsc : -1)))),
            a5Cleared: !!r.a5Cleared
          };
        }
      });
    }
    if (Array.isArray(raw.storiesDone)) {
      var seen = Object.create(null);
      base.storiesDone = raw.storiesDone.filter(function (id) {
        var s = String(id || "");
        if (!s || seen[s]) return false;
        seen[s] = true;
        return true;
      });
    }
    return base;
  }

  function sanitizeRunsStore(raw) {
    var base = createDefaultRunsStore();
    if (!raw || typeof raw !== "object" || !raw.byLevel || typeof raw.byLevel !== "object") return base;
    ["1", "2", "3"].forEach(function (k) {
      var run = raw.byLevel[k];
      if (run && typeof run === "object" && run.map && Array.isArray(run.map.nodes)) {
        base.byLevel[k] = run;
      }
    });
    return base;
  }

  // Export pure helpers for unit verification & diagnostics
  window.NIHAO_ROGUELIKE_ENGINE = {
    generateRunMap: generateRunMap,
    segmentSentenceChunks: segmentSentenceChunks,
    tokenizeChinese: tokenizeChinese,
    calcCombatDamage: calcCombatDamage,
    RELICS: RELICS,
    PACTS: PACTS,
    ASCENSIONS: ASCENSIONS
  };

  window.initRoguelikeModule = function (rootEl, api) {
    if (!rootEl) {
      return {
        setLevel: function () {},
        refresh: function () {},
        pauseTimers: function () {},
        getActiveSummary: function () { return null; }
      };
    }

    var safeApi = {
      speak: function (text, opts) {
        if (api && typeof api.speak === "function") {
          try { return api.speak(text, opts); } catch (_) {}
        }
      },
      stopAudio: function () {
        if (api && typeof api.stopAudio === "function") {
          try { api.stopAudio(); } catch (_) {}
        }
      },
      playSfx: function (kind) {
        if (api && typeof api.playSfx === "function") {
          try { api.playSfx(kind); } catch (_) {}
        }
      },
      haptic: function (type) {
        if (api && typeof api.haptic === "function") {
          try { api.haptic(type); } catch (_) {}
        }
      },
      earnXp: function (amt, label, anchorEl, key) {
        if (api && typeof api.earnXp === "function") {
          try { return api.earnXp(amt, label, anchorEl, key); } catch (_) {}
        }
        return false;
      },
      burstConfetti: function () {
        if (api && typeof api.burstConfetti === "function") {
          try { api.burstConfetti(); } catch (_) {}
        }
      },
      showToast: function (msg) {
        if (api && typeof api.showToast === "function") {
          try { api.showToast(msg); } catch (_) {}
        }
      },
      openSheet: function (html, onBind, onClose) {
        if (api && typeof api.openSheet === "function") {
          try { api.openSheet(html, onBind, onClose); } catch (_) {}
        }
      },
      closeSheet: function () {
        if (api && typeof api.closeSheet === "function") {
          try { api.closeSheet(); } catch (_) {}
        }
      },
      hanko: (api && api.hanko) ? api.hanko : {
        has: function () { return false; },
        mark: function () { return false; },
        count: function () { return 0; }
      },
      getLevel: function () {
        if (api && typeof api.getLevel === "function") return normalizeLevel(api.getLevel());
        return 1;
      },
      setLevel: function (lv) {
        if (api && typeof api.setLevel === "function") {
          try { api.setLevel(normalizeLevel(lv)); } catch (_) {}
        }
      },
      getRate: function () {
        if (api && typeof api.getRate === "function") return Number(api.getRate()) || 1.0;
        return 1.0;
      },
      openTab: function (tabId) {
        if (api && typeof api.openTab === "function") {
          try { api.openTab(tabId); } catch (_) {}
        }
      },
      refreshBadges: function () {
        if (api && typeof api.refreshBadges === "function") {
          try { api.refreshBadges(); } catch (_) {}
        }
      },
      storageGet: function (key, fb) {
        try {
          if (api && api.storage && typeof api.storage.get === "function") return api.storage.get(key, fb);
          var v = localStorage.getItem(key);
          return v === null ? fb : v;
        } catch (_) {
          return fb;
        }
      },
      storageSet: function (key, val) {
        try {
          if (api && api.storage && typeof api.storage.set === "function") return api.storage.set(key, val);
          localStorage.setItem(key, String(val));
          return true;
        } catch (_) {
          return false;
        }
      }
    };

    function getBridge() {
      return window.NIHAO_HSK_BRIDGE || null;
    }

    function getToneBank() {
      return window.NIHAO_TONE_BANK || null;
    }

    function getStoriesBank() {
      if (Array.isArray(window.NIHAO_STORIES) && window.NIHAO_STORIES.length > 0) {
        return window.NIHAO_STORIES;
      }
      return FALLBACK_STORIES;
    }

    function getIntel(text) {
      if (typeof window.getHanziIntel === "function" && text) {
        try {
          return window.getHanziIntel(String(text)) || null;
        } catch (_) {}
      }
      return null;
    }

    function getAllWordsMap() {
      var b = getBridge();
      if (b && typeof b.getAllWordsMap === "function") {
        try {
          var m = b.getAllWordsMap();
          if (m && typeof m === "object") return m;
        } catch (_) {}
      }
      return Object.create(null);
    }

    function getLevelWords(lv) {
      var b = getBridge();
      if (b && typeof b.getLevelWords === "function") {
        try {
          var list = b.getLevelWords(normalizeLevel(lv));
          if (Array.isArray(list) && list.length) return list;
        } catch (_) {}
      }
      return [
        { h: "你好", p: "nǐ hǎo", m: "hello", u: "Basics", level: lv },
        { h: "谢谢", p: "xièxie", m: "thank you", u: "Basics", level: lv },
        { h: "学习", p: "xuéxí", m: "to study", u: "Verbs", level: lv },
        { h: "朋友", p: "péngyou", m: "friend", u: "People", level: lv },
        { h: "苹果", p: "píngguǒ", m: "apple", u: "Places & Things", level: lv }
      ];
    }

    function getCumulativeWords(lv) {
      var b = getBridge();
      if (b && typeof b.getCumulativeWords === "function") {
        try {
          var list = b.getCumulativeWords(normalizeLevel(lv));
          if (Array.isArray(list) && list.length) return list;
        } catch (_) {}
      }
      return getLevelWords(lv);
    }

    function getExample(wordOrHanzi) {
      var b = getBridge();
      if (b && typeof b.getExample === "function") {
        try {
          var ex = b.getExample(wordOrHanzi);
          if (ex && ex.h) return ex;
        } catch (_) {}
      }
      return null;
    }

    function getGrammarTip(hanzi) {
      var b = getBridge();
      if (b && typeof b.getGrammarTip === "function") {
        try { return b.getGrammarTip(hanzi) || ""; } catch (_) {}
      }
      return "";
    }

    function getSandhiTip(hanzi, pinyin) {
      var b = getBridge();
      if (b && typeof b.getSandhiTip === "function") {
        try { return b.getSandhiTip(hanzi, pinyin) || ""; } catch (_) {}
      }
      return "";
    }

    function colorizePair(hanzi, pinyin, stripTones) {
      var h = String(hanzi || "");
      var p = String(pinyin || "");
      if (stripTones) {
        return { hanziHtml: esc(h), pinyinHtml: esc(p) };
      }
      var b = getBridge();
      var fn = (b && typeof b.colorize === "function")
        ? b.colorize
        : (api && typeof api.colorize === "function" ? api.colorize : null);
      if (fn) {
        try {
          var res = fn(h, p);
          if (typeof res === "string") {
            return { hanziHtml: res, pinyinHtml: esc(p) };
          }
          if (res && typeof res === "object") {
            return {
              hanziHtml: typeof res.hanziHtml === "string" ? res.hanziHtml : esc(h),
              pinyinHtml: typeof res.pinyinHtml === "string" ? res.pinyinHtml : esc(p)
            };
          }
        } catch (_) {}
      }
      return { hanziHtml: esc(h), pinyinHtml: esc(p) };
    }

    function getSrsRecord(hanzi) {
      var b = getBridge();
      if (b && typeof b.getSrsRecord === "function") {
        try { return b.getSrsRecord(hanzi) || null; } catch (_) {}
      }
      return null;
    }

    function recordCombatResult(hanzi, outcome) {
      if (!hanzi) return;
      var b = getBridge();
      if (b && typeof b.recordCombatResult === "function") {
        try { b.recordCombatResult(hanzi, outcome); } catch (_) {}
      }
    }

    function getProgressForLevel(lv) {
      var b = getBridge();
      if (b && typeof b.getProgressForLevel === "function") {
        try {
          var st = b.getProgressForLevel(normalizeLevel(lv));
          if (st && typeof st.total === "number") return st;
        } catch (_) {}
      }
      var list = getLevelWords(lv);
      return { done: 0, total: list.length };
    }

    function getFrontierPool(lv) {
      var b = getBridge();
      if (b && typeof b.getRunFrontierPool === "function") {
        try {
          var p = b.getRunFrontierPool(normalizeLevel(lv));
          if (p && typeof p === "object") {
            return {
              due: Array.isArray(p.due) ? p.due : [],
              learning: Array.isArray(p.learning) ? p.learning : [],
              fresh: Array.isArray(p.fresh) ? p.fresh : [],
              mastered: Array.isArray(p.mastered) ? p.mastered : []
            };
          }
        } catch (_) {}
      }
      var words = getLevelWords(lv);
      return { due: [], learning: [], fresh: words.slice(), mastered: [] };
    }

    function loadToneMisses() {
      var out = Object.create(null);
      try {
        var raw = safeApi.storageGet(TONE_MISS_KEY, "");
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === "object") {
            Object.keys(parsed).forEach(function (k) {
              var n = Number(parsed[k]);
              if (n > 0 && n <= 20) out[k] = n;
            });
          }
        }
      } catch (_) {}
      return out;
    }

    function updateToneMiss(key, missed) {
      if (!key) return;
      var map = loadToneMisses();
      var cur = Number(map[key]) || 0;
      if (missed) {
        map[key] = Math.min(20, cur + 1);
      } else if (cur > 0) {
        if (cur <= 1) delete map[key];
        else map[key] = cur - 1;
      }
      safeApi.storageSet(TONE_MISS_KEY, JSON.stringify(map));
    }

    // ---------- Persistent State ----------
    var currentLevel = safeApi.getLevel();
    var meta = (function () {
      try {
        var raw = safeApi.storageGet(META_STORAGE_KEY, "");
        return sanitizeMeta(raw ? JSON.parse(raw) : null);
      } catch (_) {
        return createDefaultMeta();
      }
    })();

    var runsStore = (function () {
      try {
        var raw = safeApi.storageGet(RUN_STORAGE_KEY, "");
        return sanitizeRunsStore(raw ? JSON.parse(raw) : null);
      } catch (_) {
        return createDefaultRunsStore();
      }
    })();

    var lobbyUi = {
      selectedStyle: "listener",
      selectedAscByLevel: { 1: 0, 2: 0, 3: 0 },
      shrineOpen: false
    };

    var activeTimers = new Set();
    var activeIntervals = new Set();
    var storyPlayGen = 0;
    var isPlayingStory = false;
    var activeStoryLineIdx = -1;
    var lastCombatFloatText = null;
    var activeCanvasCleanup = null;

    function setSafeTimeout(fn, ms) {
      var id = setTimeout(function () {
        activeTimers.delete(id);
        fn();
      }, ms);
      activeTimers.add(id);
      return id;
    }

    function setSafeInterval(fn, ms) {
      var id = setInterval(fn, ms);
      activeIntervals.add(id);
      return id;
    }

    function clearTimers() {
      activeTimers.forEach(function (id) {
        clearTimeout(id);
      });
      activeTimers.clear();
      activeIntervals.forEach(function (id) {
        clearInterval(id);
      });
      activeIntervals.clear();
    }

    function pauseTimers() {
      clearTimers();
      storyPlayGen += 1;
      isPlayingStory = false;
      activeStoryLineIdx = -1;
      safeApi.stopAudio();
      var lines = rootEl.querySelectorAll(".story-line.active");
      for (var i = 0; i < lines.length; i++) lines[i].classList.remove("active");
      var playBtn = rootEl.querySelector('[data-action="story-play-all"]');
      if (playBtn) {
        playBtn.innerHTML = ico("play") + "<span>Play All</span>";
      }
    }

    function onVisibilityChange() {
      if (document.hidden) pauseTimers();
    }
    document.addEventListener("visibilitychange", onVisibilityChange);

    function saveMeta() {
      safeApi.storageSet(META_STORAGE_KEY, JSON.stringify(meta));
    }

    function saveRuns() {
      safeApi.storageSet(RUN_STORAGE_KEY, JSON.stringify(runsStore));
    }

    function getRun(lv) {
      var key = String(normalizeLevel(lv != null ? lv : currentLevel));
      return runsStore.byLevel[key] || null;
    }

    function setRun(runObj, lv) {
      var key = String(normalizeLevel(lv != null ? lv : currentLevel));
      runsStore.byLevel[key] = runObj;
      saveRuns();
    }

    function getMaxHpForMeta() {
      return BASE_MAX_HP + (meta.upgrades.maxHp || 0);
    }

    function getRelicCapForMeta() {
      return BASE_RELIC_SLOTS + (meta.upgrades.relicSlots || 0);
    }

    function getRerollsForMeta() {
      return BASE_REROLLS + (meta.upgrades.rerolls || 0);
    }

    function getAscConfig(asc) {
      var idx = Math.max(0, Math.min(5, Number(asc) || 0));
      return ASCENSIONS[idx];
    }

    function getAscensionLockState(lv, asc) {
      var targetLv = normalizeLevel(lv);
      var realm = meta.realms[String(targetLv)] || { clears: 0, bestAsc: -1, a5Cleared: false };
      if (asc <= 0) return { unlocked: true, reason: "" };
      if (asc < 5) {
        if (realm.bestAsc >= asc - 1) return { unlocked: true, reason: "" };
        return { unlocked: false, reason: "Clear A" + (asc - 1) + " first" };
      }
      var prog = getProgressForLevel(targetLv);
      var ratio = prog.total > 0 ? prog.done / prog.total : 0;
      var pct = Math.round(ratio * 100);
      var masteryOk = ratio >= 0.8;
      var prevOk = realm.bestAsc >= 4;
      if (prevOk && masteryOk) return { unlocked: true, reason: "" };
      if (!prevOk && !masteryOk) {
        return { unlocked: false, reason: "Clear A4 & reach 80% HSK " + targetLv + " mastery (" + pct + "%)" };
      }
      if (!masteryOk) {
        return { unlocked: false, reason: "Reach 80% HSK " + targetLv + " mastery (currently " + pct + "%)" };
      }
      return { unlocked: false, reason: "Clear A4 first" };
    }

    function hasRelic(run, id) {
      return !!(run && Array.isArray(run.relics) && run.relics.indexOf(id) !== -1);
    }

    function hasPact(run, id) {
      return !!(run && Array.isArray(run.pacts) && run.pacts.indexOf(id) !== -1);
    }

    function getShardMultiplier(run) {
      var ascCfg = getAscConfig(run.ascension);
      var mult = ascCfg.shardMult || 1.0;
      if (hasPact(run, "blind_hanzi")) mult *= 2;
      return mult;
    }

    function addRunShards(run, baseAmount) {
      var gain = Math.max(1, Math.round((Number(baseAmount) || 0) * getShardMultiplier(run)));
      run.shards += gain;
      run.totalShardsEarned = (run.totalShardsEarned || 0) + gain;
      return gain;
    }

    function recordMissedWord(run, wordObj) {
      if (!run || !wordObj || !wordObj.h) return;
      if (!Array.isArray(run.missedWords)) run.missedWords = [];
      for (var i = 0; i < run.missedWords.length; i++) {
        if (run.missedWords[i].h === wordObj.h) {
          run.missedWords[i].count = (run.missedWords[i].count || 1) + 1;
          return;
        }
      }
      run.missedWords.push({
        h: wordObj.h,
        p: wordObj.p || "",
        m: wordObj.m || "",
        count: 1
      });
    }

    function getNodeById(run, nodeId) {
      if (!run || !run.map || !Array.isArray(run.map.nodes)) return null;
      for (var i = 0; i < run.map.nodes.length; i++) {
        if (run.map.nodes[i].id === nodeId) return run.map.nodes[i];
      }
      return null;
    }

    function getAvailableNodeIds(run) {
      if (!run || !run.map) return [];
      if (!run.currentNodeId) return ["f1_0"];
      var cur = getNodeById(run, run.currentNodeId);
      if (!cur || !cur.cleared) return [];
      return cur.next.slice();
    }

    // ---------- Start / Complete / Abandon Run ----------
    function startNewRun(lv, styleId, ascLevel) {
      pauseTimers();
      var targetLv = normalizeLevel(lv);
      var lock = getAscensionLockState(targetLv, ascLevel);
      var asc = lock.unlocked ? ascLevel : 0;

      var styleObj = RUN_STYLES[0];
      for (var i = 0; i < RUN_STYLES.length; i++) {
        if (RUN_STYLES[i].id === styleId) { styleObj = RUN_STYLES[i]; break; }
      }

      var maxHp = getMaxHpForMeta();
      var seed = (Date.now() ^ ((meta.totalRuns + 1) * 2654435761) ^ (targetLv * 9973)) >>> 0;
      var run = {
        id: "run_" + Date.now() + "_" + targetLv,
        level: targetLv,
        ascension: asc,
        style: styleObj.id,
        seed: seed,
        hp: maxHp,
        maxHp: maxHp,
        shield: 0,
        shards: 0,
        totalShardsEarned: 0,
        bonusDmg: 0,
        relics: [styleObj.starterRelic],
        relicCap: getRelicCapForMeta(),
        rerollsLeft: getRerollsForMeta(),
        pacts: [],
        secondBrushUsed: false,
        lanternFloorUsed: 0,
        lanternFloorNum: 0,
        scoutedWords: Object.create(null),
        seenStories: [],
        missedWords: [],
        stats: {
          enemiesFelled: 0,
          correct: 0,
          attempts: 0,
          maxCombo: 0,
          parries: 0,
          forges: 0,
          finishers: 0
        },
        map: generateRunMap(seed, targetLv),
        currentNodeId: null,
        visitedNodeIds: [],
        floor: 0,
        phase: "map", // "map" | "combat" | "relic_draft" | "story" | "pact" | "shrine" | "shop" | "victory" | "defeat"
        combat: null,
        draft: null,
        story: null,
        pactRoom: null,
        shrine: null,
        shop: null,
        summary: null
      };

      meta.totalRuns += 1;
      saveMeta();
      setRun(run, targetLv);
      safeApi.haptic("ok");
      render();
    }

    function finishNodeAndReturnToMap(run, nextPhaseOverride) {
      if (!run) return;
      var node = getNodeById(run, run.currentNodeId);
      if (node) node.cleared = true;
      run.combat = null;
      run.story = null;
      run.pactRoom = null;
      run.shrine = null;
      run.shop = null;
      run.draft = null;
      run.phase = nextPhaseOverride || "map";
      saveRuns();
      render();
    }

    function triggerDefeat(run, fatalWord) {
      pauseTimers();
      if (!run) return;
      if (fatalWord && fatalWord.h) recordMissedWord(run, fatalWord);

      var banked = Math.floor((run.shards || 0) * 0.5);
      meta.shards += banked;
      saveMeta();

      run.hp = 0;
      run.phase = "defeat";
      run.summary = {
        bankedShards: banked,
        floorReached: Math.max(1, run.floor || 1),
        accuracy: run.stats.attempts > 0 ? Math.round((run.stats.correct / run.stats.attempts) * 100) : 0
      };
      // Clear active slot only when user exits Defeat screen or retries so refresh keeps the Defeat Codex visible!
      saveRuns();
      safeApi.playSfx("hurt");
      safeApi.haptic("err");
      safeApi.refreshBadges();
      render();
    }

    function triggerVictory(run) {
      pauseTimers();
      if (!run) return;
      var bossNode = getNodeById(run, run.currentNodeId);
      if (bossNode) bossNode.cleared = true;

      var clearBonus = addRunShards(run, 30 + run.ascension * 10);
      var banked = run.shards;
      meta.shards += banked;

      var realmKey = String(run.level);
      var r = meta.realms[realmKey] || { clears: 0, bestAsc: -1, a5Cleared: false };
      r.clears += 1;
      var unlockedNewAsc = run.ascension > r.bestAsc;
      if (run.ascension > r.bestAsc) r.bestAsc = run.ascension;
      var earnedCert = false;
      if (run.ascension === 5 && !r.a5Cleared) {
        r.a5Cleared = true;
        earnedCert = true;
      }
      meta.realms[realmKey] = r;
      saveMeta();

      var xpGain = 35 + run.ascension * 10;
      safeApi.earnXp(xpGain, "+" + xpGain + " XP · Realm Cleared!", rootEl, "run_clear_" + run.id);
      safeApi.burstConfetti();
      safeApi.haptic("celebrate");
      safeApi.playSfx("win");

      run.phase = "victory";
      run.combat = null;
      run.summary = {
        bankedShards: banked,
        clearBonus: clearBonus,
        xpGain: xpGain,
        unlockedNewAsc: unlockedNewAsc,
        earnedCert: earnedCert,
        accuracy: run.stats.attempts > 0 ? Math.round((run.stats.correct / run.stats.attempts) * 100) : 0
      };
      saveRuns();
      safeApi.refreshBadges();
      render();
    }

    // ---------- Combat Engine Helpers ----------
    function getToneSinglePool() {
      var bank = getToneBank();
      if (bank && Array.isArray(bank.single) && bank.single.length) return bank.single;
      if (bank && bank.sets && typeof bank.sets === "object") {
        var out = [];
        Object.keys(bank.sets).forEach(function (k) {
          var s = bank.sets[k];
          if (s && Array.isArray(s.tones)) out = out.concat(s.tones);
        });
        if (out.length) return out;
      }
      return [
        { tone: 1, hanzi: "妈", pinyin: "mā", meaning: "mother", hint: "55 · High flat" },
        { tone: 2, hanzi: "麻", pinyin: "má", meaning: "hemp", hint: "35 · Rising" },
        { tone: 3, hanzi: "马", pinyin: "mǎ", meaning: "horse", hint: "214 · Dip & rise" },
        { tone: 4, hanzi: "骂", pinyin: "mà", meaning: "scold", hint: "51 · Sharp drop" },
        { tone: 0, hanzi: "好吗", pinyin: "hǎo·ma", meaning: "okay?", hint: "Neutral · Light", speakText: "好吗？" }
      ];
    }

    function getTonePairPool(lv) {
      var bank = getToneBank();
      if (bank && typeof bank.getPairsForLevel === "function") {
        var p = bank.getPairsForLevel(lv);
        if (Array.isArray(p) && p.length) return p;
      }
      if (bank && Array.isArray(bank.pairs) && bank.pairs.length) {
        var filtered = bank.pairs.filter(function (x) { return Number(x.lv) === lv; });
        return filtered.length >= 8 ? filtered : bank.pairs;
      }
      return [
        { t1: 1, t2: 1, hanzi: "今天", pinyin: "jīntiān", meaning: "today", lv: 1 },
        { t1: 2, t2: 3, hanzi: "苹果", pinyin: "píngguǒ", meaning: "apple", lv: 1 },
        { t1: 3, t2: 3, hanzi: "你好", pinyin: "nǐ hǎo", meaning: "hello (spoken 2+3)", lv: 1 },
        { t1: 4, t2: 4, hanzi: "再见", pinyin: "zàijiàn", meaning: "goodbye", lv: 1 }
      ];
    }

    function getMinimalSoundsPool() {
      var bank = getToneBank();
      if (bank && Array.isArray(bank.sounds) && bank.sounds.length) return bank.sounds;
      return [
        {
          id: "zh-z-j",
          title: "zh / z / j",
          cue: "zh: curl back · z: tip at teeth · j: flat blade",
          items: [
            { sound: "zh", hanzi: "知道", pinyin: "zhīdao", meaning: "to know" },
            { sound: "z", hanzi: "自己", pinyin: "zìjǐ", meaning: "oneself" },
            { sound: "j", hanzi: "记得", pinyin: "jìde", meaning: "to remember" }
          ]
        }
      ];
    }

    function formatPairLabel(t1, t2) {
      var bank = getToneBank();
      if (bank && typeof bank.formatPairLabel === "function") {
        return bank.formatPairLabel(t1, t2);
      }
      if (t1 === 3 && t2 === 3) return "3 + 3 → 2+3";
      if (t2 === 0) return t1 + " + Neutral";
      return t1 + " + " + t2;
    }

    function buildSafePairOptions(target) {
      var bank = getToneBank();
      var opts = null;
      if (bank && typeof bank.buildPairOptions === "function") {
        try { opts = bank.buildPairOptions(target); } catch (_) {}
      }
      var targetKey = target.t1 + "-" + target.t2;
      var forbidKey = targetKey === "3-3" ? "2-3" : (targetKey === "2-3" ? "3-3" : "");

      if (Array.isArray(opts) && opts.length >= 4) {
        var clean = opts.filter(function (o) { return o && o.key !== forbidKey; });
        if (clean.length === 4) return clean;
      }

      var combos = [
        [1, 1], [1, 2], [1, 3], [1, 4], [1, 0],
        [2, 1], [2, 2], [2, 3], [2, 4], [2, 0],
        [3, 1], [3, 2], [3, 3], [3, 4], [3, 0],
        [4, 1], [4, 2], [4, 3], [4, 4], [4, 0]
      ];
      var chosen = [{ key: targetKey, t1: target.t1, t2: target.t2, label: formatPairLabel(target.t1, target.t2) }];
      var seen = Object.create(null);
      seen[targetKey] = true;
      if (forbidKey) seen[forbidKey] = true;

      var shuffled = shuffle(combos);
      for (var i = 0; i < shuffled.length && chosen.length < 4; i++) {
        var k = shuffled[i][0] + "-" + shuffled[i][1];
        if (seen[k]) continue;
        seen[k] = true;
        chosen.push({
          key: k,
          t1: shuffled[i][0],
          t2: shuffled[i][1],
          label: formatPairLabel(shuffled[i][0], shuffled[i][1])
        });
      }
      return shuffle(chosen);
    }

    function pickSealChar(run, preferredWord) {
      if (preferredWord && preferredWord.h) {
        var chars = extractCjkArray(preferredWord.h);
        if (chars.length) return chars[0];
      }
      var frontier = getFrontierPool(run.level);
      var pool = frontier.due.concat(frontier.learning, frontier.mastered, frontier.fresh);
      for (var i = 0; i < pool.length; i++) {
        var w = pool[Math.floor(Math.random() * pool.length)];
        if (w && w.h) {
          var cs = extractCjkArray(w.h);
          if (cs.length) return cs[0];
        }
      }
      var fb = BOSS_SEAL_FALLBACKS[run.level] || BOSS_SEAL_FALLBACKS[1];
      return pickOne(fb) || "好";
    }

    function selectFrontierWord(run, combat, opts) {
      var lv = run.level;
      var requireSentence = !!(opts && opts.requireSentence);
      var avoidHanzi = combat && combat.lastWordHanzi ? combat.lastWordHanzi : "";
      var wordMap = getAllWordsMap();

      // Check returning scouted words scheduled for 2 turns after scouting!
      if (combat && Array.isArray(combat.returnQueue) && combat.returnQueue.length) {
        for (var rq = 0; rq < combat.returnQueue.length; rq++) {
          if (combat.turn >= combat.returnQueue[rq].dueTurn) {
            var entry = combat.returnQueue.splice(rq, 1)[0];
            var found = wordMap[entry.hanzi] || null;
            if (found) {
              if (!requireSentence || (getExample(found) && extractCjkArray(getExample(found).h).length >= 4)) {
                return { word: found, bucket: "scout_return", isDue: true };
              }
              // Put back if this turn specifically requires a sentence and word lacks one
              combat.returnQueue.unshift(entry);
            }
          }
        }
      }

      var pool = getFrontierPool(lv);
      var dueLearning = pool.due.concat(pool.learning);
      var fresh = pool.fresh.slice();
      var mastered = pool.mastered.slice();

      // Add missed words from this run into dueLearning priority
      if (Array.isArray(run.missedWords) && run.missedWords.length) {
        for (var m = 0; m < run.missedWords.length; m++) {
          var mw = wordMap[run.missedWords[m].h];
          if (mw) dueLearning.push(mw);
        }
      }

      function filterCand(list) {
        var filtered = list.filter(function (w) {
          if (!w || !w.h) return false;
          if (list.length > 1 && w.h === avoidHanzi) return false;
          if (requireSentence) {
            var ex = getExample(w);
            if (!ex || extractCjkArray(ex.h).length < 4) return false;
          }
          return true;
        });
        return filtered.length ? filtered : list;
      }

      var dueCands = filterCand(dueLearning);
      var freshCands = filterCand(fresh);
      var mastCands = filterCand(mastered);

      var dueWeight = hasPact(run, "lapse_bounty") ? 0.78 : 0.62;
      var freshCap = hasPact(run, "lapse_bounty") ? 0.90 : 0.86;
      var r = Math.random();

      if (r < dueWeight && dueCands.length) {
        return { word: pickOne(dueCands), bucket: "due", isDue: true };
      }
      if (r < freshCap && freshCands.length) {
        return { word: pickOne(freshCands), bucket: "fresh", isDue: false };
      }
      if (mastCands.length) {
        return { word: pickOne(mastCands), bucket: "mastered", isDue: false };
      }
      if (dueCands.length) return { word: pickOne(dueCands), bucket: "due", isDue: true };
      if (freshCands.length) return { word: pickOne(freshCands), bucket: "fresh", isDue: false };

      var allLv = filterCand(getLevelWords(lv));
      return { word: pickOne(allLv) || getLevelWords(lv)[0], bucket: "fallback", isDue: false };
    }

    function needsTeachBeforeDamage(run, combat, word) {
      if (!word || !word.h) return false;
      if (run.scoutedWords && run.scoutedWords[word.h]) return false;
      var rec = getSrsRecord(word.h);
      if (rec) return false;
      // Avoid scouting twice in a row on a brand-new profile so player engages quickly!
      if (combat && combat.justScouted) return false;
      return true;
    }

    function spawnEnemyForNode(run, node) {
      var lv = run.level;
      var ascCfg = getAscConfig(run.ascension);
      var floorScale = 1 + Math.max(0, node.floor - 1) * 0.08;

      if (node.type === "boss") {
        var b = REALM_META[lv].boss;
        var bossHp = Math.round(b.baseHp * ascCfg.bossHpMult);
        return {
          id: b.id,
          name: b.name,
          hanzi: b.hanzi,
          art: b.art,
          subtitle: b.subtitle,
          isBoss: true,
          isElite: false,
          maxHp: bossHp,
          hp: bossHp,
          armor: b.armor || 0,
          maxArmor: b.armor || 0,
          phase: 1,
          sealActive: false,
          sealChar: null,
          isFinalMandate: false,
          mandateDone: false,
          intent: lv === 1 ? "Tone Swoop" : (lv === 2 ? "Forge Armor" : "Pinyin-Free Seal"),
          icon: "crown",
          forceBlind: lv === 3
        };
      }

      var archKey = "tone_mimic";
      if (node.type === "skirmish") {
        archKey = lv === 1 ? "tone_mimic" : (lv === 2 ? "sandhi_specter" : "char_twin");
      } else if (node.type === "ambush") {
        archKey = Math.random() < 0.5 ? "minimal_shade" : "sandhi_specter";
      } else if (node.type === "elite_forge") {
        archKey = lv === 1 ? "measure_golem" : "syntax_weaver";
      } else if (node.type === "elite") {
        var elites = lv === 1 ? ["measure_golem", "char_twin", "sandhi_specter"] : ["syntax_weaver", "measure_golem", "sandhi_specter"];
        archKey = pickOne(elites);
      } else {
        var pool = lv === 1
          ? ["tone_mimic", "sandhi_specter", "minimal_shade", "char_twin", "measure_golem"]
          : ["sandhi_specter", "minimal_shade", "char_twin", "measure_golem", "syntax_weaver"];
        archKey = pickOne(pool);
      }

      var tpl = ENEMY_ARCHETYPES[archKey] || ENEMY_ARCHETYPES.tone_mimic;
      var isElite = node.type === "elite" || node.type === "elite_forge";
      var hpMult = ascCfg.enemyHpMult * floorScale * (isElite ? 1.28 : 1.0);
      var maxHp = Math.round(tpl.baseHp * hpMult);
      var armor = tpl.armor || 0;
      if (isElite && armor === 0 && node.type === "elite_forge") armor = 2;

      return {
        id: tpl.id,
        name: (isElite ? "Elite " : "") + tpl.name,
        hanzi: tpl.hanzi,
        art: null,
        subtitle: tpl.intentDetail,
        isBoss: false,
        isElite: isElite,
        maxHp: maxHp,
        hp: maxHp,
        armor: armor,
        maxArmor: armor,
        phase: 1,
        sealActive: false,
        sealChar: null,
        isFinalMandate: false,
        mandateDone: false,
        intent: tpl.intent,
        icon: tpl.icon,
        forceBlind: !!tpl.forceBlind,
        moves: tpl.moves.slice()
      };
    }

    function enterNode(run, nodeId) {
      var node = getNodeById(run, nodeId);
      if (!node) return;
      pauseTimers();
      run.currentNodeId = node.id;
      run.floor = node.floor;
      if (run.visitedNodeIds.indexOf(node.id) === -1) run.visitedNodeIds.push(node.id);

      // Reset floor-scoped Pinyin Lantern charges
      if (run.lanternFloorNum !== node.floor) {
        run.lanternFloorNum = node.floor;
        run.lanternFloorUsed = 0;
      }

      safeApi.haptic("tap");

      if (node.type === "story") {
        openStoryRoom(run);
        return;
      }
      if (node.type === "pact") {
        openPactRoom(run);
        return;
      }
      if (node.type === "shrine") {
        openShrineRoom(run);
        return;
      }
      if (node.type === "shop") {
        openShopRoom(run);
        return;
      }

      // Combat / Skirmish / Ambush / Elite / Boss
      var enemy = spawnEnemyForNode(run, node);
      run.phase = "combat";
      run.combat = {
        nodeType: node.type,
        enemy: enemy,
        turn: 0,
        combo: 0,
        missesInRoom: 0,
        contourEchoUsed: false,
        hankoBastionWords: Object.create(null),
        returnQueue: [],
        lastWordHanzi: "",
        justScouted: false,
        prompt: null,
        feedback: null,
        lanternRevealed: false
      };

      generateNextCombatTurn(run);
      saveRuns();
      render();
      autoPlayPromptAudio(run);
    }

    function chooseNextMoveKind(run, combat) {
      var enemy = combat.enemy;
      if (enemy.sealActive) return "boss_seal";

      if (enemy.isBoss) {
        if (run.level === 1) {
          if (enemy.phase === 1) return combat.turn % 2 === 0 ? "tone_pair" : "cloze";
          return combat.turn % 2 === 0 ? "sentence_forge" : "tone_pair";
        }
        if (run.level === 2) {
          if (enemy.phase === 1) return enemy.armor > 0 ? "sentence_forge" : (combat.turn % 2 === 0 ? "sentence_forge" : "cloze");
          return combat.turn % 2 === 0 ? "tone_sandhi" : "sentence_forge";
        }
        // HSK 3 Emperor's Broken Seal
        if (enemy.phase === 1) return enemy.armor > 0 ? "sentence_forge" : "cloze";
        if (enemy.phase === 2) return combat.turn % 2 === 0 ? "tone_minimal" : "cloze";
        return "boss_seal";
      }

      if (combat.nodeType === "ambush") {
        return combat.turn % 3 === 0 ? "tone_minimal" : (combat.turn % 2 === 0 ? "tone_sandhi" : "tone_pair");
      }
      if (combat.nodeType === "elite_forge") {
        return combat.turn % 3 === 2 ? "cloze" : "sentence_forge";
      }

      var moves = enemy.moves || ["tone_pair", "cloze", "sentence_forge"];
      return moves[combat.turn % moves.length];
    }

    function isPromptBlind(run, combat) {
      if (run.ascension >= 2) return true;
      if (run.level >= 2) return true;
      if (hasPact(run, "blind_hanzi")) return true;
      if (combat && combat.enemy && combat.enemy.forceBlind) return true;
      return false;
    }

    function isPromptPinyinHidden(run, combat) {
      if (run.ascension >= 5) return true;
      if (run.level >= 3) return true;
      if (run.ascension >= 2) return true;
      if (hasPact(run, "blind_hanzi")) return true;
      if (combat && combat.enemy && combat.enemy.forceBlind) return true;
      return false;
    }

    function buildToneParryPrompt(run, combat, subtype) {
      var toneMisses = loadToneMisses();
      var lv = run.level;
      var wordMap = getAllWordsMap();

      if (subtype === "tone_minimal") {
        var groups = getMinimalSoundsPool();
        var group = pickOne(groups);
        var items = group && Array.isArray(group.items) ? group.items : [];
        var target = pickOne(items);
        if (target) {
          var choices = items.map(function (it) {
            return {
              key: it.hanzi,
              label: it.sound + " · " + it.hanzi,
              sub: it.meaning,
              hanzi: it.hanzi,
              pinyin: it.pinyin
            };
          });
          // Add 4th distractor from another group if group has 3 items
          if (choices.length < 4 && groups.length > 1) {
            var otherGroup = groups.find(function (g) { return g.id !== group.id; }) || groups[0];
            if (otherGroup && otherGroup.items && otherGroup.items.length) {
              var extra = pickOne(otherGroup.items);
              if (extra && !choices.some(function (c) { return c.key === extra.hanzi; })) {
                choices.push({
                  key: extra.hanzi,
                  label: extra.sound + " · " + extra.hanzi,
                  sub: extra.meaning,
                  hanzi: extra.hanzi,
                  pinyin: extra.pinyin
                });
              }
            }
          }
          return {
            kind: "tone_parry",
            subkind: "minimal",
            moveType: "tone_parry",
            title: "Minimal-Pair Parry",
            promptText: "Listen carefully (" + group.title + ") and pick the matching sound.",
            cue: group.cue || "",
            speakText: target.hanzi,
            answerKey: target.hanzi,
            options: shuffle(choices),
            word: wordMap[target.hanzi] || { h: target.hanzi, p: target.pinyin, m: target.meaning },
            isDue: false,
            isSandhi: false,
            missKey: null,
            shownAt: Date.now()
          };
        }
      }

      if (subtype === "tone_single") {
        var singles = getToneSinglePool();
        var weighted = [];
        for (var s = 0; s < singles.length; s++) {
          var wMult = (toneMisses["s:" + singles[s].tone] || 0) > 0 ? 4 : 1;
          for (var c = 0; c < wMult; c++) weighted.push(singles[s]);
        }
        var tgt = pickOne(weighted) || singles[0];
        var opts = [
          { key: "1", label: "1st · Flat ˉ", tone: 1 },
          { key: "2", label: "2nd · Rising ˊ", tone: 2 },
          { key: "3", label: "3rd · Dipping ˇ", tone: 3 },
          { key: "4", label: "4th · Falling ˋ", tone: 4 }
        ];
        if (tgt.tone === 0) {
          opts[3] = { key: "0", label: "Neutral · Light", tone: 0 };
        }
        return {
          kind: "tone_parry",
          subkind: "single",
          moveType: "tone_parry",
          title: "Tone Ear Parry",
          promptText: "Identify the Mandarin tone you hear.",
          speakText: tgt.speakText || tgt.hanzi,
          answerKey: String(tgt.tone),
          options: opts,
          toneInfo: tgt,
          word: wordMap[tgt.hanzi] || { h: tgt.hanzi, p: tgt.pinyin, m: tgt.meaning },
          isDue: false,
          isSandhi: false,
          missKey: "s:" + tgt.tone,
          shownAt: Date.now()
        };
      }

      // Tone pair or Sandhi pair
      var pairs = getTonePairPool(lv);
      if (subtype === "tone_sandhi") {
        var sandhiList = pairs.filter(function (p) {
          return (p.t1 === 3 && p.t2 === 3) || !!p.sandhiYi || (p.hanzi && (p.hanzi.indexOf("不") === 0 || p.hanzi.indexOf("一") === 0));
        });
        if (sandhiList.length >= 3) pairs = sandhiList;
      }

      var weightedPairs = [];
      for (var i = 0; i < pairs.length; i++) {
        var pItem = pairs[i];
        var pk = "p:" + pItem.t1 + "-" + pItem.t2;
        var mult = (toneMisses[pk] || 0) > 0 ? 4 : 1;
        for (var j = 0; j < mult; j++) weightedPairs.push(pItem);
      }
      var targetPair = pickOne(weightedPairs) || pairs[0];
      var pairOptions = buildSafePairOptions(targetPair).map(function (o) {
        return {
          key: o.key,
          label: o.label,
          t1: o.t1,
          t2: o.t2
        };
      });
      var isSandhi = (targetPair.t1 === 3 && targetPair.t2 === 3) || !!targetPair.sandhiYi || (targetPair.hanzi && targetPair.hanzi.charAt(0) === "不");
      var sandhiNote = targetPair.t1 === 3 && targetPair.t2 === 3
        ? "Sandhi Shift: 3+3 spoken as 2+3"
        : (targetPair.sandhiYi ? "一 Tone Shift: 1 → " + targetPair.sandhiYi : (isSandhi ? "不 Tone Sandhi Active" : ""));

      return {
        kind: "tone_parry",
        subkind: subtype === "tone_sandhi" ? "sandhi" : "pair",
        moveType: "tone_parry",
        title: subtype === "tone_sandhi" ? "Sandhi Ear Parry" : "Tone Pair Parry",
        promptText: "Listen and parry with the matching 2-syllable tone pattern.",
        speakText: targetPair.hanzi,
        answerKey: targetPair.t1 + "-" + targetPair.t2,
        options: pairOptions,
        pairInfo: targetPair,
        word: wordMap[targetPair.hanzi] || { h: targetPair.hanzi, p: targetPair.pinyin, m: targetPair.meaning },
        isDue: !!(getSrsRecord(targetPair.hanzi) && getSrsRecord(targetPair.hanzi).due <= Date.now()),
        isSandhi: isSandhi,
        sandhiNote: sandhiNote,
        missKey: "p:" + targetPair.t1 + "-" + targetPair.t2,
        shownAt: Date.now()
      };
    }

    function buildSentenceForgePrompt(run, combat) {
      var pick = selectFrontierWord(run, combat, { requireSentence: true });
      var word = pick.word;

      // Teach-before-damage check!
      if (needsTeachBeforeDamage(run, combat, word)) {
        return {
          kind: "scout",
          word: word,
          example: getExample(word),
          pendingMove: "sentence_forge"
        };
      }

      var ex = getExample(word);
      var wordMap = getAllWordsMap();
      if (!ex || !ex.h || extractCjkArray(ex.h).length < 4) {
        var fb = pickOne(FALLBACK_SENTENCES[run.level] || FALLBACK_SENTENCES[1]);
        ex = { h: fb.h, p: fb.p, m: fb.m };
        word = wordMap[fb.word] || { h: fb.word, p: "", m: fb.m };
      }

      var chunks = segmentSentenceChunks(ex.h, wordMap);
      var targetClean = chunks.join("");
      var tiles = shuffle(chunks);
      if (tiles.length > 1 && tiles.join("") === targetClean) {
        var tmp = tiles[0];
        tiles[0] = tiles[1];
        tiles[1] = tmp;
      }

      return {
        kind: "sentence_forge",
        moveType: "sentence_forge",
        title: "Sentence Forge Strike",
        promptText: "Assemble the Mandarin sentence in natural order.",
        meaningCue: ex.m || "",
        example: ex,
        word: word,
        isDue: pick.isDue,
        targetClean: targetClean,
        chunks: chunks,
        tiles: tiles,
        placed: [],
        grammarTip: getGrammarTip(word.h) || (function () {
          // Check if any chunk has a grammar tip
          for (var c = 0; c < chunks.length; c++) {
            var gt = getGrammarTip(chunks[c]);
            if (gt) return chunks[c] + ": " + gt;
          }
          return "";
        })(),
        shownAt: Date.now()
      };
    }

    function buildClozeOrMeaningPrompt(run, combat, forceMeaning) {
      var pick = selectFrontierWord(run, combat, { requireSentence: false });
      var word = pick.word;

      if (needsTeachBeforeDamage(run, combat, word)) {
        return {
          kind: "scout",
          word: word,
          example: getExample(word),
          pendingMove: forceMeaning ? "meaning" : "cloze"
        };
      }

      var ex = getExample(word);
      var lvWords = getLevelWords(run.level);
      var distractors = shuffle(lvWords.filter(function (x) {
        return x && x.h && x.h !== word.h && x.m !== word.m;
      })).slice(0, 3);

      var canCloze = !forceMeaning && ex && ex.h && ex.h.indexOf(word.h) !== -1 && ex.h.length > word.h.length + 1;
      var blind = isPromptBlind(run, combat);
      var hidePinyin = isPromptPinyinHidden(run, combat);

      if (canCloze) {
        var blanked = ex.h.split(word.h).join("_____");
        var opts = shuffle([word].concat(distractors)).map(function (item) {
          return {
            key: item.h,
            hanzi: item.h,
            pinyin: item.p || "",
            meaning: item.m || ""
          };
        });
        return {
          kind: "cloze",
          subkind: "cloze",
          moveType: "cloze",
          title: "Context Cloze Strike",
          promptText: "Choose the missing word to complete the sentence.",
          sentence: blanked,
          meaningCue: ex.m || "",
          example: ex,
          word: word,
          isDue: pick.isDue,
          answerKey: word.h,
          options: opts,
          blind: blind,
          hidePinyin: hidePinyin,
          grammarTip: getGrammarTip(word.h),
          shownAt: Date.now()
        };
      }

      // Meaning Strike
      var meaningOpts = shuffle([word].concat(distractors)).map(function (item) {
        return {
          key: item.h,
          label: item.m,
          hanzi: item.h,
          pinyin: item.p || ""
        };
      });
      return {
        kind: "cloze",
        subkind: "meaning",
        moveType: "cloze",
        title: "Meaning Strike",
        promptText: "Select the accurate meaning for this word.",
        word: word,
        example: ex,
        isDue: pick.isDue,
        answerKey: word.h,
        options: meaningOpts,
        blind: blind,
        hidePinyin: hidePinyin,
        grammarTip: getGrammarTip(word.h),
        shownAt: Date.now()
      };
    }

    function generateNextCombatTurn(run) {
      var combat = run.combat;
      if (!combat) return;
      combat.feedback = null;
      combat.lanternRevealed = false;

      var moveKind = chooseNextMoveKind(run, combat);
      var prompt;

      if (moveKind === "boss_seal") {
        var sealChar = combat.enemy.sealChar || pickSealChar(run);
        combat.enemy.sealChar = sealChar;
        var wMap = getAllWordsMap();
        var sealWord = wMap[sealChar] || { h: sealChar, p: "", m: "Boss Seal Character" };
        prompt = {
          kind: "boss_seal",
          moveType: "brush_finisher",
          title: combat.enemy.isFinalMandate ? "Final Mandate Seal" : "Boss Calligraphy Seal",
          promptText: "Trace 「" + sealChar + "」 cleanly on the Ink Canvas (>=60% to break, >=78% for 2.5x CRIT).",
          sealChar: sealChar,
          word: sealWord,
          isDue: false,
          shownAt: Date.now()
        };
      } else if (moveKind === "tone_single" || moveKind === "tone_pair" || moveKind === "tone_sandhi" || moveKind === "tone_minimal") {
        prompt = buildToneParryPrompt(run, combat, moveKind);
      } else if (moveKind === "sentence_forge") {
        prompt = buildSentenceForgePrompt(run, combat);
      } else {
        prompt = buildClozeOrMeaningPrompt(run, combat, moveKind === "meaning");
      }

      combat.prompt = prompt;
      if (prompt.kind !== "scout" && prompt.word && prompt.word.h) {
        combat.lastWordHanzi = prompt.word.h;
      }
      combat.justScouted = prompt.kind === "scout";
    }

    function startParryBarTimer(run) {
      if (!run || run.phase !== "combat" || !run.combat || !run.combat.prompt || run.combat.feedback) return;
      var p = run.combat.prompt;
      if (p.kind !== "tone_parry") return;
      var ascCfg = getAscConfig(run.ascension);
      var limit = hasPact(run, "fast_ear") ? Math.min(ascCfg.parryMs, 1900) : ascCfg.parryMs;
      var startAt = p.shownAt || Date.now();
      var timerId = setSafeInterval(function () {
        var fill = rootEl.querySelector(".run-timer-fill");
        if (!fill || getRun() !== run || run.phase !== "combat" || !run.combat || run.combat.feedback) {
          clearInterval(timerId);
          activeIntervals.delete(timerId);
          return;
        }
        var rem = Math.max(0, 1 - (Date.now() - startAt) / limit);
        fill.style.width = Math.round(rem * 100) + "%";
        fill.classList.toggle("low", rem < 0.35);
        if (rem <= 0) {
          clearInterval(timerId);
          activeIntervals.delete(timerId);
        }
      }, 90);
    }

    function autoPlayPromptAudio(run) {
      if (!run || run.phase !== "combat" || !run.combat || !run.combat.prompt) return;
      var p = run.combat.prompt;
      if (p.kind === "tone_parry" && p.speakText) {
        p.shownAt = Date.now();
        startParryBarTimer(run);
        setSafeTimeout(function () {
          if (getRun() === run && run.phase === "combat") {
            safeApi.speak(p.speakText);
          }
        }, 180);
      } else if (p.kind === "scout" && p.word && p.word.h) {
        setSafeTimeout(function () {
          if (getRun() === run && run.phase === "combat") {
            safeApi.speak(p.word.h);
          }
        }, 160);
      }
    }

    function checkHankoForWord(hanzi) {
      if (!hanzi) return false;
      if (safeApi.hanko.has(hanzi)) return true;
      var chars = extractCjkArray(hanzi);
      for (var i = 0; i < chars.length; i++) {
        if (safeApi.hanko.has(chars[i])) return true;
      }
      return false;
    }

    function applyCombatHit(run, calc, word, extraNote, outcome) {
      var combat = run.combat;
      var enemy = combat.enemy;

      run.stats.attempts += 1;
      run.stats.correct += 1;
      combat.combo += 1;
      if (combat.combo > run.stats.maxCombo) run.stats.maxCombo = combat.combo;

      if (word && word.h) {
        recordCombatResult(word.h, outcome || (calc.isCrit ? "easy" : "good"));
      }

      // Relic triggers on hit
      var bonusNotes = [];
      if (extraNote) bonusNotes.push(extraNote);

      if (hasRelic(run, "hanko_bastion") && word && word.h && !combat.hankoBastionWords[word.h] && checkHankoForWord(word.h)) {
        combat.hankoBastionWords[word.h] = true;
        if (run.shield < 3) {
          run.shield += 1;
          bonusNotes.push("Hanko Bastion +1 Shield");
        }
      }

      if (hasRelic(run, "combo_drain") && combat.combo > 0 && combat.combo % 5 === 0 && run.hp < run.maxHp) {
        run.hp = Math.min(run.maxHp, run.hp + 1);
        bonusNotes.push("Combo Drain +1 HP");
      }

      if (hasPact(run, "lapse_bounty") && combat.prompt && combat.prompt.isDue) {
        var lb = addRunShards(run, 3);
        bonusNotes.push("Bounty +" + lb + " Shards");
      }

      if (calc.armorBroken && enemy.armor > 0) {
        enemy.armor = 0;
        bonusNotes.push("Armor Shattered!");
      } else if (calc.armorChipped && enemy.armor > 0) {
        enemy.armor = Math.max(0, enemy.armor - 1);
      }

      var prevHp = enemy.hp;
      enemy.hp = Math.max(0, enemy.hp - calc.damage);

      // Boss phase transition checks!
      var phaseBanner = "";
      if (enemy.isBoss) {
        var hpRatio = enemy.hp / Math.max(1, enemy.maxHp);
        if (run.level === 1 && enemy.phase === 1 && hpRatio <= 0.5 && enemy.hp > 0) {
          enemy.phase = 2;
          enemy.sealActive = true;
          enemy.sealChar = pickSealChar(run, word);
          enemy.intent = "Cloud Seal";
          phaseBanner = "Phase 2 · Four-Tones Crane raises a Cloud Seal!";
          safeApi.haptic("boss_slam");
          safeApi.playSfx("boss_slam");
        } else if (run.level === 2 && enemy.phase === 1 && hpRatio <= 0.5 && enemy.hp > 0) {
          enemy.phase = 2;
          enemy.armor = 2;
          enemy.sealActive = true;
          enemy.sealChar = pickSealChar(run, word);
          enemy.intent = "Sandhi Gale";
          phaseBanner = "Phase 2 · Twin-Bridge Serpent unleashes Sandhi Gale!";
          safeApi.haptic("boss_slam");
          safeApi.playSfx("boss_slam");
        } else if (run.level === 3) {
          if (enemy.phase === 1 && hpRatio <= 0.6 && enemy.hp > 0) {
            enemy.phase = 2;
            enemy.intent = "Inkstorm";
            phaseBanner = "Phase 2 · Inkstorm begins!";
            safeApi.haptic("boss_slam");
            safeApi.playSfx("boss_slam");
          }
          if (enemy.phase <= 2 && !enemy.mandateDone && (hpRatio <= 0.3 || (prevHp > 0 && enemy.hp === 0))) {
            // Clamp at 1 HP once so the Emperor's Final Mandate Brush Finisher always shines!
            if (enemy.hp === 0) enemy.hp = 1;
            enemy.phase = 3;
            enemy.sealActive = true;
            enemy.isFinalMandate = true;
            enemy.sealChar = pickSealChar(run, word);
            enemy.intent = "Final Mandate";
            phaseBanner = "Phase 3 · Final Mandate! Trace 「" + enemy.sealChar + "」 to shatter the Seal!";
            safeApi.haptic("boss_slam");
            safeApi.playSfx("boss_slam");
          }
        }
      }

      if (calc.isCrit) {
        safeApi.haptic(combat.prompt && combat.prompt.kind === "tone_parry" ? "parry" : "crit");
        safeApi.playSfx(combat.prompt && combat.prompt.kind === "tone_parry" ? "parry" : "crit");
      } else {
        safeApi.haptic("ok");
        safeApi.playSfx("hit");
      }

      lastCombatFloatText = {
        text: "-" + calc.damage + (calc.tags.length ? " " + calc.tags[0] + "!" : ""),
        variant: calc.isCrit ? (combat.prompt && combat.prompt.kind === "tone_parry" ? "parry" : "crit") : ""
      };

      if (enemy.hp <= 0) {
        run.stats.enemiesFelled += 1;
        if (enemy.isBoss) {
          triggerVictory(run);
          return;
        }
        // Combat victory rewards -> Relic Draft
        var baseShardReward = combat.nodeType === "elite" || combat.nodeType === "elite_forge" ? 32 : (combat.nodeType === "skirmish" ? 16 : 20);
        var earnedShards = addRunShards(run, baseShardReward);
        var cleanBonus = 0;
        if (combat.missesInRoom === 0 && hasRelic(run, "clean_room")) {
          cleanBonus = addRunShards(run, 12);
        }
        var xpWin = combat.nodeType === "elite" || combat.nodeType === "elite_forge" ? 18 : 12;
        safeApi.earnXp(xpWin, "+" + xpWin + " XP", rootEl, "run_room_" + run.id + "_" + run.currentNodeId);
        openRelicDraft(run, {
          defeatedName: enemy.name,
          shardsEarned: earnedShards,
          cleanBonus: cleanBonus
        });
        return;
      }

      combat.feedback = {
        type: "hit",
        damage: calc.damage,
        tags: calc.tags,
        bonusNotes: bonusNotes,
        phaseBanner: phaseBanner,
        word: word,
        example: combat.prompt ? combat.prompt.example : null,
        answerSummary: buildAnswerRevealSummary(combat.prompt)
      };

      saveRuns();
      render();
      triggerArenaHitAnim(calc.isCrit ? "is-crit" : "is-hit");
    }

    function applyCombatMiss(run, word, customMsg) {
      var combat = run.combat;
      var prompt = combat.prompt;

      // Contour Echo relic: first Listening miss per room auto-replays at 0.8x for free retry!
      if (prompt && prompt.kind === "tone_parry" && hasRelic(run, "contour_echo") && !combat.contourEchoUsed) {
        combat.contourEchoUsed = true;
        safeApi.haptic("tick");
        safeApi.showToast("Contour Echo! Replaying at 0.8x for a free retry.");
        safeApi.speak(prompt.speakText, { rate: 0.8 });
        prompt.echoRetryActive = true;
        saveRuns();
        render();
        return;
      }

      run.stats.attempts += 1;
      combat.combo = 0;
      combat.missesInRoom += 1;

      if (word && word.h) {
        recordCombatResult(word.h, "miss");
        recordMissedWord(run, word);
      }

      var shieldAbsorbed = false;
      if (run.shield > 0) {
        run.shield -= 1;
        shieldAbsorbed = true;
        safeApi.haptic("tick");
      } else {
        run.hp = Math.max(0, run.hp - 1);
        safeApi.haptic("err");
        safeApi.playSfx("hurt");
      }

      // Check fatal blow & Second Brush Revive
      if (run.hp <= 0) {
        if (hasRelic(run, "second_brush") && !run.secondBrushUsed && run.ascension < 5) {
          run.secondBrushUsed = true;
          saveRuns();
          openSecondBrushSheet(run, word);
          return;
        }
        triggerDefeat(run, word);
        return;
      }

      lastCombatFloatText = {
        text: shieldAbsorbed ? "SHIELD BLOCKED" : "-1 HP",
        variant: shieldAbsorbed ? "block" : "hurt"
      };

      combat.feedback = {
        type: "miss",
        shieldAbsorbed: shieldAbsorbed,
        customMsg: customMsg || "",
        word: word,
        example: prompt ? prompt.example : null,
        answerSummary: buildAnswerRevealSummary(prompt),
        intel: word && word.h ? getIntel(word.h) : null,
        grammarTip: word && word.h ? getGrammarTip(word.h) : "",
        sandhiTip: word && word.h ? getSandhiTip(word.h, word.p || "") : ""
      };

      saveRuns();
      render();
      if (!shieldAbsorbed) triggerArenaHitAnim("is-hurt");
    }

    function buildAnswerRevealSummary(prompt) {
      if (!prompt) return "";
      if (prompt.kind === "tone_parry") {
        if (prompt.subkind === "single" && prompt.toneInfo) {
          return prompt.toneInfo.hanzi + " (" + prompt.toneInfo.pinyin + ") — " + prompt.toneInfo.meaning + " · Tone " + (prompt.toneInfo.tone === 0 ? "Neutral" : prompt.toneInfo.tone);
        }
        if (prompt.pairInfo) {
          return prompt.pairInfo.hanzi + " (" + prompt.pairInfo.pinyin + ") — " + prompt.pairInfo.meaning + " · " + formatPairLabel(prompt.pairInfo.t1, prompt.pairInfo.t2);
        }
        if (prompt.word) {
          return prompt.word.h + " (" + prompt.word.p + ") — " + prompt.word.m;
        }
      }
      if (prompt.kind === "sentence_forge" && prompt.example) {
        return prompt.example.h + (prompt.example.p ? " (" + prompt.example.p + ")" : "") + (prompt.example.m ? " — " + prompt.example.m : "");
      }
      if (prompt.word) {
        return prompt.word.h + (prompt.word.p ? " (" + prompt.word.p + ")" : "") + (prompt.word.m ? " — " + prompt.word.m : "");
      }
      return "";
    }

    function triggerArenaHitAnim(cls) {
      var card = rootEl.querySelector(".arena-card");
      if (!card) return;
      card.classList.remove("is-hit", "is-crit", "is-hurt");
      void card.offsetWidth;
      card.classList.add(cls);
      setSafeTimeout(function () {
        card.classList.remove(cls);
      }, 215);
    }

    // ---------- Canvas Brush Finisher & Second Brush Sheet ----------
    function openBrushCanvasSheet(run, opts) {
      var targetChar = opts.targetChar || pickSealChar(run);
      var isBoss = !!(run.combat && run.combat.enemy && run.combat.enemy.isBoss);
      var noGuide = hasPact(run, "no_guide") || (isBoss && run.ascension >= 3);
      var ghostActive = hasRelic(run, "first_stroke_ghost") && noGuide;
      var wMap = getAllWordsMap();
      var wordInfo = wMap[targetChar] || { h: targetChar, p: "", m: "" };
      var handled = false;

      var html =
        '<div class="run-canvas-sheet">' +
          '<div class="row" style="margin-bottom:8px">' +
            '<div>' +
              '<span class="tag gold">' + esc(opts.badge || "Brush Finisher") + '</span>' +
              '<h3 style="margin:6px 0 2px">' + esc(opts.title || ("Trace 「" + targetChar + "」")) + '</h3>' +
              '<div class="small muted">' + esc(opts.subtitle || ">=78% (优) = 2.5x CRIT · 60-77% = 1.6x Strike") + '</div>' +
            '</div>' +
            '<button type="button" class="btn btn-soft btn-icon" id="runSheetCloseBtn" aria-label="Close">' + ico("x") + '</button>' +
          '</div>' +
          (ghostActive ? '<div class="intel-hook" style="margin-bottom:8px">' + ico("brush") + ' <span>First-Stroke Ghost active: begin top-left / horizontal-first (+8% stability).</span></div>' : '') +
          '<div id="runCompactCanvasHost"></div>' +
        '</div>';

      safeApi.openSheet(
        html,
        function (sheetBody) {
          var closeBtn = sheetBody.querySelector("#runSheetCloseBtn");
          if (closeBtn) {
            closeBtn.addEventListener("click", function () {
              safeApi.closeSheet();
            });
          }
          var host = sheetBody.querySelector("#runCompactCanvasHost");
          if (host && typeof window.initCanvasModule === "function") {
            activeCanvasCleanup = window.initCanvasModule(host, api, {
              compact: true,
              level: run.level,
              initialWord: { hanzi: targetChar, pinyin: wordInfo.p || "", meaning: wordInfo.m || "" },
              initialGuide: !noGuide,
              firstStrokeHint: ghostActive,
              onChecked: function (res) {
                if (handled) return;
                handled = true;
                var rawScore = Number(res && res.score) || 0;
                var finalScore = ghostActive ? Math.min(100, rawScore + 8) : rawScore;
                if (finalScore >= 78 && safeApi.hanko && typeof safeApi.hanko.mark === "function") {
                  safeApi.hanko.mark(targetChar);
                }
                setSafeTimeout(function () {
                  safeApi.closeSheet();
                  if (typeof opts.onResult === "function") {
                    opts.onResult({
                      score: finalScore,
                      rawScore: rawScore,
                      passed: finalScore >= 60,
                      hankoEarned: finalScore >= 78,
                      hanzi: targetChar
                    });
                  }
                }, 420);
              }
            });
          } else if (host) {
            // Safe fallback if canvas.js is unavailable in unit tests
            host.innerHTML =
              '<div class="tile" style="text-align:center;padding:20px">' +
                '<div class="hanzi" style="font-size:56px">' + esc(targetChar) + '</div>' +
                '<div class="small muted" style="margin:8px 0">Ink Canvas unavailable in this environment.</div>' +
                '<button type="button" class="btn btn-primary" id="runFallbackTraceBtn">Complete Brush Seal</button>' +
              '</div>';
            var fbBtn = host.querySelector("#runFallbackTraceBtn");
            if (fbBtn) {
              fbBtn.addEventListener("click", function () {
                if (handled) return;
                handled = true;
                safeApi.closeSheet();
                if (typeof opts.onResult === "function") {
                  opts.onResult({ score: 82, rawScore: 82, passed: true, hankoEarned: true, hanzi: targetChar });
                }
              });
            }
          }
        },
        function () {
          if (activeCanvasCleanup && typeof activeCanvasCleanup.destroy === "function") {
            try { activeCanvasCleanup.destroy(); } catch (_) {}
          }
          activeCanvasCleanup = null;
          if (!handled && typeof opts.onCancel === "function") {
            opts.onCancel();
          }
        }
      );
    }

    function openSecondBrushSheet(run, fatalWord) {
      var targetChar = pickSealChar(run, fatalWord);
      openBrushCanvasSheet(run, {
        badge: "SECOND BRUSH REVIVE",
        title: "Trace 「" + targetChar + "」 to Survive!",
        subtitle: "Score >=60% on the fatal character to revive at 1 HP.",
        targetChar: targetChar,
        onResult: function (res) {
          if (res.score >= 60) {
            run.hp = 1;
            safeApi.haptic("celebrate");
            safeApi.showToast("Second Brush! Revived at 1 HP (" + res.score + "%)");
            if (run.combat) {
              run.combat.feedback = {
                type: "hit",
                damage: 0,
                tags: ["REVIVED"],
                bonusNotes: ["Second Brush saved you at 1 HP!"],
                word: fatalWord,
                answerSummary: "Traced 「" + targetChar + "」 (" + res.score + "%)"
              };
            }
            saveRuns();
            render();
          } else {
            triggerDefeat(run, fatalWord);
          }
        },
        onCancel: function () {
          triggerDefeat(run, fatalWord);
        }
      });
    }

    function launchBrushFinisher(run, isBossSeal) {
      var combat = run.combat;
      if (!combat) return;
      var targetChar = (isBossSeal && combat.enemy.sealChar)
        ? combat.enemy.sealChar
        : pickSealChar(run, combat.prompt ? combat.prompt.word : null);
      var wMap = getAllWordsMap();
      var word = wMap[targetChar] || (combat.prompt ? combat.prompt.word : { h: targetChar, p: "", m: "" });

      openBrushCanvasSheet(run, {
        badge: isBossSeal ? (combat.enemy.isFinalMandate ? "FINAL MANDATE" : "BOSS SEAL WARD") : "BRUSH FINISHER",
        title: "Write 「" + targetChar + "」",
        subtitle: ">=78% (优) = 2.5x CRIT" + (hasRelic(run, "ink_shield") ? " + 1 Shield" : "") + " · 60-77% = 1.6x",
        targetChar: targetChar,
        onResult: function (res) {
          run.stats.finishers += 1;
          var calc = calcCombatDamage({
            moveType: "brush_finisher",
            relics: run.relics,
            pacts: run.pacts,
            combo: combat.combo,
            bonusDmg: run.bonusDmg,
            isDue: combat.prompt ? combat.prompt.isDue : false,
            isBoss: combat.enemy.isBoss,
            enemyArmor: combat.enemy.armor,
            canvasScore: res.score
          });

          if (res.score >= 60) {
            var extra = "Brush Score " + res.score + "%";
            if (res.score >= 78 && hasRelic(run, "ink_shield") && run.shield < 3) {
              run.shield += 1;
              extra += " · Ink Shield +1";
            }
            if (isBossSeal) {
              combat.enemy.sealActive = false;
              if (combat.enemy.isFinalMandate) {
                combat.enemy.mandateDone = true;
                // Final Mandate clear ensures decisive victory!
                calc.damage = Math.max(calc.damage, combat.enemy.hp);
              }
            }
            // Regular voluntary finisher spends combo surge cleanly
            if (!isBossSeal) combat.combo = 0;
            applyCombatHit(run, calc, word, extra, res.score >= 78 ? "easy" : "good");
          } else {
            // <60%: 0.5x graze; if mandatory Boss Seal, seal holds and player takes a hit!
            combat.enemy.hp = Math.max(1, combat.enemy.hp - calc.damage);
            if (isBossSeal) {
              applyCombatMiss(run, word, "Brush Score " + res.score + "% — grazed for " + calc.damage + " DMG, but the Seal held!");
            } else {
              combat.combo = 0;
              combat.feedback = {
                type: "hit",
                damage: calc.damage,
                tags: ["GRAZE"],
                bonusNotes: ["Brush Score " + res.score + "% — needed 60%+ for full strike."],
                word: word,
                answerSummary: "「" + targetChar + "」"
              };
              saveRuns();
              render();
            }
          }
        }
      });
    }

    // ---------- Relic Draft ----------
    function rollRelicChoices(run, excludeIds) {
      var excluded = Object.create(null);
      (run.relics || []).forEach(function (id) { excluded[id] = true; });
      (excludeIds || []).forEach(function (id) { excluded[id] = true; });
      var pool = DRAFTABLE_RELIC_IDS.filter(function (id) { return !excluded[id] && RELICS[id]; });
      if (pool.length < 3) {
        pool = DRAFTABLE_RELIC_IDS.filter(function (id) { return run.relics.indexOf(id) === -1 && RELICS[id]; });
      }
      return shuffle(pool).slice(0, 3);
    }

    function openRelicDraft(run, rewardInfo) {
      var node = getNodeById(run, run.currentNodeId);
      if (node) node.cleared = true;
      run.combat = null;
      run.phase = "relic_draft";
      run.draft = {
        options: rollRelicChoices(run, []),
        rewardInfo: rewardInfo || {},
        swapCandidate: null
      };
      saveRuns();
      render();
    }

    function equipRelic(run, relicId, swapIndex) {
      if (!RELICS[relicId]) return;
      if (run.relics.indexOf(relicId) !== -1) return;
      if (typeof swapIndex === "number" && swapIndex >= 0 && swapIndex < run.relics.length) {
        run.relics[swapIndex] = relicId;
      } else if (run.relics.length < run.relicCap) {
        run.relics.push(relicId);
      } else {
        return;
      }
      safeApi.haptic("ok");
      safeApi.showToast("Relic acquired: " + RELICS[relicId].name);
    }

    // ---------- Story / Dialogue Room ----------
    function openStoryRoom(run, specificStoryId, isArchiveReplay) {
      var stories = getStoriesBank();
      var chosen = null;

      if (specificStoryId) {
        for (var i = 0; i < stories.length; i++) {
          if (stories[i].id === specificStoryId) { chosen = stories[i]; break; }
        }
      }

      if (!chosen) {
        var lvStories = stories.filter(function (s) { return Number(s.level) === run.level; });
        var unseen = lvStories.filter(function (s) {
          return meta.storiesDone.indexOf(s.id) === -1 && (run.seenStories || []).indexOf(s.id) === -1;
        });
        var notInRun = lvStories.filter(function (s) { return (run.seenStories || []).indexOf(s.id) === -1; });
        chosen = pickOne(unseen) || pickOne(notInRun) || pickOne(lvStories) || pickOne(stories);
      }

      if (!chosen) {
        finishNodeAndReturnToMap(run);
        return;
      }

      if (!isArchiveReplay) {
        if (!Array.isArray(run.seenStories)) run.seenStories = [];
        if (run.seenStories.indexOf(chosen.id) === -1) run.seenStories.push(chosen.id);
        run.phase = "story";
        run.story = {
          storyId: chosen.id,
          data: chosen,
          showPinyin: run.level === 1,
          showEnglish: false,
          pickedIdx: null,
          outcomeText: "",
          rewardNote: ""
        };
        saveRuns();
        render();
      }
    }

    function playAllStoryLines(lines, containerEl) {
      if (!Array.isArray(lines) || !lines.length) return;
      if (isPlayingStory) {
        pauseTimers();
        return;
      }
      pauseTimers();
      isPlayingStory = true;
      var myGen = ++storyPlayGen;
      var btn = containerEl.querySelector('[data-action="story-play-all"]');
      if (btn) btn.innerHTML = ico("stop") + "<span>Stop</span>";

      function step(idx) {
        if (myGen !== storyPlayGen || !isPlayingStory) return;
        var allEls = containerEl.querySelectorAll(".story-line");
        for (var i = 0; i < allEls.length; i++) {
          allEls[i].classList.toggle("active", i === idx);
        }
        if (idx >= lines.length) {
          isPlayingStory = false;
          activeStoryLineIdx = -1;
          if (btn) btn.innerHTML = ico("play") + "<span>Play All</span>";
          return;
        }
        activeStoryLineIdx = idx;
        var text = lines[idx].h || "";
        safeApi.speak(text);
        var rate = Math.max(0.65, safeApi.getRate());
        var cjkLen = Math.max(2, extractCjkArray(text).length);
        var durMs = Math.max(1550, Math.round((cjkLen * 320 + 700) / rate));
        setSafeTimeout(function () {
          step(idx + 1);
        }, durMs);
      }

      step(0);
    }

    // ---------- Pact Shrine Room ----------
    function openPactRoom(run) {
      var available = PACTS.filter(function (p) { return !hasPact(run, p.id); });
      if (!available.length) {
        openShrineRoom(run);
        return;
      }
      run.phase = "pact";
      run.pactRoom = {
        offers: shuffle(available).slice(0, 3),
        resolved: false,
        resultNote: ""
      };
      saveRuns();
      render();
    }

    function acceptPact(run, pactId) {
      if (!run || !run.pactRoom || run.pactRoom.resolved) return;
      if (run.pacts.indexOf(pactId) === -1) run.pacts.push(pactId);
      var note = "";
      if (pactId === "blind_hanzi") {
        note = "Blind Ink Pact sealed — all Ink Shards doubled (2x) for this run.";
      } else if (pactId === "fast_ear") {
        var bonusChoices = rollRelicChoices(run, []);
        if (bonusChoices.length && run.relics.length < run.relicCap) {
          equipRelic(run, bonusChoices[0]);
          note = "Swift Ear Pact sealed — gained Relic: " + RELICS[bonusChoices[0]].name + "!";
        } else {
          var sGain = addRunShards(run, 24);
          note = "Swift Ear Pact sealed — Relic slots full, gained +" + sGain + " Shards!";
        }
      } else if (pactId === "no_guide") {
        run.maxHp += 1;
        run.hp = Math.min(run.maxHp, run.hp + 1);
        note = "Unguided Brush Pact sealed — +1 Max HP (healed +1) & 2x Canvas DMG!";
      } else if (pactId === "lapse_bounty") {
        note = "Weak-Word Bounty sealed — +3 Shards for every due/weak word defeated!";
      }
      run.pactRoom.resolved = true;
      run.pactRoom.resultNote = note;
      safeApi.haptic("ok");
      saveRuns();
      render();
    }

    // ---------- Study Shrine Room ----------
    function openShrineRoom(run) {
      var pool = getFrontierPool(run.level);
      var wordMap = getAllWordsMap();
      var candidates = [];
      (run.missedWords || []).forEach(function (mw) {
        if (wordMap[mw.h]) candidates.push(wordMap[mw.h]);
      });
      candidates = candidates.concat(pool.due, pool.learning, pool.fresh, pool.mastered);
      var seen = Object.create(null);
      var sharpenList = [];
      for (var i = 0; i < candidates.length && sharpenList.length < 3; i++) {
        var w = candidates[i];
        if (!w || !w.h || seen[w.h]) continue;
        seen[w.h] = true;
        sharpenList.push({ h: w.h, p: w.p || "", m: w.m || "" });
      }

      run.phase = "shrine";
      run.shrine = {
        mode: "choose", // "choose" | "sharpen" | "done"
        words: sharpenList,
        idx: 0,
        hits: 0,
        options: [],
        answered: null,
        resultNote: ""
      };
      saveRuns();
      render();
    }

    function prepareShrineQuestion(run) {
      var sh = run.shrine;
      if (!sh || sh.idx >= sh.words.length) return;
      var target = sh.words[sh.idx];
      var lvWords = getLevelWords(run.level);
      var dist = shuffle(lvWords.filter(function (w) { return w && w.h !== target.h && w.m !== target.m; })).slice(0, 3);
      sh.options = shuffle([target].concat(dist)).map(function (w) {
        return { key: w.h, label: w.m, hanzi: w.h, pinyin: w.p || "" };
      });
      sh.answered = null;
      safeApi.speak(target.h);
    }

    // ---------- Ink Peddler (Shop) Room ----------
    function openShopRoom(run) {
      var relicIds = rollRelicChoices(run, []).slice(0, 2);
      var items = [];
      if (relicIds[0]) {
        items.push({ id: "relic_0", kind: "relic", relicId: relicIds[0], name: RELICS[relicIds[0]].name, desc: RELICS[relicIds[0]].desc, cost: 28, bought: false, icon: RELICS[relicIds[0]].icon });
      }
      if (relicIds[1]) {
        items.push({ id: "relic_1", kind: "relic", relicId: relicIds[1], name: RELICS[relicIds[1]].name, desc: RELICS[relicIds[1]].desc, cost: 34, bought: false, icon: RELICS[relicIds[1]].icon });
      }
      items.push({ id: "shield", kind: "shield", name: "Ink Shield (+1)", desc: "Absorb the next damage hit cleanly.", cost: 14, bought: false, icon: "shield" });
      items.push({ id: "heal", kind: "heal", name: "Warm Tea (+2 HP)", desc: "Restore up to 2 Cinnabar Seals.", cost: 16, bought: false, icon: "heart" });
      items.push({ id: "reroll", kind: "reroll", name: "Draft Reroll (+1)", desc: "Gain +1 Relic Draft Reroll.", cost: 12, bought: false, icon: "refresh" });

      run.phase = "shop";
      run.shop = { items: items };
      saveRuns();
      render();
    }

    // ---------- Story Archive Bottom Sheet ----------
    function openStoryArchiveSheet() {
      var stories = getStoriesBank();
      var doneSet = Object.create(null);
      meta.storiesDone.forEach(function (id) { doneSet[id] = true; });
      var unlockedCount = stories.filter(function (s) { return !!doneSet[s.id]; }).length;

      function renderArchiveList() {
        var rows = stories.map(function (st) {
          var isUnlocked = !!doneSet[st.id];
          return (
            '<div class="tile ' + (isUnlocked ? 'story-archive-item' : 'story-archive-item is-locked') + '" style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px">' +
              '<div style="min-width:0">' +
                '<div class="row" style="justify-content:flex-start;gap:6px;margin-bottom:3px">' +
                  '<span class="tag">HSK ' + esc(st.level) + '</span>' +
                  '<strong style="font-size:14px">' + esc(st.title) + '</strong>' +
                '</div>' +
                '<div class="small muted">' + (isUnlocked ? (esc(st.npc) + " · " + esc(st.setting)) : ("Encounter in HSK " + st.level + " Dialogue room to unlock")) + '</div>' +
              '</div>' +
              (isUnlocked
                ? '<button type="button" class="btn btn-soft" data-archive-story="' + esc(st.id) + '">' + ico("play") + '<span>Read</span></button>'
                : '<span class="muted" aria-hidden="true">' + ico("lock") + '</span>') +
            '</div>'
          );
        }).join("");

        return (
          '<div class="run-archive-sheet">' +
            '<div class="row" style="margin-bottom:12px">' +
              '<div>' +
                '<span class="tag gold">Story Archive</span>' +
                '<h3 style="margin:4px 0 2px">HSK 1–3 Branching Dialogues</h3>' +
                '<div class="small muted">' + unlockedCount + ' / ' + stories.length + ' unlocked · Tap any word inside to study</div>' +
              '</div>' +
              '<button type="button" class="btn btn-soft btn-icon" data-archive-close aria-label="Close">' + ico("x") + '</button>' +
            '</div>' +
            '<div style="display:flex;flex-direction:column;gap:8px;max-height:62vh;overflow-y:auto">' + rows + '</div>' +
          '</div>'
        );
      }

      function renderArchiveReader(story, showPy, showEn) {
        var wordMap = getAllWordsMap();
        var linesHtml = (story.lines || []).map(function (ln, idx) {
          var toks = tokenizeChinese(ln.h, wordMap).map(function (tk) {
            if (!tk.isWord) return esc(tk.text);
            return '<span class="story-tok" role="button" tabindex="0" data-word="' + esc(tk.word) + '">' + esc(tk.text) + '</span>';
          }).join("");
          return (
            '<div class="story-line" data-line-idx="' + idx + '">' +
              '<div class="row" style="align-items:flex-start;gap:8px">' +
                '<div style="flex:1;min-width:0">' +
                  '<div class="story-speaker">' + esc(ln.speaker || "") + '</div>' +
                  '<div class="story-zh">' + toks + '</div>' +
                  (showPy && ln.p ? '<div class="story-py">' + esc(ln.p) + '</div>' : '') +
                  (showEn && ln.m ? '<div class="story-en">' + esc(ln.m) + '</div>' : '') +
                '</div>' +
                '<button type="button" class="btn btn-soft btn-icon" data-archive-speak="' + idx + '" aria-label="Play line">' + ico("speaker") + '</button>' +
              '</div>' +
            '</div>'
          );
        }).join("");

        return (
          '<div class="run-archive-reader">' +
            '<div class="row" style="margin-bottom:10px">' +
              '<button type="button" class="btn btn-soft" data-archive-back>Back</button>' +
              '<span class="tag">HSK ' + esc(story.level) + ' · ' + esc(story.npc) + '</span>' +
              '<button type="button" class="btn btn-soft btn-icon" data-archive-close aria-label="Close">' + ico("x") + '</button>' +
            '</div>' +
            '<h3 style="margin:0 0 8px">' + esc(story.title) + '</h3>' +
            '<div class="gap" style="margin-bottom:10px;flex-wrap:wrap">' +
              '<button type="button" class="btn btn-primary" data-action="story-play-all">' + ico("play") + '<span>Play All</span></button>' +
              '<button type="button" class="btn ' + (showPy ? 'btn-sky' : 'btn-soft') + '" data-archive-toggle="py">Pinyin: ' + (showPy ? 'ON' : 'OFF') + '</button>' +
              '<button type="button" class="btn ' + (showEn ? 'btn-sky' : 'btn-soft') + '" data-archive-toggle="en">English: ' + (showEn ? 'ON' : 'OFF') + '</button>' +
            '</div>' +
            '<div class="story-lines" style="display:flex;flex-direction:column;gap:8px;max-height:56vh;overflow-y:auto">' + linesHtml + '</div>' +
          '</div>'
        );
      }

      var activeStory = null;
      var arcPy = false;
      var arcEn = false;

      safeApi.openSheet(
        renderArchiveList(),
        function (sheetBody) {
          function bindArchiveEvents() {
            sheetBody.onclick = function (e) {
              var closeBtn = e.target.closest("[data-archive-close]");
              if (closeBtn) { pauseTimers(); safeApi.closeSheet(); return; }

              var backBtn = e.target.closest("[data-archive-back]");
              if (backBtn) {
                pauseTimers();
                activeStory = null;
                sheetBody.innerHTML = renderArchiveList();
                return;
              }

              var openBtn = e.target.closest("[data-archive-story]");
              if (openBtn) {
                var sid = openBtn.getAttribute("data-archive-story");
                activeStory = stories.find(function (s) { return s.id === sid; }) || null;
                if (activeStory) {
                  arcPy = Number(activeStory.level) === 1;
                  arcEn = false;
                  sheetBody.innerHTML = renderArchiveReader(activeStory, arcPy, arcEn);
                }
                return;
              }

              var togBtn = e.target.closest("[data-archive-toggle]");
              if (togBtn && activeStory) {
                pauseTimers();
                var which = togBtn.getAttribute("data-archive-toggle");
                if (which === "py") arcPy = !arcPy;
                if (which === "en") arcEn = !arcEn;
                sheetBody.innerHTML = renderArchiveReader(activeStory, arcPy, arcEn);
                return;
              }

              var playAllBtn = e.target.closest('[data-action="story-play-all"]');
              if (playAllBtn && activeStory) {
                playAllStoryLines(activeStory.lines || [], sheetBody);
                return;
              }

              var spkBtn = e.target.closest("[data-archive-speak]");
              if (spkBtn && activeStory) {
                var li = Number(spkBtn.getAttribute("data-archive-speak"));
                var line = activeStory.lines && activeStory.lines[li];
                if (line && line.h) {
                  safeApi.haptic("tap");
                  safeApi.speak(line.h);
                }
                return;
              }

              var tok = e.target.closest(".story-tok");
              if (tok) {
                var w = tok.getAttribute("data-word");
                if (w) {
                  safeApi.haptic("tap");
                  safeApi.speak(w);
                  var b = getBridge();
                  if (b && typeof b.openWordSheet === "function") b.openWordSheet(w);
                }
              }
            };
          }
          bindArchiveEvents();
        },
        function () {
          pauseTimers();
        }
      );
    }

    // ---------- HTML Renderers ----------
    function renderMiniToneSvg(t1, t2) {
      function segPath(tone, x0, x1) {
        var w = x1 - x0;
        var p = function (r) { return (x0 + w * r).toFixed(1); };
        if (tone === 1) return "M " + x0 + " 12 L " + x1 + " 12";
        if (tone === 2) return "M " + x0 + " 34 Q " + p(0.5) + " 28 " + x1 + " 12";
        if (tone === 3) return "M " + x0 + " 32 C " + p(0.3) + " 44 " + p(0.55) + " 46 " + x1 + " 20";
        if (tone === 4) return "M " + x0 + " 12 Q " + p(0.48) + " 24 " + x1 + " 42";
        return "M " + p(0.28) + " 28 Q " + p(0.5) + " 26 " + p(0.72) + " 29";
      }
      var colorOf = function (t) { return "var(--tone" + (t >= 0 && t <= 4 ? t : 0) + ")"; };
      var paths = "";
      if (typeof t2 === "number") {
        var spoken1 = (t1 === 3 && t2 === 3) ? 2 : t1;
        paths =
          '<path d="' + segPath(spoken1, 10, 52) + '" fill="none" stroke="' + colorOf(spoken1) + '" stroke-width="3.6" stroke-linecap="round"></path>' +
          '<path d="' + segPath(t2, 68, 110) + '" fill="none" stroke="' + colorOf(t2) + '" stroke-width="3.6" stroke-linecap="round"></path>';
      } else {
        paths = '<path d="' + segPath(t1, 18, 102) + '" fill="none" stroke="' + colorOf(t1) + '" stroke-width="3.8" stroke-linecap="round"></path>';
      }
      return (
        '<svg viewBox="0 0 120 52" style="width:120px;height:42px;display:block;margin:6px auto 0" aria-hidden="true">' +
          '<line x1="8" y1="12" x2="112" y2="12" stroke="var(--border-hi)" stroke-dasharray="3 4" stroke-width="1"></line>' +
          '<line x1="8" y1="28" x2="112" y2="28" stroke="var(--border-hi)" stroke-dasharray="3 4" stroke-width="1"></line>' +
          '<line x1="8" y1="42" x2="112" y2="42" stroke="var(--border-hi)" stroke-dasharray="3 4" stroke-width="1"></line>' +
          paths +
        '</svg>'
      );
    }

    function renderIntelHook(label, text) {
      if (!text) return "";
      return (
        '<div class="intel-hook">' +
          '<div class="intel-hook-head">' + ico("eye") + '<span>' + esc(label || "Radical Hook") + '</span></div>' +
          '<p>' + esc(text) + '</p>' +
        '</div>'
      );
    }

    function renderHud(run) {
      var pips = "";
      for (var i = 0; i < run.maxHp; i++) {
        var alive = i < run.hp;
        pips += '<span class="seal-pip' + (alive ? '' : ' lost') + '" aria-hidden="true">' + (alive ? '印' : '·') + '</span>';
      }
      if (run.shield > 0) {
        for (var s = 0; s < run.shield; s++) {
          pips += '<span class="seal-pip shield" title="Ink Shield" aria-hidden="true">盾</span>';
        }
      }

      var relicChips = (run.relics || []).map(function (id) {
        var r = RELICS[id];
        if (!r) return "";
        return '<button type="button" class="relic-chip" data-action="inspect-relic" data-relic="' + esc(id) + '" title="' + esc(r.desc) + '">' + ico(r.icon) + '<span>' + esc(r.name) + '</span></button>';
      }).join("");

      var pactChips = (run.pacts || []).map(function (pid) {
        var p = PACTS.find(function (x) { return x.id === pid; });
        if (!p) return "";
        return '<button type="button" class="relic-chip active" data-action="inspect-pact" data-pact="' + esc(pid) + '" title="' + esc(p.cost + " · " + p.reward) + '">' + ico(p.icon) + '<span>' + esc(p.name) + '</span></button>';
      }).join("");

      return (
        '<div class="run-hud">' +
          '<div class="run-hud-left">' +
            '<div class="run-hud-seals" aria-label="HP ' + run.hp + ' of ' + run.maxHp + (run.shield ? ', Shield ' + run.shield : '') + '">' + pips + '</div>' +
            '<span class="run-hud-stat">F' + Math.max(1, run.floor || 1) + '/' + TOTAL_FLOORS + ' · A' + run.ascension + '</span>' +
            '<span class="run-hud-stat shards" title="Run Ink Shards">' + ico("gem") + '<span>' + run.shards + '</span></span>' +
          '</div>' +
          '<div class="run-hud-right">' +
            '<div class="run-hud-relics">' +
              relicChips +
              pactChips +
              '<span class="small muted">' + run.relics.length + '/' + run.relicCap + '</span>' +
            '</div>' +
            '<button type="button" class="btn btn-soft btn-icon" data-action="abandon-confirm" title="Abandon Run" aria-label="Abandon Run" style="width:32px;height:32px;border-radius:10px">' + ico("flag") + '</button>' +
          '</div>' +
        '</div>'
      );
    }

    function renderLobby() {
      var realm = REALM_META[currentLevel];
      var rStat = meta.realms[String(currentLevel)] || { clears: 0, bestAsc: -1, a5Cleared: false };
      var prog = getProgressForLevel(currentLevel);
      var masteryPct = prog.total > 0 ? Math.round((prog.done / prog.total) * 100) : 0;

      var selectedAsc = lobbyUi.selectedAscByLevel[currentLevel] || 0;
      if (!getAscensionLockState(currentLevel, selectedAsc).unlocked) {
        selectedAsc = 0;
        lobbyUi.selectedAscByLevel[currentLevel] = 0;
      }
      var ascCfg = getAscConfig(selectedAsc);

      var stylesHtml = RUN_STYLES.map(function (st) {
        var starter = RELICS[st.starterRelic];
        var isSel = lobbyUi.selectedStyle === st.id;
        return (
          '<button type="button" class="style-card' + (isSel ? ' selected active' : '') + '" data-action="pick-style" data-style="' + esc(st.id) + '" aria-pressed="' + (isSel ? 'true' : 'false') + '">' +
            '<div class="style-card-title">' + ico(st.icon) + '<span>' + esc(st.name) + '</span></div>' +
            '<div class="style-card-desc">' + esc(st.tagline) + '</div>' +
            '<div class="small" style="color:var(--primary);font-weight:800;margin-top:2px">' + esc(starter.name) + ': ' + esc(starter.desc) + '</div>' +
          '</button>'
        );
      }).join("");

      var ascPillsHtml = ASCENSIONS.map(function (a) {
        var lock = getAscensionLockState(currentLevel, a.level);
        var isSel = selectedAsc === a.level;
        return (
          '<button type="button" class="asc-pill' + (isSel ? ' active' : '') + (!lock.unlocked ? ' locked' : '') + '" ' +
            'data-action="pick-asc" data-asc="' + a.level + '" aria-pressed="' + (isSel ? 'true' : 'false') + '" ' +
            'title="' + esc(lock.unlocked ? (a.name + ": " + a.desc) : lock.reason) + '">' +
            (!lock.unlocked ? ico("lock") + ' ' : '') +
            '<span>' + esc(a.code) + '</span>' +
          '</button>'
        );
      }).join("");

      var upgradesHtml = META_UPGRADES.map(function (up) {
        var curLv = meta.upgrades[up.id] || 0;
        var maxed = curLv >= up.max;
        var nextCost = maxed ? 0 : up.costs[curLv];
        var canBuy = !maxed && meta.shards >= nextCost;
        return (
          '<div class="shrine-card">' +
            '<div class="shrine-info">' +
              '<div class="shrine-name">' + esc(up.name) + ' <span class="tag" style="margin-left:4px">' + curLv + '/' + up.max + '</span></div>' +
              '<div class="shrine-desc">' + esc(up.desc) + '</div>' +
            '</div>' +
            (maxed
              ? '<span class="tag gold">Maxed</span>'
              : '<button type="button" class="btn ' + (canBuy ? 'btn-primary' : 'btn-soft') + '" data-action="buy-upgrade" data-upgrade="' + esc(up.id) + '"' + (canBuy ? '' : ' disabled') + '>' + ico("gem") + '<span>' + nextCost + '</span></button>') +
          '</div>'
        );
      }).join("");

      var stories = getStoriesBank();
      var doneCount = stories.filter(function (s) { return meta.storiesDone.indexOf(s.id) !== -1; }).length;

      return (
        '<div class="run-lobby">' +
          '<section class="run-lobby-hero">' +
            '<div class="row" style="align-items:flex-start;gap:12px">' +
              '<div style="flex:1;min-width:0">' +
                '<div class="row" style="justify-content:flex-start;gap:8px;flex-wrap:wrap">' +
                  '<span class="tag">Realm ' + currentLevel + '</span>' +
                  (rStat.a5Cleared ? '<span class="tag gold">' + ico("seal") + ' Certified Seal</span>' : '') +
                '</div>' +
                '<h2 style="margin:6px 0 2px">' + esc(realm.name) + '</h2>' +
                '<div class="small muted">' + esc(realm.subtitle) + '</div>' +
              '</div>' +
              '<span class="run-hud-stat shards">' + ico("gem") + '<span>' + meta.shards + ' Shards</span></span>' +
            '</div>' +
            '<div class="gap" style="margin-top:12px;flex-wrap:wrap">' +
              '<span class="run-hud-stat">Mastery ' + masteryPct + '% (' + prog.done + '/' + prog.total + ')</span>' +
              '<span class="run-hud-stat">Best Asc: ' + (rStat.bestAsc >= 0 ? 'A' + rStat.bestAsc : '—') + '</span>' +
              '<span class="run-hud-stat">Clears: ' + rStat.clears + '</span>' +
            '</div>' +
          '</section>' +

          '<section class="run-lobby-card">' +
            '<h3 style="margin:0 0 10px">Starting Run Style</h3>' +
            '<div class="style-grid">' + stylesHtml + '</div>' +

            '<div style="margin-top:16px">' +
              '<div class="row" style="margin-bottom:8px">' +
                '<h3 style="margin:0">Ascension</h3>' +
                '<span class="small muted">' + esc(ascCfg.code + " · " + ascCfg.name) + '</span>' +
              '</div>' +
              '<div class="asc-row">' + ascPillsHtml + '</div>' +
              '<div class="small muted" style="margin-top:6px">' + esc(ascCfg.desc) + '</div>' +
            '</div>' +

            '<div class="row" style="margin-top:16px;gap:10px;flex-wrap:wrap">' +
              '<button type="button" class="btn btn-primary" style="flex:1;min-width:170px;padding:12px 16px" data-action="start-run">' +
                ico("sword") +
                '<span>Start Run (' + esc(ascCfg.code) + ')</span>' +
              '</button>' +
              '<button type="button" class="btn btn-soft" data-action="open-archive">' +
                ico("scroll") +
                '<span>Story Archive (' + doneCount + '/' + stories.length + ')</span>' +
              '</button>' +
            '</div>' +
          '</section>' +

          '<section class="run-panel">' +
            '<div class="row">' +
              '<span class="row" style="gap:8px;justify-content:flex-start">' + ico("shrine") + '<strong>Ink Shrine · Meta Upgrades</strong></span>' +
              '<button type="button" class="btn btn-soft" data-action="toggle-shrine" aria-expanded="' + (lobbyUi.shrineOpen ? 'true' : 'false') + '">' +
                (lobbyUi.shrineOpen ? 'Hide' : 'Open') +
              '</button>' +
            '</div>' +
            (lobbyUi.shrineOpen
              ? '<div class="shrine-grid" style="margin-top:12px">' + upgradesHtml + '</div>'
              : '') +
          '</section>' +
        '</div>'
      );
    }

    function renderMapView(run) {
      var availIds = getAvailableNodeIds(run);
      var availSet = Object.create(null);
      availIds.forEach(function (id) { availSet[id] = true; });
      var visitedSet = Object.create(null);
      (run.visitedNodeIds || []).forEach(function (id) { visitedSet[id] = true; });

      var nodeLookup = Object.create(null);
      run.map.nodes.forEach(function (n) { nodeLookup[n.id] = n; });

      var edgesSvg = run.map.edges.map(function (ed) {
        var a = nodeLookup[ed.from];
        var b = nodeLookup[ed.to];
        if (!a || !b) return "";
        var midY = ((a.y + b.y) * 0.5).toFixed(1);
        var d = "M " + a.x + " " + a.y + " C " + a.x + " " + midY + ", " + b.x + " " + midY + ", " + b.x + " " + b.y;
        var isTaken = visitedSet[ed.from] && visitedSet[ed.to];
        var isOpen = ed.from === run.currentNodeId && availSet[ed.to];
        var cls = "map-edge" + (isTaken ? " visited" : (isOpen ? " active" : ""));
        return '<path class="' + cls + '" d="' + d + '" fill="none" vector-effect="non-scaling-stroke"></path>';
      }).join("");

      var nodesHtml = run.map.nodes.map(function (n) {
        var isAvail = !!availSet[n.id];
        var isCur = run.currentNodeId === n.id;
        var isCleared = !!n.cleared;
        var cls = "map-node" +
          (n.type === "boss" ? " boss" : "") +
          (isCleared ? " visited" : "") +
          (isAvail ? " available" : "") +
          (isCur ? " current" : "");
        return (
          '<div style="position:absolute;left:' + n.x + '%;top:' + n.y + '%;transform:translate(-50%,-50%);z-index:2">' +
            '<button type="button" class="' + cls + '" ' +
              'data-action="enter-node" data-node="' + esc(n.id) + '" ' +
              (isAvail ? '' : 'disabled') + '>' +
              '<span>' + (isCleared ? ico("check") : ico(n.icon)) + '</span>' +
              '<span>' + esc(n.title) + '</span>' +
              '<span style="font-size:9.5px;opacity:0.78">' + esc(n.sub) + '</span>' +
            '</button>' +
          '</div>'
        );
      }).join("");

      return (
        renderHud(run) +
        '<section class="run-map">' +
          '<div class="row" style="position:relative;z-index:2;padding:0 4px">' +
            '<div>' +
              '<h3 style="margin:0">' + esc(REALM_META[run.level].name) + ' · Map</h3>' +
              '<div class="small muted">Choose your next room along the glowing path.</div>' +
            '</div>' +
            '<span class="tag">Floor ' + Math.min(TOTAL_FLOORS, (run.floor || 0) + 1) + '/' + TOTAL_FLOORS + '</span>' +
          '</div>' +
          '<div style="position:relative;width:100%;height:480px">' +
            '<svg class="map-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
              edgesSvg +
            '</svg>' +
            nodesHtml +
          '</div>' +
        '</section>'
      );
    }

    function renderCombatView(run) {
      var combat = run.combat;
      var enemy = combat.enemy;
      var prompt = combat.prompt;
      var hpPct = Math.max(0, Math.min(100, Math.round((enemy.hp / Math.max(1, enemy.maxHp)) * 100)));
      var finisherThreshold = hasRelic(run, "ink_shield") ? 2 : 3;
      var canVoluntaryFinisher = !combat.feedback && prompt && prompt.kind !== "scout" && prompt.kind !== "boss_seal" && combat.combo >= finisherThreshold;

      var armorPipsHtml = "";
      if (enemy.maxArmor > 0) {
        var pipsArr = [];
        for (var a = 0; a < enemy.maxArmor; a++) {
          var broken = a >= enemy.armor;
          pipsArr.push('<span class="armor-pip' + (broken ? ' broken' : '') + '" title="' + (broken ? 'Armor Shattered' : 'Armor — break with Sentence Forge') + '">甲</span>');
        }
        armorPipsHtml = '<div class="enemy-armor-row">' + pipsArr.join("") + '<span class="small muted">' + (enemy.armor > 0 ? (enemy.armor + ' Armor') : 'Armor Broken') + '</span></div>';
      }

      var artHtml = enemy.art
        ? '<div class="boss-art-frame"><img src="' + esc(enemy.art) + '" alt="' + esc(enemy.name) + '" onerror="this.style.display=\'none\'" /></div>'
        : '<div class="boss-art-frame"><span style="font-size:26px;font-weight:900;color:var(--primary)">' + esc(enemy.hanzi) + '</span></div>';

      var floatHtml = "";
      if (lastCombatFloatText) {
        var fCls = "dmg-float" + (lastCombatFloatText.variant ? " " + lastCombatFloatText.variant : "");
        floatHtml = '<div class="' + fCls + '">' + esc(lastCombatFloatText.text) + '</div>';
        lastCombatFloatText = null;
      }

      var intentVariant = enemy.armor > 0 ? " armor" : (enemy.sealActive ? " special" : "");

      var bodyHtml = "";
      if (combat.feedback) {
        bodyHtml = renderCombatFeedback(run, combat);
      } else if (prompt.kind === "scout") {
        bodyHtml = renderScoutPrompt(prompt);
      } else if (prompt.kind === "boss_seal") {
        bodyHtml = renderBossSealPrompt(run, prompt);
      } else if (prompt.kind === "tone_parry") {
        bodyHtml = renderToneParryPrompt(run, combat, prompt);
      } else if (prompt.kind === "sentence_forge") {
        bodyHtml = renderSentenceForgePrompt(run, combat, prompt);
      } else {
        bodyHtml = renderClozePrompt(run, combat, prompt);
      }

      return (
        renderHud(run) +
        '<section class="arena-card">' +
          floatHtml +
          '<div class="enemy-stage' + (enemy.isBoss ? ' is-boss' : '') + '">' +
            artHtml +
            '<div class="enemy-info">' +
              '<div class="enemy-head-row">' +
                '<div>' +
                  '<div class="enemy-name">' + esc(enemy.name) + (enemy.isBoss ? (' · P' + enemy.phase) : '') + '</div>' +
                  '<div class="small muted">' + esc(enemy.subtitle || '') + '</div>' +
                '</div>' +
                '<div class="gap">' +
                  '<span class="intent-badge' + intentVariant + '">' + ico(enemy.icon) + '<span>' + esc(enemy.intent) + '</span></span>' +
                  '<span class="combo-pill" title="Hit Combo">' + ico("flame") + '<span>' + combat.combo + '</span></span>' +
                '</div>' +
              '</div>' +
              '<div class="enemy-hp-bar"><div class="enemy-hp-fill" style="width:' + hpPct + '%"></div></div>' +
              '<div class="row small muted">' +
                (armorPipsHtml || '<span>' + esc(enemy.hanzi) + '</span>') +
                '<strong>' + enemy.hp + ' / ' + enemy.maxHp + ' HP</strong>' +
              '</div>' +
            '</div>' +
          '</div>' +

          (canVoluntaryFinisher
            ? '<button type="button" class="btn btn-primary" style="width:100%" data-action="brush-finisher">' +
                ico("brush") + '<span>Brush Finisher Ready (2.5x CRIT)</span>' +
              '</button>'
            : '') +

          bodyHtml +
        '</section>'
      );
    }

    function renderScoutPrompt(prompt) {
      var w = prompt.word;
      var col = colorizePair(w.h, w.p || "", false);
      var intel = getIntel(w.h);
      var ex = prompt.example;
      return (
        '<div class="run-prompt-box">' +
          '<div class="row" style="margin-bottom:8px">' +
            '<span class="tag gold">NEW · SCOUT</span>' +
            '<button type="button" class="btn btn-soft btn-icon" data-action="speak-text" data-text="' + esc(w.h) + '" aria-label="Replay audio">' + ico("speaker") + '</button>' +
          '</div>' +
          '<div class="hanzi" style="font-size:48px;line-height:1.15">' + col.hanziHtml + '</div>' +
          '<div class="pinyin" style="font-size:17px;margin-top:4px">' + col.pinyinHtml + '</div>' +
          '<div style="font-size:16px;font-weight:800;margin-top:4px">' + esc(w.m || "") + '</div>' +
          (intel && intel.summary ? renderIntelHook("Radical Memory Hook", intel.summary) : '') +
          (ex && ex.h
            ? '<div class="tile" style="margin-top:10px;padding:10px 12px;text-align:left">' +
                '<div style="font-weight:800">' + esc(ex.h) + '</div>' +
                '<div class="small muted">' + esc(ex.p || "") + ' · ' + esc(ex.m || "") + '</div>' +
              '</div>'
            : '') +
          '<div class="small muted" style="margin:10px 0">Zero damage on first sight — returns in 2 turns for active recall!</div>' +
          '<button type="button" class="btn btn-primary" style="width:100%" data-action="scout-engage">' +
            ico("check") + '<span>Got It — Engage!</span>' +
          '</button>' +
        '</div>'
      );
    }

    function renderBossSealPrompt(run, prompt) {
      var noGuide = hasPact(run, "no_guide") || run.ascension >= 3;
      return (
        '<div class="run-prompt-box">' +
          '<span class="tag gold">' + esc(prompt.title) + '</span>' +
          '<div class="hanzi" style="font-size:62px;line-height:1.15;margin:10px 0">' + esc(prompt.sealChar) + '</div>' +
          '<div class="small muted" style="margin-bottom:12px">' + esc(prompt.promptText) + (noGuide ? ' (Unguided!)' : '') + '</div>' +
          '<button type="button" class="btn btn-primary" style="width:100%" data-action="boss-seal-draw">' +
            ico("brush") + '<span>Break Seal Ward — Draw 「' + esc(prompt.sealChar) + '」</span>' +
          '</button>' +
        '</div>'
      );
    }

    function renderToneParryPrompt(run, combat, prompt) {
      var ascCfg = getAscConfig(run.ascension);
      var parrySec = ((hasPact(run, "fast_ear") ? Math.min(ascCfg.parryMs, 1900) : ascCfg.parryMs) / 1000).toFixed(1);
      var optsHtml = (prompt.options || []).map(function (opt) {
        return (
          '<button type="button" class="opt" data-action="answer-parry" data-key="' + esc(opt.key) + '">' +
            '<strong>' + esc(opt.label) + '</strong>' +
            (opt.sub ? '<span class="small muted"> · ' + esc(opt.sub) + '</span>' : '') +
          '</button>'
        );
      }).join("");

      return (
        '<div>' +
          '<div class="row" style="margin-bottom:6px">' +
            '<span class="tag">' + esc(prompt.title) + '</span>' +
            '<span class="small muted">Parry &lt;' + parrySec + 's (+25% DMG)</span>' +
          '</div>' +
          '<div class="run-timer-bar" style="margin-bottom:10px"><div class="run-timer-fill" style="width:100%"></div></div>' +
          (prompt.isSandhi && hasRelic(run, "sandhi_compass") && prompt.sandhiNote
            ? renderIntelHook("Sandhi Compass", prompt.sandhiNote + " (+2 Shards on parry)")
            : '') +
          (prompt.echoRetryActive
            ? '<div class="intel-hook">' +
                '<div class="intel-hook-head">' + ico("wave") + '<span>Contour Echo · 0.8x Free Retry</span></div>' +
                '<p>Listen closely to the pitch contour and parry again.</p>' +
                (hasRelic(run, "tone_echo") && prompt.pairInfo ? renderMiniToneSvg(prompt.pairInfo.t1, prompt.pairInfo.t2) : (hasRelic(run, "tone_echo") && prompt.toneInfo ? renderMiniToneSvg(prompt.toneInfo.tone) : '')) +
              '</div>'
            : '') +
          '<div class="run-prompt-box" style="margin:8px 0 10px">' +
            '<button type="button" class="btn btn-sky" data-action="speak-text" data-text="' + esc(prompt.speakText) + '">' +
              ico("speaker") + '<span>Replay Audio</span>' +
            '</button>' +
            '<div class="small muted" style="margin-top:8px">' + esc(prompt.promptText) + '</div>' +
            (prompt.cue ? '<div class="small muted" style="margin-top:2px">' + esc(prompt.cue) + '</div>' : '') +
          '</div>' +
          '<div class="opts">' + optsHtml + '</div>' +
        '</div>'
      );
    }

    function renderSentenceForgePrompt(run, combat, prompt) {
      var placed = prompt.placed || [];
      var usedSet = Object.create(null);
      placed.forEach(function (idx) { usedSet[idx] = true; });

      var slotsHtml = !placed.length
        ? '<span class="small muted">Tap Chinese tiles below to assemble the sentence...</span>'
        : placed.map(function (tileIdx, slotPos) {
            return '<button type="button" class="forge-tile placed" data-action="forge-remove" data-pos="' + slotPos + '">' + esc(prompt.tiles[tileIdx]) + '</button>';
          }).join("");

      var trayHtml = (prompt.tiles || []).map(function (txt, idx) {
        var used = !!usedSet[idx];
        return '<button type="button" class="forge-tile' + (used ? ' used' : '') + '" data-action="forge-add" data-idx="' + idx + '"' + (used ? ' disabled' : '') + '>' + esc(txt) + '</button>';
      }).join("");

      var ready = placed.length === (prompt.tiles || []).length;
      var intel = hasRelic(run, "radical_scout") && prompt.word ? getIntel(prompt.word.h) : null;

      return (
        '<div class="forge-tray">' +
          '<div class="row">' +
            '<span class="tag gold">' + esc(prompt.title) + '</span>' +
            (combat.enemy.armor > 0 ? '<span class="small muted">Shatters Armor (+10 DMG)</span>' : '') +
          '</div>' +
          '<div class="run-prompt-box"><strong>"' + esc(prompt.meaningCue) + '"</strong></div>' +
          (hasRelic(run, "clause_cue") && prompt.grammarTip ? renderIntelHook("Clause Cue", prompt.grammarTip) : '') +
          (intel && intel.summary ? renderIntelHook("Radical Scout", intel.summary) : '') +
          '<div class="forge-slots" aria-label="Sentence assembly slots">' + slotsHtml + '</div>' +
          '<div class="forge-bank" aria-label="Word tiles">' + trayHtml + '</div>' +
          '<div class="row" style="gap:8px">' +
            '<button type="button" class="btn btn-soft" data-action="forge-clear"' + (placed.length ? '' : ' disabled') + '>Clear</button>' +
            '<button type="button" class="btn btn-primary" style="flex:1" data-action="forge-submit"' + (ready ? '' : ' disabled') + '>' +
              ico("sword") + '<span>Forge Strike</span>' +
            '</button>' +
          '</div>' +
        '</div>'
      );
    }

    function renderClozePrompt(run, combat, prompt) {
      var w = prompt.word;
      var stripTones = !!prompt.blind;
      var hidePinyin = !!prompt.hidePinyin && !combat.lanternRevealed;
      var lanternLeft = Math.max(0, 2 - (run.lanternFloorUsed || 0));
      var canLantern = hasRelic(run, "pinyin_lantern") && hidePinyin && run.ascension < 5 && lanternLeft > 0;
      var intel = hasRelic(run, "radical_scout") ? getIntel(w.h) : null;

      var displayHtml = "";
      if (prompt.subkind === "cloze") {
        displayHtml =
          '<div class="hanzi" style="font-size:24px;line-height:1.4">' + esc(prompt.sentence) + '</div>' +
          '<div class="small muted" style="margin-top:4px">' + esc(prompt.meaningCue) + '</div>';
      } else {
        var col = colorizePair(w.h, w.p || "", stripTones);
        displayHtml =
          '<div class="hanzi" style="font-size:44px;line-height:1.15">' + col.hanziHtml + '</div>' +
          (!hidePinyin ? '<div class="pinyin" style="font-size:16px;margin-top:4px">' + col.pinyinHtml + '</div>' : '');
      }

      var optsHtml = (prompt.options || []).map(function (opt) {
        if (prompt.subkind === "cloze") {
          var oc = colorizePair(opt.hanzi, opt.pinyin, stripTones);
          return (
            '<button type="button" class="opt" data-action="answer-cloze" data-key="' + esc(opt.key) + '">' +
              '<strong style="font-size:18px">' + oc.hanziHtml + '</strong>' +
              (!hidePinyin && opt.pinyin ? '<span class="small muted"> ' + oc.pinyinHtml + '</span>' : '') +
            '</button>'
          );
        }
        return (
          '<button type="button" class="opt" data-action="answer-cloze" data-key="' + esc(opt.key) + '">' +
            '<span>' + esc(opt.label) + '</span>' +
          '</button>'
        );
      }).join("");

      return (
        '<div>' +
          '<div class="row" style="margin-bottom:8px">' +
            '<span class="tag">' + esc(prompt.title) + (stripTones ? ' · Blind' : '') + '</span>' +
            (canLantern
              ? '<button type="button" class="relic-chip usable" data-action="use-lantern">' + ico("lantern") + '<span>Peek Pinyin (' + lanternLeft + ')</span></button>'
              : '') +
          '</div>' +
          '<div class="run-prompt-box" style="margin-bottom:10px">' + displayHtml + '</div>' +
          (hasRelic(run, "clause_cue") && prompt.grammarTip ? renderIntelHook("Clause Cue", prompt.grammarTip) : '') +
          (intel && intel.summary ? renderIntelHook("Radical Scout", intel.summary) : '') +
          '<div class="opts" style="margin-top:8px">' + optsHtml + '</div>' +
        '</div>'
      );
    }

    function renderCombatFeedback(run, combat) {
      var fb = combat.feedback;
      var isHit = fb.type === "hit";
      var w = fb.word;
      var speakTarget = (fb.example && fb.example.h) || (w && w.h) || "";
      var col = w ? colorizePair(w.h, w.p || "", false) : null;

      return (
        '<div class="banner ' + (isHit ? 'ok' : 'err') + '">' +
          '<div class="row" style="margin-bottom:6px">' +
            '<strong>' + (isHit ? ('Strike Landed · -' + fb.damage + ' HP') : (fb.shieldAbsorbed ? 'Shield Absorbed Hit!' : 'Direct Hit · -1 HP')) + '</strong>' +
            (speakTarget
              ? '<button type="button" class="btn btn-soft btn-icon" data-action="speak-text" data-text="' + esc(speakTarget) + '" aria-label="Replay audio">' + ico("speaker") + '</button>'
              : '') +
          '</div>' +
          (fb.customMsg ? '<div class="small" style="margin-bottom:6px">' + esc(fb.customMsg) + '</div>' : '') +
          (fb.phaseBanner ? '<div class="tag gold" style="margin-bottom:8px">' + esc(fb.phaseBanner) + '</div>' : '') +
          (col
            ? '<div style="margin:4px 0">' +
                '<span class="hanzi" style="font-size:24px">' + col.hanziHtml + '</span> ' +
                '<span class="pinyin">(' + col.pinyinHtml + ')</span>' +
                (w.m ? ' <span class="small muted">— ' + esc(w.m) + '</span>' : '') +
              '</div>'
            : '') +
          (fb.answerSummary && (!col || (fb.example && fb.example.h))
            ? '<div class="small" style="margin-top:4px">' + esc(fb.answerSummary) + '</div>'
            : '') +
          (fb.bonusNotes && fb.bonusNotes.length
            ? '<div class="small" style="margin-top:5px;font-weight:800">' + esc(fb.bonusNotes.join(" · ")) + '</div>'
            : '') +
          (fb.intel && fb.intel.summary ? renderIntelHook("Radical Memory Hook", fb.intel.summary) : '') +
          (fb.grammarTip ? renderIntelHook("Grammar Note", fb.grammarTip) : '') +
          (fb.sandhiTip ? '<div class="small" style="margin-top:6px">' + fb.sandhiTip + '</div>' : '') +
          (!isHit && hasRelic(run, "tone_echo") && combat.prompt && combat.prompt.kind === "tone_parry"
            ? (combat.prompt.pairInfo
                ? renderMiniToneSvg(combat.prompt.pairInfo.t1, combat.prompt.pairInfo.t2)
                : (combat.prompt.toneInfo ? renderMiniToneSvg(combat.prompt.toneInfo.tone) : ''))
            : '') +
          '<button type="button" class="btn ' + (isHit ? 'btn-primary' : 'btn-sky') + '" style="width:100%;margin-top:12px" data-action="combat-next">' +
            '<span>Continue</span>' + ico("arrowRight") +
          '</button>' +
        '</div>'
      );
    }

    function renderRelicDraftView(run) {
      var dr = run.draft || { options: [], rewardInfo: {} };
      var info = dr.rewardInfo || {};
      var slotsFull = run.relics.length >= run.relicCap;

      var cardsHtml = (dr.options || []).map(function (id) {
        var r = RELICS[id];
        if (!r) return "";
        return (
          '<button type="button" class="relic-card' + (dr.swapCandidate === id ? ' selected' : '') + '" data-action="draft-pick" data-relic="' + esc(id) + '">' +
            '<div class="relic-card-title">' + ico(r.icon) + '<span>' + esc(r.name) + '</span></div>' +
            '<div class="relic-card-desc">' + esc(r.desc) + '</div>' +
          '</button>'
        );
      }).join("");

      var swapHtml = "";
      if (dr.swapCandidate && RELICS[dr.swapCandidate]) {
        var incoming = RELICS[dr.swapCandidate];
        var existingBtns = run.relics.map(function (rid, idx) {
          var er = RELICS[rid];
          return (
            '<button type="button" class="btn btn-soft" data-action="draft-swap" data-idx="' + idx + '">' +
              'Replace ' + esc(er ? er.name : rid) +
            '</button>'
          );
        }).join("");
        swapHtml =
          '<div class="banner" style="margin-top:12px">' +
            '<strong>Relic Slots Full (' + run.relics.length + '/' + run.relicCap + ')</strong>' +
            '<div class="small muted" style="margin:4px 0 8px">Choose a Relic to replace with <strong>' + esc(incoming.name) + '</strong>:</div>' +
            '<div class="gap" style="flex-wrap:wrap">' + existingBtns + '</div>' +
          '</div>';
      }

      return (
        renderHud(run) +
        '<section class="run-panel">' +
          '<span class="tag gold">Encounter Cleared</span>' +
          '<h3 style="margin:6px 0 2px">' + esc(info.defeatedName || "Victory") + ' Defeated</h3>' +
          '<div class="small muted" style="margin-bottom:12px">' +
            '+' + (info.shardsEarned || 0) + ' Ink Shards' +
            (info.cleanBonus ? ' (+' + info.cleanBonus + ' Clean Room!)' : '') +
            ' · Draft 1 Relic' + (slotsFull ? ' (Swap required)' : '') +
          '</div>' +
          '<div class="relic-grid">' + cardsHtml + '</div>' +
          swapHtml +
          '<div class="row" style="margin-top:14px;gap:8px">' +
            '<button type="button" class="btn btn-soft" data-action="draft-reroll"' + (run.rerollsLeft > 0 ? '' : ' disabled') + '>' +
              ico("refresh") + '<span>Reroll (' + run.rerollsLeft + ')</span>' +
            '</button>' +
            '<button type="button" class="btn btn-soft" data-action="draft-skip">Skip (+8 Shards)</button>' +
          '</div>' +
        '</section>'
      );
    }

    function renderStoryView(run) {
      var stState = run.story;
      var st = stState.data;
      var wordMap = getAllWordsMap();

      var linesHtml = (st.lines || []).map(function (ln, idx) {
        var toks = tokenizeChinese(ln.h, wordMap).map(function (tk) {
          if (!tk.isWord) return esc(tk.text);
          return '<span class="story-tok" role="button" tabindex="0" data-word="' + esc(tk.word) + '">' + esc(tk.text) + '</span>';
        }).join("");
        return (
          '<div class="story-line' + (idx === activeStoryLineIdx ? ' active' : '') + '" data-line-idx="' + idx + '">' +
            '<div class="row" style="align-items:flex-start;gap:8px">' +
              '<div style="flex:1;min-width:0">' +
                '<div class="story-speaker">' + esc(ln.speaker || "") + '</div>' +
                '<div class="story-zh">' + toks + '</div>' +
                (stState.showPinyin && ln.p ? '<div class="story-py">' + esc(ln.p) + '</div>' : '') +
                (stState.showEnglish && ln.m ? '<div class="story-en">' + esc(ln.m) + '</div>' : '') +
              '</div>' +
              '<button type="button" class="btn btn-soft btn-icon" data-action="speak-text" data-text="' + esc(ln.h || "") + '" aria-label="Play line">' + ico("speaker") + '</button>' +
            '</div>' +
          '</div>'
        );
      }).join("");

      var choicesHtml = "";
      if (stState.pickedIdx === null) {
        choicesHtml =
          '<div class="story-choices">' +
            '<h4 style="margin:6px 0 2px">' + esc(st.question || "How do you respond?") + '</h4>' +
            (st.choices || []).map(function (ch, idx) {
              return (
                '<button type="button" class="opt" data-action="story-choice" data-idx="' + idx + '">' +
                  '<strong>' + esc(ch.label || "") + '</strong>' +
                  (ch.h ? '<span class="small muted"> · ' + esc(ch.h) + '</span>' : '') +
                '</button>'
              );
            }).join("") +
          '</div>';
      } else {
        var picked = (st.choices || [])[stState.pickedIdx];
        choicesHtml =
          '<div class="banner ' + (picked && picked.correct ? 'ok' : '') + '" style="margin-top:8px">' +
            '<strong>' + (picked && picked.correct ? 'Great Comprehension!' : 'Dialogue Complete') + '</strong>' +
            '<div class="small" style="margin:4px 0">' + esc(stState.outcomeText) + '</div>' +
            (stState.rewardNote ? '<div class="small" style="font-weight:800">' + esc(stState.rewardNote) + '</div>' : '') +
            '<button type="button" class="btn btn-primary" style="width:100%;margin-top:10px" data-action="story-done">' +
              '<span>Continue Map</span>' + ico("arrowRight") +
            '</button>' +
          '</div>';
      }

      return (
        renderHud(run) +
        '<section class="story-box">' +
          '<div>' +
            '<span class="tag">Dialogue Event · HSK ' + esc(st.level) + '</span>' +
            '<h3 style="margin:6px 0 2px">' + esc(st.title) + '</h3>' +
            '<div class="small muted">' + esc(st.npc || "") + ' · ' + esc(st.setting || "") + ' · Tap any underlined word to inspect</div>' +
          '</div>' +
          '<div class="gap" style="flex-wrap:wrap">' +
            '<button type="button" class="btn btn-primary" data-action="story-play-all">' +
              (isPlayingStory ? (ico("stop") + '<span>Stop</span>') : (ico("play") + '<span>Play All</span>')) +
            '</button>' +
            '<button type="button" class="btn ' + (stState.showPinyin ? 'btn-sky' : 'btn-soft') + '" data-action="story-toggle" data-field="showPinyin">Pinyin: ' + (stState.showPinyin ? 'ON' : 'OFF') + '</button>' +
            '<button type="button" class="btn ' + (stState.showEnglish ? 'btn-sky' : 'btn-soft') + '" data-action="story-toggle" data-field="showEnglish">English: ' + (stState.showEnglish ? 'ON' : 'OFF') + '</button>' +
          '</div>' +
          linesHtml +
          choicesHtml +
        '</section>'
      );
    }

    function renderPactView(run) {
      var pr = run.pactRoom;
      if (pr.resolved) {
        return (
          renderHud(run) +
          '<section class="run-panel">' +
            '<span class="tag gold">Pact Shrine</span>' +
            '<h3 style="margin:6px 0">Oath Recorded</h3>' +
            '<div class="banner ok" style="margin:10px 0">' + esc(pr.resultNote) + '</div>' +
            '<button type="button" class="btn btn-primary" style="width:100%" data-action="room-leave">Continue Map ' + ico("arrowRight") + '</button>' +
          '</section>'
        );
      }

      var cards = (pr.offers || []).map(function (p) {
        return (
          '<button type="button" class="pact-card" data-action="pact-accept" data-pact="' + esc(p.id) + '">' +
            '<div class="relic-card-title">' + ico(p.icon) + '<span>' + esc(p.name) + '</span></div>' +
            '<div class="small" style="color:var(--accent)">Risk: ' + esc(p.cost) + '</div>' +
            '<div class="small" style="color:var(--ok)">Reward: ' + esc(p.reward) + '</div>' +
          '</button>'
        );
      }).join("");

      return (
        renderHud(run) +
        '<section class="run-panel">' +
          '<span class="tag gold">Pact Shrine</span>' +
          '<h3 style="margin:6px 0 4px">Seal an Optional Challenge Pact</h3>' +
          '<div class="small muted" style="margin-bottom:12px">Accept higher mastery pressure for strong run rewards, or decline cleanly.</div>' +
          '<div class="relic-grid">' + cards + '</div>' +
          '<button type="button" class="btn btn-soft" style="width:100%;margin-top:12px" data-action="room-leave">Decline &amp; Continue</button>' +
        '</section>'
      );
    }

    function renderShrineView(run) {
      var sh = run.shrine;
      if (sh.mode === "done") {
        return (
          renderHud(run) +
          '<section class="run-panel">' +
            '<span class="tag">Study Shrine</span>' +
            '<h3 style="margin:6px 0">Session Complete</h3>' +
            '<div class="banner ok" style="margin:10px 0">' + esc(sh.resultNote) + '</div>' +
            '<button type="button" class="btn btn-primary" style="width:100%" data-action="room-leave">Continue Map ' + ico("arrowRight") + '</button>' +
          '</section>'
        );
      }

      if (sh.mode === "sharpen") {
        var cur = sh.words[sh.idx];
        var col = colorizePair(cur.h, cur.p, false);
        var optsHtml = (sh.options || []).map(function (o) {
          var cls = "opt";
          if (sh.answered !== null) {
            if (o.key === cur.h) cls += " ok";
            else if (o.key === sh.answered) cls += " err";
          }
          return '<button type="button" class="' + cls + '" data-action="shrine-answer" data-key="' + esc(o.key) + '"' + (sh.answered !== null ? ' disabled' : '') + '>' + esc(o.label) + '</button>';
        }).join("");

        return (
          renderHud(run) +
          '<section class="run-panel">' +
            '<div class="row" style="margin-bottom:8px">' +
              '<span class="tag gold">Sharpen Weak Words · ' + (sh.idx + 1) + '/' + sh.words.length + '</span>' +
              '<button type="button" class="btn btn-soft btn-icon" data-action="speak-text" data-text="' + esc(cur.h) + '">' + ico("speaker") + '</button>' +
            '</div>' +
            '<div class="run-prompt-box" style="margin-bottom:10px">' +
              '<div class="hanzi" style="font-size:44px;line-height:1.15">' + col.hanziHtml + '</div>' +
              (sh.answered !== null ? '<div class="pinyin" style="margin-top:4px">' + col.pinyinHtml + '</div>' : '') +
            '</div>' +
            '<div class="opts">' + optsHtml + '</div>' +
            (sh.answered !== null
              ? '<button type="button" class="btn btn-primary" style="width:100%;margin-top:12px" data-action="shrine-next">Next ' + ico("arrowRight") + '</button>'
              : '') +
          '</section>'
        );
      }

      return (
        renderHud(run) +
        '<section class="run-panel">' +
          '<span class="tag">Study Shrine</span>' +
          '<h3 style="margin:6px 0 4px">Pause Before the Final Floors</h3>' +
          '<div class="small muted" style="margin-bottom:12px">Restore your Cinnabar Seals or sharpen 3 weak words for permanent run power.</div>' +
          '<div class="relic-grid">' +
            '<button type="button" class="relic-card" data-action="shrine-heal">' +
              '<div class="relic-card-title">' + ico("heart") + '<span>Rest at Tea Pavilion</span></div>' +
              '<div class="relic-card-desc">Heal +2 HP &amp; gain +1 Ink Shield.</div>' +
            '</button>' +
            '<button type="button" class="relic-card" data-action="shrine-sharpen">' +
              '<div class="relic-card-title">' + ico("sparkle") + '<span>Sharpen 3 Due Words</span></div>' +
              '<div class="relic-card-desc">Drill 3 weak words to earn +25 Shards &amp; +3 Run DMG.</div>' +
            '</button>' +
          '</div>' +
        '</section>'
      );
    }

    function renderShopView(run) {
      var shop = run.shop;
      var itemsHtml = (shop.items || []).map(function (it) {
        var slotBlocked = it.kind === "relic" && run.relics.length >= run.relicCap;
        var canAfford = !it.bought && !slotBlocked && run.shards >= it.cost;
        return (
          '<div class="shrine-card">' +
            '<div class="shrine-info">' +
              '<div class="shrine-name">' + esc(it.name) + '</div>' +
              '<div class="shrine-desc">' + esc(it.desc) + (slotBlocked && !it.bought ? ' (Relic slots full)' : '') + '</div>' +
            '</div>' +
            (it.bought
              ? '<span class="tag">Sold</span>'
              : '<button type="button" class="btn ' + (canAfford ? 'btn-primary' : 'btn-soft') + '" data-action="shop-buy" data-item="' + esc(it.id) + '"' + (canAfford ? '' : ' disabled') + '>' + ico("gem") + '<span>' + it.cost + '</span></button>') +
          '</div>'
        );
      }).join("");

      return (
        renderHud(run) +
        '<section class="run-panel">' +
          '<div class="row" style="margin-bottom:12px">' +
            '<div>' +
              '<span class="tag gold">Ink Peddler</span>' +
              '<h3 style="margin:6px 0 2px">Trade Run Shards</h3>' +
            '</div>' +
            '<span class="run-hud-stat shards">' + ico("gem") + '<span>' + run.shards + ' Shards</span></span>' +
          '</div>' +
          '<div class="shrine-grid">' + itemsHtml + '</div>' +
          '<button type="button" class="btn btn-primary" style="width:100%;margin-top:14px" data-action="room-leave">Leave Peddler ' + ico("arrowRight") + '</button>' +
        '</section>'
      );
    }

    function renderMissedCodexList(missedWords) {
      if (!missedWords || !missedWords.length) {
        return '<div class="small muted">Clean run — zero missed words recorded.</div>';
      }
      return '<div class="codex-list">' + missedWords.map(function (w) {
        var col = colorizePair(w.h, w.p || "", false);
        var intel = getIntel(w.h);
        return (
          '<div class="codex-row">' +
            '<div style="flex:1;min-width:0" data-action="open-word" data-word="' + esc(w.h) + '">' +
              '<div class="row" style="justify-content:flex-start;gap:8px;flex-wrap:wrap">' +
                '<strong class="hanzi" style="font-size:20px">' + col.hanziHtml + '</strong>' +
                '<span class="small">' + col.pinyinHtml + '</span>' +
                '<span class="small muted">' + esc(w.m || "") + '</span>' +
              '</div>' +
              (intel && intel.summary ? renderIntelHook("Radical Hook", intel.summary) : '') +
            '</div>' +
            '<button type="button" class="btn btn-soft btn-icon" data-action="speak-text" data-text="' + esc(w.h) + '" aria-label="Replay">' + ico("speaker") + '</button>' +
          '</div>'
        );
      }).join("") + '</div>';
    }

    function renderDefeatView(run) {
      var sum = run.summary || { bankedShards: 0, floorReached: run.floor || 1, accuracy: 0 };
      var hasMissed = run.missedWords && run.missedWords.length > 0;
      return (
        '<section class="run-panel">' +
          '<span class="tag">Run Ended · Floor ' + sum.floorReached + '/' + TOTAL_FLOORS + '</span>' +
          '<h2 style="margin:8px 0 4px">Ink Exhausted</h2>' +
          '<div class="small muted">Your XP, SM-2 progress, 优 Seals, and ' + sum.bankedShards + ' banked Ink Shards are safely preserved.</div>' +
          '<div class="gap" style="margin:12px 0;flex-wrap:wrap">' +
            '<span class="run-hud-stat">Accuracy: ' + sum.accuracy + '%</span>' +
            '<span class="run-hud-stat">Best Combo: ' + run.stats.maxCombo + '</span>' +
            '<span class="run-hud-stat shards">+' + sum.bankedShards + ' Shards Banked</span>' +
          '</div>' +
          '<h3 style="margin:12px 0 8px">Words That Felled You</h3>' +
          renderMissedCodexList(run.missedWords) +
          '<div class="row" style="margin-top:14px;gap:8px;flex-wrap:wrap">' +
            (hasMissed
              ? '<button type="button" class="btn btn-sky" data-action="drill-missed">' + ico("scroll") + '<span>Drill Missed Words</span></button>'
              : '') +
            '<button type="button" class="btn btn-primary" data-action="retry-run">' + ico("refresh") + '<span>Retry Run</span></button>' +
            '<button type="button" class="btn btn-soft" data-action="exit-to-lobby">Return to Lobby</button>' +
          '</div>' +
        '</section>'
      );
    }

    function renderVictoryView(run) {
      var sum = run.summary || { bankedShards: 0, clearBonus: 0, xpGain: 35, accuracy: 100 };
      var nextAsc = run.ascension + 1;
      var nextLock = nextAsc <= 5 ? getAscensionLockState(run.level, nextAsc) : { unlocked: false };

      return (
        '<section class="run-lobby-hero">' +
          '<div class="row" style="justify-content:flex-start;gap:8px;flex-wrap:wrap">' +
            '<span class="tag gold">' + ico("trophy") + ' Realm Cleared · A' + run.ascension + '</span>' +
            (sum.earnedCert ? '<span class="tag gold">' + ico("seal") + ' Certification Seal Stamped!</span>' : '') +
          '</div>' +
          '<h2 style="margin:8px 0 4px">' + esc(REALM_META[run.level].boss.name) + ' Vanquished</h2>' +
          '<div class="small muted">+' + sum.xpGain + ' XP · +' + sum.bankedShards + ' Ink Shards banked (includes +' + sum.clearBonus + ' Boss Bonus)</div>' +
          '<div class="gap" style="margin:12px 0;flex-wrap:wrap">' +
            '<span class="run-hud-stat">Accuracy: ' + sum.accuracy + '%</span>' +
            '<span class="run-hud-stat">Best Combo: ' + run.stats.maxCombo + '</span>' +
            '<span class="run-hud-stat">Relics: ' + run.relics.length + '</span>' +
          '</div>' +
          (run.missedWords && run.missedWords.length
            ? '<h3 style="margin:12px 0 8px">Words To Review</h3>' + renderMissedCodexList(run.missedWords)
            : '') +
          '<div class="row" style="margin-top:14px;gap:8px;flex-wrap:wrap">' +
            (nextAsc <= 5 && nextLock.unlocked
              ? '<button type="button" class="btn btn-primary" data-action="next-asc" data-asc="' + nextAsc + '">' + ico("sword") + '<span>Next Ascension (A' + nextAsc + ')</span></button>'
              : '') +
            '<button type="button" class="btn btn-soft" data-action="exit-to-lobby">Return to Lobby</button>' +
          '</div>' +
        '</section>'
      );
    }

    function render() {
      var run = getRun(currentLevel);
      var html = "";
      if (!run) {
        html = renderLobby();
      } else if (run.phase === "map") {
        html = renderMapView(run);
      } else if (run.phase === "combat") {
        html = renderCombatView(run);
      } else if (run.phase === "relic_draft") {
        html = renderRelicDraftView(run);
      } else if (run.phase === "story") {
        html = renderStoryView(run);
      } else if (run.phase === "pact") {
        html = renderPactView(run);
      } else if (run.phase === "shrine") {
        html = renderShrineView(run);
      } else if (run.phase === "shop") {
        html = renderShopView(run);
      } else if (run.phase === "defeat") {
        html = renderDefeatView(run);
      } else if (run.phase === "victory") {
        html = renderVictoryView(run);
      } else {
        html = renderMapView(run);
      }
      rootEl.innerHTML = '<div class="run-stage">' + html + '</div>';
    }

    // ---------- Delegated Event Handler ----------
    function handleRootClick(e) {
      // Tappable story word tokens
      var tok = e.target.closest(".story-tok");
      if (tok) {
        var word = tok.getAttribute("data-word");
        if (word) {
          safeApi.haptic("tap");
          safeApi.speak(word);
          var b = getBridge();
          if (b && typeof b.openWordSheet === "function") b.openWordSheet(word);
        }
        return;
      }

      var btn = e.target.closest("[data-action]");
      if (!btn || btn.disabled) return;
      var action = btn.getAttribute("data-action");
      var run = getRun(currentLevel);

      if (action === "speak-text") {
        var txt = btn.getAttribute("data-text");
        if (txt) {
          safeApi.haptic("tap");
          safeApi.speak(txt);
        }
        return;
      }

      if (action === "open-word") {
        var hw = btn.getAttribute("data-word");
        if (hw) {
          safeApi.haptic("tap");
          safeApi.speak(hw);
          var br = getBridge();
          if (br && typeof br.openWordSheet === "function") br.openWordSheet(hw);
        }
        return;
      }

      // ---- Lobby Actions ----
      if (action === "pick-style") {
        lobbyUi.selectedStyle = btn.getAttribute("data-style") || "listener";
        safeApi.haptic("tap");
        render();
        return;
      }

      if (action === "pick-asc") {
        var asc = Number(btn.getAttribute("data-asc")) || 0;
        var lock = getAscensionLockState(currentLevel, asc);
        if (!lock.unlocked) {
          safeApi.haptic("tick");
          safeApi.showToast(lock.reason);
          return;
        }
        lobbyUi.selectedAscByLevel[currentLevel] = asc;
        safeApi.haptic("tap");
        render();
        return;
      }

      if (action === "start-run") {
        var selAsc = lobbyUi.selectedAscByLevel[currentLevel] || 0;
        startNewRun(currentLevel, lobbyUi.selectedStyle, selAsc);
        return;
      }

      if (action === "toggle-shrine") {
        lobbyUi.shrineOpen = !lobbyUi.shrineOpen;
        safeApi.haptic("tap");
        render();
        return;
      }

      if (action === "buy-upgrade") {
        var upId = btn.getAttribute("data-upgrade");
        var up = META_UPGRADES.find(function (u) { return u.id === upId; });
        if (!up) return;
        var curLv = meta.upgrades[upId] || 0;
        if (curLv >= up.max) return;
        var cost = up.costs[curLv];
        if (meta.shards < cost) {
          safeApi.showToast("Need " + cost + " Shards");
          return;
        }
        meta.shards -= cost;
        meta.upgrades[upId] = curLv + 1;
        saveMeta();
        safeApi.haptic("ok");
        safeApi.showToast("Upgraded: " + up.name + " (" + meta.upgrades[upId] + "/" + up.max + ")");
        render();
        return;
      }

      if (action === "open-archive") {
        safeApi.haptic("tap");
        openStoryArchiveSheet();
        return;
      }

      if (!run) return;

      // ---- HUD Actions ----
      if (action === "inspect-relic") {
        var rid = btn.getAttribute("data-relic");
        var rel = RELICS[rid];
        if (rel) {
          safeApi.haptic("tap");
          safeApi.showToast(rel.name + ": " + rel.desc);
        }
        return;
      }

      if (action === "inspect-pact") {
        var pid = btn.getAttribute("data-pact");
        var pact = PACTS.find(function (x) { return x.id === pid; });
        if (pact) {
          safeApi.haptic("tap");
          safeApi.showToast(pact.name + " — " + pact.cost + " " + pact.reward);
        }
        return;
      }

      if (action === "abandon-confirm") {
        safeApi.haptic("tap");
        var confirmHtml =
          '<div style="padding:4px 2px">' +
            '<span class="tag">Abandon Run</span>' +
            '<h3 style="margin:8px 0 4px">Leave ' + esc(REALM_META[run.level].name) + '?</h3>' +
            '<div class="small muted" style="margin-bottom:14px">Your XP, SM-2 records, and permanent Shards are always safe. Half of current run Shards (+' + Math.floor(run.shards * 0.5) + ') will be banked.</div>' +
            '<div class="row" style="gap:8px">' +
              '<button type="button" class="btn btn-soft" style="flex:1" id="runCancelAbandon">Keep Playing</button>' +
              '<button type="button" class="btn btn-primary" style="flex:1" id="runDoAbandon">Abandon Run</button>' +
            '</div>' +
          '</div>';
        safeApi.openSheet(confirmHtml, function (sb) {
          var cBtn = sb.querySelector("#runCancelAbandon");
          var dBtn = sb.querySelector("#runDoAbandon");
          if (cBtn) cBtn.addEventListener("click", function () { safeApi.closeSheet(); });
          if (dBtn) dBtn.addEventListener("click", function () {
            safeApi.closeSheet();
            pauseTimers();
            var banked = Math.floor((run.shards || 0) * 0.5);
            if (banked > 0) {
              meta.shards += banked;
              saveMeta();
            }
            setRun(null, currentLevel);
            safeApi.showToast("Run abandoned" + (banked > 0 ? " (+" + banked + " Shards banked)" : ""));
            render();
          });
        });
        return;
      }

      // ---- Map Actions ----
      if (action === "enter-node") {
        var nid = btn.getAttribute("data-node");
        var avail = getAvailableNodeIds(run);
        if (avail.indexOf(nid) !== -1) {
          enterNode(run, nid);
        }
        return;
      }

      // ---- Combat Actions ----
      if (action === "scout-engage" && run.combat && run.combat.prompt && run.combat.prompt.kind === "scout") {
        var scoutWord = run.combat.prompt.word;
        if (scoutWord && scoutWord.h) {
          recordCombatResult(scoutWord.h, "scout");
          run.scoutedWords[scoutWord.h] = true;
          run.combat.returnQueue.push({ hanzi: scoutWord.h, dueTurn: run.combat.turn + 2 });
        }
        safeApi.haptic("ok");
        run.combat.turn += 1;
        generateNextCombatTurn(run);
        saveRuns();
        render();
        autoPlayPromptAudio(run);
        return;
      }

      if (action === "boss-seal-draw" && run.combat && run.combat.prompt && run.combat.prompt.kind === "boss_seal") {
        safeApi.haptic("tap");
        launchBrushFinisher(run, true);
        return;
      }

      if (action === "brush-finisher" && run.combat) {
        safeApi.haptic("tap");
        launchBrushFinisher(run, false);
        return;
      }

      if (action === "use-lantern" && run.combat) {
        var left = Math.max(0, 2 - (run.lanternFloorUsed || 0));
        if (left > 0 && run.ascension < 5) {
          run.lanternFloorUsed = (run.lanternFloorUsed || 0) + 1;
          run.combat.lanternRevealed = true;
          safeApi.haptic("tap");
          saveRuns();
          render();
        }
        return;
      }

      if (action === "answer-parry" && run.combat && run.combat.prompt && !run.combat.feedback) {
        var p = run.combat.prompt;
        var chosenKey = btn.getAttribute("data-key");
        var elapsed = Date.now() - (p.shownAt || Date.now());
        var ascCfg = getAscConfig(run.ascension);
        var parryLimit = hasPact(run, "fast_ear") ? Math.min(ascCfg.parryMs, 1900) : ascCfg.parryMs;
        var isRight = chosenKey === p.answerKey;

        if (p.missKey) updateToneMiss(p.missKey, !isRight);

        if (isRight) {
          var perfect = elapsed <= parryLimit && !p.echoRetryActive;
          if (perfect) {
            run.stats.parries += 1;
            run.combat.combo += 1; // +1 extra Combo on Perfect Parry!
          }
          var extra = "";
          if (p.isSandhi && hasRelic(run, "sandhi_compass")) {
            var sc = addRunShards(run, 2);
            extra = "Sandhi Compass +" + sc + " Shards";
          }
          var calc = calcCombatDamage({
            moveType: "tone_parry",
            relics: run.relics,
            pacts: run.pacts,
            combo: run.combat.combo,
            bonusDmg: run.bonusDmg,
            isDue: p.isDue,
            isBoss: run.combat.enemy.isBoss,
            enemyArmor: run.combat.enemy.armor,
            isPerfectParry: perfect
          });
          applyCombatHit(run, calc, p.word, extra, perfect ? "easy" : "good");
        } else {
          applyCombatMiss(run, p.word);
        }
        return;
      }

      if (action === "forge-add" && run.combat && run.combat.prompt && run.combat.prompt.kind === "sentence_forge") {
        var idx = Number(btn.getAttribute("data-idx"));
        var pl = run.combat.prompt.placed || [];
        if (pl.indexOf(idx) === -1) {
          pl.push(idx);
          run.combat.prompt.placed = pl;
          safeApi.haptic("tick");
          render();
        }
        return;
      }

      if (action === "forge-remove" && run.combat && run.combat.prompt && run.combat.prompt.kind === "sentence_forge") {
        var pos = Number(btn.getAttribute("data-pos"));
        var pl2 = run.combat.prompt.placed || [];
        if (pos >= 0 && pos < pl2.length) {
          pl2.splice(pos, 1);
          run.combat.prompt.placed = pl2;
          safeApi.haptic("tick");
          render();
        }
        return;
      }

      if (action === "forge-clear" && run.combat && run.combat.prompt && run.combat.prompt.kind === "sentence_forge") {
        run.combat.prompt.placed = [];
        safeApi.haptic("tick");
        render();
        return;
      }

      if (action === "forge-submit" && run.combat && run.combat.prompt && run.combat.prompt.kind === "sentence_forge" && !run.combat.feedback) {
        var fp = run.combat.prompt;
        var built = (fp.placed || []).map(function (ti) { return fp.tiles[ti]; }).join("");
        if (built === fp.targetClean) {
          run.stats.forges += 1;
          if (fp.example && fp.example.h) safeApi.speak(fp.example.h);
          var fCalc = calcCombatDamage({
            moveType: "sentence_forge",
            relics: run.relics,
            pacts: run.pacts,
            combo: run.combat.combo,
            bonusDmg: run.bonusDmg,
            isDue: fp.isDue,
            isBoss: run.combat.enemy.isBoss,
            enemyArmor: run.combat.enemy.armor
          });
          applyCombatHit(run, fCalc, fp.word, "", "easy");
        } else {
          if (fp.example && fp.example.h) safeApi.speak(fp.example.h);
          applyCombatMiss(run, fp.word, "Forged: " + built);
        }
        return;
      }

      if (action === "answer-cloze" && run.combat && run.combat.prompt && run.combat.prompt.kind === "cloze" && !run.combat.feedback) {
        var cp = run.combat.prompt;
        var key = btn.getAttribute("data-key");
        if (key === cp.answerKey) {
          if (cp.word && cp.word.h) safeApi.speak(cp.word.h);
          var cCalc = calcCombatDamage({
            moveType: "cloze",
            relics: run.relics,
            pacts: run.pacts,
            combo: run.combat.combo,
            bonusDmg: run.bonusDmg,
            isDue: cp.isDue,
            isBoss: run.combat.enemy.isBoss,
            enemyArmor: run.combat.enemy.armor
          });
          applyCombatHit(run, cCalc, cp.word, "", "good");
        } else {
          if (cp.word && cp.word.h) safeApi.speak(cp.word.h);
          applyCombatMiss(run, cp.word);
        }
        return;
      }

      if (action === "combat-next" && run.combat) {
        safeApi.haptic("tap");
        run.combat.turn += 1;
        generateNextCombatTurn(run);
        saveRuns();
        render();
        autoPlayPromptAudio(run);
        return;
      }

      // ---- Relic Draft Actions ----
      if (action === "draft-pick" && run.draft) {
        var pickId = btn.getAttribute("data-relic");
        if (run.relics.length < run.relicCap) {
          equipRelic(run, pickId);
          finishNodeAndReturnToMap(run);
        } else {
          run.draft.swapCandidate = pickId;
          safeApi.haptic("tap");
          saveRuns();
          render();
        }
        return;
      }

      if (action === "draft-swap" && run.draft && run.draft.swapCandidate) {
        var sIdx = Number(btn.getAttribute("data-idx"));
        equipRelic(run, run.draft.swapCandidate, sIdx);
        finishNodeAndReturnToMap(run);
        return;
      }

      if (action === "draft-reroll" && run.draft && run.rerollsLeft > 0) {
        run.rerollsLeft -= 1;
        run.draft.options = rollRelicChoices(run, run.draft.options);
        run.draft.swapCandidate = null;
        safeApi.haptic("tap");
        saveRuns();
        render();
        return;
      }

      if (action === "draft-skip" && run.draft) {
        var skipGain = addRunShards(run, 8);
        safeApi.haptic("tap");
        safeApi.showToast("Skipped draft (+" + skipGain + " Shards)");
        finishNodeAndReturnToMap(run);
        return;
      }

      // ---- Story Actions ----
      if (action === "story-play-all" && run.story) {
        playAllStoryLines(run.story.data.lines || [], rootEl);
        return;
      }

      if (action === "story-toggle" && run.story) {
        var field = btn.getAttribute("data-field");
        if (field === "showPinyin" || field === "showEnglish") {
          run.story[field] = !run.story[field];
          safeApi.haptic("tap");
          saveRuns();
          render();
        }
        return;
      }

      if (action === "story-choice" && run.story && run.story.pickedIdx === null) {
        pauseTimers();
        var cIdx = Number(btn.getAttribute("data-idx"));
        var stData = run.story.data;
        var choice = stData.choices && stData.choices[cIdx];
        if (!choice) return;

        run.story.pickedIdx = cIdx;
        run.story.outcomeText = choice.outcome || "";
        var rew = choice.reward || {};
        var notes = [];
        if (rew.hp) {
          if (rew.hp > 0) {
            run.hp = Math.min(run.maxHp, run.hp + rew.hp);
            notes.push("+" + rew.hp + " HP");
          } else {
            run.hp = Math.max(1, run.hp + rew.hp);
            notes.push(rew.hp + " HP");
          }
        }
        if (rew.shards) {
          var sg = addRunShards(run, rew.shards);
          notes.push("+" + sg + " Shards");
        }
        var sXp = choice.correct ? 12 : 5;
        safeApi.earnXp(sXp, "+" + sXp + " XP", btn, "story_" + stData.id + "_" + run.id);
        notes.push("+" + sXp + " XP");
        run.story.rewardNote = notes.join(" · ");

        if (meta.storiesDone.indexOf(stData.id) === -1) {
          meta.storiesDone.push(stData.id);
          saveMeta();
        }
        safeApi.haptic(choice.correct ? "ok" : "tap");
        saveRuns();
        render();
        return;
      }

      if (action === "story-done" && run.story) {
        pauseTimers();
        finishNodeAndReturnToMap(run);
        return;
      }

      // ---- Pact Actions ----
      if (action === "pact-accept" && run.pactRoom) {
        acceptPact(run, btn.getAttribute("data-pact"));
        return;
      }

      // ---- Study Shrine Actions ----
      if (action === "shrine-heal" && run.shrine) {
        var before = run.hp;
        run.hp = Math.min(run.maxHp, run.hp + 2);
        run.shield = Math.min(3, run.shield + 1);
        run.shrine.mode = "done";
        run.shrine.resultNote = "Restored +" + (run.hp - before) + " HP & +1 Ink Shield at the Tea Pavilion.";
        safeApi.haptic("ok");
        saveRuns();
        render();
        return;
      }

      if (action === "shrine-sharpen" && run.shrine) {
        run.shrine.mode = "sharpen";
        run.shrine.idx = 0;
        run.shrine.hits = 0;
        prepareShrineQuestion(run);
        safeApi.haptic("tap");
        saveRuns();
        render();
        return;
      }

      if (action === "shrine-answer" && run.shrine && run.shrine.answered === null) {
        var ansKey = btn.getAttribute("data-key");
        var curW = run.shrine.words[run.shrine.idx];
        var ok = ansKey === curW.h;
        run.shrine.answered = ansKey;
        if (ok) {
          run.shrine.hits += 1;
          recordCombatResult(curW.h, "good");
          safeApi.haptic("ok");
        } else {
          recordCombatResult(curW.h, "miss");
          safeApi.haptic("err");
        }
        saveRuns();
        render();
        return;
      }

      if (action === "shrine-next" && run.shrine) {
        run.shrine.idx += 1;
        if (run.shrine.idx >= run.shrine.words.length) {
          run.shrine.mode = "done";
          var allRight = run.shrine.hits === run.shrine.words.length;
          var sg2 = addRunShards(run, allRight ? 25 : 10);
          var dmgBoost = allRight ? 3 : 1;
          run.bonusDmg += dmgBoost;
          run.shrine.resultNote = "Sharpened " + run.shrine.hits + "/" + run.shrine.words.length + " words — earned +" + sg2 + " Shards & +" + dmgBoost + " Run DMG!";
          safeApi.haptic("celebrate");
        } else {
          prepareShrineQuestion(run);
        }
        saveRuns();
        render();
        return;
      }

      // ---- Shop Actions ----
      if (action === "shop-buy" && run.shop) {
        var itemId = btn.getAttribute("data-item");
        var item = run.shop.items.find(function (x) { return x.id === itemId; });
        if (!item || item.bought || run.shards < item.cost) return;
        if (item.kind === "relic" && run.relics.length >= run.relicCap) {
          safeApi.showToast("Relic slots full!");
          return;
        }
        run.shards -= item.cost;
        item.bought = true;
        if (item.kind === "relic") equipRelic(run, item.relicId);
        else if (item.kind === "shield") { run.shield = Math.min(3, run.shield + 1); safeApi.showToast("+1 Ink Shield"); }
        else if (item.kind === "heal") { run.hp = Math.min(run.maxHp, run.hp + 2); safeApi.showToast("Healed +2 HP"); }
        else if (item.kind === "reroll") { run.rerollsLeft += 1; safeApi.showToast("+1 Draft Reroll"); }
        safeApi.haptic("ok");
        saveRuns();
        render();
        return;
      }

      if (action === "room-leave") {
        safeApi.haptic("tap");
        finishNodeAndReturnToMap(run);
        return;
      }

      // ---- Defeat / Victory Actions ----
      if (action === "drill-missed") {
        var list = (run.missedWords || []).map(function (w) { return w.h; }).filter(Boolean);
        setRun(null, currentLevel);
        var b2 = getBridge();
        if (b2 && typeof b2.startWordsDrill === "function" && list.length) {
          b2.startWordsDrill(list);
        } else {
          safeApi.openTab("hsk");
        }
        return;
      }

      if (action === "retry-run") {
        var retryStyle = run.style || lobbyUi.selectedStyle;
        var retryAsc = run.ascension || 0;
        startNewRun(currentLevel, retryStyle, retryAsc);
        return;
      }

      if (action === "next-asc") {
        var na = Number(btn.getAttribute("data-asc")) || 0;
        lobbyUi.selectedAscByLevel[currentLevel] = na;
        startNewRun(currentLevel, run.style || lobbyUi.selectedStyle, na);
        return;
      }

      if (action === "exit-to-lobby") {
        pauseTimers();
        setRun(null, currentLevel);
        safeApi.haptic("tap");
        render();
      }
    }

    function handleRootKeydown(e) {
      if ((e.key === "Enter" || e.key === " ") && e.target && e.target.classList && e.target.classList.contains("story-tok")) {
        e.preventDefault();
        e.target.click();
      }
    }

    if (typeof rootEl._nihaoRunCleanup === "function") {
      try { rootEl._nihaoRunCleanup(); } catch (_) {}
    }
    rootEl.addEventListener("click", handleRootClick);
    rootEl.addEventListener("keydown", handleRootKeydown);
    rootEl._nihaoRunCleanup = function () {
      pauseTimers();
      rootEl.removeEventListener("click", handleRootClick);
      rootEl.removeEventListener("keydown", handleRootKeydown);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };

    render();

    return {
      setLevel: function (lv) {
        var nextLv = normalizeLevel(lv);
        pauseTimers();
        if (nextLv === currentLevel) {
          render();
          return;
        }
        saveRuns();
        currentLevel = nextLv;
        render();
      },
      refresh: function () {
        render();
      },
      pauseTimers: pauseTimers,
      getActiveSummary: function () {
        var run = getRun(currentLevel);
        var prog = getProgressForLevel(currentLevel);
        var realm = meta.realms[String(currentLevel)] || { clears: 0, bestAsc: -1, a5Cleared: false };
        return {
          level: currentLevel,
          hasActiveRun: !!(run && run.phase !== "victory" && run.phase !== "defeat"),
          phase: run ? run.phase : "lobby",
          floor: run ? Math.max(1, run.floor || 1) : 0,
          totalFloors: TOTAL_FLOORS,
          hp: run ? run.hp : getMaxHpForMeta(),
          maxHp: run ? run.maxHp : getMaxHpForMeta(),
          shield: run ? run.shield : 0,
          shards: run ? run.shards : meta.shards,
          ascension: run ? run.ascension : (lobbyUi.selectedAscByLevel[currentLevel] || 0),
          masteryPct: prog.total > 0 ? Math.round((prog.done / prog.total) * 100) : 0,
          a5Cleared: !!realm.a5Cleared
        };
      }
    };
  };
})();
