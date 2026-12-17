/* גיוס בתי ספר - מעקב ורימרקטינג, בלי פיקסלים של אף צד שלישי.
   1. ספירה אנונימית: כניסה, התחלה, כל שלב, סיום (מזהה אקראי של הדפדפן, בלי פרטים אישיים), לפי ?c= של הקמפיין.
   2. שמירת ההתקדמות: מהרגע שיש טלפון או מייל, כל שינוי נשמר בשרת עם השלב האחרון,
      כדי שאברהם יראה מי התחיל ולא סיים ויוכל לחזור אליו (בלי שום הודעה אוטומטית לבית הספר).
   window.SchoolTrack = { event(kind, step), progress(step, data), lead() } */
(function () {
  'use strict';
  var C = window.SCHOOL || {}, LEAD = 'school-leaflet:lead', VIS = 'school-leaflet:visitor', CAMP = 'school-leaflet:campaign', SEEN = 'school-leaflet:seen';
  function rnd() {
    var a = new Uint8Array(16); (window.crypto || window.msCrypto).getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }
  function get(store, k, make) { try { var v = store.getItem(k); if (!v && make) { v = make(); store.setItem(k, v); } return v || ''; } catch (e) { return make ? make() : ''; } }
  var visitor = get(localStorage, VIS, rnd);
  var c = new URLSearchParams(location.search).get('c');
  if (c) try { localStorage.setItem(CAMP, c.slice(0, 40)); } catch (e) {}
  var campaign = get(localStorage, CAMP);
  var seen = {}; try { seen = JSON.parse(sessionStorage.getItem(SEEN) || '{}'); } catch (e) {}

  function post(fields) {
    var fd = new FormData(); Object.keys(fields).forEach(function (k) { fd.append(k, fields[k]); });
    return fetch(C.ENDPOINT, { method: 'POST', body: fd, keepalive: true }).then(function (r) { return r.json(); });
  }
  // כל סוג נספר פעם אחת בכל ביקור (sessionStorage), כדי שרענון לא ינפח את המספרים
  function event(kind, step) {
    var id = kind + ':' + (step || ''); if (seen[id]) return; seen[id] = 1;
    try { sessionStorage.setItem(SEEN, JSON.stringify(seen)); } catch (e) {}
    post({ action: 'event', kind: kind, step: step || '', visitor: visitor, campaign: campaign }).catch(function () {});
  }
  function lead() { return get(localStorage, LEAD, rnd); }
  function hasContact(d) {
    var digits = String(d.phone || '').replace(/\D/g, '');
    return (digits.length >= 9 && digits.length <= 13) || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(d.email || '').trim());
  }
  var timer = 0, last = '';
  // נשמר רק כשיש טלפון או מייל תקינים, ורק כשמשהו השתנה
  function progress(step, data, now) {
    if (!hasContact(data)) return;
    clearTimeout(timer);
    var run = function () {
      var body = JSON.stringify(data), sig = step + '|' + body; if (sig === last) return; last = sig;
      post({ action: 'progress', lead: lead(), step: step, data: body, campaign: campaign }).catch(function () { last = ''; });
    };
    if (now) run(); else timer = setTimeout(run, 1500);
  }
  function reset() { try { localStorage.removeItem(LEAD); } catch (e) {} last = ''; }
  window.SchoolTrack = { event: event, progress: progress, lead: lead, reset: reset, campaign: function () { return campaign; } };
  event('visit');
})();
