/* גיוס בתי ספר - אשף ההרשמה. שלבים: פתיחה, פרטים, עומד או שוכב, עיצוב, רקע (רק בעיצובים שיש בהם בחירת רקע),
   דמויות, שם העלון והלוגו, מדורים, התמונות והחדשות של בית הספר (17.12), סיכום, סיום. כל הנוסחים ב-config.js.
   המצב נשמר במכשיר (localStorage) כדי שרענון לא ימחק את מה שמולא, ובשרת (track.js) מהרגע שיש טלפון או מייל. */
(function () {
  'use strict';
  var C = window.SCHOOL, T = window.SchoolTrack, KEY = 'school-leaflet:v1', DONE_KEY = 'school-leaflet:done';
  var $ = function (id) { return document.getElementById(id); };
  function ltr(s) { return '\u2066' + s + '\u2069'; }   // מספר טלפון ומייל בתוך משפט בעברית
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

  var BLANK = { schoolName: '', city: '', contactName: '', role: '', phone: '', email: '', gender: '', students: '', marketing: false, marketingAt: '',
    orient: '', design: '', bg: '', charGender: '', charLevel: '', title: '', subtitle: '', signature: '', dedication: '', logoName: '',
    structure: 'unified', tier: 'young', sections: {}, sectionsYoung: {}, sectionsOld: {}, schoolContent: '', contentKinds: [], photoCount: 0, plan: '', heard: '', notes: '', step: '', touched: {} };
  var st = JSON.parse(JSON.stringify(BLANK));
  try { var saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (saved) Object.keys(st).forEach(function (k) { if (saved[k] !== undefined) st[k] = saved[k]; }); } catch (e) {}
  var logoFile = null;          // הקובץ עצמו לא נשמר בין טעינות
  var photos = [];              // תמונות מבית הספר לעלון לדוגמה: { blob, url }. גם הן לא נשמרות בין טעינות

  var ORDER = ['intro', 'details', 'orient', 'design', 'bg', 'chars', 'name', 'sections', 'content', 'summary', 'done'];
  var cur = 'intro', busy = false;
  function find(list, id) { return (list || []).filter(function (x) { return x.id === id; })[0] || null; }
  function design() { return find(C.designs, st.design); }
  function steps() { var d = design(); return ORDER.filter(function (s) { return s !== 'bg' || !(d && d.fixedBg); }); }
  function panel(name) { return document.querySelector('.step[data-step="' + name + '"]'); }
  function toast(t) { var n = $('toast'); n.textContent = t; n.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { n.hidden = true; }, 2600); }

  /* ---------- שמירה ---------- */
  function data() {
    var d = design(), o = find(C.orients, st.orient), g = find(C.genders, st.gender), cg = find(C.charGenders, st.charGender), cl = find(C.charLevels, st.charLevel), sc = find(C.schoolContent, st.schoolContent), pc = find(C.planChoices, st.plan);
    return {
      schoolName: st.schoolName.trim(), city: st.city.trim(), contactName: st.contactName.trim(), role: st.role,
      phone: st.phone.trim(), email: st.email.trim(), gender: st.gender, genderName: g ? g.name : '', students: st.students.trim(),
      marketing: !!st.marketing, marketingAt: st.marketing ? (st.marketingAt || '') : '', marketingText: st.marketing ? C.MARKETING_CONSENT : '',
      orient: st.orient, orientName: st.orient === 'undecided' ? 'עוד לא החליטו' : o ? o.name : '',
      design: d ? d.id : '', designName: d ? d.name : '', genre: d ? d.genre : '',
      background: d && !d.fixedBg ? st.bg : '', backgroundName: d && !d.fixedBg && find(C.backgrounds, st.bg) ? find(C.backgrounds, st.bg).name : '',
      charGender: st.charGender, charGenderName: cg ? cg.name : '', charLevel: d && d.fixedBg ? '' : st.charLevel, charLevelName: d && d.fixedBg ? '' : cl ? cl.name : '',
      title: st.title.trim(), titleShown: st.title.trim() || C.TITLE_DEFAULT, subtitle: st.subtitle.trim(), signature: st.signature.trim(), dedication: st.dedication.trim(),
      logoAttached: !!logoFile, logoFileName: logoFile ? logoFile.name : '',
      structure: st.structure, structureName: st.structure === 'tiered' ? 'עלון מדורג לפי שכבות גיל (' + C.TIERED_PRICE + ')' : 'עלון אחיד לכל הכיתות',
      sections: window.SchoolSections.describe(st),
      schoolContent: st.schoolContent, schoolContentName: sc ? sc.name : '',
      contentKinds: st.contentKinds.slice(), contentKindsNames: kindNames(), photosAttached: st.schoolContent === 'no' ? 0 : photos.length,
      plan: pc ? st.plan : '', planName: pc ? pc.name : '',
      heard: st.heard, notes: st.notes.trim(), campaign: T.campaign(), page: location.href.split('?')[0]
    };
  }
  function save(now) {
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
    if (cur !== 'intro' && cur !== 'done') T.progress(cur, data(), now);
  }

  /* ---------- מעבר בין שלבים ---------- */
  function show(name, focus) {
    cur = name;
    if (name !== 'done') { st.step = name; save(true); }   // רענון הדף מחזיר לאותו שלב
    if (name !== 'intro') T.event(name === 'done' ? 'done' : 'step', name);
    ORDER.forEach(function (s) { panel(s).hidden = s !== name; });
    var list = steps().filter(function (s) { return s !== 'intro' && s !== 'done'; }), i = list.indexOf(name);
    $('progress').hidden = i < 0;
    if (i >= 0) { $('progressText').textContent = 'שלב ' + (i + 1) + ' מתוך ' + list.length; $('progressBar').style.width = ((i + 1) / list.length * 100) + '%'; }
    $('nav').hidden = name === 'intro' || name === 'done';
    document.body.classList.toggle('has-nav', !$('nav').hidden);
    $('next').textContent = name === 'summary' ? 'שליחה, והכינו לנו עלון לדוגמה' : 'המשך';
    if (name === 'orient') drawOrients();
    if (name === 'design') drawDesigns();
    if (name === 'bg') drawBgs();
    if (name === 'chars') drawChars();
    if (name === 'name') drawName();
    if (name === 'sections') window.SchoolSections.mount($('sectionsRoot'), st, function () { clearErr('sections'); save(); });
    if (name === 'content') drawContent();
    if (name === 'summary') drawSummary();
    window.scrollTo(0, 0);
    if (focus !== false) { var h = panel(name).querySelector('[tabindex="-1"]'); if (h) h.focus({ preventScroll: true }); }
  }
  function go(delta) { var l = steps(), i = l.indexOf(cur) + delta; if (i >= 0 && i < l.length) show(l[i]); }
  function clearErr(name) { var e = panel(name).querySelector('[data-err]'); if (e) e.hidden = true; }

  /* ---------- כפתורי בחירה קטנים (גלולות) ---------- */
  function pills(box, group, options, value, onPick) {
    box.innerHTML = ''; box.setAttribute('role', 'radiogroup');
    options.forEach(function (o) {
      var lab = el('label', 'pill' + (value === o.id ? ' is-on' : ''));
      var inp = el('input'); inp.type = 'radio'; inp.name = group; inp.value = o.id; inp.checked = value === o.id;
      inp.addEventListener('change', function () { onPick(o.id); pills(box, group, options, o.id, onPick); box.querySelector('input:checked').focus(); });
      lab.appendChild(inp); lab.appendChild(el('span', '', o.name)); box.appendChild(lab);
    });
  }

  /* ---------- 1. פרטים ---------- */
  var FIELDS = ['schoolName', 'city', 'contactName', 'phone', 'email', 'students'];
  C.roles.forEach(function (r) { var o = el('option', '', r); o.value = r; $('role').appendChild(o); });
  C.heardFrom.forEach(function (r) { var o = el('option', '', r); o.value = r; $('heard').appendChild(o); });
  FIELDS.concat(['role', 'title', 'subtitle', 'signature', 'dedication', 'heard', 'notes']).forEach(function (f) { $(f).value = st[f] || ''; });
  FIELDS.forEach(function (f) {
    $(f).addEventListener('input', function () {
      st[f] = $(f).value;
      if (f === 'schoolName' && !st.touched.subtitle) st.subtitle = st.schoolName.trim() ? C.subtitleDefault(st.schoolName.trim()) : '';
      mark(f, true); save();
    });
  });
  ['role', 'heard'].forEach(function (f) { $(f).addEventListener('change', function () { st[f] = $(f).value; save(); }); });
  $('notes').addEventListener('input', function () { st.notes = $('notes').value; save(); });
  function drawGender() {
    pills($('genderPills'), 'gender', C.genders, st.gender, function (id) {
      st.gender = id; $('gender_err').hidden = true;
      if (!st.touched.charGender) st.charGender = id;     // הדמויות לפי התלמידים, ואפשר לשנות בשלב הדמויות
      save();
    });
  }
  drawGender();
  (function () {
    var m = $('marketing');
    $('marketingText').textContent = C.MARKETING_CONSENT;
    m.checked = !!st.marketing;
    if (C.MARKETING_REQUIRED) { m.required = true; m.setAttribute('aria-required', 'true'); $('marketingReq').hidden = false; }
    m.addEventListener('change', function () { st.marketing = m.checked; st.marketingAt = m.checked ? new Date().toISOString() : ''; if (m.checked) mark('marketing', true); save(); });
  })();
  function mark(f, ok, text) {
    var e = $(f + '_err'); if (!e) return;
    if (text) e.textContent = text;
    e.hidden = ok; if ($(f)) $(f).setAttribute('aria-invalid', ok ? 'false' : 'true');
  }
  function checkDetails() {
    var bad = [];
    ['schoolName', 'city', 'contactName'].forEach(function (f) { var ok = !!st[f].trim(); mark(f, ok); if (!ok) bad.push(f); });
    var digits = st.phone.replace(/\D/g, ''), pok = digits.length >= 9 && digits.length <= 13; mark('phone', pok); if (!pok) bad.push('phone');
    var eok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(st.email.trim()); mark('email', eok); if (!eok) bad.push('email');
    var gok = !!find(C.genders, st.gender); $('gender_err').hidden = gok; if (!gok) bad.push('gender');
    if (C.MARKETING_REQUIRED) { var mok = !!st.marketing; mark('marketing', mok); if (!mok) bad.push('marketing'); }
    if (bad.length) {
      var first = bad[0], target = first === 'gender' ? $('genderPills').querySelector('input') : $(first);
      if (target) { target.focus(); target.scrollIntoView({ block: 'center' }); }
      return false;
    }
    return true;
  }

  /* ---------- כרטיסי בחירה ---------- */
  function optCard(opts) {
    var lab = el('label', 'opt-card' + (opts.selected ? ' is-selected' : '') + (opts.cls ? ' ' + opts.cls : ''));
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
  function lightbox(title, srcs, alt) {
    $('lbTitle').textContent = title; var s = $('lbStage'); s.innerHTML = '';
    srcs.forEach(function (src, i) { var im = el('img'); im.src = src; im.alt = alt + (srcs.length > 1 ? ', עמוד ' + (i + 1) : ''); s.appendChild(im); });
    var d = $('lightbox'); if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  }
  $('lbClose').addEventListener('click', function () { $('lightbox').close(); });
  $('lightbox').addEventListener('click', function (e) { if (e.target === $('lightbox')) $('lightbox').close(); });

  /* ---------- 2. עומד או שוכב ---------- */
  function drawOrients() {
    var g = $('orientGrid'); g.innerHTML = '';
    C.orients.forEach(function (o) {
      var im = el('img'); im.src = o.img; im.alt = 'עמוד שער של ' + o.name; im.loading = 'lazy'; im.width = o.w; im.height = o.h;
      g.appendChild(optCard({ group: 'orient', id: o.id, name: o.name, hint: o.hint, selected: st.orient === o.id, media: im, mediaClass: 'opt-media-orient', cls: 'orient-' + o.id,
        onPick: function () { st.orient = o.id; save(); clearErr('orient'); drawOrients(); } }));
    });
    var u = $('orientUndecided'); u.classList.toggle('is-selected', st.orient === 'undecided'); u.querySelector('input').checked = st.orient === 'undecided';
  }
  $('orientUndecided').querySelector('input').addEventListener('change', function () { st.orient = 'undecided'; save(); clearErr('orient'); drawOrients(); });

  /* ---------- 3. עיצוב ---------- */
  function drawDesigns() {
    $('designLede').textContent = 'יש לנו ארבעה עיצובים. לחצו על "הגדלת הדוגמה" כדי לראות את שני העמודים בגדול, ובחרו את העיצוב שהכי מוצא חן בעיניכם.'
      + (st.orient === 'portrait' ? ' הדוגמאות כאן הן של עלון שוכב. בעלון עומד אותו עיצוב מסודר לאורך הדף.' : '');
    var g = $('designGrid'); g.innerHTML = '';
    C.designs.forEach(function (d) {
      var im = el('img'); im.src = d.img; im.alt = 'דוגמה לעיצוב ' + d.name; im.loading = 'lazy'; im.width = 1287; im.height = 910;
      var zoom = el('button', 'btn-text opt-zoom', 'הגדלת הדוגמה, שני העמודים'); zoom.type = 'button';
      zoom.addEventListener('click', function (e) { e.preventDefault(); lightbox('עיצוב ' + d.name, [d.img, d.img2], 'דוגמה לעיצוב ' + d.name); });
      g.appendChild(optCard({ group: 'design', id: d.id, name: 'עיצוב ' + d.name, tag: d.isNew ? 'חדש' : '', selected: st.design === d.id, media: im, mediaClass: 'opt-media-design',
        hint: d.hint + '. ' + (d.fixedBg ? 'הרקע של העיצוב הזה קבוע, ואין בו בחירת רקע.' : 'את צבע הרקע תבחרו בשלב הבא.'),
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

  /* ---------- 5. דמויות ---------- */
  function drawChars() {
    var fixed = !!(design() && design().fixedBg);
    if (!st.charGender && st.gender) st.charGender = st.gender;
    pills($('charGenderPills'), 'charGender', C.charGenders, st.charGender, function (id) { st.charGender = id; st.touched.charGender = true; clearErr('chars'); save(); });
    $('charLevelBox').hidden = fixed; $('charFixedNote').hidden = !fixed;
    if (!fixed) pills($('charLevelPills'), 'charLevel', C.charLevels, st.charLevel, function (id) { st.charLevel = id; clearErr('chars'); save(); });
  }

  /* ---------- 6. שם העלון והלוגו ---------- */
  ['title', 'subtitle', 'signature', 'dedication'].forEach(function (f) {
    $(f).addEventListener('input', function () { st[f] = $(f).value; st.touched[f] = true; save(); });
  });
  function drawName() {
    if (!st.touched.subtitle && !st.subtitle && st.schoolName.trim()) st.subtitle = C.subtitleDefault(st.schoolName.trim());
    ['title', 'subtitle', 'signature', 'dedication'].forEach(function (f) { $(f).value = st[f] || ''; });
    drawLogo();
  }
  var logoUrl = '';
  function drawLogo() {
    var p = $('logoPreview'), s = $('logoStatus');
    if (logoUrl) { URL.revokeObjectURL(logoUrl); logoUrl = ''; }
    p.innerHTML = ''; p.hidden = !logoFile; $('logoRemove').hidden = !logoFile;
    $('logoPick').textContent = logoFile ? 'החלפת הקובץ' : 'צירוף קובץ של הלוגו';
    if (logoFile) {
      if (/^image\//.test(logoFile.type)) { logoUrl = URL.createObjectURL(logoFile); var im = el('img'); im.src = logoUrl; im.alt = 'הלוגו שצירפתם'; p.appendChild(im); }
      else p.appendChild(el('p', 'logo-file', 'צירפתם את הקובץ ' + logoFile.name + '.'));
      s.textContent = 'הלוגו צורף. נדאג שהוא ייראה טוב בעלון.';
    } else s.textContent = st.logoName ? 'הקובץ שצירפתם קודם לא נשמר אחרי שהדף נטען מחדש. אפשר לצרף אותו שוב, או להמשיך בלעדיו.' : '';
  }
  $('logoFile').addEventListener('change', function () {
    var f = this.files && this.files[0], err = $('logoErr'); err.hidden = true; this.value = ''; if (!f) return;
    var okType = /^(image\/(png|jpeg|webp)|application\/pdf)$/.test(f.type);
    if (!okType || f.size > C.MAX_LOGO_MB * 1000000) {
      err.textContent = 'אפשר לצרף תמונה (PNG, JPG או WEBP) או קובץ PDF, בגודל של עד ' + C.MAX_LOGO_MB + ' מגה. הקובץ הזה לא מתאים, ואפשר לנסות קובץ אחר או להמשיך בלי לוגו.'; err.hidden = false; return;
    }
    logoFile = f; st.logoName = f.name; save(); drawLogo();
  });
  $('logoRemove').addEventListener('click', function () { logoFile = null; st.logoName = ''; save(); drawLogo(); $('logoPick').focus(); });

  /* ---------- 8. התמונות והחדשות של בית הספר (17.12) ---------- */
  function kindNames() { return (C.ideas || []).filter(function (x) { return st.contentKinds.indexOf(x.id) >= 0; }).map(function (x) { return x.name; }); }
  function drawContent() {
    pills($('contentPills'), 'schoolContent', C.schoolContent, st.schoolContent, function (id) { st.schoolContent = id; save(); showContentParts(); });
    var box = $('kindPills'); box.innerHTML = '';
    (C.ideas || []).forEach(function (x) {
      var on = st.contentKinds.indexOf(x.id) >= 0, lab = el('label', 'pill' + (on ? ' is-on' : ''));
      var inp = el('input'); inp.type = 'checkbox'; inp.value = x.id; inp.checked = on;
      inp.addEventListener('change', function () {
        var i = st.contentKinds.indexOf(x.id);
        if (inp.checked && i < 0) st.contentKinds.push(x.id); else if (!inp.checked && i >= 0) st.contentKinds.splice(i, 1);
        lab.classList.toggle('is-on', inp.checked); save();
      });
      lab.appendChild(inp); lab.appendChild(el('span', '', x.name)); box.appendChild(lab);
    });
    $('maxPhotos').textContent = C.MAX_PHOTOS;
    showContentParts(); drawPhotos();
  }
  function showContentParts() { var no = st.schoolContent === 'no'; $('kindsBox').hidden = no; $('photoUp').hidden = no; }
  function drawPhotos() {
    var row = $('photoRow'), s = $('photoStatus'); row.innerHTML = ''; row.hidden = !photos.length;
    photos.forEach(function (p, i) {
      var li = el('li', 'photo-item'), im = el('img'); im.src = p.url; im.alt = 'התמונה ה-' + (i + 1) + ' שצירפתם';
      var b = el('button', 'btn-text', 'הסרת התמונה'); b.type = 'button'; b.setAttribute('aria-label', 'הסרת התמונה ה-' + (i + 1));
      b.addEventListener('click', function () { URL.revokeObjectURL(p.url); photos.splice(i, 1); st.photoCount = photos.length; save(); drawPhotos(); $('photoPick').focus(); });
      li.appendChild(im); li.appendChild(b); row.appendChild(li);
    });
    var full = photos.length >= C.MAX_PHOTOS;
    $('photoPick').hidden = full;
    $('photoPick').textContent = photos.length ? 'צירוף תמונה נוספת' : 'צירוף תמונות מבית הספר';
    if (photos.length) s.textContent = (photos.length === 1 ? 'צירפתם תמונה אחת' : 'צירפתם ' + photos.length + ' תמונות') + '. נכניס ' + (photos.length === 1 ? 'אותה' : 'אותן') + ' לעלון לדוגמה שנכין לכם.' + (full ? ' זה המספר המקסימלי של תמונות.' : '');
    else s.textContent = st.photoCount ? 'התמונות שצירפתם קודם לא נשמרו אחרי שהדף נטען מחדש. אפשר לצרף אותן שוב, או להמשיך בלעדיהן.' : '';
  }
  /* מקטינים כל תמונה בדפדפן (עד 2000 פיקסלים, JPG), כדי שהשליחה תהיה מהירה גם בטלפון */
  function shrink(file) {
    return new Promise(function (res) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        try {
          var k = Math.min(1, 2000 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
          var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
          URL.revokeObjectURL(url);
          c.toBlob(function (b) { res(b && b.size ? b : null); }, 'image/jpeg', 0.86);
        } catch (e) { URL.revokeObjectURL(url); res(null); }
      };
      im.onerror = function () { URL.revokeObjectURL(url); res(null); };
      im.src = url;
    });
  }
  $('photoFile').addEventListener('change', function () {
    var files = Array.prototype.slice.call(this.files || []), err = $('photoErr'), room = C.MAX_PHOTOS - photos.length, bad = 0;
    this.value = ''; err.hidden = true; if (!files.length) return;
    var extra = files.length > room; files = files.slice(0, room);
    $('photoStatus').textContent = 'מכינים את התמונות...';
    files.reduce(function (chain, f) {
      return chain.then(function () {
        if (!/^image\//.test(f.type) || f.size > C.MAX_PHOTO_MB * 1000000) { bad++; return; }
        return shrink(f).then(function (b) {
          if (!b && /^image\/(jpeg|png|webp)$/.test(f.type) && f.size <= 8000000) b = f;
          if (!b) { bad++; return; }
          photos.push({ blob: b, url: URL.createObjectURL(b) });
        });
      });
    }, Promise.resolve()).then(function () {
      st.photoCount = photos.length; save(); drawPhotos();
      var msg = [];
      if (bad) msg.push(bad === 1 ? 'תמונה אחת לא נפתחה אצלנו, ולכן היא לא צורפה. אפשר לנסות תמונה אחרת.' : bad + ' תמונות לא נפתחו אצלנו, ולכן הן לא צורפו. אפשר לנסות תמונות אחרות.');
      if (extra) msg.push('אפשר לצרף עד ' + C.MAX_PHOTOS + ' תמונות, ולכן צירפנו רק את הראשונות שבחרתם.');
      if (msg.length) { err.textContent = msg.join(' '); err.hidden = false; }
    });
  });

  /* ---------- 8. סיכום ---------- */
  function row(dl, term, value, step) {
    var w = el('div', 'fam-sum-row'); w.appendChild(el('dt', '', term));
    var dd = el('dd'); if (typeof value === 'string') dd.textContent = value; else dd.appendChild(value);
    w.appendChild(dd);
    var b = el('button', 'btn-text', 'שינוי'); b.type = 'button'; b.setAttribute('aria-label', 'שינוי: ' + term);
    b.addEventListener('click', function () { show(step); }); w.appendChild(b);
    dl.appendChild(w);
  }
  function secList(list) { var ul = el('ul', 'fam-sum-list'); list.forEach(function (s) { ul.appendChild(el('li', '', s.name)); }); return ul; }
  function drawSummary() {
    var d = data(), dl = $('summary'); dl.innerHTML = '';
    row(dl, 'בית הספר', d.schoolName + ', ' + d.city + (d.genderName ? ' (' + d.genderName + ')' : '') + (d.students ? ', כ-' + d.students + ' תלמידים' : ''), 'details');
    row(dl, 'איש הקשר', d.contactName + (d.role ? ', ' + d.role : '') + '. וואטסאפ ' + ltr(d.phone) + ', מייל ' + ltr(d.email), 'details');
    row(dl, 'עומד או שוכב', st.orient === 'undecided' ? 'עוד לא החלטתם. נשלח לכם דוגמה בשתי הצורות.' : d.orientName, 'orient');
    row(dl, 'העיצוב', 'עיצוב ' + d.designName + (design().fixedBg ? ' (הרקע קבוע)' : ', רקע ' + d.backgroundName), 'design');
    row(dl, 'הדמויות בעלון', d.charGenderName + (d.charLevelName ? ', ' + d.charLevelName : ''), 'chars');
    row(dl, 'שם העלון', (d.title ? d.title : 'לא בחרתם שם, ולכן העלון ייקרא "' + C.TITLE_DEFAULT + '"') + (d.subtitle ? '. כותרת משנה: ' + d.subtitle : ''), 'name');
    if (d.signature) row(dl, 'חתימה בסוף דבר התורה', d.signature, 'name');
    if (d.dedication) row(dl, 'הקדשה', d.dedication, 'name');
    row(dl, 'הלוגו', logoFile ? 'צירפתם את הקובץ ' + logoFile.name : 'לא צירפתם קובץ. נמצא את הלוגו של בית הספר בעצמנו.', 'name');
    if (d.structure === 'tiered') {
      row(dl, 'המדורים של ' + window.SchoolSections.tierName('young'), secList(d.sections.young || []), 'sections');
      row(dl, 'המדורים של ' + window.SchoolSections.tierName('old'), secList(d.sections.old || []), 'sections');
      row(dl, 'מבנה העלון', d.structureName, 'sections');
    } else row(dl, 'המדורים', secList(d.sections.unified || []), 'sections');
    row(dl, 'התמונות והחדשות של בית הספר', d.schoolContentName || 'עוד לא החלטתם. אפשר להחליט גם אחר כך.', 'content');
    if (st.schoolContent !== 'no' && d.contentKindsNames.length) row(dl, 'המדורים האישיים שבחרתם', secList(d.contentKindsNames.map(function (n) { return { name: n }; })), 'content');
    if (st.schoolContent !== 'no') row(dl, 'תמונות לעלון לדוגמה', photos.length ? (photos.length === 1 ? 'צירפתם תמונה אחת' : 'צירפתם ' + photos.length + ' תמונות') + ', ונכניס אותן לעלון לדוגמה.' : 'לא צירפתם תמונות.', 'content');
    drawPlans();
  }
  /* המסלול אחרי חודש ההתנסות (לא חובה). כפתור של מסלול בדף המחירים בוחר אותו מראש */
  function drawPlans() { pills($('planPills'), 'plan', C.planChoices || [], st.plan, function (id) { st.plan = id; save(); }); }

  /* ---------- שליחה ---------- */
  function send() {
    if (busy) return;
    busy = true; $('next').disabled = true; $('sendErr').hidden = true; $('next').textContent = 'שולחים...';
    var d = data(); d.sentAt = new Date().toISOString();
    var fd = new FormData(); fd.append('action', 'signup'); fd.append('lead', T.lead()); fd.append('campaign', T.campaign()); fd.append('data', JSON.stringify(d));
    if (logoFile) fd.append('logo', logoFile, logoFile.name);
    var sendPhotos = st.schoolContent === 'no' ? [] : photos;
    sendPhotos.forEach(function (p, i) { fd.append('photo' + (i + 1), p.blob, 'photo' + (i + 1) + '.jpg'); });
    fetch(C.ENDPOINT, { method: 'POST', body: fd }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.ok) throw new Error(j && j.error || 'server');
      var info = { school: d.schoolName, phone: d.phone, photos: sendPhotos.length };
      try { sessionStorage.setItem(DONE_KEY, JSON.stringify(info)); localStorage.removeItem(KEY); } catch (e) {}
      T.reset(); logoFile = null; photos.forEach(function (p) { URL.revokeObjectURL(p.url); }); photos = [];
      finish(info);
    }).catch(function () {
      $('sendErr').textContent = 'השליחה לא הצליחה. כל מה שמילאתם נשמר כאן, ואפשר ללחוץ שוב על הכפתור.'; $('sendErr').hidden = false;
    }).then(function () { busy = false; $('next').disabled = false; if (cur === 'summary') $('next').textContent = 'שליחה, והכינו לנו עלון לדוגמה'; });
  }
  function finish(info) {
    $('doneText').textContent = 'הפרטים של ' + info.school + ' אצלנו. נכין לכם עלון לדוגמה לפי מה שבחרתם' + (info.photos ? ', עם התמונות שצירפתם' : '') + ', ונחזור אליכם בוואטסאפ למספר ' + ltr(info.phone)
      + ' כדי לסגור את שאר הפרטים. החודש הראשון חינם וללא התחייבות.';
    show('done', false); $('doneTitle').focus();
  }
  $('startOver').addEventListener('click', function () {
    try { sessionStorage.removeItem(DONE_KEY); } catch (e) {}
    st = JSON.parse(JSON.stringify(BLANK)); photos = [];
    FIELDS.concat(['role', 'title', 'subtitle', 'signature', 'dedication', 'heard', 'notes']).forEach(function (f) { $(f).value = ''; });
    $('marketing').checked = false; drawGender();
    show('details');
  });

  /* ---------- כפתורי הניווט ---------- */
  function valid() {
    function need(ok, text) {
      var e = panel(cur).querySelector('[data-err]');
      if (e) { if (text) e.textContent = text; e.hidden = ok; if (!ok) e.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      return ok;
    }
    if (cur === 'summary' && window.SchoolSections.missing(st).length) { show('sections'); return valid(); }   // מצב ישן ששוחזר בלי מדורים
    if (cur === 'details') return checkDetails();
    if (cur === 'orient') return need(st.orient === 'undecided' || !!find(C.orients, st.orient));
    if (cur === 'design') return need(!!design());
    if (cur === 'bg') return need(!!find(C.backgrounds, st.bg));
    if (cur === 'chars') return need(!!find(C.charGenders, st.charGender) && ((design() && design().fixedBg) || !!find(C.charLevels, st.charLevel)));
    if (cur === 'sections') {
      var miss = window.SchoolSections.missing(st);
      return need(!miss.length, st.structure === 'tiered'
        ? 'בעלון מדורג צריך לבחור לפחות מדור אחד לכל שכבה. חסרים מדורים לעלון של ' + miss.map(window.SchoolSections.tierName).join(' ולעלון של ') + '.'
        : 'נא לבחור לפחות מדור אחד לעלון. אפשר לבחור עד ארבעה.');
    }
    return true;
  }
  $('next').addEventListener('click', function () { if (!valid()) return; if (cur === 'summary') send(); else go(1); });
  $('back').addEventListener('click', function () { go(-1); });
  /* כל כפתור [data-next] בדף הפתיחה, גם אלה ש-intro.js מוסיף (כפתורי המסלולים, עם data-plan) */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-next]'); if (!b) return;
    var plan = b.getAttribute('data-plan'); if (plan && find(C.planChoices, plan)) st.plan = plan;
    T.event('start', b.getAttribute('data-cta') || ''); show('details'); $('schoolName').focus();
  });

  var doneInfo = null; try { doneInfo = JSON.parse(sessionStorage.getItem(DONE_KEY) || 'null'); } catch (e) {}
  if (doneInfo && doneInfo.school && !st.schoolName) finish(doneInfo);
  else show(steps().indexOf(st.step) > 0 && st.step !== 'done' ? st.step : 'intro', false);
})();
