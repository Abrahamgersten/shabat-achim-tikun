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
    famName: '', email: '', phone: '', started: false, who: 'family', school: '', cls: '', consent: false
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

  // ---------- family / class / school ----------
  const org = () => S.who !== 'family';
  const maxPics = () => (org() ? C.maxPhotosOrg : C.maxPhotos);
  const orgName = () => [S.school.trim(), S.who === 'class' && S.cls.trim() ? 'כיתה ' + S.cls.trim().replace(/^כיתה\s+/, '') : ''].filter(Boolean).join(' · ');
  const orgShort = () => (S.who === 'class' && S.cls.trim() ? 'כיתה ' + S.cls.trim().replace(/^כיתה\s+/, '') : S.school.trim());
  const noSyms = () => photos.filter((p) => !p.loading).length > C.maxPhotos && org();
  const qCats = () => (org() ? C.orgCats : C.questionCats);
  const qBase = () => (org() ? C.orgQuestions : C.questions);
  function applyWho() {
    const W = C.who[S.who] || C.who.family;
    $('whoSeg').querySelectorAll('button').forEach((b) => { const on = b.dataset.who === S.who; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
    $('orgFields').hidden = !org();
    $('clsField').hidden = S.who !== 'class';
    $('schoolName').value = S.school; $('clsName').value = S.cls;
    $('photosH').textContent = W.photosH; $('photosLead').textContent = W.photosLead;
    $('titleHint').textContent = W.titleHint; $('contactLabel').textContent = W.contact;
    $('priceTag2').textContent = org() ? '' : C.price + ' ₪';
    $('payNote').textContent = org() ? C.orgPayNote : C.payNote;
    $('consentRow').hidden = !org(); $('consentText').textContent = C.consent; $('consent').checked = S.consent;
    // for a school the logo upload comes first
    const row = document.querySelector('.logo-row'), grid = $('logoGrid');
    if (org()) grid.parentNode.insertBefore(row, grid); else grid.parentNode.appendChild(row);
  }
  function setWho(w) {
    if (w === S.who) return;
    const was = org();
    S.who = w;
    if (was !== org()) S.qSel = qBase().slice(0, C.pick);
    save(); applyWho();
    if (stepIds[S.step] !== 'theme') show(S.step);
  }
  function initWho() {
    Object.keys(C.who).forEach((k) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'seg-btn'; b.dataset.who = k; b.textContent = C.who[k].label;
      b.addEventListener('click', () => setWho(k));
      $('whoSeg').appendChild(b);
    });
    $('schoolName').addEventListener('input', (e) => { S.school = e.target.value; $('schoolErr').hidden = true; save(); });
    $('clsName').addEventListener('input', (e) => { S.cls = e.target.value; save(); });
    $('consent').addEventListener('change', (e) => { S.consent = e.target.checked; $('consentErr').hidden = true; save(); });
    $('orgBtn').addEventListener('click', () => { if (!org()) setWho('class'); S.started = true; S.step = 0; save(); openBuilder(true); });
    $('nextClass').addEventListener('click', () => {
      photos.forEach((p) => db.del(p.id)); photos = [];
      Object.assign(S, { cls: '', backTitle: '', consent: false, step: 0, who: 'class' });
      $('backTitle').value = ''; $('sendMsg').textContent = ''; save(); applyWho(); show(0); window.scrollTo({ top: 0 });
    });
    const m = new URLSearchParams(location.search).get('m');
    if (C.who[m]) setWho(m);
    applyWho();
  }

  // ---------- the 31 pictures of the deck ----------
  function pics() {
    const ready = photos.filter((p) => !p.loading);
    const out = [];
    ready.slice(0, maxPics()).forEach((p) => out.push({ src: p.urls[p.mode] || p.urls.circle, kind: 'photo', id: p.id }));
    let n = 1;
    const fillTheme = (to) => { for (; out.length < to; n++) out.push({ src: themePic(S.theme || 'animals', n), kind: 'theme', n }); };
    if (noSyms()) { fillTheme(31); return out; }
    fillTheme(29);
    out.push({ src: 'themes/sym/q.webp', kind: 'sym', id: 'q' }, { src: 'themes/sym/x.webp', kind: 'sym', id: 'x' });
    return out;
  }
  const colorHex = () => (C.colors.find((c) => c.id === S.color) || C.colors[0]).hex;
  // a logo we made already carries the words, so the title is not written again under it
  const made = () => !!S.logo && S.logoPick >= 0;
  const backTitle = () => (made() ? '' : S.backTitle.trim() || (org() && orgShort()) || C.name);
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
    $('who').hidden = stepIds[S.step] !== 'theme';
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
    if (stepIds[S.step] === 'theme' && org() && !S.school.trim()) { $('schoolErr').hidden = false; $('schoolName').focus(); return; }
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
    const n = photos.length, rest = (n > C.maxPhotos && org() ? 31 : 29) - Math.min(n, maxPics());
    const t = THEMES.find((x) => x.id === S.theme);
    $('photoCount').textContent = n ? `${n === 1 ? 'תמונה אחת שלכם' : n + ' תמונות שלכם'}, ועוד ${rest} מהנושא "${t ? t.title : ''}".` : 'עדיין לא הוספתם תמונות.';
    if (noSyms()) $('photoCount').textContent += ' בחפיסה הזו אין סימן שאלה וסימן קריאה.';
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
    const room = maxPics() - photos.length;
    if (files.length > room) $('photoCount').textContent = `אפשר עד ${maxPics()} תמונות. נכנסו ${Math.max(room, 0)} הראשונות.`;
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
    $('logoLabel').textContent = S.logo && !made() ? 'להחליף את הלוגו שהעליתם' : org() ? 'להעלות את הלוגו של בית הספר' : 'להעלות לוגו משלכם';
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
    loadLogos().then(() => window.FamilyLogo.gallery(window.FamilyLogo.words(S.backTitle.trim() || (org() && orgShort()) || C.logoWords).slice(0, 4))).then((items) => {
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

  // 4. questions and missions: the same picker as the family newsletter (coloured topics, every text is a button)
  const QM = {
    q: { tab: 'שאלות', icon: 'themes/sym/q.webp', cats: 'questionCats', base: 'questions', sel: 'qSel', own: 'qOwn', ph: 'שאלה משלכם', add: 'להוסיף שאלה משלכם', mine: 'השאלות שלכם' },
    m: { tab: 'משימות', icon: 'themes/sym/x.webp', cats: 'missionCats', base: 'missions', sel: 'mSel', own: 'mOwn', ph: 'משימה משלכם', add: 'להוסיף משימה משלכם', mine: 'המשימות שלכם' }
  };
  let qmTab = 'q', qmNote = '';
  const qmOpen = { q: 0, m: 0 };
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const tint = (n, g) => { n.style.setProperty('--c', g.c); n.style.setProperty('--cbg', g.bg); return n; };
  const icon = (src, cls) => { const i = el('img', cls); i.src = src; i.alt = ''; return i; };
  function renderQM(focus) {
    const box = $('qm'); box.innerHTML = '';
    const K = QM[qmTab], sel = S[K.sel];
    const again = (f, note) => { qmNote = note || ''; renderQM(f); };

    const tabs = el('div', 'qm-tabs'); tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', 'שאלות או משימות');
    Object.keys(QM).forEach((k) => {
      const t = QM[k], b = el('button', 'qm-tab'); b.type = 'button'; b.dataset.f = 'tab-' + k;
      b.setAttribute('aria-pressed', String(k === qmTab));
      const txt = el('span', 'qm-tab-t');
      txt.append(el('b', '', t.tab), el('small', '', `נבחרו ${S[t.sel].length} מתוך ${C.pick}`));
      b.append(icon(t.icon), txt);
      b.addEventListener('click', () => { qmTab = k; again(b.dataset.f); });
      tabs.appendChild(b);
    });

    const cats = (qmTab === 'q' ? qCats() : C[K.cats]).slice();
    if (S[K.own].length) cats.push({ id: 'own', name: K.mine, icon: 'memo', c: '#1f4d8c', bg: '#e4f4ff', items: S[K.own] });
    const open = Math.min(qmOpen[qmTab], cats.length - 1);
    const grid = el('div', 'qp-cats'); grid.setAttribute('role', 'group'); grid.setAttribute('aria-label', 'נושאים');
    cats.forEach((g, i) => {
      const b = tint(el('button', 'qp-cat'), g); b.type = 'button'; b.dataset.f = 'cat-' + i;
      b.setAttribute('aria-pressed', String(i === open));
      const n = g.items.filter((t) => sel.includes(t)).length;
      b.append(icon(`assets/fun/${g.icon}.webp`, 'qp-cat-ic'), el('span', 'qp-cat-name', g.name));
      if (n) { const c = el('span', 'qp-cat-n', String(n)); c.title = `נבחרו ${n}`; b.appendChild(c); }
      b.addEventListener('click', () => { qmOpen[qmTab] = i; again(b.dataset.f); });
      grid.appendChild(b);
    });

    const g = cats[open], list = tint(el('div', 'qp-list'), g);
    list.appendChild(el('p', 'qp-list-h', g.name));
    const ul = el('ul', 'qp-qs');
    g.items.forEach((t, i) => {
      const li = el('li'), b = el('button', 'qp-q'); b.type = 'button'; b.dataset.f = 'q-' + i;
      const on = sel.includes(t);
      b.setAttribute('aria-pressed', String(on));
      const tick = el('span', 'qp-tick'); tick.setAttribute('aria-hidden', 'true');
      b.append(tick, el('span', 'qp-q-t', t));
      b.addEventListener('click', () => {
        if (!on && sel.length >= C.pick) return again(b.dataset.f, `כבר בחרתם ${C.pick}. הורידו אחת כדי להוסיף אחרת.`);
        S[K.sel] = on ? sel.filter((x) => x !== t) : sel.concat(t);
        save(); again(b.dataset.f);
      });
      li.appendChild(b); ul.appendChild(li);
    });
    list.appendChild(ul);

    const full = el('p', 'qm-full', qmNote); full.setAttribute('role', 'alert');
    const add = el('form', 'qm-add');
    const inp = el('input'); inp.type = 'text'; inp.maxLength = 90; inp.placeholder = K.ph; inp.setAttribute('aria-label', K.add);
    const btn = el('button', 'btn btn-soft btn-sm', 'הוספה'); btn.type = 'submit';
    add.append(inp, btn);
    add.addEventListener('submit', (e) => {
      e.preventDefault();
      const t = inp.value.trim().replace(/\s+/g, ' ');
      if (!t || S[K.own].includes(t) || (qmTab === 'q' ? qBase() : C[K.base]).includes(t)) return;
      S[K.own] = [t].concat(S[K.own]);
      S[K.sel] = [t].concat(S[K.sel].slice(0, C.pick - 1));
      qmOpen[qmTab] = C[K.cats].length;
      save(); again('q-0');
    });
    const clear = el('button', 'link-btn', 'לבטל את הבחירה ולבחור מחדש'); clear.type = 'button'; clear.hidden = !sel.length;
    clear.addEventListener('click', () => { S[K.sel] = []; save(); again('tab-' + qmTab); });

    box.append(tabs, grid, full, list, add, clear);
    if (focus) { const f = box.querySelector(`[data-f="${focus}"]`); if (f) f.focus({ preventScroll: true }); }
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
    if (view === 'qm' && noSyms()) box.appendChild(el('p', 'lead', 'עם יותר מ-29 תמונות אין בחפיסה כרטיסי שאלה ומשימה.'));
    if (view === 'qm' && !noSyms()) {
      fill(S.qSel, qBase()).map((t) => ['q', t]).concat(fill(S.mSel, C.missions).map((t) => ['x', t])).forEach(([k, t], i) => {
        const el = document.createElement('div'); el.className = 'pg-qm';
        el.innerHTML = '<img alt=""><p></p>';
        el.querySelector('img').src = `themes/sym/${k}.webp`;
        el.querySelector('p').textContent = t;
        add(el, i);
      });
    }
    $('famName').value = S.famName || (org() ? '' : S.backTitle.replace(/^משפחת\s+/, ''));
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
    if (org() && !S.school.trim()) { show(0); $('schoolErr').hidden = false; $('schoolName').focus(); return; }
    if (org() && photos.length && !S.consent) { $('consentErr').hidden = false; $('consent').focus(); return; }
    if (photos.some((p) => p.loading)) { msg('עוד רגע, התמונות עדיין נגזרות.', true); return; }
    const btn = $('orderBtn'); btn.disabled = true;
    try {
      const P = pics();
      const own = photos.filter((p) => !p.loading).slice(0, maxPics());
      const data = {
        family: org() ? orgName() : fam, who: S.who, contact: fam, school: S.school.trim(), cls: S.cls.trim(), consent: S.consent, email, phone, theme: S.theme, seed: S.seed,
        back: { color: colorHex(), title: backTitle(), style: S.style, made: made() },
        questions: noSyms() ? [] : fill(S.qSel, qBase()), missions: noSyms() ? [] : fill(S.mSel, C.missions),
        pics: P.map((p) => (p.kind === 'photo' ? { kind: 'photo', i: own.findIndex((x) => x.id === p.id) } : p.kind === 'theme' ? { kind: 'theme', theme: S.theme, n: p.n } : { kind: 'sym', id: p.id })),
        price: org() ? null : C.price, ua: navigator.userAgent.slice(0, 160)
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
      $('doneText').textContent = `מספר ההזמנה שלכם: ${done.no}. ${org() ? C.orgPayNote : C.payNote}`;
      $('nextClass').hidden = !org();
      onlineLink(done.code);
      document.querySelectorAll('.step').forEach((el) => { el.hidden = el.dataset.step !== 'done'; });
      $('nav').hidden = true;
      window.scrollTo({ top: 0 });
    } catch (err) {
      msg('ההזמנה לא נשלחה. בדקו את החיבור ונסו שוב.', true);
      console.error(err);
    } finally { btn.disabled = false; }
  });
  // the online game of their own cards, ready the moment the order is in (1.1.2027)
  function onlineLink(c) {
    $('onlineBox').hidden = !c;
    if (!c) return;
    const url = new URL('../m/?' + c, location.href.split('?')[0]).toString();
    $('playNow').href = url;
    $('playSend').href = 'https://wa.me/?text=' + encodeURIComponent('בואו נשחק "מה משותף?" ' + url);
    $('playCopy').onclick = () => navigator.clipboard.writeText(url).then(() => { $('playCopy').textContent = 'הועתק'; });
  }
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
    initWho();
    if (S.started) $('startBtn').textContent = 'להמשיך מאיפה שעצרתם';
  });
})();
