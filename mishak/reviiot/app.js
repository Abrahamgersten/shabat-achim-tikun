// app.js: family quartets builder. Texts in data.js, cards in cards.js, photo cutting in ../js/cutout.js.
(function () {
  'use strict';
  const Q = window.QD, C = window.QCards, el = C.el, $ = (id) => document.getElementById(id), LS = 'quartets.v1';
  const newMember = () => ({ id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: '', g: 0, picks: [], own: [] });
  const S = Object.assign({ members: [], topics: [], fam: '', email: '', phone: '' },
    (() => { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch (e) { return {}; } })());
  if (!S.members.length) S.members = [newMember()];
  const save = () => { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { /* full */ } };
  const photos = {}, urls = {}, busy = {};

  let dbP = null;
  const tx = (mode, fn) => (dbP || (dbP = new Promise((ok, no) => {
    const r = indexedDB.open('quartets', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('p');
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  }))).then((d) => new Promise((ok, no) => {
    const t = d.transaction('p', mode), res = fn(t.objectStore('p'));
    t.oncomplete = () => ok(res && res.result); t.onerror = () => no(t.error);
  })).catch(() => undefined);
  const setPhoto = (id, blob) => { photos[id] = blob; urls[id] = URL.createObjectURL(blob); };

  // the standard deck: members first, topic quartets fill up to 9
  const nameOf = (m) => m.name.trim();
  const complimentsOf = (m) => m.picks.slice(0, 4);
  // fewer than 4 chosen: completed from the list, a different start for every member
  function full(m, i) {
    const out = complimentsOf(m).slice();
    for (let k = 0; out.length < 4 && k < Q.compliments.length; k++) {
      const t = Q.compliments[(i * 4 + k) % Q.compliments.length][m.g];
      if (!out.includes(t)) out.push(t);
    }
    return out;
  }
  const need = () => Math.max(0, Q.minSets - S.members.length);
  function chosenTopics() {
    const out = S.topics.filter((id) => Q.topics.some((t) => t.id === id)).slice(0, need());
    Q.topics.forEach((t) => { if (out.length < need() && !out.includes(t.id)) out.push(t.id); });
    return out;
  }
  function sets() {
    const fam = S.members.map((m, i) => ({ family: true, title: nameOf(m) || `בן משפחה ${i + 1}`, photo: urls[m.id] || '', items: full(m, i).map((name) => ({ name })) }));
    const top = chosenTopics().map((id) => Q.topics.find((t) => t.id === id)).map((t) => ({ title: t.title, items: t.items.map(([name, th, n]) => ({ name, src: C.pic(th, n) })) }));
    return fam.concat(top).map((s, i) => Object.assign(s, { color: Q.colors[i % Q.colors.length] }));
  }

  function renderMembers() {
    const box = $('members'); box.innerHTML = '';
    S.members.forEach((m, i) => box.appendChild(memberBox(m, i)));
    $('addMember').hidden = S.members.length >= Q.maxSets;
  }
  function redraw(m, i, focus) {
    const old = $('members').children[i], neu = memberBox(m, i);
    old.replaceWith(neu);
    if (focus) { const f = neu.querySelector(`[data-f="${focus}"]`); if (f) f.focus({ preventScroll: true }); }
    status();
  }
  function memberBox(m, i) {
    const box = el('div', 'q-member'); box.style.setProperty('--c', Q.colors[i % Q.colors.length]);
    const row = el('div', 'q-row');
    const ph = el('label', 'q-photo');
    const file = el('input', 'visually-hidden'); file.type = 'file'; file.accept = 'image/*'; file.setAttribute('aria-label', 'תמונה של ' + (nameOf(m) || 'בן המשפחה'));
    if (urls[m.id] && !busy[m.id]) { const im = el('img'); im.src = urls[m.id]; im.alt = 'התמונה שנבחרה'; ph.appendChild(im); }
    else ph.appendChild(el('span', '', busy[m.id] ? 'גוזרים רקע...' : '+ תמונה'));
    ph.appendChild(file);
    file.addEventListener('change', () => {
      const f = file.files[0]; if (!f) return;
      busy[m.id] = true; redraw(m, S.members.indexOf(m));
      window.PairsCutout.make(f).then((r) => { const b = r.cut || r.circle; setPhoto(m.id, b); tx('readwrite', (s) => s.put(b, m.id)); })
        .catch(() => alert('התמונה לא נפתחה. אפשר לנסות אחרת.'))
        .then(() => { busy[m.id] = false; const k = S.members.indexOf(m); if (k >= 0) redraw(m, k); });
    });
    const name = el('input', 'q-name'); name.type = 'text'; name.maxLength = 18; name.value = m.name; name.placeholder = 'השם (למשל: סבתא רבקה)'; name.setAttribute('aria-label', 'שם בן המשפחה');
    name.addEventListener('input', () => { m.name = name.value; save(); });
    const g = el('div', 'q-g'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'לשון');
    ['בן', 'בת'].forEach((t, k) => {
      const b = el('button', '', t); b.type = 'button'; b.dataset.f = 'g' + k; b.setAttribute('aria-pressed', String(m.g === k));
      b.addEventListener('click', () => {
        if (m.g === k) return;
        m.picks = m.picks.map((p) => { const c = Q.compliments.find((x) => x[m.g] === p); return c ? c[k] : p; });
        m.g = k; save(); redraw(m, S.members.indexOf(m), 'g' + k);
      });
      g.appendChild(b);
    });
    row.append(ph, name, g);
    const count = el('p', 'q-count', `מחמאות: ${m.picks.length} מתוך 4` + (m.picks.length < 4 ? ' (מה שחסר נשלים לבד)' : ''));
    count.setAttribute('aria-live', 'polite');
    const chips = el('div', 'q-chips');
    m.own.concat(Q.compliments.map((c) => c[m.g])).forEach((t, k) => {
      const on = m.picks.includes(t), b = el('button', 'q-chip', t); b.type = 'button'; b.dataset.f = 'c' + k; b.setAttribute('aria-pressed', String(on));
      b.addEventListener('click', () => {
        if (!on && m.picks.length >= 4) { count.textContent = 'כבר יש 4. לחצו על אחת שנבחרה כדי להחליף.'; return; }
        m.picks = on ? m.picks.filter((x) => x !== t) : m.picks.concat(t); save(); redraw(m, S.members.indexOf(m), 'c' + k);
      });
      chips.appendChild(b);
    });
    const add = el('form', 'q-add');
    const own = el('input'); own.type = 'text'; own.maxLength = 28; own.placeholder = 'מחמאה משלכם'; own.setAttribute('aria-label', 'מחמאה משלכם');
    const ob = el('button', 'btn btn-soft btn-sm', 'הוספה'); ob.type = 'submit';
    add.append(own, ob);
    add.addEventListener('submit', (e) => {
      e.preventDefault();
      const t = own.value.trim().replace(/\s+/g, ' '); if (!t || m.picks.includes(t)) return;
      if (m.picks.length >= 4) { count.textContent = 'כבר יש 4. הורידו אחת ואז הוסיפו.'; return; }
      if (!m.own.includes(t)) m.own.unshift(t);
      m.picks.push(t); save(); redraw(m, S.members.indexOf(m));
    });
    box.append(row, count, chips, add);
    if (S.members.length > 1) {
      const del = el('button', 'link-btn', 'להסיר'); del.type = 'button';
      del.addEventListener('click', () => {
        if ((m.name || m.picks.length || urls[m.id]) && !confirm('להסיר את בן המשפחה הזה?')) return;
        S.members = S.members.filter((x) => x !== m); tx('readwrite', (s) => s.delete(m.id)); save(); renderMembers(); status();
      });
      box.appendChild(del);
    }
    return box;
  }

  function status() {
    const n = S.members.length, chosen = chosenTopics(), total = n + chosen.length;
    $('barText').textContent = `${total} רביעיות, ${total * 4} קלפים`;
    const meter = $('meter'); meter.innerHTML = '';
    for (let i = 0; i < total; i++) { const d = el('i'); d.style.background = Q.colors[i % Q.colors.length]; meter.appendChild(d); }
    $('fillText').textContent = need()
      ? `בחפיסה מלאה יש ${Q.minSets} רביעיות. יש לכם ${n === 1 ? 'בן משפחה אחד' : n + ' בני משפחה'}, ולכן הוספנו ${need() === 1 ? 'רביעיית נושא אחת' : need() + ' רביעיות נושא'}. אפשר להחליף.`
      : 'המשפחה שלכם ממלאת חפיסה שלמה, בלי רביעיות נושא.';
    const box = $('topics'); box.innerHTML = '';
    if (!need()) return;
    Q.topics.forEach((t) => {
      const on = chosen.includes(t.id), b = el('button', 'q-chip'); b.type = 'button'; b.setAttribute('aria-pressed', String(on));
      const im = el('img'); im.src = C.pic(t.items[0][1], t.items[0][2]); im.alt = '';
      b.append(im, t.title);
      b.addEventListener('click', () => {
        // a full deck stays full: taking one out brings the next one in, adding one drops the last
        const rest = chosen.filter((x) => x !== t.id);
        if (on) { const next = Q.topics.find((x) => x.id !== t.id && !chosen.includes(x.id)); if (next) rest.push(next.id); S.topics = rest; }
        else S.topics = [t.id].concat(rest).slice(0, need());
        save(); status();
      });
      box.appendChild(b);
    });
  }

  $('addMember').addEventListener('click', () => {
    if (S.members.length >= Q.maxSets) return;
    S.members.push(newMember()); save(); renderMembers(); status();
    $('members').lastChild.querySelector('.q-name').focus();
  });
  $('showDeck').addEventListener('click', () => {
    const box = $('deck'); box.innerHTML = '';
    sets().forEach((s, i) => [0, 1, 2, 3].forEach((k) => box.appendChild(C.card(s, k, i + 1))));
  });
  ['fam', 'email', 'phone'].forEach((k) => { $(k).value = S[k]; $(k).addEventListener('input', () => { S[k] = $(k).value; save(); }); });

  const msg = (t, bad) => { $('msg').textContent = t; $('msg').className = bad ? 'err' : ''; };
  async function post(fd) {
    const r = await fetch(window.GAME_CONFIG.endpoint, { method: 'POST', body: fd });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ok) throw new Error(j.error || r.status);
    return j;
  }
  $('order').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fam = S.fam.trim(), email = S.email.trim(), phone = S.phone.replace(/[^\d+]/g, '');
    const bad = !fam ? ['fam', 'כתבו את שם המשפחה.'] : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? ['email', 'כתובת המייל לא תקינה.'] : phone.length < 9 ? ['phone', 'כתבו מספר טלפון.'] : null;
    if (bad) { msg(bad[1], true); $(bad[0]).focus(); return; }
    if (Object.values(busy).some(Boolean)) return msg('עוד רגע, התמונה עדיין נגזרת.', true);
    const miss = S.members.findIndex((m) => !urls[m.id] || !nameOf(m));
    if (miss >= 0) return msg(`לבן משפחה ${miss + 1} חסרים תמונה או שם.`, true);
    $('send').disabled = true;
    try {
      msg('שולחים את ההזמנה...');
      // the same order table as the matching game; data.game tells orders.py which print page to use
      const data = {
        game: 'quartets', family: fam, email, phone, price: null, pics: Array(31).fill(null),
        members: S.members.map((m, i) => ({ name: nameOf(m), items: full(m, i) })), topics: chosenTopics()
      };
      const fd = new FormData(); fd.append('action', 'start'); fd.append('data', JSON.stringify(data));
      const start = await post(fd);
      for (let i = 0; i < S.members.length; i++) {
        msg(`מעלים תמונות (${i + 1} מתוך ${S.members.length})...`);
        const b = photos[S.members[i].id], f = new FormData();
        f.append('action', 'photo'); f.append('token', start.token); f.append('i', String(i));
        f.append('file', b, `p${i}.${b.type === 'image/webp' ? 'webp' : 'png'}`);
        await post(f);
      }
      const fin = new FormData(); fin.append('action', 'finish'); fin.append('token', start.token);
      const done = await post(fin);
      msg(`ההזמנה התקבלה, מספר ${done.no}. נחזור אליכם בוואטסאפ.`);
    } catch (err) {
      console.error(err); msg('ההזמנה לא נשלחה. בדקו את החיבור ונסו שוב.', true);
    } finally { $('send').disabled = false; }
  });

  // a sample card pair at the top, so the idea is clear before typing anything
  const demo = { color: Q.colors[0], title: 'אריה', items: Q.topics[0].items.map(([name, th, n]) => ({ name, src: C.pic(th, n) })) };
  const demoFam = { family: true, color: Q.colors[3], title: 'אבא', photo: '', items: [0, 2, 3, 6].map((k) => ({ name: Q.compliments[k][0] })) };
  $('sample').append(C.card(demoFam, 0, 1), C.card(demo, 1, 2));

  Promise.all(S.members.map((m) => tx('readonly', (s) => s.get(m.id)).then((b) => { if (b) setPhoto(m.id, b); })))
    .then(() => { renderMembers(); status(); });
})();
