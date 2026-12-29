/* GPverse · Novanta — il patrimonio personale (V.0.90.0)
   I tuoi soldi sono tuoi, in tutte le modalità: conto, casa, attività, investimenti finanziari (conto deposito, titoli di
   Stato, fondi, azioni, criptovalute, e il conto in Svizzera per chi rischia), beni (auto, orologi, barca, villa, arte),
   con le loro spese e il loro effetto su serenità, follower e tifosi. La Borsa ha i suoi cicli (anni buoni, bolle, crisi).
   Il fisco: le plusvalenze si tassano quando vendi; chi nasconde soldi rischia controlli e, oltre una certa cifra, il
   processo; il tenore di vita troppo alto rispetto ai redditi attira il redditometro.
   Da presidente i conti della società restano separati: puoi finanziarla con un prestito dei soci (che ti viene
   restituito quando la cassa lo permette o quando vendi), versare a fondo perduto, darti un compenso (i tifosi guardano).
   Ogni stagione il punto sul patrimonio e la classifica dei più ricchi del calcio italiano. */

function PAT() { return S.pat || (S.pat = { fin: {}, beni: [], hist: [], log: [], cyc: { k: 'norm', w: 0, d: 0 }, rich: null, inc: 0, incS: null }); }
function patLog(t) { const P = PAT(); P.log.unshift({ s: S.season, w: S.week, t }); if (P.log.length > 20) P.log.length = 20; }
function patAdult() { return typeof ageNow === 'function' ? ageNow() >= 18 : true; }

/* ---------- investimenti finanziari ---------- */
const FIN = {
  dep: { n: 'Conto deposito', mu: 0.025, sd: 0, b: 0, tax: 0.26, d: 'Sicuro: rende poco, non perde mai.' },
  btp: { n: 'Titoli di Stato (BTP)', mu: 0.035, sd: 0.03, b: 0.1, tax: 0.125, d: 'Cedola sicura, il prezzo si muove un po\'. Tasse agevolate.' },
  fondo: { n: 'Fondo bilanciato', mu: 0.045, sd: 0.08, b: 0.5, tax: 0.26, d: 'Metà azioni e metà obbligazioni, con le commissioni della banca.' },
  azi: { n: 'Azioni', mu: 0.075, sd: 0.2, b: 1, tax: 0.26, d: 'Nel lungo periodo rendono, ma le crisi fanno male.' },
  cry: { n: 'Criptovalute', mu: 0.12, sd: 0.75, b: 2.2, tax: 0.26, d: 'Possono raddoppiare o dimezzarsi in un mese.' },
  svi: { n: 'Conto in Svizzera (non dichiarato)', mu: 0.04, sd: 0.06, b: 0.4, tax: 0, ev: 1, d: 'Niente tasse… finché non arriva un controllo.' }
};
const FIN_CYC = { norm: { n: 'normale', a: 0 }, boom: { n: 'mercati euforici', a: 0.18 }, crisi: { n: 'crisi finanziaria', a: -0.45 } };
let PAT_G = null; function patGauss() { if (PAT_G != null) { const g = PAT_G; PAT_G = null; return g; } const u = Math.max(1e-9, R()), v = R(), r = Math.sqrt(-2 * Math.log(u)); PAT_G = r * Math.sin(2 * Math.PI * v); return r * Math.cos(2 * Math.PI * v); }
function finBuy(k, amt) {
  const F = FIN[k], P = PAT(), p = S.player; amt = Math.round(+amt || 0);
  if (!F) return ''; if (!patAdult()) return 'Sei ancora minorenne'; if (amt < 1000) return 'Almeno 1.000 €';
  if (amt > p.money) return 'Sul conto non ci sono abbastanza soldi';
  p.money -= amt; const h = P.fin[k] || (P.fin[k] = { cap: 0, val: 0 }); h.cap += amt; h.val += amt;
  patLog(`Investiti ${eur(amt)} in ${F.n.toLowerCase()}.`);
  if (F.ev && typeof webAdd === 'function') webAdd('svizzera', { x: amt, ttl: 'Soldi portati all\'estero' });
  return `${eur(amt)} in ${F.n.toLowerCase()}`;
}
function finSell(k, all) {
  const F = FIN[k], P = PAT(), h = P.fin[k], p = S.player; if (!F || !h || h.val <= 0) return '';
  const val = h.val, gain = Math.max(0, val - h.cap), tax = Math.round(gain * F.tax);
  p.money += Math.round(val - tax);
  if (F.ev && gain > 0) INV().evad = (INV().evad || 0) + Math.round(gain * 0.26);   // i guadagni in Svizzera sono tasse non pagate
  delete P.fin[k];
  patLog(`Venduto: ${F.n.toLowerCase()}, ${eur(Math.round(val))}${tax ? ` (tasse sulla plusvalenza ${eur(tax)})` : gain < 0 ? '' : ''}${val < h.cap ? `, in perdita di ${eur(Math.round(h.cap - val))}` : ''}.`);
  return `Incassati ${eur(Math.round(val - tax))}${tax ? ' (già tolte ' + eur(tax) + ' di tasse)' : ''}`;
}
function finWeek() {
  const P = PAT(), c = P.cyc;
  // i cicli della Borsa
  if (c.k === 'norm' && R() < 0.006) { c.k = R() < 0.55 ? 'boom' : 'crisi'; c.d = c.k === 'boom' ? rint(26, 70) : rint(14, 40); c.w = 0;
    if (Object.keys(P.fin).length || R() < 0.5) addMsg('Il Sole 24 Ore', c.k === 'boom' ? 'Le Borse volano' : 'Crollano le Borse', c.k === 'boom' ? 'Indici ai massimi, criptovalute alle stelle: tutti parlano di investimenti, anche al bar. Quanto durerà?' : 'Giornata nera sui mercati: i titoli bancari cedono, le criptovalute perdono un terzo in una settimana. Gli analisti parlano di recessione.'); }
  else if (c.k !== 'norm' && ++c.w >= c.d) { const was = c.k; c.k = 'norm'; c.w = 0; if (Object.keys(P.fin).length) addMsg('Il Sole 24 Ore', was === 'boom' ? 'Fine della festa sui mercati' : 'I mercati ripartono', was === 'boom' ? 'Dopo mesi di euforia le Borse tornano con i piedi per terra.' : 'Dopo la tempesta i mercati si stabilizzano: chi non ha venduto nel panico tira il fiato.'); }
  const a = FIN_CYC[c.k].a;
  for (const k in P.fin) {
    const F = FIN[k], h = P.fin[k]; if (!F) { delete P.fin[k]; continue; }
    const r = (F.mu + a * F.b) / 52 + F.sd * patGauss() / Math.sqrt(52) - (k === 'fondo' ? 0.015 / 52 : 0);
    h.val = Math.max(h.cap * 0.02, h.val * (1 + r));
  }
}

/* ---------- beni ---------- */
const BENI = {
  auto1: { n: 'Un\'utilitaria nuova', c: 18000, up: 0.05, dep: 0.12, ser: 1, fol: 0, fl: 0 },
  auto2: { n: 'Una berlina tedesca', c: 65000, up: 0.05, dep: 0.13, ser: 2, fol: 0.01, fl: 0 },
  auto3: { n: 'Una sportiva', c: 190000, up: 0.05, dep: 0.1, ser: 3, fol: 0.03, fl: 1 },
  auto4: { n: 'Una supercar', c: 420000, up: 0.05, dep: 0.06, ser: 3, fol: 0.06, fl: 2 },
  oro: { n: 'Un orologio di lusso', c: 45000, up: 0.005, dep: -0.03, ser: 1, fol: 0.01, fl: 0 },
  arte: { n: 'Un quadro d\'autore', c: 150000, up: 0.01, dep: -0.04, sd: 0.12, ser: 2, fol: 0, fl: 0 },
  barca: { n: 'Una barca', c: 350000, up: 0.1, dep: 0.07, ser: 4, fol: 0.04, fl: 2 },
  villa: { n: 'Una villa al mare', c: 1200000, up: 0.02, dep: -0.02, ser: 6, fol: 0.03, fl: 2 },
  jet: { n: 'Un jet privato (in multiproprietà)', c: 2500000, up: 0.12, dep: 0.08, ser: 3, fol: 0.05, fl: 3 }
};
function beniVal() { return PAT().beni.reduce((s, b) => s + b.val, 0); }
function beneBuy(k) {
  const B = BENI[k], P = PAT(), p = S.player; if (!B) return ''; if (!patAdult()) return 'Sei ancora minorenne';
  if (p.money < B.c) return `Servono ${eur(B.c)}`;
  if (P.beni.filter(b => b.k === k).length >= (k === 'arte' ? 5 : 2)) return 'Ne hai già abbastanza';
  p.money -= B.c; P.beni.push({ k, n: B.n.replace(/^Un['a]? ?|^Una /, ''), val: B.c, c: B.c, at: bondNow() });
  const v = V(); v.ser = clamp(v.ser + B.ser, 0, 100);
  const s = typeof SOC === 'function' ? SOC() : null; if (s && B.fol) s.fol = Math.round(s.fol * (1 + B.fol) + 50);
  if (typeof webAdd === 'function') webAdd('spesa', { x: B.c, ttl: B.n });
  patLog(`Comprato: ${B.n.toLowerCase()} (${eur(B.c)}).`);
  return `Comprato: ${B.n.toLowerCase()}. ` + patFlash(B, k);
}
// come la prendono gli altri (tifosi, mister, stampa)
function patFlash(B, k) {
  if (!B.fl || typeof socAdd !== 'function') return '';
  const w = typeof socWho === 'function' ? socWho() : 'player', fan = typeof socFan === 'function' ? socFan : () => 'Un tifoso';
  if (w === 'exec' && typeof P_ === 'function' && P_() && typeof presCid === 'function') {
    const pp = P_(), c = club(presCid()), poor = pp.cash < 0 || (pp.late || 0) > 0 || (S.exec.board && S.exec.board.conf < 40);
    if (poor) { socAdd('curva', 'Curva ' + c.name, `Il presidente si compra ${B.n.toLowerCase()} e la squadra va a rotoli. Vergogna.`); if (typeof cuoreClub === 'function') { const s = SOC(); s.cur = clamp(s.cur - 6 * B.fl, 0, 100); } return 'In curva non l\'hanno presa bene.'; }
    socAdd('stampa', 'Rassegna stampa', `Il presidente del ${c.name} si regala ${B.n.toLowerCase()}. In città se ne parla.`); return '';
  }
  if (w === 'player' && S.player.status === 'senior') {
    const young = ageNow() <= 22, c = myClub();
    if (young && B.fl >= 2) { S.player.fid = clamp((S.player.fid || 50) - 3, 0, 100); socAdd('stampa', 'Rassegna stampa', `${S.player.cognome}, ${ageNow()} anni, arriva al campo con ${B.n.toLowerCase()}. Il mister: «Prima pensi a giocare.»`); return 'Il mister ha storto il naso.'; }
    socAdd('tifoso', c ? fan(c) : 'Un tifoso', `Visto ${S.player.cognome} con ${B.n.toLowerCase()}… bella vita, eh. Basta che in campo corra.`);
    return '';
  }
  socAdd('stampa', 'Rassegna stampa', `${S.player.nome} ${S.player.cognome} si concede ${B.n.toLowerCase()}.`); return '';
}
function beneSell(i) {
  const P = PAT(), b = P.beni[i]; if (!b) return ''; const g = Math.round(b.val * 0.92);
  S.player.money += g; P.beni.splice(i, 1); patLog(`Venduto: ${b.n} (${eur(g)}, l'avevi pagato ${eur(b.c)}).`);
  return `Venduto per ${eur(g)}`;
}
function beniWeek() {
  const P = PAT(), p = S.player; let up = 0;
  P.beni.forEach(b => { const B = BENI[b.k]; if (!B) return; up += b.c * B.up / 52; b.val = Math.max(b.c * 0.1, b.val * (1 - B.dep / 52 + (B.sd ? B.sd * patGauss() / Math.sqrt(52) : 0))); });
  if (up > 0) { p.money -= up; P.upY = (P.upY || 0) + up; }
  if (up > 0 && p.money < 0 && !P.upW) { P.upW = 1; addMsg('Banca', 'Il conto è in rosso', `Le spese di bollo, assicurazione, ormeggio e manutenzione (circa ${eur(Math.round(up * 52))} l'anno) ti hanno mandato in rosso. Forse è il caso di vendere qualcosa.`); }
  if (p.money > 0) P.upW = 0;
}

/* ---------- il fisco: redditometro e processo ---------- */
function patIncome() {   // quanto guadagni all'anno, più o meno (per il redditometro)
  const w = typeof socWho === 'function' ? socWho() : 'player';
  const sal = w === 'player' ? (S.player.contract ? S.player.contract.salary : 0) : w === 'coach' ? (S.coach.job ? S.coach.job.salary || 0 : 0) : (S.exec && S.exec.job ? S.exec.job.salary || 0 : 0);
  const att = INV().att.reduce((s, a) => s + Math.max(0, (a.h || []).reduce((x, y) => x + y, 0)), 0);
  return sal + att + (S.agency ? S.agency.earnS || 0 : 0) + (PAT().pc || 0);
}
function patFiscoWeek() {
  const I = INV(), P = PAT();
  // il conto svizzero: ogni anno le tasse non pagate sui rendimenti
  if (P.fin.svi && S.week === 26 && P.svS !== S.season) { P.svS = S.season; const g = Math.max(0, P.fin.svi.val - P.fin.svi.cap) - (P.svG || 0); if (g > 0) { I.evad = (I.evad || 0) + Math.round(g * 0.26); P.svG = (P.svG || 0) + g; } I.evad = (I.evad || 0) + Math.round(P.fin.svi.val * 0.002); }
  // redditometro: tenore di vita troppo alto
  const lux = beniVal() + (I.casa ? I.casa.val : 0) * 0.3, inc = patIncome();
  if (S.week === 30 && P.rdS !== S.season && lux > 400000 && lux > inc * 6 && ((I.evad || 0) > 0 || P.fin.svi) && R() < 0.5) { P.rdS = S.season; spawnEvent(EVENTS.find(e => e.k === 'pat_reddito'), { lux: Math.round(lux), inc: Math.round(inc), tot: Math.round(Math.min(lux * 0.08, 400000)) }); return; }
  // un controllo sui conti personali (quello sulle attività è in bizlife.js)
  if ((I.evad || 0) > 0 && (I.evad || 0) <= 250000 && !I.att.length && R() < 0.012 && !(typeof vitaOpen === 'function' && vitaOpen())) { const ev = Math.round(I.evad); I.evad = 0; patSvSeize(); spawnEvent(EVENTS.find(e => e.k === 'pat_controllo'), { ev, tot: Math.round(ev * 1.9) }); return; }
  // il processo: oltre una certa cifra non è più una multa
  if ((I.evad || 0) > 250000 && R() < 0.008 && !(typeof vitaOpen === 'function' && vitaOpen())) { const ev = Math.round(I.evad); I.evad = 0; if (P.fin.svi) { P.fin.svi.sz = 1; } spawnEvent(EVENTS.find(e => e.k === 'pat_processo'), { ev, tot: Math.round(ev * 2.2) }); }
}
function patRepHit(n) { const w = typeof socWho === 'function' ? socWho() : 'player', h = w === 'player' ? S.player : w === 'coach' ? S.coach : S.exec; if (h) h.rep = clamp((h.rep || 0) - n, 0, 100); }
if (typeof EVENTS !== 'undefined') EVENTS.push(
  { k: 'pat_reddito', from: 'Agenzia delle Entrate', when: () => false, t: 'Il redditometro', def: 0,
    b: (c, d) => `L'Agenzia delle Entrate ti chiede di spiegare un tenore di vita da ${eur(d.lux)} (case, auto, barche, opere d'arte) con redditi dichiarati di circa ${eur(d.inc)} l'anno. Senza documenti, l'accertamento è di ${eur(d.tot)}.`,
    o: [['Porto le carte: eredità, risparmi, vendite', (c, m) => { const ok = R() < 0.55; const pay = ok ? Math.round(m.data.tot * 0.15) : m.data.tot; S.player.money -= pay + 8000; return { _r: ok ? `Il commercialista ricostruisce tutto: paghi solo ${eur(pay)} più la sua parcella (8.000 €).` : `Le carte non bastano: ${eur(pay)} più la parcella del commercialista.` }; }],
        ['Pago subito e chiudo', (c, m) => { S.player.money -= Math.round(m.data.tot * 0.7); return { _r: `Adesione all'accertamento: ${eur(Math.round(m.data.tot * 0.7))}, con lo sconto sulle sanzioni.` }; }]] },
  { k: 'pat_controllo', from: 'Guardia di Finanza', when: () => false, t: 'Un controllo sui tuoi conti', def: 0,
    b: (c, d) => `La Guardia di Finanza ha chiesto alla banca svizzera i movimenti del tuo conto: risultano ${eur(d.ev)} di tasse non pagate. Con sanzioni e interessi sono ${eur(d.tot)}, e il conto deve rientrare in Italia.`,
    o: [['Pago e chiudo la faccenda', (c, m) => { S.player.money -= m.data.tot; patRepHit(3); return { _r: 'Pagato. La voce gira, ma finisce lì.' }; }],
        ['Faccio ricorso', (c, m) => { if (R() < 0.3) { S.player.money -= m.data.ev; return { _r: 'Il ricorso va bene: paghi solo il dovuto.' }; } S.player.money -= Math.round(m.data.tot * 1.3); patRepHit(4); return { _r: 'Ricorso perso: con le spese legali paghi ancora di più.' }; }]] },
  { k: 'pat_processo', from: 'Procura della Repubblica', when: () => false, t: 'Indagato per evasione fiscale', def: 0,
    b: (c, d) => `La Guardia di Finanza ha ricostruito ${eur(d.ev)} di imposte evase (conti all'estero, attività, redditi non dichiarati). La notizia è sui giornali. Con sanzioni e interessi lo Stato chiede ${eur(d.tot)}. L'avvocato: «Possiamo patteggiare o andare a processo.»`,
    o: [['Patteggio e pago', (c, m) => { S.player.money -= m.data.tot; patRepHit(6); patSvSeize(); if (typeof socAdd === 'function') socAdd('stampa', 'Rassegna stampa', `${S.player.nome} ${S.player.cognome} patteggia per evasione fiscale e restituisce ${eur(m.data.tot)}.`); return { _r: 'Si chiude in fretta. Ma il nome sui giornali resta.' }; }],
        ['Vado a processo', (c, m) => { S.player.money -= 60000; patSvSeize(); if (R() < 0.4) { S.player.money -= m.data.ev; patRepHit(2); return { _r: 'Due anni di udienze e 60.000 € di avvocati, ma il tribunale ti dà in parte ragione: paghi solo il dovuto.' }; }
          S.player.money -= Math.round(m.data.tot * 1.3); patRepHit(14); if (typeof socAdd === 'function') socAdd('stampa', 'Rassegna stampa', `Condannato per evasione fiscale: ${S.player.nome} ${S.player.cognome} dovrà pagare ${eur(Math.round(m.data.tot * 1.3))}.`);
          if (typeof P_ === 'function' && P_()) { const s = SOC(); s.cur = clamp(s.cur - 15, 0, 100); }
          return { _r: 'Condannato. Paghi tutto, con gli interessi e le spese, e la reputazione ne esce a pezzi.' }; }]] }
);
function patSvSeize() { const P = PAT(); if (P.fin.svi) { const v = Math.round(P.fin.svi.val * 0.9); S.player.money += v; delete P.fin.svi; patLog(`Il conto in Svizzera viene fatto rientrare (${eur(v)}).`); } }

/* ---------- presidente: i conti separati ---------- */
const PAT_COMP = [0, 50000, 150000, 500000];
function patPres() { return S.mode === 'exec' && typeof P_ === 'function' && P_() && typeof presCid === 'function' ? P_() : null; }
function patFsoc(v) {   // prestito dei soci
  const pp = patPres(), P = PAT(); if (!pp) return ''; v = Math.round(+v || 0); if (v < 10000) return 'Almeno 10.000 €';
  if (S.player.money < v) return 'Non hai abbastanza soldi'; S.player.money -= v; pp.cash += v;
  P.fs = P.fs && P.fs.cid === presCid() ? P.fs : { cid: presCid(), v: 0 }; P.fs.v += v;
  patLog(`Finanziamento soci al ${club(presCid()).name}: ${eur(v)}.`);
  return `Prestati ${eur(v)} alla società: te li restituirà quando potrà`;
}
function patFsocBack(v) {
  const pp = patPres(), P = PAT(); if (!pp || !P.fs || P.fs.cid !== presCid()) return ''; const c = club(presCid());
  v = Math.min(Math.round(+v || P.fs.v), P.fs.v); const min = typeof PR !== 'undefined' && PR.iscr ? PR.iscr[c.tier] : 0;
  if (pp.cash - v < min) return `La cassa non può restituirti ${eur(v)}: deve restarle almeno quanto serve per l'iscrizione (${eur(min)})`;
  pp.cash -= v; S.player.money += v; P.fs.v -= v; if (P.fs.v <= 0) P.fs = null;
  patLog(`La società ti restituisce ${eur(v)} del finanziamento.`); return `Rientrati ${eur(v)} sul tuo conto`;
}
function patComp(i) { const pp = patPres(); if (!pp) return ''; PAT().comp = clamp(+i || 0, 0, PAT_COMP.length - 1); return PAT().comp ? `Compenso da presidente: ${eur(PAT_COMP[PAT().comp])} l'anno, pagato dalla società` : 'Nessun compenso: fai il presidente per passione'; }
function patPresWeek() {
  const pp = patPres(), P = PAT();
  if (P.fs && (!pp || P.fs.cid !== presCid())) {   // non sei più presidente di quella società
    const c = club(P.fs.cid), back = Math.round(P.fs.v * (P.fs.fail ? 0 : 0.85)); S.player.money += back;
    addMsg('Il tuo commercialista', 'Il finanziamento soci', P.fs.fail ? `Con il fallimento del ${c ? c.name : 'club'} i ${eur(P.fs.v)} che avevi prestato alla società sono persi.` : `Con la cessione del ${c ? c.name : 'club'} il nuovo proprietario ti rimborsa il finanziamento soci: ${eur(back)} su ${eur(P.fs.v)}.`);
    patLog(P.fs.fail ? `Finanziamento soci perso (${eur(P.fs.v)}).` : `Finanziamento soci rimborsato (${eur(back)}).`); P.fs = null;
  }
  if (!pp) { P.comp = 0; return; }
  const k = P.comp || 0; if (!k) return;
  const v = PAT_COMP[k] / 52; pp.cash -= v; pp.led.comp = (pp.led.comp || 0) - v; S.player.money += v; P.pc = PAT_COMP[k];
  if (S.week % 13 === 0 && (pp.cash < 0 || (S.exec.board && S.exec.board.conf < 45)) && typeof socAdd === 'function') { const c = club(presCid()); socAdd('curva', 'Curva ' + c.name, `Il presidente si prende ${eur(PAT_COMP[k])} l'anno di compenso e noi siamo in queste condizioni. Vergogna!`); const s = SOC(); s.cur = clamp(s.cur - 2 * k, 0, 100); }
}
if (typeof PR_VOCI !== 'undefined') PR_VOCI.comp = 'Compenso del presidente';
if (typeof presFail === 'function') { const _pf = presFail; presFail = function () { const P = PAT(); if (P.fs) P.fs.fail = 1; return _pf.apply(this, arguments); }; }

/* ---------- il patrimonio netto, la storia, la classifica ---------- */
function patParts() {
  const I = INV(), P = PAT(), p = S.player, L = [];
  L.push(['Conto corrente', Math.round(p.money || 0)]);
  if (I.casa) L.push([`Casa a ${I.casa.city}` + (I.casa.mut ? ' (meno il mutuo)' : ''), Math.round(I.casa.val - (I.casa.mut ? I.casa.mut.res : 0))]);
  const att = I.att.reduce((s, a) => s + a.val * (1 - (a.soc ? a.soc.q : 0)), 0); if (att) L.push([`Attività (${I.att.length})`, Math.round(att)]);
  const fin = Object.values(P.fin).reduce((s, h) => s + h.val, 0); if (fin) L.push(['Investimenti finanziari', Math.round(fin)]);
  const bv = beniVal(); if (bv) L.push([`Beni (${P.beni.length})`, Math.round(bv)]);
  if (P.fs) L.push(['Credito verso la tua società (finanziamento soci)', Math.round(P.fs.v)]);
  const pp = patPres(); if (pp && typeof clubValue === 'function') L.push([`Quote del ${club(presCid()).name}`, Math.round(clubValue(club(presCid())))]);
  if (INV().evad > 0) L.push(['Tasse non pagate (prima o poi)', -Math.round(INV().evad)]);
  return L;
}
function patNet() { return patParts().reduce((s, x) => s + x[1], 0); }
const PAT_RICH_T = ['industriale', 'imprenditore', 'finanziere', 'immobiliarista', 'erede di famiglia', 'proprietario di un gruppo'];
function patRich() {
  const P = PAT();
  if (!P.rich) {
    const L = [];
    const top = S.clubs.filter(c => !c.nat && c.parent == null && c.tier <= 1).sort((a, b) => (typeof clubValue === 'function' ? clubValue(b) - clubValue(a) : b.str - a.str)).slice(0, 14);
    top.forEach(c => { const o = typeof ownOf === 'function' ? ownOf(c.id) : null, base = typeof clubValue === 'function' ? clubValue(c) : 5e7;
      L.push({ n: o && o.sep && o.n ? o.n : pick(NOMI) + ' ' + pick(COGNOMI), d: (o && o.sep ? 'proprietà del ' : 'presidente del ') + c.name, w: Math.round(base * rnd(2, 12) / 1e5) * 1e5, cid: c.id }); });
    for (let i = 0; i < 8; i++) L.push({ n: pick(NOMI) + ' ' + pick(COGNOMI), d: 'ex calciatore, ' + pick(['oggi imprenditore', 'oggi opinionista', 'investimenti immobiliari', 'catena di ristoranti']), w: Math.round(rnd(1.5e7, 1.2e8) / 1e5) * 1e5 });
    P.rich = L;
  }
  const pl = typeof DB !== 'undefined' && DB ? Object.values(DB.pl).filter(x => x.cl >= 0 && club(x.cl) && !club(x.cl).nat && club(x.cl).tier === 0).sort((a, b) => plWage(b) - plWage(a)).slice(0, 8)
    .map(x => ({ n: x.nome + ' ' + x.cognome, d: 'calciatore del ' + club(x.cl).name, w: Math.round(plWage(x) * Math.max(2, plEta(x) - 19) * 0.45 / 1e5) * 1e5 })) : [];
  const me = { n: S.player.nome + ' ' + S.player.cognome, d: 'tu', w: patNet(), me: 1 };
  return P.rich.concat(pl, [me]).sort((a, b) => b.w - a.w);
}
function patSeasonWeek() {
  const P = PAT();
  if (S.week !== END_WEEK || P.hs === S.season) return; P.hs = S.season;
  const nw = Math.round(patNet()); P.hist.push({ s: S.season, v: nw }); if (P.hist.length > 40) P.hist.shift();
  if (P.rich) P.rich.forEach(r => { r.w = Math.round(r.w * rnd(0.93, 1.12) / 1e5) * 1e5; });
  if (!patAdult()) return;
  const prev = P.hist.length > 1 ? P.hist[P.hist.length - 2].v : null, R_ = patRich(), pos = R_.findIndex(r => r.me) + 1, up = P.upY || 0; P.upY = 0;
  addMsg('Il tuo commercialista', 'Il punto sul patrimonio', `Patrimonio netto a fine stagione: ${eur(nw)}${prev != null ? ` (${nw >= prev ? '+' : ''}${eur(nw - prev)} rispetto a un anno fa)` : ''}.\n` +
    patParts().map(([t, v]) => `• ${t}: ${eur(v)}`).join('\n') + (up ? `\nSpese per mantenere i beni nella stagione: ${eur(Math.round(up))}.` : '') +
    (pos <= 30 ? `\n\nNella classifica dei più ricchi del calcio italiano sei ${pos}°.` : ''));
}
{ const _vw = vitaWeek; vitaWeek = function () { const r = _vw.apply(this, arguments); try { if (patAdult() || S.pat) { finWeek(); beniWeek(); patFiscoWeek(); patPresWeek(); patSeasonWeek(); } } catch (e) { console.error(e); } return r; }; }

/* ---------- la pagina ---------- */
function patSpark(h) {
  if (h.length < 2) return '';
  const W = 520, H = 90, mn = Math.min(...h.map(x => x.v)) * 0.9, mx = Math.max(...h.map(x => x.v), 1), X = i => 10 + i * (W - 20) / (h.length - 1), Y = v => H - 12 - (v - mn) / (mx - mn || 1) * (H - 24);
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:560px;height:auto"><polyline fill="none" stroke="var(--acc, #8b7cf6)" stroke-width="2" points="${h.map((x, i) => X(i) + ',' + Y(x.v)).join(' ')}"/>${h.map((x, i) => `<circle cx="${X(i)}" cy="${Y(x.v)}" r="3" fill="var(--acc, #8b7cf6)"><title>${seasonLabel(x.s)}: ${eur(x.v)}</title></circle>`).join('')}<text x="10" y="${H - 1}" font-size="10" fill="currentColor" opacity=".6">${seasonLabel(h[0].s)}</text><text x="${W - 10}" y="${H - 1}" font-size="10" fill="currentColor" opacity=".6" text-anchor="end">${seasonLabel(h[h.length - 1].s)}</text></svg>`;
}
function patHTML() {
  const P = PAT(), p = S.player, parts = patParts(), nw = patNet(), cyc = FIN_CYC[P.cyc.k];
  if (!patAdult()) return `<div class="grid"><div class="card"><h2>Patrimonio</h2><p>Hai ${eur(Math.round(p.money || 0))} da parte. Per investire, comprare una casa o un'auto bisogna essere maggiorenni.</p></div></div>`;
  const fin = Object.entries(FIN).map(([k, F]) => { const h = P.fin[k]; return `<tr><td><b>${esc(F.n)}</b><div class="mute" style="font-size:.78rem">${esc(F.d)}${F.tax ? ` Tasse sulle plusvalenze ${Math.round(F.tax * 1000) / 10}%.` : ''}</div></td><td class="n">${h ? eur(Math.round(h.cap)) : '—'}</td><td class="n">${h ? `<span class="${h.val >= h.cap ? 'ok-t' : 'bad-t'}">${eur(Math.round(h.val))}</span>` : '—'}</td>
    <td style="white-space:nowrap"><input type="number" min="1000" step="1000" data-fin-a="${k}" placeholder="€" style="width:110px"> <button data-fin="buy:${k}">Investi</button>${h ? ` <button class="no" data-fin="sell:${k}">Vendi tutto</button>` : ''}</td></tr>`; }).join('');
  const beni = P.beni.map((b, i) => { const B = BENI[b.k]; return `<tr><td>${esc(b.n[0].toUpperCase() + b.n.slice(1))}</td><td class="n">${eur(b.c)}</td><td class="n">${eur(Math.round(b.val))}</td><td class="n">${eur(Math.round(b.c * B.up))}</td><td><button data-ben="sell:${i}">Vendi</button></td></tr>`; }).join('');
  const shop = Object.entries(BENI).map(([k, B]) => `<option value="${k}">${esc(B.n)} — ${eur(B.c)} (spese ${eur(Math.round(B.c * B.up))}/anno)</option>`).join('');
  const pp = patPres(), c = pp ? club(presCid()) : null;
  const pres = pp ? `<div class="card" style="grid-column:1/-1"><h3>I conti con ${esc(c.name)}</h3><div class="kv"><span>Cassa della società</span><span>${eur(Math.round(pp.cash))}</span><span>Il tuo conto personale</span><span>${eur(Math.round(p.money))}</span>
     <span>Finanziamento soci</span><span>${P.fs ? eur(Math.round(P.fs.v)) + ' (credito tuo verso la società)' : 'nessuno'}</span><span>Compenso da presidente</span><span><select data-patc style="width:auto">${PAT_COMP.map((v, i) => `<option value="${i}" ${(P.comp || 0) === i ? 'selected' : ''}>${v ? eur(v) + ' l\'anno' : 'nessuno'}</option>`).join('')}</select></span></div>
     <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><input type="number" id="patFs" min="10000" step="10000" placeholder="€" style="width:140px"> <button data-patf="in">Presta alla società</button> <button data-patf="out" ${P.fs ? '' : 'disabled'}>Fatti restituire</button></div>
     <p class="mute" style="font-size:.8rem">I soldi della società non sono tuoi e i tuoi non sono della società. Il finanziamento soci è un prestito: la cassa te lo restituisce quando può (senza scendere sotto la quota d'iscrizione) e se vendi il club il nuovo proprietario ti rimborsa l'85%; se il club fallisce è perso. I versamenti a fondo perduto si fanno dalla pagina Società. Il compenso lo paga la società, e i tifosi guardano.</p></div>` : '';
  const R_ = patRich(), pos = R_.findIndex(r => r.me), rk = R_.slice(0, 20).concat(pos >= 20 ? [R_[pos]] : []);
  return `<div class="grid">
   <div class="card" style="grid-column:1/-1"><h2>Patrimonio</h2><div class="kv"><span>Patrimonio netto</span><span><b style="font-size:1.15rem">${eur(Math.round(nw))}</b></span>${parts.map(([t, v]) => `<span>${esc(t)}</span><span class="${v < 0 ? 'bad-t' : ''}">${eur(v)}</span>`).join('')}</div>
    ${patSpark(P.hist.filter(x => x.s !== S.season).concat([{ s: S.season, v: Math.round(nw) }]).slice(-20))}
    <p class="mute" style="font-size:.8rem">Casa e attività si gestiscono dalla pagina Vita. Il punto sul patrimonio arriva ogni fine stagione.</p></div>
   <div class="card" style="grid-column:1/-1"><h3>Investimenti</h3><p class="mute" style="font-size:.84rem;margin-top:0">Mercati: <b>${esc(cyc.n)}</b>. Sul conto: ${eur(Math.round(p.money))}.</p>
    <table class="stack"><tr><th>Dove</th><th class="n">Investito</th><th class="n">Vale oggi</th><th></th></tr>${fin}</table></div>
   <div class="card" style="grid-column:1/-1"><h3>Beni</h3>${beni ? `<table class="stack"><tr><th>Cosa</th><th class="n">Pagato</th><th class="n">Vale</th><th class="n">Spese all'anno</th><th></th></tr>${beni}</table>` : '<p class="mute">Niente di speciale, per ora.</p>'}
    <div style="margin-top:8px"><select id="benK" style="width:auto;max-width:100%">${shop}</select> <button data-ben="buy">Compra</button></div>
    <p class="mute" style="font-size:.8rem">Auto e barche perdono valore, villa, orologi e arte di solito ne guadagnano. Tutto costa da mantenere. Danno serenità e follower, ma i tifosi e il mister guardano, e un tenore di vita troppo alto per quello che dichiari attira il fisco.</p></div>
   ${pres}
   <div class="card" style="grid-column:1/-1"><h3>I più ricchi del calcio italiano</h3><table class="stack"><tr><th class="n">#</th><th>Chi</th><th></th><th class="n">Patrimonio</th></tr>${rk.map(r => `<tr class="${r.me ? 'me' : ''}"><td class="n">${R_.indexOf(r) + 1}</td><td>${r.me ? '<b>Tu</b>' : esc(r.n)}</td><td class="mute">${esc(r.d)}</td><td class="n">${eur(Math.round(r.w))}</td></tr>`).join('')}</table>
    <p class="mute" style="font-size:.8rem">Stime dei giornali economici, aggiornate a ogni fine stagione.</p></div>
   ${P.log.length ? `<div class="card" style="grid-column:1/-1"><h3>Movimenti</h3><div class="mute" style="font-size:.84rem">${P.log.slice(0, 10).map(x => weekDate(x.s, x.w).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }) + ': ' + esc(x.t)).join('<br>')}</div></div>` : ''}
  </div>`;
}
function patBind() {
  document.querySelectorAll('[data-fin]').forEach(b => b.onclick = () => { const [a, k] = b.dataset.fin.split(':'); const inp = document.querySelector(`[data-fin-a="${k}"]`); toast((a === 'buy' ? finBuy(k, inp ? inp.value : 0) : finSell(k)) || ''); saveLocal(); render(); });
  document.querySelectorAll('[data-ben]').forEach(b => b.onclick = () => { const [a, i] = b.dataset.ben.split(':'); toast((a === 'buy' ? beneBuy(($('#benK') || {}).value) : beneSell(+i)) || ''); saveLocal(); render(); });
  document.querySelectorAll('[data-patf]').forEach(b => b.onclick = () => { const v = ($('#patFs') || {}).value; toast((b.dataset.patf === 'in' ? patFsoc(v) : patFsocBack(v || 0)) || ''); saveLocal(); render(); });
  document.querySelectorAll('[data-patc]').forEach(s => s.onchange = () => { toast(patComp(s.value)); saveLocal(); render(); });
}
if (typeof VIEWS !== 'undefined') { VIEWS.patr = () => patHTML(); if (typeof BIND !== 'undefined') BIND.patr = patBind; }
