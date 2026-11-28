# GP Calcio (titolo provvisorio) — documento di design · GPverse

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

## Roadmap
- **V.0.3.0 — Allenatore, la gavetta.** Licenza D (prerequisito della UEFA C). UEFA C: 18 anni e Licenza D. UEFA B: UEFA C, 23 anni, 6 mesi da allenatore o vice dopo la C. UEFA A: graduatoria a Coverciano con punteggi per carriera da calciatore (35) e da allenatore (40), titoli e qualifiche. UEFA PRO: 30 anni, UEFA A e 8 mesi da allenatore dopo la A. Il percorso: collaboratore nelle giovanili, vice, primo allenatore. Ogni categoria richiede la licenza giusta.
- **V.0.4.0 — Dirigente.** Corso da Direttore Sportivo, DS e DT: mercato, osservatori, budget.
- **V.0.5.0 — Presidente.** Bilancio, stadio, tifosi, nomine. Offerte più probabili dove eri un idolo.
- **V.0.6.0 — Altri paesi.** Leghe estere con le loro categorie giovanili (Spagna prebenjamín→juvenil, Inghilterra U-age…), trasferimenti all'estero, nazionali.
- Più avanti: rose complete con giocatori generati, partita in 2D, vita privata (scuola, lavoro, famiglia), media, gironi dilettanti regionali reali.

## Note tecniche
- JavaScript puro, nessuna libreria. PWA installabile con icona. GitHub Pages.
- Versione in `GAME.version`. Formato V.maior.minor.patch.
- Club e persone di fantasia, città reali.
