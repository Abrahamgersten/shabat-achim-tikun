/* English build of ../../js/intro.js (en_build/build.py). Do not edit: change the Hebrew file or en_build/strings, and rebuild. */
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
    var img = el('img'); img.src = d.img; img.alt = 'Sample newsletter, design: ' + d.name; img.loading = 'lazy'; img.width = 1287; img.height = 910;
    var cap = el('div'); cap.appendChild(el('strong', '', d.name)); cap.appendChild(el('span', '', d.hint));
    li.appendChild(img); li.appendChild(cap); rail.appendChild(li);
  });

  /* עלון שלם, שני העמודים (21.12, חוות הדעת של GPT: "הייתי מציג עלון שלם בצורה בולטת"): העיצוב החדש, ובלחיצה בגדול */
  var whole = $('wholePages'), wd = (C.designs || []).filter(function (d) { return d.isNew; })[0] || (C.designs || [])[0];
  if (whole && wd) {
    [[wd.img, 'Page 1'], [wd.img2, 'Page 2']].forEach(function (pg) {
      if (!pg[0]) return;
      var a = el('a', 'whole-page'); a.href = pg[0]; a.target = '_blank'; a.rel = 'noopener';
      a.setAttribute('aria-label', pg[1] + ' of a sample newsletter, design: ' + wd.name + ', full size');
      var im = el('img'); im.src = pg[0]; im.alt = pg[1] + ' of a sample newsletter, design: ' + wd.name; im.loading = 'lazy'; im.width = 1287; im.height = 910;
      a.appendChild(im); a.appendChild(el('span', 'whole-cap', pg[1])); whole.appendChild(a);
      a.addEventListener('click', function (e) {
        var dlg = $('lightbox'); if (!dlg || !dlg.showModal) return;
        e.preventDefault();
        $('lbTitle').textContent = 'A whole newsletter, design: ' + wd.name; var st = $('lbStage'); st.innerHTML = '';
        [wd.img, wd.img2].forEach(function (src, i) { if (!src) return; var b = el('img'); b.src = src; b.alt = 'Page ' + (i + 1) + ' of a sample newsletter, design: ' + wd.name; st.appendChild(b); });
        dlg.showModal();
      });
    });
  }

  /* מה יש בעלון */
  /* שורת המדורים: דוגמאות אמיתיות מהעלונים, נעה לבד (אברהם 16.12) */
  var track = $('galTrack'), SD = window.SECTIONS_DATA, still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (track && SD && SD.sections) {
    var hide = C.HIDDEN_SECTIONS || [], byKey = {};
    SD.sections.forEach(function (s) { byKey[s.key] = s; });
    var cards = (I.gallery || []).filter(function (k) { return byKey[k] && hide.indexOf(k) < 0; }).map(function (k) { return byKey[k]; });
    var card = function (s, copy) {
      var li = el('li', 'gal-card'); if (copy) li.setAttribute('aria-hidden', 'true');
      var i = el('img'); i.loading = 'lazy'; i.decoding = 'async'; i.alt = copy ? '' : 'Sample section: ' + s.name; i.width = 420; i.height = 525; i.src = 'assets/sections/thumbs/' + s.imgs[0] + '.webp';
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
    gp.textContent = on ? 'Resume the sample animation' : 'Pause the sample animation';
  });
  if ($('maxSections') && C.MAX_SECTIONS) $('maxSections').textContent = C.MAX_SECTIONS;
  var ideas = $('ideaList');
  if (ideas) (C.ideas || []).slice(0, I.ideasShown || 4).forEach(function (s) { ideas.appendChild(el('li', '', s)); });

  /* המסלולים */
  var prices = $('priceList');
  if (prices) (C.plans || []).forEach(function (p, i) {
    var li = el('li'); li.setAttribute('data-rise', ''); li.style.setProperty('--d', (i * 70) + 'ms');
    var num = el('span', 'price-num'); num.appendChild(el('small', '', '₪')); num.appendChild(document.createTextNode(String(p.price)));
    var name = el('span', 'price-name', p.name); name.appendChild(el('em', '', p.per));
    li.appendChild(num); li.appendChild(name); li.appendChild(el('span', 'price-text', p.text));
    if (p.tag) li.appendChild(el('span', 'price-tag', p.tag));
    var sv = window.FAMILY.planSaving && window.FAMILY.planSaving(p); if (sv) li.appendChild(el('span', 'price-save', sv));
    prices.appendChild(li);
  });
  // הכפתורים לאורך הדף (אברהם 16.12): הנוסח של כל אחד מ-config.js, intro.ctas, לפי data-cta
  // 27.12: ההתנסות עולה 5 ₪ ולא שקל, והמחיר בכפתור בא מהמסלול עצמו
  var T = I.ctas || {}, trial = (C.plans || []).filter(function (p) { return p.id === 'trial'; })[0];
  Array.prototype.forEach.call(document.querySelectorAll('[data-cta]'), function (b) {
    var k = b.getAttribute('data-cta'); if (k === 'plans' && trial && !C.TEST_MODE && T.plansTrial) k = 'plansTrial';
    if (T[k]) b.textContent = T[k].replace('{price}', trial ? trial.price : '');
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
      strip.appendChild(el('p', 'try-empty', 'Your newsletter name will appear here, in three sample styles.')); go.hidden = true; return;
    }
    var text = C.titleDefault ? C.titleDefault(name) : name;
    window.FamilyTitle.options(text, 0).then(function (list) {
      if (my !== seq) return;
      strip.textContent = '';
      list.slice(0, 3).forEach(function (o) {
        o.canvas.setAttribute('role', 'img'); o.canvas.setAttribute('aria-label', text + ', style: ' + o.name);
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
