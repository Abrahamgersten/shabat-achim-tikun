/* האזור האישי של בית ספר: בחירת מדורים עם מיקום בעלון, כמו באתר בחירת המדורים הישן.
   אברהם, 31.12: "שיהיה יותר ונגיש בחירת מדורים חדשים כמו שיש בממשק הקודם, עם היכולת להגדיר איפה להכניס אותם בעלון.
   רק אין צורך לשאול את אותו המשתמש איזה עלון יש לו, עומד או שוכב, ואת הפרטים שלו".
   מחליף את window.FamilySections של המשפחות (שם אין מיקום). חוקי המיקום והסקיצה: placement.js, אותו קובץ של האתר הישן ושל דוד.
   סוג העלון (עומד או שוכב) מגיע מהרשומה של בית הספר (data.layout; school_area.py create --layout / layout).
   רק כשהוא חסר שם, שואלים פעם אחת, והתשובה עוברת לדוד עם הבחירה.
   state.sections = { key: {} | {pos, v} }; state.layout = 'landscape' | 'portrait' | '' */
(function () {
  'use strict';
  var D = window.SECTIONS_DATA, P = window.Placement, C = window.FAMILY || {};
  var MAX = C.MAX_SECTIONS || 4, T = C.SCHOOL_SECTIONS || {};
  var HIDE = C.SCHOOL_HIDDEN_SECTIONS || [];
  var LIST = D.sections.filter(function (s) { return HIDE.indexOf(s.key) < 0; });
  var byKey = {}; LIST.forEach(function (s) { byKey[s.key] = s; });
  var LKEY = 'sch-layout:' + (new URLSearchParams(location.search).get('f') || '').slice(0, 12);

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function keys(state) { return Object.keys(state.sections || {}).filter(function (k) { return byKey[k]; }); }
  function open(d) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
  function close(d) { if (d.close) d.close(); else d.removeAttribute('open'); }
  function countText(n) { return n === 1 ? 'מדור אחד' : n + ' מדורים'; }
  function layoutOf(state) {
    if (P.layouts.indexOf(state.layout) >= 0) return state.layout;
    var f = '';
    { try { f = localStorage.getItem(LKEY) || ''; } catch (e) { f = ''; } }
    state.layout = P.layouts.indexOf(f) >= 0 ? f : '';
    state.layoutAsked = !!state.layout;      // הגיע מהדפדפן ולא מהרשומה: בית הספר סימן בעצמו
    return state.layout;
  }
  function placeOf(state, k) { var p = state.sections[k]; return p && p.pos ? p : null; }
  function where(state, k) { var p = placeOf(state, k); return p && state.layout ? P.describePick(state.layout, k, p) : ''; }
  function picksOf(state, except) {
    var out = {}; keys(state).forEach(function (k) { var p = placeOf(state, k); if (k !== except && p) out[k] = p; }); return out;
  }

  function mount(root, state, onChange) {
    layoutOf(state);
    // ניקוי: רק מדורים מוכרים, עד MAX, ורק מיקומים שקיימים בסוג העלון הזה
    var ks = keys(state).slice(0, MAX), raw = {}, clean = {};
    ks.forEach(function (k) { raw[k] = state.sections[k]; });
    var ok = P.cleanPlaces(state.layout, ks, raw);
    ks.forEach(function (k) { clean[k] = ok[k] || {}; });
    state.sections = clean;
    root.innerHTML = '';

    var counter = el('p', 'fs-counter'); counter.setAttribute('role', 'status'); counter.setAttribute('aria-live', 'polite');
    var mine = el('section', 'ss-mine'); mine.setAttribute('aria-label', 'המדורים שבחרתם');
    var grid = el('div', 'sec-groups');
    root.appendChild(counter); root.appendChild(mine); root.appendChild(grid);

    var lb = el('dialog', 'lightbox');
    lb.innerHTML = '<div class="lb-inner"><div class="lb-head"><p class="lb-title"></p><button class="lb-close" type="button" aria-label="סגירה">×</button></div><div class="lb-stage"><img alt=""></div></div>';
    lb.querySelector('.lb-close').addEventListener('click', function () { close(lb); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(lb); });
    root.appendChild(lb);

    /* ---------- חלון המיקום: סקיצה של העלון, לוחצים על המקום ---------- */
    var pdEl = el('dialog', 'place-dialog'); pdEl.setAttribute('aria-labelledby', 'ssPdTitle');
    pdEl.innerHTML = '<div class="pd-inner"><div class="pd-head"><p class="pd-title" id="ssPdTitle"></p><button class="lb-close" type="button" data-x aria-label="סגירה">×</button></div>' +
      '<div class="pd-body"></div><div class="pd-foot"><p class="pd-msg" aria-live="polite"></p><div class="pd-actions">' +
      '<button class="btn btn-primary" type="button" data-ok></button><button class="btn-text" type="button" data-nopref></button><button class="btn-text" type="button" data-cancel>ביטול</button></div></div></div>';
    root.appendChild(pdEl);
    var pd = null, pdReturn = null;
    var pdTitle = pdEl.querySelector('.pd-title'), pdBody = pdEl.querySelector('.pd-body'), pdMsg = pdEl.querySelector('.pd-msg');
    var pdOk = pdEl.querySelector('[data-ok]'), pdNo = pdEl.querySelector('[data-nopref]');

    function openPlace(key, from) {
      var cur = placeOf(state, key), editing = !!state.sections[key];
      pd = { key: key, editing: editing, pos: cur ? cur.pos : '', v: cur && cur.v ? cur.v : '', step: state.layout ? 'place' : 'layout' };
      pdReturn = from || null;
      drawPlace(); open(pdEl); pdEl.querySelector('[data-x]').focus();
    }

    function drawPlace() {
      var s = byKey[pd.key];
      pdBody.innerHTML = ''; pdMsg.textContent = '';
      if (pd.step === 'layout') {      // רק כשסוג העלון לא רשום אצלנו
        pdTitle.textContent = 'איזה עלון יש לכם?';
        pdBody.appendChild(el('p', 'pd-intro', 'כדי להראות לכם את המקומות האפשריים בעלון, סמנו פעם אחת איזה עלון יש לבית הספר.'));
        var row = el('div', 'pd-layouts');
        P.layouts.forEach(function (id) {
          var b = el('button', 'pd-layout'); b.type = 'button';
          b.appendChild(P.miniIcon(id));
          b.appendChild(el('span', 'pd-layout-name', P.rules.layouts[id].label));
          b.appendChild(el('span', 'pd-layout-hint', P.rules.layouts[id].hint));
          b.addEventListener('click', function () {
            state.layout = id; state.layoutAsked = true;
            try { localStorage.setItem(LKEY, id); } catch (e) { /* private mode */ }
            pd.pos = ''; pd.v = ''; pd.step = 'place'; drawPlace();
          });
          row.appendChild(b);
        });
        pdBody.appendChild(row); pdOk.hidden = true; pdNo.hidden = true;
        return;
      }
      pdOk.hidden = false; pdNo.hidden = false;
      pdTitle.textContent = 'היכן למקם את ' + s.name + '?';
      var picks = picksOf(state, pd.key), ev = P.evaluate(state.layout, pd.key, picks);
      var anyOk = Object.keys(ev).some(function (id) { return ev[id].ok; }) || !!pd.pos;
      pdBody.appendChild(el('p', 'pd-intro', anyOk
        ? 'זו סקיצה פשוטה של העלון שלכם (' + P.layoutLabel(state.layout) + '). לחצו על המקום שבו תרצו שהמדור יופיע.'
        : 'אין כרגע מקום פנוי שמתאים למדור הזה. אפשר לבחור אותו בלי מיקום, או לפנות מקום של מדור אחר.'));
      pdBody.appendChild(P.buildSketch({
        layout: state.layout, picks: picks, forKey: pd.key, current: pd.pos ? { pos: pd.pos, v: pd.v } : null,
        onPick: function (id) {
          pd.pos = id;
          var vs = ev[id].variants;
          pd.v = vs ? (pd.v && vs.some(function (x) { return x.id === pd.v && x.ok; }) ? pd.v : '') : '';
          drawPlace();
          var z = pdBody.querySelector('[data-pos="' + id + '"]'); if (z) z.focus();
        }
      }));
      var legend = el('ul', 'sk-legend');
      [['is-open', 'מקום פנוי שאפשר לבחור'], ['is-current', 'המקום שבחרתם'], ['is-taken', 'תפוס במדור אחר שבחרתם'], ['is-auto', 'מתמלא אוטומטית'], ['is-off', 'לא מתאים למדור הזה']].forEach(function (x) {
        var li = el('li'); li.appendChild(el('span', 'sk-key ' + x[0])); li.appendChild(document.createTextNode(x[1])); legend.appendChild(li);
      });
      pdBody.appendChild(legend);
      var why = [];      // למה מקום לא פנוי: במסך מגע אין רמז צף
      Object.keys(ev).forEach(function (id) {
        var r = ev[id];
        if (!r.ok && r.reason && pd.pos !== id && !r.generic && r.reason.indexOf('תפוס') !== 0) why.push(P.positionName(state.layout, id) + ': ' + r.reason + '.');
      });
      if (why.length) { var w = el('ul', 'pd-why'); why.forEach(function (t) { w.appendChild(el('li', null, t)); }); pdBody.appendChild(w); }
      var needV = !!(pd.pos && ev[pd.pos] && ev[pd.pos].variants);
      if (needV) {
        var box = el('fieldset', 'pd-variants');
        box.appendChild(el('legend', null, 'איזו גרסה של ' + s.name + '?'));
        ev[pd.pos].variants.forEach(function (v) {
          var lab = el('label', 'pd-variant' + (v.ok ? '' : ' is-off'));
          var inp = el('input'); inp.type = 'radio'; inp.name = 'ssPdVariant'; inp.value = v.id; inp.disabled = !v.ok; inp.checked = pd.v === v.id;
          inp.addEventListener('change', function () { pd.v = v.id; drawPlace(); });
          var t = el('span', 'pd-variant-text');
          t.appendChild(el('strong', null, v.label)); t.appendChild(el('span', null, ' - ' + v.hint));
          if (!v.ok) t.appendChild(el('em', null, v.reason));
          lab.appendChild(inp); lab.appendChild(t); box.appendChild(lab);
        });
        pdBody.appendChild(box);
      }
      if (pd.pos) {
        var extra = '';
        if (state.layout === 'landscape' && pd.pos === 'L3' && pd.key === 'misaviv') extra = ' שאלות הדיון של מסביב לשולחן ימלאו באופן אוטומטי את המדור הקטן (עמוד 2, בצד שמאל למעלה).';
        if (state.layout === 'landscape' && pd.pos === 'L3' && pd.key !== 'misaviv' && pd.v !== 'long') extra = ' בתחתית המדור הגדול יישאר מקום פנוי, ואפשר לשבץ בו מלתא דבדיחותא או חידות בתמונות.';
        pdMsg.textContent = 'נבחר: ' + P.describePick(state.layout, pd.key, { pos: pd.pos, v: pd.v }) + '.' + extra;
      } else if (anyOk) pdMsg.textContent = 'עדיין לא בחרתם מקום.';
      pdOk.disabled = !pd.pos || (needV && !pd.v);
      pdOk.textContent = pd.editing ? 'שמירת המיקום' : 'אישור ובחירת המדור';
      pdNo.textContent = pd.editing ? 'בלי העדפת מיקום' : 'בחירה בלי להעדיף מיקום';
    }

    function commit(withPos) {
      if (!state.sections[pd.key] && keys(state).length >= MAX) { close(pdEl); return; }
      state.sections[pd.key] = withPos && pd.pos ? (pd.v ? { pos: pd.pos, v: pd.v } : { pos: pd.pos }) : {};
      var k = pd.key;
      close(pdEl); refresh(); onChange();
      var back = mine.querySelector('[data-place="' + k + '"]'); if (back) { pdReturn = null; back.focus({ preventScroll: true }); }
    }
    pdOk.addEventListener('click', function () { if (!pdOk.disabled) commit(true); });
    pdNo.addEventListener('click', function () { commit(false); });
    pdEl.querySelector('[data-cancel]').addEventListener('click', function () { close(pdEl); });
    pdEl.querySelector('[data-x]').addEventListener('click', function () { close(pdEl); });
    pdEl.addEventListener('click', function (e) { if (e.target === pdEl) close(pdEl); });
    pdEl.addEventListener('close', function () { if (pdReturn && document.contains(pdReturn)) pdReturn.focus(); });

    /* ---------- המדורים שנבחרו: שם, מיקום, שינוי מיקום, הסרה, וסקיצה של כל העלון ---------- */
    function drawMine() {
      mine.innerHTML = '';
      var ks = keys(state);
      if (!ks.length) return;
      mine.appendChild(el('h3', 'fs-h', 'המדורים שבחרתם'));
      var ul = el('ul', 'ss-list');
      ks.forEach(function (k) {
        var li = el('li', 'ss-item'), t = el('div', 'ss-item-t'), w = where(state, k);
        t.appendChild(el('span', 'ss-name', byKey[k].name));
        t.appendChild(el('span', 'ss-where' + (w ? '' : ' is-none'), w ? 'מיקום: ' + w : 'בלי העדפת מיקום. נשבץ אותו במקום המתאים.'));
        var a = el('div', 'ss-item-a');
        var b1 = el('button', 'btn btn-outline btn-sm', w ? 'שינוי המיקום' : 'בחירת מיקום'); b1.type = 'button'; b1.setAttribute('data-place', k);
        b1.setAttribute('aria-label', (w ? 'שינוי המיקום של ' : 'בחירת מיקום למדור ') + byKey[k].name);
        b1.addEventListener('click', function () { openPlace(k, b1); });
        var b2 = el('button', 'btn-text', 'הסרה'); b2.type = 'button'; b2.setAttribute('aria-label', 'הסרת המדור ' + byKey[k].name);
        b2.addEventListener('click', function () { delete state.sections[k]; refresh(); onChange(); });
        a.appendChild(b1); a.appendChild(b2); li.appendChild(t); li.appendChild(a); ul.appendChild(li);
      });
      mine.appendChild(ul);
      var picks = picksOf(state, null);
      if (state.layout && Object.keys(picks).length) {
        var det = el('details', 'ss-sketch'), sum = el('summary', null, 'כך המדורים מסודרים בעלון');
        det.appendChild(sum); det.appendChild(P.buildSketch({ layout: state.layout, picks: picks }));
        var fills = P.autoFills(state.layout, picks);
        Object.keys(fills).forEach(function (pos) { det.appendChild(el('p', 'sec-note', P.positionName(state.layout, pos) + ': ' + fills[pos] + ' (אוטומטי).')); });
        mine.appendChild(det);
      }
    }

    function card(s) {
      var picked = !!state.sections[s.key], full = keys(state).length >= MAX;
      var c = el('article', 'sec-card' + (picked ? ' is-picked' : ''));
      var th = el('button', 'sec-thumb'); th.type = 'button'; th.setAttribute('aria-label', 'הגדלת הדוגמה של ' + s.name);
      var img = el('img'); img.src = '../mishpacha/assets/sections/' + s.imgs[0] + '.webp'; img.alt = 'דוגמה למדור ' + s.name; img.loading = 'lazy';
      if (s.sizes && s.sizes[0]) { img.width = s.sizes[0][0]; img.height = s.sizes[0][1]; if (s.sizes[0][0] > s.sizes[0][1] * 1.3) th.classList.add('is-wide'); }
      th.appendChild(img);
      th.addEventListener('click', function () {
        lb.querySelector('.lb-title').textContent = s.name; lb.querySelector('img').src = img.src; lb.querySelector('img').alt = img.alt; open(lb);
      });
      var b = el('div', 'sec-body');
      b.appendChild(el('h4', 'sec-name', s.name));
      b.appendChild(el('p', 'sec-desc', s.desc));
      if (picked) { var w = where(state, s.key); b.appendChild(el('p', 'sec-note', w ? 'מיקום: ' + w : 'בלי העדפת מיקום')); }
      var a = el('div', 'sec-actions');
      var btn = el('button', 'btn btn-sm ' + (picked ? 'btn-outline' : 'btn-navy'), picked ? 'בחרתם. להסרה לחצו כאן' : 'בחירה ומיקום בעלון'); btn.type = 'button';
      btn.setAttribute('aria-pressed', picked ? 'true' : 'false'); btn.setAttribute('aria-label', (picked ? 'הסרת המדור ' : 'בחירת המדור ') + s.name);
      if (!picked && full) { btn.disabled = true; btn.textContent = 'כבר בחרתם ' + MAX + ' מדורים'; }
      btn.addEventListener('click', function () {
        if (state.sections[s.key]) { delete state.sections[s.key]; refresh(); onChange(); }
        else if (keys(state).length < MAX) openPlace(s.key, btn);
      });
      a.appendChild(btn); b.appendChild(a); c.appendChild(th); c.appendChild(b);
      return c;
    }

    function refresh() {
      var n = keys(state).length;
      counter.textContent = !n ? 'אפשר לבחור עד ' + MAX + ' מדורים, ולקבוע לכל אחד את המקום שלו בעלון. עוד לא בחרתם.'
        : n < MAX ? 'בחרתם ' + countText(n) + ' מתוך ' + MAX + '.'
          : 'בחרתם ' + MAX + ' מדורים. כדי להחליף מדור, הסירו קודם אחד מהם.';
      counter.classList.toggle('is-full', n >= MAX);
      drawMine();
      grid.innerHTML = '';
      var groups = C.SECTION_GROUPS || [], seen = {};
      groups.concat([{ name: 'עוד מדורים', keys: null }]).forEach(function (g) {
        var items = LIST.filter(function (s) { return g.keys ? g.keys.indexOf(s.key) >= 0 : !seen[s.key]; });
        if (!items.length) return;
        var sec = el('section', 'sec-group'), h = el('h3', 'sec-group-h', g.name);
        h.id = 'secg-' + Math.random().toString(36).slice(2, 8); sec.setAttribute('aria-labelledby', h.id);
        var gg = el('div', 'sec-grid sec-grid-all');
        items.forEach(function (s) { seen[s.key] = 1; gg.appendChild(card(s)); });
        sec.appendChild(h); sec.appendChild(gg); grid.appendChild(sec);
      });
      homeCard(state);
    }
    refresh();
  }

  /* ---------- כרטיס בולט בבית העלון: המדורים שלכם, וכפתור לבחירה ---------- */
  function homeCard(state) {
    var home = document.getElementById('vHome'), hero = home && home.querySelector('.hm-hero');
    if (!hero) return;
    var c = document.getElementById('ssHome');
    if (!c) {
      c = el('section', 'home-card ss-home'); c.id = 'ssHome'; c.setAttribute('aria-labelledby', 'ssHomeT');
      hero.parentNode.insertBefore(c, hero.nextSibling);
    }
    c.innerHTML = '';
    var ks = keys(state);
    var h = el('h2', null, T.homeTitle || 'המדורים של העלון שלכם'); h.id = 'ssHomeT'; c.appendChild(h);
    if (ks.length) {
      var ul = el('ul', 'ss-chips');
      ks.forEach(function (k) {
        var li = el('li'), w = where(state, k);
        li.appendChild(el('strong', null, byKey[k].name));
        if (w) li.appendChild(el('span', null, w));
        ul.appendChild(li);
      });
      c.appendChild(ul);
    } else c.appendChild(el('p', 'fam-help', T.homeEmpty || 'בוחרים עד ארבעה מדורים מתוך הקטלוג, רואים דוגמה של כל מדור, וקובעים איפה כל אחד יופיע בעלון.'));
    var a = el('a', 'btn btn-navy', ks.length ? (T.homeChange || 'החלפת מדורים ושינוי מיקום') : (T.homePick || 'בחירת מדורים לעלון')); a.href = '#sections';
    c.appendChild(a);
  }

  window.FamilySections = {
    mount: mount,
    count: function (state) { return keys(state).length; },
    sheets: function () { return 0; }, max: function () { return MAX; }, sheetPrice: function () { return 0; },
    // נשלח לדוד: שם המדור, המיקום במילים, והמיקום במזהים של placement_rules.json. השורה הראשונה: סוג העלון
    describe: function (state) {
      var out = keys(state).map(function (k) {
        var p = placeOf(state, k), o = { key: k, name: byKey[k].name, where: where(state, k) || 'בלי העדפת מיקום' };
        if (p) { o.pos = p.pos; if (p.v) o.v = p.v; }
        return o;
      });
      if (state.layout) out.unshift({ key: '_layout', name: 'סוג העלון', where: P.layoutLabel(state.layout) + (state.layoutAsked ? ' (בית הספר סימן באזור האישי)' : ''), layout: state.layout });
      return out;
    },
    name: function (k) { return byKey[k] ? byKey[k].name : ''; }
  };
})();
