/* GPverse · Novanta — il volto (V.0.94.0)
   Una sagoma disegnata per ogni persona: sempre la stessa per la stessa persona (nasce dal nome), coerente con l'età
   (i bambini, i capelli che diventano grigi, le stempiature) e con la provenienza (carnagione e capelli scelti fra
   tonalità diverse, senza caricature). Usata nelle schede di giocatori e allenatori, nella tua scheda e nella Vita.
   Più i due aiutanti della grafica unica: uiChip (le etichette di stato) e uiBtn (i pulsanti, con «pericolo» e il
   costo scritto dentro). */

function fHash(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function fRng(seed) { let x = (seed >>> 0) || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
const F_SKIN = ['#f5d9c6', '#efc4a6', '#e3ad87', '#cc9068', '#ab6f4c', '#82543a', '#5e3b28'];
const F_HAIR = ['#1d1916', '#382a20', '#5a3b25', '#83562f', '#b48448', '#d6b277', '#9c3d22'];
// carnagione per provenienza: un intervallo, non un valore (le persone sono diverse dappertutto)
const F_TONE = {
  af: [3, 6, ['SEN', 'NGA', 'CIV', 'CMR', 'MLI', 'GHA', 'COD', 'BFA', 'RSA', 'CPV', 'GUI', 'ZAM', 'JAM', 'CAF']],
  nf: [1, 4, ['MAR', 'EGY', 'ALG', 'TUN', 'TUR', 'IRN', 'IRQ', 'JOR', 'UAE', 'KSA', 'QAT', 'ISR']],
  sa: [1, 5, ['BRA', 'COL', 'ECU', 'VEN', 'PAN', 'CRC', 'HON', 'MEX', 'PER', 'BOL', 'PAR', 'USA', 'CAN']],
  as: [0, 2, ['JPN', 'KOR', 'CHN', 'UZB', 'KAZ', 'AUS']],
  me: [0, 3, ['ITA', 'ESP', 'POR', 'GRE', 'ALB', 'MKD', 'MNE', 'KOS', 'CRO', 'BIH', 'SRB', 'CYP', 'MLT', 'ARG', 'URU', 'CHI', 'SMR', 'FRA', 'GEO', 'ARM', 'AZE']]
};
function fTone(naz, r) {
  for (const k in F_TONE) { const [a, b, l] = F_TONE[k]; if (l.includes(naz)) return a + Math.floor(r() * (b - a + 1)); }
  return r() < 0.88 ? Math.floor(r() * 2.2) : 2 + Math.floor(r() * 4);   // nord Europa e resto: per lo più chiari, ma non tutti
}
// p: { seed, age, g ('m'|'f'), naz, col (colore maglia) }
function uiFace(p, size, opt) {
  p = p || {}; size = size || 56; opt = opt || {};
  const r = fRng(fHash(p.seed || 'x')), age = p.age == null ? 26 : p.age, f = p.g === 'f', kid = age < 13;
  const tone = clamp(fTone(p.naz || 'ITA', r), 0, 6), skin = F_SKIN[tone];
  let hairI = tone >= 4 ? (r() < 0.9 ? 0 : 1) : tone >= 2 ? Math.floor(r() * 3) : Math.floor(r() * 7); if (hairI === 6 && r() < 0.6) hairI = 3;
  let hair = F_HAIR[hairI];
  const greyK = age < 34 ? 0 : clamp((age - 34) / 30 + (r() - 0.5) * 0.4, 0, 1);
  if (greyK > 0.15) hair = fMix(hair, age > 62 ? '#e8e6e1' : '#b9b6b0', greyK);
  const rx = kid ? 13.5 : 11.4 + r() * 2.2, ry = kid ? 14.2 : 14 + r() * 1.6, cy = kid ? 28 : 27, L = 32 - rx, Rr = 32 + rx, top = cy - ry;
  const curly = tone >= 4 ? r() < 0.75 : r() < 0.18;
  let style = f ? (r() < 0.7 ? 'long' : r() < 0.5 ? 'bun' : 'short') : kid ? (curly ? 'curly' : 'short') : curly ? (r() < 0.5 ? 'curly' : 'buzz') : fPick(r, ['short', 'short', 'side', 'buzz', 'quiff']);
  if (!f && !kid && age > 42 && r() < (age - 40) / 35) style = r() < 0.35 ? 'bald' : 'recede';
  const col = p.col || '#3a4256', bg = opt.bg || '#262c3b';
  const beard = !f && age >= 19 && r() < 0.42, stub = beard && r() < 0.45, glasses = age > 30 && r() < 0.12;
  const id = 'f' + (fHash(p.seed || 'x') % 1e7);
  let h = `<svg class="face" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true"><defs><clipPath id="${id}"><circle cx="32" cy="32" r="32"/></clipPath></defs><g clip-path="url(#${id})">`;
  h += `<rect width="64" height="64" fill="${bg}"/>`;
  if (style === 'long' && f) h += `<path d="M${L - 3} ${cy} Q${L - 4} ${top - 2} 32 ${top - 3} Q${Rr + 4} ${top - 2} ${Rr + 3} ${cy} L${Rr + 4} ${cy + 18} L${L - 4} ${cy + 18}Z" fill="${hair}"/>`;
  h += `<path d="M6 64 Q9 ${kid ? 52 : 49} 32 ${kid ? 47 : 45} Q55 ${kid ? 52 : 49} 58 64Z" fill="${col}"/>`;
  h += `<rect x="${kid ? 27 : 26}" y="${cy + ry - 6}" width="${kid ? 10 : 12}" height="10" rx="3" fill="${fMix(skin, '#000', 0.12)}"/>`;
  h += `<ellipse cx="${L + 0.5}" cy="${cy + 2}" rx="2.2" ry="3.2" fill="${skin}"/><ellipse cx="${Rr - 0.5}" cy="${cy + 2}" rx="2.2" ry="3.2" fill="${skin}"/>`;
  h += `<ellipse cx="32" cy="${cy}" rx="${rx}" ry="${ry}" fill="${skin}"/>`;
  // capelli
  if (style === 'short' || style === 'side' || style === 'quiff') h += `<path d="M${L - 0.6} ${cy - 1} Q${L - 1} ${top - 1} 32 ${top - 1.5} Q${Rr + 1} ${top - 1} ${Rr + 0.6} ${cy - 1} Q${Rr - 1} ${top + 6} ${style === 'side' ? 26 : 32} ${top + 5} Q${L + 1} ${top + 6} ${L - 0.6} ${cy - 1}Z" fill="${hair}"/>` + (style === 'quiff' ? `<path d="M26 ${top + 1} Q33 ${top - 6} 40 ${top + 1} Q33 ${top - 1} 26 ${top + 1}Z" fill="${hair}"/>` : '');
  else if (style === 'buzz') h += `<path d="M${L} ${cy - 2} Q${L} ${top} 32 ${top - 0.5} Q${Rr} ${top} ${Rr} ${cy - 2} Q32 ${top + 4} ${L} ${cy - 2}Z" fill="${hair}" opacity=".75"/>`;
  else if (style === 'curly') { for (let i = 0; i < 9; i++) { const a = Math.PI * (0.05 + i * 0.9 / 8), x = 32 - Math.cos(a) * (rx + 0.5), y = cy - 3 - Math.sin(a) * (ry - 1); h += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(kid ? 4.2 : 4.6).toFixed(1)}" fill="${hair}"/>`; } }
  else if (style === 'recede') h += `<path d="M${L - 0.6} ${cy - 1} Q${L} ${top + 3} ${L + 5} ${top + 4} L${L + 3} ${cy - 3}Z M${Rr + 0.6} ${cy - 1} Q${Rr} ${top + 3} ${Rr - 5} ${top + 4} L${Rr - 3} ${cy - 3}Z" fill="${hair}"/>`;
  else if (style === 'bun') h += `<circle cx="32" cy="${top - 3}" r="5" fill="${hair}"/><path d="M${L - 0.6} ${cy - 1} Q${L - 1} ${top - 1} 32 ${top - 1.5} Q${Rr + 1} ${top - 1} ${Rr + 0.6} ${cy - 1} Q32 ${top + 4} ${L - 0.6} ${cy - 1}Z" fill="${hair}"/>`;
  else if (style === 'long') h += `<path d="M${L - 1} ${cy + 3} Q${L - 1} ${top - 1} 32 ${top - 1.5} Q${Rr + 1} ${top - 1} ${Rr + 1} ${cy + 3} Q${Rr - 2} ${top + 5} 32 ${top + 4} Q${L + 2} ${top + 5} ${L - 1} ${cy + 3}Z" fill="${hair}"/>`;
  // viso
  const ey = cy + 0.5, br = fMix(hair, '#000', 0.2);
  h += `<path d="M24.5 ${ey - 4} q3 -1.4 5.6 0 M34 ${ey - 4} q2.6 -1.4 5.6 0" stroke="${br}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  h += `<ellipse cx="27.4" cy="${ey}" rx="1.3" ry="1.5" fill="#1b1b1b"/><ellipse cx="36.6" cy="${ey}" rx="1.3" ry="1.5" fill="#1b1b1b"/>`;
  h += `<path d="M32 ${ey + 1} q-1.6 4.4 0.3 5" stroke="${fMix(skin, '#000', 0.28)}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
  if (beard) h += `<path d="M${L + 1.5} ${cy + 2} Q${L + 2} ${cy + ry} 32 ${cy + ry + 0.5} Q${Rr - 2} ${cy + ry} ${Rr - 1.5} ${cy + 2} Q${Rr - 3} ${cy + 9} 32 ${cy + 8} Q${L + 3} ${cy + 9} ${L + 1.5} ${cy + 2}Z" fill="${hair}" opacity="${stub ? 0.32 : 0.88}"/>`;
  h += `<path d="M28.3 ${ey + 8.5} q3.7 ${p.mood != null && p.mood < 35 ? -1.4 : 2.4} 7.4 0" stroke="${f ? '#a1403a' : fMix(skin, '#000', 0.4)}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  if (age > 45) h += `<path d="M26 ${top + 7} q6 -1 12 0" stroke="${fMix(skin, '#000', 0.18)}" stroke-width=".7" fill="none"/>`;
  if (glasses) h += `<g stroke="#20242c" stroke-width="1.1" fill="none"><rect x="23.2" y="${ey - 3.2}" width="8.2" height="6" rx="2.2"/><rect x="32.6" y="${ey - 3.2}" width="8.2" height="6" rx="2.2"/><path d="M31.4 ${ey - 0.6} h1.2"/></g>`;
  return h + '</g></svg>';
}
function fPick(r, l) { return l[Math.floor(r() * l.length)]; }
function fMix(a, b, k) { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), m = (s) => [(s >> 16) & 255, (s >> 8) & 255, s & 255];
  const A = m(pa), B = m(pb), c = A.map((v, i) => Math.round(v + (B[i] - v) * k)); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); }

// le persone del gioco come volti
function faceOfPl(x, age, c) { return { seed: (x.id != null ? 'p' + x.id : '') + (x.nome || '') + (x.cognome || ''), age: age != null ? age : (x.nato != null && typeof plEta === 'function' ? plEta(x) : x.eta), naz: x.naz || (c && c.nat) || 'ITA', g: 'm', col: c && c.col ? c.col[0] : null }; }
function faceOfMe() { const p = S.player; return { seed: 'me' + (p.nome || '') + (p.cognome || '') + (p.nascita || ''), age: typeof ageNow === 'function' ? ageNow() : 25, naz: p.naz || 'ITA', g: p.g === 'f' || p.sesso === 'f' ? 'f' : 'm', col: typeof myClub === 'function' && myClub() ? myClub().col[0] : null, mood: p.morale }; }
const F_FEM = /^(madre|mamma|sorella|nonna|zia|cugina|moglie|compagna|fidanzata|figlia|suocera|cognata|nipote femmina)/i;
function faceOfPerson(o, rel) { const g = o.g || (rel && F_FEM.test(rel) ? 'f' : rel ? 'm' : 'm'); const age = o.nato != null && typeof vaAge === 'function' ? vaAge(o.nato) : o.b != null && typeof vitaAge === 'function' ? vitaAge(o.b) : o.eta; return { seed: 'v' + (o.n || '') + (o.c || '') + (o.id || ''), age, g, naz: 'ITA' }; }

/* ---------- dove si vedono ---------- */
if (typeof plHero === 'function') { const _ph = plHero; plHero = function (x, c, o) {
  const h = _ph.apply(this, arguments);
  try { const p = x && x.me ? faceOfMe() : faceOfPl(x, o && o.age, c); return h.replace('<div class="plh-kit">', `<div class="plh-face">${uiFace(p, 74)}</div><div class="plh-kit">`); } catch (e) { return h; } }; }
if (typeof coachCard === 'function') { const _cc = coachCard; coachCard = function (id) {
  const h = _cc.apply(this, arguments);
  try { const z = typeof coachById === 'function' ? coachById(id) : null; if (!z) return h; const c = z.cl >= 0 ? club(z.cl) : null;
    return `<div class="face-row">${uiFace({ seed: 'c' + z.id + z.name, age: Math.floor(ageAtNato(z.nato)), naz: c && c.nat ? c.nat : 'ITA', col: c && c.col ? c.col[0] : '#3a4256' }, 64)}<div><b>${esc(z.name)}</b><div class="mute" style="font-size:.85rem">allenatore</div></div></div>` + h; } catch (e) { return h; } }; }
if (typeof vitaPage === 'function') { const _vp = vitaPage; vitaPage = function () {
  let h = _vp.apply(this, arguments);
  try { const v = VF(), map = {};
    v.fam.gen.concat(v.fam.fr).forEach(p => { map[p.n + ' ' + p.c] = uiFace(faceOfPerson(p, p.r), 30); });
    v.amici.forEach(a => { map[a.n + ' ' + a.c] = uiFace(faceOfPerson(a), 30); });
    v.figli.forEach(f => { map['F:' + f.n] = uiFace(faceOfPerson({ n: f.n, b: f.b, g: f.g }), 30); });
    // famiglia: «<b>Madre</b><br>Nome Cognome»; amici: «<b>Nome Cognome</b>»
    h = h.replace(/<td><b>([^<]+)<\/b><br>([^<]+)<\/td>/g, (m0, r, n) => { const k = map[n.trim()] || map['F:' + n.trim()]; return k ? `<td><div class="face-cell">${k}<div><b>${r}</b><br>${n}</div></div></td>` : m0; });
    h = h.replace(/<td><b>([^<]+)<\/b><br><span class="mute"/g, (m0, n) => { const k = map[n.trim()]; return k ? `<td><div class="face-cell">${k}<div><b>${n}</b></div></div><span class="mute"` : m0; });
    if (v.partner) { const pa = v.partner; const fc = uiFace({ seed: 'v' + pa.n + (pa.since || ''), age: (pa.eta || 30) + (typeof vitaAge === 'function' && pa.since != null ? vitaAge(pa.since) : 0), g: pa.g === 'm' ? 'm' : 'f', naz: 'ITA' }, 56);
      h = h.replace('<h3>Vita sentimentale</h3>', `<h3>Vita sentimentale</h3><div class="face-row">${fc}<div><b>${esc(pa.n)}</b></div></div>`); }
  } catch (e) { }
  return h; }; }

/* ---------- chip e pulsanti ---------- */
// tono: ok, warn, bad, gold, info (o vuoto)
function uiChip(t, tone, title) { return `<span class="chip${tone ? ' ' + tone : ''}"${title ? ` title="${esc(title)}"` : ''}>${esc(t)}</span>`; }
// kind: pri, ok, danger (irreversibile), ghost; cost: un importo scritto dentro al pulsante
function uiBtn(t, o) { o = o || {}; const at = Object.entries(o.data || {}).map(([k, v]) => ` data-${k}="${esc(String(v))}"`).join('');
  return `<button class="${o.kind || ''}${o.cost ? ' has-cost' : ''}"${at}${o.dis ? ' disabled' : ''}${o.title ? ` title="${esc(o.title)}"` : ''}>${o.icon && typeof uiIcon === 'function' ? uiIcon(o.icon) + ' ' : ''}${esc(t)}${o.cost ? `<span class="cost">${eur(o.cost)}</span>` : ''}</button>`; }
