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
  /* הרעיונות לתכנים של בית הספר: js/ours.js */

  /* ההמלצות (config.js: proof). מוצגות כמה, והשאר בלחיצה */
  var P = C.proof, pl = $('proofList');
  if (P && pl && P.quotes && P.quotes.length) {
    $('proofKicker').textContent = P.kicker || ''; $('proofTitle').textContent = P.title || ''; $('proofLede').textContent = P.lede || '';
    (P.stats || []).forEach(function (s, i) {
      var li = el('li'); li.setAttribute('data-rise', ''); li.style.setProperty('--d', (i * 80) + 'ms');
      li.appendChild(el('strong', '', s.num)); li.appendChild(el('span', '', s.text)); $('proofStats').appendChild(li);
    });
    var shown = P.show || P.quotes.length;
    P.quotes.forEach(function (q, i) {
      var li = el('li', 'proof-card'); if (i < shown) li.setAttribute('data-rise', ''); else li.hidden = true;
      var fig = el('figure'), bq = el('blockquote'); bq.appendChild(el('p', '', q.text));
      fig.appendChild(bq); fig.appendChild(el('figcaption', '', q.who)); li.appendChild(fig); pl.appendChild(li);
    });
    var more = $('proofMore');
    if (P.quotes.length > shown) {
      more.textContent = P.more; more.hidden = false;
      more.addEventListener('click', function () {
        var first = null;
        [].forEach.call(pl.children, function (li) { if (li.hidden) { li.hidden = false; if (!first) first = li; } });
        more.parentNode.hidden = true;
        if (first) { first.setAttribute('tabindex', '-1'); first.focus({ preventScroll: true }); }
      });
    }
    $('proof').hidden = false;
  }

  /* המחירים: שלושה מסלולים, ואחד מודגש. רק מה שאברהם קבע (config.js) */
  if ($('priceStart')) { $('priceStart').textContent = I.priceStart || ''; $('priceStart').hidden = !I.priceStart; }
  var prices = $('priceList');
  if (prices) (I.plans || []).forEach(function (p, i) {
    var li = el('li', 'plan-card-x' + (p.best ? ' is-best' : '')); li.setAttribute('data-rise', ''); li.style.setProperty('--d', (i * 70) + 'ms');
    if (p.tag) li.appendChild(el('span', 'price-tag', p.tag));
    li.appendChild(el('h3', 'plan-x-name', p.name));
    var num = el('p', 'plan-x-price'); num.appendChild(el('span', 'price-num', p.num));
    if (p.cur) num.appendChild(el('span', 'plan-x-cur', p.cur));
    li.appendChild(num);
    if (p.per) li.appendChild(el('p', 'price-per', p.per));
    li.appendChild(el('p', 'price-text', p.text));
    var b = el('button', 'btn ' + (p.best ? 'btn-primary' : 'btn-outline'), p.cta); b.type = 'button';
    b.setAttribute('data-next', ''); b.setAttribute('data-plan', p.id); b.setAttribute('data-cta', 'plan-' + p.id);
    li.appendChild(b); prices.appendChild(li);
  });
  var pm = $('priceMore');
  if (pm) (I.priceExtras || []).forEach(function (t) { var li = el('li', '', t); li.setAttribute('data-rise', ''); pm.appendChild(li); });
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
