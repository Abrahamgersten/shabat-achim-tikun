/* עלון משפחתי - מחולל הכותרת של העלון (14.12, בקשת אברהם: "שם העלון צריך להיות יפה ומסוגנן יותר, ואם הוא ארוך
   ניתן לעשות אותו בשתי שורות ... שיהיה ניתן לבחור עיצוב של הכותרת כמו שבוחרים את עיצוב הלוגו").
   שבעה סגנונות x שש פלטות, על canvas שקוף ורחב. שם ארוך נשבר לבד לשתי שורות. בסוף התמונה נחתכת סביב הציור, כך
   שהיא תופסת את המקום שלה בעלון באופן פרופורציונלי. הכול בדפדפן, בלי שרת ובלי עלות.
   FamilyTitle.options(text, round) -> Promise<[{id,name,spec,canvas} x3]>
   FamilyTitle.render(text, spec)   -> Promise<canvas>     (spec = {style, palette}; כך העלון משחזר את הבחירה)
   אותו קובץ רץ גם בבניית העלון (produce/title_art.py פותח את site/title-render.html), ולכן אין עותק שני של הסגנונות. */
(function () {
  'use strict';
  var W = 2400, H = 1000, CX = W / 2, ASPECT = 4;
  var FONTS = ['900 60px "Frank Ruhl Libre"', '400 60px "Secular One"', '700 60px "Amatic SC"', '400 60px "Varela Round"', '800 60px "Rubik"', '800 60px "Heebo"'];
  var PALETTES = [
    { id: 'navy', main: '#16335f', accent: '#c8952b', soft: '#f3e6c4' },
    { id: 'wine', main: '#7a1f3d', accent: '#d39a2f', soft: '#f6e3c5' },
    { id: 'forest', main: '#1f5a45', accent: '#e08a1e', soft: '#e4f0e2' },
    { id: 'teal', main: '#0f6b78', accent: '#ef7d57', soft: '#d9f1f2' },
    { id: 'plum', main: '#5b2a6e', accent: '#e39a3c', soft: '#efe2f5' },
    { id: 'sun', main: '#d2541b', accent: '#1f6fb5', soft: '#fff0c9' }
  ];
  var SERIF = { f: 'Frank Ruhl Libre', w: 900 }, SECULAR = { f: 'Secular One', w: 400 }, HAND = { f: 'Amatic SC', w: 700 },
    ROUND = { f: 'Varela Round', w: 400 }, RUBIK = { f: 'Rubik', w: 800 }, HEEBO = { f: 'Heebo', w: 800 };

  function ready() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all(FONTS.map(function (f) { return document.fonts.load(f, 'אבגדהוזחטיכלמנסעפצקרשת').catch(function () {}); }));
  }
  function make(w, h) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineCap = 'round'; x.lineJoin = 'round'; x.direction = 'rtl';
    return [c, x];
  }
  function setFont(x, f, size) { x.font = f.w + ' ' + size + 'px "' + f.f + '", "Heebo", Arial, sans-serif'; }
  function width(x, t, f, size) { setFont(x, f, size); return x.measureText(t).width; }
  function words(text) { return String(text || '').trim().split(/\s+/).filter(Boolean); }

  /* שורה אחת או שתיים: בוחרים את מה שנותן אותיות גדולות יותר. בשתי שורות מחלקים את המילים הכי שווה שאפשר,
     ולא משאירים מילת קישור קצרה ("של", "בית") לבד בסוף השורה הראשונה. */
  function layout(x, text, f, maxW, max1, max2) {
    var ws = words(text), one = ws.join(' ');
    function fitSize(t, max) { var s = max; for (; s > 40; s -= 4) if (width(x, t, f, s) <= maxW) break; return s; }
    var s1 = fitSize(one, max1), best = { lines: [one], size: s1 };
    if (ws.length >= 2) {
      var pick = null;
      for (var i = 1; i < ws.length; i++) {
        var a = ws.slice(0, i).join(' '), b = ws.slice(i).join(' ');
        if (/^(של|בית|עם|את|אל|על)$/.test(ws[i - 1])) continue;
        var d = Math.abs(width(x, a, f, 100) - width(x, b, f, 100));
        if (!pick || d < pick.d) pick = { a: a, b: b, d: d };
      }
      if (pick) {
        var s2 = Math.min(fitSize(pick.a, max2), fitSize(pick.b, max2));
        // איזו גרסה נותנת אותיות גדולות יותר במקום של הכותרת בעלון (ASPECT = רוחב המקום חלקי הגובה שלו)
        var w1 = width(x, one, f, s1), w2 = Math.max(width(x, pick.a, f, s2), width(x, pick.b, f, s2));
        var l1 = s1 * Math.min(ASPECT / w1, 1 / (1.45 * s1)), l2 = s2 * Math.min(ASPECT / w2, 1 / (2.5 * s2));
        if (l2 > l1 * 1.1) best = { lines: [pick.a, pick.b], size: s2 };
      }
    }
    return best;
  }
  // כותב את השורות סביב cy. paint(line, x, y, size, index) מצייר שורה אחת. מחזיר {top, bottom, w}
  function lines(x, L, f, cy, lead, paint) {
    var n = L.lines.length, gap = L.size * (lead || 1.08), y0 = cy - (n - 1) * gap / 2 + L.size * 0.34, w = 0;
    L.lines.forEach(function (t, i) { setFont(x, f, L.size); w = Math.max(w, x.measureText(t).width); paint(t, CX, y0 + i * gap, L.size, i); });
    return { top: y0 - L.size * 0.86, bottom: y0 + (n - 1) * gap + L.size * 0.3, w: w };
  }
  // הילה לבנה: הכותרת נקראת על כל רקע של עלון
  function halo(x, t, cx, y, size, color) {
    x.save(); x.strokeStyle = color || '#fff'; x.lineWidth = size * 0.2; x.shadowColor = 'rgba(0,0,0,.22)'; x.shadowBlur = size * 0.1; x.shadowOffsetY = size * 0.04;
    x.strokeText(t, cx, y); x.restore();
  }
  function shade(hex, pct) {
    var n = parseInt(hex.slice(1), 16), f = function (v) { return Math.max(0, Math.min(255, Math.round(v + 255 * pct / 100))); };
    return '#' + ((1 << 24) + (f(n >> 16) << 16) + (f((n >> 8) & 255) << 8) + f(n & 255)).toString(16).slice(1);
  }
  function grad(x, y0, y1, a, b) { var g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
  function diamond(x, cx, cy, r, color) { x.fillStyle = color; x.beginPath(); x.moveTo(cx, cy - r); x.lineTo(cx + r, cy); x.lineTo(cx, cy + r); x.lineTo(cx - r, cy); x.closePath(); x.fill(); }
  function heart(x, cx, cy, s, color) {
    x.save(); x.translate(cx, cy); x.scale(s, s); x.fillStyle = color; x.beginPath();
    x.moveTo(0, 0.42); x.bezierCurveTo(-1.25, -0.4, -0.6, -1.2, 0, -0.48); x.bezierCurveTo(0.6, -1.2, 1.25, -0.4, 0, 0.42); x.fill(); x.restore();
  }
  function star(x, cx, cy, r, color) {
    x.fillStyle = color; x.beginPath();
    for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, q = i % 2 ? r * 0.36 : r; x.lineTo(cx + q * Math.cos(a), cy + q * Math.sin(a)); }
    x.closePath(); x.fill();
  }
  function flame(x, cx, base, h, color) {
    x.fillStyle = color; x.beginPath(); x.moveTo(cx, base - h);
    x.bezierCurveTo(cx + h * 0.42, base - h * 0.45, cx + h * 0.3, base, cx, base); x.bezierCurveTo(cx - h * 0.3, base, cx - h * 0.42, base - h * 0.45, cx, base - h); x.fill();
  }

  var STYLES = {
    // 1. סריף כבד עם הילה לבנה, ומתחתיו קו זהב עם יהלום
    classic: { name: 'קלאסי עם קו זהב', draw: function (x, t, p) {
      var L = layout(x, t, SERIF, 2100, 470, 330);
      var b = lines(x, L, SERIF, 420, 1.06, function (s, cx, y, size) {
        halo(x, s, cx, y, size); x.fillStyle = grad(x, y - size * 0.8, y + size * 0.1, shade(p.main, 10), shade(p.main, -8)); x.fillText(s, cx, y);
      });
      var y = b.bottom + 54, hw = Math.min(b.w / 2, 620);
      x.strokeStyle = '#fff'; x.lineWidth = 22; x.beginPath(); x.moveTo(CX - hw, y); x.lineTo(CX + hw, y); x.stroke();
      x.strokeStyle = p.accent; x.lineWidth = 9; x.beginPath(); x.moveTo(CX - hw, y); x.lineTo(CX - 46, y); x.moveTo(CX + 46, y); x.lineTo(CX + hw, y); x.stroke();
      diamond(x, CX, y, 30, '#fff'); diamond(x, CX, y, 20, p.accent);
    } },
    // 2. מדבקה: אות כבדה ועגולה, קו מתאר לבן עבה וצל, כל מילה בצבע אחר
    sticker: { name: 'מדבקה צבעונית', draw: function (x, t, p) {
      var L = layout(x, t, RUBIK, 2050, 440, 320), cols = [p.main, p.accent, shade(p.main, 16)], k = 0;
      lines(x, L, RUBIK, 440, 1.12, function (s, cx, y, size) {
        x.save(); x.strokeStyle = '#fff'; x.lineWidth = size * 0.3; x.shadowColor = 'rgba(0,0,0,.3)'; x.shadowBlur = size * 0.08; x.shadowOffsetY = size * 0.07; x.strokeText(s, cx, y); x.restore();
        // מילה אחרי מילה, מימין לשמאל
        var ws = s.split(' '); setFont(x, RUBIK, size); var total = x.measureText(s).width, sp = x.measureText(' ').width, right = cx + total / 2;
        x.textAlign = 'right';
        ws.forEach(function (wd) { x.fillStyle = cols[k++ % cols.length]; x.fillText(wd, right, y); right -= x.measureText(wd).width + sp; });
        x.textAlign = 'center';
      });
    } },
    // 3. כתב יד גבוה, קו מכחול ולב
    hand: { name: 'כתב יד שמח', draw: function (x, t, p) {
      var L = layout(x, t, HAND, 2050, 600, 380);
      var b = lines(x, L, HAND, 400, 0.9, function (s, cx, y, size) { halo(x, s, cx, y, size * 0.8); x.fillStyle = p.main; x.fillText(s, cx, y); });
      var uy = b.bottom + 40, hw = Math.max(b.w / 2, 300);
      [['#fff', 40], [p.accent, 20]].forEach(function (c) {
        x.strokeStyle = c[0]; x.lineWidth = c[1]; x.beginPath(); x.moveTo(CX + hw, uy); x.bezierCurveTo(CX + hw * 0.3, uy + 56, CX - hw * 0.35, uy - 30, CX - hw, uy + 22); x.stroke();
      });
      heart(x, CX - hw - 70, uy - 20, 58, '#fff'); heart(x, CX - hw - 70, uy - 20, 44, p.accent);
    } },
    // 4. סרט מקושת עם השם בלבן
    ribbon: { name: 'סרט חגיגי', draw: function (x, t, p) {
      var L = layout(x, t, SECULAR, 1700, 330, 220), n = L.lines.length, h = n === 1 ? L.size * 1.5 : L.size * 2.7, top = 450 - h / 2, hw = 1010, sag = 50;
      x.save(); x.shadowColor = 'rgba(0,0,0,.25)'; x.shadowBlur = 26; x.shadowOffsetY = 12;
      x.fillStyle = shade(p.main, -20);
      [-1, 1].forEach(function (s) { x.beginPath(); x.moveTo(CX + s * (hw - 60), top + 60); x.lineTo(CX + s * (hw + 150), top + 78); x.lineTo(CX + s * (hw + 80), top + 60 + h / 2); x.lineTo(CX + s * (hw + 150), top + h + 44); x.lineTo(CX + s * (hw - 60), top + h + 26); x.closePath(); x.fill(); });
      x.fillStyle = grad(x, top, top + h, shade(p.main, 9), shade(p.main, -6)); x.beginPath();
      x.moveTo(CX - hw, top + 30); x.quadraticCurveTo(CX, top - sag, CX + hw, top + 30); x.lineTo(CX + hw, top + 30 + h); x.quadraticCurveTo(CX, top - sag + h, CX - hw, top + 30 + h); x.closePath(); x.fill();
      x.restore();
      x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 5;
      x.beginPath(); x.moveTo(CX - hw + 30, top + 58); x.quadraticCurveTo(CX, top - sag + 28, CX + hw - 30, top + 58); x.stroke();
      x.beginPath(); x.moveTo(CX - hw + 30, top + h + 2); x.quadraticCurveTo(CX, top - sag - 28 + h, CX + hw - 30, top + h + 2); x.stroke();
      lines(x, L, SECULAR, top + h / 2 - 8, 1.1, function (s, cx, y, size) { x.fillStyle = 'rgba(0,0,0,.28)'; x.fillText(s, cx, y + size * 0.05); x.fillStyle = '#fff'; x.fillText(s, cx, y); });
      star(x, CX - hw + 110, top + 30 + h / 2, 34, p.accent); star(x, CX + hw - 110, top + 30 + h / 2, 34, p.accent);
    } },
    // 5. אות עם צל בלוק בצבע ההדגשה, וכוכבים
    block: { name: 'אותיות עם צל', draw: function (x, t, p) {
      var L = layout(x, t, SECULAR, 2050, 450, 320);
      var b = lines(x, L, SECULAR, 440, 1.1, function (s, cx, y, size) {
        var d = size * 0.055; halo(x, s, cx + d, y + d, size);
        x.fillStyle = p.accent; for (var i = 4; i >= 1; i--) x.fillText(s, cx + d * i / 2, y + d * i / 2);
        x.fillStyle = p.main; x.fillText(s, cx, y);
      });
      [[b.w / 2 + 90, -L.size * 0.5, 46], [-b.w / 2 - 90, L.size * 0.2, 38], [b.w / 2 + 40, L.size * 0.5, 26]].forEach(function (q) {
        if (Math.abs(q[0]) < CX - 60) { star(x, CX + q[0], 440 + q[1], q[2] + 12, '#fff'); star(x, CX + q[0], 440 + q[1], q[2], p.accent); }
      });
    } },
    // 6. שלט מעוגל עם מסגרת כפולה ונרות שבת קטנים
    plaque: { name: 'שלט מעוגל', draw: function (x, t, p) {
      var L = layout(x, t, HEEBO, 1750, 340, 230), n = L.lines.length, h = n === 1 ? L.size * 1.55 : L.size * 2.75;
      setFont(x, HEEBO, L.size); var tw = Math.max.apply(null, L.lines.map(function (s) { return x.measureText(s).width; })), w = Math.min(2300, tw + 330), top = 470 - h / 2;
      x.save(); x.shadowColor = 'rgba(0,0,0,.25)'; x.shadowBlur = 28; x.shadowOffsetY = 12;
      x.fillStyle = p.soft; x.beginPath(); x.roundRect(CX - w / 2, top, w, h, h * 0.42); x.fill(); x.restore();
      x.strokeStyle = p.main; x.lineWidth = 12; x.beginPath(); x.roundRect(CX - w / 2 + 8, top + 8, w - 16, h - 16, h * 0.4); x.stroke();
      x.strokeStyle = p.accent; x.lineWidth = 5; x.beginPath(); x.roundRect(CX - w / 2 + 30, top + 30, w - 60, h - 60, h * 0.34); x.stroke();
      lines(x, L, HEEBO, top + h / 2 + 2, 1.1, function (s, cx, y) { x.fillStyle = p.main; x.fillText(s, cx, y); });
      [-46, 46].forEach(function (d) {
        x.fillStyle = '#fff'; x.strokeStyle = p.main; x.lineWidth = 7; x.beginPath(); x.roundRect(CX + d - 13, top - 74, 26, 84, 5); x.fill(); x.stroke();
        flame(x, CX + d, top - 82, 58, p.accent);
      });
    } },
    // 7. אות עגולה ורכה בשני גוונים, קו גלי מתחת
    soft: { name: 'עגול ורך', draw: function (x, t, p) {
      var L = layout(x, t, ROUND, 2050, 440, 320);
      var b = lines(x, L, ROUND, 420, 1.1, function (s, cx, y, size, i) {
        halo(x, s, cx, y, size); x.fillStyle = i % 2 ? p.accent : p.main; x.fillText(s, cx, y);
        x.save(); x.strokeStyle = i % 2 ? p.accent : p.main; x.lineWidth = size * 0.035; x.strokeText(s, cx, y); x.restore();
      });
      var y = b.bottom + 50, hw = Math.min(b.w / 2, 700), n = 9;
      [['#fff', 30], [p.accent, 13]].forEach(function (c) {
        x.strokeStyle = c[0]; x.lineWidth = c[1]; x.beginPath(); x.moveTo(CX - hw, y);
        for (var i = 0; i < n; i++) { var x0 = CX - hw + 2 * hw * i / n, x1 = CX - hw + 2 * hw * (i + 1) / n; x.quadraticCurveTo((x0 + x1) / 2, y + (i % 2 ? 30 : -30), x1, y); }
        x.stroke();
      });
    } }
  };
  var ORDER = ['classic', 'sticker', 'hand', 'ribbon', 'block', 'plaque', 'soft'];

  // חותך את השוליים השקופים: התמונה היא בדיוק הכותרת, עם מעט אוויר
  function trim(c) {
    var x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height).data, x0 = c.width, y0 = c.height, x1 = 0, y1 = 0, i, j;
    for (j = 0; j < c.height; j += 2) for (i = 0; i < c.width; i += 2) if (d[(j * c.width + i) * 4 + 3] > 8) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
    if (x1 <= x0 || y1 <= y0) return c;
    var pad = 14; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(c.width, x1 + pad); y1 = Math.min(c.height, y1 + pad);
    var o = make(x1 - x0, y1 - y0); o[1].drawImage(c, x0, y0, x1 - x0, y1 - y0, 0, 0, x1 - x0, y1 - y0); return o[0];
  }
  function draw(text, spec) {
    ASPECT = Math.max(1.2, Math.min(9, +spec.aspect || 4));
    var o = make(W, H), p = PALETTES.filter(function (q) { return q.id === spec.palette; })[0] || PALETTES[0];
    (STYLES[spec.style] || STYLES.classic).draw(o[1], words(text).join(' '), p);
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
