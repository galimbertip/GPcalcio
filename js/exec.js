/* GPverse — GP Calcio — carriera da dirigente (V.0.4.0)
   Diploma di Direttore Sportivo secondo il bando FIGC 2026/27 (CU 22). */
'use strict';

const EROLE = { oss: 'Osservatore', rsg: 'Responsabile del settore giovanile', ds: 'Direttore sportivo', dt: 'Direttore tecnico', pres: 'Presidente' };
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
/* ---------- avvio ---------- */
function initExec(from, bg) {
  const p = S.player;
  if (typeof DB !== 'undefined' && !DB) { S.mode = 'exec'; dbInit(); }   // il mondo persistente vale anche per il dirigente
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
  if (club(cid).nat && role === 'ds') return { ok: true, txt: 'Nessuna (all\'estero il diploma italiano non è richiesto)' };
  if (role === 'ds' && t <= 2) return { ok: !!E_().dip, txt: 'Diploma DS (Elenco Speciale)' };
  if (role === 'dt' && t <= 2) return { ok: coachHas('A'), txt: 'UEFA A o PRO' };
  if (role === 'dt' && t === 3) return { ok: coachHas('B'), txt: 'UEFA B' };
  return { ok: true, txt: 'Nessuna' };
}
function execPrestige(cid, role) {
  const v = [85, 68, 52, 40, 30, 21, 14, 9, 5][club(cid).tier];
  return v * ({ oss: 0.35, rsg: 0.5, ds: 1, dt: 1.05, pres: 1.3 }[role] || 1);
}
function execSalary(cid, role) {
  const s = [700000, 180000, 60000, 22000, 9000, 4000, 1800, 800, 300][club(cid).tier];
  return Math.round(s * { oss: 0.12, rsg: 0.25, ds: 1, dt: 1.1 }[role] * (1 + E_().rep / 120) * (typeof fxSal === 'function' ? fxSal(club(cid)) : 1) / 100) * 100;
}

/* ---------- mercato dei dirigenti ---------- */
function refreshExecVac(n) {
  const e = E_(), now = nowAbs(), p = S.player;
  e.vac = e.vac.filter(v => v.exp >= now);
  const have = new Set(e.vac.map(v => v.clubId + v.role));
  if (e.job) have.add(e.job.clubId + e.job.role);
  let tries = 0;
  while (n > 0 && tries++ < 400) {
    const near = R() < 0.5, fx = !near && R() < 0.25 ? fxJobClubs() : null;   // V.0.28.0: scrivanie all'estero
    let c = fx && fx.length ? pick(fx) : pick(itc());
    if (near) { const l = itc().filter(x => cityDist(x, p) < 14); if (l.length) c = pick(l); }
    if (c.nat && !fxJobOk(c)) continue;
    const role = c.nat ? pick(['oss', 'ds', 'ds', 'dt']) : pick(['oss', 'oss', 'rsg', 'rsg', 'ds', 'ds', 'dt']);   // all'estero niente settore giovanile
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
    // dalla V.0.7.0 la rosa è quella vera dell'anagrafe: gli stessi giocatori che trovi nelle schede e sul mercato
    if (!DB) dbInit();
    e.cl.ds = true;
    const z = coachOfClub(cid, 'S');
    if (z) { const q = clamp(coachQ(z), 3, 20); e.cl.coach = { nome: z.name, q, sal: Math.round(coachSalaryNPC(c.tier, q) / 100) * 100, lic: e.cl.coach.lic, dbid: z.id }; }
    e.cl.budget = { tr: BUDGET[c.tier][0], wg: 0 };
    e.cl.budget.wg = Math.max(BUDGET[c.tier][1], Math.round(wageBill() * 1.08 / 1000) * 1000);   // la società copre gli ingaggi che ha già
    S.mk = null; MK();
    updateClubStrength();
  }
  if (role === 'rsg' || role === 'dt' || role === 'ds') e.cl.vivaio = genVivaio(c, 5);
  if (role === 'oss') e.task = e.task || { area: areaOf(c), liv: 'giov' };
  e.board = execBoard();
  if ((role === 'ds' || role === 'dt') && typeof stGet === 'function') stGet();
  addMsg('Presidente — ' + c.name, 'Benvenuto in società', `Da oggi sei ${EROLE[role].toLowerCase()} di ${c.name} (${lgName(c)}).` + (e.board ? ` Obiettivo della stagione: ${e.board.label}.` : ''));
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
// la forza della squadra: i migliori undici della rosa (anagrafe) più l'allenatore
function updateClubStrength() {
  const e = E_(), c = club(e.job.clubId);
  c.str = Math.round((clubStrDB(c.id) + (e.cl.coach.q - 10) / 4 + (typeof stFx === 'function' ? stFx().str : 0)) * 10) / 10;
}
function wageBill() { const e = E_(), cid = e.job.clubId; return rosterOf(cid).reduce((a, x) => a + plWage(x), 0) + Object.values(DB.pl).filter(x => x.ln && x.ln.o === cid && x.ln.ws != null).reduce((a, x) => a + plWage(x) * (1 - x.ln.ws / 100), 0) + e.cl.coach.sal; }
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

/* ---------- mercato dei giocatori: vedi market.js (V.0.7.0) ---------- */
function execAcceptSale(m) { m.state = 'expired'; }   // offerte dei salvataggi di prima della V.0.7.0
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
  if (DB) {      // anche nell'anagrafe: il vecchio mister resta senza panchina, il nuovo entra con la sua carriera
    const cid = e.job.clubId, c = club(cid);
    releaseCoach(coachOfClub(cid, 'S'));
    const z = dbNewCoach({ level: nc.q, name: nc.nome, cl: cid, job: 'S' }); c.coach = z.name; c.style = z.style; c.mod = z.mod; nc.dbid = z.id;
  }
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
  if (e.cl.ds) {
    const n = dbNewPlayer({ ruolo: x.ruolo, ovr: x.ovr, age: x.eta + 0.3, cl: e.job.clubId, nome: x.nome, cognome: x.cognome, ct: 3 });
    n.w = Math.round(salaryFor(club(e.job.clubId).tier, x.ovr) * 0.5 / 100) * 100; n.pa = Math.max(n.pa, x.pot); MK().kn[n.id] = 100;
    dbNews(n, -3, e.job.clubId, 'vivaio'); updateClubStrength();
    return `${x.nome} ${x.cognome} entra in prima squadra (contratto di 3 stagioni)`;
  }
  e.promoted = (e.promoted || []).concat([{ pot: x.pot, n: x.nome + ' ' + x.cognome }]);
  return `${x.nome} ${x.cognome} è stato proposto al direttore sportivo e aggregato alla prima squadra`;
}

/* ---------- osservatore ---------- */
function scoutWeek() {
  const e = E_(); if (R() > 0.3 + e.attrs.ret / 80) return;
  const a = AREE[e.task.area], liv = e.task.liv;
  const pool = itc().filter(c => c.geo >= a.lo && c.geo < a.hi && (liv === 'pro' ? TIERS[c.tier].pro : liv === 'dil' ? !TIERS[c.tier].pro : true));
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
  if (j && e.cl && e.cl.ds) updateClubStrength();
  let pm = null;
  if (j) { const comp = compOfClub(j.clubId); if (comp.weeks.includes(S.week)) pm = { compId: comp.id, clubId: j.clubId, boost: 0 }; }
  if (typeof flowMarkA === 'function') flowMarkA();
  midPass(mids => { const comp = j && compOfClub(j.clubId); return comp && mids.includes(comp) ? { compId: comp.id, clubId: j.clubId, boost: 0 } : null; },
    pm2 => { const r2 = execMatch(pm2); if (typeof lmBuild === 'function') lmBuild(pm2, null); if (j.role === 'pres' && typeof presMatch === 'function') presMatch(pm2.result); });
  for (const c of S.comps) simRound(c, S.week, pm);
  if (typeof cupWeek === 'function') cupWeek();
  if (typeof amWeek === 'function') amWeek();
  let rec = null;
  if (pm && pm.result) { rec = execMatch(pm); if (typeof lmBuild === 'function') lmBuild(pm, null); if (j.role === 'pres' && typeof presMatch === 'function') { presMatch(pm.result); if (pm.result.spett) rec.why = pm.result.spett + ' spettatori'; } }
  if (typeof flowMarkB === 'function') flowMarkB();
  if (typeof condWeekClub === 'function') condWeekClub();   // stanchezza e stress della rosa del club
  execWeekly();
  execEvents();
  if (typeof natWeekAll === 'function') natWeekAll();
  if (typeof julyWeek === 'function') julyWeek();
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
  if (j && j.role === 'pres') { e.orgW++; e.rep = clamp(e.rep + 0.01, 0, 100); const k = pick(['eco', 'ret', 'lea']); e.attrs[k] = clamp(e.attrs[k] + 0.04, 1, 20); presWeek(); }
  else if (j) {
    S.player.money += j.salary / 52; e.orgW++;
    e.rep = clamp(e.rep + 0.01 + execPrestige(j.clubId, j.role) / 4000, 0, 100);
    const k = pick({ oss: ['val', 'val', 'ret'], rsg: ['val', 'lea', 'eco'], ds: ['tra', 'eco', 'ret', 'val'], dt: ['lea', 'val', 'tra', 'eco'] }[j.role]);
    e.attrs[k] = clamp(e.attrs[k] + 0.05, 1, 20);
    const c = club(j.clubId);
    if (j.role === 'oss') scoutWeek();
    if (j.role === 'rsg' || j.role === 'dt' || (j.role === 'ds' && e.cl.vivaio && e.cl.vivaio.length)) {
      const inv = e.cl.youthInv, q = 0.5 + e.attrs.lea / 40;
      c.youth = clamp(c.youth + (inv.str + inv.tec - 60) / 2000 * q + 0.004 * q, 5, 95);
      if (R() < inv.sco / 900 && e.cl.vivaio.length < 10) { e.cl.vivaio.push(...genVivaio(c, 1)); }
    }
    if (e.cl && e.cl.ds && e.board && wageBill() > e.cl.budget.wg) e.board.conf = clamp(e.board.conf - 0.6, 0, 100);
  }
  if (typeof dsWeek === 'function') dsWeek();   // il DS in stagione: mister, missioni degli osservatori, richieste
  if (typeof stWeek === 'function') stWeek();   // staff tecnico del club (DS, direttore tecnico, presidente)
  const cr = e.course;
  if (cr) execCourseTick();
  if (typeof agWeek === 'function') agWeek();   // V.0.25.3: il mandato al procuratore
  if (typeof prmWeek === 'function') prmWeek();   // V.0.25.9: promesse all'acquisto
  if (typeof capWeek === 'function') capWeek();   // e il capitano
  if (typeof bondWeek === 'function') bondWeek();   // V.0.26.0: i legami
  if (typeof lwExecWeek === 'function') lwExecWeek();   // V.0.26.2: controllo sui prestiti
  if (typeof xcWeek === 'function') xcWeek();   // V.0.27.1: conferenze stampa del DS e del presidente
}
function execEvents() {
  const e = E_(), w = S.week;
  S.msgs.forEach(m => { if (m.state === 'open' && m.exp && (m.exp < w || (w === 1 && m.exp > 40))) m.state = 'expired'; });
  execDecideApps();
  if (typeof coachReturnOffer === 'function') coachReturnOffer();
  e.vac = e.vac.filter(v => v.exp >= nowAbs());
  const target = w >= 36 || w <= 4 ? 16 : 8;
  if (e.vac.length < target) refreshExecVac(Math.min(3, target - e.vac.length));
  execSummerBudget();
  if (dbOn()) {                       // il mondo va avanti: mercato delle altre squadre, esoneri, forza
    dbMarketWeek();
    if (w === 25) dbSyncStr();
    if (w === 14 || w === 26) dbMidSeason();
    if (e.job && e.cl && e.cl.ds) updateClubStrength();
  }
  if (e.job && e.cl && e.cl.ds) mkExecWeek();
  if (typeof mktMonthly === 'function') mktMonthly();
  if (typeof presOffer === 'function' && (!e.job || e.job.role !== 'pres') && (w >= 36 || w <= 4)) presOffer();
  if ((!e.job || e.job.role !== 'pres') && R() < 0.02 + e.rep / 2500 && (w >= 36 || w <= 4 || !e.job)) {
    const l = e.vac.filter(v => execReq(v.clubId, v.role).ok && (!e.job || execPrestige(v.clubId, v.role) > execPrestige(e.job.clubId, e.job.role) + 2));
    if (l.length) { const v = pick(l); execOffer(v.clubId, v.role, `Ti seguiamo da tempo: ti vogliamo come ${EROLE[v.role].toLowerCase()}.`); e.vac = e.vac.filter(x => x !== v); }
  }
  if (w === 36 && e.job && e.job.years === 1 && e.job.role !== 'pres') {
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
    if (j.role === 'pres') { presSeasonEnd(); note = pos + '° posto' + (pos === 1 && c.tier > 0 ? ' · promozione' : ''); }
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
// il budget della nuova stagione arriva quando si apre il mercato estivo (1° luglio), non a settembre
function execNewBudget(e, c) {
  e.cl.budget = { tr: Math.max(e.cl.budget.tr * 0.3, 0) + BUDGET[c.tier][0], wg: Math.max(BUDGET[c.tier][1], Math.round(wageBill() * 1.03 / 1000) * 1000) };
  e.cl.budS = S.week > END_WEEK ? S.season + 1 : S.season;
}
function execSummerBudget() {
  const e = E_(); if (!e.job || !e.cl || !e.cl.ds || !['ds', 'dt'].includes(e.job.role)) return;
  const c = club(e.job.clubId), s = mkSess(c.tier);
  if (S.week > END_WEEK && s.open && s.open.k === 'est' && e.cl.budS !== S.season + 1) {
    execNewBudget(e, c);
    addMsg('Presidente — ' + c.name, 'Il budget per il mercato estivo', `Si apre il mercato: per la prossima stagione hai ${eur(e.cl.budget.tr)} per i trasferimenti e un tetto ingaggi di ${eur(e.cl.budget.wg)}.`, { must: 1 });
  }
}
function execNewSeason() {
  S.season++; S.week = 1;
  const e = E_();
  if (dbOn()) dbSyncStr();          // dopo il mercato estivo
  useNextComps();
  S.myRes = [];
  if (e.job) {
    const c = club(e.job.clubId);
    e.ss = { v: 0, n: 0, p: 0 };
    if (e.cl && e.cl.ds) {         // crescita, età e contratti li gestisce l'anagrafe (dbSeasonEnd)
      if (e.cl.budS !== S.season) execNewBudget(e, c);   // di solito è già arrivato all'apertura del mercato estivo
      updateClubStrength();
    }
    if (e.cl && e.cl.vivaio) { e.cl.vivaio.forEach(x => x.eta++); e.cl.vivaio = e.cl.vivaio.filter(x => x.eta <= 19); if (e.cl.vivaio.length < 4) e.cl.vivaio.push(...genVivaio(c, 2)); }
    if (e.job.role === 'pres') { presNewSeason(); refreshExecVac(10); return; }
    if (e.job.fresh) delete e.job.fresh; else e.job.years--;
    if (e.job.years <= 0) { addMsg('GPverse', 'Contratto scaduto', `Il contratto con ${c.name} è terminato.`); e.job = null; e.cl = null; e.board = null; }
    else e.board = execBoard();
  }
  refreshExecVac(10);
  if (typeof calPublish === 'function') calPublish();
  if (dbOn() && typeof MK === 'function' && e.job && ['ds', 'dt'].includes(e.job.role)) { const mm = MK(), due = (mm.inst || []).shift(); if (due) { mkBudget().tr -= due; addMsg('Amministrazione', 'Rate dei trasferimenti', `Questa stagione paghiamo ${eur(due)} di rate per acquisti degli anni scorsi: già tolti dal budget trasferimenti.`); } }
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
  const cand = itc().filter(c => Math.abs([85, 68, 52, 40, 30, 21, 14, 9, 5][c.tier] - co.rep) < 12);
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
  S.player.status = 'retired';
  S.player.retired = { age: ageNow(), season: seasonLabel(S.season), reason: 'dirigente' };
  S.player.studio = cfg.studio;
  initExec('new', cfg.passato);
}
