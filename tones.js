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
        { tone: 0, hanzi: "吗", pinyin: "ma", meaning: "question particle", hint: "Light & short" }
      ]
    },
    shi: {
      label: "shi",
      tones: [
        { tone: 1, hanzi: "师", pinyin: "shī", meaning: "teacher / master", hint: "55 · High flat" },
        { tone: 2, hanzi: "十", pinyin: "shí", meaning: "ten", hint: "35 · Rising up" },
        { tone: 3, hanzi: "史", pinyin: "shǐ", meaning: "history", hint: "214 · Dip & rise" },
        { tone: 4, hanzi: "是", pinyin: "shì", meaning: "to be / yes", hint: "51 · Sharp drop" },
        { tone: 0, hanzi: "识", pinyin: "shi", meaning: "know (rènshi)", hint: "Light & short" }
      ]
    },
    tang: {
      label: "tang",
      tones: [
        { tone: 1, hanzi: "汤", pinyin: "tāng", meaning: "soup", hint: "55 · High flat" },
        { tone: 2, hanzi: "糖", pinyin: "táng", meaning: "sugar / candy", hint: "35 · Rising up" },
        { tone: 3, hanzi: "躺", pinyin: "tǎng", meaning: "lie down", hint: "214 · Dip & rise" },
        { tone: 4, hanzi: "烫", pinyin: "tàng", meaning: "scalding hot", hint: "51 · Sharp drop" },
        { tone: 0, hanzi: "堂", pinyin: "tang", meaning: "bright (liàngtang)", hint: "Light & short" }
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
    1: { title: "1st · Flat ˉ", short: "1 Flat", stroke: "var(--tone1)" },
    2: { title: "2nd · Rising ˊ", short: "2 Rising", stroke: "var(--tone2)" },
    3: { title: "3rd · Dipping ˇ", short: "3 Dipping", stroke: "var(--tone3)" },
    4: { title: "4th · Falling ˋ", short: "4 Falling", stroke: "var(--tone4)" },
    0: { title: "Neutral · Light", short: "0 Neutral", stroke: "var(--tone0)" }
  };

  var GUESS_OPTIONS = [
    { tone: 1, label: "1st · Flat ˉ" },
    { tone: 2, label: "2nd · Rising ˊ" },
    { tone: 3, label: "3rd · Dipping ˇ" },
    { tone: 4, label: "4th · Falling ˋ" }
  ];

  var SVG_NS = "http://www.w3.org/2000/svg";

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

  function appendTonePath(svg, tone, x0, x1) {
    var path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("class", "tone-path t" + tone);
    path.setAttribute("d", tonePathD(tone, x0, x1));
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", TONE_META[tone].stroke);
    path.setAttribute("stroke-width", "3.5");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    svg.appendChild(path);
  }

  function createSvg(tone) {
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 120 64");
    svg.setAttribute("class", "tone-svg");
    svg.setAttribute("aria-hidden", "true");

    appendGuideLines(svg);
    appendTonePath(svg, tone, 18, 102);

    if (tone === 0) {
      var dot = document.createElementNS(SVG_NS, "circle");
      dot.setAttribute("cx", "60");
      dot.setAttribute("cy", "32");
      dot.setAttribute("r", "3.5");
      dot.setAttribute("fill", "var(--tone0)");
      svg.appendChild(dot);
    }

    return svg;
  }

  function createPairSvg(t1, t2) {
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 120 64");
    svg.setAttribute("class", "tone-svg");
    svg.style.height = "44px";
    svg.setAttribute("aria-hidden", "true");

    appendGuideLines(svg);
    appendTonePath(svg, t1, 12, 54);
    appendTonePath(svg, t2, 66, 108);

    return svg;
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
    var safeApi = {
      speak: api && typeof api.speak === "function" ? api.speak : function () {},
      showToast: api && typeof api.showToast === "function" ? api.showToast : function () {},
      burstConfetti: api && typeof api.burstConfetti === "function" ? api.burstConfetti : function () {},
      colorize: api && typeof api.colorize === "function" ? api.colorize : fallbackColorize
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
    headerLeft.appendChild(legendEl);
    headerLeft.appendChild(subEl);

    var segEl = document.createElement("div");
    segEl.className = "seg";
    segEl.setAttribute("role", "tablist");
    segEl.setAttribute("aria-label", "Syllable set");

    var gridEl = document.createElement("div");
    gridEl.className = "grid-5";
    gridEl.style.marginTop = "16px";

    function triggerToneCard(cardEl, hanzi) {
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

      var timer = setTimeout(function () {
        cardEl.classList.remove("playing");
        playTimers.delete(cardEl);
      }, 820);
      playTimers.set(cardEl, timer);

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
      set.tones.forEach(function (item) {
        var tile = document.createElement("div");
        tile.className = "tile tone-card";
        tile.setAttribute("role", "button");
        tile.setAttribute("tabindex", "0");
        tile.setAttribute(
          "aria-label",
          TONE_META[item.tone].title + ", " + item.hanzi + " (" + item.pinyin + "), " + item.meaning
        );

        var topTag = document.createElement("div");
        topTag.className = "row";
        var toneTag = document.createElement("span");
        toneTag.className = "tag t" + item.tone;
        toneTag.style.background = "var(--soft)";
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

        bindTileActivation(tile, item.hanzi);
        gridEl.appendChild(tile);
      });
    }

    function renderPairGrid() {
      gridEl.className = "pair-grid";
      gridEl.style.marginTop = "";
      subEl.textContent = "Tap any HSK 1 pair to hear how two tones flow together.";

      TONE_PAIRS.forEach(function (item) {
        var tile = document.createElement("div");
        tile.className = "tile tone-card";
        tile.setAttribute("role", "button");
        tile.setAttribute("tabindex", "0");
        tile.setAttribute(
          "aria-label",
          "Tones " + item.t1 + " + " + item.t2 + ", " + item.hanzi + " (" + item.pinyin + "), " + item.meaning
        );

        var badge = document.createElement("div");
        badge.className = "tag";
        badge.style.background = "var(--soft)";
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

        tile.appendChild(badge);
        tile.appendChild(svg);
        tile.appendChild(hanziRow);
        tile.appendChild(meaningEl);

        bindTileActivation(tile, item.hanzi);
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
      btn.textContent = opt.label;
      if (opt.key === activeSetKey) btn.className = "active";
      btn.addEventListener("click", function () {
        if (activeSetKey === opt.key) return;
        activeSetKey = opt.key;
        Array.prototype.forEach.call(segEl.querySelectorAll("button"), function (b) {
          b.classList.toggle("active", b === btn);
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

    /* ---------- Card 2: Ear Check ---------- */
    var earCard = document.createElement("section");
    earCard.className = "card";

    var earHeader = document.createElement("div");
    earHeader.className = "row";

    var earTitleWrap = document.createElement("div");
    var earTitle = document.createElement("h2");
    earTitle.textContent = "Ear Check";
    var earSub = document.createElement("p");
    earSub.className = "small muted";
    earSub.style.margin = "0";
    earSub.textContent = "Listen and identify the tone. Every 5 correct answers celebrates!";
    earTitleWrap.appendChild(earTitle);
    earTitleWrap.appendChild(earSub);

    var scoreTag = document.createElement("span");
    scoreTag.className = "tag";
    scoreTag.textContent = "Score: 0 / 0";

    earHeader.appendChild(earTitleWrap);
    earHeader.appendChild(scoreTag);

    var controlRow = document.createElement("div");
    controlRow.className = "row";
    controlRow.style.marginTop = "16px";

    var listenBtn = document.createElement("button");
    listenBtn.type = "button";
    listenBtn.className = "btn btn-primary";
    listenBtn.textContent = "🔊 Listen";

    var guessGroup = document.createElement("div");
    guessGroup.className = "gap";

    var feedbackEl = document.createElement("div");
    feedbackEl.className = "small muted";
    feedbackEl.style.marginTop = "12px";
    feedbackEl.style.minHeight = "22px";
    feedbackEl.textContent = "Tap 🔊 Listen to hear a syllable, then pick its tone.";

    var pool = buildQuizPool();
    var currentPrompt = null;
    var hasListened = false;
    var awaitingNext = false;
    var correctCount = 0;
    var attemptCount = 0;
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
        btn.style.cssText = "";
        btn.disabled = false;
      });
    }

    function updateScore() {
      scoreTag.textContent = "Score: " + correctCount + " / " + attemptCount;
    }

    listenBtn.addEventListener("click", function () {
      if (!currentPrompt || awaitingNext) {
        pickNextPrompt();
        awaitingNext = false;
        resetGuessButtons();
      }
      hasListened = true;
      feedbackEl.className = "small muted";
      feedbackEl.style.color = "";
      feedbackEl.textContent = "Listening… choose the tone you hear.";
      safeApi.speak(currentPrompt.hanzi);
    });

    GUESS_OPTIONS.forEach(function (opt) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-soft t" + opt.tone;
      btn.textContent = opt.label;
      btn.dataset.tone = String(opt.tone);

      btn.addEventListener("click", function () {
        if (awaitingNext) return;
        if (!hasListened || !currentPrompt) {
          feedbackEl.className = "small";
          feedbackEl.style.color = "var(--gold)";
          feedbackEl.textContent = "Tap 🔊 Listen first so you can hear the tone.";
          return;
        }

        attemptCount += 1;
        awaitingNext = true;
        var isRight = opt.tone === currentPrompt.tone;

        if (isRight) {
          correctCount += 1;
          btn.style.background = "var(--primary-soft)";
          btn.style.borderColor = "var(--primary)";
          btn.style.color = "var(--primary)";

          feedbackEl.className = "small";
          feedbackEl.style.color = "var(--primary)";
          feedbackEl.textContent =
            "✓ Correct! " +
            currentPrompt.hanzi +
            " (" +
            currentPrompt.pinyin +
            ") — " +
            currentPrompt.meaning +
            ". Tap 🔊 Listen for the next one.";

          if (correctCount % 5 === 0) {
            safeApi.burstConfetti();
            safeApi.showToast("🎉 " + correctCount + " tones correct!");
          }
        } else {
          btn.style.background = "var(--accent-soft)";
          btn.style.borderColor = "var(--accent)";
          btn.style.color = "var(--accent)";

          guessButtons.forEach(function (gBtn) {
            if (Number(gBtn.dataset.tone) === currentPrompt.tone) {
              gBtn.style.background = "var(--primary-soft)";
              gBtn.style.borderColor = "var(--primary)";
              gBtn.style.color = "var(--primary)";
            }
          });

          feedbackEl.className = "small";
          feedbackEl.style.color = "var(--accent)";
          feedbackEl.textContent =
            "✗ That was " +
            currentPrompt.hanzi +
            " (" +
            currentPrompt.pinyin +
            ") · " +
            TONE_META[currentPrompt.tone].title +
            ". Tap 🔊 Listen for the next one.";
        }

        updateScore();
      });

      guessButtons.push(btn);
      guessGroup.appendChild(btn);
    });

    pickNextPrompt();

    controlRow.appendChild(listenBtn);
    controlRow.appendChild(guessGroup);

    earCard.appendChild(earHeader);
    earCard.appendChild(controlRow);
    earCard.appendChild(feedbackEl);

    root.appendChild(toneCardWrap);
    root.appendChild(earCard);
  };
})();
