(function () {
  "use strict";

  // Live2D-Inspired 2.5D Spring-Physics SVG Character Engine + Pooled WebGL 2D Mesh Deformer
  // - 60fps damped spring physics (head, 2.5D face/hair parallax, secondary ribbon/prop lag, squash-stretch)
  // - Real-time Web Audio AnalyserNode syllable lip-sync (window.__nihaoAudioLevel)
  // - Randomized natural blinking (+ double-blinks) & micro-saccade eye glances + finger eye-tracking
  // - Interactive Tap-to-Poke + Drag-to-Headpat (rising hearts + happy blush + Mandarin praise)
  // - Tone 1-4 physical head & brush pitch choreography (performTone)
  // - Single-context pooled WebGL 24x24 Live2D mesh deformer for painted anime heroines (zero leaks, hidden-tab pause)

  var CHAR_PROFILES = {
    crane: {
      id: "crane",
      name: "王老师",
      role: "HSK 1 · Teacher Wang",
      hair: "#1b2434",
      hairHi: "#3a4c6a",
      skin: "#ffe6d5",
      skinShade: "#f3c7ae",
      blush: "#ff8fa3",
      eye: "#148f82",
      eyeDark: "#0b4e47",
      outfit: "#146e66",
      outfit2: "#0d4440",
      trim: "#f3cb74",
      accent: "#2dd4bf",
      hairStyle: "long_bun",
      headpiece: "crane_feather",
      prop: "fan",
      phrases: [
        { zh: "你好", py: "nǐ hǎo", en: "Hello!" },
        { zh: "欢迎", py: "huānyíng", en: "Welcome!" },
        { zh: "一起", py: "yìqǐ", en: "Let's go together!" },
        { zh: "学习", py: "xuéxí", en: "Time to study!" }
      ],
      patPhrases: [
        { zh: "高兴", py: "gāoxìng", en: "So happy!" },
        { zh: "谢谢", py: "xièxie", en: "Hehe, thank you!" }
      ],
      combatPhrases: [
        { zh: "听", py: "tīng", en: "Listen closely!" },
        { zh: "准备", py: "zhǔnbèi", en: "Ready?" },
        { zh: "开始", py: "kāishǐ", en: "Let's begin!" }
      ]
    },
    serpent: {
      id: "serpent",
      name: "李掌柜",
      role: "HSK 2 · Shopkeeper Li",
      hair: "#211834",
      hairHi: "#4c3875",
      skin: "#ffe5d6",
      skinShade: "#f1c5ad",
      blush: "#ff85a8",
      eye: "#8b5cf6",
      eyeDark: "#4c1d95",
      outfit: "#5b2a86",
      outfit2: "#33164f",
      trim: "#f5c96b",
      accent: "#c084fc",
      hairStyle: "twin_buns",
      headpiece: "lotus_pin",
      prop: "teacup",
      phrases: [
        { zh: "欢迎", py: "huānyíng", en: "Welcome!" },
        { zh: "你好", py: "nǐ hǎo", en: "Hello there!" },
        { zh: "高兴", py: "gāoxìng", en: "Happy to see you!" },
        { zh: "漂亮", py: "piàoliang", en: "Looking sharp!" }
      ],
      patPhrases: [
        { zh: "漂亮", py: "piàoliang", en: "Flattering!" },
        { zh: "谢谢", py: "xièxie", en: "Thank you~" }
      ],
      combatPhrases: [
        { zh: "准备", py: "zhǔnbèi", en: "Ready for Shanghai?" },
        { zh: "开始", py: "kāishǐ", en: "Your turn!" },
        { zh: "明白", py: "míngbai", en: "Got it?" }
      ]
    },
    emperor_seal: {
      id: "emperor_seal",
      name: "林院长",
      role: "HSK 3 · Dean Lin",
      hair: "#121b2c",
      hairHi: "#324970",
      skin: "#ffe7d8",
      skinShade: "#efc5ae",
      blush: "#f4889a",
      eye: "#2563eb",
      eyeDark: "#1e3a8a",
      outfit: "#1e3a6e",
      outfit2: "#102040",
      trim: "#f6cf70",
      accent: "#60a5fa",
      hairStyle: "imperial",
      headpiece: "crown_pin",
      prop: "seal",
      phrases: [
        { zh: "你好", py: "nǐ hǎo", en: "Greetings, scholar!" },
        { zh: "汉语", py: "Hànyǔ", en: "Master Mandarin!" },
        { zh: "准备", py: "zhǔnbèi", en: "Ready for HSK 3?" },
        { zh: "开始", py: "kāishǐ", en: "Begin the test!" }
      ],
      patPhrases: [
        { zh: "高兴", py: "gāoxìng", en: "Ahem... well done!" },
        { zh: "谢谢", py: "xièxie", en: "Much appreciated!" }
      ],
      combatPhrases: [
        { zh: "准备", py: "zhǔnbèi", en: "Show your mastery!" },
        { zh: "汉语", py: "Hànyǔ", en: "Pure Chinese!" },
        { zh: "明白", py: "míngbai", en: "Do you understand?" }
      ]
    },
    tone_mimic: {
      id: "tone_mimic",
      name: "同学",
      role: "Classmate",
      hair: "#24191f",
      hairHi: "#543442",
      skin: "#ffe7d7",
      skinShade: "#f2c6ae",
      blush: "#ff7d97",
      eye: "#e11d48",
      eyeDark: "#881337",
      outfit: "#b82d44",
      outfit2: "#6b1525",
      trim: "#f6d386",
      accent: "#fb7185",
      hairStyle: "long_wave",
      headpiece: "fox_ears",
      prop: "flute",
      phrases: [
        { zh: "同学", py: "tóngxué", en: "Hey classmate!" },
        { zh: "听", py: "tīng", en: "Hear my tones!" },
        { zh: "你好", py: "nǐ hǎo", en: "Hi there!" }
      ],
      patPhrases: [
        { zh: "高兴", py: "gāoxìng", en: "Ears twitching!" },
        { zh: "谢谢", py: "xièxie", en: "Hey, don't mess my hair!" }
      ]
    },
    sandhi_specter: {
      id: "sandhi_specter",
      name: "服务员",
      role: "Server",
      hair: "#1a2035",
      hairHi: "#3d4c78",
      skin: "#ffe6d5",
      skinShade: "#efc5ad",
      blush: "#ff90a2",
      eye: "#d97706",
      eyeDark: "#78350f",
      outfit: "#2b3d63",
      outfit2: "#18233d",
      trim: "#fbbf24",
      accent: "#fbbf24",
      hairStyle: "twin_braids",
      headpiece: "hair_ribbon",
      prop: "lantern",
      phrases: [
        { zh: "欢迎", py: "huānyíng", en: "Welcome in!" },
        { zh: "谢谢", py: "xièxie", en: "Thank you!" },
        { zh: "听", py: "tīng", en: "Catch the tone shift!" }
      ]
    },
    minimal_shade: {
      id: "minimal_shade",
      name: "朋友",
      role: "Friend",
      hair: "#1b262c",
      hairHi: "#3b5663",
      skin: "#ffe7d8",
      skinShade: "#f0c6af",
      blush: "#ff8c9e",
      eye: "#0891b2",
      eyeDark: "#164e63",
      outfit: "#155e75",
      outfit2: "#0c3847",
      trim: "#67e8f9",
      accent: "#22d3ee",
      hairStyle: "bob",
      headpiece: "hair_ribbon",
      prop: "bell",
      phrases: [
        { zh: "朋友", py: "péngyou", en: "Hey friend!" },
        { zh: "一起", py: "yìqǐ", en: "Practice together!" },
        { zh: "听", py: "tīng", en: "Spot the sound!" }
      ]
    },
    char_twin: {
      id: "char_twin",
      name: "医生",
      role: "Doctor",
      hair: "#1c2230",
      hairHi: "#424e6b",
      skin: "#ffe8da",
      skinShade: "#f0c8b0",
      blush: "#ff8ea0",
      eye: "#0d9488",
      eyeDark: "#115e59",
      outfit: "#2c5f68",
      outfit2: "#193a40",
      trim: "#e2e8f0",
      accent: "#5eead4",
      hairStyle: "long_bun",
      headpiece: "glasses",
      prop: "scroll",
      phrases: [
        { zh: "明白", py: "míngbai", en: "Read closely!" },
        { zh: "你好", py: "nǐ hǎo", en: "Check-up time!" },
        { zh: "没关系", py: "méi guānxi", en: "No worries!" }
      ]
    },
    measure_golem: {
      id: "measure_golem",
      name: "老板",
      role: "Shop Boss",
      hair: "#271b24",
      hairHi: "#5a3c52",
      skin: "#ffe5d4",
      skinShade: "#efc2a9",
      blush: "#ff869a",
      eye: "#b45309",
      eyeDark: "#713f12",
      outfit: "#7c2d3b",
      outfit2: "#4a1720",
      trim: "#fbbf24",
      accent: "#f59e0b",
      hairStyle: "twin_buns",
      headpiece: "lotus_pin",
      prop: "abacus",
      phrases: [
        { zh: "欢迎", py: "huānyíng", en: "Count it right!" },
        { zh: "开始", py: "kāishǐ", en: "Let's trade words!" },
        { zh: "谢谢", py: "xièxie", en: "Great deal!" }
      ]
    },
    syntax_weaver: {
      id: "syntax_weaver",
      name: "经理",
      role: "Manager",
      hair: "#171d33",
      hairHi: "#37467a",
      skin: "#ffe7d8",
      skinShade: "#f0c5ae",
      blush: "#f4889c",
      eye: "#4f46e5",
      eyeDark: "#312e81",
      outfit: "#312e81",
      outfit2: "#1e1b4b",
      trim: "#a5b4fc",
      accent: "#818cf8",
      hairStyle: "imperial",
      headpiece: "hair_ribbon",
      prop: "brush",
      phrases: [
        { zh: "准备", py: "zhǔnbèi", en: "Build the sentence!" },
        { zh: "汉语", py: "Hànyǔ", en: "Clean word order!" },
        { zh: "明白", py: "míngbai", en: "Crystal clear!" }
      ]
    },
    guide: {
      id: "guide",
      name: "小墨",
      role: "Study Companion",
      hair: "#172030",
      hairHi: "#344869",
      skin: "#ffe7d7",
      skinShade: "#f3c7af",
      blush: "#ff86a0",
      eye: "#0d9488",
      eyeDark: "#115e59",
      outfit: "#116962",
      outfit2: "#0a3f3b",
      trim: "#f5cb6c",
      accent: "#2dd4bf",
      hairStyle: "twin_buns",
      headpiece: "ink_tuft",
      prop: "brush",
      phrases: [
        { zh: "你好", py: "nǐ hǎo", en: "Hi! Ready to learn?" },
        { zh: "学习", py: "xuéxí", en: "Let's study!" },
        { zh: "高兴", py: "gāoxìng", en: "You're doing great!" },
        { zh: "一起", py: "yìqǐ", en: "Let's practice!" }
      ],
      patPhrases: [
        { zh: "高兴", py: "gāoxìng", en: "Yay! Headpats!" },
        { zh: "谢谢", py: "xièxie", en: "Thanks, friend!" }
      ]
    }
  };

  var idSeq = 0;
  var phraseIdxByChar = Object.create(null);
  var globalApi = null;

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getProfile(charId) {
    if (charId && CHAR_PROFILES[charId]) return CHAR_PROFILES[charId];
    return CHAR_PROFILES.guide;
  }

  function getLevelHeroId(lv) {
    var n = Number(lv);
    if (n === 3) return "emperor_seal";
    if (n === 2) return "serpent";
    return "crane";
  }

  function prefersReducedMotion() {
    try {
      return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch (_) {
      return false;
    }
  }

  // ---------- 1. Articulated SVG Renderer ----------
  function renderBackHair(p) {
    if (p.hairStyle === "twin_buns") {
      return (
        '<g class="char-hair-back">' +
          '<circle cx="67" cy="63" r="19" fill="' + p.hair + '"/>' +
          '<circle cx="153" cy="63" r="19" fill="' + p.hair + '"/>' +
          '<circle cx="67" cy="63" r="13" fill="none" stroke="' + p.trim + '" stroke-width="2.6" stroke-dasharray="6 4"/>' +
          '<circle cx="153" cy="63" r="13" fill="none" stroke="' + p.trim + '" stroke-width="2.6" stroke-dasharray="6 4"/>' +
          '<path class="char-ribbon-l" d="M55 77 C44 98 40 120 48 142" fill="none" stroke="' + p.trim + '" stroke-width="4" stroke-linecap="round"/>' +
          '<path class="char-ribbon-r" d="M165 77 C176 98 180 120 172 142" fill="none" stroke="' + p.trim + '" stroke-width="4" stroke-linecap="round"/>' +
          '<path d="M62 88 C55 128 60 162 76 176 L144 176 C160 162 165 128 158 88 Z" fill="' + p.hair + '"/>' +
        '</g>'
      );
    }
    if (p.hairStyle === "twin_braids") {
      return (
        '<g class="char-hair-back">' +
          '<path d="M62 86 C56 124 62 154 76 170 L144 170 C158 154 164 124 158 86 Z" fill="' + p.hair + '"/>' +
          '<g class="char-ribbon-l">' +
            '<ellipse cx="64" cy="126" rx="10" ry="12" fill="' + p.hair + '"/>' +
            '<ellipse cx="60" cy="146" rx="9" ry="11" fill="' + p.hair + '"/>' +
            '<ellipse cx="58" cy="164" rx="7" ry="10" fill="' + p.hair + '"/>' +
            '<circle cx="59" cy="156" r="4" fill="' + p.trim + '"/>' +
          '</g>' +
          '<g class="char-ribbon-r">' +
            '<ellipse cx="156" cy="126" rx="10" ry="12" fill="' + p.hair + '"/>' +
            '<ellipse cx="160" cy="146" rx="9" ry="11" fill="' + p.hair + '"/>' +
            '<ellipse cx="162" cy="164" rx="7" ry="10" fill="' + p.hair + '"/>' +
            '<circle cx="161" cy="156" r="4" fill="' + p.trim + '"/>' +
          '</g>' +
        '</g>'
      );
    }
    if (p.hairStyle === "bob") {
      return (
        '<g class="char-hair-back">' +
          '<path d="M62 82 C54 114 58 138 74 148 L146 148 C162 138 166 114 158 82 Z" fill="' + p.hair + '"/>' +
        '</g>'
      );
    }
    if (p.hairStyle === "long_wave") {
      return (
        '<g class="char-hair-back">' +
          '<path d="M58 84 C44 126 48 164 66 184 C84 188 136 188 154 184 C172 164 176 126 162 84 Z" fill="' + p.hair + '"/>' +
          '<path class="char-ribbon-l" d="M60 116 C42 134 40 162 52 184" fill="none" stroke="' + p.hairHi + '" stroke-width="5" stroke-linecap="round" opacity="0.55"/>' +
          '<path class="char-ribbon-r" d="M160 116 C178 134 180 162 168 184" fill="none" stroke="' + p.hairHi + '" stroke-width="5" stroke-linecap="round" opacity="0.55"/>' +
        '</g>'
      );
    }
    return (
      '<g class="char-hair-back">' +
        '<ellipse cx="110" cy="44" rx="22" ry="17" fill="' + p.hair + '"/>' +
        '<path d="M58 84 C48 130 52 168 72 186 L148 186 C168 168 172 130 162 84 Z" fill="' + p.hair + '"/>' +
        '<path class="char-ribbon-l" d="M72 72 C50 96 42 130 48 162" fill="none" stroke="' + p.trim + '" stroke-width="3.2" stroke-linecap="round" opacity="0.82"/>' +
        '<path class="char-ribbon-r" d="M148 72 C170 96 178 130 172 162" fill="none" stroke="' + p.trim + '" stroke-width="3.2" stroke-linecap="round" opacity="0.82"/>' +
      '</g>'
    );
  }

  function renderHeadpiece(p) {
    if (p.headpiece === "fox_ears") {
      return (
        '<g class="char-headpiece">' +
          '<g class="char-ear-l">' +
            '<path d="M66 64 L54 24 L92 48 Z" fill="' + p.hair + '" stroke="' + p.trim + '" stroke-width="1.5" stroke-linejoin="round"/>' +
            '<path d="M68 58 L61 33 L84 48 Z" fill="' + p.blush + '" opacity="0.72"/>' +
          '</g>' +
          '<g class="char-ear-r">' +
            '<path d="M154 64 L166 24 L128 48 Z" fill="' + p.hair + '" stroke="' + p.trim + '" stroke-width="1.5" stroke-linejoin="round"/>' +
            '<path d="M152 58 L159 33 L136 48 Z" fill="' + p.blush + '" opacity="0.72"/>' +
          '</g>' +
          '<g transform="translate(132 34) rotate(14)">' +
            '<path d="M0 10 L6 0 L14 8 L22 0 L28 10 C28 21 20 27 14 27 C8 27 0 21 0 10 Z" fill="#fff8f0" stroke="#b82d44" stroke-width="1.5"/>' +
            '<path d="M5 13 Q9 10 12 13 M16 13 Q19 10 23 13" fill="none" stroke="#b82d44" stroke-width="1.7" stroke-linecap="round"/>' +
            '<circle cx="14" cy="19" r="2.2" fill="#b82d44"/>' +
          '</g>' +
        '</g>'
      );
    }
    if (p.headpiece === "crane_feather") {
      return (
        '<g class="char-headpiece">' +
          '<line x1="76" y1="42" x2="148" y2="34" stroke="' + p.trim + '" stroke-width="3" stroke-linecap="round"/>' +
          '<circle cx="148" cy="34" r="4.5" fill="' + p.accent + '" stroke="' + p.trim + '" stroke-width="1.5"/>' +
          '<g class="char-ear-r">' +
            '<path d="M138 40 C154 22 174 20 184 30 C172 36 158 44 142 46 Z" fill="#f8fafc" stroke="' + p.accent + '" stroke-width="1.2"/>' +
            '<path d="M142 44 C158 34 176 36 184 46 C170 48 156 50 142 50 Z" fill="' + p.accent + '" opacity="0.82"/>' +
          '</g>' +
        '</g>'
      );
    }
    if (p.headpiece === "lotus_pin") {
      return (
        '<g class="char-headpiece">' +
          '<path d="M100 44 C104 30 110 26 110 26 C110 26 116 30 120 44 Z" fill="' + p.accent + '"/>' +
          '<path d="M90 48 C96 34 104 34 108 46 Z" fill="' + p.trim + '"/>' +
          '<path d="M130 48 C124 34 116 34 112 46 Z" fill="' + p.trim + '"/>' +
          '<circle cx="110" cy="43" r="4" fill="#fffbeb"/>' +
        '</g>'
      );
    }
    if (p.headpiece === "crown_pin") {
      return (
        '<g class="char-headpiece">' +
          '<path d="M90 46 L96 28 L104 38 L110 22 L116 38 L124 28 L130 46 Z" fill="' + p.trim + '" stroke="#92400e" stroke-width="1.2" stroke-linejoin="round"/>' +
          '<circle cx="110" cy="37" r="4" fill="' + p.accent + '" stroke="#ffffff" stroke-width="1"/>' +
        '</g>'
      );
    }
    if (p.headpiece === "ink_tuft") {
      return (
        '<g class="char-headpiece">' +
          '<path class="char-ear-r" d="M110 46 C112 24 128 18 132 30 C124 34 118 40 114 48 Z" fill="' + p.accent + '"/>' +
          '<circle cx="110" cy="48" r="4.5" fill="' + p.trim + '"/>' +
        '</g>'
      );
    }
    if (p.headpiece === "glasses") {
      return (
        '<g class="char-headpiece">' +
          '<line x1="78" y1="42" x2="142" y2="42" stroke="' + p.trim + '" stroke-width="2.6" stroke-linecap="round"/>' +
          '<circle cx="143" cy="42" r="4" fill="' + p.accent + '"/>' +
        '</g>'
      );
    }
    return (
      '<g class="char-headpiece">' +
        '<path d="M88 47 Q110 35 132 47" fill="none" stroke="' + p.trim + '" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="110" cy="42" r="4.5" fill="' + p.accent + '"/>' +
      '</g>'
    );
  }

  function renderProp(p) {
    if (p.prop === "fan") {
      return (
        '<g class="char-prop char-prop-fan">' +
          '<path d="M158 164 L132 134 A38 38 0 0 1 194 134 Z" fill="' + p.trim + '" stroke="' + p.outfit2 + '" stroke-width="1.6"/>' +
          '<path d="M158 164 L141 139 A28 28 0 0 1 185 139 Z" fill="' + p.accent + '" opacity="0.88"/>' +
          '<line x1="158" y1="164" x2="152" y2="128" stroke="' + p.outfit2 + '" stroke-width="1" opacity="0.45"/>' +
          '<line x1="158" y1="164" x2="164" y2="126" stroke="' + p.outfit2 + '" stroke-width="1" opacity="0.45"/>' +
          '<line x1="158" y1="164" x2="176" y2="130" stroke="' + p.outfit2 + '" stroke-width="1" opacity="0.45"/>' +
          '<circle cx="158" cy="164" r="4" fill="' + p.outfit2 + '"/>' +
        '</g>'
      );
    }
    if (p.prop === "teacup") {
      return (
        '<g class="char-prop char-prop-float">' +
          '<path d="M150 154 L182 154 C181 170 174 176 166 176 C158 176 151 170 150 154 Z" fill="#e6f7f5" stroke="' + p.trim + '" stroke-width="2"/>' +
          '<ellipse cx="166" cy="154" rx="16" ry="4" fill="' + p.accent + '"/>' +
          '<path class="char-steam" d="M161 145 Q157 137 163 130" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.72"/>' +
          '<path class="char-steam char-steam-2" d="M170 144 Q175 136 169 128" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.58"/>' +
        '</g>'
      );
    }
    if (p.prop === "seal") {
      return (
        '<g class="char-prop char-prop-float">' +
          '<rect x="152" y="136" width="32" height="32" rx="6" fill="#c82838" stroke="' + p.trim + '" stroke-width="2.2"/>' +
          '<rect x="157" y="141" width="22" height="22" rx="3" fill="none" stroke="#fde68a" stroke-width="1.3" opacity="0.8"/>' +
          '<text x="168" y="158" text-anchor="middle" fill="#fff7ed" font-size="16" font-weight="900" font-family="serif">印</text>' +
        '</g>'
      );
    }
    if (p.prop === "flute") {
      return (
        '<g class="char-prop char-prop-fan">' +
          '<line x1="136" y1="176" x2="196" y2="142" stroke="#10b981" stroke-width="6.5" stroke-linecap="round"/>' +
          '<line x1="136" y1="176" x2="196" y2="142" stroke="#d1fae5" stroke-width="1.6" stroke-dasharray="2 8" stroke-linecap="round"/>' +
          '<path d="M192 145 L196 164" stroke="#f43f5e" stroke-width="2.4" stroke-linecap="round"/>' +
          '<circle cx="196" cy="166" r="3" fill="#fbbf24"/>' +
        '</g>'
      );
    }
    if (p.prop === "lantern") {
      return (
        '<g class="char-prop char-prop-swing">' +
          '<line x1="172" y1="118" x2="172" y2="132" stroke="' + p.trim + '" stroke-width="2"/>' +
          '<ellipse cx="172" cy="149" rx="15" ry="17" fill="#f59e0b" stroke="#fef3c7" stroke-width="1.8"/>' +
          '<ellipse cx="172" cy="149" rx="8" ry="15" fill="#fde68a" opacity="0.65"/>' +
          '<rect x="164" y="131" width="16" height="4" rx="2" fill="#78350f"/>' +
          '<rect x="164" y="164" width="16" height="4" rx="2" fill="#78350f"/>' +
          '<line x1="172" y1="168" x2="172" y2="180" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round"/>' +
        '</g>'
      );
    }
    if (p.prop === "bell") {
      return (
        '<g class="char-prop char-prop-swing">' +
          '<circle cx="168" cy="152" r="14" fill="' + p.trim + '" stroke="' + p.outfit2 + '" stroke-width="1.8"/>' +
          '<path d="M158 156 Q168 164 178 156" fill="none" stroke="' + p.outfit2 + '" stroke-width="2.2" stroke-linecap="round"/>' +
          '<circle cx="168" cy="158" r="3" fill="' + p.outfit2 + '"/>' +
        '</g>'
      );
    }
    if (p.prop === "scroll") {
      return (
        '<g class="char-prop char-prop-float">' +
          '<rect x="150" y="138" width="34" height="32" rx="4" fill="#fef9ec" stroke="' + p.trim + '" stroke-width="2"/>' +
          '<line x1="158" y1="147" x2="176" y2="147" stroke="' + p.outfit + '" stroke-width="2.2" stroke-linecap="round"/>' +
          '<line x1="158" y1="154" x2="174" y2="154" stroke="' + p.outfit + '" stroke-width="2.2" stroke-linecap="round"/>' +
          '<line x1="158" y1="161" x2="170" y2="161" stroke="' + p.accent + '" stroke-width="2.2" stroke-linecap="round"/>' +
        '</g>'
      );
    }
    if (p.prop === "abacus") {
      return (
        '<g class="char-prop char-prop-float">' +
          '<rect x="148" y="140" width="38" height="28" rx="5" fill="#78350f" stroke="' + p.trim + '" stroke-width="2.2"/>' +
          '<line x1="152" y1="149" x2="182" y2="149" stroke="#fde68a" stroke-width="1.6"/>' +
          '<line x1="152" y1="159" x2="182" y2="159" stroke="#fde68a" stroke-width="1.6"/>' +
          '<circle cx="159" cy="149" r="3.4" fill="#fbbf24"/>' +
          '<circle cx="174" cy="149" r="3.4" fill="#fbbf24"/>' +
          '<circle cx="165" cy="159" r="3.4" fill="#fbbf24"/>' +
          '<circle cx="176" cy="159" r="3.4" fill="#fbbf24"/>' +
        '</g>'
      );
    }
    return (
      '<g class="char-prop char-prop-brush">' +
        '<line x1="146" y1="176" x2="184" y2="132" stroke="#d97706" stroke-width="5.5" stroke-linecap="round"/>' +
        '<path d="M182 134 C187 123 196 118 200 120 C198 128 193 136 186 138 Z" fill="#111827"/>' +
        '<path d="M192 123 C196 120 199 120 200 121 C198 125 196 127 193 128 Z" fill="' + p.accent + '"/>' +
      '</g>'
    );
  }

  function renderCharacter(charId, opts) {
    var o = opts || {};
    var p = getProfile(charId);
    var mood = o.mood || "idle";
    var size = o.size || "md";
    var interactive = o.interactive !== false;
    var ctx = o.context || "lobby";
    var uid = "ch" + (++idSeq);

    var cls = [
      "nihao-char",
      "is-size-" + size,
      "mood-" + mood
    ];
    if (interactive) cls.push("is-interactive");
    if (o.intentHeavy) cls.push("is-intent-heavy");
    if (o.className) cls.push(o.className);

    var glassesHtml = p.headpiece === "glasses"
      ? '<g class="char-glasses">' +
          '<circle cx="91" cy="100" r="13.5" fill="rgba(255,255,255,0.12)" stroke="' + p.trim + '" stroke-width="2.2"/>' +
          '<circle cx="129" cy="100" r="13.5" fill="rgba(255,255,255,0.12)" stroke="' + p.trim + '" stroke-width="2.2"/>' +
          '<line x1="104.5" y1="100" x2="115.5" y2="100" stroke="' + p.trim + '" stroke-width="2.2"/>' +
        '</g>'
      : '';

    var svgHtml =
      '<svg class="char-svg" viewBox="0 0 220 220" aria-hidden="true">' +
        '<defs>' +
          '<radialGradient id="' + uid + '_aura" cx="50%" cy="50%" r="50%">' +
            '<stop offset="0%" stop-color="' + p.accent + '" stop-opacity="0.34"/>' +
            '<stop offset="100%" stop-color="' + p.accent + '" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<radialGradient id="' + uid + '_skin" cx="50%" cy="42%" r="56%">' +
            '<stop offset="0%" stop-color="#fff0e4"/>' +
            '<stop offset="76%" stop-color="' + p.skin + '"/>' +
            '<stop offset="100%" stop-color="' + p.skinShade + '"/>' +
          '</radialGradient>' +
          '<linearGradient id="' + uid + '_robe" x1="0%" y1="0%" x2="100%" y2="100%">' +
            '<stop offset="0%" stop-color="' + p.outfit + '"/>' +
            '<stop offset="100%" stop-color="' + p.outfit2 + '"/>' +
          '</linearGradient>' +
          '<linearGradient id="' + uid + '_eye" x1="0%" y1="0%" x2="0%" y2="100%">' +
            '<stop offset="0%" stop-color="' + p.eyeDark + '"/>' +
            '<stop offset="60%" stop-color="' + p.eye + '"/>' +
            '<stop offset="100%" stop-color="' + p.accent + '"/>' +
          '</linearGradient>' +
        '</defs>' +

        '<circle class="char-aura" cx="110" cy="116" r="82" fill="url(#' + uid + '_aura)"/>' +
        '<ellipse class="char-shadow" cx="110" cy="204" rx="52" ry="9" fill="rgba(0,0,0,0.28)"/>' +

        // Master Spring Actor Rig (Squash/Stretch + Recoil + Jump)
        '<g class="char-actor">' +
          '<g class="char-layer-back">' +
            renderBackHair(p) +
          '</g>' +

          '<g class="char-body">' +
            '<g class="char-arm-l">' +
              '<path d="M74 146 C50 156 44 176 58 188 C68 192 78 184 82 172 Z" fill="url(#' + uid + '_robe)" stroke="' + p.trim + '" stroke-width="1.6"/>' +
              '<circle cx="57" cy="183" r="8.5" fill="' + p.skin + '"/>' +
            '</g>' +
            '<g class="char-arm-r">' +
              '<path d="M146 146 C168 154 176 172 162 186 C152 190 142 182 138 170 Z" fill="url(#' + uid + '_robe)" stroke="' + p.trim + '" stroke-width="1.6"/>' +
              '<circle cx="161" cy="174" r="8.5" fill="' + p.skin + '"/>' +
              '<g class="char-prop-spring">' +
                renderProp(p) +
              '</g>' +
            '</g>' +
            '<path d="M72 144 C78 134 94 132 110 132 C126 132 142 134 148 144 L158 198 C134 205 86 205 62 198 Z" fill="url(#' + uid + '_robe)"/>' +
            '<path d="M88 134 L112 166 L132 134" fill="none" stroke="#fff8ee" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>' +
            '<path d="M88 134 L112 166 L132 134" fill="none" stroke="' + p.trim + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
            '<path d="M72 175 Q110 183 148 175 L150 185 Q110 193 70 185 Z" fill="' + p.trim + '" opacity="0.92"/>' +
            '<circle cx="110" cy="182" r="5.5" fill="' + p.accent + '" stroke="#fffbeb" stroke-width="1.5"/>' +
            '<rect x="100" y="124" width="20" height="16" rx="8" fill="' + p.skin + '"/>' +
            '<path d="M100 128 Q110 136 120 128 L120 133 Q110 139 100 133 Z" fill="' + p.skinShade + '"/>' +
          '</g>' +

          // Articulated 2.5D Head Rig
          '<g class="char-head">' +
            renderHeadpiece(p) +
            '<circle cx="67" cy="102" r="8" fill="' + p.skin + '"/>' +
            '<circle cx="153" cy="102" r="8" fill="' + p.skin + '"/>' +
            '<path d="M70 88 C70 58 88 46 110 46 C132 46 150 58 150 88 C150 116 134 134 110 136 C86 134 70 116 70 88 Z" fill="url(#' + uid + '_skin)"/>' +

            // 2.5D Forward Face Features Layer (shifts more than head silhouette for Live2D depth!)
            '<g class="char-face-features">' +
              '<ellipse class="char-blush" cx="81" cy="111" rx="9.5" ry="5.2" fill="' + p.blush + '" opacity="0.44"/>' +
              '<ellipse class="char-blush" cx="139" cy="111" rx="9.5" ry="5.2" fill="' + p.blush + '" opacity="0.44"/>' +
              '<path d="M109 106 Q110 109 112 108" fill="none" stroke="' + p.skinShade + '" stroke-width="1.8" stroke-linecap="round"/>' +

              '<g class="char-eyes-wrap">' +
                '<g class="eyes-state eyes-normal">' +
                  '<g class="char-eye-l">' +
                    '<ellipse cx="91" cy="100" rx="10.4" ry="11.4" fill="#ffffff"/>' +
                    '<g class="char-pupil">' +
                      '<ellipse cx="91" cy="101" rx="7.6" ry="9" fill="url(#' + uid + '_eye)"/>' +
                      '<circle cx="91" cy="102" r="3.7" fill="#0b1020"/>' +
                      '<circle cx="88" cy="96" r="2.7" fill="#ffffff"/>' +
                      '<circle cx="94.5" cy="104.5" r="1.4" fill="#ffffff" opacity="0.9"/>' +
                    '</g>' +
                    '<path d="M79 94 Q91 84 103 94" fill="none" stroke="' + p.hair + '" stroke-width="3.2" stroke-linecap="round"/>' +
                  '</g>' +
                  '<g class="char-eye-r">' +
                    '<ellipse cx="129" cy="100" rx="10.4" ry="11.4" fill="#ffffff"/>' +
                    '<g class="char-pupil">' +
                      '<ellipse cx="129" cy="101" rx="7.6" ry="9" fill="url(#' + uid + '_eye)"/>' +
                      '<circle cx="129" cy="102" r="3.7" fill="#0b1020"/>' +
                      '<circle cx="126" cy="96" r="2.7" fill="#ffffff"/>' +
                      '<circle cx="132.5" cy="104.5" r="1.4" fill="#ffffff" opacity="0.9"/>' +
                    '</g>' +
                    '<path d="M117 94 Q129 84 141 94" fill="none" stroke="' + p.hair + '" stroke-width="3.2" stroke-linecap="round"/>' +
                  '</g>' +
                '</g>' +

                '<g class="eyes-state eyes-happy">' +
                  '<path d="M81 103 Q91 90 101 103" fill="none" stroke="' + p.hair + '" stroke-width="3.8" stroke-linecap="round"/>' +
                  '<path d="M119 103 Q129 90 139 103" fill="none" stroke="' + p.hair + '" stroke-width="3.8" stroke-linecap="round"/>' +
                '</g>' +

                '<g class="eyes-state eyes-wink">' +
                  '<ellipse cx="91" cy="100" rx="10.2" ry="11" fill="#ffffff"/>' +
                  '<ellipse cx="91" cy="101" rx="7.4" ry="8.8" fill="url(#' + uid + '_eye)"/>' +
                  '<circle cx="91" cy="102" r="3.6" fill="#0b1020"/>' +
                  '<circle cx="88" cy="96" r="2.6" fill="#ffffff"/>' +
                  '<path d="M79 94 Q91 84 103 94" fill="none" stroke="' + p.hair + '" stroke-width="3.2" stroke-linecap="round"/>' +
                  '<path d="M119 102 Q129 91 139 102" fill="none" stroke="' + p.hair + '" stroke-width="3.6" stroke-linecap="round"/>' +
                '</g>' +

                '<g class="eyes-state eyes-hurt">' +
                  '<path d="M82 94 L98 100 L82 106" fill="none" stroke="' + p.hair + '" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>' +
                  '<path d="M138 94 L122 100 L138 106" fill="none" stroke="' + p.hair + '" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>' +
                '</g>' +

                '<g class="eyes-state eyes-smirk">' +
                  '<ellipse cx="91" cy="102" rx="10" ry="7.5" fill="#ffffff"/>' +
                  '<circle cx="93" cy="102" r="5.5" fill="url(#' + uid + '_eye)"/>' +
                  '<circle cx="93" cy="102" r="2.6" fill="#0b1020"/>' +
                  '<line x1="79" y1="95" x2="103" y2="97" stroke="' + p.hair + '" stroke-width="3.4" stroke-linecap="round"/>' +
                  '<ellipse cx="129" cy="102" rx="10" ry="7.5" fill="#ffffff"/>' +
                  '<circle cx="131" cy="102" r="5.5" fill="url(#' + uid + '_eye)"/>' +
                  '<circle cx="131" cy="102" r="2.6" fill="#0b1020"/>' +
                  '<line x1="117" y1="97" x2="141" y2="95" stroke="' + p.hair + '" stroke-width="3.4" stroke-linecap="round"/>' +
                '</g>' +

                '<g class="eyes-state eyes-ko">' +
                  '<g class="char-dizzy-l">' +
                    '<path d="M91 100 m-8 0 a8 8 0 1 1 16 0 a5.5 5.5 0 1 1 -11 0 a3 3 0 1 1 6 0" fill="none" stroke="' + p.hair + '" stroke-width="2.5" stroke-linecap="round"/>' +
                  '</g>' +
                  '<g class="char-dizzy-r">' +
                    '<path d="M129 100 m-8 0 a8 8 0 1 1 16 0 a5.5 5.5 0 1 1 -11 0 a3 3 0 1 1 6 0" fill="none" stroke="' + p.hair + '" stroke-width="2.5" stroke-linecap="round"/>' +
                  '</g>' +
                '</g>' +
              '</g>' +

              glassesHtml +

              '<g class="char-brows">' +
                '<path class="char-brow-l" d="M81 82 Q91 77 101 81" fill="none" stroke="' + p.hair + '" stroke-width="2.6" stroke-linecap="round"/>' +
                '<path class="char-brow-r" d="M119 81 Q129 77 139 82" fill="none" stroke="' + p.hair + '" stroke-width="2.6" stroke-linecap="round"/>' +
              '</g>' +

              '<g class="char-mouth-wrap">' +
                '<path class="mouth-state mouth-idle" d="M102 118 Q110 125 118 118" fill="none" stroke="#b95664" stroke-width="2.6" stroke-linecap="round"/>' +
                '<g class="mouth-state mouth-talk">' +
                  '<g class="char-lipsync">' +
                    '<ellipse cx="110" cy="120" rx="8" ry="6.8" fill="#9f2d43"/>' +
                    '<ellipse cx="110" cy="123.5" rx="4.8" ry="2.6" fill="#fb7185"/>' +
                  '</g>' +
                '</g>' +
                '<g class="mouth-state mouth-cheer">' +
                  '<path d="M99 116 Q110 131 121 116 Z" fill="#9f2d43"/>' +
                  '<path d="M104 122 Q110 126 116 122" fill="none" stroke="#fb7185" stroke-width="2.4" stroke-linecap="round"/>' +
                '</g>' +
                '<ellipse class="mouth-state mouth-hurt" cx="110" cy="121" rx="6" ry="7.2" fill="#9f2d43" stroke="#7f1d1d" stroke-width="1.4"/>' +
                '<path class="mouth-state mouth-smirk" d="M101 119 Q106 124 110 119 Q114 124 119 118" fill="none" stroke="#a64354" stroke-width="2.6" stroke-linecap="round"/>' +
              '</g>' +
            '</g>' +

            // 2.5D Front Bangs Layer (shifts fastest for crisp Live2D foreground depth!)
            '<g class="char-hair-front">' +
              '<path d="M63 94 C62 54 83 39 110 39 C137 39 158 54 157 94 C153 74 145 64 136 63 C134 73 129 80 124 83 C124 72 120 65 114 62 C110 74 104 82 97 84 C97 73 94 65 89 62 C82 65 71 74 63 94 Z" fill="' + p.hair + '"/>' +
              '<path class="char-sidelock-l" d="M68 82 C61 106 63 130 73 144 C76 125 76 104 75 84 Z" fill="' + p.hair + '"/>' +
              '<path class="char-sidelock-r" d="M152 82 C159 106 157 130 147 144 C144 125 144 104 145 84 Z" fill="' + p.hair + '"/>' +
              '<path d="M82 56 Q110 47 138 56" fill="none" stroke="' + p.hairHi + '" stroke-width="4.2" stroke-linecap="round" opacity="0.68"/>' +
              '<path d="M90 61 Q110 55 130 61" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity="0.22"/>' +
            '</g>' +
          '</g>' +

          // Reactive Emotion & Headpat FX
          '<g class="char-fx-notes" aria-hidden="true">' +
            '<text x="166" y="64" fill="' + p.accent + '" font-size="18" font-weight="900">♪</text>' +
            '<text x="182" y="46" fill="' + p.trim + '" font-size="14" font-weight="900">♫</text>' +
          '</g>' +
          '<g class="char-fx-sparkles" aria-hidden="true">' +
            '<path d="M44 52 L48 62 L58 66 L48 70 L44 80 L40 70 L30 66 L40 62 Z" fill="' + p.trim + '"/>' +
            '<path d="M178 46 L181 53 L188 56 L181 59 L178 66 L175 59 L168 56 L175 53 Z" fill="' + p.accent + '"/>' +
            '<circle cx="52" cy="110" r="3.5" fill="' + p.accent + '"/>' +
          '</g>' +
          '<g class="char-fx-hearts" aria-hidden="true">' +
            '<path class="pat-heart-1" d="M62 48 C62 42 54 40 54 46 C54 51 62 56 62 56 C62 56 70 51 70 46 C70 40 62 42 62 48 Z" fill="#fb7185"/>' +
            '<path class="pat-heart-2" d="M158 42 C158 37 151 35 151 40 C151 45 158 49 158 49 C158 49 165 45 165 40 C165 35 158 37 158 42 Z" fill="#f472b6"/>' +
            '<path class="pat-heart-3" d="M112 24 C112 20 107 19 107 23 C107 26 112 29 112 29 C112 29 117 26 117 23 C117 19 112 20 112 24 Z" fill="' + p.trim + '"/>' +
          '</g>' +
          '<g class="char-fx-sweat" aria-hidden="true">' +
            '<path d="M156 64 C156 64 166 78 166 84 A10 10 0 1 1 146 84 C146 78 156 64 156 64 Z" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.5"/>' +
          '</g>' +
          '<g class="char-fx-dizzy" aria-hidden="true">' +
            '<path d="M74 30 L77 37 L84 40 L77 43 L74 50 L71 43 L64 40 L71 37 Z" fill="#fbbf24"/>' +
            '<path d="M148 26 L150 32 L156 34 L150 36 L148 42 L146 36 L140 34 L146 32 Z" fill="#fde047"/>' +
            '<ellipse cx="110" cy="36" rx="34" ry="8" fill="none" stroke="#fbbf24" stroke-width="1.6" stroke-dasharray="6 5"/>' +
          '</g>' +
        '</g>' +
      '</svg>';

    var bubbleHtml = '<div class="char-bubble" aria-live="polite"></div>';
    var roleAttr = interactive
      ? ' role="button" tabindex="0" aria-label="Tap or pat ' + esc(p.name) + ' to hear Mandarin"'
      : ' aria-hidden="true"';

    return (
      '<div class="' + cls.join(" ") + '"' +
        ' data-char-id="' + esc(p.id) + '"' +
        ' data-char-ctx="' + esc(ctx) + '"' +
        (interactive ? ' data-char-interactive="1"' : '') +
        roleAttr + '>' +
        bubbleHtml +
        svgHtml +
      '</div>'
    );
  }

  // ---------- 2. Damped 2.5D Spring Physics Engine (60fps rAF) ----------
  function makeSpring(val, k, d) {
    return { x: val || 0, v: 0, t: val || 0, k: k || 140, d: d || 16 };
  }

  function stepSpring(s, dt) {
    var force = (s.t - s.x) * s.k;
    var damp = s.v * s.d;
    s.v += (force - damp) * dt;
    s.x += s.v * dt;
    return s.x;
  }

  var springMap = typeof WeakMap !== "undefined" ? new WeakMap() : null;
  var globalPointer = { x: 0, y: 0, activeUntil: 0 };
  var toneChoreo = { tone: -1, startedAt: 0, dur: 0 };

  function getCharState(el, now) {
    if (!springMap) return null;
    var st = springMap.get(el);
    if (!st) {
      st = {
        phase: Math.random() * Math.PI * 2,
        lookX: makeSpring(0, 170, 18),
        lookY: makeSpring(0, 170, 18),
        headX: makeSpring(0, 110, 13),
        headY: makeSpring(0, 110, 13),
        headRot: makeSpring(0, 120, 13),
        hairLag: makeSpring(0, 68, 8.5),   // Lower stiffness + damping -> real Live2D hair inertia!
        propLag: makeSpring(0, 82, 9.5),   // Secondary swinging prop follow-through!
        bounceY: makeSpring(0, 210, 15),
        squash: makeSpring(0, 240, 16),
        mouth: makeSpring(0, 260, 22),
        nextBlinkAt: now + 1400 + Math.random() * 2600,
        blinkPhase: 0,
        doubleBlinkQueued: false,
        nextGlanceAt: now + 1800 + Math.random() * 2600,
        glanceX: 0,
        glanceY: 0,
        patUntil: 0,
        lastHeadX: 0,
        wasHurt: false
      };
      springMap.set(el, st);
    }
    return st;
  }

  function impulseChar(el, opts) {
    if (!el || !springMap) return;
    var st = getCharState(el, performance.now());
    if (!st) return;
    if (opts.bounceV) st.bounceY.v += opts.bounceV;
    if (opts.squashV) st.squash.v += opts.squashV;
    if (opts.headRotV) st.headRot.v += opts.headRotV;
    if (opts.hairV) st.hairLag.v += opts.hairV;
    if (opts.propV) st.propLag.v += opts.propV;
  }

  function performTone(toneNum) {
    var t = Number(toneNum);
    if (!isFinite(t)) return;
    toneChoreo.tone = t;
    toneChoreo.startedAt = typeof performance !== "undefined" ? performance.now() : Date.now();
    toneChoreo.dur = t === 0 ? 440 : 860;
    if (typeof document !== "undefined" && document.querySelectorAll) {
      var chars = document.querySelectorAll(".nihao-char");
      for (var i = 0; i < chars.length; i++) {
        impulseChar(chars[i], { propV: t === 4 ? -120 : 95, squashV: 0.45 });
      }
    }
  }

  function evalToneChoreo(now) {
    if (toneChoreo.tone < 0) return null;
    var elapsed = now - toneChoreo.startedAt;
    if (elapsed > toneChoreo.dur || elapsed < 0) {
      toneChoreo.tone = -1;
      return null;
    }
    var u = elapsed / toneChoreo.dur;
    var env = Math.sin(u * Math.PI); // smooth in/out envelope
    var tn = toneChoreo.tone;
    if (tn === 1) return { y: -5.5 * env, rot: 1.2 * env, prop: -10 * env };                 // 55 High flat
    if (tn === 2) return { y: (4.5 - 12 * u) * env, rot: (-3 + 11 * u) * env, prop: 14 * u * env }; // 35 Rising
    if (tn === 3) {
      var dip = Math.sin(u * Math.PI * 1.45);
      return { y: (8.5 * dip - 3.5 * u) * env, rot: (-6 * dip + 4 * u) * env, prop: -14 * dip * env }; // 214 Dip & Rise
    }
    if (tn === 4) return { y: (-6 + 15 * u) * env, rot: (5 - 14 * u) * env, prop: -18 * u * env }; // 51 Sharp Drop
    return { y: -3.2 * env, rot: 2.2 * Math.sin(u * Math.PI * 2), prop: 8 * env };         // Neutral light bounce
  }

  // ---------- 3. Persistent Single-Canvas Pooled WebGL 32x32 Live2D Mesh Deformer ----------
  var imageCache = new Map();
  var meshState = {
    pooledCanvas: null,
    canvas: null,
    gl: null,
    program: null,
    posBuf: null,
    uvBuf: null,
    idxBuf: null,
    idxCount: 0,
    tex: null,
    imgW: 1,
    imgH: 1,
    loadedSrc: "",
    pendingSrc: "",
    ready: false,
    contextLost: false,
    mood: "idle",
    heavy: false,
    tiltX: makeSpring(0, 72, 10.5),
    tiltY: makeSpring(0, 72, 10.5),
    hairLag: makeSpring(0, 48, 7.5),
    poke: makeSpring(0, 220, 14),
    speakEnv: makeSpring(0, 180, 18),
    lastTx: 0,
    hitImpulse: 0,
    patGlow: 0,
    koMix: 0,
    rect: null,
    ro: null,
    uniforms: null
  };

  var MESH_VS = [
    "precision mediump float;",
    "attribute vec2 aPos;",
    "attribute vec2 aUv;",
    "uniform float uTime;",
    "uniform vec2 uTilt;",
    "uniform float uHairLag;",
    "uniform float uPoke;",
    "uniform float uSpeak;",
    "uniform float uHit;",
    "uniform float uPat;",
    "uniform float uHeavy;",
    "uniform float uKo;",
    "varying vec2 vUv;",
    "varying float vHeadMask;",
    "varying float vRim;",
    "void main() {",
    "  vec2 p = aPos;",
    "  vec2 uv = aUv;",
    "  // Keep outer border softly pinned to avoid edge gaps while overscanned",
    "  float edgePin = smoothstep(0.0, 0.05, uv.x) * smoothstep(1.0, 0.95, uv.x) * smoothstep(0.0, 0.05, uv.y) * smoothstep(1.0, 0.95, uv.y);",
    "  // 1. Live2D Organic Breathing (asymmetric inhale/exhale curve on chest & shoulders)",
    "  float bSpeed = mix(1.75, 2.55, uHeavy);",
    "  float bRaw = sin(uTime * bSpeed) * 0.5 + 0.5;",
    "  float breath = pow(bRaw, 1.35) * mix(1.0, 1.35, uHeavy) * (1.0 - uKo * 0.55);",
    "  float chestDist = length((uv - vec2(0.52, 0.58)) * vec2(1.45, 1.75));",
    "  float chestMask = exp(-chestDist * chestDist * 3.1);",
    "  float upperLift = smoothstep(0.88, 0.24, uv.y);",
    "  p.y += (breath * 0.022 * chestMask + breath * 0.011 * upperLift) * edgePin;",
    "  p.x += (uv.x - 0.52) * breath * 0.018 * chestMask * edgePin;",
    "  // 2. 2.5D Head-Tilt Rotation around neck pivot + live vocal nod + headpat sway",
    "  vec2 neckPivot = vec2(0.52, 0.42);",
    "  float headDist = length((uv - vec2(0.52, 0.27)) * vec2(1.75, 1.65));",
    "  float headMask = exp(-headDist * headDist * 2.4);",
    "  float headAngle = (uTilt.x * 0.055 + sin(uTime * 0.95) * 0.018 + uPat * sin(uTime * 7.5) * 0.042 + uKo * sin(uTime * 2.2) * 0.065);",
    "  vec2 rel = uv - neckPivot;",
    "  float ca = cos(headAngle * headMask);",
    "  float sa = sin(headAngle * headMask);",
    "  vec2 rotDelta = vec2(rel.x * ca - rel.y * sa, rel.x * sa + rel.y * ca) - rel;",
    "  p.x += rotDelta.x * 1.45 * edgePin;",
    "  p.y -= rotDelta.y * 1.45 * edgePin;",
    "  // Live voice vocal micro-nod & breath pulse",
    "  p.y += uSpeak * 0.016 * headMask * edgePin;",
    "  // 3. Flowing Hair, Wings, Ribbons & Silk Sleeves (Dual-harmonic wave + secondary spring lag!)",
    "  float sideMask = smoothstep(0.11, 0.48, abs(uv.x - 0.52)) * smoothstep(0.03, 0.90, uv.y);",
    "  float lowerFlow = smoothstep(0.42, 0.96, uv.y) * 0.65;",
    "  float flowMask = clamp(sideMask + lowerFlow * 0.45, 0.0, 1.0);",
    "  float w1 = sin(uTime * 1.95 + uv.y * 5.6 + uv.x * 3.2);",
    "  float w2 = cos(uTime * 1.32 - uv.y * 4.1 + uv.x * 2.1);",
    "  p.x += ((w1 * 0.017 + w2 * 0.008) * flowMask + uHairLag * 0.032 * flowMask) * edgePin;",
    "  p.y += (w2 * 0.010 * flowMask - abs(uHairLag) * 0.008 * flowMask) * edgePin;",
    "  // 4. True 2.5D Pointer Depth Parallax (foreground subject shifts faster than backdrop)",
    "  float fgDepth = exp(-length((uv - vec2(0.52, 0.44)) * vec2(1.15, 1.05)) * 1.35);",
    "  p.x += uTilt.x * (0.016 + 0.044 * fgDepth) * edgePin;",
    "  p.y -= uTilt.y * (0.012 + 0.032 * fgDepth) * edgePin;",
    "  // 5. Interactive Tap-Poke Elastic Squash & Stretch",
    "  if (abs(uPoke) > 0.001) {",
    "    float bodyMask = exp(-length((uv - vec2(0.52, 0.48)) * vec2(1.1, 1.1)) * 1.2);",
    "    p.y += uPoke * 0.055 * bodyMask * edgePin;",
    "    p.x -= (uv.x - 0.52) * uPoke * 0.048 * bodyMask * edgePin;",
    "  }",
    "  // 6. Combat Hit Shockwave Ripple & Knockback Recoil",
    "  if (uHit > 0.001) {",
    "    float hd = length(uv - vec2(0.52, 0.44));",
    "    float shock = sin(hd * 28.0 - (1.0 - uHit) * 16.0) * uHit * 0.022;",
    "    p.x += (shock + uHit * 0.058 * sin(uHit * 24.0)) * edgePin;",
    "    p.y += (shock * 0.7 - uHit * 0.024) * edgePin;",
    "  }",
    "  // 7. KO Dizzy Sway",
    "  if (uKo > 0.001) {",
    "    p.y -= uKo * 0.035 * edgePin;",
    "  }",
    "  gl_Position = vec4(p, 0.0, 1.0);",
    "  vUv = uv;",
    "  vHeadMask = headMask;",
    "  vRim = clamp(fgDepth * 0.65 + sideMask * 0.35, 0.0, 1.0);",
    "}"
  ].join("\n");

  var MESH_FS = [
    "precision mediump float;",
    "uniform sampler2D uTex;",
    "uniform vec2 uScale;",
    "uniform vec2 uOffset;",
    "uniform float uHit;",
    "uniform float uPat;",
    "uniform float uHeavy;",
    "uniform float uSpeak;",
    "uniform float uKo;",
    "uniform float uTime;",
    "uniform vec2 uTilt;",
    "varying vec2 vUv;",
    "varying float vHeadMask;",
    "varying float vRim;",
    "void main() {",
    "  vec2 cuv = clamp(vUv * uScale + uOffset, 0.002, 0.998);",
    "  vec4 col = texture2D(uTex, cuv);",
    "  // Dynamic silky rim sheen sweeping smoothly with 2.5D pointer tilt",
    "  float sheenAngle = clamp((vUv.x - 0.5) * uTilt.x + (0.5 - vUv.y) * uTilt.y + 0.35, 0.0, 1.0);",
    "  float sheen = smoothstep(0.28, 0.95, vRim) * (0.035 + 0.065 * sheenAngle);",
    "  col.rgb += vec3(0.92, 0.97, 1.0) * sheen;",
    "  // Subtle live vocal luminance shimmer around heroine when speaking Mandarin",
    "  if (uSpeak > 0.02) {",
    "    col.rgb += vec3(0.10, 0.18, 0.16) * uSpeak * vHeadMask;",
    "  }",
    "  // Warm rosy-golden blush halo during drag-to-headpat!",
    "  if (uPat > 0.001) {",
    "    col.rgb += vec3(0.28, 0.14, 0.16) * uPat * clamp(vHeadMask * 1.35 + vRim * 0.3, 0.0, 1.0);",
    "  }",
    "  // Heavy Intent pulsing crimson rim aura in combat",
    "  if (uHeavy > 0.01) {",
    "    float pulse = 0.5 + 0.5 * sin(uTime * 4.8);",
    "    col.rgb += vec3(0.24, 0.03, 0.07) * uHeavy * pulse * vRim;",
    "  }",
    "  // Combat Hit impact white-gold flash",
    "  if (uHit > 0.001) {",
    "    col.rgb = mix(col.rgb, vec3(1.0, 0.95, 0.88), uHit * 0.46);",
    "  }",
    "  // KO dramatic grayscale fade",
    "  if (uKo > 0.001) {",
    "    float lum = dot(col.rgb, vec3(0.299, 0.587, 0.114));",
    "    col.rgb = mix(col.rgb, vec3(lum * 0.82), uKo * 0.85);",
    "  }",
    "  gl_FragColor = col;",
    "}"
  ].join("\n");

  function disconnectMeshObserver() {
    if (meshState.ro) {
      try { meshState.ro.disconnect(); } catch (_) {}
      meshState.ro = null;
    }
  }

  function refreshMeshRect() {
    if (!meshState.canvas || !meshState.canvas.isConnected) {
      meshState.rect = null;
      return null;
    }
    var r = meshState.canvas.getBoundingClientRect();
    if (r.width >= 10 && r.height >= 10) {
      meshState.rect = { left: r.left, top: r.top, width: r.width, height: r.height };
    }
    return meshState.rect;
  }

  function detachMeshFromDom() {
    disconnectMeshObserver();
    meshState.rect = null;
    if (meshState.canvas && meshState.canvas.parentNode) {
      try { meshState.canvas.parentNode.classList.remove("has-webgl-mesh"); } catch (_) {}
    }
    meshState.canvas = null;
  }

  function disposeMeshGl() {
    detachMeshFromDom();
    if (meshState.gl) {
      try {
        if (meshState.tex) meshState.gl.deleteTexture(meshState.tex);
        if (meshState.posBuf) meshState.gl.deleteBuffer(meshState.posBuf);
        if (meshState.uvBuf) meshState.gl.deleteBuffer(meshState.uvBuf);
        if (meshState.idxBuf) meshState.gl.deleteBuffer(meshState.idxBuf);
        if (meshState.program) meshState.gl.deleteProgram(meshState.program);
        var loseExt = meshState.gl.getExtension("WEBGL_lose_context");
        if (loseExt) loseExt.loseContext();
      } catch (_) {}
    }
    meshState.pooledCanvas = null;
    meshState.gl = null;
    meshState.program = null;
    meshState.tex = null;
    meshState.uniforms = null;
    meshState.ready = false;
    meshState.loadedSrc = "";
    meshState.pendingSrc = "";
    meshState.contextLost = false;
  }

  function compileShader(gl, type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function initPooledMeshGl() {
    if (meshState.gl && !meshState.contextLost && meshState.pooledCanvas) return true;
    var canvas = meshState.pooledCanvas || document.createElement("canvas");
    if (!meshState.pooledCanvas) {
      meshState.pooledCanvas = canvas;
      canvas.addEventListener("webglcontextlost", function (ev) {
        ev.preventDefault();
        meshState.contextLost = true;
        meshState.ready = false;
        canvas.classList.remove("is-webgl-ready");
        if (canvas.parentNode) canvas.parentNode.classList.remove("has-webgl-mesh");
      }, false);
      canvas.addEventListener("webglcontextrestored", function () {
        meshState.contextLost = false;
        meshState.gl = null;
        meshState.loadedSrc = "";
        syncLiveStage();
      }, false);
    }

    var gl = null;
    try {
      gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: false, preserveDrawingBuffer: false }) ||
           canvas.getContext("experimental-webgl", { alpha: true, antialias: true });
    } catch (_) {}
    if (!gl) return false;

    var vs = compileShader(gl, gl.VERTEX_SHADER, MESH_VS);
    var fs = compileShader(gl, gl.FRAGMENT_SHADER, MESH_FS);
    if (!vs || !fs) return false;
    var prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);

    // Build 32x32 Live2D UV subdivision mesh ONCE (1,024 quads / 2,048 triangles)
    var cols = 32, rows = 32;
    var positions = [];
    var uvs = [];
    var indices = [];
    for (var r = 0; r <= rows; r++) {
      var v = r / rows;
      var py = 1.0 - v * 2.0;
      for (var c = 0; c <= cols; c++) {
        var u = c / cols;
        var px = u * 2.0 - 1.0;
        positions.push(px, py);
        uvs.push(u, v);
      }
    }
    for (var r2 = 0; r2 < rows; r2++) {
      for (var c2 = 0; c2 < cols; c2++) {
        var a = r2 * (cols + 1) + c2;
        var b = a + 1;
        var d = a + (cols + 1);
        var e = d + 1;
        indices.push(a, d, b, b, d, e);
      }
    }

    var posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
    var aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    var uvBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uvs), gl.STATIC_DRAW);
    var aUv = gl.getAttribLocation(prog, "aUv");
    gl.enableVertexAttribArray(aUv);
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);

    var idxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

    var tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    meshState.gl = gl;
    meshState.program = prog;
    meshState.posBuf = posBuf;
    meshState.uvBuf = uvBuf;
    meshState.idxBuf = idxBuf;
    meshState.idxCount = indices.length;
    meshState.tex = tex;
    meshState.uniforms = {
      uTime: gl.getUniformLocation(prog, "uTime"),
      uTilt: gl.getUniformLocation(prog, "uTilt"),
      uHairLag: gl.getUniformLocation(prog, "uHairLag"),
      uPoke: gl.getUniformLocation(prog, "uPoke"),
      uSpeak: gl.getUniformLocation(prog, "uSpeak"),
      uHit: gl.getUniformLocation(prog, "uHit"),
      uPat: gl.getUniformLocation(prog, "uPat"),
      uHeavy: gl.getUniformLocation(prog, "uHeavy"),
      uKo: gl.getUniformLocation(prog, "uKo"),
      uScale: gl.getUniformLocation(prog, "uScale"),
      uOffset: gl.getUniformLocation(prog, "uOffset")
    };
    return true;
  }

  function uploadMeshTexture(img, src) {
    if (!meshState.gl || meshState.contextLost || !meshState.canvas || !meshState.canvas.isConnected) return;
    try {
      meshState.imgW = img.naturalWidth || 512;
      meshState.imgH = img.naturalHeight || 512;
      meshState.gl.bindTexture(meshState.gl.TEXTURE_2D, meshState.tex);
      meshState.gl.texImage2D(meshState.gl.TEXTURE_2D, 0, meshState.gl.RGBA, meshState.gl.RGBA, meshState.gl.UNSIGNED_BYTE, img);
      meshState.loadedSrc = src;
      meshState.ready = true;
      meshState.canvas.classList.add("is-webgl-ready");
      if (meshState.canvas.parentNode) meshState.canvas.parentNode.classList.add("has-webgl-mesh");
      refreshMeshRect();
      ensureAnimLoop();
    } catch (_) {}
  }

  function attachLiveMeshCanvas(targetCanvas) {
    if (!targetCanvas || typeof targetCanvas.getContext !== "function") return;
    var src = targetCanvas.getAttribute("data-mesh-src") || "";
    if (!src) return;
    var nextMood = targetCanvas.getAttribute("data-mesh-mood") || "idle";
    var nextHeavy = targetCanvas.getAttribute("data-mesh-heavy") === "1";

    if (!initPooledMeshGl()) return; // Graceful fallback: underlying <img> stays visible!

    var prevMood = meshState.mood;
    var pooled = meshState.pooledCanvas;
    if (targetCanvas !== pooled && targetCanvas.parentNode) {
      pooled.className = targetCanvas.className;
      pooled.setAttribute("data-mesh-src", src);
      pooled.setAttribute("data-mesh-mood", nextMood);
      pooled.setAttribute("data-mesh-heavy", nextHeavy ? "1" : "0");
      pooled.setAttribute("aria-hidden", "true");
      targetCanvas.parentNode.replaceChild(pooled, targetCanvas);
    }

    var isSameMounted = meshState.canvas === pooled && meshState.loadedSrc === src && meshState.ready;
    meshState.canvas = pooled;
    meshState.mood = nextMood;
    meshState.heavy = nextHeavy;

    if (nextMood === "hurt" && (!isSameMounted || prevMood !== "hurt")) {
      meshState.hitImpulse = 1.0;
      meshState.hairLag.v += 18;
    } else if (nextMood === "taunt" && prevMood !== "taunt") {
      meshState.poke.v += 5.5;
    } else if (nextMood === "cheer" && prevMood !== "cheer") {
      meshState.poke.v += 6.5;
    }
    if (!isSameMounted) {
      meshState.koMix = nextMood === "ko" ? 1.0 : 0.0;
    }

    disconnectMeshObserver();
    if (typeof ResizeObserver === "function") {
      try {
        meshState.ro = new ResizeObserver(function () { refreshMeshRect(); });
        meshState.ro.observe(pooled);
      } catch (_) {}
    }
    refreshMeshRect();

    // Instant 0ms reuse when same heroine texture is already resident in GPU memory!
    if (meshState.loadedSrc === src && meshState.ready) {
      pooled.classList.add("is-webgl-ready");
      if (pooled.parentNode) pooled.parentNode.classList.add("has-webgl-mesh");
      ensureAnimLoop();
      return;
    }

    meshState.pendingSrc = src;
    var cachedImg = imageCache.get(src);
    if (cachedImg && cachedImg.complete && cachedImg.naturalWidth > 0) {
      uploadMeshTexture(cachedImg, src);
      return;
    }

    meshState.ready = false;
    pooled.classList.remove("is-webgl-ready");
    if (pooled.parentNode) pooled.parentNode.classList.remove("has-webgl-mesh");

    var img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = function () {
      if (imageCache.size >= 16) {
        var firstKey = imageCache.keys().next().value;
        imageCache.delete(firstKey);
      }
      imageCache.set(src, img);
      if (meshState.pendingSrc !== src || meshState.canvas !== pooled || !meshState.gl) return;
      uploadMeshTexture(img, src);
    };
    img.src = src;
  }

  function renderMeshFrame(nowSec, dt, audioLevel) {
    if (!meshState.canvas || !meshState.gl || !meshState.ready || !meshState.uniforms || meshState.contextLost) return false;
    if (!meshState.canvas.isConnected) {
      detachMeshFromDom();
      return false;
    }
    var canvas = meshState.canvas;
    var rect = meshState.rect || refreshMeshRect();
    if (!rect || rect.width < 10 || rect.height < 10) return true;

    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var targetW = Math.round(rect.width * dpr);
    var targetH = Math.round(rect.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      meshState.gl.viewport(0, 0, targetW, targetH);
    }

    // 2.5D pointer tilt spring (tracks finger/mouse smoothly, gracefully settles into alive idle gaze sway!)
    if (performance.now() < globalPointer.activeUntil) {
      var cx = rect.left + rect.width * 0.5;
      var cy = rect.top + rect.height * 0.42;
      meshState.tiltX.t = Math.max(-1, Math.min(1, (globalPointer.x - cx) / Math.max(110, rect.width * 0.55)));
      meshState.tiltY.t = Math.max(-1, Math.min(1, (globalPointer.y - cy) / Math.max(110, rect.height * 0.65)));
    } else if (meshState.mood === "taunt") {
      meshState.tiltX.t = Math.sin(nowSec * 2.4) * 0.52;
      meshState.tiltY.t = -0.18 + Math.cos(nowSec * 1.9) * 0.18;
    } else {
      meshState.tiltX.t = Math.sin(nowSec * 0.62) * 0.34;
      meshState.tiltY.t = Math.cos(nowSec * 0.47) * 0.22;
    }

    var tx = stepSpring(meshState.tiltX, dt);
    var ty = stepSpring(meshState.tiltY, dt);
    var velX = (tx - meshState.lastTx) / dt;
    meshState.lastTx = tx;

    // Secondary hair/silk inertia spring!
    meshState.hairLag.t = Math.max(-1.6, Math.min(1.6, -velX * 0.22 - tx * 0.25));
    var hLag = stepSpring(meshState.hairLag, dt);

    // Elastic poke bounce & vocal amplitude springs
    meshState.poke.t = 0;
    var pokeVal = stepSpring(meshState.poke, dt);
    meshState.speakEnv.t = meshState.mood === "ko" ? 0 : Math.min(1.0, (audioLevel || 0) * 1.25);
    var speakVal = stepSpring(meshState.speakEnv, dt);

    meshState.hitImpulse = Math.max(0, meshState.hitImpulse - dt * 2.1);
    meshState.patGlow = Math.max(0, meshState.patGlow - dt * 0.85);
    var targetKo = meshState.mood === "ko" ? 1.0 : 0.0;
    meshState.koMix += (targetKo - meshState.koMix) * Math.min(1, dt * 4.5);

    // Compute CSS object-fit: cover + object-position: center 14% UVs with subtle 6% overscan to prevent deformation seams
    var canvasAspect = targetW / targetH;
    var imgAspect = meshState.imgW / Math.max(1, meshState.imgH);
    var sx = 1.0, sy = 1.0, ox = 0.0, oy = 0.0;
    if (canvasAspect > imgAspect) {
      sy = imgAspect / canvasAspect;
      oy = (1.0 - sy) * 0.14;
    } else {
      sx = canvasAspect / imgAspect;
      ox = (1.0 - sx) * 0.5;
    }
    var overscan = 0.94;
    ox += sx * (1.0 - overscan) * 0.5;
    oy += sy * (1.0 - overscan) * 0.5;
    sx *= overscan;
    sy *= overscan;

    var gl = meshState.gl;
    var u = meshState.uniforms;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(meshState.program);
    gl.uniform1f(u.uTime, nowSec);
    gl.uniform2f(u.uTilt, tx, ty);
    gl.uniform1f(u.uHairLag, hLag);
    gl.uniform1f(u.uPoke, pokeVal);
    gl.uniform1f(u.uSpeak, speakVal);
    gl.uniform1f(u.uHit, meshState.hitImpulse);
    gl.uniform1f(u.uPat, meshState.patGlow);
    gl.uniform1f(u.uHeavy, meshState.heavy ? 1.0 : 0.0);
    gl.uniform1f(u.uKo, meshState.koMix);
    gl.uniform2f(u.uScale, sx, sy);
    gl.uniform2f(u.uOffset, ox, oy);
    gl.drawElements(gl.TRIANGLES, meshState.idxCount, gl.UNSIGNED_SHORT, 0);
    return true;
  }

  function hasActiveAnimTarget() {
    if (meshState.canvas && meshState.canvas.isConnected && meshState.ready && !meshState.contextLost) return true;
    return !!(typeof document !== "undefined" && document.querySelector(".view.active .nihao-char"));
  }

  function syncLiveStage() {
    if (typeof document === "undefined" || prefersReducedMotion()) {
      stopAnimLoop();
      return;
    }
    var activeCanvas = document.querySelector(".view.active .live2d-mesh-canvas");
    if (activeCanvas) {
      attachLiveMeshCanvas(activeCanvas);
      ensureAnimLoop();
    } else {
      detachMeshFromDom();
      if (!hasActiveAnimTarget()) stopAnimLoop();
    }
  }

  // ---------- 4. Master 60fps Animation Loop (Zero-Idle Sleep when Hidden or on Study Tabs) ----------
  var rafId = null;
  var lastFrameMs = 0;

  function stopAnimLoop() {
    if (rafId !== null && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(rafId);
    }
    rafId = null;
    lastFrameMs = 0;
  }

  function tickAnimation(now) {
    rafId = null;
    if (typeof document === "undefined" || document.hidden || prefersReducedMotion()) {
      lastFrameMs = 0;
      return;
    }
    var dt = lastFrameMs ? Math.min(0.05, Math.max(0.004, (now - lastFrameMs) / 1000)) : 0.016;
    lastFrameMs = now;
    var nowSec = now * 0.001;

    // 1. Live Web Audio RMS amplitude for real syllable lip-sync!
    var isAudioOn = !!(document.body && document.body.classList.contains("is-audio-speaking"));
    var audioLevel = 0;
    if (typeof window.__nihaoAudioLevel === "function") {
      try { audioLevel = Number(window.__nihaoAudioLevel()) || 0; } catch (_) {}
    }
    if (isAudioOn && audioLevel < 0.05) {
      audioLevel = 0.35 + 0.45 * Math.abs(Math.sin(nowSec * 12.5)) * (0.65 + 0.35 * Math.cos(nowSec * 5.3));
    }

    // 2. Step 2.5D Spring Physics ONLY if any legacy .nihao-char exists in active view
    var activeView = document.querySelector(".view.active");
    var chars = activeView ? activeView.querySelectorAll(".nihao-char") : [];
    var tonePose = chars.length ? evalToneChoreo(now) : null;
    for (var i = 0; i < chars.length; i++) {
      var el = chars[i];
      var rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;

      var st = getCharState(el, now);
      if (!st) continue;

      var isHurt = el.classList.contains("mood-hurt") || el.classList.contains("is-react-hurt");
      var isKo = el.classList.contains("mood-ko");
      var isCheer = el.classList.contains("mood-cheer") || el.classList.contains("is-react-cheer");
      var isTaunt = el.classList.contains("mood-taunt");
      var isPatting = now < st.patUntil;

      // Trigger crisp physical recoil impulse on first frame of Combat Hurt!
      if (isHurt && !st.wasHurt) {
        st.bounceY.v -= 70;
        st.squash.v -= 2.2;
        st.headRot.v += 165;
        st.hairLag.v -= 140;
        st.propLag.v += 180;
        meshState.hitImpulse = 1.0;
      }
      st.wasHurt = isHurt;

      // Idle micro-saccade glances when user isn't touching
      if (now >= st.nextGlanceAt) {
        st.nextGlanceAt = now + 2000 + Math.random() * 2800;
        var r = Math.random();
        st.glanceX = r < 0.45 ? 0 : (Math.random() * 2 - 1) * 0.72;
        st.glanceY = r < 0.55 ? 0 : (Math.random() * 2 - 1) * 0.48;
      }

      // Compute Look-At target (pointer tracking vs idle glance)
      var targetLookX = st.glanceX;
      var targetLookY = st.glanceY;
      if (now < globalPointer.activeUntil) {
        var cx = rect.left + rect.width * 0.5;
        var cy = rect.top + rect.height * 0.44;
        var dx = globalPointer.x - cx;
        var dy = globalPointer.y - cy;
        var dist = Math.hypot(dx, dy) || 1;
        var mag = Math.min(1, dist / 210);
        targetLookX = (dx / dist) * mag;
        targetLookY = (dy / dist) * mag;
      }

      st.lookX.t = isKo ? 0 : targetLookX;
      st.lookY.t = isKo ? 0.35 : targetLookY;
      var lx = stepSpring(st.lookX, dt);
      var ly = stepSpring(st.lookY, dt);

      // Compute 2.5D Head Spring targets (idle breathing + look parallax + tone choreography + headpat!)
      var breatheWave = Math.sin(nowSec * 1.9 + st.phase);
      var headTargetX = lx * 4.2;
      var headTargetY = breatheWave * -2.2 + ly * 2.6;
      var headTargetRot = lx * 5.2 + Math.sin(nowSec * 1.25 + st.phase) * 1.9;

      if (isPatting) {
        headTargetY += 3.2;
        headTargetRot += Math.sin(nowSec * 9.5) * 4.2;
      } else if (tonePose && el.getAttribute("data-char-ctx") === "tones") {
        headTargetY += tonePose.y;
        headTargetRot += tonePose.rot;
      } else if (isCheer) {
        headTargetY += Math.sin(nowSec * 8.2) * -4.2;
        headTargetRot += Math.sin(nowSec * 4.1) * 4.6;
      } else if (isTaunt) {
        headTargetRot += 5.0 + Math.sin(nowSec * 3.4) * 2.2;
      } else if (isKo) {
        headTargetY += 6.0;
        headTargetRot = -8.0 + Math.sin(nowSec * 2.4) * 5.5;
      }

      st.headX.t = headTargetX;
      st.headY.t = headTargetY;
      st.headRot.t = headTargetRot;
      var hx = stepSpring(st.headX, dt);
      var hy = stepSpring(st.headY, dt);
      var hr = stepSpring(st.headRot, dt);

      // Secondary Live2D Physics: Hair ribbons & Props lag behind head motion with inertia!
      var headVelX = (hx - st.lastHeadX) / dt;
      st.lastHeadX = hx;
      st.hairLag.t = Math.max(-14, Math.min(14, -hr * 0.72 - headVelX * 0.08 + Math.sin(nowSec * 1.65 + st.phase - 0.8) * 3.8));
      st.propLag.t = Math.max(-18, Math.min(18, -hr * 0.9 + Math.sin(nowSec * 2.1 + st.phase - 0.5) * 5.8 + (tonePose && el.getAttribute("data-char-ctx") === "tones" ? tonePose.prop : 0)));
      var hairLag = stepSpring(st.hairLag, dt);
      var propLag = stepSpring(st.propLag, dt);

      // Actor Bounce + Squash-Stretch Spring
      st.bounceY.t = isKo ? 8 : (isCheer ? Math.abs(Math.sin(nowSec * 4.4)) * -10 : breatheWave * -3.0);
      st.squash.t = isPatting ? 0.055 : 0;
      var actY = stepSpring(st.bounceY, dt);
      var sq = stepSpring(st.squash, dt);
      var actSx = 1 + sq;
      var actSy = 1 - sq * 0.85;

      // Natural Randomized Blinking (+ cute double-blink!)
      var blinkSy = 1;
      if (now >= st.nextBlinkAt) {
        st.blinkPhase += dt * 13.5; // ~148ms natural blink cycle
        if (st.blinkPhase >= Math.PI) {
          st.blinkPhase = 0;
          if (!st.doubleBlinkQueued && Math.random() < 0.24) {
            st.doubleBlinkQueued = true;
            st.nextBlinkAt = now + 115;
          } else {
            st.doubleBlinkQueued = false;
            st.nextBlinkAt = now + 2200 + Math.random() * 3100;
          }
        } else {
          blinkSy = Math.max(0.06, 1 - Math.sin(st.blinkPhase) * 0.94);
        }
      }

      // Real-Time Audio Syllable Lip-Sync Spring
      var talkingNow = (isAudioOn || el.classList.contains("is-talking")) && !isKo && !isHurt;
      st.mouth.t = talkingNow ? Math.min(1.25, Math.max(0.18, audioLevel * 1.35)) : 0;
      var mOpen = stepSpring(st.mouth, dt);
      var mWide = 0.82 + Math.min(0.32, mOpen * 0.24);

      // Push single batched GPU transform custom properties!
      el.style.setProperty("--px", (lx * 3.4).toFixed(2) + "px");
      el.style.setProperty("--py", (ly * 2.3).toFixed(2) + "px");
      el.style.setProperty("--hx", hx.toFixed(2) + "px");
      el.style.setProperty("--hy", hy.toFixed(2) + "px");
      el.style.setProperty("--hr", hr.toFixed(2) + "deg");
      el.style.setProperty("--bg-x", (-hx * 0.55).toFixed(2) + "px");
      el.style.setProperty("--bg-y", (-hy * 0.35).toFixed(2) + "px");
      el.style.setProperty("--face-x", (hx * 0.82).toFixed(2) + "px");
      el.style.setProperty("--face-y", (hy * 0.55).toFixed(2) + "px");
      el.style.setProperty("--bang-x", (hx * 1.08).toFixed(2) + "px");
      el.style.setProperty("--bang-y", (hy * 0.72).toFixed(2) + "px");
      el.style.setProperty("--hair-lag", hairLag.toFixed(2) + "deg");
      el.style.setProperty("--prop-lag", propLag.toFixed(2) + "deg");
      el.style.setProperty("--act-y", actY.toFixed(2) + "px");
      el.style.setProperty("--act-sx", actSx.toFixed(3));
      el.style.setProperty("--act-sy", actSy.toFixed(3));
      el.style.setProperty("--blink-sy", blinkSy.toFixed(3));
      el.style.setProperty("--mouth-open", Math.max(0.16, mOpen).toFixed(3));
      el.style.setProperty("--mouth-wide", mWide.toFixed(3));
    }

    // 4. Render Live2D WebGL Mesh Stage (1 persistent pooled context, 0 leaks)
    var renderedMesh = renderMeshFrame(nowSec, dt, audioLevel);

    // Sleep completely (0% CPU/GPU) when neither WebGL mesh nor SVG character is mounted!
    if (renderedMesh || chars.length > 0) {
      rafId = requestAnimationFrame(tickAnimation);
    } else {
      lastFrameMs = 0;
    }
  }

  function ensureAnimLoop() {
    if (rafId !== null || typeof requestAnimationFrame !== "function" || document.hidden || prefersReducedMotion()) return;
    if (!hasActiveAnimTarget()) return;
    rafId = requestAnimationFrame(tickAnimation);
  }

  // ---------- 5. Interactive Speech Bubbles, Poke & Drag-to-Headpat ----------
  function showBubble(el, phrase) {
    if (!el || !phrase) return;
    var b = el.querySelector(".char-bubble");
    if (!b) return;
    b.innerHTML =
      '<strong class="hanzi">' + esc(phrase.zh) + '</strong>' +
      (phrase.py ? '<span class="cb-py">' + esc(phrase.py) + '</span>' : '') +
      (phrase.en ? '<span class="cb-en">' + esc(phrase.en) + '</span>' : '');
    b.classList.remove("is-open");
    void b.offsetWidth;
    b.classList.add("is-open");
    clearTimeout(el._bubbleTimer);
    el._bubbleTimer = setTimeout(function () {
      b.classList.remove("is-open");
    }, 2200);
  }

  function triggerReaction(el, reaction, phrase, api) {
    if (!el) return;
    var r = reaction || "poke";
    el.classList.remove("is-poked", "is-headpat", "is-react-wink", "is-react-cheer", "is-react-hurt", "is-react-taunt");
    void el.offsetWidth;

    if (r === "headpat") {
      el.classList.add("is-headpat");
      var st = getCharState(el, typeof performance !== "undefined" ? performance.now() : Date.now());
      if (st) st.patUntil = (typeof performance !== "undefined" ? performance.now() : Date.now()) + 1650;
      impulseChar(el, { squashV: 1.4, bounceV: 22, hairV: 60 });
      meshState.patGlow = 1.0;
      meshState.poke.v += 4.2;
      meshState.hairLag.v += 10;
    } else {
      el.classList.add("is-poked");
      if (r === "wink") el.classList.add("is-react-wink");
      else if (r === "cheer") el.classList.add("is-react-cheer");
      else if (r === "hurt") el.classList.add("is-react-hurt");
      else if (r === "taunt") el.classList.add("is-react-taunt");
      impulseChar(el, {
        bounceV: r === "hurt" ? -40 : -185,
        squashV: r === "hurt" ? -1.8 : 1.75,
        headRotV: r === "wink" ? 75 : -65,
        hairV: 110,
        propV: 135
      });
      if (r === "hurt") {
        meshState.hitImpulse = 1.0;
        meshState.hairLag.v += 16;
      } else {
        meshState.poke.v += 7.8;
        meshState.hairLag.v += (r === "wink" ? 9 : -9);
      }
    }

    clearTimeout(el._reactTimer);
    el._reactTimer = setTimeout(function () {
      el.classList.remove("is-poked", "is-headpat", "is-react-wink", "is-react-cheer", "is-react-hurt", "is-react-taunt");
    }, r === "headpat" ? 1650 : 1350);

    if (phrase) {
      showBubble(el, phrase);
      var useApi = api || globalApi;
      if (useApi && typeof useApi.speak === "function" && phrase.zh) {
        try { useApi.speak(phrase.zh); } catch (_) {}
      }
    }
    var hApi = api || globalApi;
    if (hApi && typeof hApi.haptic === "function") {
      try { hApi.haptic(r === "cheer" || r === "headpat" ? "ok" : "tap"); } catch (_) {}
    }
  }

  function pokeCharacter(el, api) {
    if (!el) return;
    var charId = el.getAttribute("data-char-id") || "guide";
    var ctx = el.getAttribute("data-char-ctx") || "lobby";
    var p = getProfile(charId);
    var pool = (ctx === "combat" && p.combatPhrases && p.combatPhrases.length) ? p.combatPhrases : p.phrases;
    var key = charId + ":" + ctx;
    var idx = phraseIdxByChar[key] || 0;
    var phrase = pool[idx % pool.length];
    phraseIdxByChar[key] = (idx + 1) % pool.length;
    var reactMode = (idx % 2 === 0) ? "wink" : "cheer";
    triggerReaction(el, reactMode, phrase, api || globalApi);
  }

  function headpatCharacter(el, api) {
    if (!el) return;
    var charId = el.getAttribute("data-char-id") || "guide";
    var p = getProfile(charId);
    var pool = (p.patPhrases && p.patPhrases.length) ? p.patPhrases : [{ zh: "高兴", py: "gāoxìng", en: "So happy!" }, { zh: "谢谢", py: "xièxie", en: "Thank you!" }];
    var key = charId + ":pat";
    var idx = phraseIdxByChar[key] || 0;
    var phrase = pool[idx % pool.length];
    phraseIdxByChar[key] = (idx + 1) % pool.length;
    triggerReaction(el, "headpat", phrase, api || globalApi);
  }

  function pulseMoodAll(mood, phrase) {
    if (typeof document === "undefined" || !document.querySelectorAll) return;
    var list = document.querySelectorAll(".nihao-char");
    for (var i = 0; i < list.length; i++) {
      triggerReaction(list[i], mood, phrase || null, null);
    }
  }

  var boundGlobal = false;
  function bindGlobalInteractions(api) {
    globalApi = api || globalApi;
    if (boundGlobal || typeof document === "undefined") return;
    boundGlobal = true;
    syncLiveStage();

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        stopAnimLoop();
      } else {
        refreshMeshRect();
        syncLiveStage();
      }
    });
    window.addEventListener("resize", function () {
      refreshMeshRect();
    }, { passive: true });

    // Drag-to-Headpat tracker
    var patTrack = { el: null, lastX: 0, travel: 0, triggered: false, suppressClickUntil: 0 };

    document.addEventListener("pointerdown", function (e) {
      globalPointer.x = e.clientX;
      globalPointer.y = e.clientY;
      globalPointer.activeUntil = (typeof performance !== "undefined" ? performance.now() : Date.now()) + 2800;

      var target = e.target && e.target.closest ? e.target.closest('[data-char-interactive="1"]') : null;
      if (target) {
        var r = target.getBoundingClientRect();
        // Upper 58% of character is headpat zone
        if (e.clientY <= r.top + r.height * 0.58) {
          patTrack.el = target;
          patTrack.lastX = e.clientX;
          patTrack.travel = 0;
          patTrack.triggered = false;
        }
      }
    }, { passive: true });

    window.addEventListener("pointermove", function (e) {
      if (e.pointerType === "mouse" || e.buttons > 0 || patTrack.el) {
        globalPointer.x = e.clientX;
        globalPointer.y = e.clientY;
        globalPointer.activeUntil = (typeof performance !== "undefined" ? performance.now() : Date.now()) + 2400;
      }
      if (patTrack.el) {
        var dx = Math.abs(e.clientX - patTrack.lastX);
        patTrack.lastX = e.clientX;
        patTrack.travel += dx;
        if (!patTrack.triggered && patTrack.travel >= 34) {
          patTrack.triggered = true;
          patTrack.suppressClickUntil = Date.now() + 420;
          headpatCharacter(patTrack.el, globalApi);
        }
      }
    }, { passive: true });

    window.addEventListener("pointerup", function () {
      patTrack.el = null;
    }, { passive: true });
    window.addEventListener("pointercancel", function () {
      patTrack.el = null;
    }, { passive: true });

    // Capture-phase tap/click handler so parent banners (e.g. coachHero) never hijack character taps!
    document.addEventListener("click", function (e) {
      var target = e.target && e.target.closest ? e.target.closest('[data-char-interactive="1"]') : null;
      if (!target) return;
      e.stopPropagation();
      if (Date.now() < patTrack.suppressClickUntil) return;
      pokeCharacter(target, globalApi);
    }, true);

    document.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var target = e.target && e.target.closest ? e.target.closest('[data-char-interactive="1"]') : null;
      if (!target) return;
      e.preventDefault();
      e.stopPropagation();
      pokeCharacter(target, globalApi);
    }, true);
  }

  function renderLive2DStageOverlay(charId, opts) {
    var o = opts || {};
    var p = getProfile(charId);
    var ctx = o.context || "lobby";
    var cls = "live2d-touch-zone is-ctx-" + esc(ctx) + (o.className ? (" " + esc(o.className)) : "");
    return (
      '<div class="' + cls + '" data-char-interactive="1" data-char-id="' + esc(p.id) + '" data-char-ctx="' + esc(ctx) + '" role="button" tabindex="0" aria-label="Tap or headpat ' + esc(p.name) + ' to hear Mandarin">' +
        '<div class="char-bubble" aria-live="polite"></div>' +
        '<svg class="live2d-fx-svg" viewBox="0 0 180 180" aria-hidden="true">' +
          '<g class="char-fx-sparkles">' +
            '<path d="M36 44 L40 54 L50 58 L40 62 L36 72 L32 62 L22 58 L32 54 Z" fill="' + p.trim + '"/>' +
            '<path d="M144 38 L147 45 L154 48 L147 51 L144 58 L141 51 L134 48 L141 45 Z" fill="' + p.accent + '"/>' +
            '<circle cx="136" cy="94" r="3.5" fill="' + p.trim + '"/>' +
          '</g>' +
          '<g class="char-fx-hearts">' +
            '<path class="pat-heart-1" d="M54 58 C54 51 45 49 45 56 C45 62 54 68 54 68 C54 68 63 62 63 56 C63 49 54 51 54 58 Z" fill="#fb7185"/>' +
            '<path class="pat-heart-2" d="M128 50 C128 44 120 42 120 48 C120 54 128 59 128 59 C128 59 136 54 136 48 C136 42 128 44 128 50 Z" fill="#f472b6"/>' +
            '<path class="pat-heart-3" d="M92 34 C92 29 86 28 86 33 C86 37 92 41 92 41 C92 41 98 37 98 33 C98 28 92 29 92 34 Z" fill="' + p.trim + '"/>' +
          '</g>' +
        '</svg>' +
      '</div>'
    );
  }

  window.NIHAO_CHARS = {
    PROFILES: CHAR_PROFILES,
    getProfile: getProfile,
    getLevelHeroId: getLevelHeroId,
    render: renderCharacter,
    renderLive2DZone: renderLive2DStageOverlay,
    poke: pokeCharacter,
    headpat: headpatCharacter,
    performTone: performTone,
    triggerReaction: triggerReaction,
    showBubble: showBubble,
    pulseMoodAll: pulseMoodAll,
    syncLiveStage: syncLiveStage,
    getMeshStatus: function () {
      return { ready: !!meshState.ready, src: meshState.loadedSrc, mood: meshState.mood, heavy: !!meshState.heavy };
    },
    bindGlobalInteractions: bindGlobalInteractions
  };
})();
