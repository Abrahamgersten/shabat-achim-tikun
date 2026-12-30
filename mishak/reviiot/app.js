// app.js: the quartets builder (family, class, school). Texts in data.js, cards in cards.js, photo cutting in ../js/cutout.js.
(function () {
  'use strict';
  const Q = window.QD, C = window.QCards, G = window.GAME_CONFIG, el = C.el, $ = (id) => document.getElementById(id), LS = 'quartets.v2';
  const uid = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const newPerson = () => ({ id: uid(), name: '', g: S && S.people.length ? S.people[S.people.length - 1].g : 0, picks: [], own: [] });
  let S = null;
  S = Object.assign({ who: 'family', school: '', cls: '', people: [], topics: [], back: { title: '', color: G.colors[0].hex, style: 'color', pick: -1 }, mix: 0, fam: '', email: '', phone: '', step: 0, started: false },
    (() => { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch (e) { return {}; } })());
  const m = new URLSearchParams(location.search).get('m');
  if (m && Q.who[m]) S.who = m;
  const save = () => { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { /* full */ } };
  const org = () => S.who !== 'family', W = () => Q.who[S.who];
  const photos = {}, urls = {}, busy = {};
  let openId = null, logoBlob = null, logoUrl = '';

  let dbP = null;
  const tx = (mode, fn) => (dbP || (dbP = new Promise((ok, no) => {
    const r = indexedDB.open('quartets', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('p');
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  }))).then((d) => new Promise((ok, no) => {
    const t = d.transaction('p', mode), res = fn(t.objectStore('p'));
    t.oncomplete = () => ok(res && res.result); t.onerror = () => no(t.error);
  })).catch(() => undefined);
  const setPhoto = (id, blob) => { photos[id] = blob; if (urls[id]) URL.revokeObjectURL(urls[id]); urls[id] = URL.createObjectURL(blob); };

  // ---------- the deck ----------
  const nameOf = (p) => p.name.trim();
  const list = () => Q.compliments.filter((c) => !org() || !c[2]);
  // fewer than 4 chosen: completed from the list, a different start for every person
  function full(p, i) {
    const out = p.picks.slice(0, 4), L = list();
    for (let k = 0; out.length < 4 && k < L.length; k++) { const t = L[(i * 4 + k) % L.length][p.g]; if (!out.includes(t)) out.push(t); }
    return out;
  }
  const kidNote = (p, i) => p.picks[0] || list()[(i * 7 + 3) % list().length][p.g];
  // a class: the children in groups of four, in the order they were added (or mixed); the missing places are spread, one per group
  function groups() {
    const idx = S.people.map((_, i) => i);
    if (S.mix) { let s = S.mix; for (let i = idx.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) & 0x7fffffff; const j = s % (i + 1); [idx[i], idx[j]] = [idx[j], idx[i]]; } }
    const n = idx.length, g = Math.ceil(n / 4), size = Array(g).fill(4);
    for (let d = g * 4 - n, k = g - 1; d > 0; d--, k = (k - 1 + g) % g) size[k]--;
    let at = 0;
    return size.map((sz) => { const part = idx.slice(at, at + sz); at += sz; return part; });
  }
  const peopleSets = () => (org() ? groups().length : S.people.length);
  const need = () => Math.max(0, Q.minSets - peopleSets());
  const topicList = () => Q.topics.filter((t) => !org() || !['zoo', 'sea'].includes(t.id));
  function chosenTopics() {
    const T = topicList(), out = S.topics.filter((id) => T.some((t) => t.id === id)).slice(0, need());
    T.forEach((t) => { if (out.length < need() && !out.includes(t.id)) out.push(t.id); });
    return out;
  }
  // every set: { title, items: [4 x { name, src, photo, note, initial, p }] }; p = the person's place in S.people (for the order)
  function sets() {
    let out;
    if (!org()) {
      out = S.people.map((p, i) => ({ title: nameOf(p) || `${W().one} ${i + 1}`,
        items: full(p, i).map((name) => ({ name, src: urls[p.id] || '', photo: !!urls[p.id], initial: nameOf(p), p: i })) }));
    } else {
      out = groups().map((part, gi) => {
        const [gname, mascot, th, n] = Q.groups[gi % Q.groups.length];
        const items = part.map((i) => { const p = S.people[i]; return { name: nameOf(p) || `${W().one} ${i + 1}`, src: urls[p.id] || '', photo: !!urls[p.id], note: kidNote(p, i), initial: nameOf(p), p: i }; });
        Q.fillers.slice(0, 4 - items.length).forEach(([text, pic]) => items.push({ name: text.replace('{m}', mascot).replace('{g}', gname), src: pic ? C.pic(pic[0], pic[1]) : C.pic(th, n) }));
        return { title: gname, items };
      });
    }
    chosenTopics().map((id) => Q.topics.find((t) => t.id === id)).forEach((t) => out.push({ title: t.title, items: t.items.map(([name, th, n]) => ({ name, src: C.pic(th, n) })) }));
    return out.map((s, i) => Object.assign(s, { color: Q.colors[i % Q.colors.length] }));
  }
  const backTitle = () => S.back.title.trim() || (org() ? [S.school.trim(), S.cls.trim()].filter(Boolean).join(' ') : (S.fam.trim() ? 'משפחת ' + S.fam.trim().replace('משפחת', '').trim() : ''));
  const made = () => !!logoUrl && S.back.pick >= 0;
  const backOpt = () => ({ color: S.back.color, title: backTitle(), logo: logoUrl, made: made(), style: S.back.style || 'color', tiles: C.tiles(sets()) });

  // ---------- step 1: the people ----------
  function photoCircle(p, i) {
    const ph = el('label', 'q-photo' + (busy[p.id] ? ' is-busy' : ''));
    const file = el('input', 'visually-hidden'); file.type = 'file'; file.accept = 'image/*';
    file.setAttribute('aria-label', (urls[p.id] ? 'החלפת התמונה של ' : 'הוספת תמונה של ') + (nameOf(p) || `${W().one} ${i + 1}`));
    if (urls[p.id]) { const im = el('img'); im.src = urls[p.id]; im.alt = ''; ph.appendChild(im); }
    ph.appendChild(el('span', '', busy[p.id] ? 'גוזרים את הרקע' : urls[p.id] ? '' : '+ תמונה'));
    ph.appendChild(file);
    file.addEventListener('change', () => { if (file.files[0]) cut(p, file.files[0]); });
    return ph;
  }
  let chain = Promise.resolve();
  function cut(p, f) {
    busy[p.id] = true; renderPeople();
    chain = chain.then(() => window.PairsCutout.make(f)).then((r) => { const b = r.cut || r.circle; if (S.people.includes(p)) { setPhoto(p.id, b); tx('readwrite', (s) => s.put(b, p.id)); } })
      .catch(() => { $('peopleErr').textContent = 'אחת התמונות לא נפתחה. אפשר לנסות תמונה אחרת.'; $('peopleErr').hidden = false; })
      .then(() => { busy[p.id] = false; renderPeople(); });
  }
  function gender(p) {
    const g = el('div', 'q-g'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'לשון המחמאות');
    ['בן', 'בת'].forEach((t, k) => {
      const b = el('button', '', t); b.type = 'button'; b.setAttribute('aria-pressed', String(p.g === k));
      b.addEventListener('click', () => {
        if (p.g === k) return;
        p.picks = p.picks.map((x) => { const c = Q.compliments.find((y) => y[p.g] === x); return c ? c[k] : x; });
        p.g = k; save(); renderPeople();
      });
      g.appendChild(b);
    });
    return g;
  }
  function nameInput(p) {
    const name = el('input', 'q-name'); name.type = 'text'; name.maxLength = 18; name.value = p.name; name.placeholder = W().namePh; name.setAttribute('aria-label', W().namePh);
    name.addEventListener('input', () => { p.name = name.value; save(); });
    return name;
  }
  function removeBtn(p) {
    const del = el('button', 'q-x', '×'); del.type = 'button'; del.setAttribute('aria-label', 'להסיר את ' + (nameOf(p) || W().one));
    del.addEventListener('click', () => {
      if ((p.name || p.picks.length || urls[p.id]) && !confirm('להסיר?')) return;
      S.people = S.people.filter((x) => x !== p); tx('readwrite', (s) => s.delete(p.id)); delete urls[p.id]; delete photos[p.id]; save(); renderPeople();
    });
    return del;
  }
  // family: a card per person, with four compliment places; tapping a place opens the list
  function personBox(p, i) {
    const box = el('div', 'q-person'); box.style.setProperty('--c', Q.colors[i % Q.colors.length]);
    const row = el('div', 'q-row'); row.append(photoCircle(p, i), nameInput(p), gender(p), removeBtn(p));
    const slots = el('div', 'q-slots');
    for (let k = 0; k < 4; k++) {
      const t = p.picks[k], b = el('button', 'q-slot' + (t ? ' is-on' : ''), t || '+ מחמאה'); b.type = 'button';
      b.setAttribute('aria-label', t ? `להסיר את המחמאה: ${t}` : 'לבחור מחמאה');
      b.addEventListener('click', () => { if (t) { p.picks = p.picks.filter((x) => x !== t); save(); } openId = p.id; renderPeople(); });
      slots.appendChild(b);
    }
    box.append(row, slots);
    if (openId === p.id) {
      const pan = el('div', 'q-pan');
      const left = 4 - p.picks.length;
      const head = el('p', 'q-pan-h', left ? (left === 4 ? 'בחרו 4 מחמאות, או כתבו משלכם.' : left === 1 ? 'עוד מחמאה אחת.' : `עוד ${left} מחמאות.`) : 'יש 4 מחמאות. כדי להחליף, לחצו על אחת מהן למעלה.');
      head.setAttribute('aria-live', 'polite');
      const chips = el('div', 'q-chips');
      p.own.concat(list().map((c) => c[p.g])).filter((t) => !p.picks.includes(t)).forEach((t) => {
        const b = el('button', 'q-chip', t); b.type = 'button'; b.disabled = !left;
        b.addEventListener('click', () => { p.picks.push(t); save(); renderPeople(); });
        chips.appendChild(b);
      });
      const add = el('form', 'q-add');
      const own = el('input'); own.type = 'text'; own.maxLength = 24; own.placeholder = 'מחמאה משלכם'; own.setAttribute('aria-label', 'מחמאה משלכם');
      const ob = el('button', 'btn btn-soft btn-sm', 'הוספה'); ob.type = 'submit';
      add.append(own, ob);
      add.addEventListener('submit', (e) => {
        e.preventDefault();
        const t = own.value.trim().replace(/\s+/g, ' '); if (!t || p.picks.includes(t) || p.picks.length >= 4) return;
        if (!p.own.includes(t)) p.own.unshift(t);
        p.picks.push(t); save(); renderPeople();
      });
      const foot = el('div', 'q-pan-f');
      const lucky = el('button', 'btn btn-soft btn-sm', 'תבחרו בשבילי'); lucky.type = 'button'; lucky.hidden = !left;
      lucky.addEventListener('click', () => { p.picks = full(p, i + Math.floor(Math.random() * 7)); save(); renderPeople(); });
      const close = el('button', 'btn btn-primary btn-sm', 'סיימתי'); close.type = 'button';
      close.addEventListener('click', () => { openId = null; renderPeople(); });
      foot.append(lucky, close);
      pan.append(head, chips, add, foot);
      box.appendChild(pan);
    }
    return box;
  }
  // class: a small tile per child, under the group the child plays in
  function kidBox(p, i, color) {
    const box = el('div', 'q-kid'); box.style.setProperty('--c', color);
    const sel = el('select', 'q-sel'); sel.setAttribute('aria-label', 'המחמאה על ' + (nameOf(p) || W().one));
    const cur = kidNote(p, i);
    p.own.concat(list().map((c) => c[p.g])).forEach((t) => { const o = el('option', '', t); o.value = t; o.selected = t === cur; sel.appendChild(o); });
    const o = el('option', '', 'לכתוב מחמאה משלכם...'); o.value = '+'; sel.appendChild(o);
    sel.addEventListener('change', () => {
      if (sel.value === '+') { const t = (prompt('המחמאה שלכם:') || '').trim().slice(0, 24); if (t) { if (!p.own.includes(t)) p.own.unshift(t); p.picks = [t]; } } else p.picks = [sel.value];
      save(); renderPeople();
    });
    const top = el('div', 'q-row'); top.append(photoCircle(p, i), nameInput(p), removeBtn(p));
    const bot = el('div', 'q-row'); bot.append(gender(p), sel);
    box.append(top, bot);
    return box;
  }
  function renderPeople() {
    const keep = document.activeElement && document.activeElement.classList.contains('q-name') ? Array.from(document.querySelectorAll('.q-name')).indexOf(document.activeElement) : -1;
    const box = $('people'); box.innerHTML = '';
    const n = S.people.length, max = org() ? Q.maxKids : Q.maxSets;
    if (!org()) S.people.forEach((p, i) => box.appendChild(personBox(p, i)));
    else {
      groups().forEach((part, gi) => {
        const [gname, , th, k] = Q.groups[gi % Q.groups.length], color = Q.colors[gi % Q.colors.length];
        const h = el('h3', 'q-group'); h.style.setProperty('--c', color);
        const im = el('img'); im.src = C.pic(th, k); im.alt = ''; h.append(im, `רביעיית ${gname}`);
        const grid = el('div', 'q-kids');
        part.forEach((i) => grid.appendChild(kidBox(S.people[i], i, color)));
        box.append(h, grid);
      });
      if (n > 4) { const mix = el('button', 'link-btn', 'לערבב את הקבוצות'); mix.type = 'button'; mix.addEventListener('click', () => { S.mix = 1 + Math.floor(Math.random() * 1e6); save(); renderPeople(); }); box.appendChild(mix); }
    }
    $('peopleCount').textContent = !n ? '' : org()
      ? `${n} ${n === 1 ? W().one : W().many}, ${groups().length} ${groups().length === 1 ? 'רביעייה' : 'רביעיות'}.`
      : `${n === 1 ? W().one + ' אחד' : n + ' ' + W().many}. כל אחד רביעייה.`;
    document.querySelector('label[for="photoInput"]').hidden = $('addBlank').hidden = n >= max;
    $('addBlank').textContent = n ? `+ עוד ${W().one} בלי תמונה` : `להתחיל בלי תמונות`;
    if (keep >= 0) { const f = document.querySelectorAll('.q-name')[keep]; if (f) f.focus({ preventScroll: true }); }
  }
  $('photoInput').addEventListener('change', (e) => {
    const max = org() ? Q.maxKids : Q.maxSets;
    $('peopleErr').hidden = true;
    Array.from(e.target.files).slice(0, max - S.people.length).forEach((f) => { const p = newPerson(); S.people.push(p); cut(p, f); });
    e.target.value = ''; save();
  });
  document.querySelector('label[for="photoInput"]').addEventListener('click', () => window.PairsCutout.load().catch(() => {}));
  $('addBlank').addEventListener('click', () => {
    const p = newPerson(); S.people.push(p); if (!org()) openId = p.id; save(); renderPeople();
    const names = document.querySelectorAll('.q-name'); names[names.length - 1].focus();
  });

  // ---------- step 2: topic quartets ----------
  function renderTopics() {
    const n = peopleSets(), chosen = chosenTopics();
    $('fillText').textContent = `בחפיסה מלאה יש ${Q.minSets} רביעיות. יש לכם ${n === 1 ? 'רביעייה אחת' : n + ' רביעיות'}, ולכן הוספנו ${need() === 1 ? 'רביעיית נושא אחת' : need() + ' רביעיות נושא'}. לחצו על נושא כדי להחליף.`;
    const box = $('topics'); box.innerHTML = '';
    topicList().forEach((t) => {
      const on = chosen.includes(t.id), b = el('button', 'q-topic'); b.type = 'button'; b.setAttribute('aria-pressed', String(on));
      const pics = el('span', 'q-topic-pics'); t.items.forEach(([, th, k]) => { const im = el('img'); im.src = C.pic(th, k); im.alt = ''; pics.appendChild(im); });
      b.append(pics, el('b', '', t.title));
      b.addEventListener('click', () => {
        // a full deck stays full: taking one out brings the next one in, adding one drops the last
        const rest = chosen.filter((x) => x !== t.id);
        if (on) { const next = topicList().find((x) => x.id !== t.id && !chosen.includes(x.id)); if (next) rest.push(next.id); S.topics = rest; }
        else S.topics = [t.id].concat(rest).slice(0, need());
        save(); renderTopics();
      });
      box.appendChild(b);
    });
  }

  // ---------- step 3: the back ----------
  function renderBack() {
    $('backTitle').value = S.back.title; $('backTitle').placeholder = backTitle();
    $('titleHint').textContent = W().backHint;
    $('logoLabel').textContent = logoUrl && !made() ? 'להחליף את הלוגו שהעליתם' : org() ? 'להעלות את הלוגו של בית הספר' : 'להעלות לוגו משלכם';
    // for a school the upload comes first
    const row = document.querySelector('.logo-row'), grid = $('logoGrid');
    if (org()) grid.before(row); else $('logoStatus').after(row);
    $('logoRemove').hidden = !logoUrl;
    const sw = $('swatches'); sw.innerHTML = '';
    G.colors.forEach((c) => {
      const b = el('button', 'swatch'); b.type = 'button'; b.style.background = c.hex; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', c.label); b.setAttribute('aria-checked', String(S.back.color === c.hex));
      b.addEventListener('click', () => { S.back.color = c.hex; save(); renderBack(); });
      sw.appendChild(b);
    });
    renderStyles();
    drawBack();
    renderLogos();
  }
  function drawBack() {
    const pv = $('backPreview'); pv.innerHTML = '';
    const s = sets()[0]; if (s) pv.appendChild(C.card(s, 0, 1));
    pv.appendChild(C.back(backOpt()));
  }
  // the same back styles as the matching game (../js/config.js)
  function renderStyles() {
    const box = $('styles');
    if (!box.children.length) {
      const order = G.backGroups.map((g) => g.id);
      let group = '';
      G.backStyles.slice().sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group)).forEach((st) => {
        if (st.group !== group) { group = st.group; box.appendChild(el('p', 'style-group', G.backGroups.find((g) => g.id === group).label)); }
        const b = el('button', 'style-opt'); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.st = st.id;
        b.append(el('span', 'style-face'), el('span', '', st.label));
        b.addEventListener('click', () => { S.back.style = st.id; save(); renderBack(); });
        box.appendChild(b);
      });
    }
    const t = C.tiles(sets());
    box.querySelectorAll('.style-opt').forEach((b) => {
      b.setAttribute('aria-checked', String(b.dataset.st === (S.back.style || 'color')));
      b.firstChild.replaceChildren(C.back({ color: S.back.color, style: b.dataset.st, tiles: t }));
    });
  }
  // the same logo makers as the family newsletter (../js/logo*.js), loaded on first use
  window.LOGO_BASE = '../';
  let logoTimer = 0, logoLib = null, logoRun = 0;
  const addScript = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.body.appendChild(s); });
  const loadLogos = () => logoLib || (logoLib = addScript('../js/logo_wow.js?v=1').then(() => addScript('../js/logo_photo.js?v=2')).then(() => addScript('../js/logo.js?v=1'))
    .catch((e) => { logoLib = null; throw e; }));
  function setLogo(blob) {
    if (logoUrl) URL.revokeObjectURL(logoUrl);
    logoBlob = blob; logoUrl = blob ? URL.createObjectURL(blob) : '';
    tx('readwrite', (s) => (blob ? s.put(blob, 'logo') : s.delete('logo')));
  }
  const small = (cnv) => { const c = document.createElement('canvas'); c.width = c.height = 520; c.getContext('2d').drawImage(cnv, 0, 0, 520, 520); return c; };
  const blobOf = (cnv) => new Promise((ok) => cnv.toBlob(ok, 'image/png'));
  function renderLogos() {
    const run = ++logoRun, grid = $('logoGrid');
    if (!grid.children.length) $('logoStatus').textContent = 'מעצבים לכם לוגואים...';
    loadLogos().then(() => window.FamilyLogo.gallery(window.FamilyLogo.words(backTitle() || G.logoWords).slice(0, 4))).then((items) => {
      if (run !== logoRun) return;
      $('logoStatus').textContent = '';
      grid.innerHTML = '';
      items.forEach((it, i) => {
        const cnv = small(it.canvas), b = el('button', 'logo-opt'), im = el('img');
        b.type = 'button'; b.setAttribute('aria-pressed', String(S.back.pick === i)); b.setAttribute('aria-label', 'לוגו: ' + it.name);
        im.src = cnv.toDataURL('image/png'); im.alt = ''; b.appendChild(im);
        const choose = () => blobOf(cnv).then((blob) => { S.back.pick = i; save(); setLogo(blob); });
        b.addEventListener('click', () => choose().then(renderBack));
        grid.appendChild(b);
        // the words changed: the chosen logo is drawn again with the new ones
        if (S.back.pick === i) choose().then(drawBack);
      });
    }).catch((e) => { console.error(e); if (run === logoRun) $('logoStatus').textContent = 'הלוגואים לא נטענו. בדקו את החיבור ונסו שוב.'; });
  }
  $('backTitle').addEventListener('input', () => { S.back.title = $('backTitle').value; save(); drawBack(); clearTimeout(logoTimer); logoTimer = setTimeout(renderLogos, 450); });
  $('logoInput').addEventListener('change', async (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      const bmp = await createImageBitmap(f), k = Math.min(1, 600 / Math.max(bmp.width, bmp.height));
      const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
      cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
      S.back.pick = -1; save(); setLogo(await blobOf(cv)); renderBack();
    } catch (err) { alert('הלוגו לא נפתח. אפשר לנסות קובץ אחר.'); }
  });
  $('logoRemove').addEventListener('click', () => { S.back.pick = -1; save(); setLogo(null); renderBack(); });

  // ---------- step 4: preview and order ----------
  function renderDeck() {
    const all = sets(), box = $('deck'); box.innerHTML = '';
    $('deckLead').textContent = `${all.length * 4} קלפים, ${all.length} רביעיות. כך הם ייראו בהדפסה.`;
    all.forEach((s, i) => [0, 1, 2, 3].forEach((k) => box.appendChild(C.card(s, k, i + 1))));
    box.appendChild(C.back(backOpt()));
    $('contactLabel').textContent = W().contact;
    $('famName').autocomplete = org() ? 'name' : 'family-name';
    $('consentRow').hidden = !(org() && S.people.some((p) => urls[p.id]));
    $('consentText').textContent = Q.consent;
    $('payNote').textContent = Q.payNote;
  }
  ['fam', 'email', 'phone'].forEach((k) => { const f = $(k === 'fam' ? 'famName' : k); f.value = S[k]; f.addEventListener('input', () => { S[k] = f.value; save(); }); });
  const msg = (t) => { $('sendMsg').textContent = t; };
  async function post(fd) {
    const r = await fetch(G.endpoint, { method: 'POST', body: fd });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ok) throw new Error(j.error || r.status);
    return j;
  }
  $('orderForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fam = S.fam.trim(), email = S.email.trim(), phone = S.phone.replace(/[^\d+]/g, '');
    const bad = { fam: !fam, email: !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email), phone: phone.length < 9 };
    let first = null;
    [['fam', 'famName'], ['email', 'email'], ['phone', 'phone']].forEach(([k, id]) => {
      $(k + 'Err').hidden = !bad[k]; $(id).setAttribute('aria-invalid', String(bad[k]));
      if (bad[k] && !first) first = $(id);
    });
    const needOk = !$('consentRow').hidden && !$('consent').checked;
    $('consentErr').hidden = !needOk;
    if (first) return first.focus();
    if (needOk) return $('consent').focus();
    if (Object.values(busy).some(Boolean)) return msg('עוד רגע, תמונה עדיין נגזרת.');
    $('orderBtn').disabled = true;
    try {
      msg('שולחים את ההזמנה...');
      // the same order table as the matching game; data.game tells orders.py which print page to use
      const data = {
        game: 'quartets', v: 2, who: S.who, family: org() ? [S.school.trim(), S.cls.trim()].filter(Boolean).join(' ') : fam, contact: fam, school: S.school.trim(), cls: S.cls.trim(),
        email, phone, price: null, pics: Array(31).fill(null), back: { title: backTitle(), color: S.back.color, style: S.back.style || 'color', made: made() }, people: S.people.length,
        sets: sets().map((s) => ({ title: s.title, items: s.items.map((it) => ({ name: it.name, note: it.note || '', initial: it.initial || '', p: it.photo ? it.p : null, src: it.photo ? '' : it.src })) }))
      };
      const fd = new FormData(); fd.append('action', 'start'); fd.append('data', JSON.stringify(data));
      if (logoBlob) fd.append('logo', logoBlob, 'logo.png');
      const start = await post(fd);
      const withPhoto = S.people.map((p, i) => [p, i]).filter(([p]) => photos[p.id]);
      for (let k = 0; k < withPhoto.length; k++) {
        msg(`מעלים תמונות (${k + 1} מתוך ${withPhoto.length})...`);
        const [p, i] = withPhoto[k], b = photos[p.id], f = new FormData();
        f.append('action', 'photo'); f.append('token', start.token); f.append('i', String(i));
        f.append('file', b, `p${i}.${b.type === 'image/webp' ? 'webp' : 'png'}`);
        await post(f);
      }
      const fin = new FormData(); fin.append('action', 'finish'); fin.append('token', start.token);
      const done = await post(fin);
      msg('');
      $('doneText').textContent = `ההזמנה התקבלה, מספר ${done.no}. נחזור אליכם בוואטסאפ עם המחיר, והקובץ יגיע למייל ${email}.`;
      $('nextClass').hidden = !org();
      show(stepIds.indexOf('done'));
    } catch (err) {
      console.error(err); msg('ההזמנה לא נשלחה. בדקו את החיבור ונסו שוב.');
    } finally { $('orderBtn').disabled = false; }
  });
  $('nextClass').addEventListener('click', () => {
    S.people.forEach((p) => tx('readwrite', (s) => s.delete(p.id)));
    Object.keys(urls).forEach((k) => { delete urls[k]; delete photos[k]; });
    S.people = []; S.cls = ''; S.mix = 0; $('clsName').value = ''; save(); show(0);
  });

  // ---------- the steps ----------
  const stepIds = Q.steps.map((s) => s.id).concat('done');
  function renderWho() {
    const seg = $('whoSeg'); seg.innerHTML = '';
    Object.keys(Q.who).forEach((k) => {
      const b = el('button', 'seg-btn' + (S.who === k ? ' is-on' : ''), Q.who[k].label); b.type = 'button'; b.setAttribute('aria-pressed', String(S.who === k));
      b.addEventListener('click', () => { if (S.who === k) return; const was = org(); S.who = k; if (was !== org()) { openId = null; } save(); show(0); });
      seg.appendChild(b);
    });
    $('orgFields').hidden = !org(); $('clsField').hidden = S.who !== 'class';
    $('peopleH').textContent = W().peopleH; $('peopleLead').textContent = W().peopleLead;
  }
  function show(i) {
    S.step = Math.max(0, Math.min(i, stepIds.length - 1)); save();
    const id = stepIds[S.step];
    $('who').hidden = id !== 'people';
    document.querySelectorAll('.step').forEach((n) => { n.hidden = n.dataset.step !== id; });
    const pr = $('progress'); pr.innerHTML = '';
    Q.steps.forEach((s, k) => { const li = el('li', k === S.step ? 'is-on' : k < S.step ? 'is-done' : ''); if (k === S.step) { li.textContent = s.label; li.setAttribute('aria-current', 'step'); } else li.setAttribute('aria-label', s.label); pr.appendChild(li); });
    $('prevBtn').hidden = S.step === 0;
    $('nextBtn').hidden = ['preview', 'done'].includes(id);
    $('nav').hidden = id === 'done';
    if (id === 'people') { renderWho(); renderPeople(); }
    if (id === 'topics') renderTopics();
    if (id === 'back') renderBack();
    if (id === 'preview') renderDeck();
    window.scrollTo({ top: $('builder').offsetTop - 70 });
  }
  $('nextBtn').addEventListener('click', () => {
    const id = stepIds[S.step];
    if (id === 'people') {
      const err = (t, f) => { $('peopleErr').textContent = t; $('peopleErr').hidden = false; if (f) f.focus(); };
      $('schoolErr').hidden = true; $('peopleErr').hidden = true;
      if (org() && !S.school.trim()) { $('schoolErr').hidden = false; return $('schoolName').focus(); }
      if (!S.people.length) return err(`הוסיפו לפחות ${W().one} אחד כדי להמשיך.`);
      if (Object.values(busy).some(Boolean)) return err('עוד רגע, תמונה עדיין נגזרת.');
      const miss = S.people.findIndex((p) => !nameOf(p));
      if (miss >= 0) return err('חסר שם. כתבו שם לכל אחד, והוא יופיע על הקלף.', document.querySelectorAll('.q-name')[org() ? Array.from(document.querySelectorAll('.q-kid')).findIndex((n) => !n.querySelector('.q-name').value.trim()) : miss]);
      openId = null;
    }
    show(S.step + (id === 'people' && !need() ? 2 : 1));
  });
  $('prevBtn').addEventListener('click', () => show(S.step - (stepIds[S.step] === 'back' && !need() ? 2 : 1)));
  $('schoolName').value = S.school; $('clsName').value = S.cls;
  $('schoolName').addEventListener('input', () => { S.school = $('schoolName').value; $('schoolErr').hidden = true; save(); });
  $('clsName').addEventListener('input', () => { S.cls = $('clsName').value; save(); });

  // ---------- the opening ----------
  function hero() {
    const h = W().h1;
    $('heroTitle').innerHTML = ''; $('heroTitle').append(h[0] + ' ', el('span', 'mark', h[1]));
    $('heroSub').textContent = W().sub;
    $('orgBtn').textContent = org() ? 'משחק למשפחה' : 'משחק לכיתה או לבית ספר';
    const dad = { title: org() ? 'האריות' : 'אבא', color: Q.colors[3], items: (org() ? ['יוסי', 'דני', 'אבי', 'נועם'] : [0, 2, 6, 3].map((k) => Q.compliments[k][0])).map((name, k) => ({ name, src: '../assets/tip-cut.webp', photo: true, note: org() ? Q.compliments[[0, 2, 6, 20][k]][0] : '' })) };
    const zoo = Q.topics[1], top = { title: zoo.title, color: Q.colors[2], items: zoo.items.map(([name, th, n]) => ({ name, src: C.pic(th, n) })) };
    const fan = $('heroFan'); fan.innerHTML = '';
    fan.append(C.card(top, 0, 2), C.card(dad, 1, 1), C.card(dad, 0, 1), C.back({ color: G.colors[0].hex, title: org() ? 'כיתה ב\'1' : 'משפחת כהן' }));
  }
  function demo() {
    $('demoTitle').textContent = Q.demo.title; $('demoAsk').textContent = Q.demo.ask;
    const set = (t, color) => ({ title: t.title, color, items: t.items.map(([name, th, n]) => ({ name, src: C.pic(th, n) })) });
    const zoo = set(Q.topics[0], Q.colors[0]), hand = $('demoHand'), offer = $('demoOffer');
    hand.innerHTML = ''; offer.innerHTML = '';
    [0, 1, 2].forEach((k) => hand.appendChild(C.card(zoo, k, 1)));
    const gap = el('div', 'q-gap', '?'); hand.appendChild(gap);
    [[set(Q.topics[1], Q.colors[2]), 0, 2], [zoo, 3, 1], [set(Q.topics[2], Q.colors[1]), 1, 3]].forEach(([s, k, no]) => {
      const b = el('button', 'q-pick'); b.type = 'button'; b.setAttribute('aria-label', `לבקש את ${s.items[k].name}, מהרביעייה ${s.title}`);
      b.appendChild(C.card(s, k, no));
      b.addEventListener('click', () => {
        const ok = s === zoo;
        $('demoMsg').textContent = ok ? Q.demo.ok : Q.demo.no; $('demoMsg').className = 'demo-msg ' + (ok ? 'ok' : 'no');
        if (!ok) { b.classList.remove('miss'); void b.offsetWidth; b.classList.add('miss'); return; }
        gap.replaceWith(b.firstChild); hand.classList.add('is-full'); offer.querySelectorAll('button').forEach((x) => { x.disabled = true; });
        b.remove();
      });
      offer.appendChild(b);
    });
  }
  function start() {
    S.started = true; save();
    $('intro').hidden = $('demo').hidden = true; document.querySelector('.what').hidden = true; $('builder').hidden = false;
    show(S.step >= stepIds.indexOf('done') ? 0 : S.step);
  }
  $('startBtn').addEventListener('click', start); $('startBtn2').addEventListener('click', start);
  $('orgBtn').addEventListener('click', () => { S.who = org() ? 'family' : 'class'; S.step = 0; save(); start(); });
  document.querySelector('.brand').addEventListener('click', (e) => { if (!$('builder').hidden) { e.preventDefault(); $('intro').hidden = $('demo').hidden = false; document.querySelector('.what').hidden = false; $('builder').hidden = true; hero(); window.scrollTo({ top: 0 }); } });

  hero(); demo();
  if (S.started && S.people.length) $('startBtn').textContent = 'להמשיך מאיפה שעצרתם';
  Promise.all(S.people.map((p) => tx('readonly', (s) => s.get(p.id)).then((b) => { if (b) setPhoto(p.id, b); }))
    .concat(tx('readonly', (s) => s.get('logo')).then((b) => { if (b) { logoBlob = b; logoUrl = URL.createObjectURL(b); } })))
    .then(() => { if (m && Q.who[m] && m !== 'family') start(); });
})();
