/* עלון משפחתי - מילוי התכנים של השבוע באזור האישי (אברהם 19.12: "משחקי וכייפי למלא", "כפאר היצירה").
   ארבע דרכים, ואפשר לשלב ביניהן: שאלת השבוע (שאלה אחת לכל המשפחות), שאלות מנחות (שאלה אחת בכל פעם),
   ריאיון עם בן משפחה מתוך סקיצות, וכתיבה חופשית עם תמונות. משמאל (במחשב) או מתחת (בטלפון) רואים את המדור מתמלא.
   מה שנשלח לשרת: text = הכול כטקסט (כל שורה פסקה בעלון), free = הכתיבה החופשית, parts = המבנה המלא בשביל דוד.
   כל הנוסחים והשאלות ב-config.js. במצב "בית" (משפחה מורחבת) יש פחות שאלות ומגבלת מילים ותמונות. */
(function () {
  'use strict';
  var C = window.FAMILY;
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function btn(cls, text) { var b = el('button', cls, text); b.type = 'button'; return b; }
  function words(t) { t = (t || '').trim(); return t ? t.split(/\s+/).length : 0; }
  function count(n) { return n === 1 ? 'תמונה אחת' : n + ' תמונות'; }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // תחילת השבוע של העלון: מוצאי שבת (שבת 18:00 UTC), כמו בשרת. השבת של העלון: שבוע אחרי
  function weekStart() { var d = new Date(); d.setUTCMinutes(0, 0, 0); while (!(d.getUTCDay() === 6 && d.getUTCHours() === 18)) d.setUTCHours(d.getUTCHours() - 1); return d; }
  function shabbat() { var d = weekStart(); d.setUTCDate(d.getUTCDate() + 7); return d.toISOString().slice(0, 10); }
  function weeklyQuestion() {
    var s = shabbat();
    if (C.weekly[s]) return C.weekly[s];
    var n = Math.floor(Date.parse(s) / (7 * 864e5));
    return C.weeklyFallback[n % C.weeklyFallback.length];
  }

  function mount(ctx) {
    var fam = ctx.fam, house = ctx.house, extended = !!house || fam.track === 'extended';
    var Q = extended ? C.guidedHouse : C.guided;
    var showInterviews = !house && (C.INTERVIEWS_LIVE || /[?&]preview=1/.test(location.search));
    var maxWords = extended ? C.HOUSE_MAX_WORDS : 0;
    var DRAFT = 'fam-leaflet:draft:' + ctx.token.slice(-10);
    var S = { free: '', notes: '', guided: {}, weekly: [], interview: null };
    var photos = [], sent = null, seq = 0, view = 'hub', shown = {}, now = {}, painted = false;
    var WQ = weeklyQuestion(), PAR = C.parashot[shabbat()] || '';

    /* ---------- הטקסט שנכנס לעלון ---------- */
    function sketchOf(id) { return C.interviews.filter(function (s) { return s.id === id; })[0] || null; }
    function heading(q) { return /[?:]$/.test(q) ? q : q + ':'; }
    function interviewLines() {
      var iv = S.interview, sk = iv && sketchOf(iv.sketch), out = [];
      if (!sk || !(iv.a || []).some(function (x) { return (x || '').trim(); })) return out;
      var who = ((iv.rel ? iv.rel + ' ' : '') + (iv.name || '')).trim();
      if (sk.legend) {
        out.push('אמת או אגדה' + (who ? ' עם ' + who : '') + ': אחד הסיפורים לא קרה באמת. נחשו איזה!');
        iv.a.forEach(function (a, i) { if ((a || '').trim()) out.push((i + 1) + '. ' + a.trim()); });
        if (iv.legendFalse) out.push('התשובה: סיפור ' + iv.legendFalse + ' לא קרה באמת.');
      } else {
        out.push(sk.name + (who ? ': ריאיון עם ' + who : ''));
        sk.q.forEach(function (q, i) { var a = (iv.a[i] || '').trim(); if (a) { out.push('ש: ' + q); out.push('ת: ' + a); } });
      }
      if ((iv.by || '').trim()) out.push('ריאיינו: ' + iv.by.trim());
      return out;
    }
    function compose() {
      var L = [];
      Q.forEach(function (q) {
        var a = (S.guided[q.id] || '').trim(); if (!a) return;
        if (!extended) L.push(heading(q.q));
        a.split(/\n+/).forEach(function (p) { if (p.trim()) L.push(p.trim()); });
      });
      S.free.split(/\n+/).forEach(function (p) { if (p.trim()) L.push(p.trim()); });
      var ans = S.weekly.filter(function (w) { return (w.text || '').trim(); });
      if (ans.length) {
        L.push('שאלת השבוע: ' + WQ);
        ans.forEach(function (w) { L.push((w.name || '').trim() ? w.name.trim() + ': ' + w.text.trim() : w.text.trim()); });
      }
      return L.concat(interviewLines()).join('\n');
    }
    function parts() {
      var sk = S.interview && sketchOf(S.interview.sketch);
      return {
        v: 1, shabbat: shabbat(), parasha: PAR,
        guided: Q.filter(function (q) { return (S.guided[q.id] || '').trim(); }).map(function (q) { return { id: q.id, q: q.q, a: S.guided[q.id].trim() }; }),
        weekly: { q: WQ, answers: S.weekly.filter(function (w) { return (w.text || '').trim(); }).map(function (w) { return { name: (w.name || '').trim(), text: w.text.trim() }; }) },
        interview: sk && interviewLines().length ? { sketch: sk.id, sketchName: sk.name, legend: !!sk.legend, name: (S.interview.name || '').trim(), rel: S.interview.rel || '', by: (S.interview.by || '').trim(),
          qa: sk.q.map(function (q, i) { return { q: q, a: (S.interview.a[i] || '').trim() }; }).filter(function (x) { return x.a; }), legendFalse: S.interview.legendFalse || 0 } : null
      };
    }
    function maxPhotos() { var m = C.photoLimit(words(compose())); return extended ? Math.min(m, C.HOUSE_MAX_PHOTOS) : m; }
    function overWords() { return maxWords ? words(compose()) - maxWords : 0; }

    /* ---------- טיוטה במכשיר: מה שהתחילו למלא לא הולך לאיבוד ---------- */
    function saveDraft() { try { localStorage.setItem(DRAFT, JSON.stringify({ wk: weekStart().toISOString(), free: S.free, notes: S.notes, guided: S.guided, weekly: S.weekly, interview: S.interview })); } catch (e) {} }
    function readDraft() { try { var d = JSON.parse(localStorage.getItem(DRAFT) || 'null'); return d && d.wk === weekStart().toISOString() ? d : null; } catch (e) { return null; } }
    function dropDraft() { try { localStorage.removeItem(DRAFT); } catch (e) {} }

    /* ---------- טעינת מה שכבר נשלח השבוע ---------- */
    function load(w) {
      photos.forEach(function (p) { if (!p.path) URL.revokeObjectURL(p.url); });
      photos = []; sent = w || null;
      S = { free: '', notes: '', guided: {}, weekly: [], interview: null };
      if (w) {
        var P = w.parts || null;
        S.free = P ? (w.free || '') : (w.free || w.text || '');
        if (P) {
          (P.guided || []).forEach(function (g) { S.guided[g.id] = g.a; });
          S.weekly = ((P.weekly && P.weekly.answers) || []).map(function (a) { return { name: a.name, text: a.text }; });
          if (P.interview) {
            var sk = sketchOf(P.interview.sketch), a = [];
            if (sk) sk.q.forEach(function (q, i) { var f = (P.interview.qa || []).filter(function (x) { return x.q === q; })[0]; a[i] = f ? f.a : ''; });
            S.interview = { sketch: P.interview.sketch, name: P.interview.name, rel: P.interview.rel, by: P.interview.by, a: a, legendFalse: P.interview.legendFalse || 0 };
          }
        }
        var joined = {};
        (w.photoGroups || []).forEach(function (g) { g.slice(1).forEach(function (n) { joined[n] = true; }); });
        w.photos.forEach(function (p, i) { photos.push({ id: ++seq, path: p.path, url: p.url, cap: p.caption || '', same: !!joined[i + 1] }); });
      }
      var d = readDraft();
      if (d && JSON.stringify([d.free, d.guided, d.weekly, d.interview]) !== JSON.stringify([S.free, S.guided, S.weekly, S.interview])) {
        S.free = d.free || ''; S.notes = d.notes || ''; S.guided = d.guided || {}; S.weekly = d.weekly || []; S.interview = d.interview || null;
        $('cDraft').hidden = false;
      }
      var n = photos.length, has = !w ? '' : w.text ? (n ? 'טקסט ו' + (n === 1 ? 'תמונה אחת' : '-' + n + ' תמונות') : 'טקסט, בלי תמונות') : (n === 1 ? 'תמונה אחת, בלי טקסט' : n + ' תמונות, בלי טקסט');
      $('cSent').textContent = w ? 'השבוע כבר שלחתם לנו ' + has + '. הכול מופיע כאן, ואפשר להוסיף, לשנות ולשלוח שוב. נכין את העלון מחדש עם הכול.' : '';
      $('cSent').hidden = !w;
      $('cSend').dataset.label = w ? 'שליחת התוספת לעלון' : 'שליחת התכנים לעלון';
      if (!$('cSend').disabled) $('cSend').textContent = $('cSend').dataset.label;
      painted = false;
      $('cText').value = S.free; $('cNotes').value = S.notes;
      renderPhotos(); paint();
    }
    function same() {
      if (!sent || compose().trim() !== (sent.text || '').trim() || photos.length !== sent.photos.length) return false;
      return JSON.stringify(groups()) === JSON.stringify(sent.photoGroups || []) && photos.every(function (p, i) { return p.path === sent.photos[i].path && (p.same ? '' : p.cap.trim()) === (sent.photos[i].caption || ''); });
    }
    function changed() { saveDraft(); paint(); }

    /* ---------- המדור מתמלא (התצוגה) ---------- */
    // בלוק שמופיע בפעם הראשונה (תשובה ראשונה לשאלה, תמונה ראשונה) נכנס בתנועה קטנה. בהקלדה הוא לא זז
    function block(key, cls) { var b = el('div', 'sh-block ' + (cls || '')); now[key] = true; if (painted && !shown[key] && !reduce) b.classList.add('is-new'); return b; }
    function paint() {
      var sh = $('sheet'); sh.innerHTML = ''; now = {};
      sh.appendChild(el('p', 'sh-title', house ? 'מבית ' + house.name : 'המדור של משפחת ' + (fam.lastName || '')));
      var any = false;
      Q.forEach(function (q) {
        var a = (S.guided[q.id] || '').trim(); if (!a) return; any = true;
        var b = block('g:' + q.id); if (!extended) b.appendChild(el('p', 'sh-q', q.q)); b.appendChild(el('p', 'sh-a', a)); sh.appendChild(b);
      });
      if (S.free.trim()) { any = true; var f = block('free'); f.appendChild(el('p', 'sh-a', S.free.trim())); sh.appendChild(f); }
      var ans = S.weekly.filter(function (w) { return (w.text || '').trim(); });
      if (ans.length) {
        any = true; var wb = block('weekly', 'sh-weekly'); wb.appendChild(el('p', 'sh-q', 'שאלת השבוע: ' + WQ));
        ans.forEach(function (w) { var p = el('p', 'sh-a'); if ((w.name || '').trim()) p.appendChild(el('strong', '', w.name.trim() + ': ')); p.appendChild(document.createTextNode(w.text.trim())); wb.appendChild(p); });
        sh.appendChild(wb);
      }
      var iv = interviewLines();
      if (iv.length) { any = true; var ib = block('interview', 'sh-interview'); ib.appendChild(el('p', 'sh-q', iv[0])); iv.slice(1).forEach(function (l) { ib.appendChild(el('p', 'sh-a', l)); }); sh.appendChild(ib); }
      if (photos.length) {
        any = true; var g = block('photos', 'sh-photos');
        photos.forEach(function (p, i) { var im = el('img'); im.src = p.url; im.alt = 'תמונה ' + (i + 1); g.appendChild(im); });
        sh.appendChild(g);
      }
      if (!any) sh.appendChild(el('p', 'sh-empty', 'עוד לא הוספתם כלום. מה שתכתבו יופיע כאן, כמו שזה ייכנס לעלון.'));
      shown = now; painted = true;
      var w = words(compose()), M = maxPhotos(), ow = overWords();
      $('sheetMeta').textContent = (w ? (w === 1 ? 'מילה אחת' : w + ' מילים') : 'בלי טקסט') + (maxWords ? ' מתוך ' + maxWords : '') + ', ' + (photos.length ? count(photos.length) + ' מתוך ' + M : 'מקום ל-' + count(M));
      $('sheetMeta').classList.toggle('over', ow > 0 || photos.length > M);
      hubStates(); limit();
    }

    /* ---------- המרכז: ארבע הדרכים ---------- */
    function hubStates() {
      var g = Q.filter(function (q) { return (S.guided[q.id] || '').trim(); }).length;
      $('guidedState').textContent = g ? 'ענינו על ' + g + ' מתוך ' + Q.length : '';
      var w = S.weekly.filter(function (x) { return (x.text || '').trim(); }).length;
      $('weeklyState').textContent = w ? (w === 1 ? 'תשובה אחת' : w + ' תשובות') : '';
      var iv = S.interview && sketchOf(S.interview.sketch), ia = iv ? S.interview.a.filter(function (x) { return (x || '').trim(); }).length : 0;
      $('interviewState').textContent = ia ? iv.name + ', ' + (ia === 1 ? 'תשובה אחת' : ia + ' תשובות') : '';
      var t = words(S.free);
      $('freeState').textContent = (t ? 'טקסט' : '') + (t && photos.length ? ' ו' : '') + (photos.length ? (photos.length === 1 ? 'תמונה אחת' : (t ? '-' : '') + photos.length + ' תמונות') : '');
      [['goGuided', 'guidedState'], ['goWeekly', 'weeklyState'], ['goInterview', 'interviewState'], ['goFree', 'freeState']].forEach(function (x) { $(x[0]).classList.toggle('has', !!$(x[1]).textContent); });
    }
    function go(v, focus) {
      view = v;
      ['hub', 'guided', 'weekly', 'interview', 'free'].forEach(function (k) { $(k === 'hub' ? 'cHub' : 'f' + k[0].toUpperCase() + k.slice(1)).hidden = k !== v; });
      if (v === 'guided') guided.open();
      if (v === 'weekly') weekly.open();
      if (v === 'interview') interview.open();
      var target = v === 'hub' ? $('cHub') : $('f' + v[0].toUpperCase() + v.slice(1));
      if (focus !== false) {
        var h = target.querySelector('h3, [data-focus]'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
        var top = $('p-content').getBoundingClientRect().top;
        if (top < 0 || top > window.innerHeight * 0.6) $('cWork').scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
      }
    }

    /* ---------- מנגנון "שאלה אחת בכל פעם" (שאלות מנחות וריאיון) ---------- */
    // o: { box, list:[{q,help,starters,photo}], get(i), set(i,v), title, onDone(), doneText, before? }
    function stepper(o) {
      var i = 0;
      function draw(dir) {
        var box = o.box; box.innerHTML = '';
        var top = el('div', 'st-top'), back = btn('btn-text', 'חזרה לכל האפשרויות');
        back.addEventListener('click', function () { go('hub'); });
        top.appendChild(back); top.appendChild(el('span', 'st-count', 'שאלה ' + (i + 1) + ' מתוך ' + o.list.length));
        box.appendChild(top);
        var dots = el('ol', 'st-dots'); dots.setAttribute('aria-hidden', 'true');
        o.list.forEach(function (q, k) { dots.appendChild(el('li', k === i ? 'cur' : (o.get(k) || '').trim() ? 'done' : '')); });
        box.appendChild(dots);
        var q = o.list[i], card = el('div', 'st-card' + (dir && !reduce ? ' in-' + dir : ''));
        if (o.title) card.appendChild(el('p', 'st-kicker', o.title));
        var h = el('h3', 'st-q', q.q); h.tabIndex = -1; card.appendChild(h);
        if (q.help) card.appendChild(el('p', 'fam-help', q.help));
        var id = 'st_' + Math.random().toString(36).slice(2, 8), ta = el('textarea'); ta.id = id; ta.rows = 4; ta.value = o.get(i) || '';
        var lab = el('label', 'visually-hidden', 'התשובה שלכם לשאלה: ' + q.q); lab.htmlFor = id;
        if (q.starters && q.starters.length) {
          var ch = el('div', 'st-starters'); ch.appendChild(el('span', 'st-starters-h', 'אפשר להתחיל כך:'));
          q.starters.forEach(function (s) {
            var b = btn('chip', s.trim() + '...');
            b.addEventListener('click', function () { var v = ta.value.trim(); ta.value = (v ? v + '\n' : '') + s; ta.dispatchEvent(new Event('input')); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); });
            ch.appendChild(b);
          });
          card.appendChild(ch);
        }
        card.appendChild(lab); card.appendChild(ta);
        ta.addEventListener('input', function () { o.set(i, ta.value); changed(); });
        if (q.photo !== false) card.appendChild(photoForStep(q, function () { return ta.value; }, function () { draw(); }));
        var praise = el('p', 'st-praise'); praise.setAttribute('role', 'status'); card.appendChild(praise);
        if (o.praise) { praise.textContent = o.praise; o.praise = ''; }
        box.appendChild(card);
        var nav = el('div', 'st-nav'), prev = btn('btn btn-outline', 'לשאלה הקודמת'), skip = btn('btn-text', 'דילוג על השאלה'), last = i === o.list.length - 1;
        var next = btn('btn btn-primary', last ? 'סיימנו' : 'לשאלה הבאה');
        prev.hidden = i === 0;
        prev.addEventListener('click', function () { i -= 1; draw('back'); focusQ(); });
        skip.addEventListener('click', function () { if (last) { o.onDone(); } else { i += 1; draw('next'); focusQ(); } });
        next.addEventListener('click', function () {
          if (ta.value.trim()) o.praise = C.praise[Math.floor(Math.random() * C.praise.length)] + '.';
          if (last) { o.onDone(); return; }
          i += 1; draw('next'); focusQ();
        });
        skip.hidden = last;
        nav.appendChild(prev); nav.appendChild(skip); nav.appendChild(next); box.appendChild(nav);
      }
      function focusQ() { var h = o.box.querySelector('.st-q'); if (h) h.focus({ preventScroll: true }); }
      return { open: function (k) { i = Math.max(0, Math.min(k || 0, o.list.length - 1)); draw(); }, redraw: function () { draw(); } };
    }
    // תמונה לכל שאלה (אברהם 20.12: "בכל אחת מהשאלות יש אפשרות לשלב גם תמונה"): הכותרת מוצעת מהתשובה, after מצייר שוב את השאלה עם התמונה
    var stepPick = null;
    function photoForStep(q, answer, after) {
      var wrap = el('div', 'st-photo'), b = btn('btn btn-outline', 'הוספת תמונה לתשובה'), mine = el('div', 'st-thumbs');
      photos.filter(function (p) { return p.step === q.id; }).forEach(function (p) { var im = el('img'); im.src = p.url; im.alt = 'תמונה שצירפתם לשאלה הזו'; mine.appendChild(im); });
      b.addEventListener('click', function () {
        if (photos.length >= maxPhotos()) { wrap.querySelector('.st-photo-note').textContent = 'אין עוד מקום לתמונות במדור. אפשר להסיר תמונה בכתיבה החופשית, או לקצר את הטקסט.'; return; }
        stepPick = { step: q.id, cap: answer().trim().split(/\s+/).slice(0, 12).join(' '), after: after, view: view }; $('file').click();
      });
      wrap.appendChild(b); wrap.appendChild(mine); wrap.appendChild(el('p', 'fam-help st-photo-note'));
      return wrap;
    }

    /* ---------- שאלות מנחות ---------- */
    var guided = (function () {
      var s = stepper({ box: $('fGuided'), list: Q, title: extended ? 'כמה שאלות קצרות מהבית שלכם' : 'שאלה אחת בכל פעם. אפשר לדלג על כל שאלה',
        get: function (k) { return S.guided[Q[k].id]; }, set: function (k, v) { S.guided[Q[k].id] = v; }, key: function (k) { return 'g:' + Q[k].id; },
        onDone: function () { done('guided'); } });
      return { open: function () { var k = 0; while (k < Q.length - 1 && (S.guided[Q[k].id] || '').trim()) k++; s.open(k); } };
    })();

    /* ---------- סיום של דרך: מה נכנס, ומה עכשיו ---------- */
    function done(from) {
      go('hub', false);
      var n = $('cDone'); n.hidden = false;
      $('cDoneText').textContent = overWords() > 0 ? 'יש יותר מדי מילים למדור שלכם. אפשר לקצר באחת התשובות, ואז לשלוח.'
        : 'כל הכבוד! כך זה ייכנס לעלון. אפשר להוסיף עוד משהו, או לשלוח עכשיו.';
      if (window.matchMedia('(min-width: 900px)').matches) $('cDone').scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
      else $('cWork').scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
      $('cDoneSend').focus({ preventScroll: true });
    }

    /* ---------- שאלת השבוע ---------- */
    var weekly = (function () {
      var box = $('fWeekly');
      function draw() {
        box.innerHTML = '';
        var top = el('div', 'st-top'), back = btn('btn-text', 'חזרה לכל האפשרויות'); back.addEventListener('click', function () { go('hub'); });
        top.appendChild(back); box.appendChild(top);
        var card = el('div', 'st-card wk-card');
        card.appendChild(el('p', 'st-kicker', 'שאלת השבוע' + (PAR ? ', פרשת ' + PAR : '') + '. אותה שאלה בכל המשפחות'));
        var h = el('h3', 'st-q wk-q', WQ); h.tabIndex = -1; card.appendChild(h);
        card.appendChild(el('p', 'fam-help', extended ? 'מי מהבית שלכם רוצה לענות? כותבים את השם ואת התשובה.' : 'כל אחד במשפחה יכול לענות, גם הקטנים. כותבים את השם ואת התשובה, והתשובות ייכנסו לעלון.'));
        if (!S.weekly.length) S.weekly.push({ name: '', text: '' });
        var list = el('div', 'wk-list');
        S.weekly.forEach(function (w, k) {
          var row = el('div', 'wk-row'), idn = 'wkn' + k, ida = 'wka' + k;
          var f1 = el('div', 'field'), l1 = el('label', '', 'מי עונה?'); l1.htmlFor = idn; var n = el('input'); n.id = idn; n.type = 'text'; n.value = w.name || ''; n.autocomplete = 'off';
          n.addEventListener('input', function () { w.name = n.value; changed(); });
          f1.appendChild(l1); f1.appendChild(n);
          var f2 = el('div', 'field'), l2 = el('label', '', 'התשובה'); l2.htmlFor = ida; var a = el('textarea'); a.id = ida; a.rows = 2; a.value = w.text || '';
          a.addEventListener('input', function () { w.text = a.value; changed(); });
          f2.appendChild(l2); f2.appendChild(a);
          row.appendChild(f1); row.appendChild(f2);
          if (S.weekly.length > 1) { var del = btn('btn-text wk-del', 'הסרת התשובה הזו'); del.addEventListener('click', function () { S.weekly.splice(k, 1); changed(); draw(); }); row.appendChild(del); }
          list.appendChild(row);
        });
        card.appendChild(list);
        var add = btn('btn btn-outline', 'הוספת תשובה של עוד מישהו');
        add.addEventListener('click', function () { S.weekly.push({ name: '', text: '' }); draw(); var ins = box.querySelectorAll('.wk-row input'); ins[ins.length - 1].focus(); });
        card.appendChild(add);
        card.appendChild(photoForStep({ id: 'weekly' }, function () { var w = S.weekly.filter(function (x) { return (x.text || '').trim(); })[0]; return w ? w.text : ''; }, draw));
        box.appendChild(card);
        var nav = el('div', 'st-nav'), ok = btn('btn btn-primary', 'שמרנו את התשובות');
        ok.addEventListener('click', function () { done('weekly'); });
        nav.appendChild(ok); box.appendChild(nav);
      }
      return { open: draw };
    })();

    /* ---------- ריאיון עם בן משפחה ---------- */
    var interview = (function () {
      var box = $('fInterview'), stage = 'pick';
      function top() { var t = el('div', 'st-top'), back = btn('btn-text', 'חזרה לכל האפשרויות'); back.addEventListener('click', function () { go('hub'); }); t.appendChild(back); box.appendChild(t); }
      function pick() {
        box.innerHTML = ''; top();
        var h = el('h3', 'st-q', 'את מי מראיינים, ועל מה?'); h.tabIndex = -1; box.appendChild(h);
        box.appendChild(el('p', 'fam-help', 'בוחרים סקיצה, והשאלות מוכנות. הילדים שואלים, מישהו כותב, והריאיון נכנס לעלון.'));
        var g = el('div', 'iv-grid');
        C.interviews.forEach(function (sk) {
          var b = btn('iv-card' + (S.interview && S.interview.sketch === sk.id ? ' is-selected' : ''));
          b.appendChild(el('span', 'iv-name', sk.name)); b.appendChild(el('span', 'iv-who', sk.who));
          b.appendChild(el('span', 'iv-taste', sk.legend ? 'שלושה סיפורים, והקוראים מנחשים' : 'למשל: ' + sk.q[0]));
          b.addEventListener('click', function () {
            if (!S.interview || S.interview.sketch !== sk.id) S.interview = { sketch: sk.id, name: S.interview ? S.interview.name : '', rel: S.interview ? S.interview.rel : '', by: S.interview ? S.interview.by : '', a: [], legendFalse: 0 };
            changed(); stage = 'who'; who();
          });
          g.appendChild(b);
        });
        box.appendChild(g);
        if (S.interview) { var clr = btn('btn-text', 'ביטול הריאיון של השבוע'); clr.addEventListener('click', function () { S.interview = null; changed(); pick(); }); box.appendChild(clr); }
      }
      function who() {
        var sk = sketchOf(S.interview.sketch); box.innerHTML = ''; top();
        var card = el('div', 'st-card'); card.appendChild(el('p', 'st-kicker', sk.name));
        var h = el('h3', 'st-q', 'את מי מראיינים?'); h.tabIndex = -1; card.appendChild(h);
        var f = el('div', 'field'), l = el('label', '', 'השם'); l.htmlFor = 'ivName'; var n = el('input'); n.id = 'ivName'; n.type = 'text'; n.value = S.interview.name || '';
        n.addEventListener('input', function () { S.interview.name = n.value; changed(); });
        f.appendChild(l); f.appendChild(n); card.appendChild(f);
        var rg = el('div', 'st-starters'); rg.setAttribute('role', 'group'); rg.setAttribute('aria-label', 'מה הקשר במשפחה'); rg.appendChild(el('span', 'st-starters-h', 'מה הקשר במשפחה? (לא חובה)'));
        C.relations.forEach(function (r) {
          var b = btn('chip', r); b.setAttribute('aria-pressed', S.interview.rel === r ? 'true' : 'false');
          b.addEventListener('click', function () { S.interview.rel = S.interview.rel === r ? '' : r; changed(); who(); box.querySelector('[aria-pressed="true"], .chip').focus(); });
          rg.appendChild(b);
        });
        card.appendChild(rg);
        var f2 = el('div', 'field'), l2 = el('label', '', 'מי מראיין? (לא חובה)'); l2.htmlFor = 'ivBy'; var by = el('input'); by.id = 'ivBy'; by.type = 'text'; by.value = S.interview.by || '';
        by.addEventListener('input', function () { S.interview.by = by.value; changed(); });
        f2.appendChild(l2); f2.appendChild(by); card.appendChild(f2);
        box.appendChild(card);
        var nav = el('div', 'st-nav'), other = btn('btn btn-outline', 'בחירת סקיצה אחרת'), go2 = btn('btn btn-primary', 'מתחילים לשאול');
        other.addEventListener('click', pick);
        go2.addEventListener('click', function () { stage = 'ask'; ask(); });
        nav.appendChild(other); nav.appendChild(go2); box.appendChild(nav);
      }
      function ask() {
        var sk = sketchOf(S.interview.sketch);
        var list = sk.q.map(function (q, k) { return { id: 'iv' + k, q: sk.legend ? q + ' (סיפור קצר, אמיתי או לא)' : q }; });
        var s = stepper({ box: box, list: list, title: sk.name + (S.interview.name ? ' עם ' + S.interview.name : ''),
          get: function (k) { return S.interview.a[k]; }, set: function (k, v) { S.interview.a[k] = v; }, key: function () { return 'interview'; },
          onDone: function () { if (sk.legend) legend(); else done('interview'); } });
        var k = 0; while (k < list.length - 1 && (S.interview.a[k] || '').trim()) k++; s.open(k);
      }
      function legend() {
        box.innerHTML = ''; top();
        var card = el('div', 'st-card'), h = el('h3', 'st-q', 'איזה מהסיפורים לא קרה באמת?'); h.tabIndex = -1; card.appendChild(h);
        card.appendChild(el('p', 'fam-help', 'התשובה תודפס בתחתית המדור, כדי שהקוראים ינחשו קודם.'));
        var rg = el('div', 'st-starters'); rg.setAttribute('role', 'group'); rg.setAttribute('aria-label', 'איזה סיפור לא קרה');
        [1, 2, 3].forEach(function (n) {
          var b = btn('chip', 'סיפור ' + n); b.setAttribute('aria-pressed', S.interview.legendFalse === n ? 'true' : 'false');
          b.addEventListener('click', function () { S.interview.legendFalse = n; changed(); legend(); });
          rg.appendChild(b);
        });
        card.appendChild(rg); box.appendChild(card);
        var nav = el('div', 'st-nav'), ok = btn('btn btn-primary', 'סיימנו את הריאיון'); ok.addEventListener('click', function () { done('interview'); });
        nav.appendChild(ok); box.appendChild(nav); h.focus({ preventScroll: true });
      }
      return { open: function () { if (!S.interview) pick(); else if (!(S.interview.name || '').trim()) who(); else ask(); } };
    })();

    /* ---------- כתיבה חופשית ותמונות (כמו שהיה) ---------- */
    function limit() {
      var MAX = maxPhotos(), w = words(compose()), over = photos.length - MAX, t;
      if (over > 0) t = 'עם הטקסט שכתבתם יש במדור מקום ל-' + count(MAX) + ', והוספתם ' + photos.length + '. כדי לשלוח צריך להסיר ' + count(over) + ' או לקצר את הטקסט.';
      else if (!photos.length) t = w ? 'עם הטקסט שכתבתם יש במדור מקום ל-' + count(MAX) + '. ככל שהטקסט קצר יותר, נכנסות יותר תמונות.'
        : 'בלי טקסט אפשר לשלוח עד ' + count(MAX) + '. ככל שכותבים יותר טקסט, נשאר מקום לפחות תמונות.';
      else if (over < 0) t = 'הוספתם ' + count(photos.length) + '. אפשר להוסיף עוד ' + count(-over) + '.';
      else t = 'הוספתם ' + count(photos.length) + ', וזה המספר שנכנס במדור עם הטקסט שכתבתם.';
      $('photoLimit').textContent = t; $('photoLimit').classList.toggle('over', over > 0);
      $('pick').disabled = over >= 0; $('groupHelp').hidden = photos.length < 2;
      return over;
    }
    function renderPhotos() {
      var ul = $('photos'); ul.innerHTML = '';
      if (photos.length) photos[0].same = false;
      photos.forEach(function (p, i) {
        var li = el('li', 'home-photo'), pic = el('div', 'pic'), im = el('img'); im.src = p.url; im.alt = 'תמונה ' + (i + 1);
        if (p.path) pic.appendChild(el('span', 'was', 'כבר נשלחה'));
        var del = btn('del', 'הסרה'); del.setAttribute('aria-label', 'הסרת תמונה ' + (i + 1));
        del.addEventListener('click', function () { if (!p.path) URL.revokeObjectURL(p.url); photos.splice(i, 1); renderPhotos(); paint(); });
        pic.appendChild(im); pic.appendChild(del);
        var cap = el('div', 'cap'), id = 'cap' + p.id, field = el('div', 'cap-field'), lab = el('label', '', 'כותרת לתמונה '); lab.htmlFor = id; lab.appendChild(el('span', 'opt', '(לא חובה)'));
        var ta = el('textarea'); ta.id = id; ta.value = p.cap; ta.addEventListener('input', function () { p.cap = ta.value; });
        field.appendChild(lab); field.appendChild(ta);
        if (i > 0) {
          var row = el('label', 'same'), cb = el('input'); cb.type = 'checkbox'; cb.checked = !!p.same;
          cb.addEventListener('change', function () { p.same = cb.checked; field.hidden = p.same; });
          row.appendChild(cb); row.appendChild(el('span', '', 'אותה כותרת כמו התמונה שלפניה'));
          cap.appendChild(row); field.hidden = !!p.same;
        }
        cap.appendChild(field); li.appendChild(pic); li.appendChild(cap); ul.appendChild(li);
      });
    }
    function groups() { var g = []; photos.forEach(function (p, i) { if (i && p.same) g[g.length - 1].push(i + 1); else g.push([i + 1]); }); return g; }

    $('cText').addEventListener('input', function () { S.free = this.value; changed(); });
    $('cNotes').addEventListener('input', function () { S.notes = this.value; saveDraft(); });
    C.ideas.forEach(function (t) { $('ideasList').appendChild(el('li', '', t)); });
    $('pick').addEventListener('click', function () { stepPick = null; $('file').click(); });
    $('file').addEventListener('change', function () {
      var files = Array.prototype.slice.call(this.files), room = Math.max(0, maxPhotos() - photos.length), ctxPick = stepPick; this.value = ''; stepPick = null;
      $('cErr').hidden = true;
      if (files.length > room) ctx.fail('cErr', 'בחרתם ' + count(files.length) + ', ובמדור יש מקום לעוד ' + count(room) + ' בלבד. הוספנו את הראשונות.');
      Promise.all(files.slice(0, room).map(ctx.resize)).then(function (blobs) {
        blobs.forEach(function (b) { photos.push({ id: ++seq, blob: b, url: URL.createObjectURL(b), cap: ctxPick ? ctxPick.cap : '', same: false, step: ctxPick ? ctxPick.step : '' }); });
        renderPhotos(); paint();
        if (ctxPick && ctxPick.after && ctxPick.view === view) ctxPick.after();
      });
    });

    /* ---------- שליחה ---------- */
    function send() {
      var text = compose().trim();
      if (!text && !photos.length) { ctx.fail('cErr', 'כדי לשלוח צריך לענות על שאלה אחת לפחות, לכתוב משהו או להוסיף תמונה.'); $('cErr').scrollIntoView({ block: 'center' }); return; }
      if (overWords() > 0) { ctx.fail('cErr', 'כתבתם ' + words(text) + ' מילים, ובמדור יש מקום לעד ' + maxWords + '. אפשר לקצר באחת התשובות, ואז לשלוח.'); $('cErr').scrollIntoView({ block: 'center' }); return; }
      if (limit() > 0) { ctx.fail('cErr', $('photoLimit').textContent); $('cErr').scrollIntoView({ block: 'center' }); return; }
      if (same()) { ctx.fail('cErr', 'זה בדיוק מה שכבר שלחתם לנו השבוע. כדי לשלוח שוב צריך להוסיף או לשנות משהו.'); $('cErr').scrollIntoView({ block: 'center' }); return; }
      var n = photos.length, more = !!sent;
      photos.forEach(function (p) { if (p.same) p.cap = ''; });
      var keep = photos.filter(function (p) { return p.path; }).map(function (p) { return { path: p.path, caption: p.cap.trim() }; });
      var neu = photos.filter(function (p) { return !p.path; });
      photos = photos.filter(function (p) { return p.path; }).concat(neu);
      $('cDone').hidden = true;
      ctx.submit($('cSend'), 'cErr', 'cOk', function () {
        return ctx.post('content', { text: text, free: S.free.trim(), notes: S.notes.trim(), parts: parts(), target: fam.contentTarget || '', targetName: fam.contentTargetName || '', photoGroups: groups(), keep: keep }, neu).then(function (j) {
          dropDraft(); $('cDraft').hidden = true; load(j.week || null);
        });
      }, (more ? 'קיבלנו את התוספת. ' : 'קיבלנו, תודה! ') + 'נכין את העלון שלכם עם ' + (text ? 'מה שכתבתם' : '') + (text && n ? ' ו' : '') + (n ? (n === 1 ? 'התמונה' : 'התמונות') : '') + ', ונשלח אותו אליכם במייל. אפשר להוסיף כאן עוד משהו גם אחר כך.');
    }
    $('cSend').addEventListener('click', send);
    $('cDoneSend').addEventListener('click', function () { $('cSend').click(); });
    $('cDoneMore').addEventListener('click', function () { $('cDone').hidden = true; go('hub'); });
    $('cDraftDrop').addEventListener('click', function () { dropDraft(); $('cDraft').hidden = true; load(sent); });

    /* ---------- הכנה ---------- */
    $('weeklyQ').textContent = WQ;
    $('weeklyKicker').textContent = 'שאלת השבוע' + (PAR ? ', פרשת ' + PAR : '');
    $('goInterview').hidden = !showInterviews;
    if (extended) { $('guidedName').textContent = 'כמה שאלות קצרות'; $('guidedText').textContent = Q.length + ' שאלות קלות על השבוע שלכם. אפשר לדלג על כל שאלה.'; }
    else $('guidedText').textContent = Q.length + ' שאלות קלות, אחת בכל פעם. אפשר לדלג על כל שאלה.';
    $('goGuided').addEventListener('click', function () { go('guided'); });
    $('goWeekly').addEventListener('click', function () { go('weekly'); });
    $('goInterview').addEventListener('click', function () { go('interview'); });
    $('goFree').addEventListener('click', function () { go('free'); });
    $('freeBack').addEventListener('click', function () { go('hub'); });
    $('freeDone').addEventListener('click', function () { done('free'); });
    load(ctx.week);
  }
  window.FamilyFill = { mount: mount, weeklyQuestion: weeklyQuestion, shabbat: shabbat };
})();
