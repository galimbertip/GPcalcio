/* GPverse · Novanta — il mondo persistente (carriera da calciatore).
   Ogni prima squadra ha una rosa vera di giocatori con nome, età, attributi, potenziale, contratto e storico;
   ogni squadra ha il suo allenatore con attributi e storico delle panchine. Le rose non si rifanno da zero:
   i giocatori crescono, invecchiano, si ritirano, scadono i contratti e c'è il calciomercato (estate e gennaio).
   La forza di una squadra viene dalla sua rosa. L'anagrafe si salva a parte, compressa. */

let DB = null;
const DB_KEY = 'gpverse_gpcalcio_db';
const DB_TARGET = { P: 3, D: 8, C: 8, A: 5 };
const XI_N = { P: 1, D: 4, C: 4, A: 2 };
const AK = ATTRS.map(a => a[0]);
const CAK = [['tat', 'Conoscenza tattica'], ['tec', 'Insegnamento tecnico'], ['fis', 'Preparazione fisica'], ['gio', 'Lavoro con i giovani'], ['mot', 'Motivazione'], ['let', 'Lettura della partita']];

function dbOn() { return !!DB && S && (S.mode === 'player' || !S.mode || S.mode === 'exec' || S.mode === 'coach'); }   // V.0.17.2: anche l'allenatore
const dbMe = () => S.mode === 'exec' || S.mode === 'coach' ? null : myClub();      // la squadra del calciatore (nella carriera da dirigente: nessuna)
const dbMine = () => typeof mkMine === 'function' ? mkMine() : null;   // la squadra del DS
const dbLock = () => { const m = dbMine(); if (m != null) return m; const cc = typeof coachCid === 'function' ? coachCid() : null; return cc != null ? cc : typeof presCid === 'function' ? presCid() : null; };   // allenatore scelto da te (DS o presidente)
function ageAtNato(nato) { return S.season + 0.67 + Math.max(0, S.week - 1) / 52 - nato; }
function plEta(x) { return Math.floor(ageAtNato(x.nato)); }
function plOvr(x) { return Math.round(ovrOf(x.at, x.ruolo) * 10) / 10; }
function dbTouch() { DB.dirty = true; DB.v = (DB.v || 0) + 1; }

/* ---------- creazione ---------- */
function dbNewPlayer(o) {
  const id = DB.next++, ruolo = o.ruolo;
  const at = makeAttrs(Math.max(3, o.ovr), ruolo); AK.forEach(k => at[k] = Math.round(clamp(at[k], 1, 20) * 4) / 4);
  const age = o.age, cur = interp(AGE_CURVE, age);
  const pa = clamp(o.ovr / cur * (age < 24 ? rnd(0.98, 1.15) : rnd(0.99, 1.04)), o.ovr, 99);
  const x = { id, nome: o.nome || pick(NOMI), cognome: o.cognome || pick(COGNOMI), ruolo, lato: o.lato || (ruolo === 'P' ? 'c' : pick(ruolo === 'A' ? ['s', 'c', 'd'] : ['s', 'c', 'c', 'd'])),
    nato: Math.round((S.season + 0.67 - age - R() * 0.99) * 100) / 100, pa: Math.round(pa * 10) / 10, at, cl: o.cl == null ? -1 : o.cl, ct: o.ct || rint(1, 3), js: o.js != null ? o.js : (S.week > END_WEEK ? S.season + 1 : S.season), h: [] };
  x.ovr = plOvr(x);
  DB.pl[id] = x;
  if (DB._idx && x.cl >= 0) { if (!DB._idx.has(x.cl)) DB._idx.set(x.cl, []); DB._idx.get(x.cl).push(x); }
  return x;
}
function seniorAge() { return Math.round(clamp(19 + Math.abs(gauss()) * 5 + R() * 6, 18, 36)); }
function coachLevel(tier) { return clamp(6 + (8 - tier) * 1.35, 4, 18); }
function dbNewCoach(o) {
  const id = DB.next++, b = o.level, a = {};
  CAK.forEach(([k]) => a[k] = Math.round(clamp(b + gauss() * 2.4, 1, 20)));
  if (o.youth) a.gio = Math.round(clamp(a.gio + 3, 1, 20));
  const top = ['tat', 'tec', 'fis'].sort((p, q) => a[q] - a[p])[0];
  const x = { id, name: o.name || (pick(NOMI) + ' ' + pick(COGNOMI)), style: o.style || top, mod: o.mod || pick(MODULI), nato: Math.round((S.season + 0.67 - (o.age || rint(34, 64))) * 100) / 100,
    a, cl: o.cl == null ? -1 : o.cl, job: o.job || null, since: o.since || S.season, h: [] };
  DB.co[id] = x; if (x.cl === -1) fcAdd(x); return x;
}
/* V.0.23.2 — campionati giocati, solo visualizzati o ignorati (scelti all'avvio, come in FM)
   S.lg = { ITA: { tier: 'play'|'view' }, ENG: 'play'|'view'|'off', ... }; senza S.lg (salvataggi di prima) si gioca tutto.
   Nei campionati «solo risultati» i club non hanno rosa nell'anagrafe: si giocano le partite e le classifiche con la forza del club.
   Se una squadra sale in un campionato giocato, o ci arrivi tu, la rosa si crea in quel momento. */
let LG_NEW = null;
// V.0.139.2: con i club veri di tutti i paesi «tutto giocato» voleva dire 27.000 rose (oltre 600.000 giocatori) e il 1° luglio il telefono si fermava.
// Le rose complete arrivano fino al terzo livello all'estero e alla Prima Categoria in Italia; più in basso solo il tuo girone (lgWake)
const LG_DEEP = { fx: 3, ita: 7 };
function lgDeep(c) { return !!c && (c.nat ? (typeof FXL !== 'undefined' && FXL[c.lg] ? FXL[c.lg].lv : 0) >= LG_DEEP.fx : c.tier >= LG_DEEP.ita); }
// alleggerisce le partite già gonfie: via le rose delle categorie basse lontane da te (restano club, risultati e storia); le tue persone non si toccano
function dbSlim() {
  if (!DB || !S || !S.clubs) return 0;
  const ix = dbIndex(); if (ix.size < 6500) return 0;
  const keep = new Set(), mine = [typeof myClubNow === 'function' ? myClubNow() : null, typeof coachCid === 'function' ? coachCid() : null, typeof dbMine === 'function' ? dbMine() : null, S.player && S.player.clubId, S.player && S.player.loan && S.player.loan.o].filter(z => z != null);
  mine.forEach(z => keep.add(z));
  [S.comps, S.nextComps].forEach(l => (l || []).forEach(k => { if (k && k.teams && k.teams.some(t => mine.includes(t))) k.teams.forEach(t => keep.add(t)); }));
  let n = 0; ix.forEach((l, cid) => {
    const c = S.clubs[cid]; if (!c || keep.has(cid) || !lgDeep(c)) return;
    l.forEach(x => { if (x.mate || x.amico || x.me || x.ln) return; delete DB.pl[x.id]; n++; });
  });
  if (n) { DB._idx = null; dbTouch(); if (typeof ytDirty === 'function') ytDirty(); }
  return n;
}
function lgMode(c) {
  if (S && lgDeep(c)) return 'view';
  const L = S && S.lg;
  if (S && c && c.nat && typeof FXL !== 'undefined' && FXL[c.lg] && FXL[c.lg].rv && (!L || L[c.nat] !== 'play')) return 'view';   // V.0.131.0: vale anche dove i club inventati sono diventati veri, e nei salvataggi senza scelta dei campionati
  if (!L && c && c.nat && typeof FXN !== 'undefined' && FXN[c.nat] && FXN[c.nat].nw) return 'view';   // V.0.145.0: salvataggi senza scelta dei campionati
  if (!L || !c) return 'play';
  if (!c.nat) return (L.ITA || {})[c.tier] || 'play';
  if (typeof FXL !== 'undefined' && FXL[c.lg] && FXL[c.lg].gen && L[c.nat] !== 'play') return 'view';   // V.0.97.0: le categorie inferiori estere hanno la rosa solo se il paese è «tutto giocato»
  const m = L[c.nat] || (FXN[c.nat] && FXN[c.nat].nw ? 'view' : 'play'), lv = typeof FXL !== 'undefined' && FXL[c.lg] ? FXL[c.lg].lv : 0;
  return m === 'top' ? (lv === 0 ? 'play' : 'view') : m === 'top2' ? (lv <= 1 ? 'play' : 'view') : m === 'off' ? 'view' : m;
}
function lgLive(c) { return lgMode(c) === 'play' || (!!DB && rosterOf(c.id).length > 0); }
function lgWake(cid, alone) {
  const c = cid != null && club(cid); if (!c || !DB) return false;
  // la tua squadra in un campionato «solo risultati»: nasce la rosa di tutto il girone (avversari veri e un mercato da cui pescare)
  if (!alone && lgMode(c) !== 'play' && typeof compOfClub === 'function') { const cp = compOfClub(c.id); let n = 0; if (cp) cp.teams.forEach(t => { if (typeof t === 'number' && lgWake(t, 1)) n++; }); if (n) DB._idx = null; }
  const had = rosterOf(c.id).slice(); if (had.filter(x => !x.me).length >= 14 || (lgMode(c) === 'play' && had.length)) return false;   // V.0.165.0: una rosa con uno o due giocatori rimasti non è una rosa
  dbGenRoster(c, had); DB._idx = null; if (c.nat && typeof fxName === 'function' && typeof FXN !== 'undefined' && FXN[c.nat]) rosterOf(c.id).forEach(x => fxName(x, FXN[c.nat]));
  DB._idx = null; if (!coachOfClub(c.id, 'S')) { const co = dbNewCoach({ level: coachLevel(c.tier), cl: c.id, job: 'S' }); c.coach = co.name; }
  return true;
}
function dbGenRoster(c, had) {
  for (const r of ['P', 'D', 'C', 'A']) for (let i = had ? had.filter(x => x.ruolo === r).length : 0; i < DB_TARGET[r]; i++) {
    const lvl = i < XI_N[r] ? c.str + 1 + gauss() * 1.5 : i < XI_N[r] * 2 ? c.str - 2.5 + gauss() * 2 : c.str - 6 + gauss() * 2.5;
    const n = dbNewPlayer({ ruolo: r, ovr: Math.max(4, lvl), age: seniorAge(), cl: c.id, js: S.season - rint(0, 4) });   // in rosa già da qualche stagione
    if (typeof dbForeignize === 'function') dbForeignize(n, c);
  }
}
// da una partita nuova o da un salvataggio di prima della V.0.6.0
function dbInit() {
  DB = { gid: S.gameId, next: 1, v: 1, pl: {}, co: {}, news: [], dirty: true };
  S.clubs.forEach(c => {
    const mine = S.rosters && S.rosters.S && S.rosters.S.clubId === c.id && S.rosters.S.list && S.rosters.S.list.length;
    if (mine) S.rosters.S.list.filter(x => !x.gone).forEach(x => dbNewPlayer({ ruolo: x.ruolo, ovr: x.ovr, age: x.eta || seniorAge(), cl: c.id, nome: x.nome, cognome: x.cognome, lato: x.lato }));
    else if (lgLive(c)) dbGenRoster(c);
    const co = dbNewCoach({ level: coachLevel(c.tier), name: c.coach, style: c.style, mod: c.mod, cl: c.id, job: 'S', since: S.season - rint(0, 2) });
    c.coach = co.name; c.style = co.style; c.mod = co.mod;
  });
  // svincolati e allenatori senza squadra
  for (let i = 0; i < 260; i++) { const t = rint(2, 8); dbNewPlayer({ ruolo: pick(['P', 'D', 'D', 'C', 'C', 'A']), ovr: TIERS[t].base - 4 + gauss() * 4, age: seniorAge(), cl: -1 }); }
  for (let i = 0; i < 220; i++) dbNewCoach({ level: coachLevel(rint(1, 8)), youth: R() < 0.5 });
  // i mister già conosciuti (salvataggi precedenti) entrano nell'anagrafe
  if (S.mister) for (const k in S.mister) {
    const m = S.mister[k]; if (typeof m !== 'object' || !m) continue;
    const [cid, job] = k.split(':');
    let co = job === 'S' ? Object.values(DB.co).find(z => z.cl === +cid && z.job === 'S') : null;
    if (co) { co.name = m.name; co.style = m.style; co.mod = m.mod; co.since = m.since; }
    else co = dbNewCoach({ level: coachLevel(club(+cid).tier) - 2, youth: true, name: m.name, style: m.style, mod: m.mod, cl: +cid, job, since: m.since });
    S.mister[k] = co.id;
  }
  if (typeof fxNameAll === 'function') fxNameAll();   // nei club esteri nomi del paese
  if (typeof fxCoachFix === 'function') fxCoachFix();   // V.0.25.7: e allenatori del paese
  dbSyncStr(true);
  DB.tierMean = TIERS.map((t, ti) => { const cl = itc().filter(c => c.tier === ti && lgLive(c)); return cl.length ? cl.reduce((a, c) => a + c.str, 0) / cl.length : t.base; });
  if (S.rosters) delete S.rosters.S;
}

/* ---------- indici e forza ---------- */
function dbIndex() {
  if (DB._idx) return DB._idx;
  const m = new Map();
  for (const id in DB.pl) { const x = DB.pl[id]; if (x.cl < 0) continue; if (!m.has(x.cl)) m.set(x.cl, []); m.get(x.cl).push(x); }
  return (DB._idx = m);
}
function rosterOf(cid) { return dbIndex().get(cid) || []; }
function freeAgents() { return Object.values(DB.pl).filter(x => x.cl === -1); }
function dbBestXI(list) {
  const out = [], by = { P: [], D: [], C: [], A: [] };
  list.forEach(x => by[x.ruolo].push(x));
  for (const r in by) { by[r].sort((a, b) => b.ovr - a.ovr); out.push(...by[r].slice(0, XI_N[r])); }
  if (out.length < 11) out.push(...list.filter(x => !out.includes(x)).sort((a, b) => b.ovr - a.ovr).slice(0, 11 - out.length));
  return out;
}
function clubStrDB(cid) { const xi = dbBestXI(rosterOf(cid)); return xi.length ? xi.reduce((a, x) => a + x.ovr, 0) / Math.max(11, xi.length) : 5; }
// la forza della prima squadra è quella della sua rosa
// ogni categoria resta del suo livello: se una categoria si è alzata o abbassata troppo, si riallinea piano piano
function dbCalibrate() {
  if (!DB.tierMean) return;
  TIERS.forEach((t, ti) => {
    const cl = itc().filter(c => c.tier === ti && lgLive(c)); if (!cl.length) return;
    const m = cl.reduce((a, c) => a + clubStrDB(c.id), 0) / cl.length, want = DB.tierMean[ti];
    const k = 1 + (want / m - 1) * 0.7; if (Math.abs(k - 1) < 0.002) return;
    cl.forEach(c => rosterOf(c.id).forEach(x => { AK.forEach(a => { x.at[a] = Math.round(clamp(x.at[a] * k, 1, 20) * 4) / 4; }); x.ovr = plOvr(x); }));
  });
}
function dbFill() { genAll(dbFillG()); }
function* dbFillG() {
  let nn = 0;
  for (const c of S.clubs) {
    if (++nn % 100 === 0) yield;
    if (!lgLive(c)) continue;   // campionato solo visualizzato: niente rosa
    const l = rosterOf(c.id), cnt = { P: 0, D: 0, C: 0, A: 0 }; l.forEach(x => cnt[x.ruolo]++);
    if (typeof coachCid === 'function' && c.id === coachCid()) continue;   // la squadra dell'allenatore: la rosa la decide lui
    const em = c.id === dbMine();         // la squadra del DS: solo in emergenza, con i ragazzi del vivaio
    for (const r in DB_TARGET) while (cnt[r] < (em ? XI_N[r] + 1 : Math.max(XI_N[r] + 1, DB_TARGET[r] - 2))) {
      if (em) { const n = dbNewPlayer({ ruolo: r, ovr: c.youth * interp(AGE_CURVE, 18.5), age: 18 + R(), cl: c.id, ct: 2 }); n.w = Math.round(salaryFor(c.tier, n.ovr) * 0.4 / 100) * 100; dbNews(n, -3, c.id, 'vivaio'); cnt[r]++;
        addMsg('Segreteria — ' + c.name, 'Rosa corta: sale un ragazzo', `Mancavano giocatori nel ruolo di ${ROLES[r].name.toLowerCase()}: ${n.nome} ${n.cognome} sale dal vivaio in prima squadra.`); continue; }
      { const n = dbNewPlayer({ ruolo: r, ovr: (c.nat && typeof fxBase === 'function' ? fxBase(c) : TIERS[c.tier].base) - 3 + gauss() * 2.5, age: c.parent != null ? 18 + R() * 4.5 : seniorAge(), cl: c.id }); if (!c.nat && typeof dbForeignize === 'function') dbForeignize(n, c); if (c.nat && typeof fxName === 'function') fxName(n, FXN[c.nat]); dbNews(n, -1, c.id, 'firma'); } cnt[r]++;
    }
  }
  DB._idx = null;
}
function dbSyncStr(first) {
  if (!first) { dbFill(); dbCalibrate(); }
  S.clubs.forEach(c => {
    if (!lgLive(c)) return;   // la forza resta quella del club
    const s = clubStrDB(c.id);
    c.str = Math.round((first ? s : s) * 10) / 10;
  });
}

/* ---------- allenatori ---------- */
function coachById(id) { return DB && DB.co[id]; }
// V.0.40.0: indice degli allenatori per società (prima si scorrevano tutti i 9.000 allenatori per ogni squadra). Si verifica a ogni uso: se è vecchio si rifà; se manca, ricerca completa
let CO_IX = null, CO_IXD = null;
// V.0.139.5: quando si passano tutte le società (fine stagione, gennaio) l'indice si rifà una volta e poi ci si fida: se una squadra non ha l'allenatore, non si riscorrono 30.000 nomi per ognuna
let CO_ALL = false;
function coIxBuild() { CO_IX = new Map(); CO_IXD = DB; for (const id in DB.co) { const z = DB.co[id]; if (z.cl != null && z.cl >= 0 && z.job) { const k = z.cl + ':' + z.job; if (!CO_IX.has(k)) CO_IX.set(k, z); } } }
function coachOfClub(cid, job) {
  if (!CO_IX || CO_IXD !== DB) coIxBuild();
  const k = cid + ':' + job; let z = CO_IX.get(k);
  if (z && z.cl === cid && z.job === job && DB.co[z.id] === z) return z;
  if (CO_ALL) return null;
  if (z) { coIxBuild(); z = CO_IX.get(k); return z && z.cl === cid && z.job === job ? z : null; }
  for (const id in DB.co) { const y = DB.co[id]; if (y.cl === cid && y.job === job) { CO_IX.set(k, y); return y; } }
  return null;
}
function freeCoaches() { const o = []; for (const id in DB.co) { const z = DB.co[id]; if (z.cl === -1 && ageAtNato(z.nato) < 70) o.push(z); } return o; }
// V.0.139.5: gli allenatori liberi divisi per paese, tenuti per la settimana; se ne provano alcuni a caso invece di confrontarli tutti a ogni assunzione
let FC_C = null;
function fcBy() {
  const k = S.season + ':' + S.week;
  if (!FC_C || FC_C.d !== DB || FC_C.k !== k) { FC_C = { d: DB, k, m: new Map() }; freeCoaches().forEach(fcPut); }
  return FC_C.m;
}
function fcPut(z) { const n = z.naz || 'ITA', l = FC_C.m.get(n); if (l) l.push(z); else FC_C.m.set(n, [z]); }
function fcAdd(z) { if (FC_C && FC_C.d === DB && z.cl === -1 && ageAtNato(z.nato) < 70) fcPut(z); }
function fcTake(naz, ok) {   // un allenatore libero adatto, a caso: al massimo 60 tentativi
  const l = fcBy().get(naz); if (!l) return null;
  const all = l.length <= 60, n0 = all ? Math.floor(R() * l.length) : 0;
  for (let i = 0, t = all ? l.length : 60; i < t && l.length; i++) {
    const j = all ? (n0 + i) % l.length : Math.floor(R() * l.length), z = l[j];
    if (z.cl !== -1 || DB.co[z.id] !== z) { l[j] = l[l.length - 1]; l.pop(); continue; }   // non più libero
    if (ok(z)) { l[j] = l[l.length - 1]; l.pop(); return z; }
  }
  return null;
}
function dbHireCoach(cid, job, youth) {
  const c = club(cid), lv = coachLevel(c.tier) - (youth ? 2.5 : 0), naz = c.nat || 'ITA';
  // mai richiamare chi è appena stato mandato via dallo stesso club (prima l'esonerato poteva tornare subito al suo posto)
  const ok = z => Math.abs(coachQ(z) - lv) < 3.5 && !z.h.some(h => h[1] === cid && h[0] >= S.season - 1);
  let z = null, ita = false;
  if (naz !== 'ITA') { const m = fcBy(), it = 0.1 * (m.get('ITA') || []).length, own = (m.get(naz) || []).length; if (it && R() < Math.min(0.05, it / (it + own + 1))) ita = !!(z = fcTake('ITA', ok)); }   // V.0.25.7: all'estero allenatori del paese, qualche italiano
  z = z || fcTake(naz, ok) || dbNewCoach({ level: lv, youth, name: c.nat && typeof natPerson === 'function' ? natPerson(c.nat) : null });
  z.naz = z.naz || (ita ? 'ITA' : naz);   // V.0.162.0: un italiano all'estero resta italiano
  z.cl = cid; z.job = job; z.since = S.season; if (CO_IX && CO_IXD === DB) CO_IX.set(cid + ':' + job, z);
  if (job === 'S') { c.coach = z.name; c.style = z.style; c.mod = z.mod; }
  dbTouch(); return z;
}
function coachQ(z) { return CAK.reduce((a, [k]) => a + z.a[k], 0) / CAK.length; }
function releaseCoach(z) { if (!z) return; coachHist(z); z.cl = -1; z.job = null; fcAdd(z); dbTouch(); }
function coachHist(z) {
  if (z.cl < 0) return;
  const last = z.h[z.h.length - 1];
  if (last && last[0] === S.season && last[1] === z.cl && last[2] === z.job) return;
  z.h.push([S.season, z.cl, z.job]); if (z.h.length > 30) z.h.shift();
}

/* ---------- fine stagione: statistiche, storico, crescita, ritiri, contratti, vivai ---------- */
// V.0.139.4: a bocconi (function*): ogni yield è un punto in cui il gioco può lasciare respirare il telefono; un testo dice a che punto siamo
let WK_BUSY = false;   // lavoro a metà: non si salva
function genAll(g) { while (!g.next().done); }
async function genSlow(g, wk, fz) {   // al massimo 40 ms di fila; wk = settimana da far vedere al lavoro
  for (;;) {
    const t = Date.now(), w = S.week; let r; if (wk != null) S.week = wk;
    try { do { r = g.next(); if (r.value && fz) fz(r.value); } while (!r.done && Date.now() - t < 40); } finally { S.week = w; }
    if (r.done) return; await new Promise(k => setTimeout(k, 4));
  }
}
function dbSeasonEnd() { genAll(dbSeasonEndG()); }
function* dbSeasonEndG() {
  if (!dbOn()) return;
  let nn = 0;
  yield 'premi';
  const idx = dbIndex();
  if (typeof pcLeagueTrophies === 'function') pcLeagueTrophies();   // i campionati vinti, nei trofei dei giocatori
  yield;
  if (typeof seasonAwards === 'function') seasonAwards();             // Pallone d'Oro, Golden Boy, capocannonieri
  // presenze e gol (stima) per chi non sei tu, e storico
  yield 'storico';
  for (const [cid, list] of idx) {
    if (++nn % 8 === 0) yield;
    const xi = new Set(dbBestXI(list).map(x => x.id)), c = club(cid);
    list.slice().sort((a, b) => b.ovr - a.ovr).forEach((x, i) => {
      if (typeof pcSeasonSave === 'function') pcSeasonSave(x);   // assist, media e titolarità nello storico
      const ps = x.ss && x.ss[0] === S.season && x.ss[1] > 0 ? x.ss : null;          // V.0.20.0: i numeri veri della stagione
      const apps = ps ? ps[1] : xi.has(x.id) || x.gm ? rint(22, 34) : i < 16 ? rint(6, 22) : rint(0, 7);   // minutaggio garantito: gioca
      const gf = ps ? ps[2] : { P: 0, D: 0.035, C: 0.1, A: 0.32 }[x.ruolo] * apps * clamp(x.ovr / Math.max(c.str, 1), 0.6, 1.5) * rnd(0.6, 1.4);
      x.h.push([S.season, cid, apps, Math.round(gf)]); if (x.h.length > 25) x.h.shift();
      x._apps = apps;
    });
  }
  yield 'crescita';
  Object.values(DB.co).forEach(coachHist);
  dbTrPrune();
  // crescita e declino
  const gone = [], ccid = typeof coachCid === 'function' ? coachCid() : null;
  for (const id in DB.pl) {
    if (++nn % 400 === 0) yield;
    const x = DB.pl[id], a = ageAtNato(x.nato);
    if (ccid != null && x.cl === ccid) continue;   // la squadra dell'allenatore cresce e invecchia con la sua rosa
    const exp = x.pa * interp(AGE_CURVE, a), r = x.ovr / Math.max(1, exp);
    const r2 = r + (1 - r) * 0.35 + gauss() * 0.03 + (x._apps >= 22 ? 0.008 : x._apps != null && x._apps < 8 ? -0.012 : 0);
    const target = x.pa * interp(AGE_CURVE, a + 1) * r2, f = target / Math.max(1, x.ovr);
    AK.forEach(k => { if (x.at[k] != null) x.at[k] = Math.round(clamp(x.at[k] * f + gauss() * 0.12, 1, 20) * 4) / 4; });
    x.ovr = plOvr(x); delete x._apps;
    // ritiro
    const ret = a >= 38.5 || (a >= 33 && R() < (a - 32) * 0.13) || (x.cl === -1 && a >= 30 && R() < 0.35) || (x.ovr < 14 && a >= 26 && R() < 0.4);
    if (ret) { gone.push(x); if (typeof mktLog === 'function') mktLog(x, x.cl, -2, 'ritiro'); }
  }
  gone.forEach(x => { if (x.mate) { x.cl = -2; x.rit = S.season; } else delete DB.pl[x.id]; });
  DB._idx = null;
  yield 'prestiti';
  if (typeof mkSeasonEnd === 'function') mkSeasonEnd();     // prestiti che finiscono, riscatti
  yield 'contratti';
  for (const id in DB.pl) {
    if (++nn % 800 === 0) yield;
    const x = DB.pl[id]; if (x.cl < 0 || (ccid != null && x.cl === ccid)) continue;
    if (--x.ct > 0) continue;
    if (typeof mkExpiry === 'function' && mkExpiry(x)) continue;   // precontratti e squadra del DS
    const c = club(x.cl), a = ageAtNato(x.nato), q = x.ovr - c.str;
    if (R() < clamp(0.72 + q * 0.05 - (a > 31 ? 0.2 : 0), 0.1, 0.95)) x.ct = rint(1, 3);
    else { dbNews(x, x.cl, -1, 'svincolato'); if (typeof mktLog === 'function') mktLog(x, x.cl, -1, 'scaduto'); x.cl = -1; delete x.w; }
  }
  DB._idx = null;
  if (typeof mkExpiryMsg === 'function') mkExpiryMsg();
  yield 'vivai';
  if (typeof ytSeasonEnd === 'function') yield* ytSeasonEnd();   // V.0.25.0: il settore giovanile vero (chi sale in prima squadra, chi esce, i nuovi)
  // vivai: ragazzi che salgono in prima squadra (nella tua società i compagni della tua Juniores)
  const me = dbMe(), yr = me && S.rosters && S.rosters.Y && me && S.rosters.Y.clubId === me.id ? S.rosters.Y : null;
  yield 'giovani';
  for (const c of S.clubs) {
    if (++nn % 200 === 0) yield;
    if (ccid != null && c.id === ccid) continue;   // la squadra dell'allenatore: il vivaio lo gestisce lui
    if (!lgLive(c)) continue;
    if (typeof ytLive === 'function' && ytLive(c) && ytOn()) continue;   // ci pensa il settore giovanile vero
    if (yr && c.id === me.id) {
      yr.list.filter(x => !x.gone && x.eta >= 18).sort((a, b) => b.ovr - a.ovr).slice(0, 3).forEach(x => {
        const n = dbNewPlayer({ ruolo: x.ruolo, ovr: x.ovr, age: x.eta + 0.3, cl: c.id, nome: x.nome, cognome: x.cognome, lato: x.lato, ct: 2 });
        n.mate = 1; if (x.amico) n.amico = 1; dbNews(n, -3, c.id, 'vivaio');
      });
    } else for (let i = 0, n = rint(1, 3); i < n; i++) {
      const o = c.youth * interp(AGE_CURVE, 18.6) * rnd(0.85, 1.12);
      dbNews(dbNewPlayer({ ruolo: pick(['P', 'D', 'D', 'C', 'C', 'A', 'A']), ovr: o, age: 18 + R(), cl: c.id, ct: rint(1, 3) }), -3, c.id, 'vivaio');
    }
  }
  // allenatori: chi va male rischia, qualcuno cambia comunque
  yield 'panchine';
  coIxBuild();
  for (const cm of S.comps.filter(cm => cm.kind === 'senior')) {
    CO_ALL = false; yield; CO_ALL = true;
    const t = sortedTable(cm);
    t.forEach((r, i) => {
      if (r.id === dbLock()) return;                                  // l'allenatore lo scegli tu (DS o presidente)
      const z = coachOfClub(r.id, 'S'); if (!z) { dbHireCoach(r.id, 'S'); return; }
      const bad = i >= t.length * 0.75, age = ageAtNato(z.nato);
      if ((bad && R() < 0.5) || R() < 0.1 || age > 68) { releaseCoach(z); const n = dbHireCoach(r.id, 'S'); if (r.id === (me && me.id)) S.misterNews = n.id; }
    });
  }
  CO_ALL = false;
  // pulizia: non più di 1500 svincolati
  const fa = freeAgents().sort((a, b) => b.ovr - a.ovr); fa.slice(2500).forEach(x => { if (!x.mate) delete DB.pl[x.id]; });
  dbTouch();
}
// a metà stagione: esoneri nelle altre squadre
function dbMidSeason() {
  if (!dbOn()) return;
  const me = dbMe();
  coIxBuild(); CO_ALL = true;
  try { S.comps.filter(cm => cm.kind === 'senior').forEach(cm => {
    const t = sortedTable(cm);
    t.forEach((r, i) => {
      if ((me && r.id === me.id) || r.id === dbLock()) return;                       // la tua squadra ha la sua logica (misterSacking)
      if (i >= t.length * 0.8 && R() < 0.22) { releaseCoach(coachOfClub(r.id, 'S')); dbHireCoach(r.id, 'S'); }
    });
  }); } finally { CO_ALL = false; }
}

/* ---------- calciomercato (estate: settimane 41-52; gennaio: 21-24) ---------- */
// il mercato di ogni società, stagione per stagione (V.0.20.1): [stagione sportiva, settimana, id, nome, ruolo, età, da, a, tipo, cifra]
function dbTr(x, from, to, t, fee) {
  if (!DB || from === to) return;
  (DB.tr = DB.tr || []).push([S.week > END_WEEK ? S.season + 1 : S.season, S.week, x.id, x.nome + ' ' + x.cognome, x.ruolo, x.nato != null ? plEta(x) : 0, from, to, t, Math.round(fee || 0)]);
}
// a fine stagione si tengono le ultime due stagioni di tutti e tutto lo storico delle società in cui sei stato
function dbTrPrune() {
  if (!DB || !DB.tr) return;
  const keep = new Set((S.trKeep = S.trKeep || []).concat([typeof dbLock === 'function' ? dbLock() : null, S.mode !== 'exec' && S.mode !== 'coach' && S.player && S.player.clubId != null ? S.player.clubId : null].filter(v => v != null)));
  S.trKeep = [...keep];
  DB.tr = DB.tr.filter(r => r[0] >= S.season || keep.has(r[6]) || keep.has(r[7]));
}
function dbNews(x, from, to, t) {
  DB.news.push([S.season, S.week, x.id, from, to, t]); if (DB.news.length > 400) DB.news.shift();
}
function dbMove(x, to, t, fee) {
  const from = x.cl;
  if (fee == null) fee = from >= 0 && to >= 0 && (t === 'acquisto' || t === 'cessione') && typeof mkValue === 'function' ? mkValue(x) : 0;   // stima, se l'operazione non dice la cifra
  dbTr(x, from, to, t, fee);
  if (DB._idx) {                                   // indice aggiornato al volo (niente ricalcoli su 20.000 giocatori)
    if (from >= 0 && DB._idx.has(from)) { const l = DB._idx.get(from), i = l.indexOf(x); if (i >= 0) l.splice(i, 1); }
    if (to >= 0) { if (!DB._idx.has(to)) DB._idx.set(to, []); DB._idx.get(to).push(x); }
  }
  // percentuale sulla rivendita e recompra per la tua società (DS)
  const myD = typeof mkMine === 'function' && S.mode === 'exec' ? mkMine() : null;
  if (myD != null && from >= 0 && from !== myD && to >= 0 && to !== myD && (t === 'acquisto') && x.so && x.so[0] === myD && typeof mkBudget === 'function') {
    const q = Math.round(mkValue(x) * x.so[1] / 100); mkBudget().tr += q; addMsg('Direttore sportivo — ' + club(myD).name, 'Percentuale sulla rivendita: ' + x.nome + ' ' + x.cognome, `${x.nome} ${x.cognome} è passato da ${club(from).name} a ${club(to).name}: il ${x.so[1]}% è nostro, ${eur(q)} nel budget trasferimenti.`); delete x.so;
  }
  if (x.rb && to !== x.rb.o && t !== 'prestito' && t !== 'rientro') delete x.rb;      // ceduto ad altri: la recompra decade
  x.cl = to; x.ct = rint(1, 3); x.js = S.week > END_WEEK ? S.season + 1 : S.season;
  if (typeof presOnMove === 'function') presOnMove(x, from, to, t);   // la cassa della tua società (presidente)
  dbNews(x, from, to, t); dbTouch();
  if (typeof mktLog === 'function') mktLog(x, from, to, t);       // per il riepilogo mensile della tua società
  if (typeof exArrive === 'function') exArrive(x, to);             // un ex compagno arriva da noi
}
// le altre squadre comprano e firmano svincolati nelle sessioni vere della loro categoria (market.js)
/* V.0.34.0: nei dilettanti si gioca vicino a casa. Chi arriva da lontano è un'eccezione (trasferito per lavoro o studio). */
const AMA_KM = { 3: 500, 4: 140, 5: 80, 6: 50, 7: 35, 8: 35 };
function amaFar(c, x) {
  if (!c || c.nat || c.tier < 3 || !AMA_KM[c.tier]) return false;
  const lc = x.cl >= 0 ? x.cl : (x.h && x.h.length ? x.h[x.h.length - 1][1] : null), z = lc != null && lc >= 0 ? S.clubs[lc] : null;
  if (!z) return c.tier >= 5 && R() > 0.3;
  if (z.nat) return R() > 0.03;
  return cityDist(c, z) * 11 > AMA_KM[c.tier] && R() > 0.03;
}
// V.0.131.0: ordine crescente di livello senza confronti a coppie (l'ovr ha un solo decimale): sono decine di migliaia di giocatori ogni settimana
function dbByOvr(l) { const b = [], o = []; for (const x of l) { const k = Math.max(0, Math.round(x.ovr * 10)) || 0; (b[k] || (b[k] = [])).push(x); } for (let k = 0; k < b.length; k++) if (b[k]) for (const x of b[k]) o.push(x); return o; }
// dall'interfaccia il mercato estivo si fa dopo la settimana, a bocconi (DB_LATER)
let DB_LATER = null;
function dbMarketWeek() { if (DB_LATER) { DB_LATER.push(dbMarketG); return; } genAll(dbMarketG()); }
function* dbMarketG() {
  if (!dbOn()) return;
  let nn = 0;
  if (S.week === 19 && typeof bSeasonMoves === 'function') bSeasonMoves(true);   // gennaio: la prima squadra pesca dalla seconda
  const T = c => mkSess(c);   // V.0.170.0: ogni paese ha le sue date
  if (!TIERS.some((t, i) => { const s = mkSess(i); return s.open || s.free; }) && !(typeof fnQualcuno === 'function' && fnQualcuno())) return;
  dbIndex();
  const cc = typeof coachCid === 'function' ? coachCid() : null, mine = dbMine() != null ? dbMine() : cc, busy = new Set(S.mk && S.mk.neg ? S.mk.neg.filter(n => n.st !== 'ok' && n.st !== 'ko').map(n => n.pid) : []);   // chi è in trattativa con te resta fermo
  // V.0.166.0: chi ha già cambiato squadra in questa sessione non si vende di nuovo (prima qualcuno passava per otto società in un'estate)
  const inv = w => w > 10 && w <= END_WEEK, sk = S.week > END_WEEK ? S.season + 1 : S.season, mosso = new Set();
  for (const r of DB.tr || []) if (r[0] === sk && inv(r[1]) === inv(S.week) && (r[8] === 'acquisto' || r[8] === 'firma')) mosso.add(r[2]);
  // candidati per ruolo, ordinati per livello (una volta a settimana)
  const byRole = { P: [], D: [], C: [], A: [] }, free = { P: [], D: [], C: [], A: [] };
  for (const id in DB.pl) { if (++nn % 3000 === 0) yield; const x = DB.pl[id]; if (busy.has(x.id)) continue; if (x.cl === -1) { if (ageAtNato(x.nato) <= 34 && !x.ext) free[x.ruolo].push(x); } else if (x.cl >= 0 && x.cl !== mine && !x.ln && !x.pre && !mosso.has(x.id)) byRole[x.ruolo].push(x); }
  for (const r in byRole) { byRole[r] = dbByOvr(byRole[r]); free[r].sort((a, b) => b.ovr - a.ovr); }
  const descIdx = (arr, v) => { let lo = 0, hi = arr.length; while (lo < hi) { const m = (lo + hi) >> 1; if (arr[m].ovr > v) lo = m + 1; else hi = m; } return lo; };   // lista decrescente: primo con ovr <= v
  const lowIdx = (arr, v) => { let lo = 0, hi = arr.length; while (lo < hi) { const m = (lo + hi) >> 1; if (arr[m].ovr < v) lo = m + 1; else hi = m; } return lo; };
  const touched = new Set();
  let clubs = shuffle(S.clubs.filter(c => c.id !== mine && (T(c).open || T(c).free) && lgLive(c)));
  { const est = c => T(c).open && T(c).open.k === 'est'; clubs = clubs.filter(est).concat(clubs.filter(c => !est(c)).slice(0, 150)); }   // tutte quelle in piena sessione estiva, e qualcuna delle altre
  yield;
  for (const c of clubs) {
    if (++nn % 5 === 0) yield;
    const sess = T(c), open = !!sess.open, reps = open && sess.open.k === 'est' ? (S.week > END_WEEK ? 2 : 1) : 1;
    if (!open && R() > 0.3) continue;                     // fuori sessione: solo qualche svincolato
    for (let rep = 0; rep < reps; rep++) {
      const list = rosterOf(c.id), cnt = { P: 0, D: 0, C: 0, A: 0 }; list.forEach(x => cnt[x.ruolo]++);
      const pc = c.id === (typeof presCid === 'function' ? presCid() : null);
      const base = fxBase(c), target = Math.min(c.str * 0.6 + base * 0.4, base + 3) + (pc ? presTargetAdj() : 0) + (typeof fzAdj === 'function' && !pc ? fzAdj(c) : 0);   // chi sale si rinforza, ma senza strafare (il tuo DS segue budget e tetto ingaggi)
      if (open && list.length > rulesRosa()) { const ul = c.tier >= 3 && c.tier <= 6 && typeof undNeed === 'function' && undNeed(c.tier) ? undRule(c.tier)[1] : 0, nu = ul ? list.filter(x => ageAtNato(x.nato) < ul).length : 0, keepU = ul && nu <= undNeed(c.tier) + 2;   // V.0.42.0: gli under che servono non si svincolano
        const w = list.filter(x => !x.ln && !(keepU && ageAtNato(x.nato) < ul)).sort((a, b) => a.ovr - b.ovr)[0]; if (w) { dbMove(w, -1, 'svincolato'); delete w.w; touched.add(c.id); } continue; }
      for (const r of shuffle(['P', 'D', 'C', 'A'])) {
        const mineR = list.filter(x => x.ruolo === r).sort((a, b) => b.ovr - a.ovr), weak = mineR[XI_N[r] - 1];
        const need = cnt[r] < DB_TARGET[r] || (weak && weak.ovr < target - 2.5 && R() < 0.3);
        if (!need) continue;
        let cand = null, t = 'firma';
        const fr = free[r]; for (let k = descIdx(fr, target + 2.5); k < fr.length; k++) { const x = fr[k]; if (x.ovr < target - 5) break; if (x.cl !== -1) continue; if (c.tier >= 3 && amaFar(c, x)) continue; if (c.nat && x.h && x.h.length && S.clubs[x.h[x.h.length - 1][1]] && wlNo(c, S.clubs[x.h[x.h.length - 1][1]])) continue; cand = x; break; }   // V.0.40.0: si parte dal livello giusto invece di scorrere tutti gli svincolati
        if (!cand && open && R() < 0.6) {
          const arr = byRole[r], from = lowIdx(arr, target - 1), to = lowIdx(arr, target + 3.5), pool = [];
          for (let k = from, lim = from + Math.min(to - from, 60); k < lim && pool.length < 8; k++) {   // V.0.40.0: al massimo 60 tentativi a caso (prima anche decine di migliaia)
            const x = arr[(from + Math.floor(R() * (to - from)))]; if (!x || x.cl < 0 || x.cl === c.id || x.cl === mine || x.noSell || x.ln || x.pre || mosso.has(x.id)) continue;
            const z = club(x.cl); if ((z.str >= target - 0.5) && (x.ovr > z.str - 3 || R() > 0.25) || Math.abs(z.tier - c.tier) > 2 || ((z.nat || '') === (c.nat || '') && !T(z).open)) continue;
            if (typeof wlNo === 'function' && wlNo(c, z)) continue;   // V.0.143.0: il mercato fra paesi segue il peso dei campionati
            let nr = 0; for (const y of rosterOf(z.id)) if (y.ruolo === r) nr++; if (nr <= XI_N[r] + 1) continue;
            if (typeof crBlock === 'function' && crBlock(c.id, z.id)) continue;   // V.0.89.0: tra rivali storici non si tratta (per ultimo: è il controllo più lungo)
            if (c.tier >= 3 && amaFar(c, x)) continue;
            pool.push(x);
          }
          if (pool.length) { cand = pool.sort((a, b) => b.ovr - a.ovr)[0]; t = 'acquisto'; }
        }
        if (cand && pc && !presCanBuy(cand, t)) cand = null;
        if (cand) { if (cand.cl >= 0) touched.add(cand.cl); dbMove(cand, c.id, t); mosso.add(cand.id); delete cand.w; delete cand.cr; touched.add(c.id); cnt[r]++; break; }
      }
    }
  }
  // a stagione in corso la forza delle squadre segue la rosa
  // gli svincolati forti non restano a spasso: le società del loro livello se li contendono (V.0.20.1)
  const fx = []; for (const r in free) free[r].forEach(x => { if (x.cl === -1 && !busy.has(x.id)) fx.push(x); });
  fx.sort((a, b) => b.ovr - a.ovr).slice(0, 25).forEach(x => {
    if (R() > 0.35) return;
    const opts = S.clubs.filter(c => !c.nat && c.id !== mine && c.parent == null && lgLive(c) && (T(c).open || T(c).free) && c.str >= x.ovr - 4 && c.str <= x.ovr + 3 && rosterOf(c.id).length < 28);
    const o2 = opts.filter(c => !(c.tier >= 3 && amaFar(c, x))); if (!o2.length) return; const c = pick(o2); dbMove(x, c.id, 'firma'); delete x.w; delete x.cr; touched.add(c.id);
  });
  if (S.week <= END_WEEK) touched.forEach(id => { if (id !== mine) club(id).str = Math.round(clubStrDB(id) * 10) / 10; });
}
// i movimenti della tua squadra, in un unico messaggio a settimana
/* ---------- salvataggio: compatto e compresso ---------- */
function atEnc(at, keys) { return keys.map(k => String.fromCharCode(40 + Math.round((at[k] || 1) * 4))).join(''); }
function atDec(s, keys, q) { const o = {}; keys.forEach((k, i) => o[k] = (s.charCodeAt(i) - 40) / (q || 4)); return o; }
// dati di mercato (V.0.7.0): ingaggio trattato, prestito, clausola rescissoria, percentuale sulla rivendita, precontratto
function dbExt(x) { const o = {}; let n = 0; for (const k of ['w', 'ln', 'cr', 'so', 'pre', 'naz', 'gm', 'rb', 'fat', 'fd', 'str', 'ss', 'vt', 'vw', 'naz2', 'sty', 'hx', 'tro', 'ext', 'nc', 'away', 'yc', 'yk', 'ys']) if (x[k]) { o[k] = x[k]; n++; } return n ? o : 0; }
// V.0.161.0: al posto dell'anno di nascita il giorno (sotto 100.000: js/nascita.js), in fondo il luogo
function dbPlRow(x) { nsFill(x); return [x.id, x.nome, x.cognome, x.ruolo, x.lato, x.dn, Math.round(x.pa * 10), atEnc(x.at, AK), x.cl, x.ct, x.js, x.h.flat(), (x.amico ? 1 : 0) | (x.mate ? 2 : 0), x.rit || 0, dbExt(x), x.lu]; }
function dbCoRow(z) { nsFill(z); return [z.id, z.name, z.style, z.mod, z.dn, CAK.map(([k]) => String.fromCharCode(40 + z.a[k] * 4)).join(''), z.cl, z.job, z.since, z.h.flat(), z.lu]; }
function dbNato(x, n, lu) { if (n < 1e5) { x.dn = n; x.nato = nsNato(n); } else x.nato = n / 100; if (lu) x.lu = lu; return x; }   // le righe di prima hanno l'anno × 100
function dbHead() { return JSON.stringify({ g: DB.gid, n: DB.next, v: DB.v, tm: DB.tierMean, pl: 0, co: Object.values(DB.co).map(dbCoRow), nw: DB.news, tr: DB.tr || [] }); }
function dbEncode() {
  return dbHead().replace('"pl":0', '"pl":' + JSON.stringify(Object.values(DB.pl).map(dbPlRow)));
}
let DB_ASY = 0;
function dbDecHead(o) {
  const D = { gid: o.g, next: o.n, v: o.v || 1, tierMean: o.tm, pl: {}, co: {}, news: o.nw || [], tr: o.tr || [] };
  o.co.forEach(a => { const h = []; for (let i = 0; i < a[9].length; i += 3) h.push(a[9].slice(i, i + 3));
    D.co[a[0]] = dbNato({ id: a[0], name: a[1], style: a[2], mod: a[3], nato: 0, a: atDec(a[5], CAK.map(c => c[0])), cl: a[6], job: a[7], since: a[8], h }, a[4], a[10]); });
  return D;
}
function dbDecPl(D, l) {
  l.forEach(a => { const h = []; for (let i = 0; i < a[11].length; i += 4) h.push(a[11].slice(i, i + 4));
    const x = { id: a[0], nome: a[1], cognome: a[2], ruolo: a[3], lato: a[4], nato: 0, pa: a[6] / 10, at: atDec(a[7], AK), cl: a[8], ct: a[9], js: a[10], h };
    dbNato(x, a[5], a[15]); if (a[12] & 1) x.amico = 1; if (a[12] & 2) x.mate = 1; if (a[13]) x.rit = a[13];
    if (a[14]) Object.assign(x, a[14]);
    x.ovr = Math.round(ovrOf(x.at, x.ruolo) * 10) / 10; D.pl[x.id] = x; });
}
function dbDecode(json) { const o = JSON.parse(json), D = dbDecHead(o); dbDecPl(D, o.pl); return D; }
// LZW → testo compatto (sincrono, nessuna libreria)
function lzwPack(s) {
  const alpha = [...new Set(s)], ai = new Map(); alpha.forEach((ch, i) => ai.set(ch.charCodeAt(0), i));
  // dizionario con chiavi numeriche (prefisso * 65536 + carattere): veloce anche su qualche MB
  const d = new Map(); let n = alpha.length, w = -1; const out = [];
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (w < 0) { w = ai.get(c); continue; }
    const key = w * 65536 + c, hit = d.get(key);
    if (hit !== undefined) w = hit; else { out.push(w); d.set(key, n++); w = ai.get(c); }
  }
  if (w >= 0) out.push(w);
  let r = String.fromCharCode(0x100 + alpha.length) + alpha.map(ch => String.fromCharCode(0x100 + ch.charCodeAt(0))).join('');
  const parts = [];
  for (const v of out) parts.push(v < 30000 ? String.fromCharCode(0x100 + v) : String.fromCharCode(0x100 + 30000 + (v >> 15)) + String.fromCharCode(0x100 + (v & 32767)));
  return r + parts.join('');
}
function lzwUnpack(t) {
  let p = 0; const na = t.charCodeAt(p++) - 0x100, dict = [];
  for (let i = 0; i < na; i++) dict.push(String.fromCharCode(t.charCodeAt(p++) - 0x100));
  const next = () => { const v = t.charCodeAt(p++) - 0x100; return v < 30000 ? v : ((v - 30000) << 15) + (t.charCodeAt(p++) - 0x100); };
  if (p >= t.length) return '';
  let w = dict[next()]; const out = [w];
  while (p < t.length) { const k = next(); const e = k < dict.length ? dict[k] : w + w[0]; out.push(e); dict.push(w + e[0]); w = e; }
  return out.join('');
}
/* V.0.22.0: l'anagrafe (con tante più squadre) si salva in IndexedDB, che non ha il limite di 5 MB di localStorage.
   All'apertura della pagina si legge in anticipo (DB_READY); se IndexedDB non c'è si usa localStorage come prima. */
const IDB = { db: null, ready: null, cache: undefined, ok: typeof indexedDB !== 'undefined' };
function idbOpen() {
  if (IDB.ready) return IDB.ready;
  // V.0.139.1: sul telefono a volte l'archivio non risponde (dopo un aggiornamento o una pausa lunga): si ritenta da soli, poi IDB.hang dice che non è una partita vuota
  const me = IDB.ready = new Promise(res => {
    let done = false, n = 0; const fin = (d, hang) => { if (done) { if (d) d.close(); return; } done = true; IDB.db = d; IDB.hang = !!hang; res(d); };
    const go = () => {
      if (done) return; if (n++ >= 4) return fin(null, true);
      try { const r = indexedDB.open('gpverse_gpcalcio', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => { const d = r.result; d.onclose = () => { if (IDB.db === d) { IDB.db = null; IDB.ready = null; } }; fin(d); }; r.onerror = () => { if (!done) IDB.ok = false; fin(null); }; } catch (e) { IDB.ok = false; return fin(null); }
      setTimeout(go, 2500);
    };
    go();
  });
  return me;
}
// una richiesta all'archivio; se il collegamento era caduto (il telefono lo chiude quando l'app resta in pausa) si riapre e si riprova una volta
function idbTry(mode, run, bad, again) {
  return idbOpen().then(db => db ? new Promise(res => {
    const ko = () => { if (again) { if (mode === 'readonly') IDB.hang = true; return res(bad); } if (IDB.db === db) { IDB.db = null; IDB.ready = null; } res(idbTry(mode, run, bad, true)); };
    try { run(db.transaction('kv', mode), res, ko); } catch (e) { ko(); }
  }) : bad);
}
function idbGet(k) { return idbTry('readonly', (tx, res, ko) => { const q = tx.objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = ko; tx.onabort = ko; }, undefined); }
function idbPut(k, v) { return idbTry('readwrite', (tx, res, ko) => { tx.objectStore('kv').put(v, k); tx.oncomplete = () => res(true); tx.onabort = () => tx.error && tx.error.name === 'QuotaExceededError' ? res(false) : ko(); }, false); }
/* V.0.139.3: il salvataggio va in archivio a pezzi. Prima tutta la partita diventava un testo solo da decine di MB, copiato più volte: sul telefono la memoria non bastava.
   Sotto la chiave resta un indice { v: 2, n, slot, keys }, i pezzi stanno in «chiave#slot+numero». L'anagrafe usa due scomparti (a, b): quello buono si lascia solo quando l'altro è completo */
const pkKey = (k, slot, i) => k + '#' + slot + String(i).padStart(5, '0'), pkAll = (k, slot) => IDBKeyRange.bound(k + '#' + slot, k + '#' + slot + '\uffff');
function idbRead(k) {
  return idbTry('readonly', (tx, res, ko) => { const st = tx.objectStore('kv'), q = st.get(k); q.onerror = ko; tx.onabort = ko;
    q.onsuccess = () => { const m = q.result; if (!m || typeof m !== 'object' || m.v !== 2) return res(typeof m === 'string' ? m : null);
      const g = st.getAll(pkAll(k, m.slot)); g.onerror = ko; g.onsuccess = () => res(g.result.length === m.n ? { m, parts: g.result } : null); }; }, null);
}
const idbReadAll = () => Promise.all([idbRead(DB_KEY).then(v => { IDB.cache = v; if (v && v.m) IDB.slot = v.m.slot; }), idbRead('S:' + GAME.saveKey).then(v => { IDB.scache = v; })]);
// un'unica operazione: o passa tutta o resta il salvataggio di prima. gen() dà i pezzi uno per volta, così ognuno si può buttare subito
function idbPutParts(k, slot, gen, old) {
  return idbTry('readwrite', (tx, res, ko) => {
    const st = tx.objectStore('kv'), m = { v: 2, slot, n: 0 }; tx.oncomplete = () => res(true); tx.onabort = () => tx.error && tx.error.name === 'QuotaExceededError' ? res(false) : ko();
    try {
      st.delete(pkAll(k, slot)); for (const p of gen(m)) st.put(p, pkKey(k, slot, m.n++));
      st.put(m, k); if (old) st.delete(pkAll(k, old));
    } catch (e) { if (typeof gpErr === 'function') gpErr(202, e, false); try { tx.abort(); } catch (x) { ko(); } }   // mai un salvataggio a metà
  }, false);
}
// la partita (S): gli elenchi lunghi (club, campionati) a pezzi, il resto insieme
function sParts(s) {
  return function* (m) {
    const big = Object.keys(s).filter(k => Array.isArray(s[k]) && s[k].length > 400), base = Object.assign({}, s); big.forEach(k => { base[k] = []; }); m.keys = [null];
    yield JSON.stringify(base);
    for (const k of big) for (let i = 0; i < s[k].length; i += 400) { m.keys.push(k); yield JSON.stringify(s[k].slice(i, i + 400)); }
  };
}
function sJoin(c) { const o = JSON.parse(c.parts[0]); for (let i = 1; i < c.parts.length; i++) { const l = o[c.m.keys[i]]; for (const x of JSON.parse(c.parts[i])) l.push(x); } return o; }
function sSave() { const s = S; return dbFase(idbPutParts('S:' + GAME.saveKey, 's', sParts(s))); }
const DB_CH = 1500, dbChunk = (d, ids, i) => JSON.stringify(ids.slice(i, i + DB_CH).map(id => d.pl[id]).filter(Boolean).map(dbPlRow));
function dbJoin(c) { const D = dbDecHead(JSON.parse(c.parts[0])); for (let i = 1; i < c.parts.length; i++) dbDecPl(D, JSON.parse(c.parts[i])); return D; }
// se l'app muore mentre salva, il codice d'errore lo dice
let SAVE_N = 0;
function dbFase(p) { if (typeof gpFase !== 'function' || typeof GPE === 'undefined') return p; if (GPE.fase === 'gioco' || SAVE_N) { SAVE_N++; gpFase('salvataggio'); return p.then(r => { SAVE_N--; if (!SAVE_N && GPE.fase === 'salvataggio') gpFase('gioco'); return r; }); } return p; }
// V.0.40.0: le copie in memoria dei salvataggi (decine di MB) servono solo per aprire la partita: dopo si buttano e, se serve riaprire, si rileggono
function dbReadyFresh() { return DB_READY.then(() => IDB.dropped && IDB.ok ? idbReadAll().then(() => { IDB.dropped = false; }).catch(() => { }) : null); }
function idbDrop() { if (IDB.ok) { IDB.cache = null; IDB.scache = null; IDB.dropped = true; } }
const DB_READY = IDB.ok ? idbReadAll().catch(() => { IDB.cache = null; }) : Promise.resolve();
// in localStorage serve compresso (lento con tante squadre)
function dbSaveLs() { try { const t = lzwPack(dbEncode()); localStorage.setItem(DB_KEY, t); IDB.cache = t; } catch (e) { if (typeof gpErr === 'function') gpErr(202, e, false); if (typeof toast === 'function') toast('⚠ Spazio del browser pieno: esporta la partita dal Menu.'); } }
function dbSaved(ok, d, old) { if (ok) { try { localStorage.removeItem(DB_KEY); } catch (e) { } return true; } IDB.slot = old; IDB.ok = false; if (DB === d) dbSaveLs(); return false; }
// subito, tutto insieme (quando la pagina si chiude o prima di cambiare carriera)
function dbSaveNow() {
  if (!DB || WK_BUSY) return Promise.resolve(false);
  DB_ASY++; const d = DB; d.dirty = false;
  if (!IDB.ok) { dbSaveLs(); return Promise.resolve(true); }
  const old = IDB.slot, slot = old === 'a' ? 'b' : 'a'; IDB.slot = slot; idbDrop();
  return dbFase(idbPutParts(DB_KEY, slot, function* () { yield dbHead(); const ids = Object.keys(d.pl); for (let i = 0; i < ids.length; i += DB_CH) yield dbChunk(d, ids, i); }, old)).then(ok => dbSaved(ok, d, old));
}
// con calma, un pezzo per volta. Se nel frattempo la partita cambia si lascia perdere (vale ancora l'altro scomparto) e si rifà dopo
async function dbSaveCalm() {
  const tok = ++DB_ASY, d = DB, key = () => DB.v + ':' + DB.next + ':' + S.season + ':' + S.week, k0 = key(), ids = Object.keys(d.pl), old = IDB.slot, slot = old === 'a' ? 'b' : 'a';
  const live = () => tok === DB_ASY && DB === d && S && !WK_BUSY && key() === k0, put = (i, p) => idbTry('readwrite', (tx, res, ko) => { const st = tx.objectStore('kv'); if (!i) st.delete(pkAll(DB_KEY, slot)); st.put(p, pkKey(DB_KEY, slot, i)); tx.oncomplete = () => res(true); tx.onabort = () => tx.error && tx.error.name === 'QuotaExceededError' ? res(false) : ko(); }, false);
  let n = 0;
  if (!(await put(n++, dbHead()))) return live() ? dbSaved(false, d, old) : null;
  for (let i = 0; i < ids.length; i += DB_CH) { await new Promise(r => setTimeout(r, 0)); if (!live()) return null; if (!(await put(n++, dbChunk(d, ids, i)))) return live() ? dbSaved(false, d, old) : null; }
  if (!live()) return null;
  d.dirty = false; IDB.slot = slot; idbDrop();
  return idbTry('readwrite', (tx, res, ko) => { const st = tx.objectStore('kv'); st.put({ v: 2, slot, n }, DB_KEY); if (old) st.delete(pkAll(DB_KEY, old)); tx.oncomplete = () => res(true); tx.onabort = ko; }, false).then(ok => dbSaved(ok, d, old));
}
function dbSaveSoon() {
  if (!DB || !DB.dirty) return; clearTimeout(dbSaveSoon.t);
  if (typeof window === 'undefined' || !IDB.ok) { dbSaveSoon.t = setTimeout(dbSaveNow, 60); return; }
  dbSaveSoon.t = setTimeout(() => { if (!DB) return; dbSaveSoon.t = null; if (WK_BUSY) return dbSaveSoon(); dbFase(dbSaveCalm()).then(r => { if (r == null && DB && DB.dirty && !dbSaveSoon.t) dbSaveSoon(); }); }, WK_BUSY ? 1500 : 60);
}
function dbLoad() {
  try { const t = IDB.cache != null ? IDB.cache : localStorage.getItem(DB_KEY); if (!t) return null; const D = t.parts ? dbJoin(t) : dbDecode(t[0] === '{' ? t : lzwUnpack(t)); return D.gid === S.gameId ? D : null; } catch (e) { return null; }
}
function dbExport() { return DB ? lzwPack(dbEncode()) : null; }
function dbImport(t) { DB = t ? dbDecode(lzwUnpack(t)) : null; if (DB) { DB.gid = S.gameId; DB.dirty = true; } }

/* V.0.42.0: ogni società con l'obbligo degli under ne ha qualcuno in rosa (quelli richiesti più due).
   Prima le rose generate non ne avevano quasi: la regola non si poteva rispettare. Si pesca dal vivaio della società; se non basta, si tessera un ragazzo nuovo */
function dbUnderFillClub(c, idx, kmap) {
  if (!c || c.nat || typeof undNeed !== 'function') return 0;
  const need = undNeed(c.tier); if (!need) return 0;
  const lim = undRule(c.tier)[1], list = (idx || dbIndex()).get(c.id) || [], want = need + 2;
  let have = list.filter(x => ageAtNato(x.nato) < lim).length, n = 0;
  if (have >= want || list.length < 11) return 0;
  const lvl = list.reduce((a, x) => a + x.ovr, 0) / list.length;
  let kids = [];
  if (kmap) kids = (kmap.get(c.id) || []).filter(x => x.cl === -3 && x.yk !== 'fem' && ageAtNato(x.nato) < lim);
  else for (const id in DB.pl) { const x = DB.pl[id]; if (x.cl === -3 && x.yk !== 'fem' && x.yc === c.id && ageAtNato(x.nato) >= 17 && ageAtNato(x.nato) < lim) kids.push(x); }
  kids.sort((a, b) => b.ovr - a.ovr);
  while (have < want && n < 6) {
    const k = kids.shift();
    if (k) { k.cl = c.id; k.ct = 2; delete k.yk; delete k.yc; if (typeof ytDirty === "function") ytDirty(); }
    else dbNewPlayer({ ruolo: pick(['D', 'D', 'C', 'C', 'A', 'P']), ovr: Math.max(8, lvl - 7 + gauss() * 3), age: Math.min(lim - 0.6, 18 + Math.floor(R() * 2)), cl: c.id, ct: 2 });
    have++; n++;
  }
  if (n) dbTouch();
  return n;
}
function dbUnderFill() {
  if (!dbOn()) return 0; const idx = dbIndex(), km = new Map(); let n = 0;
  for (const id in DB.pl) { const x = DB.pl[id]; if (x.cl === -3 && x.yk !== 'fem' && x.yc != null && ageAtNato(x.nato) >= 17) { let l = km.get(x.yc); if (!l) km.set(x.yc, l = []); l.push(x); } }
  S.clubs.forEach(c => { if (c.tier >= 3 && c.tier <= 6) n += dbUnderFillClub(c, idx, km); }); return n;
}
