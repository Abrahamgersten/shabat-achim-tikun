/* גיוס בתי ספר - דף הפתיחה. ממלא מתוך config.js: עומד או שוכב, ארבעת העיצובים, המדורים לדוגמה, הרעיונות, המחירים והשאלות,
   ומכניס חלקים כשמגיעים אליהם. לא נוגע במצב של האשף: המעבר לאשף נעשה דרך הכפתורים [data-next] (wizard.js). */
(function () {
  'use strict';
  var C = window.SCHOOL || {}, I = C.intro || {};
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  /* עומד או שוכב */
  var os = $('orientShow');
  if (os) (C.orients || []).forEach(function (o) {
    var f = el('figure', 'orient-fig orient-' + o.id); f.setAttribute('data-rise', '');
    var img = el('img'); img.src = o.img; img.alt = 'עמוד שער של ' + o.name + ' של בית ספר'; img.loading = 'lazy'; img.width = o.w; img.height = o.h;
    var cap = el('figcaption'); cap.appendChild(el('strong', '', o.name)); cap.appendChild(el('span', '', o.hint));
    f.appendChild(img); f.appendChild(cap); os.appendChild(f);
  });

  /* ארבעת העיצובים */
  var rail = $('designRail');
  if (rail) (C.designs || []).forEach(function (d) {
    var li = el('li'); li.setAttribute('data-rise', ''); li.className = 'tilt';
    var img = el('img'); img.src = d.img; img.alt = 'דוגמה של עלון בעיצוב ' + d.name; img.loading = 'lazy'; img.width = 1287; img.height = 910;
    var cap = el('div'); cap.appendChild(el('strong', '', d.name)); cap.appendChild(el('span', '', d.hint));
    li.appendChild(img); li.appendChild(cap); rail.appendChild(li);
  });

  /* שורת המדורים: דוגמאות אמיתיות מהעלונים, נעה לבד */
  var track = $('galTrack'), SD = window.SECTIONS_DATA, still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
    if (!still && cards.length > 4) {            /* עותק שני, כדי שהשורה תנוע בלי הפסקה */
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
  var ideas = $('ideaList');
  if (ideas) (C.ideas || []).forEach(function (s) { ideas.appendChild(el('li', '', s)); });

  /* המחירים: רק מה שמאומת (config.js) */
  var prices = $('priceList');
  if (prices) (I.prices || []).forEach(function (p, i) {
    var li = el('li'); li.setAttribute('data-rise', ''); li.style.setProperty('--d', (i * 70) + 'ms');
    var num = el('span', 'price-num' + (p.cur ? '' : ' price-word'), p.num); if (p.cur) num.appendChild(el('small', '', p.cur));
    var name = el('span', 'price-name', p.name); if (p.per) name.appendChild(el('em', '', p.per));
    li.appendChild(num); li.appendChild(name); li.appendChild(el('span', 'price-text', p.text));
    prices.appendChild(li);
  });
  if ($('priceNote')) { $('priceNote').textContent = I.priceNote || ''; $('priceNote').hidden = !I.priceNote; }

  /* הכפתורים לאורך הדף: הנוסח של כל אחד מ-config.js, intro.ctas, לפי data-cta */
  var T = I.ctas || {};
  Array.prototype.forEach.call(document.querySelectorAll('[data-cta]'), function (b) { var k = b.getAttribute('data-cta'); if (T[k]) b.textContent = T[k]; });

  /* שאלות */
  var faq = $('faqList');
  if (faq && I.faq && I.faq.length) {
    I.faq.forEach(function (f) { var d = el('details'); d.appendChild(el('summary', '', f.q)); d.appendChild(el('p', '', f.a)); faq.appendChild(d); });
    $('faqWrap').hidden = false;
  }

  /* כניסה של חלקים כשמגיעים אליהם */
  if (!still && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-rise');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    [].forEach.call(document.querySelectorAll('[data-rise]'), function (n) { io.observe(n); });
  }
})();
