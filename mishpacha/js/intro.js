/* דף הפתיחה של העלון המשפחתי (16.12.2026).
   ממלא מתוך config.js: ארבעת העיצובים, המדורים לדוגמה, הרעיונות, המסלולים והשאלות.
   מצייר את שם המשפחה בראש העלון (title.js), ומכניס חלקים כשמגיעים אליהם.
   לא נוגע במצב של האשף: המעבר לאשף נעשה דרך השדה #last והכפתורים [data-next]. */
(function () {
  'use strict';
  var C = window.FAMILY || {}, I = C.intro || {};
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  /* ארבעת העיצובים */
  var rail = $('designRail');
  if (rail) (C.designs || []).forEach(function (d) {
    var li = el('li'); li.setAttribute('data-rise', ''); li.className = 'tilt';
    var img = el('img'); img.src = d.img; img.alt = 'דוגמה של עלון בעיצוב ' + d.name; img.loading = 'lazy'; img.width = 1287; img.height = 910;
    var cap = el('div'); cap.appendChild(el('strong', '', d.name)); cap.appendChild(el('span', '', d.hint));
    li.appendChild(img); li.appendChild(cap); rail.appendChild(li);
  });

  /* מה יש בעלון */
  var chips = $('sectionChips');
  if (chips) (I.sections || []).forEach(function (s) { chips.appendChild(el('li', '', s)); });
  if ($('maxSections') && C.MAX_SECTIONS) $('maxSections').textContent = C.MAX_SECTIONS;
  var ideas = $('ideaList');
  if (ideas) (C.ideas || []).slice(0, I.ideasShown || 4).forEach(function (s) { ideas.appendChild(el('li', '', s)); });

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
  // הכפתורים לאורך הדף (אברהם 16.12): הנוסח של כל אחד מ-config.js, intro.ctas, לפי data-cta
  var T = I.ctas || {}, trial = (C.plans || []).some(function (p) { return p.id === 'trial' && p.price === 1; });
  Array.prototype.forEach.call(document.querySelectorAll('[data-cta]'), function (b) {
    var k = b.getAttribute('data-cta'); if (k === 'plans' && trial && !C.TEST_MODE && T.plansTrial) k = 'plansTrial';
    if (T[k]) b.textContent = T[k];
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

  /* השם שלכם בראש העלון */
  var inp = $('tryName'), strip = $('tryStrip'), go = $('tryGo'), last = $('last'), timer = 0, seq = 0;
  function paint() {
    var name = inp.value.trim(), my = ++seq;
    if (!name || !window.FamilyTitle) {
      strip.textContent = ''; strip.classList.remove('has-3');
      strip.appendChild(el('p', 'try-empty', 'כאן יופיע שם העלון שלכם, בשלושה סגנונות לדוגמה.')); go.hidden = true; return;
    }
    var text = C.titleDefault ? C.titleDefault(name) : name;
    window.FamilyTitle.options(text, 0).then(function (list) {
      if (my !== seq) return;
      strip.textContent = '';
      list.slice(0, 3).forEach(function (o) {
        o.canvas.setAttribute('role', 'img'); o.canvas.setAttribute('aria-label', text + ', בסגנון ' + o.name);
        strip.appendChild(o.canvas);
      });
      strip.classList.toggle('has-3', list.length >= 3); go.hidden = false;
    }).catch(function () {});
  }
  if (inp && strip && go) {
    if (last && last.value) { inp.value = last.value; paint(); }
    inp.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(paint, 260); });
    go.addEventListener('click', function () {
      var name = inp.value.trim();
      if (last && name) { last.value = name; last.dispatchEvent(new Event('input', { bubbles: true })); }
      var start = document.querySelector('[data-next]'); if (start) start.click();
    });
  }

  /* כניסה של חלקים כשמגיעים אליהם */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-rise');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    [].forEach.call(document.querySelectorAll('[data-rise]'), function (n) { io.observe(n); });
  }
})();
