/* GPverse — GP Calcio — motore di gioco */
'use strict';

const GAME = { name: 'GP Calcio', tag: 'titolo provvisorio', version: 'V.0.5.2', saveKey: 'gpverse_gpcalcio_save' };
const SEASON_WEEKS = 52;     // settimana 1 = 1° settembre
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

function makeAmaClub(id, ti, used, real) {
  const t = TIERS[ti];
  let name, cityName, gir = 0, isReal = false;
  if (real) { [name, cityName] = real; gir = real[2] != null && real[2] >= 0 ? real[2] : 0; isReal = true; }
  else {
    let city, tries = 0;
    do { city = CITIES[rint(30, CITIES.length - 1)]; name = amaName(city[0]); tries++; } while (used.has(name) && tries < 50);
    if (used.has(name)) name += ' ' + rint(1910, 2015);
    cityName = city[0];
  }
  used.add(name);
  const cg = CITIES.find(c => c[0] === cityName) || ['?', 50];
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
  const clubs = [], used = new Set();
  TIERS.forEach((t, ti) => {
    const n = t.gironi * t.size;
    if (t.pro && REAL_CLUBS[ti]) {                    // squadre reali con nome modificato
      REAL_CLUBS[ti].forEach(([name, city, c1, c2, str, gir]) => {
        const cg = CITIES.find(c => c[0] === city) || ['?', 50];
        used.add(name);
        clubs.push({ id: clubs.length, name, city, geo: cg[1] + rnd(-0.3, 0.3), lon: (LON[city] || 12) + rnd(-0.03, 0.03), tier: ti, girone: gir || 0,
          str: Math.round((str + gauss() * 0.8) * 10) / 10, youth: Math.round((str + 2 + gauss() * 3) * 10) / 10,
          col: [c1, c2], founded: rint(1899, 1990), trophies: [], real: true });
      });
      return;
    }
    // dilettanti: prima i club reali (Serie D: tutti, con i gironi veri), poi nomi generati
    const pool = ti === 3 ? ((typeof AMA_CLUBS !== 'undefined' && AMA_CLUBS[3]) || []).filter(r => !used.has(r[0])) : amaPool(ti, used);
    for (let k = 0; k < n; k++) clubs.push(makeAmaClub(clubs.length, ti, used, pool[k]));
  });
  return clubs;
}
// riempie le categorie se un salvataggio vecchio ha meno squadre di quelle previste ora
function fillWorld() {
  const used = new Set(S.clubs.map(c => c.name));
  let added = 0;
  TIERS.forEach((t, ti) => {
    if (t.pro) return;
    const need = t.gironi * t.size - S.clubs.filter(c => c.tier === ti).length;
    if (need <= 0) return;
    const pool = amaPool(ti, used);
    for (let k = 0; k < need; k++) { S.clubs.push(makeAmaClub(S.clubs.length, ti, used, pool[k])); added++; }
  });
  return added;
}
// all'inizio i gironi di Serie C e Serie D sono quelli veri; dopo promozioni e retrocessioni si rifanno per geografia
function assignGironi(all) {
  TIERS.forEach((t, ti) => {
    if (!all && (t.pro || ti === 3)) return;
    const list = S.clubs.filter(c => c.tier === ti).sort((a, b) => a.geo - b.geo);
    list.forEach((c, i) => { c.girone = Math.min(t.gironi - 1, Math.floor(i / t.size)); });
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
  const rounds = roundRobin(shuffle(teams.slice()));
  const table = {}; teams.forEach(t => table[t] = { g: 0, v: 0, n: 0, p: 0, gf: 0, gs: 0, pt: 0 });
  return Object.assign({ id, name, teams, rounds, weeks: spread(startW, endW, rounds.length), table, kind }, extra || {});
}
function buildSeniorComps() {
  S.comps = [];
  TIERS.forEach((t, ti) => {
    for (let g = 0; g < t.gironi; g++) {
      const teams = S.clubs.filter(c => c.tier === ti && c.girone === g).map(c => c.id);
      const nm = t.name + (t.gironi > 1 ? ' — Girone ' + GIRONI[g] : '');
      S.comps.push(makeComp('S' + ti + '-' + g, nm, teams, t.size >= 20 ? 2 : 4, t.size >= 20 ? 39 : 35, 'senior', { tier: ti, girone: g }));
    }
  });
}
function compOfClub(cid) { const c = club(cid); return S.comps.find(x => x.tier === c.tier && x.girone === c.girone); }
function compById(id) { return id === 'Y' ? S.youth : id === 'T' ? S.torneo : S.comps.find(c => c.id === id); }
function teamStr(comp, id) { return comp.kind === 'senior' ? S.clubs[id].str : comp.str[id]; }
function sortedTable(comp) {
  return Object.entries(comp.table).map(([id, r]) => Object.assign({ id: +id }, r))
    .sort((a, b) => b.pt - a.pt || (b.gf - b.gs) - (a.gf - a.gs) || b.gf - a.gf || a.id - b.id);
}

function buildYouthComp() {
  S.youth = null;
  const p = S.player; if (p.status !== 'youth') return;
  const c = myClub(), cat = youthCat(c); if (!cat) return;
  S.youth = youthCompFor(c, cat);
}
// campionato giovanile di una società per una categoria (usato dal calciatore e dall'allenatore)
function youthCompFor(c, cat) {
  const pro = TIERS[c.tier].pro;
  let pool = S.clubs.filter(x => x.id !== c.id && (pro ? TIERS[x.tier].pro : (!TIERS[x.tier].pro && Math.abs(x.tier - c.tier) <= 2)));
  if (!(pro && cat.d >= 15)) pool.sort((a, b) => cityDist(a, c) - cityDist(b, c));
  else pool.sort((a, b) => cityDist(a, c) - cityDist(b, c) + (R() - 0.5) * 20);
  const n = cat.base ? 10 : (pro ? 16 : 12);
  const teams = [c.id].concat(pool.slice(0, n - 1).map(x => x.id));
  const age = cat.d - 0.6;
  const str = {}; teams.forEach(id => str[id] = Math.round(S.clubs[id].youth * interp(AGE_CURVE, age) * 10) / 10);
  let level;
  if (cat.base) level = 'Attività di base — confronti senza classifica';
  else if (pro && cat.d >= 15) level = 'Campionato Nazionale ' + cat.name;
  else if (pro) level = 'Campionato Nazionale ' + cat.u;
  else level = (c.tier <= 4 ? 'Regionale ' : 'Provinciale ') + cat.name;
  return makeComp('Y', cat.name + ' ' + cat.u + ' · ' + level, teams, cat.base ? 5 : 4, cat.base ? 36 : 34, 'youth', { str, base: cat.base, cat: cat.name });
}

function simMatch(sh, sa) {
  const d = (sh - sa) / 9;
  const lh = clamp(1.4 + 0.5 * d, 0.15, 6), la = clamp(1.15 - 0.5 * d, 0.12, 6);
  return [poisson(lh), poisson(la)];
}
function simRound(comp, wk, pm) {
  const r = comp.weeks.indexOf(wk); if (r < 0) return;
  for (const [h, a] of comp.rounds[r]) {
    let sh = teamStr(comp, h), sa = teamStr(comp, a);
    const mine = pm && pm.compId === comp.id && (h === pm.clubId || a === pm.clubId);
    if (mine) { if (h === pm.clubId) sh += pm.boost; else sa += pm.boost; }
    const [gh, ga] = simMatch(sh, sa);
    const th = comp.table[h], ta = comp.table[a];
    th.g++; ta.g++; th.gf += gh; th.gs += ga; ta.gf += ga; ta.gs += gh;
    if (gh > ga) { th.v++; ta.p++; th.pt += 3; } else if (gh < ga) { ta.v++; th.p++; ta.pt += 3; } else { th.n++; ta.n++; th.pt++; ta.pt++; }
    if (mine) {
      const home = h === pm.clubId;
      pm.result = { home, opp: home ? a : h, gf: home ? gh : ga, ga: home ? ga : gh, round: r + 1, comp: comp.name };
    }
  }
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
function weekPlan(week, level, c, comp, seniorComp) {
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
  const st = c.style;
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
  const pl = weekPlan(week, lvl, c, comp, sc);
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
  return true;
}
function persList() { return Object.keys(PERS).filter(persAvailable); }
// giorno per giorno: due sedute (quelle del mister, se ci sono) + la riga "i miei extra"
function dayChoices(week) {
  const p = S.player, plan = myWeekPlan(week), ov = (p.cal && p.cal[calKey(S.season, week)]) || {};
  const off = plan.phase === 'vacanze' || plan.phase === 'sosta', tm = (off ? p.tmplOff : p.tmpl) || {};
  // da infortunato niente squadra né partite: solo recupero e attività leggere
  const inj = injuredIn(week), lite = v => !inj || LIGHT_PERS.includes(v) ? v : 'riposo';
  const days = plan.days.map((d, i) => {
    const o = ov[i] || {}, t = tm[i] || {};
    const slots = [0, 1].map(k => {
      const key = 's' + k;
      if (d.m[k]) return { kind: 'match', m: d.m[k], v: inj ? 'inj' : o[key] || 'match' };
      if (d.m.length && k === 1 && !d.s.length) return { kind: 'free', v: lite(o[key] || 'riposo'), post: true };
      const sess = d.s[k];
      if (sess) return inj ? { kind: 'inj', sess, v: 'inj' } : { kind: 'team', sess, v: o[key] || 'team' };
      return { kind: 'free', v: lite(o[key] || t[key] || 'riposo') };
    });
    const x = lite(o.x || (d.m.length ? 'riposo' : t.x) || 'riposo');
    return { slots, x, sched: d.s, match: d.m, edited: !!ov[i], inj };
  });
  return { plan, days, off, inj };
}
const LIGHT_PERS = ['riposo', 'video', 'piscina', 'yoga', 'fisio', 'analisi', 'compiti'];
// la settimana "week" cade durante l'infortunio? (p.injury = settimane che restano, scala a fine settimana)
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
  const w = {}; let n = 0, load = 0, extraN = 0, skipped = 0, sched = 0, skipMatch = false, rec = 0, cost = 0, inj = 1;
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
      if (s.kind === 'inj' || (s.kind === 'match' && s.v === 'inj')) { rec += 0.5; return; }   // fisioterapia con lo staff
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
  return { plan: dc.plan, days: dc.days, n, extraN, load, f, w, im, skipped, sched, skipMatch, work, off: dc.off, rec, cost, inj, injured: !!dc.inj, dayLoad };
}

/* ---------- rosa e formazione ---------- */
function effRole(f) { return !f.gk && S.player.ruolo === 'P' ? 'D' : S.player.ruolo; }
function formatOfTeam(kind) {
  const c = myClub();
  if (kind === 'Y') { const y = youthCat(c); if (y && FORMATI[y.key]) return FORMATI[y.key]; }
  return { n: 11, mod: c.mod, gk: true, min: 90 };
}
function slotsOf(f) { const L = f.mod.split('-').map(Number); return { P: f.gk ? 1 : 0, D: L[0], C: L.slice(1, -1).reduce((a, b) => a + b, 0), A: L[L.length - 1] }; }
function genRoster(kind) {
  const c = myClub(), f = formatOfTeam(kind), sl = slotsOf(f), age = ageNow();
  const str = kind === 'Y' ? S.youth.str[c.id] : c.str;
  const cnt = { P: f.gk ? 2 : 0, D: Math.max(2, sl.D * 2), C: Math.max(2, sl.C * 2), A: Math.max(2, sl.A * 2) };
  if (f.n === 11) { cnt.P = 3; cnt.D = sl.D + 4; cnt.C = sl.C + 4; cnt.A = sl.A + 3; }
  cnt[effRole(f)]--;
  const list = [];
  for (const r of ['P', 'D', 'C', 'A']) for (let i = 0; i < cnt[r]; i++) {
    const tit = i < (sl[r] || 1);
    list.push({ id: 'n' + (++S.npcId), nome: pick(NOMI), cognome: pick(COGNOMI), ruolo: r,
      eta: kind === 'Y' ? Math.max(5, age + pick([-1, 0, 0, 0, 1])) : rint(18, 34),
      ovr: Math.round(Math.max(2, str + (tit ? 1 : -3) + gauss() * 2.5) * 10) / 10 });
  }
  return { clubId: c.id, kind, season: S.season, list };
}
function ensureRosters() {
  const p = S.player, c = myClub(); if (!c) return;
  S.rosters = S.rosters || {};
  const ok = r => r && r.clubId === c.id && r.season === S.season;
  if (p.status === 'youth' && S.youth && !ok(S.rosters.Y)) S.rosters.Y = genRoster('Y');
  if ((p.status === 'senior' || p.callUp) && !ok(S.rosters.S)) S.rosters.S = genRoster('S');
}
function pickLineup(ros, f, base, noise) {
  const p = S.player, sl = slotsOf(f);
  const me = { id: 'me', nome: p.nome, cognome: p.cognome, ruolo: effRole(f), ovr: ovr(), eta: ageNow(), me: true };
  const all = ros.list.map(x => Object.assign({}, x)).concat(p.injury > 0 || S._absent ? [] : [me]);
  const nz = noise == null ? 1.5 : noise;
  all.forEach(x => x._s = base ? R() : x.ovr + (x.me ? (p.fid - 50) / 7 + Math.min(0, (p.cond - 85) / 10) : 0) + gauss() * nz);
  const starters = [], used = new Set();
  for (const r of ['P', 'D', 'C', 'A']) all.filter(x => x.ruolo === r).sort((a, b) => b._s - a._s).slice(0, sl[r]).forEach(x => { starters.push(x); used.add(x); });
  all.filter(x => !used.has(x)).sort((a, b) => b._s - a._s).slice(0, f.n - starters.length).forEach(x => { starters.push(x); used.add(x); });
  const bench = all.filter(x => !used.has(x)).sort((a, b) => b._s - a._s).slice(0, base ? 99 : (f.n >= 11 ? 9 : f.n));
  const slim = x => ({ id: x.id, n: x.cognome, r: x.ruolo, me: !!x.me });
  return { starters: starters.map(slim), bench: bench.map(slim), fmt: f };
}

/* ---------- partita del giocatore ---------- */
function planPlayerMatch() {
  const p = S.player, c = myClub(); if (!c || p.status === 'retired' || p.status === 'free') return null;
  ensureRosters();
  S._absent = trainingWeek().skipMatch || p.squal > 0 || p.benched > 0;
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
  lu = lu || pickLineup(S.rosters[kind], f, base);
  const isStart = lu.starters.some(x => x.me), isBench = lu.bench.some(x => x.me);
  let played = false, starter = false, mins = 0, why = '';
  const tw0 = trainingWeek();
  if (p.injury > 0) why = 'infortunato';
  else if (p.squal > 0) why = 'squalificato';
  else if (p.benched > 0) why = 'fuori per scelta del mister';
  else if (tw0.skipMatch) why = 'assente (scelta tua)';
  else if (isStart) { played = true; starter = true; mins = base || R() < 0.8 ? f.min : Math.round(f.min * rnd(0.6, 0.95)); }
  else if (isBench && (base || R() < 0.55)) { played = true; mins = Math.max(5, Math.round(f.min * rnd(0.15, 0.45))); }
  else why = isBench ? 'in panchina' : 'non convocato';
  const ts = teamStr(comp, c.id), frac = mins / f.min;
  const boost = played ? (o - ts) * frac * 0.12 : 0;
  S.lastLineup = { kind, fmt: f, comp: comp.name, season: S.season, week: wk, starters: lu.starters, bench: lu.bench, played, starter, why };
  return { compId: comp.id, clubId: c.id, senior, played, starter, mins, frac, boost, why, ts };
}
function processPlayerMatch(pm) {
  const p = S.player, r = pm.result, comp = compById(pm.compId);
  const rec = { season: S.season, week: S.week, comp: r.comp, opp: S.clubs[r.opp].name, home: r.home, gf: r.gf, ga: r.ga,
    played: pm.played, mins: pm.mins, senior: pm.senior, g: 0, a: 0, voto: null, why: pm.why };
  if (S.lastLineup) S.lastLineup.res = { opp: rec.opp, home: r.home, gf: r.gf, ga: r.ga };
  if (pm.played) {
    const role = ROLES[p.ruolo], o = ovr(), share = pm.frac;
    const gq = (0.6 + p.attrs.tir / 25) * clamp(o / Math.max(pm.ts, 1), 0.6, 1.25) * (comp.kind === 'youth' ? 0.8 : 1);
    for (let i = 0; i < r.gf; i++) {
      const x = R();
      if (x < role.gShare * share * gq) rec.g++;
      else if (x < (role.gShare * gq + role.aShare) * share) rec.a++;
    }
    let v = 6.1 + (o - pm.ts) / 12 + (r.gf - r.ga) * 0.2 + rec.g * 0.8 + rec.a * 0.4 + gauss() * 0.45;
    if (p.ruolo === 'P') v += r.ga === 0 ? 0.5 : -r.ga * 0.15;
    if (!pm.starter) v = 6 + (v - 6) * 0.6;
    rec.voto = Math.round(clamp(v, 4.5, 10) * 2) / 2;
    const s = S.ss; s.pres++; s.min += pm.mins; s.gol += rec.g; s.ass += rec.a; s.voti.push(rec.voto);
    if (pm.senior) s.presPS++;
    const cs = S.clubStats[pm.clubId] || (S.clubStats[pm.clubId] = { pres: 0, gol: 0, stagioni: [] });
    cs.pres++; cs.gol += rec.g;
    p.rep = clamp(p.rep + (rec.voto - 6.3) * 0.02 * (pm.senior ? (10 - S.clubs[pm.clubId].tier) / 3 : 0.3), 0, 100);
    p.fid = clamp(p.fid + (rec.voto - 6.2) * 1.5, 0, 100);
    if (typeof matchDiscipline === 'function') matchDiscipline(rec, pm);
  } else if (pm.why === 'squalificato') p.squal--;
  else if (pm.why === 'fuori per scelta del mister') p.benched--;
  if (!pm.senior || p.status === 'senior') S.ss.team++;
  S.myRes.push(rec);
  if (S.myRes.length > 60) S.myRes.shift();
  return rec;
}

/* ---------- settimana ---------- */
function inSeason() { return S.week >= 2 && S.week <= 39; }

function weekly(pm) {
  const p = S.player, age = ageFloat(), c = myClub();
  const tw = trainingWeek(); S.wfocus = tw.f;
  const fac = c ? TIERS[c.tier].fac : 0.08;
  const volF = clamp(0.72 + 0.06 * tw.n + 0.06 * tw.extraN, 0.6, 1.4);
  const trainQ = (0.55 + fac * 0.75) * volF * tw.im.g;
  const playQ = !inSeason() ? 0.95 : (pm && pm.played ? 1.15 : (p.status === 'free' ? 0.75 : 0.85));
  const mor = 0.8 + p.morale / 250;
  const target = p.pa * interp(AGE_CURVE, age);
  const cur = ovr();
  let d;
  if (target > cur) d = (target - cur) * 0.024 * trainQ * playQ * mor;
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
  p.cond = clamp(p.cond + 16 + tw.im.c + tw.rec - tw.load * 1.1 * tw.im.g, 30, 100);
  if (tw.cost) p.money = Math.max(0, p.money - tw.cost);
  if (pm) {
    if (pm.played) p.morale += pm.starter ? 2.5 : 1;
    else if (age >= 13 && pm.why !== 'infortunato') p.morale -= 2.5;
    if (pm.result) p.morale += pm.result.gf > pm.result.ga ? 1 : pm.result.gf < pm.result.ga ? -1 : 0;
  }
  if (p.status === 'free' && inSeason()) { p.morale -= 1.5; S.freeWeeks++; }
  p.morale = clamp(p.morale + (65 - p.morale) * 0.03, 5, 100);

  // fiducia del mister
  if (c && tw.sched > 0) {
    const old = p.fid;
    p.fid = clamp(p.fid + (tw.skipped ? -1.6 * tw.skipped : 0.6) + tw.im.fid + (tw.skipMatch ? -6 : 0) + (50 - p.fid) * 0.015, 0, 100);
    if (old >= 25 && p.fid < 25) addMsg('Mister ' + c.coach, 'Così non va', 'Il mister ti ha preso da parte: "Agli allenamenti ti vedo poco e senza voglia. Se continui così, in campo non ci vai."');
    if (old < 80 && p.fid >= 80) addMsg('Mister ' + c.coach, 'Il mister crede in te', '"Ti stai impegnando come pochi. Continua così e lo spazio te lo guadagni."');
  }

  // infortuni
  if (p.injury > 0) {
    p.injury--;
    if (p.injury === 0) addMsg('Staff medico', 'Recupero completato', 'Sei di nuovo a disposizione dopo: ' + p.injuryName + '.');
  } else {
    const risk = (0.0025 * tw.im.inj * tw.inj * (0.5 + tw.load * 0.08) + (pm && pm.played ? 0.011 * pm.frac : 0)) * (age > 31 ? 1.5 : age < 12 ? 0.4 : 1) * (1.3 - p.cond / 330);
    if (R() < risk) injure();
  }
  // stipendio
  if (p.contract && p.contract.salary) p.money += p.contract.salary / 52;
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
  addMsg('Staff medico', 'Infortunio: ' + nm, 'Tempo di recupero stimato: ' + (w === 1 ? 'una settimana' : w + ' settimane') + '.');
}

/* ---------- messaggi ---------- */
function addMsg(from, title, body, extra) {
  S.msgs.unshift(Object.assign({ id: ++S.msgId, from, title, body, season: S.season, week: S.week, read: false }, extra || {}));
  if (S.msgs.length > 150) S.msgs.pop();
}
function openOffers() { return S.msgs.filter(m => m.state === 'open'); }

/* ---------- mercato e offerte ---------- */
function salaryFor(tier, o) {
  const base = [600000, 160000, 45000, 18000, 9000, 4500, 2000, 900, 300][tier];
  const ref = TIERS[tier].base;
  return Math.round(base * Math.pow(1.09, o - ref) / 100) * 100;
}
function perf() { const v = S.ss.voti; return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 6.2; }
function youthStrAt(c, age) { return c.youth * interp(AGE_CURVE, age); }

function genOffers(intensity) {
  const p = S.player; if (p.status === 'retired') return;
  if (p.injury >= 8) intensity *= 0.3;                          // chi è fermo a lungo interessa poco
  if (openOffers().filter(m => m.type === 'offer').length >= 3) return;
  const o = ovr(), age = ageFloat(), c = myClub();
  const pf = perf(), pfac = clamp(1 + (pf - 6.4) * 1.2, 0.3, 2.5);
  const nextD = yearsFromBirth() + (S.week >= END_WEEK ? 1 : 0);
  const has = id => S.msgs.some(m => m.type === 'offer' && m.state === 'open' && m.offer.clubId === id);

  // settore giovanile
  if (p.status === 'youth' && nextD <= 19 && age >= 6) {
    const cur = youthStrAt(c, age);
    const cands = S.clubs.filter(x => x.id !== c.id && !has(x.id) && youthStrAt(x, age) > cur + 1.2 && youthStrAt(x, age) < o + 2.5 &&
      (age >= 13.5 ? true : cityDist(x, p) < 9));
    cands.sort((a, b) => b.youth - a.youth);
    // chi non gioca mai riceve proposte da società dove avrebbe spazio
    const ratio = S.ss.team ? S.ss.pres / S.ss.team : 1;
    if (age >= 12.5 && ratio < 0.4 && (S.ss.team >= 6 || S.week >= END_WEEK)) {
      const more = shuffle(S.clubs.filter(x => x.id !== c.id && !has(x.id) && cityDist(x, p) < 10 &&
        youthStrAt(x, age) <= o + 1 && youthStrAt(x, age) >= o - 7));
      if (more.length && R() < 0.3 * intensity) {
        const x = more[0];
        addMsg('Settore giovanile — ' + x.name, 'Da noi giocheresti titolare', `${x.name} (${TIERS[x.tier].name}) sa che trovi poco spazio e ti propone di passare nel suo settore giovanile, dove giocheresti con continuità.`,
          { type: 'offer', state: 'open', offer: { clubId: x.id, kind: 'youth' }, exp: S.week + 4 });
      }
    }
    for (const x of cands.slice(0, 6)) {
      if (R() < 0.05 * intensity * pfac) {
        const pro = TIERS[x.tier].pro;
        addMsg('Osservatori — ' + x.name, (pro ? 'Provino superato: ' : 'Proposta da ') + x.name,
          `Gli osservatori di ${x.name} (${TIERS[x.tier].name}) ti hanno seguito e vorrebbero inserirti nel loro settore giovanile.` +
          (age >= 14 && cityDist(x, p) > 15 ? ' Vivresti nel convitto della società, lontano da casa.' : ''),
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
    const cands = S.clubs.filter(x => (!c || x.id !== c.id) && !has(x.id) && x.str >= lo && x.str <= hi && x.tier <= curTier + 1)
      .sort((a, b) => b.str - a.str);
    // in Terza e Seconda Categoria c'è posto per tutti, vicino a casa
    if (p.status !== 'senior' && cands.length < 2) cands.push(...shuffle(S.clubs.filter(x => x.tier >= 7 && cityDist(x, p) < 8 && !has(x.id))).slice(0, 3));
    const repF = 1 + p.rep / 25;
    const chance = (p.status === 'free' ? 0.09 : 0.035) * intensity * pfac * repF;
    let made = 0;
    for (const x of cands.slice(0, 12)) {
      if (made >= 1) break;
      if (R() < chance) {
        made++;
        const years = age < 24 ? rint(2, 4) : age > 32 ? 1 : rint(1, 3);
        const sal = Math.round(salaryFor(x.tier, o) * rnd(0.85, 1.15) / 100) * 100;
        addMsg('Direttore sportivo — ' + x.name, 'Offerta di contratto: ' + x.name,
          `${x.name} (${TIERS[x.tier].name}) ti offre un contratto di ${years} ${years > 1 ? 'anni' : 'anno'}` +
          ` a ${eur(sal)} lordi a stagione${x.tier >= 4 ? ' (rimborso spese da dilettante)' : ''}.`,
          { type: 'offer', state: 'open', offer: { clubId: x.id, kind: 'senior', years, salary: sal }, exp: S.week + 3 });
      }
    }
  }
}
function eur(n) { return n.toLocaleString('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }); }

function acceptOffer(msgId) {
  const m = S.msgs.find(x => x.id === msgId); if (!m || m.state !== 'open') return;
  const p = S.player;
  if (m.type === 'career') { m.state = 'accepted'; retire('infortunio'); return; }
  if (m.type === 'joboffer') { coachAcceptOffer(m); return; }
  if (m.type === 'execjob') { execAcceptJob(m); return; }
  if (m.type === 'sellofer') { execAcceptSale(m); return; }
  if (m.type === 'execswitch') { execAcceptSwitch(m); return; }
  const o = m.offer, x = club(o.clubId);
  m.state = 'accepted';
  // le altre offerte decadono
  S.msgs.forEach(z => { if (z !== m && z.type === 'offer' && z.state === 'open') z.state = 'expired'; });
  if (o.kind === 'renew') { p.contract.years += o.years; p.contract.salary = o.salary; addMsg('Società', 'Rinnovo firmato', 'Hai rinnovato con ' + x.name + '.'); return; }
  if (o.kind === 'youth') moveTo(x.id, 'youth', null);
  else moveTo(x.id, 'senior', { years: o.years, salary: o.salary });
}
function declineOffer(msgId) {
  const m = S.msgs.find(x => x.id === msgId); if (!m || m.state !== 'open') return;
  m.state = 'declined';
}
function moveTo(cid, status, contract) {
  const p = S.player, old = myClub(), x = club(cid);
  closeClubSpell();
  p.clubId = cid; p.status = status; p.callUp = false; p.captain = false; p.benched = 0; p.fid = clamp(50 + p.rep / 5, 0, 80); S.rosters = {};
  p.contract = contract ? { years: contract.years, salary: contract.salary } : null;
  if (p.contract && S.week >= END_WEEK) p.contract.fresh = true;   // firmato a stagione finita: conta dalla prossima
  S.freeWeeks = 0;
  S.spell = { clubId: cid, from: seasonLabel(S.season) };
  p.morale = clamp(p.morale + 10, 0, 100);
  addMsg('Segreteria — ' + x.name, 'Benvenuto a ' + x.name,
    (old ? 'Lasci ' + old.name + '. ' : '') + 'Da oggi sei un giocatore di ' + x.name + ' (' + TIERS[x.tier].name + ').' +
    (status === 'youth' ? ' Giocherai nel settore giovanile.' : ''));
  if (status === 'youth') buildYouthComp(); else S.youth = null;
  S.torneo = null;
  // a metà stagione il bilancio della stagione resta unico
}
function closeClubSpell() { /* riservato alle prossime versioni (storico trasferimenti) */ }

/* ---------- eventi del calendario ---------- */
function calendarEvents() {
  const p = S.player, wk = S.week, c = myClub();
  // scadenza offerte
  S.msgs.forEach(m => { if (m.state === 'open' && m.exp && (m.exp < wk || (wk === 1 && m.exp > 40))) m.state = 'expired'; });

  if (wk === 20) { genOffers(0.8); checkCallUp(); }
  if (wk >= 21 && wk <= 24 && p.status === 'free') genOffers(1);
  if (p.status === 'free' && inSeason() && wk % 2 === 0) genOffers(1);
  if (wk === 36 && p.status === 'senior' && p.contract && p.contract.years === 1) renewalDecision();
  if (wk === 37 && p.status === 'youth' && yearsFromBirth() >= 19) firstTeamDecision();
  if (wk === END_WEEK) seasonEnd();
  if (wk > END_WEEK && wk <= 50) genOffers(wk <= 46 ? 1.2 : 0.6);
  if (p.status === 'free' && S.freeWeeks === 40)
    addMsg('Il tuo procuratore', 'Un anno senza squadra', 'È passato quasi un anno senza contratto. Puoi continuare ad allenarti da solo e sperare in una chiamata, oppure pensare al ritiro (lo trovi nel tuo profilo).');
  if (wk === 36) buildTorneo();
  if (wk === END_WEEK && S.torneo) torneoEnd();
  if (wk >= 37 && wk <= 46) provinoInvite();
  if (typeof playerEvents === 'function') playerEvents();
}
/* ---------- tornei di fine stagione e provini (bambini e ragazzi) ---------- */
const TORNEI = ['Memorial', 'Trofeo', 'Torneo', 'Coppa'];
function buildTorneo() {
  S.torneo = null;
  const p = S.player, c = myClub(); if (p.status !== 'youth' || !c) return;
  const cat = youthCat(c); if (!cat || cat.d > 14) return;
  const near = S.clubs.filter(x => x.id !== c.id && cityDist(x, c) < 8).sort((a, b) => cityDist(a, c) - cityDist(b, c));
  const big = shuffle(S.clubs.filter(x => x.id !== c.id && x.youth > c.youth + 4 && cityDist(x, c) < (cat.d <= 12 ? 7 : 12))).slice(0, 2);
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
    (pres.length ? ` Tu: ${pres.length} partite, ${g} gol${g === 1 ? '' : ''}.` : ''));
  // gli osservatori presenti al torneo
  if (pres.length && vm >= 6.5) {
    const x = t.teams.map(id => S.clubs[id]).filter(x => x.id !== c.id && x.youth > c.youth + 1).sort((a, b) => b.youth - a.youth)[0];
    if (x && R() < 0.25 + (vm - 6.5) * 0.4 && !S.msgs.some(m => m.state === 'open' && m.offer && m.offer.clubId === x.id))
      addMsg('Osservatori — ' + x.name, 'Ti abbiamo visto al torneo',
        `Gli osservatori di ${x.name} (${TIERS[x.tier].name}) erano al torneo e ti hanno notato. Ti propongono di entrare nel loro settore giovanile dalla prossima stagione.`,
        { type: 'offer', state: 'open', offer: { clubId: x.id, kind: 'youth' }, exp: S.week + 6 });
  }
}
// a fine stagione le società più importanti invitano i ragazzi ai provini
function provinoInvite() {
  const p = S.player, c = myClub(); if (p.status !== 'youth' || !c || p.injury > 0) return;
  const age = ageNow(); if (age < 6 || age > 15) return;
  if ((S.provinoS || 0) >= S.season * 10 + 2) return;              // massimo due inviti a stagione
  if (S.msgs.some(m => m.ev === 'provino' && m.state === 'open')) return;
  const pf = perf(), o = ovr(), af = ageFloat();
  const pr = 0.06 + Math.max(0, pf - 6.2) * 0.12 + (o > youthStrAt(c, af) + 3 ? 0.08 : 0);
  if (R() > pr) return;
  const x = shuffle(S.clubs.filter(x => x.id !== c.id && youthStrAt(x, af) > youthStrAt(c, af) + 1.5 && youthStrAt(x, af) < o + 8 && (age >= 13 || cityDist(x, p) < 10)))[0];
  if (!x) return;
  S.provinoS = Math.max(S.provinoS || 0, S.season * 10) + 1;
  addMsg('Osservatori — ' + x.name, 'Invito a un provino: ' + x.name,
    `${x.name} (${TIERS[x.tier].name}) organizza i provini per la prossima stagione e ti invita a partecipare. ` +
    (age >= 14 && cityDist(x, p) > 15 ? 'È lontano: se ti prendono andresti in convitto. ' : '') + 'Una mattinata di esercizi e partitelle davanti ai loro tecnici.',
    { type: 'event', state: 'open', ev: 'provino', club: x.id, exp: Math.min(52, S.week + 2) });
}
// esito del provino: dipende da quanto sei forte rispetto ai ragazzi di quella società, più un po' di fortuna
function provinoResult(m) {
  if (!m || m.club == null) return { offers: 1 };
  if (S.player.injury > 0) return { morale: -2, _r: 'Sei infortunato: non puoi fare il provino. La società ti richiamerà più avanti.' };
  const x = S.clubs[m.club], af = ageFloat(), gap = ovr() - youthStrAt(x, af);
  const cond = (S.player.cond - 80) / 40, ch = clamp(0.45 + gap * 0.06 + cond * 0.15 + gauss() * 0.12, 0.05, 0.92);
  if (R() < ch) {
    addMsg('Osservatori — ' + x.name, 'Provino superato: ' + x.name,
      `Hai convinto i tecnici di ${x.name}: ti vogliono nel loro settore giovanile.`,
      { type: 'offer', state: 'open', offer: { clubId: x.id, kind: 'youth' }, exp: S.week + 4 });
    return { morale: 8, rep: 2, _r: 'Sei andato forte: ' + x.name + ' ti ha fatto un\'offerta (la trovi in Posta).' };
  }
  return { morale: -5, attr: { det: 0.2 }, _r: 'Non è andata: ' + x.name + ' ti ringrazia e ti terrà d\'occhio. Esperienza che fa crescere.' };
}
function checkCallUp() {
  const p = S.player, c = myClub();
  if (p.status !== 'youth' || ageFloat() < 15.5 || p.callUp) return;
  if (ovr() >= c.str - 4) {
    p.callUp = true;
    addMsg('Allenatore prima squadra', 'Aggregato alla prima squadra', `Il mister di ${c.name} ti ha aggregato alla prima squadra: potrai essere convocato in ${TIERS[c.tier].name} pur restando nel settore giovanile.`);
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
function firstTeamDecision() {
  const p = S.player, c = myClub(), o = ovr();
  if (o >= c.str - 7) {
    const sal = Math.round(salaryFor(c.tier, o) * 0.8 / 100) * 100, years = rint(2, 3);
    addMsg('Direttore sportivo — ' + c.name, 'Il primo contratto in prima squadra', `${c.name} vuole tenerti: finito il settore giovanile ti offre ${years} anni in prima squadra a ${eur(sal)} a stagione.`,
      { type: 'offer', state: 'open', offer: { clubId: c.id, kind: 'senior', years, salary: sal }, exp: 52 });
  } else addMsg('Settore giovanile — ' + c.name, 'Fine del percorso giovanile', `Con questa stagione finisce il tuo percorso nel settore giovanile di ${c.name}. La società non ti confermerà in prima squadra: dovrai trovarti un'altra squadra.`);
}

function seasonEnd() {
  const p = S.player, c = myClub(), s = S.ss;
  const label = myLabel();
  const entry = { stagione: seasonLabel(S.season), eta: ageNow(), club: c ? c.name : 'Svincolato', clubId: c ? c.id : null,
    squadra: label, pres: s.pres, presPS: s.presPS, gol: s.gol, ass: s.ass, voto: s.voti.length ? Math.round(perf() * 100) / 100 : null, note: '' };
  // promozioni e retrocessioni (prima squadra)
  const notes = promoteRelegate();
  if (c && notes[c.id]) entry.note = notes[c.id];
  if (c) { const cs = S.clubStats[c.id] || (S.clubStats[c.id] = { pres: 0, gol: 0, stagioni: [] }); if (!cs.stagioni.includes(entry.stagione)) cs.stagioni.push(entry.stagione); }
  S.hist.push(entry);
  if (entry.note && /Campione|Promoss/.test(entry.note) && s.presPS >= 8) p.trofei.push(entry.stagione + ' — ' + entry.note + ' (' + c.name + ')');
  addMsg('Staff tecnico', 'Bilancio stagione ' + entry.stagione,
    `${label} · ${s.pres} presenze, ${s.gol} gol, ${s.ass} assist` + (entry.voto ? `, voto medio ${entry.voto.toFixed(2)}` : '') + '.' + (entry.note ? ' ' + entry.note + '!' : ''));
  // il potenziale non è fisso: l'ambiente conta
  const age = ageFloat();
  if (age >= 7 && age <= 23.5) {
    let dp = gauss() * 0.6;
    if (S.env.n > 10) dp += clamp((S.env.sum / S.env.n - 0.82) * 4, -1, 1);                 // ambiente e minuti
    if (S.env.wn > 10) dp += clamp((S.env.ws / S.env.wn - 1) * 4, -3, 2.5);                    // quanto lavori
    dp += clamp((S.env.wx || 0) / 15, 0, 1);
    p.workLast = S.env.wn ? S.env.ws / S.env.wn : null;
    p.pa = clamp(p.pa + dp, Math.max(10, p.pa0 - 10), Math.min(99, p.pa0 + 15));
  }
  S.env = { sum: 0, n: 0 };
  S.attrStart = Object.assign({}, p.attrs);
}
function myLabel() {
  const p = S.player, c = myClub();
  if (p.status === 'retired') return 'Ritirato';
  if (p.status === 'free') return 'Svincolato';
  if (p.status === 'youth') { const yc = youthCat(c); return (yc ? yc.name : 'Giovanili') + (S.ss.presPS ? ' + prima squadra' : ''); }
  return c ? 'Prima squadra (' + TIERS[c.tier].name + ')' : '';
}

function promoteRelegate() {
  const notes = {};
  const tabs = {}; S.comps.forEach(cm => tabs[cm.id] = sortedTable(cm));
  const tierTabs = ti => S.comps.filter(cm => cm.kind === 'senior' && cm.tier === ti).map(cm => tabs[cm.id]).filter(tb => tb && tb.length);
  for (let ti = 0; ti < TIERS.length; ti++) tierTabs(ti).forEach(tb => { notes[tb[0].id] = ti === 0 ? 'Campione d\'Italia' : 'Promossa in ' + TIERS[ti - 1].name + ' (1ª nel girone)'; });
  for (let ti = 1; ti < TIERS.length; ti++) {
    const up = TIERS[ti - 1], low = TIERS[ti];
    const lowT = tierTabs(ti), upT = tierTabs(ti - 1);
    if (!lowT.length || !upT.length) continue;
    const k = lowT.length === 1 ? 3 : lowT.length;
    // promosse
    let prom = [];
    if (lowT.length === 1) prom = lowT[0].slice(0, k).map(r => r.id);
    else lowT.forEach(tb => prom.push(tb[0].id));
    // retrocesse: le peggiori della categoria superiore
    let pool = [];
    upT.forEach(tb => tb.forEach((r, i, arr) => pool.push({ id: r.id, pos: arr.length - i, pt: r.pt / Math.max(1, r.g) })));
    pool.sort((a, b) => a.pos - b.pos || a.pt - b.pt);
    const rel = pool.slice(0, k).map(r => r.id);
    prom.forEach(id => { S.clubs[id].tier = ti - 1; if (!notes[id]) notes[id] = 'Promossa in ' + up.name; });
    rel.forEach(id => { S.clubs[id].tier = ti; notes[id] = 'Retrocessa in ' + low.name; });
  }
  fillWorld();
  // evoluzione della forza dei club
  S.clubs.forEach(c => {
    const b = TIERS[c.tier].base;
    c.str = Math.round((c.str + (b - c.str) * 0.3 + gauss() * 1.6) * 10) / 10;
    c.youth = Math.round((c.youth + (b + (TIERS[c.tier].pro ? 3 : 0) - c.youth) * 0.15 + gauss() * 1.5) * 10) / 10;
  });
  assignGironi(true);
  return notes;
}

function newSeason() {
  S.torneo = null; S.season++; S.week = 1;
  const p = S.player;
  // contratti
  if (p.status === 'senior' && p.contract) {
    if (p.contract.fresh) delete p.contract.fresh;   // firmato in estate: vale dalla stagione che inizia ora
    else p.contract.years--;
    if (p.contract.years <= 0) {
      const c = myClub();
      addMsg('Il tuo procuratore', 'Sei svincolato', `Il contratto con ${c.name} è scaduto. Ora sei un giocatore libero.`);
      p.status = 'free'; p.clubId = null; p.contract = null; S.freeWeeks = 0;
    }
  }
  if (p.status === 'youth' && yearsFromBirth() >= 20) {
    const c = myClub();
    addMsg('Il tuo procuratore', 'Fuori dal settore giovanile', `Hai concluso il percorso nelle giovanili di ${c.name}. Ora sei svincolato: aspetta le chiamate o allenati per farti notare.`);
    p.status = 'free'; p.clubId = null; p.callUp = false; S.freeWeeks = 0;
  }
  buildSeniorComps();
  buildYouthComp();
  S.ss = { pres: 0, presPS: 0, min: 0, gol: 0, ass: 0, voti: [], team: 0, gialli: 0, rossi: 0 };
  if (S.player) { S.player.diff = 0; S.player.hot = 0; }
  S.myRes = []; S.rosters = {}; S.lastLineup = null;
  if (p.status === 'youth') {
    p.callUp = false; checkCallUp();
    const yc = youthCat(myClub());
    addMsg('Settore giovanile — ' + myClub().name, 'Nuova stagione ' + seasonLabel(S.season), `Quest'anno giochi nei ${yc.name} (${yc.u}). Campionato: ${S.youth.name.split(' · ')[1]}.`);
  } else if (p.status === 'senior') {
    const c = myClub();
    addMsg('Segreteria — ' + c.name, 'Nuova stagione ' + seasonLabel(S.season), `Si riparte: ${c.name} gioca in ${TIERS[c.tier].name}${TIERS[c.tier].gironi > 1 ? ' (girone ' + GIRONI[c.girone] + ')' : ''}.`);
  }
}

function retire(reason) {
  const p = S.player;
  if (p.status === 'retired') return;
  if (S.week >= 2 && S.week < END_WEEK && (S.ss.pres || S.ss.presPS)) {
    const c = myClub();
    S.hist.push({ stagione: seasonLabel(S.season), eta: ageNow(), club: c ? c.name : 'Svincolato', clubId: c ? c.id : null, squadra: myLabel(),
      pres: S.ss.pres, presPS: S.ss.presPS, gol: S.ss.gol, ass: S.ss.ass, voto: S.ss.voti.length ? Math.round(perf() * 100) / 100 : null, note: 'Ritiro a stagione in corso' });
  }
  p.status = 'retired'; p.retired = { age: ageNow(), season: seasonLabel(S.season), reason };
  S.msgs.forEach(m => { if (m.state === 'open') m.state = 'expired'; });
  addMsg('GPverse', 'Fine della carriera da calciatore', `Ti sei ritirato a ${ageNow()} anni. La tua storia nel calcio però non è finita: dalla Panoramica puoi iniziare la carriera da allenatore, partendo dalla gavetta.`);
}

/* ---------- partita: creazione e avanzamento ---------- */
function newGame(cfg) {
  S = { v: GAME.version, season: 2026, week: 1, msgs: [], msgId: 0, hist: [], clubStats: {}, myRes: [], env: { sum: 0, n: 0 }, freeWeeks: 0,
    ss: { pres: 0, presPS: 0, min: 0, gol: 0, ass: 0, voti: [], team: 0 } };
  S.clubs = genWorld(); assignGironi();
  const city = CITIES.find(c => c[0] === cfg.citta) || CITIES[0];
  // potenziale nascosto
  let pa;
  if (cfg.destino === 'fenomeno') pa = 76 + 22 * R();
  else if (cfg.destino === 'promettente') pa = 52 + 36 * Math.pow(R(), 1.3);
  else pa = R() < 0.03 ? 60 + 36 * R() : 25 + 47 * Math.pow(R(), 2.2);   // pochi talenti veri, tanti dilettanti
  const A = cfg.eta;
  if (A >= 9 && R() < 0.5) pa -= rnd(0, (A - 8) * 1.6);          // iniziare tardi può costare... oppure no
  pa = clamp(pa, 15, 99);
  const start = pa * interp(AGE_CURVE, A + 0.3) * (A <= 6 ? rnd(0.85, 1.05) : A >= 10 ? rnd(0.5, 0.85) : rnd(0.75, 1));
  S.player = {
    nome: cfg.nome, cognome: cfg.cognome, sopr: cfg.sopr || '', nascita: cfg.nascita, luogo: cfg.luogo || city[0], naz: cfg.naz || 'Italiana',
    citta: city[0], geo: city[1], lon: LON[city[0]] || 12, piede: cfg.piede, altezza: cfg.altezza, ruolo: cfg.ruolo, numero: cfg.numero, modo: 'calciatore',
    attrs: makeAttrs(clamp(start, 4, 95), cfg.ruolo), pa, pa0: pa, startAge: A, destino: cfg.destino,
    morale: 70, cond: 100, injury: 0, injuryName: '', rep: 0, money: 0, trofei: [],
    clubId: null, status: 'free', contract: null, callUp: false, train: { pres: 'sempre', imp: 'norm', extra: 'none' }, fid: 50,
  };
  migrate();
  buildSeniorComps();
  return S;
}
function startingClubs() {
  const p = S.player, o = ovr(), age = ageFloat();
  if (yearsFromBirth() <= 19) {
    // squadre vicino a casa che accettano un bambino/ragazzo
    const near = S.clubs.filter(c => !TIERS[c.tier].pro).sort((a, b) => cityDist(a, p) - cityDist(b, p));
    const list = near.slice(0, 5);
    const proNear = S.clubs.filter(c => TIERS[c.tier].pro && cityDist(c, p) < 6 && youthStrAt(c, age) < o + 1.5);
    if (proNear.length) list.unshift(pick(proNear));
    return { kind: 'youth', list };
  }
  const list = S.clubs.filter(c => c.str <= o + 3 && c.str >= o - 12).sort((a, b) => cityDist(a, p) - cityDist(b, p)).slice(0, 4);
  if (!list.length) list.push(...S.clubs.filter(c => c.tier === 8).sort((a, b) => cityDist(a, p) - cityDist(b, p)).slice(0, 3));
  return { kind: 'senior', list };
}
function joinStartingClub(cid, kind) {
  const p = S.player;
  if (kind === 'youth') { p.clubId = cid; p.status = 'youth'; buildYouthComp(); }
  else { const c = club(cid); p.clubId = cid; p.status = 'senior'; p.contract = { years: 1, salary: Math.round(salaryFor(c.tier, ovr()) * 0.8 / 100) * 100 }; }
  S.spell = { clubId: cid, from: seasonLabel(S.season) };
  const c = myClub();
  addMsg('GPverse', 'Benvenuto in ' + GAME.name, `Inizia la tua storia. ${p.nome}, ${ageNow()} anni, ${p.citta}. Prima squadra della tua vita: ${c.name}.` +
    (kind === 'youth' ? ` Giochi nei ${youthCat(c).name} (${youthCat(c).u}).` : ''));
}

function advanceWeek() {
  if (S && S.mode === 'coach') return advanceCoachWeek();
  if (S && S.mode === 'exec') return advanceExecWeek();
  if (!S || S.player.status === 'retired') return null;
  S.week++;
  if (S.week > SEASON_WEEKS) newSeason();
  const pm = planPlayerMatch();
  for (const c of S.comps) simRound(c, S.week, pm);
  if (S.youth) simRound(S.youth, S.week, pm);
  if (S.torneo) simRound(S.torneo, S.week, pm);
  let rec = null;
  if (pm && pm.result) rec = processPlayerMatch(pm);
  weekly(pm);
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
  if (!p.train || !p.train.pres) p.train = { pres: 'sempre', imp: 'norm', extra: 'none' };
  if (p.fid == null) p.fid = 50;
  if (!S.rosters) S.rosters = {};
  if (!S.npcId) S.npcId = 0;
  if (!p.studio) p.studio = 'diploma';
  if (!p.cal) p.cal = {};
  if (!p.tmpl) {                                   // dalla V.0.5.2 l'extra abituale diventa un programma settimanale
    p.tmpl = {}; const k = EXTRA_TO_PERS[(p.train && p.train.extra) || 'none'];
    if (k) { p.tmpl[1] = { x: k }; p.tmpl[3] = { x: k }; }
  }
  for (const key in p.cal) for (const d in p.cal[key]) { const o = p.cal[key][d]; if (o.a) { delete o.a; } }
  if (!S.attrStart) S.attrStart = Object.assign({}, p.attrs);
  if (!S.mode) S.mode = 'player';
  S.clubs.forEach(c => {
    if (!c.style) c.style = ['tec', 'fis', 'tat'][c.id % 3];
    if (!c.coach) c.coach = pick(NOMI) + ' ' + pick(COGNOMI);
    if (!c.mod) c.mod = MODULI[(c.id * 7) % MODULI.length];
  });
  S.v = GAME.version;
}
function saveLocal() { try { localStorage.setItem(GAME.saveKey, JSON.stringify(S)); } catch (e) { } }
function loadLocal() { try { const t = localStorage.getItem(GAME.saveKey); if (t) { S = JSON.parse(t); migrate(); return true; } } catch (e) { } return false; }
function hasLocal() { try { return !!localStorage.getItem(GAME.saveKey); } catch (e) { return false; } }

if (typeof module !== 'undefined') module.exports = { get S() { return S; }, newGame, advanceWeek, startingClubs, joinStartingClub, ovr, ageNow, acceptOffer, declineOffer, retire, openOffers, sortedTable };
