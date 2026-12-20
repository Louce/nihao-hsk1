(function () {
  "use strict";

  var STARTER_WORDS = [
    { hanzi: "你好", pinyin: "nǐ hǎo", meaning: "Hello" },
    { hanzi: "谢谢", pinyin: "xièxie", meaning: "Thank you" },
    { hanzi: "我爱你", pinyin: "wǒ ài nǐ", meaning: "I love you" },
    { hanzi: "中国", pinyin: "Zhōngguó", meaning: "China" },
    { hanzi: "朋友", pinyin: "péngyou", meaning: "Friend" },
    { hanzi: "学习", pinyin: "xuéxí", meaning: "To study" },
    { hanzi: "吃饭", pinyin: "chīfàn", meaning: "To eat" },
    { hanzi: "喝茶", pinyin: "hē chá", meaning: "Drink tea" },
    { hanzi: "明天", pinyin: "míngtiān", meaning: "Tomorrow" },
    { hanzi: "漂亮", pinyin: "piàoliang", meaning: "Pretty" },
    { hanzi: "人", pinyin: "rén", meaning: "Person" },
    { hanzi: "好", pinyin: "hǎo", meaning: "Good" }
  ];

  var CJK_FONT = '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", "Hiragino Sans GB", "Heiti SC", sans-serif';
  var BOX_SIZE = 240;
  var WIDE_WIDTH = 640;
  var WIDE_HEIGHT = 240;
  var MAX_CHARS = 8;

  function findStarter(hanzi) {
    for (var i = 0; i < STARTER_WORDS.length; i++) {
      if (STARTER_WORDS[i].hanzi === hanzi) {
        return STARTER_WORDS[i];
      }
    }
    return null;
  }

  function splitChars(text) {
    var raw = Array.from(String(text || "").replace(/\s+/g, ""));
    if (raw.length === 0) return ["你", "好"];
    return raw.slice(0, MAX_CHARS);
  }

  function flashFrame(frame) {
    if (!frame) return;
    frame.classList.remove("flash");
    void frame.offsetWidth;
    frame.classList.add("flash");
  }

  function drawStrokePath(ctx, points, lineWidth) {
    if (!points || points.length === 0) return;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = lineWidth;

    if (points.length === 1) {
      ctx.beginPath();
      ctx.arc(points[0].x, points[0].y, lineWidth * 0.5, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (var i = 1; i < points.length - 1; i++) {
      var mx = (points[i].x + points[i + 1].x) * 0.5;
      var my = (points[i].y + points[i + 1].y) * 0.5;
      ctx.quadraticCurveTo(points[i].x, points[i].y, mx, my);
    }
    var last = points[points.length - 1];
    ctx.lineTo(last.x, last.y);
    ctx.stroke();
  }

  function drawCenteredText(ctx, text, cx, cy, fontSize, strokeWidth) {
    ctx.font = "600 " + fontSize + "px " + CJK_FONT;
    ctx.textAlign = "center";

    var metrics = ctx.measureText(text);
    if (
      typeof metrics.actualBoundingBoxAscent === "number" &&
      typeof metrics.actualBoundingBoxDescent === "number"
    ) {
      ctx.textBaseline = "alphabetic";
      var y = cy + (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) * 0.5;
      if (strokeWidth > 0) {
        ctx.lineWidth = strokeWidth;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.miterLimit = 2;
        ctx.strokeText(text, cx, y);
      }
      ctx.fillText(text, cx, y);
    } else {
      ctx.textBaseline = "middle";
      if (strokeWidth > 0) {
        ctx.lineWidth = strokeWidth;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.miterLimit = 2;
        ctx.strokeText(text, cx, cy);
      }
      ctx.fillText(text, cx, cy);
    }
  }

  function drawTianzigeGrid(ctx, w, h, isWide, isDark) {
    var crossColor = isDark ? "rgba(228, 127, 108, 0.22)" : "rgba(196, 93, 74, 0.20)";
    var diagColor = isDark ? "rgba(228, 127, 108, 0.11)" : "rgba(196, 93, 74, 0.10)";
    var slotColor = isDark ? "rgba(236, 234, 227, 0.08)" : "rgba(45, 39, 32, 0.08)";

    ctx.save();
    ctx.lineWidth = 1;

    if (isWide) {
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = crossColor;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.5);
      ctx.lineTo(w, h * 0.5);
      ctx.stroke();

      ctx.strokeStyle = slotColor;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, 0);
      ctx.lineTo(w * 0.5, h);
      ctx.stroke();
    } else {
      // Diagonals
      ctx.setLineDash([5, 6]);
      ctx.strokeStyle = diagColor;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w, h);
      ctx.moveTo(w, 0);
      ctx.lineTo(0, h);
      ctx.stroke();

      // Center cross
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = crossColor;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, 0);
      ctx.lineTo(w * 0.5, h);
      ctx.moveTo(0, h * 0.5);
      ctx.lineTo(w, h * 0.5);
      ctx.stroke();
    }

    ctx.restore();
  }

  function getWideFontSize(charCount) {
    var count = Math.max(1, charCount);
    return Math.min(168, Math.floor(520 / count));
  }

  function getInkWidth(pad) {
    if (!pad.wide) return 10;
    var count = Array.from(pad.text).length;
    return Math.max(6, Math.min(10, Math.round(11 - count)));
  }

  var strokeCache = new Map();
  var inFlightStrokes = new Map();

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) * 0.5;
  }

  function prepareStrokeData(ch, raw) {
    if (!raw || !Array.isArray(raw.strokes) || !Array.isArray(raw.medians) || raw.strokes.length === 0) {
      return null;
    }

    var prepared = [];
    for (var i = 0; i < raw.strokes.length; i++) {
      var svgPath = typeof raw.strokes[i] === "string" ? raw.strokes[i] : "";
      var path2d = null;
      if (svgPath && typeof Path2D === "function") {
        try {
          path2d = new Path2D(svgPath);
        } catch (_) {
          path2d = null;
        }
      }

      var rawMedian = Array.isArray(raw.medians[i]) ? raw.medians[i] : [];
      var median = [];
      for (var m = 0; m < rawMedian.length; m++) {
        var pt = rawMedian[m];
        if (Array.isArray(pt) && pt.length >= 2) {
          median.push([Number(pt[0]) || 0, Number(pt[1]) || 0]);
        }
      }

      var lengths = [0];
      var totalLen = 0;
      for (var k = 1; k < median.length; k++) {
        var dx = median[k][0] - median[k - 1][0];
        var dy = median[k][1] - median[k - 1][1];
        totalLen += Math.sqrt(dx * dx + dy * dy);
        lengths.push(totalLen);
      }

      prepared.push({
        path2d: path2d,
        median: median,
        lengths: lengths,
        totalLen: totalLen
      });
    }

    return {
      char: ch,
      count: prepared.length,
      strokes: prepared
    };
  }

  function fetchStrokeData(ch) {
    if (!ch) return Promise.resolve(null);
    if (strokeCache.has(ch)) {
      return Promise.resolve(strokeCache.get(ch));
    }
    if (inFlightStrokes.has(ch)) {
      return inFlightStrokes.get(ch);
    }

    var code = ch.charCodeAt(0).toString(16).padStart(4, "0");
    var offlineList = Array.isArray(window.OFFLINE_STROKES) ? window.OFFLINE_STROKES : null;
    var hasBundled = offlineList && offlineList.indexOf(code) !== -1;
    var primaryUrl = hasBundled ? ("./assets/strokes/" + code + ".json") : ("/strokes?char=" + encodeURIComponent(ch));

    var req = fetch(primaryUrl)
      .then(function (res) {
        if (!res.ok) {
          if (hasBundled && location.protocol.startsWith("http")) {
            return fetch("/strokes?char=" + encodeURIComponent(ch)).then(function (r2) {
              return r2.ok ? r2.json() : null;
            });
          }
          if (res.status === 404) strokeCache.set(ch, null);
          return null;
        }
        return res.json();
      })
      .then(function (json) {
        var prepared = prepareStrokeData(ch, json);
        strokeCache.set(ch, prepared);
        return prepared;
      })
      .catch(function () {
        return null;
      })
      .then(function (result) {
        inFlightStrokes.delete(ch);
        return result;
      });

    inFlightStrokes.set(ch, req);
    return req;
  }

  function getPadBoxes(pad) {
    if (!pad.wide) {
      return [{ char: pad.text, ox: 0, oy: 0, size: pad.width }];
    }
    var chars = Array.from(pad.text);
    var fontSize = getWideFontSize(chars.length);
    var boxSize = Math.min(pad.height, Math.round(fontSize * (BOX_SIZE / 172)));
    var step = Math.min(fontSize, Math.floor((pad.width - 24) / Math.max(1, chars.length)));
    var totalSpan = (chars.length - 1) * step + boxSize;
    var startX = (pad.width - totalSpan) * 0.5;
    var oy = (pad.height - boxSize) * 0.5;

    return chars.map(function (ch, idx) {
      return {
        char: ch,
        ox: startX + idx * step,
        oy: oy,
        size: boxSize
      };
    });
  }

  function mapStrokePt(pt, box) {
    var scale = box.size / 1024;
    return {
      x: box.ox + pt[0] * scale,
      y: box.oy + (900 - pt[1]) * scale
    };
  }

  function drawFilledStroke(ctx, stroke, box, color) {
    if (stroke.path2d) {
      var scale = box.size / 1024;
      ctx.save();
      ctx.translate(box.ox, box.oy);
      ctx.scale(scale, scale);
      ctx.translate(0, 900);
      ctx.scale(1, -1);
      ctx.fillStyle = color;
      ctx.fill(stroke.path2d);
      ctx.restore();
      return;
    }
    if (stroke.median.length > 0) {
      var pts = stroke.median.map(function (pt) {
        return mapStrokePt(pt, box);
      });
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      drawStrokePath(ctx, pts, Math.max(8, box.size * 0.044));
      ctx.restore();
    }
  }

  function drawAnimatingStroke(ctx, stroke, box, progress, primaryColor, haloColor) {
    var median = stroke.median;
    if (!median || median.length === 0) return;

    var lineWidth = Math.max(7, box.size * 0.044);
    var tipPt;

    if (median.length === 1 || stroke.totalLen <= 0.01) {
      tipPt = mapStrokePt(median[0], box);
    } else {
      var targetDist = Math.max(0, Math.min(1, progress)) * stroke.totalLen;
      var pts = [mapStrokePt(median[0], box)];
      tipPt = pts[0];

      for (var i = 1; i < median.length; i++) {
        var prevDist = stroke.lengths[i - 1];
        var currDist = stroke.lengths[i];
        if (currDist <= targetDist) {
          var p = mapStrokePt(median[i], box);
          pts.push(p);
          tipPt = p;
        } else {
          var segLen = currDist - prevDist;
          var frac = segLen > 0 ? (targetDist - prevDist) / segLen : 0;
          var ix = median[i - 1][0] + (median[i][0] - median[i - 1][0]) * frac;
          var iy = median[i - 1][1] + (median[i][1] - median[i - 1][1]) * frac;
          tipPt = mapStrokePt([ix, iy], box);
          pts.push(tipPt);
          break;
        }
      }

      ctx.save();
      ctx.strokeStyle = primaryColor;
      ctx.fillStyle = primaryColor;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (var j = 1; j < pts.length; j++) {
        ctx.lineTo(pts[j].x, pts[j].y);
      }
      ctx.stroke();
      ctx.restore();
    }

    if (tipPt) {
      var haloR = Math.max(9.5, box.size * 0.046);
      var coreR = Math.max(4.5, box.size * 0.022);
      ctx.save();
      ctx.fillStyle = haloColor;
      ctx.beginPath();
      ctx.arc(tipPt.x, tipPt.y, haloR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.arc(tipPt.x, tipPt.y, coreR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawStrokeAnimOverlay(ctx, animItems, isDark) {
    if (!animItems || animItems.length === 0) return;

    var completedFill = isDark ? "rgba(82, 194, 163, 0.32)" : "rgba(31, 118, 96, 0.28)";
    var primaryColor = isDark ? "#52c2a3" : "#1f7660";
    var haloColor = isDark ? "rgba(82, 194, 163, 0.30)" : "rgba(31, 118, 96, 0.24)";

    for (var i = 0; i < animItems.length; i++) {
      var item = animItems[i];
      if (!item.data) continue;

      var limit = Math.min(item.completedCount, item.data.count);
      for (var s = 0; s < limit; s++) {
        drawFilledStroke(ctx, item.data.strokes[s], item.box, completedFill);
      }

      if (item.activeStrokeIdx >= 0 && item.activeStrokeIdx < item.data.count) {
        drawAnimatingStroke(
          ctx,
          item.data.strokes[item.activeStrokeIdx],
          item.box,
          item.progress,
          primaryColor,
          haloColor
        );
      }
    }
  }

  window.initCanvasModule = function (root, api) {
    var safeApi = {
      speak: function (text) {
        if (api && typeof api.speak === "function") api.speak(text);
      },
      showToast: function (msg) {
        if (api && typeof api.showToast === "function") api.showToast(msg);
      },
      burstConfetti: function () {
        if (api && typeof api.burstConfetti === "function") api.burstConfetti();
      },
      colorize: function (hanzi, pinyin) {
        if (api && typeof api.colorize === "function") return api.colorize(hanzi, pinyin);
        return null;
      }
    };

    var state = {
      hanzi: STARTER_WORDS[0].hanzi,
      pinyin: STARTER_WORDS[0].pinyin,
      meaning: STARTER_WORDS[0].meaning,
      mode: "boxes",
      showGuide: true,
      pads: [],
      history: [],
      animPlaying: false,
      animGen: 0,
      animRafId: null
    };

    // Reusable offscreen canvases for offline pixel-mask scoring
    var refCanvas = document.createElement("canvas");
    var usrCanvas = document.createElement("canvas");
    var refCtx = refCanvas.getContext("2d", { willReadFrequently: true });
    var usrCtx = usrCanvas.getContext("2d", { willReadFrequently: true });

    // Build minimal DOM inside root
    root.innerHTML = "";
    var card = document.createElement("div");
    card.className = "card";

    // 1. Top row: word display + audio button + starter select + custom input
    var topRow = document.createElement("div");
    topRow.className = "row";

    var wordGroup = document.createElement("div");
    wordGroup.className = "gap";

    var wordDisplay = document.createElement("div");
    wordDisplay.className = "gap";

    var hanziEl = document.createElement("span");
    hanziEl.className = "hanzi";

    var sep1 = document.createElement("span");
    sep1.className = "muted";
    sep1.textContent = "·";

    var pinyinEl = document.createElement("span");
    pinyinEl.className = "pinyin";

    var sep2 = document.createElement("span");
    sep2.className = "muted";
    sep2.textContent = "·";

    var meaningEl = document.createElement("span");
    meaningEl.className = "small muted";

    var speakBtn = document.createElement("button");
    speakBtn.type = "button";
    speakBtn.className = "btn btn-pill";
    speakBtn.title = "Pronounce word";
    speakBtn.textContent = "🔊";

    wordDisplay.appendChild(hanziEl);
    wordDisplay.appendChild(sep1);
    wordDisplay.appendChild(pinyinEl);
    wordDisplay.appendChild(sep2);
    wordDisplay.appendChild(meaningEl);

    wordGroup.appendChild(wordDisplay);
    wordGroup.appendChild(speakBtn);

    var inputGroup = document.createElement("div");
    inputGroup.className = "gap";

    var selectEl = document.createElement("select");
    selectEl.className = "select";
    selectEl.setAttribute("aria-label", "Starter words");

    var customOpt = document.createElement("option");
    customOpt.value = "";
    customOpt.textContent = "Custom word…";
    customOpt.disabled = true;
    customOpt.hidden = true;
    selectEl.appendChild(customOpt);

    for (var w = 0; w < STARTER_WORDS.length; w++) {
      var item = STARTER_WORDS[w];
      var opt = document.createElement("option");
      opt.value = item.hanzi;
      opt.textContent = item.hanzi + " · " + item.pinyin;
      selectEl.appendChild(opt);
    }

    var customInput = document.createElement("input");
    customInput.type = "text";
    customInput.className = "input";
    customInput.placeholder = "Type any word + Enter";
    customInput.setAttribute("aria-label", "Type any word and press Enter");

    inputGroup.appendChild(selectEl);
    inputGroup.appendChild(customInput);

    topRow.appendChild(wordGroup);
    topRow.appendChild(inputGroup);

    // 2. Single clean toolbar row
    var toolRow = document.createElement("div");
    toolRow.className = "row";
    toolRow.style.marginTop = "14px";

    var seg = document.createElement("div");
    seg.className = "seg";

    var boxesBtn = document.createElement("button");
    boxesBtn.type = "button";
    boxesBtn.className = "active";
    boxesBtn.textContent = "Boxes";

    var freehandBtn = document.createElement("button");
    freehandBtn.type = "button";
    freehandBtn.textContent = "Freehand";

    seg.appendChild(boxesBtn);
    seg.appendChild(freehandBtn);

    var actionsGroup = document.createElement("div");
    actionsGroup.className = "gap";

    var checkBtn = document.createElement("button");
    checkBtn.type = "button";
    checkBtn.className = "btn btn-primary";
    checkBtn.textContent = "✓ Check";

    var animateBtn = document.createElement("button");
    animateBtn.type = "button";
    animateBtn.className = "btn btn-soft";
    animateBtn.textContent = "▶ Animate";

    var guideBtn = document.createElement("button");
    guideBtn.type = "button";
    guideBtn.className = "btn btn-soft";
    guideBtn.textContent = "Guide: On";

    var undoBtn = document.createElement("button");
    undoBtn.type = "button";
    undoBtn.className = "btn btn-soft";
    undoBtn.textContent = "Undo";

    var clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "btn btn-soft";
    clearBtn.textContent = "Clear";

    actionsGroup.appendChild(checkBtn);
    actionsGroup.appendChild(animateBtn);
    actionsGroup.appendChild(guideBtn);
    actionsGroup.appendChild(undoBtn);
    actionsGroup.appendChild(clearBtn);

    toolRow.appendChild(seg);
    toolRow.appendChild(actionsGroup);

    // 3. Live banner right above canvases
    var bannerEl = document.createElement("div");
    bannerEl.className = "banner";

    // 4. Canvas container
    var canvasWrap = document.createElement("div");
    canvasWrap.className = "canvas-wrap";

    card.appendChild(topRow);
    card.appendChild(toolRow);
    card.appendChild(bannerEl);
    card.appendChild(canvasWrap);
    root.appendChild(card);

    function setBanner(message, tone) {
      bannerEl.className = "banner" + (tone ? " " + tone : "");
      bannerEl.textContent = message;
    }

    function updateWordDisplay() {
      var colored = state.pinyin ? safeApi.colorize(state.hanzi, state.pinyin) : null;

      if (colored && colored.hanziHtml) {
        hanziEl.innerHTML = colored.hanziHtml;
      } else {
        hanziEl.textContent = state.hanzi;
      }

      if (state.pinyin) {
        if (colored && colored.pinyinHtml) {
          pinyinEl.innerHTML = colored.pinyinHtml;
        } else {
          pinyinEl.textContent = state.pinyin;
        }
        sep1.style.display = "";
        pinyinEl.style.display = "";
      } else {
        sep1.style.display = "none";
        pinyinEl.style.display = "none";
      }

      if (state.meaning) {
        meaningEl.textContent = state.meaning;
        sep2.style.display = "";
        meaningEl.style.display = "";
      } else {
        sep2.style.display = "none";
        meaningEl.style.display = "none";
      }

      var starter = findStarter(state.hanzi);
      selectEl.value = starter ? starter.hanzi : "";
    }

    function updateStrokeLabel(pad) {
      var count = pad.strokes.length;
      if (pad.officialCount && !pad.wide) {
        if (count === 0) {
          pad.labelEl.textContent = pad.text + " · " + pad.officialCount + (pad.officialCount === 1 ? " stroke" : " strokes");
        } else {
          pad.labelEl.textContent = pad.text + " · " + count + " / " + pad.officialCount + (pad.officialCount === 1 ? " stroke" : " strokes");
        }
        return;
      }
      pad.labelEl.textContent = pad.text + " · " + count + (count === 1 ? " stroke" : " strokes");
    }

    function renderPad(pad) {
      var dpr = Math.max(1, window.devicePixelRatio || 1);
      var targetW = Math.round(pad.width * dpr);
      var targetH = Math.round(pad.height * dpr);

      if (pad.canvas.width !== targetW || pad.canvas.height !== targetH) {
        pad.canvas.width = targetW;
        pad.canvas.height = targetH;
      }

      var ctx = pad.ctx;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, pad.width, pad.height);

      var isDark = document.body.classList.contains("dark");
      drawTianzigeGrid(ctx, pad.width, pad.height, pad.wide, isDark);

      if (state.showGuide) {
        ctx.save();
        ctx.fillStyle = isDark ? "rgba(236, 234, 227, 0.13)" : "rgba(35, 32, 28, 0.11)";
        var fontSize = pad.wide ? getWideFontSize(Array.from(pad.text).length) : 172;
        drawCenteredText(ctx, pad.text, pad.width * 0.5, pad.height * 0.5, fontSize, 0);
        ctx.restore();
      }

      if (pad.animItems && pad.animItems.length > 0) {
        drawStrokeAnimOverlay(ctx, pad.animItems, isDark);
      }

      var inkColor = isDark ? "#eceae3" : "#23201c";
      var inkWidth = getInkWidth(pad);
      ctx.save();
      ctx.strokeStyle = inkColor;
      ctx.fillStyle = inkColor;

      for (var i = 0; i < pad.strokes.length; i++) {
        drawStrokePath(ctx, pad.strokes[i], inkWidth);
      }
      if (pad.activeStroke) {
        drawStrokePath(ctx, pad.activeStroke, inkWidth);
      }
      ctx.restore();
    }

    function redraw() {
      for (var i = 0; i < state.pads.length; i++) {
        renderPad(state.pads[i]);
      }
    }

    function cancelAnimation(keepOverlay) {
      state.animGen++;
      if (state.animRafId !== null) {
        cancelAnimationFrame(state.animRafId);
        state.animRafId = null;
      }
      var wasPlaying = state.animPlaying;
      state.animPlaying = false;
      animateBtn.textContent = "▶ Animate";

      if (!keepOverlay) {
        var clearedAny = false;
        for (var i = 0; i < state.pads.length; i++) {
          if (state.pads[i].animItems) {
            state.pads[i].animItems = null;
            clearedAny = true;
          }
        }
        if (clearedAny) redraw();
      }
      return wasPlaying;
    }

    function getCanvasPoint(pad, e) {
      var rect = pad.canvas.getBoundingClientRect();
      var scaleX = rect.width > 0 ? pad.width / rect.width : 1;
      var scaleY = rect.height > 0 ? pad.height / rect.height : 1;
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY
      };
    }

    function attachPadEvents(pad) {
      var canvas = pad.canvas;

      canvas.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        if (pad.activePointerId !== null) return;
        e.preventDefault();

        cancelAnimation(false);

        try {
          canvas.setPointerCapture(e.pointerId);
        } catch (_) {}

        pad.activePointerId = e.pointerId;
        pad.activeStroke = [getCanvasPoint(pad, e)];
        renderPad(pad);
      });

      canvas.addEventListener("pointermove", function (e) {
        if (pad.activePointerId !== e.pointerId || !pad.activeStroke) return;
        e.preventDefault();

        var pt = getCanvasPoint(pad, e);
        var prev = pad.activeStroke[pad.activeStroke.length - 1];
        var dx = pt.x - prev.x;
        var dy = pt.y - prev.y;

        if (dx * dx + dy * dy >= 2.25) {
          pad.activeStroke.push(pt);
          renderPad(pad);
        }
      });

      function finishStroke(e) {
        if (pad.activePointerId !== e.pointerId) return;

        try {
          if (canvas.hasPointerCapture && canvas.hasPointerCapture(e.pointerId)) {
            canvas.releasePointerCapture(e.pointerId);
          }
        } catch (_) {}

        if (pad.activeStroke && pad.activeStroke.length > 0) {
          pad.strokes.push(pad.activeStroke);
          state.history.push({ pad: pad, stroke: pad.activeStroke });
        }
        pad.activeStroke = null;
        pad.activePointerId = null;

        updateStrokeLabel(pad);
        renderPad(pad);
      }

      canvas.addEventListener("pointerup", finishStroke);
      canvas.addEventListener("pointercancel", finishStroke);
    }

    function buildPads() {
      cancelAnimation(false);
      state.pads = [];
      state.history = [];
      canvasWrap.innerHTML = "";

      var chars = splitChars(state.hanzi);
      var isWide = state.mode === "freehand";
      var entries = isWide
        ? [{ text: chars.join(""), width: WIDE_WIDTH, height: WIDE_HEIGHT, wide: true }]
        : chars.map(function (ch) {
            return { text: ch, width: BOX_SIZE, height: BOX_SIZE, wide: false };
          });

      for (var i = 0; i < entries.length; i++) {
        var entry = entries[i];
        var cell = document.createElement("div");
        cell.className = "canvas-cell";
        if (entry.wide) {
          cell.style.width = "100%";
          cell.style.maxWidth = WIDE_WIDTH + "px";
        }

        var frame = document.createElement("div");
        frame.className = entry.wide ? "canvas-frame wide" : "canvas-frame";

        var canvas = document.createElement("canvas");
        canvas.className = "pad-el";
        frame.appendChild(canvas);

        var label = document.createElement("div");
        label.className = "small muted";

        cell.appendChild(frame);
        cell.appendChild(label);
        canvasWrap.appendChild(cell);

        var pad = {
          text: entry.text,
          width: entry.width,
          height: entry.height,
          wide: entry.wide,
          frame: frame,
          canvas: canvas,
          ctx: canvas.getContext("2d"),
          labelEl: label,
          strokes: [],
          activeStroke: null,
          activePointerId: null,
          officialCount: null,
          animItems: null
        };

        updateStrokeLabel(pad);
        attachPadEvents(pad);
        state.pads.push(pad);

        if (!pad.wide) {
          (function (targetPad) {
            fetchStrokeData(targetPad.text).then(function (data) {
              if (!data || state.pads.indexOf(targetPad) === -1) return;
              targetPad.officialCount = data.count;
              updateStrokeLabel(targetPad);
            });
          })(pad);
        }
      }

      redraw();
    }

    function computeCentroid(imgData, w, h) {
      var sumX = 0;
      var sumY = 0;
      var count = 0;
      for (var y = 0; y < h; y++) {
        var rowOffset = y * w * 4;
        for (var x = 0; x < w; x++) {
          if (imgData[rowOffset + x * 4 + 3] > 40) {
            sumX += x;
            sumY += y;
            count++;
          }
        }
      }
      if (count === 0) return null;
      return { x: sumX / count, y: sumY / count };
    }

    function evaluateMaskOverlap(refCore, refDil, usrCore, usrDil) {
      var usrCount = 0;
      var usrHit = 0;
      var refCount = 0;
      var refHit = 0;

      for (var i = 3; i < refCore.length; i += 4) {
        var uCore = usrCore[i] > 40;
        var rCore = refCore[i] > 40;
        if (uCore) {
          usrCount++;
          if (refDil[i] > 40) usrHit++;
        }
        if (rCore) {
          refCount++;
          if (usrDil[i] > 40) refHit++;
        }
      }

      if (usrCount === 0 || refCount === 0) return 0;
      var precision = usrHit / usrCount;
      var recall = refHit / refCount;
      if (precision + recall === 0) return 0;
      return Math.round(((2 * precision * recall) / (precision + recall)) * 100);
    }

    function scorePad(pad) {
      if (pad.strokes.length === 0) return 0;

      var scale = 0.5;
      var w = Math.round(pad.width * scale);
      var h = Math.round(pad.height * scale);

      refCanvas.width = w;
      refCanvas.height = h;
      usrCanvas.width = w;
      usrCanvas.height = h;

      var fontSize = pad.wide ? getWideFontSize(Array.from(pad.text).length) : 172;
      var refTol = pad.wide ? Math.max(20, Math.round(fontSize * 0.17)) : 28;
      var usrCoreWidth = Math.max(10, getInkWidth(pad) + 2);
      var usrTolWidth = pad.wide ? Math.max(22, Math.round(fontSize * 0.2)) : 32;

      // 1. Reference Core
      refCtx.setTransform(scale, 0, 0, scale, 0, 0);
      refCtx.clearRect(0, 0, pad.width, pad.height);
      refCtx.fillStyle = "#000";
      drawCenteredText(refCtx, pad.text, pad.width * 0.5, pad.height * 0.5, fontSize, 0);
      var refCore = refCtx.getImageData(0, 0, w, h).data;

      // 2. Reference Dilated
      refCtx.strokeStyle = "#000";
      drawCenteredText(refCtx, pad.text, pad.width * 0.5, pad.height * 0.5, fontSize, refTol);
      var refDil = refCtx.getImageData(0, 0, w, h).data;

      // 3. User Core & Dilated at (0, 0)
      function renderUser(dx, dy) {
        usrCtx.setTransform(scale, 0, 0, scale, 0, 0);
        usrCtx.clearRect(0, 0, pad.width, pad.height);
        usrCtx.save();
        usrCtx.translate(dx, dy);
        usrCtx.strokeStyle = "#000";
        usrCtx.fillStyle = "#000";
        for (var i = 0; i < pad.strokes.length; i++) {
          drawStrokePath(usrCtx, pad.strokes[i], usrCoreWidth);
        }
        usrCtx.restore();
        var uCore = usrCtx.getImageData(0, 0, w, h).data;

        usrCtx.save();
        usrCtx.translate(dx, dy);
        for (var j = 0; j < pad.strokes.length; j++) {
          drawStrokePath(usrCtx, pad.strokes[j], usrTolWidth);
        }
        usrCtx.restore();
        var uDil = usrCtx.getImageData(0, 0, w, h).data;

        return { uCore: uCore, uDil: uDil };
      }

      var baseUsr = renderUser(0, 0);
      var best = evaluateMaskOverlap(refCore, refDil, baseUsr.uCore, baseUsr.uDil);

      // In Freehand mode, allow gentle centroid alignment so freehand spacing feels natural
      if (pad.wide) {
        var refC = computeCentroid(refCore, w, h);
        var usrC = computeCentroid(baseUsr.uCore, w, h);
        if (refC && usrC) {
          var dx = Math.max(-80, Math.min(80, (refC.x - usrC.x) / scale));
          var dy = Math.max(-30, Math.min(30, (refC.y - usrC.y) / scale));
          if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
            var shifted = renderUser(dx, dy);
            var shiftedScore = evaluateMaskOverlap(refCore, refDil, shifted.uCore, shifted.uDil);
            if (shiftedScore > best) best = shiftedScore;
          }
        }
      }

      return Math.max(0, Math.min(100, best));
    }

    function loadWord(hanzi, pinyin, meaning) {
      var raw = String(hanzi || "").trim();
      var chars = Array.from(raw.replace(/\s+/g, ""));
      if (chars.length === 0) {
        raw = STARTER_WORDS[0].hanzi;
        chars = Array.from(raw);
      } else if (chars.length > MAX_CHARS) {
        raw = chars.slice(0, MAX_CHARS).join("");
        safeApi.showToast("Showing first " + MAX_CHARS + " characters");
      } else {
        raw = chars.join("");
      }

      var matched = findStarter(raw);
      state.hanzi = raw;
      state.pinyin = pinyin !== undefined && pinyin !== "" ? pinyin : (matched ? matched.pinyin : "");
      state.meaning = meaning !== undefined && meaning !== "" ? meaning : (matched ? matched.meaning : "");

      updateWordDisplay();
      buildPads();
      setBanner('Ready to practice "' + state.hanzi + '". Draw in the grid below.', "");
    }

    // Event bindings
    speakBtn.addEventListener("click", function () {
      safeApi.speak(state.hanzi);
    });

    selectEl.addEventListener("change", function () {
      var item = findStarter(selectEl.value);
      if (item) {
        loadWord(item.hanzi, item.pinyin, item.meaning);
      }
    });

    customInput.addEventListener("keydown", function (e) {
      if (e.key !== "Enter") return;
      e.preventDefault();
      var val = customInput.value.trim();
      if (!val) return;
      customInput.value = "";
      var matched = findStarter(val);
      if (matched) {
        loadWord(matched.hanzi, matched.pinyin, matched.meaning);
      } else {
        loadWord(val, "", "Custom word");
      }
    });

    boxesBtn.addEventListener("click", function () {
      if (state.mode === "boxes") return;
      state.mode = "boxes";
      boxesBtn.classList.add("active");
      freehandBtn.classList.remove("active");
      buildPads();
      setBanner("Switched to Tianzige Boxes mode.", "");
    });

    freehandBtn.addEventListener("click", function () {
      if (state.mode === "freehand") return;
      state.mode = "freehand";
      freehandBtn.classList.add("active");
      boxesBtn.classList.remove("active");
      buildPads();
      setBanner("Switched to Freehand wide mode.", "");
    });

    guideBtn.addEventListener("click", function () {
      state.showGuide = !state.showGuide;
      guideBtn.textContent = state.showGuide ? "Guide: On" : "Guide: Off";
      redraw();
      setBanner(
        state.showGuide
          ? "Guide shown — trace gently over the character."
          : "Guide hidden — write from memory.",
        ""
      );
    });

    undoBtn.addEventListener("click", function () {
      if (state.history.length === 0) {
        for (var i = 0; i < state.pads.length; i++) {
          flashFrame(state.pads[i].frame);
        }
        setBanner("Nothing to undo yet.", "warn");
        safeApi.showToast("Nothing to undo");
        return;
      }

      var lastEntry = state.history.pop();
      var targetPad = lastEntry.pad;
      targetPad.strokes.pop();
      updateStrokeLabel(targetPad);
      renderPad(targetPad);
      flashFrame(targetPad.frame);
      setBanner("Undid last stroke in " + targetPad.text + ".", "");
      safeApi.showToast("Undid last stroke");
    });

    clearBtn.addEventListener("click", function () {
      cancelAnimation(false);
      state.history = [];
      for (var i = 0; i < state.pads.length; i++) {
        var pad = state.pads[i];
        pad.strokes = [];
        pad.activeStroke = null;
        pad.activePointerId = null;
        updateStrokeLabel(pad);
        renderPad(pad);
        flashFrame(pad.frame);
      }
      setBanner("Canvas cleared. Ready to write.", "");
      safeApi.showToast("Canvas cleared");
    });

    animateBtn.addEventListener("click", function () {
      if (state.animPlaying) {
        cancelAnimation(false);
        setBanner("Stroke animation stopped.", "");
        return;
      }

      cancelAnimation(false);
      var myGen = ++state.animGen;
      state.animPlaying = true;
      animateBtn.textContent = "■ Stop";

      var sequence = [];
      for (var p = 0; p < state.pads.length; p++) {
        var pad = state.pads[p];
        var boxes = getPadBoxes(pad);
        pad.animItems = [];
        for (var b = 0; b < boxes.length; b++) {
          var item = {
            pad: pad,
            box: boxes[b],
            data: null,
            completedCount: 0,
            activeStrokeIdx: -1,
            progress: 0
          };
          pad.animItems.push(item);
          sequence.push(item);
        }
      }

      setBanner('Loading stroke order for "' + state.hanzi + '"...', "");

      Promise.all(
        sequence.map(function (item) {
          return fetchStrokeData(item.box.char).then(function (data) {
            item.data = data;
            if (data && !item.pad.wide) {
              item.pad.officialCount = data.count;
              updateStrokeLabel(item.pad);
            }
          });
        })
      ).then(function () {
        if (myGen !== state.animGen) return;

        var playable = sequence.filter(function (item) {
          return item.data && item.data.count > 0;
        });

        if (playable.length === 0) {
          cancelAnimation(false);
          setBanner('Stroke order data unavailable for "' + state.hanzi + '".', "warn");
          safeApi.showToast("Stroke data not found");
          return;
        }

        if (playable.length === 1) {
          var only = playable[0].data;
          setBanner(only.char + " · " + only.count + (only.count === 1 ? " stroke" : " strokes"), "");
        } else {
          var summary = playable
            .map(function (it) {
              return it.data.char + " " + it.data.count;
            })
            .join(" · ");
          setBanner(state.hanzi + " · " + summary, "");
        }

        var itemIdx = 0;
        var strokeIdx = 0;
        var phase = "draw";
        var phaseStart = 0;
        var lastBannerKey = "";

        function getStrokeDuration(stroke) {
          var len = stroke.totalLen || 0;
          return Math.max(320, Math.min(720, 280 + len * 0.52));
        }

        function step(now) {
          if (myGen !== state.animGen) return;
          if (!phaseStart) phaseStart = now;

          var currentItem = playable[itemIdx];
          var stroke = currentItem.data.strokes[strokeIdx];

          if (phase === "draw") {
            var bannerKey = itemIdx + ":" + strokeIdx;
            if (bannerKey !== lastBannerKey) {
              lastBannerKey = bannerKey;
              setBanner(
                "▶ Animating stroke " + (strokeIdx + 1) + " / " + currentItem.data.count + " for " + currentItem.data.char + "...",
                ""
              );
            }

            var dur = getStrokeDuration(stroke);
            var rawT = Math.min(1, (now - phaseStart) / dur);
            currentItem.activeStrokeIdx = strokeIdx;
            currentItem.progress = easeInOutCubic(rawT);
            renderPad(currentItem.pad);

            if (rawT >= 1) {
              currentItem.activeStrokeIdx = -1;
              currentItem.completedCount = strokeIdx + 1;
              currentItem.progress = 0;
              renderPad(currentItem.pad);

              strokeIdx++;
              if (strokeIdx < currentItem.data.count) {
                phase = "pauseStroke";
                phaseStart = now;
              } else {
                itemIdx++;
                strokeIdx = 0;
                if (itemIdx < playable.length) {
                  phase = "pauseChar";
                  phaseStart = now;
                } else {
                  state.animPlaying = false;
                  state.animRafId = null;
                  animateBtn.textContent = "▶ Animate";

                  if (playable.length === 1) {
                    var doneData = playable[0].data;
                    setBanner(doneData.char + " · " + doneData.count + (doneData.count === 1 ? " stroke" : " strokes"), "ok");
                  } else {
                    var totalStrokes = 0;
                    var parts = playable.map(function (it) {
                      totalStrokes += it.data.count;
                      return it.data.char + " " + it.data.count;
                    });
                    setBanner(state.hanzi + " · " + parts.join(" · ") + " (" + totalStrokes + " strokes)", "ok");
                  }
                  return;
                }
              }
            }
          } else {
            var waitMs = phase === "pauseChar" ? 240 : 120;
            if (now - phaseStart >= waitMs) {
              phase = "draw";
              phaseStart = now;
            }
          }

          state.animRafId = requestAnimationFrame(step);
        }

        state.animRafId = requestAnimationFrame(step);
      });
    });

    checkBtn.addEventListener("click", function () {
      cancelAnimation(false);
      var anyStrokes = false;
      for (var i = 0; i < state.pads.length; i++) {
        if (state.pads[i].strokes.length > 0) {
          anyStrokes = true;
          break;
        }
      }

      if (!anyStrokes) {
        for (var j = 0; j < state.pads.length; j++) {
          flashFrame(state.pads[j].frame);
        }
        setBanner("Draw at least one stroke before checking.", "warn");
        return;
      }

      var scores = [];
      var sum = 0;
      for (var k = 0; k < state.pads.length; k++) {
        var s = scorePad(state.pads[k]);
        scores.push(state.pads[k].text + " " + s + "%");
        sum += s;
      }

      var avg = Math.round(sum / state.pads.length);
      var stars = avg >= 78 ? "⭐⭐⭐" : avg >= 50 ? "⭐⭐" : "⭐";
      var detail = state.pads.length > 1 ? " (" + scores.join(" · ") + ")" : "";

      if (avg >= 78) {
        setBanner(stars + " " + avg + "% — 太棒了! Great proportion & balance." + detail, "ok");
        safeApi.burstConfetti();
        safeApi.speak("太棒了");
      } else if (avg >= 50) {
        setBanner(stars + " " + avg + "% — Good effort! Refine stroke placement." + detail, "");
      } else {
        setBanner(stars + " " + avg + "% — Follow the Tianzige guide lines closely." + detail, "warn");
      }
    });

    // Initialize with default starter word
    loadWord(STARTER_WORDS[0].hanzi, STARTER_WORDS[0].pinyin, STARTER_WORDS[0].meaning);

    return {
      loadWord: loadWord,
      redraw: redraw
    };
  };
})();
