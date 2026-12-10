/* GP Calcio — vita di squadra e relazioni (V.0.11.0)
   - Rapporti uno a uno con i compagni (amico, buon rapporto, freddo, rivale, mentore) e gruppi dello spogliatoio (veterani e giovani, il senatore).
   - Iniziative proposte da te (pizzata, cena, calcetto, serata Champions, grigliata, gita, compleanno, gruppo WhatsApp, scherzo,
     allenamento extra, discoteca, visita benefica): chi viene e chi no, costi, rischi, effetti.
   - Inviti e richieste che arrivano dai compagni, interviste e conferenze stampa con il tono delle risposte, social e giornali locali.
   - Calendario della squadra oltre le partite: ritiro estivo, tornei estivi e notturni, presentazione ai tifosi, cena di Natale,
     festa promozione, discorso del capitano.
   - Da allenatore: conferenze stampa prima e dopo la partita e iniziative per il gruppo (cena, giornata libera, ritiro punitivo...). */

/* ---------- rapporti con i compagni ---------- */
function relMap() { return S.rel || (S.rel = {}); }
function relOf(x) { const m = relMap(), k = String(x.id); if (m[k] == null) m[k] = x.amico ? 50 : Math.round(gauss() * 6); return m[k]; }
function relAdd(x, d) {
  if (!x) return 0; const m = relMap(), k = String(x.id); const v = clamp(relOf(x) + d, -100, 100); m[k] = Math.round(v);
  if (v >= 45) x.amico = true; else if (v < 25 && x.amico) x.amico = false;
  return v;
}
function relTag(x) {
  const v = relOf(x), age = ageNow();
  if (v >= 35 && x.eta >= age + 7 && age < 26) return ['mentore', '🎓', 'ok-t'];
  if (v >= 45) return ['amico', '🤝', 'ok-t'];
  if (v >= 18) return ['buon rapporto', '', 'ok-t'];
  if (v <= -35) return ['rivale', '⚡', 'bad-t'];
  if (v <= -12) return ['freddo', '', 'bad-t'];
  return ['normale', '', 'mute'];
}
function mates() { const r = typeof evRoster === 'function' && evRoster(); return r ? r.list.filter(x => !x.gone) : []; }
function senatore() { const l = mates(); return l.length ? l.slice().sort((a, b) => b.eta - a.eta || b.ovr - a.ovr)[0] : null; }
function groupRel() {
  const l = mates(), age = ageNow(), avg = a => a.length ? Math.round(a.reduce((s, x) => s + relOf(x), 0) / a.length) : null;
  if (S.player.status === 'youth') return null;
  return { vet: avg(l.filter(x => x.eta >= 29)), gio: avg(l.filter(x => x.eta <= 22)), all: avg(l), age };
}
const relWord = v => v == null ? '—' : v >= 30 ? 'ottimo' : v >= 12 ? 'buono' : v > -12 ? 'normale' : v > -30 ? 'freddo' : 'teso';

/* ---------- iniziative proposte da te ---------- */
const INIZ = [
  { k: 'pizza', n: 'Pizzata di squadra', d: 'Tutti in pizzeria dopo l\'allenamento.', age: 8, cost: 25, sp: 3, mor: 3, att: 0.75 },
  { k: 'cena', n: 'Cena di squadra al ristorante', d: 'Serata lunga: fa gruppo, ma se c\'è partita in settimana occhio all\'orario.', age: 16, cost: 45, sp: 4, mor: 4, att: 0.65, late: 0.25 },
  { k: 'calcetto', n: 'Calcetto o padel tra compagni', d: 'Partitella tra amici nel giorno libero. Un po\' di tecnica, un piccolo rischio di farsi male.', age: 10, cost: 10, sp: 3, mor: 2, att: 0.6, inj: 0.04, attr: { tec: 0.1 } },
  { k: 'champions', n: 'Serata Champions a casa tua', d: 'Tutti sul divano a vedere la partita (solo nelle settimane di Champions).', age: 15, cost: 30, sp: 3, mor: 3, att: 0.55, when: () => S.cups && S.cups.euro && S.cups.euro.some(e => e.id === 'UCL' && (e.lw.includes(S.week) || (e.ko || []).some(k => k.includes(S.week)))) },
  { k: 'grigliata', n: 'Grigliata', d: 'In campagna o in giardino, a fine stagione o in estate.', age: 12, cost: 35, sp: 4, mor: 4, att: 0.6, when: () => S.week >= 36 || S.week <= 2 },
  { k: 'gita', n: 'Giornata al lago o in montagna', d: 'Una giornata intera insieme: possibile solo in sosta o in estate.', age: 12, cost: 60, sp: 5, mor: 5, att: 0.5, when: () => S.week === 17 || S.week === 18 || S.week > END_WEEK },
  { k: 'compleanno', n: 'Festa per il tuo compleanno', d: 'Solo nel mese del tuo compleanno. Inviti tutta la squadra.', age: 7, cost: 80, sp: 5, mor: 6, att: 0.7, perSeason: 1, when: () => new Date(S.player.nascita).getMonth() === curDate().getMonth() },
  { k: 'whatsapp', n: 'Crei il gruppo WhatsApp della squadra', d: 'Se non c\'è ancora: una volta per squadra. Diventi il punto di riferimento (e dei vocali alle 2 di notte).', age: 12, cost: 0, sp: 2, mor: 1, att: 0.95, perClub: 1 },
  { k: 'extra', n: 'Allenamento extra di gruppo nel giorno libero', d: 'Chi vuole crescere viene. Il mister apprezza, le gambe un po\' meno.', age: 13, cost: 0, sp: 2, fid: 2, att: 0.45, cond: -2, attr: { det: 0.15 } },
  { k: 'scherzo', n: 'Organizzi uno scherzo nello spogliatoio', d: 'Può far ridere tutti… o finire male.', age: 9, cost: 5, sp: 3, mor: 2, att: 0.9, risk: 0.3 },
  { k: 'disco', n: 'Serata in discoteca', d: 'Si fa tardi. Se ti fotografano a due giorni dalla partita, il mister non sarà contento.', age: 18, cost: 50, sp: 4, mor: 5, att: 0.6, late: 0.5, photo: 0.3 },
  { k: 'benefica', n: 'Visita in ospedale pediatrico o in una scuola', d: 'Porti la squadra a trovare i bambini. Per capitani e giocatori conosciuti.', age: 17, cost: 0, sp: 2, rep: 3, fid: 2, att: 0.5, req: () => S.player.status === 'senior' && (S.player.captain || S.player.vice || S.player.rep >= 30) }];
const inizCost = it => ageNow() < 16 ? 0 : it.cost;   // da ragazzino pagano mamma e papà
function inizState(it) {
  const p = S.player, c = myClub(), L = S.iniz || (S.iniz = { last: -99, k: {} }), now = S.season * 60 + S.week, age = ageNow();
  if (!c || p.status === 'free' || p.status === 'retired') return 'Non sei in una squadra';
  if (age < it.age) return 'Dai ' + it.age + ' anni';
  if (p.injury > 3 && (it.k === 'calcetto' || it.k === 'extra')) return 'Sei infortunato';
  if (it.req && !it.req()) return 'Serve essere capitano o conosciuto';
  if (it.when && !it.when()) return 'Non in questo periodo';
  if (it.perClub && L.k[it.k + ':' + c.id]) return 'Già fatto in questa squadra';
  if (it.perSeason && L.k[it.k + ':s' + S.season]) return 'Già fatta quest\'anno';
  if (now - L.last < 2) return 'Hai appena organizzato qualcosa';
  if (L.k[it.k] && now - L.k[it.k] < 6) return 'Rifatta da poco: aspetta qualche settimana';
  if (inizCost(it) && p.money < inizCost(it)) return 'Non hai abbastanza soldi';
  return '';
}
function inizDo(k) {
  const it = INIZ.find(x => x.k === k); if (!it) return '';
  const why = inizState(it); if (why) return why;
  const p = S.player, c = myClub(), L = S.iniz, now = S.season * 60 + S.week, age = ageNow();
  L.last = now; L.k[k] = now; if (it.perClub) L.k[k + ':' + c.id] = 1; if (it.perSeason) L.k[k + ':s' + S.season] = 1;
  const l = mates(), sp = p.sp == null ? 50 : p.sp;
  const went = [], no = [];
  l.forEach(x => { const pr = clamp(it.att + (sp - 50) / 160 + relOf(x) / 160 + (p.captain ? 0.08 : 0) - (x.eta >= 31 && age < 22 ? 0.1 : 0), 0.05, 0.98); (R() < pr ? went : no).push(x); });
  const share = l.length ? went.length / l.length : 1;
  const fx = { money: -inizCost(it), sp: 0, morale: 0 };
  const lines = [];
  if (l.length && share < 0.3 && it.att < 0.9) {
    fx.sp = -1; fx.morale = -3; lines.push(it.k === 'whatsapp' ? `Nel gruppo sono entrati in pochi (${went.length} su ${l.length}): resta quasi muto.` : `Sono venuti in pochi (${went.length} su ${l.length}): un mezzo flop.`);
  } else {
    fx.sp = Math.max(1, Math.round(it.sp * (0.5 + share * 0.5) * (1.15 - sp / 120))); fx.morale = it.mor || 0;
    if (it.fid) fx.fid = it.fid; if (it.rep) fx.rep = it.rep; if (it.attr) fx.attr = it.attr; if (it.cond) fx.cond = it.cond;
    lines.push(it.k === 'whatsapp' ? `Nel gruppo sono entrati ${went.length} compagni su ${l.length}${went.length < l.length ? ': qualcuno non ha WhatsApp o non vuole notifiche' : ''}.` : `C'erano ${went.length} compagni su ${l.length}.`);
  }
  went.forEach(x => relAdd(x, rint(2, 5) * (relOf(x) > 40 ? 0.5 : 1)));
  // imprevisti
  const soon = typeof hasMatchIn === 'function' && hasMatchIn(S.week + 1);
  if (it.late && soon && R() < it.late) { fx.cond = (fx.cond || 0) - 5; fx.fid = (fx.fid || 0) - 3; lines.push('Si è fatto tardi e in settimana c\'è la partita: il mister l\'ha saputo.'); }
  if (it.photo && R() < it.photo) { fx.fid = (fx.fid || 0) - 5; fx.rep = (fx.rep || 0) - 1; lines.push('Una foto della serata gira sui social: la società vi richiama tutti.'); }
  if (it.inj && R() < it.inj) { p.injury = Math.max(p.injury || 0, rint(1, 2)); p.injuryName = 'distorsione alla caviglia'; lines.push('Una storta in un contrasto: starai fermo qualche giorno.'); }
  if (it.risk && R() < it.risk) { const v = went.length ? pick(went) : null; if (v) relAdd(v, -18); fx.sp -= 2; fx.fid = (fx.fid || 0) - 2; lines.push(`Lo scherzo è andato storto${v ? ': ' + mateName(v) + ' non l\'ha presa bene' : ''}.`); }
  else if (went.length >= 3 && R() < 0.2) { const v = pick(went); relAdd(v, 15); lines.push(`Hai legato molto con ${mateName(v)}.`); }
  if (went.length && R() < 0.05 && it.k !== 'whatsapp') { const a = pick(went), b = pick(l); if (b !== a) { relAdd(a, -12); lines.push(`${mateName(a)} ha litigato con te per una sciocchezza.`); } }
  const sen = senatore(); if (sen && went.includes(sen)) { relAdd(sen, 3); fx.sp += 1; lines.push(it.k === 'whatsapp' ? `C'è anche ${mateName(sen)}, il senatore dello spogliatoio, che ha scritto subito «bravo»: conta.` : `È venuto anche ${mateName(sen)}, il senatore dello spogliatoio: conta.`); }
  else if (sen && l.length > 6) lines.push(it.k === 'whatsapp' ? `${mateName(sen)}, il senatore, non è entrato nel gruppo.` : `${mateName(sen)}, il senatore, non è venuto.`);
  const eff = evFx(fx);
  const txt = lines.join(' ') + (eff.length ? ' (' + eff.join(', ') + ')' : '');
  const PR = it.k === 'whatsapp' ? ['Nel gruppo: ', ' Non sono entrati: '] : ['Presenti: ', ' Assenti: '];
  addMsg('Spogliatoio', it.n, txt + (went.length ? '\n\n' + PR[0] + went.slice(0, 8).map(mateName).join(', ') + (went.length > 8 ? ' e altri ' + (went.length - 8) : '') + '.' + (no.length && no.length <= 6 ? PR[1] + no.map(mateName).join(', ') + '.' : '') : ''));
  (S.inizLog = S.inizLog || []).unshift({ s: S.season, w: S.week, n: it.n, t: lines[0] || '' }); if (S.inizLog.length > 12) S.inizLog.pop();
  return it.n + ': ' + (lines[0] || 'fatto');
}

/* ---------- inviti, richieste, media (eventi in Posta) ---------- */
const relMate = f => { const l = mates().filter(x => !f || f(x)); if (!l.length) return null; l.sort((a, b) => relOf(b) - relOf(a)); return R() < 0.6 ? l[0] : pick(l); };
const INVITI = [['al suo compleanno', 30, 8], ['a una partita di calcetto', 10, 10], ['a mangiare una pizza', 20, 8], ['alla festa di laurea della sorella', 40, 18], ['a vedere la partita al bar', 15, 15],
  ['al battesimo del figlio', 60, 22], ['al suo matrimonio', 150, 25], ['a pescare la domenica mattina', 0, 12], ['a una sagra di paese', 20, 12]];
EVENTS.push(
  { k: 'invito', once: 12, from: (c, d) => d.name, when: c => c.hasClub && c.age >= 8, t: (c, d) => d.name + ' ti invita ' + d.what,
    prep: c => { const x = relMate(); if (!x) return null; const l = INVITI.filter(v => c.age >= v[2] && (v[2] < 20 || x.eta >= 24)); const v = pick(l); return { id: x.id, name: mateName(x), what: v[0], cost: v[1] }; },
    b: (c, d) => `${d.name} ti scrive: "Ci sei? Mi farebbe piacere."`, def: 1,
    o: [['Ci vado', (c, m) => { relAdd(mateById(m.data.id), rint(8, 14)); return { money: -m.data.cost, sp: 1, morale: 2 }; }, 'Bella giornata: il rapporto si rafforza.'],
        ['Mi invento una scusa', (c, m) => { relAdd(mateById(m.data.id), -6); return {}; }, 'Ci è rimasto un po\' male.']] },
  { k: 'aiuto', once: 6, from: (c, d) => d.name, when: c => c.hasClub && c.age >= 13, t: (c, d) => d.name + ' ti chiede una mano',
    prep: () => { const x = relMate(z => relOf(z) >= 15); if (!x) return null; return { id: x.id, name: mateName(x), why: pick(['gioca poco e sta pensando di smettere', 'ha problemi a casa e non dorme', 'ha litigato con il mister', 'è in crisi dopo un errore decisivo', 'deve scegliere se accettare un lavoro che lo porterebbe lontano']) }; },
    b: (c, d) => `${d.name} ${d.why}. Ti chiede di parlarne, lontano dallo spogliatoio.`, def: 2,
    o: [['Ci passo la serata e lo ascolto', (c, m) => { relAdd(mateById(m.data.id), 15); return { sp: 2, morale: -1 }; }, 'Ti ringrazia: ora siete davvero amici.'],
        ['Gli consiglio di parlarne con il mister', (c, m) => { relAdd(mateById(m.data.id), -4); return { fid: 2 }; }, 'Ci va, ma un po\' deluso: si aspettava di più da te.'],
        ['Non ho tempo', (c, m) => { relAdd(mateById(m.data.id), -12); return { sp: -1 }; }, 'Non te lo dimenticherà facilmente.']] },
  { k: 'senatore', once: 3, from: (c, d) => d.name, when: c => c.senior && c.inSeason && c.age >= 18, t: 'Il senatore parla a nome della squadra',
    prep: () => { const x = senatore(); return x && x.eta >= 28 ? { id: x.id, name: mateName(x), what: pick(['chiedere alla società i premi partita arretrati', 'dire al mister che i carichi di lavoro sono troppi', 'chiedere di spostare l\'allenamento del sabato alla mattina', 'difendere un compagno escluso dal mister']) } : null; },
    b: (c, d) => `${d.name}, il giocatore più esperto dello spogliatoio, vuole ${d.what}. Cerca l'appoggio dei compagni.`, def: 1,
    o: [['Mi schiero con lui', (c, m) => { relAdd(mateById(m.data.id), 12); return R() < 0.5 ? { sp: 4, fid: -3, _r: 'La squadra fa fronte comune: il mister incassa, ma prende nota.' } : { sp: 3, fid: 1, _r: 'La richiesta passa: il gruppo ne esce più unito.' }; }, ''],
        ['Resto neutrale', {}, 'Ognuno per sé.'],
        ['Mi schiero con il mister', (c, m) => { relAdd(mateById(m.data.id), -15); return { fid: 5, sp: -4 }; }, 'Il mister apprezza; nello spogliatoio qualcuno ti guarda storto.']] },
  { k: 'mentore', once: 1, from: (c, d) => d.name, when: c => c.hasClub && c.age >= 15 && c.age <= 22 && c.senior, t: 'Un veterano ti prende sotto la sua ala',
    prep: c => { const x = mates().filter(z => z.eta >= c.age + 9 && z.ruolo === S.player.ruolo).sort((a, b) => b.ovr - a.ovr)[0] || mates().filter(z => z.eta >= c.age + 9)[0]; return x ? { id: x.id, name: mateName(x) } : null; },
    b: (c, d) => `${d.name} ti ferma dopo l'allenamento: "Hai qualità. Se vuoi, resta dopo con me: ti insegno quello che ho imparato in tanti anni."`, def: 0,
    o: [['Grazie, ci sto', (c, m) => { relAdd(mateById(m.data.id), 30); return { attr: { dec: 0.3, pos: 0.2, det: 0.2 }, fid: 2, sp: 2 }; }, 'Un mentore vale più di tante sedute.'],
        ['Faccio da solo', (c, m) => { relAdd(mateById(m.data.id), -8); return {}; }, 'Ci resta male.']] },
  { k: 'clan', once: 2, from: 'Spogliatoio', when: c => c.senior && c.inSeason && c.age >= 18, t: 'Due gruppi nello spogliatoio',
    prep: () => { const g = groupRel(); return g && g.vet != null && g.gio != null ? {} : null; },
    b: () => 'I veterani e i più giovani non si parlano più: a cena due tavoli, in campo musi lunghi. Qualcuno deve fare da ponte.', def: 2,
    o: [['Faccio da ponte: cena tutti insieme', () => { mates().forEach(x => relAdd(x, 3)); return { sp: 4, money: -40, morale: 2 }; }, 'Non è stato facile, ma il gruppo torna uno.'],
        ['Sto con i veterani', () => { mates().forEach(x => relAdd(x, x.eta >= 29 ? 8 : -6)); return { fid: 1 }; }, 'I senatori ti considerano dei loro.'],
        ['Sto con i giovani', () => { mates().forEach(x => relAdd(x, x.eta <= 22 ? 8 : -6)); return {}; }, 'I ragazzi ti vedono come un punto di riferimento.'],
        ['Non mi immischio', { sp: -1 }, 'Il clima resta pesante.']] },
  // media
  { k: 'stampaGol', once: 10, from: 'Ufficio stampa', when: c => c.senior && c.age >= 16 && c.lastGoal && c.tier <= 4, t: 'Intervista dopo il gol',
    b: c => `Hai segnato e ${c.tier <= 2 ? 'le televisioni' : 'il giornale locale'} ti vuole${c.tier <= 2 ? 'no' : ''} sentire. Che tono usi?`, def: 0,
    o: [['Calmo: "Il gol è della squadra"', { sp: 2, fid: 1, rep: 1 }, 'Risposta da professionista.'],
        ['Deciso: "Voglio arrivare in alto"', { rep: 3, fid: -2, morale: 2 }, 'Il titolo ti fa pubblicità; il mister avrebbe preferito meno proclami.'],
        ['Polemico: "L\'arbitro ci ha negato un rigore enorme"', () => R() < 0.3 ? { rep: 2, money: -Math.max(100, Math.round((S.player.contract ? S.player.contract.salary : 2000) * 0.02)), _r: 'Il giudice sportivo ti multa per le dichiarazioni.' } : { rep: 2, sp: 1, _r: 'I tifosi ti adorano, il designatore un po\' meno.' }, ''],
        ['Scherzoso: dedica a sorpresa', { sp: 3, morale: 3, rep: 1 }, 'La clip gira sui social: simpatia generale.']] },
  { k: 'vigilia', once: 6, from: 'Ufficio stampa', when: c => c.senior && c.matchSoon && !c.out && c.age >= 19 && (c.captain || c.rep >= 35) && c.tier <= 3, t: 'Conferenza stampa della vigilia',
    b: 'Domani c\'è una partita importante: la società ti manda in conferenza stampa con il mister.', def: 0,
    o: [['Calmo e rispettoso degli avversari', { fid: 2, rep: 1 }, 'Nessuna polemica, tutto tranquillo.'],
        ['Carico: "Domani la vinciamo"', { morale: 4, sp: 2, hot: 1 }, 'La squadra è carica… forse troppo.'],
        ['Provocatorio verso gli avversari', () => ({ rep: 2, fid: -3, hot: 1, sp: 1, _r: 'Gli avversari appendono le tue parole nello spogliatoio: sarà una battaglia.' }), ''],
        ['Scherzoso', { sp: 2, morale: 2 }, 'Sala stampa divertita.']] },
  { k: 'social', once: 6, from: 'Social', when: c => c.hasClub && c.age >= 14 && c.tier >= 3 && c.playedLast, t: 'Il post dopo la partita',
    b: 'Dopo la partita il profilo della squadra e il giornale online del paese parlano di te. Cosa pubblichi?', def: 0,
    o: [['Foto con i compagni: "Avanti così"', { sp: 2, rep: 1 }, 'Like e commenti dei compagni.'],
        ['Una storia solo su di te', { rep: 2, sp: -2 }, 'Qualche compagno commenta con ironia.'],
        ['Rispondo ai critici nei commenti', () => R() < 0.5 ? { rep: -2, fid: -3, _r: 'Discussione infinita: la società ti chiede di cancellare.' } : { rep: 2, morale: 2, _r: 'Li hai zittiti con classe.' }, ''],
        ['Non pubblico niente', {}, 'Meglio parlare in campo.']] },
  { k: 'discorso', once: 4, from: 'Il tuo istinto', when: c => c.senior && c.captain && c.matchSoon && !c.out && c.inSeason, t: 'Il discorso del capitano',
    b: 'Prima della partita il mister lascia la parola a te, nello spogliatoio.', def: 0,
    o: [['Parlo del gruppo e del sacrificio', { sp: 3, morale: 3, fid: 1 }, 'Silenzio, poi un urlo tutti insieme.'],
        ['Carico a mille', { morale: 4, hot: 1, sp: 2 }, 'Si esce dallo spogliatoio con il sangue agli occhi.'],
        ['Due parole tattiche', { fid: 2, sp: 1 }, 'Chiaro e concreto.']] },
  // calendario della squadra (non casuali: li manda lifeWeek)
  { k: 'ritiro', from: (c, d) => 'Mister ' + c.coach, when: () => false, t: (c, d) => 'Ritiro estivo ' + d.dove,
    b: (c, d) => `${d.pro ? 'Dieci giorni' : 'Tre giorni'} di ritiro ${d.dove}: doppie sedute, test atletici e serate insieme.${d.pro ? ' Ci sono anche i tifosi in vacanza a vedere gli allenamenti.' : ''} Come lo affronti?`, def: 1,
    o: [['Do tutto, anche nelle doppie', () => R() < 0.1 ? { cond: 4, fid: 4, _r: 'Hai spinto tanto: un affaticamento ti ferma qualche giorno, ma il mister ha visto.', inj: 1 } : { cond: 6, fid: 5, sp: 2, attr: { sta: 0.2 } }, 'Il mister ti indica come esempio.'],
        ['Ritmo giusto e serate in gruppo', () => { mates().forEach(x => R() < 0.4 && relAdd(x, 5)); return { cond: 4, sp: 4, fid: 1 }; }, 'Il ritiro fa gruppo.'],
        ['Me la prendo comoda', { cond: 1, fid: -5, sp: -1 }, 'Il preparatore ti ha segnato sul taccuino.']] },
  { k: 'notturno', once: 8, from: 'Amici del paese', when: c => c.summer && c.age >= 15 && (c.tier >= 4 || c.youth) && !c.injury, t: 'Torneo notturno',
    b: 'Gli amici del bar ti vogliono nella squadra del torneo notturno del paese: partite alle 22, premi in denaro, mezzo paese a bordo campo.', def: 1,
    o: [['Ci sto', () => R() < 0.12 ? { money: 0, rep: 1, _r: 'Un brutto colpo alla caviglia: proprio a ridosso della preparazione. Il mister non è contento.', fid: -4, inj: 2 } : { money: rint(50, 200), rep: 2, morale: 4, _r: 'Gol, applausi e qualche euro: in paese ti conoscono tutti.' }, ''],
        ['Il mister non vuole: rinuncio', { fid: 2 }, 'Il mister apprezza la serietà.']] },
  { k: 'natale', from: (c, d) => d.cap || 'I compagni', when: () => false, t: 'Cena di Natale della squadra',
    b: 'C\'è la cena di Natale con squadra, staff e dirigenti, e qualcuno propone il Babbo Natale segreto.', def: 1,
    o: [['Vado e partecipo al Babbo Natale segreto', () => { mates().forEach(x => R() < 0.3 && relAdd(x, 4)); return { sp: 4, morale: 4, money: -45 }; }, 'Il tuo regalo è stato il più votato.'],
        ['Vado', { sp: 3, morale: 3, money: -30 }, 'Bella serata.'],
        ['Salto, torno dai miei', { sp: -3, morale: 1 }, 'Qualcuno lo ha notato.']] });

/* ---------- appuntamenti della squadra durante l'anno (calciatore) ---------- */
const RITIRI_FX = { GER: ['a Tegernsee', 'a Rottach-Egern', 'a Kitzbühel (Austria)', 'a Bad Ragaz (Svizzera)', 'a Herzogenaurach', 'a Bad Wiessee'], ENG: ['a St George\'s Park', 'in Algarve (Portogallo)', 'a Marbella (Spagna)', 'in Austria, a Seefeld'],
  ESP: ['a Marbella', 'a Las Rozas', 'a Benidorm', 'in Austria, a Bad Ragaz', 'a Pinatar'], FRA: ['a Tignes', 'a Évian-les-Bains', 'a Divonne-les-Bains', 'a Le Touquet', 'in Austria'], POR: ['in Algarve', 'a Lagos', 'a Óbidos', 'in Svizzera'],
  NED: ['a Zeist', 'in Austria, a Mittersill', 'a Papendal', 'in Germania'], BEL: ['a Tubize', 'in Olanda', 'in Austria'], SCO: ['in Spagna', 'in Austria', 'a St Andrews'], TUR: ['ad Antalya', 'a Bolu', 'in Austria'],
  SUI: ['a Bad Ragaz', 'a Crans-Montana', 'in Austria'], AUT: ['a Saalfelden', 'a Bad Waltersdorf', 'a Kitzbühel'], GRE: ['in Austria', 'in Olanda', 'ad Atene'], BRA: ['a Teresópolis', 'ad Atibaia'], ARG: ['a Ezeiza', 'a Pilar'], USA: ['a IMG Academy (Florida)', 'in California'] };
const RITIRI = ['a Moena', 'a Pinzolo', 'a Folgaria', 'a Castel di Sangro', 'a Bormio', 'a Sestola', 'a Roccaraso', 'a Ponte di Legno', 'a Livigno', 'a Pieve di Cadore', 'a Rovereto', 'a Bressanone'];
const TORNEI_E = ['Trofeo', 'Memorial', 'Quadrangolare', 'Torneo dell\'Amicizia', 'Coppa della Fiera'];
function lifeWeek() {
  const p = S.player, c = myClub(); if (!p || !c || p.status === 'free' || p.status === 'retired') return;
  const age = ageNow(), sen = p.status === 'senior', w = S.week;
  const ev = k => EVENTS.find(e => e.k === k);
  // ritiro estivo (fine luglio)
  if (w === 48 && (sen || age >= 14) && !(p.injury > 2)) {
    const pro = c.nat ? true : c.tier <= 3, fxR = c.nat ? RITIRI_FX[c.nat] : null;   // V.0.25.7: all'estero il ritiro è nei posti del paese
    spawnEvent(ev('ritiro'), { dove: c.nat ? (fxR ? pick(fxR) : 'al centro sportivo di ' + c.city) : pro ? pick(RITIRI) : 'al centro sportivo ' + (R() < 0.5 ? 'di ' + c.city : 'in collina'), pro });
  }
  // amichevoli e tornei estivi (agosto)
  if (w === 51 && (sen || age >= 12)) {
    const ts = shuffle((sen ? itc() : ytc()).filter(x => x.id !== c.id && Math.abs(x.tier - c.tier) <= 2 && cityDist(x, c) < 12)).slice(0, 3);
    if (ts.length) {
      const nm = pick(TORNEI_E) + ' ' + (R() < 0.5 ? 'Città di ' + c.city : c.city), rs = ts.map(x => { const [a, b] = simMatch(c.str + 1, x.str); return `${c.name} – ${x.name} ${a}-${b}`; });
      const played = !(p.injury > 0) && R() < clamp(0.45 + p.fid / 120, 0.3, 0.95), v = played ? Math.round(clamp(6.1 + gauss() * 0.6 + (ovr() - c.str) / 15, 4.5, 9) * 2) / 2 : null;
      if (played) p.fid = clamp(p.fid + (v - 6.2) * 2, 0, 100);
      addMsg('Segreteria — ' + c.name, 'Amichevoli estive: ' + nm, `Prima dell'inizio della stagione la squadra ha giocato il torneo «${nm}»:\n${rs.join('\n')}\n\n${played ? 'Hai giocato, voto ' + v + (v >= 6.5 ? ': il mister prende nota.' : '.') : 'Non hai giocato.'}`);
    }
  }
  // presentazione ai tifosi (fine agosto)
  if (w === 52 && sen && c.tier <= 4) addMsg('Società — ' + c.name, 'Presentazione della squadra', `In piazza ${aCity(c.city).replace(/^(a|ad) /, 'a ')} la presentazione ai tifosi: maglie nuove, sciarpate e la foto ufficiale.${p.captain ? ' Da capitano hai preso la parola: applausi.' : ''}`);
  // cena di Natale
  if (w === 16 && (sen || age >= 12)) { const cap = mates().find(x => x.cap); spawnEvent(ev('natale'), { cap: cap ? mateName(cap) : null }); }
  // festa per la promozione o la coppa
  if (w === 41) {
    const h = S.hist[S.hist.length - 1];
    if (h && h.note && /Promossa|Campione|Ripescata/.test(h.note) && h.presPS > 0) { spAdd(4); p.morale = clamp(p.morale + 6, 0, 100); mates().forEach(x => relAdd(x, 3)); addMsg('Spogliatoio', 'Festa!', `${h.note}: carosello per le strade, bagno nella fontana e una notte che non dimenticherete. Lo spogliatoio è più unito che mai.`); }
  }
  // i rapporti con il tempo tornano un po' verso la normalità; il rivale per il posto si fa sentire
  if (w % 4 === 0) { const m = relMap(); mates().forEach(x => { const k = String(x.id); if (m[k] != null && Math.abs(m[k]) > 10) m[k] = Math.round(m[k] * 0.93); }); }
  if (sen && w % 6 === 3) { const r = mates().filter(x => x.ruolo === p.ruolo && Math.abs(x.ovr - ovrOf(p.attrs, p.ruolo)) < 4); if (r.length) relAdd(pick(r), -2); }
}

/* ---------- allenatore: conferenze stampa e iniziative per il gruppo ---------- */
function cBoard(d) { const co = C_(); if (co.board) co.board.conf = clamp(co.board.conf + d, 0, 100); }
EVENTS.push(
  { k: 'c_pre', from: 'Ufficio stampa', when: () => false, t: (c, d) => 'Conferenza stampa: vigilia contro ' + d.opp,
    b: (c, d) => `Si gioca contro ${d.opp}${d.big ? ', una delle squadre più forti' : ''}. I giornalisti chiedono come la affronterete.`, def: 0,
    o: [['Calmo: rispetto per l\'avversario', () => sfx({ intesa: 1, rep: 0.5, _r: 'Nessun titolo, nessun problema.' }), ''],
        ['Deciso: "Giochiamo per vincere"', () => sfx({ tmor: 4, boost: 0.2, _r: 'La squadra ha letto le tue parole: carica.' }), ''],
        ['Polemico con la Lega e gli arbitri', () => { if (typeof cMem === 'function') cMem('arbitro'); if (R() < 0.3) { S.player.money = Math.max(0, S.player.money - 1500); cBoard(-3); return sfx({ tmor: 2, rep: 1, _r: 'Multa del giudice sportivo (1.500 €) e la società non gradisce.' }); } return sfx({ tmor: 3, rep: 1, _r: 'Fai quadrato attorno alla squadra.' }); }, ''],
        ['Scherzoso, per togliere pressione', () => sfx({ tmor: 3, intesa: 1, _r: 'Sala stampa divertita, squadra serena.' }), '']] },
  { k: 'c_post', from: (c, d) => 'Ufficio stampa' + (d.gio ? ' · domanda di ' + d.gio : ''), when: () => false,
    t: (c, d) => (d.r === 'v' ? 'Conferenza stampa dopo la vittoria' : d.r === 'n' ? 'Conferenza stampa dopo il pareggio' : 'Conferenza stampa dopo la sconfitta') + (d.opp ? ' con ' + d.opp : ''),
    b: (c, d) => d.q || `Partita finita ${d.score || ''}: le domande dei giornalisti.`, def: 0,
    o: [0, 1, 2, 3].map(i => [(c, d) => (d.a || CPOST.sconf.a)[i][0], (c, m) => cPostFx(m.data, i), '']) });
/* conferenza stampa dopo la partita: la domanda dipende da come è andata (vittoria larga o sofferta, impresa,
   fine della crisi, pareggio, sconfitta pesante, crisi con voci di esonero) e le risposte hanno senso per quella domanda */
const GIORN = ['la Gazzetta', 'il Corriere dello Sport', 'Tuttosport', 'la radio locale', 'la tv regionale', 'il quotidiano della città', 'un sito di tifosi', 'Sky'];
const CPOST = {
  svolta: { q: ['Dopo settimane difficili arriva la vittoria {s}. È la svolta?', 'Si respira, finalmente: {s} contro {o}. Cosa è cambiato?'], a: [
    ['Un passo, non ancora la svolta: testa bassa e lavorare', { tmor: 2, intesa: 2, bd: 1, r: 'Messaggio equilibrato: la società apprezza la calma.' }],
    ['Sì, da oggi si cambia marcia', { tmor: 5, bd: -1, r: 'La squadra si carica, ma ora tutti si aspettano continuità.' }],
    ['Il merito è dei ragazzi: non hanno mai smesso di crederci', { tmor: 4, intesa: 3, r: 'Lo spogliatoio apprezza.' }],
    ['Qualcuno ci aveva dato per morti: oggi ha avuto la risposta', { tmor: 4, rep: -1, bd: -1, r: 'Frase che fa titolo: la stampa non la prende bene.' }]] },
  larga: { q: ['{s} a {o}: una vittoria larga. Siete i più forti?', 'Partita dominata, {s}. Dove può arrivare questa squadra?'], a: [
    ['Restiamo umili: domenica si riparte da zero', { tmor: 1, intesa: 2, r: 'Nessun calo di tensione.' }],
    ['Possiamo puntare in alto, non mi nascondo', { tmor: 5, bd: 2, rep: 1, exp: 1, r: 'Entusiasmo in città, ma ora l\'asticella si alza.' }],
    ['Elogio chi ha giocato meno: oggi hanno dato tutto anche loro', { tmor: 3, intesa: 3, r: 'Le riserve si sentono parte del gruppo.' }],
    ['Rispetto per {o}: oggi è girato tutto bene a noi', { rep: 1, tmor: 1, r: 'Signorilità apprezzata.' }]] },
  impresa: { q: ['Battere {o}, sulla carta più forte: un\'impresa. Come ci siete riusciti?', 'Avete fatto lo sgambetto a {o}. Era preparata così?'], a: [
    ['Abbiamo studiato bene la partita: è il lavoro della settimana', { rep: 2, bd: 1, r: 'Ti riconoscono la mano dell\'allenatore.' }],
    ['È la vittoria dei tifosi: ci hanno spinto loro', { tmor: 3, bd: 2, r: 'La curva canta il tuo nome.' }],
    ['Nessuna impresa: siamo forti anche noi', { tmor: 4, rep: 1, exp: 1, r: 'Squadra carica; le attese salgono.' }],
    ['Un po\' di fortuna c\'è stata, inutile negarlo', { tmor: -1, rep: 1, r: 'Onestà apprezzata dai giornalisti, meno dai giocatori.' }]] },
  corta: { q: ['Vittoria sofferta, {s}. È mancato qualcosa?', '{s} contro {o}, ma che fatica nel finale. Preoccupato?'], a: [
    ['Contano i tre punti: queste partite si vincono così', { tmor: 2, r: 'Pragmatismo: la squadra è d\'accordo.' }],
    ['Sì, nel finale ci siamo abbassati troppo: ci lavoreremo', { intesa: 3, tmor: -1, r: 'Autocritica costruttiva: in settimana si lavora su quello.' }],
    ['Bravi i difensori e il portiere: oggi la partita l\'hanno vinta loro', { tmor: 3, r: 'La difesa ringrazia.' }],
    ['Abbiamo sprecato troppo: potevamo chiuderla prima', { tmor: -2, boost: 0.15, r: 'Gli attaccanti incassano: in settimana più cattiveria sotto porta.' }]] },
  pari: { q: ['{s} con {o}: punto guadagnato o occasione persa?', 'Un pareggio, {s}. Soddisfatto?'], a: [
    ['Punto guadagnato: muove la classifica', { tmor: 2, r: 'Squadra serena.' }],
    ['Occasione persa: dovevamo vincerla', { tmor: -2, boost: 0.15, r: 'Messaggio chiaro: si pretende di più.' }],
    ['Bene la reazione, meno l\'approccio', { intesa: 2, r: 'Analisi giusta: si riparte dai primi minuti.' }],
    ['L\'arbitro ci ha tolto qualcosa', { tmor: 2, ref: 1, r: '' }]] },
  pesante: { q: ['{s}: una sconfitta pesante. Cosa è successo?', 'Travolti da {o}, {s}. Come si riparte?'], a: [
    ['Mi prendo tutte le responsabilità: ho sbagliato io', { bd: 3, tmor: 2, rep: 1, r: 'La società apprezza; i giocatori ti sono grati.' }],
    ['Così non si può: qualcuno non ha la testa giusta', { tmor: -6, boost: 0.3, bd: 1, r: 'Scossa forte: chi si offende, chi si sveglia.' }],
    ['Da domani si lavora il doppio', { tmor: -1, forma: 2, intesa: 2, r: 'Settimana dura in arrivo.' }],
    ['Merito di {o}: oggi erano più forti', { tmor: 1, rep: 1, bd: -1, r: 'Onesto, ma la società voleva più grinta.' }]] },
  crisi: { q: ['Un\'altra sconfitta. Si parla già di esonero: si sente in discussione?', 'Il presidente era in tribuna, faccia scura. Teme per la panchina?'], a: [
    ['Sono sereno: la società sa cosa stiamo costruendo', { bd: 1, tmor: 1, r: 'Calma ostentata.' }],
    ['Ho fiducia totale nei ragazzi: ne usciamo insieme', { tmor: 5, intesa: 2, r: 'Lo spogliatoio si stringe attorno a te.' }],
    ['Se il problema sono io, faccio un passo indietro', { bd: 4, tmor: -2, r: 'Il presidente ti rinnova la fiducia, per ora.' }],
    ['Abbiamo troppi infortunati e una rosa corta', { bd: -3, tmor: 1, r: 'La società non gradisce le lamentele in pubblico.' }]] },
  sconf: { q: ['Sconfitta {s} con {o}: cosa non ha funzionato?', '{s}: delusione. È mancata la cattiveria?'], a: [
    ['Difendo i miei giocatori: hanno dato tutto', { tmor: 5, intesa: 2, r: 'I giocatori apprezzano.' }],
    ['Critico la squadra: così non va', { tmor: -6, boost: 0.3, bd: 2, r: 'Messaggio forte: qualcuno si offende, qualcuno si sveglia.' }],
    ['Mi prendo le responsabilità', { tmor: 2, rep: 1, bd: 3, r: 'Risposta da allenatore vero: la società apprezza.' }],
    ['Me la prendo con l\'arbitro', { tmor: 3, ref: 1, r: '' }]] }
};
function cPostMake(lr, cupName) {
  const co = C_(), r = lr.gf > lr.ga ? 'v' : lr.gf === lr.ga ? 'n' : 'p', mg = Math.abs(lr.gf - lr.ga);
  const prev = S.myRes.filter(x => x.coach && x.season === S.season).slice(-4, -1), lostRun = prev.filter(x => x.gf < x.ga).length, winless = prev.length && prev.every(x => x.gf <= x.ga);
  const oc = S.clubs.find(c => c.name === lr.opp), mine = club(co.job.clubId), stronger = oc && oc.str > mine.str + 3;
  let tp = r === 'v' ? (winless && prev.length >= 2 ? 'svolta' : stronger ? 'impresa' : mg >= 3 ? 'larga' : mg === 1 ? 'corta' : pick(['corta', 'larga'])) : r === 'n' ? 'pari' : (lostRun >= 2 ? 'crisi' : mg >= 3 ? 'pesante' : 'sconf');
  if (co.lastPost === tp && r === 'v' && tp !== 'svolta') tp = tp === 'corta' ? 'larga' : 'corta';   // non sempre la stessa domanda
  co.lastPost = tp;
  const T = CPOST[tp], sc = lr.gf + '-' + lr.ga, fill = x => x.replace(/\{s\}/g, sc).replace(/\{o\}/g, lr.opp);
  return { r, tp, opp: lr.opp + (cupName ? ' · ' + cupName.split(' · ')[0] : ''), gio: pick(GIORN), q: (cupName ? cupName.split(' · ')[0] + '. ' : '') + fill(pick(T.q)), a: T.a.map(([l, fx]) => [fill(l), fx]) };
}
function cPostFx(d, i) {
  const o = (d.a || CPOST.sconf.a)[i]; if (!o) return '';
  const mk = { 'sconf:1': 'critica', 'pesante:1': 'critica', 'sconf:0': 'difesa', 'crisi:1': 'difesa', 'svolta:2': 'difesa', 'sconf:3': 'arbitro', 'pari:3': 'arbitro', 'larga:1': 'promessa', 'impresa:2': 'promessa', 'pesante:0': 'resp', 'sconf:2': 'resp', 'crisi:2': 'resp' }[d.tp + ':' + i];   // V.0.26.1: le parole tornano
  if (mk && typeof cMem === 'function') cMem(mk, mk === 'promessa' ? { at: bondNow() + rint(8, 12) } : null);
  const f = Object.assign({}, o[1]);
  if (f.bd) cBoard(f.bd);
  if (f.exp && C_().board) C_().board.hype = (C_().board.hype || 0) + 1;
  if (f.ref) { if (R() < 0.35) { S.player.money = Math.max(0, S.player.money - 2000); f.r = 'Il giudice sportivo ti multa: 2.000 €.'; } else f.r = 'Alibi servito: la squadra ci si aggrappa.'; }
  if (typeof condStress === 'function' && f.tmor) condStress(f.tmor < -3 ? 8 : f.tmor >= 4 ? -4 : 0);
  return sfx({ tmor: f.tmor, intesa: f.intesa, forma: f.forma, boost: f.boost, rep: f.rep, _r: f.r });
}
const CINIZ = [
  { k: 'cena', n: 'Cena di squadra', d: 'Tutti insieme, staff compreso.', fx: { tmor: 6, intesa: 3 }, cost: 300 },
  { k: 'libero', n: 'Giornata libera', d: 'Un giorno di riposo in più: testa e gambe.', fx: { forma: 5, tmor: 3, intesa: -1 } },
  { k: 'punitivo', n: 'Ritiro punitivo', d: 'Dopo una sconfitta: tutti in albergo fino alla partita.', fx: { tmor: -5, intesa: 3, boost: 0.3 }, board: 2, req: () => { const r = S.myRes[S.myRes.length - 1]; return r && r.gf < r.ga; }, reqTxt: 'Solo dopo una sconfitta' },
  { k: 'team', n: 'Team building al lago o in montagna', d: 'Giochi di squadra e una giornata all\'aria aperta. In sosta o in estate.', fx: { intesa: 6, tmor: 4 }, cost: 800, when: () => S.week === 17 || S.week === 18 || S.week > END_WEEK || S.week <= 1 },
  { k: 'video', n: 'Video motivazionale prima della partita', d: 'I momenti migliori della stagione e i messaggi delle famiglie.', fx: { tmor: 5, boost: 0.2 } },
  { k: 'benefica', n: 'Visita benefica (ospedale o scuola)', d: 'Fa bene al gruppo e all\'immagine della società.', fx: { tmor: 2, rep: 1.5 }, board: 3 }];
function cInizState(it) {
  const co = C_(), j = co && co.job; if (!j || j.role !== 'capo' || !co.team) return 'Solo da primo allenatore';
  const L = co.iniz || (co.iniz = { last: -99, k: {} }), now = S.season * 60 + S.week;
  if (it.req && !it.req()) return it.reqTxt || 'Non ora';
  if (it.when && !it.when()) return 'Non in questo periodo';
  if (now - L.last < 2) return 'Hai appena fatto un\'iniziativa';
  if (L.k[it.k] && now - L.k[it.k] < 6) return 'Rifatta da poco';
  return '';
}
function cInizDo(k) {
  const it = CINIZ.find(x => x.k === k); if (!it) return '';
  const why = cInizState(it); if (why) return why;
  const co = C_(), now = S.season * 60 + S.week; co.iniz.last = now; co.iniz.k[k] = now;
  const lvl = TIERS[club(co.job.clubId).tier].pro ? 1 : 0.3;
  const r = sfx(Object.assign({}, it.fx));
  if (it.board) cBoard(it.board);
  const cost = it.cost ? Math.round(it.cost * (0.5 + lvl)) : 0;
  addMsg('Spogliatoio', it.n, (it.d + ' ' + r._r).trim() + (cost ? ` La società ha pagato ${eur(cost)}.` : ''));
  return it.n + ': fatto';
}
function lifeCoachWeek() {
  const co = C_(), j = co && co.job; if (!j || j.role !== 'capo' || !co.team || j.team !== 'S') return;
  if (S.msgs.some(m => m.type === 'event' && m.state === 'open' && /^c_/.test(m.ev || ''))) return;
  const ev = k => EVENTS.find(e => e.k === k), comp = jobComp();
  const lr = S.myRes[S.myRes.length - 1];
  // coppe: la partita di questa settimana (vigilia prima, conferenza dopo: l'ordine lo tiene la settimana a tappe)
  const cupLM = (S.weekMatches || []).find(x => x.week === S.week && x.season === S.season && x.compId == null && x.comp !== 'Amichevole' && (x.h === j.clubId || x.a === j.clubId));
  if (cupLM && !(lr && lr.week === S.week && lr.coach)) {
    const me = cupLM.h === j.clubId ? 0 : 1, oppId = me === 0 ? cupLM.a : cupLM.h, on = lmClub(oppId);
    const gf = me === 0 ? cupLM.M.gh : cupLM.M.ga, ga = me === 0 ? cupLM.M.ga : cupLM.M.gh;
    if (R() < 0.3) spawnEvent(ev('c_pre'), { opp: on.name + ' (' + cupLM.comp.split(' · ')[0] + ')', big: on.str > club(j.clubId).str + 3 });
    if (R() < 0.4) { spawnEvent(ev('c_post'), cPostMake({ gf, ga, opp: on.name, week: S.week, coach: true }, cupLM.comp)); return; }
    return;
  }
  if (lr && lr.week === S.week && lr.coach && R() < 0.3) { spawnEvent(ev('c_post'), cPostMake(lr)); return; }
  if (comp && comp.weeks.includes(S.week + 1) && R() < 0.18) {
    const r = comp.rounds[comp.weeks.indexOf(S.week + 1)], m = r && r.find(x => x.includes(j.clubId));
    if (m) { const o = m[0] === j.clubId ? m[1] : m[0]; spawnEvent(ev('c_pre'), { opp: club(o).name, big: club(o).str > club(j.clubId).str + 3 }); }
  }
}

/* ---------- interfaccia ---------- */
function spogHTML() {
  const p = S.player, c = myClub();
  if (!c || p.status === 'free') return `<div class="card"><p class="mute">Senza squadra non c'è spogliatoio. Le iniziative tornano quando firmi.</p></div>`;
  const l = mates().slice().sort((a, b) => relOf(b) - relOf(a)), sen = senatore(), g = groupRel();
  const rows = l.map(x => { const t = relTag(x), v = relOf(x); return `<tr><td>${esc(mateName(x))}${x === sen ? ' <span class="pill">senatore</span>' : ''}</td><td>${ROLES[x.ruolo].name}</td><td class="n">${x.eta}</td><td class="${t[2]}">${t[1]} ${t[0]}</td><td class="n">${v > 0 ? '+' : ''}${v}</td></tr>`; }).join('');
  const it = INIZ.map(x => { const why = inizState(x); return `<tr><td><b>${esc(x.n)}</b><br><span class="mute" style="font-size:.82rem">${esc(x.d)}${inizCost(x) ? ' · ' + eur(inizCost(x)) : x.cost ? ' · pagano i tuoi' : ''}</span></td><td class="n"><button class="${why ? '' : 'pri'}" data-iz="${x.k}" ${why ? 'disabled title="' + esc(why) + '"' : ''}>${why ? esc(why) : 'Organizza'}</button></td></tr>`; }).join('');
  const log = (S.inizLog || []).slice(0, 6).map(x => `<tr><td class="mute">${seasonLabel(x.s)} · sett. ${x.w}</td><td>${esc(x.n)}</td><td class="mute">${esc(x.t)}</td></tr>`).join('');
  return `<div class="grid">
   <div class="card hl"><h3>Lo spogliatoio</h3><div class="kv">
     <span>Rapporto con il gruppo</span><span>${confBar(p.sp == null ? 50 : p.sp)}</span>
     <span>Fiducia del mister</span><span>${confBar(p.fid)}</span>
     ${sen ? `<span>Senatore</span><span>${esc(mateName(sen))} (${sen.eta} anni) · con te: ${relTag(sen)[0]}</span>` : ''}
     ${g ? `<span>Con i veterani</span><span>${relWord(g.vet)}</span><span>Con i giovani</span><span>${relWord(g.gio)}</span>` : ''}
     <span>Ruolo</span><span>${p.captain ? 'capitano' : p.vice ? 'vice capitano' : 'giocatore'}</span></div>
     <p class="mute" style="margin:10px 0 0;font-size:.85rem">I rapporti crescono con le iniziative, gli inviti accettati, l'aiuto dato. Calano con liti, scherzi finiti male, inviti rifiutati e con chi ti contende il posto.</p></div>
   <div class="card"><h3>Proponi un'iniziativa</h3><table>${it}</table></div>
   <div class="card"><h3>Rapporti con i compagni</h3><table><tr><th>Compagno</th><th>Ruolo</th><th class="n">Età</th><th>Rapporto</th><th class="n"></th></tr>${rows || '<tr><td class="mute">—</td></tr>'}</table></div>
   ${log ? `<div class="card"><h3>Ultime iniziative</h3><table>${log}</table></div>` : ''}</div>`;
}
function coachSpogHTML() {
  const co = S.coach, t = co.team;
  if (!co.job || co.job.role !== 'capo' || !t) return `<div class="card"><p class="mute">Le iniziative per il gruppo le decide il primo allenatore.</p></div>`;
  const it = CINIZ.map(x => { const why = cInizState(x); return `<tr><td><b>${esc(x.n)}</b><br><span class="mute" style="font-size:.82rem">${esc(x.d)}</span></td><td class="n"><button class="${why ? '' : 'pri'}" data-ciz="${x.k}" ${why ? 'disabled' : ''}>${why ? esc(why) : 'Fallo'}</button></td></tr>`; }).join('');
  return `<div class="grid"><div class="card hl"><h3>Il gruppo</h3><div class="kv"><span>Morale</span><span>${confBar(t.morale)}</span><span>Intesa</span><span>${confBar(t.intesa)}</span><span>Forma</span><span>${confBar(t.forma)}</span>${co.board ? `<span>Fiducia della società</span><span>${confBar(co.board.conf)}</span>` : ''}</div>
    <p class="mute" style="margin:10px 0 0;font-size:.85rem">Prima e dopo le partite arrivano in Posta le conferenze stampa: il tono delle risposte muove morale, intesa e società.</p></div>
    <div class="card"><h3>Iniziative per la squadra</h3><table>${it}</table></div>${typeof umHTML === 'function' ? umHTML() : ''}</div>`;
}

/* ---------- V.0.25.5: l'umore dei giocatori e i colloqui (allenatore) ----------
   Ogni giocatore ha il suo umore: sale se gioca quanto si aspetta (secondo come si sente nella gerarchia del suo ruolo),
   scende se resta fuori. I colloqui con l'allenatore (elogio, critica, promessa di spazio, più impegno, proposta di
   cessione) lo spostano; le promesse vanno mantenute. L'umore di tutti pesa sul morale del gruppo. */
const UM_T = { lode: 'Elogialo', crit: 'Critica le sue prestazioni', prom: 'Promettigli più spazio', imp: 'Chiedigli più impegno', via: 'Digli che può cercarsi un\'altra squadra' };
function umExp(x, t) {   // quanto si aspetta di giocare: titolari 0,8, alternative 0,4, gli altri 0,15
  if (x.ger && typeof GER !== 'undefined' && GER[x.ger]) return GER[x.ger][1];   // V.0.25.8: la gerarchia che hai dichiarato
  const same = t.roster.filter(y => y.ruolo === x.ruolo && !(y.rest > 0)).sort((a, b) => b.ovr - a.ovr), i = same.indexOf(x), n = (typeof XI_N !== 'undefined' && XI_N[x.ruolo]) || 3;
  return i < n ? 0.8 : i < n * 2 ? 0.4 : 0.15;
}
function umMatch(xi) {
  const t = S.coach && S.coach.team; if (!t) return;
  const ids = new Set(xi.map(x => x.id));
  t.roster.forEach(y => { y.pl6 = ((y.pl6 == null ? 0.5 : y.pl6) * 5 + (ids.has(y.id) ? 1 : 0)) / 6; });
}
function umWeek() {
  const co = S.coach, j = co && co.job, t = co && co.team; if (!j || j.role !== 'capo' || !t || !t.roster.length) return;
  const now = S.season * 60 + S.week, inSeason = S.week >= 2 && S.week <= END_WEEK;
  let sum = 0;
  t.roster.forEach(x => {
    if (x.um == null) x.um = rint(55, 75);
    if (inSeason && x.pl6 != null) x.um += ((x.pl6 - umExp(x, t)) * 5) + (t.morale - 60) * 0.03 + (x.inj > 0 ? 0.5 : 0);
    x.um += (62 - x.um) * 0.035;
    const P = x.prom;
    if (P && now >= P.w) {   // la promessa: è stata mantenuta?
      delete x.prom;
      if ((x.pl6 || 0) >= 0.5) { x.um += 6; addMsg('Spogliatoio', 'Promessa mantenuta: ' + x.cognome, `${x.nome} ${x.cognome} ha avuto lo spazio che gli avevi promesso: ti ringrazia e si sente parte del progetto.`); }
      else { x.um -= 22; t.morale = clamp(t.morale - 3, 10, 100); addMsg('Spogliatoio', 'Promessa non mantenuta: ' + x.cognome, `Avevi promesso più spazio a ${x.nome} ${x.cognome}, ma ha giocato poco. È furioso e nello spogliatoio se ne parla: la tua parola vale meno.`); }
    }
    x.um = clamp(x.um, 0, 100); sum += x.um;
    if (x.um < 25 && (!x.umW || now - x.umW >= 10) && inSeason) { x.umW = now;
      addMsg('Spogliatoio', x.cognome + ' è scontento', `${x.nome} ${x.cognome} (${ROLES[x.ruolo] ? ROLES[x.ruolo].name.toLowerCase() : x.ruolo}) gioca poco e non lo nasconde: musi lunghi in allenamento e qualche frecciata ai compagni. Un colloquio (Spogliatoio → Colloqui) potrebbe servire, o forse è meglio lasciarlo andare.`); }
  });
  const avg = sum / t.roster.length;
  t.morale = clamp(t.morale + (avg - 60) * 0.02, 10, 100);   // l'umore di tutti pesa sul gruppo
  // V.0.26.2: chi ti ha prestato un giocatore controlla che giochi
  if (inSeason && S.week >= 8) t.roster.filter(x => x.loanIn && x.pl6 != null && x.pl6 < 0.35 && (!x.lwW || now - x.lwW >= 8)).forEach(x => { x.lwW = now;
    const o = x.from != null && club(x.from) ? club(x.from) : null;
    addMsg('Direttore sportivo' + (o ? ' — ' + o.name : ''), 'Fate giocare ' + x.cognome, `${x.nome} ${x.cognome} ve l'abbiamo dato in prestito per farlo giocare, e invece sta quasi sempre fuori. Se continua così, ci penseremo due volte prima di prestarvi altri giocatori.`); if (co.board) co.board.conf = clamp(co.board.conf - 1, 0, 100); });
}
function umTalk(id, k) {
  const co = S.coach, t = co.team, x = t && t.roster.find(z => String(z.id) === String(id)); if (!x || !UM_T[k]) return '';
  const now = S.season * 60 + S.week; if (x.umCd && x.umCd > now) return `Con ${x.cognome} hai parlato da poco`;
  x.umCd = now + 3; if (x.um == null) x.um = 62;
  const v = x.vt && x.vt.length ? x.vt.reduce((a, b) => a + b, 0) / x.vt.length : 6, mot = co.attrs.mot || 10, good = v >= 6.5, bad = v < 5.9;
  const chance = clamp(0.45 + mot / 40 + (x.um - 50) / 200, 0.2, 0.95), ok = R() < chance;
  let txt = '';
  if (k === 'lode') { const d = good ? 7 : 2; x.um += d; if (!good) txt = `«Grazie mister, ma so di poter fare meglio.» (umore +${d})`; else txt = `«Grazie, mister: continuo così.» Contento (umore +${d}).`; if (good) t.morale = clamp(t.morale + 1, 10, 100); }
  else if (k === 'crit') { if (bad && ok) { x.um -= 3; x.ovr = Math.round((x.ovr + 0.15) * 100) / 100; txt = `Ha incassato la critica: «Ha ragione, mi rifarò.» Nelle prossime settimane ci metterà qualcosa in più.`; }
    else { x.um -= 10; txt = bad ? `Non l'ha presa bene: «Non sono l'unico a sbagliare.» (umore -10)` : `«Critiche? Sto giocando bene!» Si sente trattato ingiustamente (umore -10).`; } }
  else if (k === 'prom') { x.um += 12; x.prom = { w: now + 5 }; txt = `«Grazie mister, non la deluderò.» Ora però deve giocare almeno metà delle prossime partite: hai 5 settimane per mantenere la promessa.`; }
  else if (k === 'imp') { if (ok) { x.um -= 1; if (x.eta <= 23 && x.pot > x.ovr) x.ovr = Math.min(x.pot, x.ovr + 0.3); txt = `Ha capito il messaggio: si ferma dopo l'allenamento a lavorare di più.`; } else { x.um -= 6; txt = `«Mi alleno già al massimo.» Un po' offeso (umore -6).`; } }
  else if (k === 'via') { x.um -= x.um < 35 ? -8 : 15; const m = typeof cmState === 'function' ? cmState() : null; if (m && m.marks) m.marks[x.id] = 'vendi'; t.morale = clamp(t.morale - (x.ovr >= (t.roster.slice().sort((a, b) => b.ovr - a.ovr)[10] || x).ovr ? 2 : 0), 10, 100);
    txt = x.um >= 40 ? `«Se è così, cerco un'altra squadra.» È sul mercato (Mercato: in vendita).` : `Quasi sollevato: «Meglio così, voglio giocare.» È sul mercato (Mercato: in vendita).`; }
  x.um = clamp(x.um, 0, 100);
  addMsg('Spogliatoio', 'Colloquio con ' + x.nome + ' ' + x.cognome, txt);
  return 'Colloquio fatto: ' + UM_T[k].toLowerCase();
}
function umFace(v) { return v >= 75 ? '😀' : v >= 55 ? '🙂' : v >= 35 ? '😐' : v >= 20 ? '🙁' : '😠'; }
function umHTML() {
  const co = S.coach, t = co.team; if (!co.job || co.job.role !== 'capo' || !t) return '';
  const now = S.season * 60 + S.week;
  const l = t.roster.slice().sort((a, b) => (a.um == null ? 62 : a.um) - (b.um == null ? 62 : b.um));
  return `<div class="card" style="grid-column:1/-1"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Colloqui: l'umore dei giocatori</h3><button id="bStaffM" ${S.coach.smW === now ? 'disabled' : ''}>Riunione dello staff${S.coach.smW === now ? ' (fatta)' : ''}</button></div>
    <table class="stack"><tr><th>Giocatore</th><th>Umore</th><th class="n">Gioca</th><th class="n">Ultimi voti</th><th>Ruolo nella squadra</th><th>Promessa</th><th>Colloquio</th></tr>
    ${l.map(x => { const v = x.um == null ? 62 : Math.round(x.um), cd = x.umCd && x.umCd > now;
      return `<tr><td><b>${esc(x.nome)} ${esc(x.cognome)}</b> <span class="mute">${esc(ROLES[x.ruolo] ? ROLES[x.ruolo].name.toLowerCase() : x.ruolo)}, ${x.eta} anni</span></td>
        <td style="white-space:nowrap">${umFace(v)} ${confBar(v)}</td><td class="n">${x.pl6 == null ? '—' : Math.round(x.pl6 * 100) + '%'}</td>
        <td class="n">${x.vt && x.vt.length ? x.vt.map(z => z.toFixed(1)).join(' ') : '—'}</td><td><select data-ger="${esc(String(x.id))}" style="width:auto">${Object.entries(GER).map(([k, g]) => `<option value="${k}" ${gerOf(x, t) === k ? 'selected' : ''}>${g[0]}</option>`).join('')}</select></td><td>${x.prom ? `<span class="gold">più spazio (scade tra ${x.prom.w - now} sett.)</span>` : ''}</td>
        <td>${cd ? `<span class="mute">tra ${x.umCd - now} sett.</span>` : `<select data-umk="${esc(String(x.id))}" style="width:auto"><option value="">Parla…</option>${Object.entries(UM_T).map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select>`}</td></tr>`; }).join('')}</table>
    <p class="mute" style="font-size:.8rem">«Gioca» è quanto ha giocato nelle ultime partite: un titolare si aspetta di giocare quasi sempre, una riserva meno. Chi gioca meno di quanto si aspetta perde umore; l'umore di tutti pesa sul morale della squadra. Le promesse vanno mantenute: se non lo fai lo sa tutto lo spogliatoio. Un allenatore bravo a motivare convince di più. «Ruolo nella squadra» è la gerarchia che dichiari: fissa quanto si aspetta di giocare (un indispensabile quasi sempre, un giovane da far crescere poco ma con pazienza, un esubero va sul mercato). Promuovere qualcuno lo rende felice, retrocederlo no. La riunione dello staff (una a settimana) ti dice chi è in forma, chi è stanco, chi è infortunato o scontento e quale giovane merita spazio.</p></div>`;
}
function umBind() { document.querySelectorAll('[data-ger]').forEach(s => s.onchange = () => { toast(gerSet(s.dataset.ger, s.value)); saveLocal(); render(); }); if ($('#bStaffM')) $('#bStaffM').onclick = () => { toast(staffMeeting()); saveLocal(); render(); }; document.querySelectorAll('[data-umk]').forEach(s => s.onchange = () => { if (!s.value) return; toast(umTalk(s.dataset.umk, s.value)); saveLocal(); render(); }); }

/* ---------- V.0.25.8: gerarchie dichiarate e riunione di staff (allenatore) ---------- */
const GER = { ind: ['Indispensabile', 0.92], tit: ['Titolare', 0.8], alt: ['Alternativa', 0.5], ris: ['Riserva', 0.25], gio: ['Giovane da far crescere', 0.3], esu: ['Esubero', 0.05] };
function gerOf(x, t) { if (x.ger && GER[x.ger]) return x.ger; const e = umExp0(x, t); return e >= 0.8 ? 'tit' : e >= 0.4 ? 'alt' : 'ris'; }
function umExp0(x, t) { const same = t.roster.filter(y => y.ruolo === x.ruolo && !(y.rest > 0)).sort((a, b) => b.ovr - a.ovr), i = same.indexOf(x), n = (typeof XI_N !== 'undefined' && XI_N[x.ruolo]) || 3; return i < n ? 0.8 : i < n * 2 ? 0.4 : 0.15; }
function gerSet(id, k) {
  const t = S.coach.team, x = t && t.roster.find(z => String(z.id) === String(id)); if (!x || !GER[k]) return '';
  const old = GER[gerOf(x, t)][1], nw = GER[k][1]; x.ger = k; x.um = clamp((x.um == null ? 62 : x.um) + (nw - old) * 25 + (k === 'gio' && x.eta <= 21 ? 4 : 0) - (k === 'esu' ? 10 : 0), 0, 100);
  if (k === 'esu' && typeof cmState === 'function') { const m = cmState(); if (m && m.marks) m.marks[x.id] = 'vendi'; }
  return `${x.cognome}: ${GER[k][0].toLowerCase()}`;
}
function staffMeeting() {
  const co = S.coach, t = co.team, j = co.job; if (!j || j.role !== 'capo' || !t) return '';
  const now = S.season * 60 + S.week; if (co.smW === now) return 'La riunione di questa settimana l\'avete già fatta';
  co.smW = now;
  const avg = x => x.vt && x.vt.length ? x.vt.reduce((a, b) => a + b, 0) / x.vt.length : null;
  const form = t.roster.filter(x => avg(x) != null).sort((a, b) => avg(b) - avg(a)), fat = typeof fatOf === 'function' ? t.roster.filter(x => x.inj === 0).sort((a, b) => fatOf(b) - fatOf(a)).filter(x => fatOf(x) >= 55) : [];
  const sad = t.roster.filter(x => x.um != null && x.um < 40).sort((a, b) => a.um - b.um), inj = t.roster.filter(x => x.inj > 0);
  const nm = x => x.nome + ' ' + x.cognome;
  const L = [];
  if (form.length) L.push('In forma: ' + form.slice(0, 3).map(x => `${nm(x)} (${avg(x).toFixed(1)})`).join(', ') + '. Da recuperare: ' + form.slice(-2).map(x => `${nm(x)} (${avg(x).toFixed(1)})`).join(', ') + '.');
  L.push(fat.length ? 'Il preparatore: stanchi ' + fat.slice(0, 4).map(x => `${nm(x)} (${Math.round(fatOf(x))})`).join(', ') + ' — valuterei un turno di riposo.' : 'Il preparatore: nessuno è in riserva, si può spingere.');
  if (inj.length) L.push('Il medico: fuori ' + inj.map(x => `${nm(x)} (${x.inj} sett.)`).join(', ') + '.');
  L.push(sad.length ? 'Il vice: scontenti ' + sad.slice(0, 3).map(x => nm(x)).join(', ') + '. Un colloquio aiuterebbe.' : 'Il vice: nello spogliatoio l\'umore è buono.');
  const young = t.roster.filter(x => x.eta <= 20 && x.pot && x.pot > x.ovr + 4).sort((a, b) => b.pot - a.pot)[0];
  if (young) L.push(`Il collaboratore tecnico: ${nm(young)} (${young.eta} anni) sta crescendo bene, merita qualche minuto.`);
  t.intesa = clamp(t.intesa + 1, 10, 100);
  addMsg('Staff tecnico', 'Riunione dello staff', L.join('\n\n') + '\n\n(Staff allineato: intesa +1.)');
  return 'Riunione fatta: il resoconto è in Posta';
}
