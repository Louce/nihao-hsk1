(function () {
  "use strict";

  // Duolingo-inspired Interactive Articulated SVG Character Engine (100% offline, 60fps GPU)
  // Every character has rigged SVG groups: shadow, aura, back-hair, breathing body, articulated arms/props,
  // tilting head, auto-blinking eyes with live pointer pupil-tracking, multi-state expressions, and audio lip-sync.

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
      ]
    }
  };

  var idSeq = 0;
  var phraseIdxByChar = Object.create(null);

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
    // long_bun & imperial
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
          // Cute miniature kitsune mask tucked on hair side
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
    // Calligraphy brush (guide & manager)
    return (
      '<g class="char-prop char-prop-brush">' +
        '<line x1="146" y1="176" x2="184" y2="132" stroke="#d97706" stroke-width="5.5" stroke-linecap="round"/>' +
        '<path d="M182 134 C187 123 196 118 200 120 C198 128 193 136 186 138 Z" fill="#111827"/>' +
        '<path d="M192 123 C196 120 199 120 200 121 C198 125 196 127 193 128 Z" fill="' + p.accent + '"/>' +
      '</g>'
    );
  }

  /**
   * Renders a full articulated interactive SVG character.
   * @param {string} charId - Key in CHAR_PROFILES (or "crane", "serpent", "emperor_seal", "tone_mimic", ..., "guide")
   * @param {Object} [opts] - { mood, size, interactive, context, className, label }
   */
  function renderCharacter(charId, opts) {
    var o = opts || {};
    var p = getProfile(charId);
    var mood = o.mood || "idle";
    var size = o.size || "md"; // "xs" | "sm" | "md" | "lg"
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
          '<linearGradient id="' + uid + '_robe" x1="0%" y1="0%" x2="100%" y2="100%">' +
            '<stop offset="0%" stop-color="' + p.outfit + '"/>' +
            '<stop offset="100%" stop-color="' + p.outfit2 + '"/>' +
          '</linearGradient>' +
          '<linearGradient id="' + uid + '_eye" x1="0%" y1="0%" x2="0%" y2="100%">' +
            '<stop offset="0%" stop-color="' + p.eyeDark + '"/>' +
            '<stop offset="62%" stop-color="' + p.eye + '"/>' +
            '<stop offset="100%" stop-color="' + p.accent + '"/>' +
          '</linearGradient>' +
        '</defs>' +

        // Soft ambient glow + grounding shadow
        '<circle class="char-aura" cx="110" cy="116" r="82" fill="url(#' + uid + '_aura)"/>' +
        '<ellipse class="char-shadow" cx="110" cy="204" rx="52" ry="9" fill="rgba(0,0,0,0.28)"/>' +

        // Master bounce / squash-stretch actor wrapper
        '<g class="char-actor">' +
          renderBackHair(p) +

          // Articulated Body + Hanfu Collar + Sleeves
          '<g class="char-body">' +
            // Left sleeve / waving arm
            '<g class="char-arm-l">' +
              '<path d="M74 146 C50 156 44 176 58 188 C68 192 78 184 82 172 Z" fill="url(#' + uid + '_robe)" stroke="' + p.trim + '" stroke-width="1.6"/>' +
              '<circle cx="57" cy="183" r="8.5" fill="' + p.skin + '"/>' +
            '</g>' +
            // Right sleeve holding prop
            '<g class="char-arm-r">' +
              '<path d="M146 146 C168 154 176 172 162 186 C152 190 142 182 138 170 Z" fill="url(#' + uid + '_robe)" stroke="' + p.trim + '" stroke-width="1.6"/>' +
              '<circle cx="161" cy="174" r="8.5" fill="' + p.skin + '"/>' +
              renderProp(p) +
            '</g>' +
            // Hanfu torso
            '<path d="M72 144 C78 134 94 132 110 132 C126 132 142 134 148 144 L158 198 C134 205 86 205 62 198 Z" fill="url(#' + uid + '_robe)"/>' +
            // Crossed traditional Hanfu Y-collar + jade sash
            '<path d="M88 134 L112 166 L132 134" fill="none" stroke="#fff8ee" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>' +
            '<path d="M88 134 L112 166 L132 134" fill="none" stroke="' + p.trim + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
            '<path d="M72 175 Q110 183 148 175 L150 185 Q110 193 70 185 Z" fill="' + p.trim + '" opacity="0.92"/>' +
            '<circle cx="110" cy="182" r="5.5" fill="' + p.accent + '" stroke="#fffbeb" stroke-width="1.5"/>' +
            // Neck + chin shadow
            '<rect x="100" y="124" width="20" height="16" rx="8" fill="' + p.skin + '"/>' +
            '<path d="M100 128 Q110 136 120 128 L120 133 Q110 139 100 133 Z" fill="' + p.skinShade + '"/>' +
          '</g>' +

          // Articulated Head Rig
          '<g class="char-head">' +
            renderHeadpiece(p) +

            // Ears
            '<circle cx="67" cy="102" r="8" fill="' + p.skin + '"/>' +
            '<circle cx="153" cy="102" r="8" fill="' + p.skin + '"/>' +

            // Smooth anime-vector face silhouette
            '<path d="M70 88 C70 58 88 46 110 46 C132 46 150 58 150 88 C150 116 134 134 110 136 C86 134 70 116 70 88 Z" fill="' + p.skin + '"/>' +

            // Rosy animated cheeks
            '<ellipse class="char-blush" cx="81" cy="111" rx="9" ry="5" fill="' + p.blush + '" opacity="0.42"/>' +
            '<ellipse class="char-blush" cx="139" cy="111" rx="9" ry="5" fill="' + p.blush + '" opacity="0.42"/>' +

            // Delicate nose dot
            '<path d="M109 106 Q110 109 112 108" fill="none" stroke="' + p.skinShade + '" stroke-width="1.8" stroke-linecap="round"/>' +

            // Multi-State Expressive Eyes
            '<g class="char-eyes-wrap">' +
              // 1. Normal auto-blinking eyes with live pointer-tracked pupils!
              '<g class="eyes-state eyes-normal">' +
                '<g class="char-eye-l">' +
                  '<ellipse cx="91" cy="100" rx="10.5" ry="11.5" fill="#ffffff"/>' +
                  '<g class="char-pupil">' +
                    '<ellipse cx="91" cy="101" rx="7.6" ry="9" fill="url(#' + uid + '_eye)"/>' +
                    '<circle cx="91" cy="102" r="3.8" fill="#0b1020"/>' +
                    '<circle cx="88" cy="96" r="2.7" fill="#ffffff"/>' +
                    '<circle cx="94.5" cy="104.5" r="1.4" fill="#ffffff" opacity="0.9"/>' +
                  '</g>' +
                  '<path d="M79 94 Q91 84 103 94" fill="none" stroke="' + p.hair + '" stroke-width="3.2" stroke-linecap="round"/>' +
                '</g>' +
                '<g class="char-eye-r">' +
                  '<ellipse cx="129" cy="100" rx="10.5" ry="11.5" fill="#ffffff"/>' +
                  '<g class="char-pupil">' +
                    '<ellipse cx="129" cy="101" rx="7.6" ry="9" fill="url(#' + uid + '_eye)"/>' +
                    '<circle cx="129" cy="102" r="3.8" fill="#0b1020"/>' +
                    '<circle cx="126" cy="96" r="2.7" fill="#ffffff"/>' +
                    '<circle cx="132.5" cy="104.5" r="1.4" fill="#ffffff" opacity="0.9"/>' +
                  '</g>' +
                  '<path d="M117 94 Q129 84 141 94" fill="none" stroke="' + p.hair + '" stroke-width="3.2" stroke-linecap="round"/>' +
                '</g>' +
              '</g>' +

              // 2. Joyful ^ ^ eyes (cheer / victory)
              '<g class="eyes-state eyes-happy">' +
                '<path d="M81 103 Q91 90 101 103" fill="none" stroke="' + p.hair + '" stroke-width="3.8" stroke-linecap="round"/>' +
                '<path d="M119 103 Q129 90 139 103" fill="none" stroke="' + p.hair + '" stroke-width="3.8" stroke-linecap="round"/>' +
              '</g>' +

              // 3. Playful Wink (poke!)
              '<g class="eyes-state eyes-wink">' +
                '<ellipse cx="91" cy="100" rx="10.2" ry="11" fill="#ffffff"/>' +
                '<ellipse cx="91" cy="101" rx="7.4" ry="8.8" fill="url(#' + uid + '_eye)"/>' +
                '<circle cx="91" cy="102" r="3.6" fill="#0b1020"/>' +
                '<circle cx="88" cy="96" r="2.6" fill="#ffffff"/>' +
                '<path d="M79 94 Q91 84 103 94" fill="none" stroke="' + p.hair + '" stroke-width="3.2" stroke-linecap="round"/>' +
                '<path d="M119 102 Q129 91 139 102" fill="none" stroke="' + p.hair + '" stroke-width="3.6" stroke-linecap="round"/>' +
              '</g>' +

              // 4. Shocked > < flinch eyes (hurt / hit!)
              '<g class="eyes-state eyes-hurt">' +
                '<path d="M82 94 L98 100 L82 106" fill="none" stroke="' + p.hair + '" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>' +
                '<path d="M138 94 L122 100 L138 106" fill="none" stroke="' + p.hair + '" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>' +
              '</g>' +

              // 5. Playful half-lidded smirk (taunt on player miss)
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

              // 6. Dizzy spinning @ @ eyes (KO!)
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

            // Expressive Eyebrows
            '<g class="char-brows">' +
              '<path class="char-brow-l" d="M81 82 Q91 77 101 81" fill="none" stroke="' + p.hair + '" stroke-width="2.6" stroke-linecap="round"/>' +
              '<path class="char-brow-r" d="M119 81 Q129 77 139 82" fill="none" stroke="' + p.hair + '" stroke-width="2.6" stroke-linecap="round"/>' +
            '</g>' +

            // Multi-State Mouth + Live Audio Lip-Sync!
            '<g class="char-mouth-wrap">' +
              '<path class="mouth-state mouth-idle" d="M102 118 Q110 125 118 118" fill="none" stroke="#b95664" stroke-width="2.6" stroke-linecap="round"/>' +
              '<g class="mouth-state mouth-talk">' +
                '<ellipse class="char-lipsync" cx="110" cy="120" rx="7.5" ry="6.2" fill="#9f2d43"/>' +
                '<ellipse cx="110" cy="123" rx="4.5" ry="2.4" fill="#fb7185"/>' +
              '</g>' +
              '<g class="mouth-state mouth-cheer">' +
                '<path d="M99 116 Q110 131 121 116 Z" fill="#9f2d43"/>' +
                '<path d="M104 122 Q110 126 116 122" fill="none" stroke="#fb7185" stroke-width="2.4" stroke-linecap="round"/>' +
              '</g>' +
              '<ellipse class="mouth-state mouth-hurt" cx="110" cy="121" rx="6" ry="7.2" fill="#9f2d43" stroke="#7f1d1d" stroke-width="1.4"/>' +
              '<path class="mouth-state mouth-smirk" d="M101 119 Q106 124 110 119 Q114 124 119 118" fill="none" stroke="#a64354" stroke-width="2.6" stroke-linecap="round"/>' +
            '</g>' +

            // Front Hair Bangs (Sleek Curved Anime-Vector Sweep) + Side Locks + Glossy Hair Highlight
            '<g class="char-hair-front">' +
              '<path d="M63 94 C62 54 83 39 110 39 C137 39 158 54 157 94 C153 74 145 64 136 63 C134 73 129 80 124 83 C124 72 120 65 114 62 C110 74 104 82 97 84 C97 73 94 65 89 62 C82 65 71 74 63 94 Z" fill="' + p.hair + '"/>' +
              '<path class="char-sidelock-l" d="M68 82 C61 106 63 130 73 144 C76 125 76 104 75 84 Z" fill="' + p.hair + '"/>' +
              '<path class="char-sidelock-r" d="M152 82 C159 106 157 130 147 144 C144 125 144 104 145 84 Z" fill="' + p.hair + '"/>' +
              '<path d="M82 56 Q110 47 138 56" fill="none" stroke="' + p.hairHi + '" stroke-width="4.2" stroke-linecap="round" opacity="0.68"/>' +
              '<path d="M90 61 Q110 55 130 61" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity="0.22"/>' +
            '</g>' +
          '</g>' +

          // Reactive Emotion FX (only visible during states!)
          '<g class="char-fx-notes" aria-hidden="true">' +
            '<text x="166" y="64" fill="' + p.accent + '" font-size="18" font-weight="900">♪</text>' +
            '<text x="182" y="46" fill="' + p.trim + '" font-size="14" font-weight="900">♫</text>' +
          '</g>' +
          '<g class="char-fx-sparkles" aria-hidden="true">' +
            '<path d="M44 52 L48 62 L58 66 L48 70 L44 80 L40 70 L30 66 L40 62 Z" fill="' + p.trim + '"/>' +
            '<path d="M178 46 L181 53 L188 56 L181 59 L178 66 L175 59 L168 56 L175 53 Z" fill="' + p.accent + '"/>' +
            '<circle cx="52" cy="110" r="3.5" fill="' + p.accent + '"/>' +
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
    var roleAttr = interactive ? ' role="button" tabindex="0" aria-label="Tap ' + esc(p.name) + ' to hear Mandarin"' : ' aria-hidden="true"';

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
    }, 2100);
  }

  function triggerReaction(el, reaction, phrase, api) {
    if (!el) return;
    var r = reaction || "poke";
    el.classList.remove("is-poked", "is-react-wink", "is-react-cheer", "is-react-hurt", "is-react-taunt");
    void el.offsetWidth;
    el.classList.add("is-poked");
    if (r === "wink") el.classList.add("is-react-wink");
    else if (r === "cheer") el.classList.add("is-react-cheer");
    else if (r === "hurt") el.classList.add("is-react-hurt");
    else if (r === "taunt") el.classList.add("is-react-taunt");

    clearTimeout(el._reactTimer);
    el._reactTimer = setTimeout(function () {
      el.classList.remove("is-poked", "is-react-wink", "is-react-cheer", "is-react-hurt", "is-react-taunt");
    }, 1350);

    if (phrase) {
      showBubble(el, phrase);
      if (api && typeof api.speak === "function" && phrase.zh) {
        try { api.speak(phrase.zh); } catch (_) {}
      }
    }
    if (api && typeof api.haptic === "function") {
      try { api.haptic(r === "cheer" ? "ok" : "tap"); } catch (_) {}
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
    triggerReaction(el, reactMode, phrase, api);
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
    if (boundGlobal || typeof document === "undefined") return;
    boundGlobal = true;

    // 1. Tap / Click any interactive SVG character (capture phase so parent cards like coachHero never hijack!)
    document.addEventListener("click", function (e) {
      var target = e.target && e.target.closest ? e.target.closest('[data-char-interactive="1"]') : null;
      if (!target) return;
      e.stopPropagation();
      pokeCharacter(target, api);
    }, true);

    document.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var target = e.target && e.target.closest ? e.target.closest('[data-char-interactive="1"]') : null;
      if (!target) return;
      e.preventDefault();
      e.stopPropagation();
      pokeCharacter(target, api);
    }, true);

    // 2. Live Eye-Tracking & Subtle Head Lean toward pointer taps / touches (rAF-throttled, zero layout thrash)
    var pendingPt = null;
    var rafId = 0;
    function applyLookAt() {
      rafId = 0;
      if (!pendingPt) return;
      var pt = pendingPt;
      pendingPt = null;
      var chars = document.querySelectorAll(".nihao-char");
      for (var i = 0; i < chars.length; i++) {
        var el = chars[i];
        var rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        var cx = rect.left + rect.width * 0.5;
        var cy = rect.top + rect.height * 0.44;
        var dx = pt.x - cx;
        var dy = pt.y - cy;
        var dist = Math.hypot(dx, dy) || 1;
        var mag = Math.min(1, dist / 220);
        var px = ((dx / dist) * 3.1 * mag).toFixed(2);
        var py = ((dy / dist) * 2.2 * mag).toFixed(2);
        var tilt = ((dx / dist) * 3.4 * mag).toFixed(2);
        el.style.setProperty("--px", px + "px");
        el.style.setProperty("--py", py + "px");
        el.style.setProperty("--head-tilt", tilt + "deg");
      }
    }

    function onPointer(e) {
      pendingPt = { x: e.clientX, y: e.clientY };
      if (!rafId && typeof requestAnimationFrame === "function") {
        rafId = requestAnimationFrame(applyLookAt);
      }
    }
    window.addEventListener("pointerdown", onPointer, { passive: true });
    window.addEventListener("pointermove", function (e) {
      if (e.pointerType === "mouse" || e.buttons > 0) onPointer(e);
    }, { passive: true });
  }

  window.NIHAO_CHARS = {
    PROFILES: CHAR_PROFILES,
    getProfile: getProfile,
    getLevelHeroId: getLevelHeroId,
    render: renderCharacter,
    poke: pokeCharacter,
    triggerReaction: triggerReaction,
    showBubble: showBubble,
    pulseMoodAll: pulseMoodAll,
    bindGlobalInteractions: bindGlobalInteractions
  };
})();
