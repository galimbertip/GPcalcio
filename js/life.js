/* Novanta — vita di squadra e relazioni (V.0.11.0)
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
  { k: 'gita', n: 'Giornata al lago o in montagna', d: 'Una giornata intera insieme: possibile solo quando la squadra non gioca: feste di Natale o estate.', age: 12, cost: 60, sp: 5, mor: 5, att: 0.5, when: () => (S.week === 17 || S.week === 18 || S.week > END_WEEK) && (typeof agState !== 'function' || !agState().match) },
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
    b: (c, d) => c.age < 13 ? `${d.name}, dopo l'allenamento: «Vieni? Mia mamma ha detto di sì, manca solo la tua.»` : `${d.name} ti scrive: "Ci sei? Mi farebbe piacere."`, def: 1,
    o: [['Ci vado', (c, m) => { relAdd(mateById(m.data.id), rint(8, 14)); return { money: -m.data.cost, sp: 1, morale: 2 }; }, 'Bella giornata: il rapporto si rafforza.'],
        ['Mi invento una scusa', (c, m) => { relAdd(mateById(m.data.id), -6); return {}; }, 'Ci è rimasto un po\' male.']] },
  { k: 'aiuto', once: 6, from: (c, d) => d.name, when: c => c.hasClub && c.age >= 13, t: (c, d) => d.name + ' ti chiede una mano',
    prep: () => { const x = relMate(z => relOf(z) >= 15); if (!x) return null; return { id: x.id, name: mateName(x), why: pick(['gioca poco e sta pensando di smettere', 'ha problemi a casa e non dorme', 'ha litigato con il mister', 'è in crisi dopo un errore decisivo', S.player && ageNow() < 18 ? 'rischia di essere bocciato e i suoi vogliono fargli lasciare il calcio' : 'deve scegliere se accettare un lavoro che lo porterebbe lontano']) }; },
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
    o: [['Ci sto', () => R() < 0.12 ? { money: 0, rep: 1, _r: 'Un brutto colpo alla caviglia: proprio a ridosso della preparazione.' + (S.player.status === 'free' ? ' Adesso trovare squadra è più difficile.' : ' Il mister non è contento.'), fid: S.player.status === 'free' ? 0 : -4, inj: 2 } : { money: rint(50, 200), rep: 2, morale: 4, _r: 'Gol, applausi e qualche euro: in paese ti conoscono tutti.' }, ''],
        [() => S.player.status === 'free' ? 'Meglio non rischiare: cerco squadra' : 'Il mister non vuole: rinuncio', () => S.player.status === 'free' ? { cond: 1, _r: 'Farsi male adesso sarebbe un guaio. Ti alleni per conto tuo e aspetti la chiamata giusta.' } : { fid: 2 }, 'Il mister apprezza la serietà.']] },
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
    const ts = shuffle((sen ? orSoc() : orSocY()).filter(x => x.id !== c.id && Math.abs(x.tier - c.tier) <= 2 && orCtx(c.nat, () => cityDist(x, c)) < 12)).slice(0, 3);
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
function cGiorn(c) {   // V.0.166.0: all'estero le domande le fanno i giornali del posto
  if (!c || !c.nat) return pick(GIORN);
  const l = typeof pressFor === 'function' ? pressFor().filter(t => t.nat === c.nat).map(t => t.n) : []; return pick(l.concat(['la radio locale', 'il quotidiano della città', 'un sito di tifosi']));
}
function cPostMake(lr, cupName) {
  const co = C_(), r = lr.gf > lr.ga ? 'v' : lr.gf === lr.ga ? 'n' : 'p', mg = Math.abs(lr.gf - lr.ga);
  const prev = S.myRes.filter(x => x.coach && x.season === S.season).slice(-4, -1), lostRun = prev.filter(x => x.gf < x.ga).length, winless = prev.length && prev.every(x => x.gf <= x.ga);
  const oc = S.clubs.find(c => c.name === lr.opp), mine = club(co.job.clubId), stronger = oc && oc.str > mine.str + 3;
  let tp = r === 'v' ? (winless && prev.length >= 2 ? 'svolta' : stronger ? 'impresa' : mg >= 3 ? 'larga' : mg === 1 ? 'corta' : pick(['corta', 'larga'])) : r === 'n' ? 'pari' : (lostRun >= 2 ? 'crisi' : mg >= 3 ? 'pesante' : 'sconf');
  if (co.lastPost === tp && r === 'v' && tp !== 'svolta') tp = tp === 'corta' ? 'larga' : 'corta';   // non sempre la stessa domanda
  co.lastPost = tp;
  const T = CPOST[tp], sc = lr.gf + '-' + lr.ga, fill = x => x.replace(/\{s\}/g, sc).replace(/\{o\}/g, lr.opp);
  return { r, tp, opp: lr.opp + (cupName ? ' · ' + cupName.split(' · ')[0] : ''), gio: cGiorn(mine), q: (cupName ? cupName.split(' · ')[0] + '. ' : '') + fill(pick(T.q)), a: T.a.map(([l, fx]) => [fill(l), fx]) };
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
      addMsg('Spogliatoio', x.nome + ' ' + x.cognome + ' è scontento', `${x.nome} ${x.cognome} (${ROLES[x.ruolo] ? ROLES[x.ruolo].name.toLowerCase() : x.ruolo}) gioca poco e non lo nasconde: musi lunghi in allenamento e qualche frecciata ai compagni. Un colloquio (Spogliatoio → Colloqui) potrebbe servire, o forse è meglio lasciarlo andare.`); }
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

/* ---------- V.0.27.0: la vita fuori dal campo (tutte le modalità) ----------
   Casa, lavoro o studio (calciatore dilettante), una persona accanto (fidanzati, conviventi, sposati), i figli.
   La serenità pesa: da calciatore sul morale, da allenatore sul gruppo. I trasferimenti lontano pesano sulla famiglia. */
const VITA_NF = ['Giulia', 'Francesca', 'Chiara', 'Sara', 'Martina', 'Alessia', 'Valentina', 'Federica', 'Elisa', 'Silvia', 'Laura', 'Giorgia', 'Ilaria', 'Beatrice', 'Elena', 'Marta', 'Camilla', 'Serena', 'Noemi', 'Arianna', 'Sofia', 'Aurora', 'Greta', 'Alice', 'Ginevra', 'Emma'];
const VITA_NM = ['Luca', 'Marco', 'Andrea', 'Matteo', 'Davide', 'Simone', 'Federico', 'Alessandro', 'Lorenzo', 'Riccardo', 'Tommaso', 'Gabriele', 'Stefano', 'Nicola', 'Pietro', 'Edoardo', 'Leonardo', 'Francesco', 'Giovanni', 'Mattia'];
const VITA_JOBS = ['commessa in un negozio', 'infermiera', 'insegnante', 'impiegata in banca', 'studentessa universitaria', 'parrucchiera', 'architetta', 'fisioterapista', 'avvocata', 'grafica', 'barista', 'ingegnera', 'commercialista', 'educatrice'];
const VITA_JOBS_M = ['commesso in un negozio', 'infermiere', 'insegnante', 'impiegato in banca', 'studente universitario', 'parrucchiere', 'architetto', 'fisioterapista', 'avvocato', 'grafico', 'barista', 'ingegnere', 'commercialista', 'educatore'];
const VITA_HOW = ['vi siete conosciuti a una festa di compleanno', 've l\'ha presentata un compagno di squadra', 'vi siete conosciuti in palestra', 'vi siete incrociati al bar dopo l\'allenamento', 'vi siete conosciuti al matrimonio di un amico', 'vi siete conosciuti in vacanza', 'eravate allo stesso tavolo a una cena di amici'];
function vitaHow(g) {   // V.0.166.0: i compagni di squadra li ha solo chi gioca
  const h = pick(VITA_HOW); return !/^ve l'ha/.test(h) ? h : `ve l'ha presentat${g === 'm' ? 'o' : 'a'} ${vitaWho() === 'player' ? 'un compagno di squadra' : 'un amico comune'}`;
}
const VITA_LAV = {
  calcio: { n: 'Solo calcio', pay: 0, c: 0, g: 1, d: 'Ti dedichi solo al calcio. Senza lavoro, nei dilettanti i soldi sono pochi.' },
  studio: { n: 'Università', pay: -30, c: 0.6, g: 0.98, d: 'Studi: qualche sessione d\'esame pesa, ma ti prepari un futuro dopo il calcio.' },
  part: { n: 'Lavoro part-time', pay: 170, c: 1.8, g: 0.96, d: 'Mezza giornata al lavoro: entrano soldi, ma arrivi agli allenamenti un po\' più stanco.' },
  full: { n: 'Lavoro a tempo pieno', pay: 330, c: 4, g: 0.9, d: 'Otto ore al giorno e poi il campo: soldi veri, ma stanchezza, meno crescita e qualche allenamento saltato per i turni.' }
};
// V.0.31.2: nomi secondo la generazione (e del paese, se vivi all'estero), mai lo stesso nome di chi c'è già nella tua vita; lavori secondo l'età
const VITA_NF_OLD = ['Maria', 'Anna', 'Rosa', 'Patrizia', 'Paola', 'Cinzia', 'Daniela', 'Antonella', 'Roberta', 'Monica', 'Barbara', 'Cristina', 'Simona', 'Stefania', 'Manuela', 'Lucia', 'Tiziana', 'Raffaella', 'Loredana', 'Gabriella', 'Rita', 'Teresa', 'Carla', 'Franca', 'Donatella', 'Marina', 'Sabrina', 'Elisabetta', 'Nadia', 'Ornella'];
const VITA_NM_OLD = ['Giuseppe', 'Antonio', 'Mario', 'Franco', 'Roberto', 'Massimo', 'Maurizio', 'Claudio', 'Paolo', 'Sergio', 'Giorgio', 'Fabio', 'Gianni', 'Bruno', 'Luigi', 'Enzo', 'Walter', 'Renato', 'Carlo', 'Vittorio', 'Alberto', 'Gianluca', 'Fabrizio', 'Stefano', 'Daniele', 'Marcello'];
const VITA_NF_MORE = ['Viola', 'Nicole', 'Rebecca', 'Bianca', 'Matilde', 'Anna', 'Ludovica', 'Vittoria', 'Gaia', 'Irene', 'Caterina', 'Benedetta', 'Rachele', 'Asia', 'Carlotta', 'Lucia', 'Agnese', 'Margherita', 'Angelica', 'Cecilia', 'Debora', 'Veronica', 'Claudia', 'Roberta', 'Jessica', 'Erika'];
const VITA_NM_MORE = ['Gabriele', 'Christian', 'Samuele', 'Diego', 'Emanuele', 'Jacopo', 'Filippo', 'Michele', 'Alessio', 'Daniele', 'Manuel', 'Cristian', 'Paolo', 'Fabio', 'Valerio', 'Enrico', 'Giacomo', 'Antonio', 'Raffaele', 'Vincenzo'];
const VITA_FX_F = { ENG: ['Emily', 'Olivia', 'Sophie', 'Charlotte', 'Amelia', 'Grace', 'Lucy', 'Hannah', 'Jessica', 'Ellie', 'Chloe', 'Megan'], ESP: ['Lucía', 'María', 'Carmen', 'Paula', 'Laura', 'Marta', 'Elena', 'Nerea', 'Alba', 'Irene', 'Cristina', 'Ainhoa'],
  GER: ['Anna', 'Lena', 'Hannah', 'Lea', 'Laura', 'Julia', 'Sarah', 'Katharina', 'Johanna', 'Mia', 'Lisa', 'Sophie'], FRA: ['Camille', 'Léa', 'Chloé', 'Manon', 'Inès', 'Juliette', 'Louise', 'Clara', 'Margaux', 'Pauline', 'Élodie', 'Mathilde'],
  POR: ['Beatriz', 'Mariana', 'Inês', 'Ana', 'Carolina', 'Joana', 'Rita', 'Leonor', 'Sofia', 'Catarina', 'Matilde', 'Marta'], NED: ['Emma', 'Sanne', 'Lotte', 'Anouk', 'Fleur', 'Iris', 'Femke', 'Eva', 'Lieke', 'Noor', 'Sophie', 'Julia'] };
function vitaUsedNames() { const v = S.vita || {}; return new Set([].concat(v.partner ? [v.partner.n] : [], (v.ex || []).map(x => x.n), v.metN || [], v.figli || [], v.amici || [], v.fam ? v.fam.gen.concat(v.fam.fr) : []).map(x => typeof x === 'string' ? x : x.n).concat(S.player ? [S.player.nome] : [])); }
function vitaName(g, age, local) {
  const used = vitaUsedNames(), cid = typeof vitaClubNow === 'function' ? vitaClubNow() : null, c = cid != null && S.clubs[cid], nat = local !== false && c && c.nat;
  let pool;
  if (nat && R() < 0.7) pool = g === 'f' ? VITA_FX_F[nat] : (typeof FXN !== 'undefined' && FXN[nat] && FXN[nat].nomi);
  if (!pool || !pool.length) pool = age >= 45 ? (g === 'f' ? VITA_NF_OLD : VITA_NM_OLD) : (g === 'f' ? VITA_NF.concat(VITA_NF_MORE) : VITA_NM.concat(VITA_NM_MORE));
  const ok = [...new Set(pool)].filter(x => !used.has(x));
  return pick(ok.length ? ok : pool);
}
function vitaJob(g, age) {
  if (age < 19) return g === 'f' ? 'studentessa' : 'studente';
  if (age >= 67) return g === 'f' ? 'pensionata' : 'pensionato';
  const l = (g === 'f' ? VITA_JOBS : VITA_JOBS_M).filter(j => age <= 26 || !/student/.test(j));
  return pick(l);
}
function vitaWho() { return !S.mode || S.mode === 'player' ? 'player' : S.mode; }
function V() {
  if (!S.vita) { const p = S.player; S.vita = { home: { city: p.citta, geo: p.geo, lon: p.lon, nat: p.casaN || null }, ser: 60, job: 'calcio', cerca: (p.orient && ['f', 'm', 'b', '?'].includes(p.orient)) ? p.orient : 'f', partner: null, figli: [], cd: {}, last: -99, cl: vitaClubNow() }; }
  return S.vita;
}
function vitaClubNow() { const w = vitaWho(); if (w === 'player') return S.player.clubId != null ? S.player.clubId : null; if (w === 'coach') return S.coach && S.coach.job ? S.coach.job.clubId : null; return S.exec && S.exec.job ? S.exec.job.clubId : null; }
function vitaKm(cid) { const c = S.clubs[cid], h = V().home; if (!c) return 0; const hAbroad = !!(h && (h.nat || h.geo == null)); if (c.nat) return h && h.city === c.city ? 0 : hAbroad && h.nat === c.nat ? 300 : 1500; if (hAbroad || !h) return h ? 1500 : 0; const d = Math.round(cityDist(c, h) * 11); return isFinite(d) ? d : 1500; }
/* V.0.41.1: la promessa di cercare squadra (o lavoro) vicino alla famiglia diventa un impegno vero:
   il procuratore riceve il mandato, la società ascolta le offerte di chi è vicino, e si sceglie se accettare di scendere di categoria. */
function vitaSeekLabel(d, down) {
  const w = vitaWho() === 'player' ? 'squadra' : 'lavoro', base = d.fam ? `Accetta: ci trasferiamo ${aCity(d.city)}, io cerco ${w} lì` : `Accetta: ti seguo ${aCity(d.city)} e cerco ${w} lì`;
  return base + (down ? ', anche scendendo di categoria' : ', senza scendere di categoria');
}
function vitaSeekKm(sk) { return (sk && sk.km) || 60; }
function vitaNearSeek(x) { const sk = S.vita && S.vita.seek; return !!(sk && x && !x.nat && x.parent == null && cityDist(x, sk) * 11 <= vitaSeekKm(sk) && (sk.down !== 0 || x.tier <= sk.tier)); }
function vitaSeekStart(d, down) {
  const v = V(), who = vitaWho(), cl = vitaClubNow(), c = cl != null ? S.clubs[cl] : null, tier = c ? c.tier : 8;
  const sk = v.seek = { at: bondNow(), city: d.city, geo: d.geo, lon: d.lon, nat: d.nat || null, down: down ? 1 : 0, tier, km: 60 };
  if (!down) {      // al tuo livello entro 60 km potrebbe non esserci nessuno: allora si allarga il raggio
    const n = km => S.clubs.filter(x => (x.nat || null) === (sk.nat || null) && x.parent == null && x.tier <= tier && orKm(x, sk) <= km).length;
    sk.km = n(60) >= 3 ? 60 : n(120) >= 3 ? 120 : n(200) >= 3 ? 200 : 300;   // almeno tre squadre tra cui scegliere
  }
  const lvl = down ? 'in qualsiasi categoria' : (tier <= 0 ? 'in Serie A' : 'dalla ' + TIERS[Math.min(tier, TIERS.length - 1)].name + ' in su');
  let note = sk.km > 60 ? ` Entro 60 km da ${d.city} le squadre del tuo livello sono troppo poche: si cerca fino a ${sk.km} km.` : '';
  const h = typeof agHost === 'function' ? agHost() : null, ag = typeof agOf === 'function' ? agOf() : null;
  if (ag && h && typeof agKinds === 'function' && agKinds().includes('trasf')) {
    const had = h.mand && h.mand.k;
    h.mand = { k: 'trasf', m: 'evid', z: 'casa', naz: [], pref: [], cat: down ? 9 : tier, sal: 0, w: 0, s: S.season, ws: S.week, hits: [], c0: agClubNow(), log: [], fam: 1 };
    note += ` ${had ? 'Il mandato che avevi dato a ' + ag.n + ' è sostituito: ora' : 'Il tuo procuratore, ' + ag.n + ','} cerca ${who === 'player' ? 'una squadra' : 'un posto'} vicino ${aCity(d.city)} ${lvl}.`;
  } else note += ` Le offerte vicino ${aCity(d.city)} (${lvl}) avranno la precedenza${who === 'player' ? '' : ': guarda le panchine e le scrivanie libere in zona'}. Con un procuratore faresti prima.`;
  if (who === 'player' && c && S.player.status === 'senior' && S.player.contract && !S.player.loan && typeof pTied === 'function' && pTied()) {
    S.player.req = 'fam';
    addMsg('Direttore sportivo — ' + c.name, 'La tua famiglia si trasferisce a ' + d.city, `Ho saputo della tua situazione: la famiglia viene prima di tutto. Non ti tratteniamo a ogni costo: ascolteremo le offerte delle squadre vicine ${aCity(d.city)}${down ? '' : ' del tuo livello'}. Sei sotto contratto, quindi si tratta solo quando è aperto il mercato.`);
  }
  return note;
}
function vitaSeekAccept(m, down) {
  const v = V(), pa = v.partner, d = m.data, k = { city: d.city, geo: d.geo, lon: d.lon, nat: d.nat || null }; v.home = k; pa.home = null; pa.conv = pa.conv || true;
  const cl = vitaClubNow(), far = cl != null && vitaKm(cl) > 80; pa.dist = far;
  const note = far ? vitaSeekStart(d, down) : (v.seek = null, '');
  v.moves = (v.moves || 0) + 1; const km = vitaKidsMove();
  return vitaFx({ v: down ? 14 : 12, ser: (far ? -4 : 4) + km.ser, _r: `${pa.n} accetta, felice: «Grazie, davvero.»${km.t}${far ? ' Finché non trovi qualcosa lì, la famiglia la vedi nel weekend.' : ''}` + note });
}
// V.0.44.0: perché un lavoro porterebbe lontano (null: per quel mestiere non succede)
function vitaJobMove(pa) {
  if (!pa || !pa.job) return null; const j = pa.job;
  if (/insegnant/.test(j)) return 'la cattedra di ruolo';
  if (/infermier|fisioterapist/.test(j)) return 'il posto vinto al concorso dell\'ospedale';
  if (/ingegner|architett|avvocat|commercialist|grafic|impiegat. in banca/.test(j)) return 'una promozione nella sede';
  return null;
}
// cosa vuol dire un trasloco per i figli: una frase e quanto pesa sulla serenità
function vitaKidsMove() {
  const k = V().figli.map(f => [f, vitaAge(f.b)]).filter(z => z[1] <= 18); if (!k.length) return { t: '', ser: 0 };
  const sc = k.filter(z => z[1] >= 6), teen = k.filter(z => z[1] >= 13);
  const t = teen.length ? ` ${teen[0][0].n} (${teen[0][1]} anni) non ci voleva credere: lascia la squadra, gli amici, la scuola a metà. Per un po' a casa non ti parlerà.` : sc.length ? ` ${sc.map(z => z[0].n).join(' e ')} ${sc.length > 1 ? 'cambiano' : 'cambia'} scuola e ${sc.length > 1 ? 'salutano' : 'saluta'} gli amici: le prime settimane sono dure.` : ' I bambini sono piccoli: si adattano in fretta.';
  return { t, ser: -(teen.length * 5 + (sc.length - teen.length) * 3 + 1) };
}
// la domenica c'è la partita? (calciatore e allenatore in stagione)
function vitaSunBusy() { const w = vitaWho(); return (w === 'player' && S.player.status !== 'retired' && myClub() || w === 'coach' && S.coach.job) && S.week >= 2 && S.week < END_WEEK ? 1 : 0; }
function vitaKidsTxt() { const k = V().figli.filter(f => vitaAge(f.b) <= 14); return !k.length ? '' : k.length === 1 ? k[0].n : k.length === 2 ? k[0].n + ' e ' + k[1].n : 'i bambini'; }
function vitaPn(g) { return g === 'f' ? { a: 'lei', la: 'la', sua: 'sua', fid: 'la tua ragazza', con: 'compagna', sp: 'tua moglie', o: 'a' } : { a: 'lui', la: 'lo', sua: 'suo', fid: 'il tuo ragazzo', con: 'compagno', sp: 'tuo marito', o: 'o' }; }
/* V.0.154.0: due donne o due uomini si sposano dove la legge lo permette; in Italia (e in qualche altro paese) è un'unione civile; altrove si va a celebrarla in Danimarca */
const RT_MAT = /^(ENG|SCO|WAL|NIR|IRL|FRA|ESP|POR|NED|BEL|LUX|LIE|GER|AUT|SUI|DEN|SWE|NOR|FIN|ISL|MLT|SVN|EST|GRE|AND|ARG|BRA|URU|COL|CHI|MEX|USA|CAN|AUS)$/, RT_CIV = /^(ITA|SMR|CZE|CRO|HRV|HUN|CYP|LVA|LAT|MNE|MCO|MON)$/;
function vpSame(pa) { return !!pa && !!pa.g && pa.g === (S.player && S.player.sesso === 'f' ? 'f' : 'm'); }
function vpRito(pa) { if (!vpSame(pa)) return 'matrimonio'; const h = typeof orHome === 'function' ? orHome() : 'ITA'; return RT_CIV.test(h) ? 'unione civile' : 'matrimonio civile'; }
function vpFuori(pa) { const h = typeof orHome === 'function' ? orHome() : 'ITA'; return vpSame(pa) && !RT_CIV.test(h) && !RT_MAT.test(h); }   // qui non si può: si va a Copenaghen
function vpIl(pa) { const t = vpRito(pa); return (t[0] === 'u' ? 'l\'' : 'il ') + t; }
function vitaStato(pa) { if (!pa) return 'single'; const g = vitaPn(pa.g); return (pa.sp ? (vpSame(pa) && vpRito(pa)[0] === 'u' ? 'uniti civilmente' : pa.g === 'f' && vpSame(pa) ? 'sposate' : 'sposati') + (pa.g === 'f' ? ': è tua moglie' : ': è tuo marito') : pa.conv ? 'convivete' : 'fidanzati') + (pa.dist ? ' · a distanza' : ''); }
function vitaAge(b) { return Math.floor((bondNow() - b) / 52); }
function vitaPlayerJobOk() { const p = S.player, c = myClub(); return vitaWho() === 'player' && (p.status === 'senior' || p.status === 'free') && ageNow() >= 18; }
// effetti: rapporto (v), serenità (ser) e, da calciatore, fiducia e condizione
function vitaFx(o) {
  const v = V(), pa = v.partner, out = {}, txt = [];
  if (o.v && pa) { pa.v = clamp(pa.v + o.v, 0, 100); txt.push('rapporto con ' + pa.n + ' ' + (o.v > 0 ? '+' : '') + o.v); }
  if (o.ser) { v.ser = clamp(v.ser + o.ser, 0, 100); txt.push('serenità ' + (o.ser > 0 ? '+' : '') + o.ser); }
  if (o.money && (o.money > 0 || ageNow() >= 16)) out.money = o.money;
  if (vitaWho() === 'player') { if (o.fid) out.fid = o.fid; if (o.cond) out.cond = o.cond; if (o.morale) out.morale = o.morale; }
  else if (vitaWho() === 'coach' && o.conf && S.coach.board) { S.coach.board.conf = clamp(S.coach.board.conf + o.conf, 0, 100); txt.push('fiducia della società ' + (o.conf > 0 ? '+' : '') + o.conf); }
  if (o._r) out._r = o._r + (txt.length ? ' (' + txt.join(', ') + ')' : '');
  else if (txt.length) out._r = '(' + txt.join(', ') + ')';
  return out;
}
function vitaWedCost() { const m = S.player.money || 0; return { big: Math.max(9000, Math.round(m * 0.3 / 500) * 500), small: Math.max(3500, Math.round(m * 0.1 / 500) * 500) }; }
function vitaSpawn(k, d) { const ev = EVENTS.find(e => e.k === k); if (!ev) return false; const ok = spawnEvent(ev, d || {}); if (ok) { V().cd[k] = bondNow(); V().last = bondNow(); } return ok; }
function vitaOpen() { return S.msgs.some(m => m.type === 'event' && m.state === 'open'); }
function vitaWeek() {
  const v = V(), p = S.player, who = vitaWho(), now = bondNow(), pa = v.partner, age = ageNow();
  if (p.status === 'retired' && who === 'player') return;
  // V.0.41.1: nei salvataggi di prima la promessa «cerco squadra vicino a lei» non aveva effetti: si chiede come cercare
  if (v.seek && v.seek.down == null && !v.seekAsk && !vitaOpen()) { const cl = vitaClubNow(); v.seekAsk = 1; if (cl != null && vitaKm(cl) > 80) vitaSpawn('v_seekq', {}); else v.seek = null; }
  if (typeof socWeek === 'function') socWeek();   // V.0.36.0: social, stampa locale, curva
  if (typeof ddWeek === 'function') { ddWeek(); midReport(); }   // V.0.37.0: Deadline Day e report di metà stagione
  if (typeof vaWeek === 'function') { vaDebWeek(); vaWeek(); }   // V.0.31.0: famiglia e amici
  if (who !== 'player' && typeof memLater === 'function') {   // V.0.29.1: le scelte della vita privata tornano anche da allenatore e dirigente
    const nw = bondNow(), due = (S.later || []).filter(x => x.at <= nw && /^mem:v[A-Z]/.test(x.k));
    if (due.length) { S.later = S.later.filter(x => !due.includes(x)); due.forEach(x => memLater(x)); }
  }
  if (who === 'exec') S.msgs.forEach(m => { if (m.type === 'event' && m.state === 'open' && /^v_/.test(m.ev || '') && (m.exp < S.week || (S.week === 1 && m.exp > 40))) resolveEvent(m.id, -1, true); });
  // trasferimenti: la famiglia
  const cl = vitaClubNow();
  if (cl != null && cl !== v.cl) {
    const km = vitaKm(cl), c = club(cl); v.cl = cl;
    if (age >= 18 && km > 150) {
      if (pa && !pa.dist) vitaSpawn('v_trasf', { km, cn: c.name, city: c.city, nat: dvFuori(c), dove: dvTxt(c) });
      else if (!pa) v.home = { city: c.city, geo: c.geo, lon: c.lon, nat: c.nat || null };
      const sc = v.figli.filter(f => vitaAge(f.b) >= 6 && vitaAge(f.b) <= 18);
      if (sc.length && !(pa && pa.dist)) { v.ser = clamp(v.ser - 6, 0, 100); addMsg('Famiglia', 'Cambio di scuola', `Con il trasferimento a ${c.city} ${sc.map(f => f.n).join(' e ')} ${sc.length > 1 ? 'cambiano' : 'cambia'} scuola e amici. Le prime settimane non sono facili (serenità -6).`); }
    } else if (pa && pa.dist && (km < 80 || (v.seek && c && vitaNearSeek(c)))) { pa.dist = false; v.seek = null; if (S.player && S.player.req === 'fam') S.player.req = null; vitaFx({ v: 8, ser: 8 }); addMsg('Famiglia', 'Di nuovo insieme', `Con la nuova squadra torni vicino a casa: tu e ${pa.n} non dovete più vedervi solo nel weekend.`); }
  }
  // lavoro (calciatore dilettante)
  if (who === 'player' && v.job !== 'calcio') {
    const c = myClub();
    if (!vitaPlayerJobOk()) v.job = 'calcio';
    else if (c && c.tier <= 2 && (v.job === 'part' || v.job === 'full')) { v.job = 'calcio'; addMsg('Famiglia', 'Lasci il lavoro', `Ora sei un professionista al ${c.name}: hai lasciato il lavoro per dedicarti solo al calcio.`); }
    else {
      const L = VITA_LAV[v.job]; p.money = Math.max(0, p.money + L.pay);
      if (v.job === 'full' && inSeason() && R() < 0.12) { p.fid = clamp(p.fid - 1.5, 0, 100); if (!v.cd.turno || now - v.cd.turno > 20) { v.cd.turno = now; addMsg('Lavoro', 'Turno di lavoro', `Questa settimana il turno al lavoro ti ha fatto saltare un allenamento. Il mister ${misterName()} capisce, ma non è contento (fiducia -1,5).`); } }
    }
  }
  // serenità
  let tgt = 55; if (pa) tgt += pa.v >= 60 ? 10 : pa.v < 35 ? -10 : 2; if (pa && pa.dist) tgt -= 6; if (v.figli.length) tgt += 5; if (v.job === 'full' && who === 'player') tgt -= 6;
  if (v.nott && now < v.nott) tgt -= 4;
  v.ser = clamp(v.ser + (tgt - v.ser) * 0.06, 0, 100);
  if (who === 'player') p.morale = clamp(p.morale + (v.ser - 60) * 0.02, 5, 100);
  else if (who === 'coach' && S.coach.team && S.coach.job) S.coach.team.morale = clamp(S.coach.team.morale + (v.ser - 60) * 0.008, 10, 100);
  // il rapporto
  if (pa) {
    pa.v = clamp(pa.v - 0.12 - (pa.dist ? 0.3 : 0) - (v.job === 'full' && who === 'player' ? 0.1 : 0) + (pa.conv && !pa.dist ? 0.15 : 0), 0, 100);
    if (pa.v < 8) { addMsg(pa.n, 'È finita', `${pa.n}: «Ci ho provato, ma non ci sono più. È finita.» Fa male (serenità -15).`); v.ser = clamp(v.ser - 15, 0, 100); v.ex = (v.ex || []).concat([{ n: pa.n, s: S.season }]); v.partner = null; return; }
  }
  if (pa && pa.dist && pa.lav && now - pa.lav > 40 && R() < 0.03) { pa.dist = false; pa.lav = 0; vitaFx({ v: 8, ser: 6 }); addMsg(pa.n, 'Torno a casa', `${pa.n}: «Ho trovato un lavoro vicino a te. Basta treni del venerdì sera!»`); }
  // nascite
  if (v.att && now >= v.att.due) { const a = v.att; v.att = null; const g = a.g || (R() < 0.5 ? 'm' : 'f'), n = a.n || vitaName(g, 0, false);
    v.figli.push({ n, g, b: now, con: a.con || (pa ? pa.n : null) }); const z2 = typeof gmParto === 'function' ? gmParto(a, v.figli[v.figli.length - 1]) : null; v.nott = now + 8; vitaSpawn('v_nascita', z2 ? { n, g, n2: z2.n, g2: z2.g } : { n, g }); return; }
  // le nozze
  if (pa && pa.wed && now >= pa.wed && !pa.sp) { if (!vitaOpen()) vitaSpawn('v_nozze', {}); return; }
  if (typeof vpWeek === 'function') vpWeek();
  if (typeof vitaMilestones === 'function') vitaMilestones();   // V.0.34.0: preparativi, attesa, figli che crescono
  // gli altri momenti della vita
  if (age < 17 || vitaOpen() || now - (v.last || -99) < 5 || R() > 0.08) return;
  const cdOk = (k, w) => !v.cd[k] || now - v.cd[k] >= (w || 30), matchSoon = typeof evCtx === 'function' && who === 'player' ? evCtx().matchSoon : inSeason();
  const L = [];
  if (!pa && (age <= 45 || (age <= 75 && R() < 0.4)) && cdOk('v_incontro', 20)) L.push('v_incontro');
  if (pa && !pa.conv && now - pa.since >= 40 && pa.v >= 60 && age >= 20 && cdOk('v_conv')) L.push('v_conv');
  if (pa && pa.conv && !pa.sp && !pa.wed && now - pa.since >= 90 && pa.v >= 65 && age >= 22 && cdOk('v_proposta', 40)) L.push('v_proposta');
  if (pa && (pa.sp || (pa.conv && now - pa.since >= 120)) && !v.att && !v.trying && v.figli.length < 3 && age >= 23 && age <= 45 && pa.v >= 55 && !v.figli.some(f => now - f.b < 78) && cdOk('v_figlio', 52 + v.figli.length * 52)) L.push('v_figlio');
  if (pa && pa.v < 32 && cdOk('v_crisi', 12)) L.push('v_crisi');
  if (pa && matchSoon && vitaWork() && cdOk('v_anniv', 52)) L.push('v_anniv');
  if (pa && !pa.dist && cdOk('v_suoceri', 40)) L.push('v_suoceri');
  { const why = vitaJobMove(pa), nk = v.figli.filter(f => vitaAge(f.b) <= 18).length;   // V.0.44.0: un lavoro lontano capita di rado, a chi fa un mestiere dove succede, e quasi mai con tanti figli piccoli
    if (pa && !pa.dist && why && now - pa.since >= 52 && cdOk('v_lavlei', 260) && (v.moves || 0) < 2 && R() < (nk ? (nk >= 3 ? 0.12 : 0.35) : 1)) L.push('v_lavlei'); }
  if (v.figli.some(f => vitaAge(f.b) >= 4 && vitaAge(f.b) <= 11) && inSeason() && vitaWork() && cdOk('v_recita', 40)) L.push('v_recita');
  if (v.figli.some(f => vitaAge(f.b) >= 5 && vitaAge(f.b) <= 14 && kidInt(f) === 'calcio' && !f.cal && !f.sport) && cdOk('v_figliocalcio', 100)) L.push('v_figliocalcio');
  if (v.figli.some(f => vitaAge(f.b) >= 5 && vitaAge(f.b) <= 14 && kidInt(f) !== 'calcio' && kidInt(f) !== 'nessuno' && !f.sport && !f.cal) && cdOk('v_kidsport', 60)) L.push('v_kidsport');
  if (v.figli.some(f => vitaAge(f.b) <= 10) && cdOk('v_kfebbre', 30)) L.push('v_kfebbre');
  if (v.figli.some(f => vitaAge(f.b) >= 2 && vitaAge(f.b) <= 12) && cdOk('v_kcompl', 40)) L.push('v_kcompl');
  if (v.figli.some(f => vitaAge(f.b) >= 6 && vitaAge(f.b) <= 16) && inSeason() && cdOk('v_kscuola', 40)) L.push('v_kscuola');
  if (L.length) vitaSpawn(pick(L), {});
}
// nelle offerte: quanto è lontano da casa e cosa ne pensa la famiglia
function vitaOfferNote(cid) {
  const v = S.vita; if (!v || !S.clubs[cid]) return ''; const pa = v.partner, km = vitaKm(cid);
  if (!pa && !v.figli.length) return '';
  const fam = [pa ? pa.n : null, v.figli.length ? (v.figli.length > 1 ? 'i bambini' : v.figli[0].n) : null].filter(Boolean).join(' e ');
  const ph = pa && typeof vitaPaHome === 'function' ? vitaPaHome(pa) : null, pkm = ph && ph !== v.home && S.clubs[cid] && (S.clubs[cid].nat || null) === (ph.nat || null) ? orKm(S.clubs[cid], ph) : null;
  return `\n\nFamiglia: ${dvFuori(S.clubs[cid]) ? 'all\'estero, ' + (km >= 1500 ? 'lontano' : 'a ' + km + ' km') + ' da casa (' + v.home.city + ')' : km + ' km da casa (' + v.home.city + ')'}${pkm != null && !(pa.conv && !pa.dist) ? `, ${pkm} km da ${pa.n} (${ph.city})` : ''}. ${km > 150 && pa && !pa.conv && !lgOurs(pa).length ? `Con ${pa.n} vi vedreste solo ogni tanto${v.figli.length ? ', e anche con ' + (v.figli.length > 1 ? 'i tuoi figli' : v.figli[0].n) : ''}.` : km > 150 ? `Per ${fam} vorrebbe dire trasferirsi o vedersi solo nel weekend.` : `${fam} non dovrebbe cambiare vita.`}`;
}
// pannello
function vitaHTML(compact) {
  const v = V(), pa = v.partner, who = vitaWho(), now = bondNow(), g = pa ? vitaPn(pa.g) : null;
  const bar = x => uiBar(x, { w: 90, num: 1 });
  const jobOk = vitaPlayerJobOk(), c = who === 'player' ? myClub() : null, pro = c && c.tier <= 2;
  return `<div class="card" id="vitaCard"><h3>La tua vita</h3><div class="kv">
    ${lgCasaHTML()}
    ${typeof langHTML === 'function' ? langHTML() : ''}
    <span>Serenità</span><span>${bar(v.ser)} <span class="mute">${who === 'player' ? 'pesa sul morale' : who === 'coach' ? 'si sente nel gruppo' : 'pesa sulle scelte'}</span></span>
    ${compact ? '' : `<span>Situazione</span><span>${pa ? `${esc(pa.n)}, ${naEta(pa, pa.since)} anni, ${esc(pa.job)} · ${vitaStato(pa)}` : 'single'}${pa && pa.wed && !pa.sp ? ' · <b>nozze fissate in estate</b>' : ''}</span>`.replace('>single<', v.cotta && typeof rgStato === 'function' ? `>${esc(v.cotta.n)}: ${rgStato(rgC())}<` : '>single<')}
    ${compact ? '' : pa ? `<span>Rapporto</span><span>${bar(pa.v)} <button data-vita="sera" style="margin-left:6px">${pa.dist ? 'Vai a trovar' + g.la : 'Una serata insieme'}</button></span>` : `<span>Ti interessano</span><span><select id="vitaCerca"><option value="f"${v.cerca === 'f' ? ' selected' : ''}>le ragazze</option><option value="m"${v.cerca === 'm' ? ' selected' : ''}>i ragazzi</option><option value="b"${v.cerca === 'b' ? ' selected' : ''}>le ragazze e i ragazzi</option>${v.cerca === '?' ? '<option value="?" selected>non lo so ancora</option>' : ''}</select></span>`}
    ${!compact && (v.figli.length || v.att) ? `<span>Figli</span><span>${v.figli.map(f => esc(f.n) + ' (' + (vitaAge(f.b) < 1 ? Math.max(0, Math.round((now - f.b) / 4.3)) + ' mesi' : vitaAge(f.b) + ' anni') + ')').join(', ')}${v.att ? (v.figli.length ? ' · ' : '') + 'in arrivo' : ''}</span>` : ''}
    ${jobOk ? `<span>Lavoro o studio</span><span><select id="vitaJob" style="max-width:100%">${Object.entries(VITA_LAV).filter(([k]) => !pro || k === 'calcio' || k === 'studio').map(([k, L]) => `<option value="${k}"${v.job === k ? ' selected' : ''}>${L.n}${L.pay > 0 ? ' (+' + eur(L.pay * 4) + '/mese)' : ''}</option>`).join('')}</select><br><span class="mute" style="font-size:.8rem">${VITA_LAV[v.job].d}</span></span>` : ''}
  </div></div>`;
}
function vitaSera() {
  const v = V(), pa = v.partner, now = bondNow(); if (!pa) return '';
  if (v.cd.sera && now - v.cd.sera < 3) return 'Ci siete visti da poco';
  v.cd.sera = now; const cost = pa.dist ? 120 : 60; S.player.money = Math.max(0, S.player.money - cost);
  const ms = vitaWho() === 'player' && typeof evCtx === 'function' && evCtx().matchSoon;
  const r = vitaFx({ v: pa.dist ? 8 : 5, ser: 3, cond: ms && pa.dist ? -3 : 0 });
  return (pa.dist ? `Viaggio per vedere ${pa.n}` : `Serata con ${pa.n}`) + ` (${eur(cost)}). ` + (r._r || '');
}
function vitaBind() {
  const j = document.getElementById('vitaJob'); if (j) j.onchange = () => { V().job = j.value; saveLocal(); render(); toast(VITA_LAV[j.value].n); };
  const c = document.getElementById('vitaCerca'); if (c) c.onchange = () => { V().cerca = c.value; saveLocal(); };
}
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('[data-vita]'); if (!b) return; toast(vitaSera()); saveLocal(); render(); });
// la crescita e la condizione del calciatore che lavora
function vitaGrowMul() { const v = S.vita; return v && vitaWho() === 'player' && v.job ? VITA_LAV[v.job].g : 1; }
function vitaCondCost() { const v = S.vita; return v && vitaWho() === 'player' && v.job ? VITA_LAV[v.job].c : 0; }

if (typeof EVENTS !== 'undefined') EVENTS.push(
  { k: 'v_incontro', once: 99, from: 'Vita', when: () => false,
    prep: (c, d) => { const v = V(), g = v.cerca === 'b' ? (R() < 0.5 ? 'f' : 'm') : v.cerca === 'm' ? 'm' : 'f', a = ageNow(), eta = clamp(a + (a < 25 ? rint(-3, 2) : rint(-7, 2)), a >= 18 ? 18 : 17, 88), n = vitaName(g, eta); v.metN = (v.metN || []).concat([n]).slice(-12); return Object.assign(d, { g, n, eta, job: vitaJob(g, eta), how: vitaHow(g) }); },
    t: (c, d) => 'Una persona speciale: ' + d.n,
    b: (c, d) => `${d.n}, ${d.eta} anni, ${d.job}: ${d.how}. Avete parlato tutta la sera e vi siete scambiati il numero.`, def: 1,
    o: [[(c, d) => `Scrivo ${aCity(d.n)} e ${d.g === 'f' ? 'la' : 'lo'} invito a uscire`, (c, m) => { const d = m.data; V().partner = { n: d.n, g: d.g, eta: d.eta, job: (d.eta >= 27 && /student/.test(d.job)) || d.eta >= 67 ? vitaJob(d.g, d.eta) : d.job, since: bondNow(), v: 48 }; return vitaFx({ ser: 6, money: -50, _r: 'Prima cena, poi un\'altra. State insieme.' }); }],
        ['Adesso penso solo al calcio', () => vitaFx({ _r: 'Il numero resta lì. Magari un altro momento.' })]] },
  { k: 'v_conv', once: 99, from: () => V().partner ? V().partner.n : 'Vita', when: () => false, t: 'Andiamo a vivere insieme?',
    b: () => { const pa = V().partner; return `${pa.n}: «Stiamo bene, no? Ho visto un appartamento non lontano dal campo. Andiamo a vivere insieme?» Servono i mobili e l'affitto si divide.`; }, def: 0,
    o: [['Sì, andiamo a vivere insieme', () => { const pa = V().partner; pa.conv = true; const cl = vitaClubNow(), c = cl != null ? S.clubs[cl] : null; if (c && orDom(c) && vitaKm(cl) > 60) V().home = { city: c.city, geo: c.geo, lon: c.lon, nat: c.nat || null }; pa.home = null; return vitaFx({ v: 10, ser: 6, money: -1500, _r: 'Scatoloni, l\'IKEA di sabato pomeriggio e la prima cena in casa vostra.' }); }],
        ['Non ancora', () => vitaFx({ v: -8, _r: 'Ha detto che capisce. Ma ci è rimast' + vitaPn(V().partner.g).o + ' male.' })]] },
  { k: 'v_proposta', once: 99, from: 'Vita', when: () => false, t: () => 'È il momento di chiedere a ' + V().partner.n + (vpSame(V().partner) && vpRito(V().partner)[0] === 'u' ? ' l\'unione civile?' : ' di sposarvi?'),
    b: () => { const pa = V().partner; return `State insieme da ${(n => n <= 1 ? 'più di un anno' : n + ' anni')(Math.round((bondNow() - pa.since) / 52))} e vivete insieme. Gli amici chiedono, le famiglie anche. Ti sembra il momento?`; }, def: 1,
    o: [['Sì, compro l\'anello e glielo chiedo', () => { const pa = V().partner, ok = pa.v >= 60 || R() < 0.5;
          if (!ok) return vitaFx({ v: -6, money: -2000, _r: `${pa.n} si è commoss${vitaPn(pa.g).o}, ma ha chiesto tempo: «Non adesso.»` });
          pa.wed = S.season * 52 + (S.week < 38 ? 46 : 98); return vitaFx({ v: 12, ser: 8, money: -2000, _r: `Ha detto sì! ${vpIl(pa)[0].toUpperCase() + vpIl(pa).slice(1)} sarà in estate, quando il campionato è finito.` }); }],
        ['Aspetto ancora', () => vitaFx({ _r: 'Per ora va bene così.' })]] },
  { k: 'v_nozze', once: 99, from: 'Famiglia', when: () => false, t: () => (vpRito(V().partner)[0] === 'u' ? 'L\'unione civile con ' : 'Il matrimonio con ') + V().partner.n,
    b: () => { const w = vitaWedCost(); return `Ci siamo: ${!vpSame(V().partner) ? 'la chiesa o il comune' : vpFuori(V().partner) ? 'il volo per Copenaghen, dove potete sposarvi' : 'la sala del comune, le fasce tricolori'.replace('le fasce tricolori', typeof orHome !== 'function' || orHome() === 'ITA' ? 'il sindaco con la fascia' : 'i testimoni')}, il pranzo, gli invitati. Una festa grande costa circa ${eur(w.big)}, una cerimonia raccolta ${eur(w.small)}, solo in comune con i testimoni pochi soldi.`; }, def: 1,
    o: [['Festa grande, con tutta la squadra', () => { const pa = V().partner; pa.sp = true; pa.wed = 0; if (typeof spAdd === 'function' && vitaWho() === 'player') spAdd(4); return vitaFx({ v: 12, ser: 14, money: -vitaWedCost().big, _r: 'Una festa che ricorderete per sempre, i compagni hanno ballato fino all\'alba. Poi il viaggio di nozze.' }); }],
        ['Cerimonia raccolta, solo i più cari', () => { const pa = V().partner; pa.sp = true; pa.wed = 0; return vitaFx({ v: 10, ser: 12, money: -vitaWedCost().small, _r: 'Poche persone, tanta emozione.' }); }],
        ['Solo in comune con i testimoni', () => { const pa = V().partner; pa.sp = true; pa.wed = 0; return vitaFx({ v: 4, ser: 8, money: -600, _r: 'Semplice e vostro. Qualche parente ci è rimasto male.' }); }]] },
  { k: 'v_figlio', once: 99, from: () => V().partner.n, when: () => false, t: () => lgOurs(V().partner).length ? 'Pensiamo a un altro figlio?' : V().figli.length ? 'Un figlio nostro?' : 'Pensiamo a un figlio?',
    b: () => { const f = lgOurs(V().partner), al = V().figli; if (!f.length && al.length) return `${V().partner.n}: «Ti guardo con ${al.length > 1 ? 'i tuoi figli' : al[0].n}, e ci penso da un po'. Mi piacerebbe un figlio nostro. E tu?»`; return f.length ? `${V().partner.n}: «Guarda ${f.length > 1 ? 'i bambini' : f[0].n} come gioca${f.length > 1 ? 'no' : ''}… Ci penso da un po': e se ne facessimo un altro?»` : `${V().partner.n}: «Ci penso sempre più spesso. E tu? Vorresti un figlio?»`; }, def: 1,
    o: [['Sì, lo vorrei anch\'io', () => { V().trying = { at: bondNow() + rint(3, 30) }; return vitaFx({ v: 10, ser: 5, _r: 'Un abbraccio lunghissimo. Da adesso ci provate.' }); }],
        ['Più avanti', () => vitaFx({ v: -4, _r: '«Va bene, ne riparliamo.»' })]] },
  { k: 'v_nascita', once: 99, from: 'Famiglia', when: () => false, t: (c, d) => (d.g === 'm' ? 'È nato ' : 'È nata ') + d.n + '!',
    b: (c, d) => `${d.n} è ${d.g === 'm' ? 'nato' : 'nata'} stanotte. ${vitaWho() === 'player' && c.matchSoon ? 'Domenica c\'è la partita.' : 'Il lavoro ti aspetta.'} Le prime settimane si dorme poco.`, def: 0,
    o: [[c => vitaWho() === 'player' ? 'Chiedo al mister di saltare la partita' : 'Mi prendo qualche giorno', () => vitaFx({ v: 10, ser: 10, fid: -2, conf: -1, _r: 'I primi giorni non si dorme e non si capisce niente: non li dimenticherai mai.' })],
        [c => vitaWho() === 'player' ? 'Gioco e corro da loro dopo la partita' : 'Torno subito al lavoro', () => vitaFx({ v: -6, ser: 4, fid: 1, conf: 1, _r: 'Il lavoro chiama. A casa ne avrebbero voluto un po\' di più.' })]] },
  { k: 'v_anniv', once: 99, from: () => V().partner.n, when: () => false, t: 'Il nostro anniversario',
    b: () => `È il vostro anniversario e ${V().partner.n} ha prenotato una cena fuori. ${vitaWho() === 'player' ? 'Il giorno dopo però c\'è la partita.' : 'Il giorno dopo c\'è la partita e la riunione tecnica la sera.'}`, def: 0,
    o: [['Ceniamo fuori, ma torno presto', () => vitaFx({ v: 8, ser: 3, money: -90, cond: -3, _r: 'Una bella serata.' })],
        ['Festeggiamo dopo la partita', () => vitaFx({ v: -5, fid: 1, _r: 'Ha detto ok, ma il tono era quello.' })]] },
  { k: 'v_suoceri', once: 99, from: () => V().partner.n, when: () => false, t: (c, d) => d && d.far ? 'Quando andiamo dai miei?' : 'Pranzo dai miei domenica?',
    prep: (c, d) => { const pp = vgPaParents(), km = vgKm(pp); return Object.assign(d, { busy: vitaSunBusy(), kids: vitaKidsTxt(), km, far: km > 60, city: pp ? pp.city : '' }); },
    b: (c, d) => d.far ? `${V().partner.n}: «I miei ci chiedono quando andiamo a trovarli ${aCity(d.city)}. Sono ${d.km >= 1500 ? 'lontanissimi' : d.km + ' km'}, lo so…${d.kids ? ` Ma non vedono ${d.kids} da mesi.` : ''}»` : `${V().partner.n}: «I miei ci aspettano a pranzo. Mio padre vuole parlarti di calcio, mia madre ha fatto le lasagne.${d.kids ? ` E vogliono vedere ${d.kids}.` : ''}»${d.busy ? '\n\nDomenica però c\'è la partita.' : ''}`, def: 0,
    o: [[(c, d) => d.far ? 'Un weekend da loro alla prossima sosta' : d.busy ? 'Proponi la domenica sera, dopo la partita' : 'Ci vado volentieri', (c, m) => m.data.far ? vitaFx({ v: 7, ser: 3, money: -vgTrip(m.data.km).c * 2, _r: 'Un weekend dai suoceri: la casa dove è cresciut' + vitaPn(V().partner.g).o + ', le foto da piccol' + vitaPn(V().partner.g).o + ', il pranzo che non finisce più.' }) : vitaFx({ v: m.data.busy ? 4 : 6, ser: 2, _r: m.data.busy ? 'Cena al posto del pranzo: il suocero ha commentato la partita boccone per boccone.' : 'Il suocero ti ha spiegato tutta la tattica della sua squadra. Le lasagne erano ottime.' })],
        [(c, d) => d.far ? 'Invitiamoli noi, li ospitiamo' : d.busy ? 'La prima domenica di sosta' : 'Ho da fare, la prossima volta', (c, m) => m.data.far ? vitaFx({ v: 6, ser: 2, money: -150, _r: 'Arrivano con le valigie piene di cose da mangiare. Il suocero vuole vedere lo stadio.' }) : vitaFx({ v: m.data.busy ? 2 : -5, _r: m.data.busy ? 'Segnato sul calendario della cucina: la prima domenica senza partita si va.' : 'Non è piaciuto.' })],
        [(c, d) => d.far ? 'Per ora una videochiamata' : d.busy ? 'La settimana che giochiamo di sabato' : 'Questa volta no', (c, m) => m.data.far ? vitaFx({ v: -2, _r: 'Una videochiamata con tutti davanti al telefono.' }) : vitaFx({ v: m.data.busy ? 2 : -5, _r: m.data.busy ? 'Va bene a tutti: appena si gioca di sabato, la domenica è loro.' : 'Non è piaciuto.' })]] },
  { k: 'v_lavlei', once: 99, from: () => V().partner.n, when: () => false, t: 'Mi hanno offerto un lavoro lontano',
    prep: (c, d) => { const v = V(), pa = v.partner, h = vitaPaHome(pa) || v.home; return Object.assign(d, vitaFarCity(h), { fam: !!(pa.conv || pa.sp), kids: v.figli.filter(f => vitaAge(f.b) <= 18).length }); },
    b: (c, d) => { const pa = V().partner, why = vitaJobMove(pa) || 'un\'offerta'; return `${pa.n} (${pa.job}): ${why} ${aCity(d.city)}. «È un'occasione che non so se ricapiterà.${d.kids ? ` Ma ci sono ${d.kids > 1 ? 'i bambini' : V().figli[0].n}, la scuola, i nonni qui vicino… Lo so che è tanto, decidiamo insieme.` : d.fam ? ' Ma vorrebbe dire cambiare città, o vederci solo nel weekend.' : ' Ma vorrebbe dire vederci solo nel weekend.'}»`; }, def: 3,
    o: [[(c, d) => vitaSeekLabel(d, 0), (c, m) => vitaSeekAccept(m, 0)],
        [(c, d) => vitaSeekLabel(d, 1), (c, m) => vitaSeekAccept(m, 1)],
        ['Accetta, proviamo a distanza', (c, m) => { const pa = V().partner; pa.dist = true; pa.lav = bondNow(); pa.home = { city: m.data.city, geo: m.data.geo, lon: m.data.lon, nat: m.data.nat || null }; return vitaFx({ v: 6, ser: m.data.kids ? -10 : -6, _r: m.data.kids ? 'I bambini restano con te durante la settimana: la nonna dà una mano. Il venerdì sera tutti in stazione.' : 'È felice e ti ringrazia. Il weekend diventa sacro.' }); }],
        ['Ti chiedo di restare', (c, m) => vitaFx({ v: m.data.kids ? -6 : m.data.fam ? -15 : -12, ser: 2, _r: m.data.kids ? 'Ne avete parlato tutta la sera. Alla fine ha deciso di restare: «Per i bambini è meglio così.»' : 'È rimast' + vitaPn(V().partner.g).o + '. Ma ci pensa ancora.' })]] },
  { k: 'v_seekq', once: 99, from: () => V().partner ? V().partner.n : 'Famiglia', when: () => false, t: () => 'Cerchiamo casa vicino a ' + ((V().seek || {}).city || 'casa'),
    b: () => `Avevi promesso di cercare ${vitaWho() === 'player' ? 'squadra' : 'lavoro'} vicino a ${(V().seek || {}).city}, dove adesso vive la famiglia. Come vuoi muoverti?`, def: 0,
    o: [['Cerco vicino, senza scendere di categoria', () => { const v = V(); if (!v.seek) return vitaFx({}); const n = vitaSeekStart(v.seek, 0); return vitaFx({ v: 2, _r: 'Promessa rinnovata.' + n }); }],
        ['Cerco vicino, anche scendendo di categoria', () => { const v = V(); if (!v.seek) return vitaFx({}); const n = vitaSeekStart(v.seek, 1); return vitaFx({ v: 5, _r: 'La famiglia prima di tutto.' + n }); }]] },
  { k: 'v_crisi', once: 99, from: () => V().partner.n, when: () => false, t: 'Così non funziona',
    b: () => `${V().partner.n}: «Non ci sei mai, e quando ci sei hai la testa al calcio. Così non funziona.»`, def: 1,
    o: [['Hai ragione: parliamone, cambierò', () => vitaFx({ v: 18, ser: 2, fid: -1, _r: 'Una lunga chiacchierata. Ci provate.' })],
        ['Prendiamoci una pausa', () => vitaFx({ v: -6, ser: -5, _r: 'Qualche settimana di silenzio.' })],
        ['Allora è meglio lasciarci', () => { const v = V(); v.ex = (v.ex || []).concat([{ n: v.partner.n, s: S.season }]); v.partner = null; return vitaFx({ ser: -12, _r: 'È finita. Le prime settimane sono dure.' }); }]] },
  { k: 'v_trasf', once: 99, from: () => V().partner.n, when: () => false, t: (c, d) => d.nat ? 'Ci trasferiamo all\'estero?' : 'Ci trasferiamo a ' + d.city + '?',
    b: (c, d) => { const pa = V().partner, k = V().figli.filter(f => vitaAge(f.b) <= 18); return `La nuova squadra, ${d.cn}, ${d.nat ? 'è all\'estero' : `gioca a ${d.km} km da casa`}${d.dove ? `: ${d.dove}` : ''}. ${pa.n} ${/^student/.test(pa.job || '') ? 'studia' : 'lavora'} qui: «E noi? Vengo con te o ci vediamo nel weekend?»${k.length ? ` E ci sono ${k.length > 1 ? k.map(f => f.n).join(', ') : k[0].n}: ${k.some(f => vitaAge(f.b) >= 6) ? 'scuola, amici, la squadra di calcio…' : 'sono piccoli, ma la vita cambia anche per loro.'}` : ''}`; }, def: 1,
    o: [['Vieni con me, ricominciamo insieme', (c, m) => { const v = V(), x = club(v.cl); v.home = { city: x.city, geo: x.geo, lon: x.lon, nat: x.nat || null }; v.moves = (v.moves || 0) + 1; const km = vitaKidsMove(); return vitaFx({ v: (V().partner.sp ? 2 : -4), ser: -2 + km.ser, _r: 'Lascia il lavoro e viene con te. Le prime settimane tra scatoloni e una città nuova.' + km.t }); }],
        ['Proviamo a distanza', () => { V().partner.dist = true; return vitaFx({ v: -5, ser: -5, _r: 'Treni, videochiamate e weekend contati.' }); }],
        ['Forse è meglio lasciarci', () => { const v = V(), x = club(v.cl); v.ex = (v.ex || []).concat([{ n: v.partner.n, s: S.season }]); v.partner = null; v.home = { city: x.city, geo: x.geo, lon: x.lon, nat: x.nat || null }; return vitaFx({ ser: -14, _r: 'Una nuova città, da solo.' }); }]] },
  { k: 'v_recita', once: 99, from: 'Famiglia', when: () => false, t: () => { const f = V().figli.find(x => vitaAge(x.b) >= 4 && vitaAge(x.b) <= 11) || V().figli[0]; return 'La recita di ' + f.n; },
    b: () => { const f = V().figli.find(x => vitaAge(x.b) >= 4 && vitaAge(x.b) <= 11) || V().figli[0]; return `${f.n} fa ${f.g === 'f' ? 'la fata' : 'l\'albero'} nella recita di scuola, proprio alla stessa ora dell'allenamento. Te l'ha chiesto tre volte: «Vieni, vero?»`; }, def: 0,
    o: [[c => vitaWho() === 'player' ? 'Salto l\'allenamento e vado' : 'L\'allenamento lo fa il vice: vado', () => vitaFx({ ser: 8, v: 4, fid: -2, conf: -1, _r: 'In prima fila, con il telefono in mano. Ti ha salutato dal palco.' })],
        ['Non posso, vado all\'allenamento', () => vitaFx({ ser: -6, v: -3, fid: 1, _r: 'Hai visto il video la sera. Non è la stessa cosa.' })]] },
  { k: 'v_figliocalcio', once: 99, from: 'Famiglia', when: () => false, t: () => { const f = kidCalPick(); return f.n + ' vuole giocare a calcio'; },
    b: () => { const f = kidCalPick(); return `${f.n} vuole iscriversi alla scuola calcio, come te. Ti chiede di accompagnar${f.g === 'f' ? 'la' : 'lo'} al primo allenamento.`; }, def: 0,
    o: [[() => { const f = kidCalPick(); return (f.g === 'f' ? 'La' : 'Lo') + ' accompagno io, che emozione'; }, () => { const f = kidCalPick(); return vitaFx({ ser: 10, money: -250, _r: `Scarpini nuovi e la borsa più grande di ${f.g === 'f' ? 'lei' : 'lui'}. Dalla tribuna non riuscivi a stare seduto.` }); }],
        ['Meglio un altro sport, il calcio lo conosco troppo', () => { const f = kidCalPick(); return vitaFx({ ser: 2, _r: `${f.n} prova con ${f.g === 'f' ? 'la pallavolo' : 'il basket'}. Ma la palla in cortile resta quella.` }); }]] },
  // V.0.44.0: i figli nella vita di tutti i giorni
  { k: 'v_kfebbre', once: 99, from: 'Famiglia', when: () => false, prep: (c, d) => { const f = pick(V().figli.filter(x => vitaAge(x.b) <= 10)); if (!f) return null; return Object.assign(d, { n: f.n, g: f.g, busy: vitaSunBusy() }); },
    t: (c, d) => d.n + ' ha la febbre', b: (c, d) => `${d.n} ha la febbre alta da ieri sera e non ha chiuso occhio${d.busy ? ': domani c\'è la partita' : ''}. ${V().partner ? V().partner.n + ' ha un turno che non può saltare.' : 'Sei da solo.'}`, def: 1,
    o: [[c => vitaWho() === 'player' ? 'Resto a casa: avviso il mister' : 'Resto a casa, l\'allenamento lo fa il vice', (c, m) => vitaFx({ ser: 6, v: 4, fid: -3, conf: -1, cond: 0, _r: `Notte sul divano con ${m.data.n} addosso. La mattina dopo la febbre era scesa.` })],
        ['Chiamo i nonni', (c, m) => vitaFx({ ser: 2, cond: -3, _r: `I nonni arrivano in mezz'ora. Tu dormi poco lo stesso.` })]] },
  { k: 'v_kcompl', once: 99, from: 'Famiglia', when: () => false, prep: (c, d) => { const f = pick(V().figli.filter(x => vitaAge(x.b) >= 2 && vitaAge(x.b) <= 12)); if (!f) return null; return Object.assign(d, { n: f.n, g: f.g, a: vitaAge(f.b) + 1 }); },
    t: (c, d) => `${d.n} compie ${d.a} anni`, b: (c, d) => `Sabato la festa di ${d.n}: ${d.a} anni, mezza classe invitata, ${d.g === 'f' ? 'lei' : 'lui'} vorrebbe una torta a forma di pallone e te alla festa.`, def: 0,
    o: [['Ci sono, e porto la torta', (c, m) => vitaFx({ ser: 8, v: 4, money: -120, cond: -2, _r: `Venti bambini urlanti, la torta a forma di pallone e ${m.data.n} che non ti ha mollato un attimo.` })],
        ['Passo solo per spegnere le candeline', (c, m) => vitaFx({ ser: 2, _r: 'Le candeline sì, il resto della festa no.' })]] },
  { k: 'v_kscuola', once: 99, from: 'Famiglia', when: () => false, prep: (c, d) => { const f = pick(V().figli.filter(x => vitaAge(x.b) >= 6 && vitaAge(x.b) <= 16)); if (!f) return null; return Object.assign(d, { n: f.n, g: f.g, ok: R() < 0.6 }); },
    t: (c, d) => 'Colloquio con gli insegnanti di ' + d.n, b: (c, d) => `Gli insegnanti di ${d.n}: ${d.ok ? '«Va bene, è sveglio e ha tanti amici. Solo un po\' distratto quando si parla di sport.»'.replace('sveglio', d.g === 'f' ? 'sveglia' : 'sveglio') : '«Ultimamente fatica: in classe è stanc' + (d.g === 'f' ? 'a' : 'o') + ' e distratt' + (d.g === 'f' ? 'a' : 'o') + '. A casa come va?»'}`, def: 0,
    o: [['Vado io al colloquio', (c, m) => vitaFx({ ser: m.data.ok ? 5 : 2, v: 3, fid: -1, _r: m.data.ok ? 'Torni a casa orgoglioso.' : 'Una sera a parlarne con calma. Si fanno i compiti insieme per un po\'.' })],
        [() => V().partner ? 'Ci va ' + V().partner.n + ', io ho l\'allenamento' : 'Chiedo di spostarlo', (c, m) => vitaFx({ ser: m.data.ok ? 1 : -3, _r: 'Ti raccontano tutto la sera.' })]] }
);
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('change', e => { const t = e.target; if (!t || (t.id !== 'vitaJob' && t.id !== 'vitaCerca')) return; if (t.id === 'vitaJob') { V().job = t.value; toast(VITA_LAV[t.value].n); } else V().cerca = t.value; saveLocal(); render(); });

/* ---------- V.0.31.0: la pagina Vita (tutte le modalità) ----------
   Famiglia (genitori, fratelli e sorelle, figli), vita sentimentale, amici fuori dal calcio e quelli del calcio.
   Ogni persona ha un rapporto 0-100 che si consuma piano se non la cerchi; i rapporti buoni portano serenità.
   Le persone si fanno vive con le loro storie (compleanni, traslochi, matrimoni, chi parte), e tu scegli. */
const VA_HOW_KID = ['compagno di banco alle elementari', 'vicino di casa', 'compagno di classe', 'conosciuto al centro estivo', 'figlio degli amici dei tuoi'];
const VA_HOW = ['amico d\'infanzia', 'compagno di scuola alle superiori', 'vicino di casa', 'conosciuto all\'università', 'collega di lavoro', 'amico del calcetto del giovedì', 'conosciuto in vacanza', 'amico di famiglia', 'cugino', 'compagno di palestra'];
const VA_JOB = ['meccanico', 'impiegato', 'idraulico', 'insegnante', 'studente', 'elettricista', 'commesso', 'infermiere', 'cuoco', 'agente immobiliare', 'geometra', 'programmatore', 'barista', 'muratore', 'avvocato', 'medico', 'vigile del fuoco', 'agricoltore', 'rappresentante', 'fotografo'];
const VA_JOB_F = ['impiegata', 'insegnante', 'studentessa', 'commessa', 'infermiera', 'cuoca', 'agente immobiliare', 'geometra', 'programmatrice', 'barista', 'avvocata', 'medica', 'parrucchiera', 'fotografa', 'farmacista', 'architetta'];
const VA_PAR_JOB = ['operaio', 'impiegato', 'commerciante', 'artigiano', 'insegnante', 'infermiere', 'agricoltore', 'autista', 'ragioniere', 'muratore'];
const VA_MOM_JOB = ['casalinga', 'impiegata', 'insegnante', 'commessa', 'infermiera', 'parrucchiera', 'sarta', 'maestra elementare', 'cuoca della mensa', 'segretaria'];
function vaHowG(h, g) { return g !== 'f' ? h : h.replace(/^compagno/, 'compagna').replace(/^amico/, 'amica').replace(/^vicino/, 'vicina').replace(/^conosciuto/, 'conosciuta').replace(/^cugino/, 'cugina').replace(/^figlio/, 'figlia'); }
function vaSur() { return S.player && S.player.cognome || pick(typeof COGNOMI !== 'undefined' ? COGNOMI : ['Rossi']); }
function vaNewFriend(how, g) {
  g = g || (R() < (ageNow() < 11 ? 0.75 : 0.58) ? 'm' : 'f'); const age = ageNow(), v0 = S.vita || {}, used = new Set([].concat(v0.amici || [], v0.fam ? v0.fam.gen.concat(v0.fam.fr) : [], v0.partner ? [v0.partner] : []).map(x => x.n));
  const eta0 = clamp(age + rint(-2, 2), 5, 90);
  return { id: 'a' + Math.floor(R() * 1e9).toString(36), n: vitaName(g, eta0, false), c: pick(typeof COGNOMI !== 'undefined' ? COGNOMI : ['Bianchi']), g,
    eta: eta0, b: bondNow(), how: how || pick(age < 14 ? VA_HOW_KID : VA_HOW), job: eta0 < 19 ? (eta0 < 14 ? '' : (g === 'f' ? 'studentessa' : 'studente')) : eta0 >= 67 ? (g === 'f' ? 'pensionata' : 'pensionato') : pick((g === 'm' ? VA_JOB : VA_JOB_F).filter(j => eta0 <= 26 || !/student/.test(j))),
    city: V().home.city, v: rint(55, 80), lc: bondNow() };
}
function VF() {   // famiglia e amici: si creano la prima volta che servono (anche nei salvataggi di prima)
  const v = V();
  if (!v.fam) {
    const age = ageNow(), sur = vaSur(), city = v.home.city, f = { gen: [], fr: [] };
    const pa = age + rint(26, 34), ma = age + rint(24, 32);
    if (pa < 92) f.gen.push({ id: 'pa', r: 'papà', n: pick(VITA_NM_OLD.filter(x => x !== (S.player && S.player.nome))), c: sur, nato: bondNow() - pa * 52, job: pick(VA_PAR_JOB), v: rint(60, 82), lc: bondNow(), city });
    if (ma < 94) f.gen.push({ id: 'ma', r: 'mamma', n: pick(VITA_NF_OLD), c: sur, nato: bondNow() - ma * 52, job: pick(VA_MOM_JOB), v: rint(65, 88), lc: bondNow(), city });
    const nf = R() < 0.25 ? 0 : R() < 0.7 ? 1 : 2;
    for (let i = 0; i < nf; i++) { const g = R() < 0.5 ? 'm' : 'f'; let d = R() < 0.5 && age > 3 ? -rint(2, 8) : Math.min(rint(2, 8), ma - age - 19); if (age + d < 1) d = 1 - age;   // V.0.158.0: almeno due anni di differenza, e la mamma ne aveva almeno 19
      const taken = f.gen.concat(f.fr).map(x => x.n).concat([S.player && S.player.nome]), sa = age + d, nl = (sa >= 45 ? (g === 'm' ? VITA_NM_OLD : VITA_NF_OLD) : (g === 'm' ? VITA_NM : VITA_NF)).filter(x => !taken.includes(x));
      f.fr.push({ id: 'fr' + i, r: g === 'm' ? (d > 0 ? 'fratello maggiore' : 'fratello minore') : (d > 0 ? 'sorella maggiore' : 'sorella minore'), g, n: pick(nl), c: sur, nato: bondNow() - Math.max(1, age + d) * 52, job: '', v: rint(50, 85), lc: bondNow(), city }); }
    v.fam = f;
  }
  if (!v.amici) { v.amici = []; const n = rint(3, 5); for (let i = 0; i < n; i++) v.amici.push(vaNewFriend(i === 0 ? (ageNow() < 14 ? 'compagno di banco alle elementari' : 'amico d\'infanzia') : null)); }
  return v;
}
function vaAge(nato) { return Math.floor((bondNow() - nato) / 52); }
function vaJobOf(p) { const a = vaAge(p.nato); if (a < 1) return p.g === 'f' ? 'neonata' : 'neonato'; if (a < 3) return 'al nido'; if (a < 6) return 'all\'asilo'; if (a < 14) return 'va a scuola'; if (a < 19) return 'studia alle superiori'; if (a < 24 && !p.job) return 'studia all\'università'; if (a >= 67) return 'in pensione'; if (p.job && a >= 26 && /student/.test(p.job)) p.job = null; return p.job || (p.job = pick((p.g === 'f' ? VA_JOB_F : VA_JOB).filter(j => a < 26 || !/student/.test(j)))); }
function vaAll() { const v = VF(); return v.fam.gen.concat(v.fam.fr, v.amici); }
function vaFind(id) { return vaAll().find(x => x.id === id); }
function vaName(p) { return p.r ? (p.id === 'pa' || p.id === 'ma' ? p.r : p.r + ' ' + p.n) : p.n; }
// cosa si può fare con una persona
/* V.0.34.0: vivi ancora con i tuoi? (fino a 21-27 anni, finché non vai a convivere o non ti trasferisci lontano) */
function vaAtHome() {
  const v = VF(), age = ageNow(); if (age < 14) return true;
  if (v.partner && v.partner.conv) return false;
  if (v.outH) return false;
  if (v.leaveAge == null) v.leaveAge = 21 + Math.floor(R() * 7);
  const cl = typeof vitaClubNow === 'function' ? vitaClubNow() : null, far = cl != null && age >= 15 && typeof vitaKm === 'function' && vitaKm(cl) > 80;   // la stessa soglia di vgHere
  if (age >= v.leaveAge || (far && age >= 18)) { v.outH = true; return false; }
  return !far;
}
/* V.0.41.1: quanto sei lontano dai tuoi (vivono dove sei cresciuto). Il pranzo della domenica ha senso solo se ci arrivi in giornata. */
function vaParKm() {
  const p = S.player, cl = typeof vitaClubNow === 'function' ? vitaClubNow() : null, c = cl != null ? S.clubs[cl] : null, v = V();
  if (!p || p.geo == null) return 0;
  if (c && c.nat) return 1500;
  const here = c && vitaKm(cl) > 80 ? c : v.home; if (!here || here.geo == null) return 0;
  return Math.round(cityDist(here, p) * 11);
}
function vaParFar() { return vaParKm() > 60; }   // V.0.45.0: oltre i 60 km il pranzo della domenica non si fa in giornata
/* V.0.45.0: dove vivi adesso e quanto sei lontano dalle persone. Si vive vicino alla squadra se è lontana da casa (o all'estero);
   i tuoi e gli amici di sempre stanno dove sei cresciuto; i genitori di chi ti sta accanto dove l'hai conosciuto/a. */
function vgHere() { const cl = typeof vitaClubNow === 'function' ? vitaClubNow() : null, c = cl != null ? S.clubs[cl] : null, v = V();
  if (c && (c.nat || vitaKm(cl) > 80)) return { city: c.city, geo: c.geo, lon: c.lon, nat: !!c.nat }; return v.home || { city: S.player.citta, geo: S.player.geo, lon: S.player.lon }; }
function vgKm(pl) { const h = vgHere(); if (!pl || !h) return 0; if (!!h.nat !== !!pl.nat) return 1500; if (pl.geo == null || h.geo == null) return 0; return Math.round(cityDist(h, pl) * 11); }
function vgHomeTown() { const p = S.player; return p && p.geo != null ? { city: p.citta, geo: p.geo, lon: p.lon } : V().home; }
function vgFriendKm(a) { if (!a) return 0; if (a.lontano) return 1500; return ageNow() < 14 ? 0 : vgKm(a.pl || vgHomeTown()); }
function vgPaParents() { const pa = V().partner; if (!pa) return null; if (!pa.orig) pa.orig = Object.assign({}, vitaPaHome(pa) || V().home); return pa.orig; }
// come si arriva: una frase e quanto costa il viaggio
function vgTrip(km) {
  // V.0.141.0: da minorenni non si guida e non si viaggia come i grandi; a 18 anni la patente spesso non c'è ancora
  const a = ageNow(); if (a < 18) return km > 400 ? { t: 'il viaggio con i miei', go: 'Parto con i miei', c: a < 16 ? 0 : 60, f: -3 } : km > 150 ? { t: 'il treno', go: 'Prendo il treno, i miei mi vengono a prendere in stazione', c: a < 16 ? 0 : 30, f: -2 } : { t: 'un passaggio dei miei', go: 'Mi faccio accompagnare dai miei', c: 0, f: -1 };
  if (a < 19 && km <= 150) return { t: 'il treno', c: 20, f: -1 };
  return km >= 1500 ? { t: 'un volo', c: 280, f: -3 } : km > 400 ? { t: 'un treno (o un volo)', c: 160, f: -3 } : km > 150 ? { t: 'il treno', c: 80, f: -2 } : { t: 'la macchina', c: 30, f: -1 }; }
function vaWhere() { const cl = typeof vitaClubNow === 'function' ? vitaClubNow() : null, c = cl != null ? S.clubs[cl] : null; return c && (c.nat || vitaKm(cl) > 80) ? c.city : (V().home || {}).city; }
const VA_ACT = {
  tempo: { n: 'Un pomeriggio insieme', cd: 3, cost: 0, dv: 6, ser: 2 },
  gioca: { n: 'Giocare a casa tua', cd: 3, cost: 0, dv: 6, ser: 2 },
  parco: { n: 'Al parco insieme', cd: 4, cost: 0, dv: 7, ser: 3 },
  chiama: { n: 'Chiama', cd: 3, cost: 0, dv: 4, ser: 1 },
  pranzo: { n: 'Pranzo della domenica', cd: 5, cost: 0, dv: 7, ser: 3, fam: 1 },
  visita: { n: 'Un weekend a casa dai tuoi', cd: 12, cost: 250, dv: 9, ser: 3, fam: 1 },
  ospiti: { n: 'Invitali da te', cd: 16, cost: 150, dv: 10, ser: 4, fam: 1 },
  uscita: { n: 'Pizza insieme', cd: 4, cost: 25, dv: 7, ser: 3 },
  serata: { n: 'Serata fuori', cd: 6, cost: 70, dv: 10, ser: 4, late: 1 },
  regalo: { n: 'Un regalo', cd: 20, cost: 80, dv: 8, ser: 1 }
};
function vaAct(id, k) {
  const v = VF(), p = vaFind(id), a = VA_ACT[k], now = bondNow(); if (!p || !a) return '';
  v.cd = v.cd || {}; const ck = 'va' + k + id;
  if (v.cd[ck] && now - v.cd[ck] < a.cd) return 'Lo hai fatto da poco: aspetta qualche settimana';
  if (a.cost && (S.player.money || 0) < a.cost && ageNow() >= 16) return 'Non hai abbastanza soldi';
  v.cd[ck] = now; p.lc = now;
  if (a.cost && ageNow() >= 16) S.player.money = Math.max(0, S.player.money - a.cost);
  p.v = clamp(p.v + a.dv + (p.v < 40 ? 3 : 0), 0, 100); v.ser = clamp(v.ser + a.ser, 0, 100);
  let extra = '';
  if (a.late && vitaWho() === 'player' && typeof evCtx === 'function' && evCtx().matchSoon) { S.player.cond = clamp(S.player.cond - 3, 30, 100); extra = ' Hai fatto tardi e la partita è vicina (condizione -3).'; }
  const who = vaName(p), lines = {
    chiama: [`Una bella chiacchierata con ${who}.`, `${p.n} ti racconta tutto delle ultime settimane.`],
    tempo: ageNow() < 12 ? [`${p.id === 'pa' ? 'Papà' : p.id === 'ma' ? 'La mamma' : p.n} ti porta al parco: altalena, gelato e due tiri al pallone.`, `Pomeriggio con ${who}: costruite una pista per le macchinine sul tappeto.`] : [`Pomeriggio con ${who}: si parla di scuola, di calcio, di tutto.`, `Aiuti ${who} in casa: e intanto si chiacchiera.`],
    gioca: [`${p.n} viene a casa tua: Playstation, merenda e partitella in cortile.`, `Pomeriggio a casa di ${p.n}: costruite una porta con due zaini.`],
    parco: [`Al parco con ${p.n}: due ore di pallone fino a che fa buio.`, `In bici con ${p.n} fino al campetto.`],
    pranzo: [`Pranzo dai tuoi: ${p.id === 'ma' ? 'la mamma ha cucinato per un reggimento' : 'si parla di tutto, anche di calcio'}.`, 'Lasagne, chiacchiere e il caffè sul divano.'],
    visita: [`Volo low cost e un weekend a casa: ${p.id === 'ma' ? 'la mamma ti ha preparato tutti i tuoi piatti preferiti' : 'papà ti porta al bar a salutare tutti'}.`, 'Due giorni a casa: il tuo letto di quando eri ragazzo e la cucina di sempre.'],
    ospiti: [`I tuoi vengono a trovarti a ${vaWhere()}: li porti allo stadio e a cena fuori.`, `Un weekend da te: ${p.id === 'ma' ? 'la mamma ti riempie il frigo' : 'papà vuole vedere il campo di allenamento'}.`],
    uscita: [`Pizza con ${p.n}: si ride come ai vecchi tempi.`, `Con ${p.n} il tempo vola.`],
    serata: [`Serata fuori con ${p.n}: si fa tardi.`, `${p.n} ti trascina in un locale nuovo.`],
    regalo: [`${p.n} apprezza molto il pensiero.`, `Un regalo azzeccato: a ${p.n} brillano gli occhi.`] };
  return pick(lines[k]) + ` (rapporto +${a.dv}${a.cost && ageNow() >= 16 ? ', ' + eur(a.cost) : ''})` + extra;
}
// ogni settimana: i rapporti si consumano piano, la serenità ne risente, le persone si fanno vive
function vaWeek() {
  const v = VF(), now = bondNow(), age = ageNow();
  if (S.week === 1) v.amici.forEach(a => { const e = naEta(a, a.b); if (e >= 67 && !/pension/.test(a.job)) a.job = a.g === 'f' ? 'pensionata' : 'pensionato'; else if (e >= 23 && /^student/.test(a.job || '')) a.job = pick((a.g === 'f' ? VA_JOB_F : VA_JOB).filter(j => !/student/.test(j))); });
  if (v.partner) { const pa = v.partner, e = naEta(pa, pa.since); if (e >= 27 && /student/.test(pa.job)) pa.job = vitaJob(pa.g, e); else if (e >= 67 && !/pension/.test(pa.job)) pa.job = vitaJob(pa.g, e); }
  vaAll().forEach(p => { const far = p.lontano ? 0.08 : 0; p.v = clamp(p.v - (p.id === 'ma' || p.id === 'pa' ? 0.06 : 0.14) - far, 5, 100); });
  const good = v.amici.filter(a => a.v >= 60).length, fam = v.fam.gen.concat(v.fam.fr), favg = fam.length ? fam.reduce((s, x) => s + x.v, 0) / fam.length : 60;
  v.ser = clamp(v.ser + ((Math.min(good, 4) - 2) * 0.6 + (favg - 60) * 0.03) * 0.25, 0, 100);
  if (!v.amici.length || (v.amici.length < 6 && R() < 0.006) || (rdQui() && v.amici.length < 12 && rdVicini() < 2 && R() < 0.06)) vaSpawn('va_nuovo');   // lontano da casa ci si fa un giro nuovo
  const ok = (k, w) => !(v.cd && v.cd[k]) || now - v.cd[k] >= w;
  // V.0.160.0: i compleanni cadono nella loro settimana, una volta l'anno
  if (!vitaOpen() && now - (v.lastA || -99) >= 3) {
    if (ok('va_compgen', 6) && v.fam.gen.some(vaBd) && R() < 0.5) return vaSpawn('va_compgen');
    const bd = v.amici.filter(a => !a.lontano && vaBd(a));
    if (bd.length && ok('va_compl', 14) && ok('va_complF', 14) && R() < 0.4) return vaSpawn(bd.some(a => vgFriendKm(a) <= 60) ? 'va_compl' : 'va_complF');
  }
  if (vitaOpen() || now - (v.lastA || -99) < 6 || R() > 0.07) return;
  const L = [];
  const am = v.amici.filter(a => !a.lontano);
  const amN = am.filter(a => vgFriendKm(a) <= 60);   // V.0.45.0: chi abita vicino a dove vivi adesso
  if (amN.length && age >= 20 && ok('va_aiuto', 30)) L.push('va_aiuto');
  if (am.some(a => a.v >= 55 && vaAge(now - a.eta * 52) >= 0) && age >= 24 && age <= 50 && ok('va_nozze', 52)) L.push('va_nozze');
  if (am.length >= 3 && age >= 20 && ok('va_parte', 80)) L.push('va_parte');
  if (am.length && age >= 10 && vitaWork() && S.week >= 2 && S.week < END_WEEK - 1 && ok('va_stadio', 30)) L.push(vgFriendKm(am[0]) <= 120 || ageNow() < 16 ? 'va_stadio' : 'va_stadioF');   // V.0.44.0: solo a campionato in corso
  if (v.fam.gen.length && !vaAtHome() && ok('va_pranzo', 18) && !vaParFar()) L.push('va_pranzo');   // (vaParFar: più di 60 km)
  if (v.fam.gen.length && !vaAtHome() && ok('va_lontani', 26) && vaParFar()) L.push('va_lontani');
  if (v.fam.fr.some(f => vaAge(f.nato) >= 18) && age >= 20 && ok('va_frat', 45)) L.push('va_frat');
  if (age >= 22 && ok('va_rimpatriata', 70) && v.amici.length >= 3) L.push(vgKm(vgHomeTown()) <= 60 ? 'va_rimpatriata' : 'va_rimpatriataF');
  if (L.length) vaSpawn(pick(L));
}
function vaSpawn(k, d) { const ev = EVENTS.find(e => e.k === k); if (!ev) return false; const ok = spawnEvent(ev, d || {}); if (ok) { const v = V(); v.cd = v.cd || {}; v.cd[k] = bondNow(); v.lastA = bondNow(); } return ok; }
// il compleanno è quello della data di nascita (js/nascita.js)
function vaBd(o) { const n = o.nato != null ? o.nato : o.nb; return n != null && bondNow() > n && (bondNow() - n) % 52 === 0; }
function vaPickFriend(f) { const l = VF().amici.filter(a => !a.lontano && (!f || f(a))); return l.length ? pick(l) : null; }
function vaFx(id, dv, o) { if (o && ageNow() < 16) delete o.money; const p = vaFind(id); if (p && dv) { p.v = clamp(p.v + dv, 0, 100); p.lc = bondNow(); } const r = vitaFx(o || {}); if (p && dv) r._r = (r._r || '') + ` (${p.n}: rapporto ${dv > 0 ? '+' : ''}${dv})`; return r; }

if (typeof EVENTS !== 'undefined') EVENTS.push(
  { k: 'va_nuovo', once: 999, from: 'Vita', when: () => false,
    prep: (c, d) => { const a = vaNewFriend(ageNow() < 14 ? null : pick(ageNow() < 18 ? ['compagno di classe', 'vicino di casa', 'amico del calcetto del giovedì', 'conosciuto a una festa', 'compagno di palestra'] : ['collega di lavoro', 'vicino di casa', 'amico del calcetto del giovedì', 'conosciuto a una festa', 'compagno di palestra'])); return Object.assign(d, { a }); },
    t: (c, d) => (d.a.g === 'f' ? 'Una nuova amica: ' : 'Un nuovo amico: ') + d.a.n, b: (c, d) => `${d.a.n} ${d.a.c}, ${d.a.eta} anni${d.a.job ? ', ' + d.a.job : ''} (${vaHowG(d.a.how, d.a.g)}): vi siete trovati subito. Ti ha proposto di vedervi ancora.`, def: 0,
    o: [['Volentieri, ci sentiamo', (c, m) => { VF().amici.push(m.data.a); return vitaFx({ ser: 2, _r: `${m.data.a.n} entra nella tua cerchia di amici.` }); }],
        ['Ho già i miei amici', () => vitaFx({ _r: 'Un saluto e via.' })]] },
  { k: 'va_compl', once: 999, from: (c, d) => d.n || 'Amici', when: () => false,
    prep: (c, d) => { const a = vaPickFriend(x => vgFriendKm(x) <= 60 && vaBd(x)); if (!a) return null; const age = ageNow(); return Object.assign(d, { id: a.id, n: a.n, g: a.g, vac: S.week >= 41 || S.week <= 2, ms: vitaWho() === 'player' && c.matchSoon, kid: age < 14, teen: age >= 14 && age < 18 }); },
    t: (c, d) => d.n + ' compie gli anni', b: (c, d) => d.kid ? `${d.vac ? d.n + ' ti ha portato l\'invito fino a casa' : d.n + ' ha portato a scuola gli inviti'}: festa sabato pomeriggio ${pick(['alla ludoteca', 'a casa sua', 'al parco giochi', 'al campo da calcetto'])}, con la torta e i giochi.${d.ms ? ' Domenica mattina però c\'è la partita.' : ''}` : d.teen ? `${d.n}: «Sabato festeggio da me, vengono tutti! I miei ci lasciano la taverna fino a mezzanotte.»${d.ms ? ' Il giorno dopo però c\'è la partita.' : ''}` : `${d.n}: «Sabato sera festeggio, ci tengo che ci sia anche tu!»${d.ms ? ' Il giorno dopo però c\'è la partita.' : ''}`, def: 1,
    o: [[(c, d) => d.kid ? 'Ci vado con il regalo (lo sceglie la mamma)' : d.teen ? 'Ci vado e resto fino alla fine' : 'Ci vado e faccio festa fino a tardi', (c, m) => m.data.kid ? vaFx(m.data.id, 10, { ser: 4, morale: 2, _r: 'Torta, palloncini e una partita infinita in giardino. Torni a casa stanco e felice.' }) : m.data.teen ? vaFx(m.data.id, 9, { ser: 3, money: -15, cond: m.data.ms ? -3 : 0, _r: 'Alle undici e mezza passa papà a prenderti: la serata più bella del mese.' }) : vaFx(m.data.id, 10, { ser: 4, money: -40, cond: m.data.ms ? -5 : 0, fid: m.data.ms && R() < 0.4 ? -2 : 0, _r: m.data.ms ? 'Grande festa, ma la domenica le gambe pesano.' : 'Una serata memorabile.' })],
        [(c, d) => d.kid ? 'Passo un\'oretta e poi a casa' : d.teen ? 'Passo per la torta e torno presto' : 'Passo per il brindisi e torno a casa presto', (c, m) => m.data.kid || m.data.teen ? vaFx(m.data.id, 5, { ser: 2, _r: 'Gli auguri, una fetta di torta e a casa presto.' }) : vaFx(m.data.id, 5, { ser: 2, money: -30, _r: 'Il regalo, il brindisi, gli auguri. A mezzanotte sei già a letto.' })],
        ['Non ci vado', (c, m) => vaFx(m.data.id, -8, { _r: (m.data.kid ? (m.data.vac ? 'Quando vi rivedete' : 'Lunedì a scuola') + ' ti chiede perché non sei venuto. Ci è rimasto male.' : 'Gli scrivi gli auguri. Ci è rimasto un po\' male.').replace(/^Gli/, m.data.g === 'f' ? 'Le' : 'Gli').replace('rimasto', m.data.g === 'f' ? 'rimasta' : 'rimasto') })]] },
  { k: 'va_aiuto', once: 999, from: (c, d) => d.n || 'Amici', when: () => false,
    prep: (c, d) => { const a = vaPickFriend(x => vgFriendKm(x) <= 60); if (!a) return null; return Object.assign(d, { id: a.id, n: a.n, w: pick(['il trasloco', 'dipingere casa nuova', 'montare la cucina', 'sistemare il giardino dei suoi']) }); },
    t: (c, d) => d.n + ' ti chiede una mano', b: (c, d) => `${d.n}: «Sabato mattina ho ${d.w}. Mi daresti una mano? Offro io il pranzo.»`, def: 1,
    o: [['Certo, ci sono', (c, m) => vaFx(m.data.id, 12, { ser: 2, cond: vitaWho() === 'player' ? -2 : 0, _r: 'Una mattinata di fatica e risate. Su di te si può contare.' })],
        ['Non posso, mi dispiace', (c, m) => vaFx(m.data.id, -6, { _r: 'Ha trovato qualcun altro. Ma se n\'è ricordato.' })]] },
  { k: 'va_nozze', once: 999, from: (c, d) => d.n || 'Amici', when: () => false,
    prep: (c, d) => { const a = vaPickFriend(x => x.v >= 55 && !x.sp); if (!a) return null; const km = vgFriendKm(a); return Object.assign(d, { id: a.id, n: a.n, test: a.v >= 75, km, trip: km > 60 ? vgTrip(km) : null }); },
    t: (c, d) => d.n + ' si sposa', b: (c, d) => `${d.n}: «Mi sposo a giugno!${d.test ? ' E voglio te come testimone.' : ' Ci sarai, vero?'}»${d.trip ? `\n\nLa festa è a ${vgHomeTown().city}, a ${d.km >= 1500 ? 'un volo' : d.km + ' km'} da dove vivi adesso: serve ${d.trip.t} e una notte in albergo.` : ''}`, def: 1,
    o: [[(c, d) => (d.test ? 'Sì, sarò il testimone' : 'Ci sarò, con un bel regalo') + (d.trip ? ` (viaggio: ${eur(d.trip.c + 90)})` : ''), (c, m) => { const p = vaFind(m.data.id); if (p) p.sp = true; const tr = m.data.trip; return vaFx(m.data.id, m.data.test ? 15 : 10, { ser: 4, money: -(m.data.test ? 400 : 200) - (tr ? tr.c + 90 : 0), cond: tr ? tr.f : 0, _r: (m.data.test ? 'Il discorso al pranzo ha fatto piangere mezza sala.' : 'Un bel matrimonio, si balla fino a tardi.') + (tr ? ' Il viaggio di ritorno, il giorno dopo, è lungo.' : '') }); }],
        ['Mando solo il regalo', (c, m) => { const p = vaFind(m.data.id); if (p) p.sp = true; return vaFx(m.data.id, -5, { money: -150, _r: 'Il regalo è arrivato, tu no.' }); }]] },
  { k: 'va_parte', once: 999, from: (c, d) => d.n || 'Amici', when: () => false,
    prep: (c, d) => { const a = vaPickFriend(); if (!a) return null; return Object.assign(d, { id: a.id, n: a.n, dove: pick(['Londra', 'Berlino', 'Milano', 'Amsterdam', 'Barcellona', 'Dubai', 'Monaco di Baviera', 'Parigi']) }); },
    t: (c, d) => d.n + ' se ne va a ' + d.dove, b: (c, d) => `${d.n}: «Mi hanno offerto un lavoro a ${d.dove}, parto il mese prossimo. Venerdì faccio una festa d'addio.»`, def: 0,
    o: [['Vado alla festa: ci sentiremo spesso', (c, m) => { const p = vaFind(m.data.id); if (p) { p.lontano = m.data.dove; p.city = m.data.dove; } return vaFx(m.data.id, 8, { ser: -2, money: -30, _r: 'Abbracci, promesse e un volo da prenotare per andarlo a trovare.' }); }],
        ['Gli scrivo per salutarlo', (c, m) => { const p = vaFind(m.data.id); if (p) { p.lontano = m.data.dove; p.city = m.data.dove; } return vaFx(m.data.id, -4, { ser: -2, _r: 'Un messaggio e un «buona fortuna».' }); }]] },
  { k: 'va_stadio', once: 999, from: (c, d) => d.n || 'Amici', when: () => false,
    prep: (c, d) => { const a = vaPickFriend(); if (!a) return null; return Object.assign(d, { id: a.id, n: a.n }); },
    t: (c, d) => d.n + ' vuole venire alla partita', b: (c, d) => vitaWho() === 'player' && (S.player.status === 'youth' || ageNow() < 16) ? `${d.n}: «Domenica vengo a vederti giocare con ${ageNow() < 14 ? 'mio papà' : 'gli altri'}! ${S.player.ruolo === 'P' ? 'Para tutto, eh.' : S.player.ruolo === 'D' ? 'Non farne passare nessuno, eh.' : 'Fai gol, eh.'}» (Per le partite delle giovanili non si paga.)` : `${d.n}: «Domenica porto anche gli altri del gruppo a vederti${vitaWho() === 'player' ? ' giocare' : ''}! Ci procuri i biglietti?»`, def: 0,
    o: [[(c, d) => vitaWho() === 'player' && (S.player.status === 'youth' || ageNow() < 16) ? 'Che bello, vi aspetto!' : 'Biglietti per tutti, offro io', (c, m) => vaFx(m.data.id, 9, { ser: 3, money: -60, morale: vitaWho() === 'player' ? 2 : 0, _r: 'Li senti cantare dalla tribuna. Dopo, tutti a mangiare insieme.' })],
        [(c, d) => vitaWho() === 'player' && (S.player.status === 'youth' || ageNow() < 16) ? 'Va bene, ma non urlate troppo' : 'Vi mando i link per comprarli', (c, m) => vaFx(m.data.id, 2, { _r: 'Vengono lo stesso, e ti aspettano all\'uscita.' })],
        ['Meglio di no, mi mette ansia', (c, m) => vaFx(m.data.id, -5, { _r: 'Non insiste. Ma ci teneva.' })]] },
  { k: 'va_pranzo', once: 999, from: () => VF().fam.gen.some(x => x.id === 'ma') ? 'Mamma' : 'Papà', when: () => false, t: 'Il pranzo della domenica',
    prep: (c, d) => Object.assign(d, { busy: vitaSunBusy(), kids: vitaKidsTxt() }),
    b: (c, d) => `La mamma: «Domenica vieni a pranzo? È da un po' che non ti vediamo. Faccio le lasagne.${d.kids ? ` E porta ${d.kids}, che i nonni non vedono l'ora.` : ''}»${d.busy ? '\n\nDomenica però giochi.' : ''}`, def: 0,
    o: [[(c, d) => d.busy ? 'Domenica sera, dopo la partita' : 'Ci vado, e porto il dolce', (c, m) => { VF().fam.gen.forEach(g => { g.v = clamp(g.v + (m.data.busy ? 6 : 8), 0, 100); g.lc = bondNow(); }); return vitaFx({ ser: 4, money: -15, _r: m.data.busy ? 'Cena dalla mamma dopo la partita: le lasagne riscaldate sono ancora più buone.' : 'Tre ore a tavola e il caffè sul divano. Torni a casa con le vaschette degli avanzi.' }); }],
        [(c, d) => d.busy ? 'La prima domenica di sosta' : 'Questa settimana non riesco', (c, m) => { VF().fam.gen.forEach(g => { g.v = clamp(g.v + (m.data.busy ? 2 : -4), 0, 100); }); return vitaFx({ _r: m.data.busy ? '«Allora alla sosta. Segno sul calendario.»' : '«Va bene, sarà per la prossima.» Il tono dice il contrario.' }); }]] },
  // V.0.45.0: quando vivi lontano da dove sei cresciuto
  { k: 'va_complF', once: 999, from: (c, d) => d.n || 'Amici', when: () => false,
    prep: (c, d) => { const a = vaPickFriend(vaBd); if (!a) return null; const km = vgFriendKm(a); return Object.assign(d, { id: a.id, n: a.n, g: a.g, teen: ageNow() < 18, km, trip: vgTrip(km), city: a.lontano || (a.pl && a.pl.city) || vgHomeTown().city }); },
    t: (c, d) => d.n + ' compie gli anni', b: (c, d) => `${d.n} festeggia sabato ${aCity(d.city)}. «Lo so che sei lontano… ma se riesci a venire sarebbe bellissimo.» Da dove vivi adesso ${d.km >= 1500 ? 'serve un volo' : 'sono ' + d.km + ' km'}.`, def: 1,
    o: [[(c, d) => `${d.trip.go || 'Prendo ' + d.trip.t}: ${d.g === 'f' ? 'le' : 'gli'} faccio una sorpresa${d.trip.c ? ` (${eur(d.trip.c)})` : ''}`, (c, m) => vaFx(m.data.id, 14, { ser: 5, money: -m.data.trip.c, cond: m.data.trip.f, _r: m.data.teen ? 'Quando ti ha visto entrare non ci credeva. Torta, musica e foto fino alle undici, poi dormi in macchina per tutto il ritorno.' : 'Quando ti ha visto entrare non ci credeva. Una notte di festa e il viaggio di ritorno con gli occhi chiusi.' })],
        ['Videochiamata alla festa e un regalo spedito', (c, m) => vaFx(m.data.id, 5, { money: m.data.teen ? -15 : -40, _r: m.data.teen ? 'Ti hanno messo sul telefono accanto alla torta: hai cantato anche tu.' : 'Ti hanno messo sul telefono in mezzo al tavolo per il brindisi.' })],
        [(c, d) => (d.g === 'f' ? 'Le' : 'Gli') + ' scrivo gli auguri', (c, m) => vaFx(m.data.id, -3, { _r: 'Un messaggio. Lontano è lontano.' })]] },
  { k: 'va_stadioF', once: 999, from: (c, d) => d.n || 'Amici', when: () => false,
    prep: (c, d) => { const a = vaPickFriend(); if (!a) return null; const km = vgFriendKm(a); return Object.assign(d, { id: a.id, n: a.n, km, city: vgHere().city }); },
    t: (c, d) => d.n + ' viene a trovarti', b: (c, d) => `${d.n}: «Questo weekend scendo ${aCity(d.city)}: ${d.km >= 1500 ? 'ho trovato un volo a poco' : d.km + ' km, ma ne vale la pena'}. Vengo alla partita e poi mi porti a mangiare qualcosa di tipico?»`, def: 0,
    o: [['Ti ospito io: ti aspetto allo stadio', (c, m) => vaFx(m.data.id, 12, { ser: 5, money: -80, morale: vitaWho() === 'player' ? 2 : 0, _r: 'Un weekend come ai vecchi tempi, ma in una città nuova. Riparte promettendo di tornare.' })],
        ['Questo weekend è complicato, rimandiamo', (c, m) => vaFx(m.data.id, -4, { _r: '«Ok, alla prossima.» Ci teneva.' })]] },
  { k: 'va_rimpatriataF', once: 999, from: 'Amici', when: () => false, t: 'La rimpatriata della vecchia compagnia',
    prep: (c, d) => { const km = vgKm(vgHomeTown()); return Object.assign(d, { km, trip: vgTrip(km), city: vgHomeTown().city, pause: typeof agState === 'function' ? agState().free : S.week >= END_WEEK || S.week <= 1 || (typeof NT_WIN !== 'undefined' && NT_WIN.includes(S.week)) }); },
    b: (c, d) => `Nel gruppo degli amici di sempre si organizza una cena ${aCity(d.city)}, come ai vecchi tempi. «Tu quando torni? La facciamo quando ci sei anche tu!» Da dove vivi adesso ${d.km >= 1500 ? 'serve un volo' : 'sono ' + d.km + ' km'}.`, def: 1,
    o: [[(c, d) => d.pause ? `Torno per la cena (${eur(d.trip.c + 45)})` : 'Fatela alla prossima sosta: torno apposta', (c, m) => { VF().amici.filter(a => !a.lontano).forEach(a => { a.v = clamp(a.v + 8, 0, 100); a.lc = bondNow(); }); return vitaFx({ ser: 6, money: -(m.data.trip.c + 45), cond: m.data.pause ? 0 : m.data.trip.f, _r: 'Le solite storie raccontate per la centesima volta, e si ride lo stesso. Per una sera sei di nuovo a casa.' }); }],
        ['Fatela senza di me, mandatemi le foto', () => { VF().amici.forEach(a => { a.v = clamp(a.v - 2, 0, 100); }); return vitaFx({ _r: 'Le foto arrivano a mezzanotte, con il tuo posto vuoto e un cartello con il tuo nome.' }); }]] },
  { k: 'va_lontani', once: 999, from: () => VF().fam.gen.some(x => x.id === 'ma') ? 'Mamma' : 'Papà', when: () => false, t: 'Quando torni a casa?',
    prep: (c, d) => Object.assign(d, { dove: vaWhere() || 'là', km: vaParKm(), due: VF().fam.gen.length > 1 }),
    b: (c, d) => `La mamma, al telefono: «Ci manchi. ${d.due ? (d.km >= 1500 ? 'Papà dice che potremmo prendere un aereo e venire noi a ' + d.dove + ', se non disturbiamo.' : 'Papà dice che potremmo venire noi a ' + d.dove + ' per un weekend, se non disturbiamo.') : `Potrei venire io a ${d.dove}${d.km >= 1500 ? ', in aereo' : ' per un weekend'}, se non disturbo.`} Oppure torni tu, quando hai un giorno libero?»`, def: 0,
    o: [[(c, d) => ageNow() < 18 ? 'Venite voi: vi faccio vedere dove vivo' : d.due ? 'Venite voi: vi ospito e vi porto allo stadio' : 'Vieni tu: ti ospito e ti porto allo stadio', (c, m) => { VF().fam.gen.forEach(g => { g.v = clamp(g.v + 9, 0, 100); g.lc = bondNow(); }); return vitaFx({ ser: 5, money: ageNow() < 18 ? 0 : -200, _r: ageNow() < 18 ? `Due giorni con i tuoi a ${m.data.dove}: la partita, una pizza e la mamma che ti rifà l'armadio.` : `Un weekend con i tuoi a ${m.data.dove}: in tribuna a fare il tifo, poi a cena. ${m.data.due ? 'Partono con mille foto' : 'Alla partenza, mille foto e un abbraccio lungo'}.` }); }],
        [(c, d) => ageNow() < 18 ? 'Al primo weekend libero torno a casa' : d.km > 600 ? 'Al primo giorno libero prendo un volo e torno io' : 'Al primo giorno libero prendo il treno e torno io', (c, m) => { VF().fam.gen.forEach(g => { g.v = clamp(g.v + 7, 0, 100); g.lc = bondNow(); }); return vitaFx({ ser: 3, money: ageNow() < 18 ? 0 : m.data.km >= 1500 ? -250 : -120, cond: -2, _r: 'Due giorni a casa, la cucina di sempre. Il viaggio però si sente nelle gambe.' }); }],
        ['Per ora una videochiamata', () => { VF().fam.gen.forEach(g => { g.v = clamp(g.v - 3, 0, 100); }); return vitaFx({ _r: 'Una lunga videochiamata. «Va bene, ma vienici a trovare presto.»' }); }]] },
  { k: 'va_compgen', once: 999, from: 'Famiglia', when: () => false,
    prep: (c, d) => { const l = VF().fam.gen.filter(vaBd), g = l.length ? pick(l) : null; if (!g) return null; const home = vaAtHome(), km = home ? 0 : vaParKm(); return Object.assign(d, { id: g.id, r: g.r, eta: vaAge(g.nato), dt: g.dn != null ? affCap(nsGiorno(g.dn)) : 'Domenica', home, kid: ageNow() < 12, km, trip: km > 60 ? vgTrip(km) : null, city: vgHomeTown().city }); },
    t: (c, d) => 'Il compleanno di ' + d.r, b: (c, d) => d.home ? `${d.dt} ${d.r} compie ${d.eta} anni. ${d.kid ? 'In casa si prepara la torta, e tu vorresti fare una sorpresa.' : 'Si festeggia a casa, e tu vuoi fare la tua parte.'}` : `${d.dt} ${d.r} compie ${d.eta} anni. La famiglia si ritrova a cena ${aCity(d.city)}.${d.trip ? ` Da dove vivi adesso ${d.km >= 1500 ? 'serve un volo' : 'sono ' + d.km + ' km'}.` : ''}`, def: 0,
    o: [[(c, d) => d.home ? (d.kid ? (d.r === 'mamma' ? 'Le' : 'Gli') + ' preparo un disegno e un biglietto' : (d.r === 'mamma' ? 'Le' : 'Gli') + ' compro un regalo con i miei risparmi') : d.trip ? `${d.trip.go || 'Prendo ' + d.trip.t} e ci sono` : 'Ci sono, con un regalo', (c, m) => m.data.trip ? vaFx(m.data.id, 12, { ser: 4, money: -(m.data.trip.c + 30), cond: m.data.trip.f, _r: 'Arrivi di sorpresa a metà cena: la faccia che ha fatto vale tutto il viaggio.' }) : m.data.home ? vaFx(m.data.id, 10, { ser: 4, money: m.data.kid ? 0 : -25, _r: m.data.kid ? 'Il disegno finisce attaccato al frigo. Per anni.' : 'Un regalo piccolo, ma scelto da te: si vede che si è ' + (m.data.r === 'mamma' ? 'commossa.' : 'commosso.') }) : vaFx(m.data.id, 10, { ser: 4, money: -60, _r: 'Le candeline, le foto, i ricordi di quando eri piccolo.' })],
        [(c, d) => d.home ? (d.kid ? 'Aiuto a preparare la torta' : (d.r === 'mamma' ? 'Le' : 'Gli') + ' faccio gli auguri a colazione') : 'Faccio solo una videochiamata', (c, m) => m.data.home ? vaFx(m.data.id, m.data.kid ? 8 : 3, { ser: 2, _r: m.data.kid ? 'Farina dappertutto, ma la torta è venuta.' : 'Un abbraccio e gli auguri: basta così.' }) : vaFx(m.data.id, -3, { _r: 'Ti salutano tutti dallo schermo.' })]] },
  { k: 'va_frat', once: 999, from: (c, d) => d.n || 'Famiglia', when: () => false,
    prep: (c, d) => { const f = VF().fam.fr.find(x => vaAge(x.nato) >= 18); if (!f) return null; return Object.assign(d, { id: f.id, n: f.n, r: f.r, what: pick(['aprire un bar', 'la caparra della casa', 'la macchina nuova', 'un master all\'estero']), amt: pick([1000, 2000, 3000, 5000]) }); },
    t: (c, d) => d.n + ' ti chiede un aiuto', b: (c, d) => `${d.n} (${d.r}): «Mi servirebbero ${eur(d.amt)} per ${d.what}. Te li restituisco entro l'anno, promesso.»`, def: 1,
    o: [[(c, d) => 'Gli presto ' + eur(d.amt), (c, m) => { const v = VF(); v.debF = (v.debF || []).concat([{ id: m.data.id, amt: m.data.amt, at: bondNow() + rint(20, 45), ok: R() < 0.8 }]); return vaFx(m.data.id, 12, { money: -m.data.amt, _r: 'Ti ringrazia con un abbraccio.' }); }],
        ['Non posso, mi dispiace', (c, m) => vaFx(m.data.id, -8, { _r: 'Capisce. O almeno ci prova.' })]] },
  { k: 'va_rimpatriata', once: 999, from: 'Amici', when: () => false, t: 'La rimpatriata della vecchia compagnia',
    b: () => `Nel gruppo degli amici di sempre qualcuno propone una cena tutti insieme, come ai vecchi tempi.`, def: 0,
    o: [['Ci vado, non vedo l\'ora', () => { VF().amici.filter(a => !a.lontano).forEach(a => { a.v = clamp(a.v + 6, 0, 100); a.lc = bondNow(); }); return vitaFx({ ser: 5, money: -45, _r: 'Le solite storie raccontate per la centesima volta, e si ride lo stesso.' }); }],
        ['Stavolta passo', () => { VF().amici.forEach(a => { a.v = clamp(a.v - 3, 0, 100); }); return vitaFx({ _r: 'Ti mandano le foto della serata.' }); }]] }
);
// i prestiti ai fratelli tornano (quasi sempre)
function vaDebWeek() { const v = S.vita; if (!v || !v.debF || !v.debF.length) return; const now = bondNow();
  v.debF = v.debF.filter(d => { if (now < d.at) return true; const p = vaFind(d.id); if (d.ok) { S.player.money += d.amt; if (p) p.v = clamp(p.v + 4, 0, 100); addMsg(p ? p.n : 'Famiglia', 'Il prestito restituito', `${p ? p.n : 'Tuo fratello'}: «Come promesso, ecco i tuoi ${eur(d.amt)}. Grazie davvero.»`); }
    else { if (p) p.v = clamp(p.v - 6, 0, 100); v.ser = clamp(v.ser - 3, 0, 100); addMsg(p ? p.n : 'Famiglia', 'Il prestito', `${p ? p.n : 'Tuo fratello'}: «Ti chiedo ancora un po' di pazienza per quei soldi…» (serenità -3)`); }
    return false; }); }

// la pagina
function vaBar(x) { return uiBar(x, { w: 80, num: 1 }); }
function vaLast(p) { const w = bondNow() - (p.lc || bondNow()); return w <= 1 ? 'di recente' : w < 5 ? w + ' settimane fa' : w < 52 ? Math.round(w / 4.3) + ' mesi fa' : 'più di un anno fa'; }
function vaBtns(p, ks) { return ks.map(k => `<button data-va="${k}:${p.id}" style="margin:2px">${VA_ACT[k].n}${VA_ACT[k].cost && ageNow() >= 16 ? ' · ' + eur(k === 'due' && ageNow() < 18 ? 15 : VA_ACT[k].cost) : ''}</button>`).join(''); }
function vitaPage() {
  const v = VF(), pa = v.partner, age = ageNow(), now = bondNow();
  const famRows = v.fam.gen.concat(v.fam.fr).map(p => `<tr><td><b>${esc(p.r[0].toUpperCase() + p.r.slice(1))}</b><br>${esc(p.n)} ${esc(p.c)}${p.id === 'ma' && rdNub(p) ? `<br><span class="mute" style="font-size:.78rem">nata ${esc(p.cn)}</span>` : ''}</td><td class="n">${vaAge(p.nato)}<span class="only-m"> anni</span></td><td>${esc(vaJobOf(p))}${typeof pgSub === 'function' ? pgSub(p.id === 'pa' || p.id === 'ma' ? 'gen' : 'fr', p) : ''}</td><td><span style="white-space:nowrap">${vaBar(p.v)}</span><div class="mute" style="font-size:.78rem">${affFamW(p.v)}</div></td><td class="mute">${vaLast(p)}</td><td>${vaBtns(p, vaAtHome() && !(typeof pgConTe === 'function' && !(p.id === 'pa' || p.id === 'ma') && !pgConTe('fr', p)) ? ['tempo'] : p.id === 'pa' || p.id === 'ma' ? (vaParFar() ? ['chiama', 'visita', 'ospiti'] : ['chiama', 'pranzo']) : vaParFar() ? ['chiama', 'regalo'] : ['chiama', 'uscita'])}</td></tr>`).join('');
  const figli = v.figli.map((f, i) => `<tr><td><b>${f.g === 'f' ? 'Figlia' : 'Figlio'}</b><br>${esc(f.n)}${lgConTxt(f)}</td><td class="n">${vitaAge(f.b) < 1 ? Math.max(0, Math.round((now - f.b) / 4.3)) + ' mesi' : vitaAge(f.b) + '<span class="only-m"> ' + (vitaAge(f.b) === 1 ? 'anno' : 'anni') + '</span>'}</td><td>${vitaAge(f.b) < 3 ? 'piccolissim' + (f.g === 'f' ? 'a' : 'o') : vitaAge(f.b) < 6 ? 'all\'asilo' : vitaAge(f.b) < 19 ? 'va a scuola' : typeof pgOcc === 'function' ? esc(pgOcc('kid', f).t) : 'grande ormai'}${typeof pgSub === 'function' ? pgSub('kid', f) : ''}</td><td style="white-space:nowrap">${vaBar(kidV(f))}</td><td class="mute">${kidNote(f)}</td><td>${kidBtns(f, i)}</td></tr>`).join('');
  const calcio = typeof bonds === 'function' ? Object.values(bonds()).filter(b => b.v >= 35).sort((a, b) => b.v - a.v).slice(0, 8) : [];
  const g = pa ? vitaPn(pa.g) : null;
  return `<div class="grid">
   ${affGroupHTML()}
   ${vitaHTML(true)}
   <div class="card"${pa ? ' style="grid-column:1/-1"' : ''}><h3>Vita sentimentale</h3>${pa ? `<div class="love-c"><div><div class="face-row love-h"><div><b>${typeof pnLove === 'function' ? pnLove(pa) : esc(pa.n)}</b><div class="mute">${naEta(pa, pa.since)} anni, ${esc(pa.job)}</div></div></div><div class="kv">
      <span>Situazione</span><span>${vitaStato(pa)}${pa.wed && !pa.sp ? ` · ${vpRito(pa)} tra ${Math.max(1, Math.round((pa.wed - now) / 4.3))} mesi${pa.wm && pa.wm.loc ? ' (' + esc(pa.wm.loc) + ')' : ''}` : ''}</span>
      <span>Dove</span><span>${(h => pa.conv && !pa.dist ? 'vivete insieme a ' + esc(h.city) : esc(vitaPn(pa.g).a) + ' vive a ' + esc(h.city) + (v.home && h !== v.home ? `, tu a ${esc(v.home.city)}` : ''))(vitaPaHome(pa) || v.home)}</span>
      ${v.trying && !v.att ? '<span>Un figlio</span><span>ci state provando</span>' : ''}${v.adoz ? '<span>Un figlio</span><span>avete cominciato il percorso per l\'affido o l\'adozione</span>' : ''}${v.att ? `<span>In arrivo</span><span>${v.att.tw ? 'due gemelli' : v.att.g ? (v.att.g === 'm' ? 'un maschio' : 'una femmina') : 'un bambino'}${v.att.n ? ', ' + esc(v.att.n) + (v.att.n2 ? ' e ' + esc(v.att.n2) : '') : ''} · tra ${Math.max(1, Math.round((v.att.due - now) / 4.3))} mesi</span>` : ''}
      ${v.seek ? `<span>Cerchi ${vitaWho() === 'player' ? 'squadra' : 'lavoro'}</span><span>entro ${vitaSeekKm(v.seek)} km da ${esc(v.seek.city)}, dove vive la famiglia (${v.seek.down === 0 ? 'senza scendere sotto la ' + esc(TIERS[Math.min(v.seek.tier, TIERS.length - 1)].name) : 'anche scendendo di categoria'})</span>` : ''}
      <span>Insieme da</span><span>${(w => w < 52 ? Math.max(1, Math.round(w / 4.3)) + ' mesi' : Math.floor(w / 52) + (w >= 104 ? ' anni' : ' anno'))(now - pa.since)}</span>
      <span>Rapporto</span><span>${vaBar(pa.v)} <span class="mute">${affFase(pa)}</span></span>${typeof tnRowHTML === 'function' ? tnRowHTML() : ''}</div>${typeof tnBtnHTML === 'function' ? tnBtnHTML() : ''}</div>
      <div><h4>Fate qualcosa voi due</h4><div class="love-b"><button data-vita="sera">${pa.dist ? 'Vai a trovar' + g.la : 'Una serata insieme'}</button><button data-vp="regalo">Un regalo<small>${eur(120)}</small></button>${!pa.dist ? `<button data-vp="weekend">Un weekend fuori<small>${eur(450)}</small></button>` : ''}${vpButtons(pa)}${pa.v < 45 ? '<button data-vp="parla">Parlate di come va</button>' : ''}</div>${vpPropHTML(pa)}</div></div>${affLoveHTML(pa)}`
     : v.cotta || (age >= 13 && age < 18) ? (typeof rgHTML === 'function' ? rgHTML() : '') : `<p>${age < 16 ? 'Sei ancora piccolo: per adesso ci sono la scuola, gli amici e il pallone.' : 'Single.'}</p>${age >= 16 ? `<div class="kv"><span>Ti interessano</span><span><select id="vitaCerca"><option value="f"${v.cerca === 'f' ? ' selected' : ''}>le ragazze</option><option value="m"${v.cerca === 'm' ? ' selected' : ''}>i ragazzi</option><option value="b"${v.cerca === 'b' ? ' selected' : ''}>le ragazze e i ragazzi</option>${v.cerca === '?' ? '<option value="?" selected>non lo so ancora</option>' : ''}</select></span></div>
      <div class="row" style="gap:6px;margin-top:8px"><button data-vp="esci">Esci con gli amici per conoscere gente (${eur(40)})</button></div>` : ''}`}
     </div>${lgExHTML()}
   <div class="card" style="grid-column:1/-1"><h3>Famiglia</h3>${famRows || figli ? `<table class="nostack rel"><tr><th>Chi</th><th class="n">Età</th><th>Cosa fa</th><th>Rapporto</th><th>Ultima volta</th><th></th></tr>${famRows}${figli}</table>` : '<p class="mute">I tuoi genitori non ci sono più; ti resta il loro ricordo.</p>'}</div>
   ${affFriendsHTML()}
   ${calcio.length ? `<div class="card" style="grid-column:1/-1"><h3>Amici dal calcio</h3><p class="mute" style="font-size:.85rem;margin-top:0">${calcio.map(b => `<b>${esc(b.n)}</b> <span class="mute">(${esc(typeof BOND_T !== 'undefined' && BOND_T[b.t] ? BOND_T[b.t][0].toLowerCase() : 'legame')})</span>`).join(' · ')}</p><p class="mute" style="font-size:.8rem">Compagni, allenatori e dirigenti con cui hai un legame: li trovi tutti, con le azioni, in Carriera → Legami.</p></div>` : ''}
  </div>`;
}
function vaPartnerAct(k) {
  const v = V(), pa = v.partner, now = bondNow(); v.cd = v.cd || {};
  if (k === 'esci') { if (ageNow() < 16) return ''; if (v.cd.esci && now - v.cd.esci < 4) return 'Sei uscito da poco'; v.cd.esci = now; S.player.money = Math.max(0, S.player.money - 40); v.ser = clamp(v.ser + 2, 0, 100);
    if (!pa && R() < 0.35 && !vitaOpen()) { vitaSpawn('v_incontro', {}); return 'Serata fuori: qualcuno ti ha colpito (guarda la Posta).'; } return 'Serata con gli amici: nessun incontro speciale, ma ci si diverte (serenità +2).'; }
  if (!pa) return '';
  if (k === 'regalo') { if (v.cd.preg && now - v.cd.preg < 12) return 'Gli hai fatto un regalo da poco'; v.cd.preg = now; S.player.money = Math.max(0, S.player.money - 120); return pick(['Un mazzo di fiori senza motivo: sorriso garantito.', 'Il libro che voleva da mesi.', 'I biglietti per un concerto.']) + ' ' + (vitaFx({ v: 7, ser: 1 })._r || ''); }
  if (k === 'weekend') { if (v.cd.pwk && now - v.cd.pwk < 16) return 'Siete già andati via da poco'; v.cd.pwk = now; S.player.money = Math.max(0, S.player.money - 450);
    const ms = vitaWho() === 'player' && inSeason(); return `Weekend ${pick(['al lago', 'in montagna', 'al mare', 'in una città d\'arte', 'alle terme'])}${ms ? ' tra una partita e l\'altra' : ''}. ` + (vitaFx({ v: 12, ser: 6, cond: ms ? -2 : 0 })._r || ''); }
  if (k === 'parla') { if (v.cd.ppar && now - v.cd.ppar < 6) return 'Ne avete parlato da poco'; v.cd.ppar = now;
    return R() < 0.6 ? 'Una lunga chiacchierata sincera: vi siete capiti. ' + (vitaFx({ v: 12, ser: 3 })._r || '') : 'Ne è uscita una discussione. Serve tempo. ' + (vitaFx({ v: -3, ser: -2 })._r || ''); }
  return '';
}
function vitaPageBind() {
  vitaBind();
  document.querySelectorAll('[data-va]').forEach(b => b.onclick = () => { const [k, id] = b.dataset.va.split(':'); toast(vaAct(id, k)); saveLocal(); render(); });
  document.querySelectorAll('[data-famact]').forEach(b => b.onclick = () => { toast(famAct(b.dataset.famact)); saveLocal(); render(); });
  document.querySelectorAll('[data-kid]').forEach(b => b.onclick = () => { const [k, i] = b.dataset.kid.split(':'); toast(kidAct(+i, k)); saveLocal(); render(); });
  document.querySelectorAll('[data-vp]').forEach(b => b.onclick = () => { toast(vaPartnerAct(b.dataset.vp)); saveLocal(); render(); });
}

/* ================= V.0.34.0: la vita di coppia, le tappe, la casa ================= */
const VITA_BIG = ['Milano', 'Roma', 'Torino', 'Bologna', 'Firenze', 'Napoli', 'Bari', 'Verona', 'Padova', 'Genova', 'Venezia', 'Trieste', 'Palermo', 'Catania', 'Cagliari', 'Pescara', 'Ancona', 'Perugia', 'Brescia', 'Bergamo', 'Parma', 'Trento', 'Lecce', 'Reggio Calabria', 'Udine', 'Modena', 'Salerno'];
function vitaCityObj(n) { const c = CITIES.find(x => x[0] === n); return c ? { city: n, geo: c[1], lon: LON[n] } : null; }
function vitaNearCity(cen, km) {
  const l = CITIES.filter(c => LON[c[0]] != null && cityDist({ geo: c[1], lon: LON[c[0]] }, cen) * 11 <= km);
  const c = l.length ? pick(l) : null; return c ? { city: c[0], geo: c[1], lon: LON[c[0]] } : { city: cen.city, geo: cen.geo, lon: cen.lon };
}
function vitaFarCity(cen) { const l = VITA_BIG.map(vitaCityObj).filter(x => x && cityDist(x, cen) * 11 > 160); return l.length ? pick(l) : vitaCityObj('Milano'); }
// dove vive chi ti sta accanto: a casa vostra se convivete, altrimenti a casa sua (vicino a dove l'hai conosciut*)
function vitaPaHome(pa) {
  const v = V(); if (!pa) return null;
  if (pa.conv && !pa.dist) return v.home;
  if (pa.conv && pa.dist && v.home) return v.home;
  if (!pa.home) { const cl = vitaClubNow(), c = cl != null ? S.clubs[cl] : null, cen = c && orDom(c) && vitaKm(cl) > 60 ? { city: c.city, geo: c.geo, lon: c.lon, nat: c.nat || null } : v.home; pa.home = vitaNearCity(cen, 25); }
  return pa.home;
}
const VP_ACT = {
  cena: { n: 'Cena fuori', cost: 70, cd: 4, v: 7, ser: 3, st: 'all', l: ['Una trattoria sui colli: si parla per ore.', 'Sushi e risate: vi siete raccontati tutto.', 'La pizzeria del vostro primo appuntamento.'] },
  cinema: { n: 'Cinema o concerto', cost: 35, cd: 3, v: 5, ser: 2, st: 'fid', l: ['Un film che vi è piaciuto a tutti e due (miracolo).', 'Un concerto in piazza: cantate a squarciagola.'] },
  amici: { n: 'Uscita con i tuoi amici', cost: 40, cd: 6, v: 4, ser: 3, st: 'fid', l: ['Ai tuoi amici piace: «Finalmente una persona seria».', 'Serata in compagnia: si integra subito nel gruppo.'], fx: () => VF().amici.filter(a => !a.lontano).forEach(a => { a.v = clamp(a.v + 2, 0, 100); }) },
  genit: { get n() { const g = VF().fam.gen.filter(x => x.id === 'pa' || x.id === 'ma'); return g.length === 1 ? 'Pranzo ' + (g[0].id === 'ma' ? 'dalla mamma' : 'da papà') : 'Pranzo con i tuoi genitori'; }, when: () => VF().fam.gen.length > 0, cost: 0, cd: 20, v: 6, ser: 2, st: 'fid', l: ['La mamma tira fuori le foto di quando eri piccolo. Imbarazzo totale, ma va benissimo.', 'Papà resta in silenzio per dieci minuti, poi parte con le barzellette.'], fx: () => VF().fam.gen.forEach(g => { g.v = clamp(g.v + 3, 0, 100); }) },
  sorpresa: { n: 'Una sorpresa', cost: 60, cd: 12, v: 9, ser: 3, st: 'all', l: ['Colazione a letto e un biglietto: si è commoss* davvero.', 'L\'hai aspettat* fuori dal lavoro con i fiori.', 'Una caccia al tesoro per casa, con il regalo alla fine.'] },
  divano: { n: 'Serata sul divano', cost: 0, cd: 2, v: 4, ser: 2, st: 'casa', l: ['Una serie, una coperta, la pizza a domicilio.', 'Cucinate insieme e il risultato è commestibile.'] },
  lavori: { n: 'Sistemate casa insieme', cost: 150, cd: 10, v: 5, ser: 3, st: 'casa', l: ['Una parete da ridipingere e mezza giornata a ridere.', 'Mobili nuovi in salotto: litigate sulle istruzioni, poi è bellissimo.'] },
  vacanza: { n: 'Le vacanze insieme', cost: 1800, cd: 40, v: 15, ser: 10, st: 'casa', when: () => S.week >= 40 || S.week <= 2 || (S.week >= 17 && S.week <= 18), l: ['Una settimana al mare in Sardegna.', 'Un viaggio a Lisbona: tram, pasteis e tramonti.', 'Dieci giorni in Grecia, tra un\'isola e l\'altra.'] },
  bimbi: { n: 'Una giornata con i bambini', cost: 60, cd: 4, v: 6, ser: 6, st: 'figli', l: ['Al parco giochi e poi il gelato: tornate a casa sfiniti.', 'Lo zoo safari: i bambini parlano solo delle giraffe.', 'Una giornata al mare, castelli di sabbia e partitella in spiaggia.'] },
  baby: { n: 'Una serata solo voi due (babysitter)', cost: 90, cd: 6, v: 10, ser: 4, st: 'figli', l: ['La nonna tiene i bambini: cena fuori come ai vecchi tempi.', 'Con la babysitter a casa, finalmente un cinema in due.'] },
  video: { n: 'Videochiamata', cost: 0, cd: 1, v: 3, ser: 1, st: 'dist', l: ['Un\'ora al telefono la sera tardi.', 'Ti fa vedere la casa nuova in videochiamata.'] }
};
function vpList(pa) {
  const v = V(), kids = v.figli.some(f => vitaAge(f.b) <= 12 && lgConTe(f));
  if (pa.dist) return ['video'];
  return Object.keys(VP_ACT).filter(k => { const a = VP_ACT[k]; if (a.when && !a.when()) return false;
    return a.st === 'all' || (a.st === 'fid' && !pa.conv) || (a.st === 'casa' && pa.conv) || (a.st === 'figli' && pa.conv && kids) || (k === 'genit' && !pa.conv && !pa.met); });
}
function vpDo(k) {
  const v = V(), pa = v.partner, a = VP_ACT[k], now = bondNow(); if (!pa || !a) return '';
  v.cd = v.cd || {}; const ck = 'vp' + k;
  if (v.cd[ck] && now - v.cd[ck] < a.cd) return 'L\'avete fatto da poco: aspetta qualche settimana';
  if (a.cost && ageNow() >= 16 && (S.player.money || 0) < a.cost) return 'Non hai abbastanza soldi';
  v.cd[ck] = now; if (a.cost && ageNow() >= 16) S.player.money = Math.max(0, S.player.money - a.cost);
  if (k === 'genit') pa.met = true; if (a.fx) a.fx();
  if (k === 'bimbi') v.figli.filter(f => lgConTe(f)).forEach(f => { f.v = clamp((f.v || 70) + 4, 0, 100); f.lc = now; });
  const o = vitaPn(pa.g).o, txt = lgKidsTxt(pick(a.l).replace(/\*/g, o));
  return txt + ' ' + (vitaFx({ v: a.v, ser: a.ser })._r || '');
}
function vpButtons(pa) { return vpList(pa).map(k => `<button data-vpa="${k}">${lgKidsTxt(VP_ACT[k].n)}${VP_ACT[k].cost && ageNow() >= 16 ? `<small>${eur(VP_ACT[k].cost)}</small>` : ''}</button>`).join(''); }
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('[data-vpa]'); if (!b) return; toast(vpDo(b.dataset.vpa)); saveLocal(); render(); });

// le tappe: preparare le nozze, aspettare un figlio, i figli che crescono
function vitaMilestones() {
  const v = V(), pa = v.partner, now = bondNow(), who = vitaWho();
  if (pa && pa.wed && !pa.sp) {
    const left = pa.wed - now; pa.wm = pa.wm || {};
    if (left <= 32 && !pa.wm.a && !vitaOpen()) { pa.wm.a = 1; vitaSpawn('v_wedprep', {}); }
    else if (left <= 14 && !pa.wm.b && !vitaOpen()) { pa.wm.b = 1; vitaSpawn('v_addio', {}); }
    else if (left <= 5 && !pa.wm.c) { pa.wm.c = 1; addMsg(pa.n, 'Manca poco', `${pa.n}: «Le partecipazioni sono arrivate a tutti. ${pa.wm.loc ? 'Ho sentito ' + pa.wm.loc + ': è tutto confermato.' : 'Il ristorante è confermato.'} Mancano poche settimane!»`); }
  }
  if (v.att) {
    const a = v.att, left = a.due - now;
    if (!a.m1 && left <= 20) { a.m1 = 1; a.g = a.g || (R() < 0.5 ? 'm' : 'f'); const w = lgAtt(), ins = pa && pa.n === w; addMsg(w, 'L\'ecografia', ins ? `Siete andati insieme all'ecografia: è ${a.g === 'm' ? 'un maschio' : 'una femmina'}! ${w} ti ha stretto la mano per tutto il tempo.` : `${a.nt ? 'Non state insieme' : 'Vi siete lasciati'}, ma all'ecografia non hai voluto mancare: è ${a.g === 'm' ? 'un maschio' : 'una femmina'}. ${w} ti ha dato una copia della foto.`); v.ser = clamp(v.ser + 4, 0, 100); }
    else if (!a.m2 && left <= 12 && !vitaOpen()) { a.m2 = 1; a.g = a.g || (R() < 0.5 ? 'm' : 'f'); vitaSpawn('v_nome', { g: a.g, ns: [vitaName(a.g, 0, false), vitaName(a.g, 0, false), vitaName(a.g, 0, false)].filter((x, i, l) => l.indexOf(x) === i) }); }
    else if (!a.m3 && left <= 5 && pa && pa.n === lgAtt() && !vitaOpen()) { a.m3 = 1; vitaSpawn('v_cameretta', {}); }
  }
  v.figli.forEach(f => { const e = vitaAge(f.b); f.ms = f.ms || {};
    const T = { 1: `${f.n} ha fatto i primi passi! Dal divano al tavolo, poi giù sul tappeto. Lo avete filmato tutti.`, 3: `Primo giorno di scuola materna per ${f.n}: zainetto più grande di ${f.g === 'f' ? 'lei' : 'lui'} e lacrime solo all'uscita.`, 6: `${f.n} comincia la prima elementare. Il grembiule, l'astuccio nuovo, la foto davanti al portone.`, 11: `${f.n} va alle medie. Chiede già di tornare a casa da ${f.g === 'f' ? 'sola' : 'solo'}.`, 14: `${f.n} comincia le superiori. In casa si parla d'altro solo quando c'è la partita.`, 18: `${f.n} compie 18 anni: festa grande, e la patente da prendere.` };
    if (T[e] && !f.ms[e] && S.week >= 5 && S.week <= 8) { f.ms[e] = 1; addMsg('Famiglia', `${f.n}: ${e === 1 ? 'i primi passi' : e === 18 ? 'maggiorenne' : 'si cambia scuola'}`, T[e]); v.ser = clamp(v.ser + 2, 0, 100); }
  });
}
if (typeof EVENTS !== 'undefined') EVENTS.push(
  { k: 'v_wedprep', once: 99, from: () => V().partner.n, when: () => false, t: () => 'Organizziamo ' + vpIl(V().partner),
    b: () => `${V().partner.n}: «Dobbiamo decidere dove! Ho visto tre posti. Quale ti piace?»`, def: 0,
    o: [['La villa in collina, con il giardino', () => { const pa = V().partner; pa.wm.loc = 'la villa'; return vitaFx({ v: 6, money: -1500, _r: `Caparra versata. ${pa.n} è al settimo cielo.` }); }],
        [() => vpSame(V().partner) ? 'La sala del comune e il ristorante di sempre' : 'La chiesa del paese e il ristorante di sempre', () => { const pa = V().partner; pa.wm.loc = 'il ristorante'; return vitaFx({ v: 5, money: -600, _r: vpSame(pa) ? 'Una festa semplice, nel posto dove vi conoscono tutti. Il cuoco si commuove prima di voi.' : 'Tradizione: i nonni approvano.' }); }],
        ['Decidi tu, mi fido', () => { const pa = V().partner; pa.wm.loc = 'la location che ha scelto'; return vitaFx({ v: pa.v >= 60 ? 3 : -3, _r: pa.v >= 60 ? `Content${vitaPn(pa.g).o} di scegliere, un po' meno di farlo da sol${vitaPn(pa.g).o}.` : '«Ah, quindi decido io anche questo.»' }); }]] },
  { k: 'v_addio', once: 99, from: 'Amici', when: () => false, t: () => S.player.sesso === 'f' ? 'L\'addio al nubilato' : 'L\'addio al celibato',
    b: () => `${vpSame(V().partner) ? `Gli amici ne hanno organizzato uno solo per tutti e due, te e ${V().partner.n}` : 'Gli amici hanno organizzato ' + (S.player.sesso === 'f' ? 'l\'addio al nubilato' : 'l\'addio al celibato')}: un weekend fuori${vitaWho() === 'player' && inSeason() ? ', ma c\'è la partita la domenica' : ''}. Oppure una cena tranquilla, tutti insieme.`, def: 1,
    o: [['Il weekend fuori, si vive una volta', () => { VF().amici.forEach(a => { a.v = clamp(a.v + 5, 0, 100); }); return vitaFx({ ser: 6, money: -350, cond: vitaWho() === 'player' && inSeason() ? -6 : 0, fid: vitaWho() === 'player' && inSeason() ? -2 : 0, _r: 'Quello che è successo in quel weekend resta in quel weekend. Le gambe, però, se lo ricordano.' }); }],
        ['Una cena tranquilla con gli amici', () => { VF().amici.forEach(a => { a.v = clamp(a.v + 3, 0, 100); }); return vitaFx({ ser: 3, money: -60, _r: 'Discorsi, brindisi e qualche aneddoto imbarazzante. Perfetto.' }); }]] },
  { k: 'v_nome', once: 99, from: () => lgAtt(), when: () => false, t: 'Come lo chiamiamo?',
    b: (c, d) => `${lgAtt()}: «${d.g === 'm' ? 'Lo' : 'La'} chiamiamo? Io ho in testa ${d.ns.join(', ')}…»`, def: 0,
    o: [[(c, d) => d.ns[0], (c, m) => { V().att.n = m.data.ns[0]; return vitaFx({ v: 4, _r: 'Deciso: ' + m.data.ns[0] + '.' }); }],
        [(c, d) => d.ns[1] || d.ns[0], (c, m) => { V().att.n = m.data.ns[1] || m.data.ns[0]; return vitaFx({ v: 4, _r: 'Deciso: ' + (m.data.ns[1] || m.data.ns[0]) + '.' }); }],
        [() => 'Come il nonno (o la nonna)', (c, m) => { const g = VF().fam.gen.find(x => x.g === m.data.g) || VF().fam.gen[0]; const n = g ? g.n : m.data.ns[0]; V().att.n = n; if (g) g.v = clamp(g.v + 10, 0, 100); return vitaFx({ v: 2, ser: 3, _r: n + ', come ' + (g ? g.r : 'il nonno') + (g && g.g === 'f' ? ': si è commossa al telefono.' : ': si è commosso al telefono.') }); }]] },
  { k: 'v_cameretta', once: 99, from: () => lgAtt(), when: () => false, t: 'La cameretta',
    b: () => `Mancano poche settimane. La cameretta è ancora piena di scatoloni.`, def: 0,
    o: [['Cameretta nuova, la montiamo insieme', () => vitaFx({ v: 8, ser: 4, money: -900, _r: 'Due sabati di brugole, ma è bellissima.' })],
        ['Quella usata dei cugini', () => vitaFx({ v: 3, money: -100, _r: 'Una mano di vernice ed è come nuova.' })]] }
);

/* V.0.37.0: le tue proposte a chi ti sta accanto (prima proponeva solo l'altro) */
const VP_PROP = {
  conv: { n: 'Andiamo a vivere insieme?', ok: pa => !pa.conv && naEta(pa, pa.since) >= 18 && bondNow() - pa.since >= 16 && ageNow() >= 18, wait: pa => !pa.conv && !pa.fq && ageNow() >= 18 && naEta(pa, pa.since) >= 18 ? 16 - (bondNow() - pa.since) : 0 },
  sposa: { n: 'Sposiamoci', ok: pa => !pa.sp && !pa.wed && bondNow() - pa.since >= 40 && ageNow() >= 20, wait: pa => !pa.sp && !pa.wed && ageNow() >= 20 ? 40 - (bondNow() - pa.since) : 0 },
  figlio: { n: 'Facciamo un figlio?', ok: (pa, v) => (pa.conv || pa.sp) && !v.att && !v.trying && !v.adoz && v.figli.length < 4 && ageNow() >= 20 && ageNow() <= 52 },
  casa: { n: 'Cambiamo casa', ok: pa => pa.conv && !pa.dist },
  cane: { n: 'Prendiamo un cane?', ok: (pa, v) => pa.conv && !v.cane },
  viaggio: { n: 'Un grande viaggio insieme', ok: pa => !pa.dist },
  vicino: { n: 'Vieni a vivere vicino a me', ok: pa => pa.dist },
  pausa: { n: 'Prendiamoci una pausa', ok: pa => pa.v < 45 && !pa.sp },
  lascia: { n: 'Lasciamoci', ok: () => true }
};
function vpPropHTML(pa) {
  const v = V(), l = Object.entries(VP_PROP).filter(([k, x]) => x.ok(pa, v) || (x.wait && x.wait(pa) > 0));
  // V.0.154.0: convivenza e nozze si vedono subito, con quanto manca: prima comparivano dal nulla dopo qualche mese
  const lock = x => { const w = x.wait && !x.ok(pa, v) ? x.wait(pa) : 0; return w > 0 ? (w < 5 ? 'fra qualche settimana' : 'fra circa ' + Math.round(w / 4.3) + (Math.round(w / 4.3) === 1 ? ' mese' : ' mesi')) : ''; };
  return l.length ? `<h4>Le tue proposte</h4><div class="love-b">${l.map(([k, x]) => `<button data-vprop="${k}"${k === 'lascia' ? ' class="no"' : ''}${lock(x) ? ' disabled' : ''}>${k === 'figlio' && vpSame(pa) ? 'Affido o adozione?' : k === 'figlio' && V().figli.length ? (lgOurs(pa).length ? 'Facciamo un altro figlio?' : 'Facciamo un figlio insieme?') : x.n}${lock(x) ? `<small>${lock(x)}, è ancora presto</small>` : k === 'sposa' && vpSame(pa) ? `<small>${vpRito(pa)}${vpFuori(pa) ? ', a Copenaghen' : ''}</small>` : ''}</button>`).join('')}</div>` : '';
}
function vfxT(o) { return vitaFx(o)._r || ''; }
// l'esito di una proposta (subito o dopo che ci ha pensato): applica e racconta
function vpOutcome(k, d) {
  const v = V(), pa = v.partner, now = bondNow(); if (!pa) return '';
  const g = vitaPn(pa.g), n = pa.n, yes = th => R() < clamp((pa.v - 30) / 50, 0.05, 0.85) * th, cl = vitaClubNow(), c = cl != null ? S.clubs[cl] : null;
  if (k === 'conv') { if (yes(1.1)) { pa.conv = true; pa.home = null; if (c && orDom(c) && vitaKm(cl) > 60) v.home = { city: c.city, geo: c.geo, lon: c.lon, nat: c.nat || null }; return `${n}: «Sì! Non aspettavo altro.» Scatoloni, mobili da montare e la prima cena nella casa vostra a ${v.home.city}. ` + vfxT({ v: 10, ser: 6, money: -1500 }); } return `${n}: «Forse è ancora presto. Stiamo bene così, aspettiamo un po'.» ` + vfxT({ v: -2 }); }
  if (k === 'sposa') { if (yes(1)) { pa.wed = S.season * 52 + (S.week < 38 ? 46 : 98); pa.wm = {}; return `${n} ha detto sì! Le nozze saranno in estate, a campionato finito: dove farle lo decidete nei prossimi mesi. ` + vfxT({ v: 12, ser: 8 }); } return `${n} si è commoss${g.o}, ma ha chiesto tempo: «Non adesso, ti prego. Non è un no per sempre.» ` + vfxT({ v: -5 }); }
  if (k === 'figlio') { const nf = v.figli.length, young = v.figli.some(f => now - f.b < 78), pAge = naEta(pa, pa.since);   // V.0.44.0: con altri figli, uno appena nato o in là con gli anni il sì non è scontato
    const th = (nf === 0 || !lgOurs(pa).length ? 0.9 : nf === 1 ? 0.65 : nf === 2 ? 0.4 : 0.2) * (young ? 0.35 : 1) * (pAge >= 42 ? 0.4 : pAge >= 38 ? 0.7 : 1);
    if (!yes(th)) return `${n}: «${young && lgOurs(pa).includes(v.figli[v.figli.length - 1]) ? 'Ma se ' + v.figli[v.figli.length - 1].n + ' è ancora piccolissim' + (v.figli[v.figli.length - 1].g === 'f' ? 'a' : 'o') + '! Dormiamo tre ore a notte.' : nf >= 2 ? 'Siamo già in ' + (nf + 2) + ': la casa, la macchina, i soldi… Io sto bene così.' : pAge >= 40 ? 'Ci ho pensato tanto. Credo che per me il momento sia passato.' : 'Non adesso. Ne riparliamo più avanti.'}» ` + vfxT({ v: -2 }); }
  if (k === 'figlio' && vpSame(pa)) { v.adoz = { at: now + rint(55, 120) }; return `${n}: «Sì. Ci pensavo anch'io.» Colloqui, carte, assistenti sociali: ci vorrà un anno, forse due. Un passo alla volta. ` + vfxT({ v: 10, ser: 5 }); }
  if (k === 'figlio') { if (yes(1)) { v.trying = { at: now + rint(3, 30) }; return `${n}: «Sì. Ci pensavo anch'io.» Da adesso ci provate: può volerci qualche settimana o qualche mese. ` + vfxT({ v: 10, ser: 5 }); } return `${n}: «Non ora: ho appena ${pick(['cambiato lavoro', 'cominciato un progetto importante', 'bisogno di stare tranquill' + g.o + ' per un po\''])}. Riparliamone più avanti.» ` + vfxT({ v: -3 }); }
  if (k === 'casa') { if (!yes(1.3)) return `${n}: «Adesso no, stiamo bene qui.» ` + vfxT({ v: -1 });
    if (d === 1) return `${n} è d'accordo: trasloco in una casa più grande, con una stanza in più e un balcone. ` + vfxT({ v: 6, ser: 6, money: -3000 });
    if (d === 2 && c && orDom(c)) { v.home = { city: c.city, geo: c.geo, lon: c.lon, nat: c.nat || null }; v.seek = null; if (pa.dist) pa.dist = false; return `${n} è d'accordo: nuova casa a ${c.city}, a due passi dal campo. ` + vfxT({ v: 3, ser: 4, money: -2500 }); }
    const pc = S.player.citta && vitaCityObj(S.player.citta); if (pc) v.home = pc; return `${n} è d'accordo: casa nuova vicino ai tuoi, a ${v.home.city}. I nonni sono felici. ` + vfxT({ v: 2, ser: 6, money: -2500 }); }
  if (k === 'vicino') { if (yes(0.8)) { pa.dist = false; pa.lav = 0; pa.home = null; return `${n}: «Va bene, cerco qualcosa vicino a te.» Fine dei treni del venerdì. ` + vfxT({ v: 8, ser: 8 }); } return `${n}: «Non posso lasciare tutto adesso.» ` + vfxT({ v: -4 }); }
  return '';
}
const VP_TITLE = { conv: 'Andare a vivere insieme', sposa: 'La proposta di matrimonio', figlio: 'Un figlio', casa: 'Cambiare casa', cane: 'Un cane', viaggio: 'Il grande viaggio', vicino: 'Vivere vicini', pausa: 'Una pausa', lascia: 'La fine' };
function vpMsg(k, t) { const pa = V().partner; addMsg(pa ? pa.n : 'Vita', 'Ne avete parlato: ' + VP_TITLE[k].toLowerCase(), t); }
async function vpPropose(k) {
  const v = V(), pa = v.partner, now = bondNow(), P = VP_PROP[k]; if (!pa || !P || !P.ok(pa, v)) return '';
  v.cd = v.cd || {}; if (v.cd['pr' + k] && now - v.cd['pr' + k] < 8) return 'Ne avete parlato da poco: lascia passare qualche settimana';
  if ((v.pend || []).some(x => x.k === k)) return 'Ci sta ancora pensando';
  const g = vitaPn(pa.g), n = pa.n, cl = vitaClubNow(), c = cl != null ? S.clubs[cl] : null;
  let d = null;
  if (k === 'casa') { const r = await modal('Cambiamo casa', `Che casa cercate? ${c && !c.nat && vitaKm(cl) > 60 ? 'Adesso vivete a ' + esc(v.home.city) + ', a ' + vitaKm(cl) + ' km dal campo.' : ''}`, [['Annulla'], ['Più grande'], ['Vicino al campo'], ['Vicino ai tuoi genitori']]); if (r.i <= 0) return ''; d = r.i; }
  if (k === 'lascia') { const r = await modal('Lasciarsi', `Vuoi davvero chiudere la storia con ${esc(n)}?`, [['No'], ['Sì, è finita', 'danger']]); if (r.i !== 1) return ''; }
  v.cd['pr' + k] = now;
  const intro = { conv: `Stasera, a cena, gliel'hai chiesto: «E se andassimo a vivere insieme?»`, sposa: 'Una cena speciale, l\'anello in tasca, il cuore a mille. Ti sei inginocchiat' + (S.player.sesso === 'f' ? 'a' : 'o') + '.', figlio: vpSame(pa) ? `Sul divano, a fine giornata, gliel'hai detto: «E se accogliessimo un bambino?»` : v.figli.length && !lgOurs(pa).length ? `La sera, quando in casa si è fatto silenzio, gliel'hai detto: «Vorrei un figlio con te. Un figlio nostro.»` : v.figli.length ? `Sul divano, con ${v.figli.length > 1 ? 'i bambini' : v.figli[0].n} che finalmente dorm${v.figli.length > 1 ? 'ono' : 'e'}: «E se ne facessimo un altro?»` : 'Sul divano, a fine giornata, gliel\'hai detto: «Vorrei un figlio con te.»', casa: 'Gli hai proposto di cambiare casa.', vicino: '«Così non possiamo andare avanti: vieni a vivere vicino a me?»' }[k];
  if (intro) {
    if (k === 'sposa') { S.player.money = Math.max(0, S.player.money - 2000); }
    if (['conv', 'sposa', 'figlio', 'casa', 'vicino'].includes(k) && R() < 0.35) { (v.pend = v.pend || []).push({ k, d, at: now + rint(1, 2) }); vpMsg(k, `${intro}\n\n${n} ti ha guardato a lungo: «Fammi pensare qualche giorno. È una cosa importante.»`); return `${n} ci vuole pensare: la risposta arriverà in Posta.`; }
    const t = vpOutcome(k, d); vpMsg(k, `${intro}\n\n${t}`); return 'Ne avete parlato: guarda la Posta.';
  }
  let t = '';
  if (k === 'cane') t = R() < clamp((pa.v - 30) / 50, 0.05, 0.95) * 1.4 ? (v.cane = pick(['Rocky', 'Luna', 'Birba', 'Pepe', 'Kira', 'Otto']), `Al canile c'era ${v.cane}: amore a prima vista. Passeggiate all'alba e divano conteso. ` + vfxT({ v: 6, ser: 6, money: -400 })) : `${n}: «Un cane? Con i tuoi orari? Ne riparliamo.»`;
  if (k === 'viaggio') { const sum = typeof agHoliday === 'function' ? agHoliday() : S.week >= 40 || S.week <= 2 || S.week === 17 || S.week === 18; if (!sum) { delete v.cd.prviaggio; return 'Un viaggio vero si fa quando sei libero davvero: in estate, a Pasqua o a Natale se non si gioca. Proponilo allora.'; } t = `${pick(['Due settimane in Giappone', 'Un viaggio in Islanda', 'New York a Natale', 'Il giro della Scozia in macchina'])}: un ricordo per sempre. ` + vfxT({ v: 14, ser: 10, money: -4000 }); }
  if (k === 'pausa') t = `Avete deciso di prendervi qualche settimana per pensare. ` + vfxT({ v: R() < 0.5 ? 10 : -8, ser: -4 });
  if (k === 'lascia') { v.ex = (v.ex || []).concat([{ n, s: S.season }]); v.partner = null; v.trying = null; v.pend = []; t = `È finita con ${n}. Fa male, ma era la cosa giusta. ` + vfxT({ ser: -12 }); }
  if (t) vpMsg(k, t);
  return t ? 'Ne avete parlato: guarda la Posta.' : '';
}
// le risposte che arrivano dopo averci pensato, e l'attesa di un figlio
function vpWeek() {
  const v = V(), now = bondNow();
  if (v.pend && v.pend.length) { const due = v.pend.filter(x => now >= x.at); v.pend = v.pend.filter(x => now < x.at); due.forEach(x => { if (!v.partner) return; const t = vpOutcome(x.k, x.d); if (t) addMsg(v.partner.n, 'La risposta: ' + VP_TITLE[x.k].toLowerCase(), `${v.partner.n} ci ha pensato.\n\n${t}`); }); }
  if (v.trying && now >= v.trying.at) { v.trying = null; if (v.partner && !v.att) { v.att = { due: now + rint(33, 36), con: v.partner.n }; addMsg(v.partner.n, 'È positivo!', `${v.partner.n} ti aspetta in cucina con il test in mano, gli occhi lucidi: è positivo. Il bambino nascerà tra circa ${Math.round((v.att.due - now) / 4.3)} mesi.`); v.ser = clamp(v.ser + 6, 0, 100); } }
  if (v.att && v.att.due - now > 40) v.att.due = now + rint(30, 36);   // salvataggi di prima: l'attesa era troppo lunga
}
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', async e => { const b = e.target && e.target.closest && e.target.closest('[data-vprop]'); if (!b) return; const r = await vpPropose(b.dataset.vprop); if (r) toast(r); saveLocal(); render(); });

/* ================= V.0.49.0 — le decisioni si prendono in famiglia =================
   Le scelte grandi (un'offerta lontana, il lavoro di tua moglie in un'altra città, la voglia di provare l'estero o un grande club,
   avvicinarsi a casa, smettere) non sono più un bivio secco: si apre una discussione. Ognuno dice la sua (partner, figli secondo l'età,
   i tuoi genitori), si mettono in fila pro e contro, puoi ascoltare, proporre un compromesso o insistere, poi si decide.
   Chi è d'accordo con la decisione la vive meglio; chi viene scavalcato se lo ricorda. */
function FD() { const v = V(); return v.fd || (v.fd = { L: {}, n: 0, h: [] }); }
function famHas() { const v = V(); return !!((v.partner && (v.partner.conv || v.partner.sp)) || v.figli.some(f => vitaAge(f.b) <= 25)); }
function famCurSal() { const w = vitaWho(); if (w === 'player') return (S.player.contract && S.player.contract.salary) || 0; if (w === 'coach') return (S.coach.job && S.coach.job.salary) || 0; return (S.exec && S.exec.job && S.exec.job.salary) || 0; }
function famStan(s) { return s >= 1.5 ? ['👍', 'ok-t', 'favorevole'] : s >= 0.5 ? ['🙂', 'ok-t', 'abbastanza d\'accordo'] : s > -0.5 ? ['🤔', 'gold', 'indeciso'] : s > -1.5 ? ['😕', 'bad-t', 'perplesso'] : ['👎', 'bad-t', 'contrario']; }
function famKids() { return V().figli.map(f => [f, vitaAge(f.b)]); }
// le voci di una famiglia davanti a un trasloco (km = distanza, nat = estero); g = guadagno/occasione per chi la propone (-2..2)
function famVoicesMove(o) {
  const v = V(), pa = v.partner, L = [], km = o.km || 0, far = km > 150 || o.nat, kidsSc = famKids().filter(z => z[1] >= 6 && z[1] <= 18).length;
  if (pa && !pa.fq) {
    const ins = pa.conv || pa.sp || lgOurs(pa).length, job = pa.job || '', mov = /studente|casalingh|disoccupat|freelance|scrittric|scrittore|grafic/.test(job) || (!o.nat && !!vitaJobMove(pa));
    let s = (o.g || 0) * 0.6 + (pa.v - 60) / 40 + (R() - 0.5);
    if (far && o.forPa == null) s -= (mov ? 0.3 : 1.2) + (kidsSc ? 0.5 : 0) + (o.nat ? (R() < 0.4 ? -0.6 : 0.5) : 0);
    if (o.forPa) s = 2;
    const t = o.forPa ? `«È il lavoro che aspettavo da anni. Ma non voglio decidere da ${vitaPn(pa.g).a === 'lei' ? 'sola' : 'solo'}.»`
      : s >= 1 ? (o.nat ? '«Un\'altra lingua, un\'altra vita… sai che ti dico? Facciamolo.»' : '«Se è la tua occasione, ti seguo. Ci organizziamo.»')
      : s > -0.5 ? `«Non lo so. ${far ? (mov ? 'Il mio lavoro lo posso fare ovunque, ma ' : 'Dovrei lasciare il lavoro, e ') + (kidsSc ? 'i bambini…' : 'qui abbiamo la nostra vita.') : 'Vediamo i conti.'}»`
      : `«${far ? (mov ? 'Ricominciare da capo, adesso?' : 'Io qui ho il mio lavoro, ' + job + '. Non è un hobby.') : 'Non mi convince.'}${kidsSc ? ' E i ragazzi?' : ''}»`;
    L.push({ id: 'pa', n: pa.n, r: pa.sp ? (pa.g === 'f' ? 'moglie' : 'marito') : ins ? 'partner' : pa.g === 'f' ? 'la tua ragazza' : 'il tuo ragazzo', s, w: ins ? 3 : 1.5, t: ins ? t : t.replace('qui abbiamo la nostra vita.', 'stiamo insieme da poco…') });
  }
  famKids().forEach(([f, a], i) => {
    if (a <= 5) { if (far && a >= 3) L.push({ id: 'f' + i, n: f.n, r: (f.g === 'f' ? 'figlia, ' : 'figlio, ') + a + ' anni', s: 0, w: 0, t: '«Ma la mia cameretta viene con noi?» (troppo piccol' + (f.g === 'f' ? 'a' : 'o') + ' per capire)' }); return; }
    if (a > 25) return;
    let s = far ? (a >= 13 ? -1.6 : -0.8) : 0.2; if (o.big && a >= 7 && a <= 15) s += 1.2; if (o.nat && a >= 13 && R() < 0.3) s += 2; s += (R() - 0.5) * 0.8; if (o.forPa) s -= 0.2;
    if (a >= 19) s = s * 0.3;
    const t = a >= 19 ? '«Io ormai vivo per conto mio: decidete voi, vengo a trovarvi.»' : s >= 0.5 ? (o.big ? `«Davvero? ${o.cn ? 'Al ' + o.cn : 'In un grande club'}? Lo dico a tutta la classe!»` : '«Una città nuova? Dai, può essere bello.»') : s > -0.8 ? '«Ma i miei amici? E la squadra?»' : a >= 13 ? '«Io non vengo. Qui ho tutto: gli amici, la scuola, la squadra. Non è giusto.»' : '«Non voglio cambiare scuola…» (piange)';
    L.push({ id: 'f' + i, n: f.n, r: (f.g === 'f' ? 'figlia, ' : 'figlio, ') + a + ' anni', s, w: a >= 19 ? 0.5 : a >= 13 ? 1.5 : 1, t });
  });
  const gen = (v.fam && v.fam.gen || []).filter(z => (z.id === 'pa' || z.id === 'ma') && vaAge(z.nato) < 95 && z.v >= 50);
  if (gen.length && far && typeof vgKm === 'function') { const z = gen[0]; L.push({ id: 'gen', n: gen.map(x => x.r).join(' e '), r: 'i tuoi genitori', s: -0.6, w: 0.5, t: `«Fai quello che è giusto per voi. Ma ${gen.length > 1 ? 'ci mancherete' : 'mi mancherete'}, ${(v.figli.length ? 'i nipoti soprattutto' : 'lo sai')}.»` }); }
  return L;
}
function famNew(k, o) {
  // V.0.156.0: due figli non dicono mai la stessa frase
  const seen = {}; (o.V || []).forEach(x => { if (x.id === 'me') return; const n = seen[x.t] = (seen[x.t] || 0) + 1; if (n > 1) x.t = x.s >= 0 ? ['«A me va bene.»', '«Se state bene voi, sto bene anch\'io.»'][n % 2] : ['«Neanch\'io ne ho tanta voglia.»', '«Anche per me è un no.»'][n % 2]; });
  const F = FD(), id = ++F.n, d = Object.assign({ id, k, s: S.season, w: S.week, at: bondNow(), r: 0, comp: 0, done: null }, o);
  F.L[id] = d; const ids = Object.keys(F.L).map(Number).sort((a, b) => a - b); while (ids.length > 12) delete F.L[ids.shift()];
  return d;
}
function famScore(d) { const L = d.V.filter(x => x.id !== 'me' && x.w > 0), tw = L.reduce((a, x) => a + x.w, 0); return tw ? L.reduce((a, x) => a + x.s * x.w, 0) / tw : 0; }
/* ---------- gli argomenti ---------- */
// 1) un'offerta che ti porterebbe lontano (calciatore, allenatore, dirigente)
function famFromOffer(m) {
  const o = m.offer, c = club(o.clubId); if (!c) return null;
  const km = vitaKm(c.id), cur = vitaClubNow(), cc = cur != null ? club(cur) : null, sal = o.salary || 0, s0 = famCurSal();
  const big = c.tier === 0 || (c.nat && typeof stars === 'function' && stars(c.str) >= 4), up = cc ? (c.nat ? (cc.nat ? 0 : c.tier <= 1 ? 1 : 0) : cc.nat ? 0 : cc.tier - c.tier) : 1;
  const P = [], C = [];
  if (sal && s0 && sal > s0 * 1.15) P.push(`Stipendio da ${eur(s0)} a ${eur(sal)}${sal / s0 <= 4 ? ' (+' + Math.round((sal / s0 - 1) * 100) + '%)' : ': un\'altra vita'}`); else if (sal && !s0) P.push(`Un contratto: ${eur(sal)} a stagione`);
  if (sal && s0 && sal < s0 * 0.9) C.push(`Si guadagna meno: ${eur(sal)} invece di ${eur(s0)}`);
  if (up > 0) P.push(c.nat ? 'Un campionato importante, una vetrina diversa' : `Si sale di categoria: ${lgName(c)}`); if (up < 0) C.push(`Si scende: ${lgName(c)}`);
  if (big) P.push('Un grande club: la carriera può svoltare');
  if (dvFuori(c) && orMia(c.nat || 'ITA')) { P.push(`Si torna nel tuo paese: ${dvPaese(c)}`); C.push('Un altro trasloco, e chi vive con te deve ricominciare'); }
  else if (dvFuori(c)) { P.push(`L'esperienza all'estero: ${dvPaese(c)}`); C.push('Un\'altra lingua, nessuno vicino, la famiglia lontana'); }
  else if (km > 150) C.push(`${km} km da casa: o ci si trasferisce o ci si vede nel weekend`); else P.push(`Vicino: ${km} km, si può restare a vivere dove siamo`);
  const pa = V().partner; if (pa && pa.job && km > 150 && !/studente/.test(pa.job)) C.push(`${pa.n} dovrebbe lasciare il lavoro (${pa.job}) o cercarne un altro`);
  const sc = famKids().filter(z => z[1] >= 6 && z[1] <= 18); if (km > 150 && sc.length) C.push(`${sc.map(z => z[0].n).join(' e ')}: scuola e amici nuovi`);
  if (typeof rivTag === 'function') { const t = rivTag(c); if (t) (t.good ? P : C).push(t.txt); }
  const g = (up > 0 ? 1 : 0) + (big ? 1 : 0) + (sal > s0 * 1.3 ? 0.6 : 0);
  const V0 = famVoicesMove({ km, nat: dvFuori(c), g, big, cn: c.name });
  const me = clamp(g - (km > 150 ? 0.5 : 0) + (typeof rivTag === 'function' && rivTag(c) ? (rivTag(c).good ? 2 : -2.5) : 0), -2, 2);
  V0.unshift({ id: 'me', n: 'Tu', r: '', s: me, w: 0, t: me >= 1 ? '«Sento che è il momento giusto.»' : me <= -1 ? '«Non mi convince per niente.»' : '«È un\'occasione, ma ci devo pensare.»' });
  return famNew('offer', { mid: m.id, cid: c.id, km, nat: dvFuori(c), t: `L'offerta di ${c.name}`, P, C, V: V0, sc: sc.length });
}
// 2) il partner ha un lavoro lontano (prima era un bivio: ora se ne parla)
function famFromPalav(d) {
  const pa = V().partner, why = vitaJobMove(pa) || 'un\'offerta', km = typeof cityDist === 'function' && V().home ? (orKm(d, V().home) || 300) : 300;
  const cl = vitaClubNow(), ck = cl != null && club(cl) && (club(cl).nat || null) === (d.nat || null) ? orKm(club(cl), d) : null;
  const P = [`${pa.n}: ${why} ${aCity(d.city)}`, 'Uno stipendio in più in casa, e la sua soddisfazione'], C = [];
  if (ck != null && ck > 80) C.push(`Da ${d.city} la tua squadra è a ${ck} km: dovresti cercarne un'altra o fare il pendolare`); else if (ck != null) P.push(`Da ${d.city} la tua squadra è a ${ck} km: si può fare`);
  const sc = famKids().filter(z => z[1] >= 6 && z[1] <= 18); if (sc.length) C.push(`${sc.map(z => z[0].n).join(' e ')}: scuola e amici nuovi`);
  const V0 = famVoicesMove({ km, forPa: 1 }); const me = ck != null && ck > 80 ? -0.8 : 0.4;
  V0.unshift({ id: 'me', n: 'Tu', r: '', s: me, w: 0, t: me < 0 ? '«Sono felice per te. Ma il mio lavoro è qui.»' : '«Per me si può fare.»' });
  return famNew('palav', { t: `${pa.n} e il lavoro ${aCity(d.city)}`, ed: d, km, P, C, V: V0, sc: sc.length });
}
// 3) quello che vuoi proporre tu
const FAM_PROP = {
  estero: { t: 'Vorrei provare un\'esperienza all\'estero', w: ['player', 'coach', 'exec'] },
  top: { t: 'Vorrei puntare a un grande club', w: ['player', 'coach', 'exec'] },
  casa: { t: 'Vorrei avvicinarmi a casa', w: ['player', 'coach', 'exec'] },
  stop: { t: 'Sto pensando di smettere', w: ['player'] },
  pausa: { t: 'Vorrei fermarmi un anno', w: ['coach', 'exec'] }
};
function famPropOk(k) {
  const w = vitaWho(), p = S.player; if (!FAM_PROP[k] || !FAM_PROP[k].w.includes(w)) return false;
  if (w === 'player' && (p.status === 'retired' || ageNow() < 18)) return false;
  if (k === 'stop') return ageNow() >= 30;
  if (k === 'casa') { const cl = vitaClubNow(); return cl != null && (vitaKm(cl) > 80 || (V().partner && V().partner.dist)); }
  if (k === 'pausa') return w === 'coach' ? !!S.coach.job : !!(S.exec && S.exec.job);
  return true;
}
function famFromProp(k) {
  const pa = V().partner, P = [], C = [], kids = famKids().filter(z => z[1] >= 6 && z[1] <= 18), age = ageNow();
  let V0;
  if (k === 'estero') { P.push('Una carriera diversa, un campionato nuovo, una lingua nuova'); P.push('Spesso all\'estero si guadagna di più'); C.push('Si va lontano: famiglia, amici, nonni'); if (kids.length) C.push('I ragazzi a scuola in un\'altra lingua'); V0 = famVoicesMove({ km: 1500, nat: 1, g: 1 }); }
  else if (k === 'top') { P.push('La grande occasione, finché c\'è tempo'); P.push('Stipendio, vetrina, trofei'); C.push('Più pressione, meno spazio garantito'); C.push('Quasi sempre un\'altra città'); V0 = famVoicesMove({ km: 300, g: 1.3, big: 1 }); }
  else if (k === 'casa') { P.push('Più tempo con la famiglia, niente più valigie'); C.push('Forse una categoria in meno, forse meno soldi'); V0 = famVoicesMove({ km: 0, g: 0 }); V0.forEach(x => { if (x.id !== 'me') { x.s = Math.min(2, x.s + 1.4); if (x.id === 'pa') x.t = '«Era ora. Ci manchi.»'; } }); }
  else if (k === 'stop') { P.push('Il corpo chiede tregua; più tempo per casa'); P.push('Smettere quando si è ancora rispettati'); C.push('Lo stipendio da calciatore finisce'); C.push(`A ${age} anni qualcuno gioca ancora`); V0 = famVoicesMove({ km: 0, g: 0 }); V0.forEach(x => { if (x.id === 'pa') { x.s = (pa.v - 55) / 30 + (age >= 34 ? 0.8 : -0.3); x.t = x.s >= 0.5 ? '«Hai dato tanto. Se te la senti, io sono con te.»' : '«Sei sicuro? Ti conosco: dopo un mese ti mancherà il campo.»'; } else if (x.id[0] === 'f') { x.s = vitaAge(V().figli[+x.id.slice(1)].b) <= 12 ? 1 : -0.8; x.t = x.s > 0 ? '«Così mi porti tu a scuola tutti i giorni?»' : '«Ma io voglio ancora vederti giocare…»'; } }); }
  else { P.push('Respirare, studiare, guardare il calcio da fuori'); C.push('Un anno senza stipendio'); C.push('Il mercato degli allenatori si dimentica in fretta'); V0 = famVoicesMove({ km: 0, g: 0 }); V0.forEach(x => { if (x.id === 'pa') { x.s = 0.6 + (R() - 0.5); x.t = '«Un anno per noi? Ci sto.»'; } else if (x.id[0] === 'f') { x.s = 1; x.t = '«Quindi la domenica sei con noi?»'; } }); }
  V0.unshift({ id: 'me', n: 'Tu', r: '', s: 1.5, w: 0, t: '«' + FAM_PROP[k].t + '.»' });
  return famNew('prop', { sub: k, t: FAM_PROP[k].t, P, C, V: V0, sc: kids.length });
}
/* ---------- la discussione ---------- */
const FAM_COMP = {
  offer: d => d.sc ? 'Prima vado io: voi mi raggiungete a fine anno scolastico' : 'Proviamo un anno: se non va, torniamo',
  palav: () => 'Un anno di prova a distanza, poi decidiamo',
  estero: () => 'Solo in un paese vicino, a due ore di volo', top: () => 'Solo se resta in Italia', casa: () => 'Avvicinarsi sì, ma senza scendere di categoria',
  stop: () => 'Ancora una stagione, l\'ultima, e poi smetto', pausa: () => 'Sei mesi, non un anno'
};
function famCompT(d) { const f = FAM_COMP[d.k === 'prop' ? d.sub : d.k]; return f ? f(d) : 'Un compromesso'; }
function famOpts(d) {
  if (d.k === 'offer') return [['tutti', 'Sì: ci trasferiamo tutti'], ['dist', 'Sì, ma la famiglia resta qui (ci vediamo nel weekend)'], ['no', 'No: rifiuto l\'offerta']].filter(x => x[0] !== 'dist' || d.km > 150);
  if (d.k === 'palav') return [['seek0', 'Accetta: ci trasferiamo, cerco lavoro lì (senza scendere di categoria)'], ['seek1', 'Accetta: ci trasferiamo, cerco lavoro lì (anche più in basso)'], ['dist', 'Accetta, proviamo a distanza'], ['stay', 'Ti chiedo di restare']];
  return [['go', 'Deciso: ci provo'], ['no', 'Lasciamo perdere, per ora']];
}
// quanto la decisione va nella direzione di chi parla (+1 = come voleva, -1 = contro)
function famAlign(d, opt, x) {
  const yes = { tutti: 1, dist: 0.3, no: -1, go: 1, seek0: 1, seek1: 1, stay: -1 }[opt], s = x.s;
  if (d.k === 'offer' && opt === 'dist') return x.id === 'pa' ? -0.6 : x.id[0] === 'f' ? (s < 0 ? 0.4 : -0.6) : 0;
  if (d.k === 'palav' && opt === 'dist') return x.id === 'pa' ? 0.5 : -0.3;
  return clamp(yes * s / 2, -1, 1);
}
function famParla(id, a) {   // V.0.154.0: si chiamava famAct come le attività di famiglia, che la coprivano: i pulsanti non facevano niente
  const d = FD().L[id]; if (!d || d.done) return '';
  if (a === 'ascolta' || a === 'comp' || a === 'insisti') {
    if (d.r >= 2) return 'Ne avete già parlato abbastanza: ora si decide';
    d.r++; const pro = d.P.length - d.C.length;
    d.V.forEach(x => { if (x.id === 'me' || x.w === 0) return;
      if (a === 'ascolta') { if (x.s < 0) x.s = Math.min(0, x.s + 0.5); x.heard = 1; }
      else if (a === 'comp') { x.s = x.s < 0 ? x.s + 1 : x.s - 0.3; }
      else { x.s = x.s >= 0 ? Math.min(2, x.s + 0.5) : x.s + (pro > 0 ? 0.4 : -0.5); } });
    if (a === 'comp') d.comp = 1;
    (d.log = d.log || []).push(a === 'ascolta' ? 'Hai ascoltato le ragioni di tutti, senza interrompere.' : a === 'comp' ? 'Hai proposto: «' + famCompT(d) + '».' : 'Hai insistito con i tuoi argomenti.');
    if (a === 'ascolta' && V().partner) V().partner.v = clamp(V().partner.v + 1, 0, 100);
    return d.log[d.log.length - 1];
  }
  return famDecide(id, a);
}
function famDecide(id, opt) {
  const d = FD().L[id]; if (!d || d.done) return ''; const v = V(), pa = v.partner;
  let agree = 0, against = 0, ser = 0;
  d.V.forEach(x => { if (x.id === 'me' || !x.w) return; const al = famAlign(d, opt, x), heard = d.r > 0 ? 1 : 0, dv = Math.round(al * 6 * x.w / 1.5 + heard * 1.5);
    if (al > 0.2) agree++; else if (al < -0.2) against++;
    if (x.id === 'pa' && pa) pa.v = clamp(pa.v + dv, 0, 100);
    else if (x.id[0] === 'f') { const f = v.figli[+x.id.slice(1)]; if (f) f.v = clamp((f.v || 70) + dv, 0, 100); }
    ser += al * x.w; });
  v.ser = clamp(v.ser + Math.round(ser * 2 + (d.r ? 2 : 0)), 0, 100);
  let txt = '';
  const lab = (famOpts(d).find(o => o[0] === opt) || ['', opt])[1];
  if (d.k === 'offer') { v.famOk = { cid: d.cid, opt: opt === 'tutti' && d.comp ? 'fine' : opt, at: bondNow(), r: d.r };
    const m = S.msgs.find(z => z.id === d.mid);
    if (opt === 'no' && m && m.state === 'open') { try { declineOffer(m.id); } catch (e) { m.state = 'declined'; } txt = 'Offerta rifiutata.'; }
    else txt = opt === 'no' ? '' : 'Ora puoi accettare l\'offerta nel messaggio: la famiglia sa cosa succede.'; }
  else if (d.k === 'palav') {
    const ev = EVENTS.find(e => e.k === 'v_lavlei'), i = { seek0: 0, seek1: 1, dist: 2, stay: 3 }[opt], fm = { data: d.ed, title: d.t };
    if (opt === 'stay' && d.comp) { const r = vitaFx({ v: -2, ser: 1, _r: 'Resta, per ora: tra un anno ne riparlate.' }); txt = r._r || ''; }
    else if (ev && ev.o[i]) { const r = ev.o[i][1](evCtx(), fm) || {}; if (typeof evFx === 'function') evFx(r); txt = r._r || ''; }
  } else txt = famPropDo(d, opt);
  d.done = { opt, lab, txt, agree, against, s: S.season, w: S.week };
  FD().h.unshift({ s: S.season, w: S.week, t: d.t, lab, agree, against }); if (FD().h.length > 20) FD().h.pop();
  const m = S.msgs.find(z => z.type === 'fam' && z.fid === d.id); if (m) m.state = 'done';
  return `${/^Deciso/.test(lab) ? lab : "Deciso: " + lab}. ${against ? against + ' in famiglia non ' + (against > 1 ? 'erano' : 'era') + ' d\'accordo.' : 'Tutti d\'accordo.'} ${txt}`.trim();
}
function famPropDo(d, opt) {
  const k = d.sub, w = vitaWho(), v = V();
  if (opt === 'no') return 'Ne riparlerete.';
  v.plan = { k, comp: d.comp, s: S.season, at: bondNow() };
  if (k === 'estero' || k === 'top') {
    const near = ['FRA', 'SUI', 'AUT', 'ESP', 'GER', 'SLO', 'CRO', 'GRE', 'POR', 'BEL', 'NED'];
    if (typeof agOf === 'function' && agOf() && typeof agStart === 'function') { const r = agStart({ k: 'trasf', m: 'disc', z: k === 'estero' ? 'solo' : (d.comp ? 'any' : 'estero'), naz: k === 'estero' && d.comp ? near : [], cat: k === 'top' ? 1 : 9 }); return 'Il procuratore è avvisato: ' + r + '.'; }
    return 'Non hai un procuratore: le offerte arriveranno, ma un procuratore aiuterebbe.';
  }
  if (k === 'casa') { const h = v.partner && v.partner.dist && v.partner.home ? v.partner.home : v.home; return h ? 'Si cerca vicino a casa.' + (vitaSeekStart({ city: h.city, geo: h.geo, lon: h.lon }, d.comp ? 0 : 1) || '') : ''; }
  if (k === 'stop') return d.comp ? 'Un\'ultima stagione: a fine anno la famiglia ti aspetta (il ritiro lo annunci tu, dalla pagina Giocatore).' : 'La famiglia è con te: puoi annunciare il ritiro quando vuoi, dalla pagina Giocatore.';
  if (k === 'pausa') return 'La famiglia è d\'accordo: quando vuoi, ti dimetti e ti prendi il tuo tempo.';
  return '';
}
function famOpen(d, from) { addMsg(from || 'Famiglia', 'In famiglia: ' + d.t, 'Ne parlate a cena. Ognuno dice la sua: ascolta, proponi un compromesso o insisti, poi decidete insieme.', { type: 'fam', state: 'open', fid: d.id }); }
// il lavoro lontano del partner diventa una discussione
{ const _vs = vitaSpawn; vitaSpawn = function (k, dd) {
  if (k === 'v_lavlei' && V().partner) { const ev = EVENTS.find(e => e.k === 'v_lavlei'); if (ev && ev.prep) { const d = ev.prep(evCtx(), Object.assign({}, dd || {})); if (d) { const x = famFromPalav(d); famOpen(x, V().partner.n); V().cd[k] = bondNow(); V().last = bondNow(); return true; } } }
  return _vs.apply(this, arguments); }; }
// le discussioni lasciate a metà: dopo tre settimane si decide «come viene»
function famWeek() {
  S.msgs.forEach(m => { if (m.type !== 'fam' || m.state !== 'open') return; const d = FD().L[m.fid]; if (!d) { m.state = 'done'; return; }
    if (bondNow() - d.at >= 3) { const sc = famScore(d), o = famOpts(d), opt = d.k === 'offer' ? (sc >= 0 ? 'tutti' : 'no') : d.k === 'palav' ? (sc >= 0.3 ? 'seek1' : 'dist') : (sc >= 0 ? 'go' : 'no'); d.V.forEach(x => { if (x.w) x.s -= 0.5; }); const r = famDecide(d.id, o.some(z => z[0] === opt) ? opt : o[0][0]); addMsg('Famiglia', 'Avete deciso senza di te', 'Non hai mai trovato il tempo di parlarne davvero. ' + r); } });
}
// il trasferimento: com'è andata la discussione cambia il dopo
{ const _vw = vitaWeek; vitaWeek = function () {
  const v = V(), cl = vitaClubNow(), fo = v.famOk, pa = v.partner;
  if (cl != null && cl !== v.cl && pa && !pa.dist && vitaKm(cl) > 150 && ageNow() >= 18) {
    const c = club(cl);
    if (fo && fo.cid === cl && bondNow() - fo.at < 30 && (fo.opt === 'tutti' || fo.opt === 'fine' || fo.opt === 'dist')) {
      v.cl = cl; v.famOk = null;
      if (fo.opt === 'dist') { pa.dist = true; addMsg('Famiglia', 'Come avevate deciso', `Tu a ${c.city}, la famiglia resta a casa. Il venerdì sera, la valigia.`); }
      else { v.home = { city: c.city, geo: c.geo, lon: c.lon, nat: c.nat || null }; v.moves = (v.moves || 0) + 1; const km = vitaKidsMove(); v.ser = clamp(v.ser + Math.round(km.ser / 2), 0, 100);
        if (fo.opt === 'fine') { pa.dist = true; pa.home = null; addMsg('Famiglia', 'Prima tu, poi loro', `Come deciso: vai avanti tu a ${c.city}, la famiglia ti raggiunge a fine anno scolastico.`); v.join = { at: S.season, city: c.city }; }
        else addMsg('Famiglia', 'Si parte, tutti insieme', `L'avevate deciso insieme: scatoloni, una casa nuova a ${c.city}.${km.t} Ma è una scelta di tutti, e si sente.`); }
    } else {
      if (fo && fo.cid === cl && fo.opt === 'no') { pa.v = clamp(pa.v - 12, 0, 100); v.ser = clamp(v.ser - 6, 0, 100); addMsg(pa.n, 'Avevamo deciso di no', `«Ne avevamo parlato. Avevamo deciso insieme di no. E tu hai firmato lo stesso.»`); }
      else if (!fo || fo.cid !== cl) { pa.v = clamp(pa.v - 3, 0, 100); }
    }
  }
  if (v.join && S.week === END_WEEK + 4 && pa && pa.dist) { const c = cl != null ? club(cl) : null; if (c) { v.home = { city: c.city, geo: c.geo, lon: c.lon, nat: c.nat || null }; pa.dist = false; v.ser = clamp(v.ser + 6, 0, 100); addMsg('Famiglia', 'Di nuovo tutti insieme', `Finita la scuola, la famiglia ti raggiunge a ${c.city}.`); } v.join = null; }
  const r = _vw.apply(this, arguments); try { famWeek(); } catch (e) { } return r; }; }
/* ---------- l'interfaccia ---------- */
function famBoxHTML(d, mid) {
  if (!d) return '';
  const voice = x => { const st = famStan(x.s); return `<div class="fam-v"><div class="fam-h"><b>${esc(x.n)}</b>${x.r ? ' <span class="mute">· ' + esc(x.r) + '</span>' : ''} <span class="${st[1]}" style="margin-left:auto;white-space:nowrap">${st[0]} ${x.w ? st[2] : ''}</span></div><div style="font-size:.9rem">${esc(x.t)}</div></div>`; };
  const pc = `<div class="grid" style="grid-template-columns:1fr 1fr;gap:10px;margin-top:8px"><div><b class="ok-t">Pro</b>${d.P.map(t => `<div style="font-size:.88rem">+ ${esc(t)}</div>`).join('') || '<div class="mute">—</div>'}</div><div><b class="bad-t">Contro</b>${d.C.map(t => `<div style="font-size:.88rem">− ${esc(t)}</div>`).join('') || '<div class="mute">—</div>'}</div></div>`;
  const sc = famScore(d), mood = sc >= 0.6 ? 'La famiglia è dalla tua parte' : sc >= -0.2 ? 'La famiglia è divisa' : 'La famiglia è contraria';
  const acts = d.done ? `<p style="margin-top:10px"><b>Deciso:</b> ${esc(d.done.lab)}. ${d.done.against ? d.done.against + ' non d\'accordo.' : 'Tutti d\'accordo.'} ${esc(d.done.txt || '')}</p>`
    : `<div class="mute" style="font-size:.82rem;margin-top:10px">${mood}. Discussione ${d.r}/2${d.comp ? ' · compromesso sul tavolo: «' + esc(famCompT(d)) + '»' : ''}.</div>
      ${d.r < 2 ? `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><button data-fam="${d.id}:ascolta">👂 Ascolto le loro ragioni</button>${d.comp ? '' : `<button data-fam="${d.id}:comp">🤝 Propongo: ${esc(famCompT(d))}</button>`}<button data-fam="${d.id}:insisti">💬 Insisto</button></div>` : ''}
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">${famOpts(d).map(([k, l], i) => `<button class="${i === 0 ? 'pri' : ''}" data-fam="${d.id}:${k}">${esc(l)}</button>`).join('')}</div>`;
  return `<div class="card fam-box" style="margin-top:12px;background:var(--panel2)"><h3>👪 ${esc(d.t)}</h3>${d.V.map(voice).join('')}${pc}${(d.log || []).length ? `<div class="mute" style="font-size:.82rem;margin-top:8px">${d.log.map(esc).join('<br>')}</div>` : ''}${acts}</div>`;
}
function famMsgBox(m) {
  if (!m) return '';
  if (m.type === 'fam') return famBoxHTML(FD().L[m.fid], m.id);
  if (['offer', 'joboffer', 'execjob'].includes(m.type) && m.offer && m.offer.clubId != null && m.offer.kind !== 'renew' && famHas() && ageNow() >= 18) {
    const d = Object.values(FD().L).find(x => x.k === 'offer' && x.mid === m.id); if (d) return d.done || m.state === 'open' || m.state === 'neg' ? famBoxHTML(d, m.id) : '';
    const km = vitaKm(m.offer.clubId); if (m.state !== 'open' || km <= 150) return '';
    return `<div class="row" style="margin-top:10px"><button data-famoff="${m.id}">👪 Parlane in famiglia</button><span class="mute" style="font-size:.82rem;align-self:center">${dvFuori(club(m.offer.clubId)) ? 'È all\'estero' : km + ' km da casa'}: meglio deciderlo insieme.</span></div>`;
  }
  return '';
}
// V.0.153.0: si discute solo di ciò a cui si può ancora rispondere (un'offerta chiusa o scaduta non conta più)
function famAperte() { return Object.values(FD().L).filter(d => { if (d.done) return false; const m = S.msgs.find(z => d.mid != null ? z.id === d.mid : z.type === 'fam' && z.fid === d.id); return !!m && (m.state === 'open' || m.state === 'neg'); }); }
function famVitaHTML() {
  if (!famHas()) return '';
  const ks = Object.keys(FAM_PROP).filter(famPropOk), open = famAperte();
  const clm = vitaClubNow(), cm = clm != null ? club(clm) : null, farNow = cm && vitaKm(clm) > 150 && !(V().partner && V().partner.dist) && V().home && V().home.city !== cm.city;
  return `<div class="card" style="grid-column:1/-1"><h3>${uiIcon('users')} Decisioni da prendere insieme</h3><p class="mute" style="font-size:.85rem;margin-top:0">Le scelte grandi si discutono in famiglia: ognuno dice la sua, poi si decide. Chi viene scavalcato se lo ricorda.</p>
    ${open.length ? `<h4 class="love-t">In discussione</h4><div class="love-b" style="margin-bottom:10px">${open.map(d => `<button data-famgo="${d.id}">${esc(d.t)}<small>apri in Posta</small></button>`).join('')}</div>` : ''}
    ${farNow ? `<p style="margin:6px 0">La famiglia vive ancora a <b>${esc(V().home.city)}</b>, tu lavori a ${esc(cm.city)}. <button class="pri" data-fammove="1">Trasferiamoci tutti a ${esc(cm.city)}</button></p>` : ''}
    <div class="row" style="gap:6px;flex-wrap:wrap">${ks.map(k => `<button data-famprop="${k}">${esc(FAM_PROP[k].t)}</button>`).join('')}</div>
    ${FD().h.length ? `<h4 style="margin:10px 0 4px">Cosa avete deciso</h4><div style="font-size:.85rem">${FD().h.slice(0, 6).map(h => `${vtQuando(h.s, h.w)} · ${esc(h.t)}: <b>${esc(h.lab)}</b>${h.against ? ' <span class="bad-t">(' + h.against + ' contrari)</span>' : ' <span class="ok-t">(d\'accordo)</span>'}`).join('<br>')}</div>` : ''}</div>`;
}
{ const _vp = vitaPage; vitaPage = function () { let h = _vp.apply(this, arguments); try { const x = famVitaHTML(); if (x) { const k = h.search(/<div class="card"[^>]*><h3>Vita sentimentale<\/h3>/); h = k >= 0 ? h.slice(0, k) + x + h.slice(k) : x + h; } } catch (e) { } return h; }; }
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-fam],[data-famoff],[data-famprop],[data-fammove],[data-famgo]'); if (!t) return;
  if (t.dataset.famgo) { const d = FD().L[t.dataset.famgo], m = d && S.msgs.find(z => d.mid != null ? z.id === d.mid : z.type === 'fam' && z.fid === d.id); if (m) { VIEW = 'posta'; SEL.msg = m.id; m.read = true; } saveLocal(); render(); return; }
  if (t.dataset.fam) { const [id, a] = t.dataset.fam.split(':'); toast(famParla(+id, a) || 'Questa discussione è già chiusa'); }
  else if (t.dataset.famoff) { const m = S.msgs.find(z => z.id === +t.dataset.famoff); if (m && !Object.values(FD().L).some(x => x.mid === m.id)) famFromOffer(m); }
  else if (t.dataset.fammove) { const cl = vitaClubNow(), c = cl != null ? club(cl) : null; if (c) { const v = V(); v.home = { city: c.city, geo: c.geo, lon: c.lon, nat: c.nat || null }; v.cl = cl; v.moves = (v.moves || 0) + 1; const km = vitaKidsMove(); v.ser = clamp(v.ser + Math.round(km.ser / 2) + 4, 0, 100); if (v.partner) v.partner.v = clamp(v.partner.v + 3, 0, 100); addMsg('Famiglia', 'Di nuovo tutti insieme', `Scatoloni, un trasloco, una casa nuova a ${c.city}.${km.t}`); toast('La famiglia si trasferisce a ' + c.city); } }
  else if (t.dataset.famprop) { if (famAperte().some(d => d.sub === t.dataset.famprop)) { toast('Ne state già parlando: è in Posta'); return; } const d = famFromProp(t.dataset.famprop); famOpen(d, 'Famiglia'); VIEW = 'posta'; SEL.msg = S.msgs[S.msgs.length - 1] && S.msgs.find(z => z.type === 'fam' && z.fid === d.id) ? S.msgs.find(z => z.type === 'fam' && z.fid === d.id).id : null; }
  saveLocal(); render();
});

/* ================= V.0.50.0 — l'orientamento del personaggio =================
   Si sceglie alla creazione («le ragazze», «i ragazzi», entrambi, «lo scoprirò crescendo») e può cambiare negli anni.
   Chi non lo sa ancora lo scopre da ragazzo; da adulto, ogni tanto, ci si accorge di qualcosa di nuovo.
   Una coppia di due uomini diventa genitore con l'affido o l'adozione; un calciatore o un allenatore conosciuto decide
   se, come e quando dirlo in pubblico. */
function vitaSame() { return vpSame(V().partner); }
function vitaOrientTxt(k) { return { f: 'le ragazze', m: 'i ragazzi', b: 'le ragazze e i ragazzi', '?': 'non lo sai ancora' }[k] || 'le ragazze'; }
if (typeof EVENTS !== 'undefined') EVENTS.push(
  { k: 'v_orient', once: 99, from: 'Vita', when: () => false, t: 'Qualcuno a cui pensi spesso',
    b: () => `Ultimamente c'è qualcuno a cui pensi più del dovuto: ${ageNow() < 16 ? 'a scuola, agli allenamenti, nel gruppo del sabato' : 'tra gli amici, all\'università, in palestra'}. Ti batte il cuore quando arriva. È…`, def: 0,
    o: [['Una ragazza', () => { V().cerca = 'f'; return vitaFx({ ser: 4, _r: 'Le prime farfalle nello stomaco.' }); }],
        ['Un ragazzo', () => { V().cerca = 'm'; return vitaFx({ ser: 3, _r: 'Le prime farfalle nello stomaco. Ci vuole un po\' per dirlo a te stesso, poi diventa semplice.' }); }],
        ['Mi piacciono le ragazze e i ragazzi', () => { V().cerca = 'b'; return vitaFx({ ser: 3, _r: 'Non c\'è una sola risposta, e va bene così.' }); }]] },
  { k: 'v_orient2', once: 99, from: 'Vita', when: () => false, t: 'Qualcosa sta cambiando',
    b: () => { const c = V().cerca; return `Da qualche tempo ti accorgi di guardare ${c === 'm' ? 'anche le ragazze' : c === 'f' ? 'anche i ragazzi' : 'le persone in modo diverso'}. Non te l'aspettavi. Ci pensi su.`; }, def: 2,
    o: [[() => V().cerca === 'b' ? 'In fondo mi piacciono soprattutto le ragazze' : 'Mi piacciono le ragazze e i ragazzi', () => { const v = V(); v.cerca = v.cerca === 'b' ? 'f' : 'b'; v.orH = (v.orH || []).concat([{ s: S.season, k: v.cerca }]); return vitaFx({ ser: 3, _r: 'Ti conosci un po\' meglio.' }); }],
        [() => V().cerca === 'm' ? 'Mi piacciono le ragazze' : V().cerca === 'f' ? 'Mi piacciono i ragazzi' : 'In fondo mi piacciono soprattutto i ragazzi', () => { const v = V(); v.cerca = v.cerca === 'm' ? 'f' : v.cerca === 'f' ? 'm' : 'm'; v.orH = (v.orH || []).concat([{ s: S.season, k: v.cerca }]); return vitaFx({ ser: 2, _r: 'Una scoperta che ti cambia un po\' la vita. Gli amici veri ci sono.' }); }],
        ['No, è stata solo un\'impressione', () => vitaFx({ _r: 'Tutto come prima.' })]] },
  { k: 'v_out', once: 99, from: () => V().partner.n, when: () => false, t: 'Lo diciamo?',
    b: () => { const pa = V().partner, w = vitaWho(); return `State insieme da un po'. ${pa.n}: «Non mi va più di nasconderci. Ma sei ${w === 'player' ? 'un calciatore' : w === 'coach' ? 'un allenatore' : 'un dirigente'}: tu come vuoi fare?» Nel calcio se ne parla ancora poco.`; }, def: 1,
    o: [['Lo dico pubblicamente', () => { const v = V(), s = SOC(); v.out = 'pub'; s.fol = Math.round((s.fol || 0) * 1.12 + 300); const c = typeof socClub === 'function' ? socClub() : null;
          if (c) { socAdd('club', '@' + socSlug(c.name), `Orgogliosi di te, sempre. ❤️ #UnoDiNoi`, { l: rint(800, 6000) }); socAdd('tifoso', socFan(c), 'Rispetto. In campo conta solo come giochi.', { l: rint(200, 900) }); socAdd('tifoso', socFan(c), 'Commento rimosso dai moderatori.', { l: 0 }); }
          if (vitaWho() === 'player') S.player.rep = clamp(S.player.rep + 2, 0, 100); else if (vitaWho() === 'coach') S.coach.rep = clamp(S.coach.rep + 1, 0, 100);
          if (typeof socCur === 'function') socCur(rint(-4, 4));
          return vitaFx({ v: 12, ser: 8, _r: 'Un post semplice, una foto insieme. Arrivano migliaia di messaggi di sostegno, qualche insulto che la società denuncia, e una sensazione di leggerezza.' }); }],
        ['Lo sanno la squadra e gli amici, non i giornali', () => { V().out = 'team'; return vitaFx({ v: 5, ser: 4, _r: 'Nello spogliatoio nessuno fa una piega. Il capitano: «E quindi? Domenica giochiamo.»' }); }],
        ['Per ora teniamolo per noi', () => { V().out = 'priv'; return vitaFx({ v: -6, ser: -3, _r: `${V().partner.n} capisce, ma ci resta male.` }); }]] },
  { k: 'v_adoz', once: 99, from: () => V().partner.n, when: () => false, t: () => lgOurs(V().partner).length ? 'Un altro bambino in casa?' : 'E se diventassimo genitori?',
    b: () => `${V().partner.n}: «Ci penso da tanto. L'affido, l'adozione all'estero… è un percorso lungo, anche un paio d'anni. Ma io vorrei provarci. E tu?»`, def: 1,
    o: [['Sì, cominciamo il percorso', () => { V().adoz = { at: bondNow() + rint(55, 120) }; return vitaFx({ v: 10, ser: 4, _r: 'Colloqui, carte, assistenti sociali. Un passo alla volta.' }); }],
        ['Più avanti', () => vitaFx({ v: -4, _r: '«Va bene. Ma non troppo più avanti.»' })]] }
);
{ const _vs2 = vitaSpawn; vitaSpawn = function (k, d) {
  const v = V();
  if (k === 'v_incontro' && v.cerca === '?') return ageNow() >= 14 ? _vs2.call(this, 'v_orient', d) : false;
  if (k === 'v_figlio' && vitaSame()) return v.adoz ? false : _vs2.call(this, 'v_adoz', d);
  return _vs2.apply(this, arguments); }; }
{ const _vw2 = vitaWeek; vitaWeek = function () {
  const r = _vw2.apply(this, arguments);
  try {
    const v = V(), pa = v.partner, a = ageNow(), now = bondNow(), w = vitaWho(), cdOk = (k, n) => !(v.cd[k] && now - v.cd[k] < n);
    if (!vitaOpen()) {
      if (v.cerca === '?' && a >= 14 && a <= 21 && R() < 0.05) vitaSpawn('v_orient', {});
      else if (!pa && v.cerca !== '?' && a >= 18 && a <= 60 && cdOk('v_orient2', 260) && R() < 0.003) vitaSpawn('v_orient2', {});
      else if (pa && vitaSame() && !v.out && now - (pa.since || now) >= 20 && cdOk('v_out', 26) && ((w === 'player' && S.player.status === 'senior') || (w === 'coach' && S.coach.job) || (w === 'exec' && S.exec && S.exec.job)) && R() < 0.06) vitaSpawn('v_out', {});
    }
    if (v.adoz && now >= v.adoz.at) {   // arriva il bambino (in affido o in adozione): ha già qualche anno
      const g = R() < 0.5 ? 'f' : 'm', age = rint(1, 6), n = vitaName(g, age, false); v.figli.push({ n, g, b: now - age * 52 - rint(0, 40), v: 75, ad: 1, con: pa ? pa.n : null }); v.adoz = null;
      v.ser = clamp(v.ser + 12, 0, 100); if (pa) pa.v = clamp(pa.v + 10, 0, 100);
      addMsg('Famiglia', `Benvenut${g === 'f' ? 'a' : 'o'}, ${n}`, `Dopo carte, attese e colloqui, ${n} (${age} anni) entra in casa vostra. Il primo giorno non lascia la mano di ${pa ? pa.n : 'nessuno'}; la sera vuole vedere il pallone.`);
    }
  } catch (e) { }
  return r; }; }

/* V.0.60.1 — hai un lavoro da cui assentarti? E i figli: cose da fare insieme a ogni età */
function vitaWork() { const w = vitaWho(); if (w === 'player') return S.player.status !== 'retired' && !!myClub(); if (w === 'coach') return !!(S.coach && (S.coach.job || S.coach.ct)); return !!(S.exec && S.exec.job); }
{ const ev = EVENTS.find(e => e.k === 'v_kfebbre'); if (ev) { const o0 = ev.o[0];
  ev.o[0] = [(c, d) => vitaWork() ? (typeof o0[0] === 'function' ? o0[0](c, d) : o0[0]) : 'Resto a casa con ' + (d && d.g === 'f' ? 'lei' : 'lui'), (c, m) => vitaWork() ? o0[1](c, m) : vitaFx({ ser: 6, v: 4, _r: `Notte sul divano con ${m.data.n} addosso. Almeno il tempo non ti manca. La mattina dopo la febbre era scesa.` })];
  const b0 = ev.b; ev.b = (c, d) => b0(c, d).replace(': domani c\'è la partita', vitaWork() ? ': domani c\'è la partita' : ''); } }
{ const ev = EVENTS.find(e => e.k === 'v_nascita'); if (ev) { const b0 = ev.b, o1 = ev.o[1];
  ev.b = (c, d) => { const t = b0(c, d); return vitaWork() ? t : t.replace('Il lavoro ti aspetta.', 'Per fortuna adesso il tempo non ti manca.'); };
  ev.o[1] = [c => vitaWork() ? (typeof o1[0] === 'function' ? o1[0](c) : o1[0]) : 'Mi rimetto subito a cercare lavoro', o1[1]]; } }
{ const ev = EVENTS.find(e => e.k === 'v_figliocalcio'); if (ev) { const kid = () => kidCalPick();
  const a0 = ev.o[0][1], a1 = ev.o[1][1];
  ev.o[0][1] = (c, m) => { const f = kid(); if (f) { f.cal = 1; f.v = clamp(kidV(f) + 6, 0, 100); } return a0(c, m); };
  ev.o[1][1] = (c, m) => { const f = kid(); if (f) f.sport = f.g === 'f' ? 'pallavolo' : 'basket'; return a1(c, m); }; } }
function kidV(f) { return f.v == null ? 70 : f.v; }
const KID_ACT = {
  coccole: { n: 'Un pomeriggio con ' , min: 0, max: 2, cd: 2, cost: 0, dv: 6, ser: 4, t: ['Sul tappeto a giocare: ride per ogni cosa.', 'Lo porti in passeggino al parco: si addormenta dopo dieci minuti.'] },
  parco: { n: 'Al parco a tirare due calci', min: 3, max: 12, cd: 2, cost: 0, dv: 7, ser: 3, t: ['Due ore di pallone fino a che fa buio.', 'Ti sfida ai rigori e vuole vincere a tutti i costi.'] },
  gita: { n: 'Una gita la domenica', min: 3, max: 17, cd: 6, cost: 60, dv: 9, ser: 4, sun: 1, t: ['Lago, panino e bici: tornate a casa stanchi e contenti.', 'Lo zoo, poi il gelato: «Domenica prossima ancora?»'] },
  compiti: { n: 'I compiti insieme', min: 6, max: 14, cd: 2, cost: 0, dv: 4, ser: 1, t: ['Le frazioni non sono il tuo forte, ma ce la fate.', 'Ripassate geografia: sa tutte le capitali, tu no.'] },
  play: { n: 'Una sfida alla Play', min: 8, max: 19, cd: 2, cost: 0, dv: 6, ser: 3, t: ['Ti batte 4-1 e non smette di prenderti in giro.', 'Finale all\'ultimo minuto: rivincita domani.'] },
  stadio: { n: 'Allo stadio insieme', min: 6, max: 30, cd: 6, cost: 50, dv: 9, ser: 3, t: ['Sciarpa, panino e cori: una giornata vostra.', 'Ti chiede di spiegargli il fuorigioco, poi lo spiega lui a te.'] },
  allen: { n: 'Accompagnarlo all\'allenamento', min: 5, max: 17, cd: 2, cost: 0, dv: 6, ser: 2, cal: 1, t: ['In macchina parlate di tutto. Poi lo guardi dalla rete.', 'Il mister ti saluta: «Ha un bel sinistro».'] },
  parla: { n: 'Una chiacchierata', min: 11, max: 99, cd: 3, cost: 0, dv: 6, ser: 2, t: ['Ti racconta di scuola, degli amici e di una persona che le/gli piace.', 'All\'inizio monosillabi, poi parla per un\'ora.'] },
  cena: { n: 'Una cena fuori, voi due', min: 14, max: 99, cd: 6, cost: 60, dv: 9, ser: 3, t: ['Pizza e confidenze: sta diventando grande.', 'Ti chiede consigli sul futuro. Ascolti più di quanto parli.'] },
  regalo: { n: 'Un regalo', min: 2, max: 99, cd: 20, cost: 80, dv: 6, ser: 1, t: ['Lo apre e ti salta al collo.', 'Azzeccato: non se lo aspettava.'] }
};
function kidActs(f) { const a = vitaAge(f.b); return Object.keys(KID_ACT).filter(k => { const x = KID_ACT[k]; return a >= x.min && a <= x.max && (!x.cal || f.cal || f.sport); }); }
function kidBtns(f, i) { const v = V(), now = bondNow(); return kidActs(f).map(k => { const x = KID_ACT[k], ck = 'kid' + k + i, wait = v.cd[ck] && now - v.cd[ck] < x.cd;
  const lab = k === 'coccole' ? x.n + (f.g === 'f' ? 'lei' : 'lui') : x.n.replace('Accompagnarlo', f.g === 'f' ? 'Accompagnarla' : 'Accompagnarlo').replace('all\'allenamento', f.cal ? 'all\'allenamento' : 'a ' + (f.sport || 'allenamento'));
  return `<button data-kid="${k}:${i}" style="margin:2px" ${wait ? 'disabled title="Lo hai fatto da poco"' : ''}>${esc(lab)}${x.cost ? ' · ' + eur(x.cost) : ''}</button>`; }).join(''); }
function kidAct(i, k) {
  const v = V(), f = v.figli[i], x = KID_ACT[k], now = bondNow(); if (!f || !x || !kidActs(f).includes(k)) return '';
  const ck = 'kid' + k + i; if (v.cd[ck] && now - v.cd[ck] < x.cd) return 'Lo hai fatto da poco';
  if (x.cost && (S.player.money || 0) < x.cost) return 'Non hai abbastanza soldi';
  v.cd[ck] = now; f.lc = now; if (x.cost) S.player.money = Math.max(0, S.player.money - x.cost);
  const dv = x.dv + (kidV(f) < 45 ? 3 : 0); f.v = clamp(kidV(f) + dv, 0, 100); v.ser = clamp(v.ser + x.ser, 0, 100);
  let extra = ''; if (x.sun && vitaSunBusy()) { extra = ' Era il giorno della partita: siete andati il lunedì.'; }
  return `${f.n}: ${pick(x.t).replace('le/gli', f.g === 'f' ? 'le' : 'gli').replace('Lo ', f.g === 'f' ? 'La ' : 'Lo ').replace(' lo ', f.g === 'f' ? ' la ' : ' lo ')} (rapporto +${dv}, serenità +${x.ser}${x.cost ? ', ' + eur(x.cost) : ''})${extra}`;
}
// il rapporto con i figli si consuma piano se non passi tempo con loro (più in fretta da adolescenti)
{ const _vw = vaWeek; vaWeek = function () { const r = _vw.apply(this, arguments); const v = S.vita; if (v && v.figli) v.figli.forEach(f => { const a = vitaAge(f.b); if (a < 1) return; const d = a >= 13 && a <= 18 ? 0.35 : 0.2; f.v = clamp(kidV(f) - d + (kidV(f) < 40 && v.partner ? 0.1 : 0), 15, 100); }); return r; }; }

/* V.0.61.0 — ogni figlio ha i suoi gusti: non tutti giocano a calcio */
const KID_SP_M = [['calcio', 38], ['basket', 10], ['nuoto', 10], ['tennis', 7], ['judo', 5], ['pallavolo', 4], ['rugby', 3], ['ciclismo', 3], ['danza', 2], ['nessuno', 18]];
const KID_SP_F = [['calcio', 14], ['pallavolo', 20], ['danza', 16], ['nuoto', 12], ['ginnastica', 10], ['tennis', 8], ['basket', 5], ['equitazione', 3], ['nessuno', 12]];
function kidInt(f) {
  if (f.int) return f.int; if (f.cal) return (f.int = 'calcio'); if (f.sport) return (f.int = f.sport);
  let h = 0; const s = String(f.n) + f.b; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  const L = f.g === 'f' ? KID_SP_F : KID_SP_M, tot = L.reduce((a, x) => a + x[1], 0) + 8; let q = h % tot;
  if (q >= tot - 8) return (f.int = 'calcio');      // figlio d'arte: un po' più facile che scelga il calcio
  for (const [k, w] of L) { if (q < w) return (f.int = k); q -= w; } return (f.int = 'nessuno');
}
function kidCalPick() { const F = V().figli; return F.find(x => vitaAge(x.b) >= 5 && vitaAge(x.b) <= 14 && kidInt(x) === 'calcio' && !x.cal && !x.sport) || F.find(x => vitaAge(x.b) >= 5 && vitaAge(x.b) <= 14) || F[0]; }
function kidSpPick() { return V().figli.find(x => vitaAge(x.b) >= 5 && vitaAge(x.b) <= 14 && kidInt(x) !== 'calcio' && kidInt(x) !== 'nessuno' && !x.sport && !x.cal); }
const KID_SP_N = { basket: 'il basket', nuoto: 'il nuoto', tennis: 'il tennis', judo: 'il judo', pallavolo: 'la pallavolo', rugby: 'il rugby', ciclismo: 'il ciclismo', danza: 'la danza', ginnastica: 'la ginnastica artistica', equitazione: 'l\'equitazione' };
if (typeof EVENTS !== 'undefined') EVENTS.push(
  { k: 'v_kidsport', once: 99, from: 'Famiglia', when: () => false, prep: (c, d) => { const f = kidSpPick(); if (!f) return null; return Object.assign(d, { n: f.n, g: f.g, sp: kidInt(f) }); },
    t: (c, d) => `${d.n} vuole fare ${KID_SP_N[d.sp] || d.sp}`, b: (c, d) => `${d.n} torna da scuola con il volantino: ${KID_SP_N[d.sp] || d.sp}, due volte a settimana. «Ci sono anche i miei amici! Mi iscrivi?» Il calcio, a quanto pare, non ${d.g === 'f' ? 'la' : 'lo'} appassiona.`, def: 0,
    o: [['Certo, ti iscrivo (220 € l\'anno)', (c, m) => { const f = V().figli.find(x => x.n === m.data.n); if (f) { f.sport = m.data.sp; f.v = clamp(kidV(f) + 6, 0, 100); } return vitaFx({ ser: 5, money: -220, _r: `${m.data.n} esce dalla prima lezione raggiante.` }); }],
        ['Proviamo prima con il calcio', (c, m) => { const f = V().figli.find(x => x.n === m.data.n); if (f) { f.v = clamp(kidV(f) - 6, 0, 100); f.int = R() < 0.3 ? 'calcio' : f.int; } return vitaFx({ ser: -2, _r: `${m.data.n} ci prova, con poca voglia. «Posso fare ${KID_SP_N[m.data.sp] || m.data.sp} l'anno prossimo?»` }); }]] }
);
{ const ev = EVENTS.find(e => e.k === 'v_kcompl'); if (ev) { const b0 = ev.b; const SH = { calcio: 'pallone', basket: 'canestro', nuoto: 'delfino', tennis: 'racchetta', danza: 'ballerina', pallavolo: 'pallone da volley', ginnastica: 'arcobaleno', equitazione: 'cavallo', nessuno: 'castello' };
  ev.b = (c, d) => { const f = V().figli.find(x => x.n === d.n); const sh = f ? SH[kidInt(f)] || 'dinosauro' : 'pallone'; d.sh = sh; return b0(c, d).replace('torta a forma di pallone', 'torta a forma di ' + sh); };
  const o0 = ev.o[0][1]; ev.o[0][1] = (c, m) => { const r = o0(c, m); if (r && r._r && m.data.sh) r._r = r._r.replace('torta a forma di pallone', 'torta a forma di ' + m.data.sh); return r; }; } }
function kidNote(f) { const a = vitaAge(f.b), lc = f.lc != null ? vaLast(f) : ''; const k = a >= 5 ? kidInt(f) : null;
  const sp = f.cal ? 'gioca a calcio' : f.sport ? 'fa ' + f.sport : k && k !== 'nessuno' ? 'gli piace ' + (KID_SP_N[k] || 'il ' + k) : ''; return [sp.replace('gli piace', f.g === 'f' ? 'le piace' : 'gli piace'), lc && a >= 1 ? 'insieme ' + lc : ''].filter(Boolean).join('<br>'); }

/* V.0.61.0 — attività di famiglia, tutti insieme */
const FAM_ACT = {
  domenica: { n: 'Una domenica tutti insieme', cd: 3, cost: 40, dv: 5, ser: 5, t: ['Gita al lago, panini sul prato e una partita a frisbee.', 'Pranzo fuori e passeggiata in centro: nessuno guarda il telefono.'] },
  cena: { n: 'Cena in famiglia, telefoni spenti', cd: 2, cost: 0, dv: 3, ser: 3, t: ['Ognuno racconta la sua settimana. Si ride parecchio.', 'Pasta al forno e chiacchiere fino a tardi.'] },
  giochi: { n: 'Serata giochi da tavolo o film', cd: 2, cost: 0, dv: 3, ser: 2, kmin: 4, t: ['Monopoli: vince il più piccolo, e non lo fa pesare a nessuno. O forse sì.', 'Film sul divano, coperta e popcorn.'] },
  parco: { n: 'Parco divertimenti', cd: 10, cost: 55, per: 1, dv: 8, ser: 5, kmin: 4, kmax: 17, t: ['Montagne russe, zucchero filato e tutti con la voce rotta a forza di urlare.', 'Una giornata intera tra le giostre: tornate a casa sfiniti.'] },
  nonni: { n: 'Pranzo dai nonni, tutti insieme', cd: 5, cost: 0, dv: 4, ser: 4, near: 1, t: ['La nonna ha cucinato per un esercito; il nonno racconta le solite storie ai nipoti.', 'Tre generazioni allo stesso tavolo.'] },
  vacanza: { n: 'Una settimana di vacanza', cd: 26, cost: 1400, per: 250, dv: 12, ser: 10, hol: 1, t: ['Mare, ombrellone e cene sul porto: una settimana che resterà nelle foto.', 'Montagna, rifugi e il primo bagno nel lago gelato dei bambini.'] }
};
function famMembers() { const v = V(), p = v.partner, k = v.figli.filter(f => vitaAge(f.b) >= 0 && vitaAge(f.b) <= 25), pa = p && !p.dist && (p.conv || p.sp || lgOurs(p).length || (k.length && p.kk)) ? p : null; return { pa, k }; }   // V.0.144.0: chi non vive con te e non conosce i tuoi figli non è ancora «famiglia»
function famHoliday() { return !vitaWork() || S.week > END_WEEK || (S.week >= 25 && S.week <= 27); }
function famActOk(k) { const x = FAM_ACT[k], { pa, k: K } = famMembers(); if (!pa && !K.length) return false; if ((x.kmin || x.kmax) && !K.some(f => vitaAge(f.b) >= (x.kmin || 0) && vitaAge(f.b) <= (x.kmax || 99))) return false; if (x.near && (vaParFar() || !(VF().fam.gen || []).some(g => (g.id === 'pa' || g.id === 'ma') && vaAge(g.nato) < 95))) return false; if (x.near && !K.length) return false; return true; }
function famCost(x) { const { pa, k } = famMembers(); return x.cost + (x.per ? x.per * (k.length + (pa ? 1 : 0)) : 0); }
function famActHTML() { const L = Object.keys(FAM_ACT).filter(famActOk); if (!L.length) return ''; const v = V(), now = bondNow();
  return `<div style="margin-top:10px"><b>Tutti insieme</b><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">${L.map(k => { const x = FAM_ACT[k], w = v.cd['fam' + k] && now - v.cd['fam' + k] < x.cd, h = x.hol && !famHoliday();
    return `<button data-famact="${k}" ${w || h ? 'disabled' : ''} title="${h ? 'Solo quando sei libero: estate, Pasqua, Natale senza partite, o quando non lavori' : w ? 'Lo avete fatto da poco' : ''}">${esc(x.n)}${famCost(x) ? ' · ' + eur(famCost(x)) : ''}</button>`; }).join('')}</div></div>`; }
function famAct(k) {
  const x = FAM_ACT[k], v = V(), now = bondNow(); if (!x || !famActOk(k)) return '';
  if (v.cd['fam' + k] && now - v.cd['fam' + k] < x.cd) return 'Lo avete fatto da poco'; if (x.hol && !famHoliday()) return 'Le vacanze si fanno quando sei libero: estate, Pasqua, Natale senza partite, o quando non lavori';
  const c = famCost(x); if (c && (S.player.money || 0) < c) return 'Non hai abbastanza soldi';
  v.cd['fam' + k] = now; if (c) S.player.money -= c;
  const { pa, k: K } = famMembers(); if (pa) pa.v = clamp(pa.v + x.dv, 0, 100); K.forEach(f => { f.v = clamp(kidV(f) + x.dv, 0, 100); f.lc = now; });
  if (x.near) (VF().fam.gen || []).filter(g => g.id === 'pa' || g.id === 'ma').forEach(g => { g.v = clamp(g.v + 5, 0, 100); g.lc = now; });
  v.ser = clamp(v.ser + x.ser, 0, 100);
  if (k === 'vacanza' && vitaWho() === 'player' && S.player.status === 'senior') S.player.cond = clamp(S.player.cond + 4, 30, 100);
  return `${pick(x.t)} (rapporti +${x.dv}, serenità +${x.ser}${c ? ', ' + eur(c) : ''})${x.cd <= 3 && vitaSunBusy() && k === 'domenica' ? ' Domenica c\'era la partita: siete andati il lunedì.' : ''}`;
}

/* V.0.61.0 — gli imprevisti della vita tengono conto del lavoro: senza squadra né incarico niente partite e allenamenti */
const VW_SUB = [[/Vengo alla partita e poi mi porti/g, 'Mi porti'], [/, io ho l'allenamento/g, ', io ho da fare'], [/con tutta la squadra/g, 'con tutti gli amici'], [/i compagni hanno ballato/g, 'gli amici hanno ballato'],
  [/,? ?ma c'è la partita la domenica/g, ''], [/ ?Domenica mattina però c'è la partita\./g, ''], [/ ?Il giorno dopo però c'è la partita\./g, ''], [/ ?Il giorno dopo c'è la partita[^.]*\./g, ''], [/ ?Domenica c'è la partita\./g, ''],
  [/[Dd]opo la partita/g, m => m[0] === 'D' ? 'La sera' : 'la sera'], [/, all'allenamento, si vede/g, ', si vede'], [/Salto l'allenamento e vado/g, 'Vado'], [/L'allenamento lo fa il vice: vado/g, 'Vado'],
  [/ In società però non sono contenti, e/g, ' E'], [/: domani c'è la partita/g, ''], [/^Cena di squadra$/, 'Cena con gli amici di sempre'], [/Il capitano organizza una cena: tutta la squadra, anche i ragazzi della Primavera aggregati\./, 'Gli amici di sempre organizzano una cena.'], [/Una cena con lo staff e qualche amico di vecchia data\./, 'Gli amici di sempre organizzano una cena.']];
const VW_FROM = { Spogliatoio: 'Amici', 'Ufficio stampa': 'Agenzia' };
function vwFix(t) { if (typeof t !== 'string') return t; VW_SUB.forEach(([a, b]) => { t = t.replace(a, b); }); return t; }
function vwOn(k) { return /^(v_|va_|tl_|md_|cx_casa)/.test(k || '') && !vitaWork(); }
{ const _se = spawnEvent; spawnEvent = function (ev, data) { const r = _se.apply(this, arguments); if (r && ev && vwOn(ev.k)) { const m = S.msgs.find(z => z.ev === ev.k && z.state === 'open'); if (m) { m.title = vwFix(m.title); m.body = vwFix(m.body); if (m.opts) m.opts = m.opts.map(vwFix); const vf = VW_FROM[m.f0 || m.from]; if (vf) { const z = typeof pnSign === 'function' && pnSign(vf, m.title, m.body, m); m.from = z ? z.f : vf; m.pn = z ? z.w : undefined; } m.vw = 1; } } return r; }; }
{ const _re = resolveEvent; resolveEvent = function (id) { const r = _re.apply(this, arguments); const m = S.msgs.find(z => z.id === id); if (m && m.vw && m.res) { m.res = vwFix(m.res); return m.res; } return r; }; }
