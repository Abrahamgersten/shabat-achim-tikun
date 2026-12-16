/* דף הפתיחה של העלון המשפחתי (16.12.2026, סבב שני: "הבמה").
   ממלא מתוך config.js: העיצובים, שורת המדורים, הרעיונות, המסלולים, השאלות ונוסחי הכפתורים.
   מצייר את שם המשפחה על העלונים עצמם (title.js): בבמה, על ארבעת העיצובים ועל העלון שעל השולחן.
   לא נוגע במצב של האשף: המעבר לאשף נעשה דרך השדה #last והכפתורים [data-next].
   שם הדוגמה (intro.sampleName) מוצג רק כאן, ולעולם לא נכתב ל-#last. */
(function () {
  'use strict';
  var C = window.FAMILY || {}, I = C.intro || {}, T = I.ctas || {};
  var designs = C.designs || [];
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  /* בדף הפתיחה מוצגות הגרסאות הקלות של הדוגמאות (‎-m.webp, רוחב 960). loading נקבע לפני src, אחרת התמונה נטענת מיד */
  function light(src) { return String(src || '').replace(/\.webp/, '-m.webp'); }
  function img(src, alt, lazy) { var i = el('img'); if (lazy) i.loading = 'lazy'; i.decoding = 'async'; i.alt = alt || ''; i.width = 960; i.height = 679; i.src = light(src); return i; }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sample = I.sampleName || 'ישראלי';

  /* מדבקה עם שם העלון, במקום שבו נמצא שם העלון בדוגמה. box = [שמאל, למעלה, רוחב] באחוזים מהעמוד */
  function place(label, box) {
    if (!box) return;
    label.style.left = box[0] + '%'; label.style.top = box[1] + '%'; label.style.width = box[2] + '%';
  }
  [].forEach.call(document.querySelectorAll('[data-box]'), function (l) { place(l, l.getAttribute('data-box').split(',').map(Number)); });

  /* ארבעת העיצובים: שני העמודים של כל עלון, והשני מציץ מאחור */
  var rail = $('designRail');
  if (rail) designs.forEach(function (d, i) {
    var li = el('li'); li.setAttribute('data-rise', ''); li.style.setProperty('--d', (i % 2 * 90) + 'ms');
    var duo = el('div', 'duo');
    if (d.img2) { var b = img(d.img2, '', true); b.className = 'duo-p2'; duo.appendChild(b); }
    var p1 = el('div', 'duo-p1'); p1.appendChild(img(d.img, 'דוגמה של עלון בעיצוב ' + d.name, true));
    var lab = el('div', 'leaf-label'); lab.setAttribute('data-label', String(i)); lab.setAttribute('aria-hidden', 'true'); place(lab, d.label); p1.appendChild(lab);
    duo.appendChild(p1);
    var cap = el('div', 'duo-cap'); cap.appendChild(el('strong', '', d.name)); cap.appendChild(el('span', '', d.hint));
    li.appendChild(duo); li.appendChild(cap); rail.appendChild(li);
  });

  /* שורת המדורים: דוגמאות אמיתיות מהעלונים */
  var track = $('galTrack'), SD = window.SECTIONS_DATA;
  if (track && SD && SD.sections) {
    var hide = C.HIDDEN_SECTIONS || [], byKey = {};
    SD.sections.forEach(function (s) { byKey[s.key] = s; });
    var cards = (I.gallery || []).filter(function (k) { return byKey[k] && hide.indexOf(k) < 0; }).map(function (k) { return byKey[k]; });
    var card = function (s, copy) {
      var li = el('li', 'gal-card'); if (copy) li.setAttribute('aria-hidden', 'true');
      var i = el('img'); i.loading = 'lazy'; i.decoding = 'async'; i.alt = copy ? '' : 'דוגמה למדור ' + s.name; i.width = 420; i.height = 525; i.src = 'assets/sections/thumbs/' + s.imgs[0] + '.webp';
      li.appendChild(i); li.appendChild(el('strong', '', s.name)); return li;
    };
    cards.forEach(function (s) { track.appendChild(card(s, false)); });
    if (!reduce && cards.length > 4) {            /* עותק שני, כדי שהשורה תנוע בלי הפסקה */
      cards.forEach(function (s) { track.appendChild(card(s, true)); });
      $('gal').classList.add('is-moving');
    }
  }
  var gp = $('galPause');
  if (gp) gp.addEventListener('click', function () {
    var on = $('gal').classList.toggle('is-paused'); gp.setAttribute('aria-pressed', on ? 'true' : 'false');
    gp.textContent = on ? 'להמשיך את התנועה של הדוגמאות' : 'לעצור את התנועה של הדוגמאות';
  });
  if ($('maxSections') && C.MAX_SECTIONS) $('maxSections').textContent = C.MAX_SECTIONS;

  /* רעיונות לתכנים של המשפחה */
  var ideas = $('ideaList');
  if (ideas) (C.ideas || []).slice(0, I.ideasShown || 4).forEach(function (s, i) {
    var li = el('li', '', s); li.setAttribute('data-rise', ''); li.style.setProperty('--d', (i * 80) + 'ms'); ideas.appendChild(li);
  });

  /* המסלולים */
  var prices = $('priceList');
  if (prices) (C.plans || []).forEach(function (p, i) {
    var li = el('li'); li.setAttribute('data-rise', ''); li.style.setProperty('--d', (i * 70) + 'ms');
    var num = el('span', 'price-num', String(p.price)); num.appendChild(el('small', '', '₪'));
    var name = el('span', 'price-name', p.name); name.appendChild(el('em', '', p.per));
    li.appendChild(num); li.appendChild(name); li.appendChild(el('span', 'price-text', p.text));
    if (p.tag) li.appendChild(el('span', 'price-tag', p.tag));
    prices.appendChild(li);
  });
  if (C.TEST_MODE && I.testNote && $('plansNote')) { $('plansNote').textContent = I.testNote; $('plansNote').hidden = false; }

  /* שאלות */
  var faq = $('faqList');
  if (faq && I.faq && I.faq.length) {
    I.faq.forEach(function (f) {
      var d = el('details'); d.appendChild(el('summary', '', f.q)); d.appendChild(el('p', '', f.a)); faq.appendChild(d);
    });
    $('faqWrap').hidden = false;
  }

  /* הכפתורים: הנוסחים מ-config.js, ושם המשפחה שהוקלד נכנס לכפתור הראשי ולכפתור הסיום */
  var inp = $('tryName'), last = $('last');
  function typed() { return inp ? inp.value.trim() : ''; }
  var trial = (C.plans || []).filter(function (p) { return p.id === 'trial' && +p.price === 1; })[0];
  function paintCtas() {
    var name = typed();
    [].forEach.call(document.querySelectorAll('[data-cta]'), function (b) {
      var k = b.getAttribute('data-cta'), t = T[k];
      if (k === 'plans' && trial && !C.TEST_MODE && T.plansTrial) t = T.plansTrial;
      if (name && T[k + 'WithName']) t = T[k + 'WithName'].replace('{name}', name);
      if (t) b.textContent = t;
    });
  }
  paintCtas();
  var note = $('heroNote'), noteText = C.TEST_MODE ? I.noteTest : I.note;
  if (note && noteText) { note.textContent = noteText; note.hidden = false; }
  /* לפני שהאשף נפתח: השם שהוקלד (ורק הוא) עובר לשדה שם המשפחה */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-next]'); if (!b) return;
    var name = typed();
    if (last && name && last.value !== name) { last.value = name; last.dispatchEvent(new Event('input', { bubbles: true })); }
  }, true);

  /* שם העלון, חי, על כל העלונים שבדף */
  var who = $('heroWho'), whoDefault = who ? who.textContent : '', h1 = $('heroH1'), say = $('leafSay'), seq = 0, timer = 0, painted = false;
  function paintLabels() {
    var name = typed(), shown = name || sample, my = ++seq;
    var text = C.titleDefault ? C.titleDefault(shown) : shown;
    if (who) { who.textContent = name ? (C.logoDefault ? C.logoDefault(name) : name) : whoDefault; }
    if (h1) h1.classList.toggle('is-long', name.length > 8);
    paintCtas();
    if (!window.FamilyTitle) return;
    var slots = [].slice.call(document.querySelectorAll('.leaf-label[data-label]'));
    var styles = I.labelStyles && I.labelStyles.length ? Promise.resolve(I.labelStyles) : window.FamilyTitle.options(text, 0).then(function (l) { return l.map(function (o) { return o.spec; }); });
    /* כל סגנון מצויר פעם אחת, והעלון שבבמה ראשון, כדי שהשם יופיע מיד */
    var show = function (s, cv) {
      if (my !== seq) return;
      var c = cv; if (cv.parentNode) { c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); }
      s.textContent = ''; s.appendChild(c);
      if (painted) { s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); }
      s.classList.add('is-on');
    };
    styles.then(function (list) {
      var made = {}, chain = Promise.resolve();
      slots.sort(function (a, b) { return (b.id === 'leafLabel') - (a.id === 'leafLabel'); }).forEach(function (s) {
        var k = (+s.getAttribute('data-label') || 0) % list.length;
        chain = chain.then(function () {
          if (my !== seq) return;
          if (!made[k]) made[k] = window.FamilyTitle.render(text, list[k]);
          return made[k].then(function (cv) { show(s, cv); });
        });
      });
      return chain;
    }).then(function () {
      if (my !== seq) return;
      painted = true;
      if (say && name) say.textContent = 'כך ייראה שם העלון שלכם: ' + text + '.';
    }).catch(function () {});
  }
  if (inp) {
    inp.placeholder = sample;
    if (last && last.value) inp.value = last.value;
    inp.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(paintLabels, 240); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } });
  }
  paintLabels();

  /* הבמה: מחליפים עיצוב ורואים את אותו שם על עלון אחר */
  var picks = $('leafPicks'), leafImg = $('leafImg'), leafBack = $('leafBack'), leafLabel = $('leafLabel'), tilt = $('leafTilt');
  var cur = Math.max(0, designs.length - 1);
  function setDesign(i, quiet) {
    var d = designs[i]; if (!d || !leafImg) return; cur = i;
    [].forEach.call(picks.children, function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    place(leafLabel, d.label);
    if (leafLabel.getAttribute('data-label') !== String(i)) { leafLabel.setAttribute('data-label', String(i)); if (painted) paintLabels(); }
    if (quiet) return;
    var pre = new Image();
    pre.onload = pre.onerror = function () {
      if (cur !== i) return;
      leafImg.src = light(d.img); if (leafBack && d.img2) leafBack.src = light(d.img2);
      if (tilt && !reduce) { tilt.classList.remove('swap'); void tilt.offsetWidth; tilt.classList.add('swap'); }
    };
    pre.src = light(d.img);
  }
  if (picks && leafImg) {
    designs.forEach(function (d, i) {
      var b = el('button', 'leaf-pick', d.name); b.type = 'button';
      b.addEventListener('click', function () { setDesign(i); });
      picks.appendChild(b);
    });
    setDesign(cur, true);
  }

  /* העלון נוטה בעדינות אחרי העכבר (רק במחשב, ורק כשמותר לנוע) */
  var stage = $('stage');
  if (stage && tilt && !reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var raf = 0, px = 0, py = 0;
    stage.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect(); px = (e.clientX - r.left) / r.width - .5; py = (e.clientY - r.top) / r.height - .5;
      if (!raf) raf = requestAnimationFrame(function () {
        raf = 0; tilt.style.setProperty('--ry', (-9 + px * 14).toFixed(2) + 'deg'); tilt.style.setProperty('--rx', (5 - py * 10).toFixed(2) + 'deg');
      });
    });
    stage.addEventListener('pointerleave', function () { tilt.style.removeProperty('--ry'); tilt.style.removeProperty('--rx'); });
  }

  /* כניסה של חלקים כשמגיעים אליהם */
  if (!reduce && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-rise');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      /* גלילה מהירה יכולה לדלג על חלק: כל מה שכבר נמצא מעל תחתית המסך מוצג, כדי ששום תוכן לא יישאר נסתר */
      var vh = window.innerHeight;
      [].forEach.call(document.querySelectorAll('[data-rise]:not(.in), #spread:not(.in)'), function (n) {
        if (n.getBoundingClientRect().top < vh * .9) { n.classList.add('in'); io.unobserve(n); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    [].forEach.call(document.querySelectorAll('[data-rise], #spread'), function (n) { io.observe(n); });
  } else if ($('spread')) $('spread').classList.add('in');

  /* חגיגה קטנה, פעם אחת, כשההרשמה הסתיימה */
  var done = document.querySelector('[data-step="done"]');
  if (done && !reduce && 'MutationObserver' in window) {
    var fired = false, colors = ['#ffb400', '#ff6f59', '#19b6a2', '#3f7cf0', '#ffffff'];
    var party = function () {
      if (fired || done.hidden) return; fired = true;
      var box = el('div', 'confetti'); box.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < 36; i++) {
        var p = el('i');
        p.style.setProperty('--x', (Math.random() * 100).toFixed(1) + '%');
        p.style.setProperty('--dx', ((Math.random() - .5) * 160).toFixed(0) + 'px');
        p.style.setProperty('--r', ((Math.random() - .5) * 900).toFixed(0) + 'deg');
        p.style.setProperty('--t', (1500 + Math.random() * 1300).toFixed(0) + 'ms');
        p.style.setProperty('--w', (Math.random() * 420).toFixed(0) + 'ms');
        p.style.background = colors[i % colors.length];
        if (i % 3 === 0) p.style.borderRadius = '50%';
        box.appendChild(p);
      }
      document.body.appendChild(box);
      setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 3600);
    };
    new MutationObserver(party).observe(done, { attributes: true, attributeFilter: ['hidden'] });
    party();
  }
})();
