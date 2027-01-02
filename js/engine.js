/* GPverse — Novanta — motore di gioco */
'use strict';

const GAME = { name: 'Novanta', tag: 'il calcio, una vita intera', version: 'V.0.181.0', saveKey: 'gpverse_gpcalcio_save' };
const SEASON_WEEKS = 52;     // settimana 1 = 1° settembre (calendario interno delle partite)
const JULY_W = 44;           // 1° luglio: inizia la stagione sportiva (contratti, prestiti, budget, intestazione)
const END_WEEK = 40;         // fine stagione (bilanci, promozioni)

let S = null;                // stato di gioco

/* ---------- utilità ---------- */
const R = Math.random;
const rnd = (a, b) => a + R() * (b - a);
const rint = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(R() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function gauss() { let u = 0, v = 0; while (!u) u = R(); while (!v) v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function interp(t, x) {
  if (x <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) if (x <= t[i][0]) { const [a, b] = t[i - 1], [c, d] = t[i]; return b + (d - b) * (x - a) / (c - a); }
  return t[t.length - 1][1];
}
function poisson(l) { let L = Math.exp(-l), k = 0, p = 1; do { k++; p *= R(); } while (p > L); return k - 1; }
const sig = x => 1 / (1 + Math.exp(-x));
function spread(a, b, n) { if (n <= 1) return [a]; const o = []; for (let i = 0; i < n; i++) o.push(Math.round(a + i * (b - a) / (n - 1))); return o; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- date ed età ---------- */
function seasonStart(season) { const d = new Date(season, 8, 1); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d; } // lunedì della settimana del 1° settembre
function weekDate(season, week) { const d = seasonStart(season); d.setDate(d.getDate() + (week - 1) * 7); return d; }
function curDate() { return weekDate(S.season, S.week); }
function fmtDate(d) { return d.toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }); }
function ageAt(birth, date) {
  const b = new Date(birth); let a = date.getFullYear() - b.getFullYear();
  if (date.getMonth() < b.getMonth() || (date.getMonth() === b.getMonth() && date.getDate() < b.getDate())) a--;
  return a;
}
function ageNow() { return ageAt(S.player.nascita, curDate()); }
function ageFloat() { return (curDate() - new Date(S.player.nascita)) / (365.25 * 864e5); }
function seasonLabel(s) { return s + '/' + String(s + 1).slice(2); }
function birthYear() { return new Date(S.player.nascita).getFullYear(); }

/* Categorie FIGC per anno di nascita (stagione 2026/27: Piccoli Amici nati 2020-22, ecc.) */
function youthCat(club) {
  const d = S.season - birthYear();
  if (club && club.nat && typeof fxYouthCat === 'function') return fxYouthCat(club, d);
  if (d <= 6) return { key: 'pa', name: 'Piccoli Amici', u: 'U6/U7', base: true, d };
  if (d <= 8) return { key: 'pc', name: 'Primi Calci', u: 'U8/U9', base: true, d };
  if (d <= 10) return { key: 'pu', name: 'Pulcini', u: 'U10/U11', base: true, d };
  if (d <= 12) return { key: 'es', name: 'Esordienti', u: 'U12/U13', base: true, d };
  if (d <= 14) return { key: 'gi', name: 'Giovanissimi', u: 'U14/U15', base: false, d };
  if (d <= 16) return { key: 'al', name: 'Allievi', u: 'U16/U17', base: false, d };
  if (d <= 19) return { key: 'ju', name: club && TIERS[club.tier].pro ? 'Primavera' : 'Juniores', u: club && TIERS[club.tier].pro ? 'U20' : 'U19', base: false, d };
  return null;
}
function yearsFromBirth() { return S.season - birthYear(); }

/* ---------- giocatore ---------- */
function ovrOf(attrs, role) {
  const w = ROLES[role].w; let s = 0, t = 0;
  for (const k in w) { s += w[k] * attrs[k]; t += w[k]; }
  return s / t * 5;
}
function ovr() { return ovrOf(S.player.attrs, S.player.ruolo); }

function makeAttrs(targetOvr, role) {
  const a = {}, w = ROLES[role].w, base = targetOvr / 5;
  for (const [k] of ATTRS) {
    let v = w[k] ? base + gauss() * 1.2 : base * 0.7 + gauss() * 1.2;
    if ((k === 'rif' || k === 'pre') && role !== 'P') v = base * 0.35 + R();
    a[k] = clamp(v, 1, 20);
  }
  // correggo per centrare il valore richiesto
  for (let i = 0; i < 6; i++) { const diff = targetOvr - ovrOf(a, role); for (const k in w) a[k] = clamp(a[k] + diff / 5, 1, 20); }
  return a;
}

function applyGrowth(d) {
  const p = S.player, w = ROLES[p.ruolo].w, f = S.wfocus || {};
  const fw = k => {
    let x = f[k] || 1;
    if (d < 0) x = FISICI.includes(k) ? 3 : (k === 'dec' || k === 'pos' ? 0.2 : 0.7); // col declino calano prima i fisici
    return x;
  };
  let num = 0, den = 0;
  for (const k in w) { num += w[k]; den += w[k] * fw(k); }
  const c = d * num / (5 * den);
  for (const [k] of ATTRS) {
    const factor = w[k] ? 1 : 0.55;
    if ((k === 'rif' || k === 'pre') && p.ruolo !== 'P' && d > 0) continue;
    p.attrs[k] = clamp(p.attrs[k] + c * fw(k) * factor, 1, 20);
  }
}

/* ---------- club ---------- */
const club = id => (id == null ? null : S.clubs[id]);
const myClub = () => club(S.player.clubId);
function proName(city) { return pick(['AC ', 'US ', 'FC ', 'SS ', 'Calcio ', 'AS ']) + city; }
function amaName(city) { return pick(['ASD ', 'Polisportiva ', 'Virtus ', 'Atletico ', 'Real ', 'Sporting ', 'Pro ', 'US ', 'GS ', 'Oratorio San ', 'Juventina ', 'Nuova ', 'Union ']) + city; }
function initials(name) {
  const w = name.replace(/^(ASD|AC|US|FC|SS|AS|GS|Calcio|Polisportiva|Oratorio San)\s+/, '').split(/\s+/);
  return (w[0][0] + (w[1] ? w[1][0] : (w[0][1] || ''))).toUpperCase();
}

// V.0.110.0: i nomi inventati non devono coincidere con quelli dei club veri (che altrimenti sparirebbero dalla loro categoria)
let AMA_REAL = null;
function amaReal(name) {
  if (!AMA_REAL) { AMA_REAL = new Set(); if (typeof AMA_CLUBS !== 'undefined') for (const t in AMA_CLUBS) AMA_CLUBS[t].forEach(r => AMA_REAL.add(r[0])); }
  return AMA_REAL.has(name);
}
function makeAmaClub(id, ti, used, real) {
  const t = TIERS[ti];
  let name, cityName, gir = 0, isReal = false;
  if (real) { [name, cityName] = real; gir = real[2] != null && real[2] >= 0 ? real[2] : 0; isReal = true; }
  else {
    let city, tries = 0;
    do { city = CITIES[rint(30, (typeof CITIES_BASE !== 'undefined' ? CITIES_BASE : CITIES.length) - 1)]; name = amaName(city[0]); tries++; } while ((used.has(name) || amaReal(name)) && tries < 50);
    if (used.has(name) || amaReal(name)) name += ' ' + rint(1910, 2015);
    cityName = city[0];
  }
  used.add(name);
  const cg = cityOf(cityName) || ['?', 50];
  const str = t.base + gauss() * 3;
  return { id, name, city: cityName, geo: cg[1] + rnd(-0.5, 0.5), lon: (LON[cityName] || 12) + rnd(-0.05, 0.05), tier: ti, girone: gir,
    str: Math.round(str * 10) / 10, youth: Math.round((str + gauss() * 4) * 10) / 10,
    col: pick(COLORI), founded: rint(1899, 1990), trophies: [], realAma: isReal || undefined };
}
// pesca i club reali di una categoria non ancora usati
function amaPool(ti, used) {
  const src = (typeof AMA_CLUBS !== 'undefined' && AMA_CLUBS[ti]) || [];
  return shuffle(src.filter(r => !used.has(r[0])));
}
function genWorld() {
  const clubs = [], used = new Set(); let spill = [];   // V.0.30.1: i club reali in più di una categoria scendono a quella sotto
  TIERS.forEach((t, ti) => {
    const n = t.gironi * t.size;
    if (t.pro && REAL_CLUBS[ti]) {                    // squadre reali con nome modificato
      REAL_CLUBS[ti].forEach(([name, city, c1, c2, str, gir]) => {
        const cg = cityOf(city) || ['?', 50];
        used.add(name);
        clubs.push({ id: clubs.length, name, city, geo: cg[1] + rnd(-0.3, 0.3), lon: (LON[city] || 12) + rnd(-0.03, 0.03), tier: ti, girone: gir || 0,
          str: Math.round((str + gauss() * 0.8) * 10) / 10, youth: Math.round((str + 2 + gauss() * 3) * 10) / 10,
          col: [c1, c2], founded: rint(1899, 1990), trophies: [], real: true });
      });
      return;
    }
    // dilettanti: prima i club reali (Serie D: tutti, con i gironi veri), poi nomi generati
    const pool = ti === 3 ? ((typeof AMA_CLUBS !== 'undefined' && AMA_CLUBS[3]) || []).filter(r => !used.has(r[0])) : shuffle(spill.filter(r => !used.has(r[0]))).concat(amaPool(ti, used));   // V.0.117.0: chi scende entra per primo, così nessuno scende di più di una categoria
    for (let k = 0; k < n; k++) clubs.push(makeAmaClub(clubs.length, ti, used, pool[k]));
    spill = ti >= 4 ? pool.slice(n).filter(r => r && !used.has(r[0])) : [];
  });
  return clubs;
}
// riempie le categorie se un salvataggio vecchio ha meno squadre di quelle previste ora
function fillWorld() {
  const used = new Set(S.clubs.map(c => c.name));
  let added = 0;
  TIERS.forEach((t, ti) => {
    if (t.pro) return;
    const need = t.gironi * t.size - itc().filter(c => c.tier === ti).length;
    if (need <= 0) return;
    const pool = amaPool(ti, used);
    for (let k = 0; k < need; k++) { S.clubs.push(makeAmaClub(S.clubs.length, ti, used, pool[k])); added++; }
  });
  // V.0.31.0: i salvataggi di prima ricevono migliaia di club in più nelle categorie basse: «solo risultati» (chi ha già la rosa la tiene)
  if (added > 500 && !S.lg) S.lg = { ITA: { 6: 'view', 7: 'view', 8: 'view' } };
  return added;
}
// V.0.31.0: gironi compatti come quelli veri: si divide l'Italia a metà (nord-sud o est-ovest, dove è più lunga) finché ogni parte è un girone
function geoSplit(list, g) {
  if (g <= 1 || list.length <= 1) return [list];
  const y = c => c.geo, x = c => ((c.lon || 12) - 12) * 9;   // geo: 0-100 da nord a sud (circa 10 km per punto); lon in gradi
  const span = f => { let a = Infinity, b = -Infinity; list.forEach(c => { const v = f(c); if (v < a) a = v; if (v > b) b = v; }); return b - a; };
  const f = span(x) > span(y) ? x : y, s = list.slice().sort((a, b) => f(a) - f(b) || a.id - b.id);
  const g1 = Math.floor(g / 2), cut = Math.round(s.length * g1 / g);
  return geoSplit(s.slice(0, cut), g1).concat(geoSplit(s.slice(cut), g - g1));
}
// all'inizio i gironi di Serie C e Serie D sono quelli veri; dopo promozioni e retrocessioni si rifanno per geografia
function assignGironi(all) {
  TIERS.forEach((t, ti) => {
    if (!all && (t.pro || ti === 3)) return;
    const list = itc().filter(c => c.tier === ti);
    geoSplit(list, t.gironi).forEach((part, g) => part.forEach(c => { c.girone = g; }));
  });
}

/* ---------- competizioni ---------- */
function roundRobin(ids) {
  const t = ids.slice(); if (t.length % 2) t.push(null);
  const n = t.length, rounds = [];
  for (let r = 0; r < n - 1; r++) {
    const pairs = [];
    for (let i = 0; i < n / 2; i++) {
      const a = t[i], b = t[n - 1 - i];
      if (a != null && b != null) pairs.push(r % 2 ? [b, a] : [a, b]);
    }
    rounds.push(pairs);
    t.splice(1, 0, t.pop());
  }
  return rounds.concat(rounds.map(r => r.map(([a, b]) => [b, a])));
}
function makeComp(id, name, teams, startW, endW, kind, extra) {
  let rounds = roundRobin(shuffle(teams.slice()));
  if (extra && extra.legs === 4) rounds = rounds.concat(rounds);   // campionati piccoli: quattro sfide (Scozia)
  const table = {}; teams.forEach(t => table[t] = { g: 0, v: 0, n: 0, p: 0, gf: 0, gs: 0, pt: 0 });
  return Object.assign({ id, name, teams, rounds, weeks: extra && extra.skip ? schedWeeks(rounds.length, startW, endW, extra.skip) : spread(startW, endW, rounds.length), table, kind }, extra || {});
}
/* V.0.25.2: il calendario vero di un campionato. Si gioca la domenica nelle settimane libere (niente soste per le nazionali,
   niente sosta natalizia per chi la fa); se le domeniche non bastano si aggiungono i turni infrasettimanali (settimana − 0,5:
   il mercoledì). Prima le giornate in più finivano nella stessa settimana e non si giocavano (Serie D, Championship, Segunda). */
const FIFA_W = [1, 6, 11, 30];          // soste per le nazionali: inizio settembre, ottobre, novembre, fine marzo (giugno: a campionato finito)
const XMAS_W = [17, 18];                // sosta natalizia dei dilettanti (e della Bundesliga)
function schedWeeks(n, a, b, skip) {
  const sk = new Set(skip || []), wk = []; for (let w = a; w <= b; w++) if (!sk.has(w)) wk.push(w);
  if (n <= wk.length) return spread(0, wk.length - 1, n).map(i => wk[i]);
  const extra = n - wk.length, mid = new Set();
  // turni infrasettimanali distribuiti nella stagione, mai la prima settimana né prima di una sosta
  const cand = wk.filter((w, i) => i > 0 && !sk.has(w - 1));
  for (let k = 0; k < extra && k < cand.length; k++) mid.add(cand[Math.round((k + 0.5) * cand.length / extra) % cand.length]);
  const out = []; wk.forEach(w => { if (mid.has(w)) out.push(w - 0.5); out.push(w); });
  while (out.length < n) out.push(out[out.length - 1] + 0.5);   // (non succede)
  return out.slice(0, n);
}
function buildSeniorComps() {
  S.comps = [];
  if (!S.lg && typeof LG_NEW !== 'undefined' && LG_NEW) { S.lg = LG_NEW; LG_NEW = null; }   // V.0.25.2: campionati scelti all'avvio
  if (!S.lg) S.lg = { ITA: { 6: 'view', 7: 'view', 8: 'view' } };   // V.0.31.0: senza scelta, Prima, Seconda e Terza solo risultati (chi ha già la rosa la tiene)
  const by = {}; itc().forEach(c => { const k = c.tier + ':' + c.girone; (by[k] = by[k] || []).push(c.id); });
  TIERS.forEach((t, ti) => {
    for (let g = 0; g < t.gironi; g++) {
      const teams = by[ti + ':' + g] || [];
      const nm = t.name + (t.gironi > 1 ? ' — Girone ' + GIRONI[g] : '');
      S.comps.push(makeComp('S' + ti + '-' + g, nm, teams, t.size >= 20 ? 2 : 4, t.size >= 20 ? 40 : 35, 'senior', { tier: ti, girone: g, skip: ti <= 1 ? FIFA_W : ti >= 3 ? XMAS_W : [] }));
    }
  });
  if (typeof fxEnsure === 'function') { fxEnsure(); fxComps(); }   // campionati esteri
}
// V.0.25.2: ricerca veloce tra tutti i comuni (anche senza maiuscole/accenti giusti)
let CITY_IDX = null;
function cityKey(n) { return String(n || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9()]/g, ''); }
function cityOf(n) {
  if (!CITY_IDX || CITY_IDX.size < CITIES.length * 0.9) { CITY_IDX = new Map(); CITIES.forEach(c => { if (!CITY_IDX.has(c[0])) CITY_IDX.set(c[0], c); const k = cityKey(c[0]); if (!CITY_IDX.has(k)) CITY_IDX.set(k, c); }); }
  return CITY_IDX.get(n) || CITY_IDX.get(cityKey(n)) || null;
}
function compOfClub(cid) { const c = club(cid); return c.nat ? S.comps.find(x => x.lg === c.lg) : S.comps.find(x => x.tier === c.tier && x.girone === c.girone && !x.nat); }
// i club della piramide italiana (i club esteri hanno c.nat)
function itc() { return S.clubs.filter(c => !c.nat); }
// V.0.25.5: le società con un settore giovanile (le seconde squadre, Under 23 e Futuro, non ce l'hanno)
function ytc() { return S.clubs.filter(c => !c.nat && c.parent == null); }
function lgName(c) { return c && c.nat && typeof FXL !== 'undefined' && FXL[c.lg] ? FXL[c.lg].name : TIERS[c.tier].name; }
function compById(id) { return id === 'Y' || (S.youth && S.youth.id === id) ? S.youth : id === 'T' ? S.torneo : S.comps.find(c => c.id === id) || (S.yt && S.yt.comps.find(c => c.id === id)); }
// nelle giovanili le squadre crescono durante la stagione insieme ai ragazzi
function youthGrowth(comp) {
  if (!comp || comp.age0 == null || comp.season !== S.season || (S.mode && S.mode !== 'player')) return 1;
  const a = comp.age0 + Math.min(Math.max((comp.w0 || 1) - 1, 0), 39) / 52, w = Math.min(Math.max(S.week - (comp.w0 || 1), 0), 39 - Math.min((comp.w0 || 1) - 1, 39)) / 52;
  return interp(AGE_CURVE, a + w) / interp(AGE_CURVE, a);
}
function teamStr(comp, id) { return comp.kind === 'senior' ? S.clubs[id].str + (typeof clubCondMod === 'function' ? clubCondMod(id) : 0) + (S.clubs[id].pbo && S.clubs[id].pbo.until >= S.season * 60 + S.week ? S.clubs[id].pbo.v : 0) : comp.str[id] * youthGrowth(comp); }   // stanchezza e stress di squadra
function sortedTable(comp) {
  return Object.entries(comp.table).map(([id, r]) => Object.assign({ id: +id }, r))
    .sort((a, b) => b.pt - a.pt || (b.gf - b.gs) - (a.gf - a.gs) || b.gf - a.gf || a.id - b.id);
}

function buildYouthComp() {
  if (typeof ytUnlink === 'function') ytUnlink();
  S.youth = null;
  const p = S.player; if (p.status !== 'youth') return;
  const c = myClub(), cat = youthCat(c); if (!cat) return;
  // V.0.25.2: dai Giovanissimi in su la squadra vera del settore giovanile (stessi ragazzi e campionati in tutte le modalità)
  if (!cat.base && typeof ytLinkYouth === 'function' && ytOn() && ytType(c)) { if (ytType(c) === 'dil') ytWake(c.id); const k = ytMapKey(c, null, cat.d); if (k && ytLinkYouth(c.id, k)) return; }
  S.youth = youthCompFor(c, cat);
}
// campionato giovanile di una società per una categoria (usato dal calciatore e dall'allenatore)
/* Livello dei campionati giovanili, categoria per categoria: Provinciale, Regionale, Nazionale (solo professionisti).
   Di base dipende dalla prima squadra; poi chi vince il girone sale e chi arriva ultimo scende. */
const YLV = ['Provinciale', 'Regionale', 'Nazionale'];
function ylvl(x, key) {
  if (TIERS[x.tier].pro) return 2;
  const d = x.tier <= 4 ? 1 : 0;
  return x.yl && x.yl[key] != null ? Math.min(1, x.yl[key]) : d;
}
function ylvlName(x, cat) {
  if (!cat) return '';
  if (cat.base) return 'Attività di base';
  return 'Campionato ' + YLV[ylvl(x, cat.key)];
}
// a fine stagione: promozioni e retrocessioni del campionato giovanile in cui giocavi
function youthPromoteRelegate() {
  const y = S.youth; if (!y || y.base || !y.catKey) return null;
  const t = sortedTable(y), out = {};
  t.forEach((r, i) => {
    const x = S.clubs[r.id]; if (TIERS[x.tier].pro) return;
    const l = ylvl(x, y.catKey);
    if (i === 0 && l === 0) { (x.yl = x.yl || {})[y.catKey] = 1; out[x.id] = 'up'; }
    else if (i >= t.length - 2 && l === 1) { (x.yl = x.yl || {})[y.catKey] = 0; out[x.id] = 'down'; }
  });
  return out;
}
function youthCompFor(c, cat) {
  if (c.nat && typeof fxYouthComp === 'function' && !(typeof orYouthIta === 'function' && orYouthIta(c, cat))) return fxYouthComp(c, cat);
  const pro = TIERS[c.tier].pro;
  const lv = cat.base ? null : ylvl(c, cat.key);
  let pool = ytc().filter(x => x.id !== c.id && (pro ? TIERS[x.tier].pro : (!TIERS[x.tier].pro && (lv == null ? Math.abs(x.tier - c.tier) <= 2 : ylvl(x, cat.key) === lv))));
  if (!(pro && cat.d >= 15)) pool.sort((a, b) => cityDist(a, c) - cityDist(b, c));
  else pool.sort((a, b) => cityDist(a, c) - cityDist(b, c) + (R() - 0.5) * 20);
  const n = cat.base ? 10 : (pro ? 16 : 12);
  if (c.nat && pool.length < n - 1) pool = pool.concat(ytc().filter(x => x.id !== c.id && !pool.includes(x)).sort((a, b) => cityDist(a, c) - cityDist(b, c)));   // V.0.142.0: nei paesi con poche società si allarga il giro
  const teams = [c.id].concat(pool.slice(0, n - 1).map(x => x.id));
  const age = cat.d - 0.6;
  const str = {}; teams.forEach(id => str[id] = Math.round(S.clubs[id].youth * interp(AGE_CURVE, age) * 10) / 10);
  let level;
  if (cat.base) level = 'Attività di base — confronti senza classifica';
  else if (pro && cat.d >= 15) level = 'Campionato Nazionale ' + cat.name;
  else if (pro) level = 'Campionato Nazionale ' + cat.u;
  else level = ylvlName(c, cat);   // Provinciale / Regionale
  return makeComp('Y', cat.name + ' ' + cat.u + ' · ' + level, teams, cat.base ? 5 : 4, cat.base ? 36 : 34, 'youth', { str, base: cat.base, cat: cat.name, catKey: cat.key, age0: age, season: S.season });
}

function simMatch(sh, sa) {
  const d = (sh - sa) / 9;
  const lh = clamp(1.4 + 0.5 * d, 0.15, 6), la = clamp(1.15 - 0.5 * d, 0.12, 6);
  return [poisson(lh), poisson(la)];
}
// il turno infrasettimanale della settimana (V.0.25.2): per un momento il mercoledì diventa «la» giornata della settimana,
// così la tua partita passa da tutta la solita strada (formazione, voti, 2D, conferenze); poi tutto torna com'era
function midPass(mk, proc) {
  const W = S.week, mids = S.comps.filter(c => c.weeks.includes(W - 0.5)); if (!mids.length) return null;
  const sw = mids.map(c => { const i = c.weeks.indexOf(W - 0.5), j = c.weeks.indexOf(W); c.weeks[i] = W; if (j >= 0) c.weeks[j] = -W; return [c, i, j]; });
  let pm = null; S._mid = 1;
  try { pm = mk(mids); for (const c of mids) simRound(c, W, pm); if (pm && pm.result) proc(pm); }
  finally { S._mid = 0; sw.forEach(([c, i, j]) => { c.weeks[i] = W - 0.5; if (j >= 0) c.weeks[j] = W; }); }
  return pm;
}
function baseTempo(comp) { const k = comp.catKey; return k === 'pa' ? 10 : k === 'pc' ? 12 : k === 'pu' ? 15 : 20; }   // minuti di ogni tempo (Piccoli Amici … Esordienti)
function simRound(comp, wk, pm) {
  const r = comp.weeks.indexOf(wk); if (r < 0) return;
  comp.last = { r: r + 1, w: wk, res: [], rec: !!(comp.ppx && comp.ppx[r]) };   // i risultati dell'ultima giornata (Campionati)
  const ppOut = [];
  for (const pair of comp.rounds[r]) {
    const [h, a] = pair;
    const wxp = typeof wxPostpone === 'function' ? wxPostpone(comp, h, a, wk) : false;   // V.0.35.0: campo impraticabile
    if (wxp) { const due = wxRecover(comp, h, a, wk, wxp); if (due) { ppOut.push(pair); comp.last.res.push([h, a, null, null, 'rinv']); wxNote(comp, h, a, wk, wxp, due); continue; } }
    let sh = teamStr(comp, h), sa = teamStr(comp, a);
    const mine = pm && pm.compId === comp.id && (h === pm.clubId || a === pm.clubId);
    if (mine) { if (h === pm.clubId) sh += pm.boost; else sa += pm.boost; }
    const tl = comp.kind === 'youth' && comp.base ? baseTempo(comp) : 0;
    if (typeof LM_CTX !== 'undefined') LM_CTX = mine ? { h, a } : null;   // V.0.88.0: chi gioca e dove (meteo, carattere, tattiche che cambiano)
    const live = mine && typeof liveMatch === 'function' ? liveMatch(sh, sa, false, tl) : null;
    if (typeof LM_CTX !== 'undefined') LM_CTX = null;   // la mia partita si gioca minuto per minuto
    let [gh, ga] = live ? [live.gh, live.ga] : simMatch(sh, sa), tg = null;
    if (tl) {   // attività di base: il risultato è la somma dei tempi (vinto 1, pareggio 1 a testa)
      if (live && typeof lmTempi === 'function') tg = lmTempi(live, null);
      else { const t = [[0, 0], [0, 0], [0, 0]]; for (let i = 0; i < gh; i++) t[rint(0, 2)][0]++; for (let i = 0; i < ga; i++) t[rint(0, 2)][1]++; const pts = [0, 0]; t.forEach(g => { if (g[0] > g[1]) pts[0]++; else if (g[1] > g[0]) pts[1]++; else { pts[0]++; pts[1]++; } }); tg = { tg: t, pts }; }
      tg.gol = [gh, ga]; [gh, ga] = tg.pts;
    }
    comp.last.res.push([h, a, gh, ga]);
    if (comp.kind === 'senior' && typeof clubPlayed === 'function') { clubPlayed(h, gh, ga); clubPlayed(a, ga, gh); }
    if (comp.kind === 'senior' && !mine && typeof psMatch === 'function') { psMatch(h, gh, ga); psMatch(a, ga, gh); }   // statistiche dei giocatori (la tua partita: dal riepilogo)
    const th = comp.table[h], ta = comp.table[a];
    th.g++; ta.g++; th.gf += gh; th.gs += ga; ta.gf += ga; ta.gs += gh;
    if (gh > ga) { th.v++; ta.p++; th.pt += 3; } else if (gh < ga) { ta.v++; th.p++; ta.pt += 3; } else { th.n++; ta.n++; th.pt++; ta.pt++; }
    if (mine) {
      const home = h === pm.clubId;
      pm.result = { home, opp: home ? a : h, gf: home ? gh : ga, ga: home ? ga : gh, round: r + 1, comp: comp.name, live, lg: comp.kind === 'senior' };
      if (tg) { pm.result.tempi = tg.tg.map(g => home ? g : [g[1], g[0]]); pm.result.gol = home ? tg.gol : [tg.gol[1], tg.gol[0]]; }
    }
  }
  if (ppOut.length) comp.rounds[r] = comp.rounds[r].filter(p => !ppOut.includes(p));   // la partita rinviata passa al turno di recupero
}

/* ---------- allenamento: lo decide il mister ---------- */
function trainLevel() {
  const p = S.player, c = myClub();
  if (!c || p.status === 'free' || p.status === 'retired') return null;
  if (p.status === 'youth') {
    const y = youthCat(c); if (!y) return 'youthAma';
    if (y.key === 'pa' || y.key === 'pc') return 'baby';
    if (y.base) return 'base';
    return TIERS[c.tier].pro ? 'youthPro' : 'youthAma';
  }
  if (c.tier <= 2) return 'pro';
  if (c.tier === 3) return 'semi';
  return c.tier === 4 ? 'ama3' : 'ama2';
}
function weekPhase(week, level) {
  if (week > END_WEEK && week <= 48) return 'vacanze';
  if (week >= 49) return (level === 'baby' || level === 'base') ? 'vacanze' : 'precampionato';
  if (week === 17 || week === 18) return 'sosta';
  return 'stagione';
}
function matchOfWeek(comp, cid, week) {
  if (!comp) return null;
  const r = comp.weeks.indexOf(week); if (r < 0) return null;
  const pair = comp.rounds[r].find(([h, a]) => h === cid || a === cid); if (!pair) return null;
  const home = pair[0] === cid;
  return { opp: home ? pair[1] : pair[0], home, comp: comp.name, senior: comp.kind === 'senior' };
}
// programma della settimana (deterministico: si può mostrare anche per le settimane future)
function weekPlan(week, level, c, comp, seniorComp, style) {
  const days = GIORNI.map(() => ({ s: [], m: [] }));
  if (!level) return { phase: 'solo', label: 'Nessuna squadra: ti alleni da solo', days };
  const phase = weekPhase(week, level), P = PLANS[level];
  if (phase === 'vacanze') return { phase, label: 'Vacanze estive', days };
  if (phase === 'sosta') return { phase, label: 'Sosta natalizia', days };
  if (phase === 'precampionato') {
    Object.keys(P.d).forEach((k, i) => days[k].s = ['fis', ['tec', 'tat', 'pos', 'par', 'tir', 'tec'][i % 6]]);
    if (level === 'pro' || level === 'semi') days[5].s = ['par'];
    return { phase, label: 'Preparazione precampionato', days };
  }
  const st = style || c.style;
  Object.entries(P.d).forEach(([k, v]) => {
    days[k].s = v.map(x => {
      if (x === 'tir' && week % 2) return 'pos';
      if (x === 'par' && st === 'fis') return 'fis';
      if (x === 'par' && st === 'tat') return 'tat';
      if (x === 'pos' && st === 'tec') return 'tec';
      return x;
    });
  });
  const m = matchOfWeek(comp, c.id, week);
  if (m) days[P.md].m.push(m);
  else if (P.d[P.md - 1]) days[P.md - 1].s = ['par'];          // niente partita: partitella
  if (seniorComp) { const ms = matchOfWeek(seniorComp, c.id, week); if (ms) days[6].m.push(ms); }
  return { phase, label: P.name, days };
}
function myWeekPlan(week) {
  const p = S.player, c = myClub(), lvl = trainLevel();
  if (!lvl) return weekPlan(week, null);
  const comp = p.status === 'youth' ? S.youth : compOfClub(c.id);
  const sc = p.status === 'youth' && p.callUp ? compOfClub(c.id) : null;
  const ms = misterOf(p.status === 'youth' ? 'Y' : 'S');
  const pl = weekPlan(week, lvl, c, comp, sc, ms && ms.style);
  const mt = p.status === 'youth' && S.torneo ? matchOfWeek(S.torneo, c.id, week) : null;
  if (mt && pl.phase === 'stagione') { pl.days[PLANS[lvl].md].m.push(mt); pl.label += ' · torneo di fine stagione'; }
  return pl;
}
/* calendario personale: per ogni giorno cosa fai davvero (il mister propone, tu decidi) */
const calKey = (season, week) => season * 100 + week;
// sedute personali disponibili all'età attuale
function persAvailable(k) {
  const x = PERS[k], age = ageNow(), p = S.player;
  if (!x || age < x.a || (x.z && age > x.z)) return false;
  if (x.gk && p.ruolo !== 'P') return false;
  if (x.cat) { const c = myClub(), pro = p.status === 'senior' && c && (c.tier <= 3 || (c.nat && c.tier <= 2)); if (x.cat === 'pro' ? !pro : pro) return false; }   // V.0.45.1: le strutture dei professionisti, la vita dei dilettanti
  return true;
}
function persList() { return Object.keys(PERS).filter(persAvailable); }
// giorno per giorno: due sedute (quelle del mister, se ci sono) + la riga "i miei extra"
function dayChoices(week) {
  const p = S.player, plan = myWeekPlan(week), ov = (p.cal && p.cal[calKey(S.season, week)]) || {};
  const off = plan.phase === 'vacanze' || plan.phase === 'sosta', tm = (off ? p.tmplOff : p.tmpl) || {};
  // da infortunato niente squadra né partite: solo recupero e attività leggere
  const out = unavailIn(week), inj = out === 'inj', lite = v => !inj || LIGHT_PERS.includes(v) ? v : 'riposo';
  const days = plan.days.map((d, i) => {
    const o = ov[i] || {}, t = tm[i] || {};
    const slots = [0, 1].map(k => {
      const key = 's' + k;
      if (d.m[k]) return out ? { kind: 'match', m: d.m[k], out, v: ['tribuna', 'casa'].includes(o[key]) ? o[key] : 'tribuna' } : { kind: 'match', m: d.m[k], v: o[key] && o[key] !== 'tribuna' && o[key] !== 'casa' ? o[key] : 'match' };
      if (d.m.length && k === 1 && !d.s.length) return { kind: 'free', v: lite(o[key] || 'riposo'), post: true };
      const sess = d.s[k];
      if (sess) return inj ? { kind: 'inj', sess, v: 'inj' } : { kind: 'team', sess, v: o[key] || 'team' };
      return { kind: 'free', v: lite(o[key] || t[key] || 'riposo') };
    });
    const x = lite(o.x || (d.m.length ? 'riposo' : t.x) || 'riposo');
    return { slots, x, sched: d.s, match: d.m, edited: !!ov[i], inj, out: d.m.length ? out : null };
  });
  return { plan, days, off, inj, out };
}
const LIGHT_PERS = ['riposo', 'video', 'piscina', 'yoga', 'fisio', 'analisi', 'compiti'];
// la settimana "week" cade durante l'infortunio? (p.injury = settimane che restano, scala a fine settimana)
// perché non puoi giocare la partita di quella settimana: 'inj' infortunio, 'squal' squalifica, 'bench' punizione del mister
function hasMatchIn(w) { const pl = myWeekPlan(w); return !!(pl && pl.days && pl.days.some(d => d.m.length)); }
const wkBond = w => S.season * 52 + w, inPerm = b => (S.player.perm || 0) >= b;
function unavailIn(week) {
  if (injuredIn(week)) return 'inj';
  if (week >= S.week && inPerm(wkBond(week))) return 'perm';
  const p = S.player, n = p.squal || 0, b = p.benched || 0, k = week - S.week;
  if ((!n && !b) || k < 0) return null;
  let before = 0; for (let w = S.week + 1; w < week; w++) if (hasMatchIn(w)) before++;
  if (k === 0) return n ? 'squal' : 'bench';
  return before < n ? 'squal' : before < n + b ? 'bench' : null;
}
function injuredIn(week) { const p = S.player, k = week - S.week; return p.injury > 0 && k >= 0 && p.injury >= Math.max(k, 1); }
function setDayChoice(week, day, field, val) {
  const p = S.player; p.cal = p.cal || {};
  const k = calKey(S.season, week), o = p.cal[k] || (p.cal[k] = {});
  o[day] = Object.assign({}, o[day] || {}, { [field]: val });
  for (const key in p.cal) if (+key < calKey(S.season, S.week)) delete p.cal[key];
  carryTemplate(week);
}
/* Il tuo programma si ripete da solo nelle settimane successive: ogni modifica alle sedute personali
   aggiorna il "programma abituale". Le sedute e le partite del mister restano sempre prioritarie:
   se un giorno libero diventa giorno di allenamento, vale l'allenamento.
   C'è un programma per la stagione e uno per vacanze e sosta. */
function carryTemplate(week) {
  const p = S.player, dc = dayChoices(week), key = dc.off ? 'tmplOff' : 'tmpl';
  if (dc.inj) return;                                           // settimana da infortunato: non cambia le tue abitudini
  const t = Object.assign({}, p[key] || {});
  dc.days.forEach((d, i) => {
    const o = Object.assign({}, t[i] || {});
    d.slots.forEach((s, k) => {
      if (s.kind !== 'free' || s.post) return;                  // giorno del mister: non tocca la tua abitudine
      if (s.v !== 'riposo') o['s' + k] = s.v; else delete o['s' + k];
    });
    if (!d.match.length) { if (d.x !== 'riposo') o.x = d.x; else delete o.x; }
    if (Object.keys(o).length) t[i] = o; else delete t[i];
  });
  p[key] = t;
}
function clearTemplate() { const p = S.player; p.tmpl = {}; p.tmplOff = {}; }
function resetWeek(week) { const p = S.player; if (p.cal) delete p.cal[calKey(S.season, week)]; }
// salva le sedute personali di questa settimana come programma abituale
function saveTemplate(week) {
  const dc = dayChoices(week), t = {};
  dc.days.forEach((d, i) => {
    const o = {};
    d.slots.forEach((s, k) => { if (s.kind === 'free' && s.v !== 'riposo') o['s' + k] = s.v; });
    if (d.x !== 'riposo' && !d.match.length) o.x = d.x;
    if (Object.keys(o).length) t[i] = o;
  });
  S.player.tmpl = t;
}
function trainingWeek(week) {
  const p = S.player, lvl = trainLevel(), dc = dayChoices(week || S.week), im = IMPEGNO[p.train.imp];
  const w = {}; let n = 0, load = 0, extraN = 0, skipped = 0, sched = 0, skipMatch = false, rec = 0, cost = 0, inj = 1, tribuna = 0;
  const dayLoad = [];
  const addSess = k => { const s = SESS[k]; n++; const f = s.f == null ? 1 : s.f; load += f; for (const a in s.w) w[a] = (w[a] || 0) + s.w[a]; return f; };
  const addPers = k => {
    if (!persAvailable(k)) return 0;
    const x = PERS[k];
    if (x.cost && p.money < cost + x.cost) return 0;          // non te lo puoi permettere
    if (x.f > 0.15 || Object.keys(x.w).length) extraN++;
    load += x.f; rec += x.rec || 0; cost += x.cost || 0; if (x.inj) inj *= x.inj;
    for (const a in x.w) w[a] = (w[a] || 0) + x.w[a];
    return x.f;
  };
  dc.days.forEach(d => {
    let dl = 0;
    d.slots.forEach(s => {
      if (s.kind === 'inj') { rec += 0.5; return; }   // fisioterapia con lo staff
      if (s.kind === 'match' && s.out) { if (s.v === 'tribuna') tribuna = 1; else tribuna = -1; return; }
      if (s.kind === 'match') { if (s.v === 'nomatch') skipMatch = true; else dl += 1.6; return; }
      if (s.kind === 'team') { sched++; if (s.v === 'team') dl += addSess(s.sess); else { skipped++; if (PERS[s.v]) dl += addPers(s.v); } return; }
      dl += addPers(s.v);
    });
    dl += addPers(d.x);
    dayLoad.push(dl);
  });
  if (p.ruolo === 'P' && lvl && lvl !== 'baby' && lvl !== 'base' && n > 0) { w.rif = (w.rif || 0) + 2 * n; w.pre = (w.pre || 0) + 2 * n; } // preparatore dei portieri
  const tot = n + extraN, f = {};
  for (const a in w) f[a] = 1 + w[a] / Math.max(1, tot) * 1.2;
  const work = dc.inj || (dc.off && !extraN) ? null : (n + extraN) * im.g / Math.max(sched, 2);
  return { plan: dc.plan, days: dc.days, n, extraN, load, f, w, im, skipped, sched, skipMatch, work, off: dc.off, rec, cost, inj, injured: !!dc.inj, out: dc.out, tribuna, dayLoad };
}

// V.0.25.2: nel calcio a 3, 5, 7 e 9 il mister usa una disposizione di quel formato (ricavata dal suo modulo preferito a 11, sempre la stessa)
function fmtMod(key, mod) {
  const l = MODULI_FMT[key]; if (!FORMATI[key]) return mod; if (!l) return FORMATI[key].mod;
  if (mod && l.includes(mod)) return mod;
  let h = 0; for (const ch of String(mod || '')) h = (h * 31 + ch.charCodeAt(0)) % 997; return l[h % l.length];
}
/* ---------- il mister: uno per squadra (ogni categoria giovanile ha il suo) ---------- */
function myKind() { return S.player.status === 'youth' ? 'Y' : 'S'; }
function teamKey(kind) {
  const c = myClub(); if (!c) return null;
  if (kind === 'Y') { const y = youthCat(c); return c.id + ':' + (y ? y.key : 'Y'); }
  return c.id + ':S';
}
function newMister(kind) {
  const c = myClub(), y = kind === 'Y' ? youthCat(c) : null;
  const mod = y && FORMATI[y.key] ? pick(MODULI_FMT[y.key] || [FORMATI[y.key].mod]) : pick(MODULI);
  return { name: (c && c.nat && typeof natPerson === 'function' && natPerson(c.nat)) || pick(NOMI) + ' ' + pick(COGNOMI), style: pick(['tec', 'fis', 'tat']), mod, since: S.season };
}
function misterOf(kind) {
  const k = teamKey(kind); if (!k) return null;
  S.mister = S.mister || {};
  if (typeof dbOn === 'function' && dbOn()) {
    const c = myClub(), job = k.split(':')[1];
    let z = coachById(S.mister[k]);
    if (!z || z.cl !== c.id || z.job !== job) { z = coachOfClub(c.id, job) || dbHireCoach(c.id, job, job !== 'S'); S.mister[k] = z.id; }
    return z;
  }
  if (typeof S.mister[k] === 'number') delete S.mister[k];
  if (!S.mister[k]) {
    const c = myClub();
    // la prima squadra parte dall'allenatore che il club aveva già
    S.mister[k] = kind === 'S' && c.coach ? { name: c.coach, style: c.style || 'tec', mod: c.mod || pick(MODULI), since: S.season } : newMister(kind);
  }
  return S.mister[k];
}
function myMister() { return S.player && myClub() ? misterOf(myKind()) : null; }
function misterName() { const m = myMister(); return m ? m.name : 'l\'allenatore'; }
// cambio di allenatore nella squadra in cui giochi
function replaceMister(kind, why) {
  const k = teamKey(kind); if (!k) return;
  if (typeof dbOn === 'function' && dbOn()) {
    const old = misterOf(kind); releaseCoach(old); const m = dbHireCoach(myClub().id, k.split(':')[1], kind !== 'S'); S.mister[k] = m.id;
    return { old, m, why };
  }
  const old = S.mister && S.mister[k], m = newMister(kind);
  S.mister[k] = m;
  if (kind === 'S') { const c = myClub(); c.coach = m.name; c.style = m.style; c.mod = m.mod; }
  return { old, m, why };
}
// a inizio stagione: i mister delle giovanili cambiano spesso, quello della prima squadra ogni tanto
function misterTurnover() {
  const c = myClub(); if (!c || !S.mister) return;
  for (const k in S.mister) {
    if (!k.startsWith(c.id + ':')) continue;
    const senior = k.endsWith(':S');
    if (typeof dbOn === 'function' && dbOn()) {                      // la prima squadra la gestisce l'anagrafe a fine stagione
      if (!senior && R() < 0.35) { releaseCoach(coachById(S.mister[k])); delete S.mister[k]; }
      continue;
    }
    if (R() < (senior ? 0.25 : 0.35)) delete S.mister[k];
  }
}
// avvisa quando cambia il tuo mister (nuova categoria, nuovo club, esonero, fine stagione)
function checkMister() {
  const p = S.player, m = myMister(); if (!m) return;
  const key = teamKey(myKind()) + '|' + m.name;
  if (p.misterSeen === key) return;
  const sameClub = p.misterClub === p.clubId, first = !p.misterSeen;
  p.misterSeen = key; p.misterClub = p.clubId;
  // registro degli allenatori che hai avuto
  const team = myKind() === 'Y' ? (youthCat(myClub()) || {}).name : 'prima squadra', ck = m.id != null ? m.id : m.name;
  p.coached = p.coached || {};
  const before = p.coached[ck] ? p.coached[ck].slice() : null;
  (p.coached[ck] = p.coached[ck] || []).push([S.season, p.clubId, team]);
  if (first) return;
  const gia = before && before.length ? ` Ti conosce già: ti ha allenato nel ${before.map(e => seasonLabel(e[0]) + ' (' + e[2] + ', ' + club(e[1]).name + ')').join(', ')}.` : '';
  if (sameClub) p.fid = clamp(50 + (p.fid - 50) * 0.35, 0, 100);   // un mister nuovo ti deve ancora conoscere
  const f = formatOfTeam(myKind());
  addMsg('Mister ' + m.name, 'Il tuo nuovo allenatore',
    `${sameClub ? 'Cambio in panchina: la' : 'La'} tua squadra ha un nuovo mister, ${m.name}. Stile ${STILI[m.style].toLowerCase()}, ` +
    (f.n === 11 ? 'modulo ' + f.mod : 'gioca ' + f.n + ' contro ' + f.n + ' con la disposizione ' + f.mod) + '.' +
    (sameClub ? ' Dovrai conquistarti di nuovo la sua fiducia.' : '') + gia);
}
// esonero a metà stagione se la prima squadra va male
function misterSacking() {
  const p = S.player, c = myClub(); if (!c || !(p.status === 'senior' || p.callUp)) return;
  const t = sortedTable(compOfClub(c.id)), pos = t.findIndex(r => r.id === c.id) + 1;
  if (pos <= t.length - Math.ceil(t.length / 4) || R() > 0.4) return;
  const r = replaceMister('S');
  addMsg('Segreteria — ' + c.name, 'Esonerato ' + (r.old ? r.old.name : 'il mister'),
    `Con la squadra al ${pos}° posto la società ha esonerato ${r.old ? r.old.name : 'l\'allenatore'}. Al suo posto arriva ${r.m.name}.`);
}

/* ---------- rapporto con lo spogliatoio ---------- */
function spAdd(d) { const p = S.player; p.sp = clamp((p.sp == null ? 50 : p.sp) + d, 0, 100); }
// regola degli under: in Serie D e tra i dilettanti le squadre devono schierare dei giovani
function underBonus(tier, age) {
  if (age == null) age = ageFloat();
  const u = typeof undRule === 'function' ? undRule(tier) : null;   // V.0.41.0: la regola può cambiare con le riforme
  if (!u) { const b = { 3: age < 21.5 ? 7 : 0, 4: age < 20.5 ? 6 : 0, 5: age < 20.5 ? 4 : 0, 6: age < 20.5 ? 2 : 0 }[tier]; return b || 0; }
  return age < u[1] ? Math.round(UND_PTS[tier] * Math.min(1.5, u[0]) * 10) / 10 : 0;
}

/* ---------- rosa e formazione ---------- */
function playRole() { const p = S.player; return p.trial ? p.trial.role : p.ruolo; }   // durante la prova in un altro ruolo
function effRole(f) { const r = playRole(); return !f.gk && r === 'P' ? 'D' : r; }
function formatOfTeam(kind) {
  const c = myClub();
  const m = S.mode === 'player' || !S.mode ? misterOf(kind) : null;
  if (kind === 'Y') { const y = youthCat(c); if (y && FORMATI[y.key]) return Object.assign({}, FORMATI[y.key], { mod: fmtMod(y.key, m && m.mod) }); }
  return { n: 11, mod: m && MODULI.includes(m.mod) ? m.mod : c.mod, gk: true, min: 90 };
}
function slotsOf(f) { const L = f.mod.split('-').map(Number); return { P: f.gk ? 1 : 0, D: L[0], C: L.slice(1, -1).reduce((a, b) => a + b, 0), A: L[L.length - 1] }; }
function genRoster(kind) {
  const c = myClub(), pv = S.preview && S.preview[c.id + kind];
  // se avevi già visto la rosa di questa società (nella sua scheda), ritrovi gli stessi compagni
  if (pv && pv.season === S.season) { delete S.preview[c.id + kind]; return Object.assign({ clubId: c.id, kind, season: S.season, str: kind === 'Y' ? teamStr(S.youth, c.id) : c.str }, { list: pv.list }); }
  return genRosterFor(c, kind, formatOfTeam(kind), kind === 'Y' ? teamStr(S.youth, c.id) : c.str);
}
function previewRoster(x, kind) {
  S.preview = S.preview || {};
  const k = x.id + kind, nextS = S.week > END_WEEK ? S.season + 1 : S.season;
  let pv = S.preview[k];
  if (!pv || pv.season !== nextS) {
    const y = kind === 'Y' ? catNext(x) : null, f = y && FORMATI[y.key] ? FORMATI[y.key] : { n: 11, mod: x.mod || '4-4-2', gk: true, min: 90 };
    const str = kind === 'Y' ? youthStrAt(x, ageFloat() + (S.week > END_WEEK ? 0.2 : 0)) : x.str;
    pv = S.preview[k] = { season: nextS, list: genRosterFor(x, kind, f, str).list };
  }
  return pv.list;
}
function catNext(x) { return catIn(x, S.week > END_WEEK ? S.season + 1 : S.season); }
function catIn(x, season) { const s = S.season; S.season = season; const y = youthCat(x); S.season = s; return y; }
function genRosterFor(c, kind, f, str) {
  const sl = slotsOf(f), age = ageNow();
  const cnt = { P: f.gk ? 2 : 0, D: Math.max(2, sl.D * 2), C: Math.max(2, sl.C * 2), A: Math.max(2, sl.A * 2) };
  if (f.n === 11) { cnt.P = 3; cnt.D = sl.D + 4; cnt.C = sl.C + 4; cnt.A = sl.A + 3; }
  if (c.id === S.player.clubId) cnt[effRole(f)]--;
  const list = [];
  for (const r of ['P', 'D', 'C', 'A']) for (let i = 0; i < cnt[r]; i++) {
    const tit = i < (sl[r] || 1);
    list.push({ id: 'n' + (++S.npcId), nome: pick(NOMI), cognome: pick(COGNOMI), ruolo: r,
      eta: kind === 'Y' ? Math.max(5, age + pick([-1, 0, 0, 0, 1])) : rint(18, 34),
      ovr: Math.round(Math.max(2, str + (tit ? 1 : -3) + gauss() * 2.5) * 10) / 10 });
  }
  if (c.nat && typeof fxName === 'function' && typeof FXN !== 'undefined' && FXN[c.nat]) list.forEach(x => fxName(x, FXN[c.nat]));   // V.0.25.7: all'estero compagni del paese
  return { clubId: c.id, kind, season: S.season, str, list };
}
// che posto avresti in quella squadra
function expectedRole(clubId, kind) {
  const x = club(clubId), o = ovr();
  const d = kind === 'youth' ? o - youthStrAt(x, ageFloat() + (S.week > END_WEEK ? 0.3 : 0)) : o + underBonus(x.tier, ageFloat() + (S.week > END_WEEK ? 0.5 : 0)) - x.str;
  if (d >= 4) return { t: 'Titolare fisso, tra i migliori della rosa', k: 3 };
  if (d >= 0) return { t: 'Titolare', k: 2 };
  if (d >= -3.5) return { t: 'Rotazione: spesso titolare, a volte in panchina', k: 1 };
  if (d >= -7) return { t: 'Riserva: dovrai conquistarti il posto', k: 0 };
  return { t: 'Ultimo della rosa: giocheresti poco', k: -1 };
}
// a nuova stagione la rosa non si rifà da zero: buona parte dei compagni resta (più nelle giovanili, dove si cresce insieme)
function carryRoster(old, fresh, keepRate) {
  if (!old || old.clubId !== fresh.clubId || old.kind !== fresh.kind) return fresh;
  const d = (fresh.str || 0) - (old.str || 0), used = new Set();
  // V.0.25.2: nelle giovanili restano insieme i ragazzi della stessa annata; chi è troppo grande per la nuova categoria sale
  const maxEta = fresh.kind === 'Y' ? Math.max(...fresh.list.map(y => y.eta)) : 99;
  old.list.filter(x => !x.gone && !x.me && x.eta + 1 <= maxEta && R() < (fresh.kind === 'Y' ? Math.max(keepRate, 0.9) : keepRate)).forEach(x => {
    const i = fresh.list.findIndex((y, j) => !used.has(j) && y.ruolo === x.ruolo);
    if (i < 0) return;
    used.add(i);
    fresh.list[i] = Object.assign({}, x, { eta: x.eta + 1, ovr: Math.round((x.ovr + d + gauss() * 0.8) * 10) / 10, nuovo: undefined });
  });
  fresh.list.forEach((y, j) => { if (!used.has(j)) y.nuovo = S.season; });
  return fresh;
}
function ensureRosters() {
  const p = S.player, c = myClub(); if (!c) return;
  S.rosters = S.rosters || {};
  const ok = r => r && r.clubId === c.id && r.season === S.season;
  if (p.status === 'youth' && S.youth && S.youth.yt && (!S.rosters.Y || S.rosters.Y.clubId !== c.id || S.rosters.Y.season !== S.season || !S.rosters.Y.db || S.rosters.Y.yk !== S.youth.yk || S.rosters.Y.rev !== YT_REV || !S.rosters.Y.list.some(x => x.mate && DB.pl[x.id] === x))) {
    // i compagni sono i ragazzi veri dell'anagrafe (gli stessi che vede l'allenatore o il DS di quella società)
    const old = S.rosters.Y, keep = old && old.clubId === c.id ? old.list.filter(x => x.amico && !x.gone && !x.mate) : [];
    S.rosters.Y = { clubId: c.id, kind: 'Y', season: S.season, str: teamStr(S.youth, c.id), db: true, yk: S.youth.yk, rev: YT_REV, list: ytMatesFor(c.id, S.youth.yk) };
    if (S.friendAt && S.friendAt.clubId === c.id && !keep.some(x => x.id === S.friendAt.id)) keep.push(Object.assign({}, S.friendAt.p, { amico: true, gone: false }));
    keep.forEach(x => { x.eta = Math.max(5, ageNow() + (x.eta0 || 0)); S.rosters.Y.list.push(x); });
  } else if (p.status === 'youth' && S.youth && !S.youth.yt && !ok(S.rosters.Y)) {
    const old = S.rosters.Y, keep = old && old.clubId === c.id ? old.list.filter(x => x.amico && !x.gone) : [];
    S.rosters.Y = carryRoster(old && old.kind === 'Y' ? Object.assign({}, old, { list: old.list.filter(x => !x.amico) }) : null, genRoster('Y'), 0.8);
    if (old && old.clubId === c.id && typeof mktLog === 'function') {      // riepilogo mensile: la tua squadra giovanile
      const cat = S.youth ? S.youth.cat || 'Settore giovanile' : 'Settore giovanile', ids = new Set(S.rosters.Y.list.map(x => x.id));
      old.list.filter(x => !x.me && !x.amico && !ids.has(x.id)).forEach(x => mktLog(x, c.id, -3, x.eta >= 17 ? 'annata' : 'lascia', cat));
      S.rosters.Y.list.filter(x => x.nuovo === S.season).forEach(x => mktLog(x, -3, c.id, 'nuovo', cat));
    }
    // l'amico resta tuo compagno; se vai nella sua squadra lo ritrovi
    if (S.friendAt && S.friendAt.clubId === c.id && !keep.some(x => x.id === S.friendAt.id)) keep.push(Object.assign({}, S.friendAt.p, { amico: true, gone: false }));
    keep.forEach(x => { x.eta = Math.max(5, ageNow() + (x.eta0 || 0)); S.rosters.Y.list.push(x); });
  }
  if ((p.status === 'senior' || p.callUp) && typeof dbOn === 'function' && dbOn()) {
    const r = S.rosters.S;
    if (!r || r.clubId !== c.id || r.dbv !== DB.v || r.season !== S.season) {
      const list = rosterOf(c.id); const ns = S.week > END_WEEK ? S.season + 1 : S.season; list.forEach(x => { x.eta = plEta(x); x.nuovo = x.js === ns ? S.season : undefined; x.mate = 1; });
      S.rosters.S = { clubId: c.id, kind: 'S', season: S.season, str: c.str, dbv: DB.v, db: true, list };
    }
  } else if ((p.status === 'senior' || p.callUp) && !ok(S.rosters.S)) S.rosters.S = carryRoster(S.rosters.S, genRoster('S'), 0.65);
}
/* Posizioni nel calcio a 11: ogni modulo ha le sue caselle (da sinistra a destra) e ognuno
   va nella casella più vicina al suo lato preferito, così il terzino destro gioca a destra. */
const SIDE_I = { s: 0, c: 1, d: 2 };
function lineSlots(f) {
  if (!f || f.n < 11) return null;
  const L = f.mod.split('-').map(Number), def = L[0], att = L[L.length - 1], mids = L.slice(1, -1), rows = [{ r: 'P', c: ['P'] }];
  rows.push({ r: 'D', c: { 2: ['DC', 'DC'], 3: ['DCS', 'DC', 'DCD'], 4: ['TS', 'DC', 'DC', 'TD'], 5: ['TS', 'DCS', 'DC', 'DCD', 'TD'] }[def] || Array(def).fill('DC') });
  mids.forEach((n, i) => {
    const top = mids.length > 1 && i === mids.length - 1;
    const c = top ? { 1: ['TRQ'], 2: ['TRQ', 'TRQ'], 3: ['ES', 'TRQ', 'ED'] }[n] : { 1: ['MED'], 2: ['MED', 'MED'], 3: ['MEZS', 'MED', 'MEZD'], 4: ['ES', 'CC', 'CC', 'ED'], 5: ['ES', 'MEZS', 'MED', 'MEZD', 'ED'] }[n];
    rows.push({ r: 'C', c: c || Array(n).fill('CC') });
  });
  rows.push({ r: 'A', c: { 1: ['PC'], 2: ['PC', 'PC'], 3: ['AS', 'PC', 'AD'] }[att] || Array(att).fill('PC') });
  return rows;
}
function myLato() { const p = S.player; return p.trial ? 'c' : p.latoTrial ? p.latoTrial.lato : (p.lato || 'c'); }
function rosterLato(x) { if (!x.lato) x.lato = x.ruolo === 'P' ? 'c' : pick(x.ruolo === 'A' ? ['s', 'c', 'd'] : ['s', 'c', 'c', 'd']); return x.lato; }
function assignPositions(starters, f) {
  const rows = lineSlots(f); if (!rows) return;
  const slots = []; rows.forEach((row, ri) => row.c.forEach((code, ci) => slots.push({ code, r: row.r, ri, ci, n: row.c.length, x: null })));
  // V.0.25.2: conta il lato ma soprattutto quanto il giocatore sa giocare in quella casella (posizione naturale prima di tutto)
  const fitOf = (x, s) => typeof posFit === 'function' ? (x.me ? (myPosMap()[SLOT_G[s.code]] || 1) : posFit(x, s.code)) : 10;
  const dist = (x, s) => Math.abs(SIDE_I[x.lato || 'c'] - SIDE_I[POSTI[s.code].s]) * 0.6 + (20 - fitOf(x, s)) / 4;
  const put = (x, list) => { let best = null; list.forEach(s => { if (!s.x && (!best || dist(x, s) < dist(x, best))) best = s; }); if (best) { best.x = x; x.pos = best.code; x.ri = best.ri; x.ci = best.ci; x.rn = best.n; } };
  const ord = starters.slice().sort((a, b) => (b._s || 0) - (a._s || 0));
  ord.forEach(x => put(x, slots.filter(s => s.r === x.ruolo)));     // prima nel proprio reparto
  ord.filter(x => !x.pos).forEach(x => put(x, slots));               // chi avanza va dove c'è posto
}
function pickLineup(ros, f, base, noise) {
  const p = S.player, sl = slotsOf(f);
  const me = { id: 'me', nome: p.nome, cognome: p.cognome, ruolo: effRole(f), ovr: ovrOf(p.attrs, playRole()), eta: ageNow(), me: true, lato: myLato() };
  ros.list.forEach(rosterLato);
  const all = ros.list.map(x => Object.assign({}, x)).concat(p.injury > 0 || S._absent ? [] : [me]);
  const nz = noise == null ? 1.5 : noise;
  const ub = ros.kind === 'S' && myClub() ? underBonus(myClub().tier) : 0;          // gli under devono giocare
  all.forEach(x => x._s = base ? R() : x.ovr + (x.me ? (p.fid - 50) / 7 + Math.min(0, (p.cond - 85) / 10) + ub * 0.8 + (p.chanceN > 0 ? 40 : 0) : 0) + gauss() * nz);   // V.0.84.0: l'opportunità promessa arriva davvero
  const starters = [], used = new Set();
  for (const r of ['P', 'D', 'C', 'A']) all.filter(x => x.ruolo === r).sort((a, b) => b._s - a._s).slice(0, sl[r]).forEach(x => { starters.push(x); used.add(x); });
  all.filter(x => !used.has(x)).sort((a, b) => b._s - a._s).slice(0, f.n - starters.length).forEach(x => { starters.push(x); used.add(x); });
  let gkB = 0; const bench = all.filter(x => !used.has(x)).sort((a, b) => b._s - a._s).filter(x => base || x.ruolo !== 'P' || gkB++ < (f.n >= 11 ? 2 : 1)).slice(0, base ? 99 : (f.n >= 11 ? 9 : f.n));   // V.0.84.0: in panchina al massimo due portieri
  if (!base) assignPositions(starters, f);
  const slim = x => ({ id: x.id, n: x.cognome, r: x.ruolo, me: !!x.me, pos: x.pos, ri: x.ri, ci: x.ci, rn: x.rn, lato: x.lato });
  return { starters: starters.map(slim), bench: bench.map(slim), fmt: f };
}

/* ---------- partita del giocatore ---------- */
function planPlayerMatch() {
  const p = S.player, c = myClub(); if (!c || p.status === 'retired' || p.status === 'free') return null;
  ensureRosters();
  S._absent = trainingWeek().skipMatch || p.squal > 0 || p.benched > 0 || inPerm(wkBond(S.week));
  const o = ovr(), wk = S.week;
  const sc = compOfClub(c.id), seniorToday = sc && sc.weeks.includes(wk);
  const youthToday = S.youth && S.youth.weeks.includes(wk);
  let comp = null, senior = false, lu = null;
  if (p.status === 'senior' && seniorToday) { comp = sc; senior = true; }
  else if (p.status === 'youth') {
    if (p.callUp && seniorToday && p.injury === 0 && !S._absent) {
      const t = pickLineup(S.rosters.S, formatOfTeam('S'), false);
      if ((t.starters.some(x => x.me) || t.bench.some(x => x.me)) && R() < 0.75) { comp = sc; senior = true; lu = t; }
    }
    if (!comp && youthToday) comp = S.youth;
    if (!comp && S.torneo && S.torneo.weeks.includes(wk) && S.torneo.teams.includes(c.id)) comp = S.torneo;
  }
  if (!comp) return null;
  const kind = senior ? 'S' : 'Y', f = formatOfTeam(kind), base = comp.kind === 'youth' && comp.base;
  const sqOn = base && kind === 'Y' && typeof sqWeek === 'function' && sqWeek();   // V.0.25.6: la squadra dell'annata in cui sei convocato
  lu = lu || pickLineup(sqOn ? sqMyRoster() : S.rosters[kind], f, base);
  const isStart = lu.starters.some(x => x.me), isBench = lu.bench.some(x => x.me);
  let played = false, starter = false, mins = 0, why = '', tempi = null;
  const tw0 = trainingWeek();
  if (p.injury > 0) why = 'infortunato';
  else if (p.squal > 0) why = 'squalificato';
  else if (p.benched > 0) why = 'fuori per scelta del mister';
  else if (inPerm(wkBond(wk))) why = 'in permesso';   // V.0.154.0: un lutto, una persona cara in ospedale
  else if (tw0.skipMatch) why = 'assente (scelta tua)';
  else if (base && (isStart || isBench)) {   // attività di base: tutti in campo per un tempo intero nei primi due tempi, il terzo lo decide il mister
    tempi = isStart ? [1, 0, R() < 0.6 ? 1 : 0] : [0, 1, R() < 0.4 ? 1 : 0]; played = true; starter = isStart; mins = Math.round(f.min * tempi.filter(Boolean).length / 3);
  }
  else if (isStart) { played = true; starter = true; mins = R() < 0.8 ? f.min : Math.round(f.min * rnd(0.6, 0.95)); }
  else if (isBench && R() < (effRole(f) === 'P' ? 0.04 : 0.55)) { played = true; mins = Math.max(5, Math.round(f.min * rnd(0.15, 0.45))); }
  else why = isBench ? 'in panchina' : 'non convocato';   // V.0.84.0: il portiere di riserva entra solo se si fa male il titolare (4%)
  const ts = teamStr(comp, c.id), frac = mins / f.min;
  const boost = played ? (o - ts) * frac * 0.12 : 0;
  S.lastLineup = { kind, fmt: f, comp: comp.name, season: S.season, week: wk, starters: lu.starters, bench: lu.bench, played, starter, why, sq: sqOn ? S.sq.names[S.sq.my] : null };
  // la posizione in cui giochi: da titolare la tua casella, da subentrato quella del compagno del tuo lato che sostituisci
  let pos = null;
  if (played && lu.starters.some(x => x.pos)) {
    const mine = lu.starters.find(x => x.me);
    if (mine) pos = mine.pos;
    else { const r = effRole(f), my = SIDE_I[myLato()], cand = lu.starters.filter(x => x.r === r && x.pos).sort((a, b) => Math.abs(SIDE_I[POSTI[a.pos].s] - my) - Math.abs(SIDE_I[POSTI[b.pos].s] - my)); pos = cand.length ? cand[0].pos : null; }
  }
  if (played && pos && typeof myPosNotice === 'function') myPosNotice(pos, starter);   // il mister ti spiega se ti sposta
  return { compId: comp.id, clubId: c.id, senior, played, starter, mins, frac, boost, why, ts, base, pos, tempi, sq: sqOn ? S.sq.my : null };
}
function processPlayerMatch(pm) {
  const p = S.player, r = pm.result, comp = compById(pm.compId);
  const rec = { season: S.season, week: S.week, comp: r.comp, opp: S.clubs[r.opp].name, home: r.home, gf: r.gf, ga: r.ga,
    played: pm.played, mins: pm.mins, senior: pm.senior, g: 0, a: 0, voto: null, why: pm.why };
  if (S.lastLineup) S.lastLineup.res = { opp: rec.opp, home: r.home, gf: r.gf, ga: r.ga };
  if (pm.senior && typeof bondMatch === 'function') bondMatch(r.opp, pm.played);   // V.0.26.0: contro un amico o un rivale
  if (pm.played) {
    const role = ROLES[p.ruolo], o = ovr(), share = pm.frac;
    const sf = !pm.base && typeof myStyleFx === 'function' ? myStyleFx() : [1, 1];   // V.0.25.6: l'interpretazione del ruolo (bomber, boa, falso nove…)
    const gq = (0.6 + p.attrs.tir / 25) * clamp(o / Math.max(pm.ts, 1), 0.6, 1.25) * (comp.kind === 'youth' ? 0.8 : 1) * sf[0];
    for (let i = 0; i < (r.gol ? r.gol[0] : r.gf); i++) {
      const x = R();
      if (x < role.gShare * share * gq) rec.g++;
      else if (x < (role.gShare * gq + role.aShare * sf[1]) * share) rec.a++;
    }
    let v = 6.1 + (o - pm.ts) / 12 + (r.gf - r.ga) * 0.2 + rec.g * 0.8 + rec.a * 0.4 + gauss() * 0.45;
    if (p.ruolo === 'P') v += r.ga === 0 ? 0.5 : -r.ga * 0.15;
    if (typeof myPosPlayed === 'function' && pm.pos) v += (myPosPlayed(pm.pos, pm.mins) - 1) * 5;   // fuori posizione rendi meno (e la impari)
    if (typeof sysBonus === 'function' && !pm.base) v += sysBonus();   /* V.0.33.0 */
    if (!pm.starter) v = 6 + (v - 6) * 0.6;
    rec.voto = Math.round(clamp(v, 4.5, 10) * 2) / 2;
    const s = S.ss; s.pres++; s.min += pm.mins; s.gol += rec.g; s.ass += rec.a; s.voti.push(rec.voto);  s.lp = (s.lp || 0) + 1; s.lg = (s.lg || 0) + rec.g;   // V.0.44.0: le presenze e i gol del solo campionato
    if (pm.pos) { rec.pos = pm.pos; s.posti = s.posti || {}; s.posti[pm.pos] = (s.posti[pm.pos] || 0) + 1; }
    if (pm.senior) { s.presPS++; if (p.status === 'youth') ssAgg(s, rec); }
    const cs = S.clubStats[pm.clubId] || (S.clubStats[pm.clubId] = { pres: 0, gol: 0, stagioni: [] });
    cs.pres++; cs.gol += rec.g;
    p.rep = clamp(p.rep + (rec.voto - 6.3) * 0.02 * (pm.senior ? (10 - wlT(S.clubs[pm.clubId])) / 3 : 0.3), 0, 100);
    p.fid = clamp(p.fid + (rec.voto - 6.2) * 1.5, 0, 100);
    if (typeof matchDiscipline === 'function') matchDiscipline(rec, pm);
  } else if (pm.why === 'squalificato' || (pm.why === 'infortunato' && p.squal > 0)) {   // la squalifica si sconta nelle partite della squadra, anche da infortunato
    p.squal--; p.served = { s: S.season, w: S.week, opp: rec.opp };
    if (pm.why === 'infortunato') rec.why = 'infortunato (e squalificato)';
  }
  else if (pm.why === 'fuori per scelta del mister') p.benched--;
  if (!pm.senior || p.status === 'senior' || pm.played) S.ss.team++;   // un ragazzo aggregato: le partite della prima squadra contano solo se ha giocato
  S.myRes.push(rec);
  if (S.myRes.length > 60) S.myRes.shift();
  return rec;
}

/* ---------- settimana ---------- */
function inSeason() { return S.week >= 2 && S.week <= 39; }

function weekly(pm) {
  const p = S.player, age = ageFloat(), c = myClub();
  const tw = trainingWeek(); S.wfocus = tw.f;
  const fac = c ? TIERS[c.tier].fac + (c.facB || 0) * 0.02 : 0.08;
  const volF = clamp(0.72 + 0.06 * tw.n + 0.06 * tw.extraN, 0.6, 1.4);
  const trainQ = (0.55 + fac * 0.75) * volF * tw.im.g;
  const playQ = !inSeason() ? 0.95 : (pm && pm.played ? 1.15 : (p.status === 'free' ? (p.disc ? 1.0 : 0.75) : 0.85));
  const mor = 0.8 + p.morale / 250;
  const gA = a => typeof gpAge === 'function' ? gpAge(a) : a;   // V.0.87.0: il profilo di crescita (precoce, tardivo, longevo)
  const target = p.pa * interp(AGE_CURVE, gA(age));
  const cur = ovr();
  let d;
  // crescita naturale (si cresce con l'età, come i compagni) + recupero verso il proprio potenziale
  const q = trainQ * playQ * mor * (typeof vitaGrowMul === 'function' ? vitaGrowMul() : 1), slope = Math.max(0, p.pa * (interp(AGE_CURVE, gA(age)) - interp(AGE_CURVE, gA(age - 1 / 52))));
  if (target > cur) d = slope * clamp(q, 0.6, 1.3) + (target - cur) * 0.02 * q;
  else d = (target - cur) * 0.028 / Math.sqrt(tw.im.g);
  d += gauss() * 0.035;
  if (p.injury > 0) d = Math.min(d, 0) - 0.015;
  applyGrowth(d);
  if (age >= 10 && age <= 22) { S.env.sum += (0.55 + fac * 0.75) * playQ * mor; S.env.n++; }
  if (age >= 6.5 && age <= 23) {
    S.env.ws = (S.env.ws || 0) + (tw.work == null ? 0 : tw.work); S.env.wn = (S.env.wn || 0) + (tw.work == null ? 0 : 1);
    if (tw.off) S.env.wx = (S.env.wx || 0) + tw.extraN * tw.im.g;            // chi si allena anche in vacanza
  }

  // condizione e morale
  if (pm && pm.played) p.cond = clamp(p.cond - pm.mins / 9, 40, 100);
  p.cond = clamp(p.cond + 16 + tw.im.c + tw.rec - tw.load * 1.1 * tw.im.g - (typeof vitaCondCost === 'function' ? vitaCondCost() : 0), 30, 100);   // V.0.27.0: chi lavora arriva più stanco
  if (tw.cost) p.money = Math.max(0, p.money - tw.cost);
  if (pm) {
    if (pm.played) p.morale += pm.starter ? 2.5 : 1;
    else if (age >= 13 && pm.why !== 'infortunato' && pm.why !== 'in permesso') p.morale -= 2.5;
    if (pm.result) p.morale += pm.result.gf > pm.result.ga ? 1 : pm.result.gf < pm.result.ga ? -1 : 0;
  }
  if (p.status === 'free' && inSeason() && !p.disc) { p.morale -= 1.5; S.freeWeeks++; }
  p.morale = clamp(p.morale + (65 - p.morale) * 0.03, 5, 100);

  // rapporto con lo spogliatoio
  if (c) {
    const old = p.sp == null ? 50 : p.sp; let d = (50 - old) * 0.01;
    if (tw.sched > 0) d += tw.skipped ? -0.7 * tw.skipped : 0.35;
    if (tw.skipMatch) d -= 3;
    if (tw.tribuna && age >= 9) d += tw.tribuna > 0 ? 1.2 : -1;
    if (pm && pm.played && pm.rec && pm.rec.voto != null) d += (pm.rec.voto - 6.2) * 0.6;
    if (p.captain) d += 0.2;
    spAdd(d);
    if (age >= 11 && old >= 25 && p.sp < 25) addMsg('Spogliatoio', 'Ti senti isolato', 'Nello spogliatoio parlano poco con te. Assenze, musi lunghi, qualche risposta di troppo: i compagni ti considerano uno che pensa solo a sé.');
    if (age >= 11 && old < 80 && p.sp >= 80) addMsg('Spogliatoio', 'Uno dei leader', 'I compagni ti cercano, ti ascoltano e ti difendono: sei diventato uno dei punti di riferimento dello spogliatoio.');
    p.morale = clamp(p.morale + (p.sp - 50) * 0.015, 5, 100);
  }
  // anche i compagni delle giovanili crescono settimana dopo settimana (non solo a inizio stagione)
  if (c && S.rosters && S.rosters.Y && S.rosters.Y.clubId === c.id && age < 21) {
    const g = c.youth * (interp(AGE_CURVE, age) - interp(AGE_CURVE, age - 1 / 52));
    S.rosters.Y.list.forEach(x => { x.ovr = Math.round((x.ovr + g * rnd(0.6, 1.4)) * 100) / 100; });
    S.rosters.Y.str = (S.rosters.Y.str || 0) + g;
  }
  // fiducia del mister
  if (c && tw.sched > 0) {
    const old = p.fid;
    p.fid = clamp(p.fid + (tw.skipped ? -1.6 * tw.skipped : 0.6) + tw.im.fid + (tw.skipMatch ? -6 : 0) + (50 - p.fid) * 0.015, 0, 100);
    if (old >= 25 && p.fid < 25) addMsg('Mister ' + misterName(), 'Così non va', 'Il mister ti ha preso da parte: "Agli allenamenti ti vedo poco e senza voglia. Se continui così, in campo non ci vai."');
    if (old < 80 && p.fid >= 80) addMsg('Mister ' + misterName(), 'Il mister crede in te', '"Ti stai impegnando come pochi. Continua così e lo spazio te lo guadagni."');
  }

  // infortuni
  if (p.injury > 0) {
    p.injury--;
    if (p.injury === 0) addMsg('Staff medico', 'Recupero completato', 'Sei di nuovo a disposizione dopo: ' + p.injuryName + '.');
  } else {
    const risk = (0.0025 * tw.im.inj * tw.inj * (0.5 + tw.load * 0.08) + (pm && pm.played ? 0.011 * pm.frac : 0)) * (age > 31 ? 1.5 : age < 12 ? 0.4 : 1) * (1.3 - p.cond / 330);
    if (pm && pm.played && !injuredIn(S.week) && R() < (p.ruolo === 'D' || p.ruolo === 'A' ? 0.007 : 0.004) * (age < 12 ? 0.3 : 1)) concussion();   // V.0.39.0: il protocollo commozione
    else if (R() < risk) injure();
  }
  // stipendio
  if (p.contract && p.contract.salary) p.money += p.contract.salary / 52 * (1 - (p.agent && p.agent.c ? p.agent.c / 100 : 0));   // il procuratore prende la sua percentuale
}

// V.0.39.0: colpo alla testa in partita: si esce subito e si rientra per gradi (protocollo commozione cerebrale)
function concussion() {
  const p = S.player; p.injury = rint(1, 2); p.injuryName = 'commozione cerebrale (protocollo)'; p.cond = clamp(p.cond - 10, 30, 100);
  addMsg('Staff medico', 'Protocollo commozione cerebrale', `In uno scontro di gioco hai preso un colpo alla testa. Come prevede il protocollo sei uscito subito (il cambio per commozione non conta tra i cambi) e il medico ti ha visitato a bordo campo.\n\nRientro per gradi, senza saltare passaggi:\n1. riposo completo, niente schermi;\n2. camminata e cyclette leggera;\n3. corsa e lavoro senza contatto;\n4. allenamento completo con la squadra;\n5. il via libera del medico e la partita.\n\nSe torna un sintomo si riparte dal passo prima. Stop previsto: ${p.injury} ${p.injury > 1 ? 'settimane' : 'settimana'}.`);
}
function injure() {
  const p = S.player, x = R();
  let w, nm;
  if (x < 0.68) { w = rint(1, 3); nm = pick(INFORTUNI_LIEVI); }
  else if (x < 0.95) { w = rint(4, 10); nm = pick(INFORTUNI_MEDI); }
  else { w = rint(20, 40); nm = pick(INFORTUNI_GRAVI); }
  p.injury = w; p.injuryName = nm;
  if (w >= 20) {
    const loss = rnd(1, 6); p.pa = Math.max(15, p.pa - loss); p.pa0 = Math.max(15, p.pa0 - loss);
    if (R() < 0.12 + (ageNow() > 30 ? 0.15 : 0)) {
      addMsg('Staff medico', 'Infortunio gravissimo: ' + nm,
        'I medici sono molto pessimisti: rientrare sarà durissimo e potresti non tornare più quello di prima. ' +
        'Puoi provarci comunque oppure chiudere qui la carriera.', { type: 'career', state: 'open' });
      const l2 = rnd(5, 15); p.pa = Math.max(15, p.pa - l2); p.pa0 = Math.max(15, p.pa0 - l2);
      return;
    }
  }
  const inMatch = S._pmPlayed && R() < 0.7;   // V.0.25.2: se in settimana hai giocato, spesso ti sei fatto male in partita (la notizia arriva dopo la partita)
  addMsg('Staff medico', 'Infortunio: ' + nm, (inMatch ? 'Ti sei fatto male in partita. ' : 'Ti sei fatto male in allenamento. ') + 'Tempo di recupero stimato: ' + (w === 1 ? 'una settimana' : w + ' settimane') + '.');
}

/* ---------- messaggi ---------- */
const MUST_RE = /Esoner|Verdetti|Riepilogo della stagione|Bilancio stagione|Fine dei prestiti|Licenzia|Promoss|Retrocess|Infortun|Squalificat|Convocat|Rinnovo|scadenza|Ti vogliono|fa sul serio|Rivenduto|recompra/i;
// V.0.166.0: i nomi arrivano da fuori e l'articolo si accorda dopo: «al Alto Adige» → «all'Alto Adige», «a Angers» → «ad Angers», «il 8°» → «l'8°».
// Dentro un nome proprio («Punta del Este») non si tocca niente: la parola prima ha la maiuscola.
function txIt(s) {
  if (typeof s !== 'string' || !s) return s;
  const nome = (t, i, a) => (a === 'del' ? /(^|[^a-zà-ɏ])[A-ZÀ-Ý][^\s:.,;!?»]*\s$/ : /[^.:!?«\n]\s[A-ZÀ-Ý][^\s:.,;!?»]*\s$/).test(t.slice(Math.max(0, i - 40), i));
  return s.replace(/(^|[^A-Za-zÀ-ɏ'])(il|al|dal|del|nel|sul) (?=(?:8\d?|11)°)/g, (m, p, a) => p + (a === 'il' ? 'l\'' : a + 'l\''))
    .replace(/(^|[^A-Za-zÀ-ɏ'])(il|al|dal|del|nel|sul) (?=[AEIOUÀÈÉÍÓÖÚ][a-zà-ɏ])/g, (m, p, a, i, t) => nome(t, i + p.length, a) ? m : p + (a === 'il' ? 'l\'' : a + 'l\''))
    .replace(/(^|[.:!?«•\n]\s*)Il (?=[AEIOUÀÈÉÍÓÖÚ][a-zà-ɏ])/g, '$1L\'')   // a inizio frase: «Il Alto Adige» → «L'Alto Adige»
    .replace(/(^|[^A-Za-zÀ-ɏ'])a (?=[AÀ][a-zà-ɏ])/g, (m, p, i, t) => nome(t, i + p.length) ? m : p + 'ad ');
}
function addMsg(from, title, body, extra) {
  title = txIt(title); body = txIt(body); if (extra && Array.isArray(extra.opts)) extra.opts = extra.opts.map(txIt);
  // V.0.146.0: ogni notizia ha la firma di chi può mandarla (pnSign, js/persone.js); f0 = la voce di prima
  let sg = null; const f0 = from; if (typeof pnSign === 'function') try { sg = pnSign(from, title, body, extra); } catch (e) { console.error(e); }
  if (sg) from = sg.f; else if (typeof figSign === 'function') from = figSign(from);
  // V.0.25.2: le seconde squadre (Under 23, Futuro) non hanno settore giovanile: il posto nelle giovanili è della prima squadra
  const of = extra && extra.offer;
  // V.0.26.0: chi ti ha visto andare via male (un allenatore, un presidente) ti chiude la porta
  if (of && !of.re && of.clubId != null && extra && ((extra.type === 'offer' && of.kind === 'senior' && !of.renew && of.clubId !== (S.player && S.player.clubId)) || extra.type === 'joboffer' || extra.type === 'execjob') && typeof bondClubBlock === 'function') {
    const bb = bondClubBlock(of.clubId);
    if (bb && R() < 0.85) { if (typeof exNote === 'function') exNote('blk' + of.clubId, 'Una porta chiusa', `${S.clubs[of.clubId].name} stava pensando a te, ma lì c'è ${bb.n}: tra voi non era finita bene e non se n'è fatto niente.`); return null; }
  }
  // V.0.25.2: in prestito il cartellino è della tua società: nessuna squadra può comprarti o tesserarti finché il prestito non finisce
  if (of && !of.re && of.kind === 'senior' && !of.renew && S.player && S.player.loan && (!S.mode || S.mode === 'player') && of.clubId !== S.player.loan.o) {
    const x = S.clubs[of.clubId], M = S.mkLoanNote || -99, now = S.season * 60 + S.week;
    if (x && now - M >= 8) { S.mkLoanNote = now; S.msgs.unshift({ id: ++S.msgId, from: S.player.agent ? 'Il tuo procuratore' : 'Voci di mercato', title: 'Interesse per te: ' + x.name, season: S.season, week: S.week, read: false, must: 0,
      body: `${x.name} (${lgName(x)}) si è informata su di te. Giochi in prestito con ${club(S.player.clubId).name}, ma il cartellino appartiene a ${club(S.player.loan.o).name}: finché dura il prestito nessuno può trattare il tuo trasferimento. Se ne riparla a fine prestito.` }); }
    return null;
  }
  // V.0.27.0: la famiglia nelle offerte
  if (of && of.clubId != null && extra && (extra.type === 'offer' || extra.type === 'joboffer' || extra.type === 'execjob') && !of.renew && typeof vitaOfferNote === 'function') body = (body || '') + vitaOfferNote(of.clubId);
  if (of && of.kind === 'youth' && S.clubs[of.clubId] && S.clubs[of.clubId].parent != null) {
    const b = S.clubs[of.clubId], a = S.clubs[b.parent], fx = t => typeof t === 'string' ? t.split(b.name).join(a.name) : t;
    if (S.player && S.player.clubId === a.id) return null;
    from = fx(from); title = fx(title); body = fx(body); extra = Object.assign({}, extra, { offer: Object.assign({}, of, { clubId: a.id }) });
  }
  S.msgs.unshift(Object.assign({ id: ++S.msgId, from, title, body, season: S.season, week: S.week, read: false, must: MUST_RE.test(title) ? 1 : 0 }, sg ? { f0, pn: sg.w } : {}, extra || {}));
  if (S.msgs.length > 150) S.msgs.pop();
  return S.msgs[0];
}
function openOffers() { return S.msgs.filter(m => m.state === 'open'); }

/* ---------- mercato e offerte ---------- */
function salaryFor(tier, o) {
  const base = [600000, 160000, 45000, 18000, 9000, 4500, 2000, 900, 300][tier];
  const ref = TIERS[tier].base;
  return Math.round(base * Math.pow(1.09, o - ref) / 100) * 100;
}
function perf() { const v = S.ss.voti; return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 6.2; }
/* V.0.43.0: cambi squadra a stagione in corso: ogni squadra ha la sua riga in Carriera, con i suoi numeri.
   Al cambio si fotografano i numeri accumulati fin lì (S.ssPart); a fine stagione le righe sono le differenze tra una foto e l'altra */
function ssSnap(old, label) {
  const s = S.ss; if (!s || !old) return;
  if (S.week < 2 || S.week >= END_WEEK || (S.hist || []).some(x => x.stagione === seasonLabel(S.season))) return;   // fuori stagione il cambio è un'estate, non una mezza stagione
  (S.ssPart = S.ssPart || []).push({ club: old.name, clubId: old.id, squadra: label, eta: ageNow(), pres: s.pres, presPS: s.presPS, gol: s.gol, ass: s.ass, nv: s.voti.length, s: S.season, ag: s.ag || null, y: S.player.status === 'youth' ? 1 : 0 }); s.ag = null;
}
// V.0.144.0: le presenze in prima squadra di chi è ancora nelle giovanili si contano a parte
function ssAgg(s, rec) { const a = s.ag || (s.ag = { p: 0, g: 0, a: 0, v: 0 }); a.p++; a.g += rec.g || 0; a.a += rec.a || 0; a.v += rec.voto || 6; }
function ssSplit(r, a) {   // la riga delle giovanili diventa due: giovanili e prima squadra
  if (!a || !a.p) return [r]; const n = r.pres - a.p, tot = (r.voto || 0) * r.pres, r2 = x => Math.round(x * 100) / 100, m = / \+ prima squadra \((.*)\)$/.exec(r.squadra || '');
  const y = Object.assign({}, r, { squadra: String(r.squadra || '').replace(/ \+ prima squadra \(.*\)$/, ''), pres: n, presPS: 0, gol: r.gol - a.g, ass: r.ass - a.a, voto: n > 0 && r.voto ? r2((tot - a.v) / n) : null });
  const s = Object.assign({}, r, { squadra: 'Prima squadra (' + (m ? m[1] : lgName(club(r.clubId))) + ')', pres: a.p, presPS: a.p, gol: a.g, ass: a.a, voto: r2(a.v / a.p), note: 'aggregato dalle giovanili' });
  return n > 0 ? [s, y] : [s];
}
// le righe della stagione: una per squadra (l'ultima è quella di adesso)
function ssRows(last) {
  const s = S.ss; let parts = (S.ssPart || []).filter(x => x.s === S.season), out = [];
  let prev = { pres: 0, presPS: 0, gol: 0, ass: 0, nv: 0 };
  const avg = (a, b) => { const v = s.voti.slice(a, b); return v.length ? Math.round(v.reduce((x, y) => x + y, 0) / v.length * 100) / 100 : null; };
  parts.forEach(x => { out.push({ stagione: seasonLabel(S.season), eta: x.eta, club: x.club, clubId: x.clubId, squadra: x.squadra, pres: x.pres - prev.pres, presPS: x.presPS - prev.presPS, gol: x.gol - prev.gol, ass: x.ass - prev.ass, voto: avg(prev.nv, x.nv), note: x.clubId === last.clubId && x.y ? 'fino al passaggio in prima squadra' : 'fino al cambio di squadra' }); prev = x; });
  out.push(Object.assign({}, last, { pres: s.pres - prev.pres, presPS: s.presPS - prev.presPS, gol: s.gol - prev.gol, ass: s.ass - prev.ass, voto: avg(prev.nv, s.voti.length) }, parts.length && !last.note ? { note: 'da metà stagione' } : {}));
  // promosso in prima squadra a fine stagione, senza ancora giocarci: la stagione resta quella delle giovanili
  const lx = out[out.length - 1], pv = out[out.length - 2]; let ag = s.ag;
  if (pv && !lx.pres && pv.clubId === lx.clubId && parts[parts.length - 1].y) { out.splice(-2, 2, Object.assign(lx, { squadra: pv.squadra, pres: pv.pres, presPS: pv.presPS, gol: pv.gol, ass: pv.ass, voto: pv.voto, note: lx.note === 'da metà stagione' ? '' : lx.note })); ag = parts[parts.length - 1].ag; parts = parts.slice(0, -1); }
  return out.reduce((l, r, i) => l.concat(ssSplit(r, i < parts.length ? parts[i].ag : ag)), []);
}
function ssRiga(x) { return `${x.squadra} · ${x.pres} presenz${x.pres === 1 ? 'a' : 'e'}${S.player.ruolo === 'P' ? '' : `, ${x.gol} gol, ${x.ass} assist`}${x.voto ? `, voto medio ${x.voto.toFixed(2)}` : ''}`; }
function youthStrAt(c, age) { return c.youth * interp(AGE_CURVE, age); }

function genOffers(intensity) {
  const p = S.player; if (p.status === 'retired') return;
  if (p.injury >= 8) intensity *= 0.3;
  const agq = typeof agentQ === 'function' ? agentQ() : 0; intensity *= 1 + agq / 30;      // un buon procuratore ti propone in giro                          // chi è fermo a lungo interessa poco
  if (openOffers().filter(m => m.type === 'offer').length >= 3) return;
  // V.0.34.0: appena firmato con una squadra nuova le offerte si fermano (per mezza stagione arrivano solo le occasioni molto grandi)
  if (p.clubId !== p.lastCl) { p.lastCl = p.clubId; p.signW = bondNow(); }
  const fresh = p.signW != null && bondNow() - p.signW < 20 && p.clubId != null;
  if (fresh) intensity *= 0.08;
  const o = ovr(), age = ageFloat(), c = myClub();
  const pf = perf(), pfac = clamp(1 + (pf - 6.4) * 1.2, 0.3, 2.5);
  const nextD = yearsFromBirth() + (S.week >= END_WEEK ? 1 : 0);
  const has = id => S.msgs.some(m => m.type === 'offer' && m.state === 'open' && m.offer.clubId === id);

  // settore giovanile
  if (p.status === 'youth' && nextD <= 19 && age >= 6) {
    const cur = youthStrAt(c, age);
    const cands = ytc().filter(x => x.id !== c.id && !has(x.id) && youthStrAt(x, age) > cur + 1.2 && youthStrAt(x, age) < o + 2.5 &&
      (age >= 13.5 ? (TIERS[x.tier].pro || cityDist(x, p) < 6) : cityDist(x, p) < 9));   // V.0.84.0: i dilettanti cercano ragazzi vicino a casa; il convitto lontano è dei professionisti
    cands.sort((a, b) => b.youth - a.youth);
    // chi non gioca mai riceve proposte da società dove avrebbe spazio
    const ratio = S.ss.team ? S.ss.pres / S.ss.team : 1;
    if (age >= 12.5 && ratio < 0.4 && (S.ss.team >= 6 || S.week >= END_WEEK)) {
      const more = shuffle(ytc().filter(x => x.id !== c.id && !has(x.id) && cityDist(x, p) < 10 &&
        youthStrAt(x, age) <= o + 1 && youthStrAt(x, age) >= o - 7));
      if (more.length && R() < 0.3 * intensity) {
        const x = more[0];
        addMsg('Settore giovanile — ' + x.name, 'Da noi giocheresti titolare', `${x.name} (${lgName(x)}) sa che trovi poco spazio e ti propone di passare nel suo settore giovanile, dove giocheresti con continuità.`,
          { type: 'offer', state: 'open', offer: { clubId: x.id, kind: 'youth' }, exp: S.week + 4 });
      }
    }
    for (const x of cands.slice(0, 6)) {
      if (R() < 0.05 * intensity * pfac) {
        const pro = TIERS[x.tier].pro;
        addMsg('Osservatori — ' + x.name, (pro ? 'Provino superato: ' : 'Proposta da ') + x.name,
          `Gli osservatori di ${x.name} (${lgName(x)}) ti hanno seguito e vorrebbero inserirti nel loro settore giovanile.` +
          (age >= 14 && TIERS[x.tier].pro && cityDist(x, p) > 15 ? ' Vivresti nel convitto della società, lontano da casa.' : ''),
          { type: 'offer', state: 'open', offer: { clubId: x.id, kind: 'youth' }, exp: S.week + 4 });
        break;
      }
    }
  }
  // prima squadra / dilettanti / professionisti
  const canSenior = p.status === 'senior' || p.status === 'free' || (p.status === 'youth' && (nextD >= 20 || (age >= 16 && o > 30)));
  if (canSenior) {
    const lo = o - (p.status === 'free' ? 11 : 7), hi = o + 2;
    const curTier = c && p.status === 'senior' ? c.tier : 9;
    const cands = itc().filter(x => (!c || x.id !== c.id) && !has(x.id) && x.str >= lo && x.str <= hi + underBonus(x.tier, age + 0.5) && x.tier <= curTier + 1 && (!fresh || x.tier < curTier)
      && (TIERS[x.tier].pro || x.nat || cityDist(x, p) <= (x.tier === 3 ? 25 + p.rep / 2 : 9 + p.rep / 6)))   // V.0.84.0: i dilettanti cercano vicino a casa (la Serie D un po' più lontano)
      .sort((a, b) => b.str - a.str);
    // V.0.34.0: la famiglia si è trasferita: prima le squadre vicino a casa nuova (anche una categoria o due più in basso)
    const sk = S.vita && S.vita.seek, nearSk = x => typeof vitaNearSeek === 'function' ? vitaNearSeek(x) : sk && !x.nat && cityDist(x, sk) * 11 <= 60;
    if (sk) { cands.push(...itc().filter(x => nearSk(x) && (!c || x.id !== c.id) && !has(x.id) && !cands.includes(x) && x.str <= hi + 2 && x.str >= lo - 6)); cands.sort((u, v) => (nearSk(v) ? 1 : 0) - (nearSk(u) ? 1 : 0)); }
    // in Terza e Seconda Categoria c'è posto per tutti, vicino a casa
    if (p.status !== 'senior' && cands.length < 2) cands.push(...shuffle(itc().filter(x => x.tier >= 7 && cityDist(x, p) < 8 && !has(x.id))).slice(0, 3));
    const repF = 1 + p.rep / 25;
    const chance = (p.status === 'free' ? 0.09 : 0.035) * intensity * pfac * repF;
    let made = 0;
    for (const x of cands.slice(0, 12)) {
      if (made >= 1) break;
      if (R() < chance * (sk && nearSk(x) ? 4 : 1)) {
        made++;
        const years = age < 24 ? rint(2, 4) : age > 32 ? 1 : rint(1, 3);
        const sal = Math.round(salaryFor(x.tier, o) * rnd(0.85, 1.15) * (1 + agq * 0.004) * (x.nat ? fxSal(x) : 1) / 100) * 100;
        if (typeof pOfferRoute === 'function' && pOfferRoute(x, years, sal)) continue;   // sei sotto contratto: l'offerta passa dalla tua società
        addMsg('Direttore sportivo — ' + x.name, 'Offerta di contratto: ' + x.name,
          `${x.name} (${lgName(x)}) ti offre un contratto di ${years} ${years > 1 ? 'anni' : 'anno'}` +
          ` a ${eur(sal)} lordi a stagione${x.tier >= 4 ? ' (rimborso spese da dilettante)' : ''}.`,
          { type: 'offer', state: 'open', offer: { clubId: x.id, kind: 'senior', years, salary: sal, k: rnd(0.95, 1.1) }, exp: S.week + 3 });
      }
    }
  }
  if (typeof fxOffers === 'function') fxOffers(intensity, has);   // dall'estero
}
function eur(n) { return n.toLocaleString('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }); }

function acceptOffer(msgId) {
  const m = S.msgs.find(x => x.id === msgId); if (!m || m.state !== 'open') return;
  const p = S.player;
  if (m.type === 'career') { m.state = 'accepted'; retire('infortunio'); return; }
  if (m.type === 'joboffer') { if (S.mode === 'exec') { if (!S.coach || !S.coach.hist) initCoach(); else S.mode = 'coach'; if (S.exec && S.exec.job) { closeExecSeason('Tornato ad allenare'); S.exec.job = null; S.exec.cl = null; S.exec.board = null; } } coachAcceptOffer(m); return; }
  if (m.type === 'execjob') { execAcceptJob(m); return; }
  if (m.type === 'sellofer') { execAcceptSale(m); return; }
  if (m.type === 'offer' && m.offer && m.offer.kind === 'senior' && !m.offer.renew && p.loan && m.offer.clubId !== p.loan.o) {   // salvataggi di prima: offerte arrivate durante un prestito
    m.state = 'expired'; m.res = 'Sei in prestito: il cartellino non è della società che ha trattato, l\'accordo non è valido.'; toast('Sei in prestito: questa offerta non è valida'); return; }
  if (m.type === 'mkrisc') { const t = mkRiscatto(m, true); if (typeof toast === 'function') toast(t); return; }
  if (m.type === 'execswitch') { execAcceptSwitch(m); return; }
  const o = m.offer, x = club(o.clubId);
  m.state = 'accepted';
  // le altre offerte decadono
  S.msgs.forEach(z => { if (z !== m && z.type === 'offer' && (z.state === 'open' || (z.state === 'neg' && o.kind !== 'renew'))) { if (z.state === 'neg') z.res = 'Hai firmato altrove: la trattativa si chiude.'; z.state = 'expired'; } });
  if (typeof trfDefer === 'function' && trfDefer(m)) return;   // V.0.163.0: a mercato chiuso è solo un accordo per la prossima finestra
  if (o.kind === 'renew') { p.contract.years += o.years; p.contract.salary = o.salary; p.pre = null; addMsg('Società', 'Rinnovo firmato', 'Hai rinnovato con ' + x.name + '.'); return; }
  if (o.pz) { p.pre = { clubId: x.id, years: o.years, salary: o.salary }; addMsg('Segreteria — ' + x.name, 'Precontratto firmato', `Hai firmato con ${x.name}: ci andrai a parametro zero quando scade il tuo contratto, a fine stagione. Fino ad allora resti dove sei.`); return; }
  if (o.loan) {
    const own = myClub(), ct = Object.assign({}, p.contract);
    moveTo(x.id, 'senior', { years: ct.years, salary: ct.salary }); p.contract = ct;
    const t = o.lt || { f: o.dr ? 'dr' : 'pre', ws: 100, d: 1 };
    p.loan = Object.assign({ o: own.id, u: lnEnd(t.d), dr: t.f !== 'pre' ? 1 : 0, up: o.up || 0 }, t); p.req = null; delete p.rb;
    addMsg('Segreteria — ' + own.name, 'In prestito al ' + x.name, `Vai in prestito al ${x.name}: ${lnDesc(p.loan).toLowerCase()}. ${t.f === 'ob' ? 'Poi resti lì a titolo definitivo.' : 'Poi torni al ' + own.name + (t.f === 'pre' ? '.' : ', a meno che scatti il riscatto.')}`); return;
  }
  if (o.fee) p.req = null;
  if (o.kind === 'youth') moveTo(x.id, 'youth', null);
  else moveTo(x.id, 'senior', { years: o.years, salary: o.salary });
}
function declineOffer(msgId) {
  const m = S.msgs.find(x => x.id === msgId); if (!m || m.state !== 'open') return;
  if (m.type === 'mkrisc') { mkRiscatto(m, false); return; }
  m.state = 'declined'; if (typeof trfCutNo === 'function') trfCutNo(m);
}
function moveTo(cid, status, contract) {
  const p = S.player, old = myClub(), x = club(cid);
  // anche tu compari nel riepilogo mensile dei movimenti (come arrivo nella nuova squadra)
  if (typeof mktLog === 'function' && (S.mode === 'player' || !S.mode)) {
    const cat = status === 'youth' ? ((typeof youthCat === 'function' && youthCat(x)) || { name: 'Settore giovanile' }).name : null;
    (S.mktLog = S.mktLog || []).push({ n: 'Tu (' + p.nome + ' ' + p.cognome + ')', r: ROLES[p.ruolo].name.toLowerCase(), a: ageNow(), from: old ? old.id : -1, to: cid, t: p.loan ? 'prestito' : old ? (contract && contract.years ? 'acquisto' : 'firma') : 'firma', cat: cat || 'Prima squadra', d: S.week, me: 1 });
  }
  if (old && (old.id !== cid || (p.status !== status && p.status !== 'free'))) ssSnap(old, myLabel());   // V.0.43.0: i numeri fatti con la vecchia squadra restano suoi; V.0.144.0: anche dalle giovanili alla prima squadra della stessa società
  closeClubSpell();
  // V.0.41.1: cambi squadra, si riparte da zero con la società nuova: niente richieste di cessione vecchie, e il numero di maglia va richiesto di nuovo
  const changed = !old || old.id !== cid;
  if (changed) { p.req = null; delete p.rb; if (p.rq) { p.rq.pend = []; p.rq.cd = {}; } }   // le richieste fatte alla vecchia società non valgono più
  let numTxt = '';
  if (changed && status === 'senior' && p.maglia != null) {
    if (R() < clamp(0.3 + (p.rep || 0) / 200, 0.3, 0.75)) numTxt = ` Il ${p.maglia} è libero: la maglia con il tuo numero ti aspetta nello spogliatoio.`;
    else { numTxt = ` Il ${p.maglia} qui ce l'ha già un compagno: per ora prendi un altro numero (puoi chiedere il tuo alla società).`; p.maglia = null; }
  }
  p.clubId = cid; p.status = status; p.callUp = false; p.captain = false; p.benched = 0; p.fid = clamp(50 + p.rep / 5, 0, 80); S.rosters = {};
  p.sp = S.friendAt && S.friendAt.clubId === cid ? 62 : 45;              // compagni nuovi (o il tuo amico)
  p.contract = contract ? { years: contract.years, salary: contract.salary } : null;
  if (p.contract && S.week >= END_WEEK && S.week < JULY_W) p.contract.fresh = true;   // firmato a giugno: conta dalla stagione che inizia il 1° luglio
  S.freeWeeks = 0;
  S.spell = { clubId: cid, from: seasonLabel(S.season) };
  p.morale = clamp(p.morale + 10, 0, 100);
  addMsg('Segreteria — ' + x.name, 'Benvenuto a ' + x.name,
    (old ? 'Lasci ' + old.name + '. ' : '') + 'Da oggi sei un giocatore di ' + x.name + ' (' + lgName(x) + ').' +
    (status === 'youth' ? ' Giocherai nel settore giovanile.' : '') + numTxt);
  if (status === 'youth') buildYouthComp(); else S.youth = null;
  S.torneo = null;
  // a metà stagione il bilancio della stagione resta unico
}
function closeClubSpell() { /* riservato alle prossime versioni (storico trasferimenti) */ }

/* ---------- eventi del calendario ---------- */
// a inizio stagione il mister sceglie capitano e vice
function chooseCaptain() {
  const p = S.player, c = myClub(); if (!c || p.status === 'free' || p.status === 'retired') return;
  const age = ageNow(); if (age < 7) return;
  if (p.captain) return;
  const score = p.fid * 0.5 + (p.sp == null ? 50 : p.sp) * 0.5 + (p.status === 'youth' ? 0 : Math.min(8, (S.spell && S.season - +S.spell.from.slice(0, 4)) * 3) - (age < 23 ? 6 : 0));
  const m = misterName();
  // V.0.84.0: la fascia va a chi gioca. Se nel tuo ruolo ci sono più compagni più forti di te dei posti da titolare, niente fascia
  // (prima un portiere di riserva poteva essere capitano tre anni di fila con due presenze)
  let reg = true; try { ensureRosters(); const R0 = S.rosters && S.rosters[p.status === 'youth' ? 'Y' : 'S'], o = ovr(), sl = { P: 1, D: 4, C: 4, A: 2 }[p.ruolo] || 3;
    if (R0 && R0.list && !(S.youth && S.youth.base && p.status === 'youth')) reg = R0.list.filter(x => !x.me && x.ruolo === p.ruolo && x.ovr > o).length < sl; } catch (x) { }
  if (!reg) { p.vice = false; return; }
  if (score >= 70 && R() < 0.75) {
    p.captain = true; p.vice = false; p.morale = clamp(p.morale + 6, 0, 100); spAdd(3);
    addMsg('Mister ' + m, 'Sei il capitano', `Il mister ha deciso: quest'anno la fascia di capitano ${p.status === 'youth' ? 'della squadra' : 'della prima squadra'} è tua. Ti ha scelto per come ti alleni e per come stai con i compagni.`);
  } else if (score >= 60 && R() < 0.6) {
    p.vice = true;
    addMsg('Mister ' + m, 'Vice capitano', 'Il mister ti ha nominato vice capitano: quando il capitano non c\'è, la fascia la porti tu.');
  } else p.vice = false;
}
function calendarEvents() {
  const p = S.player, wk = S.week, c = myClub();
  // scadenza offerte
  S.msgs.forEach(m => { if (m.state === 'open' && m.exp && (m.exp < wk || (wk === 1 && m.exp > 40))) m.state = 'expired'; });

  if (wk === 20) { genOffers(0.8); checkCallUp(); }
  if (wk >= 21 && wk <= 24 && p.status === 'free') genOffers(1);
  if (p.status === 'free' && inSeason() && wk % 2 === 0 && (!p.disc || R() < 0.4)) genOffers(1);   // V.0.86.0: chi gioca a 5 ha una squadra: dal calcio a 11 lo cercano meno
  if (wk === 36 && p.status === 'senior' && p.contract && p.contract.years === 1 && !p.pre) renewalDecision();
  if (wk === 37 && p.status === 'youth' && yearsFromBirth() >= 19) firstTeamDecision();
  else if (wk === 37 && p.status === 'youth') youthConfirm();
  if (wk === END_WEEK) seasonEnd();
  if (wk > END_WEEK && wk <= 50) genOffers(wk <= 46 ? 1.2 : 0.6);
  if (p.status === 'free' && !p.disc && S.freeWeeks === 40)
    addMsg('Il tuo procuratore', 'Un anno senza squadra', 'È passato quasi un anno senza contratto. Puoi continuare ad allenarti da solo e sperare in una chiamata, oppure pensare al ritiro (lo trovi nel tuo profilo).');
  if (typeof pMarketWeek === 'function') pMarketWeek();
  if (typeof agWeek === 'function' && S.player.status !== 'retired') agWeek();   // V.0.25.3: il mandato al procuratore
  if (typeof bondWeek === 'function' && S.player.status !== 'retired') bondWeek();   // V.0.26.0: i legami
  if (typeof sysWeek === 'function') sysWeek();   // V.0.33.0: quanto capisci il sistema del mister
  if (typeof lwPlayerWeek === 'function') lwPlayerWeek();   // V.0.26.2: la tua società controlla il prestito
  if (typeof rqPlayerWeek === 'function') rqPlayerWeek();    // risposte alle tue richieste alla società
  if (typeof mktMonthly === 'function') mktMonthly();       // riepilogo mensile dei movimenti della società    // procuratore, prestiti, trattative del tuo contratto
  if (typeof dbOn === 'function' && dbOn()) {
    dbMarketWeek();
    if (wk === 25) dbSyncStr();
    if (wk === 14 || wk === 26) dbMidSeason();
  }
  if (wk === 3) chooseCaptain();
  if ((wk === 14 || wk === 26) && p.status !== 'youth') misterSacking();
  checkMister();
  if (wk === 36) buildTorneo();
  if (wk === END_WEEK && S.torneo) torneoEnd();
  provinoInvite();
  if (typeof playerEvents === 'function') playerEvents();
  if (typeof lifeWeek === 'function') lifeWeek();
  if (typeof fxWeek === 'function') { fxWeek(); nazWeek(); nazTournament(); }
  if (typeof natWeekAll === 'function') natWeekAll();   // le nazionali di tutti i paesi   // estero e nazionale             // vita di squadra: ritiro, tornei estivi, cena di Natale, feste
}
/* ---------- tornei di fine stagione e provini (bambini e ragazzi) ---------- */
const TORNEI = ['Memorial', 'Trofeo', 'Torneo', 'Coppa'];
function buildTorneo() {
  S.torneo = null;
  const p = S.player, c = myClub(); if (p.status !== 'youth' || !c) return;
  const cat = youthCat(c); if (!cat || cat.d > 14) return;
  const near = ytc().filter(x => x.id !== c.id && cityDist(x, c) < 8).sort((a, b) => cityDist(a, c) - cityDist(b, c));
  const big = shuffle(ytc().filter(x => x.id !== c.id && x.youth > c.youth + 4 && cityDist(x, c) < (cat.d <= 12 ? 7 : 12))).slice(0, 2);
  const teams = [c.id];
  for (const x of big.concat(shuffle(near.slice(0, 10)))) { if (teams.length >= 4) break; if (!teams.includes(x.id)) teams.push(x.id); }
  if (teams.length < 4) return;
  const age = cat.d - 0.6, str = {};
  teams.forEach(id => str[id] = Math.round(S.clubs[id].youth * interp(AGE_CURVE, age) * 10) / 10);
  const host = S.clubs[teams[1 + rint(0, 2)]];
  const name = pick(TORNEI) + ' ' + (R() < 0.5 ? 'Città di ' + host.city : host.name) + ' · ' + cat.name;
  const comp = makeComp('T', name, teams, 37, 39, 'youth', { str, base: cat.base, torneo: true });
  comp.rounds = comp.rounds.slice(0, teams.length - 1); comp.weeks = [37, 38, 39];
  S.torneo = comp;
  addMsg('Settore giovanile — ' + c.name, 'Torneo di fine stagione',
    `Finito il campionato, la squadra partecipa al "${name}": tre partite in tre weekend, a partire da sabato prossimo. Ci saranno anche ` +
    `${big.length ? big.map(x => x.name).join(' e ') + ' e ' : ''}gli osservatori di diverse società: è l'occasione per farsi notare.`);
}
function torneoEnd() {
  const t = S.torneo, p = S.player, c = myClub(); S.torneo = null;
  if (!c || !t.teams.includes(c.id)) return;
  const tb = sortedTable(t), pos = tb.findIndex(r => r.id === c.id) + 1;
  const mine = S.myRes.filter(r => r.comp === t.name), pres = mine.filter(r => r.played), g = mine.reduce((a, r) => a + r.g, 0);
  const vm = pres.length ? pres.reduce((a, r) => a + (r.voto || 6), 0) / pres.length : 0;
  if (pos === 1) { p.morale = clamp(p.morale + 8, 0, 100); (S.trophiesP = S.trophiesP || []).push({ season: S.season, name: t.name }); }
  addMsg('Settore giovanile — ' + c.name, pos === 1 ? 'Avete vinto il torneo!' : 'Torneo concluso: ' + pos + '° posto',
    `${t.name}. Classifica finale: ${tb.map((r, i) => (i + 1) + '. ' + S.clubs[r.id].name + ' ' + r.pt + ' pt').join(' · ')}.` +
    (pres.length ? ` Tu: ${pres.length} partite${S.player.ruolo === 'P' ? '' : ', ' + g + ' gol'}.` : ''));
  // gli osservatori presenti al torneo
  if (pres.length && vm >= 6.5) {
    const x = t.teams.map(id => S.clubs[id]).filter(x => x.id !== c.id && x.youth > c.youth + 1).sort((a, b) => b.youth - a.youth)[0];
    if (x && R() < 0.25 + (vm - 6.5) * 0.4 && !S.msgs.some(m => m.state === 'open' && m.offer && m.offer.clubId === x.id))
      addMsg('Osservatori — ' + x.name, 'Ti abbiamo visto al torneo',
        `Gli osservatori di ${x.name} (${lgName(x)}) erano al torneo e ti hanno notato. Ti propongono di entrare nel loro settore giovanile dalla prossima stagione.`,
        { type: 'offer', state: 'open', offer: { clubId: x.id, kind: 'youth' }, exp: S.week + 6 });
  }
}
// a fine stagione le società più importanti invitano i ragazzi ai provini
function provinoInvite() {
  const p = S.player, c = myClub(); if (p.status !== 'youth' || !c || p.injury > 0) return;
  const age = ageNow(); if (age < 6 || age > 15) return;
  if ((S.provinoS || 0) >= S.season * 10 + 3) return;              // massimo tre inviti a stagione
  if (S.msgs.some(m => m.ev === 'provino' && m.state === 'open')) return;
  const pf = perf(), o = ovr(), af = ageFloat(), wk = S.week, cur = youthStrAt(c, af);
  const endSeason = wk >= 33 && wk <= 46;
  if (!endSeason && (age < 10 || wk < 8 || wk > 30)) return;         // in stagione solo qualche invito, dai 10 anni
  const pr = (0.1 + Math.max(0, pf - 6.2) * 0.15 + (o > cur + 3 ? 0.08 : 0)) * (endSeason ? 1 : 0.2);
  if (R() > pr) return;
  // società un gradino sopra la tua, dove hai una possibilità vera
  const x = shuffle(ytc().filter(x => x.id !== c.id && youthStrAt(x, af) > cur + 1 && youthStrAt(x, af) < o + 4 && (age >= 13 || cityDist(x, p) < 10)))[0];
  if (!x) return;
  S.provinoS = Math.max(S.provinoS || 0, S.season * 10) + 1;
  addMsg('Osservatori — ' + x.name, 'Invito a un provino: ' + x.name,
    `${x.name} (${lgName(x)}) organizza i provini per la prossima stagione e ti invita a partecipare. ` +
    (age >= 14 && cityDist(x, p) > 15 ? 'È lontano: se ti prendono andresti in convitto. ' : '') + 'Una mattinata di esercizi e partitelle davanti ai loro tecnici.',
    { type: 'event', state: 'open', ev: 'provino', club: x.id, exp: Math.min(52, S.week + 2) });
}
// esito del provino: dipende da quanto sei forte rispetto ai ragazzi di quella società, più un po' di fortuna
function provinoResult(m) {
  if (!m || m.club == null) return { offers: 1 };
  if (S.player.injury > 0) return { morale: -2, _r: 'Sei infortunato: non puoi fare il provino. La società ti richiamerà più avanti.' };
  const p = S.player, x = S.clubs[m.club], af = ageFloat(), gap = ovr() - youthStrAt(x, af);
  const cond = (p.cond - 80) / 40, ch = clamp(0.5 + gap * 0.08 + (perf() - 6.3) * 0.25 + cond * 0.1 + gauss() * 0.1, 0.08, 0.9);
  // il giudizio dei tecnici: punti forti e punti deboli per il tuo ruolo
  const w = ROLES[p.ruolo].w, ks = Object.keys(w).sort((a, b) => p.attrs[b] - p.attrs[a]), nm = k => (ATTRS.find(a => a[0] === k) || [k, k])[1].toLowerCase();
  const giud = ` Giudizio dei tecnici: bene ${nm(ks[0])} e ${nm(ks[1])}, da migliorare ${nm(ks[ks.length - 1])}.`;
  if (R() < ch) {
    addMsg('Osservatori — ' + x.name, 'Provino superato: ' + x.name,
      `Hai convinto i tecnici di ${x.name}: ti vogliono nel loro settore giovanile.` + giud,
      { type: 'offer', state: 'open', offer: { clubId: x.id, kind: 'youth' }, exp: S.week + 4 });
    return { morale: 8, rep: 2, _r: 'Sei andato forte: ' + x.name + ' ti ha fatto un\'offerta (la trovi in Posta).' + giud };
  }
  return { morale: -5, attr: { det: 0.2 }, _r: 'Non è andata: ' + x.name + ' ti ringrazia e ti terrà d\'occhio.' + giud };
}
function checkCallUp() {
  const p = S.player, c = myClub();
  if (p.status !== 'youth' || ageFloat() < 15.5 || p.callUp) return;
  if (ovr() >= c.str - 4) {
    p.callUp = true;
    addMsg('Allenatore prima squadra', 'Aggregato alla prima squadra', `Il mister di ${c.name} ti ha aggregato alla prima squadra: potrai essere convocato in ${lgName(c)} pur restando nel settore giovanile.`);
  }
}
function renewalDecision() {
  const p = S.player, c = myClub(), o = ovr(), age = ageNow();
  if (o >= c.str - 6 && (age < 35 || o >= c.str)) {
    const years = age < 28 ? rint(2, 4) : age < 33 ? rint(1, 2) : 1;
    const sal = Math.round(salaryFor(c.tier, o) * rnd(0.9, 1.1) / 100) * 100;
    addMsg('Direttore sportivo — ' + c.name, 'Proposta di rinnovo', `${c.name} vuole rinnovarti il contratto: ${years} ${years > 1 ? 'anni' : 'anno'} a ${eur(sal)} a stagione.`,
      { type: 'offer', state: 'open', offer: { clubId: c.id, kind: 'renew', years, salary: sal }, exp: 52 });
  } else addMsg('Direttore sportivo — ' + c.name, 'Contratto in scadenza', `${c.name} non intende rinnovarti il contratto, che scade a fine stagione. Guardati intorno.`);
}
/* Fine stagione nelle giovanili: chi è troppo indietro rispetto ai compagni non viene confermato
   e scende in una società del suo livello (dai 10 anni; nell'attività di base giocano tutti). */
function youthConfirm() {
  const p = S.player, c = myClub(); if (!c || ageNow() < 10) return;
  const af = ageFloat() + 0.5, o = ovr(), gap = youthStrAt(c, af) - o;
  S.cut = null;
  if (gap < 6 || R() > clamp((gap - 5) * 0.2, 0, 0.85)) return;
  const all = ytc().filter(x => x.id !== c.id && cityDist(x, p) < 10 && youthStrAt(x, af) <= o + 2).sort((a, b) => youthStrAt(b, af) - youthStrAt(a, af)), near = all.filter(x => cityDist(x, p) < 4);   // V.0.163.0: prima quelle entro 40-45 km
  let opts = (near.length > 1 ? near : all).slice(0, 2);
  if (!opts.length) opts = ytc().filter(x => x.id !== c.id && cityDist(x, p) < 8 && x.youth < c.youth).sort((a, b) => a.youth - b.youth).slice(0, 2);   // sei indietro con tutti: ti cercano le società più piccole
  S.cut = { clubId: c.id, to: null };
  addMsg('Settore giovanile — ' + c.name, 'Non sei confermato',
    `Il responsabile del settore giovanile ti ha convocato con i tuoi genitori: per la prossima stagione ${c.name} non ti conferma. "Il livello qui è alto e rischieresti di non giocare mai: ti consigliamo una società dove puoi crescere giocando."` +
    (opts.length ? ` Ti hanno già cercato ${opts.map(x => x.name).join(' e ')}.\n\nDecidi tu, in Posta: se dici di sì a una società ci vai dal 1° luglio.` : '') + ` ${opts.length ? 'Se rifiuti, o non rispondi,' : '\n\nSe nessuno si fa avanti,'} ${tsFine(c)} e sei svincolato: libero di firmare con chi vuoi.`);
  const sent = opts.filter(trfInvita).map(x => x.id); S.cut.ids = sent; S.cut.to = sent.length ? sent[0] : null;
}
function applyCut() { S.cut = null; }   // V.0.164.0: nessuno viene spostato d'ufficio: chi non è confermato e non sceglie è svincolato dal 1° luglio (js/tessere.js)
function firstTeamDecision() {
  const p = S.player, c = myClub(), o = ovr(), ub = underBonus(c.tier, ageFloat() + 0.5);
  if (o >= c.str - 7 - ub) {
    const sal = Math.round(salaryFor(c.tier, o) * 0.8 / 100) * 100, years = rint(2, 3);
    addMsg('Direttore sportivo — ' + c.name, 'Il primo contratto in prima squadra', `${c.name} vuole tenerti: finito il settore giovanile ti offre ${years} anni in prima squadra a ${eur(sal)} a stagione.`,
      { type: 'offer', state: 'open', offer: { clubId: c.id, kind: 'senior', years, salary: sal }, exp: 52 });
  } else {
    addMsg('Settore giovanile — ' + c.name, 'Fine del percorso giovanile', `Con questa stagione finisce il tuo percorso nel settore giovanile di ${c.name}. La società non ti confermerà in prima squadra: dovrai trovarti un'altra squadra.`);
    // da fuoriquota fa comodo a qualcuno: chi deve schierare gli under cerca ragazzi usciti dalle giovanili
    const age = ageFloat() + 0.5, cands = shuffle(itc().filter(x => x.id !== c.id && x.tier >= 3 && x.tier <= 6 && underBonus(x.tier, age) &&
      x.str <= o + 2 + underBonus(x.tier, age) && x.str >= o - 6 && cityDist(x, p) < 14)).sort((a, b) => a.tier - b.tier);
    const x = cands[0];
    if (x) {
      const sal = Math.round(salaryFor(x.tier, o) * 0.7 / 100) * 100;
      addMsg('Direttore sportivo — ' + x.name, 'Cerchiamo un under', `${x.name} (${lgName(x)}) deve schierare dei giovani in campo e ti ha seguito in Juniores: ti offre un anno da under in prima squadra a ${eur(sal)}.`,
        { type: 'offer', state: 'open', offer: { clubId: x.id, kind: 'senior', years: 1, salary: sal }, exp: 52 });
    }
  }
}

// V.0.34.0: i riepiloghi di fine stagione arrivano dopo l'ultima partita (anche dopo playoff e playout della tua squadra)
function seasonSay(f, t, b) { const lastW = (S.postQ || []).filter(x => x.LM && x.s === S.season).reduce((m, x) => Math.max(m, x.w), 0); if (lastW && typeof postQAdd === 'function') postQAdd({ s: S.season, w: lastW, msg: [f, t, b] }); else addMsg(f, t, b); }
function seasonEnd() {
  const p = S.player, c = myClub(), s = S.ss;
  const label = myLabel();
  // promozioni e retrocessioni (prima squadra), con playoff e playout: le partite di spareggio contano nelle presenze
  const notes = promoteRelegate();
  const entry = { stagione: seasonLabel(S.season), eta: ageNow(), club: c ? c.name : 'Svincolato', clubId: c ? c.id : null,
    squadra: label, pres: s.pres, presPS: s.presPS, gol: s.gol, ass: s.ass, voto: s.voti.length ? Math.round(perf() * 100) / 100 : null, note: '' };
  if (c && notes[c.id]) entry.note = notes[c.id];
  if (c) { const cs = S.clubStats[c.id] || (S.clubStats[c.id] = { pres: 0, gol: 0, stagioni: [] }); if (!cs.stagioni.includes(entry.stagione)) cs.stagioni.push(entry.stagione); }
  const rows = ssRows(entry); S.ssPart = [];   // V.0.43.0: una riga per ogni squadra della stagione
  rows.slice(0, -1).forEach(x => { S.hist.push(x); const cs = x.clubId != null ? (S.clubStats[x.clubId] || (S.clubStats[x.clubId] = { pres: 0, gol: 0, stagioni: [] })) : null; if (cs && !cs.stagioni.includes(x.stagione)) cs.stagioni.push(x.stagione); });
  Object.assign(entry, rows[rows.length - 1]);
  S.hist.push(entry);
  if (entry.note && /Campione|Promoss/.test(entry.note) && s.presPS >= 8) p.trofei.push(entry.stagione + ' — ' + entry.note + ' (' + c.name + ')');
  if (c) clubSeasonSummary(c, notes);
  seasonSay('Staff tecnico', 'Bilancio stagione ' + entry.stagione,
    (rows.length > 1 ? rows.map(x => `• ${x.club !== entry.club ? x.club + ' · ' : ''}${ssRiga(x)}`).join('\n') + `\n\nIn tutto: ${s.pres} presenze${p.ruolo === 'P' ? '' : `, ${s.gol} gol, ${s.ass} assist`}.` : ssRiga(Object.assign({}, entry, { squadra: entry.squadra || label })) + '.') + (notes[c && c.id] ? ' ' + notes[c.id] + '!' : ''));
  // il potenziale non è fisso: l'ambiente conta
  const age = ageFloat();
  if (age >= 7 && age <= 23.5) {
    let dp = gauss() * 0.6;
    if (S.env.n > 10) dp += clamp((S.env.sum / S.env.n - 0.82) * 4, -1, 1);                 // ambiente e minuti
    if (S.env.wn > 10) dp += clamp((S.env.ws / S.env.wn - 1) * 5, -3, 3);                      // quanto lavori
    dp += clamp((S.env.wx || 0) / 15, 0, 1);
    p.workLast = S.env.wn ? S.env.ws / S.env.wn : null;
    p.pa = clamp(p.pa + dp, Math.max(10, p.pa0 - 10), Math.min(99, p.pa0 + 22));
  }
  S.env = { sum: 0, n: 0 };
  S.attrStart = Object.assign({}, p.attrs);
}
const YCATS = [['pa', 'Piccoli Amici', 'U6/U7', 1], ['pc', 'Primi Calci', 'U8/U9', 1], ['pu', 'Pulcini', 'U10/U11', 1], ['es', 'Esordienti', 'U12/U13', 1],
  ['gi', 'Giovanissimi', 'U14/U15', 0], ['al', 'Allievi', 'U16/U17', 0], ['ju', 'Juniores', 'U19', 0]];
function clubSeasonSummary(c, notes) {
  const p = S.player, yp = youthPromoteRelegate(), lines = [];
  const h = c.hist && c.hist[c.hist.length - 1];
  const sc = S.comps.find(cm => cm.kind === 'senior' && cm.teams.includes(c.id));
  if (h) lines.push(`Prima squadra: ${h.p}° posto su ${h.n} in ${sc ? sc.name : TIERS[h.t].name} (${h.pt} punti). ` + (notes[c.id] ? notes[c.id] + '! ' : 'Resta in ' + lgName(c) + '. ') + `La prossima stagione gioca in ${lgName(c)}.`);
  if (S.youth && S.youth.teams.includes(c.id)) {
    const y = S.youth;
    if (y.base) { const mine = S.myRes.filter(r => !r.senior); const v = mine.filter(r => r.gf > r.ga).length, n = mine.filter(r => r.gf === r.ga).length, pp = mine.filter(r => r.gf < r.ga).length;
      lines.push(`${y.name}: attività di base, nessuna classifica (${v} vittorie, ${n} pareggi, ${pp} sconfitte).`); }
    else { const t = sortedTable(y), pos = t.findIndex(r => r.id === c.id) + 1;
      lines.push(`${y.name}: ${pos}° posto su ${t.length}.` + (yp && yp[c.id] === 'up' ? ' Promossa: la prossima stagione questa categoria gioca il campionato Regionale!' : yp && yp[c.id] === 'down' ? ' Retrocessa: la prossima stagione questa categoria gioca il campionato Provinciale.' : '')); }
  }
  // le formazioni giovanili del club nella prossima stagione
  const pro = TIERS[c.tier].pro, nx = YCATS.map(([k, n, u, b]) => {
    const name = k === 'ju' && pro ? 'Primavera' : n;
    return name + ': ' + (b ? 'attività di base' : ylvlName(c, { key: k, name, base: false }).replace('Campionato ', '').toLowerCase());
  });
  lines.push('Le formazioni la prossima stagione — ' + nx.join(' · ') + '.');
  if (p.acc) lines.push(`Tu: dal ${p.acc.d} sarai un giocatore di ${club(p.acc.m.offer.clubId).name}.`);
  else if (p.status === 'youth' && S.cut && S.cut.clubId === c.id && !S.cut.stay) lines.push('Tu: la società non ti ha confermato per la prossima stagione. Scegli tra le proposte in Posta' + ', altrimenti dal 1° luglio sei svincolato.');
  else if (p.status === 'youth') { const y = catIn(c, S.season + 1); if (y) lines.push(`Tu: la prossima stagione giochi negli ${y.name} (${y.u}) · ${ylvlName(c, y).toLowerCase()}.`.replace('negli Piccoli', 'nei Piccoli').replace('negli Primi', 'nei Primi').replace('negli Pulcini', 'nei Pulcini').replace('negli Giovanissimi', 'nei Giovanissimi').replace('negli Juniores', 'nella Juniores').replace('negli Primavera', 'nella Primavera')); else lines.push('Tu: hai finito il settore giovanile.'); }
  seasonSay('Segreteria — ' + c.name, 'Riepilogo della stagione ' + seasonLabel(S.season), lines.join('\n'));
  S.lastSummary = { season: S.season, clubId: c.id, lines };
}
function myLabel() {
  const p = S.player, c = myClub();
  if (p.status === 'retired') return 'Ritirato';
  if (p.status === 'free') return p.disc ? (p.disc.k === 'c5' ? 'Calcio a 5 · ' : 'Beach soccer · ') + p.disc.n : 'Svincolato';
  if (p.status === 'youth') { const yc = youthCat(c), y = S.youth, yn = y && y.name ? String(y.name).replace(/ — confronti senza classifica$/, '') : '';   // V.0.31.2: anche il campionato in cui gioca la squadra
    return (yn || (yc ? yc.name : 'Giovanili')) + (S.ss.presPS && c ? ' + prima squadra (' + lgName(c) + ')' : ''); }
  return c ? 'Prima squadra (' + lgName(c) + ')' : '';
}

// promoteRelegate (con playoff, playout, ripescaggi) è in cups.js

// V.0.25.2: il 30 giugno finisce la stagione sportiva: scadono i contratti e finiscono i prestiti (prima succedeva a fine agosto)
function playerJuly(late) {
  const p = S.player; if (!p || (S.mode && S.mode !== 'player')) return;
  S.pJuly = late ? S.season - 1 : S.season;
  if (p.status === 'senior' && p.contract) {
    if (p.contract.fresh) delete p.contract.fresh;   // firmato a stagione finita (giugno): vale dalla stagione che inizia il 1° luglio
    else p.contract.years--;
    if (p.contract.years <= 0 && p.pre) {              // precontratto: si parte a parametro zero
      const q = p.pre; p.pre = null; p.loan = null;
      moveTo(q.clubId, 'senior', { years: q.years, salary: q.salary });
    } else if (p.contract.years <= 0) {
      const c = myClub(); p.loan = null;
      addMsg('Il tuo procuratore', 'Sei svincolato', `Il contratto con ${c.name} è scaduto il 30 giugno. Ora sei un giocatore libero.`);
      p.status = 'free'; p.clubId = null; p.contract = null; S.freeWeeks = 0;
    }
  }
  if (p.loan && p.loan.u <= (late ? S.season - 1 : S.season) && typeof pLoanEnd === 'function') pLoanEnd();   // fine del prestito: si torna (o ti riscattano)
  else if (p.rb) pRecompra(late);
}
// controriscatto: la società che ti aveva prestato può riprenderti l'estate dopo il riscatto
function pRecompra(late) {
  const p = S.player, q = p.rb; if (!q) return;
  if (p.status !== 'senior' || !p.contract || p.clubId !== q.c || p.loan) { delete p.rb; return; }   // hai cambiato squadra: il controriscatto decade
  if (q.u > (late ? S.season - 1 : S.season)) return;
  delete p.rb;
  const vm = S.ss && S.ss.voti && S.ss.voti.length ? S.ss.voti.reduce((a, b) => a + b, 0) / S.ss.voti.length : 6, own = club(q.o);
  if (!own || vm < 6.45 || R() > 0.6) { if (own) addMsg('Il tuo procuratore', 'Controriscatto non esercitato', `${own.name} non ha esercitato il controriscatto (${eur(q.v)}): resti a ${myClub().name}.`); return; }
  const ct = { years: rint(2, 4), salary: Math.round(Math.max(p.contract.salary, salaryFor(own.tier, ovr())) * 1.05 / 100) * 100 };
  moveTo(own.id, 'senior', ct);
  addMsg('Direttore sportivo — ' + own.name, 'Ti riprendiamo: controriscatto', `Abbiamo esercitato il controriscatto: ${eur(q.v)} e torni da noi, con un contratto di ${ct.years} anni a ${eur(ct.salary)} a stagione.`);
}
function newSeason() {
  S.torneo = null; S.season++; S.week = 1;
  const p = S.player;
  misterTurnover();
  if (p.status === 'youth' || (p.captain && R() < 0.15)) p.captain = false;   // nelle giovanili la fascia si assegna ogni anno
  // contratti e prestiti scadono il 30 giugno (playerJuly); qui solo i salvataggi che non l'hanno ancora fatto
  if (S.pJuly !== S.season - 1) playerJuly(true);
  if (p.status === 'youth' && yearsFromBirth() >= 20) {
    const c = myClub();
    addMsg('Il tuo procuratore', 'Fuori dal settore giovanile', `Hai concluso il percorso nelle giovanili di ${c.name}. Ora sei svincolato: aspetta le chiamate o allenati per farti notare.`);
    p.status = 'free'; p.clubId = null; p.callUp = false; S.freeWeeks = 0;
  }
  applyCut();
  if (typeof dbOn === 'function' && dbOn()) dbSyncStr();     // dopo il mercato estivo
  useNextComps();
  buildYouthComp();
  S.ss = { pres: 0, presPS: 0, min: 0, gol: 0, ass: 0, voti: [], team: 0, gialli: 0, rossi: 0 }; S.ssPart = [];
  if (S.player) { S.player.diff = 0; S.player.hot = 0; }
  S.myRes = []; S.lastLineup = null;   // le rose restano: ensureRosters porta avanti i compagni
  if (p.status === 'youth') {
    p.callUp = false; checkCallUp();
    const yc = youthCat(myClub());
    addMsg('Settore giovanile — ' + myClub().name, 'Nuova stagione ' + seasonLabel(S.season), `Quest'anno giochi ${/^Primavera|^Juniores/.test(yc.name) ? 'nella' : /^[AEIOU]/.test(yc.name) ? 'negli' : 'nei'} ${yc.name} (${yc.u}). Campionato: ${S.youth.name.split(' · ')[1] || S.youth.name}.`);
  } else if (p.status === 'senior') {
    const c = myClub();
    addMsg('Segreteria — ' + c.name, 'Nuova stagione ' + seasonLabel(S.season), `Si riparte: ${c.name} gioca in ${lgName(c)}${!c.nat && TIERS[c.tier].gironi > 1 ? ' (girone ' + GIRONI[c.girone] + ')' : ''}.`);
  }
}

function retire(reason) {
  const p = S.player;
  if (p.status === 'retired') return;
  futRetireRow();   // V.0.86.0: il calcio a 5 e il beach giocati fin lì restano nella carriera
  if (S.week >= 2 && S.week < END_WEEK && (S.ss.pres || S.ss.presPS)) {
    const c = myClub();
    ssRows({ stagione: seasonLabel(S.season), eta: ageNow(), club: c ? c.name : 'Svincolato', clubId: c ? c.id : null, squadra: myLabel(), note: 'Ritiro a stagione in corso' }).forEach(x => S.hist.push(x)); S.ssPart = [];
  }
  p.status = 'retired'; p.retired = { age: ageNow(), season: seasonLabel(S.season), reason };
  S.msgs.forEach(m => { if (m.state === 'open') m.state = 'expired'; });
  addMsg('GPverse', 'Fine della carriera da calciatore', `Ti sei ritirato a ${ageNow()} anni. La tua storia nel calcio però non è finita: dalla Panoramica puoi iniziare la carriera da allenatore, partendo dalla gavetta.`);
  if (typeof fwPlayerRetire === 'function') fwPlayerRetire();   // V.0.27.1: i saluti
}

/* ---------- partita: creazione e avanzamento ---------- */
function newGame(cfg) {
  if (typeof DB !== 'undefined') DB = null;   // V.0.146.0: la partita di prima non deve pesare su quella nuova (la seconda ci metteva 40 secondi)
  S = { v: GAME.version, season: 2026, week: 1, msgs: [], msgId: 0, hist: [], clubStats: {}, myRes: [], env: { sum: 0, n: 0 }, freeWeeks: 0,
    ss: { pres: 0, presPS: 0, min: 0, gol: 0, ass: 0, voti: [], team: 0 } };
  S.clubs = genWorld(); assignGironi();
  const city = (typeof orCity === 'function' && orCity(cfg)) || cityOf(cfg.citta) || CITIES[0], casaN = city[2] != null && cfg.casaN && cfg.casaN !== 'ITA' ? cfg.casaN : null;   // V.0.142.0: si può crescere all'estero
  // potenziale nascosto
  let pa;
  if (cfg.destino === 'fenomeno') pa = 76 + 22 * R();
  else if (cfg.destino === 'promettente') pa = 52 + 36 * Math.pow(R(), 1.3);
  else pa = R() < 0.04 ? 60 + 36 * R() : 26 + 46 * Math.pow(R(), 2.1);   // pochi talenti veri, tanti dilettanti: ma chi lavora sodo può salire di 2-3 categorie
  const A = cfg.eta;
  if (A >= 9 && R() < 0.5) pa -= rnd(0, (A - 8) * 1.6);          // iniziare tardi può costare... oppure no
  pa = clamp(pa, 15, 99);
  const start = pa * interp(AGE_CURVE, A + 0.3) * (A <= 6 ? rnd(0.85, 1.05) : A >= 10 ? rnd(0.5, 0.85) : rnd(0.75, 1));
  S.player = {
    nome: cfg.nome, cognome: cfg.cognome, sopr: cfg.sopr || '', nascita: cfg.nascita, luogo: cfg.luogo || city[0], luogoN: cfg.luogoN || casaN || 'ITA',
    naz: typeof orNazCode === 'function' ? orNazCode(cfg.naz) : 'ITA', naz2: cfg.naz2 && cfg.naz2 !== cfg.naz ? orNazCode(cfg.naz2) : null, casaN,
    citta: city[0], geo: city[1], lon: casaN ? city[2] : LON[city[0]] || 12, piede: cfg.piede, altezza: cfg.altezza, ruolo: cfg.ruolo, numero: cfg.numero, modo: 'calciatore',
    attrs: makeAttrs(clamp(start, 4, 95), cfg.ruolo), pa, pa0: pa, startAge: A, destino: cfg.destino,
    morale: 70, cond: 100, injury: 0, injuryName: '', rep: 0, money: 0, trofei: [],
    clubId: null, status: 'free', contract: null, callUp: false, train: { pres: 'sempre', imp: 'norm', extra: 'none' }, fid: 50,
  };
  migrate();
  buildSeniorComps();
  if (typeof dbInit === 'function') dbInit();          // anagrafe: rose e allenatori di tutte le prime squadre
  return S;
}
function startingClubs() {
  const p = S.player, o = ovr(), age = ageFloat();
  if (yearsFromBirth() <= 19) {
    // squadre vicino a casa che accettano un bambino/ragazzo
    const near = itc().filter(c => !TIERS[c.tier].pro && c.parent == null).sort((a, b) => cityDist(a, p) - cityDist(b, p));
    const list = near.slice(0, 5);
    const proNear = ytc().filter(c => TIERS[c.tier].pro && c.parent == null && cityDist(c, p) < 6 && youthStrAt(c, age) < o + 1.5);
    if (proNear.length) list.unshift(pick(proNear));
    return { kind: 'youth', list };
  }
  const list = itc().filter(c => c.str <= o + 3 && c.str >= o - 12).sort((a, b) => cityDist(a, p) - cityDist(b, p)).slice(0, 4);
  if (!list.length) list.push(...itc().filter(c => c.tier === 8).sort((a, b) => cityDist(a, p) - cityDist(b, p)).slice(0, 3));
  return { kind: 'senior', list };
}
function joinStartingClub(cid, kind) {
  const p = S.player;
  if (kind === 'youth') { p.clubId = cid; p.status = 'youth'; buildYouthComp(); }
  else { const c = club(cid); p.clubId = cid; p.status = 'senior'; p.contract = { years: 1, salary: Math.round(salaryFor(c.tier, ovr()) * 0.8 / 100) * 100 }; }
  S.spell = { clubId: cid, from: seasonLabel(S.season) };
  const c = myClub();
  addMsg('GPverse', 'Benvenuto in ' + GAME.name, `Inizia la tua storia. ${p.nome}, ${ageNow()} anni, ${p.citta}. Prima squadra della tua vita: ${c.name}.` +
    (kind === 'youth' ? ` Giochi ${/^Primavera|^Juniores/.test(youthCat(c).name) ? 'nella' : /^[AEIOU]/.test(youthCat(c).name) ? 'negli' : 'nei'} ${youthCat(c).name} (${youthCat(c).u}).` : ''));
}

function advanceWeek() {
  if (S && S.mode === 'coach') return advanceCoachWeek();
  if (S && S.mode === 'exec') return advanceExecWeek();
  if (!S || S.player.status === 'retired') return null;
  S.week++;
  if (S.week > SEASON_WEEKS) newSeason();
  if (typeof flowMarkA === 'function') flowMarkA();
  midPass(mids => { const c = myClub(), p = S.player; return c && p.status === 'senior' && mids.includes(compOfClub(c.id)) ? planPlayerMatch() : null; },
    pm => { const rec = processPlayerMatch(pm); pm.rec = rec; if (typeof lmBuild === 'function') lmBuild(pm, rec); });
  const pm = planPlayerMatch();
  for (const c of S.comps) simRound(c, S.week, pm);
  if (S.youth) simRound(S.youth, S.week, pm);
  if (S.torneo) simRound(S.torneo, S.week, pm);
  if (typeof cupWeek === 'function') cupWeek();             // coppe nazionali ed europee
  let rec = null;
  if (pm && pm.result) { rec = processPlayerMatch(pm); pm.rec = rec; if (typeof lmBuild === 'function') lmBuild(pm, rec); if (typeof scoutMeWeek === 'function') scoutMeWeek(); }
  if (typeof flowMarkB === 'function') flowMarkB();
  S._pmPlayed = !!(pm && pm.played); weekly(pm); S._pmPlayed = false;
  if (typeof julyWeek === 'function') julyWeek();
  calendarEvents();
  return rec;
}

/* ---------- valutazioni per l'interfaccia ---------- */
function levelLabel(o) {
  for (let i = 0; i < TIERS.length; i++) if (o >= TIERS[i].base - 2) return TIERS[i].name;
  return 'sotto la Terza Categoria';
}
function stars(v) { return clamp(Math.round(v / 10) / 2, 0.5, 5); } // ovr 0-100 → 0.5-5 stelle
function scoutPotential() {
  const p = S.player, c = myClub(), acc = c ? TIERS[c.tier].fac : 0.1;
  const err = (1 - acc) * 14 + 3;
  const seed = (S.season * 7 + Math.floor(S.week / 10)) % 13 / 13 - 0.5;   // stabile per qualche settimana
  const mid = p.pa + seed * err;
  return [clamp(mid - err / 2, 5, 100), clamp(mid + err / 2, 5, 100)];
}

/* ---------- salvataggi ---------- */
function migrate() {
  const p = S.player;
  // V.0.41.1: nei salvataggi di prima la richiesta di cessione e il numero di maglia restavano anche dopo il cambio di squadra
  if (!S.mig0411 && p) {
    S.mig0411 = 1; const mc = p.clubId != null && S.clubs ? S.clubs[p.clubId] : null, ms = S.msgs || [];
    const fromOther = re => { const m = ms.find(z => re.test(z.title + ' ' + z.body)); return !!(m && mc && !String(m.from).includes(mc.name)); };
    if (p.req && (!mc || fromOther(/Richiesta di cessione respinta|Sei sul mercato|Prestito: ci pensiamo noi|squadra di categoria superiore che ti prenda/i))) p.req = null;
    if (p.maglia != null && (!mc || fromOther(/^Numero di maglia .*è tua/))) p.maglia = null;
  }
  if (!p.train || !p.train.pres) p.train = { pres: 'sempre', imp: 'norm', extra: 'none' };
  if (p.fid == null) p.fid = 50;
  if (!S.rosters) S.rosters = {};
  if (!S.npcId) S.npcId = 0;
  if (!p.studio) p.studio = 'diploma';
  if (!p.cal) p.cal = {};
  if (!p.tmpl) {                                   // dalla V.0.6.2 l'extra abituale diventa un programma settimanale
    p.tmpl = {}; const k = EXTRA_TO_PERS[(p.train && p.train.extra) || 'none'];
    if (k) { p.tmpl[1] = { x: k }; p.tmpl[3] = { x: k }; }
  }
  for (const key in p.cal) for (const d in p.cal[key]) { const o = p.cal[key][d]; if (o.a) { delete o.a; } }
  if (!S.attrStart) S.attrStart = Object.assign({}, p.attrs);
  if (!S.mode) S.mode = 'player';
  if (!S.gameId) S.gameId = Date.now().toString(36) + Math.floor(R() * 1e6).toString(36);
  if (p && p.sp == null) p.sp = 50;
  if (p && !p.lato) p.lato = 'c';
  // salvataggi di prima della V.0.6.2: le giovanili crescono da questa settimana in poi, senza salti
  if (S.youth && S.youth.age0 == null && S.youth.str) { const y = youthCat(myClub()); if (y) { S.youth.age0 = y.d - 0.6; S.youth.season = S.season; S.youth.w0 = S.week; } }
  S.clubs.forEach(c => {
    if (!c.style) c.style = ['tec', 'fis', 'tat'][c.id % 3];
    if (!c.coach) c.coach = pick(NOMI) + ' ' + pick(COGNOMI);
    if (!c.mod) c.mod = MODULI[(c.id * 7) % MODULI.length];
  });
  S.v = GAME.version;
}
// la partita aperta in un'altra scheda ha salvato dopo di noi: non sovrascrivere i suoi progressi
let SAVE_STALE = false, SAVE_WARNED = 0, SAVE_LS_MAX = 3.5e6;
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('storage', e => {
  if (e.key !== GAME.saveKey || SAVE_STALE) return;
  SAVE_STALE = true;
  if (typeof document !== 'undefined') { const b = document.createElement('div'); b.className = 'stale-bar'; b.innerHTML = 'Questa partita è stata salvata da un\'altra scheda o finestra. Qui non salvo più, per non cancellare i progressi fatti là. <button onclick="location.reload()">Ricarica la partita</button>'; document.body.appendChild(b); }
});
// V.0.40.0: salvataggio raggruppato. Prima ogni clic riscriveva tutta la partita (milioni di caratteri): ora si salva una volta, appena il gioco è fermo,
// e comunque subito quando la pagina viene chiusa o nascosta
let SAVE_T = null;
function saveLocal() {
  if (SAVE_STALE || (typeof AV !== 'undefined' && AV.on)) return;   // durante l'avanti veloce salva avSave, fra una settimana e l'altra
  if (typeof window === 'undefined' || !window.setTimeout) return saveLocalNow();
  if (SAVE_T) return; SAVE_T = setTimeout(() => { const go = () => { SAVE_T = null; saveLocalNow(); }; if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 2500 }); else go(); }, 1200);
}
function saveFlush() { if (SAVE_T || (typeof AV !== 'undefined' && AV.on)) { clearTimeout(SAVE_T); SAVE_T = null; saveLocalNow(); } if (typeof DB !== "undefined" && DB && DB.dirty) { clearTimeout(dbSaveSoon.t); dbSaveSoon.t = null; dbSaveNow(); } }
if (typeof window !== 'undefined' && window.addEventListener) { window.addEventListener('pagehide', saveFlush); window.addEventListener('beforeunload', saveFlush); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveFlush(); }); }
function saveLocalNow() {
  if (SAVE_STALE || (typeof WK_BUSY !== 'undefined' && WK_BUSY)) return;   // mai una settimana a metà
  // V.0.25.2: con tanti campionati la partita può superare lo spazio di localStorage: allora va in IndexedDB (e localStorage tiene solo il segnaposto)
  const warn = (e, tx) => { if (typeof gpErr === 'function' && S) gpErr(202, e, false); if (Date.now() - SAVE_WARNED > 60000 && typeof toast === 'function') { SAVE_WARNED = Date.now(); toast(tx); } };
  S.savedAt = Date.now(); let big = S.clubs.length > 3000, t = null;
  if (!big || typeof IDB === 'undefined' || !IDB.ok) try { t = JSON.stringify(S); if (t.length > SAVE_LS_MAX) throw 0; localStorage.setItem(GAME.saveKey, t); big = false; }
  catch (e) { big = true; if (typeof IDB === 'undefined' || !IDB.ok) { big = false; warn(e, '⚠ Salvataggio non riuscito: lo spazio del browser è pieno. Esporta la partita da Salvataggi.'); } }
  if (big) {   // V.0.139.3: a pezzi, senza mai tenere tutta la partita in un testo solo
    t = null; idbDrop();
    sSave().then(ok => { if (!ok) warn(null, '⚠ Salvataggio non riuscito: esporta la partita dal Menu.'); });
    try { localStorage.setItem(GAME.saveKey, '@idb:' + S.savedAt); } catch (e2) { }
  }
  if (typeof dbSaveSoon === 'function') dbSaveSoon();
  if (typeof slotTouch === 'function') slotTouch();
}
let LOAD_ERR = null;   // V.0.139.1: perché la partita non si è aperta (prima l'errore spariva e restava la schermata iniziale)
function loadLocal() {
  LOAD_ERR = null;
  try {
    let t = localStorage.getItem(GAME.saveKey);
    if (t && t.startsWith('@idb')) t = typeof IDB !== 'undefined' ? IDB.scache : null;
    if (!t) return false;
    S = t.parts ? sJoin(t) : JSON.parse(t);
    try { migrate(); } catch (e) { LOAD_ERR = e; if (typeof gpErr === 'function') gpErr(303, e, false); console.error(e); }   // un aggiornamento non riuscito non deve impedire di giocare
    dbAfterLoad(); if (typeof idbDrop === 'function') idbDrop(); return true;
  } catch (e) { LOAD_ERR = e; S = null; if (typeof DB !== 'undefined') DB = null; return false; }
}
// l'anagrafe va con la partita: se manca (salvataggio di prima della V.0.6.2) si crea adesso
function dbAfterLoad() {
  if (typeof dbLoad !== 'function') return;
  DB = dbLoad();
  if (!DB && (S.mode === 'player' || !S.mode) && S.player && S.player.status !== 'retired') { dbInit(); dbSaveNow(); }
  // carriera da dirigente (V.0.7.0): anche il DS lavora sull'anagrafe
  if (S.mode === 'coach' && !DB && typeof dbInit === 'function') { dbInit(); if (S.coach) S.coach.dbLinked = false; }   // allenatore (V.0.25.2): l'anagrafe serve anche qui
  if (S.mode === 'exec' && S.exec) {
    const e = S.exec;
    if (!DB) { dbInit(); }
    if (e.cl && e.cl.roster && e.job) {           // la vecchia rosa del DS entra nell'anagrafe al posto di quella generata
      const cid = e.job.clubId;
      rosterOf(cid).slice().forEach(x => delete DB.pl[x.id]); DB._idx = null;
      e.cl.roster.forEach(x => { const n = dbNewPlayer({ ruolo: x.ruolo, ovr: x.ovr, age: (x.eta || 25) + 0.3, cl: cid, nome: x.nome, cognome: x.cognome, ct: Math.max(1, x.anni || 1) }); n.w = x.sal; if (x.pot) n.pa = Math.max(n.pa, x.pot); });
      delete e.cl.roster; e.cl.ds = true; delete e.market; delete e.offers;
      S.msgs.forEach(m => { if (m.type === 'sellofer' && m.state === 'open') m.state = 'expired'; });
      updateClubStrength();
    }
    dbSaveNow();
  }
}
function hasLocal() { try { return !!localStorage.getItem(GAME.saveKey); } catch (e) { return false; } }

if (typeof module !== 'undefined') module.exports = { get S() { return S; }, newGame, advanceWeek, startingClubs, joinStartingClub, ovr, ageNow, acceptOffer, declineOffer, retire, openOffers, sortedTable };

/* ---------- la stagione sportiva va dal 1° luglio al 30 giugno (V.0.25.2) ----------
   Il calendario delle partite resta quello di sempre (settimana 1 = inizio settembre). Cambiano i momenti:
   - fine campionato (inizio giugno): classifiche, playoff, promozioni e retrocessioni;
   - 1° luglio: contratti che scadono, prestiti che tornano, ritiri, crescita dei giocatori dell'anagrafe, seconde
     squadre; l'intestazione passa alla nuova stagione;
   - metà luglio: sorteggio dei calendari della stagione successiva (si vedono subito e poi vengono rispettati). */
function seasonNow() { return S.week >= JULY_W ? S.season + 1 : S.season; }
function seasonTop() { return 'Stagione ' + seasonLabel(seasonNow()) + (S.week >= JULY_W ? ' · precampionato' : ' · settimana ' + S.week); }
// V.0.139.4: il lavoro del 1° luglio sull'anagrafe, a bocconi; dall'interfaccia si fa un attimo prima della settimana (weekGoA), altrimenti tutto insieme
function julyFz(k) { if (typeof gpFase === 'function') gpFase('settimana ' + S.season + ':' + S.week + ' ' + k); }   // se il telefono si ferma qui, il codice d'errore dice dove
function* julyG() {
  if (S.week >= JULY_W && S.pJuly !== S.season && S.player && (!S.mode || S.mode === 'player') && S.player.status !== 'retired') playerJuly(false);
  if (!S.dbEndDue || S.week < JULY_W) return;
  S.dbEndDue = false;
  if (typeof dbOn !== 'function' || !dbOn()) return;
  yield* dbSeasonEndG(); yield 'seconde squadre'; if (typeof bSeasonMoves === 'function') bSeasonMoves();
  yield 'rose'; if (typeof dbFillG === 'function') yield* dbFillG();
  yield 'allenatori'; if (typeof coachDbSync === 'function') coachDbSync(); yield 'luglio';
}
function julyWeek() {
  for (const k of julyG()) if (k) julyFz(k);
  if (S.week === JULY_W + 2 && S.nextS !== S.season + 1) {   // sorteggio dei calendari
    const old = S.comps; buildSeniorComps(); S.nextComps = S.comps; S.comps = old; S.nextS = S.season + 1;
    if (typeof calPublishNext === 'function') calPublishNext();
  }
}
// a settembre si gioca con i calendari già sorteggiati a luglio
function useNextComps() {
  if (S.dbEndDue) { S.dbEndDue = false; if (typeof dbOn === 'function' && dbOn()) { dbSeasonEnd(); if (typeof bSeasonMoves === 'function') bSeasonMoves(); } }
  if (S.nextComps && S.nextS === S.season) { S.comps = S.nextComps; delete S.nextComps; } else buildSeniorComps();
}

/* V.0.41.0 — set di icone SVG (qui perché serve anche alla partita e ai test) */
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h5v-6h4v6h5V9.5"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5.5 6.5-5.5s5.5 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M18 14.8c2 .8 3.2 2.6 3.7 5.2"/>',
  dumbbell: '<path d="M6 7v10M18 7v10M3 9.5v5M21 9.5v5M6 12h12"/>',
  board: '<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="9" cy="9" r="1.6"/><circle cx="15" cy="15" r="1.6"/><path d="m10.5 10.5 3 3M15 7l2 2m0-2-2 2M7 15l2 2m0-2-2 2"/>',
  ball: '<circle cx="12" cy="12" r="9"/><path d="m12 7 4 3-1.5 4.5h-5L8 10z"/><path d="M12 3v4M20.5 9.5 16 10M17.5 19.5l-3-5M6.5 19.5l3-5M3.5 9.5 8 10"/>',
  door: '<path d="M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17"/><path d="M3 21h18"/><circle cx="15" cy="12" r="1"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4"/><path d="M12 13v4M8 21h8M9 17h6v4H9z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z"/>',
  flag: '<path d="M5 21V4"/><path d="M5 4h12l-2 4 2 4H5"/>',
  sprout: '<path d="M12 21v-9"/><path d="M12 12c0-4-3-6-7-6 0 4 3 6 7 6zM12 10c0-3.5 2.5-6 7-6 0 4-3 6-7 6z"/>',
  heart: '<path d="M12 20s-8-4.7-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.3 12 20 12 20z"/>',
  phone: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
  path: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h7"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/>',
  building: '<path d="M4 21V5l8-2v18M12 8h7a1 1 0 0 1 1 1v12M2 21h20"/><path d="M7 8h2M7 12h2M7 16h2M15 12h2M15 16h2"/>',
  award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-3 5 3-1.5-7"/>',
  cart: '<path d="M3 4h2l2.4 11h10.8L21 7H6.2"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  whistle: '<circle cx="9" cy="14" r="5"/><path d="M12.5 10.5 20 6v4l-5 2.5"/><path d="M9 14h.01"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  shield: '<path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  hands: '<path d="m11 17 2 2a1.5 1.5 0 0 0 2-2"/><path d="m14 14 2.5 2.5a1.5 1.5 0 0 0 2-2L15 11l-2 1.5a2 2 0 0 1-2.5-3L13.5 7h3l4 4M3 11l5-5 4 1"/><path d="m4 12 5.5 5.5a1.5 1.5 0 0 0 2-2"/>',
  coin: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
  stadium: '<ellipse cx="12" cy="12" rx="10" ry="6"/><ellipse cx="12" cy="12" rx="5" ry="2.6"/><path d="M12 6v12"/>',
  doc: '<path d="M6 2.5h8l4 4V21a.5.5 0 0 1-.5.5h-11A.5.5 0 0 1 6 21z"/><path d="M14 2.5v4h4M9 12h6M9 16h6"/>',
  medical: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/>',
  gavel: '<path d="m14 4 6 6M11 7l6 6M12.5 5.5l5 5-4 4-5-5z"/><path d="M10 11 3 18l2 2 7-7M14 21h7"/>',
  star: '<path d="m12 3 2.8 5.8 6.2.8-4.6 4.3 1.2 6.2L12 17l-5.6 3.1 1.2-6.2L3 9.6l6.2-.8z"/>',
  alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
  chart: '<path d="M4 20V4M4 20h16"/><path d="m7 15 4-4 3 3 5-6"/>',
  swap: '<path d="M7 4v14M7 4 4 7M7 4l3 3M17 20V6M17 20l-3-3M17 20l3-3"/>',
  agent: '<circle cx="12" cy="7" r="3.5"/><path d="M5 21c.8-4 3.5-6.5 7-6.5s6.2 2.5 7 6.5"/><path d="m12 14.5-1 2.5 1 4 1-4z"/>',
  cloud: '<path d="M7 18h10a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.6-1.5A4.5 4.5 0 0 0 7 18z"/>'
};
function uiIcon(n, cls) { const p = ICONS[n] || ICONS.doc; return `<svg class="ic${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`; }
