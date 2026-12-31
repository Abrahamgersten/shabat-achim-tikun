/* School build of the family site's js/fun.js (school_build/build.py). Do not edit: change the family file or school_build/strings, and rebuild. */
/* עלון משפחתי - חגיגות קטנות באזור האישי (אברהם 20.12): קונפטי, כוכבים ומחיאות כפיים.
   צלילים רק באירועים: סיום מילוי (short) ושליחה מוצלחת (cheer). אפשר להשתיק, והבחירה נשמרת במכשיר.
   כשהמכשיר מבקש פחות תנועה: בלי קונפטי ובלי כוכבים, רק ההודעה. */
(function () {
  'use strict';
  var KEY = 'sch-leaflet:sound';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SOUNDS = { short: '../mishpacha/assets/sound/applause-short.mp3', cheer: '../mishpacha/assets/sound/applause-cheer.mp3' }, cache = {};
  var listeners = [];

  function soundOn() { try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; } }
  function setSound(on) {
    try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) {}
    if (!on) Object.keys(cache).forEach(function (k) { cache[k].pause(); });
    listeners.forEach(function (f) { f(on); });
  }
  function play(name) {
    if (!soundOn() || !SOUNDS[name]) return;
    var a = cache[name] || (cache[name] = new Audio(SOUNDS[name]));
    a.volume = 0.55; a.currentTime = 0;
    var p = a.play(); if (p && p.catch) p.catch(function () {});
  }

  // קונפטי: קנבס אחד מעל הדף, בלי ספרייה. כ-1.6 שניות, ואז נעלם.
  var COLORS = ['#ffb400', '#ff6f59', '#3fa9f5', '#18724e', '#142c56', '#ffd76a'];
  function confetti(big) {
    if (reduce) return;
    var c = document.createElement('canvas'), dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.className = 'fun-confetti'; c.setAttribute('aria-hidden', 'true');
    c.width = innerWidth * dpr; c.height = innerHeight * dpr; document.body.appendChild(c);
    var g = c.getContext('2d'), n = big ? 150 : 70, parts = [], t0 = performance.now(), life = big ? 2200 : 1500;
    for (var i = 0; i < n; i++) {
      var fromLeft = i % 2 === 0;
      parts.push({
        x: (fromLeft ? 0.15 : 0.85) * c.width, y: c.height * 0.55,
        vx: (fromLeft ? 1 : -1) * (2 + Math.random() * 7) * dpr, vy: -(7 + Math.random() * 9) * dpr,
        w: (6 + Math.random() * 6) * dpr, h: (8 + Math.random() * 8) * dpr, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
        color: COLORS[i % COLORS.length]
      });
    }
    (function frame(now) {
      var k = (now - t0) / life;
      g.clearRect(0, 0, c.width, c.height);
      parts.forEach(function (p) {
        p.vy += 0.32 * dpr; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        g.save(); g.globalAlpha = Math.max(0, 1 - k * k); g.translate(p.x, p.y); g.rotate(p.r);
        g.fillStyle = p.color; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore();
      });
      if (k < 1) requestAnimationFrame(frame); else c.remove();
    })(t0);
  }

  // כוכבים קטנים שקופצים מתוך כפתור או כרטיס: אישור שהתשובה נקלטה
  function stars(el) {
    if (reduce || !el) return;
    var r = el.getBoundingClientRect(), box = document.createElement('span');
    box.className = 'fun-stars'; box.setAttribute('aria-hidden', 'true');
    box.style.left = (r.left + r.width / 2) + 'px'; box.style.top = (r.top + r.height / 2) + 'px';
    for (var i = 0; i < 8; i++) {
      var s = document.createElement('i'), a = (Math.PI * 2 * i) / 8;
      s.style.setProperty('--dx', Math.round(Math.cos(a) * (34 + (i % 3) * 10)) + 'px');
      s.style.setProperty('--dy', Math.round(Math.sin(a) * (30 + (i % 2) * 12)) + 'px');
      s.style.setProperty('--c', COLORS[i % 4]);
      box.appendChild(s);
    }
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 900);
  }

  function celebrate(kind, el) {
    if (kind === 'send') { confetti(true); play('cheer'); }
    else if (kind === 'done') { confetti(false); play('short'); }
    else stars(el);
  }

  window.FamilyFun = { celebrate: celebrate, stars: stars, confetti: confetti, play: play, soundOn: soundOn, setSound: setSound,
    onSound: function (f) { listeners.push(f); } };
})();
