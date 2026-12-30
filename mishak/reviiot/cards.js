// cards.js: the 4 cards of every quartet. Shared by the builder and print.html.
window.QCards = (function () {
  'use strict';
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const pic = (t, n) => `../themes/${t}/${String(n).padStart(2, '0')}.webp`;
  // set = { title, color, items: [4 x { name, src, photo, note }] }. A person without a photo gets a round initial.
  function card(set, i, no) {
    const it = set.items[i], c = el('div', 'qc'); c.style.setProperty('--c', set.color);
    const head = el('div', 'qc-head');
    head.append(el('span', 'qc-no', `${no}${'אבגד'[i]}`), el('b', 'qc-title', set.title));
    const art = el('div', 'qc-art' + (it.photo ? ' is-photo' : ''));
    if (it.src) { const im = el('img'); im.src = it.src; im.alt = ''; im.draggable = false; art.appendChild(im); }
    else art.appendChild(el('span', 'qc-initial', (it.initial || set.title || '?').trim().charAt(0)));
    if (it.note) art.appendChild(el('span', 'qc-note', it.note));
    const ul = el('ul', 'qc-list');
    set.items.forEach((t, k) => ul.appendChild(el('li', k === i ? 'on' : '', t.name)));
    c.append(head, art, ul);
    return c;
  }
  // a photo logo fills its whole square: it fills the circle. A drawn one is see-through at the corners
  function fullBleed(img) {
    try {
      const c = document.createElement('canvas'); c.width = c.height = 20;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0, 20, 20);
      return [[0, 0], [19, 0], [0, 19], [19, 19]].every(([a, b]) => x.getImageData(a, b, 1, 1).data[3] > 250);
    } catch (e) { return false; }
  }
  // the pictures of the "your pictures" back: the photos first, then the deck's own pictures, 12 of them
  function tiles(sets) {
    const all = sets.flatMap((s) => s.items).filter((it) => it.src);
    const list = [...new Set(all.filter((it) => it.photo).concat(all.filter((it) => !it.photo)).map((it) => it.src))];
    return list.length ? Array.from({ length: 12 }, (_, i) => list[i % list.length]) : [];
  }
  // back = { color, title, logo, made, style, tiles }. The same back styles as the matching game (../backs/)
  function back(b) {
    b = b || {};
    const n = el('div', 'qc qc-back'); n.style.setProperty('--c', b.color || '#1d3d75');
    const pic = (src, cls) => { const i = el('img', cls); i.src = src; i.alt = ''; return i; };
    if (b.style === 'mosaic' && b.tiles && b.tiles.length) {
      n.classList.add('is-art');
      const m = el('div', 'qc-back-mosaic'); b.tiles.forEach((t) => m.appendChild(pic(t, ''))); n.appendChild(m);
    } else if (b.style && b.style !== 'color' && b.style !== 'mosaic' && /^[a-z]+$/.test(b.style)) {
      n.classList.add('is-art'); n.appendChild(pic(`../backs/${b.style}.webp`, 'qc-back-art'));
    }
    const box = el('div', 'qc-back-inner' + (b.logo ? ' is-round' : ''));
    if (b.logo) {
      const im = pic(b.logo, 'qc-back-logo' + (b.made ? ' is-made' : ''));
      if (b.made) im.addEventListener('load', () => { if (fullBleed(im)) box.classList.add('is-full'); });
      box.appendChild(im);
    } else box.appendChild(el('b', '', 'רביעיות'));
    // a logo we made already carries the words
    if (b.title && !(b.made && b.logo)) box.appendChild(el('span', '', b.title));
    n.appendChild(box);
    return n;
  }
  return { card, back, tiles, pic, el };
})();
