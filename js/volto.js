/* GPverse · Novanta — il volto (V.0.94.0)
   Un volto disegnato per ogni persona: sempre la stessa per la stessa persona (nasce dal nome), coerente con l'età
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
// Vestiti: maglia del club (kit), tuta o giacca per chi allena e dirige, maglioni diversi per amici e parenti.
const F_WEAR = ['#5b6b8c', '#7a4b52', '#4d6b57', '#8a7350', '#5d527a', '#3f6673', '#80604f', '#6b7280'];
const F_EYE = ['#3b2414', '#5a3a1e', '#6d5a2c', '#4f6b45', '#4a7391', '#6a8796'];
const FACE_CACHE = new Map();
function fClothes(p, r2, id, col, f, kid) {
  const k = p.kit, sh = `M5 65C6 54 13 50.5 24 48.5Q32 53 40 48.5C51 50.5 58 54 59 65Z`;
  const fold = `<path d="M15 65Q15 58 13 54M49 65Q49 58 51 54" stroke="#000" stroke-opacity=".22" stroke-width="1" fill="none"/>`;
  if (p.wear === 'giacca') {   // giacca, camicia e cravatta nel colore del club
    const j = fPick(r2, ['#1c2233', '#23262e', '#2d3142', '#33291f']), tie = p.col || fPick(r2, ['#7a1f3d', '#1f3f7a', '#3d3d46']);
    return `<path d="${sh}" fill="${j}"/><path d="M25 48L32 62 39 48Z" fill="#eef0f4"/>${f ? '' : `<path d="M30.4 53h3.2l-.7 2.4L34.6 65h-5.2l1.7-9.6Z" fill="${tie}" stroke="#0004" stroke-width=".4"/>`}<path d="M24 48.3L20.5 54l3.6 1.3L29.5 65M40 48.3L43.5 54l-3.6 1.3L34.5 65" fill="${fMix(j, '#ffffff', 0.12)}" stroke="#0006" stroke-width=".6"/>${fold}`;
  }
  if (p.wear === 'tuta') {   // tuta con la cerniera e la riga sulle spalle
    const b = p.col || '#2d3852', s = p.col2 && p.col2 !== b ? p.col2 : '#e8eaf0';
    return `<path d="${sh}" fill="${b}"/><path d="M9 56C12 52.6 17 51 23 50M55 56C52 52.6 47 51 41 50" stroke="${s}" stroke-width="1.8" fill="none"/><path d="M24 46.5Q32 53 40 46.5L41.5 52 32 56.5 22.5 52Z" fill="${fMix(b, '#000000', 0.25)}"/><path d="M32 55v10" stroke="${s}" stroke-width="1"/>${fold}`;
  }
  if (k) {   // la maglia della squadra
    let g = `<path d="${sh}" fill="${k.b}"/>`, in_ = '';
    if (k.p === 'strisce') in_ = [14, 26, 38, 50].map(x => `<rect x="${x - 3}" y="46" width="6" height="20" fill="${k.s}"/>`).join('');
    if (k.p === 'righine') in_ = [12, 20, 28, 36, 44, 52].map(x => `<rect x="${x - 0.6}" y="46" width="1.2" height="20" fill="${k.s}"/>`).join('');
    if (k.p === 'bande' || k.p === 'fascia') in_ = `<rect y="58" width="64" height="5" fill="${k.s}"/>`;
    if (k.p === 'meta') in_ = `<rect x="32" y="46" width="32" height="20" fill="${k.s}"/>`;
    if (k.p === 'diagonale') in_ = `<path d="M44 46h9L31 66h-9Z" fill="${k.s}"/>`;
    if (k.p === 'maniche') in_ = `<path d="M0 46h15v20H0ZM49 46h15v20H49Z" fill="${k.s}"/>`;
    if (in_) g += `<clipPath id="${id}m"><path d="${sh}"/></clipPath><g clip-path="url(#${id}m)">${in_}</g>`;
    const cc = colDistF(k.s, k.b) < 60 ? '#ffffff' : k.s;
    g += k.cl === 'v' ? `<path d="M23.5 48.6L32 57.5 40.5 48.6" fill="none" stroke="${cc}" stroke-width="2"/>` : k.cl === 'polo' ? `<path d="M23.5 47.5L32 52.5 40.5 47.5 42 51.5 35 56 32 52.8 29 56 22 51.5Z" fill="${cc}" stroke="#0005" stroke-width=".6"/>` : `<path d="M23.5 48.6Q32 54.6 40.5 48.6" fill="none" stroke="${cc}" stroke-width="2.2"/>`;
    return g + fold;
  }
  const w = p.col || fPick(r2, F_WEAR), d = fMix(w, '#000000', 0.25), t = r2();
  return `<path d="${sh}" fill="${w}"/>` + (t < 0.35 && !kid ? `<path d="M24 47.5L32 55 40 47.5 42 52 35 57.5 32 54.5 29 57.5 22 52Z" fill="${fMix(w, '#ffffff', 0.3)}" stroke="#0004" stroke-width=".5"/>` : t < 0.6 ? `<path d="M22.5 47Q32 56.5 41.5 47L43 52.5Q32 59.5 21 52.5Z" fill="${d}"/>` : `<path d="M23.5 48.6Q32 55 40.5 48.6" fill="none" stroke="${d}" stroke-width="2"/>`) + fold;
}
function colDistF(a, b) { const m = h => { h = String(h || '#888888').replace('#', ''); if (h.length === 3) h = h.split('').map(x => x + x).join(''); const n = parseInt(h, 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; }; const x = m(a), y = m(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); }
// p: { seed, age, g ('m'|'f'), naz, col, col2 (colori), kit (maglia di clubKits), wear ('tuta'|'giacca'), mood }
function uiFace(p, size, opt) {
  p = p || {}; size = size || 56; opt = opt || {};
  const age = p.age == null ? 26 : p.age, mood = p.mood == null ? 1 : p.mood < 35 ? 0 : p.mood > 75 ? 2 : 1;
  const key = [p.seed, age, p.g, p.naz, p.col, p.wear, p.kit ? p.kit.b + p.kit.s + p.kit.p + p.kit.cl : '', mood, opt.bg].join('|');
  let body = FACE_CACHE.get(key);
  if (!body) { body = faceBody(p, age, mood, opt, 'f' + fHash(key).toString(36)); if (FACE_CACHE.size > 400) FACE_CACHE.clear(); FACE_CACHE.set(key, body); }
  return `<svg class="face" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">${body}</svg>`;
}
function faceBody(p, age, mood, opt, id) {
  // r decide carnagione e capelli come nella V.0.94.0 (chi c'era già resta riconoscibile), r2 i lineamenti nuovi
  const r = fRng(fHash(p.seed || 'x')), r2 = fRng(fHash('v2|' + (p.seed || 'x'))), f = p.g === 'f', kid = age < 13, teen = age >= 13 && age < 18;
  for (let i = 0; i < 4; i++) r2();
  const tone = clamp(fTone(p.naz || 'ITA', r), 0, 6), skin = F_SKIN[tone];
  let hairI = tone >= 4 ? (r() < 0.9 ? 0 : 1) : tone >= 2 ? Math.floor(r() * 3) : Math.floor(r() * 7); if (hairI === 6 && r() < 0.6) hairI = 3;
  let hair = F_HAIR[hairI];
  const greyK = age < 34 ? 0 : clamp((age - 34) / 30 + (r() - 0.5) * 0.4, 0, 1);
  if (greyK > 0.15) hair = fMix(hair, age > 62 ? '#e8e6e1' : '#b9b6b0', greyK);
  const N = v => (+v).toFixed(1), dark = '#2a1210', sh1 = fMix(skin, dark, tone > 4 ? 0.3 : 0.17), sh2 = fMix(skin, dark, 0.38), lite = fMix(skin, '#ffffff', 0.22), hd = fMix(hair, '#000000', 0.35), hl = fMix(hair, '#ffffff', 0.16);
  // testa: larghezza, mandibola e mento diversi per ognuno
  const w = kid ? 12.8 + r2() : (f ? 10.8 : 11.6) + r2() * 1.9, up = kid ? 14.5 : 15, dn = kid ? 13 : (f ? 14.2 : 14.6) + r2() * 2.4, cy = kid ? 30 : 28.5, top = cy - up, bt = cy + dn, L = 32 - w, R = 32 + w;
  const jaw = w * (kid ? 0.72 : f ? 0.62 + r2() * 0.12 : 0.68 + r2() * 0.2), chin = kid ? 3.5 : f ? 2.6 + r2() * 1.4 : 3 + r2() * 3.4, jy = bt - (kid ? 4.6 : 4.4 + r2() * 1.6);
  const right = `C${N(32 + w * 0.62)} ${N(top)} ${N(R)} ${N(top + 5)} ${N(R)} ${N(cy - 1)}C${N(R)} ${N(cy + 6)} ${N(32 + jaw + 1.4)} ${N(jy - 2)} ${N(32 + jaw)} ${N(jy)}C${N(32 + jaw - 1.6)} ${N(bt - 1.2)} ${N(32 + chin)} ${N(bt)} 32 ${N(bt)}`;
  const head = `M32 ${N(top)}${right}C${N(32 - chin)} ${N(bt)} ${N(32 - jaw + 1.6)} ${N(bt - 1.2)} ${N(32 - jaw)} ${N(jy)}C${N(32 - jaw - 1.4)} ${N(jy - 2)} ${N(L)} ${N(cy + 6)} ${N(L)} ${N(cy - 1)}C${N(L)} ${N(top + 5)} ${N(32 - w * 0.62)} ${N(top)} 32 ${N(top)}Z`;
  // acconciatura: quelle di prima più altre
  const curly = tone >= 4 ? r() < 0.75 : r() < 0.18, u = r2(), old = age > 42 && r2() < (age - 40) / 38;
  const long = !kid && age < 48;
  const st = f ? (kid ? fPick(r2, ['coda', 'lunghi', 'caschetto', 'trecce']) : age > 60 ? fPick(r2, ['corti', 'caschetto', 'chignon']) : curly ? fPick(r2, ['riccilunghi', 'chignon', 'coda']) : fPick(r2, ['lunghi', 'lunghi', 'coda', 'chignon', 'caschetto', 'frangia', 'corti']))
    : old ? (u < 0.4 ? 'calvo' : 'stempiato') : curly ? (kid ? 'ricci' : fPick(r2, tone >= 4 ? ['ricci', 'rasato', 'altoricci', 'trecce', 'afro', 'sfumato'] : ['ricci', 'altoricci', 'ricci']))
      : kid ? fPick(r2, ['corto', 'frangetta', 'spettinato', 'riga']) : fPick(r2, long ? ['corto', 'riga', 'rasato', 'ciuffo', 'frangetta', 'spettinato', 'sfumato', 'indietro', 'medi'] : ['corto', 'riga', 'rasato', 'indietro', 'ciuffo']);
  const bg = opt.bg || '#262c3b', bg2 = fMix(bg, '#ffffff', 0.16), hb = N(cy - 2), tx = r2() * 1.6 - 0.8;   // tx: il viso appena girato
  let h = `<defs><clipPath id="${id}"><circle cx="32" cy="32" r="32"/></clipPath><radialGradient id="${id}b" cx=".5" cy=".35" r=".75"><stop offset="0" stop-color="${bg2}"/><stop offset="1" stop-color="${bg}"/></radialGradient></defs><g clip-path="url(#${id})"><rect width="64" height="64" fill="url(#${id}b)"/>`;
  // capelli dietro la testa
  if (st === 'lunghi' || st === 'frangia') h += `<path d="M32 ${N(top - 3)}C${N(R + 5)} ${N(top - 3)} ${N(R + 4)} ${N(cy)} ${N(R + 4.5)} ${N(bt + 9)}L${N(L - 4.5)} ${N(bt + 9)}C${N(L - 4)} ${N(cy)} ${N(L - 5)} ${N(top - 3)} 32 ${N(top - 3)}Z" fill="${hd}"/>`;
  if (st === 'medi') h += `<path d="M32 ${N(top - 3)}C${N(R + 4)} ${N(top - 3)} ${N(R + 3.5)} ${N(cy)} ${N(R + 1.5)} ${N(bt - 1)}L${N(L - 1.5)} ${N(bt - 1)}C${N(L - 3.5)} ${N(cy)} ${N(L - 4)} ${N(top - 3)} 32 ${N(top - 3)}Z" fill="${hd}"/>`;
  if (st === 'caschetto') h += `<path d="M32 ${N(top - 3)}C${N(R + 6)} ${N(top - 3)} ${N(R + 5)} ${N(cy + 4)} ${N(R + 2.5)} ${N(bt - 2)}L${N(L - 2.5)} ${N(bt - 2)}C${N(L - 5)} ${N(cy + 4)} ${N(L - 6)} ${N(top - 3)} 32 ${N(top - 3)}Z" fill="${hd}"/>`;
  if (st === 'coda') h += `<path d="M${N(R - 3)} ${N(top + 3)}C${N(R + 9)} ${N(top + 3)} ${N(R + 8)} ${N(cy + 9)} ${N(R + 3)} ${N(bt + 3)}C${N(R + 4)} ${N(cy + 6)} ${N(R + 1)} ${N(cy)} ${N(R - 3)} ${N(top + 3)}Z" fill="${hd}"/>`;
  if (st === 'chignon') h += `<circle cx="32" cy="${N(top - 3.6)}" r="5.2" fill="${hd}"/><circle cx="31" cy="${N(top - 4.4)}" r="3" fill="${hair}"/>`;
  const blobs = (n, rad, ex, a0) => { let s = ''; for (let i = 0; i < n; i++) { const a = Math.PI * (a0 + i * (1 - 2 * a0) / (n - 1)); s += `<circle cx="${N(32 - Math.cos(a) * (w + ex))}" cy="${N(cy - 2 - Math.sin(a) * (up + ex * 0.7))}" r="${N(rad + (i % 2) * 0.6)}"/>`; } return s; };
  if (st === 'afro') h += `<ellipse cx="32" cy="${N(cy - 5)}" rx="${N(w + 6)}" ry="${N(up + 3.5)}" fill="${hair}"/><g fill="${hair}">${blobs(11, 3, 5, 0)}</g>`;
  if (st === 'riccilunghi') h += `<g fill="${hd}">${blobs(11, 5, 2.5, 0)}${[0, 1, 2, 3].map(i => `<circle cx="${N(L - 2.5)}" cy="${N(cy + 2 + i * 5)}" r="4.8"/><circle cx="${N(R + 2.5)}" cy="${N(cy + 2 + i * 5)}" r="4.8"/>`).join('')}</g>`;
  // collo e vestiti
  const nw = kid ? 4.6 : f ? 4.8 : 6 + r2() * 1.4;
  h += `<path d="M${N(32 - nw)} ${N(bt - 7)}V49Q32 55 ${N(32 + nw)} 49V${N(bt - 7)}Z" fill="${sh1}"/><path d="M${N(32 - nw)} ${N(bt - 4)}Q32 ${N(bt + 5)} ${N(32 + nw)} ${N(bt - 4)}V${N(bt - 7)}H${N(32 - nw)}Z" fill="${sh2}" opacity=".55"/>`;
  h += fClothes(p, r2, id, p.col, f, kid);
  // orecchie, testa, ombra di lato
  if (!(f && /lunghi|caschetto|frangia/.test(st))) h += `<g fill="${skin}"><ellipse cx="${N(L - 0.2)}" cy="${N(cy + 1.5)}" rx="2.3" ry="3.5"/><ellipse cx="${N(R + 0.2)}" cy="${N(cy + 1.5)}" rx="2.3" ry="3.5"/></g><path d="M${N(L - 1)} ${N(cy)}q1.6 1.4 .4 3.2M${N(R + 1)} ${N(cy)}q-1.6 1.4 -.4 3.2" stroke="${sh2}" stroke-width=".7" fill="none"/>`;
  h += `<path d="${head}" fill="${skin}"/><path d="M${N(32 + w * 0.4)} ${N(top + 0.8)}${right}C${N(32 + jaw * 0.75)} ${N(bt - 3)} ${N(R - 2.6)} ${N(cy + 3)} ${N(32 + w * 0.62)} ${N(cy - 6)}Z" fill="${sh1}" opacity=".6"/>`;
  // capelli rasati ai lati e barba stanno sotto ai lineamenti
  const beardR = f || age < 19 ? 1 : r2(), bk = beardR < 0.2 ? 'velo' : beardR < 0.36 ? 'piena' : beardR < 0.43 ? 'pizzo' : beardR < 0.47 ? 'baffi' : beardR < 0.51 && age < 60 ? 'lunga' : '';
  const ey = cy + (kid ? 1.8 : 0.4), my = ey + (kid ? 7 : 8.6) + (dn - 14) * 0.25, ny = ey + (kid ? 3.6 : 5);
  if (bk === 'velo' || bk === 'piena' || bk === 'lunga') { const lo = bk === 'lunga' ? 3 : bk === 'piena' ? 0.8 : 0;
    h += `<path d="M${N(L + 0.3)} ${N(cy + 1)}C${N(L + 0.2)} ${N(cy + 7)} ${N(32 - jaw - 1.2)} ${N(jy - 2)} ${N(32 - jaw - 0.2)} ${N(jy + 0.3)}C${N(32 - jaw + 1.6)} ${N(bt - 0.6 + lo)} ${N(32 - chin)} ${N(bt + lo)} 32 ${N(bt + lo)}C${N(32 + chin)} ${N(bt + lo)} ${N(32 + jaw - 1.6)} ${N(bt - 0.6 + lo)} ${N(32 + jaw + 0.2)} ${N(jy + 0.3)}C${N(32 + jaw + 1.2)} ${N(jy - 2)} ${N(R - 0.2)} ${N(cy + 7)} ${N(R - 0.3)} ${N(cy + 1)}C${N(R - 2)} ${N(cy + 6)} ${N(32 + 7)} ${N(my - 2.6)} ${N(32 + 4)} ${N(my - 2.4)}Q32 ${N(my - 3.2)} ${N(32 - 4)} ${N(my - 2.4)}C${N(32 - 7)} ${N(my - 2.6)} ${N(L + 2)} ${N(cy + 6)} ${N(L + 0.3)} ${N(cy + 1)}Z" fill="${bk === 'velo' ? fMix(hair, '#000000', 0.2) : hair}" opacity="${bk === 'velo' ? 0.3 : 0.94}"/>`; }
  if (bk === 'pizzo') h += `<path d="M27.6 ${N(my - 2)}Q32 ${N(my - 3.4)} 36.4 ${N(my - 2)}L36.6 ${N(my + 2)}Q35.6 ${N(bt + 0.6)} 32 ${N(bt + 0.6)}Q28.4 ${N(bt + 0.6)} 27.4 ${N(my + 2)}Z" fill="${hair}" opacity=".92"/>`;
  // lineamenti, spostati di poco: ognuno guarda da una parte
  const es = 4.4 + r2() * 0.9, eo = kid ? 1.9 : 1.25 + r2() * 0.55, ew = kid ? 2.3 : 2.1 + r2() * 0.4, tilt = r2() * 1.2 - 0.6, iris = F_EYE[tone >= 3 ? Math.floor(r2() * 2) : Math.floor(r2() * 6)];
  h += `<g transform="translate(${N(tx)} 0)">`;
  const eye = s => { const x = 32 + s * es, o = N(ey + s * tilt * 0 - tilt * 0.5), i = N(ey + tilt * 0.5); const xo = N(x + s * ew), xi = N(x - s * ew);
    return `<path d="M${xi} ${i}Q${N(x)} ${N(ey - eo * 1.7)} ${xo} ${o}Q${N(x)} ${N(ey + eo * 1.35)} ${xi} ${i}Z" fill="#f7f5f2"/><circle cx="${N(x)}" cy="${N(ey - 0.1)}" r="${N(Math.min(eo + 0.1, 1.55))}" fill="${iris}"/><circle cx="${N(x)}" cy="${N(ey - 0.1)}" r=".75" fill="#0d0a09"/><circle cx="${N(x - 0.5)}" cy="${N(ey - 0.6)}" r=".35" fill="#fff"/><path d="M${xi} ${i}Q${N(x)} ${N(ey - eo * 1.9)} ${xo} ${o}" fill="none" stroke="${f ? '#1a1110' : fMix(sh2, '#000000', 0.45)}" stroke-width="${f ? 1.1 : 0.85}" stroke-linecap="round"/>`; };
  h += eye(-1) + eye(1);
  const bw = f ? 0.9 : kid ? 1 : 1.25 + r2() * 0.8, by = ey - (kid ? 4.2 : 3.6) - r2() * 0.8, ba = mood === 0 ? -0.9 : r2() * 1.2 - 0.3, bc = greyK > 0.6 ? fMix(hair, '#55504a', 0.4) : fMix(hairI >= 4 ? fMix(hair, '#4a3018', 0.45) : hair, '#000000', 0.15);
  h += `<path d="M${N(32 - es + 2.4)} ${N(by + 0.3 - ba * 0.3)}Q${N(32 - es)} ${N(by - 1.2)} ${N(32 - es - 2.9)} ${N(by + ba + 0.4)}M${N(32 + es - 2.4)} ${N(by + 0.3 - ba * 0.3)}Q${N(32 + es)} ${N(by - 1.2)} ${N(32 + es + 2.9)} ${N(by + ba + 0.4)}" stroke="${bc}" stroke-width="${N(bw)}" fill="none" stroke-linecap="round"/>`;
  const nt = Math.floor(r2() * 4), nW = [1.5, 2, 2.5, 1.8][nt] + (kid ? -0.3 : 0);
  h += (kid ? '' : `<path d="M${N(32 + 0.7)} ${N(ey - 0.8)}Q${N(32 + (nt === 3 ? 2.6 : 1.6))} ${N(ny - 2)} ${N(32 + nW)} ${N(ny)}Q33 ${N(ny + 0.6)} 32.4 ${N(ny + 0.4)}Z" fill="${sh1}" opacity=".8"/>`) + `<path d="M${N(32 - nW)} ${N(ny - 0.2)}q.3 1 1.2 .6Q32 ${N(ny + 1.5)} ${N(32 + nW - 1.2)} ${N(ny + 0.4)}q.9 .4 1.2 -.6" stroke="${sh2}" stroke-width=".85" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (bk === 'baffi' || bk === 'piena' || bk === 'lunga' || bk === 'pizzo') h += `<path d="M32 ${N(my - 2.5)}Q29 ${N(my - 3.2)} 27 ${N(my - 0.2)}Q30 ${N(my - 1)} 32 ${N(my - 1.1)}Q34 ${N(my - 1)} 37 ${N(my - 0.2)}Q35 ${N(my - 3.2)} 32 ${N(my - 2.5)}Z" fill="${hair}"/>`;
  const lip = f ? fMix(skin, '#b03a42', 0.6) : fMix(skin, '#8c3a34', 0.5), mt = mood === 0 ? 3 : mood === 2 ? (r2() < 0.6 ? 1 : 0) : Math.floor(r2() * (kid ? 3 : 3.4)), mw = 3 + r2() * 0.9;
  h += mt === 1 ? `<path d="M${N(32 - mw)} ${N(my - 0.3)}Q32 ${N(my + 0.6)} ${N(32 + mw)} ${N(my - 0.3)}Q32 ${N(my + 4)} ${N(32 - mw)} ${N(my - 0.3)}Z" fill="#fbf8f4" stroke="${fMix(lip, '#000000', 0.35)}" stroke-width=".7" stroke-linejoin="round"/>`
    : `<path d="M${N(32 - mw)} ${N(my + (mt === 2 ? 0.3 : 0))}Q32 ${N(my + [1.9, 0, 0.7, -1.3][mt])} ${N(32 + mw)} ${N(my - (mt === 2 ? 0.7 : 0))}" stroke="${fMix(lip, '#000000', 0.3)}" stroke-width="${f ? 1.3 : 1.05}" fill="none" stroke-linecap="round"/><path d="M${N(32 - mw * 0.5)} ${N(my + 1.9)}Q32 ${N(my + 2.8)} ${N(32 + mw * 0.5)} ${N(my + 1.9)}" stroke="${lip}" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".7"/>`;
  if (kid || (teen && r2() < 0.4) || f) h += `<g fill="#e0605a" opacity="${kid ? 0.22 : 0.14}"><ellipse cx="${N(32 - es - 2)}" cy="${N(ny + 0.4)}" rx="2.4" ry="1.5"/><ellipse cx="${N(32 + es + 2)}" cy="${N(ny + 0.4)}" rx="2.4" ry="1.5"/></g>`;
  if (tone < 2 && r2() < (hairI === 6 ? 0.8 : 0.1)) h += `<g fill="${sh2}" opacity=".6">${[[-6, 0], [-4.6, 1.2], [-7.2, 1.4], [6, 0], [4.6, 1.2], [7.2, 1.4]].map(([x, y]) => `<circle cx="${N(32 + x)}" cy="${N(ny - 1 + y)}" r=".38"/>`).join('')}</g>`;
  if (age > 38) h += `<g stroke="${sh2}" fill="none" stroke-linecap="round" stroke-width=".65" opacity="${N(clamp((age - 32) / 34, 0.25, 0.9))}"><path d="M${N(32 - 4.6)} ${N(ny)}Q${N(32 - 6)} ${N(my - 2)} ${N(32 - 5)} ${N(my)}M${N(32 + 4.6)} ${N(ny)}Q${N(32 + 6)} ${N(my - 2)} ${N(32 + 5)} ${N(my)}"/>${age > 48 ? `<path d="M${N(32 - es - 1.8)} ${N(ey + 2.4)}q1.8 1 3.4 .2M${N(32 + es + 1.8)} ${N(ey + 2.4)}q-1.8 1 -3.4 .2M27.5 ${N(top + 7)}q4.5 -1 9 0"/>` : ''}${age > 60 ? `<path d="M28.5 ${N(top + 5)}q3.5 -.8 7 0"/>` : ''}</g>`;
  if (age > 30 && r2() < (age > 50 ? 0.32 : 0.12)) h += `<g stroke="#1c2028" stroke-width=".95" fill="#ffffff" fill-opacity=".1"><rect x="${N(32 - es - 3.4)}" y="${N(ey - 2.7)}" width="6.6" height="5.6" rx="${r2() < 0.5 ? 2.7 : 1.5}"/><rect x="${N(32 + es - 3.2)}" y="${N(ey - 2.7)}" width="6.6" height="5.6" rx="2"/><path d="M${N(32 - es + 3.2)} ${N(ey - 0.8)}Q32 ${N(ey - 1.6)} ${N(32 + es - 3.2)} ${N(ey - 0.8)}" fill="none"/></g>`;
  h += '</g>';
  // capelli davanti: C calotta fino all'attaccatura hl0
  const cap = (up2, line, side) => `M${N(L - 0.5)} ${N(cy + (side || 0))}C${N(L - 1.8)} ${N(top + 3)} ${N(32 - w * 0.6)} ${N(top - up2)} 32 ${N(top - up2)}C${N(32 + w * 0.6)} ${N(top - up2)} ${N(R + 1.8)} ${N(top + 3)} ${N(R + 0.5)} ${N(cy + (side || 0))}${line}Z`;
  const fade = `<path d="${cap(0.3, `C${N(R - 0.8)} ${N(top + 7)} ${N(R - 3)} ${N(top + 5)} 32 ${N(top + 4.6)}C${N(L + 3)} ${N(top + 5)} ${N(L + 0.8)} ${N(top + 7)} ${N(L - 0.5)} ${N(cy)}`)}" fill="${hair}" opacity=".5"/>`;
  const shine = d => `<path d="${d}" stroke="${hl}" stroke-width="1" fill="none" stroke-linecap="round" opacity=".75"/>`;
  const line0 = `L${N(R - 1.4)} ${N(top + 8)}Q${N(R - 4)} ${N(top + 4.8)} 32 ${N(top + 4.8)}Q${N(L + 4)} ${N(top + 4.8)} ${N(L + 1.4)} ${N(top + 8)}`;
  if (st === 'corto') h += `<path d="${cap(1.6, line0)}" fill="${hair}"/>` + shine(`M${N(L + 3)} ${N(top + 3)}Q28 ${N(top - 0.4)} 33 ${N(top)}`);
  else if (st === 'corti') h += `<path d="${cap(2.6, `L${N(R - 0.6)} ${N(top + 9)}Q${N(R - 5)} ${N(top + 5)} 27 ${N(top + 3.6)}Q${N(L + 3)} ${N(top + 6)} ${N(L + 1)} ${N(cy + 1)}`, 2)}" fill="${hair}"/>` + shine(`M28 ${N(top + 1)}Q34 ${N(top)} ${N(R - 3)} ${N(top + 4)}`);
  else if (st === 'riga') h += `<path d="${cap(2.4, `L${N(R - 1.2)} ${N(top + 8)}Q${N(R - 4)} ${N(top + 5.4)} 26 ${N(top + 3.4)}Q${N(L + 3)} ${N(top + 5)} ${N(L + 1.2)} ${N(top + 8.5)}`)}" fill="${hair}"/><path d="M26 ${N(top + 3.4)}Q26.4 ${N(top)} 28 ${N(top - 1.6)}" stroke="${hd}" stroke-width=".8" fill="none"/>` + shine(`M29 ${N(top + 0.6)}Q36 ${N(top + 0.4)} ${N(R - 2)} ${N(top + 5)}`);
  else if (st === 'rasato') h += `<path d="${cap(0.5, line0)}" fill="${hair}" opacity=".62"/>`;
  else if (st === 'sfumato') h += fade + `<path d="M${N(L + 1)} ${N(top + 5)}C${N(L + 1)} ${N(top - 1)} 27 ${N(top - 2)} 32 ${N(top - 2)}S${N(R - 1)} ${N(top - 1)} ${N(R - 1)} ${N(top + 5)}Q32 ${N(top + 3.4)} ${N(L + 1)} ${N(top + 5)}Z" fill="${hair}"/>`;
  else if (st === 'ciuffo') h += fade + `<path d="M${N(L + 0.8)} ${N(top + 6)}C${N(L)} ${N(top - 2)} 27 ${N(top - 6)} 35 ${N(top - 5)}C${N(R + 1)} ${N(top - 4)} ${N(R + 0.5)} ${N(top + 2)} ${N(R - 1)} ${N(top + 6)}Q34 ${N(top + 1.4)} ${N(L + 0.8)} ${N(top + 6)}Z" fill="${hair}"/>` + shine(`M${N(L + 4)} ${N(top + 1)}Q28 ${N(top - 3.6)} 35 ${N(top - 3)}M31 ${N(top + 0.6)}Q34 ${N(top - 1.2)} ${N(R - 3)} ${N(top + 0.6)}`);
  else if (st === 'indietro') h += `<path d="${cap(3, `L${N(R - 1)} ${N(top + 7)}Q${N(R - 3)} ${N(top + 3.2)} 32 ${N(top + 2.8)}Q${N(L + 3)} ${N(top + 3.2)} ${N(L + 1)} ${N(top + 7)}`)}" fill="${hair}"/>` + shine(`M27 ${N(top + 2)}Q27 ${N(top - 1)} 29 ${N(top - 2)}M32 ${N(top + 1.8)}V${N(top - 1.8)}M37 ${N(top + 2)}Q37 ${N(top - 1)} 35 ${N(top - 2)}`);
  else if (st === 'frangetta') h += `<path d="${cap(2.4, `L${N(R - 0.6)} ${N(top + 9)}L${N(R - 3)} ${N(top + 7.4)}L${N(R - 5)} ${N(top + 8.6)}L34 ${N(top + 7.4)}L31 ${N(top + 8.8)}L28 ${N(top + 7.4)}L${N(L + 4)} ${N(top + 8.6)}L${N(L + 0.6)} ${N(top + 9.4)}`)}" fill="${hair}"/>` + shine(`M27 ${N(top + 0.4)}Q24 ${N(top + 2)} ${N(L + 3)} ${N(top + 5)}M34 ${N(top)}V${N(top + 4)}`);
  else if (st === 'spettinato') h += `<path d="M${N(L - 0.5)} ${N(cy)}L${N(L - 2.4)} ${N(top + 6)}L${N(L)} ${N(top + 5)}L${N(L)} ${N(top - 0.5)}L${N(L + 4)} ${N(top + 0.6)}L27 ${N(top - 4)}L31 ${N(top - 1.6)}L36 ${N(top - 4.6)}L37.5 ${N(top - 1)}L${N(R)} ${N(top - 1.4)}L${N(R - 0.4)} ${N(top + 3.6)}L${N(R + 2.4)} ${N(top + 6)}L${N(R + 0.5)} ${N(cy)}L${N(R - 1.4)} ${N(top + 8)}L${N(R - 4)} ${N(top + 5)}L35 ${N(top + 7)}L31 ${N(top + 4.4)}L27 ${N(top + 7)}L${N(L + 3.4)} ${N(top + 5)}L${N(L + 1.4)} ${N(top + 8)}Z" fill="${hair}" stroke="${hair}" stroke-linejoin="round" stroke-width=".8"/>` + shine(`M28 ${N(top + 1)}L30 ${N(top - 0.6)}M34 ${N(top + 1)}L36 ${N(top - 1)}`);
  else if (st === 'medi') h += `<path d="${cap(3, `C${N(R)} ${N(top + 9)} 35 ${N(top + 7)} 32 ${N(top + 2.6)}C29 ${N(top + 7)} ${N(L)} ${N(top + 9)} ${N(L + 0.6)} ${N(cy + 6)}`, 6)}" fill="${hair}"/>` + shine(`M30 ${N(top)}Q25 ${N(top + 1)} ${N(L + 1)} ${N(top + 7)}`);
  else if (st === 'ricci') h += `<g fill="${hair}">${blobs(11, kid ? 3.6 : 3.4, 0, 0.02)}<path d="${cap(0.5, line0)}"/>${[25, 29, 33, 37].map((x, i) => `<circle cx="${x + 0.8}" cy="${N(top + 3 + (i % 2) * 0.8)}" r="3"/>`).join('')}</g><g fill="none" stroke="${hl}" stroke-width=".8" opacity=".7">${[25, 31, 37].map(x => `<path d="M${x - 1.4} ${N(top + 1)}q1.4 -2 2.8 0"/>`).join('')}</g>`;
  else if (st === 'altoricci') h += fade + `<g fill="${hair}">${[23.5, 27, 31, 35, 39, 41].map((x, i) => `<circle cx="${x}" cy="${N(top + 2 - (i % 2))}" r="3.2"/>`).join('')}${[25, 29, 33, 37].map((x, i) => `<circle cx="${x + 0.6}" cy="${N(top - 2.4 + (i % 2) * 0.6)}" r="3.3"/>`).join('')}</g><g fill="none" stroke="${hl}" stroke-width=".8" opacity=".6"><path d="M25 ${N(top - 2)}q1.4 -2 2.8 0M32 ${N(top - 2.6)}q1.4 -2 2.8 0M28.6 ${N(top + 1.6)}q1.4 -2 2.8 0M36 ${N(top + 1)}q1.4 -2 2.8 0"/></g>`;
  else if (st === 'afro') h += `<path d="${cap(1, `L${N(R - 1)} ${N(top + 8)}Q${N(R - 4)} ${N(top + 5.4)} 32 ${N(top + 5.2)}Q${N(L + 4)} ${N(top + 5.4)} ${N(L + 1)} ${N(top + 8)}`)}" fill="${hair}"/>`;
  else if (st === 'trecce') h += `<path d="${cap(1.2, line0)}" fill="${hair}"/><g stroke="${hl}" stroke-width=".8" fill="none" opacity=".8">${[-7, -3.5, 0, 3.5, 7].map(x => `<path d="M${N(32 + x)} ${N(top + 4.6 + Math.abs(x) * 0.2)}Q${N(32 + x * 0.9)} ${N(top + 1)} ${N(32 + x * 0.6)} ${N(top - 0.8)}"/>`).join('')}</g>` + (f ? `<g fill="${hair}">${[0, 1, 2, 3, 4].map(i => `<circle cx="${N(L - 1.5)}" cy="${N(cy + 4 + i * 3.6)}" r="2.2"/><circle cx="${N(R + 1.5)}" cy="${N(cy + 4 + i * 3.6)}" r="2.2"/>`).join('')}</g>` : '');
  else if (st === 'stempiato') h += `<path d="M${N(L - 0.5)} ${N(cy + 0.5)}C${N(L - 1.6)} ${N(top + 4)} ${N(L + 3)} ${N(top - 0.4)} 32 ${N(top - 0.6)}C${N(R - 3)} ${N(top - 0.4)} ${N(R + 1.6)} ${N(top + 4)} ${N(R + 0.5)} ${N(cy + 0.5)}L${N(R - 1.2)} ${N(top + 8)}C${N(R - 2)} ${N(top + 5)} ${N(R - 5)} ${N(top + 1.6)} 36 ${N(top + 2.6)}Q32 ${N(top + 4.6)} 28 ${N(top + 2.6)}C${N(L + 5)} ${N(top + 1.6)} ${N(L + 2)} ${N(top + 5)} ${N(L + 1.2)} ${N(top + 8)}Z" fill="${hair}"/>`;
  else if (st === 'calvo') h += `<path d="M${N(L - 0.5)} ${N(cy + 1)}Q${N(L - 1.4)} ${N(top + 8)} ${N(L + 1.4)} ${N(top + 6)}Q${N(L + 1.6)} ${N(cy - 3)} ${N(L + 1.2)} ${N(cy - 1)}ZM${N(R + 0.5)} ${N(cy + 1)}Q${N(R + 1.4)} ${N(top + 8)} ${N(R - 1.4)} ${N(top + 6)}Q${N(R - 1.6)} ${N(cy - 3)} ${N(R - 1.2)} ${N(cy - 1)}Z" fill="${hair}"/><ellipse cx="28" cy="${N(top + 4)}" rx="4" ry="1.8" fill="${lite}" opacity=".6" transform="rotate(-16 28 ${N(top + 4)})"/>`;
  else if (st === 'frangia' || st === 'caschetto') h += `<path d="${cap(3, `L${N(R - 0.4)} ${N(cy + 6)}Q${N(R - 1)} ${N(top + 9)} ${N(R - 2.4)} ${N(top + 8)}Q32 ${N(top + 6)} ${N(L + 2.4)} ${N(top + 8)}Q${N(L + 1)} ${N(top + 9)} ${N(L + 0.4)} ${N(cy + 6)}`, 6)}" fill="${hair}"/>` + shine(`M${N(L + 3)} ${N(top + 5)}Q27 ${N(top)} 33 ${N(top)}`);
  else if (st === 'riccilunghi') h += `<g fill="${hair}">${blobs(9, 4, 0.6, 0.06)}</g><path d="${cap(1, line0)}" fill="${hair}"/>`;
  else if (st === 'lunghi') h += `<path d="${cap(3, `C${N(R)} ${N(top + 9)} 36 ${N(top + 8)} ${N(28 + r2() * 5)} ${N(top + 2.4)}C27 ${N(top + 7)} ${N(L)} ${N(top + 9)} ${N(L + 0.4)} ${N(cy + 9)}`, 9)}" fill="${hair}"/>` + shine(`M27 ${N(top + 0.6)}Q23 ${N(top + 2)} ${N(L + 0.6)} ${N(top + 9)}`);
  else h += `<path d="${cap(2, `Q${N(R - 2)} ${N(top + 5)} 32 ${N(top + 3.4)}Q${N(L + 2)} ${N(top + 5)} ${N(L + 0.4)} ${N(cy)}`)}" fill="${hair}"/>` + shine(`M${N(L + 3)} ${N(top + 4)}Q27 ${N(top)} 33 ${N(top)}`);   // coda e chignon
  return h + '</g>';
}
function fPick(r, l) { return l[Math.floor(r() * l.length)]; }
function fMix(a, b, k) { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), m = (s) => [(s >> 16) & 255, (s >> 8) & 255, s & 255];
  const A = m(pa), B = m(pb), c = A.map((v, i) => Math.round(v + (B[i] - v) * k)); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); }

// le persone del gioco come volti
function faceOfPl(x, age, c) { return { seed: (x.id != null ? 'p' + x.id : '') + (x.nome || '') + (x.cognome || ''), age: age != null ? age : (x.nato != null && typeof plEta === 'function' ? plEta(x) : x.eta), naz: x.naz || (c && c.nat) || 'ITA', g: 'm', col: null, kit: fKit(c, x.ruolo) }; }
// la maglia di casa del club (quella da portiere per i portieri)
function fKit(c, ruolo) { if (!c || !c.col || typeof clubKits !== 'function') return null; const k = clubKits(c); return ruolo === 'P' ? k.gk1 : k.home; }
// in campo la maglia, in panchina la tuta, in ufficio la giacca
function faceOfMe() { const p = S.player, id = typeof myClubNow === 'function' ? myClubNow() : null, c = id != null ? club(id) : null, job = S.mode === 'coach' ? 'tuta' : S.mode === 'exec' || S.mode === 'pres' ? 'giacca' : ''; return { seed: 'me' + (p.nome || '') + (p.cognome || '') + (p.nascita || ''), age: typeof ageNow === 'function' ? ageNow() : 25, naz: p.naz || 'ITA', g: p.g === 'f' || p.sesso === 'f' ? 'f' : 'm', col: job && c && c.col ? c.col[0] : null, col2: c && c.col ? c.col[1] : null, wear: job, kit: job ? null : fKit(c, p.ruolo), mood: p.morale }; }
const F_FEM = /^(madre|mamma|sorella|nonna|zia|cugina|moglie|compagna|fidanzata|figlia|suocera|cognata|nipote femmina)/i;
function faceOfPerson(o, rel) { const g = o.g || (rel && F_FEM.test(rel) ? 'f' : rel ? 'm' : 'm'); const age = o.nato != null && typeof vaAge === 'function' ? vaAge(o.nato) : o.b != null && typeof vitaAge === 'function' ? vitaAge(o.b) : o.eta; return { seed: 'v' + (o.n || '') + (o.c || '') + (o.id || ''), age, g, naz: 'ITA' }; }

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
