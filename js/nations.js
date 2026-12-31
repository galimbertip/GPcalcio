/* Novanta — le nazionali di tutti i paesi (V.0.23.1)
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
    if (qs.length) addMsg('Notizie', 'Nazionali: chi va al torneo', N.tour.filter(T => T.st === 'grp').map(T => `${T.name}: ${T.teams.map(ntName).join(', ')}.`).join('\n\n') + (Y % 2 ? '' : rdNaz3().filter(n => !N.tour.some(T => T.teams.includes(n)) && NT[n] && (n === 'ITA' || qs.some(c => c.groups.some(g => (g.teams || g.t || []).some(z => (z.c || z) === n))))).map(n => `\n\n${ntName(n)}: resta a casa.`).join('')));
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
  const N = rdNaz3(), user = ntUserPlays(lines), mie = l => N.includes(l[1]) || N.includes(l[2]), it = lines.filter(mie), chi = N.filter(n => it.some(l => l[1] === n || l[2] === n));   // V.0.162.0: la nazionale del paese dove giochi e quelle dei tuoi passaporti
  const fmt = l => `${ntName(l[1])} – ${ntName(l[2])} ${l[3]}-${l[4]}${l[5] ? ' (rigori: ' + ntName(l[5]) + ')' : ''}`;
  if (it.length && !user) addMsg('Notizie', chi.map(ntName).join(' e ') + ': ' + (it.length === 1 ? '1 partita' : it.length + ' partite'), it.map(l => l[0] + ': ' + fmt(l)).join('\n'));
}
// da calciatore: la Nazionale maggiore gioca le partite vere dell'Italia
function ntUserPlays(lines) {
  const p = S.player; if (!p || (S.mode && S.mode !== 'player') || p.status === 'retired' || typeof nazCatNow !== 'function' || nazCatNow() !== 'A') return false;
  const nz = typeof orNaz === 'function' ? orNaz() : 'ITA', IT = nz === 'ITA', it = lines.filter(l => l[1] === nz || l[2] === nz); if (!it.length) return false;
  const sq = ntSquad(nz), same = sq.filter(x => x.ruolo === p.ruolo), full = same.length >= { P: 3, D: 8, C: 7, A: 5 }[p.ruolo], cut = IT ? (same.length ? same[same.length - 1].ovr : 0) : Math.max(ntDbCut(nz), full ? same[same.length - 1].ovr : 0);   // V.0.142.0: vale per la Nazionale del tuo passaporto
  // V.0.44.0: il CT guarda anche il nome che ti sei fatto: premi (Pallone d'Oro e podi), reputazione, la stagione che stai facendo, i trascorsi nelle giovanili azzurre
  const po = (p.trofei || []).filter(t => /— Pallone d'Oro$/.test(t)).length, pod = p.poPod || 0, yz = p.azz && ['U21', 'U20', 'U19'].some(k => p.azz[k] && p.azz[k].pres > 0) ? 1.5 : 0;
  const o = ovr() + (perf() - 6.3) * 2.5 + Math.min(12, po * 6 + pod * 3) + clamp((p.rep - 55) * 0.12, 0, 5) + yz + (S.ss.gol >= 8 && ['A', 'C'].includes(p.ruolo) ? 1.5 : 0);
  const N = p.azz || (p.azz = {}), r = N.A || (N.A = { pres: 0, gol: 0, conv: 0 });
  if (p.injury > 1 || o < cut - 1 + (r.conv ? -1 : 0)) {
    const near = o >= cut - 5 && !r.conv;
    if (near && !(N.stage === S.season * 100 + S.week) && R() < 0.5) { N.stage = S.season * 100 + S.week; r.stage = (r.stage || 0) + 1; p.rep = clamp(p.rep + 1, 0, 100); addMsg(fedName(nz) + ' — Nazionale maggiore', IT ? 'Convocato allo stage azzurro' : 'Convocato allo stage della Nazionale', `Il commissario tecnico ti chiama ${IT ? 'a Coverciano ' : ''}per uno stage di due giorni: allenamenti con il gruppo, un colloquio a quattr'occhi. «Ti seguo da tempo. Nel tuo ruolo oggi davanti a te ci sono ${same.slice(0, 2).map(x => x.nome + ' ' + x.cognome).join(' e ') || 'altri'}, ma la porta è aperta.»`); }
    else if (r.conv && R() < 0.4) addMsg(fedName(nz) + ' — Nazionale maggiore', 'Non sei tra i convocati', `Il commissario tecnico ha fatto altre scelte${same.length ? ' (nel tuo ruolo: ' + same.slice(0, 3).map(x => x.cognome).join(', ') + ')' : ''}. Gioca con continuità e tornerà a chiamarti.`);
    return false; }
  r.conv++; const first = r.pres === 0, xiCut = (ntXI(sq).filter(x => x.ruolo === p.ruolo).sort((a, b) => a.ovr - b.ovr)[0] || {}).ovr || 0, starter = o >= (IT || full ? xiCut : cut + 3);
  const out = it.map(l => { const home = l[1] === nz, gf = home ? l[3] : l[4], plays = starter || R() < 0.45; let g = 0; if (plays) { for (let k = 0; k < gf; k++) if (R() < ROLES[p.ruolo].gShare * 0.85) g++; r.pres++; r.gol += g; }
    return `${l[0]}: ${ntName(l[1])} – ${ntName(l[2])} ${l[3]}-${l[4]}${l[5] ? ' (rigori)' : ''}${plays ? ' · hai giocato' + (g ? ', ' + g + ' gol' : '') : ' · in panchina'}`; });
  p.rep = clamp(p.rep + 3, 0, 100); p.morale = clamp(p.morale + 5, 0, 100);
  addMsg(fedName(nz) + ' — Nazionale maggiore', first ? 'Convocato in Nazionale!' : 'Convocato in Nazionale', out.join('\n') + `\n\n${IT ? 'In azzurro' : 'Con ' + orArt(nz)}: ${r.pres} presenze, ${r.gol} gol.`);
  // un torneo vinto con te in squadra
  (S.nat.tour || []).forEach(T => { if (T.winner === nz && !T.meWon && T.teams.includes(nz)) { T.meWon = 1; p.trofei.push(seasonLabel(S.season) + ' — ' + T.name + ' (' + ntName(nz) + ')'); p.rep = clamp(p.rep + 15, 0, 100); } });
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

/* ================= V.0.48.0 — la federazione e le nazionali in tutte le modalità =================
   Ogni federazione ha il suo organigramma (presidente, vice, segretario generale, CT, CT dell'Under 21, coordinatore delle giovanili,
   capo delegazione) che cambia: elezioni ogni quattro anni, CT esonerati dopo un torneo andato male o una qualificazione mancata.
   Da presidente di club voti alle elezioni federali, puoi entrare nel consiglio federale (e votare le riforme) e candidarti alla presidenza. */
const FED_ROLE = { pres: 'Presidente', vice: 'Vicepresidente vicario', seg: 'Segretario generale', ct: 'Commissario tecnico', ct21: 'CT Under 21', coord: 'Coordinatore delle nazionali giovanili', capo: 'Capo delegazione' };
const FED_FIX = { ITA: 'FIGC', ENG: 'Football Association', ESP: 'Federación Española', GER: 'Deutscher Fußball-Bund', FRA: 'Fédération Française', POR: 'Federação Portuguesa', NED: 'KNVB', BRA: 'CBF', ARG: 'AFA' };
function fedName(c) { return FED_FIX[c] || 'Federazione di ' + ntName(c); }
function fedPName(c) {
  const n = typeof FXN !== 'undefined' && FXN[c];
  if (c === 'ITA' || !n) return pick(NOMI) + ' ' + pick(COGNOMI);
  return pick(n.nomi) + ' ' + pick(n.cogn);
}
let FED_TMP = [];
function fedMkP(c, a0, a1) {
  const f = S.fed && S.fed[c], used = new Set(FED_TMP.concat(f ? Object.values(f.st).map(x => x.n).concat(f.cons.map(x => x.n)) : []));
  let n = fedPName(c); for (let i = 0; i < 8 && used.has(n); i++) n = fedPName(c); FED_TMP.push(n); if (FED_TMP.length > 30) FED_TMP.shift();
  return { n, eta: rint(a0, a1), since: S.season };
}
function FEDS() { return S.fed || (S.fed = {}); }
function fedOf(c) {
  const F = FEDS(); if (F[c]) return F[c];
  const f = { c, st: { pres: fedMkP(c, 55, 72), vice: fedMkP(c, 50, 68), seg: fedMkP(c, 45, 62), ct: fedMkP(c, 48, 66), ct21: fedMkP(c, 40, 58), coord: fedMkP(c, 45, 65), capo: fedMkP(c, 50, 70) }, hist: [], el: fedNextEl(), cons: [] };
  if (c === 'ITA') f.cons = Array.from({ length: 6 }, () => fedMkP(c, 45, 70));
  return F[c] = f;
}
function fedNextEl() { let y = S.season; while (y % 4 !== 0) y++; return y; }   // elezioni nelle stagioni 2028, 2032... (luglio)
function fedLog(f, t) { f.hist.unshift({ s: S.season, t }); if (f.hist.length > 30) f.hist.pop(); }
// il CT che vedi: se sei tu, sei tu
function fedCT(c) { const t = typeof ctOf === 'function' ? ctOf() : null; if (t && t.c === c) return (S.player.nome + ' ' + S.player.cognome) + ' (tu)'; return fedOf(c).st.ct.n; }
function fedNewCT(c, why) {
  const f = fedOf(c), old = f.st.ct.n;
  if (typeof ctOf === 'function' && ctOf() && ctOf().c === c) return;   // il CT sei tu: decide la tua carriera da allenatore
  let nn = null;
  if (c === 'ITA' && typeof freeCoaches === 'function' && typeof DB !== 'undefined' && DB) { const l = freeCoaches().map(z => [z, Object.values(z.a || {}).reduce((a, b) => a + b, 0)]).sort((a, b) => b[1] - a[1]); if (l.length && R() < 0.7) nn = { n: pick(l.slice(0, 4))[0].name, eta: rint(48, 66), since: S.season }; }
  if (!nn && R() < 0.35) { nn = { n: f.st.ct21.n, eta: f.st.ct21.eta, since: S.season }; f.st.ct21 = fedMkP(c, 40, 56); fedLog(f, `Nuovo CT dell'Under 21: ${f.st.ct21.n}.`); }
  f.st.ct = nn || fedMkP(c, 46, 64);
  fedLog(f, `${old} lascia la panchina (${why}): il nuovo commissario tecnico è ${f.st.ct.n}.`);
  if (c === 'ITA' || c === fedMine()) addMsg('Notizie', `${ntName(c)}: cambia il commissario tecnico`, `${fedName(c)}: ${old} lascia (${why}). Il nuovo CT è ${f.st.ct.n}.`);
  if (S.exec && S.exec.fedP && S.exec.fedP.c === c) return;
}
function fedMine() { const id = typeof myClubNow === 'function' ? myClubNow() : null, c = id != null && S.clubs[id]; return c && c.nat ? c.nat : 'ITA'; }
function fedSt() { return S.exec || null; }
/* ---------- la settimana della federazione ---------- */
function fedWeek() {
  if (!S.nat || !S.nat.comps) return;
  const w = S.week, Fs = Object.keys(NT).filter(c => c === 'ITA' || FEDS()[c]);
  // dopo le qualificazioni: chi resta fuori cambia spesso il CT
  if (w === 42) {
    const qs = (S.nat.comps || []).filter(c => c.slots), inT = new Set((S.nat.tour || []).filter(T => T.st === 'grp').flatMap(T => T.teams));
    Fs.forEach(c => { if (qs.some(cp => cp.groups.some(g => g.teams.includes(c))) && !inT.has(c) && R() < 0.7) fedNewCT(c, 'mancata qualificazione'); });
  }
  // i tornei finiti
  (S.nat.tour || []).filter(T => T.st === 'end').forEach(T => Fs.forEach(c => {
    const f = fedOf(c); f.td = f.td || []; if (!T.teams.includes(c) || f.td.includes(T.name)) return; f.td.push(T.name); if (f.td.length > 20) f.td.shift();
    if (T.winner === c) fedLog(f, `${T.name} vinto con ${fedCT(c)} in panchina.`);
    else if (NT[c][2] >= 82 && T.big !== 0 && R() < 0.45) fedNewCT(c, 'il torneo è andato male');
  }));
  // una volta l'anno: si invecchia, qualcuno cambia
  if (w === 2) Fs.forEach(c => { const f = fedOf(c); f.yr = f.yr || S.season; if (f.yr === S.season) return; f.yr = S.season;
    Object.entries(f.st).forEach(([r, x]) => { x.eta++; if (r !== 'pres' && r !== 'ct' && (x.eta >= 72 || R() < 0.06)) { const o = x.n; f.st[r] = fedMkP(c, 40, 62); fedLog(f, `${FED_ROLE[r]}: ${o} lascia, arriva ${f.st[r].n}.`); } });
    f.cons.forEach((x, i) => { x.eta++; if (!x.me && (x.eta >= 75 || R() < 0.05)) { f.cons[i] = fedMkP(c, 45, 68); fedLog(f, `Consiglio federale: entra ${f.cons[i].n} al posto di ${x.n}.`); } });
    if (R() < 0.05) fedNewCT(c, 'dimissioni'); });
  // le elezioni federali (Italia con te dentro; all'estero in automatico)
  Fs.forEach(c => { const f = fedOf(c); if (S.season >= f.el && w === 47) fedElect(c); });
  if (S.mode === 'exec') fedExecWeek();
}
function fedCands(c) {
  const f = fedOf(c), inc = f.st.pres, ch = fedMkP(c, 48, 66);
  const PROG = [['giovani', 'più spazio ai giovani italiani e alle seconde squadre'], ['liberta', 'meno obblighi per le società, più libertà sul mercato'], ['dilett', 'più risorse ai dilettanti e ai campi'], ['stadi', 'stadi nuovi e diritti tv divisi meglio']];
  const [p1, p2] = [pick(PROG), pick(PROG)];
  return [{ n: inc.n, inc: 1, pr: p1 }, { n: ch.n, eta: ch.eta, pr: p2[0] === p1[0] ? PROG.find(x => x[0] !== p1[0]) : p2 }];
}
function fedElect(c) {
  const f = fedOf(c), e = S.exec, me = c === 'ITA' && e && e.fedC && e.fedC.s === S.season;
  f.el = S.season + 4;
  const cand = f.cand && f.cand.s === S.season ? f.cand.l : fedCands(c);
  let pv = 0.6;   // chi c'è già parte avanti
  if (c === 'ITA' && f.myVote != null && f.myVote.s === S.season) pv += f.myVote.i === 0 ? 0.04 : -0.04;
  if (me) { // ti sei candidato: contro il presidente in carica
    const rep = e.rep || 0, cons = e.fedCons ? 8 : 0, p = clamp(0.12 + (rep + cons - 60) / 60, 0.05, 0.85);
    const win = R() < p; const old = f.st.pres.n;
    if (win) { f.st.pres = { n: S.player.nome + ' ' + S.player.cognome, eta: 0, since: S.season, me: 1 }; fedLog(f, `Elezioni: vince ${f.st.pres.n}, ${old} non è rieletto.`); fedBecomePres(c); }
    else { fedLog(f, `Elezioni: ${old} rieletto, battuto ${S.player.nome} ${S.player.cognome}.`); e.rep = clamp(e.rep - 3, 0, 100); addMsg(fedName(c), 'Elezioni federali: non ce l\'hai fatta', `L'assemblea ha rieletto ${old}. Hai preso ${Math.round(p * 100 * (0.6 + R() * 0.5))}% dei voti: un buon risultato per la prima volta, ma non basta.`); }
    e.fedC = null; return;
  }
  if (f.st.pres.me) { // eri tu il presidente federale: ti ricandidi
    const fp = e.fedP, p = clamp(0.35 + ((fp && fp.conf) || 50) / 120, 0.2, 0.9);
    if (R() < p) { fedLog(f, `Elezioni: ${f.st.pres.n} rieletto presidente.`); addMsg(fedName(c), 'Rieletto!', 'L\'assemblea ti conferma presidente federale per altri quattro anni.'); f.st.pres.since = S.season; if (fp) fp.conf = clamp(fp.conf + 10, 0, 100); return; }
    const nn = { n: cand[1].n, eta: cand[1].eta || 58, since: S.season }; fedLog(f, `Elezioni: vince ${nn.n}, ${f.st.pres.n} non è rieletto.`); f.st.pres = nn; fedEndPres('Non rieletto'); return;
  }
  const keep = R() < pv, old = f.st.pres.n;
  if (keep) { f.st.pres.since = S.season; fedLog(f, `Elezioni: ${old} rieletto presidente.`); }
  else { f.st.pres = { n: cand[1].n, eta: cand[1].eta || 58, since: S.season }; fedLog(f, `Elezioni: vince ${f.st.pres.n} (${cand[1].pr[1]}). ${old} lascia.`); if (R() < 0.5) fedNewCT(c, 'il nuovo presidente vuole un altro CT'); }
  if (c === 'ITA') {
    const won = keep ? 0 : 1, v = f.myVote && f.myVote.s === S.season ? f.myVote.i : null;
    addMsg(fedName(c), 'Elezioni federali: il risultato', `${keep ? old + ' è rieletto' : f.st.pres.n + ' è il nuovo presidente federale'}.${v != null ? (v === won ? ' La tua società lo aveva votato.' : ' La tua società aveva votato l\'altro candidato.') : ''}`);
    if (v != null && e) { e.fedRel = clamp((e.fedRel || 50) + (v === won ? 12 : -10), 0, 100); }
    // il consiglio federale: chi ha votato il vincitore e ha un nome può entrarci
    if (e && S.mode === 'exec' && !e.fedCons && e.job && e.job.role === 'pres' && v === won && (e.rep || 0) >= 45 && R() < 0.35 + (e.rep - 45) / 80) { const ev = EVENTS.find(z => z.k === 'fed_cons'); if (ev) spawnEvent(ev, { p: f.st.pres.n }); }
  }
  f.cand = null; f.myVote = null;
}
/* ---------- da dirigente/presidente ---------- */
function fedExecWeek() {
  const e = S.exec, f = fedOf('ITA'), w = S.week; if (!e) return;
  const presIT = e.job && e.job.role === 'pres' && !club(e.job.clubId).nat;
  // la campagna elettorale: i candidati a luglio, il voto delle società
  if (S.season >= f.el && w === 44) {
    f.cand = { s: S.season, l: fedCands('ITA') };
    if (e.fedCons && !e.fedP && (e.rep || 0) >= 62) { const ev = EVENTS.find(z => z.k === 'fed_cand'); if (ev) spawnEvent(ev, { p: f.st.pres.n }); }
    else if (presIT) { const ev = EVENTS.find(z => z.k === 'fed_vote'); if (ev) spawnEvent(ev, { a: f.cand.l[0], b: f.cand.l[1] }); }
  }
  // consigliere federale: si decade se lasci la presidenza del club
  if (e.fedCons && !presIT && !e.fedP) { e.fedCons = null; const i = f.cons.findIndex(x => x.me); if (i >= 0) f.cons[i] = fedMkP('ITA', 45, 68); fedLog(f, `${S.player.nome} ${S.player.cognome} lascia il consiglio federale.`); addMsg(fedName('ITA'), 'Fuori dal consiglio federale', 'Non sei più presidente di un club: decadi dal consiglio federale.'); }
  // le riforme: il consiglio vota prima della decisione (settimana END_WEEK + 2)
  if ((e.fedCons || e.fedP) && w === END_WEEK + 2) fedReformVote();
  // presidente federale: stipendio, fiducia, il CT
  const fp = e.fedP; if (fp) {
    S.player.money += 260000 / 52; e.rep = clamp(e.rep + 0.02, 0, 100);
    if (fp.ctAsk) { fp.ctAsk = 0; const ev = EVENTS.find(z => z.k === 'fed_ct'); if (ev) spawnEvent(ev, fedCTOptions()); }
  }
}
function fedReformVote() {
  const RR = RULES(), c = JSON.parse(JSON.stringify(RR.cur));
  const pool = REFORMS.filter(f => f.ok(c) && !(RR.log.length && RR.log[RR.log.length - 1].s === S.season && RR.log[RR.log.length - 1].ids.includes(f.id)));
  if (!pool.length) return; const f = pick(pool);
  RR.prop = { s: S.season, id: f.id, v: null }; const ev = EVENTS.find(z => z.k === 'fed_ref'); if (ev) spawnEvent(ev, { id: f.id, t: f.t, b: f.b });
}
// la proposta votata dal consiglio passa o no; le altre riforme restano casuali (rulesWeek)
{ const _rw = rulesWeek; rulesWeek = function () {
  const RR = RULES(), pr = RR.prop;
  if (pr && pr.s === S.season && S.week === END_WEEK + 3 && RR.dec !== S.season) {
    const e = S.exec, boss = e && e.fedP, p = pr.v == null ? 0.5 : boss ? (pr.v ? 0.9 : 0.05) : (pr.v ? 0.68 : 0.32), ok = R() < p, f = REFORMS.find(z => z.id === pr.id);
    RR.prop = null;
    if (f) addMsg(fedName('ITA'), `Consiglio federale: ${f.t}`, ok ? `La proposta passa${pr.v != null ? (pr.v ? ', anche con il tuo voto' : ', nonostante il tuo voto contrario') : ''}. Entra in vigore dalla prossima stagione.` : `La proposta è respinta${pr.v != null ? (pr.v ? ', nonostante il tuo voto favorevole' : ', anche con il tuo voto') : ''}.`);
    if (ok && f) { RR.dec = S.season; const c = JSON.parse(JSON.stringify(RR.cur)); f.fx(c); RR.next = { s: S.season + 1, ids: [f.id] }; return; }
    RR.dec = S.season; return;
  }
  return _rw.apply(this, arguments);
}; }
function fedBecomePres(c) {
  const e = S.exec, cid = typeof presCid === 'function' ? presCid() : null;
  let sold = '';
  if (cid != null) { const v = clubValue(club(cid)), n = club(cid).name; presSell(v); sold = ` Per regola hai ceduto ${n} (${eur(v)}).`; }
  e.fedCons = null; const f = fedOf(c), i = f.cons.findIndex(x => x.me); if (i >= 0) f.cons[i] = fedMkP(c, 45, 68);
  e.fedP = { c, since: S.season, conf: 60 };
  e.rep = clamp(e.rep + 8, 0, 100);
  addMsg(fedName(c), 'Sei il presidente federale!', `L'assemblea ti ha eletto presidente della ${fedName(c)}.${sold} Ora decidi tu: il commissario tecnico, il voto sulle riforme in consiglio. Il mandato dura quattro anni; la fiducia sale e scende con i risultati della Nazionale.`);
  if (R() < 0.6) e.fedP.ctAsk = 1;
}
function fedEndPres(why) {
  const e = S.exec, fp = e && e.fedP; if (!fp) return;
  (e.hist = e.hist || []); try { e.hist.push({ stagione: seasonLabel(S.season), club: fedName(fp.c), clubId: null, ruolo: 'Presidente federale', note: why }); } catch (x) { }
  e.fedP = null; addMsg(fedName(fp.c), 'Fine del mandato', `${why}: lasci la presidenza federale. Puoi tornare a fare il dirigente o comprare una società.`);
}
function fedCTOptions() {
  const L = typeof freeCoaches === 'function' && typeof DB !== 'undefined' && DB ? freeCoaches().map(z => [z, Object.values(z.a || {}).reduce((a, b) => a + b, 0) / Math.max(1, Object.keys(z.a || {}).length)]).sort((a, b) => b[1] - a[1]).slice(0, 8) : [];
  const ps = L.length >= 3 ? [L[0], L[1 + rint(0, 2)], L[4 + rint(0, Math.min(3, L.length - 5))] || L[2]].map(([z, q]) => ({ n: z.name, q, st: z.style })) : [0, 1, 2].map(i => ({ n: fedPName('ITA'), q: 13 - i * 2 }));
  ps.push({ n: fedOf('ITA').st.ct21.n, q: 9 + R() * 4, u21: 1 });
  return { l: ps };
}
// la Nazionale giudica il presidente federale
{ const _ch = ctMatchHook; ctMatchHook = function (h, a, gh, ga, o) {
  _ch.apply(this, arguments);
  const fp = S.exec && S.mode === 'exec' && S.exec.fedP; if (!fp || (h !== fp.c && a !== fp.c)) return;
  const me = h === fp.c, gf = me ? gh : ga, gs = me ? ga : gh; fp.conf = clamp(fp.conf + (gf > gs ? 2 : gf < gs ? -3 : 0) * (o && o.big ? 2 : 1), 0, 100);
  if (fp.conf < 15 && !fp.warn) { fp.warn = 1; addMsg(fedName(fp.c), 'Il consiglio è in subbuglio', 'I risultati della Nazionale sono pessimi: in consiglio si parla di sfiducia. Cambia qualcosa (il CT?) o alle elezioni non avrai scampo.'); fp.ctAsk = 1; }
}; }
if (typeof EVENTS !== 'undefined') EVENTS.push(
  { k: 'fed_vote', from: () => fedName('ITA'), when: () => false, t: 'Elezioni federali: chi voti?', def: 0,
    b: (c, d) => `A fine mese l'assemblea elegge il presidente federale. Le società votano.\n\n${d.a.n} (presidente in carica): ${d.a.pr[1]}.\n${d.b.n} (sfidante): ${d.b.pr[1]}.`,
    o: [[(c, d) => 'Voto ' + d.a.n, (c, m) => { fedOf('ITA').myVote = { s: S.season, i: 0 }; return { _r: 'Il voto della tua società va al presidente in carica.' }; }],
        [(c, d) => 'Voto ' + d.b.n, (c, m) => { fedOf('ITA').myVote = { s: S.season, i: 1 }; return { _r: 'Il voto della tua società va allo sfidante.' }; }],
        ['Scheda bianca', () => ({ _r: 'Non ti schieri: nessuno se lo ricorderà, né in bene né in male.' })]] },
  { k: 'fed_cons', from: () => fedName('ITA'), when: () => false, t: 'Ti vogliono nel consiglio federale', def: 0,
    b: (c, d) => `${d.p} ti propone un posto nel consiglio federale, in quota alle società. Voteresti le riforme (giovani, rose, stranieri, calendari) prima che vengano decise. Da qui, fra quattro anni, potresti anche candidarti alla presidenza.`,
    o: [['Accetto', () => { const e = S.exec, f = fedOf('ITA'); e.fedCons = { s: S.season }; e.rep = clamp(e.rep + 3, 0, 100); const i = rint(0, f.cons.length - 1), o = f.cons[i].n; f.cons[i] = { n: S.player.nome + ' ' + S.player.cognome, eta: 0, since: S.season, me: 1 }; fedLog(f, `Consiglio federale: entra ${f.cons[i].n} al posto di ${o}.`); return { _r: 'Sei consigliere federale.' }; }],
        ['No, ho una società da mandare avanti', () => ({ _r: 'Hai ringraziato.' })]] },
  { k: 'fed_cand', from: () => fedName('ITA'), when: () => false, t: 'Ti candidi alla presidenza federale?', def: 1,
    b: (c, d) => `Si vota a fine mese. ${d.p} si ricandida; in consiglio qualcuno ti chiede di sfidarlo. Se vinci dovrai cedere la tua società (un presidente federale non può avere un club). Se perdi, qualcuno se lo ricorderà.`,
    o: [['Mi candido', () => { S.exec.fedC = { s: S.season }; return { _r: 'La tua candidatura è ufficiale: ora contano il nome che ti sei fatto e chi ti sostiene in consiglio.' }; }],
        ['Non è il momento', () => { const ev = EVENTS.find(z => z.k === 'fed_vote'), f = fedOf('ITA'); if (ev && f.cand) spawnEvent(ev, { a: f.cand.l[0], b: f.cand.l[1] }); return { _r: 'Resti in consiglio.' }; }]] },
  { k: 'fed_ref', from: () => fedName('ITA'), when: () => false, t: (c, d) => 'Consiglio federale: ' + d.t, def: 0,
    b: (c, d) => `Proposta in consiglio:\n${d.b}\n\n${S.exec && S.exec.fedP ? 'Sei il presidente: la tua parola pesa più di tutte.' : 'Il tuo è uno dei voti del consiglio.'}`,
    o: [['Favorevole', () => { const RR = RULES(); if (RR.prop) RR.prop.v = 1; return { _r: 'Hai votato a favore.' }; }], ['Contrario', () => { const RR = RULES(); if (RR.prop) RR.prop.v = 0; return { _r: 'Hai votato contro.' }; }]] },
  { k: 'fed_ct', from: () => fedName('ITA'), when: () => false, t: 'Chi allena la Nazionale?', def: 0,
    b: (c, d) => `Il commissario tecnico è ${fedOf('ITA').st.ct.n}. Lo confermi o cambi? I nomi sul tavolo:\n${d.l.map(x => '• ' + x.n + (x.u21 ? ' (CT dell\'Under 21)' : '')).join('\n')}`,
    o: [['Confermo il CT', () => ({ _r: 'Il CT resta al suo posto: la federazione è con lui.' })],
        [(c, d) => 'Scelgo ' + d.l[0].n, (c, m) => fedPickCT(m.data.l[0])], [(c, d) => 'Scelgo ' + d.l[1].n, (c, m) => fedPickCT(m.data.l[1])], [(c, d) => 'Scelgo ' + d.l[d.l.length - 1].n, (c, m) => fedPickCT(m.data.l[m.data.l.length - 1])]] }
);
function fedPickCT(x) {
  const f = fedOf('ITA'), old = f.st.ct.n; if (x.u21) f.st.ct21 = fedMkP('ITA', 40, 56);
  f.st.ct = { n: x.n, eta: rint(46, 64), since: S.season }; fedLog(f, `Il presidente federale sceglie ${x.n} come commissario tecnico al posto di ${old}.`);
  // un CT migliore pesa un po' sulla forza della Nazionale (come il CT bonus dell'allenatore)
  f.ctQ = x.q || 10; return { _r: `${x.n} è il nuovo CT. La stampa divide l'Italia in due, come sempre.` };
}
// la scelta del CT pesa sulla forza dell'Italia
{ const _s = ntStr; ntStr = function (c) { let v = _s.apply(this, arguments); const f = S.fed && S.fed[c]; if (f && f.ctQ) v += clamp((f.ctQ - 10) / 4, -1, 1.5); return v; }; }
// la pagina: l'organigramma della federazione sotto la nazionale scelta
function fedHTML(c) {
  const f = fedOf(c), e = S.exec;
  const rows = Object.entries(f.st).map(([r, x]) => `<tr><td class="mute">${FED_ROLE[r]}</td><td><b>${esc(r === 'ct' ? fedCT(c) : x.n)}</b>${x.me ? ' (tu)' : ''}</td><td class="mute">${x.me || (r === 'ct' && /\(tu\)$/.test(fedCT(c))) ? '' : x.eta + ' anni'}</td><td class="mute">dal ${seasonLabel(x.since)}</td></tr>`).join('');
  const cons = f.cons.length ? `<h4 style="margin:10px 0 4px">Consiglio federale</h4><div style="font-size:.88rem">${f.cons.map(x => esc(x.n) + (x.me ? ' <b>(tu)</b>' : '')).join(' · ')}</div>` : '';
  const me = c === 'ITA' && e && S.mode === 'exec' ? `<p class="mute" style="font-size:.85rem">${e.fedP ? 'Sei il presidente federale: fiducia ' + Math.round(e.fedP.conf) + '/100. Prossime elezioni: estate ' + f.el + '.' : e.fedCons ? 'Sei consigliere federale: voti le riforme. Alle prossime elezioni (estate ' + f.el + ') puoi candidarti alla presidenza.' : 'Da presidente di un club voti alle elezioni federali (estate ' + f.el + '); chi ha un nome può entrare in consiglio.'}</p>` : `<p class="mute" style="font-size:.85rem">Prossime elezioni: estate ${f.el}.</p>`;
  return `<div class="card"><h3>${esc(fedName(c))} — l'organigramma</h3>${me}<table class="nosort">${rows}</table>${cons}${f.hist.length ? `<h4 style="margin:10px 0 4px">Cronologia</h4><div class="mute" style="font-size:.82rem">${f.hist.slice(0, 8).map(h => seasonLabel(h.s) + ': ' + esc(h.t)).join('<br>')}</div>` : ''}</div>`;
}
{ const _nv = natView; natView = function () { let h = _nv.apply(this, arguments); if (!S.nat || !S.nat.comps) return h; const c = NT[NTV.c] ? NTV.c : 'ITA'; try { const k = h.indexOf('<div class="card"><h3>Ranking'); const x = fedHTML(c); h = k >= 0 ? h.slice(0, k) + x + h.slice(k) : h + x; } catch (e) { } return h; }; }
{ const _nw = natWeekAll; natWeekAll = function () { _nw.apply(this, arguments); try { fedWeek(); } catch (e) { if (typeof console !== 'undefined') console.warn('fedWeek', e && e.message); } }; }

/* ================= V.0.61.1 — fare davvero il commissario tecnico =================
   - Licenza: nelle federazioni UEFA serve la UEFA PRO, nelle altre almeno la UEFA A (le offerte arrivano solo a chi ce l'ha).
   - Il bacino dei convocati: oltre ai giocatori del paese che sono nell'anagrafe, quelli che giocano in patria o in
     campionati che non simuliamo (generati con i cognomi del paese, gli stessi negli anni, che invecchiano).
   - Modulo, mentalità e undici titolari; il calendario della nazionale, i risultati con i marcatori, i convocati in Posta. */
const NT_NOMI = { BUL: ['Ivan', 'Georgi', 'Dimitar', 'Nikolay', 'Hristo', 'Stoyan', 'Todor', 'Martin', 'Kiril', 'Petar', 'Aleksandar', 'Valentin'], ROU: ['Andrei', 'Alexandru', 'Ionuț', 'Mihai', 'Florin', 'Răzvan', 'Cristian', 'Bogdan'],
  HUN: ['Dániel', 'Bence', 'Ádám', 'Péter', 'Zsolt', 'Máté', 'Dominik', 'Roland'], SVK: ['Martin', 'Peter', 'Tomáš', 'Juraj', 'Marek', 'Ondrej', 'Lukáš'], SVN: ['Jan', 'Žan', 'Luka', 'Jaka', 'Miha', 'Rok', 'Nejc'],
  BIH: ['Edin', 'Amar', 'Haris', 'Ermin', 'Sead', 'Anel', 'Miralem'], ALB: ['Ardit', 'Elseid', 'Kristjan', 'Taulant', 'Ermir', 'Armando', 'Berat'], GEO: ['Giorgi', 'Levan', 'Otar', 'Davit', 'Nika', 'Zuriko'],
  ISL: ['Gylfi', 'Jón', 'Aron', 'Hörður', 'Birkir', 'Rúnar', 'Arnór'], FIN: ['Teemu', 'Lukas', 'Joel', 'Glen', 'Robin', 'Jere'], IRL: ['Seán', 'Conor', 'Shane', 'James', 'Callum', 'Darragh'], WAL: ['Gareth', 'Aaron', 'Ben', 'Harry', 'Joe', 'Dylan'] };
function ntGenName(c, rng) { const f = typeof FXN !== 'undefined' && FXN[c]; const sur = (typeof natSurname === 'function' && natSurname(c, rng)) || (f && f.cogn ? f.cogn[Math.floor(rng() * f.cogn.length)] : COGNOMI[Math.floor(rng() * COGNOMI.length)]);
  const nm = f && f.nomi ? f.nomi[Math.floor(rng() * f.nomi.length)] : NT_NOMI[c] ? NT_NOMI[c][Math.floor(rng() * NT_NOMI[c].length)] : String.fromCharCode(65 + Math.floor(rng() * 20)) + '.'; return [nm, sur]; }
function ntGenClubs(c) { const L = (typeof FOREIGN !== 'undefined' ? FOREIGN : []).filter(f => f[1] === c).map(f => f[0]), p = NT[c] ? NT[c][0] : c; return L.concat(['prima divisione · ' + p, 'prima divisione · ' + p, 'prima divisione · ' + p, 'seconda divisione · ' + p, 'all\'estero (campionato minore)']); }
function ntGen(c) {
  S.ntGen = S.ntGen || {}; let G = S.ntGen[c];
  const it = (ntIdx().ITA || []).slice(0, 40), ref = it.length ? it.reduce((a, x) => a + x.ovr, 0) / it.length : 72, top = ref + ((NT[c] ? NT[c][2] : 60) - 80) * 0.8;
  if (!G) { let s = 0; for (const ch of c) s = s * 31 + ch.charCodeAt(0); const rng = typeof lmRng === 'function' ? lmRng(s * 7 + 11) : R, cl = ntGenClubs(c), L = [];
    const rl = ['P', 'P', 'P', 'P'].concat(Array(15).fill('D'), Array(14).fill('C'), Array(9).fill('A'));
    rl.forEach((r, i) => { const [n, s2] = ntGenName(c, rng); L.push({ id: 'g' + c + i, nome: n, cognome: s2, ruolo: r, nato: Math.round((S.season + 0.67 - (20 + rng() * 14)) * 100) / 100, ovr: Math.round((top + 1 - (i % 12) * 0.9 - rng() * 4) * 10) / 10, club: cl[Math.floor(rng() * cl.length)], inj: 0, gen: 1 }); });
    G = S.ntGen[c] = { s: S.season, l: L }; }
  if (G.s !== S.season) {   // una stagione in più: si cresce o si cala, chi è troppo vecchio smette e arriva un giovane
    const rng = R; G.l.forEach((x, i) => { const a = ageAtNato(x.nato); x.ovr = Math.round((x.ovr + (a < 24 ? 1.2 : a < 29 ? 0.3 : a < 32 ? -0.6 : -1.6) + (rng() - 0.5)) * 10) / 10;
      if (a > 35) { const [n, s2] = ntGenName(c, rng); Object.assign(x, { id: 'g' + c + i + 's' + S.season, nome: n, cognome: s2, nato: Math.round((S.season + 0.67 - 19 - rng() * 2) * 100) / 100, ovr: Math.round((top - 6 - rng() * 4) * 10) / 10, nc: null }); } });
    G.s = S.season; }
  return G.l;
}
function ntPlayer(id) { if (typeof id === 'string') { const c = id.slice(1, 4); return (ntGen(c) || []).find(x => x.id === id) || null; } return DB && DB.pl[id]; }
function ntAge(x) { return Math.floor(ageAtNato(x.nato)); }
// il bacino: anagrafe + chi gioca in patria
ctPool = function (c) { const db = (ntIdx()[c] || []).filter(x => x.cl !== -2 && x.cl !== -3).slice(0, 60); const L = c === 'ITA' ? db : db.concat(ntGen(c)); return L.sort((a, b) => b.ovr - a.ovr).slice(0, 70); };
function ctStaff(c) { const L = ctPool(c).filter(x => !(x.inj > 0)), need = { P: 3, D: 8, C: 7, A: 5 }, out = []; for (const x of L) { if (need[x.ruolo] > 0) { out.push(x); need[x.ruolo]--; } if (out.length >= 23) break; } return out; }
ctSquad = function (c) {
  const t = ctOf(); if (!t || t.c !== c) return null;
  if (!t.sq) { const l = ctStaff(c); return l.length >= 14 ? l : null; }
  const l = t.sq.map(ntPlayer).filter(x => x && !(x.inj > 0) && x.cl !== -2 && x.cl !== -3); return l.length >= 14 ? l : null;
};
const CT_MOD = ['4-4-2', '4-3-3', '4-2-3-1', '3-5-2', '3-4-3', '4-5-1', '5-3-2', '4-3-1-2'];
function ctNeed(mod) { const L = mod.split('-').map(Number); return { P: 1, D: L[0], C: L.slice(1, -1).reduce((a, b) => a + b, 0), A: L[L.length - 1] }; }
function ctXI(c) {   // l'undici: quello scelto (se i giocatori ci sono ancora) o i migliori per il modulo
  const t = ctOf(), sq = ntSquad(c), mod = (t && t.mod) || '4-4-2';
  if (t && t.xi) { const L = t.xi.map(id => sq.find(x => x.id === id)).filter(Boolean); if (L.length === 11) return L; }
  const need = ctNeed(mod), out = []; ['P', 'D', 'C', 'A'].forEach(r => out.push(...sq.filter(x => x.ruolo === r).sort((a, b) => b.ovr - a.ovr).slice(0, need[r])));
  if (out.length < 11) out.push(...sq.filter(x => !out.includes(x)).sort((a, b) => b.ovr - a.ovr).slice(0, 11 - out.length));
  return out.slice(0, 11);
}
ctBonus = function (c) {
  const t = ctOf(); if (!t || t.c !== c) return 0;
  const a = S.coach.attrs, xi = ctXI(c), best = ntXI(ctStaff(c)), av = l => l.length ? l.reduce((s, x) => s + x.ovr, 0) / l.length : 0;
  const need = ctNeed(t.mod || '4-4-2'), have = { P: 0, D: 0, C: 0, A: 0 }; xi.forEach(x => have[x.ruolo]++);
  const miss = ['P', 'D', 'C', 'A'].reduce((s, r) => s + Math.abs(have[r] - need[r]), 0) / 2;
  return clamp((av(xi) - av(best)) * 0.8, -6, 3) - miss * 0.9 - (have.P ? 0 : 6) + ((a.tat - 10) + (a.mot - 10) + (a.let - 10)) / 12 + (t.fam || 0);
};
// la mentalità cambia la partita; i marcatori finiscono nel resoconto
{ const _nm = ntMatch; ntMatch = function (h, a, o) {
  const t = ctOf(), me = t && (h === t.c || a === t.c);
  const sq = me ? ntSquad(t.c) : null, before = sq ? sq.map(x => (x.nc || [0, 0])[1]) : null;
  const r = _nm.apply(this, arguments);
  if (me) {
    if (sq) { const sc = []; sq.forEach((x, i) => { const d = (x.nc || [0, 0])[1] - before[i]; for (let k = 0; k < d; k++) sc.push(x.cognome); }); if (sc.length && t.pend && t.pend.length) t.pend[t.pend.length - 1] += ' (' + sc.join(', ') + ')'; }
    t.fam = clamp((t.fam || 0) + 0.05, 0, 0.8);   // il gruppo si conosce sempre meglio
  }
  return r; }; }
{ const _ns = ntStr; ntStr = function (c) { const v = _ns.apply(this, arguments), t = ctOf(); if (!t || (t.ment || 'equ') === 'equ') return v;
  // offensiva: più forte contro chi è più debole, più esposta contro i forti; difensiva il contrario (stima con il ranking)
  if (c === t.c) return v + (t.ment === 'off' ? 0.8 : -0.4); if (ntStr.opp === c) return v + (t.ment === 'dif' ? -0.9 : 0.6); return v; }; }
{ const _nm2 = ntMatch; ntMatch = function (h, a, o) { const t = ctOf(); ntStr.opp = t && h === t.c ? a : t && a === t.c ? h : null; try { return _nm2.apply(this, arguments); } finally { ntStr.opp = null; } }; }
// licenza: offerte solo a chi può
function ctLicOk(c) { return NT[c] && NT[c][1] === 'UEFA' ? hasLic('PRO') : hasLic('A'); }
{ const _cw = ctWeek; ctWeek = function () {
  const co = S.coach; if (!co || S.mode !== 'coach') return _cw.apply(this, arguments);
  if (co.ct && !co.ct.lic && !ctLicOk(co.ct.c)) { co.ct.lic = 1; addMsg(fedName(co.ct.c), 'La licenza', `${NT[co.ct.c][1] === 'UEFA' ? 'La UEFA chiede la licenza PRO' : 'Il regolamento chiede almeno la UEFA A'} per il commissario tecnico: la federazione ha ottenuto una deroga. In distinta va il tuo vice con la licenza, ma le scelte restano tue. Conviene metterti in regola con i corsi.`); }
  if (co.ct) co.ct.lic = co.ct.lic || 1;
  const n0 = S.msgs.length; const r = _cw.apply(this, arguments);
  // un'offerta appena arrivata a chi non ha la licenza giusta non vale
  S.msgs.slice(0, Math.max(0, S.msgs.length - n0)).forEach(m => { if (m.ev === 'ct_offer' && m.state === 'open' && !ctLicOk(m.data.c)) { S.msgs = S.msgs.filter(z => z !== m); } });
  // le convocazioni: all'inizio della sosta la lista in Posta
  const t = co.ct; if (t && NT_WIN.includes(S.week) && t.cw !== S.season * 100 + S.week) { t.cw = S.season * 100 + S.week; const sq = ntSquad(t.c), xi = ctXI(t.c);
    addMsg(fedName(t.c), 'I convocati per la sosta', `${t.sq ? 'La tua lista' : 'La lista dello staff'} (${sq.length}):\n` + ['P', 'D', 'C', 'A'].map(r => ({ P: 'Portieri', D: 'Difensori', C: 'Centrocampisti', A: 'Attaccanti' })[r] + ': ' + sq.filter(x => x.ruolo === r).map(x => x.nome + ' ' + x.cognome + (xi.includes(x) ? '*' : '')).join(', ')).join('\n') + `\n\nModulo ${t.mod || '4-4-2'}, mentalità ${({ dif: 'difensiva', equ: 'equilibrata', off: 'offensiva' })[t.ment || 'equ']}. * = titolare.\nLe partite: ${ctFix(t.c).filter(f => Math.floor(f.w) === S.week).map(f => f.txt).join(' · ') || 'amichevoli'}.`); }
  return r; }; }
// il calendario della nazionale (gironi di qualificazione e Nations League)
function ctFix(c) { const out = []; (S.nat && S.nat.comps || []).forEach(cp => cp.groups.forEach(g => { if (!g.teams.includes(c)) return; g.fx.forEach(f => { if (f.h !== c && f.a !== c) return; out.push({ w: f.slot, cp: cp.name || 'Qualificazioni', txt: `${ntName(f.h)} – ${ntName(f.a)}${f.gh != null ? ' ' + f.gh + '-' + f.ga : ''}`, done: f.gh != null }); }); }));
  (S.nat && S.nat.tour || []).forEach(T => { if (T.teams && T.teams.includes(c)) out.push({ w: 47, cp: T.name, txt: T.name + (T.st === 'end' ? (T.winner === c ? ' · campioni!' : ' · concluso') : ' · in estate'), done: T.st === 'end' }); });
  return out.sort((a, b) => a.w - b.w); }
ctView = function () {
  const t = ctOf();
  if (!t) return `<div class="card"><h3>Nazionale</h3><p class="mute">Non alleni una nazionale. Le federazioni cercano il commissario tecnico tra gli allenatori con la reputazione giusta e la licenza (UEFA PRO in Europa, almeno UEFA A altrove): le offerte arrivano in Posta, soprattutto dopo l'estate dei tornei.</p></div>`;
  const c = t.c, rk = ntRank().indexOf(c) + 1, sq = ntSquad(c), pool = ctPool(c), sel = new Set(t.sq || sq.map(x => x.id)), xi = ctXI(c), xs = new Set(xi.map(x => x.id));
  const nextW = NT_WIN.find(w => w > S.week) || NT_WIN[0], fx = ctFix(c), need = ctNeed(t.mod || '4-4-2');
  const clubOf = x => x.gen ? x.club : x.cl >= 0 && S.clubs[x.cl] ? S.clubs[x.cl].name : 'svincolato';
  return `<div class="card"><h3>Commissario tecnico · ${esc(ntName(c))}</h3><div class="kv">
    <span>Ranking</span><span>${rk}° · Elo ${(S.nat && S.nat.elo[c]) || '—'}</span><span>Fiducia della federazione</span><span>${confBar(t.conf)}</span>
    <span>Contratto</span><span>fino al ${seasonLabel(t.until)} · ${eur(t.sal)} a stagione</span><span>Prossima sosta</span><span>settimana ${nextW} (${fmtDate(weekDate(S.season, nextW))})</span>
    <span>Bilancio</span><span>${(t.ss || {}).v || 0} vittorie, ${(t.ss || {}).n || 0} pareggi, ${(t.ss || {}).p || 0} sconfitte</span>
    <span>Forza della squadra</span><span>${Math.round(ntStr(c))} (le tue scelte: ${(b => (b >= 0 ? '+' : '') + b.toFixed(1))(ctBonus(c))})</span></div>
    <div class="row" style="margin-top:8px"><button class="no" id="bCtQuit">Dimettiti</button></div></div>
  <div class="card"><h3>Calendario e risultati</h3>${fx.length ? `<table><tr><th>Sett.</th><th>Competizione</th><th>Partita</th></tr>${fx.map(f => `<tr class="${f.done ? 'mute' : ''}"><td>${Math.floor(f.w)}</td><td>${esc(f.cp)}</td><td>${esc(f.txt)}</td></tr>`).join('')}</table>` : '<p class="mute">Il calendario si compone a inizio stagione.</p>'}
    ${(t.log || []).length ? `<p style="white-space:pre-line;font-size:.88rem;margin-top:8px">${esc(t.log.slice(-10).reverse().join('\n'))}</p>` : ''}</div>
  <div class="card"><h3>Modulo, mentalità e titolari</h3>
    <div class="row" style="gap:8px;flex-wrap:wrap"><label>Modulo <select id="ctMod" style="width:auto">${CT_MOD.map(m => `<option ${m === (t.mod || '4-4-2') ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
    <label>Mentalità <select id="ctMent" style="width:auto">${[['dif', 'Difensiva'], ['equ', 'Equilibrata'], ['off', 'Offensiva']].map(([k, n]) => `<option value="${k}" ${k === (t.ment || 'equ') ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <button id="bCtXiAuto">Titolari migliori per il modulo</button></div>
    <p class="mute" style="font-size:.85rem">Il modulo chiede ${need.D} difensori, ${need.C} centrocampisti e ${need.A} attaccanti. Spunta i titolari tra i convocati (11, con il portiere); chi gioca fuori ruolo o un undici più debole del possibile costa forza.</p>
    <div class="tw"><table><tr><th>Tit.</th><th>Giocatore</th><th>Ruolo</th><th class="n">Età</th><th class="n">Livello</th><th>Club</th><th class="n">Pres./gol</th></tr>
    ${sq.slice().sort((a, b) => 'PDCA'.indexOf(a.ruolo) - 'PDCA'.indexOf(b.ruolo) || b.ovr - a.ovr).map(x => `<tr><td><input type="checkbox" data-ctx="${x.id}" ${xs.has(x.id) ? 'checked' : ''}></td><td>${esc(x.nome + ' ' + x.cognome)}</td><td>${esc(x.ruolo)}</td><td class="n">${ntAge(x)}</td><td class="n">${Math.round(x.ovr)}</td><td>${esc(clubOf(x))}</td><td class="n">${x.nc ? x.nc[0] + '/' + x.nc[1] : '0/0'}</td></tr>`).join('')}</table></div>
    <div class="row" style="margin-top:8px"><button class="pri" id="bCtXi">Salva i titolari</button></div></div>
  <div class="card"><h3>I convocati (${sel.size}/23)</h3><p class="mute" style="font-size:.85rem;margin-top:0">${t.sq ? 'La tua lista.' : 'Lista proposta dallo staff: spunta i tuoi.'} Da 18 a 23, almeno due portieri. Chi è infortunato alla sosta resta a casa. Ci sono anche i giocatori che giocano in patria.</p>
    <div class="tw"><table><tr><th></th><th>Giocatore</th><th>Ruolo</th><th class="n">Età</th><th class="n">Livello</th><th>Club</th><th class="n">Pres./gol</th></tr>
    ${pool.map(x => `<tr><td><input type="checkbox" data-ctp="${x.id}" ${sel.has(x.id) ? 'checked' : ''}></td><td>${esc(x.nome + ' ' + x.cognome)}${x.inj > 0 ? ' <span class="bad-t">infortunato</span>' : ''}</td><td>${esc(x.ruolo)}</td><td class="n">${ntAge(x)}</td><td class="n">${Math.round(x.ovr)}</td><td>${esc(clubOf(x))}</td><td class="n">${x.nc ? x.nc[0] + '/' + x.nc[1] : '0/0'}</td></tr>`).join('')}</table></div>
    <div class="row" style="margin-top:8px"><button class="pri" id="bCtSave">Salva i convocati</button><button id="bCtAuto">Lista dello staff</button></div></div>`;
};
ctBind = function () {
  const t = ctOf(); if (!t) return;
  const idv = v => /^g/.test(v) ? v : +v;
  if ($('#bCtSave')) $('#bCtSave').onclick = () => { const ids = [...document.querySelectorAll('[data-ctp]')].filter(b => b.checked).map(b => idv(b.dataset.ctp));
    const gk = ids.filter(id => (ntPlayer(id) || {}).ruolo === 'P').length;
    if (ids.length < 18 || ids.length > 23) return toast('Servono da 18 a 23 convocati (ne hai ' + ids.length + ')'); if (gk < 2) return toast('Servono almeno due portieri');
    t.sq = ids; if (t.xi && !t.xi.every(id => ids.includes(id))) t.xi = null; saveLocal(); render(); toast('Convocati salvati'); };
  if ($('#bCtAuto')) $('#bCtAuto').onclick = () => { t.sq = null; t.xi = null; saveLocal(); render(); };
  if ($('#ctMod')) $('#ctMod').onchange = e => { t.mod = e.target.value; t.xi = null; saveLocal(); render(); toast('Modulo ' + t.mod + ': titolari rifatti per il modulo'); };
  if ($('#ctMent')) $('#ctMent').onchange = e => { t.ment = e.target.value; saveLocal(); render(); };
  if ($('#bCtXiAuto')) $('#bCtXiAuto').onclick = () => { t.xi = null; saveLocal(); render(); };
  if ($('#bCtXi')) $('#bCtXi').onclick = () => { const ids = [...document.querySelectorAll('[data-ctx]')].filter(b => b.checked).map(b => idv(b.dataset.ctx));
    if (ids.length !== 11) return toast('I titolari sono 11 (ne hai ' + ids.length + ')'); if (!ids.some(id => (ntPlayer(id) || {}).ruolo === 'P')) return toast('Serve un portiere');
    t.xi = ids; saveLocal(); render(); toast('Titolari salvati'); };
  if ($('#bCtQuit')) $('#bCtQuit').onclick = () => { ctEnd('Dimissioni'); addMsg('GPverse', 'Dimissioni', 'Hai lasciato la nazionale.'); saveLocal(); render(); };
};

/* ================= V.0.65.0 — La nazionale come un club =================
   Tabellino di ogni partita (titolari, cambi, marcatori, pagelle, migliore in campo), umore dei giocatori e colloqui,
   conferenze stampa del CT, staff della nazionale, osservatori in missione per gli oriundi, le soste nell'agenda. */
function ctMood(id) { const t = ctOf(); t.mood = t.mood || {}; return t.mood[id] == null ? 55 : t.mood[id]; }
function ctMoodAdd(id, d) { const t = ctOf(); t.mood = t.mood || {}; t.mood[id] = clamp(ctMood(id) + d, 0, 100); }
function ctGroupMood(c) { const sq = ntSquad(c); return sq.length ? sq.reduce((a, x) => a + ctMood(x.id), 0) / sq.length : 55; }
// lo staff della nazionale
const CT_ST = { vice: ['Vice commissario tecnico', 0.25], prep: ['Preparatore atletico', 0.15], gk: ['Preparatore dei portieri', 0.1], ma: ['Match analyst', 0.2] };
function ctStaffCands(k) { const t = ctOf(); t.stc = t.stc || {}; if (t.stc[k] && t.stc[k].s === S.season && t.stc[k].w > S.week - 8) return t.stc[k].l;
  const l = []; for (let i = 0; i < 3; i++) { const it = R() < 0.35, nm = it ? [pick(NOMI), pick(COGNOMI)] : (typeof dsExtName === 'function' ? dsExtName(t.c) : ['—', pick(COGNOMI)]); const rk = ntRank().indexOf(t.c), mx = rk >= 0 && rk < 20 ? 5 : rk < 50 ? 4 : 3; l.push({ n: nm[0] + ' ' + nm[1], q: Math.min(5, rint(1, mx) + (R() < 0.1 ? 1 : 0)), it }); }
  t.stc[k] = { s: S.season, w: S.week, l }; return l; }
function ctStaffBonus() { const t = ctOf(); if (!t || !t.staff) return 0; let b = 0; for (const k in t.staff) b += (t.staff[k].q - 2.5) * CT_ST[k][1]; return b; }
{ const _cb = ctBonus; ctBonus = function (c) { const t = ctOf(); if (!t || t.c !== c) return _cb.apply(this, arguments); return _cb.apply(this, arguments) + ctStaffBonus() + (ctGroupMood(c) - 55) / 30 + (t.press || 0); }; }
// il tabellino
{ const _mh = ctMatchHook; ctMatchHook = function (h, a, gh, ga, o) { const t = ctOf(); if (t && (h === t.c || a === t.c)) t.cur = { h, a, gh, ga, comp: o && o.big ? 'torneo' : '' }; return _mh.apply(this, arguments); }; }
{ const _nc = ntCaps; ntCaps = function (c, gf, ga) {
  const t = ctOf(); if (!t || t.c !== c || !t.cur) return _nc.apply(this, arguments);
  const sq = ntSquad(c); if (!sq.length) return; const xi = ctXI(c), bench = sq.filter(x => !xi.includes(x)), subs = bench.filter(x => x.ruolo !== 'P').sort((a, b) => b.ovr - a.ovr).slice(0, 3), on = xi.concat(subs);
  const out = subs.map(() => pick(xi.filter(x => x.ruolo !== 'P'))), mins = subs.map(() => rint(55, 85));
  on.forEach(x => { x.nc = x.nc || [0, 0]; x.nc[0]++; });
  const sc = [], av = xi.reduce((s, x) => s + x.ovr, 0) / xi.length;
  for (let i = 0; i < gf; i++) { const w = on.map(x => ({ A: 5, C: 2.2, D: 0.7, P: 0.02 }[x.ruolo] || 0.5) * (subs.includes(x) ? 0.4 : 1)), tot = w.reduce((p, q) => p + q, 0); let q = R() * tot, k = 0; for (; k < on.length - 1; k++) { q -= w[k]; if (q <= 0) break; } on[k].nc[1]++; sc.push([rint(3, 90), on[k]]); }
  sc.sort((a, b) => a[0] - b[0]);
  const res = gf > ga ? 0.4 : gf < ga ? -0.4 : 0, vt = new Map();
  on.forEach(x => { let v = 6 + (x.ovr - av) / 14 + res + (R() - 0.5) * 0.9 + sc.filter(s => s[1] === x).length * 0.8 - (x.ruolo === 'P' || x.ruolo === 'D' ? ga * 0.25 : 0); if (subs.includes(x)) v = 6 + (v - 6) * 0.5; v = Math.round(clamp(v, 4, 9.5) * 2) / 2; vt.set(x, v); x.nv = (x.nv || []).concat(v).slice(-5); });
  const best = [...vt.entries()].sort((a, b) => b[1] - a[1])[0];
  xi.forEach(x => ctMoodAdd(x.id, 2 + (vt.get(x) - 6) * 2)); subs.forEach(x => ctMoodAdd(x.id, 1)); bench.filter(x => !subs.includes(x)).forEach(x => ctMoodAdd(x.id, -2));
  const C = t.cur, nm = x => (x.nome ? x.nome[0] + '. ' : '') + x.cognome;
  addMsg('Federazione — ' + ntName(c), `Tabellino: ${ntName(C.h)} – ${ntName(C.a)} ${C.gh}-${C.ga}`, `${ntName(C.h)} – ${ntName(C.a)} ${C.gh}-${C.ga}\n\n${ntName(c)} (${t.mod || '4-4-2'}, ${({ dif: 'difensiva', equ: 'equilibrata', off: 'offensiva' })[t.ment || 'equ']}):\n` +
    xi.map(x => `${x.ruolo} ${nm(x)} ${vt.get(x)}`).join(' · ') + `\nCambi: ${subs.map((x, i) => `${mins[i]}' ${nm(x)} per ${nm(out[i])} (${vt.get(x)})`).join(' · ') || '—'}` +
    `\nMarcatori: ${sc.length ? sc.map(s => `${s[0]}' ${nm(s[1])}`).join(', ') : 'nessuno'}\nMigliore in campo: ${best ? nm(best[0]) + ' (' + best[1] + ')' : '—'}` + (t.staff && t.staff.ma ? `\n\nIl match analyst ${t.staff.ma.n}: «${gf >= ga ? 'Il piano gara ha funzionato.' : 'Ci hanno preso in mezzo al campo: rivediamo le distanze.'}»` : ''));
  t.cur = null;
}; }
// conferenze stampa del CT
EVENTS.push(
  { k: 'ct_press_pre', from: () => 'Sala stampa — ' + ntName(ctOf().c), when: () => false, t: 'Conferenza stampa: le convocazioni', def: 1,
    b: () => { const t = ctOf(), ex = (t.exHot || []).slice(0, 2); return `I giornalisti vogliono sapere degli obiettivi${ex.length ? ' e soprattutto delle esclusioni di ' + ex.join(' e ') : ''}. Il clima è ${t.conf >= 60 ? 'disteso' : 'teso'}.`; },
    o: [['«Siamo qui per vincere, senza scuse»', () => { const t = ctOf(); t.press = 0.4; t.conf = clamp(t.conf + 2, 0, 100); t.prom = 'vincere'; return { _r: 'Titoloni sui giornali. Ora servono i risultati.' }; }],
        ['«È un gruppo che cresce: serve pazienza»', () => { const t = ctOf(); t.press = 0.1; t.prom = 'pazienza'; return { _r: 'Toni bassi: la federazione apprezza la prudenza.' }; }],
        ['«Gli esclusi? La porta è aperta, devono lavorare»', () => { const t = ctOf(); (t.exId || []).forEach(id => ctMoodAdd(id, 6)); t.press = 0.2; return { _r: 'Gli esclusi apprezzano: c\'è ancora spazio per loro.' }; }],
        ['«Le scelte le faccio io, non i giornali»', () => { const t = ctOf(); (t.exId || []).forEach(id => ctMoodAdd(id, -6)); t.press = 0.3; t.conf = clamp(t.conf - 2, 0, 100); return { _r: 'Polemica aperta con la stampa. Il gruppo però si stringe intorno a te.' }; }]] },
  { k: 'ct_press_post', from: () => 'Sala stampa — ' + ntName(ctOf().c), when: () => false, t: 'Conferenza dopo la sconfitta', def: 0,
    b: () => `Sconfitta pesante. «Mister, è colpa del modulo o dei giocatori?»`,
    o: [['«La responsabilità è mia»', () => { const t = ctOf(); t.conf = clamp(t.conf + 2, 0, 100); ntSquad(t.c).forEach(x => ctMoodAdd(x.id, 3)); return { _r: 'I giocatori apprezzano. La federazione pure.' }; }],
        ['«Qualcuno non ha dato tutto»', () => { const t = ctOf(); ntSquad(t.c).forEach(x => ctMoodAdd(x.id, -5)); return { _r: 'Lo spogliatoio non la prende bene.' }; }],
        ['«Analizzeremo con calma»', () => ({ _r: 'Niente titoli. Si va avanti.' })]] },
  { k: 'ct_ori', from: () => 'Osservatori — ' + ntName(ctOf().c), when: () => false, t: 'Un oriundo da convincere', def: 1,
    b: (c, d) => `${d.n} (${d.age} anni, ${d.club}) ha anche la cittadinanza ${ntName(ctOf().c).toLowerCase() === 'italia' ? 'italiana' : 'del nostro paese'} e non ha mai giocato con un'altra nazionale. Proviamo a convincerlo?`,
    o: [['Lo chiamo di persona', (c, m) => { const x = DB && DB.pl[m.data.id], t = ctOf(); if (!x) return { _r: 'Non è più disponibile.' }; const ok = R() < 0.45 + (S.coach.rep - 40) / 150 + (ntRank().indexOf(t.c) < 30 ? 0.15 : 0); if (ok) { x.ntSw = t.c; t.ori = (t.ori || []).concat(x.id); return { _r: `${x.nome} ${x.cognome} ha detto sì: da ora è convocabile.` }; } return { _r: `${x.nome} ${x.cognome} ci pensa e poi dice di no: aspetta la chiamata dell'altra nazionale.` }; }],
        ['Lascio perdere', () => ({ _r: 'Nessuna chiamata.' })]] }
);
// convocazioni: chi resta fuori, gli umori, la conferenza stampa; una telefonata a chi vuoi
{ const _cw2 = ctWeek; ctWeek = function () {
  const t = S.coach && S.coach.ct, was = t ? t.cw : null; const r = _cw2.apply(this, arguments);
  if (t && t.cw !== was && t.cw === S.season * 100 + S.week) {
    const sq = ntSquad(t.c), ids = new Set(sq.map(x => x.id)), top = ctPool(t.c).filter(x => !(x.inj > 0)).slice(0, 26), ex = top.filter(x => !ids.has(x.id));
    sq.forEach(x => ctMoodAdd(x.id, 4)); ex.forEach(x => ctMoodAdd(x.id, -8)); t.exHot = ex.slice(0, 3).map(x => x.nome + ' ' + x.cognome); t.exId = ex.slice(0, 3).map(x => x.id); t.press = 0; t.tel = {};
    // chi è molto scontento rinuncia
    const no = sq.filter(x => ctMood(x.id) < 22 && R() < 0.5).slice(0, 1); no.forEach(x => { addMsg('Federazione — ' + ntName(t.c), 'Una rinuncia', `${x.nome} ${x.cognome} ha comunicato di non rispondere alla convocazione («motivi personali»). In ritiro si parla d'altro, ma il segnale è chiaro.`); if (t.sq) t.sq = t.sq.filter(id => id !== x.id); });
    if (EVENTS.find(e => e.k === 'ct_press_pre')) spawnEvent(EVENTS.find(e => e.k === 'ct_press_pre'), {});
  }
  // osservatori in missione
  if (t && t.om && S.week >= t.om.w) { const om = t.om; t.om = null; const L = [];
    if (DB) for (const id in DB.pl) { const x = DB.pl[id]; if (x.cl === -2 || x.cl === -3 || x.ntSw) continue; const [n1, n2] = plNat(x); if (n2 !== t.c || (x.nc && x.nc[0] > 0) || ageAtNato(x.nato) > 31) continue; L.push(x); }
    L.sort((a, b) => b.ovr - a.ovr); const pk = L.slice(0, 3);
    if (!pk.length) addMsg('Osservatori — ' + ntName(t.c), 'Missione finita', 'Nessun oriundo convocabile all\'altezza, per ora. Riproveremo tra qualche mese.');
    else pk.forEach(x => spawnEvent(EVENTS.find(e => e.k === 'ct_ori'), { id: x.id, n: x.nome + ' ' + x.cognome, age: Math.floor(ageAtNato(x.nato)), club: x.cl >= 0 && S.clubs[x.cl] ? S.clubs[x.cl].name : 'svincolato' })); }
  return r; }; }
// sconfitta pesante → conferenza
{ const _mh2 = ctMatchHook; ctMatchHook = function (h, a, gh, ga, o) { const t = ctOf(), r = _mh2.apply(this, arguments); if (t && (h === t.c || a === t.c)) { const gf = h === t.c ? gh : ga, gs = h === t.c ? ga : gh; if (gs - gf >= 2 && R() < 0.7) spawnEvent(EVENTS.find(e => e.k === 'ct_press_post'), {}); } return r; }; }
// gli oriundi convinti entrano nel bacino
{ const _cp = ctPool; ctPool = function (c) { const L = _cp.apply(this, arguments), t = ctOf(); if (!t || t.c !== c || !t.ori || !DB) return L; const add = t.ori.map(id => DB.pl[id]).filter(x => x && x.ntSw === c && !L.includes(x)); return L.concat(add).sort((a, b) => b.ovr - a.ovr); }; }
// la pagina: staff, umori e telefonate, osservatori
function ctMoreHTML() {
  const t = ctOf(); if (!t) return ''; t.staff = t.staff || {}; const sq = ntSquad(t.c), pool = ctPool(t.c).slice(0, 30);
  const mt = v => v >= 70 ? '<span class="ok-t">felice</span>' : v >= 45 ? 'sereno' : v >= 25 ? '<span class="bad-t">scontento</span>' : '<span class="bad-t">deluso</span>';
  return `<div class="card"><h3>Staff della nazionale</h3><table><tr><th>Ruolo</th><th>Chi</th><th></th></tr>${Object.entries(CT_ST).map(([k, [n]]) => { const s = t.staff[k];
    return `<tr><td>${esc(n)}</td><td>${s ? esc(s.n) + ' ' + '★'.repeat(s.q) : '<span class="mute">—</span>'}</td><td>${ctStaffCands(k).map((c, i) => `<button data-ctst="${k}:${i}" style="margin:2px">${esc(c.n)} ${'★'.repeat(c.q)}</button>`).join('')}</td></tr>`; }).join('')}</table>
   <p class="mute" style="font-size:.82rem">Lo staff lo paga la federazione. I candidati cambiano ogni due mesi. Bonus dello staff sulla forza: ${(b => (b >= 0 ? '+' : '') + b.toFixed(2))(ctStaffBonus())}.</p></div>
  <div class="card"><h3>Il gruppo: umori e telefonate</h3><p class="mute" style="font-size:.85rem;margin-top:0">Chi gioca è contento, chi resta fuori un po' meno; un escluso eccellente si fa sentire, e chi è molto scontento può rinunciare alla chiamata. Una telefonata a giocatore per sosta. Umore medio del gruppo: ${Math.round(ctGroupMood(t.c))}.</p>
   <div class="tw"><table><tr><th>Giocatore</th><th>Ruolo</th><th class="n">Livello</th><th>Umore</th><th>Ultimi voti</th><th></th></tr>${pool.map(x => `<tr><td>${esc(x.nome + ' ' + x.cognome)}${sq.includes(x) ? ' <span class="pill">convocato</span>' : ''}${x.ntSw ? ' <span class="pill gold">oriundo</span>' : ''}</td><td>${x.ruolo}</td><td class="n">${Math.round(x.ovr)}</td><td>${mt(ctMood(x.id))}</td><td>${(x.nv || []).join(' ') || '—'}</td><td><button data-cttel="${x.id}" ${t.tel && t.tel[x.id] ? 'disabled' : ''}>Telefona</button></td></tr>`).join('')}</table></div></div>
  <div class="card"><h3>Osservatori</h3><p class="mute" style="font-size:.85rem;margin-top:0">Missione «oriundi»: gli osservatori cercano nei campionati del mondo chi ha anche la nostra cittadinanza e non ha mai giocato con un'altra nazionale. Tornano in tre settimane; poi tocca a te convincerli.</p>
   ${t.om ? `<p>In missione: tornano la settimana ${t.om.w}.</p>` : `<button id="bCtOm">Manda gli osservatori</button>`}${(t.ori || []).length ? `<p class="mute" style="font-size:.82rem">Convinti: ${t.ori.map(id => DB && DB.pl[id] ? esc(DB.pl[id].nome + ' ' + DB.pl[id].cognome) : '').filter(Boolean).join(', ')}</p>` : ''}</div>`;
}
{ const _cv = ctView; ctView = function () { return _cv.apply(this, arguments) + (ctOf() ? ctMoreHTML() : ''); }; }
if (typeof document !== 'undefined') document.addEventListener('click', e => {
  const b = e.target && e.target.closest ? e.target.closest('[data-ctst],[data-cttel],#bCtOm') : null; if (!b) return; const t = ctOf(); if (!t) return;
  if (b.dataset.ctst) { const [k, i] = b.dataset.ctst.split(':'); const c = ctStaffCands(k)[+i]; t.staff = t.staff || {}; t.staff[k] = { n: c.n, q: c.q }; toast(CT_ST[k][0] + ': ' + c.n); }
  else if (b.dataset.cttel) { const id = /^g/.test(b.dataset.cttel) ? b.dataset.cttel : +b.dataset.cttel, x = ntPlayer(id); t.tel = t.tel || {}; t.tel[id] = 1; const sq = ntSquad(t.c), inn = sq.some(y => y.id === id);
    const d = inn ? 6 : (ctMood(id) < 45 ? 10 : 5) * (0.6 + S.coach.attrs.mot / 25); ctMoodAdd(id, d); toast(x ? `${x.cognome}: ${inn ? '«Grazie mister, ci sono.»' : ctMood(id) >= 45 ? '«Ho capito. Lavorerò per tornare.»' : '«Mi aspettavo di più, ma apprezzo la chiamata.»'}` : 'Chiamata fatta'); }
  else { t.om = { w: S.week + 3 }; toast('Osservatori in missione: tornano tra tre settimane'); }
  saveLocal(); render();
});

/* ================= V.0.66.0 — Le nazionali, seconda parte: Under 21 allenabile, statistiche e premi dei tornei =================
   - Under 21: CT di una nazionale Under 21 (offerte a chi ha almeno la UEFA A, reputazione più bassa della maggiore).
     Bacino: giocatori del paese nati dal 1° gennaio dell'anno dell'Europeo U21 meno 23 (come la regola vera), anagrafe più
     ragazzi che giocano in patria. Qualificazioni a girone (6 squadre, andata e ritorno nelle soste), poi l'Europeo U21
     d'estate negli anni dispari (quarti, semifinali, finale). Convocati, modulo, titolari, tabellino, fiducia, rinnovi.
   - Statistiche e premi dei tornei: capocannoniere e miglior giocatore di Mondiale, Europeo, Coppa America, Coppa d'Africa,
     finali di Nations League; i migliori marcatori e i più presenti di ogni nazionale nella pagina Nazionali. */
function u21Of() { return S.mode === 'coach' && S.coach && S.coach.u21 ? S.coach.u21 : null; }
function u21Year() { const s = S.season; return s % 2 ? s + 1 : s + 2; }                      // l'Europeo U21 si gioca d'estate negli anni dispari (stagione → anno solare)
function u21Born(x) { const by = Math.floor(x.nato); return by >= u21Year() - 22 - 1 + 0; }   // nati dal 1° gennaio (anno torneo − 23)
function u21Gen(c) { S.ntGenU = S.ntGenU || {}; let G = S.ntGenU[c];
  if (!G || G.s !== S.season) { const base = ntGen(c); const top = base.length ? base.reduce((a, x) => Math.max(a, x.ovr), 0) - 9 : 55;
    let s = 0; for (const ch of c) s = s * 31 + ch.charCodeAt(0); const rng = typeof lmRng === 'function' ? lmRng(s * 13 + S.season) : R, cl = ntGenClubs(c), L = [];
    ['P', 'P', 'P'].concat(Array(10).fill('D'), Array(10).fill('C'), Array(7).fill('A')).forEach((r, i) => { const [n, s2] = ntGenName(c, rng); L.push({ id: 'g' + c + 'u' + i + 's' + S.season, nome: n, cognome: s2, ruolo: r, nato: Math.round((S.season + 0.67 - (17.5 + rng() * 4)) * 100) / 100, ovr: Math.round((top - (i % 10) * 0.8 - rng() * 4) * 10) / 10, club: cl[Math.floor(rng() * cl.length)], inj: 0, gen: 1 }); });
    G = S.ntGenU[c] = { s: S.season, l: L }; } return G.l; }
function u21Pool(c) { const by = x => Math.floor(S.season + 0.6 - ageAtNato(x.nato)), db = (ntIdx()[c] || []).filter(x => x.cl !== -2 && x.cl !== -3 && by(x) >= u21Year() - 23 && ageAtNato(x.nato) >= 16); return db.concat(c === 'ITA' && db.length > 40 ? [] : u21Gen(c)).sort((a, b) => b.ovr - a.ovr).slice(0, 50); }
function u21P(id) { const t = u21Of(); if (typeof id === 'string') return (u21Gen(t.c) || []).find(x => x.id === id) || null; return DB && DB.pl[id]; }
function u21Squad() { const t = u21Of(), P = u21Pool(t.c); if (t.sq) { const l = t.sq.map(u21P).filter(x => x && !(x.inj > 0)); if (l.length >= 14) return l; }
  const need = { P: 3, D: 8, C: 7, A: 5 }, out = []; for (const x of P.filter(x => !(x.inj > 0))) { if (need[x.ruolo] > 0) { out.push(x); need[x.ruolo]--; } if (out.length >= 23) break; } return out; }
function u21XI() { const t = u21Of(), sq = u21Squad(), need = ctNeed(t.mod || '4-4-2'); if (t.xi) { const L = t.xi.map(id => sq.find(x => x.id === id)).filter(Boolean); if (L.length === 11) return L; }
  const out = []; ['P', 'D', 'C', 'A'].forEach(r => out.push(...sq.filter(x => x.ruolo === r).sort((a, b) => b.ovr - a.ovr).slice(0, need[r]))); return out.slice(0, 11); }
function u21Str(c) { const t = u21Of(); const base = ntStr(c) - 7; if (!t || t.c !== c) return base + (R() - 0.5) * 2;
  const xi = u21XI(), av = l => l.length ? l.reduce((s, x) => s + x.ovr, 0) / l.length : 0, P = u21Pool(c), best = ntXI(P), a = S.coach.attrs;
  return base + clamp((av(xi) - av(best)) * 0.8, -6, 2) + ((a.gio - 10) + (a.mot - 10) + (a.tat - 10)) / 14 + (t.ment === 'off' ? 0.4 : t.ment === 'dif' ? -0.3 : 0); }
function u21Play(opp, home, tag) {
  const t = u21Of(), sh = u21Str(t.c) + (home ? 1 : 0), so = u21Str(opp) + (home ? 0 : 1); let [gf, ga] = simMatch(sh, so);
  const xi = u21XI(), sc = []; for (let i = 0; i < gf; i++) { const w = xi.map(x => ({ A: 5, C: 2.2, D: 0.7, P: 0.02 }[x.ruolo])), tot = w.reduce((p, q) => p + q, 0); let q = R() * tot, k = 0; for (; k < xi.length - 1; k++) { q -= w[k]; if (q <= 0) break; } sc.push(xi[k]); (xi[k].u21 = xi[k].u21 || [0, 0])[1]++; }
  xi.forEach(x => { x.u21 = x.u21 || [0, 0]; x.u21[0]++; });
  const r = gf > ga ? 'v' : gf < ga ? 'p' : 'n'; t.ss[r]++; t.conf = clamp(t.conf + (r === 'v' ? 4 : r === 'p' ? -5 : 0), 0, 100); S.coach.rep = clamp(S.coach.rep + (r === 'v' ? 0.4 : r === 'p' ? -0.3 : 0), 0, 100);
  const txt = `${home ? ntName(t.c) + ' U21 – ' + ntName(opp) + ' U21 ' + gf + '-' + ga : ntName(opp) + ' U21 – ' + ntName(t.c) + ' U21 ' + ga + '-' + gf}`;
  addMsg('Federazione — ' + ntName(t.c), 'Tabellino Under 21: ' + txt, `${tag}\n${txt}\n\n${ntName(t.c)} U21 (${t.mod || '4-4-2'}): ${xi.map(x => x.ruolo + ' ' + x.cognome).join(' · ')}\nMarcatori: ${sc.length ? sc.map(x => x.cognome).join(', ') : 'nessuno'}`);
  (t.log = t.log || []).push(seasonLabel(S.season) + ' · ' + txt); t.log = t.log.slice(-30);
  return [gf, ga];
}
function u21Week() {
  const co = S.coach; if (!co || S.mode !== 'coach') return; const t = co.u21, w = S.week;
  if (t) {
    if (co.job || co.ct) { u21End(co.job ? 'Lasciata per un club' : 'Passato alla nazionale maggiore'); return; }
    S.player.money += t.sal / 52; const k = pick(['gio', 'tat', 'mot']); co.attrs[k] = clamp(co.attrs[k] + 0.03, 1, 20);
    // il girone di qualificazione: una stagione, 5 soste, 2 partite
    if (!t.g || t.g.s !== S.season) { const L = Object.keys(NT).filter(c => c !== t.c && NT[c][1] === NT[t.c][1]); const opp = shuffle(L).slice(0, 5); t.g = { s: S.season, teams: [t.c].concat(opp), pts: {}, gp: {}, i: 0 }; t.g.teams.forEach(c => { t.g.pts[c] = 0; t.g.gp[c] = 0; });
      // se arrivi a stagione iniziata, le partite già giocate (senza di te) sono nella classifica
      const past = NT_WIN.filter(x => x < w).length * 2, G = t.g; for (; G.i < past && G.i < 10; G.i++) { const opp = G.teams[1 + (G.i % 5)], [a, b] = simMatch(u21Str(t.c), u21Str(opp)); G.pts[t.c] += a > b ? 3 : a === b ? 1 : 0; G.pts[opp] += b > a ? 3 : a === b ? 1 : 0; G.gp[t.c]++; G.gp[opp]++;
        const oth = G.teams.slice(1).filter(c => c !== opp); for (let i = 0; i + 1 < oth.length; i += 2) { const [x, y] = simMatch(u21Str(oth[i]) + 1, u21Str(oth[i + 1])); G.pts[oth[i]] += x > y ? 3 : x === y ? 1 : 0; G.pts[oth[i + 1]] += y > x ? 3 : x === y ? 1 : 0; G.gp[oth[i]]++; G.gp[oth[i + 1]]++; } } }
    if (NT_WIN.includes(w + 1)) addMsg('Federazione — ' + ntName(t.c), 'Under 21: le convocazioni', 'La settimana prossima giocano le nazionali giovanili: scegli i convocati nella pagina della nazionale.');
    if (NT_WIN.includes(w) && t.g.i < 10) { const G = t.g;
      for (let m = 0; m < 2 && G.i < 10; m++, G.i++) { const opp = G.teams[1 + (G.i % 5)], home = G.i < 5 ? G.i % 2 === 0 : G.i % 2 === 1, [gf, ga] = u21Play(opp, home, 'Qualificazioni all\'Europeo Under 21');
        G.pts[t.c] += gf > ga ? 3 : gf === ga ? 1 : 0; G.pts[opp] += ga > gf ? 3 : gf === ga ? 1 : 0; G.gp[t.c]++; G.gp[opp]++;
        // le altre partite del girone
        const oth = G.teams.slice(1).filter(c => c !== opp); for (let i = 0; i + 1 < oth.length; i += 2) { const [a, b] = simMatch(u21Str(oth[i]) + 1, u21Str(oth[i + 1])); G.pts[oth[i]] += a > b ? 3 : a === b ? 1 : 0; G.pts[oth[i + 1]] += b > a ? 3 : a === b ? 1 : 0; G.gp[oth[i]]++; G.gp[oth[i + 1]]++; } } }
    if (w === 42 && t.g && t.g.i >= 10 && t.g.fin == null) { const rk = t.g.teams.slice().sort((a, b) => t.g.pts[b] - t.g.pts[a]), pos = rk.indexOf(t.c) + 1;
      const odd = (S.season + 1) % 2 === 1; t.g.fin = pos;
      if (pos === 1 || (pos === 2 && R() < 0.5)) { t.conf = clamp(t.conf + 10, 0, 100); co.rep = clamp(co.rep + 2, 0, 100); t.eu = { r: 0 }; addMsg('Federazione — ' + ntName(t.c), 'Qualificati all\'Europeo Under 21', `Girone chiuso al ${pos}° posto: ${odd ? 'a giugno si gioca l\'Europeo' : 'l\'Europeo si giocherà a giugno'}. Quarti, semifinali e finale.`); }
      else { t.conf = clamp(t.conf - 12, 0, 100); addMsg('Federazione — ' + ntName(t.c), 'Fuori dall\'Europeo Under 21', `Girone chiuso al ${pos}° posto: niente Europeo. La federazione si aspettava di più.`); } }
    if (t.eu && w >= 46 && w <= 48 && t.eu.r === w - 46) { const strong = Object.keys(NT).filter(c => c !== t.c && NT[c][1] === NT[t.c][1]).sort((a, b) => ntStr(b) - ntStr(a)).slice(0, 12), opp = pick(strong); const rn = ['Quarti di finale', 'Semifinale', 'Finale'][t.eu.r];
      let [gf, ga] = u21Play(opp, false, 'Europeo Under 21 · ' + rn); const win = gf > ga || (gf === ga && R() < 0.5 + (u21Str(t.c) - u21Str(opp)) / 40);
      if (gf === ga) addMsg('Federazione — ' + ntName(t.c), rn + ': ai rigori', win ? 'Passiamo ai rigori!' : 'Fuori ai rigori.');
      if (!win) { addMsg('Federazione — ' + ntName(t.c), 'Europeo Under 21: è finita', `Eliminati in ${rn.toLowerCase()}. ${t.eu.r >= 1 ? 'Un buon torneo.' : ''}`); t.conf = clamp(t.conf + t.eu.r * 6, 0, 100); t.eu = null; }
      else if (t.eu.r === 2) { (co.trofei = co.trofei || []).push(seasonLabel(S.season) + ' — Europeo Under 21 (' + ntName(t.c) + ', CT)'); co.rep = clamp(co.rep + 8, 0, 100); t.conf = 100; addMsg('Federazione — ' + ntName(t.c), 'Campioni d\'Europa Under 21!', `${ntName(t.c)} vince l'Europeo Under 21. Tanti di questi ragazzi li vedremo presto con la maggiore.`); t.eu = null; }
      else t.eu.r++; }
    if (t.conf < 20) { u21End('Esonerato'); addMsg('Federazione — ' + ntName(t.c), 'Esonerato', 'La federazione cambia il CT dell\'Under 21.'); return; }
    if (t.until && S.season > t.until && w === 46) { if (t.conf >= 50) { t.until = S.season + 2; addMsg('Federazione — ' + ntName(t.c), 'Rinnovo', 'Rinnovato per due anni con l\'Under 21.'); } else { u21End('Contratto scaduto'); addMsg('Federazione — ' + ntName(t.c), 'Fine del contratto', 'Il contratto con l\'Under 21 non viene rinnovato.'); } }
    return;
  }
  // offerte: CT dell'Under 21
  if (co.job || co.ct || co.rep < 28 || co.rep > 70 || !hasLic('A') || S.msgs.some(m => m.ev === 'u21_offer' && m.state === 'open')) return;
  if (R() > ((w >= 44 || w <= 6) ? 0.03 : 0.008)) return;
  const L = Object.keys(NT).filter(c => ctPrest(c) - 14 <= co.rep + 8 && ctPrest(c) - 14 >= co.rep - 25 && (c !== 'ITA' || co.rep >= 55)); if (!L.length) return;
  const c = pick(L); spawnEvent(EVENTS.find(e => e.k === 'u21_offer'), { c, n: ntName(c), sal: Math.round(ctSal(c) * 0.35 / 1000) * 1000 });
}
function u21End(why) { const co = S.coach, t = co.u21; if (!t) return; co.hist.push({ stagione: seasonLabel(S.season), club: ntName(t.c) + ' Under 21', clubId: null, squadra: 'Nazionale Under 21', ruolo: 'Commissario tecnico', v: t.ss.v, n: t.ss.n, p: t.ss.p, pos: '—', note: why }); co.u21 = null; }
EVENTS.push({ k: 'u21_offer', from: (c, d) => 'Federazione — ' + d.n, when: () => false, t: (c, d) => 'L\'Under 21 di ' + d.n, def: 1,
  b: (c, d) => `La federazione ti offre la panchina della nazionale Under 21: ${eur(d.sal)} a stagione, contratto di due anni. Qualificazioni a girone e, negli anni dispari, l'Europeo di categoria. Si lavora con i ragazzi migliori del paese.`,
  o: [['Accetto', (c, m) => { const d = m.data; S.coach.u21 = { c: d.c, sal: d.sal, since: S.season, until: S.season + 2, conf: 60, sq: null, ss: { v: 0, n: 0, p: 0 } }; return { _r: 'Sei il CT dell\'Under 21 di ' + d.n + '. Trovi tutto nella pagina Nazionale (CT).' }; }], ['No, grazie', () => ({ _r: 'Rifiuti con cortesia.' })]] });
function u21HTML() {
  const t = u21Of(); if (!t) return ''; const sq = u21Squad(), xs = new Set(u21XI().map(x => x.id)), P = u21Pool(t.c), sel = new Set(t.sq || sq.map(x => x.id)), G = t.g;
  const clubOf = x => x.gen ? x.club : x.cl >= 0 && S.clubs[x.cl] ? S.clubs[x.cl].name : 'svincolato';
  return `<div class="card"><h3>CT Under 21 · ${esc(ntName(t.c))}</h3><div class="kv"><span>Fiducia della federazione</span><span>${confBar(t.conf)}</span><span>Contratto</span><span>fino al ${seasonLabel(t.until)} · ${eur(t.sal)}</span>
    <span>Bilancio</span><span>${t.ss.v}V ${t.ss.n}N ${t.ss.p}P</span><span>Regola d'età</span><span>nati dal 1° gennaio ${u21Year() - 23} (Europeo ${u21Year()})</span>
    <span>Forza</span><span>${Math.round(u21Str(t.c))}</span></div>
    ${G ? `<table style="margin-top:8px"><tr><th>Girone di qualificazione</th><th class="n">G</th><th class="n">Pt</th></tr>${G.teams.slice().sort((a, b) => G.pts[b] - G.pts[a]).map(c => `<tr class="${c === t.c ? 'hl' : ''}"><td>${esc(ntName(c))}</td><td class="n">${G.gp[c]}</td><td class="n">${G.pts[c]}</td></tr>`).join('')}</table>` : ''}
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px"><label>Modulo <select id="u21Mod" style="width:auto">${CT_MOD.map(m => `<option ${m === (t.mod || '4-4-2') ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
    <label>Mentalità <select id="u21Ment" style="width:auto">${[['dif', 'Difensiva'], ['equ', 'Equilibrata'], ['off', 'Offensiva']].map(([k, n]) => `<option value="${k}" ${k === (t.ment || 'equ') ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
    <p class="mute" style="font-size:.85rem">Spunta i convocati (18-23) e, tra loro, gli 11 titolari. Qui contano soprattutto la tua bravura con i giovani e la motivazione.</p>
    <div class="tw"><table><tr><th>Conv.</th><th>Tit.</th><th>Giocatore</th><th>Ruolo</th><th class="n">Età</th><th class="n">Livello</th><th>Club</th><th class="n">Pres./gol U21</th></tr>
    ${P.map(x => `<tr><td><input type="checkbox" data-u21c="${x.id}" ${sel.has(x.id) ? 'checked' : ''}></td><td><input type="checkbox" data-u21x="${x.id}" ${xs.has(x.id) ? 'checked' : ''}></td><td>${esc(x.nome + ' ' + x.cognome)}</td><td>${x.ruolo}</td><td class="n">${Math.floor(ageAtNato(x.nato))}</td><td class="n">${Math.round(x.ovr)}</td><td>${esc(clubOf(x))}</td><td class="n">${x.u21 ? x.u21[0] + '/' + x.u21[1] : '0/0'}</td></tr>`).join('')}</table></div>
    <div class="row" style="margin-top:8px"><button class="pri" id="bU21Save">Salva convocati e titolari</button><button id="bU21Auto">Scelte dello staff</button><button class="no" id="bU21Quit">Dimettiti</button></div>
    ${(t.log || []).length ? `<p class="mute" style="font-size:.82rem;white-space:pre-line">${esc(t.log.slice(-8).reverse().join('\n'))}</p>` : ''}</div>`;
}
{ const _cv2 = ctView; ctView = function () { const u = u21Of(); if (u && !ctOf()) return u21HTML(); return _cv2.apply(this, arguments) + (u ? u21HTML() : ''); }; }
if (typeof document !== 'undefined') document.addEventListener('click', e => {
  const b = e.target && e.target.closest ? e.target.closest('#bU21Save,#bU21Auto,#bU21Quit') : null; if (!b) return; const t = u21Of(); if (!t) return; const idv = v => /^g/.test(v) ? v : +v;
  if (b.id === 'bU21Save') { const c = [...document.querySelectorAll('[data-u21c]')].filter(x => x.checked).map(x => idv(x.dataset.u21c)), xi = [...document.querySelectorAll('[data-u21x]')].filter(x => x.checked).map(x => idv(x.dataset.u21x));
    if (c.length < 18 || c.length > 23) return toast('Servono da 18 a 23 convocati (' + c.length + ')'); if (xi.length !== 11 || !xi.every(id => c.includes(id))) return toast('Gli 11 titolari devono essere tra i convocati (' + xi.length + ')');
    t.sq = c; t.xi = xi; toast('Salvato'); }
  else if (b.id === 'bU21Auto') { t.sq = null; t.xi = null; }
  else { u21End('Dimissioni'); toast('Hai lasciato l\'Under 21'); }
  saveLocal(); render();
});
if (typeof document !== 'undefined') document.addEventListener('change', e => { if (!S) return; const t = u21Of(); if (!t || !e.target) return; if (e.target.id === 'u21Mod') { t.mod = e.target.value; t.xi = null; saveLocal(); render(); } if (e.target.id === 'u21Ment') { t.ment = e.target.value; saveLocal(); render(); } });
{ const _cw3 = ctWeek; ctWeek = function () { const r = _cw3.apply(this, arguments); try { u21Week(); } catch (x) { console.error(x); } return r; }; }

// statistiche e premi dei tornei
{ const _nm3 = ntMatch; ntMatch = function (h, a, o) { ntMatch.big = !!(o && o.big); try { return _nm3.apply(this, arguments); } finally { ntMatch.big = false; } }; }
{ const _nc2 = ntCaps; ntCaps = function (c, gf, ga) {
  if (!ntMatch.big) return _nc2.apply(this, arguments);
  const sq = ntSquad(c), before = sq.map(x => (x.nc || [0, 0])[1]); const r = _nc2.apply(this, arguments);
  const T = (S.nat.tour || []).find(T => T.st !== 'end' && T.teams && T.teams.includes(c)); if (!T) return r; const K = T.name + '|' + S.season; S.nat.tsc = S.nat.tsc || {}; const M = S.nat.tsc[K] = S.nat.tsc[K] || {};
  sq.forEach((x, i) => { const d = (x.nc || [0, 0])[1] - before[i]; const m = M[x.id] || (M[x.id] = { n: x.nome + ' ' + x.cognome, c, g: 0, p: 0, me: !!x.me }); m.p++; m.g += d; });
  return r; }; }
function ntAwardWeek() {
  (S.nat && S.nat.tour || []).filter(T => T.st === 'end' && !T.aw).forEach(T => { T.aw = 1; const K = T.name + '|' + S.season, M = S.nat.tsc && S.nat.tsc[K]; if (!M) return;
    const L = Object.entries(M).map(([id, m]) => Object.assign({ id }, m)); if (!L.length) return;
    const top = L.slice().sort((a, b) => b.g - a.g || b.p - a.p)[0], mvp = L.slice().sort((a, b) => (b.g * 2 + b.p + (b.c === T.winner ? 4 : 0)) - (a.g * 2 + a.p + (a.c === T.winner ? 4 : 0)))[0];
    const give = (m, lab) => { const x = /^g/.test(m.id) ? null : DB && DB.pl[m.id]; if (x) (x.tro = x.tro || []).push(seasonLabel(S.season) + ' · ' + lab); const p = S.player; if (p && x && x.me) { p.trofei.push(seasonLabel(S.season) + ' — ' + lab); p.rep = clamp(p.rep + 6, 0, 100); } };
    give(top, 'Capocannoniere ' + T.name); give(mvp, 'Miglior giocatore ' + T.name);
    (S.nat.aw = S.nat.aw || []).unshift({ s: S.season, t: T.name, top: top.n + ' (' + ntName(top.c) + ', ' + top.g + ' gol)', mvp: mvp.n + ' (' + ntName(mvp.c) + ')', w: ntName(T.winner) }); S.nat.aw = S.nat.aw.slice(0, 30);
    addMsg('Notizie', T.name + ': i premi', `${ntName(T.winner)} campione. Capocannoniere: ${top.n} (${ntName(top.c)}, ${top.g} gol). Miglior giocatore del torneo: ${mvp.n} (${ntName(mvp.c)}).`);
    delete S.nat.tsc[K]; });
}
// la pagina Nazionali: i più presenti e i migliori marcatori di ogni nazionale, e l'albo dei premi
{ const _nv = natView; natView = function () { const h = _nv.apply(this, arguments); const c = NT[NTV.c] ? NTV.c : 'ITA';
  const L = (ntIdx()[c] || []).concat(S.ntGen && S.ntGen[c] ? S.ntGen[c].l : []).filter(x => x.nc && x.nc[0] > 0);
  const cap = L.slice().sort((a, b) => b.nc[0] - a.nc[0]).slice(0, 8), gol = L.filter(x => x.nc[1] > 0).sort((a, b) => b.nc[1] - a.nc[1]).slice(0, 8), AW = (S.nat && S.nat.aw) || [];
  return h + `<div class="card"><h3>Statistiche · ${esc(ntName(c))}</h3>${L.length ? `<div class="grid2"><div><b>Presenze</b><table>${cap.map(x => `<tr><td>${esc(x.nome + ' ' + x.cognome)}</td><td class="n">${x.nc[0]}</td></tr>`).join('')}</table></div><div><b>Gol</b><table>${gol.map(x => `<tr><td>${esc(x.nome + ' ' + x.cognome)}</td><td class="n">${x.nc[1]}</td></tr>`).join('') || '<tr><td class="mute">—</td></tr>'}</table></div></div>` : '<p class="mute">Nessuna presenza registrata per ora.</p>'}</div>
   ${AW.length ? `<div class="card"><h3>Premi dei tornei</h3><table><tr><th>Stagione</th><th>Torneo</th><th>Campione</th><th>Capocannoniere</th><th>Miglior giocatore</th></tr>${AW.map(a => `<tr><td>${seasonLabel(a.s)}</td><td>${esc(a.t)}</td><td>${esc(a.w)}</td><td>${esc(a.top)}</td><td>${esc(a.mvp)}</td></tr>`).join('')}</table></div>` : ''}`; }; }
