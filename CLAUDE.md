# Novanta · GPverse — istruzioni per Claude Code

Gioco di calcio «una vita intera» di Paolo (GPverse). Il protagonista può essere calciatore (dai Piccoli Amici al ritiro), allenatore, dirigente/DS, presidente o procuratore. PWA in JavaScript puro, nessun framework e nessuna build obbligatoria: si apre `index.html`.

## Regole di Paolo (sempre)
- **Rispondi sempre in italiano.**
- **Marchio GPverse**: ogni file inizia con un commento che lo firma (`/* GPverse · Novanta — … */`); nell'app compare GPverse (titolo, messaggi «GPverse»).
- **Versione V.major.minor.patch** (oggi V.0.185.0). All'avvio, se la versione è cambiata, l'app mostra le novità (`GP_NEWS` in `js/ui.js`).
- **Ogni funzione deve funzionare in tutte le modalità** (calciatore, allenatore, DS/dirigente, presidente, procuratore) o essere chiaramente limitata a una.
- **App leggera**: niente librerie, attenzione alle prestazioni (migliaia di club, settimane simulate in un attimo). Le categorie basse e i paesi non seguiti sono «solo risultati» (`lgMode` in `js/db.js`); anche con «Tutto giocato» le rose si fermano a `LG_DEEP`.
- **Errori parlanti in tutte le app GPverse**: ogni errore dà a Paolo un codice (`NV-0.139.1-401-32.386`; 1xx connessione, 2xx dispositivo, 3xx salvataggio, 4xx programma). Sta in `js/errori.js` (autonomo, primo script; nelle altre app si copia e si cambia `GP_ERR_APP`). Quando Paolo manda un codice: `node tools/errore.js CODICE`. Mai un `catch` muto su ciò che blocca il giocatore: si chiama `gpErr(numero, errore)`; un tipo nuovo si aggiunge a `GP_ERR`. Il 203 avvisa solo se `gpCrollo` riconosce un crollo vero (stessa scheda ripartita, o due volte lo stesso punto pesante); altrimenti resta nel registro (V.0.173.0).
- I testi del gioco sono in italiano naturale, senza emoji superflue (si usano le icone `uiIcon`).
- Dopo ogni versione si dice «aggiornato», mai «pubblicato».

## Struttura
- `index.html` carica gli script **in ordine** (in fondo: … `rivale, campo, execui, trattative, patrimonio, panchine, comune, letture, volto, dati, hof, merch, conti, affetti, ragazzi, legami, persone, pesi, citta, origini, forza, contratto, tentazioni, momenti, scheda, gemelli, aspetto, nascita, radici, regioni, dove, passaggi, tessere, finestre, insieme, mandato, fiamme, storia, cerchia, segreto, somiglia, legenda, sincro, schermo`; `schermo.js` resta sempre ultimo). I file sono script classici: le `function` dichiarate sono globali e si possono riassegnare.
- `js/engine.js` motore (stato `S`, `GAME`, settimane: 1 = 1° settembre, `END_WEEK` 40 fine stagione, `JULY_W` 44); `js/data.js` dati italiani (`TIERS`, club, `AMA_CLUBS`); `js/wdata.js` campionati esteri **generato** da `tools/build_world.py` (non modificarlo a mano); `js/db.js` anagrafe giocatori (`DB`), mercato delle IA; `js/ui.js`, `js/coachui.js`, `js/execui.js` interfacce (`VIEWS`/`BIND`, `CVIEWS`, `XVIEWS`/`XBIND`); `js/flow.js` il flusso della settimana (posta → partita → avanti).
- Le novità recenti stanno quasi sempre in un file proprio che **avvolge** funzioni esistenti:
  ```js
  if (typeof fn === 'function') { const _fn = fn; fn = function () { const r = _fn.apply(this, arguments); /* … */ return r; }; }
  ```
  Proteggi sempre con `typeof` ciò che viene dai file di interfaccia: i test non li caricano.
- **Nomi globali**: prima di dichiarare una funzione nuova controlla che il nome non esista già (`grep -n "function nome" js/*.js`). Un doppione ha già rotto «Vai al risultato» (V.0.96.0).
- `DESIGN.md` è il documento di progetto: una sezione per versione, poi `## Roadmap` (le cose fatte si barrano con `~~ ~~`). Gli `STUDIO-*.md` sono studi di riferimento.

### Aggiungere un file js
1. tag `<script src="js/nuovo.js"></script>` in `index.html` nel punto giusto;
2. aggiungerlo a `FILES` in `sw.js`;
3. aggiungerlo alle liste di `tests/audit.js`, `tests/dd.js`, `tests/cm.js` (dopo il file che lo precede), **se non è un file di sola interfaccia**.

### Eventi del calciatore (V.0.141.0)
Ogni situazione nuova dice per chi è: età minima e massima in `when` (o in `EV_AGE`, `js/pesi.js`), ruolo con `evR`, fascia d'età con `evB`. I testi devono reggere per un minorenne (niente guida, multe, alcol, viaggi da solo) e accordarsi con `d.g` (gli/le). Le storie fra minorenni sono solo fra coetanei, in `v.cotta` (`js/ragazzi.js`), sempre tenere e pulite; `v.partner` è per gli adulti.

### Origini (V.0.142.0)
Il protagonista può crescere ed essere cittadino di qualunque paese (`js/origini.js`): mai dare per scontata l'Italia. Società «vicine» o «del paese» si chiedono con `orSoc()`, `orSocY()` (dove gioca), `orCasa()`, `orVac()`, `orNear()` (dove abita), non con `itc()`; le distanze con `orKm(a, b)`; la Nazionale è `orNaz()`; casa e luoghi portano sempre `nat`. Nei testi `orArt(codice)` dà il paese con l'articolo. Dopo aver aggiunto club esteri si rifà `js/citta.js` con `tools/build_citta.py`.

### Peso dei campionati (V.0.143.0)
Per confrontare squadre e campionati di paesi diversi si usa `js/forza.js`, mai `c.tier` (per un club estero è solo la categoria italiana più vicina): `wlOf(club)` forza, `wlAt(tabella, club)` per i valori per categoria, `wlPick(lista, peso)` con `wlW` per scegliere chi si fa avanti.

### Legami (V.0.144.0)
`js/legami.js`: un figlio nuovo porta sempre `con` (nome dell'altro genitore); «un altro figlio» si dice solo se `lgOurs(pa).length`; chi vive con te lo dice `lgConTe(f)`, dove abiti `lgCasa()`. Una storia finisce con `v.ex` + `v.partner = null` (o `lgBreak(perché)`): al resto pensa `lgSync()`. Tradimenti e storie di una notte solo fra maggiorenni, testi sobri.

### Tentazioni e crisi (V.0.150.0)
`js/tentazioni.js`, solo adulti in coppia, tutte le modalità: `v.flt` messaggi in corso, `v.tra` tradimento taciuto, `v.cri` dubbio sull'orientamento taciuto (`to` = verso chi). Finché c'è un segreto `tnPeso()` toglie morale, condizione o fiducia; `tnRep(d)` muove reputazione e fiducia nella modalità in corso. L'orientamento in coppia cambia solo con l'evento `tn_crisi` (anche dal pulsante in Vita), da single con il menu.

### Momenti difficili (V.0.154.0)
`js/momenti.js`, tutte le modalità: malattie, lutti, separazioni, nuovi compagni; `v.mmo` è la frequenza scelta dal giocatore (2 = spenti: niente eventi nuovi). Mai dare per scontati entrambi i genitori: si guarda `VF().fam.gen`. Nozze e figli dipendono da `vpSame(pa)` e `vpRito(pa)`: mai chiesa o gravidanza per due persone dello stesso sesso.

### La scheda delle persone (V.0.158.0)
`js/scheda.js`: prima di scrivere un testo su qualcuno si chiede alla sua scheda, `pgOf(tipo, o)` (tipi `gen fr kid pa co am ps ex`): `pgConTe` vivete insieme?, `pgCasa` dove vive, `pgOcc` cosa fa, `pgNo` perché non può venire. Mai «lavora», telefonate o visite scritti a mano senza guardarla. Un dato nuovo su una persona si aggiunge lì. Gemelli in `js/gemelli.js`: `o.gm` il tuo, `o.gf` l'altro gemello, `o.om` identici; prova con un quarto numero (`node tests/schede.js 5 12 10 1`: tutti gemelli). Sotto i 13-14 anni ogni evento di famiglia e amici ha la sua versione da bambino. `pgOk` ferma le situazioni che contraddicono la scheda. Prova: `node tests/schede.js 5 12 25` (età inizio, età fine, vite) → atteso `fermate 0, incongruenze 0, errori 0`.

### Data e luogo di nascita (V.0.162.0)
`js/nascita.js`: ogni personaggio ha `o.dn` (giorno di nascita, giorni dal 1° gennaio 1900) e `o.lu` (luogo, all'estero `Città|PAE`); si leggono con `nsTxt(o)`. In anagrafe li completa `nsFill(x)` e si salvano nelle righe di `js/db.js`: l'età è sempre `plEta(x)`, e chi cambia `x.nato` a mano mette `x.dn = null`. Per chi ami, amici ed ex l'età è `naEta(o, da)` o `pgEta(tipo, o)`, mai `o.eta + …` scritto a mano. Il compleanno di una persona è `vaBd(o)`. Prova: `node tests/nascite.js 9` (anche `30 FRA Lyon`) → atteso `problemi 0`.

### Vivere in un altro paese (V.0.162.0)
`js/radici.js`: un nome nuovo si chiede a `orPers(club)`, mai `pick(NOMI) + pick(COGNOMI)`; `rdPaese()` è il paese di cui parlano i giornali, `rdNaz3()` le nazionali che interessano; una notizia solo italiana si aggiunge a `RD_SOLO_ITA`. Un amico nuovo trovato lontano da casa ha `pl` (dove abita). Dove dormi lo dice `lgCasa()` (`t` in breve, `d` i dettagli). Vivi altrove da 80 km in su, la stessa soglia ovunque. Le città estere senza posizione valgono il centro del loro girone più locale: dopo ogni raccolta si rifà `js/citta.js`. Prova: `node tests/estero.js 16 GER Augsburg` → atteso `problemi 0`.

### Trasferimenti e luoghi (V.0.163.0)
`js/passaggi.js`: il calciatore cambia squadra solo a mercato aperto; altrimenti il sì è un accordo in `S.player.acc` che scatta da solo. Un'offerta che deve valere subito porta `now: 1`. Chi rifiuta non si sposta mai d'ufficio: a tesseramento finito è svincolato (V.0.164.0). `js/dove.js`: dove sta una squadra lo dicono `dvTxt(c)`, `dvKm(c)`, `dvRow(c)`; «all'estero» è `dvFuori(c)` (rispetto a dove abiti), mai `c.nat`. Quando cambiano i club esteri, dopo `build_citta.py` si rifà `python3 tools/build_regioni.py`. Prova: `node tests/passaggi.js 1` (e 2, 3, 4) → atteso `problemi 0`.

### Tesseramenti, famiglia e ascolto (V.0.164.0)
`js/tessere.js`: le regole sportive non si inventano, si verificano e si scrivono in `STUDIO-tesseramenti.md` con la fonte (e ciò che non è verificato). La maggiore età è `tsMaj(paese)` / `tsMinor()`; restano a 18 fissi la vita di coppia, la patente e le regole FIFA. `js/insieme.js`: un invito o un viaggio nuovo chiede `isFam(km, persona)` per sapere chi viene, quanto costa e perché qualcuno non può. Il gemello ha gli eventi `gt_…`; quando il protagonista sta male qualcuno lo ascolta (`asPerche`, `asChi`). Prova: `node tests/insieme.js` (con `testi` stampa tutto) → atteso `problemi 0`.

### Mandato e procuratore (V.0.165.0)
`js/mandato.js`: zone e categorie si chiedono a `agZones()`, `agCatOpts()`, `agCatOk(x, M)`, `jobZones()`, `cmZones()`, mai ad `AG_ZONE`, `TIERS`, `JOB_Z`, `ZONE_N` scritti a mano: chi vive in Germania non legge «tutta Italia». Un procuratore nuovo nasce da `agMake` (con `nz` e `ld`). La rosa della tua squadra la garantisce `lgWake`, anche senza `S.lg`. Prova: `node tests/mandato.js 1` (e 2, 3, 4, 5) → atteso `problemi 0`.

### Fiamme (V.0.166.0)
`js/fiamme.js`, solo maggiorenni in coppia: ex che tornano, corteggiamenti, chi ci prova con chi ami (`v.avv`). Una rottura per colpa del protagonista è sempre `lgBreak('tra')`: figli, famiglia, amici e spogliatoio reagiscono da soli (`ffGira`); se ha sbagliato l'altra persona è `lgBreak('lei')`. Per passare da una persona a un'altra si usa `ffPassa(d)`. Prova: `node tests/fiamme.js` (con `testi` stampa tutto) → atteso `problemi 0`.

### Gironi e legenda (V.0.167.0)
I gironi esteri non hanno più una misura fissa: `l.size` è quella giusta, ma le squadre vere si contano in `comp.teams` (due in più o in meno, quattro per restare nella propria regione). A fine stagione `fxRiordina` (`js/abroad.js`) riporta ogni club nel girone vicino; dove sta un club lo dice `fxPosto(c, n)`. La legenda delle categorie è `js/legenda.js` (sola interfaccia), dentro la pagina Campionati. Prova: `node tests/gironi.js 15` → atteso `problemi 0`.

### La vostra storia e gli studi (V.0.168.0)
`js/storia.js`: i ricordi con una persona (`o.tp`) li rimette in ordine `stStoria(o)`, da quando vi siete conosciuti (`am0.b`), una volta sola; una tappa importante porta sempre la sua chiave `k`, così non si perde. Chi studia finisce a `o.fs` anni (`stStudi`): mai scrivere a mano un mestiere da studente a un adulto. Prova: `node tests/storia.js` (con `testi` stampa tutto) → atteso `problemi 0`.

### Figli non cercati e cerchia (V.0.169.0)
`js/cerchia.js`, da maggiorenni: `v.att.sor` è un figlio non cercato; la madre che non è accanto a te entra in `v.ex` con `nt: 1` (mai trattarla come un amore passato: si controlla `x.nt`). Quanto un amico è legato a chi ami o a un figlio lo dice `affPair(a, b)` con le persone di `affAll()`, e si sposta con `chPiu` / `chPiuPa`; per trovare la coppia giusta di persone si usa `chTrova`. Padrino o madrina: `f.pad`. Prova: `node tests/cerchia.js` (con `testi` stampa tutto) → atteso `problemi 0`.

### Date di mercato e relazione segreta (V.0.170.0)
`js/finestre.js`: se il mercato è aperto si chiede con `mkSess(societa)`, mai con la sola categoria né con settimane scritte a mano; le date di un paese nuovo vanno in `FN_WIN` con la fonte in `STUDIO-tesseramenti.md`. `js/segreto.js`: la persona frequentata di nascosto si legge con `sgT()` (stato `sgStato`), i pulsanti sono `SG_ACT`; la sua vita (partner, figli, ciò che non ti ha detto) è `sgLei(t)`: finché c'è `h` i testi non la rivelano (V.0.171.0). Prova: `node tests/finestre.js`, `node tests/segreto.js` (con `testi` stampa tutto) → atteso `problemi 0`.

### Somiglianza (V.0.173.0)
`js/somiglia.js` (sola interfaccia): la carnagione di una persona viene dal suo paese (`voPaese`, `voTone`, pesi in `VO_MIX`), genitori e fratelli da `voFam`, i figli da `voFiglio`. Mai `naz: 'ITA'` scritto a mano per un volto. I volti già segnati in `S.volti` restano.

### Articoli, esonero e fine stagione (V.0.166.0)
`txIt(testo)` (`js/engine.js`) accorda articoli e preposizioni davanti ai nomi («al Alto Adige» → «all'Alto Adige»): `addMsg`, le risposte agli eventi e `toast` ci passano già; un testo scritto direttamente in una pagina lo chiama da sé. Dopo `END_WEEK` chi è salito o sceso è già nel campionato nuovo: il piazzamento appena ottenuto si cerca nella classifica che contiene il club, mai con `compOfClub`. L'obiettivo si giudica con `boardGap`. `S.coach.exo` è il contratto che paga ancora dopo l'esonero. Per la casa di chi non gioca conta `rdReddito()`.

### Persone e firme (V.0.146.0)
`js/persone.js`: nessuno scrive in Posta senza nome. `addMsg` passa da `pnSign`: un mittente generico nuovo (un ufficio, un ente) si aggiunge a `PN_OFF`, chi non è una persona a `PN_VOCI`, un argomento che spetta a un altro a `PN_COMP`. Nel codice il mittente originale è `m.f0 || m.from`. Chi ami si mostra con `pnLove(o)` e `pnLoveFace(o, età)`, mai con il solo nome. Un evento senza testo (`b` vuoto) non parte: ciò che serve al testo si prepara in `prep`, che torna `null` se non c'è niente da decidere. Prova: `node tests/firme.js pl_A 1.1` → atteso `senza nome 0`.

### Offerte e risposte (V.0.149.0)
`addMsg` scarta le offerte che il giocatore ha detto di non volere (`declBlocks`, `orNo`, rivali, appena firmato). Un messaggio che **risponde** a una trattativa già aperta porta `re: 1` nell'offerta e salta quei filtri; se la risposta non può partire si chiude con `pNegShut`. Mai lasciare una richiesta senza risposta. Il contratto in corso si mostra con `cnHTML()` (`js/contratto.js`).

### Proprietà e redazioni (V.0.160.0)
Una proprietà cambia solo con `ownChange`, deciso da `ownSeasonWeek` (`js/owner.js`); un club da vendere si mette in coda in `S.ownQ`. Nelle redazioni chi prende un incarico passa da `pressIn` (gli anni ripartono) e chi se ne va da `pressGo`.

### Paesi piccoli e date della vita (V.0.145.0)
I paesi con `nw: 1` stanno in fondo a `FXL`: un paese nuovo si aggiunge allo stesso modo, mai in mezzo, con nomi in `js/wnames.js`, testate e bandiera in `js/people.js`, nomi femminili in `js/origini.js`. Nella pagina Vita le date sono mesi e anni: `vtQuando(s, w)`, `vtFine(x)`; ogni ricordo (`tp`) porta `s` e `w`. Un livello nuovo di un paese `nw` si aggiunge al suo JSON e a `C` in `tools/build_world.py` (base e regola): le partite iniziate lo ricevono da `fxNew`. Se il paese è in due metà (Galles, Bosnia): `rv: 1` sui livelli, `at`, `zona`, `retro` e `fam` sui gironi (primo livello `zona: ''` ma sempre con `at`) e `casa` sui club del primo (V.0.148.0). Città nuove senza posizione: `FIX` in `tools/build_citta.py`. Fonte buona: RSSSF (`curdom.html`; alcune pagine sono UTF-16).

### Sincronizzazione (V.0.140.0)
`js/sincro.js`: le carriere, criptate, in un repository GitHub privato di Paolo. Chiave d'accesso e password si scrivono solo nel gioco: mai chiederle in chat, mai nel codice. Struttura in `DESIGN.md`. Il service worker non deve mai tenere in cache richieste ad altri siti.

### Salvataggi vecchi
Le migrazioni stanno in `js/dati.js` (wrapper su `migrate`, flag `S.migXXXX`). Se un club già presente cambia nome in `AMA_CLUBS`, va aggiunto ad `AMA_REN` (e si alza il numero di `S.renV`); se cambia comune, ad `AMA_FIX`. Ogni cambio di struttura dei dati deve far funzionare anche le partite già iniziate.

## Dati
- Il repo è **pubblico**: i salvataggi personali (`GPverse_GPCalcio_*.json`) non si caricano in chiaro, prima si criptano con `tools/cripta_salvataggio.js` (la chiave la tiene Paolo).
- Dilettanti italiani: file `data/ama/*.txt` (righe `@tier etichetta cittàDiRiserva`, poi i nomi separati da `;`; meglio `nome | comune`, così `fix_ama_towns.py` non serve) → `python3 tools/add_ama.py data/ama/file.txt` → `python3 tools/fix_ama_towns.py` (corregge i comuni).
- Esteri: `data/leagues/*.json` + `tools/build_world.py` → `js/wdata.js`. Le categorie inferiori estere sono **generate** (config `GEN`/`GEN_PAT`, città da `pip install geonamescache`): vanno sostituite pian piano con i club veri (Wikipedia, siti federali, Tuttocampo). Le leghe aggiunte hanno il flag `gen` e stanno in fondo a `FXL`, così l'indice dei gironi dei salvataggi non cambia. **Paese con i club veri** (Inghilterra V.0.125.0, Scozia V.0.126.0, Germania V.0.127.0 e Spagna V.0.128.0 fino al sesto livello, Francia V.0.129.0 fino al settimo, Portogallo V.0.130.0 fino all'ottavo, con serie distrettuali in gran parte 2024/25, Olanda V.0.131.0 fino al decimo, senza zone, Belgio V.0.132.0 fino al nono, con le ali fiamminga e vallona nei livelli nazionali: `fam` senza `zona`, Turchia V.0.133.0 fino al sesto, chiusa per province, Svizzera V.0.134.0 fino al nono, chiusa per associazioni regionali, Austria V.0.136.0 fino all'undicesimo, chiusa per regioni, ognuna con il suo ultimo livello, Grecia V.0.138.0 fino al settimo, chiusa per federazioni locali EPS, in gran parte 2025/26, Repubblica Ceca V.0.139.0 solo terzo e quarto livello, sotto ancora generata: resta in `GEN`; Danimarca V.0.156.0 fino al dodicesimo, chiusa per unioni regionali, da dbu.dk (`/resultater/raekkesoeg/`, `/Raekke/ID`, `/pulje/ID`, `/klub/ID/klubinfo`); Croazia V.0.157.0 fino all'ottavo, chiusa per le cinque zone della 3. NL, da RSSSF 2025/26 con promozioni e retrocessioni applicate; `sig` = lettera delle squadre dalla terza in giù; Ucraina V.0.172.0 fino al nono, chiusa per oblast', da uk.wikipedia.org, manca Dnipropetrovs'k: un'area nuova si aggiunge in fondo al quinto livello, perché `casa` è l'indice del girone; Brasile V.0.175.0 fino all'ottavo, chiuso per Stati sotto la Série D: chi gioca in A-D non compare nel suo Stato, omonimie delle città in `FIX`, la zona di un club inventato è `fxZona`; Argentina V.0.176.0 fino al sesto, chiusa per province più l'area di Buenos Aires, da es.wikipedia.org; posizione e provincia delle città in `data/citta/ARG.json`, da usare così anche per i prossimi paesi; Polonia V.0.177.0 fino all'ottavo, chiusa per voivodati, da pl.wikipedia.org: la Klasa A è vera solo in Podlachia e Santacroce, altrove club veri in gironi composti per vicinanza; Serbia V.0.178.0 fino al sesto, chiusa per le undici zone, da sr.wikipedia.org, con i nomi traslitterati; Romania V.0.179.0 fino al quinto, chiusa per distretti, da en.wikipedia.org: la Liga V è composta da club veri, non è quella reale; Norvegia V.0.180.0 fino al sesto, chiusa per distretti, da en.wikipedia.org: la 5. divisjon è composta da club veri, non è quella reale; Svezia V.0.181.0 fino al settimo, chiusa per distretti, da en.wikipedia.org: Division 4 e 5 sono composte con le società affiliate ai distretti, non sono quelle reali; Messico V.0.182.0 fino al quinto, chiuso per i diciotto gruppi della Liga TDP, da en.wikipedia.org: le leghe statali sono composte con club veri usciti dalla Liga TDP; Giappone V.0.183.0 fino al settimo, chiuso per le nove regioni, da en.wikipedia.org: i campionati prefettizi sono composti con club veri, non sono quelli reali; Stati Uniti V.0.184.0 fino al quinto, senza promozioni né retrocessioni come nella realtà, da en.wikipedia.org: `fam` distingue le leghe che si sovrappongono; Arabia Saudita V.0.185.0 fino al quinto, da en.wikipedia.org: la Fourth Division è composta con club veri, non è quella reale): i livelli nuovi stanno in `data/leagues/XXX.json` con `rv: 1` (e `rv` anche sul paese, da alzare a ogni nuova raccolta), i gironi hanno `at: [lat, lon]` (e, se la piramide è divisa per zone, `zona`, `retro`, `fam`; `prima: 1` per i gironi già veri in un livello che diventa `rv`; `casa` sui club dei livelli nazionali e `parent` sulle seconde squadre, `false` se il club non è professionistico, `terza` per le « C»; se sotto un livello nazionale le zone sono chiuse, come in Spagna, i gironi nazionali hanno `zona: ''` e solo `retro`), e il paese esce da `GEN`; le partite già iniziate si convertono da sole (`fxRealize` in `js/abroad.js`).
- Italia completa fino alla Terza, regione per regione (V.0.122.0). Ancora da raccogliere: i club veri di tutte le categorie estere; i campionati giovanili di ogni paese.

## Controllo notturno
Ogni notte un'altra sessione («Novanta: controllo quotidiano») prova il gioco, e Paolo a volte le chiede anche correzioni. Non può scrivere sul repo: prima di cominciare una versione si legge la sua ultima conversazione (`list_triggers` → `last_run.session_id` → `list_events`) e si uniscono qui le sue modifiche.

## Prove (da fare prima di ogni commit)
```bash
node tests/doppioni.js           # atteso: doppioni 0
node tests/audit.js pl_A 1.1     # una stagione da calciatore in Serie A
node tests/audit.js pl_C 1.1
node tests/audit.js co_B 1.1     # allenatore in B
node tests/audit.js ds_C 1.1     # DS in C
node tests/audit.js pr_ecc 1.1   # presidente in Eccellenza
node tests/audit.js co_pro 1.1
node tests/audit.js pl_ecc 1.1
node tests/nascite.js 9          # data e luogo di nascita: problemi 0
node tests/estero.js 16 GER Augsburg   # crescere all'estero: problemi 0
node tests/passaggi.js 1         # trasferimenti e luoghi: problemi 0 (anche 2, 3, 4)
node tests/insieme.js            # chi viene con te, il gemello, chi ti ascolta: problemi 0
node tests/mandato.js 1          # procuratore, mandato, rose: problemi 0 (anche 2, 3, 4, 5)
node tests/fiamme.js             # ex, corteggiamenti, scelte: problemi 0
node tests/storia.js             # la storia con chi ami, gli studi che finiscono: problemi 0
node tests/cerchia.js            # figli non cercati, chi ami e i figli con gli amici: problemi 0
node tests/finestre.js           # le date di mercato di ogni paese: problemi 0
node tests/segreto.js            # la relazione segreta in Vita: problemi 0
node tests/gironi.js 15          # gironi esteri dopo 15 stagioni: problemi 0
node tests/schede.js 5 12 25     # le persone: incongruenze 0 (anche 13 18 20 e 24 45 4)
```
Atteso: `eccezioni 0 | console.error 0 … con errori 0` (contano anche i warning). Ognuno dura 40-80 secondi.
Per una prova mirata: `head -n 20 tests/dd.js > tests/x.js`, poi aggiungi il codice (helper `run(codice)`, `adv()`, `res()`, `errsC`; per il DS `adv=()=>run('advanceWeek()')`; il mercato è aperto alle settimane 18-22 e 41+). Non fare il commit dei file di prova usa e getta.

Nel browser (serve `pip install playwright && playwright install chromium`):
```bash
python3 tools/build_artifact.py   # dist/novanta.html, tutto in un file
python3 tools/check_page.py       # atteso: "[]" e "V.x.y.z <numero club> function []"
```
Per guardare una schermata: un piccolo script Playwright che apre `http://localhost:8765/index.html` (con `python3 -m http.server 8765`), chiama `newGame({...})`, `bootGame()`, `render()` e fa lo screenshot.

## Grafica con GPverse Graphics Service
- Gli strumenti `gpverse-graphics` (collegati da `.mcp.json`) servono per i disegni: copertine, sfondi, personaggi, trofei. Prima di ogni disegno controlla `quota_status`, di' a Paolo il costo in neuroni e aspetta il suo sì.
- **Non sostituire** ciò che il gioco ha già: icone `uiIcon`, marchio `nvMark`, logo GPverse, stemmi, maglie: si migliorano nel codice che li disegna, perché le società sono migliaia.
- **Volti**: sono ritratti veri (`generate_portraits`), una persona inventata a quattro età in `img/volti/pNN.webp`, preparati con `tools/build_volti.py`; `js/volto.js` sceglie la persona e disegna i vestiti sotto. I file non si rinominano: il numero è segnato nei salvataggi (`S.volti`). Persone nuove solo in coda (con la loro cifra in `F_KIDS`). Sotto gli 8 anni si usano i venticinque bambini `bNN.webp` (`tools/build_bimbi.py`): quelli nuovi in coda, con la loro voce in `F_BIMBI`; chi è vicino al protagonista ne ha uno tutto suo, in `S.voltiB` (V.0.159.0). Il volto del protagonista è `S.player.volto` e si cambia solo con `aspSet` (`js/aspetto.js`, V.0.161.0); un ritratto maschile nuovo va descritto in `ASP_T`.
- Colori: fondo #14161d, viola #2a1458 e #7c4dff, oro #d4a017. Niente loghi, stemmi o divise riconoscibili di squadre vere.
- App leggera: ogni disegno in WebP sotto i 150 KB, dentro `img/`, aggiunto a `FILES` in `sw.js` (non i volti: si salvano quando servono) e a `tools/build_artifact.py` (che oggi incorpora solo CSS, font e JS).
- Sul computer serve `gpverse-engine` nella cartella personale (o la variabile `GPVERSE_ENGINE`) e la chiave salvata con `client/salva_chiave.py`. La chiave non va mai scritta nel progetto.

## Rilascio di una versione (sempre in quest'ordine)
1. **Versione**: `sed -i 's/V\.0\.185\.0/V.0.186.0/g' sw.js index.html manifest.webmanifest README.md` e `sed -i "s/version: 'V.0.185.0'/version: 'V.0.186.0'/" js/engine.js`.
2. **DESIGN.md**: nuova sezione `## V.x.y.z — titolo` subito prima di `## Roadmap`; barra le voci fatte della roadmap.
3. **Novità**: voce in cima a `const GP_NEWS = [` in `js/ui.js` (`['V.x.y.z', ['frase', 'frase']]`), scritta per il giocatore.
4. **Prove**: audit sopra + `tools/check_page.py`.
5. **Commit e push su `main`** (`git pull --rebase` prima), messaggio `V.x.y.z: cosa cambia`.
6. Racconta a Paolo cosa è cambiato in italiano semplice, e cosa resta.

## Dove gioca Paolo
- GitHub Pages sul repo (impostazione una tantum: Settings → Pages → «Deploy from a branch», `main`, cartella `/`): ogni push aggiorna il gioco a `https://galimbertip.github.io/GPcalcio/`. Il file `.nojekyll` serve perché vengano pubblicati anche i file che iniziano con `_`.
- C'è anche un artifact su claude.ai (versione in un solo file, `dist/novanta.html`) aggiornato dalle sessioni su claude.ai: da Claude Code non si aggiorna.
- Il progetto «Svago» su claude.ai ha una copia di `DESIGN.md` e degli studi in «GP Calcio/»; la fonte vera è questo repo.
