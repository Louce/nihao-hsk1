(function () {
  "use strict";

  var SYLLABLE_SETS = {
    ma: {
      label: "ma",
      tones: [
        { tone: 1, hanzi: "妈", pinyin: "mā", meaning: "mother", hint: "55 · High flat" },
        { tone: 2, hanzi: "麻", pinyin: "má", meaning: "hemp / numb", hint: "35 · Rising up" },
        { tone: 3, hanzi: "马", pinyin: "mǎ", meaning: "horse", hint: "214 · Dip & rise" },
        { tone: 4, hanzi: "骂", pinyin: "mà", meaning: "scold", hint: "51 · Sharp drop" },
        { tone: 0, hanzi: "好吗", pinyin: "hǎo·ma", meaning: "okay? (neutral ma)", hint: "Light & short", speakText: "好吗？" }
      ]
    },
    shi: {
      label: "shi",
      tones: [
        { tone: 1, hanzi: "师", pinyin: "shī", meaning: "teacher / master", hint: "55 · High flat" },
        { tone: 2, hanzi: "十", pinyin: "shí", meaning: "ten", hint: "35 · Rising up" },
        { tone: 3, hanzi: "史", pinyin: "shǐ", meaning: "history", hint: "214 · Dip & rise" },
        { tone: 4, hanzi: "是", pinyin: "shì", meaning: "to be / yes", hint: "51 · Sharp drop" },
        { tone: 0, hanzi: "认识", pinyin: "rèn·shi", meaning: "know (neutral shi)", hint: "Light & short", speakText: "认识" }
      ]
    },
    ba: {
      label: "ba",
      tones: [
        { tone: 1, hanzi: "八", pinyin: "bā", meaning: "eight", hint: "55 · High flat" },
        { tone: 2, hanzi: "拔", pinyin: "bá", meaning: "pull out", hint: "35 · Rising up" },
        { tone: 3, hanzi: "把", pinyin: "bǎ", meaning: "hold / grasp", hint: "214 · Dip & rise" },
        { tone: 4, hanzi: "爸", pinyin: "bà", meaning: "dad / father", hint: "51 · Sharp drop" },
        { tone: 0, hanzi: "好吧", pinyin: "hǎo·ba", meaning: "okay then (neutral ba)", hint: "Light & short", speakText: "好吧。" }
      ]
    }
  };

  var MINIMAL_PAIR_GROUPS = [
    {
      id: "zh-z-j",
      title: "zh / z / j",
      subtitle: "Retroflex · Dental · Palatal",
      cue: "zh: curl tongue back · z: tip at teeth · j: flat blade, slight smile",
      items: [
        { sound: "zh", hanzi: "知道", pinyin: "zhīdao", meaning: "to know" },
        { sound: "z", hanzi: "自己", pinyin: "zìjǐ", meaning: "oneself" },
        { sound: "j", hanzi: "记得", pinyin: "jìde", meaning: "to remember" }
      ]
    },
    {
      id: "ch-c-q",
      title: "ch / c / q",
      subtitle: "Aspirated Contrasts",
      cue: "Strong puff of air — ch: curled back · c: behind teeth · q: flat & bright",
      items: [
        { sound: "ch", hanzi: "吃", pinyin: "chī", meaning: "to eat" },
        { sound: "c", hanzi: "次", pinyin: "cì", meaning: "time (occurrence)" },
        { sound: "q", hanzi: "七", pinyin: "qī", meaning: "seven" }
      ]
    },
    {
      id: "sh-s-x",
      title: "sh / s / x",
      subtitle: "Fricative Contrasts",
      cue: "Smooth airflow — sh: curled back · s: crisp teeth hiss · x: wide smile",
      items: [
        { sound: "sh", hanzi: "十", pinyin: "shí", meaning: "ten" },
        { sound: "s", hanzi: "四", pinyin: "sì", meaning: "four" },
        { sound: "x", hanzi: "西", pinyin: "xī", meaning: "west" }
      ]
    },
    {
      id: "u-v",
      title: "u / ü",
      subtitle: "Rounded Lip Contrast",
      cue: "u: back 'oo' · ü: say 'ee' with tight rounded lips (j/q/x + u = ü)",
      items: [
        { sound: "u", hanzi: "路", pinyin: "lù", meaning: "road, path" },
        { sound: "ü", hanzi: "绿", pinyin: "lǜ", meaning: "green" },
        { sound: "q + ü", hanzi: "去", pinyin: "qù", meaning: "to go" }
      ]
    }
  ];

  var TONE_PAIRS = [
    // 1st + X (all 5 combinations: 1+1, 1+2, 1+3, 1+4, 1+0)
    { t1: 1, t2: 1, hanzi: "飞机", pinyin: "fēijī", meaning: "airplane" },
    { t1: 1, t2: 1, hanzi: "今天", pinyin: "jīntiān", meaning: "today" },
    { t1: 1, t2: 1, hanzi: "医生", pinyin: "yīshēng", meaning: "doctor" },
    { t1: 1, t2: 1, hanzi: "星期", pinyin: "xīngqī", meaning: "week" },
    { t1: 1, t2: 1, hanzi: "分钟", pinyin: "fēnzhōng", meaning: "minute" },
    { t1: 1, t2: 2, hanzi: "中国", pinyin: "Zhōngguó", meaning: "China" },
    { t1: 1, t2: 3, hanzi: "中午", pinyin: "zhōngwǔ", meaning: "noon" },
    { t1: 1, t2: 3, hanzi: "喝水", pinyin: "hē shuǐ", meaning: "drink water" },
    { t1: 1, t2: 4, hanzi: "高兴", pinyin: "gāoxìng", meaning: "happy" },
    { t1: 1, t2: 4, hanzi: "天气", pinyin: "tiānqì", meaning: "weather" },
    { t1: 1, t2: 4, hanzi: "商店", pinyin: "shāngdiàn", meaning: "store, shop" },
    { t1: 1, t2: 4, hanzi: "医院", pinyin: "yīyuàn", meaning: "hospital" },
    { t1: 1, t2: 4, hanzi: "说话", pinyin: "shuōhuà", meaning: "speak, talk" },
    { t1: 1, t2: 4, hanzi: "工作", pinyin: "gōngzuò", meaning: "work" },
    { t1: 1, t2: 0, hanzi: "妈妈", pinyin: "māma", meaning: "mom, mother" },
    { t1: 1, t2: 0, hanzi: "先生", pinyin: "xiānsheng", meaning: "Mr., sir" },
    { t1: 1, t2: 0, hanzi: "多少", pinyin: "duōshao", meaning: "how many / much" },
    { t1: 1, t2: 0, hanzi: "桌子", pinyin: "zhuōzi", meaning: "table, desk" },
    { t1: 1, t2: 0, hanzi: "杯子", pinyin: "bēizi", meaning: "cup, glass" },
    { t1: 1, t2: 0, hanzi: "衣服", pinyin: "yīfu", meaning: "clothes" },
    { t1: 1, t2: 0, hanzi: "东西", pinyin: "dōngxi", meaning: "thing, stuff" },

    // 2nd + X (all 5 combinations: 2+1, 2+2, 2+3, 2+4, 2+0)
    { t1: 2, t2: 1, hanzi: "明天", pinyin: "míngtiān", meaning: "tomorrow" },
    { t1: 2, t2: 1, hanzi: "昨天", pinyin: "zuótiān", meaning: "yesterday" },
    { t1: 2, t2: 2, hanzi: "学习", pinyin: "xuéxí", meaning: "study, learn" },
    { t1: 2, t2: 2, hanzi: "同学", pinyin: "tóngxué", meaning: "classmate" },
    { t1: 2, t2: 3, hanzi: "苹果", pinyin: "píngguǒ", meaning: "apple" },
    { t1: 2, t2: 3, hanzi: "没有", pinyin: "méiyǒu", meaning: "do not have" },
    { t1: 2, t2: 4, hanzi: "学校", pinyin: "xuéxiào", meaning: "school" },
    { t1: 2, t2: 4, hanzi: "前面", pinyin: "qiánmiàn", meaning: "front, ahead" },
    { t1: 2, t2: 0, hanzi: "朋友", pinyin: "péngyou", meaning: "friend" },
    { t1: 2, t2: 0, hanzi: "学生", pinyin: "xuésheng", meaning: "student" },
    { t1: 2, t2: 0, hanzi: "名字", pinyin: "míngzi", meaning: "name" },
    { t1: 2, t2: 0, hanzi: "什么", pinyin: "shénme", meaning: "what" },
    { t1: 2, t2: 0, hanzi: "儿子", pinyin: "érzi", meaning: "son" },
    { t1: 2, t2: 0, hanzi: "时候", pinyin: "shíhou", meaning: "time, moment" },

    // 3rd + X (all 5 combinations: 3+1, 3+2, 3+3 sandhi, 3+4, 3+0)
    { t1: 3, t2: 1, hanzi: "老师", pinyin: "lǎoshī", meaning: "teacher" },
    { t1: 3, t2: 1, hanzi: "北京", pinyin: "Běijīng", meaning: "Beijing" },
    { t1: 3, t2: 2, hanzi: "女儿", pinyin: "nǚ'ér", meaning: "daughter" },
    { t1: 3, t2: 3, hanzi: "你好", pinyin: "nǐ hǎo", meaning: "hello (spoken 2+3)" },
    { t1: 3, t2: 3, hanzi: "水果", pinyin: "shuǐguǒ", meaning: "fruit (spoken 2+3)" },
    { t1: 3, t2: 3, hanzi: "小姐", pinyin: "xiǎojiě", meaning: "Miss (spoken 2+3)" },
    { t1: 3, t2: 4, hanzi: "写字", pinyin: "xiězì", meaning: "write characters" },
    { t1: 3, t2: 4, hanzi: "米饭", pinyin: "mǐfàn", meaning: "cooked rice" },
    { t1: 3, t2: 0, hanzi: "我们", pinyin: "wǒmen", meaning: "we, us" },
    { t1: 3, t2: 0, hanzi: "喜欢", pinyin: "xǐhuan", meaning: "to like" },
    { t1: 3, t2: 0, hanzi: "怎么", pinyin: "zěnme", meaning: "how" },
    { t1: 3, t2: 0, hanzi: "椅子", pinyin: "yǐzi", meaning: "chair" },

    // 4th + X (4+1, 4+3, 4+4, 4+0 in HSK 1; 4+2 added in HSK 2 e.g. 问题, 去年, 不同)
    { t1: 4, t2: 1, hanzi: "面包", pinyin: "miànbāo", meaning: "bread", bridge: true },
    { t1: 4, t2: 3, hanzi: "一点儿", pinyin: "yìdiǎnr", meaning: "a little bit (一 shifts 1→4)", sandhiYi: 4 },
    { t1: 4, t2: 3, hanzi: "电脑", pinyin: "diànnǎo", meaning: "computer" },
    { t1: 4, t2: 3, hanzi: "电影", pinyin: "diànyǐng", meaning: "movie" },
    { t1: 4, t2: 3, hanzi: "汉语", pinyin: "Hànyǔ", meaning: "Chinese language" },
    { t1: 4, t2: 3, hanzi: "上午", pinyin: "shàngwǔ", meaning: "morning" },
    { t1: 4, t2: 3, hanzi: "下午", pinyin: "xiàwǔ", meaning: "afternoon" },
    { t1: 4, t2: 3, hanzi: "下雨", pinyin: "xiàyǔ", meaning: "to rain" },
    { t1: 4, t2: 4, hanzi: "再见", pinyin: "zàijiàn", meaning: "goodbye" },
    { t1: 4, t2: 4, hanzi: "现在", pinyin: "xiànzài", meaning: "now" },
    { t1: 4, t2: 4, hanzi: "后面", pinyin: "hòumiàn", meaning: "back, behind" },
    { t1: 4, t2: 4, hanzi: "饭店", pinyin: "fàndiàn", meaning: "restaurant, hotel" },
    { t1: 4, t2: 4, hanzi: "电视", pinyin: "diànshì", meaning: "television" },
    { t1: 4, t2: 4, hanzi: "电话", pinyin: "diànhuà", meaning: "telephone" },
    { t1: 4, t2: 4, hanzi: "睡觉", pinyin: "shuìjiào", meaning: "to sleep" },
    { t1: 4, t2: 4, hanzi: "看见", pinyin: "kànjiàn", meaning: "to see" },
    { t1: 4, t2: 0, hanzi: "爸爸", pinyin: "bàba", meaning: "dad, father" },
    { t1: 4, t2: 0, hanzi: "谢谢", pinyin: "xièxie", meaning: "thank you" },
    { t1: 4, t2: 0, hanzi: "认识", pinyin: "rènshi", meaning: "to know (someone)" },
    { t1: 4, t2: 0, hanzi: "漂亮", pinyin: "piàoliang", meaning: "pretty, beautiful" }
  ];

  function normalizeLevel(lv) {
    var n = Number(lv);
    return n === 3 ? 3 : (n === 2 ? 2 : 1);
  }

  // Tag all HSK 1 pairs and dynamically merge all 2-syllable HSK 2 & 3 words from HSK2_DATA / HSK3_DATA
  TONE_PAIRS.forEach(function (p) { p.lv = 1; });
  (function mergeHskPairs() {
    var seen = new Set(TONE_PAIRS.map(function (p) { return p.hanzi; }));
    var V = "aāáǎàeēéěèiīíǐìoōóǒòuūúǔùüǖǘǚǜ";
    var sylRe = new RegExp("(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?[" + V + "]+(?:ng(?![" + V + "])|n(?![" + V + "]))?(?:r(?![" + V + "]))?", "gi");
    function detectT(s) {
      if (/[āēīōūǖ]/i.test(s)) return 1;
      if (/[áéíóúǘ]/i.test(s)) return 2;
      if (/[ǎěǐǒǔǚ]/i.test(s)) return 3;
      if (/[àèìòùǜ]/i.test(s)) return 4;
      return 0;
    }
    function appendLevelWords(words, lv) {
      if (!Array.isArray(words) || !words.length) return;
      var levelPairs = [];
      for (var i = 0; i < words.length; i++) {
        var w = words[i];
        if (!w || !w.h || seen.has(w.h)) continue;
        var syls = String(w.p || "").match(sylRe) || [];
        if (syls.length !== 2) continue;
        var chars = Array.from(w.h);
        var isErhuaPair = chars.length === 3 && chars[2] === "儿" && /r$/i.test(syls[1]) && !/^[eēéěè]r$/i.test(syls[1]);
        var effectiveLen = isErhuaPair ? 2 : chars.length;
        if (effectiveLen !== 2) continue;
        var t1 = detectT(syls[0]), t2 = detectT(syls[1]);
        if (t1 === 0) continue;
        var isYiSandhi = w.h.charAt(0) === "一" && (t1 === 2 || t1 === 4);
        var isBuSandhi = w.h.charAt(0) === "不" && t1 === 2 && t2 === 4;
        seen.add(w.h);
        levelPairs.push({
          t1: t1,
          t2: t2,
          hanzi: w.h,
          pinyin: w.p,
          meaning: t1 === 3 && t2 === 3
            ? (w.m + " (spoken 2+3)")
            : (isYiSandhi
              ? (w.m + " (一 shifts 1→" + t1 + ")")
              : (isBuSandhi ? (w.m + " (不 shifts 4→2)") : w.m)),
          sandhiYi: isYiSandhi ? t1 : 0,
          sandhiBu: isBuSandhi ? 2 : 0,
          lv: lv
        });
      }
      levelPairs.sort(function (a, b) {
        var o = function (t) { return t === 0 ? 5 : t; };
        return a.t1 !== b.t1 ? a.t1 - b.t1 : o(a.t2) - o(b.t2);
      });
      for (var j = 0; j < levelPairs.length; j++) TONE_PAIRS.push(levelPairs[j]);
    }
    var h2 = window.HSK2_DATA && Array.isArray(window.HSK2_DATA.words) ? window.HSK2_DATA.words : [];
    var h3 = window.HSK3_DATA && Array.isArray(window.HSK3_DATA.words) ? window.HSK3_DATA.words : [];
    appendLevelWords(h2, 2);
    appendLevelWords(h3, 3);
  })();

  var TONE_META = {
    1: { title: "1st · Flat ˉ", short: "1 Flat", label: "1st Flat", mark: "ˉ", stroke: "var(--tone1)" },
    2: { title: "2nd · Rising ˊ", short: "2 Rising", label: "2nd Rising", mark: "ˊ", stroke: "var(--tone2)" },
    3: { title: "3rd · Dipping ˇ", short: "3 Dipping", label: "3rd Dipping", mark: "ˇ", stroke: "var(--tone3)" },
    4: { title: "4th · Falling ˋ", short: "4 Falling", label: "4th Falling", mark: "ˋ", stroke: "var(--tone4)" },
    0: { title: "Neutral · Light", short: "0 Neutral", label: "Neutral · Light", mark: "·", stroke: "var(--tone0)" }
  };

  var SINGLE_GUESS_OPTIONS = [
    { key: "1", tone: 1, mark: "ˉ", label: "1st Flat", wide: false },
    { key: "2", tone: 2, mark: "ˊ", label: "2nd Rising", wide: false },
    { key: "3", tone: 3, mark: "ˇ", label: "3rd Dipping", wide: false },
    { key: "4", tone: 4, mark: "ˋ", label: "4th Falling", wide: false },
    { key: "0", tone: 0, mark: "·", label: "Neutral · Light", wide: true }
  ];

  var FALLBACK_ICONS = {
    speaker:
      '<svg class="ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>' +
      '<path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>' +
      '<path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>' +
      "</svg>",
    trophy:
      '<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path>' +
      '<path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path>' +
      '<path d="M4 22h16"></path>' +
      '<path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"></path>' +
      '<path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"></path>' +
      '<path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"></path>' +
      "</svg>",
    check:
      '<svg class="ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<polyline points="20 6 9 17 4 12"></polyline>' +
      "</svg>",
    flame:
      '<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path>' +
      "</svg>",
    x:
      '<svg class="ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<line x1="18" y1="6" x2="6" y2="18"></line>' +
      '<line x1="6" y1="6" x2="18" y2="18"></line>' +
      "</svg>",
    arrowRight:
      '<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<line x1="5" y1="12" x2="19" y2="12"></line>' +
      '<polyline points="12 5 19 12 12 19"></polyline>' +
      "</svg>"
  };

  var SVG_NS = "http://www.w3.org/2000/svg";
  var orbRafMap = new WeakMap();

  function resolveIcon(api, name) {
    if (api && api.icons) {
      var val = api.icons[name];
      if (typeof val === "string" && val) return val;
      if (typeof val === "function") return val();
    }
    return FALLBACK_ICONS[name] || "";
  }

  function tonePathD(tone, x0, x1, halfThird) {
    var w = x1 - x0;
    var p = function (r) {
      return (x0 + w * r).toFixed(1);
    };
    if (tone === 1) return "M " + x0 + " 15 L " + x1 + " 15";
    if (tone === 2) return "M " + x0 + " 36 Q " + p(0.52) + " 32 " + x1 + " 15";
    if (tone === 3) {
      if (halfThird) {
        // Authentic Half-3rd (21) contour before tones 1, 2, 4, or neutral
        return "M " + x0 + " 37 C " + p(0.32) + " 46 " + p(0.66) + " 51 " + x1 + " 49";
      }
      return (
        "M " + x0 + " 38 C " + p(0.24) + " 48 " + p(0.43) + " 54 " + p(0.6) + " 48 " +
        "C " + p(0.76) + " 42 " + p(0.88) + " 30 " + x1 + " 22"
      );
    }
    if (tone === 4) return "M " + x0 + " 15 Q " + p(0.48) + " 26 " + x1 + " 50";
    return "M " + p(0.29) + " 33 Q " + p(0.5) + " 31 " + p(0.71) + " 34";
  }

  function appendGuideLines(svg) {
    [14, 32, 50].forEach(function (y) {
      var line = document.createElementNS(SVG_NS, "line");
      line.setAttribute("x1", "12");
      line.setAttribute("y1", String(y));
      line.setAttribute("x2", "108");
      line.setAttribute("y2", String(y));
      line.setAttribute("stroke", "var(--border-hi)");
      line.setAttribute("stroke-width", "1");
      line.setAttribute("stroke-dasharray", "3 4");
      svg.appendChild(line);
    });
  }

  function appendTonePath(svg, tone, x0, x1, orbCls) {
    var path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("class", "tone-path t" + tone);
    path.setAttribute("d", tonePathD(tone, x0, x1));
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", TONE_META[tone].stroke);
    path.setAttribute("stroke-width", "3.8");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    svg.appendChild(path);

    var orb = document.createElementNS(SVG_NS, "circle");
    orb.setAttribute("class", "tone-orb " + (orbCls || "orb-1") + " t" + tone);
    orb.setAttribute("r", tone === 0 ? "4.6" : "4.2");
    orb.setAttribute("fill", TONE_META[tone].stroke);
    var startX = tone === 0 ? (x0 + x1) * 0.5 : x0;
    var startY = tone === 1 ? 15 : tone === 2 ? 36 : tone === 3 ? 38 : tone === 4 ? 15 : 32;
    orb.setAttribute("cx", String(startX));
    orb.setAttribute("cy", String(startY));
    svg.appendChild(orb);
  }

  function createSvg(tone) {
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 120 64");
    svg.setAttribute("class", "tone-svg");
    svg.setAttribute("aria-hidden", "true");

    appendGuideLines(svg);
    appendTonePath(svg, tone, 18, 102, "orb-1");

    return svg;
  }

  function createPairSvg(t1, t2, sandhiYi, sandhiBu) {
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 120 64");
    svg.setAttribute("class", "tone-svg");
    svg.style.height = "44px";
    svg.setAttribute("aria-hidden", "true");

    appendGuideLines(svg);

    if (t1 === 3 && t2 === 3) {
      // Faint dashed Tone 3 underlying guide + active glowing Tone 2 rising sandhi morph
      var ghost = document.createElementNS(SVG_NS, "path");
      ghost.setAttribute("class", "tone-sandhi-ghost t3");
      ghost.setAttribute("d", tonePathD(3, 12, 54));
      ghost.setAttribute("fill", "none");
      ghost.setAttribute("stroke", TONE_META[3].stroke);
      ghost.setAttribute("stroke-width", "2.6");
      ghost.setAttribute("stroke-linecap", "round");
      ghost.setAttribute("stroke-linejoin", "round");
      ghost.setAttribute("stroke-dasharray", "3 3");
      ghost.setAttribute("opacity", "0.35");
      svg.appendChild(ghost);
      appendTonePath(svg, 2, 12, 54, "orb-1");
      var sandhiPath = svg.querySelector(".tone-path.t2");
      if (sandhiPath) {
        sandhiPath.setAttribute("class", "tone-path tone-sandhi-curve t2");
      }
    } else if (sandhiBu || sandhiYi === "bu") {
      // Faint dashed Tone 4 underlying guide for 不 + active spoken Tone 2 rising morph arc
      var buGhost = document.createElementNS(SVG_NS, "path");
      buGhost.setAttribute("class", "tone-sandhi-ghost t4");
      buGhost.setAttribute("d", tonePathD(4, 12, 54));
      buGhost.setAttribute("fill", "none");
      buGhost.setAttribute("stroke", TONE_META[4].stroke);
      buGhost.setAttribute("stroke-width", "2.6");
      buGhost.setAttribute("stroke-linecap", "round");
      buGhost.setAttribute("stroke-dasharray", "3 3");
      buGhost.setAttribute("opacity", "0.38");
      svg.appendChild(buGhost);
      appendTonePath(svg, 2, 12, 54, "orb-1");
    } else if (sandhiYi) {
      // Faint dashed Tone 1 underlying guide for 一 + active spoken Tone 2/4 morph arc
      var yiGhost = document.createElementNS(SVG_NS, "path");
      yiGhost.setAttribute("class", "tone-sandhi-ghost t1");
      yiGhost.setAttribute("d", tonePathD(1, 12, 54));
      yiGhost.setAttribute("fill", "none");
      yiGhost.setAttribute("stroke", TONE_META[1].stroke);
      yiGhost.setAttribute("stroke-width", "2.6");
      yiGhost.setAttribute("stroke-linecap", "round");
      yiGhost.setAttribute("stroke-dasharray", "3 3");
      yiGhost.setAttribute("opacity", "0.38");
      svg.appendChild(yiGhost);
      appendTonePath(svg, t1, 12, 54, "orb-1");
    } else if (t1 === 3 && t2 !== 3) {
      // Half-3rd (21) contour before tones 1, 2, 4, or neutral
      var hPath = document.createElementNS(SVG_NS, "path");
      hPath.setAttribute("class", "tone-path t3");
      hPath.setAttribute("d", tonePathD(3, 12, 54, true));
      hPath.setAttribute("fill", "none");
      hPath.setAttribute("stroke", TONE_META[3].stroke);
      hPath.setAttribute("stroke-width", "3.4");
      hPath.setAttribute("stroke-linecap", "round");
      svg.appendChild(hPath);
      var hOrb = document.createElementNS(SVG_NS, "circle");
      hOrb.setAttribute("class", "tone-orb t3 orb-1");
      hOrb.setAttribute("cx", "12");
      hOrb.setAttribute("cy", "37");
      hOrb.setAttribute("r", "3.8");
      hOrb.setAttribute("fill", TONE_META[3].stroke);
      svg.appendChild(hOrb);
    } else {
      appendTonePath(svg, t1, 12, 54, "orb-1");
    }

    appendTonePath(svg, t2, 66, 108, "orb-2");

    return svg;
  }

  function prefersReducedMotion() {
    return typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function animateToneOrbs(cardEl, api) {
    if (!cardEl) return;

    var prevRaf = orbRafMap.get(cardEl);
    if (prevRaf) {
      cancelAnimationFrame(prevRaf);
      orbRafMap.delete(cardEl);
    }

    if (prefersReducedMotion()) return;

    var paths = cardEl.querySelectorAll(".tone-path");
    var orbs = cardEl.querySelectorAll(".tone-orb");
    if (!paths.length || !orbs.length) return;

    var curRate = (api && typeof api.getRate === "function") ? api.getRate() : 1.0;
    var rateScale = 1 / Math.max(0.6, Number(curRate) || 1.0);
    var isPair = paths.length >= 2 && orbs.length >= 2;
    var segDur = (isPair ? 340 : 620) * rateScale;
    var start = performance.now();

    // Reset orbs cleanly to start points before starting fresh glide
    try {
      var s0 = paths[0].getPointAtLength(0);
      orbs[0].setAttribute("cx", s0.x.toFixed(1));
      orbs[0].setAttribute("cy", s0.y.toFixed(1));
      orbs[0].setAttribute("r", isPair ? "3.8" : "4.2");
      if (isPair) {
        var s1 = paths[1].getPointAtLength(0);
        orbs[1].setAttribute("cx", s1.x.toFixed(1));
        orbs[1].setAttribute("cy", s1.y.toFixed(1));
        orbs[1].setAttribute("r", "3.8");
      }
    } catch (_) {}

    function step(now) {
      if (!cardEl.isConnected) {
        orbRafMap.delete(cardEl);
        return;
      }

      var elapsed = now - start;
      if (!isPair) {
        var t = Math.min(1, elapsed / segDur);
        var eased = 1 - Math.pow(1 - t, 2.2);
        try {
          var len = paths[0].getTotalLength();
          var pt = paths[0].getPointAtLength(eased * len);
          orbs[0].setAttribute("cx", pt.x.toFixed(1));
          orbs[0].setAttribute("cy", pt.y.toFixed(1));
          orbs[0].setAttribute("r", (4.2 + Math.sin(t * Math.PI) * 2.4).toFixed(1));
        } catch (_) {}
        if (t < 1) {
          orbRafMap.set(cardEl, requestAnimationFrame(step));
        } else {
          orbs[0].setAttribute("r", "4.2");
          orbRafMap.delete(cardEl);
        }
      } else {
        if (elapsed <= segDur) {
          var t1 = Math.min(1, elapsed / segDur);
          try {
            var p1 = paths[0].getPointAtLength(t1 * paths[0].getTotalLength());
            orbs[0].setAttribute("cx", p1.x.toFixed(1));
            orbs[0].setAttribute("cy", p1.y.toFixed(1));
            orbs[0].setAttribute("r", (4.0 + Math.sin(t1 * Math.PI) * 2.2).toFixed(1));
          } catch (_) {}
          orbRafMap.set(cardEl, requestAnimationFrame(step));
        } else {
          orbs[0].setAttribute("r", "3.8");
          var t2 = Math.min(1, (elapsed - segDur) / segDur);
          try {
            var p2 = paths[1].getPointAtLength(t2 * paths[1].getTotalLength());
            orbs[1].setAttribute("cx", p2.x.toFixed(1));
            orbs[1].setAttribute("cy", p2.y.toFixed(1));
            orbs[1].setAttribute("r", (4.0 + Math.sin(t2 * Math.PI) * 2.2).toFixed(1));
          } catch (_) {}
          if (t2 < 1) {
            orbRafMap.set(cardEl, requestAnimationFrame(step));
          } else {
            orbs[1].setAttribute("r", "3.8");
            orbRafMap.delete(cardEl);
          }
        }
      }
    }

    orbRafMap.set(cardEl, requestAnimationFrame(step));
  }

  function buildSingleQuizPool() {
    var pool = [];
    Object.keys(SYLLABLE_SETS).forEach(function (key) {
      SYLLABLE_SETS[key].tones.forEach(function (entry) {
        pool.push(entry);
      });
    });
    return pool;
  }

  function pairKey(t1, t2) {
    return t1 + "-" + t2;
  }

  function formatPairLabel(t1, t2) {
    if (t1 === 3 && t2 === 3) return "3 + 3 → 2+3";
    if (t2 === 0) return t1 + " + Neutral";
    return t1 + " + " + t2;
  }

  function shuffleArray(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function buildPairOptions(target) {
    var chosen = [{ t1: target.t1, t2: target.t2 }];
    var seenKeys = Object.create(null);
    var seenLabels = Object.create(null);
    seenKeys[pairKey(target.t1, target.t2)] = true;
    seenLabels[formatPairLabel(target.t1, target.t2)] = true;

    // Deduplicate all 20 tone-pair combos first so every pattern gets balanced representation
    var uniqueCombos = [];
    var comboSeen = Object.create(null);
    TONE_PAIRS.forEach(function (p) {
      var k = pairKey(p.t1, p.t2);
      if (!comboSeen[k]) {
        comboSeen[k] = true;
        uniqueCombos.push({ t1: p.t1, t2: p.t2 });
      }
    });

    // Prioritize phonetically confusable neighbor pairs, NEVER placing acoustically identical 2+3 & 3+3 together!
    var targetIs23 = target.t1 === 2 && target.t2 === 3;
    var targetIs33 = target.t1 === 3 && target.t2 === 3;
    var neighbors = [];
    var others = [];
    uniqueCombos.forEach(function (p) {
      var k = pairKey(p.t1, p.t2);
      if (seenKeys[k]) return;
      if ((targetIs33 && p.t1 === 2 && p.t2 === 3) || (targetIs23 && p.t1 === 3 && p.t2 === 3)) return;
      var sharesTone = p.t1 === target.t1 || p.t2 === target.t2;
      var t23Swap =
        (target.t1 === 2 && p.t1 === 3) ||
        (target.t1 === 3 && p.t1 === 2) ||
        (target.t2 === 2 && p.t2 === 3) ||
        (target.t2 === 3 && p.t2 === 2);
      if (sharesTone || t23Swap) {
        neighbors.push(p);
      } else {
        others.push(p);
      }
    });

    shuffleArray(neighbors);
    shuffleArray(others);

    var candidates = neighbors.slice(0, 2).concat(others).concat(neighbors.slice(2));
    for (var i = 0; i < candidates.length && chosen.length < 4; i++) {
      var cand = candidates[i];
      var ck = pairKey(cand.t1, cand.t2);
      var cl = formatPairLabel(cand.t1, cand.t2);
      if (!seenKeys[ck] && !seenLabels[cl]) {
        seenKeys[ck] = true;
        seenLabels[cl] = true;
        chosen.push(cand);
      }
    }

    return shuffleArray(chosen).map(function (p) {
      return {
        key: pairKey(p.t1, p.t2),
        t1: p.t1,
        t2: p.t2,
        label: formatPairLabel(p.t1, p.t2)
      };
    });
  }

  // Export unified Tone + HSK 1–3 Pair bank so Quiz covers 100% of app content
  window.NIHAO_TONE_BANK = {
    single: buildSingleQuizPool(),
    sounds: MINIMAL_PAIR_GROUPS.slice(),
    pairs: TONE_PAIRS.slice(),
    getPairsForLevel: function (lv) {
      var target = normalizeLevel(lv);
      if (target === 3) {
        var l3 = TONE_PAIRS.filter(function (p) { return p.lv === 3; });
        return l3.length >= 12 ? l3 : TONE_PAIRS.slice();
      }
      if (target === 2) {
        var l2 = TONE_PAIRS.filter(function (p) { return p.lv === 2; });
        return l2.length >= 12 ? l2 : TONE_PAIRS.slice();
      }
      var l1 = TONE_PAIRS.filter(function (p) { return p.lv === 1; });
      return l1.length ? l1 : TONE_PAIRS.slice();
    },
    meta: TONE_META,
    formatPairLabel: formatPairLabel,
    buildPairOptions: buildPairOptions,
    createPairSvg: createPairSvg
  };

  function fallbackColorize(hanzi, pinyin) {
    var esc = function (s) {
      return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    };
    return { hanziHtml: esc(hanzi), pinyinHtml: esc(pinyin), tones: [] };
  }

  window.initTonesModule = function (root, api) {
    if (!root) return;

    var safeApi = {
      speak: api && typeof api.speak === "function" ? api.speak : function () {},
      stopAudio: api && typeof api.stopAudio === "function" ? api.stopAudio : function () {},
      showToast: api && typeof api.showToast === "function" ? api.showToast : function () {},
      burstConfetti: api && typeof api.burstConfetti === "function" ? api.burstConfetti : function () {},
      colorize: api && typeof api.colorize === "function" ? api.colorize : fallbackColorize,
      haptic: function (kind) {
        if (api && typeof api.haptic === "function") {
          api.haptic(kind);
        }
      },
      playSfx: function (kind) {
        if (api && typeof api.playSfx === "function") {
          api.playSfx(kind);
        }
      },
      earnXp: function (pts, label, el, dedupeKey) {
        if (api && typeof api.earnXp === "function") {
          api.earnXp(pts, label, el, dedupeKey);
        }
      },
      trackQuest: function (kind, delta) {
        if (api && typeof api.trackQuest === "function") {
          return api.trackQuest(kind, delta);
        }
        return null;
      },
      icon: function (name) {
        return resolveIcon(api, name);
      }
    };

    root.innerHTML = "";

    var activeSetKey = "ma";
    var activeLevel = normalizeLevel(api && typeof api.getLevel === "function" ? api.getLevel() : 1);
    var lv1Count = TONE_PAIRS.filter(function (p) { return p.lv === 1; }).length;
    var lv2Count = TONE_PAIRS.filter(function (p) { return p.lv === 2; }).length;
    var lv3Count = TONE_PAIRS.filter(function (p) { return p.lv === 3; }).length;
    var pairLevelFilter = activeLevel === 3 && lv3Count > 0
      ? "3"
      : (activeLevel === 2 && lv2Count > 0 ? "2" : "1");
    var pairPatternFilter = "all";
    var playTimers = new WeakMap();
    var rewardedToneCards = new Set();

    var TONE_MISS_KEY = "nihao_tone_misses_v1";
    function loadMissCounts() {
      var m = Object.create(null);
      try {
        var raw = (api && api.storage && typeof api.storage.get === "function")
          ? api.storage.get(TONE_MISS_KEY, "")
          : localStorage.getItem(TONE_MISS_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === "object") {
            Object.keys(parsed).forEach(function (k) {
              var n = Number(parsed[k]);
              if (n > 0 && n <= 20) m[k] = n;
            });
          }
        }
      } catch (_) {}
      return m;
    }
    var missCounts = loadMissCounts();
    function saveMissCounts() {
      try {
        var s = JSON.stringify(missCounts);
        if (api && api.storage && typeof api.storage.set === "function") api.storage.set(TONE_MISS_KEY, s);
        else localStorage.setItem(TONE_MISS_KEY, s);
      } catch (_) {}
    }

    var LEVEL_FILTERS = [
      { key: "1", label: "HSK 1 (" + lv1Count + ")" },
      { key: "2", label: "HSK 2 (" + lv2Count + ")" }
    ];
    if (lv3Count > 0) {
      LEVEL_FILTERS.push({ key: "3", label: "HSK 3 (" + lv3Count + ")" });
    }
    LEVEL_FILTERS.push({ key: "all", label: "All (" + TONE_PAIRS.length + ")" });

    var PATTERN_FILTERS = [
      { key: "all", label: "All Tones" },
      { key: "weak", label: "Weak" },
      { key: "sandhi", label: "Sandhi (3+3 / 一)" },
      { key: "1", label: "1+ Flat" },
      { key: "2", label: "2+ Rising" },
      { key: "3", label: "3+ Dipping" },
      { key: "4", label: "4+ Falling" },
      { key: "neutral", label: "Neutral (·)" }
    ];

    /* ---------- Card 1: The 4 Tones ---------- */
    var toneCardWrap = document.createElement("section");
    toneCardWrap.className = "card";

    var headerRow = document.createElement("div");
    headerRow.className = "row";

    var headerLeft = document.createElement("div");
    var titleEl = document.createElement("h2");
    titleEl.textContent = "The 4 Tones";
    headerLeft.appendChild(titleEl);

    var segEl = document.createElement("div");
    segEl.className = "seg";
    segEl.setAttribute("role", "tablist");
    segEl.setAttribute("aria-label", "Syllable set");

    var pairLevelRow = document.createElement("div");
    pairLevelRow.className = "chip-row pair-filter-row hidden";
    pairLevelRow.style.margin = "10px 0 2px";
    pairLevelRow.style.padding = "2px 2px 4px";
    pairLevelRow.setAttribute("role", "group");
    pairLevelRow.setAttribute("aria-label", "Filter tone pairs by HSK level");

    var pairPatternRow = document.createElement("div");
    pairPatternRow.className = "chip-row pair-filter-row hidden";
    pairPatternRow.style.margin = "2px 0 4px";
    pairPatternRow.style.padding = "2px 2px 4px";
    pairPatternRow.setAttribute("role", "group");
    pairPatternRow.setAttribute("aria-label", "Filter tone pairs by pattern");

    var weakChipBtn = null;

    function matchesLevelFilter(item, lvFilter) {
      if (lvFilter === "all") return true;
      return String(item.lv) === lvFilter;
    }

    function matchesPatternFilter(item, patFilter) {
      if (patFilter === "all") return true;
      if (patFilter === "neutral") return item.t2 === 0;
      if (patFilter === "sandhi") return (item.t1 === 3 && item.t2 === 3) || !!item.sandhiYi || !!item.sandhiBu;
      if (patFilter === "weak") return (missCounts["p:" + pairKey(item.t1, item.t2)] || 0) > 0;
      return String(item.t1) === patFilter;
    }

    function countWeakPairs(lvFilter) {
      var n = 0;
      for (var i = 0; i < TONE_PAIRS.length; i++) {
        var p = TONE_PAIRS[i];
        if (!matchesLevelFilter(p, lvFilter)) continue;
        if ((missCounts["p:" + pairKey(p.t1, p.t2)] || 0) > 0) n += 1;
      }
      return n;
    }

    function syncLevelChips() {
      Array.prototype.forEach.call(pairLevelRow.querySelectorAll("button"), function (b) {
        var on = b.dataset.level === pairLevelFilter;
        b.classList.toggle("active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }

    function syncPatternChips() {
      Array.prototype.forEach.call(pairPatternRow.querySelectorAll("button"), function (b) {
        var on = b.dataset.pattern === pairPatternFilter;
        b.classList.toggle("active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }

    function updateWeakChipBadge() {
      if (!weakChipBtn) return;
      var weakCount = countWeakPairs(pairLevelFilter);
      var isActive = pairPatternFilter === "weak";
      weakChipBtn.innerHTML = "";
      var lbl = document.createElement("span");
      lbl.textContent = "Weak";
      weakChipBtn.appendChild(lbl);
      if (weakCount > 0) {
        var badge = document.createElement("span");
        badge.className = "weak-count-badge";
        badge.textContent = String(weakCount);
        badge.style.display = "inline-flex";
        badge.style.alignItems = "center";
        badge.style.justifyContent = "center";
        badge.style.marginLeft = "6px";
        badge.style.padding = "0 6px";
        badge.style.minWidth = "18px";
        badge.style.height = "18px";
        badge.style.borderRadius = "999px";
        badge.style.fontSize = "11px";
        badge.style.fontWeight = "800";
        badge.style.lineHeight = "1";
        badge.style.background = isActive ? "rgba(255, 255, 255, 0.24)" : "var(--accent-soft)";
        badge.style.color = isActive ? "inherit" : "var(--accent)";
        weakChipBtn.appendChild(badge);
        weakChipBtn.setAttribute("aria-label", "Weak pairs (" + weakCount + ")");
      } else {
        weakChipBtn.setAttribute("aria-label", "Weak pairs (none missed yet)");
      }
    }

    LEVEL_FILTERS.forEach(function (f) {
      var chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip" + (f.key === pairLevelFilter ? " active" : "");
      chip.style.padding = "6px 12px";
      chip.style.fontSize = "12.5px";
      chip.textContent = f.label;
      chip.dataset.level = f.key;
      chip.setAttribute("aria-pressed", f.key === pairLevelFilter ? "true" : "false");
      chip.addEventListener("click", function () {
        if (pairLevelFilter === f.key) return;
        safeApi.haptic("tap");
        pairLevelFilter = f.key;
        syncLevelChips();
        updateWeakChipBadge();
        renderToneCards();
      });
      pairLevelRow.appendChild(chip);
    });

    PATTERN_FILTERS.forEach(function (f) {
      var chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip" + (f.key === pairPatternFilter ? " active" : "");
      chip.style.padding = "6px 12px";
      chip.style.fontSize = "12.5px";
      chip.textContent = f.label;
      chip.dataset.pattern = f.key;
      chip.setAttribute("aria-pressed", f.key === pairPatternFilter ? "true" : "false");
      if (f.key === "weak") {
        weakChipBtn = chip;
        chip.style.display = "inline-flex";
        chip.style.alignItems = "center";
      }
      chip.addEventListener("click", function () {
        if (pairPatternFilter === f.key) return;
        safeApi.haptic("tap");
        pairPatternFilter = f.key;
        syncPatternChips();
        updateWeakChipBadge();
        renderToneCards();
      });
      pairPatternRow.appendChild(chip);
    });
    updateWeakChipBadge();

    var gridEl = document.createElement("div");
    gridEl.className = "grid-5";
    gridEl.style.marginTop = "16px";

    function triggerToneCard(cardEl, speakText, dedupeHanzi) {
      safeApi.haptic("tap");

      var prev = gridEl.querySelector(".tone-card.playing");
      if (prev && prev !== cardEl) {
        prev.classList.remove("playing");
        prev.classList.remove("audio-pulse");
      }
      var existingTimer = playTimers.get(cardEl);
      if (existingTimer) {
        clearTimeout(existingTimer);
      }
      cardEl.classList.remove("playing");
      cardEl.classList.remove("audio-pulse");
      void cardEl.offsetWidth;
      cardEl.classList.add("playing");
      if (cardEl.classList.contains("sound-card")) {
        cardEl.classList.add("audio-pulse");
      }

      var curRate = (api && typeof api.getRate === "function") ? api.getRate() : 1.0;
      var rateScale = 1 / Math.max(0.6, Number(curRate) || 1.0);
      animateToneOrbs(cardEl, api);
      var toneAttr = cardEl.getAttribute("data-tone");
      if (toneAttr !== null && window.NIHAO_CHARS && typeof window.NIHAO_CHARS.performTone === "function") {
        window.NIHAO_CHARS.performTone(Number(toneAttr));
      }

      var timer = setTimeout(function () {
        cardEl.classList.remove("playing");
        cardEl.classList.remove("audio-pulse");
        playTimers.delete(cardEl);
      }, Math.round(820 * rateScale));
      playTimers.set(cardEl, timer);

      var xpKey = "tone_" + (dedupeHanzi || speakText);
      if (!rewardedToneCards.has(xpKey)) {
        rewardedToneCards.add(xpKey);
        safeApi.earnXp(2, "+2 XP", cardEl, xpKey);
      }

      safeApi.speak(speakText);
    }

    function bindTileActivation(tile, speakText, dedupeHanzi) {
      tile.addEventListener("click", function (e) {
        if (e.target && e.target.closest && e.target.closest("[data-open-word]")) return;
        triggerToneCard(tile, speakText, dedupeHanzi);
      });
      tile.addEventListener("keydown", function (e) {
        if (e.target && e.target.closest && e.target.closest("[data-open-word]")) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          triggerToneCard(tile, speakText, dedupeHanzi);
        }
      });
    }

    function renderSingleToneGrid() {
      gridEl.className = "grid-5";
      gridEl.style.display = "";
      gridEl.style.gap = "";
      gridEl.style.marginTop = "16px";

      var set = SYLLABLE_SETS[activeSetKey];
      set.tones.forEach(function (item, idx) {
        var tile = document.createElement("div");
        tile.className = "tile tone-card card-pop";
        tile.style.setProperty("--stagger", String(idx));
        tile.setAttribute("data-tone", String(item.tone));
        tile.setAttribute("role", "button");
        tile.setAttribute("tabindex", "0");
        tile.setAttribute(
          "aria-label",
          TONE_META[item.tone].title + ", " + item.hanzi + " (" + item.pinyin + "), " + item.meaning
        );

        var topTag = document.createElement("div");
        topTag.className = "row";
        var toneTag = document.createElement("span");
        toneTag.className = "tone-mini-lbl t" + item.tone;
        toneTag.textContent = TONE_META[item.tone].title;
        topTag.appendChild(toneTag);

        var svg = createSvg(item.tone);

        var hanziRow = document.createElement("div");
        hanziRow.className = "gap";
        hanziRow.style.marginTop = "4px";
        var hz = document.createElement("span");
        hz.className = "hanzi t" + item.tone;
        hz.textContent = item.hanzi;
        var py = document.createElement("span");
        py.className = "pinyin t" + item.tone;
        py.textContent = item.pinyin;
        hanziRow.appendChild(hz);
        hanziRow.appendChild(py);

        var meaningEl = document.createElement("div");
        meaningEl.className = "small";
        meaningEl.style.marginTop = "4px";
        meaningEl.style.fontWeight = "600";
        meaningEl.textContent = item.meaning;

        var hintEl = document.createElement("div");
        hintEl.className = "small muted";
        hintEl.textContent = item.hint;

        tile.appendChild(topTag);
        tile.appendChild(svg);
        tile.appendChild(hanziRow);
        tile.appendChild(meaningEl);
        tile.appendChild(hintEl);

        bindTileActivation(tile, item.speakText || item.hanzi, item.hanzi);
        gridEl.appendChild(tile);
      });
    }

    function renderMinimalPairsGrid() {
      gridEl.className = "sounds-groups";
      gridEl.style.display = "grid";
      gridEl.style.gap = "12px";
      gridEl.style.marginTop = "14px";

      MINIMAL_PAIR_GROUPS.forEach(function (group, gIdx) {
        var box = document.createElement("div");
        box.className = "sound-group card-pop";
        box.style.setProperty("--stagger", String(gIdx));
        box.style.padding = "12px";
        box.style.borderRadius = "18px";
        box.style.background = "var(--soft)";
        box.style.border = "1px solid var(--border)";

        var head = document.createElement("div");
        head.className = "row";
        head.style.gap = "8px";

        var groupTag = document.createElement("span");
        groupTag.className = "tag";
        groupTag.style.background = "var(--solid)";
        groupTag.style.fontSize = "12px";
        groupTag.textContent = group.title;

        var subLbl = document.createElement("span");
        subLbl.className = "small muted";
        subLbl.style.fontWeight = "700";
        subLbl.textContent = group.subtitle;

        head.appendChild(groupTag);
        head.appendChild(subLbl);

        var cueEl = document.createElement("div");
        cueEl.className = "small muted";
        cueEl.style.margin = "6px 0 10px";
        cueEl.style.lineHeight = "1.35";
        cueEl.textContent = group.cue;

        var rowEl = document.createElement("div");
        rowEl.style.display = "grid";
        rowEl.style.gridTemplateColumns = "repeat(" + group.items.length + ", minmax(0, 1fr))";
        rowEl.style.gap = "8px";

        group.items.forEach(function (item) {
          var card = document.createElement("div");
          card.className = "tile tone-card sound-card";
          card.style.padding = "10px 10px 11px";
          card.setAttribute("role", "button");
          card.setAttribute("tabindex", "0");
          card.setAttribute(
            "aria-label",
            item.sound + " contrast, " + item.hanzi + " (" + item.pinyin + "), " + item.meaning
          );

          var topRow = document.createElement("div");
          topRow.className = "row";
          topRow.style.flexWrap = "nowrap";
          topRow.style.gap = "4px";

          var badge = document.createElement("span");
          badge.className = "tag";
          badge.style.padding = "2px 7px";
          badge.style.fontSize = "11px";
          badge.textContent = item.sound;

          var speakCue = document.createElement("span");
          speakCue.className = "tone-speak-hint muted";
          speakCue.setAttribute("aria-hidden", "true");
          speakCue.innerHTML = safeApi.icon("speaker");

          topRow.appendChild(badge);
          topRow.appendChild(speakCue);

          var colored = safeApi.colorize(item.hanzi, item.pinyin);

          var hz = document.createElement("div");
          hz.className = "hanzi";
          hz.style.fontSize = "24px";
          hz.style.marginTop = "6px";
          hz.style.lineHeight = "1.18";
          hz.innerHTML = colored.hanziHtml;

          var py = document.createElement("div");
          py.className = "pinyin";
          py.style.fontSize = "13px";
          py.style.marginTop = "2px";
          py.style.lineHeight = "1.25";
          py.innerHTML = colored.pinyinHtml;

          var mean = document.createElement("div");
          mean.className = "small muted";
          mean.style.fontSize = "11.5px";
          mean.style.marginTop = "2px";
          mean.style.lineHeight = "1.25";
          mean.textContent = item.meaning;

          card.appendChild(topRow);
          card.appendChild(hz);
          card.appendChild(py);
          card.appendChild(mean);

          bindTileActivation(card, item.hanzi, "sound_" + item.hanzi);
          rowEl.appendChild(card);
        });

        box.appendChild(head);
        box.appendChild(cueEl);
        box.appendChild(rowEl);
        gridEl.appendChild(box);
      });
    }

    function renderPairGrid() {
      gridEl.className = "pair-grid";
      gridEl.style.display = "";
      gridEl.style.gap = "";
      gridEl.style.marginTop = "";

      var filteredPairs = TONE_PAIRS.filter(function (item) {
        return matchesLevelFilter(item, pairLevelFilter) && matchesPatternFilter(item, pairPatternFilter);
      });

      if (!filteredPairs.length) {
        var emptyBox = document.createElement("div");
        emptyBox.className = "banner";
        emptyBox.style.gridColumn = "1 / -1";
        emptyBox.style.marginTop = "4px";

        var emptyMsg = document.createElement("div");
        emptyMsg.style.lineHeight = "1.45";
        if (pairPatternFilter === "weak") {
          var totalWeak = countWeakPairs("all");
          if (totalWeak === 0) {
            emptyMsg.textContent = "No weak tone pairs yet — try Ear Check (Pairs) below and any patterns you miss will show up here for focused review.";
            emptyBox.appendChild(emptyMsg);
          } else {
            emptyMsg.textContent = "No missed tone pairs in HSK " + pairLevelFilter + " yet (" + totalWeak + " across other levels).";
            emptyBox.appendChild(emptyMsg);
            var showAllBtn = document.createElement("button");
            showAllBtn.type = "button";
            showAllBtn.className = "btn btn-soft";
            showAllBtn.style.marginTop = "10px";
            showAllBtn.textContent = "Show All Levels (" + totalWeak + ")";
            showAllBtn.addEventListener("click", function () {
              safeApi.haptic("tap");
              pairLevelFilter = "all";
              syncLevelChips();
              updateWeakChipBadge();
              renderToneCards();
            });
            emptyBox.appendChild(showAllBtn);
          }
        } else {
          emptyMsg.textContent = "No tone pairs match this level and pattern combination.";
          emptyBox.appendChild(emptyMsg);
        }

        gridEl.appendChild(emptyBox);
        return;
      }

      var hskBridge = window.NIHAO_HSK_BRIDGE || null;
      var hskWordsMap = hskBridge && typeof hskBridge.getAllWordsMap === "function"
        ? hskBridge.getAllWordsMap()
        : null;

      filteredPairs.forEach(function (item, idx) {
        var tile = document.createElement("div");
        tile.className = "tile tone-card pair-card card-pop";
        tile.style.setProperty("--stagger", String(Math.min(idx, 10)));
        tile.setAttribute("role", "button");
        tile.setAttribute("tabindex", "0");
        tile.setAttribute(
          "aria-label",
          "Tones " + formatPairLabel(item.t1, item.t2) + ", " + item.hanzi + " (" + item.pinyin + "), " + item.meaning
        );

        var topRow = document.createElement("div");
        topRow.className = "row";

        var badge = document.createElement("div");
        badge.className = "tag pair-tag";
        if (item.sandhiYi || item.sandhiBu) {
          var y0 = document.createElement("span");
          y0.className = item.sandhiBu ? "t4" : "t1";
          y0.textContent = item.sandhiBu ? "4" : "1";
          var yArr = document.createElement("span");
          yArr.className = "muted";
          yArr.textContent = "→";
          var y1 = document.createElement("span");
          y1.className = "t" + item.t1;
          y1.textContent = String(item.t1);
          var yPlus = document.createElement("span");
          yPlus.className = "muted";
          yPlus.textContent = " + ";
          var y2 = document.createElement("span");
          y2.className = "t" + item.t2;
          y2.textContent = item.t2 === 0 ? "·" : String(item.t2);
          badge.appendChild(y0);
          badge.appendChild(yArr);
          badge.appendChild(y1);
          badge.appendChild(yPlus);
          badge.appendChild(y2);
        } else {
          var b1 = document.createElement("span");
          b1.className = "t" + item.t1;
          b1.textContent = String(item.t1);
          var bPlus = document.createElement("span");
          bPlus.className = "muted";
          bPlus.textContent = " + ";
          var b2 = document.createElement("span");
          b2.className = "t" + item.t2;
          b2.textContent = item.t2 === 0 ? "·" : String(item.t2);
          badge.appendChild(b1);
          badge.appendChild(bPlus);
          badge.appendChild(b2);
        }

        if (item.t1 === 3 && item.t2 === 3) {
          var bArrow = document.createElement("span");
          bArrow.className = "muted";
          bArrow.textContent = " → ";
          var s1 = document.createElement("span");
          s1.className = "t2";
          s1.textContent = "2";
          var sPlus = document.createElement("span");
          sPlus.className = "muted";
          sPlus.textContent = "+";
          var s2 = document.createElement("span");
          s2.className = "t3";
          s2.textContent = "3";
          badge.appendChild(bArrow);
          badge.appendChild(s1);
          badge.appendChild(sPlus);
          badge.appendChild(s2);
        }

        var rightTools = document.createElement("div");
        rightTools.className = "gap";
        rightTools.style.gap = "5px";
        rightTools.style.flexShrink = "0";
        rightTools.style.alignItems = "center";

        if (hskBridge && typeof hskBridge.openWordSheet === "function" && hskWordsMap && hskWordsMap[item.hanzi]) {
          var openBtn = document.createElement("button");
          openBtn.type = "button";
          openBtn.className = "btn btn-soft pair-open-word";
          openBtn.setAttribute("data-open-word", item.hanzi);
          openBtn.setAttribute("aria-label", "Inspect " + item.hanzi + " word details");
          openBtn.title = "Word details & writing";
          openBtn.style.cssText = "padding:2px 6px;min-height:22px;min-width:22px;border-radius:999px;font-size:11px;line-height:1;display:inline-flex;align-items:center;justify-content:center;opacity:0.78;";
          openBtn.innerHTML =
            '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>' +
            '<path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>' +
            "</svg>";
          openBtn.addEventListener("click", function (ev) {
            ev.stopPropagation();
            safeApi.haptic("tap");
            if (window.NIHAO_HSK_BRIDGE && typeof window.NIHAO_HSK_BRIDGE.openWordSheet === "function") {
              window.NIHAO_HSK_BRIDGE.openWordSheet(item.hanzi);
            }
          });
          openBtn.addEventListener("keydown", function (ev) {
            if (ev.key === "Enter" || ev.key === " ") {
              ev.stopPropagation();
            }
          });
          rightTools.appendChild(openBtn);
        }

        var speakCue = document.createElement("span");
        speakCue.className = "tone-speak-hint muted";
        speakCue.setAttribute("aria-hidden", "true");
        speakCue.innerHTML = safeApi.icon("speaker");
        rightTools.appendChild(speakCue);

        topRow.appendChild(badge);
        topRow.appendChild(rightTools);

        var svg = createPairSvg(item.t1, item.t2, item.sandhiYi, item.sandhiBu);
        var colored = safeApi.colorize(item.hanzi, item.pinyin);

        var hanziRow = document.createElement("div");
        hanziRow.className = "gap";
        hanziRow.style.marginTop = "2px";
        var hz = document.createElement("span");
        hz.className = "hanzi";
        hz.innerHTML = colored.hanziHtml;
        var py = document.createElement("span");
        py.className = "pinyin";
        py.innerHTML = colored.pinyinHtml;
        hanziRow.appendChild(hz);
        hanziRow.appendChild(py);

        var meaningEl = document.createElement("div");
        meaningEl.className = "small muted";
        meaningEl.style.marginTop = "4px";
        meaningEl.style.fontWeight = "600";
        meaningEl.textContent = item.meaning;

        tile.appendChild(topRow);
        tile.appendChild(svg);
        tile.appendChild(hanziRow);
        tile.appendChild(meaningEl);

        bindTileActivation(tile, item.speakText || item.hanzi, item.hanzi);
        gridEl.appendChild(tile);
      });
    }

    function renderToneCards() {
      gridEl.innerHTML = "";
      var showPairFilters = activeSetKey === "pairs";
      pairLevelRow.classList.toggle("hidden", !showPairFilters);
      pairPatternRow.classList.toggle("hidden", !showPairFilters);
      if (activeSetKey === "pairs") {
        updateWeakChipBadge();
        renderPairGrid();
      } else if (activeSetKey === "sounds") {
        renderMinimalPairsGrid();
      } else {
        renderSingleToneGrid();
      }
    }

    var segOptions = Object.keys(SYLLABLE_SETS).map(function (key) {
      return { key: key, label: SYLLABLE_SETS[key].label };
    });
    segOptions.push({ key: "sounds", label: "Sounds", ariaLabel: "Pinyin minimal pairs" });
    segOptions.push({ key: "pairs", label: "Pairs", ariaLabel: "Tone pairs (" + TONE_PAIRS.length + ")" });

    segOptions.forEach(function (opt) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", opt.key === activeSetKey ? "true" : "false");
      if (opt.ariaLabel) {
        btn.setAttribute("aria-label", opt.ariaLabel);
        btn.title = opt.ariaLabel;
      }
      btn.textContent = opt.label;
      if (opt.key === activeSetKey) btn.className = "active";
      btn.addEventListener("click", function () {
        if (activeSetKey === opt.key) return;
        safeApi.haptic("tap");
        activeSetKey = opt.key;
        Array.prototype.forEach.call(segEl.querySelectorAll("button"), function (b) {
          var isSel = b === btn;
          b.classList.toggle("active", isSel);
          b.setAttribute("aria-selected", isSel ? "true" : "false");
        });
        renderToneCards();
      });
      segEl.appendChild(btn);
    });

    headerRow.appendChild(headerLeft);
    headerRow.appendChild(segEl);
    toneCardWrap.appendChild(headerRow);
    toneCardWrap.appendChild(pairLevelRow);
    toneCardWrap.appendChild(pairPatternRow);
    toneCardWrap.appendChild(gridEl);
    renderToneCards();

    /* ---------- Card 2: Adaptive Ear Check ---------- */
    var earCard = document.createElement("section");
    earCard.className = "card ear-card";

    // Glossy 5-step Streak Chest progress bar driven by consecutive streakCount
    var progRow = document.createElement("div");
    progRow.className = "ear-prog-row";

    var duoProg = document.createElement("div");
    duoProg.className = "duo-prog";
    duoProg.setAttribute("role", "progressbar");
    duoProg.setAttribute("aria-valuemin", "0");
    duoProg.setAttribute("aria-valuemax", "5");
    duoProg.setAttribute("aria-valuenow", "0");
    duoProg.setAttribute("aria-label", "Streak Chest progress");

    var duoProgFill = document.createElement("div");
    duoProgFill.className = "duo-prog-fill duo-prog-bar";
    duoProgFill.style.width = "0%";
    duoProg.appendChild(duoProgFill);

    var chestBadge = document.createElement("div");
    chestBadge.className = "ear-chest";
    chestBadge.title = "Get 5 in a row to unlock a Streak Chest celebration";
    var chestIco = document.createElement("span");
    chestIco.setAttribute("aria-hidden", "true");
    chestIco.style.display = "inline-flex";
    chestIco.innerHTML = safeApi.icon("trophy");
    var chestTxt = document.createElement("span");
    chestTxt.textContent = "0/5";
    chestBadge.appendChild(chestIco);
    chestBadge.appendChild(chestTxt);

    progRow.appendChild(duoProg);
    progRow.appendChild(chestBadge);

    // Header Row with Single | Pairs switch + Streak & Score stats
    var earHeader = document.createElement("div");
    earHeader.className = "row ear-header";

    var earTitleWrap = document.createElement("div");
    var earTitle = document.createElement("h2");
    earTitle.textContent = "Ear Check";
    var earSub = document.createElement("p");
    earSub.className = "small muted";
    earSub.style.margin = "0";
    earSub.textContent = "Listen and identify the tone. 5 in a row unlocks the Streak Chest.";
    earTitleWrap.appendChild(earTitle);
    earTitleWrap.appendChild(earSub);

    var earControls = document.createElement("div");
    earControls.className = "gap ear-header-controls";

    var earModeSeg = document.createElement("div");
    earModeSeg.className = "seg ear-mode-seg";
    earModeSeg.style.width = "auto";
    earModeSeg.setAttribute("role", "tablist");
    earModeSeg.setAttribute("aria-label", "Ear Check mode");

    var singleModeBtn = document.createElement("button");
    singleModeBtn.type = "button";
    singleModeBtn.className = "active";
    singleModeBtn.textContent = "Single";
    singleModeBtn.setAttribute("role", "tab");
    singleModeBtn.setAttribute("aria-selected", "true");

    var pairsModeBtn = document.createElement("button");
    pairsModeBtn.type = "button";
    pairsModeBtn.textContent = "Pairs";
    pairsModeBtn.setAttribute("role", "tab");
    pairsModeBtn.setAttribute("aria-selected", "false");

    earModeSeg.appendChild(singleModeBtn);
    earModeSeg.appendChild(pairsModeBtn);

    var statsWrap = document.createElement("div");
    statsWrap.className = "ear-stats";

    var streakTag = document.createElement("span");
    streakTag.className = "tag gold ear-stat-pill";
    streakTag.title = "Current consecutive tone streak";
    var streakIco = document.createElement("span");
    streakIco.setAttribute("aria-hidden", "true");
    streakIco.style.display = "inline-flex";
    streakIco.innerHTML = safeApi.icon("flame");
    var streakVal = document.createElement("span");
    streakVal.textContent = "0";
    streakTag.appendChild(streakIco);
    streakTag.appendChild(streakVal);

    var scoreTag = document.createElement("span");
    scoreTag.className = "tag ear-stat-pill";
    scoreTag.title = "Correct answers out of attempts";
    var scoreIco = document.createElement("span");
    scoreIco.setAttribute("aria-hidden", "true");
    scoreIco.style.display = "inline-flex";
    scoreIco.innerHTML = safeApi.icon("trophy");
    var scoreVal = document.createElement("span");
    scoreVal.textContent = "0 / 0";
    scoreTag.appendChild(scoreIco);
    scoreTag.appendChild(scoreVal);

    statsWrap.appendChild(streakTag);
    statsWrap.appendChild(scoreTag);

    earControls.appendChild(earModeSeg);
    earControls.appendChild(statsWrap);

    earHeader.appendChild(earTitleWrap);
    earHeader.appendChild(earControls);

    // Exercise Stage
    var earStage = document.createElement("div");
    earStage.className = "ear-stage";

    var listenBtn = document.createElement("button");
    listenBtn.type = "button";
    listenBtn.className = "btn btn-sky btn-duo-hero ear-listen-btn";

    var listenIco = document.createElement("span");
    listenIco.className = "ear-listen-ico";
    listenIco.setAttribute("aria-hidden", "true");
    listenIco.innerHTML = safeApi.icon("speaker");

    var listenCopy = document.createElement("span");
    listenCopy.className = "ear-listen-copy";

    var listenLabel = document.createElement("span");
    listenLabel.className = "ear-listen-label";
    listenLabel.textContent = "TAP TO LISTEN";

    var listenCue = document.createElement("span");
    listenCue.className = "ear-listen-cue";
    listenCue.textContent = "Tap anytime to replay";

    listenCopy.appendChild(listenLabel);
    listenCopy.appendChild(listenCue);
    listenBtn.appendChild(listenIco);
    listenBtn.appendChild(listenCopy);

    var guessGroup = document.createElement("div");
    guessGroup.className = "ear-opts-grid";
    guessGroup.setAttribute("role", "group");
    guessGroup.setAttribute("aria-label", "Choose the tone");

    var feedbackEl = document.createElement("div");
    feedbackEl.className = "banner ear-banner";
    feedbackEl.setAttribute("aria-live", "polite");

    var singlePool = buildSingleQuizPool();
    var earMode = "single";
    var currentPrompt = null;
    var hasListened = false;
    var awaitingNext = false;
    var correctCount = 0;
    var attemptCount = 0;
    var streakCount = 0;
    var chestJustHit = false;
    var listenAnimTimer = null;
    var nudgeTimer = null;
    var guessButtons = [];

    function getPromptWeightKey(item, mode) {
      if (mode === "pairs") {
        return "p:" + pairKey(item.t1, item.t2);
      }
      return "s:" + item.tone;
    }

    function getPromptAnswerKey(item, mode) {
      if (mode === "pairs") {
        return pairKey(item.t1, item.t2);
      }
      return String(item.tone);
    }

    function pickNextPrompt() {
      if (earMode === "pairs") {
        var levelPairs = TONE_PAIRS.filter(function (p) { return p.lv === activeLevel; });
        var pairPool = levelPairs.length ? levelPairs : TONE_PAIRS;
        var pairCandidates = pairPool.length > 1 && currentPrompt
          ? pairPool.filter(function (item) {
              return item !== currentPrompt;
            })
          : pairPool.slice();

        // Pattern-first balanced sampling: group by unique pairKey first so rare patterns
        // (1+3, 3+0) get equal base probability vs dense buckets (2+4), with 3x boost on missed patterns
        var byPattern = Object.create(null);
        var patternKeys = [];
        for (var pi = 0; pi < pairCandidates.length; pi++) {
          var pItem = pairCandidates[pi];
          var pk = pairKey(pItem.t1, pItem.t2);
          if (!byPattern[pk]) {
            byPattern[pk] = [];
            patternKeys.push(pk);
          }
          byPattern[pk].push(pItem);
        }

        var totalPatWeight = 0;
        var patWeights = new Array(patternKeys.length);
        for (var gi = 0; gi < patternKeys.length; gi++) {
          var pwk = "p:" + patternKeys[gi];
          var pw = missCounts[pwk] > 0 ? 3 : 1;
          patWeights[gi] = pw;
          totalPatWeight += pw;
        }

        var pr = Math.random() * totalPatWeight;
        var chosenPattern = patternKeys[patternKeys.length - 1];
        for (var ki = 0; ki < patternKeys.length; ki++) {
          pr -= patWeights[ki];
          if (pr <= 0) {
            chosenPattern = patternKeys[ki];
            break;
          }
        }

        var bucket = byPattern[chosenPattern];
        currentPrompt = bucket[Math.floor(Math.random() * bucket.length)];
        return;
      }

      var pool = singlePool;
      var candidates = pool.length > 1 && currentPrompt
        ? pool.filter(function (item) {
            return item !== currentPrompt;
          })
        : pool.slice();

      // Silent adaptive confusion weighting: missed tones weighted 3x heavier
      var totalWeight = 0;
      var weights = new Array(candidates.length);
      for (var i = 0; i < candidates.length; i++) {
        var wk = getPromptWeightKey(candidates[i], earMode);
        var w = missCounts[wk] > 0 ? 3 : 1;
        weights[i] = w;
        totalWeight += w;
      }

      var r = Math.random() * totalWeight;
      var picked = candidates[candidates.length - 1];
      for (var j = 0; j < candidates.length; j++) {
        r -= weights[j];
        if (r <= 0) {
          picked = candidates[j];
          break;
        }
      }
      currentPrompt = picked;
    }

    function updateProgressBar(step, isHit) {
      var clamped = Math.max(0, Math.min(5, isHit ? 5 : step));
      var pct = (clamped / 5) * 100;
      duoProgFill.style.width = pct + "%";
      duoProg.setAttribute("aria-valuenow", String(clamped));
      chestTxt.textContent = clamped + "/5";
      if (isHit) {
        chestBadge.classList.remove("is-hit");
        void chestBadge.offsetWidth;
        chestBadge.classList.add("is-hit");
      } else {
        chestBadge.classList.remove("is-hit");
      }
    }

    function updateScore() {
      scoreVal.textContent = correctCount + " / " + attemptCount;
      streakVal.textContent = String(streakCount);
    }

    function pulseListenBtn() {
      if (listenAnimTimer) clearTimeout(listenAnimTimer);
      listenBtn.classList.remove("is-playing");
      void listenBtn.offsetWidth;
      listenBtn.classList.add("is-playing");
      listenAnimTimer = setTimeout(function () {
        listenBtn.classList.remove("is-playing");
        listenAnimTimer = null;
      }, 680);
    }

    function nudgeListenBtn() {
      if (nudgeTimer) clearTimeout(nudgeTimer);
      listenBtn.classList.remove("nudge");
      void listenBtn.offsetWidth;
      listenBtn.classList.add("nudge");
      nudgeTimer = setTimeout(function () {
        listenBtn.classList.remove("nudge");
        nudgeTimer = null;
      }, 440);
    }

    function renderIdleBanner(text, variantClass) {
      feedbackEl.className = "banner ear-banner" + (variantClass ? " " + variantClass : "");
      feedbackEl.innerHTML = "";
      var row = document.createElement("div");
      row.className = "ear-idle-row";
      var ico = document.createElement("span");
      ico.setAttribute("aria-hidden", "true");
      ico.style.display = "inline-flex";
      ico.innerHTML = safeApi.icon("speaker");
      var msg = document.createElement("span");
      msg.textContent = text;
      row.appendChild(ico);
      row.appendChild(msg);
      feedbackEl.appendChild(row);
    }

    function renderResultBanner(isRight, isChestHit) {
      feedbackEl.className = "banner " + (isRight ? "ok" : "err") + " ear-banner animate-in";
      feedbackEl.innerHTML = "";

      var row = document.createElement("div");
      row.className = "ear-banner-row";

      var main = document.createElement("div");
      main.className = "ear-banner-main";

      var icoBadge = document.createElement("span");
      icoBadge.className = "ear-banner-ico";
      icoBadge.setAttribute("aria-hidden", "true");
      icoBadge.innerHTML = isRight
        ? safeApi.icon(isChestHit ? "trophy" : "check")
        : safeApi.icon("x");

      var copy = document.createElement("div");
      copy.className = "ear-banner-copy";

      var answerLabel = earMode === "pairs"
        ? formatPairLabel(currentPrompt.t1, currentPrompt.t2)
        : TONE_META[currentPrompt.tone].label;

      var headline = document.createElement("div");
      headline.className = "ear-banner-title";
      if (isRight) {
        headline.textContent = isChestHit
          ? "Streak Chest unlocked! " + streakCount + " in a row"
          : "Correct!";
      } else {
        headline.textContent = "Not quite — that was " + answerLabel;
      }

      var detail = document.createElement("div");
      detail.className = "ear-banner-detail";

      var colored = safeApi.colorize(currentPrompt.hanzi, currentPrompt.pinyin);
      var promptSnapshot = currentPrompt;
      var wordChip = document.createElement("button");
      wordChip.type = "button";
      wordChip.className = "ear-word-chip";
      wordChip.title = "Replay " + promptSnapshot.hanzi;
      wordChip.innerHTML =
        safeApi.icon("speaker") +
        "<span>" + colored.hanziHtml + "</span>" +
        "<span>(" + colored.pinyinHtml + ")</span>";
      wordChip.addEventListener("click", function () {
        safeApi.haptic("tap");
        safeApi.speak(promptSnapshot.speakText || promptSnapshot.hanzi);
      });

      var meaningTxt = document.createElement("span");
      meaningTxt.textContent = "— " + currentPrompt.meaning + " · " + answerLabel;

      detail.appendChild(wordChip);
      detail.appendChild(meaningTxt);

      copy.appendChild(headline);
      copy.appendChild(detail);
      main.appendChild(icoBadge);
      main.appendChild(copy);

      var nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "btn " + (isRight ? "btn-primary" : "btn-sky") + " ear-next-btn";
      nextBtn.innerHTML = "<span>NEXT SOUND</span>" + safeApi.icon("arrowRight");
      nextBtn.addEventListener("click", function () {
        startOrReplay(true);
      });

      row.appendChild(main);
      row.appendChild(nextBtn);
      feedbackEl.appendChild(row);
    }

    function handleGuess(chosenKey, btn) {
      if (awaitingNext) return;
      if (!hasListened || !currentPrompt) {
        safeApi.haptic("tap");
        nudgeListenBtn();
        renderIdleBanner(
          earMode === "pairs"
            ? "Tap TAP TO LISTEN first so you can hear the tone pair."
            : "Tap TAP TO LISTEN first so you can hear the tone.",
          "warn"
        );
        return;
      }

      attemptCount += 1;
      awaitingNext = true;

      var correctKey = getPromptAnswerKey(currentPrompt, earMode);
      var weightKey = getPromptWeightKey(currentPrompt, earMode);
      var isRight = chosenKey === correctKey;
      missCounts = loadMissCounts();

      if (isRight) {
        correctCount += 1;
        streakCount += 1;
        safeApi.trackQuest("tones", 1);
        if (missCounts[weightKey] > 0) {
          missCounts[weightKey] -= 1;
          if (missCounts[weightKey] <= 0) delete missCounts[weightKey];
          saveMissCounts();
          updateWeakChipBadge();
          if (activeSetKey === "pairs" && pairPatternFilter === "weak") {
            renderToneCards();
          }
        }

        guessButtons.forEach(function (gBtn) {
          if (gBtn === btn) {
            gBtn.classList.add("correct");
          } else {
            gBtn.classList.add("dimmed");
          }
        });

        var isChestHit = streakCount > 0 && streakCount % 5 === 0;
        var barStep = isChestHit ? 5 : streakCount % 5;
        chestJustHit = isChestHit;
        updateProgressBar(barStep, isChestHit);
        renderResultBanner(true, isChestHit);

        if (isChestHit) {
          safeApi.haptic("celebrate");
          safeApi.playSfx("win");
          safeApi.earnXp(25, "+25 XP · CHEST!", chestBadge);
          safeApi.burstConfetti();
          safeApi.showToast(streakCount + " in a row! Streak Chest unlocked!");
        } else {
          safeApi.haptic("ok");
          safeApi.playSfx("ok");
          var pts = earMode === "pairs" ? 10 : 8;
          safeApi.earnXp(pts, "+" + pts + " XP", btn);
        }
      } else {
        streakCount = 0;
        chestJustHit = false;
        missCounts[weightKey] = Math.min(10, (missCounts[weightKey] || 0) + 1);
        saveMissCounts();
        updateWeakChipBadge();
        if (activeSetKey === "pairs" && pairPatternFilter === "weak") {
          renderToneCards();
        }
        safeApi.haptic("err");
        safeApi.playSfx("err");
        updateProgressBar(0, false);

        guessButtons.forEach(function (gBtn) {
          if (gBtn === btn) {
            gBtn.classList.add("wrong");
          } else if (gBtn.dataset.optKey === correctKey) {
            gBtn.classList.add("correct");
          } else {
            gBtn.classList.add("dimmed");
          }
        });

        renderResultBanner(false, false);
      }

      listenCue.textContent = "Tap for next sound";
      updateScore();
    }

    function renderGuessOptions() {
      guessGroup.innerHTML = "";
      guessButtons = [];

      if (earMode === "single") {
        guessGroup.setAttribute("aria-label", "Choose the tone");
        SINGLE_GUESS_OPTIONS.forEach(function (opt) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "btn duo-opt-btn t" + opt.tone + (opt.wide ? " ear-opt-wide" : "");
          if (opt.wide) {
            btn.style.gridColumn = "1 / -1";
            btn.style.minHeight = "46px";
            btn.style.padding = "8px 14px";
          }
          btn.dataset.optKey = opt.key;
          btn.setAttribute("data-tone", String(opt.tone));
          btn.setAttribute("aria-label", opt.label);

          var markEl = document.createElement("span");
          markEl.className = "duo-opt-mark";
          markEl.setAttribute("aria-hidden", "true");
          if (opt.tone === 0) {
            markEl.style.transform = "none";
          }
          markEl.textContent = opt.mark;

          var labelEl = document.createElement("span");
          labelEl.className = "duo-opt-label";
          labelEl.textContent = opt.label;

          btn.appendChild(markEl);
          btn.appendChild(labelEl);

          btn.addEventListener("click", function () {
            handleGuess(opt.key, btn);
          });

          guessButtons.push(btn);
          guessGroup.appendChild(btn);
        });
      } else {
        guessGroup.setAttribute("aria-label", "Choose the tone pair");
        var pairOpts = buildPairOptions(currentPrompt);
        pairOpts.forEach(function (opt) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "btn duo-opt-btn ear-pair-opt";
          btn.dataset.optKey = opt.key;
          btn.setAttribute("aria-label", "Tones " + opt.label);

          var markEl = document.createElement("span");
          markEl.className = "duo-opt-mark ear-pair-mark";
          markEl.setAttribute("aria-hidden", "true");
          markEl.innerHTML =
            '<span class="t' + opt.t1 + '">' + TONE_META[opt.t1].mark + "</span>" +
            '<span class="muted"> </span>' +
            '<span class="t' + opt.t2 + '">' + TONE_META[opt.t2].mark + "</span>";

          var labelEl = document.createElement("span");
          labelEl.className = "duo-opt-label";
          labelEl.textContent = opt.label;

          btn.appendChild(markEl);
          btn.appendChild(labelEl);

          btn.addEventListener("click", function () {
            handleGuess(opt.key, btn);
          });

          guessButtons.push(btn);
          guessGroup.appendChild(btn);
        });
      }
    }

    function prepareNextRound() {
      if (chestJustHit) {
        chestJustHit = false;
        updateProgressBar(0, false);
      }
      pickNextPrompt();
      awaitingNext = false;
      renderGuessOptions();
    }

    function startOrReplay(forceAdvance) {
      safeApi.haptic("tap");
      if (!currentPrompt || awaitingNext || forceAdvance) {
        prepareNextRound();
      }
      hasListened = true;
      listenCue.textContent = "Tap again to replay";
      pulseListenBtn();
      renderIdleBanner(
        earMode === "pairs"
          ? "Listening — pick the tone pair you hear, or tap again to replay."
          : "Listening — pick the tone you hear, or tap again to replay."
      );
      safeApi.speak(currentPrompt.speakText || currentPrompt.hanzi);
    }

    function setEarMode(nextMode) {
      if (earMode === nextMode) return;
      safeApi.haptic("tap");
      safeApi.stopAudio();
      earMode = nextMode;

      singleModeBtn.classList.toggle("active", earMode === "single");
      singleModeBtn.setAttribute("aria-selected", earMode === "single" ? "true" : "false");
      pairsModeBtn.classList.toggle("active", earMode === "pairs");
      pairsModeBtn.setAttribute("aria-selected", earMode === "pairs" ? "true" : "false");

      earSub.textContent =
        earMode === "pairs"
          ? "Listen to two-syllable pairs. 5 in a row unlocks the Streak Chest."
          : "Listen and identify the tone. 5 in a row unlocks the Streak Chest.";

      hasListened = false;
      currentPrompt = null;
      listenCue.textContent = "Tap anytime to replay";
      prepareNextRound();
      renderIdleBanner(
        earMode === "pairs"
          ? "Tap TAP TO LISTEN to hear a tone pair, then pick its combo."
          : "Tap TAP TO LISTEN to hear a syllable, then pick its tone."
      );
    }

    singleModeBtn.addEventListener("click", function () {
      setEarMode("single");
    });

    pairsModeBtn.addEventListener("click", function () {
      setEarMode("pairs");
    });

    listenBtn.addEventListener("click", function () {
      startOrReplay(false);
    });

    prepareNextRound();
    renderIdleBanner("Tap TAP TO LISTEN to hear a syllable, then pick its tone.");

    earStage.appendChild(listenBtn);
    earStage.appendChild(guessGroup);
    earStage.appendChild(feedbackEl);

    earCard.appendChild(progRow);
    earCard.appendChild(earHeader);
    earCard.appendChild(earStage);

    root.appendChild(toneCardWrap);
    root.appendChild(earCard);

    var lastMissSig = JSON.stringify(missCounts);
    function pause() {
      if (listenAnimTimer) { clearTimeout(listenAnimTimer); listenAnimTimer = null; }
      if (nudgeTimer) { clearTimeout(nudgeTimer); nudgeTimer = null; }
      listenBtn.classList.remove("is-playing", "nudge");
    }

    function refresh() {
      missCounts = loadMissCounts();
      var nextSig = JSON.stringify(missCounts);
      if (nextSig !== lastMissSig) {
        lastMissSig = nextSig;
        updateWeakChipBadge();
        if (activeSetKey === "pairs") {
          renderToneCards();
        }
      }
    }

    return {
      refresh: refresh,
      pause: pause,
      setLevel: function (lv) {
        missCounts = loadMissCounts();
        var nextLv = normalizeLevel(lv);
        if (nextLv === activeLevel) {
          updateWeakChipBadge();
          if (activeSetKey === "pairs") renderToneCards();
          return;
        }
        safeApi.stopAudio();
        activeLevel = nextLv;
        pairLevelFilter = activeLevel === 3 && lv3Count > 0
          ? "3"
          : (activeLevel === 2 && lv2Count > 0 ? "2" : "1");
        syncLevelChips();
        updateWeakChipBadge();
        if (activeSetKey === "pairs") renderToneCards();
        if (earMode === "pairs") {
          currentPrompt = null;
          hasListened = false;
          listenCue.textContent = "Tap anytime to replay";
          prepareNextRound();
          renderIdleBanner("Tap TAP TO LISTEN to hear an HSK " + activeLevel + " tone pair, then pick its combo.");
        }
      }
    };
  };
})();
