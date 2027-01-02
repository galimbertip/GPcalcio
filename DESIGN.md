# Novanta — documento di design · GPverse
*(fino alla V.0.51.0 «GP Calcio», titolo provvisorio; repository GPcalcio)*

## Visione
FM fa vivere un solo pezzo di carriera. Qui si vive **una vita intera nel calcio**: si parte bambino nei Piccoli Amici e si arriva in Serie A o si resta in Terza Categoria. Dopo il ritiro c'è la gavetta da allenatore, poi magari l'offerta da DS e un giorno quella da presidente del club dove eri un idolo. Nessun binario: si può smettere a 40 anni o a 17 per sfortuna.

## Pilastri
1. **Un personaggio, più ruoli.** I ruoli sono modalità di gioco diverse. Ci si passa tramite offerte, non da un menu.
2. **Realismo italiano.** Categorie giovanili FIGC, piramide dalla Serie A alla Terza Categoria, patentini con i requisiti veri.
3. **Potenziale nascosto e non fisso.** Lo staff lo stima e basta. Ambiente, minuti giocati e infortuni lo spostano.
4. **Interfaccia alla FM.** Schermate, tabelle, posta, pulsante Continua.

## V.0.1.0 — carriera da calciatore (fatto)
- Creazione: dati personali completi, città, ruolo, età di partenza 5–30, destino (casuale / promettente / fenomeno).
- Giovanili per anno di nascita: Piccoli Amici U6/U7, Primi Calci U8/U9, Pulcini U10/U11, Esordienti U12/U13 (attività di base senza classifica, giocano tutti), Giovanissimi U14/U15, Allievi U16/U17, Primavera/Juniores.
- Piramide di 492 club: Serie A, B, C (3 gironi), D, Eccellenza, Promozione, Prima, Seconda e Terza (4 gironi ciascuna), con promozioni e retrocessioni.
- Crescita settimanale: curva d'età, strutture del club, intensità e focus dell'allenamento, minuti giocati, morale.
- Mercato: osservatori e provini nel giovanile (lontano da casa solo dai 14 anni, con il convitto), offerte di chi ti farebbe giocare, contratti, rinnovi, svincolo, aggregazione in prima squadra dai 16 anni.
- Infortuni, compresi quelli che possono chiudere la carriera (decidi tu). Ritiro volontario in qualunque momento.
- Storico stagioni, trofei, presenze per maglia (servirà per "l'idolo" che diventa presidente).
- Salvataggio automatico ed esportazione/importazione tra dispositivi.

## V.0.2.0 — allenamento del mister, formazione, calendario (fatto)
- Il programma settimanale lo decide il mister, in base al livello della squadra (scuola calcio, attività di base, giovanili dilettanti o professionistiche, dilettanti a due o tre sere, semiprofessionisti, professionisti) e al suo stile (tecnico, atletico, tattico). Le fasi sono stagione, sosta natalizia, vacanze e precampionato.
- Il giocatore sceglie solo la presenza (sempre, ogni tanto salto, ci vado poco), l'impegno (minimo, normale, massimo) e un allenamento extra per conto suo, due volte a settimana (parchetto, tiri contro il muro, palestra, video, lavoro da portiere).
- Fiducia del mister: sale con presenza, impegno e buoni voti e influisce sulle scelte di formazione. Arrivano messaggi quando la fiducia crolla o diventa alta.
- Rosa della squadra generata, formazione titolare e panchina scelte partita per partita. Formati FIGC: 3c3 Piccoli Amici, 5c5 Primi Calci, 7c7 Pulcini, 9c9 Esordienti, poi 11c11 con il modulo del mister. Si vedono la probabile formazione e quella dell'ultima partita.
- Calendario a lungo termine stile FM: vista mensile con sedute, partite, risultati, sosta e precampionato.

## V.0.3.0 — carriera da allenatore (fatto)
- Si inizia dal ritiro (dalla Panoramica) oppure con una nuova partita "Allenatore": età da 18 a 65 anni, passato da calciatore (da "mai giocato" a "ex campione di Serie A") e titolo di studio.
- **Patentini secondo i comunicati FIGC 2026/27:**
  - Corso propedeutico online (38 ore) con test di idoneità: 60 domande, almeno 9 su 15 in ogni blocco, idoneità valida 24 mesi.
  - UEFA C: dai 18 anni; bandi a novembre-dicembre, corso da gennaio.
  - Licenza D: dai 23 anni, serve la UEFA C.
  - UEFA B: dai 23 anni; servono la UEFA C e 6 mesi da allenatore o vice dopo la C. Bando a dicembre-gennaio, corso da marzo. Comprende la Licenza D.
  - UEFA A: servono la UEFA B e 8 mesi da allenatore dopo la B; graduatoria di Coverciano (calciatore 35, allenatore 40, studio 7, qualifiche 10, esame 10).
  - UEFA PRO: dai 30 anni; servono la UEFA A e 8 mesi da allenatore dopo la A.
- **Chi può allenare dove (obbligatorietà dei tecnici FIGC):**
  - Serie A e B: UEFA PRO (vice UEFA A, collaboratori UEFA B).
  - Serie C: UEFA A. Serie D: UEFA B.
  - Dall'Eccellenza alla Seconda Categoria: Licenza D. Terza Categoria: nessun obbligo.
  - Primavera: UEFA A. Allievi e Giovanissimi: UEFA C.
  - Attività di base: un tecnico UEFA C per categoria; i collaboratori non hanno bisogno di licenza.
- **Mercato degli allenatori:** panchine libere con licenza richiesta, prestigio e distanza. Ci si candida fino a tre posti, arrivano offerte spontanee, rinnovi, esoneri e dimissioni. Chi è stato un idolo da calciatore ha la strada più facile. Se il mister viene esonerato, il vice può diventare il traghettatore.
- **Da primo allenatore:** scegli modulo e titolari (con avviso per il fuori ruolo e se manca il portiere) e il programma settimanale di allenamento. Il programma muove forma, intesa e infortuni e fa crescere i giovani. La società fissa un obiettivo e la sua fiducia decide l'esonero.
- Qualità dell'allenatore (tattica, tecnica, fisico, giovani, motivazione, lettura della partita): crescono lavorando e con i corsi.

## V.0.3.1 — calendario personale e crescita (fatto)
- Programma settimanale stile FM con le tendine per ogni giorno, per tutte le settimane della stagione:
  - In ogni giornata ci sono già l'allenamento o la partita del mister, e il giocatore può cambiarli.
  - Le scelte possibili: andare o saltare, allenarsi da solo, aggiungere un extra serale, non andare alla partita.
  - Ogni scelta ha conseguenze su fiducia del mister, stanchezza, infortuni e crescita.
- Il calendario mensile segna le modifiche; cliccando un giorno si apre quella settimana.
- Le abitudini (impegno ed extra abituale) riempiono le settimane non modificate.
- Indice di lavoro: 1 vuol dire fare quello che chiede il mister con impegno normale. A fine stagione sposta il potenziale tra -3 e +2,5, entro pa0-10 e pa0+15.
- Crescita settimanale più legata all'impegno. Nella scheda giocatore ogni attributo mostra quanto è cresciuto dall'inizio della stagione.
- Modalità realistica meno severa alla base: un ragazzo comune che lavora tanto arriva in Promozione o Eccellenza.

## V.0.4.0 — carriera da dirigente (fatto)
- Si inizia dal ritiro da calciatore, dalla carriera da allenatore (pulsante in Lavoro, oppure un'offerta che arriva dopo i 45 anni con buona reputazione) o da una nuova partita "Dirigente".
- **Ruoli:**
  - Osservatore: scegli zona e livello, segnali o scarti i ragazzi; a fine stagione si vede chi avevi visto giusto.
  - Responsabile del settore giovanile: investimenti in strutture, tecnici e osservatori; promozione dei ragazzi.
  - Direttore sportivo: rosa che resta da una stagione all'altra, mercato, budget, ingaggi, allenatore.
  - Direttore tecnico: DS più vivaio.
- **Diploma di Direttore Sportivo (bando FIGC 2026/27):**
  - Coverciano: dal 12 ottobre al 3 dicembre, 144 ore (80 in presenza, 64 online), 40 posti in graduatoria, quota di 5.200 €.
  - Requisito: diploma di scuola superiore, nessun limite di età. La graduatoria considera la carriera da calciatore o allenatore (fino a 35 punti) e il titolo di studio (fino a 7).
  - In alternativa, un corso accreditato con esame a Coverciano (quota di gioco).
- Regole del gioco: il DS nei professionisti deve essere nell'Elenco Speciale dei Direttori Sportivi. Il DT, la cui qualifica FIGC è ad esaurimento, va a chi ha UEFA A o PRO in Serie A, B e C e UEFA B in Serie D.
- **Mercato dei giocatori:**
  - Finestre di luglio-agosto e gennaio; gli svincolati si possono prendere sempre.
  - La stima del valore dipende dalla capacità di valutare il talento; visionare un giocatore la rende più precisa.
  - Offerte con cifra, ingaggio e durata. I cartellini dei dilettanti valgono poco.
  - Si possono fare cessioni, rinnovi e svincoli (con buonuscita), e cambiare allenatore (l'esonero costa metà dell'ingaggio).
- La forza della squadra viene dalla rosa (gli 11 migliori) e dall'allenatore. La fiducia del presidente dipende dai risultati e dal rispetto del monte ingaggi.
- Qualità del dirigente: valutazione del talento, trattativa, gestione economica, rete di contatti, leadership.

## V.0.4.1 — settimana stile FM e squadre reali (fatto)
- **Settimana da calciatore come in FM:**
  - Griglia giorni × sedute: due sedute di squadra decise dal mister, che puoi saltare o sostituire, più la riga "I miei extra".
  - Sotto la griglia ci sono il carico di ogni giorno e la ripartizione di cosa alleni.
  - Puoi salvare i tuoi extra come programma abituale oppure ripristinare il programma del mister.
- **Gli extra cambiano con l'età:**
  - Da bambino: parchetto, muro, altro sport, compiti.
  - Poi arrivano dribbling, tiri e video, e dai 12 anni la corsa.
  - Dai 14 anni: piscina, scatti e allenatore privato (a pagamento). Dai 16: palestra, analisi video e stretching. Dai 18: personal trainer e fisioterapista.
  - Gli extra a pagamento si scalano dai risparmi.
- **Squadre reali di Serie A, B e C 2026/27** con colori sociali veri e nome modificato (es. Milano Rossonera, Torino Granata), con i gironi veri di Serie C. I dilettanti restano generati.

## V.0.5.0 — dilettanti reali, imprevisti e squalifiche (fatto)
- **Club dilettanti reali 2026/27:**
  - Serie D con tutte le 162 squadre vere, divise nei 9 gironi veri da 18 (A–I).
  - Eccellenza diventa 12 gironi da 16; Promozione 8 gironi da 16. I nomi vengono pescati dagli organici reali raccolti (365 club di Eccellenza e 178 di Promozione da 15 regioni).
  - Prima e Seconda Categoria: per ora solo i gironi veronesi (circa 90 club); il resto, e tutta la Terza, resta generato con nomi di città.
  - I nomi dei dilettanti sono quelli veri (le alterazioni stile "gioco senza licenza" restano per A, B e C). Colori generati.
  - I salvataggi vecchi vengono completati alla fine della stagione in corso: i nuovi club entrano e i gironi si rifanno.
- **Imprevisti e scelte (carriera da calciatore):**
  - Circa una situazione ogni 3 settimane in stagione, in Posta, con 2–3 risposte. Esempi: verifica a scuola, festa il giorno della partita, papà in tribuna, rappresentativa, serata prima della partita, procuratore, lite con un compagno, fascia da capitano, interviste, multe, sponsor, tifosi, panchina, combine, provini da svincolato.
  - Le conseguenze toccano fiducia del mister, morale, reputazione, condizione, soldi, attributi, offerte, squalifiche.
  - Se non rispondi entro una settimana vale la risposta di default.
- **Cartellini e squalifiche:**
  - Gialli e rossi a ogni partita giocata (più frequenti per difensori, meno con buone decisioni, di più se ti sei fatto provocare).
  - Somma di ammonizioni: squalifica alla 5ª e poi ogni 4 (giovanili: 4ª e poi ogni 3), con avviso di diffida.
  - Rosso diretto 1–3 giornate, doppio giallo 1. Durante la squalifica non vieni convocato.
- **Fix:** un contratto firmato a stagione finita (mercato estivo) non scade più alla nuova stagione: conta dalla stagione che inizia. Vale anche per i contratti di allenatore, dirigente e i giocatori presi dal DS.

## V.0.5.1 — programma che si ripete, tornei e provini (fatto)
- **Il programma personale si ripete da solo:**
  - Ogni modifica ai giorni liberi e alla riga "I miei extra" diventa il programma abituale delle settimane successive.
  - Le sedute e le partite del mister hanno sempre la precedenza: se un tuo giorno libero diventa giorno di allenamento, vale l'allenamento.
  - Saltare una seduta del mister vale solo per quella settimana.
  - Un programma per la stagione e uno per vacanze e sosta. Pulsanti: annulla le modifiche della settimana, azzera il programma abituale.
- **Tornei di fine stagione (fino ai Giovanissimi):** a fine campionato la squadra gioca un torneo a 4 squadre, con 3 partite nelle settimane 37–39, spesso contro società più forti. Ci sono la classifica in Competizione e il resoconto finale. Chi gioca bene può ricevere un'offerta dagli osservatori presenti.
- **Provini (6–15 anni):** tra fine stagione e agosto le società più forti invitano ai provini (massimo due a stagione, più probabili se giochi bene). Se vai, l'esito dipende dal tuo livello rispetto ai loro ragazzi e dalla condizione; se lo superi arriva l'offerta.

## V.0.5.2 — coerenza con gli infortuni (fatto)
- Da infortunato il programma mostra "Infortunato · fisioterapia" al posto delle sedute e le partite come "non disponibile". Restano possibili solo le attività leggere (piscina, video, fisio, yoga, compiti). L'indice di lavoro non viene penalizzato.
- Le settimane di infortunio non cambiano il programma abituale.
- Da infortunato o squalificato non arrivano più gli imprevisti che presuppongono di allenarsi o giocare (rappresentativa, camp, provini, serata prima della partita, lite in allenamento, provocazioni pre-partita…).
- Nuovo imprevisto "Recupero: che tempi ti dai?": forzare i tempi (rientri prima, ma con il rischio di una ricaduta), rispettare i medici, pagare un fisioterapista privato.
- Gli inviti ai provini non arrivano a chi è infortunato. Chi è fermo da molte settimane riceve meno offerte. La serie "troppa panchina" non conta le partite saltate per infortunio o squalifica.

## V.0.5.3 — imprevisti meno ripetitivi (fatto)
- Ogni situazione può ripresentarsi solo dopo almeno 52 settimane. Alcune hanno un tetto per carriera: procuratore, fascia da capitano e combine una volta; papà in tribuna al massimo due, e mai più dopo che ci hai parlato. L'arrivo di un concorrente al massimo tre.
- Frequenza più bassa per i bambini (circa una situazione ogni 4 settimane in stagione).
- Nove nuove situazioni, soprattutto per i più piccoli: pallonata nella finestra, il nonno in tribuna, gita scolastica, scarpini rotti, allenamento sotto il diluvio, allo stadio con papà, manca il portiere, il nuovo arrivato preso in giro, l'amico che cambia squadra.

## V.0.5.4 — compagni, mister, spogliatoio, coerenza (fatto)
- **Mister per squadra:** ogni categoria giovanile e la prima squadra hanno il loro allenatore, con stile e modulo propri (anche nel calcio a 5, 7 e 9 le disposizioni cambiano). Nelle giovanili il mister cambia spesso, in prima squadra ogni tanto, più gli esoneri a metà stagione se la squadra va male. Con un mister nuovo la fiducia riparte quasi da capo.
- **Rapporto con lo spogliatoio** (nuovo indicatore accanto alla fiducia del mister): sale con presenza, buone partite, scelte da compagno di squadra; scende con assenze, polemiche, egoismo. Influisce sul morale e sulla fascia.
- **Capitano:** a inizio stagione il mister sceglie capitano e vice (anche nelle giovanili, ogni anno) in base a fiducia e spogliatoio.
- **Compagni veri:** la rosa si vede in Squadra (con mister, modulo, nuovi arrivati e amici). Da una stagione all'altra resta buona parte dei compagni. Gli imprevisti nominano compagni reali: il nuovo arrivato entra in rosa, il rivale che arriva nel tuo ruolo gioca davvero contro di te per il posto.
- **Seguiti degli imprevisti:**
  - L'amico che cambia squadra ha un nome. Se chiedi se c'è posto, dopo una o due settimane arriva la risposta (offerta o no). La tua società spesso lo viene a sapere e ti chiama. Se lo raggiungi, lo ritrovi in rosa.
  - Ruolo nuovo: un mese di prova nel ruolo proposto, poi il mister ti dice come sei andato (valutazione nei due ruoli, voti) e scegli tu dove restare.
- **Infortunato, squalificato o fuori per scelta del mister:** la partita resta in programma con la scelta "vado a vedere i compagni" o "resto a casa" (pesa sullo spogliatoio). Gli imprevisti cambiano le risposte di conseguenza.
- **Imprevisti:** tetto per carriera su ognuno (il nonno una volta sola), niente situazioni da stagione in estate, nuovo "scherzo nello spogliatoio".
- **Attività di base:** niente cartellini né squalifiche fino agli Esordienti.
- **Provini:** fino a tre inviti a stagione (soprattutto a fine stagione, qualcuno in stagione dai 10 anni), da società un gradino sopra la tua; esito più sensato e giudizio dei tecnici con punti forti e deboli.
- **Giovanili coerenti con il livello:** a fine stagione chi è molto indietro rispetto ai compagni non viene confermato e riceve proposte da società del suo livello (se non scegli, vai in quella che ti ha cercato).
- **Regola degli under:** in Serie D e tra i dilettanti le squadre devono schierare dei giovani, quindi a 19–21 anni si trovano posti e minuti un po' sopra il proprio livello. Chi esce dalla Juniores senza conferma riceve offerte da squadre che cercano under.

## V.0.5.5 — posizioni coerenti nel calcio a 11 (fatto)
- Dai Giovanissimi in su ogni modulo ha le sue caselle da sinistra a destra: terzini e centrali, esterni, mezzali, mediano, trequartista, ali e punta (es. 4-4-2: TS DC DC TD · ES CC CC ED · PC PC; 3-5-2: DCS DC DCD · ES MEZS MED MEZD ED).
- Ogni giocatore ha un lato preferito (sinistra, centro, destra) e il mister lo mette nella casella più vicina: un terzino destro gioca a destra; se il modulo non ha terzini (difesa a 3) fa il centrale di destra. I compagni hanno il loro lato e restano stabili.
- Posizione preferita scelta nella scheda Giocatore. Nell'attività di base (fino agli Esordienti) le posizioni ruotano.
- In Formazione il campo mostra le posizioni; in ogni partita è segnata la posizione in cui hai giocato; nella stagione il riepilogo delle posizioni.

## V.0.5.6 — proposta di cambio lato (fatto)
- Dai 13 anni il mister può proporti di provare un'altra posizione nel tuo reparto (es. da terzino destro a centrale, o sulla fascia del tuo piede), con il motivo.
- Se accetti: un mese nella nuova posizione, poi il mister confronta i voti (nuova posizione e partite precedenti), dice dove secondo lui rendi di più e scegli tu dove restare. Andare contro il suo parere costa un po' di fiducia.
- La prova si interrompe se cambi squadra o se cambi a mano la posizione preferita. Al massimo due proposte in carriera.

## V.0.5.7 — imprevisti con nomi e luoghi veri (fatto)
- L'amico che cambia squadra: si sa dove va (club e città), in che categoria giocherà la prossima stagione, in che serie è la prima squadra e se è un settore giovanile più forte, simile o più debole del tuo. In Squadra compare "Amici in altre squadre".
- Camp estivo: organizzato dal settore giovanile di un club professionistico vicino (nome, serie, città). Se vai forte, a volte quel club ti offre un posto.
- Allo stadio: la partita vera di Serie A (squadra di casa più vicina a te).

## V.0.5.8 — crescita alla pari con i compagni (fatto)
- Prima i compagni delle giovanili erano generati già "in pari" con la loro età e facevano un salto a ogni nuova stagione, mentre il giocatore inseguiva il proprio livello con circa un anno di ritardo: sembrava crescere più piano.
- Ora la crescita del giocatore ha due parti: quella naturale dell'età (come i compagni) e il recupero verso il potenziale, che dipende da allenamento, minuti e morale.
- I compagni e le squadre giovanili crescono settimana dopo settimana durante la stagione, non più a scatti.
- In Formazione le stelle relative alla squadra sono meno nervose (una stella ogni 3,5 punti invece di 2).

## V.0.5.9 — nessun salto nei salvataggi in corso (fatto)
- Nei salvataggi iniziati prima della V.0.5.8 la crescita delle squadre giovanili parte dalla settimana in cui si carica la partita, così compagni e squadre crescono insieme senza scatti.

## V.0.5.10 — riepilogo di fine stagione, ruolo previsto, schede (fatto)
- **Campionati giovanili con promozioni e retrocessioni:** ogni categoria (Giovanissimi, Allievi, Juniores) di ogni club gioca Provinciale o Regionale (Nazionale per i professionisti). Il livello di partenza dipende dalla prima squadra; chi vince il girone sale, le ultime due scendono. Gli avversari sono club dello stesso livello.
- **Riepilogo di fine stagione** (in Posta e in Squadra → "Le formazioni del club"): piazzamento e destino della prima squadra, piazzamento e promozione/retrocessione della tua formazione, in che campionato gioca ogni formazione l'anno dopo, dove giochi tu (o che non sei confermato).
- **Ruolo previsto nelle offerte da calciatore:** titolare fisso, titolare, rotazione, riserva, ultimo della rosa (le offerte da allenatore e dirigente mostravano già il ruolo). Per le giovanili anche categoria e campionato.
- **Schede cliccabili:** nomi di società, allenatori, compagni e del tuo amico in Posta, nelle classifiche, nei risultati e nella rosa aprono una scheda.
  - Società: categoria e posizione, forza, vivaio, strutture, allenatore (stile e modulo), ambizioni, situazione economica, livello delle giovanili, ultime stagioni con promozioni e retrocessioni, le tue presenze, e i concorrenti nel tuo ruolo (gli stessi che troverai se ci vai).
  - Allenatore: squadra, stile, modulo, da quando è in panchina, fiducia in te.
  - Compagno: ruolo e posizione, età, livello, amico o nuovo arrivato.
- Ogni club tiene lo storico delle ultime 8 stagioni.

## V.0.6.0 — mondo persistente, calciomercato, schede, tabelle ordinabili (fatto)
- **Anagrafe di tutto il calcio (carriera da calciatore):** circa 19.000 giocatori di tutte le prime squadre, dalla Serie A alla Terza Categoria, più gli svincolati, e un allenatore per ogni squadra più quelli senza panchina.
  - Ogni giocatore ha nome, età, ruolo e lato, 14 attributi, potenziale, contratto e carriera (stagioni, squadre, presenze, gol).
  - Ogni allenatore ha 6 attributi (tattica, insegnamento tecnico, preparazione fisica, giovani, motivazione, lettura della partita), stile, modulo e la carriera in panchina.
- **Le rose non si rifanno più da zero:** a fine stagione i giocatori crescono o calano, i più anziani si ritirano, scadono i contratti (rinnovo o svincolo), dal vivaio salgono i ragazzi (nella tua società i tuoi compagni della Juniores). Gli allenatori che vanno male vengono esonerati, anche a metà stagione.
- **Calciomercato:** in estate (dopo la fine del campionato) e a gennaio le squadre firmano svincolati e comprano dalle squadre più deboli. Ogni settimana arriva in Posta il riepilogo dei movimenti della tua squadra, con avviso se arriva un concorrente nel tuo ruolo. In Squadra e nella scheda di ogni società c'è lo storico del mercato.
- **La forza di una squadra viene dalla sua rosa** (migliori undici). Ogni anno le categorie vengono riallineate perché restino del loro livello.
- **Schede:** giocatore (attributi, potenziale stimato, contratto, carriera), allenatore (attributi, carriera, "ti ha allenato"), società (rosa completa, mercato). Quando cambi mister, se ti aveva già allenato te lo dice.
- **Tabelle ordinabili:** tocca l'intestazione di una colonna per ordinare in modo crescente o decrescente; l'ordine resta anche quando la schermata si aggiorna.
- Salvataggio dell'anagrafe a parte e compresso (circa 0,5 MB); viene incluso nell'esportazione.
- Per ora l'anagrafe vale nella carriera da calciatore; nelle carriere da allenatore e dirigente le rose restano quelle di prima.

## V.0.6.1 — vita da staff, patentini, carriera in ordine (fatto)
- **Allenatore in seconda e collaboratore tecnico:**
  - Il mister ti affida sedute (tattica, tecnica, atletica), un reparto, singoli giocatori (con nome, che migliorano davvero) e l'analisi del prossimo avversario: tutto pesa su forma, intesa, morale e sulla partita successiva.
  - Spogliatoio, società, giornalisti e tifosi ti cercano; puoi non essere d'accordo con il mister.
  - Due rapporti nuovi: fiducia del mister in te e fiducia della società.
  - Il mister può essere espulso (finisci tu la partita) o squalificato o malato: la domenica dopo la squadra la guidi tu, scegliendo come impostarla.
  - Esoneri realistici per chi va male: il vice con la licenza giusta può diventare traghettatore (stessa squadra, stessa classifica), altrimenti arriva un nuovo mister che può tenerti o mandarti via; puoi anche andartene con il tuo mister. A fine stagione un mister che ti stima ti porta con sé, o la società ti offre la panchina.
- **Patentini:** la UEFA B (e superiori) comprende la Licenza D anche nella pagina Patentini; il test di idoneità risulta superato anche dopo i 24 mesi se hai già la UEFA C; per i patentini posseduti non compaiono più i requisiti.
- **Carriera:** un'unica tabella in ordine cronologico — stagione, società, squadra, ruolo, statistiche — per calciatore, allenatore e dirigente.

## V.0.6.2 — dalla scrivania di nuovo in panchina; iscrizioni chiare (fatto)
- Da dirigente puoi tornare ad allenare (Lavoro → "Torna in panchina"): patentini, qualità e storico da allenatore restano; chi non ha mai allenato parte dal corso propedeutico. E viceversa si può tornare dirigente quante volte si vuole, senza perdere lo storico.
- Da dirigente arrivano ogni tanto offerte per tornare in panchina (se hai almeno la UEFA C); accettandole torni allenatore.
- Diploma DS e patentini: tra i requisiti compare anche "Iscrizioni aperte adesso" o "chiuse" (con la data di riapertura per il diploma), e il pulsante dice perché è disattivato. Prima i requisiti erano tutti verdi ma il bando era chiuso.

## V.0.6.3 — da allenatore: la squadra resta tua (fatto)
- **La rosa non si azzera più il 1° settembre.** Se alleni la stessa squadra, chi resta invecchia di un anno e cresce o cala; in prima squadra qualcuno parte, qualcuno si ritira e arrivano rinforzi per completare i ruoli. Nelle giovanili i più grandi salgono di categoria e arrivano i ragazzi dell'annata sotto. Un messaggio a inizio stagione dice chi resta, chi parte, chi si ritira e chi arriva; i nuovi hanno l'etichetta "nuovo".
- **Il programma di allenamento resta** di stagione in stagione; cambia solo se cambia il livello della squadra (es. dai dilettanti ai professionisti) e in quel caso un messaggio lo dice.
- **Formazione scelta da te**, posto per posto: sotto il campo c'è un menu per ogni posto del modulo con tutta la rosa (prima i giocatori di quel ruolo, poi gli altri segnati "fuori ruolo"). Se scegli uno che era già titolare, i due si scambiano il posto. Dalla rosa basta spuntare un giocatore: entra al posto del titolare meno forte del suo ruolo. Cambiando modulo i titolari restano. Un infortunato viene sostituito solo nel suo posto. Da vice o collaboratore la formazione la fa il mister, e ora la pagina lo dice.
- **Giocatori cliccabili:** dalla rosa si apre la scheda con attributi, potenziale (giovanili), presenze e gol della stagione e totali con te.
- **Allenamento: 26 sedute** divise per area (Tecnica, Tattica, Atletica, Recupero) e fino a tre per giorno. Nuove: 1 contro 1, cross e colpo di testa, palle inattive, pressing, transizioni, schemi offensivi, video sull'avversario, rapidità, fondo, palestra, prevenzione infortuni, allenamento portieri, lavoro individuale, amichevole, piscina. Il recupero abbassa il rischio di infortuni.

## V.0.7.0 — calciomercato vero (fatto)
- **Sessioni reali** (comunicati FIGC e LND 2026/27, ripetute ogni anno):
  - Serie A: 29 giugno – 1 settembre. Serie B e C: 1 luglio – 1 settembre. Inverno: 2 gennaio – 1 febbraio.
  - Dilettanti (dalla Serie D in giù): 1 luglio – 30 settembre e 1 – 16 dicembre.
  - Svincolati tesserabili dal 1 luglio al 31 marzo. Liste di svincolo suppletive LND: 1 – 15 dicembre.
  - Valgono per tutti: anche le altre squadre comprano solo a mercato aperto. Avvisi in Posta all'apertura e negli ultimi giorni; le operazioni non chiuse entro la scadenza saltano (una settimana di tolleranza per le risposte all'ultimo giorno).
- **Direttore sportivo e direttore tecnico sull'anagrafe:** la rosa è quella vera, gli stessi giocatori delle schede, con ingaggio, contratto, eventuale prestito e clausola. La forza della squadra viene dai migliori undici più l'allenatore; cambiare allenatore cambia anche quello dell'anagrafe.
- **Trattative a più passaggi** (le risposte arrivano la settimana dopo; tutto in Posta e nella pagina Trattative, con la cronologia):
  1. Offerta alla società: acquisto definitivo (anche con percentuale sulla futura rivendita), prestito secco, prestito con diritto o con obbligo di riscatto, precontratto a parametro zero (da gennaio, con chi ha il contratto in scadenza).
  2. La società accetta, fa una controproposta o rifiuta. Un titolare non si presta; il migliore della squadra costa molto di più; dopo troppe offerte basse la porta si chiude per un po'. Se paghi la clausola rescissoria non possono dire di no.
  3. Contratto con il procuratore del giocatore: ingaggio, durata, bonus alla firma, clausola rescissoria (professionisti). Il giocatore chiede di più se scende di categoria o se farebbe panchina; può rifiutare di scendere di due categorie; nei professionisti il procuratore vuole la sua commissione.
- **Cessioni:** ogni giocatore può essere "non in vendita", "in vendita" o "da prestare". Le offerte arrivano nelle sessioni (anche per i titolari bravi non in vendita); si accetta, si chiede di più o si rifiuta, e il giocatore può non voler scendere di categoria. Le percentuali sulla rivendita si pagano davvero.
- **Contratti:** i rinnovi si trattano con il procuratore; chi non rinnovi se ne va a parametro zero (promemoria a marzo). La rescissione costa una parte degli ingaggi rimasti, molto meno nei dilettanti nelle liste di svincolo. Prestiti: a fine stagione si torna, si riscatta con l'obbligo, e per il diritto di riscatto decidi tu a fine aprile.
- **Ricerca e osservatori:** filtri per ruolo, lato, età, categoria, livello stimato, valore, svincolati, contratti in scadenza, lista obiettivi. Livello, potenziale e attributi sono stime che dipendono da quanto conosci il giocatore (stesso girone, stessa categoria, visto giocare, relazione dell'osservatore) e dalla tua capacità di valutare. Vai a vedere tre giocatori a settimana; gli osservatori (da 1 a 4 secondo la categoria) consegnano in 2–3 settimane una relazione con punti forti e deboli, contratto, valore e un giudizio rispetto alla tua rosa.
- **Calciatore:**
  - Procuratore: tre candidati a stagione (bravura e percentuale), si licenzia quando vuoi. Porta più offerte e ingaggi migliori, prende la sua percentuale sullo stipendio.
  - Sotto contratto, chi ti vuole deve prima accordarsi con la tua società, e solo a mercato aperto: se dice no lo vieni a sapere. Puoi chiedere la cessione (la società può rifiutare se sei importante, e il mister se la lega al dito) o un prestito per giocare di più.
  - Prestiti fino a fine stagione, a volte con diritto di riscatto (se giochi bene ti tengono).
  - Con il contratto in scadenza, da gennaio puoi firmare un precontratto a parametro zero.
  - Ogni offerta si può trattare due volte: chiedi ingaggio e durata, il club accetta, rilancia, resta fermo o ritira l'offerta.
- **Valori dei cartellini più realistici tra i dilettanti** (premi e rimborsi, non veri trasferimenti).

## V.0.8.0 — presidente; movimenti di mercato mensili (fatto)
- **Come si diventa presidente:**
  - Nuova partita "Presidente": scegli il patrimonio (imprenditore locale 250.000 €, imprenditore 3 milioni, industriale 40 milioni, magnate 450 milioni) e compri una società.
  - Da dirigente, in Lavoro c'è l'elenco delle società in vendita: prezzo delle quote e debiti (o soldi in cassa) che passano a te. Se c'è il club dove eri un idolo, compare in cima e costa meno.
  - In estate, con un po' di reputazione e di soldi, i soci di un club dilettante possono offrirti la presidenza.
- **Bilancio.** Le voci si muovono settimana per settimana; a fine stagione arriva il rendiconto, e la pagina Bilancio tiene lo storico delle stagioni.
  - Entrate: diritti TV e Lega (A, B e mutualità in C), sponsor, biglietti e abbonamenti, commerciale e bar, contributi di soci, comune e feste (dilettanti), cessioni.
  - Uscite: ingaggi, staff tecnico e DS, gestione, stadio, settore giovanile, acquisti, iscrizione, lavori, interessi, iniziative.
  - Scoperto in banca fino al 15% dei ricavi (al 7%), prestiti al 5%. Puoi versare soldi tuoi nella società.
- **Le leve del presidente:**
  - Prezzo dei biglietti (popolari, normali, alti, cari) e investimento nel vivaio (dal minimo al "vivaio modello").
  - Tetto ingaggi e budget per i trasferimenti del DS: il DS compra e firma da solo, ma solo dentro questi limiti; più budget e un DS migliore portano giocatori più forti.
  - Obiettivo dichiarato: fissa le attese dei tifosi.
- **Stadio e tifosi:**
  - Capienza e comfort; lavori di ampliamento, ristrutturazione e centro sportivo per il vivaio.
  - Gli spettatori dipendono da umore, prezzi, comfort, derby e avversari importanti; il prezzo medio del biglietto dipende da categoria e bacino.
  - L'umore dei tifosi segue i risultati rispetto alle attese.
- **Allenatore e DS:** scegli e cambi l'allenatore tra quelli liberi dell'anagrafe (qualità, stile, modulo, ingaggio; l'esonero costa metà ingaggio) e il direttore sportivo (qualità e ingaggio). Nella squadra del presidente le altre società non toccano l'allenatore: decidi tu.
- **Situazioni in Posta:**
  - Iscrizione al campionato: con troppi debiti ricapitalizzi, chiedi un prestito o non iscrivi la società, che fallisce e riparte dalla Terza Categoria.
  - Sponsor di maglia: tre offerte con cifre e durate diverse. Campagna abbonamenti. Presentazione della squadra.
  - Il mister che chiede rinforzi a gennaio. Crisi di risultati (esonero, conferma, ritiro). Contestazione dei tifosi.
  - Il comune che divide le spese dello stadio. Un club più grande che vuole il talento del vivaio. Offerte di acquisto della società.
- **Vendere** la società si può in ogni momento (al ribasso) o quando arriva un'offerta; poi si torna a fare il dirigente, l'allenatore o si compra un altro club.
- **Movimenti di mercato:** non più un messaggio a settimana per la sola prima squadra ma un riepilogo mensile (il primo lunedì del mese) di tutte le squadre della società che segui: prima squadra e, da calciatore, la tua squadra giovanile. Divisi in arrivi e partenze, con il tipo di operazione (acquisto, da svincolato, prestito, rientro, riscatto, cessione, contratto scaduto, ritiro, dal vivaio, passaggio alla categoria successiva). Se arriva un concorrente forte nel tuo ruolo lo sai subito.
- **Stemmi delle società:** al posto del cerchio con le iniziali, uno stemma disegnato per ogni club con i suoi colori sociali: forma (scudo, scudo sannitico, scudo francese, tondo, ovale), disegno (strisce, bande, diagonale, partito, inquartato, palo, croce, cerchi), un simbolo (stella, torre, corona, monti, onde per le città di mare, sole, pallone, croce, giglio, aquila), sigla e anno di fondazione. Bordo dorato per i professionisti. Sono stemmi inventati, sempre uguali per la stessa società.

## V.0.8.1 — squalifiche più chiare (fatto)
- Controllo su molte stagioni simulate: non si gioca mai da squalificati e le sanzioni arrivano solo dopo partite giocate. Una nuova squalifica (es. per somma di ammonizioni) può arrivare solo dopo aver scontato quella precedente e rigiocato.
- La squalifica si sconta nelle partite della squadra anche se nel frattempo sei infortunato (prima restava "in sospeso" fino al rientro).
- I messaggi del giudice sportivo dicono il quadro completo: ammonizioni in stagione, se la squalifica si somma a una in corso (e quante partite salti in totale) oppure che la precedente è già stata scontata, con l'ultima partita saltata.
- L'intervista dopo la sconfitta arriva solo se in quella partita hai giocato.

## V.0.8.2 — esoneri veri (fatto)
- Corretto: dopo un esonero la società poteva richiamare lo stesso allenatore appena mandato via (stesso nome e stessi dati). Ora chi è stato esonerato o lasciato andare da un club non può tornarci per almeno una stagione.

## V.0.9.0 — richieste alla società (fatto)
Come nel "board" di Football Manager (strutture, vivaio, budget, stadio, staff, affiliazioni, contratto), adattato al calcio italiano e a tutte le categorie. Le risposte arrivano la settimana dopo in Posta; dopo ogni richiesta bisogna aspettare prima di riproporla, un no costa un po' di fiducia e chiedere sempre la stessa cosa funziona sempre meno.
- **Allenatore** (nuova pagina "Richieste alla società"):
  - Contratto: aumento di stipendio e prolungamento.
  - Rosa: rinforzi (due giocatori nei reparti più deboli, solo a mercato aperto).
  - Strutture e vivaio: migliorare le strutture di allenamento (fino a tre livelli: allenamenti più efficaci e meno infortuni, anche per i ragazzi delle giovanili del club), investire nel settore giovanile.
  - Staff e stadio: un collaboratore in più nello staff; ampliare e rinnovare lo stadio (più spinta in casa, raramente concesso nei dilettanti).
  - Squadra: ritiro precampionato in montagna (forma, intesa, morale), amichevole o torneo di prestigio.
  - Società: affiliazione con un club professionistico (o dilettante, se sei tra i professionisti), con un giovane in prestito e un vivaio migliore.
  - Rapporto con la dirigenza: rivedere l'obiettivo della stagione; messaggio pubblico di fiducia quando le cose vanno male.
  - Da vice o collaboratore: stipendio, contratto e più responsabilità nello staff.
  - La disponibilità della società dipende dalla sua fiducia, dai risultati rispetto all'obiettivo, dalla tua reputazione e, per le spese grosse, dalla categoria.
- **Calciatore** (Giocatore → "Mercato, società e procuratore"), oltre a cessione e prestito:
  - Prestito in una categoria superiore per mettersi in vetrina: se vai bene (media voto almeno 6,4), al rientro vali di più, la tua reputazione sale e la società ti mette sul mercato per valorizzarti.
  - Adeguamento del contratto (se guadagni meno di quanto vali e giochi bene) e prolungamento: arrivano come offerte che puoi accettare o trattare.
  - Colloquio con il mister per giocare di più: può andare bene (più fiducia e morale) o male.
  - Allenarsi con la prima squadra (dai 16 anni, nelle giovanili). Il numero di maglia preferito.
- **Maglie:** ogni società ha prima, seconda e terza maglia e due maglie da portiere, con i colori sociali e un disegno (tinta unita, strisce, righine, bande, partita, diagonale, fascia, maniche colorate). La seconda è di solito bianca o del colore secondario, la terza di un colore diverso; le maglie da portiere non si confondono con quelle dei compagni. Si vedono nella scheda della società.
- **Formazione con le maglie:** nel campo, al posto dei pallini, il retro delle maglie con il numero; sotto, posizione e cognome. In casa la prima maglia, in trasferta la seconda (o la terza, se si confonde con la prima degli avversari); il portiere titolare ha l'1. Il tuo numero è quello che la società ti ha concesso.

## V.0.10.0 — playoff, playout, coppe ed Europa; carriere più vere (fatto)
Regole della stagione 2026/27 (FIGC, Lega B, Lega Pro, LND, UEFA). Il nostro mondo ha meno gironi dilettanti di quello vero (l'Eccellenza ne ha 12 invece di 28), quindi in alcune categorie i numeri sono adattati; la forma resta quella vera.
- **Serie A:** retrocedono 18ª, 19ª e 20ª. 1ª-4ª in Champions League, 5ª in Europa League, 6ª in Conference League; la vincitrice della Coppa Italia va in Europa League (se è già qualificata, il posto scala alla classifica).
- **Serie B:** 1ª e 2ª promosse. Playoff 3ª-8ª: turno preliminare in gara secca (5ª-8ª, 6ª-7ª, in casa della meglio piazzata), semifinali e finale andata e ritorno; a parità passa la meglio piazzata. Se la 3ª ha 14 punti o più sulla 4ª sale senza playoff. Retrocedono 18ª, 19ª, 20ª e la perdente del playout 16ª-17ª (andata e ritorno; non si gioca con più di 4 punti di distacco).
- **Serie C:** promosse le prime dei tre gironi; la quarta dai playoff a 28 squadre: fase dei gironi (5ª-10ª, 6ª-9ª, 7ª-8ª, poi la 4ª), fase nazionale con le terze, le vincitrici dei gironi e la vincitrice della Coppa Italia Serie C, poi le seconde, semifinali e finale andata e ritorno. Retrocedono l'ultima di ogni girone e le perdenti dei playout 16ª-19ª e 17ª-18ª (non si giocano con più di 8 punti di distacco).
- **Serie D:** promosse le prime dei nove gironi. Playoff 2ª-5ª in gara secca (supplementari, niente rigori, a parità la meglio piazzata): valgono per la graduatoria dei ripescaggi, con la vincitrice della Coppa Italia Serie D davanti a tutte. Retrocedono l'ultima e la perdente del playout 16ª-17ª (nella realtà sono 4 per girone).
- **Eccellenza:** promosse le prime; playoff di girone 2ª-5ª e spareggi nazionali tra le vincitrici (andata e ritorno); in Serie D anche la vincitrice della Coppa Italia Dilettanti (o la finalista, se la vincitrice è già promossa). Retrocede la perdente del playout 15ª-16ª.
- **Promozione, Prima, Seconda, Terza:** promosse le prime e le vincitrici dei playoff 2ª-5ª (in Promozione le vincitrici dei playoff si sfidano in campo neutro); playout in coda. I playoff non si giocano se la 2ª ha 10 punti sulla 3ª, i playout se c'è troppo distacco.
- **Ripescaggi e retrocessioni aggiuntive:** se promozioni e retrocessioni non tornano, la categoria si completa ripescando dalla graduatoria (finaliste dei playoff, vincitrici di coppa) o con una retrocessione in più, come succede davvero ogni estate.
- **Coppe nazionali:** Coppa Italia (A, B e 4 di C; le prime 8 di A entrano agli ottavi; semifinali andata e ritorno, finale in campo neutro), Supercoppa Italiana a 4 (semifinali e finale a gennaio), Coppa Italia Serie C, Coppa Italia Serie D, Coppa Italia Dilettanti (fase regionale per girone di Eccellenza e fase nazionale), Coppa Italia Promozione, Coppa Prima, Seconda e Terza Categoria. Nelle gare secche a parità supplementari e rigori.
- **Coppe europee:** Champions League, Europa League e Conference League con la formula UEFA attuale: fase campionato a 36 squadre (8 partite, 6 in Conference), le prime 8 agli ottavi, dalla 9ª alla 24ª agli spareggi, poi ottavi, quarti e semifinali andata e ritorno e finale secca. Avversarie straniere con nomi di fantasia, come i club italiani. Premi UEFA in cassa per il presidente.
- **Da calciatore:** le partite di coppa, dei playoff e dei playout contano nelle presenze, nei gol e nella media voto; le giochi se il mister ti fa giocare (dipende da quanto giochi in campionato), le squalifiche del campionato valgono anche nei playoff e nei playout. Se vinci una coppa in cui sei sceso in campo, finisce tra i tuoi trofei.
- **Interfaccia:** classifiche colorate per categoria (promozione, playoff, playout, retrocessione, Europa) con legenda; riquadro "Coppe" in Competizione (calciatore, allenatore, dirigente); "Coppe della stagione" in Campionati; nella scheda della società coppe in corso e palmarès. In Posta un messaggio per ogni turno di coppa della tua squadra, uno per playoff e playout e i verdetti di fine stagione.
- **Carriere più vere:** prima un ragazzo normale che lavorava tantissimo arrivava a fatica in Serie D. Ora il lavoro conta molto di più: fino a +3 di potenziale l'anno e fino a +22 sul potenziale di partenza. Chi si allena sempre al massimo può salire di due o tre categorie (Serie C, a volte B); senza lavoro e minuti si resta nei dilettanti.
- **Movimenti di mercato:** se cambi squadra, nel riepilogo mensile ci sei anche tu (★).

## V.0.11.0 — vita di squadra e relazioni (fatto)
- **Nuova pagina Spogliatoio** (calciatore): rapporto con il gruppo e fiducia del mister, il senatore dello spogliatoio, come stai con i veterani e con i giovani, e il rapporto con ogni compagno (amico 🤝, mentore 🎓, buon rapporto, normale, freddo, rivale ⚡), che cambia con quello che fai.
- **Iniziative proposte da te:** pizzata, cena al ristorante, calcetto o padel, serata Champions (solo nelle settimane di Champions), grigliata (fine stagione ed estate), gita al lago o in montagna (sosta ed estate), festa di compleanno (nel tuo mese), gruppo WhatsApp (una volta per squadra), allenamento extra di gruppo, scherzo nello spogliatoio, discoteca (dai 18 anni), visita benefica (capitani e giocatori conosciuti). Costano soldi (fino ai 15 anni pagano i genitori) e hanno dei tempi di attesa. Chi viene dipende dal tuo rapporto con il gruppo e con il singolo; se vengono in pochi è un flop. Rischi veri: serata lunga con la partita in settimana, foto sui social, storta a calcetto, scherzo finito male, lite. Se viene il senatore conta di più.
- **Dai compagni:** inviti (compleanno, calcetto, pizza, laurea della sorella, battesimo, matrimonio, pesca, sagra), il compagno in crisi che chiede aiuto, il senatore che parla per la squadra e chiede il tuo appoggio, il veterano che ti fa da mentore (attributi mentali), i due gruppi nello spogliatoio (fai da ponte o scegli da che parte stare).
- **Media:** intervista dopo il gol con quattro toni (calmo, deciso, polemico con possibile multa, scherzoso), conferenza stampa della vigilia per capitani e giocatori conosciuti, il post sui social dopo la partita nelle categorie basse, il discorso del capitano nello spogliatoio. Restano l'intervista dopo la sconfitta e la contestazione dei tifosi.
- **Calendario della squadra:** ritiro estivo a fine luglio (in montagna tra i professionisti e in Serie D, al centro sportivo tra i dilettanti) con la scelta di quanto spingere, torneo notturno del paese in estate (soldi e fama, ma il mister non vuole e ci si può fare male), amichevoli e torneo estivo ad agosto con il voto, presentazione ai tifosi, cena di Natale con il Babbo Natale segreto, festa per la promozione.
- **Da allenatore:** conferenze stampa prima delle partite e dopo vittorie e sconfitte (difendere i giocatori, criticarli, prendersi le responsabilità, prendersela con l'arbitro: morale, intesa, fiducia della società, multe). Pagina Spogliatoio con morale, intesa, forma e iniziative per il gruppo: cena di squadra, giornata libera, ritiro punitivo (solo dopo una sconfitta), team building in sosta o in estate, video motivazionale, visita benefica.

## V.0.12.0 — la partita in 2D (fatto)
- **Motore minuto per minuto** per la partita della tua squadra in campionato. La media dei gol è la stessa di prima (verificata su 20.000 partite), ma ora ci sono tiri, parate, pali, tiri fuori, angoli, falli, gialli e rossi, e recupero nel primo e nel secondo tempo.
- **Nuova pagina Partita** (calciatore, allenatore, dirigente): campo dall'alto con le due squadre nei loro moduli, il colore e il numero di maglia (prima, seconda o terza come in Formazione, portieri con la loro maglia). Tu sei cerchiato di giallo. Il pallone gira tra i giocatori; le squadre si allungano e si accorciano seguendo il pallone; le azioni portano ai tiri, agli angoli, ai gol (con la scritta GOL!), a parate e pali.
- **Velocità:** azioni salienti (rallenta prima di ogni tiro, angolo o fallo importante e corre negli altri momenti), normale (un minuto al secondo), veloce, velocissima; pausa, dall'inizio, risultato finale. Si può far aprire la partita in automatico dopo ogni gara.
- **Cronaca e statistiche dal vivo:** gol con marcatore e assist, cartellini, pali, cambi; possesso, tiri, tiri in porta, angoli, falli, ammoniti ed espulsi.
- **Da calciatore:** i tuoi gol, assist, cartellini e minuti nella partita sono quelli del tuo tabellino; se entri dalla panchina compare il cambio; il voto cresce minuto per minuto fino a quello finale.
- **Da primo allenatore, mentre guardi:** cambi la mentalità (difensiva, equilibrata, offensiva, tutti in attacco) e fai fino a 5 sostituzioni; dal minuto della scelta il resto della partita si rigioca, e classifica, statistiche, morale e fiducia della società si aggiornano.
- **Salvataggi nell'artifact:** «Esporta» ora scarica davvero il file anche dentro Claude (con la conferma del browser); resta il codice da copiare.

## V.0.12.1 — partita dal vivo anche in coppa; mercato da allenatore (fatto)
- **La partita si guarda dal vivo:** dopo «Continua» si apre la pagina Partita dall'inizio, senza il risultato nel messaggio. Si può togliere con la casella «guarda dal vivo dopo Continua».
- **Coppe, coppe europee, playoff e playout in 2D:** anche queste partite della tua squadra si giocano minuto per minuto. Se nella stessa settimana ce n'è più di una (campionato e coppa, andata e ritorno, turni di playoff) le scegli con i pulsanti in alto. Gli stranieri delle coppe europee hanno maglie e stemmi loro.
- **Cambi anche in coppa:** da primo allenatore, in gara secca e al ritorno, mentalità e sostituzioni rigiocano il resto della partita; se cambia chi passa il turno si aggiorna il tabellone (e, in finale, chi alza la coppa). Nella fase campionato europea si aggiorna la classifica. Playoff e playout, che si giocano tutti a fine stagione, si possono solo rivedere.
- **Cambi degli avversari e dei compagni:** ogni squadra fa 2-4 sostituzioni tra il 55' e l'86' (da allenatore la tua squadra cambia solo se lo decidi tu). Da calciatore si vede quando entri dalla panchina o quando esci, con chi ti sostituisce. Le maglie in campo e i nomi della cronaca seguono i cambi.
- **Marcatori coerenti:** da allenatore i gol della cronaca sono quelli che finiscono nelle statistiche della rosa (anche quando cambi la partita dalla panchina). Da calciatore i tuoi gol, assist e cartellini cadono solo nei minuti in cui eri in campo, e chi tira è chi ha la palla.
- **Mercato da allenatore** (nuova pagina Mercato, primo allenatore della prima squadra). In Italia l'allenatore non compra da solo: indica al direttore sportivo chi vuole e chi può partire.
  - A ogni sessione (estiva e invernale, con le date vere della categoria) la società ti mette a disposizione un budget per i cartellini e uno spazio per gli ingaggi, più alti se il club è grande e se si fida di te; quello che non spendi in parte resta.
  - Ricerca con filtri (ruolo, età, svincolati, nel budget): giocatori di categorie vicine e svincolati, con livello stimato (più preciso se sai leggere le partite), cartellino e ingaggio. Alcuni si possono prendere in prestito.
  - «Chiedi al DS» (fino a 3 richieste insieme): la risposta arriva la settimana dopo. Sì; non ci sono i soldi (con un'alternativa più economica dello stesso ruolo); siamo oltre il tetto ingaggi; la società non vende il suo titolare; il giocatore non vuole scendere di categoria; all'ultimo sceglie un'altra squadra. Il DS ha una sua bravura che pesa sulle trattative.
  - In uscita: per ogni giocatore indichi al DS in vendita, da prestare o incedibile. A mercato aperto arrivano offerte in Posta (anche non richieste per i migliori: rifiutarle non piace alla società); metà dell'incasso torna nel budget; non si scende sotto il minimo di giocatori per ruolo.
  - I prestiti, in entrata e in uscita, finiscono a fine stagione. Elenco dei movimenti nella pagina.

## V.0.13.0 — altri paesi e Nazionale (fatto)
- **Sei paesi, dieci campionati** che si giocano ogni settimana insieme a quelli italiani: Inghilterra (Premier League 20, Championship 24), Spagna (LaLiga 20, Segunda División 22), Germania (Bundesliga 18, 2. Bundesliga 18), Francia (Ligue 1 18, Ligue 2 18), Portogallo (Liga Portugal 18), Olanda (Eredivisie 18). 194 club con nomi di fantasia come quelli italiani (i più famosi sono quelli già visti nelle coppe europee), forza diversa per campionato, stipendi diversi (la Premier paga più di tutti).
- **Rose vere nell'anagrafe** con nomi del paese (inglesi, spagnoli, tedeschi, francesi, portoghesi, olandesi): sono giocatori come gli altri, con scheda, carriera e mercato. Anche i club italiani possono comprarli e venderli all'estero.
- **Regole di fine stagione del paese:** in Inghilterra e Spagna tre retrocessioni, due promozioni dirette e playoff dalla 3ª alla 6ª (in Inghilterra finale secca in campo neutro); in Germania e Francia due retrocessioni dirette e lo spareggio andata e ritorno tra la terzultima e la terza della seconda divisione.
- **Coppe europee coerenti:** Champions, Europa e Conference League prendono le squadre dai campionati esteri secondo la classifica dell'anno prima (Inghilterra, Spagna, Germania 4+2+1 posti, Francia 3+2+1, Portogallo e Olanda 2+1+1), più le squadre degli altri paesi.
- **Campionati:** nuova scelta per paese con classifiche colorate secondo le regole del paese (Europa, promozione, playoff, spareggio, retrocessione).
- **Il calciatore all'estero:**
  - Offerte dall'estero se hai il livello di quel campionato e giochi bene (più spesso con una buona reputazione o se sei già all'estero); sotto contratto passano dalla tua società come le altre.
  - Tra i 16 e i 17 anni si può andare solo in un paese dell'Unione Europea (regola FIFA sui minori: niente Inghilterra), nei settori giovanili dei club di prima divisione, con le categorie del paese: Cadete e Juvenil, B-Jugend e A-Jugend, U17 e U19 Nationaux, Juvenis e Juniores, Onder 17 e Onder 19.
  - Ambientamento: lingua, città, compagni. All'inizio pesa sul morale; più veloce da giovani e se lo spogliatoio ti accoglie. Messaggi quando cominci a capire tutto e quando ti senti a casa.
  - Da lì possono arrivare offerte per tornare in Italia o per un altro paese.
- **Nazionale italiana:** dall'Under 15 all'Under 21 e la Nazionale maggiore. Nelle soste FIFA (settembre, ottobre, novembre, marzo, giugno) il commissario tecnico convoca i migliori italiani della tua età (conta il livello, la forma e quanto giochi; chi è già nel giro ha un piccolo vantaggio). Due partite per sosta, presenze e gol in azzurro, esordio, esclusioni. Europei (2028, 2032) e Mondiali (2030, 2034) d'estate per chi è nel giro della maggiore: girone ed eliminazione diretta, e il trofeo se l'Italia vince. Nuovo riquadro Nazionale in Carriera.

## V.0.14.0 — posizioni, tattica, osservatori, amichevoli (fatto)
- **Posizioni vere.** Ogni giocatore (anche tu) ha una posizione naturale e un grado di adattamento alle altre, da 1 a 20: naturale (17-20), adatto (13-16), adattabile (9-12), fuori ruolo (sotto 9). Tredici posizioni: portiere, difensore centrale, terzini, mediano, centrocampista centrale, mezzala, trequartista, esterni, ali, punta. Un terzino può saper fare anche il centrale, un esterno anche l'ala: dipende dal giocatore. Fuori posizione si rende meno; giocandoci si impara.
- **Da calciatore:** scegli la posizione preferita esatta (es. centrocampista centrale, mediano, mezzala) nella scheda Giocatore, dove c'è anche la mappa delle tue posizioni. Il mister ti mette nella casella del modulo che sai fare meglio; se ti sposta (es. un 4-3-3 non ha il centrocampista centrale e giochi da mediano) te lo dice la prima volta e ti spiega perché. In Squadra la rosa mostra la posizione di ognuno.
- **Da allenatore, nuova pagina Tattica** (come in FM, due disposizioni): una in possesso e una in non possesso, tra 17 moduli (4-4-2, 4-3-3, 4-2-3-1, 4-3-1-2, 4-1-4-1, 4-4-1-1, 4-5-1, 4-3-2-1, 4-2-4, 3-5-2, 3-4-3, 3-4-2-1, 3-4-1-2, 5-3-2, 5-4-1, 2-3-5, 3-2-5).
  - Campo con le maglie: tocchi un giocatore e poi uno dall'elenco per cambiarlo; lo trascini per spostarne la posizione (in possesso e in non possesso separatamente). Il bordo della maglia dice quanto è adatto a quella casella.
  - Titolari, panchina (fino a 9, in ordine: nella partita dal vivo puoi far entrare solo chi è in panchina) e riserve. Formazione automatica e posizioni del modulo.
  - Calci piazzati e fascia: capitano, rigorista, chi batte punizioni e angoli (un buon tiratore vale qualche gol).
  - Intesa con il sistema: cresce allenandosi e giocando con le stesse disposizioni (più in fretta se sei bravo in tattica), riparte se le cambi. Conta nella forza della squadra.
  - Nella partita in 2D la tua squadra si dispone come hai deciso: quando ha la palla con la disposizione in possesso, quando difende con quella in non possesso.
- **Squadra (allenatore) è ora la rosa completa:** numero di maglia, posizioni, tutti gli attributi e cinque indici: capacità, andamento (media voto delle ultime 5), affiatamento (da quanto è con voi e quanto è unito il gruppo), adattamento al tuo modo di allenare, confronto nel ruolo («2° su 4 tra i centrali»). Si ordina per colonna; la scheda di ogni giocatore ha attributi, indici e mappa delle posizioni.
- **Osservatori e parere del DS:**
  - «Osserva»: un osservatore va a vedere il giocatore (da 1 in Terza Categoria a 4 in Serie A) e in 1-2 settimane consegna la relazione: livello (stima stretta), posizioni, punti forti e deboli, carattere, confronto con i tuoi nella sua posizione, giudizio sul prezzo, consiglio.
  - «Chiedi al DS»: prima il DS lo va a vedere (se non lo conosce) e ti dà il suo parere (titolare o no, meglio o peggio di chi hai, prezzo, età, soldi). Decidi tu se trattare.
  - Rifiuti spiegati: se mancano i soldi o lo spazio negli ingaggi il DS ti dice chi potresti cedere o svincolare per farlo entrare; con 30 giocatori in rosa bisogna prima liberare un posto. Nuova indicazione «da svincolare» (con buonuscita).
- **Amichevoli** (primo allenatore, DS, presidente): in precampionato e nelle settimane senza partite scegli avversario (squadre più forti, vicine, piccole, estere per i professionisti), settimana e campo. Le squadre molto più forti possono dire di no. Danno forma, intesa e confidenza con il sistema (all'allenatore), incasso o spese (al presidente), qualche infortunio; si rivedono nella pagina Partita.

## V.0.15.0 — Osservatori, mercato in uscita, partita 2D rivista (fatto)
- **Osservatori (allenatore)**: staff vero (nome, bravura, zona) nella pagina «Osservatori». Tre incarichi: un giocatore (dal Mercato), il prossimo avversario (relazione con il modulo, i punti forti e deboli e un piccolo vantaggio in quella partita), una ricerca per ruolo, età e zona (Nord, Centro, Sud, estero), con 3-5 segnalati in cima al Mercato. Gli osservatori bravi sono più precisi e veloci; nella loro zona lavorano meglio.
- **Chi ti segue (calciatore)**: gli osservatori degli altri club vengono a vederti. L'interesse sale con i voti e i gol e cala se non ti vedono; quando è alto, a mercato aperto arriva l'offerta (passa dal procuratore se ce l'hai). La card in Giocatore è precisa con il procuratore; senza, ci sono solo voci.
- **Mercato in uscita (allenatore e DS)**: «Proponi» su ogni giocatore. Si sceglie:
  - la formula: cessione, prestito secco, con diritto o con obbligo di riscatto;
  - la destinazione: una squadra, l'affiliata o il miglior offerente;
  - per i prestiti, la percentuale di stipendio pagata da chi lo prende e il minutaggio garantito;
  - per le cessioni, la recompra e la percentuale sulla rivendita.
- **Accettazione delle condizioni**: più le condizioni sono pesanti, più è facile un no (con un motivo chiaro) o un'offerta più bassa. Le affiliate accettano i prestiti con minutaggio garantito.
- **Prestiti seguiti**: presenze, gol, media voto e crescita per gli under 23 (cresce di più se gioca). A fine stagione c'è il resoconto e, con il diritto, il riscatto se ha giocato bene. Il monte ingaggi conta solo la quota di stipendio rimasta a carico.
- **Ceduti**: la recompra si esercita a mercato aperto, con un prezzo che sale se il giocatore è migliorato; la percentuale si incassa quando il giocatore viene rivenduto. Le affiliate sono visibili nel Mercato; il DS può cercarne una.
- **Relazione degli osservatori del DS**: ora riporta le posizioni e il confronto con il titolare di quel ruolo.
- **Partita 2D**:
  - forma vera in possesso e non possesso, per tutte e due le squadre: con la palla si sale fino all'area avversaria, senza si sta corti;
  - ritmo leggibile: le azioni salienti vanno a velocità quasi reale, con un salto netto tra un'azione e l'altra e una pausa su tiri e gol; nuove velocità: lenta, normale, veloce;
  - orologio e risultato sul campo;
  - intervallo: l'allenatore si ferma per fare i cambi, dare indicazioni (mentalità, pressing, ritmo) e fare il discorso (calma, incoraggiamento, sfuriata);
  - pulsante «Esci dalla partita».
- **Il calendario non va sempre avanti**: «Continua» si ferma se ci sono:
  - decisioni aperte;
  - offerte all'ultima settimana;
  - notizie importanti non lette (esoneri, verdetti, bilanci, infortuni, squalifiche, rinnovi, interesse dei club).
  Se stai guardando una partita, «Continua» prima ti fa uscire.
- **Tattica**: il campo con gli 11 sta nello schermo.

## V.0.15.1 — mercato per posizione (fatto)
- In tutte le tabelle del mercato (allenatore e DS: ricerca, rosa, obiettivi, relazioni, prestiti) al posto di «difensore, centrocampista…» c'è la posizione naturale (es. **TD**) seguita da quelle in cui il giocatore è adatto (es. DC, MED); passando sopra si legge per esteso.
- Filtri per posizione esatta: nel Mercato dell'allenatore (o per reparto intero) e nella ricerca del DS (al posto del lato). Valgono i giocatori naturali o adatti in quella posizione.

## V.0.15.2 — posizioni ordinate come in campo (fatto)
- Ordinando la colonna delle posizioni (Squadra, mercato, rosa del DS, rosa da calciatore) l'ordine non è più alfabetico ma quello del campo: portiere, poi difesa, centrocampo e attacco, in ogni reparto da destra a sinistra (POR, TD, DC, TS, MED, ED, CC, MEZ, ES, TRQ, AD, PC, AS). Il secondo tocco inverte l'ordine.

## V.0.15.3 — un solo mercato per l'allenatore (fatto)
- Da primo allenatore della prima squadra la rosa cambia solo per il mercato (le tue indicazioni al DS) e per i ritiri. Prima, a fine stagione, giravano ancora le vecchie partenze casuali e i «nuovi arrivi» automatici, che non passavano dalla pagina Mercato: un giocatore appena comprato poteva risultare «in uscita» nella posta.
- A fine stagione salgono dal vivaio dei ragazzi solo per completare il minimo per ruolo; ritiri e ragazzi del vivaio finiscono nei movimenti del Mercato.
- «Rinforzi per la rosa» (richieste alla società): con il mercato attivo la società dà più budget e spazio negli ingaggi per due giocatori, che scegli tu, invece di farli comparire in rosa.
- Il giocatore che l'affiliata manda in prestito risulta nei movimenti del Mercato e a fine stagione torna alla sua squadra.
- Allenando una squadra giovanile, o da vice, la rosa si rinnova da sola come prima.

## V.0.16.0 — la settimana a tappe, inizio stagione, calendario (fatto)
- **Continua cambia nome secondo quello che c'è da fare**:
  - «📨 Prossima notizia»: apre le notizie nuove una dopo l'altra, ognuna con il suo giorno della settimana (la data in alto avanza);
  - «⚽ Guarda la partita»: il giorno della partita (domenica il campionato, mercoledì le coppe). La partita parte solo quando premi **«Via!»**;
  - «⚠ Decidi prima»: con una decisione obbligatoria non si va avanti, il pulsante porta alla domanda;
  - «Avanza ▶»: solo quando non c'è più niente, si passa alla settimana dopo.
- Le notizie del dopo partita restano nascoste finché non hai visto la partita, o non ne sei uscito con «Risultato finale» o «Esci dalla partita»: risultati delle coppe, conferenze stampa, giudice sportivo.
- Il mondo si simula ancora settimana per settimana; quello che cambia è come la settimana si vive.
- **Inizio stagione dell'allenatore (prima settimana di luglio)**, due decisioni obbligatorie:
  - il ritiro, con scelte diverse per dilettanti, professionisti e grandi club: in sede, in collina, in montagna, tournée all'estero. L'effetto su forma, intesa e morale arriva all'inizio della stagione;
  - i giorni di allenamento a settimana (2-4 per i dilettanti, 4-6 con doppie sedute per i professionisti). Il programma si riorganizza e si personalizza poi in Allenamento.
- **Calendario** (nuova pagina, allenatore e dirigente):
  - tutte le partite vere della stagione, cioè campionato e coppe, con data, risultato e marcatori, presi dalle stesse partite che si guardano in 2D;
  - i turni di coppa ancora da giocare, «da sorteggiare».
  
  A inizio stagione arriva il messaggio con le prime giornate.
- **Budget del mercato (allenatore)**:
  - si vede da dove arriva: dalla società, avanzo delle sessioni prima, più le cessioni, meno gli acquisti;
  - il 70% di ogni cessione (e dei riscatti e delle percentuali sulla rivendita) torna nel budget;
  - quello che non spendi resta per la sessione dopo.
- **Conferenza stampa dopo la partita**:
  - domande diverse secondo com'è andata: fine della crisi, vittoria larga, impresa contro una più forte, vittoria sofferta, pareggio, sconfitta pesante, crisi con voci di esonero, sconfitta normale;
  - risposte che hanno senso per quella domanda, con effetti diversi. A fare la domanda è un giornalista sempre diverso.
- **Partita 2D**: il campo è più piccolo e i comandi restano visibili senza scorrere.

## V.0.16.1 — correzioni dopo la prima prova da allenatore (fatto)
- **Mercato e Osservatori leggibili:** le card sono una sotto l'altra, a tutta larghezza; le tabelle larghe scorrono.
- **Tattica:** tocchi un titolare e poi un altro titolare (in campo o in elenco) e si scambiano il posto, senza passare dalla panchina.
- **Bug del rinnovo:** se la società ti ha comunicato che non sarai confermato, la richiesta di prolungamento non è più disponibile e non viene concessa.
- **Giocatori che spariscono:** i prestiti in entrata finiscono il 30 giugno e ora risultano nei movimenti del Mercato («fine prestito»); il messaggio d'acquisto lo dice chiaramente. Il giocatore comprato tiene le posizioni che aveva nella lista del mercato.
- **Da calciatore sei nella cronaca:** tiri, parate, pali e tiri fuori sono anche tuoi, più spesso se sei un attaccante e se stai giocando bene.
- **Coppe:** vigilia e conferenza stampa anche per le partite di coppa (Coppa Italia, coppe europee).
- **Posizioni:** la maggior parte degli attaccanti sono punte; le sigle ora sono PUNTA, ALA D, ALA S.
- **Cognomi coerenti:** gli avversari stranieri delle coppe (Norvegia, Svezia, Belgio, Turchia, Croazia… 30 paesi) hanno cognomi del loro paese, con qualche straniero.
- **Amichevoli:** si organizzano anche dalla pagina Calendario, dove compaiono insieme alle partite ufficiali; il messaggio del ritiro lo ricorda.
- **Scheda della società:** l'ultima formazione (con l'avversario e il risultato) o la formazione tipo.
- **Campionati:** pulsanti per paese (Italia, Inghilterra, Spagna, Germania, Francia, Portogallo, Olanda) e i risultati dell'ultima giornata sotto la classifica.

## V.0.16.2 — stanchezza e stress; un bug del rinnovo; controllo della rosa (fatto)
- **Stanchezza e stress** per ogni giocatore della tua squadra (0-100):
  - la stanchezza sale con i minuti giocati (di più con due partite nella stessa settimana, per i più anziani e per chi ha poca resistenza; il portiere si stanca poco) e con i carichi di allenamento, e scende con il riposo, le sedute di recupero e i giorni liberi;
  - lo stress sale con le partite di fila, le sconfitte, le critiche in conferenza stampa e per un titolare lasciato fuori, e scende con le vittorie e un buon morale;
  - in campo conta il livello di giornata: chi è stanco o teso rende meno; la stanchezza alta aumenta gli infortuni; troppi giocatori tesi abbassano il morale;
  - in Squadra ci sono le colonne Cond. (barra della condizione) e Stress, ordinabili; in Tattica la barra è accanto a ogni nome (⚡ per chi è sotto pressione); la formazione automatica fa riposare i più stanchi;
  - il preparatore atletico avvisa quando due o più titolari sono stanchi o tesi: è il momento del turnover.
- **Rinnovo:** accettare la conferma per la stagione dopo cambia solo il contratto. Prima chiudeva la stagione in corso a metà (statistiche e obiettivo della società azzerati, una riga «Promosso» in carriera).
- **Controllo della rosa:** se un giocatore esce dalla rosa senza un movimento di mercato, ora compare nei movimenti come «uscito (motivo da verificare)» e arriva un messaggio con il contesto, da segnalare. Nelle simulazioni non succede; serve a trovare il caso dell'attaccante sparito.
- **Metodo:** dopo ogni modifica, oltre ai test di sempre, gira un controllo di coerenza su più stagioni simulate (ogni entrata e uscita dalla rosa deve avere il suo movimento, niente valori rotti, niente doppioni).

## V.0.17.0 — mercato vero, prima parte (fatto)
- **Fattibilità dell'affare** in ogni riga del Mercato (allenatore) e della ricerca del DS: alta, media o bassa, con la percentuale e i motivi (titolare nella sua squadra, dovrebbe scendere di categoria, giocatore messo in vendita, svincolato, contratto in scadenza, fuori budget).
- **Ruolo previsto da noi** (titolare fisso, titolare, rotazione, riserva) come colonna e come filtro.
- **Filtri:** giocatori messi in vendita dalla loro società (più facili e un po' meno cari), disponibili in prestito, giovani delle serie inferiori (17-22 anni, costano poco e possono crescere).
- **Mercato chiuso:** si possono chiedere pareri, mandare osservatori e preparare le operazioni: il DS tratta appena si apre la finestra (messaggio «Trattativa pronta»). A mercato chiuso la fattibilità ragiona sul budget atteso.
- **Se i soldi non bastano** non è più un no secco. L'allenatore riceve dal DS fino a tre alternative:
  - contropartita tecnica (un nostro giocatore valutato più un conguaglio);
  - pagamento in 3 rate (serve la fiducia della società);
  - prestito con obbligo di riscatto.
  Il DS può offrire in 2 o 3 rate e aggiungere una contropartita tecnica all'offerta. Rate e riscatti si tolgono dai budget delle sessioni successive e si vedono nel Mercato.
- **Vivaio della società** (allenatore): 9 ragazzi di 16-19 anni che crescono durante la stagione. «Promuovi» li porta in prima squadra; «Aggrega» li convoca per una partita, per le emergenze, e poi tornano. A 20 anni o li promuovi o lasciano il club.
- **Amichevoli:** si cercano settimane libere nei sei mesi successivi (prima solo nelle dieci settimane dopo).
- **Cognomi stranieri:** niente doppioni nella stessa squadra.

## V.0.17.1 — recupero a giorni, riposo, avversari stanchi, salvataggi sicuri (fatto)
- **Recupero a giorni, non a clic:** la stanchezza sale il giorno della partita e cala ogni giorno (più in fretta con le sedute di recupero, più piano per i più anziani e con carichi pesanti); si vede risalire la condizione mentre scorri la settimana, e alla partita conta quanto è rimasto. Due partite ravvicinate pesano.
- **Riposo deciso da te** (Squadra → colonna Riposo): 2 giorni (salta gli allenamenti ma gioca), 1 o 2 settimane (salta anche le partite); «richiama» lo rimette a disposizione. Chi è a riposo non entra in formazione né in panchina.
- **Stanchezza e stress per tutti:**
  - le altre squadre hanno stanchezza e stress di squadra: salgono con le partite, comprese le coppe, e con le sconfitte, e pesano sulla loro forza in ogni partita, in tutte le modalità;
  - si vedono nella scheda della società e prima del calcio d'inizio;
  - da dirigente e da presidente ci sono condizione e stress di ogni giocatore della rosa.
- **Salvataggi sicuri:**
  - se la partita è aperta in due schede, quella rimasta indietro smette di salvare e chiede di ricaricare (prima l'ultima che salvava riportava indietro rosa e impostazioni);
  - se un salvataggio non riesce, un avviso lo dice.
- **Vice capitano** in Tattica, accanto a capitano e tiratori.
- **DS a mercato chiuso:** l'offerta si prepara e parte all'apertura della finestra.
- **Correzione:** le tabelle del DS e del presidente si erano rovinate per un conflitto di stile introdotto con il nuovo Mercato; sistemate.

## V.0.17.2 — l'anagrafe anche per l'allenatore (fatto)
- **La tua prima squadra è fatta di giocatori veri dell'anagrafe**, gli stessi delle schede e delle altre carriere. Ogni giocatore della rosa è collegato al suo posto nell'anagrafe.
- **Il mercato pesca dall'anagrafe**, al posto dei giocatori generati:
  - le rose delle categorie vicine;
  - gli svincolati;
  - i giovani delle serie inferiori;
  - l'estero, tramite gli osservatori.
  Le ricerche degli osservatori segnalano giocatori reali. Se nel frattempo un giocatore firma con un'altra squadra, il DS te lo dice.
- **Rosa e anagrafe restano allineate:**
  - chi compri entra nel club anche nell'anagrafe;
  - chi parte va dove l'hai mandato (cessione, prestito, contropartita, riscatto, fine prestito) o tra gli svincolati;
  - chi si ritira esce;
  - livello ed età coincidono.
- **Le altre squadre fanno mercato tra loro ma non toccano la tua**, e non ti cambiano l'allenatore: crescita, contratti e ritiri della tua rosa li gestisce la tua carriera.
- **Salvataggi di prima:** al primo caricamento viene creata l'anagrafe e la tua rosa ci entra così com'è, senza perdere nessuno.
- **Controllo di coerenza:** ogni settimana verifica anche che rosa e anagrafe coincidano.

## V.0.17.3 — prime e seconde squadre; pagelle in Squadra (fatto)
- **Seconde squadre collegate alla prima:** Bergamo Nerazzurra, Milano Nerazzurra e Torino Bianconera con le loro Under 23 (Serie C), e Milano Rossonera con Milan Futuro (Serie D).
  - La seconda squadra non può giocare nella stessa categoria della prima né sopra: se sale troppo resta sotto e cede il posto alla migliore di quella categoria. Se la prima retrocede al suo livello, scende. Un messaggio spiega ogni caso.
  - I giocatori passano da una squadra all'altra senza trasferimento. Nella seconda squadra giocano i giovani fino a 23 anni, con al massimo 4 fuoriquota.
  - Da allenatore si gestisce nel Mercato e da DS in Rosa e contratti: «Porta in prima squadra» e «Manda giù a giocare». I passaggi finiscono nei movimenti.
  - A fine stagione le altre società richiamano dalla seconda squadra i giovani migliori e ci mandano chi gioca poco.
  - La scheda della società indica la sua seconda squadra o la sua prima squadra.
- **Squadra (allenatore):**
  - colonna con le ultime 5 pagelle di ogni giocatore, colorate (verde da 7, rosso sotto il 6);
  - media voto della stagione, con il numero di partite;
  - attributi mostrati come numeri interi.
- **Scheda della società:** l'ultima formazione viene dalla rosa vera. Se la partita archiviata è di prima che la rosa fosse quella dell'anagrafe, compare la formazione tipo presa dalla rosa.

## V.0.17.4 — filtro Posizione del DS (fatto)
- In «Cerca giocatori» (DS) il filtro Posizione si azzerava subito dopo la scelta (il valore veniva letto come un numero): ora resta e filtra i giocatori naturali o adatti in quella posizione. Il filtro del Mercato dell'allenatore era già a posto.

## V.0.18.0 — campo e crescita; il DS e le cifre (fatto)
- **In partita, le formazioni delle due squadre con il voto in tempo reale.** Il voto si muove con gol, assist, tiri, parate (per i portieri), cartellini, l'andamento del risultato e la prestazione; chi entra dalla panchina è segnato.
- **Allenamento individuale** (Squadra → Individuale):
  - una posizione da imparare: l'adattamento sale settimana dopo settimana, più in fretta per i giovani e con un allenatore bravo;
  - oppure un aspetto da migliorare: tecnica e passaggio, tiro, difesa, fisico, testa, portiere.
- **Crescita legata a minuti e allenamento:** i giovani fino a 24 anni crescono verso il loro potenziale più in fretta se giocano, se l'allenatore è bravo con i giovani e con l'allenamento individuale; dai 31 anni chi non gioca cala un po'. Giocare in una posizione la insegna.
- **Intesa in campo** (Tattica): le coppie di compagni vicini nella tua disposizione si intendono sempre meglio giocando insieme. Le vedi con una barra (affiatati, si conoscono, da rodare, quasi sconosciuti) e contano nella forza della squadra.
- **Numeri di maglia:** a inizio stagione si decide come assegnarli: chi è da più tempo sceglie per primo, asta con il ricavato in beneficenza, sorteggio o decidi tu. Ognuno ha il suo numero preferito; in Squadra il numero si cambia (se è già preso, i due si scambiano); il portiere titolare ha l'1.
- **DS, il budget al momento giusto:** il budget della nuova stagione arriva all'apertura del mercato estivo (1° luglio) e non più a settembre. Prima a luglio restava solo l'avanzo e le offerte non andavano in porto.
- **DS, cifre leggibili:** sotto ogni cifra da digitare c'è l'importo scritto per esteso (si vedono gli zeri), con l'avviso se supera il budget. Nelle trattative c'è anche il valore di mercato del giocatore.
- **DS, richieste più giuste:** la società che vende chiede il valore del giocatore, un po' di più per un titolare (+15%) o il migliore della rosa (+15%), un po' di più a un club più grande e un po' meno a uno più piccolo, mai oltre una volta e mezza il valore. Prima i rincari si sommavano fino a 2-3 volte.

## V.0.19.0 — la stagione sportiva dal 1° luglio al 30 giugno; correzioni (fatto)
- **Stagione sportiva 1/7 – 30/6:**
  - fine campionato (inizio giugno): classifiche, playoff, playout, promozioni e retrocessioni;
  - 1° luglio: scadono i contratti, finiscono i prestiti (si rientra o si riscatta), si ritira chi smette, crescono i giocatori dell'anagrafe, si sistemano le seconde squadre; arriva il budget del DS; l'intestazione passa alla nuova stagione («Stagione 2027/28 · precampionato»);
  - metà luglio: sorteggio dei calendari della stagione successiva, con il messaggio delle prime giornate e il Calendario già della nuova stagione; a settembre si gioca esattamente quel calendario.
  Il calendario delle partite e delle coppe resta quello di prima.
- **DS e presidente in partita:** sotto le formazioni ci sono il modulo, l'allenatore e il suo stile per tutte e due le squadre (per l'allenatore: la tua disposizione con e senza palla). La partita non si apre più già finita quando c'è il «Via!».
- **Relazione dell'osservatore del DS:** stelle scritte bene (★★★½☆) invece del codice; un giocatore non viene più confrontato con sé stesso; se è già tuo, lo dice.
- **Dopo un esonero:** le pagine Squadra, Allenamento e Partita non vanno più in errore.

## V.0.19.1 — prepartita e dopopartita (fatto)
- **Prima della partita:** le due formazioni ufficiali una accanto all'altra (numero, nome, reparto), con modulo, allenatore, stile e condizione della squadra, e la panchina. Sul campo i giocatori sono schierati nella propria metà con il nome sotto. Si parte con il pulsante «📣 Fischio d'inizio». Prima del fischio non si vede niente della partita: cronaca vuota, statistiche a zero, niente voti né minuti in campo (prima il pannello «Tu» rivelava già quando saresti uscito).
- **A fine partita, il riepilogo:** risultato, possesso, tiri, angoli e migliore in campo; per ogni squadra marcatori con i minuti, assist, ammoniti, espulsi e sostituzioni; le formazioni finali con chi è uscito (↓ minuto) e chi è entrato al suo posto (↳ ↑ minuto), con icone di gol, assist e cartellini e il voto di tutti (s.v. chi ha giocato meno di un quarto d'ora). In fondo «Continua ▶» (va avanti come il pulsante in alto) e «Rivedi la partita». Vale in tutte le modalità: calciatore, allenatore, DS e presidente, campionato e coppe.
- **Voti coerenti:** da allenatore i voti del riepilogo sono quelli che finiscono nella rosa (ultime 5 e media stagionale), subentrati compresi; prima i voti della rosa erano calcolati a parte. Anche senza guardare la partita.
- **Correzione:** da allenatore, a fine partita, risultava a volte un cambio «entri tu» con il tuo nome: il tabellino del calciatore veniva usato anche per l'allenatore.

## V.0.19.2 — lo staff tecnico (fatto)
- **Persone vere intorno all'allenatore:** allenatore in seconda, collaboratori tecnici, preparatori atletici, preparatore dei portieri, match analyst, medico sociale, fisioterapisti, mental coach, nutrizionista, team manager. Ognuno ha nome, età, provenienza, qualità (stelle), ingaggio e contratto.
- **Quanti e quali dipende dalla categoria:** in Serie A fino a 19 persone (15 di solito), in Terza Categoria il vice e poco altro. Le squadre giovanili hanno vice, preparatore, preparatore dei portieri e fisioterapista.
- **Budget della società per lo staff;** con la richiesta «Più budget per lo staff» +25% e un posto in più per collaboratore e match analyst.
- **Effetti rispetto allo staff normale della categoria** (lo staff standard vale come prima, meglio aiuta, peggio toglie), riassunti in cima alla pagina:
  - allenamenti più efficaci (collaboratori, vice, preparatori); rischio infortuni (preparatore, medico, fisioterapisti, nutrizionista);
  - tempi di recupero dagli infortuni più brevi (medico e fisioterapisti); recupero dalla stanchezza più veloce (preparatore e nutrizionista); stress che cala più in fretta (mental coach);
  - crescita dei giovani (collaboratori) e dei portieri (preparatore dei portieri); un po' di forza in più in partita (vice, preparatore dei portieri, collaboratori); morale (team manager);
  - il match analyst prepara ogni partita: piccolo vantaggio e una riga nel prepartita;
  - all'intervallo il vice ti dà un consiglio secondo il risultato e i tiri (più è bravo, più ci prende).
- **Pagina Staff** (primo allenatore): candidati per ruolo (si aggiornano ogni mese, con la disponibilità a venire), ingaggi, rinnovi, «Lascia andare», licenziamenti con buonuscita (metà dell'ingaggio, tolta dal budget della stagione).
- **Contratti:** scadono il 30 giugno; ad aprile arriva l'elenco; chi non lasci andare la società lo rinnova; i posti che la categoria ha di solito, se restano scoperti, li copre la società.
- **Fedelissimi** (fino a tre, ⭐): ti seguono quando cambi squadra o ti aspettano se resti senza panchina.
- **DS, direttore tecnico e presidente:** lo staff dell'allenatore del club nella pagina Staff tecnico (presidente: Allenatore e DS), con gli stessi effetti sulla forza e sulla condizione della rosa. Il presidente lo paga dal bilancio.

## V.0.20.0 — statistiche vere, rosa del DS completa, prima e seconda squadra (fatto)
- **Statistiche partita per partita per tutti i giocatori dell'anagrafe:** ogni partita delle prime squadre (campionati italiani ed esteri, coppe nazionali ed europee) assegna presenze (da titolare o subentrato), gol, assist, pagella e cartellini. Gioca chi è più forte, con un po' di turnover; segna di più chi attacca ed è più bravo. La partita che guardi in 2D vale esattamente per quello che si è visto nel riepilogo. Prima i numeri si stimavano a caso a fine stagione: ora lo storico delle carriere ha i numeri veri. È la base per le classifiche marcatori e assist.
- **Rosa del DS e del presidente:** oltre a condizione e stress, le ultime 5 pagelle colorate, la media voto, presenze, gol, assist, la nazionalità, capitano (C) e vice (VC). Nella scheda di ogni giocatore (tutte le modalità) il riquadro della stagione: presenze (da titolare), gol, assist, media, ultime pagelle, cartellini.
- **Capitano e vice nelle formazioni:** C e VC nel prepartita e nel riepilogo (per la tua squadra da allenatore quelli scelti in Tattica; per le altre chi è da più tempo nel club, titolare, con più personalità). Se il capitano non gioca la fascia va al vice.
- **Omonimi:** se in una squadra ci sono due giocatori con lo stesso cognome, in formazione, cronaca e riepilogo compare l'iniziale del nome (D. Gallo).
- **Numeri di maglia:** chi entra dalla panchina non ha più lo stesso numero di un compagno in campo.
- **Prima e seconda squadra, anche quando la seconda è tua:** a fine stagione e a gennaio la prima squadra richiama i giovani della seconda più pronti (meglio delle sue riserve) e manda giù i giovani che non giocano; il DS, il presidente o l'allenatore della seconda ricevono la notizia. Fuoriquota: al massimo 4 giocatori sopra i 23 anni; le seconde squadre non tue lasciano andare i più anziani, la tua riceve l'avviso. I nuovi giocatori delle seconde squadre sono giovani.
- **Niente presidenza delle seconde squadre:** il presidente è quello della prima; non vengono più offerte né messe in vendita.

## V.0.20.1 — il DS in stagione (fatto)
- **Il mister** (nuova pagina per DS e direttore tecnico): rapporto con l'allenatore (0-100), che sale con le vittorie e quando lo sostieni e scende se gli imponi le tue scelte. Riunione:
  - **Fallo giocare:** chiedi di far giocare un giocatore nella prossima partita di coppa, di campionato o nella prossima in generale (per valutarlo o dargli una possibilità). Il mister accetta o no secondo il rapporto, la competizione e quanto il giocatore è indietro; se accetta lo mette davvero in formazione e dopo la partita ti racconta com'è andato (minuti, voto, gol, giudizio).
  - **Confronto sulla squadra:** chi va forte e chi delude (medie voto vere), il reparto più debole rispetto alle altre del campionato, cosa gli servirebbe, il giovane che gli piace.
  - **Indicazioni sulla gestione:** come crede lui, più spazio ai giovani (un paio di under 22 in campo), punta sui titolari, turnover (chi è stanco riposa, in coppa giocano le seconde linee).
- **Ti cercano:** il mister che chiede un rinforzo (lo cerchi, gli dici di arrangiarsi o gli proponi un giovane), il giocatore scontento che gioca poco (parli con il mister, lo metti sul mercato, gli dici di aspettare), la lite tra il mister e un giocatore, il procuratore che propone un suo assistito.
- **Osservatori in missione nel mondo, in qualsiasi momento** (pagina Osservatori): zona (Italia per aree, Inghilterra, Spagna, Germania, Francia, Portogallo, Olanda, Sud America, Africa, Europa dell'Est, Scandinavia, Benelux e Alpi), ruolo ed età massima. Tornano in 2-4 settimane con 3-5 segnalati; la qualità dipende da quanto sai valutare. Dai paesi senza campionato nel gioco arrivano talenti di club stranieri con nomi del paese: firmano con noi pagando il cartellino al loro club (restano disponibili circa quattro mesi); in Cerca giocatori «Talenti all'estero».
- **Settore giovanile anche per il DS:** pagina Vivaio con i ragazzi e la promozione in prima squadra.
- **Mercato della società, stagione per stagione:** acquisti e arrivi, cessioni e partenze, con provenienza, tipo di operazione, cifre, speso, incassato e saldo. Per il DS e il presidente (pagina Mercato della società), per l'allenatore nella pagina Mercato, per tutti nella scheda di ogni società. Si tengono le ultime due stagioni di tutte le società e tutto lo storico di quelle in cui sei stato.
- **Mercato meno facile:**
  - gli svincolati forti non restano a spasso: ogni settimana a mercato aperto le società del loro livello se li contendono;
  - uno svincolato chiede l'ingaggio della categoria del suo livello e non scende di tre categorie;
  - i gioielli dei vivai (fino a 21 anni, potenziale molto sopra la squadra) costano fino al doppio, e i migliori non sono in vendita.

## V.0.20.2 — giocatori più ricchi, in tutte le modalità (fatto)
- **Stile di gioco oltre alla posizione**, ricavato dagli attributi: portiere tra i pali, di movimento o dominatore dell'area; difensore centrale marcatore, impostatore, colosso aereo o veloce in copertura; terzino di spinta, difensivo o crossatore; mediano incontrista o regista basso; centrocampista box to box, regista o tuttocampista; mezzala incursore o di qualità; trequartista fantasista, rifinitore o seconda punta; esterno tornante, dribblatore o crossatore; ala dribblatrice, che accentra e tira, velocista; punta di peso, rapace d'area, falso nove, attaccante di profondità. Si vede sotto la posizione in tutte le tabelle (Squadra, Tattica, Mercato, Cerca giocatori, rosa del DS) e nelle schede; in Cerca giocatori c'è il filtro.
- **Prima e seconda nazionalità** con la bandiera, nelle rose e nelle schede (oriundi e figli di famiglie arrivate da fuori; sempre le stesse per lo stesso giocatore).
- **Stranieri nelle squadre italiane:** i giocatori nuovi dell'anagrafe sono stranieri con nome e cognome del loro paese con una probabilità che cresce con la categoria (oltre metà in Serie A, un terzo in B, pochi nei dilettanti). Nelle partite nuove le rose partono così; nei salvataggi di prima arrivano man mano.
- **Carriera più ricca per tutti:** nella scheda di ogni giocatore la stagione in corso e lo storico con presenze, gol, assist e media voto; i trasferimenti con le cifre; i trofei (campionati vinti, coppe nazionali ed europee, per chi ha giocato).
- **Ex compagni e ex allenatori:** prima di una partita, se nella squadra avversaria c'è qualcuno con cui hai passato almeno due stagioni nello stesso club (da calciatore, allenatore o dirigente) arriva una notizia e nel prepartita è segnato «ex»; lo stesso per l'allenatore avversario. Se un ex compagno arriva nella tua squadra, te lo dicono.

## V.0.20.3 — smartphone (fatto)
- **Posta:** il messaggio aperto sta sopra, a tutta larghezza, e l'elenco sotto (prima erano affiancati e il testo andava a capo parola per parola); toccando un messaggio si torna in cima.
- **Pulsante Continua sempre a portata di pollice:** fisso in basso, largo.
- **Intestazione più compatta**, testo leggermente più piccolo, niente scritta della versione in basso.
- **Tutte le pagine in una colonna**; le tabelle larghe scorrono di lato dentro la loro scheda; le finestre delle schede si scorrono.

## V.0.20.4 — correzione (fatto)
- **DS senza incarico:** aprendo in Posta una vecchia trattativa dopo aver perso il posto, la pagina andava in errore (mancava il budget). Ora la trattativa risulta chiusa.
- **Età del DS:** in una simulazione di quattro stagioni dalla Panoramica (67 → 71 anni) l'età avanza di un anno per stagione; non riprodotto.

## V.0.21.0 — la partita 2D rifatta (fatto)
Il racconto della partita (azioni, passaggi, tiri, gol, risultati) è lo stesso: cambia come si vede.
- **Movimento fluido:** ogni giocatore corre verso il suo posto con una velocità massima, niente più scatti quando cambia il possesso. La squadra passa gradualmente dalla forma d'attacco a quella difensiva e scivola verso il lato della palla; chi riceve va incontro al pallone, l'avversario più vicino pressa; il portiere segue la palla.
- **Niente salti tra un'azione e l'altra** nella velocità «Azioni salienti»: nei momenti senza occasioni la partita va avanti veloce (con la scritta ⏩), poi rallenta quando arriva l'azione.
- **Il pallone** parte veloce e rallenta; i lanci lunghi, i cross e i tiri si alzano, con l'ombra a terra e la scia sui tiri; dopo un gol resta in rete e poi torna a centrocampo.
- **Grafica:** erba tagliata a strisce con luce, tutte le linee (lunette, dischetti, bandierine), porte con la rete; maglie con il disegno vero della divisa (strisce, bande, metà, diagonale, fascia, maniche) e il numero leggibile; chi ha la palla ha il nome sopra; disegno nitido sugli schermi ad alta densità.
- **Tabellone** con i colori delle due squadre, il risultato e il tempo; scritte per gol (con il marcatore e il colore della squadra), parate, pali, cartellini (con il nome) e calci d'angolo.

## V.0.22.0 — più squadre, salvataggio in IndexedDB, velocità della partita, pulsanti nelle relazioni (fatto)
- **Più squadre, più vicine ai numeri veri:** Eccellenza 28 gironi (448 squadre, come i 28 gironi reali), Promozione 20 gironi (320), Prima Categoria 16 (256), Seconda 12 (192), Terza 8 (128). In tutto circa 1.600 club italiani (prima circa 500) e oltre 43.000 giocatori nell'anagrafe. Le squadre in più hanno i nomi veri raccolti (Eccellenza e Promozione) e poi nomi generati dalle città. I salvataggi di prima si completano a fine stagione: i nuovi club entrano e i gironi si rifanno (provato: categorie piene e stabili nelle stagioni seguenti).
- **Salvataggio dell'anagrafe in IndexedDB:** con tante squadre localStorage (5 MB) non basta più. L'anagrafe si salva in IndexedDB, senza compressione (molto più veloce: circa 0,3 secondi invece di 3), e si legge all'apertura della pagina; se il browser non ha IndexedDB si usa localStorage come prima. La partita (posta, carriera…) resta in localStorage. L'esportazione è la stessa.
- **Velocità della partita come in FM:** due selettori, «Azioni» (lente, normali, veloci, velocissime) e «Tra un'azione e l'altra» (salta, velocissimo, veloce, normale, come le azioni per vedere tutta la partita). Le scelte restano per le partite dopo.
- **Correzione:** dalla V.0.20.2 la nazionalità dei giocatori aveva preso il nome di una funzione già usata per i paesi dei club esteri: da calciatore all'estero i messaggi sull'ambientamento dicevano «in undefined». Sistemato.
- **Relazioni degli osservatori con i pulsanti:** in Posta, sotto la relazione o le segnalazioni, ci sono i giocatori con «Tratta» e «Obiettivi» (DS) o «Chiedi al DS» e «In prestito» (allenatore): non si perde il nome cambiando pagina.

## V.0.23.0 — calendari veri, turni infrasettimanali, classifiche dei giocatori, Pallone d'Oro, arbitri (fatto)
- **Turni infrasettimanali e soste vere:** i campionati di vertice (Serie A, Serie B e le prime divisioni estere) si fermano nelle soste per le nazionali (inizio settembre, ottobre, novembre, fine marzo); i dilettanti (dalla Serie D in giù) e la Bundesliga fanno la sosta natalizia. Se le domeniche non bastano si gioca anche il mercoledì: due turni infrasettimanali in Serie A, quattro in Serie D, molti in Championship.
- **Errore corretto:** prima le giornate in più finivano nella stessa settimana di un'altra e non si giocavano: la Serie D chiudeva con 32 partite su 34, la Championship con 38 su 46, la Segunda División con 38 su 42. Ora tutte le squadre giocano tutte le partite (controllato in tutte le modalità).
- **La partita del mercoledì** passa dalla stessa strada di quella della domenica: formazione, voti, 2D con prepartita e riepilogo, conferenze, statistiche. Nella pagina Partita ci sono le due partite della settimana; nel Calendario il turno infrasettimanale è segnato.
- **Classifiche dei giocatori** in Campionati per ogni campionato e girone: marcatori, assist, media voto (con un minimo di voti).
- **Premi di fine stagione** (a luglio): Pallone d'Oro tra tutti i giocatori dei campionati del gioco (gol, assist, media, livello del campionato, trofei della stagione), con la classifica dei primi dieci; Golden Boy (under 21); capocannoniere di ogni campionato. Vanno nei trofei dei giocatori; da calciatore puoi vincerli anche tu (e vieni avvisato se sei tra i candidati). Albo d'oro in Campionati.
- **Arbitri:** ogni partita della tua squadra ha arbitro (con la sezione), assistenti e quarto uomo, e in Serie A e B il VAR, presi da elenchi fissi per paese e livello. Nel prepartita e nel riepilogo, con le partite che ha già diretto con te e i cartellini.

## V.0.23.1 — Le nazionali di tutti i paesi
- **Circa 100 nazionali** (UEFA, CONMEBOL, CAF, CONCACAF, AFC) con forza storica e ranking Elo che si muove con i risultati. L'Italia pesa anche il valore reale dei convocati.
- **Convocati veri dall'anagrafe** (23 per l'Italia; per gli altri paesi solo chi, nei nostri campionati, è all'altezza: gli altri giocano all'estero). Presenze e gol in nazionale per giocatore.
- **Calendario a cicli:** soste di settembre, ottobre, novembre, marzo e giugno (due partite ciascuna).
  - Stagione prima del Mondiale: qualificazioni in tutte le confederazioni, poi Mondiale a 32 in estate (paese ospitante qualificato).
  - Stagione prima dell'Europeo: qualificazioni europee, poi Europeo a 24 e Coppa America (con 6 invitate) in estate.
  - Altri anni: Nations League (leghe A-D, gironi da 4 in autunno, finale a quattro a giugno).
  - Coppa d'Africa a gennaio (anni dispari): i giocatori africani lasciano i club per quattro settimane e saltano le partite (da allenatore risultano indisponibili).
- **Tutte le modalità:** pagina «Nazionali» nei menu di calciatore, allenatore e dirigente (paese, ranking, gironi e partite, tornei, convocati, albo d'oro). Club: notizia dei propri convocati a ogni sosta.
- **Da calciatore:** con la Nazionale maggiore giochi le partite vere dell'Italia (qualificazioni, Nations League, tornei); trofeo in carriera se l'Italia vince con te. Le giovanili restano come prima.

## V.0.23.2 — rappresentativa, campionati da caricare (fatto)
- **Rappresentativa regionale (calciatore, 13-18 anni):** dopo il raduno la settimana dopo si sa se giochi; c'è l'amichevole contro un'altra regione, con risultato, voto e gol. Chi va bene viene chiamato in primavera al Torneo delle Regioni: girone, semifinale e finale, con il trofeo se si vince. Gli osservatori dei club professionistici in tribuna possono offrirti un posto nel loro settore giovanile. Presenze e gol nel riquadro Nazionale della Carriera. Prima la storia si fermava alla convocazione.
- **Campionati da caricare, come in FM (nuova carriera, punto 4):** per ogni categoria italiana dalla Serie D in giù e per ogni paese estero si sceglie:
  - **giocato:** rose complete, giocatori con statistiche, mercato;
  - **solo risultati:** partite, classifiche, promozioni e coppe con la forza dei club, senza giocatori;
  - **ignorato** (solo estero): il campionato non c'è e in Europa le sue squadre diventano squadre generiche.
  Preimpostazioni: tutto giocato, equilibrato (Prima, Seconda e Terza solo risultati), leggero (dalla Promozione in giù solo risultati, estero giocato solo Inghilterra e Spagna: circa 21.000 giocatori invece di 43.000). Con la stima dei club e dei giocatori caricati.
- **La tua squadra ha sempre la rosa:** se tu o la tua squadra arrivate in un campionato «solo risultati», nasce la rosa di tutto il vostro girone (avversari veri e un mercato da cui pescare). Le squadre che salgono in un campionato giocato ricevono la rosa; chi scende la tiene. I salvataggi di prima giocano tutto, come prima.
- **Dati dei campionati del mondo (in raccolta):** 27 paesi in `data/leagues/` (piramidi, club veri, regole, coppe, date di mercato) per la prossima versione: Inghilterra, Spagna, Germania, Francia, Portogallo, Olanda, Belgio, Scozia, Turchia, Svizzera, Austria, Grecia, Brasile, Argentina, Stati Uniti e le prime divisioni di altri 12 paesi.

## V.0.24.0 — i campionati del mondo dai dati veri (fatto)
- **27 paesi, 1.104 club veri** generati dai dati raccolti (`data/leagues/`, con `tools/build_world.py`): Inghilterra (Premier League → National League North/South, 6 livelli), Spagna (LaLiga → Segunda Federación a 5 gironi), Germania (fino alla 3. Liga), Francia (fino alla Ligue 3), Portogallo (fino alla Liga 3), Olanda, Belgio, Scozia (4 livelli), Turchia, Svizzera, Austria, Grecia, Brasile (Série A, B, C), Argentina, Stati Uniti (MLS e USL Championship, con le conference), e le prime divisioni di Repubblica Ceca, Danimarca, Croazia, Ucraina, Polonia, Serbia, Norvegia, Svezia, Romania, Messico, Giappone, Arabia Saudita.
- **Nomi:** nei campionati professionistici nome modificato come per i club italiani (città in italiano + colori sociali: «Londra Rossa», «Manchester Celeste», «Dortmund Giallonera»); dilettanti e semiprofessionisti con il nome vero; le seconde squadre prendono il nome della prima con «B». Colori di maglie e stemmi dai colori sociali veri. Forza nel campionato stimata dalla capienza dello stadio.
- **Gironi:** ogni girone è un campionato a sé (es. Primera Federación — Gruppo 1).
- **Promozioni e retrocessioni del paese, per tutte le categorie:** retrocessioni dirette per girone, playoff dalla 3ª alla 6ª (Inghilterra, Spagna, Turchia; finale a Wembley in Inghilterra), spareggi andata e ritorno (Germania, Francia, Portogallo, Olanda, Scozia, Svizzera), promozione delle prime dei gironi e delle migliori seconde; i club che cambiano categoria riempiono i gironi rimasti scoperti. Campionati chiusi (MLS) senza retrocessioni. Classifiche colorate con le zone e la legenda di ogni categoria.
- **Coppe europee:** posti per paese (dai 4 di Inghilterra, Spagna e Germania a 1 per i paesi minori); oltre le 36 squadre restano fuori i più deboli. I paesi ignorati diventano squadre generiche.
- **Campionati piccoli** (10 squadre, Scozia): quattro sfide a stagione.
- **Scelta all'avvio per paese:** giocato tutto, prime due divisioni, solo la prima, solo risultati, ignorato. Consigliato: i sei paesi storici con le prime due divisioni giocate, Belgio, Scozia, Turchia, Svizzera, Austria e Grecia con la prima, gli altri solo risultati (circa 46.000 giocatori, come prima). Tutto giocato: circa 65.000.
- **Giocatori dei nuovi paesi** con nomi e cognomi del paese (e la bandiera).
- **Correzione:** da allenatore, se l'esonero arrivava con la partita del mercoledì, la partita del weekend andava in errore.
- I salvataggi di prima tengono il loro mondo estero (sei paesi); il nuovo mondo vale per le carriere nuove.

## V.0.24.1 — categorie inferiori estere, salvataggi grandi, premi e mister (fatto)
- **Categorie inferiori dai dati della seconda raccolta: 3.224 club esteri in 27 paesi** (prima 1.104). Tra le altre: Step 3 e Step 4 inglesi (12 divisioni), Tercera Federación (18 gironi), Regionalliga e parte dell'Oberliga, National 1 e National 2 francesi, Campeonato de Portugal, Tweede e Derde Divisie, le divisioni belghe, Highland e Lowland League, TFF 2. e 3. Lig, Promotion League svizzera, Regionalliga austriaca, Gamma Ethniki, Série D brasiliana, Primera B e Federal A argentine, USL League One e MLS Next Pro, seconde e terze divisioni dei paesi che avevano solo la prima. Due campionati allo stesso livello diventano gironi dello stesso livello. Regole di promozione e retrocessione per ogni passaggio (quelle non note: retrocedono abbastanza squadre da promuovere le prime di ogni girone sotto).
- **Dati giovanili raccolti** (in `data/leagues/`, per le prossime versioni): campionati giovanili di tutti i 27 paesi e dell'Italia (Primavera 1-2-3-4, Under 18-14, Juniores Nazionale), con le rose dei gironi dove pubblicate (División de Honor Juvenil, Primavera, Under 17-15 A e B, U19 e U17 tedesche, Premier League 2, U19 e U17 francesi).
- **Salvataggi grandi:** se la partita supera lo spazio di localStorage va in IndexedDB (localStorage tiene un segnaposto); con «Tutto giocato» (circa 115.000 giocatori) la stima avvisa che è pesante.
- **Premi nelle date vere:** a fine campionato i capocannonieri; a inizio agosto i 30 candidati al Pallone d'Oro; a fine settembre la cerimonia del Pallone d'Oro (che prende l'anno: Pallone d'Oro 2027 per la stagione 2026/27); a metà novembre il Golden Boy. Prima tutto arrivava a giugno.
- **Il mister nel calcio a 3, 5, 7 e 9:** nella presentazione del nuovo allenatore e nella sua scheda compare la disposizione del formato in cui si gioca (es. Pulcini 7 contro 7 con il 2-3-1), ricavata dal suo modulo preferito; prima compariva il modulo a 11 (5-3-2).

## V.0.25.0 — il settore giovanile vero, uguale per tutte le modalità (fatto)
- **Un solo settore giovanile per tutte le modalità:** i ragazzi sono nell'anagrafe come gli altri giocatori. Da calciatore sono i tuoi compagni; da allenatore delle giovanili la tua rosa; da allenatore della prima squadra il vivaio da cui promuovere e aggregare; da DS e presidente il vivaio da promuovere. Stessi ragazzi, stesse squadre, stessi campionati, stesse regole.
- **Squadre per società** (per anno di nascita, stagione 2026/27): Serie A e B Primavera, Under 18, 17, 16, 15, 14; Serie C Primavera, Under 17, 16, 15; Serie D e dilettanti Juniores, Allievi, Giovanissimi. Ragazzi veri per tutte le società professionistiche (circa 10.700) e, tra i dilettanti, per la tua società in qualsiasi modalità.
- **Campionati nazionali** giocati ogni settimana in tutte le modalità: Primavera 1 (20), 2, 3 e 4 a gironi con promozioni e retrocessioni (il livello resta alla società) e lo scudetto con i playoff; Under 18 Serie A; Under 17, 16, 15 e 14 di Serie A e B (3 gironi per area) e Under 17, 16, 15 di Serie C (4 gironi), con le fasi finali. Dilettanti: Juniores Nazionale per la Serie D, regionali e provinciali con promozioni e retrocessioni.
- **Fine stagione uguale per tutti:** ogni ragazzo passa nella squadra della sua età; chi esce dall'età della Primavera/Juniores sale in prima squadra se è all'altezza (al massimo quattro per società), altrimenti lascia il club e diventa svincolato; nell'annata più piccola arrivano i nuovi. Presenze, gol e titoli dei ragazzi. Il vivaio generato a caso delle versioni precedenti (allenatore, DS) è sostituito.
- **Nuova pagina «Settore giovanile»** (calciatore, allenatore, DS e presidente): squadre della società con età e numero di ragazzi, rosa con livello (stimato per le altre società), margini di crescita, presenze e gol, classifica del campionato; si possono vedere i settori giovanili delle altre società. Pulsanti Promuovi, Aggrega (allenatore) e Lascia andare dove spetta.
- **Seconde squadre senza settore giovanile** (Under 23, Futuro): le offerte delle giovanili sono della prima squadra; chi era nelle giovanili di una seconda squadra passa a quelle della prima.
- **Compagni da una stagione all'altra:** nelle giovanili restano insieme i ragazzi della stessa annata (prima si teneva a caso l'80% di tutti, anche di chi passava alla categoria superiore).
- **Prepartita 2D nelle giovanili:** l'allenatore è quello della squadra giovanile (quello nuovo, se è cambiato) con la disposizione del formato (es. 9 contro 9, 3-3-2); prima compariva l'allenatore della prima squadra con il modulo a 11.
- **Capitano e vice anche nella tua squadra da calciatore** (con la tua fascia, se ce l'hai) e nelle giovanili.
- **Numeri di maglia nell'attività di base** (fino agli Esordienti): progressivi, titolari da 1 in poi e poi la panchina.
- **Gruppo WhatsApp:** «nel gruppo sono entrati…» invece di «c'erano… presenti».

## V.0.25.1 — la partita: comandi, campo, cronaca, tempi, arbitri (fatto)
- **Comandi:** prima del fischio d'inizio stanno nel riquadro delle formazioni (niente doppioni); durante la partita sotto il campo, a icone con la spiegazione al passaggio del mouse (pausa, dall'inizio, risultato finale, velocità delle azioni ⚡, velocità tra un'azione e l'altra ⏩, guarda dal vivo 📺, esci).
- **Campo con le misure del formato:** 3 contro 3 (25×16 m), 5 contro 5 (40×25), 7 contro 7 (55×36), 9 contro 9 (65×45), 11 contro 11 (105×68), con aree, dischetto, porte e cerchio in proporzione; nei campi piccoli i giocatori si vedono più grandi.
- **Una sola pagella:** a fine partita i voti accanto al campo sono quelli del riepilogo (anche chi è uscito, s.v. chi ha giocato poco); il tuo voto è lo stesso dappertutto.
- **Cronaca completa e dal vivo:** tutti gli episodi (gol, tiri, parate, pali, angoli, cartellini, cambi, fine dei tempi), dal più recente, e si scorre anche a fine partita. Il tuo nome è il tuo cognome (in campo, in cronaca, negli assist).
- **Come nascono i gol:** sotto ogni gol una riga sull'azione (cross dalla fascia e colpo di testa, filtrante, uno-due, tiro da fuori, mischia dopo l'angolo, rigore, punizione…), coerente con l'assist.
- **Attività di base (fino agli Esordienti), con le regole FIGC:** tre tempi (10' Piccoli Amici, 12' Primi Calci, 15' Pulcini, 20' Esordienti), ogni tempo è una partita a sé e il risultato è la somma dei tempi (vinto 1 punto, pareggio 1 a testa); nei primi due tempi tutti i convocati giocano un tempo intero (chi è in panchina nel primo gioca il secondo), nel terzo il mister sceglie; i cambi si vedono in cronaca, sul campo e nel riepilogo; niente cartellini. Tabellone, cronaca e riepilogo mostrano tempi e gol.
- **Chi arbitra dipende dalla categoria:** Serie A e B arbitro, assistenti, quarto uomo, VAR e AVAR da tutta Italia; Serie C con il quarto uomo e l'FVS a chiamata; Serie D arbitro e assistenti; Eccellenza e Promozione arbitro e assistenti del comitato regionale; dalla Prima Categoria in giù solo l'arbitro della sezione della zona con gli assistenti di parte; giovanili nazionali con gli assistenti, regionali solo l'arbitro; Esordienti il dirigente-arbitro della squadra di casa; Pulcini e più piccoli l'autoarbitraggio.
- **Nuovo imprevisto** (dalla Prima Categoria in giù, se non giochi dall'inizio): manca il guardalinee di parte, la bandierina nel primo tempo la tieni tu?
- **Correzione:** prima del fischio d'inizio il tabellone sul campo poteva mostrare già un gol.

## V.0.25.2 — la partita in Posta, giovanili stabili, prestiti, pagella unica (fatto)
- **La partita in Posta (tutte le modalità):** il giorno della partita «Continua» apre il messaggio «Si gioca: …» con le due formazioni affiancate (numeri, ruoli, capitano e vice), le panchine, gli allenatori con modulo e stile, l'arbitro e la sua squadra, e cosa fai tu (titolare, panchina, fuori). Da lì: «▶ Guarda la partita» (con il fischio d'inizio) o «⏭ Vai al risultato». Dopo la partita, vista o saltata, arriva «Tabellino: …» con risultato (per tempi nell'attività di base), marcatori con il minuto e come è nato il gol, assist, cartellini, cambi, pagelle di tutti, migliore in campo, statistiche e arbitro.
- **Niente notizie in parallelo con la partita:** gli infortuni della settimana arrivano dopo la partita (e dicono se ti sei fatto male in partita o in allenamento), come già il giudice sportivo: non capita più di leggere che sei infortunato mentre la formazione ti dà titolare.
- **Fuori per infortunio, squalifica o scelta del mister:** nel messaggio della partita scegli come viverla (in tribuna con i compagni, in TV, a casa a recuperare), con effetti sul gruppo e sul mister.
- **Settore giovanile stabile come nella realtà:** la squadra resta quella della sua annata da una stagione all'altra (circa il 90% dei ragazzi), con i casi veri: chi smette, chi non viene confermato, chi passa a un settore giovanile più grande, chi gioca sotto età nella categoria superiore; nelle squadre arrivano i nuovi solo dove servono. Il messaggio di inizio stagione elenca tutti questi casi per la tua società.
- **Prestiti:** mentre giochi in prestito nessuno può comprarti o tesserarti (prima la squadra del prestito poteva venderti a un'altra); chi ti vuole si informa e se ne riparla a fine prestito. Le offerte arrivate così nei salvataggi di prima non sono più valide.
- **Prestiti e contratti finiscono il 30 giugno:** da calciatore il contratto scade e il prestito finisce con la stagione sportiva (1° luglio), non più a fine agosto; un contratto firmato a giugno vale dalla stagione che parte il 1° luglio. Le altre modalità lo facevano già.
- **Le condizioni dei prestiti, uguali in tutte le modalità:** prestito secco, con diritto di riscatto, con obbligo di riscatto, con obbligo condizionato (salvezza, promozione, numero di presenze o di gol), durata fino al 30 giugno o biennale, costo del prestito, quota dello stipendio a carico di chi prende il giocatore, controriscatto per chi lo cede (dopo il riscatto lo può riprendere nell'estate successiva). Da calciatore il messaggio del prestito elenca tutte le condizioni e il contratto già fissato se scatta il riscatto; a fine prestito si verifica la condizione e arriva il messaggio. Da DS si scelgono nell'offerta (formula, condizione, durata, controriscatto) e si vedono nella rosa e tra i prestati; da allenatore nel mandato al DS per i tuoi giocatori.
- **Tutti i comuni italiani:** si può vivere in uno qualsiasi dei circa 7.900 comuni (prima erano circa 270 città): nella creazione si scrive il comune e l'elenco suggerisce i nomi (omonimi con la provincia, es. «Calliano (AT)»). Ogni comune ha la sua posizione vera, che decide le squadre vicine a casa, i gironi e le distanze; anche le squadre dilettanti reali di paesi prima mancanti ora stanno al posto giusto. Dati: elenco ISTAT aggiornato (comuni-json) e coordinate dei comuni, generati con `tools/build_comuni.py`.
- **Partita 2D:** una sola pagella (a fine partita resta solo il riepilogo sotto il campo; accanto al campo i voti dal vivo durante la partita); comandi grandi con icona e scritta (Pausa, Dall'inizio, Risultato, Azioni, Tra le azioni, Guarda dal vivo, Esci); arbitro, assistenti, quarto uomo e VAR sempre persone diverse; da calciatore in coppa sei in formazione quando sei titolare.

## V.0.25.3 — il mandato al procuratore, procuratori veri, interesse a livelli, extra spiegati, vecchie conoscenze (fatto)
- **Procuratori veri (calciatore, allenatore, dirigente):** ogni candidato ha nome, età, agenzia, bravura, commissione, specialità (mercato estero, dilettanti, giovani, grandi club, rinnovi, allenatori e dirigenti), stile (diplomatico, aggressivo, riservato), quanti assistiti ha, qualche assistito vero e tre recensioni di ex assistiti. Si sceglie leggendo la scheda; i procuratori di prima vengono completati.
- **Il mandato al procuratore:** da calciatore per cambiare squadra, un aumento, il rinnovo o un prestito per giocare; da allenatore e dirigente per una nuova panchina o scrivania, un aumento o il rinnovo. Due modi:
  - **discreto:** meno società sentite, nessun danno finché la voce non esce (un procuratore aggressivo se la lascia scappare più spesso);
  - **evidente:** la notizia esce sui giornali, più contatti e più pressione, ma la fiducia del mister e lo spogliatoio (o la fiducia del presidente) calano.
  Paletti per il cambio di squadra: zona (tutta Italia, Nord, Centro, Sud e isole, anche estero), categoria minima, stipendio minimo. Il procuratore manda i resoconti in Posta (chi ha sentito e cosa ha risposto), porta le offerte quando il mercato è aperto (sotto contratto passano dalla tua società), rifiuta quelle sotto lo stipendio chiesto, chiude l'aumento o il rinnovo o ti dice di no; il mandato dura al massimo 26 settimane e si ritira quando vuoi. Il presidente non ha procuratore.
- **Interesse dei club a livelli:** in «Chi ti segue» ogni società ha il suo livello a stelle: ti segue, si è informata, è venuta a vederti più volte, pronta a fare un'offerta; quante volte ti hanno visto i suoi osservatori e se l'ha sentita il tuo procuratore.
- **Extra di allenamento spiegati:** ogni extra dice cosa migliora (nella tendina e in una tabella con il peso su ogni caratteristica, il recupero, il rischio di infortuni e il costo).
- **Imprevisti della vita di tutti i giorni (calciatore):** ti crescono i piedi e gli scarpini stanno stretti, la macchina di papà si rompe e non può accompagnarti, il pediatra ti dice che crescerai più tardi, lo scatto di crescita con le ginocchia che fanno male, l'influenza in casa, l'esame della patente prima della rifinitura. Ognuno con le sue scelte e conseguenze.
- **Vecchie conoscenze:** in Carriera (tutte le modalità) l'elenco di compagni, giocatori allenati e giocatori delle società dove hai lavorato, con quante stagioni insieme, dove, in che ruoli (tu calciatore o allenatore, lui con la sua posizione) e dove gioca oggi. Anche le notizie degli ex che ritrovi dicono dove e come.

## V.0.25.4 — le persone della società (fatto)
- **Figure della società, le stesse in tutte le modalità:** presidente (con il suo mestiere, da imprenditore edile a fondo d'investimento, e il suo carattere: paziente, impulsivo, ambizioso, attento ai conti, tifoso appassionato, calmo), amministratore delegato (Serie A e B), direttore sportivo (lo stesso con cui tratta l'allenatore), segretario, team manager, addetto stampa e responsabile del settore giovanile (professionisti), magazziniere. Nome, età, da quanto sono in società. Le seconde squadre hanno la dirigenza della prima.
- **I messaggi hanno una firma:** «Presidente Edoardo Palmieri — Valseriana Celeste», «DS Pietro Carbone — …», «Segretario …» al posto di «Presidente — …». Da DS o presidente la tua firma resta la tua.
- **Scheda della società:** nuovo riquadro Dirigenza (club italiani).
- **Da allenatore, pagina Società:** le persone con il rapporto con te (per il presidente è la fiducia della società) e una cosa da fare con ognuno, ogni qualche settimana: parlare con il presidente (com'è andata conta: un presidente impulsivo con la squadra che perde reagisce male, uno paziente ti rincuora), confronto con il DS (a mercato aperto, con un buon rapporto, qualche soldo in più per il mercato), il team manager che cura il gruppo (morale), il responsabile del vivaio che ti segnala i ragazzi migliori, l'addetto stampa, il segretario, il caffè con il magazziniere che sa tutto dello spogliatoio, l'amministratore delegato.
- **Il carattere del presidente pesa:** un presidente impulsivo fa oscillare di più la fiducia ed esonera prima; uno paziente o calmo aspetta di più; uno attento ai conti dice sì più di rado alle richieste che costano.

## V.0.25.5 — umore e colloqui, osservatori e offerte dall'estero (fatto)
- **L'umore dei giocatori (allenatore):** ogni giocatore della rosa ha il suo umore. Sale se gioca quanto si aspetta (un titolare quasi sempre, un'alternativa una partita su due, gli altri poco) e scende se resta fuori; l'umore di tutti pesa sul morale della squadra. Chi è molto scontento si fa sentire (messaggio dallo spogliatoio).
- **Colloqui** (Spogliatoio → Colloqui), uno ogni tre settimane per giocatore: elogio (vale di più se sta giocando bene), critica (con chi gioca male può servire, con chi gioca bene è un torto), promessa di più spazio (5 settimane per mantenerla: se non giocherà almeno metà delle partite, lui e lo spogliatoio te la faranno pagare), più impegno (i giovani crescono un po'), «puoi cercarti un'altra squadra» (finisce in vendita). Un allenatore bravo a motivare convince di più. Tabella con umore, quanto gioca, ultimi voti e promesse.
- **Correzione: niente seconde squadre nelle giovanili.** Nell'attività di base (Piccoli Amici → Esordienti) tra gli avversari potevano capitare le seconde squadre (es. Bergamo Nerazzurra contro Bergamo Nerazzurra Under 23 nei Primi Calci), che un settore giovanile non ce l'hanno. Ora sono escluse da campionati giovanili, tornei, provini, camp e offerte; nei salvataggi in corso il calendario dell'attività di base si rifà all'apertura.
- **Osservatori e offerte dall'estero:**
  - calciatore: a 16-17 anni gli osservatori stranieri che ti seguono sono solo quelli dei settori giovanili delle prime divisioni dell'Unione Europea (prima potevano essere anche inglesi o extraeuropei); nei messaggi e in «Chi ti segue» c'è il paese del club;
  - DS e allenatore: per i giocatori bravi della rosa (fino a 30 anni) arrivano anche offerte di club esteri, non solo italiani.

## V.0.25.6 — le squadre dell'annata nell'attività di base (fatto)
- **Più squadre per annata:** Piccoli Amici, Primi Calci e Pulcini hanno fino a quattro formazioni (quattro nei professionisti e nei vivai forti, tre nei dilettanti di categoria più alta, due nei più piccoli), gli Esordienti due (una sola nelle società più piccole). Le squadre si chiamano con le lettere (A, B, C, D) o, in un terzo delle società, con i colori (Bianchi, Rossi, Gialli, Viola…); la prima è la più forte.
- **Convocazioni settimanali:** i bambini dell'annata si allenano tutti insieme e ogni settimana gli istruttori li convocano in una delle squadre secondo bravura, impegno negli allenamenti e resa in partita. Da calciatore ti arriva il messaggio quando sali o scendi; la partita della domenica la giochi con i compagni della tua squadra contro la squadra dello stesso livello degli avversari (es. Bergamo Nerazzurra B – Renate Nerazzurra B), anche nella partita in 2D, nell'annuncio e nel tabellino.
- **Istruttori a turno:** lo staff dell'annata ha un istruttore per squadra e ogni weekend si dividono le formazioni a rotazione; in campo l'allenatore è quello che segue la squadra quel weekend.
- **Correzione: le seconde squadre (Under 23, Futuro) ancora nel torneo di fine stagione** e nelle amichevoli estive e negli imprevisti delle giovanili: escluse anche lì. Nei salvataggi in corso il torneo con una seconda squadra si rifà all'apertura.
- **Interpretazioni del ruolo, molte di più:** portiere (tra i pali, di movimento, dominatore dell'area, portiere-libero, para-rigori), difensore centrale (marcatore, impostatore, colosso aereo, veloce in copertura, libero, braccetto della difesa a tre, leader della difesa), terzino (di spinta, difensivo, crossatore, a tutta fascia, che entra nel campo, bloccato), mediano (incontrista, regista basso, schermo davanti alla difesa, di corsa), centrocampista (box to box, regista, tuttocampista, difensivo, metronomo), mezzala (incursore, di qualità, di corsa, offensiva), trequartista (fantasista, rifinitore, seconda punta, d'inserimento, regista avanzato), esterno (tornante, dribblatore, crossatore, a tutta fascia, che accentra), ala (dribblatrice, che accentra e tira, velocista, classica da cross, attaccante esterno, di lavoro), punta (punta di peso, rapace d'area, falso nove, di profondità, centravanti, attaccante boa, seconda punta, punta di manovra, bomber). Valgono per tutti i giocatori (schede, rose, filtro in Cerca giocatori).
- **Da calciatore scegli la tua interpretazione** (Giocatore, dai 12 anni; segnata quella che ti viene meglio): cambia quanto segni e quanto fai segnare (un bomber o un rapace d'area segnano di più, un attaccante boa, un falso nove o un rifinitore fanno più assist).
- **Correzione:** il messaggio di inizio stagione nelle giovanili diceva «Campionato: undefined» e «nei Allievi»: ora il nome del campionato è giusto e gli articoli pure (negli Allievi, negli Esordienti, nella Primavera).
- **Da allenatore** di una categoria di base hai tutta l'annata (rosa più ampia) e ogni weekend segui a turno una delle squadre: in campo vanno i convocati di quella squadra. Pagina Squadra: le squadre, i convocati e chi le segue.

## V.0.25.7 — all'estero si vive all'estero (fatto)
- **Allenatori del paese:** nei club esteri gli allenatori (prima squadra e giovanili) hanno nome e cognome del paese (qualche italiano all'estero c'è, come nella realtà); prima erano tutti italiani. Nei salvataggi in corso vengono sistemati all'apertura.
- **Compagni del paese:** nelle giovanili dei club esteri (A-Jugend, Juvenil…) i compagni hanno nomi del paese, anche nei salvataggi in corso.
- **Ritiro estivo nei posti del paese:** Tegernsee, Kitzbühel o Bad Ragaz per i tedeschi, Marbella o Las Rozas per gli spagnoli, St George's Park o l'Algarve per gli inglesi, Tignes o Évian per i francesi, e così via; per gli altri paesi al centro sportivo del club.
- **Correzione:** «la tua squadra ha un nuovo mister» con la maiuscola.

## V.0.25.8 — gerarchie, riunione di staff, umore e rinnovi anche per il DS (fatto)
- **Gerarchie dichiarate (allenatore):** in Spogliatoio → Colloqui dai a ogni giocatore il suo ruolo nella squadra: indispensabile, titolare, alternativa, riserva, giovane da far crescere, esubero. Fissa quanto si aspetta di giocare (e quindi il suo umore); promuovere qualcuno lo rende felice, retrocederlo no; un esubero finisce sul mercato.
- **Riunione dello staff (allenatore), una a settimana:** chi è in forma e chi va recuperato (voti), chi è stanco secondo il preparatore, chi è infortunato e per quanto, chi è scontento secondo il vice, quale giovane merita spazio secondo il collaboratore tecnico. Lo staff allineato dà un punto di intesa.
- **Umore e colloqui anche da DS e direttore tecnico** (Rosa e contratti → Umore e colloqui): l'umore dipende da quanto gioca rispetto al suo posto in rosa e dai colloqui (complimenti, chiedere al mister più spazio — che al mister non piace —, promettere il rinnovo entro 12 settimane, chiedere pazienza, metterlo sul mercato). Le promesse non mantenute pesano.
- **Rinnovi legati all'umore:** chi è scontento chiede di più (+15%) o non rinnova proprio; chi è felice fa uno sconto.

## V.0.25.9 — promesse, capitano, presidente nello spogliatoio (fatto)
- **Promesse all'acquisto (DS):** nel contratto con il procuratore puoi promettere un ruolo: «sarà titolare», «giocherà con continuità», «spazio per crescere». Convince il giocatore (accetta un ingaggio più basso), ma ogni 8 settimane si verifica quanto gioca: sotto la soglia arriva il procuratore a lamentarsi e l'umore cala; alla seconda volta vuole andare via e finisce in vendita. Dopo un anno la promessa è chiusa.
- **Il capitano voce dello spogliatoio:** da allenatore il capitano viene a parlarti quando diversi compagni sono scontenti o il morale è basso (con i nomi), e ti dice quando il gruppo è con te; un capitano scontento abbassa il morale di tutti. Da DS e presidente il capitano viene in sede quando molti giocatori giocano poco.
- **Il presidente nello spogliatoio** (pagina Squadra del presidente), una visita ogni sei settimane: discorso alla squadra, cena con la squadra, premio partita per la prossima vittoria (costa secondo la categoria e dà un po' di forza quella settimana), strigliata (funziona solo dopo i passi falsi; se la squadra va bene i giocatori non capiscono). Con l'umore della rosa e gli scontenti.

## V.0.25.10 — vecchie conoscenze scritte meglio (fatto)
- Quando ritrovi un ex compagno o un giocatore che hai allenato il messaggio non dice più «tu calciatore, lui terzino destro» ma «Milano Rossonera, 2027–2029: compagni di squadra (lui terzino destro)», «lo hai allenato», «lo hai allenato da vice», «eri il direttore sportivo della società». Vale anche nell'elenco delle Vecchie conoscenze in Carriera.

## V.0.26.0 — legami che durano negli anni e scelte che tornano (fatto)
- **Legami (tutte le modalità):** amici, rivali e mentori tra i compagni; l'allenatore con cui hai avuto un gran rapporto o con cui è finita male; da allenatore il presidente che ti stimava (o che ti ha cacciato) e i giocatori che ti adoravano o ti detestavano; da DS il mister e il presidente. Il legame nasce quando il rapporto è forte e resta quando le strade si dividono: si consuma piano se non lo curi (circa un quinto all'anno), si rinforza se ti fai sentire. In Carriera c'è l'elenco (chi, quanto forte, dove vi siete conosciuti, dove sono oggi, ultimo contatto) con «Fatti sentire» o «Prova a chiarire».
- **Le conseguenze dei legami:**
  - ci si sente: un amico ti scrive per vedervi, il vecchio mister ti chiama per sapere come va (ci vai, rispondi o lasci stare); un rivale o chi ti ha visto andare via male ti provoca o ti tira frecciate (rispondi, ignori, provi a chiarire);
  - un amico ti segnala alla sua nuova società, il vecchio mister ti vuole nella sua squadra (il loro interesse sale);
  - il presidente che ti stimava ti richiama quando sei senza panchina o scrivania;
  - se nella tua squadra arriva un allenatore che conosci la sua fiducia parte già alta (o già bassa);
  - un allenatore o un presidente con cui è finita male ti chiude la porta: la loro società non ti fa offerte;
  - contro la squadra di un amico o di un rivale, a fine partita l'abbraccio o il duello.
- **Le scelte tornano dopo (calciatore):** alcune decisioni lasciano un ricordo che torna qualche settimana più tardi: la lite chiarita diventa un'amicizia (ti difende davanti agli altri), quella finita male un rivale che divide lo spogliatoio; l'intervista polemica porta un giornalista che ti attacca, difendere il mister dopo una sconfitta te lo fa amico; lo sponsor a fine anno rinnova con un premio o ti scarica; la segnalazione della combine ti porta un riconoscimento, averla accettata un'indagine; la curva ti dedica un coro; saltare la cena ti tiene fuori dal giro; lavorare in silenzio ti fa guadagnare la maglia; la foto della serata gira; l'avversario dei social ti cerca in campo; la fascia ti rende il punto di riferimento dei giovani.

## V.0.26.1 — matrimoni e testimoni, ex compagni dietro una scrivania, le parole dell'allenatore tornano (fatto)
- **Matrimoni:** un amico che si sposa ti invita (ci vai con un regalo, mandi solo il regalo o non rispondi); se il legame è fortissimo ti chiede di fargli da testimone (sì con onore, sì ma salti l'addio al celibato perché hai la partita, non te la senti). Il legame cresce o si incrina di conseguenza; se il giorno dopo c'è la partita, si sente nelle gambe. Da allenatore e dirigente ci vai e lo trovi raccontato in Posta.
- **Gli ex compagni dopo il calcio:** quando un amico o un rivale smette di giocare lo vieni a sapere; dopo uno o due anni può diventare il direttore sportivo di una società (è lui a trattare, il suo nome è nella dirigenza) o allenare le giovanili. Un amico DS ti fa seguire dalla sua società (calciatore) o ti offre la panchina (allenatore); un rivale DS ti chiude la porta.
- **Le parole dell'allenatore tornano:** le critiche pubbliche alla squadra dopo una sconfitta, settimane dopo, o hanno dato la scossa (se poi vinci) o pesano nello spogliatoio (i big si sentono tirati in mezzo, il capitano chiede un chiarimento); aver difeso i giocatori te li rende riconoscenti; le polemiche con gli arbitri portano un deferimento con multa o un arbitro severo; «possiamo puntare in alto» viene ricordato dal presidente qualche settimana dopo, in bene o in male; prendersi le responsabilità aumenta la sua fiducia.
- **Il DS e la curva:** vendere il capitano, un bomber o un veterano provoca la contestazione dei tifosi e cala la fiducia del presidente.

## V.0.26.2 — Il controllo sui giocatori in prestito

La società proprietaria del cartellino controlla che il giocatore in prestito giochi davvero. Vale in tutte le modalità.

- **Da calciatore in prestito:** ogni 6 settimane la tua società guarda le presenze (partite giocate / partite della squadra). Sotto il 45% chiama la società dove sei: spesso il mister ti dà più spazio (fiducia +10), altrimenti ti avvisa. Alla seconda volta, nella sessione di gennaio, ti richiama (solo prestiti secchi o con diritto di riscatto: con l'obbligo no) e cerca un'altra squadra dove farti giocare.
- **Chiama la tua società:** nella scheda del contratto c'è il bottone (una volta ogni 6 settimane). Se giochi meno di metà delle partite la società interviene (fiducia +8, o a gennaio ti richiama); se giochi abbastanza ti dice di restare, e a volte il mister viene a saperlo (fiducia -4).
- **Da DS, i tuoi in prestito altrove:** nella tabella "In prestito altrove" ci sono presenze/partite e i bottoni **Chiama** (la società promette più spazio per 6 settimane: nelle partite simulate il giocatore entra più spesso negli 11) e, a gennaio, **Richiama** (prestiti secchi o con diritto). Gli osservatori ti avvisano quando uno gioca poco (sotto il 40%, o il 60% con minutaggio garantito).
- **Da DS, quelli che hai preso in prestito:** la società proprietaria ti chiama se non li fai giocare; alla seconda volta, a gennaio, li richiama e per una stagione non ti presta più giocatori volentieri.
- **Da allenatore:** i tuoi in prestito hanno il bottone **Chiama** nel Mercato (più spazio per 6 settimane) e gli osservatori ti avvisano ogni 6 settimane se giocano poco. Se tieni fuori un giocatore preso in prestito, la sua società ti chiama e la dirigenza ne tiene conto.

## V.0.27.0 — La vita fuori dal campo (fatto)

Casa, lavoro, una persona accanto, i figli. Vale in tutte le modalità: è la stessa persona che gioca, allena o fa il dirigente. Pannello «La tua vita» in Carriera.

- **Serenità (0-100):** sale con un rapporto che va bene e con i figli, scende con le crisi, la distanza, il lavoro a tempo pieno e le notti in bianco dopo una nascita. Da calciatore pesa sul morale, da allenatore si sente nel gruppo.
- **Lavoro o studio (calciatore dai 18 anni):** solo calcio, università, part-time (+680 € al mese) o tempo pieno (+1.320 € al mese). Chi lavora recupera meno condizione e cresce un po' meno; con il tempo pieno qualche turno fa saltare un allenamento (fiducia del mister). Da professionista (Serie A, B, C) si lascia il lavoro; lo studio si può tenere.
- **Una persona accanto:** si conosce qualcuno (a una festa, tramite un compagno, in palestra…) e si sceglie se uscirci; nel pannello si sceglie se interessano ragazze o ragazzi. Poi: andare a vivere insieme, la proposta di matrimonio (con l'anello, e a volte la risposta è «non adesso»), le nozze in estate (festa grande, raccolta o solo in comune, con il costo), l'anniversario la sera prima della partita, il pranzo dai suoceri, l'offerta di lavoro lontano (e la relazione a distanza, finché non torna), le crisi («così non funziona») e la fine di una storia. Il rapporto si consuma piano se non lo curi: «Una serata insieme» (o «Vai a trovarla» a distanza) lo rinforza.
- **Figli:** si decide insieme; dopo qualche mese la nascita (saltare la partita o giocare), poi la recita il giorno dell'allenamento, la prima scuola calcio. Nel pannello nomi ed età.
- **Trasferimenti e famiglia:** nelle offerte (calciatore, allenatore, dirigente) c'è quanto è lontano da casa e cosa vorrebbe dire per la famiglia. Se vai a più di 150 km si decide: vieni con me, proviamo a distanza o ci lasciamo; i figli in età scolare cambiano scuola. Tornando vicino a casa la distanza finisce.

## V.0.27.1 — Conferenze stampa del DS e del presidente, i saluti (fatto)

- **Le conferenze stampa del DS** (e del direttore tecnico):
  - **Presentazione dei nuovi acquisti:** «è il colpo che volevamo», «un giocatore utile» o «parlerà il campo». Pesa sull'umore del giocatore. Dieci settimane dopo i giornali ricordano le tue parole: se il colpo gioca male cala la fiducia del presidente, se va forte sale.
  - **Il futuro del mister** (un punto nelle ultime quattro partite): «non è in discussione» (il mister ti ringrazia; sei settimane dopo, se la classifica è migliorata la scelta ha pagato, altrimenti ne rispondi anche tu), «valutiamo tutto» (il rapporto con il mister crolla), «nessun commento».
  - **Il bilancio del mercato** alla chiusura della finestra: «da applausi» (dieci settimane dopo si guarda la classifica rispetto all'obiettivo), «manca qualcosa» (il mister apprezza la sincerità), «colpa dei procuratori».
- **Le conferenze del presidente:** gli obiettivi a inizio stagione («puntiamo in alto» accende i tifosi ma a metà stagione si fanno i conti; «anno di transizione» li delude, salvo sorprese), il futuro dell'allenatore nelle crisi e il bilancio del mercato. Gli effetti vanno sull'umore dei tifosi.
- **I saluti a fine carriera da calciatore:** il riepilogo della carriera (presenze, gol, società, trofei, la maglia indossata di più), lo striscione della curva dove sei stato un idolo, la partita d'addio se eri un nome importante, i messaggi degli amici, del vecchio mister o presidente, il rispetto del rivale, chi ti è stato accanto.
- **Lasciare una società dopo tante stagioni** (almeno 3, in tutte le modalità): il saluto della curva e la maglia firmata (calciatore), il capitano a nome della squadra (allenatore), la cena con il presidente (dirigente).

## V.0.27.2 — correzioni: la panchina, il procuratore da minorenne (fatto)

- **In panchina non sei «fuori»:** se eri convocato in panchina e non entravi, il messaggio della partita diceva «Non giochi: in panchina» e chiedeva come vivere la partita (tribuna, TV, casa), come per un infortunato o un non convocato. Ora dice «Parti dalla panchina» e la scelta compare solo per infortunio, squalifica, scelta del mister o mancata convocazione. Dopo la partita: «Sei rimasto in panchina senza entrare».
- **Mandato al procuratore anche da minorenne** (dai 14 anni, nel settore giovanile): obiettivo «cambiare squadra», con zona e categoria della prima squadra, senza stipendio minimo. Il procuratore sente i settori giovanili (in Italia), manda i resoconti e porta le proposte (con il convitto se è lontano da casa); ogni passaggio con il consenso dei genitori.

## V.0.27.3 — andata e ritorno in settimane diverse, playoff una partita alla volta (fatto)

- **Coppe con andata e ritorno:** prima si giocavano tutte e due le partite nella settimana del ritorno, e in Posta arrivavano insieme. Ora l'andata si gioca nella sua settimana (vigilia, partita in 2D, tabellino) e il ritorno nella sua, con il risultato dell'andata che conta per passare il turno. Vale per le coppe nazionali (semifinali di Coppa Italia, Coppa Italia Serie C e Dilettanti) e per gli spareggi, gli ottavi, i quarti e le semifinali delle coppe europee. Se da allenatore cambi l'andata dalla panchina, vale quel risultato al ritorno.
- **Playoff e playout una partita alla volta:** gli spareggi si decidono a fine campionato (servono per promozioni e retrocessioni), ma le partite della tua squadra arrivano una per settimana fino a fine giugno, ognuna con la vigilia, la partita e il tabellino. Il verdetto (promossi, retrocessi) arriva dopo l'ultima partita, non prima.

## V.0.28.0 — panchine e scrivanie all'estero, allenare una nazionale (fatto)

- **Panchine all'estero (allenatore):** tra le panchine libere ci sono anche le prime squadre dei campionati esteri giocati (con le rose), da allenatore o da vice. Licenze come in Italia per il livello del campionato, stipendi del campionato (la Premier paga più di tutti), al posto dei chilometri il paese. Prima capitavano a caso anche posti nelle giovanili estere con le categorie italiane e in campionati senza rose: non più.
- **Scrivanie all'estero (dirigente):** osservatore, DS e direttore tecnico nei club esteri (senza settore giovanile). Il diploma italiano da DS lì non serve; stipendi del campionato.
- **La lingua:** si arriva con l'interprete. Finché non la impari, da allenatore la squadra rende un po' meno (il gruppo capisce metà di quello che dici) e da dirigente le trattative vanno più piano. Spagnolo e portoghese si imparano prima, altre lingue dopo; da giovani più in fretta. Messaggi quando cominci a capire e quando ti senti a casa; tornando in un paese già vissuto ci si rimette in pari subito. La famiglia decide se seguirti (V.0.27.0).
- **Allenare una nazionale (allenatore):** con la reputazione giusta le federazioni offrono la panchina della nazionale (l'Italia solo ai più importanti), di più dopo l'estate dei tornei. Da commissario tecnico non hai un club: nella pagina «Nazionale (CT)» scegli da 18 a 23 convocati tra i giocatori di quel paese (con livello, club, presenze), o tieni la lista dello staff. Le tue scelte e le tue qualità (tattica, motivazione, lettura della partita) pesano sulla forza della nazionale in qualificazioni, Nations League e tornei. La fiducia della federazione segue i risultati rispetto alle attese; senza qualificazione al torneo si viene esonerati, vincere un torneo vale un trofeo in carriera. Contratto di due anni, rinnovabile; accettando un club si lascia la nazionale.

## V.0.28.1 — panchine nei settori giovanili esteri (fatto)

- Tra le panchine libere all'estero ci sono anche le squadre giovanili dei club di prima e seconda divisione di Spagna, Germania, Francia, Portogallo, Olanda e Inghilterra, con le categorie del paese: Cadete e Juvenil, B-Jugend e A-Jugend, U17 e U19 Nationaux, Juvenis e Juniores, Onder 17 e Onder 19, Under 16 e Under 18 Premier League (allenatore o vice).
- La squadra ha ragazzi del paese (nomi, nazionalità, età della categoria) e gioca il campionato nazionale giovanile del paese contro i settori giovanili più forti.
- Licenze come per le giovanili italiane dello stesso livello; la lingua da imparare vale anche qui.

## V.0.29.0 — corso di lingua, presidente di un club estero (fatto)

- **Corso di lingua (tutte le modalità):** quando vivi in un paese che non è il tuo (calciatore, allenatore o dirigente all'estero), nel pannello «La tua vita» c'è il livello della lingua (0-100) e due corsi: **base** (due sere a settimana per 12 settimane, 40 € a settimana) o **intensivo** (ogni giorno dopo il lavoro per 6 settimane, 190 € a settimana: si impara quasi tre volte più in fretta, ma da calciatore stanca e da allenatore o dirigente pesa un po' sulla serenità). Il corso si aggiunge all'ambientamento normale: si arriva prima a «Cominci a capire tutto» e a «Ti senti a casa». Cambiando paese il corso si interrompe.
- **Presidente di un club estero:** tra le società in vendita ci sono anche club dei campionati esteri giocati (con il paese accanto alla città). Ricavi e valore della società sono in proporzione agli stipendi veri della rosa (come per una società italiana media dello stesso livello); la lingua da imparare vale anche per il presidente. Se la società estera fallisce passa a un'altra proprietà (non riparte dalla Terza Categoria).
- **Correzione: lo staff dei club esteri** veniva dimensionato e pagato sempre come quello di una squadra di Serie A, qualunque fosse il campionato (pesava sui conti e sulla pagina Staff dell'allenatore all'estero). Ora segue il livello del campionato e i nomi sono soprattutto del paese.

## V.0.29.1 — altre scelte che tornano (fatto)

Le scelte degli imprevisti lasciano un segno che torna settimane dopo (come in V.0.26.0), su altre situazioni:
- **Calciatore:** il nuovo arrivato che hai accolto diventa un amico che ti difende (se lo hai ignorato si fa il suo giro e resta freddo); la verifica saltata per l'allenamento porta una brutta pagella e la punizione dei genitori, lo studio fino a tardi una bella pagella e gli scarpini nuovi; il fastidio muscolare su cui hai stretto i denti torna (fermarsi o rischiare l'infortunio); chi si è offerto in porta e chi c'era sotto il diluvio guadagna la fiducia del mister; la multa contestata diventa un caso; la festa al posto della partita costa una domenica in panchina; il lavoro extra con il preparatore si vede nei test atletici; dopo la chiacchierata con papà, in tribuna è un altro.
- **Vita fuori dal campo (tutte le modalità):** la recita saltata torna in un disegno sul frigo; il pranzo saltato dai suoceri pesa sul suocero; la cena dell'anniversario rimandata va recuperata; il lavoro lontano rifiutato per restare con te torna nei pensieri di chi ti sta accanto.

## V.0.30.0 — i settori giovanili esteri veri (fatto)

- **Ragazzi veri nell'anagrafe anche all'estero:** le società di prima divisione di Spagna, Germania, Francia, Portogallo, Olanda e Inghilterra (se il campionato è giocato) hanno il loro settore giovanile con tre squadre per età, con i nomi del paese: Juvenil, Cadete, Infantil (Spagna); A-, B-, C-Jugend (Germania); U19 e U17 Nationaux, U15 (Francia); Juniores, Juvenis, Iniciados (Portogallo); Onder 19, 17, 15 (Olanda); Under 18 Premier League, Under 16, Under 14 (Inghilterra). Circa 8.000 ragazzi in più, quasi tutti del paese.
- **Campionati giovanili nazionali** per categoria e paese, giocati ogni settimana in tutte le modalità; chi vince il campionato prende il titolo (nella bacheca del club e dei ragazzi).
- **Uguali a quelli italiani:** a fine stagione i ragazzi passano alla categoria della loro annata, i migliori della categoria più alta salgono in prima squadra (con gli stipendi del campionato), gli altri diventano svincolati; nell'annata più piccola arrivano i nuovi.
- **Calciatore:** chi va all'estero a 16-17 anni gioca con i compagni veri del settore giovanile e li ritrova la stagione dopo.
- **Allenatore:** le panchine giovanili estere (anche la categoria più piccola) hanno la rosa vera del settore giovanile. Nei club di seconda divisione restano le squadre generate di V.0.28.1.

## V.0.30.1 — più club dilettanti veri (fatto)

- **Nuova raccolta dei club dilettanti 2026/27** (comunicati dei comitati regionali LND e giornali locali): Eccellenza di Liguria, Basilicata, Sicilia (entrambi i gironi), Abruzzo, Trentino-Alto Adige e parte del Molise; Promozione di Liguria, Emilia-Romagna (64), Toscana (tre gironi), Campania (quattro gironi), Lazio, Basilicata, Molise e un girone lombardo; Prima Categoria di Campania (otto gironi) e Lazio. Circa 530 club in più, ognuno nel suo comune (con la posizione vera).
- **Nelle nuove carriere** Eccellenza, Promozione e Prima Categoria sono ora tutte di club veri; i club veri in più di una categoria completano quella sotto (la Seconda Categoria è per tre quarti vera). Restano generate solo parte della Seconda e la Terza Categoria.
- Nelle partite già iniziate le squadre restano quelle che ci sono.

## V.0.30.2 — Altri club dilettanti reali

- **AMA_CLUBS** si allarga di circa 260 club reali della stagione 2026/27:
  - Promozione di **Sardegna** (gironi A e B) e **Marche** (gironi A e B);
  - Prima Categoria di **Marche** (gironi A–D), **Puglia** (gironi A–C) e **Toscana** (gironi A, B, C, E e altre);
  - Terza Categoria di Pesaro-Urbino (gironi A e B), usata come serbatoio per la Seconda.
- Totali ora: Serie D 162, Eccellenza 465, Promozione 508, Prima 371, Seconda 84 (più il travaso dei livelli superiori).
- **Effetto in partita:** grazie al travaso (spill) dei club in eccedenza, tutti i livelli dilettantistici generati (Eccellenza → Terza) sono composti da club reali; amatest: 0 città mancanti.
- **Limiti:** i comuni di alcuni club sono assegnati in modo approssimato (sede della società o comune principale); la Terza Categoria resta alimentata dal travaso, non da elenchi propri completi.

## V.0.30.3 — Altri club dilettanti reali, seconda parte (fatto)

- **Circa 390 club reali in più** della stagione 2026/27:
  - Promozione di **Lombardia** (gironi B–F e buona parte dell'A), **Calabria** (A e B), **Sicilia** (A–D) e **Abruzzo** (A e B);
  - Prima Categoria di **Calabria** (A–D), **Abruzzo** (gironi A–C e parte del D), e parte di quella di **Sicilia** e **Piemonte**.
- Ora i club veri raccolti sono: Serie D 162, Eccellenza 465, Promozione 705, Prima 563, Seconda 84. Nel gioco la Promozione ha 20 gironi (320 squadre) e la Prima 16 (256). I club veri che non ci stanno finiscono nella categoria sotto e la completano.
- I comuni si riconoscono anche dalle abbreviazioni (es. «Orlandina» → Capo d'Orlando). Il controllo si fa sulla parola intera e verifica che il comune sia nella regione giusta.
- **Limiti:** alcuni comuni sono approssimati; dato che nel gioco ci sono meno gironi di quelli reali, un club di Promozione può trovarsi a giocare in Prima o in Seconda.

## V.0.31.0 — La pagina Vita; la piramide con i gironi veri (fatto)

- **Nuova pagina «Vita» nel menu di tutte le modalità** (calciatore, allenatore, dirigente, presidente), al posto del riquadro in Carriera:
  - **La tua vita:** casa, serenità, lingua (all'estero), lavoro o studio.
  - **Vita sentimentale:** con chi stai, da quanto, il rapporto; una serata insieme, un regalo, un weekend fuori, parlare quando le cose vanno male. Da single: chi ti interessa e uscire con gli amici per conoscere qualcuno. Le storie passate.
  - **Famiglia:** papà, mamma, fratelli e sorelle (nomi, età, cosa fanno, rapporto, ultima volta che vi siete visti), i figli. Si chiama, si va al pranzo della domenica.
  - **Amici fuori dal calcio:** 3-5 amici (d'infanzia, di scuola, vicini, colleghi, il calcetto del giovedì…) con età, lavoro, rapporto. Si chiamano, si esce a mangiare una pizza o la sera; a chi vive lontano un regalo.
  - **Amici dal calcio:** i legami con compagni, allenatori e dirigenti (il dettaglio resta in Carriera → Legami).
- **I rapporti contano:** si consumano piano se non cerchi le persone, e famiglia e amici a cui vuoi bene portano serenità (che pesa sul morale del calciatore e sul gruppo dell'allenatore).
- **Le persone si fanno vive:** il compleanno dell'amico la sera prima della partita, la mano per il trasloco, l'amico che si sposa (e ti vuole testimone), quello che parte per lavorare all'estero, gli amici che vogliono venire allo stadio, il pranzo della mamma, il compleanno dei genitori, il fratello che chiede un prestito (che di solito restituisce), la rimpatriata della vecchia compagnia, un nuovo amico conosciuto al lavoro o al calcetto.
- **La piramide con i gironi veri:** Promozione 52 gironi (832 squadre, come i 53 reali), Prima Categoria 96, Seconda 96, Terza 64 (in totale circa 5.000 club dilettanti). Sono ancora meno dei gironi veri di Prima, Seconda e Terza: lì il gioco si ferma per non appesantire la partita.
- **Gironi compatti come quelli veri:** l'Italia si divide a metà (nord-sud o est-ovest, dov'è più lunga) finché ogni parte è un girone. Prima, se ci si basava solo sulla latitudine, Torino e Venezia potevano finire nello stesso girone; ora in Prima un girone si estende in media per circa 70 km.
- **Prima, Seconda e Terza «solo risultati» di default** nelle partite nuove: sono migliaia di club. Le rose nascono quando ci arrivi tu (o la tua squadra). Si possono comunque mettere «giocato» dalla creazione. Nei salvataggi di prima, i club nuovi delle categorie basse entrano «solo risultati»; chi ha già la rosa la tiene.
- **Altri club veri:** circa 980 in più, presi dagli elenchi ufficiali dei comitati regionali 2026/27:
  - Emilia-Romagna: Prima (128) e Seconda (190);
  - Toscana: Prima completa e Seconda (13 gironi);
  - ~~Campania: Seconda~~ (V.0.118.0).
  
  Per la Terza ci sono anche circa 350 club lombardi presi dagli organici di Seconda 2016/17, ognuno con il suo comune. Club veri raccolti finora: Promozione 705, Prima 714, Seconda 568, Terza 349. Il resto è generato.
- **Limiti:** alcuni club hanno un comune approssimato, scelto nella regione giusta quando il nome non lo indica. I club lombardi di Terza vengono da un organico di qualche anno fa.

## V.0.31.1 — Le persone in Posta sono link, le schede hanno le azioni (fatto)

- **In Posta, in tutte le modalità, le persone sono link alla loro scheda:**
  - i giocatori della tua rosa, quelli in prestito altrove, quelli delle trattative, della lista obiettivi e delle relazioni degli osservatori, quelli dei movimenti di mercato della tua società;
  - gli allenatori delle squadre del tuo girone.
  
  Si riconoscono con nome e cognome, con «N. Cognome» o con il solo cognome quando non è ambiguo (es. «Chi delude: Garcia (6.00)»). Prima i link alle persone c'erano solo da calciatore.
- **Le schede si usano:**
  - **Direttore sportivo**, sui suoi giocatori: rinnova, rescindi, chiedi al mister di farlo giocare, colloquio (complimenti, più spazio, prometti il rinnovo, pazienza, è sul mercato), in vendita o da prestare.
  - **Allenatore**, sui suoi giocatori: il ruolo nella squadra (indispensabile, titolare, alternativa, riserva, giovane, esubero), il colloquio, l'indicazione al DS (in vendita, da prestare, incedibile, da svincolare).
  - Sui giocatori degli altri restano lista obiettivi, «Vai a vederlo», osservatore e «Tratta».
- **Cognomi uguali a un club o a un luogo:** un club di una parola sola (Gallo, Noto, Chiari, Pavia…) non diventa più un link alla società quando nel testo è il cognome di qualcuno («Marco Gallo», «L. Gallo», «Chiari (6.00)»). Quando un nome può essere sia di una persona sia di un club, ha la precedenza la persona.

## V.0.31.2 — Nomi e lavori credibili, il campionato delle giovanili in Carriera, l'esonero e il DS del presidente (fatto)

- **Persone credibili nella Vita:**
  - Prima chi incontravi poteva avere 60 anni ed essere «studentessa universitaria». Ora il lavoro segue l'età: studenti fino ai 26 anni, pensionati dai 67. Anche il partner e gli amici cambiano lavoro con gli anni.
  - I nomi seguono la generazione: chi ha più di 45 anni si chiama Patrizia, Paola, Massimo, Claudio…; i genitori hanno nomi della loro generazione.
  - All'estero 7 volte su 10 conosci persone del paese (Camille, Léa… in Francia).
  - Nessun nome si ripete con chi c'è già nella tua vita: partner, ex, persone già incontrate, famiglia, amici. Prima Sara poteva ripresentarsi più volte.
  - Le persone sono più vicine alla tua età. Ci si può innamorare anche dopo i 45 anni, più di rado.
- **Carriera da calciatore:** nelle stagioni nelle giovanili la colonna Squadra dice anche il campionato in cui gioca la squadra (es. «Giovanissimi Provinciale — girone di Urgnano», «Juniores Nazionale — girone di Bergamo», «Primi Calci U8/U9 · Attività di base»). Se sei stato aggregato, dice anche in che categoria gioca la prima squadra. Vale dalle stagioni che si chiudono da ora in poi.
- **L'esonero del presidente:**
  - la lista degli allenatori liberi non è mai vuota: se mancano allenatori del livello giusto si prendono i più vicini;
  - si può esonerare e affidare la squadra a un **traghettatore** (l'allenatore delle giovanili della società o il vice), poi scegliere il nuovo allenatore quando si vuole.
- **Il DS del presidente:**
  - in «Allenatore e DS» c'è cosa fa il DS: il mercato lo fa lui, dentro budget, tetto ingaggi e linea che decidi tu;
  - le linee sono equilibrata, vincere subito, puntare sui giovani (fino a 23 anni), giocatori d'esperienza (dai 26), risparmio (metà del budget e monte ingaggi basso);
  - a fine sessione il DS manda il resoconto: arrivi, partenze, budget e monte ingaggi.

## V.0.32.0 — Menu di gioco, più carriere, la stessa carriera su più dispositivi; debug totale (fatto)
- **Menu** (voce «☰ Menu» in fondo al menu laterale, oppure clic sul logo GP in alto) in tutte le modalità: **Salva**, **Nuova carriera**, **Carica carriera**, **Esci**; restano Esporta/Importa file.
- **Più carriere salvate insieme**: Nuova carriera, Carica e Importa non cancellano più quella in corso, che va nel suo «cassetto» (IndexedDB `slot:<id partita>`); l'elenco con nome, ruolo, squadra, stagione e data sta in localStorage (`gpverse_gpcalcio_slots`). La carriera aperta resta nel salvataggio automatico di sempre. Si può eliminare una carriera (anche dal cloud).
- **Cloud** quando il gioco gira come artifact di Claude (capacità `db` + `user`, spazio privato dell'utente `data/users/<id>/`): la carriera (stato + anagrafe) si comprime in gzip, si divide in pezzi da 240 KB (`s_<id>/c/<n>`), con un indice `idx`. Si carica da sola ogni 4 settimane di gioco, con Salva ed Esci. Sul titolo e nel Menu le carriere del cloud compaiono accanto a quelle del dispositivo; se il cloud è più avanti si sceglie quale aprire. **Conflitti**: se un altro dispositivo ha salvato dopo la versione da cui sei partito, il salvataggio automatico non sovrascrive e Salva chiede (carica quella del cloud / sovrascrivi). Su GitHub Pages il cloud non c'è: restano Esporta/Importa.
- **Debug totale** (`tests/audit.js`, 13 scenari: calciatore 10 e 15 anni, Serie A, C, D, Eccellenza, Terza, estero; allenatore B e Promozione; DS in C; presidente in Eccellenza e Prima): nessuna eccezione, nessun messaggio doppio nella stessa settimana, partite per squadra giuste in tutte le competizioni. Trovato e corretto: nelle giovanili con 20 squadre (Primavera 1, Under 18 Serie A ed estere) capitavano due giornate nella stessa settimana; ora il calendario si allunga da settembre a maggio.
- **Studio FM27 e vita quotidiana**: in `STUDIO-FM27.md` (proposte e priorità, riprese nella roadmap).

## V.0.33.0 — Efficacia tattica, settimana tipo, riunione mensile dello staff (fatto)
- **Efficacia tattica (allenatore, calcio a 11)**, come i quattro pilastri di FM27, in un riquadro della pagina Tattica con il consiglio su cosa migliorare:
  - **comprensione tattica**: l'intesa con il sistema che c'era già;
  - **giocatori adatti**: quanto i titolari sono adatti ai posti in cui giocano;
  - **adesione dei giocatori**: umore dei titolari e morale del gruppo; con i nomi di chi non crede nel sistema;
  - **prossimo avversario**: relazione dell'osservatore o del match analyst e sedute video.
  Comprensione e qualità pesavano già sulla forza; ora pesano anche l'adesione (da −0,5 a +0,3) e la settimana tipo.
- **Settimana tipo**: è il programma di allenamento di sempre, niente processi nuovi. Le sedute specifiche della settimana ora preparano la partita di quella settimana: fase difensiva, schemi offensivi e transizioni (fino a +0,25), pressing (fino a +0,3, già più faticoso per il carico), video sull'avversario (fino a +0,1 e più informazioni), palle inattive (rigoristi e tiratori rendono fino al 50% in più).
- **Riunione mensile dello staff**: la prima settimana di ogni mese (fino a fine campionato) arriva in Posta un solo messaggio con i suggerimenti dello staff, ognuno con il pulsante «Fai»: riposo per chi è in riserva, elogio a chi è giù di morale, formazione rifatta se qualcuno gioca fuori posizione, seduta video il giorno prima della partita, più spazio a un giovane pronto. Quella settimana vale come la riunione settimanale.
- **Calciatore**: in Formazione «Il sistema del mister», quanto lo conosci. Cresce ogni settimana di allenamento (più in fretta con buone decisioni), riparte con un mister nuovo (a metà se resti nella stessa società); vale fino a ±0,2 sul voto. Messaggio del mister quando lo hai capito.
- **DS e presidente**: nelle pagine «Il mister» e «Allenatore e DS» la stima dell'efficacia tattica dell'allenatore (comprensione del suo sistema, che cresce con le settimane insieme e riparte se lo cambi; adesione della rosa; qualità).

## V.0.34.0 — Note di gioco del 16/12: età, mercato, vita di coppia, partite (fatto)
- **Eventi adatti all'età** (controllati tutti gli imprevisti e i momenti della Vita):
  - si vive con i genitori fino a 21-27 anni (prima, se vai a convivere o se giochi lontano da casa): finché sei a casa niente «pranzo della domenica dalla mamma» né videochiamate per i compleanni dei genitori; da bambino il regalo è un disegno o la torta fatta insieme;
  - il compleanno di un amico: da bambino la festa alla ludoteca con il regalo scelto dalla mamma, da ragazzo la festa fino a mezzanotte con papà che passa a prenderti, da adulto la serata fino a tardi;
  - gli amici che vengono a vederti nelle giovanili non chiedono biglietti; la rimpatriata della vecchia compagnia dai 22 anni;
  - in Vita, da bambino con mamma, papà e fratelli «Un pomeriggio insieme», con gli amici «Invitalo a casa a giocare» e «Al parco»;
  - la macchina di papà rotta: «Chiedo al nonno se mi accompagna» (di solito sì, in cambio di un lavoretto; a volte non può).
- **Mercato dei dilettanti vicino a casa**: dalla Serie D in giù le squadre prendono giocatori (acquisti e svincolati) entro una distanza che dipende dalla categoria (Serie D 500 km, Eccellenza 140, Promozione 80, Prima 50, Seconda e Terza 35). Chi arriva da lontano è un'eccezione rara (trasferito per lavoro).
- **Offerte più credibili (calciatore)**:
  - appena firmato con una squadra nuova, per circa mezza stagione le offerte quasi si fermano (solo occasioni da categorie superiori);
  - chi ti vuole può chiederti **in prestito** invece di comprarti (spesso se sei giovane o giochi poco).
- **Il mandato al procuratore**: nuove zone «vicino a casa (entro 60 km)» e «solo all'estero»; i **paesi** esteri che ti interessano; fino a **3 squadre preferite**, che il procuratore sente per prime.
- **Vita di coppia**:
  - azioni secondo la fase: da fidanzati cena fuori, cinema o concerto, uscita con i tuoi amici, pranzo con i tuoi genitori (una volta), una sorpresa; da conviventi o sposati serata sul divano, sistemare casa, le vacanze (in estate e nelle soste), e con i bambini la giornata con loro e la serata solo voi due con la babysitter; a distanza la videochiamata;
  - dove vive chi ti sta accanto: a casa sua (un comune vicino a dove vi siete conosciuti) finché non convivete, poi a casa vostra; nelle offerte la distanza da casa e, se non convivete, da lei/lui;
  - **le nozze hanno un seguito**: dove sposarsi (villa, chiesa e ristorante, decidi tu), l'addio al celibato, le partecipazioni; nella pagina Vita il conto alla rovescia;
  - **l'attesa di un figlio**: l'ecografia (maschio o femmina), la scelta del nome (anche come il nonno o la nonna), la cameretta; nasce con il nome scelto; poi le tappe dei figli (primi passi, materna, elementari, medie, superiori, 18 anni);
  - **il lavoro lontano di chi ti sta accanto**: oltre ad «accetta, proviamo a distanza» e «ti chiedo di restare», «ci trasferiamo tutti, io cerco squadra (o lavoro) lì»: la casa si sposta, finché non trovi qualcosa vivi a distanza, le offerte vicino alla nuova casa hanno la precedenza e, se hai un procuratore, parte il mandato «vicino a casa».
- **Partite**:
  - da titolare (o in panchina) il messaggio della partita non chiede più «come la vivi da fuori»;
  - non entri più due volte dalla panchina: i cambi automatici dei compagni non possono far entrare te (entri solo quando lo dice il tuo tabellino);
  - il riepilogo e il bilancio della stagione arrivano dopo l'ultima partita della settimana e, se ci sono playoff o playout della tua squadra, dopo l'ultimo spareggio.
- **Studio sulla grafica** in `STUDIO-GRAFICA.md` (diagnosi, direzione, componenti, piano a fasi).
- **Novità all'avvio**: dopo un aggiornamento una finestra elenca cosa è cambiato dalle versioni che non avevi ancora visto.

## V.0.35.0 — Meteo, campi impraticabili, rinvii e recuperi; il sintetico (fatto)
- **Il tempo ogni settimana**, per zona (Nord, Centro, Sud) e secondo il mese: sereno, nuvoloso, pioggia, pioggia battente, neve (soprattutto al Nord, da dicembre a febbraio), nebbia, caldo d'estate. Si vede nell'intestazione accanto alla data e nel messaggio della partita («Meteo a … · campo in erba/sintetico»).
- **Il campo di ogni club**: in Serie A e B erba; in Serie C il 10% in sintetico, in Serie D il 25%, in Eccellenza e Promozione il 45%, poi 35%, 30% e 25% scendendo fino alla Terza.
- **Rinvii**: con la pioggia battente un campo in erba diventa impraticabile più spesso scendendo di categoria (Serie A quasi mai, Serie D 10%, Eccellenza 17%, Terza 35%); con la neve ancora di più, e anche il sintetico a volte si ferma. Nelle ultime giornate si gioca comunque.
- **Recuperi**: la partita rinviata si recupera di mercoledì 2-8 settimane dopo, in un turno infrasettimanale vero (formazione, 2D, tabellino, stanchezza), mai sopra un altro turno infrasettimanale del calendario. Se riguarda la tua squadra arriva il comunicato (Comitato regionale, Dipartimento Interregionale o Lega) con il motivo e la data del recupero. In Campionati la partita risulta «rinviata» e i risultati del mercoledì sono «Recuperi»; nel Calendario la rinviata e il recupero.
- **Il sintetico come investimento (presidente)**, dalla Serie C in giù: tra gli investimenti dello stadio, 8 settimane di lavori, 450.000 € in Serie C, 225.000 in Serie D, 120.000 nei dilettanti (il resto lo coprono il comune e il bando regionale). Poi niente rinvii per la pioggia e l'affitto del campo la sera (amatori, scuola calcio).

## V.0.36.0 — Social, stampa locale, matchday, la curva (fatto)
- **Nuova pagina «Social»** nel menu di tutte le modalità, con il feed della tua società:
  - **matchday**: il profilo del club pubblica la formazione e il risultato finale con i marcatori;
  - **i tifosi** commentano (vittorie, sconfitte, i tuoi gol, le tue partite storte);
  - **la stampa locale**, anche nei dilettanti (dal «Corriere di …» per i professionisti al sito di calcio del paese per Promozione, Prima, Seconda e Terza), con il titolo della partita e la tua pagella;
  - **il mercato**: «Ufficiale: … è un nuovo giocatore», i saluti a chi parte, e i commenti dei tifosi.
  I post sulla partita della settimana compaiono solo dopo averla giocata (niente spoiler).
- **Il tuo profilo** (calciatore dai 14 anni, allenatore): i follower crescono con la categoria, la reputazione, i gol e le belle partite. Pubblichi: foto dall'allenamento, grazie ai tifosi, una foto con famiglia o amici, sostegno alla squadra, risposta ai critici (piace ai follower, ma la società può non gradire) e, con almeno 3.000 follower, il post sponsorizzato (pagato).
- **La curva** (calciatore in prima squadra, allenatore): un rapporto da 0 a 100 che segue risultati, gol, prestazioni e quello che pubblichi. Pesa ogni settimana sul morale (calciatore) o sul gruppo e sulla fiducia della società (allenatore). Da idolo arrivano lo striscione e il coro; in contestazione lo striscione contro e la richiesta di incontro del direttivo (ascolti, dici la tua o non ci vai). Per il presidente la curva è l'umore dei tifosi che c'era già, mostrato nella stessa pagina.
- **Il giornale locale ti intervista** (dalla Serie D in giù): parli del gruppo, di te o declini.

## V.0.37.0 — Deadline Day, sorteggi, report di metà stagione, Top 11 e Top 50; le tue proposte nella Vita; contattare chi ti segue (fatto)
- **Deadline Day** (tutte le modalità), l'ultima settimana di ogni sessione di mercato: calciatore, più offerte e i club che ti seguono di più accelerano (il procuratore ti chiama); DS, le altre società provano gli ultimi colpi sui tuoi giocatori; per tutti il messaggio con i colpi degli ultimi giorni.
- **Sorteggi delle coppe**: quando la tua squadra è nel sorteggio arriva il messaggio con tutti gli accoppiamenti e il pulsante «Guarda il sorteggio»: le palline escono dall'urna una coppia alla volta (la tua evidenziata, si può saltare). Anche un post del club nel Social.
- **Report di metà stagione** (a metà gennaio, tutte le modalità): posizione, punti, gol, il capocannoniere e il migliore per media voto della squadra, i tuoi numeri (calciatore), la fiducia della società (allenatore), la curva.
- **Top 11** in Campionati per ogni girone: della giornata (ultime pagelle) e della stagione (media voto, con un minimo di partite), con il 4-3-3. **Top 50 giovani** under 21 di tutto il mondo del gioco.
- **Nazionale Under 21 per anno di nascita**, come per l'Europeo di categoria: nel ciclo che finisce con l'Europeo Under 21 dell'anno F giocano i nati dal 1° gennaio F-23. A 22 anni (a volte 23) si può ancora essere convocati, e il messaggio lo spiega.
- **Vita: le tue proposte** a chi ti sta accanto (prima proponeva solo l'altra persona): andiamo a vivere insieme, sposiamoci (con l'anello), facciamo un figlio, cambiamo casa (più grande, vicino al campo, vicino ai tuoi genitori), prendiamo un cane, un grande viaggio (in estate o a Natale), vieni a vivere vicino a me (a distanza), prendiamoci una pausa, lasciamoci. La risposta dipende dal rapporto; dopo un no si aspetta qualche settimana.
- **Contattare chi ti segue** (calciatore, da «Chi ti segue»): «Fatti sentire» (un like, un messaggio a un ex compagno che gioca lì, ti fai vedere a una loro partita: l'interesse sale un po', raramente se ne accorge la tua società) oppure «Contattali» (chiami il DS o lo fa il procuratore: l'interesse sale di più e, a mercato aperto, l'offerta può arrivare subito; spesso la tua società lo viene a sapere e il mister se la lega al dito).

## V.0.38.0 — Il presidente: lavori a fasi, debiti con conseguenze, sponsor di paese, volontari, cena sociale; le proposte nella Vita si discutono (fatto)
- **Lavori allo stadio a fasi**: oltre ad ampliamento, ristrutturazione, centro sportivo e sintetico, dalla Serie C in giù l'impianto di illuminazione (partite e allenamenti la sera, eventi), gli spogliatoi nuovi, il bar e punto ristoro (incasso ogni settimana), la tribuna coperta (comfort e posti), con costi secondo la categoria. **Prima i permessi del comune** (2-5 settimane): approvati, varianti richieste (3 settimane in più) o, di rado, negati (torna l'80% della spesa).
- **Debiti con conseguenze**: oltre lo scoperto concesso dalla banca gli stipendi vanno in ritardo (tifosi scontenti); dopo 4 settimane il **mercato si blocca** (Co.Vi.So.C. o comitato regionale: il DS non può tesserare); ogni 8 settimane in campionato una **penalizzazione** (-3 punti nei professionisti, -2 nei dilettanti, fino a 3 a stagione); con i debiti l'**iscrizione** richiede i conti in pari. Tutto si sblocca quando i conti tornano in regola.
- **Sponsor di paese** (dalla Serie D in giù): il bar, la pizzeria, la carrozzeria, la banca di credito cooperativo… offrono qualche migliaio di euro per due stagioni chiedendo qualcosa in cambio (il figlio in prima squadra, il cartellone, la cena sociale da loro, la foto per il negozio). Accetti tutto, solo i soldi (può offendersi) o rifiuti.
- **Volontari** (dilettanti): magazziniere, custode, chi segna il campo, la signora del bar. Quanti servono dipende dalla categoria; il loro morale cala se nessuno dice grazie. Se uno lascia: una cena per tutti, un rimborso spese mensile o ci si arrangia. Senza abbastanza volontari si incassa meno e arrivano le multe del giudice sportivo.
- **Cena sociale** (gala nei professionisti), una a stagione: spese, incasso dai soci, tifosi e volontari più contenti.
- Nella pagina Stadio il riquadro «Il club e il paese» con conti, volontari, sponsor di paese e cena sociale.
- **Vita, le proposte si discutono in Posta**: ogni proposta diventa un messaggio con la scena e la risposta; per le decisioni importanti (convivenza, matrimonio, figlio, casa, vivere vicini) a volte vuole pensarci e la risposta arriva una o due settimane dopo.
- **Un figlio, con i tempi giusti**: dopo il sì si comincia a provarci (da qualche settimana a qualche mese), poi il test positivo e circa 8 mesi di attesa (ecografia a metà, la scelta del nome, la cameretta). Prima la nascita arrivava dopo 10-16 mesi; nei salvataggi in corso l'attesa viene accorciata.

## V.0.39.0 — Protocollo commozioni, urla dalla panchina, modalità procuratore, editor (fatto)
- **Protocollo commozione cerebrale**: da calciatore, un colpo alla testa in partita (più frequente per difensori e attaccanti) fa uscire subito (il cambio per commozione non conta tra i cambi) e fermare una o due settimane, con il rientro per gradi spiegato dal medico (riposo, lavoro leggero, corsa senza contatto, allenamento completo, via libera). Da allenatore lo stesso per i tuoi giocatori, con il messaggio del medico sociale.
- **Urla dalla panchina** (allenatore, partita in 2D): «Spingete!», «Calma, palla a terra», «Pressate alti», «Chiudetevi», «Concentrati!». Valgono dieci minuti dal momento in cui le dai, sono più efficaci se sai motivare (qualità «motivazione»), al massimo 5 a partita; si vede fino a che minuto valgono.
- **Modalità procuratore** (nuova carriera «Procuratore»): la pagina Agenzia con reputazione, assistiti (quanti dipende dalla reputazione), guadagni della stagione e totali.
  - **Giocatori senza procuratore** (la lista cambia ogni settimana): li proponi di firmare con te; i più forti vogliono un procuratore conosciuto.
  - **Proporre un assistito** a una squadra migliore, a una dove giocherebbe titolare o all'estero: le risposte arrivano in Posta (no motivati, mercato chiuso, la sua società che non lo libera, oppure l'affare fatto con il trasferimento vero nell'anagrafe, il contratto nuovo e la tua commissione). Nei dilettanti si resta vicino a casa.
  - **Rinnovi** con la società attuale quando il contratto sta per scadere.
  - **Guadagni**: il 5% dell'ingaggio dei tuoi assistiti ogni settimana e una commissione su trasferimenti e rinnovi; la reputazione sale con gli affari (di più in Serie A e B e all'estero).
  - **Umore degli assistiti**: chi gioca poco o resta senza squadra si scontenta e può lasciarti; a fine mandato (due anni) rinnova solo se è contento. I procuratori rivali corteggiano i tuoi migliori: abbassi la commissione, li vai a trovare o lasci perdere.
- **Editor leggero** (nel Menu): nome, colori sociali e città di qualunque società (stemma e maglie si aggiornano), il nome del tuo personaggio e i nomi dei giocatori dell'anagrafe (ricerca per nome).

## V.0.40.0 — Leggerezza e grafica, fase 1 (fatto)
- **Problema**: con tutti i campionati (8.862 società, 134.000 giocatori, 9.000 allenatori) Chrome faticava: settimana media 3-4 s, fine stagione e mercato estivo 30-50 s, salvataggio dell'anagrafe (25-34 MB) a ogni clic, 500-600 MB di memoria.
- **Indice dei settori giovanili** (`ytIdx`): prima si ricostruiva scorrendo tutta l'anagrafe a ogni ragazzo creato (migliaia di volte); ora si aggiorna inserendo il nuovo ragazzo al suo posto.
- **Indice degli allenatori** (`coachOfClub`): mappa società+ruolo verificata a ogni uso (se è vecchia si rifà, se manca ricerca completa). **Allenatori liberi** (`freeCoaches`) tenuti in un elenco per settimana, aggiornato a ogni esonero e nuovo allenatore.
- **Mercato automatico** (`dbMarketWeek`): gli svincolati si cercano partendo dal livello giusto (ricerca binaria) e gli acquisti fanno al massimo 60 tentativi a caso.
- Risultato (Chrome): settimana normale ~0,2 s, fine stagione ~1,8 s; in Node settimana media da 3,1 s a 0,56 s, settimane peggiori da 50 s a 4-5 s.
- **Salvataggio raggruppato**: `saveLocal()` ora programma un salvataggio dopo 1,2 s di calma (`saveLocalNow()` per quelli immediati: Salva dal Menu, cambio carriera, carica). Alla chiusura o quando la scheda si nasconde si salva subito (`saveFlush`).
- **Anagrafe a pezzi**: `dbEncodeAsync` codifica 1.500 giocatori alla volta in finestre da 30 ms; se la partita cambia nel frattempo si annulla e si rifà. Il formato è identico a `dbEncode` (verificato).
- **Memoria**: le copie dei salvataggi tenute in memoria servono solo ad aprire la partita; dopo il caricamento si buttano (`idbDrop`) e si rileggono solo se si riapre (`dbReadyFresh`). Dopo aver caricato una carriera la scheda usa ~190 MB invece di 500-600.
- **Grafica fase 1**: colori di stato a 5 fasce (`--t1`…`--t5`, `uiTone`), barra unica `uiBar(v, {w, num, title, full})` usata da fiducia, condizione, rapporti, efficacia tattica, vita, crescita; stelle disegnate con maschera SVG (`starStr`); attributi 1-20 a quadratini colorati; numeri tabellari allineati; pulsanti con pressione.

## V.0.41.0 — Riforme dei campionati e grafica fase 2 (fatto)
- **Riforme** (`js/cups.js`): `S.rules = {cur, next, dec, log}`, creato al primo uso (anche nei salvataggi vecchi). `RULES0`: 5 cambi, rosa 28, under per categoria `und[tier] = [moltiplicatore, età limite]` (C 1 under fino a 21 anni con premi per il minutaggio, D 2, Eccellenza 2, Promozione 1, fino a 20 anni).
- `rulesWeek()` (da `bondWeek`, quindi in tutte le modalità): alla settimana END_WEEK+3 nel 40% delle stagioni la Federazione approva 1 riforma (a volte 2) scelte con un peso da `REFORMS`, sempre coerenti con le regole del momento: obbligo under in C sì/no, under in D 1/2/3, età degli under in Eccellenza e Promozione, 3 o 5 cambi (il ritorno a 3 è raro), rose a 25/28/30, e novità di contorno (VAR in C, cartellino blu nei dilettanti, fuorigioco semiautomatico in B, tempo effettivo nella Primavera, bodycam). Messaggio della Federazione all'approvazione e alla settimana 1 quando entra in vigore. Storico in `log` (ultime 40).
- **Effetti**: `underBonus` legge la regola (chi sceglie le formazioni e le offerte ai giovani); i cambi dell'allenatore in partita e quelli automatici rispettano `rulesMaxSubs()` (pulsante «Cambia (n/max)» e controllo anche nella funzione); `rulesRosa()` al posto di 28 nel mercato automatico e nei rinforzi chiesti alla società; nel mercato dell'allenatore il limite è il tetto più due giovani del vivaio.
- **Allenatore e under**: `rulesUnderCheck` dopo ogni partita di campionato (`pm.result.lg`): se gli under in formazione sono meno di quelli richiesti, fiducia della società −2 e messaggio del giudice sportivo (alla prima e alla terza volta nella stagione). La card delle regole mostra quanti under hai in formazione.
- **Regole della stagione**: card in fondo a «Campionati» (tutte le modalità) con regole in vigore, riforme già approvate per la stagione dopo e riforme passate.
- **Icone** (grafica fase 2): set `ICONS` di 37 icone a linea 24×24 (in `engine.js`, serve anche alla partita), `uiIcon(nome)`; `sideBtn` per il menu delle tre modalità (icona per ogni voce, `MENU_IC`); in Posta un'icona per tipo di messaggio (`msgIcon`: decisione, contratto, partita, medico, federazione, procuratore, vita, social, soldi, osservatori, report, premi) e le decisioni in oro; nei tabellini gol, cambi e cartellini disegnati al posto delle emoji.
- **Logo GPverse** `gpMark(sz)`: monogramma GP oro su viola in SVG, nell'intestazione e nella schermata iniziale; icone dell'app (192, 512, maskable) rigenerate dal logo.
- Spogliatoio: il messaggio «è scontento» porta nome e cognome (due giocatori con lo stesso cognome sembravano un doppione).

## V.0.41.1 — Correzioni dalla prova di Paolo (fatto)
- `moveTo`: se cambia la società `p.req` torna a null e le richieste in sospeso alla vecchia società (`p.rq`) si azzerano; `p.maglia` resta solo se il numero è libero (30-75% secondo la reputazione), altrimenti si richiede. `migrate` (flag `S.mig0411`) pulisce i salvataggi vecchi guardando da quale società era arrivato l'ultimo messaggio.
- Promessa «cerco squadra vicino a lei» (`v_lavlei`): due scelte, senza o anche scendendo di categoria. `vitaSeekStart` salva `V().seek = {city, geo, lon, down, tier, km}` (se al tuo livello non c'è nessuno entro 60 km il raggio sale a 120/200/300), dà al procuratore il mandato `z:'casa'` (sostituisce quello vecchio) con `cat` = tua categoria se non scendi, e da sotto contratto mette `p.req = 'fam'`: la società accetta offerte delle squadre vicine dal 60% del valore (80% se sei titolare) e nelle sessioni di mercato le offerte arrivano più spesso. `vitaNearSeek(x)` è il filtro unico (genOffers, mandato, ricongiungimento). Nei salvataggi vecchi l'evento `v_seekq` chiede come cercare.
- Pallone d'Oro (`world.js`): `awScore` = merito (prima prestazioni individuali con media voto, poi trofei, i gol pesati per livello del campionato); i 30 candidati, poi `awVote`: 100 giurati con gusti diversi, 10 nomi, 15-12-10-8-7-5-4-3-2-1, parità ai primi posti. Golden Boy: 40 giurati, 10-7-5-3-1.
- Carriera: riga della stagione in corso. Vita: `vaParKm()`; oltre 150 km niente pranzo della domenica (evento `va_lontani`, azioni «weekend a casa» e «invitali da te»). «Vive a» mostra dove vivi adesso.
- CSS: checkbox `width:auto`, `.chk-list` a griglia, `.kv` con `fit-content(45%) minmax(0,1fr)` (niente campi che escono dalla card).
## V.0.42.0 — Grafica fase 3: stemmi, maglie, scheda giocatore stile FM (fatto)
- **Stemmi** (`crestSVG`): tre forme nuove (scudo a punta, scudo inglese, gotico) e sette simboli nuovi (leone, grifone, spiga, campanile, pallone antico, ancora, albero); i simboli a tratto sono in `CREST_LINE`. Cornice oro in Serie A, argento in B e C, del colore del club nei dilettanti; doppio filo interno per le professioniste. Nello stemma grande un nastro con l'anno di fondazione. Le città di mare pescano onde o ancora, i club «Real/Reale» la corona. Sempre generati dal nome del club: cambiano rispetto a prima, ma restano fissi.
- **Maglie** (`clubKits`): per club colletto (girocollo, a V, polo), font dei numeri (`KIT_FONTS`) e sponsor (`kitSponsor`: attività del paese nei dilettanti, marchio inventato nei professionisti). `kitSVG(k, num, size, name)` disegna il retro con nome e numero; `kitFrontSVG(k, c, size, sp)` il davanti con colletto, stemmino e sponsor. Scritte con contorno, leggibili anche sulle strisce. La scheda club mostra le cinque maglie davanti più il retro.
- **Scheda giocatore stile FM** (`plHero`): intestazione con la maglia (nome e numero; quella del portiere per i portieri), nome, ruolo e lato, età, stemma e club, bandiera, livello e potenziale, medie per area (Tecnici, Difensivi, Mentali, Fisici, Portiere) con barra e quadratino. `plAttrPos` mette attributi e posizioni sul campo affiancati (uno sotto l'altro sotto i 760 px). Usata in tutte le schede: anagrafe, DS (senza medie se lo conosci meno del 60%), compagni, squadra allenata e la tua pagina Giocatore.
- **Under nelle rose** (`dbUnderFillClub`, `dbUnderFill`): le rose generate di C, D, Eccellenza e Promozione non avevano quasi under, quindi la regola (V.0.41) non si poteva rispettare. Ora ogni società con l'obbligo ha gli under richiesti più due: si pescano dal suo vivaio (17 anni in su), altrimenti si tessera un ragazzo nuovo. Una volta a stagione da `rulesWeek` (subito nei salvataggi vecchi; in tutta Italia circa 4.900 giocatori la prima volta, 55 ms) e quando prendi una panchina. Il mercato automatico non svincola gli under che servono.
- **Formazione automatica** (`tacXI`): nella tua prima squadra le caselle scelte in automatico rispettano l'obbligo degli under (scambio con la perdita minore, mai il portiere); le scelte fatte a mano restano tue.

## V.0.43.0 — Grafica fase 4: Panoramica a cruscotto e telefono; Carriera con il cambio squadra a metà stagione (fatto)
- **Cruscotto** (`dashHTML`, in cima alla Panoramica di calciatore, allenatore, DS e presidente): prossima partita (stemmi, casa o fuori, competizione e giorno; salta quella già giocata in settimana), classifica (posizione, punti, distacco dalla prima), forma (ultime 5: V, N, P), umore (calciatore fiducia del mister e morale; allenatore fiducia della società e morale; DS fiducia del presidente e rapporto con il mister; presidente umore dei tifosi), posta (da leggere, decisioni da prendere, primi titoli) e obiettivo. Le tessere portano alla pagina (`data-go`).
- **Telefono** (sotto i 760 px): menu in basso (`#bnav`) con Posta, Squadra (o Rosa, Agenzia, Società secondo la modalità), Partita, Vita e «Altro», che apre il menu completo dal basso; pulsante Continua sopra il menu; pulsanti di almeno 40 px. Tutto costruito da `uiAfter()`, che gira dopo ogni `render()`.
- **Tabelle a schede** (sotto i 600 px): le tabelle con 5 o più colonne diventano una scheda per riga con le etichette delle colonne; restano a scorrimento le classifiche, il campo e le tabelle `nostack`. Le righe con celle unite (i totali) restano su una riga.
- **Carriera, cambio squadra a stagione in corso**: `moveTo` fotografa i numeri accumulati con la vecchia squadra (`ssSnap` → `S.ssPart`); a fine stagione, al ritiro e nella riga «in corso» `ssRows` fa una riga per squadra (presenze, da titolare, gol, assist e media voto fatti lì: «fino al cambio di squadra», «da metà stagione»). Le note di fine stagione (promozioni) vanno sulla squadra di adesso; la vecchia squadra conta la stagione tra le tue.

## V.0.44.0 — Correzioni dalla prova del 19/12 (fatto)
- **Partite della settimana una alla volta** (`flow.js`): `flowSetup` ordina le tue partite per giorno (`f.ms`, `f.msd`: mercoledì coppe, recuperi e turni infrasettimanali, domenica il campionato). L'annuncio «Si gioca» arriva solo per la prossima (`mtPreMsgs`); quando una finisce (`flowMatchDone(chiave)`: vista, saltata con «Vai al risultato» o abbandonata) arrivano il suo tabellino e l'annuncio della successiva; le notizie del dopo partita (giudice sportivo, conferenze…) dopo l'ultima. Prima simulare una partita le chiudeva tutte e i messaggi della vigilia arrivavano insieme. Il fischio d'inizio è per partita (`f.kk`).
- **Notizie della vigilia prima della partita**: un messaggio con `pre` non finisce tra quelle del dopo (ex compagni che ritrovi, sorteggi delle coppe).
- **Sorteggi senza spoiler**: il messaggio non rivela gli accoppiamenti; «Guarda il sorteggio» o «Scopri subito»; poi «Rivedi il sorteggio». Il post del club sul Social arriva quando lo scopri.
- **Posta in testo semplice**: i messaggi delle riforme (V.0.41) avevano tag HTML che si vedevano; ora sono testo.
- **Report di metà stagione**: le presenze in campionato su quelle della squadra (`S.ss.lp`, `S.ss.lg`) e, a parte, tutte le competizioni; nel capocannoniere della squadra ci sei anche tu.
- **Calendario da calciatore** (menu): stessa pagina di allenatore e dirigente, con le soste per le nazionali (Serie A, B, C e campionati esteri).
- **Vita**:
  - l'amico che vuole venire alla partita solo a campionato in corso;
  - il pranzo della domenica (dai suoceri o dalla mamma) se domenica giochi: la sera dopo la partita, la prima domenica di sosta, la settimana che si gioca di sabato; con i bambini li citano («E porta Sofia e Luca»);
  - i figli: la febbre la notte prima della partita, il compleanno, il colloquio con gli insegnanti; «lui/lei» giusto nella scuola calcio;
  - un altro figlio: «Pensiamo a un altro figlio?» e «Facciamo un altro figlio?»; il sì dipende da quanti figli ci sono, da un neonato in casa e dall'età (con tre figli circa 1 su 14); niente proposte con un figlio di meno di un anno e mezzo;
  - il lavoro lontano di chi ti sta accanto: solo per i mestieri dove succede (la cattedra di ruolo per un insegnante, il concorso per infermieri e fisioterapisti, la promozione nella sede per ingegneri, architetti, avvocati, commercialisti, grafici, bancari; mai per commessi, baristi, parrucchieri), al massimo una volta ogni cinque anni, mai più di due traslochi, molto più raro con figli piccoli; la risposta di default è restare; un trasloco pesa sui figli (scuola, amici, l'adolescente che non ti parla) e lo stesso vale per un tuo trasferimento.
- **Nazionale maggiore**: il CT pesa Palloni d'Oro (+6 ciascuno, fino a +12), podi (`poPod`), reputazione, la stagione (gol) e i trascorsi nelle giovanili azzurre; chi è vicino al taglio viene chiamato agli stage di Coverciano, e chi resta fuori sa chi gli sta davanti.
- **Chi ti segue**: una riga per club (stemma, nome e campionato, interesse e volte che ti hanno visto, pulsanti sotto), leggibile anche sul telefono.

## V.0.45.0 — Distanze nella Vita, sorteggio dei calendari, allenamento stile FM (fatto)
- **Dove vivi e dove sono gli altri** (`vgHere`, `vgKm`, `vgHomeTown`, `vgFriendKm`, `vgPaParents`, `vgTrip`): si vive vicino alla squadra se è lontana da casa (oltre 80 km) o all'estero; i tuoi e gli amici di sempre stanno dove sei cresciuto; i genitori di chi ti sta accanto dove l'hai conosciuto/a. Vicino entro 60 km; oltre serve un viaggio (macchina, treno, treno o volo, volo) con costo e stanchezza.
  - Pranzo della domenica dai tuoi solo entro 60 km (oltre «Quando torni a casa?»); dai suoceri: se sono lontani «un weekend da loro alla prossima sosta», «invitiamoli noi» o videochiamata.
  - Compleanno di un amico lontano (`va_complF`: sorpresa con il viaggio, videochiamata e regalo spedito, messaggio); compleanno dei genitori lontani con il viaggio; nozze di un amico con viaggio e albergo; l'amico lontano che viene a trovarti alla partita (`va_stadioF`); la rimpatriata a casa quando vivi lontano (`va_rimpatriataF`, in sosta o in estate senza stanchezza); la mano per il trasloco solo da chi abita vicino.
  - In Vita i pulsanti seguono la distanza: con gli amici e i fratelli lontani «Chiama» e «Un regalo», non la pizza.
- **Sorteggio dei calendari di campionato** (`calPublishNext`, a metà luglio, tutte le modalità): messaggio senza spoiler, «Guarda il sorteggio» (`calDrawShow`: le giornate che contano escono una alla volta) o «Scopri subito». Le giornate che contano: prima, derby di andata e ritorno (il club più vicino entro 60 km), le due favorite, i turni infrasettimanali, la prima di ritorno, l'ultima; poi le prime cinque giornate.
- **Allenamento stile FM** (allenatore, prima squadra): calendario del mese, una riga per settimana con focus (Settimana tipo, Equilibrato, Tattico in possesso, Tattico non possesso, Fisico, Tecnico, Preparazione della partita, Recupero), intensità (da molto leggera a molto alta), Copia, Incolla, Svuota; per ogni giorno tre sedute colorate per area, modificabili (la settimana diventa «Personalizzata»); le partite (campionato, coppe, amichevoli) con stemma, casa o trasferta e risultato; le settimane passate in sola lettura. In alto: settimana in corso, prossimo avversario, preparazione, forma, intesa e morale. Sotto, la settimana tipo di sempre.
  - Il focus prepara le sedute intorno alle partite (`tGen`): recupero il giorno dopo (anche il lunedì dopo la domenica), rifinitura e video il giorno prima; nei giorni di allenamento della settimana tipo le sedute del focus, a rotazione.
  - Dati: `t.plan.wk[stagione*100+settimana] = {f, i, d}`; `tDays(t, w)` usato dal motore (`coachWeekPlan`, `teamWeek`, condizione, settimana tipo dell'efficacia tattica, riunione dello staff).
  - Intensità (`tIntMul`: 0,7–1,3): crescita di forma, intesa e tecnica; fatica in più (−6 di forma a ogni gradino sopra la normale); infortuni ×intensità^1,6.

## V.0.46.0 — Allenamento più ricco, Deadline Day in diretta, interviste vere (fatto)
- **Sedute dell'allenatore** (`SESS`, 39): nuove torello, piede debole, rigori, coordinazione e motricità, gioco di posizione, partita a tema, costruzione dal basso, difesa sui piazzati, sabbia, test GPS, crioterapia, mental coach di gruppo (+morale), giorno libero (+morale, recupero). `sessOk(k, livello)`: scuola calcio solo 8 sedute di gioco e movimento (`SESS_ONLY.baby`), attività di base 18 (tecnica e gioco), palestra e sabbia mai con i bambini, crioterapia e sabbia solo semiprofessionisti e professionisti, GPS solo professionisti. Vale nelle tendine, nella settimana tipo e nei focus (nuovo focus «Crescita dei giovani»).
- **Extra del calciatore** (`PERS`, 35): coordinazione (5-12 anni), piede debole, freestyle, calcetto, colpo di testa, punizioni e rigori, boxe, sabbia, preparatore dei portieri privato, mental coach, nutrizionista, pilates; solo tra i dilettanti la corsetta dopo il lavoro; solo nei professionisti crioterapia, dati GPS e la seduta extra con il preparatore del club (`cat`).
- **Deadline Day** (`ddWeek`): oltre al riepilogo, la diretta (`ddShow`, messaggio `dd`, «Segui la diretta»): dalle 9 alla chiusura (20:00 nei professionisti, 23:00 tra i dilettanti) trattative e ufficialità dall'anagrafe (prima la tua squadra, poi le squadre del tuo livello), un affare che salta all'ultimo, il procuratore che chiama (calciatore), il DS (allenatore), un'offerta in Posta da decidere; in chiusura il conto delle operazioni. Poi l'ultima domanda dei giornalisti (`dd_int`): per l'allenatore «hai la squadra che volevi?» (se dici di sì, dieci settimane dopo si guarda la classifica).
- **Interviste** (`ivWeek`, da `bondWeek`, ogni 5 settimane al massimo e solo quando c'è un motivo): calciatore — voci di mercato (le società che ti seguono rallentano o accelerano), poco spazio, Nazionale, contratto in scadenza, fischi dei tifosi, derby (vicino entro 30 km), obiettivi di inizio stagione (i gol promessi si contano a metà stagione); allenatore — il tuo futuro, i giovani (dopo 8 settimane si contano gli esordienti), cosa chiedi al mercato (un po' di budget in più, ma il presidente non ama le richieste pubbliche). La testata è quella della categoria (`socPress`) o, in A e B, una nazionale. Gli effetti toccano fiducia, compagni, curva (`SOC().cur`), società; i ricordi (`S.ivMem`) tornano con un messaggio. Storico in Social («Le tue interviste»).
- Le risposte già tra virgolette non vengono più racchiuse due volte nel resoconto.

## V.0.47.0 — Le testate e le loro redazioni (fatto)
- **Testate per paese** (`PRESS_NAT`): in Italia cinque nazionali (Gazzetta Sportiva, Corriere dello Stadio, Tutto il Calcio, Calcio TV, Pallone24), nei 27 paesi esteri due quotidiani sportivi e una tv ciascuno; in ogni città il giornale locale (`socPress`). Nomi di fantasia: nessuna redazione inventata viene attribuita a un giornale vero.
- **Organigramma** (`pressMk`): direttore, vicedirettore, caporedattore calcio, inviati (uno nel locale, 2-4 nei nazionali), opinionista (a volte un ex calciatore). Ogni giornalista ha nome della sua nazionalità (anche donne), età, tono (velenoso → amico dei calciatori) e un rapporto con te (0-100). Le testate nascono quando servono (`pressGet`) e restano in `S.press`.
- **Le redazioni cambiano** (`pressYear`, al cambio di stagione da `pressWeek`): si invecchia, pensione a 65-67 anni, il direttore se ne va (il vice o il caporedattore prende il posto, oppure arriva il caporedattore di un altro giornale), inviati che passano a un'altra testata (e ti portano dietro il rapporto), promozioni, assunzioni di giovani, nuovo opinionista. Storico per testata e un messaggio «Cambi nelle redazioni» per i giornali che ti seguono.
- **Chi ti segue** (`pressFor`): il giornale della città sempre; i nazionali dalla Serie C in su (in C solo i due quotidiani principali), all'estero nelle prime due serie. Vale per calciatore, allenatore, dirigente, presidente.
- **Interviste con una firma**: la domanda la fa un inviato o il caporedattore di una di quelle testate («Nome Cognome (Testata)»). Ogni risposta muove il rapporto con quel giornalista: le risposte di squadra lo migliorano, quelle chiuse o polemiche lo peggiorano. Chi ti stima ogni tanto ti dedica un ritratto (follower, reputazione), chi non ti sopporta ti attacca (curva, fiducia).
- **Social → «Le redazioni che ti seguono»**: le schede delle testate con organigramma, età, tono, rapporto e ultimi cambi.
- Corretto: una decisione da presidente rimasta aperta dopo aver lasciato la presidenza non manda più in errore il gioco.

## V.0.48.0 — La federazione e le nazionali in tutte le modalità (fatto)
- **Organigramma federale** (`fedOf`, per ogni nazionale, nato quando serve): presidente, vicepresidente vicario, segretario generale, commissario tecnico, CT dell'Under 21, coordinatore delle nazionali giovanili, capo delegazione; per l'Italia anche il consiglio federale (sei consiglieri). Nomi della nazionalità, età, «dal …», cronologia. Nella pagina Nazionali, sotto la squadra scelta, per tutte le modalità.
- **Cambia negli anni** (`fedWeek`): ogni stagione si invecchia e qualcuno lascia; il CT salta spesso dopo una qualificazione mancata (70%) o, per le grandi nazionali, dopo un torneo andato male; al suo posto un allenatore libero dell'anagrafe (Italia), il CT dell'Under 21 o un nome nuovo. Se il CT sei tu (carriera da allenatore), decide la tua carriera. Elezioni federali ogni quattro anni (estate 2028, 2032…): il presidente in carica parte avanti, uno sfidante con un programma; un presidente nuovo a volte cambia il CT.
- **Da presidente di club** (Italia): a luglio dell'anno elettorale voti uno dei due candidati (o scheda bianca). Se hai votato il vincitore e hai un nome, ti possono proporre il **consiglio federale**. Da consigliere, a fine stagione, voti la proposta di riforma prima della decisione (passa nel 68% dei casi se voti a favore, nel 32% se contro); decadi se lasci la presidenza del club.
- **Candidarsi alla presidenza federale**: da consigliere con reputazione alta, all'elezione successiva. La probabilità dipende dalla reputazione. Se vinci cedi la società al suo valore e diventi **presidente federale**: stipendio, scegli il CT tra tre allenatori liberi e il CT dell'Under 21 (la scelta pesa un po' sulla forza dell'Italia), la tua parola sulle riforme vale quasi tutto, la fiducia sale e scende con le partite della Nazionale; se crolla il consiglio si agita. Alla scadenza ti ricandidi; se perdi lasci e torni dirigente o compri una società.
- Già c'erano: calciatore convocato (giovanili e maggiore), allenatore CT, convocati del tuo club per DS/presidente/allenatore.

## V.0.49.0 — Le decisioni in famiglia, cambiare ruolo, le rivalità (fatto)
- **Consiglio di famiglia** (`famNew`, messaggi `fam`): le scelte grandi si discutono. Voci: tu, il partner (pesa di più), i figli secondo l'età (sotto i 6 anni non capiscono, gli adolescenti si oppongono a un trasloco, un bambino può esaltarsi per un grande club, i figli adulti «decidete voi»), i tuoi genitori se il trasloco è lontano. Pro e contro calcolati (stipendio, categoria, grande club, estero, km, lavoro del partner, scuola dei figli, rivalità). Fino a due giri di discussione: **ascolto** (ammorbidisce i contrari), **compromesso** (sposta tutti verso il centro: «prima vado io, voi mi raggiungete a fine anno scolastico», «un anno di prova a distanza», «solo un paese vicino»…), **insisto** (funziona se i pro superano i contro). Poi la decisione: chi era d'accordo migliora il rapporto, chi è scavalcato lo peggiora; essersi ascoltati vale sempre qualcosa. Lasciata a metà per tre settimane, si decide senza di te.
- **Argomenti**: un'offerta a più di 150 km o all'estero («👪 Parlane in famiglia» nel messaggio; calciatore, allenatore, dirigente); il lavoro lontano del partner (prima era un bivio, ora è una discussione con le stesse scelte); le tue proposte dalla pagina Vita: provare l'estero, puntare a un grande club (mandato al procuratore), avvicinarsi a casa (ricerca vicino), smettere (dai 30 anni), fermarsi un anno.
- **Dopo**: se la famiglia aveva detto «tutti insieme», il trasloco è deciso (niente domanda «ci trasferiamo?» e meno contraccolpi per i figli); «prima vado io» = un periodo a distanza e il ricongiungimento a fine stagione; firmare dopo aver deciso di no costa caro; firmare senza averne parlato un po'.
- **Cambiare ruolo** (`RCV_TO`, `rcvStart`): da calciatore, dopo i 30 anni il mister può proporti di arretrare (punta → trequartista, trequartista → regista come Pirlo, mediano → libero come Matthäus, ala → terzino come Zambrotta, terzino → centrale…), più spesso se le gambe calano o non segni più; da giovane raramente, se rendi di più altrove. Puoi chiederlo tu dalla pagina Giocatore (il mister può dire di no). Dieci settimane di riconversione: parti dall'adattamento che hai, lo impari in allenamento e giocando, poi scegli se restare o tornare indietro. La posizione preferita e il ruolo non si cambiano più a piacere dai 16 anni. Da allenatore: «Cambiagli ruolo» nella scheda di un tuo giocatore (i giovani titolari possono rifiutare), dieci settimane, poi il rapporto dello staff.
- **Rivalità** (`rivLevel`): derby della città, rivalità storiche (Monza–Como, Pisa–Livorno, Verona–Vicenza, Bergamo–Brescia, Catania–Palermo, Modena–Reggio Emilia, Cesena–Rimini, Ascoli–Samb, Terni–Perugia… e all'estero Madrid–Barcellona, Liverpool–Manchester, Lisbona–Porto…) tra le squadre principali delle città, sfide di campanile tra piccole squadre vicine. Le partite di rivalità contano di più per curva, morale, fiducia della società e il bilancio personale delle sfide.
- **La squadra del cuore**: quella della tua città (o la grande più vicina), cambiabile una volta nella pagina Vita. Un'offerta delle rivali lo dice e pesa in famiglia; «Con le rivali mai» blocca le loro offerte (anche quelle del procuratore). Firmare per una rivale: curva diffidente, amici che ti danno del traditore; firmare per la squadra del cuore: curva in festa.

## V.0.50.0 — Orientamento e squadra del cuore dalla creazione (fatto)
- **Creazione** (tutte le modalità): «Ti piacciono» (le ragazze, i ragazzi, le ragazze e i ragazzi, lo scoprirò crescendo) e «Squadra del cuore» (quella della tua città o la più vicina, nessuna, o una di Serie A, B, C). `creaExtra` dopo `newGame`/`newCoachGame`/`newExecGame`/`newPresGame`.
- **Lo scopri crescendo**: tra i 14 e i 21 anni l'evento «Qualcuno a cui pensi spesso» (una ragazza, un ragazzo, entrambi); finché non lo sai, niente incontri.
- **Cambia negli anni**: da single, ogni tanto (al massimo una volta ogni cinque anni) «Qualcosa sta cambiando»; e nella pagina Vita, da single, puoi cambiarlo quando vuoi. Negli incontri, se ti piacciono entrambi, capita l'uno o l'altra.
- **Coppia di due uomini**: «uniti civilmente», niente gravidanze ma il percorso dell'affido o dell'adozione (uno o due anni), poi arriva un bambino di qualche anno. Da calciatore, allenatore o dirigente: «Lo diciamo?» — in pubblico (sostegno, follower, qualche insulto rimosso, serenità), solo a squadra e amici, o tenerlo per voi (il partner ci resta male).

## V.0.51.0 — Dallo studio di PC Calcio e Scudetto: schedina, pronostico, scheda rapida (fatto)
- **Studio** in `STUDIO-PCCALCIO-SCUDETTO.md`: cosa rendeva amati PC Calcio (Promanager, la Base de datos, Proquinielas, il volto di Michael Robinson, l'immediatezza) e Scudetto (una stagione in un pomeriggio, niente di estetico che non serva, l'universo parallelo dei ragazzi prodigio, attribute masking, i numeri da sfogliare), cosa abbiamo già, cosa prendere in ordine.
- **La schedina** (`schWeek`, pagina Vita, tutte le modalità): ogni settimana 14 partite di Serie A e B (prima la A), 1-X-2 con doppie e triple, una colonna 1 €, massimo 512 colonne; le percentuali di ogni segno accanto; «il consiglio del ricevitore» riempie con i segni più probabili e quattro doppie sulle partite più incerte. Il 14 paga il montepremi (più alto se ci sono sorprese), il 13 qualche migliaio di euro, il 12 qualche centinaio; messaggio della ricevitoria con il bilancio da quando giochi.
- **Il pronostico e il bilancio** (`pronWeek`): alla seconda settimana l'opinionista (o il caporedattore) di una testata che ti segue pubblica la sua classifica del tuo campionato (le prime tre, le ultime tre, il posto della tua squadra con un giudizio); a fine stagione rilegge il pronostico e dà il voto a te (calciatore), all'allenatore o alla dirigenza.
- **Scheda al passaggio del mouse** (computer): sui nomi dei giocatori dell'anagrafe, una scheda rapida con ruolo, posizione, età, squadra, valutazione, presenze e gol della stagione.

## V.0.52.0 — Il nome definitivo: Novanta (fatto)
- Tra cinque proposte (Una vita in campo, Novanta, Fischio d'inizio, Palla al centro, GP Calcio con logo nuovo) Paolo ha scelto **Novanta**, con il logo del **cronometro 90'**: cerchio viola GPverse, giro dorato a tre quarti (il tempo che passa), il pulsante del cronometro in alto, «90'» al centro.
- `GAME.name = 'Novanta'`, motto «il calcio, una vita intera». `nvMark(sz)` è il logo del gioco (schermata iniziale, barra in alto); il marchio GPverse (`gpMark`) resta accanto al numero di versione e in fondo a ogni pagina («GPverse · Novanta V.x»). Icone dell'app (192, 512, maskable) rifatte con il cronometro; titolo della pagina, manifest e intestazioni dei file aggiornati.
- Il salvataggio usa ancora la chiave `gpverse_gpcalcio_save`: le carriere in corso restano.

## V.0.53.0 — Fuori dal campo (fatto)
- **Il tempo libero** (`TL`, `tlWeek`, pagina Vita, tutte le modalità, dai 12 anni): una scelta che vale settimana dopo settimana finché non la cambi. Famiglia (serenità, rapporto con partner e figli), amici e compagni (morale), riposo (condizione), un hobby a scelta tra dieci (serenità; ogni tanto conosci qualcuno: un presidente, un DS, un vecchio allenatore, una persona che magari…), l'immagine (follower, eventi per sponsor pagati secondo la tua fama, un po' meno riposo), la beneficenza (reputazione, curva), lo studio (60 settimane per il diploma, 120 per la laurea triennale, 90 per la magistrale; serve per i corsi da allenatore). Ognuno ha le sue occasioni (eventi `tl_*`, una ogni dodici settimane al massimo). Il diario «Fuori dal campo» tiene le ultime cose successe.
- **Sponsor e media** (`md_*`), per chi gioca, allena o dirige, più spesso se hai un nome: lo spot da testimonial (attenzione all'app di scommesse: alla società non piace), l'ospitata in tv (dire quello che pensi può diventare un caso), una mattina a scuola, l'inaugurazione di un negozio, dai 30 anni e con un grande nome l'autobiografia.

## V.0.54.0 — L'agenda della settimana, la casa, le attività (fatto)
- **La tua settimana** (Panoramica, `agendaItems`): in un riquadro la partita della settimana (domenica o mercoledì), gli allenamenti, i compleanni in famiglia (figli, genitori), il tempo libero scelto, la schedina da giocare o da controllare, la rata del mutuo, gli incassi delle attività, le decisioni in Posta. Ogni riga porta alla pagina giusta.
- **La casa** (pagina Vita, dai 18 anni): si vive in affitto finché non compri; il prezzo dipende dalla città (Milano, Roma, Londra… costano di più). In contanti o con il mutuo (anticipo 20%, rata settimanale): la casa sale di valore e di serenità; rata non pagata = serenità giù e, dopo otto, l'asta. Se ti trasferisci, la vendi, la affitti (un'entrata) o la tieni.
- **Le attività in città** (fino a quattro): bar, ristorante, negozio sportivo, scuola calcio con il tuo nome (porta reputazione), palestra, bed and breakfast, appartamento da affittare. Ognuna ha capitale, rendimento medio e rischio; la tua fama aiuta gli incassi. Imprevisti (guasti, controlli, dipendenti), offerte d'acquisto, il socio che vuole allargarsi. Si possono vendere.

## V.0.55.0 — Le iscrizioni del settore giovanile (fatto)
- **La società decide** (presidente, DS, direttore tecnico, responsabile del settore giovanile: pagina Giovanili, sotto il proprio vivaio) quali campionati giovanili disputare e quante squadre avere per annata nell'attività di base (Esordienti fino a 3, Pulcini, Primi Calci e Piccoli Amici fino a 4).
- **Il minimo del regolamento** (`YT_MIN`): Serie A e B Primavera, Under 17, Under 16, Under 15; Serie C Primavera, Under 17, Under 15; Serie D ed Eccellenza la Juniores; più in basso nessun obbligo; all'estero tutte quelle del paese.
- **Dalla stagione successiva** (le iscrizioni si fanno d'estate): chi resta senza campionato lascia la società; ogni categoria nuova fa crescere il livello del vivaio. Costo stimato a stagione mostrato prima e dopo la scelta. Messaggio con le iscrizioni a inizio stagione.

## V.0.56.0 — Il calcio femminile, la colonna Calcio in Carriera, la partita d'addio vera (fatto)
- **Sezioni femminili** (`c.fs`): 102 società italiane hanno la prima squadra femminile, su quattro livelli: Serie A Femminile (12), Serie B (14), Serie C (3 gironi), Eccellenza (4 gironi). Campionati simulati con classifiche, promozioni e retrocessioni (A: ultime 2 giù; B: ultime 3; C: ultime 2 per girone; Eccellenza: prime dei gironi e migliori seconde su), forza che cresce o cala con i risultati e con l'investimento della società. Ogni estate qualche società apre la sezione.
- **Le giocatrici** sono nell'anagrafe (nomi femminili, qualche straniera in Serie A) per Serie A e B e per la sezione dove lavori; crescono fino ai 24 anni, calano dopo i 30, smettono tra i 31 e i 36. Stessa macchina del vivaio (`yk 'fem'`), tenute fuori dalle cose del vivaio maschile.
- **Allenatore**: le panchine femminili sono tra i posti liberi (squadra «fe», prima squadra femminile) con patentino, prestigio e stipendio del livello; si passa liberamente tra maschile e femminile.
- **Dirigente**: nuovo ruolo **Responsabile del calcio femminile** (offerte e posti liberi); presidente, DS e DT della società hanno la pagina **Calcio femminile**: investimento a stagione (minimo → da vertice), rosa, classifica; se la società non ha la sezione, **aprirla** (si parte dall'Eccellenza la stagione dopo; il presidente la paga dal bilancio, e ogni settimana la spesa della sezione).
- **Carriera**: nuova colonna **Calcio** (Maschile / Femminile; poi calcio a 5 e beach soccer).
- **Giovanili e femminile nelle pagine**: nella pagina Settore giovanile la scheda «Calcio femminile» della società scelta con la classifica.
- **Corretto — la partita d'addio**: il messaggio chiedeva di scegliere chi invitare ma non c'era dove farlo, e sembrava tutto bloccato. Ora nella Panoramica del ritirato scegli fino a tre gruppi (compagni di sempre, glorie del club, i tuoi allenatori, la famiglia in campo, i rivali di una vita) e giochi la partita: racconto, gol, incasso in beneficenza, reputazione e rapporti. E c'è scritto chiaramente che per andare avanti bisogna scegliere il prossimo capitolo (allenatore o dirigente).

## V.0.57.0 — Correzioni dalle note del 20/12 (fatto)
- **Sorteggi delle coppe nazionali una o due settimane prima del turno** (quando il turno prima è già finito): il messaggio del sorteggio arriva prima, l'annuncio della partita dopo. Gli accoppiamenti sorteggiati sono quelli giocati (`cur.pre`). Se due turni sono in settimane consecutive, il sorteggio resta nella settimana della partita.
- **Cambiare ruolo principale**: nella pagina Giocatore, oltre ai ruoli consigliati, tutti gli altri («Altri ruoli»): il mister decide secondo quanto ti vede adatto, la fiducia e l'età.
- **Il messaggio del mister quando ti sposta**: se nel modulo la tua casella c'è (il trequartista nel 4-2-3-1), dice che per ora la occupa un compagno, invece di «non c'è la casella».
- **Famiglia all'estero**: la distanza non è più «NaN km»; la casa ricorda il paese. Tornando in Italia (o andando all'estero) scatta la decisione sulla famiglia; e nella pagina Vita, se la famiglia vive lontano da dove lavori, «Trasferiamoci tutti a…».
- **Niente offerte nelle 12 settimane dopo la firma** (tranne la tua società).
- **La «domenica diversa»**: se c'è la partita diventa il lunedì libero; nove idee diverse che non si ripetono di seguito (parco avventura, lago, il torneo di tuo figlio, mercatino, terme, zoo safari, mare fuori stagione, i nonni, il museo).

## V.0.58.0 — Rifiutare con una motivazione, gli obiettivi della società, il paracadute (fatto)
- **Perché rifiuti?** (`declReasons`, `declWhy`): rifiutando un'offerta (calciatore, allenatore, dirigente) si sceglie la motivazione tra quelle che hanno senso per quell'offerta: soldi («non guadagnerei di più»), famiglia, il lavoro del partner, la scuola dei figli, la categoria più bassa, il poco spazio, l'estero (o il restare all'estero), la rivale della squadra del cuore, restare nella propria società, aspettare una squadra più importante, il progetto, chiudere la carriera qui, nessuna motivazione. Conseguenze: la società può rilanciare (+12–30%, «ultima parola»), le offerte simili smettono di arrivare per un periodo (lontane da casa, dall'estero, dalle categorie inferiori, da squadre più deboli), la famiglia apprezza, la tua società e i tifosi apprezzano, il procuratore si muove per una squadra più importante. La risposta della società arriva in Posta.
- **Obiettivi della società** (`objStart` alla 2ª settimana, `objEnd` a fine campionato, riquadro «Obiettivi della società» nella Panoramica con l'avanzamento): oltre alla classifica, due obiettivi di squadra (giovani: 3 under 21 con 10 presenze; coppa: superare 1 o 3 turni; gol fatti o gol subiti; derby senza sconfitte; conti senza perdite per il presidente) e uno personale (calciatore: gol, assist, presenze o media voto secondo ruolo e spazio previsto; allenatore: lanciare 2 under 21). Bilancio con premio (calciatore: 6% dell'ingaggio per obiettivo personale) e fiducia della società.
- **Il paracadute**: chi retrocede dalla Serie A incassa 10, 15 o 25 milioni secondo gli anni di Serie A (per il presidente nel bilancio); per i conti in crisi la società lo mette nell'obiettivo.
- Corretto: le offerte subito dopo la firma erano bloccate anche a inizio partita.

## V.0.59.0 — il target del procuratore e il parere dei senatori

- **Target del mandato** (requests.js, `AG_OBJ`, `agRoles`, `agTargetOk`): nel mandato di trasferimento scegli *che squadra cerchi* — salvezza (club nel terzo basso della forza del suo campionato), metà classifica, alta classifica, vincere (top 14%), progetto giovani (vivaio forte), primo livello (Serie A o prima divisione estera) — e *che ruolo vuoi*. Calciatore: elemento chiave (titolare atteso e più forte della media), titolare, chioccia (≥29 anni in un club con vivaio), riserva, giovane promessa (≤23 anni in un club almeno al tuo livello). Allenatore: primo, vice, prima squadra femminile, settore giovanile. Dirigente: stesso ruolo o DS, DT, responsabile settore giovanile, osservatore, responsabile femminile. Il target si vede in «Mandato in corso».
- **Il parere dei senatori** (pres.js): con la squadra nell'ultimo quarto della classifica, prima di esonerare il mister il presidente chiama il capitano, il vice o un senatore. Se sei tu scegli: difenderlo (70% che resti), chiedere una scossa (esonero più probabile), restarne fuori. Lo spogliatoio è una casa di vetro: il mister può venirlo a sapere (fiducia ±), la stampa pure.
- **Allenatore**: prima del primo esonero di stagione la società sente il gruppo; se il morale regge (con la motivazione del mister) ti dà un'ultima chiamata.

## V.0.60.0 — Provano a farti cambiare idea; il momento della squadra (fatto)

- **Il ritiro non è mai solo tuo** (pres.js, `stayWeight`, evento `stay_ret`): se conti qualcosa nella società (capitano o vice, curva, spogliatoio, reputazione, fiducia del mister), quando annunci il ritiro il presidente prova a trattenerti, con il vice capitano e lo striscione della curva. Tre scelte: ti ritiri lo stesso; un'ultima stagione (contratto prolungato, saluti alla fine di quella dopo); finisci la stagione e smetti dopo l'ultima giornata (messaggio «L'ultima partita»). Una volta a stagione.
- **Andare via** (`stay_go`, `stay_coach`): accettata un'offerta di un'altra società, se sei importante la tua prova a trattenerti con l'adeguamento (+10% e un anno in più): vai lo stesso (la curva non la prende bene), resti con l'adeguamento o resti senza chiedere niente (curva, compagni, fiducia). Da allenatore lo stesso quando il presidente si fida di te.
- **Il momento della squadra** (`ctxRun`, `ctxWeek`): con tre sconfitte di fila, da calciatore la riunione tra giocatori senza il mister (parli tu, ascolti, cena tutti insieme o «il problema è il mister») oppure a casa chi ti tira su; da allenatore lo staff ti chiede come gestirla (discorso, i senatori da soli, ritiro di due giorni, giorno libero: pesano la tua capacità di motivare, la fiducia del presidente). Con quattro vittorie di fila gli elogi del mister davanti a tutti, o da allenatore come gestire l'euforia (elogi pubblici, guardia alta, un'occasione a chi gioca meno). Al massimo una ogni sei settimane per tipo.

## V.0.60.1 — Correzioni dalla prova del 20/12 pomeriggio (fatto)
- **Posti di lavoro per zona** (requests.js: `PROV_REG`, `cityReg`, `jobGeo`, `jobOk`, `jobFiltHTML`): nella pagina Lavoro di allenatore e dirigente il filtro per zona (tutte, vicino a casa entro 60 km, senza trasferirsi entro 150 km, la mia regione, una regione qualsiasi, Nord/Centro/Sud, solo Italia, solo estero) e «solo dove ho i requisiti». Ogni posto mostra città e regione, distanza dalla casa vera (quella della pagina Vita, non la città di nascita) e se è «da casa», «pendolare» o «serve trasferirsi». Le stesse informazioni nelle offerte in Posta. Il mandato al procuratore ha anche «senza trasferirmi» e «nella mia regione». La regione viene dalla provincia del comune (le grandi città dal comune più vicino).
- **Il procuratore resta** (`agCarry`): smettendo di giocare (o passando tra panchina e scrivania) il procuratore ti segue alle stesse condizioni.
- **I figli** (`KID_ACT`, `kidAct`): ogni figlio ha il suo rapporto e cose da fare insieme secondo l'età (un pomeriggio con i piccoli, il parco, la gita della domenica, i compiti, la Play, lo stadio, accompagnarlo all'allenamento se gioca, una chiacchierata, una cena fuori, un regalo). Il rapporto cala piano se non ci passi tempo, più in fretta da adolescenti. «Gioca a calcio» solo se si è iscritto alla scuola calcio (o «fa pallavolo/basket»).
- **Senza un lavoro** (`vitaWork`): la febbre dei figli, la nascita, l'anniversario e la recita non parlano di allenamenti e partite quando non ne hai.
- **Lavori della famiglia**: chi ha più di 26 anni non è più «studente».

## V.0.61.0 — Il tempo senza lavoro, la famiglia tutta insieme, i gusti dei figli (fatto)
- **Senza panchina o senza incarico** (pres.js, `idleHTML`, `idleWeek`; pagina Lavoro di allenatore e dirigente):
  - **stage** di tre settimane da un allenatore (o un DS) di un grande club, due italiani e due esteri a scelta, con il costo di viaggio e alloggio. Si può ricevere un no. Ogni settimana crescono le qualità dello stile di quell'allenatore (tattica, tecnica o preparazione fisica, più la lettura della partita; per il dirigente valutazione e trattativa). Alla fine reputazione e un legame con lui; a volte, settimane dopo, ti segnala a una società che cerca;
  - **partite e allenamenti** vicino a casa (entro 150 km), uno a settimana: un po' di lettura della partita o di occhio per il talento; chi ti vede spesso in tribuna, se poi cerca un allenatore o un dirigente, può chiamarti;
  - **ospitate in tv** (con un minimo di nome): gettone secondo la reputazione e un taglio da scegliere (tecnico, diretto, prudente); dopo tre buone ospitate la proposta da **opinionista fisso** fino a fine stagione, con un compenso a puntata e il nome che gira. Si chiude se trovi lavoro.
- **Gli imprevisti della vita tengono conto del lavoro** (life.js, `vitaWork`, `vwFix`): senza squadra né incarico i messaggi della vita (famiglia, amici, tempo libero, media) non parlano di partite, allenamenti, compagni o società; l'amico non viene più «alla partita» (l'invito non arriva proprio); la cena di squadra diventa con gli amici di sempre.
- **Tutti insieme** (`FAM_ACT`): la domenica fuori, la cena con i telefoni spenti, la serata giochi o film, il parco divertimenti, il pranzo dai nonni (se abitano vicino), una settimana di vacanza (in estate, a Natale o quando non lavori). Contano per chi ti sta accanto e per ogni figlio.
- **I gusti dei figli** (`kidInt`): ogni figlio ha la sua passione: calcio (più spesso i maschi, e un po' di più se sei del mestiere), pallavolo, danza, nuoto, basket, tennis, judo, ginnastica… o nessuna. Solo chi ama il calcio chiede la scuola calcio; gli altri chiedono il loro sport (`v_kidsport`). In Vita «gioca a calcio», «fa pallavolo» o «le piace la danza»; accompagnarli vale per ogni sport; la torta del compleanno ha la forma della loro passione.

## V.0.61.1 — Fare davvero il commissario tecnico (fatto)
- **Il problema**: per le nazionali che non hanno giocatori nei campionati simulati (Bulgaria e tante altre) il bacino dei convocati era vuoto, e da CT non c'era altro da fare.
- **Chi gioca in patria** (`ntGen`): oltre ai giocatori del paese nell'anagrafe, una quarantina di giocatori che giocano in patria o in campionati minori, con nomi e cognomi del paese, livello secondo la forza della nazionale; sempre gli stessi, invecchiano e vengono sostituiti.
- **Modulo, mentalità, titolari** (`ctXI`, `ctBonus`): otto moduli, mentalità difensiva/equilibrata/offensiva (cambia la partita), undici titolari scelti tra i convocati; un undici più debole del possibile o con ruoli scoperti costa forza, il gruppo che si conosce aiuta. La pagina mostra quanto pesano le tue scelte.
- **Calendario e risultati** (`ctFix`): le partite della nazionale con i risultati e i marcatori; a ogni sosta in Posta la lista dei convocati (con i titolari) e le partite.
- **Licenza** (`ctLicOk`): le offerte delle federazioni UEFA solo con la UEFA PRO, le altre con almeno la UEFA A; chi l'aveva già accettata senza licenza ottiene una deroga (in distinta va il vice).

## V.0.62.0 — Simpatie e antipatie che pesano davvero (fatto)
- **Quanto ti sta a cuore una società** (pres.js, `lkWhy`, da −100 a +100, con i motivi): la squadra del cuore (+70) e le sue rivali vere (−30/−50, solo le squadre principali delle città, mai le seconde squadre); gli anni passati in una società (fino a +30), da idolo (+15); un esonero (−25) o una mancata conferma (−12); le persone dei legami che lavorano lì adesso (+8 se ci stai bene, −10 se è finita male); quello che segni tu (simpatica/antipatica, +/−).
- **Effetti**: nelle offerte una riga «Per te: … è una società simpatica/antipatica (perché)»; firmare per una società che ami dà morale e serenità, per una che non sopporti li toglie (con un messaggio); dopo le partite contro chi ti sta a cuore o antipatico un messaggio e il morale (tuo da calciatore, del gruppo da allenatore) che sale o scende con il risultato; da ex, applausi o fischi.
- **Carriera → Simpatie e antipatie**: elenco con barra, etichetta e motivi; +/− per ogni società e «Mi è simpatica / Non la sopporto» per le squadre del tuo campionato. Vale in tutte le modalità.

## V.0.63.0 — Calcio a 5 e beach soccer (fatto, calciatore)
- **Il mondo** (pres.js, `FUT`, `futBuild`, `futPlay`, `futEnd`): calcio a 5 con Serie A (16), Serie A2 (2 gironi da 14), Serie B (4 gironi da 12), stagione da settembre a maggio; beach soccer con Serie A (16) e Serie B (12), luglio e agosto. Squadre con il nome delle città («Città di … Futsal Club», «… C5», «… Beach Soccer»), forza del livello presa dal calcio a 11 (Serie A del calcio a 5 come la B, A2 come la D, B come la Promozione). Classifiche, scudetto, promozioni e retrocessioni.
- **Da calciatore**: offerta di una squadra di calcio a 5 (`fut_offer`) più probabile con l'età (dai 30 anni), se giochi poco o se sei svincolato; il livello dipende da quanto sei forte. Accettando, il contratto nel calcio a 11 si rescinde e risulti svincolato: le offerte per tornare arrivano come sempre e, firmandone una, si torna (`moveTo`). Ogni settimana in stagione si gioca: presenza secondo il livello rispetto alla squadra (la tecnica conta di più), gol e assist secondo il ruolo, voto, morale, ingaggio. Chi gioca a 5 può avere l'offerta per l'estate nel beach soccer.
- **Carriera**: una riga per stagione con la colonna Calcio «Calcio a 5» o «Beach soccer», il piazzamento nelle note e lo scudetto tra i trofei. Panoramica: il riquadro della squadra con la classifica.
- **Ancora da fare**: ~~allenare e dirigere nel calcio a 5 e nel beach soccer; le partite in 2D sul campo piccolo~~ (V.0.82.0); ~~partecipare alle nazionali di calcio a 5 e beach soccer~~ (V.0.85.0).

## V.0.64.0 — I ruoli dello staff come in FM27, giocabili (fatto)
- **Allenatore** (pres.js, `SPEC`, ruoli `prep`, `gkc`, `ma`, `cp` nel sistema dei posti di lavoro: `reqFor`, `prestige`, `coachSalary`, `refreshVacancies` estesi): preparatore atletico, preparatore dei portieri, match analyst, allenatore dei calci piazzati. Posti liberi nelle prime squadre (preparatori fino alla Prima Categoria, analyst e calci piazzati fino alla Serie D), stipendio da staff, si lavora con il mister come vice e collaboratori (deleghe, esoneri, traghettatore).
- **Dirigente** (`cs`, `lm`, `tm`, `ra`): capo degli osservatori, responsabile dei prestiti, team manager, analista del mercato, con prestigio e stipendio del ruolo.
- **Focus settimanale** (Panoramica, «Il tuo lavoro»): tre per ruolo. Preparatore: carichi (forma e spinta in partita), prevenzione (gli infortunati rientrano prima), recupero (freschezza e umore). Portieri e calci piazzati: preparazione della partita. Match analyst: avversario (preparazione), nostra squadra (intesa), report (fiducia del mister). Capo osservatori: ogni mese tre segnalazioni vere dall'anagrafe al DS secondo la zona (Italia, estero, giovani; i giovani fanno crescere il vivaio), a volte il DS le prende. Responsabile dei prestiti: report dei giocatori in prestito ogni sei settimane, telefonate per il minutaggio, visite. Analista del mercato: report con tre occasioni ogni cinque settimane. Team manager: logistica, spogliatoio, rapporti.
- **Situazioni in Posta** per ogni mestiere (test atletici, rientro affrettato, ballottaggio in porta, il rigorista avversario, la relazione sull'avversario, «troppi numeri», lo schema da angolo, chi tira i rigori, la rete degli osservatori, il prestito da riportare, la trasferta lunga, il ritardo alla partenza, il modello contro l'occhio) e il **giudizio sul tuo lavoro** che sale con le scelte e la bravura; a fine stagione il bilancio pesa sulla reputazione.
- **Corsi da specialista** (pagina Lavoro dell'allenatore): corso FIGC di preparatore atletico (10 settimane), dei portieri (8), di match analyst (6), obbligatori in Serie A, B e C.

## V.0.65.0 — La nazionale come un club, prima parte (fatto)
- **Tabellino** (nations.js, `ntCaps` per la tua nazionale): ogni partita in Posta con modulo e mentalità, titolari con il voto, cambi con il minuto, marcatori con il minuto, migliore in campo e, se c'è, il commento del match analyst. Le pagelle restano nella scheda del giocatore (ultimi voti).
- **Umore dei giocatori** (`ctMood`): convocati +, esclusi eccellenti (tra i migliori 26 del bacino) −, titolari che giocano bene +, panchina −. L'umore medio del gruppo pesa sulla forza; chi è molto scontento può rinunciare alla convocazione. **Telefonate**: una per giocatore a ogni sosta, il risultato dipende dalla tua motivazione.
- **Conferenze stampa del CT**: alla convocazione (obiettivi ed esclusi: vincere, pazienza, porta aperta agli esclusi, «le scelte le faccio io») e dopo le sconfitte pesanti (responsabilità, critiche, analisi): fiducia della federazione e umori.
- **Staff della nazionale** (`CT_ST`): vice, preparatore atletico, preparatore dei portieri, match analyst; candidati ogni due mesi, i migliori vanno dalle nazionali più importanti; la loro qualità pesa sulla forza.
- **Osservatori: missione oriundi**: in tre settimane trovano chi ha anche la cittadinanza del tuo paese e non ha mai giocato con un'altra nazionale; se li convinci (dipende dalla tua reputazione e dal ranking) entrano nel bacino dei convocabili.
- **Agenda**: la sosta della nazionale nella settimana e la prossima sosta.
- **Ancora da fare** (seconda parte): partite della nazionale in 2D, statistiche e premi delle nazionali, Under 21 e giovanili allenabili.

## V.0.66.0 — Le nazionali, seconda parte: Under 21, statistiche e premi (fatto)
- **Under 21 allenabile** (nations.js, `S.coach.u21`, `u21Week`): offerte delle federazioni a chi ha almeno la UEFA A e una reputazione da 28 a 70 (l'Italia dai 55). Bacino: i giocatori del paese fino a 22 anni dell'anagrafe più i ragazzi che giocano in patria (generati, cambiano ogni stagione). Convocati (18-23) e titolari, modulo e mentalità; la forza dipende dalla nazionale, dalle tue scelte e dalla tua bravura con i giovani. Girone di qualificazione da 6 squadre della stessa confederazione (10 partite nelle soste; se arrivi a stagione iniziata le partite già giocate sono in classifica), poi l'Europeo Under 21 a giugno (quarti, semifinali, finale, rigori). Tabellini, fiducia, esonero, rinnovo, trofeo in carriera. Si lascia per un club o per la nazionale maggiore.
- **Premi dei tornei** (`ntAwardWeek`): a fine Mondiale, Europeo, Coppa America, Coppa d'Africa e finali di Nations League capocannoniere e miglior giocatore (gol, presenze, la nazionale campione); finiscono nei trofei dei giocatori dell'anagrafe e, se sei tu, nei tuoi. Messaggio in Posta.
- **Pagina Nazionali**: per la nazionale scelta i più presenti e i migliori marcatori; l'albo dei premi dei tornei.
- **Ancora da fare**: le partite delle nazionali in 2D con il prepartita.

## V.0.67.0 — L'agenda unica e le feste

Prima ogni evento faceva i conti da solo con il calendario: «alla prossima sosta» lo diceva anche al CT (che proprio in sosta lavora) o a chi non aveva squadra, e «domenica c'è la partita» compariva a Natale o durante le soste. Ora c'è un'agenda sola (js/agenda.js) che tutti interrogano:
- **agState(settimana)**: se c'è la partita della tua squadra (dal calendario vero del tuo campionato, comprese le giornate sotto Natale per chi le gioca), se sei in ritiro con la nazionale (CT, CT Under 21, calciatore nel giro della nazionale), se sei libero. Vale per calciatore, giovane, futsal, allenatore, CT, dirigente, presidente e disoccupato.
- **agNextFree()**: il primo weekend davvero libero, detto a parole («questo weekend», «il prossimo weekend», «alla sosta per le nazionali di ottobre», «durante le feste di Natale», «il weekend del 17 ottobre», «quest'estate»). Le proposte delle visite ai genitori, ai suoceri e delle cene con gli amici usano questa data al posto della «sosta» fissa.
- In ritiro con la nazionale non arrivano inviti a pranzi, cene e visite; nei weekend senza partita (sosta, CT fuori dalle finestre, Natale libero) spariscono dai testi «vengo alla partita» e «ti aspetto allo stadio».
- **Le feste:** Natale (dove lo passiamo: a casa con coniuge e figli, dai genitori, tutti da noi, o al lavoro), Capodanno (veglione, cenone in famiglia, a letto presto se si gioca a inizio gennaio), Pasqua e Pasquetta (con la data vera della Pasqua) e Ferragosto (in pieno precampionato per chi gioca o allena). Le scelte toccano rapporti con coniuge, figli, genitori, fratelli e amici, serenità, soldi, condizione e fiducia dell'allenatore.
- Vacanze di famiglia, gite e viaggi si fanno quando sei libero davvero: estate, Pasqua, Natale senza partite, o quando non lavori. Le attività «tutti insieme» restano solo per il nucleo stretto (coniuge e figli); i nonni entrano solo se abitano vicino.

## V.0.68.0 — La ragnatela: le scelte si parlano

Un registro unico dei fatti (js/web.js, S.web.f) che tutte le parti del gioco leggono, in tutte le modalità:
- **Ogni scelta viene pesata da sola.** Prima e dopo ogni imprevisto il gioco fa una fotografia di famiglia (coniuge, figli, genitori e serenità), amici, lavoro (fiducia del mister, reputazione e spogliatoio da calciatore; fiducia della società da allenatore, CT, dirigente e presidente) e soldi. Il tempo è uno solo: una scelta che fa bene al lavoro è tempo tolto alla vita fuori, e viceversa. Anche non rispondere si nota.
- **Il bilancio pesa.** Troppe scelte per il lavoro in poche settimane e il coniuge te lo dice («Ci sei solo per la squadra?», con l'elenco delle volte); troppe per la vita fuori e lo dice il mister o il presidente («La testa è altrove?»). Se tieni insieme le due cose arriva «Un equilibrio che regge» (serenità).
- **Le promesse si controllano.** Prometti di esserci di più (o di tornare al cento per cento): dopo qualche settimana il gioco guarda cosa hai scelto davvero. Promessa mantenuta: rapporto o fiducia salgono; rotta: «Me l'avevi promesso», «Parole e fatti».
- **Le squadre si ricordano come te ne sei andato.** Quattro anni o più: bandiera (simpatia per il club); meno di una stagione e subito altrove: mordi e fuggi. Se torni in quel club la curva ti accoglie di conseguenza (striscione e morale, o fischi alla presentazione).
- **Anni dopo il passato torna.** Un figlio ricorda la volta che hai scelto il lavoro (o che hai lasciato tutto per stare con loro); il club dove sei stato bandiera ti invita in tribuna d'onore; la stampa della città che hai lasciato in fretta torna a parlarne.
- In Carriera la scheda **«Cosa resta delle tue scelte»**: la barra lavoro/vita fuori, come ti ricordano le squadre e le ultime scelte che contano.

## V.0.69.0 — La tattica come in FM27

Oltre ai due moduli (con e senza palla) e ai battitori, nella pagina Tattica (js/tactix.js):
- **Istruzioni di squadra** in cinque gruppi:
  - **in possesso:** mentalità su cinque livelli, ampiezza, ritmo, passaggi (corti, misti, diretti, lanci lunghi), dove si attacca, cross, tiri, costruzione dal basso;
  - **transizioni:** contropiede o riorganizzarsi, contropressing o ripiegare;
  - **senza palla:** linea difensiva, linea e intensità del pressing, trappola del fuorigioco, marcatura a zona, mista o a uomo, contrasti, dove spingere l'avversario;
  - **portiere:** rinvio corto, misto o lungo, rimesse, portiere libero;
  - **calci piazzati:** schema sugli angoli (primo palo, secondo palo, dischetto, corto), punizioni laterali, rimesse lunghe, marcatura sugli angoli contro, chi resta dietro.
- **Ruoli e compiti per ogni titolare**: un ruolo con la palla (es. terzino di spinta, regista arretrato, falso nueve, ala invertita) e un compito senza (es. rientra, pressa i centrali, resta alto per ripartire). Il numero dice quanto il giocatore è adatto.
- **Come pesano:**
  - **coerenza con la rosa:** le istruzioni chiedono qualità ai reparti, per esempio la linea alta vuole centrali veloci e i lanci lunghi punte forti. Avvisi in rosso, conferme in verde;
  - **combinazioni che si contraddicono:** costano gol (linea alta senza pressione, costruzione dal basso con il portiere che lancia lungo…);
  - **intesa sulle istruzioni:** cresce in settimana, ancora di più con le sedute di schemi e palle inattive, e cala quando le cambi;
  - **effetto previsto:** a schermo in percentuale (gol fatti e subiti, angoli, palle inattive, falli, fatica).
- **In partita** (campionato e coppe):
  - gol attesi fatti e subiti, angoli in più o in meno, gol da calcio piazzato raccontati con lo schema scelto, falli e cartellini, ripartenze e palloni rubati nella cronaca;
  - l'avversario conta: la linea alta soffre chi gioca fisico, il pressing alto disturba chi gioca palla a terra;
  - chi perde all'ora di gioco apre la partita (spunto da EA FC 27).
- **Dopo la partita**: pressing e ritmo alti pesano sulla stanchezza.

## V.0.70.0 — Le attività rifatte (fase A)

Dallo studio STUDIO-ATTIVITA.md (js/biz.js):
- **Aprire è una scelta vera:**
  - **cosa:** il tipo di attività;
  - **dove:** dove vivi, la tua città o la città del club;
  - **quanto grande:** piccola, media o grande, che cambia il capitale;
  - **con chi:** da solo o con un socio vero (coniuge, fratelli, amici, vecchi compagni dai Legami, un imprenditore della zona), con quota del 20, 30 o 50% e un carattere: affidabile, ambizioso, spendaccione o furbo;
  - **chi la manda avanti:** un gestore assunto, tu (solo se il lavoro ti lascia il tempo: non da giocatore o allenatore di Serie A, B o C, né da CT), il coniuge o il socio.

  Prima di aprire vedi il conto: la tua parte di capitale, l'utile previsto, lo stipendio del gestore e se il coniuge è adatto.
- **Il coniuge:**
  - se il suo lavoro è adatto (commessa per il negozio, cuoca per il ristorante, barista per il bar, insegnante o istruttore per la scuola calcio…) gestisce meglio;
  - lascia il suo lavoro e la scheda Vita lo mostra;
  - gli alti e bassi dell'attività pesano sul rapporto;
  - può essere lui o lei a proporsi: «La mandiamo avanti noi?».
- **Conti veri:** incassi, spese, stipendio del gestore, la tua parte di utile, l'utile dell'ultimo anno. Il valore nasce dagli utili. Chi la gestisce cambia il rendimento (l'occhio del padrone conta).
- **Il socio è una persona:**
  - entra dopo solo se qualcuno si propone;
  - propone progetti del tipo di attività, che non si ripetono: il dehors per il bar, una categoria in più e un secondo campo per la scuola calcio, il negozio online per il negozio…;
  - può voler uscire (rilevi la sua quota o vende a uno sconosciuto) e ha la prelazione se arriva un compratore;
  - gli affari vanno bene o male anche per l'amicizia o la parentela.
- **Imprevisti del tipo di attività**, portati da chi la gestisce: la convenzione del campo con il Comune per la scuola calcio, la rissa dopo il derby al bar, l'inquilino che non paga…
- **Gestori disonesti** (e soci furbi) che si scoprono dai conti.
- **Il trasloco:** se la gestivate tu o il coniuge e vi trasferite, scegli se affidarla al socio, assumere un gestore o vendere.
- Gestirla tu è tempo di lavoro per la ragnatela.

## V.0.71.0 — La scuola calcio vera (fase C)

Dallo studio STUDIO-ATTIVITA.md (js/school.js). La scuola calcio ha la sua vita e i suoi conti:
- **Iscritti per annata:** Piccoli Amici, Primi Calci, Pulcini, Esordienti, poi Giovanissimi; più la sezione femminile e il camp estivo.
  - Le iscrizioni si aprono a settembre e dipendono da fama, riconoscimento, affiliazione, istruttori e quota (che scegli tu).
  - Ricevono la quota d'iscrizione: in stagione la quota, in estate il camp. Spese: rimborsi degli istruttori, campo, kit e assicurazione.
- **Gli istruttori:** con o senza patentino (si possono mandare al corso), uno ogni 18 bambini. Serve un responsabile tecnico qualificato, e puoi esserlo tu se hai una licenza da allenatore.
- **Il campo:**
  - **comunale:** la convenzione va rinnovata con un progetto per le scuole del quartiere;
  - **in affitto** da una società;
  - **vostro:** un campo in sintetico da 90.000 €.
- **Il riconoscimento federale**, valutato a fine stagione: si sale o si scende (scuola di base, riconosciuta, qualificata, Élite), e la scheda dice cosa manca per salire. I requisiti: iscritti, categorie, istruttori con patentino, responsabile tecnico; per l'Élite anche affiliazione o sezione femminile.
- **L'affiliazione a un club professionistico della zona**, proposta a chi ha il riconoscimento:
  - **cosa dà:** divise, metodologia, istruttori migliori, più iscritti;
  - **in cambio:** il club vede per primo i tuoi ragazzi;
  - **la durata:** due stagioni, poi rinnovo o chiusura (il club ricorda se gli hai negato un ragazzo).
- **I talenti:** ogni anno qualche ragazzo promettente. Quando arriva agli Esordienti lo cercano tre club, o quello affiliato, e se firma ti arriva il premio di formazione. Anni dopo un ex allievo può esordire tra i grandi, e lo dice la stampa.
- **I tuoi figli si iscrivono.** I genitori protestano per il minutaggio, anche "perché è il figlio del presidente".
- **Imprevisti propri:** il migliore istruttore che se ne va, il torneo di Pasqua, la convenzione del campo.
- **Allargare vuol dire davvero** aprire una categoria, la sezione femminile o il camp; si fa dalla scheda o su proposta del socio.

## V.0.72.0 — Lo staff che lavora davvero

Dallo studio STUDIO-STAFF.md, punti 1 e 2 (js/staffwork.js), da allenatore in seconda o collaboratore tecnico:
- **Il mandato.** A inizio stagione, e quando arriva un mister nuovo, il capo ti affida dei compiti. Sono pochi e precisi in Serie A e B (fase difensiva, fase offensiva, calci piazzati, analisi dell'avversario), di più scendendo di categoria (lavoro con i singoli, riscaldamento, portieri, giovani aggregati, recupero degli infortunati) e nei dilettanti anche palloni, campo e distinte. Il collaboratore ne ha uno in meno del vice. Il mister sceglie anche guardando le tue qualità, e ti dice come lavora (calcio tattico, tecnico o fisico).
- **La settimana.** Per ogni compito scegli come lavorare (✓ = in linea con il mister). La qualità dipende dall'attributo giusto, dal tempo (più compiti, meno tempo per ciascuno), dalla linea del mister e dalla sua fiducia.
- **Gli effetti in partita.** Il tuo lavoro entra nella squadra:
  - fase difensiva: meno gol subiti;
  - fase offensiva: più gol fatti;
  - calci piazzati: gol da palla inattiva;
  - avversario: preparazione e gol fatti e subiti;
  - portieri: meno gol subiti.
- **Gli effetti in settimana:**
  - riscaldamento: infortuni lievi evitati;
  - infortunati: rientri più veloci, con il rischio di ricaduta se acceleri;
  - singoli: morale;
  - giovani: crescita;
  - logistica: fiducia del mister.
- **Il punto del mister ogni mese**: voto, fiducia, il compito migliore e quello da migliorare; se si fida ti dà un compito in più, se no te ne toglie uno. Se lavori spesso contro le sue idee arriva il confronto: ti adegui, oppure gli spieghi perché (e può andare male).
- **All'intervallo** (in circa una partita su tre) proponi una mossa. Se si fida la prova, e il secondo tempo dice chi aveva ragione.
- **Il curriculum di fine stagione**: compiti, voto, gol fatti e subiti, gol da palla inattiva, letture giuste all'intervallo. Fa crescere la reputazione.

## V.0.73.0 — Organigrammi per livello

Dallo studio STUDIO-STAFF.md, punti 3 e 4 (js/org.js):
- **Da primo allenatore, i compiti del tuo staff.** In Staff assegni al vice e ai collaboratori un compito: fase difensiva, offensiva, calci piazzati, avversario, singoli o giovani. Più sono bravi rispetto allo standard della categoria, più pesa in partita (gol subiti e fatti, palle inattive) e in settimana (morale, crescita dei giovani). Lo staff per categoria (posti e standard) c'era già dalla V.0.19.2.
- **Da vice, il mister che ti porta con sé:**
  - se il mister viene esonerato e ti stimava (o te ne sei andato con lui), dopo qualche settimana trova squadra e ti offre di nuovo il posto da vice, e lì ritrovi lui e la sua fiducia;
  - a fine stagione, se la squadra è andata bene e si fida di te, può andare in un club più grande e chiederti di seguirlo;
  - senza il patentino giusto non può tesserarti, e te lo dice.
- **L'organigramma della società cambia con la categoria** (estende le figure della V.0.25.4):
  - **Serie A e B:** presidente, AD, direttore generale, DS, segretario, team manager, ufficio stampa, SLO, marketing, area medica, settore giovanile, magazziniere;
  - **Serie C:** senza AD, marketing e area medica;
  - **Serie D:** il DS fa anche il DG;
  - **Eccellenza e Promozione:** arrivano vicepresidente, cassiere e dirigente accompagnatore (anche team manager), il segretario fa anche l'ufficio stampa;
  - **Prima, Seconda e Terza:** il presidente fa anche il DS, il segretario anche il cassiere e il settore giovanile.

  Da allenatore puoi parlare anche con le figure nuove: DG, SLO, marketing, area medica, vicepresidente, cassiere, accompagnatore. Da dirigente le persone della società sono in Lavoro.
- **Le persone hanno le loro storie:**
  - il segretario che sbaglia un tesseramento (nei dilettanti);
  - il magazziniere storico che va in pensione dopo vent'anni;
  - lo SLO che chiede un incontro con la curva;
  - la trasferta che va storta (il pullman fermo in autostrada, o il pulmino del presidente che non parte);
  - da DS in Serie D o nei dilettanti, le cose da direttore generale: il Comune, lo sponsor, la banca.
- Gli imprevisti dello staff rimasti aperti quando sei già fuori si chiudono da soli (prima davano errore).

## V.0.74.0 — Proprietario e presidente

Proprietario e presidente possono essere la stessa persona o due figure diverse (js/owner.js):
- **Ogni società ha una proprietà.**
  - Nei club grandi spesso è separata dal presidente: un fondo americano, una famiglia di industriali, un gruppo, una cordata, a volte l'azionariato popolare. È così nel 70% dei club di Serie A, nel 45% in B, nel 25% in C e quasi mai nei dilettanti, dove il presidente è il padrone.
  - Ha un carattere: ambiziosa, prudente o passionale.
  - Compare tra le persone della società, e da allenatore puoi parlarci: se le cose vanno bene e la proprietà è ambiziosa, mette altri soldi sul mercato.
  - Dove coincidono si legge "Presidente e proprietario".
- **Le proprietà cambiano.** A fine stagione qualche club viene venduto (4% dei professionisti, 1,5% dei dilettanti). La nuova proprietà sceglie il suo presidente e a volte il suo DS; se è ambiziosa la squadra si rinforza. Se il club è il tuo:
  - **da calciatore:** investimenti o tagli;
  - **da allenatore:** la nuova proprietà vuole conoscerti e la fiducia riparte da 50 (presenti il progetto, chiedi investimenti o lasci parlare il campo);
  - **da dirigente:** ti confermano o ti liquidano;
  - **da presidente nominato:** la nuova proprietà mette il suo presidente.
- **Da presidente, due strade.**
  - Puoi essere il padrone, comprando le quote come prima.
  - Oppure il presidente scelto da una proprietà:
    - **le offerte:** arrivano quando hai abbastanza reputazione, da club sempre più grandi;
    - **i soldi:** niente capitale tuo; uno stipendio pagato dal club; la proprietà mette i mezzi e ricapitalizza se si fida;
    - **il giudizio:** a fine stagione guarda obiettivi, bilancio e (se è passionale) l'umore della piazza, poi conferma o revoca;
    - **niente vendita:** il club non lo puoi vendere, puoi solo dimetterti.

  Nel Bilancio c'è la scheda della proprietà.

## V.0.75.0 — Le attività vive (fasi B e D) e il freno alle redazioni

**La vita di ogni attività** (js/bizlife.js, fase B). Ogni tipo ha le sue decisioni e i suoi imprevisti. Non si ripetono per tre stagioni, e alcuni hanno un seguito:
- **bar:** abbonamento alle partite, aperitivo, sede dei tifosi (e poi la rissa dopo il derby), slot machine (e poi il quartiere che protesta), il barista che vuole mettersi in proprio;
- **ristorante:** il critico in sala (e poi la stella, se la recensione va bene), il menu nuovo, la cena della squadra, i tempi d'attesa, le consegne a domicilio;
- **negozio:** la licenza delle maglie del club (e poi la maglia nuova che va a ruba, o resta in magazzino), la catena che apre vicino, lo sponsor tecnico della squadra del paese, il furto, gli autografi dell'ex campione;
- **palestra:** gennaio, il personal trainer famoso, i macchinari, i corsi per gli anziani con il Comune, la squadra che si allena da te;
- **B&B:** i tifosi in trasferta, la recensione cattiva, il concerto, le norme sugli affitti brevi, l'ospite famoso;
- **appartamento:** studenti o famiglia (e poi i vicini), l'affitto breve, i lavori in condominio.

Le scelte toccano incassi, valore, reputazione, e se la gestisce il coniuge o c'è un socio, anche il rapporto con loro. Chi non ha accettato un'offerta di acquisto può chiedere di più (a volte l'imprenditore rilancia).

**I collegamenti** (fase D):
- la sede dei tifosi e le maglie in negozio seguono i risultati del club della città, e i testi lo chiamano per nome;
- se giochi o alleni nel club della città, bar, ristorante e negozio vanno meglio;
- il fisco: una volta l'anno la dichiarazione. Puoi pagare tutto o "ottimizzare"; chi ottimizza rischia il controllo della Guardia di Finanza, con sanzioni, il nome sul giornale locale e la reputazione che scende.

**Il freno alle redazioni** (people.js): nessuno cambia ruolo prima di tre stagioni, poi la probabilità cresce piano con gli anni (un direttore resta di solito 5-8 anni). In Rassegna stampa arrivano solo i cambi che contano per te: direttori e caporedattori delle testate che ti seguono, giornalisti con cui hai un rapporto.

## V.0.76.0 — TV e social network

Dalla nota del 23/12 (js/media.js).

**TV:**
- **La tv regionale.** Oltre a quella nazionale c'è in Italia la tv regionale (TeleLombardia, TeleCampania…), che segue le squadre dalla Serie C alla Prima categoria.
- **I ruoli.** Nelle tv i ruoli sono quelli della tv: direttore, conduttore, inviato a bordocampo, opinionista in studio. Ogni tv ha le sue trasmissioni ("Lunedì in Campo", "Il Processo del Pallone", "Il Sabato dei Dilettanti"…).
- **L'invito in studio.** Puoi difendere la squadra, rispondere all'opinionista o declinare.
- **L'opinionista che ti attacca.** Se le cose vanno male, un opinionista velenoso o che non ti sopporta ti attacca in diretta: rispondi sui social, chiami in trasmissione o lasci parlare il campo.
- **La telecronaca virale.** Da calciatore, la telecronaca del tuo gol può diventare virale.
- **Gli effetti.** Contano su reputazione, fiducia, curva, follower, gettoni di presenza e sul rapporto con conduttori e opinionisti (la barra di ciascuno).

**Social network:**
- **Chi parla della squadra.** Per ogni club ci sono la pagina dei tifosi, lo youtuber di analisi e il podcast dei tifosi. Hanno un seguito che dipende dalla categoria e un tono; postano dopo le partite e a volte ti promuovono o ti bocciano.
- **I profili dei giornalisti.** Scrivono con il loro tono e con il rapporto che hanno con te.
- **Le tendenze della settimana** (#nomedelclub, #crisi o #vittoria, #calciomercato, #nazionale, il tuo nome…), e il fantacalcio: da calciatore in Serie A o B, sei il più acquistato o il più svincolato.
- **Gli eventi:**
  - una collaborazione con un creator: più follower e curva;
  - un tuo post che diventa un caso: scuse, spiegazione o silenzio, e la ragnatela se lo ricorda;
  - gli insulti in privato: segnali e blocchi, oppure pubblichi lo screenshot.

Nella pagina Social, "Giornali e televisioni che ti seguono" e "Chi parla della squadra".

## V.0.77.0 — La nazionale in campo: partita in 2D, prepartita e istruzioni del CT

(js/nat2d.js)
- **La partita in 2D.** Le partite della tua nazionale si giocano minuto per minuto e si guardano in 2D nella pagina Partita, con le maglie della nazionale. Giocano i tuoi undici e quelli dell'avversario presi dai convocati veri; le nazionali senza convocati nell'anagrafe hanno cognomi del paese.
- **Dalla panchina, nelle partite dei gironi** (qualificazioni e Nations League): mentalità, pressing, ritmo, discorso alla squadra e fino a cinque cambi tra i convocati. Il risultato nuovo entra nella classifica del girone. Nelle fasi finali la partita si guarda soltanto.
- **Il prepartita.** La settimana prima della sosta arriva in Posta una scheda per ogni avversario (ranking, come gioca, chi tenere d'occhio), con la coerenza delle tue istruzioni con i convocati.
- **Le istruzioni del CT**, le stesse del club (V.0.69.0): ritmo, passaggi, dove si attacca, linea difensiva, linea e intensità del pressing, transizioni, angoli. Contano la coerenza con i convocati e le combinazioni sbagliate. L'intesa cresce a ogni raduno, perché le nazionali si vedono poco, e cala quando cambi. Pesano su ogni minuto della partita.
- **Bug sistemato (nota del 23/12): la durata del contratto si tratta davvero.** Prima, se chiedevi più di un anno di differenza (es. 4 anni su un'offerta di 1), il club rispondeva «richiesta accettata» ma la durata restava la sua. Adesso il club arriva fino a dove ha senso per la tua età e per quanto ti vuole, e lo dice chiaramente («accetta l'ingaggio, ma sulla durata arriva a 3 anni: tu ne avevi chiesti 4»).

## V.0.78.0 — Le nazionali giovanili: dall'Under 21 all'Under 15

(js/ynt.js)
- **Le panchine.** Le federazioni offrono le panchine di Under 21, 20, 19, 18, 17, 16 e 15. Per Under 21, 20 e 19 serve la UEFA A, dall'Under 18 in giù basta la UEFA B. L'esperienza nei settori giovanili (Primavera, Allievi, Giovanissimi…) fa arrivare più offerte e abbassa la reputazione richiesta. Ogni categoria ha la sua regola d'età: nati dal 1° gennaio dell'anno giusto.
- **I tornei veri di ogni categoria:**
  - **Under 21:** girone di qualificazione nelle soste e fase finale d'estate.
  - **Under 19 e Under 17:** turno di qualificazione a ottobre (mini-girone a 4 in campo neutro), turno élite a marzo, poi la fase finale. Per l'Under 19 è a luglio, per l'Under 17 a maggio. Chi arriva in semifinale all'Europeo Under 17 gioca il Mondiale Under 17 a novembre.
  - **Under 20:** torneo élite a 8 squadre nelle soste e, negli anni dispari, il Mondiale Under 20 a settembre (ci vai se l'Under 19 si è qualificata).
  - **Under 18, 16 e 15:** amichevoli nelle soste e un torneo internazionale (Montaigu per l'Under 16, il torneo di sviluppo UEFA per l'Under 15).
  - **Fuori dall'Europa** la fase finale ha il nome della confederazione: Sudamericano, Coppa d'Africa, Coppa d'Asia…
- **Le istruzioni del CT** anche nelle giovanili, con la coerenza con i ragazzi convocati e l'intesa che cresce a ogni raduno.
- **Le partite in 2D**, con le scelte dalla panchina (mentalità, pressing, ritmo, discorso, cambi) in tutte le partite tranne quelle a eliminazione diretta. Il risultato nuovo entra nella classifica del girone.
- **Il prepartita** in Posta la settimana prima: avversari e chi tenere d'occhio.
- **Fine stagione.** Il bilancio arriva con i ragazzi più pronti a salire di categoria. Più la categoria è bassa, più conta far crescere i giocatori.

## V.0.79.0 — Le consegne del mister, le istruzioni degli avversari e la partitella

(js/consegne.js, js/partitella.js)
- **Le consegne del mister (da calciatore).** A ogni stagione, a ogni cambio di club, di mister o di posizione, il mister ti dà le consegne:
  - cosa ti chiede: il ruolo con la palla, il compito senza palla e una richiesta personale (es. «inserisciti in area»);
  - come le sceglie: non sempre ti chiede quello che ti riesce meglio, dipende anche da come gioca lui (tecnico, fisico, tattico);
  - cosa puoi rispondere: dire di sì; chiedere un ruolo più adatto (se si fida di te o hai reputazione ti ascolta, altrimenti se la lega al dito); annuire e fare a modo tuo;
  - cosa cambia: seguirle pesa sui voti secondo quanto il ruolo ti si addice, e ti fa crescere gli attributi del ruolo. Fare a modo tuo è un azzardo: se giochi bene nessuno dice niente, se no perdi fiducia e dopo tre volte il mister ti richiama e può metterti in panchina;
  - dove si vedono: le consegne sono nella pagina Giocatore, con un pulsante per tornare a seguirle, e nelle formazioni della partita.
- **Le istruzioni degli avversari.** Ogni squadra ha le sue istruzioni (linea, pressing, passaggi, cross, ripartenze, contrasti), legate a come gioca l'allenatore e a quanto è forte. Le grandi pressano alto e tengono la linea alta, le piccole si chiudono e ripartono.
  - Si vedono nelle formazioni del prepartita in tutte le modalità e nella relazione degli osservatori.
  - Da allenatore c'è una scheda nuova nella pagina Tattica, «Il prossimo avversario»: come si mettono, cosa funziona contro di loro con le tue istruzioni e cosa no, l'effetto previsto sui gol.
  - Le contromosse pesano sulla partita: palla in verticale contro la linea alta, tiri da fuori e cross contro il blocco basso, pressing alto contro chi palleggia, linea bassa contro i lanci lunghi. Se loro giocano aperti, la partita è più aperta per tutti e due.
- **La partitella del giovedì.**
  - Da allenatore: una volta a settimana dalla pagina Allenamento, titolari contro riserve in 2D (le riserve con le pettorine). Non conta per la classifica. L'intesa sulle istruzioni sale, si fatica un po', il migliore delle riserve si mette in mostra, se vincono le riserve si caricano.
  - Da calciatore: ogni tanto c'è anche per te, con i titolari o con le riserve, e il mister prende nota.

## V.0.80.0 — Le persone della società e i momenti della squadra anche da calciatore, a ogni età

(js/giovani.js)
- **Bug sistemato (nota del 23/12): a 5 anni ti chiedevano come reagire al segretario che sbaglia un tesseramento.** Gli eventi sulle persone della società (V.0.73.0) arrivavano uguali al calciatore, anche bambino: il tesseramento sbagliato, la curva che chiede un incontro, la trasferta da gestire, con scelte da dirigente. Adesso da calciatore ci sono eventi pensati per lui:
  - **Da bambino (fino a 11 anni):** piccole storie raccontate in casa o al campo, senza scelte. Il segretario dimentica i cartellini e l'arbitro vi mette in fila per riconoscervi, il magazziniere ti regala i calzettoni della prima squadra, la trasferta con le macchine dei genitori, la festa con le pizzette.
  - **Da ragazzo (12-17 anni):**
    - il tuo cartellino non arriva in tempo e salti la partita: vai a vedere i compagni, lo racconti a casa arrabbiato o riposi;
    - il magazziniere va in pensione: un biglietto firmato da tutti o un saluto;
    - il pulmino non parte: chiedi ai tuoi di dare un passaggio ai compagni.
  - **Da adulto:**
    - il tesseramento sbagliato di un compagno: sdrammatizzi, difendi il segretario o ti unisci alla protesta;
    - la maglia firmata per il magazziniere;
    - la trasferta storta.
  - La curva che chiede un incontro resta a chi dirige.
- **I momenti della squadra anche nelle giovanili** (prima solo in prima squadra):
  - **Da piccolo:** dopo tre sconfitte il gelato con mamma o papà («ti sei divertito?»).
  - **Da ragazzo:** la chat della squadra muta, dove puoi scrivere per tirare su il gruppo, mandare un meme o silenziarla.
  - **Dopo quattro vittorie:** l'istruttore vi porta a vedere la prima squadra o offre la pizza.
- **Gli amici**, da calciatore (dai 10 anni) e da allenatore. Quando va bene vengono a vederti e poi si festeggia; quando va male ti tirano fuori di casa: «niente calcio, promesso».

## V.0.81.0 — Gli schemi sui calci d'angolo disegnati nella partita 2D

(js/schemi.js, match2d.js `lmBall`)
- **Ogni angolo si batte con uno schema:** primo palo con la spizzata, secondo palo, sul dischetto a rimorchio, corto e cross.
  - **La tua squadra** usa quello scelto nella pagina Tattica, o nelle istruzioni del CT per le nazionali e le giovanili.
  - **Gli avversari** usano quello che viene dal loro modo di giocare: i fisici in area, i tecnici corto o a rimorchio. Chi sceglie «variare» cambia ogni volta.
- **Lo schema si vede sul campo prima della battuta:** la traiettoria del pallone in giallo, le corse di chi va a colpire in bianco, il cerchio sul punto d'arrivo e il nome dello schema. Due giocatori fanno davvero quei movimenti.
- **Il gol da palla inattiva arriva da lì:** di testa sul primo o sul secondo palo, di piatto dal dischetto dopo lo scarico, sul cross dopo il corto. Se non è gol, la difesa libera.
- **Nella pagina Tattica,** sui calci piazzati, c'è il disegno dello schema scelto.

## V.0.82.0 — Calcio a 5 e beach soccer da allenatore e da dirigente; le partite in 2D sul campo piccolo

(js/futjob.js; pres.js `futPlay` e `futWeek`)
- **Le offerte.** Allenatore e dirigente senza un incarico nel calcio a 11 ricevono offerte dal calcio a 5 (d'inverno, stagione settembre-maggio) e dal beach soccer (d'estate). La categoria dipende dalla reputazione. Quando si firma con un club di calcio a 11 l'incarico si lascia.
- **Da allenatore.** Il sistema (1-2-1 a rombo, 2-2 a quadrato, 3-1, 4-0 di movimento), il pressing (tutto campo, da metà campo, basso) e il portiere di movimento (mai, solo se si perde nel finale, spesso). Il 4-0 e il portiere di movimento fanno segnare di più ma lasciano spazio, il pressing basso chiude le partite. Contano anche tattica, motivazione e gestione del gruppo, che crescono allenando.
- **Da dirigente.** Il budget, i rinforzi (la squadra sale) e la cessione degli ingaggi pesanti (il presidente apprezza i conti).
- **La stagione.** Nella pagina Lavoro ci sono la scheda della squadra con la classifica e l'ultima partita, e la fiducia della società, che sale e scende con i risultati. A fine stagione il piazzamento si confronta con quello atteso. Scudetto e promozioni finiscono tra i trofei. Con la fiducia c'è il rinnovo, altrimenti l'addio; con la fiducia sotto il 15 l'esonero. Ogni stagione ha la sua riga nella Carriera.
- **Le partite in 2D sul campo piccolo.** Ogni partita della tua squadra si guarda nella pagina Partita: cinque contro cinque, il parquet per il calcio a 5 e la sabbia per il beach soccer, con tanti gol come nella realtà. Vale anche da calciatore nel calcio a 5 e nel beach: presenze, gol, assist e voto sono quelli della partita che vedi.
- **Bug sistemati (nota del 23/12), scuola calcio:**
  - **Chi è il socio.** Il socio preso dai legami era sempre «vecchio compagno», anche quando era il tuo ex allenatore (e nelle altre lettere si presentava così). Adesso è chi è davvero: ex allenatore, ex presidente, ex direttore sportivo, ex giocatore, vecchio compagno. Si corregge anche nei salvataggi.
  - **Le proposte guardano cosa c'è già.** Il socio proponeva di aprire la sezione femminile, l'Esordienti o il camp anche se c'erano già. Adesso propone solo quello che manca, comprese le idee nuove: le categorie femminili che mancano e i Giovanissimi.
  - **La sezione femminile ha le sue categorie:** Under 10 (Pulcine), Under 12 e Under 15, ognuna con i suoi iscritti. Si apre con l'Under 12 e le altre si aprono dalla scheda della scuola (2.000 €) o su proposta del socio. Le vecchie sezioni «senza categorie» diventano Under 12.


## V.0.83.0 — Crescere: le prime cotte, la scuola, la cronaca della tua partita; i bug del calciatore bambino

(js/crescere.js; web.js, giovani.js, life.js, pres.js, match2d.js)
- **Bug sistemati (note del 23/12):**
  - **«Il passato che non passa» nei Primi Calci.** Da bambino o da ragazzo (sotto i 17 anni) cambiare squadra è normale: nessun «mordi e fuggi» e nessun rancore dei club. I ricordi dei club tornano solo da grande; le vecchie note nei salvataggi vengono ignorate.
  - **Il vecchio mister che chiama un bambino di 6 anni («eri uno dei miei»).** Da bambino diventa il tuo vecchio istruttore che ti incontra al parco o fuori da scuola, con risposte da bambino. Da grande la frase è chiara: «eri uno dei giocatori su cui contavo di più».
  - **Il portiere che racconta il suo dribbling.** Dopo le sconfitte il portiere racconta la sua parata più bella e il difensore di quando ha fermato il loro attaccante. L'amico che viene alla partita dice al portiere «para tutto» e al difensore «non farne passare nessuno».
  - **Sei paia di calzettoni in un anno.** Le storie da bambino tornano al massimo ogni due stagioni, e il regalo del magazziniere arriva una volta sola.
  - **Il magazziniere che va in pensione due volte.** Va in pensione una volta sola: dopo 18 anni di servizio, e poi arriva quello nuovo. Gli eventi delle persone del club non si ripetono nella stessa stagione.
  - **«Studi per: Laurea triennale» a 14 anni.** Da ragazzo il tempo libero «studio» è per la scuola: scuola media, poi superiori, con i voti che salgono. A 19 anni arriva il diploma, dopo si studia per la laurea.
- **La cronaca delle azioni (suggerimento del 23/12).** A fine partita c'è la cronaca, con le azioni del tuo giocatore evidenziate e chiamato per cognome (anche nei cambi, al posto del «tu»):
  - i tuoi gol, gli assist, i tiri, i pali e i cartellini;
  - da portiere le parate e i gol presi;
  - da difensore le chiusure sui loro tiri;
  - da centrocampista le azioni che fai partire.
- **Le prime cotte (idea del 23/12).** Dai 13 ai 16 anni, secondo a chi ti piace:
  - la cotta vista in classe, alla fermata o in oratorio: le scrivi (a volte risponde e andate a prendere un gelato, a volte no), ne parli con il migliore amico o pensi al calcio;
  - il cinema il sabato che coincide con l'allenamento;
  - la storia che finisce come finiscono a quell'età.

  Dai 17 anni ci sono gli incontri da grandi.

## V.0.84.0 — Il controllo degli eventi per età e ruolo; giocare di più; il portiere in porta

(js/minuti.js; engine.js, match2d.js, requests.js, scouts.js, life.js, giovani.js, media.js)
- **Il controllo.** Ho giocato carriere intere dai 5 e dai 12 anni con un portiere, un difensore, un centrocampista e un attaccante, raccogliendo tutti i messaggi e gli eventi. Cosa è cambiato:
  - **Le cose della prima squadra non arrivano più a chi gioca nelle giovanili** (se non è aggregato): il pronostico e il bilancio dell'opinionista, con il voto «A Rossi do 6» anche a un bambino di 6 anni, gli obiettivi della società, i cambi nelle redazioni. «Non è una partita come le altre» da bambino non arriva più, da ragazzo arriva al massimo una volta a stagione.
  - **Da bambino gli amici sono da bambino:** «vieni ai giardinetti con noi?», «vengo a vederti con i miei genitori, poi merenda», non più «stasera esci con noi» o «poi festeggiamo».
  - **A 14 anni il nuovo amico è un compagno di classe**, non un «collega di lavoro».
  - **Per il portiere** il bilancio della stagione e dei tornei non parla di gol e assist.
  - **«In tribuna c'era un osservatore»** arriva al massimo una volta ogni tre mesi (prima anche 27 volte in cinque anni).
  - **I dilettanti cercano vicino a casa.** Le squadre dilettanti propongono contratti entro un centinaio di km (la Serie D un po' più lontano), e i settori giovanili dei dilettanti entro una sessantina. Il convitto lontano da casa ce l'hanno solo i professionisti: prima arrivavano offerte di Promozione da 700 km.
  - **La telecronaca virale ha i numeri giusti:** milioni di visualizzazioni in Serie A e B, decine di migliaia per la tv della zona.
- **Bug sistemati (note del 23/12):**
  - **Il portiere che gioca in attacco.** Il portiere di riserva entra solo al posto del portiere (e solo se si fa male il titolare, poche volte). Nella partita 2D va in porta, anche da titolare in coppa. In panchina al massimo due portieri.
  - **Il capitano con due presenze in tre anni.** La fascia va solo a chi gioca: se nel tuo ruolo ci sono più compagni più forti di te dei posti da titolare, niente fascia (né vice).
  - **L'opportunità promessa che non arriva mai.** Se il mister ti dice di sì, le due partite dopo giochi davvero, e il portiere va in porta.
- **Giocare di più (tue richieste):**
  - **Le amichevoli del giovedì.** Chi non gioca la domenica ogni tanto gioca l'amichevole infrasettimanale contro una squadra della zona, con voto, parate o gol, un po' di crescita e la fiducia del mister. Si può chiedere di giocarle sempre (nuova richiesta alla società). Dai 12 anni in su.
  - **Il prestito per giocare.** Nuova richiesta dai 17 anni, anche dalla Primavera: se hai un contratto da professionista la società ti cerca una squadra di categoria più bassa; senza contratto intanto giochi le amichevoli.

## V.0.85.0 — Le nazionali di calcio a 5 e di beach soccer; il procuratore e i paesi scelti

(js/fnat.js; requests.js)
- **Da calciatore.** Chi gioca bene nella Serie A di calcio a 5 (o è tra i migliori della A2), o nel beach soccer, viene convocato in nazionale.
  - **Le partite:** amichevoli e qualificazioni nelle soste (calcio a 5 a novembre, gennaio e marzo; beach a settembre e ottobre).
  - **I tornei:** per il calcio a 5 l'Europeo (ogni quattro anni, a gennaio-febbraio) e il Mondiale (ogni quattro anni, in autunno); per il beach l'Euro Beach Soccer League ogni estate e il Mondiale negli anni dispari. Si gioca a eliminazione diretta, una partita a settimana.
  - **In 2D sul campo piccolo,** con la maglia azzurra. Presenze, gol e voto finiscono nella scheda del calcio a 5, e la coppa tra i trofei.
- **Da allenatore.** Chi ha allenato nel calcio a 5 o nel beach (V.0.82.0) può ricevere la panchina di quella nazionale, se non ha un club di calcio a 11: stesse partite, fiducia della federazione, trofei, rinnovo, esonero, la scheda nella pagina Lavoro e la riga nella Carriera.
- **Bug sistemato (nota del 23/12): il procuratore e i paesi scelti.** Se nel mandato scegli dei paesi (es. la Spagna), il procuratore cerca solo lì; l'Italia resta solo con «Italia ed estero». Prima sentiva anche squadre italiane. Se in quei paesi nessuno cerca un giocatore del tuo livello, te lo dice (e da minorenne ricorda che all'estero si va solo nell'Unione Europea).

## V.0.86.0 — Il calcio a 5 e il beach soccer come carriera, non come passatempo

(pres.js, ui.js, engine.js)
- **Bug sistemato (nota del 23/12).** Chi passava al calcio a 5 risultava svincolato e la stagione non finiva nella carriera, se ci guardavi a stagione in corso o se ti ritiravi prima della fine.
  - **La Panoramica e l'intestazione** mostrano la squadra di calcio a 5 o di beach e il campionato.
  - **La Carriera** mostra la stagione in corso nel calcio a 5, con presenze, gol, assist e voto. I numeri del calcio a 11 fino al passaggio restano con la vecchia squadra, in una riga a parte.
  - **Se ti ritiri a metà stagione** il calcio a 5 e il beach giocati fin lì restano nella carriera.
  - **Dal calcio a 11 ti cercano meno** quando giochi a 5 (hai una squadra), ma le offerte possono ancora arrivare.

## V.0.87.0 — Il rivale personale, i profili di crescita, le promesse di inizio stagione

(js/rivale.js; engine.js `playerGrowth`)
- **Il rivale personale (calciatore, dai 16 anni).** I giornali ti mettono a confronto con un coetaneo dello stesso ruolo che gioca in un'altra squadra della tua categoria.
  - **Le sfide:** ogni tanto lanciano la sfida per le cinque partite successive (più gol, più assist, gol più assist o voto medio più alto, secondo il ruolo). Vincere dà morale e un po' di reputazione, perdere toglie morale.
  - **Il duello diretto:** quando le due squadre si incontrano si confrontano i voti.
  - **Dove si vede:** nella pagina Giocatore, con il bilancio delle sfide e dei duelli e la sfida in corso.
  - **Quando finisce:** quando uno dei due cambia categoria, smette, o dopo quattro stagioni; poi ne arriva un altro.
- **I profili di crescita del protagonista:** precoce (meglio prima dei 26 anni, cala prima), normale (picco tra 26 e 29), tardivo (meglio verso i 28-30) e longevo (declino tardi e lento). Il profilo sposta la curva di crescita e di declino. Verso i 18 anni il preparatore te lo fa capire, e da lì lo trovi nella pagina Giocatore. Per ora vale solo per il protagonista.
- **Le promesse di inizio stagione.**
  - **La promessa:** a settembre l'allenatore e il dirigente promettono alla società un piazzamento: ambizioso (3 posti sopra il valore della rosa), realistico o prudente (3 sotto). L'ambizioso dà fiducia subito, il prudente la toglie.
  - **I conti:** a fine stagione la promessa mantenuta vale fiducia e reputazione; quella mancata le toglie, tanto più quanto sei lontano. Il presidente ha già le sue promesse ai tifosi.
  - **La ragnatela:** la promessa entra nel registro delle conseguenze.

## V.0.88.0 — La partita viva: l'avversario che cambia, il carattere nei finali, il meteo che pesa (fatto)
- **L'avversario cambia durante la gara.** Le squadre guidate dal computer non restano ferme: al 60' chi perde si sbilancia (un mediano in meno e una punta in più, o il 3-4-3) e chi vince di due gestisce; al 75' chi è avanti di un gol si chiude; all'82' il leader della squadra che insegue suona la carica. I cambi si leggono nella cronaca del 2D e nella Cronaca delle azioni, con l'orario. Non tocca mai le scelte che fai tu dalla panchina (da allenatore, CT o in partitella), e se cambi tu qualcosa a gara in corso l'avversario ricalcola da lì.
- **Il carattere dei giocatori in campo.** Ogni giocatore ha un tratto stabile: leader, nervoso, freddo (o nessuno). Nelle partite tirate i nervosi prendono più cartellini («un tipo nervoso»), i freddi segnano i gol del finale («freddo sotto porta») e il leader spinge la squadra negli ultimi minuti. Il protagonista resta fuori: quello che fai tu lo decidi tu.
- **Il meteo pesa davvero.** Pioggia e pioggia battente aumentano un po' i gol e gli errori, la neve li abbassa, sul campo pesante conta di più il fisico e meno la tecnica. Lo si vede: pioggia e neve cadono sul campo 2D, e la cronaca apre con il tempo che fa.
- **Ovunque:** campionato, coppe, nazionali e Under; nel calcio a 5, beach e nelle partite di nazionale fatte a mano l'avversario resta come prima.

## V.0.89.0 — Trattative a fasi, clausole come in FM e rapporti fra club (fatto)
- **Le fasi della trattativa (DS e presidente-DS).** 0) **Sondaggio**: una telefonata alla società (dalla ricerca, dalla lista obiettivi o dalla scheda del giocatore) e la settimana dopo sai com'è la situazione, un prezzo indicativo (più preciso se sai trattare), se lo prestano e che aria tira tra le due società; chi fa il sondaggio parte con una trattativa più distesa. 1) Offerta. 2) Per i titolari o le cifre grosse la società **si prende una settimana** per pensarci. 3) Accordo tra le società, poi contratto con il procuratore, che a volte **chiede anche una clausola** (bonus, rescissoria per l'estero, aumento annuo, bonus fedeltà). 4) A volte **un altro club si inserisce**: il procuratore ti avvisa dell'offerta rivale ed è l'**ultima chance**; se non la pareggi il giocatore firma con loro (davvero). 5) **Visite mediche**: di solito le passa, a volte salta fuori un problema e decidi tu (firmi lo stesso e il suo potenziale cala un po', chiedi uno sconto, lasci perdere). 6) Deposito.
- **Clausole fra società:** bonus dopo N presenze, bonus dopo N gol, bonus se la squadra si salva o viene promossa, percentuale sul plusvalore, diritto di prelazione (se un giorno lo rivendi possono pareggiare l'offerta e riprenderselo), e nei prestiti contributo all'ingaggio, minutaggio garantito con penale, opzione di prolungamento del prestito secco. Si aggiungono a quelle che c'erano (rate, contropartita, rivendita, recompra, controriscatto, obbligo condizionato). Abbassano o alzano davvero la cifra che chiedono, e maturano davvero: i bonus si pagano (o si incassano, se a cedere sei tu) quando scattano, con un messaggio; a fine stagione il conto delle clausole. Anche le società che comprano i tuoi giocatori a volte propongono bonus.
- **Clausole nei contratti:** bonus a presenza e a gol, bonus obiettivo, aumento annuo, aumento con la promozione e taglio con la retrocessione, clausola rescissoria (anche solo per l'estero), opzione di rinnovo di un anno a favore del club (a fine aprile decidi se esercitarla), bonus fedeltà a fine contratto. Il giocatore le pesa (i bonus lo convincono, l'opzione e il taglio no).
- **Da calciatore:** le offerte arrivano con le loro clausole e trattando puoi chiederne (bonus a presenza o a gol, rescissoria, rescissoria per l'estero, aumento annuo, togliere l'opzione): il club le concede o no, una per una. I bonus finiscono nel tuo conto, a luglio aumenti, tagli, bonus obiettivo e fedeltà; con una clausola rescissoria bassa un club può pagarla e la tua società non può opporsi.
- **Rapporti fra club:** tra rivali storici quasi non si tratta (no a cessioni, prestiti e acquisti, anche tra società gestite dal gioco), tra affiliate e società della stessa proprietà è più facile e costa meno; ogni affare chiuso migliora i rapporti, le offerte da offesa e i richiami dei prestiti li peggiorano. Si vedono nella scheda di ogni società e in ogni trattativa.
- **Ovunque:** da allenatore il DS ti dice quando con una società non si tratta, e a volte per chiudere concede bonus che poi pesano sul budget del mercato; da procuratore non proponi i tuoi assistiti ai rivali della loro squadra, strappi clausole nei contratti e prendi la tua percentuale anche sui bonus che maturano; da presidente i rapporti pesano sul mercato della tua società.

## V.0.90.0 — Il patrimonio personale (fatto)
- **Una pagina «Patrimonio»** in tutte le modalità: il patrimonio netto (conto, casa meno il mutuo, attività, investimenti, beni, crediti verso la tua società, quote del club, tasse non pagate in sospeso), il suo andamento stagione per stagione, i movimenti. A fine stagione il commercialista fa il punto.
- **Investimenti:** conto deposito, titoli di Stato, fondo bilanciato, azioni, criptovalute e il conto in Svizzera non dichiarato. Rendimenti e rischi diversi, con i cicli dei mercati (anni normali, euforia, crisi) annunciati dai giornali; le tasse sulle plusvalenze si pagano quando vendi (12,5% sui titoli di Stato, 26% sul resto).
- **Beni:** utilitaria, berlina, sportiva, supercar, orologio, quadro d'autore, barca, villa al mare, jet in multiproprietà. Costano da mantenere, si svalutano (auto, barche) o si rivalutano (villa, orologi, arte). Danno serenità e follower, ma la gente guarda: il presidente che si compra la barca con la società in crisi fa arrabbiare la curva, il ventenne con la supercar fa storcere il naso al mister.
- **Il fisco:** i rendimenti del conto svizzero sono tasse evase; arrivano controlli della Guardia di Finanza (paghi o fai ricorso), il redditometro se il tenore di vita non torna con quello che dichiari, e oltre i 250.000 € evasi il processo (patteggiare o rischiare la condanna, con la reputazione in gioco).
- **Da presidente, conti separati:** finanziamento soci (un prestito alla società: la cassa te lo restituisce quando può, se vendi il club il nuovo proprietario ti rimborsa l'85%, se fallisce lo perdi), versamenti a fondo perduto (come prima), compenso da presidente pagato dalla società (con i tifosi che protestano se i conti o i risultati non vanno).
- **La classifica dei più ricchi del calcio italiano:** proprietà e presidenti della Serie A e B, ex calciatori, i calciatori più pagati della Serie A, e tu.

## V.0.91.0 — Il mercato di allenatori e dirigenti; il prestito chiesto dal calciatore (fatto, note del 24/12)
- **Ti cercano anche sotto contratto (allenatore e dirigente).** Se lavori bene (fiducia della società alta), un club più prestigioso per cui hai i requisiti può farsi avanti anche a stagione in corso. Chiede alla tua società il permesso di parlarti: se te lo danno, paga l'indennizzo e l'offerta arriva in Posta; se non te lo danno, per andare devi dimetterti (reputazione giù, e in quella società non lo dimenticano). Da gennaio può essere un **preaccordo per la prossima stagione**: lo firmi, finisci la stagione e il 1° luglio cambi squadra; a volte la notizia esce sui giornali e in società si raffreddano. Puoi anche **restare** (la società apprezza e a volte ti premia con un rinnovo) o **usare l'offerta per avere un aumento** (se la fiducia è alta arriva il rinnovo con l'aumento, se no il presidente non gradisce).
- **Al contrario, da presidente, DS o direttore tecnico:** un club ti chiede il tuo allenatore (a stagione in corso o in estate). Lo lasci andare e incassi l'indennizzo (arriva subito un sostituto, che puoi cambiare), dici di no (a volte il mister ci resta male e rende meno), o gli rinnovi il contratto con un aumento.
- **Da calciatore, «mandatemi in prestito»:** quando la tua società ha già accettato un'offerta per te, puoi chiedere che invece della cessione sia un prestito. Il club che ti vuole può dire di no («ti vogliamo nostro», più facile se sei forte o se ha pagato la clausola) o accettare: quasi sempre con il diritto di riscatto (se non lo esercitano torni a casa), a volte con l'obbligo condizionato o secco.

## V.0.92.0 — Il Comune nei dilettanti (fatto)
- **Dalla Serie D in giù lo stadio è del Comune.** Ogni società ha il suo Comune: il sindaco (vicino allo sport, neutrale o freddo), il rapporto con l'amministrazione, la convenzione del campo con il canone annuo e la scadenza. Si vede nella pagina Stadio e tifosi del presidente e nella scheda della società.
- **La convenzione in scadenza:** firmare, trattare sul canone (riesce se il rapporto è buono), chiedere la gestione diretta (canone basso, ma manutenzione a carico vostro) o rifiutare e giocare per un anno altrove.
- **Il bando per lo sport** (in autunno): settore giovanile, calcio integrato con i ragazzi con disabilità, sezione femminile; vincerlo dipende dal rapporto e dal sindaco, e porta soldi e risultati veri (vivaio, reputazione, tifosi).
- **Gli imprevisti:** la commissione di vigilanza che chiude la tribuna (capienza ridotta e meno incassi), il campo chiesto per le scuole, i lavori del Comune che costringono a giocare in un paese vicino (incassi giù, curva scontenta), la festa del patrono, le torri faro da rifare insieme.
- **Le elezioni comunali** ogni cinque anni: due candidati, uno amico dello sport e uno no; il presidente può appoggiarne uno (se vince hai un amico in Comune, se perde se lo ricordano) o restare fuori dalla politica. Un sindaco freddo può mettere in discussione l'area dello stadio.
- **L'assemblea dei soci** a fine stagione: approva o boccia il bilancio (contano conti, risultati e umore dei tifosi); puoi proporre l'aumento della quota associativa o promettere un rinforzo. Due bocciature di fila e i soci chiedono le tue dimissioni.
- **In tutte le modalità:** da presidente decidi tu; da DS, allenatore o calciatore di una squadra dilettante le decisioni le prende la società e tu le vivi (si gioca altrove, tribuna chiusa, la squadra in piazza per il patrono, il nuovo sindaco).
- Il nome del Comune è quello del paese della società (anche quando nei dati c'è il capoluogo di provincia).

## V.0.93.0 — La ragnatela letta da stampa, procuratori e spogliatoio (fatto)
- **La stampa legge il registro delle scelte.** Chi ha cambiato maglia spesso si sente chiedere «perché dovremmo crederti?» (e se risponde «qui resto», quella parola si controlla: se poi va via, i giornali la ripescano); a chi è stato una bandiera chiedono dove sta il cuore; le promesse non mantenute diventano articoli; le spese grosse mentre le cose vanno male diventano «la bella vita»; troppa famiglia davanti al lavoro con i risultati che non arrivano diventa «la testa è altrove?»; il silenzio ripetuto con i giornalisti raffredda i rapporti con tutte le redazioni; a inizio stagione i giornali fanno i conti con le promesse dell'anno prima. Tutte le modalità.
- **Procuratori e società leggono il tuo curriculum.** Con troppi addii lampo i contratti offerti si accorciano di un anno; chi è stato una bandiera riceve un po' di più; le promesse non mantenute si sanno. Vale per le offerte da calciatore, da allenatore e da dirigente. Ogni estate il tuo procuratore ti dice come ti vedono le società.
- **Lo spogliatoio ti conosce di fama.** All'arrivo in una squadra nuova: da calciatore i compagni ti accolgono con sospetto o con rispetto, da allenatore la squadra ti studia o parte fidandosi, da dirigente il presidente ti chiede un progetto lungo. Poi: il capitano che ti prende da parte per la promessa non mantenuta, il gruppo che ti copre se a casa è un periodo difficile, la squadra che vede il mister che non stacca mai (e a casa ne paga il prezzo), i giocatori che leggono il tuo silenzio con la stampa come protezione.

## V.0.94.0 — Grafica: il volto, il font Inter, chip e pulsanti unici (fatto)
- **Il volto.** Ogni persona ha una sagoma disegnata, sempre la stessa (nasce dal nome): forma del viso, carnagione e capelli scelti fra tonalità diverse secondo la provenienza (senza caricature, e con la varietà che c'è dappertutto), capelli che con gli anni diventano grigi o si diradano, barba, occhiali, i bambini con il viso più tondo, la maglia della squadra. Si vede nelle schede di giocatori e allenatori, nella tua scheda, e nella Vita (famiglia, amici, partner).
- **Il font Inter incorporato** (niente rete, licenza OFL in css/fonts) con le cifre tabulari: le colonne di numeri non ballano più, e l'app ha la stessa faccia su Windows, Mint e Android.
- **Chip e pulsanti unici.** Le etichette di stato hanno un solo stile con i toni (verde, giallo, rosso, oro, viola); i pulsanti pericolosi si riconoscono, e quelli che costano hanno il prezzo scritto dentro (rescindere un contratto, cambiare allenatore). Aiutanti per il codice: uiChip(testo, tono) e uiBtn(testo, {kind, cost, icon}).
- Meno emoji nei titoli (casa e investimenti, attività, giornali e tv): icone SVG.

## V.0.95.0 — I dati dei dilettanti (fatto)
- **Il paese vero dei club.** Molti club dilettanti reali avevano come città il capoluogo di regione («Biellese, Torino», «Gricignano, Napoli», 61 squadre di Seconda «a Verona»), perché quando sono stati raccolti il paese non era stato riconosciuto. Ora il paese si ricava dal nome della società tra i comuni vicini (Valenzana → Valenza, Sancataldese → San Cataldo, Caronnese → Caronno Pertusella, Gricignano → Gricignano di Aversa) e, per i nomi che non lo dicono, da un elenco a mano (Pro Patria → Busto Arsizio, Derthona → Tortona, Triestina → Trieste…): oltre 400 club già presenti corretti (e il paese giusto anche per i nuovi). Contano per le distanze (offerte dei dilettanti vicino a casa, trasferte), per i gironi geografici e per il Comune. Nei salvataggi di prima la correzione si fa alla prima apertura. Strumenti: tools/fix_ama_towns.py.
- **Nuovi club reali:** la Prima Categoria di Lombardia (13 gironi, prima del tutto inventata), Liguria (4 gironi), Sardegna (4 gironi), Sicilia (6 gironi) e Molise, la Seconda Categoria della Sardegna (8 gironi): 455 società in più, dai comunicati dei Comitati regionali e dai giornali locali (elenchi in data/ama/, si aggiungono con tools/add_ama.py). Valgono per le partite nuove: nei salvataggi in corso le categorie sono già formate.

## V.0.96.0 — le categorie inferiori dei campionati esteri

- **Un livello in più in ogni paese giocabile** (27 paesi; la Svezia due: Ettan e Division 2). Circa 1.500 club, 93 gironi nuovi: Step 5 inglese (4×20), East/West of Scotland, Regional Preferente, Régional 1, gli Oberliga mancanti (Niedersachsen, Westfalen, Hessenliga, NOFV Nord e Süd, sullo stesso livello di Bayernliga e Oberliga BW), Eerste Provinciale belga, Vierde Divisie, Campeonatos Distritais, Bölgesel Amatör Lig, 1. Liga Classic, quattro Landesligen austriache, campionati regionali greci, ČFL/MSFL, 3. division danese, Druga NL, campionato amatoriale ucraino, III liga, Srpska liga, 3. divisjon, Liga IV, A2 statali brasiliani, Primera C/Regional Amateur, Liga TDP, USL League Two, JFL, Saudi Second Division.
- **Club generati su città vere**: `tools/build_world.py` prende le località del paese da geonamescache (oltre 1.000 abitanti), scarta quelle che hanno già un club, i quartieri delle grandi città e, in Ucraina, i territori occupati; il nome segue l'uso locale (SV/TSV, CD/UD, KS/Unia, «Town/United», «-spor», IF/FF…). La forza dipende dalla popolazione, i gironi sono divisi per geografia (Germania e Austria per Land). Configurazione in `GEN` e `GEN_PAT`.
- **Regole**: per il passaggio al livello nuovo retrocedono abbastanza squadre per promuovere le prime di ogni girone; negli Stati Uniti niente promozioni (come per MLS e USL).
- **Salvataggi di prima**: le leghe nuove (flag `gen`) stanno in fondo a `FXL`, così l'indice dei gironi dei club esistenti non cambia; `fxAddLower()` (migrazione `S.mig0960` in dati.js) crea i club, che giocano dalla stagione successiva. Nei paesi «giocati» hanno la rosa, negli altri solo risultati.
- **Bug**: «Vai al risultato» dalla Posta non funzionava più: volto.js (V.0.94) aveva una `pick2` con lo stesso nome di quella delle cronache dei gol; rinominata `fPick`.

## V.0.97.0 — fino all'ultima categoria di ogni paese

- **Piramidi complete all'estero**: ogni paese arriva al suo gradino più basso. Livelli: Inghilterra 11 (fino a Step 7), Scozia 9, Spagna 9 (Tercera Regional), Francia 12 (Départemental 4), Germania 11 (Kreisliga C), Portogallo 7, Olanda 10 (Vijfde Klasse), Belgio 9 (Vierde Provinciale), Turchia 8, Svizzera 9 (5. Liga), Austria 8 (2. Klasse), Grecia 6, Repubblica Ceca 10 (IV. třída), Danimarca 9 (Serie 4), Croazia 7 (3. ŽNL), Ucraina 5, Polonia 9 (Klasa C), Serbia 6, Norvegia 8 (7. divisjon), Svezia 9 (Division 7), Romania 6 (Liga VI), Brasile 6, Argentina 5, Messico 5, Stati Uniti 5 (UPSL), Giappone 6 (prefettizi), Arabia Saudita 4.
- **Ogni livello è rappresentato da alcuni gironi** (2-4, da 10 a 20 squadre), non da tutti quelli reali: le piramidi vere hanno decine di migliaia di club, e il gioco deve restare leggero. Circa 5.500 club generati su località vere da 500 abitanti in su, i più grandi ai livelli più alti.
- **Leggerezza**: i livelli aggiunti (`gen`) sono sempre «solo risultati», tranne se il paese è impostato «tutto giocato» (`lgMode`); la tua squadra ha comunque la rosa. Una stagione di prova gira più veloce di prima (41 s contro 49 s), perché nelle partite di prova le categorie aggiunte della 0.96 non creano più rose.
- **Stati Uniti**: nessuna promozione a nessun livello. La migrazione è passata a `S.mig0970` (crea solo le leghe che mancano, quindi anche chi aveva già la 0.96 riceve i livelli nuovi).

## V.0.98.0 — Hall of Fame e «Vai avanti fino a…» (dallo studio di PC Calcio e Scudetto)

- **Hall of Fame** (`js/hof.js`, pagina `hof` nei menu di tutte le modalità, dopo Campionati):
  - **Le leggende**: chi si ritira viene valutato da `hofEntry` in base a presenze e gol pesati sul livello dei campionati giocati, trofei, presenze in nazionale, Pallone d'Oro e Golden Boy. La carriera precedente all'inizio della partita (che non è nello storico) si stima dalla media delle stagioni note. Entra chi ha almeno 8 stagioni e un punteggio di almeno 150, o un Pallone d'Oro, o almeno 5 trofei. `S.hof` tiene i 200 migliori. Il calcolo parte da un wrapper su `mktLog(…, 'ritiro')`, chiamato prima che il giocatore venga cancellato dall'anagrafe.
  - **Le bandiere**: almeno 10 stagioni con lo stesso club, da Promozione in su (`S.hofB`, ultime 150).
  - **Albo d'oro** di Pallone d'Oro e Golden Boy (da `S.awards`). **I ragazzi prodigio**: i 12 migliori under 21 per livello e potenziale, con le stelle del talento.
  - Filtro: tutti i paesi, club italiani, club esteri.
- **Vai avanti fino a…**: pulsante ⏩ accanto ad Avanza (su telefono, accanto al pulsante in basso). Mete possibili: prossima partita, prossima decisione, fine mese, apertura del mercato della tua categoria, ultima settimana della stagione, una data. Il tempo corre a passi: le notizie si segnano come lette; le partite si saltano al risultato (come «Vai al risultato»); nel prepartita di chi non gioca si sceglie la prima risposta. Si ferma sempre a una decisione e apre la Posta su di essa. Pulsante Ferma, limite di un anno, salvataggio ogni 4 settimane.

## V.0.99.0 — Posta filtrabile, merchandising e servizi dello stadio

- **Posta filtrabile** (in tutte le modalità): filtri Tutte, Da leggere, Da decidere, Partite, Mercato e contratti, Stampa e società, Vita. I filtri usano le stesse categorie delle icone (`msgIcon`). C'è la ricerca nel titolo, nel mittente e nel testo, e il pulsante «Tutte lette» (le decisioni aperte restano non lette). La barra resta in cima alla lista mentre scorri.
- **Merchandising e servizi** (`js/merch.js`, presidente, nella pagina Stadio e tifosi):
  - **Negozio**: bancarella, store allo stadio, store in città (fino all'Eccellenza), negozio online (fino alla Serie C).
  - **Ristorazione**: chiosco, punti ristoro, hospitality e sky box (solo Serie A, B e C, con almeno 3 stelle di comfort).
  - **Parcheggio** da 1.500 posti in su; **museo e tour dello stadio** in Serie A e B.
  - **Costi e incassi**: ogni servizio ha un costo d'impianto e un costo settimanale in proporzione ai ricavi della società. Negozio, ristorazione e parcheggio incassano a ogni partita in casa (spettatori × spesa a testa × umore dei tifosi); negozio online e museo ogni settimana. Tutto va nella voce di bilancio «Merchandising e servizi» (`mz`).
  - **Prezzo della maglia**: popolare (vende di più, i tifosi apprezzano), normale, alto (più ricavo a pezzo, meno pezzi, la curva brontola).
  - **Eventi**: a luglio la presentazione della maglia nuova, con tre proposte (tradizione, disegno coraggioso che può piacere o dividere, retrò in edizione limitata). Con tre vittorie di fila le maglie vanno a ruba per un mese. A fine stagione arriva il riepilogo degli incassi.
  - **Ordine di grandezza**: in Eccellenza, con store allo stadio, chiosco e parcheggio, circa 8.000 € a stagione. In Serie A il negozio pieno vale qualche punto percentuale dei ricavi.

## V.0.100.0 — i conti di tutte le società

- **Cassa e proprietà per ogni club italiano** (`js/conti.js`, `c.fz = { k, o, last, pen, fail }`). La proprietà può essere ricca (10%, 30% in A e B), solida, normale o fragile. La cassa si misura in rapporto ai ricavi tipici (`PR.R` della categoria × `clubSize`). Il club del presidente-protagonista resta fuori: ha i suoi conti veri.
- **Bilancio a fine stagione** (dentro `promoteRelegate`, prima dei verdetti): ricavi legati alla classifica, più una parte casuale, meno quanto si è speso per essere più forti della media della categoria. La proprietà ricca ripiana tutto, la solida quasi metà; la normale a volte immette soldi, la fragile mai. Sotto −25% dei ricavi, a volte arriva una nuova proprietà (messaggio «Cambi di proprietà»).
- **Effetti**:
  - **Mercato**: `fzAdj` sposta l'obiettivo di forza in `dbMarketWeek` (ricchi +0,8/+1,3, crisi −0,8, conti a rischio −1,8).
  - **Penalizzazioni**: alle settimane 14, 27 e 40, in Serie A-D, chi ha la cassa sotto −30% dei ricavi perde 2-4 punti (in A e B più di rado). Messaggio a parte se succede alla tua squadra.
  - **Non iscrizione**: in Serie C e D, chi a fine stagione ha la cassa sotto −33% e non ha una proprietà ricca entra fra le retrocesse (wrapper su `postDown`) e non può essere promosso né ripescato (`postUp`). Riparte una categoria sotto con una nuova società, e il meccanismo dei ripescaggi già esistente completa gli organici. In A e B una proprietà nuova si trova sempre.
- **Scheda del club**: proprietà, situazione dei conti (solidissimi, in ordine, in difficoltà, a rischio), ultimo bilancio, penalizzazioni, eventuale ripartenza.
- Nelle prove su tre stagioni: una o due penalizzazioni a controllo, una dozzina di cambi di proprietà e una società non iscritta a stagione; gli organici di ogni categoria restano giusti.

## V.0.101.0 — la Prima Categoria del Veneto

- **Gli 8 gironi veri del 2026/27** (A-H, 16 squadre l'uno, 128 in tutto) in `data/ama/veneto_1010.txt`, con il comune di ogni società. Fonti: Venetogol e Calcio Vicentino per i gironi, Calcio Padovano per i campi di D, E e F, Tuttocampo per le sedi.
- I 32 club dei gironi A e B c'erano già; 96 sono nuovi. La Prima Categoria passa da 1.058 a 1.154 club veri su 1.536 posti.
- **Nel gioco i gironi restano geografici** (`geoSplit`), come per tutte le regioni: i gironi veri per ora stanno solo nel file dei dati.
- `tools/add_ama.py` accetta «nome | comune»: il nome resta com'è scritto, il comune è quello indicato, e se il club c'è già viene corretto.
- **Salvataggi vecchi**: `S.mig1010` corregge il paese di 12 club già presenti. I club nuovi entrano solo nelle partite nuove.

## V.0.102.0 — il Friuli Venezia Giulia

- **Prima, Seconda e Terza Categoria vere del 2026/27** in `data/ama/friuli_1020.txt`: 36 + 56 + 42 club, tutti nuovi, con il comune del campo di gioco. Fonte: i Comunicati Ufficiali della LND regionale (n. 8 per i gironi, n. 8 e 11-15 per i campi).
- Restano fuori le dieci seconde squadre e Under 21 della Terza e il Campionato Carnico, che sta fuori dalla piramide.
- **Comuni corretti** per 14 club di Eccellenza e Promozione (quasi tutti stavano a Udine; Ancona Lumignacco ad Ancona).
- **Salvataggi vecchi**: le correzioni dei comuni sono una tabella, `AMA_FIX` in `js/dati.js` (una voce per versione). Per la prossima regione basta aggiungere una riga.
- Club veri: Prima 1.190 su 1.536 posti, Seconda 735 su 1.536, Terza 391 su 1.024.
- **Salvataggio di prova** in `data/salvataggi/`, con i dati personali cifrati da `tools/cripta_salvataggio.js`; quelli in chiaro sono esclusi da `.gitignore`, perché il repo è pubblico.

## V.0.103.0 — il Trentino-Alto Adige

- **Dalla Promozione alla Terza Categoria, stagione 2026/27**, in `data/ama/trentino_1030.txt`: sotto l'Eccellenza non c'era nessun club vero. 32 in Promozione, 60 in Prima, 66 in Seconda, 30 in Terza (solo Alto Adige: in Trentino la Terza non c'è), più il Bruneck in Eccellenza. Fonti: i comunicati della FIGC-LND di Trento (n. 10) e di Bolzano (n. 9), con i campi di gioco.
- Restano fuori le Under 23 e le squadre B. Bagolino e Caffarese sono bresciane ma giocano nei gironi trentini.
- **Comune corretto**: Berton Bolzano Vicentino (stava a Bolzano), anche nei salvataggi vecchi (`AMA_FIX.mig1030`).
- **Errore corretto**: l'evento `lr_testa` aveva come risposta predefinita una terza opzione che non esisteva (`js/letture.js`); ora c'è «Non rispondo», come negli eventi simili.

## V.0.104.0 — l'Umbria

- **Prima e Seconda Categoria, stagione 2026/27**, in `data/ama/umbria_1040.txt`: 64 club in Prima e 42 in Seconda, dove prima non ce n'era nessuno. In Umbria la Terza non c'è. Fonte: il Comunicato Ufficiale n. 13 del 6/8/2026 del Comitato Regionale Umbria, con gironi e campi di gioco.
- Resta fuori la seconda squadra dell'Ellera. Sulpizia (Pieve Santo Stefano) e Ortana (Orte) sono di fuori regione ma giocano nei gironi umbri.
- **27 comuni corretti** tra Serie D, Eccellenza e Promozione, anche nei salvataggi vecchi (`AMA_FIX.mig1040`): quasi tutta la Promozione risultava a Perugia, l'Angelana ad Ancona, la Nuova Alba ad Alba. Fuori regione: il Montecchio Gallo sta a Vallefoglia, nelle Marche.

## V.0.105.0 — la Basilicata

- **Prima e Seconda Categoria, stagione 2026/27**, in `data/ama/basilicata_1050.txt`: 29 club in Prima (due gironi) e 40 in Seconda (tre gironi), dove prima non ce n'era nessuno. Nei comunicati non compare una Terza. Fonti: Comunicati n. 23 e 24 del Comitato Regionale e n. 24 e 25 della Delegazione di Potenza (settembre 2026).
- Restano fuori le seconde squadre di Lykos, ACS 09 e Santarcangiolese. Real Montesano e Tardiano sono salernitane ma giocano nei gironi lucani.
- **Cinque comuni corretti**, anche nei salvataggi vecchi (`AMA_FIX.mig1050`): Virtus Francavilla, Sanseverinese, Lykos, ACS 09, Tito. Tolto il doppione «F.C. Barile» (c'era già «Barile»), solo nelle partite nuove.
- Da confermare la sede del Comprensorio Bradanico: messo a Genzano di Lucania, ma gioca a Oppido Lucano.

## V.0.106.0 — la Seconda del Veneto

- **Seconda Categoria del Veneto, stagione 2026/27**, in `data/ama/veneto_1060.txt`: i 16 gironi veri, 256 squadre. 62 dei gironi veronesi c'erano già, 194 sono nuove. Fonti: Venetogol (gironi) e i calendari ufficiali della FIGC-LND Veneto (campi di gioco).
- **33 comuni corretti** nei gironi A-D, anche nei salvataggi vecchi (`AMA_FIX.mig1060`): quasi tutti risultavano a Verona città.
- Sedi da confermare: Pedemontana (messa a Carrè), Montegrappa (Pieve del Grappa), Comelico (Santo Stefano di Cadore).

## V.0.107.0 — la Seconda della Lombardia

- **Seconda Categoria della Lombardia, stagione 2026/27**, in `data/ama/lombardia_1070.txt`: 361 squadre dei 23 gironi veri. Fonti: Comitato Regionale Lombardia (gironi, Comunicato n. 9 del 6/8/2026) e calendari delle delegazioni (campi di gioco).
- **7 seconde squadre escluse** su 368 iscritte: stessa matricola FIGC di un club di Prima o Promozione. Le tre società che mancavano o erano in Terza stanno ora nella loro categoria: Accademia Alta Valle Brembana (Promozione), Castello Città di Cantù e Bellagina (Prima).
- **Categorie corrette:** 133 voci tolte da Terza (organico 2016/17) e Prima e rimesse in Seconda, a volte col nome di oggi.
- **10 comuni corretti** anche nei salvataggi vecchi (`AMA_FIX.mig1070`).
- **Capienza:** la Seconda ha 1536 posti e i club veri sono 1438: ne restano 98. Prima della prossima regione grande la categoria va allargata, altrimenti i club in più scendono in Terza.
- Sedi da confermare (si è usato il campo di gioco): Dal Pozzo, Longobarda 2010, Novella, CB Academy, Di.Effe Academy, Pana, San Pietro Pavia.

## V.0.108.0 — la piramide più larga

- **Seconda Categoria da 96 a 160 gironi (2.560 squadre), Terza da 64 a 144 (2.304).** I club italiani e stranieri passano da 14.354 a 16.658. La Seconda aveva solo 98 posti liberi per i club veri.
- **Partite già iniziate:** a fine stagione `fillWorld` completa le categorie, prima con i club veri non ancora presenti, poi con quelli generati. I 17 club che hanno cambiato nome si rinominano (`AMA_REN`, `S.mig1080`), così non entrano due volte.
- **Promozioni:** in Seconda le vincitrici dei playoff si affrontano in uno spareggio (come in Promozione): 240 promosse per 96 gironi di Prima invece di 320.
- **Prestazioni:** settimana mediana circa 0,45 secondi (0,43 prima) nella simulazione di prova; stato della partita da 7,5 a 8,7 MB all'inizio.

## V.0.109.0 — la Lombardia fino alla Terza

- **Terza Categoria della Lombardia, stagione 2026/27**, in `data/ama/lombardia_1090.txt`: 328 squadre dei 23 gironi veri, dai calendari delle delegazioni (col campo di gioco). Tolto l'organico 2016/17 che faceva da riserva. Escluse le seconde squadre. Sondrio non ha un girone suo: le valtellinesi giocano in quelli di Lecco.
- **Prima e Promozione allineate** agli organici ufficiali: 84 club in Prima e 9 in Promozione che mancavano o stavano in un'altra categoria; tolti i doppioni e i club non più iscritti.
- **Salvataggi vecchi:** `AMA_REN` si allunga e la rinomina riparte quando sale `S.renV`; i nomi si correggono prima dei comuni (`AMA_FIX.mig1090`).
- Sedi da confermare (si è usato il campo di gioco): Lario, Basso Garda, Leo Team, Zeta Milano, Nevada, Martesana, Valcuviana, Delfino Academy, Celtics United, Rugbio, Giemme, Aureliana, Brigantia, Milano Guardians, Serenissima 1964.

## V.0.110.0 — il Veneto fino alla Terza

- **Terza Categoria del Veneto, stagione 2026/27**, in `data/ama/veneto_1100.txt`: 125 squadre dei 13 gironi veri, coi campi dai calendari e dai comunicati delle delegazioni FIGC. Escluse seconde squadre e Under 21. Belluno non ha un girone suo: le bellunesi giocano in quelli di Treviso.
- **Promozione veneta completa** (64 squadre): nel gioco ce n'erano una quindicina, 49 aggiunte. Eccellenza e Prima c'erano già.
- **Comuni corretti:** molte venete di Eccellenza e Promozione stavano nel capoluogo sbagliato (Verona). Tre rinominate (`AMA_REN`, `S.renV` 1100, `AMA_FIX.mig1100`).
- **Nomi inventati:** `makeAmaClub` non usa più nomi di club veri di altre categorie (`amaReal`): prima il club vero restava fuori dalla sua.
- Resta aperto: l'Eccellenza ha 466 club veri per 448 posti, 18 a caso partono dalla Promozione. Si sistema allineando le altre regioni.
- Sedi da confermare: Destra Adige, Zona Marina, Valdadige, Young Boys 545, Atlas Verona 83, Evergrin, Independiente, Noi la Sorgente.

## V.0.111.0 — Piemonte e Valle d'Aosta fino alla Terza

- **Seconda e Terza Categoria, stagione 2026/27**, in `data/ama/piemonte_1110.txt`: gli 8 gironi di Seconda e i 16 di Terza (Asti, Vercelli, Cuneo A-D, Torino A-D, Pinerolo, Alessandria A-B, Verbania, Novara, Ivrea), dai calendari ufficiali LND coi campi di gioco. Le valdostane di Terza giocano nel girone di Ivrea, le biellesi in quello di Vercelli. Escluse seconde squadre e Under 21.
- **Promozione e Prima completate** con le squadre che mancavano. Aosta 511 scende in Seconda, dov'è davvero; tolta la Vercellese 1926, che non è in nessun elenco.
- **Comuni corretti** (`AMA_FIX.mig1110`): molte piemontesi di Eccellenza e Promozione stavano a Torino. Corretta anche l'Aurora Cantalupo, che è di Cerro Maggiore (Milano).
- Sedi da confermare: Sporting 590, Real Granos, Morevilla, San Giorgio Beinasco, Quincitava, Circolo da Giau, San Remigio, Blu Action, Elledi, Boys e Girls Ovada.

## V.0.112.0 — la Liguria fino alla Terza

- **Seconda e Terza Categoria, stagione 2026/27**, in `data/ama/liguria_1120.txt`: i 6 gironi di Seconda (Imperia, Savona, Genova C e D, Chiavari, La Spezia) e i 3 di Terza (Genova A e B, Chiavari), dai comunicati LND Liguria coi campi di gioco. Imperia, Savona e La Spezia non hanno la Terza. Escluse seconde squadre e Under 21.
- **Promozione completa** col girone B, che mancava del tutto. **Prima riallineata** ai 63 iscritti: tolte 19 squadre scomparse, fuse o doppie, spostate quelle che oggi giocano in un'altra categoria.
- **Nomi e comuni corretti**: undici rinominate (`AMA_REN`, `S.renV` 1120) e i paesi in `AMA_FIX.mig1120`.
- Sedi da confermare: Panchina, Colli 2024, Valsecca, Madonnetta, Real Betti, Athletic Betti, Leudi, Riese Chiavari, Virtus Don Bosco.

## V.0.113.0 — l'Emilia-Romagna fino alla Terza

- **Dall'Eccellenza alla Terza, stagione 2026/27**, in `data/ama/emilia_1130.txt` (613 squadre): 2 gironi di Eccellenza, 4 di Promozione, 8 di Prima, 14 di Seconda e quelli di Terza di Piacenza, Parma, Reggio Emilia, Modena, Ferrara, Bologna, Ravenna, Forlì-Cesena e Rimini, dal C.U. 12 del Comitato Regionale e dagli elenchi campi delle delegazioni. Escluse seconde squadre e Under 21.
- **Comuni veri**: in Prima e Seconda erano quasi tutti a caso, in Eccellenza molti a «Bologna» (`AMA_FIX.mig1130`). Aggiunti al pacchetto dei comuni Cesenatico, Forlimpopoli e San Marino, che mancavano.
- **Riallineamento**: tolte 14 squadre fuse, scomparse o doppie, tredici rinominate (`AMA_REN`, `S.renV` 1130), spostate promosse e retrocesse. Corretti anche tre club di altre regioni finiti in Emilia: Castiglionese, Posta Fibreno, Atletico Torrenova.
- Sedi da confermare: Atletico Marecchia, Latino, Real Montefeltro, Polisportiva 2000 Cervia, Athletic Poggio, Atletic Frampula, Valverde.

## V.0.114.0 — la Toscana fino alla Terza

- **Dall'Eccellenza alla Terza, stagione 2026/27**, in `data/ama/toscana_1140.txt` (571 squadre): 2 gironi di Eccellenza, 3 di Promozione, 6 di Prima, 11 di Seconda e 14 di Terza (Arezzo, Firenze A-B-C, Prato, Pistoia, Lucca A-B, Massa-Carrara, Pisa A-B, Livorno, Siena, Grosseto), dai calendari ufficiali di LND Toscana. Escluse le seconde squadre.
- **Comuni veri** dai campi di gioco dei comunicati settimanali: in Seconda erano quasi tutti a caso, in Eccellenza molti a «Firenze» (`AMA_FIX.mig1140`). Nessuna squadra rinominata.
- Lasciate dove sono Sulpizia, Tevere Sansepolcro, Maremmana e Albianese: non risultano nei gironi toscani, probabilmente giocano nella regione vicina; si verificano con Umbria, Lazio e Liguria.
- Sedi da confermare: Marina Calcio Grosseto, Marmese, Sporting Marina, Reconquista, Atletico San Giusto, New Team San Giuliano, Lions Fortis, Dinamo Florentia.

## V.0.115.0 — le Marche fino alla Terza (e l'Umbria ricontrollata)

- **Marche dall'Eccellenza alla Terza, stagione 2026/27**, in `data/ama/marche_1150.txt` (326 squadre): un girone di Eccellenza, 2 di Promozione, 4 di Prima, 8 di Seconda e 7 di Terza (Pesaro A-B, Ancona C-D, Macerata E, Fermo F, Ascoli G), da classifiche e programmi gare dei comunicati FIGC-LND Marche. Escluse le seconde squadre.
- **Comuni veri** dai campi di gioco (`AMA_FIX.mig1150`), nove squadre rinominate (`AMA_REN`, `S.renV` 1150), tolte San Bartolo Gabicce Mare e Monte Grimano Terme, che non risultano in nessun girone.
- **Umbria**: Eccellenza e Promozione riscontrate col comunicato del 10/8/2026, corretto solo Vivi Altotevere Sansepolcro (gioca nell'Eccellenza umbra). Prima e Seconda c'erano dalla V.0.104.0; la Terza non si gioca.
- Sedi da confermare: Abbadiense, Faber United, Largo Europa Bocchini, Borgo Rosselli, Micio United, Petrus, Casa 33, Villa Musone.

## V.0.116.0 — il Lazio fino alla Terza

- **Dall'Eccellenza alla Terza, stagione 2026/27**, in `data/ama/lazio_1160.txt` (487 squadre): 2 gironi di Eccellenza, 4 di Promozione, 8 di Prima, 10 di Seconda e 7 di Terza (Roma A-B-C, Latina, Frosinone, Viterbo, Rieti), dai C.U. 19, 33 e 45 di LND Lazio e dai programmi gare di comitato e delegazioni.
- **Comuni veri** dai campi di gioco (`AMA_FIX.mig1160`): molti erano a «Roma» o fuori regione (Tirreno Sansa, Etrurians, Atletico Lariano). Chi gioca su un campo in prestito resta nel suo paese. World Sporting Academy ora è World Sportservice (`AMA_REN`, `S.renV` 1160); tolta Alba Roma, che non è in nessun girone.
- **Serie D**: corretti i comuni di 26 squadre finite in una città di riserva (Reggina, Turris, Nocerina, Budoni, Gelbison…).
- Sedi da confermare: Sterparo, Etrurians, Virtus Rea, Valle del Salto, Gianluca Mistico, Quinzia 2025, Stelaudia, Sporting San Cesareo.

## V.0.117.0 — Abruzzo e Molise

- **Abruzzo, dall'Eccellenza alla Terza 2026/27**: 1 girone di Eccellenza, 2 di Promozione, 4 di Prima, 4 di Seconda e 7 di Terza (Chieti, Pescara, Vasto, L'Aquila A-B, Teramo A-B), dai calendari ufficiali di LND Abruzzo.
- **Molise, dall'Eccellenza alla Seconda 2026/27**: 1 girone di Eccellenza, 1 di Promozione, 2 di Prima e 3 di Seconda, dai C.U. 8 e 40 di LND Molise. Nei comunicati non c'è una Terza Categoria. Nei gironi giocano anche squadre vicine di Caserta, Benevento, Foggia e L'Aquila.
- Tutto in `data/ama/abruzzo_molise_1170.txt` (350 squadre). Comuni veri dai campi di gioco (`AMA_FIX.mig1170`); Volturnia ora è Cerrese 1980 (`AMA_REN`, `S.renV` 1170). Tolte Spoltore, Campodipietra Calcio2022 e Pro Termoli, che non sono in nessun girone.
- **Categorie piene** (`genWorld`): i club veri di Eccellenza sono 480 per 448 posti e quelli di Promozione 837 per 832. Chi non ci sta ora entra per primo nella categoria sotto: prima poteva scivolare dall'Eccellenza alla Seconda, ora scende al massimo di un gradino.
- Sedi da confermare: Ala Fidelis, Real Volturno, Trauni, Am Juvenes, San Domenico D'Amico, Lions Villa Montaurei, Pretara, Gran Sasso Teramo, Piano Grande, Tre Borghi Frisa, Lorenzo Giangiacomo Villa, Odorisiana.

## V.0.118.0 — Campania

- **Dall'Eccellenza alla Terza 2026/27**, 38 gironi: 2 di Eccellenza, 4 di Promozione, 8 di Prima, 10 di Seconda e 14 di Terza (Avellino A-D, Benevento, Caserta A-B, Napoli A-B, Salerno A-E), dai gironi ufficiali di LND Campania. Tutto in `data/ama/campania_1180.txt` (520 squadre).
- **Comuni veri** dal quadro gare LND (`gare.lnd.it`), che per ogni partita dà il campo e il comune: circa 100 correzioni (`AMA_FIX.mig1180`). Quando il nome dice il paese vale il nome, altrimenti vale il campo dove la squadra gioca. La fonte copre tutte le regioni: va usata anche per le prossime.
- Loreto Toriello ora è Polisportiva Lorenzo Toriello e Pimonte Football Club è Pimonte 1970 (`AMA_REN`, `S.renV` 1180). Tolte 23 squadre che non sono in nessun girone. Le seconde squadre in Terza (Magma Napoli, Angri, Real Angri, Anacapri, Eclanese, Mugnano del Cardinale, San Giorgio la Molara) non entrano: nel gioco il nome è uno solo.
- Nei gironi giocano anche squadre vicine di Foggia (Candela, Bovino, Anzano di Puglia, Panni, Celle di San Vito, Deliceto). Le squadre dell'Alto Casertano iscritte in Molise restano dove sono.
- Sedi da confermare: Akropolis 2021, Real RF, Real San Giovanni, Vico Calcio, Folgore Cappella, Academy Pasquale Foggia, Ciro Caruso, Heraclea, Alta Hirpinia, New Ten Old Gen, G. Carotenuto, Giuseppe Siconolfi, Aurelio M. Pacillo, Real Spartacus, Borbonia Felix.

## V.0.119.0 — Puglia

- **Dall'Eccellenza alla Terza 2026/27**, 15 gironi: 1 di Eccellenza, 2 di Promozione, 3 di Prima, 3 di Seconda e 6 di Terza (Bari, Brindisi, Foggia, Lecce, Maglie, Trani). Le squadre di Taranto giocano la Terza nel girone di Brindisi. Tutto in `data/ama/puglia_1190.txt` (199 squadre) dal quadro gare LND (`gare.lnd.it`).
- **Comuni veri** dai campi di gioco (`AMA_FIX.mig1190`): quasi tutte le correzioni sono squadre finite a Bari per mancanza del paese. Nessun club rinominato o tolto.
- Le squadre del Foggiano iscritte in Molise o in Campania restano nei loro gironi.
- Sedi da confermare: Pugliese, Terre di Acaya e Roca, Elce, Orizon, Tre Colli, San Martino Crispiano, Amatori Gioventù Sport, Real Siti, Squadra del Cuore, Next Club.

## V.0.120.0 — Calabria (e Basilicata controllata)

- **Calabria, dall'Eccellenza alla Terza 2026/27**, 19 gironi: 1 di Eccellenza, 2 di Promozione, 4 di Prima, 5 di Seconda (A-E) e 7 di Terza (A-G). Tutto in `data/ama/calabria_1200.txt` (255 squadre) dal quadro gare LND (`gare.lnd.it`).
- **Comuni veri** dai campi di gioco (`AMA_FIX.mig1200`). San Nicola Chiaravalle Soverato passa in Eccellenza. Tolta Reggio Calabria Pellaro, che non è in nessun girone (c'è Admo Pro Pellaro). Fuori il Siderno 1911 di Seconda, omonimo di quello di Promozione.
- **Basilicata**: controllati i 7 gironi ufficiali, dall'Eccellenza alla Seconda. Le 100 squadre sono già nel gioco nella categoria giusta (`data/ama/basilicata_1050.txt`); la Terza non si gioca.
- Sedi da confermare: Prasar, Frale, Nocelao, Accaria Galli, Castel Caraffa, Gaglianese, Winner Boys Presila, Polisportiva L. Policastro, Sporting Ceramida, Dodaro e Sport, Tre Borghi.

## V.0.121.0 — Sicilia

- **Dall'Eccellenza alla Terza 2026/27**, 32 gironi: 2 di Eccellenza, 4 di Promozione, 6 di Prima, 7 di Seconda e 13 di Terza (Agrigento, Barcellona, Caltanissetta, Catania A-B, Enna, Messina A-B, Palermo A-B, Siracusa A-B, Trapani; le squadre ragusane giocano nel girone di Siracusa). Tutto in `data/ama/sicilia_1210.txt` (388 squadre) dal quadro gare LND (`gare.lnd.it`).
- **Comuni veri** dai campi di gioco (`AMA_FIX.mig1210`). Lipari ora è Ludica Lipari (`AMA_REN`, `S.renV` 1210). CUS Palermo e Sicilia Football Club passano in Promozione; Rangers 1986, Palermo Calcio Popolare, Ribera 1954 e Aci e Galatea in Seconda.
- **Tolte 24 squadre** che non sono in nessun girone: 12 di Eccellenza rimaste da raccolte vecchie (Akragas, Sciacca, Trapani 1905, Athena Agrigento…) più Gonzaga (in Terza gioca la Polisportiva Gonzaga), i doppioni (Sferracavallo 2023, Casmenarumcomiso 1962, Sinagra) e qualche squadra di Prima.
- Fuori 7 seconde squadre in Terza (Caterinese, Agira, Piazza Armerina, Torregrotta 1973, Città di Monreale, Scicli Bruffalori, Vittoria).
- Sedi da confermare: Nebros, Futura, Club Sportivo, Sporting Casale, Alkantara, Aci e Galatea, Mokarta, Nexus Lab, Polisportiva Pietrina, Galactic Paolini Marsala, Scuola Calcio San Benedetto, Philbordon, Colomba Bianca, Centro Attività Motorie Integrate.

## V.0.122.0 — Sardegna

- **Dall'Eccellenza alla Terza 2026/27**, 27 gironi: 1 di Eccellenza, 2 di Promozione, 4 di Prima, 8 di Seconda e 12 di Terza (Carbonia A, Cagliari B-E, Oristano F-G, Nuoro H, Sassari I-L, Tempio M-N). Tutto in `data/ama/sardegna_1220.txt` (349 squadre) dal quadro gare LND (`gare.lnd.it`).
- **Comuni veri** dai campi di gioco (`AMA_FIX.mig1220`, 35). Sei nomi aggiornati (`AMA_REN`, `S.renV` 1220): Himalaya Mulinu Becciu, Frassinetti Elmas, Santa Lucia Barrali, Unione Sportiva Mandas, La Palma Sporting Alghero, Calasetta. Categorie riallineate a quelle di quest'anno.
- **Tolte 12 squadre** che non sono in nessun girone: Quartu 2000, Arbus Costa Verde, Fonni e Macomer (doppioni di Fonni Calcio e Macomer Calcio), Ferrini Quartu, Johannes, Gioventù Assemini, Seui Arcuerì, Calmedia Bosa, Codaruina, Castor, Academy Porto Rotondo.
- Fuori 22 seconde squadre in Terza (Decimo 07, Sestu, Pula, Ilvamaddalena, Villacidrese…), comprese Polisportiva Calcio Budoni e Polisportiva Ossese, che hanno la prima squadra in Serie D.
- Da confermare: le sedi di Accademia Sulcitana, Arbus Guspini Costa Verde, La Salle, Barbagia Sport, Monterra, Antas, Arriora, Controsterzo, Strovina, Bantine, Gymnasium Sassari, La Nurrese; e che siano la stessa società Himalaya Mulinu Becciu/Next Generation Himalaya, Unione Sportiva Mandas/Sporting Mandas, La Palma Sporting Alghero/Sporting Alghero, Calasetta/Antiochense Calasetta.

## V.0.123.0 — lo schermo

- **La pagina resta dov'è** (`js/schermo.js`, avvolge `render()`): stessa pagina, stesso punto. Se sopra compare o sparisce qualcosa, il pulsante premuto resta alla stessa altezza; si conservano anche gli scorrimenti dei riquadri interni e i `<details>` aperti. Si riparte dall'alto quando si cambia pagina, si va avanti nel calendario o si entra nella partita.
- **Schede sempre chiudibili:** la X in alto e i pulsanti in basso restano fermi, scorre solo il contenuto. Prima, da telefono, «Chiudi» finiva sotto il menu in basso. Esc chiude; il tocco fuori chiude solo le schede con un pulsante. La X vale come «Annulla/Chiudi»; dove la scelta è obbligata non c'è.
- **Telefono:** la settimana di allenamento gira (giorni in verticale, sedute in orizzontale), anche nel programma dell'allenatore; Famiglia e amici, storico della Carriera, Simpatie e Calendario hanno schede basse; le tabelle a schede mettono due valori per riga (`stack2`, quattro per gli attributi). Nelle pagine lunghe con almeno quattro sezioni c'è l'indice in alto.
- **Errori corretti:** le tabelle `stack` senza intestazione perdevano la prima riga e la usavano come etichetta (Richieste alla società, Cosa migliora ogni extra, Dirigenza); `stack` e `stack2` insieme si sovrapponevano (Rosa del DS); il pulsante «Offerta» usciva dallo schermo nel mercato; l'età degli allenatori liberi aveva i decimali.

## V.0.124.0 — gli affetti

File nuovo `js/affetti.js` (dati in `S.vita`, uguale in tutte le modalità; dopo `conti.js`, prima di `schermo.js`).
- **Insieme (azioni di gruppo).** In Vita si toccano le persone (chi ti sta accanto, figli, genitori, fratelli, amici; scorciatoie «Tutta la famiglia», «Chi vive con te», «Tutti gli amici») e si sceglie fra 13 attività (`AFF_G`). Contano età, distanza, stagione e soldi; gli amici pagano per sé, se non offri tu. Qualcuno può non venire. Effetti su ognuno e **fra di loro**: `S.vita.trio` tiene quanto vanno d'accordo a due a due. Al massimo due uscite di gruppo a settimana; vedersi due volte nella stessa settimana vale la metà.
- **Amicizie a tappe** (`st` 1-4): conoscente, amico, amico vero, amico di una vita. Servono rapporto (`v`) e cose vissute insieme (`pt`, che non si perdono). Più il legame è forte, più lentamente si raffredda; trascurato, scende di tappa fino a «Persi di vista» (`S.vita.persi`), da cui si può ricontattare. Ogni amico ha un carattere.
- **Momenti:** ha bisogno di te, un litigio, la pace, chi si rivede, due che non si parlano (anche in famiglia), due amici che si mettono insieme (e a volte si lasciano).
- **Amori:** si comincia frequentandosi (`partner.fq`), poi si decide se stare insieme; se non scatta finisce lì. Un'amicizia può diventare amore («Un'uscita a due», «Le dici cosa provi») o no. Fasi della storia, abitudine, gelosia, ritorni di fiamma, e la linea del tempo «La vostra storia». Solo fra maggiorenni.
- **Pagina Vita** in due linguette. Le vecchie azioni «Tutti insieme» della famiglia sono confluite nelle azioni di gruppo.
- **Salvataggi di prima:** gli amici prendono tappa e carattere al primo caricamento (`affFix`), senza perdere nessuno.

## V.0.125.0 — l'Inghilterra vera

Primo paese estero completo con i club veri, al posto di quelli inventati.
- **Dati:** Step 5 (16 gironi, 318 club), Step 6 (17 gironi, 341) e Step 7, le leghe di contea (49 gironi, 783): in tutto 1.442 club della stagione 2026/27, da Wikipedia (pagine della stagione e delle leghe). Lo Step 7 è l'ultimo livello definito dalla federazione: sotto ci sono solo leghe locali senza regole comuni, e ci fermiamo lì. York League e North Riding League hanno l'elenco 2024/25 (il più recente trovato). Fuori i gironi di sole riserve della Hellenic League. I conti dei gironi possono scartare di uno o due club dalla tabella generale.
- **Regole:** retrocedono 4 squadre per girone dagli Step 2, 3 e 4 e 2 dallo Step 5; dallo Step 7 salgono le vincitrici delle leghe (più le migliori seconde se restano posti).
- **Il girone vicino:** ogni girone inglese dallo Step 2 in giù ha il suo centro (`at` in `js/wdata.js`); chi sale o scende va nel più vicino con un posto libero, poi gli scambi a due accorciano i viaggi (`fxPromote`). Nella prova di una stagione: spostamento tipico 35 km, massimo 136.
- **Partite già iniziate:** `fxRealize` (in `js/abroad.js`, chiamata da `js/dati.js`) dà ai club inventati l'identità di quelli veri (restano rosa, punti e storia) e crea i gironi che mancano, che giocano dalla stagione dopo. La squadra in cui sei non cambia nome. Si ripete quando si alza `rv` del paese.
- **Quanto pesa (misurato):** 1.226 club in più = 58 KB da scaricare, 0,8 MB sul salvataggio (da 10,4 a 11,2), la settimana resta intorno a 0,25 secondi. Portare tutti i 27 paesi a questa profondità vorrebbe dire circa 20 MB di salvataggio in più e settimane più che doppie: prima di arrivarci i paesi che non segui dovranno «dormire» (solo le prime categorie simulate, il resto quando serve).

## V.0.126.0 — la Scozia vera

- **Dati:** livelli 6-10 della stagione 2026/27, 202 club veri in 14 gironi (Wikipedia): North Caledonian, North of Scotland, Midlands, East, South e West of Scotland. Con Highland e Lowland League la Scozia ha 295 club, tutti veri. Le leghe Junior e amatoriali fuori dalla piramide restano fuori.
- **Tre piramidi (Nord, Est, Ovest):** un girone può avere zona, numero di retrocesse e famiglia di lega (`zona`, `retro`, `fam` in `data/leagues`); `fxPromote` fa promozioni e retrocessioni zona per zona. Midlands, South e North Caledonian non retrocedono, come nella realtà. Dal quinto livello in su vale ancora la regola generale: sale la migliore delle tre vincitrici (niente spareggi). Il livello 10 è nuovo e le retrocesse dal 9 sono 2 (il numero vero non è ancora deciso).
- **Le squadre riserve** (Inghilterra e Scozia) non salgono nella categoria della prima squadra, quando la prima squadra ha il suo nome vero.
- **Partite già iniziate:** i club inventati di gironi che non esistono più prendono il nome e il posto di club veri di altri gironi (`fxRealize`).
- **Peso:** 46 club in più in tutto.

## V.0.127.0 — la Germania vera

- **Dati:** tutte le 14 Oberligen (240 club, Wikipedia inglese) e i 35 gironi di sesto livello (583 club, Wikipedia tedesca), stagione 2026/27: 769 squadre in più rispetto a quelle vere di prima. La Verbandsliga Südbaden 2026/27 non ha un elenco: è ricostruita dalla classifica 2025/26 con promozioni e retrocessioni.
- **Fin dove:** ci si ferma al sesto livello. Dal settimo i gironi sono circa 95 (1.500 club) e Wikipedia li ha solo a macchie; i livelli inventati (dalla vecchia Verbandsliga alla Kreisliga C) sono tolti, perché 35 gironi veri sopra 4 finti mescolerebbero i club. La Germania ha 970 club, tutti veri.
- **Zone:** Nord, Nordost, West, Südwest, Bayern dalla Regionalliga in giù. Ogni Oberliga ha i suoi gironi di sesto livello (`fam`) e retrocede tante squadre quante ne promuovono (Baviera e Reno-Vestfalia comprese).
- **Girone di casa** (`home` in `fxPromote`): un club che cambia categoria torna nel proprio Land, non vicino al girone dove è capitato. I club dei primi quattro livelli hanno il campo `casa` nei dati. In 20 stagioni simulate circa 56 club su 823 stanno fuori dal proprio Land, quasi tutti in quello accanto. Vale anche per la Scozia.
- **Seconde squadre:** riconosciute anche «II», «III» e « C»; nei dati `parent` dice di quale club professionistico sono (così «Eintracht Trier II» non diventa la seconda squadra di Francoforte).
- **Conversione:** nell'anno del passaggio le classifiche contano solo i club rimasti in quel girone; i gironi già veri (`prima`) non vengono rimescolati.
- **Limite:** se è la prima squadra a retrocedere nella categoria della seconda, per ora ci restano tutte e due.

## V.0.128.0 — la Spagna vera

- **Dati:** 32 gironi di sesto livello (533 club), dalla Preferente Galicia a Tenerife, sotto le 18 di Tercera Federación che erano già vere. Stagione 2026/27 da Wikipedia spagnola e inglese; Canarie, Estremadura e Castiglia-La Mancia dalla stampa locale e da Estadioteca. La Spagna ha 1.029 club, tutti veri.
- **Meno sicuri:** Minorca e Ibiza-Formentera sono del 2025/26 (corrette con promosse e retrocesse); in Navarra 14 club su 18 sono confermati, gli altri quattro (Atlético Artajonés, Injerto, River Ega, Rotxapea) ricostruiti. Mancano Ceuta e Melilla (8 e 5 squadre, solo elenchi vecchi).
- **Fin dove:** ci si ferma al sesto livello, il settimo su Wikipedia è a macchie. Tolti i quattro livelli inventati (dalla Regional Preferente alla Tercera Regional).
- **Comunità chiuse** (`flex` e `bal` in `fxPromote`): ogni comunità autonoma è una piramide a sé dalla Tercera in giù. Se dalla Segunda Federación ne arrivano più di quante ne salgono, dalla Tercera ne retrocedono altrettante in più e ne salgono di meno, e viceversa. In 20 stagioni simulate nessun club esce dalla propria comunità; i gironi di sesto livello oscillano di qualche squadra.
- **Seconde squadre:** molte portavano il nome del club sbagliato (la riserva del Racing Santander risultava del Rayo Vallecano). Ora `parent` lo dice per tutte (`false` se il club non è professionistico), `terza` dà la « C»; `ren` in `js/wdata.js` corregge i nomi nei salvataggi.
- **Sistemato:** ai playoff una seconda squadra poteva salire nella categoria della prima; gli omonimi di club di altri paesi («San Pedro (Spagna)») sparivano nella conversione delle partite iniziate.
- **Limite:** nell'anno della conversione qualche girone può avere una o due squadre in più o in meno; torna a posto la stagione dopo.

## V.0.129.0 — la Francia vera

- **Dati:** 24 gironi di Régional 1 (317 club) e 53 di Régional 2 (647), cioè tutte le 13 leghe regionali fino al settimo livello, stagione 2026/27, dalle classifiche in corso su coupdeprojo.fr. La Francia ha 1.178 club, tutti veri; tolti i cinque livelli inventati (dal Régional 3 al Départemental 4).
- **Nomi:** le fonti danno i nomi in forma federale abbreviata («MOULINS YZEURE 03»); sono stati riscritti per esteso con Wikipedia (turni preliminari di Coppa di Francia, pagine delle leghe) e a mano. Qualche nome minore può essere impreciso; di FCVI (Régional 2, Borgogna-Franca Contea) non si è trovato il nome intero.
- **National 2 ricontrollato:** l'elenco della FFF era uscito mescolato (116 club, uno doppio, due sigle). Ora sono 8 gironi da 14 giusti, con Les Sables VF. L'Union Foot Touraine, ripescata in National 1 come diciassettesima, resta nel girone H per avere gironi pari.
- **Seconde squadre:** 201, legate alla prima col codice federale del club. «2» e «3» contano come riserve in `stuck`.
- **Regioni chiuse:** come in Spagna, ma una regione può avere più gironi: `quota` divide tra loro le retrocesse in più o in meno. In 20 stagioni simulate nessun club esce dalla sua lega e il Régional 1 resta sempre della misura giusta; il Régional 2, ultimo livello, oscilla di qualche squadra (la Corsica fino a tre).
- **Per tutti i paesi** (`last`, `fall` in `fxPromote`): se la prima squadra retrocede nella categoria della seconda, è la seconda a scendere; e la seconda non sale dove la prima sta scendendo. Resta possibile solo nell'ultimo livello, dove sotto non c'è niente.
- **Peso:** +646 club, circa il 5% di tempo in più a settimana e 370 KB in più di salvataggio.
- **Fin dove:** il Régional 3 (113 gironi) è disponibile nella stessa fonte, ma con nomi troncati da sistemare uno a uno.

## V.0.130.0 — il Portogallo vero

- **Dati:** 846 club nei distretti delle 22 associazioni; il Portogallo ha 958 club, tutti veri, fino all'ottavo livello. Fonte: l'elenco dei club di Wikipedia in portoghese (club, località, serie). Tolti i tre livelli inventati.
- **Stagione:** i quattro livelli nazionali sono del 2026/27. L'elenco dei distretti si dichiara 2026/27 ma in gran parte è fermo al 2024/25: chi oggi gioca nei campionati nazionali è stato tolto dai distretti, chi ne è sceso ci è tornato. Il centro risultati della federazione (`resultados.fpf.pt`), che ha i gironi aggiornati, respinge le letture automatiche: da rifare quando ci sarà una fonte leggibile (basta alzare `rv`).
- **Zone:** 20, una per associazione, con le tre delle Azzorre insieme (come nel vero Campeonato de Futebol dos Açores). Livelli diversi: Porto ne ha quattro, Lisbona, Braga e Aveiro tre, cinque zone uno solo. I campionati unici di Lisbona, Porto e Vila Real sono divisi in due serie; quelli di Guarda (tre serie piccole) e Viana do Castelo sono ricomposti in due.
- **Passaggi:** cinque retrocesse per serie del Campeonato de Portugal, venti promosse dai distretti (sono venti anche nel 2026/27).
- **Omonimi:** i nomi brevi uguali al paese o ripetuti portano la sigla («GD Cavez», «FC Roriz (Viseu)»). Corretti cinque comuni dei livelli nazionali.
- **Prove:** in 20 stagioni nessun club esce dalla sua associazione; i gironi distrettuali oscillano di una o due squadre.

## V.0.131.0 — l'Olanda vera

- **Dati:** 2.070 club dilettanti dalla Vierde Divisie alla Vijfde Klasse, il decimo e ultimo livello: l'Olanda ha 2.162 club, tutti veri, in 165 gironi. Tolti i livelli inventati. Fonte: Wikipedia in olandese (stagione della Vierde Divisie, riquadri per distretto, circa 2.080 pagine dei club lette a blocchi con l'esportazione).
- **Stagione:** Vierde Divisie, Eerste Klasse e il sabato di West I sono del 2026/27. Gli altri riquadri sono del 2025/26, corretti con la classe 2026/27 scritta nelle pagine dei club: 271 aggiornati così, circa 1.400 restano al 2025/26. Chi ha cambiato categoria va nel girone più vicino con un posto libero. `hollandsevelden.nl` ha tutti i gironi 2026/27, ma il server respinge le letture automatiche.
- **Gironi:** i nomi sono quelli veri del distretto («Oost G (za)»): za e zo sono i vecchi campionati del sabato e della domenica. Dal 2026/27 seconda e terza classe sono miste: qui restano distinti.
- **Colori veri** per quasi tutti i club dilettanti, presi dalle schede.
- **Nessuna zona chiusa:** come in Inghilterra, promosse e retrocesse vanno nel girone più vicino.
- **Prestazioni:** i club veri dei livelli bassi esteri avevano perso il segno «solo risultati» (`gen`) e, senza una scelta dei campionati, ricevevano la rosa: 302.000 giocatori. Ora `lgMode` tratta i livelli `rv` come i `gen`: rosa solo se il paese è «tutto giocato» (chi ce l'ha già la tiene). `dbByOvr` ordina il mercato settimanale a secchielli. Nella prova da calciatore: 126.000 giocatori e circa 200 ms a settimana invece di 600.
- **Mancano:** il comune di una ventina di club (risultano dei «Paesi Bassi»).

## V.0.132.0 — il Belgio vero

- **Dati:** 1.751 squadre dalla prima alla quarta provinciale, il nono e ultimo livello: il Belgio ha 1.927 club, tutti veri, in 132 gironi. Tolti i livelli inventati. I livelli nazionali erano già veri.
- **Stagione:** Fiandre tutte 2026/27, quarta provinciale compresa (vbal4.be, Voetbalexpress, elenco ufficiale del Brabante fiammingo). In Vallonia è del 2026/27 la prima provinciale (Voetbalexpress); dalla seconda in giù l'ultimo elenco completo leggibile è del 2021/22 (Walfoot), corretto con chi oggi gioca più in alto. Per questo lì alcuni gironi hanno 10-13 squadre. Lussemburgo e Brabante vallone si fermano alla terza.
- **Nomi:** gli elenchi fiamminghi usano sigle («Out-Hoegaarden»): nome intero e comune vengono da Wikipedia in olandese o da una tabella fatta a mano. Colori veri per circa 360 squadre.
- **Seconde squadre:** nelle province ci sono 509 squadre B, di solito in un campionato più basso della prima. Anche le riserve nei livelli nazionali (Club NXT, SL16, Jong Genk…) sono «B» del loro club e non lo raggiungono; nelle partite già iniziate cambiano nome (`ren`).
- **Ali e province** (`fxPromote`): dalla Division 1 in giù fiamminghi (`fam: 'VV'`) e valloni (`'FF'`) hanno promozioni e retrocessioni separate; sotto, ogni provincia è chiusa (`zona`). Chi scende dalla Division 3 torna nella sua provincia (`casa`).
- **Misura dei gironi:** ogni zona (o ala) conta a ogni passaggio quante squadre ha in più o in meno e corregge le retrocessioni. Prima si guardava solo il primo livello regionale, e uno squilibrio nato più in basso restava per sempre. Vale anche per Spagna, Francia e Portogallo.

## V.0.133.0 — la Turchia vera

- **Dati:** 150 club della Profesyonelliğe Geçiş Ligi (dal 2026/27 il nuovo nome della Bölgesel Amatör Lig, quinto livello, 12 gironi) e 1.045 del massimo campionato di 76 province (Süper Amatör Lig, 94 gironi). La Turchia ha 1.323 club, tutti veri, in sei livelli. Tolti i livelli inventati.
- **Fonte:** Amatör Gündem (amatorgundem.com), stagione 2026/27: le condizioni permettono la copia citando la fonte. Amatör Skor ha anche la 1. Amatör di una trentina di province, ma chiede il permesso per ripubblicare i dati in blocco: non è stato usato. Colori veri di circa 125 club da Wikipedia in turco.
- **Mancano** i campionati di Ağrı, Erzincan, Erzurum, Niğde e Van: nessun elenco leggibile. I loro club nei livelli più alti scendono nella provincia vicina. Mancano anche 1. e 2. Amatör (settimo e ottavo livello).
- **Gironi:** le province con meno di otto squadre giocano con la vicina (Çorum-Amasya, Elazığ-Tunceli, Kırıkkale-Kırşehir…); i gironcini da 4-7 squadre della stessa provincia sono uniti.
- **Promozioni:** quattro retrocesse per girone dalla Profesyonelliğe Geçiş Ligi, rimpiazzate dalle migliori prime delle province; sei promosse in 3. Lig. Ogni provincia è chiusa (`zona`).
- **Gironi pari** (`fxPromote`): nell'ultimo livello delle zone chiuse, se un girone ha almeno due squadre in più di un altro della stessa zona, gliene passa una. Vale anche per Spagna, Francia, Portogallo e Belgio.

## V.0.134.0 — la Svizzera vera

- **Dati:** 1. Liga Classic (48 squadre), 2. Liga interregional (70) e le 13 associazioni regionali dalla 2. alla 5. Liga (2.067 squadre in 181 gironi), stagione 2026/27. La Svizzera ha 2.225 squadre, tutte vere, in nove livelli. Tolti i livelli inventati.
- **Fonte:** Footstats (footstats.ch), sito indipendente dalla federazione: robots.txt permette la lettura; presi solo i nomi delle squadre e la composizione dei gironi. I siti della federazione (football.ch, matchcenter, associazioni regionali) hanno una verifica anti-automazione e non sono stati usati. Quarto e quinto livello confrontati con Wikipedia in inglese; colori da Wikipedia dove ci sono.
- **Due fasi:** dove il campionato è diviso in autunno e primavera (4. Liga di Argovia, 5. Liga di quattro associazioni) valgono i gironi della prima fase.
- **Squadre dello stesso club:** in ogni associazione quella nella categoria più alta è la prima, le altre sono «II», «III», «4»… I club delle prime due serie hanno B, C, D con il nome di gioco (`sig` nel JSON).
- **Zone:** ogni associazione è chiusa (`zona`); tre retrocesse per girone dalla 2. Liga interregional, due dalla 1. Liga Classic e dalla Promotion League. Comprende i club del Liechtenstein, Büsingen (Germania) e Campione d'Italia.

## V.0.135.0 — la grafica rifatta

- **Copertina:** `img/copertina.webp` (110 KB), disegnata con GPverse Graphics Service. È lo sfondo di `.screen.cover` in `showTitle()`; sul PC riempie lo schermo, sul telefono in verticale occupa la parte bassa. È in `FILES` di `sw.js` e `tools/build_artifact.py` la mette dentro al file unico.
- **Volti** (`js/volto.js`): `faceBody` disegna testa, mandibola, occhi, naso, bocca, barba e circa venti acconciature. Il generatore `r` decide carnagione e capelli come nella V.0.94.0, `r2` i lineamenti nuovi. I vestiti (`fClothes`): maglia del club per chi gioca (`kit`), tuta o giacca per chi allena e dirige (`wear`), maglioni per amici e parenti. Memoria di 400 volti (`FACE_CACHE`).
- **Maglie** (`js/ui.js`): `kitBody` è la sagoma unica di fronte e retro; `kitInk` sceglie numero e scritte leggibili. Disegni e colori di `clubKits` non cambiano.
- **Stemmi** (`js/ui.js`): simboli a due toni, su un tondo pieno quando sotto ci sono strisce o quarti; cornice d'oro in A e B, d'argento in C e D, semplice nei dilettanti (cambia con la categoria).
- **Pulsanti** (`css/style.css`, blocco «pulsanti»): secondario, `.pri`, `.ok`, `.danger`/`.no`, `.ghost`, `.has-cost`; 44 px sul telefono.

## V.0.136.0 — l'Austria vera

- **Dati:** le nove federazioni regionali dal quarto livello all'ultimo, stagione 2026/27: 1.894 squadre in 139 gironi. Con le prime tre serie l'Austria ha 1.985 squadre, tutte vere. Tolti i livelli inventati. Ogni regione ha la sua profondità: Vienna, Burgenland e Carinzia fino al settimo livello, Vorarlberg fino all'undicesimo, le altre fino all'ottavo.
- **Fonti:** documenti ufficiali 2026/27 delle federazioni di Bassa Austria (NÖFV), Alta Austria (OÖFV), Stiria (StFV), Vorarlberg (VFV) e Vienna (WFV); Wikipedia in tedesco per il Salisburghese; sport-fan.at per la Carinzia; BVZ per il Burgenland; colori da Wikipedia dove ci sono (pochi: il sito limita le richieste). I siti che vietano o bloccano le letture automatiche (ligaportal.at, le pagine dei campionati di oefb.at, noen.at, fan.at) non sono stati usati.
- **Tirolo:** la riforma 2026/27 ha rifatto tutti i livelli. Regionalliga, Tiroler Liga e 1. Gebietsliga West sono quelle vere; gli altri gironi dal quinto all'ottavo livello sono ricostruiti dalla trasposizione ufficiale della federazione, corretta con le cronache dell'autunno: qualche squadra può stare nel girone sbagliato. Nella 1. Klasse Nord del Burgenland potrebbe mancare una squadra (13).
- **Nomi:** in Bassa Austria, Alta Austria e Stiria i documenti riportano spesso solo il paese («Kilb»): resta così, senza inventare sigle. Tolti gli sponsor; le squadre dello stesso club sono «1b», «1c» («II», «III» in Bassa Austria e Stiria).
- **Zone:** ogni regione è chiusa; nella Regionalliga i quattro raggruppamenti (`fam`: Ost, Nord, West e Süd diviso in Stiria e Carinzia) scambiano squadre solo con le proprie regioni. `fxPromote`: i gironi si pareggiano nell'ultimo livello di ogni zona, non più solo nell'ultimo del paese.

## V.0.137.0 — i volti veri

- **Ritratti:** 47 persone inventate (34 uomini, 13 donne) disegnate da GPverse Graphics Service, ognuna a quattro età (circa 6, 20, 38 e 68 anni). File `img/volti/pNN.webp`, circa 10 KB l'uno, caricati solo quando si vedono. Il file unico li ha dentro (`FACE_DATA`).
- **Chi ha quale volto** (`fWho`): giocatori e allenatori dal nome e dalla provenienza; tu, famiglia, amici e amore hanno un volto segnato in `S.volti`, senza doppioni finché ce ne sono. `F_ALBUM` elenca le persone: solo aggiunte in coda.
- **Vestiti** (`fClothes`): stanno sotto la foto; la maglietta originale è diventata un'ombra trasparente (`tools/build_volti.py`).
- **Età:** gli amici hanno `eta` + anni di conoscenza (`affAge`); prima si contavano solo gli anni di conoscenza.
- **Limiti:** tra migliaia di giocatori i volti si ripetono; poche persone per Africa e Asia orientale; gli anziani dalla pelle scura (tranne il 31) usano il ritratto di mezza età perché il disegno era troppo chiaro.
- **Allenamento:** `SEL.calMese` al posto di `SEL.cm`, usato anche dal Mercato.

## V.0.138.0 — la Grecia vera

- **Dati:** i campionati delle federazioni locali (EPS) dal quarto livello all'ultimo: 1.960 squadre in 179 gironi e 54 zone (le 53 federazioni, con Lemno separata da Lesbo). Con le prime tre serie la Grecia ha 2.103 squadre, tutte vere. Tolti i livelli inventati. Ogni zona ha la sua profondità: Salonicco quattro livelli, le più piccole (Arta, Tesprozia, Grevena, Evritania, Lemno, Cicladi) uno solo.
- **Stagione:** 2026/27 per Atene, Salonicco, Acaia, Calcidica, Cefalonia-Itaca, Evros, Ftiotide, Candia, Karditsa, Kilkis, Pella, Tracia e Xanthi. Le altre sono 2025/26, senza le squadre oggi in Gamma Ethniki e con le retrocesse dalla Gamma: da aggiornare.
- **Ricostruito:** la divisione nei due gironi della Beta di Pella e della Alfa di Kilkis (le squadre sono quelle vere); le Cicladi, che giocano in tre gironi geografici, qui ne hanno uno solo.
- **Fonti:** Wikipedia in greco (campionati 2025/26 e 2026/27, elenchi delle società), giornali locali per il 2026/27 (elenco in `data/leagues/GRE.json`). I siti che vietano o bloccano le letture automatiche (rostera.gr e diversi siti delle federazioni) non sono stati usati.
- **Nomi:** traslitterati dal greco, con il paese al nominativo («Thyella Katsikas», «A.O. Aristeino»). Per circa un club su quattro la posizione usata per i viaggi è quella del capoluogo. Mancano i colori.
- **Promozioni:** `fxPromote`, dal livello a zone chiuse a quello nazionale: a parità di piazzamento salgono prima le zone con squadre in più e per ultime quelle che ne hanno in meno. Prima una federazione piccola poteva svuotarsi (Samo da 5 a 2 squadre in vent'anni); ora lo scarto è al massimo di tre squadre. Vale per tutti i paesi a zone chiuse.

## V.0.139.0 — la Repubblica Ceca, terza e quarta serie

- **Dati:** ČFL (due gironi da 16), MSFL (18) e Divize A-F, stagione 2026/27, da Wikipedia in ceco: 145 squadre. La Divize A ne ha 15: il České Budějovice B si è ritirato. Tolti gli sponsor dai nomi. Mancano i colori.
- **Dalla quinta serie in giù i club restano inventati.** `fotbal.cz` blocca le letture automatiche; `fotbalunas.cz`, che ha le classifiche di tutto il paese, vieta l'uso dei contenuti senza consenso: va chiesto il permesso a KPK sport prima di raccoglierli.
- **Struttura:** due zone chiuse, Boemia (`C`) e Moravia (`M`), nei livelli 3 e 4; sopra la seconda serie, comune (`zona: ''`), sotto i livelli generati, comuni anche loro. `fxPromote` fa i conti di zona solo tra gironi della stessa zona. I gironi generati cechi hanno anche la posizione (`at`), così chi sale va in un girone vicino.

## V.0.139.1 — la partita che non si apriva, errori parlanti

- **Il blocco:** «Continua» aspettava l'archivio del browser (IndexedDB) senza limite: se il telefono non risponde restava la schermata iniziale. Ora `idbOpen` ritenta quattro volte in dieci secondi, `idbTry` riapre il collegamento caduto, `openLocal` dice sempre com'è andata (`openFail`: Riprova, Esporta). Se la partita non si legge non viene sostituita da una nuova senza chiederlo.
- **Errori parlanti** (`js/errori.js`, primo script): codice `NV-versione-numero-file.riga`. 1xx connessione, 2xx dispositivo, 3xx salvataggio, 4xx programma. Elenco degli ultimi 20 sul dispositivo, senza nomi. 203 = l'app è morta mentre era aperta (memoria), con la fase in cui era. `node tools/errore.js CODICE` mostra la riga del programma di quella versione. Il modulo è autonomo: nelle altre app GPverse si copia e si cambia `GP_ERR_APP`.
- **Aggiornamenti:** il service worker chiede sempre la versione nuova di pagina e programma, così non si mescolano file di due versioni.

## V.0.139.2 — il 1° luglio che bloccava il telefono

- **Il blocco:** settimana 43 → 44, `dbFill` crea le rose dei club «giocati» che non ce l'hanno. Con «Tutto giocato» e i club veri di tutti i paesi si passava da 430.000 a 627.000 giocatori in un colpo.
- **Tetto** (`LG_DEEP`, `lgDeep` in `js/db.js`): rose complete fino al terzo livello all'estero e alla Prima Categoria in Italia; più in basso solo il girone della tua squadra (`lgWake`). Al massimo circa 5.000 club e 150.000 giocatori.
- **Partite già iniziate:** `dbSlim` (da `bootGame`) toglie le rose oltre il tetto quando i club con la rosa sono più di 6.500; restano le tue persone, il tuo girone e chi è in prestito.
- **Più veloce:** l'indice dei vivai non si rifà per ogni squadra femminile (`ytIxAdd`); i calendari si sorteggiano con un giro solo sui club.
- **«Ferma»** prende il tocco appena si appoggia il dito e lo mostra; un respiro di 30 ms fra le settimane. Avviso nelle settimane pesanti (`weekHeavy`). Codice 205 se una settimana supera i 20 secondi, e la fase nel 203.

## V.0.139.3 — salvataggio a pezzi

- **Perché:** codice 203 dal telefono di Paolo, «fase gioco». Poteva essere la coda del blocco della 0.139.1 (il segno non diceva la versione) o la memoria: a ogni salvataggio tutta la partita diventava un testo di 50 MB, copiato più volte.
- **Archivio:** sotto la chiave c'è un indice `{ v: 2, n, slot, keys }`, i pezzi in `chiave#slot+numero` (`idbPutParts`, `idbRead`). `S` in un'unica operazione (`sParts`, `sJoin`); l'anagrafe in due scomparti a/b (`dbSaveCalm`, `dbSaveNow`): quello buono si lascia solo quando l'altro è completo. I salvataggi vecchi (un testo solo) si leggono ancora e si convertono al primo salvataggio.
- **Misura** (stessa partita riaperta): memoria aggiunta dal salvataggio da 155 a 60 MB, picco della pagina da circa 460 a 380 MB.
- **Avanti veloce:** `avSave` ogni 8 settimane e prima di quelle pesanti, aspettando la fine.
- **Errori:** il segno di vita porta la versione (`fase@versione`) e c'è la fase «salvataggio».

## V.0.139.4 — il 1° luglio a bocconi

- **Codice di Paolo:** `NV-0.139.3-203`, «settimana 2029:44 fine stagione». `dbSeasonEnd` era un blocco unico: oltre 700 MB usati e buttati senza mai lasciare il comando al browser, 11 secondi a velocità da telefono.
- **Funzioni a bocconi:** `dbSeasonEndG`, `ytSeasonEnd`, `dbFillG`, `dbMarketG`, `julyG` sono `function*`; `genSlow` lavora al massimo 40 ms di fila, `genAll` tutto insieme (prove e chiamate dirette). Chi avvolge `ytSeasonEnd` deve usare `function*` e `yield*`.
- **Settimana pesante** (`weekGoA`, da fine campionato ad agosto): prima il lavoro del 1° luglio, poi la settimana, poi il mercato (`DB_LATER`). Finché `WK_BUSY` è vero non si salva niente.
- **Misura** (partita a giugno 2030): blocco più lungo del 1° luglio da oltre 2 secondi a 0,25 sul computer.
- **Errori:** le fasi sono più precise (premi, storico, crescita, vivai, mercato…) e il codice riporta limite di memoria del browser e memoria del dispositivo (non più quella usata: Chrome la arrotonda, il «16 MB» non diceva niente).

## V.0.139.5 — le panchine

- **Codice di Paolo:** `NV-0.139.4-203`, fase «panchine», telefono da 8 GB: non era memoria ma tempo. `coachOfClub` riscorreva tutti i 30.000 allenatori per ogni squadra senza mister, `dbHireCoach` confrontava tutti gli allenatori liberi a ogni assunzione: con 13.000 squadre scoperte o 13.000 liberi (carriere passate per tanti aggiornamenti) 27-42 secondi sul computer, minuti sul telefono.
- **Ora:** `CO_ALL` (indice rifatto una volta e poi creduto nei giri su tutte le società), allenatori liberi divisi per paese (`fcBy`) e al massimo 60 tentativi a caso (`fcTake`). Stesse partite: meno di 2 secondi.
- **Lezione per le prove:** le partite nate oggi sono troppo pulite; per i blocchi si provano anche partite con dati mancanti o in eccesso.

## V.0.140.0 — la stessa carriera su tutti i dispositivi

- **Dove:** `js/sincro.js`, file di sola interfaccia (`SY`, funzioni `sy*`). Riusa elenco e comandi del cloud di `js/ui.js` (V.0.32.0), che resta com'è dentro Claude: `cloudSave`, `cloudLoad`, `cloudIndex`, `cloudDelete`, `cloudNewer`, `cloudWait` rispondono con GitHub quando `SY.on`.
- **Archivio:** un repository **privato** del giocatore (se è pubblico si rifiuta). `chiave.json` = sale e prova della password. Per ogni carriera un ramo `carriera-<impronta>` con **un solo commit** senza genitori, spostato a ogni invio: il messaggio è la scheda criptata (così l'elenco costa una chiamata per carriera), `ora/NNN` i pezzi da 2 MB, `prima/` la copia precedente (stesso albero di prima, senza rimandarla). Le copie più vecchie restano senza nome e le toglie GitHub con i suoi tempi.
- **Segreti:** chiave d'accesso GitHub limitata a quel repository («Contents: Read and write») e password si scrivono nel gioco. In IndexedDB (`sync`) restano la chiave d'accesso e la chiave derivata (PBKDF2-SHA256, 600.000 giri → AES-GCM 256), non esportabile; la password non si conserva. Mai in `S`, negli errori o in `localStorage`.
- **Chi è più avanti:** per ogni carriera il dispositivo segna da quale copia è partito (`id`, `at`, impronta `h` in `gpverse_gpcalcio_sync`), quindi non dipende dagli orologi. `syState`: ok, manda, altrove, due, tolta, no. Con «due» non si sovrascrive mai da soli: si sceglie. Prima di spostare il ramo si ricontrolla che nessuno abbia inviato (107). Se la partita è uguale all'ultimo invio non si rimanda.
- **Senza bloccare:** `syPezzi`/`syFoto` trasformano la partita in testo un pezzo per volta (come V.0.139.3); se intanto si tocca qualcosa o passa una settimana si ricomincia, così non parte mai una carriera a metà.
- **Quando:** Salva, Esci (in sottofondo, sulla partita fotografata in quel momento), ogni 10 minuti di gioco e quando si lascia l'app. Scelta: solo Wi-Fi (di partenza; il telefono che non sa dire la rete non invia da solo), sempre, mai. All'apertura e tornando sull'app si controlla e si propone.
- **Errori:** 104 chiave rifiutata, 105 permessi o repository, 106 password, 107 invio contemporaneo.
- **Service worker:** teneva in cache anche le risposte degli altri siti: ora solo i file del gioco.
- **Prova:** tre dispositivi in Playwright con un GitHub finto in memoria (chiave sbagliata, conflitti, rete assente, invio contemporaneo, eliminazione). Con GitHub vero la prova è di Paolo: dalla sessione le scritture non sono permesse.

## V.0.141.0 — amori da ragazzi, amicizie che cambiano, eventi su misura

- **Le storie da ragazzi (`js/ragazzi.js`).** Prima la cotta era un vicolo cieco: un gelato, un cinema e a 17 anni spariva. Adesso `v.cotta = { n, g, eta, at, v, st, tp, cd, met, dist, am0 }`: ci si vede (`st 1`), si sta insieme (`st 2`), con dodici momenti (`rg_*`: stare insieme, il primo bacio, i genitori, la gelosia, la partita, San Valentino, il tempo che manca, le liti, l'estate, la distanza…) e le azioni nella pagina Vita. Solo fra coetanei, dai 13 ai 17 anni. Una storia finisce con una probabilità che dipende da come va; quando tutti e due hanno 18 anni diventa `v.partner`, con la sua storia (`rg: 1`). Le cotte dei salvataggi di prima si completano da sole (`rgC`).
- **Le amicizie che diventano amore.** Prima solo dai 18 anni, con un'attrazione che cresceva quasi soltanto con «Un'uscita a due». Adesso cresce ogni volta che ci si vede, può nascere in un'amicizia stretta dove non c'era, e a volte è l'altra persona a dichiararsi (`rg_dich`). In tutte le modalità; fra ragazzi porta in `v.cotta`, da adulti in `v.partner`. Fra i nuovi amici ci sono più ragazze.
- **Eventi pesati (`js/pesi.js`).** `evPeso(e, c)`: contano di più le situazioni del proprio ruolo e della propria età, di meno quelle già viste; `EV_AGE` dà l'età giusta a quelle che non l'avevano. 28 situazioni nuove: 21 per ruolo (portiere, difensore, centrocampista, attaccante) e 7 per età, dal motorino alla mattina dopo la partita a 35 anni.
- **Testi da minorenne.** Il compleanno dell'amico lontano a 15 anni proponeva «Prendo la macchina»: sotto i 18 anni si viaggia con i genitori o in treno, nelle giovanili non ci sono multe, la sera c'è il coprifuoco, il procuratore parla con i genitori. Accordi al femminile per le amiche.
- **La Rappresentativa ha un nome.** È quella della regione dove si è tesserati (il comitato della società), non quella di nascita, e il messaggio lo spiega se sono diverse. Prende i ragazzi dei dilettanti: chi è nel vivaio di un club professionistico o all'estero non viene convocato. Trentino e Alto Adige sono separati. Se si cambia regione fra il raduno e il torneo si perde il posto; non si gioca più contro la propria regione.

## V.0.142.0 — le origini

- **Alla creazione (`js/origini.js`), in ogni modalità.** Paese e città dove si vive (Italia o uno dei 27 paesi con i campionati nel gioco), paese e luogo di nascita, nazionalità e seconda nazionalità (le 100 circa di `NT`). `p.naz`, `p.naz2` sono codici, `p.casaN` il paese dove si cresce (null = Italia), `p.luogoN` quello di nascita. Nome e cognome proposti seguono il paese finché non li si tocca; cambiare tipo di partita non cancella più quello che si è scritto.
- **Dove sono le città estere (`js/citta.js`, generato da `tools/build_citta.py`).** Le società estere non hanno coordinate: `orPos` le prende dalla tabella o dal centro del girone (`at`), nella scala dell'Italia; `orKm` dà i chilometri. Casa, trasferte in famiglia, lavoro «vicino a casa» usano le distanze vere anche fuori dall'Italia; cambiare paese vale sempre almeno 150 km.
- **Il contesto.** Dentro `orCtx(paese, funzione)` le funzioni `itc`, `ytc` e `cityDist` parlano di quel paese: provini, tornei, conferme, offerte e campionati giovanili sono gli stessi ovunque si cresca. Fuori dal contesto non cambia niente. Categorie dei piccoli con i nomi del posto (`OR_BASE`), campionati di zona fino a 14 anni e per i dilettanti. Le squadre B estere non hanno vivaio (`orSeconda`).
- **La Nazionale del passaporto.** `orNaz()` al posto dell'Italia fissa: giovanili (`nazWeek`), maggiore (`ntUserPlays`), calcio a 5 e beach. Con due passaporti l'altra federazione può farsi viva (`or_fed`) e si può scegliere dalla carta «Nazionale» in Carriera; dalla prima presenza con la maggiore la scelta è definitiva. Il livello richiesto dipende dalla forza della nazionale.
- **Passaporti e trasferimenti (calciatore), `orVieto`.** Minorenni: fra due paesi solo dai 16 anni, dentro l'Unione Europea e con un passaporto comunitario. Extracomunitari: in Italia posti contati in Serie A, chiuse B e C per chi arriva dall'estero; quote diverse negli altri paesi; in Inghilterra e Scozia permesso di lavoro (livello alto o presenze in Nazionale). Chi è cresciuto in un paese, o ci abita da due anni, lì è libero.
- **Cittadinanza (`or_citt`), tutte le modalità.** Dopo gli anni di residenza del paese (`OR_ANNI`), o a 18 anni per chi ci è cresciuto, si può chiedere il secondo passaporto.
- **Famiglia e vita.** Genitori, fratelli e amici hanno i nomi del loro paese; con due nazionalità la mamma viene dalla seconda. Ambientarsi vale fuori dai paesi propri, Italia compresa; con la stessa lingua si parte più avanti.
- **Allenatore, dirigente, presidente, procuratore.** Panchine, scrivanie e società in vendita soprattutto nel paese di casa (circa sette su dieci).
- **Carriere già iniziate.** La nazionalità scritta a mano diventa un paese (`orMigra`); se non era italiana resta anche il passaporto italiano, e chi giocava per l'Italia continua.
- Corretto: «girone undefined» nel messaggio di inizio stagione dei campionati esteri.

## V.0.143.0 — il peso dei campionati

- **La forza (`js/forza.js`).** Ogni livello di ogni paese sta sulla stessa scala delle squadre: `wlOf(club)` è a metà fra la base del campionato e la media di chi ci gioca oggi (si ricalcola ogni tre mesi). `wlNum` la dà da 1 a 100 (Premier 100, Serie A 93, Serie B 80, Serie C 68), `wlLike` la traduce («vale la Serie B», «fra Serie B e Serie C»), `wlTier`/`wlAt` prendono un valore fra due categorie.
- **Offerte dall'estero (`wlOffer`, chiamata da `fxOffers`).** Prima una società a caso nel mondo, anche una regionale svizzera per un dilettante di Promozione. Adesso estrazione pesata (`wlW`): prime divisioni, poi seconde; di più i paesi del proprio passaporto o della stessa lingua; i dilettanti solo vicino a casa. Chi trova poco spazio o gioca male (`wlFatica`) riceve lo stesso proposte, soprattutto da prime e seconde divisioni di paesi più piccoli. Se un tesseramento è vietato (`orVieto`) si cerca un'altra società.
- **Chi ti osserva e chi sente il procuratore:** stessa pesatura (prima gli osservatori erano sempre delle stesse dodici società).
- **Mercato delle altre squadre.** L'obiettivo di rosa dei club esteri usa la forza vera del campionato, non la categoria italiana più vicina; fra paesi diversi si compra tanto più quanto il campionato è forte (`wlNo`); chi è molto sotto il livello della sua squadra può scendere.
- **I campionati esteri non crescono più da soli.** Guadagnavano circa un punto a stagione: adesso si riallineano come le categorie italiane (con più calma, per le partite già iniziate).
- **Panchine, scrivanie, agenzia.** Il prestigio di un club estero segue la sua forza; nelle prime divisioni più piccole serve un po' meno nome (`wlDoor`). Il mandato del procuratore «estero» trova davvero posti all'estero per allenatori e dirigenti.
- **Gol e presenze.** Le righe dello storico ricordano la forza del campionato (`fz`); la carta «Quanto valgono i tuoi numeri» in Carriera li traduce in Serie A. Contano per la reputazione e per i punti da ex calciatore e da allenatore nelle graduatorie.
- **Scarpa d'Oro** (2 punti a gol nei cinque campionati europei più forti, 1,5 negli altri), nelle notizie di fine stagione e nell'albo d'oro.
- **Dove si vede:** «La forza dei campionati» nella pagina Campionati, e una riga in ogni offerta.

## V.0.144.0 — i legami che restano, la casa e i soldi dei ragazzi

Dieci errori segnalati da Paolo giocando. File nuovo: `js/legami.js` (dopo `ragazzi.js`).

- **Mandato e zona nelle giovanili** (`agYouthZone`, `agYouthPool` in `js/requests.js`): prima, da giovane, «estero» diventava «tutta Italia». Ora valgono zona e paesi scelti, con le regole di `orVieto` (prima dei 18 anni solo Unione Europea, dai 16). Da maggiorenne nelle giovanili si alternano ricerca di un vivaio e di una prima squadra. «Sei minorenne» solo sotto i 18.
- **Statistiche** (`ssSnap`, `ssAgg`, `ssSplit` in `js/engine.js`): il passaggio in prima squadra nella stessa società chiude la riga delle giovanili; chi è aggregato ha due righe. Una stagione già chiusa e unita non si può dividere: i numeri separati non erano salvati.
- **Ex** (`v.ex`): `v` rapporto, `dur` durata, `conv`, `sp`, `why`, `tp` ricordi. `lgSync()` li completa quando una storia finisce (partendo da `v.paX`, la foto della storia in corso) e, se si torna insieme, riprende la storia.
- **Figli**: `f.con` è il nome dell'altro genitore, `f.sta` dove vive dopo una separazione (`alt`, `ex`, `me`); `lgOurs(pa)` dà i figli avuti con quella persona, `lgConTe(f)` dice se vive con te. Con `ex` si paga un contributo (`lgMant`). Una gravidanza continua anche se ci si lascia (`v.att.con`). Un partner nuovo conosce i figli con `lg_conosce` (`pa.kk`).
- **Casa**: `lgCasa()` dà `miei`, `conv` (convitto), `pa`, `solo`. La famiglia di casa (`agNucleo`) sono conviventi, coniugi e figli, non chi ha la sua casa.
- **Entrate dei ragazzi**: `lgPaghetta` (14-20 anni), `lgRimborso` (dai 16, società professionistiche), lavoro estivo `v.est`.
- **Storie fra adulti**: `lg_notte`, `lg_tenta`, `lg_colpa`, `lg_scop`, `lg_luilei`. Solo se tutti hanno almeno 18 anni, in ogni modalità, testi sobri.
- **Partite iniziate**: `S.mig1440` → `lgMigra()` deduce di chi sono i figli dalle date e segna gli amici che sono ex.

## V.0.145.0 — ventinove paesi piccoli e il calendario della vita

- **Paesi nuovi** (`nw: 1` in `data/leagues/*.json` e in `js/wdata.js`): Irlanda, Irlanda del Nord, Galles, Slovacchia, Slovenia, Ungheria, Bulgaria, Albania, Kosovo, Macedonia del Nord, Montenegro, Bosnia ed Erzegovina, Cipro, Malta, Lussemburgo, Islanda, Finlandia, Estonia, Lettonia, Lituania, Georgia, Armenia, Azerbaigian, Kazakistan, Israele, Fær Øer, Andorra, Gibilterra, San Marino. Prima divisione per tutti; anche la seconda per IRL NIR SVK HUN BUL ALB MKD MLT LUX ISL FIN EST LVA ISR (dati da Wikipedia, stagioni 2025/26 e 2026).
- **Dove stanno**: in fondo a `FXL` (terzo giro), così l'indice dei gironi dei salvataggi non cambia. Senza una scelta in `S.lg` sono «solo risultati» (`lgMode`). Nomi, cognomi, testate, bandiere, coordinate e nomi femminili in `wnames.js`, `people.js`, `citta.js`, `origini.js`.
- **Partite iniziate**: `fxNew()` (`js/abroad.js`, prima di `fxRealize`) crea i club; i campionati partono dalla stagione dopo. `S.mig1450` corregge nomi e città con «(plays in…)», «(displaced…)», «Brussels (…)».
- **Coppe europee** (`euroBuild`, `fxEuroSmall`): chi non entra in una coppa piena scende in quella dopo; i posti liberi di Europa League e Conference vanno ai campioni dei paesi piccoli, dal più forte, poi alle seconde.
- **Peso nelle offerte**: nei paesi `nw` si pesca meno (`wlW` × 0,35), salvo che siano paesi tuoi.
- **Il calendario della vita**: i ricordi (`tp`) portano anche la settimana `w`; `vtQuando(s, w)` scrive mese e anno, `vtFine(x)` la fine di una storia. Dei ricordi vecchi si sa solo la stagione: si legge «fra il 2025 e il 2026». Il calendario delle stagioni resta per il calcio.
- **Da raccogliere**: ~~seconde divisioni di WAL SLO KOS MNE BIH CYP LTU GEO ARM AZE KAZ FRO e quella completa di AND~~ (V.0.147.0); i livelli sotto; i colori di molti club.

## V.0.146.0 — Le persone hanno un nome

Dalle note di Paolo: Elisa, la compagna, e Elisa Pellegrini, l'amica di sempre, erano due persone; partner ed ex senza foto, cognome e scheda; in Posta notizie di «personaggi senza nome» o di chi non poteva mandarle.

- **Una persona sola** (`js/persone.js`): `pnSync()` unisce chi ami e l'amico con lo stesso nome e sesso (se le età sono compatibili). Restano cognome, volto, età e ricordi dell'amica; se la storia finisce torna fra gli amici, o fra chi hai perso di vista, com'era.
- **Cognome e volto per tutta la vita**: `v.cgn['Elisa|f'] = [cognome, seme]`, per partner, storie da ragazzi, ex e persone appena conosciute, con cognomi del paese giusto.
- **Schede** (`pnCard`): partner, ex, genitori, fratelli, figli, dirigenti e funzionari si aprono da Vita e Posta (`data-pn`).
- **Firme**: `addMsg` chiama `pnSign`. Il messaggio tiene la voce di prima in `f0` e la persona in `pn`. Le figure vengono da `figsOf`, lo staff da `stGet`, i giornalisti dalle redazioni; gli altri uffici da `S.uff`, sempre la stessa persona per 5-12 anni.
- **Controllo**: non firmi mai tu; il capitano non parla di sé; in famiglia scrive chi c'è e non è il soggetto; senza procuratore scrive l'Associazione calciatori; la crisi di risultati la segnala il DS e non il segretario (`PN_COMP`); se in quella categoria un ruolo non esiste scrive chi lo fa davvero (`PN_ALT`).
- **Senza persona** restano solo le voci di `PN_VOCI`: GPverse, Vita, Social, il tuo istinto.
- **Partite iniziate**: `S.mig1460` unisce i doppioni e firma la posta già arrivata. Iniziando più carriere di fila senza ricaricare, `newGame` ora azzera `DB`.
- **Prova nuova**: `node tests/firme.js pl_A 1.1`, l'audit più il controllo delle firme.

## V.0.147.0 — le seconde divisioni dei paesi piccoli, e chi ami torna fra gli amici

- **Seconde divisioni vere** per Galles (Cymru North e South), Slovenia, Kosovo, Montenegro, Bosnia ed Erzegovina (Federazione e Repubblica Srpska), Cipro, Lituania, Georgia, Armenia, Azerbaigian, Kazakistan, Isole Faroe e Andorra: 203 club. Con quelle della V.0.145.0 restano al solo primo livello Gibilterra e San Marino, che non ne hanno altri.
- **Fonti**: RSSSF (classifiche 2025/26, 2026 e 2026/27), federazioni di Galles, Montenegro e Bosnia, Wikipedia per stadi e capienze. Dove l'elenco 2026/27 non c'è è composto da promosse e retrocesse: lo dice `note` in ogni `data/leagues/XXX.json`. Seconde squadre con `parent` (`false` se la prima non ha un nome inventato).
- **Livello in due metà** (`half` in `fxPromote`): se la seconda divisione di un paese `nw` ha più gironi con `at`, `casa` sui club del primo livello è l'indice del loro girone; chi retrocede torna nella sua metà e un girone può arrivare a due squadre in più.
- **Partite già iniziate** (`fxNew`): un paese piccolo che c'è già riceve i livelli raccolti dopo, gli indici dei gironi si rifanno; i campionati nuovi partono dalla stagione dopo. Provato con partite della 0.144 e della 0.146, due stagioni ciascuna.
- **Fine di una storia** (`pnBack`, `js/persone.js`): se la persona amata era un'amica, torna in `v.amici` con i ricordi di prima e di mezzo; il rapporto riparte da 28-58 secondo com'è finita. Dopo un tradimento o una rottura brutta finisce fra i persi di vista.
- **Da raccogliere**: i livelli dal terzo in giù (RSSSF ha già le terze di Kosovo, Bosnia, Cipro, Slovenia, Lituania, Georgia, Armenia, Kazakistan e Faroe).

## V.0.148.0 — le terze divisioni dei paesi piccoli, e proposte che si capiscono

- **Terze divisioni vere** in ventuno paesi, 586 club: Galles (quattro Ardal Leagues), Irlanda del Nord, Slovacchia, Slovenia, Ungheria, Bulgaria, Albania, Kosovo, Bosnia ed Erzegovina (sei gironi), Cipro, Malta, Islanda, Finlandia, Estonia, Lettonia, Lituania, Georgia, Armenia, Kazakistan, Israele e Isole Faroe.
- **Fonti**: RSSSF (classifiche 2025/26, 2026 e 2026/27); Wikipedia per Galles, Israele e Finlandia. Dove l'elenco 2026/27 non c'è è composto da promosse e retrocesse: lo dice `note` in ogni `data/leagues/XXX.json`. Dove non si sa chi è salito dalla quarta (Ungheria, Bulgaria, Slovacchia, Irlanda del Nord) i gironi sono un po' più piccoli. I due gironcini di ogni lega armena sono uniti in uno.
- **Due metà come zone chiuse**: Galles e Bosnia usano lo stesso meccanismo della Spagna (`zona`, `retro`, `fam`, `rv` sui livelli); `half` della V.0.147.0 non serve più e i gironi restano della misura giusta. Il girone nazionale deve avere `at`, altrimenti `build_world.py` non scrive la zona.
- **Gironi a più zone**: nei paesi `nw` chi scende va nel girone più vicino alla sua città (`seat` in `fxPromote`, da `OR_CITTA`).
- **Notizie senza argomento** (segnalata da Paolo): in `bz_allarga` il socio scriveva anche quando non aveva più idee, e la decisione arrivava vuota. Ora la proposta si prepara in `prep` (niente idee, niente messaggio) e il testo dice chi è il socio, che quota ha, cosa vuole fare e quanto costa a te. `spawnEvent` non manda più decisioni senza testo. Il socio che è un fratello o un amico firma con il cognome. Le proposte vuote già in Posta si chiudono da sole (`js/dati.js`).
- **Da raccogliere**: terza di Lussemburgo, Macedonia del Nord, Montenegro (solo le tre vincitrici note), Azerbaigian e Irlanda; dal quarto livello in giù RSSSF ha già Estonia, Lettonia, Islanda, Malta, Georgia e Albania.

## V.0.149.0 — le società rispondono sempre, e il tuo contratto si vede

- **Trattative senza risposta** (segnalate da Paolo): la risposta a una richiesta è una nuova offerta in Posta e passava dai filtri delle offerte indesiderate: lontane da casa scartate all'80%, dall'estero al 92%, più rivali, posti da extracomunitario e «porta chiusa». La vecchia offerta risultava «Scaduta» e non arrivava altro. Ora la risposta porta `re: 1` e i filtri valgono solo per le offerte nuove.
- **Sempre una fine**: se la risposta non può partire (sei in prestito, hai cambiato squadra) arriva «Trattativa chiusa» con il perché (`pNegShut`). La richiesta tiene una copia dell'offerta, così si risponde anche se il messaggio è uscito dalla Posta. Stesso trattamento per «chiedi il prestito» (`plLoanWeek`) e per «ci pensiamo e ci risentiamo» (`declWeek`). Lo stato dell'offerta trattata è `answ`, «Hanno risposto»; se firmi altrove le trattative aperte si chiudono.
- **Il tuo contratto** (`js/contratto.js`): società, scadenza, durata, ingaggio, quota del procuratore, clausole e bonus maturati, prestito, controriscatto, precontratto. In cima a Giocatore e a Lavoro, e dal pulsante «Dettagli» in Panoramica. Il commissario tecnico vede quello con la federazione, il presidente solo se nominato; il procuratore lavora in proprio e non ce l'ha.

## V.0.150.0 — quarte divisioni dei paesi piccoli, tentazioni e crisi

- **278 società vere**: quarto livello in Estonia (16), Lettonia (36 in quattro zone), Islanda (12), Malta (14), Georgia (16), Cipro (16) e Albania (18); terzo in Lussemburgo (32), Macedonia del Nord (74 in sei regioni), Montenegro (29) e Irlanda (15, la nuova National League). Fonti: RSSSF e Wikipedia. Le partite già iniziate li ricevono da sole.
- **Scelte**: Malta, Cipro e Albania composte da 2025/26 con promosse e retrocesse; a Cipro le quattro retrocesse restano per fare sedici; i tre gironcini irlandesi della prima edizione sono uno solo. Manca ancora la terza dell'Azerbaigian; Andorra, Gibilterra e San Marino non ne hanno.
- **Tentazioni** (`js/tentazioni.js`, richiesta di Paolo): prima capitava una situazione ogni otto anni circa, ora una ogni anno e mezzo, più spesso se il rapporto è in crisi, a distanza o se sei poco sereno. Messaggi (con un seguito), un'amicizia sul lavoro, una vecchia storia, il bar dell'albergo; per il calciatore, anche la notte fuori prima della partita.
- **Conseguenze**: un segreto toglie morale e condizione (calciatore), morale alla squadra (allenatore), fiducia (dirigente) e il capo se ne accorge; chi è conosciuto rischia la foto sui giornali, con effetti su reputazione, fiducia e curva.
- **Crisi d'identità in coppia**: rara da sola, oppure aperta dal pulsante in Vita. Se ne parla (e si può restare insieme), ci si lascia senza mentire, si capisce che era un momento, o la si tiene per sé: allora pesa e ritorna.
- **Figli senza volto**: nella tabella della famiglia chi portava la riga «la madre è…» perdeva foto e scheda; corretto.

## V.0.151.0 — I volti dei bambini
La prima età dei ritratti era un ragazzino di circa dodici anni e valeva per tutti sotto i 14: una figlia di 2 anni sembrava grande (segnalazione di Paolo).
- Otto bambini inventati a 2 e 6 anni in `img/volti/bNN.webp` (circa 40 KB in tutto), disegnati dal servizio grafico (937 neuroni) e preparati con `tools/build_bimbi.py`: stessa maglietta trasparente dei grandi, sotto si vedono i vestiti del gioco.
- `js/volto.js`: sotto gli 8 anni si usa il bambino (`fKid`), prima foto fino ai 3 anni compiuti, seconda fino ai 7; dagli 8 il ritratto di sempre. `F_KIDS` lega ogni persona dell'album a un bambino con capelli e carnagione simili. I salvataggi non cambiano.
- Con otto bambini due fratelli possono somigliarsi molto: se serve, si aggiungono altri volti.

## V.0.152.0 — Quinti livelli e oltre
156 società vere, da RSSSF (stagione 2026) e Wikipedia (Azerbaigian 2026/27).
- **Estonia** completa fino al settimo: Teine liiga B (13 e 14), III liiga (12, 10 e 11), IV liiga (7 e 8). **Islanda** completa fino al sesto: 4. deild (10), 5. deild (8 e 8). **Georgia** completa fino al quinto: Regionuli Liga (15, 16 e 12). **Azerbaigian**: II Liqa, terzo livello (12).
- Estonia, Georgia e Islanda ora usano la posizione vera delle città (elenco in `tools/build_citta.py`), così chi cambia categoria va nel girone più vicino.
- Le squadre di Abkhazia e Ossezia del Sud stanno a Tbilisi, dove giocano. Da confermare la città di Hamrarnir (Islanda), messa a Reykjavík.

## V.0.153.0 — la pagina Vita in ordine
- «Vita sentimentale» con un partner occupa tutta la larghezza (`.love-c`): a sinistra volto, dati e «Ho un dubbio su di me» (`tnBtnHTML`), a destra le attività e le proposte in griglia (`.love-b`), con il costo sotto al nome. Sul telefono una colonna sola, pulsanti a due a due.
- «Decisioni da prendere insieme»: `famAperte()` tiene solo le discussioni il cui messaggio è ancora aperto o in trattativa. Prima le offerte scadute restavano «in discussione» per sempre, anche doppie, e bloccavano la stessa proposta. Ogni voce apre il suo messaggio in Posta.

## V.0.154.0 — Momenti difficili, convivenza e unione civile

- **`js/momenti.js`**: malattie (`v.mal`), chi non c'è più (`v.mem`), lutto (`v.lut`), periodi bui (`v.psi`), nonni (`v.nn`), figli del partner (`v.fgm`), eredità (`v.ere`), genitori che si separano (`v.fam.sep`), nuovi compagni (`g.np`, `x.np`), divorzio (`x.div`). Frequenza scelta dal giocatore: `v.mmo` 0 come nella vita, 1 rari, 2 spenti. Un genitore può morire solo con il protagonista maggiorenne; niente malattie gravi ai bambini; la morte del partner non è prevista.
- Permesso della società (`p.perm`): il calciatore salta la partita «in permesso» senza perdere morale.
- **Proposte in coppia**: convivenza (dopo 16 settimane) e nozze (dopo 40) si vedono subito, spente, con quanto manca (`wait` in `VP_PROP`).
- **Coppie dello stesso sesso**: `vpSame`, `vpRito` (unione civile o matrimonio civile secondo il paese dove si vive), `vpFuori` (dove non si può, a Copenaghen); affido o adozione al posto della gravidanza.
- **Doppioni**: `famAct` e `amWeek` erano dichiarate due volte e la seconda copriva la prima: pulsanti delle discussioni in famiglia fermi, amichevoli fissate mai giocate. Nuova prova `tests/doppioni.js`.

## V.0.155.0 — Israele completo, Finlandia fino al quinto
- 291 società vere da en.wikipedia. **Israele** completo: Liga Bet 2026/27 (4 gironi da 16) e Liga Gimel (8 gironi, da 9 a 14; elenco attuale della pagina, senza data). **Finlandia**: Kakkonen (3 gironi da 10) e Kolmonen (10 gironi, da 8 a 12), stagione 2026; sotto restano Nelonen, Vitonen e oltre.
- Promozioni: quattro dalla Liga Bet, otto dalla Liga Gimel, tre dalla Kakkonen, sei dalla Kolmonen. Anche la Finlandia usa la posizione vera delle città.

## V.0.156.0 — la Danimarca vera

- **Dati:** dalla 3. division all'ultimo livello, stagione 2026/27: 2.019 squadre in 157 gironi, di cui 993 prime squadre e 1.026 seconde, terze o oltre. Tolti i livelli inventati. Profondità diversa per zona: Jylland e Sjælland fino al dodicesimo livello, København all'undicesimo, Fyn al decimo, Bornholm all'ottavo.
- **Fonti:** sito della federazione (dbu.dk: gironi dell'autunno 2026, nome ufficiale, città e colore della maglia di ogni società); Wikipedia per la 3. division e i suoi stadi. Le ricerche che il sito vieta ai programmi non sono state usate.
- **Struttura:** 3. division (12) e Danmarksserien (4 da 10) nazionali, `zona: ''`; sotto cinque zone chiuse (J, S, F, K, B). Lolland-Falster sta nella zona di Sjælland, dal settimo livello.
- **Adattamenti:** in autunno le serie basse di Jylland e alcune di Fyn e Sjælland hanno gironi da 6-8 squadre e in primavera si rimescolano: qui due gironi vicini di numero ne fanno uno per tutta la stagione; i tre gironi da 8 di Sjællandsserien e Jyllandsserien 2 diventano due da 12, per vicinanza. Restano fuori le serie di København riservate alle seconde squadre (P2). Bornholm ha tre livelli piccoli (6-7 squadre).
- **Nomi:** quelli della federazione; dove la classifica riporta solo il paese o una sigla corta si usa il nome ufficiale, con «Boldklub», «Idrætsforening» e simili abbreviati. L'ASA di Aarhus è «ASA Aarhus», perché c'è già un'ASA in Brasile.
- **Città:** posizione vera per oltre trecento località; per un centinaio di paesi piccoli vale il centro del girone.
- **Avviso di aggiornamento** (`updCheck`, `js/ui.js`): una scheda lasciata aperta restava alla versione vecchia. Il gioco legge la versione di `sw.js` all'avvio, al ritorno sulla scheda e ogni mezz'ora; se è più nuova propone «Salva e aggiorna» (`avSave`, poi ricarica).
- **Discussioni in famiglia:** due figli non dicono più la stessa frase e per l'anno di pausa non parlano più di traslochi; `toast` non mostra più riquadri vuoti.
- **Promesse sul lavoro** (`webPromWeek`): decadono se cambi squadra o resti svincolato; prima poteva ringraziarti un mister che non avevi più.

## V.0.157.0 — la Croazia vera

- **Dati:** dalla Druga NL all'ultima categoria di contea: 1.035 squadre vere in 86 gironi, livelli 3-8. Tolti i livelli inventati.
- **Fonte:** classifiche finali 2025/26 di RSSSF (`rsssf.org/tablesk/kroa2026.html`, Brunislav Matasović: uso libero citando l'autore). La stagione 2026/27 è ricostruita applicando promozioni e retrocessioni indicate lì; la Druga NL che ne esce ha le stesse 16 squadre di quella vera. Nelle leghe di contea la composizione 2026/27 può differire di qualche squadra (iscrizioni e rinunce estive non note). Il Šibenik non c'è: si è sciolto.
- **Struttura:** Druga NL nazionale (`zona: ''`); sotto cinque zone chiuse, quelle della 3. NL (E, N, C, W, S). Dentro la zona si sale e si scende nel girone più vicino, di solito la stessa contea. Nord e Sud non hanno la 4. NL: lì le leghe di contea salgono di un livello, così la piramide non ha buchi. I gironi di spareggio (promozione e salvezza) di una stessa lega sono riuniti; la lega dell'isola di Hvar sta all'ultimo livello del Sud.
- **Nomi e città:** «Mladost Fažana» = società e paese, come nella fonte; dove c'era solo il paese si aggiunge «NK»; rimesso «Sveti» dove la fonte lo toglie. Omonimi con la zona accanto (Otok Vinkovci, Otok Međimurje). Colori non raccolti. Per circa trecento paesi piccoli la posizione è il centro del girone.

## V.0.158.0 — La scheda di ogni persona
Dalle note di gioco di Paolo: un'amica di 6 anni che «lavora», una telefonata notturna a 6 anni, un fratello «maggiore» coetaneo, un fratello malato da «andare a trovare» pur vivendo insieme. La causa era una sola: ogni testo si faceva i conti da solo.
- **`js/scheda.js`**: `pgOf(tipo, o)` compone la scheda di chiunque (genitori, fratelli, figli, chi ami, cotta, amici, persi di vista, ex): legame, età, residenza e con chi vive, occupazione, con chi sta, salute, rapporto. È calcolata quando serve, quindi non resta indietro; si salva solo ciò che non si ricava (`o.res`: 'miei' o 'sua').
- **Residenza**: `pgConTe` dice se vivete insieme. Fra i 20 e i 28 anni fratelli e figli vanno a vivere da soli, con una notizia. Dopo una separazione papà vive per conto suo.
- **Scuse** (`pgNo`) secondo età, occupazione e salute. Prima dei 25 anni niente mestieri da laureati (`PG_LAU`).
- **Controllo** (`pgOk`, in `spawnEvent`): una situazione che contraddice la scheda non parte e resta segnata in `PG_RIF`.
- **Versioni da bambini** di amicizie, litigi, paci, malattie e inviti; il mister non parla di «lavoro» prima dei 16 anni.
- **Partite iniziate** (`v.pg158`): chi ha la tua età diventa il tuo gemello (non identico, il volto resta quello), il «maggiore» ha almeno due anni in più, il «minore» due in meno; «operaio in pensione» prima dei 62 anni torna «operaio».
- **Da vedere**: «vive…» in Famiglia e Amici, righe nuove nelle schede, «Anagrafe» nella pagina Vita.
- **Gemelli** (`js/gemelli.js`, idea di Paolo): il tuo (`o.gm`, 5% di chi ha fratelli), fra due fratelli o due figli (`o.gf`), identici con lo stesso volto (`o.om`). Parto gemellare nel 3% delle gravidanze: ecografia, due nomi, due culle. Cinque situazioni di vita: compleanno in due, scambio a scuola, «quello che gioca a calcio», la foto sbagliata, «lo sento da due giorni».
- **Prova nuova**: `node tests/schede.js 5 12 25` fa vivere 25 infanzie e segnala le incongruenze.

## V.0.159.0 — Ventidue volti di bambini
- Quattordici bambini nuovi (b08-b21: otto maschi e sei femmine) a 2 e 6 anni, disegnati dal servizio grafico (quindici disegni, uno rifatto: 1.563 neuroni). In tutto 110 KB, scaricati uno alla volta quando servono.
- `js/volto.js`: `F_KIDS` lega ogni ritratto dell'album a un bambino con capelli e carnagione simili, ora in base 36; nessun bambino serve più di quattro ritratti. `F_BIMBI` dice sesso, carnagione e capelli di ognuno.
- `fKidOf(p, i)`: chi è vicino a te (`near`) riceve il bambino previsto o, se un altro vicino lo ha già, il più simile ancora libero (stesso sesso, carnagione entro due gradi). È segnato in `S.voltiB` come `[bambino, stagione]`; dopo otto stagioni il volto torna libero. Se sono finiti si usa il meno ripetuto.
- I gemelli identici condividono anche il volto da bambini (`gmSync`). Prova su 150 famiglie: nessun volto ripetuto, identici sempre uguali.
- `tools/build_bimbi.py`: i capelli lunghi che toccano il bordo della foto sfumano invece di lasciare strisce.

## V.0.160.0 — Redazioni e proprietà più stabili
Misurato su 20 stagioni simulate, prima e dopo.
- **Proprietà.** C'erano due sistemi che non si parlavano: `ownSeasonWeek` (circa 120 cambi l'anno) e i club in crisi di `fzSeason` (da 18 a 73, annunciati tutti insieme e mai scritti nella scheda del club). Ora decide solo `js/owner.js`: `fzSeason` mette in coda i club in crisi (`S.ownQ`, `ownCrisi`), `OWN_P` dà la probabilità per categoria, chi ha comprato resta almeno cinque stagioni (tre se è in crisi, `ownAnni`).
- Cambi l'anno: Serie A 0,8, B 0,8, C 2,5, D 2, sotto una trentina su oltre 7.600 club. Riscontro: fra A e B circa 14 passaggi in cinque anni (Calcio e Finanza). I fallimenti in C e D restano gli stessi, perché i soci di prima ripianano come prima.
- Una sola notizia a stagione: Serie A e B, la C se sei fra i professionisti, il tuo girone.
- **Redazioni.** Chi veniva assunto riceveva anni di servizio finti (`sy` a caso) e il freno della V.0.75.0 per lui non valeva. Ora parte da zero (`pressIn`), servono quattro stagioni e in ogni testata se ne va al massimo una persona l'anno, pensioni a parte. Direttore ogni 9-10 anni, caporedattore 9-15, inviati 14-19.
- La Rassegna stampa annuncia i direttori e chi ha con te un rapporto vero (`pressMatters`, 12 punti): da circa 30 righe a 12 in 20 stagioni.

## V.0.161.0 — L'aspetto del personaggio
- `js/aspetto.js`: il volto del protagonista è uno dei 34 ritratti maschili dell'album, scelto da te. Sta in `S.player.volto`; se manca decide il gioco dall'origine, come prima. Nessun disegno nuovo.
- `ASP_T` descrive ogni ritratto (capelli, taglio, occhi, barba da adulto), `ASP_F` i filtri; `aspApri` è la scelta, con l'anteprima a 2, 6, 11, 20, 42 e 70 anni.
- Dove: carta «Il tuo aspetto» alla creazione (tutti i tipi di partita), pagina Vita (tutte le modalità), foto nella scheda del calciatore.
- `aspSet(i)`: chi vicino a te aveva quel volto prende il tuo di prima; i parenti con una carnagione lontana più di due gradi ne ricevono un altro; il gemello identico segue. Il volto resta anche se cambi nome dall'editor.
- `uiFace({ vi })` mostra un ritratto preciso. `fTd`: per l'Asia orientale i volti più vicini sono gli ambrati, non i più scuri.
- Corretto: in una partita nuova il gemello identico poteva avere per un momento un volto diverso dal tuo.

## V.0.162.0 — Data e luogo di nascita, vivere all'estero
Riunisce le correzioni del controllo notturno del 31/12 e le segnalazioni di Paolo (nate come 0.160-0.162 in un'altra sessione; nei commenti dei file nuovi restano quei numeri).

### Compleanni e testi dei bambini
- Compleanni (`js/life.js`): `vaBd(o)` dà a ogni genitore e amico una settimana fissa, ricavata da `id` e nome (niente dati nuovi nei salvataggi); l'età annunciata è quella della scheda, `vaAge(nato)`. `vaWeek` li propone prima delle altre situazioni. Da giugno a metà settembre l'invito non passa da scuola (`d.vac`).
- `festa` ricorda in `d.out` se non potevi giocare: in quel caso `memOnChoice` non prepara la punizione del mister.
- `amico`: lo dice e lo firma il compagno che parte. `legame`: `d.same` se sei ancora nella stessa società; chi ti allena ancora non è un vecchio istruttore (`bondIsNear`).
- `plCat()` (`js/giovani.js`): «nei Pulcini», «negli Esordienti» secondo la categoria in cui giochi. Alle elementari «Scuola» è firmata da un maestro o una maestra (`js/persone.js`).
- `clubMarketHTML`: senza movimenti dice che non ce ne sono, invece di restare vuota.

### Data e luogo di nascita per tutti
- `js/nascita.js`: due colonne per ogni personaggio, `dn` (giorno) e `lu` (luogo), ricavate da chi è e poi salvate. Completare i 113.000 dell'anagrafe richiede circa 0,3 secondi, una volta sola.
- Anagrafe (`js/db.js`): nella riga il giorno prende il posto dell'anno × 100 (sotto 100.000 è un giorno, sopra una riga di prima: `dbNato`), il luogo si aggiunge in fondo. L'anagrafe compressa cresce di circa il 23%.
- L'età è quella del calendario (`nsEta`); gli allenatori, nati tutti il 1° settembre, sono distribuiti sull'anno senza cambiare l'età di oggi.
- Luoghi: nei dilettanti due su tre nascono nella città della società, più in alto soprattutto nelle città grandi del loro paese; `NS_CITTA` per i paesi senza campionati nel gioco.
- Persone della vita: `nato`, `b` o `nb` è la settimana di nascita; `v.nas` tiene la stessa data a chi passa da amico ad amore a ex. I gemelli hanno la stessa data. `vaBd(o)` sostituisce la settimana di compleanno della V.0.160.0.
- Sistemato: il trasloco all'estero con chi ami non segnava il paese della casa nuova.

### Crescere in un altro paese
- Posizioni: `orTab` usava per le città senza coordinate il centro del primo girone (quello largo: tutta la Baviera nello stesso punto), ora quello dell'ultimo, il più locale; `tools/build_citta.py` tiene le città fino a 300 km dal centro e scarta solo quelle entro 6 km. `js/citta.js` passa da 172 a 212 KB. I salvataggi si riallineano in `rdMigra`.
- `js/radici.js`: `orPers`, vivai esteri con seconde generazioni (`rdStran`), cognome da nubile (`cn`), nazionalità dei parenti, amici del posto (`pl`), alloggio (`rdCasa`, `v.all`), notizie del paese (`rdWeek`, `RD_SOLO_ITA`).
- Soglia unica di 80 km per dire che vivi altrove (prima 80 e 90: in mezzo il gioco ti dava in due posti).
- Gli allenatori italiani all'estero sono pochi e restano italiani; le amichevoli del giovedì si giocano con squadre vicine dello stesso paese.

## V.0.163.0 — Cambiare squadra quando si può, e sapere dove si va
Tre segnalazioni di Paolo: un trasferimento avvenuto dopo un rifiuto (DSC Wanne-Eickel), i trasferimenti immediati a mercato chiuso, e nessuna schermata che dicesse dove sta una squadra.
- **`js/passaggi.js`** (solo calciatore). `acceptOffer` chiede a `trfDefer(m)`: se `trfWait(offerta, club)` dà una data, il sì diventa un accordo in `S.player.acc` (`m` copia dell'offerta, `d` data a parole, `from` squadra di allora) e `trfWeek()` lo esegue alla prima settimana buona, rifacendo `acceptOffer` con `TRF_GO`. Finestre: `mkSess` del club che compra; per gli svincolati fino al 31 marzo e poi dal 1° luglio. Con un accordo firmato non arrivano altre offerte e la società attuale non decide più rinnovi o conferme. Precontratti e rinnovi restano com'erano. `offer.now` salta l'attesa.
- **Non confermato nelle giovanili**: `S.cut` ha `ids` (proposte arrivate davvero), `no` (rifiutate), `again` (secondo giro di proposte, una volta sola), `stay` (rifiutate tutte: resti, fiducia bassa). `applyCut` sposta solo verso una proposta non rifiutata. Le proposte sono prima entro 40-45 km.
- **Partite iniziate**: `trfMigra` (`S.mig1630`) trova chi era stato spostato dopo un rifiuto e fa arrivare l'invito della squadra di prima, valido subito.
- **`js/dove.js`** e **`js/regioni.js`** (23 KB, da `tools/build_regioni.py`): `dvTxt(c)` città, regione e nazione, `dvKm(c)` distanza da casa, `dvRow(c)` la riga delle schede. Le regioni ci sono per l'Italia e per i paesi più grandi; se la regione non è certa si dicono solo città e nazione. Inghilterra: regione della città campione più vicina.
- **«All'estero»** è `dvFuori(c)`: fuori dal paese dove abiti. Corretti il trasloco della famiglia, le note nelle offerte, i motivi del rifiuto, i filtri delle offerte e la ricerca di lavoro per zona.
- Allenatori e dirigenti: nessuna finestra, si ingaggiano tutto l'anno.
- Prova: `node tests/passaggi.js 1` (e 2, 3, 4) → problemi 0.

## V.0.164.0 — Tesseramenti veri, chi viene con te, il gemello, chi ascolta te
- **Tesseramenti** (`js/tessere.js`, fonti in `STUDIO-tesseramenti.md`): `S.player.ts = {c, u}` è il tesseramento giovanile e la stagione che lo chiude. Il 30 giugno (`playerJuly`) si rinnova o si diventa svincolati (`tsLibero`): perché la società non ti conferma (`S.cut`) o perché non vuoi tu (evento `ts_rinn`, `S.tsNo`). Sostituisce la regola inventata della V.0.163.0; `S.cut.stay` dei salvataggi vecchi vale come conferma, perché era stata promessa.
- **Svincolato giovane** (`tsGio`): proposte dai settori giovanili vicini (`tsCerca`), nessuna prima squadra sotto i 16 anni, contratti da minorenne di tre stagioni al massimo.
- **Maggiore età**: `tsMaj(paese)` e `tsMinor()` per firme, procuratore, acquisti.
- **Insieme** (`js/insieme.js`): `isFam(km, persona)` dice chi viene, quanto costa e perché qualcuno non può; gli eventi `is_…` sostituiscono quelli di `js/life.js` quando c'è qualcuno da portare. Nuovo il compleanno di fratelli e sorelle.
- **Gemello**: eventi `gt_…` con rapporto da 60 in su, `gt_gelo` sotto 40, azione «Una giornata solo nostra».
- **Chi ascolta te**: `asPerche()` (panchina, forma, infortunio, svincolo, morale, fiducia della società), `asChi()` sceglie la persona, evento `as_ascolta`.
- **Resoconti del procuratore**: `agEsito(ok, club)` e `agPoi()` (`js/requests.js`) scelgono la frase secondo il momento dell'anno e il mercato.
- Prove: `tests/insieme.js`, `tests/passaggi.js` aggiornato.

## V.0.165.0 — Il procuratore del posto, il mandato nel tuo paese, mai più da solo in rosa
- **Mandato** (`js/mandato.js`): `agHere()` è il paese del mandato (dove giochi; per allenatore e dirigente dove abiti). `agZones()`, `agCatOpts()`, `agNats()` danno zone, categorie e paesi; la categoria minima estera sta in `mand.lv` + `mand.ln` e si controlla con `agCatOk` (altrove conta la forza del campionato). «Senza trasferirmi» si misura da dove dormi adesso (`agQui`), «vicino a casa» da casa.
- **Procuratore**: `a.nz` nazionalità, `a.ld` paese dove lavora; agenzia da `agAgenzia`, assistiti per due terzi del posto. `agMigra` (flag `S.mig1650`) adatta quello delle partite già iniziate, anche nei messaggi vecchi.
- **Minorenni e trasferimenti**: il procuratore del calciatore cerca all'estero solo dove `orVieto` lo permette (prima fermava i club del paese dove giochi sotto i 18 anni).
- **Posti di lavoro e osservatori**: `jobZones()`, `jobRegs()`, `cmZones()`, `cmNat()`.
- **Rosa vuota**: `lgWake` non dipende più da `S.lg` (assente nelle partite più vecchie), parte già in `moveTo` e completa le rose sotto i 14 giocatori.
- Prove: `tests/mandato.js` (parti 1-5).

## V.0.166.0 — Fiamme, e le correzioni del controllo notturno
- **`js/fiamme.js`**, solo maggiorenni in coppia, tutte le modalità; usa `v.flt` e `v.tra` di `tentazioni.js`.
  - **Ci provi tu**: `ff_prova`, dal pulsante «Guardarsi intorno» (ogni 8 settimane): va bene, va a vuoto, o lo viene a sapere chi ami.
  - **Ex**: `ff_torna` (scrive lui o lei; le parole dipendono da com'è finita, dai figli e da chi ha accanto) e `ff_cerca` (scrivi tu, dal pulsante fra le storie passate). Da lì messaggi, incontro e tradimento, come per gli altri.
  - **La scelta**: `ff_scelta`, dopo almeno cinque settimane. Lasci chi hai accanto (`ffPassa`), chiudi, o chiedi tempo; chi viene respinto può raccontare tutto (`v.tra.det`).
  - **Chi ci prova con chi ami**: `ff_corte`, con un rivale vero quando si può (un amico, un compagno di squadra), altrimenti un suo ex o un collega. `v.avv` tiene il seguito: dopo qualche settimana un no, oppure `ff_ceduto`; decide soprattutto come va la coppia.
  - **Conseguenze** (`ffGira`, a ogni rottura per tradimento): figli, genitori, un amico che prende le parti dell'altro, spogliatoio, reputazione.
  - **Frequenza**: circa un ex e un corteggiatore e mezzo in dieci anni; segue la scelta sui momenti difficili (spenti = solo ciò che cerchi tu).
- **Promessa** (`prEnd`, `js/rivale.js`): il piazzamento si legge nella classifica appena finita, anche se il club ha già cambiato categoria.
- **Esonero** (`js/coach.js`): `S.coach.exo = {clubId, salary, years}` paga ogni settimana fino alla scadenza o al nuovo incarico; riquadro in Lavoro.
- **Obiettivo «Salvezza»**: `boardGap` guarda se la squadra si è salvata, per allenatore e dirigente.
- **Mercato delle IA** (`dbMarketG`): un solo acquisto o firma per giocatore in ogni sessione, letto da `DB.tr`.
- **Casa** (`rdReddito`, `js/radici.js`): stipendio o un decimo dei risparmi per chi non gioca.
- **Testi**: `txIt` per articoli e preposizioni, `cGiorn` per i giornali all'estero, `affDuelW` per i litigi in famiglia, `vitaHow` per gli incontri.

## V.0.167.0 — Gironi vicini e legenda delle categorie
- **Gironi elastici** (`fxRiordina`, `js/abroad.js`), all'estero, dopo promozioni e retrocessioni: chi è finito in un girone più lontano di almeno 60 km rispetto a un altro dello stesso livello, o in un'altra regione, passa in quello giusto. Il girone può avere due squadre in più o in meno della sua misura, quattro se serve a tornare nella propria regione; se è già pieno, due club si scambiano il posto.
- **Posizione dei club** (`fxPosti`, `fxPosto`): la città; se la città ha un'omonima lontana, vale il girone vero da cui il club è partito. Prima i paesi grandi usavano il centro del girone.
- **Ritorno alla misura**: un girone allargato ne fa scendere fino a due in più, uno ridotto fino a due in meno (il totale del livello non cambia); a parità di piazzamento sale prima chi viene da una regione con squadre in più.
- **Misure**: dopo trent'anni le squadre lontane dal girone più vicino (oltre 100 km) sono circa 300, come alla partenza (prima diventavano circa 890); in un'altra regione nessuna (prima 25). Costo circa 0,2 secondi in più a stagione. Restano fuori misura due o tre gironi su migliaia (Andalusia occidentale, Ginevra, Bornholm), in zone chiuse senza vicini.
- **Legenda** (`js/legenda.js`, sola interfaccia, tutte le modalità): nella pagina Campionati, paese per paese, i livelli dal primo all'ultimo con gironi, squadre, forza e categoria italiana più simile; da ogni nome si apre la classifica.
- **Prova**: `node tests/gironi.js 15`.

## V.0.168.0 — La vostra storia, e gli studi che finiscono
- **La storia parte dall'inizio** (`stStoria`, `js/storia.js`): un solo «Vi siete conosciuti», alla data vera dell'amicizia (`am0.b`), poi le tappe da amici, poi la coppia; tutto in ordine. Per chi si conosceva da prima della partita, al posto di una data inventata c'è «a scuola», «da bambini» o «da sempre». Prima, fra ragazzi, la conoscenza aveva la data del fidanzamento, e dopo un ritorno compariva due volte.
- **Lasciarsi e riprendersi**: «Vi siete lasciati» (o come è finita) e «Di nuovo insieme». Le tappe con una chiave non si cancellano più quando i ricordi sono tanti.
- **Anni solari**: di un ricordo vecchio senza mese si legge «2036 o 2037», non più la stagione.
- **Gli studi** (`stStudi`): finite le superiori si lavora o si va all'università; `o.fs` è l'età della fine (19, 22, 23 o 25). Chi ami lo racconta in Posta. Vale per chi ami, amici ed ex. Prima chi aveva cominciato la storia da ragazzo restava «studentessa» fino a 27 anni.
- **Partite già iniziate**: `S.mig1680`. Se una separazione vecchia non era stata registrata, non si inventa.
- **Prova**: `node tests/storia.js`.

## V.0.169.0 — Figli non cercati, e la cerchia
- **Figli non cercati** (`js/cerchia.js`, tutte le modalità, solo maggiorenni): `ch_ritardo` in coppia (il test può essere negativo), `ch_ex` da 4 a 14 settimane dopo la fine di una storia, `ch_notte` dopo una notte o un tradimento. Solo se è possibile: una donna fra 18 e 44 anni e il protagonista maschio, nessun'altra attesa, nessun neonato. `v.att.sor` = non cercato, `v.att.nt` = non siete mai stati una coppia; il figlio porta `sorK`.
- La madre che non è accanto a te sta in `v.ex` (`nt: 1`), così affido, spese, ecografia e nascita funzionano da sole; non è mai trattata come un amore passato (`ffExOk`, `tn_ex`, amici rimasti tali).
- Un figlio taciuto viene scoperto (`v.tra.inc` → `lg_scop`). Con i momenti difficili ridotti o spenti, ex e notti seguono la stessa scelta (`mmF`).
- **La cerchia**: `v.trio` vale anche fra amici e partner o figli, con un valore di partenza che dipende da quanto l'amico ti è vicino; `chLegami()` lo muove ogni settimana. Situazioni: `ch_pad` (padrino o madrina, `f.pad`), `ch_zio`, `ch_tieni`, `ch_segreto`, `ch_tavola`, `ch_complici`. Un figlio chiede perché l'amico con cui hai litigato non viene più.
- Corretto `v_affDue`: nelle liti di famiglia il motivo era una lettera sola.
- Prova: `node tests/cerchia.js` (con `testi` stampa tutto).

## V.0.170.0 — Le date di mercato di ogni paese, e la relazione segreta in Vita

**Mercato (`js/finestre.js`)**
- `FN_WIN`: per 53 paesi, estate e inverno come `[mese, giorno]`, dai periodi depositati alla FIFA dalle federazioni (raccolta ScoutHub del 23/11/2026). `FN_RIS` è la riserva per il Kosovo, che non ha date pubblicate.
- `mkSess(x)` accetta la **società** (o solo la categoria: in quel caso le date sono italiane). Chi chiede se il mercato è aperto passa sempre la società. I dilettanti di Austria, Cechia, Croazia e Germania tengono le date dei loro regolamenti (`TS_WIN`); gli altri dilettanti esteri usano le date del paese.
- Mercato delle IA: ogni società compra quando è aperto da lei; fra due paesi conta la finestra di chi compra. Il DS con il mercato chiuso può ricevere offerte dai paesi dove è aperto.
- Italia, professionisti: inverno dal 28 dicembre (era 2 gennaio). La settimana conta dalla mezzanotte del primo giorno alla sera dell'ultimo.
- `fnTxt(paese, dilettanti)` scrive le date a parole; si leggono nella legenda delle categorie.

**Relazione segreta (`js/segreto.js`)**, maggiorenni in coppia, tutte le modalità
- `v.flt` e `v.tra` hanno in più `v` (quanto ci tiene), `r` (rischio), `da`, `lc`, `tp`, `cd`, `fin` (finita ma taciuta). Li completa `sgT()`, anche per le partite già iniziate.
- Scheda in Vita, quattro stati: messaggi, una notte, relazione, segreto che resta. Pulsanti `SG_ACT` (scrivere, vedersi, regalo, weekend, prudenza) e passi `sgPasso` (incontro, inizia, scegli, chiudi, dillo).
- Da soli: `sg_chiama` (vuole vederti), `sg_sospetto` (chi ami fa domande), scoperta più probabile con il rischio alto, abbandono se la trascuri, `sg_liberi` (`v.dopo`) se la storia ufficiale finisce.
- Chiudere non cancella il segreto: resta 30 settimane, o finché non lo dici.

Prove: `node tests/finestre.js`, `node tests/segreto.js`.

## V.0.171.0 — La vita di chi frequenti di nascosto

`js/segreto.js`, in tutte le modalità: `t.le` è la vita dell'altra persona, creata una volta da `sgLei(t)` secondo l'età. `s`: `si` single, `cop` in coppia, `spo` sposat*, `sep` separat*; `n`, `g` il partner; `k` i figli; `h` non te l'ha detto (circa tre su dieci fra chi è impegnato); `sa` il partner lo sa. Per un ex vale `x.np`, e i figli avuti con te si leggono da `lgFiglio`.
- Situazioni: `sg_scopre` (lo confessa), `sg_altro` (ti scrive chi ha accanto; `t.alt` = ha scritto a chi ami), `sg_lascia` (lascia tutto).
- Con una persona impegnata il rischio cresce di più. Se scegli lei può non seguirti (dipende da quanto ci tiene e dai figli piccoli), e resti da solo. Se la tua storia ufficiale finisce si fa avanti solo se ci tiene abbastanza.
- Quando diventa la tua compagna o il tuo compagno, `sgDote` porta i figli in `v.fgm` (il secondo in `f2`).

## V.0.172.0 — Ucraina, i club veri

393 club fino al nono livello (`data/leagues/UKR.json`): tre livelli nazionali, il campionato amatoriale AAFU (2 gironi, 17 club), 22 gironi regionali, poi le serie sotto dove ci sono (Leopoli fino alla quinta, Rivne, Ivano-Frankivs'k, Ternopil', Čerkasy, Chmel'nyc'kyj, Kirovohrad). Zone chiuse per oblast'.
- Raccolta dai riassunti di ricerca, poi riscontrata sulle pagine di uk.wikipedia.org; stagioni, parti non riscontrate e adattamenti sono scritti nelle `notes` del JSON.
- Mancano Dnipropetrovs'k e il gruppo Sud di Mykolaïv-Cherson (elenchi non pubblicati). Crimea, Sebastopoli, Donec'k e Luhans'k non hanno campionati ucraini.
- Dal regolamento: a Leopoli due su e due giù. Altrove i numeri sono un adattamento del gioco, perché tra regioni e campionato amatoriale si entra per domanda.

## V.0.173.0 — Il falso allarme 203 e i volti di ogni paese

Chiudendo tutta la finestra (anche quella del Nexus, che tiene Novanta in un riquadro) il browser può spegnere la pagina senza `pagehide`: il segno `_vivo` resta e alla riapertura sembrava un crollo. Lo stesso con due copie aperte, che hanno la stessa memoria.
- `gpCrollo` (`js/errori.js`) avvisa solo se la stessa scheda si ricarica dopo essere morta (`sessionStorage`), o se `_ult` dice che ci si è fermati due volte nella stessa settimana o apertura. Gli altri casi vanno solo nel registro.
- Limite: un blocco vero chiuso a mano la prima volta resta solo nel registro; avvisa la seconda.
- Dopo un errore in una settimana la fase torna «gioco».

**Volti** (`js/somiglia.js`): amici e amori nascevano tutti con origine «ITA» e la famiglia aveva una carnagione sola. Ora conta il paese di ciascuno (o l'origine della famiglia, da `naz2` o dal nome). Per i paesi misti ci sono pesi propri: Brasile e Stati Uniti dai censimenti, gli altri stime. I due genitori, insieme, devono poter avere te. `S.migVolto` rimette a posto una volta le partite iniziate nei paesi misti (non amori, ex e figli).
- Limite: nell'album le donne di pelle ambrata, bruna e scura sono poche, e mancano bambini dell'Asia orientale.
- Corretto anche: il rimedio della V.0.163.0 non partiva con le squadre che iniziano per A («Benvenuto ad…»).

## V.0.174.0 — Otto volti nuovi
- Donne `p47`-`p51` (carnagione 6, 3, 6, 5, 5) e bambini `b22`-`b24`, dal servizio grafico: undici disegni, 1.146 neuroni, tre scartati perché la pelle cambiava da un'età all'altra. Preparati con `tools/build_bimbi.py`, che ora accetta anche i grandi (quattro riquadri affiancati).
- `F_EO`: i bambini dell'Asia orientale vanno solo a chi viene da lì. `F_GIOV`: da anziane quattro delle cinque donne nuove sono troppo chiare, si vede l'età di mezzo.
- Il servizio non lascia scegliere l'origine: per la pelle scura conviene chiedere `molto_scura`, o `scura` con capelli afro o lunghi.
- Limite: mancano ancora anziane dalla pelle scura.

## V.0.175.0 — Il Brasile con i club veri dei campionati statali
- Sotto la Série D ci sono i campionati statali con 481 club veri (prima 112 inventati): 26 zone chiuse, Acre e Rondônia insieme. Da uno a quattro livelli per Stato (San Paolo fino alla Segunda Divisão, Rio fino alla B2, Pará fino alla A3).
- Scelta di gioco: in Brasile chi gioca il campionato nazionale gioca anche quello statale; qui un club sta in un campionato solo, quindi chi è in Série A-D non compare nel suo Stato. Dove restavano pochi club, due divisioni sono unite (elenco nelle note di `data/leagues/BRA.json`).
- Dalla Série D scendono 2 squadre per girone e ognuna torna nel suo Stato (`casa`); sale chi merita, prima dagli Stati con squadre in più.
- Fonti: pt. ed en.wikipedia.org 2026, regolamenti 2026 di FMF (Mato Grosso) e FMF (Maranhão), A Crítica, Correio Braziliense, Diário do Nordeste, ricerche sul web per gli altri Stati. Stagione 2025 per Pernambuco A2, Pará A3 e Piauí. **Non trovati**: due club della 2ª della Paraíba, le terze di Bahia, Goiás e Paraíba, la 2ª di Rondônia, la Série C carioca. Alcune città (Amapá, Tocantins, Espírito Santo) non sono verificate. Mancano colori, stadi e capienze.
- **Partite già iniziate** (`fxRealize`, `js/abroad.js`), alla prima raccolta di un paese diviso per zone: il girone in cui sei prende il posto di uno della tua regione (`fxZona`: la zona del club vero più vicino alla tua città); le squadre vere già retrocesse tornano nella loro regione; le squadre inventate rimaste hanno anche loro una regione di casa, per sempre.
- `tools/build_citta.py`: il Brasile usa la posizione vera delle città (`FIX` per le omonimie fra Stati) e conserva quelle delle squadre inventate (`EXTRA`). `dvReg` dà la regione della città più vicina se una città non è in elenco.
- Corretto (`stStoria`): con un'ex ritrovata, «Vi siete conosciuti» non può più avere una data successiva a «Vi siete lasciati».

## V.0.176.0 — L'Argentina con i club veri, provincia per provincia
- Sotto la Primera B e il Torneo Federal A ci sono 2.639 club veri (prima erano inventati): quarto livello con la Primera C (28) e il Torneo Regional Federal Amateur, quinto con il Promocional Amateur (17) e le leghe regionali, sesto con le seconde divisioni dove esistono.
- 24 zone chiuse: l'area di Buenos Aires, affiliata direttamente all'AFA, e le 23 province. Chi retrocede dalla Primera B va in Primera C, chi scende dal Federal A torna nella sua provincia (`casa`).
- **Scelte di gioco** (non è il regolamento vero): in Argentina i club del Regional Amateur giocano anche la loro lega, e le leghe sono tutte alla pari; qui un club sta in un campionato solo. Dove i partecipanti 2026 al Regional Amateur sono meno di otto si aggiungono quelli delle edizioni dal 2023. Le leghe con meno di otto club noti sono unite alla più vicina.
- Fonti: es.wikipedia.org (Regional Amateur dal 2022-23 al 2026, Primera C e Promocional 2026, pagine di circa cento leghe; **gli elenchi delle leghe sono di anni diversi**). **Mancano** le leghe senza elenco pubblico: gran parte di La Rioja, Santiago del Estero, Chaco, Corrientes, Misiones e dell'interno di San Juan. 64 località senza posizione certa stanno al centro della loro lega. Mancano colori, capienze e molti stadi.
- `data/citta/ARG.json`: posizione e provincia di ogni città, raccolte insieme ai club; le leggono `tools/build_citta.py` e `tools/build_regioni.py`. Le città omonime portano la provincia: «Rivadavia (San Juan)».

## V.0.177.0 — La Polonia con i club veri, voivodato per voivodato
- Sotto la II liga ci sono 2.222 club veri (prima erano 72 inventati): III liga in quattro gruppi, IV liga con un girone per voivodato, poi klasa okręgowa e Klasa A. In Piccola Polonia, Masovia, Slesia e Grande Polonia fra la IV liga e la klasa okręgowa c'è la V liga, quindi un livello in più (fino all'ottavo).
- 16 zone chiuse, i voivodati; il gruppo di III liga è la `fam`. Chi retrocede dalla III liga torna nel suo voivodato (`casa`). Le seconde squadre portano il « II» in fondo, così `stuck` le riconosce.
- **Quanto è fedele**: III e IV liga sono quelle vere del 2026/27. V liga e klasa okręgowa sono gli elenchi pubblici più recenti (2026/27 per Łódź, Precarpazia, Siedlce e Zamość; 2025/26 o 2024/25 altrove), con promosse e retrocesse applicate. **La Klasa A è vera solo in Podlachia e Santacroce**: altrove i club sono veri (hanno giocato la klasa okręgowa o vinto il loro girone di Klasa A dal 2021/22 in poi), ma i gironi sono composti per vicinanza, non sono quelli reali. Klasa B e C degli altri voivodati non sono raccolte. Il numero di retrocesse per girone è una scelta di gioco.
- Fonte: pl.wikipedia.org. `data/citta/POL.json` ha posizione e voivodato di 1.907 località; 35 senza posizione certa stanno al centro del loro girone. Mancano colori, stadi e capienze. 90minut.pl risponde solo in http e non è stato usato.
- **Dal controllo notturno del 2 gennaio**, nove correzioni: la maturità arriva a luglio dell'anno dei 19 anni (`crScuolaFine`) e niente esami dopo il diploma; i gol e le presenze del ragazzo aggregato alla prima squadra; le presenze sulle partite giocate davvero dalla squadra; i trasferimenti del Deadline Day sono solo quelli recenti (`ddFresh`); la pizza del mister dai 14 anni; il torneo notturno da svincolato non nomina un mister che non c'è; «commosso» o «commossa»; «L'Udinese» anche a inizio frase (`txIt`) e «negli Allievi»; i cambi di proprietà italiani non arrivano a chi vive all'estero.

## V.0.178.0 — La Serbia con i club veri, dalla Srpska liga alle leghe intercomunali
- Sotto la Prva liga ci sono 914 club veri (prima erano inventati): Srpska liga in quattro gironi, undici zone, ventotto leghe distrettuali e, dove si trovano abbastanza club, le leghe intercomunali (sesto livello).
- 11 zone chiuse dal quarto livello in giù; la `fam` è la federazione regionale (Belgrado, Vojvodina, Ovest, Est). Il settimo livello inventato sparisce.
- **Quanto è fedele**: Srpska liga e zone Drina, Dunav e Morava sono quelle vere del 2026/27, come dodici leghe distrettuali (tre di Belgrado, Sombor, Zlatibor, Kolubara, Mačva, Podunavlje, Raška, Moravica, Kragujevac, Rasina, Nišava, Niš). Le altre zone e leghe distrettuali vengono da elenchi più vecchi (in Vojvodina e nel sud-est anche del 2016-2022) e sono completate con club che vi hanno giocato. **Le leghe intercomunali sono club veri raggruppati per vicinanza**, non i gironi reali. Mancano in Vojvodina Sud, Zona Istok e Zona Centar.
- I club del Kosovo iscritti alla federazione serba stanno nella Zona Jug, come nella realtà; per il gioco la loro regione è «Kosovo».
- Fonte: sr.wikipedia.org. I nomi sono traslitterati in alfabeto latino. `data/citta/SRB.json` ha posizione e distretto di 795 località (39 approssimate). Mancano colori, stadi e capienze. I distretti non sono in geonames: in `tools/build_regioni.py` hanno codici nostri (`r0`, `r1`…).

## V.0.179.0 — La Romania con i club veri: Liga IV e Liga V, distretto per distretto
- Sotto la Liga III ci sono 1256 club veri (prima erano inventati): 561 in Liga IV e 695 in Liga V, chiusi per i 41 distretti più Bucarest. Chi vince il proprio distretto sale in Liga III; chi retrocede dalla Liga III torna nel suo.
- **Quanto è fedele**: la Liga IV è quella vera del 2026/27 (Vrancea 2025/26, perché quella nuova non c'è ancora sulla fonte). A Bacău il girone vero è unico, con 22 squadre: qui è diviso in due per vicinanza. **La Liga V non è quella reale**: la compongono club veri che fra il 2016 e il 2026 hanno giocato in Liga IV o hanno rinunciato a salirci; qualcuno può essersi sciolto. La Liga VI non c'è.
- Liga I, II e III erano già vere; tre club di Liga III senza città ora ce l'hanno (Inter Ilfov e Axi Arena in modo approssimato).
- Fonte: en.wikipedia.org, stagioni 2016/17-2026/27. `data/citta/ROU.json` ha posizione e distretto di 1139 località (21 approssimate). Mancano colori, stadi e capienze.

## V.0.180.0 — La Norvegia con i club veri, distretto per distretto
- Sotto la 2. divisjon ci sono 616 club veri (prima erano inventati): la 3. divisjon in sei gironi, la 4. divisjon in ventidue e una 5. divisjon, chiuse per i diciotto distretti dal quinto livello in giù.
- **Quanto è fedele**: 3. e 4. divisjon sono quelle vere della stagione 2026. **La 5. divisjon non è quella reale**: la compongono club veri che hanno giocato in 4. divisjon fra il 2017 e il 2025, o appena promossi per il 2027. Sotto non c’è altro.
- Le seconde squadre («Fredrikstad 2») sono vere e non salgono nella categoria della prima.
- Fonte: en.wikipedia.org. `data/citta/NOR.json` ha posizione e regione di 337 località; 51 club hanno una posizione approssimata. Mancano colori, stadi e capienze.

## V.0.181.0 — La Svezia con i club veri, dalla Ettan in giù
- Sotto la Superettan ci sono 1220 club veri (prima erano inventati): Ettan, Division 2, Division 3, Division 4 e Division 5. Dalla Division 4 i campionati sono chiusi per federazione distrettuale, da Norrbotten a Skåne (Bohuslän e Dalsland insieme).
- **Quanto è fedele**: Division 2 e Division 3 sono i gironi veri del 2026. La Ettan 2026 è ricostruita da quella del 2025 con promozioni e retrocessioni: un club, il Tvååkers IF, è dedotto per esclusione, e la divisione fra Norra e Södra segue la latitudine. **Division 4 e 5 non sono i gironi reali**: sono composte con le società affiliate a ogni federazione distrettuale, da elenchi in gran parte del 2011; qualcuna oggi può non esistere più. Division 6, 7 e 8 restano da raccogliere.
- Fonte: en.wikipedia.org. `data/citta/SWE.json` ha posizione e regione di oltre ottocento località; 16 club hanno una posizione approssimata. Mancano colori, stadi e capienze.

## V.0.182.0 — Il Messico con i club veri, dalla Liga TDP in giù
- Sotto la Liga Premier ci sono 594 club veri (prima erano inventati): i diciotto gruppi della Liga TDP e, sotto, le leghe statali, chiuse per la zona di ogni gruppo. Molti hanno anche stadio e capienza.
- **Quanto è fedele**: la Liga TDP è quella vera del 2026/27. I club della Liga Premier che mancavano nel gioco (Irapuato, Purépechas, Saltillo Soccer, Acámbaro, Ayense…) per ora giocano nel gruppo di Liga TDP della loro zona. **Le leghe statali non sono quelle reali**: le compongono club veri che hanno giocato in Liga TDP fra il 2018 e il 2026. Nella realtà dalla Liga TDP non si retrocede sul campo verso le leghe statali: nel gioco sì, come negli altri paesi.
- **Cambiare regione**: nelle partite già iniziate, se giochi in un livello nazionale diviso in gironi, ora resti in quello più vicino a casa anche quando arrivano i club veri (`fxRealize`, dalla V.0.181.0). Le seconde squadre «TDP» non salgono nella categoria della prima.
- Fonte: en.wikipedia.org. `data/citta/MEX.json` ha posizione e Stato di circa trecento località.

## V.0.183.0 — Il Giappone con i club veri, regione per regione
- Sotto la J3 ci sono più di 250 club veri (prima erano inventati): la Japan Football League, i nove campionati regionali, le loro seconde divisioni e i campionati prefettizi, chiusi per regione.
- **Quanto è fedele**: la JFL è quella del 2026/27, i campionati regionali e le seconde divisioni quelli del 2026. **I campionati prefettizi non sono quelli reali**: li compongono club veri che hanno giocato nei campionati regionali fra il 2012 e il 2025, e qualcuno oggi può non esistere più. Hokkaidō, Chūgoku, Shikoku e Kyūshū non hanno una seconda divisione regionale: sotto la prima hanno subito i prefettizi.
- Dalla J2 scendono in tre e dalla J3 in due, come nelle ultime stagioni; dalla JFL ne scendono due. La J3 e la JFL in realtà chiedono una licenza per salire: nel gioco no.
- Molte società sono squadre d’azienda o universitarie: è così anche nella realtà.
- Fonte: en.wikipedia.org. `data/citta/JPN.json` ha posizione e prefettura di quasi duecento località.

## V.0.184.0 — Gli Stati Uniti con i club veri
- Sotto la USL League One ci sono più di 700 club veri (prima erano inventati): USL League Two e NPSL al quarto livello, sotto la UPSL e le leghe regionali (The League for Clubs, APSL, Midwest Premier League, Gulf Coast Premier League).
- **Quanto è fedele**: squadre, leghe e divisioni sono quelle delle pagine di en.wikipedia.org per il 2026. Una società iscritta a due leghe sta solo nella più alta; le giovanili e le seconde squadre dei club di MLS e USL Championship non ci sono; le divisioni con meno di sei squadre sono unite alla più vicina e quelle con più di sedici sono divise.
- **Niente promozioni né retrocessioni**: fra queste leghe nella realtà non ci sono, quindi nemmeno nel gioco.
- Le città omonime portano lo Stato (Columbus in Georgia, Portland nel Maine): `data/citta/USA.json`.

## V.0.185.0 — L’Arabia Saudita con i club veri
- Sotto la First Division ci sono quasi 90 club veri (prima erano inventati): Second Division, Third Division e Fourth Division.
- **Quanto è fedele**: le squadre di Second e Third Division 2026/27 sono ricavate dalle classifiche del 2025/26, con promozioni e retrocessioni applicate; la divisione nei gruppi è nostra. Manca l’Al-Watan, salito in Third Division: non ne abbiamo trovato la città. **La Fourth Division non è quella reale** (un torneo di 74 squadre per province): la compongono sedici club veri usciti dalla Third Division fra il 2022 e il 2026.
- Ogni città ha la sua provincia (`tools/build_regioni.py`).
- Fonte: en.wikipedia.org.

## Roadmap

- ~~**Pepe nella vita di coppia** (chiesto da Paolo, prossimo passo): da fidanzato o sposato, provarci tu con qualcun altro; un ex che torna, cercato da te o da lui/lei (oggi c'è solo `tn_ex`, per caso, da un lato solo); un ex o un corteggiatore che ci prova con chi ami. Conseguenze vere su coppia, figli, amici, spogliatoio e giornali. Solo maggiorenni, testi sobri.~~ (V.0.166.0)
- ~~**Gironi regionali troppo rigidi**: ogni girone estero ha posti fissi, così una squadra del Meclemburgo può finire nella Berlin-Liga. Lasciare che i gironi vicini crescano o si restringano di qualche squadra.~~ (V.0.167.0)
- **I dilettanti veri, dappertutto (richiesta del 25/12):** ogni regione italiana fino alla Terza Categoria, poi tutte le categorie di tutte le nazioni.
  - **Italia, una regione alla volta e completa.** Fatte fino alla Terza: Friuli Venezia Giulia, Trentino-Alto Adige, ~~Lombardia~~ (V.0.109.0), ~~Veneto~~ (V.0.110.0), ~~Piemonte e Valle d'Aosta~~ (V.0.111.0), ~~Liguria~~ (V.0.112.0), ~~Emilia-Romagna~~ (V.0.113.0), ~~Toscana~~ (V.0.114.0), ~~Umbria~~ (V.0.104.0, senza Terza), ~~Marche~~ (V.0.115.0), ~~Lazio~~ (V.0.116.0), ~~Abruzzo~~ e ~~Molise~~ (V.0.117.0, in Molise non c'è la Terza), ~~Campania~~ (V.0.118.0), ~~Puglia~~ (V.0.119.0), ~~Basilicata~~ (V.0.105.0, controllata in V.0.120.0: non c'è la Terza), ~~Calabria~~ (V.0.120.0), ~~Sicilia~~ (V.0.121.0), ~~Sardegna~~ (V.0.122.0). Dove Promozione e Prima sono parziali si completano nello stesso giro.
  - **Estero:** un paese alla volta, dalla prima categoria ancora generata in giù (`GEN` in `tools/build_world.py`), fin dove le federazioni pubblicano i gironi. ~~Prima va misurato il peso~~ (V.0.125.0). ~~Inghilterra~~ (V.0.125.0, fino allo Step 7), ~~Scozia~~ (V.0.126.0), ~~Germania~~ (V.0.127.0, fino al sesto livello; il settimo quando ci saranno gli elenchi), ~~Spagna~~ (V.0.128.0, fino al sesto livello; da aggiungere Ceuta e Melilla), ~~Francia~~ (V.0.129.0, fino al settimo; il Régional 3 si può aggiungere). ~~Portogallo~~ (V.0.130.0, fino all'ottavo; serie distrettuali da aggiornare al 2026/27). ~~Olanda~~ (V.0.131.0, completa fino al decimo; classi 2-5 da aggiornare al 2026/27). ~~Belgio~~ (V.0.132.0, completo fino al nono; in Vallonia seconda, terza e quarta provinciale da aggiornare al 2026/27). ~~Turchia~~ (V.0.133.0, fino al sesto; mancano cinque province, la 1. e la 2. Amatör). ~~Svizzera~~ (V.0.134.0, fino al nono, completa). ~~Austria~~ (V.0.136.0, fino all'ultimo livello di ogni regione; Tirolo da ricontrollare, colori da completare). ~~Grecia~~ (V.0.138.0, fino all'ultimo livello di ogni federazione; una quarantina di zone da portare al 2026/27, colori da completare). Paesi piccoli: ~~Israele~~ (V.0.155.0, completo), Finlandia (V.0.155.0, fino al quinto; restano Nelonen e Vitonen), ~~Estonia~~, ~~Islanda~~ e ~~Georgia~~ (V.0.152.0), gli altri dal quarto livello in giù dove ci sono gli elenchi. Repubblica Ceca: ~~terza e quarta serie~~ (V.0.139.0); dalla quinta in giù serve il permesso di fotbalunas.cz. ~~Danimarca~~ (V.0.156.0). ~~Croazia~~ (V.0.157.0). ~~Ucraina~~ (V.0.172.0, manca Dnipropetrovs'k). ~~Brasile~~ (V.0.175.0). ~~Argentina~~ (V.0.176.0, fino al sesto; restano le leghe senza elenco pubblico). ~~Polonia~~ (V.0.177.0, fino all'ottavo; Klasa A da completare con i gironi reali). ~~Serbia~~ (V.0.178.0, fino al sesto; leghe della Vojvodina e del sud-est da aggiornare). ~~Romania~~ (V.0.179.0, fino al quinto; la Liga V reale resta da raccogliere). ~~Norvegia~~ (V.0.180.0, fino al sesto; la 5. divisjon reale resta da raccogliere). ~~Svezia~~ (V.0.181.0, fino alla Division 5; i gironi reali di Division 4 e 5 e i livelli sotto restano da raccogliere). ~~Messico~~ (V.0.182.0, fino al quinto; le leghe statali reali restano da raccogliere). ~~Giappone~~ (V.0.183.0, fino al settimo; i campionati prefettizi reali restano da raccogliere). ~~Stati Uniti~~ (V.0.184.0, fino al quinto; la Division 1 della UPSL e le leghe statali restano da raccogliere). ~~Arabia Saudita~~ (V.0.185.0, fino al quinto; la Fourth Division reale resta da raccogliere). Poi gli altri. Dopo i primi paesi grandi: i campionati dei paesi non seguiti «dormono», per tenere leggeri settimane e salvataggi. Da aggiornare: York League e North Riding League (elenco 2024/25). ~~Ventinove paesi piccoli, prime divisioni e quattordici seconde~~ (V.0.145.0).
- **Dalle note del 24/12:** ~~il mercato di allenatori e dirigenti; da calciatore il prestito al posto della cessione~~ (V.0.91.0).
- ~~**Tattica come in FM27 (nota del 23/12)**~~ (V.0.69.0). Da allargare: ~~istruzioni per la nazionale (CT)~~ (V.0.77.0), ~~per l'Under 21 e le giovanili fino all'Under 15~~ (V.0.78.0); ~~da calciatore le istruzioni del mister che ricevi (ruolo e compiti) e quanto le rispetti; avversari IA con istruzioni proprie visibili nel prepartita; partitella titolari contro riserve per provare le istruzioni~~ (V.0.79.0); ~~schemi sui calci piazzati disegnati nella partita 2D~~ (V.0.81.0, gli angoli).
- **Attività extra del personaggio (nota del 23/12, analisi in STUDIO-ATTIVITA.md):** ~~fase A~~ (V.0.70.0); ~~fase C, la scuola calcio vera~~ (V.0.71.0); ~~fasi B e D~~ (V.0.75.0). Fase B: leve e 8-10 imprevisti con memoria per ogni tipo. Fase C: la scuola calcio vera (iscritti per annata, istruttori con patentino, campo del Comune, riconoscimento FIGC, affiliazione a un club con premio di formazione, talenti nel settore giovanile, figli iscritti). Fase D: collegamenti (maglie del club al negozio, bar dei tifosi, fisco, ragnatela).
- **Lo staff che lavora davvero e gli organigrammi per livello (nota del 23/12, studio in STUDIO-STAFF.md):** ~~mandato, settimana di lavoro, effetti, punto del mister, intervallo, curriculum~~ (V.0.72.0); ~~organigrammi per livello, il mister che ti porta con sé, i compiti dello staff scelto da capo, la società per livello~~ (V.0.73.0). Dettagli: da vice, collaboratore o specialista il capo ti dà un mandato a inizio stagione (pochi compiti precisi in Serie A, tanti nei dilettanti); ogni settimana hai le tue sedute e quello che produci entra nella squadra (fase difensiva, palle inattive, report sull'avversario, carichi, portieri); il capo valuta, delega o si scontra; in partita leggi la gara e proponi al capo; il lavoro scrive un curriculum. Poi gli organigrammi dello staff per categoria (ruoli sommati nei dilettanti) e quelli della società (da DS solo in A, DS e DG in D, tuttofare in Promozione), con segretario, team manager, SLO, addetto stampa, magazziniere come personaggi.
- **Media più credibili (nota del 23/12):**
  - ~~**Un freno ai cambi nelle redazioni.**~~ (V.0.75.0) Oggi (V.0.47.0) ogni anno cambiano direttore (12%), vicedirettore (8%), caporedattore (10%), ogni inviato (10%) e l'opinionista (15%). Con più testate che ti seguono, i cambi arrivano praticamente ogni stagione. Va rallentato:
    - un minimo di permanenza (3-4 stagioni);
    - probabilità basse che crescono con gli anni nel ruolo (un direttore resta tipicamente 5-8 anni);
    - cambi a catena solo quando qualcuno se ne va davvero;
    - in Rassegna stampa solo i cambi che ti riguardano: chi ti segue, chi ti ha intervistato, chi ha un rapporto con te.
  - ~~**Le TV.**~~ (V.0.76.0) Le emittenti come redazioni vere, con un organigramma: direttore, conduttori delle trasmissioni, telecronisti, bordocampisti, opinionisti fissi (ex calciatori e allenatori, tra cui tu, V.0.61.0). Sono nazionali, regionali e locali secondo la categoria, ognuna con le sue rubriche (il talk del lunedì, la trasmissione del sabato sui dilettanti). Ognuna ha un rapporto con te: interviste, inviti in studio, critiche e polemiche che pesano su fiducia e morale.
  - ~~**I social network.**~~ (V.0.76.0)
    - Gli account ufficiali dei club.
    - I profili dei giornalisti, con lo stesso rapporto che hai con le loro testate.
    - I tifosi creator e gli influencer (pagine di tifosi, youtuber, podcaster), con il loro seguito.
    - Le tendenze del momento: un tuo gol virale, una polemica, il fantacalcio.
    - Il tuo profilo, con follower che crescono con risultati e comportamento. Un post sbagliato diventa un caso.

    Tutto si collega con il feed social della V.0.36.0 e con la ragnatela delle conseguenze.
- **Dalle note del 23/12 (studio delle alternative, vedi STUDIO-ALTERNATIVE.md):** ~~agenda unica e feste~~ (V.0.67.0); ~~la ragnatela causa-effetto (registro delle scelte letto da tutti i sistemi, promesse controllate, squadre che ricordano, il passato che torna)~~ (V.0.68.0; ~~allargata a stampa, procuratori e spogliatoio~~ V.0.93.0); ~~proprietario e presidente come figure distinte o coincidenti~~ (V.0.74.0); ~~trattative a fasi nel tempo e rapporti fra club~~ (V.0.89.0, con tutte le clausole stile FM); ~~rivale personale da calciatore~~ (V.0.87.0); ~~patrimonio personale separato dal club~~ (V.0.90.0); ~~promesse di inizio stagione~~ (V.0.87.0); ~~il Comune nei dilettanti~~ (V.0.92.0); ~~profili di crescita~~ (V.0.87.0, del protagonista); partita: ~~schemi sui calci piazzati~~ (V.0.81.0), ~~avversario che cambia tattica durante la gara, personalità dei giocatori in campo, meteo che fa scivolare~~ (V.0.88.0).
- **In coda (20/12):** allineare il mondo delle nazionali a tutte le funzioni del mondo club: ~~tabellino, staff della nazionale, conferenze stampa del CT, rapporti con i giocatori (umore, colloqui), osservatori per i convocabili, soste nell'agenda~~ (V.0.65.0); ~~statistiche e premi delle nazionali, Under 21 allenabile~~ (V.0.66.0); ~~la partita della nazionale in 2D con prepartita~~ (V.0.77.0).
- **Dalle note del 19/12 (prossime versioni):** ~~sorteggio dei calendari di campionato; allenamento con il calendario mensile stile FM~~ (V.0.45.0); ~~Deadline Day vero e interviste più ricche~~ (V.0.46.0); ~~testate giornalistiche per paese con le redazioni~~ (V.0.47.0); ~~le nazionali in tutte le modalità e l'organigramma federale~~ (V.0.48.0); ~~orientamento del personaggio dalla creazione~~ (V.0.50.0); ~~studio di PC Calcio e Scudetto~~ (V.0.51.0, vedi STUDIO-PCCALCIO-SCUDETTO.md; da lì: ~~Hall of Fame delle leggende e ragazzi prodigio, «vai avanti fino a…»~~ (V.0.98.0), ricerca giocatori con filtri (c'era già da DS e allenatore) e ~~notizie filtrabili~~ (V.0.99.0), ~~conoscenza parziale dei valori~~ (c'era già nel mercato: la colonna «Conosci»), ~~editor ed esporta/importa~~ (editor dal Menu dalla V.0.39.0, salvataggi esportabili), ~~merchandising e servizi dello stadio~~ (V.0.99.0)); ~~nome e logo definitivi del gioco~~ (V.0.52.0: Novanta); ~~il contorno meno «partita centrico»~~ (V.0.53.0 tempo libero, sponsor e media; V.0.54.0 agenda, casa, attività); ~~calcio femminile~~ (V.0.56.0); ~~calcio a 5 e beach soccer (passaggi da 11 a 5 e viceversa, più probabili a fine carriera)~~ (V.0.63.0 per il calciatore; da fare allenatore e dirigente); ~~iscrizioni del settore giovanile~~ (V.0.55.0); ~~ruoli di staff di FM27 giocabili da allenatore e dirigente~~ (V.0.64.0).
- **Dalle note del 20/12:** ~~coppe: sorteggio prima della settimana della partita~~ (V.0.57.0); ~~interazioni legate al momento (crisi: riunione di spogliatoio; serie positiva: elogi)~~ (V.0.60.0; ~~allargate a giovani e amici~~ V.0.80.0); ~~simpatie e antipatie per club e persone che pesano davvero~~ (V.0.62.0); ~~risposte con la motivazione~~ (V.0.58.0); ~~al procuratore anche il target, per ogni personaggio; la società chiede al capitano e ai senatori cosa pensano dell'allenatore prima di esonerarlo~~ (V.0.59.0); ~~la «domenica diversa»~~ (V.0.57.0); ~~obiettivi della società per la squadra e per i singoli, paracadute~~ (V.0.58.0); ~~cambio del ruolo principale; trequartista nel 4-2-3-1; distanza «NaN km»; offerte dopo la firma~~ (V.0.57.0); ~~dirigenti e tifosi che provano a farti cambiare idea su ritiro o trasferimento~~ (V.0.60.0); ~~il ritorno in Italia che sposta anche la famiglia~~ (V.0.57.0).
- ~~**Riforme dei campionati**~~ (fatto, V.0.41.0). Dati dei dilettanti: ~~paese vero dei club, Prima di Lombardia, Liguria, Sardegna, Sicilia e Molise, Seconda della Sardegna~~ (V.0.95.0); ~~Prima del Veneto~~ (V.0.101.0); ~~Prima, Seconda e Terza del Friuli Venezia Giulia~~ (V.0.102.0); ~~Promozione, Prima, Seconda e Terza del Trentino-Alto Adige~~ (V.0.103.0); ~~Prima e Seconda dell'Umbria~~ (V.0.104.0); ~~Prima e Seconda della Basilicata~~ (V.0.105.0); ~~Seconda del Veneto~~ (V.0.106.0); ~~Seconda della Lombardia~~ (V.0.107.0); ~~allargare Seconda e Terza~~ (V.0.108.0); ancora da raccogliere: Seconda delle altre regioni, Terza regione per regione; partite da CT in 2D; campionati giovanili esteri per le seconde divisioni.
- **Dallo studio FM27 e dalla vita quotidiana (12/12, dettagli in STUDIO-FM27.md):** ~~V.0.33 settimana tipo, familiarità tattica e adesione dei giocatori, riunione mensile dello staff~~ (fatto); ~~V.0.35 meteo, campi impraticabili, rinvii e recuperi infrasettimanali, sintetico~~ (fatto); ~~V.0.36 feed social, stampa locale anche nei dilettanti, matchday social, rapporti con la curva~~ (fatto); ~~V.0.37 Deadline Day e sorteggi animati, report di metà e fine stagione, Top 11 e Top 50 giovani~~ (fatto); ~~V.0.38 presidente: lavori allo stadio, sponsor di paese, volontari, cena sociale, debiti con conseguenze (blocco mercato, penalizzazioni, mancata iscrizione)~~ (fatto); ~~poi protocollo commozioni, indicazioni dalla panchina, modalità procuratore, editor leggero~~ (fatto in V.0.39.0); riforme dei campionati.
- **Grafica (studio del 16/12, dettagli in STUDIO-GRAFICA.md):** ~~fondamenta (token, barra/stelle/attributi unici)~~ (V.0.40.0; mancano chip e pulsanti unici e il font Inter incorporato), ~~icone SVG al posto delle emoji e logo GPverse~~ (V.0.41.0, menu, posta e tabellini; restano emoji in altre pagine), ~~stemmi e maglie nuove con schede giocatore stile FM~~ (V.0.42.0; manca la sagoma del volto), ~~cruscotto e telefono (menu in basso, tabelle a schede)~~ (V.0.43.0). ~~Restano: sagoma del volto, chip e pulsanti unici, font incorporato~~ (V.0.94.0); resta qualche emoji nelle cronache e nei testi.
- **Le decisioni hanno conseguenze (richiesta del 10/12, fatto in V.0.26.0 per il calciatore, in V.0.26.1 per allenatore e DS, allargato in V.0.29.1):** oggi le scelte negli imprevisti, nei colloqui e nelle conferenze danno soprattutto punti (fiducia +5, morale -3…). Devono avere anche conseguenze vere, positive o negative, che arrivano dopo: un compagno che ti ricorda il favore e ti difende, un mister che ti fa giocare la partita importante, un giornalista che ti attacca alla prima occasione, una multa che diventa un caso, uno sponsor che arriva o se ne va, un infortunio per aver forzato. Catene di eventi che nascono dalle scelte, in tutte le modalità.
- **Rapporti che durano negli anni (richiesta del 10/12, fatto in V.0.26.0 e V.0.26.1):** l'amicizia con un compagno (o la rivalità, o il rapporto con un allenatore o un dirigente) ha una forza che resta anche quando le strade si dividono: ci si sente, ci si rivede (partite da avversari, cene, matrimoni), l'amico ti segnala alla sua nuova società o ti chiama quando diventa allenatore o DS; un rivale o un allenatore con cui hai litigato può chiudertela. Il rapporto si consuma se non lo curi e si rinforza se lo coltivi. In tutte le modalità.
- **Dalle prove da DS (5/12), in ordine di lavoro:**
  - ~~V.0.20.1 — il DS in stagione~~ (fatto): riunioni con l'allenatore (indicazioni, confronto, «fallo giocare in Coppa Italia per valutarlo»), rosa del DS con tutti i dati (stanchezza, stress, ultime 5 pagelle, media voto, statistiche, attributi), settore giovanile visibile, osservatori in giro per il mondo in qualsiasi momento, tabella del mercato per stagione (acquisti e cessioni) e storico del club; svincolati e acquisti meno facili (oggi si pescano troppi fenomeni); prima e seconda squadra: la prima pesca dalla seconda e le manda giocatori in prestito, un solo presidente per tutte e due; controllo del passare degli anni da DS (tra 67 e 68 anni sembrano passate 7-8 stagioni).
  - ~~V.0.20.2 — giocatori più ricchi~~ (fatto): stile di gioco oltre alla posizione (difensore che marca o che imposta, regista, incursore, punta di peso…) in Cerca giocatori e in Tattica; prima e seconda nazionalità; iniziale del nome per gli omonimi in formazione e tabellino; capitano e vice nelle formazioni; storico di carriera più corposo per tutti; notizie quando ritrovi un ex compagno, allenatore o dirigente con cui hai passato tanto tempo.
  - ~~V.0.21 — partita 2D rifatta~~ (fatto).
  - ~~V.0.22 — più squadre~~ (fatto; i gironi reali di Promozione e categorie inferiori sono ancora di più: si può crescere ancora).
- ~~**Vivaio vero**~~ (fatto, V.0.25.0).
- **Note di gioco dell'8/12** (in lavorazione): partita (comandi nel riquadro del prepartita, icone, campo in scala con il formato, una sola pagella, cronaca dal vivo scorrevole con il cognome, come nascono i gol, tempi nell'attività di base, cambi visibili), arbitri per categoria (VAR, terna, arbitro solo, dirigente arbitro, autoarbitraggio, guardalinee di parte), annuncio della partita in Posta con formazioni e scelta guarda/risultato e secondo messaggio con tabellino e pagelle, nessun processo in parallelo, vivere la partita da infortunato o squalificato, ~~interesse dei club a livelli, ex compagni con dove e ruoli, extra di allenamento e caratteristiche, procuratori con nome e recensioni e mandato al procuratore~~ (fatto, V.0.25.3), ~~imprevisti di vita~~ (fatto, V.0.25.3), ~~osservatori e offerte dall'estero~~ (fatto, V.0.25.5), ~~figure della società da allenatore~~ (fatto, V.0.25.4).
- **Il cuore manageriale:** come in FM la partita è il momento in cui si vede il lavoro, ma il gioco va allargato soprattutto fuori dal campo (staff, dirigenza, rapporti, mercato, vita): le prossime versioni spostano il peso lì. Fatto finora: persone della società (V.0.25.4), umore e colloqui (V.0.25.5); fatti anche gerarchie, riunioni di staff, colloqui e rinnovi legati all'umore per il DS (V.0.25.8); presidente nello spogliatoio, promesse all'acquisto e capitano (V.0.25.9).
- ~~**V.0.23.1 — nazionali**~~ (fatto): nazionali di tutti i paesi con le loro competizioni (qualificazioni, Mondiali, Europei, Coppa America, Coppa d'Africa, Nations League…) e le pause dei campionati nelle date FIFA e durante i tornei, dove e quando ci sono.
- ~~**V.0.24 — i campionati del mondo dai dati raccolti**~~ (fatto).
- **Per tutti i paesi, alla lunga:** (V.0.96.0: un livello in più ovunque; V.0.97.0: all'estero fino all'ultima categoria, con alcuni gironi per livello) tutti i campionati fino al gradino più basso dei dilettanti e tutti i livelli del settore giovanile (realismo e scouting). Raccolta dati in corso: categorie inferiori (Step 3-4 inglesi, Tercera Federación, Regionalliga, National 2-3…), seconde e terze divisioni dei paesi con la sola prima, campionati giovanili di ogni paese e dell'Italia (Primavera 1-2-3, Under 18-14, regionali e provinciali).
- **Poi:** tutti i campionati del mondo, uno alla volta. **Per ognuno lo stesso lavoro fatto per l'Italia:** piramide completa con le categorie inferiori e i gironi (numeri vicini a quelli reali), club veri con nome modificato o nomi veri dove si può, regole di promozione e retrocessione del paese, coppe nazionali, settori giovanili, seconde squadre dove esistono, mercato con le sue date, statistiche e premi.
- **Vita di squadra, seconda parte:** ~~conferenze stampa per DS e presidente~~ (fatto, V.0.27.1); ~~vita fuori dal campo (famiglia, scuola e lavoro nei dilettanti, fidanzata/o e figli, trasferimenti che pesano sulla famiglia)~~ (fatto, V.0.27.0); amicizie che ti seguono in altre squadre e ex compagni che ritrovi da allenatore o dirigente; rapporti con staff, dirigenti e giornalisti; ~~saluti a fine carriera~~ (fatto, V.0.27.1).
- **Altri paesi, seconda parte:** ~~panchine e scrivanie all'estero (allenatore, DS)~~ e ~~allenare una nazionale~~ (fatto, V.0.28.0; presidente di un club estero in V.0.29.0), terze divisioni e ~~giovanili estere~~ (fatto in V.0.30.0 per le prime divisioni dei sei paesi principali), altri campionati (Belgio, Scozia, Turchia, Sudamerica), giocatori stranieri in Italia con la loro nazionalità.
- **Dati:** ~~completare Eccellenza e Promozione~~ (fatto in V.0.30.1; in V.0.30.2 Promozione di Sardegna e Marche, Prima Categoria di Marche, Puglia e Toscana). In V.0.30.3 Promozione di Lombardia, Calabria, Sicilia e Abruzzo e Prima di Calabria e Abruzzo. In V.0.31.0 la piramide con 52/96/96/64 gironi e altri ~980 club (Emilia-Romagna, Toscana, Campania; Terza lombarda). Restano: Prima e Seconda di Piemonte, Liguria, Lazio, Marche, Abruzzo, Molise, Puglia, Calabria, Sicilia, Sardegna; la Terza regione per regione.
- Più avanti: anagrafe anche per le squadre allenate, ~~finanze di tutte le società~~ (V.0.100.0, i club italiani), gironi dilettanti regionali reali.
- **Dalle note del 26/12 (in coda):**
  - ~~**Revisione da cellulare.** Le pagine Famiglia e amicizie, Carriera e Allenamenti si vedono male da smartphone: vanno riviste per lo schermo stretto, e poi controllate tutte le altre, in ogni modalità.~~ (V.0.123.0)
  - ~~**Sempre un tasto per uscire.** A volte, aprendo un club o un personaggio (PNG), manca il pulsante per chiudere la schermata: ogni scheda deve averlo, sempre visibile, da cellulare e da PC.~~ (V.0.123.0)
  - ~~**La pagina resta dov'è.** In qualsiasi schermata, cliccando un'azione l'app torna in cima (esempio: in Vita passi una giornata con tuo padre e devi riscendere per scegliere il familiare dopo). Dopo un'azione lo scorrimento resta dov'era; si torna su solo cambiando pagina. Da cellulare e da PC.~~ (V.0.123.0)
  - ~~**Azioni di gruppo con parenti e amici.** Oggi ci sono solo azioni individuali: poter selezionare più parenti o più amici (o «tutta la famiglia») e fare una cosa insieme, con effetti su ognuno e tra di loro.~~ (V.0.124.0)
  - ~~**Le relazioni che evolvono.** Manca l'evoluzione delle amicizie: conoscente, amico, amico vero, oppure una storia d'amore, con tappe, alti e bassi, allontanamenti e ritorni. Da ripensare insieme alla pagina Vita.~~ (V.0.124.0)
- **Dalle note del 27/12 (in coda):**
  - ~~**La partita da un dispositivo all'altro.** Un secondo repository «dati», privato, dove il gioco salva e rilegge la partita. I salvataggi si criptano prima dell'invio (come in `tools/cripta_salvataggio.js`); ogni dispositivo ha la sua chiave d'accesso a GitHub, limitata a quel solo repository, inserita a mano e mai scritta nel codice. Da decidere cosa fare se due dispositivi hanno partite diverse: si avvisa e si sceglie, senza sovrascrivere da soli.~~ (V.0.140.0)
  - ~~**Meno cambi in redazione e meno passaggi di società.** Sono ancora molti più che nella realtà, nonostante il freno della V.0.75.0. Prima si misura (quanti all'anno, per redazione e per club, su 20 stagioni simulate), poi si confronta con i dati veri e si correggono le probabilità, in tutte le modalità.~~ (V.0.160.0)
  - ~~**L'aspetto del personaggio.** Alla creazione si sceglie il volto, che invecchia con il personaggio.~~ (V.0.161.0, `js/aspetto.js`) Resta: barba e taglio da cambiare a piacere sullo stesso volto (servono ritratti nuovi, a neuroni); «scatta una tua foto», adattata allo stile del gioco: la foto resta sul dispositivo se non si dice di sì a un invio.
  - ~~**Studio: World League Football.** Analizzare il possibile rivale di Football Manager e capire quali idee servono a Novanta.~~ (gennaio 2027, STUDIO-ALTERNATIVE.md §9-10: da qui il ritmo di gioco, la preparazione dell’avversario, il pacchetto nomi)
  - ~~**Studio: le alternative a FM (elenco da alternativeto.net).** DanFootball, Manager League, Bygfoot Football Manager, Goal Legends, Soccer Manager, SCM - Soccer Club Manager, Project XI, Eleven Kings, Fifa Manager, Catenaccio Football Manager, Dinasty XI, Tattorn Football Manager, PManager. Per ognuna: funzioni utili, cosa abbiamo già (vedi STUDIO-ALTERNATIVE.md), cosa conviene fare. Si prendono le idee, non testi, grafica o marchi.~~ (gennaio 2027, STUDIO-ALTERNATIVE.md §9-10: da qui il ritmo di gioco, la preparazione dell’avversario, il pacchetto nomi)
  - ~~**I momenti difficili della vita.**~~ (fatto, V.0.144.0, V.0.150.0 e V.0.154.0; resta fuori la morte del partner) Oggi ci sono solo influenze, infortuni, amici in difficoltà e storie con alti e bassi: manca il resto. In tutte le modalità, e per tutte le persone vicine (famiglia, partner, amici, compagni), non solo per il protagonista:
    - **malattie** più o meno leggere, con cure, tempi, ricadute e guarigioni; anche il disagio psicologico, con l'aiuto di chi sta vicino o di uno specialista;
    - **lutti**: nonni e genitori che invecchiano, un addio improvviso, il permesso dal club, il minuto di silenzio, gli anniversari, l'eredità;
    - ~~**tradimenti** (tuoi o subiti) scoperti subito, dopo anni o mai, con il perdono possibile~~ (fatto, V.0.144.0 e V.0.150.0);
    - **crisi, separazioni e divorzi**: casa, soldi, affidamento dei figli, amici che si schierano;
    - **nuovi compagni e famiglie allargate**: il nuovo partner tuo, di un genitore o dell'ex, i figli di entrambi;
    - **conseguenze che durano**: morale, rendimento, bilancio, rapporti, giornali e social, collegate al registro delle scelte. Eventi rari e proporzionati all'età, raccontati con rispetto, e un'opzione per ridurli o spegnerli.
  - **Per ultimo, il 3D.**
- **Dalle note del 29/12, in ordine di lavoro:**
  - ~~**Eventi pesati per età e ruolo**, coppiette a 13-14 anni, amicizie che diventano amore, la regione della Rappresentativa.~~ (V.0.141.0)
  - ~~**Le origini.** Alla creazione paese e città di nascita e di residenza, non solo l'Italia, e una seconda nazionalità, con effetti veri.~~ (V.0.142.0) Resta: le rappresentative regionali, la scuola e gli esami degli altri paesi; il posto da extracomunitario anche nel mercato di DS e presidenti e delle IA; l'ambientamento di un allenatore o dirigente straniero in Italia.
  - ~~**Il peso dei campionati.** Ogni campionato ha una forza, confrontabile fra paesi: per le offerte, il mercato, allenatori, DS e procuratori, gol e presenze.~~ (V.0.143.0)
  - ~~**Nomi da ripulire** nei campionati esteri, con la rinomina nelle partite già iniziate.~~ (V.0.145.0)
  - ~~**I paesi davvero piccoli**, almeno la prima divisione con i club veri: è lì che chi fatica in Serie C gioca in Serie A.~~ (V.0.145.0)
  - ~~**La vita segue l'anno solare**, non la stagione sportiva.~~ (V.0.145.0)
  - ~~**Elisa è Elisa.** L'amica con cui ti metti insieme deve restare la stessa persona, non un doppione; partner ed ex con foto, cognome e scheda.~~ (V.0.146.0)
  - ~~**Ogni notizia ha una firma credibile.** Chi scrive in Posta ha nome e cognome, e può mandare solo ciò che gli compete.~~ (V.0.146.0)
  - **Il sesso del protagonista.** Da chiarire con Paolo se si vuole anche una protagonista (calcio femminile: campionati, club e nazionali propri) o solo eventi che tengano conto del sesso delle persone.

## Note tecniche
- JavaScript puro, nessuna libreria. PWA installabile con icona. GitHub Pages.
- Versione in `GAME.version`. Formato V.maior.minor.patch.
- Persone di fantasia, città reali. Club professionistici reali con nome modificato; club dilettanti con il nome vero (organici 2026/27).
