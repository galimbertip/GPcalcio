/* GPverse — Novanta — carriera da presidente (V.0.8.0)
   Compri (o ti affidano) una società: bilancio, stadio, tifosi, sponsor, nomine di allenatore e DS.
   Il mercato lo fa il tuo DS (le regole delle altre squadre), dentro il budget e il tetto ingaggi che decidi tu. */
'use strict';

// valori annui di riferimento per una società media di ogni categoria (scala del gioco)
const PR = {
  R: [20e6, 5.6e6, 1.4e6, 6.7e5, 3.2e5, 1.6e5, 8.2e4, 3.4e4, 1.2e4],            // ricavi di una società media
  att: [26000, 7500, 2800, 600, 250, 130, 75, 45, 25],                           // spettatori medi
  cap: [40000, 15000, 6000, 2500, 1500, 800, 500, 300, 200],                     // capienza tipica
  val: [180e6, 18e6, 2.5e6, 4e5, 1.2e5, 5e4, 2e4, 8e3, 3e3],                     // valore della società (quote)
  iscr: [0, 0, 3.5e5, 1.6e4, 6e3, 3.5e3, 2e3, 1.2e3, 6e2],                       // iscrizione (in Serie C con le garanzie)
};
// come si dividono i ricavi: tv (e mutualità), sponsor, biglietti, commerciale, contributi (soci, comune, feste: dilettanti)
const PR_MIX = t => t <= 1 ? { tv: 0.45, sp: 0.25, bi: 0.2, co: 0.1, ct: 0 } : t === 2 ? { tv: 0.3, sp: 0.35, bi: 0.2, co: 0.05, ct: 0.1 } : { tv: 0, sp: 0.45, bi: 0.15, co: 0.1, ct: 0.3 };
const PR_VOCI = { tv: 'Diritti TV e Lega', sp: 'Sponsor', bi: 'Biglietti e abbonamenti', co: 'Commerciale e bar', ct: 'Soci, comune e feste', ce: 'Cessioni', pr: 'Premi coppe e Europa',
  in: 'Ingaggi giocatori', st: 'Staff tecnico e dirigenti', ge: 'Gestione (trasferte, segreteria, sanitario)', sd: 'Stadio e campi', gi: 'Settore giovanile', ac: 'Acquisti', is: 'Iscrizione', la: 'Lavori', of: 'Oneri finanziari', ev: 'Iniziative' };
const PRICE_L = [['pop', 'Popolari', 0.65], ['nor', 'Normali', 1], ['alt', 'Alti', 1.35], ['car', 'Cari', 1.8]];
const YINV_L = [['min', 'Al minimo', 0.5], ['nor', 'Normale', 1], ['alt', 'Alto', 1.5], ['top', 'Da vivaio modello', 2.2]];
const OBJ_L = ['Salvezza', 'Metà classifica', 'Parte alta della classifica', 'Promozione / vittoria del campionato'];
const PATRIMONIO = { loc: { n: 'Imprenditore locale', m: 250e3 }, imp: { n: 'Imprenditore', m: 3e6 }, ind: { n: 'Industriale', m: 40e6 }, mag: { n: 'Magnate', m: 450e6 } };

const P_ = () => S.exec && S.exec.cl && S.exec.cl.pres;
function presCid() { const e = S.mode === 'exec' && S.exec; return e && e.job && e.job.role === 'pres' ? e.job.clubId : null; }
const prT = () => club(presCid()).tier;
// quanto è "grande" una società nella sua categoria (bacino, storia, forza)
function clubSize(c) { return clamp(1 + (c.str - TIERS[c.tier].base) / 14 + (c.real ? 0.15 : 0) + (c.trophies ? 0.1 : 0), 0.6, 1.9); }
function presFx(c) {   // V.0.29.0: i ricavi del campionato estero, in proporzione agli stipendi veri della rosa (come una società italiana media)
  if (!c || !c.nat) return 1;
  if (c._pfx && c._pfx.s === S.season) return c._pfx.v;
  const base = PR.R[c.tier] * clubSize(c), w = typeof rosterOf === 'function' ? rosterOf(c.id).reduce((a, x) => a + plWage(x), 0) : 0;
  const v = Math.max(typeof fxSal === 'function' ? fxSal(c) : 1, w * 2 / base); c._pfx = { s: S.season, v }; return v;
}
function presR(c) { return PR.R[c.tier] * clubSize(c) * presFx(c); }
function clubValue(c) { return Math.round(PR.val[c.tier] * Math.pow(clubSize(c), 1.4) * presFx(c) / 1000) * 1000; }
function presWages() { const cid = presCid(); return rosterOf(cid).reduce((a, x) => a + plWage(x), 0); }
function presCoach() { return coachOfClub(presCid(), 'S'); }
function presCoachSal(z) { return z ? Math.round(coachSalaryNPC(club(presCid()).tier, clamp(coachQ(z), 3, 20)) / 100) * 100 : 0; }
function presDSsal(q) { return Math.round([700000, 180000, 60000, 22000, 9000, 4000, 1800, 800, 300][prT()] * (0.6 + q / 25) / 100) * 100; }
function presStaff() { const p = P_(), st = S.exec.cl && S.exec.cl.staff; return presCoachSal(presCoach()) + (p.ds ? p.ds.sal : 0) + (st && st.list ? st.list.reduce((a, z) => a + z.sal, 0) : 0); }
function homeGames() { const cm = compOfClub(presCid()); return Math.max(1, cm.teams.length - 1); }
const fmtK = v => (v < 0 ? '−' : '') + eur(Math.abs(Math.round(v)));

/* ---------- società in vendita ---------- */
function clubsForSale() {
  const e = S.exec; if (!e) return [];
  if (!e.forSale || e.forSale.s !== S.season || e.forSale.w + 13 < S.week) {
    const money = S.player.money, idol0 = typeof idolClub === 'function' ? idolClub() : null, idol = idol0 != null && club(idol0).parent == null ? idol0 : null;   // le seconde squadre non si vendono: il presidente è quello della prima
    const ok = c => clubValue(c) * 0.6 <= money * 1.3 && c.id !== presCid() && c.parent == null;
    const fx = typeof fxJobClubs === 'function' ? shuffle(fxJobClubs().filter(ok)).slice(0, 2) : [];   // V.0.29.0: anche società estere
    const pool = shuffle(orCasa().filter(ok)).slice(0, 7 - fx.length).concat(fx);
    const l = pool.map(c => { const debt = Math.round(presR(c) * rnd(-0.05, 0.35) / 1000) * 1000; return { id: c.id, price: Math.max(1, Math.round(clubValue(c) * rnd(0.6, 1.15) / 1000) * 1000), debt }; });
    if (idol != null && !l.some(x => x.id === idol)) { const c = club(idol); l.unshift({ id: idol, price: Math.round(clubValue(c) * 0.8 / 1000) * 1000, debt: Math.round(presR(c) * 0.1 / 1000) * 1000, idol: 1 }); }
    e.forSale = { s: S.season, w: S.week, l };
  }
  return e.forSale.l.filter(x => club(x.id));
}
function buyClub(id, how) {
  const e = S.exec, o = clubsForSale().find(x => x.id === id); if (!o) return 'Non più in vendita';
  const cost = o.price + Math.max(0, o.debt);
  if (S.player.money < o.price) return 'Non hai abbastanza denaro (' + eur(o.price) + ')';
  if (e.job) closeExecSeason(e.job.role === 'pres' ? 'Ceduta la società' : 'Lasciato per la presidenza');
  S.player.money -= o.price;
  presStart(id, o.price, -o.debt, how || 'acquisto');
  e.forSale.l = e.forSale.l.filter(x => x.id !== id);
  return '';
}
function presStart(cid, price, cash, how) {
  const e = S.exec, c = club(cid);
  if (!DB) dbInit();
  S.msgs.forEach(m => { if (m.state === 'open' && ['execjob', 'execswitch', 'pres'].includes(m.type)) m.state = 'expired'; });
  e.job = { clubId: cid, role: 'pres', years: 99, salary: 0, since: seasonLabel(S.season) }; e.ss = { v: 0, n: 0, p: 0 }; S.myRes = [];
  e.cl = { coach: { nome: '', q: 10, sal: 0 }, vivaio: [], startYouth: c.youth };
  const z = coachOfClub(cid, 'S') || dbHireCoach(cid, 'S');
  const R0 = presR(c);
  e.cl.pres = { price, cash: Math.round(cash), loan: 0, R: R0, price_l: 'nor', yinv: 'nor', mb: Math.round(R0 * 0.08 / 1000) * 1000, tetto: 0.65,
    ds: { nome: pick(NOMI) + ' ' + pick(COGNOMI), q: clamp(7 + (8 - c.tier) * 0.7 + gauss() * 2, 3, 19) }, fans: 55 + (idolBonus ? idolBonus(cid) * 6 : 0),
    abb: 0, cap: Math.round(PR.cap[c.tier] * clamp(clubSize(c), 0.7, 1.4) / 50) * 50, comf: 2, works: null, obj: presAutoObj(cid),
    led: {}, hist: [], spons: { n: pick(SPONSOR), amt: Math.round(R0 * PR_MIX(c.tier).sp / 100) * 100, y: 1 }, att: [], since: S.season, how };
  e.cl.pres.ds.sal = presDSsal(e.cl.pres.ds.q);
  e.cl.pres.fans = clamp(e.cl.pres.fans, 20, 90);
  e.board = { label: OBJ_L[e.cl.pres.obj], exp: null, conf: 60 };
  e.rep = clamp(e.rep + execPrestige(cid, 'ds') / 20, 0, 100);
  addMsg('Segreteria — ' + c.name, 'Sei il nuovo presidente', `${how === 'acquisto' ? 'Hai rilevato le quote' : 'I soci ti hanno affidato la presidenza'} di ${c.name} (${lgName(c)})${price ? ' per ' + eur(price) : ''}. ` +
    `${cash < 0 ? 'In cassa ci sono debiti per ' + eur(-cash) + ': andranno coperti prima dell\'iscrizione al prossimo campionato.' : 'I conti sono in ordine: in cassa ' + eur(cash) + '.'}\n` +
    `L'allenatore è ${z.name}, il direttore sportivo ${e.cl.pres.ds.nome}. Decidi tu prezzi dei biglietti, budget di mercato, tetto ingaggi, investimenti nel vivaio e nello stadio, e chi guida la squadra.`);
}
const SPONSOR = ['Edilizia Rossi', 'Caseificio Valle', 'Autofficina Moderna', 'Banca del Territorio', 'Pasticceria Centrale', 'Trasporti Veloci', 'Assicurazioni Unite', 'Elettro Casa', 'Vini dei Colli', 'Supermercati Sole', 'Impianti Termici Nord', 'Gruppo Meccanica', 'Ottica Visione', 'Farmacia Comunale', 'Agri Coop'];
function presAutoObj(cid) {
  const comp = compOfClub(cid), list = comp.teams.slice().sort((a, b) => S.clubs[b].str - S.clubs[a].str), r = list.indexOf(cid) + 1, n = list.length;
  return r <= 2 ? 3 : r <= Math.ceil(n * 0.35) ? 2 : r <= Math.ceil(n * 0.7) ? 1 : 0;
}
function presExpPos() { const p = P_(), n = compOfClub(presCid()).teams.length; return [n - 3, Math.ceil(n * 0.5), Math.ceil(n * 0.25), 1][p.obj]; }

/* ---------- movimenti di cassa ---------- */
function presBook(k, v) { const p = P_(); p.cash += v; p.led[k] = (p.led[k] || 0) + v; }
// il DS compra solo dentro budget e tetto ingaggi (chiamata dal mercato delle squadre)
function presCanBuy(x, t) {
  const p = P_(); if (!p) return true;
  const c = club(presCid()), wnew = salaryFor(c.tier, x.ovr), wb = presWages();
  const l = presDSLinea();
  if (p.block) return false;   // V.0.38.0: mercato bloccato per i debiti
  if (wb + wnew > p.tetto * p.R * (l === 'ris' ? 0.9 : 1)) return false;
  if (!presDSAge(x)) return false;
  if (t === 'acquisto') { const fee = mkValue(x); if (fee > p.mb * (l === 'ris' ? 0.5 : 1)) return false; }
  return true;
}
function presOnMove(x, from, to, t) {   // incassi e spese dei trasferimenti della tua società
  const cid = presCid(); if (cid == null || t !== 'acquisto') return;
  if (to === cid && from >= 0) { const fee = mkValue(x, club(from).tier); P_().mb -= fee; presBook('ac', -fee); }
  else if (from === cid && to >= 0) { const fee = mkValue(x, club(cid).tier); presBook('ce', fee); }
}
function presTargetAdj() { const p = P_(); if (!p) return 0; const l = presDSLinea(); return (p.ds.q - 10) / 5 + clamp(p.mb / (p.R * 0.1) - 1, -1, 2) + (l === 'vin' ? 1 : l === 'ris' ? -0.6 : l === 'gio' ? -0.4 : 0); }

// V.0.31.2: il DS racconta la sessione di mercato quando si chiude
function presDSReport(p) {
  const cid = presCid(), c = club(cid); if (cid == null || typeof mkSess !== 'function' || !DB || !DB.news) return;
  const open = !!mkSess(c.tier).open;
  if (open && !p.dsW) { p.dsW = { s: S.season, w: S.week, mb: Math.round(p.mb) }; return; }
  if (!open && p.dsW) {
    const st = p.dsW; p.dsW = null;
    const l = DB.news.filter(n => (n[0] > st.s || (n[0] === st.s && n[1] >= st.w)) && (n[3] === cid || n[4] === cid));
    const nm = id => { const x = DB.pl[id]; return x ? x.nome + ' ' + x.cognome : '?'; };
    const ins = l.filter(n => n[4] === cid).map(n => nm(n[2]) + (n[3] >= 0 && club(n[3]) ? ' da ' + club(n[3]).name : ' (svincolato)'));
    const outs = l.filter(n => n[3] === cid).map(n => nm(n[2]) + (n[4] >= 0 && club(n[4]) ? ' al ' + club(n[4]).name : ' (svincolato)'));
    addMsg('DS ' + p.ds.nome + ' — ' + c.name, 'Il mercato è chiuso: com\'è andata', `Presidente, la sessione è chiusa. Linea seguita: ${DS_LINEA[presDSLinea()][0].toLowerCase()}.\n\nArrivi: ${ins.length ? ins.join(', ') : 'nessuno'}.\nPartenze: ${outs.length ? outs.join(', ') : 'nessuna'}.\n\nBudget per i trasferimenti: ${eur(st.mb)} all'apertura, ${eur(Math.round(p.mb))} adesso. Monte ingaggi: ${eur(Math.round(presWages()))} su un tetto di ${eur(Math.round(p.tetto * p.R))}.`);
  }
}
/* ---------- la settimana ---------- */
function presWeek() {
  const p = P_(); if (!p) return;
  presDSReport(p);
  const e = S.exec, c = club(presCid()), t = c.tier, mix = PR_MIX(t), R = p.R, eco = e.attrs.eco, w = S.week;
  // entrate e uscite fisse (a rate settimanali)
  const tvF = t <= 2 ? 1 + (presExpPos() - posNow()) / 60 : 1;
  presBook('tv', R * mix.tv * tvF / 52);
  presBook('sp', (p.spons ? p.spons.amt : 0) / 52);
  presBook('co', R * mix.co * (0.6 + p.fans / 125) / 52);
  if (c.fld === 'sint' && c.tier >= 2) presBook('co', (c.tier >= 3 ? 450 : 800));   /* V.0.35.0: affitto del sintetico */
  presBook('ct', R * mix.ct * (0.7 + e.attrs.ret / 35) / 52);
  presBook('in', -presWages() / 52);
  presBook('st', -presStaff() / 52);
  presBook('ge', -R * 0.13 * (1.1 - eco / 60) / 52);
  presBook('sd', -R * 0.05 * (1 + (p.cap / PR.cap[t] - 1) * 0.5) * (p.comf >= 4 ? 1.2 : 1) / 52);
  const yi = YINV_L.find(y => y[0] === p.yinv)[2];
  presBook('gi', -R * 0.07 * yi / 52);
  c.youth = clamp(c.youth + (yi - 1) * 0.012 + 0.002, 5, 95);
  if (p.cash < 0) presBook('of', p.cash * 0.07 / 52);           // interessi sullo scoperto
  if (p.loan > 0) presBook('of', -p.loan * 0.05 / 52);
  // la forza: rosa e allenatore
  const z = presCoach(); if (z && dbOn()) c.str = Math.round((clubStrDB(c.id) + (coachQ(z) - 10) / 4 + (typeof stFx === 'function' ? stFx().str : 0)) * 10) / 10;
  // lavori allo stadio
  if (p.works && p.works.perm && mkNow() >= p.works.end) {   // V.0.38.0: prima i permessi del comune
    const k = p.works.k, W = WORKS[k], r = rnd(0, 1);
    if (r < 0.78) { p.works = { k, end: mkNow() + W.d }; addMsg('Comune di ' + c.city, 'Permessi approvati', `Il comune ha dato i permessi per: ${W.n.toLowerCase()}. I lavori partono adesso: ${W.d} settimane.`); }
    else if (r < 0.95) { p.works.end = mkNow() + 3; addMsg('Comune di ' + c.city, 'Il comune chiede modifiche al progetto', `L'ufficio tecnico chiede delle varianti (${pick(['parcheggi', 'impatto acustico', 'vie di fuga', 'barriere architettoniche'])}): altre 3 settimane di attesa.`); }
    else { const back = Math.round((p.works.cost || 0) * 0.8); presBook('la', back); p.works = null; addMsg('Comune di ' + c.city, 'Permessi negati', `Il comune ha bocciato il progetto (${pick(['vincolo paesaggistico', 'ricorso dei residenti', 'area a rischio idrogeologico'])}). Ti tornano ${eur(back)} della spesa.`); }
  }
  if (p.works && !p.works.perm && mkNow() >= p.works.end) { const k = p.works.k; (p.done = p.done || {})[k] = 1;
    if (k === 'trib') { p.comf = Math.min(5, p.comf + 1); p.cap = Math.round(p.cap * 1.1 / 50) * 50; } if (k === 'luci' || k === 'spog') p.fans = clamp(p.fans + 3, 0, 100); if (k === 'spog') c.youth = clamp(c.youth + 1, 5, 95);
    if (k === 'luci' || k === 'spog' || k === 'bar' || k === 'trib') { addMsg('Segreteria — ' + c.name, 'Lavori finiti', { luci: 'Le luci sono accese: si gioca e ci si allena anche la sera, e il campo si affitta per gli eventi.', spog: 'Spogliatoi nuovi: la squadra e i ragazzi del vivaio ringraziano.', bar: 'Il bar del campo è aperto: un incasso in più ogni settimana.', trib: 'La tribuna coperta è pronta: più comfort e più posti.' }[k]); p.works = null; }
  }
  if (p.done) { if (p.done.bar) presBook('co', R * (c.tier >= 3 ? 0.012 : 0.004) * (0.6 + p.fans / 125) / 52 * 10); if (p.done.luci) presBook('co', R * 0.003); }
  if (typeof presClubWeek === 'function') presClubWeek(p, c, R);
  if (p.works && mkNow() >= p.works.end) { const k = p.works.k; if (k === 'amp') p.cap = Math.round(p.cap * 1.25 / 50) * 50; if (k === 'ris') p.comf = Math.min(5, p.comf + 1); if (k === 'sint') c.fld = 'sint'; if (k === 'cen') c.youth = clamp(c.youth + 3, 5, 95);
    addMsg('Segreteria — ' + c.name, 'Lavori finiti', { amp: `Lo stadio ora ha ${p.cap} posti.`, ris: 'Stadio rinnovato: più comodo, più gente e più incassi.', cen: 'Il nuovo centro sportivo è pronto: il settore giovanile ne guadagnerà.', sint: 'Il nuovo campo in sintetico è pronto: niente più rinvii per la pioggia, e la sera lo affittiamo alle squadre amatoriali e alla scuola calcio.' }[k]); p.works = null; }
  presEvents(w);
}
function posNow() { return sortedTable(compOfClub(presCid())).findIndex(r => r.id === presCid()) + 1; }
// la partita in casa: spettatori e incasso; l'umore dei tifosi segue i risultati rispetto alle attese
function presMatch(r) {
  const p = P_(); if (!p) return;
  const c = club(presCid()), t = c.tier, pr = PRICE_L.find(x => x[0] === p.price_l)[2];
  const win = r.gf > r.ga, lose = r.gf < r.ga, exp = presExpPos(), pos = posNow();
  p.fans = clamp(p.fans + (win ? 2.2 : lose ? -2.6 : 0.2) + (exp - pos) * 0.12 + (55 - p.fans) * 0.02, 0, 100);
  if (r.home) {
    const opp = club(r.opp), derby = cityDist(c, opp) < 3 ? 1.4 : 1, big = opp.str > c.str + 4 ? 1.15 : 1;
    const want = PR.att[t] * clubSize(c) * (0.55 + p.fans / 110) * Math.pow(pr, -0.75) * derby * big * (1 + (p.comf - 2) * 0.07) * rnd(0.88, 1.12);
    const att = Math.round(Math.min(p.cap, Math.max(p.abb, want)));
    const tick = presR(c) * PR_MIX(t).bi * 0.65 / (homeGames() * PR.att[t] * clubSize(c));   // prezzo medio del biglietto
    const inc = Math.max(0, att - p.abb) * tick * pr;
    presBook('bi', inc);
    p.att.push(att); if (p.att.length > 40) p.att.shift();
    r.spett = att;
  }
}
function presEvents(w) {
  const p = P_(), e = S.exec, c = club(presCid()), RV = p.R;
  const opts = (title, body, o) => addMsg('Segreteria — ' + c.name, title, body, { type: 'pres', state: 'open', opts: o, exp: Math.min(52, w + 2) });
  // iscrizione al prossimo campionato
  if (w === 43) {
    const fee = PR.iscr[c.tier];
    if (p.cash - fee < (p.debtW ? 0 : -0.15 * RV)) opts('Iscrizione a rischio', `Per iscriverci al prossimo campionato servono ${eur(fee)} e i conti in ordine: in cassa abbiamo ${fmtK(p.cash)} (la banca ci concede uno scoperto fino a ${eur(Math.round(0.15 * RV))}). Entro due settimane va trovata una soluzione, altrimenti la società non viene iscritta.`,
      [['Ricapitalizzo con i miei soldi', 'recap'], ['Chiedo un prestito alla banca', 'loan'], ['Non iscrivo la società', 'fail']]);
    else { presBook('is', -fee); addMsg('Segreteria — ' + c.name, 'Iscrizione fatta', `Società iscritta al prossimo campionato${fee ? ' (' + eur(fee) + ')' : ''}.`); }
  }
  // sponsor in scadenza: arrivano le offerte
  if ((w === 41 || (w === 2 && !p.spons)) && (!p.spons || p.spons.y <= 1)) {
    const base = RV * PR_MIX(c.tier).sp * (0.75 + e.attrs.ret / 40) * (0.8 + p.fans / 250);
    const l = [0, 1, 2].map(i => ({ n: pick(SPONSOR), amt: Math.round(base * [0.85, 1, 1.15][i] * rnd(0.92, 1.08) / 100) * 100, y: [3, 2, 1][i] }));
    opts('Sponsor principale: le offerte', 'Scade il contratto con lo sponsor di maglia. Le proposte:\n' + l.map(s => `• ${s.n}: ${eur(s.amt)} a stagione per ${s.y} ${s.y > 1 ? 'stagioni' : 'stagione'}`).join('\n'),
      l.map((s, i) => [`${s.n} (${eur(s.amt)} × ${s.y})`, 'sp' + i])).data = l;
  }
  if (w === 1 && p.spons) { p.spons.y--; if (p.spons.y <= 0) { addMsg('Segreteria — ' + c.name, 'Senza sponsor di maglia', 'Il contratto con lo sponsor è finito: le offerte arrivano a breve.'); p.spons = null; } }
  // campagna abbonamenti
  if (w === 45) {
    const base = PR.att[c.tier] * clubSize(c) * 0.35;
    opts('Campagna abbonamenti', 'Come impostiamo la campagna abbonamenti? Più abbonati vuol dire stadio pieno e incasso subito, ma a prezzi bassi si guadagna meno a partita.',
      [['Prezzi popolari: tanti abbonati', 'ab0'], ['Prezzi normali', 'ab1'], ['Prezzi alti: pochi ma buoni', 'ab2']]).data = { base };
  }
  // presentazione della squadra
  if (w === 1) opts('Presentazione della squadra', 'Come presentiamo la squadra ai tifosi?', [['Festa in piazza con la squadra (' + eur(Math.round(RV * 0.006 / 100) * 100) + ')', 'fes'], ['Una cena con gli sponsor (' + eur(Math.round(RV * 0.003 / 100) * 100) + ')', 'cen'], ['Niente di speciale', 'no']]);
  // gennaio: il mister chiede rinforzi
  if (w === 18 && posNow() > presExpPos() + 2) opts('Il mister chiede rinforzi', `${presCoach() ? presCoach().name : 'L\'allenatore'} chiede un paio di giocatori per raddrizzare la stagione: servirebbero circa ${eur(Math.round(RV * 0.08 / 1000) * 1000)} in più per il mercato di gennaio.`,
    [['Do il budget', 'rinf'], ['Metà', 'rinf2'], ['No: si va avanti così', 'no_r']]);
  // crisi di risultati
  if (w >= 8 && w <= 34 && !p.crisi && S.myRes.length >= 4 && S.myRes.slice(-4).every(x => x.gf <= x.ga) && posNow() > presExpPos() + 3) {
    p.crisi = w;
    opts('Crisi di risultati', `Quattro partite senza vittorie, ${posNow()}° posto: giornali e tifosi chiedono la testa di ${presCoach() ? presCoach().name : 'dell\'allenatore'}.`,
      [['Esonero l\'allenatore (poi scegli il sostituto o un traghettatore in «Allenatore e DS»)', 'eso'], ['Conferma pubblica: fiducia al mister', 'conf'], ['Ritiro punitivo della squadra', 'rit']]);
  }
  if (p.crisi && w - p.crisi > 6) p.crisi = 0;
  // contestazione
  if (p.fans < 25 && R() < 0.15 && w <= END_WEEK) opts('Contestazione', 'Striscioni contro la società fuori dallo stadio: i tifosi chiedono di parlare con te.',
    [['Li incontro', 'meet'], ['Prometto rinforzi', 'prom'], ['Non rispondo', 'ign']]);
  // comune e stadio
  if (w === 30 && R() < 0.3 && p.comf < 5) opts('Il comune e lo stadio', `Il comune propone di dividere a metà i costi per rinnovare lo stadio: la nostra parte è ${eur(Math.round(RV * 0.06 / 1000) * 1000)}.`, [['Accetto', 'com'], ['No, grazie', 'no']]);
  // offerta per la società
  if (w >= 10 && w <= 48 && R() < 0.006 + (p.cash < 0 ? 0.01 : 0)) {
    const v = Math.round(clubValue(c) * rnd(0.8, 1.35) / 1000) * 1000;
    const m = opts('Offerta per la società', `Una cordata di imprenditori offre ${eur(v)} per rilevare le quote di ${c.name}, debiti compresi.`, [['Non è in vendita', 'no'], ['Vendo', 'sell']]); m.data = { v };
  }
  // un club più grande vuole il ragazzo migliore del vivaio
  if (w === 46 && R() < 0.35 && c.tier >= 2) {
    const big = shuffle(itc().filter(x => x.tier < c.tier && x.tier <= 2))[0];
    if (big) { const fee = Math.round(RV * rnd(0.02, 0.06) / 100) * 100; const m = opts('Un talento del vivaio', `${big.name} vuole il ragazzo più promettente della nostra Juniores e offre ${eur(fee)}.`, [['Resta da noi', 'vivno'], ['Lo cedo', 'viv']]); m.data = { fee }; }
  }
}
function presChoice(mid, k) {
  const m = S.msgs.find(x => x.id === mid); if (!m || m.state !== 'open') return '';
  const p = P_(); if (!p || presCid() == null) { m.state = 'closed'; return 'Non sei più il presidente: la decisione spetta ad altri.'; }
  const e = S.exec, c = club(presCid()), RV = p.R; m.state = 'accepted'; m.pick = k;
  const say = t => { addMsg('Segreteria — ' + c.name, m.title + ': deciso', t); return t; };
  if (/^(ls|vo)\d/.test(k) && typeof presChoiceX === 'function') return presChoiceX(m, k, say);
  switch (k) {
    case 'recap': { const need = Math.max(0, -(p.cash - PR.iscr[c.tier]) + RV * 0.05); if (S.player.money < need) { m.state = 'open'; return `Ti servono ${eur(Math.round(need))} e ne hai ${eur(Math.round(S.player.money))}`; }
      S.player.money -= need; p.cash += need; presBook('is', -PR.iscr[c.tier]); return say(`Hai versato ${eur(Math.round(need))}: società iscritta.`); }
    case 'loan': { const l = Math.round(Math.max(0, -(p.cash - PR.iscr[c.tier])) + RV * 0.05); if (p.loan > RV * 0.5) { m.state = 'open'; return 'La banca non ci fa altro credito'; }
      p.loan += l; p.cash += l; presBook('is', -PR.iscr[c.tier]); return say(`La banca presta ${eur(l)} al 5%: società iscritta. Il prestito si restituisce dal Bilancio.`); }
    case 'fail': presFail(); return 'La società non è stata iscritta';
    case 'fes': presBook('ev', -RV * 0.006); p.fans = clamp(p.fans + 7, 0, 100); return say('Piazza piena: i tifosi apprezzano.');
    case 'cen': presBook('ev', -RV * 0.003); if (p.spons) p.spons.amt = Math.round(p.spons.amt * 1.04); return say('Gli sponsor sono contenti: piccolo aumento del contributo.');
    case 'rinf': p.mb += RV * 0.08; presBook('ev', 0); return say('Budget di mercato aumentato: il DS si muove a gennaio.');
    case 'rinf2': p.mb += RV * 0.04; return say('Metà del budget richiesto: il DS farà il possibile.');
    case 'no_r': p.fans = clamp(p.fans - 2, 0, 100); return '';
    case 'eso': p.sack = 1; if (typeof VIEW !== 'undefined') VIEW = 'pstaff'; return 'Scegli il nuovo allenatore o un traghettatore';
    case 'conf': p.fans = clamp(p.fans - 3, 0, 100); return '';
    case 'rit': p.fans = clamp(p.fans + 2, 0, 100); presBook('ev', -RV * 0.004); return say('Squadra in ritiro: il messaggio è arrivato.');
    case 'meet': { const ok = R() < 0.4 + e.attrs.lea / 40; p.fans = clamp(p.fans + (ok ? 10 : -4), 0, 100); return say(ok ? 'L\'incontro è andato bene: la tensione cala.' : 'L\'incontro è finito tra i fischi.'); }
    case 'prom': p.mb += RV * 0.05; p.fans = clamp(p.fans + 6, 0, 100); return say('Promesso: più budget per il mercato.');
    case 'ign': p.fans = clamp(p.fans - 5, 0, 100); return '';
    case 'com': presBook('la', -RV * 0.06); p.works = { k: 'ris', end: mkNow() + 20 }; return say('Lavori allo stadio al via con il comune: circa 20 settimane.');
    case 'sell': return presSell(m.data.v);
    case 'viv': presBook('ce', m.data.fee); c.youth = clamp(c.youth - 0.5, 5, 95); p.fans = clamp(p.fans - 1, 0, 100); return say(`Ceduto per ${eur(m.data.fee)}.`);
    case 'vivno': return '';
    case 'ab0': case 'ab1': case 'ab2': {
      const i = +k[2], b = m.data.base, f = [1.45, 1, 0.6][i] * (0.6 + p.fans / 100), pr = [0.55, 0.8, 1.1][i];
      p.abb = Math.round(Math.min(p.cap * 0.8, b * f));
      const tick = presR(c) * PR_MIX(c.tier).bi * 0.65 / (homeGames() * PR.att[c.tier] * clubSize(c));
      const inc = Math.round(p.abb * tick * homeGames() * pr);
      presBook('bi', inc); return say(`${p.abb} abbonati, incasso ${eur(inc)}.`);
    }
    default:
      if (k.startsWith('sp')) { const s = m.data[+k[2]]; p.spons = Object.assign({}, s); return say(`Firmato con ${s.n}: ${eur(s.amt)} a stagione per ${s.y} ${s.y > 1 ? 'stagioni' : 'stagione'}.`); }
  }
  return '';
}

/* ---------- decisioni dal Bilancio, dallo Stadio, dallo Staff ---------- */
function presSet(k, v) { const p = P_(); if (!p) return; if (k === 'price_l' || k === 'yinv') p[k] = v; if (k === 'tetto') p.tetto = clamp(+v, 0.4, 1); if (k === 'obj') { p.obj = +v; S.exec.board.label = OBJ_L[p.obj]; } if (k === 'mb') p.mb = Math.max(0, +v); }
function presRecap(v) { const p = P_(); v = Math.round(v); if (v <= 0) return ''; if (S.player.money < v) return 'Non hai abbastanza denaro'; S.player.money -= v; p.cash += v; return `Versati ${eur(v)} nelle casse della società`; }
function presRepay(v) { const p = P_(); v = Math.min(Math.round(v), p.loan); if (v <= 0) return ''; if (p.cash < v) return 'In cassa non ci sono abbastanza soldi'; p.cash -= v; p.loan -= v; return `Restituiti ${eur(v)} alla banca`; }
const WORKS = { sint: { n: 'Campo in sintetico (niente rinvii per la pioggia, affitto del campo)', f: 0, fix: 1, d: 8, one: 1 },
  luci: { n: 'Impianto di illuminazione (partite e allenamenti la sera, eventi)', c: [0, 0, 260000, 90000, 60000, 45000, 35000, 30000, 25000], d: 6, one: 1 },
  spog: { n: 'Spogliatoi nuovi (squadra e settore giovanile)', c: [0, 0, 300000, 120000, 70000, 50000, 40000, 30000, 25000], d: 10, one: 1 },
  bar: { n: 'Bar e punto ristoro (incassi ogni settimana)', c: [0, 0, 150000, 50000, 30000, 22000, 18000, 15000, 12000], d: 6, one: 1 },
  trib: { n: 'Tribuna coperta (più comfort e posti)', c: [0, 0, 900000, 350000, 220000, 160000, 120000, 90000, 70000], d: 20, one: 1 }, amp: { n: 'Ampliamento dello stadio (+25% posti)', f: 0.25, d: 30 }, ris: { n: 'Ristrutturazione (più comodo: più spettatori)', f: 0.12, d: 16 }, cen: { n: 'Centro sportivo per il vivaio', f: 0.18, d: 24 } };
// V.0.35.0: il sintetico costa uguale a tutti (circa 450.000 €); nei dilettanti il comune ne copre di solito metà
function presWorkCost(k) { const p = P_(), W = WORKS[k]; if (W.c) { const t = club(presCid()).tier; return W.c[t] || Math.round(p.R * 0.2 / 1000) * 1000; } if (!W.fix) return Math.round(p.R * W.f / 1000) * 1000; const c = club(presCid()); return c.tier >= 4 ? 120000 : c.tier === 3 ? 225000 : 450000; }
function presWork(k) {
  const p = P_(), W = WORKS[k]; if (!W || p.works) return 'Ci sono già lavori in corso';
  if (k === 'ris' && p.comf >= 5) return 'Lo stadio è già al massimo';
  if (W.one && (p.done || {})[k]) return 'Questo lavoro è già fatto';
  if (W.c && club(presCid()).tier <= 1) return 'In Serie A e B queste strutture ci sono già';
  if (k === 'sint') { const c = club(presCid()); if (c.tier <= 1) return 'In Serie A e B si gioca su erba naturale'; if (clubField(c) === 'sint') return 'Il campo è già in sintetico'; }
  const cost = presWorkCost(k); if (p.cash - cost < -0.15 * p.R) return 'Non ci sono i soldi (' + eur(cost) + ')';
  presBook('la', -cost); p.works = { k, end: mkNow() + rint(2, 5), perm: 1, cost }; return `Progetto presentato in comune: si aspettano i permessi (2-5 settimane), poi ${W.d} settimane di lavori`;
}
function presCoachCands() {
  const t = prT(), lv = coachLevel(t);
  const l = freeCoaches().filter(z => coachQ(z) > lv - 4 && coachQ(z) < lv + 5).sort((a, b) => coachQ(b) - coachQ(a));
  if (l.length < 6) { const all = freeCoaches().filter(z => !l.includes(z)).sort((a, b) => Math.abs(coachQ(a) - lv) - Math.abs(coachQ(b) - lv)); l.push(...all.slice(0, 10 - l.length)); l.sort((a, b) => coachQ(b) - coachQ(a)); }   // V.0.31.2: mai una lista vuota
  if (l.length <= 14) return l;
  return Array.from({ length: 14 }, (_, i) => l[Math.round(i * (l.length - 1) / 13)]);     // dai più bravi (e cari) ai più economici
}
function presHireCoach(id) {
  const p = P_(), cid = presCid(), c = club(cid), z = DB.co[id]; if (!z || z.cl !== -1) return 'Allenatore non più libero';
  const old = presCoach(), cost = old ? Math.round(presCoachSal(old) * (S.week <= END_WEEK ? 0.5 : 0.25)) : 0;
  if (old) { releaseCoach(old); presBook('st', -cost); }
  z.cl = cid; z.job = 'S'; z.since = S.season; c.coach = z.name; c.style = z.style; c.mod = z.mod; dbTouch();
  p.sack = 0; p.fans = clamp(p.fans + 3, 0, 100);
  addMsg('Segreteria — ' + c.name, 'Nuovo allenatore', `${z.name} è il nuovo allenatore (stile ${z.style === 'tat' ? 'tattico' : z.style === 'tec' ? 'tecnico' : 'atletico'}, ${z.mod}).` + (old ? ` ${old.name} esonerato: buonuscita ${eur(cost)}.` : ''));
  return '';
}
// V.0.31.2: il traghettatore: l'allenatore della Primavera/Juniores (o il vice) guida la squadra finché non scegli il nuovo
function presCaretaker() {
  const p = P_(), cid = presCid(), c = club(cid), old = presCoach(); if (!old) return 'Non c\'è un allenatore da esonerare';
  let z = Object.values(DB.co).find(y => y.cl === cid && y.job && y.job !== 'S'), from = 'l\'allenatore delle giovanili';
  if (!z) { z = dbNewCoach({ level: coachLevel(c.tier) - 1.5, cl: cid, job: 'S' }); from = 'il vice'; }
  const cost = Math.round(presCoachSal(old) * (S.week <= END_WEEK ? 0.5 : 0.25));
  releaseCoach(old); presBook('st', -cost);
  z.cl = cid; z.job = 'S'; z.since = S.season; c.coach = z.name; c.style = z.style; c.mod = z.mod; dbTouch();
  p.sack = 0; p.tragh = z.id;
  addMsg('Segreteria — ' + c.name, 'Traghettatore', `${old.name} esonerato (buonuscita ${eur(cost)}). La squadra passa a ${z.name}, ${from}: guiderà la squadra finché non scegli il nuovo allenatore (Allenatore e DS), o fino a fine stagione.`);
  return `${z.name} è il traghettatore`;
}
const DS_LINEA = { equ: ['Equilibrata', 'Il DS cerca il miglior rapporto tra qualità e prezzo.'], vin: ['Vincere subito', 'Giocatori pronti e più forti: spende di più e riempie il monte ingaggi.'],
  gio: ['Puntare sui giovani', 'Cerca soprattutto under 24 con margini di crescita: costano meno, rendono un po\' meno subito.'], esp: ['Giocatori d\'esperienza', 'Cerca giocatori fatti, dai 26 anni in su.'],
  ris: ['Risparmio', 'Spende al massimo metà del budget e tiene basso il monte ingaggi.'] };
function presDSLinea() { const p = P_(); return (p && p.dsL) || 'equ'; }
function presDSAge(x) { const l = presDSLinea(), a = ageAtNato(x.nato); return l === 'gio' ? a <= 23 : l === 'esp' ? a >= 26 : true; }
function presDSCands() {
  const p = P_(), t = prT();
  if (!p.dsC || p.dsC.w !== S.season * 100 + Math.floor(S.week / 8)) p.dsC = { w: S.season * 100 + Math.floor(S.week / 8), l: [0, 1, 2, 3].map(() => { const q = Math.round(clamp(7 + (8 - t) * 0.7 + gauss() * 3, 3, 19) * 10) / 10; return { nome: pick(NOMI) + ' ' + pick(COGNOMI), q, sal: presDSsal(q) }; }) };
  return p.dsC.l;
}
function presHireDS(i) { const p = P_(), d = presDSCands()[i]; if (!d) return ''; presBook('st', -Math.round(p.ds.sal * 0.3)); p.ds = Object.assign({}, d); p.dsC.l.splice(i, 1); return `${d.nome} è il nuovo direttore sportivo`; }

/* ---------- fine stagione, vendita, fallimento ---------- */
function presSeasonEnd() {
  const p = P_(); if (!p) return;
  const c = club(presCid()), pos = posNow(), exp = presExpPos();
  const prom = pos === 1 && c.tier > 0, rel = sortedTable(compOfClub(c.id)).length - pos < (c.tier >= 3 ? 3 : 3);
  // premi: promozione e piazzamento
  if (prom) { presBook('tv', p.R * 0.05); p.fans = clamp(p.fans + 15, 0, 100); }
  const tot = Object.values(p.led).reduce((a, b) => a + b, 0);
  p.hist.unshift({ s: seasonLabel(S.season), tier: c.tier, pos, led: Object.assign({}, p.led), tot, cash: Math.round(p.cash), fans: Math.round(p.fans), att: p.att.length ? Math.round(p.att.reduce((a, b) => a + b, 0) / p.att.length) : 0 });
  if (p.hist.length > 12) p.hist.pop();
  const ent = Object.entries(p.led).filter(([, v]) => v > 0).reduce((a, [, v]) => a + v, 0), usc = -Object.entries(p.led).filter(([, v]) => v < 0).reduce((a, [, v]) => a + v, 0);
  addMsg('Amministrazione — ' + c.name, 'Bilancio della stagione ' + seasonLabel(S.season),
    `Entrate ${eur(Math.round(ent))}, uscite ${eur(Math.round(usc))}: ${tot >= 0 ? 'utile' : 'perdita'} di ${eur(Math.abs(Math.round(tot)))}. In cassa: ${fmtK(p.cash)}${p.loan ? ', prestito bancario ' + eur(p.loan) : ''}.\n` +
    `Classifica: ${pos}° (obiettivo: ${OBJ_L[p.obj].toLowerCase()}). Spettatori medi: ${p.hist[0].att}. Umore dei tifosi: ${Math.round(p.fans)}/100.`);
  const dr = (exp - pos) * 0.25 + (prom ? 4 : 0) + (tot > 0 ? 0.5 : -0.5);
  S.exec.rep = clamp(S.exec.rep + dr, 0, 100);
  p.led = {}; p.att = []; p.abb = 0;
}
function presNewSeason() {
  const p = P_(); if (!p) return;
  const c = club(presCid());
  p.R = presR(c); p.mb = Math.max(p.mb, 0) * 0.3 + p.R * 0.08; p.obj = Math.min(p.obj, 3);
  S.exec.board = { label: OBJ_L[p.obj], exp: null, conf: 60 };
  p.cap = Math.max(p.cap, Math.round(PR.cap[c.tier] * 0.5 / 50) * 50);
}
function presSell(v) {
  const p = P_(), e = S.exec, c = club(presCid());
  S.player.money += Math.max(0, v);
  closeExecSeason('Ceduta la società');
  addMsg('GPverse', 'Società ceduta', `Hai venduto ${c.name} per ${eur(v)}. Ora puoi comprarne un'altra, tornare dirigente o allenatore.`);
  e.job = null; e.cl = null; e.board = null;
  return 'Società venduta';
}
function presFail() {
  const e = S.exec, c = club(presCid());
  closeExecSeason('Società non iscritta');
  // la società riparte dall'ultima categoria (all'estero passa a un'altra proprietà)
  if (!c.nat) { c.tier = 8; c.str = TIERS[8].base; c.youth = Math.max(10, c.youth - 8); } else c.str = Math.max(1, c.str - 4);
  e.rep = clamp(e.rep - 15, 0, 100);
  addMsg('GPverse', 'Fallimento', `${c.name} non si è iscritta al campionato: ${c.nat ? 'la società passa a un\'altra proprietà' : 'la società riparte dalla Terza Categoria con un\'altra gestione'}. La tua reputazione ne soffre.`);
  e.job = null; e.cl = null; e.board = null;
}
// offerta della presidenza (al posto di un incarico da dirigente): soci in cerca di un presidente
function presOffer() {
  const e = S.exec; if (!e || (e.job && e.job.role === 'pres')) return;
  const money = S.player.money; if (money < 50000 || e.rep < 15 || R() > 0.04) return;
  const idol0 = typeof idolClub === 'function' ? idolClub() : null, idol = idol0 != null && club(idol0).parent == null ? idol0 : null;
  const pool = orCasa().filter(c => clubValue(c) * 0.35 <= money && c.tier >= 3 && c.parent == null);
  const c = idol != null && R() < 0.5 ? club(idol) : pool.length ? pick(pool) : null; if (!c) return;
  const debt = Math.round(presR(c) * rnd(0.05, 0.3) / 1000) * 1000, price = Math.round(clubValue(c) * 0.3 / 1000) * 1000;
  addMsg('Soci — ' + c.name, 'Ti offrono la presidenza di ' + c.name, `I soci di ${c.name} (${lgName(c)}) cercano un presidente${idol === c.id ? ': qui sei ancora un idolo' : ''}. Rilevi le quote per ${eur(price)} e ti fai carico dei debiti (${eur(debt)}).`,
    { type: 'pres', state: 'open', opts: [['Accetto', 'take'], ['No, grazie', 'no']], data: { cid: c.id, price, debt }, exp: Math.min(52, S.week + 3) });
}
function presTake(m) {
  const d = m.data; if (S.player.money < d.price) { return 'Non hai abbastanza denaro'; }
  const e = S.exec; if (e.job) closeExecSeason('Lasciato per la presidenza');
  S.player.money -= d.price; m.state = 'accepted'; presStart(d.cid, d.price, -d.debt, 'soci'); return 'Sei il nuovo presidente';
}
function newPresGame(cfg) {
  newExecGame(Object.assign({}, cfg, { passato: cfg.passato || 'nessuno' }));
  S.player.money = PATRIMONIO[cfg.patr || 'imp'].m;
  S.exec.attrs.eco = clamp(S.exec.attrs.eco + 3, 1, 20); S.exec.attrs.ret = clamp(S.exec.attrs.ret + 2, 1, 20);
  S.exec.rep = Math.max(S.exec.rep, 10);
  S.msgs = S.msgs.filter(m => m.type !== 'execjob');
  addMsg('GPverse', 'Compra una società', `Hai un patrimonio di ${eur(S.player.money)}. In Lavoro trovi le società in vendita: il prezzo è quello delle quote, a cui si aggiungono gli eventuali debiti da coprire. Poi decidi tutto tu: allenatore, direttore sportivo, budget, prezzi, stadio.`);
}

/* ================= V.0.38.0: il club e il paese — debiti con conseguenze, sponsor di paese, volontari, cena sociale ================= */
const LOC_SP = ['Bar Sport', 'Pizzeria Da Gino', 'Carrozzeria Rossi', 'Macelleria Bianchi', 'Banca di Credito Cooperativo', 'Impresa Edile Colombo', 'Ferramenta Moretti', 'Panificio Ferrari', 'Agriturismo Il Poggio', 'Autoscuola Centrale', 'Studio Dentistico Sala', 'Farmacia Comunale'];
const LOC_REQ = { figlio: 'che suo figlio entri in prima squadra', cart: 'un cartellone a bordo campo e il logo sui social', cena: 'che la cena sociale si faccia da lui', foto: 'una foto con la squadra per il negozio' };
function volNeed(c) { return c.tier >= 3 ? [0, 0, 0, 10, 12, 12, 10, 8, 8][c.tier] : 0; }
function presClubWeek(p, c, RV) {
  const now = mkNow(), lim = -0.15 * RV;
  // i debiti hanno conseguenze
  if (p.cash < lim) {
    p.debtW = (p.debtW || 0) + 1;
    if (p.debtW === 1) { p.fans = clamp(p.fans - 3, 0, 100); addMsg('Segreteria — ' + c.name, 'Stipendi in ritardo', `In cassa ci sono ${eur(Math.round(-p.cash))} di debiti, oltre lo scoperto concesso dalla banca. Questo mese gli stipendi sono in ritardo: i giocatori sono preoccupati e in paese se ne parla. Ricapitalizza (Bilancio) o vendi qualcuno.`); }
    if (p.debtW === 4 && !p.block) { p.block = true; addMsg(c.tier <= 2 ? 'Co.Vi.So.C.' : 'Comitato regionale LND', 'Mercato bloccato', `Per i debiti non pagati la società non può tesserare nessuno finché la situazione non si sistema. Il DS è fermo.`); }
    if (p.debtW % 8 === 0 && p.debtW > 0 && S.week <= END_WEEK && (p.pen || 0) < 3) { const cm = compOfClub(c.id), d = c.tier <= 2 ? 3 : 2; if (cm && cm.table[c.id]) { cm.table[c.id].pt -= d; p.pen = (p.pen || 0) + 1; p.fans = clamp(p.fans - 6, 0, 100); addMsg('Giudice sportivo', `Penalizzazione: -${d} punti`, `Per i mancati pagamenti (stipendi, contributi, fornitori) ${c.name} è penalizzata di ${d} punti in classifica. Se i debiti restano, ne arriveranno altre.`); } }
  } else if (p.debtW) { const was = p.block; p.debtW = 0; p.block = false; if (was) addMsg('Segreteria — ' + c.name, 'Mercato sbloccato', 'I conti sono tornati dentro i limiti: il mercato è di nuovo aperto e gli stipendi sono in regola.'); }
  if (S.week === 1) p.pen = 0;
  if (c.tier < 3) return;
  // i volontari (dilettanti)
  const need = volNeed(c); if (p.vol == null) { p.vol = need; p.volM = 70; }
  p.volM = clamp(p.volM - 0.35 + (p.fans - 50) / 200, 0, 100);
  if (p.volM < 40 && p.vol > 2 && R() < 0.06 && !S.msgs.some(m => m.state === 'open' && /^vo/.test((m.opts || [[0, '']])[0][1] || ''))) {
    p.vol--; addMsg('Segreteria — ' + c.name, 'Un volontario lascia', `${pick(['Il magazziniere', 'Il custode del campo', 'Chi segnava il campo', 'La signora del bar', 'Il dirigente accompagnatore'])} ha detto basta: «Dopo ${rint(6, 25)} anni, sono stanco. Nessuno dice mai grazie.»`, { type: 'pres', state: 'open', exp: S.week + 2, opts: [['Una cena per tutti i volontari (' + eur(400) + ')', 'vo0'], ['Un rimborso spese mensile (' + eur(150) + ' al mese)', 'vo1'], ['Ci arrangiamo', 'vo2']] });
  }
  if (p.vol < need) { presBook('co', -RV * 0.002 * (need - p.vol)); if (R() < 0.03 * (need - p.vol)) { const f = rint(2, 5) * 100; presBook('ge', -f); addMsg('Giudice sportivo', 'Multa alla società', `Ammenda di ${eur(f)}: ${pick(['campo segnato male', 'mancava il dirigente addetto all\'arbitro', 'spogliatoio dell\'arbitro senza acqua calda', 'ritardo nella consegna della distinta'])}. Mancano volontari.`); } }
  if (p.volPay) presBook('st', -150 / 4.3);
  // gli sponsor di paese
  (p.locSp || []).forEach(z => presBook('sp', z.amt / 52));
  if (S.week === 1) p.locSp = (p.locSp || []).filter(z => --z.y > 0);
  if (inSeason() && (p.locSp || []).length < 6 && now - (p.locW || -99) >= 8 && R() < 0.2 && !S.msgs.some(m => m.state === 'open' && /^ls/.test((m.opts || [[0, '']])[0][1] || ''))) {
    p.locW = now; const n = pick(LOC_SP.filter(x => !(p.locSp || []).some(z => z.n === x))), req = pick(Object.keys(LOC_REQ)), amt = Math.round([0, 0, 0, 8000, 5000, 3500, 2500, 1800, 1200][c.tier] * rnd(0.7, 1.5) / 100) * 100;
    addMsg(n, 'Uno sponsor di paese', `${n}: «Presidente, vorrei dare una mano alla squadra: ${eur(amt)} a stagione per due stagioni. Ti chiedo solo ${LOC_REQ[req]}.»`, { type: 'pres', state: 'open', exp: S.week + 3, data: { n, req, amt }, opts: [['Accetto, anche la richiesta', 'ls0'], ['Accetto i soldi, ma senza favori', 'ls1'], ['No, grazie', 'ls2']] });
  }
}
function presChoiceX(m, k, say) {
  const p = P_(), c = club(presCid()), d = m.data || {};
  if (k === 'ls0') { (p.locSp = p.locSp || []).push({ n: d.n, amt: d.amt, y: 2 }); let t = `${d.n} è dei nostri: ${eur(d.amt)} a stagione.`;
    if (d.req === 'figlio') { c.str = Math.round((c.str - 0.3) * 10) / 10; p.fans = clamp(p.fans - 2, 0, 100); t += ' Il figlio dello sponsor si allena con la prima squadra: il mister storce il naso e nello spogliatoio qualcuno mormora.'; }
    if (d.req === 'cena') { p.cenaLoc = d.n; t += ' La cena sociale sarà da lui (e costerà meno).'; }
    if (d.req === 'cart' || d.req === 'foto') t += ' Il cartellone è montato, la foto è appesa in negozio.';
    return say(t); }
  if (k === 'ls1') { if (R() < 0.5 || d.req === 'cart' || d.req === 'foto') { (p.locSp = p.locSp || []).push({ n: d.n, amt: Math.round(d.amt * 0.7 / 100) * 100, y: 1 }); return say(`${d.n} accetta lo stesso, ma per meno: ${eur(Math.round(d.amt * 0.7 / 100) * 100)} per una stagione.`); } return say(`${d.n} si è offeso: «Allora niente.»`); }
  if (k === 'ls2') return say('Ringrazi e declini.');
  if (k === 'vo0') { presBook('ge', -400); p.volM = clamp(p.volM + 18, 0, 100); if (R() < 0.7) p.vol++; return say('Cena per tutti i volontari: si sentono considerati. ' + (R() < 0.7 ? 'E chi voleva lasciare ci ripensa.' : '')); }
  if (k === 'vo1') { p.volPay = 1; p.vol++; p.volM = clamp(p.volM + 8, 0, 100); return say('Da questo mese i volontari hanno un piccolo rimborso spese: torna anche chi voleva lasciare.'); }
  if (k === 'vo2') { p.volM = clamp(p.volM - 5, 0, 100); return say('Ci si arrangia: qualcuno fa due lavori, qualcosa resta indietro.'); }
  return '';
}
// la cena sociale (una a stagione)
function presCena() {
  const p = P_(), c = club(presCid()); if (!p) return '';
  if (p.cenaS === S.season) return 'Quest\'anno la cena sociale l\'avete già fatta';
  p.cenaS = S.season; const pro = c.tier <= 2, cost = Math.round((pro ? p.R * 0.004 : 1500) * (p.cenaLoc ? 0.6 : 1) / 100) * 100, people = pro ? rint(300, 700) : rint(80, 220), inc = people * (pro ? 60 : 30);
  presBook('ge', -cost); presBook('ct', inc); p.fans = clamp(p.fans + 4, 0, 100); if (p.vol != null) p.volM = clamp(p.volM + 12, 0, 100);
  return `${pro ? 'Il gala della società' : 'La cena sociale'}${p.cenaLoc ? ' da ' + p.cenaLoc : ''}: ${people} persone, ${pro ? 'sponsor, ex glorie e la squadra' : 'soci, famiglie, sponsor e la squadra'}. Spese ${eur(cost)}, incasso ${eur(inc)}. Tifosi +4.`;
}
function presClubHTML() {
  const p = P_(), c = club(presCid()); if (!p) return '';
  const need = volNeed(c), lim = -0.15 * p.R;
  return `<div class="card"><h3>Il club e il paese</h3><div class="kv">
    <span>Conti</span><span>${p.cash < lim ? `<span class="bad-t">debiti oltre lo scoperto da ${p.debtW || 0} settimane</span>${p.block ? ' · <b class="bad-t">mercato bloccato</b>' : ''}${p.pen ? ' · penalizzazioni: ' + p.pen : ''}` : '<span class="ok-t">in regola</span>'}</span>
    ${need ? `<span>Volontari</span><span>${p.vol != null ? p.vol : need} su ${need} · morale ${Math.round(p.volM != null ? p.volM : 70)}/100${p.volPay ? ' · con rimborso spese' : ''}</span>` : ''}
    ${(p.locSp || []).length ? `<span>Sponsor di paese</span><span>${p.locSp.map(z => esc(z.n) + ' (' + eur(z.amt) + ')').join(', ')}</span>` : ''}
    <span>${c.tier <= 2 ? 'Gala della società' : 'Cena sociale'}</span><span>${p.cenaS === S.season ? 'fatta quest\'anno' : `<button data-cena="1">Organizza</button>`}</span></div>
    <p class="mute" style="font-size:.8rem">Con i debiti oltre lo scoperto: stipendi in ritardo, dopo 4 settimane il mercato si blocca, ogni 8 settimane in campionato una penalizzazione in classifica, e senza conti in ordine non ci si iscrive al prossimo campionato.${need ? ' Senza abbastanza volontari si incassa meno e arrivano le multe.' : ''}</p></div>`;
}
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-cena]'); if (!b) return; toast(presCena()); saveLocal(); render(); });

/* V.0.50.0 — dalla creazione: orientamento e squadra del cuore (in tutte le modalità) */
function creaExtra(cfg) { try { const p = S.player; if (!p || !cfg) return;
  if (cfg.orient) { p.orient = cfg.orient; if (S.vita) S.vita.cerca = cfg.orient; }
  if (cfg.cuore === '-') { p.noCuore = 1; p.cuore = null; }
  else if (cfg.cuore) { const c = S.clubs.find(x => x.name === cfg.cuore); if (c) { p.cuore = c.id; p.cuoreAuto = 0; } } } catch (e) { } }
{ const a = newGame, b = newCoachGame, c = newExecGame, d = newPresGame;
  newGame = function (cfg) { const r = a.apply(this, arguments); creaExtra(cfg); return r; };
  newCoachGame = function (cfg) { const r = b.apply(this, arguments); creaExtra(cfg); return r; };
  newExecGame = function (cfg) { const r = c.apply(this, arguments); creaExtra(cfg); return r; };
  newPresGame = function (cfg) { const r = d.apply(this, arguments); creaExtra(cfg); return r; }; }

/* ================= V.0.51.0 — dallo studio di PC Calcio e Scudetto =================
   1) La schedina (Totocalcio, dal Proquinielas di PC Calcio): ogni settimana 14 partite di Serie A e B, 1-X-2, doppie e triple;
      il 14 paga il montepremi, il 13 e il 12 qualcosa. In tutte le modalità.
   2) Il volto del gioco (da Michael Robinson): l'opinionista di una testata che ti segue firma il pronostico d'inizio stagione
      del tuo campionato e, a fine stagione, il bilancio con il voto. */
const SCH_COL = 1;
function schComps() { return S.comps.filter(c => !c.nat && c.kind === 'senior' && c.tier <= 1).sort((a, b) => a.tier - b.tier); }
function schOdds(comp, h, a) { const d = (teamStr(comp, h) + 2.5 - teamStr(comp, a)) / 9, p1 = clamp(0.42 + d * 0.32, 0.12, 0.8), p2 = clamp(0.3 - d * 0.3, 0.07, 0.7), px = Math.max(0.12, 1 - p1 - p2); const t = p1 + px + p2; return [p1 / t, px / t, p2 / t]; }
function schNew() {
  const W = S.week + 1, rows = [];
  for (const c of schComps()) { const r = c.weeks.indexOf(W); if (r < 0) continue; for (const [h, a] of c.rounds[r]) { if (rows.length >= 14) break; rows.push([c.id, h, a]); } }
  if (rows.length < 14) return null;
  return { s: S.season, w: W, rows, pick: rows.map(() => ''), st: 'open', cost: 0 };
}
function schCols(sc) { return sc.pick.reduce((a, p) => a * Math.max(1, p.length), 1); }
function schWeek() {
  const sc = S.sch;
  if (sc && sc.st === 'played') {   // i risultati
    const res = sc.rows.map(([cid, h, a]) => { const c = compById(cid); const r = c && c.last && c.last.w === sc.w ? c.last.res.find(z => z[0] === h && z[1] === a) : null; return r && r[2] != null ? (r[2] > r[3] ? '1' : r[2] < r[3] ? '2' : 'X') : null; });
    if (res.every(x => x != null) || S.week > sc.w + 1) {
      const ok = res.map((r, i) => r != null && sc.pick[i].includes(r)), n = ok.filter(Boolean).length, sorpr = res.filter((r, i) => { const [cid, h, a] = sc.rows[i], c = compById(cid), o = c ? schOdds(c, h, a) : [0.4, 0.3, 0.3]; return r && o[{ 1: 0, X: 1, 2: 2 }[r]] < 0.25; }).length;
      let win = 0; if (n === 14) win = Math.round(rint(250, 900) * 1000 * (1 + sorpr * 0.6)); else if (n === 13) win = Math.round(rint(3, 12) * 1000 * (1 + sorpr * 0.3)); else if (n === 12) win = rint(80, 600);
      sc.res = res; sc.n = n; sc.win = win; sc.st = 'done'; if (win) S.player.money += win;
      (S.schH = S.schH || []).unshift({ s: sc.s, w: sc.w, n, win, cost: sc.cost }); if (S.schH.length > 30) S.schH.pop();
      const tot = S.schH.reduce((a, x) => a + x.win - x.cost, 0);
      addMsg('Ricevitoria', n >= 12 ? (n === 14 ? '🎉 QUATTORDICI!' : `Hai fatto ${n}!`) : `Schedina: ${n} su 14`, n === 14 ? `Incredibile: 14 su 14, con ${sorpr} sorprese. Vinci ${eur(win)}. In ricevitoria ti chiedono l'autografo.` : n >= 12 ? `${n} risultati su 14: vinci ${eur(win)}.` : `${n} risultati su 14. Sarà per la prossima.${S.schH.length >= 5 ? ` Da quando giochi: ${tot >= 0 ? 'sei in attivo di ' : 'hai lasciato in ricevitoria '}${eur(Math.abs(Math.round(tot)))}.` : ''}`);
    }
  }
  if (!S.sch || S.sch.st === 'done' || (S.sch.st === 'open' && S.sch.w <= S.week)) S.sch = schNew();
}
function schPick(i, s) { const sc = S.sch; if (!sc || sc.st !== 'open') return; const p = sc.pick[i]; sc.pick[i] = p.includes(s) ? p.replace(s, '') : ['1', 'X', '2'].filter(x => x === s || p.includes(x)).join(''); }
function schTip() { const sc = S.sch; if (!sc || sc.st !== 'open') return; const L = sc.rows.map(([cid, h, a], i) => { const o = schOdds(compById(cid), h, a), k = o.indexOf(Math.max(...o)); return [i, o, k, Math.max(...o)]; });
  L.forEach(([i, o, k]) => sc.pick[i] = ['1', 'X', '2'][k]); L.sort((x, y) => x[3] - y[3]).slice(0, 4).forEach(([i, o, k]) => { const s2 = [0, 1, 2].filter(z => z !== k).sort((x, y) => o[y] - o[x])[0]; sc.pick[i] = ['1', 'X', '2'].filter((x, j) => j === k || j === s2).join(''); }); }
function schPlay() { const sc = S.sch; if (!sc || sc.st !== 'open') return 'Nessuna schedina aperta'; if (sc.pick.some(p => !p)) return 'Manca qualche segno'; const n = schCols(sc), cost = n * SCH_COL; if (n > 512) return 'Troppe colonne (massimo 512)'; if (S.player.money < cost) return 'Non hai abbastanza soldi'; S.player.money -= cost; sc.cost = cost; sc.st = 'played'; return `Giocata: ${n} colonn${n === 1 ? 'a' : 'e'}, ${eur(cost)}`; }
function schHTML() {
  const sc = S.sch; if (!sc) return `<div class="card"><h3>🎫 La schedina</h3><p class="mute">Questa settimana in Serie A e B non si gioca: niente schedina.</p></div>`;
  const fw = id => club(id).name.split(' ')[0], cnt = {}; sc.rows.forEach(r => [r[1], r[2]].forEach(id => cnt[fw(id)] = (cnt[fw(id)] || new Set()).add(id))); const nm = id => esc(cnt[fw(id)].size > 1 || S.clubs.some(c => !c.nat && c.tier <= 1 && c.id !== id && fw(c.id) === fw(id)) ? club(id).name : fw(id)), lock = sc.st !== 'open';
  const rows = sc.rows.map(([cid, h, a], i) => { const c = compById(cid), o = schOdds(c, h, a), r = sc.res && sc.res[i];
    return `<tr><td class="mute">${i + 1}</td><td>${nm(h)} – ${nm(a)}</td>${['1', 'X', '2'].map((s, j) => `<td style="text-align:center">${lock ? `<span class="${sc.pick[i].includes(s) ? (r ? (r === s ? 'ok-t' : 'bad-t') : 'gold') : 'mute'}" style="font-weight:${sc.pick[i].includes(s) ? 700 : 400}">${s}</span>` : `<button class="sch-b${sc.pick[i].includes(s) ? ' on' : ''}" data-sch="${i}:${s}" title="${Math.round(o[j] * 100)}%">${s}</button>`}</td>`).join('')}<td class="mute" style="font-size:.78rem">${r ? 'esito ' + r : `${Math.round(o[0] * 100)}·${Math.round(o[1] * 100)}·${Math.round(o[2] * 100)}`}</td></tr>`; }).join('');
  const n = schCols(sc), H = (S.schH || []).slice(0, 5);
  return `<div class="card"><h3>🎫 La schedina</h3><p class="mute" style="font-size:.82rem;margin-top:0">14 partite di Serie A e B. Tocca 1, X o 2 (anche più segni: doppie e triple). Una colonna costa ${eur(SCH_COL)}. Il 14 vince il montepremi, il 13 e il 12 qualcosa.</p>
    <table class="nosort sch-t"><tbody>${rows}</tbody></table>
    <div class="row" style="gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap">${sc.st === 'open' ? `<span>${n} colonn${n === 1 ? 'a' : 'e'} · ${eur(n * SCH_COL)}</span><button data-schtip="1">🧮 Il consiglio del ricevitore</button><button class="pri" data-schgo="1">Gioca la schedina</button>` : sc.st === 'played' ? `<span class="gold">Giocata (${eur(sc.cost)}): si aspettano i risultati.</span>` : `<b>${sc.n} su 14</b>${sc.win ? ` · vinti ${eur(sc.win)}` : ''}`}</div>
    ${H.length ? `<div class="mute" style="font-size:.8rem;margin-top:8px">Ultime: ${H.map(x => `${x.n}${x.win ? ' (' + eur(x.win) + ')' : ''}`).join(' · ')}</div>` : ''}</div>`;
}
// il pronostico e il bilancio dell'opinionista
function pronMyComp() { const id = typeof vitaClubNow === 'function' ? vitaClubNow() : null; if (id == null) return null; const c = club(id); if (!c || c.parent != null) return null; const cp = compOfClub(id); return cp && cp.kind === 'senior' ? [c, cp] : null; }
function pronFirma() { const L = typeof pressFor === 'function' ? pressFor() : []; const T = L.find(t => t.tipo === 'q' && t.st.op) || L.find(t => t.st.op) || L[0]; if (!T) return null; const x = T.st.op || T.st.capo; return [x, T]; }
function pronWeek() {
  const z = pronMyComp(); if (!z) return; const [c, cp] = z, ids = Object.keys(cp.table).map(Number);
  if (S.week === 2 && !(S.pron && S.pron.s === S.season)) {
    const F = pronFirma(); if (!F) return; const pred = ids.map(id => [id, teamStr(cp, id) + (R() - 0.5) * 3]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    const pos = pred.indexOf(c.id) + 1, n = pred.length; S.pron = { s: S.season, cid: cp.id, club: c.id, pred, pos, who: F[0].n, t: F[1].n };
    const top = pred.slice(0, 3).map(id => club(id).name).join(', '), last = pred.slice(-3).map(id => club(id).name).join(', ');
    const giud = pos <= 2 ? 'per me è la squadra da battere' : pos <= Math.ceil(n * 0.3) ? 'può stare lassù' : pos <= Math.ceil(n * 0.6) ? 'una stagione tranquilla, senza voli' : pos <= n - 4 ? 'dovrà soffrire' : 'la vedo dura: si salva solo con un miracolo';
    addMsg(`${F[0].n} (${F[1].n})`, `Il pronostico: ${cp.name}`, `La mia classifica, come ogni anno, la scrivo adesso e la rileggiamo a maggio.\n\nIn alto: ${top}.\nIn fondo: ${last}.\n\n${c.name}: ${pos}° posto, ${giud}.`);
  }
  if (S.week === END_WEEK + 1 && S.pron && S.pron.s === S.season && !S.pron.done && S.pron.club === c.id && cp.id === S.pron.cid) {
    const tb = sortedTable(cp), real = tb.findIndex(r => r.id === c.id) + 1, d = S.pron.pos - real, n = tb.length; S.pron.done = 1;
    const voto = clamp(6.25 + d * 0.45 + (real === 1 ? 1 : 0), 3, 10), v = Math.round(voto * 2) / 2;
    const txt = d >= 3 ? `Lo ammetto: mi ero sbagliato. Vi avevo messo ${S.pron.pos}°, avete chiuso ${real}°.` : d <= -3 ? `Vi avevo messo ${S.pron.pos}°: avete chiuso ${real}°. Peggio di quanto pensassi.` : `Vi avevo messo ${S.pron.pos}°, avete chiuso ${real}°: più o meno quello che valevate.`;
    const w = socWho(), chi = w === 'player' ? 'A ' + S.player.cognome : w === 'coach' ? 'All\'allenatore' : 'Alla dirigenza';
    addMsg(`${S.pron.who} (${S.pron.t})`, `Il bilancio: ${c.name}, voto ${String(v).replace('.', ',')}`, `${txt}\n\n${chi} do ${String(v).replace('.', ',')}. ${v >= 7.5 ? 'Una stagione da ricordare.' : v >= 6 ? 'Promosso.' : v >= 5 ? 'Rimandato a settembre.' : 'Bocciato, senza appello.'}`);
  }
}
{ const _aw = advanceWeek; advanceWeek = function () { const r = _aw.apply(this, arguments); try { schWeek(); } catch (e) { } try { pronWeek(); } catch (e) { } try { femPresWeek(); } catch (e) { } return r; }; }
function femPresWeek() { const j = S.mode === 'exec' && S.exec && S.exec.job; if (!j || j.role !== 'pres' || typeof P_ !== 'function' || !P_()) return; const c = club(j.clubId); if (!c.fs) return; presBook('fem', -(femInvCost(c, c.fs.invI != null ? c.fs.invI : 1) + [180000, 70000, 25000, 9000][c.fs.lv]) / 52); }
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-sch],[data-schtip],[data-schgo]'); if (!t) return;
  if (t.dataset.sch) { const [i, s] = t.dataset.sch.split(':'); schPick(+i, s); }
  else if (t.dataset.schtip) schTip(); else if (t.dataset.schgo) toast(schPlay());
  saveLocal(); render();
});
{ const _vp3 = vitaPage; vitaPage = function () { let h = _vp3.apply(this, arguments); try { h += schHTML(); } catch (e) { } return h; }; }

/* ================= V.0.53.0 — Fuori dal campo =================
   Il gioco meno «partita-centrico»: ogni settimana hai del tempo libero e scegli come spenderlo (famiglia, amici e compagni,
   riposo, un hobby, l'immagine, la beneficenza, lo studio). Ogni scelta ha effetti piccoli e costanti e le sue occasioni.
   Chi ha un nome riceve proposte da sponsor, televisioni, editori, scuole. Tutto in tutte le modalità, nella pagina Vita. */
const TL = {
  fam: { n: 'Con la famiglia', d: 'Più serenità, più vicino a chi ami' },
  amici: { n: 'Con gli amici e i compagni', d: 'Il gruppo si unisce, il morale sale' },
  riposo: { n: 'Riposo', d: 'Recuperi meglio, arrivi fresco' },
  hobby: { n: 'Un hobby', d: 'Staccare la testa; e ogni tanto conosci qualcuno' },
  img: { n: 'L\'immagine', d: 'Social, eventi, sponsor: follower e qualche soldo, meno riposo' },
  ben: { n: 'La beneficenza', d: 'Ospedali, scuole, associazioni: la gente ti vuole bene' },
  studio: { n: 'Lo studio', d: 'Un titolo di studio in più: servirà dopo il calcio' }
};
const TL_HOB = ['pesca', 'padel', 'chitarra', 'cucina', 'golf', 'moto', 'lettura', 'videogiochi', 'fotografia', 'carte con gli amici del bar'];
function TLS() { return S.tl || (S.tl = { k: null, h: null, st: 0, log: [] }); }
function tlFame() { const w = socWho(); return w === 'player' ? (S.player.rep || 0) : w === 'coach' ? (S.coach.rep || 0) : (S.exec && S.exec.rep) || 0; }
function tlBusy() { const w = socWho(); return w === 'player' ? S.player.status === 'senior' || S.player.status === 'youth' : w === 'coach' ? !!S.coach.job : !!(S.exec && S.exec.job); }
function tlLog(t) { const T = TLS(); T.log.unshift({ s: S.season, w: S.week, t }); if (T.log.length > 16) T.log.pop(); }
function tlSet(k, h) { const T = TLS(); if (!TL[k]) return; T.k = k; if (k === 'hobby') T.h = h || T.h || pick(TL_HOB); T.since = bondNow(); }
function tlWeek() {
  const T = TLS(), v = V(), w = socWho(), p = S.player, a = ageNow(); if (!T.k || a < 12) return;
  const mor = d => { if (w === 'player') p.morale = clamp(p.morale + d, 0, 100); };
  switch (T.k) {
    case 'fam': v.ser = clamp(v.ser + 0.6, 0, 100); if (v.partner) v.partner.v = clamp(v.partner.v + 0.35, 0, 100); v.figli.forEach(f => f.v = clamp((f.v || 70) + 0.3, 0, 100)); break;
    case 'amici': mor(0.5); v.ser = clamp(v.ser + 0.2, 0, 100); if (w === 'player' && S.mates) S.mates.forEach(m => { if (m.rel != null) m.rel = clamp(m.rel + 0.15, 0, 100); }); break;
    case 'riposo': if (w === 'player') p.cond = clamp(p.cond + 2, 30, 100); v.ser = clamp(v.ser + 0.3, 0, 100); break;
    case 'hobby': v.ser = clamp(v.ser + 0.5, 0, 100); mor(0.2); break;
    case 'img': { const s = SOC(); s.fol = Math.round((s.fol || 0) * 1.012 + 3); mor(-0.1); if (w === 'player') p.cond = clamp(p.cond - 0.8, 30, 100); if (R() < 0.05 + tlFame() / 1500) { const g = Math.round((600 + tlFame() * tlFame() * 4) * (0.5 + R())); p.money += g; tlLog(`Un evento per uno sponsor: ${eur(g)}.`); } break; }
    case 'ben': if (w === 'player') p.rep = clamp(p.rep + 0.04, 0, 100); else if (w === 'coach') S.coach.rep = clamp(S.coach.rep + 0.03, 0, 100); else if (S.exec) S.exec.rep = clamp(S.exec.rep + 0.03, 0, 100); v.ser = clamp(v.ser + 0.3, 0, 100); if (typeof socCur === 'function' && R() < 0.2) socCur(1); break;
    case 'studio': { T.st++; if (ageNow() < 19) { v.ser = clamp(v.ser + 0.1, 0, 100); if (R() < 0.03) tlLog('Un bel voto a scuola: a casa sono contenti.'); if (w === 'player') p.cond = clamp(p.cond - 0.2, 30, 100); break; }   // V.0.83.0: da ragazzo si studia per la scuola, non per la laurea
      const need = { media: 0, diploma: 0, laurea: 0, magistrale: 0 }, order = ['media', 'diploma', 'laurea', 'magistrale'], i = order.indexOf(p.studio || 'diploma'), wks = [60, 120, 90][i];
      if (i < 3 && T.st >= wks) { p.studio = order[i + 1]; T.st = 0; tlLog(`Titolo di studio: ${STUDIO[p.studio].n}.`); addMsg('Segreteria', 'Ce l\'hai fatta: ' + STUDIO[p.studio].n, `Tra allenamenti, trasferte e sere sui libri: ${STUDIO[p.studio].n}. Servirà, un giorno, per i corsi da allenatore e per il dopo.`); v.ser = clamp(v.ser + 5, 0, 100); if (i + 1 >= 3) T.k = null; }
      v.ser = clamp(v.ser - 0.1, 0, 100); if (w === 'player') p.cond = clamp(p.cond - 0.4, 30, 100); break; }
  }
  // le occasioni del tempo libero
  if (!vitaOpen() && R() < 0.05 && !(T.cdE && bondNow() - T.cdE < 12)) { const ev = EVENTS.find(e => e.k === 'tl_' + T.k); if (ev) { T.cdE = bondNow(); spawnEvent(ev, { h: T.h, day: tlSunBusy() ? 'lun' : 'dom' }); } }
  // chi ha un nome: sponsor, televisioni, editori, scuole
  if (tlBusy() && !vitaOpen() && a >= 18 && R() < 0.025 + tlFame() / 1500) {
    const f = tlFame(), L = ['md_spot', 'md_tv', 'md_scuola', 'md_inaug']; if (f >= 60 && a >= 30 && !TLS().libro) L.push('md_libro');
    const k = pick(L), ev = EVENTS.find(e => e.k === k); if (ev && !(TLS()['cd_' + k] && bondNow() - TLS()['cd_' + k] < 20)) { TLS()['cd_' + k] = bondNow(); spawnEvent(ev, { f }); }
  }
}
const MD_BRAND = ['scarpe da calcio', 'una pasta artigianale', 'un\'auto ibrida', 'un\'acqua minerale', 'una catena di occhiali', 'un\'app di scommesse sportive', 'un pastificio della tua città', 'un orologio svizzero'];
if (typeof EVENTS !== 'undefined') EVENTS.push(
  { k: 'tl_fam', from: 'Vita', when: () => false, t: (c, d) => d.day === 'lun' ? 'Un lunedì diverso' : 'Una domenica diversa', def: 0, b: (c, d) => tlFamIdea(d),
    o: [['Andiamo', () => vitaFx({ ser: 4, v: 3, _r: 'Una giornata semplice, di quelle che restano.' })], ['Sono stanco, un\'altra volta', () => vitaFx({ ser: -1, v: -2, _r: 'Un\'altra volta.' })]] },
  { k: 'tl_amici', from: 'Spogliatoio', when: () => false, t: 'Cena di squadra', def: 0, b: () => socWho() === 'player' ? 'Il capitano organizza una cena: tutta la squadra, anche i ragazzi della Primavera aggregati.' : 'Una cena con lo staff e qualche amico di vecchia data.',
    o: [['Ci sono', () => { if (socWho() === 'player') S.player.morale = clamp(S.player.morale + 4, 0, 100); tlLog('Cena di squadra: il gruppo è più unito.'); return vitaFx({ ser: 2, _r: 'Si ride fino all\'una. Il giorno dopo, all\'allenamento, si vede.' }); }], ['Passo', () => ({ _r: 'Ti racconteranno.' })]] },
  { k: 'tl_riposo', from: 'Vita', when: () => false, t: 'Due giorni al mare (o in montagna)', def: 0, b: () => 'Hai due giorni liberi di fila. Il fisioterapista dice che ti farebbero bene.',
    o: [['Vado', () => { if (socWho() === 'player') S.player.cond = clamp(S.player.cond + 8, 30, 100); return vitaFx({ ser: 3, _r: 'Torni come nuovo.' }); }], ['Resto a casa', () => vitaFx({ ser: 1, _r: 'Divano e serie tv: anche questo è riposo.' })]] },
  { k: 'tl_hobby', from: 'Vita', when: () => false, t: (c, d) => 'La passione: ' + (d.h || 'il tuo hobby'), def: 0,
    b: (c, d) => { const who = pick(['il presidente di una squadra della tua regione', 'un direttore sportivo in pensione', 'un vecchio allenatore che ti aveva visto da ragazzo', 'una persona simpatica che non conoscevi', 'un imprenditore della tua città']); d.who = who; return `Con la ${d.h || 'tua passione'} conosci ${who}. Vi scambiate i numeri.`; },
    o: [['Teniamoci in contatto', (c, m) => { const T = TLS(); T.cont = (T.cont || 0) + 1; tlLog(`Conosciuto ${m.data.who} (${m.data.h}).`); if (/presidente|direttore/.test(m.data.who) && socWho() !== 'player') { if (S.coach) S.coach.rep = clamp((S.coach.rep || 0) + 1, 0, 100); } if (/persona simpatica/.test(m.data.who) && !V().partner && ageNow() >= 18) { V().cd.v_incontro = 0; } return vitaFx({ ser: 2, _r: 'Un contatto in più: non si sa mai.' }); }], ['Solo una chiacchierata', () => vitaFx({ ser: 1, _r: 'Bella giornata, comunque.' })]] },
  { k: 'tl_img', from: 'Ufficio stampa', when: () => false, t: 'Un servizio fotografico', def: 0, b: () => 'Un magazine vuole un servizio fotografico a casa tua: «Il campione e la sua vita».',
    o: [['Sì', () => { const s = SOC(); s.fol = Math.round(s.fol * 1.06 + 200); tlLog('Servizio fotografico: follower in crescita.'); return vitaFx({ ser: -1, _r: 'Tre ore di foto e un\'intervista. Il giorno dopo il telefono non smette di vibrare.' }); }], ['No, casa mia no', () => vitaFx({ v: 2, _r: 'La privacy prima di tutto.' })]] },
  { k: 'tl_ben', from: 'Associazione', when: () => false, t: 'Un pomeriggio in pediatria', def: 0, b: () => 'L\'ospedale della città ti chiede di passare nel reparto di pediatria: magliette, foto, due tiri con la pallina di spugna.',
    o: [['Ci vado', () => { tlLog('Visita in pediatria.'); if (typeof socCur === 'function') socCur(2); return vitaFx({ ser: 4, _r: 'Esci con gli occhi lucidi. Certe partite valgono più di un derby.' }); }], ['Non riesco questa settimana', () => ({ _r: 'Ti richiameranno.' })]] },
  { k: 'tl_studio', from: 'Università', when: () => false, t: 'L\'esame', def: 0, b: () => 'C\'è un esame la settimana prossima, proprio il giorno dopo la partita.',
    o: [['Studio di notte', () => { TLS().st += 4; if (socWho() === 'player') S.player.cond = clamp(S.player.cond - 5, 30, 100); return vitaFx({ ser: -1, _r: 'Passato, con un buon voto. Ma che fatica.' }); }], ['Lo sposto all\'appello dopo', () => ({ _r: 'Ci sarà tempo.' })]] },
  { k: 'md_spot', from: 'Agenzia pubblicitaria', when: () => false, t: 'Uno spot', def: 0,
    b: (c, d) => { d.br = pick(MD_BRAND); d.g = Math.round((1500 + (d.f || 20) ** 2 * 40) * (0.6 + R() * 0.8)); return `${d.br[0].toUpperCase() + d.br.slice(1)} ti vuole come testimonial: due giorni di riprese, ${eur(d.g)}.${/scommesse/.test(d.br) ? ' (Occhio: la tua società e la federazione non amano le scommesse.)' : ''}`; },
    o: [['Firmo', (c, m) => { S.player.money += m.data.g; const s = SOC(); s.fol = Math.round(s.fol * 1.03 + 100); tlLog(`Testimonial per ${m.data.br}: ${eur(m.data.g)}.`); if (/scommesse/.test(m.data.br)) { if (socWho() === 'player') S.player.fid = clamp(S.player.fid - 5, 0, 100); return { _r: 'Soldi facili. In società però non sono contenti, e sui social qualcuno storce il naso.' }; } return { _r: 'Lo spot gira in tv per un mese. Ti fermano per strada.' }; }],
        ['No, grazie', () => ({ _r: 'Non è roba per te.' })]] },
  { k: 'md_tv', from: 'Televisione', when: () => false, t: 'Ospite in trasmissione', def: 1, b: () => 'Un programma sportivo della domenica sera ti invita in studio. Si parlerà anche delle polemiche della settimana.',
    o: [['Vado e dico quello che penso', () => { const r = R(); const s = SOC(); s.fol = Math.round(s.fol * 1.05); tlLog('Ospite in tv: si parla di te.'); if (r < 0.35) { if (typeof socCur === 'function') socCur(-3); return { _r: 'Una frase sull\'arbitro diventa un caso. Il giorno dopo il presidente ti chiama.' }; } if (socWho() === 'player') S.player.rep = clamp(S.player.rep + 1, 0, 100); return { _r: 'Simpatico, diretto: piaci.' }; }],
        ['Vado, ma tengo un profilo basso', () => { tlLog('Ospite in tv, profilo basso.'); return { _r: 'Niente titoli sui giornali, ma una bella figura.' }; }], ['Non vado', () => ({ _r: 'La domenica sera resti a casa.' })]] },
  { k: 'md_scuola', from: 'Scuola', when: () => false, t: 'Una mattina a scuola', def: 0, b: () => 'Una scuola elementare ti invita a parlare di sport e di rispetto. I bambini hanno preparato i disegni.',
    o: [['Ci vado', () => { tlLog('Mattina a scuola con i bambini.'); if (typeof socCur === 'function') socCur(1); return vitaFx({ ser: 3, _r: 'Domande impossibili («Quanto guadagni?») e un disegno che ti porti a casa.' }); }], ['Non ho tempo', () => ({ _r: 'Peccato.' })]] },
  { k: 'md_inaug', from: 'Commercianti', when: () => false, t: 'Un\'inaugurazione', def: 0, b: (c, d) => { d.g = Math.round(500 + (d.f || 20) * 40); return `Un negozio nuovo in centro ti vuole al taglio del nastro: un'ora, ${eur(d.g)}.`; },
    o: [['Va bene', (c, m) => { S.player.money += m.data.g; tlLog(`Inaugurazione in centro: ${eur(m.data.g)}.`); return { _r: 'Foto, sorrisi, un aperitivo.' }; }], ['No', () => ({ _r: 'Hai altro da fare.' })]] },
  { k: 'md_libro', from: 'Casa editrice', when: () => false, t: 'La tua autobiografia', def: 0, b: () => 'Una casa editrice ti propone di raccontare la tua storia in un libro, con un giornalista che ti aiuta a scriverlo.',
    o: [['Raccontiamola', () => { const g = rint(30, 120) * 1000; S.player.money += g; TLS().libro = S.season; tlLog(`Esce la tua autobiografia (${eur(g)} di anticipo).`); const s = SOC(); s.fol = Math.round(s.fol * 1.08); return vitaFx({ ser: 3, _r: `Mesi di racconti, ricordi, telefonate ai vecchi compagni. Il libro esce a Natale. Anticipo: ${eur(g)}.` }); }], ['È ancora presto', () => ({ _r: 'Prima c\'è ancora da scriverla, la storia.' })]] }
);
{ const _vw3 = vitaWeek; vitaWeek = function () { const r = _vw3.apply(this, arguments); try { tlWeek(); } catch (e) { } return r; }; }
function tlHTML() {
  const T = TLS(), a = ageNow(); if (a < 12) return '';
  const opts = Object.entries(TL).filter(([k]) => !(k === 'studio' && (S.player.studio === 'magistrale')) && !(k === 'fam' && !famHas() && !(V().fam && V().fam.gen && V().fam.gen.length)));
  return `<div class="card"><h3>⏳ Il tuo tempo libero</h3><p class="mute" style="font-size:.84rem;margin-top:0">Come passi le ore fuori dal campo, settimana dopo settimana. Puoi cambiare quando vuoi.</p>
    <div class="tl-g">${opts.map(([k, o]) => `<button class="tl-o${T.k === k ? ' on' : ''}" data-tl="${k}"><b>${esc(o.n)}</b><span>${esc(o.d)}</span></button>`).join('')}</div>
    ${T.k === 'hobby' ? `<div style="margin-top:8px;font-size:.88rem">La tua passione: <select id="tlHob" style="width:auto">${TL_HOB.map(h => `<option ${T.h === h ? 'selected' : ''}>${esc(h)}</option>`).join('')}</select></div>` : ''}
    ${T.k === 'studio' && a < 19 ? `<div style="margin-top:8px;font-size:.88rem">A scuola: <b>${a < 14 ? 'scuola media' : 'scuola superiore, verso il diploma'}</b> · ${T.st} settimane sui libri: i voti salgono e a casa sono contenti</div>` : ''}${T.k === 'studio' && a >= 19 ? `<div style="margin-top:8px;font-size:.88rem">Studi per: <b>${esc(STUDIO[['media', 'diploma', 'laurea', 'magistrale'][Math.min(3, ['media', 'diploma', 'laurea', 'magistrale'].indexOf(S.player.studio || 'diploma') + 1)]].n)}</b> · ${T.st} settimane di studio</div>` : ''}
    ${T.log.length ? `<h4 style="margin:10px 0 4px">Fuori dal campo</h4><div class="mute" style="font-size:.84rem">${T.log.slice(0, 6).map(x => `${seasonLabel(x.s)}, sett. ${x.w}: ${esc(x.t)}`).join('<br>')}</div>` : ''}</div>`;
}
{ const _vp4 = vitaPage; vitaPage = function () { let h = _vp4.apply(this, arguments); try { const x = tlHTML(); if (x) { const k = h.indexOf('<div class="card">'); h = k >= 0 ? h.slice(0, k) + x + h.slice(k) : x + h; } } catch (e) { } return h; }; }
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-tl]'); if (!t) return; tlSet(t.dataset.tl); toast('Tempo libero: ' + TL[t.dataset.tl].n.toLowerCase()); saveLocal(); render(); });
  document.addEventListener('change', e => { if (e.target && e.target.id === 'tlHob') { TLS().h = e.target.value; saveLocal(); } });
}

/* ================= V.0.54.0 — L'agenda della settimana, la casa, le attività in città ================= */
// ---------- l'agenda: tutto quello che succede questa settimana, campo e fuori ----------
function agendaItems() {
  const L = [], v = V(), w = socWho(), now = bondNow(), add = (d, ico, t, go) => L.push([d, ico, t, go]);
  try { const x = typeof dashCtx === 'function' ? dashCtx() : null; if (x && x.comp) { const nx = dashNext(x.comp, x.cid); if (nx && Math.ceil(nx.w) <= S.week + 1) { const oc = club(nx.opp); add(nx.w % 1 ? 'Mercoledì' : 'Domenica', 'ball', `${nx.home ? 'In casa' : 'In trasferta'} con ${oc ? oc.name : '?'}${nx.comp ? ' (' + nx.comp + ')' : ''}`, 'partita'); } } } catch (e) { }
  if (w === 'player' && S.player.status === 'senior') add('Lun–Ven', 'run', 'Allenamenti' + (S.player.cond < 70 ? ' · sei stanco: dosa le forze' : ''), 'allen');
  if (w === 'coach' && S.coach.job) add('Lun–Sab', 'run', 'Allenamenti della squadra', 'allen');
  const bd = (b, who) => { if (b == null) return; const k = (now - Math.round(b)) % 52; if (k === 0) add('Questa settimana', 'cake', `Compleanno: ${who}`, 'vita'); };
  v.figli.forEach(f => bd(f.b, `${f.n}, ${vitaAge(f.b) + (((now - Math.round(f.b)) % 52) === 0 ? 0 : 0)} anni`));
  if (v.partner && v.partner.b != null) bd(v.partner.b, v.partner.n);
  ((v.fam && v.fam.gen) || []).forEach(g => bd(g.nato, g.r));
  const T = S.tl; if (T && T.k) add('Tempo libero', 'heart', TL[T.k].n + (T.k === 'hobby' && T.h ? ': ' + T.h : ''), 'vita');
  if (S.sch && S.sch.st === 'open' && S.sch.w === S.week + 1) add('Entro sabato', 'ticket', 'La schedina della prossima giornata', 'vita');
  if (S.sch && S.sch.st === 'played') add('Domenica', 'ticket', 'Si aspettano i risultati della schedina', 'vita');
  const I = S.inv; if (I) { if (I.casa && I.casa.mut) add('Fine mese', 'home', `Rata del mutuo: ${eur(Math.round(I.casa.mut.rata * 4.33))} al mese`, 'vita'); I.att.forEach(a => add('Domenica', 'shop', `${a.n}: ${a.last >= 0 ? 'incasso' : 'perdita'} della settimana scorsa ${eur(Math.round(a.last || 0))}`, 'vita')); }
  const dec = S.msgs.filter(m => m.state === 'open').length; if (dec) add('Da fare', 'mail', `${dec} ${dec > 1 ? 'decisioni' : 'decisione'} in Posta`, 'posta');
  return L;
}
function agendaHTML() {
  const L = agendaItems(); if (!L.length) return '';
  const ic = { ball: '⚽', run: '🏃', cake: '🎂', heart: '⏳', ticket: '🎫', home: '🏠', shop: '🏪', mail: '✉️' };
  return `<div class="dtile ag-t" style="grid-column:1/-1"><div class="dt-h">${typeof uiIcon === 'function' ? uiIcon('calendar') : ''} La tua settimana</div>${L.map(([d, i, t, go]) => `<div class="ag-r"${go ? ` data-go="${go}"` : ''}><span class="ag-d">${esc(d)}</span><span>${ic[i] || '•'} ${esc(t)}</span></div>`).join('')}</div>`;
}

// ---------- la casa e le attività ----------
const INV_CITY = { Milano: 2.4, Roma: 2, Firenze: 1.8, Venezia: 1.9, Bologna: 1.6, Torino: 1.4, Napoli: 1.3, Genova: 1.2, Como: 1.5, Bergamo: 1.3, Monza: 1.4, Verona: 1.3, Londra: 3.5, Parigi: 3, Madrid: 2, Barcellona: 2.1, Monaco: 2.4, Amsterdam: 2.5 };
const INV_ATT = {
  bar: { n: 'Un bar', cap: 80000, mu: 0.06, sd: 0.25 }, rist: { n: 'Un ristorante', cap: 220000, mu: 0.08, sd: 0.3 }, neg: { n: 'Un negozio di articoli sportivi', cap: 120000, mu: 0.05, sd: 0.2 },
  scuola: { n: 'Una scuola calcio con il tuo nome', cap: 60000, mu: 0.03, sd: 0.12 }, palestra: { n: 'Una palestra', cap: 160000, mu: 0.07, sd: 0.22 }, bnb: { n: 'Un bed and breakfast', cap: 180000, mu: 0.06, sd: 0.15 },
  appart: { n: 'Un appartamento da affittare', cap: 200000, mu: 0.04, sd: 0.05 }
};
function INV() { return S.inv || (S.inv = { casa: null, att: [], log: [] }); }
function invCity() { const v = V(); return (v.home && v.home.city) || S.player.citta || 'Milano'; }
function invHousePrice(city) { return Math.round((210000 * (INV_CITY[city] || 1)) / 5000) * 5000; }
function invLog(t) { const I = INV(); I.log.unshift({ s: S.season, w: S.week, t }); if (I.log.length > 16) I.log.pop(); }
function invBuyHouse(mode) {
  const I = INV(), p = S.player, city = invCity(), val = invHousePrice(city); if (ageNow() < 18) return 'Sei ancora minorenne';
  if (I.casa && I.casa.city === city) return 'La casa qui ce l\'hai già';
  if (mode === 'cash') { if (p.money < val) return 'Non hai abbastanza soldi'; p.money -= val; I.casa = { city, val, at: bondNow() }; }
  else { const ant = Math.round(val * 0.2); if (p.money < ant) return `Per il mutuo serve un anticipo di ${eur(ant)}`; p.money -= ant; const res = val - ant; I.casa = { city, val, at: bondNow(), mut: { res, rata: Math.round(res * 0.0012), miss: 0 } }; }
  V().ser = clamp(V().ser + 6, 0, 100); invLog(`Comprata casa a ${city} (${eur(val)}${mode === 'cash' ? '' : ', con il mutuo'}).`);
  return `Casa tua, a ${city}${mode === 'cash' ? '' : ': mutuo di ' + eur(I.casa.mut.res) + ', rata ' + eur(Math.round(I.casa.mut.rata * 4.33)) + ' al mese'}.`;
}
function invSellHouse() { const I = INV(), c = I.casa; if (!c) return ''; const net = Math.round(c.val - (c.mut ? c.mut.res : 0)); S.player.money += net; I.casa = null; invLog(`Venduta la casa a ${c.city}: ${eur(net)} netti.`); return `Venduta: ti restano ${eur(net)}.`; }
function invOpen(k) {
  const A = INV_ATT[k], I = INV(), p = S.player; if (!A) return ''; if (ageNow() < 18) return 'Sei ancora minorenne'; if (I.att.length >= 4) return 'Hai già quattro attività: basta così';
  if (p.money < A.cap) return `Serve un capitale di ${eur(A.cap)}`; p.money -= A.cap;
  const city = invCity(); I.att.push({ k, n: A.n.replace(/^Un[ao]? |^Una /, '') + ' a ' + city, city, cap: A.cap, val: A.cap, tr: A.mu + (R() - 0.5) * 0.06, at: bondNow(), last: 0, tot: 0 });
  invLog(`Aperto: ${A.n.toLowerCase()} a ${city} (${eur(A.cap)}).`); if (k === 'scuola') { if (socWho() === 'player') S.player.rep = clamp(S.player.rep + 2, 0, 100); }
  return `${A.n} a ${city}: si parte!`;
}
function invSell(i) { const I = INV(), a = I.att[i]; if (!a) return ''; const g = Math.round(a.val * (0.85 + R() * 0.2)); S.player.money += g; I.att.splice(i, 1); invLog(`Venduto ${a.n}: ${eur(g)} (avevi investito ${eur(a.cap)}).`); return `Venduto per ${eur(g)}.`; }
function invWeek() {
  const I = S.inv; if (!I) return; const p = S.player, f = typeof tlFame === 'function' ? tlFame() : 30;
  if (I.casa) { const c = I.casa; c.val = Math.round(c.val * (1 + (0.02 + (R() - 0.5) * 0.02) / 52)); V().ser = clamp(V().ser + 0.15, 0, 100);
    if (c.mut) { if (p.money >= c.mut.rata) { p.money -= c.mut.rata; c.mut.res = Math.max(0, c.mut.res - c.mut.rata * 0.7); c.mut.miss = 0; if (c.mut.res <= 0) { c.mut = null; addMsg('Banca', 'Mutuo estinto', `L'ultima rata: la casa a ${c.city} è tutta tua.`); invLog('Mutuo estinto.'); } }
      else { c.mut.miss++; V().ser = clamp(V().ser - 3, 0, 100); if (c.mut.miss === 1) addMsg('Banca', 'Rata non pagata', 'Non c\'erano soldi sul conto per la rata del mutuo. Rimedia presto.'); if (c.mut.miss >= 8) { const r = invSellHouse(); addMsg('Banca', 'La casa va all\'asta', 'Troppe rate non pagate: la banca vende la casa. ' + r); } } }
    if (c.aff) p.money += c.val * 0.04 / 52;
    if (!c.aff && V().home && V().home.city !== c.city && !c.ask) { c.ask = 1; const ev = EVENTS.find(e => e.k === 'inv_casa'); if (ev && !vitaOpen()) spawnEvent(ev, { city: c.city }); } }
  I.att.forEach((a, i) => { const A = INV_ATT[a.k]; let r = a.tr + (R() - 0.5) * A.sd + (a.k !== 'appart' ? f / 2500 : 0); if (a.k === 'scuola' && f > 50) r += 0.02;
    const g = Math.round(a.cap * r / 52); a.last = g; a.tot += g; p.money += g; a.val = Math.max(a.cap * 0.2, Math.round(a.val * (1 + (r - 0.04) / 52))); a.tr = clamp(a.tr + (R() - 0.5) * 0.01, -0.12, 0.2); });
  if (I.att.length && !vitaOpen() && R() < 0.035) { const i = rint(0, I.att.length - 1), k = pick(['inv_guai', 'inv_offerta', 'inv_socio']), ev = EVENTS.find(e => e.k === k); if (ev) spawnEvent(ev, { i, n: I.att[i].n, val: I.att[i].val, cap: I.att[i].cap }); }
}
if (typeof EVENTS !== 'undefined') EVENTS.push(
  { k: 'inv_casa', from: 'Agenzia immobiliare', when: () => false, t: (c, d) => 'La casa a ' + d.city, def: 1, b: (c, d) => `Non vivi più a ${d.city}, ma la casa è ancora lì. Venderla o affittarla?`,
    o: [['La vendo', () => ({ _r: invSellHouse() })], ['La affitto', () => { INV().casa.aff = 1; invLog('Casa affittata.'); return { _r: 'Un affitto ogni mese: il mutuo si paga da solo, o quasi.' }; }], ['La tengo vuota: ci torneremo', () => ({ _r: 'Le radici restano lì.' })]] },
  { k: 'inv_guai', from: 'Il tuo socio', when: () => false, t: (c, d) => 'Guai: ' + d.n, def: 0, b: (c, d) => { d.cost = Math.round(d.cap * (0.05 + R() * 0.1)); return `${pick(['Si è rotto l\'impianto di condizionamento', 'Un controllo sanitario chiede lavori urgenti', 'Un dipendente si licenzia nel periodo migliore', 'Una tubatura ha allagato il magazzino'])}. Servono ${eur(d.cost)}.`; },
    o: [['Pago e si sistema', (c, m) => { S.player.money -= m.data.cost; invLog(`${m.data.n}: spese impreviste ${eur(m.data.cost)}.`); return { _r: 'Sistemato. Si riparte.' }; }], ['Tiriamo avanti così', (c, m) => { const a = INV().att[m.data.i]; if (a) a.tr -= 0.05; return { _r: 'Si risparmia oggi, si paga domani: gli incassi caleranno.' }; }]] },
  { k: 'inv_offerta', from: 'Un imprenditore', when: () => false, t: (c, d) => 'Vogliono comprare: ' + d.n, def: 1, b: (c, d) => { d.off = Math.round(d.val * (1.15 + R() * 0.4)); return `Un imprenditore della zona offre ${eur(d.off)} per ${d.n} (ci avevi messo ${eur(d.cap)}).`; },
    o: [['Accetto', (c, m) => { const I = INV(), i = I.att.findIndex(a => a.n === m.data.n); if (i >= 0) { I.att.splice(i, 1); S.player.money += m.data.off; invLog(`Venduto ${m.data.n}: ${eur(m.data.off)}.`); } return { _r: 'Stretta di mano, firma dal notaio. Un buon affare.' }; }], ['Non è in vendita', () => ({ _r: 'Ci credi ancora.' })]] },
  { k: 'inv_socio', from: 'Il tuo socio', when: () => false, t: (c, d) => 'Allargarsi? ' + d.n, def: 1, b: (c, d) => { d.add = Math.round(d.cap * 0.5); return `Il socio vuole allargarsi (un locale accanto, più personale): servono ${eur(d.add)}. Può andare molto bene. O no.`; },
    o: [['Ci sto', (c, m) => { const a = INV().att.find(z => z.n === m.data.n); if (!a) return { _r: '' }; if (S.player.money < m.data.add) return { _r: 'Non hai i soldi: niente da fare.' }; S.player.money -= m.data.add; a.cap += m.data.add; a.val += m.data.add; a.tr += (R() < 0.6 ? 0.04 : -0.04); invLog(`${a.n}: investiti altri ${eur(m.data.add)}.`); return { _r: 'Si allarga. Vedremo.' }; }], ['Restiamo come siamo', () => ({ _r: 'Meglio piccoli e sani.' })]] }
);
{ const _vw4 = vitaWeek; vitaWeek = function () { const r = _vw4.apply(this, arguments); try { invWeek(); } catch (e) { } return r; }; }
function invHTML() {
  if (ageNow() < 18) return ''; const I = INV(), city = invCity(), pr = invHousePrice(city), m = S.player.money;
  const casa = I.casa ? `<p style="margin:4px 0">${uiIcon('home')} Casa tua a <b>${esc(I.casa.city)}</b>, vale ${eur(I.casa.val)}${I.casa.mut ? ` · mutuo da pagare ${eur(Math.round(I.casa.mut.res))}, rata ${eur(Math.round(I.casa.mut.rata * 4.33))} al mese` : ''}${I.casa.aff ? ' · affittata' : ''}. <button data-inv="sellhouse">Vendi</button></p>`
    : `<p style="margin:4px 0">Vivi in affitto a ${esc(city)}. Una casa qui costa circa <b>${eur(pr)}</b>. <button data-inv="buy:cash">Compra in contanti</button> <button data-inv="buy:mut">Con il mutuo (anticipo ${eur(Math.round(pr * 0.2))})</button></p>`;
  const att = I.att.map((a, i) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid var(--line);font-size:.88rem"><span>${uiIcon('cart')} <b>${esc(a.n)}</b> <span class="mute">· vale ${eur(a.val)} · ultima settimana <span class="${a.last >= 0 ? 'ok-t' : 'bad-t'}">${a.last >= 0 ? '+' : ''}${eur(a.last)}</span> · in tutto ${a.tot >= 0 ? '+' : ''}${eur(Math.round(a.tot))}</span></span><button data-inv="sell:${i}">Vendi</button></div>`).join('');
  const nuove = Object.entries(INV_ATT).filter(([k]) => !I.att.some(a => a.k === k && a.city === city)).map(([k, A]) => `<option value="${k}">${esc(A.n)} — ${eur(A.cap)}</option>`).join('');
  return `<div class="card"><h3>${uiIcon('home')} Casa e investimenti</h3><p class="mute" style="font-size:.84rem;margin-top:0">Sul conto: ${eur(Math.round(m))}. La carriera finisce, i soldi devono durare.</p>${casa}${att}
    ${I.att.length < 4 ? `<div style="margin-top:8px;font-size:.88rem">Apri un'attività a ${esc(city)}: <select id="invK" style="width:auto">${nuove}</select> <button data-inv="open">Apri</button></div>` : ''}
    ${I.log.length ? `<div class="mute" style="font-size:.8rem;margin-top:8px">${I.log.slice(0, 4).map(x => seasonLabel(x.s) + ': ' + esc(x.t)).join('<br>')}</div>` : ''}</div>`;
}
{ const _vp5 = vitaPage; vitaPage = function () { let h = _vp5.apply(this, arguments); try { h += invHTML(); } catch (e) { } return h; }; }
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-inv]'); if (!t) return; const [a, b] = t.dataset.inv.split(':'); let r = '';
  if (a === 'buy') r = invBuyHouse(b); else if (a === 'sellhouse') r = invSellHouse(); else if (a === 'sell') r = invSell(+b); else if (a === 'open') { const s = document.getElementById('invK'); if (s) r = invOpen(s.value); }
  if (r) toast(r); saveLocal(); render();
});

/* V.0.56.0 — calcio femminile da dirigente: il responsabile del calcio femminile, e la sezione per presidente, DS e DT */
EROLE.rcf = 'Responsabile del calcio femminile';
{ const _ep = execPrestige; execPrestige = function (cid, role) { if (role !== 'rcf') return _ep.apply(this, arguments); const f = femOf(club(cid)); return f ? [48, 34, 22, 12][f.lv] : 8; }; }
{ const _es = execSalary; execSalary = function (cid, role) { if (role !== 'rcf') return _es.apply(this, arguments); const f = femOf(club(cid)); return Math.round((f ? [70000, 28000, 9000, 3000][f.lv] : 1500) * (1 + E_().rep / 120) / 100) * 100; }; }
{ const _rv = refreshExecVac; refreshExecVac = function (n) { const r = _rv.apply(this, arguments); try { const e = E_(); if (!e || typeof femEnsure !== 'function') return r; femEnsure();
  const have = new Set((e.vac || []).map(v => v.clubId + '|' + v.role)); if (e.job) have.add(e.job.clubId + '|' + e.job.role);
  shuffle(S.clubs.filter(c => femOf(c))).slice(0, 30).some(c => { const pr = execPrestige(c.id, 'rcf'); if (pr > e.rep + 14 || have.has(c.id + '|rcf')) return false;
    e.vac.push({ id: ++e.vacId, clubId: c.id, role: 'rcf', exp: nowAbs() + rint(3, 8) }); return R() < 0.5; });
} catch (x) { } return r; }; }
{ const _ce = closeExecSeason; closeExecSeason = function (note) { const e = E_(), j = e && e.job; if (!j || j.role !== 'rcf') { const r = _ce.apply(this, arguments); return r; }
  const c = club(j.clubId), L = c.fs && c.fs.last && c.fs.last.s === S.season ? c.fs.last : null, cp = femComp(j.clubId), pos = L ? L.pos : cp ? sortedTable(cp).findIndex(r => r.id === j.clubId) + 1 : 0;
  e.hist.push({ stagione: seasonLabel(S.season), club: c.name, clubId: j.clubId, ruolo: EROLE.rcf, squadra: 'Prima squadra femminile', sett: 'Femminile', pos, note: pos ? pos + '° in ' + (L ? L.n : femLvName(c)) : (note || '') }); }; }
function femComp(cid) { return S.yt && S.yt.comps.find(c => c.yk === 'fem' && c.str[cid] != null); }
const FEM_INV = [[0, 'Minimo', 0], [0.4, 'Normale', 1], [0.9, 'Ambizioso', 2.4], [1.6, 'Da vertice', 5]];
function femCanRun(c) { const e = S.mode === 'exec' && S.exec, j = e && e.job; return !!(j && c && j.clubId === c.id && ['pres', 'ds', 'dt', 'rcf'].includes(j.role)); }
function femInvCost(c, i) { const f = femOf(c), lv = f ? f.lv : 3; return Math.round([120000, 45000, 15000, 6000][lv] * FEM_INV[i][2]); }
function femOpen(c) { if (!femCanRun(c)) return 'Non decidi tu'; if (femOf(c) || c.fsNext) return 'La sezione c\'è già'; const cost = 60000 * (c.tier <= 2 ? 2 : 1); if (S.exec.job.role === 'pres' && typeof P_ === 'function' && P_()) presBook('fem', -cost);
  c.fsNext = { lv: 3, str: 38, since: S.season + 1, on: 1 }; return `Sezione femminile iscritta: si parte dall'Eccellenza la prossima stagione (${eur(cost)} di avvio).`; }
function femExecHTML() {
  const e = S.exec, j = e && e.job, c = j ? club(j.clubId) : null; if (!c) return '<div class="card"><p class="mute">Nessun incarico.</p></div>';
  const f = femOf(c);
  if (!f) return `<div class="card"><h2>Calcio femminile</h2><p>${esc(c.name)} non ha la sezione femminile.${c.fsNext ? ' <b>Partirà la prossima stagione, dall\'Eccellenza.</b>' : ''}</p>${!c.fsNext && femCanRun(c) ? `<button class="pri" data-fem="open">Apri la sezione femminile</button><p class="mute" style="font-size:.82rem">Si parte dall'ultimo livello (Eccellenza Femminile); serve un investimento di avvio e una spesa ogni stagione.</p>` : ''}</div>`;
  const cp = femComp(c.id), l = ytTeam(c.id, 'fem').slice().sort((a, b) => 'PDCA'.indexOf(a.ruolo) - 'PDCA'.indexOf(b.ruolo) || b.ovr - a.ovr), inv = f.invI || 1;
  const tab = cp ? `<h3 style="margin-top:12px">${esc(cp.name)}</h3><table class="nosort"><tr><th class="n">#</th><th>Squadra</th><th class="n">G</th><th class="n">Pt</th></tr>${sortedTable(cp).map((r, i) => `<tr class="${r.id === c.id ? 'me' : ''}"><td class="n">${i + 1}</td><td>${crest(club(r.id))} ${esc(club(r.id).name)}</td><td class="n">${r.g}</td><td class="n">${r.pt}</td></tr>`).join('')}</table>` : '';
  return `<div class="grid" style="grid-template-columns:minmax(0,1fr)"><div class="card"><h2>${esc(c.name)} — calcio femminile</h2>
    <div class="kv"><span>Campionato</span><span>${esc(femLvName(c))}</span><span>Forza della squadra</span><span>${starStr(stars(f.str))}</span><span>Sezione dal</span><span>${seasonLabel(f.since)}</span></div>
    ${femCanRun(c) ? `<h4 style="margin:12px 0 4px">Investimento a stagione</h4><div class="row" style="gap:6px;flex-wrap:wrap">${FEM_INV.map(([v, n], i) => `<button class="${i === inv ? 'pri' : ''}" data-fem="inv:${i}">${n} · ${eur(femInvCost(c, i))}</button>`).join('')}</div><p class="mute" style="font-size:.8rem">Ingaggi, staff, campi: più investi, più la squadra cresce da una stagione all'altra.</p>` : ''}
    ${l.length ? `<h3 style="margin-top:12px">La rosa</h3><table><tr><th>Giocatrice</th><th>Pos.</th><th class="n">Età</th><th class="n">Liv.</th></tr>${l.map(x => `<tr><td><a class="lnk" data-lq="${x.id}">${esc(x.nome + ' ' + x.cognome)}</a></td><td>${x.ruolo}</td><td class="n">${plEta(x)}</td><td class="n">${Math.round(x.ovr)}</td></tr>`).join('')}</table>` : '<p class="mute">Le giocatrici arrivano in anagrafe quando la squadra è in Serie A o B, o quando ci lavori tu.</p>'}
    ${tab}</div></div>`;
}
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-fem]'); if (!t || !S.exec || !S.exec.job) return; const c = club(S.exec.job.clubId), [a, b] = t.dataset.fem.split(':');
  if (a === 'open') toast(femOpen(c)); else if (a === 'inv' && femOf(c) && femCanRun(c)) { c.fs.invI = +b; c.fs.inv = FEM_INV[+b][0]; toast('Investimento: ' + FEM_INV[+b][1].toLowerCase()); }
  saveLocal(); render();
});

/* V.0.57.0: la «domenica diversa» non cade di domenica di partita (diventa il lunedì libero) e non è sempre la stessa */
function tlSunBusy() { try { const w = socWho(); if (!((w === 'player' && S.player.status === 'senior') || (w === 'coach' && S.coach.job))) return false; const x = typeof dashCtx === 'function' ? dashCtx() : null; if (!x || !x.comp) return inSeason(); const nx = dashNext(x.comp, x.cid); return !!nx && Math.ceil(nx.w) === S.week; } catch (e) { return false; } }
const TL_FAM_IDEAS = [
  (v, k) => `I ragazzi vogliono andare al parco avventura.${v.partner ? ' ' + v.partner.n + ' ha già preparato i panini.' : ''}`,
  (v, k) => `Una gita al lago, pranzo in trattoria, il gelato sul lungolago.`,
  (v, k) => `${k.length ? k[0].n + ' ha una partita del suo torneo: vuole che tu ci sia, in tribuna, da papà e basta.' : 'Una passeggiata in montagna, telefono spento.'}`,
  (v, k) => `Il mercatino dell'antiquariato in centro e poi pizza tutti insieme.`,
  (v, k) => `${v.partner ? v.partner.n + ' propone un giorno solo per voi due: terme e cena fuori.' : 'Un pranzo dai tuoi: «Non ti vediamo mai.»'}`,
  (v, k) => `Lo zoo safari, i bambini con il naso attaccato al finestrino.`,
  (v, k) => `Al mare fuori stagione: spiaggia vuota, aquiloni, focaccia.`,
  (v, k) => `I nonni compiono gli anni di matrimonio: pranzo di famiglia, tutti i parenti.`,
  (v, k) => `Una giornata al museo della scienza: ${k.length ? k.map(f => f.n).join(' e ') + ' non vedono l\'ora' : 'te lo ripromettevi da anni'}.`
];
function tlFamIdea(d) {
  const v = V(), k = v.figli.filter(f => vitaAge(f.b) >= 4 && vitaAge(f.b) <= 15), T = TLS(); T.famI = T.famI || [];
  const ok = TL_FAM_IDEAS.map((f, i) => i).filter(i => !T.famI.includes(i) && (i !== 0 && i !== 5 || k.length)), i = ok.length ? pick(ok) : rint(1, TL_FAM_IDEAS.length - 1);
  T.famI.push(i); if (T.famI.length > 5) T.famI.shift();
  return (d.day === 'lun' ? 'Domenica si gioca, ma lunedì sei libero. ' : '') + TL_FAM_IDEAS[i](v, k);
}

/* ================= V.0.58.0 — gli obiettivi della società: per la squadra e per te =================
   A inizio stagione la società fissa, oltre all'obiettivo di classifica, due obiettivi di squadra (giovani, coppa, gol fatti,
   gol subiti, derby, conti) e uno personale (calciatore: gol, assist, presenze o media voto; allenatore: lanciare i giovani).
   A fine campionato il bilancio, con premi e conseguenze. In Serie A chi retrocede incassa il paracadute. */
function objMyClub() { const id = typeof vitaClubNow === 'function' ? vitaClubNow() : null; const c = id != null ? club(id) : null; if (!c || c.parent != null) return null; const cp = compOfClub(id); return cp && cp.kind === 'senior' ? [c, cp] : null; }
function objMine() { return S.obj && S.obj.s === S.season ? S.obj : null; }
function objU21(cid) { if (typeof DB === 'undefined' || !DB) return 0; return Object.values(DB.pl).filter(x => x.cl === cid && S.season - x.nato <= 21 && x.ss && x.ss[0] === S.season && (x.ss[1] || 0) >= 10).length; }
function objCupWins(cid) { let n = 0; (S.cups && S.cups.list || []).forEach(c => c.log.forEach(l => l.t.forEach(t => { if (t[1] === cid) n++; }))); return n; }
function objDerby(cid) { const r = S.rivSeason && S.rivSeason.s === S.season ? S.rivSeason : { v: 0, n: 0, p: 0 }; return r; }
function objStart() {
  const z = objMyClub(); if (!z) return; const [c, cp] = z, w = socWho(), n = cp.teams.length, gms = (n - 1) * 2, rank = cp.teams.slice().sort((a, b) => S.clubs[b].str - S.clubs[a].str).indexOf(c.id) + 1;
  const T = [], top = rank <= Math.ceil(n * 0.3), low = rank > Math.ceil(n * 0.7);
  if (c.tier <= 4) T.push({ k: 'giovani', t: 'Far giocare i giovani: almeno 3 under 21 con 10 presenze', goal: 3 });
  if ((S.cups && S.cups.list || []).some(x => x.teams.includes(c.id))) T.push({ k: 'coppa', t: `Coppa: superare almeno ${top ? 3 : 1} ${top ? 'turni' : 'turno'}`, goal: top ? 3 : 1 });
  T.push(top ? { k: 'gol', t: `Segnare almeno ${Math.round(gms * 1.7)} gol in campionato`, goal: Math.round(gms * 1.7) } : { k: 'gs', t: `Subire meno di ${Math.round(gms * (low ? 1.55 : 1.3))} gol in campionato`, goal: Math.round(gms * (low ? 1.55 : 1.3)) });
  if (cp.teams.some(id => id !== c.id && typeof rivLevel === 'function' && rivLevel(c, club(id)) >= 2)) T.push({ k: 'derby', t: 'Non perdere i derby e le sfide con le rivali', goal: 0 });
  if (w === 'exec' && S.exec.job && S.exec.job.role === 'pres') T.push({ k: 'conti', t: c.tier === 0 && low ? 'I conti prima di tutto: niente debiti (se si scende, c\'è il paracadute)' : 'Chiudere la stagione senza perdere soldi', goal: 0, cash0: P_() ? P_().cash : 0 });
  const team = shuffle(T).slice(0, 2), me = [];
  if (w === 'player' && S.player.status === 'senior') { const r = S.player.ruolo, er = typeof expectedRole === 'function' ? expectedRole(c.id, 'senior') : { k: 1 }, st = er && er.k >= 2;
    if (r === 'A') me.push({ k: 'pgol', t: `Segnare almeno ${st ? Math.round(gms * 0.3) : Math.round(gms * 0.15)} gol`, goal: st ? Math.round(gms * 0.3) : Math.round(gms * 0.15) });
    else if (r === 'C') me.push(R() < 0.5 ? { k: 'pass', t: `Fare almeno ${st ? 7 : 4} assist`, goal: st ? 7 : 4 } : { k: 'ppres', t: `Giocare almeno ${Math.round(gms * (st ? 0.7 : 0.45))} partite`, goal: Math.round(gms * (st ? 0.7 : 0.45)) });
    else me.push(R() < 0.5 ? { k: 'ppres', t: `Giocare almeno ${Math.round(gms * (st ? 0.7 : 0.45))} partite`, goal: Math.round(gms * (st ? 0.7 : 0.45)) } : { k: 'pvoto', t: 'Media voto almeno 6,3', goal: 6.3 }); }
  if (w === 'coach' && S.coach.job && S.coach.job.team === 'S' && S.coach.job.role === 'capo') me.push({ k: 'cgiov', t: 'Lanciare almeno 2 under 21 con 10 presenze', goal: 2 });
  S.obj = { s: S.season, cid: c.id, comp: cp.id, team, me };
  if (team.length || me.length) addMsg('Società — ' + c.name, 'Gli obiettivi della stagione', `Oltre alla classifica, la società chiede:\n${team.map(o => '• ' + o.t).join('\n')}${me.length ? '\n\nA te, personalmente:\n' + me.map(o => '• ' + o.t).join('\n') : ''}\n\nA fine stagione si fanno i conti.`);
}
function objProg(o) {
  const z = objMine(); if (!z) return [0, false]; const cid = z.cid, cp = compById(z.comp), row = cp && cp.table[cid], ss = S.ss || {};
  switch (o.k) {
    case 'giovani': { const v = objU21(cid); return [v, v >= o.goal]; }
    case 'cgiov': { const v = objU21(cid); return [v, v >= o.goal]; }
    case 'coppa': { const v = objCupWins(cid); return [v, v >= o.goal]; }
    case 'gol': return [row ? row.gf : 0, row && row.gf >= o.goal];
    case 'gs': return [row ? row.gs : 0, row && row.gs < o.goal];
    case 'derby': { const r = objDerby(cid); return [`${r.v}V ${r.n}N ${r.p}P`, r.p === 0]; }
    case 'conti': { const p = typeof P_ === 'function' ? P_() : null; const d = p ? p.cash - o.cash0 : 0; return [eur(Math.round(d)), d >= 0]; }
    case 'pgol': return [ss.gol || 0, (ss.gol || 0) >= o.goal];
    case 'pass': return [ss.ass || 0, (ss.ass || 0) >= o.goal];
    case 'ppres': return [ss.pres || 0, (ss.pres || 0) >= o.goal];
    case 'pvoto': { const v = ss.voti && ss.voti.length ? ss.voti.reduce((a, b) => a + b, 0) / ss.voti.length : 0; return [v ? v.toFixed(2).replace('.', ',') : '—', v >= o.goal]; }
  }
  return [0, false];
}
function objEnd() {
  const z = objMine(); if (!z || z.done) return; z.done = 1; const w = socWho(), c = club(z.cid), all = z.team.concat(z.me); if (!all.length) return;
  const res = all.map(o => [o, objProg(o)]), ok = res.filter(r => r[1][1]).length, okMe = z.me.filter(o => objProg(o)[1]).length;
  const d = (ok * 2 - (all.length - ok) * 1.5);
  if (w === 'player') { S.player.fid = clamp((S.player.fid || 50) + d, 0, 100); if (okMe && S.player.contract && S.player.contract.salary) { const b = Math.round(S.player.contract.salary * 0.06 * okMe / 100) * 100; S.player.money += b; } }
  else if (w === 'coach' && S.coach.board) { S.coach.board.conf = clamp(S.coach.board.conf + d, 0, 100); S.coach.rep = clamp(S.coach.rep + ok * 0.5, 0, 100); }
  else if (S.exec && S.exec.board) { S.exec.board.conf = clamp(S.exec.board.conf + d, 0, 100); S.exec.rep = clamp(S.exec.rep + ok * 0.4, 0, 100); }
  addMsg('Società — ' + c.name, `Obiettivi: ${ok} su ${all.length}`, res.map(([o, [v, done]]) => `${done ? '✅' : '❌'} ${o.t} (${v})`).join('\n') + (w === 'player' && okMe && S.player.contract ? `\n\nPremio per gli obiettivi personali: ${eur(Math.round(S.player.contract.salary * 0.06 * okMe / 100) * 100)}.` : '') + `\n\n${ok === all.length ? 'Tutto quello che chiedevamo. Grazie.' : ok ? 'Qualcosa di buono, qualcosa da migliorare.' : 'Non ci siamo.'}`);
}
// il paracadute: chi retrocede dalla Serie A incassa un aiuto (di più se ci stava da anni)
function objParacadute() {
  const z = objMyClub(); if (!z) return; const [c, cp] = z; if (c.tier !== 0) return; const tb = sortedTable(cp), pos = tb.findIndex(r => r.id === c.id) + 1; if (pos <= tb.length - 3) return;
  const yrs = (c.aYrs || 1), amt = yrs >= 3 ? 25e6 : yrs === 2 ? 15e6 : 10e6;
  if (S.mode === 'exec' && S.exec.job && S.exec.job.role === 'pres' && typeof P_ === 'function' && P_()) presBook('para', amt);
  addMsg('Lega', 'Il paracadute', `${c.name} retrocede in Serie B: arriva il paracadute di ${eur(amt)}, per non affondare i conti nella stagione in cadetteria.`);
}
{ const _aw2 = advanceWeek; advanceWeek = function () { const r = _aw2.apply(this, arguments); try { if (S.week === 2 && !objMine()) objStart(); if (S.week === END_WEEK + 1) { objEnd(); objParacadute(); } } catch (e) { } return r; }; }
function objHTML() {
  const z = objMine(); if (!z || z.done) return ''; const all = z.team.concat(z.me); if (!all.length) return '';
  return `<div class="dtile" style="grid-column:1/-1"><div class="dt-h">🎯 Obiettivi della società</div>${all.map(o => { const [v, ok] = objProg(o); return `<div class="ag-r"><span class="ag-d">${z.me.includes(o) ? 'Tuo' : 'Squadra'}</span><span>${ok ? '✅' : '⏳'} ${esc(o.t)} <span class="mute">· ora ${esc(String(v))}</span></span></div>`; }).join('')}</div>`;
}

/* ================= V.0.58.1 — la società chiede ai senatori cosa pensano dell'allenatore =================
   Succede, anche se non è bello: quando la squadra è in crisi il presidente parla con il capitano e i giocatori più
   rappresentativi, e la loro risposta pesa sull'esonero. Da calciatore sei tu a rispondere (se sei capitano, vice o un
   senatore); da allenatore lo scopri dopo; da dirigente puoi chiederlo tu. */
function capSenior() { const p = S.player; return p && p.status === 'senior' && (p.captain || p.vice || ((p.sp || 50) >= 62 && ageNow() >= 28) || (p.rep || 0) >= 70); }
if (typeof EVENTS !== 'undefined') EVENTS.push(
  { k: 'cap_mister', from: c => 'Presidente — ' + c.club, when: () => false, t: 'Il presidente vuole parlarti', def: 2,
    b: () => `Ti chiama il presidente, a porte chiuse: «Siamo in fondo alla classifica. Tu ${S.player.captain ? 'sei il capitano' : 'sei uno dei più rappresentativi'}: con ${misterName()} lo spogliatoio è ancora vivo? Dimmi la verità.»`,
    o: [['«Siamo con lui: la colpa è nostra, non sua»', () => { S.capAsk = { s: S.season, v: 'dif', w: bondNow() }; return { morale: 1, _r: 'Il presidente annuisce. «Va bene. Ma servono punti, subito.»' }; }],
        ['«Non ci capiamo più: serve una scossa»', () => { S.capAsk = { s: S.season, v: 'cri', w: bondNow() }; return { _r: 'Il presidente prende nota. Lo saprà qualcuno, prima o poi.' }; }],
        ['«Non tocca a me giudicare l\'allenatore»', () => { S.capAsk = { s: S.season, v: 'neu', w: bondNow() }; return { _r: '«Rispetto la risposta.» Sei rimasto fuori dalla mischia.' }; }]] }
);
{ const _ms = misterSacking; misterSacking = function () {
  const p = S.player, c = myClub(); if (!c || !(p.status === 'senior' || p.callUp)) return;
  const t = sortedTable(compOfClub(c.id)), pos = t.findIndex(r => r.id === c.id) + 1, crisis = pos > t.length - Math.ceil(t.length / 4) && S.week > 8;
  if (!crisis) return _ms.apply(this, arguments);
  const A = S.capAsk && S.capAsk.s === S.season ? S.capAsk : null;
  if (!A && capSenior()) { const ev = EVENTS.find(e => e.k === 'cap_mister'); if (ev && !S.msgs.some(m => m.ev === 'cap_mister' && m.state === 'open')) { spawnEvent(ev, {}); return; } }
  const before = misterName();
  if (A && A.v === 'dif' && R() < 0.7) { if (!A.told && R() < 0.15) { A.told = 1; p.fid = clamp(p.fid + 6, 0, 100); addMsg('Mister ' + before, 'Grazie', '«Ho saputo cosa hai detto al presidente. Non lo dimentico.»'); } return; }
  _ms.apply(this, arguments); if (A && A.v === 'cri') _ms.apply(this, arguments);
  const after = misterName();
  if (A && after === before && A.v === 'cri' && !A.told && R() < 0.4) { A.told = 1; p.fid = clamp(p.fid - 10, 0, 100); if (typeof spAdd === 'function') spAdd(-3); addMsg('Mister ' + before, 'Lo so', '«So cosa hai detto al presidente. Lo spogliatoio è una casa di vetro.» Da oggi qualcosa si è rotto.'); }
  if (A && after !== before) { if (A.v === 'dif' && typeof spAdd === 'function') spAdd(3); if (A.v === 'cri' && typeof socAdd === 'function' && R() < 0.4) socAdd('stampa', 'Indiscrezioni', `Dietro l'esonero di ${before}, dicono, anche il parere dei senatori. Tra loro ${S.player.cognome}?`, { l: rint(100, 900) }); }
}; }
// allenatore: prima di esonerarti, la società sente il gruppo
{ const _sk = sacked; sacked = function () {
  const co = C_(), t = co.team, c = club(co.job.clubId);
  if (co.cons !== S.season && t) { co.cons = S.season; const sup = (t.morale || 50) + (co.attrs && co.attrs.mot ? (co.attrs.mot - 10) * 2 : 0) + (R() - 0.5) * 20;
    const cap = t.roster && t.roster.slice().sort((a, b) => (b.eta || 25) - (a.eta || 25) || b.ovr - a.ovr)[0];
    if (sup >= 55) { co.board.conf = (typeof figSackAt === 'function' ? figSackAt(co.job.clubId) : 12) + 10; addMsg('Presidente — ' + c.name, 'Ultima chiamata', `Ho parlato con ${cap ? cap.nome + ' ' + cap.cognome : 'il capitano'} e con i senatori: lo spogliatoio è con te. Ti do ancora qualche partita. Non sprecarla.`); return; }
    addMsg('Presidente — ' + c.name, 'Ho sentito il gruppo', `Ho parlato con ${cap ? cap.nome + ' ' + cap.cognome : 'il capitano'} e con i senatori. Il gruppo non ti segue più.`); }
  return _sk.apply(this, arguments); }; }

/* ================= V.0.59.1 — provano a farti cambiare idea =================
   Quando annunci il ritiro o accetti di andare via, chi ti vuole bene (la società, il capitano, la curva) prova a
   trattenerti. Una volta per decisione: se insisti, si fa come hai deciso. */
function stayWeight() {
  const p = S.player; if (!p || p.status !== 'senior' || !p.clubId && p.clubId !== 0) return 0;
  const cur = SOC().cur || 50, sp = p.sp == null ? 50 : p.sp;
  let w = (p.captain ? 25 : p.vice ? 12 : 0) + Math.max(0, cur - 55) + Math.max(0, sp - 60) * 0.6 + Math.max(0, (p.rep || 0) - 40) * 0.4 + Math.max(0, (p.fid || 50) - 65) * 0.4;
  return w;
}
function stayWho() { const c = myClub(); return 'Presidente — ' + (c ? c.name : ''); }
if (typeof EVENTS !== 'undefined') EVENTS.push(
  { k: 'stay_ret', from: () => stayWho(), when: () => false, t: 'Non te ne andare', def: 0,
    b: () => { const cur = SOC().cur || 50; return `La notizia del tuo ritiro è arrivata in sede prima di te. Ti chiama il presidente: «Ripensaci. Ti offro un'altra stagione alle stesse condizioni, e decidi tu quanto giocare.»${S.player.captain ? ' Il vice capitano ti scrive: «Senza di te lo spogliatoio non è lo stesso.»' : ''}${cur >= 65 ? ' Sotto casa, uno striscione della curva: «NON È ANCORA ORA».' : ''}`; },
    o: [['Mi ritiro lo stesso: è la mia decisione', () => { S.stayDone = S.season; S.retNow = 1; retire('scelta'); return { _r: 'Il presidente non insiste. «Allora facciamo una festa come si deve.»' }; }],
        ['Va bene: un\'ultima stagione', () => { const p = S.player; S.stayDone = S.season; if (p.contract) p.contract.years = Math.max(p.contract.years, 1) + (S.week > END_WEEK ? 0 : 1); p.morale = clamp(p.morale + 6, 0, 100); if (typeof socCur === 'function') socCur(6); p.retEnd = S.season + 1; return { _r: 'Firmi per un\'ultima stagione: a fine anno sarà davvero l\'ultima partita.' }; }],
        ['Finisco la stagione e poi smetto', () => { S.stayDone = S.season; S.player.retEnd = S.season + (S.week > END_WEEK ? 1 : 0); if (typeof socCur === 'function') socCur(3); return { _r: 'Lo annunci: giocherai fino all\'ultima giornata. Ogni partita da qui sarà un saluto.' }; }]] },
  { k: 'stay_go', from: () => stayWho(), when: () => false, t: 'Resta con noi', def: 0,
    b: (c, d) => { const x = club(d.to); const cur = SOC().cur || 50; return `Hai detto sì a ${x ? x.name : 'un\'altra società'}, ma qui non l'hanno presa bene. Il presidente ti chiama: «Ti adeguo il contratto: ${eur(d.sal)} a stagione e un anno in più. Resta.»${S.player.captain ? ' Il gruppo ti chiede di non lasciarli a metà del lavoro.' : ''}${cur >= 65 ? ' Davanti al centro sportivo i tifosi ti aspettano: «La maglia non si lascia».' : ''}`; },
    o: [['Vado lo stesso', (c, m) => { S.stayGo = m.data.mid; acceptOffer(m.data.mid); if (typeof socCur === 'function') socCur(-6); return { _r: 'Hai scelto di andare. Qualcuno non te lo perdonerà subito.' }; }],
        ['Resto con l\'adeguamento', (c, m) => { const p = S.player, o = S.msgs.find(z => z.id === m.data.mid); if (o && o.state === 'open') { o.state = 'declined'; o.res = 'Hai scelto di restare.'; } if (p.contract) { p.contract.salary = m.data.sal; p.contract.years += 1; } if (typeof socCur === 'function') socCur(5); p.fid = clamp(p.fid + 4, 0, 100); return { _r: 'Resti, con il contratto adeguato. Il presidente: «Hai fatto la scelta giusta.»' }; }],
        ['Resto senza chiedere niente', (c, m) => { const p = S.player, o = S.msgs.find(z => z.id === m.data.mid); if (o && o.state === 'open') { o.state = 'declined'; o.res = 'Hai scelto di restare.'; } if (typeof socCur === 'function') socCur(10); if (typeof spAdd === 'function') spAdd(6); p.fid = clamp(p.fid + 6, 0, 100); p.rep = clamp((p.rep || 0) + 1, 0, 100); return { _r: 'Resti, alle condizioni di prima. La curva canta il tuo nome alla partita dopo.' }; }]] },
  { k: 'stay_coach', from: () => { const co = C_(), c = club(co.job.clubId); return 'Presidente — ' + c.name; }, when: () => false, t: 'Non ci lasciare', def: 0,
    b: (c, d) => { const x = club(d.to); return `Il presidente ha saputo che vuoi andare a ${x ? x.name : 'un\'altra squadra'}. «Il progetto è tuo. Ti alzo l'ingaggio a ${eur(d.sal)} e ti prolungo di un anno. Il gruppo è con te: resta.»`; },
    o: [['Vado lo stesso', (c, m) => { S.stayGo = m.data.mid; acceptOffer(m.data.mid); return { _r: 'Lasci la panchina. Il presidente ti stringe la mano, freddo.' }; }],
        ['Resto con l\'adeguamento', (c, m) => { const co = C_(), o = S.msgs.find(z => z.id === m.data.mid); if (o && o.state === 'open') { o.state = 'declined'; o.res = 'Hai scelto di restare.'; } if (co.job) { co.job.salary = m.data.sal; co.job.years += 1; } if (co.board) co.board.conf = clamp(co.board.conf + 6, 0, 100); return { _r: 'Resti. Il presidente lo annuncia in conferenza stampa.' }; }]] }
);
{ const _rt = retire; retire = function (reason) {
  const p = S.player;
  if (reason === 'scelta' && !S.retNow && p && p.status === 'senior' && S.stayDone !== S.season && p.retEnd == null && stayWeight() >= 18 && R() < 0.8 && !S.msgs.some(m => m.ev === 'stay_ret' && m.state === 'open')) {
    const ev = EVENTS.find(e => e.k === 'stay_ret'); spawnEvent(ev, {}); if (typeof toast === 'function') toast('Prima di chiudere, qualcuno vuole parlarti: guarda la Posta'); return;
  }
  S.retNow = 0; return _rt.apply(this, arguments);
}; }
{ const _ao = acceptOffer; acceptOffer = function (id) {
  const m = S.msgs.find(x => x.id === id), p = S.player;
  if (m && m.state === 'open' && S.stayGo !== id) {
    if (m.type === 'offer' && m.offer && m.offer.kind === 'senior' && !m.offer.renew && !m.offer.pz && p.status === 'senior' && m.offer.clubId !== p.clubId && !p.loan && stayWeight() >= 22 && R() < 0.6) {
      const sal = Math.round(Math.max(p.contract ? p.contract.salary : 0, m.offer.salary || 0) * 1.1 / 1000) * 1000;
      spawnEvent(EVENTS.find(e => e.k === 'stay_go'), { mid: id, to: m.offer.clubId, sal }); m.exp = Math.max(m.exp || 0, S.week + 1);
      if (typeof toast === 'function') toast('La tua società prova a trattenerti: guarda la Posta'); return;
    }
    const co = typeof C_ === 'function' && S.mode === 'coach' ? C_() : null;
    if (m.type === 'joboffer' && co && co.job && co.job.role === 'capo' && co.board && co.board.conf >= 62 && R() < 0.6) {
      const sal = Math.round(Math.max(co.job.salary, (m.offer && m.offer.salary) || 0) * 1.12 / 1000) * 1000;
      spawnEvent(EVENTS.find(e => e.k === 'stay_coach'), { mid: id, to: m.offer ? m.offer.clubId : null, sal }); m.exp = Math.max(m.exp || 0, S.week + 1);
      if (typeof toast === 'function') toast('Il presidente prova a trattenerti: guarda la Posta'); return;
    }
  }
  S.stayGo = null; return _ao.apply(this, arguments);
}; }
// il ritiro rimandato a fine stagione: dopo l'ultima giornata
{ const _aw2 = advanceWeek; advanceWeek = function () {
  const r = _aw2.apply(this, arguments), p = S.player;
  if (p && p.status === 'senior' && p.retEnd != null && p.retEnd <= S.season && S.week === END_WEEK + 1) { p.retEnd = null; S.retNow = 1; addMsg(stayWho(), 'L\'ultima partita', 'Era l\'ultima. Lo stadio in piedi, i compagni in cerchio a centrocampo. Adesso puoi chiudere davvero.'); retire('scelta'); }
  return r; }; }

/* ================= V.0.59.2 — interazioni legate al momento =================
   Quando la squadra perde tre partite di fila o ne vince quattro, succede qualcosa: la riunione di spogliatoio,
   gli elogi, chi a casa ti tira su, lo staff che propone. Calciatore e allenatore. */
function ctxRun() {
  const L = (S.myRes || []).filter(r => r.gf != null && r.ga != null).map((r, i) => [r, i]).sort((a, b) => (a[0].season - b[0].season) || (a[0].week - b[0].week) || (a[1] - b[1])).map(x => x[0]); let w = 0, l = 0;
  for (let i = L.length - 1; i >= 0; i--) { const r = L[i]; if (r.gf > r.ga && !l) w++; else if (r.gf < r.ga && !w) l++; else break; }
  return { w, l, last: L[L.length - 1] };
}
function ctxWho() { return S.mode === 'coach' && S.coach && S.coach.job && S.coach.job.role === 'capo' && S.coach.team ? 'coach' : S.mode !== 'coach' && S.mode !== 'exec' && S.mode !== 'pres' && S.player && S.player.status === 'senior' ? 'player' : null; }
function ctxCo(f) { const co = C_(), t = co.team; if (t) { if (f.mor) t.morale = clamp(t.morale + f.mor, 10, 100); if (f.int) t.intesa = clamp(t.intesa + f.int, 0, 100); if (f.forma) t.forma = clamp(t.forma + f.forma, 30, 100); } if (f.conf && co.board) co.board.conf = clamp(co.board.conf + f.conf, 0, 100); }
function ctxSer(d) { if (typeof V === 'function' && S.vita) { const v = V(); v.ser = clamp(v.ser + d, 0, 100); } }
function ctxPartner() { const v = S.vita; return v && v.partner && v.partner.n ? v.partner.n : null; }
if (typeof EVENTS !== 'undefined') EVENTS.push(
  // calciatore
  { k: 'cx_riunione', from: c => 'Spogliatoio — ' + c.clubName, when: () => false, t: 'Riunione tra giocatori', def: 1,
    b: () => `Tre sconfitte di fila. Dopo l'allenamento ${S.player.captain ? 'hai chiamato tu' : 'il capitano ha chiamato'} tutti nello spogliatoio, senza il mister. Facce lunghe, qualcuno guarda il telefono.`,
    o: [['Parli tu: «Ognuno si prenda le sue colpe, io per primo»', () => (S.player.sp || 50) >= 50 || S.player.captain ? { sp: 5, morale: 4, _r: 'Il silenzio, poi gli applausi. Domenica si vede una squadra diversa.' } : { sp: -2, _r: 'Qualcuno alza gli occhi al cielo: non sei ancora uno da discorsi.' }],
        ['Ascolti e dici la tua quando tocca a te', () => ({ sp: 2, morale: 2, _r: 'Esce fuori che la preparazione pesa e che serve più grinta. Ci si guarda in faccia.' })],
        ['Proponi una cena tutti insieme, stasera', () => ({ sp: 4, morale: 3, money: -60, _r: 'Pizza e tavolata: si ride per la prima volta da settimane.' })],
        ['«Il problema è il mister»', () => ({ sp: -3, fid: -8, _r: 'Il mister lo viene a sapere il giorno dopo. Lo spogliatoio si spacca.' })]] },
  { k: 'cx_elogi', from: c => 'Mister ' + c.coach, when: () => false, t: 'Il mister davanti a tutti', def: 0,
    b: () => `Quattro vittorie di fila. Prima della seduta il mister ferma il gruppo: «Questa è la squadra che volevo.» Poi guarda te${(S.ss && S.ss.gol >= 3) ? ': «e i tuoi gol pesano».' : ': «anche tu ci stai mettendo del tuo».'}`,
    o: [['«Merito del gruppo, mister»', () => ({ sp: 4, fid: 3, _r: 'I compagni annuiscono. Si respira bene.' })],
        ['«Possiamo puntare più in alto»', () => ({ morale: 4, fid: 2, _r: 'Il mister sorride: «Un passo alla volta. Ma mi piace la fame.»' })],
        ['Non dici niente e ti alleni più forte', () => ({ cond: -2, attr: { det: 1 }, _r: 'Esempio silenzioso: il preparatore ti segna tra i migliori della settimana.' })]] },
  { k: 'cx_casa', from: () => ctxPartner() || 'Famiglia', when: () => false, t: 'A casa, dopo l\'ennesima sconfitta', def: 0,
    b: () => `${ctxPartner() ? ctxPartner() + ' ti trova sul divano al buio' : 'Tua madre ti chiama: ha visto il risultato'}. «Non sei solo tu a perdere. Parliamone, o pensiamo ad altro?»`,
    o: [['Ne parlate a lungo', () => { ctxSer(5); return { morale: 4, _r: 'Ti senti più leggero. Domani si riparte.' }; }],
        ['Una serata per non pensarci', () => { ctxSer(3); return { morale: 3, cond: -1, _r: 'Film, pizza, telefono spento.' }; }],
        ['«Lasciami stare»', () => { ctxSer(-4); return { morale: -1, _r: 'Ti chiudi. A casa il silenzio pesa quanto lo spogliatoio.' }; }]] },
  // allenatore
  { k: 'cx_co_crisi', from: () => 'Staff — ' + club(C_().job.clubId).name, when: () => false, t: 'Tre sconfitte: che si fa?', def: 1,
    b: () => `Tre sconfitte di fila. Il vice ti aspetta in ufficio con il preparatore: «Il gruppo è nervoso. Come la gestiamo questa settimana?»`,
    o: [['Riunione di spogliatoio: parlo io, chiaro', () => { const co = C_(), m = co.attrs && co.attrs.mot ? co.attrs.mot : 10; ctxCo(m >= 12 ? { mor: 8, int: 2 } : { mor: 2 }); return { _r: m >= 12 ? 'Il discorso arriva: i giocatori escono a testa alta.' : 'Ascoltano, ma non tutti ci credono.' }; }],
        ['Lascio parlare i senatori, senza di me', () => { ctxCo({ mor: 5, int: 3 }); return { _r: 'Si chiudono un\'ora nello spogliatoio. Il capitano poi viene a dirti: «Siamo con te.»' }; }],
        ['Ritiro di due giorni', () => { ctxCo({ mor: -2, int: 5, forma: 3, conf: 2 }); return { _r: 'Il presidente apprezza. Qualche giocatore meno: ma si lavora.' }; }],
        ['Giorno libero: staccano la testa', () => { ctxCo({ mor: 6, forma: -2, conf: -2 }); return { _r: 'Tornano più sereni. In società qualcuno storce il naso.' }; }]] },
  { k: 'cx_co_serie', from: () => 'Staff — ' + club(C_().job.clubId).name, when: () => false, t: 'Quattro vittorie di fila', def: 0,
    b: () => `Quattro vittorie di fila. Lo staff ti chiede come vuoi gestire il momento: i giornali parlano già di voi.`,
    o: [['Elogi pubblici alla squadra', () => { ctxCo({ mor: 5 }); return { _r: 'I giocatori leggono i giornali: morale alle stelle.' }; }],
        ['Tenere alta la guardia: «non abbiamo fatto niente»', () => { ctxCo({ mor: 1, int: 3 }); return { _r: 'Niente cali di tensione: si lavora come prima.' }; }],
        ['Premiare chi gioca meno con un\'occasione', () => { ctxCo({ mor: 3, int: 1 }); const co = C_(); if (co.team && co.team.roster) co.team.roster.filter(x => (x.mood || 50) < 50).slice(0, 3).forEach(x => x.mood = clamp((x.mood || 50) + 12, 0, 100)); return { _r: 'Le riserve si sentono parte del gruppo.' }; }]] }
);
function ctxWeek() {
  const who = ctxWho(); if (!who || S.week < 3 || S.week > END_WEEK) return;
  const r = ctxRun(); if (!r.last || r.last.season !== S.season || r.last.week < S.week - 1) return;
  S.ctxL = S.ctxL || {};
  const can = k => (S.ctxL[k] || -99) < S.season * 52 + S.week - 6 && !S.msgs.some(m => m.ev === k && m.state === 'open');
  const go = k => { const ev = EVENTS.find(e => e.k === k); if (ev && spawnEvent(ev, {})) S.ctxL[k] = S.season * 52 + S.week; };
  if (who === 'player') {
    if (r.l >= 3 && can('cx_riunione')) go('cx_riunione');
    else if (r.l >= 3 && can('cx_casa') && R() < 0.5) go('cx_casa');
    else if (r.w >= 4 && can('cx_elogi') && (S.myRes || []).slice(-6).some(x => x.played)) go('cx_elogi');
  } else {
    if (r.l >= 3 && can('cx_co_crisi')) go('cx_co_crisi');
    else if (r.l >= 4 && can('cx_casa') && R() < 0.5 && S.vita) go('cx_casa');
    else if (r.w >= 4 && can('cx_co_serie')) go('cx_co_serie');
  }
}
{ const _aw3 = advanceWeek; advanceWeek = function () { const r = _aw3.apply(this, arguments); try { ctxWeek(); } catch (e) { console.error(e); } return r; }; }

/* V.0.60.1 — il procuratore ti segue anche dopo: da calciatore ad allenatore o dirigente, e tra panchina e scrivania */
function agCarry(to) {
  if (!to || to.agent) return;
  const src = [S.player && S.player.agent && S.player.agent !== true ? S.player.agent : null, S.coach && S.coach !== to ? S.coach.agent : null, S.exec && S.exec !== to ? S.exec.agent : null].find(Boolean);
  if (!src) return;
  to.agent = Object.assign({}, src); delete to.mand;
  addMsg('Il tuo procuratore', src.n + ' ti segue anche adesso', `«Abbiamo fatto tanta strada insieme: non ti lascio adesso.» ${src.n} continua a curare i tuoi interessi nel nuovo capitolo, alle stesse condizioni. Puoi sempre cambiarlo dalla pagina Lavoro.`);
}
{ const _ic = initCoach; initCoach = function () { const r = _ic.apply(this, arguments); try { agCarry(S.coach); } catch (e) { } return r; }; }
{ const _ie = initExec; initExec = function () { const r = _ie.apply(this, arguments); try { agCarry(S.exec); } catch (e) { } return r; }; }

/* ================= V.0.61.0 — Senza panchina né scrivania: studiare, guardare, farsi vedere =================
   Da allenatore o dirigente senza incarico: uno stage da un collega importante (si impara e si allacciano rapporti),
   vedere partite e allenamenti (occhio e contatti: chi ti ha visto in tribuna si ricorda di te), le ospitate in tv
   e, se vai bene, il contratto da opinionista fisso. */
function idleWho() { if (S.mode === 'coach' && S.coach && !S.coach.job && !S.coach.ct) return 'coach'; if (S.mode === 'exec' && S.exec && !S.exec.job) return 'exec'; return null; }
function IDL() { return S.idle || (S.idle = { st: null, seen: {}, tv: 0, tvOk: 0, op: null, cd: {}, log: [] }); }
function idleH() { return idleWho() === 'coach' ? S.coach : S.exec; }
function idleLog(t) { const I = IDL(); I.log.unshift({ s: S.season, w: S.week, t }); I.log = I.log.slice(0, 8); }
function idleHosts() {
  const I = IDL(), who = idleWho(); if (I.hc && I.hc.s === S.season && I.hc.m === Math.floor(S.week / 6) && I.hc.who === who) return I.hc.l;
  const top = S.clubs.filter(c => c.tier <= 1 && !c.b2 && (c.nat ? /1/.test(String(c.lg || '')) || c.tier === 0 : true)).sort((a, b) => b.str - a.str).slice(0, 80);
  const ita = S.clubs.filter(c => !c.nat && c.tier <= 1).sort((a, b) => b.str - a.str).slice(0, 30), est = top.filter(c => c.nat);
  const L = []; for (let k = 0; k < 40 && L.length < 4; k++) { const c = pick(L.length < 2 || !est.length ? ita : est); if (L.some(x => x.cid === c.id)) continue;
    const z = who === 'coach' && typeof coachOfClub === 'function' && DB ? coachOfClub(c.id, 'S') : null;
    const n = who === 'coach' ? (z ? z.name : c.coach || 'il mister') : (typeof figName === 'function' ? figName(c.id, 'ds') : 'il direttore sportivo');
    L.push({ cid: c.id, n, sty: z ? z.style : pick(['tat', 'tec', 'fis']), db: z ? z.id : null, km: typeof vitaKm === 'function' ? vitaKm(c.id) : 300 }); }
  I.hc = { s: S.season, m: Math.floor(S.week / 6), who, l: L }; return L;
}
const IDLE_STY = { tat: 'tattico', tec: 'tecnico', fis: 'atletico' };
function idleStageCost(h) { return h.km >= 1500 ? 2600 : h.km > 150 ? 1500 : 500; }
function idleStage(i) {
  const who = idleWho(), I = IDL(), h = idleHosts()[i]; if (!who || !h) return ''; if (I.st) return 'Sei già in stage';
  if (I.cd.st && bondNow() - I.cd.st < 10) return 'Hai appena fatto uno stage: aspetta qualche settimana';
  const cost = idleStageCost(h); if ((S.player.money || 0) < cost) return 'Non hai abbastanza soldi per viaggio e alloggio';
  const c = club(h.cid), ok = R() < 0.55 + (idleH().rep || 0) / 200 + (c.nat ? -0.1 : 0);
  I.cd.st = bondNow(); if (!ok) { addMsg(who === 'coach' ? 'Mister ' + h.n : 'DS ' + h.n, 'Stage: per ora no', `«Grazie per l'interesse, ma in questo periodo non possiamo avere nessuno al seguito. Riprova più avanti.»`); return h.n + ' per ora non può'; }
  S.player.money -= cost; I.st = { cid: h.cid, n: h.n, sty: h.sty, db: h.db, w0: bondNow(), wk: 3 };
  addMsg(who === 'coach' ? 'Mister ' + h.n : 'DS ' + h.n, 'Stage: ti aspettiamo', `«Vieni pure: tre settimane con noi a ${c.city}. Riunioni, campo, video: guarda tutto e fai domande.» (viaggio e alloggio ${eur(cost)})`);
  return 'Stage da ' + h.n + ' (' + c.name + '): tre settimane';
}
function idleWatch(cid) {
  const who = idleWho(), I = IDL(), c = club(cid); if (!who || !c) return '';
  if (I.cd.wa && bondNow() - I.cd.wa < 1) return 'Questa settimana hai già visto una partita';
  const km = typeof vitaKm === 'function' ? vitaKm(cid) : 50, cost = km <= 60 ? 15 : km <= 150 ? 40 : 120;
  I.cd.wa = bondNow(); S.player.money = Math.max(0, S.player.money - cost); I.seen[cid] = (I.seen[cid] || 0) + 1;
  const h = idleH(); if (who === 'coach') { h.attrs.let = Math.min(20, h.attrs.let + 0.06); h.attrs.tat = Math.min(20, h.attrs.tat + 0.03); } else { h.attrs.val = Math.min(20, h.attrs.val + 0.06); h.attrs.ret = Math.min(20, h.attrs.ret + 0.03); }
  const t = pick([`In tribuna a vedere ${c.name}: prendi appunti su come esce dal pressing.`, `Allenamento a porte aperte di ${c.name}: ti fermi a parlare con il preparatore.`, `${c.name} in casa: al bar dello stadio ti riconoscono e ti salutano.`]);
  idleLog(t); return t + ` (${who === 'coach' ? 'lettura della partita' : 'valutazione'} un po' più fine${I.seen[cid] >= 2 ? '; in società iniziano a conoscerti' : ''})`;
}
function idleTv() {
  const who = idleWho(), I = IDL(), h = idleH(); if (!who) return '';
  if (I.op) return 'Sei già opinionista fisso: vai in onda ogni settimana';
  if (I.cd.tv && bondNow() - I.cd.tv < 3) return 'Ti hanno invitato da poco: aspetta qualche settimana';
  if ((h.rep || 0) < 12) return 'Ancora nessuna tv ti cerca: serve un po\' di nome';
  I.cd.tv = bondNow(); spawnEvent(EVENTS.find(e => e.k === 'idle_tv'), { rep: h.rep || 0 }); return 'Ti invitano in trasmissione: guarda la Posta';
}
function idleTvFee(rep) { return Math.round((150 + rep * rep * 0.6) / 50) * 50; }
function idleTvName() { const L = typeof pressFor === 'function' ? pressFor() : []; const t = L.find(x => /tv|TV|Calcio TV|Pallone/.test(x.n || x.name || '')); return (t && (t.n || t.name)) || pick(['Calcio TV', 'Pallone24', 'una tv locale', 'Rete Sport']); }
if (typeof EVENTS !== 'undefined') EVENTS.push(
  { k: 'idle_tv', from: () => idleTvName(), when: () => false, t: 'Ospite in studio', def: 0,
    b: (c, d) => `Domenica sera sei ospite in studio a commentare la giornata (gettone ${eur(idleTvFee(d.rep))}). Il conduttore ti avverte: «Si parlerà anche di un esonero che ha fatto discutere.» Che taglio dai?`,
    o: [['Analisi tecnica, lavagna e numeri', (c, m) => { const h = idleH(), I = IDL(); S.player.money += idleTvFee(m.data.rep); if (h) h.rep = clamp((h.rep || 0) + 0.8, 0, 100); I.tv++; I.tvOk++; idleLog('In tv: analisi tecnica apprezzata.'); return { _r: 'Puntuale e chiaro: in redazione ti fanno i complimenti. Qualche direttore sportivo prende nota.' }; }],
        ['Diretto: dici cosa pensi dell\'esonero', (c, m) => { const h = idleH(), I = IDL(); S.player.money += idleTvFee(m.data.rep); if (h) h.rep = clamp((h.rep || 0) + 1.2, 0, 100); I.tv++; if (R() < 0.6) I.tvOk++; if (typeof socAdd === 'function') socAdd('stampa', idleTvName(), 'Le parole in studio fanno discutere: c\'è chi applaude e chi no.', { l: rint(200, 2000) }); idleLog('In tv: parole forti sull\'esonero.'); return { _r: 'Fai discutere. Ascolti alti; qualche presidente non lo dimenticherà.' }; }],
        ['Prudente, senza schierarti', (c, m) => { const I = IDL(); S.player.money += idleTvFee(m.data.rep); I.tv++; idleLog('In tv: intervento prudente.'); return { _r: 'Tutto liscio. Forse fin troppo.' }; }]] },
  { k: 'idle_op', from: () => idleTvName(), when: () => false, t: 'Opinionista fisso?', def: 0,
    b: (c, d) => `La redazione ti propone un contratto da opinionista fisso fino a fine stagione: ogni domenica in studio, ${eur(d.fee)} a puntata. «Piaci al pubblico.» Se ti arriva una panchina o una scrivania, il contratto si chiude.`,
    o: [['Accetto', (c, m) => { IDL().op = { fee: m.data.fee, s: S.season, tv: m.data.tv }; idleLog('Opinionista fisso a ' + m.data.tv + '.'); return { _r: 'Ogni domenica in studio: il tuo nome gira, le società ti vedono.' }; }],
        ['No grazie, voglio tornare sul campo', () => ({ _r: 'Ringrazi e resti in attesa di una proposta di lavoro.' })]] }
);
function idleWeek() {
  const I = S.idle; if (!I) return; const who = idleWho(), h = who ? idleH() : null;
  if (I.op && (!who || S.week === END_WEEK + 1)) { addMsg(I.op.tv, 'Fine del contratto in tv', who ? 'La stagione è finita: ultima puntata, applausi in studio. Se ne riparla a settembre.' : 'Hai un nuovo incarico: ultima puntata in studio, con gli auguri di tutta la redazione.'); I.op = null; }
  if (I.st) { const st = I.st; if (!who) { I.st = null; } else {
    if (who === 'coach') { const k = ['tec', 'fis', 'tat'].includes(st.sty) ? st.sty : 'tat'; h.attrs[k] = Math.min(20, h.attrs[k] + 0.25); h.attrs.let = Math.min(20, h.attrs.let + 0.1); } else { h.attrs.val = Math.min(20, h.attrs.val + 0.2); h.attrs.tra = Math.min(20, h.attrs.tra + 0.15); }
    if (bondNow() - st.w0 >= st.wk) { I.st = null; h.rep = clamp((h.rep || 0) + 1, 0, 100); const c = club(st.cid);
      if (typeof bondSet === 'function') bondSet('stage' + st.cid, { n: st.n, t: who === 'coach' ? 'mister' : 'ds', c: st.cid }, 40);
      addMsg(who === 'coach' ? 'Mister ' + st.n : 'DS ' + st.n, 'Fine dello stage', `Tre settimane a ${c.city} con ${st.n}: ${who === 'coach' ? 'metodi di allenamento, riunioni tecniche, come si prepara una partita' : 'come si costruisce una rosa, le trattative, il rapporto con il mister'}. «Quando vuoi, la porta è aperta.»`);
      idleLog('Stage finito da ' + st.n + ' (' + c.name + ').');
      if (R() < 0.3) I.rec = { cid: st.cid, w: bondNow() + rint(3, 10), n: st.n }; } } }
  if (!who) return;
  if (I.rec && bondNow() >= I.rec.w) { const rec = I.rec; I.rec = null;
    if (who === 'coach') { const pool = (S.coach.vac || []).filter(v => qualified(v.clubId, v.team, v.role)); const v = pool.length ? pick(pool) : null; if (v) jobOffer(v.clubId, v.team, v.role, `${rec.n} ci ha parlato di te dopo lo stage: ci fidiamo del suo giudizio.`); }
    else { const pool = (S.exec.vac || []).filter(v => execReq(v.clubId, v.role).ok); const v = pool.length ? pick(pool) : null; if (v) execOffer(v.clubId, v.role, `${rec.n} ci ha parlato bene di te: vorremmo conoscerti.`); } }
  // chi ti ha visto in tribuna si ricorda di te
  const vac = who === 'coach' ? (S.coach.vac || []) : (S.exec.vac || []);
  for (const v of vac) { const n = I.seen[v.clubId] || 0; if (n >= 2 && R() < 0.04 * n && !(I.seenOff || {})[v.clubId]) { I.seenOff = I.seenOff || {}; I.seenOff[v.clubId] = S.season;
    if (who === 'coach' ? qualified(v.clubId, v.team, v.role) : execReq(v.clubId, v.role).ok) { if (who === 'coach') jobOffer(v.clubId, v.team, v.role, 'Ti abbiamo visto spesso in tribuna da noi: conosci la squadra. Ti va di parlarne?'); else execOffer(v.clubId, v.role, 'Ti abbiamo visto spesso al campo: conosci il nostro ambiente. Parliamone.'); break; } } }
  if (I.op && S.week >= 2 && S.week < END_WEEK) { S.player.money += I.op.fee; h.rep = clamp((h.rep || 0) + 0.12, 0, 100); }
  if (!I.op && I.tvOk >= 3 && !(I.opAsk && bondNow() - I.opAsk < 26) && S.week >= 2 && S.week < END_WEEK - 6 && R() < 0.25) { I.opAsk = bondNow(); spawnEvent(EVENTS.find(e => e.k === 'idle_op'), { fee: Math.round(idleTvFee(h.rep || 0) * 1.3 / 50) * 50, tv: idleTvName() }); }
}
{ const _aw4 = advanceWeek; advanceWeek = function () { const r = _aw4.apply(this, arguments); try { idleWeek(); } catch (e) { console.error(e); } return r; }; }
function idleHTML() {
  const who = idleWho(); if (!who) return ''; const I = IDL(), h = idleH(), H = idleHosts(), home = typeof jobHome === 'function' ? jobHome() : null;
  const near = S.clubs.filter(c => !c.nat && c.tier <= 6 && typeof vitaKm === 'function' && vitaKm(c.id) <= 150).sort((a, b) => a.tier - b.tier || b.str - a.str).slice(0, 12);
  const st = I.st ? club(I.st.cid) : null;
  return `<div class="card"><h3>Mentre aspetti ${who === 'coach' ? 'una panchina' : 'un incarico'}</h3>
   <p class="mute" style="font-size:.85rem;margin-top:0">Studiare da un collega, guardare partite e allenamenti, farsi vedere in tv: si impara, si allacciano rapporti e qualcuno si ricorda di te quando cerca ${who === 'coach' ? 'un allenatore' : 'un dirigente'}.</p>
   <b>Uno stage da ${who === 'coach' ? 'un allenatore' : 'un direttore sportivo'} importante</b> <span class="mute">(tre settimane)</span>
   ${st ? `<p>In corso da <b>${esc(I.st.n)}</b> (${esc(st.name)}): ancora ${Math.max(1, I.st.wk - (bondNow() - I.st.w0))} settimane.</p>` : `<table class="stack" style="margin-top:4px"><tr><th>Da chi</th><th>Società</th><th>Stile</th><th class="n">Costo</th><th></th></tr>${H.map((x, i) => { const c = club(x.cid); return `<tr><td><b>${esc(x.n)}</b></td><td>${esc(c.name)}<br><span class="mute" style="font-size:.78rem">${lgName(c)} · ${esc(c.city)}</span></td><td>${who === 'coach' ? esc(IDLE_STY[x.sty] || x.sty) : '—'}</td><td class="n">${eur(idleStageCost(x))}</td><td class="n"><button data-idst="${i}">Chiedi</button></td></tr>`; }).join('')}</table>`}
   <div style="margin-top:10px"><b>Vedere partite e allenamenti</b> <span class="mute">(una a settimana${home ? ', vicino a ' + esc(home.city || home.citta || '') : ''})</span></div>
   <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><select id="idWa" style="width:auto">${near.map(c => `<option value="${c.id}">${esc(c.name)} · ${esc(TIERS[Math.min(c.tier, TIERS.length - 1)].name)}${I.seen[c.id] ? ' · visto ' + I.seen[c.id] + ' volte' : ''}</option>`).join('')}</select><button id="bIdWa" ${I.cd.wa && bondNow() - I.cd.wa < 1 ? 'disabled' : ''}>Vado a vedere</button></div>
   <div style="margin-top:10px"><b>Televisione</b> ${I.op ? `<span class="pill gold">opinionista fisso · ${esc(I.op.tv)} · ${eur(I.op.fee)} a puntata</span>` : `<span class="mute">${I.tv ? I.tv + (I.tv > 1 ? ' ospitate' : ' ospitata') : 'nessuna ospitata ancora'}</span>`}</div>
   ${I.op ? '' : `<div class="row" style="margin-top:6px"><button id="bIdTv" ${(h.rep || 0) < 12 || (I.cd.tv && bondNow() - I.cd.tv < 3) ? 'disabled' : ''}>Proponiti come ospite in tv</button>${(h.rep || 0) < 12 ? '<span class="mute" style="font-size:.8rem;margin-left:8px">serve un po\' di nome</span>' : ''}</div>`}
   ${I.log.length ? `<p class="mute" style="font-size:.8rem;margin-top:10px">${I.log.slice(0, 4).map(x => esc(x.t)).join('<br>')}</p>` : ''}</div>`;
}
if (typeof document !== 'undefined') document.addEventListener('click', e => {
  const t = e.target && e.target.closest ? e.target.closest('[data-idst],#bIdWa,#bIdTv') : null; if (!t) return;
  let r = ''; if (t.dataset.idst != null) r = idleStage(+t.dataset.idst); else if (t.id === 'bIdWa') r = idleWatch(+document.getElementById('idWa').value); else r = idleTv();
  if (r) toast(r); saveLocal(); render();
});

/* ================= V.0.62.0 — Simpatie e antipatie che pesano davvero =================
   Ogni società ha un posto nel tuo cuore: la squadra del cuore e le sue rivali, le società dove sei stato bene (anni,
   trofei, un idolo) o male (esoneri, addii brutti), quelle che segni tu. Le persone sono i legami (Carriera → Legami):
   dove sono adesso conta. Effetti: le offerte lo dicono e firmare costa o rende in morale e serenità; le partite contro
   chi ti sta a cuore o antipatico ti caricano (o ti pesano); tornare da ex: applausi o fischi. */
function LK() { return S.likes || (S.likes = { c: {}, log: [], seen: {} }); }
let _lkName = null;
function lkByName(n) { if (!_lkName || _lkName.size !== S.clubs.length) { _lkName = new Map(); S.clubs.forEach(c => { if (!_lkName.has(c.name)) _lkName.set(c.name, c.id); }); } return _lkName.get(n); }
function lkHist() { const H = (S.hist || []).concat(S.coach && S.coach.hist || [], S.exec && S.exec.hist || []); return H; }
function lkWhy(cid) {
  const c = S.clubs[cid]; if (!c) return { v: 0, r: [] }; const r = []; let v = 0;
  const h = typeof cuoreClub === 'function' ? cuoreClub() : null;
  if (h && h.id === cid) { v += 70; r.push('la squadra del cuore'); }
  else if (h && typeof rivLevel === 'function' && c.parent == null && c.id !== h.parent && (c.city !== h.city || rivMain(c) === c)) { const n = rivLevel(c, h); if (n >= 2) { v -= n >= 3 ? 50 : 30; r.push(n >= 3 ? 'la nemica di sempre della tua squadra del cuore' : 'una rivale della tua squadra del cuore'); } }
  const rows = lkHist().filter(x => x.clubId === cid); if (rows.length) { const yrs = new Set(rows.map(x => x.stagione)).size; v += Math.min(30, yrs * 6); r.push(yrs + (yrs > 1 ? ' stagioni' : ' stagione') + ' insieme');
    if (rows.some(x => /Esonerat/.test(x.note || ''))) { v -= 25; r.push('ti hanno esonerato'); }
    if (rows.some(x => /Licenziat|cacciat|non confermat/i.test(x.note || ''))) { v -= 12; r.push('non ti hanno confermato'); } }
  if (typeof idolBonus === 'function' && idolBonus(cid) >= 1.5) { v += 15; r.push('eri un idolo'); }
  const B = typeof bonds === 'function' ? Object.values(bonds()) : []; B.forEach(b => { const now = lkBondClub(b); if (now === cid && Math.abs(b.v) >= 35) { v += b.v > 0 ? 8 : -10; r.push((b.v > 0 ? 'c\'è ' : 'c\'è ') + b.n + (b.v > 0 ? ', con cui stai bene' : ', con cui è finita male')); } });
  const L = LK().c[cid]; if (L) { v += L.v; if (L.r) r.push(L.r); }
  return { v: clamp(Math.round(v), -100, 100), r };
}
function lkBondClub(b) { try { if (b.db != null && DB && DB.pl[b.db]) return DB.pl[b.db].cl; if (b.co != null && DB && DB.co[b.co]) return DB.co[b.co].cl; if (b.t === 'pres' || b.t === 'ds') return b.c; } catch (e) { } return null; }
function lkOf(cid) { return lkWhy(cid).v; }
function lkAdd(cid, d, r) { const L = LK(); const x = L.c[cid] || (L.c[cid] = { v: 0 }); x.v = clamp(x.v + d, -60, 60); if (r) x.r = r; L.log.unshift({ s: S.season, w: S.week, cid, d, r }); L.log = L.log.slice(0, 20); }
function lkTag(v) { return v >= 60 ? 'nel cuore' : v >= 30 ? 'simpatica' : v <= -40 ? 'antipatica' : v <= -15 ? 'poco simpatica' : 'indifferente'; }
// le offerte lo dicono
{ const _am = addMsg; addMsg = function (from, title, body, extra) {
  try { const of = extra && extra.offer; if (of && of.clubId != null && ['offer', 'joboffer', 'execjob'].includes(extra.type) && !of.renew && typeof body === 'string') { const w = lkWhy(of.clubId);
    if (Math.abs(w.v) >= 25 && w.r.length) body += `\n\nPer te: ${S.clubs[of.clubId].name} è una società ${lkTag(w.v)} (${w.r.slice(0, 3).join('; ')}).`; } } catch (e) { }
  return _am.apply(this, arguments); }; }
// firmare: morale e serenità seguono il cuore
{ const _ao = acceptOffer; acceptOffer = function (id) {
  const m = S.msgs.find(x => x.id === id), cid = m && m.offer && m.state === 'open' && !m.offer.renew ? m.offer.clubId : null, v = cid != null ? lkOf(cid) : 0;
  const r = _ao.apply(this, arguments);
  if (cid != null && m.state === 'accepted' && Math.abs(v) >= 30) { const p = S.player, V0 = S.vita;
    if (S.mode === 'player' || !S.mode) p.morale = clamp(p.morale + (v > 0 ? 6 : -6), 0, 100); if (V0) V0.ser = clamp(V0.ser + (v > 0 ? 4 : -4), 0, 100);
    addMsg('Vita', v > 0 ? 'Una maglia che senti tua' : 'Una scelta che pesa', v > 0 ? `Firmare per ${S.clubs[cid].name} ti mette i brividi: ${lkWhy(cid).r[0] || 'ci tieni'}.` : `Hai firmato per ${S.clubs[cid].name}. Lo sai anche tu: non è mai stata la tua gente (${lkWhy(cid).r[0] || 'antipatia'}). Toccherà conquistarli, e conquistare te stesso.`); }
  return r; }; }
// le partite: contro chi ami o non sopporti
function lkWeek() {
  const L = (S.myRes || []).filter(r => r.season === S.season && r.week >= S.week - 1 && r.gf != null), M = LK(); if (!L.length) return;
  for (const rec of L) { const k = rec.season * 100 + rec.week + ':' + rec.opp; if (M.seen[k]) continue; M.seen[k] = 1; const cid = lkByName(rec.opp); if (cid == null) continue;
    const w = lkWhy(cid); if (Math.abs(w.v) < 35) continue; const res = rec.gf > rec.ga ? 'v' : rec.gf < rec.ga ? 'p' : 'n', p = S.player, co = S.mode === 'coach' && S.coach && S.coach.team ? S.coach.team : null;
    const exT = lkHist().some(x => x.clubId === cid);
    let t = '';
    if (w.v >= 35) { t = exT ? (res === 'v' ? `Contro ${rec.opp}, la tua ex: vinci, ma non esulti. Lo stadio ti applaude lo stesso.` : `Contro ${rec.opp}, la tua ex: a fine partita il giro di saluti, abbracci con i vecchi compagni.`) : `Contro ${rec.opp}, una squadra a cui sei legato: ${res === 'v' ? 'una vittoria che sa di strano' : res === 'p' ? 'perdere contro di loro fa meno male' : 'un pareggio che va bene a tutti'}.`;
      if (S.vita) S.vita.ser = clamp(S.vita.ser + 2, 0, 100); }
    else { t = res === 'v' ? `Battere ${rec.opp} ha un sapore speciale (${w.r[0] || 'non li sopporti'}). Te la godi.` : res === 'p' ? `Perdere proprio con ${rec.opp} (${w.r[0] || 'non li sopporti'}): una notte senza sonno.` : `Pari con ${rec.opp}: ti resta l'amaro in bocca.`;
      const d = res === 'v' ? 5 : res === 'p' ? -5 : -1; if (S.mode === 'player' || !S.mode) p.morale = clamp(p.morale + d, 0, 100); if (co) co.morale = clamp(co.morale + d * 0.6, 10, 100);
      if (exT && R() < 0.5) t += ' I tifosi di casa ti hanno fischiato per tutta la partita.'; }
    addMsg('Vita', 'Non è una partita come le altre', t);
  }
}
{ const _aw5 = advanceWeek; advanceWeek = function () { const r = _aw5.apply(this, arguments); try { lkWeek(); } catch (e) { console.error(e); } return r; }; }
// la scheda: chi ti sta a cuore e chi no
function lkList() { const ids = new Set(); const h = typeof cuoreId === 'function' ? cuoreId() : null; if (h != null) ids.add(h);
  lkHist().forEach(x => { if (x.clubId != null) ids.add(x.clubId); }); Object.keys(LK().c).forEach(k => ids.add(+k));
  const hc = h != null ? S.clubs[h] : null; if (hc && typeof rivLevel === 'function') S.clubs.forEach(c => { if (!c.nat && c.parent == null && c.tier <= 3 && c.id !== h && rivMain(c) === c && rivLevel(c, hc) >= 2) ids.add(c.id); });
  return [...ids].filter(id => S.clubs[id]).map(id => Object.assign({ id }, lkWhy(id))).filter(x => x.v !== 0).sort((a, b) => b.v - a.v); }
function lkHTML() {
  const L = lkList(), near = (typeof vitaClubNow === 'function' && vitaClubNow() != null) ? compOfClub(vitaClubNow()) : null;
  const opts = (near ? near.teams : []).filter(id => id !== vitaClubNow()).map(id => S.clubs[id]).filter(Boolean);
  return `<div class="card"><h3>Simpatie e antipatie</h3><p class="mute" style="font-size:.85rem;margin-top:0">Le società che ti stanno a cuore e quelle che non sopporti: pesano sulle offerte, su come vivi le partite contro di loro, su cosa provi a firmare. Le persone contano nei Legami: anche dove lavorano adesso.</p>
   ${L.length ? `<table class="nostack simp"><tr><th>Società</th><th>Per te</th><th>Perché</th><th></th></tr>${L.slice(0, 14).map(x => `<tr><td>${crest(S.clubs[x.id])} <b>${esc(S.clubs[x.id].name)}</b></td><td style="white-space:nowrap">${uiBar((x.v + 100) / 2, { w: 70 })} <span class="${x.v > 0 ? 'ok-t' : 'bad-t'}">${lkTag(x.v)}</span></td><td class="mute" style="font-size:.82rem">${esc(x.r.join('; '))}</td><td><button data-lk="${x.id}:8">+</button><button data-lk="${x.id}:-8">−</button></td></tr>`).join('')}</table>` : '<p class="mute">Ancora nessuna: le simpatie nascono con gli anni.</p>'}
   ${opts.length ? `<div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><select id="lkSel" style="width:auto">${opts.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select><button id="lkUp">Mi è simpatica</button><button id="lkDn">Non la sopporto</button></div>` : ''}</div>`;
}
if (typeof document !== 'undefined') document.addEventListener('click', e => {
  const t = e.target && e.target.closest ? e.target.closest('[data-lk],#lkUp,#lkDn') : null; if (!t) return;
  if (t.dataset.lk) { const [id, d] = t.dataset.lk.split(':').map(Number); lkAdd(id, d, d > 0 ? 'ti è simpatica' : 'non la sopporti'); }
  else { const id = +document.getElementById('lkSel').value; lkAdd(id, t.id === 'lkUp' ? 25 : -25, t.id === 'lkUp' ? 'ti è simpatica' : 'non la sopporti'); }
  saveLocal(); render();
});
{ const _bh = bondsHTML; bondsHTML = function () { return _bh.apply(this, arguments) + lkHTML().replace('<div class="card">', '<div class="card" style="grid-column:1/-1">'); }; }

/* ================= V.0.63.0 — Calcio a 5 e beach soccer =================
   Il calcio a 5 ha la sua piramide (Serie A 16, A2 2 gironi da 14, B 4 gironi da 12) con la stagione da settembre a
   maggio; il beach soccer d'estate (Serie A 16, Serie B 12; luglio e agosto). Da calciatore ci si passa con un'offerta:
   più probabile a fine carriera, quando le gambe non reggono più gli 11 contro 11 o se resti senza squadra. Nel calcio a 11
   risulti svincolato, quindi le offerte per tornare arrivano come sempre (accettandone una si torna). */
const FUT_LV = { c5: [['Serie A', 1, 16], ['Serie A2', 2, 14], ['Serie B', 4, 12]], bs: [['Serie A', 1, 16], ['Serie B', 1, 12]] };
const FUT_N = { c5: ['C5', 'Futsal', 'Calcio a 5', 'Futsal Club'], bs: ['Beach Soccer', 'Beach Team', 'Sabbia'] };
function FUT() { return S.fut || (S.fut = { s: S.season }); }
function futRef(k, li) {   // la forza di un livello: come quella di una categoria del calcio a 11 (per i giocatori che passano)
  const tier = (k === 'c5' ? [1, 3, 5] : [3, 5])[li], L = S.clubs.filter(c => !c.nat && c.tier === tier && c.str); return L.length ? L.reduce((a, c) => a + c.str, 0) / L.length : 55 - li * 8; }
function futBuild(k) {
  const F = FUT(); if (F[k]) return F[k];
  const cities = [...new Set(S.clubs.filter(c => !c.nat && c.tier >= 3 && c.tier <= 7 && (k !== 'bs' || (c.geo != null && /mare|Lido|Marina|Riccione|Rimini|Viareggio|Pescara|Terracina|Catania|Cagliari|Napoli|Salerno|Bari|Ancona|Livorno|Genova|Sanremo|Palermo|Barletta|Termoli|Lignano|Jesolo|Cervia|Cattolica|Fano|Senigallia|Giulianova|Sorrento|Gaeta|Taranto|Brindisi|Lecce|Messina|Trapani|Siracusa|Crotone|Reggio/.test(c.city + (c.name || ''))))).map(c => c.city))];
  const tot = FUT_LV[k].reduce((a, [, g, n]) => a + g * n, 0), pool = cities.length >= tot ? cities : cities.concat(S.clubs.filter(c => !c.nat && c.tier >= 3).map(c => c.city));
  const used = new Set(), lv = FUT_LV[k].map(([nm, g, n], li) => { const G = []; for (let gi = 0; gi < g; gi++) { const T = []; for (let i = 0; i < n; i++) { let city; for (let t = 0; t < 50; t++) { city = pick(pool); if (!used.has(city)) break; } used.add(city);
    T.push({ n: (R() < 0.3 ? 'Città di ' + city + ' ' : city + ' ') + pick(FUT_N[k]), city, str: Math.round(futRef(k, li) + 4 - i * 0.6 + (R() - 0.5) * 6), pt: 0, g: 0, gf: 0, gs: 0 }); } G.push(T); } return G; });
  return (F[k] = { lv, s: S.season, win: [] });
}
function futLvName(k, li, gi) { const L = FUT_LV[k][li]; return (k === 'c5' ? 'Calcio a 5 · ' : 'Beach soccer · ') + L[0] + (L[1] > 1 ? ' girone ' + 'ABCD'[gi] : ''); }
function futOn(k) { return k === 'c5' ? S.week >= 10 && S.week <= END_WEEK - 2 : S.week >= 1 && S.week <= 9; }
function futPlay(k) {
  const W = futBuild(k);
  W.lv.forEach(G => G.forEach(T => { const L = T.slice().sort(() => R() - 0.5); for (let i = 0; i + 1 < L.length; i += 2) { const a = L[i], b = L[i + 1], d = (a.str - b.str) / 12, base = k === 'c5' ? 3.1 : 3.8;
    const fx = (a.me || b.me || a.co || b.co) && typeof futMyGame === 'function' ? futMyGame(k, a, b) : null;   // V.0.82.0: la tua partita si gioca in 2D
    const ga = fx ? fx[0] : Math.max(0, Math.round(base + d + (R() - 0.5) * 4)), gb = fx ? fx[1] : Math.max(0, Math.round(base - d + (R() - 0.5) * 4)); a.g++; b.g++; a.gf += ga; a.gs += gb; b.gf += gb; b.gs += ga;
    if (ga > gb) a.pt += 3; else if (gb > ga) b.pt += 3; else if (k === 'bs') { (R() < 0.5 ? a : b).pt += 2; } else { a.pt++; b.pt++; }
    if (a.me || b.me) W.last = { h: a.n, a: b.n, gh: ga, ga: gb }; } }));
}
function futSort(T) { return T.slice().sort((a, b) => b.pt - a.pt || (b.gf - b.gs) - (a.gf - a.gs) || b.gf - a.gf); }
function futEnd(k) {
  const W = futBuild(k), D = S.player && S.player.disc; let note = '';
  W.lv.forEach((G, li) => G.forEach((T, gi) => { const s = futSort(T); if (li === 0) { W.win.unshift({ s: S.season, n: s[0].n }); W.win = W.win.slice(0, 10); }
    s.forEach((t, i) => { if (t.me) note = `${i + 1}° in ${futLvName(k, li, gi)}` + (i === 0 && li === 0 ? ' · campioni d\'Italia' : i === 0 ? ' · promossi' : i >= s.length - 2 && li < W.lv.length - 1 ? ' · retrocessi' : ''); }); }));
  // promozioni e retrocessioni: le ultime 2 di ogni girone giù, le prime su
  for (let li = W.lv.length - 2; li >= 0; li--) { const up = W.lv[li + 1].map(T => futSort(T)[0]); const dn = []; W.lv[li].forEach(T => futSort(T).slice(-Math.ceil(up.length / T.length * 2 / 2) - 1).slice(0, Math.max(1, Math.round(up.length / W.lv[li].length))).forEach(t => dn.push([T, t])));
    dn.forEach(([T, t], i) => { const u = up[i]; if (!u) return; const Gd = W.lv[li + 1].find(G => G.includes(u)); T.splice(T.indexOf(t), 1, u); Gd.splice(Gd.indexOf(u), 1, t); }); }
  W.lv.forEach(G => G.forEach(T => T.forEach(t => { t.pt = t.g = t.gf = t.gs = 0; t.str = Math.round(clamp(t.str + (R() - 0.5) * 4, 30, 85)); })));
  return note;
}
function futMy() { const D = S.player && S.player.disc; if (!D) return null; const W = futBuild(D.k); for (let li = 0; li < W.lv.length; li++) for (let gi = 0; gi < W.lv[li].length; gi++) { const t = W.lv[li][gi].find(x => x.me); if (t) return { W, li, gi, t, T: W.lv[li][gi] }; } return null; }
function futJoin(k, li) {   // entri in una squadra di quel livello (prende il posto di una a caso: i nomi restano)
  const p = S.player, W = futBuild(k); W.lv.forEach(G => G.forEach(T => T.forEach(t => delete t.me)));
  const G = W.lv[li][rint(0, W.lv[li].length - 1)], t = pick(G); t.me = 1;
  const sal = Math.round((k === 'c5' ? [42000, 14000, 4000][li] : [6000, 1500][li]) * (0.8 + R() * 0.4) / 500) * 500;
  if (p.status === 'senior' && p.clubId != null) { addMsg('Segreteria — ' + myClub().name, 'Rescissione consensuale', `Ci separiamo d'accordo: il contratto è rescisso. In bocca al lupo per la nuova avventura nel ${k === 'c5' ? 'calcio a 5' : 'beach soccer'}.`); }
  if (p.status === 'senior' && p.clubId != null && typeof ssSnap === 'function') ssSnap(myClub(), myLabel());   // V.0.86.0: i numeri nel calcio a 11 fin lì restano con la vecchia squadra
  if (p.status === 'senior' || p.status === 'free') { p.status = 'free'; p.clubId = null; p.contract = null; p.loan = null; p.callUp = false; S.freeWeeks = 0; }
  p.disc = { k, n: t.n, li, sal, since: S.season, ss: { pres: 0, gol: 0, ass: 0, voti: [] }, carr: (p.disc && p.disc.carr) || [] };
  return t;
}
function futOfferOk() { const p = S.player; if (!p || p.disc || S.mode && S.mode !== 'player') return false; if (p.status !== 'senior' && p.status !== 'free') return false; const a = ageNow(); return a >= 18 && a <= 40; }
function futLvFor() { const o = ovr(); return o >= 62 ? 0 : o >= 48 ? 1 : 2; }
if (typeof EVENTS !== 'undefined') EVENTS.push(
  { k: 'fut_offer', from: (c, d) => d && d.n ? d.n : 'Calcio a 5', when: () => false, t: (c, d) => d.k === 'c5' ? 'Un\'offerta dal calcio a 5' : 'Beach soccer, quest\'estate?', def: 1,
    b: (c, d) => d.k === 'c5' ? `Ti chiama il presidente di ${d.n} (${FUT_LV.c5[d.li][0]} di calcio a 5): «Hai piede, visione e testa. Da noi giochi ogni settimana: palla a terra, campo piccolo, meno corsa e più tecnica. ${ageNow() >= 30 ? 'Tanti hanno allungato la carriera così.' : ''}» Ingaggio ${eur(d.sal)} a stagione.${S.player.status === 'senior' ? ' Vorrebbe dire lasciare il calcio a 11 (con la rescissione).' : ''}` : `${d.n} (${FUT_LV.bs[d.li][0]} di beach soccer) cerca giocatori per l'estate: luglio e agosto sulla sabbia, partite di sera, tribune piene di turisti. ${eur(d.sal)} per la stagione.`,
    o: [['Accetto', (c, m) => { const d = m.data; const p = S.player; if (d.k === 'bs' && p.disc && p.disc.k === 'c5') { p.disc.bs = { n: d.n, li: d.li, sal: d.sal }; const W = futBuild('bs'); const T = W.lv[d.li][0]; T.forEach(t => delete t.me); pick(T).me = 1; return { _r: 'D\'estate sulla sabbia, d\'inverno nel palazzetto.' }; } futJoin(d.k, d.li); return { morale: 5, _r: d.k === 'c5' ? 'Nuova vita nel palazzetto: ti presentano alla squadra il lunedì.' : 'Si va al mare: la stagione di beach soccer comincia a luglio.' }; }],
        ['No, resto nel calcio a 11', () => ({ _r: 'Ringrazi. Per ora il campo grande è casa tua.' })]] }
);
function futWeek() {
  const p = S.player; if (!p) return; const F = FUT();
  ['c5', 'bs'].forEach(k => { if (F[k] || (p.disc && (p.disc.k === k || (k === 'bs' && p.disc.bs)))) { if (futOn(k)) futPlay(k); } });
  // fine delle stagioni: calcio a 5 a maggio, beach a fine agosto
  ['c5', 'bs'].forEach(k => { const endW = k === 'c5' ? END_WEEK - 1 : 10; if (F[k] && S.week === endW && F[k].end !== S.season) { F[k].end = S.season; const D = p.disc;
    const mine = D && (D.k === k || (k === 'bs' && D.bs)); const ss = mine ? (k === D.k ? D.ss : (D.bss || { pres: 0, gol: 0, ass: 0, voti: [] })) : null; const note = futEnd(k);
    if (mine) { const nm = k === D.k ? D.n : D.bs.n, vm = ss.voti.length ? Math.round(ss.voti.reduce((a, b) => a + b, 0) / ss.voti.length * 100) / 100 : null;
      S.hist.push({ stagione: seasonLabel(S.season), eta: ageNow(), club: nm, clubId: null, squadra: (k === 'c5' ? 'Calcio a 5' : 'Beach soccer'), pres: ss.pres, presPS: ss.pres, gol: ss.gol, ass: ss.ass, voto: vm, note, sett: k === 'c5' ? 'Calcio a 5' : 'Beach soccer' });
      if (/campioni d'Italia/.test(note)) p.trofei.push(seasonLabel(S.season) + ' — Scudetto ' + (k === 'c5' ? 'calcio a 5' : 'beach soccer') + ' (' + nm + ')');
      addMsg(nm, 'Fine della stagione', `${k === 'c5' ? 'Stagione di calcio a 5' : 'Estate di beach soccer'} finita: ${note || 'a metà classifica'}. ${ss.pres} presenze, ${ss.gol} gol${vm ? ', media ' + vm.toFixed(2) : ''}.`);
      if (k === D.k) D.ss = { pres: 0, gol: 0, ass: 0, voti: [] }; else { D.bss = { pres: 0, gol: 0, ass: 0, voti: [] }; D.bs = null; } } } });
  if (!p.disc) {   // le offerte: a fine carriera o senza squadra
    if (!futOfferOk()) return; const a = ageNow(), F2 = FUT(); if (F2.ask === S.season) return;
    const low = p.status === 'free' ? 0.35 : (S.ss && S.ss.lg > 6 && (S.ss.lp || 0) / S.ss.lg < 0.4 ? 0.12 : 0);
    const ch = (a >= 30 ? (a - 29) * 0.05 : 0) + low; if (!(S.week === 3 || S.week === 22 || (p.status === 'free' && S.week % 6 === 0)) || R() > ch) return;
    F2.ask = S.season; const li = futLvFor(), W = futBuild('c5'), t = pick(W.lv[li][rint(0, W.lv[li].length - 1)]);
    spawnEvent(EVENTS.find(e => e.k === 'fut_offer'), { k: 'c5', li, n: t.n, sal: Math.round([42000, 14000, 4000][li] * (0.8 + R() * 0.4) / 500) * 500 }); return;
  }
  const D = p.disc;
  // in stagione: si gioca ogni settimana, la presenza dipende da quanto sei forte rispetto alla squadra
  [[D.k, D.ss, D], D.bs ? ['bs', D.bss || (D.bss = { pres: 0, gol: 0, ass: 0, voti: [] }), D.bs] : null].filter(Boolean).forEach(([k, ss]) => { if (!futOn(k) || (p.injury && p.injury.weeks > 0)) return;
    const M = k === D.k ? futMy() : null, tStr = M ? M.t.str : 55, o = ovr() + (p.attrs.tec ? (p.attrs.tec - 12) : 0) * 0.8 - (k === 'c5' ? 0 : 2);
    const MR = typeof futMyRes === 'function' ? futMyRes(k) : null;
    if (MR) { if (MR.pres) { ss.pres++; ss.gol += MR.g; ss.ass += MR.a; ss.voti.push(MR.v); p.morale = clamp(p.morale + 0.5, 0, 100); } }
    else if (R() < clamp(0.55 + (o - tStr) / 25, 0.15, 0.97)) { ss.pres++; const g = R() < (p.ruolo === 'A' ? 0.55 : p.ruolo === 'C' ? 0.38 : p.ruolo === 'D' ? 0.18 : 0.01) * (1 + (o - tStr) / 40); if (g) ss.gol += R() < 0.25 ? 2 : 1; if (R() < 0.3) ss.ass++;
      ss.voti.push(Math.round(clamp(6 + (o - tStr) / 30 + (g ? 0.5 : 0) + (R() - 0.5), 4.5, 9) * 2) / 2); p.morale = clamp(p.morale + 0.5, 0, 100); } });
  if (futOn(D.k) || (D.bs && futOn('bs'))) { p.money = (p.money || 0) + Math.round(((futOn(D.k) ? D.sal / 33 : 0) + (D.bs && futOn('bs') ? D.bs.sal / 9 : 0))); }
  // il beach d'estate per chi gioca a 5
  if (D.k === 'c5' && !D.bs && S.week === END_WEEK + 3 && R() < 0.35) { const W = futBuild('bs'), li = futLvFor() ? 1 : 0, t = pick(W.lv[li][0]); spawnEvent(EVENTS.find(e => e.k === 'fut_offer'), { k: 'bs', li, n: t.n, sal: Math.round([6000, 1500][li] * (0.8 + R() * 0.4) / 100) * 100 }); }
}
{ const _aw6 = advanceWeek; advanceWeek = function () { const r = _aw6.apply(this, arguments); try { futWeek(); } catch (e) { console.error(e); } return r; }; }
// tornare nel calcio a 11: firmare con una società chiude il calcio a 5
{ const _mt = moveTo; moveTo = function (cid, status) { const p = S.player; if (p && p.disc && status === 'senior') { addMsg(p.disc.n, 'Ci salutiamo', `Torni nel calcio a 11: ${p.disc.n} ti saluta con una festa nello spogliatoio del palazzetto.`); const W = futBuild(p.disc.k); W.lv.forEach(G => G.forEach(T => T.forEach(t => delete t.me))); p.disc = null; } return _mt.apply(this, arguments); }; }
// nel calcio a 11 sei «svincolato», ma non sei fermo
// V.0.86.0: il calcio a 5 e il beach come carriera vera: il livello per la Panoramica, la riga in carriera anche se ti ritiri a metà
function futMyLvl() { const M = futMy(); return M ? futLvName(S.player.disc.k, M.li, M.gi) : ''; }
function futRetireRow() { const p = S.player, D = p && p.disc; if (!D) return; const L = seasonLabel(S.season);
  [[D.k, D.ss, D.n], D.bs ? ['bs', D.bss, D.bs.n] : null].filter(Boolean).forEach(([k, ss, nm]) => { if (!ss || !ss.pres) return; const sett = k === 'c5' ? 'Calcio a 5' : 'Beach soccer'; if (S.hist.some(x => x.stagione === L && x.sett === sett)) return;
    const vm = ss.voti.length ? Math.round(ss.voti.reduce((a, b) => a + b, 0) / ss.voti.length * 100) / 100 : null; S.hist.push({ stagione: L, eta: ageNow(), club: nm, clubId: null, squadra: sett, pres: ss.pres, presPS: ss.pres, gol: ss.gol, ass: ss.ass, voto: vm, note: 'Ritiro a stagione in corso', sett }); }); }
function futCard() {
  const D = S.player && S.player.disc; if (!D) return ''; const M = futMy();
  const tb = M ? futSort(M.T) : [], pos = M ? tb.indexOf(M.t) + 1 : 0;
  const row = (nm, ss) => `<span>${esc(nm)}</span><span>${ss.pres} presenze · ${ss.gol} gol · ${ss.ass} assist${ss.voti.length ? ' · media ' + (ss.voti.reduce((a, b) => a + b, 0) / ss.voti.length).toFixed(2) : ''}</span>`;
  return `<div class="card"><h3>${D.k === 'c5' ? 'Calcio a 5' : 'Beach soccer'} · ${esc(D.n)}</h3><div class="kv">
    <span>Campionato</span><span>${M ? esc(futLvName(D.k, M.li, M.gi)) + (pos ? ' · ' + pos + '°' : '') : '—'}</span><span>Ingaggio</span><span>${eur(D.sal)} a stagione</span>
    ${row('Stagione', D.ss)}${D.bs ? row('Beach (' + D.bs.n + ')', D.bss || { pres: 0, gol: 0, ass: 0, voti: [] }) : ''}
    <span>Ultima partita</span><span>${M && M.W.last ? esc(`${M.W.last.h} ${M.W.last.gh}-${M.W.last.ga} ${M.W.last.a}`) : (futOn(D.k) ? '—' : 'fuori stagione')}</span></div>
    ${tb.length ? `<table style="margin-top:8px"><tr><th>#</th><th>Squadra</th><th class="n">G</th><th class="n">Pt</th></tr>${tb.map((t, i) => `<tr class="${t.me ? 'hl' : ''}"><td>${i + 1}</td><td>${esc(t.n)}</td><td class="n">${t.g}</td><td class="n">${t.pt}</td></tr>`).join('')}</table>` : ''}
    <p class="mute" style="font-size:.82rem">Nel calcio a 11 risulti svincolato: se arriva un'offerta e la accetti, torni sul campo grande.</p></div>`;
}
{ const _se = seasonEnd; seasonEnd = function () { const r = _se.apply(this, arguments); const L = seasonLabel(S.season), H = S.hist || [];
  if (H.some(x => x.stagione === L && /Calcio a 5|Beach soccer/.test(x.sett || ''))) { S.hist = H.filter(x => !(x.stagione === L && x.club === 'Svincolato' && !x.pres)); S.hist.forEach(x => { if (x.stagione === L && /^(Calcio a 5|Beach soccer) ·/.test(x.squadra || '')) x.squadra = 'Calcio a 11'; }); } return r; }; }

/* ================= V.0.64.0 — I ruoli dello staff come in FM27, giocabili =================
   Da allenatore: preparatore atletico, preparatore dei portieri, match analyst, allenatore dei calci piazzati.
   Da dirigente: capo degli osservatori, responsabile dei prestiti, team manager, analista del mercato.
   Ogni ruolo ha un focus settimanale con effetti veri, le sue situazioni in Posta e, per i tecnici nei professionisti,
   il suo corso FIGC. Si entra con candidature e offerte, come per gli altri incarichi. */
const SPEC = {
  prep: { m: 'coach', n: 'Preparatore atletico', a: ['fis', 'fis', 'let'], q: { n: 'Corso FIGC di preparatore atletico', c: 1800, w: 10 }, f: { carico: 'Carichi di lavoro', prev: 'Prevenzione degli infortuni', rec: 'Recupero e freschezza' } },
  gkc: { m: 'coach', n: 'Preparatore dei portieri', a: ['tec', 'tec', 'let'], q: { n: 'Corso FIGC per preparatori dei portieri', c: 1200, w: 8 }, f: { tec: 'Tecnica di presa e tuffo', usc: 'Uscite e gioco con i piedi', rig: 'Rigori e studio dei tiratori' } },
  ma: { m: 'coach', n: 'Match analyst', a: ['let', 'let', 'tat'], q: { n: 'Corso FIGC di match analyst', c: 900, w: 6 }, f: { avv: 'Studio del prossimo avversario', nos: 'Analisi della nostra squadra', dati: 'Dati e report per lo staff' } },
  cp: { m: 'coach', n: 'Allenatore dei calci piazzati', a: ['tat', 'tat', 'tec'], q: null, f: { off: 'Schemi offensivi', dif: 'Difesa sui piazzati', rig: 'Rigori e punizioni' } },
  cs: { m: 'exec', n: 'Capo degli osservatori', a: ['val', 'val', 'ret'], f: { ita: 'Rete in Italia', est: 'Rete all\'estero', gio: 'Talenti giovani' } },
  lm: { m: 'exec', n: 'Responsabile dei prestiti', a: ['ret', 'lea', 'val'], f: { vis: 'Visite ai giocatori in prestito', min: 'Minutaggio: telefonate alle società', rie: 'Pianificare i rientri' } },
  tm: { m: 'exec', n: 'Team manager', a: ['lea', 'eco', 'ret'], f: { log: 'Logistica e trasferte', spo: 'Clima nello spogliatoio', lega: 'Rapporti con Lega e arbitri' } },
  ra: { m: 'exec', n: 'Analista del mercato', a: ['val', 'tra', 'eco'], f: { dati: 'Modelli e dati', vid: 'Video e live', con: 'Contratti e occasioni' } }
};
const SPEC_C = Object.keys(SPEC).filter(k => SPEC[k].m === 'coach'), SPEC_X = Object.keys(SPEC).filter(k => SPEC[k].m === 'exec');
function isSpec(r) { return !!SPEC[r]; }
SPEC_C.forEach(k => { RUOLI_T[k] = SPEC[k].n; if (SPEC[k].q) LIC['Q' + k] = SPEC[k].q.n; });
SPEC_X.forEach(k => { EROLE[k] = SPEC[k].n; });
// patentini/corsi: nei professionisti servono
{ const _rf = reqFor; reqFor = function (cid, team, role) { if (!isSpec(role)) return _rf.apply(this, arguments); const c = club(cid); return SPEC[role].q && !c.nat && c.tier <= 2 ? ['Q' + role] : []; }; }
{ const _hl = hasLic; hasLic = function (l) { if (/^Q/.test(l)) { const co = C_(); return !!(co.sq && co.sq[l.slice(1)]); } return _hl.apply(this, arguments); }; }
{ const _pr = prestige; prestige = function (cid, team, role) { if (!isSpec(role)) return _pr.apply(this, arguments); return _pr(cid, 'S', 'capo') * 0.4; }; }
{ const _cs = coachSalary; coachSalary = function (cid, team, role) { if (!isSpec(role)) return _cs.apply(this, arguments); return Math.round(_cs(cid, 'S', 'capo') * 0.2 / 100) * 100; }; }
{ const _ep = execPrestige; execPrestige = function (cid, role) { if (!isSpec(role)) return _ep.apply(this, arguments); return _ep(cid, 'ds') * ({ cs: 0.45, lm: 0.32, tm: 0.3, ra: 0.35 }[role]); }; }
{ const _es = execSalary; execSalary = function (cid, role) { if (!isSpec(role)) return _es.apply(this, arguments); return Math.round(_es(cid, 'ds') * ({ cs: 0.3, lm: 0.2, tm: 0.2, ra: 0.22 }[role]) / 100) * 100; }; }
// posti liberi: qualche incarico da specialista nelle società che lo prevedono
{ const _rv = refreshVacancies; refreshVacancies = function (n) { const r = _rv.apply(this, arguments); try { const co = C_(), have = new Set(co.vac.map(vacKey)); let k = 0;
  for (let t = 0; t < 40 && k < 2; t++) { const c = pick(itc()), role = pick(SPEC_C); if (c.tier > (role === 'prep' || role === 'gkc' ? 6 : 3)) continue; const pr = prestige(c.id, 'S', role); if (pr > co.rep + 14 || pr < co.rep - 30) continue;
    const v = { id: ++co.vacId, clubId: c.id, team: 'S', role, exp: nowAbs() + rint(3, 8) }; if (have.has(vacKey(v))) continue; co.vac.push(v); k++; } } catch (e) { } return r; }; }
{ const _rx = refreshExecVac; refreshExecVac = function (n) { const r = _rx.apply(this, arguments); try { const e = E_(), have = new Set(e.vac.map(v => v.clubId + v.role)); let k = 0;
  for (let t = 0; t < 40 && k < 2; t++) { const c = pick(itc()), role = pick(SPEC_X); if (c.tier > (role === 'tm' ? 5 : 3)) continue; const pr = execPrestige(c.id, role); if (pr > e.rep + 14 || pr < e.rep - 30) continue;
    if (have.has(c.id + role)) continue; e.vac.push({ id: ++e.vacId, clubId: c.id, role, exp: nowAbs() + rint(3, 8) }); k++; } } catch (x) { } return r; }; }
// il lavoro di ogni settimana
function SPS() { const h = S.mode === 'coach' ? S.coach : S.exec; if (!h || !h.job || !isSpec(h.job.role)) return null; const j = h.job; j.sp = j.sp || { f: Object.keys(SPEC[j.role].f)[0], w: 0, log: [], q: 50 }; return j.sp; }
function spLog(t) { const s = SPS(); if (!s) return; s.log.unshift({ s: S.season, w: S.week, t }); s.log = s.log.slice(0, 10); }
function spEv(k) { const ev = EVENTS.find(e => e.k === k); if (ev && !S.msgs.some(m => m.ev === k && m.state === 'open')) spawnEvent(ev, {}); }
function spWeek() {
  const s = SPS(); if (!s) return; const h = S.mode === 'coach' ? S.coach : S.exec, j = h.job, r = j.role, D = SPEC[r], inS = S.week >= 2 && S.week <= END_WEEK;
  const k = pick(D.a); h.attrs[k] = clamp(h.attrs[k] + 0.06, 1, 20); s.w++;
  const sk = D.m === 'coach' ? (h.attrs[D.a[0]] - 10) / 10 : (h.attrs[D.a[0]] - 10) / 10;   // quanto sei bravo nel tuo mestiere
  s.q = clamp(s.q + (inS ? 0.6 + sk * 0.6 : 0.2) + (R() - 0.5), 0, 100);                     // il giudizio sul tuo lavoro
  if (D.m === 'coach') {
    const co = h, t = co.team; staffInit();
    if (inS) { const b = 0.12 + sk * 0.1;
      if (r === 'prep') { if (s.f === 'carico' && t) { t.forma = clamp(t.forma + 1.2, 20, 100); co.sboost += b; } if (s.f === 'prev' && t && t.roster) { const i = t.roster.find(x => x.inj > 1); if (i && R() < 0.35 + sk * 0.2) { i.inj--; } } if (s.f === 'rec' && t) { t.forma = clamp(t.forma + 0.8, 20, 100); t.morale = clamp(t.morale + 0.4, 10, 100); } }
      else if (r === 'ma') { if (s.f === 'avv') co.sboost += b + 0.1; if (s.f === 'nos' && t) t.intesa = clamp(t.intesa + 0.6, 10, 100); if (s.f === 'dati') co.mfid = clamp(co.mfid + 0.4, 0, 100); }
      else co.sboost += b * (s.f === 'off' || s.f === 'tec' ? 1 : 0.8);
      if (R() < 0.12) spEv(pick({ prep: ['sp_prep_test', 'sp_prep_ko'], gkc: ['sp_gk_ball', 'sp_gk_rig'], ma: ['sp_ma_rep', 'sp_ma_mister'], cp: ['sp_cp_schema', 'sp_cp_rig'] }[r])); }
  } else {
    const c = club(j.clubId);
    if (r === 'cs') { if (s.f === 'gio') c.youth = clamp(c.youth + 0.01 + sk * 0.01, 5, 95); if (S.week % 4 === 0) spSegnala(); }
    if (r === 'lm') { if (S.week % 6 === 0) spLoanRep(); }
    if (r === 'ra') { if (S.week % 5 === 0) spSegnala(true); }
    if (r === 'tm' && inS && s.f === 'spo' && R() < 0.15) h.rep = clamp(h.rep + 0.2, 0, 100);
    if (inS && R() < 0.1) spEv(pick({ cs: ['sp_cs_rete'], lm: ['sp_lm_rich'], tm: ['sp_tm_viaggio', 'sp_tm_ritardo'], ra: ['sp_ra_mod'] }[r]));
  }
  if (S.week === END_WEEK + 1) { const q = Math.round(s.q); h.rep = clamp(h.rep + (q - 50) / 25, 0, 100); addMsg(D.m === 'coach' ? 'Mister ' + (j.npc || '') : 'Direzione — ' + club(j.clubId).name, 'Il bilancio del tuo lavoro', `Stagione finita. Giudizio sul tuo lavoro da ${D.n.toLowerCase()}: ${q >= 70 ? 'ottimo, ti vogliono tenere e qualcuno ti ha notato' : q >= 50 ? 'buono' : q >= 35 ? 'sufficiente, si può fare di più' : 'deludente'}.`); s.q = 50 + (q - 50) / 2; }
}
// segnalazioni (capo osservatori, analista): giocatori veri dell'anagrafe, adatti alla società
function spSegnala(data) {
  const h = S.exec, j = h.job, c = club(j.clubId), s = SPS(); if (!DB) return;
  const want = c.str, L = []; let n = 0;
  for (const id in DB.pl) { const x = DB.pl[id]; if (++n > 6000) break; if (x.cl === j.clubId || x.cl === -2 || x.cl === -3) continue; const a = ageAtNato(x.nato);
    if (s.f === 'gio' && a > 21) continue; if (s.f === 'est' && !(x.cl >= 0 && S.clubs[x.cl] && S.clubs[x.cl].nat)) continue; if (s.f === 'ita' && x.cl >= 0 && S.clubs[x.cl] && S.clubs[x.cl].nat) continue;
    if (x.ovr >= want - 4 && x.ovr <= want + 6 && (x.pa || x.ovr) >= x.ovr) L.push(x); }
  const pk = L.sort(() => R() - 0.5).slice(0, 3); if (!pk.length) return;
  const nm = x => `${x.nome} ${x.cognome} (${Math.floor(ageAtNato(x.nato))} anni, ${x.ruolo}, ${x.cl >= 0 && S.clubs[x.cl] ? S.clubs[x.cl].name : 'svincolato'})`;
  addMsg(data ? 'Ufficio analisi' : 'Rete osservatori', data ? 'Report: tre occasioni' : 'Le segnalazioni del mese', `${data ? 'Dai numeri e dai video' : 'I tuoi osservatori'} hanno trovato:\n` + pk.map(nm).join('\n') + `\n\nLe hai girate al direttore sportivo.`);
  if (R() < 0.18 + (h.attrs.val - 10) / 40) { const x = pk[0]; spLog('Il DS ha preso ' + x.nome + ' ' + x.cognome + ' su tua segnalazione.'); h.rep = clamp(h.rep + 1, 0, 100); s.q = clamp(s.q + 6, 0, 100);
    addMsg('Direttore sportivo — ' + c.name, 'Preso su tua segnalazione', `${x.nome} ${x.cognome} è un nostro obiettivo: lo stiamo trattando grazie alla tua relazione. Bel lavoro.`); }
}
function spLoanRep() {
  const j = S.exec.job, s = SPS(); if (!DB) return; const L = []; for (const id in DB.pl) { const x = DB.pl[id]; if (x.ln && x.ln.o === j.clubId) L.push(x); }
  if (!L.length) { addMsg('Ufficio prestiti', 'Nessun giocatore in prestito', 'In questo momento la società non ha giocatori in prestito altrove.'); return; }
  const st = x => (x.ss && x.ss.p != null ? x.ss.p : (x.ln.p || 0));
  if (s.f === 'min') L.filter(x => st(x) < 3).slice(0, 2).forEach(x => { if (R() < 0.5 + (S.exec.attrs.ret - 10) / 30) { x.ln.ws = Math.max(x.ln.ws || 0, 60); spLog('Telefonata per ' + x.cognome + ': giocherà di più.'); } });
  if (s.f === 'vis') L.slice(0, 3).forEach(x => { x.w = clamp((x.w || 50) + 3, 0, 100); });
  addMsg('Ufficio prestiti', 'Report dei prestiti', L.slice(0, 10).map(x => `${x.nome} ${x.cognome} (${x.ruolo}, ${Math.floor(ageAtNato(x.nato))} anni) → ${S.clubs[x.cl] ? S.clubs[x.cl].name : '—'}: livello ${Math.round(x.ovr)}`).join('\n') + (L.length > 10 ? `\n…e altri ${L.length - 10}` : '') + `\n\nFocus: ${SPEC.lm.f[s.f].toLowerCase()}.`);
}
// le situazioni di ogni mestiere
const spR = o => { const h = S.mode === 'coach' ? S.coach : S.exec, s = SPS(); if (o.q && s) s.q = clamp(s.q + o.q, 0, 100); if (o.rep) h.rep = clamp(h.rep + o.rep, 0, 100); return S.mode === 'coach' ? sfx(o) : { _r: o._r }; };
const spMate = () => { const m = typeof staffMate === 'function' && S.mode === 'coach' ? staffMate() : null; return m ? m.nome + ' ' + m.cognome : 'un titolare'; };
EVENTS.push(
  { k: 'sp_prep_test', from: () => 'Mister ' + C_().job.npc, when: () => false, t: 'Test atletici: i numeri non tornano', def: 1, b: () => `I test GPS dicono che tre titolari sono in riserva. Il mister vuole giocare con tutti domenica: «Tu cosa dici?»`,
    o: [['«Due vanno fermati, rischiamo l\'infortunio»', () => spR({ mfid: -2, forma: 3, q: 4, _r: 'Il mister sbuffa ma ti ascolta.' })], ['«Si può rischiare, ma solo un tempo»', () => spR({ boost: 0.1, q: 2, _r: 'Compromesso: escono all\'intervallo.' })], ['«Decide lei, mister»', () => spR({ mfid: 2, forma: -3, q: -3, _r: 'Giocano tutti. Uno si ferma con un affaticamento.' })]] },
  { k: 'sp_prep_ko', from: () => 'Staff medico', when: () => false, t: 'Vuole rientrare prima', def: 0, b: () => `${spMate()} è quasi guarito e vuole giocare il big match. Il medico dice che serve un'altra settimana.`,
    o: [['Tengo il punto: un\'altra settimana', () => spR({ q: 3, mfid: -1, _r: 'Il giocatore è deluso, ma rientra senza ricadute.' })], ['Lavoro differenziato e panchina', () => spR({ boost: 0.1, q: 1, _r: 'Entra gli ultimi venti minuti, va tutto bene.' })], ['Via libera', () => spR(R() < 0.4 ? { q: -6, mfid: -3, _r: 'Ricaduta dopo mezz\'ora: altre tre settimane fuori.' } : { boost: 0.2, q: 1, _r: 'Gioca e va bene. Questa volta.' })]] },
  { k: 'sp_gk_ball', from: () => 'Mister ' + C_().job.npc, when: () => false, t: 'Chi va in porta?', def: 0, b: () => `Ballottaggio tra il titolare, in calo, e il secondo, che in allenamento sta volando. Il mister vuole il tuo parere.`,
    o: [['Il titolare: serve fiducia', () => spR({ tmor: 1, q: 1, _r: 'Il titolare para tutto e ti ringrazia.' })], ['Il secondo: se lo merita', () => spR({ boost: 0.15, q: 2, tmor: -1, _r: 'Il secondo esordisce bene; il titolare non la prende benissimo.' })]] },
  { k: 'sp_gk_rig', from: () => 'Analisi video', when: () => false, t: 'Il rigorista avversario', def: 0, b: () => `Hai studiato i rigori del loro rigorista: 9 su 11 alla sinistra del portiere. Lo dici al portiere?`,
    o: [['Sì, con il video', () => spR(R() < 0.5 ? { boost: 0.2, q: 4, rep: 0.5, _r: 'Rigore parato. Il portiere ti dedica la parata.' } : { boost: 0.1, q: 1, _r: 'Nessun rigore in partita, ma il portiere apprezza.' })], ['No, istinto e basta', () => spR({ _r: 'Il portiere fa da sé.' })]] },
  { k: 'sp_ma_rep', from: () => 'Mister ' + C_().job.npc, when: () => false, t: 'La relazione sull\'avversario', def: 0, b: () => `Il loro terzino sinistro sale sempre e lascia lo spazio alle spalle. Quanto spingi nella relazione?`,
    o: [['«È lì che vinciamo la partita»', () => spR(R() < 0.6 ? { boost: 0.3, mfid: 4, q: 5, _r: 'Due gol da quella zona. Il mister ti cita in conferenza.' } : { mfid: -3, q: -3, _r: 'L\'avversario cambia assetto: la tua tesi non regge.' })], ['Segnali tutto, senza esporti', () => spR({ boost: 0.12, q: 1, _r: 'Relazione equilibrata, utile.' })]] },
  { k: 'sp_ma_mister', from: () => 'Mister ' + C_().job.npc, when: () => false, t: '«Troppi numeri»', def: 1, b: () => `Il mister ti dice che i giocatori non leggono i tuoi report: «Troppi numeri.»`,
    o: [['Faccio video di tre minuti per reparto', () => spR({ intesa: 2, mfid: 3, q: 3, _r: 'I giocatori li guardano sul pullman.' })], ['I numeri servono: insisto', () => spR({ mfid: -3, q: -1, _r: 'Il mister alza le spalle.' })]] },
  { k: 'sp_cp_schema', from: () => 'Mister ' + C_().job.npc, when: () => false, t: 'Uno schema nuovo da angolo', def: 1, b: () => `Hai preparato uno schema da angolo con il blocco sul portiere. Lo proviamo nella partita che conta?`,
    o: [['Sì, alla prima occasione', () => spR(R() < 0.45 ? { boost: 0.3, rep: 1, q: 6, _r: 'Gol su schema! Lo rivedono tutti in tv.' } : { q: -1, _r: 'L\'arbitro fischia fallo sul blocco. Si riprova.' })], ['Prima lo rodiamo in allenamento', () => spR({ boost: 0.1, q: 1, _r: 'Rodato: sarà pronto la prossima.' })]] },
  { k: 'sp_cp_rig', from: () => 'Spogliatoio', when: () => false, t: 'Chi tira i rigori', def: 0, b: () => `Due giocatori si contendono il rigore. Il mister lascia decidere a te, che li segui ogni giorno.`,
    o: [['Il più freddo in allenamento', () => spR({ boost: 0.1, q: 2, _r: 'Scelta tecnica, accettata.' })], ['Il capitano, per gerarchia', () => spR({ tmor: 1, q: 0, _r: 'Gerarchie rispettate.' })]] },
  { k: 'sp_cs_rete', from: () => 'Rete osservatori', when: () => false, t: 'Allargare la rete?', def: 1, b: () => `Un osservatore freelance ti propone di coprire una zona dove non avete nessuno, a rimborso spese.`,
    o: [['Sì, prendiamolo', () => { const s = SPS(); if (s) s.q = clamp(s.q + 3, 0, 100); return { _r: 'La rete si allarga: più segnalazioni il mese prossimo.' }; }], ['No, meglio pochi e buoni', () => ({ _r: 'Restate concentrati sulle zone che conoscete.' })]] },
  { k: 'sp_lm_rich', from: () => 'Ufficio prestiti', when: () => false, t: 'Vuole tornare a gennaio', def: 1, b: () => `Un nostro giocatore in prestito gioca poco e il suo procuratore chiede di farlo rientrare a gennaio.`,
    o: [['Lo riportiamo e lo giriamo altrove', () => { const s = SPS(); if (s) s.q = clamp(s.q + 3, 0, 100); return { _r: 'Nuovo prestito trovato: giocherà titolare.' }; }], ['Resta: deve conquistarsi il posto', () => ({ _r: 'Il procuratore non è contento.' })]] },
  { k: 'sp_tm_viaggio', from: () => 'Segreteria', when: () => false, t: 'La trasferta lunga', def: 0, b: () => `Trasferta di 700 km. Pullman il giorno prima (costa poco) o volo charter (riposo, ma il budget piange)?`,
    o: [['Pullman, partenza all\'alba', () => ({ _r: 'Arrivati stanchi ma in tempo. In società apprezzano il risparmio.' })], ['Volo', () => { const s = SPS(); if (s) s.q = clamp(s.q + 2, 0, 100); return { _r: 'Squadra fresca: il mister ringrazia.' }; }]] },
  { k: 'sp_tm_ritardo', from: () => 'Spogliatoio', when: () => false, t: 'In ritardo alla partenza', def: 1, b: () => `Un titolare arriva in ritardo al ritrovo per la seconda volta. Il regolamento interno prevede la multa.`,
    o: [['Multa, come per tutti', () => { const s = SPS(); if (s) s.q = clamp(s.q + 2, 0, 100); return { _r: 'Regole uguali per tutti: lo spogliatoio rispetta la scelta.' }; }], ['Ci parlo io, niente multa', () => ({ _r: 'Il giocatore promette che non succederà più. Vedremo.' })]] },
  { k: 'sp_ra_mod', from: () => 'Ufficio analisi', when: () => false, t: 'Il modello o l\'occhio?', def: 0, b: () => `Il tuo modello indica un attaccante sconosciuto come affare dell'anno; gli osservatori dicono che in video non convince.`,
    o: [['Mi fido dei numeri', () => { const s = SPS(); const ok = R() < 0.5; if (s) s.q = clamp(s.q + (ok ? 6 : -4), 0, 100); return { _r: ok ? 'Lo prendono: segna a raffica. Il tuo modello diventa legge.' : 'Lo prendono: non vede palla. Qualcuno ricorda chi lo aveva proposto.' }; }], ['Serve anche l\'occhio: approfondiamo', () => ({ _r: 'Si va a vederlo dal vivo prima di decidere.' })]] }
);
// i corsi da specialista (allenatore)
function spCourseStart(k) { const co = C_(), q = SPEC[k] && SPEC[k].q; if (!q) return ''; co.sq = co.sq || {}; if (co.sq[k]) return 'Hai già il corso'; if (co.spc) return 'Sei già iscritto a un corso';
  if ((S.player.money || 0) < q.c) return 'Non hai abbastanza soldi'; S.player.money -= q.c; co.spc = { k, w: 0, n: q.w }; return 'Iscritto: ' + q.n + ' (' + q.w + ' settimane)'; }
function spCourseWeek() { const co = S.coach; if (!co || !co.spc) return; co.spc.w++; if (co.spc.w >= co.spc.n) { const k = co.spc.k; co.sq = co.sq || {}; co.sq[k] = 1; co.spc = null; addMsg('Settore Tecnico FIGC', 'Corso superato', `Hai superato il ${SPEC[k].q.n}: ora puoi lavorare come ${SPEC[k].n.toLowerCase()} anche nei professionisti.`); } }
{ const _aw7 = advanceWeek; advanceWeek = function () { const r = _aw7.apply(this, arguments); try { spWeek(); spCourseWeek(); } catch (e) { console.error(e); } return r; }; }
function spCardHTML() {
  const s = SPS(); if (!s) return ''; const h = S.mode === 'coach' ? S.coach : S.exec, j = h.job, D = SPEC[j.role];
  return `<div class="card"><h3>Il tuo lavoro · ${esc(D.n)}</h3><div class="kv"><span>Società</span><span>${esc(club(j.clubId).name)}</span><span>Giudizio sul tuo lavoro</span><span>${uiBar(s.q, { w: 120 })}</span><span>Settimane</span><span>${s.w}</span></div>
   <div style="margin-top:8px"><b>Focus della settimana</b></div><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">${Object.entries(D.f).map(([k, n]) => `<button data-spf="${k}" class="${s.f === k ? 'pri' : ''}">${esc(n)}</button>`).join('')}</div>
   <p class="mute" style="font-size:.82rem">${{ prep: 'Carichi: forma e spinta in partita. Prevenzione: chi è infortunato rientra prima. Recupero: freschezza e umore.', gkc: 'Il lavoro sui portieri pesa sulla partita: tecnica e uscite di più, i rigori nelle partite che contano.', ma: 'Studiare l\'avversario prepara la partita; l\'analisi della nostra squadra fa crescere l\'intesa; i report curati ti fanno guadagnare la fiducia del mister.', cp: 'Gli schemi da palla inattiva valgono qualche gol a stagione: in attacco, in difesa, dal dischetto.', cs: 'Ogni mese le segnalazioni dei tuoi osservatori al DS, secondo la zona; puntare sui giovani fa crescere il vivaio.', lm: 'Ogni sei settimane il report dei prestiti; con il minutaggio telefoni alle società per farli giocare, con le visite il giocatore si sente seguito.', tm: 'Trasferte, regole, rapporti: il tuo lavoro si vede quando non si nota.', ra: 'Ogni cinque settimane un report con tre occasioni di mercato trovate con i dati.' }[j.role]}</p>
   ${s.log.length ? `<p class="mute" style="font-size:.82rem">${s.log.slice(0, 4).map(x => esc(x.t)).join('<br>')}</p>` : ''}</div>`;
}
function spCoursesHTML() {
  if (S.mode !== 'coach') return ''; const co = C_(); co.sq = co.sq || {};
  return `<div class="card"><h3>Corsi da specialista</h3><p class="mute" style="font-size:.85rem;margin-top:0">Per lavorare nello staff dei professionisti (Serie A, B e C) come preparatore atletico, dei portieri o match analyst serve il corso FIGC. Tra i dilettanti si può lavorare anche senza.</p>
   ${co.spc ? `<p>In corso: <b>${esc(SPEC[co.spc.k].q.n)}</b> · settimana ${co.spc.w}/${co.spc.n}</p>` : ''}
   <table><tr><th>Corso</th><th class="n">Durata</th><th class="n">Costo</th><th></th></tr>${SPEC_C.filter(k => SPEC[k].q).map(k => `<tr><td>${esc(SPEC[k].q.n)}</td><td class="n">${SPEC[k].q.w} sett.</td><td class="n">${eur(SPEC[k].q.c)}</td><td class="n">${co.sq[k] ? '<span class="ok-t">fatto</span>' : `<button data-spq="${k}" ${co.spc ? 'disabled' : ''}>Iscriviti</button>`}</td></tr>`).join('')}</table></div>`;
}
if (typeof document !== 'undefined') document.addEventListener('click', e => {
  const t = e.target && e.target.closest ? e.target.closest('[data-spf],[data-spq]') : null; if (!t) return;
  if (t.dataset.spf) { const s = SPS(); if (s) { s.f = t.dataset.spf; toast('Focus: ' + SPEC[(S.mode === 'coach' ? S.coach : S.exec).job.role].f[s.f]); } }
  else toast(spCourseStart(t.dataset.spq));
  saveLocal(); render();
});

// l'agenda
{ const _ag = agendaItems; agendaItems = function () { const L = _ag.apply(this, arguments), t = S.mode === 'coach' && S.coach && S.coach.ct; if (t) { const f = ctFix(t.c).filter(x => Math.floor(x.w) === S.week || Math.floor(x.w) === S.week + 1); if (f.length) L.unshift(['Sosta', 'ball', 'Nazionale: ' + f.map(x => x.txt).join(' · '), 'ct']); else { const nx = NT_WIN.find(w => w > S.week); if (nx) L.push(['Settimana ' + nx, 'flag', 'Prossima sosta della nazionale', 'ct']); } } return L; }; }
{ const _aw8 = advanceWeek; advanceWeek = function () { const r = _aw8.apply(this, arguments); try { if (typeof ntAwardWeek === 'function') ntAwardWeek(); } catch (e) { console.error(e); } return r; }; }
