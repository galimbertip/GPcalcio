/* GPverse · Novanta — gli eventi giusti per te: peso per età, ruolo e categoria (V.0.141.0) */
'use strict';
/* Prima ogni situazione possibile aveva la stessa probabilità, e quasi nessuna guardava il ruolo. Adesso:
   - EV_AGE: da che età a che età una situazione ha senso (in aggiunta alle sue condizioni);
   - evPeso(e, c): quanto è probabile. Contano di più quelle scritte per il tuo ruolo e per la tua età, di meno quelle già viste;
   - situazioni nuove per portieri, difensori, centrocampisti e attaccanti, da ragazzi e da grandi, e per l'età.
   Riguarda il calciatore: allenatore, dirigente, presidente e procuratore hanno le loro situazioni. */
const EV_AGE = { diluvio: [7, 23], scherzo: [10, 32], lite: [11, 38], social: [14, 37], virale: [13, 38], preparatore: [15, 34], lavoro: [18, 30], sponsor: [18, 38], procuratore: [16, 30], serata: [15, 34], ritardo: [14, 36], derby: [17, 40], stampaGol: [16, 45] };
const EV_BAND = { verifica: 1, festa: 1, papa: 1, finestra: 1, nonno: 1, gita: 1, piedi: 1, tardi: 1, scatto: 1, scuola_super: 1, patente: 1, mentore: 1, rappr: 1.5, amico: 1 };
function evOkAge(e, c) { const r = EV_AGE[e.k]; return !r || (c.age >= r[0] && c.age <= r[1]); }
function evPeso(e, c) {
  if (!evOkAge(e, c)) return 0;
  let w = e.role ? 2.6 : e.band || EV_BAND[e.k] ? 1.8 * (EV_BAND[e.k] || 1) : 1;
  if (c.youth && /^(invito|aiuto|nuovo)$/.test(e.k)) w *= 0.8;
  return w / (1 + ((S.evCount || {})[e.k] || 0) * 0.6);
}
function evPesca(l, c, n) {   // n situazioni diverse, estratte secondo il peso
  const L = l.map(e => [e, evPeso(e, c)]).filter(x => x[1] > 0), out = [];
  while (L.length && out.length < n) { let t = R() * L.reduce((s, x) => s + x[1], 0), i = 0; while (i < L.length - 1 && (t -= L[i][1]) > 0) i++; out.push(L.splice(i, 1)[0][0]); }
  return out;
}
const evR = (role, k, a, b, x) => Object.assign({ k, role, once: 2, fit: 1, from: c => 'Mister ' + c.coach, def: 0 }, x, { when: c => c.role === role && c.hasClub && c.inSeason && c.age >= a && c.age <= b && (!x.when || x.when(c)) });
const evB = (k, a, b, x) => Object.assign({ k, band: 1, once: 1, def: 0 }, x, { when: c => c.age >= a && c.age <= b && (!x.when || x.when(c)) });
EVENTS.push(
  /* ——— portieri ——— */
  evR('P', 'rp_nessuno', 7, 11, { once: 1, t: 'In porta non ci vuole andare nessuno', b: 'In partitella tutti vogliono fare gol, e i guanti restano sempre a te. Un compagno ti chiede se non ti annoi.',
    o: [['A me piace: sono l\'unico che può usare le mani', { morale: 4, attr: { pre: 0.2, det: 0.1 } }, 'Il mister ride: «Ecco un portiere vero.»'], ['Oggi vorrei giocare fuori', { morale: 3, attr: { tec: 0.15 } }, 'Mezz\'ora da attaccante: tornerà utile anche quello, con i piedi.']] }),
  evR('P', 'rp_guanti', 11, 17, { once: 1, from: 'Il preparatore dei portieri', t: 'I guanti consumati', b: 'I palmi dei tuoi guanti sono lisci come vetro, e oggi due palloni ti sono scappati. Il preparatore ti propone un\'ora in più sulla presa.', def: 1,
    o: [['Mi compro i guanti nuovi e basta', { money: -45, morale: 2 }, 'Belli, rossi. Il pallone però bisogna anche saperlo bloccare.'], ['Resto un\'ora in più, tutte le settimane', { attr: { pre: 0.35 }, cond: -4, fid: 2 }, 'Cento palloni a sera. A fine mese non te ne scappa uno.']] }),
  evR('P', 'rp_papera', 13, 38, { fit: 2, when: c => c.recentLoss && c.playedLast, from: 'Il preparatore dei portieri', t: 'Il gol che non ti fa dormire', b: 'Quel pallone te lo rivedi ogni volta che chiudi gli occhi: era tuo. Un attaccante sbaglia dieci tiri e nessuno se li ricorda, un portiere ne sbaglia uno.', def: 0,
    o: [['Lo riguardiamo insieme al video', { attr: { pos: 0.25, dec: 0.1 }, morale: 2 }, 'Mezzo passo troppo avanti: adesso lo sai, e fa meno paura.'], ['Chiedo scusa alla squadra', { sp: 4, morale: 1 }, '«Ne hai salvati tre, piantala.» Ti senti meno solo.'], ['Non ne voglio parlare', { morale: -4 }, 'Te lo porti in porta anche la domenica dopo.']] }),
  evR('P', 'rp_piedi', 14, 36, { t: 'La costruzione dal basso', b: 'Il mister vuole che l\'azione parta da te: niente rinvii lunghi, palla corta al difensore anche con l\'attaccante addosso.',
    o: [['Ci provo, anche a costo di sbagliare', () => R() < 0.3 ? { attr: { pas: 0.3 }, morale: -2, fid: 2, _r: 'Un passaggio lo regali e per poco non è gol. Il mister applaude lo stesso: «Continua.»' } : { attr: { pas: 0.3 }, fid: 4 }, 'Dopo un mese giochi con i piedi come un difensore in più.'], ['Quando sono pressato la butto via', { fid: -2, attr: { det: 0.05 } }, 'Sicuro, ma non è quello che ti aveva chiesto.']] }),
  evR('P', 'rp_rigori', 15, 40, { fit: 2, when: c => c.matchSoon && c.senior, from: 'Il preparatore dei portieri', t: 'Il foglietto dei rigori', b: 'Ti passa un foglietto con i rigoristi avversari: dove tirano, come prendono la rincorsa.',
    o: [['Lo studio a memoria', { attr: { dec: 0.15, pos: 0.15 }, fid: 1 }, 'Se capita, sai già da che parte andare.'], ['Mi fido dell\'istinto', { attr: { rif: 0.15 } }, 'Gli occhi sulla caviglia di chi tira, e via.']] }),
  evR('P', 'rp_secondo', 19, 36, { once: 1, when: c => c.senior && c.benchRun >= 2, t: 'Il secondo portiere', b: 'Per gli altri la panchina dura venti minuti, per un secondo portiere può durare un anno. Il titolare ti dà una pacca: «So com\'è, l\'ho fatto anch\'io.»',
    o: [['Lo alleno e mi alleno: siamo in due', { sp: 4, fid: 3, attr: { rif: 0.15 } }, 'Lo staff se n\'è accorto. Quando toccherà a te sarai pronto.'], ['Voglio giocare: cerco un\'altra squadra', { offers: 1, fid: -5 }, 'La società ascolterà le offerte.']] }),
  /* ——— difensori ——— */
  evR('D', 'rd_grande', 9, 15, { t: 'L\'attaccante alto il doppio', b: 'Sabato marchi il capocannoniere del girone: due anni sembrano dieci, ha già i baffi. Il mister ti chiede se te la senti.', from: c => 'Mister ' + c.coach,
    o: [['Gli sto appiccicato', { attr: { mar: 0.3, det: 0.1 }, morale: 2 }, 'Non tocca quasi palla. Alla fine ti stringe la mano.'], ['Lo anticipo, sul fisico perdo', { attr: { pos: 0.3 } }, 'Arrivi sempre un attimo prima: è così che si marca chi è più grosso.'], ['Preferirei un altro', { fid: -3, morale: -1 }, 'Il mister cambia marcatura. E prende nota.']] }),
  evR('D', 'rd_linea', 12, 30, { t: 'Il fuorigioco che non sale', b: 'In settimana avete provato la linea alta. Uno di voi resta sempre un passo indietro, e quello sei tu.', def: 1,
    o: [['Chiedo di rifarlo a fine allenamento', { attr: { pos: 0.3 }, fid: 2, cond: -3 }, 'Dopo la ventesima volta la linea sale tutta insieme.'], ['Mi metto d\'accordo con il centrale: comanda lui', { sp: 3, attr: { dec: 0.15 } }, 'Un urlo, e si sale. Semplice.']] }),
  evR('D', 'rd_imposta', 14, 35, { t: 'Palla al piede dalla difesa', b: '«Hai spazio, esci palla al piede!» Il mister vuole un difensore che imposti, tu fin qui hai sempre passato al più vicino.',
    o: [['Esco e cerco la verticale', () => R() < 0.3 ? { attr: { pas: 0.25 }, morale: -2, _r: 'Una palla persa e un contropiede: capita a chi ci prova. La volta dopo riesce.' } : { attr: { pas: 0.25, tec: 0.1 }, fid: 3 }, 'Superi la prima linea e si apre il campo.'], ['Io difendo, a impostare ci pensano gli altri', { attr: { con: 0.2 }, fid: -1 }, 'Un difensore vecchio stampo. A qualcuno piacciono ancora.']] }),
  evR('D', 'rd_giallo', 17, 38, { fit: 2, when: c => c.senior && c.matchSoon, t: 'Un\'ala che ti punta sempre', b: 'Domenica dalla tua parte c\'è un\'ala velocissima, che cerca il fallo e il cartellino. Come la prendi?',
    o: [['Gli lascio due metri e lo porto sull\'esterno', { attr: { pos: 0.2, dec: 0.1 } }, 'Cross tanti, pericoli pochi.'], ['Al primo pallone gli faccio sentire che ci sono', { hot: 1, attr: { con: 0.2 }, morale: 2 }, 'Regolare, ma duro. L\'arbitro ti tiene d\'occhio.']] }),
  evR('D', 'rd_testa', 20, 37, { once: 1, when: c => c.senior, t: 'Sali sui calci d\'angolo', b: 'Il mister vuole che sui corner tu vada a saltare in area avversaria. «Con quella testa due gol l\'anno li fai.»',
    o: [['Ci lavoro con chi li batte', { attr: { for: 0.15, tir: 0.2 }, sp: 2 }, 'Primo palo, blocco, stacco. Provato cento volte.'], ['Resto dietro: preferisco non prendere il contropiede', { attr: { pos: 0.1 } }, 'Qualcuno deve pur restare.']] }),
  /* ——— centrocampisti ——— */
  evR('C', 'rc_testa', 9, 15, { t: 'Testa alta', b: 'Il mister ti ferma: «Quando ricevi guardi il pallone. Io voglio che tu sappia già dove sono gli altri.»',
    o: [['Mi giro prima di ricevere, sempre', { attr: { dec: 0.3 }, fid: 2 }, 'I primi giorni perdi qualche pallone. Poi sembra di avere più tempo degli altri.'], ['Se guardo in giro sbaglio lo stop', { attr: { tec: 0.15 } }, 'Un passo alla volta: prima lo stop, poi il resto.']] }),
  evR('C', 'rc_mezzo', 12, 34, { when: c => c.playedLast, t: 'Il lavoro che non si vede', b: 'Hai corso più di tutti e chiuso ogni buco, ma sul gruppo della squadra si parla solo di chi ha segnato.',
    o: [['Va bene così: il mister lo sa', { fid: 3, attr: { res: 0.15 } }, 'Il mister, in spogliatoio, fa il tuo nome per primo.'], ['La prossima volta tiro anch\'io', { attr: { tir: 0.2 }, fid: -1 }, 'Due conclusioni da fuori: una finisce sull\'incrocio.']] }),
  evR('C', 'rc_tempi', 15, 33, { t: 'I tempi della squadra', b: 'Il mister ti dà un compito preciso: quando la partita si agita, devi essere tu a rallentarla.',
    o: [['Chiamo palla e decido io', { attr: { dec: 0.2, pas: 0.2 }, fid: 2 }, 'Due tocchi, uno sguardo, e tutti respirano.'], ['Io so solo correre', { attr: { res: 0.25 } }, 'Anche correre è un modo di aiutare.']] }),
  evR('C', 'rc_piazzati', 16, 36, { when: c => c.senior, t: 'Chi batte le punizioni?', b: 'Siete in due a voler battere punizioni e angoli. Il mister: «Mettetevi d\'accordo voi.»', def: 1,
    o: [['Le decidiamo a gara, dopo l\'allenamento', () => R() < 0.55 ? { attr: { tir: 0.2, pas: 0.15 }, morale: 4, _r: 'Sette su dieci all\'incrocio: le batti tu.' } : { attr: { tir: 0.2 }, morale: -1, _r: 'Perdi di uno. Le batte lui, ma gli angoli te li lascia.' }, ''], ['A destra lui, a sinistra io', { sp: 3, attr: { pas: 0.15 } }, 'Due piedi diversi: agli avversari danno più fastidio così.']] }),
  evR('C', 'rc_gambe', 31, 39, { once: 1, when: c => c.senior, from: 'Preparatore atletico', t: 'Correre meno, correre meglio', b: 'I dati dicono che fai un chilometro in meno di tre anni fa. Il preparatore non è preoccupato: «Basta partire un attimo prima degli altri.»',
    o: [['Imparo a leggere prima l\'azione', { attr: { pos: 0.25, dec: 0.2 } }, 'I ragazzi corrono, tu ci sei già.'], ['Voglio tornare quello di prima', () => R() < 0.3 ? { inj: 2, _r: 'Il polpaccio dice basta: due settimane fermo.' } : { attr: { res: 0.2 }, cond: -8 }, 'Fatica doppia, ma il fiato c\'è ancora.']] }),
  /* ——— attaccanti ——— */
  evR('A', 'ra_passala', 7, 13, { t: '«Passala ogni tanto!»', b: 'Hai saltato tre avversari e tirato fuori. Il tuo compagno, solo davanti alla porta, ha ancora le braccia aperte.', def: 0,
    o: [['La prossima gliela passo', { sp: 4, attr: { pas: 0.2 } }, 'Gol suo, ma viene ad abbracciare te.'], ['Un attaccante deve tirare', { attr: { dri: 0.2, tir: 0.1 }, sp: -3 }, 'Fai gol anche così. Ma qualcuno non te la passa più.']] }),
  evR('A', 'ra_digiuno', 14, 38, { fit: 2, when: c => c.playedLast && !c.lastGoal && c.form > 0 && c.form < 6.3, t: 'Il gol non arriva', b: 'Sono settimane che non segni, e la porta sembra sempre più piccola. Un attaccante vive di quello.', def: 1,
    o: [['Resto a calciare fino a che spengono le luci', { attr: { tir: 0.3 }, cond: -5 }, 'Cinquanta tiri a sera. Prima o poi uno entra di prepotenza.'], ['Gioco per la squadra, il gol verrà', { sp: 4, attr: { pas: 0.15 }, morale: 2 }, 'Un assist, poi un altro. La testa si libera.'], ['Ci penso notte e giorno', { morale: -4 }, 'E più ci pensi, meno entra.']] }),
  evR('A', 'ra_esulta', 11, 24, { once: 1, when: c => c.lastGoal, from: 'Spogliatoio', t: 'La tua esultanza', b: 'Dopo il gol non sapevi cosa fare e hai corso a caso. Adesso i compagni vogliono che tu abbia un\'esultanza tutta tua.',
    o: [['La inventiamo tutti insieme', { sp: 4, morale: 3 }, 'Ridicola, ma ormai è la vostra.'], ['Indico chi mi ha dato la palla', { sp: 5 }, 'Quello che ti ha fatto l\'assist non lo dimentica.']] }),
  evR('A', 'ra_spalle', 15, 35, { t: 'Spalle alla porta', b: 'Il mister vuole che tu tenga palla e faccia salire la squadra. Il difensore ti morde le caviglie tutta la partita.',
    o: [['Lavoro sul fisico e sulla sponda', { attr: { for: 0.25, tec: 0.1 }, fid: 2 }, 'Adesso, quando la palla arriva a te, la squadra si alza.'], ['Io attacco la profondità', { attr: { vel: 0.15, pos: 0.15 }, fid: -1 }, 'Ognuno ha il suo modo: lui sbuffa, ma ti lancia.']] }),
  evR('A', 'ra_rigore', 16, 38, { fit: 2, when: c => c.senior && c.matchSoon, t: 'Il rigorista', b: 'L\'ultimo rigore l\'avete sbagliato. Il mister guarda il gruppo: «Il prossimo chi lo tira?»', def: 1,
    o: [['Io', () => R() < 0.7 ? { morale: 5, rep: 1, attr: { tir: 0.15, det: 0.15 }, _r: 'In allenamento ne segni nove su dieci. Il dischetto è tuo.' } : { morale: -2, attr: { det: 0.2 }, _r: 'Ne sbagli tre di fila davanti a tutti. Il mister: «Ne riparliamo.» Ma ha visto che non ti sei nascosto.' }, ''], ['Chi se la sente quel giorno', { sp: 2 }, 'Decidete così. Nessuno ti ha guardato male.']] }),
  /* ——— le età ——— */
  evB('eb_motorino', 14, 16, { from: 'Papà', t: 'Il motorino', b: 'Metà dei tuoi amici ha il motorino. Papà scuote la testa: «E se ti fai male? Con il calcio come la mettiamo?»', def: 1,
    o: [['Insisto finché cede', () => R() < 0.4 ? { morale: 6, _r: 'Cede: usato, casco buono e mille raccomandazioni.' } : { morale: -3, _r: 'Discussione lunga, risposta corta: no.' }, ''], ['Va bene la bici', { attr: { res: 0.15 } }, 'Gambe buone, e niente benzina.']] }),
  evB('eb_smettono', 14, 16, { from: 'Spogliatoio', when: c => c.youth && c.hasClub && c.inSeason, t: 'Tre di voi smettono', b: 'Uno per lo studio, uno perché non gioca, uno perché il sabato vuole uscire. In spogliatoio tre armadietti vuoti, e ti chiedi se ne vale la pena.',
    o: [['Io vado avanti', { attr: { det: 0.3 }, morale: 2 }, 'Il giorno dopo sei il primo ad arrivare.'], ['Provo a convincerne almeno uno', () => R() < 0.4 ? { sp: 5, morale: 3, _r: 'Torna. «Ma solo perché rompi.»' } : { sp: 2, _r: 'Ti ringrazia, ma ha deciso. Vi vedrete comunque.' }, '']] }),
  evB('eb_grandi', 15, 17, { fit: 1, when: c => c.youth && c.hasClub && c.inSeason && c.form >= 6.5, from: c => 'Mister ' + c.coach, t: 'Allenarsi con i grandi', b: 'Giovedì la prima squadra ha bisogno di uno per la partitella, e il mister ha fatto il tuo nome. Uomini veri, con la barba e le mani sui fianchi.',
    o: [['Gioco come so, senza paura', () => R() < 0.6 ? { fid: 4, morale: 6, attr: { dec: 0.2 }, _r: 'Un tunnel al capitano. Silenzio, poi una risata: «Questo ragazzino non ha rispetto. Bravo.»' } : { fid: 1, attr: { for: 0.2 }, _r: 'Ti spostano come un ombrellone, ma non hai mai mollato una palla.' }, ''], ['Due tocchi e non mi faccio notare', { fid: 1, morale: 1 }, 'Nessun errore, e nessuno si ricorda di te.']] }),
  evB('eb_futuro', 17, 19, { from: 'Papà', when: c => c.hasClub, t: 'E dopo la scuola?', b: 'Papà lo dice con calma: «Io ci credo quanto te. Ma se il calcio non basta, un\'idea ce l\'hai?»', def: 0,
    o: [['Continuo a studiare, in parallelo', { morale: 1, attr: { dec: 0.2 }, cond: -2 }, 'Più fatica adesso, meno paura dopo.'], ['Penso solo al calcio', { attr: { det: 0.3 }, morale: 1 }, 'Annuisce. Un po\' preoccupato, un po\' fiero.']] }),
  evB('eb_lavoro7', 23, 34, { once: 2, fit: 1, when: c => c.senior && c.tier >= 5 && c.inSeason, from: 'Il tuo capo', t: 'Il turno di sabato', b: '«Sabato mi servi, siamo in due.» Domenica si gioca, e tu fra i dilettanti devi far quadrare tutto.', def: 0,
    o: [['Faccio il turno, domenica stringo i denti', { money: 90, cond: -7 }, 'In piedi otto ore, poi novanta minuti. Le gambe presentano il conto.'], ['Cambio turno con un collega', { cond: 1, morale: 1, money: -20 }, 'Gli devi una birra e un lunedì.']] }),
  evB('eb_giovane', 30, 40, { from: (c, d) => 'Spogliatoio', when: c => c.senior && c.hasClub && c.inSeason, t: 'Quello che guardavi tu, adesso guarda te', b: 'Un ragazzo di diciott\'anni ti chiede come fai a dormire la notte prima delle partite. Una volta lo chiedevi tu.',
    o: [['Gli dico la verità: non dormo nemmeno io', { sp: 5, morale: 3 }, 'Ride, e si vede che è più leggero.'], ['Gli insegno la mia routine', { sp: 3, attr: { dec: 0.1 } }, 'Da quel giorno arrivate al campo insieme.']] }),
  evB('eb_mattina', 32, 41, { from: 'Il tuo corpo', when: c => c.senior && c.hasClub && c.inSeason, t: 'La mattina dopo la partita', b: 'Per scendere le scale ti tieni al corrimano. A vent\'anni il giorno dopo giocavi a calcetto.', def: 0,
    o: [['Piscina, ghiaccio e a letto presto', { cond: 6, money: -40 }, 'Il martedì sei quasi nuovo.'], ['Chiedo al mister un lavoro su misura', { fid: 1, cond: 4 }, 'Un allenamento in meno, una partita in più.'], ['Mi alleno come gli altri', { cond: -7, attr: { det: 0.15 } }, 'Orgoglio intatto, schiena un po\' meno.']] })
);
