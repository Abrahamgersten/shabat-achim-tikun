/* עלון משפחתי - אשף ההרשמה. שלבים: פתיחה, למי העלון, פרטים, לוגו, עיצוב, רקע, שם העלון, מדורים, מסלול, סיכום, סיום. רק הפתקית לא נשאלת: היא מתחלפת בכל שבוע (C.SIGNUP_SKIP, אברהם 21.12).
   כל הנוסחים והמחירים ב-config.js. המצב נשמר במכשיר (localStorage) כדי שרענון לא ימחק את מה שמולא. */
(function () {
  'use strict';
  var C = window.FAMILY, KEY = 'fam-leaflet:v1', TOKEN_KEY = 'fam-leaflet:token';
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

  var st = { first: '', last: '', phone: '', email: '', title: '', subtitle: '', logoText: '', logoStyle: '', logoSpec: null, logoRound: 0, logoSet: 'lux', titleStyle: '', titleSpec: null, titleRound: 0, design: '', bg: '', photoStyle: '1',
    sections: {}, contentTarget: '', extraSheets: 0, note: '', plan: '', cta: '', marketing: false, track: 'home', group: 'family', zmanim: 'one', cities: [],
    city: '', cityCustom: '', salutation: 'משפחה יקרה', salutationCustom: '', dedication: '', step: '', touched: {} };
  try { var saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (saved) Object.keys(st).forEach(function (k) { if (saved[k] !== undefined) st[k] = saved[k]; }); } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  // הרקע ועיצוב שם העלון במסך אחד (חוות הדעת של GPT, אברהם 21.12: "תבצע את כולם"): השלב 'bg' מציג את שני החלקים,
  // וכל עיצוב רואה רק את מה שיש בו (מגילה: רק רקע; נוף מצויר: רק שם העלון)
  var ORDER = ['intro', 'who', 'details', 'logo', 'design', 'bg', 'pstyle', 'sections', 'plan', 'cta', 'summary', 'done'];
  if (st.step === 'title') st.step = 'bg';
  var cur = 'intro', busy = false, logos = [], logosFor = '', ownLogo = null, titles = [], titlesFor = '';
  if (st.logoStyle === 'own') st.logoStyle = '';   // לוגו שהועלה לא נשמר בין טעינות; מבקשים לבחור שוב
  function design() { return C.designs.filter(function (d) { return d.id === st.design; })[0] || null; }
  function bgOf(id) { return C.backgrounds.filter(function (b) { return b.id === id; })[0] || null; }
  function planOf(id) { return C.plans.filter(function (p) { return p.id === id; })[0] || null; }
  // בעיצוב מגילה שם העלון נכתב על המגילה כמו שהוא, ולכן אין שם שלב של בחירת עיצוב לכותרת (אברהם 14.12)
  function steps() { var d = design(), skip = C.SIGNUP_SKIP || []; return ORDER.filter(function (s) { return skip.indexOf(s) < 0 && (s !== 'bg' || !(d && d.fixedBg && d.plainTitle)); }); }
  function lookParts() { var d = design(); return { bg: !(d && d.fixedBg) && !skipped('bg'), title: !(d && d.plainTitle) && !skipped('title') }; }
  function skipped(s) { return (C.SIGNUP_SKIP || []).indexOf(s) >= 0; }
  // הרשמה קצרה (אברהם 20.12): מה שלא נשאל בהרשמה מקבל ברירת מחדל לפי העיצוב, ואפשר לשנות אותו באזור האישי
  function defaults() {
    var d = design(); if (!d) return;
    if (skipped('bg') && !d.fixedBg && !bgOf(st.bg)) st.bg = d.bgDefault || C.backgrounds[0].id;
    if (skipped('title') && !d.plainTitle && !st.titleSpec && d.titleDefault) { st.titleSpec = d.titleDefault; st.titleStyle = d.titleDefault.style + '-' + d.titleDefault.palette; }
    if (skipped('cta') && !ctaOf(st.cta)) st.cta = C.CTA_DEFAULT;
    save();
  }
  function panel(name) { return document.querySelector('.step[data-step="' + name + '"]'); }
  function toast(t) { var n = $('toast'); n.textContent = t; n.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { n.hidden = true; }, 2600); }

  /* ---------- מעבר בין שלבים ---------- */
  function show(name, focus) {
    cur = name;
    if (name !== 'done') { st.step = name; save(); }   // רענון הדף מחזיר לאותו שלב ולא לעמוד הראשון
    ORDER.forEach(function (s) { panel(s).hidden = s !== name; });
    var lp = lookParts();
    if (name === 'bg') panel('bg').hidden = !lp.bg;
    panel('title').hidden = !(name === 'bg' && lp.title);
    var list = steps().filter(function (s) { return s !== 'intro' && s !== 'done'; }), i = list.indexOf(name);
    $('progress').hidden = i < 0;
    if (i >= 0) { $('progressText').textContent = 'שלב ' + (i + 1) + ' מתוך ' + list.length; $('progressBar').style.width = ((i + 1) / list.length * 100) + '%'; }
    $('nav').hidden = name === 'intro' || name === 'done';
    document.body.classList.toggle('has-nav', !$('nav').hidden);
    $('next').textContent = name === 'summary' ? (C.TEST_MODE ? 'שליחה, והכינו לנו את העלון' : 'המשך לתשלום מאובטח') : 'המשך';
    if (name === 'who') drawTracks();
    if (name === 'details') cityFields();
    if (name === 'logo') drawLogos();
    if (name === 'bg' && lp.title) drawTitles();
    if (name === 'design') drawDesigns();
    if (name === 'pstyle') drawPhotoStyles();
    if (name === 'bg' && lp.bg) drawBgs();
    if (name === 'sections') window.FamilySections.mount($('sectionsRoot'), st, save);
    if (name === 'plan') drawPlans();
    if (name === 'cta') drawCta();
    if (name === 'summary') drawSummary();
    window.scrollTo(0, 0);
    if (focus !== false) { var h = (name === 'bg' && !lp.bg ? panel('title') : panel(name)).querySelector('[tabindex="-1"]'); if (h) h.focus({ preventScroll: true }); }
  }
  function go(delta) { var l = steps(), i = l.indexOf(cur) + delta; if (i >= 0 && i < l.length) show(l[i]); }

  /* ---------- 1. פרטים ---------- */
  var FIELDS = ['first', 'last', 'phone', 'email', 'title', 'subtitle', 'logoText'];
  FIELDS.forEach(function (f) { $(f).value = st[f] || ''; });
  // שדות נוספים שאינם ב-FIELDS (select + תלויים)
  $('city').value = st.city || '';
  if (st.city === '__other__') { $('cityCustom').hidden = false; $('cityCustom').value = st.cityCustom || ''; }
  $('salutation').value = st.salutation || 'משפחה יקרה';
  if (st.salutation === '__custom__') { $('salutationCustom').hidden = false; $('salutationCustom').value = st.salutationCustom || ''; }
  $('dedication').value = st.dedication || '';
  // ברירות המחדל לשם העלון, לכותרת המשנה וללוגו. שכנים או חברים לא מקבלים "משפחת X" (אברהם 20.12). שדה ששונה ביד לא נדרס
  function autofill() {
    var last = st.last.trim(), friends = st.track === 'extended' && st.group === 'friends';
    if (!st.touched.salutation) { st.salutation = friends ? C.salutationFriends : 'משפחה יקרה'; $('salutation').value = st.salutation; }
    if (!last && !friends) return;
    if (!st.touched.title) { st.title = friends ? C.titleFriends : C.titleDefault(last); $('title').value = st.title; }
    if (!st.touched.subtitle) { st.subtitle = friends ? C.subtitleFriends : st.track === 'extended' ? C.subtitleExtended(last) : C.subtitleDefault(last); $('subtitle').value = st.subtitle; }
    if (!st.touched.logoText) { st.logoText = friends ? C.logoFriends : C.logoDefault(last); $('logoText').value = st.logoText; }
  }
  /* זמני שבת. עלון של משפחה אחת: העיר שלה. עלון משותף: עיר אחת, כמה ערים, או בלי זמנים (אברהם 20.12) */
  function shared() { return st.track === 'extended'; }
  function zmanim() { return shared() ? st.zmanim : 'one'; }
  function cityFields() {
    var z = zmanim();
    $('zmanimField').hidden = !shared();
    $('cityField').hidden = z !== 'one';
    $('citiesField').hidden = z !== 'many';
    $('cityLabel').firstChild.textContent = shared() ? 'העיר לזמני השבת בעלון ' : 'עיר המגורים שלכם (לזמני שבת בעלון) ';
    if (shared()) drawZmanim();
    if (z === 'many') drawCities();
  }
  function drawZmanim() {
    var g = $('zmanimGrid'); g.innerHTML = '';
    C.zmanimModes.forEach(function (m) {
      var lab = el('label', 'plan-card' + (st.zmanim === m.id ? ' is-selected' : ''));
      var inp = el('input'); inp.type = 'radio'; inp.name = 'zmanim'; inp.value = m.id; inp.checked = st.zmanim === m.id;
      inp.addEventListener('change', function () { st.zmanim = m.id; save(); cityFields(); g.querySelector('input:checked').focus({ preventScroll: true }); });
      lab.appendChild(inp); lab.appendChild(el('span', 'plan-name', m.name)); lab.appendChild(el('span', 'plan-text', m.text));
      g.appendChild(lab);
    });
  }
  function drawCities() {
    var box = $('citiesChips'); box.innerHTML = '';
    C.CITIES.concat(st.cities.filter(function (c) { return C.CITIES.indexOf(c) < 0; })).forEach(function (c) {
      var on = st.cities.indexOf(c) >= 0, b = el('button', 'chip', c); b.type = 'button'; b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.addEventListener('click', function () {
        if (on) st.cities = st.cities.filter(function (x) { return x !== c; });
        else if (st.cities.length >= C.MAX_CITIES) { $('cities_err').textContent = 'אפשר לבחור עד ' + C.MAX_CITIES + ' ערים. כדי להוסיף עיר, הסירו קודם אחת.'; $('cities_err').hidden = false; return; }
        else st.cities = st.cities.concat([c]);
        $('cities_err').hidden = true; save(); drawCities(); box.querySelectorAll('.chip')[Math.min(idx, box.children.length - 1)].focus();
      });
      var idx = box.children.length; box.appendChild(b);
    });
  }
  $('cityAdd').addEventListener('click', function () {
    var name = $('cityAddName').value.trim(), e = $('cities_err');
    if (!name) { e.textContent = 'נא לכתוב את שם העיר.'; e.hidden = false; $('cityAddName').focus(); return; }
    if (st.cities.indexOf(name) >= 0) { $('cityAddName').value = ''; return; }
    if (st.cities.length >= C.MAX_CITIES) { e.textContent = 'אפשר לבחור עד ' + C.MAX_CITIES + ' ערים. כדי להוסיף עיר, הסירו קודם אחת.'; e.hidden = false; return; }
    st.cities = st.cities.concat([name]); $('cityAddName').value = ''; e.hidden = true; save(); drawCities();
  });
  $('cityAddName').addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); $('cityAdd').click(); } });
  FIELDS.forEach(function (f) {
    $(f).addEventListener('input', function () {
      st[f] = $(f).value;
      if (f === 'title' || f === 'subtitle' || f === 'logoText') st.touched[f] = true;
      if (f === 'last') autofill();
      mark(f, true); save();
    });
  });
  // אירועי השדות החדשים
  $('city').addEventListener('change', function () {
    st.city = $('city').value;
    var isOther = st.city === '__other__'; $('cityCustom').hidden = !isOther;
    if (!isOther) st.cityCustom = '';
    mark('city', true); save();
  });
  $('cityCustom').addEventListener('input', function () { st.cityCustom = $('cityCustom').value; mark('city', true); save(); });
  $('salutation').addEventListener('change', function () {
    st.salutation = $('salutation').value; st.touched.salutation = true;
    var isCustom = st.salutation === '__custom__'; $('salutationCustom').hidden = !isCustom;
    if (!isCustom) st.salutationCustom = '';
    save();
  });
  $('salutationCustom').addEventListener('input', function () { st.salutationCustom = $('salutationCustom').value; save(); });
  $('dedication').addEventListener('input', function () { st.dedication = $('dedication').value; save(); });

  function mark(f, ok, text) {
    var e = $(f === 'logoText' ? 'logo_err' : f + '_err'); if (!e) return;
    if (text) e.textContent = text;
    e.hidden = ok; $(f).setAttribute('aria-invalid', ok ? 'false' : 'true');
  }
  function checkDetails() {
    var bad = [];
    ['first', 'last', 'title'].forEach(function (f) { var ok = !!st[f].trim(); mark(f, ok); if (!ok) bad.push(f); });
    var digits = st.phone.replace(/\D/g, ''), pok = digits.length >= 9 && digits.length <= 13; mark('phone', pok); if (!pok) bad.push('phone');
    var eok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(st.email.trim()); mark('email', eok); if (!eok) bad.push('email');
    if (zmanim() === 'one') { var cok = st.city === '__other__' ? !!st.cityCustom.trim() : !!st.city; mark('city', cok); if (!cok) bad.push('city'); }
    if (zmanim() === 'many') {
      var mok = st.cities.length >= 2 && st.cities.length <= C.MAX_CITIES;
      $('cities_err').textContent = 'נא לבחור לפחות שתי ערים, ועד ' + C.MAX_CITIES + '.'; $('cities_err').hidden = mok;
      if (!mok) bad.push('cities');
    }
    var n = window.FamilyLogo.words(st.logoText).length, lok = n >= 1 && n <= C.MAX_LOGO_WORDS;
    mark('logoText', lok, n ? 'כתבתם ' + n + ' מילים. בלוגו אפשר עד ' + C.MAX_LOGO_WORDS + ' מילים, כדי שהוא יישאר ברור וקריא.' : 'נא לכתוב את המילים שיופיעו בלוגו.');
    if (!lok) bad.push('logoText');
    if (C.MARKETING_REQUIRED && $('marketing')) { var mok = !!st.marketing; mark('marketing', mok); if (!mok) bad.push('marketing'); }   // אברהם 16.12: חובה לאשר קבלת מיילים
    if (bad.length) {
      var firstBad = FIELDS.concat(['city', 'cities', 'marketing']).filter(function (f) { return bad.indexOf(f) >= 0; })[0];
      if (firstBad === 'cities') { var ch = $('citiesChips').querySelector('.chip'); if (ch) ch.focus(); $('citiesField').scrollIntoView({ block: 'center' }); } else $(firstBad).focus();
      return false;
    }
    return true;
  }

  /* ---------- כרטיסי בחירה (לוגו, עיצוב, רקע) ---------- */
  function optCard(opts) {
    var lab = el('label', 'opt-card' + (opts.selected ? ' is-selected' : ''));
    var inp = el('input'); inp.type = 'radio'; inp.name = opts.group; inp.value = opts.id; inp.checked = !!opts.selected;
    inp.addEventListener('change', function () { opts.onPick(); });
    lab.appendChild(inp);
    var media = el('span', 'opt-media ' + (opts.mediaClass || '')); media.appendChild(opts.media); lab.appendChild(media);
    var body = el('span', 'opt-body');
    var name = el('span', 'opt-name', opts.name); if (opts.tag) name.appendChild(el('span', 'sec-tag', opts.tag));
    body.appendChild(name);
    if (opts.hint) body.appendChild(el('span', 'opt-hint', opts.hint));
    body.appendChild(el('span', 'opt-state', opts.selected ? 'זו הבחירה שלכם' : 'לחצו כדי לבחור'));
    lab.appendChild(body);
    if (opts.extra) lab.appendChild(opts.extra);
    return lab;
  }
  function pstyleOf(id) { return (C.photoStyles || []).filter(function (s) { return s.id === id; })[0] || null; }
  /* עיצוב התמונות (אברהם 25.12) */
  function drawPhotoStyles() {
    var g = $('photoStyleGrid'); g.innerHTML = '';
    C.photoStyles.forEach(function (s) {
      var im = el('img'); im.src = s.img; im.alt = 'שתי תמונות בעיצוב ' + s.name; im.width = 800; im.height = 304;
      g.appendChild(optCard({ group: 'pstyle', id: s.id, name: s.name, hint: s.hint + '.', selected: st.photoStyle === s.id, media: im, mediaClass: 'opt-media-pstyle',
        onPick: function () { st.photoStyle = s.id; save(); clearErr('pstyle'); drawPhotoStyles(); g.querySelector('input:checked').focus({ preventScroll: true }); } }));
    });
  }
  function clearErr(name) { var e = panel(name).querySelector('[data-err]'); if (e) e.hidden = true; }

  /* ---------- 2ב. עיצוב הכותרת (שם העלון) ---------- */
  function chosenTitle() { return titles.filter(function (t) { return t.id === st.titleStyle; })[0]; }
  function drawTitles() {
    var text = st.title.trim(), sig = text + '|' + st.titleRound, g = $('titleGrid');
    function pick(t) { st.titleStyle = t.id; st.titleSpec = t.spec; save(); clearErr('title'); paint(); }
    function paint() {
      g.innerHTML = '';
      titles.forEach(function (t) {
        g.appendChild(optCard({ group: 'titleStyle', id: t.id, name: t.name, selected: st.titleStyle === t.id, media: t.canvas, mediaClass: 'opt-media-title',
          onPick: function () { pick(t); } }));
      });
    }
    if (!$('titleMore').dataset.on) {
      $('titleMore').dataset.on = '1';
      $('titleMore').addEventListener('click', function () {
        st.titleRound = (st.titleRound || 0) + 1; st.titleStyle = ''; st.titleSpec = null; save(); drawTitles();
        $('titleStatus').textContent = 'הנה שלוש כותרות אחרות.';
      });
    }
    if (titlesFor === sig && titles.length) { paint(); return; }
    window.FamilyTitle.options(text, st.titleRound || 0).then(function (list) { titles = list; titlesFor = sig; paint(); });
  }

  /* ---------- 2. לוגו ---------- */
  var picked = null;   // הלוגו שנבחר, גם כשמוצגת כרגע סדרה אחרת
  function logoWords() { return window.FamilyLogo.words(st.logoText); }
  function chosenLogo() {
    if (st.logoStyle === 'own') return ownLogo;
    return picked && picked.id === st.logoStyle && picked.sig === logoWords().join(' ') ? picked : null;
  }
  // אחרי רענון או שינוי מילים הלוגו שנבחר מצויר מחדש לפי ה-spec שנשמר
  function ensureLogo() {
    var lg = chosenLogo(); if (lg) return Promise.resolve(lg);
    if (!st.logoStyle || !st.logoSpec) return Promise.resolve(null);
    var words = logoWords(), id = st.logoStyle, spec = st.logoSpec;
    return window.FamilyLogo.render(words, spec).then(function (c) { picked = { id: id, name: window.FamilyLogo.name(spec), spec: spec, canvas: c, sig: words.join(' ') }; return picked; });
  }
  function drawLogos() {
    var words = logoWords(), set = 'chosen', sig = words.join(' ') + '|' + set + '|' + (set === 'classic' ? st.logoRound : 0), g = $('logoGrid');
    function pick(l) { st.logoStyle = l.id; st.logoSpec = l.spec || null; if (l.id !== 'own') { picked = l; l.sig = words.join(' '); } save(); clearErr('logo'); paint(); }
    function paint() {
      g.innerHTML = '';
      logos.concat(ownLogo ? [ownLogo] : []).forEach(function (l) {
        g.appendChild(optCard({ group: 'logo', id: l.id, name: l.name, selected: st.logoStyle === l.id, media: l.canvas, mediaClass: 'opt-media-logo',
          onPick: function () { pick(l); } }));
        l.canvas.setAttribute('role', 'img'); l.canvas.setAttribute('aria-label', l.id === 'own' ? 'הלוגו שהעליתם' : 'לוגו בסגנון ' + l.name + ' עם המילים ' + words.join(' '));
      });
    }
    function tabs() {
      var t = $('logoTabs'); t.innerHTML = ''; t.hidden = window.FamilyLogo.galleries.length < 2;
      window.FamilyLogo.galleries.forEach(function (s) {
        var b = el('button', 'logo-tab', s.name); b.type = 'button'; b.setAttribute('aria-pressed', s.id === set ? 'true' : 'false');
        b.addEventListener('click', function () { st.logoSet = s.id; save(); $('logoStatus').textContent = ''; drawLogos(); $('logoTabs').querySelector('[aria-pressed="true"]').focus(); });
        t.appendChild(b);
      });
      $('logoMoreBox').hidden = set !== 'classic';
    }
    if (!$('logoMore').dataset.on) {
      $('logoMore').dataset.on = '1';
      $('logoMore').addEventListener('click', function () {
        st.logoRound = (st.logoRound || 0) + 1; if (st.logoStyle !== 'own') { st.logoStyle = ''; st.logoSpec = null; } save(); drawLogos();
        $('logoStatus').textContent = 'הנה שלושה לוגואים אחרים.';
      });
      $('logoFile').addEventListener('change', function () {
        var f = this.files && this.files[0], err = $('logoFileErr'); err.hidden = true; if (!f) return;
        if (!/^image\/(png|jpeg|webp)$/.test(f.type) || f.size > 8000000) { err.textContent = 'אפשר להעלות תמונה מסוג PNG, JPG או WEBP, בגודל של עד 8 מגה.'; err.hidden = false; this.value = ''; return; }
        window.FamilyLogo.fromImage(f).then(function (cnv) {
          ownLogo = { id: 'own', name: 'הלוגו שהעליתם', spec: null, canvas: cnv };
          st.logoStyle = 'own'; st.logoSpec = null; save(); clearErr('logo'); logosFor = ''; drawLogos();
          $('logoStatus').textContent = 'הלוגו שלכם עלה, והוא הלוגו שנבחר.';
        }).catch(function () { err.textContent = 'לא הצלחנו לפתוח את התמונה הזו. נסו בבקשה קובץ אחר.'; err.hidden = false; });
        this.value = '';
      });
    }
    tabs();
    if (logosFor === sig && logos.length) { paint(); return; }
    drawLogos.want = sig; logos = []; logosFor = '';
    g.innerHTML = ''; g.appendChild(el('p', 'fam-help', 'יוצרים לכם את הלוגואים...'));
    var job = set === 'classic' ? window.FamilyLogo.options(words, st.logoRound || 0) : window.FamilyLogo.gallery(words, set);
    job.then(function (list) { if (drawLogos.want !== sig) return; logos = list; logosFor = sig; paint(); })
      .catch(function () { if (drawLogos.want !== sig) return; g.innerHTML = ''; g.appendChild(el('p', 'fam-help', 'הלוגואים לא נטענו. בדקו את החיבור לאינטרנט ולחצו שוב על שם הסדרה.')); });
  }

  /* ---------- 3. עיצוב ---------- */
  function lightbox(title, srcs, alt) {
    $('lbTitle').textContent = title; var s = $('lbStage'); s.innerHTML = '';
    srcs.forEach(function (src, i) { var im = el('img'); im.src = src; im.alt = alt + ', עמוד ' + (i + 1); s.appendChild(im); });
    var d = $('lightbox'); if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  }
  $('lbClose').addEventListener('click', function () { $('lightbox').close(); });
  $('lightbox').addEventListener('click', function (e) { if (e.target === $('lightbox')) $('lightbox').close(); });

  function drawDesigns() {
    var g = $('designGrid'); g.innerHTML = '';
    C.designs.forEach(function (d) {
      var im = el('img'); im.src = d.img; im.alt = 'דוגמה לעיצוב ' + d.name; im.loading = 'lazy'; im.width = 1286; im.height = 910;
      var zoom = el('button', 'btn-text opt-zoom', 'הגדלת הדוגמה, שני העמודים'); zoom.type = 'button';
      zoom.addEventListener('click', function (e) { e.preventDefault(); lightbox('עיצוב ' + d.name, [d.img, d.img2], 'דוגמה לעיצוב ' + d.name); });
      g.appendChild(optCard({ group: 'design', id: d.id, name: 'עיצוב ' + d.name, tag: d.isNew ? 'חדש' : '', selected: st.design === d.id, media: im, mediaClass: 'opt-media-design',
        hint: d.hint + '. ' + (d.fixedBg ? 'הרקע של העיצוב הזה קבוע, ואת עיצוב שם העלון תבחרו בשלב הבא.' : skipped('bg') ? 'את צבע הרקע אפשר לשנות אחר כך באזור האישי.' : d.plainTitle ? 'את צבע הרקע שלכם תבחרו בשלב הבא.' : 'את צבע הרקע ואת עיצוב שם העלון תבחרו בשלב הבא.'),
        extra: zoom,
        onPick: function () { st.design = d.id; if (d.fixedBg) st.bg = ''; save(); clearErr('design'); drawDesigns(); } }));
    });
  }

  /* ---------- 4. רקע ---------- */
  function drawBgs() {
    var g = $('bgGrid'); g.innerHTML = '';
    C.backgrounds.forEach(function (b) {
      var im = el('img'); im.src = b.img; im.alt = 'רקע ' + b.name; im.loading = 'lazy';
      g.appendChild(optCard({ group: 'bg', id: b.id, name: 'רקע ' + b.name, selected: st.bg === b.id, media: im, mediaClass: 'opt-media-bg',
        onPick: function () { st.bg = b.id; save(); clearErr('bg'); drawBgs(); } }));
    });
  }

  /* ---------- 5. רעיונות לתכנים ---------- */
  C.ideas.forEach(function (t) { $('ideasList').appendChild(el('li', '', t)); });

  /* ---------- 6. מסלול ---------- */
  function drawPlans() {
    var g = $('planGrid'); g.innerHTML = '';
    C.plans.forEach(function (p) {
      var lab = el('label', 'plan-card' + (st.plan === p.id ? ' is-selected' : ''));
      var inp = el('input'); inp.type = 'radio'; inp.name = 'plan'; inp.value = p.id; inp.checked = st.plan === p.id;
      inp.addEventListener('change', function () { st.plan = p.id; save(); clearErr('plan'); drawPlans(); });
      lab.appendChild(inp);
      var head = el('span', 'plan-name', p.name); if (p.tag) head.appendChild(el('span', 'sec-tag', p.tag));
      lab.appendChild(head);
      var price = el('span', 'plan-price'); price.appendChild(el('strong', '', p.price + ' ₪')); price.appendChild(document.createTextNode(' ' + p.per));
      lab.appendChild(price);
      lab.appendChild(el('span', 'plan-text', p.text));
      var sv = C.planSaving && C.planSaving(p); if (sv) lab.appendChild(el('span', 'plan-save', sv));
      g.appendChild(lab);
    });
  }

  /* ---------- 7. סיכום ---------- */
  function row(dl, term, value, step) {
    var w = el('div', 'fam-sum-row'); w.appendChild(el('dt', '', term));
    var dd = el('dd'); if (typeof value === 'string') dd.textContent = value; else dd.appendChild(value);
    w.appendChild(dd);
    if (step && steps().indexOf(step) >= 0) {   // מה שלא נשאל בהרשמה משתנה באזור האישי, ולא כאן
      var b = el('button', 'btn-text', 'שינוי'); b.type = 'button'; b.setAttribute('aria-label', 'שינוי: ' + term);
      b.addEventListener('click', function () { show(step); }); w.appendChild(b);
    }
    dl.appendChild(w);
  }
  /* ההנעה לפעולה (אברהם 16.12). "לסירוגין" מוצע רק במסלול של יותר מעלון אחד */
  function ctaOf(id) { return C.cta.filter(function (c) { return c.id === id; })[0] || null; }
  function trackOf(id) { return C.tracks.filter(function (t) { return t.id === id; })[0] || C.tracks[0]; }
  function groupOf(id) { return C.groups.filter(function (g) { return g.id === id; })[0] || C.groups[0]; }
  // למי העלון: שלב בפני עצמו (אברהם 20.12). עלון משותף: מי כותבים בו (משפחה או שכנים וחברים) ואיך זה עובד
  function drawTracks() {
    var g = $('trackGrid'); if (!g) return; g.innerHTML = '';
    C.tracks.forEach(function (t) {
      var lab = el('label', 'plan-card who-card' + (st.track === t.id ? ' is-selected' : ''));
      var inp = el('input'); inp.type = 'radio'; inp.name = 'track'; inp.value = t.id; inp.checked = st.track === t.id;
      inp.addEventListener('change', function () { st.track = t.id; autofill(); save(); drawTracks(); g.querySelector('input:checked').focus({ preventScroll: true }); });
      var im = el('img', 'who-ic'); im.src = 'assets/fun/' + t.icon + '.webp'; im.alt = ''; im.width = 72; im.height = 72;
      var tx = el('span', 'who-t'); tx.appendChild(el('span', 'plan-name', t.name)); tx.appendChild(el('span', 'plan-text', t.text));
      lab.appendChild(inp); lab.appendChild(im); lab.appendChild(tx); g.appendChild(lab);
    });
    $('whoShared').hidden = !shared();
    if (!shared()) return;
    var gg = $('groupGrid'); gg.innerHTML = '';
    C.groups.forEach(function (o) {
      var lab = el('label', 'plan-card' + (st.group === o.id ? ' is-selected' : ''));
      var inp = el('input'); inp.type = 'radio'; inp.name = 'group'; inp.value = o.id; inp.checked = st.group === o.id;
      inp.addEventListener('change', function () { st.group = o.id; autofill(); save(); drawTracks(); gg.querySelector('input:checked').focus({ preventScroll: true }); });
      lab.appendChild(inp); lab.appendChild(el('span', 'plan-name', o.name)); lab.appendChild(el('span', 'plan-text', o.text));
      gg.appendChild(lab);
    });
    $('howTitle').textContent = C.sharedHowTitle;
    var ol = $('howList'); ol.innerHTML = '';
    C.sharedHow.forEach(function (line) { ol.appendChild(el('li', '', line)); });
  }
  drawTracks();
  function multiWeek() { return C.MULTI_WEEK_PLANS.indexOf(st.plan) >= 0; }
  function drawCta() {
    if (st.cta === 'alt' && !multiWeek()) { st.cta = ''; save(); }
    var g = $('ctaGrid'); g.innerHTML = '';
    C.cta.forEach(function (c) {
      if (c.multiWeekOnly && !multiWeek()) return;
      var lab = el('label', 'plan-card' + (st.cta === c.id ? ' is-selected' : ''));
      var inp = el('input'); inp.type = 'radio'; inp.name = 'cta'; inp.value = c.id; inp.checked = st.cta === c.id;
      inp.addEventListener('change', function () { st.cta = c.id; save(); clearErr('cta'); drawCta(); });
      lab.appendChild(inp);
      lab.appendChild(el('span', 'plan-name', c.name));
      lab.appendChild(el('span', 'plan-text', c.text));
      g.appendChild(lab);
    });
  }
  (function () {
    var m = $('marketing'); if (!m) return;
    $('marketingText').textContent = C.MARKETING_CONSENT;
    m.checked = !!st.marketing;
    if (C.MARKETING_REQUIRED) { m.required = true; m.setAttribute('aria-required', 'true'); if ($('marketingReq')) $('marketingReq').hidden = false; }
    m.addEventListener('change', function () { st.marketing = m.checked; save(); if (m.checked) mark('marketing', true); });
  })();

  // הערה חופשית בסוף ההרשמה (אברהם 23.12)
  (function () {
    var n = $('note'), N = C.SIGNUP_NOTE; if (!n || !N) return;
    $('noteLabel').firstChild.nodeValue = N.label + ' '; $('noteHelp').textContent = N.help; n.maxLength = N.max; n.value = st.note || '';
    n.addEventListener('input', function () { st.note = n.value; save(); });
  })();

  function drawSummary() {
    defaults();
    var dl = $('summary'); dl.innerHTML = '';
    row(dl, 'המשפחה', st.first.trim() + ' ' + st.last.trim() + ', טלפון ' + st.phone.trim() + ', מייל ' + st.email.trim(), 'details');
    row(dl, 'למי העלון', trackOf(st.track).name + (shared() ? ': ' + groupOf(st.group).name : ''), 'who');
    row(dl, 'שם העלון', st.title.trim() + (st.subtitle.trim() ? ' (כותרת משנה: ' + st.subtitle.trim() + ')' : ''), 'details');
    var cityDisplay = st.city === '__other__' ? st.cityCustom.trim() : st.city, z = zmanim();
    row(dl, 'זמני שבת', z === 'none' ? 'בלי זמני שבת. במקומם: ברכת "שבת שלום" מכל המשפחות' : z === 'many' ? 'טבלה של ' + st.cities.join(', ') : cityDisplay, 'details');
    var salDisplay = st.salutation === '__custom__' ? st.salutationCustom.trim() : st.salutation;
    row(dl, 'פנייה בעלון', (salDisplay || 'משפחה יקרה') + '. את הפנייה, כותרת המשנה והקדשה אפשר לשנות אחר כך באזור האישי');
    if (st.dedication.trim()) row(dl, 'הקדשה', st.dedication.trim());
    var lg = chosenLogo();
    if (!lg && st.logoSpec) ensureLogo().then(function (l) { if (l && cur === 'summary') drawSummary(); });
    if (lg) { var im = el('img', 'fam-sum-logo'); im.src = lg.canvas.toDataURL('image/png'); im.alt = 'הלוגו שבחרתם: ' + lg.name; row(dl, 'הלוגו', im, 'logo'); }
    var tt = design() && design().plainTitle ? null : chosenTitle();
    if (design() && design().plainTitle) {}
    else if (tt) { var ti = el('img', 'fam-sum-title'); ti.src = tt.canvas.toDataURL('image/png'); ti.alt = 'עיצוב הכותרת שבחרתם: ' + tt.name; row(dl, 'עיצוב הכותרת', ti, 'bg'); }
    else if (st.titleSpec) row(dl, 'עיצוב הכותרת', window.FamilyTitle.name(st.titleSpec), 'bg');
    var d = design();
    row(dl, 'העיצוב', 'עיצוב ' + d.name + (d.fixedBg ? ' (הרקע קבוע)' : ', רקע ' + bgOf(st.bg).name), 'design');
    if (!skipped('pstyle') && pstyleOf(st.photoStyle)) row(dl, 'עיצוב התמונות', pstyleOf(st.photoStyle).name, 'pstyle');
    var ul = el('ul', 'fam-sum-list');
    window.FamilySections.describe(st).forEach(function (s) { ul.appendChild(el('li', '', s.name)); });
    row(dl, 'המדורים', ul, 'sections');
    row(dl, 'תכנים משלכם (לא חובה)', st.contentTarget ? 'ייכנסו במקום המדור "' + window.FamilySections.name(st.contentTarget) + '"' : 'נבחר להם אנחנו את המקום הכי מתאים', 'sections');
    var p = planOf(st.plan);
    var xs = window.FamilySections.sheets(st), xp = window.FamilySections.sheetPrice(st);
    if (xs) row(dl, xs === 1 ? 'דף נוסף' : 'דפים נוספים', (xs === 1 ? 'דף נוסף אחד' : xs + ' דפים נוספים') + ', ' + (2 + xs * 2) + ' עמודים בעלון: תוספת של ' + xp + ' ₪ לכל עלון', 'sections');
    row(dl, 'המסלול', p.name + ': ' + p.price + ' ₪ ' + p.per + (xp ? '. עם הדף הנוסף: ' + (p.price + xp) + ' ₪ ' + p.per : ''), 'plan');
    if (skipped('cta')) row(dl, 'הפתקית בסוף העלון', C.signupDefaultsNote);
    else row(dl, 'ההנעה לפעולה', ctaOf(st.cta) ? ctaOf(st.cta).name : 'עוד לא בחרתם', 'cta');
    $('payNote').textContent = C.TEST_MODE
      ? 'האתר נמצא עכשיו בתקופת בדיקה, ולכן לא נגבה תשלום. אחרי השליחה נכין את העלון הראשון שלכם ונשלח אותו אליכם במייל.'
      : 'בלחיצה על הכפתור תעברו לדף תשלום מאובטח. אחרי התשלום נכין את העלון הראשון שלכם ונשלח אותו אליכם במייל.';
  }

  /* ---------- שליחה ---------- */
  function payload() {
    var d = design(), p = planOf(st.plan);
    return {
      firstName: st.first.trim(), lastName: st.last.trim(), phone: st.phone.trim(), email: st.email.trim(),
      title: st.title.trim(), subtitle: st.subtitle.trim(), logoText: window.FamilyLogo.words(st.logoText).join(' '), logoStyle: st.logoStyle, logoName: st.logoStyle === 'own' ? 'לוגו שהמשפחה העלתה' : st.logoSpec ? window.FamilyLogo.name(st.logoSpec) : 'זר, בכחול (ברירת המחדל)',
      titleStyle: d.plainTitle ? '' : st.titleStyle, titleSpec: d.plainTitle ? null : st.titleSpec, titleStyleName: d.plainTitle ? '' : window.FamilyTitle.name(st.titleSpec),
      design: d.id, designName: d.name, background: d.fixedBg ? '' : st.bg, backgroundName: d.fixedBg ? '' : bgOf(st.bg).name,
      photoStyle: st.photoStyle, photoStyleName: (pstyleOf(st.photoStyle) || {}).name || '',
      city: zmanim() === 'none' ? '' : zmanim() === 'many' ? (st.cities[0] || '') : st.city === '__other__' ? st.cityCustom.trim() : st.city,
      zmanim: zmanim(), cities: zmanim() === 'many' ? st.cities.slice() : [],
      zmanimName: zmanim() === 'none' ? 'בלי זמני שבת (במקומם ברכת שבת שלום מכל המשפחות)' : zmanim() === 'many' ? 'טבלה של כמה ערים' : 'עיר אחת',
      group: shared() ? st.group : '', groupName: shared() ? groupOf(st.group).name : '',
      salutation: st.salutation === '__custom__' ? st.salutationCustom.trim() : st.salutation,
      dedication: st.dedication.trim(),
      note: String(st.note || '').trim().slice(0, (C.SIGNUP_NOTE && C.SIGNUP_NOTE.max) || 800),
      extraSheets: window.FamilySections.sheets(st), extraSheetPrice: window.FamilySections.sheetPrice(st), pages: 2 + window.FamilySections.sheets(st) * 2,
      layout: 'landscape', sections: st.sections, sectionsList: window.FamilySections.describe(st),
      contentTarget: st.contentTarget, contentTargetName: st.contentTarget ? window.FamilySections.name(st.contentTarget) : '',
      plan: p.id, planName: p.name, price: p.price, paid: false, testMode: !!C.TEST_MODE,
      track: st.track, trackName: trackOf(st.track).name,
      cta: st.cta, ctaName: ctaOf(st.cta).name, marketing: !!st.marketing, marketingAt: st.marketing ? new Date().toISOString() : '', marketingText: st.marketing ? C.MARKETING_CONSENT : '',
      maxPhotos: C.MAX_PHOTOS_PER_WEEK, sentAt: new Date().toISOString()
    };
  }
  function send() {
    if (busy) return;
    defaults();
    busy = true; $('next').disabled = true; $('sendErr').hidden = true; $('next').textContent = 'שולחים...';
    var ready = ensureLogo().then(function (l) { return l || window.FamilyLogo.render(logoWords(), { layout: 'wreath', palette: 'navy' }).then(function (c) { return { canvas: c }; }); });
    ready.then(function (l) { return window.FamilyLogo.toBlob(l.canvas); }).then(function (blob) {
      var fd = new FormData(); fd.append('action', 'signup'); fd.append('data', JSON.stringify(payload()));
      if (blob) fd.append('logo', blob, 'logo.png');
      return fetch(C.ENDPOINT, { method: 'POST', body: fd });
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.ok) throw new Error('server');
      try { localStorage.setItem(TOKEN_KEY, j.token); localStorage.removeItem(KEY); } catch (e) {}
      finish(j.token);
    }).catch(function () {
      $('sendErr').textContent = 'השליחה לא הצליחה. כל מה שמילאתם נשמר כאן, ואפשר ללחוץ שוב על הכפתור.'; $('sendErr').hidden = false;
    }).then(function () { busy = false; $('next').disabled = false; if (cur === 'summary') $('next').textContent = C.TEST_MODE ? 'שליחה, והכינו לנו את העלון' : 'המשך לתשלום מאובטח'; });
  }
  function homeUrl(token) { return new URL('home.html?f=' + token, location.href).href; }
  var DONE_KEY = 'fam-leaflet:done';
  function finish(token, info) {
    var url = homeUrl(token), fresh = !info;
    info = info || { last: st.last.trim(), phone: st.phone.trim(), email: st.email.trim(), track: st.track, group: st.group, plan: st.plan };
    var isShared = info.track === 'extended';
    try { sessionStorage.setItem(DONE_KEY, JSON.stringify({ token: token, last: info.last, phone: info.phone, email: info.email, track: info.track, group: info.group, plan: info.plan })); } catch (e) {}
    // מתי ואיפה מקבלים את העלון, ושתמיד אפשר לחזור (אברהם 21.12): בדף, ובחלון שקופץ מעליו
    var weekly = (C.MULTI_WEEK_PLANS || []).indexOf(info.plan) >= 0;
    $('doneTitle').textContent = C.done.title;
    $('doneText').textContent = C.done.first(info.email);
    $('doneWeekly').textContent = C.done.weekly; $('doneWeekly').hidden = !weekly;
    $('doneEdit').textContent = C.done.edit;
    $('askDoneTitle').textContent = C.done.title;
    $('askDoneText').textContent = C.done.first(info.email) + (weekly ? ' ' + C.done.weekly : '');
    $('askDoneEdit').textContent = C.done.edit;
    $('contentNow').href = url + '#content'; $('contentLaterNote').hidden = true;
    $('personalLink').value = url; $('goHome').href = url;
    $('waLink').href = 'https://wa.me/?text=' + encodeURIComponent('האזור האישי של העלון המשפחתי שלנו: ' + url);
    show('done', false); $('doneTitle').focus();
    $('askNow').href = url + '#content';
    if (isShared) { invites(token, info.group, info.last ? 'משפחת ' + info.last : ''); return; }
    // חלון קופץ מיד אחרי ההרשמה: מזמין לשלוח תמונות וכמה מילים (בקשת אברהם 16.12). לא חובה, ואפשר לסגור
    if (fresh && !(!C.TEST_MODE && C.PAYMENT_URL) && $('askDlg').showModal) $('askDlg').showModal();
    if (fresh && !C.TEST_MODE && C.PAYMENT_URL) location.href = C.PAYMENT_URL;
  }
  // עלון משותף (אברהם 20.12): דבר ראשון מזמינים את המשפחות, כל אחת עם קישור משלה, ורק אחר כך שואלים על החלק שלכם
  function invites(token, group, from) {
    var list = [];
    $('doneInvite').hidden = false; $('doneAsk').hidden = true;
    // 23.12 (אברהם: "צריך שיהיה בהתחלה ויופיע בצורה ברורה"): ההזמנה באה מיד אחרי "סיימתם", לפני ההסבר מתי העלון מגיע
    $('inviteDoneTitle').textContent = C.ui.inviteDoneTitle; $('inviteDoneLead').textContent = C.ui.inviteDoneLead;
    var when = document.querySelector('.fam-done .done-when');
    if (when) $('doneInvite').parentNode.insertBefore(when, $('doneInvite').nextSibling);
    // ההדרכה למי שמזמין (אברהם 21.12: "הדרכה מדוקדקת איך זה הולך לעבוד ואיזה קישור בדיוק לשלוח")
    $('inviteHowTitle').textContent = C.inviteHowTitle;
    var how = $('inviteHowList'); how.innerHTML = '';
    C.inviteHow.forEach(function (t) { how.appendChild(el('li', '', t)); });
    $('inviteWarn').textContent = C.inviteWarn;
    $('doneInvite').parentNode.insertBefore($('doneAsk'), $('doneInvite').nextSibling);   // השאלה על החלק שלכם באה מיד אחרי ההזמנות
    $('inviteName').placeholder = group === 'friends' ? 'למשל: משפחת כהן מהקומה השנייה' : 'למשל: סבא וסבתא';
    $('askHead').textContent = 'ועכשיו, רוצים למלא גם את החלק שלכם?';
    $('askText').textContent = 'גם אתם יכולים להוסיף לעלון כמה מילים ותמונה מהשבוע שלכם. אפשר עכשיו, ואפשר בכל זמן עד שבת.';
    $('contentNow').textContent = 'כן, נמלא את החלק שלנו עכשיו';
    $('contentLater').textContent = 'אחר כך';
    $('contentLaterNote').textContent = 'מצוין. כשתרצו, תמצאו את זה באזור האישי שלכם, יחד עם הקישורים של כל המשפחות.';
    function call(action, extra) {
      var fd = new FormData(); fd.append('action', action); fd.append('token', token);
      Object.keys(extra).forEach(function (k) { fd.append(k, extra[k]); });
      return fetch(C.ENDPOINT, { method: 'POST', body: fd }).then(function (r) { return r.json(); }).then(function (j) { if (!j || !j.ok) throw new Error(j && j.error || 'server'); return j; });
    }
    function draw() {
      var ul = $('inviteList'); ul.innerHTML = '';
      list.forEach(function (h) {
        var li = el('li', 'invite-item'), link = homeUrl(h.token), msg = C.inviteText(group, link, from);
        li.appendChild(el('strong', 'invite-name', h.name));
        var acts = el('div', 'invite-acts');
        var wa = el('a', 'btn btn-navy btn-sm', 'שליחה בוואטסאפ'); wa.target = '_blank'; wa.rel = 'noopener';
        wa.href = 'https://wa.me/?text=' + encodeURIComponent(msg); wa.setAttribute('aria-label', 'שליחת הקישור ל' + h.name + ' בוואטסאפ');
        var cp = el('button', 'btn btn-outline btn-sm', 'העתקת ההודעה'); cp.type = 'button'; cp.setAttribute('aria-label', 'העתקת ההודעה ל' + h.name);
        cp.addEventListener('click', function () {
          var ok = function () { $('inviteStatus').textContent = 'ההודעה ל' + h.name + ' הועתקה, עם הקישור. אפשר להדביק אותה בכל צ\'אט.'; };
          (navigator.clipboard ? navigator.clipboard.writeText(msg) : Promise.reject()).then(ok, function () { toast('לא הצלחנו להעתיק. אפשר לשלוח בוואטסאפ.'); });
        });
        acts.appendChild(wa); acts.appendChild(cp); li.appendChild(acts); ul.appendChild(li);
        // 27.12: ההזמנה יוצאת עם הסרטון של בצלאל (invite-video.js)
        if (window.FamilyInviteVideo) FamilyInviteVideo.attach(wa, { group: group, text: function () { return msg; }, status: $('inviteStatus') });
      });
      $('inviteDone').hidden = !list.length;
      $('inviteLater').hidden = !!list.length;
    }
    $('inviteAdd').onclick = function () {
      var name = $('inviteName').value.trim(), err = $('inviteErr'); err.hidden = true;
      if (!name) { err.textContent = 'נא לכתוב את השם של המשפחה שמזמינים.'; err.hidden = false; $('inviteName').focus(); return; }
      if (list.some(function (h) { return h.name === name; })) { err.textContent = 'כבר יצרתם קישור בשם הזה. אפשר לכתוב שם אחר.'; err.hidden = false; $('inviteName').focus(); return; }
      var b = $('inviteAdd'); b.disabled = true; b.textContent = 'יוצרים קישור...';
      call('household_add', { name: name }).then(function (j) {
        list = j.households || []; $('inviteName').value = ''; draw();
        $('inviteStatus').textContent = 'הקישור של ' + name + ' מוכן. לחצו על "שליחה בוואטסאפ", ואחר כך אפשר להזמין עוד משפחה.';
        var rows = $('inviteList').querySelectorAll('.invite-item a'); if (rows.length) rows[rows.length - 1].focus();
      }).catch(function (e) {
        err.textContent = String(e.message) === 'max' ? 'הגעתם למספר המשפחות המרבי בעלון אחד.' : 'לא הצלחנו ליצור את הקישור. נסו שוב בעוד רגע.'; err.hidden = false;
      }).then(function () { b.disabled = false; b.textContent = 'יצירת קישור'; });
    };
    $('inviteName').onkeydown = function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); $('inviteAdd').click(); } };
    function next() { $('doneAsk').hidden = false; $('askHead').tabIndex = -1; $('askHead').focus(); $('doneAsk').scrollIntoView({ block: 'start', behavior: 'smooth' }); }
    $('inviteDone').onclick = next; $('inviteLater').onclick = next;
    draw();
    // אחרי רענון הדף: מביאים את המשפחות שכבר הוזמנו
    fetch(C.ENDPOINT + '?token=' + encodeURIComponent(token)).then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.ok && j.family && j.family.households && j.family.households.length && !list.length) { list = j.family.households; draw(); }
    }).catch(function () {});
  }
  $('askLater').addEventListener('click', function () { $('askDlg').close(); $('contentLaterNote').hidden = false; $('contentLaterNote').focus(); });
  $('contentLater').addEventListener('click', function () { $('contentLaterNote').hidden = false; $('contentLaterNote').focus(); });
  $('copyLink').addEventListener('click', function () {
    var v = $('personalLink').value;
    (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () { toast('הקישור הועתק.'); })
      .catch(function () { $('personalLink').select(); toast('סמנו את הקישור והעתיקו אותו.'); });
  });

  /* ---------- כפתורי הניווט ---------- */
  function valid() {
    function need(ok) { var e = panel(cur).querySelector('[data-err]'); if (e) { e.hidden = ok; if (!ok) e.scrollIntoView({ block: 'center', behavior: 'smooth' }); } return ok; }
    if (cur === 'details') return checkDetails();
    if (cur === 'logo') return need(!!st.logoStyle);
    if (cur === 'bg') {
      var lp = lookParts(), okB = !lp.bg || !!bgOf(st.bg), okT = !lp.title || !!st.titleSpec;
      var eb = panel('bg').querySelector('[data-err]'), et = panel('title').querySelector('[data-err]');
      eb.hidden = okB; et.hidden = okT;
      var bad = !okB ? eb : !okT ? et : null; if (bad) bad.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return okB && okT;
    }
    if (cur === 'design') return need(!!design());
    if (cur === 'pstyle') return need(!!pstyleOf(st.photoStyle));
    if (cur === 'sections') return need(window.FamilySections.count(st) > 0);
    if (cur === 'plan') return need(!!planOf(st.plan));
    if (cur === 'cta') return need(!!ctaOf(st.cta) && (st.cta !== 'alt' || multiWeek()));
    if (cur === 'summary') { defaults(); if (!ctaOf(st.cta) || (st.cta === 'alt' && !multiWeek())) { show('cta', true); return false; } return true; }
    return true;
  }
  $('next').addEventListener('click', function () { if (!valid()) return; if (cur === 'summary') send(); else go(1); });
  $('back').addEventListener('click', function () { go(-1); });
  // הכפתור "מתחילים" פותח את השלב הראשון: "למי העלון" (21.12: עד עכשיו הוא קפץ ישר לפרטים, ואברהם לא ראה את השאלה)
  [].forEach.call(document.querySelectorAll('[data-next]'), function (b) { b.addEventListener('click', function () { show(steps().filter(function (s) { return s !== 'intro'; })[0]); }); });

  try { var tk = localStorage.getItem(TOKEN_KEY); if (tk) { $('homeLink').href = homeUrl(tk); $('homeLink').hidden = false; } } catch (e) {}
  var doneInfo = null; try { doneInfo = JSON.parse(sessionStorage.getItem(DONE_KEY) || 'null'); } catch (e) {}
  if (doneInfo && doneInfo.token && !st.last) finish(doneInfo.token, doneInfo);
  else show(steps().indexOf(st.step) > 0 && st.step !== 'done' ? st.step : 'intro', false);
})();
