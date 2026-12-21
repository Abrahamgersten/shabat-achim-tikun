/* עלון משפחתי - בחירת מדורים (עד MAX_SECTIONS, בלי בחירת מיקום: את המיקום קובעים אנחנו), ובחירת המדור שבמקומו
   נכנסים התכנים של המשפחה. משותף לאשף ההרשמה ולאזור האישי. הקטלוג: data.js, אותו קובץ של אתר בתי הספר.
   אברהם, 13.12: "זה מסובך לבחור מקום למדורים, פשוט לתת לבחור עד 4 מדורים עם הבהרה שיהיה ניתן לשנות אותם".
   window.FamilySections.mount(root, state, onChange); state = { sections: {key:{}}, contentTarget: key|'' } */
(function () {
  'use strict';
  var D = window.SECTIONS_DATA, P = window.Placement, MAX = (window.FAMILY && window.FAMILY.MAX_SECTIONS) || 4;
  // מדורים קצרים (בדיחה, חידה) לא מוצעים למשפחות: אברהם, 13.12. הרשימה ב-config.js
  var HIDE = (window.FAMILY && window.FAMILY.HIDDEN_SECTIONS) || [];
  var LIST = D.sections.filter(function (s) { return HIDE.indexOf(s.key) < 0; });
  var byKey = {}; LIST.forEach(function (s) { byKey[s.key] = s; });

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function keys(state) { return Object.keys(state.sections || {}).filter(function (k) { return byKey[k]; }); }
  function open(d) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
  function close(d) { if (d.close) d.close(); else d.removeAttribute('open'); }
  function countText(n) { return n === 1 ? 'מדור אחד' : n + ' מדורים'; }

  function mount(root, state, onChange) {
    var clean = {}; keys(state).slice(0, MAX).forEach(function (k) { clean[k] = {}; }); state.sections = clean;
    root.innerHTML = '';

    var counter = el('p', 'fs-counter'); counter.setAttribute('role', 'status'); counter.setAttribute('aria-live', 'polite');
    root.appendChild(counter);
    var grid = el('div', 'sec-groups'); root.appendChild(grid);
    var target = el('div', 'fs-target'); root.appendChild(target);

    var lb = el('dialog', 'lightbox');
    lb.innerHTML = '<div class="lb-inner"><div class="lb-head"><p class="lb-title"></p><button class="lb-close" type="button" aria-label="סגירה">×</button></div><div class="lb-stage"><img alt=""></div></div>';
    lb.querySelector('.lb-close').addEventListener('click', function () { close(lb); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(lb); });
    root.appendChild(lb);

    function card(s) {
      var picked = !!state.sections[s.key], full = keys(state).length >= MAX;
      var c = el('article', 'sec-card' + (picked ? ' is-picked' : ''));
      var th = el('button', 'sec-thumb'); th.type = 'button'; th.setAttribute('aria-label', 'הגדלת הדוגמה של ' + s.name);
      var img = el('img'); img.src = 'assets/sections/' + s.imgs[0] + '.webp'; img.alt = 'דוגמה למדור ' + s.name; img.loading = 'lazy';
      if (s.sizes && s.sizes[0]) { img.width = s.sizes[0][0]; img.height = s.sizes[0][1]; if (s.sizes[0][0] > s.sizes[0][1] * 1.3) th.classList.add('is-wide'); }
      th.appendChild(img);
      th.addEventListener('click', function () {
        lb.querySelector('.lb-title').textContent = s.name; lb.querySelector('img').src = img.src; lb.querySelector('img').alt = img.alt; open(lb);
      });
      var b = el('div', 'sec-body');
      b.appendChild(el('h4', 'sec-name', s.name));
      b.appendChild(el('p', 'sec-desc', s.desc));
      var a = el('div', 'sec-actions');
      var btn = el('button', 'btn btn-sm ' + (picked ? 'btn-outline' : 'btn-navy'), picked ? 'בחרתם. להסרה לחצו כאן' : 'בחירה'); btn.type = 'button';
      btn.setAttribute('aria-pressed', picked ? 'true' : 'false'); btn.setAttribute('aria-label', (picked ? 'הסרת המדור ' : 'בחירת המדור ') + s.name);
      if (!picked && full) { btn.disabled = true; btn.textContent = 'כבר בחרתם ' + MAX + ' מדורים'; }
      btn.addEventListener('click', function () {
        if (state.sections[s.key]) { delete state.sections[s.key]; if (state.contentTarget === s.key) state.contentTarget = ''; }
        else if (keys(state).length < MAX) state.sections[s.key] = {};
        refresh(); onChange();
      });
      a.appendChild(btn); b.appendChild(a); c.appendChild(th); c.appendChild(b);
      return c;
    }

    function drawTarget() {
      target.innerHTML = '';
      var ks = keys(state).filter(function (k) { var c = P.classOf(k); return c !== 'small' && c !== 'smalltorah'; });
      if (state.contentTarget && ks.indexOf(state.contentTarget) < 0) state.contentTarget = '';
      if (!ks.length) return;
      target.appendChild(el('h3', 'fs-h', 'אם תשלחו לנו תכנים משלכם, במקום איזה מדור הם ייכנסו?'));
      target.appendChild(el('p', 'fs-hint', 'בשבוע שבו תשלחו לנו תמונות וסיפורים מהמשפחה, הם יופיעו במקום המדור שתבחרו כאן. לא חובה לשלוח: בשבוע שלא תשלחו, המדור הרגיל יופיע כרגיל.'));
      var box = el('div', 'structure-choice fs-target-list'); box.setAttribute('role', 'radiogroup');
      ks.concat(['']).forEach(function (k) {
        var lab = el('label', 'structure-option');
        var inp = el('input'); inp.type = 'radio'; inp.name = 'fsTarget'; inp.value = k; inp.checked = (state.contentTarget || '') === k;
        inp.addEventListener('change', function () { state.contentTarget = k; onChange(); });
        var c = el('span', 'structure-card');
        c.appendChild(el('span', 'structure-name', k ? 'במקום "' + byKey[k].name + '"' : 'תבחרו אתם את המקום הכי מתאים'));
        if (!k) c.appendChild(el('span', 'structure-hint', 'נשבץ את התכנים שלכם במקום שבו הם ייראו הכי טוב.'));
        lab.appendChild(inp); lab.appendChild(c); box.appendChild(lab);
      });
      target.appendChild(box);
    }

    function refresh() {
      var n = keys(state).length;
      counter.textContent = !n ? 'אפשר לבחור עד ' + MAX + ' מדורים. עוד לא בחרתם.'
        : n < MAX ? 'בחרתם ' + countText(n) + ' מתוך ' + MAX + ': ' + keys(state).map(function (k) { return byKey[k].name; }).join(', ') + '.'
          : 'בחרתם ' + MAX + ' מדורים: ' + keys(state).map(function (k) { return byKey[k].name; }).join(', ') + '. כדי להחליף מדור, הסירו קודם אחד מהם.';
      counter.classList.toggle('is-full', n >= MAX);
      grid.innerHTML = '';
      var groups = (window.FAMILY && window.FAMILY.SECTION_GROUPS) || [], seen = {};
      groups.concat([{ name: 'עוד מדורים', keys: null }]).forEach(function (g) {
        var items = LIST.filter(function (s) { return g.keys ? g.keys.indexOf(s.key) >= 0 : !seen[s.key]; });
        if (!items.length) return;
        var sec = el('section', 'sec-group'), h = el('h3', 'sec-group-h', g.name);
        h.id = 'secg-' + Math.random().toString(36).slice(2, 8); sec.setAttribute('aria-labelledby', h.id);
        var gg = el('div', 'sec-grid sec-grid-all');
        items.forEach(function (s) { seen[s.key] = 1; gg.appendChild(card(s)); });
        sec.appendChild(h); sec.appendChild(gg); grid.appendChild(sec);
      });
      drawTarget();
    }
    refresh();
  }

  window.FamilySections = {
    mount: mount,
    count: function (state) { return keys(state).length; },
    describe: function (state) { return keys(state).map(function (k) { return { key: k, name: byKey[k].name }; }); },
    name: function (k) { return byKey[k] ? byKey[k].name : ''; }
  };
})();
