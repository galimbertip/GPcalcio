/* GPverse · GP Calcio — imprevisti, scelte e disciplina della carriera da calciatore.
   Ogni settimana può arrivare in Posta una situazione da gestire: si sceglie una risposta e
   le conseguenze toccano fiducia del mister, morale, reputazione, condizione, soldi e attributi.
   Se non rispondi entro la settimana successiva, vale la risposta "di default". */

function evAttr(k, d) { const p = S.player; if (p.attrs[k] != null) p.attrs[k] = clamp(p.attrs[k] + d, 1, 20); }
function evFx(fx) {
  const p = S.player, out = [];
  if (!fx) return out;
  const sign = v => (v > 0 ? '+' : '') + (Math.abs(v) < 1 ? v.toFixed(1) : Math.round(v));
  if (fx.fid) { p.fid = clamp(p.fid + fx.fid, 0, 100); out.push('fiducia del mister ' + sign(fx.fid)); }
  if (fx.morale) { p.morale = clamp(p.morale + fx.morale, 0, 100); out.push('morale ' + sign(fx.morale)); }
  if (fx.rep) { p.rep = clamp(p.rep + fx.rep, 0, 100); out.push('reputazione ' + sign(fx.rep)); }
  if (fx.cond) { p.cond = clamp(p.cond + fx.cond, 30, 100); out.push('condizione ' + sign(fx.cond)); }
  if (fx.money) { p.money = Math.max(0, p.money + fx.money); out.push((fx.money > 0 ? 'incassi ' : 'spendi ') + eur(Math.abs(fx.money))); }
  if (fx.attr) for (const k in fx.attr) { evAttr(k, fx.attr[k]); const a = ATTRS.find(x => x[0] === k); out.push((a ? a[1] : k) + ' ' + sign(fx.attr[k])); }
  if (fx.pa) { p.pa = clamp(p.pa + fx.pa, 15, 100); }
  if (fx.squal) { p.squal = (p.squal || 0) + fx.squal; out.push(`squalificato per ${p.squal} ${p.squal > 1 ? 'partite' : 'partita'}`); }
  if (fx.bench) { p.benched = (p.benched || 0) + fx.bench; out.push('fuori la prossima partita per scelta del mister'); }
  if (fx.hot) { p.hot = fx.hot; out.push('nervi tesi in vista della partita'); }
  if (fx.offers) { genOffers(fx.offers); out.push('qualche club si informa su di te'); }
  if (fx.captain) { p.captain = true; out.push('sei il capitano'); }
  if (fx.flag) (S.evFlags = S.evFlags || {})[fx.flag] = S.season;
  return out;
}

/* Elenco delle situazioni. when(ctx) dice se può capitare; opts: [testo, effetti (o funzione), esito].
   def = risposta automatica se non decidi. */
const EVENTS = [
  // ---- bambini ----
  { k: 'verifica', fit: 1, from: 'Mamma', when: c => c.age >= 7 && c.age <= 14 && c.inSeason, t: 'Verifica domani',
    b: 'Domani c\'è la verifica di matematica e stasera hai allenamento. A casa sono preoccupati per i voti.', def: 1,
    o: [['Vado ad allenarmi lo stesso', { fid: 3, morale: -4 }, 'Al campo ci sei, ma a casa la musica è cambiata.'],
        ['Salto l\'allenamento e studio', { fid: -4, morale: 3 }, 'Verifica andata bene. Il mister però ha notato l\'assenza.'],
        ['Allenamento e poi studio fino a tardi', { fid: 2, cond: -10, attr: { det: 0.2 } }, 'Stanco morto, ma hai fatto tutto.']] },
  { k: 'festa', fit: 1, from: 'Un compagno di scuola', when: c => c.age >= 6 && c.age <= 13, t: 'Festa di compleanno sabato',
    b: 'Sei invitato alla festa di un amico proprio il sabato della partita.', def: 0,
    o: [['Vado alla partita', { fid: 2, morale: -2 }, 'Gli amici capiranno.'],
        ['Vado alla festa', { fid: -5, morale: 6 }, 'Ti sei divertito un mondo. Il mister non era contento.']] },
  { k: 'ruolo', fit: 1, from: c => 'Mister ' + c.coach, when: c => c.age >= 8 && c.age <= 16 && c.hasClub, t: 'Proviamo un ruolo nuovo?',
    b: 'Il mister vuole provarti per qualche settimana in un ruolo diverso dal tuo.', def: 0,
    o: [['Ci provo volentieri', { fid: 5, attr: { dec: 0.3, pos: 0.2 } }, 'Il mister apprezza la disponibilità.'],
        ['Preferisco restare nel mio ruolo', { fid: -3, morale: 2 }, 'Il mister annuisce, poco convinto.']] },
  { k: 'papa', fit: 1, from: 'GPverse', once: 2, when: c => c.age >= 7 && c.age <= 15 && c.inSeason && !c.flags.papaOk, t: 'Tuo padre urla dalla tribuna',
    b: 'Durante la partita tuo padre ha urlato contro l\'arbitro e il mister. Ti sei vergognato.', def: 1,
    o: [['Ne parlo con lui a casa', { morale: 4, flag: 'papaOk' }, 'Ha capito: d\'ora in poi starà più tranquillo.'],
        ['Lascio perdere', { morale: -3, fid: -2 }, 'Il mister ha chiesto alla società di parlare con i genitori.']] },
  { k: 'camp', fit: 1, from: 'Scuola calcio estiva', when: c => c.age >= 7 && c.age <= 17 && c.summer, t: 'Camp estivo',
    b: 'Un camp di una settimana con tecnici di un club professionistico. Costa 250 €.', def: 1,
    o: [['Mi iscrivo', { money: -250, attr: { tec: 0.3, pas: 0.2 }, rep: 1 }, 'Una settimana intensa: hai imparato parecchio.'],
        ['Resto in vacanza', { morale: 3, cond: 6 }, 'Riposo e mare.']] },
  { k: 'finestra', from: 'Il vicino di casa', when: c => c.age >= 6 && c.age <= 12, t: 'Pallonata nella finestra',
    b: 'Giocando in cortile hai preso in pieno la finestra del vicino. Vetro rotto.', def: 1,
    o: [['Suono il campanello e chiedo scusa', { money: -60, morale: -1, attr: { det: 0.1 } }, 'Il vicino apprezza: paghi il vetro con la paghetta.'],
        ['Scappo', () => R() < 0.6 ? { morale: -5, money: -60, _r: 'Ti hanno visto: vetro da pagare e punizione, niente parchetto per un po\'.' } : { morale: 1, _r: 'Nessuno ti ha visto... per questa volta.' }, '']] },
  { k: 'nonno', from: 'Nonno', when: c => c.age >= 6 && c.age <= 14 && c.inSeason && c.hasClub, t: 'Il nonno viene a vederti',
    b: 'Domenica il nonno viene per la prima volta a vederti giocare. Ci tiene tantissimo.', def: 0,
    o: [['Gli dedico la partita', { morale: 6, fid: 1 }, 'Il nonno è il più rumoroso della tribuna.'],
        ['Mi metto ansia da solo', { morale: -2, attr: { det: 0.15 } }, 'Un po\' teso, ma lui è fiero lo stesso.']] },
  { k: 'gita', fit: 1, from: 'Scuola', when: c => c.age >= 8 && c.age <= 14 && c.inSeason, t: 'Gita scolastica',
    b: 'La gita di classe di due giorni cade proprio nel fine settimana della partita.', def: 0,
    o: [['Vado in gita', { morale: 6, fid: -3 }, 'Due giorni bellissimi con i compagni di classe.'],
        ['Resto per la partita', { morale: -3, fid: 3 }, 'Il mister lo apprezza, i compagni di classe un po\' meno.']] },
  { k: 'scarpini', fit: 1, from: 'Mamma', when: c => c.age >= 6 && c.age <= 15 && c.hasClub, t: 'Scarpini rotti',
    b: 'Gli scarpini si sono aperti in punta. Ne servirebbero di nuovi, ma costano.', def: 1,
    o: [['Li compriamo nuovi', { money: -70, morale: 4 }, 'Scarpini nuovi, morale alle stelle.'],
        ['Tiro avanti con questi', () => R() < 0.2 ? { cond: -8, morale: -3, _r: 'Una vescica tremenda: hai giocato malissimo.' } : { morale: -1 }, 'Si va avanti con un po\' di nastro adesivo.']] },
  { k: 'diluvio', fit: 1, from: c => 'Mister ' + c.coach, when: c => c.age >= 7 && c.hasClub && c.inSeason && !c.summer, t: 'Allenamento sotto il diluvio',
    b: 'Piove a dirotto, ma il mister conferma l\'allenamento. Metà squadra ha già detto che non viene.', def: 0,
    o: [['Ci vado', { fid: 4, cond: -4, attr: { det: 0.2 } }, 'Eravate in sei, fango ovunque. Il mister non lo dimentica.'],
        ['Resto a casa', { fid: -2 }, 'Come metà squadra.']] },
  { k: 'stadio', from: 'Papà', when: c => c.age >= 6 && c.age <= 16, t: 'Allo stadio',
    b: 'Papà ha preso i biglietti per una partita di Serie A. Si parte domenica presto.', def: 0,
    o: [['Che bello, andiamo!', { morale: 7, attr: { dec: 0.1 } }, 'Hai guardato come si muovono i campioni senza palla.'],
        ['Preferisco giocare al parchetto', { morale: 2, attr: { tec: 0.1 } }, 'Tutto il pomeriggio a palleggiare.']] },
  { k: 'porta', fit: 1, from: c => 'Mister ' + c.coach, when: c => c.age >= 6 && c.age <= 12 && c.hasClub && c.role !== 'P', t: 'Manca il portiere',
    b: 'Il portiere è malato e il mister chiede chi va in porta sabato.', def: 1,
    o: [['Ci vado io', { fid: 5, morale: -1, attr: { rif: 0.3, pre: 0.2 } }, 'Qualche parata e tanto coraggio: il mister ti ringrazia.'],
        ['Faccio finta di niente', { fid: -1 }, 'Ci va un altro, a malincuore.']] },
  { k: 'nuovo', from: 'Spogliatoio', when: c => c.age >= 8 && c.age <= 16 && c.hasClub, t: 'Il nuovo arrivato',
    b: 'In squadra è arrivato un ragazzo nuovo e alcuni compagni lo prendono in giro.', def: 1,
    o: [['Lo difendo e lo faccio giocare con noi', { morale: 3, fid: 3, attr: { det: 0.1 } }, 'Hai trovato un amico. E il mister ha notato tutto.'],
        ['Non mi immischio', { morale: -1 }, 'Il ragazzo è rimasto in disparte.']] },
  { k: 'amico', from: 'Il tuo migliore amico', when: c => c.age >= 9 && c.age <= 16 && c.hasClub && c.summer, t: 'Vieni con me?',
    b: 'Il tuo migliore amico cambia squadra e ti chiede di andare con lui.', def: 1,
    o: [['Chiedo se c\'è posto anche per me', { offers: 0.8, morale: 2 }, 'Hai fatto girare il tuo nome.'],
        ['Resto nella mia squadra', { morale: -3, fid: 2 }, 'Vi vedrete da avversari.']] },
  // ---- ragazzi ----
  { k: 'rappr', fit: 1, from: 'Federazione — Rappresentativa', when: c => c.age >= 13 && c.age <= 18 && c.inSeason && c.form >= 6.7, t: 'Convocazione in Rappresentativa',
    b: 'Le tue prestazioni sono state notate: sei convocato per un raduno della Rappresentativa regionale.', def: 0,
    o: [['Vado al raduno', { rep: 4, attr: { det: 0.2, dec: 0.2 }, cond: -8, morale: 6 }, 'Esperienza importante: ti hanno visto in tanti.'],
        ['Rinuncio, preferisco riposare', { rep: -1, cond: 6 }, 'Occasione persa.']] },
  { k: 'serata', fit: 1, from: 'Gli amici', when: c => c.age >= 15 && c.inSeason && c.hasClub, t: 'Sabato sera in centro',
    b: 'Gli amici ti propongono di uscire la sera prima della partita. "Dai, rientri presto!"', def: 1,
    o: [['Esco', () => R() < 0.4 ? { morale: 5, cond: -15, fid: -8, _r: 'Qualcuno ti ha visto rientrare all\'alba e l\'ha riferito al mister.' } : { morale: 6, cond: -10 }, 'Serata divertente, gambe pesanti.'],
        ['Resto a casa', { morale: -2, attr: { det: 0.15 } }, 'Domani sarai al cento per cento.']] },
  { k: 'procuratore', once: 1, from: 'Un procuratore', when: c => c.age >= 15 && c.age <= 30 && !c.agent && c.rep >= 8, t: 'Un procuratore vuole seguirti',
    b: 'Un agente ti ha visto giocare e vorrebbe rappresentarti. Trattiene il 10% dei futuri ingaggi.', def: 1,
    o: [['Firmo con lui', () => { S.player.agent = true; return { rep: 2, offers: 0.6 }; }, 'Ha già fatto qualche telefonata.'],
        ['Per ora faccio da solo', { morale: 1 }, 'Ti ha lasciato il suo biglietto da visita.']] },
  { k: 'lite', fit: 1, from: 'Spogliatoio', when: c => c.age >= 11 && c.hasClub && c.inSeason, t: 'Lite con un compagno',
    b: 'In allenamento un compagno ti ha steso con un\'entrata dura e poi ti ha insultato.', def: 2,
    o: [['Chiarisco a fine allenamento', { morale: 2, fid: 2 }, 'Vi siete stretti la mano.'],
        ['Rispondo per le rime', () => R() < 0.5 ? { fid: -6, bench: 1, morale: -2, _r: 'È volata qualche spinta: il mister ti lascia fuori la prossima partita.' } : { fid: -3, morale: 1 }, 'Il mister vi ha separati.'],
        ['Faccio finta di niente', { morale: -2 }, 'Brucia, ma vai avanti.']] },
  { k: 'virale', from: 'Social', when: c => c.age >= 13 && c.lastGoal, t: 'Il tuo gol è virale',
    b: 'Un video del tuo ultimo gol sta girando parecchio sui social.', def: 1,
    o: [['Lo ripubblico con una dedica', { rep: 2, morale: 4, fid: -1 }, 'Tanti like, qualche compagno ti prende in giro.'],
        ['Resto con i piedi per terra', { fid: 2, attr: { det: 0.1 } }, 'Il mister apprezza l\'umiltà.']] },
  { k: 'scuola_super', from: 'Scuola', when: c => c.age >= 16 && c.age <= 19 && c.inSeason, t: 'Esami in arrivo',
    b: 'Si avvicinano gli esami: i professori ti chiedono più impegno nello studio.', def: 0,
    o: [['Riduco un po\' il calcio', { fid: -3, morale: 2, cond: 5 }, 'Gli studi ringraziano.'],
        ['Il calcio prima di tutto', { fid: 2, morale: -3, attr: { det: 0.2 } }, 'Speriamo vada bene...']] },
  // ---- adulti ----
  { k: 'capitano', once: 1, from: c => 'Mister ' + c.coach, when: c => c.age >= 22 && c.senior && c.fid >= 78 && !c.captain, t: 'La fascia di capitano',
    b: 'Il mister ti chiede di diventare il capitano della squadra.', def: 0,
    o: [['Accetto con orgoglio', { morale: 8, attr: { det: 0.3, dec: 0.2 }, rep: 2, captain: true }, 'Da oggi la fascia è tua.'],
        ['Preferisco pensare solo a giocare', { fid: -2 }, 'Il mister rispetta la scelta.']] },
  { k: 'intervista', from: 'Ufficio stampa', when: c => c.senior && c.inSeason && c.recentLoss, t: 'Intervista dopo la sconfitta',
    b: 'Un giornalista ti chiede se la squadra è ancora con l\'allenatore.', def: 2,
    o: [['Difendo mister e compagni', { fid: 4, rep: 1 }, 'Risposta da leader.'],
        ['Dico che qualcosa non va', { fid: -9, rep: 2, morale: 2 }, 'Il titolo del giorno dopo è tutto per te. Il mister non ha gradito.'],
        ['Nessun commento', {}, 'Tutto tranquillo.']] },
  { k: 'ritardo', fit: 1, from: 'Segreteria', when: c => c.hasClub && c.inSeason && c.age >= 14, t: 'Multa per ritardo',
    b: 'Sei arrivato tardi all\'allenamento per la seconda volta. Il regolamento interno prevede una multa.', def: 0,
    o: [['Pago e chiedo scusa', c => ({ money: -Math.max(20, Math.round((S.player.contract ? S.player.contract.salary : 500) * 0.01)), fid: 1 }), 'Questione chiusa.'],
        ['Contesto la multa', { fid: -6, morale: 1 }, 'Il direttore ti richiama all\'ordine.']] },
  { k: 'sponsor', from: 'Un\'azienda locale', when: c => c.age >= 17 && c.rep >= 15, t: 'Proposta di sponsorizzazione',
    b: 'Un\'azienda della zona vuole usare la tua immagine sui social per una stagione.', def: 1,
    o: [['Accetto', c => ({ money: Math.round(300 + c.rep * c.rep * 6), rep: 1, fid: -1 }), 'Soldi facili, qualche impegno in più.'],
        ['Rifiuto, voglio concentrarmi', { fid: 1 }, 'Ci saranno altre occasioni.']] },
  { k: 'tifosi', from: 'Curva', when: c => c.senior && c.recentLoss && c.tier <= 6, t: 'Contestazione dei tifosi',
    b: 'Dopo l\'ultima sconfitta un gruppo di tifosi aspetta la squadra all\'uscita.', def: 1,
    o: [['Vado a parlarci', () => R() < 0.6 ? { rep: 3, morale: 3 } : { morale: -6, _r: 'Non è andata bene: insulti e tensione.' }, 'Hai messo la faccia, ti rispettano.'],
        ['Tiro dritto', { rep: -1, morale: -1 }, 'Qualche fischio.']] },
  { k: 'panchina', from: 'Il tuo istinto', when: c => c.senior && c.benchRun >= 3, t: 'Troppa panchina',
    b: 'Sono tre partite che non parti titolare. Cosa fai?', def: 1,
    o: [['Chiedo spiegazioni al mister', () => R() < 0.5 ? { fid: 7, morale: 3, _r: 'Il mister ti dà fiducia: avrai la tua occasione.' } : { fid: -4, morale: -3, _r: 'Il mister non ha apprezzato il confronto.' }, ''],
        ['Lavoro in silenzio', { fid: 3, attr: { det: 0.2 } }, 'Il mister se ne accorge.'],
        ['Chiedo la cessione', { fid: -10, morale: -2, offers: 1 }, 'La società ascolterà le offerte.']] },
  { k: 'cena', from: 'I compagni', when: c => c.hasClub && c.age >= 16, t: 'Cena di squadra',
    b: 'I compagni organizzano una cena per fare gruppo.', def: 0,
    o: [['Vado', { morale: 5, money: -40, fid: 1 }, 'Serata che unisce lo spogliatoio.'],
        ['Resto a casa', { morale: -2 }, 'Qualcuno ci è rimasto male.']] },
  { k: 'dolore', fit: 1, from: 'Staff medico', when: c => c.hasClub && c.inSeason && c.cond < 70 && c.age >= 14, t: 'Fastidio muscolare',
    b: 'Senti un fastidio alla coscia. Lo staff dice che puoi giocare, ma c\'è un rischio.', def: 1,
    o: [['Stringo i denti e gioco', () => { if (R() < 0.3) { injure(); return { fid: 2, _r: 'Il muscolo ha ceduto: ' + S.player.injuryName + '.' }; } return { fid: 3, cond: -4 }; }, 'Hai retto. Il mister apprezza.'],
        ['Mi fermo una settimana', { bench: 1, cond: 15 }, 'Meglio una partita persa che un mese.']] },
  { k: 'preparatore', fit: 1, from: 'Preparatore atletico', when: c => c.hasClub && c.age >= 15, t: 'Lavoro extra in palestra',
    b: 'Il preparatore ti propone un ciclo di lavoro extra sulla forza dopo gli allenamenti.', def: 1,
    o: [['Ci sto', { cond: -8, attr: { for: 0.3, res: 0.2 }, fid: 2 }, 'Fatica, ma il corpo risponde.'],
        ['No, sono già carico', { cond: 4 }, 'Ok, se ne riparla.']] },
  { k: 'rivale', once: 3, from: 'Segreteria', when: c => c.senior && c.summer, t: 'Arriva un concorrente',
    b: 'La società ha preso un giocatore nel tuo stesso ruolo.', def: 0,
    o: [['Raddoppio l\'impegno', { attr: { det: 0.3 }, cond: -5, fid: 2 }, 'Che vinca il migliore.'],
        ['Chiedo garanzie alla società', { fid: -4, morale: 2 }, 'Ti rassicurano, a parole.']] },
  { k: 'lavoro', from: 'Un conoscente', when: c => c.age >= 18 && c.tier >= 4 && c.hasClub, t: 'Un lavoro part-time',
    b: 'Ti offrono un lavoro part-time in un magazzino: comodo per arrotondare, meno energie per il calcio.', def: 1,
    o: [['Accetto', { money: 1800, cond: -10, morale: -1 }, 'Qualche soldo in più in tasca.'],
        ['Rifiuto', { cond: 2 }, 'Il calcio viene prima.']] },
  { k: 'combine', once: 1, fit: 2, from: 'Numero sconosciuto', when: c => c.senior && c.age >= 18 && c.inSeason && R() < 0.25, t: 'Una proposta strana',
    b: 'Un tizio ti offre 3.000 € per "far perdere" la squadra domenica. Dice che nessuno lo saprà.', def: 1,
    o: [['Rifiuto e lo segnalo alla società', { rep: 4, fid: 4 }, 'La società ti ringrazia: è partita una segnalazione.'],
        ['Rifiuto e basta', {}, 'Hai chiuso il telefono.'],
        ['Accetto', () => R() < 0.55 ? { money: 3000, squal: 10, rep: -20, fid: -40, morale: -15, _r: 'Scoperto. La procura federale ti squalifica per 10 giornate.' } : { money: 3000, morale: -8, _r: 'Nessuno se ne è accorto. Per ora.' }, '']] },
  { k: 'derby', fit: 2, from: 'Social', when: c => c.senior && c.inSeason, t: 'Provocazioni prima della partita',
    b: 'Un avversario della prossima partita ti prende in giro sui social.', def: 1,
    o: [['Rispondo a tono', { rep: 1, morale: 2, hot: 1 }, 'Domenica sarà una battaglia.'],
        ['Ignoro', { attr: { det: 0.1 } }, 'Risponderai sul campo.']] },
  { k: 'riab', from: 'Staff medico', when: c => c.injury >= 3, t: 'Recupero: che tempi ti dai?',
    b: 'Lo staff medico ti spiega il percorso di recupero. Qualcuno nello spogliatoio ti dice che si può rientrare prima.', def: 1,
    o: [['Forzo i tempi per rientrare prima', () => { const p = S.player; p.injury = Math.max(1, Math.round(p.injury * 0.6)); if (R() < 0.35) { p.injury += rint(2, 5); return { morale: -6, _r: 'Ricaduta: lo stop si allunga (' + p.injury + ' settimane).' }; } return { fid: 2, _r: 'Il corpo ha risposto: rientri prima del previsto (' + p.injury + (p.injury > 1 ? ' settimane' : ' settimana') + ').' }; }, ''],
        ['Rispetto i tempi dei medici', { morale: -2, attr: { det: 0.1 } }, 'Pazienza: si torna quando si è pronti.'],
        ['Pago un fisioterapista privato', c => { if (S.player.money < 300) return { morale: -1, _r: 'Non hai abbastanza soldi: rispetti i tempi dello staff.' }; S.player.injury = Math.max(1, S.player.injury - 1); return { money: -300, _r: 'Sedute extra di fisioterapia: una settimana in meno di stop.' }; }, '']] },
  { k: 'provino', from: 'Osservatori', when: () => false, t: 'Provino', b: '', def: 1,
    o: [['Vado al provino', (c, m) => provinoResult(m), ''],
        ['No, resto nella mia squadra', { fid: 2, morale: -1 }, 'Il tuo mister apprezza la fedeltà.']] },
  { k: 'provinoS', fit: 1, from: 'Un osservatore', when: c => c.free && c.age >= 14, t: 'Un provino',
    b: 'Un osservatore ti invita a un provino con una squadra della zona.', def: 0,
    o: [['Vado', { offers: 1, cond: -5 }, 'Hai dato tutto: vedremo.'],
        ['Non mi sento pronto', { morale: -3 }, 'Peccato.']] },
];

function evCtx() {
  const p = S.player, c = myClub(), last = S.myRes.slice(-4), lr = last[last.length - 1];
  let benchRun = 0; for (let i = S.myRes.length - 1; i >= 0 && i >= S.myRes.length - 6; i--) { const r = S.myRes[i]; if (!r.senior || r.why === 'infortunato' || r.why === 'squalificato') break; if (r.played && r.mins >= 60) break; benchRun++; }
  const votes = last.filter(r => r.voto != null).map(r => r.voto);
  return { age: ageNow(), hasClub: !!c, senior: p.status === 'senior', free: p.status === 'free', tier: c ? c.tier : 9,
    role: p.ruolo, flags: S.evFlags || {}, injury: p.injury || 0, inSeason: inSeason(), summer: S.week > END_WEEK, rep: p.rep, fid: p.fid, cond: p.cond, agent: !!p.agent, captain: !!p.captain,
    form: votes.length ? votes.reduce((a, b) => a + b, 0) / votes.length : 0, lastGoal: !!(lr && lr.g && lr.week === S.week),
    recentLoss: !!(lr && lr.week === S.week && lr.gf < lr.ga), benchRun,
    coach: (S.coachName || (S.coachName = pick(COGNOMI))) };
}
function resolveEvent(id, i, auto) {
  const m = S.msgs.find(x => x.id === id); if (!m || m.type !== 'event' || m.state !== 'open') return '';
  const ev = EVENTS.find(e => e.k === m.ev); if (!ev) { m.state = 'declined'; return ''; }
  const o = ev.o[i] || ev.o[ev.def || 0];
  let fx = typeof o[1] === 'function' ? o[1](evCtx(), m) : o[1];
  const txt = (fx && fx._r) || o[2] || '';
  const eff = evFx(fx);
  m.state = 'done'; m.choice = i; m.auto = !!auto;
  m.res = (auto ? 'Non hai deciso in tempo: «' + o[0] + '». ' : '«' + o[0] + '». ') + txt + (eff.length ? ' (' + eff.join(', ') + ')' : '');
  return m.res;
}
function playerEvents() {
  const p = S.player; if (!p || p.status === 'retired') return;
  // risposte non date in tempo
  S.msgs.forEach(m => { if (m.type === 'event' && m.state === 'open' && (m.exp < S.week || (S.week === 1 && m.exp > 40))) resolveEvent(m.id, -1, true); });
  if (S.msgs.some(m => m.type === 'event' && m.state === 'open')) return;
  const age = ageNow(); if (age < 6) return;
  if (R() > (inSeason() ? (age < 13 ? 0.24 : 0.3) : 0.18)) return;
  const c = evCtx(), last = S.evLast || (S.evLast = {}), now = S.season * 52 + S.week;
  const cnt = S.evCount || (S.evCount = {});
  // ogni situazione al massimo una volta ogni 52 settimane; alcune solo poche volte in carriera
  const ok = EVENTS.filter(e => (!last[e.k] || now - last[e.k] >= 52) && !(e.once && (cnt[e.k] || 0) >= e.once) && !(e.fit && p.injury > 0) && !(e.fit === 2 && p.squal > 0) && e.when(c));
  if (!ok.length) return;
  const ev = pick(ok); last[ev.k] = now; cnt[ev.k] = (cnt[ev.k] || 0) + 1;
  const from = typeof ev.from === 'function' ? ev.from(c) : ev.from;
  addMsg(from, ev.t, ev.b, { type: 'event', state: 'open', ev: ev.k, exp: Math.min(52, S.week + 1) });
}

/* ---------- cartellini e squalifiche ---------- */
const CARD_P = { P: 0.03, D: 0.22, C: 0.16, A: 0.09 };
function matchDiscipline(rec, pm) {
  const p = S.player; if (!pm.played) return;
  const youth = !pm.senior, frac = pm.frac;
  const temper = 1 + (p.hot ? 0.8 : 0) - (p.attrs.dec - 10) * 0.03;
  let yc = R() < (CARD_P[p.ruolo] || 0.12) * frac * temper;
  let rc = R() < 0.007 * frac * temper * (p.hot ? 2 : 1) * (youth ? 0.5 : 1);
  if (yc && R() < 0.06) { rc = true; rec.second = true; }
  p.hot = 0;
  const s = S.ss;
  if (rc) {
    rec.rc = true; s.rossi = (s.rossi || 0) + 1;
    const n = rec.second ? 1 : rint(1, 3);
    p.squal = (p.squal || 0) + n;
    rec.voto = Math.max(4.5, (rec.voto || 6) - 1);
    p.fid = clamp(p.fid - 4, 0, 100);
    addMsg('Giudice sportivo', 'Espulso: ' + n + (n > 1 ? ' giornate' : ' giornata') + ' di squalifica',
      (rec.second ? 'Doppia ammonizione' : 'Rosso diretto') + ` contro ${rec.opp}. Il giudice sportivo ti ha squalificato per ${n} ${n > 1 ? 'giornate' : 'giornata'}.`);
  } else if (yc) {
    rec.yc = true; s.gialli = (s.gialli || 0) + 1;
    p.diff = (p.diff || 0) + 1;
    const first = youth ? 4 : 5, every = youth ? 3 : 4;
    if (p.diff === first || (p.diff > first && (p.diff - first) % every === 0)) {
      p.squal = (p.squal || 0) + 1;
      addMsg('Giudice sportivo', 'Squalificato per somma di ammonizioni', `Con il giallo contro ${rec.opp} sei arrivato a ${p.diff} ammonizioni: salti la prossima partita.`);
    } else if (p.diff === first - 1 || (p.diff > first && (p.diff - first) % every === every - 1)) {
      addMsg('Giudice sportivo', 'Sei diffidato', `Ammonizione contro ${rec.opp} (${p.diff} in stagione): al prossimo giallo scatta la squalifica.`);
    }
  }
}
