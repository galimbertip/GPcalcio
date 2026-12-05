/* GPverse — GP Calcio — richieste alla società (V.0.9.0)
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
    const money = r.big ? clamp(1.25 - c.tier * 0.06, 0.6, 1.2) / (r.big === 2 ? 1.4 : 1) : 1;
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
      if (t.roster.length > 28) { const w = t.roster.slice().sort((a, b) => a.ovr - b.ovr).slice(0, t.roster.length - 28); t.roster = t.roster.filter(x => !w.includes(x)); }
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
      else addMsg(ds, 'Contratto: per ora no', 'Del prolungamento ne riparliamo a fine stagione.');
    } else if (r.k === 'min') {
      const good = fid >= 55 || vm >= 6.4;
      yes = good ? R() < 0.7 : R() < 0.3;
      if (yes) { p.fid = clamp(p.fid + 6, 0, 100); p.morale = clamp(p.morale + 4, 0, 100); txt = 'Il mister ti ha ascoltato: "Hai ragione, nelle prossime partite avrai più spazio. Fammi vedere che ho fatto bene."'; }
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
