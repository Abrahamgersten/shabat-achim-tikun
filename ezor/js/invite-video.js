/* School build of the family site's js/invite-video.js (school_build/build.py). Do not edit: change the family file or school_build/strings, and rebuild. */
/* עלון משפחתי - ההזמנה בוואטסאפ יוצאת עם הסרטון של בצלאל.
   אברהם 27.12: "לצרף את הסרטונים שבצלאל הכין לשליחה למשפחה או חברים להודעות ווצאפ למשפחה או חברים".
   - סרטון למשפחה או לחברים, לפי סוג העלון (C.inviteVideo ב-config.js). רק בהזמנה הראשונה לבית, לא בתזכורת.
   - בטלפון שיודע לשתף קובץ: הלחיצה הראשונה מורידה את הסרטון (פעם אחת לכל הדף), השנייה פותחת את חלון השיתוף
     עם הסרטון וההודעה, ובוחרים שם וואטסאפ ואת איש הקשר. ההודעה מועתקת גם ללוח, למקרה שהיא לא הופיעה ליד הסרטון.
     שתי לחיצות, כי טלפון לא פותח חלון שיתוף אחרי הורדה ארוכה בלי לחיצה חדשה.
   - בכל מכשיר אחר: וואטסאפ עם ההודעה כמו קודם, ולידו קישור להורדת הסרטון, כדי לצרף אותו ביד.
   שום דבר לא יורד לפני לחיצה. */
(function () {
  var C = window.FAMILY || {}, V = C.inviteVideo || {};
  var blobs = {}, loading = {};

  function urlFor(group) { return group === 'friends' ? V.friends : V.family; }
  function canShareFiles() {
    try {
      if (!navigator.share || !navigator.canShare || !window.File) return false;
      return navigator.canShare({ files: [new File([new Blob(['x'], { type: 'video/mp4' })], 'x.mp4', { type: 'video/mp4' })] });
    } catch (e) { return false; }
  }
  var SHARE = canShareFiles();

  function load(url, progress) {
    if (blobs[url]) return Promise.resolve(blobs[url]);
    if (loading[url]) { loading[url].cbs.push(progress); return loading[url].p; }
    var cbs = [progress];
    var p = fetch(url).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      var total = Number(r.headers.get('content-length')) || 0;
      if (!r.body || !r.body.getReader || !total) return r.blob();
      var reader = r.body.getReader(), got = 0, parts = [];
      return (function pump() {
        return reader.read().then(function (x) {
          if (x.done) return new Blob(parts, { type: 'video/mp4' });
          parts.push(x.value); got += x.value.length;
          var pc = Math.min(99, Math.round(got * 100 / total));
          cbs.forEach(function (f) { if (f) f(pc); });
          return pump();
        });
      })();
    }).then(function (b) { blobs[url] = b; delete loading[url]; return b; }, function (e) { delete loading[url]; throw e; });
    loading[url] = { p: p, cbs: cbs };
    return p;
  }

  function copy(text) { try { if (navigator.clipboard) navigator.clipboard.writeText(text).catch(function () {}); } catch (e) {} }

  /* a = הכפתור הקיים (קישור wa.me עם ההודעה). o = { group, text: function () -> ההודעה, onSent, status: אלמנט לשורת מצב }
     מחזיר true כשהכפתור עובר לשתף את הסרטון: אז הלחיצה שלו כבר לא פותחת את wa.me, ומי שקרא לא מוסיף לו מאזין משלו (onSent במקום) */
  function attach(a, o) {
    if (!V.on || !a) return false;
    var url = urlFor(o.group); if (!url) return false;
    var label = a.textContent, status = o.status, failed = false;
    var name = (V.fileNames || {})[o.group === 'friends' ? 'friends' : 'family'] || 'הזמנה לעלון.mp4';
    function say(t) { if (status) status.textContent = t; }
    if (!SHARE) {
      // מחשב, או טלפון שלא משתף קבצים: וואטסאפ כרגיל, וקישור להורדת הסרטון
      var dl = document.createElement('a'); dl.className = 'btn-text iv-video-dl'; dl.href = url;
      dl.setAttribute('download', name); dl.textContent = V.download;
      a.parentNode.insertBefore(dl, a.nextSibling);
      return false;
    }
    a.classList.add('has-video');
    var tag = document.createElement('span'); tag.className = 'iv-video-tag'; tag.textContent = V.tag; a.appendChild(tag);
    a.addEventListener('click', function (ev) {
      if (failed) { if (o.onSent) setTimeout(o.onSent, 400); return; }       // הסרטון לא ירד: wa.me עם ההודעה, כמו קודם
      ev.preventDefault();
      if (a.getAttribute('aria-disabled') === 'true') return;
      var b = blobs[url];
      if (!b) {
        a.setAttribute('aria-disabled', 'true'); a.textContent = V.loading(0); say(V.loading(0));
        load(url, function (pc) { a.textContent = V.loading(pc); }).then(function () {
          a.removeAttribute('aria-disabled'); a.textContent = V.ready; say(V.readyNote); a.focus();
        }, function () {
          // הסרטון לא ירד: הכפתור חוזר להיות וואטסאפ עם ההודעה בלבד
          failed = true; a.removeAttribute('aria-disabled'); a.textContent = label; a.classList.remove('has-video'); say(V.failNote);
        });
        return;
      }
      var text = o.text(), file = new File([b], name, { type: 'video/mp4' });
      copy(text);
      navigator.share({ files: [file], text: text }).then(function () {
        say(V.sentNote); if (o.onSent) o.onSent(true);
      }, function (e) {
        if (e && e.name === 'AbortError') { say(''); return; }
        // השיתוף נכשל: פותחים וואטסאפ עם ההודעה בלבד
        say(V.failNote); window.open(a.href, '_blank', 'noopener'); if (o.onSent) o.onSent();
      });
    });
    return true;
  }

  window.FamilyInviteVideo = { attach: attach, canShare: function () { return SHARE; } };
})();
