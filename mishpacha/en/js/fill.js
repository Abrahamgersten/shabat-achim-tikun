/* English build of ../../js/fill.js (en_build/build.py). Do not edit: change the Hebrew file or en_build/strings, and rebuild. */
/* עלון משפחתי - מילוי התכנים של השבוע באזור האישי.
   19.12: "משחקי וכייפי למלא". 20.12 (האפיון שאברהם אהב): מסך בחירה "נשמח להכוונה שלכם!" / "אנחנו יודעים מה לשלוח!",
   שאלות מנחות מתוך מאגר (שאלה אחת בכל פעם, "שאלה אחרת", דילוג וסיום בכל שלב), ואחרי המילוי שתי הצעות שאינן חובה:
   שאלה לשולחן השבת וריאיון משפחתי. תיקון = חוזרים לכאן, רואים הכול ועורכים (לא כותבים בקשת תיקון).
   בית במשפחה המורחבת: שם הבית ושתי שאלות בלבד.
   מה שנשלח לשרת: text = הכול כטקסט (כל שורה פסקה בעלון), free = הכתיבה החופשית, parts = המבנה המלא בשביל דוד.
   כל הנוסחים והשאלות ב-config.js. החגיגות (קונפטי, כוכבים, מחיאות כפיים) ב-fun.js. */
(function () {
  'use strict';
  var C = window.FAMILY, U = C.ui;
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function btn(cls, text) { var b = el('button', cls, text); b.type = 'button'; return b; }
  function icon(name, cls) { var i = el('img', cls || 'fun-ic'); i.src = '../assets/fun/' + name + '.webp'; i.alt = ''; i.width = 96; i.height = 96; i.decoding = 'async'; return i; }
  function words(t) { t = (t || '').trim(); return t ? t.split(/\s+/).length : 0; }
  function count(n) { return n === 1 ? 'one photo' : n + ' photos'; }
  function answers(n) { return n === 1 ? 'one answer' : n + ' answers'; }
  function fun(kind, node) { if (window.FamilyFun) window.FamilyFun.celebrate(kind, node); }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // תחילת השבוע של העלון: מוצאי שבת (שבת 18:00 UTC), כמו בשרת. השבת של העלון: שבוע אחרי
  function weekStart() { var d = new Date(); d.setUTCMinutes(0, 0, 0); while (!(d.getUTCDay() === 6 && d.getUTCHours() === 18)) d.setUTCHours(d.getUTCHours() - 1); return d; }
  function shabbat() { var d = weekStart(); d.setUTCDate(d.getUTCDate() + 7); return d.toISOString().slice(0, 10); }
  function weekNo() { return Math.floor(Date.parse(shabbat()) / (7 * 864e5)); }
  function weeklyQuestion() {
    var s = shabbat();
    if (C.weekly[s]) return C.weekly[s];
    return C.weeklyFallback[weekNo() % C.weeklyFallback.length];
  }
  /* השאלה המשותפת בעלון משותף (אברהם 23.12). הרשימה: רק השאלות שכבר ב-config.js (weekly, weeklyFallback), כולן מכרטיסיות
     אתגר השבת. ברירת המחדל "אקראית": לכל עלון סדר משלו על הרשימה (לפי seed מהשרת), ובכל שבוע השאלה הבאה בסדר הזה.
     כך המארגנים וכל המשפחות רואים את אותה שאלה בלי שאף אחד בחר, והיא לא חוזרת עד שהרשימה נגמרת. */
  // 24.12 (אברהם): השאלה השבועית נלקחת מהמאגר שב-js/qbank.js, לפי קטגוריות. הסדר עובר בין הקטגוריות (שאלה מכל אחת, ואז
  // השנייה מכל אחת), כדי ששבוע רציני לא יבוא אחרי שבוע רציני. לכל עלון נקודת התחלה משלו (seed), ובכל שבוע השאלה הבאה.
  function sharedList() {
    var out = [], max = 0, i;
    var B = C.qbank.filter(function (g) { return g.rotate !== false; });   // 29.12: השאלות להעצמה אישית רק בבחירה, לא בסבב
    B.forEach(function (g) { max = Math.max(max, g.qs.length); });
    for (i = 0; i < max; i++) B.forEach(function (g) { if (g.qs[i] && out.indexOf(g.qs[i]) < 0) out.push(g.qs[i]); });
    return out;
  }
  function sharedDefault(seed) {
    var L = sharedList(), n = L.length, h = 2166136261, t = String(seed || ''), i;
    for (i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return L[((h % n) + weekNo()) % n];
  }
  function catOf(q) {
    return C.qbank.filter(function (g) { return g.qs.indexOf(q) >= 0; })[0] || { id: 'own', name: 'Your own question', head: 'Your question for this week', icon: 'speech-balloon' };
  }

  function tint(node, id) { var c = C.catColor(id); node.style.setProperty('--c', c[0]); node.style.setProperty('--cbg', c[1]); return node; }
  /* בחירת שאלה מהרשימה (אברהם 25.12: "הרשימה הנפתחת של השאלות נראית על הפנים"): קודם בוחרים נושא, כל נושא בצבע שלו,
     ואז רואים רק את השאלות שלו, כל שאלה ככפתור. cur = השאלה של עכשיו, onPick(q) = מה שנבחר. */
  function questionPicker(cur, onPick) {
    var J = U.jr, wrap = el('div', 'qp'), open = Math.max(0, C.qbank.map(function (g) { return g.qs.indexOf(cur) >= 0; }).indexOf(true));
    function draw(focusList) {
      wrap.innerHTML = '';
      wrap.appendChild(el('p', 'qp-h', J.qPickLabel));
      var cats = el('div', 'qp-cats'); cats.setAttribute('role', 'group'); cats.setAttribute('aria-label', J.qPickLabel);
      C.qbank.forEach(function (g, gi) {
        // 29.12: כותרת לקבוצת קטגוריות ("שאלות להעצמה אישית"), לפני הראשונה שבה
        if (g.group && (gi === 0 || C.qbank[gi - 1].group !== g.group)) cats.appendChild(el('p', 'qp-group', g.group));
        var b = btn('qp-cat'); tint(b, g.id); b.setAttribute('aria-pressed', gi === open ? 'true' : 'false');
        b.appendChild(icon(g.icon, 'qp-cat-ic')); b.appendChild(el('span', 'qp-cat-name', g.name));
        b.addEventListener('click', function () { open = gi; draw(true); });
        cats.appendChild(b);
      });
      wrap.appendChild(cats);
      var g0 = C.qbank[open], list = el('div', 'qp-list'); tint(list, g0.id);
      var h = el('p', 'qp-list-h', J.qPickQs(g0.name)); h.tabIndex = -1; list.appendChild(h);
      var ul = el('ul', 'qp-qs');
      g0.qs.forEach(function (q) {
        var li = el('li'), b = btn('qp-q' + (q === cur ? ' is-now' : ''));
        b.appendChild(el('span', 'qp-q-t', q));
        if (q === cur) b.appendChild(el('span', 'qp-q-now', J.qPickNow));
        b.addEventListener('click', function () { onPick(q); });
        li.appendChild(b); ul.appendChild(li);
      });
      list.appendChild(ul); wrap.appendChild(list);
      if (focusList) { h.focus({ preventScroll: true }); list.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); }
    }
    draw(false);
    return wrap;
  }

  function mount(ctx) {
    var fam = ctx.fam, house = ctx.house, extended = !!house || fam.track === 'extended';
    var POOL = extended ? C.guidedHouse : C.guided;
    var showInterviews = !house && (C.INTERVIEWS_LIVE || /[?&]preview=1/.test(location.search));
    // עלון משותף (22.12): המקום של הבית הזה מהשרת (weekRoom). מילה = יחידה, תמונה = R.photo יחידות.
    var R = extended && ctx.room && ctx.room.units ? ctx.room : null;
    // 25.12 (אברהם: "המלל שמצורף זה רק המלל שמצורף לתמונות... אם בוחרים להוסיף מלל, כבר בעיצוב אתה תדע איך להסתדר"):
    // התמונות והמילים לא מתקזזות יותר זו מול זו. לכל אחת המקום שלה, והעימוד מסתדר עם מה שנשלח.
    function wordCap() { return R ? R.units : extended ? C.HOUSE_MAX_WORDS : 0; }
    var DRAFT = 'fam-leaflet:draft:' + ctx.token.slice(-10);
    var S, photos = [], sent = null, seq = 0, view = '', shown = {}, now = {}, painted = false, cheer = '';
    var PAR = C.parashot[shabbat()] || '';
    // עלון משותף: השאלה של השבוע היא השאלה המשותפת. מה שהמארגנים בחרו (ctx.shared מהשרת), ובלי בחירה השאלה האקראית של השבוע.
    // SH.off = השבוע בלי שאלה משותפת. בעלון של משפחה אחת הכול כמו שהיה.
    var SEED = ctx.seed || (fam.lastName || '') + '|' + (fam.title || '');
    var SH = null, WQ = sharedDefault(SEED);
    function setShared(x) {
      if (!extended) return;
      SH = x && (x.off || x.q) ? { q: x.off ? '' : x.q, own: !!x.own, off: !!x.off, auto: false } : { q: sharedDefault(SEED), own: false, off: false, auto: true };
      // 25.12: תשובה שנכתבה לשאלה אחרת לא עוברת לשאלה החדשה (בעלון של גורסטן יצאה תשובה על שיר מתחת לשאלה על מטלות הבית)
      if (S && WQ && WQ !== SH.q && S.weekly) S.weekly = [];
      WQ = SH.q;
    }
    setShared(ctx.shared);
    function noWq(o) { if (extended) o.wq = { on: false, q: '', own: false }; return o; }   // בעלון משותף אין שאלה פרטית לבית
    function blank() { return { free: '', notes: '', guided: {}, gq: {}, round: [], alt: {}, weekly: [], wq: { on: false, q: '', own: false }, interview: null, label: house ? house.name : '' }; }
    S = blank();
    /* ריאיון למילוי עצמי (אברהם 23.12 בלילה): IV = הקישור הפעיל מהשרת ({ id, token, name, rel, sketch, a, legendFalse, at, photo }).
       S.interview.link = הקישור שהריאיון הזה שייך לו, S.interview.seen = מתי נשלחו התשובות שכבר נמצאות כאן.
       כשהמרואיין שולח (או מתקן), התשובות שלו נכנסות לריאיון של המשפחה, ומכאן הכול כמו ריאיון שהמשפחה הקלידה. */
    // ctx.ivOn: השרת מכיר קישורים לריאיון (מחזיר את השדה iv). בלי זה מסך הריאיון נשאר כמו שהיה, עם "מתחילים לשאול" בלבד
    var IV = showInterviews && ctx.iv || null, ivFresh = false, ivOn = !!ctx.ivOn;
    /* אירוע משפחתי של השבוע (אברהם 25.12): EV = { kind, name, custom } מהשרת. evOn = השרת מכיר אירועים, ומי שגולש השיק את העלון.
       משפחה אחת: רשימת השאלות של האירוע במקום שאלת השבוע (S.guided.ev1..ev8). עלון משותף: השאלה הראשונה היא השאלה
       המשותפת של השבוע (השרת קובע אותה), והשנייה נשמרת ב-S.guided.ev2 ונכתבת בעלון עם כותרת קצרה. */
    var EV = ctx.event || null, evOn = !!ctx.eventOn && !house;
    function evText() { return EV ? C.eventText(EV) : null; }
    function evQs() { return EV ? C.eventQs(EV, extended) : []; }
    function evAnswered() { return evQs().filter(function (q) { return (!extended || q.id !== 'ev1') && (S.guided[q.id] || '').trim(); }); }
    function isEv(id) { return /^ev\d+$/.test(id); }
    function isIvPhoto(p) { return /\/iv\//.test(p.path || ''); }
    // 27.12, טסט דרך האתר: שם "סבא יוסף" עם הקשר "סבא" יצא "שלום סבא סבא יוסף!". כשהשם כבר פותח במילת הקשר, הקשר לא נוסף שוב
    function relFor(name, rel) { name = (name || '').trim(); rel = (rel || '').trim(); return rel && (name === rel || name.indexOf(rel + ' ') === 0) ? '' : rel; }
    function ivWho(x) { x = x || S.interview || {}; var r = relFor(x.name, x.rel); return ((r ? r + ' ' : '') + (x.name || '')).trim(); }
    function linked() { return !!(IV && S.interview && S.interview.link === IV.id); }
    function applyLink() {
      var L = IV, fresh = false;
      if (L && !C.interviews.some(function (k) { return k.id === L.sketch; })) L = null;
      if (L) {
        var cur = S.interview, typed = cur && !cur.link && (cur.a || []).some(function (x) { return (x || '').trim(); });
        // ריאיון שהמשפחה כבר הקלידה בעצמה נשאר שלה. בכל מקרה אחר הריאיון של השבוע הוא הריאיון של הקישור
        if (!typed && (!cur || cur.link !== L.id)) S.interview = cur = { sketch: L.sketch, name: L.name, rel: L.rel, by: '', a: [], legendFalse: 0, link: L.id, seen: '' };
        if (cur.link === L.id && L.at && cur.seen !== L.at) { cur.a = (L.a || []).slice(); cur.legendFalse = L.legendFalse || 0; cur.seen = L.at; fresh = true; }
        if (cur.link !== L.id) L = null;
      }
      // התמונה שהמרואיין צירף: מופיעה אצל המשפחה כמו תמונה שכבר נשלחה, ואפשר להסיר אותה. תמונה שהוא החליף או הסיר יורדת
      var path = L && L.photo && L.photo.path || '';
      if (IV) photos = photos.filter(function (p) { return !isIvPhoto(p) || p.path === path; });
      if (path && S.interview.photoOff !== path && !photos.some(function (p) { return p.path === path; }))
        photos.push({ id: ++seq, path: path, url: L.photo.url, cap: ivWho(L), same: false, step: 'ivlink' });
      return fresh;
    }
    function photoGone(p) { overGone(); if (isIvPhoto(p) && S.interview) { S.interview.photoOff = p.path; saveDraft(); } }

    /* ---------- השאלות: מאגר, סבב של השבוע, ניסוחים ---------- */
    function qById(id) { if (isEv(id)) return evQs().filter(function (q) { return q.id === id; })[0] || null; return POOL.filter(function (q) { return q.id === id; })[0] || (S.gq[id] ? { id: id, q: S.gq[id] } : null); }
    function qText(q) { var k = S.alt[q.id] || 0; return k && q.alts ? q.alts[k - 1] : q.q; }
    // הסבב של השבוע: השאלה הקבועה ראשונה, ואחריה שאלות שמתחלפות משבוע לשבוע (כך משפחה לא רואה כל שבוע אותן שאלות)
    function makeRound() {
      if (extended) return POOL.map(function (q) { return q.id; });
      var first = POOL.filter(function (q) { return q.first; }), rest = POOL.filter(function (q) { return !q.first; });
      var n = Math.max(0, (C.GUIDED_PER_ROUND || 5) - first.length), start = weekNo() % rest.length, out = first.map(function (q) { return q.id; });
      for (var i = 0; i < Math.min(n, rest.length); i++) out.push(rest[(start + i) % rest.length].id);
      return out;
    }
    // תשובה שכבר נשלחה נשארת בסבב גם אם השאלה שלה לא בסבב של השבוע: כך חוזרים ועורכים אותה ישירות
    function round() {
      if (!S.round.length) {
        var r = makeRound(), has = function (id) { return !!(S.guided[id] || '').trim(); };
        var first = POOL.filter(function (q) { return q.first; }).map(function (q) { return q.id; });
        Object.keys(S.guided).filter(function (id) { return has(id) && qById(id) && r.indexOf(id) < 0; }).forEach(function (id) {
          if (!extended) for (var k = r.length - 1; k >= 0; k--) if (!has(r[k]) && first.indexOf(r[k]) < 0) { r[k] = id; return; }
          r.push(id);
        });
        S.round = r;
      }
      return S.round;
    }
    function answered() { return Object.keys(S.guided).filter(function (id) { return (S.guided[id] || '').trim() && qById(id); }); }
    function wqText() { return extended ? WQ : (S.wq.q || '').trim() || WQ; }

    /* ---------- הטקסט שנכנס לעלון ---------- */
    function sketchOf(id) { return C.interviews.filter(function (s) { return s.id === id; })[0] || null; }
    // 27.12, טסט דרך האתר: "ספרו זיכרון יפה עם אליה." יצא "...אליה.:". נקודה בסוף מתחלפת בנקודתיים
    function heading(q) { q = (q || '').trim(); return /[?:!]$/.test(q) ? q : q.replace(/[.\s]+$/, '') + ':'; }
    function interviewLines() {
      var iv = S.interview, sk = iv && sketchOf(iv.sketch), out = [];
      if (!sk || !(iv.a || []).some(function (x) { return (x || '').trim(); })) return out;
      var who = ivWho(iv);
      if (sk.legend) {
        out.push('Truth or Tale' + (who ? ' with ' + who : '') + ': one of the stories never really happened. Guess which!');
        iv.a.forEach(function (a, i) { if ((a || '').trim()) out.push((i + 1) + '. ' + a.trim()); });
        if (iv.legendFalse) out.push('The answer: story ' + iv.legendFalse + ' never really happened.');
      } else {
        out.push(sk.name + (who ? ': an interview with ' + who : ''));
        sk.q.forEach(function (q, i) { var a = (iv.a[i] || '').trim(); if (a) { out.push('Q: ' + q); out.push('A: ' + a); } });
      }
      if ((iv.by || '').trim()) out.push('Interviewed by: ' + iv.by.trim());
      return out;
    }
    // סדר השאלות בעלון: לפי המאגר, ואחריהן שאלות שנשלחו בשבוע שעבר בניסוח שכבר לא במאגר
    function orderedIds() {
      var ids = POOL.map(function (q) { return q.id; });
      var evs = Object.keys(S.guided).filter(isEv).sort(function (a, b) { return a.slice(2) - b.slice(2); });
      return evs.concat(ids, Object.keys(S.guided).filter(function (id) { return ids.indexOf(id) < 0 && !isEv(id); }));
    }
    function weeklyAns() { return SH && SH.off ? [] : S.weekly.filter(function (w) { return (w.text || '').trim(); }); }
    function weeklyOn() { return (!extended && S.wq.on) || weeklyAns().length > 0; }
    // בעלון משותף שורת השאלה עצמה לא נספרת במקום של הבית: היא נכתבת בעלון פעם אחת, לכל הבתים יחד
    function ownWords() { return words(compose()) - (extended && weeklyOn() ? words('Question of the Week: ' + wqText()) : 0); }
    function compose() {
      var L = [];
      orderedIds().forEach(function (id) {
        var a = (S.guided[id] || '').trim(), q = qById(id); if (!a || !q) return;
        if (isEv(id) && extended) { if (id !== 'ev1') L.push(q.s + ': ' + a.replace(/\s*\n+\s*/g, ' ')); return; }
        if (!extended) L.push(heading(qText(q)));
        a.split(/\n+/).forEach(function (p) { if (p.trim()) L.push(p.trim()); });
      });
      S.free.split(/\n+/).forEach(function (p) { if (p.trim()) L.push(p.trim()); });
      if (weeklyOn()) {
        L.push('Question of the Week: ' + wqText());
        weeklyAns().forEach(function (w) { L.push((w.name || '').trim() ? w.name.trim() + ': ' + w.text.trim() : w.text.trim()); });
      }
      return L.concat(interviewLines()).join('\n');
    }
    function parts() {
      var sk = S.interview && sketchOf(S.interview.sketch);
      return {
        v: 2, lang: 'en', shabbat: shabbat(), parasha: (C.parashotHe || {})[shabbat()] || PAR, label: house ? (S.label || '').trim() : '',
        event: EV && evText() ? { kind: EV.kind, name: EV.name, custom: EV.custom || '', full: evText().full } : null,
        guided: orderedIds().filter(function (id) { return (S.guided[id] || '').trim() && qById(id); }).map(function (id) { return { id: id, q: qText(qById(id)), a: S.guided[id].trim() }; }),
        weekly: { q: wqText(), on: extended ? !SH.off : weeklyOn(), own: extended ? SH.own : !!S.wq.own, shared: extended, answers: weeklyAns().map(function (w) { return { name: (w.name || '').trim(), text: w.text.trim() }; }) },
        interview: sk && interviewLines().length ? { sketch: sk.id, sketchName: sk.name, legend: !!sk.legend, name: (S.interview.name || '').trim(), rel: relFor(S.interview.name, S.interview.rel), by: (S.interview.by || '').trim(),
          qa: sk.q.map(function (q, i) { return { q: q, a: (S.interview.a[i] || '').trim() }; }).filter(function (x) { return x.a; }), legendFalse: S.interview.legendFalse || 0, link: S.interview.link || '', seen: S.interview.seen || '' } : null
      };
    }
    function hasContent() { return !!(compose().trim() || photos.length); }
    function maxPhotos() {
      // 25.12 (אברהם: "גם כשיש כמה משפחות... לכל משפחה לצרף לפחות כ-4-5 תמונות"): עד 3 בתים 5 תמונות לבית, ומעבר לזה 4
      if (extended) return Math.max(R ? R.photos : 0, R && R.houses > 3 ? C.HOUSE_PHOTOS_MANY : C.HOUSE_MAX_PHOTOS);
      return C.MAX_PHOTOS_PER_WEEK;
    }
    function overWords() { return extended ? ownWords() - wordCap() : 0; }

    /* ---------- טיוטה במכשיר: מה שהתחילו למלא לא הולך לאיבוד ---------- */
    function snap() { return { free: S.free, notes: S.notes, guided: S.guided, gq: S.gq, round: S.round, alt: S.alt, weekly: S.weekly, wq: S.wq, interview: S.interview, label: S.label }; }
    function saveDraft() { try { localStorage.setItem(DRAFT, JSON.stringify({ wk: weekStart().toISOString(), s: snap() })); } catch (e) {} }
    function readDraft() { try { var d = JSON.parse(localStorage.getItem(DRAFT) || 'null'); return d && d.wk === weekStart().toISOString() && d.s ? d.s : null; } catch (e) { return null; } }
    function dropDraft() { try { localStorage.removeItem(DRAFT); } catch (e) {} }

    /* ---------- טעינת מה שכבר נשלח השבוע ---------- */
    function load(w) {
      photos.forEach(function (p) { if (!p.path) URL.revokeObjectURL(p.url); });
      photos = []; sent = w || null; S = blank();
      if (w) {
        var P = w.parts || null;
        S.free = P ? (w.free || '') : (w.free || w.text || '');
        if (P) {
          (P.guided || []).forEach(function (g) {
            S.guided[g.id] = g.a;
            var q = POOL.filter(function (x) { return x.id === g.id; })[0];
            if (!q) S.gq[g.id] = g.q;
            else if (q.alts && g.q !== q.q && q.alts.indexOf(g.q) >= 0) S.alt[g.id] = q.alts.indexOf(g.q) + 1;
          });
          var W = P.weekly || {};
          S.weekly = (W.answers || []).map(function (a) { return { name: a.name, text: a.text }; });
          if (extended && (W.q || '').trim() && (W.q || '').trim() !== (WQ || '').trim()) S.weekly = [];
          S.wq = { on: !!W.on || S.weekly.length > 0, q: W.q && W.q !== WQ ? W.q : '', own: !!W.own };
          noWq(S);
          if (P.label) S.label = P.label;
          if (P.interview) {
            var sk = sketchOf(P.interview.sketch), a = [];
            if (sk) sk.q.forEach(function (q, i) { var f = (P.interview.qa || []).filter(function (x) { return x.q === q; })[0]; a[i] = f ? f.a : ''; });
            S.interview = { sketch: P.interview.sketch, name: P.interview.name, rel: P.interview.rel, by: P.interview.by, a: a, legendFalse: P.interview.legendFalse || 0 };
            if (P.interview.link) { S.interview.link = P.interview.link; S.interview.seen = P.interview.seen || ''; }
          }
        }
        var joined = {};
        (w.photoGroups || []).forEach(function (g) { g.slice(1).forEach(function (n) { joined[n] = true; }); });
        w.photos.forEach(function (p, i) { photos.push({ id: ++seq, path: p.path, url: p.url, cap: p.caption || '', same: !!joined[i + 1] }); });
      }
      var d = readDraft(); if (d) noWq(d);
      if (d && JSON.stringify([d.free, d.guided, d.weekly, d.interview, d.wq]) !== JSON.stringify([S.free, S.guided, S.weekly, S.interview, S.wq])) {
        Object.keys(d).forEach(function (k) { if (d[k] != null) S[k] = d[k]; });
        S.wq = S.wq || { on: false, q: '', own: false }; noWq(S); S.alt = S.alt || {}; S.gq = S.gq || {}; S.round = S.round || [];
        $('cDraft').hidden = false;
      }
      if (applyLink()) { ivFresh = true; saveDraft(); }
      var n = photos.length, has = !w ? '' : w.text ? (n ? 'text and ' + (n === 1 ? 'one photo' : n + ' photos') : 'text, no photos') : (n === 1 ? 'one photo, no text' : n + ' photos, no text');
      $('cSent').textContent = w ? 'This week you already sent us ' + has + '. Everything is here: you can change, delete, add and replace photos, and then send again. We\'ll make the newsletter again with all of it.' : '';
      $('cSent').hidden = !w;
      $('cSend').dataset.label = w ? 'Send the changes to the newsletter' : 'Send to the newsletter';
      if (!$('cSend').disabled) $('cSend').textContent = $('cSend').dataset.label;
      painted = false;
      $('cText').value = S.free; $('cNotes').value = S.notes;
      renderPhotos(); paint();
      if (view === 'journey' && justSent) journey.set('next');
      justSent = false;
      if (view) go(view, false);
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
      sh.appendChild(el('p', 'sh-title', house ? (S.label || '').trim() || 'From ' + house.name : (fam.lastName ? 'The ' + fam.lastName + ' family section' : 'Your family section')));
      var any = false;
      orderedIds().forEach(function (id) {
        var a = (S.guided[id] || '').trim(), q = qById(id); if (!a || !q) return; any = true;
        if (isEv(id) && extended) {
          // השאלה השנייה של האירוע בעלון משותף: שורה אחת עם כותרת קצרה, כמו ב-compose
          if (id === 'ev1') return; var be = block('g:' + id), pe = el('p', 'sh-a'); pe.appendChild(el('strong', '', q.s + ': ')); pe.appendChild(document.createTextNode(a.replace(/\s*\n+\s*/g, ' '))); be.appendChild(pe); sh.appendChild(be); return;
        }
        var b = block('g:' + id); if (!extended) b.appendChild(el('p', 'sh-q', qText(q))); b.appendChild(el('p', 'sh-a', a)); sh.appendChild(b);
      });
      if (S.free.trim()) { any = true; var f = block('free'); f.appendChild(el('p', 'sh-a', S.free.trim())); sh.appendChild(f); }
      if (weeklyOn()) {
        any = true; var wb = block('weekly', 'sh-weekly'); wb.appendChild(el('p', 'sh-q', 'Question of the Week: ' + wqText()));
        weeklyAns().forEach(function (w) { var p = el('p', 'sh-a'); if ((w.name || '').trim()) p.appendChild(el('strong', '', w.name.trim() + ': ')); p.appendChild(document.createTextNode(w.text.trim())); wb.appendChild(p); });
        sh.appendChild(wb);
      }
      var iv = interviewLines();
      if (iv.length) { any = true; var ib = block('interview', 'sh-interview'); ib.appendChild(el('p', 'sh-q', iv[0])); iv.slice(1).forEach(function (l) { ib.appendChild(el('p', 'sh-a', l)); }); sh.appendChild(ib); }
      if (photos.length) {
        any = true; var g = block('photos', 'sh-photos');
        photos.forEach(function (p, i) { var im = el('img'); im.src = p.url; im.alt = 'Photo ' + (i + 1); g.appendChild(im); });
        sh.appendChild(g);
      }
      if (!any) sh.appendChild(el('p', 'sh-empty', 'You haven\'t added anything yet. What you write will show up here, just as it will go into the newsletter.'));
      shown = now; painted = true;
      var w = ownWords(), M = maxPhotos(), ow = overWords();
      $('sheetMeta').textContent = (w ? (w === 1 ? 'one word' : w + ' words') : 'no text') + (extended ? ' of ' + wordCap() : '') + ', ' + (photos.length ? count(photos.length) + ' of ' + M : 'room for ' + count(M));
      $('sheetMeta').classList.toggle('over', ow > 0 || photos.length > M);
      limit();
      bars();
    }

    /* ---------- מעבר בין המסכים ---------- */
    // 27.12 (אברהם: "לחצתי שאני רוצה להזין תכנים של המשפחה שלי אז פשוט צריך להזין את התכנים של המשפחה שלי בלי לעבור
    // דרך הדף ביניים הזה"): מי שהשיק את העלון נכנס ישר לתמונות. דף הפתיחה נשאר רק לבית מוזמן: שם הוא כותב איך השם
    // שלו ייכתב בעלון, רואה עד מתי שולחים, ומבין שזה רגע משפחתי כיפי (האפיון של 24.12).
    function firstStep() { return house ? 'hi' : 'photos'; }
    var freeFirst = !!C.FREE_FIRST && !house;
    var BOX = { journey: 'fJourney', choose: 'fChoose', hub: 'cHub', guided: 'fGuided', weekly: 'fWeekly', interview: 'fInterview', free: 'fFree' };
    function go(v, focus) {
      // 24.12: המסע הוא הדרך היחידה למלא. המסכים הישנים (בחירה, סיכום, שאלות מנחות, הזנה חופשית, שאלה לשולחן) מובילים אליו
      // 31.12, בתי ספר (C.FREE_FIRST): ברירת המחדל היא הזנה חופשית, והמסכים הישנים (סיכום, שאלות מנחות, שאלת השבוע) פעילים. משפחות: בלי שינוי
      if (!freeFirst && v !== 'journey' && v !== 'interview') { journey.set(v === 'weekly' ? 'q' : hasContent() || sent ? 'end' : firstStep()); v = 'journey'; }
      view = v; $('p-content').dataset.view = v;    // ה-CSS מסתיר את "חזרה לבית העלון" בזמן המילוי, ואת הדף שמתמלא במסך הבחירה
      Object.keys(BOX).forEach(function (k) { $(BOX[k]).hidden = k !== v; });
      $('contentWhere').hidden = freeFirst ? v !== 'free' && v !== 'hub' : v !== 'journey';
      if (v === 'journey') journey.draw();
      if (freeFirst) { if (v === 'choose') choose(); if (v === 'hub') hub(); if (v === 'guided') guided.open(); if (v === 'weekly') weekly.open(); if (v === 'free' && !freeBefore) freeBefore = mark(); }
      if (v === 'interview') interview.open();
      bars();
      if (focus !== false) {
        var target = $(BOX[v]), h = target.querySelector('h3, [data-focus]'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
        $('p-content').scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
      }
    }
    function backBar(box, text, to) {
      var t = el('div', 'st-top'), b = btn('btn-text', text || 'Back');
      b.addEventListener('click', function () { go(to || (hasContent() ? 'hub' : house ? 'hub' : 'choose')); });
      t.appendChild(b); box.appendChild(t); return t;
    }

    /* ---------- מסך הבחירה: הכוונה או הזנה חופשית ---------- */
    function choose() {
      var box = $('fChoose'); box.innerHTML = '';
      var h = el('h3', 'cw-title', U.chooseTitle(fam.lastName || '', PAR)); box.appendChild(h);
      box.appendChild(el('p', 'cw-lead', U.chooseText));
      var g = el('div', 'cw-pick');
      [['guided', 'light-bulb', U.guideName, U.guideText, 'pick-guide'], ['free', 'camera-with-flash', U.freeName, U.freeText, 'pick-free']].forEach(function (x) {
        var b = btn('cw-big ' + x[4]); b.appendChild(icon(x[1], 'cw-big-ic'));
        var t = el('span', 'cw-big-t'); t.appendChild(el('span', 'cw-big-name', x[2])); t.appendChild(el('span', 'cw-big-text', x[3])); b.appendChild(t);
        b.addEventListener('click', function () { go(x[0]); });
        g.appendChild(b);
      });
      box.appendChild(g);
    }

    /* ---------- הסיכום: מה כבר מוכן, שתי הצעות, ושליחה ---------- */
    function row(list, ic, name, state, action, open, empty) {
      var li = el('li', 'cw-row' + (state ? ' has' : '')); li.appendChild(icon(ic, 'cw-row-ic'));
      var t = el('span', 'cw-row-t'); t.appendChild(el('span', 'cw-row-name', name)); t.appendChild(el('span', 'cw-row-state', state || empty || 'Not filled in yet')); li.appendChild(t);
      var b = btn('btn btn-outline btn-sm', action); b.addEventListener('click', open); li.appendChild(b);
      list.appendChild(li);
    }
    function hub() {
      var box = $('cHub'); box.innerHTML = '';
      if (ivFresh && !cheer && linked()) cheer = U.ivl.cheer(ivWho());
      ivFresh = false;
      var top = el('div', 'cw-cheer' + (cheer ? ' is-on' : '')); top.setAttribute('role', 'status');
      top.appendChild(icon(cheer ? 'party-popper' : 'newspaper', 'cw-cheer-ic'));
      var ct = el('div'); var h = el('h3', 'cw-title', cheer || (hasContent() ? 'Your newsletter is filling up' : 'What shall we put in the newsletter this week?'));
      ct.appendChild(h);
      ct.appendChild(el('p', 'cw-lead', overWords() > 0 ? 'There are too many words for your section. You can shorten one of the answers, and then send.'
        : hasContent() ? (house ? 'You can change anything, and then send it to the shared newsletter.' : 'You can change anything, add more, or send now.') : 'Choose where to start. You can combine a few ways.'));
      // עלון משותף (22.12): כל בית רואה כמה מקום נשאר לו, אחרי מה שהבתים האחרים שלחו
      if (R && overWords() <= 0) ct.appendChild(el('p', 'cw-room', U.roomLeft(wordCap() - ownWords(), R)));
      top.appendChild(ct); box.appendChild(top); cheer = '';
      var mine = el('ul', 'cw-rows'), g = answered().length;
      if (house) {
        row(mine, 'house-with-garden', 'Our household\'s questions', g ? 'Answered ' + g + ' of ' + POOL.length + (photos.length ? ', ' + count(photos.length) : '') : '', g ? 'Edit' : 'Fill in', function () { go('guided'); });
        // השאלה המשותפת (23.12): שורה משלה, עם השאלה עצמה, ומודגש שלא חובה
        if (!SH.off) { var wa0 = weeklyAns().length; row(mine, 'red-question-mark', U.shared.name + ': ' + WQ, wa0 ? U.shared.rowHas : '', wa0 ? 'Edit' : 'Fill in', function () { openShared(); }, U.shared.rowEmpty); }
      } else {
        row(mine, 'light-bulb', extended ? 'The short questions' : 'The guided questions', g ? (g === 1 ? 'Answered one question' : 'Answered ' + g + ' questions') : '', g ? 'Edit' : 'Fill in', function () { go('guided'); });
        var t = words(S.free), fp = photos.filter(function (p) { return !p.step; }).length;
        row(mine, 'memo', 'Free writing and photos', (t ? 'Text' : '') + (t && photos.length ? ' and ' : '') + (photos.length ? (photos.length === 1 ? 'one photo' : photos.length + ' photos') : ''), t || fp ? 'Edit' : 'Fill in', function () { go('free'); });
      }
      box.appendChild(mine);
      if (!house) {
        box.appendChild(el('h4', 'cw-sub', U.offersTitle));
        var offers = el('div', 'cw-offers');
        var wa = weeklyAns().length, ws = S.wq.on ? 'In your newsletter' + (wa ? ', ' + answers(wa) : '') : wa ? answers(wa) : '';
        if (extended) offers.appendChild(offer('red-question-mark', U.shared.name, SH.off ? U.shared.offNote : WQ, wa ? answers(wa) : '', 'off-table', function () { go('weekly'); }));
        else offers.appendChild(offer('red-question-mark', U.tableName, S.wq.on ? wqText() : U.tableText, ws, 'off-table', function () { go('weekly'); }));
        if (showInterviews) {
          var iv = S.interview && sketchOf(S.interview.sketch), ia = iv ? S.interview.a.filter(function (x) { return (x || '').trim(); }).length : 0;
          var ist = ia ? iv.name + ', ' + answers(ia) : iv ? iv.name + ', draft' : '';
          if (linked()) ist = ia ? U.ivl.stateAnswered(ivWho(), ia) : U.ivl.stateWaiting(ivWho());
          offers.appendChild(offer('microphone', U.interviewName, U.interviewText, ist, 'off-iv', function () { go('interview'); }));
        }
        box.appendChild(offers);
      }
    }
    function offer(ic, name, text, state, cls, open) {
      var b = btn('cw-offer ' + cls + (state ? ' has' : '')); b.appendChild(icon(ic, 'cw-offer-ic'));
      var t = el('span', 'cw-offer-t'); t.appendChild(el('span', 'cw-offer-name', name)); t.appendChild(el('span', 'cw-offer-text', text));
      if (state) t.appendChild(el('span', 'cw-state', state));
      b.appendChild(t); b.addEventListener('click', open); return b;
    }
    // סוף של דרך מילוי: חגיגה קטנה אם נוסף משהו, וחזרה לסיכום
    function done(before) {
      var grew = compose() !== before.text || photos.length > before.n;
      if (grew && hasContent()) { cheer = U.cheer[Math.floor(Math.random() * U.cheer.length)]; fun('done'); }
      go('hub');
    }
    function mark() { return { text: compose(), n: photos.length }; }

    /* ---------- מנגנון "שאלה אחת בכל פעם" (שאלות מנחות וריאיון) ---------- */
    // o: { box, list(), get(i), set(i,v), title, onDone(), swap(i)?, swapText?, top()? }
    function stepper(o) {
      var i = 0;
      function draw(dir) {
        var box = o.box, list = o.list(); box.innerHTML = '';
        var top = backBar(box, 'Back', o.back);
        top.appendChild(el('span', 'st-count', 'Question ' + (i + 1) + ' of ' + list.length));
        if (o.top) o.top(box);
        var dots = el('ol', 'st-dots'); dots.setAttribute('aria-hidden', 'true');
        list.forEach(function (q, k) { dots.appendChild(el('li', k === i ? 'cur' : (o.get(k) || '').trim() ? 'done' : '')); });
        box.appendChild(dots);
        var q = list[i], card = el('div', 'st-card' + (dir && !reduce ? ' in-' + dir : ''));
        if (q.icon) card.appendChild(icon(q.icon, 'st-ic'));
        if (q.tag) card.appendChild(el('p', 'st-tag', q.tag));
        var h = el('h3', 'st-q', q.text || q.q); h.tabIndex = -1; card.appendChild(h);
        if (q.help) card.appendChild(el('p', 'fam-help', q.help));
        if (q.optional) { card.classList.add('st-shared'); card.appendChild(el('p', 'st-optional', q.optional)); }
        var id = 'st_' + Math.random().toString(36).slice(2, 8), ta = el('textarea'); ta.id = id; ta.rows = 4; ta.value = o.get(i) || '';
        var lab = el('label', 'visually-hidden', 'Your answer to the question: ' + (q.text || q.q)); lab.htmlFor = id;
        if (q.starters && q.starters.length) {
          var ch = el('div', 'st-starters'); ch.appendChild(el('span', 'st-starters-h', 'You could start like this:'));
          q.starters.forEach(function (s) {
            var b = btn('chip', s.trim() + '...');
            b.addEventListener('click', function () { var v = ta.value.trim(); ta.value = (v ? v + '\n' : '') + s; ta.dispatchEvent(new Event('input')); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); });
            ch.appendChild(b);
          });
          card.appendChild(ch);
        }
        card.appendChild(lab); card.appendChild(ta);
        var ph = q.photo !== false ? photoForStep(q, function () { return ta.value; }, function () { draw(); }) : null;
        ta.addEventListener('input', function () { o.set(i, ta.value); changed(); if (ph) ph.refresh(); });
        if (ph) card.appendChild(ph);
        var praise = el('p', 'st-praise'); praise.setAttribute('role', 'status'); card.appendChild(praise);
        if (o.praise) { praise.textContent = o.praise; o.praise = ''; }
        box.appendChild(card);
        var last = i === list.length - 1, nav = el('div', 'st-nav');
        var prev = btn('btn btn-outline', 'Previous question'), next = btn('btn btn-primary', last ? (o.lastText || 'Done') : 'Next question');
        prev.hidden = i === 0;
        prev.addEventListener('click', function () { i -= 1; draw('back'); focusQ(); });
        next.addEventListener('click', function () {
          if (ta.value.trim()) { o.praise = C.praise[Math.floor(Math.random() * C.praise.length)] + '.'; fun('stars', next); }
          if (last) { o.onDone(); return; }
          i += 1; draw('next'); focusQ();
        });
        nav.appendChild(prev); nav.appendChild(next); box.appendChild(nav);
        var more = el('div', 'st-more');
        if (o.swap && o.swap(i, true)) {
          var sw = btn('btn-text', o.swapText || 'Another question');
          sw.addEventListener('click', function () { o.swap(i); draw('next'); focusQ(); });
          more.appendChild(sw);
        }
        if (!last) { var skip = btn('btn-text', 'Skip this question'); skip.addEventListener('click', function () { i += 1; draw('next'); focusQ(); }); more.appendChild(skip); }
        if (!last) { var fin = btn('btn-text', 'We\'re done answering'); fin.addEventListener('click', o.onDone); more.appendChild(fin); }
        box.appendChild(more);
      }
      function focusQ() { var h = o.box.querySelector('.st-q'); if (h) h.focus({ preventScroll: true }); }
      return { open: function (k) { i = Math.max(0, Math.min(k || 0, o.list().length - 1)); draw(); focusQ(); }, redraw: function () { draw(); } };
    }
    // כפתור התמונה (אברהם 20.12: "יותר בולט ומזמין, אולי עם הברק הזה"): כרטיס צהוב עם המצלמה והבזק שלה,
    // שאומר כמה תמונות עוד נכנסות במדור. refresh מעדכן אותו כשהטקסט משתנה (טקסט ארוך = פחות מקום לתמונות).
    function photoInvite(mine) {
      var b = btn('ph-invite'), t = el('span', 'ph-invite-t'), name = el('span', 'ph-invite-name'), text = el('span', 'ph-invite-text');
      var fl = el('span', 'ph-invite-flash'); fl.setAttribute('aria-hidden', 'true');
      b.appendChild(icon('camera-with-flash', 'ph-invite-ic')); t.appendChild(name); t.appendChild(text); b.appendChild(t); b.appendChild(fl);
      b.refresh = function () {
        var room = Math.max(0, maxPhotos() - photos.length);
        name.textContent = room ? (mine() ? U.photoMore : U.photoName) : U.photoFullName;
        text.textContent = room ? U.photoRoom(room) : U.photoFull;
        b.disabled = !room; b.classList.toggle('is-full', !room);
      };
      b.refresh(); return b;
    }
    // תמונה לכל שאלה (אברהם 20.12): הכותרת מוצעת מהתשובה, after מצייר שוב את השאלה עם התמונה
    var stepPick = null;
    function photoForStep(q, answer, after) {
      var mineOf = function () { return photos.filter(function (p) { return p.step === q.id; }); };
      var wrap = el('div', 'st-photo'), b = photoInvite(function () { return mineOf().length; }), mine = el('ul', 'end-thumbs st-thumbs-list');
      // 23.12 (אברהם: "אני רוצה שיהיה אפשרות להסיר תמונות ברגע שצירפתי"): לכל תמונה שצורפה לשאלה יש כפתור הסרה, כאן ולא רק בסוף
      mineOf().forEach(function (p, k) {
        var li = el('li'), im = el('img'), del = btn('btn-text', 'Remove'); im.src = p.url; im.alt = 'Photo ' + (k + 1) + ' you attached to this question';
        del.setAttribute('aria-label', 'Remove photo ' + (k + 1) + ' from this question');
        del.addEventListener('click', function () {
          var at = photos.indexOf(p); if (at < 0) return;
          if (!p.path) URL.revokeObjectURL(p.url); photoGone(p); photos.splice(at, 1); renderPhotos(); paint(); if (after) after();
        });
        li.appendChild(im); li.appendChild(del); mine.appendChild(li);
      });
      b.addEventListener('click', function () {
        if (photos.length >= maxPhotos()) { b.refresh(); return; }
        stepPick = { step: q.id, cap: answer().trim().split(/\s+/).slice(0, 12).join(' '), after: after, view: view }; $('file').click();
      });
      wrap.appendChild(b); wrap.appendChild(el('p', 'ph-privacy', U.photoPrivacy)); wrap.appendChild(mine); wrap.refresh = b.refresh;
      return wrap;
    }

    /* ---------- שאלות מנחות (ובית במשפחה המורחבת: שתי שאלות) ---------- */
    var guided = (function () {
      var before = null;
      // בית בעלון משותף: אחרי השאלות שלו באה השאלה המשותפת של השבוע (23.12). התשובה נשמרת כתשובה לשאלת השבוע (S.weekly)
      function sharedStep() { return house && SH && !SH.off ? { id: 'shared', q: WQ, text: WQ, icon: 'red-question-mark', tag: U.shared.tag, help: U.shared.help, optional: U.shared.optional, photo: false } : null; }
      function list() {
        var L = round().map(function (id) { var q = qById(id); return q ? { id: q.id, q: q.q, text: qText(q), help: q.help, starters: q.starters, icon: q.icon, photo: q.photo } : null; }).filter(Boolean), sh = sharedStep();
        return sh ? L.concat([sh]) : L;
      }
      function isShared(k) { return k >= round().length; }
      var s = stepper({ box: $('fGuided'), list: list, title: '',
        back: null,
        top: house ? function (box) {
          // שם הבית כמו שיופיע בעלון (אברהם 20.12: "משפחת כהן מירושלים")
          var f = el('div', 'field st-label'), l = el('label', '', 'Which household is this from? This is how it will be written in the newsletter'); l.htmlFor = 'houseLabel';
          var inp = el('input'); inp.id = 'houseLabel'; inp.type = 'text'; inp.maxLength = 60; inp.value = S.label || ''; inp.placeholder = 'For example: the Cohen family from Jerusalem';
          inp.addEventListener('input', function () { S.label = inp.value; changed(); });
          f.appendChild(l); f.appendChild(inp); box.appendChild(f);
        } : null,
        get: function (k) { return isShared(k) ? (S.weekly[0] || {}).text : S.guided[round()[k]]; },
        set: function (k, v) { if (!isShared(k)) { S.guided[round()[k]] = v; return; } if (!S.weekly.length) S.weekly.push({ name: '', text: '' }); S.weekly[0].text = v; },
        // "שאלה אחרת": בבית במשפחה המורחבת מחליפים ניסוח; במשפחה מחליפים לשאלה שעוד לא הוצגה מהמאגר
        swapText: extended ? 'Another way to ask it' : 'Another question',
        swap: function (k, probe) {
          if (isShared(k)) return false;
          var id = round()[k], q = qById(id);
          if (extended) { if (!q || !q.alts) return false; if (!probe) { S.alt[id] = ((S.alt[id] || 0) + 1) % (q.alts.length + 1); changed(); } return true; }
          var free = POOL.filter(function (x) { return round().indexOf(x.id) < 0; });
          if (!free.length) return false;
          if (!probe) { var pick = free.filter(function (x) { return !(S.guided[x.id] || '').trim(); })[0] || free[0]; S.round[k] = pick.id; saveDraft(); }
          return true;
        },
        lastText: U.lastNext,
        onDone: function () { end(); } });
      // סוף השאלות (אברהם 20.12): כתיבה חופשית ותמונות, לפי המקום שנשאר במדור. אותו טקסט כמו בכתיבה החופשית (S.free)
      function general() { return photos.filter(function (p) { return !p.step; }); }
      function end() {
        var box = $('fGuided'), last = list().length - 1; box.innerHTML = '';
        var top = el('div', 'st-top'), back = btn('btn-text', 'Back to the questions');
        back.addEventListener('click', function () { s.open(last); var q = box.querySelector('.st-q'); if (q) q.focus({ preventScroll: true }); });
        top.appendChild(back); top.appendChild(el('span', 'st-count', 'Something more of your own')); box.appendChild(top);
        var dots = el('ol', 'st-dots'); dots.setAttribute('aria-hidden', 'true');
        round().forEach(function (id) { dots.appendChild(el('li', (S.guided[id] || '').trim() ? 'done' : '')); });
        if (sharedStep()) dots.appendChild(el('li', weeklyAns().length ? 'done' : ''));
        box.appendChild(dots);
        var card = el('div', 'st-card st-end' + (reduce ? '' : ' in-next'));
        card.appendChild(icon('sparkles', 'st-ic'));
        var h = el('h3', 'st-q', U.endTitle); h.tabIndex = -1; card.appendChild(h);
        card.appendChild(el('p', 'fam-help', U.endText));
        var ta = el('textarea'); ta.id = 'endFree'; ta.rows = 4; ta.value = S.free; ta.placeholder = 'Write here, freely. We\'ll arrange it nicely in the newsletter.';
        var lab = el('label', 'visually-hidden', 'Free writing for the newsletter'); lab.htmlFor = 'endFree';
        card.appendChild(lab); card.appendChild(ta);
        var room = el('p', 'st-room'); card.appendChild(room);
        var inv = photoInvite(function () { return general().length; });
        inv.addEventListener('click', function () {
          if (photos.length >= maxPhotos()) { inv.refresh(); return; }
          stepPick = { step: '', cap: '', after: end, view: view }; $('file').click();
        });
        card.appendChild(inv); card.appendChild(el('p', 'ph-privacy', U.photoPrivacy));
        var mine = general();
        if (mine.length) {
          var ul = el('ul', 'end-thumbs');
          mine.forEach(function (p, k) {
            var li = el('li'), im = el('img'), del = btn('btn-text', 'Remove'); im.src = p.url; im.alt = 'Photo ' + (k + 1) + ' you attached';
            del.setAttribute('aria-label', 'Remove photo ' + (k + 1));
            del.addEventListener('click', function () {
              var at = photos.indexOf(p); if (at < 0) return;
              if (!p.path) URL.revokeObjectURL(p.url); photoGone(p); photos.splice(at, 1); renderPhotos(); paint(); end();
            });
            li.appendChild(im); li.appendChild(del); ul.appendChild(li);
          });
          card.appendChild(ul);
        }
        function upd() {
          inv.refresh();
          var left = extended ? wordCap() - ownWords() : null;
          room.textContent = left == null ? '' : left >= 0 ? U.endWords(left) : U.endOver(-left);
          room.classList.toggle('over', left != null && left < 0);
        }
        ta.addEventListener('input', function () { S.free = ta.value; $('cText').value = ta.value; changed(); upd(); });
        upd(); box.appendChild(card);
        var nav = el('div', 'st-nav'), prev = btn('btn btn-outline', 'Previous question'), fin = btn('btn btn-primary', U.endDone);
        prev.addEventListener('click', function () { s.open(last); var q = box.querySelector('.st-q'); if (q) q.focus({ preventScroll: true }); });
        fin.addEventListener('click', function () { done(before); });
        nav.appendChild(prev); nav.appendChild(fin); box.appendChild(nav);
        h.focus({ preventScroll: true });
      }
      return { open: function () { before = before && view === 'guided' ? before : mark(); var r = round(), k = 0; while (k < r.length - 1 && (S.guided[r[k]] || '').trim()) k++; s.open(k); },
        shared: function () { if (sharedStep()) s.open(list().length - 1); } };
    })();
    // ישר לשאלה המשותפת: בית מגיע אליה בתוך השאלות שלו, והמארגנים במסך "שאלה לשולחן השבת"
    function openShared() { if (house) { go('guided'); guided.shared(); } else go('weekly'); }

    /* ---------- שאלה לשולחן השבת ---------- */
    var weekly = (function () {
      var box = $('fWeekly'), before = null;
      function draw() {
        box.innerHTML = ''; backBar(box, 'Back', 'hub');
        var card = el('div', 'st-card wk-card');
        card.appendChild(icon('red-question-mark', 'st-ic'));
        if (extended) {
          // עלון משותף (23.12): זו השאלה המשותפת. מחליפים אותה בבית העלון, וכאן עונים עליה
          card.classList.add('st-shared'); card.appendChild(el('p', 'st-tag', U.shared.name));
          var hs = el('h3', 'st-q wk-q', SH.off ? U.shared.offNote : WQ); hs.tabIndex = -1; card.appendChild(hs);
          if (!SH.off) { card.appendChild(el('p', 'fam-help', U.shared.orgHelp)); card.appendChild(el('p', 'st-optional', U.shared.optional)); }
          var chg = el('a', 'btn btn-outline btn-sm wk-change', U.shared.orgChange); chg.href = '#'; card.appendChild(chg);
          if (SH.off) { box.appendChild(card); return; }
        }
        var h = el('h3', 'st-q wk-q', wqText()); h.tabIndex = -1; if (!extended) card.appendChild(h);
        if (!extended) card.appendChild(el('p', 'fam-help', S.wq.own ? 'The question you wrote. It will go into your newsletter.' : (S.wq.q ? 'A question from the Shabbat Challenge collection.' : 'Question of the Week' + (PAR ? ', Parshat ' + PAR : '') + ', from the Shabbat Challenge cards.')));
        var tools = el('div', 'wk-tools'), other = btn('btn btn-outline btn-sm', 'Another question'), own = btn('btn btn-outline btn-sm', S.wq.own ? 'Back to this week\'s question' : 'We\'ll write our own question');
        other.addEventListener('click', function () {
          var list = [WQ].concat(C.weeklyFallback.filter(function (x) { return x !== WQ; })), k = list.indexOf(wqText());
          S.wq.q = list[(k + 1) % list.length]; if (S.wq.q === WQ) S.wq.q = ''; S.wq.own = false; changed(); draw();
        });
        own.addEventListener('click', function () { S.wq.own = !S.wq.own; S.wq.q = ''; changed(); draw(); if (S.wq.own) $('wqOwn').focus(); });
        tools.appendChild(other); tools.appendChild(own); if (!extended) card.appendChild(tools);
        // 31.12, בתי ספר (C.CLASS_SHEET): דף של השאלה להדפסה, לחלוקה בכיתה. הנוסחים ב-config של בתי הספר
        if (C.CLASS_SHEET && !house) {
          var pr = btn('btn btn-outline btn-sm wk-print', C.CLASS_SHEET.button);
          pr.addEventListener('click', function () { printClassSheet(wqText()); });
          var pw = el('div', 'wk-tools'); pw.appendChild(pr); card.appendChild(pw); card.appendChild(el('p', 'fam-help', C.CLASS_SHEET.help));
        }
        if (C.PUPILS && C.PUPILS.on && !house) pupilsBlock(card, draw);
        if (S.wq.own && !extended) {
          var fo = el('div', 'field'), lo = el('label', '', 'Our question'); lo.htmlFor = 'wqOwn'; var to = el('textarea'); to.id = 'wqOwn'; to.rows = 2; to.value = S.wq.q;
          to.addEventListener('input', function () { S.wq.q = to.value; h.textContent = wqText(); changed(); });
          fo.appendChild(lo); fo.appendChild(to); card.appendChild(fo);
        }
        var sw = el('label', 'wk-on'), cb = el('input'); cb.type = 'checkbox'; cb.checked = !!S.wq.on;
        cb.addEventListener('change', function () { S.wq.on = cb.checked; changed(); if (cb.checked) fun('stars', sw); });
        sw.appendChild(cb); sw.appendChild(el('span', '', 'Put the question in our newsletter, for the Shabbat table')); if (!extended) card.appendChild(sw);
        var ans = el('details', 'wk-ans'); ans.open = extended || S.weekly.some(function (w) { return (w.text || '').trim(); });
        ans.appendChild(el('summary', '', 'Want to answer right now? It\'s optional, and the answers will go into the newsletter'));
        if (!S.weekly.length) S.weekly.push({ name: '', text: '' });
        var list = el('div', 'wk-list');
        S.weekly.forEach(function (w, k) {
          var rw = el('div', 'wk-row'), idn = 'wkn' + k, ida = 'wka' + k;
          var f1 = el('div', 'field'), l1 = el('label', '', 'Who\'s answering?'); l1.htmlFor = idn; var n = el('input'); n.id = idn; n.type = 'text'; n.value = w.name || ''; n.autocomplete = 'off';
          n.addEventListener('input', function () { w.name = n.value; changed(); });
          f1.appendChild(l1); f1.appendChild(n);
          var f2 = el('div', 'field'), l2 = el('label', '', 'The answer'); l2.htmlFor = ida; var a = el('textarea'); a.id = ida; a.rows = 2; a.value = w.text || '';
          a.addEventListener('input', function () { w.text = a.value; changed(); });
          f2.appendChild(l2); f2.appendChild(a);
          rw.appendChild(f1); rw.appendChild(f2);
          if (S.weekly.length > 1) { var del = btn('btn-text wk-del', 'Remove this answer'); del.addEventListener('click', function () { S.weekly.splice(k, 1); changed(); draw(); }); rw.appendChild(del); }
          list.appendChild(rw);
        });
        ans.appendChild(list);
        var add = btn('btn btn-outline btn-sm', 'Add someone else\'s answer');
        add.addEventListener('click', function () { S.weekly.push({ name: '', text: '' }); draw(); var ins = box.querySelectorAll('.wk-row input'); ins[ins.length - 1].focus(); });
        ans.appendChild(add);
        ans.appendChild(photoForStep({ id: 'weekly' }, function () { var x = weeklyAns()[0]; return x ? x.text : ''; }, draw));
        card.appendChild(ans);
        box.appendChild(card);
        var nav = el('div', 'st-nav'), ok = btn('btn btn-primary', 'Save');
        ok.addEventListener('click', function () { done(before); });
        nav.appendChild(ok); box.appendChild(nav);
      }
      return { open: function () { before = mark(); draw(); } };
    })();

    /* ---------- ריאיון משפחתי ---------- */
    function ivSuggest() { return C.interviews[((weekNo() % C.interviews.length) + C.interviews.length) % C.interviews.length]; }
    var interview = (function () {
      var box = $('fInterview'), before = null;
      function note() { return el('p', 'fam-help iv-draft', 'What you write is saved on this device as a draft, and you can come back to the interview any time.'); }
      function pick() {
        box.innerHTML = ''; backBar(box, 'Back', 'hub');
        var X = U.ivPick, h = el('h3', 'st-q', X.title); h.tabIndex = -1; box.appendChild(h);
        box.appendChild(el('p', 'fam-help', X.lead));
        var g = el('div', 'iv-grid'), wk = ivSuggest(), tones = ['memories', 'us', 'adventure', 'ideas', 'fun', 'values', 'inventions', 'choices'];
        C.interviews.forEach(function (sk, k) {
          var b = btn('iv-card' + (S.interview && S.interview.sketch === sk.id ? ' is-selected' : '')); tint(b, tones[k % tones.length]);
          if (sk.id === wk.id) b.appendChild(el('span', 'iv-week', X.week));
          b.appendChild(el('span', 'iv-name', sk.name)); b.appendChild(el('span', 'iv-who', sk.who));
          b.appendChild(el('span', 'iv-taste', sk.legend ? X.legend : X.taste + sk.q[0]));
          b.appendChild(el('span', 'iv-count', X.count(sk.q.length)));
          b.addEventListener('click', function () {
            if (linked() && S.interview.sketch !== sk.id) unlink();      // סקיצה אחרת = ריאיון אחר, והקישור הקודם מתבטל
            if (!S.interview || S.interview.sketch !== sk.id) S.interview = { sketch: sk.id, name: S.interview ? S.interview.name : '', rel: S.interview ? S.interview.rel : '', by: S.interview ? S.interview.by : '', a: [], legendFalse: 0 };
            changed(); who();
          });
          g.appendChild(b);
        });
        box.appendChild(g);
        if (S.interview) { var clr = btn('btn-text', 'Cancel this week\'s interview'); clr.addEventListener('click', function () { if (linked()) unlink(); S.interview = null; changed(); pick(); }); box.appendChild(clr); }
      }
      function who() {
        var sk = sketchOf(S.interview.sketch), L = U.ivl; box.innerHTML = ''; backBar(box, 'Back', 'hub');
        var card = el('div', 'st-card'); card.appendChild(icon('microphone', 'st-ic'));
        var h = el('h3', 'st-q', sk.name + ': who are you interviewing?'); h.tabIndex = -1; card.appendChild(h);
        // 27.12 (אברהם: "כשרוצים להוסיף ראיון שיהיה אפשרות לבחור את הראיון המבוקש מתוך רשימת הראיונות")
        var sw = btn('btn-text iv-switch', L.otherIv); sw.addEventListener('click', pick); card.appendChild(sw);
        var f = el('div', 'field'), l = el('label', '', 'Name'); l.htmlFor = 'ivName'; var n = el('input'); n.id = 'ivName'; n.type = 'text'; n.value = S.interview.name || '';
        n.addEventListener('input', function () { S.interview.name = n.value; changed(); });
        f.appendChild(l); f.appendChild(n); card.appendChild(f);
        var rg = el('div', 'st-starters'); rg.setAttribute('role', 'group'); rg.setAttribute('aria-label', 'Family relationship'); rg.appendChild(el('span', 'st-starters-h', 'Family relationship? (optional)'));
        C.relations.forEach(function (r) {
          var b = btn('chip', r); b.setAttribute('aria-pressed', S.interview.rel === r ? 'true' : 'false');
          b.addEventListener('click', function () { S.interview.rel = S.interview.rel === r ? '' : r; changed(); who(); box.querySelector('[aria-pressed="true"], .chip').focus(); });
          rg.appendChild(b);
        });
        card.appendChild(rg);
        box.appendChild(card);
        // מי מראיין: רק כשהמשפחה שואלת וכותבת בעצמה
        function byField() {
          var f2 = el('div', 'field'), l2 = el('label', '', 'Who is interviewing? (optional)'); l2.htmlFor = 'ivBy'; var by = el('input'); by.id = 'ivBy'; by.type = 'text'; by.value = S.interview.by || '';
          by.addEventListener('input', function () { S.interview.by = by.value; changed(); });
          f2.appendChild(l2); f2.appendChild(by); return f2;
        }
        if (!ivOn) {
          card.appendChild(byField()); card.appendChild(note());
          var nav0 = el('div', 'st-nav'), go2 = btn('btn btn-primary', 'Start asking'); go2.addEventListener('click', ask);
          nav0.appendChild(go2); box.appendChild(nav0); return;
        }
        // 27.12 (אברהם: "שהאופציה הראשית לגבי הראיונות היא שליחת קישור ומילוי עצמי"): הקישור הוא הכפתור הגדול,
        // ו"אנחנו שואלים וכותבים" נשאר אפשרות קטנה מתחתיו. דף להדפסה נמצא בהגדרות
        var err = el('p', 'home-err'); err.setAttribute('role', 'alert'); err.hidden = true;
        var b2 = btn('cw-big pick-free iv-main'), t2 = el('span', 'cw-big-t'), n2 = el('span', 'cw-big-name', L.linkName); b2.appendChild(icon('love-letter', 'cw-big-ic'));
        t2.appendChild(n2); t2.appendChild(el('span', 'cw-big-text', L.linkText)); b2.appendChild(t2);
        b2.addEventListener('click', function () {
          err.hidden = true;
          if (!(S.interview.name || '').trim()) { err.textContent = L.errName; err.hidden = false; n.focus(); return; }
          b2.disabled = true; n2.textContent = L.making;
          ctx.call('interview_link', { sketch: JSON.stringify({ id: sk.id, name: sk.name, legend: !!sk.legend, q: sk.q }), name: S.interview.name.trim(), rel: relFor(S.interview.name, S.interview.rel) }).then(function (j) {
            IV = j.iv; S.interview.name = IV.name; S.interview.by = ''; S.interview.link = IV.id; S.interview.seen = ''; changed(); share(true);
          }).catch(function () { b2.disabled = false; n2.textContent = L.linkName; err.textContent = L.errFail; err.hidden = false; });
        });
        box.appendChild(b2); box.appendChild(err);
        var alt = el('div', 'iv-alt'); alt.appendChild(el('h4', 'iv-alt-title', L.askLead)); alt.appendChild(el('p', 'fam-help', L.askText));
        alt.appendChild(byField());
        var b1 = btn('btn btn-outline', L.askName); b1.addEventListener('click', ask); alt.appendChild(b1);
        alt.appendChild(note()); box.appendChild(alt);
      }
      function unlink() {
        var id = IV && IV.id; IV = null;
        if (S.interview) { delete S.interview.link; delete S.interview.seen; }
        photos = photos.filter(function (p) { return !isIvPhoto(p) || p.path && sent && sent.photos.some(function (x) { return x.path === p.path; }); });
        if (id) ctx.call('interview_unlink', { id: id }).catch(function () {});
        if (ctx.onLink) ctx.onLink();
      }
      // המסך של הקישור: ההזמנה לשליחה, ומה המצב (מחכים / הגיעו תשובות)
      function share(isNew, note) {
        var L = U.ivl, who = ivWho(), sk = sketchOf(S.interview.sketch), url = new URL('interview.html?k=' + IV.token, location.href).href;
        var msg = C.interviewInviteText(who, sk.name, url, fam.lastName ? 'The ' + fam.lastName + ' family' : '');
        var n = (S.interview.a || []).filter(function (x) { return (x || '').trim(); }).length, got = !!IV.at;
        box.innerHTML = ''; backBar(box, 'Back', 'hub');
        var card = el('div', 'st-card iv-share'); card.appendChild(icon(got ? 'party-popper' : 'love-letter', 'st-ic'));
        var h = el('h3', 'st-q', got ? U.ivl.cheer(who) : L.title(who)); h.tabIndex = -1; card.appendChild(h);
        var st = el('p', 'iv-status' + (got ? ' is-in' : '')); st.setAttribute('role', 'status');
        st.textContent = note || (got ? L.answered(who, n) + ' ' + (sent && sent.parts && sent.parts.interview && sent.parts.interview.link === IV.id && same() ? L.inLeaflet : L.toSend) : L.waiting(who));
        card.appendChild(st);
        if (got) { var rd = btn('btn btn-primary', L.read); rd.addEventListener('click', function () { ask(true); }); card.appendChild(rd); }
        if (!got) card.appendChild(el('p', 'fam-help', L.lead(who)));
        var acts = el('div', 'iv-share-acts'), wa = el('a', 'btn ' + (got ? 'btn-outline' : 'btn-navy'), L.wa); wa.target = '_blank'; wa.rel = 'noopener';
        wa.href = 'https://wa.me/?text=' + encodeURIComponent(msg);
        var cp = btn('btn btn-outline', L.copy), cs = el('p', 'inv-status'); cs.setAttribute('role', 'status');
        cp.addEventListener('click', function () {
          var ok = function () { cs.textContent = L.copied; }, no = function () { cs.textContent = L.copyFail; };
          if (navigator.clipboard) navigator.clipboard.writeText(msg).then(ok, no); else no();
        });
        acts.appendChild(wa); acts.appendChild(cp); card.appendChild(acts); card.appendChild(cs);
        var f = el('div', 'field iv-link'), l = el('label', '', L.linkLabel); l.htmlFor = 'ivLink';
        var inp = el('input'); inp.id = 'ivLink'; inp.type = 'text'; inp.readOnly = true; inp.dir = 'ltr'; inp.value = url;
        inp.addEventListener('focus', function () { inp.select(); });
        f.appendChild(l); f.appendChild(inp); card.appendChild(f);
        box.appendChild(card);
        var more = el('div', 'st-more'), chk = btn('btn-text', L.check), self = btn('btn-text', L.selfInstead), cancel = btn('btn-text', L.cancel);
        chk.addEventListener('click', function () {
          chk.disabled = true; chk.textContent = L.checking;
          fetch(C.ENDPOINT + '?token=' + encodeURIComponent(ctx.token)).then(function (r) { return r.json(); }).then(function (j) {
            if (!j || !j.ok) throw new Error('server');
            var was = IV.at; IV = j.iv || null;
            if (!IV) { unlink(); changed(); who0(); return; }
            // אם התכנים כבר נשלחו, השרת הכניס אליהם את הריאיון: טוענים את מה שיש עכשיו בשרת
            if (j.week && (!sent || sent.at !== j.week.at)) { ctx.week = j.week; view = 'interview'; load(j.week); return; }
            if (applyLink()) changed(); else paint();
            ivFresh = false; if (ctx.onLink) ctx.onLink();
            share(false, IV.at === was && !IV.at ? L.waiting(ivWho()) : '');
            var q = box.querySelector('.st-q'); if (q) q.focus({ preventScroll: true });
          }).catch(function () { chk.disabled = false; chk.textContent = L.check; cs.textContent = L.checkFail; });
        });
        self.addEventListener('click', ask);
        var other = btn('btn-text', L.otherIv); other.addEventListener('click', function () { unlink(); changed(); pick(); });
        cancel.addEventListener('click', function () { unlink(); changed(); who0(L.cancelled); });
        if (!got) more.appendChild(chk);
        if (!got) more.appendChild(self);
        if (!got) more.appendChild(other);
        more.appendChild(cancel); box.appendChild(more);
        var nav = el('div', 'st-nav'), ok = btn('btn ' + (got ? 'btn-outline' : 'btn-primary'), L.back); ok.addEventListener('click', function () { done(before || mark()); });
        nav.appendChild(ok); box.appendChild(nav);
        if (isNew) { fun('stars', card); if (ctx.onLink) ctx.onLink(); }
        h.focus({ preventScroll: true });
      }
      function who0(note) { who(); if (note) { var p = el('p', 'home-sent', note); p.setAttribute('role', 'status'); box.insertBefore(p, box.children[1] || null); } }
      function ask(first) {
        var sk = sketchOf(S.interview.sketch);
        var list = function () { return sk.q.map(function (q, k) { return { id: 'iv' + k, q: sk.legend ? q + ' (a short story, true or not)' : q }; }); };
        var s = stepper({ box: box, list: list, back: 'hub',
          get: function (k) { return S.interview.a[k]; }, set: function (k, v) { S.interview.a[k] = v; },
          onDone: function () { if (sk.legend) legend(); else done(before); } });
        var k = 0, L = list(); while (first !== true && k < L.length - 1 && (S.interview.a[k] || '').trim()) k++; s.open(k);
      }
      function legend() {
        box.innerHTML = ''; backBar(box, 'Back', 'hub');
        var card = el('div', 'st-card'), h = el('h3', 'st-q', 'Which of the stories never really happened?'); h.tabIndex = -1; card.appendChild(h);
        card.appendChild(el('p', 'fam-help', 'The answer will be printed at the bottom of the section, so readers can guess first.'));
        var rg = el('div', 'st-starters'); rg.setAttribute('role', 'group'); rg.setAttribute('aria-label', 'Which story never happened');
        [1, 2, 3].forEach(function (n) {
          var b = btn('chip', 'Story ' + n); b.setAttribute('aria-pressed', S.interview.legendFalse === n ? 'true' : 'false');
          b.addEventListener('click', function () { S.interview.legendFalse = n; changed(); legend(); });
          rg.appendChild(b);
        });
        card.appendChild(rg); box.appendChild(card);
        var nav = el('div', 'st-nav'), ok = btn('btn btn-primary', 'We\'re done with the interview'); ok.addEventListener('click', function () { done(before); });
        nav.appendChild(ok); box.appendChild(nav); h.focus({ preventScroll: true });
      }
      // 27.12: כל ריאיון שעוד לא התחיל (בלי קישור ובלי תשובה) נפתח ברשימה, והריאיון שנבחר מסומן בה
      function begun() { return (S.interview.a || []).some(function (x) { return (x || '').trim(); }); }
      return { open: function () { before = mark(); if (!S.interview || !linked() && !begun()) pick(); else if (linked()) share(); else ask(); },
        print: function (id) { var sk = sketchOf(id); if (sk) printSheet(sk); } };
    })();
    function printSheet(sk) {
      var P = $('printSheet'); P.innerHTML = ''; P.classList.remove('ps-class');
      P.appendChild(el('h1', '', 'Family interview: ' + sk.name));
      P.appendChild(el('p', 'ps-meta', (fam.lastName ? 'The ' + fam.lastName + ' Family Newsletter' : 'The Family Newsletter') + (PAR ? ', Parshat ' + PAR : '')));
      P.appendChild(el('p', 'ps-line', 'Who is being interviewed: ______________________     Interviewer: ______________________'));
      var ol = el('ol');
      sk.q.forEach(function (q) { var li = el('li'); li.appendChild(el('p', 'ps-q', sk.legend ? q + ' (a short story, true or not)' : q)); for (var k = 0; k < 4; k++) li.appendChild(el('div', 'ps-rule')); ol.appendChild(li); });
      P.appendChild(ol);
      if (sk.legend) P.appendChild(el('p', 'ps-line', 'Which story never really happened? ______'));
      P.appendChild(el('p', 'ps-foot', 'After the interview, go to your family page, choose "Family interview" and type in the answers.'));
      window.print();
    }

    // 31.12, בתי ספר (C.PUPILS): קישור אחד שהתלמידים עונים בו על שאלת השבוע (שם, כיתה ותשובה), ובית הספר בוחר מה נכנס לעלון
    var PUP = fam.pupil || null, PUPA = ctx.pupils || [], pupBusy = false, pupSay = '';
    function pupilLive() { return !!(PUP && PUP.wk === ctx.wk && PUP.q === wqText()); }
    function pupilUrl() { return location.href.replace(/[^\/]*([?#].*)?$/, '') + 'pupil.html?k=' + PUP.token; }
    function pupilIn(a) { var n = a.name + (a.cls ? ', ' + a.cls : ''); return S.weekly.some(function (w) { return (w.name || '') === n && (w.text || '') === a.text; }); }
    function pupilsBlock(card, redraw) {
      var T = C.PUPILS, box = el('div', 'pp-box'), q = wqText();
      box.appendChild(el('h4', 'pp-title', T.title)); box.appendChild(el('p', 'fam-help', T.lead));
      var st = el('p', 'inv-status'); st.setAttribute('role', 'status'); st.textContent = pupSay; pupSay = '';
      function make() {
        if (pupBusy) return; pupBusy = true;
        ctx.call('pupil_link', { q: q }).then(function (j) { PUP = j.pupil; fam.pupil = PUP; pupSay = T.made; }).catch(function () { pupSay = T.fail; })
          .then(function () { pupBusy = false; redraw(); });
      }
      if (!pupilLive()) {
        var mk = btn('btn btn-navy', PUP && PUP.wk === ctx.wk ? T.update : T.make); mk.addEventListener('click', make);
        if (PUP && PUP.wk === ctx.wk) box.appendChild(el('p', 'fam-help', T.changed));
        var r0 = el('div', 'wk-tools'); r0.appendChild(mk); box.appendChild(r0);
      } else {
        var url = pupilUrl(), f = el('div', 'field'), lb = el('label', '', T.linkLabel), inp = el('input'); inp.id = 'ppLink'; lb.htmlFor = 'ppLink';
        inp.type = 'text'; inp.readOnly = true; inp.dir = 'ltr'; inp.value = url; inp.addEventListener('focus', function () { inp.select(); });
        f.appendChild(lb); f.appendChild(inp); box.appendChild(f);
        var row2 = el('div', 'wk-tools'), cp = btn('btn btn-outline btn-sm', T.copy), wa = el('a', 'btn btn-outline btn-sm', T.whatsapp);
        cp.addEventListener('click', function () { (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { st.textContent = T.copied; }, function () { inp.focus(); inp.select(); st.textContent = T.copyManual; }); });
        wa.href = 'https://wa.me/?text=' + encodeURIComponent(T.message(fam.lastName || '', q, url)); wa.target = '_blank'; wa.rel = 'noopener';
        row2.appendChild(cp); row2.appendChild(wa); box.appendChild(row2);
        var mine = PUPA.filter(function (a) { return a.q === q; });
        box.appendChild(el('h4', 'pp-title pp-count', T.count(mine.length)));
        var re = btn('btn-text', T.refresh);
        re.addEventListener('click', function () {
          fetch(C.ENDPOINT + '?token=' + encodeURIComponent(ctx.token)).then(function (r) { return r.json(); }).then(function (j) { if (j && j.pupils) PUPA = j.pupils; pupSay = T.refreshed; }).catch(function () { pupSay = T.fail; }).then(redraw);
        });
        box.appendChild(re);
        var ul = el('ul', 'pp-list');
        mine.forEach(function (a) {
          var li = el('li', 'pp-item' + (pupilIn(a) ? ' is-in' : '')), t = el('div', 'pp-t');
          t.appendChild(el('strong', '', a.name + (a.cls ? ', ' + a.cls : ''))); t.appendChild(el('p', '', a.text)); li.appendChild(t);
          var inb = pupilIn(a), b = btn('btn btn-sm ' + (inb ? 'btn-outline' : 'btn-primary'), inb ? T.remove : T.add);
          b.setAttribute('aria-label', (inb ? T.remove : T.add) + ': ' + a.name);
          b.addEventListener('click', function () {
            var n = a.name + (a.cls ? ', ' + a.cls : '');
            if (pupilIn(a)) S.weekly = S.weekly.filter(function (w) { return !((w.name || '') === n && (w.text || '') === a.text); });
            else { S.weekly = S.weekly.filter(function (w) { return (w.name || '').trim() || (w.text || '').trim(); }); S.weekly.push({ name: n, text: a.text }); S.wq.on = true; }
            changed(); redraw();
          });
          li.appendChild(b); ul.appendChild(li);
        });
        box.appendChild(ul);
      }
      box.appendChild(st); card.appendChild(box);
    }
    function printClassSheet(q) {
      var T = C.CLASS_SHEET, P = $('printSheet'); P.innerHTML = ''; P.classList.add('ps-class');
      for (var k = 0; k < T.slips; k++) {
        var s = el('div', 'ps-slip');
        s.appendChild(el('p', 'ps-meta', T.meta(fam.lastName || '', PAR)));
        s.appendChild(el('h2', 'ps-q', q));
        s.appendChild(el('p', 'ps-line', T.who));
        for (var r = 0; r < T.rules; r++) s.appendChild(el('div', 'ps-rule'));
        P.appendChild(s);
      }
      window.print();
    }

    /* ---------- כתיבה חופשית ותמונות (כמו שהיה, ועכשיו גם החלפת תמונה) ---------- */
    function limit() {
      var MAX = maxPhotos(), w = words(compose()), over = photos.length - MAX, t;
      if (over > 0) t = 'The newsletter has room for ' + count(MAX) + ', and you added ' + photos.length + '. To send, you need to remove ' + count(over) + '.';
      else if (!photos.length) t = 'You can send up to ' + count(MAX) + '.';
      else if (over < 0) t = 'You added ' + count(photos.length) + '. Room left: ' + count(-over) + '.';
      else t = 'You added ' + count(photos.length) + ', which is exactly what fits in the newsletter.';
      $('photoLimit').textContent = t; $('photoLimit').classList.toggle('over', over > 0);
      $('pick').disabled = over >= 0; $('groupHelp').hidden = photos.length < 2;
      return over;
    }
    function renderPhotos() {
      var ul = $('photos'); ul.innerHTML = '';
      if (photos.length) photos[0].same = false;
      photos.forEach(function (p, i) {
        var li = el('li', 'home-photo'), pic = el('div', 'pic'), im = el('img'); im.src = p.url; im.alt = 'Photo ' + (i + 1);
        if (p.path) pic.appendChild(el('span', 'was', 'Already sent'));
        var del = btn('del', 'Remove'); del.setAttribute('aria-label', 'Remove photo ' + (i + 1));
        del.addEventListener('click', function () { if (!p.path) URL.revokeObjectURL(p.url); photoGone(p); photos.splice(i, 1); renderPhotos(); paint(); });
        pic.appendChild(im); pic.appendChild(del);
        var rep = btn('btn-text ph-rep', 'Replace photo'); rep.setAttribute('aria-label', 'Replace photo ' + (i + 1) + ' with another one');
        rep.addEventListener('click', function () { stepPick = { replace: p.id, view: view }; $('file').click(); });
        var cap = el('div', 'cap'), id = 'cap' + p.id, field = el('div', 'cap-field'), lab = el('label', 'cap-lab', 'Caption for photo '); lab.htmlFor = id; lab.appendChild(el('span', 'opt', '(optional)'));
        var ta = el('textarea'); ta.id = id; ta.value = p.cap; ta.placeholder = 'Who is in the photo? What is happening?'; ta.addEventListener('input', function () { p.cap = ta.value; });
        field.appendChild(lab); field.appendChild(ta);
        if (i > 0) {
          var rw = el('label', 'same'), cb = el('input'); cb.type = 'checkbox'; cb.checked = !!p.same;
          cb.addEventListener('change', function () { p.same = cb.checked; field.hidden = p.same; });
          rw.appendChild(cb); rw.appendChild(el('span', '', 'Same caption as the photo before it'));
          cap.appendChild(rw); field.hidden = !!p.same;
        }
        cap.appendChild(field); cap.appendChild(rep); li.appendChild(pic); li.appendChild(cap); ul.appendChild(li);
      });
    }
    // 28.12: ההודעה "הוספנו את הראשונות" נעלמת כשמסירים תמונה, ולא נשארת ומבלבלת
    function overGone() { var e = $('cErr'); if (!e.hidden && e.dataset.kind === 'over' && /added the first ones/.test(e.textContent)) { e.hidden = true; e.dataset.kind = ''; } }
    function groups() { var g = []; photos.forEach(function (p, i) { if (i && p.same) g[g.length - 1].push(i + 1); else g.push([i + 1]); }); return g; }

    $('cText').addEventListener('input', function () { S.free = this.value; changed(); });
    $('cNotes').addEventListener('input', function () { S.notes = this.value; saveDraft(); });
    C.ideas.forEach(function (t) { $('ideasList').appendChild(el('li', '', t)); });
    $('pick').addEventListener('click', function () { stepPick = null; $('file').click(); });
    $('file').addEventListener('change', function () {
      var files = Array.prototype.slice.call(this.files), ctxPick = stepPick; this.value = ''; stepPick = null;
      $('cErr').hidden = true;
      if (ctxPick && ctxPick.replace) {
        // החלפה: אותו מקום, אותה כותרת, תמונה חדשה
        if (!files.length) return;
        ctx.resize(files[0]).then(function (b) {
          var p = photos.filter(function (x) { return x.id === ctxPick.replace; })[0]; if (!p) return;
          if (!p.path) URL.revokeObjectURL(p.url);
          p.blob = b; p.url = URL.createObjectURL(b); p.path = ''; renderPhotos(); paint();
        });
        return;
      }
      var room = Math.max(0, maxPhotos() - photos.length);
      $('cErr').dataset.kind = '';
      if (files.length > room) { ctx.fail('cErr', 'You chose ' + count(files.length) + ', but there\'s room in the section for only ' + count(room) + ' more. We added the first ones.'); $('cErr').dataset.kind = 'over'; }
      Promise.all(files.slice(0, room).map(ctx.resize)).then(function (blobs) {
        blobs.forEach(function (b) { photos.push({ id: ++seq, blob: b, url: URL.createObjectURL(b), cap: ctxPick ? ctxPick.cap : '', same: false, step: ctxPick ? ctxPick.step : '' }); });
        renderPhotos(); paint();
        if (ctxPick && ctxPick.after && ctxPick.view === view) ctxPick.after();
      });
    });

    /* ---------- בית בעלון משותף: מייל ואישור (אברהם 20.12: "משאירה מייל וגם מאפשרת לקבל תכנים") ---------- */
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (house) {
      $('hMailTitle').textContent = U.houseMailTitle; $('hEmailHelp').textContent = U.houseMailHelp;
      $('hEmailErr').textContent = U.houseMailErr; $('hConsentErr').textContent = U.houseConsentErr;
      $('hConsentText').textContent = C.HOUSE_CONSENT;
      $('hEmail').value = house.email || ''; $('hConsent').checked = !!house.consent;
      $('hEmail').addEventListener('input', function () { $('hEmailErr').hidden = true; $('hEmail').removeAttribute('aria-invalid'); });
      $('hConsent').addEventListener('change', function () { if ($('hConsent').checked) { $('hConsentErr').hidden = true; $('hConsent').removeAttribute('aria-invalid'); } });
    }
    // 21.12 (חוות הדעת של GPT, אברהם: "תבצע את כולם"): מייל לא תנאי לשליחת תכנים. בית שמשאיר מייל מאשר קבלת מיילים;
    // בית שלא משאיר, משתתף בעלון בלי לקבל אותו במייל. -> הכתובת, '' (בלי מייל) או null (צריך לתקן)
    function houseContact() {
      var em = $('hEmail').value.trim();
      if (!em) { $('hEmailErr').hidden = true; $('hConsentErr').hidden = true; $('hEmail').removeAttribute('aria-invalid'); $('hConsent').removeAttribute('aria-invalid'); return ''; }
      var okMail = EMAIL_RE.test(em), okConsent = $('hConsent').checked;
      $('hEmailErr').hidden = okMail; $('hConsentErr').hidden = okConsent;
      if (okMail) $('hEmail').removeAttribute('aria-invalid'); else $('hEmail').setAttribute('aria-invalid', 'true');
      if (okConsent) $('hConsent').removeAttribute('aria-invalid'); else $('hConsent').setAttribute('aria-invalid', 'true');
      if (!okMail) { $('hEmail').focus(); return null; }
      if (!okConsent) { $('hConsent').focus(); return null; }
      return em;
    }

    /* ---------- המסע השבועי (אברהם 24.12, האפיון שכתב עם GPT): תמונות -> שאלה אחת כמו קלף -> סיום -> רעיון לשבוע הבא ----------
       אין כאן טופס ואין "הזנה חופשית": זו הדרך היחידה למלא. מה שנאסף נשמר באותו מבנה כמו קודם (photos, S.weekly, S.free),
       ולכן השליחה, הטיוטה והבנייה של העלון לא השתנו. הנוסחים: js/qbank.js (ui.jr). */
    var justSent = false;
    function bars() {
      if (freeFirst && view !== 'journey') { $('cSendBar').hidden = !(view === 'hub' && hasContent()); $('hMail').hidden = true; return; }
      var atEnd = view === 'journey' && journey && journey.step() === 'end';
      $('cSendBar').hidden = !(atEnd && hasContent());
      if (atEnd && !$('cSend').disabled) { $('cSend').dataset.label = same() ? U.jr.endFinish : sent ? U.jr.endSendAgain : U.jr.endSend; $('cSend').textContent = $('cSend').dataset.label; }
      $('hMail').hidden = !(house && atEnd);
    }
    var journey = (function () {
      var box = $('fJourney'), J = U.jr, E = U.ev, step = 'hi', flipped = false, flipIn = false, tool = '', status = '', evDraft = null;
      function syncWq() { if (!extended) S.wq.on = weeklyAns().length > 0; }
      function to(s, focus) {
        step = s; if (view !== 'journey') return;
        if (s !== 'end') autoState = '';
        draw(); bars();
        if (s === 'end') send(true);
        if (focus !== false) { var h = box.querySelector('[data-focus]'); if (h) h.focus({ preventScroll: true }); $('p-content').scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }); }
      }
      function top(count, back) {
        var t = el('div', 'st-top');
        if (back) { var b = btn('btn-text', 'Back'); b.addEventListener('click', function () { to(back); }); t.appendChild(b); }
        if (count) t.appendChild(el('span', 'st-count', count));
        box.appendChild(t);
        var n = { photos: 1, q: 2, end: 3 }[step];
        if (n) { var d = el('ol', 'st-dots jr-dots'); d.setAttribute('aria-hidden', 'true'); [1, 2, 3].forEach(function (k) { d.appendChild(el('li', k === n ? 'cur' : k < n ? 'done' : '')); }); box.appendChild(d); }
      }
      function title(text, cls) { var h = el('h3', cls || 'st-q', text); h.tabIndex = -1; h.setAttribute('data-focus', ''); return h; }

      /* פתיחה: העלון כבר שלם, וזו תוספת ולא מטלה */
      function hi() {
        var card = el('div', 'st-card jr-hi' + (reduce ? '' : ' in-next'));
        card.appendChild(icon('newspaper', 'jr-hi-ic'));
        card.appendChild(el('p', 'jr-fun', J.hiFun));
        card.appendChild(el('p', 'jr-tag', J.hiTag));
        card.appendChild(title(J.hiTitle, 'cw-title'));
        card.appendChild(el('p', 'cw-lead', house ? J.hiHouse(fam.lastName || '', fam.group) : J.hiText));
        card.appendChild(el('p', 'fam-help jr-how', J.hiHow));
        var dl = house ? C.deadlineText(ctx.deadline) : '';
        if (dl) card.appendChild(el('p', 'jr-deadline', J.hiDeadline(dl)));
        if (house) {
          // שם הבית כמו שיופיע בעלון (אברהם 20.12: "משפחת כהן מירושלים")
          var f = el('div', 'field st-label'), l = el('label', '', J.hiLabel); l.htmlFor = 'houseLabel';
          var inp = el('input'); inp.id = 'houseLabel'; inp.type = 'text'; inp.maxLength = 60; inp.value = S.label || ''; inp.placeholder = J.hiLabelPh;
          inp.addEventListener('input', function () { S.label = inp.value; changed(); });
          f.appendChild(l); f.appendChild(inp); card.appendChild(f);
        }
        box.appendChild(card);
        var nav = el('div', 'st-nav'), go1 = btn('btn btn-primary btn-lg', J.hiGo);
        go1.addEventListener('click', function () { fun('stars', go1); to('photos'); });
        nav.appendChild(go1); box.appendChild(nav);
        if (evOn) {
          var t0 = evText();
          box.appendChild(offer('party-popper', t0 ? E.homeHas(t0.full) : E.ask, t0 ? E.toolChange : E.askText, '', 'off-ev jr-iv', function () { to('event'); }));
        }
      }

      /* אירוע משפחתי של השבוע: מי שהשיק את העלון בוחר את סוג האירוע וכותב מי בעל השמחה */
      function eventStep() {
        if (!evOn) { to('q'); return; }
        if (!evDraft) evDraft = { kind: EV ? EV.kind : '', name: EV ? EV.name : '', custom: EV ? EV.custom || '' : '' };
        var D = evDraft, t = el('div', 'st-top'), bk = btn('btn-text', E.back); bk.addEventListener('click', function () { evDraft = null; to('q'); }); t.appendChild(bk); box.appendChild(t);
        var card = tint(el('div', 'st-card jr-card jr-front jr-evform'), 'event');
        card.appendChild(icon('party-popper', 'st-ic')); card.appendChild(title(E.formTitle));
        card.appendChild(el('p', 'fam-help', extended ? E.formLeadShared : E.formLead));
        var rg = el('div', 'st-starters jr-ev-kinds'); rg.setAttribute('role', 'group'); rg.setAttribute('aria-label', E.kindLabel); rg.appendChild(el('span', 'st-starters-h', E.kindLabel));
        C.EVENTS.forEach(function (k) {
          var b = btn('chip', k.name); b.setAttribute('aria-pressed', D.kind === k.id ? 'true' : 'false');
          b.addEventListener('click', function () { D.kind = k.id; to('event', false); var p = box.querySelector('.jr-ev-kinds [aria-pressed="true"]'); if (p) p.focus(); });
          rg.appendChild(b);
        });
        card.appendChild(rg);
        var kind = C.eventKind(D.kind), cu = null;
        if (D.kind === 'other') {
          var f0 = el('div', 'field'), l0 = el('label', '', E.customLabel); l0.htmlFor = 'evCustom'; cu = el('input'); cu.id = 'evCustom'; cu.type = 'text'; cu.maxLength = 40; cu.value = D.custom; cu.placeholder = E.customPh;
          cu.addEventListener('input', function () { D.custom = cu.value; }); f0.appendChild(l0); f0.appendChild(cu); card.appendChild(f0);
        }
        var f1 = el('div', 'field'), l1 = el('label', '', E.nameLabel); l1.htmlFor = 'evName'; var nm = el('input'); nm.id = 'evName'; nm.type = 'text'; nm.maxLength = 40; nm.value = D.name; nm.placeholder = E.namePh; nm.autocomplete = 'off';
        nm.addEventListener('input', function () { D.name = nm.value; }); f1.appendChild(l1); f1.appendChild(nm);
        if (kind && kind.baby) f1.appendChild(el('p', 'fam-help', E.nameBaby));
        card.appendChild(f1);
        var err = el('p', 'home-err'); err.setAttribute('role', 'alert'); err.hidden = true; card.appendChild(err);
        box.appendChild(card);
        function bad(text, node) { err.textContent = text; err.hidden = false; if (node) node.focus(); }
        function after(j) {
          EV = j.event || null; evDraft = null; flipped = true; flipIn = true;
          if (extended) setShared(j.shared || null);
          saveDraft(); paint(); if (extended && ctx.onShared) ctx.onShared(); if (ctx.onEvent) ctx.onEvent();
        }
        var nav = el('div', 'st-nav'), sv = btn('btn btn-primary btn-lg', E.save);
        sv.addEventListener('click', function () {
          err.hidden = true;
          var ev = { kind: D.kind, name: D.name.replace(/\s+/g, ' ').trim(), custom: D.custom.replace(/\s+/g, ' ').trim() };
          if (!kind) { bad(E.errKind, box.querySelector('.jr-ev-kinds .chip')); return; }
          if (ev.kind === 'other' && ev.custom.length < 2) { bad(E.errCustom, cu); return; }
          if (ev.name.length < 2) { bad(E.errName, nm); return; }
          sv.disabled = true; sv.textContent = E.saving;
          ctx.call('event', { on: '1', kind: ev.kind, name: ev.name, custom: ev.custom, q: (C.eventQs(ev, true)[0] || {}).q || '' }).then(function (j) {
            after(j); fun('stars', sv); to('q');
          }).catch(function () { sv.disabled = false; sv.textContent = E.save; bad(E.errFail); });
        });
        nav.appendChild(sv); box.appendChild(nav);
        if (EV) {
          var more = el('div', 'st-more'), rm = btn('btn-text', E.remove);
          rm.addEventListener('click', function () {
            rm.disabled = true;
            ctx.call('event', { on: '0' }).then(function (j) { after(j); to('q'); }).catch(function () { rm.disabled = false; bad(E.errFail); });
          });
          more.appendChild(rm); box.appendChild(more);
        }
      }
      // מה שמי שהשיק את העלון רואה מתחת לשאלה: להגריל, לבחור מהרשימה, לנסח בעצמו, או אירוע משפחתי
      function tools(qNow, evt) {
        var tl = el('div', 'jr-tools'); tl.appendChild(el('p', 'fam-help', evt ? E.toolHas(evt.full) : extended ? J.qLauncherShared : J.qLauncher));
        var bar = el('div', 'jr-tools-bar');
        if (!evt) {
          var dr = btn('btn btn-outline btn-sm', J.qDraw), pk = btn('btn btn-outline btn-sm', J.qPick), ow = btn('btn btn-outline btn-sm', J.qOwn);
          dr.addEventListener('click', function () { var all = sharedList().filter(function (x) { return x !== qNow; }); setQuestion(all[Math.floor(Math.random() * all.length)], false); });
          pk.setAttribute('aria-expanded', tool === 'pick' ? 'true' : 'false'); ow.setAttribute('aria-expanded', tool === 'own' ? 'true' : 'false');
          pk.addEventListener('click', function () { tool = tool === 'pick' ? '' : 'pick'; to('q', false); var s0 = box.querySelector('.qp-cat[aria-pressed="true"]'); if (s0) { s0.focus({ preventScroll: true }); box.querySelector('.qp').scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); } });
          ow.addEventListener('click', function () { tool = tool === 'own' ? '' : 'own'; to('q', false); var s1 = box.querySelector('#jrOwn'); if (s1) s1.focus(); });
          bar.appendChild(dr); bar.appendChild(pk); bar.appendChild(ow);
        }
        if (evOn) { var eb = btn('btn btn-outline btn-sm jr-ev-btn', evt ? E.toolChange : E.toolAdd); eb.addEventListener('click', function () { tool = ''; to('event'); }); bar.appendChild(eb); }
        tl.appendChild(bar);
        if (!evt && tool === 'pick') tl.appendChild(questionPicker(qNow, function (q) { setQuestion(q, false); }));
        if (!evt && tool === 'own') {
          var fo = el('div', 'field'), lo = el('label', '', J.qOwnLabel), to2 = el('textarea'); lo.htmlFor = 'jrOwn'; to2.id = 'jrOwn'; to2.rows = 2; to2.maxLength = 200;
          to2.value = (extended ? SH.own : S.wq.own) ? qNow : '';
          var sv = btn('btn btn-navy btn-sm', J.qOwnSave);
          sv.addEventListener('click', function () { var t2 = to2.value.replace(/\s+/g, ' ').trim(); if (t2.length < 3) { to2.focus(); return; } setQuestion(t2, true); });
          fo.appendChild(lo); fo.appendChild(to2); tl.appendChild(fo); tl.appendChild(sv);
        }
        var st = el('p', 'inv-status', status); st.setAttribute('role', 'status'); tl.appendChild(st); status = '';
        box.appendChild(tl);
      }
      // משפחה אחת בשבוע של אירוע: רשימת השאלות של האירוע, ועונים על מה שרוצים
      function eventList(evt) {
        var card = tint(el('div', 'st-card jr-card jr-front jr-ev' + (reduce ? '' : ' in-next')), 'event');
        card.appendChild(icon('party-popper', 'st-ic'));
        card.appendChild(el('p', 'jr-tag', E.label));
        card.appendChild(title(E.listTitle(evt.full)));
        card.appendChild(el('p', 'fam-help', E.listLead));
        var prog = el('p', 'jr-ev-done'); prog.setAttribute('role', 'status');
        function upd() { var k = evAnswered().length; prog.textContent = k ? E.done(k) : ''; }
        var ol = el('ol', 'jr-ev-list');
        evQs().forEach(function (q, k) {
          var li = el('li', 'jr-ev-item' + ((S.guided[q.id] || '').trim() ? ' has' : '')), id = 'jrev' + k, lab = el('label', 'jr-ev-q', q.q); lab.htmlFor = id;
          var num = el('span', 'jr-ev-n', String(k + 1)); num.setAttribute('aria-hidden', 'true');
          var ta = el('textarea'); ta.id = id; ta.rows = 2; ta.value = S.guided[q.id] || ''; ta.placeholder = E.answer;
          ta.addEventListener('input', function () { S.guided[q.id] = ta.value; li.classList.toggle('has', !!ta.value.trim()); changed(); upd(); });
          li.appendChild(num); li.appendChild(lab); li.appendChild(ta); ol.appendChild(li);
        });
        card.appendChild(ol); card.appendChild(prog); upd(); box.appendChild(card);
        if (!house) tools('', evt);
        var nav = el('div', 'st-nav'), ok = btn('btn btn-primary btn-lg', J.qDone);
        ok.addEventListener('click', function () { changed(); if (evAnswered().length) fun('done', ok); to('end'); });
        nav.appendChild(ok); box.appendChild(nav);
      }

      /* צעד 1: תמונות. לא חובה, ולא חייבות להיות מהשבוע האחרון */
      function photosStep() {
        top(J.phCount, firstStep() === 'hi' ? 'hi' : '');      // בלי דף פתיחה: "חזרה לבית העלון" שמעליו מספיק
        var room = Math.max(0, maxPhotos() - photos.length), card = el('div', 'st-card jr-photos' + (reduce ? '' : ' in-next'));
        card.appendChild(icon('camera-with-flash', 'st-ic'));
        card.appendChild(title(J.phTitle));
        card.appendChild(el('p', 'fam-help', J.phText(Math.max(1, maxPhotos()))));
        card.appendChild(el('p', 'fam-help jr-any', J.phAny));
        if (photos.length) {
          var ul = el('ul', 'jr-thumbs');
          photos.forEach(function (p, k) {
            var li = el('li', 'jr-thumb'), im = el('img'); im.src = p.url; im.alt = 'Photo ' + (k + 1) + ' you chose';
            var id = 'jrcap' + p.id, lab = el('label', 'cap-lab', 'Caption for photo '); lab.htmlFor = id; lab.appendChild(el('span', 'opt', '(optional)'));
            var cap = el('input'); cap.id = id; cap.type = 'text'; cap.maxLength = 90; cap.value = p.cap || ''; cap.placeholder = J.phCap;
            cap.addEventListener('input', function () { p.cap = cap.value; renderPhotos(); });
            var del = btn('btn-text', 'Remove'); del.setAttribute('aria-label', 'Remove photo ' + (k + 1));
            del.addEventListener('click', function () {
              var at = photos.indexOf(p); if (at < 0) return;
              if (!p.path) URL.revokeObjectURL(p.url); photoGone(p); photos.splice(at, 1); renderPhotos(); paint(); to('photos', false);
            });
            li.appendChild(im); li.appendChild(lab); li.appendChild(cap); li.appendChild(del); ul.appendChild(li);
          });
          card.appendChild(ul);
        }
        var pick = btn('ph-invite jr-pick' + (room ? '' : ' is-full')), t = el('span', 'ph-invite-t');
        pick.appendChild(icon('framed-picture', 'ph-invite-ic'));
        t.appendChild(el('span', 'ph-invite-name', room ? (photos.length ? J.phMore : J.phPick) : J.phFull));
        t.appendChild(el('span', 'ph-invite-text', room ? U.photoRoom(room) : U.photoFull));
        pick.appendChild(t); pick.disabled = !room;
        pick.addEventListener('click', function () { stepPick = { step: '', cap: '', after: function () { fun('stars', card); to('photos', false); }, view: view }; $('file').click(); });
        card.appendChild(pick); card.appendChild(el('p', 'ph-privacy', U.photoPrivacy));
        box.appendChild(card);
        var nav = el('div', 'st-nav'), nx = btn('btn btn-primary', J.phNext);
        nx.addEventListener('click', function () { to('q'); });
        nav.appendChild(nx); box.appendChild(nav);
        if (!photos.length) { var more = el('div', 'st-more'), sk = btn('btn-text', J.phSkip); sk.addEventListener('click', function () { to('q'); }); more.appendChild(sk); box.appendChild(more); }
      }

      /* צעד 2: שאלה אחת, כמו קלף שנשלף. מי שהשיק את העלון בוחר אותה: מגריל שוב, בוחר מהרשימה, או מנסח בעצמו */
      function setQuestion(q, own) {
        tool = '';
        if (!extended) { S.wq.q = q === WQ && !own ? '' : q; S.wq.own = !!own; flipIn = true; changed(); to('q', false); return; }
        status = J.qSaving; to('q', false);
        ctx.call('shared_question', { mode: own ? 'own' : 'list', q: q }).then(function (j) {
          setShared(j.shared || null); status = ''; flipIn = true; saveDraft(); paint(); to('q', false); if (ctx.onShared) ctx.onShared();
        }).catch(function () { status = J.qErr; to('q', false); });
      }
      function question() {
        top(J.qCount, 'photos');
        var off = extended && SH && SH.off, qNow = wqText(), cat = catOf(qNow), evt = evText();
        if (off && house) { to('end'); return; }
        if (evt && !extended) { eventList(evt); return; }
        var evHere = !!evt && !off && (evQs()[0] || {}).q === qNow;      // בעלון משותף: השאלה המשותפת היא השאלה הראשונה של האירוע
        if (weeklyAns().length || off || evt) flipped = true;
        if (!flipped) {
          // גב הקלף
          var back = el('div', 'st-card jr-card jr-back' + (reduce ? '' : ' in-next'));
          back.appendChild(icon('wrapped-gift', 'jr-back-ic'));
          back.appendChild(title(J.qBackTitle));
          back.appendChild(el('p', 'fam-help', J.qBackText));
          var fl = btn('btn btn-primary btn-lg', J.qFlip);
          fl.addEventListener('click', function () {
            flipped = true; flipIn = true; fun('stars', fl);
            if (reduce) { to('q'); return; }
            back.classList.add('is-out'); setTimeout(function () { to('q'); }, 260);
          });
          back.appendChild(fl); box.appendChild(back);
          return;
        }
        var card = tint(el('div', 'st-card jr-card jr-front' + (flipIn && !reduce ? ' is-in' : '')), evHere ? 'event' : cat.id); flipIn = false;
        card.appendChild(icon(evHere ? 'party-popper' : cat.icon, 'st-ic'));
        card.appendChild(el('p', 'jr-tag', off ? U.shared.name : evHere ? E.tag(evt.full) : cat.head));
        card.appendChild(title(off ? J.qOff : qNow));
        if (!off) {
          card.appendChild(el('p', 'fam-help', J.qLead));
          if (house) card.appendChild(el('p', 'st-optional', J.qOptional));
          if (!S.weekly.length) S.weekly.push({ name: '', text: '' });
          var list = el('div', 'wk-list jr-answers');
          S.weekly.forEach(function (w, k) {
            var rw = el('div', 'wk-row'), idn = 'jrn' + k, ida = 'jra' + k;
            var f1 = el('div', 'field'), l1 = el('label', '', J.qWho); l1.htmlFor = idn; var n = el('input'); n.id = idn; n.type = 'text'; n.maxLength = 40; n.value = w.name || ''; n.placeholder = J.qWhoPh; n.autocomplete = 'off';
            n.addEventListener('input', function () { w.name = n.value; syncWq(); changed(); });
            f1.appendChild(l1); f1.appendChild(n);
            var f2 = el('div', 'field'), l2 = el('label', '', J.qAns); l2.htmlFor = ida; var a = el('textarea'); a.id = ida; a.rows = 3; a.value = w.text || '';
            var cnt = el('p', 'fam-help jr-words'); cnt.setAttribute('role', 'status');
            function count() { cnt.textContent = J.qWords(words(a.value), C.ANSWER_MAX_WORDS); }
            a.addEventListener('input', function () { w.text = a.value; syncWq(); changed(); count(); });
            count(); f2.appendChild(l2); f2.appendChild(a); f2.appendChild(cnt);
            rw.appendChild(f1); rw.appendChild(f2);
            if (S.weekly.length > 1) { var del = btn('btn-text wk-del', J.qDel); del.addEventListener('click', function () { S.weekly.splice(k, 1); syncWq(); changed(); to('q', false); }); rw.appendChild(del); }
            list.appendChild(rw);
          });
          card.appendChild(list);
          var add = btn('btn btn-outline btn-sm jr-add', J.qAdd);
          add.addEventListener('click', function () { S.weekly.push({ name: '', text: '' }); to('q', false); var ins = box.querySelectorAll('.wk-row input'); if (ins.length) ins[ins.length - 1].focus(); });
          card.appendChild(add);
          var q2 = evt && extended ? evQs()[1] : null;
          if (q2) {
            // השאלה השנייה של האירוע: התשובה נכתבת בעלון תחת שם הבית, עם כותרת קצרה
            var f3 = el('div', 'field jr-ev2'), l3 = el('label', 'jr-ev-q', q2.q); l3.htmlFor = 'jrev2';
            var t3 = el('textarea'); t3.id = 'jrev2'; t3.rows = 3; t3.value = S.guided[q2.id] || ''; t3.placeholder = E.answer;
            t3.addEventListener('input', function () { S.guided[q2.id] = t3.value; changed(); });
            f3.appendChild(el('p', 'jr-tag jr-tag-sm', E.second)); f3.appendChild(l3); f3.appendChild(t3); card.appendChild(f3);
          }
        }
        box.appendChild(card);
        if (!house) tools(qNow, evt);
        var nav = el('div', 'st-nav'), ok = btn('btn btn-primary btn-lg', J.qDone);
        ok.addEventListener('click', function () { syncWq(); changed(); if (weeklyAns().length) fun('done', ok); to('end'); });
        nav.appendChild(ok); box.appendChild(nav);
        var more = el('div', 'st-more'), sk = btn('btn-text', J.qSkip); sk.addEventListener('click', function () { to('end'); }); more.appendChild(sk); box.appendChild(more);
      }

      /* צעד 3: סיום חגיגי, "יש דבר נוסף?", ריאיון מוצע בכל שבוע, ושליחה */
      function end() {
        top(J.endCount, 'q');
        var has = hasContent(), card = el('div', 'st-card jr-end' + (reduce ? '' : ' in-next'));
        card.appendChild(icon(has ? 'party-popper' : 'sparkles', 'st-ic'));
        card.appendChild(title(has ? J.endTitle : J.endTitleEmpty));
        card.appendChild(el('p', 'fam-help', has ? J.endText : J.endTextEmpty));
        var rows = el('ul', 'cw-rows jr-rows');
        row(rows, 'framed-picture', J.rowPhotos(photos.length), photos.length ? (photos.every(function (p) { return p.path; }) ? 'Going into the newsletter' : J.rowWait) : '', J.endEditPhotos, function () { to('photos'); }, 'Optional');
        var evt = evText();
        if (evt && !extended) row(rows, 'party-popper', E.row(evAnswered().length), evAnswered().length ? evt.full : '', E.edit, function () { to('q'); }, evt.full);
        else if (!(extended && SH && SH.off)) row(rows, 'red-question-mark', J.rowAnswers(weeklyAns().length), weeklyAns().length ? wqText() : '', J.endEditQ, function () { to('q'); }, wqText());
        card.appendChild(rows);
        var stat = el('p', 'jr-saved'); stat.id = 'jrSaved'; stat.setAttribute('role', 'status'); card.appendChild(stat);
        var f = el('div', 'field jr-more'), l = el('label', '', J.endMore); l.htmlFor = 'jrFree';
        var ta = el('textarea'); ta.id = 'jrFree'; ta.rows = 3; ta.value = S.free; ta.placeholder = J.endMorePh;
        var room = el('p', 'st-room');
        function upd() { var left = extended ? wordCap() - ownWords() : null; room.textContent = left == null || left > 15 ? '' : left >= 0 ? U.endWords(left) : U.endOver(-left); room.classList.toggle('over', left != null && left < 0); }
        ta.addEventListener('input', function () { S.free = ta.value; $('cText').value = ta.value; changed(); upd(); bars(); sayState(); });
        f.appendChild(l); f.appendChild(el('p', 'fam-help', J.endMoreHelp)); f.appendChild(ta); f.appendChild(room); upd();
        card.appendChild(f); box.appendChild(card);
        if (!house && showInterviews) {
          // ריאיון: מוצע בכל שבוע למי שהשיק את העלון, כל שבוע סקיצה אחרת (אברהם 24.12)
          var iv = S.interview && sketchOf(S.interview.sketch), ia = iv ? (S.interview.a || []).filter(function (x) { return (x || '').trim(); }).length : 0;
          var sug = ivSuggest();
          var live = iv && (ia || linked());
          box.appendChild(offer('microphone', J.ivTitle, live ? (linked() && !ia ? U.ivl.stateWaiting(ivWho()) : J.ivHas(ivWho() || iv.name)) : J.ivText(sug.name), '', 'off-iv jr-iv', function () {
            go('interview');       // בלי ריאיון פעיל נפתחת הרשימה, וההצעה של השבוע מסומנת בה
          }));
        }
        $('cSend').dataset.label = same() ? J.endFinish : sent ? J.endSendAgain : J.endSend;
        if (!$('cSend').disabled) $('cSend').textContent = $('cSend').dataset.label;
        sayState();
      }
      // מה קרה לשליחה שיצאה כשהגענו למסך הסיום
      function sayState() {
        var p = $('jrSaved'); if (!p) return;
        var unsent = hasContent() && !same();
        var t = autoState === 'busy' ? J.endSaving : autoState === 'lost' ? J.endLost : unsent ? J.endNotSent : (autoState === 'ok' || sent) && hasContent() ? J.endSaved : '';
        p.textContent = t; p.hidden = !t; p.dataset.state = autoState === 'busy' ? 'busy' : autoState === 'lost' || unsent ? 'wait' : 'ok';
        if (autoState === 'ok') { var r = box.querySelector('.jr-rows .cw-row-state'); if (r && photos.length) r.textContent = 'Going into the newsletter'; }
      }

      /* אחרי השליחה: רעיון קטן לשבוע הבא, וטיפ אחד למי שהשיק את העלון */
      function nextTip() {
        if (house) return null;
        var L = C.TIPS.filter(function (t) { return !t.extended || extended; }), key = 'fam-leaflet:tip:' + ctx.token.slice(-10), n = 0;
        try { n = Number(localStorage.getItem(key) || 0) || 0; localStorage.setItem(key, String(n + 1)); } catch (e) {}
        return L.length ? L[n % L.length] : null;
      }
      function next() {
        var card = el('div', 'st-card jr-next' + (reduce ? '' : ' in-next'));
        card.appendChild(icon('party-popper', 'st-ic'));
        card.appendChild(title(house ? J.nextTitleHouse : J.nextTitle));
        var idea = el('div', 'jr-idea'); idea.appendChild(icon('light-bulb', 'jr-idea-ic'));
        var it = el('div'); it.appendChild(el('p', 'jr-idea-h', J.nextIdeaTitle)); it.appendChild(el('p', 'jr-idea-t', J.nextIdea)); idea.appendChild(it);
        card.appendChild(idea);
        card.appendChild(el('p', 'fam-help jr-tease', J.nextTease));
        box.appendChild(card);
        var tip = nextTip();
        if (tip) {
          var tc = el('div', 'jr-tip'); tc.appendChild(el('p', 'jr-tip-h', J.tipTitle)); tc.appendChild(el('p', 'jr-tip-t', tip.text));
          var ta = el('a', 'btn btn-outline btn-sm', tip.act); ta.href = tip.go; tc.appendChild(ta); box.appendChild(tc);
        }
        var nav = el('div', 'st-nav'), ed = btn('btn btn-outline', J.nextEdit), hm = el('a', 'btn btn-primary', J.nextHome); hm.href = '#';
        ed.addEventListener('click', function () { to('end'); });
        nav.appendChild(ed); nav.appendChild(hm); box.appendChild(nav);
      }
      function draw() { box.innerHTML = ''; ({ hi: hi, photos: photosStep, q: question, end: end, next: next, event: eventStep })[step](); box.dataset.step = step; }
      return { draw: draw, to: to, status: sayState, step: function () { return step; }, set: function (s) { step = s; } };
    })();

    /* ---------- שליחה ---------- */
    var sending = false, autoState = '';
    function send(quiet) {
      quiet = quiet === true;
      if (sending) return;
      var text = compose().trim();
      if (quiet) {
        // 25.12 (אברהם: "צרפתי תמונות לעלון שלנו והם לא הוזנו"): מסך הסיום אומר "הוספתם לעלון", ולכן מה שנאסף נשלח כבר כשמגיעים אליו.
        var qm = house ? $('hEmail').value.trim() : '';
        if ((!text && !photos.length) || overWords() > 0 || photos.length > maxPhotos() || same()) return;
        if (qm && (!EMAIL_RE.test(qm) || !$('hConsent').checked)) return;
      }
      if (!quiet && view === 'journey' && same()) { journey.to('next'); return; }
      if (!text && !photos.length) { ctx.fail('cErr', 'To send, answer at least one question, write something or add a photo.'); $('cErr').scrollIntoView({ block: 'center' }); return; }
      if (overWords() > 0) { ctx.fail('cErr', 'You wrote ' + ownWords() + ' words, and the section has room for up to ' + wordCap() + '. You can shorten one of the answers, and then send.'); $('cErr').scrollIntoView({ block: 'center' }); return; }
      if (limit() > 0) { ctx.fail('cErr', $('photoLimit').textContent); $('cErr').scrollIntoView({ block: 'center' }); return; }
      var houseMail = '';
      if (house) { houseMail = quiet ? $('hEmail').value.trim() : houseContact(); if (houseMail === null) return; }
      if (same()) { ctx.fail('cErr', 'This is exactly what you already sent us this week. To send again, add or change something.'); $('cErr').scrollIntoView({ block: 'center' }); return; }
      photos.forEach(function (p) { if (p.same) p.cap = ''; });
      var keep = photos.filter(function (p) { return p.path; }).map(function (p) { return { path: p.path, caption: p.cap.trim() }; });
      var neu = photos.filter(function (p) { return !p.path; });
      photos = photos.filter(function (p) { return p.path; }).concat(neu);
      var data = { text: text, free: S.free.trim(), notes: S.notes.trim(), parts: parts(), target: fam.contentTarget || '', targetName: fam.contentTargetName || '', photoGroups: groups(), keep: keep };
      if (house) { data.householdLabel = (S.label || '').trim(); data.houseEmail = houseMail; data.houseConsent = !!houseMail; data.houseConsentText = houseMail ? C.HOUSE_CONSENT : ''; }
      if (quiet) {
        var order = photos.slice(), snap = JSON.stringify([text, order.length]);
        sending = true; autoState = 'busy'; journey.status(); $('cSend').disabled = true;
        ctx.post('content', data, neu).then(function (j) {
          var w = j.week;
          if (!w || (w.photos || []).length !== order.length) { autoState = w ? 'lost' : 'fail'; if (w) { dropDraft(); load(w); } return; }
          sent = w; order.forEach(function (p, i) { p.path = w.photos[i].path; });
          if (house && houseMail) { house.email = houseMail; house.consent = true; }
          if (JSON.stringify([compose().trim(), photos.length]) === snap) { dropDraft(); $('cDraft').hidden = true; }
          autoState = 'ok'; renderPhotos(); paint(); if (ctx.onSent) ctx.onSent();
        }).catch(function () { autoState = 'fail'; }).then(function () {
          sending = false; $('cSend').disabled = false; bars(); journey.status();
        });
        return;
      }
      var asked = photos.length;
      ctx.submit($('cSend'), 'cErr', 'cOk', function () {
        return ctx.post('content', data, neu).then(function (j) {
          if (j.week && (j.week.photos || []).length < asked) setTimeout(function () { ctx.fail('cErr', U.jr.endLost); }, 50);
          dropDraft(); $('cDraft').hidden = true; justSent = true; load(j.week || null); fun('send');
          if (house && houseMail) { house.email = houseMail; house.consent = true; }
        });
      }, house ? U.houseSent : U.sent);
    }
    $('cSend').addEventListener('click', send);
    window.addEventListener('beforeunload', function (e) {
      if (sending || (photos.some(function (p) { return !p.path; }) && !same())) { e.preventDefault(); e.returnValue = ''; }
    });
    $('cDraftDrop').addEventListener('click', function () { dropDraft(); $('cDraft').hidden = true; load(sent); });
    $('freeBack').addEventListener('click', function () { go(hasContent() ? 'hub' : 'choose'); });
    var freeBefore = null;
    $('freeDone').addEventListener('click', function () { done(freeBefore || mark()); freeBefore = null; });
    load(ctx.week);

    // מה שהאזור האישי צריך מכאן: לפתוח את המילוי, או ישר שאלה לשולחן השבת / ריאיון (מתפריט ההגדרות)
    return {
      start: function () { if (freeFirst) { go(hasContent() || sent ? 'hub' : 'free'); return; } journey.set(hasContent() || sent ? 'end' : firstStep()); go('journey'); },
      open: function (v) { if (freeFirst && v !== 'interview') { go(v === 'shared' || v === 'weekly' ? 'weekly' : hasContent() || sent ? 'hub' : 'free'); return; } if (v === 'event') { journey.set(evOn ? 'event' : 'q'); go('journey'); return; } if (v === 'shared' || v === 'weekly') { journey.set('q'); go('journey'); return; } go(v); },
      // האירוע המשפחתי של השבוע: מה להציג בבית העלון (on = אפשר לקבוע אירוע, full = "בר המצווה של נועם")
      event: function () { var t = evText(); return { on: evOn, full: t ? t.full : '' }; },
      // השאלה המשותפת: מה היא עכשיו, ועדכון אחרי שהמארגנים בחרו אחרת בבית העלון
      shared: function () { return SH; },
      setShared: function (x) { setShared(x); saveDraft(); paint(); },
      sharedAnswered: function () { return weeklyAns().length > 0; },
      // ריאיון למילוי עצמי: מה להציג בבית העלון (null = אין קישור פעיל)
      ivLink: function () { return linked() ? { who: ivWho(), answered: !!IV.at } : null; },
      // דף ריאיון להדפסה, מההגדרות (אברהם 27.12: "שבהגדרות יהיה אופציה להדפסה של הראיונות")
      printInterview: function (id) { interview.print(id); },
      has: hasContent,
      sent: function () { return !!sent; },
      parasha: PAR
    };
  }
  window.FamilyFill = { mount: mount, questionPicker: questionPicker, sharedList: sharedList, sharedDefault: sharedDefault, weeklyQuestion: weeklyQuestion, shabbat: shabbat, parasha: function () { return C.parashot[shabbat()] || ''; } };
})();
