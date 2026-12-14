/* עלון משפחתי - מחולל הכותרת של העלון (14.12, בקשת אברהם: "שם העלון צריך להיות יפה ומסוגנן יותר, ואם הוא ארוך
   ניתן לעשות אותו בשתי שורות ... שיהיה ניתן לבחור עיצוב של הכותרת כמו שבוחרים את עיצוב הלוגו").
   שבעה סגנונות x שש פלטות, על canvas שקוף ורחב. שם ארוך נשבר לבד לשתי שורות. בסוף התמונה נחתכת סביב הציור, כך
   שהיא תופסת את המקום שלה בעלון באופן פרופורציונלי. הכול בדפדפן, בלי שרת ובלי עלות.
   FamilyTitle.options(text, round) -> Promise<[{id,name,spec,canvas} x3]>
   FamilyTitle.render(text, spec)   -> Promise<canvas>     (spec = {style, palette}; כך העלון משחזר את הבחירה)
   אותו קובץ רץ גם בבניית העלון (produce/title_art.py פותח את site/title-render.html), ולכן אין עותק שני של הסגנונות. */
(function () {
  'use strict';
  var W = 2500, H = 1100, CX = W / 2, ASPECT = 4, SQ = [0.9, 1.15];
  // פונטים עבריים דקורטיביים (גרסה 3, 14.12 בלילה: "הפונטים לא מספיק טובים... חדיש יותר, כמה אופציות מסולסלות, יותר לגובה")
  var FONTS = ['400 60px "Suez One"', '700 60px "Fredoka"', '700 60px "Karantina"', '400 60px "Rubik Bubbles"',
    '700 60px "Bona Nova"', '800 60px "Playpen Sans Hebrew"', '700 60px "Amatic SC"', '400 60px "Bellefair"', '400 60px "Rubik Wet Paint"'];
  var PALETTES = [
    { id: 'navy', main: '#16335f', accent: '#c8952b', soft: '#f3e6c4' },
    { id: 'wine', main: '#7a1f3d', accent: '#d39a2f', soft: '#f6e3c5' },
    { id: 'forest', main: '#1f5a45', accent: '#e08a1e', soft: '#e4f0e2' },
    { id: 'teal', main: '#0f6b78', accent: '#ef7d57', soft: '#d9f1f2' },
    { id: 'plum', main: '#5b2a6e', accent: '#e39a3c', soft: '#efe2f5' },
    { id: 'sun', main: '#d2541b', accent: '#1f6fb5', soft: '#fff0c9' }
  ];
  var SUEZ = { f: 'Suez One', w: 400 }, FREDOKA = { f: 'Fredoka', w: 700 }, KARANTINA = { f: 'Karantina', w: 700 }, SOLITREO = { f: 'Solitreo', w: 400 },
    BUBBLES = { f: 'Rubik Bubbles', w: 400 }, BONA = { f: 'Bona Nova', w: 700 }, PLAYPEN = { f: 'Playpen Sans Hebrew', w: 800 },
    AMATIC = { f: 'Amatic SC', w: 700 }, BELLEFAIR = { f: 'Bellefair', w: 400 }, PAINT = { f: 'Rubik Wet Paint', w: 400 };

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
        // גובה הציור כולל הקישוט שמתחת והמתיחה לגובה (SQ = [רוחב, גובה] של הסגנון)
        var l1 = s1 * Math.min(ASPECT / (w1 * SQ[0]), 1 / (1.75 * s1 * SQ[1])), l2 = s2 * Math.min(ASPECT / (w2 * SQ[0]), 1 / (3.0 * s2 * SQ[1]));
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

  /* ---------- אבני הבניין של כותרת "וואו" (גרסה 2, 14.12 בערב: "לא מספיק וואו ולא מספיק יפים") ----------
     כל אות נבנית משכבות: הילה לבנה רכה, קו מתאר כהה, עומק תלת-ממדי, מילוי במעבר צבעים, וברק בחצי העליון. */
  function layer() { var o = make(W, H); return o; }
  // מילוי במעבר צבעים + ברק, חתוך לצורת האותיות (על שכבה נפרדת, כדי שהברק לא יישפך החוצה)
  function glossy(x, s, cx, y, size, f, stops, gloss) {
    var o = layer(), c = o[1]; setFont(c, f, size);
    c.fillStyle = '#000'; c.fillText(s, cx, y);
    c.globalCompositeOperation = 'source-in';
    var g = c.createLinearGradient(0, y - size * 0.82, 0, y + size * 0.16);
    stops.forEach(function (q, i) { g.addColorStop(i / (stops.length - 1), q); });
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (gloss !== 0) {
      c.globalCompositeOperation = 'source-atop';
      var hl = c.createLinearGradient(0, y - size * 0.8, 0, y - size * 0.3);
      hl.addColorStop(0, 'rgba(255,255,255,' + (gloss || 0.5) + ')'); hl.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = hl; c.beginPath(); c.ellipse(cx, y - size * 0.62, W, size * 0.3, 0, 0, Math.PI * 2); c.fill();
    }
    x.drawImage(o[0], 0, 0);
  }
  // o: {f, stops, outline, depth, depthColor, halo, gloss}
  function fancy(x, s, cx, y, size, o) {
    setFont(x, o.f, size);
    var d = size * (o.depth == null ? 0.07 : o.depth), i, n = Math.max(1, Math.round(d / 2));
    x.save(); x.strokeStyle = o.halo || '#fff'; x.lineWidth = size * 0.3; x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = size * 0.12; x.shadowOffsetY = size * 0.06;
    x.strokeText(s, cx + d / 2, y + d / 2); x.restore();
    x.strokeStyle = o.outline; x.lineWidth = size * 0.13;
    for (i = n; i >= 0; i--) { x.strokeText(s, cx + d * i / n, y + d * i / n); }
    x.fillStyle = o.depthColor || o.outline;
    for (i = n; i >= 1; i--) x.fillText(s, cx + d * i / n, y + d * i / n);
    glossy(x, s, cx, y, size, o.f, o.stops, o.gloss);
  }
  function sparkle(x, cx, cy, r, color) {
    x.save(); x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.25)'; x.shadowBlur = 8; star4(x, cx, cy, r * 1.35); x.fill(); x.restore();
    x.fillStyle = color; star4(x, cx, cy, r); x.fill();
  }
  function star4(x, cx, cy, r) {
    x.beginPath();
    for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4 - Math.PI / 2, q = i % 2 ? r * 0.3 : r; x.lineTo(cx + q * Math.cos(a), cy + q * Math.sin(a)); }
    x.closePath();
  }
  // סלסול קישוט משני הצדדים של נקודת אמצע
  function flourish(x, cy, hw, color, lw) {
    [['#fff', lw + 12], [color, lw]].forEach(function (c) {
      x.strokeStyle = c[0]; x.lineWidth = c[1];
      [-1, 1].forEach(function (s) {
        x.beginPath(); x.moveTo(CX + s * 70, cy);
        x.bezierCurveTo(CX + s * hw * 0.45, cy - 46, CX + s * hw * 0.7, cy + 46, CX + s * hw, cy);
        x.bezierCurveTo(CX + s * (hw + 60), cy - 34, CX + s * (hw + 20), cy - 78, CX + s * (hw - 26), cy - 44); x.stroke();
      });
    });
    diamond(x, CX, cy, 34, '#fff'); diamond(x, CX, cy, 24, color);
    [-1, 1].forEach(function (s) { diamond(x, CX + s * 52, cy, 15, '#fff'); diamond(x, CX + s * 52, cy, 9, color); });
  }
  function rays(x, cx, cy, r0, r1, n, color) {
    x.save(); x.fillStyle = color;
    for (var i = 0; i < n; i++) { var a = i * 2 * Math.PI / n; x.beginPath(); x.moveTo(cx + r0 * Math.cos(a - 0.05), cy + r0 * Math.sin(a - 0.05) * 0.42); x.lineTo(cx + r1 * Math.cos(a), cy + r1 * Math.sin(a) * 0.42); x.lineTo(cx + r0 * Math.cos(a + 0.05), cy + r0 * Math.sin(a + 0.05) * 0.42); x.fill(); }
    x.restore();
  }
  var GOLD = ['#fff6c8', '#ffd95a', '#f0a81c', '#c97a0a'], RAINBOW = null;

  var STYLES = {
    // 1. זהב מלכותי: אותיות זהב מבריקות עם עומק כהה, סלסול קישוט ונצנוצים
    classic: { name: 'זהב מלכותי', draw: function (x, t, p) {
      var L = layout(x, t, SUEZ, 2000, 440, 310);
      var b = lines(x, L, SUEZ, 440, 1.1, function (s, cx, y, size) {
        fancy(x, s, cx, y, size, { f: SUEZ, stops: GOLD, outline: shade(p.main, -12), depth: 0.075, gloss: 0.6 });
      });
      flourish(x, b.bottom + 78, Math.min(b.w / 2, 560), p.accent === '#ef7d57' ? '#f0a81c' : p.accent, 10);
      sparkle(x, CX + b.w / 2 + 70, b.top + 40, 46, '#ffd95a'); sparkle(x, CX - b.w / 2 - 60, b.top + L.size * 0.7, 34, '#ffd95a'); sparkle(x, CX - b.w / 2 + 30, b.top - 26, 22, '#fff2a8');
    } },
    // 2. מדבקה תלת-ממדית: כל מילה בצבע אחר, מעבר צבעים, ברק ועומק
    sticker: { name: 'מדבקה תלת-ממדית', draw: function (x, t, p) {
      var L = layout(x, t, FREDOKA, 1980, 420, 300), cols = [p.main, p.accent, shade(p.main, 18), '#d6336c'], k = 0;
      lines(x, L, FREDOKA, 460, 1.16, function (s, cx, y, size) {
        setFont(x, FREDOKA, size);
        var ws = s.split(' '), total = x.measureText(s).width, sp = x.measureText(' ').width, right = cx + total / 2;
        // שכבות התחתית לכל השורה, ואז המילוי לכל מילה בצבע שלה
        var d = size * 0.09, n = 6, i;
        x.save(); x.strokeStyle = '#fff'; x.lineWidth = size * 0.34; x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = size * 0.12; x.shadowOffsetY = size * 0.07; x.strokeText(s, cx + d / 2, y + d / 2); x.restore();
        x.textAlign = 'right';
        ws.forEach(function (wd) {
          var col = cols[k++ % cols.length], dark = shade(col, -26), wcx = right;
          x.strokeStyle = dark; x.lineWidth = size * 0.1; x.fillStyle = dark;
          for (i = n; i >= 0; i--) { x.strokeText(wd, wcx + d * i / n, y + d * i / n); x.fillText(wd, wcx + d * i / n, y + d * i / n); }
          var o = layer(), c = o[1]; c.textAlign = 'right'; setFont(c, FREDOKA, size); c.fillStyle = '#000'; c.fillText(wd, wcx, y);
          c.globalCompositeOperation = 'source-in'; var g = c.createLinearGradient(0, y - size * 0.8, 0, y + size * 0.1);
          g.addColorStop(0, shade(col, 26)); g.addColorStop(0.55, col); g.addColorStop(1, shade(col, -10)); c.fillStyle = g; c.fillRect(0, 0, W, H);
          c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(255,255,255,.32)'; c.beginPath(); c.ellipse(wcx - x.measureText(wd).width / 2, y - size * 0.66, x.measureText(wd).width * 0.7, size * 0.24, 0, 0, Math.PI * 2); c.fill();
          x.drawImage(o[0], 0, 0);
          right -= x.measureText(wd).width + sp;
        });
        x.textAlign = 'center';
      });
    } },
    // 3. קשת בענן: מעבר צבעים לרוחב האותיות, קו מתאר כחול עמוק וכוכבים
    hand: { name: 'קשת בענן גבוהה', tall: [0.98, 1.04], draw: function (x, t, p) {
      var L = layout(x, t, KARANTINA, 2000, 430, 310);
      var b = lines(x, L, KARANTINA, 450, 1.12, function (s, cx, y, size) {
        setFont(x, KARANTINA, size); var w = x.measureText(s).width, d = size * 0.07, i, n = 5;
        x.save(); x.strokeStyle = '#fff'; x.lineWidth = size * 0.32; x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = size * 0.12; x.shadowOffsetY = size * 0.06; x.strokeText(s, cx + d / 2, y + d / 2); x.restore();
        x.strokeStyle = '#1d2b6b'; x.lineWidth = size * 0.13; x.fillStyle = '#1d2b6b';
        for (i = n; i >= 0; i--) { x.strokeText(s, cx + d * i / n, y + d * i / n); x.fillText(s, cx + d * i / n, y + d * i / n); }
        var o = layer(), c = o[1]; setFont(c, KARANTINA, size); c.fillStyle = '#000'; c.fillText(s, cx, y);
        c.globalCompositeOperation = 'source-in'; var g = c.createLinearGradient(cx + w / 2, 0, cx - w / 2, 0);
        ['#ff4d6d', '#ff9f1c', '#ffd60a', '#52c41a', '#1fa2ff', '#9b5de5'].forEach(function (q, i2, a) { g.addColorStop(i2 / (a.length - 1), q); });
        c.fillStyle = g; c.fillRect(0, 0, W, H);
        c.globalCompositeOperation = 'source-atop'; var hl = c.createLinearGradient(0, y - size * 0.8, 0, y - size * 0.25); hl.addColorStop(0, 'rgba(255,255,255,.55)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = hl; c.fillRect(0, y - size, W, size * 0.75);
        x.drawImage(o[0], 0, 0);
      });
      [[b.w / 2 + 80, b.top + 60, 44, '#ffd60a'], [-b.w / 2 - 70, b.bottom - 90, 38, '#ff9f1c'], [b.w / 2 + 30, b.bottom - 10, 26, '#1fa2ff'], [-b.w / 2 - 10, b.top - 10, 28, '#ff4d6d']].forEach(function (q) { sparkle(x, CX + q[0], q[1], q[2], q[3]); });
    } },
    // 4. סרט חגיגי: סרט מקופל במעבר צבעים, תפרים, השם בלבן עם צל, ונצנוצי זהב
    ribbon: { name: 'סרט חגיגי', draw: function (x, t, p) {
      var L = layout(x, t, BONA, 1650, 310, 215), n = L.lines.length, h = n === 1 ? L.size * 1.6 : L.size * 2.8, top = 480 - h / 2, hw = 1000, sag = 60;
      x.save(); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 30; x.shadowOffsetY = 16;
      [-1, 1].forEach(function (s) {
        x.fillStyle = grad(x, top, top + h + 60, shade(p.main, -12), shade(p.main, -30)); x.beginPath();
        x.moveTo(CX + s * (hw - 90), top + 78); x.lineTo(CX + s * (hw + 170), top + 96); x.lineTo(CX + s * (hw + 90), top + 78 + h / 2); x.lineTo(CX + s * (hw + 170), top + h + 62); x.lineTo(CX + s * (hw - 90), top + h + 44); x.closePath(); x.fill();
      });
      x.fillStyle = grad(x, top - sag, top + h + 30, shade(p.main, 22), shade(p.main, -10)); x.beginPath();
      x.moveTo(CX - hw, top + 30); x.quadraticCurveTo(CX, top - sag, CX + hw, top + 30); x.lineTo(CX + hw, top + 30 + h); x.quadraticCurveTo(CX, top - sag + h, CX - hw, top + 30 + h); x.closePath(); x.fill();
      x.restore();
      // קיפולים כהים בקצוות
      x.fillStyle = shade(p.main, -42);
      [-1, 1].forEach(function (s) { x.beginPath(); x.moveTo(CX + s * hw, top + 30 + h); x.lineTo(CX + s * (hw - 90), top + h + 44); x.lineTo(CX + s * (hw - 90), top + h - 2); x.closePath(); x.fill(); });
      // ברק עליון ותפרים
      x.save(); x.beginPath(); x.moveTo(CX - hw, top + 30); x.quadraticCurveTo(CX, top - sag, CX + hw, top + 30); x.lineTo(CX + hw, top + 30 + h * 0.42); x.quadraticCurveTo(CX, top - sag + h * 0.42, CX - hw, top + 30 + h * 0.42); x.closePath(); x.fillStyle = 'rgba(255,255,255,.13)'; x.fill(); x.restore();
      x.strokeStyle = p.soft; x.lineWidth = 5; x.setLineDash([22, 16]);
      x.beginPath(); x.moveTo(CX - hw + 30, top + 60); x.quadraticCurveTo(CX, top - sag + 30, CX + hw - 30, top + 60); x.stroke();
      x.beginPath(); x.moveTo(CX - hw + 30, top + h); x.quadraticCurveTo(CX, top - sag - 30 + h, CX + hw - 30, top + h); x.stroke(); x.setLineDash([]);
      lines(x, L, BONA, top + h / 2 - 12, 1.12, function (s, cx, y, size) {
        setFont(x, BONA, size); x.fillStyle = 'rgba(0,0,0,.38)'; x.fillText(s, cx + size * 0.03, y + size * 0.07);
        glossy(x, s, cx, y, size, BONA, ['#ffffff', '#fff8dc', '#ffe9a6'], 0);
      });
      sparkle(x, CX - hw + 120, top + 30 + h / 2, 40, '#ffd95a'); sparkle(x, CX + hw - 120, top + 30 + h / 2, 40, '#ffd95a');
    } },
    // 5. קומיקס: אותיות צהובות-כתומות עם קו מתאר עבה, עומק, וקרני שמש מאחור
    block: { name: 'בועות שמחות', draw: function (x, t, p) {
      var L = layout(x, t, BUBBLES, 1950, 430, 300);
      x.save(); x.globalAlpha = 0.9; rays(x, CX, 470, 380, 1180, 22, 'rgba(255,255,255,.75)'); x.restore();
      var b = lines(x, L, BUBBLES, 460, 1.16, function (s, cx, y, size) {
        fancy(x, s, cx, y, size, { f: BUBBLES, stops: ['#fff59d', '#ffd60a', '#ff9f1c', '#f3722c'], outline: shade(p.main, -18), depth: 0.1, gloss: 0.55 });
      });
      sparkle(x, CX + b.w / 2 + 70, b.top + 30, 48, p.accent); sparkle(x, CX - b.w / 2 - 70, b.bottom - 60, 40, p.accent);
    } },
    // 6. שלט חגיגי: לוח מעוגל במעבר צבעים עם מסגרת זהב כפולה, נרות שבת ואותיות מובלטות
    plaque: { name: 'שלט חגיגי', draw: function (x, t, p) {
      var L = layout(x, t, SUEZ, 1700, 320, 220), n = L.lines.length, h = n === 1 ? L.size * 1.65 : L.size * 2.85;
      setFont(x, SUEZ, L.size); var tw = Math.max.apply(null, L.lines.map(function (s) { return x.measureText(s).width; })), w = Math.min(2280, tw + 360), top = 520 - h / 2;
      x.save(); x.shadowColor = 'rgba(0,0,0,.38)'; x.shadowBlur = 34; x.shadowOffsetY = 16;
      x.fillStyle = grad(x, top, top + h, shade(p.main, 20), shade(p.main, -14)); x.beginPath(); x.roundRect(CX - w / 2, top, w, h, h * 0.44); x.fill(); x.restore();
      x.strokeStyle = grad(x, top, top + h, '#fff2a8', '#d9a21b'); x.lineWidth = 16; x.beginPath(); x.roundRect(CX - w / 2 + 10, top + 10, w - 20, h - 20, h * 0.42); x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 4; x.beginPath(); x.roundRect(CX - w / 2 + 36, top + 36, w - 72, h - 72, h * 0.35); x.stroke();
      x.save(); x.beginPath(); x.roundRect(CX - w / 2 + 20, top + 20, w - 40, h * 0.42, h * 0.3); x.fillStyle = 'rgba(255,255,255,.12)'; x.fill(); x.restore();
      lines(x, L, SUEZ, top + h / 2, 1.12, function (s, cx, y, size) {
        setFont(x, SUEZ, size); x.fillStyle = 'rgba(0,0,0,.4)'; x.fillText(s, cx + size * 0.03, y + size * 0.07);
        glossy(x, s, cx, y, size, SUEZ, ['#ffffff', '#fff6cf', '#ffdf85'], 0);
      });
      [-56, 56].forEach(function (d) {
        x.save(); x.shadowColor = 'rgba(0,0,0,.3)'; x.shadowBlur = 10;
        x.fillStyle = grad(x, top - 110, top, '#ffffff', '#e8e2d2'); x.beginPath(); x.roundRect(CX + d - 17, top - 100, 34, 112, 7); x.fill(); x.restore();
        x.fillStyle = 'rgba(255,200,60,.35)'; x.beginPath(); x.arc(CX + d, top - 140, 56, 0, Math.PI * 2); x.fill();
        flame(x, CX + d, top - 104, 78, '#ff9f1c'); flame(x, CX + d, top - 106, 44, '#fff2a8');
      });
      sparkle(x, CX - w / 2 + 110, top + h / 2, 34, '#ffd95a'); sparkle(x, CX + w / 2 - 110, top + h / 2, 34, '#ffd95a');
    } },
    // 7. שמיים: אותיות במעבר תכלת-כחול עמוק עם ברק חזק, קו מתאר לבן כפול וכוכבי זהב
    soft: { name: 'כתב יד כחול', draw: function (x, t, p) {
      var L = layout(x, t, PLAYPEN, 2000, 430, 305);
      var b = lines(x, L, PLAYPEN, 450, 1.14, function (s, cx, y, size) {
        fancy(x, s, cx, y, size, { f: PLAYPEN, stops: ['#bfeaff', '#4db8ff', '#1877d4', '#0b3f91'], outline: '#082a63', depth: 0.085, gloss: 0.65 });
      });
      flourish(x, b.bottom + 74, Math.min(b.w / 2, 520), '#f0a81c', 9);
      sparkle(x, CX + b.w / 2 + 60, b.top + 50, 44, '#ffd95a'); sparkle(x, CX - b.w / 2 - 60, b.top + 20, 34, '#ffd95a'); sparkle(x, CX - b.w / 2 - 20, b.bottom - 30, 22, '#fff2a8');
    } },
    // 8. כתב מסולסל: אותיות כתב עבריות גדולות במעבר צבעים, לב וסלסול
    curly: { name: 'כתב מסולסל', draw: function (x, t, p) {
      var L = layout(x, t, PLAYPEN, 1950, 420, 300);
      var b = lines(x, L, PLAYPEN, 450, 1.18, function (s, cx, y, size) {
        fancy(x, s, cx, y, size, { f: PLAYPEN, stops: [shade(p.main, 34), p.main, shade(p.main, -16)], outline: '#fff', depthColor: shade(p.accent, -4), depth: 0.05, gloss: 0.35, halo: p.accent });
      });
      flourish(x, b.bottom + 84, Math.min(b.w / 2, 560), p.accent, 10);
      heart(x, CX + b.w / 2 + 80, b.top + 70, 58, '#fff'); heart(x, CX + b.w / 2 + 80, b.top + 70, 44, p.accent);
      sparkle(x, CX - b.w / 2 - 60, b.top + 40, 36, '#ffd95a');
    } },
    // 9. גבוה ודק: אותיות גבוהות בכתב יד, זהב על קו מתאר כהה
    tallhand: { name: 'גבוה ואלגנטי', tall: [0.98, 1.03], draw: function (x, t, p) {
      var L = layout(x, t, AMATIC, 1900, 620, 420);
      var b = lines(x, L, AMATIC, 440, 0.98, function (s, cx, y, size) {
        fancy(x, s, cx, y, size * 1, { f: AMATIC, stops: ['#ffffff', p.soft, '#ffd95a'], outline: shade(p.main, -10), depth: 0.045, gloss: 0 });
      });
      flourish(x, b.bottom + 70, Math.min(b.w / 2, 480), p.accent, 9);
      sparkle(x, CX + b.w / 2 + 60, b.top + 60, 42, '#ffd95a'); sparkle(x, CX - b.w / 2 - 56, b.bottom - 80, 32, '#ffd95a');
    } },
    // 10. צבע טרי: אותיות נוזלות ומשחקיות במעבר צבעים חם
    paint: { name: 'צבע טרי', draw: function (x, t, p) {
      var L = layout(x, t, PAINT, 1950, 400, 290);
      var b = lines(x, L, PAINT, 440, 1.2, function (s, cx, y, size) {
        fancy(x, s, cx, y, size, { f: PAINT, stops: [shade(p.accent, 30), p.accent, shade(p.accent, -18)], outline: shade(p.main, -14), depth: 0.06, gloss: 0.45 });
      });
      sparkle(x, CX + b.w / 2 + 70, b.top + 40, 44, p.main); sparkle(x, CX - b.w / 2 - 64, b.top + 90, 34, p.main);
    } },
    // 11. אלגנטי: אות דקה ומעודנת, קו זהב כפול מעל ומתחת
    elegant: { name: 'אלגנטי ומעודן', draw: function (x, t, p) {
      var L = layout(x, t, BELLEFAIR, 1950, 420, 300);
      var b = lines(x, L, BELLEFAIR, 460, 1.12, function (s, cx, y, size) {
        fancy(x, s, cx, y, size, { f: BELLEFAIR, stops: [shade(p.main, 16), p.main, shade(p.main, -14)], outline: p.main, depthColor: p.accent, depth: 0.04, gloss: 0.3 });
      });
      var hw = Math.min(b.w / 2, 700);
      [b.top - 46, b.bottom + 60].forEach(function (y, i) {
        [['#fff', 16], [p.accent, 6]].forEach(function (c) { x.strokeStyle = c[0]; x.lineWidth = c[1]; x.beginPath(); x.moveTo(CX - hw, y); x.lineTo(CX - 60, y); x.moveTo(CX + 60, y); x.lineTo(CX + hw, y); x.stroke(); });
        diamond(x, CX, y, 26, '#fff'); diamond(x, CX, y, 18, p.accent);
      });
    } }

  };
  // Solitreo (כתב לדינו) ירד: הוא מסולסל אבל רוב הקוראים לא מצליחים לקרוא אותו. הסגנון soft נשאר לעלונים שכבר נבחר בהם
  var ORDER = ['classic', 'curly', 'hand', 'sticker', 'ribbon', 'tallhand', 'block', 'elegant', 'paint', 'plaque'];
  // "קצת פחות לרוחב וקצת יותר לגובה, ממש קצת" (אברהם 14.12): הכותרת הגמורה נמתחת מעט לגובה
  var NARROW = 0.9, TALL = 1.15;       // 14.12 בלילה: "יותר לגובה לעומת האורך". פונט שכבר גבוה מקבל tall משלו

  // חותך את השוליים השקופים: התמונה היא בדיוק הכותרת, עם מעט אוויר
  function trim(c, tall) {
    var NW = tall ? tall[0] : NARROW, TL = tall ? tall[1] : TALL;
    var x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height).data, x0 = c.width, y0 = c.height, x1 = 0, y1 = 0, i, j;
    for (j = 0; j < c.height; j += 2) for (i = 0; i < c.width; i += 2) if (d[(j * c.width + i) * 4 + 3] > 8) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
    if (x1 <= x0 || y1 <= y0) return c;
    var pad = 26; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(c.width, x1 + pad); y1 = Math.min(c.height, y1 + pad);
    var ow = Math.round((x1 - x0) * NW), oh = Math.round((y1 - y0) * TL);
    var o = make(ow, oh); o[1].drawImage(c, x0, y0, x1 - x0, y1 - y0, 0, 0, ow, oh); return o[0];
  }
  function draw(text, spec) {
    ASPECT = Math.max(1.2, Math.min(9, +spec.aspect || 4));
    var o = make(W, H), p = PALETTES.filter(function (q) { return q.id === spec.palette; })[0] || PALETTES[0];
    var st = STYLES[spec.style] || STYLES.classic;
    SQ = st.tall || [NARROW, TALL];
    st.draw(o[1], words(text).join(' '), p);
    return trim(o[0], st.tall);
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
