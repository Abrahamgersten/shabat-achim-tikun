/* גיוס בתי ספר - בחירת מדורים: עד MAX_SECTIONS לעלון אחיד, או עד MAX_SECTIONS לכל שכבה בעלון מדורג.
   הקטלוג: data.js (אותו קובץ של אתר בחירת המדורים). את המיקום בעלון קובעים אנחנו.
   window.SchoolSections.mount(root, state, onChange); state = { structure: 'unified'|'tiered', tier: 'young'|'old',
     sections: {key:{}}, sectionsYoung: {key:{}}, sectionsOld: {key:{}} } */
(function () {
  'use strict';
  var C = window.SCHOOL || {}, D = window.SECTIONS_DATA, MAX = C.MAX_SECTIONS || 4;
  var HIDE = C.HIDDEN_SECTIONS || [];
  var LIST = D.sections.filter(function (s) { return HIDE.indexOf(s.key) < 0; });
  var byKey = {}; LIST.forEach(function (s) { byKey[s.key] = s; });
  var TIERS = { young: (C.tierNames || {}).young || "כיתות א'-ב'", old: (C.tierNames || {}).old || "כיתות ג'-ו'" };

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function bag(state, which) { return which === 'young' ? 'sectionsYoung' : which === 'old' ? 'sectionsOld' : 'sections'; }
  function keysOf(state, which) { var b = state[bag(state, which)] || {}; return Object.keys(b).filter(function (k) { return byKey[k]; }); }
  function active(state) { return state.structure === 'tiered' ? (state.tier === 'old' ? 'old' : 'young') : 'unified'; }
  function names(ks) { return ks.map(function (k) { return byKey[k].name; }).join(', '); }
  function countText(n) { return n === 1 ? 'מדור אחד' : n + ' מדורים'; }
  function open(d) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
  function close(d) { if (d.close) d.close(); else d.removeAttribute('open'); }

  function mount(root, state, onChange) {
    ['sections', 'sectionsYoung', 'sectionsOld'].forEach(function (b) {
      var clean = {}; Object.keys(state[b] || {}).filter(function (k) { return byKey[k]; }).slice(0, MAX).forEach(function (k) { clean[k] = {}; }); state[b] = clean;
    });
    if (state.structure !== 'tiered') state.structure = 'unified';
    root.innerHTML = '';

    /* אחיד או מדורג */
    var struct = el('div', 'structure-choice'); struct.setAttribute('role', 'radiogroup'); struct.setAttribute('aria-label', 'מבנה העלון');
    [['unified', 'עלון אחיד לכל הכיתות', 'אותם מדורים לכל בית הספר.', ''],
     ['tiered', "עלון מדורג לפי שכבות גיל", "עלון נפרד ל" + TIERS.young + " ול" + TIERS.old + ", עם מדורים שונים לכל שכבה.", C.TIERED_PRICE || '']].forEach(function (o) {
      var lab = el('label', 'structure-option');
      var inp = el('input'); inp.type = 'radio'; inp.name = 'structure'; inp.value = o[0]; inp.checked = state.structure === o[0];
      inp.addEventListener('change', function () { state.structure = o[0]; if (o[0] === 'tiered' && !state.tier) state.tier = 'young'; refresh(); onChange(); });
      var c = el('span', 'structure-card'); c.appendChild(el('span', 'structure-name', o[1])); c.appendChild(el('span', 'structure-hint', o[2]));
      if (o[3]) c.appendChild(el('span', 'structure-price', o[3]));
      lab.appendChild(inp); lab.appendChild(c); struct.appendChild(lab);
    });
    root.appendChild(struct);

    var tabs = el('div', 'tier-tabs'); tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', 'לאיזו שכבה בוחרים עכשיו');
    root.appendChild(tabs);
    var counter = el('p', 'fs-counter'); counter.setAttribute('role', 'status'); counter.setAttribute('aria-live', 'polite');
    root.appendChild(counter);
    var grid = el('div', 'sec-grid sec-grid-all'); root.appendChild(grid);

    var lb = el('dialog', 'lightbox');
    lb.innerHTML = '<div class="lb-inner"><div class="lb-head"><p class="lb-title"></p><button class="lb-close" type="button" aria-label="סגירה">×</button></div><div class="lb-stage"><img alt=""></div></div>';
    lb.querySelector('.lb-close').addEventListener('click', function () { close(lb); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(lb); });
    root.appendChild(lb);

    function card(s, which) {
      var b = state[bag(state, which)], picked = !!b[s.key], full = keysOf(state, which).length >= MAX;
      var c = el('article', 'sec-card' + (picked ? ' is-picked' : ''));
      var th = el('button', 'sec-thumb'); th.type = 'button'; th.setAttribute('aria-label', 'הגדלת הדוגמה של ' + s.name);
      var img = el('img'); img.src = 'assets/sections/' + s.imgs[0] + '.webp'; img.alt = 'דוגמה למדור ' + s.name; img.loading = 'lazy';
      if (s.sizes && s.sizes[0]) { img.width = s.sizes[0][0]; img.height = s.sizes[0][1]; if (s.sizes[0][0] > s.sizes[0][1] * 1.3) th.classList.add('is-wide'); }
      th.appendChild(img);
      th.addEventListener('click', function () { lb.querySelector('.lb-title').textContent = s.name; lb.querySelector('img').src = img.src; lb.querySelector('img').alt = img.alt; open(lb); });
      var body = el('div', 'sec-body');
      body.appendChild(el('h4', 'sec-name', s.name));
      body.appendChild(el('p', 'sec-desc', s.desc));
      var a = el('div', 'sec-actions');
      var btn = el('button', 'btn btn-sm ' + (picked ? 'btn-outline' : 'btn-navy'), picked ? 'בחרתם. להסרה לחצו כאן' : 'בחירה'); btn.type = 'button';
      btn.setAttribute('aria-pressed', picked ? 'true' : 'false'); btn.setAttribute('aria-label', (picked ? 'הסרת המדור ' : 'בחירת המדור ') + s.name);
      if (!picked && full) { btn.disabled = true; btn.textContent = 'כבר בחרתם ' + MAX + ' מדורים'; }
      btn.addEventListener('click', function () {
        if (b[s.key]) delete b[s.key]; else if (keysOf(state, which).length < MAX) b[s.key] = {};
        refresh(); onChange();
      });
      a.appendChild(btn); body.appendChild(a); c.appendChild(th); c.appendChild(body);
      return c;
    }

    function refresh() {
      var which = active(state), ks = keysOf(state, which), n = ks.length, who = which === 'unified' ? '' : ' לעלון של ' + TIERS[which];
      tabs.innerHTML = ''; tabs.hidden = state.structure !== 'tiered';
      if (state.structure === 'tiered') ['young', 'old'].forEach(function (t) {
        var k = keysOf(state, t).length;
        var tb = el('button', 'tier-tab', 'העלון של ' + TIERS[t] + ' (' + (k ? 'נבחרו ' + k : 'עוד לא נבחרו') + ')'); tb.type = 'button';
        tb.setAttribute('aria-pressed', t === which ? 'true' : 'false');
        tb.addEventListener('click', function () { state.tier = t; refresh(); onChange(); tabs.querySelector('[aria-pressed="true"]').focus(); });
        tabs.appendChild(tb);
      });
      counter.textContent = !n ? 'אפשר לבחור עד ' + MAX + ' מדורים' + who + '. עוד לא בחרתם.'
        : n < MAX ? 'בחרתם ' + countText(n) + ' מתוך ' + MAX + who + ': ' + names(ks) + '.'
          : 'בחרתם ' + MAX + ' מדורים' + who + ': ' + names(ks) + '. כדי להחליף מדור, הסירו קודם אחד מהם.';
      counter.classList.toggle('is-full', n >= MAX);
      grid.innerHTML = '';
      LIST.forEach(function (s) { grid.appendChild(card(s, which)); });
    }
    refresh();
  }

  function describe(state) {
    function list(w) { return keysOf(state, w).map(function (k) { return { key: k, name: byKey[k].name }; }); }
    return state.structure === 'tiered' ? { young: list('young'), old: list('old') } : { unified: list('unified') };
  }
  window.SchoolSections = {
    mount: mount,
    // כמה מדורים חסרים: בעלון מדורג צריך לפחות מדור אחד בכל שכבה
    missing: function (state) {
      if (state.structure === 'tiered') return ['young', 'old'].filter(function (t) { return !keysOf(state, t).length; });
      return keysOf(state, 'unified').length ? [] : ['unified'];
    },
    describe: describe,
    tierName: function (t) { return TIERS[t] || ''; }
  };
})();
