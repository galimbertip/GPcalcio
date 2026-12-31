/* Novanta — il mercato da allenatore (V.0.12.1)
   In Italia l'allenatore non compra da solo: indica al direttore sportivo chi vuole e chi può partire.
   - Pagina Mercato (primo allenatore della prima squadra): sessioni vere, budget per i cartellini e spazio per gli ingaggi
     che la società ti mette a disposizione, ricerca con filtri e livello stimato (più preciso se sai leggere le partite).
   - "Chiedi al DS" (acquisto o prestito): la risposta arriva la settimana dopo. Il DS può dire sì, dirti che non ci sono i soldi
     (e proporti un'alternativa), che la società non vende o che il giocatore non vuole venire.
   - In uscita: segni chi è in vendita, chi va in prestito e chi è incedibile; le offerte arrivano in Posta e decidi tu.
   - I prestiti rientrano a fine stagione. */

function cmOn() { const co = S.coach, j = co && co.job; return !!(j && j.role === 'capo' && j.team === 'S' && co.team); }
const CM_BUDGET = [14e6, 2.2e6, 380e3, 50e3, 12e3, 5e3, 2500, 1200, 600];
function cmDS(c) { if (!c.dsN) c.dsN = (c.nat && typeof natPerson === 'function' && natPerson(c.nat)) || pick(NOMI) + ' ' + pick(COGNOMI); if (c.dsQ == null) c.dsQ = Math.round(rnd(0.45, 0.95) * 100) / 100; return c.dsN; }
function cmState() {
  const co = S.coach, j = co.job, c = club(j.clubId);
  let m = co.cm;
  if (!m || m.club !== j.clubId) m = co.cm = { club: j.clubId, win: '', budget: 0, spent: 0, wage: 0, wused: 0, pool: [], pw: -99, req: [], marks: {}, log: [], out: [], back: [] };
  const s = mkSess(c.tier), wk = s.open ? S.season + ':' + s.open.k : '';
  if (s.open && m.win !== wk) {
    // nuova sessione: la società fissa il budget (più alto se si fida di te e se il club è grande)
    const conf = co.board ? co.board.conf : 55, big = clamp(1 + (c.str - fxBase(c)) / 10, 0.5, 2.5), win = s.open.k === 'inv' ? 0.45 : 1;
    const left = Math.max(0, m.budget - m.spent);   // quello che resta (anche gli incassi delle cessioni) rimane a disposizione
    m.base = Math.round(CM_BUDGET[c.tier] * big * (0.6 + conf / 100) * win / 500) * 500; m.carry = Math.round(left / 500) * 500; m.inc = 0;
    m.due = (m.inst || []).shift() || 0; m.budget = Math.max(0, m.base + m.carry - m.due); m.spent = 0;   // rate e riscatti degli acquisti passati
    if (s.open.k === 'est' || !m.wage) { m.wage = Math.round(salaryFor(c.tier, TIERS[c.tier].base) * 2.2 * big * (0.7 + conf / 160) / 100) * 100; m.wused = 0; }
    m.win = wk; m.pw = -99;
    addMsg('DS — ' + c.name, s.open.n + ': il budget', `Mister, per la ${s.open.n.toLowerCase()} la società ci mette a disposizione ${eur(m.budget)} per i cartellini e ${eur(m.wage - m.wused)} di ingaggi annui in più. Dimmi chi ti serve: tratto io. (Pagina Mercato.)`);
  }
  if (S.season * 60 + S.week - m.pw >= 4) cmPool(m, c);
  return m;
}
// un giocatore sul mercato (o segnalato da un osservatore: o.zone, o.amax, o.young)
function cmMk(c, r, free, o) {
    o = o || {};
    const str = club(S.coach.job.clubId).str, let_ = S.coach.attrs.let || 10, err = 1.5 + (20 - let_) / 4;
    const up = R() < 0.25, fromT = free ? c.tier : clamp(c.tier + (up ? -1 : R() < 0.35 ? 1 : 0), 0, TIERS.length - 1);
    const zone = o.zone === 'est' ? S.clubs.filter(x => (x.nat || null) !== cmNat() && Math.abs(x.str - str) < 9) : null;
    const pool = zone && zone.length ? zone : S.clubs.filter(x => (x.nat || null) === cmNat() && x.tier === fromT && x.id !== c.id && (!o.zone || o.zone === 'all' || cmZone(x) === o.zone));
    const from = free ? -1 : (pick(pool.length ? pool : itc().filter(x => x.tier === fromT && x.id !== c.id)) || {}).id;
    const eta = o.amax ? rint(Math.min(18, o.amax), o.amax) : rint(18, 33), ovr = Math.round((str + gauss() * 3.5 + (up ? 4 : 0) + (free ? -2 : 0) + (eta > 30 ? -1 : 0) + (o.young && eta < 21 ? -2 : 0)) * 10) / 10;
    const fee = free ? 0 : Math.round(playerValue(ovr, eta, fromT) * rnd(0.85, 1.2) * (o.cheap ? 0.85 : 1) / 500) * 500;
    const wage = Math.round(salaryFor(c.tier, ovr) * rnd(0.85, 1.25) / 100) * 100;
    const list = !free && R() < 0.35;   // la sua società lo ha messo sul mercato
    return { list, id: 'cm' + (++S.npcId), nome: pick(NOMI), cognome: pick(COGNOMI), ruolo: r, eta, ovr, pot: eta < 23 ? ovr + rnd(1, 8) : ovr, from: from == null ? -1 : from, fromT, fee, wage,
      loan: !free && (eta <= 23 || fromT < c.tier) && R() < 0.7, est: Math.round(ovr + gauss() * err), err: Math.round(err), kn: from >= 0 && fromT === c.tier ? 25 : 0, lato: r === 'P' ? 'c' : pick(r === 'A' ? ['s', 'c', 'd'] : ['s', 'c', 'c', 'd']) };
}
function cmLow(c, r) {
  const t = clamp(c.tier + rint(2, 4), 0, TIERS.length - 1), from = pick(itc().filter(x => x.tier === t)) || {}, eta = rint(17, 22);
  const ovr = Math.round((c.str - rnd(4, 9)) * 10) / 10, let_ = S.coach.attrs.let || 10, err = 2 + (20 - let_) / 4;
  return { list: R() < 0.5, low: 1, id: 'cm' + (++S.npcId), nome: pick(NOMI), cognome: pick(COGNOMI), ruolo: r, eta, ovr, pot: ovr + rnd(5, 14), from: from.id != null ? from.id : -1, fromT: t,
    fee: Math.round(playerValue(ovr, eta, t) * rnd(0.8, 1.3) / 500) * 500, wage: Math.round(salaryFor(c.tier, ovr) * rnd(0.6, 0.9) / 100) * 100, loan: R() < 0.3,
    est: Math.round(ovr + gauss() * err), err: Math.round(err), kn: 0, lato: r === 'P' ? 'c' : pick(['s', 'c', 'c', 'd']) };
}
function cmZone(x) { return x.nat ? 'est' : x.geo == null ? 'all' : x.geo > 44.3 ? 'nord' : x.geo > 41.6 ? 'centro' : 'sud'; }
function cmPool(m, c) {
  if (typeof dbOn === 'function' && dbOn() && typeof cmDbPool === 'function') return cmDbPool(m, c);   // dall'anagrafe
  m.pw = S.season * 60 + S.week; const L = [];
  const mk = (r, free) => cmMk(c, r, free);
  ['P', 'P', 'P', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'A', 'A', 'A', 'A', 'A', 'A', 'A'].forEach(r => L.push(mk(r, false)));
  ['P', 'D', 'D', 'C', 'C', 'C', 'A', 'A'].forEach(r => L.push(mk(r, true)));
  // giovani delle serie inferiori: costano poco, oggi valgono meno ma possono crescere
  if (c.tier < TIERS.length - 2) ['D', 'D', 'C', 'C', 'C', 'A', 'A', 'P'].forEach(r => L.push(cmLow(c, r)));
  // chi era già stato chiesto resta in lista
  m.pool = m.pool.filter(x => m.req.some(q => q.id === x.id) || (m.sc || []).some(q => q.id === x.id) || x.rpt || x.seg).concat(L);   // restano i seguiti e quelli con la relazione
}
// quello che sai di un giocatore: più lo conosci, più la stima del livello è stretta
function cmErr(x) { return Math.max(1, Math.round(x.err * (1 - (x.kn || 0) / 110))); }
function cmEst(x) { const k = (x.kn || 0) / 100; return Math.round(x.est * (1 - k) + x.ovr * k); }
function cmRange(x) { const e = cmEst(x), d = cmErr(x); return (e - d) + '–' + (e + d); }
const CM_SCOUTS = [4, 3, 2, 2, 1, 1, 1, 1, 1];
function cmScouts() { return CM_SCOUTS[club(S.coach.job.clubId).tier] || 1; }
// la relazione dell'osservatore: livello, posizioni, punti forti e deboli, carattere, confronto con la rosa
function cmReport(x, who) {
  x.kn = Math.max(x.kn || 0, 85);
  const at = cmAt(x), ks = Object.keys(at).filter(k => (k !== 'rif' && k !== 'pre') || x.ruolo === 'P').sort((a, b) => at[b] - at[a]);
  const nm = k => ATTRS.find(a => a[0] === k)[1].toLowerCase(), g = bestPos(x), pl = posList(x, 13);
  const t = S.coach.team, peers = t.roster.filter(z => bestPos(z) === g || posFit(z, g) >= 15).sort((a, b) => b.ovr - a.ovr);
  const better = peers.filter(z => z.ovr > x.ovr + 0.5).length, cmp = !peers.length ? `non abbiamo un ${PG[g].toLowerCase()} di ruolo: coprirebbe un buco` : better === 0 ? `sarebbe il migliore dei nostri in quella posizione (meglio di ${peers[0].cognome})` : better === 1 ? `sarebbe il secondo in quella posizione, dietro a ${peers[0].cognome}` : `partirebbe dietro a ${peers.slice(0, better).map(z => z.cognome).join(', ')}`;
  const car = at.det >= 15 ? 'molto determinato, un professionista' : at.det >= 10 ? 'serio' : 'discontinuo, va motivato';
  const val = x.fee ? (x.fee > playerValue(x.ovr, x.eta, x.fromT) * 1.25 ? 'il prezzo è alto per quello che vale' : x.fee < playerValue(x.ovr, x.eta, x.fromT) * 0.85 ? 'a questo prezzo è un affare' : 'il prezzo è giusto') : 'è svincolato: niente cartellino';
  const verdict = better === 0 ? 'Lo consiglio.' : better === 1 && x.eta <= 24 ? 'Buon investimento per crescere.' : better >= 2 ? 'Non ci serve: abbiamo di meglio.' : 'Utile come ricambio.';
  x.rpt = { lv: cmRange(x), pos: pl.map(k => PG[k]).join(', ') || PG[g], plus: ks.slice(0, 3).map(nm).join(', '), minus: ks.slice(-2).map(nm).join(', '), car, cmp, val, verdict };
  return `${who} ha visto ${x.nome} ${x.cognome} (${x.eta} anni, ${x.from >= 0 ? club(x.from).name : 'svincolato'}).\n\nLivello: ${x.rpt.lv} (su una scala in cui la nostra squadra vale ${Math.round(club(S.coach.job.clubId).str)}).\nPosizioni: ${x.rpt.pos}.\nPunti forti: ${x.rpt.plus}. Punti deboli: ${x.rpt.minus}.\nCarattere: ${car}.\nDa noi: ${cmp}.\nSoldi: ${val} (${x.fee ? eur(x.fee) : '—'}, ingaggio ${eur(x.wage)}).\n\n${verdict}`;
}
// il parere del DS prima di trattare (se non lo conosce, prima va a vederlo)
function cmOpinion(x) {
  const c = club(S.coach.job.clubId), q = c.dsQ || 0.7, est = x.ovr + gauss() * (1 - q) * 4;
  const g = bestPos(x), t = S.coach.team, peers = t.roster.filter(z => bestPos(z) === g).sort((a, b) => b.ovr - a.ovr), top = peers[0];
  const fair = x.fee ? x.fee / Math.max(1, playerValue(x.ovr, x.eta, x.fromT)) : 0;
  let s = `Ho visto ${x.cognome}. `;
  s += est > c.str + 3 ? 'È forte, per noi sarebbe un titolare. ' : est > c.str - 1 ? 'È un buon giocatore, da titolare o quasi. ' : est > c.str - 5 ? 'È un giocatore normale: da rotazione. ' : 'Sinceramente non mi convince: è sotto il livello della squadra. ';
  if (top) s += top.ovr > est + 1 ? `Nel suo ruolo ${top.cognome} mi sembra più forte. ` : `Nel suo ruolo sarebbe davanti a ${top.cognome}. `; else s += `Ci manca proprio un ${PG[g].toLowerCase()}. `;
  if (x.fee) s += fair > 1.25 ? 'Chiedono troppo. ' : fair < 0.85 ? 'Il prezzo è buono. ' : 'Il prezzo è in linea. ';
  if (x.eta >= 31) s += 'Attenzione all\'età: contratto breve. ';
  const m = S.coach.cm, left = m ? cmLeft(m) : null; if (left && (x.fee > left.fee || x.wage > left.wage)) s += x.fee > left.fee ? `Però costa ${eur(x.fee)} e a budget abbiamo ${eur(left.fee)}. ` : `Però chiede ${eur(x.wage)} l'anno e nel tetto ingaggi restano ${eur(left.wage)}: dovremmo liberare qualcuno. `;
  const yes = est > c.str - 3 && fair < 1.35;
  return { txt: s + (yes ? 'Per me si può fare.' : 'Io lascerei perdere, ma decidi tu.'), yes };
}
EVENTS.push({ k: 'cm_op', from: (c, d) => 'DS — ' + d.club, when: () => false, t: (c, d) => 'Il parere del DS su ' + d.name,
  b: (c, d) => d.txt + (d.loan ? ' (in prestito)' : '') + '\n\nProcedo con la trattativa?', def: 1,
  o: [['Sì, tratta', (c, m) => { const r = S.coach.cm && S.coach.cm.req.find(q => q.id === m.data.id); if (r) { r.st = 'go'; r.w = S.season * 60 + S.week; } return { _r: 'Il DS si mette al telefono: risposta la prossima settimana.' }; }, ''],
      ['No, lascia stare', (c, m) => { const cm = S.coach.cm; if (cm) cm.req = cm.req.filter(q => q.id !== m.data.id); return { _r: 'Richiesta ritirata.' }; }, '']] });
// quanto è fattibile l'affare (stima del DS) e perché
function cmFeas(x, m, kind) {
  const c = club(S.coach.job.clubId), q = c.dsQ || 0.7, loan = kind === 'prest', why = [];
  // a mercato chiuso il DS ragiona sul budget che si aspetta alla prossima finestra
  const left = cmLeft(m), closed = !mkSess(c.tier).open;
  if (closed) { left.fee = Math.max(left.fee, (m.base || CM_BUDGET[c.tier]) + Math.max(0, m.budget - m.spent)); left.wage = Math.max(left.wage, m.wage || salaryFor(c.tier, c.str) * 2); }
  const fee = loan ? Math.round(x.fee * 0.12 / 500) * 500 : x.fee, wage = loan ? Math.round(x.wage * 0.6 / 100) * 100 : x.wage, fromC = x.from >= 0 ? club(x.from) : null;
  let alt = 1;
  if (fee > left.fee) {
    const al = loan ? [] : cmAlts(m, x, fee, left.fee).filter(a => a.ok);
    if (!al.length) return { p: 0, lab: 'fuori budget', cls: 'bad-t', why: ['costa ' + eur(fee) + ', a budget ' + eur(left.fee) + (closed ? ' (stima per la prossima finestra)' : ''), 'niente contropartite o rate possibili'] };
    alt = 0.75; why.push('fuori budget: solo con ' + al.map(a => ({ cp: 'contropartita', rate: 'rate', ob: 'prestito con obbligo' })[a.k]).join(' o '));
  }
  if (wage > left.wage) return { p: 0, lab: 'ingaggio troppo alto', cls: 'bad-t', why: ['chiede ' + eur(wage) + ' l\'anno, nel tetto ' + eur(left.wage)] };
  if (S.coach.team.roster.length >= 30) return { p: 0, lab: 'rosa piena', cls: 'bad-t', why: ['30 giocatori in rosa'] };
  let p = 0.78 + q * 0.2;
  if (fromC && !loan && x.ovr > fromC.str + 1.5 && !x.list) { p *= 0.4 + q * 0.3; why.push('per la sua squadra è un titolare'); }
  if (fromC && loan) { p *= 0.55 + q * 0.35; why.push('i prestiti sono più incerti'); }
  if (x.fromT < c.tier && !loan) { p *= 0.45 + q * 0.3; why.push('dovrebbe scendere di categoria'); }
  if (x.list) { p = Math.min(0.97, p * 1.2); why.push('la sua società lo ha messo sul mercato'); }
  if (!x.fee) why.push('svincolato: basta l\'accordo con lui');
  p *= alt;
  return { p, lab: p > 0.7 ? 'alta' : p > 0.45 ? 'media' : 'bassa', cls: p > 0.7 ? 'ok-t' : p > 0.45 ? 'warn-t' : 'bad-t', why };
}
// che ruolo avrebbe da noi
function cmRole(x) { const c = club(S.coach.job.clubId), d = cmEst(x) - c.str; return d > 3 ? ['titolare fisso', 'tit'] : d > 0 ? ['titolare', 'tit'] : d > -3 ? ['rotazione', 'rot'] : ['riserva', 'ris']; }
function cmLeft(m) { return { fee: Math.max(0, m.budget - m.spent), wage: Math.max(0, m.wage - m.wused) }; }
function cmCanAsk(x, kind) {
  if (!cmOn()) return 'Solo da primo allenatore';
  const m = S.coach.cm, c = club(S.coach.job.clubId), s = mkSess(c.tier);
  if (m.req.some(q => q.id === x.id)) return 'Già chiesto';
  if (m.req.length >= 3) return 'Hai già 3 richieste in corso';
  if (kind === 'prest' && !x.loan) return 'Non in prestito';
  return '';
}
function cmAsk(id, kind) {
  const m = cmState(), x = m.pool.find(z => z.id === id); if (!x) return '';
  const why = cmCanAsk(x, kind); if (why) return why;
  m.req.push({ id, kind, w: S.season * 60 + S.week, st: (x.kn || 0) >= 60 ? 'op' : 'view' });
  const closed = !mkSess(club(S.coach.job.clubId).tier).open && x.from >= 0;
  return (closed ? 'Mercato chiuso: il DS prepara l\'operazione e tratta all\'apertura. ' : '') + ((x.kn || 0) >= 60 ? `Il DS ti darà il suo parere su ${x.cognome} la prossima settimana.` : `Il DS non conosce bene ${x.cognome}: va a vederlo e poi ti dice cosa ne pensa (1-2 settimane).`);
}
function cmAnswer(m, q) {
  const co = S.coach, c = club(co.job.clubId), ds = cmDS(c), x = m.pool.find(z => z.id === q.id); if (!x) return;
  const loan = q.kind === 'prest', fee = loan ? Math.round(x.fee * 0.12 / 500) * 500 : x.fee, wage = loan ? Math.round(x.wage * 0.6 / 100) * 100 : x.wage, left = cmLeft(m);
  const fromC = x.from >= 0 ? club(x.from) : null, who = `${x.nome} ${x.cognome}`;
  const say = t => addMsg('DS — ' + c.name, (loan ? 'Prestito: ' : 'Mercato: ') + who, t);
  if (fee > left.fee && !q.alt && !loan) {
    const alts = cmAlts(m, x, fee, left.fee);
    if (alts.some(a => a.ok)) { spawnEvent(EVENTS.find(e => e.k === 'cm_alt'), { id: x.id, name: who, club: c.name, fee, left: left.fee, alts, kind: q.kind }); return; }
  }
  if (q.alt) { const r = cmAltApply(m, x, q.alt, fee); if (typeof r === 'string') return say(r); q.payNow = r; }
  if (fee > left.fee && q.payNow == null) {
    const alt = m.pool.filter(z => z.ruolo === x.ruolo && z.id !== x.id && z.fee <= left.fee && z.wage <= left.wage).sort((a, b) => b.est - a.est)[0];
    return say(`Mister, ${who} costa ${eur(fee)} e a noi restano ${eur(left.fee)}. Non ci arriviamo.` + (alt ? ` Ho però trovato ${alt.nome} ${alt.cognome} (${ROLES[alt.ruolo].name.toLowerCase()}, ${alt.eta} anni, ${alt.from >= 0 ? club(alt.from).name : 'svincolato'}, ${eur(alt.fee)}): se ti va, chiedimelo dalla pagina Mercato.` : ''));
  }
  if (wage > left.wage) { const cand = co.team.roster.filter(z => !z.loanIn).map(z => Object.assign({ w: salaryFor(c.tier, z.ovr) }, { z })).sort((a, b) => a.z.pres - b.z.pres || b.w - a.w).slice(0, 2);
    return say(`Mister, il problema non è il giocatore: è lo stipendio. ${who} chiede ${eur(wage)} l'anno e nel tetto ingaggi che ci ha dato la società restano ${eur(left.wage)}. Per farlo entrare dobbiamo liberare ingaggi: per esempio cedendo, prestando o svincolando ${cand.map(o => o.z.cognome + ' (' + eur(o.w) + ', ' + o.z.pres + ' presenze)').join(' o ')}. Lo trovi in Mercato, «In uscita».`); }
  if (co.team.roster.length >= rulesRosa() + 2) return say(`Abbiamo già ${co.team.roster.length} giocatori in rosa (il tetto della Lega è ${rulesRosa()} più due giovani del vivaio): per prendere ${who} prima dobbiamo liberare un posto (cessione, prestito o svincolo, in Mercato → «In uscita»).`);
  const q_ = c.dsQ || 0.7;
  if (fromC && !loan && !x.list && x.ovr > fromC.str + 1.5 && R() > 0.4 + q_ * 0.3) return say(`Il ${fromC.name} non lo vende: per loro ${x.cognome} è un titolare. Ci ho provato, ma niente.`);
  if (fromC && loan && R() > 0.55 + q_ * 0.35) return say(`Il ${fromC.name} preferisce tenerlo o mandarlo altrove: prestito saltato.`);
  if (x.fromT < c.tier && !loan && R() > 0.45 + q_ * 0.3) return say(`${who} non vuole scendere di categoria: ha detto no.`);
  if (R() > Math.min(0.99, (0.78 + q_ * 0.2) * (x.list ? 1.2 : 1))) return say(`All'ultimo ${who} ha scelto un'altra squadra. Peccato.`);
  if (x.db != null && typeof DB !== 'undefined' && DB) { const d = DB.pl[x.db]; if (!d || (x.from >= 0 && d.cl !== x.from) || (x.from < 0 && d.cl !== -1)) return say(`Troppo tardi: ${who} nel frattempo ha firmato per un'altra squadra.`); }
  m.spent += q.payNow != null ? q.payNow : fee; m.wused += wage;
  // stesso id (e quindi stesse posizioni) che aveva nella lista del mercato
  const p = { id: x.db != null ? 'd' + x.db : x.id || 'n' + (++S.npcId), db: x.db, nato: x.nato, at: x.at ? Object.assign({}, x.at) : undefined, atO: x.atO, nome: x.nome, cognome: x.cognome, ruolo: x.ruolo, lato: x.lato, eta: x.eta, ovr: x.ovr, pot: x.pot, inj: 0, pres: 0, gol: 0, nuovo: S.season, loanIn: loan ? 1 : 0, from: x.from };
  co.team.roster.push(p);
  m.pool = m.pool.filter(z => z !== x);
  m.log.unshift({ s: S.season, w: S.week, t: 'in', n: who, r: x.ruolo, d: (loan ? 'prestito' : x.from >= 0 ? 'acquisto' : 'svincolato'), c: fromC ? fromC.name : '—', f: fee });
  say(`Fatto! ${who} è un nostro giocatore${loan ? ' (in prestito fino al 30 giugno: poi torna alla sua squadra)' : ''}${q.alt ? (q.alt.k === 'cp' ? ', con la contropartita tecnica più ' + eur(q.payNow) : q.alt.k === 'rate' ? ', per ' + eur(fee) + ' in tre rate (' + eur(q.payNow) + ' adesso)' : ', in prestito con obbligo di riscatto: ' + eur(q.payNow) + ' adesso e ' + eur(fee - q.payNow) + ' alla prossima sessione') : fee ? ', per ' + eur(fee) : ''}. Ingaggio ${eur(wage)} l'anno. Il livello vero lo vedrai in allenamento: da noi è ${starTxt(x.ovr, c)}.`);
}
function starTxt(o, c) { const d = o - c.str; return d > 3 ? 'uno dei migliori della rosa' : d > 0 ? 'da titolare' : d > -3 ? 'da rotazione' : 'una riserva'; }
const CM_MIN = { P: 2, D: 5, C: 5, A: 3 };
function cmCanLeave(x) { const l = S.coach.team.roster.filter(z => z.ruolo === x.ruolo && z !== x && !z.gone); return l.length >= CM_MIN[x.ruolo]; }
EVENTS.push({ k: 'cm_off', from: (c, d) => 'DS — ' + d.club, when: () => false, t: (c, d) => (d.loan ? 'Richiesta di prestito per ' : 'Offerta per ') + d.name,
  b: (c, d) => `${d.buyer} ${d.loan ? 'prende ' + d.name + ' in prestito (' + (LOAN_F[d.f] || 'prestito secco').toLowerCase() + (d.fee ? ', ' + eur(d.fee) + ' subito' : '') + (d.risc ? ', riscatto ' + eur(d.risc) : '') + (d.f === 'obc' && d.c ? ', obbligo ' + lnCondTxt(d.c) : '') + (d.dur > 1 ? ', biennale' : '') + (d.rb && d.f !== 'pre' ? ', controriscatto ' + eur(d.rb) : '') + '), con il ' + (d.ws != null ? d.ws : 100) + '% dello stipendio a carico loro' + (d.gm ? ' e minutaggio garantito' : '') : 'offre ' + eur(d.fee) + ' per ' + d.name + (d.rb ? ', con recompra a ' + eur(d.rb) : '') + (d.so ? ' e il ' + d.so + '% sulla rivendita' : '')}${d.unsol ? '. Non era sul mercato, ma è un\'offerta seria' : ''}. Che faccio, mister?`, def: 1,
  o: [['Accetta', (c, m) => cmSell(m.data, true), ''], ['Rifiuta', (c, m) => cmSell(m.data, false), '']] });
function cmSell(d, yes) {
  const co = S.coach, t = co.team, x = t && t.roster.find(z => z.id === d.id); const cm = co.cm;
  if (!x) return { _r: 'Il giocatore non è più in rosa.' };
  if (!yes) { if (d.unsol && co.board) co.board.conf = clamp(co.board.conf - 1, 0, 100); return { _r: 'Il DS ringrazia e chiude la porta.' + (d.unsol ? ' In società qualcuno storce il naso: erano soldi.' : '') }; }
  if (!cmCanLeave(x)) return { _r: `Non possiamo: senza ${x.cognome} resteremmo con troppo pochi giocatori nel suo ruolo.` };
  t.roster = t.roster.filter(z => z !== x);
  if (t.xi) t.xi = t.xi.map(id => id === x.id ? null : id);
  if (!d.loan && typeof coachDbOut === 'function') coachDbOut(x, d.bid != null ? d.bid : -1, 'cessione');
  if (cm) {
    const q = Math.round((d.fee || 0) * CM_SHARE); cm.budget += q; cm.inc = (cm.inc || 0) + q;   // la quota dell'incasso che la società lascia al mercato
    cm.wused = Math.max(0, cm.wused - Math.round(salaryFor(club(co.job.clubId).tier, x.ovr) * (d.loan ? (d.ws != null ? d.ws : 100) / 100 : 1)));
    if (d.loan) { x.ln = { cl: d.bid, f: d.f || 'pre', ws: d.ws != null ? d.ws : 100, gm: !!d.gm, risc: d.risc || 0, p: 0, g: 0, v: [], o0: x.ovr, u: lnEnd(d.dur) }; if (d.c) x.ln.c = d.c; if (d.dur > 1) x.ln.d = 2; if (d.rb && d.f !== 'pre') x.ln.rb = d.rb; cm.out.push(x); }
    else (cm.sold = cm.sold || []).push({ n: x.nome + ' ' + x.cognome, x: Object.assign({}, x), cl: d.bid, rb: d.rb || 0, rbv: d.rb || 0, so: d.so || 0, s: S.season, ovr: x.ovr, o0: x.ovr, eta: x.eta, pot: x.pot || x.ovr });
    if (cm.dest) delete cm.dest[x.id];
    cm.log.unshift({ s: S.season, w: S.week, t: 'out', n: x.nome + ' ' + x.cognome, r: x.ruolo, d: d.loan ? 'prestito' : 'cessione', c: d.buyer, f: d.loan ? 0 : d.fee });
    delete cm.marks[x.id];
  }
  t.morale = clamp(t.morale + (x.ovr > club(co.job.clubId).str + 2 ? -3 : 0), 10, 100);
  if (typeof coachDbSync === 'function') coachDbSync();
  return { _r: d.loan ? `${x.cognome} va in prestito al ${d.buyer}: rientrerà a fine stagione.` : `${x.cognome} è ceduto al ${d.buyer}. Metà dell'incasso (${eur(Math.round(d.fee * 0.5))}) torna nel tuo budget.` };
}
function cmWeek() {
  if (!cmOn()) return;
  const co = S.coach, m = cmState(), c = club(co.job.clubId), now = S.season * 60 + S.week, s = mkSess(c.tier);
  // risposte del DS
  const ev = EVENTS.find(e => e.k === 'cm_op');
  m.req.forEach(q => {
    const x = m.pool.find(z => z.id === q.id); if (!x) { q.dead = 1; return; }
    if (q.st === 'view' && now - q.w >= 1 + (R() < 0.5 ? 1 : 0)) { x.kn = Math.max(x.kn || 0, 65); q.st = 'wait'; const o = cmOpinion(x); spawnEvent(ev, { id: x.id, name: x.nome + ' ' + x.cognome, club: c.name, txt: o.txt, loan: q.kind === 'prest' }); }
    else if (q.st === 'op' && now - q.w >= 1) { q.st = 'wait'; const o = cmOpinion(x); spawnEvent(ev, { id: x.id, name: x.nome + ' ' + x.cognome, club: c.name, txt: o.txt, loan: q.kind === 'prest' }); }
    else if ((q.st === 'go' || !q.st) && now - q.w >= 1) {
      if ((x.from >= 0 && !s.open) || (x.from < 0 && !s.open && !s.free)) { if (!q.queued) { q.queued = 1; addMsg('DS — ' + c.name, 'Trattativa pronta: ' + x.nome + ' ' + x.cognome, `Mister, il mercato è chiuso: ho preparato tutto per ${x.cognome} e parto con la trattativa appena si apre la finestra. Se cambi idea, ritira la richiesta dal Mercato.`); } return; }
      cmAnswer(m, q); q.dead = 1; }
  });
  m.req = m.req.filter(q => !q.dead);
  // relazioni degli osservatori, prestiti in corso, cessioni passate
  cmAudit(m, c);
  cmAggBack(m); cmVivWeek(m);
  cmScoutWeek(m, c, now); cmLoanWeek(m); cmSoldWeek(m, c);
  // svincoli decisi da te
  Object.entries(m.marks).filter(([, v]) => v === 'svin').forEach(([id]) => { const t = co.team, x = t.roster.find(z => z.id === id); if (!x) return; if (!cmCanLeave(x)) { delete m.marks[id]; addMsg('DS — ' + c.name, 'Svincolo bloccato', `Non possiamo svincolare ${x.cognome}: resteremmo con troppo pochi giocatori nel suo ruolo.`); return; }
    const cost = Math.round(salaryFor(c.tier, x.ovr) * 0.5 / 100) * 100; t.roster = t.roster.filter(z => z !== x); if (t.xi) t.xi = t.xi.map(i => i === id ? null : i); m.wused = Math.max(0, m.wused - salaryFor(c.tier, x.ovr)); delete m.marks[id];
    m.log.unshift({ s: S.season, w: S.week, t: 'out', n: x.nome + ' ' + x.cognome, r: x.ruolo, d: 'svincolato', c: '—', f: 0 }); if (typeof coachDbOut === 'function') coachDbOut(x, -1, 'svincolato');
    addMsg('DS — ' + c.name, 'Svincolato ' + x.cognome, `Abbiamo rescisso il contratto di ${x.nome} ${x.cognome}: buonuscita di ${eur(cost)}. Si libera un posto in rosa e spazio negli ingaggi.`); });
  // offerte per i tuoi giocatori
  if (s.open && !S.msgs.some(x => x.ev === 'cm_off' && x.state === 'open')) {
    const ev = EVENTS.find(e => e.k === 'cm_off'), t = co.team, best = t.roster.slice().sort((a, b) => b.ovr - a.ovr).slice(0, 3);
    const ord = t.roster.slice().sort((a, b) => ((m.dest && m.dest[b.id]) ? 1 : 0) - ((m.dest && m.dest[a.id]) ? 1 : 0));
    for (const x of ord) {
      const mk = m.marks[x.id]; if (mk === 'inc' || mk === 'svin') continue;
      const dO = cmDestOffer(m, x, c);          // mandato con condizioni: la squadra scelta (o la migliore) risponde
      if (dO && dO.b) { spawnEvent(ev, { id: x.id, name: x.nome + ' ' + x.cognome, club: c.name, buyer: dO.b.name, bid: dO.b.id, fee: dO.fee, loan: dO.d.f !== 'def', f: dO.d.f, ws: dO.d.ws, gm: dO.d.gm, rb: dO.d.rb, c: dO.d.f === 'obc' ? (dO.d.c || lnCondGen(x.ruolo, dO.b.id)) : null, dur: dO.d.dur || 1, so: dO.d.so, risc: dO.risc, unsol: false }); break; }
      if (dO) continue;
      if (m.dest && m.dest[x.id]) continue;
      const p = mk === 'vendi' || mk === 'prest' ? 0.25 : best.includes(x) ? 0.03 : 0;
      if (R() >= p) continue;
      const loan = mk === 'prest', bt = clamp(c.tier + (x.ovr > c.str + 2 ? -1 : R() < 0.5 ? 0 : 1), 0, TIERS.length - 1);
      const fxB = !loan && x.ovr >= c.str && x.eta <= 30 && R() < 0.2 ? S.clubs.filter(z => z.nat && z.str >= x.ovr - 3 && z.str <= x.ovr + 4) : [];   // V.0.25.5: offerte dall'estero
      const buyer = pick(fxB.length ? fxB : itc().filter(z => z.tier === bt && z.id !== c.id)); if (!buyer) continue;
      const fee = Math.round(playerValue(x.ovr, x.eta, c.tier) * (bt < c.tier ? 1.3 : 1) * rnd(0.75, !mk ? 1.5 : 1.1) / 500) * 500;
      spawnEvent(ev, { id: x.id, name: x.nome + ' ' + x.cognome, club: c.name, buyer: buyer.name, bid: buyer.id, fee, loan, f: loan ? 'pre' : 'def', ws: 100, unsol: !mk });
      break;
    }
  }
  // fine stagione: tornano i prestiti (i tuoi rientrano, quelli presi in prestito ripartono)
  if (S.week === JULY_W) {   // 30 giugno: finiscono i prestiti
    const t = co.team, gone = t.roster.filter(x => x.loanIn), r = cmLoanEnd(m, c);
    gone.forEach(x => { if (typeof coachDbOut === 'function') coachDbOut(x, x.from, 'rientro'); });
    gone.forEach(x => m.log.unshift({ s: S.season, w: S.week, t: 'out', n: x.nome + ' ' + x.cognome, r: x.ruolo, d: 'fine prestito', c: x.from >= 0 && club(x.from) ? club(x.from).name : '—', f: 0 }));
    t.roster = t.roster.filter(x => !x.loanIn).concat(r.back);
    if (gone.length || r.lines.length) addMsg('DS — ' + c.name, 'Fine dei prestiti', (gone.length ? 'Tornano alle loro squadre: ' + gone.map(x => x.cognome).join(', ') + '.\n\n' : '') + (r.lines.length ? 'I nostri in prestito:\n' + r.lines.join('\n') : ''));
  }
}
const CM_SHARE = 0.7;   // quota delle cessioni che torna nel budget del mercato (il resto va nei conti della società)
function cmView() {
  if (!cmOn()) return `<div class="card"><h2>Mercato</h2><p class="mute">Il mercato della prima squadra lo decide il direttore sportivo con il primo allenatore. Da ${S.coach.job ? 'questo incarico' : 'disoccupato'} puoi solo seguirlo dai giornali.</p></div>`;
  const co = S.coach, m = cmState(), c = club(co.job.clubId), left = cmLeft(m), ds = cmDS(c), F = SEL.cm || (SEL.cm = { r: '', a: 40, free: false, max: 0 });
  let L = m.pool.slice();
  if (F.r) L = L.filter(x => F.r.length === 1 && F.r !== 'P' ? x.ruolo === F.r : posList(x, 13).includes(F.r)); if (F.a) L = L.filter(x => x.eta <= F.a); if (F.free) L = L.filter(x => x.from < 0); if (F.max) L = L.filter(x => x.fee <= left.fee);
  if (F.disp === 'vend') L = L.filter(x => x.list || x.from < 0); else if (F.disp === 'prest') L = L.filter(x => x.loan); else if (F.disp === 'low') L = L.filter(x => x.low);
  if (F.ruo) L = L.filter(x => cmRole(x)[1] === F.ruo);
  L.sort((a, b) => b.est - a.est);
  const rows = L.map(x => { const w1 = cmCanAsk(x, 'acq'), w2 = cmCanAsk(x, 'prest'), pend = m.req.find(q => q.id === x.id);
    return `<tr><td><b>${esc(x.nome)} ${esc(x.cognome)}</b></td><td>${posLab(x)}</td><td class="n">${x.eta}</td><td>${x.from >= 0 ? esc(club(x.from).name) + ' <span class="mute">(' + TIERS[x.fromT].name + ')</span>' : '<span class="ok-t">svincolato</span>'}</td>
      <td class="n">${cmRange(x)}${x.rpt ? ' <span class="ok-t" title="Relazione dell\'osservatore">📋</span>' : ''}</td><td class="n">${x.fee ? eur(x.fee) : '—'}${x.list ? ' <span class="pill" title="Messo sul mercato dalla sua società">in vendita</span>' : ''}</td><td class="n">${eur(x.wage)}</td>
      <td>${(r => `<span class="${r[1] === 'tit' ? 'ok-t' : r[1] === 'ris' ? 'mute' : ''}">${r[0]}</span>`)(cmRole(x))}</td>
      <td>${(f => `<span class="${f.cls}" title="${esc(f.why.join(' · ') || 'nessun ostacolo')}" data-k="${Math.round(f.p * 100)}">${f.lab}${f.p > 0 ? ' · ' + Math.round(f.p * 100) + '%' : ''}</span>`)(cmFeas(x, m, 'acq'))}</td>
      <td class="n">${pend ? '<span class="mute">in attesa</span>' : `<button data-cms="${x.id}" ${x.kn >= 80 || (m.sc || []).some(s => s.id === x.id) ? 'disabled' : ''} title="Manda un osservatore">${(m.sc || []).some(s => s.id === x.id) ? 'osservato…' : 'Osserva'}</button> <button data-cma="${x.id}" ${w1 ? 'disabled title="' + esc(w1) + '"' : 'class="pri"'}>Chiedi al DS</button>${x.loan ? ` <button data-cmp="${x.id}" ${w2 ? 'disabled' : ''}>Prestito</button>` : ''}`}</td></tr>`; }).join('');
  const ros = co.team.roster.slice().sort((a, b) => 'PDCA'.indexOf(a.ruolo) - 'PDCA'.indexOf(b.ruolo) || b.ovr - a.ovr).map(x => `<tr><td>${esc(x.nome)} ${esc(x.cognome)}${x.loanIn ? ' <span class="pill">prestito</span>' : ''}${x.nuovo === S.season ? ' <span class="pill">nuovo</span>' : ''}</td><td>${posLab(x)}</td><td class="n">${x.eta}</td><td class="n">${Math.round(x.ovr)}</td>
    <td style="white-space:nowrap">${x.loanIn ? '' : `<button data-cmd="${x.id}" title="Cessione o prestito con le tue condizioni">Proponi</button>`}${m.dest && m.dest[x.id] ? ' <span class="pill gold" title="mandato al DS">' + esc(LOAN_F[m.dest[x.id].f].replace('Prestito ', 'prestito ')) + (m.dest[x.id].cl != null ? ' → ' + esc(club(m.dest[x.id].cl).name) : '') + '</span>' : ''}</td><td><select data-cmm="${x.id}" style="width:auto" ${x.loanIn ? 'disabled' : ''}>${[['', 'nessuna indicazione'], ['vendi', 'in vendita'], ['prest', 'da prestare'], ['inc', 'incedibile'], ['svin', 'da svincolare (buonuscita)']].map(([k, n]) => `<option value="${k}" ${(m.marks[x.id] || '') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></td></tr>`).join('');
  const log = m.log.slice(0, 15).map(x => `<tr><td class="mute">${seasonLabel(x.s)} · sett. ${x.w}</td><td>${x.t === 'in' ? '<span class="ok-t">arriva</span>' : '<span class="bad-t">parte</span>'}</td><td>${esc(x.n)} (${x.r})</td><td>${esc(x.d)}${x.c && x.c !== '—' ? ' · ' + esc(x.c) : ''}</td><td class="n">${x.f ? eur(x.f) : ''}</td></tr>`).join('');
  return `<div class="vstack">
   <div class="card hl"><h3>Mercato · ${esc(c.name)}</h3><p>${mkSessTxt(c.tier, c)}</p><div class="kv">
     <span>Direttore sportivo</span><span>${esc(ds)}</span>
     <span>Budget cartellini</span><span><b>${eur(left.fee)}</b> disponibili</span>
     <span class="mute">come si arriva</span><span class="mute" style="font-size:.85rem">${m.base != null ? `dalla società ${eur(m.base)}${m.carry ? ' + avanzo delle sessioni prima ' + eur(m.carry) : ''}` : `budget ${eur(m.budget - (m.inc || 0))}`}${m.inc ? ' + <span class="ok-t">cessioni ' + eur(m.inc) + '</span>' : ''}${m.spent ? ' − <span class="bad-t">acquisti ' + eur(m.spent) + '</span>' : ''}</span>
     ${(m.inst || []).some(Boolean) || m.due ? `<span>Rate e riscatti</span><span class="warn-t">${m.due ? 'questa sessione ' + eur(m.due) + ' già tolti dal budget' : ''}${(m.inst || []).map((v, i) => v ? ` · ${i === 0 ? 'prossima sessione' : 'tra ' + (i + 1) + ' sessioni'} ${eur(v)}` : '').join('')}</span>` : ''}
     <span>Ingaggi in più</span><span><b>${eur(left.wage)}</b> l'anno <span class="mute">di ${eur(m.wage)}</span></span>
     <span>Osservatori</span><span>${(m.sc || []).length}/${cmScouts()} impegnati · <a class="lnk" onclick="VIEW='oss';render()">pagina Osservatori</a></span>
     <span>Richieste in corso</span><span>${m.req.length ? m.req.map(q => { const x = m.pool.find(z => z.id === q.id); return x ? esc(x.cognome) + (q.kind === 'prest' ? ' (prestito)' : '') : ''; }).join(', ') : 'nessuna'}</span></div>
     <p class="mute" style="font-size:.85rem;margin:8px 0 0">Il livello è una stima: più sai leggere le partite, più è precisa. Quando vendi, il 70% dell'incasso torna nel budget (il resto va nei conti della società); quello che non spendi resta per la sessione dopo. Le offerte per i tuoi giocatori arrivano in Posta a mercato aperto.</p></div>
   <div class="card" style="grid-column:1/-1"><h3>Cerca giocatori</h3>
     <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px">
       <select id="cmR" style="width:auto"><option value="">tutte le posizioni</option>${['D', 'C', 'A'].map(r => `<option value="${r}" ${F.r === r ? 'selected' : ''}>${ROLES[r].name.toLowerCase()} (tutti)</option>`).join('')}${Object.keys(PG).map(k => `<option value="${k}" ${F.r === k ? 'selected' : ''}>${PG[k]}</option>`).join('')}</select>
       <select id="cmA" style="width:auto">${[40, 30, 26, 23, 21].map(a => `<option value="${a}" ${F.a === a ? 'selected' : ''}>${a === 40 ? 'ogni età' : 'fino a ' + a + ' anni'}</option>`).join('')}</select>
       <label style="width:auto;display:flex;gap:6px;align-items:center;margin:0"><input type="checkbox" id="cmF" style="width:auto" ${F.free ? 'checked' : ''}> solo svincolati</label>
       <label style="width:auto;display:flex;gap:6px;align-items:center;margin:0"><input type="checkbox" id="cmM" style="width:auto" ${F.max ? 'checked' : ''}> nel budget</label>
       <select id="cmD" style="width:auto">${[['', 'tutti'], ['vend', 'in vendita (o svincolati)'], ['prest', 'disponibili in prestito'], ['low', 'giovani delle serie inferiori']].map(([k, n]) => `<option value="${k}" ${(F.disp || '') === k ? 'selected' : ''}>${n}</option>`).join('')}</select>
       <select id="cmRu" style="width:auto">${[['', 'qualsiasi ruolo da noi'], ['tit', 'da titolare'], ['rot', 'da rotazione'], ['ris', 'riserva']].map(([k, n]) => `<option value="${k}" ${(F.ruo || '') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
     <table class="sortable"><tr><th>Giocatore</th><th>Pos.</th><th class="n">Età</th><th>Squadra</th><th class="n" title="Più lo conosci (osservatori, stesso campionato), più la stima è precisa">Livello stimato</th><th class="n">Cartellino</th><th class="n">Ingaggio</th><th title="Che ruolo avrebbe da noi, secondo la stima">Da noi</th><th title="Probabilità che la trattativa vada in porto, secondo il DS">Fattibilità</th><th></th></tr>${rows || '<tr><td class="mute" colspan="10">Nessuno con questi filtri.</td></tr>'}</table></div>
   <div class="card"><h3>In uscita</h3><table><tr><th>Giocatore</th><th>Pos.</th><th class="n">Età</th><th class="n">Liv.</th><th>Mandato</th><th>Indicazione al DS</th></tr>${ros}</table></div>
   ${typeof bCoachHTML === 'function' ? bCoachHTML() : ''}
   ${typeof cmVivHTML === 'function' ? cmVivHTML(m) : ''}
   ${typeof cmOutHTML === 'function' ? cmOutHTML(m) : ''}
   ${log ? `<div class="card"><h3>Movimenti</h3><table>${log}</table></div>` : ''}${typeof clubMarketHTML === 'function' ? clubMarketHTML(co.job.clubId) : ''}</div>`;
}
function bindCm() {
  const F = SEL.cm || (SEL.cm = {});
  if ($('#cmR')) { $('#cmR').onchange = e => { F.r = e.target.value; render(); }; $('#cmA').onchange = e => { F.a = +e.target.value; render(); }; $('#cmF').onchange = e => { F.free = e.target.checked; render(); }; $('#cmD').onchange = e => { F.disp = e.target.value; render(); }; $('#cmRu').onchange = e => { F.ruo = e.target.value; render(); }; $('#cmM').onchange = e => { F.max = e.target.checked ? 1 : 0; render(); }; }
  document.querySelectorAll('[data-cma]').forEach(b => b.onclick = () => { toast(cmAsk(b.dataset.cma, 'acq')); saveLocal(); render(); });
  document.querySelectorAll('[data-cms]').forEach(b => b.onclick = () => { toast(cmScout(b.dataset.cms)); saveLocal(); render(); });
  document.querySelectorAll('[data-cmd]').forEach(b => b.onclick = () => cmPropose(b.dataset.cmd));
  if (typeof bCoachBind === 'function') bCoachBind();
  document.querySelectorAll('[data-vpr]').forEach(b => b.onclick = () => { toast(cmPromote(b.dataset.vpr, false)); saveLocal(); render(); });
  document.querySelectorAll('[data-vag]').forEach(b => b.onclick = () => { toast(cmPromote(b.dataset.vag, true)); saveLocal(); render(); });
  document.querySelectorAll('[data-rb]').forEach(b => b.onclick = () => { toast(cmBuyBack(+b.dataset.rb)); saveLocal(); render(); });
  document.querySelectorAll('[data-cmp]').forEach(b => b.onclick = () => { toast(cmAsk(b.dataset.cmp, 'prest')); saveLocal(); render(); });
  document.querySelectorAll('[data-cmm]').forEach(s => s.onchange = () => { const m = S.coach.cm; if (s.value) m.marks[s.dataset.cmm] = s.value; else delete m.marks[s.dataset.cmm]; saveLocal(); });
}

/* controllo di coerenza: chi è uscito dalla rosa senza un movimento registrato (non dovrebbe mai succedere) */
function cmAudit(m, c) {
  const t = S.coach.team; if (!t) return;
  const now = new Set(t.roster.map(x => x.id));
  if (m.snap && m.snapKey === t.key) {
    const logged = m.log.filter(l => l.s * 60 + l.w >= (m.snapW || 0));
    m.snap.filter(([id]) => !now.has(id)).forEach(([id, n, r]) => {
      if (logged.some(l => l.t === 'out' && l.n === n)) return;
      m.log.unshift({ s: S.season, w: S.week, t: 'out', n, r, d: 'uscito (motivo da verificare)', c: '—', f: 0 });
      const ctxt = S.msgs.filter(x => x.season === S.season && x.week >= S.week - 1).slice(0, 8).map(x => '• sett. ' + x.week + ': ' + x.title).join('\n');
      addMsg('Controllo rosa', 'Anomalia: ' + n + ' non è più in rosa', `${n} non risulta più nella rosa, ma non c'è un movimento di mercato che lo spieghi. È un errore del gioco: se puoi, segnalalo con questo messaggio.\n\nSettimana ${S.week}, stagione ${seasonLabel(S.season)}, versione ${GAME.version}.\nUltimi messaggi:\n${ctxt}`, { must: 1 });
    });
  }
}
function cmSnap(m) { const t = S.coach.team; if (!t) return; m.snap = t.roster.map(x => [x.id, x.nome + ' ' + x.cognome, x.ruolo]); m.snapW = S.season * 60 + S.week; m.snapKey = t.key; }

/* ---------- quando i soldi non bastano: contropartita tecnica, rate, prestito con obbligo ---------- */
function cmAlts(m, x, fee, cash) {
  const c = club(S.coach.job.clubId), t = S.coach.team, conf = (S.coach.board && S.coach.board.conf) || 50, out = [];
  // contropartita: un nostro giocatore dello stesso livello della loro squadra, che non sia un titolare insostituibile
  const fromStr = x.from >= 0 ? club(x.from).str : c.str;
  const cands = t.roster.filter(y => !y.loanIn && !y.agg && cmCanLeave(y) && y.ovr > fromStr - 6).map(y => ({ y, v: Math.round(playerValue(y.ovr, y.eta, c.tier) * 0.85 / 500) * 500 }))
    .filter(o => o.v >= fee * 0.25 && fee - o.v <= cash).sort((a, b) => a.y.ovr - b.y.ovr);
  const cp = cands[0];
  out.push(cp ? { k: 'cp', ok: true, pid: cp.y.id, lab: `Contropartita tecnica: ${cp.y.nome} ${cp.y.cognome} (valutato ${eur(cp.v)}) + ${eur(Math.max(0, fee - cp.v))}`, cash: Math.max(0, fee - cp.v) }
    : { k: 'cp', ok: false, lab: 'Contropartita tecnica: nessuno dei nostri basta a coprire la differenza' });
  // rate: un terzo adesso, il resto nelle due finestre estive successive (serve la fiducia della società)
  const r3 = Math.round(fee / 3 / 500) * 500;
  out.push(r3 <= cash && conf >= 45 ? { k: 'rate', ok: true, lab: `Pagamento in 3 rate: ${eur(r3)} adesso, il resto nelle prossime due sessioni`, cash: r3 }
    : { k: 'rate', ok: false, lab: conf < 45 ? 'Pagamento a rate: la società non si fida abbastanza per indebitarsi' : `Pagamento a rate: anche la prima rata (${eur(r3)}) supera il budget` });
  // prestito con obbligo di riscatto: quasi niente adesso, il cartellino si paga alla prossima finestra estiva
  const now = Math.round(fee * 0.1 / 500) * 500;
  out.push(x.from >= 0 && now <= cash ? { k: 'ob', ok: true, lab: `Prestito con obbligo di riscatto: ${eur(now)} adesso, ${eur(fee - now)} alla prossima sessione estiva`, cash: now }
    : { k: 'ob', ok: false, lab: x.from < 0 ? 'Prestito con obbligo: è svincolato' : 'Prestito con obbligo: neanche la quota iniziale ci sta nel budget' });
  return out;
}
// applica la formula scelta: ritorna quanto si paga adesso (o un messaggio se salta)
function cmAltApply(m, x, a, fee) {
  const c = club(S.coach.job.clubId), t = S.coach.team;
  if (a.k === 'cp') {
    const y = t.roster.find(z => z.id === a.pid); if (!y) return 'Il giocatore che avevamo offerto come contropartita non è più disponibile: operazione saltata.';
    if (x.from >= 0 && R() < 0.3) return `Il ${club(x.from).name} non vuole ${y.cognome} come contropartita: vogliono solo soldi.`;
    t.roster = t.roster.filter(z => z !== y); if (t.xi) t.xi = t.xi.map(i => i === y.id ? null : i);
    m.wused = Math.max(0, m.wused - salaryFor(c.tier, y.ovr));
    if (typeof coachDbOut === 'function') coachDbOut(y, x.from, 'contropartita');
    m.log.unshift({ s: S.season, w: S.week, t: 'out', n: y.nome + ' ' + y.cognome, r: y.ruolo, d: 'contropartita per ' + x.cognome, c: x.from >= 0 ? club(x.from).name : '—', f: 0 });
    return a.cash;
  }
  m.inst = m.inst || [];
  if (a.k === 'rate') { const rest = fee - a.cash; m.inst[0] = (m.inst[0] || 0) + Math.round(rest / 2); m.inst[1] = (m.inst[1] || 0) + Math.round(rest / 2); return a.cash; }
  if (a.k === 'ob') { if (R() < 0.25) return `Il ${club(x.from).name} vuole i soldi subito: niente prestito con obbligo.`; m.inst[0] = (m.inst[0] || 0) + (fee - a.cash); return a.cash; }
  return fee;
}
EVENTS.push({ k: 'cm_alt', from: (c, d) => 'DS — ' + d.club, when: () => false, t: (c, d) => 'Soldi che non bastano: ' + d.name,
  b: (c, d) => `Mister, ${d.name} costa ${eur(d.fee)} e a budget abbiamo ${eur(d.left)}. Così com'è non si fa, ma possiamo provarci in un altro modo. Ricorda: ${d.alts.filter(a => a.ok).length ? 'rate e riscatti pesano sui budget delle prossime sessioni.' : ''}`, def: 3,
  o: [0, 1, 2].map(i => [(c, d) => (d.alts[i].ok ? '' : '✗ ') + d.alts[i].lab, (c, m) => {
      const a = m.data.alts[i]; if (!a.ok) return { _r: 'Non è possibile: ' + a.lab.split(': ').slice(1).join(': ') };
      const cm = S.coach.cm; if (!cm) return { _r: '' };
      cm.req.push({ id: m.data.id, kind: m.data.kind, w: S.season * 60 + S.week, st: 'go', alt: a });
      return { _r: 'Il DS tratta con questa formula: risposta la prossima settimana.' }; }, '']).concat([['Lascia perdere', () => ({ _r: 'Lasciamo perdere.' }), '']]) });
