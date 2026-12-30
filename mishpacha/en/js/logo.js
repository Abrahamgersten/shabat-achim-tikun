/* English build of ../../js/logo.js (en_build/build.py). Do not edit: change the Hebrew file or en_build/strings, and rebuild. */
/* עלון משפחתי - מחולל הלוגו, גרסה 2 (13.12, אחרי ההערה של אברהם שהגרסה הראשונה "לא ברמה גבוהה").
   שבעה מבנים x שש פלטות צבע, טיפוגרפיה עברית אמיתית (Frank Ruhl Libre, Secular One, Amatic SC, Varela Round, Rubik),
   קווים דקים ואחידים וענפי זית מצוירים. הכול על canvas שקוף 1000x1000, בדפדפן, בלי שרת ובלי עלות.
   FamilyLogo.options(words, round) -> Promise<[{id,name,spec,canvas} x3]>  (round = "הראו לנו לוגואים אחרים")
   FamilyLogo.render(words, spec)   -> Promise<canvas>   (spec = {layout, palette}; כך משחזרים את הבחירה בשליחה)
   FamilyLogo.fromImage(file)       -> Promise<canvas>   (לוגו שהמשפחה העלתה בעצמה) */
(function () {
  'use strict';
  var S = 1000, M = S / 2;
  var FONTS = ['900 60px "Frank Ruhl Libre"', '500 60px "Frank Ruhl Libre"', '400 60px "Secular One"', '700 60px "Amatic SC"',
    '400 60px "Varela Round"', '800 60px "Rubik"', '500 60px "Rubik"'];
  // main = הצבע הראשי, accent = הדגשה, soft = גוון בהיר, ink = טקסט על רקע בהיר
  var PALETTES = [
    { id: 'navy', main: '#16335f', accent: '#c8952b', soft: '#e9d9b4', ink: '#16335f' },
    { id: 'wine', main: '#7a1f3d', accent: '#c99a3b', soft: '#f1dfc0', ink: '#5c1730' },
    { id: 'forest', main: '#1f5a45', accent: '#d39b2a', soft: '#dfeadf', ink: '#1b4a3a' },
    { id: 'teal', main: '#0f6b78', accent: '#ef7d57', soft: '#d5eef0', ink: '#0d5560' },
    { id: 'plum', main: '#5b2a6e', accent: '#e39a3c', soft: '#ecdff2', ink: '#4a2259' },
    { id: 'ink', main: '#26303b', accent: '#2a9d8f', soft: '#dfe7ea', ink: '#26303b' }
  ];

  function ready() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all(FONTS.map(function (f) { return document.fonts.load(f, 'AaBbCcDdEeFfGgHhIiJjKkLlMmNnOoPpQqRrSsTtUuVvWwXxYyZz').catch(function () {}); }));
  }
  function make() {
    var c = document.createElement('canvas'); c.width = S; c.height = S;
    var x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineCap = 'round'; x.lineJoin = 'round';
    return [c, x];
  }
  function setFont(x, f, size, spacing) {
    x.font = f.w + ' ' + size + 'px "' + f.f + '", "Heebo", Arial, sans-serif';
    if ('letterSpacing' in x) x.letterSpacing = Math.round(size * (spacing || 0)) + 'px';
  }
  function fit(x, t, f, maxW, maxSize, spacing) {
    var s = maxSize;
    for (; s > 24; s -= 2) { setFont(x, f, s, spacing); if (x.measureText(t).width <= maxW) break; }
    return s;
  }
  // כותב שורה ממורכזת. מחזיר את הרוחב שלה
  function write(x, t, f, size, cx, cy, color, spacing) {
    setFont(x, f, size, spacing); x.fillStyle = color; x.direction = 'ltr';
    var w = x.measureText(t).width, shift = ('letterSpacing' in x) ? Math.round(size * (spacing || 0)) / 2 : 0;
    x.fillText(t, cx + shift, cy);
    if ('letterSpacing' in x) x.letterSpacing = '0px';
    return w;
  }
  var SERIF = { f: 'Frank Ruhl Libre', w: 900 }, SERIF_M = { f: 'Frank Ruhl Libre', w: 500 }, SECULAR = { f: 'Secular One', w: 400 },
    HAND = { f: 'Amatic SC', w: 700 }, ROUND = { f: 'Varela Round', w: 400 }, RUBIK = { f: 'Rubik', w: 800 }, RUBIK_M = { f: 'Rubik', w: 500 };

  // "משפחת" + "כהן", "בית משפחת" + "לוי", "משפחת" + "בן דוד"
  function split(words) {
    if (words.length === 1) return ['', words[0]];
    if (words.length === 2) return [words[0], words[1]];
    if (words.length === 3) return /./.test(words[1]) ? [words[0], words[1] + ' ' + words[2]] : [words[0] + ' ' + words[1], words[2]];
    return [words[0] + ' ' + words[1], words[2] + ' ' + words[3]];
  }

  /* ---------- אלמנטים מצוירים ---------- */
  function leaf(x, cx, cy, len, wid, ang, color) {
    x.save(); x.translate(cx, cy); x.rotate(ang); x.fillStyle = color; x.beginPath();
    x.moveTo(0, 0); x.bezierCurveTo(len * 0.3, -wid, len * 0.75, -wid * 0.8, len, 0); x.bezierCurveTo(len * 0.75, wid * 0.8, len * 0.3, wid, 0, 0);
    x.fill(); x.restore();
  }
  // ענף זית לאורך קשת: גבעול דק ועלים מתחלפים משני הצדדים
  function branch(x, cx, cy, r, a0, a1, color, leafLen) {
    var n = Math.max(6, Math.round(Math.abs(a1 - a0) * r / (leafLen * 0.62))), dir = a1 > a0 ? 1 : -1;
    x.strokeStyle = color; x.lineWidth = 5; x.beginPath(); x.arc(cx, cy, r, a0, a1, dir < 0); x.stroke();
    for (var i = 1; i <= n; i++) {
      var a = a0 + (a1 - a0) * i / (n + 0.4), px = cx + r * Math.cos(a), py = cy + r * Math.sin(a), tan = a + dir * Math.PI / 2;
      var k = 0.72 + 0.28 * Math.sin(Math.PI * i / (n + 1));
      leaf(x, px, py, leafLen * k, leafLen * 0.2 * k, tan + (i % 2 ? 0.62 : -0.62) * dir, color);
    }
    leaf(x, cx + r * Math.cos(a1), cy + r * Math.sin(a1), leafLen * 0.7, leafLen * 0.14, a1 + dir * Math.PI / 2, color);
  }
  function flame(x, cx, base, h, color) {
    x.fillStyle = color; x.beginPath(); x.moveTo(cx, base - h);
    x.bezierCurveTo(cx + h * 0.42, base - h * 0.45, cx + h * 0.3, base, cx, base); x.bezierCurveTo(cx - h * 0.3, base, cx - h * 0.42, base - h * 0.45, cx, base - h); x.fill();
  }
  // זוג נרות שבת בקו דק
  function candles(x, cx, base, h, gap, stroke, flameColor, lw) {
    [-1, 1].forEach(function (d) {
      var px = cx + d * gap / 2;
      x.strokeStyle = stroke; x.lineWidth = lw;
      x.beginPath(); x.roundRect(px - h * 0.11, base - h, h * 0.22, h, 6); x.stroke();
      x.beginPath(); x.moveTo(px, base - h); x.lineTo(px, base - h - h * 0.12); x.stroke();
      flame(x, px, base - h - h * 0.14, h * 0.34, flameColor);
    });
    x.strokeStyle = stroke; x.lineWidth = lw; x.beginPath(); x.moveTo(cx - gap * 0.95, base + lw); x.lineTo(cx + gap * 0.95, base + lw); x.stroke();
  }
  function heart(x, cx, cy, s, color) {
    x.save(); x.translate(cx, cy); x.scale(s, s); x.fillStyle = color; x.beginPath();
    x.moveTo(0, 0.42); x.bezierCurveTo(-1.25, -0.4, -0.6, -1.2, 0, -0.48); x.bezierCurveTo(0.6, -1.2, 1.25, -0.4, 0, 0.42); x.fill(); x.restore();
  }
  function dot(x, cx, cy, r, color) { x.fillStyle = color; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); }
  function diamond(x, cx, cy, r, color) { x.fillStyle = color; x.beginPath(); x.moveTo(cx, cy - r); x.lineTo(cx + r, cy); x.lineTo(cx, cy + r); x.lineTo(cx - r, cy); x.closePath(); x.fill(); }
  function rule(x, x0, x1, y, color, lw) { x.strokeStyle = color; x.lineWidth = lw || 4; x.beginPath(); x.moveTo(x0, y); x.lineTo(x1, y); x.stroke(); }
  // טקסט עברי על קשת עליונה: האות הראשונה מימין
  function arcText(x, t, f, cx, cy, r, maxSpan, maxSize, color, spacing) {
    var size = maxSize, ws, total, chars = t.split('');
    for (; size > 26; size -= 2) {
      setFont(x, f, size, 0);
      ws = chars.map(function (ch) { return x.measureText(ch).width + size * (spacing || 0.06); });
      total = ws.reduce(function (a, b) { return a + b; }, 0);
      if (total / r <= maxSpan) break;
    }
    var a = -Math.PI / 2 - total / r / 2; x.fillStyle = color;
    chars.forEach(function (ch, i) {
      var half = ws[i] / 2 / r; a += half;
      x.save(); x.translate(cx + r * Math.cos(a), cy + r * Math.sin(a)); x.rotate(a + Math.PI / 2); x.direction = 'ltr'; x.fillText(ch, 0, 0); x.restore();
      a += half;
    });
  }

  /* ---------- שבעת המבנים ---------- */
  var LAYOUTS = {
    // 1. זר זית: שם בסריף כבד בתוך שני ענפים, שורה קטנה ומרווחת מעליו
    wreath: { name: 'Classic olive wreath', draw: function (x, w, p) {
      var parts = split(w);
      branch(x, M, M, 400, Math.PI * 0.56, Math.PI * 1.42, p.accent, 74);
      branch(x, M, M, 400, Math.PI * 0.44, -Math.PI * 0.42, p.accent, 74);
      flame(x, M, 142, 64, p.accent); dot(x, M - 62, 128, 9, p.accent); dot(x, M + 62, 128, 9, p.accent);
      var big = fit(x, parts[1], SERIF, 560, 250), y = parts[0] ? M + 52 : M + 8;
      write(x, parts[1], SERIF, big, M, y, p.ink);
      if (parts[0]) {
        var sm = fit(x, parts[0], SERIF_M, 420, 84, 0.16), ty = y - big * 0.56 - sm * 0.5;
        var tw = write(x, parts[0], SERIF_M, sm, M, ty, p.ink, 0.16);
        rule(x, M - tw / 2 - 70, M - tw / 2 - 18, ty, p.accent); rule(x, M + tw / 2 + 18, M + tw / 2 + 70, ty, p.accent);
      }
      var by = y + big * 0.56 + 26; rule(x, M - 90, M - 22, by, p.accent); rule(x, M + 22, M + 90, by, p.accent); diamond(x, M, by, 10, p.accent);
    } },
    // 2. מונוגרמה: האות הראשונה של שם המשפחה בעיגול מלא, והשם מתחתיה באותיות מרווחות
    monogram: { name: 'Modern monogram', draw: function (x, w, p) {
      var parts = split(w), letter = parts[1].charAt(0);
      x.fillStyle = p.main; x.beginPath(); x.arc(M, 370, 250, 0, Math.PI * 2); x.fill();
      x.strokeStyle = p.accent; x.lineWidth = 7; x.beginPath(); x.arc(M, 370, 286, 0, Math.PI * 2); x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 3; x.beginPath(); x.arc(M, 370, 222, 0, Math.PI * 2); x.stroke();
      write(x, letter, SERIF, 330, M, 386, '#fff');
      var full = w.join(' '), sz = fit(x, full, SECULAR, 820, 128, 0.1);
      write(x, full, SECULAR, sz, M, 778, p.ink, 0.1);
      var ly = 778 + sz * 0.62 + 22; rule(x, M - 110, M - 24, ly, p.accent, 5); rule(x, M + 24, M + 110, ly, p.accent, 5); dot(x, M, ly, 8, p.accent);
    } },
    // 3. כתב יד: אותיות גבוהות בכתב יד, קו מכחול ולב קטן
    hand: { name: 'Warm handwriting', draw: function (x, w, p) {
      var parts = split(w), big = fit(x, parts[1], HAND, 800, 430, 0.04), y = parts[0] ? M + 80 : M + 10;
      write(x, parts[1], HAND, big, M, y, p.main, 0.04);
      setFont(x, HAND, big, 0.04); var bw = Math.min(x.measureText(parts[1]).width, 800);
      if (parts[0]) { var sm = fit(x, parts[0], HAND, 520, Math.max(120, big * 0.44), 0.08); write(x, parts[0], HAND, sm, M, y - big * 0.46 - sm * 0.42, p.accent, 0.08); }
      var uy = y + big * 0.42, hw = Math.max(bw / 2, 200);
      x.strokeStyle = p.accent; x.lineWidth = 14; x.beginPath();
      x.moveTo(M + hw, uy + 4); x.bezierCurveTo(M + hw * 0.3, uy + 46, M - hw * 0.35, uy - 22, M - hw, uy + 18); x.stroke();
      x.lineWidth = 7; x.beginPath(); x.moveTo(M + hw * 0.62, uy + 52); x.bezierCurveTo(M + hw * 0.1, uy + 76, M - hw * 0.2, uy + 46, M - hw * 0.6, uy + 62); x.stroke();
      heart(x, M - hw - 34, uy - 30, 26, p.accent);
    } },
    // 4. סרט: נרות שבת בקו דק מעל סרט מקושת עם השם
    ribbon: { name: 'Ribbon and Shabbat candles', draw: function (x, w, p) {
      var parts = split(w);
      candles(x, M, 392, 170, 120, p.main, p.accent, 9);
      dot(x, M - 190, 300, 9, p.accent); dot(x, M + 190, 300, 9, p.accent); diamond(x, M - 250, 360, 9, p.accent); diamond(x, M + 250, 360, 9, p.accent);
      var top = 470, h = 200, sag = 46;
      x.fillStyle = p.soft === '#dfe7ea' ? '#1b232c' : shade(p.main, -22);
      [[-1], [1]].forEach(function (d) { var s = d[0]; x.beginPath(); x.moveTo(M + s * 370, top + 62); x.lineTo(M + s * 470, top + 78); x.lineTo(M + s * 430, top + 170); x.lineTo(M + s * 470, top + 262); x.lineTo(M + s * 370, top + 246); x.closePath(); x.fill(); });
      x.fillStyle = p.main; x.beginPath();
      x.moveTo(M - 400, top + 30); x.quadraticCurveTo(M, top - sag, M + 400, top + 30); x.lineTo(M + 400, top + 30 + h); x.quadraticCurveTo(M, top - sag + h, M - 400, top + 30 + h); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.45)'; x.lineWidth = 3; x.beginPath(); x.moveTo(M - 380, top + 52); x.quadraticCurveTo(M, top - sag + 22, M + 380, top + 52); x.stroke();
      x.beginPath(); x.moveTo(M - 380, top + 8 + h); x.quadraticCurveTo(M, top - sag - 22 + h, M + 380, top + 8 + h); x.stroke();
      var full = w.join(' '), sz = fit(x, full, SECULAR, 690, 132, 0.03);
      write(x, full, SECULAR, sz, M, top + h / 2 - 2, '#fff', 0.03);
      rule(x, M - 120, M - 26, 800, p.accent, 5); rule(x, M + 26, M + 120, 800, p.accent, 5); heart(x, M, 806, 17, p.accent);
    } },
    // 5. בית: קו מתאר נקי של בית עם לב, והשם מתחתיו באות עגולה
    home: { name: 'Our home', draw: function (x, w, p) {
      var parts = split(w);
      x.strokeStyle = p.main; x.lineWidth = 20;
      x.beginPath(); x.moveTo(250, 400); x.lineTo(M, 150); x.lineTo(750, 400); x.stroke();
      x.beginPath(); x.moveTo(320, 372); x.lineTo(320, 560); x.lineTo(680, 560); x.lineTo(680, 372); x.stroke();
      x.strokeStyle = p.accent; x.lineWidth = 16; x.beginPath(); x.moveTo(636, 190); x.lineTo(636, 268); x.stroke();
      heart(x, M, 446, 62, p.accent);
      var big = fit(x, parts[1], ROUND, 800, 200, 0.02), y = parts[0] ? 800 : 740;
      if (parts[0]) { var sm = fit(x, parts[0], RUBIK_M, 500, 78, 0.2); write(x, parts[0], RUBIK_M, sm, M, 652, p.accent === '#2a9d8f' ? p.accent : shade(p.accent, -14), 0.2); }
      write(x, parts[1], ROUND, big, M, y, p.ink, 0.02);
    } },
    // 6. חותם: טבעת כפולה, השם על הקשת, עץ משפחה במרכז
    seal: { name: 'Seal with a family tree', draw: function (x, w, p) {
      x.strokeStyle = p.main; x.lineWidth = 14; x.beginPath(); x.arc(M, M, 448, 0, Math.PI * 2); x.stroke();
      x.lineWidth = 4; x.beginPath(); x.arc(M, M, 420, 0, Math.PI * 2); x.stroke();
      x.strokeStyle = p.accent; x.lineWidth = 4; x.beginPath(); x.arc(M, M, 268, 0, Math.PI * 2); x.stroke();
      setFont(x, SECULAR, 60, 0);
      arcText(x, w.join(' '), SECULAR, M, M, 344, Math.PI * 1.02, 112, p.ink, 0.1);
      // עץ: גזע, שלושה ענפים ועלים
      x.strokeStyle = p.main; x.lineWidth = 13;
      x.beginPath(); x.moveTo(M, 690); x.lineTo(M, 470); x.stroke();
      [[-1, 0], [1, 0], [-1, 1], [1, 1]].forEach(function (b) { var s = b[0], k = b[1]; x.lineWidth = 9; x.beginPath(); x.moveTo(M, 600 - k * 84); x.quadraticCurveTo(M + s * 60, 566 - k * 84, M + s * (118 - k * 26), 498 - k * 84); x.stroke(); });
      [[0, 404], [-116, 474], [116, 474], [-88, 388], [88, 388], [-150, 560], [150, 560], [-40, 330], [40, 330]].forEach(function (q, i) { leaf(x, M + q[0], q[1] + 40, 74, 19, -Math.PI / 2 + (q[0] ? Math.sign(q[0]) * 0.5 : 0), i % 3 === 0 ? p.accent : p.main); });
      rule(x, M - 150, M + 150, 694, p.main, 9);
      [0.72, 0.28].forEach(function (f) { diamond(x, M + 356 * Math.cos(Math.PI * f), M + 356 * Math.sin(Math.PI * f), 11, p.accent); });
      dot(x, M, M + 356, 10, p.accent);
    } },
    // 7. אריח: ריבוע מעוגל מלא, השם בלבן באות כבדה, שמש קטנה
    tile: { name: 'Colorful tile', draw: function (x, w, p) {
      var parts = split(w);
      x.fillStyle = p.main; x.beginPath(); x.roundRect(90, 90, 820, 820, 150); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.28)'; x.lineWidth = 5; x.beginPath(); x.roundRect(130, 130, 740, 740, 118); x.stroke();
      // שמש עולה בפינה
      x.save(); x.beginPath(); x.roundRect(90, 90, 820, 820, 150); x.clip();
      x.fillStyle = p.accent; x.beginPath(); x.arc(250, 250, 96, 0, Math.PI * 2); x.fill();
      x.strokeStyle = p.accent; x.lineWidth = 12;
      for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; x.beginPath(); x.moveTo(250 + 124 * Math.cos(a), 250 + 124 * Math.sin(a)); x.lineTo(250 + 166 * Math.cos(a), 250 + 166 * Math.sin(a)); x.stroke(); }
      x.restore();
      var big = fit(x, parts[1], RUBIK, 640, 260);
      if (parts[0]) { var sm = fit(x, parts[0], RUBIK_M, 560, 90, 0.14); write(x, parts[0], RUBIK_M, sm, M, 520, p.soft, 0.14); write(x, parts[1], RUBIK, big, M, 520 + sm * 0.6 + big * 0.56, '#fff'); }
      else write(x, parts[1], RUBIK, big, M, 600, '#fff');
    } }
  };
  function shade(hex, pct) {
    var n = parseInt(hex.slice(1), 16), f = function (v) { return Math.max(0, Math.min(255, Math.round(v + 255 * pct / 100))); };
    return '#' + ((1 << 24) + (f(n >> 16) << 16) + (f((n >> 8) & 255) << 8) + f(n & 255)).toString(16).slice(1);
  }
  var ORDER = ['wreath', 'monogram', 'hand', 'ribbon', 'home', 'seal', 'tile'];

  function draw(words, spec) {
    var o = make(), p = PALETTES.filter(function (q) { return q.id === spec.palette; })[0] || PALETTES[0];
    (LAYOUTS[spec.layout] || LAYOUTS.wreath).draw(o[1], words, p);
    return o[0];
  }

  // הסדרות המאוירות (logo_wow.js) והמצולמות (logo_photo.js), לצד המבנים הקלאסיים שלמעלה
  var PHOTO_NAMES = ['Jerusalem by day', 'Shabbat candles', 'Rose bouquet', 'Olive tree at sunset', 'Pomegranate', 'Challah', 'Jerusalem gate', 'Olive tree at night', 'Pomegranates on black', 'Peonies', 'Rose', 'Marble and flowers',
    'Black velvet and laurel', 'Gold laurel wreath', 'Wine velvet', 'Blue octagon', 'Green arch', 'Marble and gold', 'Gold leaf', 'Black and gold frame', 'Gold letters', 'Crown', 'Rose frame', 'Green and laurel'];
  // 21.12, אברהם: "בלוגואים להשאיר רק את: 4, ואת 17 רק שהמילים יהיו בצבע לבן. להשאיר את: 26,27,31,37,38,39,40,41,42".
  // סדרה אחת של 11, בסדר של הדף שהוא בחר ממנו. השאר נשארים בקוד בשביל משפחות שכבר בחרו אותם
  var CHOSEN = [{ set: 'lux', n: 15 }, { set: 'photo', n: 4 }, { set: 'wow', id: 'shabbat' }, { set: 'wow', id: 'blossom' }, { set: 'wow', id: 'rainbow' },
    { layout: 'wreath', palette: 'navy' }, { layout: 'monogram', palette: 'wine' }, { layout: 'hand', palette: 'forest' },
    { layout: 'ribbon', palette: 'teal' }, { layout: 'home', palette: 'plum' }, { layout: 'seal', palette: 'ink' }];
  var GALLERIES = [{ id: 'chosen', name: 'The logos' }];
  function readySet(set) {
    if (set === 'wow') return ready().then(function () { return window.FamilyWow.ready(); });
    if (set === 'photo' || set === 'lux') return window.FamilyPhoto.ready();
    if (set === 'chosen') return ready().then(function () { return Promise.all([window.FamilyWow.ready(), window.FamilyPhoto.ready()]); });
    return ready();
  }
  function setOf(spec) { return spec && spec.set ? spec.set : 'classic'; }
  function drawAny(words, spec) {
    if (spec.set === 'wow') return window.FamilyWow.render(split(words).filter(Boolean), spec.id);
    if (spec.set === 'photo' || spec.set === 'lux') return window.FamilyPhoto.render(split(words), spec.n);
    return draw(words, spec);
  }
  function specName(spec) {
    if (!spec) return '';
    if (spec.set === 'wow') { var w = window.FamilyWow.list.filter(function (d) { return d.id === spec.id; })[0]; return w ? w.name : ''; }
    if (spec.set === 'photo' || spec.set === 'lux') return PHOTO_NAMES[spec.n] || '';
    return LAYOUTS[spec.layout] ? LAYOUTS[spec.layout].name : '';
  }
  // כל שם של סדרה ישנה ששמור בדפדפן מקבל את אותה רשימה
  function gallerySpecs() { return CHOSEN.slice(); }
  function item(words, spec) {
    var id = spec.set === 'wow' ? 'wow-' + spec.id : spec.set ? 'photo-' + spec.n : spec.layout + '-' + spec.palette;
    return { id: id, name: specName(spec), spec: spec, canvas: drawAny(words, spec) };
  }

  window.FamilyLogo = {
    galleries: GALLERIES,
    // אחד-עשר הלוגואים שאברהם השאיר
    gallery: function (words) { return readySet('chosen').then(function () { return gallerySpecs().map(function (spec) { return item(words, spec); }); }); },
    words: function (text) { return String(text || '').trim().split(/\s+/).filter(Boolean); },
    // סיבוב 0: זר, מונוגרמה, כתב יד. כל סיבוב הבא מביא שלושה מבנים אחרים ופלטות אחרות
    options: function (words, round) {
      round = round || 0;
      return ready().then(function () {
        return [0, 1, 2].map(function (i) {
          var layout = ORDER[(round * 3 + i) % ORDER.length], palette = PALETTES[(round * 2 + i * 2 + Math.floor(round / 7)) % PALETTES.length].id;
          var spec = { layout: layout, palette: palette };
          return { id: layout + '-' + palette, name: LAYOUTS[layout].name, spec: spec, canvas: draw(words, spec) };
        });
      });
    },
    render: function (words, spec) { return readySet(setOf(spec)).then(function () { return drawAny(words, spec); }); },
    name: specName,
    // לוגו שהמשפחה העלתה: נכנס כמו שהוא לריבוע שקוף, בלי מתיחה ובלי חיתוך
    fromImage: function (file) {
      return new Promise(function (res, rej) {
        var url = URL.createObjectURL(file), img = new Image();
        img.onload = function () {
          var o = make(), k = Math.min(S / img.naturalWidth, S / img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k;
          o[1].drawImage(img, (S - w) / 2, (S - h) / 2, w, h); URL.revokeObjectURL(url); res(o[0]);
        };
        img.onerror = function () { URL.revokeObjectURL(url); rej(new Error('image')); };
        img.src = url;
      });
    },
    toBlob: function toBlob(cnv) {
      return new Promise(function (res) { cnv.toBlob(res, 'image/png'); }).then(function (b) {
        if (!b || b.size < 2800000) return b;
        var c = document.createElement('canvas'); c.width = c.height = Math.round(cnv.width * 0.85);
        c.getContext('2d').drawImage(cnv, 0, 0, c.width, c.height);
        return toBlob(c);
      });
    },
    all: ORDER, palettes: PALETTES.map(function (p) { return p.id; })
  };
})();
