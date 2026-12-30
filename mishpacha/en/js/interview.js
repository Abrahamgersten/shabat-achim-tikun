/* English build of ../../js/interview.js (en_build/build.py). Do not edit: change the Hebrew file or en_build/strings, and rebuild. */
/* עלון משפחתי - הדף של מי שמתראיין (אברהם 23.12 בלילה: "לשלוח למישהו קישור לראיון למילוי עצמי ולא רק דרך שאלות
   שמישהו שואל אותו"). נפתח מ-interview.html?k=<קישור>. בלי הרשמה ובלי סיסמה: הקישור הוא המפתח, והוא פותח רק את הריאיון הזה.
   השאלות מגיעות מהשרת, כמו שהיו כשהמשפחה יצרה את הקישור. כל שאר הנוסחים ב-config.js (ui.ivp).
   טיוטה: מה שנכתב נשמר במכשיר (fam-leaflet:iv:<סוף הקישור>) עד השליחה. אחרי שליחה אפשר לחזור לקישור ולתקן, עד שהעלון יוצא. */
(function () {
  'use strict';
  var C = window.FAMILY, P = C.ui.ivp;
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function btn(cls, text) { var b = el('button', cls, text); b.type = 'button'; return b; }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var token = new URLSearchParams(location.search).get('k') || '', KEY = 'fam-leaflet:iv:' + token.slice(-10);
  var fam = null, iv = null, who = '', A = [], LF = 0, busy = false;
  var photo = { blob: null, url: '', kept: false };       // kept = התמונה שכבר בשרת נשארת
  var MAX = (C.IV_LINK && C.IV_LINK.maxChars) || 500;

  $('loading').textContent = P.loading; $('foot').textContent = P.brandNote;
  function missing() {
    $('loading').hidden = true; $('missingTitle').textContent = P.missingTitle; $('missingText').textContent = P.missingText;
    $('missing').hidden = false; $('missingTitle').focus({ preventScroll: true });
  }
  if (!/^i[0-9a-f]{39}$/.test(token)) { missing(); return; }
  fetch(C.ENDPOINT + '?token=' + encodeURIComponent(token)).then(function (r) { return r.json(); }).then(function (j) {
    if (!j || !j.ok || j.mode !== 'interview') { missing(); return; }
    fam = j.family; iv = j.iv; start(j);
  }).catch(missing);

  /* ---------- טיוטה במכשיר ---------- */
  function saveDraft() { try { localStorage.setItem(KEY, JSON.stringify({ at: iv.at || '', a: A, lf: LF })); } catch (e) {} }
  function readDraft() { try { var d = JSON.parse(localStorage.getItem(KEY) || 'null'); return d && d.at === (iv.at || '') && Array.isArray(d.a) ? d : null; } catch (e) { return null; } }
  function dropDraft() { try { localStorage.removeItem(KEY); } catch (e) {} }

  function start(j) {
    $('loading').hidden = true;
    // 27.12: "סבא יוסף" עם הקשר "סבא" לא נכתב "סבא סבא יוסף" (קישורים שנוצרו לפני התיקון)
    var rel = (iv.rel || '').trim(), nm = (iv.name || '').trim();
    if (rel && (nm === rel || nm.indexOf(rel + ' ') === 0)) rel = '';
    who = ((rel ? rel + ' ' : '') + nm).trim();
    document.title = 'Interview with ' + who + ' - The ' + (fam.lastName || '') + ' Family Newsletter';
    if (iv.state === 'closed') { closed(); return; }
    if (iv.max) MAX = Math.min(MAX, iv.max);
    if (j.logo) { $('famLogo').src = j.logo; $('famLogo').alt = 'The ' + (fam.lastName || '') + ' family logo'; $('famLogo').hidden = false; }
    $('hello').textContent = P.hello(who);
    $('lead').textContent = P.lead(fam.lastName || '', iv.sketch.name);
    (iv.sketch.legend ? [P.legendLead] : []).concat(P.notes).forEach(function (t) { $('notes').appendChild(el('li', '', t)); });
    fromServer();
    var d = readDraft(), note = '';
    if (d && JSON.stringify([d.a, d.lf || 0]) !== JSON.stringify([A, LF])) { A = iv.sketch.q.map(function (q, i) { return String(d.a[i] || ''); }); LF = d.lf || 0; note = P.draft; }
    else if (iv.at) note = P.already;
    $('photoTitle').textContent = P.photoName; $('photoPrivacy').textContent = P.photoPrivacy; $('sendHelp').textContent = P.sendHelp;
    $('edit').textContent = P.edit;
    draw(); banner(note);
    $('app').hidden = false;
  }
  function fromServer() {
    A = iv.sketch.q.map(function (q, i) { return String((iv.a || [])[i] || ''); }); LF = iv.legendFalse || 0;
    if (photo.blob) URL.revokeObjectURL(photo.url);
    photo = { blob: null, url: iv.photo || '', kept: !!iv.photo };
  }
  function banner(t) { $('banner').textContent = t || ''; $('banner').hidden = !t; }

  /* ---------- הריאיון כבר נסגר ---------- */
  function closed() {
    $('closedTitle').textContent = P.closedTitle; $('closedText').textContent = P.closedText(fam.lastName || '');
    var box = $('closedAnswers'), any = (iv.a || []).some(function (x) { return (x || '').trim(); });
    if (any) {
      box.appendChild(el('p', 'ivp-closed-h', P.closedYours));
      iv.sketch.q.forEach(function (q, i) {
        var a = ((iv.a || [])[i] || '').trim(); if (!a) return;
        box.appendChild(el('p', 'ivp-closed-q', q)); box.appendChild(el('p', 'ivp-closed-a', a));
      });
    }
    $('closed').hidden = false; $('closedTitle').focus({ preventScroll: true });
  }

  /* ---------- השאלות ---------- */
  function draw() {
    var list = $('list'), n = iv.sketch.q.length, legend = !!iv.sketch.legend; list.innerHTML = '';
    iv.sketch.q.forEach(function (q, i) {
      var li = el('li', 'st-card ivp-card'), id = 'q' + i, left = el('p', 'ivp-left'); left.id = id + 'left'; left.setAttribute('aria-live', 'polite');
      li.appendChild(el('p', 'st-tag ivp-count', legend ? P.countLegend(i + 1, n) : P.count(i + 1, n)));
      var lab = el('label', 'st-q ivp-q', legend ? P.legendQ(q) : q); lab.htmlFor = id;
      var ta = el('textarea'); ta.id = id; ta.rows = 4; ta.maxLength = MAX; ta.value = A[i] || ''; ta.placeholder = P.placeholder; ta.setAttribute('aria-describedby', left.id);
      function room() { var r = MAX - ta.value.length; left.textContent = r <= 60 ? P.left(r) : ''; }
      ta.addEventListener('input', function () { A[i] = ta.value; saveDraft(); room(); $('err').hidden = true; });
      room(); li.appendChild(lab); li.appendChild(ta); li.appendChild(left); list.appendChild(li);
    });
    which(); drawPhoto();
    $('send').textContent = iv.at ? P.resend(fam.lastName || '') : P.send(fam.lastName || '');
    $('send').dataset.label = $('send').textContent;
  }
  // אמת או אגדה: איזה סיפור לא קרה
  function which() {
    var box = $('which'); box.hidden = !iv.sketch.legend; if (box.hidden) return;
    box.innerHTML = '';
    var h = el('h2', 'st-q ivp-q', P.whichTitle); h.id = 'whichTitle'; box.appendChild(h); box.setAttribute('aria-labelledby', 'whichTitle');
    box.appendChild(el('p', 'fam-help', P.whichHelp));
    var rg = el('div', 'st-starters ivp-chips'); rg.setAttribute('role', 'group'); rg.setAttribute('aria-labelledby', 'whichTitle');
    iv.sketch.q.forEach(function (q, i) {
      var b = btn('chip', P.story(i + 1)); b.setAttribute('aria-pressed', LF === i + 1 ? 'true' : 'false');
      b.addEventListener('click', function () { LF = LF === i + 1 ? 0 : i + 1; saveDraft(); which(); box.querySelectorAll('.chip')[i].focus(); });
      rg.appendChild(b);
    });
    box.appendChild(rg);
  }

  /* ---------- תמונה אחת, לא חובה ---------- */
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
  function drawPhoto(focus) {
    var box = $('photoBox'); box.innerHTML = '';
    if (!photo.url) {
      var b = btn('ph-invite'), t = el('span', 'ph-invite-t'), ic = el('img', 'ph-invite-ic'); ic.src = '../assets/fun/camera-with-flash.webp'; ic.alt = ''; ic.width = 96; ic.height = 96;
      t.appendChild(el('span', 'ph-invite-name', P.photoName)); t.appendChild(el('span', 'ph-invite-text', P.photoText));
      b.appendChild(ic); b.appendChild(t); b.addEventListener('click', function () { $('file').click(); });
      box.appendChild(b); if (focus) b.focus();
      return;
    }
    var row = el('div', 'ivp-pic'), im = el('img'); im.src = photo.url; im.alt = P.photoAlt;
    var acts = el('div', 'ivp-pic-acts'), ch = btn('btn btn-outline btn-sm', P.photoChange), rm = btn('btn btn-outline btn-sm', P.photoRemove);
    ch.addEventListener('click', function () { $('file').click(); });
    rm.addEventListener('click', function () { if (photo.blob) URL.revokeObjectURL(photo.url); photo = { blob: null, url: '', kept: false }; drawPhoto(true); });
    acts.appendChild(ch); acts.appendChild(rm); row.appendChild(im); row.appendChild(acts); box.appendChild(row);
    if (focus) ch.focus();
  }
  $('file').addEventListener('change', function () {
    var f = this.files && this.files[0]; this.value = ''; if (!f) return;
    $('err').hidden = true;
    resize(f).then(function (b) {
      if (b.size > 7500000) { fail(P.photoBig); return; }
      if (photo.blob) URL.revokeObjectURL(photo.url);
      photo = { blob: b, url: URL.createObjectURL(b), kept: false }; drawPhoto(true);
    });
  });

  /* ---------- שליחה ---------- */
  function fail(t) { $('err').textContent = t; $('err').hidden = false; $('err').scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); }
  $('form').addEventListener('submit', function (e) {
    e.preventDefault(); if (busy) return;
    if (!A.some(function (x) { return (x || '').trim(); })) { fail(P.errEmpty); $('q0').focus({ preventScroll: true }); return; }
    var b = $('send'), fd = new FormData(); busy = true; b.disabled = true; b.textContent = P.sending; $('err').hidden = true;
    fd.append('action', 'interview_answer'); fd.append('token', token); fd.append('a', JSON.stringify(A)); fd.append('legendFalse', String(LF || 0));
    if (photo.blob) fd.append('photo', photo.blob, 'photo.jpg'); else fd.append('photo_keep', photo.kept ? '1' : '0');
    fetch(C.ENDPOINT, { method: 'POST', body: fd }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.ok) throw new Error(j && j.error || 'server');
      dropDraft(); iv = j.iv; fromServer(); thanks();
    }).catch(function (x) { fail(x && x.message === 'closed' ? P.errClosed : P.errFail); })
      .then(function () { busy = false; b.disabled = false; b.textContent = b.dataset.label; });
  });
  function thanks() {
    $('thanksTitle').textContent = P.thanksTitle(who); $('thanksText').textContent = P.thanksText(fam.lastName || ''); $('thanksEdit').textContent = P.thanksEdit;
    $('form').hidden = true; banner(''); $('thanks').hidden = false;
    $('thanks').scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); $('thanksTitle').focus({ preventScroll: true });
  }
  $('edit').addEventListener('click', function () {
    $('thanks').hidden = true; $('form').hidden = false; draw(); banner(P.already);
    $('hello').scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }); $('q0').focus({ preventScroll: true });
  });
})();
