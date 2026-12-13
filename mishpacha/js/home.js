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

  function post(kind, data, pics) {
    var fd = new FormData(); fd.append('action', 'update'); fd.append('token', token); fd.append('kind', kind); fd.append('data', JSON.stringify(data));
    fd.append('count', (pics || []).length);
    (pics || []).forEach(function (p, i) { fd.append('photo_' + (i + 1), p.blob, 'photo_' + (i + 1) + '.jpg'); fd.append('caption_' + (i + 1), p.cap.trim()); });
    return fetch(C.ENDPOINT, { method: 'POST', body: fd }).then(function (r) { return r.json(); }).then(function (j) { if (!j || !j.ok) throw new Error('server'); return j; });
  }
  // עוטף שליחה: נועל את הכפתור, מציג הצלחה או שגיאה במשפט מלא
  function submit(btn, errId, okId, run, okText) {
    if (busy) return;
    var label = btn.textContent; busy = true; btn.disabled = true; btn.textContent = 'שולחים...'; $(errId).hidden = true; $(okId).hidden = true;
    run().then(function () { $(okId).textContent = okText; $(okId).hidden = false; $(okId).scrollIntoView({ block: 'center', behavior: 'smooth' }); return true; })
      .catch(function () { $(errId).textContent = 'השליחה לא הצליחה. מה שמילאתם נשאר כאן, ואפשר ללחוץ שוב על הכפתור.'; $(errId).hidden = false; })
      .then(function () { busy = false; btn.disabled = false; btn.textContent = label; });
  }
  function fail(errId, text, focus) { $(errId).textContent = text; $(errId).hidden = false; if (focus) focus.focus(); }

  function start(j) {
    $('loading').hidden = true; $('app').hidden = false;
    $('hello').textContent = 'שלום משפחת ' + fam.lastName;
    $('helloSub').textContent = 'העלון שלכם: ' + fam.title + '. כאן שולחים לנו תכנים, מחליפים מדורים, מבקשים תיקון ומוצאים את כל העלונים.';
    if (j.logo) { $('famLogo').src = j.logo; $('famLogo').alt = 'הלוגו של משפחת ' + fam.lastName; $('famLogo').hidden = false; }
    document.title = 'משפחת ' + fam.lastName + ' - העלון המשפחתי';
    tabs(); content(); sections(); fixes(); archive(j.archive || []);
  }

  /* ---------- לשוניות ---------- */
  function tabs() {
    var names = ['content', 'sections', 'fix', 'archive'];
    function select(n, focus) {
      names.forEach(function (k) { $('tab-' + k).setAttribute('aria-selected', k === n ? 'true' : 'false'); $('tab-' + k).tabIndex = k === n ? 0 : -1; $('p-' + k).hidden = k !== n; });
      if (focus) $('p-' + n).querySelector('h2').focus();
    }
    names.forEach(function (k, i) {
      $('tab-' + k).addEventListener('click', function () { select(k, true); });
      $('tab-' + k).addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0; if (!d) return;
        var t = names[(i + d + names.length) % names.length]; select(t); $('tab-' + t).focus();
      });
    });
    select(location.hash === '#archive' ? 'archive' : 'content');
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
  function content() {
    var MAX = fam.maxPhotos || C.MAX_PHOTOS_PER_WEEK;
    $('contentWhere').textContent = fam.contentTargetName
      ? 'התכנים שתשלחו ייכנסו לעלון במקום המדור "' + fam.contentTargetName + '". אפשר לשלוח טקסט, תמונות, או גם וגם.'
      : 'התכנים שתשלחו ישולבו בעלון במקום הכי מתאים. אפשר לשלוח טקסט, תמונות, או גם וגם.';
    C.ideas.forEach(function (t) { $('ideasList').appendChild(el('li', '', t)); });
    function limit() {
      var left = MAX - photos.length;
      $('photoLimit').textContent = !photos.length ? 'לכל עלון אפשר לשלוח עד ' + MAX + ' תמונות.'
        : left > 0 ? 'הוספתם ' + photos.length + ' תמונות. אפשר להוסיף עוד ' + left + '.' : 'הוספתם ' + MAX + ' תמונות, וזה המספר הכי גדול לעלון אחד.';
      $('pick').disabled = left <= 0;
    }
    function render() {
      var ul = $('photos'); ul.innerHTML = '';
      photos.forEach(function (p, i) {
        var li = el('li', 'home-photo'), pic = el('div', 'pic'), im = el('img'); im.src = p.url; im.alt = 'תמונה ' + (i + 1);
        var del = el('button', 'del', 'הסרה'); del.type = 'button'; del.setAttribute('aria-label', 'הסרת תמונה ' + (i + 1));
        del.addEventListener('click', function () { URL.revokeObjectURL(p.url); photos.splice(i, 1); render(); });
        pic.appendChild(im); pic.appendChild(del);
        var cap = el('div', 'cap'), id = 'cap' + p.id, lab = el('label', '', 'מה רואים בתמונה? '); lab.htmlFor = id; lab.appendChild(el('span', 'opt', '(לא חובה)'));
        var ta = el('textarea'); ta.id = id; ta.value = p.cap; ta.addEventListener('input', function () { p.cap = ta.value; });
        cap.appendChild(lab); cap.appendChild(ta); li.appendChild(pic); li.appendChild(cap); ul.appendChild(li);
      });
      limit();
    }
    var seq = 0;
    $('pick').addEventListener('click', function () { $('file').click(); });
    $('file').addEventListener('change', function () {
      var files = Array.prototype.slice.call(this.files), room = MAX - photos.length; this.value = '';
      $('cErr').hidden = true;
      if (files.length > room) fail('cErr', 'בחרתם ' + files.length + ' תמונות, ולעלון אחד אפשר לשלוח עד ' + MAX + '. הוספנו את ' + room + ' הראשונות.');
      Promise.all(files.slice(0, room).map(resize)).then(function (blobs) {
        blobs.forEach(function (b) { photos.push({ id: ++seq, blob: b, url: URL.createObjectURL(b), cap: '' }); }); render();
      });
    });
    $('cSend').addEventListener('click', function () {
      var text = $('cText').value.trim();
      if (!text && !photos.length) { fail('cErr', 'כדי לשלוח צריך לכתוב טקסט או להוסיף לפחות תמונה אחת.', $('cText')); return; }
      var n = photos.length;
      submit($('cSend'), 'cErr', 'cOk', function () {
        return post('content', { text: text, notes: $('cNotes').value.trim(), target: fam.contentTarget || '', targetName: fam.contentTargetName || '' }, photos).then(function () {
          photos.forEach(function (p) { URL.revokeObjectURL(p.url); }); photos = []; $('cText').value = ''; $('cNotes').value = ''; render();
        });
      }, 'קיבלנו את התכנים שלכם' + (n ? ' ואת ' + (n === 1 ? 'התמונה' : n + ' התמונות') : '') + '. הם ישולבו בעלון הקרוב. תודה!');
    });
    render();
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
