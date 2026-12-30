// deck.js: the math of the deck and the drawing of one card. Shared by the site (index.html) and the print page
// (print.html, which the computer turns into the PDF), so what the family sees is what is printed.
//
// 31 cards, 6 symbols each, any two cards share exactly one symbol (projective plane of order 5).
// Avraham 30.12: in his macro a picture kept the same spot and size on most of its cards. Here every symbol gets
// each of the 6 spots once and each of the 6 sizes once across its 6 cards (two perfect-matching passes).
(function (root) {
  'use strict';
  const CARD = { w: 44.5, h: 66.25, r: 6.5 };          // mm. Front and back share the same outline and corners
  const SPOTS = [[12, 12.5], [32.5, 13.5], [11.5, 33.5], [33, 32.5], [12.5, 53.5], [32, 54]];
  const SIZES = [12, 13.5, 14.5, 15.5, 16.5, 17.5];
  const N = 5, COUNT = 31;

  function rng(seed) {                                  // mulberry32
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, r) {
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return arr;
  }

  function matrix() {
    const cards = [Array.from({ length: N + 1 }, (_, i) => i)];
    for (let i = 0; i < N; i++)
      for (let g = 0; g < N; g++) {
        const c = [i + 1];
        for (let j = 0; j < N; j++) c.push(N + 1 + N * j + ((i * j + g) % N));
        cards.push(c);
      }
    for (let g = 0; g < N; g++) {
      const c = [0];
      for (let j = 0; j < N; j++) c.push(N + 1 + N * g + j);
      cards.push(c);
    }
    return cards;
  }

  // every (card, symbol) gets one of 6 labels, unique on each card and unique for each symbol
  function balanced(cards, r) {
    const key = (c, s) => c * 64 + s;
    const left = new Set();
    cards.forEach((syms, c) => syms.forEach((s) => left.add(key(c, s))));
    const out = new Map();
    for (let label = 0; label < 6; label++) {
      const adj = cards.map((syms, c) => shuffle(syms.filter((s) => left.has(key(c, s))), r));
      const bySym = new Array(COUNT).fill(-1);
      const aug = (c, seen) => {
        for (const s of adj[c]) {
          if (seen[s]) continue;
          seen[s] = true;
          if (bySym[s] < 0 || aug(bySym[s], seen)) { bySym[s] = c; return true; }
        }
        return false;
      };
      for (const c of shuffle(cards.map((_, i) => i), r))
        if (!aug(c, new Array(COUNT).fill(false))) throw new Error('no perfect matching');
      bySym.forEach((c, s) => { out.set(key(c, s), label); left.delete(key(c, s)); });
    }
    return (c, s) => out.get(key(c, s));
  }

  // the whole deck: for each card, where each of its 6 pictures sits (mm), how big and how tilted
  // isPhoto(symbol) -> true for the family's own photos: they tilt less, faces should not lie on their side
  function build(seed, isPhoto) {
    const r = rng(seed || 1);
    const cards = matrix();
    const order = shuffle(cards.map((_, i) => i), r);     // which card comes first in the file
    const spot = balanced(cards, r), size = balanced(cards, r);
    return order.map((c) => cards[c].map((s) => {
      // a family photo is a bit bigger than a theme picture: the faces are the point of the game (30.12)
      const photo = !!(isPhoto && isPhoto(s));
      const sz = SIZES[size(c, s)] * (photo ? 1.15 : 1);
      const max = photo ? 14 : 28;
      const rot = (r() * 2 - 1) * max;
      const ext = (sz / 2) * (1 + 0.3 * Math.abs(Math.sin((2 * rot * Math.PI) / 180)));
      const [sx, sy] = SPOTS[spot(c, s)];
      const x = Math.min(Math.max(sx + (r() - 0.5) * 1.6, ext + 1), CARD.w - ext - 1);
      const y = Math.min(Math.max(sy + (r() - 0.5) * 1.6, ext + 1), CARD.h - ext - 1);
      return { s, x, y, size: sz, rot, base: SIZES[size(c, s)], photo };
    })).map(roomForPhotos);
  }

  // a bigger photo may touch a neighbour: give it back only what it took, never below its normal size
  function roomForPhotos(card) {
    for (let round = 0; round < 3; round++)
      for (let i = 0; i < card.length; i++)
        for (let j = i + 1; j < card.length; j++) {
          const a = card[i], b = card[j];
          if (!a.photo && !b.photo) continue;
          const gap = Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) - (a.size + b.size) / 2;
          if (gap >= 0.4) continue;
          const photos = [a, b].filter((q) => q.photo);
          const each = (2 * (0.4 - gap)) / photos.length;     // a size smaller by d opens d/2 of gap
          for (const q of photos) q.size -= Math.min(each, q.size - q.base);
        }
    return card.map(({ base, photo, ...p }) => p);
  }

  // the checks the print run makes before a file goes out
  function check(deck) {
    for (let a = 0; a < deck.length; a++)
      for (let b = a + 1; b < deck.length; b++) {
        const sa = new Set(deck[a].map((p) => p.s));
        const common = deck[b].filter((p) => sa.has(p.s)).length;
        if (common !== 1) return `cards ${a + 1} and ${b + 1} share ${common} pictures`;
      }
    const spots = new Map();
    deck.forEach((card) => card.forEach((p) => {
      const k = p.s + ':' + p.size;
      spots.set(k, (spots.get(k) || 0) + 1);
    }));
    for (const [k, n] of spots) if (n > 1) return `picture ${k.split(':')[0]} has the same size twice`;
    return '';
  }

  // --- drawing (DOM). Units: the parent sets --u (1mm when printing, a few px on screen) ---
  const u = (v) => `calc(var(--u) * ${+v.toFixed(3)})`;

  function front(card, pics) {
    const el = document.createElement('div');
    el.className = 'pg-card pg-front';
    for (const p of card) {
      const pic = pics[p.s];
      const img = document.createElement('img');
      img.src = pic.src;
      img.alt = '';
      img.decoding = 'async';
      img.draggable = false;
      img.dataset.s = p.s;
      img.className = 'pg-pic' + (pic.kind === 'photo' ? ' is-photo' : '');
      img.style.cssText = `left:${u(p.x - p.size / 2)};top:${u(p.y - p.size / 2)};width:${u(p.size)};height:${u(p.size)};transform:rotate(${p.rot.toFixed(1)}deg)`;
      el.appendChild(img);
    }
    return el;
  }

  // a photo logo fills its whole square: it fills the circle. A drawn one is see-through at the corners
  function fullBleed(img) {
    try {
      const c = document.createElement('canvas'); c.width = c.height = 20;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0, 20, 20);
      return [[0, 0], [19, 0], [0, 19], [19, 19]].every(([a, b]) => x.getImageData(a, b, 1, 1).data[3] > 250);
    } catch (e) { return false; }
  }

  function back(opt) {
    const el = document.createElement('div');
    el.className = 'pg-card pg-back';
    el.style.setProperty('--back', opt.color);
    // a picture back (site/backs/) or a mosaic of the deck's own pictures, with the logo on a cream plate
    const art = (src, cls) => { const i = document.createElement('img'); i.src = src; i.alt = ''; i.className = cls; return i; };
    if (opt.style === 'mosaic' && opt.tiles) {
      el.classList.add('is-art');
      const m = document.createElement('div'); m.className = 'pg-back-mosaic';
      opt.tiles.slice(0, 12).forEach((t) => m.appendChild(art(t, '')));
      el.appendChild(m);
    } else if (opt.style && opt.style !== 'color' && /^[a-z]+$/.test(opt.style)) {
      el.classList.add('is-art');
      el.appendChild(art(`backs/${opt.style}.webp`, 'pg-back-art'));
    }
    const box = document.createElement('div');
    box.className = 'pg-back-inner';
    // Avraham 30.12: the logo's place is round (on a picture back the plate is round also without a logo)
    if (opt.logo) {
      box.classList.add('is-round');
      const img = document.createElement('img');
      img.alt = ''; img.className = 'pg-back-logo' + (opt.made ? ' is-made' : '');
      img.addEventListener('load', () => { if (opt.made && fullBleed(img)) box.classList.add('is-full'); });
      img.src = opt.logo;
      box.appendChild(img);
    }
    if (opt.title) {
      const t = document.createElement('div');
      t.className = 'pg-back-title';
      t.textContent = opt.title;
      box.appendChild(t);
    }
    if (!opt.logo && opt.sub) {
      const s = document.createElement('div');
      s.className = 'pg-back-sub';
      s.textContent = opt.sub;
      box.appendChild(s);
    }
    if (box.children.length) el.appendChild(box);
    return el;
  }

  root.PairsDeck = { CARD, SPOTS, SIZES, COUNT, build, check, front, back, rng, shuffle };
})(window);
