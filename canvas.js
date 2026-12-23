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

  var STARTER_WORDS_HSK2 = [
    { hanzi: "为什么", pinyin: "wèishénme", meaning: "Why" },
    { hanzi: "问题", pinyin: "wèntí", meaning: "Question / problem" },
    { hanzi: "咖啡", pinyin: "kāfēi", meaning: "Coffee" },
    { hanzi: "公共汽车", pinyin: "gōnggòng qìchē", meaning: "Public bus" },
    { hanzi: "服务员", pinyin: "fúwùyuán", meaning: "Waiter / attendant" },
    { hanzi: "游泳", pinyin: "yóuyǒng", meaning: "To swim" },
    { hanzi: "希望", pinyin: "xīwàng", meaning: "To hope / wish" },
    { hanzi: "快乐", pinyin: "kuàilè", meaning: "Happy / joyful" },
    { hanzi: "手机", pinyin: "shǒujī", meaning: "Mobile phone" },
    { hanzi: "休息", pinyin: "xiūxi", meaning: "To rest" },
    { hanzi: "知道", pinyin: "zhīdao", meaning: "To know" },
    { hanzi: "准备", pinyin: "zhǔnbèi", meaning: "To prepare" }
  ];

  var STARTER_WORDS_HSK3 = [
    { hanzi: "如果", pinyin: "rúguǒ", meaning: "If" },
    { hanzi: "习惯", pinyin: "xíguàn", meaning: "Habit / be used to" },
    { hanzi: "健康", pinyin: "jiànkāng", meaning: "Health / healthy" },
    { hanzi: "关心", pinyin: "guānxīn", meaning: "To care about" },
    { hanzi: "决定", pinyin: "juédìng", meaning: "To decide / decision" },
    { hanzi: "认真", pinyin: "rènzhēn", meaning: "Serious / earnest" },
    { hanzi: "容易", pinyin: "róngyì", meaning: "Easy" },
    { hanzi: "发现", pinyin: "fāxiàn", meaning: "To discover / find" },
    { hanzi: "终于", pinyin: "zhōngyú", meaning: "Finally / at last" },
    { hanzi: "锻炼", pinyin: "duànliàn", meaning: "To exercise / work out" },
    { hanzi: "重要", pinyin: "zhòngyào", meaning: "Important" },
    { hanzi: "安静", pinyin: "ānjìng", meaning: "Quiet / peaceful" }
  ];

  function normalizeLevel(lv) {
    var n = Number(lv);
    return n === 3 ? 3 : (n === 2 ? 2 : 1);
  }

  function getHsk3Starters() {
    if (window.HSK3_DATA && Array.isArray(window.HSK3_DATA.starters) && window.HSK3_DATA.starters.length > 0) {
      return window.HSK3_DATA.starters;
    }
    return STARTER_WORDS_HSK3;
  }

  function getStarterWords(lv) {
    var target = normalizeLevel(lv);
    if (target === 3) return getHsk3Starters();
    if (target === 2) return STARTER_WORDS_HSK2;
    return STARTER_WORDS;
  }

  var CJK_FONT = '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", "Hiragino Sans GB", "Heiti SC", sans-serif';
  var BOX_SIZE = 300;
  var WIDE_MAX_WIDTH = 640;
  var WIDE_DEFAULT_HEIGHT = 240;
  var MAX_CHARS = 8;

  var FALLBACK_ICONS = {
    speaker:
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>' +
      '<path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>' +
      '<path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>' +
      "</svg>",
    check:
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<polyline points="20 6 9 17 4 12"></polyline>' +
      "</svg>",
    play:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<polygon points="6 4 20 12 6 20 6 4"></polygon>' +
      "</svg>",
    stop:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="6" y="6" width="12" height="12" rx="2"></rect>' +
      "</svg>",
    eye:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>' +
      '<circle cx="12" cy="12" r="3"></circle>' +
      "</svg>",
    eyeOff:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>' +
      '<line x1="1" y1="1" x2="23" y2="23"></line>' +
      "</svg>",
    undo:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M3 7v6h6"></path>' +
      '<path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"></path>' +
      "</svg>",
    trash:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<polyline points="3 6 5 6 21 6"></polyline>' +
      '<path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>' +
      "</svg>",
    star:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>' +
      "</svg>",
    arrowRight:
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<polyline points="9 18 15 12 9 6"></polyline>' +
      "</svg>"
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getCssVar(name, fallback) {
    try {
      var val = getComputedStyle(document.body).getPropertyValue(name).trim();
      if (val) return val;
    } catch (_) {}
    return fallback;
  }

  function findStarter(hanzi) {
    var lists = [STARTER_WORDS, STARTER_WORDS_HSK2, getHsk3Starters(), STARTER_WORDS_HSK3];
    for (var l = 0; l < lists.length; l++) {
      for (var i = 0; i < lists[l].length; i++) {
        if (lists[l][i].hanzi === hanzi) {
          return lists[l][i];
        }
      }
    }
    return null;
  }

  function splitChars(text) {
    var raw = Array.from(String(text || "").replace(/\s+/g, ""));
    if (raw.length === 0) return ["你", "好"];
    return raw.slice(0, MAX_CHARS);
  }

  function extractCjkChars(text) {
    var chars = Array.from(String(text || ""));
    var out = [];
    for (var i = 0; i < chars.length; i++) {
      var cp = typeof chars[i].codePointAt === "function" ? chars[i].codePointAt(0) : chars[i].charCodeAt(0);
      if (
        (cp >= 0x4e00 && cp <= 0x9fff) ||
        (cp >= 0x3400 && cp <= 0x4dbf) ||
        (cp >= 0xf900 && cp <= 0xfaff) ||
        (cp >= 0x20000 && cp <= 0x2fa1f)
      ) {
        out.push(chars[i]);
      }
    }
    return out.join("");
  }

  var frameFlashTimers = typeof WeakMap === "function" ? new WeakMap() : null;

  function flashFrame(frame, cls) {
    if (!frame) return;
    var animCls = cls || "flash";
    var prevTimer = frameFlashTimers ? frameFlashTimers.get(frame) : frame._flashTimer;
    if (prevTimer) clearTimeout(prevTimer);
    frame.classList.remove("flash", "cv-stroke-ok-flash", "cv-stroke-err-flash");
    void frame.offsetWidth;
    frame.classList.add(animCls);
    var dur = animCls === "flash" ? 460 : 320;
    var nextTimer = setTimeout(function () {
      frame.classList.remove(animCls);
      if (frameFlashTimers) frameFlashTimers.delete(frame);
      else frame._flashTimer = null;
    }, dur);
    if (frameFlashTimers) frameFlashTimers.set(frame, nextTimer);
    else frame._flashTimer = nextTimer;
  }

  function dist2D(ax, ay, bx, by) {
    var dx = bx - ax;
    var dy = by - ay;
    return Math.sqrt(dx * dx + dy * dy);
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

  function drawCalligraphyStroke(ctx, points, baseWidth) {
    if (!points || points.length === 0) return;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    var minW = baseWidth * 0.56;
    var maxW = baseWidth * 1.18;

    if (points.length === 1) {
      ctx.beginPath();
      ctx.arc(points[0].x, points[0].y, baseWidth * 0.56, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    var n = points.length;
    var widths = new Array(n);
    widths[0] = baseWidth * 1.12;
    var smoothV = 0.22;

    for (var i = 1; i < n; i++) {
      var dist = dist2D(points[i - 1].x, points[i - 1].y, points[i].x, points[i].y);
      var dt =
        typeof points[i].t === "number" && typeof points[i - 1].t === "number"
          ? points[i].t - points[i - 1].t
          : 16;
      dt = Math.max(4, Math.min(80, dt));
      var rawV = dist / dt;
      smoothV = smoothV * 0.66 + rawV * 0.34;
      var norm = Math.max(0, Math.min(1, (smoothV - 0.14) / 1.65));
      widths[i] = maxW - norm * (maxW - minW);
    }

    if (n >= 3 && widths[n - 1] < baseWidth * 0.96) {
      widths[n - 1] = Math.max(minW, widths[n - 1] * 0.86);
    }

    function strokeTaperedQuad(x0, y0, cx, cy, x1, y1, w0, w1) {
      var segLen = dist2D(x0, y0, cx, cy) + dist2D(cx, cy, x1, y1);
      var steps = Math.max(1, Math.min(6, Math.ceil(Math.max(segLen / 7, Math.abs(w1 - w0) / 0.4))));
      var px = x0;
      var py = y0;
      for (var s = 1; s <= steps; s++) {
        var u = s / steps;
        var inv = 1 - u;
        var nx = inv * inv * x0 + 2 * inv * u * cx + u * u * x1;
        var ny = inv * inv * y0 + 2 * inv * u * cy + u * u * y1;
        ctx.lineWidth = w0 + (w1 - w0) * ((s - 0.5) / steps);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(nx, ny);
        ctx.stroke();
        px = nx;
        py = ny;
      }
    }

    if (n === 2) {
      var mx2 = (points[0].x + points[1].x) * 0.5;
      var my2 = (points[0].y + points[1].y) * 0.5;
      strokeTaperedQuad(points[0].x, points[0].y, mx2, my2, points[1].x, points[1].y, widths[0], widths[1]);
      return;
    }

    var prevX = points[0].x;
    var prevY = points[0].y;
    var prevW = widths[0];

    for (var j = 1; j < n - 1; j++) {
      var midX = (points[j].x + points[j + 1].x) * 0.5;
      var midY = (points[j].y + points[j + 1].y) * 0.5;
      var midW = (widths[j] + widths[j + 1]) * 0.5;
      strokeTaperedQuad(prevX, prevY, points[j].x, points[j].y, midX, midY, prevW, midW);
      prevX = midX;
      prevY = midY;
      prevW = midW;
    }

    var last = points[n - 1];
    var tailCx = (prevX + last.x) * 0.5;
    var tailCy = (prevY + last.y) * 0.5;
    strokeTaperedQuad(prevX, prevY, tailCx, tailCy, last.x, last.y, prevW, widths[n - 1]);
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
      ctx.setLineDash([5, 6]);
      ctx.strokeStyle = diagColor;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w, h);
      ctx.moveTo(w, 0);
      ctx.lineTo(0, h);
      ctx.stroke();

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

  function getWideFontSize(charCount, padWidth, padHeight) {
    var count = Math.max(1, charCount);
    var w = padWidth || WIDE_MAX_WIDTH;
    var h = padHeight || WIDE_DEFAULT_HEIGHT;
    var maxByH = Math.round(h * 0.72);
    var maxByW = Math.floor((w - 28) / count);
    return Math.max(44, Math.min(168, maxByH, maxByW));
  }

  function getInkWidth(pad) {
    if (!pad.wide) return 12;
    var boxes = getPadBoxes(pad);
    var size = boxes.length > 0 ? boxes[0].size : 140;
    return Math.max(6, Math.min(11, Math.round((size / BOX_SIZE) * 12 * 10) / 10));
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

    var radStrokes = [];
    if (Array.isArray(raw.radStrokes)) {
      for (var r = 0; r < raw.radStrokes.length; r++) {
        var ri = Number(raw.radStrokes[r]);
        if (ri >= 0 && ri < prepared.length && Math.floor(ri) === ri && radStrokes.indexOf(ri) === -1) {
          radStrokes.push(ri);
        }
      }
    }

    return {
      char: ch,
      count: prepared.length,
      strokes: prepared,
      radStrokes: radStrokes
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

    var cp = typeof ch.codePointAt === "function" ? ch.codePointAt(0) : ch.charCodeAt(0);
    var code = cp.toString(16).padStart(4, "0");
    var offlineList = Array.isArray(window.OFFLINE_STROKES) ? window.OFFLINE_STROKES : null;
    var hasBundled = !offlineList || offlineList.indexOf(code) !== -1;
    var primaryUrl = hasBundled ? "./assets/strokes/" + code + ".json" : "/strokes?char=" + encodeURIComponent(ch);

    var req = fetch(primaryUrl)
      .then(function (res) {
        if (res.ok) return res.json();
        if (hasBundled && location.protocol.startsWith("http")) {
          return fetch("/strokes?char=" + encodeURIComponent(ch)).then(function (r2) {
            if (r2.ok) return r2.json();
            if (r2.status === 404) strokeCache.set(ch, null);
            return null;
          });
        }
        if (res.status === 404) {
          strokeCache.set(ch, null);
        }
        return null;
      })
      .then(function (json) {
        if (!json) return null;
        var prepared = prepareStrokeData(ch, json);
        if (prepared) {
          strokeCache.set(ch, prepared);
        }
        return prepared;
      })
      .catch(function () {
        // Never cache null on transient network errors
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
      return [{ char: pad.text, ox: 0, oy: 0, size: Math.min(pad.width, pad.height) }];
    }
    var chars = Array.from(pad.text);
    var count = Math.max(1, chars.length);
    var availW = Math.max(80, pad.width - 24);
    var boxSize = Math.min(pad.height - 12, Math.floor(availW / count));
    boxSize = Math.max(48, Math.min(BOX_SIZE, boxSize));
    var step = Math.min(boxSize, Math.floor(availW / count));
    var totalSpan = (count - 1) * step + boxSize;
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

  function getMedianAimPoint(median, box, targetPx) {
    if (!median || median.length < 2) return null;
    var p0 = mapStrokePt(median[0], box);
    var acc = 0;
    var prev = p0;
    for (var m = 1; m < median.length; m++) {
      var cur = mapStrokePt(median[m], box);
      var seg = dist2D(prev.x, prev.y, cur.x, cur.y);
      if (acc + seg >= targetPx && seg > 0.001) {
        var frac = (targetPx - acc) / seg;
        return {
          x: prev.x + (cur.x - prev.x) * frac,
          y: prev.y + (cur.y - prev.y) * frac,
          dist: targetPx
        };
      }
      acc += seg;
      prev = cur;
    }
    return { x: prev.x, y: prev.y, dist: acc };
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

  function drawDilatedStroke(ctx, stroke, box, dilateWidth, color) {
    if (stroke.path2d) {
      var scale = box.size / 1024;
      ctx.save();
      ctx.translate(box.ox, box.oy);
      ctx.scale(scale, scale);
      ctx.translate(0, 900);
      ctx.scale(1, -1);
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.lineWidth = dilateWidth / Math.max(0.05, scale);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.miterLimit = 2;
      ctx.fill(stroke.path2d);
      ctx.stroke(stroke.path2d);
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
      drawStrokePath(ctx, pts, Math.max(8, box.size * 0.044) + dilateWidth);
      ctx.restore();
    }
  }

  function drawAnimatingStroke(ctx, stroke, box, progress, primaryColor, isDark) {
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
      ctx.globalAlpha = isDark ? 0.32 : 0.24;
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.arc(tipPt.x, tipPt.y, haloR, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.arc(tipPt.x, tipPt.y, coreR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawStrokeAnimOverlay(ctx, animItems, isDark) {
    if (!animItems || animItems.length === 0) return;

    var isLv3 = document.body.classList.contains("level-hsk3");
    var isLv2 = !isLv3 && document.body.classList.contains("level-hsk2");
    var fallbackPrimary = isLv3
      ? (isDark ? "#6e9eff" : "#1d4ed8")
      : (isLv2 ? (isDark ? "#a385ff" : "#6d28d9") : (isDark ? "#2dd4bf" : "#0d6962"));
    var primaryColor = getCssVar("--primary", fallbackPrimary);

    for (var i = 0; i < animItems.length; i++) {
      var item = animItems[i];
      if (!item.data) continue;

      var limit = Math.min(item.completedCount, item.data.count);
      if (limit > 0) {
        ctx.save();
        ctx.globalAlpha = isDark ? 0.34 : 0.28;
        for (var s = 0; s < limit; s++) {
          drawFilledStroke(ctx, item.data.strokes[s], item.box, primaryColor);
        }
        ctx.restore();
      }

      if (item.activeStrokeIdx >= 0 && item.activeStrokeIdx < item.data.count) {
        drawAnimatingStroke(
          ctx,
          item.data.strokes[item.activeStrokeIdx],
          item.box,
          item.progress,
          primaryColor,
          isDark
        );
      }
    }
  }

  window.initCanvasModule = function (root, api, opts) {
    if (!root) return null;
    var options = opts && typeof opts === "object" ? opts : {};
    var isCompact = !!options.compact;
    var lockGuide = !!options.lockGuide;
    var activeLevel = normalizeLevel(
      options.level !== undefined ? options.level : (api && typeof api.getLevel === "function" ? api.getLevel() : 1)
    );

    var safeApi = {
      speak: function (text) {
        if (api && typeof api.speak === "function") api.speak(text);
      },
      stopAudio: function () {
        if (api && typeof api.stopAudio === "function") api.stopAudio();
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
      },
      haptic: function (type) {
        if (api && typeof api.haptic === "function") {
          try {
            api.haptic(type);
          } catch (_) {}
        }
      },
      playSfx: function (kind) {
        if (api && typeof api.playSfx === "function") {
          try {
            api.playSfx(kind);
          } catch (_) {}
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
      hanko: {
        has: function (hz) {
          return !!(api && api.hanko && typeof api.hanko.has === "function" && api.hanko.has(hz));
        },
        mark: function (hz) {
          if (api && api.hanko && typeof api.hanko.mark === "function") {
            api.hanko.mark(hz);
          }
        },
        count: function () {
          return api && api.hanko && typeof api.hanko.count === "function" ? api.hanko.count() : 0;
        }
      },
      icon: function (name) {
        if (api && api.icons && api.icons[name]) {
          var v = api.icons[name];
          if (typeof v === "function") return v();
          if (typeof v === "string") return v;
        }
        return FALLBACK_ICONS[name] || "";
      }
    };

    function setBtnIconLabel(btn, iconName, labelText) {
      btn.innerHTML =
        '<span class="cv-ico" aria-hidden="true">' +
        safeApi.icon(iconName) +
        "</span>" +
        (labelText ? "<span>" + escapeHtml(labelText) + "</span>" : "");
    }

    var firstStarter = getStarterWords(activeLevel)[0];
    var state = {
      hanzi: firstStarter.hanzi,
      pinyin: firstStarter.pinyin,
      meaning: firstStarter.meaning,
      mode: "boxes",
      showGuide: lockGuide ? false : (typeof options.initialGuide === "boolean" ? options.initialGuide : true),
      charIdx: 0,
      passedChars: new Set(),
      charScores: Object.create(null),
      charUserStrokes: Object.create(null),
      charOfficialStrokes: Object.create(null),
      charReversed: Object.create(null),
      charAvgDot: Object.create(null),
      charOrderIssues: Object.create(null),
      charOrderPenalty: Object.create(null),
      pendingAutoIdx: -1,
      readyForNext: false,
      pads: [],
      history: [],
      animPlaying: false,
      animGen: 0,
      animRafId: null,
      pendingChipScroll: false
    };

    var autoAdvanceTimer = null;
    function clearAutoAdvance() {
      if (autoAdvanceTimer) {
        clearTimeout(autoAdvanceTimer);
        autoAdvanceTimer = null;
      }
    }

    var peekTimer = null;
    var isPeeking = false;
    function clearPeek() {
      if (peekTimer) {
        clearTimeout(peekTimer);
        peekTimer = null;
      }
      isPeeking = false;
    }

    function useSingleFocus() {
      if (state.mode !== "boxes") return false;
      var chars = splitChars(state.hanzi);
      if (chars.length <= 1) return false;
      return isCompact || (typeof window !== "undefined" && window.innerWidth <= 680);
    }
    var lastSingleFocus = false;

    var rewardedWords = new Set();

    // Reusable offscreen canvases for offline pixel-mask scoring
    var refCanvas = document.createElement("canvas");
    var usrCanvas = document.createElement("canvas");
    var refCtx = refCanvas.getContext("2d", { willReadFrequently: true });
    var usrCtx = usrCanvas.getContext("2d", { willReadFrequently: true });

    root.innerHTML = "";
    if (isCompact && root.classList) {
      root.classList.add("cv-compact-merged");
    }
    var card = document.createElement("div");
    card.className = isCompact ? "card cv-compact cv-compact-merged" : "card";

    // 1. Header row: tone-colored hanzi + pinyin + meaning on left, Boxes | Free switch on right
    var headerRow = document.createElement("div");
    headerRow.className = "cv-header";

    var wordCol = document.createElement("div");
    wordCol.className = "cv-word-col cv-word-tap";
    wordCol.setAttribute("role", "button");
    wordCol.setAttribute("tabindex", "0");
    wordCol.title = "Tap to hear pronunciation";

    var hanziRow = document.createElement("div");
    hanziRow.className = "gap";
    hanziRow.style.gap = "8px";

    var hanziEl = document.createElement("div");
    hanziEl.className = "hanzi cv-hanzi";

    var speakBtn = document.createElement("button");
    speakBtn.type = "button";
    speakBtn.className = "btn btn-soft btn-icon";
    speakBtn.style.width = "32px";
    speakBtn.style.height = "32px";
    speakBtn.style.borderRadius = "999px";
    speakBtn.title = "Pronounce word";
    speakBtn.setAttribute("aria-label", "Pronounce word");
    speakBtn.innerHTML = '<span class="cv-ico" aria-hidden="true">' + safeApi.icon("speaker") + "</span>";

    hanziRow.appendChild(hanziEl);
    hanziRow.appendChild(speakBtn);

    var metaRow = document.createElement("div");
    metaRow.className = "cv-meta";

    var pinyinEl = document.createElement("span");
    pinyinEl.className = "pinyin";

    var sepEl = document.createElement("span");
    sepEl.className = "muted";
    sepEl.textContent = "·";

    var meaningEl = document.createElement("span");
    meaningEl.className = "small muted";

    metaRow.appendChild(pinyinEl);
    metaRow.appendChild(sepEl);
    metaRow.appendChild(meaningEl);

    wordCol.appendChild(hanziRow);
    wordCol.appendChild(metaRow);

    var seg = document.createElement("div");
    seg.className = "seg";
    seg.style.width = "auto";
    seg.setAttribute("role", "group");
    seg.setAttribute("aria-label", "Writing grid mode");

    var boxesBtn = document.createElement("button");
    boxesBtn.type = "button";
    boxesBtn.className = "active";
    boxesBtn.textContent = "Boxes";
    boxesBtn.setAttribute("aria-pressed", "true");

    var freehandBtn = document.createElement("button");
    freehandBtn.type = "button";
    freehandBtn.textContent = "Free";
    freehandBtn.setAttribute("aria-pressed", "false");

    seg.appendChild(boxesBtn);
    seg.appendChild(freehandBtn);

    headerRow.appendChild(wordCol);
    if (!isCompact) {
      headerRow.appendChild(seg);
    }

    // 1b. Compact 1-line Radical Breakdown & Memory Hook (auto-hidden when Guide is OFF)
    var intelHookEl = document.createElement("div");
    intelHookEl.className = "intel-hook cv-intel-hook hidden";
    intelHookEl.setAttribute("aria-live", "polite");

    // 2. Quick-pick Horizontal Chip Bar with progressive "+ Custom" toggle chip
    var chipRow = document.createElement("div");
    chipRow.className = "chip-row";
    chipRow.setAttribute("role", "group");
    chipRow.setAttribute("aria-label", "Starter words");

    var customToggleChip = document.createElement("button");
    customToggleChip.type = "button";
    customToggleChip.className = "chip";
    customToggleChip.textContent = "+ Custom";
    customToggleChip.title = "Type any custom Chinese word";
    chipRow.appendChild(customToggleChip);

    var chipEntries = [];
    var lastFrontierKey = "";

    function hasValidOfflineStrokes(hanzi) {
      var chars = splitChars(hanzi);
      if (!chars.length) return false;
      var offlineList = Array.isArray(window.OFFLINE_STROKES) ? window.OFFLINE_STROKES : null;
      for (var i = 0; i < chars.length; i++) {
        var ch = chars[i];
        if (!/[\u4e00-\u9fff]/.test(ch)) return false;
        if (offlineList) {
          var cp = typeof ch.codePointAt === "function" ? ch.codePointAt(0) : ch.charCodeAt(0);
          var code = cp.toString(16).padStart(4, "0");
          if (offlineList.indexOf(code) === -1) return false;
        }
      }
      return true;
    }

    function getFrontierDueStarters(lv, baseList) {
      var bridge = window.NIHAO_HSK_BRIDGE;
      if (!bridge || typeof bridge.getRunFrontierPool !== "function") return [];
      var pool = null;
      try {
        pool = bridge.getRunFrontierPool(lv);
      } catch (_) {
        pool = null;
      }
      if (!pool || typeof pool !== "object") return [];
      var existing = new Set();
      for (var b = 0; b < baseList.length; b++) {
        existing.add(baseList[b].hanzi);
      }
      var candidates = (Array.isArray(pool.due) ? pool.due : []).concat(Array.isArray(pool.learning) ? pool.learning : []);
      var out = [];
      for (var i = 0; i < candidates.length && out.length < 3; i++) {
        var w = candidates[i];
        if (!w || !w.h || existing.has(w.h)) continue;
        if (Array.from(w.h).length > MAX_CHARS) continue;
        if (!hasValidOfflineStrokes(w.h)) continue;
        existing.add(w.h);
        out.push({
          hanzi: w.h,
          pinyin: w.p || "",
          meaning: w.m || "",
          isDue: true
        });
      }
      return out;
    }

    function renderStarterChip(entry) {
      var mastered = safeApi.hanko.has(entry.hanzi);
      entry.el.classList.toggle("is-mastered", mastered);
      entry.el.classList.toggle("is-due", !!entry.isDue);
      entry.el.title =
        (entry.isDue ? "Due · " : "") +
        entry.hanzi +
        " · " +
        entry.pinyin +
        " (" +
        entry.meaning +
        ")" +
        (mastered ? " · Mastered (优)" : "");
      if (mastered) {
        entry.el.innerHTML =
          escapeHtml(entry.hanzi) +
          ' <span class="hanko-mini" aria-hidden="true">优</span>';
      } else if (entry.isDue) {
        entry.el.innerHTML =
          escapeHtml(entry.hanzi) +
          ' <span class="small muted" style="font-size:10px;opacity:0.78" aria-hidden="true">Due</span>';
      } else {
        entry.el.textContent = entry.hanzi;
      }
      entry.mastered = mastered;
    }

    function syncStarterChipSeals() {
      for (var i = 0; i < chipEntries.length; i++) {
        var entry = chipEntries[i];
        var mastered = safeApi.hanko.has(entry.hanzi);
        if (mastered !== entry.mastered) {
          renderStarterChip(entry);
        }
      }
    }

    function populateStarterChips() {
      while (chipRow.children.length > 1) {
        chipRow.removeChild(chipRow.lastChild);
      }
      chipEntries = [];
      var baseList = getStarterWords(activeLevel);
      var dueList = isCompact ? [] : getFrontierDueStarters(activeLevel, baseList);
      lastFrontierKey = activeLevel + "|" + dueList.map(function (d) { return d.hanzi; }).join(",");
      var list = dueList.concat(baseList);
      for (var w = 0; w < list.length; w++) {
        (function (item) {
          var chip = document.createElement("button");
          chip.type = "button";
          chip.className = "chip" + (item.isDue ? " is-due" : "");
          chip.dataset.hanzi = item.hanzi;
          if (item.isDue) chip.dataset.due = "1";
          chip.setAttribute("aria-pressed", "false");
          chip.addEventListener("click", function () {
            safeApi.haptic("tap");
            customForm.classList.add("hidden");
            customToggleChip.classList.remove("active");
            loadWord(item.hanzi, item.pinyin, item.meaning);
          });
          var entry = {
            hanzi: item.hanzi,
            pinyin: item.pinyin,
            meaning: item.meaning,
            isDue: !!item.isDue,
            el: chip,
            mastered: false
          };
          renderStarterChip(entry);
          chipRow.appendChild(chip);
          chipEntries.push(entry);
        })(list[w]);
      }
    }

    function syncFrontierStarterChips() {
      if (isCompact) return;
      var baseList = getStarterWords(activeLevel);
      var dueList = getFrontierDueStarters(activeLevel, baseList);
      var nextKey = activeLevel + "|" + dueList.map(function (d) { return d.hanzi; }).join(",");
      if (nextKey !== lastFrontierKey) {
        populateStarterChips();
        updateActiveChip(false);
      }
    }
    populateStarterChips();

    var customForm = document.createElement("form");
    customForm.className = "cv-custom-form hidden";
    customForm.setAttribute("autocomplete", "off");

    var customInput = document.createElement("input");
    customInput.type = "text";
    customInput.className = "input cv-custom-input";
    customInput.placeholder = "Type any Chinese word...";
    customInput.setAttribute("aria-label", "Type any Chinese word");
    customInput.setAttribute("enterkeyhint", "go");

    var goBtn = document.createElement("button");
    goBtn.type = "submit";
    goBtn.className = "btn btn-primary cv-go-btn";
    goBtn.textContent = "Go";

    customForm.appendChild(customInput);
    customForm.appendChild(goBtn);

    customToggleChip.addEventListener("click", function () {
      safeApi.haptic("tap");
      var open = !customForm.classList.toggle("hidden");
      customToggleChip.classList.toggle("active", open);
      if (open) customInput.focus();
    });

    // 3. Quiet 4-icon thumb toolbar directly below the canvas
    var toolsStrip = document.createElement("div");
    toolsStrip.className = "cv-tools-zen";
    toolsStrip.setAttribute("role", "toolbar");
    toolsStrip.setAttribute("aria-label", "Canvas tools");

    var animateBtn = document.createElement("button");
    animateBtn.type = "button";
    animateBtn.className = "btn btn-soft cv-tool-btn";

    var guideBtn = document.createElement("button");
    guideBtn.type = "button";
    guideBtn.className = "btn btn-soft cv-tool-btn";

    var undoBtn = document.createElement("button");
    undoBtn.type = "button";
    undoBtn.className = "btn btn-soft cv-tool-btn";
    undoBtn.title = "Undo last stroke";
    setBtnIconLabel(undoBtn, "undo", "Undo");

    var clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "btn btn-soft cv-tool-btn";
    clearBtn.title = "Clear canvas";
    setBtnIconLabel(clearBtn, "trash", "Clear");

    toolsStrip.appendChild(animateBtn);
    toolsStrip.appendChild(guideBtn);
    toolsStrip.appendChild(undoBtn);
    toolsStrip.appendChild(clearBtn);
    if (lockGuide) {
      animateBtn.disabled = true;
      animateBtn.classList.add("hidden");
      animateBtn.setAttribute("aria-hidden", "true");
      guideBtn.disabled = true;
      guideBtn.classList.add("hidden");
      guideBtn.setAttribute("aria-hidden", "true");
    }

    // 3b. Character Stepper for giant 1-character-at-a-time finger writing on mobile & Quiz popup
    var charStepperEl = document.createElement("div");
    charStepperEl.className = "cv-char-stepper hidden";
    charStepperEl.setAttribute("role", "tablist");
    charStepperEl.setAttribute("aria-label", "Select character to write");

    // 4. HERO Canvas Container front and center
    var canvasWrap = document.createElement("div");
    canvasWrap.className = "canvas-wrap";

    // 5. Progressive Feedback Banner
    var bannerEl = document.createElement("div");
    bannerEl.className = "banner hidden";
    bannerEl.setAttribute("role", "status");
    bannerEl.setAttribute("aria-live", "polite");

    // 6. Primary Check CTA
    var checkBtn = document.createElement("button");
    checkBtn.type = "button";
    checkBtn.className = "btn btn-primary btn-duo-cta is-idle";
    setBtnIconLabel(checkBtn, "check", "Check Writing");

    function syncCheckBtnIdle() {
      if (state.readyForNext) {
        checkBtn.classList.remove("is-idle");
        return;
      }
      var any = false;
      for (var i = 0; i < state.pads.length; i++) {
        if (state.pads[i].strokes.length > 0) {
          any = true;
          break;
        }
      }
      checkBtn.classList.toggle("is-idle", !any);
    }

    function getNextStarterWord() {
      var list = chipEntries.length > 0 ? chipEntries : getStarterWords(activeLevel);
      if (!list || list.length === 0) return null;
      var curIdx = -1;
      for (var i = 0; i < list.length; i++) {
        if (list[i].hanzi === state.hanzi) {
          curIdx = i;
          break;
        }
      }
      if (curIdx >= 0) {
        return list[(curIdx + 1) % list.length];
      }
      for (var j = 0; j < list.length; j++) {
        if (!safeApi.hanko.has(list[j].hanzi)) return list[j];
      }
      return list[0];
    }

    function setCheckBtnNext(nextWord) {
      if (isCompact || !nextWord) {
        state.readyForNext = false;
        setBtnIconLabel(checkBtn, "check", "Check Writing");
        syncCheckBtnIdle();
        return;
      }
      state.readyForNext = true;
      checkBtn.classList.remove("is-idle");
      var nextLabel = state.showGuide ? "Next Word · " + nextWord.hanzi : "Next Word";
      setBtnIconLabel(checkBtn, "arrowRight", nextLabel);
    }

    function resetCheckBtn() {
      if (state.readyForNext) {
        state.readyForNext = false;
        setBtnIconLabel(checkBtn, "check", "Check Writing");
      }
      syncCheckBtnIdle();
    }

    card.appendChild(headerRow);
    card.appendChild(intelHookEl);
    if (!isCompact) {
      card.appendChild(chipRow);
      card.appendChild(customForm);
    }
    card.appendChild(charStepperEl);
    card.appendChild(canvasWrap);
    card.appendChild(toolsStrip);
    card.appendChild(bannerEl);
    card.appendChild(checkBtn);
    root.appendChild(card);

    function renderCharStepper() {
      var chars = splitChars(state.hanzi);
      var focused = useSingleFocus();
      if (!focused || chars.length <= 1) {
        charStepperEl.classList.add("hidden");
        charStepperEl.innerHTML = "";
        return;
      }
      charStepperEl.classList.remove("hidden");
      charStepperEl.innerHTML = "";
      if (state.charIdx >= chars.length) state.charIdx = 0;

      var pillsWrap = document.createElement("div");
      pillsWrap.className = "cv-char-pills";
      for (var i = 0; i < chars.length; i++) {
        (function (idx, ch) {
          var btn = document.createElement("button");
          btn.type = "button";
          var isAct = idx === state.charIdx;
          var isDone = state.passedChars.has(idx);
          btn.className = "cv-char-pill" + (isAct ? " active" : "") + (isDone ? " done" : "");
          btn.setAttribute("role", "tab");
          btn.setAttribute("aria-selected", isAct ? "true" : "false");
          btn.innerHTML =
            '<span class="cv-char-num">' + (idx + 1) + '</span>' +
            '<span class="cv-char-hz">' + escapeHtml(lockGuide ? "•" : ch) + '</span>' +
            (isDone ? '<span class="cv-char-chk" aria-hidden="true">' + safeApi.icon("check") + '</span>' : '');
          btn.addEventListener("click", function () {
            if (state.charIdx === idx) return;
            safeApi.haptic("tap");
            clearAutoAdvance();
            state.charIdx = idx;
            setBanner("", "");
            buildPads();
          });
          pillsWrap.appendChild(btn);
        })(i, chars[i]);
      }
      var statusEl = document.createElement("span");
      statusEl.className = "small muted cv-char-count";
      statusEl.textContent = "Char " + (state.charIdx + 1) + " of " + chars.length;
      charStepperEl.appendChild(pillsWrap);
      charStepperEl.appendChild(statusEl);
      syncRecallMask();
    }

    function clearSeals(targetPad) {
      if (targetPad && targetPad.frame) {
        var one = targetPad.frame.querySelector(".cv-seal-stamp");
        if (one) one.remove();
        return;
      }
      for (var i = 0; i < state.pads.length; i++) {
        var stamp = state.pads[i].frame.querySelector(".cv-seal-stamp");
        if (stamp) stamp.remove();
      }
    }

    function updateAnimateBtn() {
      if (state.animPlaying) {
        setBtnIconLabel(animateBtn, "stop", "Stop");
        animateBtn.classList.add("is-playing");
        animateBtn.setAttribute("aria-pressed", "true");
        animateBtn.title = "Stop stroke animation";
      } else {
        setBtnIconLabel(animateBtn, "play", "Animate");
        animateBtn.classList.remove("is-playing");
        animateBtn.setAttribute("aria-pressed", "false");
        animateBtn.title = "Animate stroke order";
      }
    }

    function updateGuideBtn() {
      setBtnIconLabel(guideBtn, state.showGuide ? "eye" : "eyeOff", "Guide");
      guideBtn.classList.toggle("active", state.showGuide);
      guideBtn.setAttribute("aria-pressed", state.showGuide ? "true" : "false");
      guideBtn.title = state.showGuide ? "Guide: On" : "Guide: Off";
    }

    updateAnimateBtn();
    updateGuideBtn();

    function setBanner(message, tone, opts) {
      if (!message) {
        bannerEl.className = "banner hidden";
        bannerEl.textContent = "";
        return;
      }
      bannerEl.className = "banner" + (tone ? " " + tone : "");
      if (!opts || (!opts.icon && !opts.stars)) {
        bannerEl.textContent = message;
        return;
      }
      var html = '<span class="cv-banner-inner">';
      if (opts.stars && opts.stars > 0) {
        html += '<span class="cv-stars" aria-label="' + opts.stars + ' out of 3 stars">';
        for (var s = 0; s < opts.stars; s++) {
          html += safeApi.icon("star");
        }
        html += "</span>";
      } else if (opts.icon) {
        html += '<span class="cv-ico" aria-hidden="true">' + safeApi.icon(opts.icon) + "</span>";
      }
      html += "<span>" + escapeHtml(message) + "</span></span>";
      bannerEl.innerHTML = html;
    }

    function scrollActiveChip(activeEl) {
      if (!activeEl || chipRow.clientWidth <= 0) return false;
      var targetLeft = activeEl.offsetLeft - (chipRow.clientWidth - activeEl.offsetWidth) * 0.5;
      var clamped = Math.max(0, targetLeft);
      if (typeof chipRow.scrollTo === "function") {
        chipRow.scrollTo({ left: clamped, behavior: "smooth" });
      } else {
        chipRow.scrollLeft = clamped;
      }
      return true;
    }

    function updateActiveChip(shouldScroll) {
      var activeEl = null;
      for (var i = 0; i < chipEntries.length; i++) {
        var entry = chipEntries[i];
        var isMatch = entry.hanzi === state.hanzi;
        entry.el.classList.toggle("active", isMatch);
        entry.el.setAttribute("aria-pressed", isMatch ? "true" : "false");
        if (isMatch) activeEl = entry.el;
      }
      if (activeEl && shouldScroll) {
        state.pendingChipScroll = !scrollActiveChip(activeEl);
      } else {
        state.pendingChipScroll = false;
      }
    }

    function syncRecallMask() {
      var masked = !state.showGuide && !lockGuide && !isPeeking;
      hanziEl.classList.toggle("cv-peek-mask", masked);
      hanziEl.classList.toggle("cv-locked-mask", lockGuide);
      wordCol.title = lockGuide
        ? "Tap to hear pronunciation"
        : (masked ? "Tap to peek character & hear pronunciation" : "Tap to hear pronunciation");
      if (charStepperEl) {
        var hzEls = charStepperEl.querySelectorAll(".cv-char-hz");
        for (var i = 0; i < hzEls.length; i++) {
          hzEls[i].classList.toggle("cv-peek-mask", masked);
          hzEls[i].classList.toggle("cv-locked-mask", lockGuide);
        }
      }
    }

    function formatCanvasIntelParts(entry) {
      if (!entry || typeof entry !== "object") return "";
      var rawParts = entry.parts || entry.components || entry.breakdown || entry.radicals || entry.composition || entry.decomp || entry.p || "";
      if (Array.isArray(rawParts)) {
        return rawParts
          .map(function (item) {
            if (typeof item === "string") return item.trim();
            if (item && typeof item === "object") {
              var sym = item.char || item.r || item.rad || item.radical || item.h || "";
              var mean = item.meaning || item.m || item.gloss || item.name || "";
              return (sym + (mean ? " " + mean : "")).trim();
            }
            return "";
          })
          .filter(Boolean)
          .join(" + ");
      }
      if (typeof rawParts === "string" && rawParts.trim()) {
        return rawParts.trim();
      }
      var rad = entry.radical || entry.rad || entry.r || "";
      var radMean = entry.radicalMeaning || entry.radMeaning || entry.radMean || entry.rm || (entry.hook ? entry.m : "") || "";
      if (rad) {
        return (rad + (radMean ? " " + radMean : "")).trim();
      }
      return "";
    }

    function formatCanvasIntelHook(entry, ch) {
      if (!entry) return "";
      if (typeof entry === "string") return entry.trim();
      if (typeof entry !== "object") return "";
      var raw = entry.hook || entry.mnemonic || entry.story || entry.memory || entry.tip || entry.hint || entry.etymology || entry.m || "";
      if (typeof raw === "string" && raw.trim()) return raw.trim();
      if (typeof entry.h === "string" && entry.h !== ch && /[a-zA-Z]/.test(entry.h)) {
        return entry.h.trim();
      }
      return "";
    }

    function updateIntelHook() {
      if (!intelHookEl) return;
      if (!state.showGuide || typeof window.getHanziIntel !== "function") {
        intelHookEl.classList.add("hidden");
        intelHookEl.innerHTML = "";
        return;
      }
      var chars = splitChars(state.hanzi);
      var focused = useSingleFocus() && chars.length > 1;
      var targetStr = focused ? chars[Math.min(state.charIdx, chars.length - 1)] : state.hanzi;
      var cjkChars = Array.from(String(targetStr || "")).filter(function (ch) { return /[\u4e00-\u9fff]/.test(ch); });
      var uniqueChars = [];
      for (var i = 0; i < cjkChars.length; i++) {
        if (uniqueChars.indexOf(cjkChars[i]) === -1) uniqueChars.push(cjkChars[i]);
      }
      if (uniqueChars.length === 0) {
        intelHookEl.classList.add("hidden");
        intelHookEl.innerHTML = "";
        return;
      }

      var limit = focused ? 1 : (isCompact ? 2 : 3);
      var items = [];
      var direct = null;
      try {
        direct = window.getHanziIntel(targetStr);
      } catch (_) {
        direct = null;
      }

      if (Array.isArray(direct) && direct.length > 0) {
        var seenArr = new Set();
        for (var a = 0; a < direct.length && items.length < limit; a++) {
          var da = direct[a];
          if (!da) continue;
          var ca = (typeof da === "object" && (da.char || da.ch || (da.h && da.h.length === 1 && /[\u4e00-\u9fff]/.test(da.h) ? da.h : ""))) || uniqueChars[a] || "";
          if (ca && seenArr.has(ca)) continue;
          if (ca) seenArr.add(ca);
          items.push({ ch: ca, data: da });
        }
      } else if (direct && typeof direct === "object" && (Array.isArray(direct.items) || Array.isArray(direct.chars))) {
        var arrObj = Array.isArray(direct.items) ? direct.items : direct.chars;
        var seenObj = new Set();
        for (var b = 0; b < arrObj.length && items.length < limit; b++) {
          var db = arrObj[b];
          if (!db) continue;
          var cb = (typeof db === "object" && (db.char || db.ch || (db.h && db.h.length === 1 && /[\u4e00-\u9fff]/.test(db.h) ? db.h : ""))) || uniqueChars[b] || "";
          if (cb && seenObj.has(cb)) continue;
          if (cb) seenObj.add(cb);
          items.push({ ch: cb, data: db });
        }
      } else if (uniqueChars.length === 1) {
        if (direct) items.push({ ch: uniqueChars[0], data: direct });
      } else {
        var isWordEntry = !!(direct && typeof direct === "object" && (direct.word === targetStr || direct.char === targetStr));
        if (isWordEntry) {
          items.push({ ch: targetStr, data: direct });
        } else {
          for (var c = 0; c < uniqueChars.length && items.length < limit; c++) {
            var ch = uniqueChars[c];
            var entry = null;
            try {
              entry = window.getHanziIntel(ch);
            } catch (_) {
              entry = null;
            }
            if (Array.isArray(entry)) entry = entry[0] || null;
            if (entry) items.push({ ch: ch, data: entry });
          }
          if (items.length === 0 && direct) {
            items.push({ ch: uniqueChars[0], data: direct });
          }
        }
      }

      var lines = [];
      for (var li = 0; li < items.length; li++) {
        var it = items[li];
        var parts = formatCanvasIntelParts(it.data);
        var hook = formatCanvasIntelHook(it.data, it.ch);
        if (!parts && !hook) continue;
        var line = it.ch ? ("<strong>" + escapeHtml(it.ch) + "</strong> ") : "";
        if (parts && hook) {
          line += escapeHtml(parts) + " · <em>" + escapeHtml(hook) + "</em>";
        } else if (parts) {
          line += escapeHtml(parts);
        } else {
          line += "<em>" + escapeHtml(hook) + "</em>";
        }
        lines.push(line);
      }

      if (lines.length === 0) {
        intelHookEl.classList.add("hidden");
        intelHookEl.innerHTML = "";
        return;
      }

      intelHookEl.innerHTML = "<div>" + lines.join("<br>") + "</div>";
      intelHookEl.classList.remove("hidden");
    }

    function updateWordDisplay(shouldScrollChip) {
      var colored = state.pinyin ? safeApi.colorize(state.hanzi, state.pinyin) : null;

      if (lockGuide) {
        hanziEl.textContent = "•••";
        hanziEl.setAttribute("aria-label", "Hidden target character");
      } else if (colored && colored.hanziHtml) {
        hanziEl.innerHTML = colored.hanziHtml;
        hanziEl.removeAttribute("aria-label");
      } else {
        hanziEl.textContent = state.hanzi;
        hanziEl.removeAttribute("aria-label");
      }

      if (state.pinyin) {
        if (colored && colored.pinyinHtml) {
          pinyinEl.innerHTML = colored.pinyinHtml;
        } else {
          pinyinEl.textContent = state.pinyin;
        }
        pinyinEl.style.display = "";
      } else {
        pinyinEl.textContent = "";
        pinyinEl.style.display = "none";
      }

      if (state.meaning) {
        meaningEl.textContent = state.meaning;
        meaningEl.style.display = "";
      } else {
        meaningEl.textContent = "";
        meaningEl.style.display = "none";
      }

      sepEl.style.display = state.pinyin && state.meaning ? "" : "none";
      syncRecallMask();
      updateIntelHook();
      updateActiveChip(shouldScrollChip);
    }

    function computeOfficialCount(pad) {
      if (!pad.strokeDataList || pad.strokeDataList.length === 0) return null;
      var total = 0;
      for (var i = 0; i < pad.strokeDataList.length; i++) {
        if (!pad.strokeDataList[i] || !pad.strokeDataList[i].count) return null;
        total += pad.strokeDataList[i].count;
      }
      return total;
    }

    function updateStrokeLabel(pad) {
      if (!pad || !pad.labelEl) return;
      pad.labelEl.classList.remove("cv-stroke-warn");
      pad.labelEl.style.color = "";
      var count = pad.strokes.length;
      var official = pad.officialCount;
      var prefix = state.showGuide ? pad.text + " · " : "";
      if (official) {
        if (count === 0) {
          pad.labelEl.textContent = prefix + official + (official === 1 ? " stroke" : " strokes");
        } else {
          pad.labelEl.textContent = prefix + count + " / " + official + (official === 1 ? " stroke" : " strokes");
        }
        return;
      }
      pad.labelEl.textContent = prefix + count + (count === 1 ? " stroke" : " strokes");
    }

    function syncPadDimensions(pad) {
      if (!pad || !pad.frame || !pad.wide) return false;
      var measuredW = pad.frame.clientWidth || canvasWrap.clientWidth || 0;
      var nextW = Math.max(260, Math.min(WIDE_MAX_WIDTH, Math.round(measuredW || 340)));
      var measuredH = pad.frame.clientHeight || 0;
      var nextH = measuredH >= 160 ? Math.round(measuredH) : WIDE_DEFAULT_HEIGHT;

      if (pad.width !== nextW || pad.height !== nextH) {
        if (pad.width > 0 && pad.height > 0 && pad.strokes.length > 0) {
          var sx = nextW / pad.width;
          var sy = nextH / pad.height;
          for (var s = 0; s < pad.strokes.length; s++) {
            var st = pad.strokes[s];
            for (var p = 0; p < st.length; p++) {
              st[p].x *= sx;
              st[p].y *= sy;
            }
          }
          if (pad.activeStroke) {
            for (var a = 0; a < pad.activeStroke.length; a++) {
              pad.activeStroke[a].x *= sx;
              pad.activeStroke[a].y *= sy;
            }
          }
        }
        pad.width = nextW;
        pad.height = nextH;
        return true;
      }
      return false;
    }

    var cachedThemeKey = "";
    var cachedInkColor = "#eef3fb";
    var cachedGlowColor = "#2dd4bf";

    function getThemeColors(isDark) {
      var isLv3 = document.body.classList.contains("level-hsk3");
      var isLv2 = !isLv3 && document.body.classList.contains("level-hsk2");
      var lvKey = isLv3 ? "3" : (isLv2 ? "2" : "1");
      var key = (isDark ? "d" : "l") + lvKey;
      if (key !== cachedThemeKey) {
        cachedThemeKey = key;
        cachedInkColor = getCssVar("--text", isDark ? "#eef3fb" : "#162032");
        var fallbackGlow = isLv3
          ? (isDark ? "#6e9eff" : "#1d4ed8")
          : (isLv2 ? (isDark ? "#a385ff" : "#6d28d9") : (isDark ? "#2dd4bf" : "#0d6962"));
        cachedGlowColor = getCssVar("--primary", fallbackGlow);
      }
      return { ink: cachedInkColor, glow: cachedGlowColor };
    }

    function ensurePadBgLayer(pad, dpr, isDark) {
      var guideKey = (pad.width | 0) + "x" + (pad.height | 0) + "@" + dpr + "|" + (isDark ? 1 : 0) + "|" + (state.showGuide ? 1 : 0) + "|" + (pad.wide ? 1 : 0) + "|" + (pad.chars ? pad.chars.join("") : "");
      if (pad.strokeDataList) {
        for (var k = 0; k < pad.strokeDataList.length; k++) {
          var sdKey = pad.strokeDataList[k];
          guideKey += ":" + (sdKey ? sdKey.count + "r" + (sdKey.radStrokes ? sdKey.radStrokes.length : 0) : 0);
        }
      }
      if (pad._bgCanvas && pad._bgKey === guideKey) return pad._bgCanvas;

      var bg = pad._bgCanvas || document.createElement("canvas");
      var targetW = Math.round(pad.width * dpr);
      var targetH = Math.round(pad.height * dpr);
      if (bg.width !== targetW || bg.height !== targetH) {
        bg.width = targetW;
        bg.height = targetH;
      }
      var bctx = bg.getContext("2d");
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bctx.clearRect(0, 0, pad.width, pad.height);
      drawTianzigeGrid(bctx, pad.width, pad.height, pad.wide, isDark);

      if (state.showGuide) {
        var guideColor = isDark ? "rgba(238, 242, 250, 0.16)" : "rgba(15, 23, 42, 0.13)";
        var radGuideColor = isDark ? "rgba(245, 185, 66, 0.24)" : "rgba(180, 110, 10, 0.22)";
        var boxes = getPadBoxes(pad);
        bctx.save();
        for (var bi = 0; bi < boxes.length; bi++) {
          var box = boxes[bi];
          var sData = pad.strokeDataList && pad.strokeDataList[bi];
          if (sData && sData.strokes && sData.strokes.length > 0) {
            var radList =
              Array.isArray(sData.radStrokes) &&
              sData.radStrokes.length > 0 &&
              sData.radStrokes.length < sData.strokes.length
                ? sData.radStrokes
                : null;
            for (var si = 0; si < sData.strokes.length; si++) {
              var isRad = !!(radList && radList.indexOf(si) !== -1);
              drawFilledStroke(bctx, sData.strokes[si], box, isRad ? radGuideColor : guideColor);
            }
          } else {
            bctx.fillStyle = guideColor;
            var fallbackFontSize = pad.wide
              ? Math.round(box.size * 0.72)
              : Math.round(pad.width * 0.72);
            drawCenteredText(
              bctx,
              box.char,
              box.ox + box.size * 0.5,
              box.oy + box.size * 0.5,
              fallbackFontSize,
              0
            );
          }
        }
        bctx.restore();
      }
      pad._bgCanvas = bg;
      pad._bgKey = guideKey;
      return bg;
    }

    function schedulePadRender(pad) {
      if (pad._renderRaf) return;
      pad._renderRaf = requestAnimationFrame(function () {
        pad._renderRaf = null;
        renderPad(pad, true);
      });
    }

    function renderPad(pad, skipResizeSync) {
      if (!skipResizeSync) syncPadDimensions(pad);

      var dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
      var targetW = Math.round(pad.width * dpr);
      var targetH = Math.round(pad.height * dpr);

      if (pad.canvas.width !== targetW || pad.canvas.height !== targetH) {
        pad.canvas.width = targetW;
        pad.canvas.height = targetH;
      }

      var ctx = pad.ctx;
      var isDark = document.body.classList.contains("dark");
      var bgLayer = ensurePadBgLayer(pad, dpr, isDark);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, targetW, targetH);
      ctx.drawImage(bgLayer, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (pad.animItems && pad.animItems.length > 0) {
        drawStrokeAnimOverlay(ctx, pad.animItems, isDark);
      }

      var cols = getThemeColors(isDark);
      var inkColor = cols.ink;
      var inkWidth = getInkWidth(pad);

      // Highlight the current active stroke prominently on top of the cached background
      // Also support First-Stroke Ghost relic (options.firstStrokeHint) on stroke 0 even with Guide OFF
      var guideNextStroke = null;
      var guideBox0 = null;
      if (!pad.wide && !pad.animItems && pad.strokeDataList && pad.strokeDataList[0]) {
        var sd0 = pad.strokeDataList[0];
        var showFirstGhost = !state.showGuide && !!options.firstStrokeHint && pad.strokes.length === 0;
        var nextIdx = showFirstGhost ? 0 : pad.strokes.length;
        if ((state.showGuide || showFirstGhost) && sd0.strokes && nextIdx < sd0.strokes.length) {
          guideBox0 = getPadBoxes(pad)[0] || null;
          if (guideBox0) {
            guideNextStroke = sd0.strokes[nextIdx];
            ctx.save();
            ctx.globalAlpha = showFirstGhost ? (isDark ? 0.22 : 0.18) : (isDark ? 0.28 : 0.24);
            drawFilledStroke(ctx, guideNextStroke, guideBox0, cols.glow);
            ctx.restore();
          }
        }
      }

      ctx.save();
      ctx.strokeStyle = inkColor;
      ctx.fillStyle = inkColor;

      for (var i = 0; i < pad.strokes.length; i++) {
        drawCalligraphyStroke(ctx, pad.strokes[i], inkWidth);
      }
      if (pad.activeStroke) {
        drawCalligraphyStroke(ctx, pad.activeStroke, inkWidth);
        var tip = pad.activeStroke[pad.activeStroke.length - 1];
        if (tip) {
          ctx.save();
          ctx.globalAlpha = 0.42;
          ctx.fillStyle = cols.glow;
          ctx.beginPath();
          ctx.arc(tip.x, tip.y, inkWidth * 1.15, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 0.92;
          ctx.beginPath();
          ctx.arc(tip.x, tip.y, inkWidth * 0.46, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.restore();

      // Next-stroke start dot + crisp directional arrow cue (drawn above ink so junctions stay legible)
      if (guideNextStroke && guideBox0 && !pad.activeStroke) {
        var nextMedian = guideNextStroke.median;
        if (nextMedian && nextMedian.length > 0) {
          var sp = mapStrokePt(nextMedian[0], guideBox0);
          var aim = getMedianAimPoint(nextMedian, guideBox0, 18);
          var adx = aim ? aim.x - sp.x : 0;
          var ady = aim ? aim.y - sp.y : 0;
          var adist = Math.sqrt(adx * adx + ady * ady);
          var casingColor = isDark ? "rgba(10, 14, 24, 0.58)" : "rgba(255, 255, 255, 0.78)";

          ctx.save();
          ctx.globalAlpha = 0.24;
          ctx.fillStyle = cols.glow;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, 11, 0, Math.PI * 2);
          ctx.fill();

          if (adist >= 5) {
            var ux = adx / adist;
            var uy = ady / adist;
            var arrowLen = Math.max(15, Math.min(22, adist + 4));
            var tipX = sp.x + ux * arrowLen;
            var tipY = sp.y + uy * arrowLen;
            var ang = Math.atan2(uy, ux);
            var headLen = 6.5;
            var headAngle = 0.56;
            var lx = tipX - headLen * Math.cos(ang - headAngle);
            var ly = tipY - headLen * Math.sin(ang - headAngle);
            var rx = tipX - headLen * Math.cos(ang + headAngle);
            var ry = tipY - headLen * Math.sin(ang + headAngle);

            ctx.lineCap = "round";
            ctx.lineJoin = "round";

            ctx.globalAlpha = 0.84;
            ctx.strokeStyle = casingColor;
            ctx.lineWidth = 4.6;
            ctx.beginPath();
            ctx.moveTo(sp.x, sp.y);
            ctx.lineTo(tipX, tipY);
            ctx.moveTo(lx, ly);
            ctx.lineTo(tipX, tipY);
            ctx.lineTo(rx, ry);
            ctx.stroke();

            ctx.globalAlpha = 0.94;
            ctx.strokeStyle = cols.glow;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(sp.x, sp.y);
            ctx.lineTo(tipX, tipY);
            ctx.moveTo(lx, ly);
            ctx.lineTo(tipX, tipY);
            ctx.lineTo(rx, ry);
            ctx.stroke();
          }

          ctx.globalAlpha = 0.84;
          ctx.fillStyle = casingColor;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, 6.2, 0, Math.PI * 2);
          ctx.fill();

          ctx.globalAlpha = 0.96;
          ctx.fillStyle = cols.glow;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, 4.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    function redraw() {
      for (var i = 0; i < state.pads.length; i++) {
        renderPad(state.pads[i]);
      }
      if (state.pendingChipScroll) {
        for (var c = 0; c < chipEntries.length; c++) {
          if (chipEntries[c].hanzi === state.hanzi) {
            if (scrollActiveChip(chipEntries[c].el)) {
              state.pendingChipScroll = false;
            }
            break;
          }
        }
      }
    }

    var resizeRafId = null;
    function handleWindowResize() {
      if (!root.isConnected) return;
      if (resizeRafId !== null) return;
      resizeRafId = requestAnimationFrame(function () {
        resizeRafId = null;
        if (!root.isConnected || canvasWrap.clientWidth <= 0) return;
        if (useSingleFocus() !== lastSingleFocus) {
          clearAutoAdvance();
          buildPads();
          return;
        }
        redraw();
      });
    }
    window.addEventListener("resize", handleWindowResize);

    function cancelAnimation(keepOverlay) {
      state.animGen++;
      if (state.animRafId !== null) {
        cancelAnimationFrame(state.animRafId);
        state.animRafId = null;
      }
      var wasPlaying = state.animPlaying;
      state.animPlaying = false;
      updateAnimateBtn();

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
      var rect = pad._rect || pad.canvas.getBoundingClientRect();
      var scaleX = rect.width > 0 ? pad.width / rect.width : 1;
      var scaleY = rect.height > 0 ? pad.height / rect.height : 1;
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY,
        t: performance.now()
      };
    }

    function attachPadEvents(pad) {
      var canvas = pad.canvas;

      canvas.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        if (pad.activePointerId !== null) return;
        e.preventDefault();

        clearAutoAdvance();
        cancelAnimation(false);
        clearSeals(pad);
        resetCheckBtn();
        syncPadDimensions(pad);
        pad._rect = canvas.getBoundingClientRect();

        try {
          canvas.setPointerCapture(e.pointerId);
        } catch (_) {}

        pad.activePointerId = e.pointerId;
        pad.activeStroke = [getCanvasPoint(pad, e)];
        renderPad(pad, true);
      });

      canvas.addEventListener("pointermove", function (e) {
        if (pad.activePointerId !== e.pointerId || !pad.activeStroke) return;
        e.preventDefault();

        var pt = getCanvasPoint(pad, e);
        var prev = pad.activeStroke[pad.activeStroke.length - 1];
        var dx = pt.x - prev.x;
        var dy = pt.y - prev.y;

        if (dx * dx + dy * dy >= 2.0) {
          pad.activeStroke.push(pt);
          schedulePadRender(pad);
        }
      });

      function finishStroke(e, cancelled) {
        if (pad.activePointerId === null) return;
        if (e && e.pointerId !== undefined && pad.activePointerId !== e.pointerId) return;

        var isCancelled = !!cancelled || !!(e && e.type === "pointercancel");
        var pid = pad.activePointerId;
        pad._rect = null;
        if (pad._renderRaf) {
          cancelAnimationFrame(pad._renderRaf);
          pad._renderRaf = null;
        }
        try {
          if (canvas.hasPointerCapture && canvas.hasPointerCapture(pid)) {
            canvas.releasePointerCapture(pid);
          }
        } catch (_) {}

        var committedStroke = null;
        if (!isCancelled && pad.activeStroke && pad.activeStroke.length > 0) {
          committedStroke = pad.activeStroke;
          pad.strokes.push(committedStroke);
          state.history.push({ pad: pad, stroke: committedStroke });
        }
        pad.activeStroke = null;
        pad.activePointerId = null;

        updateStrokeLabel(pad);

        // Live instant stroke-direction feedback on normal pointerup
        if (committedStroke) {
          var isReversed = false;
          var allowReverseCheck = state.showGuide || (!!options.firstStrokeHint && pad.strokes.length === 1);
          if (allowReverseCheck && !pad.wide && pad.strokeDataList && pad.strokeDataList[0]) {
            var sd0 = pad.strokeDataList[0];
            var justIdx = pad.strokes.length - 1;
            if (sd0.strokes && justIdx >= 0 && justIdx < sd0.strokes.length) {
              var med = sd0.strokes[justIdx].median;
              var box0 = getPadBoxes(pad)[0];
              if (box0 && med && med.length >= 2 && committedStroke.length >= 2) {
                var oStart = mapStrokePt(med[0], box0);
                var oEnd = mapStrokePt(med[med.length - 1], box0);
                var ovx = oEnd.x - oStart.x;
                var ovy = oEnd.y - oStart.y;
                var oLen = Math.sqrt(ovx * ovx + ovy * ovy);

                var uStart = committedStroke[0];
                var uEnd = committedStroke[committedStroke.length - 1];
                var uvx = uEnd.x - uStart.x;
                var uvy = uEnd.y - uStart.y;
                var uLen = Math.sqrt(uvx * uvx + uvy * uvy);

                if (uLen > 14 && oLen > 14) {
                  var dot = (uvx * ovx + uvy * ovy) / (uLen * oLen);
                  if (dot < -0.35) {
                    isReversed = true;
                  }
                }
              }
            }
          }

          if (isReversed) {
            safeApi.haptic("err");
            safeApi.playSfx("stroke_err");
            flashFrame(pad.frame, "cv-stroke-err-flash");
            if (pad.countEl) {
              pad.countEl.textContent = "Stroke " + pad.strokes.length + " reversed — tap Undo";
              pad.countEl.classList.add("cv-stroke-warn");
              pad.countEl.style.color = "var(--accent)";
            }
          } else {
            safeApi.haptic("stroke");
            safeApi.playSfx("stroke_ok");
            flashFrame(pad.frame, "cv-stroke-ok-flash");
          }
        }

        renderPad(pad, true);
        syncCheckBtnIdle();
      }

      canvas.addEventListener("pointerup", function (e) {
        finishStroke(e, false);
      });
      canvas.addEventListener("pointercancel", function (e) {
        finishStroke(e, true);
      });
      canvas.addEventListener("lostpointercapture", function (e) {
        finishStroke(e, false);
      });
    }

    function buildPads() {
      cancelAnimation(false);
      state.pads = [];
      state.history = [];
      canvasWrap.innerHTML = "";

      var chars = splitChars(state.hanzi);
      var isWide = state.mode === "freehand";
      var singleFocus = useSingleFocus();
      lastSingleFocus = singleFocus;
      renderCharStepper();
      updateIntelHook();

      var displayChars = singleFocus ? [chars[Math.min(state.charIdx, chars.length - 1)]] : chars;
      canvasWrap.classList.toggle("single-char", !isWide && (singleFocus || displayChars.length === 1));

      var entries = isWide
        ? [{ text: chars.join(""), chars: chars, width: 340, height: WIDE_DEFAULT_HEIGHT, wide: true }]
        : displayChars.map(function (ch) {
            return { text: ch, chars: [ch], width: BOX_SIZE, height: BOX_SIZE, wide: false };
          });

      for (var i = 0; i < entries.length; i++) {
        var entry = entries[i];
        var cell = document.createElement("div");
        cell.className = "canvas-cell";
        if (entry.wide) {
          cell.style.width = "100%";
          cell.style.maxWidth = WIDE_MAX_WIDTH + "px";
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

        var initialW = entry.wide
          ? Math.max(260, Math.min(WIDE_MAX_WIDTH, Math.round(frame.clientWidth || canvasWrap.clientWidth || 340)))
          : entry.width;
        var initialH = entry.wide
          ? frame.clientHeight >= 160
            ? Math.round(frame.clientHeight)
            : WIDE_DEFAULT_HEIGHT
          : entry.height;

        var cachedList = entry.chars.map(function (ch) {
          return strokeCache.has(ch) ? strokeCache.get(ch) : null;
        });

        var pad = {
          text: entry.text,
          chars: entry.chars,
          width: initialW,
          height: initialH,
          wide: entry.wide,
          frame: frame,
          canvas: canvas,
          ctx: canvas.getContext("2d"),
          labelEl: label,
          countEl: label,
          strokes: [],
          activeStroke: null,
          activePointerId: null,
          strokeData: !entry.wide ? cachedList[0] : null,
          strokeDataList: cachedList,
          officialCount: null,
          animItems: null
        };

        pad.officialCount = computeOfficialCount(pad);
        updateStrokeLabel(pad);
        attachPadEvents(pad);
        state.pads.push(pad);

        // Eagerly prefetch official stroke data for vector ghost guide & median scoring
        for (var ci = 0; ci < entry.chars.length; ci++) {
          (function (targetPad, charIdx, ch) {
            fetchStrokeData(ch).then(function (data) {
              if (!data || state.pads.indexOf(targetPad) === -1) return;
              targetPad.strokeDataList[charIdx] = data;
              if (!targetPad.wide && charIdx === 0) {
                targetPad.strokeData = data;
              }
              targetPad.officialCount = computeOfficialCount(targetPad);
              updateStrokeLabel(targetPad);
              renderPad(targetPad);
            });
          })(pad, ci, entry.chars[ci]);
        }
      }

      redraw();
      resetCheckBtn();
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

    function validateStrokeMedians(pad, boxes, shiftX, shiftY) {
      var officialList = [];
      for (var bi = 0; bi < boxes.length; bi++) {
        var sData = pad.strokeDataList && pad.strokeDataList[bi];
        if (!sData || !sData.strokes || sData.strokes.length === 0) {
          return null;
        }
        var box = boxes[bi];
        for (var si = 0; si < sData.strokes.length; si++) {
          var med = sData.strokes[si].median;
          if (!med || med.length === 0) continue;
          var startPt = mapStrokePt(med[0], box);
          var endPt = mapStrokePt(med[med.length - 1], box);
          var midPt = mapStrokePt(med[Math.floor(med.length * 0.5)], box);
          var vx = endPt.x - startPt.x;
          var vy = endPt.y - startPt.y;
          var len = Math.sqrt(vx * vx + vy * vy);
          officialList.push({
            start: startPt,
            end: endPt,
            mid: midPt,
            vx: vx,
            vy: vy,
            len: len,
            isDot: len < box.size * 0.07
          });
        }
      }

      var officialCount = officialList.length;
      if (officialCount === 0) return null;

      var userList = [];
      for (var ui = 0; ui < pad.strokes.length; ui++) {
        var st = pad.strokes[ui];
        if (!st || st.length === 0) continue;
        var uStart = { x: st[0].x + shiftX, y: st[0].y + shiftY };
        var uLast = st[st.length - 1];
        var uEnd = { x: uLast.x + shiftX, y: uLast.y + shiftY };
        var uMidRaw = st[Math.floor(st.length * 0.5)];
        var uMid = { x: uMidRaw.x + shiftX, y: uMidRaw.y + shiftY };
        var uvx = uEnd.x - uStart.x;
        var uvy = uEnd.y - uStart.y;
        var uLen = Math.sqrt(uvx * uvx + uvy * uvy);
        userList.push({
          start: uStart,
          end: uEnd,
          mid: uMid,
          vx: uvx,
          vy: uvy,
          len: uLen,
          isDot: uLen < 8
        });
      }

      var userCount = userList.length;
      var diff = Math.abs(userCount - officialCount);
      var ratio = Math.min(userCount, officialCount) / Math.max(1, Math.max(userCount, officialCount));

      // Strictly penalize stroke-count cheating (e.g., 1-stroke scribble on 7-stroke 你)
      var countFactor = 1.0;
      if (diff === 0) {
        countFactor = 1.0;
      } else if (officialCount >= 4 && diff === 1) {
        countFactor = 0.95;
      } else if (officialCount >= 8 && diff === 2) {
        countFactor = 0.86;
      } else {
        countFactor = Math.max(0.32, Math.pow(ratio, 0.85));
      }

      // Greedy spatial matching (direction-agnostic pairing so backwards strokes still match their target)
      var pairs = [];
      for (var u = 0; u < userList.length; u++) {
        var us = userList[u];
        for (var o = 0; o < officialList.length; o++) {
          var os = officialList[o];
          var midDist = dist2D(us.mid.x, us.mid.y, os.mid.x, os.mid.y);
          var fwdEnds = dist2D(us.start.x, us.start.y, os.start.x, os.start.y) +
            dist2D(us.end.x, us.end.y, os.end.x, os.end.y);
          var revEnds = dist2D(us.start.x, us.start.y, os.end.x, os.end.y) +
            dist2D(us.end.x, us.end.y, os.start.x, os.start.y);
          var cost = midDist + 0.35 * Math.min(fwdEnds, revEnds);
          pairs.push({ u: u, o: o, cost: cost });
        }
      }
      pairs.sort(function (a, b) {
        return a.cost - b.cost;
      });

      var usedU = new Array(userList.length);
      var usedO = new Array(officialList.length);
      var matchedPairs = [];
      var dotSum = 0;
      var dotCount = 0;
      var reversedCount = 0;

      for (var pi = 0; pi < pairs.length; pi++) {
        var pr = pairs[pi];
        if (usedU[pr.u] || usedO[pr.o]) continue;
        usedU[pr.u] = true;
        usedO[pr.o] = true;
        matchedPairs.push(pr);

        var mu = userList[pr.u];
        var mo = officialList[pr.o];
        if (!mu.isDot && !mo.isDot && mu.len > 0 && mo.len > 0) {
          var dot = (mu.vx * mo.vx + mu.vy * mo.vy) / (mu.len * mo.len);
          dotSum += dot;
          dotCount++;
          if (dot < -0.25) {
            reversedCount++;
          }
        }
      }

      // Check stroke-order inversions (penalize heavily out-of-order tracing)
      var orderPenalty = 0;
      if (officialCount >= 3 && matchedPairs.length >= 3) {
        matchedPairs.sort(function (a, b) { return a.u - b.u; });
        var inversions = 0;
        var totalPairs = (matchedPairs.length * (matchedPairs.length - 1)) / 2;
        for (var a = 0; a < matchedPairs.length; a++) {
          for (var b = a + 1; b < matchedPairs.length; b++) {
            if (matchedPairs[a].o > matchedPairs[b].o) inversions++;
          }
        }
        if (totalPairs > 0 && (inversions / totalPairs) > 0.30) {
          orderPenalty = -8;
        }
      }

      var avgDot = dotCount > 0 ? dotSum / dotCount : 0.7;
      var dirAdjust = 0;
      if (dotCount > 0) {
        if (avgDot >= 0.72 && reversedCount === 0) {
          dirAdjust = 4;
        } else if (avgDot >= 0.45) {
          dirAdjust = 0;
        } else if (avgDot >= 0.15) {
          dirAdjust = -6;
        } else {
          dirAdjust = -14;
        }
        if (reversedCount > 0) {
          dirAdjust -= Math.min(reversedCount, 3) * 3;
        }
      }
      dirAdjust += orderPenalty;

      return {
        userCount: userCount,
        officialCount: officialCount,
        countFactor: countFactor,
        avgDot: avgDot,
        reversedCount: reversedCount,
        orderPenalty: orderPenalty,
        dirAdjust: dirAdjust
      };
    }

    function scorePad(pad) {
      if (pad.strokes.length === 0) {
        return {
          text: pad.text,
          score: 0,
          userCount: 0,
          officialCount: pad.officialCount || 0,
          avgDot: 0,
          reversedCount: 0,
          orderPenalty: 0,
          hasOfficial: !!pad.officialCount
        };
      }

      syncPadDimensions(pad);

      var scale = 0.5;
      var w = Math.max(1, Math.round(pad.width * scale));
      var h = Math.max(1, Math.round(pad.height * scale));

      refCanvas.width = w;
      refCanvas.height = h;
      usrCanvas.width = w;
      usrCanvas.height = h;

      var boxes = getPadBoxes(pad);
      var officialTotal = computeOfficialCount(pad);
      var avgStrokesPerChar = officialTotal ? officialTotal / Math.max(1, boxes.length) : 6;
      // Scale tolerance smoothly: forgiving on simple chars, tighter on dense chars (谢/漂)
      var tolScale = avgStrokesPerChar <= 4 ? 1.04 : Math.max(0.72, 1.0 - (avgStrokesPerChar - 5) * 0.028);

      var fontSize = pad.wide ? getWideFontSize(boxes.length, pad.width, pad.height) : Math.round(pad.width * 0.72);
      var refTol = pad.wide
        ? Math.max(14, Math.round(Math.max(18, fontSize * 0.16) * tolScale))
        : Math.max(16, Math.round(28 * tolScale));
      var usrCoreWidth = Math.max(9, getInkWidth(pad) + 2);
      var usrTolWidth = pad.wide
        ? Math.max(16, Math.round(Math.max(20, fontSize * 0.19) * tolScale))
        : Math.max(18, Math.round(30 * tolScale));

      // 1. Reference Core (vector-aligned with official ghost guide when available)
      refCtx.setTransform(scale, 0, 0, scale, 0, 0);
      refCtx.clearRect(0, 0, pad.width, pad.height);
      refCtx.fillStyle = "#000";
      for (var bi = 0; bi < boxes.length; bi++) {
        var box = boxes[bi];
        var sData = pad.strokeDataList && pad.strokeDataList[bi];
        if (sData && sData.strokes && sData.strokes.length > 0) {
          for (var si = 0; si < sData.strokes.length; si++) {
            drawFilledStroke(refCtx, sData.strokes[si], box, "#000");
          }
        } else {
          drawCenteredText(refCtx, box.char, box.ox + box.size * 0.5, box.oy + box.size * 0.5, Math.round(box.size * 0.72), 0);
        }
      }
      var refCore = refCtx.getImageData(0, 0, w, h).data;

      // 2. Reference Dilated
      refCtx.strokeStyle = "#000";
      for (var bd = 0; bd < boxes.length; bd++) {
        var boxD = boxes[bd];
        var sDataD = pad.strokeDataList && pad.strokeDataList[bd];
        if (sDataD && sDataD.strokes && sDataD.strokes.length > 0) {
          for (var sd = 0; sd < sDataD.strokes.length; sd++) {
            drawDilatedStroke(refCtx, sDataD.strokes[sd], boxD, refTol, "#000");
          }
        } else {
          drawCenteredText(refCtx, boxD.char, boxD.ox + boxD.size * 0.5, boxD.oy + boxD.size * 0.5, Math.round(boxD.size * 0.72), refTol);
        }
      }
      var refDil = refCtx.getImageData(0, 0, w, h).data;

      // 3. User Core & Dilated at (dx, dy)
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
      var bestDx = 0;
      var bestDy = 0;

      // Gentle centroid alignment in BOTH Boxes (±22px) and Freehand (±80px X, ±30px Y)
      var refC = computeCentroid(refCore, w, h);
      var usrC = computeCentroid(baseUsr.uCore, w, h);
      if (refC && usrC) {
        var maxDx = pad.wide ? 80 : 22;
        var maxDy = pad.wide ? 30 : 22;
        var dx = Math.max(-maxDx, Math.min(maxDx, (refC.x - usrC.x) / scale));
        var dy = Math.max(-maxDy, Math.min(maxDy, (refC.y - usrC.y) / scale));
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
          var shifted = renderUser(dx, dy);
          var shiftedScore = evaluateMaskOverlap(refCore, refDil, shifted.uCore, shifted.uDil);
          if (shiftedScore > best) {
            best = shiftedScore;
            bestDx = dx;
            bestDy = dy;
          }
        }
      }

      // 4. Live Stroke-Median Direction & Count Validation
      var medianCheck = validateStrokeMedians(pad, boxes, bestDx, bestDy);
      if (medianCheck) {
        var combined = Math.round(best * medianCheck.countFactor + medianCheck.dirAdjust);
        // Prevent completely backwards or out-of-order strokes from earning a 3-star 优 Hanko seal
        if (medianCheck.officialCount === 1 && medianCheck.reversedCount > 0) {
          combined = Math.min(58, combined);
        } else if (medianCheck.reversedCount > 0 || medianCheck.orderPenalty < 0) {
          combined = Math.min(75, combined);
        }
        return {
          text: pad.text,
          score: Math.max(0, Math.min(100, combined)),
          userCount: medianCheck.userCount,
          officialCount: medianCheck.officialCount,
          avgDot: medianCheck.avgDot,
          reversedCount: medianCheck.reversedCount,
          orderPenalty: medianCheck.orderPenalty,
          hasOfficial: true
        };
      }

      return {
        text: pad.text,
        score: Math.max(0, Math.min(100, best)),
        userCount: pad.strokes.length,
        officialCount: 0,
        avgDot: 0.7,
        reversedCount: 0,
        orderPenalty: 0,
        hasOfficial: false
      };
    }

    var initialized = false;

    function loadWord(hanzi, pinyin, meaning) {
      var raw = String(hanzi || "").trim();
      var chars = Array.from(raw.replace(/\s+/g, ""));
      if (chars.length === 0) {
        raw = getStarterWords(activeLevel)[0].hanzi;
        chars = Array.from(raw);
      } else if (chars.length > MAX_CHARS) {
        raw = chars.slice(0, MAX_CHARS).join("");
        safeApi.showToast("Showing first " + MAX_CHARS + " characters");
      } else {
        raw = chars.join("");
      }

      var matched = findStarter(raw);
      clearAutoAdvance();
      clearPeek();
      state.hanzi = raw;
      state.pinyin = pinyin !== undefined && pinyin !== "" ? pinyin : matched ? matched.pinyin : "";
      state.meaning = meaning !== undefined && meaning !== "" ? meaning : matched ? matched.meaning : "";
      state.charIdx = 0;
      state.passedChars = new Set();
      state.charScores = Object.create(null);
      state.charUserStrokes = Object.create(null);
      state.charOfficialStrokes = Object.create(null);
      state.charReversed = Object.create(null);
      state.charAvgDot = Object.create(null);
      state.charOrderIssues = Object.create(null);
      state.charOrderPenalty = Object.create(null);
      state.pendingAutoIdx = -1;
      state.readyForNext = false;
      setBtnIconLabel(checkBtn, "check", "Check Writing");

      updateWordDisplay(initialized);
      buildPads();
      setBanner("", "");
    }

    // Accessible pronunciation trigger (no double-firing on nested speakBtn)
    function speakCurrentWord() {
      safeApi.haptic("tap");
      safeApi.speak(state.hanzi);
    }

    function triggerPeekAndSpeak() {
      if (!state.showGuide && !lockGuide) {
        clearPeek();
        isPeeking = true;
        syncRecallMask();
        peekTimer = setTimeout(function () {
          peekTimer = null;
          isPeeking = false;
          syncRecallMask();
        }, 1500);
      }
      speakCurrentWord();
    }

    speakBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      speakCurrentWord();
    });

    wordCol.addEventListener("click", function () {
      triggerPeekAndSpeak();
    });

    wordCol.addEventListener("keydown", function (e) {
      if (e.target === speakBtn) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        triggerPeekAndSpeak();
      }
    });

    customForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var cleaned = extractCjkChars(customInput.value);
      if (!cleaned) {
        safeApi.haptic("err");
        customInput.focus();
        safeApi.showToast("Type Chinese characters (e.g. 你好)");
        return;
      }
      safeApi.haptic("tap");
      customInput.value = "";
      customInput.blur();
      customForm.classList.add("hidden");
      customToggleChip.classList.remove("active");
      var matched = findStarter(cleaned);
      if (matched) {
        loadWord(matched.hanzi, matched.pinyin, matched.meaning);
      } else {
        loadWord(cleaned, "", "Custom word");
      }
    });

    boxesBtn.addEventListener("click", function () {
      safeApi.haptic("tap");
      if (state.mode === "boxes") return;
      clearAutoAdvance();
      state.mode = "boxes";
      boxesBtn.classList.add("active");
      boxesBtn.setAttribute("aria-pressed", "true");
      freehandBtn.classList.remove("active");
      freehandBtn.setAttribute("aria-pressed", "false");
      buildPads();
      setBanner("Switched to Tianzige Boxes mode.", "");
    });

    freehandBtn.addEventListener("click", function () {
      safeApi.haptic("tap");
      if (state.mode === "freehand") return;
      clearAutoAdvance();
      state.mode = "freehand";
      freehandBtn.classList.add("active");
      freehandBtn.setAttribute("aria-pressed", "true");
      boxesBtn.classList.remove("active");
      boxesBtn.setAttribute("aria-pressed", "false");
      buildPads();
      setBanner("Switched to Freehand wide mode.", "");
    });

    guideBtn.addEventListener("click", function () {
      if (lockGuide) return;
      safeApi.haptic("tap");
      clearPeek();
      state.showGuide = !state.showGuide;
      updateGuideBtn();
      syncRecallMask();
      updateIntelHook();
      for (var p = 0; p < state.pads.length; p++) {
        updateStrokeLabel(state.pads[p]);
      }
      if (state.readyForNext) {
        setCheckBtnNext(getNextStarterWord());
      }
      redraw();
      setBanner(
        state.showGuide
          ? "Guide shown — trace gently over the character."
          : "Guide hidden — write from memory (tap word to peek).",
        ""
      );
    });

    undoBtn.addEventListener("click", function () {
      if (state.history.length === 0) {
        safeApi.haptic("err");
        for (var i = 0; i < state.pads.length; i++) {
          flashFrame(state.pads[i].frame);
        }
        setBanner("Nothing to undo yet.", "warn");
        return;
      }

      safeApi.haptic("tap");
      clearAutoAdvance();
      var lastEntry = state.history.pop();
      var targetPad = lastEntry.pad;
      targetPad.strokes.pop();
      clearSeals(targetPad);
      if (useSingleFocus() && state.passedChars.has(state.charIdx)) {
        state.passedChars.delete(state.charIdx);
        delete state.charScores[state.charIdx];
        delete state.charUserStrokes[state.charIdx];
        delete state.charOfficialStrokes[state.charIdx];
        delete state.charReversed[state.charIdx];
        delete state.charAvgDot[state.charIdx];
        delete state.charOrderIssues[state.charIdx];
        delete state.charOrderPenalty[state.charIdx];
        renderCharStepper();
      }
      updateStrokeLabel(targetPad);
      renderPad(targetPad);
      resetCheckBtn();
      flashFrame(targetPad.frame);
      setBanner(state.showGuide ? "Undid last stroke in " + targetPad.text + "." : "Undid last stroke.", "");
    });

    clearBtn.addEventListener("click", function () {
      safeApi.haptic("tap");
      clearAutoAdvance();
      cancelAnimation(false);
      clearSeals();
      state.history = [];
      if (useSingleFocus() && state.passedChars.has(state.charIdx)) {
        state.passedChars.delete(state.charIdx);
        delete state.charScores[state.charIdx];
        delete state.charUserStrokes[state.charIdx];
        delete state.charOfficialStrokes[state.charIdx];
        delete state.charReversed[state.charIdx];
        delete state.charAvgDot[state.charIdx];
        delete state.charOrderIssues[state.charIdx];
        delete state.charOrderPenalty[state.charIdx];
        renderCharStepper();
      }
      for (var i = 0; i < state.pads.length; i++) {
        var pad = state.pads[i];
        pad.strokes = [];
        pad.activeStroke = null;
        pad.activePointerId = null;
        updateStrokeLabel(pad);
        renderPad(pad);
        flashFrame(pad.frame);
      }
      resetCheckBtn();
      setBanner("Canvas cleared. Ready to write.", "");
    });

    animateBtn.addEventListener("click", function () {
      if (lockGuide) return;
      safeApi.haptic("tap");
      clearAutoAdvance();
      if (state.animPlaying) {
        cancelAnimation(false);
        setBanner("Stroke animation stopped.", "");
        return;
      }

      cancelAnimation(false);
      clearSeals();
      var myGen = ++state.animGen;
      state.animPlaying = true;
      updateAnimateBtn();

      var sequence = [];
      for (var p = 0; p < state.pads.length; p++) {
        var pad = state.pads[p];
        syncPadDimensions(pad);
        var boxes = getPadBoxes(pad);
        pad.animItems = [];
        for (var b = 0; b < boxes.length; b++) {
          var item = {
            pad: pad,
            box: boxes[b],
            boxIdx: b,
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
            if (data) {
              item.pad.strokeDataList[item.boxIdx] = data;
              if (!item.pad.wide && item.boxIdx === 0) {
                item.pad.strokeData = data;
              }
              item.pad.officialCount = computeOfficialCount(item.pad);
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
          safeApi.haptic("err");
          setBanner('Stroke order data unavailable for "' + state.hanzi + '".', "warn");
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
                "Animating stroke " + (strokeIdx + 1) + " / " + currentItem.data.count + " for " + currentItem.data.char + "...",
                "",
                { icon: "play" }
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
                  updateAnimateBtn();

                  if (playable.length === 1) {
                    var doneData = playable[0].data;
                    setBanner(doneData.char + " · " + doneData.count + (doneData.count === 1 ? " stroke" : " strokes"), "ok", { icon: "check" });
                  } else {
                    var totalStrokes = 0;
                    var parts = playable.map(function (it) {
                      totalStrokes += it.data.count;
                      return it.data.char + " " + it.data.count;
                    });
                    setBanner(state.hanzi + " · " + parts.join(" · ") + " (" + totalStrokes + " strokes)", "ok", { icon: "check" });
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
      if (state.readyForNext && !isCompact) {
        var nextStarter = getNextStarterWord();
        if (nextStarter) {
          safeApi.haptic("tap");
          loadWord(nextStarter.hanzi, nextStarter.pinyin, nextStarter.meaning);
          return;
        }
        resetCheckBtn();
      }

      clearAutoAdvance();
      cancelAnimation(false);
      var anyStrokes = false;
      for (var i = 0; i < state.pads.length; i++) {
        if (state.pads[i].strokes.length > 0) {
          anyStrokes = true;
          break;
        }
      }

      if (!anyStrokes) {
        safeApi.haptic("err");
        for (var j = 0; j < state.pads.length; j++) {
          flashFrame(state.pads[j].frame);
        }
        setBanner("Draw at least one stroke before checking.", "warn");
        return;
      }

      var results = [];
      var scores = [];
      var sum = 0;
      var totalUser = 0;
      var totalOfficial = 0;
      var allHaveOfficial = true;
      var totalReversed = 0;
      var totalOrderIssues = 0;
      var worstOrderPenalty = 0;
      var avgDotSum = 0;
      var dotPads = 0;
      var countMismatchPad = null;

      for (var k = 0; k < state.pads.length; k++) {
        var res = scorePad(state.pads[k]);
        results.push(res);
        scores.push(res.text + " " + res.score + "%");
        sum += res.score;
        totalUser += res.userCount;

        if (res.hasOfficial && res.officialCount > 0) {
          totalOfficial += res.officialCount;
          totalReversed += res.reversedCount;
          if (res.orderPenalty < 0) {
            totalOrderIssues++;
            if (res.orderPenalty < worstOrderPenalty) worstOrderPenalty = res.orderPenalty;
          }
          avgDotSum += res.avgDot;
          dotPads++;
          var padDiff = Math.abs(res.userCount - res.officialCount);
          if (!countMismatchPad && (padDiff >= 2 || (res.officialCount <= 3 && padDiff >= 1))) {
            countMismatchPad = res;
          }
        } else {
          allHaveOfficial = false;
        }

        clearSeals(state.pads[k]);
        if (res.score >= 60) {
          var stamp = document.createElement("div");
          stamp.className = "cv-seal-stamp";
          stamp.setAttribute("aria-hidden", "true");
          stamp.textContent = (res.score >= 78 && res.orderPenalty >= 0 && res.reversedCount === 0) ? "优" : "好";
          state.pads[k].frame.appendChild(stamp);
          flashFrame(state.pads[k].frame);
        }
      }

      var avg = Math.round(sum / state.pads.length);
      var score = (totalReversed > 0 || totalOrderIssues > 0 || worstOrderPenalty < 0)
        ? Math.min(75, avg)
        : avg;
      var starCount = score >= 78 ? 3 : score >= 60 ? 2 : 1;
      var detail = state.pads.length > 1 ? " (" + scores.join(" · ") + ")" : "";
      var meanDot = dotPads > 0 ? avgDotSum / dotPads : 0.7;

      var allChars = splitChars(state.hanzi);
      var focusedMulti = useSingleFocus() && allChars.length > 1;
      var wordCompleted = score >= 60;

      if (focusedMulti && score < 60 && state.passedChars.has(state.charIdx)) {
        state.passedChars.delete(state.charIdx);
        delete state.charScores[state.charIdx];
        delete state.charUserStrokes[state.charIdx];
        delete state.charOfficialStrokes[state.charIdx];
        delete state.charReversed[state.charIdx];
        delete state.charAvgDot[state.charIdx];
        delete state.charOrderIssues[state.charIdx];
        delete state.charOrderPenalty[state.charIdx];
        renderCharStepper();
      }

      if (focusedMulti && score >= 60) {
        state.passedChars.add(state.charIdx);
        state.charScores[state.charIdx] = score;
        state.charUserStrokes[state.charIdx] = totalUser;
        state.charOfficialStrokes[state.charIdx] = allHaveOfficial ? totalOfficial : 0;
        state.charReversed[state.charIdx] = totalReversed;
        state.charAvgDot[state.charIdx] = meanDot;
        state.charOrderIssues[state.charIdx] = totalOrderIssues;
        state.charOrderPenalty[state.charIdx] = worstOrderPenalty;
        renderCharStepper();
        var nextCharIdx = -1;
        for (var nc = 0; nc < allChars.length; nc++) {
          if (!state.passedChars.has(nc)) {
            nextCharIdx = nc;
            break;
          }
        }
        wordCompleted = nextCharIdx === -1;
        if (!wordCompleted) {
          safeApi.haptic("ok");
          var nextChar = allChars[nextCharIdx];
          var stepMsg =
            (state.showGuide ? allChars[state.charIdx] + " " : "") +
            score + "%" +
            (allHaveOfficial && totalOfficial > 0 ? " · " + totalUser + "/" + totalOfficial + " strokes" : "") +
            " — Great! Next" + (state.showGuide ? ": " + nextChar : " character");
          setBanner(stepMsg, "ok", { stars: starCount });
          clearAutoAdvance();
          var snapHanzi = state.hanzi;
          autoAdvanceTimer = setTimeout(function () {
            autoAdvanceTimer = null;
            if (!root.isConnected || !useSingleFocus() || state.hanzi !== snapHanzi) return;
            var hostView = root.closest ? root.closest(".view") : null;
            if (hostView && !hostView.classList.contains("active")) {
              state.pendingAutoIdx = nextCharIdx;
              return;
            }
            state.charIdx = nextCharIdx;
            setBanner("", "");
            buildPads();
          }, 780);
          if (typeof options.onChecked === "function") {
            try {
              options.onChecked({
                avg: score,
                score: score,
                rawScore: avg,
                orderPenalty: worstOrderPenalty,
                passed: true,
                allDone: false,
                excellent: score >= 78 && worstOrderPenalty >= 0 && totalReversed === 0,
                hankoEarned: false,
                hanzi: state.hanzi,
                strokeCount: totalUser,
                showGuide: state.showGuide
              });
            } catch (_) {}
          }
          return;
        }
        // Aggregate true multi-character score, stroke counts, & direction metrics across all completed stepper chars
        var sumAll = 0;
        var scoresAll = [];
        var userAll = 0;
        var offAll = 0;
        var revAll = 0;
        var orderAll = 0;
        var worstPenaltyAll = 0;
        var dotSumAll = 0;
        var allOffValid = true;
        for (var ac = 0; ac < allChars.length; ac++) {
          var cs = typeof state.charScores[ac] === "number" ? state.charScores[ac] : score;
          sumAll += cs;
          scoresAll.push(allChars[ac] + " " + cs + "%");
          userAll += state.charUserStrokes[ac] || 0;
          revAll += state.charReversed[ac] || 0;
          orderAll += state.charOrderIssues[ac] || 0;
          var charPen = typeof state.charOrderPenalty[ac] === "number" ? state.charOrderPenalty[ac] : 0;
          if (charPen < worstPenaltyAll) worstPenaltyAll = charPen;
          dotSumAll += typeof state.charAvgDot[ac] === "number" ? state.charAvgDot[ac] : meanDot;
          if (state.charOfficialStrokes[ac] > 0) {
            offAll += state.charOfficialStrokes[ac];
          } else {
            allOffValid = false;
          }
        }
        avg = Math.round(sumAll / allChars.length);
        worstOrderPenalty = worstPenaltyAll;
        totalUser = userAll;
        totalOfficial = offAll;
        totalReversed = revAll;
        totalOrderIssues = orderAll;
        score = (totalReversed > 0 || totalOrderIssues > 0 || worstOrderPenalty < 0)
          ? Math.min(75, avg)
          : avg;
        starCount = score >= 78 ? 3 : score >= 60 ? 2 : 1;
        detail = " (" + scoresAll.join(" · ") + ")";
        meanDot = dotSumAll / allChars.length;
        allHaveOfficial = allOffValid;
      }

      var hankoEarned = false;
      if (score >= 78 && worstOrderPenalty >= 0 && totalReversed === 0 && totalOrderIssues === 0) {
        hankoEarned = true;
        safeApi.hanko.mark(state.hanzi);
        syncStarterChipSeals();
        safeApi.haptic("celebrate");
        safeApi.playSfx("seal");
        var passKey = "canvas_" + state.hanzi;
        if (!rewardedWords.has(passKey)) {
          rewardedWords.add(passKey);
          safeApi.earnXp(15, "+15 XP · 优!", checkBtn, passKey);
        }

        if (!isCompact) {
          if (window.NIHAO_HSK_BRIDGE && typeof window.NIHAO_HSK_BRIDGE.recordCombatResult === "function") {
            try {
              window.NIHAO_HSK_BRIDGE.recordCombatResult(state.hanzi, state.showGuide ? "hard" : "good");
            } catch (_) {}
          }
          safeApi.trackQuest("canvas", 1);
          syncFrontierStarterChips();
        }

        var passMsg;
        if (allHaveOfficial && totalOfficial > 0) {
          passMsg =
            score + "% · " + totalUser + "/" + totalOfficial + " strokes — " +
            (meanDot >= 0.65 && totalReversed === 0 ? "Great stroke flow!" : "太棒了! Clean balance.") +
            detail;
        } else {
          passMsg = score + "% — 太棒了! Great proportion & balance." + detail;
        }

        setBanner(passMsg, "ok", { stars: starCount });
        safeApi.burstConfetti();
        safeApi.speak("太棒了");
      } else if (score >= 60) {
        safeApi.haptic("ok");
        safeApi.playSfx("ok");
        var goodKey = "canvas_good_" + state.hanzi;
        if (!rewardedWords.has(goodKey) && !rewardedWords.has("canvas_" + state.hanzi)) {
          rewardedWords.add(goodKey);
          safeApi.earnXp(8, "+8 XP", checkBtn, goodKey);
        }

        var goodMsg;
        if (countMismatchPad) {
          goodMsg =
            state.pads.length === 1
              ? score + "% · Draw " + countMismatchPad.officialCount + " strokes (you drew " + countMismatchPad.userCount + ") — tap Animate to check order."
              : score + "% · " + countMismatchPad.text + " needs " + countMismatchPad.officialCount + " strokes (you drew " + countMismatchPad.userCount + ") — tap Animate." + detail;
        } else if (totalReversed > 0) {
          goodMsg = score + "% · Check stroke direction (left→right, top→bottom) — tap Animate." + detail;
        } else if (totalOrderIssues > 0) {
          goodMsg = score + "% · Check stroke order — tap Animate to preview." + detail;
        } else if (allHaveOfficial && totalOfficial > 0) {
          goodMsg = score + "% · " + totalUser + "/" + totalOfficial + " strokes — Good effort! Refine balance." + detail;
        } else {
          goodMsg = score + "% — Good effort! Refine stroke placement." + detail;
        }

        setBanner(goodMsg, "ok", { stars: starCount });
      } else {
        safeApi.haptic("err");
        safeApi.playSfx("err");
        var lowMsg;
        if (countMismatchPad) {
          lowMsg =
            state.pads.length === 1
              ? score + "% · Draw " + countMismatchPad.officialCount + " strokes (you drew " + countMismatchPad.userCount + ") — tap Animate to check order."
              : score + "% · " + countMismatchPad.text + " needs " + countMismatchPad.officialCount + " strokes (you drew " + countMismatchPad.userCount + ") — tap Animate." + detail;
        } else if (totalReversed > 0) {
          lowMsg = score + "% · Check stroke direction (left→right, top→bottom) — tap Animate." + detail;
        } else if (totalOrderIssues > 0) {
          lowMsg = score + "% · Check stroke order — tap Animate to preview." + detail;
        } else {
          lowMsg = score + "% — Follow the Tianzige guide lines closely." + detail;
        }
        setBanner(lowMsg, "warn", { stars: starCount });
      }

      if (!isCompact && wordCompleted && score >= 60) {
        setCheckBtnNext(getNextStarterWord());
      } else {
        resetCheckBtn();
      }

      if (typeof options.onChecked === "function") {
        try {
          options.onChecked({
            avg: score,
            score: score,
            rawScore: avg,
            orderPenalty: worstOrderPenalty,
            passed: score >= 60,
            allDone: wordCompleted,
            excellent: hankoEarned,
            hankoEarned: hankoEarned,
            hanzi: state.hanzi,
            strokeCount: totalUser,
            showGuide: state.showGuide
          });
        } catch (_) {}
      }
    });

    function destroy() {
      clearAutoAdvance();
      clearPeek();
      cancelAnimation(false);
      if (isCompact && root.classList) {
        root.classList.remove("cv-compact-merged");
      }
      if (resizeRafId !== null) {
        cancelAnimationFrame(resizeRafId);
        resizeRafId = null;
      }
      window.removeEventListener("resize", handleWindowResize);
    }

    function setLevel(lv) {
      var nextLv = normalizeLevel(lv);
      if (nextLv === activeLevel) {
        syncFrontierStarterChips();
        return;
      }
      var prevStarters = getStarterWords(activeLevel);
      activeLevel = nextLv;
      populateStarterChips();
      var wasPrevStarter = prevStarters.some(function (w) {
        return w.hanzi === state.hanzi;
      });
      if (!isCompact && wasPrevStarter && state.history.length === 0 && state.passedChars.size === 0) {
        var nextFirst = getStarterWords(activeLevel)[0];
        loadWord(nextFirst.hanzi, nextFirst.pinyin, nextFirst.meaning);
      } else {
        if (state.readyForNext) resetCheckBtn();
        updateActiveChip(false);
        redraw();
      }
    }

    // Initialize with initialWord (e.g., Quiz Write Popup) or default starter word
    if (options.initialWord && options.initialWord.hanzi) {
      loadWord(options.initialWord.hanzi, options.initialWord.pinyin, options.initialWord.meaning);
    } else {
      var initWord = getStarterWords(activeLevel)[0];
      loadWord(initWord.hanzi, initWord.pinyin, initWord.meaning);
    }
    initialized = true;

    return {
      loadWord: loadWord,
      setLevel: setLevel,
      redraw: function () {
        syncFrontierStarterChips();
        syncStarterChipSeals();
        updateIntelHook();
        if (state.pendingAutoIdx >= 0 && useSingleFocus()) {
          var nextIdx = state.pendingAutoIdx;
          state.pendingAutoIdx = -1;
          state.charIdx = nextIdx;
          setBanner("", "");
          buildPads();
          return;
        }
        redraw();
      },
      destroy: destroy
    };
  };
})();
