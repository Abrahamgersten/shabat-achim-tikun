// cards.js: the 4 cards of every quartet. Shared by the builder and print.html.
window.QCards = (function () {
  'use strict';
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const pic = (t, n) => `../themes/${t}/${String(n).padStart(2, '0')}.webp`;
  // set = { title, color, photo } (family, items = 4 compliments) or { title, color, items: [{name, src}] }
  function card(set, i, no) {
    const c = el('div', 'qc'); c.style.setProperty('--c', set.color);
    const head = el('div', 'qc-head');
    head.append(el('span', 'qc-no', `${no}${'אבגד'[i]}`), el('b', 'qc-title', set.title));
    const art = el('div', 'qc-art' + (set.family ? ' is-photo' : ''));
    const src = set.family ? set.photo : set.items[i].src;
    if (src) { const im = el('img'); im.src = src; im.alt = ''; art.appendChild(im); } else art.appendChild(el('span', 'qc-empty', 'תמונה'));
    const ul = el('ul', 'qc-list');
    set.items.forEach((t, k) => ul.appendChild(el('li', k === i ? 'on' : '', t.name)));
    c.append(head, art, ul);
    return c;
  }
  function back(title) { const b = el('div', 'qc qc-back'); b.append(el('b', '', 'רביעיות'), el('span', '', title || 'משפחתי')); return b; }
  return { card, back, pic, el };
})();
