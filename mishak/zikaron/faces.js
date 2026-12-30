// הפנים של קלפי הזיכרון, משותף לאתר ולדף ההדפסה
window.MemoryCards = (function () {
  const el = (cls) => { const n = document.createElement('div'); n.className = cls; return n; };
  const img = (src, cls) => { const i = document.createElement('img'); i.src = src; i.alt = ''; i.draggable = false; if (cls) i.className = cls; return i; };
  function face(card) {
    if (card.type === 'pic') { const c = el('pg-card mem-pic' + (card.pic.kind === 'photo' ? ' is-photo' : '')); c.appendChild(img(card.pic.src)); return c; }
    const q = card.type === 'q', c = el('pg-card mem-task ' + (q ? 'is-q' : 'is-m'));
    const h = el('mem-h'); h.textContent = q ? 'שאלה' : 'משימה';
    const p = el('mem-t'); p.textContent = card.text;
    c.append(h, img(`themes/sym/${q ? 'q' : 'x'}.webp`, 'mem-sym'), p);
    return c;
  }
  function build(pics, qs, ms, seed) {
    const cards = [];
    pics.forEach((pic) => cards.push({ type: 'pic', pic }, { type: 'pic', pic }));
    qs.forEach((text) => cards.push({ type: 'q', text }));
    ms.forEach((text) => cards.push({ type: 'm', text }));
    return window.PairsDeck.shuffle(cards, window.PairsDeck.rng(seed || 1));
  }
  return { face, build };
})();
