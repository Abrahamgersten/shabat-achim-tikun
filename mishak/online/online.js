// online.js: "מה משותף?" played from two phones or more (31.12).
// Fairness on slow or stuck connections: every phone times itself, from the moment the cards appeared ON ITS SCREEN
// to the finger touching it (event.timeStamp, so a busy phone does not add to it). The network is not in the number.
// The room's creator decides a round only after every player either sent a time or reported that they had not
// pressed by then. Messages carry the whole state and repeat every 0.6s, so a lost one is simply sent again.
(function () {
  'use strict';
  const D = window.PairsDeck, C = window.GAME_CONFIG;
  const URL_ = 'https://nuadpewhrhpdgznbbqbs.supabase.co', KEY = 'sb_publishable_AcpmlZnxKM4yJxr1OsoSjw_CG6Kt2pz';
  const ROUNDS = 15, BEAT = 600, QUIET = 6000, GIVE_UP = 20000;
  const app = document.getElementById('app'), over = document.getElementById('over');
  const q = new URLSearchParams(location.search);
  // a family's own game: the short code of their order (m/?1a2b3c4d), or an older long ?d= link
  const code = (location.search.match(/^\?([0-9a-f]{8})(&|$)/) || [])[1] || '';
  const hash = (t) => { let h = 5381; for (const c of t) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
  // everyone who opens the same family link lands in the same room; a theme game gets a room written into its address
  let room = (q.get('r') || (code ? 'g' + code : q.get('d') ? 'd' + hash(q.get('d').split('?')[0]) : '')).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12);
  if (!room) {
    room = Math.random().toString(36).slice(2, 7);
    const u = new URL(location.href); u.searchParams.set('r', room); history.replaceState(null, '', u.toString());
  }
  const me = localStorage.getItem('pg-id') || Math.random().toString(36).slice(2, 10);
  localStorage.setItem('pg-id', me);
  let name = localStorage.getItem('pg-name') || '';
  let deckData = null, deck = null, chan = null, sb = null, live = false, heardAt = 0, deadSince = Date.now(), beatAt = 0;
  let G = null;                       // the game as the host tells it
  let P = {};                         // host: what every player last reported
  const mine = { key: '', round: 0, ready: 0, t0: 0, tap: null, lock: 0, next: 0 };
  let drawn = '', counting = '';
  // one deal = these two cards in this round. Two phones that were cut off from each other can both be at "round 1"
  // with different cards, so a round number alone never says that a screen is up to date (1.1.2027)
  const dealKey = () => G.game + '.' + G.round + '.' + (G.cards || []).join('-');
  // nobody "created" the room: whoever is in it holds it, and it passes on if that phone goes quiet
  const isHost = () => !!G && G.host === me;

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (text, cls, fn) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; };
  const words = (tag, text, cls) => { const h = el(tag, cls); text.split(' ').forEach((w, i) => { const s = el('span', '', w); s.style.setProperty('--i', i); h.append(s, ' '); }); return h; };

  // ---- sound (made here, no files) ----
  let ac = null;
  function tone(f, at, len, type) {
    if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.type = type || 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
  }
  const wake = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) { ac = null; } };
  const sWin = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.3));
  const sNo = () => { tone(180, 0, 0.18, 'square'); tone(140, 0.12, 0.22, 'square'); };
  function confetti() {
    const cols = ['#ffd43b', '#51cf66', '#4dabf7', '#ff6b6b', '#e599f7'];
    for (let i = 0; i < 70; i++) {
      const b = el('i', 'bit');
      b.style.cssText = `left:${Math.random() * 100}vw;background:${cols[i % 5]};--dx:${(Math.random() - 0.5) * 200}px;animation-delay:${Math.random() * 0.4}s`;
      document.body.appendChild(b); setTimeout(() => b.remove(), 2600);
    }
  }

  // ---- the deck: a family's own (?d= the file their order made) or a theme (?t=animals) ----
  async function loadDeck() {
    const get = async (url, opt) => {
      const stop = new AbortController(), t = setTimeout(() => stop.abort(), 20000);
      try { const r = await fetch(url, Object.assign({ signal: stop.signal }, opt)); if (!r.ok) throw new Error('deck'); return await r.json(); }
      finally { clearTimeout(t); }
    };
    if (code) {
      const fd = new FormData(); fd.append('action', 'deck'); fd.append('code', code);
      deckData = await get(C.endpoint, { method: 'POST', body: fd });
    } else if (q.get('d')) {
      deckData = await get(q.get('d'));
    } else {
      const t = /^[a-z]+$/.test(q.get('t') || '') ? q.get('t') : 'animals';
      deckData = {
        pics: Array.from({ length: 29 }, (_, i) => ({ src: `../themes/${t}/${String(i + 1).padStart(2, '0')}.webp`, kind: 'theme' }))
          .concat([{ src: '../themes/sym/q.webp', kind: 'sym' }, { src: '../themes/sym/x.webp', kind: 'sym' }]),
        seed: 7, family: '', questions: C.questions.slice(0, 15), missions: C.missions.slice(0, 15)
      };
    }
    deck = D.build(deckData.seed, (s) => (deckData.pics[s] || {}).kind === 'photo');
  }
  const preload = (cards) => Promise.all(cards.flatMap((c) => deck[c]).map((p) => new Promise((ok) => {
    const i = new Image(); i.onload = ok; i.onerror = () => setTimeout(ok, 1500); i.src = deckData.pics[p.s].src;
  })));
  const common = (a, b) => deck[a].find((p) => deck[b].some((x) => x.s === p.s)).s;

  // ---- network ----
  function connect() {
    sb = window.supabase.createClient(URL_, KEY);
    joinChannel();
    setInterval(beat, BEAT);
    // a phone that went to WhatsApp and came back: listen again before deciding anything
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) return;
      heardAt = Date.now();
      if (!live) joinChannel();
    });
  }
  function joinChannel() {
    if (chan) sb.removeChannel(chan);
    live = false; deadSince = Date.now();
    const c = chan = sb.channel('pairs:' + room, { config: { broadcast: { self: false } } });
    c.on('broadcast', { event: 'me' }, ({ payload }) => { if (c === chan && isHost()) heard(payload); });
    c.on('broadcast', { event: 'game' }, ({ payload }) => {
      // two holders of the room: the later one wins, and in a tie the smaller id
      if (c !== chan || (G && (payload.term < G.term || (payload.term === G.term && payload.host > G.host)))) return;
      G = payload; G.at = Date.now(); heardAt = Date.now(); apply();
    });
    c.subscribe((st) => {
      if (c !== chan) return;
      const was = live; live = st === 'SUBSCRIBED';
      if (live) { heardAt = Date.now(); beat(); } else if (was) deadSince = Date.now();
      draw();
    });
  }
  function takeOver() {
    const now = Date.now();
    if (!G) G = { game: 0, round: 0, phase: 'lobby', players: [], term: 0 };
    G.host = me; G.term += 1; P = {};
    G.players.forEach((p) => { P[p.id] = { at: G.phase === 'lobby' ? now - 22000 : now }; });
  }
  const jitter = Math.random() * 1200;
  const report = () => ({
    id: me, name, key: mine.key, round: mine.round, ready: mine.ready, tap: mine.tap, next: mine.next,
    // "I had not pressed by now": a little behind, so a touch still waiting in the queue is not overtaken
    waited: mine.t0 && mine.tap === null ? Math.max(0, performance.now() - mine.t0 - 300) : 0
  });
  function beat() {
    const now = Date.now();
    if (now - beatAt > 2500) heardAt = now;          // this phone was asleep, so its silence says nothing
    beatAt = now;
    if (!live) { if (now - deadSince > 15000 && !document.hidden) joinChannel(); draw(); return; }
    if (!name) return;
    if (!isHost() && now - heardAt > (G ? 5000 : 2500) + jitter) takeOver();
    if (isHost()) { heard(report()); judge(); chan.send({ type: 'broadcast', event: 'game', payload: G }); apply(); }
    else chan.send({ type: 'broadcast', event: 'me', payload: report() });
  }

  // ---- the host: the only one who changes the game ----
  function heard(r) {
    const known = G.players.find((p) => p.id === r.id);
    if (!known) { if (G.players.length >= 6) return; G.players.push({ id: r.id, name: String(r.name).slice(0, 14), score: 0 }); }
    // what a phone did on other cards says nothing about these ones
    if (G.cards && r.key !== dealKey()) r = Object.assign({}, r, { round: 0, ready: 0, tap: null, waited: 0, next: 0 });
    P[r.id] = Object.assign({ at: Date.now() }, r);
    if (r.next === G.round && G.phase === 'result') deal(G.round + 1);
  }
  function deal(n) {
    if (n > ROUNDS) { G.phase = 'end'; return; }
    G.players.forEach((p) => { p.out = false; });
    G.round = n; G.phase = 'load'; G.cards = [G.order[2 * n - 2], G.order[2 * n - 1]]; G.result = null; G.waiting = '';
    G.since = Date.now();
  }
  function start() {
    G.players = G.players.filter((p) => p.id === me || Date.now() - ((P[p.id] || {}).at || 0) < 8000);
    G.order = D.shuffle(deck.map((_, i) => i), D.rng(Date.now()));
    G.players.forEach((p) => { p.score = 0; });
    G.game += 1; deal(1); beat();
  }
  function judge() {
    const now = Date.now();
    const quiet = (p) => now - ((P[p.id] || {}).at || 0);
    if (G.phase === 'lobby') G.players = G.players.filter((p) => p.id === me || quiet(p) < 30000);
    const inRound = G.players.filter((p) => !p.out);
    if (G.phase === 'load') {
      if (inRound.every((p) => (P[p.id] || {}).ready === G.round)) { G.phase = 'play'; G.stuck = false; }
      else {
        G.waiting = inRound.filter((p) => quiet(p) > QUIET).map((p) => p.name).join(', ');
        G.stuck = inRound.some((p) => quiet(p) > GIVE_UP);
      }
      return;
    }
    if (G.phase !== 'play') return;
    const times = inRound.map((p) => ({ p, r: P[p.id] || {} }));
    const taps = times.filter((x) => x.r.round === G.round && x.r.tap !== null).sort((a, b) => a.r.tap - b.r.tap);
    if (!taps.length) { G.waiting = ''; return; }
    const best = taps[0];
    const open = times.filter((x) => !(x.r.round === G.round && (x.r.tap !== null || x.r.waited > best.r.tap)));
    G.waiting = open.map((x) => x.p.name).join(', ');
    G.stuck = open.some((x) => quiet(x.p) > GIVE_UP);
    if (open.length) return;
    decide(best, taps);
  }
  function decide(best, taps) {
    best.p.score += 1;
    G.result = { winner: best.p.id, name: best.p.name, s: common(G.cards[0], G.cards[1]), times: taps.map((x) => [x.p.name, Math.round(x.r.tap)]), qm: null };
    const kind = deckData.pics[G.result.s].kind, s = G.result.s;
    if (kind === 'sym') {
      const list = s === 29 ? deckData.questions : deckData.missions;
      if (list && list.length) G.result.qm = list[Math.floor(Math.random() * list.length)];
    }
    G.phase = 'result'; G.waiting = ''; G.stuck = false;
  }
  function skipStuck() {                        // only by the host's own press, never silently
    if (G.phase === 'load') {
      G.players.forEach((p) => { if (p.id !== me && Date.now() - ((P[p.id] || {}).at || 0) > GIVE_UP) p.out = true; });
      G.stuck = false; beat(); return;
    }
    const taps = G.players.map((p) => ({ p, r: P[p.id] || {} })).filter((x) => x.r.round === G.round && x.r.tap !== null).sort((a, b) => a.r.tap - b.r.tap);
    if (taps.length) { decide(taps[0], taps); beat(); }
  }

  // ---- every phone: follow the game ----
  function apply() {
    if (!G) return;
    if ((G.phase === 'load' || G.phase === 'play') && mine.key !== dealKey() && G.players.some((p) => p.id === me)) {
      const n = G.round, k = dealKey(), cards = G.cards.slice();
      Object.assign(mine, { key: k, round: n, ready: 0, t0: 0, tap: null, lock: 0, next: 0 });
      preload(cards).then(() => { if (mine.key === k) { mine.ready = n; beat(); } });
    }
    if (G.phase === 'lobby' || G.phase === 'end') Object.assign(mine, { key: '', round: 0, ready: 0, t0: 0, tap: null, next: 0 });
    draw();
  }

  function countdown() {
    const n = G.round, k = dealKey(), box = el('div', 'count');
    counting = k; document.body.appendChild(box);
    const steps = n === 1 ? ['3', '2', '1'] : ['!'];
    let i = 0;
    (function step() {
      if (i < steps.length) { box.replaceChildren(el('span', '', steps[i])); tone(440, 0, 0.15); i += 1; setTimeout(step, 550); return; }
      box.remove(); tone(880, 0, 0.25);
      cardsIn(k);
    })();
  }
  function cardsIn(k) {
    const table = document.querySelector('.table');
    if (!table || mine.key !== k || dealKey() !== k) return;
    table.dataset.deal = k; table.replaceChildren();
    for (const c of G.cards) {
      const card = D.front(deck[c], deckData.pics);
      card.classList.add('flip');
      card.querySelectorAll('img').forEach((img) => { img.alt = 'תמונה ' + (+img.dataset.s + 1); img.addEventListener('pointerdown', press); });
      table.appendChild(card);
    }
    size();
    // the clock starts after the cards were really painted
    requestAnimationFrame(() => requestAnimationFrame(() => { mine.t0 = performance.now(); }));
  }
  function press(e) {
    if (!G || G.phase !== 'play' || !mine.t0 || mine.key !== dealKey() || mine.tap !== null || Date.now() < mine.lock) return;
    wake();
    const s = +e.target.dataset.s;
    if (s !== common(G.cards[0], G.cards[1])) {
      mine.lock = Date.now() + 1500; sNo();
      const card = e.target.closest('.pg-card');
      card.classList.remove('flip', 'no'); void card.offsetWidth; card.classList.add('no');
      const t = document.querySelector('.table'); t.classList.add('locked'); setTimeout(() => t.classList.remove('locked'), 1500);
      return;
    }
    mine.tap = Math.max(1, (e.timeStamp > 0 ? e.timeStamp : performance.now()) - mine.t0);
    e.target.classList.add('hit'); tone(988, 0, 0.12);
    if (navigator.vibrate) navigator.vibrate(30);
    beat();
  }

  function size() {
    const t = document.querySelector('.table');
    if (!t) return;
    // the room that is really left under the scores and the status, so the screen never has to be scrolled (31.12)
    const w = Math.min(window.innerWidth, 900) - 30, h = window.innerHeight - (t.getBoundingClientRect().top + window.scrollY) - 28;
    const row = Math.min((w - 10) / 2 / D.CARD.w, h / D.CARD.h), col = Math.min(w / D.CARD.w, (h - 10) / 2 / D.CARD.h);
    t.classList.toggle('col', col > row);
    t.querySelectorAll('.pg-card').forEach((c) => c.style.setProperty('--u', Math.max(row, col).toFixed(2) + 'px'));
  }
  window.addEventListener('resize', size);

  const link = () => {
    const u = new URL(location.href); u.searchParams.set('r', room); return u.toString();
  };
  function scores(bumpId) {
    const box = el('div', 'chips');
    G.players.forEach((p) => {
      const c = el('span', 'chip' + (p.id === bumpId ? ' bump' : ''), p.id === me ? p.name + ' (אני)' : p.name);
      c.appendChild(el('b', '', p.score)); box.appendChild(c);
    });
    return box;
  }

  // the screen is rebuilt only when something on it changed; during a round only the status line moves
  function draw() {
    if (!deck) return;
    const inGame = G && G.players.some((p) => p.id === me);
    const dead = !live && Date.now() - deadSince > 9000;
    const key = !name || !inGame ? name ? 'join1' + live + dead + (G ? G.phase : '') : 'join0'    // without a name: never rebuild what is being typed
      : G.phase === 'lobby' ? 'lobby' + G.players.map((p) => p.name).join() + live + isHost()
      : G.phase === 'end' ? 'end' + G.game + isHost()
      : (G.phase === 'result' ? 'res' : 'round') + dealKey();
    if (key !== drawn) {
      const was = drawn; drawn = key;
      if (key.startsWith('join')) join(inGame);
      else if (G.phase === 'lobby') lobby();
      else if (G.phase === 'end') end();
      else if (G.phase === 'result') result(was);
      else {
        over.hidden = true; document.querySelectorAll('.count').forEach((x) => x.remove()); counting = '';
        app.replaceChildren(scores(), el('div', 'status'), el('div', 'table'));
      }
    }
    if (G && (G.phase === 'load' || G.phase === 'play') && inGame) {
      if (G.phase === 'play' && mine.ready === G.round && counting !== dealKey()) countdown();
      status();
    }
  }
  let said = '';
  function status() {
    const s = document.querySelector('.status');
    if (!s) return;
    const late = !live || (!isHost() && G.at && Date.now() - G.at > 4000);
    const text = late ? 'הקליטה נחלשה. הזמן שלכם נשמר, ממשיכים לנסות...'
      : mine.tap !== null ? `נקלט! ${(mine.tap / 1000).toFixed(2)} שניות.` + (G.waiting ? ` בודקים את הזמן של ${G.waiting}` : '')
      : G.phase === 'load' ? (G.waiting ? `מחכים לקליטה של ${G.waiting}` : `קלף ${G.round} מתוך ${ROUNDS}. מתכוננים...`)
      : 'מה משותף לשני הקלפים? לחצו!';
    if (s.firstChild && said === text + !!G.stuck && s.childElementCount === (isHost() && G.stuck ? 1 : 0)) return;
    said = text + !!G.stuck; s.textContent = text;
    if (isHost() && G.stuck) s.appendChild(btn('להמשיך בלעדיהם', 'ghost', skipStuck));
    size();
  }

  function join(inGame) {
    over.hidden = true;
    const fan = el('div', 'fan');
    [0, 1, 2, 29, 3].forEach((s, i) => { const im = el('img'); im.src = deckData.pics[s].src; im.alt = ''; im.style.setProperty('--i', i); fan.appendChild(im); });
    const box = el('div', 'panel');
    if (name && !inGame && G && G.phase !== 'lobby') box.appendChild(el('p', '', 'מצטרפים למשחק...'));
    else if (name && !live && Date.now() - deadSince > 9000) box.append(el('p', '', 'החיבור לא מצליח. נסו רשת אחרת (WiFi או נתונים). סינון אינטרנט יכול לחסום משחק אונליין.'), btn('לנסות שוב', '', () => location.reload()));
    else if (name) box.appendChild(el('p', '', 'נכנסים לחדר...'));
    else {
      const i = el('input'); i.placeholder = 'איך קוראים לך?'; i.maxLength = 14; i.setAttribute('aria-label', 'השם שלך');
      const go = () => {
        const v = i.value.trim(); if (!v) { i.focus(); return; }
        name = v; localStorage.setItem('pg-name', v); wake();
        beat(); apply(); draw();
      };
      i.onkeydown = (e) => { if (e.key === 'Enter') go(); };
      box.append(i, btn('יאללה, נכנסים', '', go));
    }
    app.replaceChildren(words('h1', 'מה משותף?'), el('p', '', (deckData.family ? 'המשחק של ' + deckData.family + '. ' : '') + 'כל אחד מהטלפון שלו, מי שמהיר יותר זוכה.'), fan, box,
      el('p', 'times', 'קליטה איטית? לא מפסידים. כל טלפון מודד את הזמן שלו, מהרגע שהקלפים הופיעו אצלו.'));
  }
  function lobby() {
    over.hidden = true;
    const box = el('div', 'panel');
    {
      const msg = 'בואו נשחק "מה משותף?" ' + link();
      box.append(el('p', '', 'שולחים את הקישור למי שמשחק איתכם:'),
        btn('שליחה בוואטסאפ', 'green', () => window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank')),
        btn('העתקת הקישור', 'ghost', (e) => navigator.clipboard.writeText(link()).then(() => { e.target.textContent = 'הועתק'; })));
    }
    app.replaceChildren(words('h1', 'מחכים לשחקנים'), scores(), box);
    if (isHost()) app.appendChild(btn(G.players.length > 1 ? 'מתחילים!' : 'להתאמן לבד בינתיים', '', () => { wake(); start(); }));
    else app.appendChild(el('p', '', 'כשכולם כאן, ' + ((G.players.find((p) => p.id === G.host) || {}).name || 'הראשון') + ' לוחץ "מתחילים".'));
  }
  function result(was) {
    const r = G.result, won = r.winner === me;
    document.querySelectorAll('.count').forEach((x) => x.remove());
    if (!was.startsWith('round')) app.replaceChildren(scores(), el('div', 'status'), el('div', 'table'));
    app.firstChild.replaceWith(scores(r.winner));
    const s = document.querySelector('.status'), table = document.querySelector('.table');
    if (!table.children.length || table.dataset.deal !== dealKey()) { table.dataset.deal = dealKey(); table.replaceChildren(...G.cards.map((c) => D.front(deck[c], deckData.pics))); size(); }
    table.classList.remove('locked');
    table.querySelectorAll(`img[data-s="${r.s}"]`).forEach((i) => i.classList.add('hit'));
    const best = r.times[0][1], second = r.times[1];
    s.replaceChildren(words('div', won ? 'הקלף שלך!' : r.name + ' לקח את הקלף', 'big'));
    s.appendChild(el('div', 'times', r.times.map((t) => `${t[0]}: ${(t[1] / 1000).toFixed(2)} שנ'`).join(' · ') + (second ? ` · הפרש ${((second[1] - best) / 1000).toFixed(2)}` : '')));
    const next = () => { over.hidden = true; mine.next = G.round; beat(); };
    s.appendChild(btn(G.round < ROUNDS ? 'לקלף הבא' : 'מי ניצח?', '', next));
    size();
    if (won) { sWin(); confetti(); } else tone(330, 0, 0.3);
    if (r.qm) {
      const n = G.round;
      setTimeout(() => {
        if (!G || G.round !== n || G.phase !== 'result') return;
        const c = el('div', 'qm-card'), im = el('img'); im.src = deckData.pics[r.s].src; im.alt = '';
        c.append(im, el('p', '', r.qm), btn('עשינו, ממשיכים', 'green', next));
        over.replaceChildren(c); over.hidden = false;
      }, 1100);
    }
  }
  function end() {
    over.hidden = true;
    const top = Math.max(...G.players.map((p) => p.score));
    const names = G.players.filter((p) => p.score === top).map((p) => p.name);
    app.replaceChildren(words('h1', names.length > 1 ? 'תיקו!' : names[0] + ' ניצח!'), scores(G.players.find((p) => p.score === top).id));
    if (isHost()) app.appendChild(btn('עוד משחק', '', start));
    confetti(); sWin();
  }

  app.replaceChildren(el('h1', '', 'מה משותף?'), el('p', '', 'טוענים את הקלפים...'));
  loadDeck().then(() => {
    connect(); draw();
    deckData.pics.forEach((p) => { new Image().src = p.src; });      // all of them now, so no round waits
  }).catch(() => {
    app.replaceChildren(el('h1', '', 'לא הצלחנו לפתוח את המשחק'), el('p', '', 'בדקו את הקליטה ורעננו את הדף.'));
  });
  window.__pg = () => ({ G, mine });              // for the test
})();
