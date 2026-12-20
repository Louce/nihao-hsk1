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

  function ensureCanvasStyles() {
    if (document.getElementById("canvas-duo-styles")) return;
    var style = document.createElement("style");
    style.id = "canvas-duo-styles";
    style.textContent =
      ":where(.cv-header){display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px;}" +
      ":where(.cv-word-col){display:flex;flex-direction:column;gap:2px;min-width:0;flex:1;}" +
      ":where(.cv-hanzi){font-size:34px;font-weight:800;line-height:1.15;letter-spacing:0.02em;word-break:break-word;}" +
      ":where(.cv-meta){display:flex;flex-wrap:wrap;align-items:baseline;gap:6px;min-width:0;}" +
      ":where(.btn-icon-lg){width:52px;height:52px;padding:0;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;}" +
      ":where(.btn-sky){background:var(--sky,#1cb0f6);color:#fff;border:2px solid var(--sky-dark,#1899d6);border-bottom-width:4px;}" +
      ":where(.btn-sky:hover){color:#fff;filter:brightness(1.04);}" +
      ":where(.btn-sky:active){transform:translateY(2px);border-bottom-width:2px;}" +
      ":where(.chip-row){display:flex;align-items:center;gap:8px;overflow-x:auto;padding:4px 2px 8px;margin:0 -2px;-webkit-overflow-scrolling:touch;scrollbar-width:none;}" +
      ":where(.chip-row)::-webkit-scrollbar{display:none;}" +
      ":where(.chip){flex:0 0 auto;cursor:pointer;border:2px solid var(--border-hi,rgba(0,0,0,0.14));border-bottom-width:4px;background:var(--solid,#fff);color:var(--text,#3c3c3c);border-radius:14px;padding:6px 14px;font-size:15px;font-weight:700;white-space:nowrap;transition:transform 0.14s ease,background 0.18s ease,border-color 0.18s ease,color 0.18s ease;}" +
      ":where(.chip:active){transform:translateY(2px);border-bottom-width:2px;}" +
      ":where(.chip.active){background:var(--primary,#58cc02);border-color:var(--primary-dark,#46a302);color:#fff;}" +
      ":where(.cv-custom-form){display:flex;align-items:center;gap:8px;margin-top:6px;}" +
      ":where(.cv-custom-input){flex:1 1 auto;min-width:0;padding:8px 13px;border-radius:13px;font-size:14px;}" +
      ":where(.cv-go-btn){flex:0 0 auto;padding:8px 16px;border-radius:13px;font-weight:800;letter-spacing:0.02em;}" +
      ":where(.cv-controls){display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-top:12px;}" +
      ":where(.cv-tools){display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;flex:1 1 320px;}" +
      ":where(.cv-tool-btn){display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:9px 8px;border-radius:13px;font-size:13px;font-weight:700;white-space:nowrap;min-width:0;}" +
      ":where(.cv-tool-btn.active){background:var(--primary-soft,rgba(88,204,2,0.14));color:var(--primary,#58cc02);border-color:var(--primary,#58cc02);}" +
      ":where(.cv-tool-btn.is-playing){background:var(--sky-soft,rgba(28,176,246,0.16));color:var(--sky,#1cb0f6);border-color:var(--sky,#1cb0f6);}" +
      ":where(.cv-ico){display:inline-flex;align-items:center;justify-content:center;line-height:1;flex-shrink:0;}" +
      ":where(.cv-ico svg){display:block;flex-shrink:0;}" +
      ":where(.cv-banner-inner){display:inline-flex;flex-wrap:wrap;align-items:center;gap:7px;}" +
      ":where(.cv-stars){display:inline-flex;align-items:center;gap:2px;color:var(--gold,#ffc800);}" +
      ":where(.cv-stars svg){width:16px;height:16px;fill:currentColor;display:block;}" +
      ":where(.btn-duo-cta){width:100%;margin-top:12px;padding:14px 20px;border-radius:16px;font-size:15px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;display:inline-flex;align-items:center;justify-content:center;gap:8px;}" +
      "@media (max-width:680px){" +
      ":where(.cv-hanzi){font-size:28px;}" +
      ":where(.btn-icon-lg){width:46px;height:46px;}" +
      ":where(.cv-controls){flex-direction:column;align-items:stretch;gap:8px;margin-top:10px;}" +
      ":where(.cv-tools){gap:6px;width:100%;flex:none;}" +
      ":where(.cv-tool-btn){flex-direction:column;gap:3px;padding:8px 4px;font-size:11.5px;line-height:1.1;}" +
      ":where(.cv-tool-btn svg){width:17px;height:17px;}" +
      "}";
    document.head.appendChild(style);
  }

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

    var primaryColor = getCssVar("--primary", isDark ? "#52c2a3" : "#1f7660");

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

  window.initCanvasModule = function (root, api) {
    ensureCanvasStyles();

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
      },
      haptic: function (type) {
        if (api && typeof api.haptic === "function") {
          try {
            api.haptic(type);
          } catch (_) {}
        }
      },
      earnXp: function (pts, label, el) {
        if (api && typeof api.earnXp === "function") {
          api.earnXp(pts, label, el);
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
      animRafId: null,
      pendingChipScroll: false
    };

    // Reusable offscreen canvases for offline pixel-mask scoring
    var refCanvas = document.createElement("canvas");
    var usrCanvas = document.createElement("canvas");
    var refCtx = refCanvas.getContext("2d", { willReadFrequently: true });
    var usrCtx = usrCanvas.getContext("2d", { willReadFrequently: true });

    // Build tactile Duolingo-grade layout inside root
    root.innerHTML = "";
    var card = document.createElement("div");
    card.className = "card";

    // 1. Header row: large tone-colored hanzi + pinyin + meaning on left, chunky Sky Blue circular Speaker on right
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

    // Compact Boxes | Freehand mode switch tucked cleanly into header right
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
    headerRow.appendChild(seg);

    // 2. Quick-pick Horizontal Chip Bar (.chip-row) with progressive "+ Custom" toggle chip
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
    for (var w = 0; w < STARTER_WORDS.length; w++) {
      (function (item) {
        var chip = document.createElement("button");
        chip.type = "button";
        chip.className = "chip";
        chip.dataset.hanzi = item.hanzi;
        chip.textContent = item.hanzi;
        chip.title = item.hanzi + " · " + item.pinyin + " (" + item.meaning + ")";
        chip.setAttribute("aria-pressed", "false");
        chip.addEventListener("click", function () {
          safeApi.haptic("tap");
          customForm.classList.add("hidden");
          customToggleChip.classList.remove("active");
          loadWord(item.hanzi, item.pinyin, item.meaning);
        });
        chipRow.appendChild(chip);
        chipEntries.push({ hanzi: item.hanzi, el: chip });
      })(STARTER_WORDS[w]);
    }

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

    // 4. HERO Canvas Container front and center
    var canvasWrap = document.createElement("div");
    canvasWrap.className = "canvas-wrap";

    // 5. Progressive Feedback Banner (hidden when idle, revealed on check/action)
    var bannerEl = document.createElement("div");
    bannerEl.className = "banner hidden";
    bannerEl.setAttribute("role", "status");
    bannerEl.setAttribute("aria-live", "polite");

    // 6. Calm Primary Check CTA in thumb reach
    var checkBtn = document.createElement("button");
    checkBtn.type = "button";
    checkBtn.className = "btn btn-primary btn-duo-cta";
    setBtnIconLabel(checkBtn, "check", "Check Writing");

    card.appendChild(headerRow);
    card.appendChild(chipRow);
    card.appendChild(customForm);
    card.appendChild(canvasWrap);
    card.appendChild(toolsStrip);
    card.appendChild(bannerEl);
    card.appendChild(checkBtn);
    root.appendChild(card);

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

    function updateWordDisplay(shouldScrollChip) {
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
      updateActiveChip(shouldScrollChip);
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
        ctx.fillStyle = isDark ? "rgba(236, 234, 227, 0.14)" : "rgba(35, 32, 28, 0.11)";
        var fontSize = pad.wide ? getWideFontSize(Array.from(pad.text).length) : 172;
        drawCenteredText(ctx, pad.text, pad.width * 0.5, pad.height * 0.5, fontSize, 0);
        ctx.restore();
      }

      if (pad.animItems && pad.animItems.length > 0) {
        drawStrokeAnimOverlay(ctx, pad.animItems, isDark);
      }

      var inkColor = getCssVar("--text", isDark ? "#eceae3" : "#23201c");
      var inkWidth = getInkWidth(pad);
      ctx.save();
      ctx.strokeStyle = inkColor;
      ctx.fillStyle = inkColor;

      for (var i = 0; i < pad.strokes.length; i++) {
        drawStrokePath(ctx, pad.strokes[i], inkWidth);
      }
      if (pad.activeStroke) {
        drawStrokePath(ctx, pad.activeStroke, inkWidth);
        var tip = pad.activeStroke[pad.activeStroke.length - 1];
        if (tip) {
          var glowCol = getCssVar("--primary", "#22e59b");
          ctx.save();
          ctx.globalAlpha = 0.42;
          ctx.fillStyle = glowCol;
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

    var initialized = false;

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

      updateWordDisplay(initialized);
      buildPads();
      setBanner("", "");
    }

    // Event bindings
    wordCol.addEventListener("click", function () {
      safeApi.haptic("tap");
      safeApi.speak(state.hanzi);
    });

    customForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var val = customInput.value.trim();
      if (!val) {
        safeApi.haptic("err");
        customInput.focus();
        safeApi.showToast("Type a Chinese word first");
        return;
      }
      safeApi.haptic("tap");
      customInput.value = "";
      customInput.blur();
      customForm.classList.add("hidden");
      customToggleChip.classList.remove("active");
      var matched = findStarter(val);
      if (matched) {
        loadWord(matched.hanzi, matched.pinyin, matched.meaning);
      } else {
        loadWord(val, "", "Custom word");
      }
    });

    boxesBtn.addEventListener("click", function () {
      safeApi.haptic("tap");
      if (state.mode === "boxes") return;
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
      state.mode = "freehand";
      freehandBtn.classList.add("active");
      freehandBtn.setAttribute("aria-pressed", "true");
      boxesBtn.classList.remove("active");
      boxesBtn.setAttribute("aria-pressed", "false");
      buildPads();
      setBanner("Switched to Freehand wide mode.", "");
    });

    guideBtn.addEventListener("click", function () {
      safeApi.haptic("tap");
      state.showGuide = !state.showGuide;
      updateGuideBtn();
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
        safeApi.haptic("err");
        for (var i = 0; i < state.pads.length; i++) {
          flashFrame(state.pads[i].frame);
        }
        setBanner("Nothing to undo yet.", "warn");
        safeApi.showToast("Nothing to undo");
        return;
      }

      safeApi.haptic("tap");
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
      safeApi.haptic("tap");
      cancelAnimation(false);
      state.history = [];
      for (var i = 0; i < state.pads.length; i++) {
        var pad = state.pads[i];
        pad.strokes = [];
        pad.activeStroke = null;
        pad.activePointerId = null;
        var oldStamp = pad.frame.querySelector(".cv-seal-stamp");
        if (oldStamp) oldStamp.remove();
        updateStrokeLabel(pad);
        renderPad(pad);
        flashFrame(pad.frame);
      }
      setBanner("Canvas cleared. Ready to write.", "");
      safeApi.showToast("Canvas cleared");
    });

    animateBtn.addEventListener("click", function () {
      safeApi.haptic("tap");
      if (state.animPlaying) {
        cancelAnimation(false);
        setBanner("Stroke animation stopped.", "");
        return;
      }

      cancelAnimation(false);
      var myGen = ++state.animGen;
      state.animPlaying = true;
      updateAnimateBtn();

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
          safeApi.haptic("err");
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

      var scores = [];
      var sum = 0;
      for (var k = 0; k < state.pads.length; k++) {
        var s = scorePad(state.pads[k]);
        scores.push(state.pads[k].text + " " + s + "%");
        sum += s;
        var oldStamp = state.pads[k].frame.querySelector(".cv-seal-stamp");
        if (oldStamp) oldStamp.remove();
        if (s >= 60) {
          var stamp = document.createElement("div");
          stamp.className = "cv-seal-stamp";
          stamp.setAttribute("aria-hidden", "true");
          stamp.textContent = s >= 78 ? "优" : "好";
          state.pads[k].frame.appendChild(stamp);
          flashFrame(state.pads[k].frame);
        }
      }

      var avg = Math.round(sum / state.pads.length);
      var starCount = avg >= 78 ? 3 : avg >= 60 ? 2 : 1;
      var detail = state.pads.length > 1 ? " (" + scores.join(" · ") + ")" : "";

      if (avg >= 78) {
        safeApi.haptic("celebrate");
        safeApi.earnXp(15, "+15 XP · 优!", checkBtn);
        setBanner(avg + "% — 太棒了! Great proportion & balance." + detail, "ok", { stars: starCount });
        safeApi.burstConfetti();
        safeApi.speak("太棒了");
      } else if (avg >= 60) {
        safeApi.haptic("ok");
        safeApi.earnXp(8, "+8 XP", checkBtn);
        setBanner(avg + "% — Good effort! Refine stroke placement." + detail, "ok", { stars: starCount });
      } else {
        safeApi.haptic("err");
        setBanner(avg + "% — Follow the Tianzige guide lines closely." + detail, "warn", { stars: starCount });
      }
    });

    // Initialize with default starter word
    loadWord(STARTER_WORDS[0].hanzi, STARTER_WORDS[0].pinyin, STARTER_WORDS[0].meaning);
    initialized = true;

    return {
      loadWord: loadWord,
      redraw: redraw
    };
  };
})();
