/* V.0.75.0 — La vita di ogni attività (fase B dello studio STUDIO-ATTIVITA.md).
   Ogni tipo ha i suoi imprevisti e le sue decisioni, con memoria: non si ripetono per tre stagioni e alcuni hanno un
   seguito (il bar diventato sede dei tifosi prima o poi vede una rissa dopo il derby; la recensione del critico può
   portare a parlare di una stella; le slot machine fanno protestare il quartiere). */

// ogni voce: t titolo, b testo, o opzioni [etichetta, effetti]; req = serve un ricordo; mem = lascia un ricordo
// effetti: c costo (una tantum, in quota del capitale se < 1), tr rendimento, rep reputazione, v valore, txt risultato
const BZB = {
  bar: [
    { k: 'tv', t: 'Le partite in tv', b: 'Si rinnova l\'abbonamento alle partite per il locale: 2.400 € per la stagione. Senza, la domenica il bar è vuoto.', o: [['Rinnoviamo', { c: 2400, tr: 0.03, txt: 'Domenica pomeriggio tutto esaurito, birre e urla davanti al maxischermo.' }], ['Facciamo a meno', { tr: -0.02, txt: 'I clienti della domenica vanno al bar di fronte.' }]] },
    { k: 'ape', t: 'L\'aperitivo', b: 'Il barista propone l\'aperitivo con il buffet dalle sei alle nove. Servono 800 € tra banco frigo e stuzzichini.', o: [['Proviamo', { c: 800, tr: 0.03, mem: 'ape', txt: 'Dopo un mese l\'aperitivo è il momento migliore della giornata.' }], ['No, restiamo un bar da caffè', { txt: 'Va bene così, la mattina rende.' }]] },
    { k: 'tif', t: 'La sede dei tifosi', b: 'Il club dei tifosi della squadra della città vuole fare del bar la sua sede: sciarpe alle pareti, riunioni il giovedì, ritrovo prima delle partite.', o: [['Benvenuti', { tr: 0.04, mem: 'tif', txt: 'Il giovedì sera il bar è pieno di sciarpe. Gli incassi ringraziano.' }], ['Preferisco restare neutrale', { txt: 'Nessun colore alle pareti: tutti i tifosi sono clienti.' }]] },
    { k: 'rissa', req: 'tif', t: 'Rissa dopo il derby', b: 'Dopo il derby i tifosi avversari si presentano davanti al bar: volano sedie, una vetrina va in frantumi. La questura chiede spiegazioni.', o: [['Paghiamo i danni e teniamo la sede', { c: 1800, tr: -0.01, txt: 'Vetrina nuova. La sede resta, con un po\' di attenzione in più nei giorni caldi.' }], ['Chiudiamo la sede dei tifosi', { tr: -0.03, txt: 'Il bar torna tranquillo, ma i giovedì sera si svuotano.' }]] },
    { k: 'slot', t: 'Le slot machine', b: 'Un concessionario propone di installare tre slot machine: una percentuale sicura ogni mese.', o: [['Va bene', { tr: 0.04, mem: 'slot', txt: 'Le macchinette suonano tutto il giorno, e rendono.' }], ['Non nel mio bar', { rep: 1, txt: 'Niente slot. Qualcuno nel quartiere lo nota, e apprezza.' }]] },
    { k: 'slot2', req: 'slot', t: 'Il quartiere protesta', b: 'Il comitato di quartiere e il parroco puntano il dito contro le slot del tuo bar. Il giornale locale ci fa un articolo.', o: [['Le tolgo', { tr: -0.03, rep: 1, txt: 'Via le slot. Il giornale ne prende atto.' }], ['Restano: è tutto in regola', { rep: -2, txt: 'Restano. Il tuo nome sul giornale non fa una bella figura.' }]] },
    { k: 'bar', t: 'Il barista se ne va?', b: 'Il barista più bravo, quello che conosce tutti per nome, pensa di aprire un locale tutto suo.', o: [['Gli alzo lo stipendio', { c: 0.02, txt: 'Resta. «Qui sono a casa.»' }], ['In bocca al lupo', { tr: -0.03, txt: 'Se ne va, e una parte dei clienti lo segue.' }]] }
  ],
  rist: [
    { k: 'crit', t: 'Un critico in sala', b: 'Lo chef è sicuro: al tavolo sette c\'è un critico gastronomico che ha prenotato sotto falso nome.', o: [['Menu degustazione e il meglio della cantina', { c: 300, roll: [0.6, { tr: 0.05, mem: 'stella', txt: 'Recensione entusiasta: le prenotazioni volano.' }, { tr: -0.01, txt: 'Recensione tiepida: «ambizioso, ma non ancora maturo».' }] }], ['Lo trattiamo come tutti', { txt: 'Una recensione onesta, senza infamia e senza lode.' }]] },
    { k: 'stella', req: 'stella', t: 'Si parla di una stella', b: 'Dopo la recensione, nell\'ambiente si dice che il ristorante possa ricevere una stella. Serve rifare la cucina: 15.000 €.', o: [['Investiamo', { c: 15000, tr: 0.06, v: 10000, txt: 'Cucina nuova. La stella arriva l\'anno dopo: il ristorante diventa una meta.' }], ['Non ci interessa', { txt: 'Restiamo una buona trattoria: i clienti di sempre sono contenti.' }]] },
    { k: 'menu', t: 'Il nuovo menu', b: 'Lo chef vuole cambiare il menu: tradizione del territorio o una cucina più creativa?', o: [['Territorio', { tr: 0.02, txt: 'Piatti della nonna e prodotti locali: i clienti abituali applaudono.' }], ['Creativa', { roll: [0.5, { tr: 0.05, txt: 'Funziona: arrivano clienti nuovi e i social ne parlano.' }, { tr: -0.03, txt: 'Non funziona: i clienti di sempre non si ritrovano.' }] }]] },
    { k: 'cena', t: 'La cena della squadra', b: 'La squadra della città vuole fare da te la cena di Natale: quaranta coperti, con lo sconto.', o: [['Volentieri, con lo sconto', { c: 600, tr: 0.02, rep: 1, txt: 'Foto dei giocatori sui social del ristorante: pubblicità gratis.' }], ['A prezzo pieno', { txt: 'Vanno da un\'altra parte.' }]] },
    { k: 'att', t: 'Le recensioni sui tempi d\'attesa', b: 'Online fioccano recensioni negative: «si aspetta un\'ora per un primo».', o: [['Un cameriere in più', { c: 0.03, tr: 0.02, txt: 'I tempi si accorciano, le recensioni migliorano.' }], ['Pazienza, chi vuole aspetta', { tr: -0.02, txt: 'Qualche tavolo vuoto in più nei weekend.' }]] },
    { k: 'del', t: 'Le consegne a domicilio', b: 'Le app di consegna propongono di mettere il ristorante in vetrina: commissioni alte, ma tanti ordini.', o: [['Entriamo', { tr: 0.02, txt: 'Il motorino dei rider davanti alla porta ogni sera.' }], ['No, si mangia qui', { txt: 'Resti un ristorante da sedersi.' }]] }
  ],
  neg: [
    { k: 'maglie', t: 'Le maglie del club', b: 'Il club della città cerca rivenditori ufficiali delle sue maglie e del merchandising. La licenza costa 5.000 €.', o: [['La prendo', { c: 5000, tr: 0.05, mem: 'maglie', txt: 'Le maglie in vetrina: prima delle partite c\'è la fila.' }], ['Troppo cara', { txt: 'Le maglie le venderà qualcun altro.' }]] },
    { k: 'catena', t: 'Arriva la catena', b: 'Una grande catena di articoli sportivi apre a duecento metri. Prezzi bassi e parcheggio.', o: [['Guerra dei prezzi', { c: 0.03, tr: -0.01, txt: 'Margini più bassi, ma i clienti restano.' }], ['Ci specializziamo: running e calcio', { tr: 0.02, txt: 'Consulenza e prodotti che la catena non ha: chi corre sul serio viene da te.' }]] },
    { k: 'sponsor', t: 'Lo sponsor tecnico della squadra del paese', b: 'La squadra del paese ti chiede di fare lo sponsor tecnico: divise scontate in cambio del logo sulle maglie.', o: [['D\'accordo', { c: 2000, tr: 0.03, rep: 1, txt: 'Il tuo logo sulle maglie: tutti i genitori dei ragazzi comprano da te.' }], ['Non posso', { txt: 'Va bene così.' }]] },
    { k: 'furto', t: 'Furto di notte', b: 'Di notte qualcuno ha forzato la serranda: sparite scarpe e magliette per migliaia di euro.', o: [['Allarme e telecamere', { c: 1800, tr: 0.01, txt: 'Non succederà più. L\'assicurazione rimborsa una parte.' }], ['Ci pensa l\'assicurazione', { c: 900, txt: 'Rimborso parziale, e la franchigia la paghi tu.' }]] },
    { k: 'firme', t: 'Il pomeriggio di autografi', b: 'Un ex giocatore famoso della città propone un pomeriggio di autografi in negozio. Chiede un gettone di 1.500 €.', o: [['Organizziamolo', { c: 1500, tr: 0.02, txt: 'Fila fuori dal negozio fino a sera.' }], ['No', { txt: 'Sarà per un\'altra volta.' }]] },
    { k: 'maglie2', req: 'maglie', t: 'La maglia nuova va a ruba', b: 'Esce la maglia della nuova stagione e va a ruba: il fornitore propone una scorta doppia, da pagare subito.', o: [['Scorta doppia', { c: 3000, roll: [0.7, { tr: 0.04, txt: 'Tutte vendute entro Natale.' }, { tr: -0.02, txt: 'La squadra va male e metà delle maglie resta in magazzino.' }] }], ['La quantità di sempre', { txt: 'Esaurite in un mese, e qualcuno resta senza.' }]] }
  ],
  palestra: [
    { k: 'gen', t: 'Gennaio, tutti in forma', b: 'Dopo le feste tutti vogliono rimettersi in forma: una promozione per i nuovi iscritti?', o: [['Promo di gennaio', { c: 600, tr: 0.03, txt: 'Cinquanta iscritti nuovi. Metà resteranno fino all\'estate.' }], ['Prezzi pieni', { txt: 'Gennaio è pieno lo stesso.' }]] },
    { k: 'pt', t: 'Il personal trainer famoso', b: 'Un personal trainer con migliaia di follower vuole lavorare da te, a percentuale.', o: [['Benvenuto', { tr: 0.03, txt: 'I suoi clienti diventano i tuoi clienti.' }], ['No, abbiamo i nostri istruttori', { txt: 'I tuoi istruttori apprezzano.' }]] },
    { k: 'mac', t: 'Macchinari nuovi', b: 'I macchinari hanno dieci anni e si vede. Rinnovare la sala pesi costa 12.000 €.', o: [['Rinnoviamo', { c: 12000, tr: 0.04, v: 6000, txt: 'Sala nuova, foto sui social, iscrizioni in aumento.' }], ['Tiriamo avanti', { tr: -0.02, txt: 'Qualche iscritto passa alla palestra nuova.' }]] },
    { k: 'anz', t: 'I corsi per gli anziani', b: 'Il Comune propone una convenzione: corsi di ginnastica dolce per gli anziani del quartiere, la mattina, quando la palestra è vuota.', o: [['Ci sto', { tr: 0.02, rep: 1, txt: 'La mattina la palestra si riempie di signore e signori in tuta.' }], ['No', { txt: 'Va bene così.' }]] },
    { k: 'squad', t: 'La squadra si allena da te', b: 'La squadra di calcio della città chiede di usare la palestra per i lavori di forza, a prezzo di favore.', o: [['Volentieri', { tr: 0.01, rep: 1, txt: 'I giocatori in palestra sono la migliore pubblicità.' }], ['A prezzo pieno o niente', { txt: 'Vanno da un\'altra parte.' }]] }
  ],
  bnb: [
    { k: 'trasf', t: 'I tifosi in trasferta', b: 'Domenica arrivano duemila tifosi per la partita: tutte le camere della città sono prenotate. Alzare i prezzi?', o: [['Prezzi da grande evento', { tr: 0.02, txt: 'Tutto esaurito al doppio del prezzo.' }], ['Prezzi normali', { rep: 1, txt: 'Recensioni entusiaste: «onesti anche nel weekend della partita».' }]] },
    { k: 'rec', t: 'La recensione cattiva', b: 'Un ospite lascia una recensione feroce per una doccia fredda. È in cima alla pagina.', o: [['Rispondo con garbo e offro uno sconto', { c: 100, txt: 'La risposta piace più della recensione.' }], ['Rispondo per le rime', { tr: -0.02, txt: 'La polemica fa il giro dei social, e non in bene.' }]] },
    { k: 'ev', t: 'Il concerto in città', b: 'Un grande concerto allo stadio: le prenotazioni arrivano da tutta Italia.', o: [['Due notti minimo', { tr: 0.02, txt: 'Weekend esaurito.' }], ['Come sempre', { txt: 'Esaurito lo stesso, con un po\' di cambi letto in più.' }]] },
    { k: 'norme', t: 'Le nuove norme', b: 'Il Comune introduce il codice identificativo e i controlli antincendio per gli affitti brevi: 1.200 € di adeguamenti.', o: [['Mi metto in regola', { c: 1200, txt: 'Tutto in regola.' }], ['Rimando', { roll: [0.5, { txt: 'Per ora nessun controllo.' }, { c: 3000, txt: 'Controllo e multa.' }] }]] },
    { k: 'vip', t: 'Un ospite famoso', b: 'Prenota un calciatore famoso, in incognito. La sua compagna chiede la massima discrezione.', o: [['Discrezione assoluta', { tr: 0.01, txt: 'Lascia una recensione a cinque stelle, firmata solo con le iniziali.' }], ['Una foto per i social?', { roll: [0.5, { tr: 0.03, txt: 'Acconsente: la foto fa il giro del web.' }, { tr: -0.01, txt: 'Rifiuta e se ne va infastidito.' }] }]] }
  ],
  appart: [
    { k: 'stud', t: 'Studenti o famiglia?', b: 'Si libera l\'appartamento. Ci sono due richieste: quattro studenti universitari (affitto più alto) o una famiglia con due bambini (più tranquilla).', o: [['Gli studenti', { tr: 0.02, mem: 'stud', txt: 'Affitto più alto, e qualche festa di troppo.' }], ['La famiglia', { tr: 0.005, txt: 'Inquilini tranquilli, pagano puntuali.' }]] },
    { k: 'stud2', req: 'stud', t: 'I vicini si lamentano', b: 'Gli altri condomini si lamentano delle feste degli studenti. L\'amministratore ti scrive.', o: [['Parlo con i ragazzi', { txt: 'Promettono di fare i bravi. Per un po\'.' }], ['Non rinnovo il contratto', { tr: -0.01, txt: 'A fine anno se ne vanno.' }]] },
    { k: 'breve', t: 'L\'affitto breve', b: 'Un agente ti propone di passare all\'affitto breve per i turisti: rende di più, ma serve arredare.', o: [['Si passa al breve', { c: 6000, tr: 0.03, txt: 'Turisti tutto l\'anno: rende di più, ma è un lavoro.' }], ['Resto con il contratto lungo', { txt: 'Meno pensieri.' }]] },
    { k: 'cond', t: 'Lavori in condominio', b: 'L\'assemblea di condominio ha votato il rifacimento della facciata: la tua quota è di 7.000 €.', o: [['Pago', { c: 7000, v: 5000, txt: 'Facciata nuova: l\'appartamento vale di più.' }], ['Chiedo di rateizzare', { c: 7000, txt: 'Rate per due anni: si paga lo stesso.' }]] }
  ]
};
function bzbPick(a) { const L = BZB[a.k]; if (!L) return null; a.mem = a.mem || {}; a.seen = a.seen || {};
  const ok = L.filter(e => (!e.req || a.mem[e.req]) && (a.seen[e.k] == null || S.season - a.seen[e.k] >= 3)); return ok.length ? pick(ok) : null; }
function bzbApply(a, f) {
  if (f.roll) f = R() < f.roll[0] ? f.roll[1] : f.roll[2];
  const out = [], q = a.soc ? a.soc.q : 0;
  if (f.c) { const c = f.c < 1 ? Math.round(a.cap * f.c) : f.c, mine = Math.round(c * (1 - q)); S.player.money -= mine; out.push('spendi ' + eur(mine)); }
  if (f.tr) { a.tr += f.tr; out.push(f.tr > 0 ? 'incassi in crescita' : 'incassi in calo'); }
  if (f.v) { a.val += f.v; a.cap += f.v; }
  if (f.rep && S.mode === 'exec' && S.exec) S.exec.rep = clamp(S.exec.rep + f.rep, 0, 100); else if (f.rep && S.player) S.player.rep = clamp((S.player.rep || 0) + f.rep, 0, 100);
  if (f.rep) out.push('reputazione ' + (f.rep > 0 ? '+' : '') + f.rep);
  if (f.mem) a.mem[f.mem] = S.season;
  if (a.ges === 'pa' && V().partner && f.tr) V().partner.v = clamp(V().partner.v + (f.tr > 0 ? 2 : -2), 0, 100);
  if (a.soc && f.tr) bzRel(a.soc, f.tr > 0 ? 1 : -1);
  return (f.txt || '') + (out.length ? ' (' + out.join(', ') + ')' : '');
}
EVENTS.push({ k: 'bzb', from: (c, d) => { const a = bzFind(d.id); return a ? bzFrom(a) : 'Attività'; }, when: () => false, def: 1,
  t: (c, d) => { const a = bzFind(d.id), e = a && (BZB[a.k] || []).find(z => z.k === d.ek); return e ? e.t + ' · ' + d.n : d.n; },
  b: (c, d) => { const a = bzFind(d.id), e = a && (BZB[a.k] || []).find(z => z.k === d.ek); return e ? e.b : ''; },
  o: [0, 1].map(i => [(c, d) => { const a = bzFind(d.id), e = a && (BZB[a.k] || []).find(z => z.k === d.ek); return e && e.o[i] ? e.o[i][0] : '—'; },
    (c, m) => { const a = bzFind(m.data.id), e = a && (BZB[a.k] || []).find(z => z.k === m.data.ek); if (!a || !e || !e.o[i]) return { _r: '' }; return { _r: bzbApply(a, e.o[i][1]) }; }]) });
// al posto dei «guai» generici, la vita vera di ogni attività (la scuola calcio ha già la sua)
{ const _bs = bzSpawn; bzSpawn = function (k, a, extra) { if (a && a.k !== 'scuola' && (k === 'bz_guai' && R() < 0.7 || k === 'bz_allarga' && !a.soc)) { const e = bzbPick(a); if (e) { a.seen[e.k] = S.season; return _bs.call(this, 'bzb', a, { ek: e.k }); } } return _bs.apply(this, arguments); }; }
// le cose della vita di un'attività arrivano un po' più spesso dei guai di prima
{ const _iw = invWeek; invWeek = function () { const r = _iw.apply(this, arguments); try { const I = S.inv; if (I && I.att.length && !vitaOpen() && R() < 0.045) { const L = I.att.filter(a => a.k !== 'scuola' && BZB[a.k]); if (L.length) { const a = pick(L), e = bzbPick(a); if (e) { a.seen[e.k] = S.season; bzSpawn('bzb', a, { ek: e.k }); } } } } catch (x) { console.error(x); } return r; }; }

/* V.0.75.0 — I collegamenti (fase D): il club della città, la tua fama, il fisco */
// la squadra della città: le maglie in negozio e la sede dei tifosi al bar vanno con i risultati
function bzCityClub(city) { const L = itc().filter(c => c.city === city && c.parent == null); return L.length ? L.sort((a, b) => a.tier - b.tier)[0] : null; }
function bzLinkWeek() {
  const I = S.inv; if (!I || !I.att.length || S.week % 4 !== 0) return; const mine = typeof myClubNow === 'function' ? myClubNow() : null;
  I.att.forEach(a => { if (a.k === 'scuola') return; const c = bzCityClub(a.city); if (!c) return; let d = 0;
    if ((a.mem && (a.mem.tif || a.mem.maglie)) && typeof compOfClub === 'function') { const cm = compOfClub(c.id), tb = cm && cm.table && sortedTable(cm), pos = tb ? tb.findIndex(r => r.id === c.id) + 1 : 0, n = tb ? tb.length : 18;
      if (pos) d += pos <= n / 3 ? 0.006 : pos > n * 2 / 3 ? -0.006 : 0; }
    // se giochi o alleni nella squadra della città, il tuo nome porta clienti
    if (mine != null && (mine === c.id || (club(mine) && club(mine).parent === c.id)) && (a.k === 'bar' || a.k === 'neg' || a.k === 'rist')) d += 0.004;
    a.tr = clamp(a.tr + d, -0.12, 0.25); });
}
// il fisco: una volta l'anno, la dichiarazione
EVENTS.push({ k: 'bz_fisco', from: 'Commercialista', when: () => false, t: 'La dichiarazione dei redditi', def: 0,
  b: (c, d) => `Le tue attività quest'anno hanno reso ${eur(d.utile)}. Le tasse dovute sono circa ${eur(d.tax)}. Il commercialista: «Si può ${d.tier ? '"ottimizzare"' : 'risparmiare qualcosa'}… ma se arriva un controllo sono guai.»`,
  o: [['Pago tutto, in regola', (c, m) => { S.player.money -= m.data.tax; if (typeof webAdd === 'function') webAdd('spesa', { x: m.data.tax, ttl: 'Tasse delle attività' }); return { _r: 'Tutto in regola. Dormi tranquillo.' }; }],
      ['Ottimizziamo', (c, m) => { const pay = Math.round(m.data.tax * 0.4); S.player.money -= pay; INV().evad = (INV().evad || 0) + (m.data.tax - pay); return { _r: `Paghi ${eur(pay)}. Per ora.` }; }]] });
EVENTS.push({ k: 'bz_controllo', from: 'Guardia di Finanza', when: () => false, t: 'Un controllo fiscale', def: 0,
  b: (c, d) => `La Guardia di Finanza controlla i conti delle tue attività. Le cifre non tornano: mancano ${eur(d.ev)} di tasse. Con sanzioni e interessi sono ${eur(d.tot)}.`,
  o: [['Pago e chiudo la faccenda', (c, m) => { S.player.money -= m.data.tot; INV().evad = 0; const rp = S.mode === 'exec' && S.exec ? S.exec : S.player; rp.rep = clamp((rp.rep || 0) - 3, 0, 100); if (typeof webAdd === 'function') webAdd('spesa', { x: m.data.tot, ttl: 'Controllo fiscale' }); addMsg('Stampa', 'Controlli fiscali', `Il giornale locale scrive del controllo fiscale alle attività di ${S.player.nome} ${S.player.cognome}. Non una bella pubblicità.`); return { _r: 'Pagato. Il tuo nome finisce sul giornale locale (reputazione -3).' }; }],
      ['Faccio ricorso', (c, m) => { if (R() < 0.3) { INV().evad = 0; S.player.money -= m.data.ev; return { _r: 'Il ricorso va bene: sanzioni annullate, paghi solo il dovuto.' }; } S.player.money -= Math.round(m.data.tot * 1.3); INV().evad = 0; return { _r: 'Ricorso perso: spese legali comprese, ti costa ancora di più.' }; }]] });
function bzFiscoWeek() {
  const I = S.inv; if (!I || !I.att.length) return;
  if (S.week === 26 && I.fiS !== S.season) { I.fiS = S.season; const utile = I.att.reduce((x, a) => x + Math.max(0, (a.h || []).reduce((p, q) => p + q, 0)) * (1 - (a.soc ? a.soc.q : 0)), 0);
    if (utile > 15000) { const ev = EVENTS.find(e => e.k === 'bz_fisco'); if (ev) spawnEvent(ev, { utile: Math.round(utile), tax: Math.round(utile * 0.24), tier: 1 }); } }
  if (I.evad > 0 && R() < 0.012) { const ev = EVENTS.find(e => e.k === 'bz_controllo'); if (ev) spawnEvent(ev, { ev: Math.round(I.evad), tot: Math.round(I.evad * 1.9) }); I.evad = 0; }
}
{ const _iw2 = invWeek; invWeek = function () { const r = _iw2.apply(this, arguments); try { bzLinkWeek(); bzFiscoWeek(); } catch (x) { console.error(x); } return r; }; }
// le maglie e la sede dei tifosi parlano del club della città, se c'è
{ const ev = EVENTS.find(e => e.k === 'bzb'); if (ev) { const b0 = ev.b, t0 = ev.t; ev.b = (c, d) => { let s = b0(c, d); const a = bzFind(d.id), cl = a && bzCityClub(a.city); if (cl) s = s.replace(/la squadra della città|il club della città|della squadra della città/g, m => m.startsWith('della') ? 'del ' + cl.name : m.startsWith('la') ? 'il ' + cl.name : 'il ' + cl.name).replace('Il club della città', 'Il ' + cl.name).replace('La squadra della città', 'Il ' + cl.name); return s; }; } }
