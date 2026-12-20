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

  var TONE_PAIRS = [
    { t1: 1, t2: 1, hanzi: "飞机", pinyin: "fēijī", meaning: "airplane" },
    { t1: 1, t2: 2, hanzi: "中国", pinyin: "Zhōngguó", meaning: "China" },
    { t1: 1, t2: 3, hanzi: "喝水", pinyin: "hē shuǐ", meaning: "drink water" },
    { t1: 1, t2: 4, hanzi: "高兴", pinyin: "gāoxìng", meaning: "happy" },
    { t1: 2, t2: 1, hanzi: "明天", pinyin: "míngtiān", meaning: "tomorrow" },
    { t1: 2, t2: 2, hanzi: "学习", pinyin: "xuéxí", meaning: "study" },
    { t1: 2, t2: 3, hanzi: "苹果", pinyin: "píngguǒ", meaning: "apple" },
    { t1: 2, t2: 4, hanzi: "学校", pinyin: "xuéxiào", meaning: "school" },
    { t1: 3, t2: 1, hanzi: "老师", pinyin: "lǎoshī", meaning: "teacher" },
    { t1: 3, t2: 2, hanzi: "女儿", pinyin: "nǚ'ér", meaning: "daughter" },
    { t1: 3, t2: 3, hanzi: "你好", pinyin: "nǐ hǎo", meaning: "hello (spoken 2+3)" },
    { t1: 3, t2: 4, hanzi: "写字", pinyin: "xiězì", meaning: "write" },
    { t1: 4, t2: 1, hanzi: "面包", pinyin: "miànbāo", meaning: "bread" },
    { t1: 4, t2: 2, hanzi: "去年", pinyin: "qùnián", meaning: "last year" },
    { t1: 4, t2: 3, hanzi: "电脑", pinyin: "diànnǎo", meaning: "computer" },
    { t1: 4, t2: 4, hanzi: "再见", pinyin: "zàijiàn", meaning: "goodbye" }
  ];

  var TONE_META = {
    1: { title: "1st · Flat ˉ", short: "1 Flat", label: "1st Flat", mark: "ˉ", stroke: "var(--tone1)" },
    2: { title: "2nd · Rising ˊ", short: "2 Rising", label: "2nd Rising", mark: "ˊ", stroke: "var(--tone2)" },
    3: { title: "3rd · Dipping ˇ", short: "3 Dipping", label: "3rd Dipping", mark: "ˇ", stroke: "var(--tone3)" },
    4: { title: "4th · Falling ˋ", short: "4 Falling", label: "4th Falling", mark: "ˋ", stroke: "var(--tone4)" },
    0: { title: "Neutral · Light", short: "0 Neutral", label: "Neutral", mark: "·", stroke: "var(--tone0)" }
  };

  var GUESS_OPTIONS = [
    { tone: 1, mark: "ˉ", label: "1st Flat" },
    { tone: 2, mark: "ˊ", label: "2nd Rising" },
    { tone: 3, mark: "ˇ", label: "3rd Dipping" },
    { tone: 4, mark: "ˋ", label: "4th Falling" }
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

  function ensureBaseStyles() {
    if (document.getElementById("tones-duo-base")) return;
    var style = document.createElement("style");
    style.id = "tones-duo-base";
    style.textContent =
      ":where(.tone-card[data-tone] .tag, .pair-tag){background:var(--soft);}" +
      ".tone-speak-hint{display:inline-flex;align-items:center;justify-content:center;opacity:0.46;flex-shrink:0;transition:opacity 0.2s ease,transform 0.25s var(--spring,ease);}" +
      ".tone-speak-hint svg{width:15px;height:15px;}" +
      ".tone-card:hover .tone-speak-hint,.tone-card.playing .tone-speak-hint{opacity:1;transform:scale(1.12);}" +
      ".ear-prog-row{display:flex;align-items:center;gap:12px;margin-bottom:16px;}" +
      ":where(.duo-prog){flex:1;height:14px;border-radius:999px;background:var(--soft);overflow:hidden;position:relative;}" +
      ":where(.duo-prog-fill){height:100%;width:0%;border-radius:999px;background:linear-gradient(90deg,#58cc02,#7ce028);transition:width 0.45s var(--spring,cubic-bezier(0.34,1.38,0.64,1));position:relative;}" +
      ":where(.duo-prog-fill)::after{content:'';position:absolute;left:8px;right:8px;top:3px;height:4px;border-radius:999px;background:rgba(255,255,255,0.38);pointer-events:none;}" +
      ".ear-chest{display:inline-flex;align-items:center;gap:5px;padding:5px 11px;border-radius:999px;font-size:12px;font-weight:800;background:var(--gold-soft);color:var(--gold);border:1px solid transparent;flex-shrink:0;transition:transform 0.35s var(--spring,ease),background 0.25s ease,color 0.25s ease,box-shadow 0.25s ease;}" +
      ".ear-chest svg{width:15px;height:15px;flex-shrink:0;}" +
      ".ear-chest.is-hit{background:var(--gold);color:#fff;box-shadow:0 6px 16px rgba(255,150,0,0.28);animation:tonesChestPop 0.55s var(--spring,ease);}" +
      ".ear-stats{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;}" +
      ".ear-stat-pill{display:inline-flex;align-items:center;gap:5px;}" +
      ".ear-stat-pill svg{width:14px;height:14px;flex-shrink:0;}" +
      ".ear-stage{display:flex;flex-direction:column;gap:14px;margin-top:16px;}" +
      ":where(.btn-sky){background:#1cb0f6;border:1px solid #1cb0f6;color:#fff;box-shadow:0 4px 0 #1899d6;}" +
      ":where(.btn-sky:hover){background:#27b9ff;border-color:#27b9ff;color:#fff;}" +
      ":where(.btn-sky:active){transform:translateY(3px);box-shadow:0 1px 0 #1899d6;}" +
      ":where(.btn-duo-hero){width:100%;min-height:62px;padding:13px 20px;border-radius:18px;display:inline-flex;align-items:center;justify-content:center;gap:12px;font-size:15px;font-weight:800;letter-spacing:0.04em;}" +
      ".ear-listen-ico{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:12px;background:rgba(255,255,255,0.2);flex-shrink:0;}" +
      ".ear-listen-ico svg{width:20px;height:20px;}" +
      ".ear-listen-copy{display:flex;flex-direction:column;align-items:flex-start;line-height:1.18;text-align:left;}" +
      ".ear-listen-label{font-size:15px;font-weight:800;letter-spacing:0.05em;}" +
      ".ear-listen-cue{font-size:11.5px;font-weight:700;opacity:0.88;letter-spacing:0.01em;margin-top:2px;}" +
      ".ear-listen-btn.is-playing .ear-listen-ico{animation:tonesEarPulse 0.65s ease;}" +
      ".ear-listen-btn.nudge{animation:tonesNudge 0.42s ease;}" +
      ".ear-opts-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;}" +
      ":where(.duo-opt-btn){display:flex;align-items:center;justify-content:center;gap:10px;min-height:56px;padding:12px 14px;border-radius:16px;border:2px solid var(--border-hi);background:var(--solid);box-shadow:0 3px 0 var(--border-hi);font-size:14.5px;font-weight:800;cursor:pointer;transition:transform 0.16s var(--spring,ease),border-color 0.2s ease,background 0.2s ease,box-shadow 0.16s ease,opacity 0.2s ease;}" +
      ":where(.duo-opt-btn:active){transform:translateY(2px);box-shadow:0 1px 0 var(--border-hi);}" +
      ".duo-opt-mark{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:10px;background:var(--soft);font-size:24px;font-weight:800;line-height:1;padding-top:6px;flex-shrink:0;}" +
      ".duo-opt-label{font-weight:800;letter-spacing:-0.01em;white-space:nowrap;}" +
      ":where(.duo-opt-btn.correct){background:var(--primary-soft);border-color:var(--primary);color:var(--primary);box-shadow:0 3px 0 var(--primary);}" +
      ":where(.duo-opt-btn.wrong){background:var(--accent-soft);border-color:var(--accent);color:var(--accent);box-shadow:0 3px 0 var(--accent);animation:tonesOptShake 0.32s ease;}" +
      ".duo-opt-btn.dimmed{opacity:0.5;}" +
      ".ear-banner{margin-top:0;}" +
      ".ear-banner.animate-in{animation:tonesBannerIn 0.3s var(--spring,ease) both;}" +
      ":where(.banner.err){background:var(--accent-soft);border-color:var(--accent);color:var(--accent);}" +
      ".ear-banner-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;}" +
      ".ear-banner-main{display:flex;align-items:center;gap:11px;min-width:0;flex:1;}" +
      ".ear-banner-ico{width:34px;height:34px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;background:rgba(255,255,255,0.55);flex-shrink:0;}" +
      "body.dark .ear-banner-ico{background:rgba(0,0,0,0.22);}" +
      ".ear-banner-ico svg{width:18px;height:18px;}" +
      ".ear-banner-copy{display:flex;flex-direction:column;gap:3px;min-width:0;}" +
      ".ear-banner-title{font-size:14.5px;font-weight:800;line-height:1.25;}" +
      ".ear-banner-detail{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:13.5px;font-weight:600;color:var(--text);}" +
      ".ear-word-chip{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;border:1px solid var(--border-hi);background:var(--solid);color:var(--text);font-size:14px;font-weight:800;cursor:pointer;transition:transform 0.18s var(--spring,ease),border-color 0.2s ease;}" +
      ".ear-word-chip:hover{border-color:currentColor;transform:translateY(-1px);}" +
      ".ear-word-chip:active{transform:scale(0.96);}" +
      ".ear-word-chip svg{width:13px;height:13px;opacity:0.75;}" +
      ".ear-next-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:10px 16px;border-radius:14px;font-size:13px;font-weight:800;letter-spacing:0.04em;flex-shrink:0;}" +
      ".ear-next-btn svg{width:15px;height:15px;}" +
      ".ear-idle-row{display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:600;}" +
      ".ear-idle-row svg{width:16px;height:16px;flex-shrink:0;opacity:0.8;}" +
      "@media(max-width:680px){" +
      ".duo-opt-btn{padding:11px 10px;gap:7px;font-size:13.5px;min-height:54px;}" +
      ".duo-opt-mark{width:26px;height:26px;font-size:21px;padding-top:5px;}" +
      ".ear-next-btn{width:100%;}" +
      "}" +
      "@keyframes tonesEarPulse{0%{transform:scale(1);}35%{transform:scale(1.16);}70%{transform:scale(0.95);}100%{transform:scale(1);}}" +
      "@keyframes tonesChestPop{0%{transform:scale(1);}35%{transform:scale(1.2) rotate(-5deg);}65%{transform:scale(0.95) rotate(3deg);}100%{transform:scale(1) rotate(0);}}" +
      "@keyframes tonesNudge{0%,100%{transform:translateX(0);}25%{transform:translateX(-4px);}55%{transform:translateX(4px);}80%{transform:translateX(-2px);}}" +
      "@keyframes tonesBannerIn{from{opacity:0;transform:translateY(6px) scale(0.99);}to{opacity:1;transform:translateY(0) scale(1);}}" +
      "@keyframes tonesOptShake{0%,100%{transform:translateX(0);}25%{transform:translateX(-5px);}75%{transform:translateX(5px);}}";

    if (document.head.firstChild) {
      document.head.insertBefore(style, document.head.firstChild);
    } else {
      document.head.appendChild(style);
    }
  }

  function resolveIcon(api, name) {
    if (api && api.icons) {
      var val = api.icons[name];
      if (typeof val === "string" && val) return val;
      if (typeof val === "function") return val();
    }
    return FALLBACK_ICONS[name] || "";
  }

  function tonePathD(tone, x0, x1) {
    var w = x1 - x0;
    var p = function (r) {
      return (x0 + w * r).toFixed(1);
    };
    if (tone === 1) return "M " + x0 + " 15 L " + x1 + " 15";
    if (tone === 2) return "M " + x0 + " 36 Q " + p(0.52) + " 32 " + x1 + " 15";
    if (tone === 3) {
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

  function createPairSvg(t1, t2) {
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 120 64");
    svg.setAttribute("class", "tone-svg");
    svg.style.height = "44px";
    svg.setAttribute("aria-hidden", "true");

    appendGuideLines(svg);
    appendTonePath(svg, t1, 12, 54, "orb-1");
    appendTonePath(svg, t2, 66, 108, "orb-2");

    return svg;
  }

  function animateToneOrbs(cardEl) {
    var paths = cardEl.querySelectorAll(".tone-path");
    var orbs = cardEl.querySelectorAll(".tone-orb");
    if (!paths.length || !orbs.length) return;
    var isPair = paths.length >= 2 && orbs.length >= 2;
    var segDur = isPair ? 340 : 620;
    var start = performance.now();

    function step(now) {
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
        if (t < 1) requestAnimationFrame(step);
        else orbs[0].setAttribute("r", "4.2");
      } else {
        if (elapsed <= segDur) {
          var t1 = Math.min(1, elapsed / segDur);
          try {
            var p1 = paths[0].getPointAtLength(t1 * paths[0].getTotalLength());
            orbs[0].setAttribute("cx", p1.x.toFixed(1));
            orbs[0].setAttribute("cy", p1.y.toFixed(1));
            orbs[0].setAttribute("r", (4.0 + Math.sin(t1 * Math.PI) * 2.2).toFixed(1));
          } catch (_) {}
          requestAnimationFrame(step);
        } else {
          orbs[0].setAttribute("r", "3.8");
          var t2 = Math.min(1, (elapsed - segDur) / segDur);
          try {
            var p2 = paths[1].getPointAtLength(t2 * paths[1].getTotalLength());
            orbs[1].setAttribute("cx", p2.x.toFixed(1));
            orbs[1].setAttribute("cy", p2.y.toFixed(1));
            orbs[1].setAttribute("r", (4.0 + Math.sin(t2 * Math.PI) * 2.2).toFixed(1));
          } catch (_) {}
          if (t2 < 1) requestAnimationFrame(step);
          else orbs[1].setAttribute("r", "3.8");
        }
      }
    }
    requestAnimationFrame(step);
  }

  function buildQuizPool() {
    var pool = [];
    Object.keys(SYLLABLE_SETS).forEach(function (key) {
      SYLLABLE_SETS[key].tones.forEach(function (entry) {
        if (entry.tone >= 1 && entry.tone <= 4) {
          pool.push(entry);
        }
      });
    });
    return pool;
  }

  function fallbackColorize(hanzi, pinyin) {
    var esc = function (s) {
      return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    };
    return { hanziHtml: esc(hanzi), pinyinHtml: esc(pinyin), tones: [] };
  }

  window.initTonesModule = function (root, api) {
    if (!root) return;
    ensureBaseStyles();

    var safeApi = {
      speak: api && typeof api.speak === "function" ? api.speak : function () {},
      showToast: api && typeof api.showToast === "function" ? api.showToast : function () {},
      burstConfetti: api && typeof api.burstConfetti === "function" ? api.burstConfetti : function () {},
      colorize: api && typeof api.colorize === "function" ? api.colorize : fallbackColorize,
      haptic: function (kind) {
        if (api && typeof api.haptic === "function") {
          api.haptic(kind);
        }
      },
      earnXp: function (pts, label, el) {
        if (api && typeof api.earnXp === "function") {
          api.earnXp(pts, label, el);
        }
      },
      icon: function (name) {
        return resolveIcon(api, name);
      }
    };

    root.innerHTML = "";

    var activeSetKey = "ma";
    var playTimers = new WeakMap();

    /* ---------- Card 1: The 4 Tones ---------- */
    var toneCardWrap = document.createElement("section");
    toneCardWrap.className = "card";

    var headerRow = document.createElement("div");
    headerRow.className = "row";

    var headerLeft = document.createElement("div");
    var titleEl = document.createElement("h2");
    titleEl.textContent = "The 4 Tones";

    var legendEl = document.createElement("div");
    legendEl.className = "tone-legend";
    legendEl.style.gap = "6px";
    legendEl.style.margin = "2px 0 4px";
    [1, 2, 3, 4].forEach(function (t, idx) {
      if (idx > 0) {
        var sep = document.createElement("span");
        sep.className = "muted";
        sep.setAttribute("aria-hidden", "true");
        sep.textContent = "·";
        legendEl.appendChild(sep);
      }
      var item = document.createElement("span");
      item.className = "t" + t;
      item.textContent = TONE_META[t].short;
      legendEl.appendChild(item);
    });

    var subEl = document.createElement("p");
    subEl.className = "small muted";
    subEl.style.margin = "0";
    subEl.textContent = "Tap any card to hear the pitch contour and watch it draw.";

    headerLeft.appendChild(titleEl);
    headerLeft.appendChild(subEl);
    subEl.style.display = "none";

    var segEl = document.createElement("div");
    segEl.className = "seg";
    segEl.setAttribute("role", "tablist");
    segEl.setAttribute("aria-label", "Syllable set");

    var gridEl = document.createElement("div");
    gridEl.className = "grid-5";
    gridEl.style.marginTop = "16px";

    var lastToneXpAt = 0;
    function triggerToneCard(cardEl, hanzi) {
      safeApi.haptic("tap");

      var prev = gridEl.querySelector(".tone-card.playing");
      if (prev && prev !== cardEl) {
        prev.classList.remove("playing");
      }
      var existingTimer = playTimers.get(cardEl);
      if (existingTimer) {
        clearTimeout(existingTimer);
      }
      cardEl.classList.remove("playing");
      void cardEl.offsetWidth;
      cardEl.classList.add("playing");
      animateToneOrbs(cardEl);

      var timer = setTimeout(function () {
        cardEl.classList.remove("playing");
        playTimers.delete(cardEl);
      }, 820);
      playTimers.set(cardEl, timer);

      var now = Date.now();
      if (now - lastToneXpAt > 1600) {
        lastToneXpAt = now;
        safeApi.earnXp(2, "+2 XP", cardEl);
      }

      safeApi.speak(hanzi);
    }

    function bindTileActivation(tile, hanzi) {
      tile.addEventListener("click", function () {
        triggerToneCard(tile, hanzi);
      });
      tile.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          triggerToneCard(tile, hanzi);
        }
      });
    }

    function renderSingleToneGrid() {
      gridEl.className = "grid-5";
      gridEl.style.marginTop = "16px";
      subEl.textContent = "Tap any card to hear the pitch contour and watch it draw.";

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

        bindTileActivation(tile, item.speakText || item.hanzi);
        gridEl.appendChild(tile);
      });
    }

    function renderPairGrid() {
      gridEl.className = "pair-grid";
      gridEl.style.marginTop = "";
      subEl.textContent = "Tap any HSK 1 pair to hear how two tones flow together.";

      TONE_PAIRS.forEach(function (item, idx) {
        var tile = document.createElement("div");
        tile.className = "tile tone-card pair-card card-pop";
        tile.style.setProperty("--stagger", String(Math.min(idx, 10)));
        tile.setAttribute("role", "button");
        tile.setAttribute("tabindex", "0");
        tile.setAttribute(
          "aria-label",
          "Tones " + item.t1 + " + " + item.t2 + ", " + item.hanzi + " (" + item.pinyin + "), " + item.meaning
        );

        var topRow = document.createElement("div");
        topRow.className = "row";

        var badge = document.createElement("div");
        badge.className = "tag pair-tag";
        var b1 = document.createElement("span");
        b1.className = "t" + item.t1;
        b1.textContent = String(item.t1);
        var bPlus = document.createElement("span");
        bPlus.className = "muted";
        bPlus.textContent = " + ";
        var b2 = document.createElement("span");
        b2.className = "t" + item.t2;
        b2.textContent = String(item.t2);
        badge.appendChild(b1);
        badge.appendChild(bPlus);
        badge.appendChild(b2);

        var speakCue = document.createElement("span");
        speakCue.className = "tone-speak-hint muted";
        speakCue.setAttribute("aria-hidden", "true");
        speakCue.innerHTML = safeApi.icon("speaker");

        topRow.appendChild(badge);
        topRow.appendChild(speakCue);

        var svg = createPairSvg(item.t1, item.t2);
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

        bindTileActivation(tile, item.speakText || item.hanzi);
        gridEl.appendChild(tile);
      });
    }

    function renderToneCards() {
      gridEl.innerHTML = "";
      if (activeSetKey === "pairs") {
        renderPairGrid();
      } else {
        renderSingleToneGrid();
      }
    }

    var segOptions = Object.keys(SYLLABLE_SETS).map(function (key) {
      return { key: key, label: SYLLABLE_SETS[key].label };
    });
    segOptions.push({ key: "pairs", label: "Pairs (16)" });

    segOptions.forEach(function (opt) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", opt.key === activeSetKey ? "true" : "false");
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
    toneCardWrap.appendChild(gridEl);
    renderToneCards();

    /* ---------- Card 2: Ear Check (Duolingo Listening Exercise) ---------- */
    var earCard = document.createElement("section");
    earCard.className = "card ear-card";

    // Glossy 5-step Streak Chest progress bar right at top of Ear Check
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
    chestBadge.title = "Fill 5 correct tones to unlock a Streak Chest celebration";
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

    // Header Row
    var earHeader = document.createElement("div");
    earHeader.className = "row";

    var earTitleWrap = document.createElement("div");
    var earTitle = document.createElement("h2");
    earTitle.textContent = "Ear Check";
    var earSub = document.createElement("p");
    earSub.className = "small muted";
    earSub.style.margin = "0";
    earSub.textContent = "Listen and identify the tone. Fill 5 steps for a Streak Chest.";
    earTitleWrap.appendChild(earTitle);
    earTitleWrap.appendChild(earSub);

    var statsWrap = document.createElement("div");
    statsWrap.className = "ear-stats";

    var streakTag = document.createElement("span");
    streakTag.className = "tag gold ear-stat-pill";
    streakTag.title = "Current tone streak";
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

    earHeader.appendChild(earTitleWrap);
    earHeader.appendChild(statsWrap);

    // Exercise Stage
    var earStage = document.createElement("div");
    earStage.className = "ear-stage";

    // Big chunky Sky Blue Listen CTA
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

    // 2x2 Tactile Pushable Tone Option Buttons
    var guessGroup = document.createElement("div");
    guessGroup.className = "ear-opts-grid";
    guessGroup.setAttribute("role", "group");
    guessGroup.setAttribute("aria-label", "Choose the tone");

    // Tactile Feedback Banner
    var feedbackEl = document.createElement("div");
    feedbackEl.className = "banner ear-banner";
    feedbackEl.setAttribute("aria-live", "polite");

    var pool = buildQuizPool();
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

    function pickNextPrompt() {
      var next = pool[Math.floor(Math.random() * pool.length)];
      if (pool.length > 1 && currentPrompt) {
        while (next === currentPrompt) {
          next = pool[Math.floor(Math.random() * pool.length)];
        }
      }
      currentPrompt = next;
    }

    function resetGuessButtons() {
      guessButtons.forEach(function (btn) {
        btn.classList.remove("correct", "wrong", "dimmed");
        btn.disabled = false;
      });
    }

    function updateProgressBar(step, isHit) {
      var pct = isHit ? 100 : (step / 5) * 100;
      duoProgFill.style.width = pct + "%";
      duoProg.setAttribute("aria-valuenow", String(isHit ? 5 : step));
      chestTxt.textContent = (isHit ? 5 : step) + "/5";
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

      var headline = document.createElement("div");
      headline.className = "ear-banner-title";
      if (isRight) {
        headline.textContent = isChestHit
          ? "Streak Chest unlocked! " + correctCount + " tones correct"
          : "Correct!";
      } else {
        headline.textContent = "Not quite — that was " + TONE_META[currentPrompt.tone].label;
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
        safeApi.speak(promptSnapshot.hanzi);
      });

      var meaningTxt = document.createElement("span");
      meaningTxt.textContent =
        "— " + currentPrompt.meaning + " · " + TONE_META[currentPrompt.tone].label;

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

    function prepareNextRound() {
      if (chestJustHit) {
        chestJustHit = false;
        updateProgressBar(0, false);
      }
      pickNextPrompt();
      awaitingNext = false;
      resetGuessButtons();
    }

    function startOrReplay(forceAdvance) {
      safeApi.haptic("tap");
      if (!currentPrompt || awaitingNext || forceAdvance) {
        prepareNextRound();
      }
      hasListened = true;
      listenCue.textContent = "Tap again to replay";
      pulseListenBtn();
      renderIdleBanner("Listening — pick the tone you hear, or tap again to replay.");
      safeApi.speak(currentPrompt.hanzi);
    }

    listenBtn.addEventListener("click", function () {
      startOrReplay(false);
    });

    GUESS_OPTIONS.forEach(function (opt) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn duo-opt-btn t" + opt.tone;
      btn.setAttribute("data-tone", String(opt.tone));
      btn.setAttribute("aria-label", opt.label);

      var markEl = document.createElement("span");
      markEl.className = "duo-opt-mark";
      markEl.setAttribute("aria-hidden", "true");
      markEl.textContent = opt.mark;

      var labelEl = document.createElement("span");
      labelEl.className = "duo-opt-label";
      labelEl.textContent = opt.label;

      btn.appendChild(markEl);
      btn.appendChild(labelEl);

      btn.addEventListener("click", function () {
        if (awaitingNext) return;
        if (!hasListened || !currentPrompt) {
          safeApi.haptic("tap");
          nudgeListenBtn();
          renderIdleBanner("Tap TAP TO LISTEN first so you can hear the tone.", "warn");
          return;
        }

        attemptCount += 1;
        awaitingNext = true;
        var isRight = opt.tone === currentPrompt.tone;

        if (isRight) {
          correctCount += 1;
          streakCount += 1;
          safeApi.haptic("ok");

          guessButtons.forEach(function (gBtn) {
            if (gBtn === btn) {
              gBtn.classList.add("correct");
            } else {
              gBtn.classList.add("dimmed");
            }
          });

          var isChestHit = correctCount % 5 === 0;
          chestJustHit = isChestHit;
          updateProgressBar(isChestHit ? 5 : correctCount % 5, isChestHit);
          renderResultBanner(true, isChestHit);

          if (isChestHit) {
            safeApi.haptic("celebrate");
            safeApi.earnXp(25, "+25 XP · CHEST!", chestBadge);
            safeApi.burstConfetti();
            safeApi.showToast(correctCount + " tones correct! Streak Chest unlocked!");
          } else {
            safeApi.earnXp(8, "+8 XP", btn);
          }
        } else {
          streakCount = 0;
          safeApi.haptic("err");

          guessButtons.forEach(function (gBtn) {
            if (gBtn === btn) {
              gBtn.classList.add("wrong");
            } else if (Number(gBtn.dataset.tone) === currentPrompt.tone) {
              gBtn.classList.add("correct");
            } else {
              gBtn.classList.add("dimmed");
            }
          });

          renderResultBanner(false, false);
        }

        listenCue.textContent = "Tap for next sound";
        updateScore();
      });

      guessButtons.push(btn);
      guessGroup.appendChild(btn);
    });

    pickNextPrompt();
    renderIdleBanner("Tap TAP TO LISTEN to hear a syllable, then pick its tone.");

    earStage.appendChild(listenBtn);
    earStage.appendChild(guessGroup);
    earStage.appendChild(feedbackEl);

    earCard.appendChild(progRow);
    earCard.appendChild(earHeader);
    earCard.appendChild(earStage);

    root.appendChild(toneCardWrap);
    root.appendChild(earCard);
  };
})();
