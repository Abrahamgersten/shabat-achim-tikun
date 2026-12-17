/* גיוס בתי ספר - "התמונות והחדשות של בית הספר" (17.12, אברהם: "צריך ממש להדגיש ולהבליט... שניתן לשלב תכנים כמו מהנעשה בבית הספר ותמונות. זה מה שקונה אנשים כאן").
   ציורים פשוטים בקוד (בלי אנשים ובלי צילומים), שממלאים כל [data-scene] בדף: בפתיחה, באזור "העלון שמספר מה קורה אצלכם" ובשלב התכנים בטופס.
   הרעיונות (אייקון + נוסח) מ-config.js: ideas. */
(function () {
  'use strict';
  var C = window.SCHOOL || {};
  var SCENES = {
    trip: '<rect width="160" height="120" fill="#bfe6f8"/><rect y="44" width="160" height="30" fill="#d9f1fb"/>'
      + '<circle cx="124" cy="28" r="12" fill="#ffd25e"/><circle cx="124" cy="28" r="18" fill="#ffd25e" opacity=".25"/>'
      + '<path d="M0 74 Q34 44 70 66 T160 58 V120 H0Z" fill="#8fd09a"/>'
      + '<path d="M0 90 Q46 70 96 86 T160 80 V120 H0Z" fill="#4fa868"/>'
      + '<path d="M74 120 Q90 106 80 97 Q72 90 92 83" stroke="#f6e7bf" stroke-width="8" fill="none" stroke-linecap="round"/>'
      + '<g fill="#2f7d4f"><path d="M20 92 l9 -24 l9 24z"/><path d="M34 96 l7 -18 l7 18z"/><path d="M118 88 l8 -21 l8 21z"/><path d="M136 92 l6 -16 l6 16z"/></g>'
      + '<g fill="#fff" opacity=".9"><ellipse cx="40" cy="24" rx="15" ry="6"/><ellipse cx="52" cy="20" rx="10" ry="6"/></g>',
    event: '<rect width="160" height="120" fill="#fff0d2"/>'
      + '<path d="M0 10 Q80 34 160 10" stroke="#9c7440" stroke-width="1.5" fill="none"/>'
      + '<g><path d="M10 13 l10 3 l-7 11z" fill="#e8524f"/><path d="M30 18 l11 2 l-7 12z" fill="#ffb400"/><path d="M52 21 l11 1 l-6 12z" fill="#3a9de0"/>'
      + '<path d="M74 22 l11 0 l-5.5 12z" fill="#5cbf6a"/><path d="M96 21 l11 -1 l-5 12z" fill="#e8524f"/><path d="M118 18 l11 -2 l-4 12z" fill="#ffb400"/><path d="M139 13 l10 -3 l-3 11z" fill="#3a9de0"/></g>'
      + '<g><line x1="22" y1="56" x2="26" y2="86" stroke="#9c7440"/><ellipse cx="21" cy="48" rx="9" ry="11" fill="#3a9de0"/>'
      + '<line x1="140" y1="54" x2="136" y2="86" stroke="#9c7440"/><ellipse cx="141" cy="46" rx="9" ry="11" fill="#e8524f"/>'
      + '<line x1="152" y1="60" x2="142" y2="86" stroke="#9c7440"/><ellipse cx="153" cy="52" rx="7" ry="9" fill="#ffb400"/></g>'
      + '<rect x="14" y="84" width="132" height="36" fill="#c98b4f"/><rect x="10" y="80" width="140" height="7" rx="2" fill="#a86d38"/>'
      + '<path d="M50 78 Q64 66 80 74 Q96 66 110 78 Z" fill="#7a4a22"/>'
      + '<path d="M52 76 Q65 62 80 71 Q95 62 108 76 Q95 70 80 76 Q65 70 52 76Z" fill="#fffaf0" stroke="#8a5a2b" stroke-width="1.2"/>'
      + '<line x1="80" y1="71" x2="80" y2="76" stroke="#8a5a2b" stroke-width="1.2"/>'
      + '<g stroke="#c9b48c" stroke-width="1"><line x1="60" y1="72" x2="74" y2="71"/><line x1="86" y1="71" x2="100" y2="72"/></g>',
    prize: '<rect width="160" height="120" fill="#e3ecfb"/>'
      + '<g opacity=".95"><rect x="22" y="18" width="6" height="3" fill="#e8524f" transform="rotate(25 25 19)"/><rect x="130" y="22" width="6" height="3" fill="#3a9de0" transform="rotate(-30 133 23)"/>'
      + '<rect x="40" y="40" width="5" height="3" fill="#5cbf6a" transform="rotate(50 42 41)"/><rect x="116" y="50" width="6" height="3" fill="#ffb400" transform="rotate(15 119 51)"/>'
      + '<rect x="18" y="70" width="6" height="3" fill="#3a9de0" transform="rotate(-40 21 71)"/><rect x="140" y="80" width="6" height="3" fill="#e8524f" transform="rotate(35 143 81)"/>'
      + '<circle cx="34" cy="96" r="2.5" fill="#ffb400"/><circle cx="126" cy="98" r="2.5" fill="#5cbf6a"/><circle cx="58" cy="16" r="2" fill="#3a9de0"/><circle cx="104" cy="12" r="2" fill="#e8524f"/></g>'
      + '<path d="M62 34 h36 v12 q0 22 -18 26 q-18 -4 -18 -26z" fill="#ffbf2e"/>'
      + '<path d="M62 38 q-14 0 -12 12 q2 10 14 12" stroke="#ffbf2e" stroke-width="5" fill="none"/>'
      + '<path d="M98 38 q14 0 12 12 q-2 10 -14 12" stroke="#ffbf2e" stroke-width="5" fill="none"/>'
      + '<path d="M70 36 v10 q0 14 8 20" stroke="#ffe08a" stroke-width="4" fill="none" stroke-linecap="round"/>'
      + '<rect x="76" y="72" width="8" height="12" fill="#e0a21c"/><rect x="66" y="84" width="28" height="8" rx="2" fill="#e0a21c"/>'
      + '<rect x="60" y="92" width="40" height="12" rx="2" fill="#142c56"/>'
      + '<path d="M80 41 l3 6 l6.5 .8 l-4.8 4.4 l1.3 6.4 l-6 -3.2 l-6 3.2 l1.3 -6.4 l-4.8 -4.4 l6.5 -.8z" fill="#fff6d8"/>'
  };
  var ICONS = {
    camera: '<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M8 7l1.6-3h4.8L16 7"/><circle cx="12" cy="13.5" r="3.6"/>',
    news: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h10M7 17h6"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>',
    pen: '<path d="M4 20l4.5-1L19 8.5 15.5 5 5 15.5z"/><path d="M13.5 7l3.5 3.5"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    board: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20l4-4 4 4"/><path d="M7 8h6M7 11h10"/>',
    book: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v13"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5L12 13l8.5-6.5"/>'
  };
  function svg(view, body, cls) { return '<svg class="' + cls + '" viewBox="' + view + '" aria-hidden="true" focusable="false">' + body + '</svg>'; }
  window.SchoolOurs = {
    icon: function (name) { return ICONS[name] ? svg('0 0 24 24', ICONS[name], 'ours-ico') : ''; },
    scene: function (name) { return SCENES[name] ? svg('0 0 160 120', SCENES[name], 'ours-scene') : ''; }
  };
  [].forEach.call(document.querySelectorAll('[data-scene]'), function (n) { n.insertAdjacentHTML('afterbegin', window.SchoolOurs.scene(n.getAttribute('data-scene'))); });
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  /* רעיונות למדורים אישיים: שם, הסבר קצר, ותג "הכי נבחר" / "מומלץ ביותר" (מהטופס של אברהם) */
  var list = document.getElementById('ideaList');
  if (list) (C.ideas || []).forEach(function (x, i) {
    var li = el('li'); li.setAttribute('data-rise', ''); li.style.setProperty('--d', (i * 60) + 'ms');
    li.innerHTML = window.SchoolOurs.icon(x.icon);
    var t = el('span', 'idea-t'), h = el('strong', '', x.name);
    if (x.top) h.appendChild(el('em', 'idea-tag', 'הכי נבחר'));
    if (x.rec) h.appendChild(el('em', 'idea-tag idea-tag-rec', 'מומלץ ביותר'));
    t.appendChild(h); if (x.desc) t.appendChild(el('span', 'idea-d', x.desc));
    li.appendChild(t); list.appendChild(li);
  });
  var note = document.getElementById('ideasNote');
  if (note) { note.textContent = C.ideasNote || ''; note.hidden = !C.ideasNote; }
  var q = document.getElementById('oursQuote');
  if (q && C.oursQuote) {
    q.querySelector('blockquote').appendChild(el('p', '', C.oursQuote.text));
    q.querySelector('figcaption').textContent = C.oursQuote.who; q.hidden = false;
  }
})();
