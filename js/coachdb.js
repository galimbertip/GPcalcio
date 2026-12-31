/* Novanta — l'anagrafe anche per l'allenatore (V.0.17.2)
   La prima squadra che alleni è fatta dei giocatori veri dell'anagrafe (gli stessi che vedi nelle schede, nel
   mercato degli altri e nelle carriere): la rosa dell'allenatore è collegata giocatore per giocatore (x.db).
   Il mercato pesca dall'anagrafe: categorie vicine, svincolati, giovani delle serie inferiori, estero.
   Ogni settimana la rosa e l'anagrafe si allineano: chi arriva entra nel club anche nell'anagrafe, chi parte va dove
   l'hai mandato (cessione, prestito, contropartita) o tra gli svincolati; livello ed età restano gli stessi.
   Le altre squadre fanno mercato tra loro ma non toccano la tua: la rosa la decidi tu con il DS. */

function coachCid() {
  const co = S.mode === 'coach' && S.coach, j = co && co.job;
  return j && j.team === 'S' ? j.clubId : null;
}
// da giocatore dell'anagrafe a giocatore della tua rosa
function dbToCoach(d) {
  return { id: 'd' + d.id, db: d.id, nome: d.nome, cognome: d.cognome, ruolo: d.ruolo, lato: d.lato, nato: d.nato, eta: plEta(d), ovr: d.ovr, pot: Math.max(d.ovr, d.pa || d.ovr),
    at: Object.assign({}, d.at), atO: d.ovr, inj: 0, pres: 0, gol: 0 };
}
function coachRosterFromDB(cid) { return rosterOf(cid).filter(d => !d.ln || d.ln.o !== cid).map(dbToCoach); }
// dove va un giocatore che lascia la rosa (lo segnano cessioni, prestiti, contropartite, svincoli)
function coachDbOut(x, to, t) { if (!x || x.db == null || !S.coach) return; (S.coach.dbOut = S.coach.dbOut || {})[x.db] = [to, t]; }
// allinea la rosa dell'allenatore e l'anagrafe
function coachDbSync() {
  if (typeof dbOn !== 'function' || !dbOn()) return;
  const cid = coachCid(), co = S.coach, t = co && co.team; if (cid == null || !t || !t.roster) return;
  const m = co.cm, out = (m && m.out) || [], legacy = !co.dbLinked, linked = new Set();
  // chi è in rosa: collegato e nel club
  t.roster.forEach(x => {
    if (x.agg) return;                                   // aggregati dal vivaio: per una partita sola
    let d = x.db != null ? DB.pl[x.db] : null;
    if (!d) { d = dbNewPlayer({ ruolo: x.ruolo, ovr: Math.max(3, x.ovr), age: (x.eta || 24) + 0.4, cl: cid, nome: x.nome, cognome: x.cognome, lato: x.lato, ct: 2 }); x.db = d.id; x.nato = d.nato; if (legacy) delete d.js; }
    if (d.cl !== cid) { dbMove(d, cid, x.loanIn ? 'prestito' : 'acquisto'); if (x.loanIn && x.from >= 0) d.ln = { o: x.from, u: S.season }; else delete d.ln; }
    if (Math.abs(d.ovr - x.ovr) > 0.3) { const k = x.ovr / Math.max(1, d.ovr); AK.forEach(a => { if (d.at[a] != null) d.at[a] = Math.round(clamp(d.at[a] * k, 1, 20) * 4) / 4; }); d.ovr = plOvr(d); }
    if (x.eta != null && Math.abs(plEta(d) - x.eta) >= 1) d.nato = Math.round((S.season + 0.67 + Math.max(0, S.week - 1) / 52 - x.eta - 0.5) * 100) / 100, d.dn = null;
    linked.add(d.id);
  });
  // i nostri in prestito altrove
  out.forEach(x => { const d = x.db != null && DB.pl[x.db]; if (!d) return; linked.add(d.id); const to = x.ln && x.ln.cl; if (to != null && d.cl !== to && club(to)) { dbMove(d, to, 'prestito'); d.ln = { o: cid, u: S.season }; } });
  // nel club per l'anagrafe ma non più in rosa: dove l'hai mandato, altrimenti svincolato (al primo collegamento si tolgono e basta)
  rosterOf(cid).slice().forEach(d => {
    if (linked.has(d.id) || (d.ln && d.ln.o !== cid)) return;
    if (legacy) { delete DB.pl[d.id]; return; }
    const o = (co.dbOut || {})[d.id];
    if (o && o[0] === -2) { delete DB.pl[d.id]; return; }   // ritirato
    dbMove(d, o && club(o[0]) ? o[0] : -1, o ? o[1] : 'svincolato'); if (o && o[1] !== 'prestito') delete d.ln;
  });
  co.dbOut = {}; co.dbLinked = true; DB._idx = null; dbTouch();
}

/* ---------- il mercato dall'anagrafe ---------- */
function cmFromDB(d, c, o) {
  o = o || {};
  const fc = d.cl >= 0 ? club(d.cl) : null, fromT = fc ? (fc.nat ? c.tier : fc.tier) : c.tier, eta = plEta(d), let_ = S.coach.attrs.let || 10, err = 1.5 + (20 - let_) / 4 + (o.low ? 0.5 : 0);
  const rk = fc && typeof plRank === 'function' ? plRank(d) : null;
  return { id: 'cm' + d.id, db: d.id, nome: d.nome, cognome: d.cognome, ruolo: d.ruolo, lato: d.lato, nato: d.nato, eta, ovr: d.ovr, pot: Math.max(d.ovr, d.pa || d.ovr), at: Object.assign({}, d.at), atO: d.ovr,
    from: fc ? d.cl : -1, fromT, list: !!fc && (rk === 'ris' || R() < 0.25), low: o.low ? 1 : 0,
    fee: fc ? Math.round(playerValue(d.ovr, eta, fromT) * rnd(0.85, 1.2) * (rk === 'ris' ? 0.85 : 1) / 500) * 500 : 0,
    wage: Math.round(salaryFor(c.tier, d.ovr) * rnd(0.85, 1.25) * (o.low ? 0.75 : 1) / 100) * 100,
    loan: !!fc && (eta <= 23 || fromT < c.tier) && R() < 0.65, est: Math.round(d.ovr + gauss() * err), err: Math.round(err), kn: fc && fromT === c.tier ? 25 : 0 };
}
// giocatori dell'anagrafe adatti alla tua squadra (o.zone, o.amax, o.r, o.low)
function cmDbPick(c, n, o) {
  o = o || {};
  const cid = c.id, str = club(cid).str, busy = new Set(((S.coach.cm && S.coach.cm.pool) || []).map(x => x.db));
  const okClub = z => z && z.id !== cid && (o.zone === 'est' ? (z.nat || null) !== cmNat() : (z.nat || null) === cmNat() && (o.low ? z.tier >= c.tier + 2 && z.tier <= c.tier + 4 : Math.abs(z.tier - c.tier) <= 1) && (!o.zone || o.zone === 'all' || cmZone(z) === o.zone));
  const L = [];
  for (const id in DB.pl) {
    const d = DB.pl[id]; if (busy.has(d.id) || d.ln || d.pre || d.cl === -2 || d.cl === -3) continue;
    if (o.r && d.ruolo !== o.r) continue;
    const eta = plEta(d); if (o.amax && eta > o.amax) continue;
    if (d.cl === -1) { if (o.low || o.zone === 'est' || eta > 34 || d.ovr < str - 8 || d.ovr > str + 6) continue; }
    else if (!okClub(club(d.cl))) continue;
    else if (o.low ? (eta > 22 || (d.pa || d.ovr) < str - 3) : (d.ovr < str - 7 || d.ovr > str + 6)) continue;
    L.push(d);
  }
  return shuffle(L).slice(0, n);
}
function cmDbPool(m, c) {
  m.pw = S.season * 60 + S.week; const L = [];
  const add = (r, n, o) => cmDbPick(c, n, Object.assign({ r }, o)).forEach(d => L.push(cmFromDB(d, c, o)));
  add('P', 3); add('D', 8); add('C', 9); add('A', 7);
  // svincolati
  const fr = shuffle(freeAgents().filter(d => plEta(d) <= 34 && Math.abs(d.ovr - c.str) < 7)).slice(0, 8); fr.forEach(d => L.push(cmFromDB(d, c)));
  // giovani delle serie inferiori
  if (c.tier < TIERS.length - 2) ['D', 'D', 'C', 'C', 'C', 'A', 'A', 'P'].forEach(r => add(r, 1, { low: 1 }));
  m.pool = m.pool.filter(x => m.req.some(q => q.id === x.id) || (m.sc || []).some(q => q.id === x.id) || x.rpt).concat(L);
}
