/* עלון משפחתי - האזור האישי השבועי: שליחת תכנים, החלפת מדורים, בקשת תיקון, וארכיון העלונים.
   נכנסים עם הקישור האישי (home.html?f=<token>). הקישור נשמר במכשיר, כך שבפעם הבאה מספיק לפתוח את home.html. */
(function () {
  'use strict';
  var C = window.FAMILY, TOKEN_KEY = 'fam-leaflet:token';
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

  var token = new URLSearchParams(location.search).get('f') || '';
  try { if (token) localStorage.setItem(TOKEN_KEY, token); else token = localStorage.getItem(TOKEN_KEY) || ''; } catch (e) {}
  var fam = null, secState = { sections: {}, contentTarget: '' }, photos = [], busy = false;

  function missing() { $('loading').hidden = true; $('missing').hidden = false; }
  if (!token) { missing(); return; }

  fetch(C.ENDPOINT + '?token=' + encodeURIComponent(token)).then(function (r) { return r.json(); }).then(function (j) {
    if (!j || !j.ok) { missing(); return; }
    fam = j.family; start(j);
  }).catch(missing);

  function post(kind, data, pics, logo) {
    var fd = new FormData(); fd.append('action', 'update'); fd.append('token', token); fd.append('kind', kind); fd.append('data', JSON.stringify(data));
    fd.append('count', (pics || []).length);
    if (logo) fd.append('logo', logo, 'logo.png');
    (pics || []).forEach(function (p, i) { fd.append('photo_' + (i + 1), p.blob, 'photo_' + (i + 1) + '.jpg'); fd.append('caption_' + (i + 1), p.cap.trim()); });
    return fetch(C.ENDPOINT, { method: 'POST', body: fd }).then(function (r) { return r.json(); }).then(function (j) { if (!j || !j.ok) throw new Error('server'); return j; });
  }
  // עוטף שליחה: נועל את הכפתור, מציג הצלחה או שגיאה במשפט מלא
  function submit(btn, errId, okId, run, okText) {
    if (busy) return;
    var label = btn.textContent; busy = true; btn.disabled = true; btn.textContent = 'שולחים...'; $(errId).hidden = true; $(okId).hidden = true;
    run().then(function () { $(okId).textContent = okText; $(okId).hidden = false; $(okId).scrollIntoView({ block: 'center', behavior: 'smooth' }); return true; })
      .catch(function () { $(errId).textContent = 'השליחה לא הצליחה. מה שמילאתם נשאר כאן, ואפשר ללחוץ שוב על הכפתור.'; $(errId).hidden = false; })
      .then(function () { busy = false; btn.disabled = false; btn.textContent = btn.dataset.label || label; });
  }
  function fail(errId, text, focus) { $(errId).textContent = text; $(errId).hidden = false; if (focus) focus.focus(); }

  function start(j) {
    $('loading').hidden = true; $('app').hidden = false;
    $('hello').textContent = 'שלום משפחת ' + fam.lastName;
    $('helloSub').textContent = 'העלון שלכם: ' + fam.title + '. כאן אפשר לשלוח לנו תכנים משלכם (לא חובה), להחליף מדורים, לשנות את העיצוב, לבקש תיקון ולמצוא את כל העלונים.';
    if (j.logo) { $('famLogo').src = j.logo; $('famLogo').alt = 'הלוגו של משפחת ' + fam.lastName; $('famLogo').hidden = false; }
    document.title = 'משפחת ' + fam.lastName + ' - העלון המשפחתי';
    tabs(); content(j.week); sections(); design(); fixes(); archive(j.archive || []);
  }

  /* ---------- לשוניות ---------- */
  function tabs() {
    var names = ['content', 'sections', 'design', 'fix', 'archive'];
    function select(n, focus) {
      names.forEach(function (k) { $('tab-' + k).setAttribute('aria-selected', k === n ? 'true' : 'false'); $('tab-' + k).tabIndex = k === n ? 0 : -1; $('p-' + k).hidden = k !== n; });
      if (focus) $('p-' + n).querySelector('h2').focus();
      if (n === 'design' && design.open) design.open();
    }
    names.forEach(function (k, i) {
      $('tab-' + k).addEventListener('click', function () { select(k, true); });
      $('tab-' + k).addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0; if (!d) return;
        var t = names[(i + d + names.length) % names.length]; select(t); $('tab-' + t).focus();
      });
    });
    select(location.hash === '#archive' ? 'archive' : 'content');
    // מגיעים מהחלון הקופץ או מהכפתור בסוף ההרשמה (#content): קופצים ישר לטופס, ולא נשארים בראש הדף (אברהם 17.12)
    if (location.hash === '#content') setTimeout(function () {
      var h = $('p-content').querySelector('h2');
      $('p-content').scrollIntoView({ block: 'start', behavior: 'auto' });
      h.focus({ preventScroll: true });
    }, 60);
  }

  /* ---------- שליחת תכנים ---------- */
  function resize(file) {
    return new Promise(function (res) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var M = 1800, k = Math.min(1, M / Math.max(img.naturalWidth, img.naturalHeight));
        var c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        c.toBlob(function (b) { res(b || file); }, 'image/jpeg', 0.85);
      };
      img.onerror = function () { URL.revokeObjectURL(url); res(file); };
      img.src = url;
    });
  }
  function content(week) {
    var sent = null;   // מה שכבר נשלח השבוע (מהשרת): הבסיס שעליו מוסיפים
    function words() { var t = $('cText').value.trim(); return t ? t.split(/\s+/).length : 0; }
    function max() { return C.photoLimit(words()); }
    function count(n) { return n === 1 ? 'תמונה אחת' : n + ' תמונות'; }
    $('contentWhere').textContent = fam.contentTargetName
      ? 'לא חובה לשלוח: גם בלי זה תקבלו עלון מלא מהמדורים שבחרתם. אם תשלחו, התכנים ייכנסו לעלון במקום המדור "' + fam.contentTargetName + '". אפשר לשלוח טקסט, תמונות, או גם וגם.'
      : 'לא חובה לשלוח: גם בלי זה תקבלו עלון מלא מהמדורים שבחרתם. אם תשלחו, התכנים ייכנסו לעלון במדור משלכם. אפשר לשלוח טקסט, תמונות, או גם וגם.';
    C.ideas.forEach(function (t) { $('ideasList').appendChild(el('li', '', t)); });
    // כמה תמונות נכנסות תלוי בכמה טקסט נכתב: המדור בעלון הוא בגודל קבוע
    function limit() {
      var MAX = max(), w = words(), over = photos.length - MAX, t;
      if (over > 0) t = 'עם הטקסט שכתבתם יש במדור שלכם מקום ל-' + count(MAX) + ', והוספתם ' + photos.length + '. כדי לשלוח צריך להסיר ' + count(over) + ' או לקצר את הטקסט.';
      else if (!photos.length) t = w ? 'עם הטקסט שכתבתם יש במדור שלכם מקום ל-' + count(MAX) + '. ככל שהטקסט קצר יותר, נכנסות יותר תמונות.'
        : 'בלי טקסט אפשר לשלוח עד ' + count(MAX) + '. ככל שכותבים יותר טקסט, נשאר מקום לפחות תמונות.';
      else if (over < 0) t = 'הוספתם ' + count(photos.length) + '. אפשר להוסיף עוד ' + count(-over) + '.';
      else t = 'הוספתם ' + count(photos.length) + ', וזה המספר שנכנס במדור שלכם עם הטקסט שכתבתם.';
      $('photoLimit').textContent = t;
      $('photoLimit').classList.toggle('over', over > 0);
      $('pick').disabled = over >= 0;
      $('groupHelp').hidden = photos.length < 2;
      return over;
    }
    function render() {
      var ul = $('photos'); ul.innerHTML = '';
      if (photos.length) photos[0].same = false;
      photos.forEach(function (p, i) {
        var li = el('li', 'home-photo'), pic = el('div', 'pic'), im = el('img'); im.src = p.url; im.alt = 'תמונה ' + (i + 1);
        if (p.path) pic.appendChild(el('span', 'was', 'כבר נשלחה'));
        var del = el('button', 'del', 'הסרה'); del.type = 'button'; del.setAttribute('aria-label', 'הסרת תמונה ' + (i + 1));
        del.addEventListener('click', function () { if (!p.path) URL.revokeObjectURL(p.url); photos.splice(i, 1); render(); });
        pic.appendChild(im); pic.appendChild(del);
        var cap = el('div', 'cap'), id = 'cap' + p.id, field = el('div', 'cap-field'), lab = el('label', '', 'כותרת לתמונה '); lab.htmlFor = id; lab.appendChild(el('span', 'opt', '(לא חובה)'));
        var ta = el('textarea'); ta.id = id; ta.value = p.cap; ta.addEventListener('input', function () { p.cap = ta.value; });
        field.appendChild(lab); field.appendChild(ta);
        if (i > 0) {
          // כותרת אחת לכמה תמונות: התמונה מצטרפת לכותרת של התמונה שלפניה
          var row = el('label', 'same'), cb = el('input'); cb.type = 'checkbox'; cb.checked = !!p.same;
          cb.addEventListener('change', function () { p.same = cb.checked; field.hidden = p.same; });
          row.appendChild(cb); row.appendChild(el('span', '', 'אותה כותרת כמו התמונה שלפניה'));
          cap.appendChild(row); field.hidden = !!p.same;
        }
        cap.appendChild(field); li.appendChild(pic); li.appendChild(cap); ul.appendChild(li);
      });
      limit();
    }
    // [[1,2,3],[4,5],[6]]: אילו תמונות חולקות כותרת אחת
    function groups() {
      var g = [];
      photos.forEach(function (p, i) { if (i && p.same) g[g.length - 1].push(i + 1); else g.push([i + 1]); });
      return g;
    }
    var seq = 0;
    // טוען לטופס את מה שכבר נשלח השבוע: הטקסט בתיבה, התמונות ברשימה. מכאן מוסיפים, משנים ושולחים שוב
    function load(w) {
      photos.forEach(function (p) { if (!p.path) URL.revokeObjectURL(p.url); });
      photos = []; sent = w || null; $('cNotes').value = '';
      $('cText').value = w ? w.text : '';
      if (w) {
        var joined = {};
        (w.photoGroups || []).forEach(function (g) { g.slice(1).forEach(function (n) { joined[n] = true; }); });
        w.photos.forEach(function (p, i) { photos.push({ id: ++seq, path: p.path, url: p.url, cap: p.caption || '', same: !!joined[i + 1] }); });
        var n = w.photos.length, has = w.text ? (n ? 'טקסט ו' + (n === 1 ? 'תמונה אחת' : '-' + n + ' תמונות') : 'טקסט, בלי תמונות') : (n === 1 ? 'תמונה אחת, בלי טקסט' : n + ' תמונות, בלי טקסט');
        $('cSent').textContent = 'השבוע כבר שלחתם לנו ' + has + '. מה ששלחתם מופיע כאן למטה. '
          + (!w.text ? 'אפשר להוסיף עכשיו גם טקסט או עוד תמונות' : !n ? 'אפשר להוסיף עכשיו גם תמונות או לשנות את הטקסט' : 'אפשר להוסיף עוד תמונות או לשנות את הטקסט')
          + ', וללחוץ שוב על הכפתור. נכין את העלון מחדש עם הכול.';
      }
      $('cSent').hidden = !w;
      $('cSend').dataset.label = w ? 'שליחת התוספת לעלון' : 'שליחת התכנים לעלון';
      if (!busy) $('cSend').textContent = $('cSend').dataset.label;
      render();
    }
    function same() {   // האם מה שבטופס זהה למה שכבר נשלח
      if (!sent || $('cText').value.trim() !== sent.text.trim() || photos.length !== sent.photos.length) return false;
      return JSON.stringify(groups()) === JSON.stringify(sent.photoGroups || []) && photos.every(function (p, i) { return p.path === sent.photos[i].path && (p.same ? '' : p.cap.trim()) === (sent.photos[i].caption || ''); });
    }
    $('cText').addEventListener('input', limit);
    $('pick').addEventListener('click', function () { $('file').click(); });
    $('file').addEventListener('change', function () {
      var files = Array.prototype.slice.call(this.files), room = Math.max(0, max() - photos.length); this.value = '';
      $('cErr').hidden = true;
      if (files.length > room) fail('cErr', 'בחרתם ' + count(files.length) + ', ובמדור שלכם יש מקום לעוד ' + count(room) + ' בלבד. הוספנו את הראשונות.');
      Promise.all(files.slice(0, room).map(resize)).then(function (blobs) {
        blobs.forEach(function (b) { photos.push({ id: ++seq, blob: b, url: URL.createObjectURL(b), cap: '', same: false }); }); render();
      });
    });
    $('cSend').addEventListener('click', function () {
      var text = $('cText').value.trim();
      if (!text && !photos.length) { fail('cErr', 'כדי לשלוח צריך לכתוב טקסט או להוסיף לפחות תמונה אחת.', $('cText')); return; }
      if (limit() > 0) { fail('cErr', $('photoLimit').textContent); $('photoLimit').scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
      if (same()) { fail('cErr', 'זה בדיוק מה שכבר שלחתם לנו השבוע. כדי לשלוח שוב צריך להוסיף תמונה, להוסיף טקסט או לשנות משהו.'); return; }
      var n = photos.length, more = !!sent;
      photos.forEach(function (p) { if (p.same) p.cap = ''; });
      // התמונות שכבר נשלחו נשארות בשרת (keep), ורק החדשות עולות. הסדר: קודם הקיימות ואחריהן החדשות
      var keep = photos.filter(function (p) { return p.path; }).map(function (p) { return { path: p.path, caption: p.cap.trim() }; });
      var fresh = photos.filter(function (p) { return !p.path; });
      photos = photos.filter(function (p) { return p.path; }).concat(fresh);
      submit($('cSend'), 'cErr', 'cOk', function () {
        return post('content', { text: text, notes: $('cNotes').value.trim(), target: fam.contentTarget || '', targetName: fam.contentTargetName || '', photoGroups: groups(), keep: keep }, fresh).then(function (j) {
          load(j.week || { text: text, photoGroups: [], photos: [] });
        });
      }, (more ? 'קיבלנו את התוספת. ' : 'קיבלנו, תודה! ') + 'עכשיו יש לעלון שלכם ' + (text ? 'טקסט' : '') + (text && n ? ' ו' : '') + (n ? (n === 1 ? 'תמונה אחת' : (text ? '-' : '') + n + ' תמונות') : '')
        + '. ' + (!text ? 'אם תרצו להוסיף גם כמה מילים, אפשר לעשות את זה כאן גם אחר כך.' : !n ? 'אם תרצו להוסיף גם תמונות, אפשר לעשות את זה כאן גם אחר כך.' : 'אם תרצו להוסיף עוד משהו, אפשר לעשות את זה כאן גם אחר כך.'));
    });
    load(week);
  }

  /* ---------- החלפת מדורים ---------- */
  function sections() {
    secState.sections = JSON.parse(JSON.stringify(fam.sections || {})); secState.contentTarget = fam.contentTarget || '';
    window.FamilySections.mount($('sectionsRoot'), secState, function () { $('sOk').hidden = true; });
    $('sSend').addEventListener('click', function () {
      if (!window.FamilySections.count(secState)) { fail('sErr', 'כדי לשמור צריך לבחור לפחות מדור אחד לעלון.'); return; }
      var data = { sections: secState.sections, sectionsList: window.FamilySections.describe(secState), contentTarget: secState.contentTarget,
        contentTargetName: secState.contentTarget ? window.FamilySections.name(secState.contentTarget) : '' };
      submit($('sSend'), 'sErr', 'sOk', function () {
        return post('sections', data).then(function () { fam.sections = data.sections; fam.contentTarget = data.contentTarget; fam.contentTargetName = data.contentTargetName; });
      }, 'שמרנו את המדורים שבחרתם. השינוי ייכנס לעלון הבא שלכם.');
    });
  }

  /* ---------- שינוי העיצוב: עיצוב, רקע ועיצוב שם העלון (אברהם 15.12) ---------- */
  function design() {
    var T = window.FamilyTitle, ds = { design: fam.design || '', bg: fam.background || '', titleStyle: fam.titleStyle || '', titleSpec: fam.titleSpec || null, round: 0 };
    var titles = [], current = null, drawn = false;
    function dOf(id) { return C.designs.filter(function (d) { return d.id === id; })[0] || null; }
    function bOf(id) { return C.backgrounds.filter(function (b) { return b.id === id; })[0] || null; }
    function card(o) {
      var lab = el('label', 'opt-card' + (o.selected ? ' is-selected' : '')), inp = el('input'); inp.type = 'radio'; inp.name = o.group; inp.value = o.id; inp.checked = !!o.selected;
      inp.addEventListener('change', function () { $('dOk').hidden = true; $('dErr').hidden = true; o.onPick(); });
      lab.appendChild(inp);
      var media = el('span', 'opt-media ' + (o.mediaClass || '')); media.appendChild(o.media); lab.appendChild(media);
      var body = el('span', 'opt-body'); body.appendChild(el('span', 'opt-name', o.name));
      if (o.hint) body.appendChild(el('span', 'opt-hint', o.hint));
      body.appendChild(el('span', 'opt-state', o.selected ? 'זו הבחירה שלכם' : 'לחצו כדי לבחור'));
      lab.appendChild(body);
      if (o.extra) lab.appendChild(o.extra);
      return lab;
    }
    function refocus(grid) { var c = grid.querySelector('input:checked'); if (c) c.focus({ preventScroll: true }); }
    function drawDesigns() {
      var g = $('dDesignGrid'); g.innerHTML = '';
      C.designs.forEach(function (d) {
        var im = el('img'); im.src = d.img; im.alt = 'דוגמה לעיצוב ' + d.name; im.loading = 'lazy'; im.width = 1286; im.height = 910;
        var big = el('a', 'btn-text opt-zoom', 'פתיחת הדוגמה בגדול'); big.href = d.img; big.target = '_blank'; big.rel = 'noopener';
        g.appendChild(card({ group: 'dDesign', id: d.id, name: 'עיצוב ' + d.name, selected: ds.design === d.id, media: im, mediaClass: 'opt-media-design', hint: d.hint + '.', extra: big,
          onPick: function () { ds.design = d.id; drawAll(); refocus(g); } }));
      });
    }
    function drawBgs() {
      var d = dOf(ds.design), fixed = !!(d && d.fixedBg), g = $('dBgGrid'); g.innerHTML = '';
      $('dBgBox').hidden = fixed; $('dBgFixed').hidden = !fixed;
      if (fixed) return;
      C.backgrounds.forEach(function (b) {
        var im = el('img'); im.src = b.img; im.alt = 'רקע ' + b.name; im.loading = 'lazy';
        g.appendChild(card({ group: 'dBg', id: b.id, name: 'רקע ' + b.name, selected: ds.bg === b.id, media: im, mediaClass: 'opt-media-bg',
          onPick: function () { ds.bg = b.id; drawBgs(); refocus(g); } }));
      });
    }
    function paintTitles() {
      var g = $('dTitleGrid'); g.innerHTML = '';
      var list = (current ? [current] : []).concat(titles.filter(function (t) { return !current || t.id !== current.id; }));
      list.forEach(function (t) {
        t.canvas.setAttribute('role', 'img'); t.canvas.setAttribute('aria-label', 'שם העלון בעיצוב ' + t.name);
        g.appendChild(card({ group: 'dTitle', id: t.id, name: t.name, hint: t === current ? 'זה העיצוב של שם העלון שלכם היום.' : '', selected: ds.titleStyle === t.id, media: t.canvas, mediaClass: 'opt-media-title',
          onPick: function () { ds.titleStyle = t.id; ds.titleSpec = t.spec; paintTitles(); refocus(g); } }));
      });
    }
    function drawTitles() {
      var d = dOf(ds.design), plain = !!(d && d.plainTitle);
      $('dTitleBox').hidden = plain; $('dTitlePlain').hidden = !plain;
      if (plain || !T) return;
      var text = (fam.title || '').trim();
      var first = current || !fam.titleSpec ? Promise.resolve() : T.render(text, fam.titleSpec).then(function (c) {
        current = { id: fam.titleStyle || (fam.titleSpec.style + '-' + fam.titleSpec.palette), name: T.name(fam.titleSpec), spec: fam.titleSpec, canvas: c };
        if (!ds.titleStyle) ds.titleStyle = current.id;
      });
      first.then(function () { return T.options(text, ds.round); }).then(function (list) { titles = list; paintTitles(); });
    }
    /* הלוגו: אותן סדרות כמו בהרשמה. בלי בחירה חדשה הלוגו נשאר כמו שהוא (אברהם 15.12) */
    var L = window.FamilyLogo, lg = { text: fam.logoText || C.logoDefault(fam.lastName || ''), set: 'lux', round: 0, picked: null, own: null, list: [], sig: '', want: '' };
    function lwords() { return L.words(lg.text); }
    function paintLogos() {
      var g = $('dLogoGrid'), words = lwords(); g.innerHTML = '';
      lg.list.concat(lg.own ? [lg.own] : []).forEach(function (l) {
        l.canvas.setAttribute('role', 'img'); l.canvas.setAttribute('aria-label', l.id === 'own' ? 'הלוגו שהעליתם' : 'לוגו בסגנון ' + l.name + ' עם המילים ' + words.join(' '));
        g.appendChild(card({ group: 'dLogo', id: l.id, name: l.name, selected: !!lg.picked && lg.picked.id === l.id, media: l.canvas, mediaClass: 'opt-media-logo',
          onPick: function () { lg.picked = l; paintLogos(); refocus(g); } }));
      });
      $('dLogoKeepBox').hidden = !lg.picked;
    }
    function drawLogos() {
      var words = lwords(), n = words.length, ok = n >= 1 && n <= C.MAX_LOGO_WORDS, g = $('dLogoGrid'), t = $('dLogoTabs');
      $('dLogoTextErr').textContent = n ? 'כתבתם ' + n + ' מילים. בלוגו אפשר עד ' + C.MAX_LOGO_WORDS + ' מילים, כדי שהוא יישאר ברור וקריא.' : 'נא לכתוב את המילים שיופיעו בלוגו.';
      $('dLogoTextErr').hidden = ok; $('dLogoText').setAttribute('aria-invalid', ok ? 'false' : 'true');
      t.innerHTML = '';
      L.galleries.forEach(function (s) {
        var b = el('button', 'logo-tab', s.name); b.type = 'button'; b.setAttribute('aria-pressed', s.id === lg.set ? 'true' : 'false');
        b.addEventListener('click', function () { lg.set = s.id; $('dLogoStatus').textContent = ''; drawLogos(); t.querySelector('[aria-pressed="true"]').focus(); });
        t.appendChild(b);
      });
      $('dLogoMoreBox').hidden = lg.set !== 'classic';
      if (!ok) { lg.list = []; lg.sig = ''; lg.want = ''; paintLogos(); return; }
      var sig = words.join(' ') + '|' + lg.set + '|' + (lg.set === 'classic' ? lg.round : 0);
      if (lg.sig === sig && lg.list.length) { paintLogos(); return; }
      lg.want = sig; lg.list = []; lg.sig = '';
      g.innerHTML = ''; g.appendChild(el('p', 'fam-help', 'יוצרים לכם את הלוגואים...'));
      (lg.set === 'classic' ? L.options(words, lg.round) : L.gallery(words, lg.set)).then(function (list) { if (lg.want !== sig) return; lg.list = list; lg.sig = sig; paintLogos(); })
        .catch(function () { if (lg.want !== sig) return; g.innerHTML = ''; g.appendChild(el('p', 'fam-help', 'הלוגואים לא נטענו. בדקו את החיבור לאינטרנט ולחצו שוב על שם הסדרה.')); });
    }
    $('dLogoText').value = lg.text;
    $('dLogoText').addEventListener('input', function () {
      lg.text = this.value; if (lg.picked && lg.picked.id !== 'own') lg.picked = null;   // לוגו שנבחר במילים אחרות כבר לא תקף
      clearTimeout(lg.timer); lg.timer = setTimeout(drawLogos, 500);
    });
    $('dLogoMore').addEventListener('click', function () { lg.round += 1; if (lg.picked && lg.picked.id !== 'own') lg.picked = null; drawLogos(); $('dLogoStatus').textContent = 'הנה שלושה לוגואים אחרים.'; });
    $('dLogoKeep').addEventListener('click', function () { lg.picked = null; paintLogos(); $('dLogoStatus').textContent = 'הלוגו שלכם נשאר כמו שהוא.'; });
    $('dLogoFile').addEventListener('change', function () {
      var f = this.files && this.files[0], err = $('dLogoFileErr'); err.hidden = true; if (!f) return;
      if (!/^image\/(png|jpeg|webp)$/.test(f.type) || f.size > 8000000) { err.textContent = 'אפשר להעלות תמונה מסוג PNG, JPG או WEBP, בגודל של עד 8 מגה.'; err.hidden = false; this.value = ''; return; }
      L.fromImage(f).then(function (cnv) {
        lg.own = { id: 'own', name: 'הלוגו שהעליתם', spec: null, canvas: cnv }; lg.picked = lg.own; paintLogos();
        $('dLogoStatus').textContent = 'הלוגו שלכם עלה, והוא הלוגו שנבחר.';
      }).catch(function () { err.textContent = 'לא הצלחנו לפתוח את התמונה הזו. נסו בבקשה קובץ אחר.'; err.hidden = false; });
      this.value = '';
    });
    function drawAll() { drawDesigns(); drawBgs(); drawTitles(); if (!drawAll.logos) { drawAll.logos = true; drawLogos(); } }
    $('dTitleMore').addEventListener('click', function () { ds.round += 1; drawTitles(); $('dTitleStatus').textContent = 'הנה שלוש כותרות אחרות.'; });
    design.open = function () { if (!drawn) { drawn = true; drawAll(); } };
    $('dSend').addEventListener('click', function () {
      var d = dOf(ds.design), b = bOf(ds.bg);
      if (!d) { fail('dErr', 'כדי לשמור צריך לבחור אחד מהעיצובים.'); return; }
      if (!d.fixedBg && !b) { fail('dErr', 'בעיצוב שבחרתם צריך לבחור גם צבע רקע.'); $('dBgBox').scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
      if (!d.plainTitle && !ds.titleSpec) { fail('dErr', 'בעיצוב שבחרתם צריך לבחור גם עיצוב לשם העלון.'); $('dTitleBox').scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
      var data = { design: d.id, designName: d.name, background: d.fixedBg ? '' : b.id, backgroundName: d.fixedBg ? '' : b.name,
        titleStyle: d.plainTitle ? '' : ds.titleStyle, titleSpec: d.plainTitle ? null : ds.titleSpec, titleStyleName: d.plainTitle ? '' : T.name(ds.titleSpec) };
      var same = data.design === (fam.design || '') && data.background === (fam.background || '') && JSON.stringify(data.titleSpec || null) === JSON.stringify(fam.titleSpec || null);
      var newLogo = lg.picked;
      if (newLogo) { data.logoStyle = newLogo.id; data.logoName = newLogo.id === 'own' ? 'לוגו שהמשפחה העלתה' : L.name(newLogo.spec); if (newLogo.id !== 'own') data.logoText = lwords().join(' '); }
      if (same && !newLogo) { fail('dErr', 'זה העיצוב שכבר יש לעלון שלכם. כדי לשנות אותו, בחרו עיצוב, רקע, כותרת או לוגו אחרים, ואז לחצו על שמירה.'); return; }
      submit($('dSend'), 'dErr', 'dOk', function () {
        return (newLogo ? L.toBlob(newLogo.canvas) : Promise.resolve(null)).then(function (blob) {
          if (newLogo && !blob) throw new Error('logo');
          return post('design', data, null, blob);
        }).then(function () {
          Object.keys(data).forEach(function (k) { fam[k] = data[k]; }); current = null; drawTitles();
          if (newLogo) { $('famLogo').src = newLogo.canvas.toDataURL('image/png'); $('famLogo').alt = 'הלוגו של משפחת ' + fam.lastName; $('famLogo').hidden = false; lg.picked = null; paintLogos(); }
        });
      }, 'שמרנו את העיצוב החדש שבחרתם. נכין לכם את העלון בעיצוב הזה ונשלח אותו אליכם.');
    });
  }

  /* ---------- תיקון ---------- */
  function fixes() {
    var n = 0;
    function add() {
      n += 1;
      var fs = el('fieldset', 'home-fix'); fs.appendChild(el('legend', '', 'תיקון ' + n));
      [['old', 'מה כתוב עכשיו בעלון?'], ['new', 'מה אתם רוצים שיהיה כתוב במקום זה?']].forEach(function (f) {
        var d = el('div', 'field'), id = 'fix_' + f[0] + n, lab = el('label', '', f[1]); lab.htmlFor = id;
        var ta = el('textarea'); ta.id = id; ta.rows = 2; ta.setAttribute('data-fix', f[0]);
        d.appendChild(lab); d.appendChild(ta); fs.appendChild(d);
      });
      $('fixes').appendChild(fs);
      $('fixAdd').hidden = n >= C.MAX_FIXES;
      return fs;
    }
    add();
    $('fixAdd').addEventListener('click', function () { add().querySelector('textarea').focus(); });
    $('fSend').addEventListener('click', function () {
      var list = [];
      Array.prototype.forEach.call($('fixes').querySelectorAll('fieldset'), function (fs) {
        var o = fs.querySelector('[data-fix="old"]').value.trim(), w = fs.querySelector('[data-fix="new"]').value.trim();
        if (o || w) list.push({ old: o, new: w });
      });
      var notes = $('fNotes').value.trim();
      if (!list.length && !notes) { fail('fErr', 'כדי לשלוח צריך לכתוב לפחות תיקון אחד.', $('fixes').querySelector('textarea')); return; }
      submit($('fSend'), 'fErr', 'fOk', function () {
        return post('fix', { fixes: list, notes: notes }).then(function () {
          Array.prototype.forEach.call($('p-fix').querySelectorAll('textarea'), function (t) { t.value = ''; });
        });
      }, 'קיבלנו את בקשת התיקון. נתקן את העלון ונשלח אליכם עותק מעודכן.');
    });
  }

  /* ---------- ארכיון ---------- */
  function archive(list) {
    $('archiveEmpty').hidden = !!list.length;
    list.forEach(function (a) {
      var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(a.name), li = el('li'), t = el('div'); t.appendChild(el('strong', '', m ? 'העלון של ' + m[3] + '.' + m[2] + '.' + m[1] : a.name));
      if (a.size) t.appendChild(el('span', 'fam-help', ' (' + (a.size / 1048576).toFixed(1) + ' מ"ב)'));
      var b = el('a', 'btn btn-navy btn-sm', 'פתיחה ושמירה במכשיר'); b.href = a.url; b.target = '_blank'; b.rel = 'noopener';
      li.appendChild(t); li.appendChild(b); $('archive').appendChild(li);
    });
  }
})();
