/* עלון משפחתי - מחולל הלוגו. מקבל עד 4 מילים ומצייר שלוש אפשרויות על canvas שקוף (PNG שקוף).
   הכול רץ בדפדפן: בלי שרת, בלי עלות, התוצאה מיידית. window.FamilyLogo.make(words) -> Promise<[{id,name,canvas}]> */
(function () {
  'use strict';
  var SIZE = 900;
  var NAVY = '#142c56', BLUE = '#1f4d8c', GOLD = '#e09a00', GOLD_L = '#ffc533', CORAL = '#e8553f', LEAF = '#18724e';
  var FONTS = ['400 60px "Suez One"', '700 60px "Karantina"', '800 60px "Rubik"'];

  function ready() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all(FONTS.map(function (f) { return document.fonts.load(f, 'אבג').catch(function () {}); }));
  }
  function canvas() {
    var c = document.createElement('canvas'); c.width = SIZE; c.height = SIZE;
    var x = c.getContext('2d'); x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
    return [c, x];
  }
  function font(x, weight, size, family) { x.font = weight + ' ' + size + 'px "' + family + '", "Heebo", Arial, sans-serif'; }
  // הגודל הגדול ביותר שבו הטקסט נכנס לרוחב
  function fit(x, text, weight, family, maxW, maxSize) {
    var s = maxSize;
    for (; s > 20; s -= 2) { font(x, weight, s, family); if (x.measureText(text).width <= maxW) break; }
    return s;
  }
  // מחלק את המילים לשורה עליונה קטנה ולשורה ראשית: "משפחת" + "כהן", "בית משפחת" + "לוי"
  function split(words) {
    if (words.length === 1) return ['', words[0]];
    if (words.length === 2) return [words[0], words[1]];
    if (words.length === 3) return [words[0] + ' ' + words[1], words[2]];
    return [words[0] + ' ' + words[1], words[2] + ' ' + words[3]];
  }
  function heart(x, cx, cy, s, color) {
    x.save(); x.translate(cx, cy); x.scale(s, s); x.fillStyle = color; x.beginPath();
    x.moveTo(0, 0.35); x.bezierCurveTo(-1.2, -0.45, -0.55, -1.15, 0, -0.5); x.bezierCurveTo(0.55, -1.15, 1.2, -0.45, 0, 0.35);
    x.fill(); x.restore();
  }
  function star(x, cx, cy, r, color) {
    x.save(); x.fillStyle = color; x.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
      x[i ? 'lineTo' : 'moveTo'](cx + rr * Math.cos(a), cy + rr * Math.sin(a));
    }
    x.closePath(); x.fill(); x.restore();
  }
  function candle(x, cx, base, h, w) {
    x.fillStyle = '#fff'; x.strokeStyle = NAVY; x.lineWidth = 7; x.lineJoin = 'round';
    x.beginPath(); x.rect(cx - w / 2, base - h, w, h); x.fill(); x.stroke();
    x.fillStyle = GOLD_L; x.strokeStyle = GOLD; x.lineWidth = 5;
    x.beginPath(); x.moveTo(cx, base - h - 78);
    x.bezierCurveTo(cx + 30, base - h - 40, cx + 20, base - h - 12, cx, base - h - 10);
    x.bezierCurveTo(cx - 20, base - h - 12, cx - 30, base - h - 40, cx, base - h - 78);
    x.fill(); x.stroke();
  }
  // טקסט עברי על קשת: האות הראשונה בצד ימין, והקריאה מימין לשמאל
  function arcText(x, text, cx, cy, r, weight, family, maxSpan, maxSize, color) {
    var size = maxSize, widths, total;
    for (; size > 24; size -= 2) {
      font(x, weight, size, family);
      widths = text.split('').map(function (ch) { return x.measureText(ch).width + size * 0.04; });
      total = widths.reduce(function (a, b) { return a + b; }, 0);
      if (total / r <= maxSpan) break;
    }
    var a = -Math.PI / 2 + total / r / 2;
    x.fillStyle = color;
    text.split('').forEach(function (ch, i) {
      var half = widths[i] / 2 / r; a -= half;
      x.save(); x.translate(cx + r * Math.cos(a), cy + r * Math.sin(a)); x.rotate(a + Math.PI / 2);
      x.direction = 'ltr'; x.fillText(ch, 0, 0); x.restore();
      a -= half;
    });
  }

  /* 1. חותם: טבעת כפולה, המילים על הקשת, נרות שבת במרכז */
  function seal(words) {
    var o = canvas(), c = o[0], x = o[1], m = SIZE / 2;
    x.strokeStyle = NAVY; x.lineWidth = 16; x.beginPath(); x.arc(m, m, 420, 0, Math.PI * 2); x.stroke();
    x.strokeStyle = GOLD; x.lineWidth = 6; x.beginPath(); x.arc(m, m, 392, 0, Math.PI * 2); x.stroke();
    x.strokeStyle = GOLD; x.lineWidth = 4; x.beginPath(); x.arc(m, m, 250, Math.PI * 0.12, Math.PI * 0.88); x.stroke();
    arcText(x, words.join(' '), m, m, 318, '400', 'Suez One', Math.PI * 1.02, 118, NAVY);
    candle(x, m - 62, m + 150, 150, 46); candle(x, m + 62, m + 150, 150, 46);
    x.fillStyle = NAVY; x.beginPath(); x.roundRect(m - 150, m + 150, 300, 26, 13); x.fill();
    star(x, m - 300, m + 150, 20, GOLD); star(x, m + 300, m + 150, 20, GOLD);
    heart(x, m, m + 290, 30, CORAL);
    return c;
  }

  /* 2. כתב: שם גדול בכתב תוסס, שורה קטנה מעליו, קו מעוגל ולב */
  function script(words) {
    var o = canvas(), c = o[0], x = o[1], m = SIZE / 2, parts = split(words);
    var big = fit(x, parts[1], '700', 'Karantina', 800, 400);
    var y = parts[0] ? m + 70 : m;
    x.fillStyle = CORAL; font(x, '700', big, 'Karantina'); x.fillText(parts[1], m, y);
    var w = x.measureText(parts[1]).width;
    if (parts[0]) {
      var small = fit(x, parts[0], '700', 'Karantina', 620, Math.max(90, big * 0.42));
      x.fillStyle = NAVY; font(x, '700', small, 'Karantina'); x.fillText(parts[0], m, y - big * 0.52 - small * 0.36);
    }
    var uy = y + big * 0.46, half = Math.min(w / 2 + 30, 400);
    x.strokeStyle = NAVY; x.lineWidth = 12; x.lineCap = 'round'; x.beginPath();
    x.moveTo(m - half, uy); x.quadraticCurveTo(m, uy + 70, m + half, uy); x.stroke();
    x.strokeStyle = GOLD; x.lineWidth = 6; x.beginPath();
    x.moveTo(m - half * 0.7, uy + 44); x.quadraticCurveTo(m, uy + 96, m + half * 0.7, uy + 44); x.stroke();
    heart(x, m + half + 6, uy - 26, 26, GOLD);
    star(x, m - half - 4, uy - 30, 18, GOLD);
    return c;
  }

  /* 3. בית: שלט מעוגל עם גג, השם בלבן על כחול */
  function house(words) {
    var o = canvas(), c = o[0], x = o[1], m = SIZE / 2, parts = split(words);
    x.lineJoin = 'round'; x.lineCap = 'round';
    x.strokeStyle = GOLD; x.lineWidth = 26; x.beginPath(); x.moveTo(110, 395); x.lineTo(m, 120); x.lineTo(SIZE - 110, 395); x.stroke();
    x.fillStyle = GOLD; x.beginPath(); x.rect(640, 180, 60, 120); x.fill();
    heart(x, m, 300, 44, CORAL);
    x.fillStyle = BLUE; x.strokeStyle = NAVY; x.lineWidth = 14;
    x.beginPath(); x.roundRect(70, 400, SIZE - 140, 400, 70); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 5; x.setLineDash([18, 16]);
    x.beginPath(); x.roundRect(98, 428, SIZE - 196, 344, 48); x.stroke(); x.setLineDash([]);
    var maxW = SIZE - 270;
    if (parts[0]) {
      var s1 = fit(x, parts[0], '800', 'Rubik', maxW, 96);
      var s2 = fit(x, parts[1], '800', 'Rubik', maxW, 190);
      x.fillStyle = '#ffe9a8'; font(x, '800', s1, 'Rubik'); x.fillText(parts[0], m, 600 - s2 * 0.5 - 10);
      x.fillStyle = '#fff'; font(x, '800', s2, 'Rubik'); x.fillText(parts[1], m, 600 + s1 * 0.5 + 6);
    } else {
      var s = fit(x, parts[1], '800', 'Rubik', maxW, 220);
      x.fillStyle = '#fff'; font(x, '800', s, 'Rubik'); x.fillText(parts[1], m, 606);
    }
    star(x, 150, 842, 18, LEAF); star(x, SIZE - 150, 842, 18, LEAF);
    return c;
  }

  var STYLES = [
    { id: 'seal', name: 'חותם עם נרות שבת', draw: seal },
    { id: 'script', name: 'כתב גדול ושמח', draw: script },
    { id: 'house', name: 'הבית שלנו', draw: house }
  ];

  window.FamilyLogo = {
    styles: STYLES.map(function (s) { return { id: s.id, name: s.name }; }),
    words: function (text) { return String(text || '').trim().split(/\s+/).filter(Boolean); },
    make: function (words) {
      return ready().then(function () {
        return STYLES.map(function (s) { return { id: s.id, name: s.name, canvas: s.draw(words) }; });
      });
    },
    toBlob: function (cnv) { return new Promise(function (res) { cnv.toBlob(res, 'image/png'); }); }
  };
})();
