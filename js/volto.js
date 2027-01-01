/* GPverse · Novanta — il volto (V.0.94.0, ritratti veri dalla V.0.137.0)
   Un volto per ogni persona: sempre lo stesso per la stessa persona (nasce dal nome), che cresce e invecchia con lei
   (quattro età) e coerente con la provenienza (carnagioni diverse, senza caricature). Usata nelle schede di giocatori e allenatori, nella tua scheda e nella Vita.
   Più i due aiutanti della grafica unica: uiChip (le etichette di stato) e uiBtn (i pulsanti, con «pericolo» e il
   costo scritto dentro). */

function fHash(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function fRng(seed) { let x = (seed >>> 0) || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
const F_TONE = {
  af: [6, 6, ['SEN', 'NGA', 'CIV', 'CMR', 'MLI', 'GHA', 'COD', 'BFA', 'RSA', 'CPV', 'GUI', 'ZAM', 'JAM', 'CAF']],
  nf: [1, 4, ['MAR', 'EGY', 'ALG', 'TUN', 'TUR', 'IRN', 'IRQ', 'JOR', 'UAE', 'KSA', 'QAT', 'ISR']],
  sa: [1, 5, ['BRA', 'COL', 'ECU', 'VEN', 'PAN', 'CRC', 'HON', 'MEX', 'PER', 'BOL', 'PAR', 'USA', 'CAN']],
  eo: [9, 9, ['JPN', 'KOR', 'CHN']],
  as: [0, 3, ['UZB', 'KAZ', 'AUS']],
  me: [0, 3, ['ITA', 'ESP', 'POR', 'GRE', 'ALB', 'MKD', 'MNE', 'KOS', 'CRO', 'BIH', 'SRB', 'CYP', 'MLT', 'ARG', 'URU', 'CHI', 'SMR', 'FRA', 'GEO', 'ARM', 'AZE']]
};
function fTone(naz, r) {
  for (const k in F_TONE) { const [a, b, l] = F_TONE[k]; if (l.includes(naz)) return a + Math.floor(r() * (b - a + 1)); }
  return r() < 0.88 ? Math.floor(r() * 2.2) : 2 + Math.floor(r() * 4);   // nord Europa e resto: per lo più chiari, ma non tutti
}
// I ritratti (V.0.137.0): persone inventate disegnate da GPverse Graphics Service, ognuna a quattro età, in img/volti/pNN.webp.
// La maglietta nella foto è un'ombra trasparente: qui sotto si disegnano maglia, tuta, giacca o maglione, e le pieghe restano vere.
// F_ALBUM: m o f, poi la carnagione da 0 (chiarissima) a 6 (scurissima); 9 = Asia orientale. Si rifà con tools/build_volti.py.
const F_ALBUM = 'm0 m0 m0 m0 m1 m1 m1 m1 m1 m1 m1 m1 m1 m2 m2 m2 m2 m2 m2 m2 m3 m3 m3 m3 m4 m4 m9 m9 m6 m9 m4 m6 m6 f0 f9 f1 f1 f1 f2 f2 f2 f2 f3 f9 f6 m2 f1 f6 f3 f6 f5 f5'.split(' ');
const F_WEAR = ['#5b6b8c', '#7a4b52', '#4d6b57', '#8a7350', '#5d527a', '#3f6673', '#80604f', '#6b7280'];
const F_OLD = [31];   // gli anziani dalla pelle scura sono venuti troppo chiari: solo il 31 è giusto, gli altri restano all'età di mezzo
// quanto è lontana una carnagione: per l'Asia orientale (9) i più vicini sono gli ambrati, non i più scuri (V.0.161.0)
function fTd(a, tone) { return tone === 9 ? (a === 9 ? 0 : Math.ceil(Math.abs(a - 3.5))) : Math.abs(a - tone); }
function fMin(g, tone) { return tone >= 5 ? (g === 'f' ? 1 : 3) : g === 'f' ? 3 : 6; }
function fBand(age) { return age < 14 ? 0 : age < 29 ? 1 : age < 60 ? 2 : 3; }
const F_GIOV = [47, 49, 50, 51];   // V.0.174.0: anche queste da anziane sono troppo chiare, restano all'età di mezzo
// i volti adatti: stesso sesso e carnagione più vicina; almeno `min`, allargando pian piano
function fPool(g, tone, min) {
  let l = []; for (let d = 0; d < 7 && l.length < min; d++) l = F_ALBUM.map((x, i) => i).filter(i => F_ALBUM[i][0] === g && fTd(+F_ALBUM[i][1], tone) <= d);
  return l;
}
// chi sta vicino a te (famiglia, amici, amore) ha un volto tutto suo, segnato nel salvataggio; gli altri nascono dal nome
function fWho(p) {
  const h = fHash('volto|' + (p.seed || 'x')), g = p.g === 'f' ? 'f' : 'm', tone = p.tone != null ? p.tone : clamp(fTone(p.naz || 'ITA', fRng(fHash(p.seed || 'x'))), 0, 9);
  if (!p.near || typeof S === 'undefined' || !S || !S.player) { const l = fPool(g, tone, fMin(g, tone)); return l[h % l.length]; }
  const m = S.volti || (S.volti = {}); if (m[p.seed] != null && F_ALBUM[m[p.seed]]) return m[p.seed];
  const used = {}; Object.values(m).forEach(i => { used[i] = (used[i] || 0) + 1; });
  let l = []; for (let d = 0; d < (tone >= 5 ? 2 : 4) && !l.length; d++) l = F_ALBUM.map((x, i) => i).filter(i => F_ALBUM[i][0] === g && fTd(+F_ALBUM[i][1], tone) <= d && !used[i]);
  if (!l.length) { l = fPool(g, tone, fMin(g, tone)); const mn = Math.min(...l.map(i => used[i] || 0)); l = l.filter(i => (used[i] || 0) === mn); }
  return m[p.seed] = l[h % l.length];
}
function fTone0() { const p = S && S.player; return p ? clamp(fTone(p.naz || 'ITA', fRng(fHash('me' + (p.nome || '') + (p.cognome || '') + (p.nascita || '')))), 0, 9) : null; }
// il tessuto sotto la foto: riempie da metà in giù, il resto lo copre la foto
function fClothes(p) {
  const box = c => `<rect y="34" width="64" height="30" fill="${c}"/>`, neck = (c, w) => `<ellipse cx="32" cy="45" rx="11.5" ry="6.6" fill="none" stroke="${c}" stroke-width="${w}"/>`, k = p.kit, h = fHash('w' + (p.seed || ''));
  if (p.wear === 'giacca') { const j = ['#1c2233', '#23262e', '#2d3142', '#33291f'][h % 4], tie = p.col || ['#7a1f3d', '#1f3f7a', '#3d3d46'][h % 3];
    return box(j) + `<path d="M20 40L32 66 44 40Z" fill="#eef0f4"/>` + (p.g === 'f' ? '' : `<path d="M30.3 51h3.400l-.8 2.600L35 66h-6l2.1-12.400Z" fill="${tie}"/>`) + `<path d="M19 42L31 66M45 42L33 66" stroke="${fMix(j, '#ffffff', 0.18)}" stroke-width="1.6"/>`; }
  if (p.wear === 'tuta') { const b = p.col || '#2d3852', s = p.col2 && fDist(p.col2, b) > 60 ? p.col2 : fDist(b, '#ffffff') < 120 ? '#1b2233' : '#ffffff';
    return box(b) + neck(fMix(b, '#000000', 0.3), 5) + `<path d="M0 55Q12 50 21 46M64 55Q52 50 43 46" stroke="${s}" stroke-width="1.6" fill="none"/><path d="M32 51v13" stroke="${s}" stroke-width="1"/>`; }
  if (k) { const s = k.s, x = { strisce: [8, 20, 32, 44, 56].map(v => `<rect x="${v - 3}" y="34" width="6" height="30" fill="${s}"/>`).join(''), righine: [4, 11, 18, 25, 32, 39, 46, 53, 60].map(v => `<rect x="${v - 0.6}" y="34" width="1.2" height="30" fill="${s}"/>`).join(''),
      bande: `<rect y="47" width="64" height="4.5" fill="${s}"/><rect y="56" width="64" height="4.5" fill="${s}"/>`, fascia: `<rect y="55" width="64" height="6" fill="${s}"/>`, meta: `<rect x="32" y="34" width="32" height="30" fill="${s}"/>`,
      diagonale: `<path d="M46 40h9L29 66h-9Z" fill="${s}"/>`, maniche: `<path d="M0 34h13L9 64H0ZM64 34H51l4 30h9Z" fill="${s}"/>` }[k.p] || '';
    return box(k.b) + x + neck(fDist(s, k.b) < 60 ? '#ffffff' : s, k.cl === 'polo' ? 5 : 3.2) + (k.cl === 'polo' ? `<path d="M32 51v7" stroke="#0006" stroke-width=".8"/>` : ''); }
  const w = p.col || F_WEAR[h % F_WEAR.length]; return box(w) + neck(fMix(w, '#000000', 0.25), 3);
}
function fDist(a, b) { const m = h => { h = String(h || '#888888').replace('#', ''); if (h.length === 3) h = h.split('').map(x => x + x).join(''); const n = parseInt(h, 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; }; const x = m(a), y = m(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); }
let FACE_ID = 0;
// I bambini (V.0.151.0, ventidue dalla V.0.159.0, venticinque dalla V.0.174.0): sotto gli 8 anni si vede img/volti/bNN.webp (2 e 6 anni), scelto per ogni persona dell'album con capelli e
// carnagione simili, così crescendo si resta riconoscibili. F_KIDS: un bambino per ritratto, nell'ordine di F_ALBUM, in base 36 (a = b10, l = b21).
// F_BIMBI: di ogni bambino sesso, carnagione (0-6) e capelli (0 biondi, 1 rossi o chiari, 2 castani, 3 scuri, 4 neri).
const F_KIDS = '45bacab9486549bd89d4e669edno7ff77jm100g2hgk2lail23lk';
const F_EO = [22, 23];   // bambini dell'Asia orientale (V.0.174.0): per chi viene da lì, e solo per loro
const F_BIMBI = 'f12 f00 f34 f64 m12 m00 m34 m64 m12 m23 m11 m02 m10 m24 m44 m54 f12 f23 f01 f10 f44 f64 f14 m34 m14'.split(' ');
function fKid(i) { const a = F_ALBUM[i], t = +a[1]; return F_KIDS[i] != null ? parseInt(F_KIDS[i], 36) : (a[0] === 'f' ? 0 : 4) + (t === 9 || t === 3 || t === 4 ? 2 : t > 4 ? 3 : 0); }
// chi ti sta vicino da piccolo ha un volto che non ha nessun altro bambino vicino, segnato in S.voltiB [bambino, stagione]; dopo 8 stagioni quel volto torna libero
function fKidOf(p, i) {
  const k = fKid(i); if (!p.near || typeof S === 'undefined' || !S || !S.player) return k;
  const m = S.voltiB || (S.voltiB = {}), z = m[p.seed]; if (z && F_BIMBI[z[0]]) return z[0];
  const now = S.season || 0, used = {}; Object.values(m).forEach(x => { if (now - x[1] < 8) used[x[0]] = (used[x[0]] || 0) + 1; });
  const q = F_BIMBI[k], es = F_ALBUM[i][1] === '9', d = j => { const x = F_BIMBI[j]; return x[0] !== q[0] || (es ? x[1] > 4 || x[2] < 3 : F_EO.includes(j)) || Math.abs(x[1] - q[1]) > 2 ? 99 : j === k ? 0 : 1 + Math.abs(x[1] - q[1]) * 2 + Math.abs(x[2] - q[2]); };
  const l = F_BIMBI.map((x, j) => j).filter(j => d(j) < 99).sort((a, b) => (used[a] || 0) - (used[b] || 0) || d(a) - d(b));
  m[p.seed] = [l[0], now]; return l[0];
}
// p: { seed, age, g ('m'|'f'), naz, tone, near, col, col2 (colori), kit (maglia di clubKits), wear ('tuta'|'giacca') }
function uiFace(p, size) {
  p = p || {}; size = size || 56; const i = fWho(p), id = 'fc' + (++FACE_ID), kid = p.age != null && p.age < 8, n = (kid ? 'b' : 'p') + String(kid ? fKidOf(p, i) : i).padStart(2, '0'), src = typeof FACE_DATA !== 'undefined' && FACE_DATA[n] ? FACE_DATA[n] : 'img/volti/' + n + '.webp';
  let bd = kid ? (p.age < 4 ? 0 : 1) : fBand(p.age == null ? 26 : p.age); if (!kid && bd === 3 && F_ALBUM[i][1] === '6' && !F_OLD.includes(i) || !kid && bd === 3 && F_GIOV.includes(i)) bd = 2;
  // sotto la foto c'è una sagoma: si vede solo finché la foto non arriva, o senza rete
  return `<svg class="face" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true"><defs><clipPath id="${id}"><circle cx="32" cy="32" r="32"/></clipPath><clipPath id="${id}b"><path d="M0 64V46Q14 43 23 39H41Q50 43 64 46V64Z"/></clipPath></defs><g clip-path="url(#${id})"><g transform="translate(32 26) scale(${size < 50 ? 1.3 : 1.12}) translate(-32 ${size < 50 ? -26 : -27})"><rect y="-9" x="-9" width="82" height="82" fill="#75899a"/><rect width="64" height="64" fill="#75899a"/><g fill="#5d6f7f"><circle cx="32" cy="25" r="13"/><path d="M26 34h12v14H26z"/></g><g clip-path="url(#${id}b)">${fClothes(p)}</g><image href="${src}" x="${-64 * bd}" width="${kid ? 128 : 256}" height="64" preserveAspectRatio="none"/></g></g></svg>`;
}
function fPick(r, l) { return l[Math.floor(r() * l.length)]; }
function fMix(a, b, k) { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), m = (s) => [(s >> 16) & 255, (s >> 8) & 255, s & 255];
  const A = m(pa), B = m(pb), c = A.map((v, i) => Math.round(v + (B[i] - v) * k)); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); }

// le persone del gioco come volti
function faceOfPl(x, age, c) { return { seed: (x.id != null ? 'p' + x.id : '') + (x.nome || '') + (x.cognome || ''), age: age != null ? age : (x.nato != null && typeof plEta === 'function' ? plEta(x) : x.eta), naz: x.naz || (c && c.nat) || 'ITA', g: 'm', col: null, kit: fKit(c, x.ruolo) }; }
// la maglia di casa del club (quella da portiere per i portieri)
function fKit(c, ruolo) { if (!c || !c.col || typeof clubKits !== 'function') return null; const k = clubKits(c); return ruolo === 'P' ? k.gk1 : k.home; }
// in campo la maglia, in panchina la tuta, in ufficio la giacca
function faceOfMe() { const p = S.player, id = typeof myClubNow === 'function' ? myClubNow() : null, c = id != null ? club(id) : null, job = S.mode === 'coach' ? 'tuta' : S.mode === 'exec' || S.mode === 'pres' ? 'giacca' : ''; return { seed: 'me' + (p.nome || '') + (p.cognome || '') + (p.nascita || ''), age: typeof ageNow === 'function' ? ageNow() : 25, naz: p.naz || 'ITA', g: p.g === 'f' || p.sesso === 'f' ? 'f' : 'm', col: job && c && c.col ? c.col[0] : null, col2: c && c.col ? c.col[1] : null, near: 1, wear: job, kit: job ? null : fKit(c, p.ruolo), mood: p.morale }; }
const F_FEM = /^(madre|mamma|sorella|nonna|zia|cugina|moglie|compagna|fidanzata|figlia|suocera|cognata|nipote femmina)/i;
function faceOfPerson(o, rel) { const g = o.g || (rel && F_FEM.test(rel) ? 'f' : rel ? 'm' : 'm'); const age = o.nato != null && typeof vaAge === 'function' ? vaAge(o.nato) : o.b != null && o.eta != null && typeof affAge === 'function' ? affAge(o) : o.b != null && typeof vitaAge === 'function' ? vitaAge(o.b) : o.eta; return { seed: 'v' + (o.n || '') + (o.c || '') + (o.id || ''), age, g, naz: 'ITA', near: 1, tone: rel ? fTone0() : null }; }

/* ---------- dove si vedono ---------- */
if (typeof plHero === 'function') { const _ph = plHero; plHero = function (x, c, o) {
  const h = _ph.apply(this, arguments);
  try { const p = x && x.me ? faceOfMe() : faceOfPl(x, o && o.age, c); return h.replace('<div class="plh-kit">', `<div class="plh-face">${uiFace(p, 74)}</div><div class="plh-kit">`); } catch (e) { return h; } }; }
if (typeof coachCard === 'function') { const _cc = coachCard; coachCard = function (id) {
  const h = _cc.apply(this, arguments);
  try { const z = typeof coachById === 'function' ? coachById(id) : null; if (!z) return h; const c = z.cl >= 0 ? club(z.cl) : null;
    return `<div class="face-row">${uiFace({ seed: 'c' + z.id + z.name, age: Math.floor(ageAtNato(z.nato)), naz: c && c.nat ? c.nat : 'ITA', wear: c && c.tier <= 1 && crestHash('g' + z.id) % 2 ? 'giacca' : 'tuta', col: c && c.col ? c.col[0] : '#3a4256', col2: c && c.col ? c.col[1] : null }, 64)}<div><b>${esc(z.name)}</b><div class="mute" style="font-size:.85rem">allenatore</div></div></div>` + h; } catch (e) { return h; } }; }
if (typeof vitaPage === 'function') { const _vp = vitaPage; vitaPage = function () {
  let h = _vp.apply(this, arguments);
  try { const v = VF(), map = {}, wm = {}; pnSync();
    v.fam.gen.concat(v.fam.fr).forEach(p => { map[p.n + ' ' + p.c] = uiFace(faceOfPerson(p, p.r), 30); wm[p.n + ' ' + p.c] = 'v:' + p.id; });
    v.amici.forEach(a => { map[a.n + ' ' + a.c] = uiFace(faceOfPerson(a), 30); });
    v.figli.forEach(f => { map['F:' + f.n] = uiFace(faceOfPerson({ n: f.n, b: f.b, g: f.g }, 'figlio'), 30); wm[f.n] = 'k:' + f.n; });
    // famiglia: «<b>Madre</b><br>Nome Cognome»; amici: «<b>Nome Cognome</b>»
    h = h.replace(/<td><b>([^<]+)<\/b><br>([^<]+)((?:<br><span class="mute"[^>]*>(?:(?!<\/td>).)*)?)<\/td>/g, (m0, r, n, con) => { const k = map[n.trim()] || map['F:' + n.trim()]; return k ? `<td><div class="face-cell">${k}<div><b>${r}</b><br>${wm[n.trim()] ? `<a class="lnk" data-pn="${wm[n.trim()]}">${n}</a>` : n}${con}</div></div></td>` : m0; });
    h = h.replace(/<td><b>([^<]+)<\/b><br><span class="mute"/g, (m0, n) => { const k = map[n.trim()]; return k ? `<td><div class="face-cell">${k}<div><b>${n}</b></div></div><span class="mute"` : m0; });
    if (v.partner) { const pa = v.partner; const fc = uiFace(pnLoveFace(pa, (pa.eta || 30) + (pa.since != null ? vitaAge(pa.since) : 0)), 56);
      h = h.replace('<div class="face-row love-h">', '<div class="face-row love-h">' + fc); }
  } catch (e) { }
  return h; }; }

/* ---------- chip e pulsanti ---------- */
// tono: ok, warn, bad, gold, info (o vuoto)
function uiChip(t, tone, title) { return `<span class="chip${tone ? ' ' + tone : ''}"${title ? ` title="${esc(title)}"` : ''}>${esc(t)}</span>`; }
// kind: pri, ok, danger (irreversibile), ghost; cost: un importo scritto dentro al pulsante
function uiBtn(t, o) { o = o || {}; const at = Object.entries(o.data || {}).map(([k, v]) => ` data-${k}="${esc(String(v))}"`).join('');
  return `<button class="${o.kind || ''}${o.cost ? ' has-cost' : ''}"${at}${o.dis ? ' disabled' : ''}${o.title ? ` title="${esc(o.title)}"` : ''}>${o.icon && typeof uiIcon === 'function' ? uiIcon(o.icon) + ' ' : ''}${esc(t)}${o.cost ? `<span class="cost">${eur(o.cost)}</span>` : ''}</button>`; }
