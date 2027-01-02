/* GPverse — Novanta — interfaccia */
'use strict';

const $ = s => document.querySelector(s);
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let VIEW = 'home', SEL = {}, CREATE = null;

// stemmi generati (V.0.8.0): forma, disegno, simbolo e colori sociali sempre uguali per ogni società, inventati (niente loghi veri)
const CREST_CACHE = new Map();
function crestHash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function crestRng(seed) { let a = seed; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const CREST_SHAPES = {
  scudo: 'M6 4h88v42c0 26-20 42-44 50C26 88 6 72 6 46z',
  sannita: 'M6 4h88v30c0 34-22 52-44 62C28 86 6 68 6 34z',
  francese: 'M6 4h88v54c0 12-8 20-20 24L50 96 26 82C14 78 6 70 6 58z',
  tondo: 'M50 2a48 48 0 1 0 0.01 0z',
  ovale: 'M50 2c26 0 42 22 42 48S76 98 50 98 8 76 8 50 24 2 50 2z',
  quadro: 'M14 4h72a10 10 0 0 1 10 10v58c0 10-6 16-16 18L50 98 20 90C10 88 4 82 4 72V14A10 10 0 0 1 14 4z',
  punta: 'M6 4h88l-3 38C89 70 70 88 50 98 30 88 11 70 9 42z',                          // V.0.42.0
  inglese: 'M4 6c15 5 31 5 46-2 15 7 31 7 46 2v40c0 28-20 44-46 52C24 90 4 74 4 46z',
  gotico: 'M50 2l44 10v28c0 32-20 48-44 58C26 88 6 72 6 40V12z',
};
// simboli a due toni: F è il colore del simbolo, D il dettaglio scuro
const CREST_ICONS = {
  stella: '<path fill="F" d="M50 27l7 15 16 2-12 11.5 3 16.5-14-8-14 8 3-16.500L27 44l16-2z"/><path fill="D" opacity=".35" d="M50 27v37l14 8-3-16.500L73 44l-16-2z"/>',
  torre: '<path fill="F" d="M32 28h8v6h6v-6h8v6h6v-6h8v15l-5 4v19h5v7H32v-7h5V47l-5-4z"/><path fill="D" d="M45 73V61a5 5 0 0 1 10 0v12zM48 45h4v8h-4z"/><path fill="D" opacity=".3" d="M54 47h9v19h-5V61a8 8 0 0 0-4-7z"/>',
  corona: '<path fill="F" d="M29 36l11 10 10-17 10 17 11-10-5 26H34zM33 65h34v7H33z"/><g fill="F"><circle cx="29" cy="34" r="3.5"/><circle cx="50" cy="27" r="3.5"/><circle cx="71" cy="34" r="3.5"/></g><g fill="D"><circle cx="50" cy="54" r="3"/><circle cx="39.5" cy="55" r="2"/><circle cx="60.5" cy="55" r="2"/></g>',
  monti: '<path fill="F" d="M23 69l17-28 8 12 11-22 18 38z"/><path fill="D" opacity=".4" d="M59 31l18 38H60l-4-20zM40 41l8 12-5 16h-7z"/><path fill="#fff" d="M59 31l7 14-5-2-3 4-4-5zM40 41l5 7.5-3-.5-3 3-3-3.500z"/>',
  onde: '<g fill="none" stroke="F" stroke-width="6" stroke-linecap="round"><path d="M27 40q6-8 12 0t12 0 12 0 10-2M27 53q6-8 12 0t12 0 12 0 10-2M27 66q6-8 12 0t12 0 12 0 10-2"/></g>',
  sole: '<g stroke="F" stroke-width="5" stroke-linecap="round"><path d="M50 25v7M50 68v7M25 50h7M68 50h7M32.3 32.300l5 5M62.7 62.700l5 5M32.3 67.700l5-5M62.7 37.300l5-5"/></g><circle cx="50" cy="50" r="13" fill="F"/><path fill="D" opacity=".3" d="M50 37a13 13 0 0 1 0 26 17 17 0 0 0 0-26z"/>',
  pallone: '<circle cx="50" cy="50" r="22" fill="#fff" stroke="#141a28" stroke-width="2.5"/><path fill="#141a28" d="M50 40l9 6.6-3.4 10.700H44.400L41 46.600zM50 28.500l6 4-6 4.2-6-4.200zM70.5 43.500l-2 7.5-6-4 1.5-7zM29.5 43.500l2 7.5 6-4-1.5-7zM63 67l-7.5 1.5.5-7 6.5-1.500zM37 67l7.5 1.5-.5-7-6.5-1.500z"/>',
  croce: '<path fill="F" d="M43 27h14l-3 16 16-3v14l-16-3 3 22H43l3-22-16 3V40l16 3z"/><circle cx="50" cy="47" r="4" fill="D"/>',
  giglio: '<path fill="F" d="M50 24c8 8 9 19 3 30h-6c-6-11-5-22 3-30zM45 56c-3-13-12-19-19-13-6 6 0 15 7 12-2-3-1-6 2-6 4 0 5 4 5 7zM55 56c3-13 12-19 19-13 6 6 0 15-7 12 2-3 1-6-2-6-4 0-5 4-5 7zM35 57h30v6H35zM47 63h6l4 11-7 4-7-4z"/><path fill="D" opacity=".3" d="M50 24c8 8 9 19 3 30h-3zM50 63h3l4 11-7 4z"/>',
  aquila: '<path fill="F" d="M50 33c5-4 9-1 9 3l5-2c5-2 11-6 15-11 1 9-1 15-5 19l3 0c-2 5-6 8-10 9l2 1c-3 4-8 5-12 4l-2 6 6 10-7-3-4 6-4-6-7 3 6-10-2-6c-4 1-9 0-12-4l2-1c-4-1-8-4-10-9h3c-4-4-6-10-5-19 4 5 10 9 15 11l5 2c0-4 4-7 9-3z"/><path fill="D" d="M50 37c3-2 5-1 6 1l-4 2-2 5-2-5-4-2c1-2 3-3 6-1z"/><g stroke="D" stroke-width="1.6" fill="none" opacity=".65"><path d="M25 32c6 6 11 8 17 9M27 41c6 4 10 5 15 5M75 32c-6 6-11 8-17 9M73 41c-6 4-10 5-15 5M46 52l4 4 4-4M46 58l4 4 4-4"/></g>',
  leone: '<path fill="F" d="M50 22l7 5 8-1 2 8 7 4-2 8 4 7-6 5-1 8-8 1-4 7-7-3-7 3-4-7-8-1-1-8-6-5 4-7-2-8 7-4 2-8 8 1z"/><path fill="D" opacity=".28" d="M50 32c10 0 15 6 14 14-1 6-4 9-5 14-1 4-5 7-9 7s-8-3-9-7c-1-5-4-8-5-14-1-8 4-14 14-14z"/><path fill="D" d="M41 43l7 3-1 3c-3 1-6-1-6-6zM59 43l-7 3 1 3c3 1 6-1 6-6zM45 54h10l-5 5zM49 59h2v3c3 1 5 0 6-2 0 5-4 6-7 4-3 2-7 1-7-4 1 2 3 3 6 2z"/>',
  lupo: '<path fill="F" d="M28 24l14 11h16l14-11 1 21-6 11-9 8-8 12-8-12-9-8-6-11z"/><path fill="D" opacity=".3" d="M50 35h8l14-11 1 21-6 11-9 8-8 12z"/><path fill="D" d="M33 46l11 4-2 4c-5 0-8-3-9-8zM67 46l-11 4 2 4c5 0 8-3 9-8zM45 65h10l-5 6zM32 30l6 5-5 6zM68 30l-6 5 5 6z"/>',
  toro: '<path fill="F" d="M22 27c0 9 5 13 13 13 4-5 26-5 30 0 8 0 13-4 13-13 5 11 1 21-11 22l-3 10-4 12c-2 5-18 5-20 0l-4-12-3-10C21 48 17 38 22 27z"/><path fill="D" d="M38 49l8 3-2 3c-3 0-5-2-6-6zM62 49l-8 3 2 3c3 0 5-2 6-6zM43 65c3-2 11-2 14 0-1 2-2 3-4 3l-3-1-3 1c-2 0-3-1-4-3z"/><path fill="D" opacity=".25" d="M50 36c6 0 13 1 15 4l-1 19-4 12c-1 3-5 4-10 4z"/>',
  grifone: '<path fill="F" d="M36 74c2-7 2-12-2-17-5-6-5-14 0-20 2 4 4 6 7 7-2-8 2-16 11-19l-1 5c8 0 14 4 15 11l-8 1c-2 3-1 5 2 7 7-2 12-8 14-16 5 13 1 25-10 30l5 11H58l-4-8-5 3 2 5z"/><circle cx="55" cy="35" r="2" fill="D"/><g stroke="D" stroke-width="1.7" fill="none" opacity=".6"><path d="M73 44c-3 6-6 9-11 11M72 52c-3 4-6 6-10 7M42 44c3 5 3 10 0 15"/></g>',
  spiga: '<path fill="none" stroke="F" stroke-width="3.5" stroke-linecap="round" d="M50 76V34"/><g fill="F"><path d="M50 22q6 7 0 14-6-7 0-14z"/><path d="M49 45q-11-1-12-11 11 0 12 11zM51 45q11-1 12-11-11 0-12 11zM49 56q-12-1-13-12 12 0 13 12zM51 56q12-1 13-12-12 0-13 12zM49 67q-12-1-13-12 12 0 13 12zM51 67q12-1 13-12-12 0-13 12z"/></g>',
  campanile: '<path fill="F" d="M50 20l9 15v8h2v5h-2v24h5v5H36v-5h5V48h-2v-5h2v-8z"/><path fill="D" d="M46 46a4 4 0 0 1 8 0v7h-8zM47 72v-8a3 3 0 0 1 6 0v8z"/><circle cx="50" cy="36" r="2.6" fill="D"/>',
  ancora: '<g fill="none" stroke="F" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><circle cx="50" cy="29" r="5"/><path d="M50 34v39M39 43h22M29 56c1 11 9 17 21 17s20-6 21-17M25 61l4-6 6 5M75 61l-4-6-6 5"/></g>',
  albero: '<path fill="D" d="M46 58h8l2 18H44z"/><path fill="F" d="M50 23c8 0 12 5 12 10 6 1 10 6 9 12-1 7-7 10-12 9-3 5-15 5-18 0-5 1-11-2-12-9-1-6 3-11 9-12 0-5 4-10 12-10z"/><path fill="D" opacity=".25" d="M62 33c6 1 10 6 9 12-1 7-7 10-12 9-3 5-9 4-9 4 8-4 13-14 12-25z"/>',
  spade: '<g fill="F"><path d="M26 24l6 1 32 36-5 5-32-36zM74 24l-6 1-32 36 5 5 32-36z"/><path d="M55 69l14-13 3 3-5 5 7 8-4 4-8-7-4 4zM45 69L31 56l-3 3 5 5-7 8 4 4 8-7 4 4z"/></g>',
};
// i simboli rimasti con il nome della V.0.42.0 e quelli nuovi: ogni società tiene il suo
const CREST_KEYS = ['stella', 'torre', 'corona', 'monti', 'onde', 'sole', 'pallone', 'croce', 'giglio', 'aquila', 'leone', 'grifone', 'spiga', 'campanile', 'antico', 'ancora', 'albero'];
function crestSVG(c, big) {
  const lv = c.tier <= 1 ? 2 : c.tier <= 3 ? 1 : 0;   // A e B: oro e doppia cornice; C e D: argento; dilettanti: cornice semplice
  const key = c.id + (big ? 'b' : 's') + lv + c.col.join() + c.name; if (CREST_CACHE.has(key)) return CREST_CACHE.get(key);
  const h0 = crestHash(c.name + '|' + (c.founded || 0)), r = crestRng(h0), q = crestRng(h0 ^ 0x5bd1e995), pk = a => a[Math.floor(r() * a.length)], pq = a => a[Math.floor(q() * a.length)];
  const c1 = c.col[0], c2 = c.col[1], shape = pk(Object.keys(CREST_SHAPES)), round = shape === 'tondo' || shape === 'ovale';
  const pat = pk(['pieno', 'strisce', 'strisce', 'bande', 'diagonale', 'meta', 'quarti', 'cuneo', 'palo', 'croce', 'cerchi']);
  const nm = c.name + ' ' + (c.city || ''), coast = /mare|marina|porto|lido|riva|bari|napoli|genova|livorno|palermo|ancona|pescara|venezia|trieste|salerno|cagliari|rimini|catania|taranto|messina|siracusa|brindisi|savona/i.test(nm);
  let icon = coast && r() < 0.6 ? pk(['onde', 'ancora', 'onde']) : c.geo < 22 && r() < 0.2 ? 'monti' : /real|reggina|regia|reale/i.test(c.name) && r() < 0.5 ? 'corona' : pk(CREST_KEYS);
  if (icon === 'antico') icon = pq(['lupo', 'toro', 'spade']);
  const n = pk([3, 5, 7]), w = 100 / n, flip = r() < 0.5, id = 'k' + key.length + h0.toString(36) + lv + (big ? 'b' : 's') + crestHash(key).toString(36), P = CREST_SHAPES[shape];
  const bg = `<rect width="100" height="100" fill="${c1}"/>`;
  const fill = bg + ({
    strisce: () => Array.from({ length: n }, (_, i) => i % 2 ? `<rect x="${(i * w).toFixed(1)}" width="${w.toFixed(1)}" height="100" fill="${c2}"/>` : '').join(''),
    bande: () => Array.from({ length: n }, (_, i) => i % 2 ? `<rect y="${(i * w).toFixed(1)}" height="${w.toFixed(1)}" width="100" fill="${c2}"/>` : '').join(''),
    diagonale: () => `<path d="${flip ? 'M0 70L70 0h30L0 100z' : 'M30 0h30L100 40v30z'}" fill="${c2}"/>`,
    meta: () => `<rect x="50" width="50" height="100" fill="${c2}"/>`,
    quarti: () => `<path d="M50 0h50v50H50zM0 50h50v50H0z" fill="${c2}"/>`,
    cuneo: () => `<path d="M0 40L50 72 100 40v22L50 94 0 62z" fill="${c2}"/>`,
    palo: () => `<rect x="34" width="32" height="100" fill="${c2}"/>`,
    croce: () => `<path d="M42 0h16v38h42v16H58v46H42V54H0V38h42z" fill="${c2}"/>`,
    cerchi: () => `<circle cx="50" cy="50" r="33" fill="${c2}"/>`,
  }[pat] || (() => ''))();
  const metal = lv === 2 ? ['#f6dd8a', '#c8962e', '#8a5f14'] : lv === 1 ? ['#f3f6fa', '#aab4c2', '#6b7685'] : null;
  const far = (from, l) => l.slice().sort((a, b) => colDist(b, from) - colDist(a, from))[0], ink = lum(c1) < lum(c2) ? c1 : c2, deep = lum(ink) < 0.35 ? ink : '#1b2233';
  // il simbolo sta su un tondo o su uno scudetto pieno, così si legge sopra strisce e quarti
  const plain = pat === 'pieno' || pat === 'cerchi', medal = !plain, base = plain ? (pat === 'cerchi' ? c2 : c1) : pq([0, 1]) && lum(deep) < 0.35 ? deep : lum(deep) < 0.35 && q() < 0.5 ? '#f6f4ee' : deep;
  let F = far(base, [c1, c2, '#ffffff']); if (colDist(F, base) < 150) F = lum(base) > 0.5 ? '#1b2233' : '#ffffff'; if (lv === 2 && lum(base) < 0.42 && q() < 0.45) F = '#ecc65c';
  const D = lum(F) > 0.45 ? (lum(base) < 0.35 ? base : '#1b2233') : lum(base) > 0.5 ? base : '#f6f4ee';
  const ini = initials(c.name).slice(0, 3), my = big ? (round ? 36 : 35) : (round ? 50 : 46), mr = big ? 22 : 31;
  const small = !big, sc = (big ? (medal ? 0.68 : 0.86) : (medal ? 0.94 : 1.2)).toFixed(2);
  const med = medal ? `<circle cx="50" cy="${my}" r="${mr}" fill="${base}" stroke="${metal && big ? metal[1] : F}" stroke-width="${small ? 3 : 2.2}"/>` : '';
  const ic = `<g transform="translate(50 ${my}) scale(${sc}) translate(-50 -50)">${CREST_ICONS[icon].replace(/"F"/g, `"${F}"`).replace(/"D"/g, `"${D}"`)}</g>`;
  const y0 = round ? 59 : 58, band = big ? `<path d="M0 ${y0}Q50 ${y0 + 5} 100 ${y0}V${y0 + 18}Q50 ${y0 + 23} 0 ${y0 + 18}z" fill="${deep}" stroke="${metal ? metal[1] : '#fff'}" stroke-width="1.6"/><text x="50" y="${y0 + 17}" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-weight="800" font-size="15" fill="#fff" letter-spacing="1.5">${esc(ini)}</text>` : '';
  // il nastro con l'anno di fondazione, sopra lo stemma grande
  const year = big && c.founded ? `<path d="M10 84h12v12H10l4-6zM90 84H78v12h12l-4-6z" fill="${metal ? metal[2] : '#0d1018'}"/><path d="M18 81h64v14H18z" fill="${metal ? metal[1] : '#28304a'}" stroke="#0d1018" stroke-width="1.2"/><text x="50" y="92" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-weight="800" font-size="11" fill="${metal ? '#17130a' : '#fff'}" letter-spacing=".6">${c.founded}</text>` : '';
  const rim = metal ? `url(#${id}r)` : lum(c2) > 0.93 || lum(c2) < 0.12 ? '#8f98a8' : c2;
  const sw = big ? (lv === 2 ? 7 : 5.5) : 7;
  const svg = `<svg viewBox="-1 -1 102 102" xmlns="http://www.w3.org/2000/svg" aria-label="${esc(c.name)}"><defs><clipPath id="${id}"><path d="${P}"/></clipPath><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>${metal ? `<linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${metal[0]}"/><stop offset=".5" stop-color="${metal[1]}"/><stop offset=".75" stop-color="${metal[0]}"/><stop offset="1" stop-color="${metal[2]}"/></linearGradient>` : ''}</defs><g clip-path="url(#${id})">${fill}<rect width="100" height="100" fill="url(#${id}g)"/>${med}${ic}${band}</g><path d="${P}" fill="none" stroke="#0d1018" stroke-width="${sw + 2.5}"/><path d="${P}" fill="none" stroke="${rim}" stroke-width="${sw}"/>${lv === 2 && big ? `<path d="${P}" fill="none" stroke="#0d1018" stroke-opacity=".55" stroke-width="1.2" transform="translate(50 49) scale(.915) translate(-50 -49)"/>` : ''}${year}</svg>`;
  if (CREST_CACHE.size > 3000) CREST_CACHE.clear();
  CREST_CACHE.set(key, svg); return svg;
}
/* ---------- maglie (V.0.9.0): prima, seconda e terza per i giocatori, due per il portiere ---------- */
const KIT_CACHE = new Map();
function hexRgb(h) { h = (h || '#888').replace('#', ''); if (h.length === 3) h = h.split('').map(x => x + x).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function colDist(a, b) { const x = hexRgb(a), y = hexRgb(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); }
function lum(h) { const [r, g, b] = hexRgb(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }
function farthest(pal, from) { return pal.slice().sort((a, b) => Math.min(...from.map(f => colDist(b, f))) - Math.min(...from.map(f => colDist(a, f))))[0]; }
function clubKits(c) {
  if (KIT_CACHE.has(c.id + c.col.join())) return KIT_CACHE.get(c.id + c.col.join());
  const r = crestRng(crestHash('kit|' + c.name + '|' + (c.founded || 0))), pk = a => a[Math.floor(r() * a.length)];
  const c1 = c.col[0], c2 = c.col[1], white = '#f4f4f4';
  const home = { b: c1, s: c2, p: pk(['tinta', 'tinta', 'strisce', 'strisce', 'bande', 'meta', 'diagonale', 'fascia', 'righine', 'maniche']) };
  const awayB = lum(c1) > 0.75 ? (lum(c2) < 0.75 ? c2 : '#1d2433') : colDist(c2, c1) > 120 && r() < 0.5 ? c2 : white;
  const away = { b: awayB, s: colDist(awayB, c1) > 90 ? c1 : c2, p: pk(['tinta', 'fascia', 'diagonale', 'maniche', 'righine']) };
  const third = { b: farthest(['#111318', '#2a2f45', '#f2c230', '#7a1f3d', '#1e7a4c', '#e8692a', '#5b3a8b', '#8fa1b3', '#0e7c86'], [home.b, away.b]), s: pk([c1, c2, white]), p: pk(['tinta', 'fascia', 'bande', 'diagonale']) };
  if (colDist(third.s, third.b) < 80) third.s = lum(third.b) > 0.5 ? '#111318' : white;
  const gkPal = ['#1aa34a', '#f2d10f', '#111318', '#e86a1a', '#7d8590', '#3b6fd8', '#d43f8d', '#7ed957', '#6a1fb8'];
  const g1 = farthest(gkPal, [home.b, away.b, third.b]), g2 = farthest(gkPal.filter(x => x !== g1), [home.b, away.b, g1]);
  const k = { home, away, third, gk1: { b: g1, s: lum(g1) > 0.5 ? '#111318' : white, p: pk(['tinta', 'maniche', 'fascia']) }, gk2: { b: g2, s: lum(g2) > 0.5 ? '#111318' : white, p: 'tinta' } };
  // V.0.42.0: colletto, font dei numeri e sponsor, sempre gli stessi per lo stesso club
  const cl = pk(['tondo', 'v', 'polo', 'tondo']), f = Math.floor(r() * KIT_FONTS.length);
  ['home', 'away', 'third', 'gk1', 'gk2'].forEach(x => { k[x].cl = cl; k[x].f = f; });
  k.sp = kitSponsor(c, r);
  KIT_CACHE.set(c.id + c.col.join(), k); return k;
}
const KIT_FONTS = ['system-ui,sans-serif', 'Georgia,serif', 'Impact,\'Arial Narrow\',sans-serif', 'Verdana,sans-serif', '\'Trebuchet MS\',sans-serif'];
// sponsor inventati: nei dilettanti le attività del paese, nei professionisti un marchio
function kitSponsor(c, r) {
  const pk = a => a[Math.floor(r() * a.length)], town = String(c.city || c.name).split(/[ ,]/)[0];
  if (c.tier >= 4) return pk(['Edil', 'Termo', 'Autofficina ', 'Idraulica ', 'Agri', 'Ferramenta ', 'Panificio ', 'Elettro', 'Mobilificio ', 'Trasporti ', 'Carrozzeria ', 'Pizzeria ']) + (r() < 0.5 ? town : pk(['Rossi', 'Bianchi', 'Colombo', 'Ferri', 'Galli', 'Moretti', 'Brambilla', 'Esposito', 'Ricci', 'Fontana']));
  return pk(['Vel', 'Nor', 'Axi', 'Lum', 'Tral', 'Orb', 'Kor', 'Zef', 'Mar', 'Sil', 'Brev', 'Quan', 'Dor', 'Vit']) + pk(['ex', 'ia', 'on', 'ys', 'ara', 'um', 'ix', 'eo', 'ent']) + pk(['', '', ' Energia', ' Banca', ' Assicura', ' Group', ' Tech', ' Mobilità']);
}
const KIT_N = { home: 'Prima maglia', away: 'Seconda maglia', third: 'Terza maglia', gk1: 'Portiere (prima)', gk2: 'Portiere (seconda)' };
let KIT_ID = 0;
// la sagoma della maglia, uguale davanti e dietro: maniche con il bordo, pieghe, ombre, colletto
const KIT_P = 'M21 4.500C15 6 10 8 7.5 10.5 5 14 3 20 1.5 25.500L10.5 29.5 15 22.500C15.6 34 15.3 48 14.5 61Q30 64.5 45.5 61C44.7 48 44.4 34 45 22.500L49.5 29.5 58.5 25.500C57 20 55 14 52.5 10.5 50 8 45 6 39 4.500Q30 9.5 21 4.500Z';
function kitBody(k, id, back) {
  const x = back ? 1 : -1, s = k.s, line = colDist(s, k.b) < 60 ? (lum(k.b) > 0.5 ? '#1b2233' : '#ffffff') : s;
  const fill = `<rect width="60" height="66" fill="${k.b}"/>` + ({
    strisce: () => [16.5, 26.8, 37.1].map(v => `<rect x="${v}" width="6.4" height="66" fill="${s}"/>`).join('') + `<path d="M0 0h9L0 32zM60 0h-9l9 32z" fill="${s}"/>`,
    righine: () => [18, 24, 30, 36, 42].map(v => `<rect x="${v - 0.7}" width="1.4" height="66" fill="${s}" opacity=".85"/>`).join(''),
    bande: () => [23, 37, 51].map(v => `<rect y="${v}" width="60" height="6.5" fill="${s}"/>`).join(''),
    meta: () => `<rect x="${back ? 30 : 0}" width="30" height="66" fill="${s}"/>`,
    diagonale: () => back ? `<path d="M10 66L50 4h9L20 66z" fill="${s}"/>` : `<path d="M50 66L10 4H1l39 62z" fill="${s}"/>`,
    fascia: () => `<rect y="27" width="60" height="11" fill="${s}"/>`,
    maniche: () => `<path d="M19 0Q14 12 15 23L10 34H0V0zM41 0Q46 12 45 23L50 34H60V0z" fill="${s}"/>`,
  }[k.p] || (() => ''))();
  const cuff = k.p === 'maniche' ? k.b : line;
  return `<defs><clipPath id="${id}"><path d="${KIT_P}"/></clipPath><linearGradient id="${id}g"><stop offset="0" stop-color="#000" stop-opacity=".1"/><stop offset=".26" stop-color="#000" stop-opacity=".2"/><stop offset=".42" stop-color="#fff" stop-opacity=".14"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/><stop offset=".78" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient></defs><g clip-path="url(#${id})">${fill}<path d="M0 22.600L13 28.500M60 22.600L47 28.5" stroke="${cuff}" stroke-width="2.2"/><rect width="60" height="66" fill="url(#${id}g)"/><path d="M15 23Q16 15 20 9M45 23Q44 15 40 9" stroke="#000" stroke-opacity=".3" stroke-width=".9" fill="none"/><path d="M17 58Q22 50 20 42M43 58Q38 51 40 44M24 60Q27 55 26 51" stroke="#000" stroke-opacity=".16" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M14 59.300Q30 62.8 46 59.3" stroke="#000" stroke-opacity=".22" stroke-width=".8" fill="none"/></g>` +
    (back ? `<path d="M21 4.500Q30 9 39 4.500Q30 6 21 4.500Z" fill="${fMixKit(k.b)}"/><path d="M21 4.700Q30 9.3 39 4.7" fill="none" stroke="${line}" stroke-width="${k.cl === 'polo' ? 3 : 1.8}"/>`
      : `<path d="${k.cl === 'v' ? 'M21 4.500L30 14 39 4.500Q30 6 21 4.500Z' : 'M21 4.500Q30 13.5 39 4.500Q30 6 21 4.500Z'}" fill="${fMixKit(k.b)}"/>` + (k.cl === 'v' ? `<path d="M21 4.500L30 14 39 4.5" fill="none" stroke="${line}" stroke-width="2.2" stroke-linejoin="round"/>` : k.cl === 'polo' ? `<path d="M21 4L30 10.5 39 4 41 8.5 34 13.5 30 10.8 26 13.5 19 8.500Z" fill="${line}" stroke="#0007" stroke-width=".7" stroke-linejoin="round"/><path d="M30 11v7" stroke="#0007" stroke-width=".8"/>` : `<path d="M21 4.500Q30 13.5 39 4.5" fill="none" stroke="${line}" stroke-width="2.2"/>`)) +
    `<path d="${KIT_P}" fill="none" stroke="#0b0e15" stroke-width="1.5" stroke-linejoin="round"/>`;
}
function fMixKit(h) { const [r, g, b] = hexRgb(h); return `rgb(${r * 0.45 | 0},${g * 0.45 | 0},${b * 0.45 | 0})`; }
// numero e scritte: bianchi o neri, quello che si legge meglio sul disegno della maglia, con il contorno opposto
function kitInk(k, x) { const l = ['strisce', 'bande', 'diagonale', 'righine'].includes(k.p) ? (lum(k.b) * 0.6 + lum(k.s) * 0.4) : k.p === 'meta' ? (lum(k.b) + lum(k.s)) / 2 : k.p === 'fascia' && x === 'sp' ? lum(k.s) : lum(k.b); return l > 0.55 ? ['#12151d', '#ffffffd0'] : ['#ffffff', '#0b0e15d8']; }
// il retro di una maglia, con il numero
function kitSVG(k, num, size, name) {
  const id = 'kt' + (++KIT_ID), [nc, ns] = kitInk(k), w = size || 34, ff = KIT_FONTS[k.f || 0];
  return `<svg viewBox="0 0 60 64" width="${w}" height="${Math.round(w * 64 / 60)}" xmlns="http://www.w3.org/2000/svg">${kitBody(k, id, true)}
    ${name ? `<text x="30" y="19" text-anchor="middle" font-family="${ff}" font-weight="800" font-size="${Math.min(6.4, 58 / Math.max(5, name.length)).toFixed(1)}" fill="${nc}" stroke="${ns}" stroke-width="1.6" paint-order="stroke" letter-spacing=".3">${esc(name.toUpperCase())}</text>` : ''}
    ${num != null ? `<text x="30" y="${name ? 45 : 44}" text-anchor="middle" font-family="${ff}" font-weight="900" font-size="${num > 9 ? 23 : 26}" fill="${nc}" stroke="${ns}" stroke-width="2.4" paint-order="stroke" stroke-linejoin="round">${num}</text>` : ''}</svg>`;
}
// quale maglia: in casa la prima, fuori la seconda (la terza se si confonde con quella degli avversari)
function kitFor(c, opp, home) {
  const k = clubKits(c); if (home || !opp) return 'home';
  const oh = clubKits(opp).home.b; return colDist(k.away.b, oh) < 90 ? (colDist(k.home.b, oh) > 140 ? 'home' : 'third') : 'away';
}
// numeri di maglia: il portiere 1, poi numeri da difensore, centrocampista, attaccante (il tuo, se te l'hanno dato)
function shirtNumbers(list) {
  const pref = { P: [1, 12, 22, 33], D: [2, 3, 4, 5, 6, 13, 15, 23, 26, 28], C: [8, 10, 14, 16, 17, 18, 21, 24, 25, 30], A: [7, 9, 11, 19, 20, 27, 29, 32, 99] };
  const used = new Set(), out = {};
  const mine = list.find(q => q.me); if (mine && S.player) { const n = S.player.maglia || null; if (n) { out[mine.id || 'me'] = n; used.add(n); } }
  list.forEach(q => { const key = q.id || q.n; if (out[key]) return; const h = crestHash(String(key)); const cand = pref[q.r] || pref.C; let n;
    n = (q.r === 'P' ? cand : cand.map((x, i) => cand[(i + h % cand.length) % cand.length])).find(x => !used.has(x)) || [...Array(99).keys()].map(i => i + 1).find(x => !used.has(x)); used.add(n); out[key] = n; });
  return out;
}
// V.0.42.0: il davanti della maglia, con colletto, stemma e sponsor
function kitFrontSVG(k, c, size, sp) {
  const id = 'kf' + (++KIT_ID), w = size || 40, [nc, ns] = kitInk(k, 'sp');
  const text = sp ? `<text x="30" y="35" text-anchor="middle" font-family="${KIT_FONTS[k.f || 0]}" font-weight="800" font-size="${Math.min(6.5, 44 / Math.max(6, sp.length)).toFixed(1)}" fill="${nc}" stroke="${ns}" stroke-width="1.5" paint-order="stroke">${esc(sp.toUpperCase())}</text>` : '';
  const badge = c ? `<svg x="34.5" y="14.5" width="9" height="9" viewBox="-1 -1 102 102">${crestSVG(c, false).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</svg>` : '';
  return `<svg viewBox="0 0 60 64" width="${w}" height="${Math.round(w * 64 / 60)}" xmlns="http://www.w3.org/2000/svg">${kitBody(k, id, false)}${text}${badge}</svg>`;
}
function kitsCard(c) {
  const k = clubKits(c);
  return `<div class="kits">${['home', 'away', 'third', 'gk1', 'gk2'].map(x => `<div title="${KIT_N[x]}">${kitFrontSVG(k[x], c, 46, x.startsWith('gk') ? '' : k.sp)}<span>${KIT_N[x].replace('Portiere ', 'Port. ')}</span></div>`).join('')}
    <div title="Il retro della prima maglia">${kitSVG(k.home, 10, 46, 'Rossi')}<span>Retro</span></div></div>${k.sp ? `<p class="mute" style="font-size:.78rem;margin-top:4px">Sponsor di maglia: ${esc(k.sp)}</p>` : ''}`;
}
function crest(c, big) {
  if (!c) return `<span class="crest${big ? ' big' : ''}" style="background:#333;color:#999">—</span>`;
  return `<span class="crest2${big ? ' big' : ''}" title="${esc(c.name)}">${crestSVG(c, big)}</span>`;
}
function starStr(n) { let s = ''; for (let i = 1; i <= 5; i++) s += `<i class="st${n >= i ? ' f' : n >= i - 0.5 ? ' h' : ''}"></i>`; return `<span class="stars" title="${n} su 5">${s}</span>`; }   // V.0.40.0: stelle disegnate, uguali su ogni dispositivo
// V.0.40.0: la barra unica per i valori 0-100 (5 fasce di colore uguali in tutto il gioco)
function uiTone(v) { return v >= 80 ? 'tn5' : v >= 65 ? 'tn4' : v >= 45 ? 'tn3' : v >= 30 ? 'tn2' : 'tn1'; }
function uiBar(v, o) { o = o || {}; v = clamp(+v || 0, 0, 100); return `<span class="ubar${o.full ? ' full' : ''}"${o.w ? ` style="--w:${o.w}px"` : ''}${o.title ? ` title="${esc(o.title)}"` : ''}><i class="${uiTone(o.inv ? 100 - v : v)}" style="width:${Math.round(v)}%"></i></span>${o.num ? `<span class="unum">${Math.round(v)}</span>` : ''}`; }
function aCls(v) { return v < 6 ? 'a1' : v < 11 ? 'a2' : v < 16 ? 'a3' : 'a4'; }
function toast(t) { if (!t) return; document.querySelectorAll('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.textContent = txIt(t); document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }
function modal(title, body, buttons, getter) {
  return new Promise(res => {
    const w = document.createElement('div'); w.className = 'modal';
    w.innerHTML = `<div class="card"><h2>${title}</h2><div class="mbody">${body}</div><div class="row" style="justify-content:flex-end;margin-top:14px">${buttons.map((b, i) => `<button data-i="${i}" class="${b[1] || ''}">${b[0]}</button>`).join('')}</div></div>`;
    document.body.appendChild(w);
    w.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const ta = w.querySelector('textarea'); const v = ta ? ta.value : null; const data = getter ? getter() : null; w.remove(); res({ i: +b.dataset.i, v, data }); });
  });
}
function verTag() { return `<div class="ver">GPverse · ${GAME.name} ${GAME.version}</div>`; }
function logoHTML() { return `<div class="gp">${nvMark(34)}<div>${GAME.name}<small>GPverse · ${GAME.version}</small></div></div>`; }

/* ================= schermata iniziale ================= */
function showTitle() {
  TITLE_ON = true;
  const act = slotsGet().find(x => x.act), many = slotsAll().filter(x => x.loc || x.act || x.cl);
  document.body.innerHTML = `<div class="screen cover"><div class="hero">
    <div class="herologo">${nvMark(110)}</div>
    <h1>${GAME.name}</h1>
    <div class="mute">${GAME.tag} · GPverse ${gpMark(16)} · ${GAME.version}</div>
    <p class="mute" style="max-width:520px;margin:18px auto">Una vita intera nel calcio: dal primo calcio a un pallone fino alla Serie A… o alla Terza Categoria. Decidi tu, il campo farà il resto.</p>
    <div class="row" style="justify-content:center;margin-top:22px">
      ${hasLocal() ? `<button class="pri" id="bLoad">Continua${act && act.nome ? ' — ' + esc(act.nome) : ' la carriera'}</button>` : ''}
      <button class="${hasLocal() ? '' : 'pri'}" id="bNew">Nuova carriera</button>
      ${many.length ? '<button id="bSlots">Carica carriera</button>' : ''}
      <button id="bImp">Importa salvataggio</button>
    </div>
    <div id="tSlots" style="display:none;max-width:720px;margin:18px auto;text-align:left" class="card"><h3>Le tue carriere</h3><div id="slotBox">${slotsHTML()}</div></div>
    ${errHTML()}<p class="mute" id="tCloud" style="max-width:560px;margin:14px auto;font-size:.8rem">${CLOUD.st === 'on' ? cloudStHTML() : ''}</p>
    </div></div>${verTag()}`;
  if ($('#bLoad')) $('#bLoad').onclick = async () => { const a = slotsGet().find(x => x.act), q = $('#bLoad'), lb = q.innerHTML; if (CLOUD.st === 'on') { q.disabled = true; q.textContent = 'Controllo gli altri dispositivi…'; await cloudWait(); const z = $('#bLoad'); if (z) { z.disabled = false; z.innerHTML = lb; } } if (a && CLOUD.idx && CLOUD.idx[a.gid]) return slotOpen(a.gid); return openLocal(); };   // l'anagrafe arriva da IndexedDB
  errBind();
  $('#bNew').onclick = async () => { if (hasLocal() && !(await slotStash())) return; S = null; DB = null; showCreate(); };
  if ($('#bSlots')) $('#bSlots').onclick = () => { const t = $('#tSlots'); t.style.display = t.style.display === 'none' ? '' : 'none'; };
  slotsBind(showTitle);
  $('#bImp').onclick = async () => { if (hasLocal() && !(await slotStash())) return; importSave(); };
}

/* V.0.139.1: apre la partita di questo dispositivo; se non ci riesce lo dice, e la partita non si tocca */
async function openWait() {   // l'archivio del telefono può metterci un po' o non rispondere: dopo 25 secondi si smette di aspettare
  if (typeof DB_READY === 'undefined') return true;
  let t; const late = new Promise(r => t = setTimeout(() => r('late'), 25000)), r = await Promise.race([dbReadyFresh(), late]); clearTimeout(t);
  return r !== 'late' && !IDB.hang;
}
async function openLocal() {
  if (typeof gpFase === 'function') gpFase('apertura');
  const b = $('#bLoad'), lab = b && b.innerHTML; if (b) { b.disabled = true; b.textContent = 'Apro la partita…'; await new Promise(r => setTimeout(r, 40)); }
  const back = () => { if (typeof gpFase === 'function') gpFase('titolo'); const q = $('#bLoad'); if (q && lab) { q.disabled = false; q.innerHTML = lab; } };
  if (!(await openWait())) { back(); return openFail('wait'); }
  if (!loadLocal()) { back(); return openFail(LOAD_ERR ? 'err' : 'none', LOAD_ERR); }
  const warn = LOAD_ERR;
  try { bootGame(); } catch (e) { console.error(e); S = null; DB = null; showTitle(); await openWait(); return openFail('err', e); }
  setTimeout(() => { if (typeof gpFase === 'function') gpFase('gioco'); }, 3000);   // i primi secondi sono i più pesanti per la memoria
  if (warn) toast('⚠ Aggiornamento della partita non completo: ' + esc(warn.message || warn));
}
function rawSave() {   // la partita così com'è nell'archivio, senza aprirla: stesso formato di «Esporta»
  let s = null; try { s = localStorage.getItem(GAME.saveKey); } catch (e) { } if (s && s.startsWith('@idb')) s = IDB.scache; if (!s) return null;
  if (s.parts) s = JSON.stringify(sJoin(s));
  let d = IDB.cache; if (d && d.parts) d = d.parts[0].replace('"pl":0', () => '"pl":[' + d.parts.slice(1).map(p => p.slice(1, -1)).filter(Boolean).join(',') + ']'); return d ? s.slice(0, -1) + ',"_db":' + JSON.stringify(d[0] === '{' ? lzwPack(d) : d) + '}' : s;
}
async function openFail(k, e) {
  const cod = typeof gpErr === 'function' ? gpErr({ wait: 201, none: 301, err: 302 }[k], e, false) : '';
  const raw = k === 'err' && rawSave(), T = {
    wait: 'La memoria del telefono non risponde. La partita non è persa: tocca Riprova; se non basta, chiudi del tutto l\'app o il browser e riaprilo.',
    none: 'La partita non si trova nella memoria di questo browser. Tocca Riprova; se non basta, chiudi e riapri il browser. Non iniziare una nuova carriera: se hai un salvataggio esportato, usa Importa salvataggio.',
    err: 'La partita c\'è, ma aprendola il gioco si è fermato. Tocca Esporta per metterla al sicuro e manda a GPverse questo codice:' }[k];
  const r = await modal('La partita non si apre', `<p>${T}</p>${cod ? `<p><b style="user-select:all;-webkit-user-select:all">${esc(cod)}</b></p>` : ''}${e ? `<p class="mute" style="font-size:.8rem;word-break:break-word">${esc(String(e.message || e))}<br>${esc(String(e.stack || '').split('\n').slice(0, 4).join(' · ').slice(0, 400))}</p>` : ''}<p class="mute" style="font-size:.8rem">${GAME.name} ${GAME.version}</p>`, [['Chiudi'], ...(raw ? [['Esporta']] : []), ['Riprova', 'pri']]);
  if (raw && r.i === 1) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([raw], { type: 'application/json' })); a.download = 'GPverse_GPCalcio_recupero.json'; document.body.appendChild(a); a.click(); a.remove(); }
  else if (r.i > 0) location.reload();
}

/* ================= campionati da caricare (V.0.23.2, come in FM) ================= */
const LG_LBL = { play: 'Giocato', top2: 'Prime due giocate', top: 'Prima divisione giocata', view: 'Solo risultati', off: 'Ignorato' };
const LG_DEF = { ENG: 'top2', ESP: 'top2', GER: 'top2', FRA: 'top2', POR: 'top2', NED: 'top2', BEL: 'top', SCO: 'top', TUR: 'top', SUI: 'top', AUT: 'top', GRE: 'top' };
function lgDefault() { const o = { ITA: {} }; TIERS.forEach((t, i) => o.ITA[i] = i >= 6 ? 'view' : 'play'); /* V.0.31.0: Prima, Seconda e Terza solo risultati (sono migliaia di club) */ FX.forEach(n => o[n.nat] = LG_DEF[n.nat] || 'view'); return o; }
function lgCount(n, m) { const lv = fxLevels(n); return lv.reduce((a, ls, i) => a + (i < LG_DEEP.fx && (m === 'play' || (m === 'top2' && i <= 1) || (m === 'top' && i === 0)) ? ls.reduce((b, l) => b + l.size, 0) : 0), 0); }
function lgPickHTML(c) {
  const L = c.lg || (c.lg = lgDefault()), sel = (id, v, opts) => `<select data-lg="${id}" style="width:auto">${opts.map(k => `<option value="${k}" ${v === k ? 'selected' : ''}>${LG_LBL[k]}</option>`).join('')}</select>`;
  const it = TIERS.map((t, i) => `<tr><td>${esc(t.name)}</td><td class="n mute">${t.gironi * t.size}</td><td>${i <= 2 ? '<span class="mute">Giocato (sempre)</span>' : i >= LG_DEEP.ita ? '<span class="mute">Solo risultati (e il tuo girone)</span>' : sel('ITA:' + i, L.ITA[i], ['play', 'view'])}</td></tr>`).join('');
  const fx = FX.map(n => { const lv = fxLevels(n), opts = lv.length > 2 ? ['play', 'top2', 'top', 'view', 'off'] : lv.length > 1 ? ['play', 'top', 'view', 'off'] : ['play', 'view', 'off'];
    if (!opts.includes(L[n.nat])) L[n.nat] = L[n.nat] === 'top2' ? 'play' : 'view';
    return `<tr><td>${typeof flagOf === 'function' ? flagOf(n.nat) + ' ' : ''}<b>${esc(n.paese)}</b><div class="mute" style="font-size:.75rem">${lv.map(ls => esc(ls[0].lvName) + (ls.length > 1 ? ' (' + ls.length + ' gironi)' : '')).join(' · ')}</div></td><td class="n mute">${lgCount(n, 'play')}</td><td>${sel(n.nat, L[n.nat], opts)}</td></tr>`; }).join('');
  return `<div class="card" style="margin-top:14px"><h3>4 · Campionati</h3>
   <div class="mute" style="font-size:.82rem;margin-bottom:8px">Come in FM: un campionato <b>giocato</b> ha le rose complete, i giocatori con le statistiche, il mercato; <b>solo risultati</b> si gioca con la forza dei club (classifiche, promozioni, coppe) senza giocatori; <b>ignorato</b> non c'è (le sue squadre in Europa diventano squadre generiche). Meno campionati giocati = partita più leggera e salvataggi più veloci. Se tu o la tua squadra arrivate in un campionato «solo risultati», la rosa del vostro girone nasce in quel momento. All'estero le rose complete arrivano al terzo livello, in Italia alla Prima Categoria: più in basso solo il tuo girone. Club veri; nei campionati professionistici con il nome modificato.</div>
   <div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px"><button data-lgp="all">Tutto giocato</button><button data-lgp="def">Consigliato</button><button data-lgp="mid">Equilibrato</button><button data-lgp="light">Leggero</button><span class="mute" id="lgEst" style="align-self:center"></span></div>
   <div class="f2"><div><table class="nosort"><tr><th>Italia</th><th class="n">Club</th><th></th></tr>${it}</table></div><div style="max-height:420px;overflow-y:auto"><table class="nosort"><tr><th>Estero</th><th class="n">Club</th><th></th></tr>${fx}</table></div></div></div>`;
}
function lgPickRead(c) {
  const L = c.lg || lgDefault();
  document.querySelectorAll('[data-lg]').forEach(s => { const [a, b] = s.dataset.lg.split(':'); if (b != null) L.ITA[b] = s.value; else L[a] = s.value; });
  c.lg = L; return JSON.parse(JSON.stringify(L));
}
function lgPickBind(c) {
  const est = () => { const L = lgPickRead(c); let n = 0; TIERS.forEach((t, i) => { if (L.ITA[i] === 'play' && i < LG_DEEP.ita) n += t.gironi * t.size; }); FX.forEach(f => { n += lgCount(f, L[f.nat]); });
    if ($('#lgEst')) $('#lgEst').textContent = `≈ ${n} club con la rosa, circa ${Math.round(n * 27 / 1000)}.000 giocatori` + (n > 2600 ? ' · ⚠ pesante: salvataggi più lenti, meglio su computer' : ''); };
  document.querySelectorAll('[data-lg]').forEach(s => s.onchange = est);
  document.querySelectorAll('[data-lgp]').forEach(b => b.onclick = () => {
    const L = lgDefault(), k = b.dataset.lgp;
    if (k === 'all') { FX.forEach(n => L[n.nat] = 'play'); TIERS.forEach((t, i) => L.ITA[i] = 'play'); }
    if (k === 'mid') { [5, 6, 7, 8].forEach(i => L.ITA[i] = 'view'); }
    if (k === 'light') { [5, 6, 7, 8].forEach(i => L.ITA[i] = 'view'); FX.forEach(n => L[n.nat] = ['ENG', 'ESP', 'GER', 'FRA'].includes(n.nat) ? 'top' : 'view'); }
    c.lg = L; document.querySelectorAll('[data-lg]').forEach(s => { const [a, x] = s.dataset.lg.split(':'); const v = x != null ? L.ITA[x] : L[a]; s.value = [...s.options].some(o => o.value === v) ? v : (v === 'top2' ? 'play' : 'view'); }); est(); });
  est();
}

/* ================= creazione personaggio ================= */
function showCreate() {
  CREATE = CREATE || { modo: 'calciatore', nome: pick(NOMI), cognome: pick(COGNOMI), nomeAuto: 1, sopr: '', citta: 'Milano', luogo: '', casaN: 'ITA', luogoN: 'ITA', naz: 'ITA', naz2: '',
    giorno: rint(1, 28), mese: rint(1, 12), eta: 5, etaAll: 35, piede: 'destro', altezza: 180, ruolo: 'C', numero: 10, destino: 'casuale', studio: 'diploma', passato: 'dilettante' };
  const c = CREATE;
  const modes = [['calciatore', 'Calciatore', 'Dai Piccoli Amici al ritiro', true], ['allenatore', 'Allenatore', 'Dalla gavetta alla panchina', true],
    ['dirigente', 'Dirigente', 'Osservatore, DS, direttore tecnico', true], ['presidente', 'Presidente', 'Compri un club e lo guidi', true], ['procuratore', 'Procuratore', 'Scopri talenti, li porti nei club, tratti i contratti', true]];
  const mesi = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  document.body.innerHTML = `<div class="screen">
   <div class="row" style="justify-content:space-between">${logoHTML()}<button id="bBack">← Indietro</button></div>
   <div class="card" style="margin-top:16px"><h3>1 · Tipo di partita</h3>
     <div class="modes">${modes.map(m => `<button class="mode ${c.modo === m[0] ? 'sel' : ''}" data-m="${m[0]}" ${m[3] ? '' : 'disabled'}><b>${m[1]}</b><br><span class="mute" style="font-size:.8rem">${m[3] ? m[2] : 'In arrivo nelle prossime versioni'}</span></button>`).join('')}</div>
   </div>
   <div class="card" style="margin-top:14px"><h3>2 · Dati personali</h3>
     <div class="f3">
       <div><label>Nome</label><input id="nome" value="${esc(c.nome)}" maxlength="24"></div>
       <div><label>Cognome</label><input id="cognome" value="${esc(c.cognome)}" maxlength="24"></div>
       <div><label>Soprannome (facoltativo)</label><input id="sopr" value="${esc(c.sopr)}" maxlength="20"></div>
     </div>
     ${orCreaHTML(c)}
     <div class="f3">
       <div><label>Giorno di nascita</label><input id="giorno" type="number" min="1" max="28" value="${c.giorno}"></div>
       <div><label>Mese di nascita</label><select id="mese">${mesi.map((m, i) => `<option value="${i + 1}" ${c.mese === i + 1 ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
       <div><label>Piede</label><select id="piede">${['destro', 'sinistro', 'ambidestro'].map(x => `<option ${c.piede === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
     </div>
     <div class="f3">
       <div><label>Ruolo preferito</label><select id="ruolo">${Object.entries(ROLES).map(([k, r]) => `<option value="${k}" ${c.ruolo === k ? 'selected' : ''}>${r.name}</option>`).join('')}</select></div>
       <div><label>Numero di maglia preferito</label><input id="numero" type="number" min="1" max="99" value="${c.numero}"></div>
       <div><label>Altezza da adulto (cm)</label><input id="altezza" type="number" min="150" max="210" value="${c.altezza}"></div>
     </div>
     <div class="f2">
       <div><label>Ti piacciono</label><select id="orient">${[['f', 'le ragazze'], ['m', 'i ragazzi'], ['b', 'le ragazze e i ragazzi'], ['?', 'lo scoprirò crescendo']].map(([k, n]) => `<option value="${k}" ${(c.orient || 'f') === k ? 'selected' : ''}>${n}</option>`).join('')}</select>
         <div class="mute" style="font-size:.78rem;margin-top:4px">Conta per la vita sentimentale. Negli anni può cambiare.</div></div>
       <div><label>Squadra del cuore</label><select id="cuore"><option value="">quella della mia città (o la più vicina)</option><option value="-" ${c.cuore === '-' ? 'selected' : ''}>nessuna in particolare</option>${c.casaN && c.casaN !== 'ITA' && FXN[c.casaN] ? fxLevels(FXN[c.casaN]).slice(0, 2).map(ls => `<optgroup label="${esc(nazName(c.casaN) + ' · ' + ls[0].lvName)}">${ls.flatMap(l => l.clubs.map(x => x[0])).sort().map(n => `<option ${c.cuore === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}</optgroup>`).join('') : ''}${[0, 1, 2].map(t => `<optgroup label="${TIERS[t].name}">${(REAL_CLUBS[t] || []).map(x => x[0]).filter(n => !/Under 23/.test(n)).sort().map(n => `<option ${c.cuore === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}</optgroup>`).join('')}</select>
         <div class="mute" style="font-size:.78rem;margin-top:4px">Le sue rivali non ti amano, e tu non ami loro.</div></div>
     </div>
   </div>
   ${c.modo === 'allenatore' || c.modo === 'dirigente' || c.modo === 'presidente' || c.modo === 'procuratore' ? `<div class="card" style="margin-top:14px"><h3>3 · Il tuo passato</h3>
     <div class="f3">
       <div><label>Età: <b id="etaL">${c.etaAll}</b> anni</label><input id="eta" type="range" min="18" max="70" value="${c.etaAll}"></div>
       <div><label>Da calciatore</label><select id="passato">${Object.entries(PASSATO).map(([k, v]) => `<option value="${k}" ${c.passato === k ? 'selected' : ''}>${v.n}</option>`).join('')}</select></div>
       <div><label>Titolo di studio</label><select id="studio">${Object.entries(STUDIO).map(([k, v]) => `<option value="${k}" ${c.studio === k ? 'selected' : ''}>${v.n}</option>`).join('')}</select></div>
     </div>
     ${c.modo === 'presidente' ? `<div class="f3"><div><label>Patrimonio</label><select id="patr">${Object.entries(PATRIMONIO).map(([k, v]) => `<option value="${k}" ${(c.patr || 'imp') === k ? 'selected' : ''}>${v.n} — ${eur(v.m)}</option>`).join('')}</select></div></div>` : ''}
     <div class="mute" style="font-size:.82rem;margin-top:8px">${c.modo === 'presidente' ? 'Con il tuo patrimonio compri le quote di una società (e ti fai carico dei suoi debiti). Un imprenditore locale può prendere un club di Promozione o di Prima Categoria; per la Serie A serve un magnate. Il passato da calciatore conta per i tifosi e per la rete di contatti.' : c.modo === 'dirigente' ? 'Parti senza diploma da direttore sportivo: si comincia di solito da osservatore o responsabile del vivaio. Passato da calciatore e studi contano nella graduatoria del corso DS.' : 'Parti senza patentini: dovrai fare il corso propedeutico, il test e poi la UEFA C. Il passato da calciatore e gli studi contano nelle graduatorie dei corsi di Coverciano.'}</div>
   </div>` : `<div class="card" style="margin-top:14px"><h3>3 · Da dove parti</h3>
     <div class="f2">
       <div><label>Età di partenza: <b id="etaL">${c.eta}</b> anni</label><input id="eta" type="range" min="5" max="30" value="${c.eta}">
         <div class="mute" id="etaHint" style="font-size:.82rem;margin-top:6px"></div></div>
       <div><label>Destino</label><select id="destino">
         <option value="casuale" ${c.destino === 'casuale' ? 'selected' : ''}>Casuale — realistico (consigliato)</option>
         <option value="promettente" ${c.destino === 'promettente' ? 'selected' : ''}>Promettente</option>
         <option value="fenomeno" ${c.destino === 'fenomeno' ? 'selected' : ''}>Fenomeno</option></select>
         <div class="mute" style="font-size:.82rem;margin-top:6px">Il tuo potenziale resta nascosto: lo staff può solo stimarlo. Ambiente, minuti giocati e infortuni possono alzarlo o abbassarlo.</div></div>
     </div>
     <label>Titolo di studio (servirà se un giorno farai l'allenatore)</label><select id="studio" style="max-width:320px">${Object.entries(STUDIO).map(([k, v]) => `<option value="${k}" ${c.studio === k ? 'selected' : ''}>${v.n}</option>`).join('')}</select>
   </div>`}
   ${lgPickHTML(c)}
   <div class="row" style="justify-content:flex-end;margin:16px 0 40px"><button class="pri" id="bGo">${c.modo === 'allenatore' ? 'Inizia da allenatore →' : c.modo === 'dirigente' ? 'Inizia da dirigente →' : c.modo === 'presidente' ? 'Inizia da presidente →' : c.modo === 'procuratore' ? 'Apri la tua agenzia →' : 'Avanti: scegli la squadra →'}</button></div>
  </div>${verTag()}`;
  const hint = () => {
    const e = +$('#eta').value; $('#etaL').textContent = e;
    if (!$('#etaHint')) return;
    $('#etaHint').textContent = e <= 6 ? 'Partirai dai Piccoli Amici, alla scuola calcio sotto casa.'
      : e <= 9 ? 'Inizi un po\' più tardi degli altri: niente di grave.'
        : e <= 19 ? 'Inizi a giocare da ragazzo: parti indietro tecnicamente, ma i progressi potrebbero sorprenderti… oppure no.'
          : 'Parti da adulto, senza giovanili alle spalle: dovrai convincere qualche squadra dilettante.';
  };
  $('#eta').oninput = hint; hint(); lgPickBind(c);
  const read = () => {   // V.0.142.0: cambiando tipo di partita o paese non si perde quello che hai già scritto
    for (const k of ['nome', 'cognome', 'sopr', 'citta', 'casaN', 'luogoN', 'luogo', 'naz', 'naz2', 'piede', 'ruolo', 'destino', 'studio', 'passato', 'patr', 'orient', 'cuore']) if ($('#' + k)) c[k] = $('#' + k).value.trim();
    for (const k of ['giorno', 'mese', 'numero', 'altezza']) c[k] = +$('#' + k).value;
    if (c.modo === 'allenatore' || c.modo === 'dirigente' || c.modo === 'presidente' || c.modo === 'procuratore') c.etaAll = +$('#eta').value; else c.eta = +$('#eta').value;
    LG_NEW = lgPickRead(c);
  };
  const redo = () => { const y = window.scrollY; read(); showCreate(); window.scrollTo(0, y); };
  orCreaBind(c, redo);
  document.querySelectorAll('.mode').forEach(b => b.onclick = () => { if (!b.disabled) { read(); c.modo = b.dataset.m; showCreate(); } });
  $('#bBack').onclick = () => { CREATE = null; showTitle(); };
  $('#bGo').onclick = () => {
    read();
    if (!c.nome || !c.cognome) { toast('Inserisci nome e cognome'); return; }
    { const ct = c.casaN !== 'ITA' ? (l => { const x = l.find(n => n === c.citta) || l.find(n => cityKey(n) === cityKey(c.citta)); return x ? [x] : null; })(orCittaL(c.casaN)) : cityOf(c.citta); if (!ct) { toast('Scegli la città dall\'elenco: ' + (c.citta || 'vuoto') + ' non c\'è'); return; } c.citta = ct[0]; }
    c.giorno = clamp(c.giorno || 1, 1, 28);
    // anno di nascita: età compiuta al 1° settembre 2026
    const after = c.mese > 9 || (c.mese === 9 && c.giorno > 1);
    const eta = c.modo === 'allenatore' || c.modo === 'dirigente' || c.modo === 'presidente' || c.modo === 'procuratore' ? c.etaAll : c.eta;
    const y = 2026 - eta - (after ? 1 : 0);
    const nascita = `${y}-${String(c.mese).padStart(2, '0')}-${String(c.giorno).padStart(2, '0')}`;
    if (c.modo === 'allenatore') { newCoachGame(Object.assign({}, c, { nascita, eta })); saveLocal(); bootGame(); return; }
    if (c.modo === 'dirigente') { newExecGame(Object.assign({}, c, { nascita, eta })); saveLocal(); bootGame(); return; }
    if (c.modo === 'procuratore') { newExecGame(Object.assign({}, c, { nascita, eta })); agyInit(); saveLocal(); bootGame(); VIEW = 'agenzia'; render(); return; }
    if (c.modo === 'presidente') { newPresGame(Object.assign({}, c, { nascita, eta })); saveLocal(); VIEW = 'lavoro'; bootGame(); return; }
    newGame(Object.assign({}, c, { nascita }));
    showClubChoice();
  };
}

function showClubChoice() {
  const sc = startingClubs(), p = S.player;
  document.body.innerHTML = `<div class="screen">${logoHTML()}
   <div class="card" style="margin-top:16px"><h2>${esc(p.nome)} ${esc(p.cognome)}, ${ageNow()} anni</h2>
   <p class="mute">${sc.kind === 'youth' ? 'Queste società vicino a ' + esc(p.citta) + ' hanno posto nel loro settore giovanile. Dove vuoi iniziare?' :
      'Senza un passato nelle giovanili, ecco le squadre disposte a darti una possibilità:'}</p>
   <table><tr><th></th><th>Società</th><th class="hide-m">Città</th><th>Categoria</th><th>Strutture</th></tr>
   ${sc.list.map(c => `<tr><td>${crest(c)}</td><td><b>${esc(c.name)}</b></td><td class="hide-m">${esc(c.city)}</td><td>${lgName(c)}</td><td>${starStr(TIERS[c.tier].fac * 5)}</td>
     <td class="n"><button class="pri" data-c="${c.id}">Scegli</button></td></tr>`).join('')}</table>
   <p class="mute" style="font-size:.82rem">Le strutture contano: più sono buone, più cresci. Ma in una società grande rischi anche di giocare meno.</p>
   </div></div>${verTag()}`;
  document.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { joinStartingClub(+b.dataset.c, sc.kind); saveLocal(); bootGame(); });
}

/* ================= gioco ================= */
const MENU = [['home', 'Panoramica'], ['posta', 'Posta'], ['gioc', 'Giocatore'], ['allen', 'Allenamento'], ['form', 'Formazione'], ['partita', 'Partita'], ['cal', 'Calendario'], ['squadra', 'Squadra'], ['spog', 'Spogliatoio'],
  ['comp', 'Competizione'], ['mondo', 'Campionati'], ['hof', 'Hall of Fame'], ['naz', 'Nazionali'], ['giov', 'Settore giovanile'], ['vita', 'Vita'], ['patr', 'Patrimonio'], ['social', 'Social'], ['carriera', 'Carriera'], ['salva', '☰ Menu']];

function bootGame() {
  TITLE_ON = false;
  if (S && typeof dbSlim === 'function') { const n = dbSlim(); if (n) { if (typeof dbSaveSoon === 'function') dbSaveSoon(); setTimeout(() => toast('Partita alleggerita: tolte le rose di campionati lontani dal tuo'), 600); } }
  if (S && typeof lgWake === 'function' && typeof myClubNow === 'function') lgWake(myClubNow());
  if (S && typeof ytRelink === 'function') { ytFixB(); ytRelink(); }
  if (S && typeof fxCoachFix === 'function') fxCoachFix();   // V.0.25.7: allenatori del paese nei club esteri
  if (S && S.rosters && typeof fxName === 'function') ['Y', 'S'].forEach(k => { const r = S.rosters[k], c = r && club(r.clubId); if (c && c.nat && FXN[c.nat] && !r.db) r.list.forEach(x => { if (!x.naz && !x.amico && !x.me) fxName(x, FXN[c.nat]); }); });   // e compagni del paese
  // V.0.25.5: nell'attività di base c'erano anche le seconde squadre (Under 23, Futuro), che non hanno settore giovanile: si rifà il calendario
  if (S && S.torneo && S.torneo.teams && S.torneo.teams.some(id => S.clubs[id] && S.clubs[id].parent != null) && typeof buildTorneo === 'function') buildTorneo();   // V.0.25.6: anche il torneo di fine stagione
  if (S && S.youth && S.youth.teams && !S.youthRef && S.youth.teams.some(id => S.clubs[id] && S.clubs[id].parent != null)) {
    if (S.mode === 'coach' && S.coach && S.coach.job) coachYouthComp(club(S.coach.job.clubId), S.coach.job.team);
    else if (S.player && S.player.status === 'youth') buildYouthComp();
  }
  if (S && S.player && S.player.loan && S.msgs) S.msgs.forEach(m => { if (m.type === 'offer' && m.state === 'open' && m.offer && m.offer.kind === 'senior' && !m.offer.renew && m.offer.clubId !== S.player.loan.o) { m.state = 'expired'; } });   // in prestito: niente trasferimenti
  document.body.innerHTML = `<div id="app"><header id="top"></header><nav id="side"></nav><main id="view"></main></div>${verTag()}`;
  VIEW = (S.mode === 'coach' && !S.coach.job) || (S.mode === 'exec' && !S.exec.job) ? 'lavoro' : 'home'; render();
}
function render() {
  if (S.mode === 'coach') return renderCoach();
  if (S.mode === 'exec') return renderExec();
  const p = S.player, c = myClub(), unread = S.msgs.filter(m => !m.read).length;
  const d = flowDate();
  $('#top').innerHTML = `${logoHTML()}
    <div class="club">${crest(c)}<div><b>${esc(p.nome)} ${esc(p.cognome)}</b><br><span class="mute" style="font-size:.8rem">${c ? esc(c.name) + ' · ' + esc(myLabel()) : esc(myLabel())}</span></div></div>
    <div class="date">${fmtDate(d)}${typeof wxTop === 'function' ? wxTop() : ''}<br><small>${seasonTop()}</small></div>
    ${contHTML(p.status === 'retired')}`;
  $('#side').innerHTML = MENU.map(([k, n]) => sideBtn(k, n, unread)).join('');
  document.querySelectorAll('#side button').forEach(b => b.onclick = () => { VIEW = b.dataset.v; SEL = {}; render(); });
  $('#cont').onclick = cont;
  $('#view').innerHTML = (VIEWS[VIEW] || VIEWS.home)();
  if (BIND[VIEW]) BIND[VIEW]();
  $('#view').scrollTop = 0;
  reapplySorts();
}
function nextLabel() {
  const w = S.week;
  if (w >= END_WEEK && w < 52) return 'mercato estivo';
  if (w === 52) return 'nuova stagione';
  return 'prossima settimana';
}
// cosa ferma il calendario: decisioni aperte, offerte all'ultima settimana, notizie importanti non lette
function blockers() {
  return S.msgs.filter(m => (m.state === 'open' && (m.type === 'career' || m.type === 'event' || (m.exp != null && m.exp <= S.week))) || (m.must && !m.read && m.season === S.season)).reverse();
}
// esci dalla partita in 2D senza far avanzare il calendario
function lmExit() {
  const LM = S.lastMatch; if (LM) { LMV.t = LM.M.len * 60; LM.seen = LMV.t; LMV.ht = 0; }
  if (typeof flowMatchDone === 'function') flowMatchDone(LM ? mtKey(LM) : undefined);
  VIEW = 'home'; render();
}
function cont() {
  if (flowCont()) return;          // prossima notizia, partita da guardare o decisione da prendere
  if (!weekHeavy()) return contAfter(weekGo());
  if ($('#avOv')) return;
  const o = document.createElement('div'); o.id = 'avOv'; o.innerHTML = `<div><b>${weekHeavy()}</b><span>Può volerci qualche secondo.</span><span id="avTx"></span></div>`; document.body.appendChild(o);
  setTimeout(() => weekGoA().then(r => { const go = () => { o.remove(); contAfter(r); }; if (S.week !== JULY_W || typeof avSave !== 'function') return go(); const t = $('#avTx'); if (t) t.textContent = 'Salvo la partita…'; avSave(go); }, e => { o.remove(); console.error(e); saveLocal(); render(); }), 60);   // prima si vede l'avviso, poi si lavora
}
// V.0.139.2: le settimane in cui si muove tutto il mondo del calcio
function weekHeavy() { return S.week === JULY_W - 1 ? 'Primo luglio: contratti, ritiri e vivai' : S.week === JULY_W + 1 ? 'Si sorteggiano i calendari' : S.week >= SEASON_WEEKS ? 'Comincia la nuova stagione' : S.week >= END_WEEK ? 'Calciomercato estivo' : ''; }
// una settimana, con il segno di dove siamo: se l'app si ferma o ci mette troppo resta un codice
function weekGo() {
  const k = S.season + ':' + S.week, t = Date.now(); if (typeof gpFase === 'function') gpFase('settimana ' + k);
  let rec; try { flowBegin(); rec = advanceWeek(); flowSetup(); } catch (e) { if (typeof gpFase === 'function') gpFase('gioco'); throw e; }   // V.0.173.0: dopo un errore il segno non resta sulla settimana
  weekEnd(k, t); return rec;
}
function weekEnd(k, t) {
  if (typeof gpFase === 'function') gpFase('gioco');
  const s = Math.round((Date.now() - t) / 1000); if (s >= 60 && typeof gpErr === 'function') gpErr(205, { message: `settimana ${k}: ${s} secondi, ${S.clubs.length} club, ${DB && DB.pl ? Object.keys(DB.pl).length : 0} giocatori` }, false);
}
// V.0.139.4: la settimana pesante a bocconi: prima il 1° luglio, poi la settimana, poi il mercato; intanto lo schermo e «Ferma» rispondono e non si salva
async function weekGoA() {
  if (typeof genSlow !== 'function' || typeof dbOn !== 'function' || !dbOn()) return weekGo();
  const k = S.season + ':' + S.week, t = Date.now(), fz = x => { if (typeof gpFase === 'function') gpFase('settimana ' + k + ' ' + x); const e = $('#avTx'); if (e && !(AV && AV.stop)) e.textContent = WK_LAB[x] || e.textContent; };
  WK_BUSY = true; let rec;
  try {
    fz('avvio'); flowBegin();
    if (S.week === JULY_W - 1) await genSlow(julyG(), JULY_W, fz);
    fz('settimana'); DB_LATER = []; let l; try { rec = advanceWeek(); } finally { l = DB_LATER; DB_LATER = null; }
    await new Promise(r => setTimeout(r, 4));
    for (const g of l) { fz('mercato'); await genSlow(g(), null, fz); }
    flowSetup();
  } catch (e) { if (typeof gpFase === 'function') gpFase('gioco'); throw e; } finally { WK_BUSY = false; CO_ALL = false; }
  weekEnd(k, t); return rec;
}
const WK_LAB = { premi: 'I premi della stagione…', storico: 'Le statistiche dei giocatori…', crescita: 'I giocatori crescono e invecchiano…', prestiti: 'Prestiti e riscatti…', contratti: 'I contratti in scadenza…', vivai: 'I settori giovanili…', femminile: 'Il calcio femminile…', panchine: 'Le panchine…', rose: 'Si completano le rose…', mercato: 'Il calciomercato…' };
function contAfter(rec) {
  saveLocal(); render();
  const f = flowCur();
  if (f && f.match) toast('Settimana di partita: prima le notizie, poi la partita');
  else if (rec && rec.coach) toast(`${rec.home ? 'vs' : '@'} ${rec.opp}: ${rec.gf}-${rec.ga}`);
  else if (rec) {
    if (rec.played) toast(`${rec.home ? 'vs' : '@'} ${rec.opp}: ${rec.gf}-${rec.ga} · voto ${rec.voto}${rec.g ? ' · ⚽×' + rec.g : ''}${rec.a ? ' · assist ' + rec.a : ''}`);
    else toast(`${rec.home ? 'vs' : '@'} ${rec.opp}: ${rec.gf}-${rec.ga} · ${rec.why}`);
  }
}

const VIEWS = {};
VIEWS.vita = () => vitaPage(); const BIND_VITA = () => vitaPageBind();
VIEWS.social = () => socView();   // V.0.31.0: la pagina Vita
const BIND = {};
BIND.vita = BIND_VITA; BIND.social = () => socBind();

VIEWS.naz = () => natView(); BIND.naz = () => natBind();
VIEWS.giov = () => ytView(); BIND.giov = () => ytBind();
VIEWS.home = () => {
  const p = S.player, c = myClub(), o = ovr(), [pl, ph] = scoutPotential(), s = S.ss;
  const last = S.myRes.slice(-5).reverse();
  const msgs = S.msgs.slice(0, 5);
  if (p.status === 'retired') return retiredView();
  return `<div class="grid">
   <div class="card hl"><div class="row">${crest(c, true)}<div><h2 style="margin:0">${esc(p.nome)} ${esc(p.sopr ? '«' + p.sopr + '» ' : '')}${esc(p.cognome)}</h2>
     <span class="mute">${ageNow()} anni · ${ROLES[p.ruolo].name} · piede ${p.piede}</span></div></div>
     <div class="kv" style="margin-top:12px">
      <span>Squadra</span><span>${c ? esc(c.name) : p.disc ? esc(p.disc.n) + ' <span class="mute">(' + (p.disc.k === 'c5' ? 'calcio a 5' : 'beach soccer') + (typeof futMyLvl === 'function' ? ', ' + esc(futMyLvl()) : '') + ')</span>' : 'Nessuna (svincolato)'}</span>
      <span>Categoria</span><span>${esc(myLabel())}</span>
      ${p.contract ? `<span>Contratto</span><span>fino al 30 giugno ${cnEnd(p.contract, 'player')} · ${eur(p.contract.salary)}/anno <button data-cn style="margin-left:6px">Dettagli</button></span>` : ''}
      ${p.acc && S.clubs[p.acc.m.offer.clubId] ? `<span>Prossima squadra</span><span><a class="lnk" data-lc="${p.acc.m.offer.clubId}">${esc(club(p.acc.m.offer.clubId).name)}</a>, dal ${esc(p.acc.d)}</span>` : ''}
      <span>Livello attuale</span><span>${starStr(stars(o))}</span>
      <span>Potenziale (stima)</span><span>${starStr(stars(pl))} – ${starStr(stars(ph))}</span>
      ${ageNow() < 20 ? `<span>Tra i coetanei</span><span>${peerLabel(o)}</span>` : `<span>Livello da</span><span>${levelLabel(o)}</span>`}
      <span>Morale</span><span>${moraleTxt(p.morale)}</span>
      <span>Condizione</span><span>${uiBar(p.cond, { full: 1 })}</span>
      ${p.injury ? `<span>Infortunio</span><span class="bad-t">${esc(p.injuryName)} · ${p.injury} sett.</span>` : ''}
      ${p.squal > 0 ? `<span>Squalifica</span><span class="bad-t">${p.squal} ${p.squal > 1 ? 'partite' : 'partita'}</span>` : ''}
      ${p.benched > 0 ? `<span>Mister</span><span class="bad-t">fuori la prossima partita</span>` : ''}
      ${p.captain ? `<span>Fascia</span><span class="gold">Capitano</span>` : p.vice ? `<span>Fascia</span><span>Vice capitano</span>` : ''}
      ${p.latoTrial ? `<span>In prova</span><span>da ${LATI[p.ruolo][p.latoTrial.lato].toLowerCase()} (la tua posizione: ${LATI[p.ruolo][p.lato || 'c'].toLowerCase()})</span>` : ''}
      ${p.trial ? `<span>In prova</span><span>da ${ROLES[p.trial.role].name.toLowerCase()} (il tuo ruolo: ${ROLES[p.ruolo].name.toLowerCase()})</span>` : ''}
      ${c ? `<span>Mister</span><span>${esc(misterName())} · fiducia: ${fidTxt(p.fid).toLowerCase()}</span><span>Spogliatoio</span><span>${spBar(p.sp)}</span>` : ''}
     </div></div>
   <div class="card"><h3>Stagione ${seasonLabel(S.season)}</h3>
     <div class="kv"><span>Presenze</span><span>${s.pres}${s.presPS && p.status === 'youth' ? ` (di cui ${s.presPS} in prima squadra)` : ''}</span>
     <span>Minuti</span><span>${s.min}</span><span>Gol</span><span>${s.gol}</span><span>Assist</span><span>${s.ass}</span>
     <span>Cartellini</span><span>${s.gialli || 0} 🟨 · ${s.rossi || 0} 🟥${p.diff ? ` <span class="mute">(${p.diff} ammonizioni in stagione)</span>` : ''}</span>
     ${s.posti ? `<span>Posizioni</span><span>${Object.entries(s.posti).sort((x, y) => y[1] - x[1]).map(([k, n]) => esc(POSTI[k].n) + ' ' + n).join(' · ')}</span>` : ''}
     <span>Voto medio</span><span>${s.voti.length ? perf().toFixed(2) : '—'}</span></div>
     <h3 style="margin-top:14px">Ultime partite</h3>${resTable(last)}</div>
   <div class="card"><h3>Posta recente</h3>${msgs.map(m => `<div class="msg ${m.read ? '' : 'unread'}" data-m="${m.id}"><div><div class="t">${esc(m.title)}${m.state === 'open' ? ' <span class="pill gold">da decidere</span>' : ''}</div><div class="f">${esc(m.from)}</div></div></div>`).join('') || '<p class="mute">Nessun messaggio</p>'}</div>
  </div>`;
};
BIND.home = () => { if ($('#bCoach')) $('#bCoach').onclick = () => { initCoach(); saveLocal(); VIEW = 'lavoro'; render(); }; if ($('#bExec')) $('#bExec').onclick = () => { initExec('player'); saveLocal(); VIEW = 'lavoro'; render(); }; bindMsgs(); };
const bindMsgs = () => document.querySelectorAll('.msg').forEach(x => x.onclick = () => { VIEW = 'posta'; SEL.msg = +x.dataset.m; render(); });

function peerLabel(o) {
  const r = o / (38 * interp(AGE_CURVE, ageFloat()));
  return r > 1.7 ? '<span class="gold">Un talento raro</span>' : r > 1.3 ? '<span class="ok-t">Tra i migliori</span>' : r > 1.05 ? '<span class="ok-t">Sopra la media</span>' : r > 0.85 ? 'Nella media' : '<span class="bad-t">Indietro</span>';
}
function moraleTxt(m) { return m > 85 ? '<span class="ok-t">Ottimo</span>' : m > 65 ? '<span class="ok-t">Buono</span>' : m > 45 ? 'Discreto' : m > 25 ? '<span class="bad-t">Basso</span>' : '<span class="bad-t">Pessimo</span>'; }
function resTable(list) {
  if (!list.length) return '<p class="mute">Nessuna partita giocata</p>';
  return `<table>${list.map(r => {
    const res = r.gf > r.ga ? 'ok-t' : r.gf < r.ga ? 'bad-t' : '';
    return `<tr><td>${r.home ? 'Casa' : 'Trasf.'}</td><td>${linkify(r.opp)}${r.senior && S.player.status === 'youth' ? ' <span class="pill">1ª squadra</span>' : ''}</td><td class="n ${res}"><b>${r.gf}-${r.ga}</b></td>
     <td class="n">${r.played ? (r.pos ? `<span class="mute" title="${esc(POSTI[r.pos].n)}" style="font-size:.75rem">${r.pos}</span> ` : '') + (r.voto != null ? r.voto.toFixed(1) : '') + (r.g ? ' ⚽' + (r.g > 1 ? r.g : '') : '') + (r.yc ? ' 🟨' : '') + (r.rc ? ' 🟥' : '') : '<span class="mute">' + esc(r.why) + '</span>'}</td></tr>`;
  }).join('')}</table>`;
}

VIEWS.posta = () => {
  const sel = S.msgs.find(m => m.id === SEL.msg) || S.msgs[0];
  if (sel) sel.read = true;
  return `<div class="grid posta-grid" style="grid-template-columns:minmax(260px,1fr) 2fr">
   <div class="card posta-list" style="padding:0;max-height:75vh;overflow:auto">${postaBar()}${postaList().map(m => `<div class="msg ${m.read ? '' : 'unread'}${m.state === 'open' ? ' dec' : ''}" data-m="${m.id}" ${sel && m.id === sel.id ? 'style="background:#2c2550"' : ''}>
     <span class="mi">${uiIcon(msgIcon(m))}</span><div><div class="t">${esc(m.title)}</div><div class="f">${esc(m.from)} · ${seasonLabel(m.season)} sett. ${m.week}${m.state === 'open' ? ' · <span class="gold">da decidere</span>' : ''}</div></div></div>`).join('')}</div>
   <div class="card posta-det">${sel ? `<h2>${linkify(sel.title)}</h2>${pnFrom(sel)}${sel.type === 'matchpre' && sel.body.split('\n\n').length >= 3 ? (() => { const b = sel.body.split('\n\n'); return `<div class="msgbody" style="white-space:pre-line">${linkify(b[0])}</div><div class="lm-pre-grid" style="margin-top:10px"><div class="msgbody" style="white-space:pre-line;font-size:.92rem">${linkify(b[1])}</div><div class="msgbody" style="white-space:pre-line;font-size:.92rem">${linkify(b[2])}</div></div><div class="msgbody mute" style="white-space:pre-line;margin-top:10px">${linkify(b.slice(3).join('\n\n'))}</div>`; })() : `<div class="msgbody" style="white-space:pre-line">${linkify(sel.body)}</div>`}${typeof plMsgBox === 'function' ? plMsgBox(sel) : ''}${typeof mtBox === 'function' ? mtBox(sel) : ''}
     ${sel.type === 'offer' && sel.offer ? offerBox(sel) : ''}${sel.type === 'joboffer' ? jobOfferBox(sel) : ''}${['execjob', 'sellofer', 'execswitch'].includes(sel.type) ? execOfferBox(sel) : ''}${sel.type === 'mkneg' && typeof mkNegBox === 'function' ? mkNegBox(mkNeg(sel.neg)) : ''}${sel.type === 'pres' && sel.state === 'open' ? `<div class="row" style="margin-top:14px;flex-wrap:wrap;gap:6px">${sel.opts.map(([t, k], i) => `<button class="${i === 0 ? 'pri' : ''}" data-pc="${sel.id}" data-k="${k}">${esc(t)}</button>`).join('')}</div>` : ''}${sel.type === 'mkrisc' && sel.state === 'open' ? `<div class="row" style="margin-top:14px"><button class="ok" data-acc="${sel.id}">Lo riscattiamo</button><button class="no" data-dec="${sel.id}">Torna alla sua società</button></div>` : ''}${sel.type === 'event' ? eventBox(sel) : ''}${sel.type === 'smsug' && typeof smsugBox === 'function' ? smsugBox(sel) : ''}${sel.type === 'dd' && sel.ddl ? `<div class="row" style="margin-top:10px"><button class="pri" data-dd="${sel.id}">⏱️ Segui la diretta</button></div>` : ''}${typeof famMsgBox === 'function' ? famMsgBox(sel) : ''}${sel.type === 'caldraw' ? `<div class="row" style="margin-top:10px;gap:8px">${sel.dfull ? `<button class="pri" data-cdraw="${sel.id}">📅 Guarda il sorteggio</button><button data-cdraw="${sel.id}" data-now="1">Scopri subito</button>` : `<button data-cdraw="${sel.id}">📅 Rivedi il sorteggio</button>`}</div>` : ''}${sel.type === 'draw' ? `<div class="row" style="margin-top:10px;gap:8px">${sel.dfull ? `<button class="pri" data-draw="${sel.id}">🎱 Guarda il sorteggio</button><button data-draw="${sel.id}" data-now="1">Scopri subito</button>` : `<button data-draw="${sel.id}">🎱 Rivedi il sorteggio</button>`}</div>` : ''}
     ${(sel.type === 'mkopt' || sel.type === 'mkopz') && sel.state === 'open' ? `<div class="row" style="margin-top:14px"><button class="ok" data-acc="${sel.id}">${sel.type === 'mkopt' ? 'Esercitiamo l\'opzione' : 'Lo teniamo un altro anno'}</button><button class="no" data-dec="${sel.id}">No</button></div>` : ''}
     ${sel.type === 'career' && sel.state === 'open' ? `<div class="row" style="margin-top:16px"><button class="no" data-acc="${sel.id}">Mi ritiro</button><button class="ok" data-dec="${sel.id}">Ci provo comunque</button></div>` : ''}
     ${sel.state && sel.state !== 'open' && sel.type !== 'event' && sel.type !== 'mkneg' && sel.type !== 'pres' ? `<p class="mute" style="margin-top:14px">${{ accepted: '✔ Accettata', declined: '✖ Rifiutata', expired: '⌛ Scaduta', neg: '⏳ In trattativa: la risposta arriva la settimana prossima', answ: '↩ Hanno risposto: la trovi in Posta' }[sel.state] || ''}${sel.type === 'offer' && sel.res ? ' · ' + esc(sel.res) : ''}</p>` : ''}`
    : '<p class="mute">Nessun messaggio</p>'}</div></div>`;
};
function eventBox(m) {
  const ev = EVENTS.find(e => e.k === m.ev), L = evLabels(m);
  if (m.state === 'open' && ev) return `<div class="card" style="margin-top:14px;background:var(--panel2)"><b>Cosa fai?</b>
    <div class="col" style="display:flex;flex-direction:column;gap:8px;margin-top:10px">${L.map((o, i) => `<button class="${i === 0 ? 'ok' : ''}" data-ev="${m.id}" data-i="${i}" style="text-align:left">${esc(o)}</button>`).join('')}</div>
    <p class="mute" style="font-size:.8rem;margin-top:8px">Se non decidi entro la prossima settimana: «${esc(L[ev.def || 0] || '')}».</p></div>`;
  return m.res ? `<div class="card" style="margin-top:14px;background:var(--panel2)">${esc(m.res)}</div>` : '';
}
function offerBox(m) {
  const c = club(m.offer.clubId), o = m.offer, er = o.kind === 'renew' ? null : expectedRole(c.id, o.kind === 'youth' ? 'youth' : 'senior');
  return `<div class="card" style="margin-top:14px;background:var(--panel2)"><div class="row">${crest(c, true)}<div><b><a class="lnk" data-lc="${c.id}">${esc(c.name)}</a></b><br>
    <span class="mute">${lgName(c)}${!c.nat && TIERS[c.tier].gironi > 1 ? ' · girone ' + GIRONI[c.girone] : ''}</span></div></div>
    <div class="kv" style="margin-top:10px">${dvRow(c)}<span>Strutture</span><span>${starStr(clamp(TIERS[c.tier].fac * 5 + (c.facB || 0) * 0.5, 0.5, 5))}</span>
    <span>Livello squadra</span><span>${starStr(stars(o.kind === 'youth' ? c.youth : c.str))}</span>
    ${er ? `<span>Ruolo previsto</span><span class="${er.k >= 2 ? 'ok-t' : er.k < 0 ? 'bad-t' : ''}">${er.t}</span>` : ''}
    ${o.kind === 'youth' ? `<span>Squadra</span><span>${esc((catNext(c) || { name: '' }).name)} · ${esc(ylvlName(c, catNext(c)))}</span>` : ''}
    ${o.loan ? `<span>Formula</span><span>${o.lt ? esc(lnDesc(Object.assign({ u: lnEnd(o.lt.d) }, o.lt))) : 'prestito fino al 30 giugno' + (o.dr ? ', con diritto di riscatto' : '')}</span>${o.lt && o.lt.nc && o.lt.f !== 'pre' ? `<span>Se riscattato</span><span>${o.lt.nc.years} anni a ${eur(o.lt.nc.salary)} a stagione</span>` : ''}` : o.pz ? '<span>Formula</span><span>precontratto: parametro zero dalla prossima stagione</span>' : o.fee ? `<span>Trasferimento</span><span>${eur(o.fee)} alla tua società (accordo già fatto)</span>` : ''}
    ${o.years ? `<span>Durata</span><span>${o.years} ${o.years > 1 ? 'anni' : 'anno'}</span><span>Ingaggio</span><span>${eur(o.salary)} / stagione${S.player.agent && S.player.agent.c ? ` (al procuratore il ${S.player.agent.c}%)` : ''}</span>` : ''}${o.cc && typeof ccTxt === 'function' ? `<span>Clausole</span><span>${esc(ccTxt(o.cc))}</span>` : ''}${o.clau ? '<span>Clausola</span><span class="ok-t">pagata: la tua società non può opporsi</span>' : ''}</div>
    ${m.state === 'open' ? `<p class="mute" style="font-size:.82rem;margin:10px 0 0">Tocca il nome della società per vedere rosa, concorrenti nel tuo ruolo, mister, storico e ambizioni.</p>${trfNota(m) ? `<p style="margin:8px 0 0">${uiIcon('cal')} ${esc(trfNota(m))}</p>` : ''}<div class="row" style="margin-top:10px"><button class="ok" data-acc="${m.id}">Accetta</button>${o.kind !== 'youth' && !o.loan && (o.nr || 0) < 2 && typeof pNegotiate === 'function' ? `<button data-neg="${m.id}">Tratta</button>` : ''}${o.fee && o.from != null && !o.loan && !o.pz && !o.lreq && typeof plLoanAsk === 'function' ? `<button data-plr="${m.id}" title="Chiedi che invece della cessione sia un prestito: così puoi tornare">Chiedi il prestito</button>` : ''}<button class="no" data-dec="${m.id}">Rifiuta</button></div>` : ''}</div>`;
}
/* V.0.99.0 — Posta filtrabile: per tipo e con la ricerca nel testo */
const POF = { f: 'all', q: '' };
const POF_L = [['all', 'Tutte'], ['unr', 'Da leggere'], ['dec', 'Da decidere'], ['match', 'Partite'], ['mkt', 'Mercato e contratti'], ['club', 'Stampa e società'], ['vita', 'Vita']];
const POF_IC = { match: ['ball', 'trophy'], mkt: ['doc', 'agent', 'eye'], club: ['phone', 'gavel', 'chart', 'mail'], vita: ['heart', 'medical', 'coin'] };
function postaList() {
  const q = POF.q.trim().toLowerCase();
  return S.msgs.filter(m => (POF.f === 'all' || (POF.f === 'unr' ? !m.read : POF.f === 'dec' ? m.state === 'open' : (POF_IC[POF.f] || []).includes(msgIcon(m))))
    && (!q || ((m.title || '') + ' ' + (m.from || '') + ' ' + (m.body || '')).toLowerCase().includes(q)));
}
function postaBar() {
  const n = k => k === 'unr' ? S.msgs.filter(m => !m.read).length : k === 'dec' ? S.msgs.filter(m => m.state === 'open').length : 0;
  return `<div class="posta-bar"><div class="row" style="gap:4px;flex-wrap:wrap">${POF_L.map(([k, l]) => `<button class="chip${POF.f === k ? ' on' : ''}" data-pof="${k}">${l}${n(k) ? ' <b>' + n(k) + '</b>' : ''}</button>`).join('')}</div>
    <div class="row" style="gap:6px;margin-top:6px"><input id="pofQ" placeholder="Cerca nella posta (nome, squadra, parola…)" value="${esc(POF.q)}" style="flex:1">${S.msgs.some(m => !m.read) ? '<button id="pofRead" title="Segna tutte come lette">✓ Tutte lette</button>' : ''}</div></div>`;
}
BIND.posta = () => {
  document.querySelectorAll('[data-pof]').forEach(b => b.onclick = () => { POF.f = b.dataset.pof; render(); });
  if ($('#pofQ')) { const q = $('#pofQ'); q.oninput = () => { POF.q = q.value; clearTimeout(q._t); q._t = setTimeout(() => { render(); const z = $('#pofQ'); if (z) { z.focus(); z.setSelectionRange(z.value.length, z.value.length); } }, 350); }; }
  if ($('#pofRead')) $('#pofRead').onclick = () => { S.msgs.forEach(m => { if (m.state !== 'open') m.read = true; }); saveLocal(); render(); };
  if (typeof plMsgBind === 'function') plMsgBind();
  if (typeof mtBind === 'function') mtBind();
  document.querySelectorAll('.msg').forEach(x => x.onclick = () => { SEL.msg = +x.dataset.m; render(); if (innerWidth <= 760) { window.scrollTo(0, 0); const v = $('#view'); if (v) v.scrollTop = 0; } });   // da smartphone il messaggio è sopra l'elenco
  document.querySelectorAll('[data-acc]').forEach(b => b.onclick = () => { acceptOffer(+b.dataset.acc); saveLocal(); render(); });
  document.querySelectorAll('[data-dec]').forEach(b => b.onclick = () => { declineOffer(+b.dataset.dec); saveLocal(); render(); });
  document.querySelectorAll('[data-plr]').forEach(b => b.onclick = () => { toast(plLoanAsk(+b.dataset.plr)); saveLocal(); render(); });
  document.querySelectorAll('[data-neg]').forEach(b => b.onclick = async () => {
    const m = S.msgs.find(z => z.id === +b.dataset.neg); if (!m) return; const o = m.offer, a = agentOf();
    const r = await modal('Tratta il contratto', `<p>Offerta: ${eur(o.salary)} a stagione per ${o.years} ${o.years > 1 ? 'anni' : 'anno'}.${a ? ` Ci pensa il tuo procuratore, ${esc(a.n)}.` : ' Senza procuratore tratti da solo: un buon procuratore strappa di più.'}</p>
      <label>Ingaggio che chiedi (€ a stagione)</label><input id="nW" type="number" step="100" value="${Math.round(o.salary * 1.12 / 100) * 100}">
      <label>Durata che chiedi</label><select id="nY">${[1, 2, 3, 4, 5].map(k => `<option ${k === o.years ? 'selected' : ''}>${k}</option>`).join('')}</select>
      ${typeof TR_PCL !== 'undefined' ? `<label style="margin-top:8px">Clausole che chiedi</label><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:2px 10px">${TR_PCL.filter(([k]) => k === 'nopt' ? o.cc && o.cc.opt : !(o.cc && o.cc[k])).map(([k, t]) => `<label style="display:flex;gap:6px;align-items:center;font-weight:normal"><input type="checkbox" data-ncl="${k}" style="width:auto"> ${esc(t)}</label>`).join('')}</div>` : ''}
      <p class="mute" style="font-size:.8rem">Il club risponde la settimana dopo. Chiedere troppo può far ritirare l'offerta. Le clausole il club può concederle o no, una per una.</p>`, [['Annulla'], ['Chiedi', 'pri']], () => ({ w: +$('#nW').value || 0, y: +$('#nY').value || 1, cl: [...document.querySelectorAll('[data-ncl]')].filter(e => e.checked).map(e => e.dataset.ncl) }));
    if (r.i !== 1) return; toast(pNegotiate(m.id, r.data.w, r.data.y, r.data.cl)); saveLocal(); render();
  });
  document.querySelectorAll('[data-ev]').forEach(b => b.onclick = () => { const r = resolveEvent(+b.dataset.ev, +b.dataset.i); saveLocal(); render(); if (r) toast(r.length > 120 ? r.slice(0, 117) + '…' : r); });
};

VIEWS.gioc = () => {
  const p = S.player, groups = {};
  ATTRS.forEach(([k, n, g]) => (groups[g] = groups[g] || []).push([k, n]));
  const order = p.ruolo === 'P' ? ['Portiere', 'Mentali', 'Fisici', 'Tecnici', 'Difensivi'] : ['Tecnici', 'Difensivi', 'Mentali', 'Fisici', 'Portiere'];
  const myc = p.status !== 'free' && p.clubId != null ? club(p.clubId) : null;   // V.0.42.0: intestazione stile FM
  return `${plHero({ nome: p.nome, cognome: p.cognome, ruolo: p.ruolo, lato: p.lato, ovr: ovr(), at: p.attrs, naz: p.naz, naz2: p.naz2, me: 1 }, myc, { age: ageNow(), num: p.maglia || '' })}<div class="grid">
   <div class="card"><h3>Dati personali</h3><div class="kv">
     <span>Nome</span><span>${esc(p.nome)} ${esc(p.cognome)}</span>${p.sopr ? `<span>Soprannome</span><span>${esc(p.sopr)}</span>` : ''}
     <span>Nato il</span><span>${new Date(p.nascita).toLocaleDateString('it-IT')} a ${esc(p.luogo)}${p.luogoN && p.luogoN !== 'ITA' ? ' (' + esc(nazName(p.luogoN)) + ')' : ''}</span><span>Età</span><span>${ageNow()} anni</span>
     ${orDatiHTML()}<span>Vive a</span><span>${typeof vaWhere === 'function' && S.vita && vaWhere() && vaWhere() !== p.citta ? esc(vaWhere()) + ' <span class="mute">(i tuoi sono a ' + esc(p.citta) + ')</span>' : esc(p.citta)}</span>
     ${typeof rcvLocked === 'function' && rcvLocked() ? rcvRowHTML() : `<span>Ruolo</span><span><select id="ruoloSel" style="width:auto">${Object.entries(ROLES).map(([k, r]) => `<option value="${k}" ${p.ruolo === k ? 'selected' : ''}>${r.name}</option>`).join('')}</select></span>`}
     ${p.ruolo !== 'P' && !(typeof rcvLocked === 'function' && rcvLocked()) ? `<span>Posizione preferita</span><span><select id="posSel" style="width:auto">${Object.keys(PG).filter(k => PG_R[k] === p.ruolo).map(k => `<option value="${k}" ${myNat() === k ? 'selected' : ''}>${PG[k]}</option>`).join('')}</select> <span class="mute" style="font-size:.8rem">dai Giovanissimi in su (calcio a 11)</span></span>` : ''}
     ${ageNow() >= 12 ? `<span>Interpretazione del ruolo</span><span>${typeof myStyleSel === 'function' ? myStyleSel() : ''} <span class="mute" style="font-size:.78rem">${(() => { const f = typeof myStyleFx === 'function' ? myStyleFx() : [1, 1]; return f[0] > 1.05 ? 'segni di più' : f[1] > 1.05 ? 'fai segnare di più' : 'equilibrato'; })()}</span></span>` : ''}
     ${typeof miHTML === 'function' ? miHTML() : ''}
     <span>Piede</span><span>${p.piede}</span><span>Maglia preferita</span><span>${p.numero}</span><span>Altezza da adulto</span><span>${p.altezza} cm</span>
     <span>Reputazione</span><span>${starStr(clamp(p.rep / 12, 0, 5))}</span><span>Risparmi</span><span>${eur(Math.round(p.money))}</span>
   </div>${typeof posGridHTML === 'function' && S.player.ruolo !== 'P' ? posGridHTML({ pp: myPosMap() }) : ''}<p class="mute" style="font-size:.8rem">Cambiare ruolo è possibile, ma gli attributi restano quelli: un attaccante che fa il portiere parte da zero.</p>
   <button id="bRit" class="no" style="margin-top:8px">Ritirati dal calcio giocato…</button></div>
   ${typeof pMarketCard === 'function' ? pMarketCardFull() : ''}
   <div class="card"><h3>Attributi</h3><div class="mute" style="font-size:.8rem;margin:-4px 0 8px">Le frecce indicano quanto sei cresciuto dall'inizio della stagione.</div><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px">
    ${order.map(g => `<div><div class="mute" style="font-size:.75rem;margin-bottom:4px">${g.toUpperCase()}</div>${groups[g].map(([k, n]) => {
      const v = p.attrs[k], t = v < 9.95 ? v.toFixed(1) : Math.round(v), d0 = S.attrStart ? v - S.attrStart[k] : 0;
      const dd = Math.abs(d0) >= 0.05 ? `<small class="${d0 > 0 ? 'ok-t' : 'bad-t'}">${d0 > 0 ? '▲' : '▼'}${Math.abs(d0).toFixed(1)}</small>` : '';
      return `<div class="attr"><span>${n}</span><span>${dd} <b class="${aCls(v)}">${t}</b></span></div>`;
    }).join('')}</div>`).join('')}</div></div></div>`;
};
// le richieste del calciatore alla società e al mister
function pReqHTML() {
  if (typeof rqPlayerList !== 'function' || !myClub()) return '';
  const l = rqPlayerList().filter(r => r.st !== 'no');
  if (!l.length) return '';
  return `<h3 style="margin-top:12px">Richieste alla società</h3><table class="stack">${l.map(r => `<tr><td><b>${esc(r.n)}</b><br><span class="mute" style="font-size:.8rem">${esc(r.d)}</span></td><td class="n" style="white-space:nowrap">${r.st === 'pend' ? '<span class="gold">in attesa</span>' : r.st === 'wait' ? `<span class="mute">tra ${r.wait} sett.</span>` : `<button data-prq="${r.k}">Chiedi</button>`}</td></tr>`).join('')}</table>`;
}
// mercato del calciatore: procuratore, richieste alla società, sessioni
function pMarketCardFull() { return pMarketCard() + (typeof scoutMeHTML === 'function' ? scoutMeHTML() : ''); }
function pMarketCard() {
  const p = S.player; if (!['senior', 'free'].includes(p.status) && !(p.status === 'youth' && ageNow() >= 14)) return '';
  const a = agentOf(), c = myClub(), rk = p.status === 'senior' && dbOn() ? pRank() : null;
  const reqT = { cess: '<span class="gold">sei sul mercato</span>', cessNo: '<span class="bad-t">cessione rifiutata dalla società</span>', pres: '<span class="gold">la società ti cerca un prestito</span>', presUp: '<span class="gold">la società ti cerca un prestito in categoria superiore</span>', fam: '<span class="gold">la società ascolta le offerte vicino alla tua famiglia</span>' }[p.req] || 'nessuna';
  return `<div class="card"><h3>Mercato, società e procuratore</h3><div class="kv">
    ${c ? `<span>Sessione</span><span style="font-size:.85rem">${mkSessTxt(c.tier, c, 1)}</span>` : ''}
    ${rk ? `<span>Nella tua squadra</span><span>${RANK_T[rk]}</span><span>Il tuo valore</span><span>${eur(pValue())}</span>` : ''}
    ${p.loan ? `<span>Presenze</span><span>${(() => { const sh = typeof lwPlayerShare === 'function' ? lwPlayerShare() : null; return sh == null ? 'troppo presto per dirlo' : Math.round(sh * 100) + '% delle partite'; })()} <button id="bLwCall" style="margin-left:6px">Chiama la tua società</button></span>` : ''}${p.loan ? `<span>Prestito</span><span>${txIt('dal ' + esc(club(p.loan.o).name))}: ${esc(lnDesc(p.loan))}${p.loan.c ? '' : ''}${p.loan.nc && p.loan.f !== 'pre' ? ` · se riscattato: ${p.loan.nc.years} anni a ${eur(p.loan.nc.salary)}` : ''}</span>` : ''}${p.rb && !p.loan ? `<span>Controriscatto</span><span>il ${esc(club(p.rb.o).name)} può riprenderti per ${eur(p.rb.v)} a fine stagione</span>` : ''}
    ${p.pre ? `<span>Precontratto</span><span>con ${esc(club(p.pre.clubId).name)}, dalla prossima stagione</span>` : ''}
    ${p.status === 'senior' ? `<span>Tua richiesta</span><span>${reqT}</span>` : ''}
    <span>Procuratore</span><span>${a ? `<b>${esc(a.n)}</b> · bravura ${starStr(clamp(a.q / 4, 0.5, 5))} · prende il ${a.c}% del tuo ingaggio${p.mand ? ' · <span class="gold">mandato: ' + esc(AG_MK[p.mand.k].toLowerCase()) + '</span>' : ''}` : 'nessuno'}</span></div>
    ${p.status === 'senior' && !p.loan ? `<div class="row" style="margin-top:10px;flex-wrap:wrap;gap:6px">${p.req ? '<button data-pq="none">Ritira la richiesta</button>' : '<button data-pq="cess">Chiedi la cessione</button><button data-pq="pres">Chiedi di andare in prestito</button>'}</div>` : ''}
    ${pReqHTML()}
  </div>${typeof agPanelHTML === 'function' ? agPanelHTML() : ''}<div class="card">
    <p class="mute" style="font-size:.8rem">Sotto contratto, chi ti vuole deve prima accordarsi con la tua società e solo nelle sessioni di mercato; con il contratto in scadenza, da gennaio puoi firmare un precontratto a parametro zero. Un procuratore bravo ti porta più offerte e tratta ingaggi migliori, ma prende una percentuale. Ogni offerta di contratto si può trattare (due volte al massimo).</p></div>`;
}
BIND.gioc = () => {
  document.querySelectorAll('[data-pq]').forEach(b => b.onclick = () => { toast(pRequest(b.dataset.pq) || ''); saveLocal(); render(); });
  document.querySelectorAll('[data-prq]').forEach(b => b.onclick = () => { toast(rqPlayerAsk(b.dataset.prq)); saveLocal(); render(); });
  document.querySelectorAll('[data-ag]').forEach(b => b.onclick = () => { toast(hireAgent(+b.dataset.ag)); saveLocal(); render(); });
  if ($('#bFireAg')) $('#bFireAg').onclick = () => { toast(fireAgent()); saveLocal(); render(); };
  if (typeof agPanelBind === 'function') agPanelBind();
  if ($('#bLwCall')) $('#bLwCall').onclick = () => { toast(lwPlayerCall()); saveLocal(); render(); };
  if ($('#stySel')) $('#stySel').onchange = e => { S.player.sty = e.target.value; saveLocal(); render(); toast('Interpretazione: ' + e.target.value.split(':')[1]); };
  if ($('#posSel')) $('#posSel').onchange = e => { const g = e.target.value, p = S.player; p.posN = g; p.lato = POSTI[{ DC: 'DC', MED: 'MED', CC: 'CC', MEZ: 'CC', TRQ: 'TRQ', PC: 'PC' }[g] || g] ? POSTI[{ DC: 'DC', MED: 'MED', CC: 'CC', MEZ: 'CC', TRQ: 'TRQ', PC: 'PC' }[g] || g].s : 'c'; p.latoTrial = null; p.ppK = null; saveLocal(); render(); toast('Posizione preferita: ' + PG[g].toLowerCase()); };
  if ($('#ruoloSel')) $('#ruoloSel').onchange = e => { S.player.ruolo = e.target.value; S.player.trial = null; saveLocal(); render(); toast('Ruolo cambiato'); };
  $('#bRit').onclick = async () => {
    const r = await modal('Ritirarsi?', `Vuoi davvero chiudere qui la carriera da calciatore, a ${ageNow()} anni? Non si torna indietro.`, [['No, continuo'], ['Sì, mi ritiro', 'no']]);
    if (r.i === 1) { retire('scelta'); saveLocal(); VIEW = 'home'; render(); }
  };
};

// V.0.25.3: che cosa migliora ogni extra
function persWhat(k, short) {
  const P = PERS[k]; if (!P) return '';
  const an = Object.fromEntries(ATTRS.map(a => [a[0], a[1].toLowerCase()]));
  const w = Object.entries(P.w || {}).sort((a, b) => b[1] - a[1]);
  const t = (short ? w.slice(0, 2) : w).map(([a, v]) => short ? an[a] : `${an[a]} ${'●'.repeat(Math.max(1, Math.round(v)))}`);
  if (P.rec) t.push(short ? 'recupero' : 'recupero della condizione' + (P.inj && P.inj < 1 ? ', meno infortuni' : ''));
  if (!short && P.inj > 1) t.push('più rischio di infortuni');
  if (!short && P.cost) t.push(P.cost + ' € a seduta');
  return t.join(', ') || (short ? 'riposo' : 'solo riposo');
}
function persLegendHTML(pl) {
  return `<details class="card"><summary><b>Cosa migliora ogni extra</b> <span class="mute">— ${pl.length - 1} attività</span></summary><table class="nostack">${pl.filter(k => k !== 'riposo').map(k => `<tr><td><b>${esc(PERS[k].s)}</b><br><span class="mute" style="font-size:.78rem">${esc(PERS[k].n)}</span></td><td style="font-size:.85rem">${esc(persWhat(k))}</td></tr>`).join('')}</table>
    <p class="mute" style="font-size:.78rem">I pallini dicono quanto pesa l'extra su quella caratteristica. Gli extra si sbloccano con l'età.</p></details>`;
}
VIEWS.allen = () => {
  const p = S.player, c = myClub(), fid = p.fid, age = ageNow();
  const minW = Math.min(S.week + 1, 52);
  if (!SEL.wk || SEL.wk < minW) SEL.wk = minW;
  const wk = SEL.wk, tw = trainingWeek(wk), ws = weekDate(S.season, wk), past = wk <= S.week;
  const pl = persList();
  const persOpts = (cur, prefix, light) => (light ? ['riposo', 'video', 'piscina', 'yoga', 'fisio', 'analisi', 'compiti'].filter(k => pl.includes(k)) : pl)
    .map(k => `<option value="${k}" ${cur === k ? 'selected' : ''} title="${esc(persWhat(k))}">${prefix}${esc(PERS[k].n)}${PERS[k].cost ? ' (' + PERS[k].cost + ' €)' : ''} — ${esc(persWhat(k, true))}</option>`).join('');
  const cellCls = (s) => s.kind === 'match' ? (s.v === 'nomatch' ? 's-skip' : 's-match') : s.kind === 'team' ? (s.v === 'team' ? 's-' + s.sess : s.v === 'skip' ? 's-skip' : 's-solo') : (s.v === 'riposo' || s.v === 'compiti' ? 'p-rest' : 's-solo');
  const slotSel = (s, i, k) => {
    let o;
    if (s.kind === 'inj') return `<select class="fsel s-skip" disabled><option>🩹 Infortunato · fisioterapia</option></select>`;
    if (s.kind === 'match' && s.out) { const why = { inj: 'infortunato', squal: 'squalificato', bench: 'fuori per scelta del mister', perm: 'in permesso' }[s.out], opp = (s.m.home ? 'vs ' : '@ ') + esc(S.clubs[s.m.opp].name);
      return `<select class="fsel ${s.v === 'tribuna' ? 's-match' : 's-skip'}" data-d="${i}" data-f="s${k}" ${past ? 'disabled' : ''} title="Non giochi: ${why}"><option value="tribuna" ${s.v === 'tribuna' ? 'selected' : ''}>👀 ${opp} · vado a vedere i compagni</option><option value="casa" ${s.v === 'casa' ? 'selected' : ''}>🏠 ${opp} · resto a casa</option></select>`; }
    if (s.kind === 'match') o = `<option value="match" ${s.v === 'match' ? 'selected' : ''}>⚽ ${s.m.home ? 'vs' : '@'} ${esc(S.clubs[s.m.opp].name)}${s.m.senior && p.status === 'youth' ? ' (1ª squadra)' : ''}</option><option value="nomatch" ${s.v === 'nomatch' ? 'selected' : ''}>✖ Non vado alla partita</option>`;
    else if (s.kind === 'team') o = `<option value="team" ${s.v === 'team' ? 'selected' : ''}>${SESS[s.sess].n}</option><option value="skip" ${s.v === 'skip' ? 'selected' : ''}>✖ Salto (riposo)</option>` + persOpts(s.v, '✖ Salto e faccio: ');
    else o = persOpts(s.v, '', s.post || tw.injured);
    return `<select class="fsel ${cellCls(s)}" data-d="${i}" data-f="s${k}" ${past ? 'disabled' : ''}>${o}</select>`;
  };
  const dates = tw.days.map((d, i) => { const dt = new Date(ws); dt.setDate(dt.getDate() + i); return dt; });
  const maxL = Math.max(3, ...tw.dayLoad);
  const rowsLbl = trainLevel() && ['baby', 'base', 'youthAma', 'youthPro'].includes(trainLevel()) && age < 19 ? ['Squadra · pomeriggio', 'Squadra · seconda parte'] : trainLevel() && ['ama2', 'ama3'].includes(trainLevel()) ? ['Squadra · sera', 'Squadra · seconda parte'] : ['Sessione 1', 'Sessione 2'];
  const focus = PERS_GROUPS.map(([n, ks]) => [n, ks.reduce((a, k) => a + (tw.w[k] || 0), 0)]);
  const fmax = Math.max(1, ...focus.map(x => x[1]));
  const warn = [];
  if (tw.skipped) warn.push(`Salti ${tw.skipped} ${tw.skipped > 1 ? 'sedute' : 'seduta'} di squadra: il mister se ne accorge.`);
  if (tw.injured) warn.push(`Sei infortunato (${p.injuryName}, ancora ${p.injury} ${p.injury > 1 ? 'settimane' : 'settimana'}): niente allenamenti di squadra né partite. Puoi fare solo recupero e attività leggere.`);
  if (tw.out && tw.out !== 'inj') warn.push(tw.out === 'perm' ? 'La società ti ha dato un permesso: questa partita la salti, e nessuno te ne farà una colpa.' : tw.out === 'squal' ? `Sei squalificato (ancora ${p.squal} ${p.squal > 1 ? 'partite' : 'partita'}): puoi allenarti, ma la partita la guardi dalla tribuna.` : 'Il mister ti lascia fuori dalla prossima partita: allenati bene per riprenderti il posto.');
  if (tw.out) warn.push('Andare a vedere i compagni migliora il rapporto con lo spogliatoio; restare a casa lo peggiora un po\'.');
  if (tw.skipMatch) warn.push('Non vai alla partita: la fiducia del mister crolla.');
  if (tw.load * tw.im.g > 11) warn.push('Settimana molto pesante: stanchezza e rischio infortuni salgono.');
  if (tw.cost) warn.push(`Spese per gli extra a pagamento: ${eur(tw.cost)} (hai ${eur(Math.round(p.money))}).`);
  return `<div class="grid" style="grid-template-columns:minmax(0,1fr)">
   <div class="card"><div class="row" style="justify-content:space-between">
     <div><h3 style="margin:0">Programma — settimana ${wk}${tw.off ? ' · ' + esc(tw.plan.label) : ''}</h3><div class="mute" style="margin-top:4px">${c ? `Mister <b>${esc(misterName())}</b> · stile ${STILI[(myMister() || c).style]} · ${esc(tw.plan.label)}` : esc(tw.plan.label)}</div></div>
     <div class="row"><button id="wPrev" ${wk <= minW ? 'disabled' : ''}>◀</button><b style="min-width:11em;text-align:center">${dates[0].toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })} – ${dates[6].toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })}</b><button id="wNext" ${wk >= 52 ? 'disabled' : ''}>▶</button><button id="wNow">Prossima</button></div></div>
     <div class="fmwrap"><table class="fm nostack">
       <tr><th></th>${tw.days.map((d, i) => `<th class="${d.edited ? 'ed' : ''}">${GIORNI[i]}<small>${dates[i].getDate()}/${dates[i].getMonth() + 1}</small></th>`).join('')}</tr>
       ${[0, 1].map(k => `<tr><td class="rl">${rowsLbl[k]}</td>${tw.days.map((d, i) => `<td>${slotSel(d.slots[k], i, k)}</td>`).join('')}</tr>`).join('')}
       <tr class="xr"><td class="rl">I miei extra</td>${tw.days.map((d, i) => `<td><select class="fsel ${d.x === 'riposo' || d.x === 'compiti' ? 'p-rest' : 's-solo'}" data-d="${i}" data-f="x" ${past ? 'disabled' : ''}>${persOpts(d.x, '', d.match.length > 0 || d.inj)}</select></td>`).join('')}</tr>
       <tr><td class="rl">Carico</td>${tw.dayLoad.map(l => `<td><div class="lbar"><i style="width:${Math.min(100, l / maxL * 100)}%;background:${l > 3 ? 'var(--bad)' : l > 2 ? 'var(--warn)' : 'var(--ok)'}"></i></div></td>`).join('')}</tr>
     </table></div>
     <div class="row" style="margin-top:10px;gap:18px;font-size:.88rem"><span>Sedute di squadra: <b>${tw.n}/${tw.sched}</b></span><span>Sedute extra: <b>${tw.extraN}</b></span>
       <span>Indice di lavoro: <b class="${tw.work == null ? '' : tw.work >= 1.15 ? 'ok-t' : tw.work < 0.9 ? 'bad-t' : ''}">${tw.work == null ? '—' : tw.work.toFixed(2)}</b></span></div>
     ${warn.map(x => `<div class="warn">⚠ ${esc(x)}</div>`).join('')}
     <div class="row" style="margin-top:10px"><button id="bReset" ${past ? 'disabled' : ''}>Annulla le modifiche a questa settimana</button><button id="bTmpl" ${past ? 'disabled' : ''}>Azzera il mio programma abituale</button></div>
     <p class="mute" style="font-size:.82rem;margin:8px 0 0">Il tuo programma si ripete da solo nelle settimane successive. Se in un giorno che usi per te il mister mette allenamento o partita, vale quello del mister. Vacanze e sosta hanno un programma a parte.</p>
     <p class="mute" style="font-size:.82rem;margin:10px 0 0">Le sedute di squadra le decide il mister: puoi andarci, saltarle o sostituirle. La riga "I miei extra" e i giorni liberi sono tuoi. Gli extra disponibili cambiano con l'età (oggi puoi sceglierne ${pl.length - 1}): i più piccoli giocano al parchetto, poi arrivano corsa, palestra, analisi video, personal trainer.</p></div>
   <div class="grid">
    <div class="card"><h3>Cosa alleni questa settimana</h3>${focus.map(([n, v]) => `<div class="attr"><span>${n}</span><span style="flex:1;margin-left:12px"><div class="bar"><i style="width:${v / fmax * 100}%"></i></div></span></div>`).join('')}</div>
    <div class="card"><h3>Mister, squadra e tu</h3><div class="kv">
     <span>Impegno</span><span><select id="tImp" style="width:auto">${Object.entries(IMPEGNO).map(([k, v]) => `<option value="${k}" ${p.train.imp === k ? 'selected' : ''}>${v.n}</option>`).join('')}</select></span>
     <span>Fiducia del mister</span><span>${c ? uiBar(fid, { full: 1 }) : '—'}</span>
     <span>Giudizio</span><span>${c ? fidTxt(fid) : 'Nessun allenatore'}</span>
     <span>Spogliatoio</span><span>${c ? spBar(p.sp) : '—'}</span>
     <span>Condizione</span><span>${Math.round(p.cond)}%</span>
     <span>Lavoro scorsa stagione</span><span>${p.workLast == null ? '—' : p.workLast.toFixed(2) + (p.workLast >= 1.15 ? ' · stakanovista' : p.workLast < 0.9 ? ' · pigro' : ' · regolare')}</span>
     <span>Strutture</span><span>${starStr(c ? TIERS[c.tier].fac * 5 : 0.5)}</span></div></div>
   </div>
   ${persLegendHTML(pl)}
   <div class="card">${calendarHTML(myWeekPlan, playerCalDecor)}</div></div>`;
};
function spBar(v) {
  v = v == null ? 50 : v;
  const t = v < 25 ? 'isolato' : v < 45 ? 'freddo' : v < 62 ? 'buono' : v < 80 ? 'ottimo' : 'leader';
  return `<div class="row" style="gap:8px;flex-wrap:nowrap"><span style="flex:1">${uiBar(v, { full: 1 })}</span><span class="mute" style="font-size:.85rem">${t}</span></div>`;
}
function playerCalDecor(w, di) {
  if (w <= S.week) return null;
  const d = dayChoices(w).days[di];
  let h = '';
  if (d.inj) return di === 0 ? '<div class="dot s-skip">🩹 Infortunato</div>' : null;
  if (d.out) h += `<div class="dot ${d.slots.some(s => s.v === 'tribuna') ? 's-match' : 's-skip'}">${d.out === 'squal' ? 'Squalificato' : 'Fuori'}</div>`;
  if (d.slots.some(s => s.kind === 'team' && s.v !== 'team')) h += '<div class="dot s-skip">Salto</div>';
  if (d.slots.some(s => s.kind === 'match' && s.v === 'nomatch')) h += '<div class="dot s-skip">No partita</div>';
  const mine = d.slots.filter(s => s.kind === 'free' && PERS[s.v] && PERS[s.v].f > 0.15).map(s => s.v).concat(PERS[d.x] && PERS[d.x].f > 0.05 ? [d.x] : []);
  mine.forEach(k => h += `<div class="dot s-solo">${PERS[k].s}</div>`);
  return h || null;
}
BIND.allen = () => {
  const el = $('#tImp'); if (el) el.onchange = e => { S.player.train.imp = e.target.value; saveLocal(); render(); toast('Impegno aggiornato'); };
  document.querySelectorAll('.fsel').forEach(x => x.onchange = () => { setDayChoice(SEL.wk, +x.dataset.d, x.dataset.f, x.value); saveLocal(); render(); });
  $('#bTmpl').onclick = () => { clearTemplate(); saveLocal(); render(); toast('Programma abituale azzerato: le prossime settimane ripartono da quello del mister'); };
  $('#bReset').onclick = () => { resetWeek(SEL.wk); saveLocal(); render(); toast('Settimana ripristinata'); };
  $('#wPrev').onclick = () => { SEL.wk--; render(); }; $('#wNext').onclick = () => { SEL.wk++; render(); }; $('#wNow').onclick = () => { SEL.wk = S.week + 1; render(); };
  document.querySelectorAll('.cd[data-w]').forEach(c => c.onclick = () => { const w = +c.dataset.w; if (w > S.week) { SEL.wk = w; render(); } });
  const mv = d => { const [y, m] = SEL.calMese; const n = new Date(y, m + d, 1); SEL.calMese = [n.getFullYear(), n.getMonth()]; render(); };
  $('#cPrev').onclick = () => mv(-1); $('#cNext').onclick = () => mv(1);
  $('#cToday').onclick = () => { SEL.calMese = null; render(); };
};
function fidTxt(f) { return f > 80 ? '<span class="ok-t">Punto fermo</span>' : f > 60 ? '<span class="ok-t">Ti apprezza</span>' : f > 40 ? 'Ti valuta' : f > 25 ? '<span class="bad-t">Poco convinto</span>' : '<span class="bad-t">Ai margini</span>'; }
function calendarHTML(planFn, decor) {
  planFn = planFn || myWeekPlan;
  const today = curDate(), s0 = seasonStart(S.season);
  if (!SEL.calMese) SEL.calMese = [today.getFullYear(), today.getMonth()];
  const [y, m] = SEL.calMese, first = new Date(y, m, 1), lead = (first.getDay() + 6) % 7, nd = new Date(y, m + 1, 0).getDate();
  const mesi = ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'];
  const plans = {}, res = {};
  S.myRes.filter(r => r.season === S.season).forEach(r => res[r.week + (r.senior && S.player.status === 'youth' ? 's' : '')] = r);
  let cells = '';
  for (let i = 0; i < lead; i++) cells += '<div class="cd empty"></div>';
  for (let d = 1; d <= nd; d++) {
    const dt = new Date(y, m, d), w = Math.floor((dt - s0) / 864e5 / 7 + 1e-6) + 1, di = (dt.getDay() + 6) % 7;
    let inner = '', cls = '';
    if (w >= 1 && w <= 52) {
      const pl = plans[w] || (plans[w] = planFn(w)), day = pl.days[di];
      if (w === S.week) cls = ' now';
      if (pl.phase === 'vacanze' || pl.phase === 'sosta') { cls += ' off'; if (di === 0 || d === 1) inner = `<div class="tag">${pl.phase === 'vacanze' ? 'Vacanze' : 'Sosta'}</div>`; }
      else {
        if (pl.phase === 'precampionato' && (di === 0 || d === 1)) inner += '<div class="tag">Precampionato</div>';
        inner += day.m.map(mm => {
          const r = res[w + (mm.senior && S.player.status === 'youth' ? 's' : '')];
          const sc = r ? `<b class="${r.gf > r.ga ? 'ok-t' : r.gf < r.ga ? 'bad-t' : ''}">${r.gf}-${r.ga}</b>` : '';
          return `<div class="sess s-match">${mm.home ? 'vs' : '@'} ${esc(initials(S.clubs[mm.opp].name))} ${sc}</div>`;
        }).join('');
        const dec = decor ? decor(w, di) : null;
        if (dec && /No partita/.test(dec)) inner = inner.replace('s-match', 's-match crossed') + dec;
        else if (dec && /Salto/.test(dec)) inner += dec;
        else inner += day.s.map(k => `<div class="dot s-${k} sa-${SESS_AREA[k] || 'tec'}" title="${SESS[k].n}">${SESS[k].s}</div>`).join('') + (dec || '');
      }
    }
    cells += `<div class="cd${cls}${w > S.week && w <= 52 && decor ? ' click' : ''}${w === SEL.wk && decor ? ' sel' : ''}" ${w >= 1 && w <= 52 ? `data-w="${w}"` : ''}><div class="dn">${d}</div>${inner}</div>`;
  }
  return `<div class="row" style="justify-content:space-between"><h3 style="margin:0">Calendario</h3>
    <div class="row"><button id="cPrev">◀</button><b style="min-width:9em;text-align:center">${mesi[m]} ${y}</b><button id="cNext">▶</button><button id="cToday">Oggi</button></div></div>
    <div class="cal">${GIORNI.map(g => `<div class="ch">${g}</div>`).join('')}${cells}</div>
    <div class="legend">${['tec', 'fis', 'tat', 'tir', 'par', 'rec'].map(k => `<span class="dot s-${k}">${SESS[k].s}</span>`).join('')}<span class="sess s-match">Partita</span></div>`;
}

VIEWS.form = () => {
  const p = S.player, c = myClub();
  if (!c) return `<div class="card"><h2>Nessuna squadra</h2><p class="mute">Sei svincolato: niente formazione finché non trovi una squadra.</p></div>`;
  ensureRosters();
  const kinds = [];
  if (p.status === 'youth' && S.youth) kinds.push('Y');
  if (p.status === 'senior' || p.callUp) kinds.push('S');
  const k = SEL.fk && kinds.includes(SEL.fk) ? SEL.fk : kinds[0];
  if (!k) return `<div class="card"><p class="mute">Nessuna formazione disponibile.</p></div>`;
  const f = formatOfTeam(k), comp = k === 'Y' ? S.youth : compOfClub(c.id), base = comp.kind === 'youth' && comp.base;
  const last = S.lastLineup && S.lastLineup.kind === k && S.lastLineup.season === S.season ? S.lastLineup : null;
  const prob = pickLineup(S.rosters[k], f, false, 0);
  const lu = SEL.fv === 'last' && last ? last : prob;
  const ros = S.rosters[k].list.concat([{ id: 'me', nome: p.nome, cognome: p.cognome, ruolo: effRole(f), eta: ageNow(), ovr: ovr(), me: true }]);
  const str = teamStr(comp, c.id), order = { P: 0, D: 1, C: 2, A: 3 };
  ros.sort((a, b) => order[a.ruolo] - order[b.ruolo] || b.ovr - a.ovr);
  const inXI = id => prob.starters.some(x => x.id === id);
  return `<div class="grid">
   <div class="card"><div class="row" style="justify-content:space-between">
     <div><h3 style="margin:0">${k === 'Y' ? esc(youthCat(c).name) : 'Prima squadra'} · ${f.n} contro ${f.n}</h3><span class="mute">${f.n === 11 ? 'Modulo ' + f.mod : 'Disposizione ' + (f.gk ? '1-' : '') + f.mod} · Mister ${esc(c.coach)}</span></div>
     <div class="row">${kinds.length > 1 ? `<select id="fK" style="width:auto">${kinds.map(x => `<option value="${x}" ${x === k ? 'selected' : ''}>${x === 'Y' ? 'Giovanili' : 'Prima squadra'}</option>`).join('')}</select>` : ''}
     <select id="fV" style="width:auto"><option value="prob">Probabile formazione</option>${last ? `<option value="last" ${SEL.fv === 'last' ? 'selected' : ''}>Ultima partita</option>` : ''}</select></div></div>
     ${lu === last && last.res ? `<div style="margin-top:6px">${last.res.home ? 'vs' : '@'} ${esc(last.res.opp)} <b>${last.res.gf}-${last.res.ga}</b> · ${last.played ? (last.starter ? 'titolare' : 'entrato dalla panchina') : esc(last.why)}</div>` : ''}
     ${pitchHTML(lu, c, (() => { if (lu === last && last.res) { const o = S.clubs.find(z => z.name === last.res.opp); return kitFor(c, o, last.res.home); }
        for (let w = S.week; w <= S.week + 8; w++) { const m = typeof matchOfWeek === 'function' ? matchOfWeek(comp, c.id, w) : null; if (m) return kitFor(c, S.clubs[m.opp], m.home); } return 'home'; })())}
     ${base ? '<p class="mute" style="font-size:.82rem">Nell\'attività di base il mister fa ruotare tutti: chi parte in panchina entra comunque.</p>' : ''}
     <h3 style="margin-top:12px">${base ? 'Cambi' : 'Panchina'}</h3><div class="benchl">${lu.bench.map(x => `<span class="pill ${x.me ? 'meb' : ''}">${x.r} · ${esc(x.n)}</span>`).join('') || '<span class="mute">—</span>'}</div></div>
   <div class="card"><h3>Rosa</h3><table class="stack"><tr><th>Ruolo</th><th>Giocatore</th><th class="n">Età</th><th>Nella squadra</th><th></th></tr>
    ${ros.map(x => `<tr class="${x.me ? 'me' : ''}"><td>${ROLES[x.ruolo].name}</td><td>${esc(x.nome)} ${esc(x.cognome)}</td><td class="n">${x.eta}</td>
      <td>${starStr(clamp(2.5 + (x.ovr - str) / 3.5, 0.5, 5))}</td><td class="mute">${inXI(x.id) ? 'titolare' : 'riserva'}</td></tr>`).join('')}</table>
    <p class="mute" style="font-size:.8rem">Le stelle dicono quanto vale ogni giocatore rispetto al livello della squadra. Il mister sceglie anche in base a fiducia e condizione.</p></div></div>`;
};
// il campo visto dall'alto: al posto dei pallini il retro delle maglie (con il numero), nella maglia giusta per la partita
function pitchHTML(lu, c, kit) {
  const f = lu.fmt, lines = f.mod.split('-').map(Number), rows = (f.gk ? [1] : []).concat(lines);
  const order = { P: 0, D: 1, C: 2, A: 3 };
  const pl = lu.starters.slice().sort((a, b) => order[a.r] - order[b.r]);
  const K = c ? clubKits(c) : null, nums = K ? shirtNumbers(lu.starters.concat(lu.bench || [])) : {};
  const shirt = q => { if (!K) return null; const gk = q.r === 'P' && f.gk, kk = gk ? (kit === 'home' ? 'gk1' : 'gk2') : (kit || 'home'); return kitSVG(K[kk], nums[q.id || q.n], 40); };
  const box = (q, x, y, lab, title) => { const sh = shirt(q);
    return `<div class="pp ${q.me ? 'me' : ''} ${sh ? 'sh' : ''}" style="left:${x}%;top:${y}%"${title ? ` title="${esc(title)}"` : ''}>${sh ? `<b>${sh}</b>` : `<i style="${lab.length > 3 ? 'font-size:.6rem' : lab.length > 2 ? 'font-size:.68rem' : ''}">${lab}</i>`}<span>${sh ? `<em>${lab}</em> ` : ''}${esc(q.n)}</span></div>`; };
  let html = '', idx = 0;
  const legend = K ? `<div class="pkit">${esc(KIT_N[kit || 'home'])}</div>` : '';
  if (pl.every(q => q.pos)) {                         // calcio a 11: ognuno nella sua casella
    pl.forEach(q => { const y = rows.length === 1 ? 50 : 90 - q.ri * (78 / (rows.length - 1)), x = (q.ci + 1) / (q.rn + 1) * 100;
      html += box(q, x, y, q.pos, POSTI[q.pos].n); });
    return `<div class="pitch"><div class="pl half"></div><div class="pl circle"></div><div class="pl box b1"></div><div class="pl box b2"></div>${html}${legend}</div>`;
  }
  rows.forEach((n, ri) => {
    const y = rows.length === 1 ? 50 : 90 - ri * (78 / (rows.length - 1));
    for (let i = 0; i < n && idx < pl.length; i++, idx++) { const x = (i + 1) / (n + 1) * 100, q = pl[idx]; html += box(q, x, y, q.r); }
  });
  return `<div class="pitch"><div class="pl half"></div><div class="pl circle"></div><div class="pl box b1"></div><div class="pl box b2"></div>${html}${legend}</div>`;
}
BIND.form = () => {
  if ($('#fK')) $('#fK').onchange = e => { SEL.fk = e.target.value; SEL.fv = 'prob'; render(); };
  $('#fV').onchange = e => { SEL.fv = e.target.value; render(); };
};

VIEWS.squadra = () => {
  const c = myClub(); if (!c) return `<div class="card"><h2>Nessuna squadra</h2><p class="mute">Sei svincolato. Continua ad allenarti e controlla la posta: le offerte arrivano soprattutto durante il mercato estivo e a gennaio.</p></div>`;
  const sc = compOfClub(c.id), pos = sortedTable(sc).findIndex(r => r.id === c.id) + 1;
  const cs = S.clubStats[c.id];
  if (S.player.status === 'youth' && typeof sqWeek === 'function') sqWeek();
  return `<div class="grid">${typeof sqHTML === 'function' ? sqHTML() : ''}<div class="card hl"><div class="row">${crest(c, true)}<div><h2 style="margin:0">${esc(c.name)}</h2><span class="mute">${esc(c.city)} · fondata nel ${c.founded}</span></div></div>
    <div class="kv" style="margin-top:12px"><span>Prima squadra</span><span>${esc(sc.name)} · ${pos}° posto</span>
    <span>Forza prima squadra</span><span>${starStr(stars(c.str))}</span><span>Forza settore giovanile</span><span>${starStr(stars(c.youth))}</span>
    <span>Strutture</span><span>${starStr(clamp(TIERS[c.tier].fac * 5 + (c.facB || 0) * 0.5, 0.5, 5))}</span>
    ${S.youth ? `<span>La tua squadra</span><span>${esc(S.youth.name)}</span>` : ''}
    ${cs ? `<span>Con questa maglia</span><span>${cs.pres} presenze, ${cs.gol} gol</span>` : ''}</div></div>
    ${clubTeamsCard(c)}
    ${rosaCards()}
    ${marketCard(c)}
    ${S.friendAt && S.friendAt.clubId !== c.id && club(S.friendAt.clubId) ? `<div class="card"><h3>Amici in altre squadre</h3><p style="margin:0">🤝 <b>${esc(S.friendAt.name)}</b> gioca ${txIt('nel ' + esc(club(S.friendAt.clubId).name))} (${esc(club(S.friendAt.clubId).city)}) · ${(youthCat(club(S.friendAt.clubId)) || { name: 'prima squadra' }).name}, società di ${lgName(club(S.friendAt.clubId))}.</p></div>` : ''}
    <div class="card"><h3>Calendario e risultati</h3>${resTable(S.myRes.slice().reverse())}</div></div>`;
};
function rosaCards() {
  const p = S.player; ensureRosters();
  const kinds = (p.status === 'youth' ? ['Y'] : []).concat(p.status === 'senior' || p.callUp ? ['S'] : []);
  return kinds.map(k => {
    const r = S.rosters && S.rosters[k]; if (!r) return '';
    const m = misterOf(k), f = formatOfTeam(k), c = myClub();
    const me = { nome: p.nome, cognome: p.cognome, ruolo: playRole(), eta: ageNow(), ovr: ovrOf(p.attrs, playRole()), me: true };
    const list = r.list.filter(x => !x.gone).concat([me]).sort((a, b) => 'PDCA'.indexOf(a.ruolo) - 'PDCA'.indexOf(b.ruolo) || b.ovr - a.ovr);
    const tag = x => (x.me ? ' <span class="gold">Tu</span>' + (p.captain ? ' · capitano' : p.vice ? ' · vice' : '') : '') + (x.amico ? ' <span title="Amico">🤝</span>' : '') + (x.nuovo === S.season && !x.me ? ' <span class="mute">nuovo</span>' : '');
    return `<div class="card"><h3>Rosa · ${k === 'Y' ? esc(youthCat(c).name) : 'Prima squadra'}</h3>
      <p class="mute" style="margin:0 0 8px">Mister <b><a class="lnk" ${m.id != null ? `data-lk="${m.id}"` : `data-lm="${k}"`}>${esc(m.name)}</a></b> · stile ${STILI[m.style].toLowerCase()} · ${f.n === 11 ? 'modulo ' + f.mod : f.n + ' contro ' + f.n + ', disposizione ' + f.mod} · in panchina dal ${seasonLabel(m.since)}</p>
      <table><tr><th>Giocatore</th><th>Posizione</th><th class="n">Età</th><th>Livello</th></tr>
      ${list.map(x => `<tr class="${x.me ? 'me' : ''}"><td>${x.me ? esc(x.nome + ' ' + x.cognome) : `<a class="lnk" ${r.db ? 'data-lq' : 'data-lp'}="${x.id}">${esc(x.nome + ' ' + x.cognome)}</a>`}${tag(x)}</td><td data-k="${typeof posK === 'function' && f.n === 11 ? posK(x.me ? myNat() : bestPos(x)) : 100 - 'PDCA'.indexOf(x.ruolo) * 3}">${typeof posMap === 'function' && f.n === 11 ? (x.me ? PG[myNat()] : PG[bestPos(x)]) + (x.me ? '' : (l => l.length > 1 ? ' <span class="mute">· ' + l.slice(1, 3).map(k => PG_S[k]).join(' ') + '</span>' : '')(posList(x, 13))) : ROLES[x.ruolo].name}</td><td class="n">${x.eta}</td><td>${starStr(stars(x.ovr))}</td></tr>`).join('')}</table></div>`;
  }).join('');
}

VIEWS.partita = () => matchView();
BIND.partita = () => bindMatch();
VIEWS.spog = () => spogHTML();
BIND.spog = () => document.querySelectorAll('[data-iz]').forEach(b => b.onclick = () => { toast(inizDo(b.dataset.iz)); saveLocal(); render(); });

VIEWS.comp = () => {
  const p = S.player, c = myClub();
  if (!c) return `<div class="card"><p class="mute">Nessuna competizione: sei svincolato. Puoi consultare tutti i campionati nella sezione Campionati.</p></div>`;
  let out = '';
  if (S.youth) out += S.youth.base ? `<div class="card"><h2>${esc(S.youth.name)}</h2><p class="mute">Nell'attività di base la FIGC non prevede classifiche: si gioca per imparare e giocano tutti.</p>${resTable(S.myRes.filter(r => !r.senior).slice().reverse())}</div>` : tableCard(S.youth, c.id);
  if (S.torneo && S.torneo.teams.includes(c.id)) out += tableCard(S.torneo, c.id);
  out += tableCard(compOfClub(c.id), c.id);
  out += cupsBox(c.id);
  return `<div class="grid">${out}</div>`;
};
function tableCard(comp, hl) {
  const t = sortedTable(comp), n = t.length;
  const tier = comp.tier, senior = comp.kind === 'senior';
  return `<div class="card"><h2>${esc(comp.name)}</h2><table><tr><th>#</th><th></th><th>Squadra</th><th class="n">G</th><th class="n hide-m">V</th><th class="n hide-m">N</th><th class="n hide-m">P</th><th class="n">DR</th><th class="n">Pt</th></tr>
   ${t.map((r, i) => { const cl = S.clubs[r.id]; const z = comp.nat && typeof fxZone === 'function' ? fxZone(comp, i, n) : senior && typeof tableZone === 'function' ? tableZone(tier, i, n) : '';
    return `<tr class="${r.id === hl ? 'me' : ''} ${z}"><td>${i + 1}</td><td>${crest(cl)}</td><td><a class="lnk" data-lc="${cl.id}">${esc(cl.name)}</a></td><td class="n">${r.g}</td><td class="n hide-m">${r.v}</td><td class="n hide-m">${r.n}</td><td class="n hide-m">${r.p}</td><td class="n">${r.gf - r.gs}</td><td class="n"><b>${r.pt}</b></td></tr>`; }).join('')}
  </table>${comp.nat && typeof fxLegend === 'function' ? fxLegend(comp) : senior ? zoneLegend(tier) : ''}</div>`;
}
function zoneLegend(tier) {
  const it = (c, t) => `<span><i style="background:${c}"></i>${t}</span>`;
  const l = tier === 0 ? [it('var(--ok)', 'Scudetto'), it('#3b82f6', 'Champions League'), it('#f59e0b', 'Europa e Conference League')]
    : [it('var(--ok)', 'Promozione diretta'), it('#86efac', tier === 3 ? 'Playoff (ripescaggi)' : tier === 4 ? 'Playoff (spareggi nazionali)' : 'Playoff')];
  if (tier < TIERS.length - 1) l.push(it('#fca5a5', 'Playout'), it('var(--bad)', 'Retrocessione diretta'));
  return `<div class="zleg">${l.join('')}</div>`;
}
function cupsBox(cid) {
  const h = typeof cupsCard === 'function' ? cupsCard(cid) : '';
  return h ? `<div class="card"><h3>Coppe</h3>${h}</div>` : '';
}
// tutte le coppe della stagione: vincitrici o turno in corso
function cupsOverview() {
  if (!S.cups || !S.cups.list || (!S.cups.list.length && !S.cups.euro.length)) return '<p class="mute">Le coppe partono a inizio stagione.</p>';
  const nat = S.cups.list.filter(c => !c.sub).map(c => `<tr><td><b>${esc(c.name)}</b></td><td>${c.winner != null ? '🏆 ' + esc(cupName(c.winner)) + (c.runner != null ? ' <span class="mute">(finale con ' + esc(cupName(c.runner)) + ')</span>' : '') : c.sched[c.r] ? 'in corso · ' + c.alive.length + ' squadre rimaste · prossimo turno settimana ' + c.sched[c.r].w[c.sched[c.r].w.length - 1] : 'in corso'}</td></tr>`);
  const eu = S.cups.euro.map(e => `<tr><td><b>${esc(e.name)}</b></td><td>${e.winner != null ? '🏆 ' + esc(cupName(e.winner)) : e.phase === 'lega' ? 'fase campionato' : 'eliminazione diretta'} · italiane: ${e.ita.map(id => esc(S.clubs[id].name) + (euroAlive(e, id) ? '' : ' <span class="mute">(fuori)</span>')).join(', ') || '—'}</td></tr>`);
  return `<table>${nat.concat(eu).join('')}</table>`;
}

VIEWS.mondo = () => {
  const my = (S.mode === 'coach' && S.coach && S.coach.job) ? club(S.coach.job.clubId) : (S.mode === 'exec' && S.exec && S.exec.job) ? club(S.exec.job.clubId) : myClub();
  if (SEL.tier == null && SEL.lg == null && my && my.nat) SEL.lg = my.lg;
  const fx = SEL.lg && FXL[SEL.lg] && S.comps.find(c => c.lg === SEL.lg);
  const ti = SEL.tier != null ? SEL.tier : (my && !my.nat ? my.tier : 0);
  const t = TIERS[ti];
  const comps = fx ? [fx] : S.comps.filter(c => c.tier === ti && !c.nat);
  const g = fx ? 0 : SEL.gir != null ? SEL.gir : (my && my.tier === ti && !my.nat ? my.girone : 0);
  const fxl = typeof FX !== 'undefined' ? FX.filter(n => S.comps.some(c => c.nat === n.nat)) : [];
  const cur = comps[Math.min(g, comps.length - 1)], lr = cur && cur.last;
  const paesi = [['it', 'Italia']].concat(fxl.map(n => [n.lg[0].id, n.paese]));
  return `<div class="card"><div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px">${paesi.map(([k, n]) => `<button class="${(k === 'it' ? !fx : fx && FXL[fx.lg].paese === n) ? 'pri' : ''}" data-paese="${k}">${n}</button>`).join('')}</div>
    <div class="row"><select id="wTier" style="width:auto"><optgroup label="Italia">${TIERS.map((x, i) => `<option value="${i}" ${!fx && i === ti ? 'selected' : ''}>${x.name}</option>`).join('')}</optgroup>
    ${fxl.map(n => `<optgroup label="${n.paese}">${n.lg.map(l => `<option value="${l.id}" ${fx && fx.lg === l.id ? 'selected' : ''}>${l.name}</option>`).join('')}</optgroup>`).join('')}</select>
    ${!fx && t.gironi > 1 ? `<select id="wGir" style="width:auto">${comps.map((c, i) => `<option value="${i}" ${i === g ? 'selected' : ''}>Girone ${GIRONI[i]}</option>`).join('')}</select>` : ''}
    <span class="mute">${fx ? FXL[fx.lg].paese + ' · ' + fx.teams.length + ' squadre' : 'Italia · ' + itc().length + ' società'}${fxl.length ? ' · ' + fxl.length + ' paesi esteri' : ''}</span></div></div>
    <div style="margin-top:14px">${tableCard(cur, my ? my.id : null)}</div>
    ${lr && lr.res.length ? `<div class="card" style="margin-top:14px"><h3>${lr.rec ? 'Recuperi' : 'Risultati della ' + lr.r + 'ª giornata'}</h3><table class="nosort">${lr.res.map(([h, a, gh, ga]) => `<tr${my && (h === my.id || a === my.id) ? ' class="me"' : ''}><td style="text-align:right">${esc(club(h).name)}</td><td class="n">${gh == null ? '<span class="mute">rinviata</span>' : `<b>${gh} - ${ga}</b>`}</td><td>${esc(club(a).name)}</td></tr>`).join('')}</table></div>` : ''}
    ${typeof rankHTML === 'function' ? rankHTML(cur) : ''}
    ${typeof top11HTML === 'function' ? top11HTML(cur) : ''}
    <div class="card" style="margin-top:14px"><h3>Coppe della stagione</h3>${cupsOverview()}</div>${typeof awardsHTML === 'function' ? awardsHTML() : ''}${typeof top50HTML === 'function' ? top50HTML() : ''}`;
};
BIND.mondo = () => {
  $('#wTier').onchange = e => { const v = e.target.value; if (/^\d+$/.test(v)) { SEL.tier = +v; SEL.lg = null; } else { SEL.lg = v; SEL.tier = null; } SEL.gir = 0; render(); };
  if ($('#wGir')) $('#wGir').onchange = e => { SEL.gir = +e.target.value; render(); };
  document.querySelectorAll('[data-paese]').forEach(b => b.onclick = () => { const k = b.dataset.paese; if (k === 'it') { SEL.lg = null; SEL.tier = 0; } else { SEL.lg = k; SEL.tier = null; } SEL.gir = 0; render(); });
};

VIEWS.carriera = () => {
  // V.0.41.1: anche la stagione in corso, con i numeri fin qui
  const p0 = S.player, c0 = myClub(), s0 = S.ss, live = p0 && p0.status !== 'retired' && s0 && (s0.pres > 0 || c0 || p0.disc) && !S.hist.some(x => x.stagione === seasonLabel(S.season));
  const fd = !c0 && p0 && p0.disc && p0.disc.ss, fv = fd && fd.voti.length ? Math.round(fd.voti.reduce((a, b) => a + b, 0) / fd.voti.length * 100) / 100 : null;   // V.0.86.0: la stagione in corso nel calcio a 5 o nel beach
  const cur = live ? (fd ? { stagione: seasonLabel(S.season), eta: ageNow(), club: p0.disc.n, squadra: p0.disc.k === 'c5' ? 'Calcio a 5' : 'Beach soccer', pres: fd.pres, gol: fd.gol, ass: fd.ass, voto: fv, note: 'in corso', live: 1 } : { stagione: seasonLabel(S.season), eta: ageNow(), club: c0 ? c0.name : 'Svincolato', clubId: c0 ? c0.id : null, squadra: typeof myLabel === 'function' ? myLabel() : '', pres: s0.pres || 0, gol: s0.gol || 0, ass: s0.ass || 0, voto: s0.voti && s0.voti.length ? Math.round(perf() * 100) / 100 : null, note: 'in corso', live: 1 }) : null;
  const h = cur && fd ? S.hist.concat((typeof ssRows === 'function' ? ssRows(Object.assign({}, cur)).slice(0, -1) : []).map(x => Object.assign(x, { live: 1, note: 'fino al passaggio al ' + cur.squadra.toLowerCase() })), [cur]) : cur ? S.hist.concat(typeof ssRows === 'function' ? ssRows(Object.assign({}, cur, { note: '' })).map((x, i, l) => Object.assign(x, { live: 1, note: i === l.length - 1 ? 'in corso' + (l.length > 1 ? ', da metà stagione' : '') : x.note })) : [cur]) : S.hist, tot = h.reduce((a, x) => ({ pres: a.pres + x.pres, gol: a.gol + x.gol, ass: a.ass + x.ass }), { pres: 0, gol: 0, ass: 0 });
  const idols = Object.entries(S.clubStats).filter(([, v]) => v.pres > 0).sort((a, b) => b[1].pres - a[1].pres).slice(0, 5);
  if (S.coach || S.exec) return `<div class="grid">${lifeCareerCard()}${typeof exMatesHTML === 'function' ? exMatesHTML() : ''}${typeof bondsHTML === 'function' ? bondsHTML() : ''}</div>`;
  return `<div class="grid"><div class="card" style="grid-column:1/-1"><h3>Storico stagioni</h3>
    ${h.length ? `<table class="nostack stor"><tr><th>Stagione</th><th>Età</th><th>Società</th><th class="hide-m">Squadra</th><th class="n">Pres</th><th class="n">Gol</th><th class="n hide-m">Ass</th><th class="n">Voto</th><th class="hide-m">Note</th></tr>
    ${h.map(x => `<tr${x.live ? ' class="hl"' : ''}><td>${x.stagione}${x.live ? ` <span class="gold" style="font-size:.78rem">(${x.note && x.note.startsWith('fino') ? esc(x.note) : 'in corso'})</span>` : ''}</td><td data-l="Età">${x.eta}</td><td>${esc(x.club)}</td><td class="hide-m">${esc(x.squadra)}</td><td class="n" data-l="Pres">${x.pres}</td><td class="n" data-l="Gol">${x.gol}</td><td class="n hide-m" data-l="Assist">${x.ass}</td><td class="n" data-l="Voto">${x.voto ? x.voto.toFixed(2) : '—'}</td><td class="hide-m mute">${x.live ? '' : esc(x.note)}</td></tr>`).join('')}
    <tr class="st-t"><td colspan="4"><b>Totale</b></td><td class="n" data-l="Pres"><b>${tot.pres}</b></td><td class="n" data-l="Gol"><b>${tot.gol}</b></td><td class="n hide-m" data-l="Assist"><b>${tot.ass}</b></td><td colspan="2"></td></tr></table>` : '<p class="mute">La prima stagione si chiude a giugno.</p>'}</div>
   <div class="card"><h3>Trofei</h3>${S.player.trofei.length ? S.player.trofei.map(t => `<div>🏆 ${esc(t)}</div>`).join('') : '<p class="mute">Ancora nessuno</p>'}</div>
   <div class="card"><h3>Le tue maglie</h3>${idols.length ? `<table>${idols.map(([id, v]) => `<tr><td>${crest(S.clubs[id])}</td><td>${esc(S.clubs[id].name)}</td><td class="n">${v.pres} pres</td><td class="n">${v.gol} gol</td></tr>`).join('')}</table>` : '<p class="mute">—</p>'}
    <p class="mute" style="font-size:.8rem">Dove diventi un idolo, un giorno potrebbero chiamarti come allenatore, dirigente… o presidente.</p></div>${typeof nazHTML === 'function' ? nazHTML() : ''}${typeof exMatesHTML === 'function' ? exMatesHTML() : ''}${typeof bondsHTML === 'function' ? bondsHTML() : ''}</div>`;
};

function retiredView() {
  const p = S.player, h = S.hist, tot = h.reduce((a, x) => ({ pres: a.pres + x.pres, gol: a.gol + x.gol }), { pres: 0, gol: 0 });
  const best = h.filter(x => x.squadra.startsWith('Prima')).map(x => x.club);
  return `<div class="card hl" style="max-width:720px"><h2>Fine della carriera da calciatore</h2>
   <p>${esc(p.nome)} ${esc(p.cognome)} si è ritirato a <b>${p.retired.age} anni</b> (stagione ${p.retired.season})${p.retired.reason === 'infortunio' ? ', fermato da un grave infortunio' : ''}.</p>
   <div class="kv"><span>Stagioni giocate</span><span>${h.length}</span><span>Presenze totali</span><span>${tot.pres}</span><span>Gol</span><span>${tot.gol}</span>
   <span>Trofei</span><span>${p.trofei.length}</span><span>Ultima squadra</span><span>${h.length ? esc(h[h.length - 1].club) : '—'}</span></div>
   ${typeof fwmHTML === 'function' ? fwmHTML() : ''}
   <div class="card" style="margin-top:16px;background:var(--panel2)"><h3>Il prossimo capitolo</h3><p><b>Per andare avanti scegli come continua la tua vita nel calcio</b> (il pulsante in alto si sblocca dopo la scelta).</p>
   <p class="mute">Puoi ripartire dalla gavetta: collaboratore tecnico, vice, primo allenatore, con i patentini FIGC veri (test di idoneità, UEFA C, Licenza D, UEFA B, A e PRO). Dove sei stato un idolo ti apriranno le porte più facilmente.</p>
   <div class="row"><button class="pri" id="bCoach">Inizia la carriera da allenatore</button><button id="bExec">Inizia da dirigente</button></div></div></div>`;
}

/* ================= salvataggi su file ================= */
// dentro un artifact di Claude il download passa dalla capacità "downloads" (con conferma); altrimenti link classico
let DLNS; try { if (window.claude && window.claude.use) window.claude.use('downloads').then(d => { DLNS = d; }, () => { }); } catch (e) { }
function exportSave() {
  const txt = JSON.stringify(Object.assign({}, S, typeof dbExport === 'function' && DB ? { _db: dbExport() } : {}));
  const fname = `GPverse_GPCalcio_${S.player.cognome}_${S.season}.json`.replace(/\s+/g, '');
  if (DLNS) { DLNS.save({ filename: fname, data: txt }).then(() => toast('Salvataggio scaricato'), () => toast('Download annullato: puoi copiare il codice')); }
  else try {
    const b = new Blob([txt], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = fname;
    document.body.appendChild(a); a.click(); a.remove();
  } catch (e) { }
  modal('Esporta salvataggio', 'Se il download non è partito, copia il codice qui sotto e incollalo con «Importa» sull\'altro dispositivo.<textarea readonly style="width:100%;height:120px;margin-top:10px">' + esc(txt) + '</textarea>',
    [['Copia codice', 'pri'], ['Chiudi']]).then(r => { if (r.i === 0) { try { navigator.clipboard.writeText(txt).then(() => toast('Copiato'), () => toast('Copia non riuscita: seleziona il testo a mano')); } catch (e) { } } });
}
function loadData(t) {
  try { const d = JSON.parse(t); if (!d.player || !d.clubs) throw 0; const dbt = d._db; delete d._db; S = d; migrate();
    if (typeof dbImport === 'function') { DB = null; if (dbt) dbImport(dbt); else if ((S.mode === 'player' || !S.mode) && S.player.status !== 'retired') dbInit(); if (DB) dbSaveNow(); }
    saveLocal(); bootGame(); toast('Salvataggio caricato'); }
  catch (e) { const cod = typeof gpErr === 'function' ? gpErr(304, e instanceof Error ? e : null, false) : ''; toast('Salvataggio non valido' + (cod ? ' · ' + cod : '')); }
}
async function importSave() {
  const r = await modal('Importa salvataggio', 'Scegli il file .json esportato, oppure incolla qui il codice copiato.<textarea style="width:100%;height:110px;margin-top:10px" placeholder="Incolla qui il codice"></textarea>', [['Annulla'], ['Scegli file…'], ['Carica codice', 'pri']]);
  if (r.i === 2) { loadData(r.v); return; }
  if (r.i !== 1) return;
  const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
  i.onchange = () => {
    const f = i.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => loadData(r.result);
    r.readAsText(f);
  };
  i.click();
}

/* tabelle impilate su telefono: etichetta ogni cella con l'intestazione della colonna */
new MutationObserver(() => {
  for (const t of document.querySelectorAll('table.stack')) if (!t.querySelector('tr:first-child > th')) t.classList.replace('stack', 'nostack');   // V.0.123.0: senza intestazione la prima riga spariva e faceva da etichetta alle altre
  for (const c of document.querySelectorAll('table.stack td:not([data-l])')) {
    let i = 0, q = c; while ((q = q.previousElementSibling)) i += q.colSpan;
    const h = c.closest('table').rows[0].cells[i]; c.dataset.l = h ? h.textContent : '';
  }
}).observe(document.documentElement, { childList: true, subtree: true });

/* ================= V.0.32.0: più carriere salvate e la stessa carriera su più dispositivi ================= */
// la carriera aperta vive nel salvataggio automatico di sempre; le altre in IndexedDB («slot:<id>»); l'elenco in localStorage.
// Nel cloud (quando il gioco gira come artifact di Claude): ogni carriera compressa a pezzi nello spazio privato dell'utente.
const SLOTS_KEY = 'gpverse_gpcalcio_slots';
function slotsGet() { try { const l = JSON.parse(localStorage.getItem(SLOTS_KEY) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
function slotsPut(l) { try { localStorage.setItem(SLOTS_KEY, JSON.stringify(l)); } catch (e) { } }
function devId() { try { let d = localStorage.getItem('gpverse_dev'); if (!d) { d = Date.now().toString(36) + Math.floor(Math.random() * 1e8).toString(36); localStorage.setItem('gpverse_dev', d); } return d; } catch (e) { return 'x'; } }
function devName() { const u = (typeof navigator !== 'undefined' && navigator.userAgent) || ''; return /Android/i.test(u) ? 'Android' : /iPhone|iPad/i.test(u) ? 'iPhone/iPad' : /Windows/i.test(u) ? 'PC Windows' : /Mac/i.test(u) ? 'Mac' : /Linux/i.test(u) ? 'PC Linux' : 'dispositivo'; }
function slotMeta() {
  const m = S.mode || 'player', p = S.player || {};
  const ruolo = m === 'coach' ? 'Allenatore' : m === 'exec' ? (S.exec && S.exec.job && S.exec.job.role === 'pres' ? 'Presidente' : 'Dirigente') : p.status === 'retired' ? 'Ex calciatore' : 'Calciatore';
  const cid = typeof myClubNow === 'function' ? myClubNow() : null, c = cid != null && S.clubs ? S.clubs[cid] : null;
  return { gid: S.gameId, nome: ((p.nome || '') + ' ' + (p.cognome || '')).trim(), ruolo, club: c ? c.name : '', season: S.season, week: S.week, at: S.savedAt || Date.now(), v: GAME.version };
}
function slotTouch() {          // dopo ogni salvataggio automatico: aggiorna l'elenco (la carriera aperta è «attiva»)
  if (!S || !S.gameId) return;
  const l = slotsGet().map(x => Object.assign(x, { act: x.gid === S.gameId })), i = l.findIndex(x => x.gid === S.gameId);
  const m = Object.assign(i >= 0 ? l[i] : {}, slotMeta(), { act: true, loc: true });
  if (i >= 0) l[i] = m; else l.unshift(m);
  slotsPut(l);
  if (CLOUD.st === 'on' && CLOUD.db && S.week % 4 === 0 && CLOUD.lastW !== S.season * 100 + S.week) { CLOUD.lastW = S.season * 100 + S.week; cloudSave({ quiet: true }); }
}
function slotParts() { return { s: JSON.stringify(S), d: DB && typeof dbEncode === 'function' ? dbEncode() : '' }; }
// la carriera aperta va nel suo cassetto prima di aprirne un'altra (se in memoria non c'è, la si legge dal salvataggio automatico)
async function slotStash() {
  const okW = await openWait();
  if (!S && hasLocal() && !(okW && loadLocal())) {   // la partita c'è ma non si legge: non si sostituisce senza chiederlo
    const r = await modal('La partita attuale non si legge', 'In questo momento la carriera salvata su questo dispositivo non si apre. Se vai avanti verrà sostituita per sempre.', [['Annulla', 'pri'], ['Vai avanti', 'danger']]); return r.i === 1;
  }
  if (!S || !S.gameId) return true;
  saveLocalNow(); if (typeof dbSaveNow === 'function') dbSaveNow();
  const ok = IDB.ok ? await idbPut('slot:' + S.gameId, slotParts()) : false;
  const l = slotsGet(), x = l.find(z => z.gid === S.gameId); if (x) { x.loc = !!ok; x.act = false; slotsPut(l); }
  if (!ok) { const r = await modal('Spazio non disponibile', 'Questo browser non riesce a tenere da parte la carriera attuale. Esportala prima (Menu → Esporta salvataggio), oppure continua e verrà sostituita.', [['Annulla'], ['Continua comunque', 'pri']]); return r.i === 1; }
  return true;
}
function loadParts(sTxt, dbTxt, msg) {
  S = JSON.parse(sTxt); migrate();
  DB = null;
  if (dbTxt && typeof dbDecode === 'function') { DB = dbDecode(dbTxt); DB.gid = S.gameId; DB.dirty = true; }
  else if (typeof dbInit === 'function' && (S.mode === 'player' || !S.mode) && S.player.status !== 'retired') dbInit();
  if (DB) dbSaveNow();
  SAVE_STALE = false; saveLocalNow(); bootGame(); toast(msg || 'Carriera caricata');
}
// il cloud ha una versione che questo dispositivo non ha? (js/sincro.js ha la sua regola)
function cloudNewer(x, c) { return !x || (c.ver || 0) > (x.at || 0) + 1000; }
function cloudWait() { return Promise.resolve(); }
function cloudFoto() { return true; }          // uscendo: si aspetta solo la fotografia della partita, l'invio va in sottofondo
async function slotOpen(gid) {
  const l = slotsGet(), x = l.find(z => z.gid === gid), cl = CLOUD.idx && CLOUD.idx[gid];
  if (cl && (!x || cloudNewer(x, cl))) {            // nel cloud c'è una versione più nuova (o solo lì)
    if (x && x.loc) { const r = await modal('Carica carriera', `Su ${esc(cl.devn || 'un altro dispositivo')} è a ${esc(seasonLabel(cl.season))}, settimana ${cl.week} (salvata il ${new Date(cl.ver).toLocaleString('it-IT')}). Qui è a ${esc(seasonLabel(x.season))}, settimana ${x.week} (salvata il ${new Date(x.at).toLocaleString('it-IT')}). Quale apri?`, [['Annulla'], ['Questa'], ['L\'altra', 'pri']]); if (r.i === 0 || r.i < 0) return; if (r.i === 2) return cloudLoad(gid); }
    else return cloudLoad(gid);
  }
  if (x && x.act && hasLocal()) { if (S && S.gameId === gid) { bootGame(); return; } return openLocal(); }
  if (!(await slotStash())) return;
  const t = IDB.ok ? await idbGet('slot:' + gid) : null;
  if (!t || !t.s) { toast('Questa carriera non è più su questo dispositivo'); return; }
  loadParts(t.s, t.d);
}
async function slotDelete(gid) {
  const l = slotsGet(), x = l.find(z => z.gid === gid), cl = CLOUD.idx && CLOUD.idx[gid];
  const nm = x ? x.nome : cl ? cl.nome : '';
  const r = await modal('Elimina carriera', `Eliminare per sempre la carriera di <b>${esc(nm)}</b>${cl ? ', da qui e dall\'archivio online? Le copie già scaricate sugli altri dispositivi restano' : '?'}`, [['Annulla'], ['Elimina', 'danger']]);
  if (r.i !== 1) return false;
  if (x && x.act) { try { localStorage.removeItem(GAME.saveKey); } catch (e) { } if (S && S.gameId === gid) S = null; }
  if (IDB.ok) idbPut('slot:' + gid, null);
  slotsPut(l.filter(z => z.gid !== gid));
  if (cl) await cloudDelete(gid);
  return true;
}
function slotsAll() {           // carriere di questo dispositivo + quelle nel cloud
  const m = {}; slotsGet().forEach(x => m[x.gid] = Object.assign({}, x));
  Object.entries(CLOUD.idx || {}).forEach(([g, c]) => { const x = m[g]; m[g] = Object.assign(x || { gid: g, nome: c.nome, ruolo: c.ruolo, club: c.club, season: c.season, week: c.week, at: 0 }, { cl: c }); if (!x || cloudNewer(x, c)) Object.assign(m[g], { nome: c.nome, ruolo: c.ruolo, club: c.club, season: c.season, week: c.week }); });
  return Object.values(m).sort((a, b) => Math.max(b.at || 0, b.cl ? b.cl.ver : 0) - Math.max(a.at || 0, a.cl ? a.cl.ver : 0));
}
function slotsHTML() {
  const l = slotsAll().filter(x => x.loc || x.act || x.cl);
  if (!l.length) return '<p class="mute">Nessuna carriera salvata.</p>';
  return `<table class="nosort stack"><tr><th>Carriera</th><th>Dove</th><th>Salvata</th><th></th></tr>${l.map(x => {
    const cur = S && S.gameId === x.gid, newer = x.cl && cloudNewer((x.loc || x.act) ? x : null, x.cl);
    const where = [(x.loc || x.act) ? '📱 qui' : '', x.cl ? '☁ cloud' + (newer && (x.loc || x.act) ? ' <b>(più recente)</b>' : '') : ''].filter(Boolean).join(' · ');
    const at = Math.max(x.at || 0, x.cl ? x.cl.ver : 0);
    return `<tr><td><b>${esc(x.nome || '—')}</b>${cur ? ' <span class="badge" style="position:static">in corso</span>' : ''}<div class="mute" style="font-size:.8rem">${esc(x.ruolo || '')}${x.club ? ' · ' + esc(x.club) : ''} · ${x.season ? esc(seasonLabel(x.season)) + ', sett. ' + x.week : ''}</div></td>
      <td class="mute" style="font-size:.85rem">${where}</td><td class="mute" style="font-size:.85rem">${at ? new Date(at).toLocaleString('it-IT', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—'}</td>
      <td style="white-space:nowrap">${cur && !newer && !TITLE_ON ? '' : `<button class="pri" data-slo="${esc(x.gid)}">Carica</button>`} <button data-sld="${esc(x.gid)}" title="Elimina">🗑</button></td></tr>`; }).join('')}</table>`;
}
function slotsBind(after) {
  document.querySelectorAll('[data-slo]').forEach(b => b.onclick = async () => { if (S && S.gameId && S.gameId !== b.dataset.slo && !TITLE_ON) { saveLocal(); } await slotOpen(b.dataset.slo); });
  document.querySelectorAll('[data-sld]').forEach(b => b.onclick = async () => { if (await slotDelete(b.dataset.sld)) after(); });
}

/* ---------- cloud ---------- */
const CLOUD = { st: 'off', db: null, uid: null, idx: null, busy: false, lastW: 0, err: '' };
function cloudInit() {
  try {
    if (typeof window === 'undefined' || !window.claude || !window.claude.use) return;
    CLOUD.st = 'wait';
    Promise.all([window.claude.use('db'), window.claude.use('user')]).then(async ([db, u]) => {
      const id = db && u ? await u.id() : null;
      if (!id) { CLOUD.st = 'off'; return; }
      CLOUD.db = db; CLOUD.uid = id; CLOUD.st = 'on';
      await cloudIndex(); cloudRefreshUI();
    }, () => { CLOUD.st = 'off'; cloudRefreshUI(); });
  } catch (e) { CLOUD.st = 'off'; }
}
const cIdxRef = () => CLOUD.db.doc('data/users/' + CLOUD.uid + '/idx');
const cChunk = (gid, i) => CLOUD.db.doc('data/users/' + CLOUD.uid + '/s_' + gid).collection('c').doc(String(i));
async function cloudIndex() { try { const d = await cIdxRef().get(); CLOUD.idx = d.exists ? Object.assign({}, (d.data() || {}).slots || {}) : {}; } catch (e) { CLOUD.idx = CLOUD.idx || {}; } return CLOUD.idx; }
function cloudRefreshUI() { const t = document.getElementById('slotBox'); if (t) { t.innerHTML = slotsHTML(); slotsBind(cloudRefreshUI); } const c = document.getElementById('cloudSt'); if (c) c.innerHTML = cloudStHTML(); if (TITLE_ON && document.getElementById('tCloud')) showTitle(); }
function cloudStHTML() {
  if (CLOUD.st === 'on') return `☁ <b>Cloud attivo</b>: le carriere salvate qui le ritrovi su ogni dispositivo dove apri il gioco da Claude con il tuo account. Si sincronizza da solo ogni 4 settimane di gioco, quando premi Salva ed Esci.${CLOUD.busy ? ' <i>Sto caricando…</i>' : ''}${CLOUD.err ? '<br><span style="color:var(--bad)">' + esc(CLOUD.err) + '</span>' : ''}`;
  if (CLOUD.st === 'wait') return '☁ Collegamento al cloud…';
  return '☁ Cloud non disponibile qui: per giocare la stessa carriera su più dispositivi apri il gioco da Claude (artifact) con il tuo account, oppure usa Esporta/Importa.';
}
async function gzBytes(str) { const s = new Blob([str]).stream().pipeThrough(new CompressionStream('gzip')); return new Uint8Array(await new Response(s).arrayBuffer()); }
async function gunzipText(bytes) { const s = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')); return await new Response(s).text(); }
function b64of(u) { let s = ''; for (let i = 0; i < u.length; i += 8190) s += String.fromCharCode.apply(null, u.subarray(i, i + 8190)); return btoa(s); }
function bytesOf(b) { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
const CHUNK = 180000;           // 240 KB in base64: sotto il limite di 256 KB per documento
async function cloudSave(o) {
  o = o || {};
  if (CLOUD.st !== 'on' || CLOUD.busy || !S || !S.gameId) return false;
  if (typeof CompressionStream === 'undefined') { CLOUD.err = 'Questo browser non sa comprimere i salvataggi: il cloud non funziona qui.'; return false; }
  CLOUD.busy = true; CLOUD.err = ''; cloudRefreshUI();
  try {
    const gid = S.gameId, idx = await cloudIndex(), cur = idx[gid];
    if (cur && (cur.ver || 0) > (S.cloudBase || 0) + 1000 && cur.dev !== devId()) {   // un altro dispositivo è andato avanti
      if (o.quiet) { CLOUD.err = `Nel cloud c'è una versione più recente di questa carriera (${cur.devn || 'altro dispositivo'}): non l'ho sovrascritta. Usa Menu → Salva per scegliere.`; return false; }
      CLOUD.busy = false;
      const r = await modal('Conflitto di salvataggio', `Nel cloud questa carriera è più avanti: salvata da <b>${esc(cur.devn || 'un altro dispositivo')}</b> il ${new Date(cur.ver).toLocaleString('it-IT')} (${esc(seasonLabel(cur.season))}, settimana ${cur.week}). Tu sei a ${esc(seasonLabel(S.season))}, settimana ${S.week}.`, [['Annulla'], ['Carica quella del cloud'], ['Sovrascrivi il cloud', 'danger']]);
      if (r.i === 1) { await cloudLoad(gid); return false; }
      if (r.i !== 2) return false;
      CLOUD.busy = true;
    }
    const ver = Date.now(); S.cloudBase = ver; saveLocal();
    const p = slotParts(), bytes = await gzBytes(p.s + '\u0001' + p.d), n = Math.ceil(bytes.length / CHUNK);
    for (let i = 0; i < n; i++) {
      await cChunk(gid, i).set({ v: ver, d: b64of(bytes.subarray(i * CHUNK, (i + 1) * CHUNK)) });
      if (!o.quiet && i % 4 === 3) toast(`Salvataggio nel cloud… ${Math.round((i + 1) * 100 / n)}%`);
    }
    for (let i = n; i < ((cur && cur.n) || 0); i++) { try { await cChunk(gid, i).delete(); } catch (e) { } }
    const idx2 = await cloudIndex(); idx2[gid] = Object.assign(slotMeta(), { ver, n, dev: devId(), devn: devName(), kb: Math.round(bytes.length / 1024) });
    await cIdxRef().set({ slots: idx2 }); CLOUD.idx = idx2;
    if (!o.quiet) toast('Salvato anche nel cloud');
    return true;
  } catch (e) { CLOUD.err = 'Salvataggio nel cloud non riuscito' + (e && e.code === 'quota_exceeded' ? ': spazio esaurito, elimina qualche carriera vecchia.' : ', riprovo più tardi.'); return false; }
  finally { CLOUD.busy = false; cloudRefreshUI(); }
}
async function cloudLoad(gid) {
  if (CLOUD.st !== 'on') return;
  const idx = await cloudIndex(), m = idx[gid];
  if (!m) { toast('Carriera non trovata nel cloud'); return; }
  toast('Scarico la carriera dal cloud…');
  try {
    const parts = []; for (let i = 0; i < m.n; i += 6) { const g = await Promise.all(Array.from({ length: Math.min(6, m.n - i) }, (_, k) => cChunk(gid, i + k).get())); parts.push(...g); }
    if (parts.some(d => !d.exists || d.data().v !== m.ver)) { toast('Il cloud sta ancora salvando questa carriera: riprova tra poco'); return; }
    const bs = parts.map(d => bytesOf(d.data().d)), tot = new Uint8Array(bs.reduce((a, b) => a + b.length, 0)); let o = 0; bs.forEach(b => { tot.set(b, o); o += b.length; });
    const txt = await gunzipText(tot), k = txt.indexOf('\u0001');
    if (S && S.gameId && S.gameId !== gid) { if (!(await slotStash())) return; }
    loadParts(txt.slice(0, k), txt.slice(k + 1), 'Carriera caricata dal cloud');
    S.cloudBase = m.ver; saveLocal();
  } catch (e) { toast('Download dal cloud non riuscito'); }
}
async function cloudDelete(gid) {
  try { const idx = await cloudIndex(), m = idx[gid]; if (!m) return; for (let i = 0; i < (m.n || 0); i++) { try { await cChunk(gid, i).delete(); } catch (e) { } } delete idx[gid]; await cIdxRef().set({ slots: idx }); CLOUD.idx = idx; } catch (e) { toast('Eliminazione dal cloud non riuscita'); }
}
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', cloudInit);

/* ---------- il menu di gioco ---------- */
let TITLE_ON = false;
async function gameSave(quiet, bg) { saveLocalNow(); if (typeof dbSaveNow === 'function') dbSaveNow(); if (CLOUD.st === 'on') { if (!quiet) toast('Salvato su questo dispositivo, ora nel cloud…'); const r = cloudSave({ bg }); return bg && !CLOUD.db ? cloudFoto() : r; } if (!quiet) toast('Partita salvata'); return true; }
VIEWS.salva = () => `<div class="grid"><div class="card"><h3>Menu</h3>
   <div class="row" style="flex-direction:column;align-items:stretch;gap:8px;max-width:340px">
    <button class="pri" id="gmSave">💾 Salva</button><button id="gmNew">➕ Nuova carriera</button><button id="gmLoad">📂 Carica carriera</button><button id="gmExit">🚪 Esci</button></div>
   <p class="mute" style="font-size:.82rem;margin-top:12px">Il gioco salva da solo ogni settimana su questo dispositivo. Nuova carriera e Carica non cancellano quella in corso: la ritrovi nell'elenco.</p></div>
   <div class="card"><h3>Le tue carriere</h3><div id="slotBox">${slotsHTML()}</div><p class="mute" style="font-size:.82rem;margin-top:10px" id="cloudSt">${cloudStHTML()}</p></div>
   <div class="card"><h3>File</h3><p class="mute">Per tenerne una copia o portarla a mano altrove, esporta il file e importalo sull'altro dispositivo.</p>
   <div class="row"><button id="bExp">Esporta salvataggio</button><button id="bImp2">Importa salvataggio</button></div>
   <p class="mute" style="margin-top:12px">${GAME.name} ${GAME.version} · GPverse</p></div>${errHTML()}</div>`;
// V.0.139.1: gli errori parlanti (js/errori.js): i codici da dare a GPverse
function errHTML() {
  const l = typeof gpErrLog === 'function' ? gpErrLog() : []; if (!l.length) return '';
  return `<div class="card" style="max-width:720px;margin:18px auto;text-align:left"><h3>Errori recenti</h3>${l.slice(0, 5).map(x => `<div style="margin-bottom:8px"><b style="user-select:all;-webkit-user-select:all">${esc(x.cod)}</b><div class="mute" style="font-size:.82rem">${esc(GP_ERR[x.cod.split('-')[2]] || '')} · ${esc(x.t.replace('T', ' '))}</div></div>`).join('')}<div class="row"><button id="bErrC">Copia per GPverse</button><button id="bErrX">Svuota</button></div></div>`;
}
function errBind() {
  if ($('#bErrC')) $('#bErrC').onclick = () => gpErrCopia();
  if ($('#bErrX')) $('#bErrX').onclick = () => { try { localStorage.removeItem(GP_ERR_APP.key); } catch (e) { } GPE.log = []; GPE.seen = {}; $('#bErrX').closest('.card').remove(); };
}
BIND.salva = () => {
  errBind();
  $('#bExp').onclick = exportSave; $('#bImp2').onclick = async () => { if (await slotStash()) importSave(); };
  $('#gmSave').onclick = () => gameSave();
  $('#gmNew').onclick = async () => { const r = await modal('Nuova carriera', 'La carriera in corso resta salvata: la ritrovi in Carica carriera.', [['Annulla'], ['Inizia', 'pri']]); if (r.i !== 1) return; await gameSave(true, true); if (!(await slotStash())) return; S = null; DB = null; CREATE = null; showCreate(); };
  $('#gmLoad').onclick = () => { const b = $('#slotBox'); if (b) b.scrollIntoView({ behavior: 'smooth' }); CLOUD.st === 'on' ? cloudIndex().then(cloudRefreshUI) : null; };
  $('#gmExit').onclick = async () => { await gameSave(true, true); CREATE = null; showTitle(); };
  slotsBind(() => { if (S) render(); else showTitle(); });
};
// il logo in alto apre il menu
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', e => { const g = e.target.closest && e.target.closest('#top .gp'); if (g && S && typeof render === 'function') { VIEW = 'salva'; SEL = {}; render(); } });

/* ================= avvio ================= */
window.addEventListener('load', () => {
  showTitle();
  if ('serviceWorker' in navigator) {
    try { navigator.serviceWorker.register('sw.js').catch(() => { }); } catch (e) { }
  }
});

/* ================= V.0.156.0 — c'è una versione nuova =================
   Chi tiene il gioco aperto per giorni non ricarica mai la pagina e resta alla versione vecchia: si guarda quella del sito
   (all'avvio, quando si torna sulla scheda, ogni mezz'ora) e si propone di aggiornare. */
const UPD = { at: 0, v: '' };
function updNum(v) { const m = /(\d+)\.(\d+)\.(\d+)/.exec(v || ''); return m ? +m[1] * 1e6 + +m[2] * 1e3 + +m[3] : 0; }
async function updCheck() {
  if (!/^http/.test(location.protocol) || Date.now() - UPD.at < 6e5) return; UPD.at = Date.now();
  let t = ''; try { const r = await fetch('sw.js', { cache: 'no-store' }); if (r.ok) t = await r.text(); } catch (e) { return; }   // senza rete si riprova più tardi: il gioco va avanti lo stesso
  const v = (/gpcalcio-(V\.\d+\.\d+\.\d+)/.exec(t) || [])[1]; if (updNum(v) > updNum(GAME.version) && UPD.v !== v) updShow(v);
}
function updShow(v) {
  UPD.v = v; document.querySelectorAll('.upd-bar').forEach(x => x.remove());
  const b = document.createElement('div'); b.className = 'stale-bar upd-bar';
  b.innerHTML = `<span>C'è la versione ${esc(v)} di Novanta: qui è aperta la ${esc(GAME.version)}.</span><button data-upd="1">Salva e aggiorna</button><button data-upd="0">Dopo</button>`;
  b.onclick = e => { const k = e.target.dataset && e.target.dataset.upd; if (k === '0') b.remove(); else if (k === '1') updGo(); };
  document.body.appendChild(b);
}
function updGo() {
  if ((typeof WK_BUSY !== 'undefined' && WK_BUSY) || (typeof AV !== 'undefined' && AV.on)) return toast('Aspetta che finisca la settimana, poi aggiorna');
  const go = () => location.reload();
  if (S && !SAVE_STALE && typeof avSave === 'function') avSave(go); else go();
}
window.addEventListener('load', () => { setTimeout(updCheck, 4000); setInterval(updCheck, 18e5); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') updCheck(); });

/* ================= schede: società, allenatori, compagni ================= */
function linkify(text) {
  let h = esc(text);
  const key = S.season + '|' + S.week + '|' + (S.msgId || 0) + '|' + (S.mode || 'player') + '|' + S.clubs.length + '|' + (S.rosters ? Object.keys(S.rosters).length : 0);
  if (!linkify.c || linkify.k !== key) { linkify.c = linkifyBuild(); linkify.k = key; }
  const { map, re } = linkify.c;
  return linkifyApply(h, map, re);
}
function linkifyBuild() {
  const p = S.player, items = [];
  S.clubs.forEach(c => items.push([esc(c.name), `data-lc="${c.id}"`]));
  // V.0.31.1: le persone, in tutte le modalità (nome e cognome, «N. Cognome» e il cognome da solo se non è ambiguo)
  const ppl = [], seen = new Set(), dbw = typeof dbOn === 'function' && dbOn() && DB && DB.pl;
  const addP = (x, attr) => { if (!x || !x.cognome) return; const k = attr; if (seen.has(k)) return; seen.add(k); ppl.push({ n: x.nome || '', c: x.cognome, attr }); };
  const addDb = id => { const x = dbw && DB.pl[id]; if (x) addP(x, `data-lq="${x.id}"`); };
  const mine = S.mode === 'exec' && typeof mkMine === 'function' ? mkMine() : S.mode === 'coach' && S.coach && S.coach.job ? S.coach.job.clubId : (myClub() ? myClub().id : null);
  if (S.mode === 'player' || !S.mode) {
    if (S.mister) for (const k in S.mister) { const v = S.mister[k];
      if (typeof v === 'number') { const z = typeof coachById === 'function' && coachById(v); if (z) items.push([esc(z.name), `data-lk="${z.id}"`]); }
      else if (v && myClub() && k.startsWith(myClub().id + ':')) items.push([esc(v.name), `data-lm="${k}"`]); }
    if (S.rosters) for (const k in S.rosters) { const r = S.rosters[k]; if (r && r.list) r.list.forEach(x => addP(x, `${r.db ? 'data-lq' : 'data-lp'}="${x.id}"`)); }
    if (S.friendAt) items.push([esc(S.friendAt.name), `data-lf="1"`]);
  }
  if (S.mode === 'coach' && S.coach && S.coach.team) S.coach.team.roster.forEach(x => addP(x, x.db != null && dbw && DB.pl[x.db] ? `data-lq="${x.db}"` : `data-lr="${x.id}"`));
  if (dbw && mine != null) {
    rosterOf(mine).forEach(x => addDb(x.id));
    DB.news.slice(-150).forEach(n => { if (n[3] === mine || n[4] === mine) addDb(n[2]); });
    if (S.mode === 'exec' && typeof MK === 'function') { const m = MK(); (m.neg || []).forEach(n => addDb(n.pid)); (m.short || []).forEach(addDb); (m.sc || []).forEach(z => addDb(z.pid)); }
    if (S.mode === 'exec' || S.mode === 'coach') for (const id in DB.pl) { const x = DB.pl[id]; if (x.ln && x.ln.o === mine) addDb(x.id); }
    const cp = typeof compOfClub === 'function' ? compOfClub(mine) : null;
    if (cp && typeof coachOfClub === 'function') cp.teams.forEach(t => { if (typeof t !== 'number') return; const z = coachOfClub(t, 'S'); if (z && z.name) items.push([esc(z.name), `data-lk="${z.id}"`]); });
  }
  const sur = {}; ppl.forEach(q => { sur[q.c] = (sur[q.c] || 0) + 1; });
  ppl.forEach(q => { if (q.n) items.push([esc(q.n + ' ' + q.c), q.attr]); if (q.n) items.push([esc(q.n[0] + '. ' + q.c), q.attr]); if (sur[q.c] === 1 && q.c.length >= 4) items.push([esc(q.c), q.attr + ' data-ls="1"']); });
  {
    items.sort((a, b) => b[0].length - a[0].length || (a[1].includes('data-lc') ? 1 : -1));   // a parità, la persona prima del club
    const map = new Map(); items.forEach(([n, a]) => { if (!map.has(n)) map.set(n, a); });
    return { map, re: new RegExp('(?<![A-Za-zÀ-ÿ])(' + [...map.keys()].map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![A-Za-zÀ-ÿ])(?![^<]*>)', 'g') };
  }
}
function linkifyApply(h, map, re) {
  return h.replace(re, (n, g1, off, str) => {
    const a = map.get(n);
    // V.0.31.1: un club di una parola sola (Gallo, Noto, Chiari…) non si linka quando è il cognome di qualcuno
    if (a.startsWith('data-lc') && !n.includes(' ') && (/(?:[A-ZÀ-Ý][a-zà-ÿ'’]+|\b[A-Z]\.)\s$/.test(str.slice(Math.max(0, off - 30), off)) || /^\s?\(\d/.test(str.slice(off + n.length, off + n.length + 4)))) return n;
    return `<a class="lnk" ${a}>${n}</a>`;
  });
}
function ambition(c) {
  const comp = S.comps.find(cm => cm.kind === 'senior' && cm.teams.includes(c.id)); if (!comp) return '—';
  const l = comp.teams.map(id => S.clubs[id]).sort((a, b) => b.str - a.str), i = l.indexOf(c), f = i / l.length;
  if (c.tier === 0) return i < 3 ? 'Scudetto' : i < 7 ? 'Qualificazione europea' : f < 0.75 ? 'Metà classifica' : 'Salvezza';
  return f < 0.12 ? 'Vincere il campionato' : f < 0.35 ? 'Parte alta, playoff' : f < 0.75 ? 'Metà classifica tranquilla' : 'Salvezza';
}
function finance(c) {
  if (!c.fin) c.fin = pick(['solida', 'in equilibrio', 'in equilibrio', 'in equilibrio', 'qualche difficoltà']);
  const monte = salaryFor(c.tier, c.str) * 22;
  return `${c.fin} · monte ingaggi stimato ${eur(Math.round(monte / 1000) * 1000)}`;
}
function clubCard(id) {
  const c = club(id), p = S.player, mine = myClub() && myClub().id === c.id, t = TIERS[c.tier];
  const comp = S.comps.find(cm => cm.kind === 'senior' && cm.teams.includes(c.id)), tb = comp ? sortedTable(comp) : [], pos = tb.findIndex(r => r.id === c.id) + 1;
  const dbw = typeof dbOn === 'function' && dbOn();
  const m = mine && (S.mode === 'player' || !S.mode) ? misterOf('S') : (dbw && coachOfClub(c.id, 'S')) || { name: c.coach || '—', style: c.style || 'tec', mod: c.mod || '4-4-2' };
  const hist = (c.hist || []).slice().reverse();
  let rivals = '';
  if ((S.mode === 'player' || !S.mode) && p.status !== 'retired' && !mine) {
    const kind = p.status === 'youth' && ageNow() < 19 ? 'Y' : 'S', role = playRole();
    const l = (dbw && kind === 'S' ? rosterOf(c.id) : previewRoster(c, kind)).filter(x => x.ruolo === role).sort((a, b) => b.ovr - a.ovr);
    const meO = ovrOf(p.attrs, role);
    rivals = `<h3 style="margin-top:14px">Nel tuo ruolo (${ROLES[role].name.toLowerCase()}${kind === 'Y' ? ', ' + esc((catNext(c) || { name: 'giovanili' }).name) : ', prima squadra'})</h3>
      <table><tr><th>Giocatore</th><th class="n">Età</th><th>Livello</th></tr>${l.map(x => `<tr><td>${dbw && kind === 'S' ? `<a class="lnk" data-lq="${x.id}">${esc(x.nome + ' ' + x.cognome)}</a>` : esc(x.nome + ' ' + x.cognome)}</td><td class="n">${dbw && kind === 'S' ? plEta(x) : x.eta}</td><td>${starStr(stars(x.ovr))}</td></tr>`).join('')}
      <tr class="me"><td>Tu</td><td class="n">${ageNow()}</td><td>${starStr(stars(meO))}</td></tr></table>`;
  }
  const yrow = YCATS.filter(y => !y[3]).map(([k, n, u]) => { const name = k === 'ju' && t.pro ? 'Primavera' : n; return `<span>${name}</span><span>${esc(ylvlName(c, { key: k, name, u, base: false, d: { gi: 14, al: 16, ju: 19 }[k] }))}</span>`; }).join('');
  return `<div class="row">${crest(c, true)}<div><b>${esc(c.name)}</b><br><span class="mute">Fondata nel ${c.founded}</span></div></div>
   <div class="kv" style="margin-top:10px">
    ${typeof dvRow === 'function' ? dvRow(c) : ''}<span>Prima squadra</span><span>${comp ? esc(comp.name) + (pos ? ` · ${pos}° (${tb[pos - 1].pt} pt)` : '') : t.name}</span>
    <span>Forza</span><span>${starStr(stars(c.str))}</span><span>Settore giovanile</span><span>${starStr(stars(c.youth))}</span><span>Strutture</span><span>${starStr(t.fac * 5)}</span>
    <span>Allenatore</span><span>${m.id != null ? `<a class="lnk" data-lk="${m.id}">${esc(m.name)}</a>` : esc(m.name)} · stile ${STILI[m.style].toLowerCase()} · ${esc(m.mod)}</span>
    <span>Ambizioni</span><span>${ambition(c)}</span><span>Situazione economica</span><span>${finance(c)}</span>${yrow}
    ${S.clubStats[c.id] ? `<span>Tu con questa maglia</span><span>${S.clubStats[c.id].pres} presenze, ${S.clubStats[c.id].gol} gol</span>` : ''}</div>
   ${typeof palmaresHTML === 'function' && palmaresHTML(c) ? `<h3 style="margin-top:14px">Palmarès</h3><p>${palmaresHTML(c)}</p>` : ''}
   ${typeof cupsCard === 'function' && cupsCard(c.id) ? `<h3 style="margin-top:14px">Coppe in corso</h3>${cupsCard(c.id)}` : ''}
   ${typeof clubMarketHTML === 'function' ? `<div data-cm="${c.id}" style="margin-top:14px">${clubMarketHTML(c.id, true)}</div>` : ''}
   ${typeof bLink === 'function' && (bLink(), c.bteam != null || c.parent != null) ? `<p style="margin:10px 0 0">${c.bteam != null ? 'Seconda squadra: <a class="lnk" data-lc="' + c.bteam + '">' + esc(club(c.bteam).name) + '</a> (' + esc(lgName(club(c.bteam))) + ')' : 'È la seconda squadra di <a class="lnk" data-lc="' + c.parent + '">' + esc(club(c.parent).name) + '</a>: non può salire nella stessa categoria; i giocatori passano da una squadra all\'altra senza trasferimento.'}</p>` : ''}
   ${typeof clubCondTxt === 'function' && c.tier != null ? `<p class="mute" style="margin:10px 0 0">In questo momento: ${clubCondTxt(c.id)}.</p>` : ''}
   ${typeof clubLastXI === 'function' ? clubLastXI(c.id) : ''}
   ${typeof figsHTML === 'function' && !c.nat ? `<h3 style="margin-top:14px">Dirigenza</h3>${figsHTML(c.id, false)}` : ''}
   <h3 style="margin-top:14px">Maglie</h3>${kitsCard(c)}
   <h3 style="margin-top:14px">Ultime stagioni</h3>${hist.length ? `<table>${hist.map(h => `<tr><td>${seasonLabel(h.s)}</td><td>${h.lg && typeof FXL !== 'undefined' && FXL[h.lg] ? FXL[h.lg].name : TIERS[h.t].name + (TIERS[h.t].gironi > 1 ? ' ' + GIRONI[h.g] : '')}</td><td class="n">${h.p}°/${h.n}</td><td>${h.e === 'P' ? '<span class="ok-t">promossa</span>' : h.e === 'R' ? '<span class="bad-t">retrocessa</span>' : ''}</td></tr>`).join('')}</table>` : '<p class="mute">Nessuna stagione conclusa da quando giochi.</p>'}
   ${rivals}
   ${dbw && !rosterOf(c.id).length && typeof lgMode === 'function' && lgMode(c) !== 'play' ? '<p class="mute" style="margin-top:14px">Campionato «solo risultati»: questa squadra non ha la rosa nell\'anagrafe.</p>' : ''}
   ${dbw ? `<h3 style="margin-top:14px">Rosa della prima squadra</h3><table><tr><th>Giocatore</th><th>Ruolo</th><th class="n">Età</th><th>Livello</th><th class="n">Contratto</th></tr>
     ${rosterOf(c.id).slice().sort((a, b) => 'PDCA'.indexOf(a.ruolo) - 'PDCA'.indexOf(b.ruolo) || b.ovr - a.ovr).map(x => `<tr><td><a class="lnk" data-lq="${x.id}">${esc(x.nome + ' ' + x.cognome)}</a></td><td>${ROLES[x.ruolo].name}</td><td class="n">${plEta(x)}</td><td>${S.mode === 'exec' && typeof mkStars === 'function' ? mkStars(x) : starStr(stars(x.ovr))}</td><td class="n">${x.ln ? 'prestito' : x.ct + (x.ct > 1 ? ' anni' : ' anno')}</td></tr>`).join('')}</table>
     ${mktTable(DB.news.filter(n => n[3] === c.id || n[4] === c.id).slice(-12).reverse(), 'Mercato recente')}` : ''}`;
}
function misterCard(key) {
  const m = S.mister && S.mister[key]; if (!m) return '<p class="mute">Allenatore non trovato.</p>';
  if (typeof m === 'number') return coachCard(m);
  const [cid, team] = key.split(':'), c = club(+cid), y = team === 'S' ? null : YCATS.find(z => z[0] === team);
  const mine = teamKey(myKind()) === key;
  return `<div class="kv"><span>Squadra</span><span>${esc(c.name)} · ${y ? y[1] : 'prima squadra'}</span><span>Stile</span><span>${STILI[m.style]}</span>
    <span>Modulo</span><span>${esc(y && FORMATI[y[0]] ? FORMATI[y[0]].n + ' contro ' + FORMATI[y[0]].n + ', ' + fmtMod(y[0], m.mod) : m.mod)}</span><span>In panchina dal</span><span>${seasonLabel(m.since)}</span>
    ${mine ? `<span>Con te</span><span>${fidTxt(S.player.fid)}</span>` : ''}</div>`;
}
function mateCard(id) {
  let x = null; if (S.rosters) for (const k in S.rosters) { const r = S.rosters[k]; const f = r && r.list && r.list.find(z => z.id === id); if (f) x = f; }
  if (!x) return '<p class="mute">Giocatore non più in rosa.</p>';
  if (typeof x.id === 'number' && DB && DB.pl[x.id]) return playerCard(x.id);
  if (!x.at) { x.at = makeAttrs(x.ovr, x.ruolo); for (const k in x.at) x.at[k] = Math.round(x.at[k]); }
  const f11 = formatOfTeam(myKind()).n === 11;
  return plHero(x, myClub(), { age: x.eta }) + `<div class="kv"><span>Nazionalità</span><span>${typeof natTag === 'function' ? natTag(x) : ''}</span>${typeof styleOf === 'function' && styleOf(x) ? '<span>Stile di gioco</span><span>' + esc(styleOf(x).n) + '</span>' : ''}<span>Ruolo</span><span>${ROLES[x.ruolo].name}${f11 && x.lato && x.ruolo !== 'P' ? ' · ' + LATI[x.ruolo][x.lato].toLowerCase() : ''}</span><span>Età</span><span>${x.eta}</span>
    <span>Livello</span><span>${starStr(stars(x.ovr))}</span>${x.amico ? '<span>Rapporto</span><span>🤝 amico</span>' : ''}${x.nuovo === S.season ? '<span>In squadra</span><span>arrivato quest\'anno</span>' : ''}${x.gone ? '<span>Stato</span><span>ha lasciato la squadra</span>' : ''}</div>
    ${plAttrPos(x, attrGrid(x.at, x.ruolo), f11)}`;
}
// giocatore della squadra che alleni
function coachMateCard(id) {
  const t = S.coach && S.coach.team, x = t && t.roster.find(z => z.id === id);
  if (!x) return '<p class="mute">Giocatore non più in rosa.</p>';
  if (!x.at) { x.at = makeAttrs(x.ovr, x.ruolo); for (const k in x.at) x.at[k] = Math.round(x.at[k]); x.atO = x.ovr; }
  else if (x.atO != null && Math.abs(x.ovr - x.atO) >= 0.5) { const f = x.ovr / Math.max(1, x.atO); for (const k in x.at) x.at[k] = Math.round(clamp(x.at[k] * f, 1, 20)); x.atO = x.ovr; }
  const youth = S.coach.job.team !== 'S', pot = youth ? x.pot : null;
  return plHero(x, club(S.coach.job.clubId), { age: x.eta, num: x.num, pot: pot ? `${starStr(stars(Math.max(x.ovr, pot * 0.92)))} – ${starStr(stars(pot * 1.06))}` : '' }) + `<div class="kv"><span>Nazionalità</span><span>${typeof natTag === 'function' ? natTag(x) : ''}</span>${typeof styleOf === 'function' && styleOf(x) ? '<span>Stile di gioco</span><span>' + esc(styleOf(x).n) + '</span>' : ''}<span>Ruolo</span><span>${ROLES[x.ruolo].name}</span><span>Età</span><span>${x.eta} anni</span>
    <span>Livello</span><span>${starStr(stars(x.ovr))}</span>${pot ? `<span>Potenziale (stima)</span><span>${starStr(stars(Math.max(x.ovr, pot * 0.92)))} – ${starStr(stars(pot * 1.06))}</span>` : ''}
    <span>Stagione</span><span>${x.pres} presenze · ${x.gol} gol</span>${x.tp ? `<span>Con te in totale</span><span>${x.tp + x.pres} presenze · ${x.tg + x.gol} gol</span>` : ''}
    ${x.inj ? `<span>Stato</span><span class="bad-t">infortunato, ${x.inj} sett.</span>` : ''}${x.nuovo === S.season ? '<span>In squadra</span><span>arrivato quest\'anno</span>' : ''}
    ${typeof idxOf === 'function' ? (() => { const i = idxOf(x, t, teamStr(jobComp(), S.coach.job.clubId)); return `<span>Andamento</span><span>${i.form != null ? i.form.toFixed(1) + ' (ultime ' + x.vt.length + ')' : '—'}</span><span>Affiatamento</span><span>${i.aff}/100</span><span>Adatto al tuo sistema</span><span>${i.sys}/100</span><span>Nella sua posizione</span><span>${idxTxt(i)}</span>`; })() : ''}</div>
    ${coachMateActs(x)}${plAttrPos(x, attrGrid(x.at, x.ruolo), jobFormat().n === 11)}`;
}
// V.0.31.1: dalla scheda si agisce: ruolo nella squadra, colloquio, indicazione al DS
function coachMateActs(x) {
  const t = S.coach && S.coach.team; if (!t || S.coach.job.role !== 'capo') return '';
  const now = S.season * 60 + S.week, cd = x.umCd && x.umCd > now, m = typeof cmState === 'function' && S.coach.job.team === 'S' ? cmState() : null;
  const sel = (attr, opts, cur, ph) => `<select ${attr} style="width:auto">${ph ? `<option value="">${ph}</option>` : ''}${opts.map(([k, n]) => `<option value="${k}" ${cur === k ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`;
  return `<div class="row" style="gap:8px;flex-wrap:wrap;margin:10px 0 4px;align-items:center">
    ${typeof GER !== 'undefined' ? `<label class="mute" style="font-size:.85rem">Ruolo nella squadra ${sel(`data-cga="${esc(String(x.id))}"`, Object.entries(GER).map(([k, v]) => [k, v[0]]), gerOf(x, t))}</label>` : ''}
    ${typeof UM_T !== 'undefined' ? (cd ? `<span class="mute" style="font-size:.85rem">colloquio tra ${x.umCd - now} sett.</span>` : sel(`data-cta="${esc(String(x.id))}"`, Object.entries(UM_T), '', 'Parlagli…')) : ''}
    ${m && !x.loanIn ? `<label class="mute" style="font-size:.85rem">Al DS ${sel(`data-cma="${esc(String(x.id))}"`, [['', 'nessuna indicazione'], ['vendi', 'in vendita'], ['prest', 'da prestare'], ['inc', 'incedibile'], ['svin', 'da svincolare']], m.marks[x.id] || '')}</label>` : ''}</div>`;
}
document.addEventListener('change', e => {
  const s = e.target; if (!s || !s.dataset || !S) return;
  let r = null;
  if (s.dataset.cga != null && typeof gerSet === 'function') r = gerSet(s.dataset.cga, s.value);
  else if (s.dataset.cta != null && s.value && typeof umTalk === 'function') r = umTalk(s.dataset.cta, s.value);
  else if (s.dataset.cma != null && typeof cmState === 'function') { const m = cmState(); if (s.value) m.marks[s.dataset.cma] = s.value; else delete m.marks[s.dataset.cma]; r = 'Indicazione al DS: ' + (s.selectedOptions[0] ? s.selectedOptions[0].textContent : ''); }
  else if (s.dataset.mkt != null && s.value && typeof dsPlTalk === 'function') r = dsPlTalk(+s.dataset.mkt, s.value);
  else if (s.dataset.mks != null && typeof MK === 'function') { const m = MK(); if (s.value) m.sale[+s.dataset.mks] = s.value; else delete m.sale[+s.dataset.mks]; r = s.value === 'v' ? 'Ora è in vendita' : s.value === 'p' ? 'Ora è da prestare' : 'Non è in vendita'; }
  else return;
  const md = s.closest('.modal'); if (md) md.remove();
  if (r) toast(r); saveLocal(); render();
}, true);
function clubTeamsCard(c) {
  const p = S.player, sc = compOfClub(c.id), t = sortedTable(sc), pos = t.findIndex(r => r.id === c.id) + 1;
  const myY = p.status === 'youth' && S.youth ? S.youth : null;
  const rows = [`<tr><td><b>Prima squadra</b></td><td>${esc(sc.name)}</td><td class="n">${pos}°/${t.length}</td></tr>`];
  if (myY) { const yt = myY.base ? null : sortedTable(myY), yp = yt ? yt.findIndex(r => r.id === c.id) + 1 : 0;
    rows.push(`<tr class="me"><td><b>${esc(youthCat(c).name)}</b> (la tua)</td><td>${esc(ylvlName(c, youthCat(c)))}</td><td class="n">${yt ? yp + '°/' + yt.length : '—'}</td></tr>`); }
  if (c.nat && typeof FX_YCAT !== 'undefined') (FX_YCAT[c.nat] || []).forEach(([mx, k, n, u]) => { if (!myY || youthCat(c).key !== 'x' + k) rows.push(`<tr><td>${esc(n)} (${u})</td><td>Campionato nazionale</td><td class="n mute">—</td></tr>`); });
  else YCATS.filter(y => !y[3] && (!myY || youthCat(c).key !== y[0])).forEach(([k, n, u]) => { const name = k === 'ju' && TIERS[c.tier].pro ? 'Primavera' : n;
    rows.push(`<tr><td>${name}</td><td>${esc(ylvlName(c, { key: k, name, u, base: false, d: { gi: 14, al: 16, ju: 19 }[k] }))}</td><td class="n mute">—</td></tr>`); });
  return `<div class="card"><h3>Le formazioni del club</h3><table>${rows.join('')}</table>
    ${S.lastSummary && S.lastSummary.clubId === c.id ? `<p class="mute" style="font-size:.85rem;margin-top:10px;white-space:pre-line">Stagione ${seasonLabel(S.lastSummary.season)}:\n${esc(S.lastSummary.lines.join('\n'))}</p>` : '<p class="mute" style="font-size:.85rem;margin-top:10px">A fine stagione trovi qui (e in Posta) il riepilogo: piazzamenti, promozioni e retrocessioni e in che campionato gioca ogni formazione l\'anno dopo.</p>'}</div>`;
}
document.addEventListener('click', e => {
  const a = e.target.closest('[data-lc],[data-lm],[data-lp],[data-lf],[data-lk],[data-lq],[data-lr]'); if (!a || !S || !S.clubs) return;
  e.preventDefault(); e.stopPropagation();
  if (a.dataset.lc != null) { const c = club(+a.dataset.lc); modal(esc(c.name), clubCard(c.id), [['Chiudi']]).then(() => saveLocal()); }
  else if (a.dataset.lm) { const v = S.mister[a.dataset.lm]; modal('Mister ' + esc(typeof v === 'number' ? coachById(v).name : v.name), misterCard(a.dataset.lm), [['Chiudi']]); }
  else if (a.dataset.lk) { const z = coachById(+a.dataset.lk); if (z) modal('Mister ' + esc(z.name), coachCard(z.id), [['Chiudi']]); }
  else if (a.dataset.lq && S.mode === 'coach' && S.coach && S.coach.team && S.coach.team.roster.some(z => z.db === +a.dataset.lq)) { const z = S.coach.team.roster.find(y => y.db === +a.dataset.lq); modal(esc(z.nome + ' ' + z.cognome), coachMateCard(z.id), [['Chiudi']]).then(() => saveLocal()); }
  else if (a.dataset.lq) { const x = DB && DB.pl[+a.dataset.lq]; if (x) modal(esc(x.nome + ' ' + x.cognome), playerCard(x.id), [['Chiudi']]); else modal('Giocatore', '<p class="mute">Si è ritirato e non è più nell\'anagrafe.</p>', [['Chiudi']]); }
  else if (a.dataset.lr) modal(esc(a.textContent), coachMateCard(a.dataset.lr), [['Chiudi']]).then(() => saveLocal());
  else if (a.dataset.lp) modal(esc(a.textContent), mateCard(a.dataset.lp), [['Chiudi']]);
  else if (a.dataset.lf && S.friendAt) { const x = club(S.friendAt.clubId); modal(esc(S.friendAt.name), `<p>Il tuo amico gioca nel <a class="lnk" data-lc="${x.id}">${esc(x.name)}</a> (${esc(x.city)}, ${lgName(x)}).</p>`, [['Chiudi']]); }
}, true);

/* ---------- schede giocatore e allenatore (anagrafe) ---------- */
function attrGrid(at, ruolo) {
  const groups = {}; ATTRS.forEach(([k, n, g]) => { if (g === 'Portiere' && ruolo !== 'P') return; (groups[g] = groups[g] || []).push([k, n]); });
  const col = v => v >= 15 ? 'ok-t' : v >= 10 ? '' : v >= 6 ? 'mute' : 'bad-t';
  return `<h3 style="margin-top:14px">Attributi</h3><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px">${Object.entries(groups).map(([g, l]) =>
    `<div><div class="mute" style="font-size:.8rem;margin-bottom:4px">${g}</div>${l.map(([k, n]) => `<div class="row" style="justify-content:space-between;gap:6px"><span>${n}</span><b class="atq ${aCls(at[k])}">${Math.round(at[k])}</b></div>`).join('')}</div>`).join('')}</div>`;
}
/* V.0.42.0 — scheda giocatore stile FM: intestazione con maglia, club, livello e medie per area; attributi e posizioni affiancati */
function plHero(x, c, o) {
  o = o || {}; const k = c ? clubKits(c) : null, num = o.num != null ? o.num : shirtNumbers([{ id: 'n' + (x.id != null ? x.id : x.cognome), r: x.ruolo }])['n' + (x.id != null ? x.id : x.cognome)];
  const shirt = k ? kitSVG(x.ruolo === 'P' ? k.gk1 : k.home, num, 62, x.cognome) : kitSVG({ b: '#3a4256', s: '#8b93a7', p: 'tinta' }, num, 62, x.cognome);
  const groups = {}; if (x.at && !o.noAvg) ATTRS.forEach(([kk, n, g]) => { if (g === 'Portiere' && x.ruolo !== 'P') return; if (x.at[kk] == null) return; (groups[g] = groups[g] || []).push(x.at[kk]); });
  const avg = Object.entries(groups).map(([g, l]) => [g, l.reduce((a, b) => a + b, 0) / l.length]);
  const bg = c ? `linear-gradient(100deg, ${c.col[0]}d0 0%, ${c.col[0]}70 14%, transparent 30%)` : 'none';
  return `<div class="plhero" style="background-image:${bg}">
    <div class="plh-kit">${shirt}</div>
    <div class="plh-id"><div class="plh-n">${esc((x.nome || '') + ' ' + (x.cognome || ''))}</div>
      <div class="plh-r">${ROLES[x.ruolo] ? ROLES[x.ruolo].name : x.ruolo}${x.ruolo !== 'P' && x.lato && LATI[x.ruolo] && LATI[x.ruolo][x.lato] ? ' · ' + LATI[x.ruolo][x.lato].toLowerCase() : ''}${o.age != null ? ' · ' + o.age + ' anni' : ''}</div>
      <div class="plh-c">${c ? `${crest(c)} <a class="lnk" data-lc="${c.id}">${esc(c.name)}</a>` : `<span class="mute">${esc(o.noClub || 'senza squadra')}</span>`} ${typeof natTag === 'function' ? natTag(x) : ''}</div>
      <div class="plh-s"><span class="mute">Livello</span> ${o.lvl || starStr(stars(x.ovr))}${o.pot ? ` <span class="mute" style="margin-left:8px">Potenziale</span> ${o.pot}` : ''}</div></div>
    ${avg.length ? `<div class="plh-avg">${avg.map(([g, v]) => `<div><span>${g}</span>${uiBar(v * 5, { w: 70 })}<b class="atq ${aCls(v)}">${Math.round(v)}</b></div>`).join('')}</div>` : ''}
  </div>`;
}
// attributi e posizioni uno accanto all'altro (le posizioni solo nel calcio a 11 e se c'è il campo)
function plAttrPos(x, at, f11) { const pos = f11 !== false && typeof posGridHTML === 'function' && x.ruolo ? posGridHTML(x) : ''; return pos ? `<div class="fmgrid"><div>${at}</div><div>${pos}</div></div>` : at; }
function playerCard(id) {
  if (S.mode === 'exec' && typeof mkMine === 'function' && mkMine() != null) return dsPlayerCard(id);
  const x = DB.pl[id], c = x.cl >= 0 ? club(x.cl) : null, age = plEta(x);
  const pot = x.pa, est = [Math.max(x.ovr, pot - 6 + (age > 24 ? 5 : 0)), pot + (age > 24 ? 1 : 5)];
  const hist = x.h.slice().reverse();
  return plHero(x, c, { age, pot: `${starStr(stars(est[0]))} – ${starStr(stars(Math.min(99, est[1])))}`, noClub: x.cl === -2 ? 'ritirato' : 'svincolato' }) + `<div class="kv">
    <span>Squadra</span><span>${c ? `<a class="lnk" data-lc="${c.id}">${esc(c.name)}</a> (${lgName(c)})` : x.cl === -2 ? 'ritirato' + (x.rit ? ' nel ' + seasonLabel(x.rit) : '') : 'svincolato'}</span>
    <span>Nazionalità</span><span>${typeof natTag === 'function' ? natTag(x) : ''}</span>${typeof styleOf === 'function' && styleOf(x) ? '<span>Stile di gioco</span><span>' + esc(styleOf(x).n) + '</span>' : ''}<span>Ruolo</span><span>${ROLES[x.ruolo].name}${x.ruolo !== 'P' ? ' · ' + LATI[x.ruolo][x.lato || 'c'].toLowerCase() : ''}</span>
    <span>Età</span><span>${age} anni</span>
    <span>Livello</span><span>${starStr(stars(x.ovr))}</span>
    <span>Potenziale (stima)</span><span>${starStr(stars(est[0]))} – ${starStr(stars(Math.min(99, est[1])))}</span>
    ${c ? `<span>Contratto</span><span>ancora ${x.ct} ${x.ct > 1 ? 'stagioni' : 'stagione'} · ${TIERS[c.tier].pro ? eur(salaryFor(c.tier, x.ovr)) + ' / stagione' : 'rimborso spese ' + eur(salaryFor(c.tier, x.ovr))}</span>` : ''}
    ${x.mate ? '<span>Con te</span><span>compagno di squadra' + (x.amico ? ' · 🤝 amico' : '') + '</span>' : ''}</div>
    ${plAttrPos(x, attrGrid(x.at, x.ruolo))}
    ${typeof psHTML === 'function' ? psHTML(x) : ''}
    ${typeof pcCareerHTML === 'function' ? pcCareerHTML(x) : ''}`;
}
// la scheda vista dal direttore sportivo: quello che sai davvero, più le mosse di mercato
function dsPlayerCard(id) {
  const x = DB.pl[id]; if (!x) return '<p class="mute">Giocatore non trovato.</p>';
  const c = x.cl >= 0 ? club(x.cl) : null, age = plEta(x), mine = x.cl === mkMine(), kn = mkKn(x), m = MK(), n = mkOpenFor(x.id);
  const groups = {}; ATTRS.forEach(([k, nm, g]) => { if (g === 'Portiere' && x.ruolo !== 'P') return; (groups[g] = groups[g] || []).push([k, nm]); });
  const hist = x.h.slice().reverse();
  const nowU = S.season * 60 + S.week, dsr = S.exec && S.exec.job && ['ds', 'dt'].includes(S.exec.job.role);
  const acts = x.cl === -2 ? '' : mine ? `<button data-mka="ren" data-id="${x.id}" ${n || x.ln ? 'disabled' : ''}>Rinnova</button> <button class="no" data-mka="resc" data-id="${x.id}" ${x.ln ? 'disabled' : ''}>Rescindi</button>`
      + (dsr && typeof dsPlay === 'function' ? ` <button data-mka="play" data-id="${x.id}" title="Chiedi al mister di schierarlo nella prossima partita">Chiedi al mister di farlo giocare</button>` : '')
      + (dsr && typeof DSUM_T !== 'undefined' ? (x.umC && x.umC > nowU ? ` <span class="mute" style="font-size:.85rem">colloquio tra ${x.umC - nowU} sett.</span>` : ` <select data-mkt="${x.id}" style="width:auto"><option value="">Parlagli…</option>${Object.entries(DSUM_T).map(([k, t]) => `<option value="${k}">${esc(t)}</option>`).join('')}</select>`) : '')
      + (x.ln ? '' : ` <select data-mks="${x.id}" style="width:auto"><option value="">Non in vendita</option><option value="v" ${m.sale[x.id] === 'v' ? 'selected' : ''}>In vendita</option><option value="p" ${m.sale[x.id] === 'p' ? 'selected' : ''}>Da prestare</option></select>`) :
    `<button data-mka="sl" data-id="${x.id}">${m.short.includes(x.id) ? '★ Togli dagli obiettivi' : '☆ Lista obiettivi'}</button> <button data-mka="vis" data-id="${x.id}">Vai a vederlo</button> <button data-mka="oss" data-id="${x.id}" ${m.sc.some(z => z.pid === x.id) ? 'disabled' : ''}>Manda un osservatore</button> ${x.cl >= 0 && !x.ln && typeof mkProbe === 'function' ? `<button data-mka="son" data-id="${x.id}">Sondaggio</button> ` : ''}<button class="pri" data-mka="bid" data-id="${x.id}" ${n ? 'disabled' : ''}>${n ? 'Trattativa in corso' : 'Tratta'}</button>`;
  return plHero(x, c, { age, lvl: mkStars(x), pot: rangeStars(...mkEstPot(x)), noAvg: kn < 60, noClub: x.cl === -2 ? 'ritirato' : 'svincolato' }) + `<div class="kv">
    <span>Squadra</span><span>${c ? `<a class="lnk" data-lc="${c.id}">${esc(c.name)}</a> (${lgName(c)}) · ${RANK_T[plRank(x)]}` : x.cl === -2 ? 'ritirato' : 'svincolato'}</span>
    <span>Nazionalità</span><span>${typeof natTag === 'function' ? natTag(x) : ''}</span>${typeof styleOf === 'function' && styleOf(x) ? '<span>Stile di gioco</span><span>' + esc(styleOf(x).n) + '</span>' : ''}<span>Ruolo</span><span>${ROLES[x.ruolo].name}${x.ruolo !== 'P' ? ' · ' + LATI[x.ruolo][x.lato || 'c'].toLowerCase() : ''}</span><span>Età</span><span>${age} anni</span>
    <span>Livello</span><span>${mkStars(x)}</span><span>Potenziale (stima)</span><span>${rangeStars(...mkEstPot(x))}</span>
    <span>Quanto lo conosci</span><span>${kn}%${kn < 60 ? ' <span class="mute">(attributi approssimativi)</span>' : ''}</span>
    ${c ? `<span>Contratto</span><span>${x.ln ? 'in prestito dal ' + esc(club(x.ln.o).name) + ' fino a fine stagione' : 'ancora ' + x.ct + ' ' + (x.ct > 1 ? 'stagioni' : 'stagione')} · ${eur(plWage(x))} l'anno${x.cr ? ' · clausola ' + eur(x.cr) : ''}</span>${x.cc && typeof ccTxt === 'function' && ccTxt(x.cc) ? `<span>Clausole</span><span>${esc(ccTxt(x.cc))}</span>` : ''}${x.bz && typeof clTxt === 'function' ? `<span>Bonus fra società</span><span>${esc(x.bz.map(z => z.k === 'bt' ? eur(z.v) + ' ' + TR_BT[z.ob] : eur(z.v) + ' dopo ' + z.n + (z.k === 'bp' ? ' presenze' : ' gol') + ' (' + (z.acc || 0) + ' finora)').join(' · '))}</span>` : ''}
      <span>Valore stimato</span><span>${eur(mkValue(x))}</span>` : ''}${x.pre ? `<span>Precontratto</span><span>con ${esc(club(x.pre.c).name)}</span>` : ''}</div>
    ${acts ? `<div class="row" style="margin-top:10px;flex-wrap:wrap;gap:6px">${acts}</div>` : ''}
    ${plAttrPos(x, `<h3 style="margin-top:14px">Attributi</h3><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px">${Object.entries(groups).map(([g, l]) =>
      `<div><div class="mute" style="font-size:.8rem;margin-bottom:4px">${g}</div>${l.map(([k, nm]) => `<div class="row" style="justify-content:space-between;gap:6px"><span>${nm}</span><b>${mkAttrTxt(x, k)}</b></div>`).join('')}</div>`).join('')}</div>`)}
    ${typeof psHTML === 'function' ? psHTML(x) : ''}
    ${typeof pcCareerHTML === 'function' ? pcCareerHTML(x) : ''}`;
}
function coachCard(id) {
  const z = coachById(id); if (!z) return '<p class="mute">Allenatore non trovato.</p>';
  const c = z.cl >= 0 ? club(z.cl) : null, age = Math.floor(ageAtNato(z.nato));
  const jobName = j => j === 'S' ? 'prima squadra' : ((YCATS.find(y => y[0] === j) || [0, j])[1]);
  // carriera: stagioni consecutive nella stessa panchina raggruppate
  const h = z.h.slice(); if (c && !h.some(e => e[0] === S.season && e[1] === z.cl && e[2] === z.job)) h.push([S.season, z.cl, z.job]);
  const runs = []; h.forEach(e => { const l = runs[runs.length - 1]; if (l && l.cl === e[1] && l.job === e[2] && e[0] - l.to <= 1) l.to = e[0]; else runs.push({ from: e[0], to: e[0], cl: e[1], job: e[2] }); });
  const mine = S.player && S.player.coached && S.player.coached[id];
  return `<div class="kv">
    <span>Panchina</span><span>${c ? `<a class="lnk" data-lc="${c.id}">${esc(c.name)}</a> · ${jobName(z.job)}` : 'senza squadra'}</span>
    <span>Età</span><span>${age} anni</span><span>Stile</span><span>${STILI[z.style]}</span><span>Modulo preferito</span><span>${esc(z.mod)}</span>
    ${mine ? `<span>Con te</span><span class="gold">ti ha allenato: ${mine.map(e => seasonLabel(e[0]) + ' (' + esc(e[2]) + ', ' + esc(club(e[1]).name) + ')').join(', ')}</span>` : ''}</div>
    <h3 style="margin-top:14px">Attributi</h3><div class="kv">${CAK.map(([k, n]) => `<span>${n}</span><span><b>${z.a[k]}</b></span>`).join('')}</div>
    <h3 style="margin-top:14px">Carriera da allenatore</h3>${runs.length ? `<table><tr><th>Stagioni</th><th>Squadra</th><th>Formazione</th></tr>${runs.reverse().map(r => `<tr><td>${seasonLabel(r.from)}${r.to > r.from ? ' – ' + seasonLabel(r.to) : ''}</td><td><a class="lnk" data-lc="${r.cl}">${esc(club(r.cl).name)}</a></td><td>${jobName(r.job)}</td></tr>`).join('')}</table>` : '<p class="mute">Nessuna panchina registrata.</p>'}`;
}
function mktTable(news, title) {
  if (!news.length) return '';
  const T = { firma: 'firma da svincolato', acquisto: 'acquisto', svincolato: 'svincolato', vivaio: 'dal vivaio' };
  return `<h3 style="margin-top:14px">${title}</h3><table><tr><th>Quando</th><th>Giocatore</th><th>Da</th><th>A</th><th>Tipo</th></tr>${news.map(n => { const x = DB.pl[n[2]];
    const cl = v => v >= 0 ? `<a class="lnk" data-lc="${v}">${esc(club(v).name)}</a>` : v === -3 ? 'giovanili' : '—';
    return `<tr><td>${seasonLabel(n[0])} s.${n[1]}</td><td>${x ? `<a class="lnk" data-lq="${x.id}">${esc(x.nome + ' ' + x.cognome)}</a>` : 'ritirato'}</td><td>${cl(n[3])}</td><td>${cl(n[4])}</td><td class="mute">${T[n[5]] || n[5]}</td></tr>`; }).join('')}</table>`;
}
function marketCard(c) {
  if (!(typeof dbOn === 'function' && dbOn())) return '';
  const comp = compOfClub(c.id), ids = new Set(comp.teams);
  const mine = DB.news.filter(n => (n[3] === c.id || n[4] === c.id) && n[0] >= S.season - 1).slice(-15).reverse();
  const lg = DB.news.filter(n => (ids.has(n[3]) || ids.has(n[4])) && n[3] !== n[4] && n[5] !== 'vivaio').slice(-15).reverse();
  return `<div class="card"><h3>Calciomercato</h3><p class="mute" style="margin:0">Finestre: estate (dopo la fine del campionato) e gennaio. Tocca un nome per la scheda.</p>
    ${mktTable(mine, 'La tua squadra') || '<p class="mute">Nessun movimento della tua squadra.</p>'}${mktTable(lg, 'Il tuo girone')}</div>`;
}

/* ---------- tabelle ordinabili: tocca l'intestazione di una colonna (crescente / decrescente) ---------- */
function cellKey(td) {
  const kk = td.dataset.k != null ? td : td.querySelector('[data-k]'); if (kk) return +kk.dataset.k;   // chiave di ordinamento esplicita (es. posizioni in ordine di campo)
  const st = td.querySelector('.stars');
  if (st) { const t = st.textContent.length, e = st.querySelectorAll('.empty').length, h = st.querySelectorAll('.half').length; return t - e - h * 0.5; }
  const s = td.textContent.trim(); const m = s.replace(/(\d)\.(\d{3})/g, '$1$2').match(/-?\d+(?:[.,]\d+)?/);
  return m && /^[\s\d°@vs.\-+,/€%]|^\d/.test(s) ? parseFloat(m[0].replace(',', '.')) : s.toLowerCase();
}
function sortTable(table, col, dir) {
  const rows = [...table.querySelectorAll('tr')].filter(r => !r.querySelector('th'));
  rows.sort((a, b) => { const x = a.children[col] ? cellKey(a.children[col]) : '', y = b.children[col] ? cellKey(b.children[col]) : '';
    const r = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'it'); return dir === 'asc' ? r : -r; });
  const parent = rows.length ? rows[0].parentNode : null; if (parent) rows.forEach(r => parent.appendChild(r));
  table.querySelectorAll('th').forEach((h, i) => { h.dataset.sorted = i === col ? dir : ''; h.textContent = h.textContent.replace(/ [▲▼]$/, '') + (i === col ? (dir === 'asc' ? ' ▲' : ' ▼') : ''); });
}
function tableSig(table) { return [...table.querySelectorAll('th')].map(h => h.textContent.replace(/ [▲▼]$/, '')).join('|'); }
document.addEventListener('click', e => {
  const th = e.target.closest('th'); if (!th) return;
  const table = th.closest('table'); if (!table || table.closest('.fmwrap') || table.classList.contains('nosort')) return;
  const col = [...th.parentNode.children].indexOf(th), dir = th.dataset.sorted === 'desc' ? 'asc' : 'desc';
  sortTable(table, col, dir);
  SORTS[tableSig(table)] = { col, dir };
});
// dopo ogni aggiornamento dello schermo restano gli ordinamenti scelti
const SORTS = {};
function reapplySorts() {
  document.querySelectorAll('#view table').forEach(t => { const s = SORTS[tableSig(t)]; if (s) sortTable(t, s.col, s.dir); });
}

/* ---------- la carriera intera, in ordine: anno · società · squadra · ruolo · statistiche ---------- */
function lifeCareerRows() {
  const rows = [];
  (S.hist || []).forEach(x => rows.push({ s: x.stagione, o: 0, club: x.club, clubId: x.clubId, sq: x.squadra, sett: x.sett, ruolo: 'Calciatore (' + (x.eta != null ? x.eta + ' anni' : '') + ')',
    st: `${x.pres} pres · ${x.gol} gol${x.ass ? ' · ' + x.ass + ' ass' : ''}${x.voto ? ' · voto ' + x.voto.toFixed(2) : ''}`, note: x.note || '' }));
  ((S.coach && S.coach.hist) || []).forEach(x => rows.push({ s: x.stagione, o: 1, club: x.club, clubId: x.clubId, sq: x.squadra, sett: x.sett, ruolo: x.ruolo,
    st: `${x.v}V ${x.n}N ${x.p}P${x.pos ? ' · ' + x.pos + '° posto' : ''}`, note: x.note || '' }));
  ((S.exec && S.exec.hist) || []).forEach(x => rows.push({ s: x.stagione, o: 2, club: x.club, clubId: x.clubId, sq: x.squadra || 'Società', ruolo: x.ruolo, sett: x.sett,
    st: x.pos ? (x.sett === 'Femminile' ? 'femminile ' : 'prima squadra ') + x.pos + '°' : '—', note: x.note || '' }));
  return rows.sort((a, b) => a.s.localeCompare(b.s) || a.o - b.o);
}
function lcSett(r) { return r.sett || (/femminil/i.test(r.sq || '') ? 'Femminile' : 'Maschile'); }
function lifeCareerCard(title) {
  const rows = lifeCareerRows();
  return `<div class="card" style="grid-column:1/-1"><h3>${title || 'Carriera'}</h3>${rows.length ? `<table class="stack"><tr><th>Stagione</th><th>Società</th><th>Calcio</th><th>Squadra</th><th>Ruolo</th><th>Statistiche</th><th class="hide-m">Note</th></tr>
    ${rows.map(r => `<tr><td>${r.s}</td><td>${r.clubId != null && S.clubs[r.clubId] ? `<a class="lnk" data-lc="${r.clubId}">${esc(r.club)}</a>` : esc(r.club)}</td><td>${esc(lcSett(r))}</td><td>${esc(r.sq)}</td><td>${esc(r.ruolo)}</td><td>${r.st}</td><td class="hide-m mute">${esc(r.note)}</td></tr>`).join('')}</table>`
    : '<p class="mute">La prima stagione si chiude a giugno.</p>'}</div>`;
}

// sotto le cifre da digitare: l'importo scritto per bene (così si vedono gli zeri) e se supera il budget
function moneyHint(inp) {
  const sp = inp.nextElementSibling; if (!sp || !sp.classList.contains('money-hint')) return;
  const v = +inp.value || 0, b = S && S.mode === 'exec' && S.exec && S.exec.cl && S.exec.cl.budget ? S.exec.cl.budget.tr : null;
  sp.innerHTML = '= <b>' + eur(v) + '</b>' + (b != null && /mFee|cB/.test(inp.id) && v > b ? ' <span class="bad-t">oltre il budget trasferimenti (' + eur(Math.round(b)) + ')</span>' : '');
}
if (typeof document !== 'undefined') new MutationObserver(() => document.querySelectorAll('input[oninput="moneyHint(this)"]').forEach(i => { if (!i.dataset.mh) { i.dataset.mh = 1; moneyHint(i); } })).observe(document.documentElement, { childList: true, subtree: true });
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-sms]'); if (!b) return; const [mid, i] = b.dataset.sms.split(':'); const r = smDo(+mid, +i); if (r) toast(r); saveLocal(); render(); });
/* V.0.33.0: in Formazione, quanto capisci il sistema del tuo mister */
{ const _vf = VIEWS.form; VIEWS.form = () => { const h = _vf(), p = S.player; if (!myClub() || p.sysU == null || typeof effBar !== 'function') return h;
  return h + `<div class="card" style="margin-top:14px"><h3>Il sistema del mister</h3><div class="kv"><span>Quanto lo conosci</span><span>${effBar(p.sysU)}</span></div><p class="mute" style="font-size:.8rem;margin:6px 0 0">Cresce ogni settimana in cui ti alleni con lui, più in fretta se sai prendere buone decisioni. Chi conosce il sistema rende un po' di più in partita. Con un mister nuovo si riparte.</p></div>`; }; }
/* V.0.34.0: all'avvio, dopo un aggiornamento, cosa è cambiato */
const GP_NEWS = [
  ['V.0.185.0', ['Arabia Saudita: Second, Third e Fourth Division hanno quasi novanta squadre vere.', 'Nella scheda delle squadre saudite c’è anche la provincia.']],
  ['V.0.184.0', ['Stati Uniti: USL League Two, NPSL, UPSL e le leghe regionali hanno più di settecento squadre vere, dal Maine alla California.', 'Le città americane con lo stesso nome ora si distinguono: Portland nel Maine non è più quella dell’Oregon.']],
  ['V.0.183.0', ['Giappone: dalla Japan Football League in giù ci sono più di duecentocinquanta squadre vere, da Hokkaidō a Okinawa, con i nove campionati regionali.', 'Se stai già giocando in Giappone, il tuo campionato si riempie di avversari veri della tua regione. La tua squadra non cambia.']],
  ['V.0.182.0', ['Messico: dalla Liga TDP in giù ci sono quasi seicento squadre vere, da Tijuana a Cancún, divise per zona.', 'Se stai già giocando in Messico, il tuo campionato si riempie di avversari veri della tua zona. La tua squadra non cambia.']],
  ['V.0.181.0', ['Svezia: dalla Ettan in giù ci sono più di milleduecento squadre vere, da Kiruna a Trelleborg. Dalla Division 4 si gioca nel proprio distretto.', 'Se stai già giocando in Svezia, il tuo campionato si riempie di avversari veri. La tua squadra non cambia.']],
  ['V.0.180.0', ['Norvegia: dalla 3. divisjon in giù ci sono più di seicento squadre vere, da Kristiansand a Kirkenes, seconde squadre comprese. Dalla 4. divisjon ogni distretto fa storia a sé.', 'Se stai già giocando in Norvegia, il tuo campionato diventa quello del tuo distretto, con avversari veri. La tua squadra non cambia.']],
  ['V.0.179.0', ['Romania: in Liga IV e in Liga V ci sono più di milleduecento squadre vere, distretto per distretto, da Satu Mare a Costanza. Chi vince il suo distretto sale in Liga III, chi retrocede torna a casa sua.', 'Se stai già giocando in Romania, il tuo campionato diventa quello del tuo distretto, con avversari veri. La tua squadra non cambia.']],
  ['V.0.178.0', ['Serbia: dalla Srpska liga alle leghe intercomunali ci sono più di novecento squadre vere, da Subotica a Vranje. Undici zone, ognuna con i suoi distretti, e chi retrocede torna a casa sua.', 'Se stai già giocando in Serbia, il tuo campionato diventa quello della tua zona, con avversari veri. La tua squadra non cambia.', 'Accanto alle squadre serbe compare anche il distretto.']],
  ['V.0.177.0', ['Polonia: dalla III liga alla Klasa A ci sono più di duemiladuecento squadre vere. Ognuno dei sedici voivodati ha i suoi campionati e chi retrocede torna a casa sua.', 'Se stai già giocando in Polonia, il tuo campionato diventa quello della tua regione, con avversari veri. La tua squadra non cambia.', 'Corretto: la maturità arriva a luglio, nell’anno dei 19 anni, e dopo il diploma non ci sono più esami.', 'Corretto: se ti alleni con i ragazzi ma giochi in prima squadra, gol e presenze vengono contati.', 'Corretto: nel Deadline Day compaiono solo i trasferimenti delle ultime settimane.']],
  ['V.0.176.0', ['Argentina: dalla Primera C alle leghe regionali ci sono più di duemilaseicento squadre vere, dalla Puna alla Terra del Fuoco. Ogni provincia ha i suoi campionati e chi retrocede torna a casa sua.', 'Se stai già giocando in Argentina, il tuo campionato diventa quello della tua provincia, con avversari veri. La tua squadra non cambia.']],
  ['V.0.175.0', ['Brasile: sotto la Série D ci sono i campionati statali con quasi cinquecento squadre vere, dal Paulista al Roraimense. Ogni Stato ha le sue divisioni e chi retrocede torna a casa sua.', 'Se stai già giocando in Brasile, il tuo campionato diventa quello del tuo Stato, con avversari veri. La tua squadra non cambia.', 'La regione compare anche accanto alle squadre di fantasia rimaste nelle partite già iniziate.', 'Corretto: con un’ex ritrovata, il giorno in cui vi siete conosciuti non compare più dopo quello in cui vi siete lasciati.']],
  ['V.0.174.0', ['Otto volti nuovi: cinque donne dalla pelle ambrata, bruna e scura e tre bambini, due dei quali per le famiglie dell\'Asia orientale', 'Nelle famiglie e fra gli amici dei paesi misti gli stessi volti si ripetono molto meno. Chi hai già incontrato tiene il suo']],
  ['V.0.173.0', ['Il codice 203 («l\'app si è chiusa da sola») non compare più quando hai solo chiuso la finestra o il Nexus, né se Novanta è aperto due volte', 'Se invece il gioco si blocca davvero, o si ferma due volte nello stesso punto, il codice ti avvisa come prima', 'I volti di famiglia, amici e amori rispettano il paese di ciascuno: in Brasile, per esempio, la gente è mista come nella realtà. I genitori vengono ognuno dal proprio paese e i figli somigliano a tutti e due', 'Nelle partite già iniziate nei paesi misti alcuni amici e parenti cambiano volto una volta sola; chi ami, gli ex e i figli restano com\'erano']],
  ['V.0.172.0', ['L\'Ucraina ha i suoi club veri fino al nono livello: 393 società, con i campionati delle regioni e, a Leopoli, cinque serie una sotto l\'altra', 'Le partite già iniziate si aggiornano da sole']],
  ['V.0.171.0', ['Chi frequenti di nascosto ha una vita sua: può essere single, in coppia, sposata o separata, e avere figli. Lo leggi nella scheda in Vita', 'Qualcuno dice di essere single e non lo è: prima o poi te lo confessa', 'Chi ha accanto può scoprirvi e scriverti, e se neghi può scrivere anche a chi ami', 'Può lasciare tutto per te. Oppure no: se scegli quella persona, non è detto che lei faccia lo stesso', 'Se diventate una coppia alla luce del sole, i suoi figli entrano nella tua vita']],
  ['V.0.170.0', ['Il calciomercato ha le date vere di ogni paese: in Polonia d\'inverno si compra fino a fine febbraio, in Inghilterra si chiude il 1° febbraio, in Arabia Saudita d\'estate si arriva a ottobre', 'Quando in Italia è chiuso, le squadre dei paesi con il mercato aperto possono ancora farsi avanti. Le date sono nella legenda delle categorie, in Campionati', 'In Italia il mercato invernale dei professionisti si apre il 28 dicembre, come da comunicato della FIGC', 'Una relazione segreta adesso si vede in Vita, con il volto, da quanto dura, quanto ci tiene e quanto rischi di essere scoperto', 'E la vivi tu: scrivi, vi vedete, un regalo, un weekend, più prudenza. Puoi chiudere, dire la verità o scegliere con chi stare', 'Chi trascuri si stanca e se ne va, chi ami comincia a fare domande, e se la tua storia finisce c\'è chi ti stava aspettando']],
  ['V.0.169.0', ['Un figlio può arrivare anche senza averlo cercato: un ritardo in coppia, un ex che te lo viene a dire di persona, oppure una notte che credevi finita lì. Ogni volta scegli tu come reagire, e il bambino resta nella tua vita anche se non state insieme.', 'Chi ami e i tuoi figli adesso hanno un rapporto con ognuno dei tuoi amici: lo trovi nelle loro schede, sotto «Con i tuoi amici», e nell\'elenco degli amici. Cambia con il tempo.', 'Da quei rapporti nascono situazioni nuove: il padrino o la madrina, lo zio preferito, l\'amico che tiene i bambini, un segreto confidato a lui e non a te, chi ami che non sopporta un tuo amico oppure ci fa squadra.', 'Se vi lasciate per un tradimento, gli amici si schierano secondo quanto volevano bene a chi hai ferito.', 'Corretto un messaggio che diceva «hanno litigato per» senza un motivo vero.']],
  ['V.0.168.0', ['Chi ami non studia più per sempre: dopo le superiori lavora o va all\'università, si laurea fra i 22 e i 25 anni e trova un mestiere. Te lo racconta, e resta fra i vostri ricordi. Vale anche per amici ed ex', 'La vostra storia comincia da quando vi siete conosciuti davvero: compagni di classe, poi amici, poi insieme. I ricordi sono in ordine, con mesi e anni solari, senza doppioni; se vi siete lasciati e ripresi, c\'è scritto', 'Le partite già iniziate si sistemano da sole']],
  ['V.0.167.0', ['Campionati: c\'è la legenda delle categorie, paese per paese. Tutti i livelli dal primo all\'ultimo, con gironi, squadre, forza e la categoria italiana a cui somigliano; tocca un nome e apri la classifica', 'All\'estero ogni squadra gioca nel girone più vicino a casa: a fine stagione chi è finito lontano, o in un\'altra regione, viene spostato. Per questo un girone può avere qualche squadra in più o in meno']],
  ['V.0.166.0', ['Da impegnato può succedere di tutto: un ex che ti riscrive, qualcuno che ci prova con la persona che ami (un suo ex, un collega, un tuo amico o un tuo compagno di squadra), e chi a un certo punto ti chiede di scegliere', 'In Vita puoi anche cercartela: «Guardarsi intorno» accanto alla persona che ami, «Scrivi di nascosto» fra le storie passate. Solo da maggiorenni', 'Se lasci qualcuno per un\'altra persona lo sentono tutti: i figli, i tuoi, gli amici in comune, lo spogliatoio e, se sei conosciuto, i giornali', 'La promessa di inizio stagione si giudica sul piazzamento vero anche quando la squadra sale o scende di categoria', 'Allenatore esonerato: la società ti paga fino alla scadenza del contratto, o finché non accetti un altro incarico', 'Calciomercato più credibile: chi ha appena cambiato squadra non viene rivenduto nella stessa sessione', 'Casa in affitto in linea con quello che guadagni anche per chi non gioca, giornali del posto in conferenza all\'estero, obiettivo «Salvezza» giudicato bene, articoli giusti davanti ai nomi']],
  ['V.0.165.0', ['Il procuratore è del paese dove vivi: nome, agenzia, assistiti e recensioni del posto. Ogni tanto è un tuo connazionale che lavora lì, e c\'è scritto. Quello che hai già resta con te, con la stessa bravura e lo stesso mandato, ma se vivi all\'estero prende un nome del posto', 'Il mandato parla del tuo paese: zone, regione, distanza da casa e categorie vere (Oberliga, Regionalliga…). L\'Italia è fra i paesi da scegliere, se vivi fuori', 'Allenatore e dirigente all\'estero: filtri dei posti di lavoro e ricerche degli osservatori nel paese giusto', 'Corretto: in una squadra di categoria bassa potevi ritrovarti da solo in rosa. Adesso i compagni ci sono dal primo giorno, e nella partita in corso arrivano appena la apri']],
  ['V.0.164.0', ['Tesseramenti veri: il 30 giugno il tesseramento finisce, e se non viene rinnovato sei svincolato. Correggo la regola della versione scorsa: chi non è confermato e rifiuta tutto non resta più in squadra, ma nessuno lo sposta contro la sua volontà', 'Da svincolato, anche a dieci anni, ti cercano i settori giovanili vicino a casa. E puoi essere tu a non voler rinnovare', 'La regola del paese dove giochi è scritta accanto al tuo contratto; la maggiore età è quella vera (in Scozia sedici anni)', 'Compleanni, nozze e visite ai tuoi: chi ami e i figli possono venire con te, con il loro biglietto. Oppure restano a casa, per un motivo vero', 'Si festeggia anche il compleanno di fratelli e sorelle', 'Se hai un gemello e vi volete bene: il giorno solo vostro, i riti prima della partita, le sorprese alla porta e una giornata insieme dalla pagina Vita', 'Quando giochi poco, sei fermo o va male, qualcuno se ne accorge e ascolta te: famiglia, chi ami, amici, un compagno o il mister', 'Il procuratore tiene conto del calendario: a luglio nessuno «aspetta la fine della stagione»']],
  ['V.0.163.0', ['I trasferimenti seguono il mercato: se accetti un\'offerta a finestra chiusa firmi un accordo e resti dove sei fino alla riapertura. La prossima squadra e la data le vedi nella Home e nel tuo contratto.', 'Chi rifiuta resta: se la tua società non ti conferma nelle giovanili puoi dire di no a tutte le proposte, e nessuno ti trasferisce lo stesso. Dovrai però riguadagnarti il posto.', 'Se nella tua partita eri stato trasferito dopo un rifiuto, in Posta trovi l\'invito a tornare subito nella squadra di prima.', 'Ogni squadra dice dove si trova: città, regione, nazione e quanto è lontana da casa tua. Lo leggi nella scheda, nelle offerte e negli inviti ai provini.', '«All\'estero» adesso vuol dire fuori dal paese dove abiti: se vivi in Germania, una squadra tedesca non è più straniera per la tua famiglia.']],
  ['V.0.162.0', ['Compleanni al loro posto: ogni persona ha la sua data e il suo luogo di nascita (giocatori, allenatori, dirigenti, famiglia, amici, amori) e compie gli anni il suo giorno, non più tutti il 1° settembre. Li leggi nella scheda di ognuno.', 'Nati o cresciuti all\'estero: compagni di squadra con nomi del posto, la mamma con il cognome da nubile, la nazionalità di ogni parente, e gli amici nuovi abitano dove vivi adesso.', 'Dove vivi: nella Panoramica e in Vita trovi stanza, compagno, indirizzo e quanti chilometri ti separano dai tuoi.', 'Le notizie parlano del paese dove giochi, con classifiche e verdetti; dell\'Italia resta un riassunto se hai il passaporto.', 'Corrette le distanze fra migliaia di città estere: alcune squadre che sembravano vicine ora risultano lontane, e viceversa.', 'Sistemati: la punizione per una festa quando eri infortunato, l\'amico che cambia squadra, il cartellino nella categoria giusta, il vecchio istruttore che ti allena ancora, la maestra alle elementari, la pagina bianca del mercato.']],
  ['V.0.161.0', ['Il tuo aspetto: alla creazione scegli il volto del personaggio fra 34 ritratti, con i filtri per pelle, capelli, taglio, occhi, barba o baffi da adulto, e lo vedi subito dai 2 ai 70 anni.', 'Nella partita già iniziata lo cambi quando vuoi: pagina Vita, «Cambia volto», in tutte le modalità; da calciatore anche toccando la foto nella tua scheda.', 'La famiglia ti somiglia nella carnagione, e un gemello identico cambia insieme a te.']],
  ['V.0.160.0', ['Molti meno passaggi di società: da oltre 160 l\'anno in tutta Italia a una quarantina. Chi compra un club non lo rivende dopo una stagione, e fra i dilettanti succede di rado.', 'Una sola notizia a fine stagione, con i club di Serie A e B e quelli del tuo campionato. Il nuovo proprietario è lo stesso che trovi nella scheda della società.', 'Redazioni più stabili: un direttore resta in media nove o dieci anni, chi è appena arrivato non se ne va subito, e la Rassegna stampa ti avvisa solo per i direttori e per i giornalisti con cui hai un rapporto.']],
  ['V.0.159.0', ['I volti dei bambini passano da otto a ventidue: ricci, lisci, rossi, con le lentiggini, a due e a sei anni.', 'Fratelli, amici e compagni di giochi hanno ognuno la propria faccia: finché ce n\'è uno libero, nessun bambino vicino a te ha il volto di un altro. Fa eccezione solo il gemello identico, che è uguale a te.', 'Se la tua partita è già iniziata, qualche bambino sotto gli otto anni può cambiare volto. I ritratti dei più grandi restano gli stessi.']],
  ['V.0.158.0', ['Ogni persona della tua vita ha una scheda completa: chi è per te, età, dove vive e con chi, cosa fa, con chi sta, come sta. La trovi toccando un nome e, tutta insieme, in fondo alla pagina Vita, alla voce «Anagrafe».', 'Se qualcuno non può venire, il motivo è quello giusto: i bambini hanno i compiti o sono dai nonni, i ragazzi studiano, e lavora solo chi ha un lavoro.', 'Chi vive con te non si va più a trovare e non gli si telefona: in casa ci si aiuta in un altro modo.', 'Amicizie, litigi e malattie visti da un bambino: merende, disegni e giochi al posto di telefonate notturne e serate.', 'Arrivano i gemelli: un fratello o una sorella può essere nato il tuo stesso giorno, a volte identico a te, e anche una gravidanza può portarne due. Se nella tua partita un fratello aveva la tua età, adesso è il tuo gemello. Gli altri «maggiori» sono davvero più grandi. Crescendo, fratelli e figli vanno a vivere per conto loro.']],
  ['V.0.157.0', ['Croazia completa: 1.035 squadre vere dalla Druga NL fino all\'ultima lega di contea, perfino quella dell\'isola di Hvar', 'Cinque zone, da Rijeka a Dubrovnik e alla Slavonia: si sale e si scende vicino a casa', 'Le partite già iniziate le ricevono da sole']],
  ['V.0.156.0', ['Danimarca completa: 993 società vere dalla 3. division fino all\'ultima serie di ogni regione, con città e colori delle maglie', 'Ci sono anche le loro seconde e terze squadre: ogni regione è una piramide a sé, come nella realtà', 'Le partite già iniziate le ricevono da sole', 'Se il gioco resta aperto e intanto esce una versione nuova, un avviso ti propone di salvare e aggiornare']],
  ['V.0.155.0', ['Israele completo fino all\'ultima categoria: Liga Bet e Liga Gimel, 151 società vere nei loro gironi', 'Finlandia fino al quinto livello: Kakkonen e Kolmonen, 140 società vere, seconde squadre comprese', 'Le partite già iniziate le ricevono da sole']],
  ['V.0.154.0', ['I momenti difficili entrano nella vita: malattie leggere e serie, periodi bui, l\'addio a un nonno o a un genitore, con il permesso della società, il lutto al braccio, l\'eredità e gli anniversari', 'Le famiglie cambiano: genitori che si separano o trovano un nuovo amore, i figli di chi ti sta accanto, il nuovo compagno di un ex, le carte del divorzio', 'Tutto pesa su serenità, morale e lavoro, e puoi chiedere aiuto o stare vicino a chi sta male. In Vita scegli tu: come nella vita, rari o spenti', 'Convivenza e nozze si vedono subito fra le tue proposte, con quanto manca. Due uomini o due donne hanno l\'unione civile o il matrimonio civile, secondo il paese, e l\'affido o l\'adozione', 'I pulsanti delle discussioni in famiglia funzionano di nuovo, e parla anche chi ami se non vivete ancora insieme', 'Le amichevoli fissate da allenatori, dirigenti e presidenti adesso si giocano davvero']],
  ['V.0.153.0', ['La pagina Vita è più ordinata: la scheda della coppia usa tutta la larghezza, con chi ami da una parte e le cose da fare insieme dall\'altra', 'Fra le decisioni da prendere insieme restano solo le offerte ancora aperte: quelle chiuse o scadute non compaiono più, e con un tocco si apre il messaggio in Posta']],
  ['V.0.152.0', ['156 società vere in più nei paesi piccoli: l\'Estonia arriva al settimo livello, l\'Islanda al sesto, la Georgia al quinto e l\'Azerbaigian ha la sua terza', 'Le carriere già iniziate ricevono i nuovi campionati da sole']],
  ['V.0.151.0', ['I bambini hanno finalmente un volto da bambini: ritratti nuovi intorno ai 2 e ai 6 anni per i figli e per tutti i più piccoli', 'Crescendo restano riconoscibili: capelli e carnagione sono quelli del ragazzo che diventeranno']],
  ['V.0.150.0', ['Quarte divisioni vere in Estonia, Lettonia, Islanda, Malta, Georgia, Cipro e Albania, e terze in Lussemburgo, Macedonia del Nord, Montenegro e Irlanda: 278 società nuove, anche nelle partite già iniziate', 'In una relazione adesso le tentazioni arrivano davvero: un messaggio la sera, qualcuno che lavora con te, una vecchia storia. Un segreto pesa su morale e prestazioni e, se sei conosciuto, può finire sui giornali', 'Si può avere un dubbio su sé stessi anche mentre si è in coppia: può arrivare da solo, oppure lo apri tu dalla pagina Vita, accanto a «Ti interessano»', 'Tornano il volto e la scheda dei figli avuti da una storia passata']],
  ['V.0.149.0', ['Se tratti un\'offerta, la società risponde sempre: sì, no, una controproposta o l\'addio alla trattativa. Prima, se avevi detto di preferire le squadre vicino a casa, la risposta poteva perdersi', 'Lo stesso vale quando chiedi il prestito al posto della cessione, e quando ti dicono «ci pensiamo e ci risentiamo»', 'Nuova scheda «Il tuo contratto»: società, scadenza, ingaggio, clausole e bonus, percentuale del procuratore, prestito. È in cima alla pagina Giocatore (o Lavoro, per allenatori e dirigenti) e si apre anche dalla Panoramica']],
  ['V.0.148.0', ['Terze divisioni con i club veri in ventuno paesi piccoli, dal Galles al Kazakistan, da Israele alle Faroe: quasi 600 società nuove. Nelle partite già iniziate partono dalla prossima stagione', 'In Galles e in Bosnia ogni metà del paese ha la sua strada: chi scende dal nord resta al nord, chi scende dalla Repubblica Srpska resta lì', 'Il socio che ti propone di ingrandire un\'attività ora dice chi è, che quota ha e cosa vuole fare. Se non ha più idee, non ti scrive']],
  ['V.0.147.0', ['Tredici seconde divisioni nuove con i club veri: Galles, Slovenia, Kosovo, Montenegro, Bosnia, Cipro, Lituania, Georgia, Armenia, Azerbaigian, Kazakistan, Isole Faroe e Andorra. Ora anche lì si sale e si scende', 'Nelle partite già iniziate i campionati nuovi partono dalla prossima stagione', 'Se una storia con un\'amica finisce, lei torna fra gli amici: stessa persona, stessi ricordi, un po\' più lontana. Dopo una rottura brutta, invece, vi perdete di vista']],
  ['V.0.146.0', ['L\'amica con cui ti metti insieme resta la stessa persona: stesso cognome, stesso volto, stessi ricordi. Vale anche per le partite già iniziate', 'Chi ami, gli ex, i genitori, i fratelli e i figli hanno foto, nome e una scheda che si apre con un tocco', 'In Posta scrivono persone vere, con nome e cognome: il segretario, il giudice sportivo, il giornalista, il capitano, il medico. E restano le stesse per anni', 'Ognuno scrive solo ciò che gli compete: se in società un ruolo non c\'è, firma chi fa davvero quel lavoro']],
  ['V.0.145.0', ['Ventinove paesi nuovi, dall\'Irlanda al Kazakistan, da San Marino all\'Islanda: puoi nascerci, giocarci, allenare e lavorarci. In quattordici c\'è anche la seconda divisione. Nelle partite già iniziate i loro campionati partono dalla prossima stagione', 'Le coppe europee sono più larghe: i campioni dei paesi piccoli entrano in Europa League e in Conference', 'La vita ora va per mesi e anni, non per stagioni: ricordi, storie finite, decisioni di famiglia e spese hanno la loro data. Dei ricordi più vecchi si conosce solo la stagione, e leggi «fra il 2025 e il 2026»', 'Sistemati alcuni nomi di squadre e città estere rimasti in inglese']],
  ['V.0.144.0', ['Il procuratore rispetta il mandato: se chiedi «solo all\'estero» cerca solo all\'estero, anche quando giochi ancora nelle giovanili. A 18 anni cerca sia un altro vivaio sia una prima squadra, e la firma è solo tua', 'Dove vivi davvero: con i tuoi, nel convitto della società (vitto e alloggio pagati), in affitto o con chi ami. Lo leggi in Vita, e Natale e Capodanno ne tengono conto', 'Finalmente qualche entrata da ragazzi: la paghetta dai 14 anni, il rimborso della società dai 16 se è professionistica e un lavoro per l\'estate (lavapiatti, gelateria, centro estivo…)', 'Le statistiche di giovanili e prima squadra restano separate anche nella stessa società e nella stessa stagione', 'Gli ex non spariscono più: in Vita trovi la vostra storia, il rapporto che è rimasto e cosa fare (sentirsi, parlare dei figli, riprovarci). L\'amica d\'infanzia si ricorda che siete stati insieme', 'Ogni figlio sa di chi è: se vi lasciate si decide con chi vive, chi arriva dopo lo conosce con calma, e «un altro figlio» si dice solo a chi ne ha già uno con te', 'Da adulti la vita è meno perfetta: storie di una notte, tentazioni, tradimenti e qualche perdono']],
  ['V.0.143.0', ['Il peso dei campionati: tutti sulla stessa scala, da 1 a 100. La classifica è nella pagina Campionati, e ogni offerta ti dice quanto vale il campionato in cui andresti', 'Se fatichi in una categoria può chiamarti una prima o una seconda divisione di un paese più piccolo. Basta offerte a caso: dilettanti vicino a casa, professionisti da campionati alla tua portata', 'Vale anche per il mercato delle altre squadre, per panchine e scrivanie all\'estero e per i clienti dell\'agenzia', 'In Carriera vedi quanto valgono i tuoi gol e le tue presenze, e a fine stagione arriva la Scarpa d\'Oro']],
  ['V.0.142.0', ['Le origini: quando crei il personaggio scegli il paese e la città dove vivi, anche all\'estero, dove sei nato, la nazionalità e la seconda nazionalità. In tutte le modalità', 'Se cresci all\'estero cominci da una società vicino a casa tua, con i campionati giovanili, i provini, la famiglia e gli amici di quel paese', 'Giochi per la Nazionale del tuo passaporto. Con due passaporti puoi scegliere, finché non esordisci con la maggiore', 'Senza passaporto comunitario le squadre hanno i posti contati, e in Inghilterra serve il permesso di lavoro. Dopo anni nello stesso paese puoi chiedere la cittadinanza']],
  ['V.0.141.0', ['Le storie da ragazzi: dai 13 anni ci si può mettere insieme davvero, con il primo bacio, le gelosie, San Valentino e i tuoi che lo scoprono. Può finire, oppure durare fino a quando siete grandi (pagina Vita)', 'Dalle amicizie può nascere un amore, da ragazzi e da adulti, in tutte le modalità: conta il tempo che passate insieme, e a volte è l\'altra persona a dirtelo', 'Imprevisti più adatti a te: contano età e ruolo, con 28 situazioni nuove per portieri, difensori, centrocampisti, attaccanti e per le diverse età. Da minorenne niente più macchina, multe o notti fuori', 'La Rappresentativa ha il nome della regione: è quella dove sei tesserato, non quella dove sei nato, e prende i ragazzi dei dilettanti']],
  ['V.0.140.0', ['La stessa carriera su telefono, portatile e PC: Menu → Collega questo dispositivo. Serve un tuo repository GitHub privato; le carriere partono già criptate', 'Quando apri il gioco ti dice se su un altro dispositivo sei più avanti e ti fa continuare da lì', 'Se hai giocato su due dispositivi separatamente non si sovrascrive niente: scegli tu quale tenere. C\'è anche la copia precedente']],
  ['V.0.139.5', ['Trovato il blocco del 1° luglio alla scritta «Le panchine»: nelle carriere con tante squadre senza allenatore, o tanti allenatori liberi, la ricerca durava minuti; ora è immediata']],
  ['V.0.139.4', ['Il 1° luglio e il calciomercato estivo si calcolano a piccoli passi: lo schermo non si blocca più e dice che cosa sta succedendo', '«Ferma» risponde anche durante queste settimane', 'Mentre una settimana è a metà non si salva: se il telefono chiude il gioco si riparte da prima', 'Il codice d\'errore dice in quale passaggio e quanta memoria ha il telefono']],
  ['V.0.139.3', ['Il salvataggio occupa molta meno memoria: la partita va in archivio a pezzi, uno per volta', 'Se il telefono chiude il gioco mentre salva, resta buono il salvataggio di prima', 'Nell\'avanti veloce si salva fra una settimana e l\'altra e sempre prima del 1° luglio', 'Il codice d\'errore dice se il problema è successo con una versione precedente']],
  ['V.0.139.2', ['Il passaggio di luglio non blocca più il telefono: rose complete fino alla Prima Categoria in Italia e al terzo livello all\'estero, più in basso solo il tuo girone', 'Le partite già iniziate troppo pesanti si alleggeriscono da sole all\'apertura: restano società, risultati e storia', '«Ferma» risponde subito e si ferma alla fine della settimana in corso', 'Nelle settimane più lunghe un avviso dice che cosa sta succedendo']],
  ['V.0.139.1', ['Se il telefono tarda ad aprire la partita, il gioco ritenta da solo; se non ci riesce te lo dice, e la partita resta al sicuro', 'Errori parlanti: ogni errore ha un codice (per esempio NV-0.139.1-201) da copiare e mandare a GPverse', 'Gli ultimi errori si trovano nel Menu e nella schermata iniziale']],
  ['V.0.139.0', ['Repubblica Ceca: terza e quarta serie con i club veri della stagione 2026/27, 145 squadre', 'La terza serie ha i suoi tre gironi veri (due di ČFL e la MSFL) e la quarta le sei Divize: Boemia e Moravia salgono e scendono ognuna per conto suo', 'Dalla quinta serie in giù i club cechi sono ancora inventati. Vale anche per la partita già iniziata: la tua squadra non cambia']],
  ['V.0.138.0', ['Grecia con i club veri dalla Super League all’ultima categoria di ogni federazione: 2.103 squadre', 'Sotto la Gamma Ethniki si gioca dentro le federazioni locali, da Salonicco a Creta fino a Lemno, Chio e Samo: ognuna ha i suoi livelli, da uno a quattro', 'Chi retrocede dalla Gamma torna nella federazione di casa; le federazioni piccole non si svuotano più con il passare degli anni', 'I livelli inventati greci non ci sono più. Vale anche per la partita già iniziata: la tua squadra non cambia']],
  ['V.0.137.0', ['Volti realistici per tutti: ritratti di persone inventate, con la maglia del club, la tuta o la giacca', 'Ogni persona cresce e invecchia con lo stesso viso: bambino, giovane, adulto, anziano', 'Corretto: gli amici erano disegnati da bambini a qualsiasi età. Ora l\'età è scritta accanto al nome', 'Corretto: Allenamento dava errore se prima si era aperto il Mercato']],
  ['V.0.136.0', ['Austria con i club veri dalla Bundesliga all’ultima categoria di ogni regione: 1.985 squadre della stagione 2026/27', 'Sotto la Regionalliga si gioca dentro le nove regioni: Vienna, Bassa e Alta Austria, Burgenland, Salisburghese, Stiria, Carinzia, Tirolo e Vorarlberg. Il Vorarlberg arriva fino all’undicesimo livello', 'Le due Regionalliga Süd restano una della Stiria e una della Carinzia; chi retrocede torna nella sua regione', 'I livelli inventati austriaci non ci sono più. Vale anche per la partita già iniziata: la tua squadra non cambia']],
  ['V.0.135.0', ['Una copertina per la schermata iniziale: il campetto al tramonto e, lontano, le luci dello stadio', 'Volti nuovi per tutti: lineamenti, pettinature ed espressioni diverse, con la maglia del club, la tuta o la giacca', 'Maglie e stemmi ridisegnati: stemmi leggibili anche in piccolo, cornice d\'oro in A e B, d\'argento in C e D', 'Pulsanti con uno stile unico in tutto il gioco, più comodi sul telefono']],
  ['V.0.134.0', ['Svizzera con i club veri fino al nono livello: 2.225 squadre della stagione 2026/27, dalla Super League alla 5. Liga', 'Dalla 2. Liga in giù si gioca dentro le 13 associazioni regionali: Ticino, Vaud, Zürich e le altre. Chi retrocede torna nella sua', 'Ci sono anche le seconde, terze e quarte squadre dei club: una riserva non può salire nella categoria della prima', 'I livelli inventati svizzeri non ci sono più. Vale anche per la partita già iniziata: la tua squadra non cambia']],
  ['V.0.133.0', ['Turchia con i club veri fino al sesto livello: 1.323 squadre della stagione 2026/27, da Edirne a Hakkari', 'Sotto la 3. Lig c’è la nuova Profesyonelliğe Geçiş Ligi (la vecchia BAL), poi il Süper Amatör di 76 province: chi retrocede torna a giocare nella sua', 'Nei paesi divisi per zone i gironi della stessa zona restano pari: non ce n’è più uno pieno e uno mezzo vuoto', 'I livelli inventati turchi non ci sono più. Vale anche per la partita già iniziata: la tua squadra non cambia']],
  ['V.0.132.0', ['Belgio completo con i club veri: 1.927 squadre in nove livelli, dalla Pro League alla quarta provinciale', 'Ogni provincia belga ha i propri campionati, e fiamminghi e valloni salgono ognuno per la propria strada fino alla Division 1', 'Le seconde squadre belghe portano il nome del club giusto: in Division 2 giocano le B, non società sconosciute', 'I livelli inventati belgi non ci sono più. Vale anche per la partita già iniziata: la tua squadra non cambia']],
  ['V.0.131.0', ['Olanda completa con i club veri: 2.162 squadre in dieci livelli, dall’Eredivisie alla Vijfde Klasse', 'Settimane più veloci: i campionati minori esteri tornano «solo risultati», tranne nei paesi che hai scelto di giocare per intero', 'Quasi tutti i dilettanti olandesi hanno i loro colori sociali veri', 'I livelli inventati olandesi non ci sono più. Vale anche per la partita già iniziata: la tua squadra non cambia']],
  ['V.0.130.0', ['Portogallo con i club veri fino all’ottavo livello: 958 squadre, dal Minho all’Algarve, con Madeira e Azzorre', 'Ogni distretto portoghese ha i propri campionati: chi scende dal Campeonato de Portugal torna a giocare a casa sua', 'I livelli inventati portoghesi non ci sono più. Vale anche per la partita già iniziata: la tua squadra non cambia']],
  ['V.0.129.0', ['Francia con i club veri fino al settimo livello: 77 gironi regionali nuovi, dalla Bretagna alla Corsica, stagione 2026/27', 'Ognuna delle 13 leghe regionali francesi ha le proprie promozioni e retrocessioni: chi scende dal National 2 torna a giocare a casa sua', 'In tutti i paesi esteri, se la prima squadra retrocede nella categoria della seconda, la seconda scende di un gradino', 'I livelli inventati francesi non ci sono più. Vale anche per la partita già iniziata: la tua squadra non cambia']],
  ['V.0.128.0', ['Spagna con i club veri fino al sesto livello: 32 gironi regionali nuovi, dalla Preferente Galicia a Tenerife', 'Ogni comunità autonoma ha le proprie promozioni e retrocessioni: chi scende dalla Segunda Federación torna a giocare a casa sua', 'Le seconde squadre spagnole portano il nome del club giusto e non salgono nella categoria della prima squadra, nemmeno dai playoff', 'I livelli inventati sotto il sesto non ci sono più. Vale anche per la partita già iniziata: la tua squadra non cambia']],
  ['V.0.127.0', ['Germania con i club veri fino al sesto livello: tutte le 14 Oberligen e i 35 gironi sotto, dalla Landesliga Schleswig alla Baviera, stagione 2026/27', 'In Germania ogni zona ha le proprie promozioni e retrocessioni, e chi cambia categoria torna di solito nel girone del suo Land', 'Le seconde squadre tedesche («II») non salgono nella categoria della prima squadra', 'I livelli inventati sotto il sesto non ci sono più. Vale anche per la partita già iniziata: la tua squadra non cambia']],
  ['V.0.126.0', ['Scozia con i club veri fino in fondo: 202 squadre nuove della stagione 2026/27, dalle Orcadi al confine inglese', 'In Scozia Nord, Est e Ovest hanno ognuna le proprie promozioni e retrocessioni', 'In Inghilterra e in Scozia le squadre riserve non possono salire nella categoria della prima squadra', 'Vale anche per la partita già iniziata: la tua squadra non cambia']],
  ['V.0.125.0', ['Inghilterra con i club veri fino alle leghe di contea: 1.442 squadre della stagione 2026/27 in 82 gironi, dalla Northern League alla Cornovaglia', 'In Inghilterra chi sale o scende finisce nel girone più vicino a casa, con le promozioni e le retrocessioni vere', 'Vale anche per la partita già iniziata: i club inventati diventano quelli veri, la tua squadra non cambia']],
  ['V.0.124.0', ['Vita: scegli chi vuoi fra parenti e amici (anche «Tutta la famiglia») e fate qualcosa insieme, dalla cena alla vacanza. Chi si trova bene si avvicina, chi non si sopporta discute', "Le amicizie crescono e cambiano: conoscente, amico, amico vero, amico di una vita. Si litiga, si fa pace, ci si perde e ci si ritrova", "Gli amori cominciano dai primi appuntamenti, a volte da un'amicizia, e hanno la loro storia con tappe, alti e bassi e ritorni", 'La pagina Vita ha due parti: «Le persone» e «Tu e il tempo libero». Tocca il nome di un amico per la vostra storia']],
  ['V.0.123.0', ["La pagina resta dov'è: dopo un'azione non torni più in cima, da cellulare e da PC, in ogni modalità", 'Le schede di club, giocatori e allenatori hanno sempre la X in alto e «Chiudi» in basso; si chiudono anche con Esc o toccando fuori', 'Da cellulare: Famiglia e amici, Carriera e Allenamento rifatti; la settimana di allenamento si vede tutta senza scorrere di lato', 'Le pagine lunghe hanno in alto un indice per saltare alla sezione che cerchi; Calendario, rose e mercato occupano molto meno spazio']],
  ['V.0.122.0', ["La Sardegna è completa dall'Eccellenza alla Terza Categoria, coi gironi veri del 2026/27", '144 squadre nuove, da Santa Teresa Gallura a Carloforte: arrivano i 12 gironi di Terza, che mancavano del tutto', 'Molte squadre che stavano a Cagliari, Sassari, Nuoro o Olbia tornano nel loro paese: l\'Atletico Uri a Uri, l\'Ilvamaddalena a La Maddalena, il Supramonte a Orgosolo', 'Nelle partite già iniziate i paesi si correggono subito, i club nuovi entrano nelle categorie basse a fine stagione']],
  ['V.0.121.0', ["La Sicilia è completa dall'Eccellenza alla Terza Categoria, coi gironi veri del 2026/27", 'Ben 233 squadre nuove, da Lampedusa a Malfa: arrivano i 7 gironi di Seconda e i 13 di Terza, che mancavano del tutto', "L'Eccellenza siciliana ha le 32 squadre vere di quest'anno: escono 13 squadre che non ci giocano più", 'Molte squadre che stavano a Palermo o a Messina tornano nel loro paese: il Kamarat a Cammarata, il San Giorgio Piana a Piana degli Albanesi', 'Nelle partite già iniziate i paesi si correggono subito, i club nuovi entrano nelle categorie basse a fine stagione']],
  ['V.0.120.0', ["La Calabria è completa dall'Eccellenza alla Terza Categoria, coi gironi veri del 2026/27", 'Ben 150 squadre nuove, dal Pollino allo Stretto: arrivano i 5 gironi di Seconda e i 7 di Terza, che mancavano del tutto', "In Eccellenza arriva la Palmese di Palmi e sale il San Nicola Chiaravalle; la Deliese torna a Delianuova e l'Isola Capo Rizzuto al suo paese", 'La Basilicata è controllata: tutte le squadre di quest\'anno ci sono già', 'Nelle partite già iniziate i paesi si correggono subito, i club nuovi entrano nelle categorie basse a fine stagione']],
  ['V.0.119.0', ["La Puglia è completa dall'Eccellenza alla Terza Categoria, coi gironi veri del 2026/27", 'Più di 100 squadre nuove, dal Gargano al Capo di Leuca: arrivano i 3 gironi di Seconda e i 6 di Terza, che mancavano del tutto', "Le squadre che stavano a Bari per errore tornano nel loro paese: l'Ugento a Ugento, il Taurisano a Taurisano, l'Arboris Belli ad Alberobello", 'Nelle partite già iniziate i paesi si correggono subito, i club nuovi entrano nelle categorie basse a fine stagione']],
  ['V.0.118.0', ["La Campania è completa dall'Eccellenza alla Terza Categoria, coi gironi veri del 2026/27", 'Più di 200 squadre nuove, da Aversa al Cilento: 38 gironi, con 10 di Seconda e 14 di Terza', 'Più di 100 squadre campane tornano nel loro paese vero: il Quadrivio a Campagna, la Caprioli a Pisciotta, la Cortocircuito a Boscoreale', 'Nelle partite già iniziate i paesi si correggono subito, i club nuovi entrano nelle categorie basse a fine stagione']],
  ['V.0.117.0', ["L'Abruzzo è completo fino alla Terza Categoria e il Molise fino alla Seconda, coi gironi veri del 2026/27", 'Ben 220 squadre nuove, da Pescasseroli alla costa: i 4 gironi di Seconda e i 7 di Terza abruzzesi, i 3 di Seconda molisani', 'Molte squadre che stavano a Campobasso tornano nel loro paese vero', 'Nelle partite nuove, se una categoria è piena, una squadra vera parte al massimo un gradino più in basso', 'Nelle partite già iniziate i paesi si correggono subito, i club nuovi entrano nelle categorie basse a fine stagione']],
  ['V.0.116.0', ['Il Lazio è completo fino alla Terza Categoria, coi gironi veri del 2026/27', 'Arrivano i 10 gironi di Seconda e i 7 di Terza, da Roma a Viterbo, Rieti, Latina e Frosinone: più di 300 squadre nuove', 'In Serie D 26 squadre tornano nella loro città vera: la Reggina a Reggio Calabria, la Turris a Torre del Greco, il Budoni in Sardegna', 'Nelle partite già iniziate i paesi si correggono subito, i club nuovi entrano nelle categorie basse a fine stagione']],
  ['V.0.115.0', ['Le Marche sono complete fino alla Terza Categoria, coi gironi veri del 2026/27', 'Arrivano gli 8 gironi di Seconda e i 7 di Terza, da Pesaro ad Ascoli: quasi 200 squadre nuove', 'Umbria ricontrollata: è completa, perché lì la Terza Categoria non si gioca', 'Nelle partite già iniziate nomi e paesi si correggono subito, i club nuovi entrano nelle categorie basse a fine stagione']],
  ['V.0.114.0', ['La Toscana è completa fino alla Terza Categoria, coi gironi veri del 2026/27', 'Arrivano i 14 gironi di Terza, da Massa-Carrara a Grosseto: più di 200 squadre nuove', 'Ogni squadra toscana ora sta nel suo paese vero, anche in Eccellenza e nelle isole', 'Nelle partite già iniziate i paesi si correggono subito, i club nuovi entrano nelle categorie basse a fine stagione']],
  ['V.0.113.0', ['L\'Emilia-Romagna è completa fino alla Terza Categoria, coi gironi veri del 2026/27', 'Più di 600 squadre dall\'Eccellenza in giù: arrivano i gironi di Terza di tutte le province, da Piacenza a Rimini', 'Prima e Seconda rimesse a posto: ogni squadra ora sta nel suo paese vero, via quelle scomparse', 'Nelle partite già iniziate nomi e paesi si correggono subito, i club nuovi entrano nelle categorie basse a fine stagione']],
  ['V.0.112.0', ['La Liguria è completa fino alla Terza Categoria, coi gironi veri del 2026/27', 'Arrivano il secondo girone di Promozione, i 6 gironi di Seconda e i 3 di Terza, che si gioca solo a Genova e a Chiavari', 'La Prima ligure ha le sue 63 squadre vere: via i nomi vecchi o scomparsi, dentro quelle che mancavano', 'Nelle partite già iniziate nomi e paesi si correggono subito, i club nuovi entrano nelle categorie basse a fine stagione']],
  ['V.0.111.0', ["Piemonte e Valle d'Aosta sono completi fino alla Terza Categoria, coi gironi veri del 2026/27: 340 squadre controllate, quasi tutte nuove", 'Arrivano gli 8 gironi di Seconda e quelli di Terza di ogni delegazione, da Verbania a Cuneo', "Più di quaranta squadre tornano a giocare a casa loro: l'Albese ad Alba, l'Acqui ad Acqui Terme, la Novese a Novi Ligure, invece che a Torino", 'Nelle partite già iniziate i paesi si correggono subito, i club nuovi entrano nelle categorie basse a fine stagione']],
  ['V.0.110.0', ['Il Veneto è completo fino alla Terza Categoria: 125 squadre vere dei 13 gironi del 2026/27', 'La Promozione veneta ha tutte le sue 64 squadre: ne mancavano 49', 'Tante squadre venete di Eccellenza e Promozione tornano a giocare nel loro paese, invece che a Verona', 'Nelle partite già iniziate nomi e paesi si correggono subito, i club nuovi entrano nelle categorie basse a fine stagione', 'Corretto: ogni tanto una squadra inventata prendeva il nome di una vera, che così spariva dalla sua categoria']],
  ['V.0.109.0', ['La Lombardia è completa fino alla Terza Categoria: 328 squadre vere nei 23 gironi del 2026/27, al posto di un elenco di dieci anni fa', 'In Prima e Promozione lombarde entrano 93 club che mancavano o stavano in un\'altra categoria', 'Nelle partite già iniziate i club nuovi entrano nelle categorie basse a fine stagione, e quelli che hanno cambiato nome si aggiornano da soli']],
  ['V.0.108.0', ['La Seconda Categoria passa da 96 a 160 gironi e la Terza da 64 a 144: oltre 2.300 squadre in più, per fare posto ai club veri di tutte le regioni', 'Nelle partite già iniziate i nuovi gironi arrivano a fine stagione, con i club veri aggiunti nelle ultime versioni', 'In Seconda le vincitrici dei playoff si giocano la promozione in uno spareggio']],
  ['V.0.107.0', ['La Seconda Categoria della Lombardia è completa: 361 squadre vere della stagione 2026/27, da Bormio all\'Oltrepò (valgono per le partite iniziate da qui in poi)', 'Più di cento club lombardi che nel gioco stavano in Terza, e una ventina retrocessi dalla Prima, sono nella categoria giusta', '10 club lombardi tornano nel loro paese, anche nelle partite già iniziate']],
  ['V.0.106.0', ['La Seconda Categoria del Veneto è completa: 194 squadre vere in più della stagione 2026/27, dal Lido di Venezia all\'Asiago 7 Comuni (entrano nelle partite iniziate da qui in poi)', '33 club veronesi e vicentini tornano nel loro paese, anche nelle partite già iniziate: il Locara a San Bonifacio, il Calmasino a Bardolino']],
  ['V.0.105.0', ['La Basilicata è completa: 69 squadre vere della stagione 2026/27 in Prima e Seconda Categoria, dal Latronico al Peppino Campagna Bernalda (entrano nelle partite iniziate da qui in poi)', 'Cinque club tornano nel loro paese, anche nelle partite già iniziate: il Virtus Francavilla è a Francavilla Fontana, in Puglia, e il Lykos a Tolve']],
  ['V.0.104.0', ['L\'Umbria è completa: 106 squadre vere della stagione 2026/27 in Prima e Seconda Categoria, dal Castiglione del Lago alla Virtus Baschi (entrano nelle partite iniziate da qui in poi)', '27 club tornano nel loro paese, anche nelle partite già iniziate: l\'Angelana è ad Assisi e non ad Ancona, la Nuova Alba a Perugia e non ad Alba']],
  ['V.0.103.0', ['Il Trentino-Alto Adige c\'è tutto, dalla Promozione in giù: 188 squadre vere, più il Bruneck in Eccellenza, della stagione 2026/27, dall\'Arco al Brixen, fino alla Terza Categoria altoatesina (entrano nelle partite iniziate da qui in poi)', 'Il Berton Bolzano Vicentino torna in provincia di Vicenza, anche nelle partite già iniziate', 'Corretto un errore: la domanda «La testa è altrove?» lasciata senza risposta dava errore; ora c\'è anche «Non rispondo»']],
  ['V.0.102.0', ['Il Friuli Venezia Giulia è completo fino alla Terza Categoria: 134 squadre vere della stagione 2026/27, dal Vigonovo allo Zarja (entrano nelle partite iniziate da qui in poi)', 'Quattordici club friulani e giuliani di Eccellenza e Promozione ora stanno nel loro paese vero, anche nelle partite già iniziate: il San Luigi a Trieste, il Tamai a Brugnera, l\'Ancona Lumignacco a Pavia di Udine e non più ad Ancona']],
  ['V.0.101.0', ['La Prima Categoria del Veneto è completa: tutte le 128 squadre vere della stagione 2026/27, dal Garda a Bibione e a Feltre (i 96 club nuovi entrano nelle partite iniziate da qui in poi)', 'Dodici club veronesi, vicentini e dintorni ora stanno nel loro paese vero, anche nelle partite già iniziate: la Sambonifacese a San Bonifacio, il Lugagnano a Sona, la Virtus Borgo Venezia a Verona']],
  ['V.0.100.0', ['I conti di tutte le società: ogni club ha una cassa e una proprietà (ricca, solida, normale o fragile), li vedi nella scheda del club', 'Chi ha soldi si rinforza sul mercato, chi è in crisi no; in Serie A-D gli stipendi non pagati costano punti in classifica', 'In Serie C e D chi non trova i soldi per iscriversi riparte dalla categoria sotto e al suo posto viene ripescata un\'altra squadra; in estate alcune società in difficoltà cambiano proprietà']],
  ['V.0.99.0', ['Posta filtrabile: Tutte, Da leggere, Da decidere, Partite, Mercato e contratti, Stampa e società, Vita; la ricerca nel testo e «Tutte lette»', 'Da presidente, merchandising e servizi dello stadio (in Stadio e tifosi): negozio dalla bancarella al negozio online, ristorazione fino all\'hospitality, parcheggio, museo e tour in A e B, prezzo della maglia', 'A luglio la presentazione della maglia nuova (tradizione, disegno coraggioso o retrò); con tre vittorie di fila le maglie vanno a ruba']],
  ['V.0.98.0', ['La Hall of Fame (nel menu, sotto Campionati): le leggende che si ritirano, le bandiere di un solo club, l\'albo d\'oro di Pallone d\'Oro e Golden Boy, i ragazzi prodigio del momento', 'Vai avanti fino a… (il pulsante ⏩ accanto ad Avanza): alla prossima partita, alla prossima decisione, a fine mese, all\'apertura del mercato, a fine stagione o a una data. Si ferma da solo quando c\'è da decidere, e puoi fermarlo quando vuoi']],
  ['V.0.97.0', ['Ogni paese straniero arriva fino alla sua ultima categoria: Step 7 inglese, Kreisliga C, Départemental 4, Vijfde Klasse, Klasa C, Division 7, IV. třída, 3. ŽNL, 7. divisjon, campionati prefettizi giapponesi e tutti gli altri', 'Circa 5.500 club nelle categorie inferiori estere, divisi per zona, con promozioni e retrocessioni dalla cima al fondo (negli Stati Uniti, come nella realtà, nessuna)', 'Le categorie inferiori restano leggere: solo risultati, la rosa nasce se ci arrivi tu o se scegli il paese «tutto giocato»']],
  ['V.0.96.0', ['Le categorie inferiori all\'estero: un livello in più in tutti i 27 paesi (in Svezia due), circa 1.500 club nuovi su città vere — Step 5 inglese, Regional Preferente, Régional 1, il resto degli Oberliga, III liga polacca, Ettan e Division 2, JFL e tutti gli altri', 'Promozioni e retrocessioni anche con i livelli nuovi; nelle partite già iniziate i club nascono subito e giocano dalla stagione dopo', 'Sistemato «Vai al risultato» dalla Posta, che si era rotto con i volti della versione 0.94']],
  ['V.0.95.0', ['I club dilettanti nel loro paese vero: oltre 400 squadre che stavano «nel capoluogo» adesso hanno il loro comune (distanze, gironi e Comune più giusti)', 'Nelle partite nuove 455 club reali in più: la Prima Categoria di Lombardia, Liguria, Sardegna, Sicilia e Molise, la Seconda della Sardegna']],
  ['V.0.94.0', ['Il volto: ogni giocatore, allenatore e persona della tua vita ha la sua sagoma, sempre la stessa, che invecchia con gli anni', 'Il font Inter incorporato e i numeri in colonna', 'Etichette e pulsanti tutti uguali; quelli che costano hanno il prezzo scritto dentro']],
  ['V.0.93.0', ['La stampa legge le tue scelte: addii lampo, bandiere, promesse non mantenute, la bella vita, la testa altrove, il silenzio', 'Procuratori e società leggono il tuo curriculum: contratti più corti per chi cambia spesso, qualcosa in più per le bandiere', 'Lo spogliatoio ti conosce di fama quando arrivi, e si accorge delle promesse']],
  ['V.0.92.0', ['Il Comune nei dilettanti: il sindaco, la convenzione del campo, il bando per lo sport, i lavori che vi mandano a giocare altrove', 'Le elezioni comunali e l\'assemblea dei soci che approva (o boccia) il bilancio', 'Da DS, allenatore o calciatore di una squadra dilettante vivi le conseguenze delle scelte della società']],
  ['V.0.91.0', ['Allenatori e dirigenti: un club più importante ti cerca anche sotto contratto (indennizzo, dimissioni o preaccordo per la prossima stagione), oppure usi l\'offerta per un aumento', 'Da presidente o DS: un club ti chiede il tuo allenatore', 'Da calciatore: quando la tua società accetta un\'offerta per te puoi chiedere il prestito invece della cessione']],
  ['V.0.90.0', ['La pagina Patrimonio: patrimonio netto, andamento, investimenti (dal conto deposito alle criptovalute) e beni (dall\'utilitaria alla villa al mare)', 'Il fisco: controlli, redditometro e processo per chi nasconde i soldi', 'Da presidente conti separati: finanziamento soci, compenso, e la classifica dei più ricchi del calcio italiano']],
  ['V.0.89.0', ['Le trattative a fasi: sondaggio, la società che ci pensa, il contratto, un altro club che si inserisce all\'ultimo, le visite mediche', 'Le clausole come in FM: bonus a presenze, gol e obiettivi, plusvalore, prelazione, contributo all\'ingaggio, minutaggio garantito, opzioni, aumenti, rescissoria per l\'estero, bonus fedeltà', 'Da calciatore chiedi le tue clausole trattando; i rapporti fra club pesano: tra rivali storici non si tratta']],
  ['V.0.88.0', ['La partita viva: l\'avversario cambia modulo e mentalità durante la gara (lo leggi nella cronaca)', 'Il carattere in campo: i nervosi rischiano il cartellino, i freddi decidono i finali, il leader suona la carica', 'Il meteo conta: pioggia e neve cambiano la partita e si vedono sul campo 2D']],
  ['V.0.87.0', ['Il rivale personale: un coetaneo dello stesso ruolo, le sfide della stampa sulle cinque partite e i duelli diretti', 'I profili di crescita: precoce, normale, tardivo o longevo (lo staff te lo fa capire verso i 18 anni)', 'Le promesse di inizio stagione per allenatore e dirigente: ambiziose, realistiche o prudenti, con i conti a fine anno']],
  ['V.0.86.0', ['Il calcio a 5 e il beach soccer come carriera vera: la squadra in Panoramica, la stagione in corso e i numeri nella Carriera, anche se ti ritiri a metà', 'I numeri del calcio a 11 fino al passaggio restano con la vecchia squadra']],
  ['V.0.85.0', ['Le nazionali di calcio a 5 e di beach soccer: convocazioni, qualificazioni, Europeo e Mondiale, in 2D con la maglia azzurra', 'Da allenatore la panchina della nazionale di calcio a 5 o di beach soccer', 'Sistemato: se al procuratore chiedi un paese (es. la Spagna), cerca solo lì']],
  ['V.0.84.0', ['Sistemato: il portiere entra solo in porta, la fascia va a chi gioca, l\'opportunità promessa dal mister arriva davvero', 'Le amichevoli del giovedì per chi gioca poco, e si può chiedere il prestito per giocare (anche dalla Primavera)', 'Controllo degli eventi per età e ruolo: niente pagelle dell\'opinionista ai bambini, offerte dei dilettanti vicino a casa, meno osservatori in tribuna']],
  ['V.0.83.0', ['A fine partita la cronaca delle azioni, con quelle del tuo giocatore per cognome (gol, tiri, parate, chiusure)', 'Le prime cotte dai 13 ai 16 anni: un messaggio, un gelato, il cinema che coincide con l\'allenamento', 'Da ragazzo si studia per la scuola e a 19 anni arriva il diploma', 'Sistemati gli eventi sbagliati da bambino: il passato dei club, il vecchio istruttore, il portiere che dribbla, i regali e le pensioni ripetuti']],
  ['V.0.82.0', ['Calcio a 5 e beach soccer anche da allenatore (sistema, pressing, portiere di movimento) e da dirigente (budget, rinforzi, cessioni)', 'Fiducia della società, scudetti, promozioni, rinnovo o addio, e la riga nella Carriera', 'Le partite di calcio a 5 e beach soccer in 2D sul campo piccolo: parquet e sabbia, anche da calciatore', 'Scuola calcio: la sezione femminile ha le sue categorie (Under 10, 12, 15); il socio propone solo quello che manca e si presenta per quello che è davvero']],
  ['V.0.81.0', ['Gli angoli si battono con uno schema: primo palo, secondo palo, dischetto a rimorchio, corto e cross', 'Nella partita 2D lo schema si vede prima della battuta: traiettoria, corse e nome, e chi va a colpire si muove davvero', 'Nella pagina Tattica il disegno dello schema scelto']],
  ['V.0.80.0', ['Sistemato: da bambino non ti arrivano più gli eventi da dirigente (il tesseramento sbagliato, la curva, la trasferta da gestire)', 'Le persone della società anche da calciatore: storie da bambino, scelte da ragazzo e da compagno di squadra', 'I momenti della squadra anche nelle giovanili (il gelato dopo le sconfitte, la chat di squadra, il premio dell\'istruttore) e con gli amici']],
  ['V.0.79.0', ['Da calciatore le consegne del mister: ruolo, compito senza palla e una richiesta personale. Puoi dire di sì, chiedere un ruolo più adatto o fare a modo tuo', 'Gli avversari hanno le loro istruzioni: le vedi nel prepartita e, da allenatore, nella pagina Tattica con le contromosse che funzionano', 'La partitella del giovedì: titolari contro riserve in 2D dalla pagina Allenamento']],
  ['V.0.78.0', ['Le nazionali giovanili dall\'Under 21 all\'Under 15: le federazioni offrono le panchine (UEFA A per le più grandi, UEFA B per le più piccole)', 'I tornei veri di ogni categoria: qualificazioni, turno élite ed Europeo per Under 19 e 17, Mondiali Under 20 e Under 17, Montaigu per l\'Under 16', 'Istruzioni del CT, prepartita e partite in 2D anche per le giovanili, con le scelte dalla panchina']],
  ['V.0.77.0', ['Da CT le partite della nazionale si guardano in 2D, con i convocati veri e le maglie della nazionale', 'Nelle partite dei gironi decidi dalla panchina: mentalità, pressing, ritmo, discorso e cambi; il risultato entra nel girone', 'Il prepartita della sosta in Posta: avversari, come giocano, chi temere', 'Le istruzioni del CT come nel club, con la coerenza con i convocati e un\'intesa che cresce a ogni raduno', 'Sistemato: la durata del contratto si tratta davvero (prima restava quella del club anche con «richiesta accettata»)']],
  ['V.0.76.0', ['La tv regionale (dalla Serie C ai dilettanti) accanto a quella nazionale, con conduttori, inviati a bordocampo, opinionisti in studio e le loro trasmissioni', 'Inviti in studio, l\'opinionista che ti attacca in diretta, la telecronaca del tuo gol che diventa virale', 'Sui social la pagina dei tifosi, lo youtuber e il podcast della tua squadra, i profili dei giornalisti, le tendenze della settimana e il fantacalcio', 'Collaborazioni con i creator, il post che diventa un caso, gli insulti in privato']],
  ['V.0.75.0', ['Le attività vive: ogni tipo ha le sue decisioni e i suoi imprevisti, con un seguito (la sede dei tifosi al bar e la rissa dopo il derby, il critico e la stella, le maglie del club in negozio…)', 'Le attività seguono il club della città e la tua fama, se ci giochi o alleni', 'Il fisco: la dichiarazione una volta l\'anno, e chi «ottimizza» rischia il controllo', 'Meno cambi nelle redazioni: si resta nel ruolo per anni, e in Rassegna stampa arrivano solo i cambi che ti riguardano']],
  ['V.0.74.0', ['Proprietario e presidente: nei club grandi spesso sono due figure diverse (un fondo, una famiglia di industriali, un gruppo), nei dilettanti il presidente è il padrone', 'La proprietà ha un carattere (ambiziosa, prudente, passionale) e da allenatore puoi parlarci', 'Le proprietà cambiano: se tocca al tuo club cambia tutto, in ogni modalità', 'Da presidente puoi essere il padrone o il presidente scelto da una proprietà: stipendio, ricapitalizzazioni, conferma o revoca a fine stagione']],
  ['V.0.73.0', ['Da primo allenatore dai un compito al tuo vice e ai collaboratori (difesa, attacco, piazzati, avversario, singoli, giovani): la loro bravura si vede in campo', 'Da vice, il mister che stimi ti porta con sé quando trova una nuova squadra, dopo un esonero o se va in un club più grande', 'La società cambia con la categoria: in Serie A ogni ruolo ha la sua persona (DG, SLO, marketing, area medica…), in Serie D il DS fa anche il DG, nei dilettanti volontari che fanno più cose', 'Le persone della società hanno le loro storie: il segretario, il magazziniere storico, lo SLO, la trasferta che va storta']],
  ['V.0.72.0', ['Lo staff lavora davvero: da vice o collaboratore il mister ti dà un mandato (pochi compiti precisi in Serie A, tanti nei dilettanti) e ti dice come gioca', 'Ogni settimana scegli come lavorare su ogni compito: fase difensiva e offensiva, calci piazzati, avversario, singoli, giovani, riscaldamento, portieri, infortunati, logistica', 'Il tuo lavoro pesa in partita e in settimana (gol, palle inattive, infortuni, morale, crescita dei giovani)', 'Il punto del mister ogni mese, più o meno compiti secondo la fiducia, e il confronto se vai contro le sue idee', 'All\'intervallo proponi una mossa; a fine stagione il curriculum con i numeri']],
  ['V.0.71.0', ['La scuola calcio vera: iscritti per annata (Piccoli Amici, Primi Calci, Pulcini, Esordienti, Giovanissimi), sezione femminile e camp estivo, iscrizioni a settembre e quota decisa da te', 'Istruttori con o senza patentino, corsi, il responsabile tecnico (anche tu, se hai la licenza)', 'Il campo: convenzione con il Comune da rinnovare, affitto da una società o un campo tuo', 'Il riconoscimento federale fino all\'Élite, con quello che manca per salire', 'L\'affiliazione a un club professionistico, i talenti contesi, il premio di formazione e gli ex allievi che esordiscono tra i grandi', 'I tuoi figli iscritti e i genitori che protestano per il minutaggio']],
  ['V.0.70.0', ['Le attività rifatte: scegli dove aprirle, quanto grandi, con chi (un socio vero: coniuge, fratelli, amici, vecchi compagni o un imprenditore, con quota e carattere) e chi le manda avanti (tu, il coniuge, il socio o un gestore)', 'Il coniuge con il lavoro giusto le gestisce meglio, e può proporsi lui o lei', 'Conti veri: incassi, spese, stipendio del gestore, la tua parte; il valore nasce dagli utili', 'Il socio esiste davvero: propone progetti del tipo di attività, può voler uscire, ha la prelazione; gli affari pesano sull\'amicizia', 'Imprevisti propri di ogni attività, gestori disonesti, e chi la manda avanti quando traslochi']],
  ['V.0.69.0', ['Tattica come in FM27: istruzioni di squadra in possesso, in transizione e senza palla (ampiezza, ritmo, passaggi, linea difensiva, pressing, fuorigioco, marcatura, contrasti…)', 'Il portiere (rinvio, rimesse, portiere libero) e i calci piazzati come schemi (primo palo, secondo palo, dischetto, corto; marcatura sugli angoli contro)', 'Ruoli e compiti di ogni titolare con la palla e senza, con quanto è adatto', 'Coerenza con la rosa, combinazioni che si contraddicono, intesa sulle istruzioni ed effetto previsto in percentuale', 'In partita pesano davvero: gol fatti e subiti, angoli, gol da palla inattiva con lo schema in cronaca, falli, stanchezza, e l\'avversario che apre la partita quando perde']],
  ['V.0.68.0', ['La ragnatela: ogni scelta viene pesata fra famiglia, amici, lavoro e soldi, in tutte le modalità; anche non rispondere si nota', 'Troppo lavoro e il coniuge te lo dice, troppa vita fuori e lo dice il mister o il presidente; se trovi l\'equilibrio sei più sereno', 'Le promesse si controllano: mantenute o rotte, se ne accorgono', 'Le squadre si ricordano come te ne sei andato (bandiera o mordi e fuggi) e ti accolgono di conseguenza', 'Anni dopo il passato torna: figli, vecchi club, la stampa', 'In Carriera la scheda «Cosa resta delle tue scelte»']],
  ['V.0.67.0', ['Un\'agenda sola per lavoro e vita: ogni evento sa se domenica giochi, se sei in ritiro con la nazionale o se sei libero (anche da CT, da dirigente o senza squadra)', 'Le visite ai genitori, ai suoceri e le cene con gli amici propongono il primo weekend davvero libero («alla sosta di ottobre», «il weekend del 17 ottobre», «questo weekend»)', 'In ritiro con la nazionale niente inviti; nei weekend senza partita niente «vengo alla partita»', 'Le feste: Natale, Capodanno, Pasqua e Pasquetta, Ferragosto, che si incastrano con le partite', 'Vacanze, gite e viaggi solo quando sei libero davvero; le attività «tutti insieme» restano per coniuge e figli']],
  ['V.0.66.0', ['Under 21 allenabile: le federazioni offrono la panchina dell\'Under 21 (serve la UEFA A). Bacino con la regola d\'età vera, convocati e titolari, modulo e mentalità, girone di qualificazione nelle soste e l\'Europeo Under 21 d\'estate (quarti, semifinali, finale), tabellini, fiducia e rinnovi', 'Premi dei tornei: capocannoniere e miglior giocatore di Mondiale, Europeo, Coppa America, Coppa d\'Africa e Nations League (anche per te, da calciatore)', 'Nella pagina Nazionali i più presenti e i migliori marcatori di ogni nazionale e l\'albo dei premi']],
  ['V.0.65.0', ['La nazionale come un club: tabellino di ogni partita (titolari, cambi, marcatori con il minuto, pagelle, migliore in campo)', 'Umore dei giocatori della nazionale: chi gioca è contento, gli esclusi eccellenti si fanno sentire e chi è molto scontento può rinunciare; una telefonata a testa per sosta', 'Conferenze stampa del CT (convocazioni e dopo le sconfitte pesanti), staff della nazionale (vice, preparatori, match analyst) che pesa sulla forza', 'Osservatori in missione per gli oriundi da convincere; le soste della nazionale nell\'agenda della settimana']],
  ['V.0.64.0', ['I ruoli dello staff come in FM27, giocabili. Da allenatore: preparatore atletico, preparatore dei portieri, match analyst, allenatore dei calci piazzati. Da dirigente: capo degli osservatori, responsabile dei prestiti, team manager, analista del mercato', 'Ogni ruolo ha il suo focus settimanale con effetti veri (forma, infortuni, preparazione della partita, intesa, segnalazioni al DS, report dei prestiti), le sue situazioni in Posta e il giudizio sul tuo lavoro a fine stagione', 'Nei professionisti preparatori e match analyst devono avere il corso FIGC: si fa dalla pagina Lavoro (Corsi da specialista)']],
  ['V.0.63.0', ['Calcio a 5: la sua piramide (Serie A, A2 a due gironi, B a quattro) da settembre a maggio. Da calciatore ci si passa con un\'offerta, più probabile dopo i 30 anni, se giochi poco o se resti senza squadra; giochi, segni, prendi l\'ingaggio, la stagione finisce in Carriera (colonna Calcio a 5) e lo scudetto tra i trofei', 'Beach soccer d\'estate (luglio e agosto, Serie A e B): chi gioca a 5 può passarci la stagione calda', 'Si torna nel calcio a 11 accettando un\'offerta: nel calcio a 11 risulti svincolato, quindi le società possono chiamarti']],
  ['V.0.62.1', ["Quando l'app si aggiorna non cancella più le copie offline delle altre app GPverse (stanno tutte su galimbertip.github.io e condividono le cache)"]],
  ['V.0.62.0', ['Simpatie e antipatie (Carriera): la squadra del cuore e le sue rivali, le società dove sei stato bene o male, quelle dove lavora chi ti vuole bene o chi no, e quelle che segni tu', 'Pesano davvero: le offerte lo dicono, firmare per chi ami dà morale e serenità (per chi non sopporti li toglie), le partite contro di loro ti caricano o ti pesano, da ex applausi o fischi']],
  ['V.0.61.1', ['Da commissario tecnico si lavora davvero: convocati anche tra chi gioca in patria (prima per le nazionali minori la lista era vuota), modulo, mentalità e undici titolari, il calendario con i risultati e i marcatori, la lista dei convocati in Posta a ogni sosta', 'Panchina di una nazionale: in Europa serve la UEFA PRO, altrove almeno la UEFA A (chi l\'ha già accettata senza licenza ottiene una deroga)']],
  ['V.0.61.0', ['Senza panchina o senza incarico (pagina Lavoro): stage di tre settimane da un allenatore o un DS importante, partite e allenamenti da vedere vicino a casa (chi ti vede spesso in tribuna si ricorda di te), ospitate in tv e il contratto da opinionista fisso', 'Tutti gli imprevisti della vita tengono conto del lavoro: senza squadra niente partite, allenamenti, compagni o società nei messaggi; l\'amico non viene più «alla partita»', 'Attività di famiglia, tutti insieme: la domenica fuori, la cena con i telefoni spenti, giochi e film, il parco divertimenti, il pranzo dai nonni, una settimana di vacanza', 'Non tutti i figli giocano a calcio: ognuno ha la sua passione (pallavolo, danza, nuoto, basket…) e può chiederti di iscriversi; la torta del compleanno segue i suoi gusti']],
  ['V.0.60.1', ['Lavoro (allenatore e dirigente): filtro per zona (vicino a casa, senza trasferirsi entro 150 km, la tua regione, ogni regione, Nord/Centro/Sud, estero) e «solo dove ho i requisiti»; ogni posto ha città, regione, distanza da casa e se serve trasferirsi. Anche nelle offerte e nel mandato al procuratore', 'Il procuratore ti segue quando smetti di giocare e passi in panchina o alla scrivania', 'I figli: cose da fare insieme a ogni età (parco, compiti, la Play, lo stadio, una chiacchierata, una cena) e il rapporto con ognuno', '«Gioca a pallone» solo se è davvero iscritto, con il genere giusto; niente più fratelli quarantenni «studenti»', 'Senza lavoro, la febbre dei figli e gli altri imprevisti non parlano di allenamenti o partite']],
  ['V.0.60.0', ['Quando annunci il ritiro, la società, i compagni e la curva provano a farti cambiare idea: smetti lo stesso, firmi un\'ultima stagione o finisci quella in corso e saluti all\'ultima giornata', 'Quando accetti di andare via, la tua società può provare a trattenerti con l\'adeguamento del contratto (anche da allenatore, se il presidente si fida di te)', 'Tre sconfitte di fila: riunione tra giocatori, chi a casa ti tira su; da allenatore lo staff ti chiede come gestirla (discorso, senatori, ritiro, giorno libero). Quattro vittorie: gli elogi del mister, o come gestire l\'euforia']],
  ['V.0.59.0', ['Mandato al procuratore con un target: che squadra cerchi (salvezza, metà classifica, alta classifica, vincere, progetto giovani, primo livello) e che ruolo vuoi avere (elemento chiave, titolare, chioccia, riserva, giovane promessa); da allenatore anche vice, femminile o settore giovanile, da dirigente il ruolo che vuoi', 'Nelle crisi il presidente sente il capitano e i senatori prima di esonerare il mister: se sei tu, la tua risposta pesa (e prima o poi si viene a sapere)', 'Da allenatore, se lo spogliatoio è con te la società ti concede un\'ultima chiamata']],
  ['V.0.58.0', ['Quando rifiuti un\'offerta scegli il perché (la famiglia, la categoria, l\'estero, i soldi, la rivale…): la società può rilanciare, certe offerte smettono di arrivare, chi ti vuole bene apprezza', 'Gli obiettivi della società: oltre alla classifica, due per la squadra e uno per te, con l\'avanzamento nella Panoramica e il bilancio a fine stagione', 'Il paracadute per chi retrocede dalla Serie A']],
  ['V.0.57.0', ['Coppe: il sorteggio arriva una o due settimane prima del turno, e l\'annuncio della partita dopo', 'Puoi chiedere al mister di cambiare anche il ruolo principale (non solo la posizione)', 'Famiglia all\'estero: niente più «NaN km»; se la famiglia vive lontano da dove lavori, dalla pagina Vita «Trasferiamoci tutti»', 'Niente offerte nelle settimane subito dopo la firma', 'La domenica in famiglia non cade più nei giorni di partita, e non è sempre al parco avventura']],
  ['V.0.56.0', ['Il calcio femminile: Serie A, B, C ed Eccellenza, con le giocatrici in anagrafe. Da allenatore puoi passare a una panchina femminile, da dirigente fare il responsabile del calcio femminile; presidente, DS e DT possono aprire la sezione e decidere quanto investire', 'Carriera: nuova colonna Calcio (maschile o femminile)', 'Corretto: la partita d\'addio. Scegli chi invitare dalla Panoramica e giocala; poi scegli il prossimo capitolo per andare avanti']],
  ['V.0.55.0', ['Da dirigente o presidente decidi quali campionati giovanili iscrivere (oltre al minimo del regolamento) e quante squadre avere per annata nell\'attività di base. Nella pagina Giovanili']],
  ['V.0.54.0', ['La tua settimana: nella Panoramica, partite, allenamenti, compleanni, tempo libero, schedina, rate e incassi, decisioni', 'La casa: comprala in contanti o con il mutuo; se ti trasferisci la vendi o la affitti', 'Le attività in città: bar, ristorante, negozio, scuola calcio con il tuo nome, palestra, B&B, un appartamento da affittare. Con imprevisti, offerte e soci']],
  ['V.0.53.0', ['Il tempo libero (pagina Vita): famiglia, amici, riposo, un hobby, l\'immagine, la beneficenza o lo studio, ognuno con i suoi effetti e le sue occasioni', 'Sponsor e media: spot, ospitate in tv, scuole, inaugurazioni e, per i più grandi, l\'autobiografia', 'Studiando ti prendi il diploma o la laurea: serviranno per i corsi da allenatore']],
  ['V.0.52.0', ['Il gioco ha il suo nome: Novanta. E il suo logo, il cronometro dei 90 minuti', 'Le tue carriere restano dove le hai lasciate']],
  ['V.0.51.0', ['La schedina: ogni settimana 14 partite di Serie A e B, doppie e triple, il consiglio del ricevitore. Nella pagina Vita', 'Il pronostico d\'inizio stagione dell\'opinionista e, a fine stagione, il suo bilancio con il voto', 'Sul computer: passando il mouse sul nome di un giocatore compare la sua scheda rapida']],
  ['V.0.50.0', ['Alla creazione scegli chi ti piace (anche «lo scoprirò crescendo») e la squadra del cuore', 'L\'orientamento può cambiare negli anni; se ti piacciono ragazze e ragazzi, negli incontri capita l\'uno o l\'altra', 'Coppie di due uomini: unione civile, affido o adozione; e la scelta di dirlo (o no) in pubblico']],
  ['V.0.49.0', ['Le decisioni si prendono in famiglia: un\'offerta lontana, il lavoro del partner in un\'altra città, la voglia di provare l\'estero o un grande club. Ognuno dice la sua, ascolti, proponi un compromesso o insisti, poi decidete insieme', 'Cambiare ruolo: con l\'età il mister può farti arretrare (come Matthäus, Pirlo, Zambrotta) o puoi chiederlo tu; dieci settimane per impararlo. Da allenatore riconverti i tuoi giocatori', 'Rivalità e derby: le partite contro le rivali storiche contano di più', 'La squadra del cuore: le offerte delle rivali pesano, e puoi dire «con loro mai»']],
  ['V.0.48.0', ['La federazione: in ogni nazionale l\'organigramma (presidente, segretario, CT, CT dell\'Under 21, giovanili, capo delegazione) e, in Italia, il consiglio federale. Nella pagina Nazionali', 'Le federazioni cambiano: CT esonerati dopo una qualificazione mancata o un torneo storto, elezioni ogni quattro anni', 'Da presidente di club: voti alle elezioni federali, puoi entrare nel consiglio federale e votare le riforme, poi candidarti alla presidenza', 'Da presidente federale: scegli il CT, decidi le riforme, rispondi dei risultati della Nazionale']],
  ['V.0.47.0', ['Le testate: in ogni paese i suoi giornali sportivi e la sua tv, in ogni città il giornale locale', 'Ogni redazione ha il suo organigramma (direttore, vice, caporedattore, inviati, opinionista) che cambia ogni stagione: pensioni, promozioni, giornalisti che cambiano testata', 'Le interviste le fa un giornalista vero, che si ricorda delle tue risposte: chi ti stima ti dedica un ritratto, chi non ti sopporta ti attacca', 'In Social: «Le redazioni che ti seguono», con il tuo rapporto con ciascuno']],
  ['V.0.46.0', ['Allenamento più ricco: sedute nuove (torello, piede debole, rigori, costruzione dal basso, partita a tema, crioterapia, dati GPS, mental coach, giorno libero…) adatte all\'età e alla categoria: alla scuola calcio si gioca, nei professionisti ci sono le strutture', 'Calciatore: extra nuovi per età e categoria (coordinazione, freestyle, punizioni, boxe, sabbia, mental coach, nutrizionista, crioterapia e dati GPS nei professionisti, la corsetta dopo il lavoro nei dilettanti)', 'Deadline Day: la diretta ora per ora (voci, ufficialità, affari saltati, la tua squadra in evidenza) e l\'ultima domanda dei giornalisti', 'Interviste vere: voci di mercato, poco spazio, Nazionale, rinnovo, fischi, derby, obiettivi, il futuro dell\'allenatore, i giovani, il mercato; alcune risposte tornano dopo. Lo storico in Social']],
  ['V.0.45.0', ['Sorteggio dei calendari di campionato: in diretta giornata per giornata (prima giornata, derby, big match, turni infrasettimanali, ultima giornata) o subito', 'Allenatore: l\'allenamento come in FM, mese per mese, con focus, intensità, Copia, Incolla e Svuota per ogni settimana, tre sedute al giorno e le partite nel calendario', 'Vita: pranzi, visite, compleanni, rimpatriate e matrimoni tengono conto di dove vivi adesso (vicino alla squadra, in Italia o all\'estero), con viaggi e costi veri']],
  ['V.0.44.0', ['Le partite della settimana arrivano una alla volta (mercoledì la coppa, domenica il campionato): simularne una non gioca anche le altre', 'Le notizie della vigilia (ex compagni, sorteggi) arrivano prima della partita', 'Sorteggi senza spoiler: guardali o scopri subito l\'esito', 'Calendario anche da calciatore, con le soste per le nazionali', 'Vita: i figli nei momenti di famiglia (febbre, compleanni, colloqui a scuola), pranzi della domenica che tengono conto della partita, il lavoro lontano di chi ti sta accanto molto più raro e pesato sui bambini, un altro figlio non è sempre un sì', 'Nazionale maggiore: contano Palloni d\'Oro, podi e reputazione; gli stage a Coverciano', 'Report di metà stagione e «Chi ti segue» sistemati']],
  ['V.0.43.0', ['Panoramica a cruscotto in tutte le modalità: prossima partita, classifica, forma, umore, posta e obiettivo; si toccano per andare alla pagina', 'Sul telefono il menu è in basso (Posta, Squadra, Partita, Vita e «Altro» con tutto il resto) e le tabelle larghe diventano schede', 'Carriera: se cambi squadra a stagione in corso ogni squadra ha la sua riga con presenze, gol, assist e media voto fatti lì']],
  ['V.0.42.0', ['Stemmi nuovi: più forme e simboli (leone, grifone, spiga, campanile, ancora, pallone antico…), cornice oro in Serie A e argento in B e C, nastro con l\'anno di fondazione', 'Maglie con colletto, sponsor, stemma e nome e numero con il font della squadra', 'Scheda giocatore stile FM: maglia con nome e numero, club, livello, medie per area; attributi e posizioni affiancati, anche nella tua pagina', 'Under: le società di C, D, Eccellenza e Promozione hanno in rosa gli under che servono e la formazione automatica li schiera']],
  ['V.0.41.1', ['Cambiando squadra la richiesta di cessione alla vecchia società decade, e il numero di maglia preferito va richiesto di nuovo (se è libero te lo danno subito)', 'La promessa di cercare squadra vicino alla famiglia è un impegno vero: scegli se senza scendere di categoria o anche scendendo; il procuratore riceve il mandato e la società ascolta le offerte di chi è vicino', 'Pallone d\'Oro e Golden Boy a votazione come nella realtà: 100 giornalisti, 10 nomi a testa, punti 15-12-10-8-7-5-4-3-2-1', 'Carriera: c\'è anche la stagione in corso', 'Pranzo della domenica solo se i tuoi sono vicini; da lontano li inviti o torni per un weekend', 'Mandato al procuratore: elenco dei paesi leggibile']],
  ['V.0.41.0', ['Riforme dei campionati: a fine stagione la Federazione può cambiare le regole (under, numero di cambi, rosa massima, VAR, cartellino blu…), in vigore dalla stagione dopo', 'In «Campionati» le regole della stagione e le riforme approvate', 'Allenatore: se non schieri gli under richiesti arriva la multa', 'Nuove icone nel menu, in Posta e nei tabellini; nuovo logo GPverse e nuova icona dell\'app']],
  ['V.0.40.0', ['Gioco molto più leggero: le settimane scorrono 5-6 volte più veloci, l\'estate e la fine stagione non bloccano più il browser', 'Salvataggio automatico a pezzi, senza scatti; meno della metà della memoria usata', 'Grafica: barre con 5 colori uguali in tutto il gioco, stelle disegnate, attributi a quadratini colorati, numeri allineati']],
  ['V.0.39.0', ['Nuova carriera: Procuratore, con la tua agenzia, gli assistiti, gli affari e i rivali', 'Allenatore: urla dalla panchina durante la partita', 'Protocollo commozione cerebrale', 'Editor nel Menu: nomi e colori delle società, il tuo nome, i nomi dei giocatori']],
  ['V.0.38.0', ['Presidente: luci, spogliatoi, bar e tribuna coperta, con i permessi del comune', 'Debiti con conseguenze: stipendi in ritardo, mercato bloccato, penalizzazioni, iscrizione a rischio', 'Sponsor di paese, volontari e cena sociale', 'Vita: le tue proposte si discutono in Posta (a volte ci vuole pensare)', 'Un figlio con i tempi giusti: si prova, il test positivo, 8 mesi di attesa']],
  ['V.0.37.0', ['Deadline Day: l\'ultima settimana di mercato', 'Sorteggi delle coppe da guardare con le palline', 'Report di metà stagione', 'Top 11 della giornata e della stagione, Top 50 giovani', 'Vita: proponi tu (convivenza, matrimonio, figli, casa, cane, viaggio…)', 'Contatta le società che ti seguono, in modo velato o esplicito', 'Under 21 per anno di nascita, come per l\'Europeo di categoria']],
  ['V.0.36.0', ['Nuova pagina Social: la tua società, i tifosi, la stampa locale anche nei dilettanti, il mercato', 'Follower e post (dall\'allenamento ai post sponsorizzati)', 'La curva: striscioni, cori, contestazioni e l\'incontro con il direttivo', 'Il giornale locale ti intervista']],
  ['V.0.35.0', ['Il meteo di ogni settimana, nell\'intestazione e nel messaggio della partita', 'Campi impraticabili: nei dilettanti con la pioggia battente e la neve le partite si rinviano', 'I recuperi di mercoledì, con la partita vera e il comunicato del comitato', 'Presidente: il campo in sintetico come investimento']],
  ['V.0.34.0', ['Eventi e imprevisti adatti all\'età (bambini, ragazzi, adulti); a casa con i genitori fino ai 21-27 anni', 'Nei dilettanti si gioca vicino a casa: niente acquisti da mezza Italia in Terza Categoria', 'Dopo la firma le offerte si fermano; arrivano anche le richieste di prestito', 'Procuratore: vicino a casa, solo estero, paesi scelti e fino a 3 squadre preferite', 'Vita di coppia: azioni secondo la fase, nozze e figli con tutte le tappe, il lavoro lontano di chi ti sta accanto', 'Partite: niente più domanda «come la vivi» da titolare, niente doppi ingressi, riepilogo di stagione dopo l\'ultima partita']],
  ['V.0.33.0', ['Efficacia tattica (4 pilastri), settimana tipo, riunione mensile dello staff', 'Il sistema del mister per il calciatore; stima per DS e presidente']],
  ['V.0.32.0', ['Menu di gioco: Salva, Nuova carriera, Carica carriera, Esci', 'Più carriere salvate e la stessa carriera su più dispositivi (cloud)']]
];
function gpNewsCheck() {
  try {
    const seen = localStorage.getItem('gpcalcio_seenV'); localStorage.setItem('gpcalcio_seenV', GAME.version);
    if (!seen || seen === GAME.version) return;
    const vn = v => v.slice(2).split('.').map(Number), newer = v => { const a = vn(v), b = vn(seen); for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i]; return false; };
    const l = GP_NEWS.filter(x => newer(x[0])); if (!l.length) return;
    modal('Novità di ' + GAME.name, l.map(([v, it]) => `<h3 style="margin:.6em 0 .3em">${v}</h3><ul style="margin:0;padding-left:1.2em">${it.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`).join('') + `<p class="mute" style="font-size:.8rem;margin-top:10px">GPverse · ${GAME.name} ${GAME.version}</p>`, [['Andiamo', 'pri']]);
  } catch (e) { }
}
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => setTimeout(gpNewsCheck, 600));
/* V.0.39.0: l'editor leggero (dal Menu): nomi e colori delle società, il tuo nome, i nomi dei giocatori */
function edClubByName(n) { n = String(n || '').trim().toLowerCase(); return S.clubs.find(c => c.name.toLowerCase() === n) || null; }
function edHTML() {
  if (!S) return '';
  const c = SEL.edc != null ? S.clubs[SEL.edc] : null, q = (SEL.edq || '').trim().toLowerCase();
  const pl = q.length >= 3 && typeof DB !== 'undefined' && DB ? Object.values(DB.pl).filter(x => (x.nome + ' ' + x.cognome).toLowerCase().includes(q)).slice(0, 8) : [];
  return `<div class="card"><h3>Editor</h3>
    <p class="mute" style="font-size:.82rem;margin-top:0">Cambia i nomi e i colori come preferisci: valgono solo per questa carriera.</p>
    <div class="kv"><span>Società</span><span><input id="edC" list="edCL" placeholder="scrivi il nome della società" value="${c ? esc(c.name) : ''}"><datalist id="edCL">${S.clubs.filter(x => x.parent == null || true).slice(0, 4000).map(x => `<option value="${esc(x.name)}">`).join('')}</datalist></span></div>
    ${c ? `<div class="kv" style="margin-top:6px"><span>Nome</span><span><input id="edN" value="${esc(c.name)}"></span><span>Colori sociali</span><span><input id="edK1" type="color" value="${esc(c.col[0])}" style="width:60px"> <input id="edK2" type="color" value="${esc(c.col[1])}" style="width:60px"> ${crest(c)}</span><span>Città</span><span><input id="edT" value="${esc(c.city || '')}"></span></div>
      <div class="row" style="margin-top:6px"><button class="pri" id="edSave">Salva la società</button></div>` : ''}
    <h3 style="margin-top:14px">Il tuo personaggio</h3><div class="kv"><span>Nome</span><span><input id="edPN" value="${esc(S.player.nome || '')}"></span><span>Cognome</span><span><input id="edPC" value="${esc(S.player.cognome || '')}"></span></div>
    <div class="row" style="margin-top:6px"><button id="edPSave">Salva il nome</button></div>
    ${typeof DB !== 'undefined' && DB ? `<h3 style="margin-top:14px">Giocatori</h3><div class="kv"><span>Cerca</span><span><input id="edQ" placeholder="almeno 3 lettere del nome o del cognome" value="${esc(SEL.edq || '')}"></span></div>
    ${pl.map(x => `<div class="row" style="gap:6px;margin-top:4px"><input data-edpn="${x.id}" value="${esc(x.nome)}" style="width:130px"><input data-edpc="${x.id}" value="${esc(x.cognome)}" style="width:160px"><span class="mute" style="font-size:.8rem">${esc(x.ruolo)} · ${x.cl >= 0 && S.clubs[x.cl] ? esc(S.clubs[x.cl].name) : 'svincolato'}</span><button data-edps="${x.id}">Salva</button></div>`).join('')}` : ''}
  </div>`;
}
function edBind() {
  if ($('#edC')) $('#edC').onchange = e => { const c = edClubByName(e.target.value); SEL.edc = c ? c.id : null; render(); };
  if ($('#edSave')) $('#edSave').onclick = () => { const c = S.clubs[SEL.edc]; if (!c) return; const n = $('#edN').value.trim(); if (n) c.name = n; c.col = [$('#edK1').value, $('#edK2').value]; const t = $('#edT').value.trim(); if (t) c.city = t; delete c.kits; delete c.kit; if (typeof CREST_CACHE !== 'undefined') CREST_CACHE.clear(); saveLocal(); toast('Società aggiornata'); render(); };
  if ($('#edPSave')) $('#edPSave').onclick = () => { const n = $('#edPN').value.trim(), c = $('#edPC').value.trim(); if (n) S.player.nome = n; if (c) S.player.cognome = c; saveLocal(); toast('Nome aggiornato'); render(); };
  if ($('#edQ')) $('#edQ').onchange = e => { SEL.edq = e.target.value; render(); };
  document.querySelectorAll('[data-edps]').forEach(b => b.onclick = () => { const id = b.dataset.edps, x = DB.pl[id]; if (!x) return; const n = document.querySelector(`[data-edpn="${id}"]`).value.trim(), c = document.querySelector(`[data-edpc="${id}"]`).value.trim(); if (n) x.nome = n; if (c) x.cognome = c; DB.dirty = true; if (typeof dbSaveSoon === 'function') dbSaveSoon(); saveLocal(); toast('Giocatore aggiornato'); render(); });
}
{ const _sv = VIEWS.salva, _sb = BIND.salva; VIEWS.salva = () => _sv().replace(/<\/div>\s*$/, '') + edHTML() + '</div>'; BIND.salva = () => { _sb(); edBind(); }; }
{ const _vm = VIEWS.mondo; VIEWS.mondo = () => _vm() + (typeof rulesCardHTML === 'function' ? rulesCardHTML() : ''); }   // V.0.41.0: regole della stagione

/* ================= V.0.41.0 — grafica fase 2: icone SVG e logo GPverse =================
   Icone a linea 24×24, stesso spessore, colore = colore del testo (currentColor). Sostituiscono le emoji nel menu, nella posta e nei tabellini. */
const MENU_IC = { home: 'home', posta: 'mail', gioc: 'user', allen: 'dumbbell', form: 'board', tattica: 'board', partita: 'ball', squadra: 'users', psquadra: 'users', spog: 'door', comp: 'trophy', mondo: 'globe', naz: 'flag', ct: 'flag',
  giov: 'sprout', vivaio: 'sprout', vita: 'heart', social: 'phone', carriera: 'path', salva: 'menu', lavoro: 'briefcase', societa: 'building', patentini: 'award', diploma: 'award', cmerc: 'cart', mercato: 'search', mstor: 'chart',
  oss: 'eye', osservatori: 'eye', osserva: 'eye', staff: 'whistle', pstaff: 'whistle', mister: 'whistle', cal: 'calendar', rosa: 'shield', trattative: 'hands', bilancio: 'coin', stadio: 'stadium', agenzia: 'agent' };
// una voce del menu laterale, uguale nelle tre modalità
function sideBtn(k, n, unread) { return `<button data-v="${k}" class="${VIEW === k ? 'on' : ''}">${uiIcon(MENU_IC[k] || 'doc')}<span>${String(n).replace(/^☰\s*/, '')}</span>${k === 'posta' && unread ? `<span class="badge">${unread}</span>` : ''}</button>`; }
// l'icona di un messaggio della posta, dal tipo e da chi lo manda
function msgIcon(m) {
  const s = (m.from || '') + ' ' + (m.title || ''), t = m.type || '';
  if (m.state === 'open') return 'alert';
  if (/offer|joboffer|execjob|sellofer|execswitch|mkneg/.test(t) || /contratt|offerta|rinnovo|proposta/i.test(s)) return 'doc';
  if (/^match|draw/.test(t) || /partita|convocat|formazione|risultat|sorteggio|giornata|top 11/i.test(s)) return 'ball';
  if (/medic|infortun|commozione/i.test(s)) return 'medical';
  if (/federazione|lega|giudice|regol|riforma/i.test(s)) return 'gavel';
  if (/procurator|agenzia|agent/i.test(s)) return 'agent';
  if (/vita|mamma|papà|nonn|fidanzat|moglie|marito|compagn|figli|amic/i.test(s)) return 'heart';
  if (/social|tifosi|stampa|giornal|curva/i.test(s)) return 'phone';
  if (/bilancio|sponsor|budget|soldi|stipend|debit/i.test(s)) return 'coin';
  if (/osservator|scout|chi ti segue/i.test(s)) return 'eye';
  if (/stagione|riepilogo|report|deadline/i.test(s)) return 'chart';
  if (/premio|pallone d|miglior|trofeo|coppa|scudetto|promoz/i.test(s)) return 'trophy';
  return 'mail';
}
// il logo GPverse: monogramma GP oro su viola
function nvMark(sz) { const id = 'nv' + sz + Math.floor(Math.random() * 1e6); return `<svg class="nvmark" width="${sz}" height="${sz}" viewBox="0 0 64 64" aria-label="Novanta"><defs><linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b1f7a"/><stop offset="1" stop-color="#140b2e"/></linearGradient><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#d4a017"/></linearGradient></defs><circle cx="32" cy="32" r="30" fill="url(#${id}b)"/><circle cx="32" cy="32" r="24.5" fill="none" stroke="#ffffff22" stroke-width="4"/><circle cx="32" cy="32" r="24.5" fill="none" stroke="url(#${id}g)" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="115.5 154" transform="rotate(-90 32 32)"/><rect x="29.5" y="1" width="5" height="4" rx="1" fill="url(#${id}g)"/><text x="32" y="39" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-weight="800" font-size="19" fill="#f4efff">90'</text></svg>`; }
function gpMark(sz) { return `<svg class="gpmark" width="${sz}" height="${sz}" viewBox="0 0 64 64" aria-label="GPverse"><defs><linearGradient id="gpv${sz}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b1f7a"/><stop offset="1" stop-color="#140b2e"/></linearGradient><linearGradient id="gpg${sz}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#d4a017"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="15" fill="url(#gpv${sz})" stroke="url(#gpg${sz})" stroke-width="3"/><path d="M27 20.5a11.5 11.5 0 1 0 0 23h1.5V33H22" fill="none" stroke="url(#gpg${sz})" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M37.5 43.5V20.5h6a6.5 6.5 0 0 1 0 13h-6" fill="none" stroke="url(#gpg${sz})" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="51" cy="50" r="2.2" fill="#ffe08a"/></svg>`; }

VIEWS.cal = () => calView();   // V.0.44.0: il calendario anche da calciatore

/* V.0.51.0 — la scheda al passaggio del mouse (da PC Calcio 2007): sui nomi dei giocatori dell'anagrafe */
(function () {
  if (typeof document === 'undefined' || !document.addEventListener) return;
  let tip = null, cur = null;
  const hide = () => { if (tip) tip.style.display = 'none'; cur = null; };
  document.addEventListener('mouseover', e => {
    if (!window.matchMedia || !window.matchMedia('(hover: hover)').matches) return;
    const a = e.target.closest && e.target.closest('[data-lq]'); if (!a) { if (cur) hide(); return; } if (a === cur) return;
    const x = typeof DB !== 'undefined' && DB && DB.pl[+a.dataset.lq]; if (!x || !S) return; cur = a;
    if (!tip) { tip = document.createElement('div'); tip.className = 'pl-tip'; document.body.appendChild(tip); }
    const age = Math.floor(S.season + (S.week || 1) / 52 - x.nato), c = x.cl != null ? club(x.cl) : null, ss = x.ss && x.ss[0] === S.season ? x.ss : null;
    tip.innerHTML = `<b>${esc(x.nome + ' ' + x.cognome)}</b><div class="mute">${esc(ROLES[x.ruolo] ? ROLES[x.ruolo].name : x.ruolo)}${x.posN && PG[x.posN] ? ' · ' + esc(PG[x.posN].toLowerCase()) : ''} · ${age} anni</div><div>${c ? esc(c.name) : 'svincolato'}</div><div>Valutazione <b>${Math.round(x.ovr)}</b>${typeof uiBar === 'function' ? '' : ''}</div>${ss ? `<div class="mute">Stagione: ${ss[1] || 0} presenze, ${ss[2] || 0} gol</div>` : ''}`;
    const r = a.getBoundingClientRect(); tip.style.display = 'block'; tip.style.left = Math.min(window.innerWidth - 240, r.left) + 'px'; tip.style.top = (r.bottom + 6 + window.scrollY) + 'px';
  });
  document.addEventListener('scroll', hide, true); document.addEventListener('click', hide, true);
})();

/* V.0.58.0 — il rifiuto con la motivazione (offerte da calciatore, allenatore, dirigente) */
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-dec]'); if (!b || b.dataset.declok) return;
  const m = S.msgs.find(z => z.id === +b.dataset.dec); if (!m || m.state !== 'open' || !['offer', 'joboffer', 'execjob'].includes(m.type) || !m.offer || m.offer.kind === 'renew') return;
  e.stopImmediatePropagation(); e.preventDefault();
  const L = declReasons(m), box = document.createElement('div'); box.className = 'modal';
  box.innerHTML = `<div class="card" style="max-width:520px"><h3>Perché rifiuti?</h3><p class="mute" style="margin-top:0">La risposta arriva alla società, e qualcosa cambia: chi ti vuole bene apprezza, certe offerte smettono di arrivare, a volte rilanciano.</p>
    <div style="display:flex;flex-direction:column;gap:6px">${L.map(([k, t]) => `<button data-why="${k}" style="text-align:left">${esc(t)}</button>`).join('')}</div><div class="row" style="margin-top:10px"><button id="whyX">Annulla</button></div></div>`;
  document.body.appendChild(box);
  box.querySelector('#whyX').onclick = () => box.remove();
  box.querySelectorAll('[data-why]').forEach(q => q.onclick = () => { const r = declWhy(m, q.dataset.why); declineOffer(m.id); m.why = (L.find(z => z[0] === q.dataset.why) || [])[1]; box.remove(); if (r) toast(r); saveLocal(); render(); });
}, true);
