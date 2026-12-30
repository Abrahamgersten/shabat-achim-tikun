/* English build of ../../js/logo_wow.js (en_build/build.py). Do not edit: change the Hebrew file or en_build/strings, and rebuild. */
/* עלון משפחתי - לוגואים מאוירים (14.12, אברהם: "יותר אופציות ללוגואים ושיהיו יותר וואו").
   כל לוגו מצויר בקוד על canvas שקוף 1000x1000. FamilyWow.render(words, id) -> canvas ; FamilyWow.list */
(function () {
  'use strict';
  var S = 1000, M = 500, TAU = Math.PI * 2;
  var seed = 1;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function between(a, b) { return a + (b - a) * rnd(); }

  function lin(x, x0, y0, x1, y1, stops) { var g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(function (c, i) { g.addColorStop(i / (stops.length - 1), c); }); return g; }
  function rad(x, cx, cy, r0, r1, stops) { var g = x.createRadialGradient(cx, cy, r0, cx, cy, r1); stops.forEach(function (c, i) { g.addColorStop(i / (stops.length - 1), c); }); return g; }
  function gold(x, y0, y1) { return lin(x, 0, y0, 0, y1, ['#fff3bd', '#f0c659', '#b98218', '#ffe493', '#a86f10']); }
  function disc(x, cx, cy, r, fill) { x.fillStyle = fill; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); }
  function ring(x, cx, cy, r, w, stroke) { x.strokeStyle = stroke; x.lineWidth = w; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.stroke(); }
  function shadow(x, color, blur, dy) { x.shadowColor = color; x.shadowBlur = blur; x.shadowOffsetX = 0; x.shadowOffsetY = dy || 0; }
  function noShadow(x) { x.shadowColor = 'transparent'; x.shadowBlur = 0; x.shadowOffsetY = 0; }
  function font(x, f, size) { x.font = f.w + ' ' + size + 'px "' + f.f + '", "Heebo", Arial, sans-serif'; }
  function fit(x, t, f, maxW, max) { var s = max; for (; s > 30; s -= 2) { font(x, f, s); if (x.measureText(t).width <= maxW) break; } return s; }
  // טקסט עם קו היקף דק וצל רך
  function text(x, t, f, cx, cy, maxW, max, fill, o) {
    o = o || {}; var s = fit(x, t, f, maxW, max); x.direction = 'ltr';
    if (o.shadow) shadow(x, o.shadow, o.blur || 18, o.dy == null ? 7 : o.dy);
    if (o.line) { x.strokeStyle = o.line; x.lineWidth = o.lw || s * 0.09; x.strokeText(t, cx, cy); noShadow(x); }
    x.fillStyle = typeof fill === 'function' ? fill(cy - s * 0.55, cy + s * 0.5) : fill; x.fillText(t, cx, cy); noShadow(x);
    return s;
  }
  function goldFill(x) { return function (a, b) { return gold(x, a, b); }; }
  function star(x, cx, cy, r, color) {
    x.fillStyle = color; x.beginPath(); x.moveTo(cx, cy - r);
    x.quadraticCurveTo(cx, cy, cx + r, cy); x.quadraticCurveTo(cx, cy, cx, cy + r); x.quadraticCurveTo(cx, cy, cx - r, cy); x.quadraticCurveTo(cx, cy, cx, cy - r); x.fill();
  }
  function leaf(x, px, py, len, ang, c1, c2) {
    x.save(); x.translate(px, py); x.rotate(ang); x.fillStyle = lin(x, 0, 0, len, 0, [c1, c2]); x.beginPath();
    x.moveTo(0, 0); x.bezierCurveTo(len * 0.3, -len * 0.34, len * 0.75, -len * 0.26, len, 0); x.bezierCurveTo(len * 0.75, len * 0.26, len * 0.3, len * 0.34, 0, 0); x.fill();
    x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 2; x.beginPath(); x.moveTo(len * 0.1, 0); x.lineTo(len * 0.82, 0); x.stroke(); x.restore();
  }
  function flower(x, cx, cy, r, c1, c2, n) {
    for (var layer = 0; layer < 2; layer++) {
      var rr = r * (layer ? 0.66 : 1);
      for (var i = 0; i < n; i++) {
        x.save(); x.translate(cx, cy); x.rotate(i * TAU / n + layer * Math.PI / n);
        x.fillStyle = lin(x, 0, 0, rr, 0, layer ? [c2, '#fff'] : [c1, c2]); shadow(x, 'rgba(70,20,40,.25)', 9, 3);
        x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(rr * 0.35, -rr * 0.62, rr * 1.12, -rr * 0.44, rr, 0); x.bezierCurveTo(rr * 1.12, rr * 0.44, rr * 0.35, rr * 0.62, 0, 0); x.fill(); x.restore();
      }
    }
    noShadow(x); disc(x, cx, cy, r * 0.24, rad(x, cx - r * 0.06, cy - r * 0.06, 0, r * 0.26, ['#fff6b0', '#e9a414']));
    for (var k = 0; k < 9; k++) { var a = k * TAU / 9; disc(x, cx + Math.cos(a) * r * 0.2, cy + Math.sin(a) * r * 0.2, r * 0.035, '#8a5200'); }
  }
  // סרט עם שם, בתחתית הסמל
  function ribbon(x, t, f, y, c1, c2, color) {
    shadow(x, 'rgba(0,0,0,.28)', 22, 10);
    [-1, 1].forEach(function (s) {
      x.fillStyle = c2; x.beginPath(); x.moveTo(M + s * 340, y - 40); x.lineTo(M + s * 478, y - 26); x.lineTo(M + s * 434, y + 44); x.lineTo(M + s * 478, y + 116); x.lineTo(M + s * 340, y + 102); x.closePath(); x.fill();
    });
    x.fillStyle = lin(x, 0, y - 90, 0, y + 90, [c1, c2]); x.beginPath();
    x.moveTo(M - 410, y - 66); x.quadraticCurveTo(M, y - 106, M + 410, y - 66); x.lineTo(M + 410, y + 78); x.quadraticCurveTo(M, y + 38, M - 410, y + 78); x.closePath(); x.fill(); noShadow(x);
    x.strokeStyle = gold(x, y - 90, y + 70); x.lineWidth = 7;
    x.beginPath(); x.moveTo(M - 394, y - 50); x.quadraticCurveTo(M, y - 90, M + 394, y - 50); x.stroke();
    x.beginPath(); x.moveTo(M - 394, y + 60); x.quadraticCurveTo(M, y + 20, M + 394, y + 60); x.stroke();
    text(x, t, f, M, y - 12, 730, 124, color || '#fff', { shadow: 'rgba(0,0,0,.4)', blur: 8, dy: 4 });
  }
  function candle(x, cx, base, h) {
    var top = base - h;
    disc(x, cx, top - 74, 130, rad(x, cx, top - 74, 4, 130, ['rgba(255,214,110,.75)', 'rgba(255,180,60,0)']));
    x.fillStyle = lin(x, cx - 30, 0, cx + 30, 0, ['#d9cfb8', '#fffdf4', '#c9bd9f']); x.beginPath(); x.roundRect(cx - 27, top, 54, h, 8); x.fill();
    x.fillStyle = gold(x, base - 10, base + 46); x.beginPath(); x.moveTo(cx - 46, base); x.lineTo(cx + 46, base); x.lineTo(cx + 20, base + 22); x.lineTo(cx + 58, base + 46); x.lineTo(cx - 58, base + 46); x.lineTo(cx - 20, base + 22); x.closePath(); x.fill();
    x.strokeStyle = '#4a3520'; x.lineWidth = 6; x.beginPath(); x.moveTo(cx, top); x.lineTo(cx, top - 24); x.stroke();
    x.fillStyle = lin(x, 0, top - 130, 0, top - 20, ['#ff7a18', '#ffc534', '#fff7c9']);
    x.beginPath(); x.moveTo(cx, top - 136); x.bezierCurveTo(cx + 46, top - 72, cx + 32, top - 18, cx, top - 18); x.bezierCurveTo(cx - 32, top - 18, cx - 46, top - 72, cx, top - 136); x.fill();
  }

  var SUEZ = { f: 'Suez One', w: 400 }, BELL = { f: 'Bellefair', w: 400 }, NOTO = { f: 'Noto Serif Hebrew', w: 900 }, FRED = { f: 'Fredoka', w: 700 },
    HAND = { f: 'Gveret Levin', w: 400 }, KAR = { f: 'Karantina', w: 700 }, PLAY = { f: 'Playpen Sans Hebrew', w: 800 }, BONA = { f: 'Bona Nova', w: 700 };

  function parts(w) { return w.length > 1 ? [w[0], w.slice(1).join(' ')] : ['', w[0]]; }

  var D = [
    { id: 'jerusalem', name: 'Sunset in Jerusalem', draw: function (x, w) {
      x.save(); x.beginPath(); x.arc(M, 450, 420, 0, TAU); x.clip();
      x.fillStyle = lin(x, 0, 30, 0, 870, ['#2c2a6b', '#8a3f8f', '#ee6f57', '#ffc15e', '#ffe9ad']); x.fillRect(0, 0, S, S);
      disc(x, M, 560, 250, rad(x, M, 560, 30, 250, ['rgba(255,250,220,1)', 'rgba(255,214,120,.7)', 'rgba(255,190,90,0)']));
      for (var i = 0; i < 26; i++) star(x, between(120, 880), between(50, 260), between(4, 13), 'rgba(255,255,255,.85)');
      x.fillStyle = lin(x, 0, 420, 0, 870, ['#8a4a52', '#3a1f3d']);
      var h = [650, 610, 640, 580, 600, 560, 620, 590, 640, 570, 630, 600, 660];
      h.forEach(function (y, i) { var px = 60 + i * 68; x.fillRect(px, y, 72, 400); for (var k = 0; k < 4; k++) x.fillRect(px + k * 19, y - 12, 10, 14); });
      x.fillRect(318, 500, 70, 200); x.beginPath(); x.arc(353, 502, 35, Math.PI, TAU); x.fill();
      x.fillStyle = gold(x, 440, 580); x.beginPath(); x.moveTo(520, 570); x.bezierCurveTo(515, 440, 685, 440, 680, 570); x.closePath(); x.fill(); x.fillRect(594, 440, 12, 36); disc(x, 600, 438, 11, '#ffd25e');
      x.fillStyle = '#6b3350'; x.fillRect(510, 568, 180, 100);
      x.fillStyle = '#ffd97a'; for (var j = 0; j < 46; j++) x.fillRect(between(80, 900), between(665, 790), 9, 15);
      x.restore();
      ring(x, M, 450, 420, 22, gold(x, 30, 870)); ring(x, M, 450, 442, 5, '#b98218');
      var p = parts(w); if (p[0]) text(x, p[0], BELL, M, 205, 520, 140, '#fff', { shadow: 'rgba(30,10,60,.6)' });
      ribbon(x, p[1], SUEZ, 820, '#7a2650', '#451237');
    } },
    { id: 'shabbat', name: 'Shabbat night', draw: function (x, w) {
      disc(x, M, M, 470, rad(x, M, 300, 20, 640, ['#3a4f9a', '#17235a', '#070c28']));
      ring(x, M, M, 470, 18, gold(x, 30, 970)); ring(x, M, M, 440, 4, '#d9a93c');
      for (var i = 0; i < 80; i++) { var a = rnd() * TAU, r = Math.sqrt(rnd()) * 415; disc(x, M + r * Math.cos(a), M + r * Math.sin(a), between(1.5, 3.5), 'rgba(255,255,255,.75)'); }
      [[190, 300, 26], [800, 250, 34], [830, 520, 18], [170, 540, 20], [500, 100, 22]].forEach(function (s) { star(x, s[0], s[1], s[2], '#ffe7a0'); });
      candle(x, 395, 500, 210); candle(x, 605, 500, 210);
      var p = parts(w); if (p[0]) text(x, p[0], BELL, M, 618, 500, 100, '#ffe9b0');
      text(x, p[1], NOTO, M, p[0] ? 748 : 700, 720, 210, goldFill(x), { shadow: 'rgba(0,0,0,.65)' });
      x.strokeStyle = gold(x, 850, 880); x.lineWidth = 6; x.beginPath(); x.moveTo(300, 866); x.quadraticCurveTo(M, 900, 700, 866); x.stroke();
    } },
    { id: 'blossom', name: 'Flower bouquet', draw: function (x, w) {
      disc(x, M, M, 390, rad(x, M, M, 100, 390, ['#fffdf9', '#fff1ea']));
      ring(x, M, M, 390, 6, gold(x, 110, 890));
      var i, a;
      for (i = 0; i < 118; i++) {
        a = i / 118 * TAU; if (Math.abs(a - Math.PI * 1.5) < 0.42) continue;
        var r = 390 + between(-26, 26);
        leaf(x, M + r * Math.cos(a), M + r * Math.sin(a), between(62, 108), a + Math.PI / 2 + between(-1, 1), rnd() < 0.5 ? '#2f7d5b' : '#5c8f45', rnd() < 0.5 ? '#9fd09a' : '#c6dc8a');
      }
      [[0.02, 78, '#d93d6e', '#ffa6bf'], [0.13, 52, '#f08a2c', '#ffd08a'], [0.24, 88, '#b02f5c', '#f78bab'], [0.37, 58, '#7a55c7', '#c8b0f5'], [0.47, 72, '#ee6a50', '#ffc0a8'], [0.57, 56, '#d93d6e', '#ffa6bf'], [0.66, 66, '#f0a02c', '#ffe19a'], [0.85, 50, '#7a55c7', '#c8b0f5'], [0.93, 60, '#ee6a50', '#ffc0a8']]
        .forEach(function (f) { var an = f[0] * TAU; flower(x, M + 390 * Math.cos(an), M + 390 * Math.sin(an), f[1], f[2], f[3], 7); });
      var p = parts(w); if (p[0]) text(x, p[0], BELL, M, 372, 420, 112, '#8b5a2b');
      text(x, p[1], HAND, M, 530, 560, 250, function (a, b) { return lin(x, 0, a, 0, b, ['#c8386a', '#7c1746']); }, { line: '#fff', lw: 14 });
      star(x, M, 690, 30, '#d9a93c'); star(x, M - 80, 682, 16, '#d9a93c'); star(x, M + 80, 682, 16, '#d9a93c');
    } },
    { id: 'tree', name: 'Family tree', draw: function (x, w) {
      disc(x, M, 420, 400, rad(x, M, 380, 40, 400, ['rgba(255,236,160,.95)', 'rgba(255,236,160,0)']));
      x.strokeStyle = lin(x, 420, 0, 580, 0, ['#5a3414', '#a86b32', '#5a3414']); x.lineCap = 'round';
      function br(px, py, ang, len, wd) { if (wd < 6) return; var nx = px + Math.cos(ang) * len, ny = py + Math.sin(ang) * len; x.lineWidth = wd; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(ang - 0.2) * len * 0.5, py + Math.sin(ang - 0.2) * len * 0.5, nx, ny); x.stroke(); br(nx, ny, ang - between(0.4, 0.75), len * 0.76, wd * 0.62); br(nx, ny, ang + between(0.4, 0.75), len * 0.76, wd * 0.62); }
      x.lineWidth = 64; x.beginPath(); x.moveTo(M, 700); x.lineTo(M, 520); x.stroke();
      br(M, 540, -Math.PI / 2 - 0.62, 140, 34); br(M, 540, -Math.PI / 2 + 0.62, 140, 34); br(M, 530, -Math.PI / 2, 130, 30);
      var cols = [['#14603f', '#55b36b'], ['#2c8a4b', '#a8da5a'], ['#0f6e6e', '#5ccaa8'], ['#6fa32c', '#e6e066'], ['#c58a14', '#ffd858']];
      for (var i = 0; i < 620; i++) { var a = rnd() * TAU, r = Math.sqrt(rnd()), c = cols[(rnd() * cols.length) | 0]; leaf(x, M + 385 * r * Math.cos(a), 345 + 285 * r * Math.sin(a), between(34, 60), rnd() * TAU, c[0], c[1]); }
      for (var k = 0; k < 17; k++) { var b = rnd() * TAU, q = Math.sqrt(rnd()) * 0.9, px = M + 370 * q * Math.cos(b), py = 345 + 260 * q * Math.sin(b); shadow(x, 'rgba(0,0,0,.35)', 8, 4); disc(x, px, py, 22, rad(x, px - 8, py - 8, 2, 26, ['#ff9a8a', '#d1203a', '#7c0d22'])); noShadow(x); x.fillStyle = '#7c0d22'; x.fillRect(px - 7, py - 31, 14, 11); }
      ribbon(x, w.join(' '), SUEZ, 790, '#2c7a54', '#124230');
    } },
    { id: 'crown', name: 'Royal crown', draw: function (x, w) {
      function shield() { x.beginPath(); x.moveTo(150, 290); x.quadraticCurveTo(M, 210, 850, 290); x.bezierCurveTo(860, 640, 700, 830, M, 960); x.bezierCurveTo(300, 830, 140, 640, 150, 290); x.closePath(); }
      shadow(x, 'rgba(60,0,30,.45)', 30, 14); shield(); x.fillStyle = rad(x, M, 440, 30, 620, ['#a1234d', '#63102f', '#33071a']); x.fill(); noShadow(x);
      x.save(); shield(); x.clip(); x.fillStyle = 'rgba(255,215,130,.09)'; for (var i = 0; i < 24; i += 2) { x.beginPath(); x.moveTo(M, 560); x.arc(M, 560, 800, i * TAU / 24, (i + 1) * TAU / 24); x.fill(); } x.restore();
      shield(); x.strokeStyle = gold(x, 230, 960); x.lineWidth = 26; x.stroke();
      shadow(x, 'rgba(0,0,0,.4)', 16, 8); x.fillStyle = gold(x, 50, 320);
      x.beginPath(); x.moveTo(300, 300); x.lineTo(262, 108); x.lineTo(390, 196); x.lineTo(M, 52); x.lineTo(610, 196); x.lineTo(738, 108); x.lineTo(700, 300); x.quadraticCurveTo(M, 258, 300, 300); x.fill(); noShadow(x);
      [[262, 100, 26], [M, 46, 32], [738, 100, 26]].forEach(function (g) { disc(x, g[0], g[1], g[2], rad(x, g[0] - 8, g[1] - 8, 2, g[2], ['#fff6c8', '#e8b33a', '#8d5c0a'])); });
      [[390, 252, '#2f6fd1'], [M, 236, '#d5203f'], [610, 252, '#1f9e6a']].forEach(function (g) { disc(x, g[0], g[1], 24, rad(x, g[0] - 8, g[1] - 8, 1, 26, ['#fff', g[2], '#1a1030'])); ring(x, g[0], g[1], 27, 5, '#8d5c0a'); });
      var p = parts(w); if (p[0]) text(x, p[0], BELL, M, 434, 470, 120, '#ffeab4');
      text(x, p[1], NOTO, M, p[0] ? 590 : 540, 550, 210, goldFill(x), { shadow: 'rgba(0,0,0,.6)' });
      star(x, M, 760, 42, gold(x, 720, 800)); star(x, M - 110, 738, 22, '#e8bd55'); star(x, M + 110, 738, 22, '#e8bd55');
    } },
    { id: 'stained', name: 'Stained-glass window', draw: function (x, w) {
      function arch() { x.beginPath(); x.moveTo(120, 960); x.lineTo(120, 420); x.bezierCurveTo(120, 170, 330, 40, M, 30); x.bezierCurveTo(670, 40, 880, 170, 880, 420); x.lineTo(880, 960); x.closePath(); }
      x.save(); arch(); x.clip();
      var cols = ['#e63e54', '#f5941f', '#ffd23f', '#35b56a', '#1ea7c4', '#3565c9', '#7b4bc4', '#d6479a'];
      for (var i = 0; i < 24; i++) { var a0 = i * TAU / 24, a1 = (i + 1) * TAU / 24; [[0, 250], [250, 430], [430, 900]].forEach(function (b, k) { x.beginPath(); x.arc(M, 400, b[1], a0, a1); x.arc(M, 400, b[0], a1, a0, true); x.closePath(); x.fillStyle = cols[(i + k * 3) % 8]; x.fill(); x.fillStyle = 'rgba(255,255,255,' + between(0, 0.28).toFixed(2) + ')'; x.fill(); x.strokeStyle = '#2b2436'; x.lineWidth = 9; x.stroke(); }); }
      disc(x, M, 400, 520, rad(x, M, 330, 0, 520, ['rgba(255,255,230,.65)', 'rgba(255,255,230,0)']));
      x.restore();
      disc(x, M, 390, 205, rad(x, M, 390, 30, 205, ['#fffbe6', '#ffe9a6'])); ring(x, M, 390, 205, 16, '#2b2436');
      candle(x, 440, 470, 100); candle(x, 560, 470, 100);
      arch(); x.strokeStyle = '#2b2436'; x.lineWidth = 34; x.stroke(); arch(); x.strokeStyle = gold(x, 30, 960); x.lineWidth = 12; x.stroke();
      shadow(x, 'rgba(0,0,0,.4)', 22, 8); x.fillStyle = '#fffdf6'; x.beginPath(); x.roundRect(150, 660, 700, 250, 40); x.fill(); noShadow(x);
      x.strokeStyle = '#2b2436'; x.lineWidth = 10; x.stroke();
      var p = parts(w); if (p[0]) text(x, p[0], BELL, M, 718, 500, 82, '#7a5a22');
      text(x, p[1], SUEZ, M, p[0] ? 830 : 785, 630, 160, '#2b2f6b');
    } },
    { id: 'rainbow', name: 'Rainbow and clouds', draw: function (x, w) {
      ['#ef4b5f', '#ff8b2c', '#ffc928', '#52bf5b', '#25a9e0', '#7c5fd3'].forEach(function (c, i) { x.strokeStyle = c; x.lineWidth = 52; x.beginPath(); x.arc(M, 590, 430 - i * 50, Math.PI, TAU); x.stroke(); });
      disc(x, M, 505, 92, rad(x, M - 25, 480, 5, 100, ['#fff6ad', '#ffbb1f']));
      x.strokeStyle = '#7a4a00'; x.lineWidth = 9; x.lineCap = 'round'; [-32, 32].forEach(function (d) { x.beginPath(); x.arc(M + d, 492, 13, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); }); x.beginPath(); x.arc(M, 512, 42, 0.2, Math.PI - 0.2); x.stroke();
      function cloud(cx, cy) { shadow(x, 'rgba(40,90,150,.3)', 18, 8); x.fillStyle = lin(x, 0, cy - 90, 0, cy + 60, ['#ffffff', '#d8ecff']); x.beginPath(); [[-90, 10, 62], [-20, -38, 86], [70, -8, 70], [120, 24, 46], [10, 22, 74]].forEach(function (q) { x.moveTo(cx + q[0] + q[2], cy + q[1]); x.arc(cx + q[0], cy + q[1], q[2], 0, TAU); }); x.fill(); noShadow(x); }
      cloud(160, 590); cloud(815, 590);
      var p = parts(w); if (p[0]) text(x, p[0], FRED, M, 690, 420, 108, '#2b5fa8', { line: '#fff', lw: 18 });
      var name = p[1], size = fit(x, name, FRED, 860, 250), cs = ['#ef4b5f', '#ff8b2c', '#eeaf00', '#38a845', '#1b90c6', '#7c5fd3', '#d6479a'];
      var chars = name.split(''), ws = chars.map(function (c) { return x.measureText(c).width + 6; }), tot = ws.reduce(function (a, b) { return a + b; }, 0), px = M - tot / 2;
      chars.forEach(function (c, i) { var cx = px + ws[i] / 2; px += ws[i]; x.save(); x.translate(cx, (p[0] ? 850 : 800) + (i % 2 ? 10 : -10)); x.rotate(i % 2 ? 0.06 : -0.06); shadow(x, 'rgba(0,0,0,.25)', 10, 8); x.strokeStyle = '#fff'; x.lineWidth = 26; font(x, FRED, size); x.strokeText(c, 0, 0); noShadow(x); x.fillStyle = cs[i % cs.length]; x.fillText(c, 0, 0); x.restore(); });
    } },
    { id: 'house', name: 'The glowing home', draw: function (x, w) {
      x.save(); x.beginPath(); x.arc(M, 430, 405, 0, TAU); x.clip();
      x.fillStyle = lin(x, 0, 20, 0, 840, ['#101a4a', '#33509c', '#8fb0e6']); x.fillRect(0, 0, S, S);
      for (var i = 0; i < 40; i++) star(x, between(100, 900), between(40, 420), between(4, 12), 'rgba(255,248,210,.9)');
      disc(x, 735, 200, 66, '#fff2bd'); disc(x, 762, 182, 56, '#2a418a');
      x.fillStyle = lin(x, 0, 620, 0, 840, ['#4f9b58', '#1f5434']); x.beginPath(); x.moveTo(0, 700); x.quadraticCurveTo(300, 590, M, 660); x.quadraticCurveTo(760, 740, S, 630); x.lineTo(S, S); x.lineTo(0, S); x.fill();
      x.fillStyle = '#5a3414'; x.fillRect(206, 520, 28, 150);
      [[220, 500, 72], [180, 545, 52], [265, 545, 56]].forEach(function (t) { disc(x, t[0], t[1], t[2], rad(x, t[0] - 20, t[1] - 25, 5, t[2], ['#8fd06a', '#24663a'])); });
      x.fillStyle = lin(x, 0, 430, 0, 690, ['#fff1d6', '#e8c795']); x.fillRect(340, 440, 350, 240);
      x.fillStyle = '#8c2f2c'; x.fillRect(610, 300, 54, 120);
      shadow(x, 'rgba(0,0,0,.35)', 14, 8); x.fillStyle = lin(x, 0, 260, 0, 460, ['#e2584a', '#a22c2c']); x.beginPath(); x.moveTo(300, 455); x.lineTo(515, 260); x.lineTo(730, 455); x.closePath(); x.fill(); noShadow(x);
      function win(wx, wy, ww, hh) { disc(x, wx + ww / 2, wy + hh / 2, 110, rad(x, wx + ww / 2, wy + hh / 2, 10, 110, ['rgba(255,220,110,.7)', 'rgba(255,220,110,0)'])); x.fillStyle = lin(x, 0, wy, 0, wy + hh, ['#fff4b0', '#ffc23d']); x.beginPath(); x.roundRect(wx, wy, ww, hh, [ww / 2, ww / 2, 6, 6]); x.fill(); x.strokeStyle = '#7a4a22'; x.lineWidth = 8; x.stroke(); x.beginPath(); x.moveTo(wx + ww / 2, wy); x.lineTo(wx + ww / 2, wy + hh); x.stroke(); }
      win(375, 485, 80, 105); win(575, 485, 80, 105);
      x.fillStyle = '#8a5326'; x.beginPath(); x.roundRect(478, 565, 74, 115, [37, 37, 0, 0]); x.fill(); disc(x, 535, 628, 7, '#ffd25e');
      x.restore();
      ring(x, M, 430, 405, 20, gold(x, 20, 840));
      ribbon(x, w.join(' '), SUEZ, 800, '#c0453a', '#7c2020');
    } },
    { id: 'challah', name: 'Shabbat table', draw: function (x, w) {
      disc(x, M, 420, 400, rad(x, M, 360, 30, 400, ['#fffbee', '#ffe7b0', '#f6c972'])); ring(x, M, 420, 400, 18, gold(x, 20, 820)); ring(x, M, 420, 372, 4, '#b98218');
      candle(x, 250, 420, 170); candle(x, 355, 420, 170);
      shadow(x, 'rgba(90,50,0,.4)', 18, 10); x.fillStyle = lin(x, 600, 0, 760, 0, ['#8d939e', '#ffffff', '#aab0bb', '#eef1f5', '#767c87']);
      x.beginPath(); x.moveTo(610, 230); x.lineTo(760, 230); x.bezierCurveTo(760, 340, 725, 375, 697, 380); x.lineTo(697, 450); x.quadraticCurveTo(745, 462, 750, 488); x.lineTo(620, 488); x.quadraticCurveTo(625, 462, 673, 450); x.lineTo(673, 380); x.bezierCurveTo(645, 375, 610, 340, 610, 230); x.fill(); noShadow(x);
      x.fillStyle = '#7b1030'; x.beginPath(); x.ellipse(685, 232, 75, 15, 0, 0, TAU); x.fill(); star(x, 685, 302, 30, '#b98218');
      shadow(x, 'rgba(90,40,0,.45)', 22, 14); x.fillStyle = '#b5701f'; x.beginPath(); x.ellipse(M, 565, 310, 88, 0, 0, TAU); x.fill(); noShadow(x);
      for (var i = 0; i < 9; i++) { var t = (i - 4) / 4, cx = M + t * 255, h = 100 - Math.abs(t) * 45; [-1, 1].forEach(function (s) { x.save(); x.translate(cx, 555 + s * h * 0.24); x.rotate(s * 0.62); x.fillStyle = rad(x, -12, -18, 4, 85, ['#ffd985', '#dc9632', '#9a5612']); x.beginPath(); x.ellipse(0, 0, 66 - Math.abs(t) * 18, h * 0.38, 0, 0, TAU); x.fill(); x.strokeStyle = 'rgba(110,55,5,.55)'; x.lineWidth = 4; x.stroke(); x.restore(); }); }
      for (var k = 0; k < 90; k++) { x.fillStyle = '#fff3d2'; x.beginPath(); x.ellipse(between(260, 740), between(525, 600), 6, 3, rnd() * 3, 0, TAU); x.fill(); }
      ribbon(x, w.join(' '), SUEZ, 800, '#2d4a8a', '#152a57');
    } },
    { id: 'book', name: 'Book of light', draw: function (x, w) {
      disc(x, M, 500, 480, rad(x, M, 500, 20, 480, ['rgba(255,226,130,1)', 'rgba(255,200,80,.35)', 'rgba(255,200,80,0)']));
      x.fillStyle = 'rgba(245,185,50,.45)'; for (var i = 0; i < 15; i++) { var a = Math.PI + (i + 0.2) * Math.PI / 15; x.beginPath(); x.moveTo(M, 520); x.arc(M, 520, 470, a, a + 0.1); x.closePath(); x.fill(); }
      shadow(x, 'rgba(0,0,0,.35)', 24, 14); x.fillStyle = lin(x, 0, 400, 0, 640, ['#1d5c8f', '#0c2f52']);
      x.beginPath(); x.moveTo(M, 470); x.quadraticCurveTo(300, 370, 90, 420); x.lineTo(90, 620); x.quadraticCurveTo(300, 580, M, 665); x.quadraticCurveTo(700, 580, 910, 620); x.lineTo(910, 420); x.quadraticCurveTo(700, 370, M, 470); x.fill(); noShadow(x);
      [-1, 1].forEach(function (s) { x.fillStyle = lin(x, M, 0, M + s * 390, 0, ['#d9c9a0', '#fffef8', '#fff6dc']); x.beginPath(); x.moveTo(M, 450); x.quadraticCurveTo(M + s * 190, 345, M + s * 388, 392); x.lineTo(M + s * 388, 586); x.quadraticCurveTo(M + s * 190, 540, M, 635); x.closePath(); x.fill(); x.strokeStyle = 'rgba(120,95,50,.45)'; x.lineWidth = 7; for (var k = 0; k < 4; k++) { x.beginPath(); x.moveTo(M + s * 50, 462 + k * 36); x.quadraticCurveTo(M + s * 190, 392 + k * 36, M + s * 340, 420 + k * 36); x.stroke(); } });
      for (var j = 0; j < 34; j++) star(x, between(200, 800), between(80, 390), between(8, 30), rnd() < 0.5 ? '#e8a317' : '#ffcf4a');
      var p = parts(w); if (p[0]) text(x, p[0], BELL, M, 200, 480, 118, '#173d68', { line: '#fff', lw: 16 });
      ribbon(x, p[1], NOTO, 790, '#1d5c8f', '#0c2f52');
    } },
    { id: 'emerald', name: 'Emerald and gold', draw: function (x, w) {
      function oct(r) { x.beginPath(); for (var i = 0; i < 8; i++) { var a = i * TAU / 8 + TAU / 16; x[i ? 'lineTo' : 'moveTo'](M + r * Math.cos(a), M + r * Math.sin(a)); } x.closePath(); }
      shadow(x, 'rgba(0,40,30,.45)', 30, 14); oct(490); x.fillStyle = rad(x, M, 380, 30, 560, ['#168a6b', '#0a5442', '#042b22']); x.fill(); noShadow(x);
      x.save(); oct(490); x.clip(); x.strokeStyle = 'rgba(240,198,89,.22)'; x.lineWidth = 4; for (var i = 0; i < 60; i++) { var a = i * TAU / 60; x.beginPath(); x.moveTo(M, M); x.lineTo(M + 600 * Math.cos(a), M + 600 * Math.sin(a)); x.stroke(); } disc(x, M, M, 345, '#06382c'); x.restore();
      oct(476); x.strokeStyle = gold(x, 40, 960); x.lineWidth = 18; x.stroke(); oct(436); x.lineWidth = 5; x.stroke();
      ring(x, M, M, 345, 10, gold(x, 150, 850)); ring(x, M, M, 320, 3, '#d9a93c');
      var p = parts(w);
      text(x, p[1].charAt(0), BONA, M, 395, 400, 370, goldFill(x), { shadow: 'rgba(0,0,0,.55)', blur: 24, dy: 12 });
      text(x, p[1], SUEZ, M, 705, 540, 138, '#fff5d6', { shadow: 'rgba(0,0,0,.5)' });
      if (p[0]) text(x, p[0], BELL, M, 598, 380, 100, '#f0c659');
      star(x, M, 215, 30, '#f0c659');
    } },
    { id: 'pomegranate', name: 'Pomegranate', draw: function (x, w) {
      shadow(x, 'rgba(90,0,20,.4)', 30, 16); disc(x, M, 510, 365, rad(x, 380, 380, 20, 480, ['#ff7a68', '#d3213c', '#8d0d29', '#5c0519'])); noShadow(x);
      x.fillStyle = lin(x, 0, 50, 0, 200, ['#c92a3c', '#8d0d29']); x.beginPath(); x.moveTo(420, 175); x.lineTo(385, 55); x.lineTo(455, 108); x.lineTo(M, 35); x.lineTo(545, 108); x.lineTo(615, 55); x.lineTo(580, 175); x.closePath(); x.fill();
      x.fillStyle = 'rgba(255,255,255,.28)'; x.beginPath(); x.ellipse(315, 330, 52, 110, 0.75, 0, TAU); x.fill();
      ring(x, M, 510, 318, 6, gold(x, 190, 830));
      leaf(x, 540, 120, 250, -0.25, '#1f7a46', '#8fd070'); leaf(x, 460, 120, 200, Math.PI + 0.3, '#1f7a46', '#8fd070');
      var p = parts(w); if (p[0]) text(x, p[0], BELL, M, 390, 420, 112, '#ffe9c0');
      text(x, p[1], NOTO, M, p[0] ? 545 : 500, 560, 210, goldFill(x), { shadow: 'rgba(50,0,10,.75)' });
      for (var i = 0; i < 26; i++) { var px = M + (i % 13 - 6) * 31 + (i > 12 ? 15 : 0), py = 690 + (i > 12 ? 40 : 0) + Math.pow((i % 13 - 6) / 6, 2) * -28; disc(x, px, py, 15, rad(x, px - 5, py - 5, 1, 17, ['#ffd0c8', '#f0455a', '#8d0d29'])); }
    } }
  ];

  var FONTS = [SUEZ, BELL, NOTO, FRED, HAND, KAR, PLAY, BONA];
  window.FamilyWow = {
    list: D.map(function (d) { return { id: d.id, name: d.name }; }),
    ready: function () { return Promise.all(FONTS.map(function (f) { return document.fonts.load(f.w + ' 60px "' + f.f + '"', 'AaBbCcDdEeFfGgHhIiJjKkLlMmNnOoPpQqRrSsTtUuVvWwXxYyZz'); })); },
    render: function (words, id) {
      var i = 0; D.forEach(function (d, k) { if (d.id === id) i = k; });
      var c = document.createElement('canvas'); c.width = c.height = S;
      var x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; seed = 7919 + i * 101;
      D[i].draw(x, words); return c;
    }
  };
})();
