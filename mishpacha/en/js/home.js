/* English build of ../../js/home.js (en_build/build.py). Do not edit: change the Hebrew file or en_build/strings, and rebuild. */
/* עלון משפחתי - האזור האישי השבועי.
   20.12 (האפיון שאברהם אהב): בית העלון עם כפתור אחד גדול, גלגל שיניים להגדרות, וכל מסך בכתובת משלו
   (#make, #design, #sections, #table, #interview, #houses, #archive, #settings), כך שכפתור "חזרה" בטלפון עובד.
   תיקון בעלון כבר לא נכתב כבקשה: חוזרים למילוי, רואים הכול ועורכים ישירות (js/fill.js).
   נכנסים עם הקישור האישי (home.html?f=<token>). הקישור נשמר במכשיר, כך שבפעם הבאה מספיק לפתוח את home.html. */
(function () {
  'use strict';
  var C = window.FAMILY, U = C.ui, TOKEN_KEY = 'fam-leaflet:token';
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function each(sel, f) { Array.prototype.forEach.call(document.querySelectorAll(sel), f); }

  var token = new URLSearchParams(location.search).get('f') || '';
  try { if (token) localStorage.setItem(TOKEN_KEY, token); else token = localStorage.getItem(TOKEN_KEY) || ''; } catch (e) {}
  var fam = null, house = null, extended = false, fill = null, secState = { sections: {}, contentTarget: '' }, busy = false;
  var archiveCount = 0, housesInfo = { n: 0, sent: 0 };
  var showInterviews = C.INTERVIEWS_LIVE || /[?&]preview=1/.test(location.search);

  function missing() { $('loading').hidden = true; $('missing').hidden = false; }
  if (!token) { missing(); return; }

  fetch(C.ENDPOINT + '?token=' + encodeURIComponent(token)).then(function (r) { return r.json(); }).then(function (j) {
    if (!j || !j.ok) { missing(); return; }
    fam = j.family; house = j.mode === 'household' ? j.household : null; start(j);
  }).catch(missing);

  function post(kind, data, pics, logo) {
    var fd = new FormData(); fd.append('action', 'update'); fd.append('token', token); fd.append('kind', kind); fd.append('data', JSON.stringify(data));
    fd.append('count', (pics || []).length);
    if (logo) fd.append('logo', logo, 'logo.png');
    (pics || []).forEach(function (p, i) { fd.append('photo_' + (i + 1), p.blob, 'photo_' + (i + 1) + '.jpg'); fd.append('caption_' + (i + 1), p.cap.trim()); });
    return fetch(C.ENDPOINT, { method: 'POST', body: fd }).then(function (r) { return r.json(); }).then(function (j) { if (!j || !j.ok) throw new Error('server'); return j; });
  }
  function call(action, extra) {
    var fd = new FormData(); fd.append('action', action); fd.append('token', token);
    Object.keys(extra).forEach(function (k) { fd.append(k, extra[k]); });
    return fetch(C.ENDPOINT, { method: 'POST', body: fd }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.ok) throw new Error(j && j.error || 'server'); return j;
    });
  }
  // עוטף שליחה: נועל את הכפתור, מציג הצלחה או שגיאה במשפט מלא
  function submit(btn, errId, okId, run, okText) {
    if (busy) return;
    var label = btn.textContent; busy = true; btn.disabled = true; btn.textContent = 'Sending...'; $(errId).hidden = true; $(okId).hidden = true;
    run().then(function () { $(okId).textContent = okText; $(okId).hidden = false; $(okId).scrollIntoView({ block: 'center', behavior: 'smooth' }); return true; })
      .catch(function () { $(errId).textContent = 'Sending didn\'t work. What you filled in is still here, and you can tap the button again.'; $(errId).hidden = false; })
      .then(function () { busy = false; btn.disabled = false; btn.textContent = btn.dataset.label || label; });
  }
  function fail(errId, text, focus) { $(errId).textContent = text; $(errId).hidden = false; if (focus) focus.focus(); }

  function start(j) {
    $('loading').hidden = true; $('app').hidden = false;
    extended = fam.track === 'extended';
    if (j.logo) { $('famLogo').src = j.logo; $('famLogo').alt = 'The ' + fam.lastName + ' family logo'; $('famLogo').hidden = false; }
    document.title = (house ? '' + house.name : 'The ' + fam.lastName + ' Family') + ' - The Family Newsletter';
    content(j.week, j.room, j);
    if (!house) {
      $('hdTools').hidden = false;
      each('[data-ext]', function (n) { n.hidden = !extended; });
      each('[data-iv]', function (n) { n.hidden = !showInterviews; });
      gear(); sound(); sections(); design(); change(); archive(j.archive || []);
      if (extended) { houses(fam.households || [], j.houses, j.off); sharedCard(); }
    } else {
      $('hmTiles').hidden = true; sharedHouse(); houseMail();
      // בית בעלון משותף רואה את העלון האחרון מהקישור שלו (20.12), כי המייל עם העלון מגיע רק למארגן
      if (j.latest && j.latest.url) { $('hmLatest').href = j.latest.url; $('hmLatest').textContent = U.houseLatest; $('hmLatest').hidden = false; }
    }
    homeText();
    window.addEventListener('hashchange', function () { route(false); });
    // קישור למסך שכבר פתוח (למשל "שאלה לשולחן השבת" כשהיא כבר על המסך): פותחים אותו שוב
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (a && a.getAttribute('href') !== '#main' && (a.getAttribute('href') === (location.hash || '#'))) { e.preventDefault(); route(false); }
    });
    window.addEventListener('afterprint', function () { $('printSheet').innerHTML = ''; });
    route(true);
  }

  /* ---------- המסכים: כל מסך בכתובת משלו ---------- */
  var VIEWS = ['vHome', 'p-content', 'p-houses', 'p-sections', 'p-design', 'p-archive', 'p-change', 'vSettings', 'vIvPrint'];
  var ROUTES = { '': 'vHome', make: 'p-content', content: 'p-content', edit: 'p-content', table: 'p-content', interview: 'p-content',
    shared: 'p-content', event: 'p-content', houses: 'p-houses', sections: 'p-sections', design: 'p-design', archive: 'p-archive', change: 'p-change', settings: 'vSettings',
    ivprint: 'vIvPrint' };
  // דפי ריאיון להדפסה, מההגדרות (אברהם 27.12: "שבהגדרות יהיה אופציה להדפסה של הראיונות")
  function ivPrintList() {
    var ul = $('ivpList'); if (!ul || ul.children.length) return;
    (C.interviews || []).forEach(function (sk) {
      var li = el('li', 'ivp-item'), t = el('div', 'ivp-t');
      t.appendChild(el('strong', 'ivp-name', sk.name)); t.appendChild(el('span', 'ivp-who', sk.who + ' · ' + sk.q.length + ' questions'));
      var b = el('button', 'btn btn-outline btn-sm', 'Print'); b.type = 'button'; b.setAttribute('aria-label', 'Print the interview sheet "' + sk.name + '"');
      b.addEventListener('click', function () { if (fill && fill.printInterview) fill.printInterview(sk.id); });
      li.appendChild(t); li.appendChild(b); ul.appendChild(li);
    });
  }
  function route(first) {
    var h = location.hash.replace(/^#/, ''), v = ROUTES[h];
    if (v === undefined) { if (!first) return; v = 'vHome'; }          // #main ועוגנים אחרים לא מחליפים מסך
    if (house && v !== 'p-content') v = 'vHome';
    if ((v === 'p-houses' && !extended) || ((h === 'interview' || h === 'ivprint') && !showInterviews)) v = 'vHome';
    if (v === 'vIvPrint') ivPrintList();
    closeGear();
    VIEWS.forEach(function (id) { $(id).hidden = id !== v; });
    if (!first || h) window.scrollTo(0, 0);
    if (v === 'vHome') homeText();
    if (v === 'p-content') {
      $('cOk').hidden = true;
      if (h === 'table') fill.open('weekly'); else if (h === 'shared') fill.open('shared'); else if (h === 'interview') fill.open('interview'); else if (h === 'event') fill.open('event'); else fill.start();
      return;                                                           // המילוי ממקד בעצמו את השאלה
    }
    if (v === 'p-design' && design.open) design.open();
    if (first && !h) return;
    var t = $(v).querySelector('h1, h2'); if (t) t.focus({ preventScroll: true });
  }

  /* ---------- בית העלון ---------- */
  // ריאיון למילוי עצמי (23.12 בלילה): בבית העלון רואים אם מחכים לתשובות או שהן כבר הגיעו
  function ivCard() {
    var x = fill && !house && showInterviews ? fill.ivLink() : null;
    $('hmIv').hidden = !x; if (!x) return;
    $('hmIv').classList.toggle('is-in', x.answered);
    $('hmIvText').textContent = x.answered ? U.ivl.homeAnswered(x.who) : U.ivl.homeWaiting(x.who);
    $('hmIvGo').textContent = U.ivl.homeGo;
  }
  function homeText() {
    ivCard();
    var par = fill.parasha, s = window.FamilyFill.shabbat().split('-'), date = 'Shabbat ' + Number(s[1]) + '/' + Number(s[2]);
    $('hmLeaflet').textContent = fam.title || 'The Family Newsletter';
    $('hmPar').textContent = U.greet[new Date().getDay()] + ' ' + (par ? 'Parshat ' + par + ', ' + date : date);
    var sent = fill.sent(), has = fill.has();
    if (house) {
      $('homeTitle').textContent = U.houseHello(house.name);
      $('hmLead').textContent = U.houseInvite(fam.lastName || '', par, fam.group); $('hmLead').hidden = false;
      $('goMake').textContent = sent ? U.houseEdit : U.houseCta;
      $('hmState').textContent = sent ? U.houseStateSent : '';
      $('sqGo').textContent = fill.sharedAnswered() ? U.shared.houseEdit : U.shared.houseGo;
    } else {
      $('homeTitle').textContent = U.invite(fam.lastName || '');
      $('goMake').textContent = sent ? U.ctaEdit(par) : U.cta(par);
      $('hmState').textContent = sent ? U.stateSent : has ? U.stateDraft : U.stateNew;
      var ideas = C.PARENT_IDEAS || [];
      if (ideas.length) {
        var wk = Math.floor((Date.parse(window.FamilyFill.shabbat()) || Date.now()) / 6048e5);
        $('hmIdeaText').textContent = ideas[((wk % ideas.length) + ideas.length) % ideas.length]; $('hmIdea').hidden = false;
      }
      // אירוע משפחתי של השבוע (25.12): מי שהשיק את העלון קובע אותו כאן, והשאלות של השבוע הן על האירוע
      var ev = fill.event();
      $('hmEvent').hidden = !ev.on;
      if (ev.on) { $('hmEvent').classList.toggle('is-in', !!ev.full); $('hmEventText').textContent = ev.full ? U.ev.homeHas(ev.full) : U.ev.ask + ' ' + U.ev.askText; $('hmEventGo').textContent = ev.full ? U.ev.homeGo : U.ev.askGo; }
      $('hmSecret').hidden = false;
      $('tArchive').textContent = archiveCount ? (archiveCount === 1 ? 'One issue saved here' : archiveCount + ' issues saved here') : 'Your first issue is still being made';
      if (extended) $('tHouses').textContent = !housesInfo.n ? 'You haven\'t added any households yet. Add them, and send each household a link.'
        : (housesInfo.n === 1 ? 'One household' : housesInfo.n + ' households') + ', ' + (housesInfo.sent ? (housesInfo.sent === 1 ? 'one of them sent this week' : housesInfo.sent + ' sent this week') : 'No household has sent anything yet this week');
    }
  }

  /* ---------- גלגל השיניים ---------- */
  function closeGear(focusBtn) {
    if (!$('gearMenu') || $('gearMenu').hidden) return;
    $('gearMenu').hidden = true; $('gearBtn').setAttribute('aria-expanded', 'false');
    if (focusBtn) $('gearBtn').focus();
  }
  function gear() {
    $('gearBtn').addEventListener('click', function (e) {
      e.stopPropagation();
      var open = $('gearMenu').hidden;
      $('gearMenu').hidden = !open; $('gearBtn').setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) $('gearMenu').querySelector('a').focus();
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('.gear')) closeGear(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeGear(true); });
    $('gearMenu').addEventListener('focusout', function (e) { if (e.relatedTarget && !e.relatedTarget.closest('.gear')) closeGear(); });
  }

  /* ---------- צלילים (אפשר להשתיק, והבחירה נשמרת במכשיר) ---------- */
  function sound() {
    var F = window.FamilyFun;
    function paint(on) {
      var ic = '../assets/fun/' + (on ? 'speaker' : 'speaker-muted') + '.webp';
      $('soundBtn').setAttribute('aria-pressed', on ? 'true' : 'false'); $('soundIc').src = ic;
      $('soundRow').setAttribute('aria-pressed', on ? 'true' : 'false'); $('soundRowIc').src = ic;
      $('soundRowText').textContent = on ? 'On: a short round of applause when you finish' : 'Off. Tap here to turn them back on';
    }
    function toggle() { F.setSound(!F.soundOn()); }
    $('soundBtn').addEventListener('click', toggle);
    $('soundRow').addEventListener('click', toggle);
    F.onSound(paint); paint(F.soundOn());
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
  function content(week, room, j) {
    $('contentWhere').textContent = fam.contentTargetName
      ? 'Optional: even without this, you\'ll get a full newsletter from the sections you chose. If you add something, it will go into the newsletter in place of the section "' + fam.contentTargetName + '".'
      : 'Optional: even without this, you\'ll get a full newsletter from the sections you chose. If you add something, it will go into the newsletter in a section of your own.';
    // עלון משותף (22.12): כמה מקום יש לבית הזה, אחרי מה שהבתים האחרים שלחו השבוע (השרת, weekRoom)
    if (room && room.units && (house || extended)) $('contentWhere').textContent = U.roomShared(room);
    fill = window.FamilyFill.mount({ fam: fam, house: house, token: token, week: week, room: room, shared: j && j.shared, seed: j && j.seed, iv: j && j.iv, ivOn: !!j && 'iv' in j, event: j && j.event, eventOn: !!j && 'event' in j, onEvent: function () { homeText(); if (sharedRepaint) sharedRepaint(); }, deadline: j && j.deadline, pupils: j && j.pupils, wk: j && j.wk, onShared: function () { if (sharedRepaint) sharedRepaint(); }, call: call, onLink: ivCard, post: post, submit: submit, fail: fail, resize: resize });
  }

  /* ---------- הבתים במשפחה המורחבת: קישור לכל בית, ומה נכנס לעלון (20.12) ---------- */
  function houses(list, week, offList) {
    var status = week || {}, off = (offList || []).slice();
    function link(h) { return new URL('home.html?f=' + h.token, location.href).href; }
    // ההדרכה למי שמזמין (אברהם 21.12), פתוחה כשעוד אין בתים
    var how = $('hHowList'); how.innerHTML = '';
    C.inviteHow.forEach(function (t) { how.appendChild(el('li', '', t)); });
    $('hWarn').textContent = C.inviteWarn;
    $('hHow').open = !list.length;
    function count() {
      housesInfo.n = list.length;
      housesInfo.sent = list.filter(function (h) { return status[h.id]; }).length;
    }
    /* הזמנת המשפחות בראש בית העלון (אברהם 23.12): שם -> קישור -> כפתור וואטסאפ עם ההודעה המוכנה (C.inviteText).
       אותה רשימה כמו במסך "המשפחות שכותבות בעלון", ושניהם מתעדכנים יחד. */
    var I = U.inv, fresh = '';
    function invite(h) { return C.inviteText(fam.group, link(h), fam.lastName ? 'The ' + fam.lastName + ' family' : '', C.deadlineText(fam.deadline)); }
    // 27.12 (אברהם: "אם זה לא האלון הראשון שהניסוח יהיה בהתאם לכך"): הזמנה מלאה למשפחה שהוזמנה השבוע, או כשעוד לא יצא
    // אף עלון; לכל השאר תזכורת באותן מילים (C.remindText), עם הפרשה ושאלת השבוע שהמארגנים בחרו
    var weekFrom = (Date.parse(window.FamilyFill.shabbat()) || Date.now()) - 7 * 864e5 + 17 * 36e5;   // מוצאי השבת הקודמת
    function first(h) { return !archiveCount || !!(h.at && Date.parse(h.at) >= weekFrom); }
    function message(h) {
      if (first(h)) return invite(h);
      var sh = fill && fill.shared ? fill.shared() : null;
      return C.remindText(fam.group, link(h), C.deadlineText(fam.deadline), fill ? fill.parasha : '', sh && !sh.off ? sh.q : '');
    }
    /* שליחה מהירה, משפחה אחרי משפחה (אברהם 27.12: "אפשרות מהירה וזמינה לשלוח וואטסאפ אחד אחרי השני בקלות שמזכיר לכל
       בני המשפחה למלא את התכנים"). כפתור אחד שמחכה למשפחה הבאה שעוד לא שלחה השבוע. למי כבר נשלח נשמר במכשיר, לשבוע הזה. */
    var rmSkipped = [];
    function rmKey() { return 'flRemind:' + String(token).slice(-12) + ':' + window.FamilyFill.shabbat(); }
    function rmGet() { try { return JSON.parse(localStorage.getItem(rmKey()) || '[]'); } catch (e) { return []; } }
    function rmSet(a) { try { localStorage.setItem(rmKey(), JSON.stringify(a)); } catch (e) {} }
    function drawRemind(note) {
      var box = $('hmRemind'); if (!box) return;
      box.innerHTML = '';
      var n = list.length; box.hidden = !n; if (!n) return;
      var left = list.filter(function (h) { return !status[h.id]; }), done = rmGet();
      var wait = left.filter(function (h) { return done.indexOf(h.id) < 0; });
      var queue = wait.filter(function (h) { return rmSkipped.indexOf(h.id) < 0; }).concat(wait.filter(function (h) { return rmSkipped.indexOf(h.id) >= 0; }));
      var head = el('div', 'rm-head'), ic = el('img'); ic.src = '../assets/fun/love-letter.webp'; ic.alt = ''; ic.width = 56; ic.height = 56;
      var hd = el('div'), t = el('h2', '', I.rmTitle); t.id = 'rmTitle'; hd.appendChild(t);
      hd.appendChild(el('p', 'rm-lead' + (left.length ? '' : ' rm-all'), left.length ? I.rmLead(left.length, n) : I.rmAll));
      head.appendChild(ic); head.appendChild(hd); box.appendChild(head);
      if (!left.length) return;
      if (queue.length) {
        var h = queue[0], go = el('a', 'btn btn-primary btn-lg rm-go', I.rmGo(h.name, first(h)));
        go.id = 'rmGo'; go.href = 'https://wa.me/?text=' + encodeURIComponent(message(h)); go.target = '_blank'; go.rel = 'noopener';
        function rmSent(video) {
          var d = rmGet(); if (d.indexOf(h.id) < 0) d.push(h.id); rmSet(d);
          var say = video === true && C.inviteVideo.sentTo ? C.inviteVideo.sentTo(h.name) : I.rmSentTo(h.name);
          setTimeout(function () { drawRemind(say); var g = $('rmGo') || $('rmAgain'); if (g) g.focus(); }, 400);
        }
        box.appendChild(el('p', 'fam-help rm-how', I.rmHow));
        var row = el('div', 'rm-row'); row.appendChild(go);
        // 27.12: הזמנה ראשונה יוצאת עם הסרטון של בצלאל (invite-video.js). תזכורת: בלי סרטון
        var rmSt = el('p', 'inv-status iv-video-status'); rmSt.setAttribute('role', 'status');
        if (!(first(h) && window.FamilyInviteVideo && FamilyInviteVideo.attach(go, { group: fam.group, text: function () { return message(h); }, onSent: rmSent, status: rmSt }))) go.addEventListener('click', rmSent);
        if (queue.length > 1) {
          var sk = el('button', 'btn-text rm-skip', I.rmSkip); sk.type = 'button';
          sk.addEventListener('click', function () { rmSkipped = rmSkipped.filter(function (x) { return x !== h.id; }).concat([h.id]); drawRemind(); var g = $('rmGo'); if (g) g.focus(); });
          row.appendChild(sk);
        }
        box.appendChild(row); box.appendChild(rmSt);
        if (queue[1]) box.appendChild(el('p', 'rm-next', I.rmNext(queue[1].name)));
      } else {
        box.appendChild(el('p', 'rm-done', I.rmDone));
        var again = el('button', 'btn btn-outline btn-sm', I.rmAgain); again.type = 'button'; again.id = 'rmAgain';
        again.addEventListener('click', function () { rmSet([]); rmSkipped = []; drawRemind(); var g = $('rmGo'); if (g) g.focus(); });
        box.appendChild(again);
      }
      var ul = el('ul', 'rm-chips'); ul.setAttribute('aria-label', I.rmLead(left.length, n));
      left.forEach(function (x) {
        var sent_ = done.indexOf(x.id) >= 0, next_ = queue[0] && queue[0].id === x.id;
        ul.appendChild(el('li', 'rm-chip' + (sent_ ? ' is-sent' : next_ ? ' is-next' : ''), x.name + (sent_ ? ' · ' + I.rmChipSent : first(x) ? ' · ' + I.rmChipFirst : '')));
      });
      box.appendChild(ul);
      var st = el('p', 'inv-status', note || ''); st.id = 'rmStatus'; st.setAttribute('role', 'status'); st.setAttribute('aria-live', 'polite'); box.appendChild(st);
    }
    // עד מתי שולחים תכנים (אברהם 24.12: "דדליין שמשיק העלון בוחר"): נכנס להזמנה בוואטסאפ, ולדף של כל משפחה מוזמנת
    (function () {
      if ($('dlSel')) return;
      var f = el('div', 'inv-field inv-deadline'), l = el('label', '', 'By when do the families send content for the Shabbat newsletter?'), sel = el('select'), st = el('p', 'inv-status');
      l.htmlFor = 'dlSel'; sel.id = 'dlSel'; st.setAttribute('role', 'status');
      C.DEADLINES.forEach(function (d) { var o = el('option', '', d.text); o.value = d.id; sel.appendChild(o); });
      sel.value = fam.deadline == null ? C.DEADLINE_DEFAULT : fam.deadline;
      sel.addEventListener('change', function () {
        var v = sel.value; sel.disabled = true; st.textContent = 'Saving...';
        call('deadline', { day: v }).then(function () { fam.deadline = v; st.textContent = v ? 'Saved. The deadline appears in the invitation you send, and on every family\'s page.' : 'Saved. The invitation goes out without a deadline.'; drawTop(); })
          .catch(function () { sel.value = fam.deadline == null ? C.DEADLINE_DEFAULT : fam.deadline; st.textContent = 'We couldn\'t save the deadline. Please try again in a moment.'; })
          .then(function () { sel.disabled = false; });
      });
      f.appendChild(l); f.appendChild(sel); f.appendChild(st);
      $('invStatus').parentNode.insertBefore(f, $('invStatus'));
    })();
    $('invLead').textContent = I.lead; $('invLabel').textContent = I.label; $('invName').placeholder = I.placeholder(fam.group);
    $('invAdd').textContent = I.add; $('invWarn').textContent = I.warn; $('invManage').textContent = I.manage;
    I.steps.forEach(function (t) { $('invSteps').appendChild(el('li', '', t)); });
    function drawTop() {
      var n = list.length, ul = $('invList'); ul.innerHTML = '';
      $('invTitle').textContent = n ? I.title(n) : I.title0;
      $('invLead').hidden = !!n; $('invSteps').hidden = !!n;         // אחרי ההזמנה הראשונה הכרטיס מתקצר
      $('invMore').hidden = !n; $('invMoreSum').textContent = I.listTitle(n);
      var k = list.filter(function (h) { return status[h.id]; }).length, sum = $('invSent');
      if (!sum) { sum = el('p', 'inv-sent'); sum.id = 'invSent'; $('invMore').parentNode.insertBefore(sum, $('invMore')); }
      sum.hidden = !n; sum.textContent = n ? I.sentSum(k, n) : ''; sum.classList.toggle('has', k > 0); sum.classList.toggle('all', n > 0 && k === n);
      if (n <= 3 || fresh || k) $('invMore').open = true;
      list.slice().reverse().forEach(function (h) {                  // האחרונה שהוזמנה ראשונה, מיד מתחת לשדה
        var li = el('li', 'invite-item' + (h.id === fresh ? ' is-new' : '')), acts = el('div', 'invite-acts');
        li.appendChild(el('strong', 'invite-name', h.name));
        li.appendChild(el('span', 'inv-chip' + (status[h.id] ? ' has' : ''), status[h.id] ? I.sentYes : I.sentNo));
        var waT = first(h) ? I.wa : I.waRemind, wa = el('a', 'btn btn-navy btn-sm', waT); wa.target = '_blank'; wa.rel = 'noopener';
        wa.href = 'https://wa.me/?text=' + encodeURIComponent(message(h)); wa.setAttribute('aria-label', waT + ' to ' + h.name);
        var cp = el('button', 'btn btn-outline btn-sm', I.copy); cp.type = 'button'; cp.setAttribute('aria-label', I.copy + ' to ' + h.name);
        cp.addEventListener('click', function () {
          var ok = function () { $('invStatus').textContent = I.copied(h.name); }, no = function () { $('invStatus').textContent = I.copyFail; };
          if (navigator.clipboard) navigator.clipboard.writeText(message(h)).then(ok, no); else no();
        });
        acts.appendChild(wa); acts.appendChild(cp); li.appendChild(acts); ul.appendChild(li);
        if (first(h) && window.FamilyInviteVideo) FamilyInviteVideo.attach(wa, { group: fam.group, text: function () { return message(h); }, status: $('invStatus') });
      });
      drawRemind();
    }
    $('invAdd').addEventListener('click', function () {
      var name = $('invName').value.trim(), err = $('invErr'), b = $('invAdd'); err.hidden = true;
      function bad(t) { err.textContent = t; err.hidden = false; $('invName').focus(); }
      if (!name) { bad(I.errName); return; }
      if (list.some(function (h) { return h.name === name; })) { bad(I.errSame); return; }
      b.disabled = true; b.textContent = I.adding; $('invStatus').textContent = '';
      call('household_add', { name: name }).then(function (j) {
        list = j.households || []; fam.households = list;
        var mine = list.filter(function (h) { return h.name === name; })[0]; fresh = mine ? mine.id : '';
        $('invName').value = ''; draw(); homeText(); $('invStatus').textContent = I.ready(name);
        var a = $('invList').querySelector('.invite-item a'); if (a) a.focus();
      }).catch(function (e) { bad(String(e.message) === 'max' ? I.errMax : I.errFail); })
        .then(function () { b.disabled = false; b.textContent = I.add; });
    });
    $('invName').addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); $('invAdd').click(); } });
    function draw() {
      var ul = $('houses'); ul.innerHTML = ''; $('housesEmpty').hidden = !!list.length; count(); drawTop();
      list.forEach(function (h) {
        var li = el('li', 'hs-row'), head = el('div', 'hs-head'), st = status[h.id];
        head.appendChild(el('strong', '', h.name));
        head.appendChild(el('span', 'hs-state' + (st ? ' has' : ''), st ? 'Sent this week:' + (st.words ? ' ' + st.words + ' words' : '') + (st.photos ? (st.words ? ' and ' : ' ') + (st.photos === 1 ? 'one photo' : st.photos + ' photos') : '') : 'Not sent yet this week'));
        li.appendChild(head);
        // האם הבית מקבל את העלון במייל (20.12). המייל עצמו לא מגיע למארגן
        if (h.mail) li.appendChild(el('p', 'hs-mail', 'Gets the newsletter by email'));
        if (st) {
          // מה הבית שלח, כדי לבחור אם זה נכנס לעלון (האפיון של 20.12, סעיף 5)
          var box = el('div', 'hs-content');
          if (st.label && st.label !== h.name) box.appendChild(el('p', 'hs-label', 'This is how it will be written in the newsletter: ' + st.label));
          if (st.text) box.appendChild(el('p', 'hs-text', st.text));
          if (st.pics && st.pics.length) {
            var th = el('div', 'hs-thumbs');
            st.pics.forEach(function (u, i) { var im = el('img'); im.src = u; im.alt = 'Photo ' + (i + 1) + ' that ' + h.name + ' sent'; im.loading = 'lazy'; th.appendChild(im); });
            box.appendChild(th);
          }
          var pick = el('label', 'hs-pick'), cb = el('input'); cb.type = 'checkbox'; cb.checked = off.indexOf(h.id) < 0;
          pick.appendChild(cb); pick.appendChild(el('span', '', 'Put it in this week\'s newsletter'));
          cb.addEventListener('change', function () {
            var want = cb.checked; cb.disabled = true;
            call('household_pick', { id: h.id, on: want ? '1' : '0' }).then(function (j) {
              off = j.off || []; li.classList.toggle('is-off', !want);
              $('housesStatus').textContent = want ? 'What ' + h.name + ' sent will go into this week\'s newsletter.' : 'What ' + h.name + ' sent won\'t go into this week\'s newsletter. You can bring it back any time.';
            }).catch(function () { cb.checked = !want; $('housesStatus').textContent = 'We couldn\'t save your choice. Please try again in a moment.'; })
              .then(function () { cb.disabled = false; });
          });
          box.appendChild(pick); li.appendChild(box);
          if (!cb.checked) li.classList.add('is-off');
        }
        var id = 'hl_' + h.id, lab = el('label', 'visually-hidden', 'The link for ' + h.name); lab.htmlFor = id;
        var inp = el('input', 'hs-link'); inp.id = id; inp.readOnly = true; inp.value = link(h); inp.dir = 'ltr';
        inp.addEventListener('focus', function () { inp.select(); });
        li.appendChild(lab); li.appendChild(inp);
        var acts = el('div', 'home-actions'), copy = el('button', 'btn btn-outline btn-sm', 'Copy the link'); copy.type = 'button';
        copy.addEventListener('click', function () {
          var done = function () { $('housesStatus').textContent = 'The link for ' + h.name + ' was copied. You can paste it into a message.'; };
          if (navigator.clipboard) navigator.clipboard.writeText(inp.value).then(done, function () { inp.select(); document.execCommand('copy'); done(); }); else { inp.select(); document.execCommand('copy'); done(); }
        });
        var share = el('a', 'btn btn-navy btn-sm', 'Send the link on WhatsApp'); share.target = '_blank'; share.rel = 'noopener';
        share.href = 'https://wa.me/?text=' + encodeURIComponent(message(h));
        var del = el('button', 'btn-text hs-del', 'Remove the household'); del.type = 'button';
        del.addEventListener('click', function () {
          if (!confirm('Remove "' + h.name + '"? Their link will stop working.')) return;
          change('household_remove', { id: h.id }).then(function () { $('housesStatus').textContent = 'The household "' + h.name + '" was removed.'; $('houseName').focus(); });
        });
        acts.appendChild(copy); acts.appendChild(share); acts.appendChild(del); li.appendChild(acts);
        ul.appendChild(li);
        if (first(h) && window.FamilyInviteVideo) FamilyInviteVideo.attach(share, { group: fam.group, text: function () { return message(h); }, status: $('housesStatus') });
      });
    }
    function change(action, extra) { return call(action, extra).then(function (j) { list = j.households || []; fam.households = list; draw(); return j; }); }
    $('houseAdd').addEventListener('click', function () {
      var name = $('houseName').value.trim(), err = $('houseErr'); err.hidden = true;
      if (!name) { err.textContent = 'Please write the name of the household.'; err.hidden = false; $('houseName').focus(); return; }
      if (list.some(function (h) { return h.name === name; })) { err.textContent = 'There is already a household with this name. You can write a different name.'; err.hidden = false; $('houseName').focus(); return; }
      var b = $('houseAdd'); b.disabled = true;
      change('household_add', { name: name }).then(function () {
        $('houseName').value = ''; $('housesStatus').textContent = 'We added "' + name + '". Here is their link, and you can send it now.';
        var rows = $('houses').querySelectorAll('.hs-link'); if (rows.length) rows[rows.length - 1].focus();
      }).catch(function (e) { err.textContent = String(e.message) === 'max' ? 'You can add up to 30 households.' : 'Adding didn\'t work. Please try again in a moment.'; err.hidden = false; })
        .then(function () { b.disabled = false; });
    });
    draw();
  }

  /* ---------- השאלה המשותפת של השבוע (אברהם 23.12) ---------- */
  // המארגנים: רשימה נפתחת של השאלות (מ-config.js, דרך FamilyFill.sharedList), שאלה משלהם, או שבוע בלי שאלה.
  // בלי בחירה: השאלה האקראית של השבוע. הבחירה נשמרת בשרת (shared_question), וכל משפחה רואה אותה בקישור שלה.
  var sharedRepaint = null;
  function sharedCard() {
    var X = U.shared, org = $('sqOrg'), mode = '', busy = false;
    $('hmShared').hidden = false; org.hidden = false;
    $('sqTitle').textContent = X.name; $('sqLead').textContent = X.lead; $('sqFree').textContent = X.free; $('sqAuto').textContent = X.auto;
    $('sqOwnLabel').textContent = X.ownLabel; $('sqOwnHelp').textContent = X.ownHelp; $('sqSave').textContent = X.ownSave;
    $('sqSel').closest('.field').hidden = true;                       // הרשימה הנפתחת הארוכה הוחלפה בבחירה לפי נושא (25.12)
    function b(text) { var x = el('button', 'btn btn-outline btn-sm', text); x.type = 'button'; return x; }
    var bar = el('div', 'jr-tools-bar sq-bar'), bPick = b(X.pickOpen), bOwn = b(X.own), bOff = b(X.off), holder = el('div', 'sq-picker'), evNote = el('p', 'fam-help sq-ev');
    bar.appendChild(bPick); bar.appendChild(bOwn); bar.appendChild(bOff);
    org.insertBefore(evNote, $('sqOwnBox')); org.insertBefore(bar, $('sqOwnBox')); org.insertBefore(holder, $('sqOwnBox'));
    function paint() {
      var sh = fill.shared(), ev = fill.event();
      $('sqNow').textContent = sh.off ? X.offNote : sh.q; $('sqAuto').hidden = !sh.auto || !!ev.full;
      evNote.hidden = !ev.full; evNote.textContent = ev.full ? U.ev.toolHas(ev.full) : ''; bar.hidden = !!ev.full; if (ev.full) mode = '';
      bOff.textContent = sh.off ? X.offBack : X.off;
      bPick.setAttribute('aria-expanded', mode === 'pick' ? 'true' : 'false'); bOwn.setAttribute('aria-expanded', mode === 'own' ? 'true' : 'false');
      holder.innerHTML = '';
      if (mode === 'pick') holder.appendChild(window.FamilyFill.questionPicker(sh.off ? '' : sh.q, function (q) { mode = ''; save('list', q); }));
      $('sqOwnBox').hidden = mode !== 'own'; if (mode === 'own' && sh.own && !$('sqOwn').value) $('sqOwn').value = sh.q;
      [bPick, bOwn, bOff, $('sqSave')].forEach(function (x) { x.disabled = busy; });
    }
    function save(m, q) {
      busy = true; $('sqErr').hidden = true; $('sqStatus').textContent = X.saving; paint();
      call('shared_question', { mode: m, q: q }).then(function (j) {
        busy = false; fill.setShared(j.shared || null); paint(); $('sqStatus').textContent = m === 'off' ? X.savedOff : X.saved;
      }).catch(function () { busy = false; paint(); $('sqStatus').textContent = ''; $('sqErr').textContent = X.err; $('sqErr').hidden = false; });
    }
    function clear() { $('sqErr').hidden = true; $('sqStatus').textContent = ''; }
    bPick.addEventListener('click', function () { clear(); mode = mode === 'pick' ? '' : 'pick'; paint(); var f = holder.querySelector('.qp-cat[aria-pressed="true"]'); if (f) f.focus({ preventScroll: true }); });
    bOwn.addEventListener('click', function () { clear(); mode = mode === 'own' ? '' : 'own'; paint(); if (mode === 'own') $('sqOwn').focus(); });
    bOff.addEventListener('click', function () { clear(); mode = ''; if (fill.shared().off) save('auto', ''); else save('off', ''); });
    $('sqSave').addEventListener('click', function () {
      var t = $('sqOwn').value.replace(/\s+/g, ' ').trim();
      if (t.length < 3) { $('sqErr').textContent = X.ownErr; $('sqErr').hidden = false; $('sqOwn').focus(); return; }
      mode = ''; save('own', t);
    });
    sharedRepaint = paint;
    paint();
  }
  // משפחה מוזמנת: רואה את השאלה כבר בדף הראשון שלה, עם ההדגשה שלא חובה לענות
  function sharedHouse() {
    var X = U.shared, sh = fill.shared();
    if (!sh || sh.off || !sh.q) return;
    $('hmShared').hidden = false; $('sqHouse').hidden = false;
    $('sqTitle').textContent = X.tag; $('sqNow').textContent = sh.q; $('sqLead').textContent = X.help; $('sqFree').textContent = X.optional;
  }

  /* ---------- משפחה מוזמנת משאירה מייל, אם היא רוצה (אברהם 23.12: "וזה לא חובה") ---------- */
  function houseMail() {
    var RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    $('hmMail').hidden = false; $('hmMailTitle').textContent = U.houseMailTitle; $('hmEmailHelp').textContent = U.houseMailHelp;
    $('hmConsentText').textContent = C.HOUSE_CONSENT; $('hmMailSave').textContent = U.houseMailSave;
    $('hmEmail').value = house.email || ''; $('hmConsent').checked = !!house.consent;
    function clear() { $('hmEmailErr').hidden = true; $('hmConsentErr').hidden = true; $('hmMailStatus').textContent = ''; $('hmEmail').removeAttribute('aria-invalid'); }
    $('hmEmail').addEventListener('input', clear); $('hmConsent').addEventListener('change', clear);
    $('hmMailSave').addEventListener('click', function () {
      var em = $('hmEmail').value.trim(), b = $('hmMailSave'); clear();
      if (!em || !RE.test(em)) { $('hmEmailErr').textContent = em ? U.houseMailErr : U.houseMailEmpty; $('hmEmailErr').hidden = false; $('hmEmail').setAttribute('aria-invalid', 'true'); $('hmEmail').focus(); return; }
      if (!$('hmConsent').checked) { $('hmConsentErr').textContent = U.houseConsentErr; $('hmConsentErr').hidden = false; $('hmConsent').focus(); return; }
      b.disabled = true;
      call('household_mail', { email: em, consent: '1', consentText: C.HOUSE_CONSENT }).then(function () {
        house.email = em; house.consent = true; $('hEmail').value = em; $('hConsent').checked = true;
        $('hmMailStatus').textContent = U.houseMailSaved(em);
      }).catch(function () { $('hmEmailErr').textContent = U.houseMailFail; $('hmEmailErr').hidden = false; })
        .then(function () { b.disabled = false; });
    });
  }

  /* ---------- החלפת מדורים: נשמר, והעלון נבנה מחדש לבד (20.12) ---------- */
  function sections() {
    secState.sections = JSON.parse(JSON.stringify(fam.sections || {})); secState.contentTarget = fam.contentTarget || ''; secState.extraSheets = fam.extraSheets || 0;
    secState.layout = fam.layout || '';      // בתי ספר (31.12): עומד או שוכב, מהרשומה. במשפחות לא בשימוש
    window.FamilySections.mount($('sectionsRoot'), secState, function () { $('sOk').hidden = true; });
    $('sSend').addEventListener('click', function () {
      if (!window.FamilySections.count(secState)) { fail('sErr', 'To save, choose at least one section for the newsletter.'); return; }
      var data = { sections: secState.sections, sectionsList: window.FamilySections.describe(secState), contentTarget: secState.contentTarget,
        extraSheets: window.FamilySections.sheets(secState), extraSheetPrice: window.FamilySections.sheetPrice(secState), pages: 2 + window.FamilySections.sheets(secState) * 2,
        contentTargetName: secState.contentTarget ? window.FamilySections.name(secState.contentTarget) : '' };
      submit($('sSend'), 'sErr', 'sOk', function () {
        return post('sections', data).then(function () { fam.sections = data.sections; fam.extraSheets = data.extraSheets; fam.contentTarget = data.contentTarget; fam.contentTargetName = data.contentTargetName; });
      }, 'We saved the sections you chose. We\'re making your newsletter again now with these sections, and it will reach you by email.');
    });
  }

  /* ---------- בקשת שינוי במילים שלהם (אברהם 22.12): הבינה המלאכותית מתקנת, ואברהם מאשר לפני שהעלון יוצא ---------- */
  function change() {
    // 31.12, בתי ספר: בקשה מיוחדת חלה על העלון של השבוע או על כל העלונים (C.REQUEST_SCOPES). במשפחות אין בחירה
    var scopes = C.REQUEST_SCOPES || null;
    if (scopes) {
      $('chScope').hidden = false; $('chScopeTitle').textContent = scopes.title;
      scopes.options.forEach(function (o, i) {
        var l = el('label', 'fam-check'), r = document.createElement('input'); r.type = 'radio'; r.name = 'chScope'; r.value = o.id; r.checked = !i;
        var t = el('span'); t.appendChild(el('strong', null, o.name)); t.appendChild(document.createTextNode(' ' + o.text));
        l.appendChild(r); l.appendChild(document.createTextNode(' ')); l.appendChild(t); $('chScopeList').appendChild(l);
      });
    }
    function scope() { var r = document.querySelector('input[name="chScope"]:checked'); return r ? r.value : ''; }
    $('chText').addEventListener('input', function () { $('chOk').hidden = true; $('chErr').hidden = true; });
    $('chSend').addEventListener('click', function () {
      var t = $('chText').value.trim();
      if (t.length < 4) { fail('chErr', 'Write here what to change in the newsletter, and then tap the button again.', $('chText')); return; }
      submit($('chSend'), 'chErr', 'chOk', function () {
        return post('fix', scopes ? { request: t, scope: scope() } : { request: t }).then(function () { $('chText').value = ''; });
      }, scopes ? scopes.ok : 'We got your request. We\'re fixing the newsletter, checking that everything is right, and we\'ll email it to you.');
    });
  }

  /* ---------- שינוי העיצוב: עיצוב, רקע ועיצוב שם העלון (אברהם 15.12) ---------- */
  function design() {
    var T = window.FamilyTitle, ds = { design: fam.design || '', bg: fam.background || '', titleStyle: fam.titleStyle || '', titleSpec: fam.titleSpec || null, round: 0,
      cta: famCta(), photoStyle: fam.photoStyle || '1' };
    var titles = [], current = null, drawn = false;
    function txt() { return { subtitle: $('dSub').value.trim(), salutation: $('dSal').value.trim() || 'Dear family', dedication: $('dDed').value.trim() }; }
    $('dSub').value = fam.subtitle || ''; $('dSal').value = fam.salutation || 'Dear family'; $('dDed').value = fam.dedication || '';
    ['dSub', 'dSal', 'dDed'].forEach(function (id) { $(id).addEventListener('input', function () { $('dOk').hidden = true; $('dErr').hidden = true; }); });
    function dOf(id) { return C.designs.filter(function (d) { return d.id === id; })[0] || null; }
    function bOf(id) { return C.backgrounds.filter(function (b) { return b.id === id; })[0] || null; }
    function card(o) {
      var lab = el('label', 'opt-card' + (o.selected ? ' is-selected' : '')), inp = el('input'); inp.type = 'radio'; inp.name = o.group; inp.value = o.id; inp.checked = !!o.selected;
      inp.addEventListener('change', function () { $('dOk').hidden = true; $('dErr').hidden = true; o.onPick(); });
      lab.appendChild(inp);
      var media = el('span', 'opt-media ' + (o.mediaClass || '')); media.appendChild(o.media); lab.appendChild(media);
      var body = el('span', 'opt-body'); body.appendChild(el('span', 'opt-name', o.name));
      if (o.hint) body.appendChild(el('span', 'opt-hint', o.hint));
      body.appendChild(el('span', 'opt-state', o.selected ? 'This is your choice' : 'Tap to choose'));
      lab.appendChild(body);
      if (o.extra) lab.appendChild(o.extra);
      return lab;
    }
    function refocus(grid) { var c = grid.querySelector('input:checked'); if (c) c.focus({ preventScroll: true }); }
    function drawDesigns() {
      var g = $('dDesignGrid'); g.innerHTML = '';
      C.designs.forEach(function (d) {
        var im = el('img'); im.src = d.img; im.alt = 'Sample design: ' + d.name; im.loading = 'lazy'; im.width = 1286; im.height = 910;
        var big = el('a', 'btn-text opt-zoom', 'See the sample full size'); big.href = d.img; big.target = '_blank'; big.rel = 'noopener';
        g.appendChild(card({ group: 'dDesign', id: d.id, name: '' + d.name, selected: ds.design === d.id, media: im, mediaClass: 'opt-media-design', hint: d.hint + '.', extra: big,
          onPick: function () { ds.design = d.id; drawAll(); refocus(g); } }));
      });
    }
    function psOf(id) { return C.photoStyles.filter(function (s) { return s.id === id; })[0] || null; }
    function drawPhotoStyles() {
      var g = $('dPhotoGrid'); g.innerHTML = '';
      C.photoStyles.forEach(function (s) {
        var im = el('img'); im.src = s.img; im.alt = 'Two photos styled as: ' + s.name; im.loading = 'lazy'; im.width = 800; im.height = 304;
        g.appendChild(card({ group: 'dPhoto', id: s.id, name: s.name, selected: ds.photoStyle === s.id, media: im, mediaClass: 'opt-media-pstyle', hint: s.hint + '.',
          onPick: function () { ds.photoStyle = s.id; drawPhotoStyles(); refocus(g); } }));
      });
    }
    function drawBgs() {
      var d = dOf(ds.design), fixed = !!(d && d.fixedBg), g = $('dBgGrid'); g.innerHTML = '';
      $('dBgBox').hidden = fixed; $('dBgFixed').hidden = !fixed;
      if (fixed) return;
      C.backgrounds.forEach(function (b) {
        var im = el('img'); im.src = b.img; im.alt = '' + b.name; im.loading = 'lazy';
        g.appendChild(card({ group: 'dBg', id: b.id, name: '' + b.name, selected: ds.bg === b.id, media: im, mediaClass: 'opt-media-bg',
          onPick: function () { ds.bg = b.id; drawBgs(); refocus(g); } }));
      });
    }
    function paintTitles() {
      var g = $('dTitleGrid'); g.innerHTML = '';
      var list = (current ? [current] : []).concat(titles.filter(function (t) { return !current || t.id !== current.id; }));
      list.forEach(function (t) {
        t.canvas.setAttribute('role', 'img'); t.canvas.setAttribute('aria-label', 'Newsletter name in the style: ' + t.name);
        g.appendChild(card({ group: 'dTitle', id: t.id, name: t.name, hint: t === current ? 'This is your newsletter name\'s style today.' : '', selected: ds.titleStyle === t.id, media: t.canvas, mediaClass: 'opt-media-title',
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
    var L = window.FamilyLogo, lg = { text: fam.logoText || C.logoDefault(fam.lastName || ''), set: 'chosen', round: 0, picked: null, own: null, list: [], sig: '', want: '' };
    function lwords() { return L.words(lg.text); }
    function paintLogos() {
      var g = $('dLogoGrid'), words = lwords(); g.innerHTML = '';
      lg.list.concat(lg.own ? [lg.own] : []).forEach(function (l) {
        l.canvas.setAttribute('role', 'img'); l.canvas.setAttribute('aria-label', l.id === 'own' ? 'The logo you uploaded' : 'Logo, style: ' + l.name + ', with the words: ' + words.join(' '));
        g.appendChild(card({ group: 'dLogo', id: l.id, name: l.name, selected: !!lg.picked && lg.picked.id === l.id, media: l.canvas, mediaClass: 'opt-media-logo',
          onPick: function () { lg.picked = l; paintLogos(); refocus(g); } }));
      });
      $('dLogoKeepBox').hidden = !lg.picked;
    }
    function drawLogos() {
      var words = lwords(), n = words.length, ok = n >= 1 && n <= C.MAX_LOGO_WORDS, g = $('dLogoGrid'), t = $('dLogoTabs');
      $('dLogoTextErr').textContent = n ? 'You wrote ' + n + ' words. A logo can have up to ' + C.MAX_LOGO_WORDS + ' words, so it stays clear and easy to read.' : 'Please write the words that will appear in the logo.';
      $('dLogoTextErr').hidden = ok; $('dLogoText').setAttribute('aria-invalid', ok ? 'false' : 'true');
      t.innerHTML = ''; t.hidden = L.galleries.length < 2;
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
      g.innerHTML = ''; g.appendChild(el('p', 'fam-help', 'Making your logos...'));
      (lg.set === 'classic' ? L.options(words, lg.round) : L.gallery(words, lg.set)).then(function (list) { if (lg.want !== sig) return; lg.list = list; lg.sig = sig; paintLogos(); })
        .catch(function () { if (lg.want !== sig) return; g.innerHTML = ''; g.appendChild(el('p', 'fam-help', 'The logos didn\'t load. Check your internet connection and tap the name of the series again.')); });
    }
    $('dLogoText').value = lg.text;
    $('dLogoText').addEventListener('input', function () {
      lg.text = this.value; if (lg.picked && lg.picked.id !== 'own') lg.picked = null;   // לוגו שנבחר במילים אחרות כבר לא תקף
      clearTimeout(lg.timer); lg.timer = setTimeout(drawLogos, 500);
    });
    $('dLogoMore').addEventListener('click', function () { lg.round += 1; if (lg.picked && lg.picked.id !== 'own') lg.picked = null; drawLogos(); $('dLogoStatus').textContent = 'Here are three more logos.'; });
    $('dLogoKeep').addEventListener('click', function () { lg.picked = null; paintLogos(); $('dLogoStatus').textContent = 'Your logo stays as it is.'; });
    $('dLogoFile').addEventListener('change', function () {
      var f = this.files && this.files[0], err = $('dLogoFileErr'); err.hidden = true; if (!f) return;
      if (!/^image\/(png|jpeg|webp)$/.test(f.type) || f.size > 8000000) { err.textContent = 'You can upload a PNG, JPG or WEBP image, up to 8 MB.'; err.hidden = false; this.value = ''; return; }
      L.fromImage(f).then(function (cnv) {
        lg.own = { id: 'own', name: 'The logo you uploaded', spec: null, canvas: cnv }; lg.picked = lg.own; paintLogos();
        $('dLogoStatus').textContent = 'Your logo is uploaded, and it is the one chosen.';
      }).catch(function () { err.textContent = 'We couldn\'t open this image. Please try another file.'; err.hidden = false; });
      this.value = '';
    });
    /* הפתקית (אברהם 20.12: ההרשמה הקצרה כבר לא שואלת עליה, ולכן משנים אותה כאן). "לסירוגין" רק במסלול של כמה שבועות */
    function ctaOf(id) { return C.cta.filter(function (c) { return c.id === id; })[0] || null; }
    // משפחה שלא בחרה (מ-21.12 לא שואלים בהרשמה), או שבחרה פעם "לסירוגין": הפתקית מתחלפת בכל שבוע
    function famCta() { return fam.cta && fam.cta !== 'alt' && ctaOf(fam.cta) ? fam.cta : C.CTA_DEFAULT; }
    function multi() { return C.MULTI_WEEK_PLANS.indexOf(fam.plan) >= 0; }
    function drawCta() {
      var g = $('dCtaGrid'); g.innerHTML = '';
      C.cta.forEach(function (c) {
        if (c.multiWeekOnly && !multi()) return;
        var lab = el('label', 'plan-card' + (ds.cta === c.id ? ' is-selected' : '')), inp = el('input');
        inp.type = 'radio'; inp.name = 'dCta'; inp.value = c.id; inp.checked = ds.cta === c.id;
        inp.addEventListener('change', function () { $('dOk').hidden = true; $('dErr').hidden = true; ds.cta = c.id; drawCta(); refocus(g); });
        lab.appendChild(inp); lab.appendChild(el('span', 'plan-name', c.name)); lab.appendChild(el('span', 'plan-text', c.text));
        g.appendChild(lab);
      });
    }
    function drawAll() { drawDesigns(); drawBgs(); drawPhotoStyles(); drawTitles(); drawCta(); if (!drawAll.logos) { drawAll.logos = true; drawLogos(); } }
    $('dTitleMore').addEventListener('click', function () { ds.round += 1; drawTitles(); $('dTitleStatus').textContent = 'Here are three more titles.'; });
    design.open = function () { if (!drawn) { drawn = true; drawAll(); } };
    $('dSend').addEventListener('click', function () {
      var d = dOf(ds.design), b = bOf(ds.bg);
      if (!d) { fail('dErr', 'To save, choose one of the designs.'); return; }
      if (!d.fixedBg && !b) { fail('dErr', 'The design you chose needs a background color too.'); $('dBgBox').scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
      if (!d.plainTitle && !ds.titleSpec) { fail('dErr', 'The design you chose needs a style for the newsletter name too.'); $('dTitleBox').scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
      var data = { design: d.id, designName: d.name, background: d.fixedBg ? '' : b.id, backgroundName: d.fixedBg ? '' : b.name,
        titleStyle: d.plainTitle ? '' : ds.titleStyle, titleSpec: d.plainTitle ? null : ds.titleSpec, titleStyleName: d.plainTitle ? '' : T.name(ds.titleSpec),
        photoStyle: ds.photoStyle, photoStyleName: (psOf(ds.photoStyle) || {}).name || '',
        cta: ds.cta, ctaName: ctaOf(ds.cta) ? ctaOf(ds.cta).name : '' };
      var tx = txt(); Object.keys(tx).forEach(function (k) { data[k] = tx[k]; });
      var same = data.design === (fam.design || '') && data.background === (fam.background || '') && JSON.stringify(data.titleSpec || null) === JSON.stringify(fam.titleSpec || null)
        && data.photoStyle === (fam.photoStyle || '1') && data.cta === famCta() && tx.subtitle === (fam.subtitle || '') && tx.salutation === (fam.salutation || 'Dear family') && tx.dedication === (fam.dedication || '');
      var newLogo = lg.picked;
      if (newLogo) { data.logoStyle = newLogo.id; data.logoName = newLogo.id === 'own' ? 'A logo the family uploaded' : L.name(newLogo.spec); if (newLogo.id !== 'own') data.logoText = lwords().join(' '); }
      if (same && !newLogo) { fail('dErr', 'That\'s what your newsletter already has. To change it, choose a different design, background, photo style, title, logo or cut-out card, or change the subtitle, the greeting or the dedication, and then tap Save.'); return; }
      submit($('dSend'), 'dErr', 'dOk', function () {
        return (newLogo ? L.toBlob(newLogo.canvas) : Promise.resolve(null)).then(function (blob) {
          if (newLogo && !blob) throw new Error('logo');
          return post('design', data, null, blob);
        }).then(function () {
          Object.keys(data).forEach(function (k) { fam[k] = data[k]; }); current = null; drawTitles();
          if (newLogo) { $('famLogo').src = newLogo.canvas.toDataURL('image/png'); $('famLogo').alt = 'The ' + fam.lastName + ' family logo'; $('famLogo').hidden = false; lg.picked = null; paintLogos(); }
        });
      }, 'We saved the changes. We\'ll make your newsletter again and send it to you.');
    });
  }

  /* ---------- הגיליונות הקודמים ---------- */
  function archive(list) {
    archiveCount = list.length;
    $('archiveEmpty').hidden = !!list.length;
    list.forEach(function (a) {
      var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(a.name), li = el('li'), t = el('div'); t.appendChild(el('strong', '', m ? 'The newsletter of ' + Number(m[2]) + '/' + Number(m[3]) + '/' + m[1] : a.name));
      if (a.size) t.appendChild(el('span', 'fam-help', ' (' + (a.size / 1048576).toFixed(1) + ' MB)'));
      var b = el('a', 'btn btn-navy btn-sm', 'Open and save to your device'); b.href = a.url; b.target = '_blank'; b.rel = 'noopener';
      li.appendChild(t); li.appendChild(b); $('archive').appendChild(li);
    });
  }
})();
