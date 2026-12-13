/* עלון משפחתי - בחירת מדורים ומיקום (עלון שוכב בלבד), ובחירת המדור שבמקומו נכנסים התכנים של המשפחה.
   משותף לאשף ההרשמה ולאזור האישי. הקטלוג וחוקי המיקום: data.js + placement.js, אותם קבצים של אתר בתי הספר.
   window.FamilySections.mount(root, state, onChange); state = { sections: {key:{pos,v}}, contentTarget: key|'' } */
(function () {
  'use strict';
  var D = window.SECTIONS_DATA, P = window.Placement, LAYOUT = 'landscape';
  var byKey = {}; D.sections.forEach(function (s) { byKey[s.key] = s; });

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function others(state, key) { var o = {}; Object.keys(state.sections).forEach(function (k) { if (k !== key) o[k] = state.sections[k]; }); return o; }
  function open(d) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
  function close(d) { if (d.close) d.close(); else d.removeAttribute('open'); }

  function mount(root, state, onChange) {
    state.sections = P.cleanPlaces(LAYOUT, Object.keys(state.sections || {}), state.sections || {});
    root.innerHTML = '';

    var mine = el('div', 'fs-mine');
    mine.appendChild(el('h3', 'fs-h', 'כך העלון שלכם נראה עכשיו'));
    var mineHint = el('p', 'fs-hint'); mine.appendChild(mineHint);
    var mineSketch = el('div'); mine.appendChild(mineSketch);
    root.appendChild(mine);

    root.appendChild(el('h3', 'fs-h', 'כל המדורים, עם דוגמאות אמיתיות'));
    root.appendChild(el('p', 'fs-hint', 'לחצו על תמונה כדי להגדיל אותה, ועל "בחירה" כדי לקבוע למדור את המקום שלו בעלון.'));
    var grid = el('div', 'sec-grid sec-grid-all'); root.appendChild(grid);

    var target = el('div', 'fs-target'); root.appendChild(target);

    /* חלון הגדלה */
    var lb = el('dialog', 'lightbox');
    lb.innerHTML = '<div class="lb-inner"><div class="lb-head"><p class="lb-title"></p><button class="lb-close" type="button" aria-label="סגירה">×</button></div><div class="lb-stage"><img alt=""></div></div>';
    lb.querySelector('.lb-close').addEventListener('click', function () { close(lb); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(lb); });
    root.appendChild(lb);

    /* חלון המיקום */
    var pd = el('dialog', 'place-dialog');
    pd.innerHTML = '<div class="pd-inner"><div class="pd-head"><p class="pd-title"></p><button class="lb-close" type="button" aria-label="סגירה">×</button></div>' +
      '<div class="pd-body"></div><div class="pd-foot"><p class="pd-msg" aria-live="polite"></p><div class="pd-actions">' +
      '<button class="btn btn-primary" type="button" data-ok>אישור ובחירת המדור</button><button class="btn-text" type="button" data-cancel>ביטול</button></div></div></div>';
    root.appendChild(pd);
    var pdBody = pd.querySelector('.pd-body'), pdMsg = pd.querySelector('.pd-msg'), pdOk = pd.querySelector('[data-ok]');
    var cur = null; // { key, pos, v }
    pd.querySelector('.lb-close').addEventListener('click', function () { close(pd); });
    pd.querySelector('[data-cancel]').addEventListener('click', function () { close(pd); });
    pdOk.addEventListener('click', function () {
      if (!cur || !cur.pos) return;
      state.sections[cur.key] = cur.v ? { pos: cur.pos, v: cur.v } : { pos: cur.pos };
      close(pd); refresh(); onChange();
    });

    function drawDialog() {
      var s = byKey[cur.key], picks = others(state, cur.key), ev = P.evaluate(LAYOUT, cur.key, picks);
      pd.querySelector('.pd-title').textContent = 'איפה יהיה המדור "' + s.name + '"?';
      pdBody.innerHTML = '';
      var anyOpen = Object.keys(ev).some(function (id) { return ev[id].ok; });
      pdBody.appendChild(el('p', 'pd-intro', anyOpen ? 'לחצו על אחד המקומות הפנויים בסקיצה. המקומות המקווקווים פתוחים למדור הזה.'
        : 'כרגע אין מקום פנוי שמתאים למדור הזה. כדי לבחור בו, הסירו קודם מדור אחר מהמקום שמתאים לו.'));
      pdBody.appendChild(P.buildSketch({
        layout: LAYOUT, picks: picks, forKey: cur.key, current: cur.pos ? { pos: cur.pos, v: cur.v } : null,
        onPick: function (id) {
          cur.pos = id; cur.v = '';
          var vs = ev[id].variants;
          if (vs) { var first = vs.filter(function (v) { return v.ok; })[0]; cur.v = first ? first.id : ''; }
          drawDialog();
        }
      }));
      var vs = cur.pos && ev[cur.pos] && ev[cur.pos].variants;
      if (vs) {
        var fs = el('fieldset', 'pd-variants'); fs.appendChild(el('legend', '', 'איזו גרסה של המדור?'));
        vs.forEach(function (v) {
          var lab = el('label', 'pd-variant' + (v.ok ? '' : ' is-off'));
          var inp = el('input'); inp.type = 'radio'; inp.name = 'fsv'; inp.value = v.id; inp.checked = cur.v === v.id; inp.disabled = !v.ok;
          inp.addEventListener('change', function () { cur.v = v.id; drawDialog(); });
          var t = el('span', 'pd-variant-text'); t.appendChild(el('strong', '', v.label)); t.appendChild(document.createTextNode(' ' + v.hint));
          if (!v.ok) t.appendChild(el('em', '', v.reason));
          lab.appendChild(inp); lab.appendChild(t); fs.appendChild(lab);
        });
        pdBody.appendChild(fs);
      }
      var reasons = [];
      Object.keys(ev).forEach(function (id) { if (!ev[id].ok && ev[id].reason && !ev[id].generic && reasons.indexOf(ev[id].reason) < 0) reasons.push(ev[id].reason); });
      if (reasons.length) { var ul = el('ul', 'pd-why'); reasons.forEach(function (r) { ul.appendChild(el('li', '', r)); }); pdBody.appendChild(ul); }
      pdOk.disabled = !cur.pos;
      pdMsg.textContent = cur.pos ? 'בחרתם: ' + P.describePick(LAYOUT, cur.key, { pos: cur.pos, v: cur.v }) : 'עוד לא בחרתם מקום.';
    }

    function choose(key) {
      var p = state.sections[key];
      cur = { key: key, pos: p ? p.pos : '', v: p ? (p.v || '') : '' };
      drawDialog(); open(pd);
    }

    function card(s) {
      var picked = state.sections[s.key];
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
      if (picked) b.appendChild(el('p', 'sec-placeinfo', 'המקום שבחרתם: ' + P.describePick(LAYOUT, s.key, picked)));
      var a = el('div', 'sec-actions');
      var pick = el('button', 'btn ' + (picked ? 'btn-outline' : 'btn-navy') + ' btn-sm', picked ? 'שינוי המקום' : 'בחירה'); pick.type = 'button';
      pick.addEventListener('click', function () { choose(s.key); });
      a.appendChild(pick);
      if (picked) {
        var rm = el('button', 'btn-text', 'הסרה'); rm.type = 'button'; rm.setAttribute('aria-label', 'הסרת המדור ' + s.name);
        rm.addEventListener('click', function () {
          delete state.sections[s.key];
          if (state.contentTarget === s.key) state.contentTarget = '';
          refresh(); onChange();
        });
        a.appendChild(rm);
      }
      b.appendChild(a); c.appendChild(th); c.appendChild(b);
      return c;
    }

    function drawTarget() {
      target.innerHTML = '';
      var keys = Object.keys(state.sections).filter(function (k) { var c = P.classOf(k); return c !== 'small' && c !== 'smalltorah'; });
      if (!keys.length) return;
      if (state.contentTarget && keys.indexOf(state.contentTarget) < 0) state.contentTarget = '';
      target.appendChild(el('h3', 'fs-h', 'כשתשלחו לנו תכנים משלכם, במקום איזה מדור הם ייכנסו?'));
      target.appendChild(el('p', 'fs-hint', 'בשבוע שבו תשלחו לנו תמונות וסיפורים מהמשפחה, הם יופיעו במקום המדור שתבחרו כאן. בשבוע שלא תשלחו, המדור הרגיל יופיע כרגיל.'));
      var box = el('div', 'structure-choice fs-target-list'); box.setAttribute('role', 'radiogroup');
      keys.concat(['']).forEach(function (k) {
        var lab = el('label', 'structure-option');
        var inp = el('input'); inp.type = 'radio'; inp.name = 'fsTarget'; inp.value = k; inp.checked = (state.contentTarget || '') === k;
        inp.addEventListener('change', function () { state.contentTarget = k; onChange(); });
        var c = el('span', 'structure-card');
        c.appendChild(el('span', 'structure-name', k ? 'במקום "' + byKey[k].name + '"' : 'תבחרו אתם את המקום הכי מתאים'));
        c.appendChild(el('span', 'structure-hint', k ? P.describePick(LAYOUT, k, state.sections[k]) : 'נשבץ את התכנים שלכם במקום שבו הם ייראו הכי טוב.'));
        lab.appendChild(inp); lab.appendChild(c); box.appendChild(lab);
      });
      target.appendChild(box);
    }

    function refresh() {
      var n = Object.keys(state.sections).length;
      mineHint.textContent = n ? 'בחרתם ' + (n === 1 ? 'מדור אחד' : n + ' מדורים') + '. מקום שלא תבחרו לו מדור, נמלא אנחנו במדור שמתאים לו.'
        : 'עוד לא בחרתם מדורים. בחרו מדורים מהרשימה שלמטה, ולכל מדור קבעו את המקום שלו.';
      mineSketch.innerHTML = '';
      mineSketch.appendChild(P.buildSketch({ layout: LAYOUT, picks: state.sections, forKey: null }));
      grid.innerHTML = '';
      D.sections.forEach(function (s) { grid.appendChild(card(s)); });
      drawTarget();
    }
    refresh();
  }

  window.FamilySections = {
    mount: mount,
    count: function (state) { return Object.keys(state.sections || {}).length; },
    // תיאור קריא של הבחירה, לסיכום ולהודעות
    describe: function (state) {
      return Object.keys(state.sections || {}).map(function (k) {
        return { key: k, name: byKey[k] ? byKey[k].name : k, where: P.describePick(LAYOUT, k, state.sections[k]), pos: state.sections[k].pos, v: state.sections[k].v || '' };
      });
    },
    name: function (k) { return byKey[k] ? byKey[k].name : ''; }
  };
})();
