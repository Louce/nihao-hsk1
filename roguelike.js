(function () {
  "use strict";

  var RUN_STORAGE_KEY = "nihao_run_v1";
  var META_STORAGE_KEY = "nihao_run_meta_v1";
  var TONE_MISS_KEY = "nihao_tone_misses_v1";
  var FLOW_MODE_KEY = "nihao_run_flow_v1";

  var TOTAL_FLOORS = 10;
  var BASE_MAX_HP = 5;
  var BASE_RELIC_SLOTS = 3;
  var BASE_REROLLS = 1;
  var MAX_SHIELD = 4;

  var SYNONYM_GROUPS = [
    ["高兴", "快乐", "开心"],
    ["听", "听见"],
    ["看", "看见"],
    ["快", "很快"],
    ["马上", "立刻"],
    ["常常", "经常"],
    ["一直", "总是"],
    ["认为", "觉得"],
    ["知道", "了解"],
    ["特别", "非常", "十分"],
    ["但是", "可是", "不过"],
    ["漂亮", "好看", "美丽"],
    ["明白", "懂"],
    ["妈妈", "母亲"],
    ["爸爸", "父亲"],
    ["一点儿", "一些"]
  ];

  var SYNONYM_MAP = (function () {
    var map = Object.create(null);
    for (var i = 0; i < SYNONYM_GROUPS.length; i++) {
      var grp = SYNONYM_GROUPS[i];
      for (var j = 0; j < grp.length; j++) {
        if (!map[grp[j]]) map[grp[j]] = [];
        map[grp[j]].push(i);
      }
    }
    return map;
  })();

  var INITIAL_CLUSTERS = [
    ["zh", "z", "j"],
    ["ch", "c", "q"],
    ["sh", "s", "x"],
    ["n", "l"],
    ["b", "p"],
    ["d", "t"],
    ["g", "k"],
    ["f", "h"]
  ];

  var ENEMY_CRESTS = {
    tone_mimic:
      '<svg class="enemy-crest-svg" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M12 24c0-6.6 5.4-12 12-12s12 5.4 12 12-5.4 12-12 12"></path>' +
        '<path d="M17 24c0-3.9 3.1-7 7-7s7 3.1 7 7c0 4.5-4 5.5-4 10a3 3 0 1 1-6 0"></path>' +
        '<path d="M8 14c-2.5 3-4 6.4-4 10s1.5 7 4 10"></path>' +
        '<path d="M40 14c2.5 3 4 6.4 4 10s-1.5 7-4 10"></path>' +
      '</svg>',
    sandhi_specter:
      '<svg class="enemy-crest-svg" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M6 30c4-12 9-12 13 0s9 12 13 0 7-12 10-8"></path>' +
        '<path d="M8 18c5-6 10-6 15 0s11 6 17-3" opacity="0.55" stroke-dasharray="3 3"></path>' +
        '<circle cx="19" cy="24" r="3"></circle>' +
        '<circle cx="32" cy="22" r="3"></circle>' +
      '</svg>',
    minimal_shade:
      '<svg class="enemy-crest-svg" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<circle cx="24" cy="24" r="16"></circle>' +
        '<polygon points="24 11 35 31 13 31"></polygon>' +
        '<circle cx="24" cy="24" r="3"></circle>' +
        '<line x1="24" y1="4" x2="24" y2="11"></line>' +
        '<line x1="24" y1="37" x2="24" y2="44"></line>' +
      '</svg>',
    char_twin:
      '<svg class="enemy-crest-svg" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<rect x="7" y="9" width="14" height="30" rx="3"></rect>' +
        '<rect x="27" y="9" width="14" height="30" rx="3"></rect>' +
        '<path d="M11 18h6M14 15v14M11 29h6"></path>' +
        '<path d="M31 18h6M34 15v14M31 29h6"></path>' +
      '</svg>',
    measure_golem:
      '<svg class="enemy-crest-svg" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M24 6l15 6v12c0 10-6.5 15.5-15 18-8.5-2.5-15-8-15-18V12l15-6z"></path>' +
        '<path d="M16 19l8 4 8-4"></path>' +
        '<path d="M16 27l8 4 8-4"></path>' +
        '<line x1="24" y1="12" x2="24" y2="36"></line>' +
      '</svg>',
    syntax_weaver:
      '<svg class="enemy-crest-svg" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<rect x="9" y="8" width="30" height="32" rx="4"></rect>' +
        '<path d="M15 16h18M15 24h12M15 32h18"></path>' +
        '<path d="M31 21l4 3-4 3"></path>' +
        '<line x1="6" y1="14" x2="9" y2="14"></line>' +
        '<line x1="39" y1="34" x2="42" y2="34"></line>' +
      '</svg>'
  };

  var STANCES = [
    { id: "strike", name: "Strike", hanzi: "攻", icon: "sword", modality: "Cloze / Meaning", effect: "1.0× · +1 Combo" },
    { id: "break", name: "Break", hanzi: "破", icon: "scroll", modality: "Sentence / Blind", effect: "1.7× · Break Armor" },
    { id: "guard", name: "Guard", hanzi: "守", icon: "shield", modality: "Tone Parry", effect: "0.8× · +1 Shield" }
  ];

  var REALM_META = {
    1: {
      level: 1,
      name: "HSK 1 · 北京 Běijīng",
      subtitle: "First Words, Tones & Everyday Life",
      boss: {
        id: "crane",
        name: "王老师 · Teacher Wang",
        hanzi: "王老师",
        art: "assets/art/boss-hsk1.webp",
        baseHp: 96,
        armor: 0,
        subtitle: "Phase 1: Tone Review · Phase 2: Tone Exam"
      }
    },
    2: {
      level: 2,
      name: "HSK 2 · 上海 Shànghǎi",
      subtitle: "Travel, Dining & Daily Conversations",
      boss: {
        id: "serpent",
        name: "李掌柜 · Shopkeeper Li",
        hanzi: "李掌柜",
        art: "assets/art/boss-hsk2.webp",
        baseHp: 118,
        armor: 3,
        subtitle: "Phase 1: Sentence Armor · Phase 2: Fast Order"
      }
    },
    3: {
      level: 3,
      name: "HSK 3 · 长安 Cháng'ān",
      subtitle: "Pinyin-Free Reading, Grammar & Fluency",
      boss: {
        id: "emperor_seal",
        name: "林院长 · Dean Lin",
        hanzi: "林院长",
        art: "assets/art/boss-hsk3.webp",
        baseHp: 142,
        armor: 3,
        subtitle: "Phase 1: Reading Armor · Phase 2: Blind Test · Phase 3: Final Exam"
      }
    }
  };

  var ASCENSIONS = [
    { level: 0, code: "A0", name: "Standard", desc: "Balanced rivals, full tone colors, 2.5s parry window.", bossHpMult: 1.0, enemyHpMult: 1.0, parryMs: 2500, shardMult: 1.0 },
    { level: 1, code: "A1", name: "Mixed Threats", desc: "+15% Boss HP, tighter 2.1s parry window, +15% XP.", bossHpMult: 1.15, enemyHpMult: 1.05, parryMs: 2100, shardMult: 1.15 },
    { level: 2, code: "A2", name: "No Tones", desc: "Tone colors stripped on front prompts. +25% XP.", bossHpMult: 1.15, enemyHpMult: 1.1, parryMs: 2100, shardMult: 1.25 },
    { level: 3, code: "A3", name: "Memory Writing", desc: "Boss Writing Test disables stroke guides. +40% XP.", bossHpMult: 1.2, enemyHpMult: 1.15, parryMs: 2000, shardMult: 1.4 },
    { level: 4, code: "A4", name: "Fast Ear & Tough Rivals", desc: "+25% Boss HP, 1.9s parry window, tougher rivals. +60% XP.", bossHpMult: 1.25, enemyHpMult: 1.22, parryMs: 1900, shardMult: 1.6 },
    { level: 5, code: "A5", name: "Certification Exam", desc: "Requires 80% SM-2 mastery. No tones, no Pinyin hints, no 红绳 Red Cord. Earns Certification Seal.", bossHpMult: 1.3, enemyHpMult: 1.28, parryMs: 1850, shardMult: 2.0 }
  ];

  var RUN_STYLES = [
    {
      id: "listener",
      name: "听 Listen",
      tagline: "Sharpened ear & quick tone parries",
      starterRelic: "tone_echo",
      icon: "ear"
    },
    {
      id: "calligrapher",
      name: "写 Write",
      tagline: "Character writing builds 护盾 Shield & Finishers",
      starterRelic: "ink_shield",
      icon: "brush"
    },
    {
      id: "reader",
      name: "读 Read",
      tagline: "Grammar tips & strong Sentence Builder crits",
      starterRelic: "clause_cue",
      icon: "scroll"
    }
  ];

  var META_UPGRADES = [
    {
      id: "maxHp",
      name: "+1 Max Heart",
      desc: "Start every run with an extra 心 Heart.",
      milestones: [
        { words: 15, clears: 1, label: "15 mastered words or 1 clear" },
        { words: 60, clears: 3, label: "60 mastered words or 3 clears" }
      ],
      max: 2,
      icon: "heart"
    },
    {
      id: "relicSlots",
      name: "+1 Item Slot",
      desc: "Carry an extra Item per run (up to 6).",
      milestones: [
        { words: 10, clears: 1, label: "10 mastered words or 1 clear" },
        { words: 35, clears: 2, label: "35 mastered words or 2 clears" },
        { words: 80, clears: 4, label: "80 mastered words or 4 clears" }
      ],
      max: 3,
      icon: "gem"
    },
    {
      id: "rerolls",
      name: "+1 Draft Reroll",
      desc: "Reroll Item drafts one additional time per run.",
      milestones: [
        { seals: 5, words: 25, label: "5 优 seals or 25 mastered words" },
        { seals: 15, words: 70, label: "15 优 seals or 70 mastered words" }
      ],
      max: 2,
      icon: "refresh"
    }
  ];

  var RELICS = {
    // ---- Ear / Listening (5) ----
    tone_echo: {
      id: "tone_echo",
      name: "铜铃 Bell",
      desc: "+4 Listening & Parry DMG; shows tone curve on retry.",
      awakeDesc: "+8 Listening & Parry DMG; Perfect Parry grants +1 extra Combo.",
      rarity: "common",
      tag: "ear",
      starter: true,
      icon: "ear"
    },
    contour_echo: {
      id: "contour_echo",
      name: "古琴 Guqin",
      desc: "First Listening miss per room auto-replays at 0.8x for a free retry.",
      awakeDesc: "Up to 2x/room free 0.8x Listening retries, and retry hits deal 1.25x DMG.",
      rarity: "common",
      tag: "ear",
      icon: "wave"
    },
    sandhi_compass: {
      id: "sandhi_compass",
      name: "罗盘 Compass",
      desc: "Flags 3+3 / 一 / 不 tone sandhi shifts and grants +1 护盾 Shield on sandhi parry.",
      awakeDesc: "Flags sandhi shifts, +1 护盾 Shield, breaks 1 Armor & deals +8 DMG on sandhi parry.",
      rarity: "rare",
      tag: "ear",
      icon: "compass"
    },
    resonance_bell: {
      id: "resonance_bell",
      name: "编钟 Chime",
      desc: "Perfect Parry deals +50% Armor-Piercing Counter DMG and charges +10 DMG for next turn.",
      awakeDesc: "Perfect Parry deals +50% Armor-Piercing Counter DMG and charges +16 DMG for next turn.",
      rarity: "rare",
      tag: "ear",
      icon: "bell"
    },
    cicada_pitchfork: {
      id: "cicada_pitchfork",
      name: "玉蝉 Jade Cicada",
      desc: "Answering any Listening/Parry prompt in <1.5s fires a Double Strike (+50% echo hit) & +1 护盾 Shield.",
      awakeDesc: "Window widens to <1.85s, Double Strike fires for +65% echo hit & restores +1 护盾 Shield.",
      rarity: "mythic",
      tag: "ear",
      icon: "pitchfork"
    },

    // ---- Brush / Writing (6) ----
    ink_shield: {
      id: "ink_shield",
      name: "毛笔 Brush",
      desc: ">=78% Canvas strike grants +1 护盾 Shield & Writing Finisher unlocks at 2+ combo.",
      awakeDesc: ">=78% (优) Canvas strike grants +2 护盾 Shield & Writing Finisher unlocks at 2+ combo.",
      rarity: "common",
      tag: "brush",
      starter: true,
      icon: "shield"
    },
    first_stroke_ghost: {
      id: "first_stroke_ghost",
      name: "宣纸 Paper",
      desc: "Stroke-1 cue on memory writing & adds +8% Finisher stability.",
      awakeDesc: "Stroke-1 cue on memory writing, +12% stability & +6 Writing DMG.",
      rarity: "common",
      tag: "brush",
      icon: "brush"
    },
    hanko_bastion: {
      id: "hanko_bastion",
      name: "印章 Stamp",
      desc: "Answering a word with a permanent 优 seal grants +1 护盾 Shield.",
      awakeDesc: "Grants +1 护盾 Shield on 优 words; at full Shield, converts overflow into +14 Shield-Slam DMG!",
      rarity: "rare",
      tag: "brush",
      icon: "seal"
    },
    second_brush: {
      id: "second_brush",
      name: "红绳 Red Cord",
      desc: "Once per run (A0-A4), fatal blow triggers a 1-char Canvas trace (>=60% revives at 1 Heart).",
      awakeDesc: "Once per run (A0-A4), fatal Canvas trace (>=60%) revives you at 2 Hearts + 1 护盾 Shield!",
      rarity: "rare",
      tag: "brush",
      icon: "brush"
    },
    cinnabar_stamp: {
      id: "cinnabar_stamp",
      name: "玉佩 Jade Pendant",
      desc: "Every active 护盾 Shield adds +5 Bonus DMG to all strikes; hitting while shielded preserves Shield.",
      awakeDesc: "Every active 护盾 Shield adds +8 Bonus DMG to all strikes while preserving Shield.",
      rarity: "mythic",
      tag: "brush",
      icon: "seal"
    },
    dragon_brush: {
      id: "dragon_brush",
      name: "墨条 Inkstick",
      desc: "Every Writing Finisher or Guard Write (>=78%) permanently grants +3 Run Base DMG & +1 护盾 Shield.",
      awakeDesc: "Every Writing Finisher or Guard Write (>=78%) permanently grants +5 Run Base DMG & +1 护盾 Shield.",
      rarity: "mythic",
      tag: "brush",
      icon: "brush"
    },

    // ---- Syntax / Grammar (6) ----
    clause_cue: {
      id: "clause_cue",
      name: "词典 Dictionary",
      desc: "Reveals Grammar Tip on Sentence/Cloze & +65% Sentence Crit at 3+ combo.",
      awakeDesc: "Reveals Grammar Tip on Sentence/Cloze & +65% Sentence Crit starting at 2+ combo.",
      rarity: "common",
      tag: "syntax",
      starter: true,
      icon: "scroll"
    },
    sentence_crit: {
      id: "sentence_crit",
      name: "戒尺 Ruler",
      desc: "+75% DMG against Level Bosses on Sentence Builder strikes.",
      awakeDesc: "+75% DMG against both Masters and Level Bosses on Sentence Builder strikes.",
      rarity: "rare",
      tag: "syntax",
      icon: "bolt"
    },
    bamboo_slip: {
      id: "bamboo_slip",
      name: "竹简 Bamboo Book",
      desc: "First-try Sentence Builder breaks all Armor, grants +1 护盾 Shield & +2 Run DMG.",
      awakeDesc: "First-try Sentence Builder breaks all Armor, grants +1 护盾 Shield, +4 Run DMG & applies Exposed.",
      rarity: "common",
      tag: "syntax",
      icon: "scroll"
    },
    glass_inkstone: {
      id: "glass_inkstone",
      name: "砚台 Inkstone",
      desc: "Strike & Break hits deal +45% DMG, but misses break 1 extra Shield (if >=2) or +1 Heart DMG.",
      awakeDesc: "Strike & Break hits deal +65% DMG, with the same miss risk.",
      rarity: "rare",
      tag: "syntax",
      icon: "gem"
    },
    scribes_abacus: {
      id: "scribes_abacus",
      name: "算盘 Abacus",
      desc: "+1 Bonus DMG per 2 correct answers this run (cap +18).",
      awakeDesc: "+1 Bonus DMG per correct answer this run (cap +24).",
      rarity: "rare",
      tag: "syntax",
      icon: "abacus"
    },
    imperial_edict: {
      id: "imperial_edict",
      name: "折扇 Folding Fan",
      desc: "Alternating stances stacks +0.35x DMG per swap (up to +1.05x) & +1 extra Combo.",
      awakeDesc: "Alternating stances stacks +0.45x DMG per swap (up to +1.35x) & +1 extra Combo.",
      rarity: "mythic",
      tag: "syntax",
      icon: "crown"
    },

    // ---- Memory (7) ----
    radical_scout: {
      id: "radical_scout",
      name: "放大镜 Lens",
      desc: "Shows Hanzi radical components pre-answer during combat.",
      awakeDesc: "Shows Hanzi radical components pre-answer & deals +6 Insight DMG on radical words.",
      rarity: "common",
      tag: "memory",
      icon: "eye"
    },
    pinyin_lantern: {
      id: "pinyin_lantern",
      name: "灯笼 Lantern",
      desc: "2x per floor, peek at Pinyin on Blind/HSK 3 prompts (muted on A5).",
      awakeDesc: "3x per floor, peek at Pinyin on Blind/HSK 3 prompts (muted on A5).",
      rarity: "common",
      tag: "memory",
      icon: "lantern"
    },
    srs_surge: {
      id: "srs_surge",
      name: "书签 Bookmark",
      desc: "+5 bonus DMG whenever striking a due SM-2 review word.",
      awakeDesc: "+10 bonus DMG on due SM-2 words & heals +1 Heart every 4 due hits.",
      rarity: "common",
      tag: "memory",
      icon: "sparkle"
    },
    combo_drain: {
      id: "combo_drain",
      name: "茶杯 Teacup",
      desc: "Every 5-hit combo streak restores +1 Heart.",
      awakeDesc: "Every 4-hit combo streak restores +1 Heart.",
      rarity: "rare",
      tag: "memory",
      icon: "flame"
    },
    clean_room: {
      id: "clean_room",
      name: "茶壶 Teapot",
      desc: "Clearing any combat room with 0 misses heals +1 Heart (or +1 护盾 Shield if full).",
      awakeDesc: "0-miss combat rooms heal +1 Heart & start the next combat room with +1 护盾 Shield.",
      rarity: "common",
      tag: "memory",
      icon: "trophy"
    },
    echo_mirror: {
      id: "echo_mirror",
      name: "铜镜 Mirror",
      desc: "Missed words return 1 turn sooner, deal +65% Review Crit & grant +1 Combo on solve.",
      awakeDesc: "Missed words return 1 turn sooner, deal +90% Review Crit & grant +1 护盾 Shield on solve.",
      rarity: "rare",
      tag: "memory",
      icon: "mirror"
    },
    phoenix_scroll: {
      id: "phoenix_scroll",
      name: "锦囊 Silk Pouch",
      desc: "1-tap Go Blind gamble on Cloze/Meaning (+55% DMG · +1 Combo; +1 miss risk if already blind).",
      awakeDesc: "1-tap Go Blind gamble on Cloze/Meaning (+75% DMG · +1 护盾 Shield; +1 miss risk if already blind).",
      rarity: "mythic",
      tag: "memory",
      icon: "flame"
    }
  };

  var DRAFTABLE_RELIC_IDS = Object.keys(RELICS);

  var RELIC_TAG_LABELS = {
    ear: "Listening",
    brush: "Writing",
    syntax: "Grammar",
    memory: "Memory"
  };

  var SYNERGY_DEFS = {
    ear: {
      tag: "ear",
      name: "听力 Listening",
      icon: "ear",
      req: 2,
      desc: "Perfect Parries add +2 total Combo & deal +8 Bonus DMG."
    },
    brush: {
      tag: "brush",
      name: "书法 Writing",
      icon: "brush",
      req: 2,
      desc: "Start every combat room with +1 护盾 Shield & unlock Writing Finisher 1 Combo sooner (min 2)."
    },
    syntax: {
      tag: "syntax",
      name: "语法 Grammar",
      icon: "scroll",
      req: 2,
      desc: "Sentence Builder strikes apply Exposed (+35% next hit & breaks 1 Armor)."
    },
    memory: {
      tag: "memory",
      name: "记忆 Memory",
      icon: "sparkle",
      req: 2,
      desc: "Every Review Echo or Due SM-2 hit deals +5 Bonus DMG & chips 1 Enemy Armor."
    }
  };

  var DAILY_MUTATORS = [
    {
      id: "twin_relics",
      name: "双宝日 · Twin Items",
      desc: "Start with 2 random Rare Items (+1 Item Slot); rivals +15% HP.",
      icon: "gem"
    },
    {
      id: "glass_duel",
      name: "险战日 · High Stakes",
      desc: "All hits deal +40% DMG, but you start with -1 Max Heart.",
      icon: "bolt"
    },
    {
      id: "gold_abacus",
      name: "学霸日 · Scholar Boost",
      desc: "Start with 算盘 Abacus + 1 bonus Rare Item & +1 护盾 Shield!",
      icon: "abacus"
    },
    {
      id: "blind_mastery",
      name: "盲考日 · No Pinyin",
      desc: "No Pinyin active from Floor 1; +35% DMG & +1 护盾 Shield on clears!",
      icon: "eyeOff"
    },
    {
      id: "rapid_ear",
      name: "听力日 · Quick Ear",
      desc: "Fast 0.85x Parry window; Echoes return every turn & +50% Echo DMG!",
      icon: "ear"
    },
    {
      id: "brush_artisan",
      name: "复习日 · Review Rush",
      desc: "Finisher unlocks every 2 combo; +10% Canvas Boss DMG!",
      icon: "brush"
    },
    {
      id: "boss_gauntlet",
      name: "高手日 · Master Trial",
      desc: "F5, F7 & F9 are guaranteed Masters; guaranteed Rare/Mythic drafts & +1 护盾 Shield on clears!",
      icon: "crown"
    }
  ];

  function getLocalDateKey(dateObj) {
    var d = dateObj instanceof Date ? dateObj : new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function hashString32(str) {
    var s = String(str || "");
    var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function getDailyMutator(dateStr) {
    var key = typeof dateStr === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)
      ? dateStr
      : getLocalDateKey();
    var parts = key.split("-");
    var utcDays = Math.floor(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])) / 86400000);
    var idx = ((utcDays % DAILY_MUTATORS.length) + DAILY_MUTATORS.length) % DAILY_MUTATORS.length;
    var mut = DAILY_MUTATORS[idx];
    return {
      date: key,
      seed: hashString32("nihao_daily_" + key),
      id: mut.id,
      name: mut.name,
      desc: mut.desc,
      icon: mut.icon
    };
  }

  function getActiveSynergies(runOrRelics) {
    var list = Array.isArray(runOrRelics)
      ? runOrRelics
      : (runOrRelics && Array.isArray(runOrRelics.relics) ? runOrRelics.relics : []);
    var counts = { ear: 0, brush: 0, syntax: 0, memory: 0 };
    var seen = Object.create(null);
    for (var i = 0; i < list.length; i++) {
      var id = list[i];
      if (!id || seen[id]) continue;
      seen[id] = true;
      var r = RELICS[id];
      if (r && r.tag && Object.prototype.hasOwnProperty.call(counts, r.tag)) {
        counts[r.tag] += 1;
      }
    }
    var active = [];
    var order = ["ear", "brush", "syntax", "memory"];
    for (var k = 0; k < order.length; k++) {
      var tag = order[k];
      var def = SYNERGY_DEFS[tag];
      if (counts[tag] >= def.req) {
        active.push({
          tag: tag,
          name: def.name,
          icon: def.icon,
          count: counts[tag],
          desc: def.desc
        });
      }
    }
    return active;
  }

  var PACTS = [
    {
      id: "blind_hanzi",
      name: "无拼音 · No-Pinyin Vow",
      cost: "Tone colors stripped on all combat prompts.",
      reward: "+30% DMG on all strikes for the rest of this run.",
      icon: "eyeOff"
    },
    {
      id: "fast_ear",
      name: "快耳 · Quick-Ear Vow",
      cost: "Tighter 0.78x post-audio Parry window.",
      reward: "Gain +1 random Item immediately.",
      icon: "ear"
    },
    {
      id: "no_guide",
      name: "默写 · Memory-Write Vow",
      cost: "Stroke guides disabled on all Writing Finishers.",
      reward: "+75% Canvas DMG & +1 Max Heart (+1 Heal).",
      icon: "brush"
    },
    {
      id: "lapse_bounty",
      name: "错题 · Review-Bounty Vow",
      cost: "Prioritizes your overdue & missed SM-2 words.",
      reward: "+6 Bonus DMG on weak words & heal +1 Heart every 4 weak hits.",
      icon: "flame"
    }
  ];

  var ENEMY_ARCHETYPES = {
    tone_mimic: {
      id: "tone_mimic",
      name: "同学 Classmate",
      hanzi: "同学",
      art: "assets/art/enemy-tone-mimic.webp",
      intent: "Tone Check",
      intentDetail: "Single-syllable & tone-pair ear check",
      baseHp: 46,
      armor: 0,
      moves: ["tone_single", "tone_pair", "cloze"],
      icon: "ear"
    },
    sandhi_specter: {
      id: "sandhi_specter",
      name: "服务员 Server",
      hanzi: "服务员",
      art: "assets/art/enemy-sandhi-specter.webp",
      intent: "Sandhi Shift",
      intentDetail: "3+3, 一 & 不 spoken tone shifts",
      baseHp: 54,
      armor: 0,
      moves: ["tone_sandhi", "tone_pair", "cloze"],
      icon: "wave"
    },
    minimal_shade: {
      id: "minimal_shade",
      name: "朋友 Friend",
      hanzi: "朋友",
      art: "assets/art/enemy-minimal-shade.webp",
      intent: "Sound Check",
      intentDetail: "zh/z/j, ch/c/q, sh/s/x, u/ü contrasts",
      baseHp: 52,
      armor: 0,
      moves: ["tone_minimal", "tone_pair", "cloze"],
      icon: "compass"
    },
    char_twin: {
      id: "char_twin",
      name: "医生 Doctor",
      hanzi: "医生",
      art: "assets/art/enemy-char-twin.webp",
      intent: "Blind Reading",
      intentDetail: "Uncolored characters — test pure reading",
      baseHp: 56,
      armor: 0,
      forceBlind: true,
      moves: ["cloze", "meaning", "cloze"],
      icon: "twin"
    },
    measure_golem: {
      id: "measure_golem",
      name: "老板 Boss",
      hanzi: "老板",
      art: "assets/art/enemy-measure-golem.webp",
      intent: "2 Armor · Sentence",
      intentDetail: "Break Armor with Sentence Builder",
      baseHp: 64,
      armor: 2,
      moves: ["sentence_forge", "cloze", "sentence_forge"],
      icon: "shield"
    },
    syntax_weaver: {
      id: "syntax_weaver",
      name: "经理 Manager",
      hanzi: "经理",
      art: "assets/art/enemy-syntax-weaver.webp",
      intent: "Grammar Check",
      intentDetail: "Word order & grammar structure",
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
      title: "Morning Tea at School",
      npc: "王老师 Teacher Wang",
      setting: "School Teahouse",
      lines: [
        { speaker: "王老师", h: "你好！请坐，喝茶吗？", p: "Nǐ hǎo! Qǐng zuò, hē chá ma?", m: "Hello! Please sit, would you like tea?" },
        { speaker: "You", h: "谢谢老师！今天天气很好。", p: "Xièxie lǎoshī! Jīntiān tiānqì hěn hǎo.", m: "Thank you, teacher! The weather is nice today." },
        { speaker: "王老师", h: "桌子上还有苹果，请吃一点儿。", p: "Zhuōzi shàng hái yǒu píngguǒ, qǐng chī yìdiǎnr.", m: "There are also apples on the table, please have a little." }
      ],
      question: "What else is on the table besides tea?",
      choices: [
        { label: "Apples", h: "苹果", correct: true, outcome: "Teacher Wang smiles and hands you a fresh apple.", reward: { hp: 1, shards: 12 } },
        { label: "Books", h: "书", correct: false, outcome: "She laughs softly — no books yet, just fresh apples!", reward: { hp: 0, shards: 5 } },
        { label: "Cooked rice", h: "米饭", correct: false, outcome: "Lunch is later; right now there are apples on the table.", reward: { hp: 0, shards: 5 } }
      ]
    },
    {
      id: "fallback_hsk2_market",
      level: 2,
      title: "Rain Near the Station",
      npc: "李掌柜 Shopkeeper Li",
      setting: "Shanghai Street Cafe",
      lines: [
        { speaker: "李掌柜", h: "虽然今天下雨，但是商店里人很多。", p: "Suīrán jīntiān xiàyǔ, dànshì shāngdiàn lǐ rén hěn duō.", m: "Although it is raining today, there are many people in the shop." },
        { speaker: "You", h: "我想买两杯热咖啡。", p: "Wǒ xiǎng mǎi liǎng bēi rè kāfēi.", m: "I want to buy two cups of hot coffee." },
        { speaker: "李掌柜", h: "好的，请稍等五分钟。", p: "Hǎo de, qǐng shāoděng wǔ fēnzhōng.", m: "Sure, please wait five minutes." }
      ],
      question: "How long does Shopkeeper Li ask you to wait?",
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
      npc: "林院长 Dean Lin",
      setting: "Chang'an Academy Library",
      lines: [
        { speaker: "林院长", h: "这里不但安静，而且书很全。", p: "Zhèlǐ búdàn ānjìng, érqiě shū hěn quán.", m: "This place is not only quiet, but also has a complete collection of books." },
        { speaker: "You", h: "如果每天在这里认真学习，汉语一定越来越好。", p: "Rúguǒ měitiān zài zhèlǐ rènzhēn xuéxí, Hànyǔ yídìng yuèláiyuè hǎo.", m: "If I study earnestly here every day, my Chinese will surely get better and better." }
      ],
      question: "What two qualities does Dean Lin praise about the hall?",
      choices: [
        { label: "Quiet and well-stocked with books", h: "安静，而且书很全", correct: true, outcome: "Dean Lin nods approvingly and shares his reading notes.", reward: { hp: 1 } },
        { label: "Lively and close to the station", h: "热闹，离车站近", correct: false, outcome: "Not quite — Dean Lin highlighted 安静 (quiet) and 书很全 (complete books).", reward: { hp: 0, shards: 7 } },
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
    flag: '<svg class="ico" viewBox="0 0 24 24"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path><line x1="4" y1="22" x2="4" y2="15"></line></svg>',
    bell: '<svg class="ico" viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>',
    pitchfork: '<svg class="ico" viewBox="0 0 24 24"><path d="M8 3v8a4 4 0 0 0 8 0V3"></path><line x1="12" y1="15" x2="12" y2="21"></line><line x1="9" y1="21" x2="15" y2="21"></line></svg>',
    abacus: '<svg class="ico" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"></rect><line x1="3" y1="10" x2="21" y2="10"></line><line x1="3" y1="15" x2="21" y2="15"></line><circle cx="8" cy="10" r="1.5"></circle><circle cx="15" cy="10" r="1.5"></circle><circle cx="11" cy="15" r="1.5"></circle></svg>',
    mirror: '<svg class="ico" viewBox="0 0 24 24"><ellipse cx="12" cy="10" rx="6" ry="7"></ellipse><line x1="12" y1="17" x2="12" y2="21"></line><line x1="8" y1="21" x2="16" y2="21"></line><path d="M9.5 7.5l3-2"></path></svg>',
    calendar: '<svg class="ico" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>',
    infinity: '<svg class="ico" viewBox="0 0 24 24"><path d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z"></path></svg>',
    chest: '<svg class="ico" viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2"></rect><path d="M3 11h18"></path><path d="M7 7V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2"></path><rect x="10" y="10" width="4" height="4" rx="1"></rect></svg>',
    sliders: '<svg class="ico" viewBox="0 0 24 24"><line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line><line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line><line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line><line x1="1" y1="14" x2="7" y2="14"></line><line x1="9" y1="8" x2="15" y2="8"></line><line x1="17" y1="16" x2="23" y2="16"></line></svg>',
    question: '<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>'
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

  function areSynonyms(h1, h2) {
    if (!h1 || !h2) return false;
    if (h1 === h2) return true;
    var g1 = SYNONYM_MAP[h1];
    var g2 = SYNONYM_MAP[h2];
    if (!g1 || !g2) return false;
    for (var i = 0; i < g1.length; i++) {
      if (g2.indexOf(g1[i]) !== -1) return true;
    }
    return false;
  }

  function normalizeMeaning(m) {
    return String(m || "")
      .toLowerCase()
      .replace(/\([^)]*\)/g, " ")
      .replace(/[^a-z0-9\u4e00-\u9fff,;\/\s-]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function meaningsCollide(m1, m2) {
    var a = normalizeMeaning(m1);
    var b = normalizeMeaning(m2);
    if (!a || !b) return false;
    if (a === b) return true;
    var pa = a.split(/[,;\/]/)[0].trim();
    var pb = b.split(/[,;\/]/)[0].trim();
    if (pa.length >= 2 && pb.length >= 2 && pa === pb) return true;
    return false;
  }

  function extractRadicalTokens(hanzi) {
    var tokens = Object.create(null);
    var intelMap = window.NIHAO_HANZI_INTEL;
    if (!intelMap || typeof intelMap !== "object") return tokens;
    var chars = extractCjkArray(hanzi);
    for (var i = 0; i < chars.length; i++) {
      var entry = intelMap[chars[i]];
      if (!entry || !entry.comp) continue;
      if (entry.comp === "Pictograph" || entry.comp === "Ideograph") continue;
      var parts = String(entry.comp).split("+");
      for (var p = 0; p < parts.length; p++) {
        var seg = parts[p].trim();
        if (!seg) continue;
        var first = Array.from(seg)[0];
        if (first && first.charCodeAt(0) > 127) {
          tokens[first] = true;
        }
      }
    }
    return tokens;
  }

  function stripPinyinTones(py) {
    return String(py || "")
      .toLowerCase()
      .replace(/[āáǎà]/g, "a")
      .replace(/[ēéěè]/g, "e")
      .replace(/[īíǐì]/g, "i")
      .replace(/[ōóǒò]/g, "o")
      .replace(/[ūúǔù]/g, "u")
      .replace(/[ǖǘǚǜü]/g, "v")
      .trim();
  }

  function extractPinyinInitial(py) {
    var clean = stripPinyinTones(py).split(/[\s'·-]+/)[0] || "";
    var m = clean.match(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])/);
    return m ? m[1] : "";
  }

  function isCloseInitial(i1, i2) {
    if (!i1 && !i2) return true;
    if (!i1 || !i2) return false;
    if (i1 === i2) return true;
    for (var i = 0; i < INITIAL_CLUSTERS.length; i++) {
      if (INITIAL_CLUSTERS[i].indexOf(i1) !== -1 && INITIAL_CLUSTERS[i].indexOf(i2) !== -1) {
        return true;
      }
    }
    return false;
  }

  function isSamePinyin(p1, p2) {
    var a = String(p1 || "").toLowerCase().replace(/[\s'·-]+/g, "");
    var b = String(p2 || "").toLowerCase().replace(/[\s'·-]+/g, "");
    return !!(a && b && a === b);
  }

  function guessWordPos(word) {
    if (!word) return "other";
    var u = String(word.u || "").toLowerCase();
    var m = String(word.m || "").toLowerCase().trim();
    if (/\bmeasure word\b|\bclassifier\b/.test(m)) return "measure";
    if (/\bparticle\b/.test(m)) return "particle";
    if (u.indexOf("number") !== -1 || /^(zero|one|two|three|four|five|six|seven|eight|nine|ten|hundred|thousand|\d+)\b/.test(m)) return "number";
    if (u.indexOf("pronoun") !== -1 || /^(i|me|you|he|him|she|her|we|us|they|them|this|that|who|what|which)\b/.test(m)) return "pronoun";
    if (u.indexOf("time") !== -1 || u.indexOf("date") !== -1) return "time";
    if (u.indexOf("verb") !== -1 || /^to\s+[a-z]/.test(m)) return "verb";
    if (u.indexOf("adj") !== -1 || u.indexOf("desc") !== -1 || u.indexOf("feeling") !== -1) return "adj";
    if (u.indexOf("conj") !== -1 || u.indexOf("grammar") !== -1 || u.indexOf("adverb") !== -1) return "function";
    if (u.indexOf("people") !== -1 || u.indexOf("place") !== -1 || u.indexOf("food") !== -1 || u.indexOf("thing") !== -1) return "noun";
    return "other";
  }

  /**
   * Smart confusable distractor selector:
   * Scores candidates by same unit (+4), same POS (+3), same CJK length (+3), shared radical (+4),
   * and close toneless pinyin initial (+2), while excluding identical meanings, synonyms, & exact homophones.
   */
  function pickSmartDistractors(target, pool, count, rngFn) {
    var need = Math.max(1, Number(count) || 3);
    if (!target || !Array.isArray(pool) || !pool.length) return [];
    var rnd = typeof rngFn === "function" ? rngFn : Math.random;
    var targetLen = extractCjkArray(target.h).length;
    var targetRads = extractRadicalTokens(target.h);
    var targetRadKeys = Object.keys(targetRads);
    var targetInit = extractPinyinInitial(target.p || "");
    var targetUnit = target.u || "";
    var targetPos = guessWordPos(target);
    var seenHanzi = Object.create(null);
    seenHanzi[target.h] = true;

    var scored = [];
    var fallback = [];
    for (var i = 0; i < pool.length; i++) {
      var cand = pool[i];
      if (!cand || !cand.h || seenHanzi[cand.h]) continue;
      seenHanzi[cand.h] = true;
      if (areSynonyms(target.h, cand.h) || meaningsCollide(target.m, cand.m) || isSamePinyin(target.p, cand.p)) {
        continue;
      }
      var score = 0;
      var candPos = guessWordPos(cand);
      if (targetUnit && cand.u && cand.u === targetUnit) score += 4;
      if (targetPos !== "other" && candPos === targetPos) score += 3;
      else if ((targetPos === "measure" || targetPos === "particle" || targetPos === "number") && candPos !== targetPos) score -= 4;
      else if ((candPos === "measure" || candPos === "particle") && targetPos !== candPos) score -= 3;
      if (extractCjkArray(cand.h).length === targetLen) score += 3;
      if (targetRadKeys.length) {
        var cRads = extractRadicalTokens(cand.h);
        var shared = false;
        for (var r = 0; r < targetRadKeys.length; r++) {
          if (cRads[targetRadKeys[r]]) {
            shared = true;
            break;
          }
        }
        if (shared) score += 4;
      }
      if (isCloseInitial(targetInit, extractPinyinInitial(cand.p || ""))) score += 2;
      scored.push({ word: cand, score: score, jitter: rnd() * 1.4 });
    }

    scored.sort(function (a, b) {
      return (b.score + b.jitter) - (a.score + a.jitter);
    });

    var picked = [];
    for (var k = 0; k < scored.length && picked.length < need; k++) {
      var w = scored[k].word;
      var dup = false;
      for (var p = 0; p < picked.length; p++) {
        if (areSynonyms(picked[p].h, w.h) || meaningsCollide(picked[p].m, w.m) || isSamePinyin(picked[p].p, w.p)) {
          dup = true;
          break;
        }
      }
      if (!dup) picked.push(w);
      else fallback.push(w);
    }

    for (var f = 0; f < fallback.length && picked.length < need; f++) {
      picked.push(fallback[f]);
    }
    return picked;
  }

  /**
   * Rotating telegraphed enemy intent generator (deterministic per enemy + turn).
   */
  function rollEnemyNextIntent(run, combat) {
    var enemy = combat && combat.enemy;
    if (!enemy) return { kind: "strike", label: "Strike · -1 HP", dmg: 1 };
    var turn = combat.turn || 0;

    if (enemy.sealActive) {
      return {
        kind: "special",
        label: enemy.isFinalMandate ? "Final Exam" : "Writing Test",
        dmg: 1,
        isSpecial: true
      };
    }

    if (enemy.isBoss) {
      if (enemy.id === "crane") {
        if (turn % 2 === 1) return { kind: "heavy", label: "Heavy · -2 HP", dmg: 2, isHeavy: true };
        return { kind: "ambush", label: "Tone Check · -1 HP", dmg: 1 };
      }
      if (enemy.id === "serpent") {
        if (turn % 3 === 1) return { kind: "heavy", label: "Heavy · -2 HP", dmg: 2, isHeavy: true };
        if (turn % 3 === 2) return { kind: "fortify", label: "Fortify · +1 Armor", dmg: 1, fortify: 1, isFortify: true };
        return enemy.phase >= 2
          ? { kind: "ambush", label: "Tone Check · -1 HP", dmg: 1 }
          : { kind: "strike", label: "Strike · -1 HP", dmg: 1 };
      }
      // HSK 3 Dean Lin
      if (enemy.phase === 2) {
        if (combat.justEnteredPhase2 || turn % 2 === 0) {
          return { kind: "heavy", label: "Blind Test · -2 HP", dmg: 2, isHeavy: true, forceBlind: true };
        }
        return { kind: "ambush", label: "Tone Check · -1 HP", dmg: 1, forceBlind: true };
      }
      if (turn % 3 === 1) return { kind: "heavy", label: "Heavy · -2 HP", dmg: 2, isHeavy: true };
      if (turn % 3 === 2) return { kind: "fortify", label: "Fortify · +1 Armor", dmg: 1, fortify: 1, isFortify: true };
      return { kind: "strike", label: "Strike · -1 HP", dmg: 1 };
    }

    if (enemy.isElite) {
      if (turn % 2 === 1) return { kind: "heavy", label: "Heavy · -2 HP", dmg: 2, isHeavy: true };
      if ((enemy.id === "measure_golem" || enemy.id === "syntax_weaver") && turn % 3 === 2) {
        return { kind: "fortify", label: "Fortify · +1 Armor", dmg: 1, fortify: 1, isFortify: true };
      }
      if (enemy.id === "sandhi_specter" || enemy.id === "minimal_shade" || enemy.id === "tone_mimic") {
        return { kind: "ambush", label: "Tone Check · -1 HP", dmg: 1 };
      }
      return { kind: "strike", label: "Strike · -1 HP", dmg: 1 };
    }

    if (enemy.id === "measure_golem" || enemy.id === "syntax_weaver") {
      if (turn % 2 === 1) return { kind: "fortify", label: "Fortify · +1 Armor", dmg: 1, fortify: 1, isFortify: true };
      return { kind: "strike", label: "Strike · -1 HP", dmg: 1 };
    }

    if (enemy.id === "tone_mimic" || enemy.id === "sandhi_specter" || enemy.id === "minimal_shade" || combat.nodeType === "ambush") {
      if (turn % 2 === 0) return { kind: "ambush", label: "Tone Check · -1 HP", dmg: 1 };
      return { kind: "strike", label: "Strike · -1 HP", dmg: 1 };
    }

    return turn % 2 === 1
      ? { kind: "ambush", label: "Tone Check · -1 HP", dmg: 1 }
      : { kind: "strike", label: "Strike · -1 HP", dmg: 1 };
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

  var PINYIN_VOWELS = "aāáǎàeēéěèiīíǐìoōóǒòuūúǔùüǖǘǚǜ";
  var PINYIN_SYL_RE_SRC = "(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?[" + PINYIN_VOWELS + "]+(?:ng(?![" + PINYIN_VOWELS + "])|n(?![" + PINYIN_VOWELS + "]))?(?:r(?![" + PINYIN_VOWELS + "]))?";
  var TONE_GUIDE_LABELS = ["T0 Neutral", "T1 High", "T2 Rise", "T3 Dip", "T4 Fall"];

  var GLOSS_FALLBACK_DICT = {
    "的": { p: "de", m: "'s / of" },
    "了": { p: "le", m: "done / now" },
    "吗": { p: "ma", m: "yes-no?" },
    "呢": { p: "ne", m: "and…?" },
    "吧": { p: "ba", m: "let's / right?" },
    "过": { p: "guo", m: "have ever" },
    "着": { p: "zhe", m: "-ing state" },
    "得": { p: "de", m: "degree" },
    "地": { p: "de", m: "-ly" },
    "们": { p: "men", m: "(plural)" },
    "很": { p: "hěn", m: "very" },
    "太": { p: "tài", m: "too / so" },
    "不": { p: "bù", m: "not" },
    "没": { p: "méi", m: "didn't / no" },
    "也": { p: "yě", m: "also" },
    "都": { p: "dōu", m: "all / both" },
    "在": { p: "zài", m: "at / -ing" },
    "是": { p: "shì", m: "am / is / are" },
    "有": { p: "yǒu", m: "have / there is" },
    "和": { p: "hé", m: "and" },
    "跟": { p: "gēn", m: "with" },
    "对": { p: "duì", m: "to / correct" },
    "把": { p: "bǎ", m: "(object)" },
    "被": { p: "bèi", m: "by (passive)" },
    "比": { p: "bǐ", m: "than" },
    "就": { p: "jiù", m: "then / right away" },
    "才": { p: "cái", m: "only then" },
    "再": { p: "zài", m: "again" },
    "又": { p: "yòu", m: "again (past)" },
    "我": { p: "wǒ", m: "I / me" },
    "你": { p: "nǐ", m: "you" },
    "他": { p: "tā", m: "he / him" },
    "她": { p: "tā", m: "she / her" },
    "它": { p: "tā", m: "it" },
    "这": { p: "zhè", m: "this" },
    "那": { p: "nà", m: "that" },
    "哪": { p: "nǎ", m: "which" },
    "一": { p: "yī", m: "one" },
    "二": { p: "èr", m: "two" },
    "两": { p: "liǎng", m: "two (pair)" },
    "三": { p: "sān", m: "three" },
    "四": { p: "sì", m: "four" },
    "五": { p: "wǔ", m: "five" },
    "六": { p: "liù", m: "six" },
    "七": { p: "qī", m: "seven" },
    "八": { p: "bā", m: "eight" },
    "九": { p: "jiǔ", m: "nine" },
    "十": { p: "shí", m: "ten" },
    "个": { p: "gè", m: "(unit)" },
    "本": { p: "běn", m: "(book unit)" },
    "杯": { p: "bēi", m: "cup of" },
    "件": { p: "jiàn", m: "(item/shirt)" },
    "条": { p: "tiáo", m: "(long unit)" },
    "张": { p: "zhāng", m: "(flat unit) / Zhang" },
    "只": { p: "zhī", m: "for animals" },
    "辆": { p: "liàng", m: "(vehicle unit)" },
    "块": { p: "kuài", m: "yuan / piece" },
    "岁": { p: "suì", m: "years old" },
    "点": { p: "diǎn", m: "o'clock" },
    "分": { p: "fēn", m: "minute / point" },
    "饭": { p: "fàn", m: "meal / rice" },
    "面": { p: "miàn", m: "noodles / side" },
    "汉": { p: "hàn", m: "Chinese (Han)" },
    "见": { p: "jiàn", m: "see / meet" },
    "王": { p: "Wáng", m: "Wang (surname)" },
    "李": { p: "Lǐ", m: "Li (surname)" },
    "年": { p: "nián", m: "year" },
    "月": { p: "yuè", m: "month" },
    "日": { p: "rì", m: "day" },
    "天": { p: "tiān", m: "day / sky" },
    "上": { p: "shàng", m: "on / up" },
    "下": { p: "xià", m: "under / down" },
    "里": { p: "lǐ", m: "inside" },
    "外": { p: "wài", m: "outside" },
    "前": { p: "qián", m: "front / before" },
    "后": { p: "hòu", m: "behind / after" },
    "儿": { p: "r", m: "(erhua)" },
    "请": { p: "qǐng", m: "please" },
    "会": { p: "huì", m: "can / will" },
    "能": { p: "néng", m: "can / able" },
    "要": { p: "yào", m: "want / will" },
    "想": { p: "xiǎng", m: "want / think" },
    "给": { p: "gěi", m: "give / for" },
    "到": { p: "dào", m: "to / arrive" },
    "从": { p: "cóng", m: "from" },
    "向": { p: "xiàng", m: "toward" },
    "离": { p: "lí", m: "away from" },
    "最": { p: "zuì", m: "most" },
    "更": { p: "gèng", m: "even more" },
    "真": { p: "zhēn", m: "really" },
    "还": { p: "hái", m: "still / also" },
    "别": { p: "bié", m: "don't!" },
    "先": { p: "xiān", m: "first" },
    "然后": { p: "ránhòu", m: "then" },
    "因为": { p: "yīnwèi", m: "because" },
    "所以": { p: "suǒyǐ", m: "so / therefore" },
    "虽然": { p: "suīrán", m: "although" },
    "但是": { p: "dànshì", m: "but" },
    "如果": { p: "rúguǒ", m: "if" },
    "不但": { p: "búdàn", m: "not only" },
    "而且": { p: "érqiě", m: "but also" },
    "一边": { p: "yìbiān", m: "while" },
    "越来越": { p: "yuèláiyuè", m: "more & more" },
    "还是": { p: "háishi", m: "or (question)" },
    "或者": { p: "huòzhě", m: "or (statement)" },
    "除了": { p: "chúle", m: "besides / except" },
    "没有": { p: "méiyǒu", m: "don't have" },
    "我们": { p: "wǒmen", m: "we / us" },
    "你们": { p: "nǐmen", m: "you (pl.)" },
    "他们": { p: "tāmen", m: "they / them" },
    "她们": { p: "tāmen", m: "they (fem.)" },
    "这个": { p: "zhège", m: "this one" },
    "那个": { p: "nàge", m: "that one" },
    "一个": { p: "yígè", m: "one (item)" },
    "这里": { p: "zhèlǐ", m: "here" },
    "那里": { p: "nàlǐ", m: "there" },
    "这儿": { p: "zhèr", m: "here" },
    "那儿": { p: "nàr", m: "there" },
    "哪儿": { p: "nǎr", m: "where" },
    "好": { p: "hǎo", m: "good" },
    "去": { p: "qù", m: "go" },
    "来": { p: "lái", m: "come" },
    "回": { p: "huí", m: "return" },
    "看": { p: "kàn", m: "look / read" },
    "听": { p: "tīng", m: "listen" },
    "说": { p: "shuō", m: "speak" },
    "吃": { p: "chī", m: "eat" },
    "喝": { p: "hē", m: "drink" },
    "买": { p: "mǎi", m: "buy" },
    "做": { p: "zuò", m: "do / make" },
    "人": { p: "rén", m: "person" },
    "家": { p: "jiā", m: "home / family" },
    "书": { p: "shū", m: "book" },
    "水": { p: "shuǐ", m: "water" },
    "茶": { p: "chá", m: "tea" },
    "钱": { p: "qián", m: "money" },
    "热": { p: "rè", m: "hot" },
    "冷": { p: "lěng", m: "cold" },
    "大": { p: "dà", m: "big" },
    "小": { p: "xiǎo", m: "small" },
    "多": { p: "duō", m: "many / much" },
    "少": { p: "shǎo", m: "few / little" },
    "关": { p: "guān", m: "close" },
    "开": { p: "kāi", m: "open / drive" },
    "坐": { p: "zuò", m: "sit / take" },
    "住": { p: "zhù", m: "live" },
    "写": { p: "xiě", m: "write" },
    "读": { p: "dú", m: "read aloud" }
  };

  var BEGINNER_GRAMMAR_TIPS = {
    "是": "Links two nouns ('A is B'): 我是学生. Never use 是 before plain adjectives — use 很 instead (她很好).",
    "的": "Possessive & modifier particle linking A to noun B: 我的书 (my book), 漂亮的衣服 (pretty clothes).",
    "了": "Marks a completed action after a verb (我吃了饭) or a new situation/change at the end of a sentence (下雨了).",
    "吗": "Attach 吗 to the end of any statement to turn it into a yes-no question (你是学生 → 你是学生吗？).",
    "呢": "Sentence-final 呢 bounces a question back ('and how about…?') or asks where something is (我的书呢？).",
    "吧": "Softens suggestions or guesses at sentence end: 我们走吧 (Let's go!) / 你是老师吧 (You're a teacher, right?).",
    "在": "Marks location before a verb (我在家吃饭) or an ongoing action (他在看书 = He is reading).",
    "有": "Means 'to have' (我有一本书) or 'there is' (桌子上有一本书). Always negate with 没有, never 不有.",
    "没有": "Negates possession (没有钱 = have no money) and past actions (昨天没有下雨 = it didn't rain yesterday).",
    "会": "Learned skill ('know how to': 我会说汉语) or expected future ('will': 明天会下雨).",
    "能": "Physical ability, circumstance, or permission ('can / be able to': 我能帮你 = I can help you).",
    "要": "Expresses 'want to', 'need to', or 'going to': 我要买水果 / 明天要下雨.",
    "想": "Polite 'would like to' before a verb (我想喝茶), or 'to think / miss someone'.",
    "很": "Before an adjective, 很 works as a natural linking word (今天天气很好), not always an emphatic 'very'.",
    "太": "Pairs with 了 in 太 + Adj + 了 for 'too…' or enthusiastic 'so…!': 太好了 (wonderful!), 太贵了 (too expensive!).",
    "不": "Negates present, future, habits, and adjectives (不去, 不热) — use 没 for past actions and 有.",
    "没": "Negates past actions (没去 = didn't go) and 有 (没有) — never pair 没 with 是.",
    "也": "Means 'also / too' and always goes BEFORE the verb or adjective: 我也是学生 (never after).",
    "都": "Means 'all / both' and always goes BEFORE the verb or adjective: 我们都是学生.",
    "和": "Joins nouns or pronouns (我和你, 茶和咖啡) — never use 和 to connect two full clauses.",
    "跟": "Means 'with' or 'and': 我跟朋友去商店 (I go to the store with a friend).",
    "对": "Preposition 'toward / for' (对身体很好 = good for health) or adjective 'correct'.",
    "把": "Fronts a specific object to highlight its result: S + 把 + Obj + Verb + Result (请把窗户关好).",
    "被": "Passive voice ('was done by'): Receiver + 被 + Doer + Verb + Result (蛋糕被弟弟吃完了).",
    "比": "Comparison pattern: A 比 B + Adj (今天比昨天冷 = Today is colder than yesterday) — skip 很 before the Adj!",
    "因为": "Pairs with 所以: 因为…, 所以… (Because…, therefore…). Keep both halves in Mandarin.",
    "所以": "Follows 因为 to state the result: 因为下雨，所以我没去 (Because it rained, I didn't go).",
    "虽然": "Pairs with 但是: 虽然…, 但是… (Although…, yet…). Mandarin uses both halves together.",
    "但是": "Follows 虽然 for contrast ('but / however'): 虽然很贵，但是很好吃.",
    "不但": "Pairs with 而且: 不但…, 而且… (Not only…, but also…): 这里不但安静，而且漂亮.",
    "而且": "Follows 不但 to add a second point: 不但便宜，而且新鲜 (not only cheap, but also fresh).",
    "如果": "Pairs with 就 for conditionals: 如果…, 就… (If…, then…): 如果不下雨，我们就去.",
    "就": "Marks 'then' (after 如果), or an action happening earlier/faster than expected (吃完就走).",
    "才": "Marks an action happening later or taking longer than expected (八点半才到) — contrast with 就.",
    "先": "Pairs with 然后 for ordered steps: 先 A，然后 B ('First do A, then do B').",
    "然后": "Follows 先 to introduce the next step: 先吃饭，然后做作业 ('First eat, then do homework').",
    "一边": "Simultaneous actions: 一边 A，一边 B (一边听音乐，一边做饭 = listening to music while cooking).",
    "过": "Verb + 过 expresses past life experience ('have ever done'): 我去过北京.",
    "着": "Verb + 着 shows a continuing state or posture: 门开着 (the door is open), 穿着衣服.",
    "得": "Verb + 得 + description tells how well an action is performed: 他汉语说得很好.",
    "地": "Adj + 地 + Verb turns an adjective into an '-ly' adverb: 认真地学习 (study earnestly).",
    "越来越": "越来越 + Adj/mental verb means 'more and more': 天气越来越暖和了.",
    "还是": "Means 'or' in choice questions (喝茶还是咖啡？) — use 或者 in statements.",
    "或者": "Means 'or' in statements (喝茶或者咖啡都可以) — use 还是 in questions.",
    "除了": "除了 X (以外), 还/也… = 'besides X, also…'; with 都… = 'except for X, all…'.",
    "两": "Use 两 (not 二) before measure words (两个人, 两本书); use 二 for counting and numbers (十二).",
    "别": "Imperative 'don't!' for commands or friendly advice: 别忘了! (Don't forget!).",
    "再": "Means 'again' for future/planned actions (明天再来) — contrast with 又 for past actions.",
    "又": "Means 'again' for actions that already happened (今天又下雨了) — contrast with 再 for future.",
    "个": "General measure word 个 (gè) bridges numbers/这/那 to nouns: 一个人, 这个苹果.",
    "本": "Measure word 本 (běn) counts bound items like books and notebooks: 一本书, 两本词典.",
    "杯": "Measure word 杯 (bēi) counts cups or glasses of drinks: 一杯茶, 两杯热咖啡.",
    "件": "Measure word 件 (jiàn) counts upper-body clothes and matters/events: 一件衣服, 这件事.",
    "条": "Measure word 条 (tiáo) counts long, narrow, or winding things (pants, fish, rivers, roads): 一条鱼.",
    "张": "Measure word 张 (zhāng) counts flat surfaces or sheets (tables, tickets, paper, beds): 一张桌子.",
    "只": "Measure word 只 (zhī) counts small animals, birds, or one of a pair: 一只小猫, 两只狗.",
    "辆": "Measure word 辆 (liàng) counts wheeled vehicles (cars, bikes, buses): 一辆出租车."
  };

  var MEASURE_WORDS_LIST = ["本", "杯", "件", "条", "张", "只", "辆", "个"];

  function detectSyllableTone(syl) {
    var s = String(syl || "");
    if (/[āēīōūǖ]/i.test(s)) return 1;
    if (/[áéíóúǘ]/i.test(s)) return 2;
    if (/[ǎěǐǒǔǚ]/i.test(s)) return 3;
    if (/[àèìòùǜ]/i.test(s)) return 4;
    return 0;
  }

  function splitPinyinSyllables(pinyin) {
    var py = String(pinyin || "").trim();
    if (!py) return [];
    var re = new RegExp(PINYIN_SYL_RE_SRC, "gi");
    return py.match(re) || [];
  }

  function colorizePairPure(hanzi, pinyin) {
    var h = String(hanzi || "");
    var p = String(pinyin || "");
    if (!p) return { hanziHtml: esc(h), pinyinHtml: esc(p) };
    if (window.NIHAO_HSK_BRIDGE && typeof window.NIHAO_HSK_BRIDGE.colorize === "function") {
      try {
        var bRes = window.NIHAO_HSK_BRIDGE.colorize(h, p);
        if (bRes && typeof bRes.hanziHtml === "string") {
          return {
            hanziHtml: bRes.hanziHtml,
            pinyinHtml: typeof bRes.pinyinHtml === "string" ? bRes.pinyinHtml : esc(p)
          };
        }
      } catch (_) {}
    }
    var syls = splitPinyinSyllables(p);
    var chars = Array.from(h);
    var si = 0;
    var hOut = "";
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      if (!isCjkChar(ch)) {
        hOut += esc(ch);
        continue;
      }
      var t = si < syls.length ? detectSyllableTone(syls[si++]) : 0;
      hOut += '<span class="t' + t + '">' + esc(ch) + '</span>';
    }
    var re = new RegExp(PINYIN_SYL_RE_SRC, "gi");
    var pOut = "";
    var lastIdx = 0;
    var m;
    while ((m = re.exec(p)) !== null) {
      if (m.index > lastIdx) pOut += esc(p.slice(lastIdx, m.index));
      var st = detectSyllableTone(m[0]);
      pOut += '<span class="t' + st + '">' + esc(m[0]) + '</span>';
      lastIdx = m.index + m[0].length;
    }
    if (lastIdx < p.length) pOut += esc(p.slice(lastIdx));
    return { hanziHtml: hOut, pinyinHtml: pOut || esc(p) };
  }

  function formatToneNumbersHtml(hanzi, pinyin) {
    var syls = splitPinyinSyllables(pinyin);
    if (!syls.length) return "";
    var parts = [];
    var maxShow = Math.min(syls.length, 6);
    for (var i = 0; i < maxShow; i++) {
      var syl = syls[i];
      var t = detectSyllableTone(syl);
      var lbl = TONE_GUIDE_LABELS[t] || "T0 Neutral";
      parts.push('<span class="tone-guide-chip t' + t + '">' + esc(syl) + ' <span class="tone-guide-num">(' + esc(lbl) + ')</span></span>');
    }
    return '<div class="fb-tone-guide" aria-label="Tone guide">' + parts.join('<span class="tone-guide-plus">+</span>') + '</div>';
  }

  function shortGlossMeaning(meaning) {
    var raw = String(meaning || "").trim();
    if (!raw) return "";
    var first = raw.split(/[;]/)[0].trim();
    if (first.length > 26) {
      first = first.replace(/\s*\([^)]*\)/g, "").trim();
    }
    var commaParts = first.split(/,\s*/);
    if (commaParts.length > 1 && first.length > 22) {
      first = commaParts[0].trim();
    }
    if (first.length > 26) {
      first = first.slice(0, 24).trim() + "…";
    }
    return first;
  }

  function extractIntelShortMeaning(intelEntry) {
    if (!intelEntry) return "";
    if (intelEntry.m) return String(intelEntry.m).trim();
    var hook = String(intelEntry.hook || "").trim();
    if (!hook) return "";
    var colonIdx = hook.lastIndexOf(":");
    if (colonIdx === -1) return "";
    return hook.slice(colonIdx + 1).trim().replace(/[.。]+$/, "").trim();
  }

  function buildSentenceGlossHtml(sentence, wordMap, highlightHanzi) {
    var text = String(sentence || "").trim();
    if (!text) return "";
    var map = wordMap && typeof wordMap === "object" ? wordMap : Object.create(null);
    var hl = String(highlightHanzi || "").trim();
    var chars = Array.from(text);
    var tokens = [];
    var i = 0;

    while (i < chars.length) {
      if (!isCjkChar(chars[i])) {
        i += 1;
        continue;
      }
      var matched = null;
      var matchedEntry = null;

      // Prioritize exact target word match when aligned at current index
      if (hl && hl.length >= 2 && chars.slice(i, i + Array.from(hl).length).join("") === hl) {
        matched = hl;
        matchedEntry = map[hl] || GLOSS_FALLBACK_DICT[hl] || null;
      }

      // Measure word 只 (zhī) after numeral/demonstrative overrides HSK 3 只 (zhǐ, only)
      if (!matched && chars[i] === "只" && i > 0 && /[一两三四五六七八九十几这那哪每]/.test(chars[i - 1])) {
        matched = "只";
        matchedEntry = { p: "zhī", m: "for animals" };
      }

      if (!matched) {
        var maxLen = Math.min(4, chars.length - i);
        for (var len = maxLen; len >= 1; len--) {
          var cand = chars.slice(i, i + len).join("");
          if (Object.prototype.hasOwnProperty.call(map, cand) && map[cand]) {
            matched = cand;
            matchedEntry = map[cand];
            break;
          }
          if (Object.prototype.hasOwnProperty.call(GLOSS_FALLBACK_DICT, cand)) {
            matched = cand;
            matchedEntry = GLOSS_FALLBACK_DICT[cand];
            break;
          }
        }
      }

      if (matched) {
        tokens.push({ h: matched, entry: matchedEntry });
        i += Array.from(matched).length;
      } else {
        var single = chars[i];
        var intelEntry = (window.NIHAO_HANZI_INTEL && window.NIHAO_HANZI_INTEL[single]) || null;
        var cleanIntelM = extractIntelShortMeaning(intelEntry);
        tokens.push({
          h: single,
          entry: intelEntry ? { p: intelEntry.p || "", m: cleanIntelM } : null
        });
        i += 1;
      }
    }

    if (!tokens.length) return "";

    var chipsHtml = tokens.map(function (tk) {
      var fb = GLOSS_FALLBACK_DICT[tk.h];
      var py = (tk.entry && tk.entry.p) || (fb && fb.p) || "";
      var en = shortGlossMeaning((tk.entry && tk.entry.m) || (fb && fb.m) || "");
      if (!en && fb && fb.m) en = fb.m;
      if (!en && window.NIHAO_HANZI_INTEL && window.NIHAO_HANZI_INTEL[tk.h]) {
        en = shortGlossMeaning(extractIntelShortMeaning(window.NIHAO_HANZI_INTEL[tk.h]));
      }
      var col = colorizePairPure(tk.h, py);
      var isTarget = !!(hl && (tk.h === hl || (hl.length > 1 && hl.indexOf(tk.h) !== -1 && tokens.every(function (x) { return x.h !== hl; }))));
      return (
        '<span class="gloss-chip' + (isTarget ? ' is-target' : '') + '">' +
          '<span class="gloss-zh">' + col.hanziHtml + '</span>' +
          (py ? '<span class="gloss-py">' + col.pinyinHtml + '</span>' : '') +
          (en ? '<span class="gloss-en">' + esc(en) + '</span>' : '') +
        '</span>'
      );
    }).join("");

    return '<div class="gloss-strip" aria-label="Word-by-word breakdown">' + chipsHtml + '</div>';
  }

  var GRAMMAR_TOKEN_COMPOUNDS = [
    "觉得", "记得", "比较", "经过", "不过", "难过", "通过", "现在", "正在",
    "刚才", "别人", "别的", "特别", "时候", "开始", "明白", "意思", "大家",
    "可能", "不会", "一定", "一样", "一般", "一起", "一直", "其实", "其实",
    "所以", "因为", "虽然", "但是", "不但", "而且", "如果", "除了", "还是",
    "或者", "一边", "然后", "没有", "越来越", "非常", "经常", "总是", "了解"
  ];

  function buildGrammarWordMap(explicitWordMap) {
    var dict = Object.create(null);
    var src = explicitWordMap;
    if (!src && window.NIHAO_HSK_BRIDGE && typeof window.NIHAO_HSK_BRIDGE.getAllWordsMap === "function") {
      try { src = window.NIHAO_HSK_BRIDGE.getAllWordsMap(); } catch (_) {}
    }
    var i;
    if (src && typeof src === "object") {
      var ks = Object.keys(src);
      for (i = 0; i < ks.length; i++) {
        if (ks[i]) dict[ks[i]] = true;
      }
    }
    for (i = 0; i < EXTRA_SEGMENT_WORDS.length; i++) {
      dict[EXTRA_SEGMENT_WORDS[i]] = true;
    }
    for (i = 0; i < GRAMMAR_TOKEN_COMPOUNDS.length; i++) {
      dict[GRAMMAR_TOKEN_COMPOUNDS[i]] = true;
    }
    var tipKeys = Object.keys(BEGINNER_GRAMMAR_TIPS);
    for (i = 0; i < tipKeys.length; i++) {
      dict[tipKeys[i]] = true;
    }
    return dict;
  }

  function lookupBeginnerGrammarTip(hanzi, exampleH, isScout, wordMap) {
    var key = String(hanzi || "").trim();
    if (key && Object.prototype.hasOwnProperty.call(BEGINNER_GRAMMAR_TIPS, key)) {
      return BEGINNER_GRAMMAR_TIPS[key];
    }
    var ex = String(exampleH || "").trim();
    if (!ex) return "";

    var dictMap = buildGrammarWordMap(wordMap);
    var toks = tokenizeChinese(ex, dictMap);
    var tokSet = Object.create(null);
    for (var ti = 0; ti < toks.length; ti++) {
      if (toks[ti] && toks[ti].text) tokSet[toks[ti].text] = true;
    }

    // Paired & signature HSK 1-3 patterns inside example sentences (matched on standalone tokens)
    if (tokSet["因为"] && tokSet["所以"]) return "因为…所以…: " + BEGINNER_GRAMMAR_TIPS["因为"];
    if (tokSet["虽然"] && tokSet["但是"]) return "虽然…但是…: " + BEGINNER_GRAMMAR_TIPS["虽然"];
    if (tokSet["不但"] && tokSet["而且"]) return "不但…而且…: " + BEGINNER_GRAMMAR_TIPS["不但"];
    if (tokSet["如果"] && tokSet["就"]) return "如果…就…: " + BEGINNER_GRAMMAR_TIPS["如果"];
    if (tokSet["先"] && tokSet["然后"]) return "先…然后…: " + BEGINNER_GRAMMAR_TIPS["先"];
    if (tokSet["一边"]) return "一边…一边…: " + BEGINNER_GRAMMAR_TIPS["一边"];
    if (tokSet["太"] && tokSet["了"]) return "太…了: " + BEGINNER_GRAMMAR_TIPS["太"];
    if (tokSet["越来越"]) return "越来越: " + BEGINNER_GRAMMAR_TIPS["越来越"];

    var highPriority = ["把", "被", "比", "除了", "还是", "或者", "过", "着", "得", "才", "就", "因为", "虽然", "不但", "如果"];
    for (var hp = 0; hp < highPriority.length; hp++) {
      var tok = highPriority[hp];
      if (tokSet[tok] && BEGINNER_GRAMMAR_TIPS[tok]) {
        return tok + ": " + BEGINNER_GRAMMAR_TIPS[tok];
      }
    }

    // Measure words preceded by a number / demonstrative
    for (var mi = 0; mi < MEASURE_WORDS_LIST.length; mi++) {
      var mw = MEASURE_WORDS_LIST[mi];
      var mwRe = new RegExp("[一二两三四五六七八九十这那哪几每]" + mw);
      if (mwRe.test(ex) && BEGINNER_GRAMMAR_TIPS[mw]) {
        return mw + " (Measure Word): " + BEGINNER_GRAMMAR_TIPS[mw];
      }
    }

    if (isScout) return "";

    var corePatterns = ["吗", "呢", "吧", "在", "没有", "有", "会", "能", "要", "想", "了", "的", "是", "很"];
    for (var cp = 0; cp < corePatterns.length; cp++) {
      var ct = corePatterns[cp];
      if (tokSet[ct] && BEGINNER_GRAMMAR_TIPS[ct]) {
        return ct + ": " + BEGINNER_GRAMMAR_TIPS[ct];
      }
    }
    return "";
  }

  var REALM_ACTS = {
    1: [
      { id: 1, title: "第一站 · 学校 School (F1–F3)", ribbon: "第一站 学校", startFloor: 1, endFloor: 3, y: 2.0 },
      { id: 2, title: "第二站 · 街市 Market (F4–F6)", ribbon: "第二站 街市", startFloor: 4, endFloor: 6, y: 29.2 },
      { id: 3, title: "第三站 · 家宴 Dinner (F7–F10)", ribbon: "第三站 家宴", startFloor: 7, endFloor: 10, y: 59.0 }
    ],
    2: [
      { id: 1, title: "第一站 · 车站 Station (F1–F3)", ribbon: "第一站 车站", startFloor: 1, endFloor: 3, y: 2.0 },
      { id: 2, title: "第二站 · 饭馆 Restaurant (F4–F6)", ribbon: "第二站 饭馆", startFloor: 4, endFloor: 6, y: 29.2 },
      { id: 3, title: "第三站 · 旅行 Travel (F7–F10)", ribbon: "第三站 旅行", startFloor: 7, endFloor: 10, y: 59.0 }
    ],
    3: [
      { id: 1, title: "第一站 · 书院 Academy (F1–F3)", ribbon: "第一站 书院", startFloor: 1, endFloor: 3, y: 2.0 },
      { id: 2, title: "第二站 · 文化 Culture (F4–F6)", ribbon: "第二站 文化", startFloor: 4, endFloor: 6, y: 29.2 },
      { id: 3, title: "第三站 · 大考 Grand Exam (F7–F10)", ribbon: "第三站 大考", startFloor: 7, endFloor: 10, y: 59.0 }
    ]
  };

  function getCanonicalNodeLabel(type, level, bossLevel) {
    var lv = normalizeLevel(bossLevel || level || 1);
    var bossInfo = (REALM_META[lv] && REALM_META[lv].boss) || REALM_META[1].boss;
    if (type === "skirmish") return { title: "对话 Practice", sub: "Warmup · Item", icon: "sword" };
    if (type === "combat") return { title: "挑战 Challenge", sub: "Practice · Item", icon: "sword" };
    if (type === "blitz") return { title: "配对 Match", sub: "6-Pair Speed Blitz · Item", icon: "bolt" };
    if (type === "story") return { title: "故事 Story", sub: "Real Dialogue", icon: "chat" };
    if (type === "elite_forge") return { title: "造句 Sentence", sub: "Hard · Rare Item", icon: "scroll" };
    if (type === "ambush") return { title: "听声 Listen", sub: "Tone Check · Item", icon: "ear" };
    if (type === "treasure") return { title: "宝箱 Treasure", sub: "Rare Item or Rest", icon: "chest" };
    if (type === "mystery") return { title: "奇遇 Event", sub: "Surprise Encounter", icon: "question" };
    if (type === "pact") return { title: "立约 Vow", sub: "Risk & Reward", icon: "pact" };
    if (type === "shrine") return { title: "茶馆 Teahouse", sub: "Rest, Study or Upgrade", icon: "shrine" };
    if (type === "shop") return { title: "书阁 Study", sub: "Free Study Pick", icon: "shop" };
    if (type === "elite") return { title: "高手 Master", sub: "Hard · Rare Item", icon: "flame" };
    if (type === "boss") return { title: bossInfo.name, sub: "Level Boss", icon: "crown" };
    return { title: "房间 Room", sub: "", icon: "sparkle" };
  }

  function getRunTotalFloors(run) {
    if (run && run.map && typeof run.map.totalFloors === "number" && run.map.totalFloors > 0) {
      return run.map.totalFloors;
    }
    if (run && typeof run.baseTotalFloors === "number" && run.baseTotalFloors > 0) {
      return run.baseTotalFloors;
    }
    if (run && run.map && run.map.isEndless && typeof run.map.startFloor === "number" && typeof run.map.cycle === "number") {
      var inferred = run.map.startFloor - (Math.max(1, run.map.cycle) - 1) * 3 - 1;
      if (inferred === 6 || inferred === 10) return inferred;
    }
    if (run && run.map && Array.isArray(run.map.nodes) && run.map.nodes.some(function (n) { return n && n.floor >= 10; })) {
      return 10;
    }
    return 6;
  }

  /**
   * Generates a 10-floor, 23-node, 3-Act Slay-the-Spire branching DAG:
   * 1 -> 2 -> 3 -> 3 -> 3 -> 3 -> 3 -> 2 -> 2 -> 1 (23 nodes, 10 visited).
   */
  function generateRunMap(seed, level, opts) {
    var rng = createRng(seed);
    var lv = normalizeLevel(level);
    var dailyMutId = opts && opts.dailyMutatorId ? opts.dailyMutatorId : null;
    var isBossGauntlet = dailyMutId === "boss_gauntlet";

    var f2Types = shuffle(["blitz", "story"], rng);
    var f3Types = isBossGauntlet
      ? shuffle(["elite_forge", "elite", "treasure"], rng)
      : shuffle(["elite_forge", "ambush", "treasure"], rng);
    var f4Types = shuffle(["shrine", "shop", "pact"], rng);
    var f5Types = isBossGauntlet
      ? shuffle(["elite", "elite_forge", "elite"], rng)
      : shuffle(["elite", "elite_forge", "mystery"], rng);
    var f6Types = shuffle(["blitz", "story", "treasure"], rng);
    var f7Types = isBossGauntlet
      ? shuffle(["elite", "elite_forge", "elite"], rng)
      : shuffle(["ambush", "elite", "pact"], rng);
    var f8Types = shuffle(["shrine", "shop"], rng);
    var f9Types = isBossGauntlet
      ? ["elite", "elite"]
      : shuffle(["elite", "elite_forge"], rng);

    var bossInfo = REALM_META[lv].boss;
    var acts = (REALM_ACTS[lv] || REALM_ACTS[1]).map(function (a) {
      return { id: a.id, title: a.title, ribbon: a.ribbon, startFloor: a.startFloor, endFloor: a.endFloor, y: a.y };
    });

    function nodeLabel(type) {
      return getCanonicalNodeLabel(type, lv);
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
      // Act I (Floors 1-3)
      makeNode("f1_0", 1, 0, 50, 4.5, "skirmish", ["f2_0", "f2_1"]),
      makeNode("f2_0", 2, 0, 31, 13.2, f2Types[0], ["f3_0", "f3_1"]),
      makeNode("f2_1", 2, 1, 69, 13.2, f2Types[1], ["f3_1", "f3_2"]),
      makeNode("f3_0", 3, 0, 20, 21.9, f3Types[0], ["f4_0", "f4_1"]),
      makeNode("f3_1", 3, 1, 50, 21.9, f3Types[1], ["f4_0", "f4_1", "f4_2"]),
      makeNode("f3_2", 3, 2, 80, 21.9, f3Types[2], ["f4_1", "f4_2"]),
      // Act II (Floors 4-6)
      makeNode("f4_0", 4, 0, 20, 33.9, f4Types[0], ["f5_0", "f5_1"]),
      makeNode("f4_1", 4, 1, 50, 33.9, f4Types[1], ["f5_0", "f5_1", "f5_2"]),
      makeNode("f4_2", 4, 2, 80, 33.9, f4Types[2], ["f5_1", "f5_2"]),
      makeNode("f5_0", 5, 0, 20, 42.8, f5Types[0], ["f6_0", "f6_1"]),
      makeNode("f5_1", 5, 1, 50, 42.8, f5Types[1], ["f6_1", "f6_2"]),
      makeNode("f5_2", 5, 2, 80, 42.8, f5Types[2], ["f6_1", "f6_2"]),
      makeNode("f6_0", 6, 0, 20, 51.7, f6Types[0], ["f7_0", "f7_1"]),
      makeNode("f6_1", 6, 1, 50, 51.7, f6Types[1], ["f7_0", "f7_1", "f7_2"]),
      makeNode("f6_2", 6, 2, 80, 51.7, f6Types[2], ["f7_1", "f7_2"]),
      // Act III (Floors 7-10)
      makeNode("f7_0", 7, 0, 20, 63.7, f7Types[0], ["f8_0"]),
      makeNode("f7_1", 7, 1, 50, 63.7, f7Types[1], ["f8_0", "f8_1"]),
      makeNode("f7_2", 7, 2, 80, 63.7, f7Types[2], ["f8_1"]),
      makeNode("f8_0", 8, 0, 31, 72.6, f8Types[0], ["f9_0", "f9_1"]),
      makeNode("f8_1", 8, 1, 69, 72.6, f8Types[1], ["f9_0", "f9_1"]),
      makeNode("f9_0", 9, 0, 31, 81.5, f9Types[0], ["f10_0"]),
      makeNode("f9_1", 9, 1, 69, 81.5, f9Types[1], ["f10_0"]),
      makeNode("f10_0", 10, 0, 50, 92.0, "boss", [])
    ];

    return {
      totalFloors: TOTAL_FLOORS,
      acts: acts,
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
   * Generates a 3-floor Endless Deep Descent loop (Floors 11-13, 14-16 for 10-floor runs; 7-9 for legacy 6-floor saves):
   * Combat/Master -> Teahouse/Shop/Story -> Scaled Cycling Level Boss (+22% HP / cycle).
   */
  function generateEndlessMap(seed, level, cycle, baseFloors) {
    var cyc = Math.max(1, Math.floor(Number(cycle) || 1));
    var lv = normalizeLevel(level);
    var baseTotal = (typeof baseFloors === "number" && baseFloors > 0) ? Math.floor(baseFloors) : TOTAL_FLOORS;
    var rng = createRng(((Number(seed) || 1337) ^ (cyc * 2654435761)) >>> 0);
    var startFloor = baseTotal + (cyc - 1) * 3 + 1;
    var bossLevel = ((lv - 1 + cyc) % 3) + 1;
    var bossInfo = REALM_META[bossLevel].boss;

    var f1Types = rng() < 0.5 ? ["combat", "elite"] : ["elite_forge", "ambush"];
    var f2Types = shuffle(["shrine", "shop", "story"], rng);

    function eLabel(type) {
      if (type === "combat") return { title: "挑战 Challenge", sub: "Endless Practice · Item", icon: "sword" };
      if (type === "blitz") return { title: "配对 Match", sub: "6-Pair Speed Blitz · Item", icon: "bolt" };
      if (type === "elite") return { title: "高手 Master", sub: "Hard · Rare Item", icon: "flame" };
      if (type === "elite_forge") return { title: "造句 Sentence", sub: "Hard · Rare Item", icon: "scroll" };
      if (type === "ambush") return { title: "听声 Listen", sub: "Tone Check · Item", icon: "ear" };
      if (type === "shrine") return { title: "茶馆 Teahouse", sub: "Rest, Study or Upgrade", icon: "shrine" };
      if (type === "shop") return { title: "书阁 Study", sub: "Free Study Pick", icon: "shop" };
      if (type === "story") return { title: "故事 Story", sub: "Real Dialogue", icon: "chat" };
      return { title: bossInfo.name, sub: "Endless Boss · Cycle " + cyc, icon: "crown" };
    }

    function mk(id, floor, col, x, y, type, next, extra) {
      var m = eLabel(type);
      var node = {
        id: id,
        floor: floor,
        col: col,
        x: x,
        y: y,
        type: type,
        title: m.title,
        sub: m.sub,
        icon: m.icon,
        next: next.slice(),
        cleared: false
      };
      if (extra && extra.bossLevel) node.bossLevel = extra.bossLevel;
      return node;
    }

    var p = "e" + cyc + "_";
    var nodes = [
      mk(p + "a0", startFloor, 0, 31, 15, f1Types[0], [p + "b0", p + "b1"]),
      mk(p + "a1", startFloor, 1, 69, 15, f1Types[1], [p + "b1", p + "b2"]),
      mk(p + "b0", startFloor + 1, 0, 20, 45, f2Types[0], [p + "boss"]),
      mk(p + "b1", startFloor + 1, 1, 50, 45, f2Types[1], [p + "boss"]),
      mk(p + "b2", startFloor + 1, 2, 80, 45, f2Types[2], [p + "boss"]),
      mk(p + "boss", startFloor + 2, 0, 50, 78, "boss", [], { bossLevel: bossLevel })
    ];

    return {
      isEndless: true,
      totalFloors: baseTotal,
      cycle: cyc,
      startFloor: startFloor,
      bossLevel: bossLevel,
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

  function calcHankoPower(hankoCount) {
    var count = Math.max(0, Math.floor(Number(hankoCount) || 0));
    var cappedBonus = Math.min(4, Math.floor(count / 10));
    return {
      count: count,
      startShield: count >= 5 ? 1 : 0,
      dmgBonus: cappedBonus,
      bonusDmg: cappedBonus
    };
  }

  /**
   * Pure damage calculator for combat strikes (Balatro additive crit stacking capped at 2.75x, or 3.0x with Mythic/Synergy/Exposed).
   */
  function calcCombatDamage(params) {
    var moveType = params.moveType || "cloze";
    var stance = params.stance || null;
    var relics = params.relics || [];
    var awakenedRelics = params.awakenedRelics || [];
    var pacts = params.pacts || [];
    var combo = Math.max(0, Number(params.combo) || 0);
    var bonusDmg = Math.max(0, Number(params.bonusDmg) || 0);
    var isDue = !!params.isDue;
    var isEcho = !!params.isEcho;
    var isBoss = !!params.isBoss;
    var isElite = !!params.isElite;
    var enemyArmor = Math.max(0, Number(params.enemyArmor) || 0);
    var enemyExposed = !!params.enemyExposed;
    var isPerfectParry = !!params.isPerfectParry;
    var parryElapsedMs = typeof params.parryElapsedMs === "number" ? params.parryElapsedMs : null;
    var isSandhi = !!params.isSandhi;
    var isEchoRetry = !!params.isEchoRetry;
    var canvasScore = typeof params.canvasScore === "number" ? params.canvasScore : null;
    var shield = Math.max(0, Number(params.shield) || 0);
    var shards = Math.max(0, Number(params.shards) || 0);
    var hasCorrectCount = typeof params.correctCount === "number";
    var correctCount = hasCorrectCount ? Math.max(0, Math.floor(params.correctCount)) : 0;
    var riposteCharge = Math.max(0, Number(params.riposteCharge) || 0);
    var blindGamble = !!params.blindGamble;
    var firstTryForge = !!params.firstTryForge;
    var hasRadicalIntel = !!params.hasRadicalIntel;
    var hankoWordReady = !!params.hankoWordReady;
    var dailyMutatorId = params.dailyMutatorId || null;

    var hasRelic = function (id) { return relics.indexOf(id) !== -1; };
    var isAwake = function (id) { return hasRelic(id) && awakenedRelics.indexOf(id) !== -1; };
    var hasPact = function (id) { return pacts.indexOf(id) !== -1; };
    var activeSyns = getActiveSynergies(relics);
    var hasSyn = function (tag) {
      for (var s = 0; s < activeSyns.length; s++) {
        if (activeSyns[s].tag === tag) return true;
      }
      return false;
    };
    var hasMythic = false;
    for (var ri = 0; ri < relics.length; ri++) {
      if (RELICS[relics[ri]] && RELICS[relics[ri]].rarity === "mythic") {
        hasMythic = true;
        break;
      }
    }

    var baseDmg = 18;
    var mult = 1.0;
    var armorFlat = 0;
    var flatBonus = bonusDmg;
    var isCrit = false;
    var isGraze = false;
    var armorBroken = false;
    var armorChipped = false;
    var armorPiercing = false;
    var riposteConsumed = false;
    var hankoSlamTriggered = false;
    var cicadaTriggered = false;
    var doubleStrikeDmg = 0;
    var tags = [];
    var proccedRelics = [];
    var proccedSynergies = [];
    function markRelicProc(id) {
      if (id && proccedRelics.indexOf(id) === -1) proccedRelics.push(id);
    }
    function markSynProc(tag) {
      if (tag && proccedSynergies.indexOf(tag) === -1) proccedSynergies.push(tag);
    }

    if (moveType === "tone_parry") {
      if (hasRelic("tone_echo")) markRelicProc("tone_echo");
      baseDmg = 16 + (hasRelic("tone_echo") ? (isAwake("tone_echo") ? 8 : 4) : 0);
      if (stance === "guard") {
        baseDmg = Math.round(baseDmg * 0.8);
      }
      if (isPerfectParry) {
        mult += 0.25;
        isCrit = true;
        tags.push("PARRY");
        if (hasRelic("resonance_bell")) {
          mult += 0.5;
          armorPiercing = true;
          markRelicProc("resonance_bell");
          tags.push("RIPOSTE +50%");
        }
        if (hasSyn("ear")) {
          flatBonus += 8;
          markSynProc("ear");
          tags.push("RESONANCE +8");
        }
      }
      if (isEchoRetry && isAwake("contour_echo")) {
        mult += 0.25;
        markRelicProc("contour_echo");
        tags.push("ECHO RETRY +25%");
      }
      if (isSandhi && isAwake("sandhi_compass")) {
        flatBonus += 8;
        if (enemyArmor > 0) armorChipped = true;
        markRelicProc("sandhi_compass");
        tags.push("SANDHI +8");
      }
    } else if (moveType === "sentence_forge") {
      baseDmg = stance === "break" ? Math.round(18 * 1.7) : 26;
      if (enemyArmor > 0) {
        armorFlat += 10;
        armorBroken = true;
        tags.push("ARMOR BREAK");
      }
      if (firstTryForge && hasRelic("bamboo_slip")) {
        if (enemyArmor > 0) armorBroken = true;
        markRelicProc("bamboo_slip");
        tags.push("BAMBOO SLIP");
      }
      var clauseNeed = isAwake("clause_cue") ? 2 : 3;
      if (hasRelic("clause_cue") && combo >= clauseNeed) {
        mult += 0.65;
        isCrit = true;
        markRelicProc("clause_cue");
        tags.push("CLAUSE +65%");
      }
      if (hasRelic("sentence_crit") && (isBoss || (isElite && isAwake("sentence_crit")))) {
        mult += 0.75;
        isCrit = true;
        markRelicProc("sentence_crit");
        tags.push(isBoss ? "BOSS +75%" : "ELITE +75%");
      }
    } else if (moveType === "brush_finisher") {
      var effScore = canvasScore == null ? 0 : canvasScore;
      baseDmg = stance === "guard" ? Math.round(20 * 0.65) : 20;
      if (effScore >= 78) {
        mult += 1.5;
        isCrit = true;
        armorBroken = enemyArmor > 0;
        tags.push(stance === "guard" ? "PERFECT SHIELD" : "2.5x CRIT");
      } else if (effScore >= 60) {
        mult += 0.6;
        armorBroken = enemyArmor > 0;
        tags.push(stance === "guard" ? "INK GUARD" : "1.6x SEAL");
      } else {
        mult = 0.5;
        isGraze = true;
        tags.push("GRAZE");
      }
      if (!isGraze && hasPact("no_guide") && effScore >= 60) {
        mult += 0.75;
        isCrit = true;
        tags.push("UNGUIDED +75%");
      }
      if (!isGraze && isAwake("first_stroke_ghost")) {
        flatBonus += 6;
        markRelicProc("first_stroke_ghost");
        tags.push("GHOST +6");
      }
      if (!isGraze && isBoss && dailyMutatorId === "brush_artisan") {
        mult += 0.10;
        tags.push("ARTISAN +10%");
      }
    } else {
      baseDmg = 18;
      if (stance === "break") {
        mult += 0.7;
        if (enemyArmor > 0) {
          armorBroken = true;
          tags.push("ARMOR BREAK");
        }
      }
    }

    if (!isGraze) {
      if (combo >= 3) {
        mult += 0.15;
        tags.push("FOCUS +15%");
      }
      if (isEcho) {
        if (hasRelic("echo_mirror")) {
          var emBonus = isAwake("echo_mirror") ? 0.90 : 0.65;
          mult += emBonus;
          isCrit = true;
          markRelicProc("echo_mirror");
          tags.push("ECHO +" + Math.round(emBonus * 100) + "%");
        } else {
          mult += 0.35;
          tags.push("ECHO +35%");
        }
        if (dailyMutatorId === "rapid_ear") {
          mult += 0.50;
          isCrit = true;
          tags.push("RAPID ECHO +50%");
        }
      }
      if (hasRelic("glass_inkstone") && (stance === "strike" || stance === "break")) {
        var glassAdd = isAwake("glass_inkstone") ? 0.65 : 0.45;
        mult += glassAdd;
        isCrit = true;
        markRelicProc("glass_inkstone");
        tags.push("GLASS +" + Math.round(glassAdd * 100) + "%");
      }
      if (hasRelic("imperial_edict")) {
        var rawFlow = typeof params.edictFlow === "number" ? params.edictFlow : 0;
        if (rawFlow <= 0 && params.lastStance && stance && stance !== params.lastStance) {
          rawFlow = 1;
        }
        var flowStacks = Math.max(0, Math.min(3, Math.floor(rawFlow)));
        if (flowStacks > 0) {
          var perSwap = isAwake("imperial_edict") ? 0.45 : 0.35;
          var maxFlow = isAwake("imperial_edict") ? 1.35 : 1.05;
          var flowAdd = Math.min(maxFlow, +(flowStacks * perSwap).toFixed(4));
          mult += flowAdd;
          isCrit = true;
          markRelicProc("imperial_edict");
          tags.push("EDICT +" + Math.round(flowAdd * 100) + "%");
        }
      }
      if (blindGamble && hasRelic("phoenix_scroll")) {
        var phAdd = isAwake("phoenix_scroll") ? 0.75 : 0.55;
        mult += phAdd;
        isCrit = true;
        markRelicProc("phoenix_scroll");
        tags.push("PHOENIX +" + Math.round(phAdd * 100) + "%");
      }
      if (enemyExposed) {
        mult += 0.35;
        isCrit = true;
        if (enemyArmor > 0) armorChipped = true;
        tags.push("EXPOSED +35%");
      }
      if (dailyMutatorId === "glass_duel") {
        mult += 0.40;
        tags.push("HIGH STAKES +40%");
      }
      if (dailyMutatorId === "blind_mastery") {
        mult += 0.35;
        tags.push("NO PINYIN +35%");
      }
      if (hasPact("blind_hanzi")) {
        mult += 0.30;
        tags.push("VOW +30%");
      }
      if (hasSyn("memory") && (isEcho || isDue)) {
        flatBonus += 5;
        if (enemyArmor > 0) armorChipped = true;
        markSynProc("memory");
        tags.push("MEMORY +5");
      }
      if (hasPact("lapse_bounty") && (isEcho || isDue)) {
        flatBonus += 6;
        tags.push("REVIEW +6");
      }
    }

    var maxMultCap = (hasMythic || enemyExposed || activeSyns.length > 0) ? 3.0 : 2.75;
    var cappedMult = isGraze ? 0.5 : Math.min(maxMultCap, +mult.toFixed(4));
    flatBonus += armorFlat;

    if (isDue && hasRelic("srs_surge")) {
      var srsAdd = isAwake("srs_surge") ? 10 : 5;
      flatBonus += srsAdd;
      markRelicProc("srs_surge");
      tags.push("SRS +" + srsAdd);
    }
    if (combo > 1 && !isGraze) {
      flatBonus += Math.min(10, (combo - 1) * 2);
    }
    if (!isGraze && hasRelic("cinnabar_stamp") && shield > 0) {
      var bashPer = isAwake("cinnabar_stamp") ? 8 : 5;
      var bashDmg = shield * bashPer;
      flatBonus += bashDmg;
      markRelicProc("cinnabar_stamp");
      tags.push("SHIELD BASH +" + bashDmg);
    }
    if (!isGraze && hasRelic("scribes_abacus")) {
      var abCap = isAwake("scribes_abacus") ? 24 : 18;
      var abRaw = hasCorrectCount
        ? (isAwake("scribes_abacus") ? correctCount : Math.floor(correctCount / 2))
        : Math.floor(shards / (isAwake("scribes_abacus") ? 8 : 12));
      var abBonus = Math.min(abCap, abRaw);
      if (abBonus > 0) {
        flatBonus += abBonus;
        markRelicProc("scribes_abacus");
        tags.push("ABACUS +" + abBonus);
      }
    }
    if (!isGraze && riposteCharge > 0) {
      var ripDmg = isAwake("resonance_bell") ? 16 : 10;
      flatBonus += ripDmg;
      riposteConsumed = true;
      if (hasRelic("resonance_bell")) markRelicProc("resonance_bell");
      tags.push("RIPOSTE +" + ripDmg);
    }
    if (!isGraze && isAwake("radical_scout") && hasRadicalIntel) {
      flatBonus += 6;
      markRelicProc("radical_scout");
      tags.push("INSIGHT +6");
    }
    if (!isGraze && isAwake("hanko_bastion") && hankoWordReady && shield >= MAX_SHIELD) {
      flatBonus += 14;
      hankoSlamTriggered = true;
      markRelicProc("hanko_bastion");
      tags.push("SHIELD SLAM +14");
    }

    var dmg = Math.round(baseDmg * cappedMult) + flatBonus;

    if (enemyArmor > 0 && !armorBroken && !armorPiercing) {
      dmg = Math.max(6, Math.round(dmg * 0.6));
      if (isCrit || isPerfectParry) {
        armorChipped = true;
      }
      tags.push("ARMORED");
    } else if (enemyArmor > 0 && armorPiercing) {
      tags.push("PIERCE");
    }

    if (moveType === "tone_parry" && !isEchoRetry && hasRelic("cicada_pitchfork") && parryElapsedMs !== null && parryElapsedMs >= 0) {
      var cicadaWin = isAwake("cicada_pitchfork") ? 1850 : 1500;
      if (parryElapsedMs < cicadaWin) {
        var echoRate = isAwake("cicada_pitchfork") ? 0.65 : 0.50;
        doubleStrikeDmg = Math.max(1, Math.round(dmg * echoRate));
        dmg += doubleStrikeDmg;
        cicadaTriggered = true;
        isCrit = true;
        markRelicProc("cicada_pitchfork");
        tags.push(isAwake("cicada_pitchfork") ? "DOUBLE STRIKE +65%" : "DOUBLE STRIKE +50%");
      }
    }

    return {
      damage: Math.max(1, dmg),
      mult: cappedMult,
      isCrit: isCrit,
      armorBroken: armorBroken,
      armorChipped: armorChipped,
      armorPiercing: armorPiercing,
      riposteConsumed: riposteConsumed,
      hankoSlamTriggered: hankoSlamTriggered,
      cicadaTriggered: cicadaTriggered,
      doubleStrikeDmg: doubleStrikeDmg,
      tags: tags,
      proccedRelics: proccedRelics,
      proccedSynergies: proccedSynergies
    };
  }

  function createDefaultMeta() {
    return {
      version: 1,
      shards: 0,
      upgrades: { maxHp: 0, relicSlots: 0, rerolls: 0 },
      realms: {
        "1": { clears: 0, bestAsc: -1, a5Cleared: false, bestEndless: 0 },
        "2": { clears: 0, bestAsc: -1, a5Cleared: false, bestEndless: 0 },
        "3": { clears: 0, bestAsc: -1, a5Cleared: false, bestEndless: 0 }
      },
      storiesDone: [],
      discoveredRelics: [],
      wonRelics: [],
      dailyClearedDay: "",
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
    base.dailyClearedDay = typeof raw.dailyClearedDay === "string" ? raw.dailyClearedDay : "";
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
            a5Cleared: !!r.a5Cleared,
            bestEndless: Math.max(0, Math.floor(Number(r.bestEndless) || 0))
          };
        }
      });
    }
    function dedupeIds(arr, onlyValidRelics) {
      if (!Array.isArray(arr)) return [];
      var seen = Object.create(null);
      return arr.filter(function (id) {
        var s = String(id || "");
        if (!s || seen[s]) return false;
        if (onlyValidRelics && !RELICS[s]) return false;
        seen[s] = true;
        return true;
      });
    }
    base.storiesDone = dedupeIds(raw.storiesDone, false);
    base.discoveredRelics = dedupeIds(raw.discoveredRelics, true);
    base.wonRelics = dedupeIds(raw.wonRelics, true);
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
    generateEndlessMap: generateEndlessMap,
    getRunTotalFloors: getRunTotalFloors,
    segmentSentenceChunks: segmentSentenceChunks,
    tokenizeChinese: tokenizeChinese,
    buildSentenceGlossHtml: buildSentenceGlossHtml,
    formatToneNumbersHtml: formatToneNumbersHtml,
    lookupBeginnerGrammarTip: lookupBeginnerGrammarTip,
    calcCombatDamage: calcCombatDamage,
    getHankoPower: calcHankoPower,
    pickSmartDistractors: pickSmartDistractors,
    areSynonyms: areSynonyms,
    rollEnemyNextIntent: rollEnemyNextIntent,
    getActiveSynergies: getActiveSynergies,
    getDailyMutator: getDailyMutator,
    getLocalDateKey: getLocalDateKey,
    TOTAL_FLOORS: TOTAL_FLOORS,
    MAX_SHIELD: MAX_SHIELD,
    STANCES: STANCES,
    ENEMY_CRESTS: ENEMY_CRESTS,
    SYNONYM_GROUPS: SYNONYM_GROUPS,
    SYNERGY_DEFS: SYNERGY_DEFS,
    DAILY_MUTATORS: DAILY_MUTATORS,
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
        handleBack: function () { return false; },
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
      openCanvas: function (hanzi, pinyin, meaning) {
        if (api && typeof api.openCanvas === "function") {
          try { api.openCanvas(hanzi, pinyin, meaning); return true; } catch (_) {}
        }
        return false;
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

    function getGrammarTip(hanzi, exampleH, isScout) {
      var b = getBridge();
      if (b && typeof b.getGrammarTip === "function") {
        try {
          var bridgeTip = b.getGrammarTip(hanzi);
          if (bridgeTip) return bridgeTip;
        } catch (_) {}
      }
      return lookupBeginnerGrammarTip(hanzi, exampleH, !!isScout, getAllWordsMap());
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

    function isWordDue(wordOrHanzi) {
      var h = typeof wordOrHanzi === "string" ? wordOrHanzi : (wordOrHanzi && wordOrHanzi.h);
      if (!h) return false;
      var rec = getSrsRecord(h);
      return !!(rec && rec.due <= Date.now());
    }

    function hasAudioForChunk(text) {
      var clean = String(text || "").trim();
      if (!clean) return false;
      if (window.OFFLINE_AUDIO && typeof window.OFFLINE_AUDIO === "object" && Object.keys(window.OFFLINE_AUDIO).length > 0) {
        return !!window.OFFLINE_AUDIO[clean];
      }
      var wordMap = getAllWordsMap();
      return !!wordMap[clean];
    }

    function getHankoPower(hankoCountOverride) {
      var count = 0;
      if (typeof hankoCountOverride === "number") {
        count = hankoCountOverride;
      } else if (safeApi.hanko && typeof safeApi.hanko.count === "function") {
        try { count = Number(safeApi.hanko.count()) || 0; } catch (_) {}
      }
      return calcHankoPower(count);
    }

    function getUnitsForLevel(lv) {
      var targetLv = normalizeLevel(lv);
      var b = getBridge();
      if (b && typeof b.getUnitsForLevel === "function") {
        try {
          var list = b.getUnitsForLevel(targetLv);
          if (Array.isArray(list) && list.length) return list;
        } catch (_) {}
      }
      var words = getLevelWords(targetLv);
      var counts = Object.create(null);
      var order = [];
      for (var i = 0; i < words.length; i++) {
        var u = words[i] && words[i].u;
        if (!u) continue;
        if (!counts[u]) {
          counts[u] = 0;
          order.push(u);
        }
        counts[u] += 1;
      }
      return order.map(function (name) { return { name: name, count: counts[name] }; });
    }

    function isFastFlowEnabled() {
      return safeApi.storageGet(FLOW_MODE_KEY, "1") !== "0";
    }

    function setFastFlowEnabled(on) {
      safeApi.storageSet(FLOW_MODE_KEY, on ? "1" : "0");
    }

    function getTotalMasteredCount() {
      var sum = 0;
      [1, 2, 3].forEach(function (lv) {
        var st = getProgressForLevel(lv);
        if (st && typeof st.done === "number") sum += st.done;
      });
      return sum;
    }

    function getTotalClears() {
      var sum = 0;
      ["1", "2", "3"].forEach(function (k) {
        if (meta.realms[k] && typeof meta.realms[k].clears === "number") sum += meta.realms[k].clears;
      });
      return sum;
    }

    function getUpgradeMilestoneStatus(up, tierIdx) {
      if (!up || !Array.isArray(up.milestones) || tierIdx >= up.milestones.length) {
        return { unlocked: false, label: "", progressText: "" };
      }
      var m = up.milestones[tierIdx];
      var wordsDone = getTotalMasteredCount();
      var clearsDone = getTotalClears();
      var sealsDone = 0;
      if (safeApi.hanko && typeof safeApi.hanko.count === "function") {
        try { sealsDone = Number(safeApi.hanko.count()) || 0; } catch (_) {}
      }
      var ok = false;
      if (typeof m.words === "number" && wordsDone >= m.words) ok = true;
      if (typeof m.clears === "number" && clearsDone >= m.clears) ok = true;
      if (typeof m.seals === "number" && sealsDone >= m.seals) ok = true;
      var prog = "";
      if (typeof m.seals === "number") {
        prog = sealsDone + "/" + m.seals + " 优 · " + wordsDone + "/" + m.words + " words";
      } else if (typeof m.clears === "number") {
        prog = wordsDone + "/" + m.words + " words · " + clearsDone + "/" + m.clears + " clears";
      } else if (typeof m.words === "number") {
        prog = wordsDone + "/" + m.words + " words";
      }
      return { unlocked: ok, label: m.label || "", progressText: prog };
    }

    function enqueueEchoWord(run, hanzi, stage, turnDelayOrSource, maybeSource, missedKind) {
      if (!run || !hanzi) return;
      if (!Array.isArray(run.echoQueue)) run.echoQueue = [];
      var st = Math.max(1, Math.min(3, Number(stage) || 1));
      var turnDelay = 2;
      var source = "scout";
      if (typeof turnDelayOrSource === "string") {
        source = turnDelayOrSource || "scout";
        turnDelay = source === "scout" ? 1 : 2;
      } else {
        turnDelay = Math.max(1, Number(turnDelayOrSource) || 2);
        if (maybeSource) source = maybeSource;
      }
      if (hasRelic(run, "echo_mirror")) {
        turnDelay = Math.max(1, turnDelay - 1);
      }
      if (run.dailyMutatorId === "rapid_ear") {
        turnDelay = 1;
      }
      var dueAt = (run.totalTurns || 0) + turnDelay;
      for (var i = 0; i < run.echoQueue.length; i++) {
        if (run.echoQueue[i].hanzi === hanzi) {
          if (source === "miss") {
            run.echoQueue[i].stage = Math.max(1, Math.min(run.echoQueue[i].stage || 1, st));
            if (missedKind) run.echoQueue[i].missedKind = missedKind;
          } else {
            run.echoQueue[i].stage = Math.max(run.echoQueue[i].stage || 1, st);
          }
          run.echoQueue[i].dueAtTurn = Math.min(run.echoQueue[i].dueAtTurn || dueAt, dueAt);
          if (source) run.echoQueue[i].source = source;
          return;
        }
      }
      if (run.echoQueue.length >= 12) run.echoQueue.shift();
      run.echoQueue.push({
        hanzi: hanzi,
        stage: st,
        dueAtTurn: dueAt,
        source: source,
        missedKind: missedKind || null
      });
    }

    function peekDueEchoEntry(run) {
      if (!run || !Array.isArray(run.echoQueue) || !run.echoQueue.length) return null;
      var nowTurn = run.totalTurns || 0;
      var wordMap = getAllWordsMap();
      for (var i = 0; i < run.echoQueue.length; i++) {
        var e = run.echoQueue[i];
        if (e && e.hanzi && wordMap[e.hanzi] && nowTurn >= (e.dueAtTurn || 0)) return e;
      }
      return null;
    }

    function popDueEchoWord(run, opts) {
      if (!run || !Array.isArray(run.echoQueue) || !run.echoQueue.length) return null;
      var nowTurn = run.totalTurns || 0;
      var avoidHanzi = opts && opts.avoidHanzi ? opts.avoidHanzi : "";
      var requireSentence = !!(opts && opts.requireSentence);
      var wordMap = getAllWordsMap();
      for (var i = 0; i < run.echoQueue.length; i++) {
        var entry = run.echoQueue[i];
        if (!entry || !entry.hanzi) continue;
        if (nowTurn < (entry.dueAtTurn || 0)) continue;
        if (avoidHanzi && entry.hanzi === avoidHanzi && run.echoQueue.length > 1) continue;
        var w = wordMap[entry.hanzi];
        if (!w) {
          run.echoQueue.splice(i, 1);
          i--;
          continue;
        }
        if (requireSentence) {
          var ex = getExample(w);
          if (!ex || extractCjkArray(ex.h).length < 4) continue;
        }
        run.echoQueue.splice(i, 1);
        return {
          word: w,
          stage: entry.stage || 1,
          source: entry.source || "scout",
          missedKind: entry.missedKind || null
        };
      }
      return null;
    }

    function hasDueEchoReady(run) {
      if (!run || !Array.isArray(run.echoQueue) || !run.echoQueue.length) return false;
      var nowTurn = run.totalTurns || 0;
      var wordMap = getAllWordsMap();
      for (var i = 0; i < run.echoQueue.length; i++) {
        var e = run.echoQueue[i];
        if (e && e.hanzi && wordMap[e.hanzi] && nowTurn >= (e.dueAtTurn || 0)) return true;
      }
      return false;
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
              mastered: Array.isArray(p.mastered) ? p.mastered : [],
              dailyNewRemaining: typeof p.dailyNewRemaining === "number" ? p.dailyNewRemaining : Infinity
            };
          }
        } catch (_) {}
      }
      var words = getLevelWords(lv);
      return { due: [], learning: [], fresh: words.slice(), mastered: [], dailyNewRemaining: Infinity };
    }

    function isStandaloneExample(word, ex) {
      if (!word || !word.h || !ex || !ex.h) return false;
      if (ex.h.indexOf(word.h) === -1 || ex.h.length <= word.h.length + 1) return false;
      var b = getBridge();
      if (b && typeof b.isStandaloneInExample === "function") {
        try { return !!b.isStandaloneInExample(word, ex); } catch (_) {}
      }
      return true;
    }

    function formatRadicalCompOnly(intel) {
      if (!intel || !Array.isArray(intel.items) || !intel.items.length) return "";
      var parts = [];
      for (var i = 0; i < intel.items.length; i++) {
        var it = intel.items[i];
        if (!it || !it.comp) continue;
        parts.push((it.ch ? it.ch + " (" : "(") + it.comp + ")");
      }
      return parts.join(" · ");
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

    // Backfill discoveredRelics from any already-equipped relics in saved runs
    ["1", "2", "3"].forEach(function (k) {
      var sr = runsStore.byLevel[k];
      if (sr && Array.isArray(sr.relics)) {
        sr.relics.forEach(function (rid) {
          if (RELICS[rid] && meta.discoveredRelics.indexOf(rid) === -1) {
            meta.discoveredRelics.push(rid);
          }
        });
      }
    });

    var lobbyUi = {
      selectedStyle: "listener",
      selectedAscByLevel: { 1: 0, 2: 0, 3: 0 },
      selectedUnit: "all",
      shrineOpen: false,
      dailyMode: false
    };

    var activeTimers = new Set();
    var storyPlayGen = 0;
    var isPlayingStory = false;
    var activeStoryLineIdx = -1;
    var lastCombatFloatText = null;
    var lastHudFeedback = null;
    var activeCanvasCleanup = null;
    var isArchiveOpen = false;
    var isRelicCodexOpen = false;
    var isSetupSheetOpen = false;
    var isConfirmSheetOpen = false;
    var inspectedMapNodeId = null;

    function setSafeTimeout(fn, ms) {
      var id = setTimeout(function () {
        activeTimers.delete(id);
        fn();
      }, ms);
      activeTimers.add(id);
      return id;
    }

    function clearTimers() {
      activeTimers.forEach(function (id) {
        clearTimeout(id);
      });
      activeTimers.clear();
    }

    function resetStoryPlaybackInContainer(container) {
      if (!container || typeof container.querySelectorAll !== "function") return;
      var lines = container.querySelectorAll(".story-line.active");
      for (var i = 0; i < lines.length; i++) lines[i].classList.remove("active");
      var playBtns = container.querySelectorAll('[data-action="story-play-all"]');
      for (var j = 0; j < playBtns.length; j++) {
        playBtns[j].innerHTML = ico("play") + "<span>Play All</span>";
      }
    }

    function pauseTimers() {
      clearTimers();
      storyPlayGen += 1;
      isPlayingStory = false;
      activeStoryLineIdx = -1;
      safeApi.stopAudio();
      resetStoryPlaybackInContainer(rootEl);
      var sheetBody = document.getElementById("sheetBody");
      if (sheetBody) resetStoryPlaybackInContainer(sheetBody);
    }

    function onVisibilityChange() {
      if (document.hidden) {
        pauseTimers();
      } else {
        resumeParryTimerIfActive();
      }
    }
    document.addEventListener("visibilitychange", onVisibilityChange);

    function saveMeta() {
      safeApi.storageSet(META_STORAGE_KEY, JSON.stringify(meta));
    }

    function saveRuns() {
      safeApi.storageSet(RUN_STORAGE_KEY, JSON.stringify(runsStore));
    }

    function ensureRunSchema(run) {
      if (!run || typeof run !== "object") return run;
      if (!Array.isArray(run.echoQueue)) run.echoQueue = [];
      if (!Array.isArray(run.awakenedRelics)) run.awakenedRelics = [];
      if (!Array.isArray(run.relics)) run.relics = [];
      if (!Array.isArray(run.pacts)) run.pacts = [];
      if (typeof run.endlessCycle !== "number") run.endlessCycle = 0;
      if (typeof run.baseTotalFloors !== "number" || run.baseTotalFloors <= 0) {
        run.baseTotalFloors = getRunTotalFloors(run);
      }
      if (run.treasure === undefined) run.treasure = null;
      if (run.mystery === undefined) run.mystery = null;
      if (run.blitz === undefined) run.blitz = null;
      if (typeof run.focusUnit !== "string" || !run.focusUnit) run.focusUnit = "all";
      if (typeof run.bountyDueHits !== "number") run.bountyDueHits = 0;
      if (run.phase === "treasure" && !run.treasure) run.phase = "map";
      if (run.phase === "mystery" && !run.mystery) run.phase = "map";
      if (run.phase === "blitz" && !run.blitz) run.phase = "map";
      if (run.dailyMutatorId === undefined) run.dailyMutatorId = null;
      run.isDaily = !!run.isDaily;
      if (run.dailyDate === undefined) run.dailyDate = null;
      run.victoryBanked = !!run.victoryBanked;
      if (typeof run.shardsAlreadyBanked !== "number") run.shardsAlreadyBanked = 0;
      run.pendingCleanShield = !!run.pendingCleanShield;
      if (typeof run.srsDueHits !== "number") run.srsDueHits = 0;
      if (typeof run.totalTurns !== "number") {
        run.totalTurns = run.combat ? (Number(run.combat.turn) || 0) : 0;
      }
      if (typeof run.totalShardsEarned !== "number") {
        run.totalShardsEarned = Math.max(0, Number(run.shards) || 0);
      }
      run.shield = Math.max(0, Math.min(MAX_SHIELD, Number(run.shield) || 0));
      if (!run.scoutedWords || typeof run.scoutedWords !== "object") {
        run.scoutedWords = Object.create(null);
      }
      if (run.phase === "combat" && run.hp <= 0) {
        run.hp = 0;
        run.phase = "defeat";
        run.combat = null;
        if (!run.summary) {
          var att = (run.stats && run.stats.attempts) || 0;
          var cor = (run.stats && run.stats.correct) || 0;
          run.summary = {
            bankedShards: 0,
            floorReached: Math.max(1, run.floor || 1),
            accuracy: att > 0 ? Math.round((cor / att) * 100) : 0
          };
        }
      }
      if (run.combat && Array.isArray(run.combat.returnQueue) && run.combat.returnQueue.length) {
        for (var i = 0; i < run.combat.returnQueue.length; i++) {
          var rq = run.combat.returnQueue[i];
          if (rq && rq.hanzi) enqueueEchoWord(run, rq.hanzi, 1, 1, "scout");
        }
        run.combat.returnQueue = [];
      }
      if (run.combat) {
        if (typeof run.combat.nextFinisherAt !== "number") {
          run.combat.nextFinisherAt = getFinisherStep(run);
        }
        if (typeof run.combat.edictFlow !== "number") run.combat.edictFlow = 0;
        if (run.combat.lastStance === undefined) run.combat.lastStance = null;
        if (typeof run.combat.riposteCharge !== "number") run.combat.riposteCharge = 0;
        run.combat.blindGamble = !!run.combat.blindGamble;
        if (typeof run.combat.contourEchoCount !== "number") {
          run.combat.contourEchoCount = run.combat.contourEchoUsed ? 1 : 0;
        }
      }
      if (run.combat && run.combat.enemy) {
        var enObj = run.combat.enemy;
        enObj.exposed = !!enObj.exposed;
        if (enObj.isBoss) {
          var bossDef = (REALM_META[normalizeLevel(enObj.bossLevel || run.level)] || REALM_META[1]).boss;
          if (bossDef) {
            enObj.name = bossDef.name;
            enObj.hanzi = bossDef.hanzi;
          }
        } else if (enObj.id && ENEMY_ARCHETYPES[enObj.id]) {
          enObj.name = ENEMY_ARCHETYPES[enObj.id].name;
          enObj.hanzi = ENEMY_ARCHETYPES[enObj.id].hanzi;
        }
        if (typeof enObj.intent === "string" && enObj.intent.indexOf("Tone Hex") !== -1) {
          enObj.intent = enObj.intent.replace(/Tone Hex/g, "Tone Check");
        }
        if (enObj.nextIntent && typeof enObj.nextIntent.label === "string" && enObj.nextIntent.label.indexOf("Tone Hex") !== -1) {
          enObj.nextIntent.label = enObj.nextIntent.label.replace(/Tone Hex/g, "Tone Check");
        }
        if (!enObj.nextIntent) {
          enObj.nextIntent = rollEnemyNextIntent(run, run.combat);
          enObj.intent = enObj.nextIntent.label;
        }
        if (typeof enObj.prevHp !== "number") {
          enObj.prevHp = enObj.hp;
        }
      }
      if (run.map && Array.isArray(run.map.nodes)) {
        for (var ni = 0; ni < run.map.nodes.length; ni++) {
          var nodeItem = run.map.nodes[ni];
          if (!nodeItem) continue;
          var canonLbl = getCanonicalNodeLabel(nodeItem.type, run.level, nodeItem.bossLevel);
          if (canonLbl && canonLbl.title) {
            nodeItem.title = canonLbl.title;
            if (!run.map.isEndless) nodeItem.sub = canonLbl.sub;
          }
        }
      }
      if (run.map && !run.map.isEndless && Array.isArray(run.map.nodes) && run.map.nodes.length === 23) {
        var f10Node = run.map.nodes[22];
        if (f10Node && f10Node.id === "f10_0" && f10Node.y === 95) {
          var migratedCoords = {
            f1_0: [50, 4.5],
            f2_0: [31, 13.2], f2_1: [69, 13.2],
            f3_0: [20, 21.9], f3_1: [50, 21.9], f3_2: [80, 21.9],
            f4_0: [20, 33.9], f4_1: [50, 33.9], f4_2: [80, 33.9],
            f5_0: [20, 42.8], f5_1: [50, 42.8], f5_2: [80, 42.8],
            f6_0: [20, 51.7], f6_1: [50, 51.7], f6_2: [80, 51.7],
            f7_0: [20, 63.7], f7_1: [50, 63.7], f7_2: [80, 63.7],
            f8_0: [31, 72.6], f8_1: [69, 72.6],
            f9_0: [31, 81.5], f9_1: [69, 81.5],
            f10_0: [50, 92.0]
          };
          for (var mi = 0; mi < run.map.nodes.length; mi++) {
            var mn = run.map.nodes[mi];
            if (mn && migratedCoords[mn.id]) {
              mn.x = migratedCoords[mn.id][0];
              mn.y = migratedCoords[mn.id][1];
            }
          }
        }
      }
      return run;
    }

    function getRun(lv) {
      var key = String(normalizeLevel(lv != null ? lv : currentLevel));
      var r = runsStore.byLevel[key] || null;
      return r ? ensureRunSchema(r) : null;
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
      var pct = Math.floor(ratio * 100);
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

    function isAwakened(run, id) {
      return !!(run && hasRelic(run, id) && Array.isArray(run.awakenedRelics) && run.awakenedRelics.indexOf(id) !== -1);
    }

    function awakenRelic(run, id) {
      if (!run || !RELICS[id] || !hasRelic(run, id)) return false;
      if (!Array.isArray(run.awakenedRelics)) run.awakenedRelics = [];
      if (run.awakenedRelics.indexOf(id) !== -1) return false;
      run.awakenedRelics.push(id);
      return true;
    }

    function recordDiscoveredRelic(id, skipSave) {
      if (!id || !RELICS[id]) return;
      if (!Array.isArray(meta.discoveredRelics)) meta.discoveredRelics = [];
      if (meta.discoveredRelics.indexOf(id) === -1) {
        meta.discoveredRelics.push(id);
        if (!skipSave) saveMeta();
      }
    }

    function recordWonRelics(relicIds) {
      if (!Array.isArray(relicIds)) return;
      if (!Array.isArray(meta.wonRelics)) meta.wonRelics = [];
      for (var i = 0; i < relicIds.length; i++) {
        var id = relicIds[i];
        if (!id || !RELICS[id]) continue;
        recordDiscoveredRelic(id, true);
        if (meta.wonRelics.indexOf(id) === -1) meta.wonRelics.push(id);
      }
    }

    function hasSynergy(run, tag) {
      if (!run) return false;
      var syns = getActiveSynergies(run);
      for (var i = 0; i < syns.length; i++) {
        if (syns[i].tag === tag) return true;
      }
      return false;
    }

    function getFinisherStep(run) {
      var base = hasRelic(run, "ink_shield") ? 2 : 3;
      if (hasSynergy(run, "brush")) base = Math.max(2, base - 1);
      if (run && run.dailyMutatorId === "brush_artisan") base = Math.min(base, 2);
      return Math.max(2, base);
    }

    function getLanternMaxCharges(run) {
      return isAwakened(run, "pinyin_lantern") ? 3 : 2;
    }

    function hasPact(run, id) {
      return !!(run && Array.isArray(run.pacts) && run.pacts.indexOf(id) !== -1);
    }

    function isBlindAlreadyDefault(run) {
      return !!(run && (run.level >= 3 || run.ascension >= 2 || run.dailyMutatorId === "blind_mastery"));
    }

    function getPactDisplay(run, pact) {
      if (!pact) return { id: "", name: "", cost: "", reward: "", icon: "pact" };
      if (pact.id === "blind_hanzi" && isBlindAlreadyDefault(run)) {
        return {
          id: pact.id,
          name: "加难 · Hard Mode Vow",
          cost: "No Pinyin + Tough Rivals (+20% Enemy HP).",
          reward: "+30% DMG on all strikes for the rest of this run.",
          icon: pact.icon
        };
      }
      return pact;
    }

    function getShardMultiplier(run) {
      var ascCfg = getAscConfig(run.ascension);
      var mult = ascCfg.shardMult || 1.0;
      if (hasPact(run, "blind_hanzi")) mult *= 2;
      if (run && run.dailyMutatorId === "blind_mastery") mult *= 2;
      if (run && run.dailyMutatorId === "boss_gauntlet") mult *= 1.5;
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
      if (!run || !run.map || !Array.isArray(run.map.nodes) || !run.map.nodes.length) return [];
      if (!run.currentNodeId) {
        var minFloor = Infinity;
        for (var i = 0; i < run.map.nodes.length; i++) {
          if (run.map.nodes[i].floor < minFloor) minFloor = run.map.nodes[i].floor;
        }
        return run.map.nodes.filter(function (n) { return n.floor === minFloor; }).map(function (n) { return n.id; });
      }
      var cur = getNodeById(run, run.currentNodeId);
      if (!cur || !cur.cleared) return [];
      return cur.next.slice();
    }

    function updateEndlessRecord(run, clearedFloor) {
      if (!run || !(run.endlessCycle > 0)) return;
      var fl = Math.max(0, Number(clearedFloor) || 0);
      if (fl < getRunTotalFloors(run) + 1) return;
      var rk = String(run.level);
      if (!meta.realms[rk]) meta.realms[rk] = { clears: 0, bestAsc: -1, a5Cleared: false, bestEndless: 0 };
      if (fl > (meta.realms[rk].bestEndless || 0)) {
        meta.realms[rk].bestEndless = fl;
        saveMeta();
      }
    }

    // ---------- Start / Complete / Abandon Run ----------
    function startNewRun(lv, styleId, ascLevel, opts) {
      pauseTimers();
      inspectedMapNodeId = null;
      var targetLv = normalizeLevel(lv);
      var lock = getAscensionLockState(targetLv, ascLevel);
      var asc = lock.unlocked ? ascLevel : 0;

      var styleObj = RUN_STYLES[0];
      for (var i = 0; i < RUN_STYLES.length; i++) {
        if (RUN_STYLES[i].id === styleId) { styleObj = RUN_STYLES[i]; break; }
      }

      var isDaily = !!(opts && opts.isDaily);
      var dailyInfo = isDaily ? getDailyMutator(opts && opts.dailyDate) : null;
      var dailyMutId = dailyInfo ? dailyInfo.id : null;

      var maxHp = getMaxHpForMeta();
      var hankoPower = getHankoPower();
      var startPacts = [];
      if (opts && Array.isArray(opts.pacts)) {
        for (var p = 0; p < opts.pacts.length; p++) {
          if (opts.pacts[p] && startPacts.indexOf(opts.pacts[p]) === -1) {
            startPacts.push(opts.pacts[p]);
          }
        }
      }
      var seed = isDaily
        ? ((dailyInfo.seed ^ (targetLv * 9973)) >>> 0)
        : ((Date.now() ^ ((meta.totalRuns + 1) * 2654435761) ^ (targetLv * 9973)) >>> 0);
      var relicCap = getRelicCapForMeta();
      var startRelics = [styleObj.starterRelic];
      var startShield = hankoPower.startShield;
      var focusUnit = (opts && typeof opts.focusUnit === "string" && opts.focusUnit) ? opts.focusUnit : "all";

      // Apply Daily Seeded Mutator starting modifications
      if (dailyMutId === "twin_relics") {
        relicCap += 1;
        var dailyRng = createRng((seed ^ 0x51f15e) >>> 0);
        var rarePool = DRAFTABLE_RELIC_IDS.filter(function (id) {
          return RELICS[id] && RELICS[id].rarity === "rare" && startRelics.indexOf(id) === -1;
        });
        var pickedRares = shuffle(rarePool, dailyRng).slice(0, 2);
        for (var tr = 0; tr < pickedRares.length; tr++) {
          startRelics.push(pickedRares[tr]);
        }
      } else if (dailyMutId === "glass_duel") {
        maxHp = Math.max(2, maxHp - 1);
      } else if (dailyMutId === "gold_abacus") {
        startShield = Math.min(MAX_SHIELD, startShield + 1);
        if (startRelics.indexOf("scribes_abacus") === -1) {
          startRelics.push("scribes_abacus");
        }
        var schRng = createRng((seed ^ 0x7a11c3) >>> 0);
        var schPool = DRAFTABLE_RELIC_IDS.filter(function (id) {
          return RELICS[id] && RELICS[id].rarity === "rare" && startRelics.indexOf(id) === -1;
        });
        var schPick = shuffle(schPool, schRng)[0];
        if (schPick) startRelics.push(schPick);
      }
      if (startRelics.length > relicCap) relicCap = startRelics.length;

      var run = {
        id: (isDaily ? "daily_" + dailyInfo.date + "_" : "run_") + Date.now() + "_" + targetLv,
        level: targetLv,
        ascension: asc,
        style: styleObj.id,
        focusUnit: focusUnit,
        seed: seed,
        isDaily: isDaily,
        dailyDate: dailyInfo ? dailyInfo.date : null,
        dailyMutatorId: dailyMutId,
        endlessCycle: 0,
        victoryBanked: false,
        shardsAlreadyBanked: 0,
        pendingCleanShield: false,
        srsDueHits: 0,
        bountyDueHits: 0,
        hp: maxHp,
        maxHp: maxHp,
        shield: startShield,
        shards: 0,
        totalShardsEarned: 0,
        bonusDmg: hankoPower.bonusDmg,
        hankoPowerAtStart: hankoPower,
        relics: startRelics,
        awakenedRelics: [],
        relicCap: relicCap,
        rerollsLeft: getRerollsForMeta(),
        pacts: startPacts,
        secondBrushUsed: false,
        lanternFloorUsed: 0,
        lanternFloorNum: 0,
        scoutedWords: Object.create(null),
        echoQueue: [],
        totalTurns: 0,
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
        map: generateRunMap(seed, targetLv, { dailyMutatorId: dailyMutId }),
        baseTotalFloors: TOTAL_FLOORS,
        currentNodeId: null,
        prevClearedNodeId: null,
        visitedNodeIds: [],
        floor: 0,
        phase: "map", // "map" | "combat" | "blitz" | "relic_draft" | "story" | "pact" | "shrine" | "shop" | "treasure" | "mystery" | "victory" | "defeat"
        combat: null,
        blitz: null,
        draft: null,
        story: null,
        pactRoom: null,
        shrine: null,
        shop: null,
        treasure: null,
        mystery: null,
        summary: null
      };

      for (var dr = 0; dr < startRelics.length; dr++) {
        recordDiscoveredRelic(startRelics[dr], true);
      }
      meta.totalRuns += 1;
      saveMeta();
      setRun(run, targetLv);
      safeApi.haptic("ok");
      safeApi.refreshBadges();
      render();
    }

    function finishNodeAndReturnToMap(run, nextPhaseOverride) {
      if (!run) return;
      var node = getNodeById(run, run.currentNodeId);
      if (node) {
        node.cleared = true;
        run.prevClearedNodeId = node.id;
        updateEndlessRecord(run, node.floor);
      }
      run.combat = null;
      run.blitz = null;
      run.story = null;
      run.pactRoom = null;
      run.shrine = null;
      run.shop = null;
      run.treasure = null;
      run.mystery = null;
      run.draft = null;
      run.phase = nextPhaseOverride || "map";
      saveRuns();
      render();
    }

    function triggerDefeat(run, fatalWord) {
      pauseTimers();
      if (!run) return;
      if (fatalWord && fatalWord.h) recordMissedWord(run, fatalWord);

      run.hp = 0;
      run.phase = "defeat";
      run.combat = null;
      run.blitz = null;
      run.summary = {
        wasEndless: run.endlessCycle > 0,
        victoryPreserved: !!run.victoryBanked,
        floorReached: Math.max(1, run.floor || 1),
        wordsReviewed: run.stats.correct || 0,
        accuracy: run.stats.attempts > 0 ? Math.round((run.stats.correct / run.stats.attempts) * 100) : 0
      };
      // Clear active slot only when user exits Defeat screen or retries so refresh keeps the Defeat Codex visible!
      saveRuns();
      safeApi.playSfx("hurt");
      safeApi.haptic("err");
      safeApi.refreshBadges();
      render();
    }

    function triggerVictory(run, extraInfo) {
      pauseTimers();
      if (!run) return;
      var bossNode = getNodeById(run, run.currentNodeId);
      if (bossNode) {
        bossNode.cleared = true;
        run.prevClearedNodeId = bossNode.id;
      }

      if (run.combat && run.combat.missesInRoom === 0 && hasRelic(run, "clean_room")) {
        if (run.hp < run.maxHp) run.hp = Math.min(run.maxHp, run.hp + 1);
        else run.shield = Math.min(MAX_SHIELD, (run.shield || 0) + 1);
        if (isAwakened(run, "clean_room")) run.pendingCleanShield = true;
      }

      var isEndlessBoss = run.endlessCycle > 0;
      var ascCfg = getAscConfig(run.ascension);
      var xpMult = ascCfg.shardMult || 1.0;
      var realmKey = String(run.level);
      var r = meta.realms[realmKey] || { clears: 0, bestAsc: -1, a5Cleared: false, bestEndless: 0 };

      var unlockedNewAsc = false;
      var earnedCert = false;
      var dailyBonus = null;
      var xpGain = 0;

      if (!run.victoryBanked) {
        run.victoryBanked = true;
        r.clears += 1;
        unlockedNewAsc = run.ascension > r.bestAsc;
        if (run.ascension > r.bestAsc) r.bestAsc = run.ascension;
        if (run.ascension === 5 && !r.a5Cleared) {
          r.a5Cleared = true;
          earnedCert = true;
        }

        xpGain = Math.round((35 + run.ascension * 10) * xpMult);
        if (run.isDaily) {
          var dKey = run.dailyDate || getLocalDateKey();
          if (meta.dailyClearedDay !== dKey) {
            meta.dailyClearedDay = dKey;
            xpGain += 35;
            dailyBonus = { xp: 35, date: dKey };
          }
        }
      } else {
        xpGain = Math.round((25 + run.endlessCycle * 5) * xpMult);
      }

      var runTotalFloors = getRunTotalFloors(run);
      if (isEndlessBoss && run.floor >= runTotalFloors + 1) {
        r.bestEndless = Math.max(r.bestEndless || 0, run.floor);
      }

      meta.realms[realmKey] = r;
      recordWonRelics(run.relics);
      saveMeta();

      safeApi.earnXp(
        xpGain,
        "+" + xpGain + " XP · " + (isEndlessBoss ? ("Endless Floor " + run.floor + " Cleared!") : "Realm Cleared!"),
        rootEl,
        "run_clear_" + run.id + "_c" + (run.endlessCycle || 0)
      );
      safeApi.burstConfetti();
      safeApi.haptic("celebrate");
      safeApi.playSfx("win");

      run.phase = "victory";
      run.combat = null;
      run.blitz = null;
      run.summary = {
        dailyBonus: dailyBonus,
        isEndlessVictory: isEndlessBoss,
        floorReached: Math.max(runTotalFloors, run.floor || runTotalFloors),
        solvedSentence: (extraInfo && extraInfo.solvedSentence) || null,
        wordsReviewed: run.stats.correct || 0,
        xpGain: xpGain,
        unlockedNewAsc: unlockedNewAsc,
        earnedCert: earnedCert,
        accuracy: run.stats.attempts > 0 ? Math.round((run.stats.correct / run.stats.attempts) * 100) : 0
      };
      saveRuns();
      safeApi.refreshBadges();
      render();
    }

    function enterEndlessDescent(run) {
      if (!run) return;
      pauseTimers();
      inspectedMapNodeId = null;
      var baseTotal = getRunTotalFloors(run);
      run.baseTotalFloors = baseTotal;
      run.endlessCycle = (run.endlessCycle || 0) + 1;
      // Heal +1 Heart cleanly on entering each Endless cycle while preserving Shield, Items, Awakened+, Vows
      run.hp = Math.min(run.maxHp, Math.max(1, run.hp) + 1);
      run.map = generateEndlessMap(run.seed, run.level, run.endlessCycle, baseTotal);
      run.currentNodeId = null;
      run.prevClearedNodeId = null;
      run.combat = null;
      run.blitz = null;
      run.draft = null;
      run.story = null;
      run.pactRoom = null;
      run.shrine = null;
      run.shop = null;
      run.treasure = null;
      run.mystery = null;
      run.phase = "map";
      safeApi.haptic("celebrate");
      safeApi.showToast("Endless Cycle " + run.endlessCycle + " · Healed +1 Heart!");
      saveRuns();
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

    function filterPoolByFocus(list, focusUnit) {
      if (!Array.isArray(list) || !list.length) return [];
      if (!focusUnit || focusUnit === "all" || focusUnit === "__weak__") return list;
      var matched = list.filter(function (w) { return w && w.u === focusUnit; });
      return matched.length ? matched : list;
    }

    function selectFrontierWord(run, combat, opts) {
      var lv = run.level;
      var requireSentence = !!(opts && opts.requireSentence);
      var avoidHanzi = combat && combat.lastWordHanzi ? combat.lastWordHanzi : "";
      var focusUnit = (run && typeof run.focusUnit === "string") ? run.focusUnit : "all";
      var wordMap = getAllWordsMap();

      // Check run-wide Memory Echo / 2-Turn Revenge Echo queue
      var echoHit = popDueEchoWord(run, { avoidHanzi: avoidHanzi, requireSentence: requireSentence });
      if (echoHit && echoHit.word) {
        return {
          word: echoHit.word,
          bucket: "echo",
          isDue: isWordDue(echoHit.word),
          isEcho: true,
          isRevenge: echoHit.source === "miss",
          missedKind: echoHit.missedKind || null,
          echoStage: echoHit.stage || 1
        };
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

      // Apply Study Focus (Specific Topic/Unit or Weak/Due Focus)
      if (focusUnit && focusUnit !== "all" && focusUnit !== "__weak__") {
        var unitAll = getLevelWords(lv).filter(function (w) { return w && w.u === focusUnit; });
        if (unitAll.length >= 2) {
          dueLearning = dueLearning.filter(function (w) { return w && w.u === focusUnit; });
          fresh = fresh.filter(function (w) { return w && w.u === focusUnit; });
          mastered = mastered.filter(function (w) { return w && w.u === focusUnit; });
          if (!dueLearning.length && !fresh.length && !mastered.length) {
            fresh = unitAll.slice();
          }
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

      // Sort dueCands by earliest overdue timestamp (run-missed words float to the very top)
      var missedSet = Object.create(null);
      if (Array.isArray(run.missedWords)) {
        for (var ms = 0; ms < run.missedWords.length; ms++) {
          if (run.missedWords[ms] && run.missedWords[ms].h) missedSet[run.missedWords[ms].h] = true;
        }
      }
      dueCands = dueCands.slice().sort(function (a, b) {
        var am = missedSet[a.h] ? 0 : 1;
        var bm = missedSet[b.h] ? 0 : 1;
        if (am !== bm) return am - bm;
        var ra = getSrsRecord(a.h);
        var rb = getSrsRecord(b.h);
        var da = ra && typeof ra.due === "number" ? ra.due : Number.MAX_SAFE_INTEGER;
        var db = rb && typeof rb.due === "number" ? rb.due : Number.MAX_SAFE_INTEGER;
        return da - db;
      });

      var isWeakFocus = focusUnit === "__weak__";
      var dueWeight = isWeakFocus ? 0.90 : (hasPact(run, "lapse_bounty") ? 0.78 : 0.62);
      var freshCap = isWeakFocus ? 0.96 : (hasPact(run, "lapse_bounty") ? 0.90 : 0.86);
      var r = Math.random();

      if (r < dueWeight && dueCands.length) {
        var dw = pickOne(dueCands.slice(0, 5));
        return { word: dw, bucket: "due", isDue: isWordDue(dw), isEcho: false, isRevenge: false, echoStage: 0 };
      }
      if (r < freshCap && freshCands.length) {
        var fw = freshCands[0];
        return { word: fw, bucket: "fresh", isDue: isWordDue(fw), isEcho: false, isRevenge: false, echoStage: 0 };
      }
      if (mastCands.length) {
        var mw2 = pickOne(mastCands);
        return { word: mw2, bucket: "mastered", isDue: isWordDue(mw2), isEcho: false, isRevenge: false, echoStage: 0 };
      }
      if (dueCands.length) {
        var dw2 = pickOne(dueCands.slice(0, 5));
        return { word: dw2, bucket: "due", isDue: isWordDue(dw2), isEcho: false, isRevenge: false, echoStage: 0 };
      }
      if (freshCands.length) {
        var fw2 = freshCands[0];
        return { word: fw2, bucket: "fresh", isDue: isWordDue(fw2), isEcho: false, isRevenge: false, echoStage: 0 };
      }

      var allLv = filterCand(filterPoolByFocus(getLevelWords(lv), focusUnit));
      var fbW = pickOne(allLv) || getLevelWords(lv)[0];
      return { word: fbW, bucket: "fallback", isDue: isWordDue(fbW), isEcho: false, isRevenge: false, echoStage: 0 };
    }

    function needsTeachBeforeDamage(run, combat, word) {
      if (!word || !word.h) return false;
      if (run.scoutedWords && run.scoutedWords[word.h]) return false;
      var rec = getSrsRecord(word.h);
      if (rec) return false;
      if (combat && combat.justScouted) return false;
      return true;
    }

    function pickPendingScoutWord(run, combat) {
      if (!run || !combat || combat.justScouted) return null;
      if (hasDueEchoReady(run)) return null;
      var focusUnit = (run && typeof run.focusUnit === "string") ? run.focusUnit : "all";
      var pool = getFrontierPool(run.level);
      if (typeof pool.dailyNewRemaining === "number" && pool.dailyNewRemaining <= 0) return null;
      var freshList = filterPoolByFocus(pool.fresh || [], focusUnit);
      var unseenFresh = freshList.filter(function (w) {
        return needsTeachBeforeDamage(run, combat, w);
      });
      if (!unseenFresh.length) return null;
      var dueList = filterPoolByFocus((pool.due || []).concat(pool.learning || []), focusUnit);
      var dueCount = dueList.length;
      if (focusUnit === "__weak__" && dueCount > 0) return null;
      if (dueCount === 0 || Math.random() < 0.28) {
        return unseenFresh[0];
      }
      return null;
    }

    function spawnEnemyForNode(run, node, typeOverride) {
      var lv = run.level;
      var ascCfg = getAscConfig(run.ascension);
      var totalRunFloors = getRunTotalFloors(run);
      var floorStep = totalRunFloors >= 10 ? 0.06 : 0.08;
      var floorScale = 1 + Math.max(0, Math.min(node.floor, totalRunFloors) - 1) * floorStep;
      var effType = typeOverride || node.type;

      var toughBlindMult = (hasPact(run, "blind_hanzi") && isBlindAlreadyDefault(run)) ? 1.2 : 1.0;
      var dailyHpMult = run.dailyMutatorId === "twin_relics" ? 1.15 : 1.0;
      var endlessMult = run.endlessCycle > 0 ? Math.pow(1.22, run.endlessCycle) : 1.0;

      if (effType === "boss") {
        var bossLv = node.bossLevel ? normalizeLevel(node.bossLevel) : lv;
        var b = REALM_META[bossLv].boss;
        var bossHp = Math.round(b.baseHp * ascCfg.bossHpMult * toughBlindMult * dailyHpMult * endlessMult);
        return {
          id: b.id,
          bossLevel: bossLv,
          name: b.name + (run.endlessCycle > 0 ? (" · ∞" + run.endlessCycle) : ""),
          hanzi: b.hanzi,
          art: b.art,
          subtitle: b.subtitle,
          isBoss: true,
          isElite: false,
          maxHp: bossHp,
          hp: bossHp,
          prevHp: bossHp,
          armor: b.armor || 0,
          maxArmor: b.armor || 0,
          exposed: false,
          phase: 1,
          maxPhases: bossLv === 3 ? 3 : 2,
          sealActive: false,
          sealChar: null,
          isFinalMandate: false,
          mandateDone: false,
          intent: bossLv === 1 ? "Tone Check · -1 HP" : "Strike · -1 HP",
          nextIntent: null,
          icon: "crown",
          forceBlind: bossLv === 3
        };
      }

      var archKey = "tone_mimic";
      if (effType === "skirmish") {
        archKey = lv === 1 ? "tone_mimic" : (lv === 2 ? "sandhi_specter" : "char_twin");
      } else if (effType === "ambush") {
        archKey = Math.random() < 0.5 ? "minimal_shade" : "sandhi_specter";
      } else if (effType === "elite_forge") {
        archKey = lv === 1 ? "measure_golem" : "syntax_weaver";
      } else if (effType === "elite") {
        var elites = lv === 1 ? ["measure_golem", "char_twin", "sandhi_specter"] : ["syntax_weaver", "measure_golem", "sandhi_specter"];
        archKey = pickOne(elites);
      } else {
        var pool = lv === 1
          ? ["tone_mimic", "sandhi_specter", "minimal_shade", "char_twin", "measure_golem"]
          : ["sandhi_specter", "minimal_shade", "char_twin", "measure_golem", "syntax_weaver"];
        archKey = pickOne(pool);
      }

      var tpl = ENEMY_ARCHETYPES[archKey] || ENEMY_ARCHETYPES.tone_mimic;
      var isElite = effType === "elite" || effType === "elite_forge";
      var hpMult = ascCfg.enemyHpMult * floorScale * (isElite ? 1.28 : 1.0) * toughBlindMult * dailyHpMult * endlessMult;
      var maxHp = Math.round(tpl.baseHp * hpMult);
      var armor = tpl.armor || 0;
      if (isElite && armor === 0 && effType === "elite_forge") armor = 2;

      return {
        id: tpl.id,
        name: (isElite ? "高手 " : "") + tpl.name,
        hanzi: tpl.hanzi,
        art: tpl.art || null,
        subtitle: tpl.intentDetail,
        isBoss: false,
        isElite: isElite,
        maxHp: maxHp,
        hp: maxHp,
        prevHp: maxHp,
        armor: armor,
        maxArmor: armor,
        exposed: false,
        phase: 1,
        maxPhases: 1,
        sealActive: false,
        sealChar: null,
        isFinalMandate: false,
        mandateDone: false,
        intent: tpl.intent,
        nextIntent: null,
        icon: tpl.icon,
        forceBlind: !!tpl.forceBlind,
        moves: tpl.moves.slice()
      };
    }

    function startCombatForNode(run, node, opts) {
      var o = opts && typeof opts === "object" ? opts : {};
      var effNodeType = o.enemyTypeOverride || node.type;
      var startShieldBefore = run.shield || 0;
      var startSyns = [];
      var startRelics = [];
      if (hasSynergy(run, "brush")) {
        run.shield = Math.min(MAX_SHIELD, (run.shield || 0) + 1);
        startSyns.push("brush");
      }
      if (run.pendingCleanShield) {
        run.pendingCleanShield = false;
        run.shield = Math.min(MAX_SHIELD, (run.shield || 0) + 1);
        startRelics.push("clean_room");
      }
      var startShGain = Math.max(0, (run.shield || 0) - startShieldBefore);
      if (startShGain > 0 || startSyns.length || startRelics.length) {
        lastHudFeedback = {
          proccedRelics: startRelics,
          proccedSynergies: startSyns,
          hpLost: 0,
          shieldGained: startShGain,
          shieldBroken: false
        };
      }

      var enemy = spawnEnemyForNode(run, node, effNodeType);
      run.mystery = null;
      run.treasure = null;
      run.blitz = null;
      run.phase = "combat";
      run.combat = {
        nodeType: effNodeType,
        bonusRareDraft: !!(o.bonusRareDraft),
        enemy: enemy,
        turn: 0,
        combo: 0,
        nextFinisherAt: getFinisherStep(run),
        missesInRoom: 0,
        contourEchoUsed: false,
        contourEchoCount: 0,
        hankoBastionWords: Object.create(null),
        lastWordHanzi: "",
        justScouted: false,
        justEnteredPhase2: false,
        pendingScout: false,
        selectedStance: null,
        lastStance: null,
        edictFlow: 0,
        riposteCharge: 0,
        blindGamble: false,
        prompt: null,
        feedback: null,
        lanternRevealed: false
      };

      prepareCombatTurn(run);
      saveRuns();
      render();
      autoPlayPromptAudio(run);
    }

    function enterNode(run, nodeId) {
      var node = getNodeById(run, nodeId);
      if (!node) return;
      pauseTimers();
      inspectedMapNodeId = null;
      var prevNode = getNodeById(run, run.currentNodeId);
      if (prevNode && prevNode.cleared) {
        run.prevClearedNodeId = prevNode.id;
      }
      run.currentNodeId = node.id;
      run.floor = node.floor;
      if (run.visitedNodeIds.indexOf(node.id) === -1) run.visitedNodeIds.push(node.id);

      // Reset floor-scoped Pinyin Lantern charges
      if (run.lanternFloorNum !== node.floor) {
        run.lanternFloorNum = node.floor;
        run.lanternFloorUsed = 0;
      }

      safeApi.haptic("tap");
      safeApi.playSfx("node");

      if (node.type === "blitz") {
        openBlitzRoom(run);
        return;
      }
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
      if (node.type === "treasure") {
        openTreasureRoom(run);
        return;
      }
      if (node.type === "mystery") {
        openMysteryRoom(run);
        return;
      }

      // Combat / Skirmish / Ambush / Elite / Boss
      startCombatForNode(run, node);
    }

    function isPromptBlind(run, combat) {
      if (run.ascension >= 2) return true;
      if (run.level >= 2) return true;
      if (run.dailyMutatorId === "blind_mastery") return true;
      if (hasPact(run, "blind_hanzi")) return true;
      if (combat && combat.enemy && combat.enemy.forceBlind) return true;
      if (combat && combat.enemy && combat.enemy.nextIntent && combat.enemy.nextIntent.forceBlind) return true;
      if (combat && combat.enemy && combat.enemy.nextIntent && combat.enemy.nextIntent.kind === "ambush") return true;
      return false;
    }

    function isPromptPinyinHidden(run, combat) {
      if (run.ascension >= 5) return true;
      if (run.level >= 3) return true;
      if (run.ascension >= 2) return true;
      if (run.dailyMutatorId === "blind_mastery") return true;
      if (hasPact(run, "blind_hanzi")) return true;
      if (combat && combat.enemy && combat.enemy.forceBlind) return true;
      if (combat && combat.enemy && combat.enemy.nextIntent && combat.enemy.nextIntent.forceBlind) return true;
      return false;
    }

    function buildToneParryPrompt(run, combat, subtype, opts) {
      var toneMisses = loadToneMisses();
      var lv = run.level;
      var wordMap = getAllWordsMap();
      var stance = opts && opts.stance ? opts.stance : null;

      if (subtype === "tone_minimal") {
        var groups = getMinimalSoundsPool();
        var group = pickOne(groups);
        var items = group && Array.isArray(group.items) ? group.items.slice(0, 3) : [];
        var target = pickOne(items);
        if (target) {
          // Strict 3-word phonetic contrast group — never inject an unrelated 4th word!
          var choices = items.map(function (it) {
            return {
              key: it.hanzi,
              label: it.sound + " · " + it.hanzi,
              sub: it.meaning,
              hanzi: it.hanzi,
              pinyin: it.pinyin
            };
          });
          var minWord = wordMap[target.hanzi] || { h: target.hanzi, p: target.pinyin, m: target.meaning };
          return {
            kind: "tone_parry",
            subkind: "minimal",
            moveType: "tone_parry",
            stance: stance,
            title: "Minimal-Pair Parry",
            promptText: "Listen carefully (" + group.title + ") and pick the matching sound.",
            cue: group.cue || "",
            speakText: target.hanzi,
            answerKey: target.hanzi,
            options: shuffle(choices),
            word: minWord,
            isDue: isWordDue(minWord),
            isEcho: false,
            echoStage: 0,
            isSandhi: false,
            missKey: null,
            audioListening: true,
            timerStarted: false,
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
        var optsArr = [
          { key: "1", label: "1st · Flat ˉ", tone: 1 },
          { key: "2", label: "2nd · Rising ˊ", tone: 2 },
          { key: "3", label: "3rd · Dipping ˇ", tone: 3 },
          { key: "4", label: "4th · Falling ˋ", tone: 4 },
          { key: "0", label: "Neutral · Light", tone: 0 }
        ];
        var singleWord = wordMap[tgt.hanzi] || { h: tgt.hanzi, p: tgt.pinyin, m: tgt.meaning };
        return {
          kind: "tone_parry",
          subkind: "single",
          moveType: "tone_parry",
          stance: stance,
          title: "Tone Ear Parry",
          promptText: "Identify the Mandarin tone you hear.",
          speakText: tgt.speakText || tgt.hanzi,
          answerKey: String(tgt.tone),
          options: optsArr,
          toneInfo: tgt,
          word: singleWord,
          isDue: isWordDue(singleWord),
          isEcho: false,
          echoStage: 0,
          isSandhi: false,
          missKey: "s:" + tgt.tone,
          audioListening: true,
          timerStarted: false,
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

      // If an echo word at Stage 1 matches a pair in the tone bank, surface it for cross-modality Echo recall!
      var matchedEcho = null;
      var targetPair = null;
      if (Array.isArray(run.echoQueue) && run.echoQueue.length && subtype !== "tone_sandhi") {
        var nowT = run.totalTurns || 0;
        for (var eqi = 0; eqi < run.echoQueue.length; eqi++) {
          var eq = run.echoQueue[eqi];
          if (!eq || nowT < (eq.dueAtTurn || 0)) continue;
          var foundPair = pairs.find(function (pp) { return pp.hanzi === eq.hanzi; });
          if (foundPair) {
            targetPair = foundPair;
            matchedEcho = run.echoQueue.splice(eqi, 1)[0];
            break;
          }
        }
      }

      if (!targetPair) {
        var weightedPairs = [];
        for (var i = 0; i < pairs.length; i++) {
          var pItem = pairs[i];
          var pk = "p:" + pItem.t1 + "-" + pItem.t2;
          var mult = (toneMisses[pk] || 0) > 0 ? 4 : 1;
          for (var j = 0; j < mult; j++) weightedPairs.push(pItem);
        }
        targetPair = pickOne(weightedPairs) || pairs[0];
      }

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
      var pairWord = wordMap[targetPair.hanzi] || { h: targetPair.hanzi, p: targetPair.pinyin, m: targetPair.meaning };

      return {
        kind: "tone_parry",
        subkind: subtype === "tone_sandhi" ? "sandhi" : "pair",
        moveType: "tone_parry",
        stance: stance,
        title: subtype === "tone_sandhi" ? "Sandhi Ear Parry" : "Tone Pair Parry",
        promptText: "Listen and parry with the matching 2-syllable tone pattern.",
        speakText: targetPair.hanzi,
        answerKey: targetPair.t1 + "-" + targetPair.t2,
        options: pairOptions,
        pairInfo: targetPair,
        word: pairWord,
        isDue: isWordDue(pairWord),
        isEcho: !!matchedEcho,
        isRevenge: !!(matchedEcho && matchedEcho.source === "miss"),
        echoStage: matchedEcho ? (matchedEcho.stage || 1) : 0,
        isSandhi: isSandhi,
        sandhiNote: sandhiNote,
        missKey: "p:" + targetPair.t1 + "-" + targetPair.t2,
        audioListening: true,
        timerStarted: false,
        shownAt: Date.now()
      };
    }

    function derangeTiles(chunks) {
      var targetClean = chunks.join("");
      var tiles = shuffle(chunks);
      if (tiles.length > 1 && tiles.join("") === targetClean) {
        var swapIdx = -1;
        for (var ti = 1; ti < tiles.length; ti++) {
          if (tiles[ti] !== tiles[0]) {
            swapIdx = ti;
            break;
          }
        }
        if (swapIdx !== -1) {
          var tmp = tiles[0];
          tiles[0] = tiles[swapIdx];
          tiles[swapIdx] = tmp;
        }
      }
      return tiles;
    }

    function buildSentenceForgePrompt(run, combat, opts) {
      var skipScout = !!(opts && opts.skipScout);
      var stance = opts && opts.stance ? opts.stance : null;
      var pick = selectFrontierWord(run, combat, { requireSentence: true });
      var word = pick.word;

      if (!skipScout && needsTeachBeforeDamage(run, combat, word)) {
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
      var tiles = derangeTiles(chunks);

      return {
        kind: "sentence_forge",
        moveType: "sentence_forge",
        stance: stance,
        title: stance === "break" ? "Break · 造句 Sentence Builder" : "造句 Sentence Builder",
        promptText: "Assemble the Mandarin sentence in natural order.",
        meaningCue: ex.m || "",
        example: ex,
        word: word,
        isDue: !!(pick.isDue || isWordDue(word)),
        isEcho: !!pick.isEcho,
        isRevenge: !!pick.isRevenge,
        echoStage: pick.echoStage || 0,
        targetClean: targetClean,
        chunks: chunks,
        tiles: tiles,
        placed: [],
        forgeRetries: 0,
        grammarTip: getGrammarTip(word.h, ex && ex.h) || (function () {
          for (var c = 0; c < chunks.length; c++) {
            var gt = getGrammarTip(chunks[c], ex && ex.h);
            if (gt) return gt;
          }
          return "";
        })(),
        shownAt: Date.now()
      };
    }

    function buildClozeOrMeaningPrompt(run, combat, opts) {
      var forceMeaning = typeof opts === "boolean" ? opts : !!(opts && opts.forceMeaning);
      var skipScout = !!(opts && typeof opts === "object" && opts.skipScout);
      var stance = opts && typeof opts === "object" && opts.stance ? opts.stance : null;
      var forceBlind = !!(opts && typeof opts === "object" && opts.forceBlind);

      var pick = selectFrontierWord(run, combat, { requireSentence: false });
      var word = pick.word;

      if (!skipScout && needsTeachBeforeDamage(run, combat, word)) {
        return {
          kind: "scout",
          word: word,
          example: getExample(word),
          pendingMove: forceMeaning ? "meaning" : "cloze"
        };
      }

      var ex = getExample(word);
      var lvWords = getLevelWords(run.level);
      var distractors = pickSmartDistractors(word, lvWords, 3);

      // Echo escalation & Revenge angle rotation: rotate away from prior missed subkind
      var preferMeaning = forceMeaning || (pick.isEcho && pick.echoStage === 1 && pick.missedKind !== "meaning");
      if (pick.isRevenge && pick.missedKind === "meaning") preferMeaning = false;
      var canCloze = !preferMeaning && isStandaloneExample(word, ex);
      var blind = forceBlind || isPromptBlind(run, combat) || (pick.isEcho && pick.echoStage >= 3);
      var hidePinyin = forceBlind || isPromptPinyinHidden(run, combat) || (pick.isEcho && pick.echoStage >= 3);

      if (canCloze) {
        var blanked = ex.h.split(word.h).join("_____");
        var optsList = shuffle([word].concat(distractors)).map(function (item) {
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
          stance: stance,
          title: stance === "break" ? "Blind Recall Break" : "Context Cloze Strike",
          promptText: "Choose the missing word to complete the sentence.",
          sentence: blanked,
          meaningCue: ex.m || "",
          example: ex,
          word: word,
          isDue: !!(pick.isDue || isWordDue(word)),
          isEcho: !!pick.isEcho,
          isRevenge: !!pick.isRevenge,
          echoStage: pick.echoStage || 0,
          answerKey: word.h,
          options: optsList,
          blind: blind,
          hidePinyin: hidePinyin,
          grammarTip: getGrammarTip(word.h, ex && ex.h),
          shownAt: Date.now()
        };
      }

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
        stance: stance,
        title: stance === "break" ? "Blind Recall Break" : "Meaning Strike",
        promptText: "Select the accurate meaning for this word.",
        word: word,
        example: ex,
        isDue: !!(pick.isDue || isWordDue(word)),
        isEcho: !!pick.isEcho,
        isRevenge: !!pick.isRevenge,
        echoStage: pick.echoStage || 0,
        answerKey: word.h,
        options: meaningOpts,
        blind: blind,
        hidePinyin: hidePinyin,
        grammarTip: getGrammarTip(word.h, ex && ex.h),
        shownAt: Date.now()
      };
    }

    function buildBossSealPrompt(run, combat) {
      var sealChar = combat.enemy.sealChar || pickSealChar(run);
      combat.enemy.sealChar = sealChar;
      var wMap = getAllWordsMap();
      var sealWord = wMap[sealChar] || { h: sealChar, p: "", m: "Boss Exam Character" };
      return {
        kind: "boss_seal",
        moveType: "brush_finisher",
        stance: null,
        title: combat.enemy.isFinalMandate ? "Final Exam Writing" : "Boss Writing Test",
        promptText: "Write 「" + sealChar + "」 cleanly on the Canvas (>=60% to pass, >=78% for 2.5x CRIT).",
        sealChar: sealChar,
        word: sealWord,
        isDue: isWordDue(sealWord),
        isEcho: false,
        echoStage: 0,
        shownAt: Date.now()
      };
    }

    function chooseAutoStance(run, combat) {
      var enemy = combat && combat.enemy;
      if (!enemy) return "strike";
      var intent = enemy.nextIntent || { kind: "strike" };

      // 1. Armored enemy or Fortify -> Break (Sentence Builder shatters Armor!)
      if (enemy.armor > 0 || intent.isFortify) return "break";

      // 2. Heavy blow, Tone Check, or low HP without Shield -> Guard (Tone Parry / Shield)
      if (intent.isHeavy || intent.kind === "ambush" || (run.hp <= 2 && (run.shield || 0) === 0)) {
        return "guard";
      }

      // 3. Rotate angle for Revenge Echoes so missed words come back fresh!
      var dueEcho = peekDueEchoEntry(run);
      if (dueEcho && dueEcho.source === "miss" && dueEcho.missedKind) {
        if (dueEcho.missedKind === "cloze" || dueEcho.missedKind === "meaning") return "break";
        if (dueEcho.missedKind === "sentence_forge") return "strike";
        if (dueEcho.missedKind === "tone_parry") return "strike";
      }

      // 4. Keep variety brisk across turns (Strike -> Guard -> Break; Calligrapher skips auto-Canvas guard every 2nd turn)
      var cycle = (combat.turn || 0) % 3;
      if (cycle === 1) return run.style === "calligrapher" ? "break" : "guard";
      if (cycle === 2) return "break";
      return "strike";
    }

    function prepareCombatTurn(run) {
      var combat = run.combat;
      if (!combat) return;
      combat.feedback = null;
      combat.lanternRevealed = false;
      combat.blindGamble = false;
      combat.selectedStance = null;
      combat.pendingScout = false;
      combat.enemy.prevHp = combat.enemy.hp;

      // Rotate telegraphed enemy intent for this turn
      combat.enemy.nextIntent = rollEnemyNextIntent(run, combat);
      combat.enemy.intent = combat.enemy.nextIntent.label;
      combat.justEnteredPhase2 = false;

      // 1. Mandatory Boss Seal Phase bypasses stance choice automatically
      if (combat.enemy.sealActive) {
        combat.prompt = buildBossSealPrompt(run, combat);
        return;
      }

      // 2. Auto-handle unseen Scout word without extra taps before stance choice
      var scoutWord = pickPendingScoutWord(run, combat);
      if (scoutWord) {
        combat.pendingScout = true;
        combat.justScouted = true;
        combat.prompt = {
          kind: "scout",
          word: scoutWord,
          example: getExample(scoutWord),
          isDue: false
        };
        return;
      }

      // 3. Fast Flow Mode (DEFAULT ON): drop straight into the optimal Mandarin question in 0 extra taps!
      combat.justScouted = false;
      if (isFastFlowEnabled()) {
        var autoStance = chooseAutoStance(run, combat);
        buildPromptForStance(run, autoStance);
        return;
      }

      // Tactical Mode: present the 3-Stance selector
      combat.prompt = null;
    }

    function chooseGuardParrySubtype(run, combat) {
      var enemy = combat.enemy;
      if (enemy.id === "sandhi_specter" || (enemy.isBoss && enemy.id === "serpent" && enemy.phase >= 2)) {
        return "tone_sandhi";
      }
      if (enemy.id === "minimal_shade" || (enemy.isBoss && enemy.id === "emperor_seal" && enemy.phase >= 2)) {
        return "tone_minimal";
      }
      if (enemy.id === "tone_mimic") {
        return combat.turn % 2 === 0 ? "tone_single" : "tone_pair";
      }
      if (combat.nodeType === "ambush") {
        return combat.turn % 3 === 0 ? "tone_minimal" : (combat.turn % 2 === 0 ? "tone_sandhi" : "tone_pair");
      }
      return run.level >= 2 && combat.turn % 2 === 1 ? "tone_sandhi" : "tone_pair";
    }

    function buildPromptForStance(run, combatOrStance, maybeStance) {
      var combat = typeof combatOrStance === "string" ? (run && run.combat) : combatOrStance;
      var stance = typeof combatOrStance === "string" ? combatOrStance : maybeStance;
      if (!combat) return null;
      var enemy = combat.enemy;
      combat.selectedStance = stance;
      var built = null;

      if (stance === "break") {
        if (enemy.armor === 0 && (enemy.id === "char_twin" || (enemy.nextIntent && enemy.nextIntent.forceBlind)) && combat.turn % 2 === 1) {
          built = buildClozeOrMeaningPrompt(run, combat, { skipScout: true, stance: "break", forceBlind: true });
        } else {
          built = buildSentenceForgePrompt(run, combat, { skipScout: true, stance: "break" });
        }
      } else if (stance === "guard") {
        if (run.style === "calligrapher") {
          var guardChar = pickSealChar(run);
          var wMap = getAllWordsMap();
          var guardWord = wMap[guardChar] || { h: guardChar, p: "", m: "Writing Guard Character" };
          built = {
            kind: "guard_seal",
            moveType: "brush_finisher",
            stance: "guard",
            title: "写 Write · 护盾 Shield",
            promptText: "Write 「" + guardChar + "」 cleanly (0.65× DMG · +1 护盾 Shield, +2 vs Heavy or >=78%!).",
            sealChar: guardChar,
            word: guardWord,
            isDue: isWordDue(guardWord),
            isEcho: false,
            echoStage: 0,
            shownAt: Date.now()
          };
        } else {
          var subtype = chooseGuardParrySubtype(run, combat);
          built = buildToneParryPrompt(run, combat, subtype, { stance: "guard" });
        }
      } else {
        // Default: Strike stance (Cloze / Meaning)
        var forceMeaning = combat.turn % 3 === 2;
        built = buildClozeOrMeaningPrompt(run, combat, { skipScout: true, stance: "strike", forceMeaning: forceMeaning });
      }

      combat.prompt = built;
      return built;
    }

    function getParryLimitMs(run) {
      var ascCfg = getAscConfig(run.ascension);
      var base = ascCfg.parryMs || 2500;
      if (hasPact(run, "fast_ear")) {
        base = Math.round(base * 0.78);
      }
      if (run && run.dailyMutatorId === "rapid_ear") {
        base = Math.round(base * 0.85);
      }
      var rate = Math.max(0.65, Math.min(1.4, Number(safeApi.getRate()) || 1.0));
      if (rate < 0.95) {
        base = Math.round(base / rate);
      }
      return Math.max(1200, base);
    }

    function startParryBarDrain(run, prompt) {
      if (!run || run.phase !== "combat" || !run.combat || run.combat.feedback) return;
      var p = prompt || run.combat.prompt;
      if (!p || p.kind !== "tone_parry" || p.echoRetryActive) return;
      var limit = getParryLimitMs(run);
      p.audioListening = false;
      p.timerStarted = true;
      p.shownAt = Date.now();
      var statusEl = rootEl.querySelector("[data-parry-status]");
      if (statusEl) {
        statusEl.textContent = "Parry <" + (limit / 1000).toFixed(1) + "s (+25% DMG)";
      }
      var fill = rootEl.querySelector(".run-timer-fill");
      if (!fill) return;
      fill.style.setProperty("--parry-ms", limit + "ms");
      fill.classList.remove("is-draining");
      void fill.offsetWidth;
      fill.classList.add("is-draining");
    }

    function resumeParryTimerIfActive() {
      var run = getRun(currentLevel);
      if (!run || run.phase !== "combat" || !run.combat || run.combat.feedback) return;
      var p = run.combat.prompt;
      if (!p || p.kind !== "tone_parry" || p.echoRetryActive) return;
      if (!p.timerStarted) {
        startParryBarDrain(run, p);
        return;
      }
      var limit = getParryLimitMs(run);
      var elapsed = Math.max(0, Date.now() - (p.shownAt || Date.now()));
      var remaining = Math.max(0, limit - elapsed);
      var statusEl = rootEl.querySelector("[data-parry-status]");
      if (statusEl) {
        statusEl.textContent = "Parry <" + (limit / 1000).toFixed(1) + "s (+25% DMG)";
      }
      var fill = rootEl.querySelector(".run-timer-fill");
      if (!fill) return;
      if (remaining <= 0) {
        fill.classList.remove("is-draining");
        fill.style.width = "0%";
      } else {
        fill.style.setProperty("--parry-ms", remaining + "ms");
        fill.style.width = Math.round((remaining / Math.max(1, limit)) * 100) + "%";
        fill.classList.remove("is-draining");
        void fill.offsetWidth;
        fill.classList.add("is-draining");
      }
    }

    function speakDelayed(text, delayMs, opts) {
      if (!text) return;
      setSafeTimeout(function () {
        safeApi.speak(text, opts);
      }, typeof delayMs === "number" ? delayMs : 180);
    }

    function autoPlayPromptAudio(run) {
      if (!run || run.phase !== "combat" || !run.combat || !run.combat.prompt || run.combat.feedback) return;
      var p = run.combat.prompt;
      if (p.kind === "tone_parry" && p.speakText) {
        p.audioListening = true;
        p.timerStarted = false;
        var playRate = p.echoRetryActive ? 0.8 : Math.max(0.65, Number(safeApi.getRate()) || 1.0);
        setSafeTimeout(function () {
          if (getRun() !== run || run.phase !== "combat" || !run.combat || run.combat.prompt !== p || run.combat.feedback) return;
          var settled = false;
          var fallbackId = null;
          function onAudioDone() {
            if (settled) return;
            settled = true;
            if (fallbackId !== null) {
              clearTimeout(fallbackId);
              activeTimers.delete(fallbackId);
              fallbackId = null;
            }
            if (getRun() === run && run.phase === "combat" && run.combat && run.combat.prompt === p && !run.combat.feedback) {
              if (!p.echoRetryActive) {
                startParryBarDrain(run, p);
              } else {
                p.audioListening = false;
              }
            }
          }
          var cjkLen = Math.max(1, extractCjkArray(p.speakText).length);
          var safetyMs = Math.max(2400, Math.round((cjkLen * 450 + 1600) / playRate));
          fallbackId = setSafeTimeout(onAudioDone, safetyMs);
          safeApi.speak(p.speakText, { rate: playRate, onEnded: onAudioDone });
        }, 120);
      } else if (p.kind === "scout" && p.word && p.word.h) {
        setSafeTimeout(function () {
          if (getRun() === run && run.phase === "combat" && run.combat && run.combat.prompt === p && !run.combat.feedback) {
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

    function buildCombatCalcParams(run, overrides) {
      var combat = run.combat || {};
      var enemy = combat.enemy || {};
      var ov = overrides && typeof overrides === "object" ? overrides : {};
      var stance = ov.stance !== undefined ? ov.stance : null;
      var word = ov.word || null;
      var hankoWordReady = !!(hasRelic(run, "hanko_bastion") && word && word.h &&
        (!combat.hankoBastionWords || !combat.hankoBastionWords[word.h]) && checkHankoForWord(word.h));
      var hasRadIntel = !!(word && word.h && formatRadicalCompOnly(getIntel(word.h)));

      var nextEdictFlow = 0;
      if (hasRelic(run, "imperial_edict") && stance) {
        if (combat.lastStance && stance !== combat.lastStance) {
          nextEdictFlow = Math.min(3, (combat.edictFlow || 0) + 1);
        } else if (combat.lastStance === stance) {
          nextEdictFlow = 0;
        } else {
          nextEdictFlow = combat.edictFlow || 0;
        }
      }

      return {
        moveType: ov.moveType || "cloze",
        stance: stance,
        relics: run.relics || [],
        awakenedRelics: run.awakenedRelics || [],
        pacts: run.pacts || [],
        combo: ov.combo !== undefined ? ov.combo : (combat.combo || 0),
        bonusDmg: run.bonusDmg || 0,
        shield: run.shield || 0,
        shards: run.shards || 0,
        correctCount: (run.stats && run.stats.correct) || 0,
        riposteCharge: combat.riposteCharge || 0,
        edictFlow: ov.edictFlow !== undefined ? ov.edictFlow : nextEdictFlow,
        lastStance: combat.lastStance || null,
        isDue: !!ov.isDue,
        isEcho: !!ov.isEcho,
        isBoss: !!enemy.isBoss,
        isElite: !!enemy.isElite,
        enemyArmor: enemy.armor || 0,
        enemyExposed: !!enemy.exposed,
        isPerfectParry: !!ov.isPerfectParry,
        parryElapsedMs: typeof ov.parryElapsedMs === "number" ? ov.parryElapsedMs : null,
        isSandhi: !!ov.isSandhi,
        isEchoRetry: !!ov.isEchoRetry,
        canvasScore: typeof ov.canvasScore === "number" ? ov.canvasScore : null,
        blindGamble: !!ov.blindGamble,
        firstTryForge: !!ov.firstTryForge,
        hasRadicalIntel: hasRadIntel,
        hankoWordReady: hankoWordReady,
        dailyMutatorId: run.dailyMutatorId || null
      };
    }

    function applyCombatHit(run, calc, word, extraNote, outcome, hitOpts) {
      var combat = run.combat;
      var enemy = combat.enemy;
      var prompt = combat.prompt;
      var opts = hitOpts && typeof hitOpts === "object" ? hitOpts : {};
      var effMoveType = opts.moveType || (prompt ? prompt.moveType : "cloze") || "cloze";
      var effStance = opts.stance !== undefined ? opts.stance : (prompt ? prompt.stance : null);
      var extraCombo = Number(opts.extraCombo) || 0;
      if (effStance === "strike" && effMoveType !== "brush_finisher") {
        extraCombo += 1;
      }

      var shieldBeforeHit = run.shield || 0;
      var hudProccedRelics = Array.isArray(calc.proccedRelics) ? calc.proccedRelics.slice() : [];
      var hudProccedSyns = Array.isArray(calc.proccedSynergies) ? calc.proccedSynergies.slice() : [];
      function addHudRelic(rid) {
        if (rid && hudProccedRelics.indexOf(rid) === -1) hudProccedRelics.push(rid);
      }
      function addHudSyn(tag) {
        if (tag && hudProccedSyns.indexOf(tag) === -1) hudProccedSyns.push(tag);
      }
      if (Array.isArray(opts.extraProccedRelics)) {
        for (var epr = 0; epr < opts.extraProccedRelics.length; epr++) addHudRelic(opts.extraProccedRelics[epr]);
      }

      var bonusNotes = [];
      if (extraNote) bonusNotes.push(extraNote);
      if (effStance === "strike" && effMoveType !== "brush_finisher") {
        bonusNotes.push("Strike +1 Combo");
      }

      // 折扇 Folding Fan stance-dance tracking & combo swap bonus
      if (effStance) {
        if (hasRelic(run, "imperial_edict") && combat.lastStance && effStance !== combat.lastStance) {
          combat.edictFlow = Math.min(3, (combat.edictFlow || 0) + 1);
          extraCombo += 1;
          addHudRelic("imperial_edict");
          bonusNotes.push("折扇 Folding Fan ×" + combat.edictFlow + " (+1 Combo)");
        } else if (combat.lastStance === effStance) {
          combat.edictFlow = 0;
        }
        combat.lastStance = effStance;
      }

      // 听力 Listening (Ear >=2) & 铜铃 Bell+ Perfect Parry extra combo
      if (opts.isPerfectParry) {
        if (hasSynergy(run, "ear")) {
          extraCombo += 1;
          addHudSyn("ear");
          bonusNotes.push("听力 Listening +1 Combo");
        }
        if (isAwakened(run, "tone_echo")) {
          extraCombo += 1;
          addHudRelic("tone_echo");
          bonusNotes.push("铜铃 Bell+ +1 Combo");
        }
      }

      run.stats.attempts += 1;
      run.stats.correct += 1;
      run.totalTurns = (run.totalTurns || 0) + 1;

      var prevCombo = combat.combo;
      combat.combo += 1 + extraCombo;
      if (combat.combo > run.stats.maxCombo) run.stats.maxCombo = combat.combo;

      if (word && word.h) {
        recordCombatResult(word.h, outcome || (calc.isCrit ? "easy" : "good"));
      }

      // Consume Riposte charge if used, then charge Riposte on 编钟 Chime Perfect Parry
      if (calc.riposteConsumed) {
        combat.riposteCharge = 0;
      }
      if (opts.isPerfectParry && hasRelic(run, "resonance_bell")) {
        combat.riposteCharge = 1;
        addHudRelic("resonance_bell");
        bonusNotes.push("编钟 Chime Charged (+" + (isAwakened(run, "resonance_bell") ? 16 : 10) + " next turn)");
      }

      // 玉蝉 Jade Cicada Double Strike echo hit & Shield restore
      if (calc.cicadaTriggered) {
        var cicShBefore = run.shield;
        if (run.shield < MAX_SHIELD) run.shield += 1;
        addHudRelic("cicada_pitchfork");
        bonusNotes.push("玉蝉 Jade Cicada Double Strike (+" + calc.doubleStrikeDmg + " DMG" + (run.shield > cicShBefore ? ", +1 护盾 Shield" : "") + ")");
      }

      // Guard Stance Shield Gain (+1 Shield, +2 on Perfect!)
      var guardShieldGain = Number(opts.shieldGain) || 0;
      if (guardShieldGain > 0) {
        var beforeSh = run.shield;
        run.shield = Math.min(MAX_SHIELD, run.shield + guardShieldGain);
        var actualSh = run.shield - beforeSh;
        if (actualSh > 0) {
          bonusNotes.push("Guard +" + actualSh + " 护盾 Shield" + (guardShieldGain >= 2 ? " (Perfect!)" : ""));
        } else {
          bonusNotes.push("Shield Full (" + MAX_SHIELD + ")");
        }
      }

      // Flow Tier: 5x Flow grants +1 Shield whenever crossing a multiple of 5
      var crossedFive = Math.floor(combat.combo / 5) > Math.floor(prevCombo / 5);
      if (crossedFive) {
        if (run.shield < MAX_SHIELD) {
          run.shield += 1;
          bonusNotes.push("5× Flow +1 护盾 Shield");
        }
      }

      // 茶杯 Teacup (5-hit streak, or 4-hit streak when awakened +)
      if (hasRelic(run, "combo_drain")) {
        var drainStep = isAwakened(run, "combo_drain") ? 4 : 5;
        if (Math.floor(combat.combo / drainStep) > Math.floor(prevCombo / drainStep) && run.hp < run.maxHp) {
          run.hp = Math.min(run.maxHp, run.hp + 1);
          addHudRelic("combo_drain");
          bonusNotes.push("茶杯 Teacup" + (drainStep === 4 ? "+" : "") + " +1 Heart");
        }
      }

      // 印章 Stamp (+1 Shield, or Shield-Slam +14 DMG when awakened + at MAX_SHIELD)
      if (hasRelic(run, "hanko_bastion") && word && word.h && !combat.hankoBastionWords[word.h] && checkHankoForWord(word.h)) {
        if (run.shield < MAX_SHIELD) {
          combat.hankoBastionWords[word.h] = true;
          run.shield += 1;
          addHudRelic("hanko_bastion");
          bonusNotes.push("印章 Stamp +1 护盾 Shield");
        } else if (calc.hankoSlamTriggered) {
          combat.hankoBastionWords[word.h] = true;
          addHudRelic("hanko_bastion");
          bonusNotes.push("印章 Stamp+ Shield-Slam (+14 DMG!)");
        }
      }

      var effIsDue = opts.isDue !== undefined ? !!opts.isDue : !!(prompt && prompt.isDue);
      var effIsEcho = opts.isEcho !== undefined ? !!opts.isEcho : !!(prompt && prompt.isEcho);

      if (hasPact(run, "lapse_bounty") && (effIsDue || effIsEcho)) {
        run.bountyDueHits = (run.bountyDueHits || 0) + 1;
        if (run.bountyDueHits % 4 === 0 && run.hp < run.maxHp) {
          run.hp = Math.min(run.maxHp, run.hp + 1);
          bonusNotes.push("错题 Vow Healed +1 Heart!");
        }
      }

      // 书签 Bookmark+: heal +1 Heart every 4 due hits
      if (effIsDue && isAwakened(run, "srs_surge")) {
        run.srsDueHits = (run.srsDueHits || 0) + 1;
        if (run.srsDueHits % 4 === 0 && run.hp < run.maxHp) {
          run.hp = Math.min(run.maxHp, run.hp + 1);
          addHudRelic("srs_surge");
          bonusNotes.push("书签 Bookmark+ Healed +1 Heart!");
        }
      }

      // 铜镜 Mirror: +1 Combo on Echo solve (+1 Shield when awakened +)
      if (effIsEcho && hasRelic(run, "echo_mirror")) {
        addHudRelic("echo_mirror");
        if (isAwakened(run, "echo_mirror")) {
          var emShBefore = run.shield;
          run.shield = Math.min(MAX_SHIELD, run.shield + 1);
          bonusNotes.push("铜镜 Mirror+" + (run.shield > emShBefore ? " +1 护盾 Shield" : " Echo Crit"));
        } else {
          combat.combo += 1;
          if (combat.combo > run.stats.maxCombo) run.stats.maxCombo = combat.combo;
          bonusNotes.push("铜镜 Mirror +1 Combo");
        }
      }

      // 记忆 Memory Synergy (Memory >=2): Echo or Due SM-2 deals +5 DMG & chips 1 Enemy Armor
      var prevArmor = enemy.armor || 0;
      if ((effIsEcho || effIsDue) && hasSynergy(run, "memory")) {
        addHudSyn("memory");
        bonusNotes.push("记忆 Memory +5 DMG" + (prevArmor > 0 ? " & -1 Armor" : ""));
      }

      // 竹简 Bamboo Book: First-try Sentence Builder breaks ALL Armor, +1 Shield & +2 Run DMG (+4 & Exposed when +)
      var applyExposedAfter = false;
      if (opts.firstTryForge && hasRelic(run, "bamboo_slip")) {
        if (enemy.armor > 0) enemy.armor = 0;
        var bsShBefore = run.shield;
        if (run.shield < MAX_SHIELD) run.shield += 1;
        var bsDmgAdd = isAwakened(run, "bamboo_slip") ? 4 : 2;
        run.bonusDmg = (run.bonusDmg || 0) + bsDmgAdd;
        if (isAwakened(run, "bamboo_slip")) applyExposedAfter = true;
        addHudRelic("bamboo_slip");
        bonusNotes.push(
          "竹简 Bamboo Book" + (isAwakened(run, "bamboo_slip") ? "+" : "") +
          " +" + bsDmgAdd + " Run DMG" +
          (run.shield > bsShBefore ? " · +1 Shield" : "") +
          (isAwakened(run, "bamboo_slip") ? " · Exposed!" : "")
        );
      }

      // Run-wide Memory Echo escalation across floors!
      if (prompt && prompt.isEcho && effMoveType !== "brush_finisher" && prompt.word && prompt.word.h) {
        var curStage = prompt.echoStage || 1;
        if (curStage < 3) {
          enqueueEchoWord(run, prompt.word.h, curStage + 1, 3, "echo");
          bonusNotes.push("Memory Echo → Stage " + (curStage + 1));
        } else {
          bonusNotes.push("Memory Echo Mastered!");
        }
      }

      // Consume existing Exposed debuff on this hit before applying any fresh Exposed
      if (enemy.exposed && calc.mult !== 0.5) {
        enemy.exposed = false;
      }

      if (calc.armorBroken && prevArmor > 0) {
        enemy.armor = 0;
        applyExposedAfter = true;
        bonusNotes.push("Armor Shattered · Enemy Exposed!");
      } else if (calc.armorChipped && enemy.armor > 0) {
        enemy.armor = Math.max(0, enemy.armor - 1);
      }

      // 语法 Grammar Synergy (Syntax >=2): Sentence Builder strikes apply Exposed
      if (effMoveType === "sentence_forge" && hasSynergy(run, "syntax")) {
        applyExposedAfter = true;
        addHudSyn("syntax");
        bonusNotes.push("语法 Grammar · Exposed!");
      }

      if (applyExposedAfter) {
        enemy.exposed = true;
      }

      var prevHp = enemy.hp;
      enemy.prevHp = prevHp;
      enemy.hp = Math.max(0, enemy.hp - calc.damage);

      // Active Intent Counter-Play (Zero HP damage to player on correct answer!)
      var curIntent = enemy.nextIntent || null;
      if (effStance === "guard" && effMoveType === "tone_parry" && curIntent && curIntent.kind === "ambush") {
        bonusNotes.push("Tone Check Parried!");
      }
      if (enemy.hp > 0 && curIntent && curIntent.fortify && curIntent.fortify > 0) {
        if (effStance === "break" || effMoveType === "sentence_forge" || calc.armorBroken) {
          bonusNotes.push("Countered Fortify!");
        } else {
          enemy.armor = (enemy.armor || 0) + curIntent.fortify;
          enemy.maxArmor = Math.max(enemy.maxArmor || 0, enemy.armor);
          bonusNotes.push(enemy.name + " fortified (+" + curIntent.fortify + " Armor)!");
        }
      }

      // Boss Phase Gates (50% Teacher Wang / Shopkeeper Li; 60% & 30% Dean Lin) + Overkill -> +1 Combo + Single SFX
      var phaseBanner = "";
      var phaseTriggered = false;
      var overkillAbsorbed = false;
      if (enemy.isBoss) {
        if (enemy.id === "crane" && enemy.phase === 1) {
          var gate1 = Math.ceil(enemy.maxHp * 0.50);
          if (enemy.hp <= gate1) {
            if (enemy.hp < gate1) overkillAbsorbed = true;
            enemy.hp = gate1;
            enemy.phase = 2;
            enemy.sealActive = true;
            enemy.sealChar = pickSealChar(run, word);
            enemy.intent = "Tone Exam";
            enemy.nextIntent = { kind: "special", label: "Tone Exam", dmg: 1, isSpecial: true };
            phaseBanner = "Phase 2 · 王老师's Tone Exam — Write the character to pass!";
            phaseTriggered = true;
          }
        } else if (enemy.id === "serpent" && enemy.phase === 1) {
          var gate2 = Math.ceil(enemy.maxHp * 0.50);
          if (enemy.hp <= gate2) {
            if (enemy.hp < gate2) overkillAbsorbed = true;
            enemy.hp = gate2;
            enemy.phase = 2;
            enemy.armor = (enemy.armor || 0) + 1;
            enemy.maxArmor = Math.max(enemy.maxArmor || 0, enemy.armor);
            enemy.sealActive = true;
            enemy.sealChar = pickSealChar(run, word);
            enemy.intent = "Fast Order";
            enemy.nextIntent = { kind: "special", label: "Fast Order", dmg: 1, isSpecial: true };
            phaseBanner = "Phase 2 · 李掌柜's Fast Order — +1 Armor! Write 「" + enemy.sealChar + "」 to pass!";
            phaseTriggered = true;
          }
        } else if (enemy.id === "emperor_seal") {
          var gate3P2 = Math.ceil(enemy.maxHp * 0.60);
          var gate3P3 = Math.ceil(enemy.maxHp * 0.30);
          if (enemy.phase === 1 && enemy.hp <= gate3P2) {
            if (enemy.hp < gate3P2) overkillAbsorbed = true;
            enemy.hp = gate3P2;
            enemy.phase = 2;
            enemy.forceBlind = true;
            combat.justEnteredPhase2 = true;
            enemy.intent = "Blind Test · -2 HP";
            enemy.nextIntent = { kind: "heavy", label: "Blind Test · -2 HP", dmg: 2, isHeavy: true, forceBlind: true };
            phaseBanner = "Phase 2 · 林院长's Blind Test — No Pinyin & Heavy strikes incoming!";
            phaseTriggered = true;
          } else if (enemy.phase === 2 && !enemy.mandateDone && enemy.hp <= gate3P3) {
            if (enemy.hp < gate3P3) overkillAbsorbed = true;
            enemy.hp = gate3P3;
            enemy.phase = 3;
            enemy.sealActive = true;
            enemy.isFinalMandate = true;
            enemy.sealChar = pickSealChar(run, word);
            enemy.intent = "Final Exam";
            enemy.nextIntent = { kind: "special", label: "Final Exam", dmg: 1, isSpecial: true };
            phaseBanner = "Phase 3 · 林院长's Final Exam — Trace 「" + enemy.sealChar + "」!";
            phaseTriggered = true;
          }
        }
      }

      if (overkillAbsorbed) {
        combat.combo += 1;
        if (combat.combo > run.stats.maxCombo) run.stats.maxCombo = combat.combo;
        bonusNotes.push("Phase Gate · +1 Combo");
      }

      var isParryMove = effMoveType === "tone_parry";
      var didBreakArmor = !!(calc.armorBroken && prevArmor > 0);
      var isLethalHit = enemy.hp <= 0;

      if (isLethalHit) {
        safeApi.haptic("ko");
        safeApi.playSfx("ko");
      } else if (phaseTriggered) {
        safeApi.haptic("boss_slam");
        safeApi.playSfx("boss_slam");
      } else if (didBreakArmor) {
        safeApi.haptic("armor_break");
        safeApi.playSfx("armor_break");
      } else if (calc.isCrit) {
        safeApi.haptic(isParryMove ? "parry" : "crit");
        safeApi.playSfx(isParryMove ? "parry" : "crit");
      } else {
        safeApi.haptic("ok");
        safeApi.playSfx("hit");
      }

      var floatTag = isLethalHit
        ? (enemy.isBoss ? "VANQUISHED!" : "KO!")
        : (didBreakArmor ? "ARMOR SHATTERED!" : (calc.tags.length ? calc.tags[0] + "!" : ""));
      var floatVariant = isLethalHit
        ? "ko"
        : (didBreakArmor ? "armor" : (calc.isCrit ? (isParryMove ? "parry" : "crit") : "hit"));

      lastCombatFloatText = {
        text: "-" + calc.damage + (floatTag ? " " + floatTag : ""),
        variant: floatVariant
      };

      var solvedSentence = (effMoveType === "sentence_forge" && prompt && prompt.example && prompt.example.h)
        ? { h: prompt.example.h, p: prompt.example.p || "", m: prompt.example.m || "" }
        : null;

      var pendingKill = null;
      if (isLethalHit) {
        run.stats.enemiesFelled += 1;
        if (enemy.isBoss) {
          pendingKill = { isBoss: true, solvedSentence: solvedSentence };
        } else {
          var isHighTier = !!(enemy.isElite || combat.nodeType === "elite" || combat.nodeType === "elite_forge");
          var cleanRewardText = "";
          if (combat.missesInRoom === 0 && hasRelic(run, "clean_room")) {
            addHudRelic("clean_room");
            if (run.hp < run.maxHp) {
              run.hp = Math.min(run.maxHp, run.hp + 1);
              cleanRewardText = "茶壶 Teapot +1 Heart";
            } else {
              run.shield = Math.min(MAX_SHIELD, (run.shield || 0) + 1);
              cleanRewardText = "茶壶 Teapot +1 护盾 Shield";
            }
            if (isAwakened(run, "clean_room")) run.pendingCleanShield = true;
          }
          if (run.dailyMutatorId === "blind_mastery" || run.dailyMutatorId === "boss_gauntlet") {
            run.shield = Math.min(MAX_SHIELD, (run.shield || 0) + 1);
          }
          var xpWin = isHighTier ? 18 : 12;
          safeApi.earnXp(xpWin, "+" + xpWin + " XP", rootEl, "run_room_" + run.id + "_" + run.currentNodeId);
          pendingKill = {
            isBoss: false,
            rewardInfo: {
              defeatedName: enemy.name,
              cleanRewardText: cleanRewardText,
              highTier: isHighTier || !!combat.bonusRareDraft,
              minRarity: combat.bonusRareDraft ? "rare" : null,
              solvedSentence: solvedSentence
            }
          };
        }
        combat.pendingKill = pendingKill;
      }

      var answerSummary = typeof opts.answerSummary === "string"
        ? opts.answerSummary
        : (effMoveType === "brush_finisher" ? (word && word.h ? ("Traced 「" + word.h + "」") : "") : buildAnswerRevealSummary(prompt));
      var fbExample = effMoveType === "brush_finisher" ? (word && word.h ? getExample(word) : null) : ((prompt && prompt.example) || (word && word.h ? getExample(word) : null));
      var fbGrammarTip = (effMoveType !== "brush_finisher" && prompt && prompt.grammarTip) || (word && word.h ? getGrammarTip(word.h, fbExample && fbExample.h) : "");

      var shieldGainedTotal = Math.max(0, (run.shield || 0) - shieldBeforeHit) + (Number(opts.extraShieldGained) || 0);
      lastHudFeedback = {
        proccedRelics: hudProccedRelics,
        proccedSynergies: hudProccedSyns,
        hpLost: 0,
        shieldGained: shieldGainedTotal,
        shieldBroken: false
      };

      combat.feedback = {
        type: "hit",
        isKill: isLethalHit,
        isBossKill: !!(isLethalHit && enemy.isBoss),
        isCrit: !!calc.isCrit,
        isParry: !!(isParryMove && calc.isCrit),
        didBreakArmor: didBreakArmor,
        damage: calc.damage,
        tags: calc.tags,
        bonusNotes: bonusNotes,
        phaseBanner: phaseBanner,
        word: word,
        example: fbExample,
        answerSummary: answerSummary,
        intel: word && word.h ? getIntel(word.h) : null,
        grammarTip: fbGrammarTip,
        sandhiTip: word && word.h ? getSandhiTip(word.h, word.p || "") : "",
        toneSvgHtml: (prompt && prompt.kind === "tone_parry") ? renderPostAnswerToneSvg(prompt) : ""
      };

      saveRuns();
      render();
      triggerArenaHitAnim(isLethalHit ? "is-ko" : (didBreakArmor ? "is-armor-crack" : (calc.isCrit ? "is-crit" : "is-hit")));
      animateEnemyHpTrail(enemy);
    }

    function applyCombatMiss(run, word, customMsg, missOpts) {
      var combat = run.combat;
      var enemy = combat.enemy;
      var prompt = combat.prompt;
      var opts = missOpts && typeof missOpts === "object" ? missOpts : {};

      // 古琴 Guqin item: 1x/room (2x/room when awakened +) Listening miss auto-replays at 0.8x for free retry!
      var maxContourRetries = isAwakened(run, "contour_echo") ? 2 : 1;
      var usedContour = typeof combat.contourEchoCount === "number" ? combat.contourEchoCount : (combat.contourEchoUsed ? 1 : 0);
      if (prompt && prompt.kind === "tone_parry" && hasRelic(run, "contour_echo") && usedContour < maxContourRetries) {
        clearTimers();
        combat.contourEchoCount = usedContour + 1;
        combat.contourEchoUsed = combat.contourEchoCount >= maxContourRetries;
        prompt.echoRetryActive = true;
        prompt.audioListening = false;
        lastHudFeedback = {
          proccedRelics: ["contour_echo"],
          proccedSynergies: [],
          hpLost: 0,
          shieldGained: 0,
          shieldBroken: false
        };
        safeApi.haptic("tick");
        safeApi.showToast("古琴 Guqin" + (maxContourRetries > 1 ? "+ (" + combat.contourEchoCount + "/2)" : "") + "! Replaying at 0.8x for a free retry.");
        safeApi.speak(prompt.speakText, { rate: 0.8 });
        saveRuns();
        render();
        return;
      }

      run.stats.attempts += 1;
      run.totalTurns = (run.totalTurns || 0) + 1;
      combat.missesInRoom += 1;

      var revengeQueuedTurns = 0;
      if (word && word.h) {
        recordCombatResult(word.h, "miss");
        recordMissedWord(run, word);
        var wMap = getAllWordsMap();
        if (wMap[word.h]) {
          var echoNextStage = (prompt && prompt.isEcho) ? Math.max(1, (prompt.echoStage || 1) - 1) : 1;
          var mKind = prompt ? (prompt.subkind || prompt.kind || null) : null;
          enqueueEchoWord(run, word.h, echoNextStage, 2, "miss", mKind);
          revengeQueuedTurns = (hasRelic(run, "echo_mirror") || run.dailyMutatorId === "rapid_ear") ? 1 : 2;
        }
      }

      var intent = enemy.nextIntent || { kind: "strike", label: "Strike · -1 HP", dmg: 1 };
      var incomingDmg = Math.max(1, Number(intent.dmg) || 1);
      var shieldAbsorbed = false;
      var missNotes = [];
      var missRelics = [];

      // Enemy Fortify intent grants +1 Armor on miss!
      if (intent.fortify && intent.fortify > 0) {
        enemy.armor = (enemy.armor || 0) + intent.fortify;
        enemy.maxArmor = Math.max(enemy.maxArmor || 0, enemy.armor);
        missNotes.push(enemy.name + " fortified (+" + intent.fortify + " Armor)!");
      }

      if (run.shield > 0) {
        // 1 Shield absorbs the full hit (even Heavy -2 HP!) and PRESERVES combo!
        run.shield -= 1;
        shieldAbsorbed = true;
        // 砚台 Inkstone risk: drains 1 extra Shield ONLY if player still has >=1 Shield left (so Shield always absorbs 1 hit safely!)
        if (hasRelic(run, "glass_inkstone") && run.shield >= 1) {
          run.shield -= 1;
          missRelics.push("glass_inkstone");
          missNotes.push("砚台 Inkstone broke 1 extra 护盾 Shield!");
        }
        safeApi.haptic("shield");
        safeApi.playSfx("shield");
      } else {
        if (hasRelic(run, "glass_inkstone")) {
          incomingDmg += 1;
          missRelics.push("glass_inkstone");
          missNotes.push("砚台 Inkstone: +1 extra damage taken!");
        }
        if (opts.blindExtraRisk) {
          incomingDmg += 1;
          missRelics.push("phoenix_scroll");
          missNotes.push("锦囊 Silk Pouch gamble: +1 extra damage taken!");
        }
        var nextHp = Math.max(0, run.hp - incomingDmg);
        combat.combo = 0;
        combat.edictFlow = 0;
        combat.nextFinisherAt = getFinisherStep(run);

        // Atomic 红绳 Red Cord Revive: NEVER persist hp: 0 in phase "combat" before revive resolves!
        if (nextHp <= 0 && hasRelic(run, "second_brush") && !run.secondBrushUsed && run.ascension < 5) {
          safeApi.haptic("err");
          safeApi.playSfx("hurt");
          openSecondBrushSheet(run, word);
          return;
        }

        run.hp = nextHp;
        safeApi.haptic("err");
        safeApi.playSfx("hurt");
      }

      if (run.hp <= 0) {
        triggerDefeat(run, word);
        return;
      }

      lastCombatFloatText = {
        text: shieldAbsorbed ? "SHIELD BLOCKED" : ("-" + incomingDmg + " HP"),
        variant: shieldAbsorbed ? "block" : "hurt"
      };

      lastHudFeedback = {
        proccedRelics: missRelics,
        proccedSynergies: [],
        hpLost: shieldAbsorbed ? 0 : incomingDmg,
        shieldGained: 0,
        shieldBroken: shieldAbsorbed
      };

      var missExample = (prompt && prompt.example) || (word && word.h ? getExample(word) : null);

      combat.feedback = {
        type: "miss",
        shieldAbsorbed: shieldAbsorbed,
        dmgTaken: shieldAbsorbed ? 0 : incomingDmg,
        revengeInTurns: revengeQueuedTurns,
        customMsg: customMsg || "",
        chosenLabel: opts.chosenLabel || "",
        correctLabel: opts.correctLabel || "",
        bonusNotes: missNotes,
        forgeDiff: Array.isArray(opts.forgeDiff) ? opts.forgeDiff : null,
        word: word,
        example: missExample,
        answerSummary: buildAnswerRevealSummary(prompt),
        intel: word && word.h ? getIntel(word.h) : null,
        grammarTip: (prompt && prompt.grammarTip) || (word && word.h ? getGrammarTip(word.h, missExample && missExample.h) : ""),
        sandhiTip: word && word.h ? getSandhiTip(word.h, word.p || "") : "",
        toneSvgHtml: (prompt && prompt.kind === "tone_parry") ? renderPostAnswerToneSvg(prompt) : ""
      };

      saveRuns();
      render();
      triggerArenaHitAnim(shieldAbsorbed ? "is-shield" : "is-hurt");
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

    function animateEnemyHpTrail(enemy) {
      if (!enemy) return;
      var trail = rootEl.querySelector(".enemy-hp-trail");
      if (!trail) return;
      var targetPct = Math.max(0, Math.min(100, Math.round((enemy.hp / Math.max(1, enemy.maxHp)) * 100)));
      setSafeTimeout(function () {
        var curTrail = rootEl.querySelector(".enemy-hp-trail");
        if (curTrail) curTrail.style.width = targetPct + "%";
      }, 90);
    }

    function triggerArenaHitAnim(cls) {
      var card = rootEl.querySelector(".arena-card");
      if (!card) return;
      card.classList.remove("is-hit", "is-crit", "is-hurt", "is-shield", "is-armor-crack", "is-ko");
      void card.offsetWidth;
      card.classList.add(cls);
      var stage = card.querySelector(".enemy-stage");
      var doRecoil = !!(stage && (cls === "is-hit" || cls === "is-crit" || cls === "is-armor-crack" || cls === "is-ko"));
      if (doRecoil) {
        stage.classList.remove("is-hit-recoil");
        void stage.offsetWidth;
        stage.classList.add("is-hit-recoil");
      }
      setSafeTimeout(function () {
        card.classList.remove(cls);
        if (doRecoil && stage) stage.classList.remove("is-hit-recoil");
      }, 380);
    }

    // ---------- Canvas Brush Finisher & Second Brush Sheet ----------
    function openBrushCanvasSheet(run, opts) {
      var targetChar = opts.targetChar || pickSealChar(run);
      var isBoss = !!(run.combat && run.combat.enemy && run.combat.enemy.isBoss);
      var noGuide = typeof opts.forceNoGuide === "boolean"
        ? opts.forceNoGuide
        : (hasPact(run, "no_guide") || (isBoss && run.ascension >= 3));
      var ghostActive = hasRelic(run, "first_stroke_ghost") && noGuide;
      var ghostBonus = isAwakened(run, "first_stroke_ghost") ? 12 : 8;
      var wMap = getAllWordsMap();
      var wordInfo = wMap[targetChar] || { h: targetChar, p: "", m: "" };
      var handled = false;
      var resolved = false;
      var pendingResult = null;
      var autoCloseId = null;

      function cancelAutoClose() {
        if (autoCloseId !== null) {
          clearTimeout(autoCloseId);
          activeTimers.delete(autoCloseId);
          autoCloseId = null;
        }
      }

      function deliverResult() {
        cancelAutoClose();
        if (resolved || !pendingResult) return;
        resolved = true;
        if (typeof opts.onResult === "function") {
          opts.onResult(pendingResult);
        }
      }

      // Skritter Recall: When noGuide (lockGuide: true), NEVER show unmasked target Hanzi in banner!
      var mergedTitle = noGuide
        ? (wordInfo.p
            ? (wordInfo.p + (wordInfo.m ? " — " + wordInfo.m : ""))
            : (wordInfo.m || "Write from memory"))
        : (opts.title || ("Trace 「" + targetChar + "」" + (wordInfo.p ? " · " + wordInfo.p : "")));

      var html =
        '<div class="run-canvas-sheet">' +
          '<div class="row" style="margin-bottom:8px;align-items:flex-start;gap:8px">' +
            '<div style="flex:1;min-width:0">' +
              '<div class="row" style="justify-content:flex-start;gap:6px;flex-wrap:wrap">' +
                '<span class="tag gold">' + esc(opts.badge || "写字 Writing Finisher") + '</span>' +
                (noGuide ? '<span class="tag">Recall · No Guide</span>' : '') +
              '</div>' +
              '<div class="row" style="justify-content:flex-start;gap:8px;margin-top:5px">' +
                '<strong style="font-size:15px">' + esc(mergedTitle) + '</strong>' +
                '<button type="button" class="btn btn-soft btn-icon" id="runSheetSpeakBtn" style="width:30px;height:30px;border-radius:10px" aria-label="Hear character">' + ico("speaker") + '</button>' +
              '</div>' +
              '<div class="small muted" style="margin-top:2px">' + esc(opts.subtitle || ">=78% (优) = 2.5x CRIT · 60-77% = 1.6x Strike") + '</div>' +
            '</div>' +
            '<button type="button" class="btn btn-soft btn-icon" id="runSheetCloseBtn" aria-label="Close">' + ico("x") + '</button>' +
          '</div>' +
          (ghostActive ? '<div class="intel-hook" style="margin-bottom:8px">' + ico("brush") + ' <span>宣纸 Paper' + (isAwakened(run, "first_stroke_ghost") ? '+' : '') + ' active: opening stroke cue enabled (+' + ghostBonus + '% stability).</span></div>' : '') +
          '<div id="runCompactCanvasHost"></div>' +
          '<div id="runCanvasFooter" style="margin-top:10px"></div>' +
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
          var speakBtn = sheetBody.querySelector("#runSheetSpeakBtn");
          if (speakBtn) {
            speakBtn.addEventListener("click", function () {
              safeApi.haptic("tap");
              safeApi.speak(targetChar);
            });
          }
          if (noGuide) {
            setSafeTimeout(function () { safeApi.speak(targetChar); }, 140);
          }

          function presentContinueButton(resObj) {
            var footer = sheetBody.querySelector("#runCanvasFooter");
            if (footer) {
              footer.innerHTML =
                '<button type="button" class="btn btn-primary" style="width:100%" id="runCanvasContinueBtn">' +
                  '<span>Continue (' + resObj.score + '%)</span>' + ico("arrowRight") +
                '</button>';
              var contBtn = footer.querySelector("#runCanvasContinueBtn");
              if (contBtn) {
                contBtn.addEventListener("click", function () {
                  cancelAutoClose();
                  safeApi.closeSheet();
                  deliverResult();
                });
              }
            }
            // Smooth 1.1s hold ONLY on clean >=78% non-boss strikes (so diagnostics & "太棒了" never clip)
            if (resObj.score >= 78 && !(resObj.orderPenalty < 0) && !isBoss && !opts.requireManualContinue) {
              autoCloseId = setSafeTimeout(function () {
                autoCloseId = null;
                safeApi.closeSheet();
                deliverResult();
              }, 1100);
            }
          }

          var host = sheetBody.querySelector("#runCompactCanvasHost");
          if (host && typeof window.initCanvasModule === "function") {
            activeCanvasCleanup = window.initCanvasModule(host, api, {
              compact: true,
              level: run.level,
              initialWord: { hanzi: targetChar, pinyin: wordInfo.p || "", meaning: wordInfo.m || "" },
              initialGuide: !noGuide,
              lockGuide: noGuide,
              firstStrokeHint: ghostActive,
              onChecked: function (res) {
                if (handled) return;
                handled = true;
                var rawScore = Number(res && (res.rawScore != null ? res.rawScore : res.score)) || 0;
                var orderPenalty = Number(res && res.orderPenalty) || 0;
                var boosted = ghostActive ? Math.min(100, rawScore + ghostBonus) : rawScore;
                var finalScore = orderPenalty < 0 ? Math.min(75, boosted) : boosted;
                var hankoEarned = rawScore >= 78 && !(orderPenalty < 0);
                if (hankoEarned && safeApi.hanko && typeof safeApi.hanko.mark === "function") {
                  safeApi.hanko.mark(targetChar);
                }
                pendingResult = {
                  score: finalScore,
                  rawScore: rawScore,
                  orderPenalty: orderPenalty,
                  passed: finalScore >= 60,
                  hankoEarned: hankoEarned,
                  wasGuided: !noGuide,
                  hanzi: targetChar
                };
                presentContinueButton(pendingResult);
              }
            });
          } else if (host) {
            // Safe fallback if canvas.js is unavailable in unit tests
            host.innerHTML =
              '<div class="tile" style="text-align:center;padding:20px">' +
                '<div class="hanzi" style="font-size:56px">' + (noGuide ? '?' : esc(targetChar)) + '</div>' +
                '<div class="small muted" style="margin:8px 0">Ink Canvas unavailable in this environment.</div>' +
                '<button type="button" class="btn btn-primary" id="runFallbackTraceBtn">Complete Brush Seal</button>' +
              '</div>';
            var fbBtn = host.querySelector("#runFallbackTraceBtn");
            if (fbBtn) {
              fbBtn.addEventListener("click", function () {
                if (handled) return;
                handled = true;
                pendingResult = {
                  score: 82,
                  rawScore: 82,
                  orderPenalty: 0,
                  passed: true,
                  hankoEarned: true,
                  wasGuided: !noGuide,
                  hanzi: targetChar
                };
                safeApi.closeSheet();
                deliverResult();
              });
            }
          }
        },
        function () {
          cancelAutoClose();
          if (activeCanvasCleanup && typeof activeCanvasCleanup.destroy === "function") {
            try { activeCanvasCleanup.destroy(); } catch (_) {}
          }
          activeCanvasCleanup = null;
          if (handled && !resolved) {
            deliverResult();
          } else if (!handled && !resolved && typeof opts.onCancel === "function") {
            resolved = true;
            opts.onCancel();
          }
        }
      );
    }

    function openSecondBrushSheet(run, fatalWord) {
      var targetChar = pickSealChar(run, fatalWord);
      var awake = isAwakened(run, "second_brush");
      openBrushCanvasSheet(run, {
        badge: awake ? "红绳 RED CORD+ REVIVE" : "红绳 RED CORD REVIVE",
        title: "Write 「" + targetChar + "」 to Keep Going!",
        subtitle: awake ? "Score >=60% on the character to revive at 2 Hearts + 1 护盾 Shield!" : "Score >=60% on the character to revive at 1 Heart.",
        targetChar: targetChar,
        requireManualContinue: true,
        onResult: function (res) {
          run.secondBrushUsed = true;
          if (res.score >= 60) {
            run.hp = Math.min(run.maxHp, awake ? 2 : 1);
            if (awake) run.shield = Math.min(MAX_SHIELD, (run.shield || 0) + 1);
            safeApi.haptic("celebrate");
            safeApi.showToast(awake
              ? ("红绳 Red Cord+! Revived at " + run.hp + " Hearts + 1 护盾 Shield (" + res.score + "%)")
              : ("红绳 Red Cord! Revived at 1 Heart (" + res.score + "%)"));
            if (run.combat) {
              run.combat.feedback = {
                type: "hit",
                isRevive: true,
                damage: 0,
                tags: ["REVIVED"],
                bonusNotes: [awake ? ("红绳 Red Cord+ revived you at " + run.hp + " Hearts + 1 护盾 Shield!") : "红绳 Red Cord saved you at 1 Heart!"],
                word: fatalWord,
                intel: fatalWord && fatalWord.h ? getIntel(fatalWord.h) : null,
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
          run.secondBrushUsed = true;
          triggerDefeat(run, fatalWord);
        }
      });
    }

    function launchGuardCanvasShield(run) {
      var combat = run.combat;
      if (!combat || !combat.prompt || combat.prompt.kind !== "guard_seal") return;
      var targetChar = combat.prompt.sealChar || pickSealChar(run);
      var wMap = getAllWordsMap();
      var word = wMap[targetChar] || combat.prompt.word || { h: targetChar, p: "", m: "" };

      openBrushCanvasSheet(run, {
        badge: "写 WRITE · 护盾 SHIELD",
        title: "Write 「" + targetChar + "」 for Shield",
        subtitle: ">=78% = 0.65× Strike +2 Shield · 60-77% = 0.65× Strike +1 Shield (+2 vs Heavy)",
        targetChar: targetChar,
        onResult: function (res) {
          run.stats.finishers += 1;
          var extraParts = ["Guard Write " + res.score + "%"];
          var extraShield = 0;
          var guardRelics = [];
          if (res.score >= 78 && hasRelic(run, "dragon_brush")) {
            var dbGain = isAwakened(run, "dragon_brush") ? 5 : 3;
            run.bonusDmg = (run.bonusDmg || 0) + dbGain;
            extraShield += 1;
            guardRelics.push("dragon_brush");
            extraParts.push("墨条 Inkstick +" + dbGain + " Run DMG & +1 Shield");
          }
          var calc = calcCombatDamage(buildCombatCalcParams(run, {
            moveType: "brush_finisher",
            stance: "guard",
            word: word,
            isDue: isWordDue(word),
            canvasScore: res.score
          }));

          if (res.score >= 60) {
            var isHeavy = !!(combat.enemy.nextIntent && combat.enemy.nextIntent.isHeavy);
            var shieldGain = (isHeavy || res.score >= 78 ? 2 : 1) + extraShield;
            if (isHeavy) extraParts.push("Countered Heavy!");
            if (res.score >= 78 && hasRelic(run, "ink_shield")) {
              var inkAdd = isAwakened(run, "ink_shield") ? 2 : 1;
              shieldGain += inkAdd;
              guardRelics.push("ink_shield");
              extraParts.push("毛笔 Brush" + (inkAdd > 1 ? "+" : "") + " +" + inkAdd);
            }
            var sm2Outcome = res.wasGuided ? "hard" : (res.score >= 78 ? "easy" : "good");
            applyCombatHit(run, calc, word, extraParts.join(" · "), sm2Outcome, {
              moveType: "brush_finisher",
              stance: "guard",
              shieldGain: shieldGain,
              extraProccedRelics: guardRelics,
              isDue: isWordDue(word),
              answerSummary: "Guard Write 「" + targetChar + "」 (" + res.score + "%)"
            });
          } else {
            applyCombatMiss(run, word, "Guard Write " + res.score + "% — needed 60%+ to raise 护盾 Shield!");
          }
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
      var wordDue = isWordDue(word);
      var finisherStep = getFinisherStep(run);

      openBrushCanvasSheet(run, {
        badge: isBossSeal ? (combat.enemy.isFinalMandate ? "FINAL EXAM" : "BOSS WRITING TEST") : "WRITING FINISHER",
        title: "Write 「" + targetChar + "」",
        subtitle: ">=78% (优) = 2.5x CRIT" + (hasRelic(run, "ink_shield") ? (" +" + (isAwakened(run, "ink_shield") ? "2" : "1") + " Shield") : "") + " · 60-77% = 1.6x",
        targetChar: targetChar,
        requireManualContinue: !!isBossSeal,
        onResult: function (res) {
          run.stats.finishers += 1;
          var extraParts = ["Writing Score " + res.score + "%"];
          var finRelics = [];
          var finShieldGained = 0;
          if (res.score >= 78 && hasRelic(run, "dragon_brush")) {
            var dbGain = isAwakened(run, "dragon_brush") ? 5 : 3;
            run.bonusDmg = (run.bonusDmg || 0) + dbGain;
            var shBeforeDb = run.shield;
            run.shield = Math.min(MAX_SHIELD, run.shield + 1);
            finShieldGained += Math.max(0, run.shield - shBeforeDb);
            finRelics.push("dragon_brush");
            extraParts.push("墨条 Inkstick +" + dbGain + " Run DMG" + (run.shield > shBeforeDb ? " & +1 Shield" : ""));
          }
          var calc = calcCombatDamage(buildCombatCalcParams(run, {
            moveType: "brush_finisher",
            stance: null,
            word: word,
            isDue: wordDue,
            canvasScore: res.score
          }));

          if (res.score >= 60) {
            if (res.score >= 78 && hasRelic(run, "ink_shield")) {
              var inkGain = isAwakened(run, "ink_shield") ? 2 : 1;
              var shBeforeInk = run.shield;
              run.shield = Math.min(MAX_SHIELD, run.shield + inkGain);
              var actualInk = run.shield - shBeforeInk;
              finShieldGained += Math.max(0, actualInk);
              finRelics.push("ink_shield");
              if (actualInk > 0) extraParts.push("毛笔 Brush" + (inkGain > 1 ? "+" : "") + " +" + actualInk);
            }
            if (isBossSeal) {
              combat.enemy.sealActive = false;
              if (combat.enemy.isFinalMandate) {
                combat.enemy.mandateDone = true;
                calc.damage = Math.max(calc.damage, combat.enemy.hp);
              }
            } else {
              combat.nextFinisherAt = (combat.combo + 1) + finisherStep;
            }
            var sm2Outcome = res.wasGuided ? "hard" : (res.score >= 78 ? "easy" : "good");
            applyCombatHit(run, calc, word, extraParts.join(" · "), sm2Outcome, {
              moveType: "brush_finisher",
              stance: null,
              isDue: wordDue,
              extraProccedRelics: finRelics,
              extraShieldGained: finShieldGained,
              answerSummary: "Written 「" + targetChar + "」 (" + res.score + "%)"
            });
            if (!isBossSeal && run.combat) {
              run.combat.nextFinisherAt = run.combat.combo + getFinisherStep(run);
              saveRuns();
            }
          } else {
            // <60%: 0.5x graze; if mandatory Boss Exam, test holds and player takes a hit!
            combat.enemy.prevHp = combat.enemy.hp;
            combat.enemy.hp = Math.max(1, combat.enemy.hp - calc.damage);
            if (isBossSeal) {
              applyCombatMiss(run, word, "Writing Score " + res.score + "% — grazed for " + calc.damage + " DMG, need 60%+ to pass!");
            } else {
              combat.nextFinisherAt = combat.combo + finisherStep;
              combat.feedback = {
                type: "hit",
                damage: calc.damage,
                tags: ["GRAZE"],
                bonusNotes: ["Writing Score " + res.score + "% — needed 60%+ for full strike (combo preserved)."],
                word: word,
                intel: word && word.h ? getIntel(word.h) : null,
                answerSummary: "Writing Graze 「" + targetChar + "」 (" + res.score + "%)"
              };
              saveRuns();
              render();
              animateEnemyHpTrail(combat.enemy);
            }
          }
        }
      });
    }

    // ---------- Item / Relic Draft ----------
    function rollRelicChoices(run, excludeIds, opts) {
      var o = opts && typeof opts === "object" ? opts : {};
      var count = Math.max(1, Number(o.count) || 3);
      var highTier = !!o.highTier;
      var minRarity = o.minRarity || null;
      var rng = typeof o.rng === "function" ? o.rng : Math.random;
      var isGauntlet = !!(run && run.dailyMutatorId === "boss_gauntlet");
      if (isGauntlet && !minRarity) minRarity = "rare";

      var excluded = Object.create(null);
      (run && run.relics ? run.relics : []).forEach(function (id) { excluded[id] = true; });
      (excludeIds || []).forEach(function (id) { excluded[id] = true; });

      var pool = DRAFTABLE_RELIC_IDS.filter(function (id) { return !excluded[id] && RELICS[id]; });
      if (minRarity === "rare") {
        var rarePlus = pool.filter(function (id) { return RELICS[id].rarity === "rare" || RELICS[id].rarity === "mythic"; });
        if (rarePlus.length) pool = rarePlus;
      }
      if (pool.length < count) {
        var ownedSet = Object.create(null);
        (run && run.relics ? run.relics : []).forEach(function (id) { ownedSet[id] = true; });
        var fallback = DRAFTABLE_RELIC_IDS.filter(function (id) { return !ownedSet[id] && RELICS[id]; });
        if (minRarity === "rare") {
          var fbRarePlus = fallback.filter(function (id) { return RELICS[id].rarity === "rare" || RELICS[id].rarity === "mythic"; });
          if (fbRarePlus.length >= count) fallback = fbRarePlus;
        }
        pool = fallback;
      }

      // Weighted rarity selection without replacement:
      // Normal: ~52% common, ~34% rare, ~14% mythic
      // Elite/Boss (highTier): ~25% common, ~45% rare, ~30% mythic
      // Rare+ (minRarity === "rare"): 0% common, ~62% rare, ~38% mythic
      var weights = minRarity === "rare"
        ? { common: 0, rare: 62, mythic: 38 }
        : (highTier
          ? { common: 25, rare: 45, mythic: 30 }
          : { common: 52, rare: 34, mythic: 14 });

      var remaining = pool.slice();
      var chosen = [];
      while (chosen.length < count && remaining.length > 0) {
        var buckets = { common: [], rare: [], mythic: [] };
        for (var i = 0; i < remaining.length; i++) {
          var rar = (RELICS[remaining[i]] && RELICS[remaining[i]].rarity) || "common";
          if (!buckets[rar]) buckets.common.push(remaining[i]);
          else buckets[rar].push(remaining[i]);
        }
        var totalW = 0;
        var activeRars = [];
        ["common", "rare", "mythic"].forEach(function (rk) {
          if (buckets[rk].length > 0 && weights[rk] > 0) {
            totalW += weights[rk];
            activeRars.push(rk);
          }
        });
        var pickId = null;
        if (totalW > 0 && activeRars.length) {
          var roll = rng() * totalW;
          var acc = 0;
          var chosenRar = activeRars[0];
          for (var a = 0; a < activeRars.length; a++) {
            acc += weights[activeRars[a]];
            if (roll <= acc) { chosenRar = activeRars[a]; break; }
          }
          pickId = pickOne(buckets[chosenRar], rng);
        } else {
          pickId = pickOne(remaining, rng);
        }
        if (!pickId) break;
        chosen.push(pickId);
        var rmIdx = remaining.indexOf(pickId);
        if (rmIdx !== -1) remaining.splice(rmIdx, 1);
      }
      return chosen;
    }

    function openRelicDraft(run, rewardInfo) {
      var node = getNodeById(run, run.currentNodeId);
      if (node) {
        node.cleared = true;
        run.prevClearedNodeId = node.id;
        updateEndlessRecord(run, node.floor);
      }
      var info = rewardInfo || {};
      var highTier = !!info.highTier;
      var minRarity = info.minRarity || null;
      var preRolled = Array.isArray(info.preRolledOptions) && info.preRolledOptions.length
        ? info.preRolledOptions.filter(function (id) { return RELICS[id] && run.relics.indexOf(id) === -1; })
        : null;
      var draftOpts = (preRolled && preRolled.length)
        ? preRolled
        : rollRelicChoices(run, [], { highTier: highTier, minRarity: minRarity });
      run.combat = null;
      run.treasure = null;
      run.mystery = null;
      run.phase = "relic_draft";
      run.draft = {
        options: draftOpts,
        highTier: highTier,
        minRarity: minRarity,
        rewardInfo: info,
        swapCandidate: null
      };
      saveRuns();
      render();
    }

    function equipRelic(run, relicId, swapIndex) {
      if (!RELICS[relicId]) return;
      if (run.relics.indexOf(relicId) !== -1) return;
      var beforeSyns = getActiveSynergies(run).map(function (s) { return s.tag; });
      if (typeof swapIndex === "number" && swapIndex >= 0 && swapIndex < run.relics.length) {
        var oldId = run.relics[swapIndex];
        run.relics[swapIndex] = relicId;
        if (oldId && Array.isArray(run.awakenedRelics)) {
          var aIdx = run.awakenedRelics.indexOf(oldId);
          if (aIdx !== -1) run.awakenedRelics.splice(aIdx, 1);
        }
      } else if (run.relics.length < run.relicCap) {
        run.relics.push(relicId);
      } else {
        return;
      }
      recordDiscoveredRelic(relicId);
      var afterSyns = getActiveSynergies(run);
      var newSyn = afterSyns.find(function (s) { return beforeSyns.indexOf(s.tag) === -1; });
      if (newSyn) {
        safeApi.haptic("awaken");
        safeApi.playSfx("synergy");
        safeApi.showToast("Synergy Active: " + newSyn.name + "! (" + RELICS[relicId].name + ")");
      } else {
        safeApi.haptic("relic");
        safeApi.playSfx("relic");
        safeApi.showToast("Item acquired: " + RELICS[relicId].name);
      }
    }

    // ---------- 配对 Match-Pairs Speed Blitz Room ----------
    function openBlitzRoom(run) {
      var node = getNodeById(run, run.currentNodeId);
      var blitzRng = createRng((((Number(run.seed) || 1337) ^ hashString32((node && node.id) || ("blitz_" + (run.floor || 1)))) >>> 0));
      var focusUnit = (run && typeof run.focusUnit === "string") ? run.focusUnit : "all";
      var pool = getFrontierPool(run.level);
      var wordMap = getAllWordsMap();
      var rawCands = [];

      // Prioritize run-missed words + due/learning + focus unit
      if (Array.isArray(run.missedWords)) {
        run.missedWords.forEach(function (mw) {
          if (mw && mw.h && wordMap[mw.h]) rawCands.push(wordMap[mw.h]);
        });
      }
      var dueLearn = filterPoolByFocus((pool.due || []).concat(pool.learning || []), focusUnit);
      var freshList = filterPoolByFocus(pool.fresh || [], focusUnit);
      var mastList = filterPoolByFocus(pool.mastered || [], focusUnit);
      rawCands = rawCands.concat(dueLearn, freshList, mastList, filterPoolByFocus(getLevelWords(run.level), focusUnit), getLevelWords(run.level));

      var chosen = [];
      var seenH = Object.create(null);
      for (var i = 0; i < rawCands.length && chosen.length < 6; i++) {
        var w = rawCands[i];
        if (!w || !w.h || !w.m || seenH[w.h]) continue;
        var collides = false;
        for (var j = 0; j < chosen.length; j++) {
          if (areSynonyms(chosen[j].h, w.h) || meaningsCollide(chosen[j].m, w.m)) {
            collides = true;
            break;
          }
        }
        if (collides) continue;
        seenH[w.h] = true;
        chosen.push({ h: w.h, p: w.p || "", m: w.m });
      }

      if (chosen.length < 2) {
        finishNodeAndReturnToMap(run);
        return;
      }

      run.combat = null;
      run.story = null;
      run.shop = null;
      run.treasure = null;
      run.mystery = null;
      run.phase = "blitz";
      run.blitz = {
        pairs: chosen,
        zhOrder: shuffle(chosen.map(function (c) { return c.h; }), blitzRng),
        enOrder: shuffle(chosen.map(function (c) { return c.h; }), blitzRng),
        matchedKeys: [],
        selectedZh: null,
        selectedEn: null,
        wrongPair: null,
        combo: 0,
        maxCombo: 0,
        misses: 0,
        done: false,
        rewardNote: ""
      };
      saveRuns();
      render();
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
          usedEnglish: false,
          pureReadingBonus: false,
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
      var startBtn = containerEl.querySelector('[data-action="story-play-all"]');
      if (startBtn) startBtn.innerHTML = ico("stop") + "<span>Stop</span>";

      function step(idx) {
        if (myGen !== storyPlayGen || !isPlayingStory) return;
        var allEls = containerEl.querySelectorAll(".story-line");
        for (var i = 0; i < allEls.length; i++) {
          allEls[i].classList.toggle("active", i === idx);
        }
        if (idx >= lines.length) {
          isPlayingStory = false;
          activeStoryLineIdx = -1;
          var doneBtn = containerEl.querySelector('[data-action="story-play-all"]');
          if (doneBtn) doneBtn.innerHTML = ico("play") + "<span>Play All</span>";
          return;
        }
        activeStoryLineIdx = idx;
        var text = lines[idx].h || "";
        var advanced = false;
        var safetyId = null;

        function advanceNext() {
          if (advanced) return;
          advanced = true;
          if (safetyId !== null) {
            clearTimeout(safetyId);
            activeTimers.delete(safetyId);
            safetyId = null;
          }
          if (myGen !== storyPlayGen || !isPlayingStory) return;
          setSafeTimeout(function () {
            step(idx + 1);
          }, 220);
        }

        var rate = Math.max(0.65, Number(safeApi.getRate()) || 1.0);
        var cjkLen = Math.max(2, extractCjkArray(text).length);
        var safetyMs = Math.max(3500, Math.round((cjkLen * 480 + 2200) / rate));
        safetyId = setSafeTimeout(advanceNext, safetyMs);
        safeApi.speak(text, { onEnded: advanceNext });
      }

      step(0);
    }

    // ---------- 立约 Vow Room ----------
    function openPactRoom(run) {
      var available = PACTS.filter(function (p) { return !hasPact(run, p.id); });
      if (!available.length) {
        openShrineRoom(run);
        return;
      }
      var pNode = getNodeById(run, run.currentNodeId);
      var pRng = createRng((((Number(run.seed) || 1337) ^ hashString32((pNode && pNode.id) || ("pact_" + (run.floor || 1)))) >>> 0));
      run.phase = "pact";
      run.pactRoom = {
        offers: shuffle(available, pRng).slice(0, 3),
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
        note = isBlindAlreadyDefault(run)
          ? "加难 · Hard Mode Vow accepted — No Pinyin & +20% Rival HP for +30% Strike DMG!"
          : "无拼音 · No-Pinyin Vow accepted — +30% DMG on all strikes for this run!";
      } else if (pactId === "fast_ear") {
        var bonusChoices = rollRelicChoices(run, []);
        if (bonusChoices.length && run.relics.length < run.relicCap) {
          equipRelic(run, bonusChoices[0]);
          note = "快耳 · Quick-Ear Vow accepted — 0.78x Parry window & gained Item: " + RELICS[bonusChoices[0]].name + "!";
        } else {
          run.shield = Math.min(MAX_SHIELD, (run.shield || 0) + 1);
          run.bonusDmg = (run.bonusDmg || 0) + 3;
          note = "快耳 · Quick-Ear Vow accepted — Item slots full, gained +1 护盾 Shield & +3 Run DMG!";
        }
      } else if (pactId === "no_guide") {
        run.maxHp += 1;
        run.hp = Math.min(run.maxHp, run.hp + 1);
        note = "默写 · Memory-Write Vow accepted — +1 Max Heart (healed +1) & +75% Canvas DMG!";
      } else if (pactId === "lapse_bounty") {
        note = "错题 · Review-Bounty Vow accepted — +6 Bonus DMG on weak words & heal +1 Heart every 4 weak hits!";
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
        mode: "choose", // "choose" | "sharpen" | "awaken_pick" | "awaken_trial" | "done"
        words: sharpenList,
        idx: 0,
        hits: 0,
        stepKind: "listening", // cycles: "listening" -> "cloze" -> "canvas"
        sentence: "",
        sealChar: "",
        options: [],
        answered: null,
        canvasPassed: null,
        awakenRelicId: null,
        resultNote: ""
      };
      saveRuns();
      render();
    }

    function prepareShrineAwakenTrial(run) {
      var sh = run.shrine;
      if (!sh || !sh.words || !sh.words.length) return;
      var target = sh.words[0];
      var lvWords = getLevelWords(run.level);
      var dist = pickSmartDistractors(target, lvWords, 3);
      var ex = getExample(target);
      sh.answered = null;
      sh.canvasPassed = null;
      sh.sealChar = pickSealChar(run, target);
      if (isStandaloneExample(target, ex)) {
        sh.stepKind = "cloze";
        sh.sentence = ex.h.split(target.h).join("_____");
        sh.options = shuffle([target].concat(dist)).map(function (w) {
          return { key: w.h, label: w.h, hanzi: w.h, pinyin: w.p || "", meaning: w.m || "" };
        });
      } else {
        sh.stepKind = "meaning";
        sh.sentence = "";
        sh.options = shuffle([target].concat(dist)).map(function (w) {
          return { key: w.h, label: w.m, hanzi: w.h, pinyin: w.p || "" };
        });
      }
      safeApi.speak(target.h);
    }

    function prepareShrineQuestion(run) {
      var sh = run.shrine;
      if (!sh || sh.idx >= sh.words.length) return;
      var target = sh.words[sh.idx];
      var lvWords = getLevelWords(run.level);
      var cycleMod = sh.idx % 3;
      sh.answered = null;
      sh.canvasPassed = null;
      sh.sentence = "";
      sh.sealChar = "";
      sh.options = [];

      if (cycleMod === 2) {
        sh.stepKind = "canvas";
        sh.sealChar = pickSealChar(run, target);
        safeApi.speak(sh.sealChar);
        return;
      }

      var dist = pickSmartDistractors(target, lvWords, 3);
      if (cycleMod === 1) {
        var ex = getExample(target);
        if (isStandaloneExample(target, ex)) {
          sh.stepKind = "cloze";
          sh.sentence = ex.h.split(target.h).join("_____");
          sh.options = shuffle([target].concat(dist)).map(function (w) {
            return { key: w.h, label: w.h, hanzi: w.h, pinyin: w.p || "", meaning: w.m || "" };
          });
          return;
        }
        sh.stepKind = "meaning";
        sh.options = shuffle([target].concat(dist)).map(function (w) {
          return { key: w.h, label: w.m, hanzi: w.h, pinyin: w.p || "" };
        });
        return;
      }

      // cycleMod === 0: Listening
      sh.stepKind = "listening";
      sh.options = shuffle([target].concat(dist)).map(function (w) {
        return { key: w.h, label: w.m, hanzi: w.h, pinyin: w.p || "" };
      });
      safeApi.speak(target.h);
    }

    // ---------- 书阁 Study Hall (Free 1-Pick Room — Zero Currency) ----------
    function openShopRoom(run) {
      var shopNode = getNodeById(run, run.currentNodeId);
      var shopRng = createRng((((Number(run.seed) || 1337) ^ hashString32((shopNode && shopNode.id) || ("shop_" + (run.floor || 1)))) >>> 0));
      var relicIds = rollRelicChoices(run, [], { rng: shopRng }).slice(0, 2);
      var items = [];
      if (relicIds[0]) {
        var r0 = RELICS[relicIds[0]];
        items.push({ id: "relic_0", kind: "relic", relicId: relicIds[0], rarity: r0.rarity, tag: r0.tag, name: r0.name, desc: r0.desc, bought: false, icon: r0.icon });
      }
      if (relicIds[1]) {
        var r1 = RELICS[relicIds[1]];
        items.push({ id: "relic_1", kind: "relic", relicId: relicIds[1], rarity: r1.rarity, tag: r1.tag, name: r1.name, desc: r1.desc, bought: false, icon: r1.icon });
      }
      items.push({ id: "mystery_chest", kind: "mystery_chest", name: "礼盒 Mystery Box", desc: "Free guaranteed Rare or Mythic unowned Item!", bought: false, rolledRelicId: null, icon: "gem" });
      var hasUnawakened = (run.relics || []).some(function (id) { return RELICS[id] && !isAwakened(run, id); });
      if (hasUnawakened) {
        items.push({ id: "awaken_service", kind: "awaken_service", name: "升级 Upgrade Item (+)", desc: "Upgrade any equipped Item immediately to its + form.", bought: false, icon: "sparkle" });
      }
      items.push({ id: "heal", kind: "heal", name: "热茶 Warm Tea (+2 Hearts & +1 Shield)", desc: "Restore up to 2 心 Hearts and gain +1 护盾 Shield.", bought: false, icon: "heart" });
      items.push({ id: "reroll", kind: "reroll", name: "笔墨 Focus Boost (+3 Run DMG & +1 Reroll)", desc: "Gain +3 permanent Run DMG & +1 Draft Reroll.", bought: false, icon: "refresh" });

      run.phase = "shop";
      run.shop = { items: items, resolved: false, resultNote: "", swapCandidate: null, awakenOpen: false };
      saveRuns();
      render();
    }

    // ---------- 宝箱 Treasure Room ----------
    function openTreasureRoom(run) {
      var trNode = getNodeById(run, run.currentNodeId);
      var trRng = createRng((((Number(run.seed) || 1337) ^ hashString32((trNode && trNode.id) || ("treasure_" + (run.floor || 1)))) >>> 0));
      var rolled = rollRelicChoices(run, [], { count: 3, minRarity: "rare", rng: trRng });
      run.phase = "treasure";
      run.treasure = {
        resolved: false,
        mode: "choose",
        resultNote: "",
        options: rolled
      };
      saveRuns();
      render();
    }

    // ---------- 奇遇 Surprise Event Room ----------
    function openMysteryRoom(run) {
      var node = getNodeById(run, run.currentNodeId);
      var floorNum = (node && node.floor) ? node.floor : Math.max(1, run.floor || 1);
      var nodeKey = (node && node.id) ? node.id : ("mystery_" + floorNum);
      var mSeed = ((Number(run.seed) || 1337) ^ (floorNum * 7919)) >>> 0;
      var mRng = createRng(mSeed);
      var eventTypes = ["spring", "riddle", "collector", "ambush"];
      var evType = eventTypes[Math.floor(mRng() * eventTypes.length)];

      var mysteryState = {
        eventType: evType,
        resolved: false,
        resultNote: "",
        riddle: null,
        collectorRelicId: null,
        swapCandidate: null
      };

      if (evType === "riddle") {
        var lvWords = getLevelWords(run.level);
        var frontier = getFrontierPool(run.level);
        var candPool = frontier.due.concat(frontier.learning, frontier.mastered, frontier.fresh);
        if (!candPool.length) candPool = lvWords;
        var targetW = candPool[Math.floor(mRng() * candPool.length)] || lvWords[0];
        var ex = getExample(targetW);
        var dist = pickSmartDistractors(targetW, lvWords, 3, mRng);
        var isCloze = isStandaloneExample(targetW, ex);
        var rOpts = shuffle([targetW].concat(dist), mRng).map(function (w) {
          return isCloze
            ? { key: w.h, label: w.h, hanzi: w.h, pinyin: w.p || "", meaning: w.m || "" }
            : { key: w.h, label: w.m, hanzi: w.h, pinyin: w.p || "", meaning: w.m || "" };
        });
        mysteryState.riddle = {
          word: { h: targetW.h, p: targetW.p || "", m: targetW.m || "" },
          example: ex || null,
          subkind: isCloze ? "cloze" : "meaning",
          sentence: isCloze ? ex.h.split(targetW.h).join("_____") : "",
          options: rOpts,
          answerKey: targetW.h,
          pickedKey: null,
          chosenLabel: "",
          correctLabel: "",
          passed: null
        };
      } else if (evType === "collector") {
        var colRng = createRng((((Number(run.seed) || 1337) ^ hashString32(nodeKey)) >>> 0));
        var rarePick = rollRelicChoices(run, [], { count: 1, minRarity: "rare", rng: colRng });
        mysteryState.collectorRelicId = rarePick[0] || null;
      }

      run.phase = "mystery";
      run.mystery = mysteryState;
      saveRuns();
      render();
      if (evType === "riddle" && mysteryState.riddle && mysteryState.riddle.word && mysteryState.riddle.word.h) {
        speakDelayed(mysteryState.riddle.word.h, 160);
      }
    }

    // ---------- Story Archive Bottom Sheet ----------
    function openStoryArchiveSheet() {
      var stories = getStoriesBank();
      var doneSet = Object.create(null);
      meta.storiesDone.forEach(function (id) { doneSet[id] = true; });
      var unlockedCount = stories.filter(function (s) { return !!doneSet[s.id]; }).length;
      var activeArchiveLv = currentLevel;
      var activeStory = null;
      var arcPy = false;
      var arcEn = false;
      var inspectedWord = null;
      var boundSheetBody = null;

      function getSrsStatusLabel(hanzi) {
        var b = getBridge();
        if (b && typeof b.isMastered === "function") {
          try { if (b.isMastered(hanzi)) return { label: "Mastered", cls: "tag gold" }; } catch (_) {}
        }
        var rec = getSrsRecord(hanzi);
        if (!rec) return { label: "New", cls: "tag" };
        if (rec.due <= Date.now()) return { label: "Due SRS", cls: "tag" };
        return { label: "Learning", cls: "tag" };
      }

      function renderInlineInspector(hanzi) {
        if (!hanzi) return '<div class="story-inspector hidden" id="archiveStoryInspector"></div>';
        var wordMap = getAllWordsMap();
        var wObj = wordMap[hanzi] || { h: hanzi, p: "", m: "" };
        var col = colorizePair(wObj.h, wObj.p || "", false);
        var stInfo = getSrsStatusLabel(wObj.h);
        var intel = getIntel(wObj.h);
        return (
          '<div class="story-inspector" id="archiveStoryInspector">' +
            '<div class="story-inspector-head">' +
              '<div class="story-inspector-word">' +
                '<span class="hanzi">' + col.hanziHtml + '</span>' +
                (wObj.p ? '<span class="pinyin">' + col.pinyinHtml + '</span>' : '') +
                '<span class="' + stInfo.cls + '">' + esc(stInfo.label) + '</span>' +
              '</div>' +
              '<button type="button" class="btn btn-soft btn-icon" style="width:28px;height:28px;border-radius:8px" data-inspector-close aria-label="Close word">' + ico("x") + '</button>' +
            '</div>' +
            (wObj.m ? '<div class="story-inspector-meaning">' + esc(wObj.m) + '</div>' : '') +
            (intel && intel.summary ? '<div class="small muted">' + esc(intel.summary) + '</div>' : '') +
            '<div class="story-inspector-actions">' +
              '<button type="button" class="btn btn-sky" data-inspector-speak="' + esc(wObj.h) + '">' + ico("speaker") + '<span>Speak</span></button>' +
              '<button type="button" class="btn btn-soft" data-inspector-canvas="' + esc(wObj.h) + '">' + ico("brush") + '<span>Write on Canvas</span></button>' +
              '<button type="button" class="btn btn-soft" data-inspector-flag="' + esc(wObj.h) + '">' + ico("flag") + '<span>Flag for SRS</span></button>' +
            '</div>' +
          '</div>'
        );
      }

      function renderArchiveList() {
        var tabsHtml = [1, 2, 3].map(function (lv) {
          var lvStories = stories.filter(function (s) { return Number(s.level) === lv; });
          var lvDone = lvStories.filter(function (s) { return !!doneSet[s.id]; }).length;
          var isAct = activeArchiveLv === lv;
          return (
            '<button type="button" class="btn ' + (isAct ? 'btn-primary' : 'btn-soft') + '" style="flex:1;padding:7px 8px;font-size:12px" data-archive-level="' + lv + '" aria-pressed="' + (isAct ? 'true' : 'false') + '">' +
              'HSK ' + lv + ' (' + lvDone + '/' + lvStories.length + ')' +
            '</button>'
          );
        }).join("");

        var shownStories = stories.filter(function (s) { return Number(s.level) === activeArchiveLv; });
        var rows = shownStories.map(function (st) {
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
            '<div class="row" style="margin-bottom:10px">' +
              '<div>' +
                '<span class="tag gold">Story Archive</span>' +
                '<h3 style="margin:4px 0 2px">HSK 1–3 Branching Dialogues</h3>' +
                '<div class="small muted">' + unlockedCount + ' / ' + stories.length + ' unlocked · Tap any word inside to inspect</div>' +
              '</div>' +
              '<button type="button" class="btn btn-soft btn-icon" data-archive-close aria-label="Close">' + ico("x") + '</button>' +
            '</div>' +
            '<div class="row" style="gap:6px;margin-bottom:10px">' + tabsHtml + '</div>' +
            '<div style="display:flex;flex-direction:column;gap:8px;max-height:58vh;overflow-y:auto">' + rows + '</div>' +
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
              '<button type="button" class="btn btn-soft" data-archive-drill>' + ico("scroll") + '<span>Drill Story Vocab</span></button>' +
            '</div>' +
            '<div id="archiveInspectorSlot">' + renderInlineInspector(inspectedWord) + '</div>' +
            '<div class="story-lines" style="display:flex;flex-direction:column;gap:8px;max-height:52vh;overflow-y:auto">' + linesHtml + '</div>' +
          '</div>'
        );
      }

      isArchiveOpen = true;
      safeApi.openSheet(
        renderArchiveList(),
        function (sheetBody) {
          boundSheetBody = sheetBody;
          sheetBody.onclick = function (e) {
            var closeBtn = e.target.closest("[data-archive-close]");
            if (closeBtn) { pauseTimers(); safeApi.closeSheet(); return; }

            var lvBtn = e.target.closest("[data-archive-level]");
            if (lvBtn) {
              activeArchiveLv = normalizeLevel(lvBtn.getAttribute("data-archive-level"));
              activeStory = null;
              inspectedWord = null;
              safeApi.haptic("tap");
              sheetBody.innerHTML = renderArchiveList();
              return;
            }

            var backBtn = e.target.closest("[data-archive-back]");
            if (backBtn) {
              pauseTimers();
              activeStory = null;
              inspectedWord = null;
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
                inspectedWord = null;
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

            var drillBtn = e.target.closest("[data-archive-drill]");
            if (drillBtn && activeStory) {
              pauseTimers();
              var wm = getAllWordsMap();
              var vocabList = [];
              var vSeen = Object.create(null);
              (activeStory.lines || []).forEach(function (ln) {
                tokenizeChinese(ln.h, wm).forEach(function (tk) {
                  if (tk.isWord && tk.word && !vSeen[tk.word]) {
                    vSeen[tk.word] = true;
                    vocabList.push(tk.word);
                  }
                });
              });
              safeApi.closeSheet();
              var br = getBridge();
              var okDrill = false;
              if (br && typeof br.startWordsDrill === "function" && vocabList.length) {
                try { okDrill = !!br.startWordsDrill(vocabList); } catch (_) { okDrill = false; }
              }
              if (!okDrill) safeApi.openTab("hsk");
              return;
            }

            var playAllBtn = e.target.closest('[data-action="story-play-all"]');
            if (playAllBtn && activeStory) {
              playAllStoryLines(activeStory.lines || [], sheetBody);
              return;
            }

            var spkBtn = e.target.closest("[data-archive-speak]");
            if (spkBtn && activeStory) {
              pauseTimers();
              var li = Number(spkBtn.getAttribute("data-archive-speak"));
              var line = activeStory.lines && activeStory.lines[li];
              if (line && line.h) {
                safeApi.haptic("tap");
                safeApi.speak(line.h);
              }
              return;
            }

            var insClose = e.target.closest("[data-inspector-close]");
            if (insClose) {
              inspectedWord = null;
              var slot0 = sheetBody.querySelector("#archiveInspectorSlot");
              if (slot0) slot0.innerHTML = renderInlineInspector(null);
              return;
            }

            var insSpeak = e.target.closest("[data-inspector-speak]");
            if (insSpeak) {
              var sw = insSpeak.getAttribute("data-inspector-speak");
              if (sw) {
                safeApi.haptic("tap");
                safeApi.speak(sw);
              }
              return;
            }

            var insCanvas = e.target.closest("[data-inspector-canvas]");
            if (insCanvas) {
              var cw = insCanvas.getAttribute("data-inspector-canvas");
              var wm2 = getAllWordsMap();
              var cwObj = wm2[cw] || { h: cw, p: "", m: "" };
              pauseTimers();
              safeApi.closeSheet();
              safeApi.openCanvas(cwObj.h, cwObj.p || "", cwObj.m || "");
              return;
            }

            var insFlag = e.target.closest("[data-inspector-flag]");
            if (insFlag) {
              var fw = insFlag.getAttribute("data-inspector-flag");
              if (fw) {
                recordCombatResult(fw, "miss");
                safeApi.haptic("ok");
                safeApi.showToast("Flagged 「" + fw + "」 for SRS review!");
                var slot1 = sheetBody.querySelector("#archiveInspectorSlot");
                if (slot1) slot1.innerHTML = renderInlineInspector(fw);
              }
              return;
            }

            var tok = e.target.closest(".story-tok");
            if (tok) {
              var w = tok.getAttribute("data-word");
              if (w) {
                pauseTimers();
                inspectedWord = w;
                safeApi.haptic("tap");
                safeApi.speak(w);
                var slot = sheetBody.querySelector("#archiveInspectorSlot");
                if (slot) slot.innerHTML = renderInlineInspector(w);
              }
            }
          };
        },
        function () {
          isArchiveOpen = false;
          pauseTimers();
          if (boundSheetBody) {
            boundSheetBody.onclick = null;
            boundSheetBody = null;
          }
          var sb = document.getElementById("sheetBody");
          if (sb) sb.onclick = null;
        }
      );
    }

    // ---------- Relic Codex Bottom Sheet ----------
    function openRelicCodexSheet() {
      var allRelics = DRAFTABLE_RELIC_IDS.map(function (id) { return RELICS[id]; }).filter(Boolean);
      var discSet = Object.create(null);
      (meta.discoveredRelics || []).forEach(function (id) { discSet[id] = true; });
      var wonSet = Object.create(null);
      (meta.wonRelics || []).forEach(function (id) { wonSet[id] = true; });
      var activeTag = "all";
      var boundSheetBody = null;

      function rarityLabel(rar) {
        if (rar === "mythic") return "Mythic";
        if (rar === "rare") return "Rare";
        return "Common";
      }

      function renderCodexHtml() {
        var discoveredCount = allRelics.filter(function (r) { return !!discSet[r.id]; }).length;
        var wonCount = allRelics.filter(function (r) { return !!wonSet[r.id]; }).length;
        var filters = [
          { key: "all", label: "All (" + allRelics.length + ")" },
          { key: "ear", label: "Listening" },
          { key: "brush", label: "Writing" },
          { key: "syntax", label: "Grammar" },
          { key: "memory", label: "Memory" }
        ];
        var tabsHtml = filters.map(function (f) {
          var isAct = activeTag === f.key;
          return (
            '<button type="button" class="btn ' + (isAct ? 'btn-primary' : 'btn-soft') + '" style="flex:1;padding:6px 6px;font-size:11.5px;min-width:0" data-codex-tag="' + f.key + '" aria-pressed="' + (isAct ? 'true' : 'false') + '">' +
              esc(f.label) +
            '</button>'
          );
        }).join("");

        var synBarHtml = ["ear", "brush", "syntax", "memory"].map(function (tg) {
          var sd = SYNERGY_DEFS[tg];
          return (
            '<div class="codex-syn-mini" style="padding:7px 9px;border-radius:12px;background:var(--soft);border:1px solid var(--border);font-size:11px">' +
              '<div style="font-weight:800;display:flex;align-items:center;gap:4px">' + ico(sd.icon) + '<span>' + esc(sd.name) + ' (2× ' + esc(RELIC_TAG_LABELS[tg]) + ')</span></div>' +
              '<div class="muted" style="margin-top:2px">' + esc(sd.desc) + '</div>' +
            '</div>'
          );
        }).join("");

        var shown = activeTag === "all"
          ? allRelics
          : allRelics.filter(function (r) { return r.tag === activeTag; });

        var cardsHtml = shown.map(function (r) {
          var isDisc = !!discSet[r.id];
          var isWon = !!wonSet[r.id];
          var rar = r.rarity || "common";
          var rarCls = "rarity-" + rar;
          var tagLbl = RELIC_TAG_LABELS[r.tag] || r.tag;
          if (!isDisc) {
            return (
              '<div class="codex-relic-card is-locked ' + rarCls + '">' +
                '<div class="row" style="width:100%;justify-content:space-between;gap:4px">' +
                  '<div class="row" style="justify-content:flex-start;gap:5px;min-width:0">' +
                    ico("lock") +
                    '<strong style="font-size:13px">???</strong>' +
                  '</div>' +
                  '<span class="relic-rarity-pill ' + esc(rar) + '">' + esc(rarityLabel(rar)) + '</span>' +
                '</div>' +
                '<span class="syn-tag ' + esc(r.tag || "memory") + '">' + esc(tagLbl) + '</span>' +
                '<div class="small muted" style="font-size:11.5px;line-height:1.32">Acquire during a run to unlock.</div>' +
              '</div>'
            );
          }
          return (
            '<div class="codex-relic-card ' + rarCls + (isWon ? ' is-awakened' : '') + '">' +
              '<div class="row" style="width:100%;justify-content:space-between;gap:4px">' +
                '<div class="row" style="justify-content:flex-start;gap:5px;min-width:0">' +
                  ico(r.icon) +
                  '<strong style="font-size:13px;line-height:1.2">' + esc(r.name) + '</strong>' +
                  (isWon ? '<span class="awake-plus" title="Crowned on Realm Victory">' + ico("crown") + '</span>' : '') +
                '</div>' +
              '</div>' +
              '<div class="gap" style="gap:4px">' +
                '<span class="relic-rarity-pill ' + esc(rar) + '">' + esc(rarityLabel(rar)) + '</span>' +
                '<span class="syn-tag ' + esc(r.tag || "memory") + '">' + esc(tagLbl) + '</span>' +
              '</div>' +
              '<div class="small" style="font-size:11.5px;line-height:1.34">' + esc(r.desc) + '</div>' +
              (r.awakeDesc
                ? '<div class="codex-awake-line">+ ' + esc(r.awakeDesc) + '</div>'
                : '') +
            '</div>'
          );
        }).join("");

        return (
          '<div class="run-codex-sheet">' +
            '<div class="row" style="margin-bottom:10px">' +
              '<div>' +
                '<span class="tag gold">宝物图鉴 · Item Codex</span>' +
                '<h3 style="margin:4px 0 2px">Items &amp; Study Synergies</h3>' +
                '<div class="small muted">' + discoveredCount + ' / ' + allRelics.length + ' discovered · ' + wonCount + ' crowned on Victory</div>' +
              '</div>' +
              '<button type="button" class="btn btn-soft btn-icon" data-codex-close aria-label="Close">' + ico("x") + '</button>' +
            '</div>' +
            '<div class="row" style="gap:5px;margin-bottom:8px">' + tabsHtml + '</div>' +
            (activeTag === "all"
              ? '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-bottom:8px">' + synBarHtml + '</div>'
              : '<div style="margin-bottom:8px">' +
                  '<div class="codex-syn-mini" style="padding:8px 10px;border-radius:12px;background:var(--primary-soft);border:1px solid var(--border-hi);font-size:11.5px">' +
                    '<strong>' + esc(SYNERGY_DEFS[activeTag].name) + ' (2× ' + esc(RELIC_TAG_LABELS[activeTag]) + '):</strong> ' + esc(SYNERGY_DEFS[activeTag].desc) +
                  '</div>' +
                '</div>') +
            '<div class="codex-relic-grid" style="max-height:50vh;overflow-y:auto;padding-bottom:4px">' + cardsHtml + '</div>' +
          '</div>'
        );
      }

      isRelicCodexOpen = true;
      safeApi.openSheet(
        renderCodexHtml(),
        function (sheetBody) {
          boundSheetBody = sheetBody;
          sheetBody.onclick = function (e) {
            var closeBtn = e.target.closest("[data-codex-close]");
            if (closeBtn) {
              safeApi.closeSheet();
              return;
            }
            var tagBtn = e.target.closest("[data-codex-tag]");
            if (tagBtn) {
              activeTag = tagBtn.getAttribute("data-codex-tag") || "all";
              safeApi.haptic("tap");
              sheetBody.innerHTML = renderCodexHtml();
            }
          };
        },
        function () {
          isRelicCodexOpen = false;
          if (boundSheetBody) {
            boundSheetBody.onclick = null;
            boundSheetBody = null;
          }
          var sb = document.getElementById("sheetBody");
          if (sb) sb.onclick = null;
        }
      );
    }

    // ---------- Run Setup Bottom Sheet (Style, Pace, Difficulty, Daily, Milestones) ----------
    function openRunSetupSheet() {
      var boundSheetBody = null;

      function renderSetupHtml() {
        var selectedAsc = lobbyUi.selectedAscByLevel[currentLevel] || 0;
        if (!getAscensionLockState(currentLevel, selectedAsc).unlocked) {
          selectedAsc = 0;
          lobbyUi.selectedAscByLevel[currentLevel] = 0;
        }
        var ascCfg = getAscConfig(selectedAsc);
        var selectedStyleObj = RUN_STYLES[0];
        var stylesHtml = RUN_STYLES.map(function (st) {
          var isSel = lobbyUi.selectedStyle === st.id;
          if (isSel) selectedStyleObj = st;
          return (
            '<button type="button" class="style-card' + (isSel ? ' selected active' : '') + '" data-setup-action="pick-style" data-style="' + esc(st.id) + '" aria-pressed="' + (isSel ? 'true' : 'false') + '">' +
              '<div class="style-card-title">' + ico(st.icon) + '<span>' + esc(st.name) + '</span></div>' +
            '</button>'
          );
        }).join("");
        var selStarter = RELICS[selectedStyleObj.starterRelic];

        var flowOn = isFastFlowEnabled();

        var ascPillsHtml = ASCENSIONS.map(function (a) {
          var lock = getAscensionLockState(currentLevel, a.level);
          var isSel = selectedAsc === a.level;
          return (
            '<button type="button" class="asc-pill' + (isSel ? ' active' : '') + (!lock.unlocked ? ' locked' : '') + '" ' +
              'data-setup-action="pick-asc" data-asc="' + a.level + '" aria-pressed="' + (isSel ? 'true' : 'false') + '" ' +
              'title="' + esc(lock.unlocked ? (a.name + ": " + a.desc) : lock.reason) + '">' +
              (!lock.unlocked ? ico("lock") : '') +
              '<span>' + esc(a.code) + '</span>' +
            '</button>'
          );
        }).join("");

        var dailyMut = getDailyMutator();
        var dailyClearedToday = meta.dailyClearedDay === dailyMut.date;

        var upgradesHtml = META_UPGRADES.map(function (up) {
          var curLv = meta.upgrades[up.id] || 0;
          var maxed = curLv >= up.max;
          var ms = maxed ? { unlocked: false, label: "", progressText: "" } : getUpgradeMilestoneStatus(up, curLv);
          return (
            '<div class="shrine-card">' +
              '<div class="shrine-info">' +
                '<div class="shrine-name">' + esc(up.name) + ' <span class="tag" style="margin-left:4px">' + curLv + '/' + up.max + '</span></div>' +
                '<div class="shrine-desc">' + esc(up.desc) + (!maxed && ms.label ? (' · Goal: ' + esc(ms.label)) : '') + '</div>' +
              '</div>' +
              (maxed
                ? '<span class="tag gold">Maxed</span>'
                : (ms.unlocked
                  ? '<button type="button" class="btn btn-primary" data-setup-action="buy-upgrade" data-upgrade="' + esc(up.id) + '">' + ico("check") + '<span>Unlock</span></button>'
                  : '<span class="tag" title="' + esc(ms.label) + '">' + esc(ms.progressText || "Locked") + '</span>')) +
            '</div>'
          );
        }).join("");

        return (
          '<div class="run-setup-sheet">' +
            '<div class="row" style="margin-bottom:12px">' +
              '<div>' +
                '<h3 style="margin:0">Run Setup</h3>' +
                '<div class="small muted">HSK ' + currentLevel + ' · Customize style, pace &amp; milestones</div>' +
              '</div>' +
              '<button type="button" class="btn btn-soft btn-icon" data-setup-close aria-label="Close">' + ico("x") + '</button>' +
            '</div>' +

            '<div class="run-setup-scroll">' +
              '<div class="run-setup-group">' +
                '<div class="run-setup-label">Style</div>' +
                '<div class="style-grid">' + stylesHtml + '</div>' +
                '<div class="style-detail-strip">' +
                  ico(selStarter.icon) +
                  '<span><strong>' + esc(selStarter.name) + ':</strong> ' + esc(selStarter.desc) + '</span>' +
                '</div>' +
              '</div>' +

              '<div class="run-setup-group">' +
                '<div class="row" style="margin-bottom:6px">' +
                  '<span class="run-setup-label" style="margin:0">Turn Pace</span>' +
                  '<span class="small muted">' + (flowOn ? '1-tap auto stance' : 'Manual 3-stance picker') + '</span>' +
                '</div>' +
                '<div class="setup-pace-grid">' +
                  '<button type="button" class="style-card' + (flowOn ? ' selected active' : '') + '" data-setup-action="set-flow" data-flow="1" aria-pressed="' + (flowOn ? 'true' : 'false') + '">' +
                    '<div class="style-card-title">' + ico("bolt") + '<span>Fast Flow</span></div>' +
                  '</button>' +
                  '<button type="button" class="style-card' + (!flowOn ? ' selected active' : '') + '" data-setup-action="set-flow" data-flow="0" aria-pressed="' + (!flowOn ? 'true' : 'false') + '">' +
                    '<div class="style-card-title">' + ico("sword") + '<span>Tactical</span></div>' +
                  '</button>' +
                '</div>' +
              '</div>' +

              '<div class="run-setup-group">' +
                '<div class="row" style="margin-bottom:6px">' +
                  '<span class="run-setup-label" style="margin:0">Difficulty</span>' +
                  '<span class="small muted">' + esc(ascCfg.code + " · " + ascCfg.name) + '</span>' +
                '</div>' +
                '<div class="asc-row">' + ascPillsHtml + '</div>' +
                '<div class="small muted" style="margin-top:5px;font-size:11.5px">' + esc(ascCfg.desc) + '</div>' +
              '</div>' +

              '<div class="run-setup-group">' +
                '<div class="run-setup-label">Daily Challenge</div>' +
                '<button type="button" class="daily-toggle-bar' + (lobbyUi.dailyMode ? ' active' : '') + '" style="margin-top:0" data-setup-action="toggle-daily" aria-pressed="' + (lobbyUi.dailyMode ? 'true' : 'false') + '">' +
                  '<div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1">' +
                    ico(dailyMut.icon) +
                    '<div style="min-width:0;flex:1">' +
                      '<div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap">' +
                        '<span>Daily · ' + esc(dailyMut.name) + '</span>' +
                        (dailyClearedToday ? '<span class="daily-cleared-tag">Cleared</span>' : '<span class="daily-badge">+35 XP</span>') +
                      '</div>' +
                      '<div class="small muted" style="font-size:11px;line-height:1.28">' + esc(dailyMut.desc) + '</div>' +
                    '</div>' +
                  '</div>' +
                  '<span class="daily-badge">' + (lobbyUi.dailyMode ? 'ON' : 'OFF') + '</span>' +
                '</button>' +
              '</div>' +

              '<div class="run-setup-group">' +
                '<div class="run-setup-label">茶馆升级 · Study Milestones</div>' +
                '<div class="shrine-grid">' + upgradesHtml + '</div>' +
              '</div>' +
            '</div>' +
          '</div>'
        );
      }

      isSetupSheetOpen = true;
      safeApi.openSheet(
        renderSetupHtml(),
        function (sheetBody) {
          boundSheetBody = sheetBody;
          sheetBody.onclick = function (e) {
            if (e.target.closest("[data-setup-close]")) {
              safeApi.closeSheet();
              return;
            }
            var btn = e.target.closest("[data-setup-action]");
            if (!btn || btn.disabled) return;
            var act = btn.getAttribute("data-setup-action");

            if (act === "pick-style") {
              lobbyUi.selectedStyle = btn.getAttribute("data-style") || "listener";
              safeApi.haptic("tap");
              sheetBody.innerHTML = renderSetupHtml();
              render();
              return;
            }
            if (act === "set-flow") {
              var on = btn.getAttribute("data-flow") === "1";
              setFastFlowEnabled(on);
              safeApi.haptic("tap");
              safeApi.showToast(on ? "Fast Flow ON — instant 1-tap turns" : "Tactical Mode — manual stance choice");
              sheetBody.innerHTML = renderSetupHtml();
              render();
              return;
            }
            if (act === "pick-asc") {
              var asc = Number(btn.getAttribute("data-asc")) || 0;
              var lock = getAscensionLockState(currentLevel, asc);
              if (!lock.unlocked) {
                safeApi.haptic("tick");
                safeApi.showToast(lock.reason);
                return;
              }
              lobbyUi.selectedAscByLevel[currentLevel] = asc;
              safeApi.haptic("tap");
              sheetBody.innerHTML = renderSetupHtml();
              render();
              return;
            }
            if (act === "toggle-daily") {
              lobbyUi.dailyMode = !lobbyUi.dailyMode;
              safeApi.haptic("tap");
              sheetBody.innerHTML = renderSetupHtml();
              render();
              return;
            }
            if (act === "buy-upgrade") {
              var upId = btn.getAttribute("data-upgrade");
              var up = META_UPGRADES.find(function (u) { return u.id === upId; });
              if (!up) return;
              var curLv = meta.upgrades[upId] || 0;
              if (curLv >= up.max) return;
              var ms = getUpgradeMilestoneStatus(up, curLv);
              if (!ms.unlocked) {
                safeApi.showToast("Milestone: " + ms.label);
                return;
              }
              meta.upgrades[upId] = curLv + 1;
              saveMeta();
              safeApi.haptic("ok");
              safeApi.showToast("Unlocked: " + up.name + " (" + meta.upgrades[upId] + "/" + up.max + ")");
              sheetBody.innerHTML = renderSetupHtml();
              render();
            }
          };
        },
        function () {
          isSetupSheetOpen = false;
          if (boundSheetBody) {
            boundSheetBody.onclick = null;
            boundSheetBody = null;
          }
          var sb = document.getElementById("sheetBody");
          if (sb) sb.onclick = null;
        }
      );
    }

    // ---------- HTML Renderers ----------
    function renderMiniToneSvg(t1, t2, sandhiYi) {
      function segPath(tone, x0, x1, halfThird) {
        var w = x1 - x0;
        var p = function (r) { return (x0 + w * r).toFixed(1); };
        if (tone === 1) return "M " + x0 + " 12 L " + x1 + " 12";
        if (tone === 2) return "M " + x0 + " 34 Q " + p(0.5) + " 28 " + x1 + " 12";
        if (tone === 3) {
          if (halfThird) return "M " + x0 + " 34 Q " + p(0.45) + " 43 " + x1 + " 44";
          return "M " + x0 + " 32 C " + p(0.3) + " 44 " + p(0.55) + " 46 " + x1 + " 20";
        }
        if (tone === 4) return "M " + x0 + " 12 Q " + p(0.48) + " 24 " + x1 + " 42";
        return "M " + p(0.28) + " 28 Q " + p(0.5) + " 26 " + p(0.72) + " 29";
      }
      var colorOf = function (t) { return "var(--tone" + (t >= 0 && t <= 4 ? t : 0) + ")"; };
      var paths = "";
      if (typeof t2 === "number") {
        if (t1 === 3 && t2 === 3) {
          paths =
            '<path d="' + segPath(3, 10, 52, false) + '" fill="none" stroke="' + colorOf(3) + '" stroke-width="2.4" stroke-dasharray="3 3" opacity="0.38" stroke-linecap="round"></path>' +
            '<path d="' + segPath(2, 10, 52, false) + '" fill="none" stroke="' + colorOf(2) + '" stroke-width="3.6" stroke-linecap="round"></path>' +
            '<path d="' + segPath(3, 68, 110, false) + '" fill="none" stroke="' + colorOf(3) + '" stroke-width="3.6" stroke-linecap="round"></path>';
        } else if (sandhiYi) {
          paths =
            '<path d="' + segPath(1, 10, 52, false) + '" fill="none" stroke="' + colorOf(1) + '" stroke-width="2.4" stroke-dasharray="3 3" opacity="0.38" stroke-linecap="round"></path>' +
            '<path d="' + segPath(t1, 10, 52, false) + '" fill="none" stroke="' + colorOf(t1) + '" stroke-width="3.6" stroke-linecap="round"></path>' +
            '<path d="' + segPath(t2, 68, 110, false) + '" fill="none" stroke="' + colorOf(t2) + '" stroke-width="3.6" stroke-linecap="round"></path>';
        } else if (t1 === 3 && t2 !== 3) {
          // Authentic Half-3rd (21) contour before tones 1, 2, 4, or Neutral!
          paths =
            '<path d="' + segPath(3, 10, 52, true) + '" fill="none" stroke="' + colorOf(3) + '" stroke-width="3.6" stroke-linecap="round"></path>' +
            '<path d="' + segPath(t2, 68, 110, false) + '" fill="none" stroke="' + colorOf(t2) + '" stroke-width="3.6" stroke-linecap="round"></path>';
        } else {
          paths =
            '<path d="' + segPath(t1, 10, 52, false) + '" fill="none" stroke="' + colorOf(t1) + '" stroke-width="3.6" stroke-linecap="round"></path>' +
            '<path d="' + segPath(t2, 68, 110, false) + '" fill="none" stroke="' + colorOf(t2) + '" stroke-width="3.6" stroke-linecap="round"></path>';
        }
      } else {
        paths = '<path d="' + segPath(t1, 18, 102, false) + '" fill="none" stroke="' + colorOf(t1) + '" stroke-width="3.8" stroke-linecap="round"></path>';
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

    function renderPostAnswerToneSvg(prompt) {
      if (!prompt) return "";
      if (prompt.pairInfo) {
        var bank = getToneBank();
        if (bank && typeof bank.createPairSvg === "function") {
          try {
            var svgEl = bank.createPairSvg(prompt.pairInfo.t1, prompt.pairInfo.t2, prompt.pairInfo.sandhiYi);
            if (svgEl && typeof svgEl.outerHTML === "string") return svgEl.outerHTML;
          } catch (_) {}
        }
        return renderMiniToneSvg(prompt.pairInfo.t1, prompt.pairInfo.t2, prompt.pairInfo.sandhiYi);
      }
      if (prompt.toneInfo) {
        return renderMiniToneSvg(prompt.toneInfo.tone);
      }
      return "";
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
      var hudFb = lastHudFeedback;
      lastHudFeedback = null;
      var proccedRelicSet = Object.create(null);
      var proccedSynSet = Object.create(null);
      var hpLostCount = (hudFb && hudFb.hpLost > 0) ? hudFb.hpLost : 0;
      var shieldGainedCount = (hudFb && hudFb.shieldGained > 0) ? hudFb.shieldGained : 0;
      if (hudFb && Array.isArray(hudFb.proccedRelics)) {
        for (var pri = 0; pri < hudFb.proccedRelics.length; pri++) {
          proccedRelicSet[hudFb.proccedRelics[pri]] = true;
        }
      }
      if (hudFb && Array.isArray(hudFb.proccedSynergies)) {
        for (var psi = 0; psi < hudFb.proccedSynergies.length; psi++) {
          proccedSynSet[hudFb.proccedSynergies[psi]] = true;
        }
      }

      var pips = "";
      for (var i = 0; i < run.maxHp; i++) {
        var alive = i < run.hp;
        var justLost = !alive && hpLostCount > 0 && i >= run.hp && i < run.hp + hpLostCount;
        pips += '<span class="seal-pip' + (alive ? '' : ' lost') + (justLost ? ' just-lost' : '') + '" title="心 Hearts" aria-hidden="true">' + (alive ? '心' : '·') + '</span>';
      }
      if (run.shield > 0) {
        var shieldNewStart = Math.max(0, run.shield - shieldGainedCount);
        for (var s = 0; s < run.shield; s++) {
          var justGained = shieldGainedCount > 0 && s >= shieldNewStart;
          pips += '<span class="seal-pip shield' + (justGained ? ' just-gained' : '') + '" title="护盾 Shield" aria-hidden="true">盾</span>';
        }
      }

      var activeSyns = getActiveSynergies(run);
      var synPills = activeSyns.map(function (syn) {
        var synProc = proccedSynSet[syn.tag] ? " just-procced" : "";
        return '<button type="button" class="syn-pill syn-' + esc(syn.tag) + synProc + '" data-action="inspect-synergy" data-syn="' + esc(syn.tag) + '" title="' + esc(syn.name + ": " + syn.desc) + '">' +
          ico(syn.icon) + '<span>' + esc(syn.name) + '</span>' +
        '</button>';
      }).join("");

      var relicChips = (run.relics || []).map(function (id) {
        var r = RELICS[id];
        if (!r) return "";
        var awake = isAwakened(run, id);
        var relProc = proccedRelicSet[id] ? " just-procced" : "";
        var cls = "relic-chip rarity-" + (r.rarity || "common") + (awake ? " is-awakened active" : "") + relProc;
        return '<button type="button" class="' + cls + '" data-action="inspect-relic" data-relic="' + esc(id) + '" title="' + esc(awake && r.awakeDesc ? r.awakeDesc : r.desc) + '">' +
          ico(r.icon) + '<span>' + esc(r.name) + (awake ? '<span class="awake-plus">+</span>' : '') + '</span>' +
        '</button>';
      }).join("");

      var pactChips = (run.pacts || []).map(function (pid) {
        var p = PACTS.find(function (x) { return x.id === pid; });
        if (!p) return "";
        return '<button type="button" class="relic-chip active" data-action="inspect-pact" data-pact="' + esc(pid) + '" title="' + esc(p.cost + " · " + p.reward) + '">' + ico(p.icon) + '<span>' + esc(p.name) + '</span></button>';
      }).join("");

      var runTotalFloors = getRunTotalFloors(run);
      var endlessMinFloor = runTotalFloors + 1;
      var ascSuffix = run.ascension > 0 ? (' · A' + run.ascension) : '';
      var floorLabel = run.endlessCycle > 0
        ? ('∞ F' + Math.max(endlessMinFloor, run.floor || endlessMinFloor) + ascSuffix)
        : ('F' + Math.max(1, run.floor || 1) + '/' + runTotalFloors + ascSuffix);
      var dailyMutObj = run.dailyMutatorId ? DAILY_MUTATORS.find(function (m) { return m.id === run.dailyMutatorId; }) : null;
      var focusBadgeHtml = "";
      if (run.focusUnit && run.focusUnit !== "all") {
        var fLabel = run.focusUnit === "__weak__" ? "Weak / Due" : run.focusUnit;
        focusBadgeHtml = '<span class="run-hud-stat is-focus" title="Active Study Focus">焦点 ' + esc(fLabel) + '</span>';
      }

      return (
        '<div class="run-hud">' +
          '<div class="run-hud-left">' +
            '<div class="run-hud-seals" aria-label="Hearts ' + run.hp + ' of ' + run.maxHp + (run.shield ? ', Shield ' + run.shield : '') + '">' + pips + '</div>' +
            (run.endlessCycle > 0
              ? '<span class="endless-badge">' + ico("infinity") + '<span>' + esc(floorLabel) + '</span></span>'
              : '<span class="run-hud-stat">' + esc(floorLabel) + '</span>') +
            focusBadgeHtml +
            (dailyMutObj ? '<span class="daily-badge" title="' + esc(dailyMutObj.desc) + '">' + ico("calendar") + '<span>' + esc(dailyMutObj.name) + '</span></span>' : '') +
          '</div>' +
          '<div class="run-hud-right">' +
            '<div class="run-hud-relics">' +
              synPills +
              relicChips +
              pactChips +
              '<span class="small muted">' + run.relics.length + '/' + run.relicCap + '</span>' +
            '</div>' +
            '<button type="button" class="btn btn-soft btn-icon" data-action="abandon-confirm" title="Abandon Run" aria-label="Abandon Run" style="width:32px;height:32px;border-radius:10px">' + ico("flag") + '</button>' +
          '</div>' +
        '</div>'
      );
    }

    function renderLivingSvgFx(mode, impactVariant) {
      // Keep idle artwork serene and gallery-clean; render SVG bursts only on real combat impacts.
      if (!impactVariant) return "";
      var lv = currentLevel || 1;
      var accent = lv === 3 ? "#6e9eff" : (lv === 2 ? "#c084fc" : "#2dd4bf");
      var warm = "#fbbf24";
      var crimson = "#fb5370";
      var slashHtml = "";
      var sparksHtml = "";
      if (impactVariant === "ko" || impactVariant === "crit" || impactVariant === "hit" || impactVariant === "armor") {
        var isHeavySlash = impactVariant === "crit" || impactVariant === "ko" || impactVariant === "armor";
        var mainStroke = impactVariant === "armor" ? "#38c4ff" : (isHeavySlash ? crimson : accent);
        slashHtml =
          '<g class="fx-slash-burst' + (isHeavySlash ? ' is-crit' : '') + '">' +
            '<path d="M44 152 Q204 62 368 20" fill="none" stroke="' + mainStroke + '" stroke-width="' + (isHeavySlash ? '7.5' : '5') + '" stroke-linecap="round"/>' +
            '<path d="M74 156 Q216 80 352 38" fill="none" stroke="' + warm + '" stroke-width="' + (isHeavySlash ? '3.4' : '2.4') + '" stroke-linecap="round"/>' +
            (impactVariant === "ko" || impactVariant === "armor"
              ? '<path d="M96 28 Q210 88 326 150" fill="none" stroke="#ffffff" stroke-width="3.6" stroke-linecap="round"/>'
              : '') +
          '</g>';
      } else if (impactVariant === "parry" || impactVariant === "block") {
        slashHtml =
          '<g class="fx-shield-ring">' +
            '<circle cx="200" cy="86" r="52" fill="none" stroke="#38c4ff" stroke-width="4" stroke-dasharray="14 8"/>' +
            '<circle cx="200" cy="86" r="32" fill="none" stroke="' + accent + '" stroke-width="2.6"/>' +
          '</g>';
      } else if (impactVariant === "hurt") {
        slashHtml =
          '<g class="fx-slash-burst is-crit">' +
            '<path d="M52 24 L348 156 M348 24 L52 156" fill="none" stroke="' + crimson + '" stroke-width="6" stroke-linecap="round" stroke-opacity="0.86"/>' +
          '</g>';
      }

      if (impactVariant === "hit" || impactVariant === "crit" || impactVariant === "ko" || impactVariant === "armor" || impactVariant === "parry" || impactVariant === "block") {
        var spHeavy = impactVariant === "crit" || impactVariant === "ko" || impactVariant === "armor";
        var spCol1 = (impactVariant === "parry" || impactVariant === "block" || impactVariant === "armor") ? "#38c4ff" : (spHeavy ? crimson : accent);
        var spCol2 = (impactVariant === "parry" || impactVariant === "block") ? "#e0f7ff" : warm;
        sparksHtml =
          '<g class="fx-sparks' + (spHeavy ? ' is-heavy' : '') + '" transform="translate(200 84)">' +
            '<line class="fx-spark-dot" x1="0" y1="-16" x2="0" y2="-48" stroke="' + spCol2 + '" stroke-width="2.6" stroke-linecap="round"/>' +
            '<line class="fx-spark-dot" x1="14" y1="-12" x2="44" y2="-34" stroke="' + spCol1 + '" stroke-width="2.6" stroke-linecap="round"/>' +
            '<line class="fx-spark-dot" x1="18" y1="4" x2="54" y2="10" stroke="' + spCol2 + '" stroke-width="2.4" stroke-linecap="round"/>' +
            '<line class="fx-spark-dot" x1="12" y1="14" x2="38" y2="42" stroke="' + spCol1 + '" stroke-width="2.4" stroke-linecap="round"/>' +
            '<line class="fx-spark-dot" x1="-12" y1="14" x2="-38" y2="40" stroke="' + spCol2 + '" stroke-width="2.4" stroke-linecap="round"/>' +
            '<line class="fx-spark-dot" x1="-18" y1="2" x2="-54" y2="8" stroke="' + spCol1 + '" stroke-width="2.6" stroke-linecap="round"/>' +
            '<line class="fx-spark-dot" x1="-14" y1="-12" x2="-44" y2="-32" stroke="' + spCol2 + '" stroke-width="2.6" stroke-linecap="round"/>' +
            '<circle class="fx-spark-dot" cx="28" cy="-26" r="' + (spHeavy ? '3.5' : '2.4') + '" fill="' + spCol1 + '"/>' +
            '<circle class="fx-spark-dot" cx="-32" cy="-20" r="' + (spHeavy ? '3.2' : '2.2') + '" fill="' + spCol2 + '"/>' +
            '<circle class="fx-spark-dot" cx="38" cy="24" r="' + (spHeavy ? '3.1' : '2.1') + '" fill="' + spCol2 + '"/>' +
            '<circle class="fx-spark-dot" cx="-28" cy="28" r="' + (spHeavy ? '3.1' : '2.1') + '" fill="' + spCol1 + '"/>' +
          '</g>';
      }
      if (!slashHtml && !sparksHtml) return "";
      var vb = mode === "boss" ? "0 0 400 180" : "0 0 400 160";
      return (
        '<svg class="art-svg-fx" viewBox="' + vb + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
          slashHtml +
          sparksHtml +
        '</svg>'
      );
    }

    function renderLive2DZone(charId, opts) {
      if (window.NIHAO_CHARS && typeof window.NIHAO_CHARS.renderLive2DZone === "function") {
        try { return window.NIHAO_CHARS.renderLive2DZone(charId, opts); } catch (_) {}
      }
      return "";
    }

    function renderLobby() {
      var realm = REALM_META[currentLevel];
      var rStat = meta.realms[String(currentLevel)] || { clears: 0, bestAsc: -1, a5Cleared: false };
      var prog = getProgressForLevel(currentLevel);
      var masteryPct = prog.total > 0 ? Math.round((prog.done / prog.total) * 100) : 0;
      var frontier = getFrontierPool(currentLevel);
      var dueCount = (frontier.due ? frontier.due.length : 0) + (frontier.learning ? frontier.learning.length : 0);
      var hankoPower = getHankoPower();

      var selectedAsc = lobbyUi.selectedAscByLevel[currentLevel] || 0;
      if (!getAscensionLockState(currentLevel, selectedAsc).unlocked) {
        selectedAsc = 0;
        lobbyUi.selectedAscByLevel[currentLevel] = 0;
      }
      var ascCfg = getAscConfig(selectedAsc);

      var selectedStyleObj = RUN_STYLES[0];
      for (var si = 0; si < RUN_STYLES.length; si++) {
        if (RUN_STYLES[si].id === lobbyUi.selectedStyle) { selectedStyleObj = RUN_STYLES[si]; break; }
      }

      var readyMilestones = 0;
      for (var mi = 0; mi < META_UPGRADES.length; mi++) {
        var mUp = META_UPGRADES[mi];
        var mLv = meta.upgrades[mUp.id] || 0;
        if (mLv < mUp.max && getUpgradeMilestoneStatus(mUp, mLv).unlocked) readyMilestones += 1;
      }

      var levelUnits = getUnitsForLevel(currentLevel);
      var selUnit = lobbyUi.selectedUnit || "all";
      if (selUnit !== "all" && selUnit !== "__weak__" && !levelUnits.some(function (u) { return u.name === selUnit; })) {
        selUnit = "all";
        lobbyUi.selectedUnit = "all";
      }
      var focusChipsHtml =
        '<button type="button" class="focus-chip' + (selUnit === "all" ? ' active' : '') + '" data-action="pick-focus" data-unit="all" aria-pressed="' + (selUnit === "all" ? 'true' : 'false') + '">All HSK ' + currentLevel + '</button>' +
        '<button type="button" class="focus-chip' + (selUnit === "__weak__" ? ' active' : '') + '" data-action="pick-focus" data-unit="__weak__" aria-pressed="' + (selUnit === "__weak__" ? 'true' : 'false') + '">Weak / Due' + (dueCount > 0 ? (' (' + dueCount + ')') : '') + '</button>' +
        levelUnits.map(function (u) {
          var isU = selUnit === u.name;
          return '<button type="button" class="focus-chip' + (isU ? ' active' : '') + '" data-action="pick-focus" data-unit="' + esc(u.name) + '" aria-pressed="' + (isU ? 'true' : 'false') + '">' + esc(u.name) + ' (' + u.count + ')</button>';
        }).join("");

      var flowOn = isFastFlowEnabled();
      var stories = getStoriesBank();
      var doneCount = stories.filter(function (s) { return meta.storiesDone.indexOf(s.id) !== -1; }).length;
      var discRelicCount = (meta.discoveredRelics || []).filter(function (id) { return !!RELICS[id]; }).length;
      var totalRelicCount = DRAFTABLE_RELIC_IDS.length;

      var metaParts = [masteryPct + "% mastered"];
      if (dueCount > 0) metaParts.push(dueCount + " due");
      if (hankoPower.count > 0) metaParts.push(hankoPower.count + " 优" + (hankoPower.startShield ? " (+1 Shield)" : ""));
      if (rStat.bestAsc >= 0) metaParts.push("Best A" + rStat.bestAsc);
      if (rStat.a5Cleared) metaParts.push("Certified");

      var setupParts = [selectedStyleObj.name];
      if (selectedAsc > 0) setupParts.push(ascCfg.code);
      setupParts.push(flowOn ? "Fast Flow" : "Tactical");
      if (lobbyUi.dailyMode) setupParts.push("Daily ON");

      var ctaLabel = lobbyUi.dailyMode
        ? ('Start Daily Trial' + (selectedAsc > 0 ? (' (' + ascCfg.code + ')') : ''))
        : (selUnit === "all"
          ? ('Start Run' + (selectedAsc > 0 ? (' (' + ascCfg.code + ')') : ''))
          : ('Start ' + (selUnit === "__weak__" ? 'Weak Review' : selUnit) + ' Run'));

      var heroCharId = (realm && realm.boss && realm.boss.id) ? realm.boss.id : "crane";
      var lobbyTouchHtml = renderLive2DZone(heroCharId, { context: "lobby" });

      return (
        '<div class="run-lobby">' +
          '<section class="run-lobby-hero lobby-clean-hero has-live2d-mesh">' +
            '<img class="lobby-boss-bg" src="' + esc(realm.boss.art) + '" alt="" aria-hidden="true" onerror="this.style.display=\'none\'" />' +
            '<canvas class="live2d-mesh-canvas is-lobby-mesh" data-mesh-src="' + esc(realm.boss.art) + '" data-mesh-mood="idle" aria-hidden="true"></canvas>' +
            '<div class="lobby-hero-copy">' +
              '<h2 class="lobby-hero-title">' + esc(realm.name) + '</h2>' +
              '<div class="lobby-hero-sub">' + esc(realm.subtitle) + '</div>' +
              '<div class="lobby-meta-line">' + esc(metaParts.join(" · ")) + '</div>' +
            '</div>' +
            lobbyTouchHtml +
          '</section>' +

          '<section class="run-lobby-card lobby-launch-card">' +
            '<div class="lobby-focus-head">' +
              '<strong>Study Focus</strong>' +
              '<span class="small muted">' + esc(selUnit === "all" ? ("All HSK " + currentLevel) : (selUnit === "__weak__" ? "Due & Weak Words" : selUnit)) + '</span>' +
            '</div>' +
            '<div class="focus-chip-row" role="group" aria-label="Study topic focus">' + focusChipsHtml + '</div>' +

            '<button type="button" class="btn btn-primary lobby-start-cta" data-action="start-run">' +
              ico(lobbyUi.dailyMode ? "calendar" : "sword") +
              '<span>' + esc(ctaLabel) + '</span>' +
            '</button>' +

            '<button type="button" class="lobby-setup-row" data-action="open-run-settings">' +
              '<span class="lobby-setup-left">' +
                ico("sliders") +
                '<span>' + esc(setupParts.join(" · ")) + '</span>' +
                (readyMilestones > 0 ? '<span class="lobby-milestone-dot">' + readyMilestones + ' unlock</span>' : '') +
              '</span>' +
              '<span class="lobby-setup-right">Setup ' + ico("arrowRight") + '</span>' +
            '</button>' +

            '<div class="lobby-footer-links">' +
              '<button type="button" class="lobby-quiet-link" data-action="open-relic-codex">' +
                ico("gem") +
                '<span>宝物 Items (' + discRelicCount + '/' + totalRelicCount + ')</span>' +
              '</button>' +
              '<button type="button" class="lobby-quiet-link" data-action="open-archive">' +
                ico("scroll") +
                '<span>故事 Stories (' + doneCount + '/' + stories.length + ')</span>' +
              '</button>' +
            '</div>' +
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
      var floorYMap = Object.create(null);
      var availFloorSet = Object.create(null);
      run.map.nodes.forEach(function (n) {
        nodeLookup[n.id] = n;
        if (floorYMap[n.floor] === undefined) floorYMap[n.floor] = n.y;
        if (availSet[n.id]) availFloorSet[n.floor] = true;
      });

      var inspectedNode = (inspectedMapNodeId && nodeLookup[inspectedMapNodeId]) ? nodeLookup[inspectedMapNodeId] : null;
      if (!inspectedNode) inspectedMapNodeId = null;

      function clampMapCoord(v) {
        return Math.max(6, Math.min(94, v));
      }

      var auraPaths = [];
      var roadPaths = [];
      var fxPaths = [];
      var seedStr = String(run.seed || 1337);

      run.map.edges.forEach(function (ed) {
        var a = nodeLookup[ed.from];
        var b = nodeLookup[ed.to];
        if (!a || !b) return;
        var h1 = hashString32(seedStr + "|" + ed.from + "|" + ed.to + "|1");
        var h2 = hashString32(seedStr + "|" + ed.from + "|" + ed.to + "|2");
        var j1 = ((h1 % 1301) / 100) - 6.5;
        var j2 = ((h2 % 1301) / 100) - 6.5;
        var c1x = clampMapCoord(a.x + (b.x - a.x) * 0.25 + j1).toFixed(2);
        var c1y = clampMapCoord(a.y + (b.y - a.y) * 0.33).toFixed(2);
        var c2x = clampMapCoord(a.x + (b.x - a.x) * 0.75 + j2).toFixed(2);
        var c2y = clampMapCoord(a.y + (b.y - a.y) * 0.67).toFixed(2);
        var d = "M " + a.x + " " + a.y + " C " + c1x + " " + c1y + ", " + c2x + " " + c2y + ", " + b.x + " " + b.y;

        var isTaken = !!(visitedSet[ed.from] && visitedSet[ed.to]);
        var isOpen = !!(ed.from === run.currentNodeId && availSet[ed.to]);
        var isPreview = !!(inspectedNode && (ed.from === inspectedNode.id || ed.to === inspectedNode.id));
        var stateCls = (isTaken ? " is-visited" : (isOpen ? " is-open" : "")) + (isPreview ? " is-preview" : "");

        auraPaths.push('<path class="map-edge-aura' + stateCls + '" d="' + d + '" fill="none" vector-effect="non-scaling-stroke"></path>');
        roadPaths.push('<path class="map-edge-road' + stateCls + '" d="' + d + '" fill="none" vector-effect="non-scaling-stroke"></path>');
        if (isOpen || isTaken || isPreview) {
          fxPaths.push('<path class="map-edge-bead' + stateCls + '" d="' + d + '" fill="none" vector-effect="non-scaling-stroke"></path>');
        }
      });

      function nodeTypeClass(type) {
        if (type === "skirmish" || type === "combat") return "combat";
        if (type === "blitz") return "blitz";
        if (type === "ambush") return "ambush";
        if (type === "elite" || type === "elite_forge") return "elite";
        if (type === "story") return "story";
        if (type === "treasure") return "treasure";
        if (type === "mystery") return "mystery";
        if (type === "shrine") return "shrine";
        if (type === "shop") return "shop";
        if (type === "pact") return "pact";
        if (type === "boss") return "boss";
        return "combat";
      }

      function nodeCalligraphyChar(type) {
        if (type === "skirmish") return "练";
        if (type === "combat") return "战";
        if (type === "blitz") return "配";
        if (type === "story") return "话";
        if (type === "elite_forge") return "句";
        if (type === "ambush") return "听";
        if (type === "treasure") return "宝";
        if (type === "mystery") return "遇";
        if (type === "pact") return "约";
        if (type === "shrine") return "茶";
        if (type === "shop") return "阁";
        if (type === "elite") return "高";
        return "道";
      }

      function nodeShortCaption(n) {
        if (!n || !n.title) return "";
        if (n.type === "boss") return n.title;
        var parts = String(n.title).trim().split(/\s+/);
        if (parts.length >= 2 && /[\u4e00-\u9fff]/.test(parts[0])) {
          return parts.slice(1).join(" ");
        }
        return n.title;
      }

      var nodesHtml = run.map.nodes.map(function (n) {
        var isAvail = !!availSet[n.id];
        var isCur = run.currentNodeId === n.id;
        var isCleared = !!n.cleared;
        var isLocked = !isAvail && !isCleared && !isCur;
        var isInspected = !!(inspectedNode && inspectedNode.id === n.id);
        var typeCls = nodeTypeClass(n.type);
        var stateParts = [];
        if (isCleared) stateParts.push("visited");
        if (isAvail) stateParts.push("available");
        if (isCur) stateParts.push("current");
        if (isLocked) stateParts.push("locked");
        if (isInspected) stateParts.push("is-inspected");
        var stateCls = stateParts.join(" ");

        var innerHtml = "";
        if (n.type === "boss") {
          var bossLvForNode = n.bossLevel ? normalizeLevel(n.bossLevel) : run.level;
          var bossArt = (REALM_META[bossLvForNode] && REALM_META[bossLvForNode].boss && REALM_META[bossLvForNode].boss.art) || ("assets/art/boss-hsk" + bossLvForNode + ".webp");
          innerHtml =
            '<span class="map-node-crest is-boss-altar">' +
              '<span class="map-boss-halo" aria-hidden="true"></span>' +
              '<img class="map-boss-portrait" src="' + esc(bossArt) + '" alt="" decoding="async" />' +
              '<span class="map-boss-crown"><span>终考</span></span>' +
            '</span>' +
            (isCleared ? '<span class="map-node-seal" aria-label="Cleared">印</span>' : '') +
            '<span class="map-node-label is-boss-label">' + esc(n.title) + '</span>';
        } else {
          innerHtml =
            '<span class="map-node-crest">' +
              '<span class="map-node-glyph"><span class="map-node-hanzi">' + nodeCalligraphyChar(n.type) + '</span></span>' +
            '</span>' +
            (isCleared ? '<span class="map-node-seal" aria-label="Cleared">印</span>' : '') +
            '<span class="map-node-label">' + esc(nodeShortCaption(n)) + '</span>';
        }

        var wrapCls = "map-node-wrap" +
          (isAvail ? " is-available" : "") +
          (n.type === "boss" ? " is-boss is-boss-wrap" : "") +
          (isCur ? " is-current is-current-wrap" : "");

        return (
          '<div class="' + wrapCls + '" style="left:' + n.x + '%;top:' + n.y + '%">' +
            '<button type="button" class="map-node ' + typeCls + (stateCls ? ' ' + stateCls : '') + '" ' +
              'data-action="enter-node" data-node="' + esc(n.id) + '" ' +
              'title="' + esc(n.title + (n.sub ? " · " + n.sub : "")) + '" ' +
              (isAvail ? '' : 'aria-disabled="true"') + '>' +
              innerHtml +
            '</button>' +
            (isCur ? '<span class="map-player-beacon" aria-label="Current location"><span>在此</span></span>' : '') +
          '</div>'
        );
      }).join("");

      var isEndlessMap = !!(run.endlessCycle > 0 || (run.map && run.map.isEndless));
      var runTotalFloors = getRunTotalFloors(run);
      var isTenFloor = !isEndlessMap && runTotalFloors >= 10;
      var stageCls = isEndlessMap ? "is-map-endless" : (isTenFloor ? "is-map-10" : "is-map-6");
      var mapTitle = isEndlessMap
        ? ("无尽 · Endless Cycle " + (run.endlessCycle || 1))
        : REALM_META[run.level].name;
      var endlessStartFl = (run.map && run.map.startFloor) ? run.map.startFloor : (runTotalFloors + 1);
      var mapFloorBadge = isEndlessMap
        ? ("F" + endlessStartFl + "–" + (endlessStartFl + 2))
        : ("Floor " + Math.min(runTotalFloors, (run.floor || 0) + 1) + " / " + runTotalFloors);

      var railHtml = Object.keys(floorYMap).map(function (fk) {
        var flNum = Number(fk);
        var isCurFl = !!availFloorSet[flNum];
        return '<span class="map-rail-floor' + (isCurFl ? ' is-active' : '') + '" style="top:' + floorYMap[fk] + '%">F' + flNum + '</span>';
      }).join("");

      var actRibbonsHtml = "";
      if (isTenFloor) {
        var realmActs = REALM_ACTS[run.level] || REALM_ACTS[1];
        for (var ai = 0; ai < realmActs.length; ai++) {
          var actObj = realmActs[ai];
          var actY = typeof actObj.y === "number" ? actObj.y : (ai === 0 ? 2.0 : (ai === 1 ? 29.2 : 59.0));
          actRibbonsHtml +=
            '<div class="map-act-ribbon is-act-' + actObj.id + '" style="top:' + actY + '%" title="' + esc(actObj.title) + '" aria-hidden="true">' +
              '<span>' + esc(actObj.ribbon || actObj.title) + '</span>' +
            '</div>';
        }
      }

      var inspectBarHtml = "";
      if (inspectedNode) {
        var inspectStatus = "Upcoming room";
        if (inspectedNode.cleared) {
          inspectStatus = "Already cleared";
        } else if (availSet[inspectedNode.id] || availIds.some(function (aid) {
          var an = nodeLookup[aid];
          return an && Array.isArray(an.next) && an.next.indexOf(inspectedNode.id) !== -1;
        })) {
          inspectStatus = "Reachable next";
        }
        inspectBarHtml =
          '<div class="map-inspect-bar" role="status" aria-live="polite">' +
            '<div class="map-inspect-info">' +
              '<div class="map-inspect-title">' +
                '<span class="map-inspect-glyph">' + (inspectedNode.type === "boss" ? "终" : nodeCalligraphyChar(inspectedNode.type)) + '</span>' +
                '<strong>F' + inspectedNode.floor + ' · ' + esc(inspectedNode.title) + '</strong>' +
                (inspectedNode.sub ? '<span class="map-inspect-sub">— ' + esc(inspectedNode.sub) + '</span>' : '') +
              '</div>' +
              '<div class="map-inspect-status">' + esc(inspectStatus) + '</div>' +
            '</div>' +
            '<button type="button" class="btn btn-soft btn-icon map-inspect-close" data-action="map-inspect-close" aria-label="Dismiss preview">' + ico("x") + '</button>' +
          '</div>';
      }

      var rollerTopHtml = '<div class="map-roller map-roller-top" aria-hidden="true"><i class="map-roller-rod"></i><i class="map-roller-finial"></i><i class="map-roller-rod"></i></div>';
      var rollerBotHtml = '<div class="map-roller map-roller-bottom" aria-hidden="true"><i class="map-roller-rod"></i><i class="map-roller-finial"></i><i class="map-roller-rod"></i></div>';
      var atmoSvgHtml =
        '<svg class="map-atmo-svg" viewBox="0 0 360 1150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
          '<defs>' +
            '<radialGradient id="mapMistGrad" cx="50%" cy="50%" r="50%">' +
              '<stop offset="0%" stop-color="currentColor" stop-opacity="0.18"/>' +
              '<stop offset="55%" stop-color="currentColor" stop-opacity="0.06"/>' +
              '<stop offset="100%" stop-color="currentColor" stop-opacity="0"/>' +
            '</radialGradient>' +
          '</defs>' +
          '<ellipse class="map-mist map-mist-1" cx="120" cy="240" rx="220" ry="64" fill="url(#mapMistGrad)" />' +
          '<ellipse class="map-mist map-mist-2" cx="250" cy="680" rx="230" ry="72" fill="url(#mapMistGrad)" />' +
          '<g class="map-petal map-petal-1"><ellipse cx="72" cy="90" rx="4.2" ry="1.8" transform="rotate(-22 72 90)" /></g>' +
          '<g class="map-petal map-petal-2"><ellipse cx="290" cy="260" rx="3.8" ry="1.6" transform="rotate(18 290 260)" /></g>' +
          '<g class="map-petal map-petal-3"><ellipse cx="140" cy="520" rx="4.0" ry="1.7" transform="rotate(-14 140 520)" /></g>' +
          '<g class="map-petal map-petal-4"><ellipse cx="264" cy="840" rx="3.8" ry="1.7" transform="rotate(24 264 840)" /></g>' +
          '<circle class="map-mote map-mote-1" cx="96" cy="360" r="2.1" />' +
          '<circle class="map-mote map-mote-2" cx="254" cy="590" r="1.8" />' +
          '<circle class="map-mote map-mote-3" cx="176" cy="960" r="2.2" />' +
        '</svg>';

      return (
        renderHud(run) +
        '<section class="run-map map-scroll-frame" data-realm="' + run.level + '">' +
          '<div class="row map-header">' +
            '<div style="min-width:0">' +
              '<h3 class="map-title">' + esc(mapTitle) + '</h3>' +
              '<div class="map-subtitle">Tap a glowing seal to enter, or tap ahead to preview</div>' +
            '</div>' +
            '<span class="map-floor-count' + (isEndlessMap ? ' is-endless' : '') + '">' + esc(mapFloorBadge) + '</span>' +
          '</div>' +
          rollerTopHtml +
          '<div class="run-map-scroll">' +
            '<div class="run-map-stage ' + stageCls + '">' +
              '<img class="map-bg-art" src="assets/art/map-hsk' + run.level + '.webp" alt="" decoding="async" aria-hidden="true" />' +
              '<div class="map-bg-scrim" aria-hidden="true"></div>' +
              atmoSvgHtml +
              '<svg class="map-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
                '<g class="map-edges-aura">' + auraPaths.join("") + '</g>' +
                '<g class="map-edges-road">' + roadPaths.join("") + '</g>' +
                '<g class="map-edges-fx">' + fxPaths.join("") + '</g>' +
              '</svg>' +
              railHtml +
              actRibbonsHtml +
              nodesHtml +
            '</div>' +
          '</div>' +
          rollerBotHtml +
          inspectBarHtml +
        '</section>'
      );
    }

    function renderStanceSelector(run, combat) {
      var enemy = combat.enemy;
      var intent = enemy.nextIntent || { kind: "strike", label: enemy.intent || "Strike · -1 HP", dmg: 1 };
      var recBreak = enemy.armor > 0 || !!intent.isFortify;
      var recGuard = !!intent.isHeavy;
      var isCallig = run.style === "calligrapher";
      var echoReady = hasDueEchoReady(run);
      var hasEdict = hasRelic(run, "imperial_edict");
      var riposteReady = combat.riposteCharge > 0;

      var cueText = "Choose your tactical stance for this turn.";
      if (intent.isHeavy) {
        cueText = "Heavy (-2 HP) telegraphed — Guard counters for +2 护盾 Shield!";
      } else if (enemy.armor > 0) {
        cueText = "Enemy Armor active — Break shatters Armor & applies Exposed!";
      } else if (intent.isFortify) {
        cueText = "Fortify (+1 Armor) incoming — Break stops the Armor gain!";
      } else if (intent.kind === "ambush") {
        cueText = "Tone Check incoming — Guard Tone Parry counters cleanly!";
      } else if (hasEdict && combat.lastStance) {
        cueText = "折扇 Folding Fan: Switch stance from " + combat.lastStance.toUpperCase() + " to stack Flow!";
      }

      var btnsHtml = STANCES.map(function (st) {
        var isEdictSwap = hasEdict && combat.lastStance && st.id !== combat.lastStance;
        var isRec = (st.id === "break" && recBreak) || (st.id === "guard" && recGuard) || (!recBreak && !recGuard && isEdictSwap);
        var modText = st.modality;
        var effText = st.effect;
        if (st.id === "guard" && isCallig) {
          modText = "护盾 Write Shield";
          effText = "0.65× · +1/+2 Shield";
        } else if (st.id === "guard") {
          effText = intent.isHeavy ? "0.8× · +2 Shield!" : "0.8× · +1 Shield";
        } else if (st.id === "break") {
          effText = enemy.armor > 0 ? "1.7× · Shatters!" : "1.7× · Armor Break";
        }
        if (isEdictSwap) {
          effText += " · Swap!";
        }
        return (
          '<button type="button" class="stance-btn' + (isRec ? ' is-recommended' : '') + '" data-action="pick-stance" data-stance="' + esc(st.id) + '">' +
            (st.hanzi ? '<span class="stance-wm" aria-hidden="true">' + esc(st.hanzi) + '</span>' : '') +
            '<span class="stance-btn-name">' + esc(st.name) + '</span>' +
            '<span class="stance-btn-sub">' + esc(modText) + '</span>' +
            '<span class="stance-btn-eff">' + esc(effText) + '</span>' +
          '</button>'
        );
      }).join("");

      return (
        '<div>' +
          '<div class="row" style="margin-bottom:6px;gap:6px;flex-wrap:wrap">' +
            '<span class="small muted" style="font-weight:700">' + esc(cueText) + '</span>' +
            '<div class="gap">' +
              (riposteReady ? '<span class="echo-badge">' + ico("bell") + '<span>Riposte +' + (isAwakened(run, "resonance_bell") ? 16 : 10) + '</span></span>' : '') +
              (hasEdict && combat.edictFlow > 0 ? '<span class="echo-badge">' + ico("crown") + '<span>Edict ×' + combat.edictFlow + '</span></span>' : '') +
              (echoReady ? '<span class="echo-badge">' + ico("sparkle") + '<span>Echo Ready</span></span>' : '') +
            '</div>' +
          '</div>' +
          '<div class="stance-row">' + btnsHtml + '</div>' +
        '</div>'
      );
    }

    function renderGuardSealPrompt(run, prompt) {
      var noGuide = hasPact(run, "no_guide") || (run.combat && run.combat.enemy && run.combat.enemy.isBoss && run.ascension >= 3);
      var w = prompt.word || { h: prompt.sealChar, p: "", m: "" };
      return (
        '<div class="run-prompt-box">' +
          '<span class="tag gold">' + esc(prompt.title || "写 Write · 护盾 Shield") + '</span>' +
          (noGuide
            ? '<div class="hanzi" style="font-size:48px;line-height:1.15;margin:10px 0">?</div>' +
              '<div class="pinyin" style="font-size:17px">' + esc(w.p || "Listen & write from memory") + '</div>' +
              (w.m ? '<div class="small muted" style="margin-top:2px">' + esc(w.m) + '</div>' : '')
            : '<div class="hanzi" style="font-size:58px;line-height:1.15;margin:10px 0">' + esc(prompt.sealChar) + '</div>') +
          '<div class="small muted" style="margin:8px 0 12px">' + esc(prompt.promptText) + (noGuide ? ' (Memory Mode!)' : '') + '</div>' +
          '<button type="button" class="btn btn-primary" style="width:100%" data-action="guard-seal-draw">' +
            ico("brush") + '<span>Write for 护盾 Shield' + (noGuide ? '' : (' — 「' + esc(prompt.sealChar) + '」')) + '</span>' +
          '</button>' +
        '</div>'
      );
    }

    function renderCombatView(run) {
      var combat = run.combat;
      var enemy = combat.enemy;
      var prompt = combat.prompt;
      var hpPct = Math.max(0, Math.min(100, Math.round((enemy.hp / Math.max(1, enemy.maxHp)) * 100)));
      var prevHpPct = Math.max(hpPct, Math.min(100, Math.round(((typeof enemy.prevHp === "number" ? enemy.prevHp : enemy.hp) / Math.max(1, enemy.maxHp)) * 100)));
      var finisherThreshold = getFinisherStep(run);
      var nextFinAt = typeof combat.nextFinisherAt === "number" ? combat.nextFinisherAt : finisherThreshold;
      var canVoluntaryFinisher = !combat.feedback && !enemy.sealActive && !combat.pendingScout &&
        (!prompt || (prompt.kind !== "scout" && prompt.kind !== "boss_seal" && prompt.kind !== "guard_seal")) &&
        combat.combo >= nextFinAt;
      var exposedHtml = enemy.exposed ? '<span class="status-exposed">Exposed +35%</span>' : '';

      var armorPipsHtml = "";
      if (enemy.maxArmor > 0 || enemy.armor > 0) {
        var totalArm = Math.max(enemy.maxArmor || 0, enemy.armor || 0);
        var pipsArr = [];
        for (var a = 0; a < totalArm; a++) {
          var broken = a >= enemy.armor;
          pipsArr.push('<span class="armor-pip' + (broken ? ' broken' : '') + '" title="' + (broken ? 'Armor Shattered' : 'Armor — break with Sentence Forge') + '">甲</span>');
        }
        armorPipsHtml = '<div class="enemy-armor-row">' + pipsArr.join("") + '<span class="small muted">' + (enemy.armor > 0 ? (enemy.armor + ' Armor') : 'Armor Broken') + '</span></div>';
      }

      var floatHtml = "";
      var impactVariant = "";
      if (lastCombatFloatText) {
        impactVariant = lastCombatFloatText.variant || "hit";
        var fCls = "dmg-float" + (lastCombatFloatText.variant ? " " + lastCombatFloatText.variant : "");
        floatHtml = '<div class="' + fCls + '">' + esc(lastCombatFloatText.text) + '</div>';
        lastCombatFloatText = null;
      }

      var intent = enemy.nextIntent || { kind: "strike", label: enemy.intent || "Strike · -1 HP" };
      var intentVariant = "";
      if (enemy.sealActive || intent.isSpecial) intentVariant = " special";
      else if (intent.isHeavy) intentVariant = " is-heavy";
      else if (intent.isFortify) intentVariant = " is-fortify";
      else if (enemy.armor > 0) intentVariant = " armor";

      var heat = combat.combo >= 5 ? 3 : (combat.combo >= 3 ? 2 : (combat.combo >= 1 ? 1 : 0));
      var comboHtml = combat.combo > 0
        ? '<span class="combo-pill" data-heat="' + heat + '" title="Hit Combo">' + ico("flame") + '<span>' + combat.combo + '×</span></span>'
        : '';

      var isKoStage = !!(enemy.hp <= 0 || combat.pendingKill);
      var impactFlashHtml = impactVariant
        ? '<div class="stage-impact-flash is-' + esc(impactVariant) + '" aria-hidden="true"></div>'
        : '';

      var enemyArt = enemy.art || (ENEMY_ARCHETYPES[enemy.id] && ENEMY_ARCHETYPES[enemy.id].art) || null;
      var enemyMood = "idle";
      if (isKoStage) enemyMood = "ko";
      else if (combat.feedback && combat.feedback.type === "hit") enemyMood = "hurt";
      else if (combat.feedback && combat.feedback.type === "miss") enemyMood = "taunt";
      var combatTouchHtml = renderLive2DZone(enemy.id, { context: "combat" });
      var heavyAttr = intent.isHeavy ? '1' : '0';
      var stageHtml = "";
      if (enemy.isBoss) {
        var phasePips = "";
        var maxP = enemy.maxPhases || 2;
        for (var pp = 1; pp <= maxP; pp++) {
          var pCls = pp < enemy.phase ? "done" : (pp === enemy.phase ? "is-active" : "");
          phasePips += '<span class="' + pCls + '">P' + pp + '</span>';
        }
        stageHtml =
          '<div class="enemy-stage is-boss is-illustrated has-live2d-mesh' + (isKoStage ? ' is-ko-stage' : '') + '">' +
            (enemyArt ? '<img class="boss-hero-img" src="' + esc(enemyArt) + '" alt="' + esc(enemy.name) + '" onerror="this.style.display=\'none\'" /><canvas class="live2d-mesh-canvas is-stage-mesh" data-mesh-src="' + esc(enemyArt) + '" data-mesh-mood="' + esc(enemyMood) + '" data-mesh-heavy="' + heavyAttr + '" aria-hidden="true"></canvas>' : '') +
            '<div class="boss-hero-scrim" aria-hidden="true"></div>' +
            combatTouchHtml +
            impactFlashHtml +
            renderLivingSvgFx("boss", impactVariant) +
            '<div class="stage-top-bar">' +
              '<div class="boss-phase-pips" aria-label="Boss Phase ' + enemy.phase + ' of ' + maxP + '">' + phasePips + '</div>' +
              '<div class="gap">' +
                exposedHtml +
                '<span class="intent-badge' + intentVariant + '">' + ico(enemy.icon) + '<span>' + esc(intent.label || enemy.intent) + '</span></span>' +
                comboHtml +
              '</div>' +
            '</div>' +
            '<div class="boss-hero-content">' +
              '<div class="row" style="align-items:baseline;gap:8px">' +
                '<div class="enemy-name">' + esc(enemy.name) + '</div>' +
                '<strong class="small">' + enemy.hp + ' / ' + enemy.maxHp + ' HP</strong>' +
              '</div>' +
              '<div class="enemy-hp-bar">' +
                '<div class="enemy-hp-trail" style="width:' + prevHpPct + '%"></div>' +
                '<div class="enemy-hp-fill" style="width:' + hpPct + '%"></div>' +
              '</div>' +
              (armorPipsHtml ? '<div class="row small muted">' + armorPipsHtml + '</div>' : '') +
            '</div>' +
          '</div>';
      } else if (enemyArt) {
        stageHtml =
          '<div class="enemy-stage is-illustrated has-live2d-mesh' + (enemy.isElite ? ' is-elite' : '') + (isKoStage ? ' is-ko-stage' : '') + '">' +
            '<img class="boss-hero-img" src="' + esc(enemyArt) + '" alt="' + esc(enemy.name) + '" onerror="this.style.display=\'none\'" />' +
            '<canvas class="live2d-mesh-canvas is-stage-mesh" data-mesh-src="' + esc(enemyArt) + '" data-mesh-mood="' + esc(enemyMood) + '" data-mesh-heavy="' + heavyAttr + '" aria-hidden="true"></canvas>' +
            '<div class="boss-hero-scrim" aria-hidden="true"></div>' +
            combatTouchHtml +
            impactFlashHtml +
            renderLivingSvgFx("enemy", impactVariant) +
            '<div class="stage-top-bar" style="justify-content:flex-end">' +
              '<div class="gap">' +
                exposedHtml +
                '<span class="intent-badge' + intentVariant + '">' + ico(enemy.icon) + '<span>' + esc(intent.label || enemy.intent) + '</span></span>' +
                comboHtml +
              '</div>' +
            '</div>' +
            '<div class="boss-hero-content">' +
              '<div class="row" style="align-items:baseline;gap:8px">' +
                '<div class="enemy-name">' + esc(enemy.name) + '</div>' +
                '<strong class="small">' + enemy.hp + ' / ' + enemy.maxHp + ' HP</strong>' +
              '</div>' +
              '<div class="enemy-hp-bar">' +
                '<div class="enemy-hp-trail" style="width:' + prevHpPct + '%"></div>' +
                '<div class="enemy-hp-fill" style="width:' + hpPct + '%"></div>' +
              '</div>' +
              (armorPipsHtml ? '<div class="row small muted">' + armorPipsHtml + '</div>' : '') +
            '</div>' +
          '</div>';
      } else {
        var crestSvg = ENEMY_CRESTS[enemy.id] || ico(enemy.icon);
        var wmChar = enemy.hanzi ? Array.from(enemy.hanzi)[0] : "墨";
        stageHtml =
          '<div class="enemy-stage">' +
            '<div class="enemy-crest" aria-hidden="true">' +
              '<span class="enemy-crest-wm">' + esc(wmChar) + '</span>' +
              crestSvg +
            '</div>' +
            '<div class="enemy-info">' +
              '<div class="enemy-head-row">' +
                '<div>' +
                  '<div class="enemy-name">' + esc(enemy.name) + '</div>' +
                  '<div class="small muted">' + esc(enemy.subtitle || '') + '</div>' +
                '</div>' +
                '<div class="gap">' +
                  exposedHtml +
                  '<span class="intent-badge' + intentVariant + '">' + ico(enemy.icon) + '<span>' + esc(intent.label || enemy.intent) + '</span></span>' +
                  comboHtml +
                '</div>' +
              '</div>' +
              '<div class="enemy-hp-bar">' +
                '<div class="enemy-hp-trail" style="width:' + prevHpPct + '%"></div>' +
                '<div class="enemy-hp-fill" style="width:' + hpPct + '%"></div>' +
              '</div>' +
              '<div class="row small muted">' +
                (armorPipsHtml || '<span>' + esc(enemy.hanzi) + '</span>') +
                '<strong>' + enemy.hp + ' / ' + enemy.maxHp + ' HP</strong>' +
              '</div>' +
            '</div>' +
          '</div>';
      }

      var bodyHtml = "";
      if (combat.feedback) {
        bodyHtml = renderCombatFeedback(run, combat);
      } else if (!prompt) {
        bodyHtml = renderStanceSelector(run, combat);
      } else if (prompt.kind === "scout") {
        bodyHtml = renderScoutPrompt(prompt);
      } else if (prompt.kind === "boss_seal") {
        bodyHtml = renderBossSealPrompt(run, prompt);
      } else if (prompt.kind === "guard_seal") {
        bodyHtml = renderGuardSealPrompt(run, prompt);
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
          stageHtml +

          (canVoluntaryFinisher
            ? '<button type="button" class="btn btn-primary" style="width:100%" data-action="brush-finisher">' +
                ico("brush") + '<span>写字 Finisher Ready (2.5x CRIT)</span>' +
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
      var toneGuideHtml = formatToneNumbersHtml(w.h, w.p || "");
      var exCol = (ex && ex.h) ? colorizePair(ex.h, ex.p || "", false) : null;
      var glossHtml = (ex && ex.h) ? buildSentenceGlossHtml(ex.h, getAllWordsMap(), w.h) : "";
      var gTip = getGrammarTip(w.h, ex && ex.h, true);
      var sandhiTip = getSandhiTip(w.h, w.p || "");
      return (
        '<div class="run-prompt-box" style="padding:12px 14px">' +
          '<div class="row" style="margin-bottom:4px">' +
            '<div class="gap">' +
              '<span class="tag gold">NEW · SCOUT</span>' +
              '<span class="small muted" style="font-size:11px">0 DMG · Queued for Echo</span>' +
            '</div>' +
            '<button type="button" class="btn btn-soft btn-icon" style="width:34px;height:34px" data-action="speak-text" data-text="' + esc(w.h) + '" aria-label="Replay audio">' + ico("speaker") + '</button>' +
          '</div>' +
          '<div class="hanzi" style="font-size:38px;line-height:1.1">' + col.hanziHtml + '</div>' +
          '<div style="font-size:15px;font-weight:800;margin-top:2px">' + col.pinyinHtml + ' · ' + esc(w.m || "") + '</div>' +
          toneGuideHtml +
          (intel && intel.summary ? renderIntelHook("Radical Memory Hook", intel.summary) : '') +
          (gTip ? renderIntelHook("Grammar Note", gTip) : '') +
          (sandhiTip ? '<div class="fb-sandhi-note small" style="margin-top:6px;text-align:left">' + sandhiTip + '</div>' : '') +
          (ex && ex.h
            ? '<div class="tile fb-example-box" style="margin-top:8px;padding:9px 11px;text-align:left">' +
                '<div class="row" style="gap:6px;align-items:flex-start">' +
                  '<div style="flex:1;min-width:0">' +
                    '<div style="font-weight:800;font-size:15px">' + (exCol ? exCol.hanziHtml : esc(ex.h)) + '</div>' +
                    '<div class="small muted" style="font-size:11.5px;margin-top:2px">' + (exCol && ex.p ? exCol.pinyinHtml : esc(ex.p || "")) + (ex.m ? ' · ' + esc(ex.m) : '') + '</div>' +
                  '</div>' +
                  '<button type="button" class="btn btn-soft btn-icon" style="width:28px;height:28px;border-radius:9px" data-action="speak-text" data-text="' + esc(ex.h) + '" aria-label="Hear example">' + ico("speaker") + '</button>' +
                '</div>' +
                glossHtml +
              '</div>'
            : '') +
          '<button type="button" class="btn btn-primary" style="width:100%;margin-top:9px" data-action="scout-engage">' +
            ico("check") + '<span>Got It — Engage!</span>' +
          '</button>' +
        '</div>'
      );
    }

    function renderBossSealPrompt(run, prompt) {
      var noGuide = hasPact(run, "no_guide") || run.ascension >= 3;
      var w = prompt.word || { h: prompt.sealChar, p: "", m: "" };
      return (
        '<div class="run-prompt-box">' +
          '<span class="tag gold">' + esc(prompt.title) + '</span>' +
          (noGuide
            ? '<div class="hanzi" style="font-size:52px;line-height:1.15;margin:10px 0">?</div>' +
              '<div class="row" style="justify-content:center;gap:8px;margin-bottom:4px">' +
                '<strong class="pinyin" style="font-size:18px">' + esc(w.p || "Write from memory") + '</strong>' +
                '<button type="button" class="btn btn-soft btn-icon" style="width:30px;height:30px;border-radius:10px" data-action="speak-text" data-text="' + esc(prompt.sealChar) + '" aria-label="Hear character">' + ico("speaker") + '</button>' +
              '</div>' +
              (w.m ? '<div class="small muted">' + esc(w.m) + '</div>' : '')
            : '<div class="hanzi" style="font-size:62px;line-height:1.15;margin:10px 0">' + esc(prompt.sealChar) + '</div>') +
          '<div class="small muted" style="margin:8px 0 12px">' + (noGuide ? 'Memory Writing Test: write from memory (>=60% to pass, >=78% CRIT).' : esc(prompt.promptText)) + '</div>' +
          '<button type="button" class="btn btn-primary" style="width:100%" data-action="boss-seal-draw">' +
            ico("brush") + '<span>Take Writing Test' + (noGuide ? '' : (' — Write 「' + esc(prompt.sealChar) + '」')) + '</span>' +
          '</button>' +
        '</div>'
      );
    }

    function renderToneParryPrompt(run, combat, prompt) {
      var parrySec = (getParryLimitMs(run) / 1000).toFixed(1);
      var statusText = prompt.echoRetryActive
        ? "0.8× 古琴 Guqin Retry"
        : (prompt.audioListening ? "Listening..." : ("Parry <" + parrySec + "s (+25% DMG)"));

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
          '<div class="row" style="margin-bottom:6px;gap:6px;flex-wrap:wrap">' +
            '<div class="gap">' +
              '<span class="tag">' + esc(prompt.title) + '</span>' +
              (prompt.isRevenge ? '<span class="echo-badge is-revenge">↻ Review</span>' : (prompt.isEcho ? '<span class="echo-badge">' + ico("sparkle") + '<span>Echo S' + (prompt.echoStage || 1) + '</span></span>' : '')) +
            '</div>' +
            '<span class="small muted" data-parry-status>' + esc(statusText) + '</span>' +
          '</div>' +
          '<div class="run-timer-bar" style="margin-bottom:10px"><div class="run-timer-fill" style="width:100%"></div></div>' +
          (prompt.isSandhi && hasRelic(run, "sandhi_compass") && prompt.sandhiNote
            ? renderIntelHook("罗盘 Compass" + (isAwakened(run, "sandhi_compass") ? "+" : ""), prompt.sandhiNote + " (+1 护盾 Shield" + (isAwakened(run, "sandhi_compass") ? ", -1 Armor & +8 DMG" : "") + " on parry)")
            : '') +
          (hasRelic(run, "cicada_pitchfork")
            ? '<div class="intel-hook" style="margin-bottom:6px">' + ico("pitchfork") + ' <span>玉蝉 Jade Cicada' + (isAwakened(run, "cicada_pitchfork") ? '+' : '') + ': Answer in &lt;' + (isAwakened(run, "cicada_pitchfork") ? '1.85s' : '1.5s') + ' for Double Strike (+' + (isAwakened(run, "cicada_pitchfork") ? '65%' : '50%') + ') &amp; +1 护盾 Shield!</span></div>'
            : '') +
          (prompt.echoRetryActive
            ? '<div class="intel-hook">' +
                '<div class="intel-hook-head">' + ico("wave") + '<span>古琴 Guqin · 0.8x Free Retry</span></div>' +
                '<p>Listen closely at 0.8× speed and parry again (pitch curve reveals after answering).</p>' +
              '</div>'
            : '') +
          '<div class="run-prompt-box" style="margin:8px 0 10px">' +
            '<button type="button" class="btn btn-sky" data-action="speak-text" data-text="' + esc(prompt.speakText) + '"' + (prompt.echoRetryActive ? ' data-rate="0.8"' : '') + '>' +
              ico("speaker") + '<span>' + (prompt.echoRetryActive ? 'Replay 0.8× Audio' : 'Replay Audio') + '</span>' +
            '</button>' +
            '<div class="small muted" style="margin-top:8px">' + esc(prompt.promptText) + '</div>' +
            (prompt.cue ? '<div class="small muted" style="margin-top:2px">' + esc(prompt.cue) + '</div>' : '') +
          '</div>' +
          '<div class="opts' + (prompt.subkind === "single" ? ' opts-tones5' : '') + '">' + optsHtml + '</div>' +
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
      var compOnly = formatRadicalCompOnly(intel);

      return (
        '<div class="forge-tray">' +
          '<div class="row">' +
            '<div class="gap">' +
              '<span class="tag gold">' + esc(prompt.title) + '</span>' +
              (prompt.isRevenge ? '<span class="echo-badge is-revenge">↻ Review</span>' : (prompt.isEcho ? '<span class="echo-badge">' + ico("sparkle") + '<span>Echo S' + (prompt.echoStage || 1) + '</span></span>' : '')) +
            '</div>' +
            (combat.enemy.armor > 0 ? '<span class="small muted">Shatters Armor (+10 DMG)</span>' : '') +
          '</div>' +
          '<div class="run-prompt-box"><strong>"' + esc(prompt.meaningCue) + '"</strong></div>' +
          (hasRelic(run, "clause_cue") && prompt.grammarTip ? renderIntelHook("词典 Dictionary", prompt.grammarTip) : '') +
          (compOnly ? renderIntelHook("Radical Components", compOnly) : '') +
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
      var hasPhoenix = hasRelic(run, "phoenix_scroll");
      var blindGambleOn = !!(hasPhoenix && combat.blindGamble);
      var alreadyBlindPrompt = !!(prompt.blind && prompt.hidePinyin);
      var stripTones = !!prompt.blind || blindGambleOn;
      var hidePinyin = (!!prompt.hidePinyin || blindGambleOn) && (!combat.lanternRevealed || blindGambleOn);
      var lanternLeft = Math.max(0, getLanternMaxCharges(run) - (run.lanternFloorUsed || 0));
      var canLantern = hasRelic(run, "pinyin_lantern") && hidePinyin && !blindGambleOn && run.ascension < 5 && lanternLeft > 0;
      var intel = hasRelic(run, "radical_scout") ? getIntel(w.h) : null;
      var compOnly = formatRadicalCompOnly(intel);

      // Fade Cloze English meaningCue OFF at HSK 2+ / A1+ OR when Go Blind gamble is armed!
      var showMeaningCue = run.level === 1 && run.ascension === 0 && !!prompt.meaningCue && !blindGambleOn;

      var displayHtml = "";
      if (prompt.subkind === "cloze") {
        displayHtml =
          '<div class="hanzi" style="font-size:24px;line-height:1.4">' + esc(prompt.sentence) + '</div>' +
          (showMeaningCue ? '<div class="small muted" style="margin-top:4px">' + esc(prompt.meaningCue) + '</div>' : '');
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

      var phDmgPct = isAwakened(run, "phoenix_scroll") ? 75 : 55;
      var phBonusTxt = isAwakened(run, "phoenix_scroll") ? "+1 Shield" : "+1 Combo";

      return (
        '<div>' +
          '<div class="row" style="margin-bottom:8px;gap:6px;flex-wrap:wrap">' +
            '<div class="gap">' +
              '<span class="tag">' + esc(prompt.title) + (stripTones ? ' · Blind' : '') + '</span>' +
              (prompt.isRevenge ? '<span class="echo-badge is-revenge">↻ Review</span>' : (prompt.isEcho ? '<span class="echo-badge">' + ico("sparkle") + '<span>Echo S' + (prompt.echoStage || 1) + '</span></span>' : '')) +
            '</div>' +
            '<div class="gap">' +
              (hasPhoenix
                ? '<button type="button" class="blind-gamble-btn' + (blindGambleOn ? ' active' : '') + '" data-action="toggle-blind-gamble" aria-pressed="' + (blindGambleOn ? 'true' : 'false') + '">' +
                    ico("flame") +
                    '<span>' + (alreadyBlindPrompt
                      ? (blindGambleOn ? ('Blind Risk ON (+' + phDmgPct + '% · +1 Miss DMG)') : ('Go Blind (+' + phDmgPct + '% · ' + phBonusTxt + ' · +1 Risk)'))
                      : (blindGambleOn ? ('Blind ON (+' + phDmgPct + '% · ' + phBonusTxt + ')') : ('Go Blind (+' + phDmgPct + '% · ' + phBonusTxt + ')'))) + '</span>' +
                  '</button>'
                : '') +
              (canLantern
                ? '<button type="button" class="relic-chip usable" data-action="use-lantern">' + ico("lantern") + '<span>灯笼 Peek Pinyin (' + lanternLeft + ')</span></button>'
                : '') +
            '</div>' +
          '</div>' +
          '<div class="run-prompt-box" style="margin-bottom:10px">' + displayHtml + '</div>' +
          (hasRelic(run, "clause_cue") && prompt.grammarTip ? renderIntelHook("词典 Dictionary", prompt.grammarTip) : '') +
          (compOnly ? renderIntelHook("Radical Components" + (isAwakened(run, "radical_scout") ? " (+6 Insight DMG)" : ""), compOnly) : '') +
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

      var headline = "";
      if (fb.isRevive) {
        headline = "红绳 Red Cord" + (isAwakened(run, "second_brush") ? "+" : "") + " Revive · Back at " + run.hp + " Hearts" + (isAwakened(run, "second_brush") ? " + 1 Shield!" : "!");
      } else if (fb.isKill) {
        headline = (fb.isBossKill ? "Boss Passed!" : "Challenge Cleared") + " · -" + fb.damage + " HP KO!";
      } else if (isHit) {
        var hitLead = fb.didBreakArmor ? "Armor Shattered" : (fb.isParry ? "Perfect Parry" : (fb.isCrit ? "Critical Strike" : "Strike Landed"));
        headline = hitLead + " · -" + fb.damage + " HP";
      } else if (fb.shieldAbsorbed) {
        headline = "护盾 Shield Blocked Hit!";
      } else {
        headline = "Direct Hit · -" + (fb.dmgTaken || 1) + " Heart";
      }

      var procPills = [];
      if (Array.isArray(fb.tags)) {
        fb.tags.forEach(function (tg) {
          if (tg) procPills.push('<span class="fb-proc-pill is-tag">' + esc(tg) + '</span>');
        });
      }
      if (Array.isArray(fb.bonusNotes)) {
        fb.bonusNotes.forEach(function (bn) {
          if (bn) procPills.push('<span class="fb-proc-pill">' + esc(bn) + '</span>');
        });
      }
      var procRowHtml = procPills.length
        ? '<div class="fb-proc-row">' + procPills.join("") + '</div>'
        : '';

      var nextBtnLabel = fb.isKill
        ? (fb.isBossKill ? "Claim Level Victory" : "Claim Item Reward")
        : "Continue";
      var nextBtnCls = fb.isKill ? "btn-primary is-ko-cta" : (isHit ? "btn-primary" : "btn-sky");

      var forgeDiffHtml = "";
      if (Array.isArray(fb.forgeDiff) && fb.forgeDiff.length) {
        forgeDiffHtml =
          '<div class="forge-diff-row" aria-label="Your forged order">' +
            fb.forgeDiff.map(function (d) {
              return '<span class="' + (d.ok ? 'forge-diff-ok' : 'forge-diff-err') + '">' + esc(d.text) + '</span>';
            }).join("") +
          '</div>';
      }

      var pickCompareHtml = "";
      if (!isHit && fb.chosenLabel && fb.correctLabel) {
        pickCompareHtml =
          '<div class="fb-pick-compare">' +
            '<span class="fb-pick-wrong">✗ You picked: ' + esc(fb.chosenLabel) + '</span>' +
            '<span class="fb-pick-right">✓ Correct: ' + esc(fb.correctLabel) + '</span>' +
          '</div>';
      }

      var exObj = fb.example || (w && w.h ? getExample(w) : null);
      var exCol = (exObj && exObj.h) ? colorizePair(exObj.h, exObj.p || "", false) : null;
      var glossHtml = (exObj && exObj.h) ? buildSentenceGlossHtml(exObj.h, getAllWordsMap(), w && w.h) : "";
      var toneGuideHtml = (w && w.p) ? formatToneNumbersHtml(w.h, w.p) : "";
      var gTipText = fb.grammarTip || (w && w.h ? getGrammarTip(w.h, exObj && exObj.h) : "");

      var studyBody = "";
      if (col) {
        studyBody +=
          '<div class="fb-word-head">' +
            '<span class="hanzi" style="font-size:24px">' + col.hanziHtml + '</span> ' +
            (w.p ? '<span class="pinyin">' + col.pinyinHtml + '</span>' : '') +
            (w.m ? ' <span class="small muted">— ' + esc(w.m) + '</span>' : '') +
          '</div>' +
          toneGuideHtml;
      } else if (fb.answerSummary) {
        studyBody += '<div class="small" style="font-weight:700">' + esc(fb.answerSummary) + '</div>';
      }

      if (exObj && exObj.h) {
        studyBody +=
          '<div class="fb-example-box">' +
            '<div class="row" style="gap:6px;align-items:flex-start">' +
              '<div style="flex:1;min-width:0">' +
                '<div class="hanzi" style="font-size:15.5px;font-weight:800">' + (exCol ? exCol.hanziHtml : esc(exObj.h)) + '</div>' +
                (exObj.p ? '<div class="small" style="margin-top:1px">' + (exCol ? exCol.pinyinHtml : esc(exObj.p)) + '</div>' : '') +
                (exObj.m ? '<div class="small muted">' + esc(exObj.m) + '</div>' : '') +
              '</div>' +
              '<button type="button" class="btn btn-soft btn-icon" style="width:28px;height:28px;border-radius:9px" data-action="speak-text" data-text="' + esc(exObj.h) + '" aria-label="Play sentence">' + ico("speaker") + '</button>' +
            '</div>' +
            glossHtml +
          '</div>';
      }

      if (fb.intel && fb.intel.summary) {
        studyBody += renderIntelHook("Radical Memory Hook", fb.intel.summary);
      }
      if (gTipText) {
        studyBody += renderIntelHook("Grammar Note", gTipText);
      }
      if (fb.sandhiTip) {
        studyBody += '<div class="fb-sandhi-note small" style="margin-top:6px">' + fb.sandhiTip + '</div>';
      }
      if (fb.toneSvgHtml) {
        studyBody += '<div class="fb-tone-svg" style="margin-top:6px">' + fb.toneSvgHtml + '</div>';
      }

      var compactFastHit = !!(isHit && isFastFlowEnabled() && !fb.isRevive);
      var studyCardHtml = "";
      if (compactFastHit) {
        var quickLine = col
          ? '<div class="fb-word-head">' +
              '<span class="hanzi" style="font-size:22px">' + col.hanziHtml + '</span> ' +
              (w.p ? '<span class="pinyin">' + col.pinyinHtml + '</span>' : '') +
              (w.m ? ' <span class="small muted">— ' + esc(w.m) + '</span>' : '') +
            '</div>'
          : (fb.answerSummary ? '<div class="small" style="font-weight:700">' + esc(fb.answerSummary) + '</div>' : '');
        var detailInner = "";
        if (toneGuideHtml) detailInner += toneGuideHtml;
        if (exObj && exObj.h) {
          detailInner +=
            '<div class="fb-example-box">' +
              '<div class="row" style="gap:6px;align-items:flex-start">' +
                '<div style="flex:1;min-width:0">' +
                  '<div class="hanzi" style="font-size:15px;font-weight:800">' + (exCol ? exCol.hanziHtml : esc(exObj.h)) + '</div>' +
                  (exObj.p ? '<div class="small" style="margin-top:1px">' + (exCol ? exCol.pinyinHtml : esc(exObj.p)) + '</div>' : '') +
                  (exObj.m ? '<div class="small muted">' + esc(exObj.m) + '</div>' : '') +
                '</div>' +
                '<button type="button" class="btn btn-soft btn-icon" style="width:28px;height:28px;border-radius:9px" data-action="speak-text" data-text="' + esc(exObj.h) + '" aria-label="Play sentence">' + ico("speaker") + '</button>' +
              '</div>' +
              glossHtml +
            '</div>';
        }
        if (fb.intel && fb.intel.summary) detailInner += renderIntelHook("Radical Memory Hook", fb.intel.summary);
        if (gTipText) detailInner += renderIntelHook("Grammar Note", gTipText);
        if (fb.sandhiTip) detailInner += '<div class="fb-sandhi-note small" style="margin-top:6px">' + fb.sandhiTip + '</div>';
        studyCardHtml =
          '<div class="fb-study-card is-compact-hit">' +
            quickLine +
            (fb.toneSvgHtml ? '<div class="fb-tone-svg" style="margin-top:4px">' + fb.toneSvgHtml + '</div>' : '') +
            (detailInner
              ? '<details class="fb-details"><summary>Breakdown &amp; Example</summary><div class="fb-details-body">' + detailInner + '</div></details>'
              : '') +
          '</div>';
      } else if (studyBody) {
        studyCardHtml = '<div class="fb-study-card">' + studyBody + '</div>';
      }

      var revengeNoteHtml = (!isHit && fb.revengeInTurns > 0)
        ? '<div class="fb-revenge-pill">↻ Returns in ' + fb.revengeInTurns + ' turn' + (fb.revengeInTurns === 1 ? '' : 's') + ' from a new angle</div>'
        : '';

      return (
        '<div class="banner fb-enter ' + (fb.isKill ? 'ok is-ko-banner' : (isHit ? 'ok' : (fb.shieldAbsorbed ? 'is-shield-banner' : 'err'))) + '">' +
          '<div class="row" style="margin-bottom:6px;gap:6px">' +
            '<strong>' + esc(headline) + '</strong>' +
            '<div class="gap">' +
              (speakTarget
                ? '<button type="button" class="btn btn-soft btn-icon" style="width:32px;height:32px;border-radius:10px" data-action="speak-text" data-text="' + esc(speakTarget) + '" aria-label="Replay audio">' + ico("speaker") + '</button>'
                : '') +
              (w && w.h
                ? '<button type="button" class="btn btn-soft btn-icon" style="width:32px;height:32px;border-radius:10px" data-action="open-word" data-word="' + esc(w.h) + '" aria-label="Inspect word">' + ico("scroll") + '</button>' +
                  '<button type="button" class="btn btn-soft btn-icon" style="width:32px;height:32px;border-radius:10px" data-action="trace-word" data-word="' + esc(w.h) + '" aria-label="Trace on Canvas">' + ico("brush") + '</button>'
                : '') +
            '</div>' +
          '</div>' +
          (fb.phaseBanner ? '<div class="phase-banner">' + ico("crown") + '<span>' + esc(fb.phaseBanner) + '</span></div>' : '') +
          revengeNoteHtml +
          procRowHtml +
          (fb.customMsg ? '<div class="small" style="margin-bottom:4px">' + esc(fb.customMsg) + '</div>' : '') +
          pickCompareHtml +
          forgeDiffHtml +
          studyCardHtml +
          '<button type="button" class="btn ' + nextBtnCls + '" style="width:100%;margin-top:10px" data-action="combat-next">' +
            '<span>' + esc(nextBtnLabel) + '</span>' + ico("arrowRight") +
          '</button>' +
        '</div>'
      );
    }

    function renderBlitzView(run) {
      var bl = run.blitz;
      if (!bl) return renderMapView(run);
      var pairMap = Object.create(null);
      (bl.pairs || []).forEach(function (p) { pairMap[p.h] = p; });
      var matchedSet = Object.create(null);
      (bl.matchedKeys || []).forEach(function (k) { matchedSet[k] = true; });
      var total = (bl.pairs || []).length;
      var matchedCount = (bl.matchedKeys || []).length;

      if (bl.done) {
        var replayHtml = (bl.pairs || []).map(function (p) {
          var col = colorizePair(p.h, p.p || "", false);
          return (
            '<div class="blitz-replay-row">' +
              '<div class="blitz-replay-info" data-action="open-word" data-word="' + esc(p.h) + '">' +
                '<strong class="hanzi" style="font-size:19px">' + col.hanziHtml + '</strong> ' +
                '<span class="small">' + col.pinyinHtml + '</span>' +
                '<span class="small muted"> — ' + esc(p.m) + '</span>' +
              '</div>' +
              '<button type="button" class="btn btn-soft btn-icon" style="width:30px;height:30px;border-radius:9px" data-action="speak-text" data-text="' + esc(p.h) + '" aria-label="Play audio">' + ico("speaker") + '</button>' +
            '</div>'
          );
        }).join("");

        return (
          renderHud(run) +
          '<section class="run-panel blitz-stage">' +
            '<div class="row" style="margin-bottom:6px">' +
              '<span class="tag gold">配对 · Match Blitz Cleared!</span>' +
              '<span class="combo-pill" data-heat="' + (bl.maxCombo >= 5 ? 3 : (bl.maxCombo >= 3 ? 2 : 1)) + '">' + ico("flame") + '<span>' + bl.maxCombo + '× Best</span></span>' +
            '</div>' +
            '<h3 style="margin:4px 0 4px">' + total + '/' + total + ' Pairs Matched' + (bl.misses === 0 ? ' · Flawless!' : (' · ' + bl.misses + ' miss' + (bl.misses === 1 ? '' : 'es'))) + '</h3>' +
            (bl.rewardNote ? '<div class="banner ok" style="margin:8px 0">' + esc(bl.rewardNote) + '</div>' : '') +
            '<div class="small muted" style="margin:8px 0 6px">Tap any word to hear audio or inspect radicals:</div>' +
            '<div class="blitz-replay-list">' + replayHtml + '</div>' +
            '<button type="button" class="btn btn-primary" style="width:100%;margin-top:12px" data-action="blitz-finish">' +
              '<span>Claim Item Reward</span>' + ico("arrowRight") +
            '</button>' +
          '</section>'
        );
      }

      var zhColHtml = (bl.zhOrder || []).map(function (h) {
        var p = pairMap[h];
        if (!p) return "";
        var isMatched = !!matchedSet[h];
        var isSel = bl.selectedZh === h;
        var isWrong = !!(bl.wrongPair && bl.wrongPair.zh === h);
        var col = colorizePair(p.h, p.p || "", run.level >= 3 || run.ascension >= 2);
        var cls = "blitz-tile is-zh" + (isMatched ? " is-matched" : "") + (isSel ? " is-selected" : "") + (isWrong ? " is-wrong" : "");
        return (
          '<button type="button" class="' + cls + '" data-action="blitz-pick-zh" data-key="' + esc(h) + '"' + (isMatched ? ' disabled' : '') + ' aria-pressed="' + (isSel ? 'true' : 'false') + '">' +
            '<span class="blitz-zh-text hanzi">' + col.hanziHtml + '</span>' +
            (isMatched && p.p ? '<span class="blitz-matched-py">' + esc(p.p) + '</span>' : '<span class="blitz-audio-dot" aria-hidden="true">' + ico("speaker") + '</span>') +
          '</button>'
        );
      }).join("");

      var enColHtml = (bl.enOrder || []).map(function (h) {
        var p = pairMap[h];
        if (!p) return "";
        var isMatched = !!matchedSet[h];
        var isSel = bl.selectedEn === h;
        var isWrong = !!(bl.wrongPair && bl.wrongPair.en === h);
        var cls = "blitz-tile is-en" + (isMatched ? " is-matched" : "") + (isSel ? " is-selected" : "") + (isWrong ? " is-wrong" : "");
        return (
          '<button type="button" class="' + cls + '" data-action="blitz-pick-en" data-key="' + esc(h) + '"' + (isMatched ? ' disabled' : '') + ' aria-pressed="' + (isSel ? 'true' : 'false') + '">' +
            '<span class="blitz-en-text">' + esc(p.m) + '</span>' +
          '</button>'
        );
      }).join("");

      var heat = bl.combo >= 5 ? 3 : (bl.combo >= 3 ? 2 : (bl.combo >= 1 ? 1 : 0));

      return (
        renderHud(run) +
        '<section class="run-panel blitz-stage">' +
          '<div class="row" style="margin-bottom:4px;gap:8px">' +
            '<div class="gap">' +
              '<span class="tag gold">配对 · Match Blitz</span>' +
              '<span class="small muted">' + matchedCount + '/' + total + '</span>' +
            '</div>' +
            (bl.combo > 0 ? '<span class="combo-pill" data-heat="' + heat + '">' + ico("flame") + '<span>' + bl.combo + '×</span></span>' : '') +
          '</div>' +
          '<div class="small muted" style="margin-bottom:10px">Tap Chinese to hear, then match its meaning. &le;1 miss grants +1 Shield.</div>' +
          '<div class="blitz-grid">' +
            '<div class="blitz-col" aria-label="Chinese words">' + zhColHtml + '</div>' +
            '<div class="blitz-col" aria-label="English meanings">' + enColHtml + '</div>' +
          '</div>' +
        '</section>'
      );
    }

    function renderRelicDraftView(run) {
      var dr = run.draft || { options: [], rewardInfo: {} };
      var info = dr.rewardInfo || {};
      var slotsFull = run.relics.length >= run.relicCap;

      // Count current tags to flag synergy-activating draft choices!
      var tagCounts = { ear: 0, brush: 0, syntax: 0, memory: 0 };
      (run.relics || []).forEach(function (rid) {
        var er = RELICS[rid];
        if (er && er.tag && tagCounts[er.tag] !== undefined) tagCounts[er.tag] += 1;
      });

      var cardsHtml = (dr.options || []).map(function (id) {
        var r = RELICS[id];
        if (!r) return "";
        var rar = r.rarity || "common";
        var rarLbl = rar === "mythic" ? "Mythic" : (rar === "rare" ? "Rare" : "Common");
        var tagLbl = RELIC_TAG_LABELS[r.tag] || r.tag;
        var activatesSyn = r.tag && tagCounts[r.tag] === 1 && SYNERGY_DEFS[r.tag];
        return (
          '<button type="button" class="relic-card rarity-' + esc(rar) + (dr.swapCandidate === id ? ' selected' : '') + '" data-action="draft-pick" data-relic="' + esc(id) + '">' +
            '<div class="row" style="width:100%;justify-content:space-between;gap:6px">' +
              '<div class="relic-card-title">' + ico(r.icon) + '<span>' + esc(r.name) + '</span></div>' +
              '<div class="gap" style="gap:4px">' +
                '<span class="relic-rarity-pill ' + esc(rar) + '">' + esc(rarLbl) + '</span>' +
                '<span class="syn-tag ' + esc(r.tag || "memory") + '">' + esc(tagLbl) + '</span>' +
              '</div>' +
            '</div>' +
            '<div class="relic-card-desc">' + esc(r.desc) + '</div>' +
            (activatesSyn
              ? '<div class="small" style="color:var(--gold);font-weight:800;margin-top:2px">' + ico(activatesSyn.icon) + ' Activates ' + esc(activatesSyn.name) + '!</div>'
              : '') +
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
            '<strong>Item Slots Full (' + run.relics.length + '/' + run.relicCap + ')</strong>' +
            '<div class="small muted" style="margin:4px 0 8px">Choose an Item to replace with <strong>' + esc(incoming.name) + '</strong>:</div>' +
            '<div class="gap" style="flex-wrap:wrap">' + existingBtns + '</div>' +
          '</div>';
      }

      var draftBadge = info.isTreasure ? "宝箱 · Treasure Chest" : (info.isBlitz ? "配对 · Match Blitz" : "Room Cleared");
      var draftHeading = info.isTreasure ? "Treasure Chest Opened" : ((info.defeatedName || "Victory") + " Cleared");
      var draftSub = info.isTreasure
        ? ("Guaranteed Rare / Mythic Item Draft" + (slotsFull ? " (Swap required)" : ""))
        : ((info.cleanRewardText ? (info.cleanRewardText + " · ") : "") +
            (info.minRarity === "rare" ? "Bonus Rare / Mythic Draft · " : "") +
            "Pick 1 Item" + (slotsFull ? " (Swap required)" : ""));
      var skipLabel = run.hp < run.maxHp ? "Skip (+1 Heart)" : (run.shield < MAX_SHIELD ? "Skip (+1 Shield)" : "Skip (+2 DMG)");

      return (
        renderHud(run) +
        '<section class="run-panel">' +
          '<span class="tag gold">' + esc(draftBadge) + '</span>' +
          '<h3 style="margin:6px 0 2px">' + esc(draftHeading) + '</h3>' +
          '<div class="small muted" style="margin-bottom:12px">' + esc(draftSub) + '</div>' +
          '<div class="relic-grid">' + cardsHtml + '</div>' +
          swapHtml +
          '<div class="row" style="margin-top:14px;gap:8px">' +
            '<button type="button" class="btn btn-soft" data-action="draft-reroll"' + (run.rerollsLeft > 0 ? '' : ' disabled') + '>' +
              ico("refresh") + '<span>Reroll (' + run.rerollsLeft + ')</span>' +
            '</button>' +
            '<button type="button" class="btn btn-soft" data-action="draft-skip">' + esc(skipLabel) + '</button>' +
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
            '<div class="row" style="gap:6px;flex-wrap:wrap">' +
              '<h4 style="margin:6px 0 2px">' + esc(st.question || "How do you respond?") + '</h4>' +
              (!stState.usedEnglish ? '<span class="tag gold">Pure Reading: +1 护盾 Shield &amp; +2 Run DMG</span>' : '') +
            '</div>' +
            (st.choices || []).map(function (ch, idx) {
              return (
                '<button type="button" class="opt" data-action="story-choice" data-idx="' + idx + '">' +
                  (ch.h ? '<strong class="hanzi" style="font-size:16px">' + esc(ch.h) + '</strong>' : '') +
                  (ch.label ? '<span class="small muted">' + (ch.h ? ' · ' : '') + esc(ch.label) + '</span>' : '') +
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
          '<div class="room-art-banner">' +
            '<img class="boss-hero-img art-live-img" src="assets/art/room-dialogue.webp" alt="" aria-hidden="true" style="object-position:center 22%" />' +
            '<div class="boss-hero-scrim" aria-hidden="true"></div>' +
            renderLivingSvgFx("room") +
            '<div class="boss-hero-content">' +
              '<span class="tag">Dialogue Event · HSK ' + esc(st.level) + '</span>' +
              '<h3 style="margin:4px 0 1px;color:#fff">' + esc(st.title) + '</h3>' +
              '<div class="small muted">' + esc(st.npc || "") + ' · ' + esc(st.setting || "") + '</div>' +
            '</div>' +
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
            '<span class="tag gold">立约 · Challenge Vow</span>' +
            '<h3 style="margin:6px 0">Vow Recorded</h3>' +
            '<div class="banner ok" style="margin:10px 0">' + esc(pr.resultNote) + '</div>' +
            '<button type="button" class="btn btn-primary" style="width:100%" data-action="room-leave">Continue Map ' + ico("arrowRight") + '</button>' +
          '</section>'
        );
      }

      var cards = (pr.offers || []).map(function (p) {
        var disp = getPactDisplay(run, p);
        return (
          '<button type="button" class="pact-card" data-action="pact-accept" data-pact="' + esc(p.id) + '">' +
            '<div class="relic-card-title">' + ico(disp.icon) + '<span>' + esc(disp.name) + '</span></div>' +
            '<div class="small" style="color:var(--accent)">Risk: ' + esc(disp.cost) + '</div>' +
            '<div class="small" style="color:var(--ok)">Reward: ' + esc(disp.reward) + '</div>' +
          '</button>'
        );
      }).join("");

      return (
        renderHud(run) +
        '<section class="run-panel">' +
          '<div class="room-art-banner">' +
            '<img class="boss-hero-img art-live-img" src="assets/art/room-pact.webp" alt="" aria-hidden="true" style="object-position:center 16%" />' +
            '<div class="boss-hero-scrim" aria-hidden="true"></div>' +
            renderLivingSvgFx("room") +
            '<div class="boss-hero-content">' +
              '<span class="tag gold">立约 · Challenge Vow</span>' +
              '<h3 style="margin:4px 0 1px;color:#fff">Take an Optional Study Challenge</h3>' +
            '</div>' +
          '</div>' +
          '<div class="small muted" style="margin-bottom:12px">Accept higher mastery pressure for strong run rewards, or skip cleanly.</div>' +
          '<div class="relic-grid">' + cards + '</div>' +
          '<button type="button" class="btn btn-soft" style="width:100%;margin-top:12px" data-action="room-leave">Skip &amp; Continue</button>' +
        '</section>'
      );
    }

    function renderShrineView(run) {
      var sh = run.shrine;
      if (sh.mode === "done") {
        return (
          renderHud(run) +
          '<section class="run-panel">' +
            '<span class="tag">茶馆 · Teahouse</span>' +
            '<h3 style="margin:6px 0">Session Complete</h3>' +
            '<div class="banner ok" style="margin:10px 0">' + esc(sh.resultNote) + '</div>' +
            '<button type="button" class="btn btn-primary" style="width:100%" data-action="room-leave">Continue Map ' + ico("arrowRight") + '</button>' +
          '</section>'
        );
      }

      if (sh.mode === "sharpen") {
        var cur = sh.words[sh.idx];
        var col = colorizePair(cur.h, cur.p, false);
        var kind = sh.stepKind || "listening";
        var stepBadge = kind === "listening" ? "Listening" : (kind === "cloze" ? "Cloze" : (kind === "canvas" ? "Canvas Seal" : "Meaning"));

        if (kind === "canvas") {
          var sealChar = sh.sealChar || pickSealChar(run, cur);
          return (
            renderHud(run) +
            '<section class="run-panel">' +
              '<div class="row" style="margin-bottom:8px">' +
                '<span class="tag gold">Sharpen · ' + (sh.idx + 1) + '/' + sh.words.length + ' · ' + stepBadge + '</span>' +
                '<button type="button" class="btn btn-soft btn-icon" data-action="speak-text" data-text="' + esc(sealChar) + '">' + ico("speaker") + '</button>' +
              '</div>' +
              '<div class="run-prompt-box" style="margin-bottom:10px">' +
                '<div class="hanzi" style="font-size:52px;line-height:1.15">' + esc(sealChar) + '</div>' +
                '<div class="pinyin" style="margin-top:4px">' + col.pinyinHtml + (cur.m ? ' · ' + esc(cur.m) : '') + '</div>' +
                '<div class="small muted" style="margin-top:6px">Trace this character on the Canvas (&ge;60% to sharpen).</div>' +
              '</div>' +
              (sh.answered === null
                ? '<button type="button" class="btn btn-primary" style="width:100%" data-action="shrine-canvas-draw">' +
                    ico("brush") + '<span>Trace 「' + esc(sealChar) + '」</span>' +
                  '</button>'
                : '<div class="banner ' + (sh.canvasPassed ? 'ok' : 'err') + '" style="margin-bottom:10px">' +
                    '<strong>' + (sh.canvasPassed ? 'Character Sharpened!' : 'Needs More Practice') + '</strong>' +
                    '<div class="small">' + esc(sh.answered) + '</div>' +
                  '</div>' +
                  '<button type="button" class="btn btn-primary" style="width:100%" data-action="shrine-next">Next ' + ico("arrowRight") + '</button>') +
            '</section>'
          );
        }

        var optsHtml = (sh.options || []).map(function (o) {
          var cls = "opt";
          if (sh.answered !== null) {
            if (o.key === cur.h) cls += " correct";
            else if (o.key === sh.answered) cls += " wrong";
          }
          var optBody = kind === "cloze"
            ? '<strong style="font-size:18px">' + esc(o.hanzi) + '</strong>' + (sh.answered !== null && o.pinyin ? '<span class="small muted"> ' + esc(o.pinyin) + '</span>' : '')
            : esc(o.label);
          return '<button type="button" class="' + cls + '" data-action="shrine-answer" data-key="' + esc(o.key) + '"' + (sh.answered !== null ? ' disabled' : '') + '>' + optBody + '</button>';
        }).join("");

        var promptInner = "";
        if (kind === "listening") {
          promptInner = sh.answered === null
            ? '<button type="button" class="btn btn-sky" data-action="speak-text" data-text="' + esc(cur.h) + '">' + ico("speaker") + '<span>Listen &amp; Match Meaning</span></button>'
            : '<div class="hanzi" style="font-size:40px;line-height:1.15">' + col.hanziHtml + '</div><div class="pinyin" style="margin-top:4px">' + col.pinyinHtml + '</div>';
        } else if (kind === "cloze") {
          promptInner =
            '<div class="hanzi" style="font-size:22px;line-height:1.4">' + esc(sh.sentence) + '</div>' +
            (sh.answered !== null ? '<div class="pinyin" style="margin-top:6px">' + col.hanziHtml + ' (' + col.pinyinHtml + ') — ' + esc(cur.m) + '</div>' : '');
        } else {
          promptInner =
            '<div class="hanzi" style="font-size:44px;line-height:1.15">' + col.hanziHtml + '</div>' +
            (sh.answered !== null ? '<div class="pinyin" style="margin-top:4px">' + col.pinyinHtml + '</div>' : '');
        }

        return (
          renderHud(run) +
          '<section class="run-panel">' +
            '<div class="row" style="margin-bottom:8px">' +
              '<span class="tag gold">Sharpen · ' + (sh.idx + 1) + '/' + sh.words.length + ' · ' + stepBadge + '</span>' +
              '<button type="button" class="btn btn-soft btn-icon" data-action="speak-text" data-text="' + esc(cur.h) + '">' + ico("speaker") + '</button>' +
            '</div>' +
            '<div class="run-prompt-box" style="margin-bottom:10px">' + promptInner + '</div>' +
            '<div class="opts">' + optsHtml + '</div>' +
            (sh.answered !== null
              ? '<button type="button" class="btn btn-primary" style="width:100%;margin-top:12px" data-action="shrine-next">Next ' + ico("arrowRight") + '</button>'
              : '') +
          '</section>'
        );
      }

      if (sh.mode === "awaken_pick") {
        var unawakenedList = (run.relics || []).filter(function (id) { return RELICS[id] && !isAwakened(run, id); });
        var pickCards = unawakenedList.map(function (id) {
          var r = RELICS[id];
          return (
            '<button type="button" class="relic-card rarity-' + esc(r.rarity || "common") + '" data-action="shrine-awaken-select" data-relic="' + esc(id) + '">' +
              '<div class="relic-card-title">' + ico(r.icon) + '<span>' + esc(r.name) + ' → ' + esc(r.name) + '+</span></div>' +
              '<div class="relic-card-desc"><strong>Awakened (+):</strong> ' + esc(r.awakeDesc || r.desc) + '</div>' +
            '</button>'
          );
        }).join("");
        return (
          renderHud(run) +
          '<section class="run-panel">' +
            '<div class="row" style="margin-bottom:8px">' +
              '<span class="tag gold">茶馆 · Upgrade Item (+)</span>' +
              '<button type="button" class="btn btn-soft" data-action="shrine-awaken-back">Back</button>' +
            '</div>' +
            '<div class="small muted" style="margin-bottom:10px">Choose an equipped Item and pass 1 quick review check to upgrade it to + for this run!</div>' +
            '<div class="relic-grid">' + pickCards + '</div>' +
          '</section>'
        );
      }

      if (sh.mode === "awaken_trial") {
        var awRel = RELICS[sh.awakenRelicId];
        var tWord = sh.words && sh.words[0] ? sh.words[0] : { h: "好", p: "hǎo", m: "good" };
        var tCol = colorizePair(tWord.h, tWord.p || "", false);
        var tKind = sh.stepKind || "meaning";
        var tOptsHtml = (sh.options || []).map(function (o) {
          var oBody = tKind === "cloze"
            ? '<strong style="font-size:18px">' + esc(o.hanzi) + '</strong>'
            : esc(o.label);
          return '<button type="button" class="opt" data-action="shrine-awaken-answer" data-key="' + esc(o.key) + '">' + oBody + '</button>';
        }).join("");

        var tPromptInner = tKind === "cloze"
          ? '<div class="hanzi" style="font-size:22px;line-height:1.4">' + esc(sh.sentence) + '</div>'
          : '<div class="hanzi" style="font-size:44px;line-height:1.15">' + tCol.hanziHtml + '</div>';

        return (
          renderHud(run) +
          '<section class="run-panel">' +
            '<div class="row" style="margin-bottom:8px">' +
              '<span class="tag gold">Upgrade Check · ' + esc(awRel ? awRel.name + "+" : "Item+") + '</span>' +
              '<button type="button" class="btn btn-soft btn-icon" data-action="speak-text" data-text="' + esc(tWord.h) + '">' + ico("speaker") + '</button>' +
            '</div>' +
            '<div class="small muted" style="margin-bottom:8px">Pass this recall check — OR write 「' + esc(sh.sealChar || pickSealChar(run, tWord)) + '」 on Canvas — to upgrade <strong>' + esc(awRel ? awRel.name : "") + '+</strong>!</div>' +
            '<div class="run-prompt-box" style="margin-bottom:10px">' + tPromptInner + '</div>' +
            '<div class="opts">' + tOptsHtml + '</div>' +
            '<button type="button" class="btn btn-soft" style="width:100%;margin-top:10px" data-action="shrine-awaken-canvas">' +
              ico("brush") + '<span>Or Write 「' + esc(sh.sealChar || pickSealChar(run, tWord)) + '」 on Canvas (>=60%)</span>' +
            '</button>' +
          '</section>'
        );
      }

      var hasUnawakenedShrine = (run.relics || []).some(function (id) { return RELICS[id] && !isAwakened(run, id); });

      return (
        renderHud(run) +
        '<section class="run-panel">' +
          '<div class="room-art-banner">' +
            '<img class="boss-hero-img art-live-img" src="assets/art/room-shrine.webp" alt="" aria-hidden="true" style="object-position:center 22%" />' +
            '<div class="boss-hero-scrim" aria-hidden="true"></div>' +
            renderLivingSvgFx("room") +
            '<div class="boss-hero-content">' +
              '<span class="tag">茶馆 · Teahouse</span>' +
              '<h3 style="margin:4px 0 1px;color:#fff">Rest &amp; Review Before Continuing</h3>' +
            '</div>' +
          '</div>' +
          '<div class="small muted" style="margin-bottom:12px">Restore 心 Hearts, review 3 weak words, or upgrade an Item to its + form.</div>' +
          '<div class="relic-grid">' +
            '<button type="button" class="relic-card" data-action="shrine-heal">' +
              '<div class="relic-card-title">' + ico("heart") + '<span>喝茶 Rest &amp; Drink Tea</span></div>' +
              '<div class="relic-card-desc">Restore +2 心 Hearts &amp; gain +1 护盾 Shield.</div>' +
            '</button>' +
            '<button type="button" class="relic-card" data-action="shrine-sharpen">' +
              '<div class="relic-card-title">' + ico("sparkle") + '<span>复习 Review 3 Due Words</span></div>' +
              '<div class="relic-card-desc">Practice 3 weak words to earn +4 Run DMG &amp; +1 护盾 Shield.</div>' +
            '</button>' +
            (hasUnawakenedShrine
              ? '<button type="button" class="relic-card rarity-mythic" data-action="shrine-awaken-open">' +
                  '<div class="relic-card-title">' + ico("crown") + '<span>升级 Upgrade an Item (+)</span></div>' +
                  '<div class="relic-card-desc">Pass 1 quick check to upgrade an equipped Item to its + form!</div>' +
                '</button>'
              : '') +
          '</div>' +
        '</section>'
      );
    }

    function renderShopView(run) {
      var shop = run.shop;
      if (shop.resolved) {
        return (
          renderHud(run) +
          '<section class="run-panel">' +
            '<span class="tag gold">书阁 · Study Hall</span>' +
            '<h3 style="margin:6px 0">Study Pick Claimed</h3>' +
            '<div class="banner ok" style="margin:10px 0">' + esc(shop.resultNote || "Reward claimed!") + '</div>' +
            '<button type="button" class="btn btn-primary" style="width:100%" data-action="room-leave">Continue Map ' + ico("arrowRight") + '</button>' +
          '</section>'
        );
      }

      var slotsFull = run.relics.length >= run.relicCap;
      var itemsHtml = (shop.items || []).map(function (it) {
        var swapHint = (it.kind === "relic" || it.kind === "mystery_chest") && slotsFull && !it.bought ? ' · Tap to swap an Item' : '';
        var badges = "";
        if (it.kind === "relic" && it.relicId && RELICS[it.relicId]) {
          var rr = RELICS[it.relicId];
          var rLbl = rr.rarity === "mythic" ? "Mythic" : (rr.rarity === "rare" ? "Rare" : "Common");
          badges = ' <span class="relic-rarity-pill ' + esc(rr.rarity || "common") + '">' + esc(rLbl) + '</span>' +
            ' <span class="syn-tag ' + esc(rr.tag || "memory") + '">' + esc(RELIC_TAG_LABELS[rr.tag] || rr.tag) + '</span>';
        } else if (it.kind === "mystery_chest") {
          badges = ' <span class="tag gold" style="font-size:10px;padding:1px 6px">Rare / Mythic</span>';
        } else if (it.kind === "awaken_service") {
          badges = ' <span class="tag gold" style="font-size:10px;padding:1px 6px">Upgrade +</span>';
        }
        return (
          '<div class="shrine-card">' +
            '<div class="shrine-info">' +
              '<div class="shrine-name">' + esc(it.name) + badges + '</div>' +
              '<div class="shrine-desc">' + esc(it.desc) + swapHint + '</div>' +
            '</div>' +
            '<button type="button" class="btn btn-primary" data-action="shop-buy" data-item="' + esc(it.id) + '">' + ico("check") + '<span>Pick</span></button>' +
          '</div>'
        );
      }).join("");

      var swapHtml = "";
      if (shop.swapCandidate && RELICS[shop.swapCandidate.relicId]) {
        var inc = RELICS[shop.swapCandidate.relicId];
        var existingBtns = run.relics.map(function (rid, idx) {
          var er = RELICS[rid];
          return '<button type="button" class="btn btn-soft" data-action="shop-swap" data-idx="' + idx + '">Replace ' + esc(er ? er.name : rid) + '</button>';
        }).join("");
        swapHtml =
          '<div class="banner" style="margin-top:12px">' +
            '<strong>Item Slots Full (' + run.relics.length + '/' + run.relicCap + ')</strong>' +
            '<div class="small muted" style="margin:4px 0 8px">Choose an Item to replace with <strong>' + esc(inc.name) + '</strong>:</div>' +
            '<div class="gap" style="flex-wrap:wrap">' +
              existingBtns +
              '<button type="button" class="btn btn-soft" data-action="shop-swap-cancel">Cancel</button>' +
            '</div>' +
          '</div>';
      }

      var awakenShopHtml = "";
      if (shop.awakenOpen) {
        var unawShop = (run.relics || []).filter(function (id) { return RELICS[id] && !isAwakened(run, id); });
        var awBtns = unawShop.map(function (rid) {
          var r = RELICS[rid];
          return (
            '<button type="button" class="relic-card rarity-' + esc(r.rarity || "common") + '" style="width:100%" data-action="shop-awaken-pick" data-relic="' + esc(rid) + '">' +
              '<div class="relic-card-title">' + ico(r.icon) + '<span>Upgrade ' + esc(r.name) + '+</span></div>' +
              '<div class="relic-card-desc">' + esc(r.awakeDesc || r.desc) + '</div>' +
            '</button>'
          );
        }).join("");
        awakenShopHtml =
          '<div class="banner" style="margin-top:12px">' +
            '<div class="row" style="margin-bottom:8px">' +
              '<strong>Choose an Item to Upgrade (+)</strong>' +
              '<button type="button" class="btn btn-soft" data-action="shop-awaken-cancel">Cancel</button>' +
            '</div>' +
            '<div style="display:flex;flex-direction:column;gap:8px">' + awBtns + '</div>' +
          '</div>';
      }

      return (
        renderHud(run) +
        '<section class="run-panel">' +
          '<div class="room-art-banner">' +
            '<img class="boss-hero-img art-live-img" src="assets/art/room-peddler.webp" alt="" aria-hidden="true" style="object-position:center 18%" />' +
            '<div class="boss-hero-scrim" aria-hidden="true"></div>' +
            renderLivingSvgFx("room") +
            '<div class="boss-hero-content">' +
              '<span class="tag gold">书阁 · Study Hall</span>' +
              '<h3 style="margin:4px 0 0;color:#fff">Pick 1 Free Study Blessing</h3>' +
            '</div>' +
          '</div>' +
          '<div class="small muted" style="margin-bottom:12px">Choose one item, upgrade, or recovery boost for your journey.</div>' +
          '<div class="shrine-grid">' + itemsHtml + '</div>' +
          swapHtml +
          awakenShopHtml +
          '<button type="button" class="btn btn-soft" style="width:100%;margin-top:14px" data-action="room-leave">Skip &amp; Continue ' + ico("arrowRight") + '</button>' +
        '</section>'
      );
    }

    function renderTreasureView(run) {
      var tr = run.treasure || { resolved: false, mode: "choose", resultNote: "", options: [] };
      if (tr.resolved) {
        return (
          renderHud(run) +
          '<section class="run-panel">' +
            '<span class="tag gold">宝箱 · Treasure Chest</span>' +
            '<h3 style="margin:6px 0">Reward Claimed</h3>' +
            '<div class="banner ok" style="margin:10px 0">' + esc(tr.resultNote) + '</div>' +
            '<button type="button" class="btn btn-primary" style="width:100%" data-action="room-leave">Continue Map ' + ico("arrowRight") + '</button>' +
          '</section>'
        );
      }
      return (
        renderHud(run) +
        '<section class="run-panel">' +
          '<div class="room-art-banner">' +
            '<img class="boss-hero-img art-live-img" src="assets/art/room-peddler.webp" alt="" aria-hidden="true" style="object-position:center 22%" onerror="this.style.display=\'none\'" />' +
            '<div class="boss-hero-scrim" aria-hidden="true"></div>' +
            renderLivingSvgFx("room") +
            '<div class="boss-hero-content">' +
              '<span class="tag gold">宝箱 · Treasure Chest</span>' +
              '<h3 style="margin:4px 0 1px;color:#fff">Choose Your Treasure</h3>' +
            '</div>' +
          '</div>' +
          '<div class="small muted" style="margin-bottom:12px">Open the chest for a guaranteed Rare/Mythic Item draft, or take a full Recovery &amp; Shield supply.</div>' +
          '<div class="relic-grid">' +
            '<button type="button" class="relic-card rarity-mythic" data-action="treasure-open-relic">' +
              '<div class="relic-card-title">' + ico("chest") + '<span>Draft Rare / Mythic Item</span></div>' +
              '<div class="relic-card-desc">Choose 1 of 3 guaranteed Rare or Mythic Items!</div>' +
            '</button>' +
            '<button type="button" class="relic-card rarity-rare" data-action="treasure-take-shards">' +
              '<div class="relic-card-title">' + ico("heart") + '<span>Claim Rest &amp; Shield Stash</span></div>' +
              '<div class="relic-card-desc">Restore +2 心 Hearts &amp; gain +2 护盾 Shield immediately.</div>' +
            '</button>' +
          '</div>' +
        '</section>'
      );
    }

    function renderMysteryView(run) {
      var my = run.mystery || { eventType: "spring", resolved: false, resultNote: "" };
      var ev = my.eventType || "spring";

      if (ev === "riddle" && my.riddle) {
        var rd = my.riddle;
        var rw = rd.word || { h: "好", p: "hǎo", m: "good" };
        var rCol = colorizePair(rw.h, rw.p || "", false);

        if (my.resolved) {
          var rEx = rd.example || getExample(rw);
          var rExCol = (rEx && rEx.h) ? colorizePair(rEx.h, rEx.p || "", false) : null;
          var rGloss = (rEx && rEx.h) ? buildSentenceGlossHtml(rEx.h, getAllWordsMap(), rw.h) : "";
          var rIntel = getIntel(rw.h);
          var rGram = getGrammarTip(rw.h, rEx && rEx.h);
          var rSandhi = getSandhiTip(rw.h, rw.p || "");
          return (
            renderHud(run) +
            '<section class="run-panel">' +
              '<span class="tag gold">奇遇 · Surprise Event</span>' +
              '<h3 style="margin:6px 0">字谜 · Character Riddle</h3>' +
              '<div class="banner ' + (rd.passed ? 'ok' : 'err') + '" style="margin:10px 0">' +
                '<strong>' + (rd.passed ? 'Riddle Solved!' : 'Riddle Missed — Breakdown') + '</strong>' +
                '<div class="small" style="margin-top:4px">' + esc(my.resultNote) + '</div>' +
                (!rd.passed && rd.chosenLabel && rd.correctLabel
                  ? '<div class="fb-pick-compare" style="margin-top:8px">' +
                      '<span class="fb-pick-wrong">✗ You picked: ' + esc(rd.chosenLabel) + '</span>' +
                      '<span class="fb-pick-right">✓ Correct: ' + esc(rd.correctLabel) + '</span>' +
                    '</div>'
                  : '') +
                '<div class="fb-study-card">' +
                  '<div class="fb-word-head">' +
                    '<span class="hanzi" style="font-size:24px">' + rCol.hanziHtml + '</span> ' +
                    (rw.p ? '<span class="pinyin">' + rCol.pinyinHtml + '</span>' : '') +
                    (rw.m ? ' <span class="small muted">— ' + esc(rw.m) + '</span>' : '') +
                  '</div>' +
                  formatToneNumbersHtml(rw.h, rw.p || "") +
                  (rEx && rEx.h
                    ? '<div class="fb-example-box">' +
                        '<div class="hanzi" style="font-size:15px;font-weight:800">' + (rExCol ? rExCol.hanziHtml : esc(rEx.h)) + '</div>' +
                        (rEx.p ? '<div class="small">' + (rExCol ? rExCol.pinyinHtml : esc(rEx.p)) + '</div>' : '') +
                        (rEx.m ? '<div class="small muted">' + esc(rEx.m) + '</div>' : '') +
                        rGloss +
                      '</div>'
                    : '') +
                  (rIntel && rIntel.summary ? renderIntelHook("Radical Memory Hook", rIntel.summary) : '') +
                  (rGram ? renderIntelHook("Grammar Note", rGram) : '') +
                  (rSandhi ? '<div class="fb-sandhi-note small" style="margin-top:6px">' + rSandhi + '</div>' : '') +
                '</div>' +
              '</div>' +
              '<button type="button" class="btn btn-primary" style="width:100%" data-action="room-leave">Continue Map ' + ico("arrowRight") + '</button>' +
            '</section>'
          );
        }

        var rOptsHtml = (rd.options || []).map(function (o) {
          if (rd.subkind === "cloze") {
            var oc = colorizePair(o.hanzi, o.pinyin || "", run.level >= 3);
            return '<button type="button" class="opt" data-action="mystery-riddle-answer" data-key="' + esc(o.key) + '"><strong style="font-size:18px">' + oc.hanziHtml + '</strong>' + (run.level === 1 && o.pinyin ? '<span class="small muted"> ' + oc.pinyinHtml + '</span>' : '') + '</button>';
          }
          return '<button type="button" class="opt" data-action="mystery-riddle-answer" data-key="' + esc(o.key) + '"><span>' + esc(o.label) + '</span></button>';
        }).join("");

        return (
          renderHud(run) +
          '<section class="run-panel">' +
            '<div class="room-art-banner">' +
              '<img class="boss-hero-img art-live-img" src="assets/art/room-shrine.webp" alt="" aria-hidden="true" style="object-position:center 22%" onerror="this.style.display=\'none\'" />' +
              '<div class="boss-hero-scrim" aria-hidden="true"></div>' +
              renderLivingSvgFx("room") +
              '<div class="boss-hero-content">' +
                '<span class="tag gold">奇遇 · Surprise Event</span>' +
                '<h3 style="margin:4px 0 1px;color:#fff">字谜 · Character Riddle</h3>' +
              '</div>' +
            '</div>' +
            '<div class="small muted" style="margin-bottom:10px">Solve 1 HSK ' + run.level + ' riddle to upgrade a random <strong>Item (+)</strong> (or +1 Max Heart &amp; +1 Shield if all are upgraded)!</div>' +
            '<div class="run-prompt-box" style="margin-bottom:10px">' +
              (rd.subkind === "cloze"
                ? '<div class="hanzi" style="font-size:22px;line-height:1.4">' + esc(rd.sentence) + '</div>' +
                  (run.level === 1 && rd.example && rd.example.m ? '<div class="small muted" style="margin-top:4px">' + esc(rd.example.m) + '</div>' : '')
                : '<div class="hanzi" style="font-size:44px;line-height:1.15">' + rCol.hanziHtml + '</div>' +
                  (run.level === 1 && rw.p ? '<div class="pinyin" style="margin-top:4px">' + rCol.pinyinHtml + '</div>' : '')) +
            '</div>' +
            '<div class="opts">' + rOptsHtml + '</div>' +
          '</section>'
        );
      }

      if (my.resolved) {
        return (
          renderHud(run) +
          '<section class="run-panel">' +
            '<span class="tag gold">奇遇 · Surprise Event</span>' +
            '<h3 style="margin:6px 0">Event Complete</h3>' +
            '<div class="banner ok" style="margin:10px 0">' + esc(my.resultNote) + '</div>' +
            '<button type="button" class="btn btn-primary" style="width:100%" data-action="room-leave">Continue Map ' + ico("arrowRight") + '</button>' +
          '</section>'
        );
      }

      if (ev === "spring") {
        return (
          renderHud(run) +
          '<section class="run-panel">' +
            '<div class="room-art-banner">' +
              '<img class="boss-hero-img art-live-img" src="assets/art/room-shrine.webp" alt="" aria-hidden="true" style="object-position:center 22%" onerror="this.style.display=\'none\'" />' +
              '<div class="boss-hero-scrim" aria-hidden="true"></div>' +
              renderLivingSvgFx("room") +
              '<div class="boss-hero-content">' +
                '<span class="tag gold">奇遇 · Surprise Event</span>' +
                '<h3 style="margin:4px 0 1px;color:#fff">茶摊 · Roadside Tea Stall</h3>' +
              '</div>' +
            '</div>' +
            '<div class="small muted" style="margin-bottom:12px">A friendly neighborhood tea stall steams warmly along the street.</div>' +
            '<div class="relic-grid">' +
              '<button type="button" class="relic-card" data-action="mystery-spring-drink">' +
                '<div class="relic-card-title">' + ico("heart") + '<span>喝热茶 Drink Fresh Tea</span></div>' +
                '<div class="relic-card-desc">Restore +2 心 Hearts &amp; gain +1 护盾 Shield.</div>' +
              '</button>' +
              '<button type="button" class="relic-card rarity-rare" data-action="mystery-spring-bottle">' +
                '<div class="relic-card-title">' + ico("scroll") + '<span>记笔记 Study Notes</span></div>' +
                '<div class="relic-card-desc">Gain +4 permanent Run DMG &amp; +1 Draft Reroll.</div>' +
              '</button>' +
            '</div>' +
          '</section>'
        );
      }

      if (ev === "collector") {
        var canTrade = !!my.collectorRelicId && !!RELICS[my.collectorRelicId];
        var swapCollectorHtml = "";
        if (my.swapCandidate && RELICS[my.swapCandidate]) {
          var colInc = RELICS[my.swapCandidate];
          var colExisting = run.relics.map(function (rid, idx) {
            var er = RELICS[rid];
            return '<button type="button" class="btn btn-soft" data-action="mystery-collector-swap" data-idx="' + idx + '">Replace ' + esc(er ? er.name : rid) + '</button>';
          }).join("");
          swapCollectorHtml =
            '<div class="banner" style="margin-top:12px">' +
              '<strong>Item Slots Full (' + run.relics.length + '/' + run.relicCap + ')</strong>' +
              '<div class="small muted" style="margin:4px 0 8px">Choose an Item to replace with <strong>' + esc(colInc.name) + '</strong>:</div>' +
              '<div class="gap" style="flex-wrap:wrap">' +
                colExisting +
                '<button type="button" class="btn btn-soft" data-action="mystery-collector-swap-cancel">Cancel</button>' +
              '</div>' +
            '</div>';
        }
        return (
          renderHud(run) +
          '<section class="run-panel">' +
            '<div class="room-art-banner">' +
              '<img class="boss-hero-img art-live-img" src="assets/art/room-dialogue.webp" alt="" aria-hidden="true" style="object-position:center 22%" onerror="this.style.display=\'none\'" />' +
              '<div class="boss-hero-scrim" aria-hidden="true"></div>' +
              renderLivingSvgFx("room") +
              '<div class="boss-hero-content">' +
                '<span class="tag gold">奇遇 · Surprise Event</span>' +
                '<h3 style="margin:4px 0 1px;color:#fff">书友 · Bookshop Scholar</h3>' +
              '</div>' +
            '</div>' +
            '<div class="small muted" style="margin-bottom:12px">A fellow Mandarin scholar offers you a wrapped Rare/Mythic Item, or a steady study blessing.</div>' +
            '<div class="relic-grid">' +
              '<button type="button" class="relic-card rarity-mythic" data-action="mystery-collector-trade"' + (canTrade ? '' : ' disabled') + '>' +
                '<div class="relic-card-title">' + ico("gem") + '<span>Accept Wrapped Book</span></div>' +
                '<div class="relic-card-desc">' + (canTrade ? 'Receive a guaranteed Rare or Mythic Item immediately!' : 'All Rare & Mythic Items already owned.') + '</div>' +
              '</button>' +
              '<button type="button" class="relic-card" data-action="mystery-collector-gift">' +
                '<div class="relic-card-title">' + ico("sparkle") + '<span>Accept Scholar Gift</span></div>' +
                '<div class="relic-card-desc">Receive +1 护盾 Shield &amp; +1 Draft Reroll.</div>' +
              '</button>' +
            '</div>' +
            swapCollectorHtml +
          '</section>'
        );
      }

      // Default / "ambush": Pop Quiz / Street Challenge!
      return (
        renderHud(run) +
        '<section class="run-panel">' +
          '<div class="room-art-banner">' +
            '<img class="boss-hero-img art-live-img" src="assets/art/room-pact.webp" alt="" aria-hidden="true" style="object-position:center 18%" onerror="this.style.display=\'none\'" />' +
            '<div class="boss-hero-scrim" aria-hidden="true"></div>' +
            renderLivingSvgFx("room") +
            '<div class="boss-hero-content">' +
              '<span class="tag gold">奇遇 · Surprise Event</span>' +
              '<h3 style="margin:4px 0 1px;color:#fff">小考 · Pop Tone Quiz!</h3>' +
            '</div>' +
          '</div>' +
          '<div class="small muted" style="margin-bottom:12px">A lively street crowd invites you to a surprise listening challenge! Accept for a Rare/Mythic draft, or walk past quietly.</div>' +
          '<div class="relic-grid">' +
            '<button type="button" class="relic-card rarity-mythic" data-action="mystery-ambush-fight">' +
              '<div class="relic-card-title">' + ico("sword") + '<span>Accept Challenge!</span></div>' +
              '<div class="relic-card-desc">Take the listening challenge for a guaranteed Rare / Mythic Item Draft!</div>' +
            '</button>' +
            '<button type="button" class="relic-card" data-action="mystery-ambush-slip">' +
              '<div class="relic-card-title">' + ico("shield") + '<span>Slip Past</span></div>' +
              '<div class="relic-card-desc">' + (run.shield > 0 ? 'Spend 1 护盾 Shield to slip past safely &amp; gain +1 Draft Reroll.' : 'Slip past quietly without reward.') + '</div>' +
            '</button>' +
          '</div>' +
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
      var sum = run.summary || { floorReached: run.floor || 1, accuracy: 0, wordsReviewed: run.stats.correct || 0 };
      var hasMissed = run.missedWords && run.missedWords.length > 0;
      var wasEndless = !!sum.wasEndless || run.endlessCycle > 0;
      var runTotalFloors = getRunTotalFloors(run);
      var floorBadge = wasEndless
        ? ('Endless Ended · Floor ' + sum.floorReached)
        : ('Run Ended · Floor ' + sum.floorReached + '/' + runTotalFloors);
      var preserveMsg = sum.victoryPreserved
        ? 'Your original Level Victory, Difficulty unlock, XP, SM-2 progress, and 优 Seals are all safely preserved!'
        : 'Your XP, SM-2 progress, and 优 Seals are all safely preserved.';
      return (
        '<section class="run-panel">' +
          '<span class="tag' + (wasEndless ? ' gold' : '') + '">' + esc(floorBadge) + '</span>' +
          '<h2 style="margin:8px 0 4px">' + (wasEndless ? 'Endless Descent Complete' : '休息一下 · Out of Hearts') + '</h2>' +
          '<div class="small muted">' + esc(preserveMsg) + '</div>' +
          '<div class="gap" style="margin:12px 0;flex-wrap:wrap">' +
            '<span class="run-hud-stat">Accuracy: ' + sum.accuracy + '%</span>' +
            '<span class="run-hud-stat">Best Combo: ' + run.stats.maxCombo + '</span>' +
            '<span class="run-hud-stat">Words Practiced: ' + (sum.wordsReviewed || run.stats.correct || 0) + '</span>' +
          '</div>' +
          '<h3 style="margin:12px 0 8px">Words To Practice</h3>' +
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
      var sum = run.summary || { xpGain: 35, accuracy: 100, wordsReviewed: run.stats.correct || 0 };
      var nextAsc = run.ascension + 1;
      var nextLock = nextAsc <= 5 ? getAscensionLockState(run.level, nextAsc) : { unlocked: false };
      var hasMissed = run.missedWords && run.missedWords.length > 0;
      var realm = REALM_META[run.level];
      var runTotalFloors = getRunTotalFloors(run);
      var nextEndlessFloor = Math.max(runTotalFloors + 1, (sum.floorReached || run.floor || runTotalFloors) + 1);
      var endlessBtnLabel = "Continue Endless (Floor " + nextEndlessFloor + "+)";

      var vicTouchHtml = renderLive2DZone(realm.boss.id || "crane", { context: "lobby" });
      return (
        '<section class="run-lobby-hero has-live2d-mesh">' +
          '<img class="lobby-boss-bg" src="' + esc(realm.boss.art) + '" alt="" aria-hidden="true" onerror="this.style.display=\'none\'" />' +
          '<canvas class="live2d-mesh-canvas is-lobby-mesh" data-mesh-src="' + esc(realm.boss.art) + '" data-mesh-mood="cheer" aria-hidden="true"></canvas>' +
          vicTouchHtml +
          '<div class="row" style="justify-content:flex-start;gap:8px;flex-wrap:wrap">' +
            '<span class="tag gold">' + ico("trophy") + (sum.isEndlessVictory ? (' Endless Floor ' + sum.floorReached + ' Cleared') : (' Level Cleared · A' + run.ascension)) + '</span>' +
            (sum.dailyBonus ? '<span class="tag gold">' + ico("calendar") + ' Daily Clear (+35 Bonus XP)</span>' : '') +
            (sum.earnedCert ? '<span class="tag gold">' + ico("seal") + ' Certification Seal Stamped!</span>' : '') +
          '</div>' +
          '<h2 style="margin:8px 0 4px">' + esc(sum.isEndlessVictory ? ("Endless Cycle " + run.endlessCycle + " Cleared!") : (realm.boss.name + " Passed!")) + '</h2>' +
          '<div class="small muted">+' + sum.xpGain + ' XP · ' + (sum.wordsReviewed || run.stats.correct || 0) + ' Mandarin prompts mastered</div>' +
          '<div class="gap" style="margin:12px 0;flex-wrap:wrap">' +
            '<span class="run-hud-stat">Accuracy: ' + sum.accuracy + '%</span>' +
            '<span class="run-hud-stat">Best Combo: ' + run.stats.maxCombo + '</span>' +
            '<span class="run-hud-stat">Items: ' + run.relics.length + (run.awakenedRelics && run.awakenedRelics.length ? (' (' + run.awakenedRelics.length + '+)') : '') + '</span>' +
          '</div>' +
          '<div class="row" style="margin-top:12px;gap:8px;flex-wrap:wrap">' +
            '<button type="button" class="btn btn-primary" data-action="enter-endless">' + ico("infinity") + '<span>' + esc(endlessBtnLabel) + '</span></button>' +
            '<button type="button" class="btn btn-soft" data-action="run-finish">Finish &amp; Return to Lobby</button>' +
            (nextAsc <= 5 && nextLock.unlocked && !sum.isEndlessVictory
              ? '<button type="button" class="btn btn-sky" data-action="next-asc" data-asc="' + nextAsc + '">' + ico("sword") + '<span>Next A' + nextAsc + '</span></button>'
              : '') +
            (hasMissed
              ? '<button type="button" class="btn btn-sky" data-action="drill-missed">' + ico("scroll") + '<span>Drill Missed Words</span></button>'
              : '') +
          '</div>' +
        '</section>' +
        (hasMissed
          ? '<section class="run-panel">' +
              '<h3 style="margin:0 0 8px">Words To Review</h3>' +
              renderMissedCodexList(run.missedWords) +
            '</section>'
          : '')
      );
    }

    var lastRenderSig = "";

    function computeRunRenderSig() {
      var run = getRun(currentLevel);
      var prog = getProgressForLevel(currentLevel);
      var dueCnt = 0;
      try {
        var b = getHskBridge();
        if (b && typeof b.getDueCount === "function") dueCnt = Number(b.getDueCount(currentLevel)) || 0;
      } catch (_) {}
      var hankoCnt = (safeApi.hanko && typeof safeApi.hanko.count === "function") ? (Number(safeApi.hanko.count()) || 0) : 0;
      if (!run) {
        return "lobby|" + currentLevel + "|" + prog.done + "|" + dueCnt + "|" + hankoCnt + "|" + (lobbyUi.selectedUnit || "all") + "|" + (lobbyUi.selectedStyle || "") + "|" + (lobbyUi.selectedAscByLevel[currentLevel] || 0) + "|" + (lobbyUi.dailyMode ? 1 : 0);
      }
      var turn = run.combat ? (run.combat.turn || 0) : 0;
      var fb = run.combat && run.combat.feedback ? 1 : 0;
      return "run|" + currentLevel + "|" + run.phase + "|" + (run.floor || 0) + "|" + (run.hp || 0) + "|" + (run.shield || 0) + "|" + turn + "|" + fb + "|" + (run.relics ? run.relics.length : 0) + "|" + prog.done + "|" + dueCnt + "|" + hankoCnt + "|" + (inspectedMapNodeId || "");
    }

    function render() {
      var run = getRun(currentLevel);
      lastRenderSig = computeRunRenderSig();
      var html = "";
      if (!run) {
        html = renderLobby();
      } else if (run.phase === "map") {
        html = renderMapView(run);
      } else if (run.phase === "combat") {
        html = renderCombatView(run);
      } else if (run.phase === "blitz") {
        html = renderBlitzView(run);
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
      } else if (run.phase === "treasure") {
        html = renderTreasureView(run);
      } else if (run.phase === "mystery") {
        html = renderMysteryView(run);
      } else if (run.phase === "defeat") {
        html = renderDefeatView(run);
      } else if (run.phase === "victory") {
        html = renderVictoryView(run);
      } else {
        html = renderMapView(run);
      }
      rootEl.innerHTML = '<div class="run-stage">' + html + '</div>';
      if (window.NIHAO_CHARS && typeof window.NIHAO_CHARS.syncLiveStage === "function") {
        window.NIHAO_CHARS.syncLiveStage();
      }

      if (run && run.phase === "map" && !inspectedMapNodeId) {
        var mapScroll = rootEl.querySelector(".run-map-scroll");
        if (mapScroll) {
          var focusNode = mapScroll.querySelector(".map-node.available") || mapScroll.querySelector(".map-node.current");
          if (focusNode) {
            try {
              var sRect = mapScroll.getBoundingClientRect();
              var nRect = focusNode.getBoundingClientRect();
              if (sRect.height > 0 && nRect.height > 0) {
                var targetTop = mapScroll.scrollTop + (nRect.top - sRect.top) - (sRect.height * 0.5) + (nRect.height * 0.5);
                if (typeof mapScroll.scrollTo === "function") {
                  mapScroll.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });
                } else {
                  mapScroll.scrollTop = Math.max(0, targetTop);
                }
              }
            } catch (_) {}
          }
        }
      }
    }

    // ---------- Delegated Event Handler ----------
    function handleRootClick(e) {
      // Tappable story word tokens
      var tok = e.target.closest(".story-tok");
      if (tok) {
        var word = tok.getAttribute("data-word");
        if (word) {
          pauseTimers();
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
        var rateAttr = btn.getAttribute("data-rate");
        if (txt) {
          if (isPlayingStory) pauseTimers();
          safeApi.haptic("tap");
          if (rateAttr && Number(rateAttr) > 0) {
            safeApi.speak(txt, { rate: Number(rateAttr) });
          } else {
            safeApi.speak(txt);
          }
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

      if (action === "trace-word") {
        var tw = btn.getAttribute("data-word");
        if (tw) {
          var wm = getAllWordsMap();
          var twObj = wm[tw] || { h: tw, p: "", m: "" };
          safeApi.haptic("tap");
          safeApi.openCanvas(twObj.h, twObj.p || "", twObj.m || "");
        }
        return;
      }

      // ---- Lobby Actions ----
      if (action === "switch-realm") {
        var nextRealmLv = normalizeLevel(btn.getAttribute("data-level"));
        if (nextRealmLv !== currentLevel) {
          safeApi.haptic("tap");
          if (api && typeof api.setLevel === "function") {
            safeApi.setLevel(nextRealmLv);
          } else {
            currentLevel = nextRealmLv;
            render();
          }
        }
        return;
      }

      if (action === "pick-style") {
        lobbyUi.selectedStyle = btn.getAttribute("data-style") || "listener";
        safeApi.haptic("tap");
        render();
        return;
      }

      if (action === "pick-focus") {
        lobbyUi.selectedUnit = btn.getAttribute("data-unit") || "all";
        safeApi.haptic("tap");
        render();
        return;
      }

      if (action === "toggle-flow-mode") {
        var nextFlow = !isFastFlowEnabled();
        setFastFlowEnabled(nextFlow);
        safeApi.haptic("tap");
        safeApi.showToast(nextFlow ? "Fast Flow ON — auto-picks optimal stance" : "Tactical Mode — manual stance choice");
        if (run && run.phase === "combat" && run.combat && !run.combat.feedback) {
          if (nextFlow && !run.combat.prompt) {
            var autoSt = chooseAutoStance(run, run.combat);
            buildPromptForStance(run, autoSt);
            saveRuns();
            render();
            autoPlayPromptAudio(run);
            return;
          } else if (!nextFlow && run.combat.prompt && run.combat.prompt.kind !== "scout" && run.combat.prompt.kind !== "boss_seal") {
            pauseTimers();
            run.combat.prompt = null;
            run.combat.selectedStance = null;
            saveRuns();
          }
        }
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

      if (action === "toggle-daily") {
        lobbyUi.dailyMode = !lobbyUi.dailyMode;
        safeApi.haptic("tap");
        render();
        return;
      }

      if (action === "start-run") {
        var selAsc = lobbyUi.selectedAscByLevel[currentLevel] || 0;
        var runOpts = { focusUnit: lobbyUi.selectedUnit || "all" };
        if (lobbyUi.dailyMode) {
          runOpts.isDaily = true;
          runOpts.dailyDate = getLocalDateKey();
        }
        startNewRun(currentLevel, lobbyUi.selectedStyle, selAsc, runOpts);
        return;
      }

      if (action === "open-run-settings") {
        safeApi.haptic("tap");
        openRunSetupSheet();
        return;
      }

      if (action === "open-relic-codex") {
        safeApi.haptic("tap");
        openRelicCodexSheet();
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
        var ms = getUpgradeMilestoneStatus(up, curLv);
        if (!ms.unlocked) {
          safeApi.showToast("Milestone: " + ms.label);
          return;
        }
        meta.upgrades[upId] = curLv + 1;
        saveMeta();
        safeApi.haptic("ok");
        safeApi.showToast("Unlocked: " + up.name + " (" + meta.upgrades[upId] + "/" + up.max + ")");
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
          var awakeR = isAwakened(run, rid);
          safeApi.haptic("tap");
          safeApi.showToast(rel.name + (awakeR ? "+" : "") + ": " + (awakeR && rel.awakeDesc ? rel.awakeDesc : rel.desc));
        }
        return;
      }

      if (action === "inspect-synergy") {
        var synTag = btn.getAttribute("data-syn");
        var synDef = synTag && SYNERGY_DEFS[synTag];
        if (synDef) {
          safeApi.haptic("tap");
          safeApi.showToast(synDef.name + " (Synergy): " + synDef.desc);
        }
        return;
      }

      if (action === "inspect-pact") {
        var pid = btn.getAttribute("data-pact");
        var pact = PACTS.find(function (x) { return x.id === pid; });
        if (pact) {
          var pDisp = getPactDisplay(run, pact);
          safeApi.haptic("tap");
          safeApi.showToast(pDisp.name + " — " + pDisp.cost + " " + pDisp.reward);
        }
        return;
      }

      if (action === "abandon-confirm") {
        safeApi.haptic("tap");
        var confirmHtml =
          '<div style="padding:4px 2px">' +
            '<span class="tag">Abandon Run</span>' +
            '<h3 style="margin:8px 0 4px">Leave ' + esc(REALM_META[run.level].name) + '?</h3>' +
            '<div class="small muted" style="margin-bottom:14px">Your XP, SM-2 review progress, 优 Seals, and Study Milestones are always safe.</div>' +
            '<div class="row" style="gap:8px">' +
              '<button type="button" class="btn btn-soft" style="flex:1" id="runCancelAbandon">Keep Playing</button>' +
              '<button type="button" class="btn btn-primary" style="flex:1" id="runDoAbandon">Abandon Run</button>' +
            '</div>' +
          '</div>';
        isConfirmSheetOpen = true;
        safeApi.openSheet(
          confirmHtml,
          function (sb) {
            var cBtn = sb.querySelector("#runCancelAbandon");
            var dBtn = sb.querySelector("#runDoAbandon");
            if (cBtn) cBtn.addEventListener("click", function () { safeApi.closeSheet(); });
            if (dBtn) dBtn.addEventListener("click", function () {
              safeApi.closeSheet();
              pauseTimers();
              inspectedMapNodeId = null;
              setRun(null, currentLevel);
              safeApi.refreshBadges();
              safeApi.showToast("Run abandoned");
              render();
            });
          },
          function () {
            isConfirmSheetOpen = false;
            resumeParryTimerIfActive();
          }
        );
        return;
      }

      // ---- Map Actions ----
      if (action === "map-inspect-close") {
        if (inspectedMapNodeId) {
          inspectedMapNodeId = null;
          safeApi.haptic("tap");
          render();
        }
        return;
      }

      if (action === "enter-node") {
        var nid = btn.getAttribute("data-node");
        var avail = getAvailableNodeIds(run);
        if (avail.indexOf(nid) !== -1) {
          inspectedMapNodeId = null;
          enterNode(run, nid);
        } else if (nid && getNodeById(run, nid)) {
          inspectedMapNodeId = (inspectedMapNodeId === nid) ? null : nid;
          safeApi.haptic("tap");
          render();
        }
        return;
      }

      // ---- Combat Actions ----
      if (action === "pick-stance" && run.combat && !run.combat.feedback && (!run.combat.prompt || (run.combat.prompt.kind !== "scout" && run.combat.prompt.kind !== "boss_seal"))) {
        var chosenStance = btn.getAttribute("data-stance") || "strike";
        pauseTimers();
        safeApi.haptic("tap");
        safeApi.playSfx("stance");
        var builtPrompt = buildPromptForStance(run, chosenStance);
        saveRuns();
        render();
        if (builtPrompt && builtPrompt.kind === "guard_seal") {
          launchGuardCanvasShield(run);
        } else {
          autoPlayPromptAudio(run);
        }
        return;
      }

      if (action === "guard-seal-draw" && run.combat && run.combat.prompt && run.combat.prompt.kind === "guard_seal") {
        safeApi.haptic("tap");
        launchGuardCanvasShield(run);
        return;
      }

      if (action === "scout-engage" && run.combat && run.combat.prompt && run.combat.prompt.kind === "scout") {
        var scoutWord = run.combat.prompt.word;
        if (scoutWord && scoutWord.h) {
          recordCombatResult(scoutWord.h, "scout");
          run.scoutedWords[scoutWord.h] = true;
          enqueueEchoWord(run, scoutWord.h, 1, "scout");
        }
        safeApi.haptic("ok");
        safeApi.playSfx("ok");
        run.combat.turn += 1;
        prepareCombatTurn(run);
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

      if (action === "brush-finisher" && run.combat && !run.combat.feedback) {
        var finStep = getFinisherStep(run);
        var nextFinGate = typeof run.combat.nextFinisherAt === "number" ? run.combat.nextFinisherAt : finStep;
        if (run.combat.combo < nextFinGate) return;
        safeApi.haptic("tap");
        launchBrushFinisher(run, false);
        return;
      }

      if (action === "toggle-blind-gamble" && run.combat && !run.combat.feedback && hasRelic(run, "phoenix_scroll")) {
        run.combat.blindGamble = !run.combat.blindGamble;
        if (run.combat.blindGamble) {
          run.combat.lanternRevealed = false;
        }
        safeApi.haptic("tap");
        safeApi.playSfx("stance");
        saveRuns();
        render();
        return;
      }

      if (action === "use-lantern" && run.combat) {
        var left = Math.max(0, getLanternMaxCharges(run) - (run.lanternFloorUsed || 0));
        if (left > 0 && run.ascension < 5 && !run.combat.blindGamble) {
          run.lanternFloorUsed = (run.lanternFloorUsed || 0) + 1;
          run.combat.lanternRevealed = true;
          safeApi.haptic("tap");
          saveRuns();
          render();
        }
        return;
      }

      if (action === "answer-parry" && run.combat && run.combat.prompt && !run.combat.feedback) {
        clearTimers();
        var p = run.combat.prompt;
        var chosenKey = btn.getAttribute("data-key");
        var elapsed = p.timerStarted ? (Date.now() - (p.shownAt || Date.now())) : 0;
        var parryLimit = getParryLimitMs(run);
        var isRight = chosenKey === p.answerKey;

        if (p.missKey) updateToneMiss(p.missKey, !isRight);

        if (isRight) {
          var perfect = elapsed <= parryLimit && !p.echoRetryActive;
          if (perfect) {
            run.stats.parries += 1;
          }
          var extraParts = [];
          var parryExtraRelics = [];
          var compassShield = 0;
          if (p.isSandhi && hasRelic(run, "sandhi_compass")) {
            compassShield = 1;
            parryExtraRelics.push("sandhi_compass");
            extraParts.push("罗盘 Compass" + (isAwakened(run, "sandhi_compass") ? "+" : "") + " +1 护盾 Shield");
          }
          var isHeavyIntent = !!(run.combat.enemy.nextIntent && run.combat.enemy.nextIntent.isHeavy);
          var guardShield = compassShield;
          if (p.stance === "guard") {
            guardShield += isHeavyIntent ? 2 : 1;
            if (isHeavyIntent) extraParts.push("Countered Heavy!");
          }
          var calc = calcCombatDamage(buildCombatCalcParams(run, {
            moveType: "tone_parry",
            stance: p.stance,
            word: p.word,
            combo: run.combat.combo + (perfect ? 1 : 0),
            isDue: p.isDue,
            isEcho: p.isEcho,
            isPerfectParry: perfect,
            parryElapsedMs: p.echoRetryActive ? null : elapsed,
            isSandhi: !!p.isSandhi,
            isEchoRetry: !!p.echoRetryActive
          }));
          // Scaffold-aware SM-2: tone-only / contour_echo retry always logs "hard"
          applyCombatHit(run, calc, p.word, extraParts.join(" · "), "hard", {
            moveType: "tone_parry",
            stance: p.stance,
            extraCombo: perfect ? 1 : 0,
            isPerfectParry: perfect,
            shieldGain: guardShield,
            extraProccedRelics: parryExtraRelics,
            isDue: p.isDue,
            isEcho: p.isEcho
          });
        } else {
          var chosenPOpt = (p.options || []).find(function (o) { return o.key === chosenKey; });
          var rightPOpt = (p.options || []).find(function (o) { return o.key === p.answerKey; });
          var pChosenLbl = chosenPOpt ? (chosenPOpt.label + (chosenPOpt.sub ? " (" + chosenPOpt.sub + ")" : "")) : (chosenKey || "");
          var pRightLbl = rightPOpt ? (rightPOpt.label + (rightPOpt.sub ? " (" + rightPOpt.sub + ")" : "")) : (p.answerKey || "");
          applyCombatMiss(run, p.word, "", { chosenLabel: pChosenLbl, correctLabel: pRightLbl });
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
          var tileTxt = run.combat.prompt.tiles && run.combat.prompt.tiles[idx];
          if (tileTxt && hasAudioForChunk(tileTxt)) {
            safeApi.speak(tileTxt);
          } else {
            safeApi.playSfx("tick");
          }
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
          safeApi.playSfx("tick");
          render();
        }
        return;
      }

      if (action === "forge-clear" && run.combat && run.combat.prompt && run.combat.prompt.kind === "sentence_forge") {
        run.combat.prompt.placed = [];
        safeApi.haptic("tick");
        safeApi.playSfx("tick");
        render();
        return;
      }

      if (action === "forge-submit" && run.combat && run.combat.prompt && run.combat.prompt.kind === "sentence_forge" && !run.combat.feedback) {
        var fp = run.combat.prompt;
        var builtChunks = (fp.placed || []).map(function (ti) { return fp.tiles[ti]; });
        var built = builtChunks.join("");
        if (built === fp.targetClean) {
          run.stats.forges += 1;
          var isFirstTryForge = (fp.forgeRetries || 0) === 0;
          var fCalc = calcCombatDamage(buildCombatCalcParams(run, {
            moveType: "sentence_forge",
            stance: fp.stance,
            word: fp.word,
            isDue: fp.isDue,
            isEcho: fp.isEcho,
            firstTryForge: isFirstTryForge
          }));
          applyCombatHit(run, fCalc, fp.word, "", "easy", {
            moveType: "sentence_forge",
            stance: fp.stance,
            isDue: fp.isDue,
            isEcho: fp.isEcho,
            firstTryForge: isFirstTryForge
          });
          if (fp.example && fp.example.h) speakDelayed(fp.example.h, 180);
        } else {
          fp.forgeRetries = (fp.forgeRetries || 0) + 1;
          var forgeDiff = builtChunks.map(function (txt, ci) {
            return { text: txt, ok: !!(fp.chunks && fp.chunks[ci] === txt) };
          });
          applyCombatMiss(run, fp.word, "Compare your order against the target sentence:", { forgeDiff: forgeDiff });
          if (fp.example && fp.example.h) speakDelayed(fp.example.h, 180);
        }
        return;
      }

      if (action === "answer-cloze" && run.combat && run.combat.prompt && run.combat.prompt.kind === "cloze" && !run.combat.feedback) {
        var cp = run.combat.prompt;
        var key = btn.getAttribute("data-key");
        var usedLantern = !!run.combat.lanternRevealed;
        var usedBlindGamble = !!(run.combat.blindGamble && hasRelic(run, "phoenix_scroll"));
        var blindExtraRisk = !!(usedBlindGamble && cp.blind && cp.hidePinyin);
        var speakAfter = (cp.subkind === "cloze" && cp.example && cp.example.h)
          ? cp.example.h
          : (cp.word && cp.word.h ? cp.word.h : "");
        if (key === cp.answerKey) {
          var cCalc = calcCombatDamage(buildCombatCalcParams(run, {
            moveType: "cloze",
            stance: cp.stance,
            word: cp.word,
            isDue: cp.isDue,
            isEcho: cp.isEcho,
            blindGamble: usedBlindGamble
          }));
          var extraClozeNote = "";
          var phExtraCombo = 0;
          var phExtraShield = 0;
          if (usedBlindGamble) {
            if (isAwakened(run, "phoenix_scroll")) {
              phExtraShield = 1;
              extraClozeNote = "锦囊 Blind Gamble +1 护盾 Shield!";
            } else {
              phExtraCombo = 1;
              extraClozeNote = "锦囊 Blind Gamble +1 Combo!";
            }
          }
          // Scaffold-aware SM-2: pinyin_lantern -> "hard"; unassisted Hanzi recall -> "good"; voluntary blind gamble -> "easy"
          var clozeOutcome = usedLantern ? "hard" : (usedBlindGamble ? "easy" : "good");
          applyCombatHit(run, cCalc, cp.word, extraClozeNote, clozeOutcome, {
            moveType: "cloze",
            stance: cp.stance,
            extraCombo: phExtraCombo,
            shieldGain: phExtraShield,
            extraProccedRelics: usedBlindGamble ? ["phoenix_scroll"] : [],
            isDue: cp.isDue,
            isEcho: cp.isEcho
          });
          if (speakAfter) speakDelayed(speakAfter, 180);
        } else {
          var chosenCOpt = (cp.options || []).find(function (o) { return o.key === key; });
          var rightCOpt = (cp.options || []).find(function (o) { return o.key === cp.answerKey; });
          var cChosenLbl = "";
          var cRightLbl = "";
          if (cp.subkind === "cloze") {
            cChosenLbl = chosenCOpt ? (chosenCOpt.hanzi + (chosenCOpt.pinyin ? " (" + chosenCOpt.pinyin + ")" : "") + (chosenCOpt.meaning ? " — " + chosenCOpt.meaning : "")) : (key || "");
            cRightLbl = rightCOpt ? (rightCOpt.hanzi + (rightCOpt.pinyin ? " (" + rightCOpt.pinyin + ")" : "") + (rightCOpt.meaning ? " — " + rightCOpt.meaning : "")) : (cp.answerKey || "");
          } else {
            cChosenLbl = chosenCOpt ? (chosenCOpt.label + (chosenCOpt.hanzi ? " (" + chosenCOpt.hanzi + ")" : "")) : (key || "");
            cRightLbl = rightCOpt ? rightCOpt.label : (cp.word ? cp.word.m : (cp.answerKey || ""));
          }
          applyCombatMiss(run, cp.word, "", { chosenLabel: cChosenLbl, correctLabel: cRightLbl, blindExtraRisk: blindExtraRisk });
          if (speakAfter) speakDelayed(speakAfter, 180);
        }
        return;
      }

      if (action === "combat-next" && run.combat) {
        pauseTimers();
        if (run.combat.pendingKill) {
          var pk = run.combat.pendingKill;
          run.combat.pendingKill = null;
          if (pk.isBoss) {
            triggerVictory(run, { solvedSentence: pk.solvedSentence });
          } else {
            safeApi.haptic("relic");
            safeApi.playSfx("relic");
            openRelicDraft(run, pk.rewardInfo);
          }
          return;
        }
        safeApi.haptic("tap");
        safeApi.playSfx("tap");
        run.combat.turn += 1;
        prepareCombatTurn(run);
        saveRuns();
        render();
        autoPlayPromptAudio(run);
        return;
      }

      // ---- Match-Pairs Speed Blitz Actions ----
      if ((action === "blitz-pick-zh" || action === "blitz-pick-en") && run.phase === "blitz" && run.blitz && !run.blitz.done) {
        var bl = run.blitz;
        var bKey = btn.getAttribute("data-key");
        if (!bKey || (bl.matchedKeys || []).indexOf(bKey) !== -1) return;
        bl.wrongPair = null;
        if (action === "blitz-pick-zh") {
          bl.selectedZh = (bl.selectedZh === bKey) ? null : bKey;
          if (bl.selectedZh) {
            safeApi.haptic("tap");
            safeApi.speak(bKey);
          }
        } else {
          bl.selectedEn = (bl.selectedEn === bKey) ? null : bKey;
          if (bl.selectedEn) safeApi.haptic("tap");
        }

        if (bl.selectedZh && bl.selectedEn) {
          var zKey = bl.selectedZh;
          var eKey = bl.selectedEn;
          var matchedObj = (bl.pairs || []).find(function (p) { return p.h === zKey; });
          run.stats.attempts += 1;
          if (zKey === eKey) {
            bl.matchedKeys.push(zKey);
            bl.combo = (bl.combo || 0) + 1;
            if (bl.combo > (bl.maxCombo || 0)) bl.maxCombo = bl.combo;
            if (bl.combo > run.stats.maxCombo) run.stats.maxCombo = bl.combo;
            run.stats.correct += 1;
            run.totalTurns = (run.totalTurns || 0) + 1;
            recordCombatResult(zKey, "good");
            bl.selectedZh = null;
            bl.selectedEn = null;
            safeApi.haptic("ok");
            safeApi.playSfx("hit");
            if (bl.matchedKeys.length >= (bl.pairs || []).length) {
              bl.done = true;
              var blNoteParts = ["+12 XP"];
              if ((bl.misses || 0) <= 1) {
                if ((run.shield || 0) < MAX_SHIELD) {
                  run.shield = Math.min(MAX_SHIELD, (run.shield || 0) + 1);
                  lastHudFeedback = { proccedRelics: [], proccedSynergies: [], hpLost: 0, shieldGained: 1, shieldBroken: false };
                  blNoteParts.push("+1 护盾 Shield (Clean Blitz!)");
                } else {
                  run.bonusDmg = (run.bonusDmg || 0) + 2;
                  blNoteParts.push("+2 Run DMG (Shield Full!)");
                }
              }
              bl.rewardNote = blNoteParts.join(" · ");
              safeApi.earnXp(12, "+12 XP · Match Blitz", rootEl, "blitz_" + run.id + "_" + run.currentNodeId);
              safeApi.haptic("celebrate");
              safeApi.playSfx("win");
            }
          } else {
            bl.misses = (bl.misses || 0) + 1;
            bl.combo = 0;
            bl.wrongPair = { zh: zKey, en: eKey };
            bl.selectedZh = null;
            bl.selectedEn = null;
            recordCombatResult(zKey, "miss");
            if (matchedObj) {
              recordMissedWord(run, matchedObj);
              enqueueEchoWord(run, zKey, 1, 2, "miss", "meaning");
            }
            safeApi.haptic("err");
            safeApi.playSfx("err");
          }
        }
        saveRuns();
        render();
        return;
      }

      if (action === "blitz-finish" && run.phase === "blitz" && run.blitz && run.blitz.done) {
        var cleanBlitz = (run.blitz.misses || 0) <= 1;
        run.blitz = null;
        safeApi.haptic("relic");
        safeApi.playSfx("relic");
        openRelicDraft(run, {
          isBlitz: true,
          defeatedName: "配对 Match Blitz",
          cleanRewardText: cleanBlitz ? "Clean Blitz Bonus" : "",
          highTier: false
        });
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
        run.draft.options = rollRelicChoices(run, run.draft.options, { highTier: !!run.draft.highTier, minRarity: run.draft.minRarity || null });
        run.draft.swapCandidate = null;
        safeApi.haptic("tap");
        saveRuns();
        render();
        return;
      }

      if (action === "draft-skip" && run.draft) {
        var skipMsg = "Skipped draft";
        if (run.hp < run.maxHp) {
          run.hp = Math.min(run.maxHp, run.hp + 1);
          skipMsg = "Skipped draft (+1 Heart)";
        } else if ((run.shield || 0) < MAX_SHIELD) {
          run.shield = Math.min(MAX_SHIELD, (run.shield || 0) + 1);
          lastHudFeedback = { proccedRelics: [], proccedSynergies: [], hpLost: 0, shieldGained: 1, shieldBroken: false };
          skipMsg = "Skipped draft (+1 护盾 Shield)";
        } else {
          run.bonusDmg = (run.bonusDmg || 0) + 2;
          skipMsg = "Skipped draft (+2 Run DMG)";
        }
        safeApi.haptic("tap");
        safeApi.showToast(skipMsg);
        finishNodeAndReturnToMap(run);
        return;
      }

      // ---- Story Actions ----
      if (action === "story-play-all" && run.story) {
        playAllStoryLines(run.story.data.lines || [], rootEl);
        return;
      }

      if (action === "story-toggle" && run.story) {
        pauseTimers();
        var field = btn.getAttribute("data-field");
        if (field === "showPinyin" || field === "showEnglish") {
          run.story[field] = !run.story[field];
          if (field === "showEnglish" && run.story.showEnglish) {
            run.story.usedEnglish = true;
          }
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
            notes.push("+" + rew.hp + " Heart");
          } else {
            run.hp = Math.max(1, run.hp + rew.hp);
            notes.push(rew.hp + " Heart");
          }
        }
        if (choice.correct && !run.story.usedEnglish) {
          run.story.pureReadingBonus = true;
          run.bonusDmg = (run.bonusDmg || 0) + 2;
          var prevSh = run.shield;
          run.shield = Math.min(MAX_SHIELD, run.shield + 1);
          if (run.shield > prevSh) {
            lastHudFeedback = { proccedRelics: [], proccedSynergies: [], hpLost: 0, shieldGained: run.shield - prevSh, shieldBroken: false };
          }
          notes.push("Pure Reading Bonus (+2 Run DMG" + (run.shield > prevSh ? ", +1 护盾 Shield" : "") + ")");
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
        var beforeSh2 = run.shield;
        run.shield = Math.min(MAX_SHIELD, run.shield + 1);
        if (run.shield > beforeSh2) {
          lastHudFeedback = { proccedRelics: [], proccedSynergies: [], hpLost: 0, shieldGained: run.shield - beforeSh2, shieldBroken: false };
        }
        run.shrine.mode = "done";
        run.shrine.resultNote = "Restored +" + (run.hp - before) + " Hearts" + (run.shield > beforeSh2 ? " & +1 护盾 Shield" : " (Shield Full)") + " at the 茶馆 Teahouse.";
        safeApi.haptic("ok");
        safeApi.playSfx("heal");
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

      if (action === "shrine-awaken-open" && run.shrine) {
        run.shrine.mode = "awaken_pick";
        safeApi.haptic("tap");
        saveRuns();
        render();
        return;
      }

      if (action === "shrine-awaken-back" && run.shrine) {
        run.shrine.mode = "choose";
        run.shrine.awakenRelicId = null;
        safeApi.haptic("tap");
        saveRuns();
        render();
        return;
      }

      if (action === "shrine-awaken-select" && run.shrine) {
        var selRid = btn.getAttribute("data-relic");
        if (!selRid || !RELICS[selRid] || !hasRelic(run, selRid) || isAwakened(run, selRid)) return;
        run.shrine.awakenRelicId = selRid;
        run.shrine.mode = "awaken_trial";
        prepareShrineAwakenTrial(run);
        safeApi.haptic("tap");
        saveRuns();
        render();
        return;
      }

      if (action === "shrine-awaken-answer" && run.shrine && run.shrine.mode === "awaken_trial") {
        var awKey = btn.getAttribute("data-key");
        var awWord = run.shrine.words && run.shrine.words[0];
        var awRid = run.shrine.awakenRelicId;
        var awRelic = RELICS[awRid];
        var passedTrial = !!(awWord && awKey === awWord.h);
        if (awWord) recordCombatResult(awWord.h, passedTrial ? "good" : "miss");
        run.shrine.mode = "done";
        if (passedTrial && awRid && awakenRelic(run, awRid)) {
          run.shrine.resultNote = "Upgraded " + (awRelic ? awRelic.name : awRid) + "+! " + (awRelic && awRelic.awakeDesc ? awRelic.awakeDesc : "");
          safeApi.haptic("awaken");
          safeApi.playSfx("awaken");
          safeApi.showToast("Item Upgraded: " + (awRelic ? awRelic.name : awRid) + "+!");
        } else {
          run.shield = Math.min(MAX_SHIELD, (run.shield || 0) + 1);
          run.shrine.resultNote = "Upgrade check missed (" + (awWord ? (awWord.h + " = " + awWord.m) : "") + ") — gained +1 护盾 Shield instead.";
          safeApi.haptic("err");
          safeApi.playSfx("err");
        }
        saveRuns();
        render();
        return;
      }

      if (action === "shrine-awaken-canvas" && run.shrine && run.shrine.mode === "awaken_trial") {
        var awWord2 = run.shrine.words && run.shrine.words[0];
        var awRid2 = run.shrine.awakenRelicId;
        var awRelic2 = RELICS[awRid2];
        var awSealCh = run.shrine.sealChar || pickSealChar(run, awWord2);
        safeApi.haptic("tap");
        openBrushCanvasSheet(run, {
          badge: "UPGRADE ITEM CHECK",
          title: "Write 「" + awSealCh + "」 to Upgrade " + (awRelic2 ? awRelic2.name + "+" : "Item+"),
          subtitle: "Score >=60% to permanently upgrade this Item!",
          targetChar: awSealCh,
          onResult: function (res) {
            if (!run.shrine) return;
            var okTrace = res.score >= 60;
            if (awWord2) recordCombatResult(awWord2.h, okTrace ? (res.wasGuided ? "hard" : "easy") : "miss");
            run.shrine.mode = "done";
            if (okTrace && awRid2 && awakenRelic(run, awRid2)) {
              run.shrine.resultNote = "Writing (" + res.score + "%) upgraded " + (awRelic2 ? awRelic2.name : awRid2) + "+! " + (awRelic2 && awRelic2.awakeDesc ? awRelic2.awakeDesc : "");
              safeApi.haptic("awaken");
              safeApi.playSfx("awaken");
              safeApi.showToast("Item Upgraded: " + (awRelic2 ? awRelic2.name : awRid2) + "+!");
            } else {
              run.shield = Math.min(MAX_SHIELD, (run.shield || 0) + 1);
              run.shrine.resultNote = "Trace scored " + res.score + "% (needed 60%+) — gained +1 护盾 Shield instead.";
              safeApi.haptic("err");
              safeApi.playSfx("err");
            }
            saveRuns();
            render();
          }
        });
        return;
      }

      if (action === "shrine-answer" && run.shrine && run.shrine.answered === null) {
        var ansKey = btn.getAttribute("data-key");
        var curW = run.shrine.words[run.shrine.idx];
        var ok = ansKey === curW.h;
        run.shrine.answered = ansKey;
        if (ok) {
          run.shrine.hits += 1;
          var shOutcome = run.shrine.stepKind === "listening" ? "hard" : "good";
          recordCombatResult(curW.h, shOutcome);
          safeApi.haptic("ok");
          safeApi.playSfx("ok");
        } else {
          recordCombatResult(curW.h, "miss");
          safeApi.haptic("err");
          safeApi.playSfx("err");
        }
        saveRuns();
        render();
        return;
      }

      if (action === "shrine-canvas-draw" && run.shrine && run.shrine.stepKind === "canvas" && run.shrine.answered === null) {
        var curW2 = run.shrine.words[run.shrine.idx];
        var sealCh = run.shrine.sealChar || pickSealChar(run, curW2);
        safeApi.haptic("tap");
        openBrushCanvasSheet(run, {
          badge: "SHRINE CALLIGRAPHY SEAL",
          title: "Trace 「" + sealCh + "」",
          subtitle: ">=60% sharpens this word & boosts your run DMG!",
          targetChar: sealCh,
          onResult: function (res) {
            if (!run.shrine) return;
            var passed = res.score >= 60;
            run.shrine.canvasPassed = passed;
            run.shrine.answered = "Traced 「" + sealCh + "」 (" + res.score + "%)";
            if (passed) {
              run.shrine.hits += 1;
              recordCombatResult(curW2.h, res.wasGuided ? "hard" : (res.score >= 78 ? "easy" : "good"));
              safeApi.haptic("ok");
            } else {
              recordCombatResult(curW2.h, "miss");
              safeApi.haptic("err");
            }
            saveRuns();
            render();
          }
        });
        return;
      }

      if (action === "shrine-next" && run.shrine) {
        run.shrine.idx += 1;
        if (run.shrine.idx >= run.shrine.words.length) {
          run.shrine.mode = "done";
          var allRight = run.shrine.hits === run.shrine.words.length;
          var dmgBoost = allRight ? 4 : 2;
          run.bonusDmg += dmgBoost;
          var shBeforeSr = run.shield || 0;
          if (allRight) run.shield = Math.min(MAX_SHIELD, shBeforeSr + 1);
          run.shrine.resultNote = "Reviewed " + run.shrine.hits + "/" + run.shrine.words.length + " words — earned +" + dmgBoost + " Run DMG" + (run.shield > shBeforeSr ? " & +1 护盾 Shield!" : "!");
          safeApi.haptic("celebrate");
        } else {
          prepareShrineQuestion(run);
        }
        saveRuns();
        render();
        return;
      }

      // ---- Study Hall (Free 1-Pick) Actions ----
      if (action === "shop-buy" && run.shop && !run.shop.resolved) {
        var itemId = btn.getAttribute("data-item");
        var item = run.shop.items.find(function (x) { return x.id === itemId; });
        if (!item || item.bought) return;
        if (item.kind === "awaken_service") {
          var unawList = (run.relics || []).filter(function (id) { return RELICS[id] && !isAwakened(run, id); });
          if (!unawList.length) {
            safeApi.showToast("All equipped Items are already upgraded!");
            return;
          }
          run.shop.awakenOpen = true;
          run.shop.swapCandidate = null;
          safeApi.haptic("tap");
          saveRuns();
          render();
          return;
        }
        if (item.kind === "mystery_chest") {
          var rolledId = item.rolledRelicId;
          if (!rolledId || !RELICS[rolledId] || run.relics.indexOf(rolledId) !== -1) {
            var curShopNode = getNodeById(run, run.currentNodeId);
            var chestRng = createRng((((Number(run.seed) || 1337) ^ hashString32(((curShopNode && curShopNode.id) || ("shop_" + (run.floor || 1))) + "_chest")) >>> 0));
            var rolledChoices = rollRelicChoices(run, [], { count: 1, minRarity: "rare", rng: chestRng });
            rolledId = rolledChoices[0] || null;
            item.rolledRelicId = rolledId;
          }
          if (!rolledId || !RELICS[rolledId]) {
            safeApi.showToast("All Rare & Mythic Items are already owned!");
            return;
          }
          if (run.relics.length >= run.relicCap) {
            run.shop.swapCandidate = { itemId: item.id, relicId: rolledId };
            run.shop.awakenOpen = false;
            safeApi.haptic("tap");
            saveRuns();
            render();
            return;
          }
          item.bought = true;
          run.shop.resolved = true;
          run.shop.swapCandidate = null;
          equipRelic(run, rolledId);
          var rObj = RELICS[rolledId];
          run.shop.resultNote = "礼盒 Mystery Box granted " + rObj.name + " (" + (rObj.rarity === "mythic" ? "Mythic" : "Rare") + ")!";
          safeApi.haptic("celebrate");
          safeApi.playSfx("relic");
          saveRuns();
          render();
          return;
        }
        if (item.kind === "relic" && run.relics.length >= run.relicCap) {
          run.shop.swapCandidate = { itemId: item.id, relicId: item.relicId };
          run.shop.awakenOpen = false;
          safeApi.haptic("tap");
          saveRuns();
          render();
          return;
        }
        item.bought = true;
        run.shop.resolved = true;
        run.shop.swapCandidate = null;
        run.shop.awakenOpen = false;
        if (item.kind === "relic") {
          equipRelic(run, item.relicId);
          run.shop.resultNote = "Equipped " + (RELICS[item.relicId] ? RELICS[item.relicId].name : item.name) + "!";
        } else if (item.kind === "heal") {
          var hpBShop = run.hp;
          run.hp = Math.min(run.maxHp, run.hp + 2);
          var shBShop = run.shield || 0;
          run.shield = Math.min(MAX_SHIELD, shBShop + 1);
          if (run.shield > shBShop) {
            lastHudFeedback = { proccedRelics: [], proccedSynergies: [], hpLost: 0, shieldGained: run.shield - shBShop, shieldBroken: false };
          }
          run.shop.resultNote = "Restored +" + (run.hp - hpBShop) + " Hearts" + (run.shield > shBShop ? " & +1 护盾 Shield!" : "!");
          safeApi.haptic("ok");
          safeApi.playSfx("heal");
        } else if (item.kind === "reroll") {
          run.bonusDmg = (run.bonusDmg || 0) + 3;
          run.rerollsLeft += 1;
          run.shop.resultNote = "Gained +3 Run DMG & +1 Draft Reroll!";
          safeApi.haptic("ok");
          safeApi.playSfx("relic");
        }
        saveRuns();
        render();
        return;
      }

      if (action === "shop-swap" && run.shop && run.shop.swapCandidate && !run.shop.resolved) {
        var swIdx = Number(btn.getAttribute("data-idx"));
        var cand = run.shop.swapCandidate;
        var swItem = run.shop.items.find(function (x) { return x.id === cand.itemId; });
        var targetRelicId = cand.relicId || (swItem && (swItem.rolledRelicId || swItem.relicId));
        if (!swItem || swItem.bought || !targetRelicId) {
          run.shop.swapCandidate = null;
          saveRuns();
          render();
          return;
        }
        swItem.bought = true;
        run.shop.resolved = true;
        equipRelic(run, targetRelicId, swIdx);
        run.shop.resultNote = "Equipped " + (RELICS[targetRelicId] ? RELICS[targetRelicId].name : targetRelicId) + "!";
        run.shop.swapCandidate = null;
        saveRuns();
        render();
        return;
      }

      if (action === "shop-swap-cancel" && run.shop) {
        run.shop.swapCandidate = null;
        safeApi.haptic("tap");
        saveRuns();
        render();
        return;
      }

      if (action === "shop-awaken-pick" && run.shop && run.shop.awakenOpen && !run.shop.resolved) {
        var awItem = run.shop.items.find(function (x) { return x.kind === "awaken_service"; });
        var pickAwRid = btn.getAttribute("data-relic");
        if (!awItem || awItem.bought || !pickAwRid || !RELICS[pickAwRid] || isAwakened(run, pickAwRid)) {
          run.shop.awakenOpen = false;
          saveRuns();
          render();
          return;
        }
        awItem.bought = true;
        run.shop.resolved = true;
        run.shop.awakenOpen = false;
        awakenRelic(run, pickAwRid);
        run.shop.resultNote = "Upgraded " + RELICS[pickAwRid].name + "+! " + (RELICS[pickAwRid].awakeDesc || "");
        safeApi.haptic("awaken");
        safeApi.playSfx("awaken");
        safeApi.showToast("Upgraded " + RELICS[pickAwRid].name + "+!");
        saveRuns();
        render();
        return;
      }

      if (action === "shop-awaken-cancel" && run.shop) {
        run.shop.awakenOpen = false;
        safeApi.haptic("tap");
        saveRuns();
        render();
        return;
      }

      // ---- 宝箱 Treasure Actions ----
      if (action === "treasure-open-relic" && run.treasure && !run.treasure.resolved) {
        var trOpts = Array.isArray(run.treasure.options) ? run.treasure.options.slice() : [];
        safeApi.haptic("relic");
        safeApi.playSfx("relic");
        openRelicDraft(run, {
          isTreasure: true,
          defeatedName: "宝箱 Treasure Chest",
          highTier: true,
          minRarity: "rare",
          preRolledOptions: trOpts
        });
        return;
      }

      if (action === "treasure-take-shards" && run.treasure && !run.treasure.resolved) {
        var trPrevHp = run.hp;
        run.hp = Math.min(run.maxHp, run.hp + 2);
        var trPrevSh = run.shield;
        run.shield = Math.min(MAX_SHIELD, run.shield + 2);
        if (run.shield > trPrevSh) {
          lastHudFeedback = { proccedRelics: [], proccedSynergies: [], hpLost: 0, shieldGained: run.shield - trPrevSh, shieldBroken: false };
        }
        run.treasure.resolved = true;
        run.treasure.mode = "done";
        run.treasure.resultNote = "Restored +" + (run.hp - trPrevHp) + " Hearts & +" + (run.shield - trPrevSh) + " 护盾 Shield!";
        safeApi.haptic("relic");
        safeApi.playSfx("heal");
        saveRuns();
        render();
        return;
      }

      // ---- 奇遇 Surprise Event Actions ----
      if (action === "mystery-spring-drink" && run.mystery && !run.mystery.resolved) {
        var spHpBefore = run.hp;
        run.hp = Math.min(run.maxHp, run.hp + 2);
        var spShBefore = run.shield;
        run.shield = Math.min(MAX_SHIELD, run.shield + 1);
        if (run.shield > spShBefore) {
          lastHudFeedback = { proccedRelics: [], proccedSynergies: [], hpLost: 0, shieldGained: run.shield - spShBefore, shieldBroken: false };
        }
        run.mystery.resolved = true;
        run.mystery.resultNote = "Enjoyed fresh tea at the stall: restored +" + (run.hp - spHpBefore) + " Hearts" + (run.shield > spShBefore ? " & +1 护盾 Shield!" : " (Shield full)!");
        safeApi.haptic("ok");
        safeApi.playSfx("heal");
        saveRuns();
        render();
        return;
      }

      if (action === "mystery-spring-bottle" && run.mystery && !run.mystery.resolved) {
        run.bonusDmg = (run.bonusDmg || 0) + 4;
        run.rerollsLeft = (run.rerollsLeft || 0) + 1;
        run.mystery.resolved = true;
        run.mystery.resultNote = "Jotted down sharp study notes: +4 Run DMG & +1 Draft Reroll!";
        safeApi.haptic("relic");
        safeApi.playSfx("relic");
        saveRuns();
        render();
        return;
      }

      if (action === "mystery-riddle-answer" && run.mystery && !run.mystery.resolved && run.mystery.riddle) {
        var rKey = btn.getAttribute("data-key");
        var rd = run.mystery.riddle;
        var rw = rd.word;
        var rOk = !!(rw && rKey === rd.answerKey);
        rd.pickedKey = rKey;
        rd.passed = rOk;
        var rChosenOpt = (rd.options || []).find(function (o) { return o.key === rKey; });
        var rRightOpt = (rd.options || []).find(function (o) { return o.key === rd.answerKey; });
        if (rd.subkind === "cloze") {
          rd.chosenLabel = rChosenOpt ? (rChosenOpt.hanzi + (rChosenOpt.pinyin ? " (" + rChosenOpt.pinyin + ")" : "") + (rChosenOpt.meaning ? " — " + rChosenOpt.meaning : "")) : (rKey || "");
          rd.correctLabel = rRightOpt ? (rRightOpt.hanzi + (rRightOpt.pinyin ? " (" + rRightOpt.pinyin + ")" : "") + (rRightOpt.meaning ? " — " + rRightOpt.meaning : "")) : (rd.answerKey || "");
        } else {
          rd.chosenLabel = rChosenOpt ? (rChosenOpt.label + (rChosenOpt.hanzi ? " (" + rChosenOpt.hanzi + ")" : "")) : (rKey || "");
          rd.correctLabel = rRightOpt ? rRightOpt.label : (rw ? rw.m : (rd.answerKey || ""));
        }
        if (rw && rw.h) {
          recordCombatResult(rw.h, rOk ? "good" : "miss");
          if (!rOk) {
            recordMissedWord(run, rw);
            enqueueEchoWord(run, rw.h, 1, 2, "miss", rd.subkind || "meaning");
          }
        }
        run.mystery.resolved = true;
        if (rOk) {
          var unawList = (run.relics || []).filter(function (id) { return RELICS[id] && !isAwakened(run, id); });
          if (unawList.length) {
            var pickAw = pickOne(unawList);
            awakenRelic(run, pickAw);
            var awObj = RELICS[pickAw];
            lastHudFeedback = { proccedRelics: [pickAw], proccedSynergies: [], hpLost: 0, shieldGained: 0, shieldBroken: false };
            run.mystery.resultNote = "Upgraded " + (awObj ? awObj.name : pickAw) + "+! " + (awObj && awObj.awakeDesc ? awObj.awakeDesc : "");
            safeApi.haptic("awaken");
            safeApi.playSfx("awaken");
            safeApi.showToast("Item Upgraded: " + (awObj ? awObj.name : pickAw) + "+!");
          } else {
            run.maxHp += 1;
            run.hp = Math.min(run.maxHp, run.hp + 1);
            run.shield = Math.min(MAX_SHIELD, (run.shield || 0) + 1);
            run.mystery.resultNote = "All equipped Items already upgraded — rewarded +1 Max Heart & +1 护盾 Shield!";
            safeApi.haptic("celebrate");
            safeApi.playSfx("relic");
          }
        } else {
          run.shield = Math.min(MAX_SHIELD, (run.shield || 0) + 1);
          run.mystery.resultNote = "+1 护盾 Shield consolation — study the breakdown below (queued for Review Echo)!";
          safeApi.haptic("err");
          safeApi.playSfx("err");
        }
        saveRuns();
        render();
        if (rw && rw.h) speakDelayed((rd.example && rd.example.h) || rw.h, 160);
        return;
      }

      if (action === "mystery-collector-trade" && run.mystery && !run.mystery.resolved) {
        var colRelId = run.mystery.collectorRelicId;
        if (!colRelId || !RELICS[colRelId]) return;
        if (run.relics.length >= run.relicCap) {
          run.mystery.swapCandidate = colRelId;
          safeApi.haptic("tap");
          saveRuns();
          render();
          return;
        }
        equipRelic(run, colRelId);
        var crObj = RELICS[colRelId];
        run.mystery.resolved = true;
        run.mystery.swapCandidate = null;
        run.mystery.resultNote = "Received " + crObj.name + " (" + (crObj.rarity === "mythic" ? "Mythic" : "Rare") + ") from the bookshop scholar!";
        lastHudFeedback = { proccedRelics: [colRelId], proccedSynergies: [], hpLost: 0, shieldGained: 0, shieldBroken: false };
        saveRuns();
        render();
        return;
      }

      if (action === "mystery-collector-swap" && run.mystery && run.mystery.swapCandidate) {
        var colSwIdx = Number(btn.getAttribute("data-idx"));
        var colTarget = run.mystery.swapCandidate;
        if (!colTarget || !RELICS[colTarget]) {
          run.mystery.swapCandidate = null;
          saveRuns();
          render();
          return;
        }
        equipRelic(run, colTarget, colSwIdx);
        var crObj2 = RELICS[colTarget];
        run.mystery.resolved = true;
        run.mystery.swapCandidate = null;
        run.mystery.resultNote = "Received " + crObj2.name + " (" + (crObj2.rarity === "mythic" ? "Mythic" : "Rare") + ") from the bookshop scholar!";
        lastHudFeedback = { proccedRelics: [colTarget], proccedSynergies: [], hpLost: 0, shieldGained: 0, shieldBroken: false };
        saveRuns();
        render();
        return;
      }

      if (action === "mystery-collector-swap-cancel" && run.mystery) {
        run.mystery.swapCandidate = null;
        safeApi.haptic("tap");
        saveRuns();
        render();
        return;
      }

      if (action === "mystery-collector-gift" && run.mystery && !run.mystery.resolved) {
        var shColB = run.shield || 0;
        run.shield = Math.min(MAX_SHIELD, shColB + 1);
        run.rerollsLeft = (run.rerollsLeft || 0) + 1;
        if (run.shield > shColB) {
          lastHudFeedback = { proccedRelics: [], proccedSynergies: [], hpLost: 0, shieldGained: 1, shieldBroken: false };
        }
        run.mystery.resolved = true;
        run.mystery.swapCandidate = null;
        run.mystery.resultNote = "The scholar gifted you +1 护盾 Shield & +1 Draft Reroll!";
        safeApi.haptic("ok");
        safeApi.playSfx("relic");
        saveRuns();
        render();
        return;
      }

      if (action === "mystery-ambush-fight" && run.mystery && !run.mystery.resolved) {
        var ambNode = getNodeById(run, run.currentNodeId);
        if (!ambNode) return;
        safeApi.haptic("tap");
        safeApi.playSfx("node");
        startCombatForNode(run, ambNode, { enemyTypeOverride: "ambush", bonusRareDraft: true });
        return;
      }

      if (action === "mystery-ambush-slip" && run.mystery && !run.mystery.resolved) {
        var spentShield = false;
        if (run.shield > 0) {
          run.shield -= 1;
          spentShield = true;
          run.rerollsLeft = (run.rerollsLeft || 0) + 1;
          lastHudFeedback = { proccedRelics: [], proccedSynergies: [], hpLost: 0, shieldGained: 0, shieldBroken: true };
        }
        run.mystery.resolved = true;
        run.mystery.resultNote = spentShield
          ? "Used 1 护盾 Shield to slip past safely & gained +1 Draft Reroll!"
          : "Slipped past quietly without reward.";
        safeApi.haptic(spentShield ? "shield" : "tap");
        safeApi.playSfx(spentShield ? "shield" : "tap");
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
        pauseTimers();
        var list = (run.missedWords || []).map(function (w) { return w.h; }).filter(Boolean);
        setRun(null, currentLevel);
        safeApi.refreshBadges();
        render();
        var b2 = getBridge();
        var startedDrill = false;
        if (b2 && typeof b2.startWordsDrill === "function" && list.length) {
          try { startedDrill = !!b2.startWordsDrill(list); } catch (_) { startedDrill = false; }
        }
        if (!startedDrill) {
          safeApi.openTab("hsk");
        }
        return;
      }

      if (action === "retry-run") {
        var retryStyle = run.style || lobbyUi.selectedStyle;
        var retryAsc = run.ascension || 0;
        var retryOpts = { focusUnit: run.focusUnit || "all" };
        if (run.isDaily) {
          retryOpts.isDaily = true;
          retryOpts.dailyDate = run.dailyDate || getLocalDateKey();
        }
        startNewRun(currentLevel, retryStyle, retryAsc, retryOpts);
        return;
      }

      if (action === "enter-endless" && run.phase === "victory") {
        enterEndlessDescent(run);
        return;
      }

      if (action === "next-asc") {
        var na = Number(btn.getAttribute("data-asc")) || 0;
        lobbyUi.selectedAscByLevel[currentLevel] = na;
        startNewRun(currentLevel, run.style || lobbyUi.selectedStyle, na);
        return;
      }

      if (action === "run-finish" || action === "exit-to-lobby") {
        pauseTimers();
        setRun(null, currentLevel);
        safeApi.refreshBadges();
        safeApi.haptic("tap");
        render();
      }
    }

    function stepBackToMapFromRoom(run) {
      pauseTimers();
      var curId = run.currentNodeId;
      if (curId && Array.isArray(run.visitedNodeIds)) {
        var vIdx = run.visitedNodeIds.indexOf(curId);
        if (vIdx !== -1) run.visitedNodeIds.splice(vIdx, 1);
      }
      var prevNode = run.prevClearedNodeId ? getNodeById(run, run.prevClearedNodeId) : null;
      run.currentNodeId = prevNode ? prevNode.id : null;
      run.floor = prevNode ? prevNode.floor : 0;
      run.story = null;
      run.blitz = null;
      run.shrine = null;
      run.shop = null;
      run.pactRoom = null;
      run.treasure = null;
      run.mystery = null;
      run.phase = "map";
      saveRuns();
      render();
    }

    function handleBack() {
      if (isArchiveOpen || isRelicCodexOpen || isSetupSheetOpen || isConfirmSheetOpen) {
        pauseTimers();
        safeApi.closeSheet();
        resumeParryTimerIfActive();
        return true;
      }
      var run = getRun(currentLevel);
      if (!run) return false; // On Lobby -> let app handle back

      if (run.phase === "map" && inspectedMapNodeId) {
        inspectedMapNodeId = null;
        render();
        return true;
      }

      if (run.phase === "victory" || run.phase === "defeat") {
        pauseTimers();
        inspectedMapNodeId = null;
        setRun(null, currentLevel);
        safeApi.refreshBadges();
        render();
        return true;
      }

      if (run.phase === "story") {
        if (run.story && run.story.pickedIdx === null) {
          stepBackToMapFromRoom(run);
        } else {
          pauseTimers();
          finishNodeAndReturnToMap(run);
        }
        return true;
      }

      if (run.phase === "shrine") {
        if (run.shrine && run.shrine.mode === "awaken_pick") {
          run.shrine.mode = "choose";
          run.shrine.awakenRelicId = null;
          saveRuns();
          render();
        } else if (run.shrine && run.shrine.mode === "choose") {
          stepBackToMapFromRoom(run);
        } else if (run.shrine && run.shrine.mode === "done") {
          finishNodeAndReturnToMap(run);
        } else {
          safeApi.showToast("Finish your Teahouse check to return to the Map.");
        }
        return true;
      }

      if (run.phase === "blitz") {
        if (run.blitz && !run.blitz.done && (!run.blitz.matchedKeys || run.blitz.matchedKeys.length === 0) && !(run.blitz.misses > 0)) {
          stepBackToMapFromRoom(run);
        } else if (run.blitz && run.blitz.done) {
          finishNodeAndReturnToMap(run);
        } else {
          safeApi.showToast("Finish matching all pairs to claim your reward.");
        }
        return true;
      }

      if (run.phase === "shop") {
        if (run.shop && (run.shop.swapCandidate || run.shop.awakenOpen)) {
          run.shop.swapCandidate = null;
          run.shop.awakenOpen = false;
          saveRuns();
          render();
          return true;
        }
        var anyPicked = !!(run.shop && (run.shop.resolved || (Array.isArray(run.shop.items) && run.shop.items.some(function (i) { return i.bought; }))));
        if (!anyPicked) {
          stepBackToMapFromRoom(run);
        } else {
          finishNodeAndReturnToMap(run);
        }
        return true;
      }

      if (run.phase === "pact") {
        if (run.pactRoom && !run.pactRoom.resolved) {
          stepBackToMapFromRoom(run);
        } else {
          finishNodeAndReturnToMap(run);
        }
        return true;
      }

      if (run.phase === "treasure") {
        if (run.treasure && !run.treasure.resolved) {
          stepBackToMapFromRoom(run);
        } else {
          finishNodeAndReturnToMap(run);
        }
        return true;
      }

      if (run.phase === "mystery") {
        if (run.mystery && run.mystery.swapCandidate) {
          run.mystery.swapCandidate = null;
          saveRuns();
          render();
          return true;
        }
        if (run.mystery && !run.mystery.resolved) {
          stepBackToMapFromRoom(run);
        } else {
          finishNodeAndReturnToMap(run);
        }
        return true;
      }

      if (run.phase === "relic_draft") {
        if (run.draft && run.draft.swapCandidate) {
          run.draft.swapCandidate = null;
          saveRuns();
          render();
          return true;
        }
        safeApi.showToast("Pick an Item or tap Skip to return to the Map.");
        return true;
      }

      if (run.phase === "combat") {
        var wasListeningParry = !!(run.combat && run.combat.prompt && run.combat.prompt.kind === "tone_parry" && run.combat.prompt.audioListening);
        pauseTimers();
        if (wasListeningParry) {
          resumeParryTimerIfActive();
        }
        safeApi.showToast("Combat paused — finish the room or tap Abandon to leave.");
        return true;
      }

      return false;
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
        inspectedMapNodeId = null;
        if (nextLv === currentLevel) {
          render();
          return;
        }
        saveRuns();
        currentLevel = nextLv;
        lobbyUi.selectedUnit = "all";
        render();
      },
      startFocusedRun: function (lv, unit) {
        var targetLv = normalizeLevel(lv != null ? lv : currentLevel);
        var mappedUnit = (!unit || unit === "all") ? "all" : (unit === "unlearned" ? "__weak__" : String(unit));
        pauseTimers();
        inspectedMapNodeId = null;
        currentLevel = targetLv;
        lobbyUi.selectedUnit = mappedUnit;
        var existing = getRun(targetLv);
        if (existing && existing.phase !== "victory" && existing.phase !== "defeat") {
          existing.focusUnit = mappedUnit;
          saveRuns();
          render();
          var focusLbl = mappedUnit === "all" ? ("All HSK " + targetLv) : (mappedUnit === "__weak__" ? "Weak / Due" : mappedUnit);
          safeApi.showToast("Run focus → " + focusLbl);
          return;
        }
        var selAsc = lobbyUi.selectedAscByLevel[targetLv] || 0;
        startNewRun(targetLv, lobbyUi.selectedStyle, selAsc, { focusUnit: mappedUnit });
      },
      refresh: function () {
        var nextSig = computeRunRenderSig();
        if (rootEl.firstElementChild && nextSig === lastRenderSig) {
          if (window.NIHAO_CHARS && typeof window.NIHAO_CHARS.syncLiveStage === "function") {
            window.NIHAO_CHARS.syncLiveStage();
          }
          resumeParryTimerIfActive();
          return;
        }
        render();
        resumeParryTimerIfActive();
      },
      pauseTimers: pauseTimers,
      handleBack: handleBack,
      getActiveSummary: function () {
        var run = getRun(currentLevel);
        var prog = getProgressForLevel(currentLevel);
        var realm = meta.realms[String(currentLevel)] || { clears: 0, bestAsc: -1, a5Cleared: false };
        var active = !!(run && run.phase !== "victory" && run.phase !== "defeat");
        var asc = run ? run.ascension : (lobbyUi.selectedAscByLevel[currentLevel] || 0);
        var hankoCount = 0;
        if (safeApi.hanko && typeof safeApi.hanko.count === "function") {
          try { hankoCount = Number(safeApi.hanko.count()) || 0; } catch (_) {}
        }
        return {
          active: active,
          hasActiveRun: active,
          level: currentLevel,
          phase: run ? run.phase : "lobby",
          floor: run ? Math.max(1, run.floor || 1) : 0,
          totalFloors: run ? getRunTotalFloors(run) : TOTAL_FLOORS,
          endlessCycle: run ? (run.endlessCycle || 0) : 0,
          isDaily: !!(run && run.isDaily),
          dailyMutatorId: run ? (run.dailyMutatorId || null) : null,
          asc: asc,
          ascension: asc,
          hp: run ? run.hp : getMaxHpForMeta(),
          maxHp: run ? run.maxHp : getMaxHpForMeta(),
          shield: run ? run.shield : 0,
          shards: run ? run.shards : 0,
          metaShards: meta.shards,
          clears: realm.clears || 0,
          bestAsc: realm.bestAsc != null ? realm.bestAsc : -1,
          bestEndless: realm.bestEndless || 0,
          discoveredRelics: (meta.discoveredRelics || []).length,
          totalRelics: DRAFTABLE_RELIC_IDS.length,
          hankoCount: hankoCount,
          masteryPct: prog.total > 0 ? Math.round((prog.done / prog.total) * 100) : 0,
          a5Cleared: !!realm.a5Cleared
        };
      }
    };
  };
})();
