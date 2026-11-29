/* GPverse — GP Calcio — carriera da dirigente (V.0.4.0)
   Diploma di Direttore Sportivo secondo il bando FIGC 2026/27 (CU 22). */
'use strict';

const EROLE = { oss: 'Osservatore', rsg: 'Responsabile del settore giovanile', ds: 'Direttore sportivo', dt: 'Direttore tecnico' };
const EATTR = [['val', 'Valutazione del talento'], ['tra', 'Trattativa'], ['eco', 'Gestione economica'], ['ret', 'Rete di contatti'], ['lea', 'Leadership']];
const AREE = { N: { n: 'Nord', lo: 0, hi: 24 }, C: { n: 'Centro', lo: 24, hi: 56 }, S: { n: 'Sud', lo: 56, hi: 79 }, I: { n: 'Sicilia e Sardegna', lo: 79, hi: 101 } };
const LIVELLI = { giov: 'Settori giovanili', dil: 'Dilettanti', pro: 'Professionisti' };
const ECOURSES = {
  DSC: { n: 'Corso Direttore Sportivo — Coverciano', win: [[46, 52], [1, 3]], start: 7, dur: 8, fee: 5200, note: '144 ore (80 in presenza, 64 online), massimo 40 allievi in graduatoria' },
  DSA: { n: 'Corso accreditato (Scuola dello Sport) + esame FIGC', win: [[1, 9]], start: 10, dur: 30, fee: 3500, note: 'Corso esterno accreditato; poi esame di abilitazione a Coverciano' },
};
const BUDGET = [[25e6, 45e6], [5e6, 12e6], [1e6, 3.2e6], [150e3, 550e3], [40e3, 170e3], [15e3, 70e3], [5e3, 28e3], [2e3, 10e3], [500, 3e3]];
const START_MONEY = { nessuno: 8000, dilettante: 12000, semipro: 25000, pro: 180000, campione: 2000000 };

const E_ = () => S.exec;
const inWindow = () => (S.week >= 44 && S.week <= 52) || S.week === 1 || (S.week >= 19 && S.week <= 23);
function coachHas(l) { return !!(S.coach && S.coach.lic && (function () { const L = S.coach.lic; return l === 'B' ? (L.B || L.A || L.PRO) : l === 'A' ? (L.A || L.PRO) : L[l]; })()); }
const TIER_VAL = [1, 1, 0.9, 0.35, 0.18, 0.1, 0.06, 0.04, 0.03];   // tra i dilettanti i cartellini valgono poco
function playerValue(o, age, tier) {
  const af = age < 21 ? 1.6 : age < 24 ? 1.35 : age < 29 ? 1.15 : age < 32 ? 0.8 : 0.45;
  return Math.max(500, Math.round(1000 * Math.pow(1.16, o - 20) * af * TIER_VAL[tier || 0] / 500) * 500);
}

/* ---------- avvio ---------- */
function initExec(from, bg) {
  const p = S.player;
  // si torna alla scrivania: lo storico e le qualità da dirigente restano
  if (S.exec && S.exec.hist) {
    S.mode = 'exec'; const e = S.exec; e.job = null; e.cl = null; e.board = null; e.apps = []; e.vac = [];
    S.youth = null; S.myRes = []; if (S.coach) S.coach.job = null;
    S.msgs.forEach(m => { if (m.state === 'open' && m.type !== 'execswitch') m.state = 'expired'; });
    refreshExecVac(14); return;
  }
  let a;
  if (bg) { const b = PASSATO[bg].a; a = { val: b + gauss(), tra: 6 + gauss(), eco: 5 + STUDIO[p.studio].pt / 2 + gauss(), ret: b - 1 + PASSATO[bg].rep / 8 + gauss(), lea: b - 1 + gauss() }; }
  else if (from === 'coach') { const c = S.coach.attrs; a = { val: 4 + (c.gio + c.tat) * 0.3, tra: 6 + gauss(), eco: 5 + STUDIO[p.studio].pt / 2, ret: 5 + S.coach.rep / 8, lea: 4 + c.mot * 0.45 }; }
  else { const pa = p.attrs; a = { val: 5 + ovr() / 15, tra: 5 + gauss(), eco: 5 + STUDIO[p.studio].pt / 2 + gauss(), ret: 5 + p.rep / 8 + idolBest(), lea: 4 + pa.det * 0.3 }; }
  for (const k in a) a[k] = clamp(a[k] + rnd(-0.5, 0.5), 1, 20);
  const pp = bg ? PASSATO[bg].pt : exPlayerPoints();
  const cp = S.coach ? rankingPoints().all : 0;
  S.mode = 'exec';
  S.exec = { attrs: a, dip: null, course: null, rep: bg ? PASSATO[bg].rep * 0.8 : clamp(((S.coach && S.coach.rep) || p.rep * 0.6) * 0.8, 0, 50),
    pts: Math.min(35, pp + cp), job: null, vac: [], vacId: 0, apps: [], hist: [], board: null, cl: null, market: [], mId: 0, offers: [],
    reports: [], from: bg || from, started: seasonLabel(S.season), orgW: 0 };
  if (bg) p.money = START_MONEY[bg] || 10000;
  S.youth = null; S.myRes = [];
  if (S.coach) S.coach.job = null;
  S.msgs.forEach(m => { if (m.state === 'open' && m.type !== 'execswitch') m.state = 'expired'; });
  refreshExecVac(14);
  const idol = idolClub();
  if (idol != null) execOffer(idol, 'oss', 'Ti conosciamo bene: vuoi lavorare con noi come osservatore? È il modo migliore per imparare il mestiere.');
  addMsg('GPverse', 'Inizia la carriera da dirigente',
    'Si parte di solito da osservatore o responsabile del settore giovanile. Per fare il direttore sportivo nei professionisti (Serie A, B e C) serve il diploma FIGC con l\'iscrizione all\'Elenco Speciale dei Direttori Sportivi; nei dilettanti no. ' +
    'Il direttore tecnico, nel gioco, va a chi ha un passato da allenatore con UEFA A o PRO.');
}

/* ---------- requisiti e prestigio ---------- */
function execReq(cid, role) {
  const t = club(cid).tier;
  if (role === 'ds' && t <= 2) return { ok: !!E_().dip, txt: 'Diploma DS (Elenco Speciale)' };
  if (role === 'dt' && t <= 2) return { ok: coachHas('A'), txt: 'UEFA A o PRO' };
  if (role === 'dt' && t === 3) return { ok: coachHas('B'), txt: 'UEFA B' };
  return { ok: true, txt: 'Nessuna' };
}
function execPrestige(cid, role) {
  const v = [85, 68, 52, 40, 30, 21, 14, 9, 5][club(cid).tier];
  return v * { oss: 0.35, rsg: 0.5, ds: 1, dt: 1.05 }[role];
}
function execSalary(cid, role) {
  const s = [700000, 180000, 60000, 22000, 9000, 4000, 1800, 800, 300][club(cid).tier];
  return Math.round(s * { oss: 0.12, rsg: 0.25, ds: 1, dt: 1.1 }[role] * (1 + E_().rep / 120) / 100) * 100;
}

/* ---------- mercato dei dirigenti ---------- */
function refreshExecVac(n) {
  const e = E_(), now = nowAbs(), p = S.player;
  e.vac = e.vac.filter(v => v.exp >= now);
  const have = new Set(e.vac.map(v => v.clubId + v.role));
  if (e.job) have.add(e.job.clubId + e.job.role);
  let tries = 0;
  while (n > 0 && tries++ < 400) {
    const near = R() < 0.5;
    let c = pick(S.clubs);
    if (near) { const l = S.clubs.filter(x => cityDist(x, p) < 14); if (l.length) c = pick(l); }
    const role = pick(['oss', 'oss', 'rsg', 'rsg', 'ds', 'ds', 'dt']);
    if (role === 'dt' && c.tier > 4) continue;
    const pr = execPrestige(c.id, role);
    if (pr > e.rep + 14 || (pr < e.rep - 30 && R() < 0.8)) continue;
    if (have.has(c.id + role)) continue;
    have.add(c.id + role);
    e.vac.push({ id: ++e.vacId, clubId: c.id, role, exp: now + rint(3, 8) }); n--;
  }
}
function execApply(vid) {
  const e = E_(), v = e.vac.find(x => x.id === vid); if (!v) return 'Posto non più disponibile';
  if (e.apps.length >= 3) return 'Hai già tre candidature in corso';
  if (e.apps.some(a => a.vid === vid)) return 'Ti sei già candidato';
  e.apps.push({ vid, v: Object.assign({}, v), ans: nowAbs() + rint(1, 3) });
  return '';
}
function execDecideApps() {
  const e = E_(), now = nowAbs(), p = S.player;
  e.apps = e.apps.filter(a => {
    if (a.ans > now) return true;
    const v = a.v, c = club(v.clubId), rq = execReq(v.clubId, v.role);
    if (!rq.ok) { addMsg('Presidente — ' + c.name, 'Candidatura respinta', `Per fare il ${EROLE[v.role].toLowerCase()} da noi serve: ${rq.txt}.`); return false; }
    const ch = sig((e.rep + idolBonus(v.clubId) * 6 + e.attrs.ret / 2 - execPrestige(v.clubId, v.role) - 1) / 5) * (cityDist(c, p) < 15 ? 1 : 0.8);
    if (R() < ch) execOffer(v.clubId, v.role, `Abbiamo scelto te: il posto di ${EROLE[v.role].toLowerCase()} di ${c.name} è tuo, se lo vuoi.`);
    else addMsg('Presidente — ' + c.name, 'Candidatura non accolta', 'Abbiamo preferito un altro profilo. Grazie comunque.');
    e.vac = e.vac.filter(x => x.id !== v.id);
    return false;
  });
}
function execOffer(cid, role, body) {
  const c = club(cid), years = role === 'ds' || role === 'dt' ? rint(1, 3) : rint(1, 2), salary = execSalary(cid, role);
  addMsg('Presidente — ' + c.name, `Offerta: ${EROLE[role].toLowerCase()} · ${c.name}`, body + `\n\nContratto: ${years} ${years > 1 ? 'stagioni' : 'stagione'}, ${salary ? eur(salary) + ' a stagione' : 'rimborso spese'}.`,
    { type: 'execjob', state: 'open', offer: { clubId: cid, role, years, salary }, exp: Math.min(52, S.week + 3) });
}
function execAcceptJob(m) {
  const o = m.offer, e = E_();
  if (!e) { initExec('coach'); }
  const ee = E_();
  if (!execReq(o.clubId, o.role).ok) { addMsg('FIGC', 'Tesseramento impossibile', 'Non hai la qualifica richiesta per questo incarico.'); m.state = 'declined'; return; }
  m.state = 'accepted';
  const j = ee.job;
  if (j && j.clubId === o.clubId && j.role === o.role) { j.years += o.years; j.salary = o.salary; addMsg('Presidente — ' + club(o.clubId).name, 'Rinnovo firmato', 'Resti al tuo posto.'); return; }
  S.msgs.forEach(z => { if (z !== m && z.type === 'execjob' && z.state === 'open') z.state = 'expired'; });
  if (ee.job) closeExecSeason('Lasciato per un nuovo incarico');
  execStartJob(o.clubId, o.role, o.years, o.salary);
}
function execStartJob(cid, role, years, salary) {
  const e = E_(), c = club(cid);
  e.job = { clubId: cid, role, years, salary, since: seasonLabel(S.season) };
  if (S.week >= END_WEEK) e.job.fresh = true;
  e.vac = e.vac.filter(v => !(v.clubId === cid && v.role === role));
  S.myRes = []; e.ss = { v: 0, n: 0, p: 0 };
  e.cl = { coach: npcCoach(c.tier), youthInv: { str: 34, tec: 33, sco: 33 }, vivaio: [], startYouth: c.youth };
  if (role === 'ds' || role === 'dt') {
    e.cl.roster = genClubRoster(c);
    e.cl.budget = { tr: BUDGET[c.tier][0], wg: 0 };
    e.cl.budget.wg = Math.max(BUDGET[c.tier][1], Math.round(wageBill() * 1.08 / 1000) * 1000);   // la società copre gli ingaggi che ha già
    e.market = []; genMarket();
  }
  if (role === 'rsg' || role === 'dt') e.cl.vivaio = genVivaio(c, 5);
  if (role === 'oss') e.task = e.task || { area: areaOf(c), liv: 'giov' };
  e.board = execBoard();
  addMsg('Presidente — ' + c.name, 'Benvenuto in società', `Da oggi sei ${EROLE[role].toLowerCase()} di ${c.name} (${TIERS[c.tier].name}).` + (e.board ? ` Obiettivo della stagione: ${e.board.label}.` : ''));
}
function areaOf(c) { for (const k in AREE) if (c.geo >= AREE[k].lo && c.geo < AREE[k].hi) return k; return 'C'; }
function execResign() {
  const e = E_(); if (!e.job) return;
  closeExecSeason('Dimissioni');
  addMsg('GPverse', 'Dimissioni', `Hai lasciato ${club(e.job.clubId).name}.`);
  e.job = null; e.cl = null; e.board = null; e.rep = clamp(e.rep - 1, 0, 100);
}
function closeExecSeason(note) {
  const e = E_(), j = e.job; if (!j) return;
  const comp = compOfClub(j.clubId), pos = sortedTable(comp).findIndex(r => r.id === j.clubId) + 1;
  e.hist.push({ stagione: seasonLabel(S.season), club: club(j.clubId).name, clubId: j.clubId, ruolo: EROLE[j.role], pos, note: note || '' });
}

/* ---------- squadra, rosa e allenatore ---------- */
function npcCoach(tier) {
  const q = clamp(7 + (8 - tier) * 0.9 + gauss() * 2, 3, 20);
  return { nome: pick(NOMI) + ' ' + pick(COGNOMI), q, sal: Math.round(coachSalaryNPC(tier, q) / 100) * 100, lic: ['UEFA PRO', 'UEFA PRO', 'UEFA A', 'UEFA B', 'Licenza D', 'Licenza D', 'Licenza D', 'Licenza D', '—'][tier] };
}
function coachSalaryNPC(tier, q) { return [900000, 250000, 70000, 30000, 14000, 7000, 3500, 1800, 600][tier] * Math.pow(1.1, q - 10); }
function mkPlayer(o, eta, ruolo, tier, clubId) {
  const pot = eta < 24 ? Math.max(o, o / interp(AGE_CURVE, eta + 0.5) * rnd(0.9, 1.15)) : o;
  return { id: 'x' + (++S.npcId), nome: pick(NOMI), cognome: pick(COGNOMI), ruolo, eta, ovr: Math.max(3, o), pot,
    sal: Math.round(salaryFor(tier, o) * rnd(0.8, 1.2) / 100) * 100, anni: rint(1, 4), clubId, err: gauss() };
}
function genClubRoster(c) {
  const out = [], cnt = { P: 3, D: 8, C: 8, A: 5 }, sl = { P: 1, D: 4, C: 3, A: 3 };
  for (const r in cnt) for (let i = 0; i < cnt[r]; i++) out.push(mkPlayer(c.str + (i < sl[r] ? 1.5 : -3) + gauss() * 2.5, rint(18, 34), r, c.tier, c.id));
  return out;
}
function bestXI(roster) {
  const sl = { P: 1, D: 4, C: 3, A: 3 }, xi = [], used = new Set();
  for (const r in sl) roster.filter(x => x.ruolo === r).sort((a, b) => b.ovr - a.ovr).slice(0, sl[r]).forEach(x => { xi.push(x); used.add(x); });
  roster.filter(x => !used.has(x)).sort((a, b) => b.ovr - a.ovr).slice(0, 11 - xi.length).forEach(x => xi.push(x));
  return xi;
}
function rosterStrength(roster) {
  const xi = bestXI(roster); if (!xi.length) return 10;
  let s = xi.reduce((a, x) => a + x.ovr, 0) / 11;
  if (!xi.some(x => x.ruolo === 'P')) s -= 5;
  return s;
}
function updateClubStrength() {
  const e = E_(), c = club(e.job.clubId);
  c.str = Math.round((rosterStrength(e.cl.roster) + (e.cl.coach.q - 10) / 4) * 10) / 10;
}
function wageBill() { const e = E_(); return e.cl.roster.reduce((a, x) => a + x.sal, 0) + e.cl.coach.sal; }
function execBoard() {
  const e = E_(), j = e.job, comp = compOfClub(j.clubId);
  const list = comp.teams.slice().sort((a, b) => S.clubs[b].str - S.clubs[a].str), n = list.length, r = list.indexOf(j.clubId) + 1, tier = club(j.clubId).tier;
  let label;
  if (j.role === 'oss') label = 'Trovare talenti';
  else if (j.role === 'rsg') label = 'Far crescere il vivaio';
  else if (tier === 0) label = r <= 2 ? 'Vincere lo scudetto' : r <= 6 ? 'Qualificarsi per l\'Europa' : r <= 14 ? 'Centro classifica' : 'Salvezza';
  else label = r <= 2 ? 'Vincere il campionato' : r <= Math.ceil(n * 0.3) ? 'Lottare per la promozione' : r <= Math.ceil(n * 0.65) ? 'Centro classifica' : 'Salvezza';
  return { label, exp: j.role === 'ds' || j.role === 'dt' ? r : null, conf: 60 };
}

/* ---------- mercato dei giocatori ---------- */
function estimate(x) {   // stima del valore: più sei bravo a valutare (e più lo hai visto), più è precisa
  const e = E_(), err = clamp((21 - e.attrs.val) / 3.2, 0.6, 6) * (x.seen ? 0.45 : 1);
  const mid = x.ovr + x.err * err * 0.8;
  return [mid - err, mid + err];
}
function genMarket() {
  const e = E_(), c = club(e.job.clubId), t = c.tier;
  e.market = e.market.filter(x => x.shortlist);
  const pool = S.clubs.filter(x => x.id !== c.id && x.tier >= Math.max(0, t - 1 - (e.rep > 50 ? 1 : 0)) && x.tier <= Math.min(8, t + 2));
  for (let i = 0; i < 26; i++) {
    const oc = pick(pool), r = pick(['P', 'D', 'D', 'C', 'C', 'A', 'A']);
    const x = mkPlayer(oc.str + gauss() * 4, rint(17, 34), r, t, oc.id);
    x.mid = ++e.mId; x.ask = Math.round(playerValue(x.ovr, x.eta, oc.tier) * rnd(1, 1.45) / 500) * 500;
    x.sal = Math.round(salaryFor(t, x.ovr) * rnd(0.9, 1.25) / 100) * 100;
    e.market.push(x);
  }
  for (let i = 0; i < 8; i++) {      // svincolati
    const r = pick(['P', 'D', 'C', 'A']), x = mkPlayer(c.str - 3 + gauss() * 5, rint(21, 35), r, t, null);
    x.mid = ++e.mId; x.ask = 0; x.sal = Math.round(salaryFor(t, x.ovr) * rnd(0.8, 1.1) / 100) * 100;
    e.market.push(x);
  }
}
function scoutPlayer(mid) {
  const e = E_(), x = e.market.find(m => m.mid === mid); if (!x) return '';
  if (e.seenWeek === S.week && e.seenCount >= 3) return 'Questa settimana hai già visionato tre giocatori';
  if (e.seenWeek !== S.week) { e.seenWeek = S.week; e.seenCount = 0; }
  e.seenCount++; x.seen = true; return '';
}
function makeBid(mid, fee, sal, anni) {
  const e = E_(), x = e.market.find(m => m.mid === mid); if (!x) return 'Giocatore non più disponibile';
  if (x.clubId != null && !inWindow()) return 'Mercato chiuso: puoi prendere solo svincolati';
  if (fee > e.cl.budget.tr) return 'Budget per i trasferimenti insufficiente';
  if (e.offers.some(o => o.mid === mid)) return 'Hai già una trattativa aperta per lui';
  if (e.cl.roster.length >= 30) return 'Rosa piena (massimo 30 giocatori)';
  e.offers.push({ mid, fee, sal, anni, ans: nowAbs() + 1 });
  return '';
}
function decideBids() {
  const e = E_(), now = nowAbs(), c = club(e.job.clubId);
  e.offers = e.offers.filter(o => {
    if (o.ans > now) return true;
    const x = e.market.find(m => m.mid === o.mid); if (!x) return false;
    const owner = x.clubId != null ? club(x.clubId) : null, nm = `${x.nome} ${x.cognome}`;
    const tf = 1 + (e.attrs.tra - 10) * 0.012;
    const clubOk = !owner || o.fee * tf >= x.ask * rnd(0.82, 1.05);
    const appeal = owner ? (owner.tier - c.tier) : 1;
    const playerOk = o.sal * tf >= x.sal * rnd(0.85, 1.02) && (appeal >= 0 || R() < 0.35 + appeal * 0.1 + e.attrs.ret * 0.02);
    if (!clubOk) addMsg('Trattativa — ' + owner.name, 'Offerta rifiutata: ' + nm, `${owner.name} giudica bassa l'offerta di ${eur(o.fee)}. Chiedono circa ${eur(x.ask)}.`);
    else if (!playerOk) addMsg('Procuratore di ' + nm, 'Il giocatore dice no', `${nm} non è convinto: ${appeal < 0 ? 'non vuole scendere di categoria' : 'chiede un ingaggio più alto (' + eur(x.sal) + ')'}.`);
    else if (o.fee > e.cl.budget.tr) addMsg('Amministrazione', 'Operazione bloccata', 'Il budget non copre più questa spesa.');
    else {
      e.cl.budget.tr -= o.fee;
      const pl = Object.assign({}, x, { sal: o.sal, anni: o.anni, clubId: c.id, seen: true, fresh: S.week >= END_WEEK || undefined });
      delete pl.ask; delete pl.mid; delete pl.shortlist;
      e.cl.roster.push(pl);
      e.market = e.market.filter(m => m !== x);
      addMsg('Segreteria — ' + c.name, 'Colpo di mercato: ' + nm, `${nm} (${ROLES[x.ruolo].name.toLowerCase()}, ${x.eta} anni) è un nuovo giocatore di ${c.name}` + (o.fee ? ` per ${eur(o.fee)}` : ' a parametro zero') + `. Ingaggio ${eur(o.sal)} per ${o.anni} ${o.anni > 1 ? 'stagioni' : 'stagione'}.`);
      e.attrs.tra = clamp(e.attrs.tra + 0.08, 1, 20);
    }
    return false;
  });
}
function toggleSale(id) { const x = E_().cl.roster.find(p => p.id === id); if (x) x.sale = !x.sale; }
function saleOffers() {
  const e = E_(), c = club(e.job.clubId);
  e.cl.roster.filter(x => x.sale).forEach(x => {
    if (R() > 0.22) return;
    if (S.msgs.some(m => m.type === 'sellofer' && m.state === 'open' && m.offer.pid === x.id)) return;
    const buyers = S.clubs.filter(b => b.id !== c.id && Math.abs(b.str - x.ovr) < 6);
    if (!buyers.length) return;
    const b = pick(buyers), fee = Math.round(playerValue(x.ovr, x.eta, Math.min(b.tier, c.tier)) * rnd(0.65, 1.2) * (1 + (e.attrs.tra - 10) * 0.015) / 1000) * 1000;
    addMsg('Trattativa — ' + b.name, `Offerta per ${x.nome} ${x.cognome}`, `${b.name} (${TIERS[b.tier].name}) offre ${eur(fee)} per ${x.nome} ${x.cognome}.`,
      { type: 'sellofer', state: 'open', offer: { pid: x.id, clubId: b.id, fee }, exp: Math.min(52, S.week + 2) });
  });
}
function execAcceptSale(m) {
  const e = E_(), o = m.offer, x = e.cl && e.cl.roster.find(p => p.id === o.pid);
  m.state = 'accepted';
  if (!x) return;
  if (!inWindow()) { addMsg('Lega', 'Mercato chiuso', 'La cessione non si può depositare a mercato chiuso.'); m.state = 'expired'; return; }
  e.cl.roster = e.cl.roster.filter(p => p !== x);
  e.cl.budget.tr += o.fee;
  addMsg('Segreteria — ' + club(e.job.clubId).name, 'Cessione: ' + x.nome + ' ' + x.cognome, `Venduto a ${club(o.clubId).name} per ${eur(o.fee)}. L'incasso va nel budget per i trasferimenti.`);
}
function releasePlayer(id) {
  const e = E_(), x = e.cl.roster.find(p => p.id === id); if (!x) return '';
  const cost = Math.round(x.sal * x.anni * 0.5);
  if (cost > e.cl.budget.tr) return 'Non hai budget per la buonuscita (' + eur(cost) + ')';
  e.cl.budget.tr -= cost; e.cl.roster = e.cl.roster.filter(p => p !== x);
  return '';
}
function renewPlayer(id) {
  const e = E_(), x = e.cl.roster.find(p => p.id === id), c = club(e.job.clubId); if (!x) return '';
  const want = Math.round(salaryFor(c.tier, x.ovr) * rnd(0.95, 1.2) / 100) * 100;
  x.sal = Math.max(x.sal, want); x.anni += x.eta > 31 ? 1 : 2;
  return `Rinnovato fino a ${x.anni} stagioni, ingaggio ${eur(x.sal)}`;
}
function coachCandidates() {
  const e = E_(), t = club(e.job.clubId).tier;
  if (!e.cl.cands || e.cl.candsW !== S.week) { e.cl.cands = Array.from({ length: 5 }, () => npcCoach(clamp(t + rint(-1, 1), 0, 8))); e.cl.candsW = S.week; }
  return e.cl.cands;
}
function hireCoach(i) {
  const e = E_(), nc = coachCandidates()[i]; if (!nc) return '';
  const cost = Math.round(e.cl.coach.sal * 0.5);
  if (cost > e.cl.budget.tr) return 'Non hai budget per l\'esonero (' + eur(cost) + ')';
  e.cl.budget.tr -= cost;
  addMsg('Segreteria', 'Cambio in panchina', `Esonerato ${e.cl.coach.nome}. Il nuovo allenatore è ${nc.nome}.`);
  e.cl.coach = nc; e.cl.cands = null;
  if (e.board) e.board.conf = clamp(e.board.conf + 4, 0, 100);
  return '';
}

/* ---------- vivaio ---------- */
function genVivaio(c, n) {
  return Array.from({ length: n }, () => { const eta = rint(15, 18), o = c.youth * interp(AGE_CURVE, eta) + gauss() * 3; return mkPlayer(o, eta, pick(['P', 'D', 'C', 'A']), c.tier, c.id); });
}
function promoteYouth(id) {
  const e = E_(), x = e.cl.vivaio.find(p => p.id === id); if (!x) return '';
  e.cl.vivaio = e.cl.vivaio.filter(p => p !== x);
  if (e.cl.roster) { x.anni = 3; x.sal = Math.round(x.sal * 0.5 / 100) * 100; e.cl.roster.push(x); return `${x.nome} ${x.cognome} entra in prima squadra`; }
  e.promoted = (e.promoted || []).concat([{ pot: x.pot, n: x.nome + ' ' + x.cognome }]);
  return `${x.nome} ${x.cognome} è stato proposto al direttore sportivo e aggregato alla prima squadra`;
}

/* ---------- osservatore ---------- */
function scoutWeek() {
  const e = E_(); if (R() > 0.3 + e.attrs.ret / 80) return;
  const a = AREE[e.task.area], liv = e.task.liv;
  const pool = S.clubs.filter(c => c.geo >= a.lo && c.geo < a.hi && (liv === 'pro' ? TIERS[c.tier].pro : liv === 'dil' ? !TIERS[c.tier].pro : true));
  if (!pool.length) return;
  const c = pick(pool), eta = liv === 'giov' ? rint(13, 18) : rint(18, 26);
  const pa = clamp(liv === 'giov' ? 30 + 55 * Math.pow(R(), 1.6) : c.str + gauss() * 8 + (eta < 22 ? 4 : 0), 15, 95);
  const o = pa * interp(AGE_CURVE, eta) * rnd(0.85, 1.05);
  const x = mkPlayer(o, eta, pick(['P', 'D', 'C', 'A']), c.tier, c.id);
  x.pa = pa; x.rid = ++e.mId; x.state = 'new';
  const err = clamp((21 - e.attrs.val) / 2.5, 1, 8);
  x.est = clamp(pa + gauss() * err, 10, 99);
  e.reports.unshift(x); if (e.reports.length > 30) e.reports.pop();
}
function reportAction(rid, act) {
  const e = E_(), x = e.reports.find(r => r.rid === rid); if (!x || x.state !== 'new') return;
  x.state = act;   // 'sig' segnalato, 'sca' scartato
}

/* ---------- settimana ---------- */
function advanceExecWeek() {
  S.week++;
  if (S.week > SEASON_WEEKS) execNewSeason();
  const e = E_(), j = e.job;
  if (j && e.cl && e.cl.roster) updateClubStrength();
  let pm = null;
  if (j) { const comp = compOfClub(j.clubId); if (comp.weeks.includes(S.week)) pm = { compId: comp.id, clubId: j.clubId, boost: 0 }; }
  for (const c of S.comps) simRound(c, S.week, pm);
  let rec = null;
  if (pm && pm.result) rec = execMatch(pm);
  execWeekly();
  execEvents();
  return rec;
}
function execMatch(pm) {
  const e = E_(), r = pm.result, j = e.job;
  const rec = { season: S.season, week: S.week, comp: r.comp, opp: S.clubs[r.opp].name, home: r.home, gf: r.gf, ga: r.ga, played: true, senior: false, coach: true, why: '' };
  S.myRes.push(rec); if (S.myRes.length > 60) S.myRes.shift();
  if (r.gf > r.ga) e.ss.v++; else if (r.gf < r.ga) e.ss.p++; else e.ss.n++;
  if (e.board && e.board.exp) {
    const comp = compOfClub(j.clubId), pos = sortedTable(comp).findIndex(x => x.id === j.clubId) + 1, b = e.board;
    b.conf = clamp(b.conf + (r.gf > r.ga ? 2 : r.gf < r.ga ? -2.4 : 0) + (b.exp - pos) * 0.3 + (55 - b.conf) * 0.03, 0, 100);
    if (b.conf < 10 && S.week > 10) execSacked();
  }
  return rec;
}
function execSacked() {
  const e = E_(), c = club(e.job.clubId);
  closeExecSeason('Esonerato');
  addMsg('Presidente — ' + c.name, 'Sollevato dall\'incarico', 'Le cose non vanno: la società ha deciso di cambiare direttore.');
  e.rep = clamp(e.rep - 4, 0, 100); e.job = null; e.cl = null; e.board = null;
  refreshExecVac(6);
}
function execWeekly() {
  const e = E_(), j = e.job;
  if (j) {
    S.player.money += j.salary / 52; e.orgW++;
    e.rep = clamp(e.rep + 0.01 + execPrestige(j.clubId, j.role) / 4000, 0, 100);
    const k = pick({ oss: ['val', 'val', 'ret'], rsg: ['val', 'lea', 'eco'], ds: ['tra', 'eco', 'ret', 'val'], dt: ['lea', 'val', 'tra', 'eco'] }[j.role]);
    e.attrs[k] = clamp(e.attrs[k] + 0.05, 1, 20);
    const c = club(j.clubId);
    if (j.role === 'oss') scoutWeek();
    if (j.role === 'rsg' || j.role === 'dt') {
      const inv = e.cl.youthInv, q = 0.5 + e.attrs.lea / 40;
      c.youth = clamp(c.youth + (inv.str + inv.tec - 60) / 2000 * q + 0.004 * q, 5, 95);
      if (R() < inv.sco / 900 && e.cl.vivaio.length < 10) { e.cl.vivaio.push(...genVivaio(c, 1)); }
    }
    if (e.cl && e.cl.roster) {
      if (e.board && wageBill() > e.cl.budget.wg) e.board.conf = clamp(e.board.conf - 0.6, 0, 100);
      e.cl.roster.forEach(x => { if (x.eta < 24 && x.pot > x.ovr) x.ovr += (x.pot * interp(AGE_CURVE, x.eta + S.week / 52) - x.ovr) * 0.01; });
    }
  }
  const cr = e.course;
  if (cr) execCourseTick();
}
function execEvents() {
  const e = E_(), w = S.week;
  S.msgs.forEach(m => { if (m.state === 'open' && m.exp && (m.exp < w || (w === 1 && m.exp > 40))) m.state = 'expired'; });
  execDecideApps();
  if (typeof coachReturnOffer === 'function') coachReturnOffer();
  e.vac = e.vac.filter(v => v.exp >= nowAbs());
  const target = w >= 36 || w <= 4 ? 16 : 8;
  if (e.vac.length < target) refreshExecVac(Math.min(3, target - e.vac.length));
  if (e.job && e.cl && e.cl.roster) {
    decideBids();
    if (inWindow()) saleOffers();
    if (w === 44 || w === 19 || (inWindow() && w % 3 === 0)) genMarket();
  }
  if (R() < 0.02 + e.rep / 2500 && (w >= 36 || w <= 4 || !e.job)) {
    const l = e.vac.filter(v => execReq(v.clubId, v.role).ok && (!e.job || execPrestige(v.clubId, v.role) > execPrestige(e.job.clubId, e.job.role) + 2));
    if (l.length) { const v = pick(l); execOffer(v.clubId, v.role, `Ti seguiamo da tempo: ti vogliamo come ${EROLE[v.role].toLowerCase()}.`); e.vac = e.vac.filter(x => x !== v); }
  }
  if (w === 36 && e.job && e.job.years === 1) {
    const c = club(e.job.clubId);
    if (!e.board || !e.board.exp || e.board.conf >= 40) execOffer(c.id, e.job.role, `${c.name} vuole confermarti anche per la prossima stagione.`);
    else addMsg('Presidente — ' + c.name, 'Non confermato', 'A fine stagione la società cambierà direttore.');
  }
  if (w === END_WEEK) execSeasonEnd();
}
function execSeasonEnd() {
  const e = E_(), j = e.job;
  if (j) {
    const c = club(j.clubId), comp = compOfClub(j.clubId), pos = sortedTable(comp).findIndex(x => x.id === j.clubId) + 1;
    let note = pos + '° posto', dr = 0;
    if (pos === 1) note = c.tier === 0 ? 'Campione d\'Italia' : 'Promozione in ' + TIERS[c.tier - 1].name;
    if (e.board && e.board.exp) { dr += (e.board.exp - pos) * 0.5 + (pos === 1 ? 4 : 0); }
    if (j.role === 'oss') {
      const sig = e.reports.filter(r => r.state === 'sig'), sca = e.reports.filter(r => r.state === 'sca' && r.pa > 72);
      const good = sig.filter(r => r.pa >= 65).length, bad = sig.filter(r => r.pa < 45).length;
      dr += good * 1.2 - bad * 0.6 - sca.length * 0.8;
      addMsg('Presidente — ' + c.name, 'Bilancio dell\'osservatore', `Hai segnalato ${sig.length} giocatori: ${good} veri talenti, ${bad} abbagli.` + (sca.length ? ` ${sca.length} che avevi scartato stanno esplodendo altrove.` : ''));
      e.reports.forEach(r => { if (r.state !== 'new') r.state = 'old'; });
      note = `${good} talenti segnalati`;
    }
    if (j.role === 'rsg' || j.role === 'dt') {
      const dy = c.youth - e.cl.startYouth;
      const pro = (e.promoted || []).filter(x => x.pot >= c.str).length;
      dr += dy * 0.6 + pro;
      e.cl.startYouth = c.youth; e.promoted = [];
      if (j.role === 'rsg') note = `vivaio ${dy >= 0 ? '+' : ''}${dy.toFixed(1)}`;
    }
    e.rep = clamp(e.rep + dr, 0, 100);
    closeExecSeason(note);
  }
  promoteRelegate();
}
function execNewSeason() {
  S.season++; S.week = 1;
  const e = E_();
  buildSeniorComps();
  S.myRes = [];
  if (e.job) {
    const c = club(e.job.clubId);
    e.ss = { v: 0, n: 0, p: 0 };
    if (e.cl && e.cl.roster) {
      const gone = [];
      e.cl.roster.forEach(x => {
        x.eta++;
        const target = x.eta < 27 ? x.pot * interp(AGE_CURVE, x.eta) : x.ovr * interp(AGE_CURVE, x.eta) / interp(AGE_CURVE, x.eta - 1);
        x.ovr = Math.max(3, x.ovr + (target - x.ovr) * 0.6 + gauss());
        if (x.fresh) delete x.fresh; else x.anni--; if (x.anni <= 0) gone.push(x);
      });
      e.cl.roster = e.cl.roster.filter(x => x.anni > 0);
      if (gone.length) addMsg('Segreteria — ' + c.name, 'Contratti scaduti', 'Lasciano la squadra a parametro zero: ' + gone.map(x => x.nome + ' ' + x.cognome).join(', ') + '.');
      e.cl.budget = { tr: Math.max(e.cl.budget.tr * 0.3, 0) + BUDGET[c.tier][0], wg: Math.max(BUDGET[c.tier][1], Math.round(wageBill() * 1.03 / 1000) * 1000) };
      updateClubStrength();
    }
    if (e.cl && e.cl.vivaio) { e.cl.vivaio.forEach(x => x.eta++); e.cl.vivaio = e.cl.vivaio.filter(x => x.eta <= 19); if (e.cl.vivaio.length < 4) e.cl.vivaio.push(...genVivaio(c, 2)); }
    if (e.job.fresh) delete e.job.fresh; else e.job.years--;
    if (e.job.years <= 0) { addMsg('GPverse', 'Contratto scaduto', `Il contratto con ${c.name} è terminato.`); e.job = null; e.cl = null; e.board = null; }
    else e.board = execBoard();
  }
  refreshExecVac(10);
}

/* ---------- diploma di direttore sportivo ---------- */
function execCourseReqs(k) {
  const e = E_(), out = [], add = (ok, t) => out.push({ ok, t });
  add(S.player.studio !== 'media' || e.orgW >= 520, 'Diploma di scuola superiore (o 10 anni da dirigente)');
  add(!e.dip, 'Non già diplomato');
  add(S.player.money >= ECOURSES[k].fee, `Quota di ${eur(ECOURSES[k].fee)} (hai ${eur(Math.round(S.player.money))})`);
  return out;
}
function execRanking() {
  const e = E_();
  return { carriera: Math.round(e.pts), dirigente: Math.round(Math.min(20, e.orgW / 52 * 2.5)), studio: STUDIO[S.player.studio].pt };
}
function execEnroll(k) {
  const e = E_(), K = ECOURSES[k];
  if (e.course) return 'Sei già iscritto a un corso';
  if (!K.win.some(([a, b]) => S.week >= a && S.week <= b)) return 'Iscrizioni chiuse in questo periodo';
  if (execCourseReqs(k).some(r => !r.ok)) return 'Non hai tutti i requisiti';
  const start = absW(S.season + (S.week >= 40 ? 1 : 0), K.start);
  e.course = { k, state: 'domanda', start, end: start + K.dur, decide: start - 1 };
  addMsg('Settore Tecnico FIGC', 'Domanda inviata: ' + K.n, k === 'DSC' ? 'La graduatoria (massimo 40 allievi) esce poco prima dell\'inizio del corso.' : 'Il corso accreditato inizierà a breve; alla fine ti aspetta l\'esame a Coverciano.');
  return '';
}
function execCourseTick() {
  const e = E_(), cr = e.course, now = nowAbs(), K = ECOURSES[cr.k];
  if (cr.state === 'domanda' && now >= cr.decide) {
    if (S.player.money < K.fee) { e.course = null; addMsg('Settore Tecnico FIGC', 'Iscrizione annullata', 'Non hai versato la quota di partecipazione.'); return; }
    const r = execRanking(), tot = r.carriera + r.dirigente + r.studio;
    const ch = cr.k === 'DSA' ? 0.95 : sig((tot - 16) / 5);
    if (R() < ch) { S.player.money -= K.fee; cr.state = 'corso'; addMsg('Settore Tecnico FIGC', 'Ammesso: ' + K.n, `Quota versata: ${eur(K.fee)}. ${K.note}.`); }
    else { e.course = null; addMsg('Settore Tecnico FIGC', 'Non ammesso', `Punteggio in graduatoria ${tot}: non sei rientrato tra i 40 ammessi. Puoi riprovare al prossimo bando o scegliere un corso accreditato.`); }
    return;
  }
  if (cr.state === 'corso' && now >= cr.end) {
    e.course = null;
    const avg = EATTR.reduce((s, [k]) => s + e.attrs[k], 0) / EATTR.length;
    if (R() < 0.8 + (avg - 8) * 0.03) {
      const voto = Math.round(clamp(64 + avg * 1.6 + gauss() * 7, 60, 100));
      e.dip = { season: S.season, voto, via: cr.k === 'DSC' ? 'Coverciano' : 'corso accreditato' };
      e.attrs.eco = clamp(e.attrs.eco + 1, 1, 20); e.attrs.tra = clamp(e.attrs.tra + 1, 1, 20);
      e.rep = clamp(e.rep + 3, 0, 100);
      addMsg('Settore Tecnico FIGC', 'Diploma di Direttore Sportivo', `Esame superato con ${voto}/100. Sei iscritto all'Elenco Speciale dei Direttori Sportivi: ora puoi fare il DS anche in Serie A, B e C.`);
    } else addMsg('Settore Tecnico FIGC', 'Esame non superato', 'La commissione non ti ha promosso. Dovrai ripetere il percorso.');
  }
}

/* ---------- passaggio da allenatore a dirigente ---------- */
function execSwitchOffer() {
  const co = S.coach, age = ageNow();
  if (!co || age < 45 || co.rep < 25 || R() > 0.35) return;
  const cand = S.clubs.filter(c => Math.abs([85, 68, 52, 40, 30, 21, 14, 9, 5][c.tier] - co.rep) < 12);
  if (!cand.length) return;
  const c = pick(cand), role = coachHas('A') && c.tier <= 3 ? 'dt' : c.tier <= 2 ? 'dt' : 'ds';
  addMsg('Presidente — ' + c.name, `Ti vogliamo dietro la scrivania: ${EROLE[role].toLowerCase()} di ${c.name}`,
    `Abbiamo pensato a te come ${EROLE[role].toLowerCase()}. Lasceresti la panchina e inizieresti la carriera da dirigente.`,
    { type: 'execswitch', state: 'open', offer: { clubId: c.id, role, years: 2, salary: 0 }, exp: Math.min(52, S.week + 4) });
}
function execAcceptSwitch(m) {
  const o = m.offer;
  if (S.coach && S.coach.job) closeJobSeason('Passato a dirigente');
  initExec('coach');
  const ok = execReq(o.clubId, o.role).ok, role = ok ? o.role : 'ds';
  if (!execReq(o.clubId, role).ok) { m.state = 'declined'; addMsg('FIGC', 'Qualifica mancante', 'Per questo incarico ti serve il diploma da direttore sportivo: puoi prenderlo dalla sezione Diploma DS.'); return; }
  m.state = 'accepted';
  execStartJob(o.clubId, role, o.years, execSalary(o.clubId, role));
}
function newExecGame(cfg) {
  newGame(Object.assign({}, cfg, { destino: 'casuale' }));
  if (typeof DB !== 'undefined') DB = null;
  S.player.status = 'retired';
  S.player.retired = { age: ageNow(), season: seasonLabel(S.season), reason: 'dirigente' };
  S.player.studio = cfg.studio;
  initExec('new', cfg.passato);
}
