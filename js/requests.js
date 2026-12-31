/* GPverse — Novanta — richieste alla società (V.0.9.0)
   Come in Football Manager l'allenatore chiede alla dirigenza (stipendio, contratto, strutture, vivaio, staff, stadio,
   rinforzi, ritiro, amichevoli, affiliazione, obiettivi, fiducia). E anche il calciatore ha le sue richieste:
   prestito in una categoria superiore per mettersi in vetrina, adeguamento e prolungamento del contratto,
   più minuti, allenarsi con la prima squadra, il numero di maglia. Le risposte arrivano la settimana dopo. */
'use strict';

const rqNow = () => S.season * 60 + S.week;
function RQ(o) { if (!o.rq) o.rq = { cd: {}, pend: [], log: [] }; return o.rq; }

/* ---------- allenatore ---------- */
const REQS_C = [
  { k: 'stip', n: 'Aumento di stipendio', d: 'Se le cose vanno bene, si può chiedere di essere pagati di più.', roles: ['capo', 'vice', 'collab'], cd: 26, need: 62, when: j => j.salary > 0 },
  { k: 'rinn', n: 'Prolungamento del contratto', d: 'Una stagione in più (due se la fiducia è alta) e un piccolo aumento.', roles: ['capo', 'vice', 'collab'], cd: 26, need: 58, when: j => j.noRenew !== S.season },
  { k: 'rinf', n: 'Rinforzi per la rosa', d: 'Più budget e spazio negli ingaggi per due rinforzi, da scegliere nel Mercato. Solo a mercato aperto.', roles: ['capo'], cd: 13, need: 48, when: (j, c) => mkSess(c.tier).open },
  { k: 'strut', n: 'Migliorare le strutture di allenamento', d: 'Campi, palestra, centro medico: allenamenti più efficaci e meno infortuni. Lavori di 16 settimane.', roles: ['capo'], cd: 52, need: 66, when: (j, c) => (c.facB || 0) < 3, big: 1 },
  { k: 'giov', n: 'Investire nel settore giovanile', d: 'Più tecnici e osservatori per il vivaio: ragazzi migliori negli anni.', roles: ['capo'], cd: 52, need: 56, big: 1 },
  { k: 'staff', n: 'Più budget per lo staff', d: 'Un quarto di budget in più per gli ingaggi dello staff e un posto in più per collaboratore tecnico e match analyst.', roles: ['capo'], cd: 52, need: 56, when: () => !C_().team.staffPlus },
  { k: 'stadio', n: 'Ampliare e rinnovare lo stadio', d: 'Più pubblico e più spinta in casa. Lavori lunghi (30 settimane) e costosi: la società dice sì di rado.', roles: ['capo'], cd: 104, need: 76, when: (j, c) => (c.stadB || 0) < 2, big: 2 },
  { k: 'ritiro', n: 'Ritiro precampionato in montagna', d: 'Due settimane di lavoro tutti insieme: forma, intesa e gruppo.', roles: ['capo'], cd: 40, need: 36, when: () => S.week > END_WEEK || S.week <= 2 },
  { k: 'amich', n: 'Amichevole o torneo di prestigio', d: 'Una sfida contro una squadra più forte: morale, intesa e visibilità.', roles: ['capo'], cd: 20, need: 40 },
  { k: 'affil', n: 'Affiliazione con un altro club', d: 'Un accordo con un club professionistico (o dilettante, se sei tra i professionisti): prestiti di giovani e vivaio migliore.', roles: ['capo'], cd: 104, need: 60, when: (j, c) => c.affil == null },
  { k: 'obj', n: 'Rivedere l\'obiettivo della stagione', d: 'Abbassare le attese: meno pressione, ma la società ci resta un po\' male.', roles: ['capo'], cd: 52, need: 0, when: () => { const b = C_().board; return b && b.exp && S.week <= 30; } },
  { k: 'fid', n: 'Un messaggio pubblico di fiducia', d: 'Quando le cose vanno male, chiedi al presidente di sostenerti davanti alla stampa. Se la fiducia è troppo bassa può rifiutare.', roles: ['capo'], cd: 12, need: 32, when: () => rqConf() < 60 },
  { k: 'resp', n: 'Più responsabilità nello staff', d: 'Chiedi al mister di affidarti più lavoro: sedute, reparti, analisi.', roles: ['vice', 'collab'], cd: 20, need: 50 },
];
function rqConf() { const co = C_(); return co.job.role === 'capo' ? (co.board ? co.board.conf : 55) : (co.sfid == null ? 50 : co.sfid); }
function rqMood() { const v = rqConf(); return v >= 70 ? ['ben disposta', 'ok-t'] : v >= 50 ? ['tiepida', 'gold'] : ['fredda', 'bad-t']; }
function rqCoachList() {
  const co = C_(), j = co.job; if (!j) return [];
  const c = club(j.clubId), q = RQ(co), now = rqNow();
  return REQS_C.filter(r => r.roles.includes(j.role)).map(r => {
    const pend = q.pend.some(p => p.k === r.k), wait = (q.cd[r.k] || 0) - now, ok = !r.when || r.when(j, c);
    return Object.assign({}, r, { st: pend ? 'pend' : wait > 0 ? 'wait' : ok ? 'ok' : 'no', wait });
  });
}
function rqCoachAsk(k) {
  const co = C_(), r = rqCoachList().find(x => x.k === k); if (!r) return '';
  if (r.st === 'pend') return 'Hai già chiesto: aspetta la risposta';
  if (r.st === 'wait') return `Ne hai già parlato da poco: riprova tra ${r.wait} settimane`;
  if (r.st === 'no') return 'Ora non è il momento';
  RQ(co).pend.push({ k, due: rqNow() + 1 });
  return 'Richiesta inviata: la risposta arriva la settimana prossima';
}
function rqCoachWeek() {
  const co = C_(), j = co.job; if (!j || !co.rq) return;
  const q = co.rq, now = rqNow(), c = club(j.clubId);
  q.pend = q.pend.filter(p => {
    if (p.due > now) return true;
    const r = REQS_C.find(x => x.k === p.k); if (!r) return false;
    q.cd[r.k] = now + r.cd;
    const pos = co.board && co.board.exp ? teamPosition() : null, ahead = pos && co.board.exp ? (co.board.exp - pos) * 2 : 0;
    const money = (r.big ? clamp(1.25 - c.tier * 0.06, 0.6, 1.2) / (r.big === 2 ? 1.4 : 1) : 1) * (r.big && typeof figPresCar === 'function' && figPresCar(c.id) === 'avaro' ? 0.8 : 1);
    const again = q.log.filter(x => x.k === r.k && x.yes && (S.season - x.s) * 52 + S.week - x.w < 80).length;   // chiedere sempre la stessa cosa stanca
    const ch = sig((rqConf() + ahead + co.rep / 10 - r.need - again * 12) / 7) * money;
    const yes = r.k === 'obj' || R() < ch;
    const from = (j.role === 'capo' ? 'Presidente — ' : 'Mister ' + j.npc + ' — ') + c.name;
    let txt;
    if (yes) txt = rqCoachYes(r.k, c, co, j);
    else {
      if (co.board && j.role === 'capo') co.board.conf = clamp(co.board.conf - (['stip', 'rinn', 'stadio'].includes(r.k) ? 3 : 1.5), 0, 100);
      if (j.role !== 'capo') co.sfid = clamp((co.sfid == null ? 50 : co.sfid) - 2, 0, 100);
      txt = { stip: 'Per ora lo stipendio resta questo: prima i risultati.', rinn: 'Del contratto riparliamo più avanti.', rinf: 'Il budget è quello: si va avanti con questa rosa.', strut: 'Le strutture costano: quest\'anno non si può.', giov: 'Il vivaio resta com\'è, per adesso.',
        staff: 'Lo staff è al completo, non possiamo allargarlo.', stadio: 'Lo stadio? Non ci sono i soldi, e nemmeno i permessi.', ritiro: 'Il ritiro lo facciamo a casa: costa troppo.', amich: 'Non riusciamo a organizzarla.',
        affil: 'Nessun club ci ha dato disponibilità.', fid: 'Il presidente preferisce non esporsi.', resp: 'Il mister preferisce tenere le cose come sono.' }[r.k] || 'La società dice no.';
    }
    q.log.unshift({ s: S.season, w: S.week, k: r.k, yes, t: txt }); if (q.log.length > 30) q.log.pop();
    addMsg(from, (yes ? 'Richiesta accolta: ' : 'Richiesta respinta: ') + r.n.toLowerCase(), txt);
    return false;
  });
  // lavori in corso che finiscono
  if (c.facW && rqNow() >= c.facW) { c.facB = Math.min(3, (c.facB || 0) + 1); c.facW = null; addMsg('Società — ' + c.name, 'Strutture rinnovate', 'I lavori sono finiti: campi e palestra nuovi. Gli allenamenti rendono di più.'); }
  if (c.stadW && rqNow() >= c.stadW) { c.stadB = Math.min(2, (c.stadB || 0) + 1); c.stadW = null; addMsg('Società — ' + c.name, 'Stadio rinnovato', 'Lo stadio è pronto: più posti, più pubblico, più spinta.'); }
}
function rqCoachYes(k, c, co, j) {
  const t = co.team;
  switch (k) {
    case 'stip': { const old = j.salary; j.salary = Math.round(j.salary * rnd(1.1, 1.25) / 100) * 100; return `D'accordo: lo stipendio passa da ${eur(old)} a ${eur(j.salary)} a stagione.`; }
    case 'rinn': { if (j.noRenew === S.season) return 'La società ha già deciso di cambiare allenatore: niente prolungamento.'; const y = rqConf() > 75 ? 2 : 1; j.years += y; j.salary = Math.round(j.salary * 1.08 / 100) * 100; return `Contratto prolungato di ${y} ${y > 1 ? 'stagioni' : 'stagione'} (ora ${j.years}), con un piccolo aumento: ${eur(j.salary)} a stagione.`; }
    case 'rinf': {
      if (typeof cmOn === 'function' && cmOn()) {   // con il mercato attivo: soldi in più al DS, i giocatori li scegli tu
        const m = cmState(), extra = Math.round(playerValue(c.str + 3, 26, c.tier) * 2 / 1000) * 1000; m.budget += extra; m.wage += Math.round(salaryFor(c.tier, c.str + 3) * 2 / 100) * 100;
        return `La società mette ${eur(extra)} in più nel budget del mercato (e spazio per due ingaggi). Scegli tu chi prendere nella pagina Mercato.`;
      }
      const fresh = genTeamRoster(), cnt = { P: 0, D: 0, C: 0, A: 0 }; t.roster.forEach(x => cnt[x.ruolo]++);
      const weak = ['D', 'C', 'A', 'P'].map(r => [r, t.roster.filter(x => x.ruolo === r).sort((a, b) => b.ovr - a.ovr).slice(0, 3).reduce((a, x) => a + x.ovr, 0) / 3]).sort((a, b) => a[1] - b[1]).slice(0, 2).map(x => x[0]);
      const add = weak.map(r => { const x = fresh.filter(y => y.ruolo === r).sort((a, b) => b.ovr - a.ovr)[0]; x.ovr = Math.round((x.ovr + 2 + R() * 2) * 10) / 10; x.nuovo = S.season; t.roster.push(x); return x; });
      if (t.roster.length > rulesRosa()) { const w = t.roster.slice().sort((a, b) => a.ovr - b.ovr).slice(0, t.roster.length - rulesRosa()); t.roster = t.roster.filter(x => !w.includes(x)); }
      return `Arrivano ${add.map(x => `${x.nome} ${x.cognome} (${ROLES[x.ruolo].name.toLowerCase()})`).join(' e ')}. Ora tocca a te farli rendere.`;
    }
    case 'strut': c.facW = rqNow() + 16; return 'Si parte con i lavori a campi, palestra e centro medico: pronti tra circa 16 settimane.';
    case 'giov': c.youth = clamp(c.youth + 2.5, 5, 95); return 'Più tecnici e osservatori per il vivaio: nei prossimi anni arriveranno ragazzi migliori.';
    case 'staff': t.staffPlus = 1; if (t.staff) t.staff.fxK = null; return 'La società aumenta il budget dello staff del 25% e ti dà un posto in più per un collaboratore e un match analyst: scegli tu chi prendere nella pagina Staff.';
    case 'stadio': c.stadW = rqNow() + 30; if (co.board) co.board.conf = clamp(co.board.conf + 2, 0, 100); return 'Il presidente ci crede: lavori allo stadio al via, circa 30 settimane.';
    case 'ritiro': t.forma = clamp(t.forma + 12, 30, 100); t.intesa = clamp(t.intesa + 6, 10, 100); t.morale = clamp(t.morale + 4, 10, 100); return 'Ritiro in montagna organizzato: due settimane di lavoro, la squadra torna più forte e più unita.';
    case 'amich': { const big = shuffle(itc().filter(x => x.tier < c.tier && x.tier >= Math.max(0, c.tier - 3)))[0]; t.morale = clamp(t.morale + 5, 10, 100); t.intesa = clamp(t.intesa + 3, 10, 100); co.rep = clamp(co.rep + 0.5, 0, 100); return `Amichevole organizzata contro ${big ? big.name + ' (' + lgName(big) + ')' : 'una squadra più forte'}: bella vetrina per tutti.`; }
    case 'affil': {
      const pro = c.tier <= 2, pool = itc().filter(x => x.id !== c.id && (pro ? x.tier >= 3 && x.tier <= 5 : x.tier <= 2) && cityDist(x, c) < 25).sort((a, b) => cityDist(a, c) - cityDist(b, c));
      const a = pool[0]; if (!a) return 'Nessun club vicino disponibile: ci riproveremo.';
      c.affil = a.id; c.youth = clamp(c.youth + 1, 5, 95);
      if (!pro) { const fresh = genTeamRoster(), x = fresh.sort((p, q) => q.ovr - p.ovr)[0]; x.eta = Math.min(x.eta, 21); x.nuovo = S.season; x.prestito = a.name; x.loanIn = 1; t.roster.push(x);
        if (typeof cmOn === 'function' && cmOn()) cmState().log.unshift({ s: S.season, w: S.week, t: 'in', n: x.nome + ' ' + x.cognome, r: x.ruolo, d: 'prestito dall\'affiliata', c: a.name, f: 0 });
        return `Accordo con ${a.name}: ci manda in prestito ${x.nome} ${x.cognome} e ci aiuta con il vivaio.`; }
      return `Accordo con ${a.name}: i nostri giovani andranno a giocare da loro e il vivaio ne guadagna.`;
    }
    case 'obj': { const b = co.board, n = jobComp().teams.length; b.exp = Math.min(n, b.exp + 3); b.label = b.exp >= n - 3 ? 'Salvezza' : b.exp >= Math.ceil(n * 0.5) ? 'Centro classifica' : 'Parte alta della classifica'; b.conf = clamp(b.conf - 6, 0, 100); return `Va bene, l'obiettivo diventa: ${b.label.toLowerCase()}. Ma ci aspettavamo di più.`; }
    case 'fid': co.board.conf = clamp(co.board.conf + 7, 0, 100); t.morale = clamp(t.morale + 3, 10, 100); return 'Il presidente in conferenza stampa: "Il mister non si discute". Squadra e ambiente ne escono più tranquilli.';
    case 'resp': co.sfid = clamp((co.sfid == null ? 50 : co.sfid) + 6, 0, 100); co.mfid = clamp((co.mfid == null ? 55 : co.mfid) + 4, 0, 100); return 'Il mister ti affida più lavoro: sedute, un reparto e l\'analisi degli avversari.';
  }
  return 'Richiesta accolta.';
}
// effetti sugli allenamenti (usati da teamWeek)
function rqTrainMul() { const co = C_(), c = co.job ? club(co.job.clubId) : null; return (1 + (c && c.facB ? c.facB * 0.08 : 0)) * (typeof stFx === 'function' ? stFx().train : 1); }
function rqInjMul() { const co = C_(), c = co.job ? club(co.job.clubId) : null; return (c && c.facB ? 1 - c.facB * 0.06 : 1) * (typeof stFx === 'function' ? stFx().inj : 1); }

/* ---------- calciatore ---------- */
const REQS_P = [
  { k: 'presUp', n: 'Prestito in una categoria superiore', d: 'Per metterti in vetrina: se fai bene, al rientro vali di più e la società ti può cedere a una cifra migliore.', cd: 26, when: p => p.status === 'senior' && p.contract && !p.loan && ageNow() <= 25 && myClub().tier > 0 && pTied() },
  { k: 'adeg', n: 'Adeguamento del contratto', d: 'Se giochi bene e guadagni meno di quanto vali, chiedi un aumento.', cd: 26, when: p => p.status === 'senior' && p.contract && !p.loan },
  { k: 'prol', n: 'Prolungamento del contratto', d: 'Due stagioni in più per stare tranquillo (se la società punta su di te).', cd: 26, when: p => p.status === 'senior' && p.contract && p.contract.years <= 2 && !p.loan && !p.pre },
  { k: 'min', n: 'Colloquio con il mister per giocare di più', d: 'Chiedi spiegazioni e più spazio. Può andare bene o male.', cd: 8, when: p => ['senior', 'youth'].includes(p.status) && S.week <= END_WEEK },
  { k: 'prima', n: 'Allenarti con la prima squadra', d: 'Dai 16 anni: chiedi di essere aggregato agli allenamenti dei grandi.', cd: 13, when: p => p.status === 'youth' && ageNow() >= 16 && !p.callUp },
  { k: 'maglia', n: 'Il numero di maglia che vuoi', d: 'Chiedi il tuo numero preferito per la prossima stagione.', cd: 52, when: p => p.status === 'senior' && p.maglia !== p.numero },
];
function rqPlayerList() {
  const p = S.player, q = RQ(p), now = rqNow();
  return REQS_P.map(r => { const pend = q.pend.some(x => x.k === r.k), wait = (q.cd[r.k] || 0) - now, ok = !!(myClub() && r.when(p));
    return Object.assign({}, r, { st: pend ? 'pend' : wait > 0 ? 'wait' : ok ? 'ok' : 'no', wait }); });
}
function rqPlayerAsk(k) {
  const r = rqPlayerList().find(x => x.k === k); if (!r) return '';
  if (r.st === 'pend') return 'Hai già chiesto: aspetta la risposta';
  if (r.st === 'wait') return `Ne hai parlato da poco: riprova tra ${r.wait} settimane`;
  if (r.st === 'no') return 'Ora non è possibile';
  RQ(S.player).pend.push({ k, due: rqNow() + 1 }); return 'Richiesta fatta: la risposta arriva la settimana prossima';
}
function rqAvgVoto() { const v = S.ss && S.ss.voti || []; return v.length >= 3 ? v.reduce((a, b) => a + b, 0) / v.length : 6.1; }
function rqPlayerWeek() {
  const p = S.player; if (!p.rq) return;
  const q = p.rq, now = rqNow(), c = myClub(); if (!c) { q.pend = []; return; }
  q.pend = q.pend.filter(x => {
    if (x.due > now) return true;
    const r = REQS_P.find(z => z.k === x.k); q.cd[r.k] = now + r.cd;
    const vm = rqAvgVoto(), rk = p.status === 'senior' && dbOn() ? pRank() : 'rot', fid = p.fid;
    const ds = 'Direttore sportivo — ' + c.name, mis = 'Mister ' + (misterOf(p.status === 'senior' ? 'S' : 'Y') || { name: '' }).name;
    let yes = false, txt = '';
    if (r.k === 'presUp') {
      yes = vm >= 6.3 && fid >= 50 && R() < 0.75;
      if (yes) { p.req = 'presUp'; txt = 'La società è d\'accordo: cerchiamo una squadra di categoria superiore che ti prenda in prestito. Se fai bene, al rientro varrai di più e potremo valorizzarti.'; }
      else txt = vm < 6.3 ? 'Prima dimostra qui di valere la categoria superiore: con questi voti nessuno ti prende.' : 'Ci servi qui, per ora.';
      addMsg(ds, (yes ? 'Sì al prestito in categoria superiore' : 'Niente prestito in categoria superiore'), txt);
    } else if (r.k === 'adeg') {
      const worth = Math.round(salaryFor(c.tier, ovr()) / 100) * 100, under = p.contract.salary < worth * 0.92;
      yes = under && vm >= 6.2 && rk !== 'esu' && R() < 0.7 + agentQ() / 60;
      if (yes) { const sal = Math.round(Math.max(p.contract.salary * 1.08, worth * rnd(0.95, 1.05)) / 100) * 100;
        addMsg(ds, 'Adeguamento del contratto', `Te lo sei meritato: ti proponiamo ${eur(sal)} a stagione (ora ${eur(p.contract.salary)}), con una stagione in più di contratto.`, { type: 'offer', state: 'open', offer: { clubId: c.id, kind: 'renew', years: 1, salary: sal, k: rnd(0.95, 1.08) }, exp: S.week + 3 }); }
      else { addMsg(ds, 'Niente adeguamento', !under ? 'Guadagni già il giusto per quello che dai alla squadra.' : 'Per un aumento servono più partite e voti migliori.'); p.fid = clamp(p.fid - 1, 0, 100); }
    } else if (r.k === 'prol') {
      yes = rk !== 'esu' && fid >= 50 && R() < 0.75;
      if (yes) addMsg(ds, 'Prolungamento del contratto', `Puntiamo su di te: due stagioni in più a ${eur(Math.round(p.contract.salary * 1.05 / 100) * 100)} a stagione.`, { type: 'offer', state: 'open', offer: { clubId: c.id, kind: 'renew', years: 2, salary: Math.round(p.contract.salary * 1.05 / 100) * 100, k: rnd(0.95, 1.08) }, exp: S.week + 3 });
      else addMsg(ds, 'Contratto: per ora no', 'Del prolungamento ' + agPoi() + '.');
    } else if (r.k === 'min') {
      const good = fid >= 55 || vm >= 6.4;
      yes = good ? R() < 0.7 : R() < 0.3;
      if (yes) { p.fid = clamp(p.fid + 6, 0, 100); p.morale = clamp(p.morale + 4, 0, 100); p.chanceN = 2; txt = `Il mister ti ha ascoltato: "Hai ragione: le prossime due partite ${p.ruolo === 'P' ? 'in porta ci vai tu' : 'giochi tu dall\'inizio'}. Fammi vedere che ho fatto bene."`; }
      else { p.fid = clamp(p.fid - 4, 0, 100); spAdd(-1); txt = 'Il mister non l\'ha presa bene: "Le scelte le faccio io. Allenati e conquistati il posto."'; }
      addMsg(mis, yes ? 'Colloquio andato bene' : 'Colloquio andato male', txt);
    } else if (r.k === 'prima') {
      const fs = c.str, o = ovr(); yes = o >= fs - 7 && R() < 0.75;
      if (yes) { p.callUp = true; ensureRosters(); addMsg(mis, 'Aggregato alla prima squadra', 'Da questa settimana ti alleni anche con la prima squadra: se te lo meriti, arriverà la convocazione.'); }
      else addMsg(mis, 'Prima squadra: non ancora', 'Sei sulla strada giusta, ma per ora resti con la tua squadra. Continua così.');
    } else if (r.k === 'maglia') {
      yes = p.captain || fid >= 60 || R() < 0.4;
      if (yes) { p.maglia = p.numero; addMsg(ds, 'Numero di maglia', `Dalla prossima stagione la ${p.numero} è tua.`); }
      else addMsg(ds, 'Numero di maglia', `La ${p.numero} ce l'ha già un compagno che non la molla. Per ora tieni la tua.`);
    }
    q.log.unshift({ s: S.season, w: S.week, k: r.k, yes }); if (q.log.length > 30) q.log.pop();
    return false;
  });
}

/* ---------- V.0.25.3: procuratori veri e mandato al procuratore (calciatore, allenatore, dirigente) ----------
   Ogni procuratore ha nome, età, agenzia, bravura, commissione, specialità, stile, assistiti e recensioni.
   Il mandato: cambiare squadra, aumento, rinnovo, prestito (calciatore); in modo discreto o evidente, con paletti
   (categoria minima, zona, stipendio minimo). Il procuratore lavora ogni settimana e manda i suoi resoconti. */
const AG_SP = { estero: 'mercato estero', dil: 'dilettanti e Serie D', giov: 'giovani di talento', top: 'grandi club', rinn: 'rinnovi e contratti', panc: 'allenatori e dirigenti' };
const AG_ST = { dipl: 'diplomatico', aggr: 'aggressivo', ris: 'riservato' };
const AG_AGENZ = ['Sport Management', 'Football Consulting', 'Pro Players Agency', 'Calcio & Talenti', 'Global Soccer', 'Tricolore Sport', 'Gol Agency', 'Linea di Porta', 'Fuorigioco Management', 'Area Tecnica', 'Primo Palo', 'Panchina Lunga'];
const AG_MK = { trasf: 'Cambiare squadra', stip: 'Aumento di stipendio', rinn: 'Rinnovo del contratto', prest: 'Andare in prestito per giocare' };
const AG_MODE = { disc: 'Discreto: sonda il mercato senza clamore', evid: 'Evidente: fa uscire la notizia e mette pressione' };
const AG_ZONE = { any: 'tutta Italia', casa: 'vicino a casa (entro 60 km)', pend: 'senza trasferirmi (entro 150 km)', reg: 'nella mia regione', nord: 'Nord Italia', centro: 'Centro Italia', sud: 'Sud e isole', estero: 'Italia ed estero', solo: 'solo all\'estero' };
function agNatName(n) { const w = typeof WD !== 'undefined' && WD.find(x => x.nat === n); return w ? w.paese : n === 'ITA' ? 'Italia' : n; }
function agNats() { return [...new Set(S.clubs.filter(c => c.nat && c.parent == null).map(c => c.nat))].sort((a, b) => agNatName(a).localeCompare(agNatName(b))); }
function agHost() { return !S.mode || S.mode === 'player' ? S.player : S.mode === 'coach' ? S.coach : S.exec; }
function agWho() { return !S.mode || S.mode === 'player' ? 'player' : S.mode === 'coach' ? 'coach' : 'exec'; }
function agRep() { const h = agHost(); return (h && h.rep) || 0; }
function agReview(q, st, sp, by) {
  const good = q >= 12, mid = q >= 8;
  const g = [`Mi ha trovato squadra in due settimane, sempre presente.`, `Ha tirato fuori un contratto migliore di quanto speravo.`, `Conosce tutti i direttori sportivi${sp === 'dil' ? ' dei dilettanti' : ''}: telefono sempre acceso.`, `Mi ha consigliato bene anche quando dicevo di no.`, sp === 'estero' ? 'Mi ha portato all\'estero e seguito anche lì.' : 'Serio e onesto, lo consiglio.'];
  const m = [`Bravo, ma ha troppi assistiti: a volte sparisce.`, `Onesto, ma le offerte sono arrivate tardi.`, st === 'aggr' ? 'Ottimi risultati, ma con la società ha litigato.' : 'Tranquillo, forse troppo.', `Giusto per chi comincia.`];
  const b = [`Promesse tante, offerte poche.`, `Ha messo in giro voci che mi hanno rovinato il rapporto con il mister.`, `Si è preso la commissione e poi non l'ho più sentito.`, `Mi ha proposto squadre che non volevo.`];
  const pool = good ? (R() < 0.8 ? g : m) : mid ? (R() < 0.5 ? g : R() < 0.7 ? m : b) : (R() < 0.6 ? b : m);
  const s = clamp(Math.round((good ? 4.2 : mid ? 3.2 : 2.2) + gauss() * 0.6), 1, 5);
  return { s, t: pick(pool), by };
}
function agMake(rep, i, who) {
  const q = Math.round(clamp(5 + rep / 8 + i * 3 + gauss() * 2, 3, 19)), st = pick(Object.keys(AG_ST));
  const sp = who !== 'player' ? (R() < 0.6 ? 'panc' : pick(['top', 'dil', 'rinn'])) : pick(['estero', 'dil', 'giov', 'top', 'rinn', q >= 12 ? 'top' : 'dil']);
  const cl = [];
  if (who === 'player' && typeof DB !== 'undefined' && DB && DB.pl) { const ks = Object.keys(DB.pl); for (let k = 0; k < 30 && cl.length < 3; k++) { const x = DB.pl[pick(ks)]; if (x && x.cl >= 0 && club(x.cl) && x.ovr >= 30 + q * 2 - 10) cl.push(`${x.nome} ${x.cognome} (${club(x.cl).name})`); } }
  const n = orPers();
  const rv = []; for (let k = 0; k < 12 && rv.length < 3; k++) { const r = agReview(q, st, sp, orPers().replace(/ (\S)\S*$/, ' $1.')); if (!rv.some(z => z.t === r.t)) rv.push(r); }
  return { n, q, c: clamp(Math.round(3 + q / 3 + rnd(-1, 1)), 3, 10), eta: rint(31, 66), ag: pick(AG_AGENZ), sp, st, cl, nAss: Math.round(4 + q * rnd(1, 3)), rv };
}
function agCands() {
  const h = agHost(), who = agWho();
  if (who === 'player') return agentCands();
  if (!h.agC || h.agC.s !== S.season) h.agC = { s: S.season, l: [0, 1, 2, 3].map(i => agMake(agRep(), i * 0.8, who)) };
  return h.agC.l;
}
function agOf() { if (agWho() === 'player') return agentOf(); const h = agHost(); return h && h.agent || null; }
function agHire(i) { if (agWho() === 'player') return hireAgent(i); const a = agCands()[i]; if (!a) return ''; agHost().agent = Object.assign({}, a); return `${a.n} è il tuo procuratore`; }
function agFire() { const h = agHost(), a = agOf(); if (agWho() === 'player') { delete S.player.mand; return fireAgent(); } h.agent = null; delete h.mand; return a ? `Hai chiuso con ${a.n}` : ''; }
function agFill(a) {   // procuratori di prima della V.0.25.3: completa la scheda
  if (!a || a.rv) return a;
  Object.assign(a, { eta: rint(35, 60), ag: pick(AG_AGENZ), sp: pick(['dil', 'top', 'rinn', 'giov']), st: pick(Object.keys(AG_ST)), cl: [], nAss: Math.round(4 + a.q * 2), rv: [] }); for (let k = 0; k < 12 && a.rv.length < 3; k++) { const r = agReview(a.q, a.st, a.sp, orPers().replace(/ (\S)\S*$/, ' $1.')); if (!a.rv.some(z => z.t === r.t)) a.rv.push(r); }
  return a;
}
function agStars(a) { return clamp(a.q / 4, 0.5, 5); }
function agVoto(a) { agFill(a); return a.rv.reduce((s, r) => s + r.s, 0) / a.rv.length; }
function agCardHTML(a, i, hired) {
  agFill(a);
  return `<div class="card" style="margin:8px 0;padding:10px"><div class="row" style="justify-content:space-between;align-items:flex-start;gap:8px"><div><b>${esc(a.n)}</b> <span class="mute">${a.eta} anni · ${esc(a.ag)}${agDove(a) ? ' · ' + esc(agDove(a)) : ''}</span><br>
    <span style="font-size:.85rem">Bravura ${starStr(agStars(a))} · commissione ${a.c}% · specialità: ${esc(a.sp === 'dil' && a.ld && a.ld !== 'ITA' ? 'dilettanti' : AG_SP[a.sp] || '—')} · stile ${esc(AG_ST[a.st] || '—')} · ${a.nAss} assistiti</span></div>
    ${hired ? '' : `<button class="pri" data-ag="${i}">Scegli</button>`}</div>
    ${a.cl && a.cl.length ? `<div class="mute" style="font-size:.8rem;margin-top:4px">Tra i suoi assistiti: ${a.cl.map(esc).join(', ')}</div>` : ''}
    <div style="font-size:.8rem;margin-top:6px">Recensioni (${agVoto(a).toFixed(1)}/5): ${a.rv.map(r => `<div style="margin-top:3px">${'★'.repeat(r.s)}${'☆'.repeat(5 - r.s)} «${esc(r.t)}» <span class="mute">— ${esc(r.by)}</span></div>`).join('')}</div></div>`;
}
// che mandati si possono dare adesso
function agKinds() {
  const who = agWho(), h = agHost();
  if (who === 'player') { const p = S.player; if (p.status === 'free') return ageNow() >= 14 ? ['trasf'] : []; if (p.status === 'youth') return ageNow() >= 14 ? ['trasf'] : []; /* V.0.27.2: anche da minorenne */ if (p.status !== 'senior' || !p.contract) return []; return p.loan ? ['trasf'] : ['trasf', 'stip', 'rinn', 'prest']; }
  if (who === 'coach') return h.job ? ['trasf', 'stip', 'rinn'] : ['trasf'];
  if (!h || (h.job && h.job.role === 'pres')) return [];
  return h.job ? ['trasf', 'stip', 'rinn'] : ['trasf'];
}
function agStart(d) {
  const a = agOf(), h = agHost(); if (!a) return 'Prima scegli un procuratore';
  if (!agKinds().includes(d.k)) return 'Questo mandato ora non si può dare';
  h.mand = { k: d.k, m: d.m === 'evid' ? 'evid' : 'disc', z: d.z || 'any', naz: (d.naz || []).filter(Boolean), pref: (d.pref || []).filter(x => x != null && S.clubs[x]).slice(0, 3), cat: d.cat != null ? +d.cat : 9, sal: +d.sal || 0, obj: d.obj || 'any', rl: d.rl || 'any', w: 0, s: S.season, ws: S.week, hits: [], c0: agClubNow(), log: [] };
  return d.m === 'evid' ? `Mandato a ${a.n}: lo saprà presto anche la tua società` : `Mandato a ${a.n}: lavorerà in silenzio`;
}
function agStop(txt) { const h = agHost(); if (!h || !h.mand) return ''; const k = h.mand.k; delete h.mand; if (agWho() === 'player' && S.player.req === 'pres' && k === 'prest') S.player.req = null; if (txt) addMsg('Procuratore — ' + (agOf() || { n: '' }).n, 'Mandato concluso', txt); return 'Mandato ritirato'; }
function agClubNow() { const w = agWho(), h = agHost(); return w === 'player' ? S.player.clubId : h.job ? h.job.clubId : null; }
function agZoneOk(c, z) {
  if (!c) return false;
  if (z && typeof z === 'object') {        // V.0.34.0: il mandato intero (zona, paesi scelti, casa)
    const M = z; if (M.naz && M.naz.length && c.nat) return M.naz.includes(c.nat);
    if (M.naz && M.naz.length && M.z !== 'estero') return false;   // V.0.85.0: se scegli dei paesi vuoi giocare lì (l'Italia solo con «Italia ed estero»)
    if (c.nat) return M.z === 'estero' || M.z === 'solo';
    if (M.z === 'solo') return false;
    if (M.z === 'pend' || M.z === 'reg') return typeof jobOk === 'function' ? jobOk(c, { z: M.z }, true) : true;
    if (M.z === 'casa') { const h = (S.vita && (S.vita.seek || S.vita.home)) || S.player; return h && h.geo != null && cityDist(c, h) * 11 <= (S.vita && S.vita.seek && S.vita.seek.km || 60); }
    return agZoneOk(c, M.z === 'estero' ? 'any' : M.z);
  }
  if (z === 'estero') return true;
  if (c.nat) return false;
  const g = c.geo; return z === 'any' || (z === 'nord' && g <= 33) || (z === 'centro' && g > 33 && g <= 62) || (z === 'sud' && g > 62);
}
// i pesi della bravura, della specialità e dello stile
function agPow(a, kind) {
  let f = 0.5 + a.q / 25;
  if (kind === 'trasf' && a.sp === 'estero') f *= 1.1; if ((kind === 'stip' || kind === 'rinn') && a.sp === 'rinn') f *= 1.25;
  if (a.sp === 'panc' && agWho() !== 'player') f *= 1.25; if (a.sp === 'top' && kind === 'trasf') f *= 1.1;
  return f;
}
// ogni settimana: il procuratore lavora
function agWeek() {
  const h = agHost(), a = agOf(); if (!h) return;
  if (a && agWho() !== 'player' && h.job && h.job.salary) S.player.money -= h.job.salary / 52 * a.c / 100;   // la commissione
  const M = h.mand; if (!M) return;
  if (!a) { delete h.mand; return; }
  agFill(a); M.w++;
  const from = 'Procuratore — ' + a.n, who = agWho();
  if (M.c0 != null && agClubNow() !== M.c0 && M.k === 'trasf') return agStop(`Abbiamo chiuso: sei ${who === 'player' ? 'in una nuova squadra' : 'nel nuovo incarico'}. Il mandato è concluso.`);
  if (M.w > (M.fam ? 78 : 26)) return agStop('Sei mesi di lavoro: il mandato è scaduto. Se vuoi, me ne ridai un altro.');
  if (!agKinds().includes(M.k)) return agStop('Le cose sono cambiate: il mandato non ha più senso, lo chiudiamo.');
  const evid = M.m === 'evid';
  // l'effetto del rumore
  if (evid && M.w === 1 && !M.fam) agNoise(true);   // V.0.41.1: per la famiglia la società è d'accordo, nessuno se la prende
  if (!evid && !M.fam && !M.leak && R() < (a.st === 'aggr' ? 0.05 : a.st === 'ris' ? 0.01 : 0.025)) { M.leak = 1; agNoise(false); }
  if (evid) agPress(0.6);
  if (M.k === 'trasf') return who === 'player' ? (S.player.status === 'youth' && (ageNow() < 18 || M.w % 2) ? agTrasfYouth(a, M, from) : agTrasfPlayer(a, M, from)) : agTrasfJob(a, M, from);   // V.0.144.0: da maggiorenne nelle giovanili si cerca anche una prima squadra
  if (M.k === 'prest') { const p = S.player; if (p.loan) return agStop('Il prestito è fatto: buon lavoro.'); if (!p.req) p.req = 'pres'; if (M.w % 4 === 0) addMsg(from, 'Prestito: ci sto lavorando', `Ho sentito qualche società per un prestito: appena una si fa avanti con la tua società te lo dico.${evid ? ' Lo sanno tutti che vuoi giocare di più.' : ''}`); return; }
  if (M.w < (evid ? 2 : 3)) return;
  return agMoney(a, M, from);
}
function agNoise(open) {
  const who = agWho(), h = agHost(), M = h.mand, a = agOf();
  const what = { trasf: who === 'player' ? 'vuoi cambiare squadra' : 'ti guardi intorno', stip: 'vuoi un aumento', rinn: 'chiedi il rinnovo', prest: 'vuoi andare in prestito' }[M.k];
  if (who === 'player') {
    const c = myClub(); if (!c) return; const p = S.player;
    p.fid = clamp(p.fid - (open ? 5 : 3), 0, 100); if (typeof spAdd === 'function') spAdd(-2);
    addMsg('Direttore sportivo — ' + c.name, open ? 'Il tuo procuratore sui giornali' : 'Ci è arrivata una voce', open ? `Abbiamo letto che ${what}: il tuo procuratore, ${a.n}, ne parla con tutti. Il mister non l'ha presa bene.` : `Ci hanno detto che il tuo procuratore sta parlando di te in giro: sappiamo che ${what}. Potevi dircelo.`);
    if (M.k === 'trasf' && open && !p.req) p.req = 'cess';
  } else {
    const j = h.job; if (!j) return; const c = club(j.clubId);
    if (h.board) h.board.conf = clamp(h.board.conf - (open ? 6 : 4), 0, 100);
    addMsg('Presidente — ' + c.name, open ? 'Le voci sui giornali' : 'Ci è arrivata una voce', open ? `Leggo che ${what}. Non mi piace saperlo dai giornali.` : `Mi dicono che il tuo procuratore si muove: so che ${what}.`);
  }
}
function agPress(x) {
  const who = agWho(), h = agHost();
  if (who === 'player') { const p = S.player; p.fid = clamp(p.fid - x, 0, 100); if (typeof spAdd === 'function') spAdd(-x / 3); }
  else if (h.board) h.board.conf = clamp(h.board.conf - x / 2, 0, 100);
}
// calciatore: il procuratore propone e sonda le società
// V.0.27.2: chi è nelle giovanili cerca un altro settore giovanile. V.0.144.0: nella zona scritta nel mandato, anche all'estero (prima dei 18 anni solo nell'Unione Europea e dai 16)
function agYouthZone(x, M) {
  const l = x.nat || 'ITA', here = orLand(), N = M.naz && M.naz.length ? M.naz : null;
  if (N && (M.z !== 'estero' || l !== here)) return N.includes(l);
  if (l !== here) return M.z === 'estero' || M.z === 'solo';
  if (M.z === 'solo') return false;
  return here === 'ITA' ? agZoneOk(x, M.z === 'estero' ? 'any' : M) : M.z !== 'casa' || !V().home || orKm(x, V().home) <= 60;
}
function agYouthPool(M) {
  const L = orSocY(); if (M.z !== 'estero' && M.z !== 'solo' && !(M.naz && M.naz.length)) return L;
  return L.concat(S.clubs.filter(x => (x.nat || 'ITA') !== orLand() && x.parent == null && (x.nat ? FX_YCAT[x.nat] && FXL[x.lg] && FXL[x.lg].lv <= 1 : TIERS[x.tier].pro) && agYouthZone(x, M) && !orVieto(x)));
}
function agTrasfYouth(a, M, from) {
  const p = S.player, c = myClub(), age = ageFloat(), o = ovr(), evid = M.m === 'evid', cur = c ? youthStrAt(c, age) : 0;
  const tutti = agYouthPool(M).filter(x => x.id !== p.clubId && agCatOk(x, M) && agYouthZone(x, M) && !M.hits.some(z => z.id === x.id && z.w > M.w - 8));
  let pool = tutti.filter(x => youthStrAt(x, age) <= o + 3 && youthStrAt(x, age) >= Math.min(cur, o) - 6);
  if (!pool.length) pool = tutti.map(x => [youthStrAt(x, age), x]).filter(z => z[0] <= o + 9 && z[0] > o).sort((u, v) => u[0] - v[0]).slice(0, 8).map(z => z[1]);   // V.0.165.0: nei paesi con poche categorie si prova dai vivai più piccoli
  const nC = (evid ? 2 : 1) + (a.q >= 12 ? 1 : 0), got = [];
  for (let i = 0; i < nC && pool.length; i++) {
    const x = pool.splice(rint(0, pool.length - 1), 1)[0], ok = R() < clamp(sig((o - youthStrAt(x, age) + 2) / 2.5) * agPow(a, 'trasf') * (evid ? 1.15 : 1), 0.05, 0.9);
    M.hits.push({ id: x.id, w: M.w, ok: ok ? 1 : 0 }); got.push({ x, ok });
  }
  if (M.hits.length > 40) M.hits = M.hits.slice(-40);
  if (!got.length && M.w % 5 === 1) addMsg(from, 'Resoconto: per ora niente', (M.z === 'solo' || (M.naz && M.naz.length)) && age < 16 ? 'Mi hai chiesto una squadra all\'estero, ma prima dei 16 anni non si può: è una regola della FIFA, e dai 16 ai 18 vale solo dentro l\'Unione Europea. Se vuoi, intanto cerco qui: basta cambiare la zona nel mandato.' : (M.z === 'solo' || (M.naz && M.naz.length)) && age < 18 ? 'All\'estero, prima dei 18 anni, si va solo da un paese all\'altro dell\'Unione Europea e con il passaporto giusto. Con i paletti che mi hai dato non trovo un settore giovanile al tuo livello: continuo a provare.' : 'Con i paletti che mi hai dato non trovo un settore giovanile al tuo livello. Se allarghi la zona o la categoria, le possibilità aumentano.');
  if (got.length && (evid || M.w % 2 === 0)) addMsg(from, 'Resoconto: ho sentito ' + got.map(g => g.x.name).join(', '),
    got.map(g => `${g.x.name} (settore giovanile${(g.x.nat || 'ITA') !== orLand() ? ', ' + agNatName(g.x.nat || 'ITA') : ''}): ${g.ok ? pick(['ti fanno seguire dai loro osservatori', 'vogliono vederti in un provino', 'interessati, ne parlano con il responsabile del vivaio']) : pick(['per ora no, nella tua annata sono al completo', 'non ti conoscono abbastanza', 'cercano un altro ruolo'])}`).join('\n') +
    (age < tsMaj() ? '\n\nSei minorenne: ogni passaggio va firmato anche dai tuoi genitori.' : ''));
  if (M.lastOff && M.w - M.lastOff < 3) return;
  const yes = got.filter(g => g.ok).sort((u, v) => youthStrAt(v.x, age) - youthStrAt(u.x, age))[0];
  if (!yes || R() > 0.6) return;
  const x = yes.x, est = (x.nat || 'ITA') !== orLand(), far = age >= 14 && (est || cityDist(x, p) > 15); M.lastOff = M.w;
  addMsg('Settore giovanile — ' + x.name, 'Proposta da ' + x.name, `Il tuo procuratore ci ha parlato di te e i nostri osservatori ti hanno visto: ${x.name} (${lgName(x)}) ti vuole nel suo settore giovanile.` + (far ? ' Vivresti nel convitto della società, lontano da casa.' : '') + (age < 18 ? ' Serve il consenso dei tuoi genitori.' : ' Sei maggiorenne: la firma è la tua.'),
    { type: 'offer', state: 'open', offer: { clubId: x.id, kind: 'youth' }, exp: S.week + 4 });
}
function agTrasfPlayer(a, M, from) {
  const p = S.player, c = myClub(), o = ovr(), evid = M.m === 'evid';
  const cur = c ? c.tier : 8, tutti = S.clubs.filter(x => x.id !== p.clubId && (!p.loan || x.id !== p.loan.o) && !(x.parent != null) && agCatOk(x, M) && agZoneOk(x, M)
    && ((x.nat || 'ITA') === orLand() || !orVieto(x)) && !M.hits.some(z => z.id === x.id && z.w > M.w - 8) && agTargetOk(x, M));
  let pool = tutti.filter(x => x.str <= o + 5 && x.str >= o - 7);
  if (!pool.length) pool = tutti.filter(x => x.str > o && x.str <= o + 12).sort((u, v) => u.str - v.str).slice(0, 8);   // V.0.165.0: come per i ragazzi, si prova dalle squadre più piccole
  const nC = (evid ? 2 : 1) + (a.q >= 12 ? 1 : 0), sc = p.scouts || (p.scouts = {}), got = [];
  const prefs = (M.pref || []).map(id => club(id)).filter(x => x && x.id !== p.clubId && !M.hits.some(z => z.id === x.id && z.w > M.w - 6));   // V.0.34.0: le squadre che hai indicato, per prime
  for (let i = 0; i < nC && (pool.length || prefs.length); i++) {
    const x = prefs.length ? prefs.shift() : pool.splice(wlSpliceIx(pool), 1)[0];
    const ok = R() < clamp(sig((o - x.str + 3) / 3) * agPow(a, 'trasf') * (evid ? 1.15 : 1) * (M.z === 'estero' && (x.nat || 'ITA') !== orLand() ? 1.1 : 1), 0.05, 0.92);
    const e = sc[x.id] || (sc[x.id] = { i: 0, n: 0 }); e.ag = 1;
    if (ok) e.i = clamp(e.i + rint(22, 40) * (evid ? 1.2 : 1), 0, 100);
    M.hits.push({ id: x.id, w: M.w, ok: ok ? 1 : 0 }); got.push({ x, ok });
  }
  if (M.hits.length > 40) M.hits = M.hits.slice(-40);
  if (!got.length && M.naz && M.naz.length && M.w % 4 === 1) addMsg(from, 'Resoconto: ' + M.naz.map(agNatName).join(', '), `Ho chiamato in ${M.naz.map(agNatName).join(', ')}, ma per ora nessuna squadra del tuo livello cerca un giocatore come te${ageNow() < 18 ? ' (e prima dei 18 anni all\'estero si va solo nell\'Unione Europea, e con la famiglia)' : ''}. Continuo a provare; se vuoi allargare, aggiungi altri paesi o togli i paletti.`);
  if (got.length && (evid || M.w % 2 === 0)) addMsg(from, 'Resoconto: ho sentito ' + got.map(g => g.x.name).join(', '),
    got.map(g => `${g.x.name} (${lgName(g.x)}): ${agEsito(g.ok, g.x)}.`).join('\n') +
    (c && pTied() ? `\n\nSei sotto contratto: ${mkSess(cur).open ? 'il mercato è aperto, chi ti vuole deve accordarsi con ' + c.name + '.' : 'le offerte possono arrivare solo quando si apre il mercato.'}` : ''));
  // un'offerta da chi è più interessato (al massimo una ogni 3 settimane)
  if (M.lastOff && M.w - M.lastOff < 3) return;
  const best = Object.entries(sc).map(([id, e]) => ({ x: club(+id), e })).filter(o2 => o2.x && o2.e.ag && o2.e.i >= 60 && o2.x.id !== p.clubId && agCatOk(o2.x, M) && agZoneOk(o2.x, M)).sort((u, v) => v.e.i - u.e.i)[0];
  if (!best || !(mkSess(best.x.tier).open || p.status === 'free')) return;
  const x = best.x, years = ageNow() < 24 ? rint(2, 4) : rint(1, 3);
  let sal = Math.round(salaryFor(Math.min(x.tier, 8), o) * (typeof fxSal === 'function' ? fxSal(x) : 1) * rnd(0.95, 1.15) * (1 + a.q / 120) / 100) * 100;
  if (M.sal && sal < M.sal) { if (R() < a.q / 25 && sal >= M.sal * 0.85) sal = M.sal; else { best.e.i -= 15; addMsg(from, 'Offerta sotto la tua richiesta', `${x.name} offriva ${eur(sal)} a stagione: sotto i ${eur(M.sal)} che mi hai chiesto. Ho detto di no, continuo a cercare.`); M.lastOff = M.w; return; } }
  best.e.i = 40; M.lastOff = M.w;
  if (!(typeof pOfferRoute === 'function' && pOfferRoute(x, years, sal)))
    addMsg('Direttore sportivo — ' + x.name, 'Offerta di contratto: ' + x.name, `Il tuo procuratore ci ha convinti: ${x.name} (${lgName(x)}) ti offre ${years} ${years > 1 ? 'anni' : 'anno'} a ${eur(sal)} a stagione.`, { type: 'offer', state: 'open', offer: { clubId: x.id, kind: 'senior', years, salary: sal }, exp: S.week + 3 });
  else addMsg(from, 'C\'è un\'offerta: ' + x.name, `${x.name} ha deciso: tratta con la tua società per portarti da loro. Ti aggiorno.`);
}
// allenatore e dirigente: nuove panchine e nuove scrivanie
function agTrasfJob(a, M, from) {
  const h = agHost(), who = agWho(), evid = M.m === 'evid', rep = h.rep || 0;
  if (M.lastOff && M.w - M.lastOff < 6) return;
  const p = S.player, pool = (M.z === 'estero' || M.z === 'solo' || M.naz && M.naz.length ? [...new Set(orVac().concat(orHome() === 'ITA' ? [] : orITC(), fxJobClubs()))] : orVac()).filter(c => c.id !== agClubNow() && c.parent == null && agCatOk(c, M) && agZoneOk(c, M) &&
    (who === 'coach' ? qualified(c.id, agJobTeam(M), agJobRole(M)) && Math.abs(prestige(c.id, agJobTeam(M), agJobRole(M)) - rep) < 14 : execReq(c.id, agJobRole(M, h)).ok && Math.abs(execPrestige(c.id, agJobRole(M, h)) - rep) < 14) && agTargetOk(c, M));
  if (!pool.length) { if (M.w % 4 === 0) addMsg(from, 'Per ora niente', `Con i paletti che mi hai dato${M.obj && M.obj !== 'any' ? ' (' + AG_OBJ[M.obj].toLowerCase() + ')' : ''} non trovo posti adatti al tuo nome di oggi: prova ad allargare la zona, la categoria o il target.`); return; }
  const ch = (0.07 + a.q / 160) * agPow(a, 'trasf') * (evid ? 1.6 : 1) * (S.week > END_WEEK || S.week < 6 ? 1.6 : 0.7);
  if (R() > ch) { if (M.w % 3 === 0) addMsg(from, 'Resoconto della settimana', `Ho parlato con ${pick(pool).name} e ${pick(pool).name}: ti conoscono, ma per ora hanno ${pick(['già il loro uomo', 'altri profili in testa', 'deciso di aspettare'])}. Continuo.`); return; }
  const x = R() < 0.5 && pool.some(c => c.nat) ? wlJob(pool.filter(c => c.nat)) : pick(pool); M.lastOff = M.w;
  if (who === 'coach') jobOffer(x.id, agJobTeam(M), agJobRole(M), `Ci ha chiamato il tuo procuratore, ${a.n}: ci ha convinti.${M.obj && M.obj !== 'any' ? ' Il progetto è quello che cerchi: ' + AG_OBJ[M.obj].toLowerCase() + '.' : ''} Vorremmo te ${agJobRole(M) === 'capo' ? 'sulla nostra panchina' : 'nel nostro staff'}.`);
  else execOffer(x.id, agJobRole(M, h), `Il tuo procuratore, ${a.n}, ci ha parlato di te: il posto è tuo, se lo vuoi.`);
}
// aumento e rinnovo (tutte le modalità)
function agMoney(a, M, from) {
  const who = agWho(), h = agHost(), evid = M.m === 'evid', pow = agPow(a, M.k);
  if (who === 'player') {
    const p = S.player, c = myClub(); if (!c || !p.contract) return agStop('');
    const vm = typeof rqAvgVoto === 'function' ? rqAvgVoto() : 6.1, rk = dbOn() ? pRank() : 'rot', worth = Math.round(salaryFor(c.tier, ovr()) / 100) * 100;
    const ch = clamp((M.k === 'stip' ? (p.contract.salary < worth * 0.95 ? 0.5 : 0.18) : 0.45) * pow * (evid ? 1.3 : 1) * (vm >= 6.4 ? 1.3 : vm < 6 ? 0.6 : 1) * (rk === 'tit' ? 1.3 : rk === 'esu' ? 0.4 : 1) * (p.fid >= 50 ? 1.1 : 0.8), 0.04, 0.9);
    const ds = 'Direttore sportivo — ' + c.name;
    if (R() < ch) {
      const sal = M.k === 'stip' ? Math.round(Math.max(p.contract.salary * (1.08 + a.q / 200), worth * rnd(0.95, 1.08)) / 100) * 100 : Math.round(p.contract.salary * rnd(1.04, 1.1) / 100) * 100, y = M.k === 'stip' ? 1 : rint(2, 3);
      addMsg(ds, M.k === 'stip' ? 'Adeguamento: accordo con il tuo procuratore' : 'Rinnovo: accordo con il tuo procuratore', `Abbiamo parlato con ${a.n}. Ti proponiamo ${eur(sal)} a stagione e ${y} ${y > 1 ? 'stagioni' : 'stagione'} in più di contratto.`, { type: 'offer', state: 'open', offer: { clubId: c.id, kind: 'renew', years: y, salary: sal }, exp: S.week + 3 });
      return agStop(`Ho chiuso con ${c.name}: trovi la proposta in Posta.`);
    }
    if (evid) { p.morale = clamp(p.morale - 4, 0, 100); p.fid = clamp(p.fid - 3, 0, 100); }
    addMsg(ds, 'Al tuo procuratore abbiamo detto no', evid ? `Le pressioni sui giornali non servono: ${M.k === 'stip' ? 'lo stipendio resta questo' : 'del rinnovo si parla più avanti'}.` : `Abbiamo ascoltato ${a.n}: per ora ${M.k === 'stip' ? 'lo stipendio resta questo' : 'il contratto resta così'}.`);
    return agStop(evid ? 'La società ha detto no. Se vuoi, posso cercarti una squadra che ti paghi quello che vali (mandato per cambiare squadra).' : 'Per ora è no. Riproviamo tra qualche mese, magari con qualche bella partita in più.');
  }
  const j = h.job; if (!j) return agStop('');
  const c = club(j.clubId), conf = h.board ? h.board.conf : 55;
  const ch = clamp(sig((conf - 55) / 10) * pow * (evid ? 1.25 : 1) * (M.k === 'stip' ? 0.8 : 1), 0.05, 0.9);
  const from2 = 'Presidente — ' + c.name;
  if (R() < ch) {
    if (M.k === 'stip') { const old = j.salary; j.salary = Math.round(j.salary * rnd(1.08, 1.18 + a.q / 200) / 100) * 100; addMsg(from2, 'Aumento concesso', `Abbiamo trovato l'accordo con ${a.n}: lo stipendio passa da ${eur(old)} a ${eur(j.salary)} a stagione.`); }
    else { const y = conf > 70 ? 2 : 1; j.years += y; j.salary = Math.round(j.salary * 1.06 / 100) * 100; if (j.fresh) {} addMsg(from2, 'Contratto prolungato', `Accordo con ${a.n}: ${y} ${y > 1 ? 'stagioni' : 'stagione'} in più, a ${eur(j.salary)} a stagione.`); }
    return agStop('Fatto: l\'accordo è chiuso.');
  }
  if (evid && h.board) h.board.conf = clamp(h.board.conf - 3, 0, 100);
  addMsg(from2, 'Niente da fare', `Al tuo procuratore ho detto no: ${M.k === 'stip' ? 'lo stipendio resta questo' : 'del contratto ' + agPoi()}.`);
  return agStop('Per ora è no. Riproviamo più avanti.');
}
// il riquadro del procuratore e del mandato (tutte le modalità)
function agPanelHTML() {
  const who = agWho(), h = agHost(); if (!h) return '';
  if (who === 'exec' && h.job && h.job.role === 'pres') return '';
  const a = agOf(), M = h.mand, ks = agKinds();
  let html = `<div class="card"><h3>Il tuo procuratore</h3>`;
  if (!a) {
    html += `<p class="mute" style="font-size:.85rem;margin-top:0">Un procuratore ${who === 'player' ? 'ti porta offerte, tratta gli ingaggi' : 'ti propone alle società, tratta stipendio e contratto'} e puoi dargli un mandato preciso. Prende una percentuale del tuo stipendio. Leggi le recensioni: non sono tutti uguali.</p>` + agCands().map((g, i) => agCardHTML(g, i)).join('');
    return html + '</div>';
  }
  html += agCardHTML(a, 0, true) + `<div class="row" style="margin-top:6px"><button class="no" id="bAgFire">Licenzia il procuratore</button></div>`;
  if (M) html += `<h3 style="margin-top:12px">Mandato in corso</h3><div class="kv"><span>Obiettivo</span><span><b>${esc(AG_MK[M.k])}</b></span><span>Modo</span><span>${M.m === 'evid' ? 'evidente' : 'discreto'}${M.leak ? ' (la voce è uscita)' : ''}</span>
     ${M.k === 'trasf' ? `<span>Paletti</span><span>${M.z === 'casa' && S.vita && S.vita.seek ? 'vicino a ' + esc(S.vita.seek.city) + ' (entro ' + (S.vita.seek.km || 60) + ' km), dove vive la famiglia' : esc(agZonaTxt(M.z))}${M.naz && M.naz.length ? ' · paesi: ' + M.naz.map(n => esc(agNatName(n))).join(', ') : ''}${M.pref && M.pref.length ? ' · squadre preferite: ' + M.pref.map(id => esc(club(id).name)).join(', ') : ''} · ${esc(agCatTxt(M))}${M.sal ? ' · almeno ' + eur(M.sal) + ' a stagione' : ''}</span>` : ''}
     ${M.k === 'trasf' && ((M.obj && M.obj !== 'any') || (M.rl && M.rl !== 'any')) ? `<span>Target</span><span>${M.obj && M.obj !== 'any' ? esc(AG_OBJ[M.obj]) : ''}${M.obj && M.obj !== 'any' && M.rl && M.rl !== 'any' ? ' · ' : ''}${M.rl && M.rl !== 'any' ? esc(agRoles(agWho())[M.rl] || '') : ''}</span>` : ''}
     <span>Da</span><span>${M.w} ${M.w === 1 ? 'settimana' : 'settimane'} (dura al massimo ${M.fam ? 78 : 26})</span>
     ${M.hits.length ? `<span>Società sentite</span><span>${[...new Set(M.hits.map(z => z.id))].slice(-10).map(id => { const z = M.hits.filter(q => q.id === id).pop(); return `${esc(club(id).name)} ${z.ok ? '<span class="ok-t">✔</span>' : '<span class="bad-t">✖</span>'}`; }).join(' · ')}</span>` : ''}</div>
     <div class="row" style="margin-top:8px"><button class="no" id="bAgStop">Ritira il mandato</button></div>`;
  else if (ks.length) html += `<h3 style="margin-top:12px">Dai un mandato</h3><div class="kv">
     <span>Obiettivo</span><span><select id="agK" style="width:auto">${ks.map(k => `<option value="${k}">${esc(AG_MK[k])}</option>`).join('')}</select></span>
     <span>Modo</span><span><select id="agM" style="width:auto">${Object.entries(AG_MODE).map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select></span>
     <span>Zona (cambio squadra)</span><span><select id="agZ" style="width:auto">${Object.entries(agZones()).map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select></span>
     <span>Categoria (cambio squadra)</span><span><select id="agC" style="width:auto">${agCatOpts()}</select></span>
     ${agNats().length ? `<span>Paesi</span><span><details><summary>Scegli i paesi</summary><p class="mute" style="font-size:.8rem;margin:4px 0">Se ne scegli, cerco solo lì; con «${esc(nazName(agHere()))} ed estero» anche qui.</p><span class="chk-list">${agNats().map(n => `<label title="${esc(agNatName(n))}"><input type="checkbox" class="agN" value="${n}">${esc(agNatName(n))}</label>`).join('')}</span></details></span>` : ''}
     <span>Squadre preferite (fino a 3)</span><span><input id="agP" list="agPL" placeholder="scrivi il nome, separa con la virgola" style="width:100%"><datalist id="agPL">${[...S.clubs.filter(c => (c.nat || 'ITA') === agHere()), ...S.clubs.filter(c => (c.nat || 'ITA') !== agHere())].filter(c => c.parent == null && c.tier <= 6).slice(0, 2500).map(c => `<option value="${esc(c.name)}">`).join('')}</datalist></span>
     <span>Che squadra cerco</span><span><select id="agO" style="width:auto">${Object.entries(AG_OBJ).map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select></span>
     <span>${who === 'player' ? 'Il mio ruolo nella squadra' : 'Il mio ruolo'}</span><span><select id="agR" style="width:auto">${Object.entries(agRoles(who)).map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select></span>
     ${who === 'player' && S.player.status !== 'youth' ? `<span>Stipendio minimo (€ a stagione)</span><span><input id="agS" type="number" min="0" step="1000" value="0" style="width:140px"></span>` : ''}</div>
     <p class="mute" style="font-size:.8rem">Discreto: meno contatti, nessun danno finché la voce non esce (un procuratore aggressivo si lascia scappare di più). Evidente: più società sentite e più pressione su ${who === 'player' ? 'la tua società, ma il mister e lo spogliatoio se la legano al dito' : 'chi deve decidere, ma la fiducia del presidente cala'}. Il procuratore ti manda i resoconti in Posta.</p>
     <div class="row"><button class="pri" id="bAgGo">Dai il mandato</button></div>`;
  return html + '</div>';
}
function agPanelBind() {
  document.querySelectorAll('[data-ag]').forEach(b => b.onclick = () => { toast(agHire(+b.dataset.ag)); saveLocal(); render(); });
  if ($('#bAgFire')) $('#bAgFire').onclick = () => { toast(agFire()); saveLocal(); render(); };
  if ($('#bAgStop')) $('#bAgStop').onclick = () => { toast(agStop('')); saveLocal(); render(); };
  if ($('#bAgGo')) $('#bAgGo').onclick = () => { const naz = [...document.querySelectorAll('.agN:checked')].map(x => x.value), pref = ($('#agP') ? $('#agP').value : '').split(',').map(t => t.trim().toLowerCase()).filter(Boolean).map(t => (S.clubs.find(c => c.parent == null && c.name.toLowerCase() === t) || {}).id).filter(x => x != null);
    toast(agStart({ k: $('#agK').value, m: $('#agM').value, z: $('#agZ').value, cat: $('#agC').value, sal: $('#agS') ? +$('#agS').value : 0, naz, pref, obj: $('#agO') ? $('#agO').value : 'any', rl: $('#agR') ? $('#agR').value : 'any' })); saveLocal(); render(); };
}

/* V.0.58.1 — il target del mandato: che squadra cerco (classifica e progetto) e che ruolo voglio avere, per ogni personaggio */
const AG_OBJ = { any: 'Indifferente', salv: 'Una squadra che lotta per la salvezza', meta: 'Una squadra da metà classifica', alta: 'Una squadra da alta classifica', vinc: 'Una squadra che vuole vincere', giov: 'Un progetto giovani', top: 'Una squadra di primo livello' };
function agRoles(who) {
  if (who === 'player') return { any: 'Indifferente', chiave: 'Elemento chiave', tit: 'Titolare', chioccia: 'Chioccia per i giovani', riserva: 'Anche riserva, purché nel posto giusto', promessa: 'Giovane promessa da far crescere' };
  if (who === 'coach') return { any: 'Primo allenatore', vice: 'Vice allenatore', fe: 'Prima squadra femminile', giov: 'Allenatore nel settore giovanile' };
  return { any: 'Lo stesso ruolo di ora', ds: 'Direttore sportivo', dt: 'Direttore tecnico', rsg: 'Responsabile del settore giovanile', oss: 'Osservatore', rcf: 'Responsabile del calcio femminile' };
}
function agJobRole(M, h) { if (agWho() === 'coach') return M && M.rl === 'vice' ? 'vice' : 'capo'; const r = M && M.rl; return r && r !== 'any' ? r : (h && h.job ? h.job.role : 'ds'); }
function agJobTeam(M) { return M && M.rl === 'fe' ? 'fe' : M && M.rl === 'giov' ? 'ju' : 'S'; }
function agRank(x) { const cp = compOfClub(x.id); if (!cp) return 0.5; const L = cp.teams.slice().sort((a, b) => S.clubs[b].str - S.clubs[a].str); return (L.indexOf(x.id) + 0.5) / L.length; }
function agTargetOk(x, M) {
  const o = M.obj || 'any', r = M.rl || 'any', q = agRank(x);
  if (o === 'salv' && q < 0.6) return false; if (o === 'meta' && (q < 0.3 || q > 0.72)) return false; if (o === 'alta' && q > 0.35) return false; if (o === 'vinc' && q > 0.14) return false;
  if (o === 'giov' && (x.youth || 40) < 55) return false; if (o === 'top' && !(x.nat ? agRank(x) <= 0.3 && /1/.test(String(x.lg || '')) : x.tier === 0)) return false;
  if (agWho() !== 'player' || r === 'any') return true;
  const ov = typeof ovr === 'function' ? ovr() : 50, a = ageNow(), er = typeof expectedRole === 'function' ? expectedRole(x.id, 'senior') : { k: 1 };
  if (r === 'chiave') return er.k >= 2 && ov >= x.str + 1;
  if (r === 'tit') return er.k >= 2;
  if (r === 'chioccia') return a >= 29 && (x.youth || 40) >= 50;
  if (r === 'promessa') return a <= 23 && x.str >= ov - 1;
  return true;
}

/* V.0.60.1 — posti di lavoro per zona: città, regione, distanza da casa e se serve trasferirsi */
const PROV_REG = (() => { const R0 = {
  'Piemonte': 'TO VC NO CN AT AL BI VB', "Valle d'Aosta": 'AO', 'Lombardia': 'VA CO SO MI BG BS PV CR MN LC LO MB', 'Trentino-Alto Adige': 'BZ TN',
  'Veneto': 'VR VI BL TV VE PD RO', 'Friuli-Venezia Giulia': 'UD GO TS PN', 'Liguria': 'IM SV GE SP', 'Emilia-Romagna': 'PC PR RE MO BO FE RA FC RN',
  'Toscana': 'MS LU PT FI LI PI AR SI GR PO', 'Umbria': 'PG TR', 'Marche': 'PU AN MC AP FM', 'Lazio': 'VT RI RM LT FR', 'Abruzzo': 'AQ TE PE CH',
  'Molise': 'CB IS', 'Campania': 'CE BN NA AV SA', 'Puglia': 'FG BA TA BR LE BT', 'Basilicata': 'PZ MT', 'Calabria': 'CS CZ RC KR VV',
  'Sicilia': 'TP PA ME AG CL EN CT RG SR', 'Sardegna': 'SS NU CA OR SU' }; const o = {}; for (const r in R0) R0[r].split(' ').forEach(s => o[s] = r); return o; })();
let _cregC = null, _cgeo = null;
function cityReg(city) {
  if (!city || typeof PROV === 'undefined') return '';
  const p = PROV[city]; if (p) return PROV_REG[p] || '';
  _cregC = _cregC || {}; if (_cregC[city] != null) return _cregC[city];
  if (!_cgeo) { _cgeo = {}; CITIES.forEach(c => { if (_cgeo[c[0]] == null) _cgeo[c[0]] = c[1]; }); }
  const g = _cgeo[city], l = LON[city]; let best = '', bd = 1e9;
  if (g != null && l != null) for (const n in PROV) { const gg = _cgeo[n], ll = LON[n]; if (gg == null || ll == null) continue; const d = (gg - g) * (gg - g) + ((ll - l) * 1.4) * ((ll - l) * 1.4); if (d < bd) { bd = d; best = PROV_REG[PROV[n]] || ''; } }
  return (_cregC[city] = best);
}
function jobHome() { const v = S.vita; return v && v.home && v.home.geo != null ? v.home : S.player; }
function jobGeo(c) {
  if (c.nat) { const paese = (FXN[c.nat] && FXN[c.nat].paese) || c.nat; return { city: c.city, reg: paese, km: 9999, mv: 'estero', mvT: 'trasferimento all\'estero' }; }
  const h = jobHome(), km = h && h.geo != null && !h.nat ? Math.round(cityDist(c, h) * 11) : 9999;
  return { city: c.city, reg: cityReg(c.city), km, mv: km <= 60 ? 'casa' : km <= 150 ? 'pend' : 'tras', mvT: km <= 60 ? 'da casa' : km <= 150 ? 'pendolare' : 'serve trasferirsi' };
}
const JOB_Z = { any: 'Tutte le zone', casa: 'Vicino a casa (entro 60 km)', pend: 'Senza trasferirmi (entro 150 km)', reg: 'Nella mia regione', nord: 'Nord Italia', centro: 'Centro Italia', sud: 'Sud e isole', ita: 'Solo Italia', estero: 'Solo estero' };
function jobFilt(h) { h.jf = h.jf || { z: 'any', lic: 0 }; return h.jf; }
function jobOk(c, f, ok) {
  if (f.lic && !ok) return false;
  const g = jobGeo(c), z = f.z || 'any';
  if (z === 'any') return true; if (z === 'estero') return !!c.nat; if (c.nat) return false;
  if (z === 'ita') return true; if (z === 'casa') return g.km <= 60; if (z === 'pend') return g.km <= 150;
  if (z === 'reg') return g.reg && g.reg === cityReg(jobHome().city || jobHome().citta);
  if (PROV_REG && Object.values(PROV_REG).includes(z)) return g.reg === z;
  return agZoneOk(c, z);
}
function jobFiltHTML(h, n, tot) {
  const f = jobFilt(h), regs = jobRegs(), hc = jobHome();
  return `<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;margin:4px 0 8px"><select data-jfz style="width:auto">${Object.entries(jobZones()).map(([k, t]) => `<option value="${k}" ${f.z === k ? 'selected' : ''}>${esc(t)}</option>`).join('')}${regs.length ? '<optgroup label="Regione">' : ''}${regs.map(r => `<option value="${esc(r)}" ${f.z === r ? 'selected' : ''}>${esc(r)}</option>`).join('')}${regs.length ? '</optgroup>' : ''}</select>
    <label class="mute" style="font-size:.85rem"><input type="checkbox" data-jfl ${f.lic ? 'checked' : ''} style="width:auto"> solo dove ho i requisiti</label>
    <span class="mute" style="font-size:.8rem">${n} su ${tot} · casa: ${esc((hc && (hc.city || hc.citta)) || '')}${(r => r ? ' (' + esc(r) + ')' : '')(hc ? orHome() === 'ITA' ? cityReg(hc.city || hc.citta) : dvReg(hc) : '')}</span></div>`;
}
function jobGeoCell(c) { const g = jobGeo(c); return `<b>${esc(g.city)}</b>${g.reg ? `<br><span class="mute" style="font-size:.78rem">${esc(g.reg)}</span>` : ''}`; }
function jobMoveCell(c) { const g = jobGeo(c); return `${g.km < 9999 ? g.km + ' km<br>' : ''}<span class="${g.mv === 'casa' ? 'ok-t' : g.mv === 'pend' ? '' : 'bad-t'}" style="font-size:.78rem">${esc(g.mvT)}</span>`; }
if (typeof document !== 'undefined') {
  document.addEventListener('change', e => {
    const t = e.target; if (!t || !t.matches || !(t.matches('[data-jfz]') || t.matches('[data-jfl]'))) return;
    const h = S.mode === 'coach' ? S.coach : S.exec; if (!h) return; const f = jobFilt(h);
    if (t.matches('[data-jfz]')) f.z = t.value; else f.lic = t.checked ? 1 : 0;
    saveLocal(); render();
  });
}

/* V.0.164.0: quello che dicono le società dipende dal momento dell'anno: a luglio la stagione è finita e il mercato è aperto */
function agPoi() { return S.week > END_WEEK || S.week <= 2 ? 'riparliamo a stagione iniziata' : 'riparliamo a fine stagione'; }
function agEsito(ok, x) {
  const w = S.week, s = typeof tsSess === 'function' ? tsSess(x) : mkSess(x.tier), gioca = w >= 2 && w < END_WEEK, L = ['ti conoscono e ti piacciono', 'mi hanno chiesto i tuoi numeri'], N = ['per ora no, sono coperti nel tuo ruolo', 'non è il profilo che cercano', 'non hanno budget'];
  if (ok) return pick(L.concat(gioca ? ['interessati, ti fanno seguire', 'vogliono vederti dal vivo'] : ['interessati, si guardano le tue partite della stagione scorsa', s.open ? 'ne parlano con l\'allenatore in questi giorni' : 'si rifanno vivi quando apre il mercato']));
  return pick(N.concat(s.open ? [w > END_WEEK || w <= 5 ? 'prima devono vendere, poi si vede' : 'a mercato aperto pensano prima a chi deve partire'] : w > END_WEEK ? ['aspettano l\'apertura del mercato', 'stanno ancora scegliendo l\'allenatore'] : w >= 25 ? ['aspettano la fine della stagione'] : ['fino al mercato di gennaio non si muovono'.replace('gennaio', x.tier > 2 && !x.nat ? 'dicembre' : 'gennaio')]));
}
