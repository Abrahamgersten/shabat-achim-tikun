// app.js: the builder (theme, photos, card back, questions and missions, preview, order).
// Texts and lists come from config.js; the deck from deck.js; photo cutting from cutout.js.
(function () {
  'use strict';
  const C = window.GAME_CONFIG, D = window.PairsDeck, $ = (id) => document.getElementById(id);
  const THEMES = [];                     // filled from themes/themes.json
  const LS = 'pairsGame.v1';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad = (n) => String(n).padStart(2, '0');
  const themePic = (t, n) => `themes/${t}/${pad(n)}.webp`;

  // ---------- state (small things in localStorage, photos in IndexedDB) ----------
  const S = Object.assign({
    step: 0, theme: '', backTitle: '', color: C.colors[0].id, logo: '', style: 'color', logoPick: -1, seed: Math.floor(Math.random() * 1e9),
    qSel: C.questions.slice(0, C.pick), mSel: C.missions.slice(0, C.pick), qOwn: [], mOwn: [],
    famName: '', email: '', phone: '', started: false
  }, (() => { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch (e) { return {}; } })());
  const save = () => { try { localStorage.setItem(LS, JSON.stringify(Object.assign({}, S, { photos: undefined }))); } catch (e) { /* full */ } };
  let photos = [];                       // { id, mode:'cut'|'circle', blobs:{cut,circle}, urls:{cut,circle}, loading }

  const db = (() => {
    let p = null;
    const open = () => p || (p = new Promise((ok, no) => {
      const r = indexedDB.open('pairsGame', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'id' });
      r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
    }));
    const tx = (mode, fn) => open().then((d) => new Promise((ok, no) => {
      const t = d.transaction('photos', mode); const res = fn(t.objectStore('photos'));
      t.oncomplete = () => ok(res && res.result); t.onerror = () => no(t.error);
    }));
    return {
      all: () => tx('readonly', (s) => s.getAll()).catch(() => []),
      put: (v) => tx('readwrite', (s) => s.put(v)).catch(() => {}),
      del: (id) => tx('readwrite', (s) => s.delete(id)).catch(() => {})
    };
  })();

  // ---------- the 31 pictures of the deck ----------
  function pics() {
    const ready = photos.filter((p) => !p.loading);
    const out = [];
    ready.slice(0, C.maxPhotos).forEach((p) => out.push({ src: p.urls[p.mode] || p.urls.circle, kind: 'photo', id: p.id }));
    for (let n = 1; out.length < 29; n++) out.push({ src: themePic(S.theme || 'animals', n), kind: 'theme', n });
    out.push({ src: 'themes/sym/q.webp', kind: 'sym', id: 'q' }, { src: 'themes/sym/x.webp', kind: 'sym', id: 'x' });
    return out;
  }
  const colorHex = () => (C.colors.find((c) => c.id === S.color) || C.colors[0]).hex;
  // a logo we made already carries the words, so the title is not written again under it
  const made = () => !!S.logo && S.logoPick >= 0;
  const backTitle = () => (made() ? '' : S.backTitle.trim() || C.name);
  const tiles = () => pics().slice(0, 12).map((p) => p.src);
  const backOpt = () => ({ color: colorHex(), logo: S.logo, made: made(), title: backTitle(), sub: '?', style: S.style, tiles: tiles() });

  // ---------- opening: the fan of cards and the "what is common" demo ----------
  function intro() {
    $('heroTitle').innerHTML = '';
    $('heroTitle').append(C.hero.title + ' ');
    const mark = document.createElement('span'); mark.className = 'mark'; mark.textContent = C.hero.mark;
    $('heroTitle').append(mark);
    $('heroSub').textContent = C.hero.sub;
    $('startBtn').textContent = C.hero.cta;
    $('startBtn2').textContent = C.hero.cta;
    $('priceTag').textContent = C.price + ' ₪';
    $('priceTag2').textContent = C.price + ' ₪';
    $('payNote').textContent = C.payNote;

    const demoPics = Array.from({ length: 29 }, (_, i) => ({ src: themePic('animals', i + 1), kind: 'theme' }))
      .concat([{ src: 'themes/sym/q.webp', kind: 'sym' }, { src: 'themes/sym/x.webp', kind: 'sym' }]);
    const deck = D.build(11);
    const fan = $('heroFan');
    [deck[2], deck[5], deck[9]].forEach((c) => fan.appendChild(D.front(c, demoPics)));
    fan.appendChild(D.back({ color: C.colors[0].hex, title: C.name, sub: '?' }));

    $('demoTitle').textContent = C.demo.title;
    $('demoAsk').textContent = C.demo.ask;
    const a = deck[0], b = deck[1];
    const common = a.find((p) => b.some((q) => q.s === p.s)).s;
    const box = $('demoCards');
    [a, b].forEach((c) => box.appendChild(D.front(c, demoPics)));
    box.querySelectorAll('.pg-pic').forEach((img) => {
      img.setAttribute('role', 'button');
      img.tabIndex = 0;
      img.setAttribute('aria-label', 'תמונה בקלף');
      const pick = () => {
        const msg = $('demoMsg');
        if (+img.dataset.s === common) {
          box.querySelectorAll(`.pg-pic[data-s="${common}"]`).forEach((x) => x.classList.add('found'));
          msg.textContent = C.demo.right; msg.className = 'demo-msg ok';
        } else {
          img.classList.remove('miss'); void img.offsetWidth; img.classList.add('miss');
          msg.textContent = C.demo.wrong; msg.className = 'demo-msg no';
        }
      };
      img.addEventListener('click', pick);
      img.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    });
    const start = () => { S.started = true; save(); openBuilder(true); };
    $('startBtn').addEventListener('click', start);
    $('startBtn2').addEventListener('click', start);
  }

  // ---------- steps ----------
  const stepIds = C.steps.map((s) => s.id);
  function openBuilder(scroll) {
    $('builder').hidden = false;
    $('intro').hidden = $('demo').hidden = document.querySelector('.what').hidden = true;
    show(S.step);
    if (scroll) window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }
  function progress() {
    const ol = $('progress'); ol.innerHTML = '';
    C.steps.forEach((s, i) => {
      const li = document.createElement('li');
      li.textContent = s.label;
      if (i === S.step) { li.className = 'is-on'; li.setAttribute('aria-current', 'step'); }
      else if (i < S.step) li.className = 'is-done';
      ol.appendChild(li);
    });
  }
  function show(i) {
    S.step = Math.max(0, Math.min(i, stepIds.length - 1)); save();
    document.querySelectorAll('.step').forEach((el) => { el.hidden = el.dataset.step !== stepIds[S.step]; });
    progress();
    $('prevBtn').style.visibility = S.step === 0 ? 'hidden' : 'visible';
    $('nextBtn').hidden = ['preview', 'done'].includes(stepIds[S.step]);
    document.querySelector('.nav').hidden = stepIds[S.step] === 'done';
    const id = stepIds[S.step];
    if (id === 'theme') renderThemes();
    if (id === 'photos') renderPhotos();
    if (id === 'back') renderBack();
    if (id === 'cards') renderQM();
    if (id === 'preview') renderDeck();
    $('nextBtn').disabled = id === 'theme' && !S.theme;
  }
  $('prevBtn').addEventListener('click', () => { show(S.step - 1); window.scrollTo({ top: 0 }); });
  $('nextBtn').addEventListener('click', () => {
    if (stepIds[S.step] === 'photos' && photos.some((p) => p.loading)) {
      $('photoCount').textContent = 'עוד רגע, התמונות עדיין נגזרות.';
      return;
    }
    show(S.step + 1); window.scrollTo({ top: 0 });
  });

  // 1. theme
  function renderThemes() {
    const box = $('themes');
    if (!box.children.length) {
      THEMES.forEach((t) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'theme'; b.setAttribute('role', 'radio'); b.dataset.t = t.id;
        const m = document.createElement('div'); m.className = 'theme-mosaic';
        for (let n = 1; n <= 9; n++) { const im = document.createElement('img'); im.src = themePic(t.id, n); im.alt = ''; im.loading = 'lazy'; m.appendChild(im); }
        const name = document.createElement('span'); name.className = 'theme-name'; name.textContent = t.title;
        b.append(m, name);
        b.addEventListener('click', () => { S.theme = t.id; save(); renderThemes(); $('nextBtn').disabled = false; });
        box.appendChild(b);
      });
    }
    box.querySelectorAll('.theme').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.t === S.theme)));
  }

  // 2. photos
  function renderTips() {
    const box = $('tips'); if (box.children.length) return;
    const imgs = ['assets/tip-face.jpg', 'assets/tip-cut.webp', 'assets/tip-group.webp'];
    C.photoTips.forEach((t, i) => {
      const d = document.createElement('div'); d.className = 'tip ' + (t.ok ? 'ok' : 'no');
      const im = document.createElement('img'); im.src = imgs[i]; im.alt = ''; im.loading = 'lazy';
      const p = document.createElement('span');
      const mark = document.createElement('b'); mark.textContent = t.ok ? '✓ ' : '✗ ';
      p.append(mark, t.text);
      d.append(im, p); box.appendChild(d);
    });
  }
  function countText() {
    const n = photos.length, rest = 29 - Math.min(n, C.maxPhotos);
    const t = THEMES.find((x) => x.id === S.theme);
    $('photoCount').textContent = n ? `${n === 1 ? 'תמונה אחת שלכם' : n + ' תמונות שלכם'}, ועוד ${rest} מהנושא "${t ? t.title : ''}".` : 'עדיין לא הוספתם תמונות.';
  }
  function renderPhotos() {
    renderTips();
    const ul = $('photos'); ul.innerHTML = '';
    photos.forEach((p) => {
      const li = document.createElement('li'); li.className = 'photo';
      const v = document.createElement('div'); v.className = 'photo-view' + (p.loading ? ' loading' : '');
      const im = document.createElement('img');
      im.src = p.loading ? p.raw : p.urls[p.mode]; im.alt = p.loading ? '' : 'התמונה כפי שתופיע בקלף';
      if (im.src) v.appendChild(im);
      li.appendChild(v);
      if (!p.loading) {
        const modes = document.createElement('div'); modes.className = 'photo-modes';
        [['cut', 'בלי רקע'], ['circle', 'בעיגול']].forEach(([m, label]) => {
          const b = document.createElement('button'); b.type = 'button'; b.textContent = label;
          b.setAttribute('aria-pressed', String(p.mode === m));
          if (m === 'cut' && !p.urls.cut) { b.disabled = true; b.title = 'לא הצלחנו לגזור את הרקע בתמונה הזו'; }
          b.addEventListener('click', () => { p.mode = m; db.put(rec(p)); renderPhotos(); });
          modes.appendChild(b);
        });
        li.appendChild(modes);
      }
      const foot = document.createElement('div'); foot.className = 'photo-foot';
      // the first photo also waits for the cutout model to download (about half a minute on a phone line)
      const now = photos.find((x) => x.loading), firstEver = !photos.some((x) => !x.loading);
      const st = document.createElement('span'); st.className = 'photo-status';
      st.textContent = !p.loading ? (p.urls.cut ? '' : 'נשאר בעיגול')
        : p !== now ? 'מחכה בתור.' : firstEver ? 'גוזרים את הרקע. בפעם הראשונה עד חצי דקה.' : 'גוזרים את הרקע.';
      const del = document.createElement('button'); del.type = 'button'; del.className = 'link-btn'; del.textContent = 'הסרה';
      del.addEventListener('click', () => { photos = photos.filter((x) => x !== p); db.del(p.id); renderPhotos(); });
      foot.append(st, del); li.appendChild(foot);
      ul.appendChild(li);
    });
    countText();
  }
  const rec = (p) => ({ id: p.id, mode: p.mode, cut: p.blobs.cut, circle: p.blobs.circle, at: p.at });
  const withUrls = (p) => { p.urls = { circle: URL.createObjectURL(p.blobs.circle), cut: p.blobs.cut ? URL.createObjectURL(p.blobs.cut) : '' }; return p; };
  let queue = Promise.resolve();
  // the cutout model starts downloading while the family is still picking photos in the file dialog
  document.querySelector('label[for="photoInput"]').addEventListener('click', () => window.PairsCutout.load().catch(() => {}));
  $('photoInput').addEventListener('change', (e) => {
    const files = Array.from(e.target.files || []).filter((f) => /^image\//.test(f.type));
    e.target.value = '';
    const room = C.maxPhotos - photos.length;
    if (files.length > room) $('photoCount').textContent = `אפשר עד ${C.maxPhotos} תמונות. נכנסו ${Math.max(room, 0)} הראשונות.`;
    files.slice(0, Math.max(room, 0)).forEach((f) => {
      const p = { id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), mode: 'cut', loading: true, at: Date.now(), urls: {}, blobs: {}, raw: URL.createObjectURL(f) };
      photos.push(p);
      queue = queue.then(() => window.PairsCutout.make(f)).then((r) => {
        p.blobs = { circle: r.circle, cut: r.cut }; p.mode = r.cut ? 'cut' : 'circle'; p.loading = false;
        URL.revokeObjectURL(p.raw); p.raw = '';
        if (!photos.includes(p)) return;      // removed while it was being cut
        withUrls(p); db.put(rec(p));
      }).catch(() => { photos = photos.filter((x) => x !== p); $('photoCount').textContent = 'תמונה אחת לא נפתחה. אפשר לנסות אחרת.'; })
        .then(() => { if (stepIds[S.step] === 'photos') renderPhotos(); });
    });
    renderPhotos();
  });

  // 3. back
  function renderBack() {
    if (!$('swatches').children.length) {
      C.colors.forEach((c) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'swatch'; b.style.background = c.hex;
        b.setAttribute('role', 'radio'); b.setAttribute('aria-label', c.label); b.dataset.c = c.id;
        b.addEventListener('click', () => { S.color = c.id; save(); renderBack(); });
        $('swatches').appendChild(b);
      });
      $('swatches').setAttribute('role', 'radiogroup');
      $('backTitle').value = S.backTitle;
      $('backTitle').addEventListener('input', (e) => {
        S.backTitle = e.target.value; save(); drawBack();
        clearTimeout(logoTimer); logoTimer = setTimeout(renderLogos, 450);
      });
      let group = '';
      const order = C.backGroups.map((g) => g.id);
      C.backStyles.slice().sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group)).forEach((st) => {
        if (st.group !== group) {
          group = st.group;
          const head = document.createElement('p'); head.className = 'style-group';
          head.textContent = C.backGroups.find((g) => g.id === group).label;
          $('styles').appendChild(head);
        }
        const b = document.createElement('button'); b.type = 'button'; b.className = 'style-opt';
        b.setAttribute('role', 'radio'); b.dataset.st = st.id;
        const face = document.createElement('span'); face.className = 'style-face';
        const name = document.createElement('span'); name.textContent = st.label;
        b.append(face, name);
        b.addEventListener('click', () => { S.style = st.id; save(); renderBack(); });
        $('styles').appendChild(b);
      });
    }
    $('swatches').querySelectorAll('.swatch').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.c === S.color)));
    $('logoRemove').hidden = !S.logo;
    $('logoLabel').textContent = S.logo && !made() ? 'להחליף את הלוגו שהעליתם' : 'להעלות לוגו משלכם';
    $('styles').querySelectorAll('.style-opt').forEach((b) => {
      b.setAttribute('aria-checked', String(b.dataset.st === S.style));
      const face = b.firstChild; face.innerHTML = '';
      face.appendChild(D.back({ color: colorHex(), style: b.dataset.st, tiles: tiles() }));
    });
    drawBack();
    renderLogos();
  }
  // the same logo makers as the family newsletter (copied by Tools/pairs_game/backs_make.py), loaded on first use
  let logoTimer = 0, logoLib = null, logoRun = 0;
  const addScript = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.body.appendChild(s); });
  const loadLogos = () => logoLib || (logoLib = addScript('js/logo_wow.js?v=1').then(() => addScript('js/logo_photo.js?v=1')).then(() => addScript('js/logo.js?v=1'))
    .catch((e) => { logoLib = null; throw e; }));
  function small(cnv) {
    const c = document.createElement('canvas'); c.width = c.height = 520;
    c.getContext('2d').drawImage(cnv, 0, 0, 520, 520);
    return c.toDataURL('image/png');
  }
  function renderLogos() {
    const run = ++logoRun, grid = $('logoGrid');
    if (!grid.children.length) $('logoStatus').textContent = 'מעצבים לכם לוגואים...';
    loadLogos().then(() => window.FamilyLogo.gallery(window.FamilyLogo.words(S.backTitle.trim() || C.logoWords).slice(0, 4))).then((items) => {
      if (run !== logoRun) return;
      $('logoStatus').textContent = '';
      grid.innerHTML = '';
      items.forEach((it, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'logo-opt';
        b.setAttribute('aria-pressed', String(S.logoPick === i)); b.setAttribute('aria-label', 'לוגו: ' + it.name);
        const im = document.createElement('img'); im.src = small(it.canvas); im.alt = '';
        b.appendChild(im);
        b.addEventListener('click', () => { S.logoPick = i; S.logo = im.src; save(); renderBack(); });
        grid.appendChild(b);
        if (S.logoPick === i && S.logo !== im.src) { S.logo = im.src; save(); drawBack(); }
      });
    }).catch((e) => { console.error(e); if (run === logoRun) $('logoStatus').textContent = 'הלוגואים לא נטענו. בדקו את החיבור ונסו שוב.'; });
  }
  function drawBack() {
    const box = $('backPreview'); box.innerHTML = '';
    const deck = D.build(S.seed, (s) => pics()[s].kind === 'photo');
    box.appendChild(D.front(deck[0], pics()));
    box.appendChild(D.back(backOpt()));
  }
  $('logoInput').addEventListener('change', async (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = '';
    if (!f) return;
    const bmp = await createImageBitmap(f).catch(() => null);
    if (!bmp) return;
    const k = Math.min(1, 600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    S.logo = c.toDataURL('image/png'); S.logoPick = -1; save(); renderBack();
  });
  $('logoRemove').addEventListener('click', () => { S.logo = ''; S.logoPick = -1; save(); renderBack(); });

  // 4. questions and missions
  function renderQM() {
    qmCol($('qCol'), 'q', 'שאלות', 'themes/sym/q.webp', C.questions, 'qSel', 'qOwn');
    qmCol($('mCol'), 'm', 'משימות', 'themes/sym/x.webp', C.missions, 'mSel', 'mOwn');
  }
  function qmCol(box, k, title, icon, base, selKey, ownKey) {
    box.innerHTML = '';
    const head = document.createElement('div'); head.className = 'qm-head';
    const im = document.createElement('img'); im.src = icon; im.alt = '';
    const h = document.createElement('h3'); h.textContent = title;
    const cnt = document.createElement('span'); cnt.className = 'qm-count'; cnt.textContent = `נבחרו ${S[selKey].length} מתוך ${C.pick}`;
    head.append(im, h, cnt);
    const ul = document.createElement('ul'); ul.className = 'qm-list';
    const full = document.createElement('p'); full.className = 'qm-full'; full.setAttribute('aria-live', 'polite');
    S[ownKey].concat(base).forEach((t) => {
      const li = document.createElement('li'); li.className = 'qm-item' + (S[ownKey].includes(t) ? ' own' : '');
      const lab = document.createElement('label');
      const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = S[selKey].includes(t);
      cb.addEventListener('change', () => {
        if (cb.checked && S[selKey].length >= C.pick) { cb.checked = false; full.textContent = `כבר בחרתם ${C.pick}. הורידו אחת כדי להוסיף אחרת.`; return; }
        S[selKey] = cb.checked ? S[selKey].concat(t) : S[selKey].filter((x) => x !== t);
        full.textContent = ''; cnt.textContent = `נבחרו ${S[selKey].length} מתוך ${C.pick}`; save();
      });
      const sp = document.createElement('span'); sp.textContent = t;
      lab.append(cb, sp); li.appendChild(lab); ul.appendChild(li);
    });
    const add = document.createElement('form'); add.className = 'qm-add';
    const inp = document.createElement('input'); inp.type = 'text'; inp.maxLength = 90;
    inp.placeholder = k === 'q' ? 'שאלה משלכם' : 'משימה משלכם';
    inp.setAttribute('aria-label', k === 'q' ? 'להוסיף שאלה משלכם' : 'להוסיף משימה משלכם');
    const btn = document.createElement('button'); btn.type = 'submit'; btn.className = 'btn btn-soft btn-sm'; btn.textContent = 'הוספה';
    add.append(inp, btn);
    add.addEventListener('submit', (e) => {
      e.preventDefault();
      const t = inp.value.trim().replace(/\s+/g, ' ');
      if (!t || S[ownKey].includes(t) || base.includes(t)) return;
      S[ownKey] = [t].concat(S[ownKey]);
      if (S[selKey].length >= C.pick) S[selKey] = S[selKey].slice(0, C.pick - 1);
      S[selKey] = [t].concat(S[selKey]);
      save(); qmCol(box, k, title, icon, base, selKey, ownKey);
    });
    box.append(head, ul, full, add);
  }
  // what goes into the file: the family's choice, filled up to 15 from our list (in its order)
  const fill = (sel, base) => sel.concat(base.filter((t) => !sel.includes(t))).slice(0, C.pick);

  // 5. preview + order
  let view = 'front';
  document.querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => {
    view = b.dataset.view;
    document.querySelectorAll('.seg-btn').forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
    renderDeck();
  }));
  $('reshuffle').addEventListener('click', () => { S.seed = Math.floor(Math.random() * 1e9); save(); renderDeck(); });
  function renderDeck() {
    const box = $('deck'); box.innerHTML = '';
    const P = pics();
    const deck = D.build(S.seed, (s) => P[s].kind === 'photo');
    const add = (el, i) => { el.style.setProperty('--i', i); box.appendChild(el); };
    if (view === 'front') deck.forEach((c, i) => add(D.front(c, P), i));
    if (view === 'back') { const o = backOpt(); deck.forEach((c, i) => add(D.back(o), i)); }
    if (view === 'qm') {
      fill(S.qSel, C.questions).map((t) => ['q', t]).concat(fill(S.mSel, C.missions).map((t) => ['x', t])).forEach(([k, t], i) => {
        const el = document.createElement('div'); el.className = 'pg-qm';
        el.innerHTML = '<img alt=""><p></p>';
        el.querySelector('img').src = `themes/sym/${k}.webp`;
        el.querySelector('p').textContent = t;
        add(el, i);
      });
    }
    $('famName').value = S.famName || (S.backTitle.replace(/^משפחת\s+/, '') ? S.backTitle.replace(/^משפחת\s+/, '') : '');
    $('email').value = S.email; $('phone').value = S.phone;
  }
  ['famName', 'email', 'phone'].forEach((id) => $(id).addEventListener('input', (e) => { S[id] = e.target.value; save(); }));

  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  $('orderForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fam = $('famName').value.trim(), email = $('email').value.trim(), phone = $('phone').value.replace(/[^\d+]/g, '');
    [['famName', 'famErr', !!fam], ['email', 'emailErr', EMAIL.test(email)], ['phone', 'phoneErr', phone.length >= 9]].forEach(([f, e, ok]) => {
      $(e).hidden = ok; $(f).setAttribute('aria-invalid', String(!ok)); $(f).setAttribute('aria-describedby', e);
    });
    if (!fam) return $('famName').focus();
    if (!EMAIL.test(email)) return $('email').focus();
    if (phone.length < 9) return $('phone').focus();
    if (photos.some((p) => p.loading)) { msg('עוד רגע, התמונות עדיין נגזרות.', true); return; }
    const btn = $('orderBtn'); btn.disabled = true;
    try {
      const P = pics();
      const own = photos.filter((p) => !p.loading).slice(0, C.maxPhotos);
      const data = {
        family: fam, email, phone, theme: S.theme, seed: S.seed,
        back: { color: colorHex(), title: backTitle(), style: S.style, made: made() },
        questions: fill(S.qSel, C.questions), missions: fill(S.mSel, C.missions),
        pics: P.map((p) => (p.kind === 'photo' ? { kind: 'photo', i: own.findIndex((x) => x.id === p.id) } : p.kind === 'theme' ? { kind: 'theme', theme: S.theme, n: p.n } : { kind: 'sym', id: p.id })),
        price: C.price, ua: navigator.userAgent.slice(0, 160)
      };
      msg('שולחים את ההזמנה...');
      const fd = new FormData(); fd.append('action', 'start'); fd.append('data', JSON.stringify(data));
      if (S.logo) fd.append('logo', await (await fetch(S.logo)).blob(), 'logo.png');
      const start = await post(fd);
      for (let i = 0; i < own.length; i++) {
        msg(`מעלים את התמונות שלכם (${i + 1} מתוך ${own.length})...`);
        const b = own[i].mode === 'cut' && own[i].blobs.cut ? own[i].blobs.cut : own[i].blobs.circle;
        const f = new FormData(); f.append('action', 'photo'); f.append('token', start.token); f.append('i', String(i));
        f.append('file', b, `p${i}.${b.type === 'image/webp' ? 'webp' : 'png'}`);
        await post(f);
      }
      const fin = new FormData(); fin.append('action', 'finish'); fin.append('token', start.token);
      const done = await post(fin);
      S.lastOrder = done.no; save();
      $('doneText').textContent = `מספר ההזמנה שלכם: ${done.no}. ${C.payNote}`;
      document.querySelectorAll('.step').forEach((el) => { el.hidden = el.dataset.step !== 'done'; });
      $('nav').hidden = true;
      window.scrollTo({ top: 0 });
    } catch (err) {
      msg('ההזמנה לא נשלחה. בדקו את החיבור ונסו שוב.', true);
      console.error(err);
    } finally { btn.disabled = false; }
  });
  const msg = (t, bad) => { $('sendMsg').textContent = t; $('sendMsg').className = 'send-msg' + (bad ? ' no' : ''); };
  async function post(fd) {
    const r = await fetch(C.endpoint, { method: 'POST', body: fd });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ok) throw new Error(j.error || r.status);
    return j;
  }

  // ---------- start ----------
  Promise.all([
    fetch('themes/themes.json').then((r) => r.json()).then((m) => THEMES.push(...m.themes)),
    db.all().then((list) => { photos = list.sort((a, b) => a.at - b.at).map((r) => withUrls({ id: r.id, mode: r.mode, at: r.at, blobs: { cut: r.cut, circle: r.circle } })); })
  ]).then(() => {
    intro();
    if (S.started) $('startBtn').textContent = 'להמשיך מאיפה שעצרתם';
  });
})();
