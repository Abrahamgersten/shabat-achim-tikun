/* English build of ../../js/title.js (en_build/build.py). Do not edit: change the Hebrew file or en_build/strings, and rebuild. */
/* עלון משפחתי - מחולל הכותרת של העלון.
   16.12, אברהם: אין סגנון עם מסגרת סביב הכותרת (קו מתחת, מעל או בצד מותר). הגרסה שלפני: Docs/title_v4_2026-12-16_before_no_frames.js.bak
   גרסה 4 (14.12, אברהם: "הפונטים לא מספיק מודרנים ויפים"): טיפוגרפיה מודרנית ונקייה. בלי קו מתאר עבה, בלי תלת-ממד
   ובלי מדבקה לבנה. היופי בא מהגופן, מהניגוד בין "השבת של" הקטן לשם הגדול, מצבע ומקישוט דק. זוהר לבן רך מאחור שומר
   על קריאות על כל רקע. הגרסה הקודמת: Docs/title_v3_2026-12-14.js.bak
   FamilyTitle.options(text, round) -> Promise<[{id,name,spec,canvas} x3]>
   FamilyTitle.render(text, spec)   -> Promise<canvas>     (spec = {style, palette}; כך העלון משחזר את הבחירה)
   אותו קובץ רץ גם בבניית העלון (produce/title_art.py פותח את site/title-render.html), ולכן אין עותק שני של הסגנונות. */
(function () {
  'use strict';
  var W = 2500, H = 1100, CX = W / 2, ASPECT = 4;

  // כל גופן: [משפחה, משקל, רוחב]
  var F = {
    serifTall: ['Noto Serif Hebrew', 900, 'extra-condensed'],
    serifThin: ['Frank Ruhl Libre', 300, ''],
    sansTall: ['Noto Sans Hebrew', 800, 'extra-condensed'],
    light: ['Heebo', 300, ''],
    mid: ['Heebo', 500, ''],
    black: ['Heebo', 900, ''],
    rubik: ['Rubik', 900, ''],
    karantina: ['Karantina', 700, ''],
    round: ['Fredoka', 600, ''],
    hand: ['Gveret Levin', 400, ''],
    bellefair: ['Bellefair', 400, ''],
    david: ['David Libre', 700, ''],
    bubbles: ['Rubik Bubbles', 400, ''],
    moon: ['Rubik Moonrocks', 400, ''],
    spray: ['Rubik Spray Paint', 400, ''],
    gems: ['Rubik Gemstones', 400, ''],
    play: ['Playpen Sans Hebrew', 800, ''],
    playThin: ['Playpen Sans Hebrew', 500, '']
  };
  // הגופנים נטענים מכאן, כדי שהאתר ובניית העלון יציירו בדיוק אותו דבר
  var FONTS = 'https://fonts.googleapis.com/css2?family=Bellefair&family=David+Libre:wght@700&family=Fredoka:wght@600&family=Frank+Ruhl+Libre:wght@300' +
    '&family=Gveret+Levin&family=Heebo:wght@300;500;900&family=Karantina:wght@700&family=Noto+Sans+Hebrew:wdth,wght@62.5,800&family=Noto+Serif+Hebrew:wdth,wght@62.5,900' +
    '&family=Playpen+Sans+Hebrew:wght@500;800&family=Rubik:wght@900&family=Rubik+Bubbles&family=Rubik+Gemstones&family=Rubik+Moonrocks&family=Rubik+Spray+Paint&display=swap';
  var sheetLoaded = new Promise(function (done) {
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = FONTS; l.onload = l.onerror = function () { done(); };
    document.head.appendChild(l);
  });
  var KIDS = ['#e8502f', '#f29a0d', '#2f9e56', '#1c84c6', '#7b4fc9', '#d9418a'];
  var PALETTES = [
    { id: 'navy', main: '#14284b', accent: '#b8862b', soft: '#f3e6c4' },
    { id: 'wine', main: '#5e1634', accent: '#c58a35', soft: '#f6e3c5' },
    { id: 'forest', main: '#14443a', accent: '#c8781c', soft: '#e4f0e2' },
    { id: 'teal', main: '#0b4f5e', accent: '#e4694a', soft: '#d9f1f2' },
    { id: 'plum', main: '#3f2160', accent: '#d9568b', soft: '#efe2f5' },
    { id: 'sun', main: '#23345c', accent: '#e8602c', soft: '#fff0c9' }
  ];

  function fontOf(f, size) { return (f[2] ? f[2] + ' ' : '') + f[1] + ' ' + size + 'px "' + f[0] + '", "Heebo", Arial, sans-serif'; }
  function ready() {
    if (!document.fonts || !document.fonts.load) return sheetLoaded;
    return sheetLoaded.then(function () { return Promise.all(Object.keys(F).map(function (k) { return document.fonts.load(fontOf(F[k], 60), 'AaBbCcDdEeFfGgHhIiJjKkLlMmNnOoPpQqRrSsTtUuVvWwXxYyZz').catch(function () {}); })); });
  }
  function make(w, h) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineCap = 'round'; x.lineJoin = 'round'; x.direction = 'ltr';
    return [c, x];
  }
  function words(text) { return String(text || '').trim().split(/\s+/).filter(Boolean); }
  function measure(x, t, f, size) { x.font = fontOf(f, size); return x.measureText(t).width; }
  // גבולות הדיו האמיתיים של שורה (ביחס לקו הבסיס)
  function ink(x, t, f, size) { x.font = fontOf(f, size); var m = x.measureText(t); return { w: m.width, a: m.actualBoundingBoxAscent, d: m.actualBoundingBoxDescent }; }
  function shade(hex, pct) {
    var n = parseInt(hex.slice(1), 16), f = function (v) { return Math.max(0, Math.min(255, Math.round(v + 255 * pct / 100))); };
    return '#' + ((1 << 24) + (f(n >> 16) << 16) + (f((n >> 8) & 255) << 8) + f(n & 255)).toString(16).slice(1);
  }
  function vgrad(x, y0, y1, stops) { var g = x.createLinearGradient(0, y0, 0, y1); stops.forEach(function (q, i) { g.addColorStop(i / (stops.length - 1), q); }); return g; }
  function hgrad(x, x0, x1, stops) { var g = x.createLinearGradient(x0, 0, x1, 0); stops.forEach(function (q, i) { g.addColorStop(i / (stops.length - 1), q); }); return g; }

  /* "השבת של" הוא פתיח קטן, והשם הוא הכותרת. */
  /* שם ארוך בשורה אחת יוצא ארוך ולא טוב (אברהם 22.12): שתי שורות לפי המשמעות, והעליונה באותיות קטנות יותר.
     "פרפראות לשבת" למעלה, ו"מבית משפחת בן-דוד" מתחת. */
  var BREAK_BEFORE = ['from', 'for', 'From', 'For', 'by', 'By'];
  function split(text) {
    var ws = words(text), i;
    if (ws.length >= 3 && ws[1] === 'the') return { top: ws.slice(0, 2).join(' '), main: ws.slice(2).join(' ') };
    if (ws.length >= 3 && ws.join(' ').length >= 18) {
      for (i = 1; i < ws.length - 1; i++) if (ws[i] === 'the') return { top: ws.slice(0, i + 1).join(' '), main: ws.slice(i + 1).join(' '), stack: true };
      for (i = 1; i < ws.length; i++) if (BREAK_BEFORE.indexOf(ws[i]) >= 0) return { top: ws.slice(0, i).join(' '), main: ws.slice(i).join(' '), stack: true };
    }
    return { top: '', main: ws.join(' ') };
  }
  /* שתי צורות: פתיח מעל השם, או פתיח לצד השם. בוחרים את מה שנותן אותיות שם גדולות יותר במקום של הכותרת. */
  function compose(x, text, o) {
    var p = split(text), size = 400, m = ink(x, p.main, o.main, size), k = p.stack ? Math.max(o.ratio || 0.4, 0.6) : (o.ratio || 0.4);
    var t = p.top ? ink(x, p.top, o.top, size * k) : { w: 0, a: 0, d: 0 }, gap = size * 0.14, sp = size * 0.2;
    var stackW = Math.max(m.w, t.w), stackH = (p.top ? t.a + t.d + gap : 0) + m.a + m.d;
    var rowW = m.w + (p.top ? t.w + sp : 0), rowH = m.a + m.d;
    var fit = function (w, h) { return Math.min(ASPECT / w, 1 / h); };
    var row = !p.stack && p.top && fit(rowW, rowH * 1.25) > fit(stackW, stackH * 1.1) * 1.08;
    var w = row ? rowW : stackW, s = size * Math.min(1, (o.maxW || 2100) / w, 640 / (row ? rowH : stackH));
    var r = s / size, out = { row: row, p: p, size: s, k: k };
    m = ink(x, p.main, o.main, s); t = p.top ? ink(x, p.top, o.top, s * k) : { w: 0, a: 0, d: 0 };
    if (row) {
      var total = m.w + t.w + sp * r, y = 550 + (m.a - m.d) / 2;
      out.main = { t: p.main, x: CX - total / 2 + m.w / 2, y: y, size: s, w: m.w };
      out.top = { t: p.top, x: CX + total / 2 - t.w / 2, y: y, size: s * k, w: t.w };
      out.box = { x0: CX - total / 2, x1: CX + total / 2, y0: y - m.a, y1: y + m.d };
    } else {
      var h = (p.top ? t.a + t.d + gap * r : 0) + m.a + m.d, y0 = 550 - h / 2, my = y0 + h - m.d, mw = Math.max(m.w, t.w);
      out.main = { t: p.main, x: CX, y: my, size: s, w: m.w };
      out.top = p.top ? { t: p.top, x: CX, y: y0 + t.a, size: s * k, w: t.w } : null;
      out.box = { x0: CX - mw / 2, x1: CX + mw / 2, y0: y0, y1: my + m.d };
    }
    if (!p.top) out.top = null;
    return out;
  }
  // זוהר לבן רך שעוקב אחרי צורת האותיות (במקום קו מתאר לבן עבה)
  function glow(x, L, o, color) {
    [[0.05, color || '#fff'], [0.16, color || '#fff']].forEach(function (g) {
      x.save(); x.shadowColor = g[1]; x.shadowBlur = L.size * g[0]; x.fillStyle = g[1]; x.strokeStyle = g[1]; x.lineWidth = L.size * 0.035;
      [[L.main, o.main], [o.badge ? null : L.top, o.top]].forEach(function (q) { if (!q[0]) return; x.font = fontOf(q[1], q[0].size); x.strokeText(q[0].t, q[0].x, q[0].y); x.fillText(q[0].t, q[0].x, q[0].y); });
      x.restore();
    });
  }
  function write(x, line, f, fill, dx, dy) { x.font = fontOf(f, line.size); x.fillStyle = fill; x.fillText(line.t, line.x + (dx || 0), line.y + (dy || 0)); }
  // פתיח מרווח, ומשני צדיו קו דק
  function sideRules(x, top, halfMax, color) {
    if (!top) return;
    var y = top.y - top.size * 0.3, a = top.w / 2 + top.size * 0.45, b = Math.max(a + top.size * 0.9, halfMax);
    [-1, 1].forEach(function (s) {
      var g = hgrad(x, top.x + s * a, top.x + s * b, [color, 'rgba(255,255,255,0)']);
      x.strokeStyle = g; x.lineWidth = Math.max(5, top.size * 0.055); x.beginPath(); x.moveTo(top.x + s * a, y); x.lineTo(top.x + s * b, y); x.stroke();
    });
  }
  function dot(x, cx, cy, r, color) { x.fillStyle = color; x.beginPath(); x.moveTo(cx, cy - r); x.lineTo(cx + r * 0.7, cy); x.lineTo(cx, cy + r); x.lineTo(cx - r * 0.7, cy); x.closePath(); x.fill(); }
  // קו קליגרפי שמתעבה ונעלם: סלסול עדין
  function swash(x, x0, y0, cx1, cy1, cx2, cy2, x1, y1, w, color) {
    var n = 90, i, t, u, px, py;
    x.fillStyle = color;
    for (i = 0; i <= n * 3; i++) {
      t = i / (n * 3); u = 1 - t;
      px = u * u * u * x0 + 3 * u * u * t * cx1 + 3 * u * t * t * cx2 + t * t * t * x1;
      py = u * u * u * y0 + 3 * u * u * t * cy1 + 3 * u * t * t * cy2 + t * t * t * y1;
      x.beginPath(); x.arc(px, py, 1 + w * Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.04)) / 2, 0, Math.PI * 2); x.fill();
    }
  }
  function spark(x, cx, cy, r, color) {
    x.fillStyle = color; x.beginPath(); x.moveTo(cx, cy - r);
    x.quadraticCurveTo(cx, cy, cx + r, cy); x.quadraticCurveTo(cx, cy, cx, cy + r); x.quadraticCurveTo(cx, cy, cx - r, cy); x.quadraticCurveTo(cx, cy, cx, cy - r); x.fill();
  }
  /* תבנית משותפת: זוהר, פתיח, שם */
  function basic(x, text, o) {
    var L = compose(x, text, o);
    if (o.before) o.before(L);
    glow(x, L, o);
    if (L.top) write(x, L.top, o.top, o.topFill);
    var b = L.main, fill = o.fill(L);
    if (o.shadow) write(x, b, o.main, o.shadow, b.size * 0.028, b.size * 0.036);
    write(x, b, o.main, fill);
    if (o.after) o.after(L);
  }
  function mainGrad(x, L, stops) { return vgrad(x, L.main.y - L.main.size * 0.75, L.main.y + L.main.size * 0.1, stops); }

  // כל אות בצבע אחר, ואם רוצים גם קופצת ומוטה. מציירים מימין לשמאל לפי רוחב ההתחלה של המילה
  function letters(x, line, f, o) {
    x.save(); x.font = fontOf(f, line.size); x.textAlign = 'right';
    var chars = Array.from(line.t), left = line.x - line.w / 2, k = 0, before = '';
    chars.forEach(function (ch) {
      var at = left + (before ? x.measureText(before).width : 0), w = x.measureText(ch).width;
      before += ch;
      if (ch === ' ') return;
      var up = o.jump ? [-1, 0.6, -0.3, 1, -0.7, 0.4][k % 6] : 0;
      x.save(); x.translate(at + w / 2, line.y - line.size * 0.3 + up * line.size * 0.05); x.rotate(up * (o.tilt || 0)); x.textAlign = 'center';
      if (o.outline) { x.strokeStyle = o.outline; x.lineWidth = line.size * 0.075; x.strokeText(ch, 0, line.size * 0.3); }
      x.fillStyle = o.colors[k % o.colors.length]; x.fillText(ch, 0, line.size * 0.3); x.restore();
      k++;
    });
    x.restore();
  }
  // סלסול: קו שיוצא מהנקודה הצדה ומתכרבל למעלה. dir = -1 שמאלה, 1 ימינה
  function curl(x, sx, sy, dir, len, r, w, color) {
    var i, t, R, th, ex = sx + dir * len;
    x.fillStyle = color;
    for (i = 0; i <= 80; i++) { t = i / 80; x.beginPath(); x.arc(sx + dir * len * t, sy + Math.sin(Math.PI * t) * r * 0.18, w * (0.2 + 0.3 * t), 0, Math.PI * 2); x.fill(); }
    for (i = 0; i <= 260; i++) {
      t = i / 260; th = t * Math.PI * 2.7; R = r * (1 - 0.72 * t);
      x.beginPath(); x.arc(ex + dir * R * Math.sin(th), sy - r + R * Math.cos(th), w * (0.5 - 0.22 * t), 0, Math.PI * 2); x.fill();
    }
    x.beginPath(); x.arc(ex + dir * R * Math.sin(th), sy - r + R * Math.cos(th), w * 0.62, 0, Math.PI * 2); x.fill();
  }
  function heart(x, cx, cy, r, color) {
    x.fillStyle = color; x.beginPath(); x.moveTo(cx, cy + r);
    x.bezierCurveTo(cx - r * 1.7, cy - r * 0.2, cx - r * 0.7, cy - r * 1.3, cx, cy - r * 0.35);
    x.bezierCurveTo(cx + r * 0.7, cy - r * 1.3, cx + r * 1.7, cy - r * 0.2, cx, cy + r); x.fill();
  }
  // גופן ילדותי: זוהר לבן, פתיח צבעוני, ושם שכל אות בו בצבע אחר
  function playful(x, text, p, o) {
    var L = compose(x, text, o);
    glow(x, L, o);
    if (L.top) write(x, L.top, o.top, o.topFill || p.main);
    letters(x, L.main, o.main, o);
    return L;
  }

  var STYLES = {
    // 1. עריכה מודרנית: סריף גבוה ועבה עם ניגוד חד, פתיח דק וקווים בזהב
    classic: { name: 'Modern magazine', draw: function (x, t, p) {
      basic(x, t, { main: F.serifTall, top: F.light, topFill: p.main, ratio: 0.38,
        fill: function (L) { return mainGrad(x, L, [shade(p.main, 10), p.main]); },
        after: function (L) { if (!L.row) sideRules(x, L.top, L.main.w / 2, p.accent); } });
    } },
    // 2. מסולסל: סריף דק ואלגנטי עם שני סלסולים קליגרפיים
    curly: { name: 'Gentle curl', draw: function (x, t, p) {
      basic(x, t, { main: F.bellefair, top: F.light, topFill: p.accent, ratio: 0.36,
        fill: function (L) { return mainGrad(x, L, [shade(p.main, 16), p.main]); },
        after: function (L) {
          var b = L.box, w = b.x1 - b.x0, y = b.y1 + L.size * 0.14, s = L.size;
          swash(x, b.x0 + w * 0.5, y, b.x0 + w * 0.22, y - s * 0.02, b.x0 + w * 0.02, y + s * 0.26, b.x0 - s * 0.22, y - s * 0.12, s * 0.035, p.accent);
          swash(x, b.x0 + w * 0.5, y, b.x0 + w * 0.78, y - s * 0.02, b.x0 + w * 0.98, y + s * 0.26, b.x1 + s * 0.22, y - s * 0.12, s * 0.035, p.accent);
          dot(x, b.x0 + w * 0.5, y, s * 0.06, p.accent);
        } });
    } },
    // 3. גבוה ונועז: אותיות צרות וגבוהות, שני צבעים שטוחים
    hand: { name: 'Tall and bold', draw: function (x, t, p) {
      basic(x, t, { main: F.karantina, top: F.karantina, topFill: p.accent, ratio: 0.55,
        fill: function () { return p.main; },
        after: function (L) { var b = L.main; x.fillStyle = p.accent; x.beginPath(); x.roundRect(b.x - b.w / 2, b.y + L.size * 0.09, b.w, L.size * 0.045, L.size * 0.022); x.fill(); } });
    } },
    // 4. עגול ורך: גופן מעוגל, מעבר צבעים לרוחב
    sticker: { name: 'Round and colorful', draw: function (x, t, p) {
      basic(x, t, { main: F.round, top: F.round, topFill: p.main, ratio: 0.4,
        fill: function (L) { return hgrad(x, L.main.x + L.main.w / 2, L.main.x - L.main.w / 2, [p.accent, '#c2417a', '#6a4bc4', '#1f7fb8']); },
        after: function (L) { spark(x, L.box.x1 + L.size * 0.16, L.box.y0 + L.size * 0.2, L.size * 0.12, p.accent); spark(x, L.box.x0 - L.size * 0.12, L.box.y1 - L.size * 0.2, L.size * 0.08, '#6a4bc4'); } });
    } },
    // 5. תווית (16.12, אברהם: בלי מסגרות): השם עבה ונקי, הפתיח בצבע המשני. הקפסולה סביב הפתיח הוסרה
    ribbon: { name: 'Thick and clean', draw: function (x, t, p) {
      basic(x, t, { main: F.rubik, top: F.mid, topFill: p.accent, ratio: 0.34,
        fill: function () { return p.main; } });
    } },
    // 6. צר ואלגנטי: סנס גבוה מאוד, מעבר צבעים עשיר
    tallhand: { name: 'Narrow and tall', draw: function (x, t, p) {
      basic(x, t, { main: F.sansTall, top: F.sansTall, topFill: p.accent, ratio: 0.42,
        fill: function (L) { return mainGrad(x, L, [shade(p.accent, -4), shade(p.main, 14), p.main]); },
        after: function (L) { if (!L.row) sideRules(x, L.top, L.main.w / 2, p.accent); } });
    } },
    // 7. שכבות: גופן עבה עם צל שטוח מוזז בצבע שני
    block: { name: 'Layers', draw: function (x, t, p) {
      basic(x, t, { main: F.rubik, top: F.black, topFill: p.main, ratio: 0.36, shadow: p.accent,
        fill: function () { return p.main; } });
    } },
    // 8. יוקרתי: סריף דק בזהב כהה, קו דק ומעוין מתחת
    elegant: { name: 'Fine gold', draw: function (x, t, p) {
      basic(x, t, { main: F.serifThin, top: F.light, topFill: p.main, ratio: 0.36,
        fill: function (L) { return mainGrad(x, L, ['#c99a3a', '#8a5f10', '#b98a2c', '#6f4a08']); },
        after: function (L) {
          var b = L.box, y = b.y1 + L.size * 0.13, c = (b.x0 + b.x1) / 2, hw = (b.x1 - b.x0) * 0.42;
          [-1, 1].forEach(function (s) { x.strokeStyle = hgrad(x, c, c + s * hw, [p.main, 'rgba(255,255,255,0)']); x.lineWidth = Math.max(5, L.size * 0.018); x.beginPath(); x.moveTo(c + s * L.size * 0.14, y); x.lineTo(c + s * hw, y); x.stroke(); });
          dot(x, c, y, L.size * 0.065, p.main);
        } });
    } },
    // 9. כתב יד: כתב חופשי עם משיכת מרקר מתחת
    paint: { name: 'Handwriting and marker', draw: function (x, t, p) {
      basic(x, t, { main: F.hand, top: F.hand, topFill: p.accent, ratio: 0.55,
        fill: function () { return p.main; },
        before: function (L) {
          var b = L.main, y = b.y - L.size * 0.02, s = L.size;
          x.save(); x.globalAlpha = 0.38; swash(x, b.x - b.w / 2 - s * 0.1, y + s * 0.05, b.x - b.w / 6, y - s * 0.07, b.x + b.w / 5, y + s * 0.09, b.x + b.w / 2 + s * 0.1, y - s * 0.04, s * 0.13, p.accent); x.restore();
        } });
    } },
    // 10. סריף וזהב (16.12, אברהם: "תסיר את המסגרת"): היה כרטיס כהה מעוגל עם קו זהב מסביב. עכשיו בלי כרטיס ובלי מסגרת:
    // שם בזהב כהה, פתיח בצבע הראשי וניצוץ מכל צד. המפתח plaque נשאר בשביל הזמנות קיימות וברירת המחדל של עיצוב 3
    plaque: { name: 'Serif and gold', draw: function (x, t, p) {
      basic(x, t, { main: F.serifTall, top: F.light, topFill: p.main, ratio: 0.36,
        fill: function (L) { return mainGrad(x, L, ['#c99a3a', '#8a5f10', '#b98a2c', '#6f4a08']); },
        // 21.12, אברהם: "ב3 להוריד את הנקודות מימין ומשמאל". בלי הניצוצות
        after: null });
    } }
  };
  /* ---------- ילדותיים (14.12, אברהם: "יותר פונטים ילדותיים") ---------- */
  STYLES.bubbles = { name: 'Bubbles', draw: function (x, t, p) {
    playful(x, t, p, { main: F.bubbles, top: F.play, ratio: 0.36, colors: KIDS });
  } };
  STYLES.jump = { name: 'Bouncy letters', draw: function (x, t, p) {
    playful(x, t, p, { main: F.play, top: F.play, ratio: 0.4, colors: KIDS, jump: true, tilt: 0.11 });
  } };
  STYLES.cookies = { name: 'Dots', draw: function (x, t, p) {
    var L = playful(x, t, p, { main: F.moon, top: F.play, ratio: 0.38, colors: [p.main] });
    heart(x, L.box.x1 + L.size * 0.2, L.box.y0 + L.size * 0.3, L.size * 0.1, p.accent); heart(x, L.box.x0 - L.size * 0.18, L.box.y1 - L.size * 0.25, L.size * 0.07, p.accent);
  } };
  STYLES.soap = { name: 'Soft and blurry', draw: function (x, t, p) {
    basic(x, t, { main: F.spray, top: F.play, topFill: p.main, ratio: 0.36, shadow: p.soft,
      fill: function (L) { return hgrad(x, L.main.x + L.main.w / 2, L.main.x - L.main.w / 2, ['#e8502f', '#d9418a', '#7b4fc9', '#1c84c6']); } });
  } };
  STYLES.gems = { name: 'Gems', draw: function (x, t, p) {
    var L = playful(x, t, p, { main: F.gems, top: F.play, ratio: 0.38, colors: ['#1c84c6', '#7b4fc9', '#d9418a', '#2f9e56'] });
    spark(x, L.box.x1 + L.size * 0.16, L.box.y0 + L.size * 0.2, L.size * 0.13, '#f29a0d'); spark(x, L.box.x0 - L.size * 0.14, L.box.y1 - L.size * 0.2, L.size * 0.1, '#f29a0d');
  } };
  /* ---------- מסולסלים (14.12, אברהם: "יותר פונטים מסולסלים") ---------- */
  // 21.12, אברהם: "ב4 להוריד את הקו עם הלב באמצע מיתחת". נשאר רק הכתב המסולסל
  STYLES.curls = { name: 'Curly script', draw: function (x, t, p) {
    basic(x, t, { main: F.hand, top: F.hand, topFill: p.accent, ratio: 0.55, maxW: 1650,
      fill: function () { return p.main; } });
  } };
  STYLES.vine = { name: 'Vines', draw: function (x, t, p) {
    basic(x, t, { main: F.playThin, top: F.playThin, topFill: p.accent, ratio: 0.42, maxW: 1550,
      fill: function () { return p.main; },
      after: function (L) {
        var b = L.box, s = L.size, ym = L.main.y - s * 0.02;
        curl(x, b.x0 - s * 0.05, ym, -1, s * 0.1, s * 0.26, s * 0.05, p.accent);
        curl(x, b.x1 + s * 0.05, ym, 1, s * 0.1, s * 0.26, s * 0.05, p.accent);
        heart(x, b.x0 - s * 0.2, ym - s * 0.7, s * 0.07, '#d9418a'); heart(x, b.x1 + s * 0.2, ym - s * 0.7, s * 0.07, '#d9418a');
      } });
  } };
  STYLES.lace = { name: 'Royal flourishes', draw: function (x, t, p) {
    basic(x, t, { main: F.bellefair, top: F.hand, topFill: p.accent, ratio: 0.45, maxW: 1550,
      fill: function (L) { return mainGrad(x, L, [shade(p.main, 16), p.main]); },
      after: function (L) {
        var b = L.box, s = L.size, c = (b.x0 + b.x1) / 2, len = (b.x1 - b.x0) * 0.5, y = b.y1 + s * 0.15;
        [-1, 1].forEach(function (d) { curl(x, c, y, d, len, s * 0.22, s * 0.045, p.accent); curl(x, c, y, d, len * 0.45, s * 0.1, s * 0.03, p.accent); });
        dot(x, c, y + s * 0.01, s * 0.075, p.accent);
      } });
  } };

  // soft: סגנון ישן שאולי נשמר בהזמנה קיימת
  STYLES.soft = STYLES.tallhand;
  // רק מה שאברהם בחר (14.12: 2,4,6,9,10 ו-11 עד 18), מעורבב כך שכל שלוש שונות זו מזו. השאר נשארים ב-STYLES בשביל הזמנות ישנות.
  // 21.12, אברהם: "להוריד את 1, 10 ו7" (סלסול עדין, שריגים, סלסולים מלכותיים). נשארו עשרה
  var ORDER = ['plaque', 'bubbles', 'curls', 'tallhand', 'jump', 'paint', 'sticker', 'cookies', 'soap', 'gems'];

  // חותך את השוליים השקופים: התמונה היא בדיוק הכותרת, עם מעט אוויר
  function trim(c) {
    var x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height).data, x0 = c.width, y0 = c.height, x1 = 0, y1 = 0, i, j;
    for (j = 0; j < c.height; j += 2) for (i = 0; i < c.width; i += 2) if (d[(j * c.width + i) * 4 + 3] > 40) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
    if (x1 <= x0 || y1 <= y0) return c;
    var pad = 26; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(c.width, x1 + pad); y1 = Math.min(c.height, y1 + pad);
    var o = make(x1 - x0, y1 - y0); o[1].drawImage(c, x0, y0, x1 - x0, y1 - y0, 0, 0, x1 - x0, y1 - y0); return o[0];
  }
  function draw(text, spec) {
    ASPECT = Math.max(1.2, Math.min(9, +spec.aspect || 4));
    var o = make(W, H), p = PALETTES.filter(function (q) { return q.id === spec.palette; })[0] || PALETTES[0];
    (STYLES[spec.style] || STYLES.curly).draw(o[1], words(text).join(' '), p);
    return trim(o[0]);
  }

  window.FamilyTitle = {
    options: function (text, round) {
      round = round || 0;
      return ready().then(function () {
        return [0, 1, 2].map(function (i) {
          var style = ORDER[(round * 3 + i) % ORDER.length], palette = PALETTES[(round * 2 + i * 2 + Math.floor(round / 7)) % PALETTES.length].id;
          var spec = { style: style, palette: palette };
          return { id: style + '-' + palette, name: STYLES[style].name, spec: spec, canvas: draw(text, spec) };
        });
      });
    },
    render: function (text, spec) { return ready().then(function () { return draw(text, spec); }); },
    name: function (spec) { return spec && STYLES[spec.style] ? STYLES[spec.style].name : ''; },
    all: ORDER, palettes: PALETTES.map(function (p) { return p.id; })
  };
})();
