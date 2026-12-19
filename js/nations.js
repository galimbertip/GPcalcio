/* GP Calcio — le nazionali di tutti i paesi (V.0.23.1)
   - Circa 100 nazionali con la loro confederazione e una forza di base; la forza vera mescola la base con i migliori
     giocatori dell'anagrafe di quel paese (prima nazionalità). Ranking tipo Elo che si muove con i risultati.
   - Calendario a cicli, come nella realtà (stagione = estate dell'anno dopo):
     · estate con il Mondiale (2030, 2034…): nella stagione prima le qualificazioni di tutte le confederazioni;
     · estate con Europeo e Coppa America (2028, 2032…): qualificazioni europee; Coppa America con gli invitati;
     · estate senza tornei: Nations League (gironi in autunno, finale a quattro a giugno);
     · Coppa d'Africa a gennaio negli anni dispari: i giocatori africani lasciano i club per quattro settimane.
     Le partite si giocano nelle soste (2 a sosta: settembre, ottobre, novembre, marzo, giugno), i tornei in estate.
   - Convocati veri dall'anagrafe (23), presenze e gol in nazionale; i club ricevono la notizia dei loro convocati.
   - Da calciatore: con la Nazionale maggiore giochi le partite vere dell'Italia, qualificazioni e tornei compresi. */

const NT = {
  // Europa (UEFA)
  ITA: ['Italia', 'UEFA', 80], FRA: ['Francia', 'UEFA', 84], ESP: ['Spagna', 'UEFA', 84], ENG: ['Inghilterra', 'UEFA', 83], POR: ['Portogallo', 'UEFA', 82], GER: ['Germania', 'UEFA', 81], NED: ['Olanda', 'UEFA', 80],
  BEL: ['Belgio', 'UEFA', 79], CRO: ['Croazia', 'UEFA', 78], SUI: ['Svizzera', 'UEFA', 76], DEN: ['Danimarca', 'UEFA', 76], AUT: ['Austria', 'UEFA', 75], TUR: ['Turchia', 'UEFA', 75], SRB: ['Serbia', 'UEFA', 74],
  UKR: ['Ucraina', 'UEFA', 74], POL: ['Polonia', 'UEFA', 74], NOR: ['Norvegia', 'UEFA', 74], SWE: ['Svezia', 'UEFA', 73], CZE: ['Rep. Ceca', 'UEFA', 73], SCO: ['Scozia', 'UEFA', 72], HUN: ['Ungheria', 'UEFA', 72],
  WAL: ['Galles', 'UEFA', 71], SVK: ['Slovacchia', 'UEFA', 71], GRE: ['Grecia', 'UEFA', 71], ROU: ['Romania', 'UEFA', 71], GEO: ['Georgia', 'UEFA', 71], SLO: ['Slovenia', 'UEFA', 70], IRL: ['Irlanda', 'UEFA', 70],
  ALB: ['Albania', 'UEFA', 69], BIH: ['Bosnia', 'UEFA', 69], ISL: ['Islanda', 'UEFA', 67], FIN: ['Finlandia', 'UEFA', 67], MKD: ['Macedonia del Nord', 'UEFA', 66], ISR: ['Israele', 'UEFA', 66], MNE: ['Montenegro', 'UEFA', 66],
  KOS: ['Kosovo', 'UEFA', 66], NIR: ['Irlanda del Nord', 'UEFA', 65], BUL: ['Bulgaria', 'UEFA', 64], ARM: ['Armenia', 'UEFA', 63], KAZ: ['Kazakistan', 'UEFA', 62], LUX: ['Lussemburgo', 'UEFA', 62], AZE: ['Azerbaigian', 'UEFA', 61],
  CYP: ['Cipro', 'UEFA', 60], EST: ['Estonia', 'UEFA', 59], LVA: ['Lettonia', 'UEFA', 58], LTU: ['Lituania', 'UEFA', 58], FRO: ['Fær Øer', 'UEFA', 54], MLT: ['Malta', 'UEFA', 52], AND: ['Andorra', 'UEFA', 47],
  LIE: ['Liechtenstein', 'UEFA', 45], GIB: ['Gibilterra', 'UEFA', 42], SMR: ['San Marino', 'UEFA', 40],
  // Sud America
  ARG: ['Argentina', 'CONMEBOL', 85], BRA: ['Brasile', 'CONMEBOL', 83], URU: ['Uruguay', 'CONMEBOL', 79], COL: ['Colombia', 'CONMEBOL', 79], ECU: ['Ecuador', 'CONMEBOL', 76], PAR: ['Paraguay', 'CONMEBOL', 73],
  CHI: ['Cile', 'CONMEBOL', 71], PER: ['Perù', 'CONMEBOL', 71], VEN: ['Venezuela', 'CONMEBOL', 70], BOL: ['Bolivia', 'CONMEBOL', 64],
  // Africa
  MAR: ['Marocco', 'CAF', 79], SEN: ['Senegal', 'CAF', 78], NGA: ['Nigeria', 'CAF', 76], CIV: ["Costa d'Avorio", 'CAF', 76], EGY: ['Egitto', 'CAF', 75], ALG: ['Algeria', 'CAF', 75], CMR: ['Camerun', 'CAF', 74],
  TUN: ['Tunisia', 'CAF', 73], MLI: ['Mali', 'CAF', 73], GHA: ['Ghana', 'CAF', 73], COD: ['RD Congo', 'CAF', 72], BFA: ['Burkina Faso', 'CAF', 71], RSA: ['Sudafrica', 'CAF', 70], CPV: ['Capo Verde', 'CAF', 69],
  GUI: ['Guinea', 'CAF', 69], ZAM: ['Zambia', 'CAF', 66],
  // Nord e Centro America
  USA: ['Stati Uniti', 'CONCACAF', 77], MEX: ['Messico', 'CONCACAF', 77], CAN: ['Canada', 'CONCACAF', 75], PAN: ['Panama', 'CONCACAF', 71], CRC: ['Costa Rica', 'CONCACAF', 70], JAM: ['Giamaica', 'CONCACAF', 69],
  HON: ['Honduras', 'CONCACAF', 67],
  // Asia e Oceania
  JPN: ['Giappone', 'AFC', 79], KOR: ['Corea del Sud', 'AFC', 77], IRN: ['Iran', 'AFC', 76], AUS: ['Australia', 'AFC', 74], UZB: ['Uzbekistan', 'AFC', 70], KSA: ['Arabia Saudita', 'AFC', 70], QAT: ['Qatar', 'AFC', 70],
  IRQ: ['Iraq', 'AFC', 69], JOR: ['Giordania', 'AFC', 69], UAE: ['Emirati Arabi', 'AFC', 67], CHN: ['Cina', 'AFC', 64]
};
const NT_WIN = [1, 6, 11, 30, 41];          // soste: settembre, ottobre, novembre, marzo, giugno (due partite ciascuna)
const NT_TOUR_W = [42, 43, 44, 45, 46];      // tornei estivi (giugno-luglio)
const NT_AFC_W = [19, 20, 21, 22];           // Coppa d'Africa (gennaio)
const NT_HOST = { 2028: ['ENG', 'Regno Unito e Irlanda'], 2030: ['ESP', 'Spagna, Portogallo e Marocco'], 2032: ['ITA', 'Italia e Turchia'], 2034: ['KSA', 'Arabia Saudita'], 2036: ['BRA', 'Sud America'], 2038: ['GER', 'Germania'] };
const ntName = c => (NT[c] || [c])[0];
const ntElo0 = c => 1500 + ((NT[c] || [0, 0, 70])[2] - 70) * 15;
const ntConf = cf => Object.keys(NT).filter(c => NT[c][1] === cf);

/* ---------- forza e ranking ---------- */
function ntIdx() {                       // i giocatori dell'anagrafe per nazionalità (una volta a settimana)
  const k = S.season * 60 + S.week + ':' + (DB ? DB.v : 0);
  if (ntIdx.k === k) return ntIdx.m;
  const m = {}; if (DB) for (const id in DB.pl) { const x = DB.pl[id]; if (x.cl === -2 || x.cl === -3) continue; const n = (x.naz && NT[x.naz]) ? x.naz : x.naz ? null : 'ITA'; if (!n) continue; (m[n] = m[n] || []).push(x); }
  for (const n in m) m[n].sort((a, b) => b.ovr - a.ovr);
  ntIdx.k = k; ntIdx.m = m; return m;
}
// i convocati: per l'Italia i migliori 23 per ruolo; per gli altri paesi l'anagrafe del gioco ha solo chi gioca nei nostri
// campionati, quindi vengono chiamati solo quelli all'altezza della loro nazionale (il resto gioca all'estero)
function ntSquad(c) {
  if (typeof ctSquad === 'function') { const u = ctSquad(c); if (u) return u; }   // V.0.28.0: i convocati del CT
  const l = ntIdx()[c] || [], need = { P: 3, D: 8, C: 7, A: 5 }, out = [], cut = c === 'ITA' ? 0 : ntDbCut(c);
  for (const x of l) { if (x.ovr < cut) break; if (need[x.ruolo] > 0 && !(x.inj > 0)) { out.push(x); need[x.ruolo]--; } if (out.length >= 23) break; }
  return out;
}
function ntDbCut(c) { const it = (ntIdx().ITA || []).slice(0, 40), top = it.length ? it.reduce((a, x) => a + x.ovr, 0) / it.length : 75; return top - 4 + (NT[c][2] - 80) * 0.6; }
function ntXI(sq) { return typeof dbBestXI === 'function' && sq.length >= 11 ? dbBestXI(sq) : sq.slice(0, 11); }
function ntStr(c) {
  // base storica + forma (Elo rispetto al valore di partenza); per l'Italia conta anche quanto valgono davvero i convocati
  const N = S.nat, base = NT[c] ? NT[c][2] : 60, form = N && N.elo[c] ? (N.elo[c] - ntElo0(c)) / 40 : 0;
  const ctb = typeof ctBonus === 'function' ? ctBonus(c) : 0;   // V.0.28.0: le scelte del CT
  if (c !== 'ITA') return base + form + ctb;
  const xi = ntXI(ntSquad(c)); if (xi.length < 11) return base + form;
  const it = (ntIdx().ITA || []).slice(0, 40), ref = it.reduce((a, x) => a + x.ovr, 0) / it.length, db = xi.reduce((a, x) => a + x.ovr, 0) / 11;
  return base + form + clamp((db - ref) * 0.8, -6, 6) + ctb;
}
function ntRank() { const N = S.nat || { elo: {} }; return Object.keys(NT).sort((a, b) => (N.elo[b] || 0) - (N.elo[a] || 0)); }

/* ---------- competizioni ---------- */
function ntGroups(teams, size, slots) {   // gironi a fasce per forza; partite di andata e ritorno spalmate sulle giornate disponibili
  const sorted = teams.slice().sort((a, b) => NT[b][2] - NT[a][2]), G = Math.max(1, Math.ceil(sorted.length / size)), groups = Array.from({ length: G }, () => []);
  sorted.forEach((t, i) => { const r = Math.floor(i / G), g = r % 2 ? G - 1 - (i % G) : i % G; groups[g].push(t); });
  return groups.map((g, gi) => { const rr = roundRobin(shuffle(g.slice())), use = rr.slice(0, Math.min(rr.length, slots.length)), table = {}; g.forEach(t => table[t] = { g: 0, v: 0, n: 0, p: 0, gf: 0, gs: 0, pt: 0 });
    return { n: String.fromCharCode(65 + gi), teams: g, table, fx: use.flatMap((r, i) => r.map(([h, a]) => ({ slot: slots[Math.round(i * (slots.length - 1) / Math.max(1, use.length - 1))], h, a, gh: null, ga: null }))) }; });
}
function ntSlots(wins) { return wins.flatMap(w => [w + 0.3, w + 0.7]); }          // due giornate per sosta
function ntBuild() {
  const Y = S.season + 1, N = S.nat, comps = [];
  const host = NT_HOST[Y] && NT_HOST[Y][0];
  const sl8 = ntSlots([1, 6, 11, 30]), sl10 = ntSlots(NT_WIN);
  if (Y % 4 === 2) {           // Mondiale l'estate prossima: qualificazioni ovunque
    comps.push({ id: 'qwc', name: 'Qualificazioni Mondiali ' + Y + ' · Europa', kind: 'grp', conf: 'UEFA', slots: 13, groups: ntGroups(ntConf('UEFA').filter(t => t !== host), 6, sl10) });
    comps.push({ id: 'qwcs', name: 'Qualificazioni Mondiali ' + Y + ' · Sud America', kind: 'grp', conf: 'CONMEBOL', slots: 5, groups: ntGroups(ntConf('CONMEBOL').filter(t => t !== host), 10, sl10) });
    comps.push({ id: 'qwca', name: 'Qualificazioni Mondiali ' + Y + ' · Africa', kind: 'grp', conf: 'CAF', slots: 5, groups: ntGroups(ntConf('CAF').filter(t => t !== host), 4, sl8) });
    comps.push({ id: 'qwcn', name: 'Qualificazioni Mondiali ' + Y + ' · Nord America', kind: 'grp', conf: 'CONCACAF', slots: 4, groups: ntGroups(ntConf('CONCACAF').filter(t => t !== host), 4, sl8) });
    comps.push({ id: 'qwcx', name: 'Qualificazioni Mondiali ' + Y + ' · Asia', kind: 'grp', conf: 'AFC', slots: 4, groups: ntGroups(ntConf('AFC').filter(t => t !== host), 6, sl10) });
  } else if (Y % 4 === 0) {    // Europeo (e Coppa America) l'estate prossima
    comps.push({ id: 'qeu', name: 'Qualificazioni Europeo ' + Y, kind: 'grp', conf: 'UEFA', slots: 23, groups: ntGroups(ntConf('UEFA').filter(t => t !== host), 6, sl10) });
  } else {                     // Nations League
    const eu = ntConf('UEFA').sort((a, b) => (N.elo[b] || 0) - (N.elo[a] || 0)), nl = ntSlots([1, 6, 11]);
    [['A', 0, 16], ['B', 16, 32], ['C', 32, 48], ['D', 48, 60]].forEach(([L, a, b]) => { const t = eu.slice(a, b); if (t.length >= 4) comps.push({ id: 'nl' + L, name: 'Nations League ' + L, kind: 'grp', conf: 'UEFA', nl: L, groups: ntGroups(t, 4, nl) }); });
  }
  S.nat.comps = comps; S.nat.tour = []; S.nat.built = S.season;
}
function ntMatch(h, a, o) {
  const sh = ntStr(h) + (o.neutral ? 0 : 1.5), sa = ntStr(a); let [gh, ga] = simMatch(sh, sa); let pen = null;
  if (o.ko && gh === ga) pen = R() < 0.5 + (sh - sa) / 60 ? h : a;
  if (typeof ctMatchHook === 'function') ctMatchHook(h, a, gh, ga, o);
  ntElo(h, a, gh, ga, o.big ? 40 : 25); ntCaps(h, gh, ga); ntCaps(a, ga, gh);
  return { gh, ga, pen };
}
function ntElo(h, a, gh, ga, K) {
  const E = S.nat.elo, ea = 1 / (1 + Math.pow(10, ((E[a] || 1500) - (E[h] || 1500)) / 400)), r = gh > ga ? 1 : gh < ga ? 0 : 0.5, d = K * (1 + Math.min(2, Math.abs(gh - ga)) * 0.25) * (r - ea);
  E[h] = Math.round((E[h] || 1500) + d); E[a] = Math.round((E[a] || 1500) - d);
}
// presenze e gol in nazionale dei convocati (dall'anagrafe)
function ntCaps(c, gf, ga) {
  const sq = ntSquad(c); if (!sq.length) return;
  const xi = ntXI(sq), subs = sq.filter(x => !xi.includes(x) && x.ruolo !== 'P').slice(0, 3), on = xi.concat(subs);
  on.forEach(x => { x.nc = x.nc || [0, 0]; x.nc[0]++; });
  for (let i = 0; i < gf; i++) { if (c !== 'ITA' && R() > Math.min(1, on.length / 14)) continue;   // gli altri gol li segna chi gioca all'estero
    const w = on.map(x => ({ A: 5, C: 2.2, D: 0.7, P: 0.02 }[x.ruolo] || 0.5) * (subs.includes(x) ? 0.4 : 1)), tot = w.reduce((p, q) => p + q, 0); let q = R() * tot, k = 0; for (; k < on.length - 1; k++) { q -= w[k]; if (q <= 0) break; } on[k].nc[1]++; }
}
function ntPlayGroups(slot) {
  const out = [];
  (S.nat.comps || []).forEach(cp => cp.groups.forEach(g => g.fx.forEach(f => {
    if (f.slot !== slot || f.gh != null) return;
    const r = ntMatch(f.h, f.a, {}); f.gh = r.gh; f.ga = r.ga;
    const th = g.table[f.h], ta = g.table[f.a]; th.g++; ta.g++; th.gf += r.gh; th.gs += r.ga; ta.gf += r.ga; ta.gs += r.gh;
    if (r.gh > r.ga) { th.v++; ta.p++; th.pt += 3; } else if (r.gh < r.ga) { ta.v++; th.p++; ta.pt += 3; } else { th.n++; ta.n++; th.pt++; ta.pt++; }
    out.push([cp.name, f.h, f.a, r.gh, r.ga]);
  })));
  return out;
}
const ntSorted = g => g.teams.slice().sort((a, b) => g.table[b].pt - g.table[a].pt || (g.table[b].gf - g.table[b].gs) - (g.table[a].gf - g.table[a].gs) || g.table[b].gf - g.table[a].gf);
// chi si qualifica: primi dei gironi, poi le migliori seconde (e terze) fino a riempire i posti
function ntQualified(cp) {
  const out = []; let k = 0; while (out.length < cp.slots && k < 4) { const pos = cp.groups.map(g => ntSorted(g)[k]).filter(Boolean).sort((a, b) => { const ga = cp.groups.find(g => g.teams.includes(a)).table[a], gb = cp.groups.find(g => g.teams.includes(b)).table[b]; return gb.pt / gb.g - ga.pt / ga.g || (gb.gf - gb.gs) - (ga.gf - ga.gs); }); for (const t of pos) if (out.length < cp.slots) out.push(t); k++; }
  return out;
}

/* ---------- tornei (Mondiale, Europeo, Coppa America, Coppa d'Africa, finali di Nations League) ---------- */
function ntTour(name, teams, weeks, big, conf) {
  const G = teams.length >= 24 ? (teams.length === 24 ? 6 : 8) : 4, groups = ntGroups(teams, Math.ceil(teams.length / G), [weeks[0] + 0.2, weeks[0] + 0.5, weeks[0] + 0.8]);
  return { name, teams, weeks, big, conf, groups, ko: [], st: 'grp', winner: null };
}
function ntTourStep(T, w) {
  const out = [];
  if (T.st === 'grp' && w === T.weeks[0]) {
    [0.2, 0.5, 0.8].forEach(sl => T.groups.forEach(g => g.fx.filter(f => f.slot === w + sl).forEach(f => { const r = ntMatch(f.h, f.a, { neutral: 1, big: T.big }); f.gh = r.gh; f.ga = r.ga;
      const th = g.table[f.h], ta = g.table[f.a]; th.g++; ta.g++; th.gf += r.gh; th.gs += r.ga; ta.gf += r.ga; ta.gs += r.gh; if (r.gh > r.ga) { th.v++; ta.p++; th.pt += 3; } else if (r.gh < r.ga) { ta.v++; th.p++; ta.pt += 3; } else { th.n++; ta.n++; th.pt++; ta.pt++; }
      out.push([T.name, f.h, f.a, r.gh, r.ga]); })));
    // agli ottavi (o ai quarti): primi, secondi e le migliori terze fino a una potenza di 2
    const n = T.teams.length >= 24 ? 16 : T.teams.length >= 16 ? 8 : 4, firsts = T.groups.map(g => ntSorted(g)[0]), seconds = T.groups.map(g => ntSorted(g)[1]);
    const thirds = T.groups.map(g => ntSorted(g)[2]).filter(Boolean).sort((a, b) => { const A = T.groups.find(g => g.teams.includes(a)).table[a], B = T.groups.find(g => g.teams.includes(b)).table[b]; return B.pt - A.pt || (B.gf - B.gs) - (A.gf - A.gs); });
    let q = firsts.concat(seconds.reverse()).concat(thirds).slice(0, n); T.alive = q; T.st = 'ko'; return out;
  }
  if (T.st === 'ko' && T.weeks.includes(w) && w !== T.weeks[0]) {
    let alive = T.alive;
    const rounds = w === T.weeks[T.weeks.length - 1] ? Math.round(Math.log2(alive.length)) : 1;   // all'ultima settimana si finisce
    for (let r = 0; r < rounds && alive.length > 1; r++) {
      const nx = [], lab = alive.length === 2 ? 'Finale' : alive.length === 4 ? 'Semifinali' : alive.length === 8 ? 'Quarti' : alive.length === 16 ? 'Ottavi' : 'Turno';
      for (let i = 0; i < alive.length / 2; i++) { const h = alive[i], a = alive[alive.length - 1 - i], m = ntMatch(h, a, { neutral: 1, ko: 1, big: T.big }), win = m.gh > m.ga ? h : m.ga > m.gh ? a : m.pen; nx.push(win);
        T.ko.push([lab, h, a, m.gh, m.ga, m.pen]); out.push([T.name + ' · ' + lab, h, a, m.gh, m.ga, m.pen]); }
      alive = nx;
    }
    T.alive = alive;
    if (alive.length === 1) { T.winner = alive[0]; T.st = 'end'; (S.nat.hist = S.nat.hist || []).push([S.season, T.name, T.winner, T.ko.length ? (T.ko[T.ko.length - 1][1] === T.winner ? T.ko[T.ko.length - 1][2] : T.ko[T.ko.length - 1][1]) : null]);
      ntSquad(T.winner).forEach(x => { (x.tro = x.tro || []).push(seasonLabel(S.season) + ' · ' + T.name); });
      addMsg('Notizie', T.name + ': vince ' + ntName(T.winner), `${T.name}: la vince ${ntName(T.winner)}.${T.winner === 'ITA' ? ' 🇮🇹 Notte magica per l\'Italia!' : ''}`); }
  }
  return out;
}

/* ---------- la settimana delle nazionali (tutte le modalità) ---------- */
function natWeekAll() {
  if (typeof DB === 'undefined' || !DB) return;
  if (typeof awWeek === 'function') awWeek();
  if (typeof ytWeek === 'function') { const mc = typeof myClubNow === 'function' ? myClubNow() : null; if (mc != null && typeof ytWake === 'function') ytWake(mc); ytWeek(); }   // settore giovanile   // le date dei premi (Pallone d'Oro, Golden Boy)
  if (S.lg && typeof lgWake === 'function' && typeof myClubNow === 'function') lgWake(myClubNow());   // la tua squadra ha sempre la rosa
  S.nat = S.nat || { elo: {}, comps: [], tour: [], hist: [] };
  const N = S.nat; if (!Object.keys(N.elo).length) Object.keys(NT).forEach(c => N.elo[c] = ntElo0(c));
  if (N.built !== S.season) ntBuild();
  const w = S.week, Y = S.season + 1, lines = [];
  // soste: qualificazioni o Nations League
  if (NT_WIN.includes(w)) { [w + 0.3, w + 0.7].forEach(sl => lines.push(...ntPlayGroups(sl))); ntCallUps(w); }
  // fine delle qualificazioni / dei gironi: i tornei dell'estate
  if (w === 41) {
    const qs = N.comps.filter(c => c.slots);
    if (Y % 4 === 2) { const host = NT_HOST[Y] && NT_HOST[Y][0]; let t = qs.flatMap(ntQualified); if (host && !t.includes(host)) t.unshift(host); t = t.slice(0, 32); N.tour.push(ntTour('Mondiale ' + Y, t, NT_TOUR_W, 1)); }
    if (Y % 4 === 0) { const host = NT_HOST[Y] && NT_HOST[Y][0], cp = qs.find(c => c.id === 'qeu'); let t = cp ? ntQualified(cp) : []; if (host && !t.includes(host)) t.unshift(host); N.tour.push(ntTour('Europeo ' + Y, t.slice(0, 24), NT_TOUR_W, 1));
      N.tour.push(ntTour('Coppa America ' + Y, ntConf('CONMEBOL').concat(['USA', 'MEX', 'CAN', 'CRC', 'JAM', 'PAN']), NT_TOUR_W, 0)); }
    const nlA = N.comps.filter(c => c.nl === 'A'); if (nlA.length) { const f4 = nlA.flatMap(c => c.groups.map(g => ntSorted(g)[0])).slice(0, 4); if (f4.length === 4) { const T = { name: 'Finale di Nations League', teams: f4, weeks: [41, 41.5], big: 0, groups: [], ko: [], st: 'ko', alive: f4, winner: null }; N.tour.push(T); lines.push(...ntTourStep(T, 41.5)); } }
    if (qs.length) addMsg('Notizie', 'Nazionali: chi va al torneo', N.tour.filter(T => T.st === 'grp').map(T => `${T.name}: ${T.teams.map(ntName).join(', ')}.`).join('\n\n') + (N.tour.some(T => T.teams.includes('ITA')) ? '' : (Y % 2 === 0 ? '\n\nL\'Italia resta a casa.' : '')));
  }
  // Coppa d'Africa (gennaio, anni dispari)
  if (Y % 2 === 1 && w === NT_AFC_W[0]) { const T = ntTour('Coppa d\'Africa ' + Y, ntConf('CAF'), NT_AFC_W, 1, 'CAF'); N.tour.push(T); ntAfconAway(); }
  N.tour.filter(T => T.st !== 'end').forEach(T => lines.push(...ntTourStep(T, w)));
  if (lines.length) ntNews(lines, w);
  if (typeof ctFlush === 'function') ctFlush();
}
// i convocati: notizia per i club (DS, presidente, allenatore) e per il calciatore
function ntCallUps(w) {
  const my = typeof myClubNow === 'function' ? myClubNow() : null; if (my == null || (S.mode !== 'exec' && S.mode !== 'coach')) return;
  const idx = ntIdx(), mine = [];
  for (const c in idx) ntSquad(c).forEach(x => { if (x.cl === my) mine.push(x.nome + ' ' + x.cognome + ' (' + ntName(c) + ')'); });
  if (mine.length) addMsg('Segreteria — ' + club(my).name, 'Convocati in nazionale', `Per la sosta partono: ${mine.join(', ')}. Tornano la settimana prossima: occhio alla stanchezza.`);
}
function ntAfconAway() {
  const sq = ntConf('CAF').flatMap(c => ntSquad(c)), end = S.season * 60 + NT_AFC_W[NT_AFC_W.length - 1];
  sq.forEach(x => x.away = end);
  const my = typeof myClubNow === 'function' ? myClubNow() : null; if (my == null) return;
  const l = sq.filter(x => x.cl === my);
  if (S.mode === 'coach' && S.coach.team) S.coach.team.roster.forEach(z => { if (l.some(x => x.id === z.db)) { z.inj = Math.max(z.inj || 0, NT_AFC_W.length); z.injWhy = 'Coppa d\'Africa'; } });
  if (l.length) addMsg('Segreteria — ' + club(my).name, 'Coppa d\'Africa: chi parte', `Per la Coppa d'Africa partono ${l.map(x => x.nome + ' ' + x.cognome + ' (' + ntName(plNat(x)[0]) + ')').join(', ')}: restano via circa un mese e saltano le nostre partite.`);
}
function ntAway(x) { return x && x.away && x.away >= S.season * 60 + S.week; }
function ntNews(lines, w) {
  const it = lines.filter(l => l[1] === 'ITA' || l[2] === 'ITA'), user = ntUserPlays(lines);
  const fmt = l => `${ntName(l[1])} – ${ntName(l[2])} ${l[3]}-${l[4]}${l[5] ? ' (rigori: ' + ntName(l[5]) + ')' : ''}`;
  if (it.length && !user) addMsg('Notizie', 'Italia: ' + it.map(l => fmt(l).replace(/^.* – /, m => m)).length + ' partite', it.map(l => l[0] + ': ' + fmt(l)).join('\n'));
}
// da calciatore: la Nazionale maggiore gioca le partite vere dell'Italia
function ntUserPlays(lines) {
  const p = S.player; if (!p || (S.mode && S.mode !== 'player') || p.status === 'retired' || typeof nazCatNow !== 'function' || nazCatNow() !== 'A') return false;
  const it = lines.filter(l => l[1] === 'ITA' || l[2] === 'ITA'); if (!it.length) return false;
  const sq = ntSquad('ITA'), same = sq.filter(x => x.ruolo === p.ruolo), cut = same.length ? same[same.length - 1].ovr : 0;
  // V.0.44.0: il CT guarda anche il nome che ti sei fatto: premi (Pallone d'Oro e podi), reputazione, la stagione che stai facendo, i trascorsi nelle giovanili azzurre
  const po = (p.trofei || []).filter(t => /— Pallone d'Oro$/.test(t)).length, pod = p.poPod || 0, yz = p.azz && ['U21', 'U20', 'U19'].some(k => p.azz[k] && p.azz[k].pres > 0) ? 1.5 : 0;
  const o = ovr() + (perf() - 6.3) * 2.5 + Math.min(12, po * 6 + pod * 3) + clamp((p.rep - 55) * 0.12, 0, 5) + yz + (S.ss.gol >= 8 && ['A', 'C'].includes(p.ruolo) ? 1.5 : 0);
  const N = p.azz || (p.azz = {}), r = N.A || (N.A = { pres: 0, gol: 0, conv: 0 });
  if (p.injury > 1 || o < cut - 1 + (r.conv ? -1 : 0)) {
    const near = o >= cut - 5 && !r.conv;
    if (near && !(N.stage === S.season * 100 + S.week) && R() < 0.5) { N.stage = S.season * 100 + S.week; r.stage = (r.stage || 0) + 1; p.rep = clamp(p.rep + 1, 0, 100); addMsg('FIGC — Nazionale maggiore', 'Convocato allo stage azzurro', `Il commissario tecnico ti chiama a Coverciano per uno stage di due giorni: allenamenti con il gruppo, un colloquio a quattr'occhi. «Ti seguo da tempo. Nel tuo ruolo oggi davanti a te ci sono ${same.slice(0, 2).map(x => x.nome + ' ' + x.cognome).join(' e ') || 'altri'}, ma la porta è aperta.»`); }
    else if (r.conv && R() < 0.4) addMsg('FIGC — Nazionale maggiore', 'Non sei tra i convocati', `Il commissario tecnico ha fatto altre scelte${same.length ? ' (nel tuo ruolo: ' + same.slice(0, 3).map(x => x.cognome).join(', ') + ')' : ''}. Gioca con continuità e tornerà a chiamarti.`);
    return false; }
  r.conv++; const first = r.pres === 0, xiCut = (ntXI(sq).filter(x => x.ruolo === p.ruolo).sort((a, b) => a.ovr - b.ovr)[0] || {}).ovr || 0, starter = o >= xiCut;
  const out = it.map(l => { const home = l[1] === 'ITA', gf = home ? l[3] : l[4], plays = starter || R() < 0.45; let g = 0; if (plays) { for (let k = 0; k < gf; k++) if (R() < ROLES[p.ruolo].gShare * 0.85) g++; r.pres++; r.gol += g; }
    return `${l[0]}: ${ntName(l[1])} – ${ntName(l[2])} ${l[3]}-${l[4]}${l[5] ? ' (rigori)' : ''}${plays ? ' · hai giocato' + (g ? ', ' + g + ' gol' : '') : ' · in panchina'}`; });
  p.rep = clamp(p.rep + 3, 0, 100); p.morale = clamp(p.morale + 5, 0, 100);
  addMsg('FIGC — Nazionale maggiore', first ? 'Convocato in Nazionale!' : 'Convocato in Nazionale', out.join('\n') + `\n\nIn azzurro: ${r.pres} presenze, ${r.gol} gol.`);
  // un torneo vinto con te in squadra
  (S.nat.tour || []).forEach(T => { if (T.winner === 'ITA' && !T.meWon && T.teams.includes('ITA')) { T.meWon = 1; p.trofei.push(seasonLabel(S.season) + ' — ' + T.name + ' (Italia)'); p.rep = clamp(p.rep + 15, 0, 100); } });
  return true;
}

/* ---------- pagina ---------- */
const NTV = { c: 'ITA' };
function natView() {
  if (!S.nat || !S.nat.comps) return '<div class="card"><h2>Nazionali</h2><p class="mute">Le nazionali partono con la prima sosta.</p></div>';
  const N = S.nat, c = NT[NTV.c] ? NTV.c : 'ITA', rk = ntRank(), my = rk.indexOf(c) + 1, sq = ntSquad(c);
  const fl = k => (typeof flagOf === 'function' ? flagOf(k) + ' ' : '') + esc(ntName(k));
  const grpHTML = (title, g) => `<div><h4 style="margin:6px 0 2px">${esc(title)}</h4><table class="nosort"><tr><th>Squadra</th><th class="n">G</th><th class="n">Pt</th><th class="n">DR</th></tr>${ntSorted(g).map(t => `<tr class="${t === c ? 'me' : ''}"><td>${fl(t)}</td><td class="n">${g.table[t].g}</td><td class="n"><b>${g.table[t].pt}</b></td><td class="n">${g.table[t].gf - g.table[t].gs}</td></tr>`).join('')}</table>
    <div class="mute" style="font-size:.78rem">${g.fx.filter(f => f.h === c || f.a === c).map(f => `${fl(f.h)} – ${fl(f.a)} ${f.gh != null ? '<b>' + f.gh + '-' + f.ga + '</b>' : '<i>sett. ' + Math.floor(f.slot) + '</i>'}`).join(' · ')}</div></div>`;
  const mine = N.comps.flatMap(cp => cp.groups.filter(g => g.teams.includes(c)).map(g => [cp.name + ' · girone ' + g.n, g]));
  const tours = (N.tour || []).filter(T => T.teams.includes(c) || T.winner);
  return `<div class="grid" style="grid-template-columns:minmax(0,1fr)">
   <div class="card"><div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><h2 style="margin:0">${fl(c)}</h2><select id="ntSel" style="width:auto">${Object.keys(NT).sort((a, b) => ntName(a).localeCompare(ntName(b))).map(k => `<option value="${k}" ${k === c ? 'selected' : ''}>${esc(ntName(k))}</option>`).join('')}</select>
    <span class="mute">${NT[c][1]} · ${my}° nel ranking · forza ${ntStr(c).toFixed(1)}</span></div>
    ${mine.length ? `<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr));margin-top:8px">${mine.map(([t, g]) => grpHTML(t, g)).join('')}</div>` : '<p class="mute">Questa stagione niente gare ufficiali: solo amichevoli.</p>'}
    ${tours.map(T => `<h3 style="margin-top:12px">${esc(T.name)}${T.winner ? ' — vince ' + fl(T.winner) : ''}</h3>${T.groups.filter(g => g.teams.includes(c)).map(g => grpHTML('Girone ' + g.n, g)).join('')}
      ${T.ko.filter(k => k[1] === c || k[2] === c || k[0] === 'Finale').map(k => `<div>${k[0]}: ${fl(k[1])} – ${fl(k[2])} <b>${k[3]}-${k[4]}</b>${k[5] ? ' (rigori: ' + fl(k[5]) + ')' : ''}</div>`).join('')}`).join('')}</div>
   <div class="card"><h3>${c === 'ITA' ? 'I convocati' : 'Convocati dai nostri campionati'} (${sq.length})</h3>${c !== 'ITA' ? '<p class="mute" style="font-size:.8rem">Gli altri convocati giocano nei campionati esteri.</p>' : ''}${sq.length ? `<div style="overflow-x:auto"><table><tr><th>Giocatore</th><th>Pos.</th><th class="n">Età</th><th>Club</th><th class="n">Presenze</th><th class="n">Gol</th></tr>${sq.map(x => `<tr><td><a class="lnk" data-lq="${x.id}">${esc(x.nome + ' ' + x.cognome)}</a></td><td>${typeof posLab === 'function' ? posLab(x) : x.ruolo}</td><td class="n">${plEta(x)}</td><td>${x.cl >= 0 ? `<a class="lnk" data-lc="${x.cl}">${esc(club(x.cl).name)}</a>` : 'svincolato'}</td><td class="n">${(x.nc || [0])[0]}</td><td class="n">${(x.nc || [0, 0])[1]}</td></tr>`).join('')}</table></div>` : '<p class="mute">Nessun giocatore di questo paese nei nostri campionati è al livello della nazionale.</p>'}</div>
   <div class="card"><h3>Ranking</h3><table class="nosort">${rk.slice(0, 25).map((k, i) => `<tr class="${k === c ? 'me' : ''}"><td class="n">${i + 1}</td><td>${fl(k)}</td><td class="mute">${NT[k][1]}</td><td class="n">${N.elo[k]}</td></tr>`).join('')}</table></div>
   ${(N.hist || []).length ? `<div class="card"><h3>Albo d'oro</h3>${N.hist.slice().reverse().slice(0, 15).map(h => `<div>${seasonLabel(h[0])} · ${esc(h[1])}: 🏆 ${fl(h[2])}${h[3] ? ' <span class="mute">(finale con ' + esc(ntName(h[3])) + ')</span>' : ''}</div>`).join('')}</div>` : ''}</div>`;
}
function natBind() { if ($('#ntSel')) $('#ntSel').onchange = e => { NTV.c = e.target.value; render(); }; }

/* ---------- V.0.28.0: allenare una nazionale (carriera da allenatore) ----------
   Le federazioni cercano un commissario tecnico tra gli allenatori con la reputazione giusta (l'Italia solo i più
   importanti). Da CT non hai un club: scegli i convocati a ogni sosta, giochi qualificazioni, Nations League e tornei.
   La federazione giudica i risultati e la qualificazione ai tornei. */
function ctOf() { return S.mode === 'coach' && S.coach && S.coach.ct ? S.coach.ct : null; }
function ctNat() { const t = ctOf(); return t ? t.c : null; }
function ctSal(c) { return Math.round(Math.pow(1.12, (NT[c] ? NT[c][2] : 70) - 60) * 70000 / 1000) * 1000; }
function ctPrest(c) { return (NT[c] ? NT[c][2] : 70) - 8 + (c === 'ITA' ? 6 : 0); }
// i convocati scelti dal CT (con chi è disponibile); se non bastano, completa la federazione
function ctSquad(c) {
  const t = ctOf(); if (!t || t.c !== c || !t.sq || typeof DB === 'undefined' || !DB) return null;
  const l = t.sq.map(id => DB.pl[id]).filter(x => x && !(x.inj > 0) && x.cl !== -2 && x.cl !== -3);
  return l.length >= 14 ? l : null;
}
function ctAuto(c) { const t = ctOf(), sq = t ? t.sq : null; if (t) t.sq = null; const l = ntSquad(c); if (t) t.sq = sq; return l; }
function ctBonus(c) {
  const t = ctOf(); if (!t || t.c !== c) return 0;
  const a = S.coach.attrs, mine = ntXI(ntSquad(c)), auto = ntXI(ctAuto(c)), av = l => l.length ? l.reduce((s, x) => s + x.ovr, 0) / l.length : 0;
  return clamp((av(mine) - av(auto)) * 0.8, -6, 4) + ((a.tat - 10) + (a.mot - 10) + (a.let - 10)) / 12;
}
function ctPool(c) { return (ntIdx()[c] || []).filter(x => x.cl !== -2 && x.cl !== -3).slice(0, 60); }
function ctMatchHook(h, a, gh, ga, o) {   // chiamata da ntMatch
  const t = ctOf(); if (!t || (h !== t.c && a !== t.c)) return;
  const me = h === t.c, gf = me ? gh : ga, gs = me ? ga : gh, opp = me ? a : h, E = S.nat.elo, exp = 1 / (1 + Math.pow(10, ((E[opp] || 1500) - (E[t.c] || 1500)) / 400));
  const r = gf > gs ? 1 : gf < gs ? 0 : 0.5;
  t.conf = clamp(t.conf + (r - exp) * (o && o.big ? 14 : 9), 0, 100);
  t.ss = t.ss || { v: 0, n: 0, p: 0 }; t.ss[r === 1 ? 'v' : r === 0 ? 'p' : 'n']++;
  (t.pend = t.pend || []).push(`${ntName(h)} – ${ntName(a)} ${gh}-${ga}`);
  S.coach.rep = clamp(S.coach.rep + (r - exp) * 1.2, 0, 100);
}
function ctFlush() {
  const t = ctOf(); if (!t || !t.pend || !t.pend.length) return;
  addMsg('Federazione — ' + ntName(t.c), 'I risultati della nazionale', t.pend.join('\n') + `\n\nFiducia della federazione: ${Math.round(t.conf)}/100.`);
  t.log = (t.log || []).concat(t.pend.map(x => seasonLabel(S.season) + ' · ' + x)).slice(-40); t.pend = [];
}
function ctEnd(why) {
  const co = S.coach, t = co.ct; if (!t) return;
  co.hist.push({ stagione: seasonLabel(S.season), club: ntName(t.c), clubId: null, squadra: 'Nazionale', ruolo: 'Commissario tecnico', v: (t.ss || {}).v || 0, n: (t.ss || {}).n || 0, p: (t.ss || {}).p || 0, pos: '—', note: why });
  co.ct = null;
}
function ctWeek() {
  const co = S.coach; if (!co || S.mode !== 'coach') return;
  const t = co.ct, w = S.week;
  if (t) {
    if (co.job) { ctEnd('Lasciata per un club'); addMsg('Federazione — ' + ntName(t.c), 'Lasci la nazionale', `Hai scelto la panchina di un club: la federazione ringrazia e cerca un nuovo commissario tecnico.`); return; }
    S.player.money += t.sal / 52; co.rep = clamp(co.rep + 0.01, 0, 100);
    const k = pick(['tat', 'let', 'mot']); co.attrs[k] = clamp(co.attrs[k] + 0.03, 1, 20);
    if (NT_WIN.includes(w + 1)) addMsg('Federazione — ' + ntName(t.c), 'Le convocazioni', `La settimana prossima c'è la sosta: scegli i convocati nella pagina «Nazionale (CT)». Se non li scegli, valgono quelli proposti dallo staff.`);
    if (t.conf < 22) { ctEnd('Esonerato'); co.rep = clamp(co.rep - 5, 0, 100); addMsg('Federazione — ' + ntName(t.c), 'Esonerato', 'I risultati non sono all\'altezza: la federazione ha deciso di cambiare commissario tecnico.'); return; }
    if (w === 41) {   // fine delle qualificazioni
      const qs = (S.nat.comps || []).filter(c => c.slots && c.groups.some(g => g.teams.includes(t.c)));
      const inT = (S.nat.tour || []).some(T => T.st === 'grp' && T.teams.includes(t.c));
      if (qs.length && !inT) { ctEnd('Mancata qualificazione'); co.rep = clamp(co.rep - 6, 0, 100); addMsg('Federazione — ' + ntName(t.c), 'Fuori dal torneo', 'Non ci siamo qualificati: un fallimento. La federazione ti solleva dall\'incarico.'); return; }
      if (inT) { t.conf = clamp(t.conf + 8, 0, 100); co.rep = clamp(co.rep + 3, 0, 100); addMsg('Federazione — ' + ntName(t.c), 'Qualificati!', 'Siamo al torneo dell\'estate: il paese è con te.'); }
    }
    (S.nat.tour || []).filter(T => T.st === 'end' && T.teams.includes(t.c) && !(t.tdone || []).includes(T.name)).forEach(T => {
      (t.tdone = t.tdone || []).push(T.name);
      if (T.winner === t.c) { co.rep = clamp(co.rep + 15, 0, 100); t.conf = 100; (co.trofei = co.trofei || []).push(seasonLabel(S.season) + ' — ' + T.name + ' (' + ntName(t.c) + ', CT)'); addMsg('Federazione — ' + ntName(t.c), 'Campioni! ' + T.name, `${ntName(t.c)} vince ${T.name}. Sei nella storia del calcio di questo paese.`); }
      else { const exp = NT[t.c][2] >= 84; t.conf = clamp(t.conf + (exp ? -18 : 4), 0, 100); addMsg('Federazione — ' + ntName(t.c), T.name + ': è finita', exp ? 'Eliminati: per una nazionale come la nostra non basta. La federazione riflette.' : 'Eliminati, ma a testa alta: la federazione è soddisfatta del percorso.'); }
    });
    if (t.until && S.season > t.until && w === 46) { if (t.conf >= 55) { t.until = S.season + 2; addMsg('Federazione — ' + ntName(t.c), 'Rinnovo', 'La federazione ti rinnova il contratto per altri due anni.'); } else { ctEnd('Contratto scaduto'); addMsg('Federazione — ' + ntName(t.c), 'Fine del contratto', 'Il contratto è scaduto e la federazione non lo rinnova.'); } }
    return;
  }
  // le offerte delle federazioni (ogni tanto, soprattutto dopo l'estate dei tornei)
  if (co.rep < 45 || S.msgs.some(m => m.ev === 'ct_offer' && m.state === 'open')) return;
  const p = (w >= 44 || w <= 6) ? 0.03 : 0.008; if (R() > p * (co.job ? 0.5 : 1)) return;
  const L = Object.keys(NT).filter(c => ctPrest(c) <= co.rep + 10 && ctPrest(c) >= co.rep - 22 && (c !== 'ITA' || co.rep >= 78));
  if (!L.length) return;
  const c = pick(L), ev = EVENTS.find(e => e.k === 'ct_offer'); if (ev) spawnEvent(ev, { c, n: ntName(c), sal: ctSal(c) });
}
if (typeof EVENTS !== 'undefined') EVENTS.push({ k: 'ct_offer', once: 99, from: c => 'Federazione', when: () => false, t: (c, d) => 'Vuoi allenare ' + d.n + '?',
  b: (c, d) => `La federazione di ${d.n} (${ntRank().indexOf(d.c) + 1}° nel ranking) cerca un commissario tecnico e ha pensato a te. Contratto di due anni, ${eur(d.sal)} a stagione.${S.coach.job ? ' Dovresti lasciare la tua squadra.' : ''} Da CT niente allenamenti ogni giorno: scegli i convocati, prepari le soste e i tornei.`, def: 1,
  o: [['Accetto', (c, m) => { const co = S.coach, d = m.data; if (co.job) resignJob(); co.ct = { c: d.c, sal: d.sal, since: S.season, until: S.season + 2, conf: 60, sq: null, ss: { v: 0, n: 0, p: 0 } }; co.rep = clamp(co.rep + 3, 0, 100); return { _r: `Sei il nuovo commissario tecnico di ${d.n}. Prima conferenza stampa nella sede della federazione.` }; }],
      ['No, grazie', () => ({ _r: 'Hai ringraziato: non è il momento.' })]] });
// pagina
function ctView() {
  const t = ctOf();
  if (!t) return `<div class="card"><h3>Nazionale</h3><p class="mute">Non alleni una nazionale. Le federazioni cercano il commissario tecnico tra gli allenatori con la reputazione giusta: le offerte arrivano in Posta, soprattutto dopo l'estate dei tornei (l'Italia sceglie solo tra i più importanti).</p></div>`;
  const c = t.c, rk = ntRank().indexOf(c) + 1, sq = ntSquad(c), pool = ctPool(c), sel = new Set(t.sq || sq.map(x => x.id));
  const nextW = NT_WIN.find(w => w > S.week) || NT_WIN[0];
  return `<div class="card"><h3>Commissario tecnico · ${esc(ntName(c))}</h3><div class="kv">
    <span>Ranking</span><span>${rk}° · Elo ${S.nat.elo[c] || '—'}</span><span>Fiducia della federazione</span><span>${confBar(t.conf)}</span>
    <span>Contratto</span><span>fino al ${seasonLabel(t.until)} · ${eur(t.sal)} a stagione</span><span>Prossima sosta</span><span>settimana ${nextW}</span>
    <span>Bilancio</span><span>${(t.ss || {}).v || 0} vittorie, ${(t.ss || {}).n || 0} pareggi, ${(t.ss || {}).p || 0} sconfitte</span></div>
    <div class="row" style="margin-top:8px"><button class="no" id="bCtQuit">Dimettiti</button></div></div>
  <div class="card"><h3>I convocati (${sel.size}/23)</h3><p class="mute" style="font-size:.85rem;margin-top:0">${t.sq ? 'La tua lista.' : 'Lista proposta dallo staff: spunta i tuoi 23.'} Da 18 a 23, almeno due portieri. Chi è infortunato alla sosta resta a casa (lo sostituisce lo staff).</p>
    <div class="tw"><table><tr><th></th><th>Giocatore</th><th>Ruolo</th><th class="n">Età</th><th class="n">Livello</th><th>Club</th><th class="n">Presenze</th></tr>
    ${pool.map(x => `<tr><td><input type="checkbox" data-ctp="${x.id}" ${sel.has(x.id) ? 'checked' : ''}></td><td>${esc(x.nome + ' ' + x.cognome)}${x.inj > 0 ? ' <span class="bad-t">infortunato</span>' : ''}</td><td>${esc(x.ruolo)}</td><td class="n">${plEta(x)}</td><td class="n">${Math.round(x.ovr)}</td><td>${x.cl >= 0 && S.clubs[x.cl] ? esc(S.clubs[x.cl].name) : 'svincolato'}</td><td class="n">${x.nc ? x.nc[0] : 0}</td></tr>`).join('')}</table></div>
    <div class="row" style="margin-top:8px"><button class="pri" id="bCtSave">Salva i convocati</button><button id="bCtAuto">Lista dello staff</button></div></div>
  ${(t.log || []).length ? `<div class="card"><h3>Le partite</h3><p style="white-space:pre-line;font-size:.9rem">${esc(t.log.slice(-14).reverse().join('\n'))}</p></div>` : ''}`;
}
function ctBind() {
  const t = ctOf(); if (!t) return;
  if ($('#bCtSave')) $('#bCtSave').onclick = () => { const ids = [...document.querySelectorAll('[data-ctp]')].filter(b => b.checked).map(b => +b.dataset.ctp);
    const gk = ids.filter(id => DB.pl[id] && DB.pl[id].ruolo === 'P').length;
    if (ids.length < 18 || ids.length > 23) return toast('Servono da 18 a 23 convocati (ne hai ' + ids.length + ')'); if (gk < 2) return toast('Servono almeno due portieri');
    t.sq = ids; saveLocal(); render(); toast('Convocati salvati'); };
  if ($('#bCtAuto')) $('#bCtAuto').onclick = () => { t.sq = null; saveLocal(); render(); };
  if ($('#bCtQuit')) $('#bCtQuit').onclick = () => { ctEnd('Dimissioni'); addMsg('GPverse', 'Dimissioni', 'Hai lasciato la nazionale.'); saveLocal(); render(); };
}
