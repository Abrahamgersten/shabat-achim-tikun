/* English build of ../../js/sections.js (en_build/build.py). Do not edit: change the Hebrew file or en_build/strings, and rebuild. */
/* עלון משפחתי - בחירת מדורים (עד MAX_SECTIONS, בלי בחירת מיקום: את המיקום קובעים אנחנו), ובחירת המדור שבמקומו
   נכנסים התכנים של המשפחה. משותף לאשף ההרשמה ולאזור האישי. הקטלוג: data.js, אותו קובץ של אתר בתי הספר.
   אברהם, 13.12: "זה מסובך לבחור מקום למדורים, פשוט לתת לבחור עד 4 מדורים עם הבהרה שיהיה ניתן לשנות אותם".
   window.FamilySections.mount(root, state, onChange); state = { sections: {key:{}}, contentTarget: key|'' } */
(function () {
  'use strict';
  var D = window.SECTIONS_DATA, P = window.Placement, BASE = (window.FAMILY && window.FAMILY.MAX_SECTIONS) || 4;
  // דף נוסף (אברהם 23.12): כל דף מוסיף X.sections מדורים. state.extraSheets = כמה דפים נוספים המשפחה בחרה
  var X = (window.FAMILY && window.FAMILY.EXTRA_SHEET) || {};
  function sheets(state) { return X.on ? Math.max(0, Math.min(X.max || 0, state.extraSheets | 0)) : 0; }
  function maxOf(state) { return BASE + sheets(state) * (X.sections || 0); }
  // מדורים קצרים (בדיחה, חידה) לא מוצעים למשפחות: אברהם, 13.12. הרשימה ב-config.js
  var HIDE = (window.FAMILY && window.FAMILY.HIDDEN_SECTIONS) || [];
  var LIST = D.sections.filter(function (s) { return HIDE.indexOf(s.key) < 0; });
  var byKey = {}; LIST.forEach(function (s) { byKey[s.key] = s; });
  var APART = (window.FAMILY && window.FAMILY.SECTIONS_APART) || [];
  // המדור שכבר נבחר ולא נכנס לעלון יחד עם המדור הזה, או ''
  function partnerOf(state, k) {
    for (var i = 0; i < APART.length; i++) {
      var j = APART[i].indexOf(k);
      if (j < 0) continue;
      for (var m = 0; m < APART[i].length; m++) if (m !== j && state.sections[APART[i][m]] && byKey[APART[i][m]]) return APART[i][m];
    }
    return '';
  }

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function keys(state) { return Object.keys(state.sections || {}).filter(function (k) { return byKey[k]; }); }
  function open(d) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
  function close(d) { if (d.close) d.close(); else d.removeAttribute('open'); }
  function countText(n) { return n === 1 ? 'one section' : n + ' sections'; }

  function mount(root, state, onChange) {
    state.extraSheets = sheets(state);
    var MAX = maxOf(state);
    var clean = {}; keys(state).slice(0, MAX).forEach(function (k) { clean[k] = {}; }); state.sections = clean;
    root.innerHTML = '';

    var counter = el('p', 'fs-counter'); counter.setAttribute('role', 'status'); counter.setAttribute('aria-live', 'polite');
    root.appendChild(counter);
    var grid = el('div', 'sec-groups'); root.appendChild(grid);
    var more = el('div', 'fs-sheet'); root.appendChild(more);
    var target = el('div', 'fs-target'); root.appendChild(target);

    var lb = el('dialog', 'lightbox');
    lb.innerHTML = '<div class="lb-inner"><div class="lb-head"><p class="lb-title"></p><button class="lb-close" type="button" aria-label="Close">×</button></div><div class="lb-stage"><img alt=""></div></div>';
    lb.querySelector('.lb-close').addEventListener('click', function () { close(lb); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(lb); });
    root.appendChild(lb);

    function card(s) {
      var picked = !!state.sections[s.key], full = keys(state).length >= MAX;
      var c = el('article', 'sec-card' + (picked ? ' is-picked' : ''));
      var th = el('button', 'sec-thumb'); th.type = 'button'; th.setAttribute('aria-label', 'See the sample of ' + s.name);
      var img = el('img'); img.src = 'assets/sections/' + s.imgs[0] + '.webp'; img.alt = 'Sample section: ' + s.name; img.loading = 'lazy';
      if (s.sizes && s.sizes[0]) { img.width = s.sizes[0][0]; img.height = s.sizes[0][1]; if (s.sizes[0][0] > s.sizes[0][1] * 1.3) th.classList.add('is-wide'); }
      th.appendChild(img);
      th.addEventListener('click', function () {
        lb.querySelector('.lb-title').textContent = s.name; lb.querySelector('img').src = img.src; lb.querySelector('img').alt = img.alt; open(lb);
      });
      var b = el('div', 'sec-body');
      b.appendChild(el('h4', 'sec-name', s.name));
      b.appendChild(el('p', 'sec-desc', s.desc));
      var a = el('div', 'sec-actions');
      var btn = el('button', 'btn btn-sm ' + (picked ? 'btn-outline' : 'btn-navy'), picked ? 'Chosen. Tap here to remove' : 'Choose'); btn.type = 'button';
      btn.setAttribute('aria-pressed', picked ? 'true' : 'false'); btn.setAttribute('aria-label', (picked ? 'Remove the section ' : 'Choose the section ') + s.name);
      var pk = picked ? '' : partnerOf(state, s.key);
      if (!picked && full) { btn.disabled = true; btn.textContent = 'You already chose ' + MAX + ' sections'; }
      else if (pk) {
        btn.disabled = true; btn.textContent = 'Not together with "' + byKey[pk].name + '"';
        b.appendChild(el('p', 'sec-note', 'This section doesn\'t go into a newsletter together with "' + byKey[pk].name + '", because sometimes they have the same content. You can choose one of them.'));   // before the button: `a` is added below
      }
      btn.addEventListener('click', function () {
        if (state.sections[s.key]) { delete state.sections[s.key]; if (state.contentTarget === s.key) state.contentTarget = ''; }
        else if (keys(state).length < MAX && !partnerOf(state, s.key)) state.sections[s.key] = {};
        refresh(); onChange();
      });
      a.appendChild(btn); b.appendChild(a); c.appendChild(th); c.appendChild(b);
      return c;
    }

    // בחירת דף נוסף: מתחת לרשימת המדורים, כי רק מי שבחר ארבעה ורוצה עוד צריך אותה
    function drawSheet() {
      more.innerHTML = '';
      if (!X.on) return;
      more.appendChild(el('h3', 'fs-h', X.title));
      more.appendChild(el('p', 'fs-hint', String(X.text).replace('{price}', X.price)));
      var box = el('div', 'structure-choice fs-target-list'); box.setAttribute('role', 'radiogroup'); box.setAttribute('aria-label', X.title);
      var warn = el('p', 'form-error'); warn.setAttribute('role', 'alert'); warn.hidden = true;
      (X.options || []).slice(0, (X.max || 0) + 1).forEach(function (name, i) {
        var lab = el('label', 'structure-option');
        var inp = el('input'); inp.type = 'radio'; inp.name = 'fsSheet'; inp.value = i; inp.checked = sheets(state) === i;
        inp.addEventListener('change', function () {
          var room = BASE + i * (X.sections || 0);
          if (keys(state).length > room) {       // לא מוחקים מדורים שנבחרו בלי שהמשפחה ביקשה
            warn.textContent = String(X.tooMany).replace('{n}', room); warn.hidden = false;
            box.querySelectorAll('input')[sheets(state)].checked = true; return;
          }
          state.extraSheets = i; MAX = maxOf(state); refresh(); onChange();
          var now = more.querySelector('input:checked'); if (now) now.focus({ preventScroll: true });
        });
        var c = el('span', 'structure-card');
        c.appendChild(el('span', 'structure-name', name));
        c.appendChild(el('span', 'structure-hint', i ? 'Up to ' + (BASE + i * X.sections) + ' sections, ' + (2 + i * 2) + ' pages. An extra ₪' + (i * X.price) + ' per newsletter.' : 'Up to ' + BASE + ' sections, 2 pages.'));
        lab.appendChild(inp); lab.appendChild(c); box.appendChild(lab);
      });
      more.appendChild(box); more.appendChild(warn);
    }

    function drawTarget() {
      target.innerHTML = '';
      var ks = keys(state).filter(function (k) { var c = P.classOf(k); return c !== 'small' && c !== 'smalltorah'; });
      if (state.contentTarget && ks.indexOf(state.contentTarget) < 0) state.contentTarget = '';
      if (!ks.length) return;
      target.appendChild(el('h3', 'fs-h', 'If you send us content of your own, which section should it replace?'));
      target.appendChild(el('p', 'fs-hint', 'In a week when you send us photos and stories from your family, they\'ll appear in place of the section you choose here. Sending is optional: in a week when you don\'t send anything, the regular section appears as usual.'));
      var box = el('div', 'structure-choice fs-target-list'); box.setAttribute('role', 'radiogroup');
      ks.concat(['']).forEach(function (k) {
        var lab = el('label', 'structure-option');
        var inp = el('input'); inp.type = 'radio'; inp.name = 'fsTarget'; inp.value = k; inp.checked = (state.contentTarget || '') === k;
        inp.addEventListener('change', function () { state.contentTarget = k; onChange(); });
        var c = el('span', 'structure-card');
        c.appendChild(el('span', 'structure-name', k ? 'In place of "' + byKey[k].name + '"' : 'You choose the best spot'));
        if (!k) c.appendChild(el('span', 'structure-hint', 'We\'ll place your content where it looks best.'));
        lab.appendChild(inp); lab.appendChild(c); box.appendChild(lab);
      });
      target.appendChild(box);
    }

    function refresh() {
      var n = keys(state).length;
      counter.textContent = !n ? 'You can choose up to ' + MAX + ' sections. None chosen yet.'
        : n < MAX ? 'You chose ' + countText(n) + ' of ' + MAX + ': ' + keys(state).map(function (k) { return byKey[k].name; }).join(', ') + '.'
          : 'You chose ' + MAX + ' sections: ' + keys(state).map(function (k) { return byKey[k].name; }).join(', ') + '. To swap a section, remove one of them first.' + (X.on && sheets(state) < (X.max || 0) ? ' Want more sections? At the end of the list you can add a sheet to the newsletter.' : '');
      counter.classList.toggle('is-full', n >= MAX);
      grid.innerHTML = '';
      var groups = (window.FAMILY && window.FAMILY.SECTION_GROUPS) || [], seen = {};
      groups.concat([{ name: 'More sections', keys: null }]).forEach(function (g) {
        var items = LIST.filter(function (s) { return g.keys ? g.keys.indexOf(s.key) >= 0 : !seen[s.key]; });
        if (!items.length) return;
        var sec = el('section', 'sec-group'), h = el('h3', 'sec-group-h', g.name);
        h.id = 'secg-' + Math.random().toString(36).slice(2, 8); sec.setAttribute('aria-labelledby', h.id);
        var gg = el('div', 'sec-grid sec-grid-all');
        items.forEach(function (s) { seen[s.key] = 1; gg.appendChild(card(s)); });
        sec.appendChild(h); sec.appendChild(gg); grid.appendChild(sec);
      });
      drawSheet();
      drawTarget();
    }
    refresh();
  }

  window.FamilySections = {
    mount: mount,
    count: function (state) { return keys(state).length; },
    sheets: sheets, max: maxOf, sheetPrice: function (state) { return sheets(state) * (X.price || 0); },
    describe: function (state) { return keys(state).map(function (k) { return { key: k, name: byKey[k].name }; }); },
    name: function (k) { return byKey[k] ? byKey[k].name : ''; }
  };
})();
