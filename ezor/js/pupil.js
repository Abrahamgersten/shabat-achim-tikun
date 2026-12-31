/* הדף של התלמידים: שאלת השבוע של בית הספר, עם שם, כיתה ותשובה. הנוסחים ב-flags.school.js (C.PUPILS.page). */
(function () {
  'use strict';
  var C = window.FAMILY, T = C.PUPILS.page, $ = function (id) { return document.getElementById(id); };
  var token = new URLSearchParams(location.search).get('k') || '', busy = false;
  document.title = T.docTitle; $('loading').textContent = T.loading; $('foot').textContent = T.foot;
  function note(title, text) { $('loading').hidden = true; $('app').hidden = true; $('noteTitle').textContent = title; $('noteText').textContent = text; $('note').hidden = false; $('noteTitle').focus(); }
  if (token.length < 16) { note(T.missingTitle, T.missingText); return; }
  fetch(C.ENDPOINT + '?token=' + encodeURIComponent(token)).then(function (r) { return r.json(); }).then(function (j) {
    if (!j || !j.ok || j.mode !== 'pupils') { note(T.missingTitle, T.missingText); return; }
    if (!j.open || !j.q) { note(T.closedTitle, T.closedText); return; }
    $('loading').hidden = true; $('app').hidden = false;
    if (j.logo) { $('logo').src = j.logo; $('logo').hidden = false; }
    $('hello').textContent = T.hello(j.school); $('q').textContent = j.q; $('lead').textContent = T.lead;
    document.title = T.docTitle + ': ' + j.q;
    $('nameLabel').textContent = T.name; $('clsLabel').textContent = T.cls; $('clsHelp').textContent = T.clsHelp;
    $('textLabel').textContent = T.text; $('textHelp').textContent = T.textHelp; $('send').textContent = T.send;
    $('thanksTitle').textContent = T.thanksTitle; $('thanksText').textContent = T.thanksText; $('another').textContent = T.another;
  }).catch(function () { note(T.missingTitle, T.missingText); });

  function fail(text, focus) { $('err').textContent = text; $('err').hidden = false; if (focus) focus.focus(); }
  $('form').addEventListener('submit', function (e) {
    e.preventDefault(); if (busy) return;
    var name = $('name').value.trim(), cls = $('cls').value.trim(), text = $('text').value.trim();
    $('err').hidden = true;
    if (name.length < 2) { fail(T.errName, $('name')); return; }
    if (text.length < 2) { fail(T.errText, $('text')); return; }
    busy = true; $('send').disabled = true; $('send').textContent = T.sending;
    var fd = new FormData(); fd.append('action', 'pupil_answer'); fd.append('token', token); fd.append('name', name); fd.append('cls', cls); fd.append('text', text);
    fetch(C.ENDPOINT, { method: 'POST', body: fd }).then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.error === 'closed') { note(T.closedTitle, T.closedText); return; }
      if (j && j.error === 'full') { fail(T.errFull); return; }
      if (!j || !j.ok) throw new Error('server');
      $('form').hidden = true; $('thanks').hidden = false; $('thanksTitle').focus();
    }).catch(function () { fail(T.errSend); }).then(function () { busy = false; $('send').disabled = false; $('send').textContent = T.send; });
  });
  $('another').addEventListener('click', function () {
    $('name').value = ''; $('text').value = ''; $('thanks').hidden = true; $('form').hidden = false; $('name').focus();
  });
})();
