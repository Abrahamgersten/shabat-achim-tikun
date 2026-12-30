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
  // back = { color, title, logo }
  function back(b) {
    const n = el('div', 'qc qc-back'); n.style.setProperty('--c', (b && b.color) || '#1d3d75');
    if (b && b.logo) { const im = el('img', 'qc-back-logo'); im.src = b.logo; im.alt = ''; n.appendChild(im); } else n.appendChild(el('b', '', 'רביעיות'));
    if (b && b.title) n.appendChild(el('span', '', b.title));
    return n;
  }
  return { card, back, pic, el };
})();
