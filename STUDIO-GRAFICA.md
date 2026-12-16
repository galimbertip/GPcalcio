# GP Calcio — Studio per rifare la grafica (dicembre 2026)

Obiettivo: un'interfaccia che sembri un unico prodotto GPverse, leggibile come un gestionale serio (FM, OOTP) ma più calda, e che funzioni bene sul telefono. Oggi il gioco è cresciuto per strati: ogni pagina ha i suoi colori e le sue barre.

## 1. Com'è oggi (diagnosi)

- **613 stili scritti a mano dentro il codice** (`style="…"`), 98 colori esadecimali diversi sparsi nei file JS. Lo stesso concetto ha colori diversi da pagina a pagina.
- **Quattro barre diverse** per la stessa idea (un valore da 0 a 100): `vaBar` nella Vita (verde #4caf50, giallo #e0b000, rosso #d9534f su grigio #333), `effBar`/`confBar` in Tattica e Spogliatoio (verde #16a34a, ambra #f59e0b, rosso #dc2626), `.bar` nel CSS (verde #3fb950) e le barre di condizione. Soglie diverse (60/35, 70/45, 55/35).
- **Stelle scritte come testo** (★½☆), di dimensioni diverse secondo il font.
- **Icone miste**: emoji (⚽ 🟨 🟥 🔁 ⭐ 🤝 ☁ 💾), simboli testuali (✔ ✖ ↑ ↓) e niente icone nel menu laterale. Le emoji cambiano aspetto tra Windows, Linux Mint e Android.
- **Pulsanti**: tre stili (normale, `pri`, `no`/`ok`) più tanti pulsanti con colori inline. Non si distingue un'azione che costa soldi o è irreversibile.
- **Tipografia**: font di sistema (Segoe UI su Windows, Roboto su Android, DejaVu su Mint): l'app cambia faccia da un dispositivo all'altro. Numeri non tabulari: le colonne delle tabelle ballano.
- **Logo**: un riquadro con «GP» in testo. Gli stemmi dei club sono generati in SVG (forme, disegni, simboli): buona base, ma i simboli sono semplici e i dilettanti sembrano uguali ai professionisti.
- **Colore come unica informazione**: rosso/verde senza icona o testo per chi non distingue i colori (circa 1 uomo su 12).
- **Telefono**: le tabelle larghe scorrono di lato e molte card hanno contenuti pensati per lo schermo largo.

## 2. Direzione

Identità **GPverse**: notte viola + oro, come ora, ma con regole. Tre parole: *serio, caldo, leggibile*.

### 2.1 Fondamenta (design token, in `css/style.css`)
- **Colori semantici** (non più esadecimali nel codice): `--good`, `--fair`, `--weak`, `--bad`, `--info`, `--acc` (viola), `--gold` (oro GPverse), superfici `--s0`…`--s3`, testo `--t1`…`--t3`. Varianti per tema chiaro (opzionale, per l'uso di giorno sul telefono).
- **Scala unica per i valori 0-100**: 5 fasce (≥80 ottimo, ≥65 buono, ≥45 discreto, ≥30 scarso, <30 critico) con lo stesso colore ovunque, più un'icona o il numero accanto.
- **Scala per gli attributi 1-20** come FM: 1-5 rosso, 6-10 arancio, 11-15 verde chiaro, 16-20 verde pieno, con il numero sempre visibile.
- **Tipografia**: Inter (incorporata, niente rete) con numeri tabulari; 5 grandezze (12, 13, 15, 18, 22). Titoli di card in maiuscoletto come ora, ma più contrasto.
- **Spazi e raggi**: 4/8/12/16/24 px; raggi 6 (controlli), 10 (card), 999 (chip).

### 2.2 Componenti (una funzione JS per ognuno, niente più stili inline)
- `uiBar(v, {size, label})`: la barra unica (sostituisce vaBar, effBar, confBar, condBar). Larga o compatta, con il valore.
- `uiStars(q)`: stelle in SVG, mezze stelle comprese.
- `uiAttr(v)`: il numero dell'attributo nel quadratino colorato.
- `uiChip(text, tone)`: stato (in vendita, infortunato, nuovo, ex, C/VC…).
- `uiBtn(text, {kind, icon, cost})`: primario, secondario, pericolo (esonero, rescissione, elimina carriera), e «costa» con l'importo dentro il pulsante.
- `uiKV`, `uiTable` (intestazioni fisse, numeri a destra, righe compatte sul telefono che diventano schede).
- `uiIcon(name)`: un set di icone SVG a linea (≈60: posta, squadra, tattica, allenamento, mercato, partita, calendario, vita, soldi, infortunio, giallo, rosso, sostituzione, gol, assist, stella, contratto, procuratore…), dello stesso spessore, colorate con `currentColor`. Sostituiscono le emoji in tutto il gioco; nel menu laterale un'icona per voce.

### 2.3 Elementi del mondo
- **Logo GPverse**: un monogramma GP in oro su viola, in SVG, usato in intestazione, schermata iniziale, icona della PWA e firma («GPverse · GP Calcio · V.x.y.z»).
- **Stemmi**: più forme (scudo a punta, scudo inglese, tondo con nastro, ovale con corona), simboli più disegnati (torre, leone, grifone, aquila, spiga, onde, montagne, campanile, pallone antico), cornice oro per la Serie A, argento B e C, semplice per i dilettanti, «nastro» con l'anno di fondazione. Sempre gli stessi per lo stesso club (generati dal suo identificativo, come oggi).
- **Maglie**: il disegno della divisa già c'è; aggiungere colletto, sponsor (testo piccolo) e numero con il font della squadra.
- **Campo 2D**: erba con luce più morbida, ombre dei giocatori, tabellone con stemmi.
- **Schede persona** (giocatore, allenatore, dirigente, persona della Vita): foto-sagoma generata (forma del viso, capelli, carnagione, coerente con età e nazionalità), sempre la stessa per la stessa persona.

### 2.4 Schermate da rifare per prime
1. **Panoramica** (cruscotto): prossima partita, forma, morale, notizie importanti, obiettivo.
2. **Scheda giocatore** stile FM: attributi a quadratini colorati, posizioni sul campo, carriera, contratto.
3. **Posta**: icone per tipo di messaggio, decisioni evidenziate, link alle persone già presenti.
4. **Tattica** e **Formazione**: campo più grande, efficacia tattica sempre visibile.
5. **Vita**: albero della famiglia, persone con sagoma, tappe (matrimonio, figli) su una linea del tempo.

### 2.5 Telefono
- Menu in basso a 5 voci (Posta, Squadra, Partita, Vita, Menu) e il resto nel menu completo.
- Tabelle che diventano schede sotto i 600 px; pulsante Continua sempre sopra il menu in basso.
- Pulsanti alti almeno 44 px.

### 2.6 Accessibilità
- Contrasto minimo 4.5:1 sul testo; colori mai da soli (icona o numero accanto); dimensione del testo regolabile dal Menu (piccolo, normale, grande).

## 3. Piano a fasi

| Fase | Cosa |
|---|---|
| 1 | Fondamenta: token, font Inter, `uiBar`, `uiStars`, `uiAttr`, `uiChip`, `uiBtn`; sostituite tutte le barre e le stelle; via gli esadecimali dal codice. |
| 2 | Icone SVG (menu, posta, partita, tabellini) al posto delle emoji; logo GPverse SVG e icona dell'app. |
| 3 | Stemmi e maglie nuove; schede giocatore stile FM. |
| 4 | Panoramica-cruscotto, Posta, telefono (menu in basso, tabelle a schede). |
| Poi | Sagome delle persone, tema chiaro, testo regolabile. |

Per ogni fase: prima una pagina di prova con i componenti (da vedere e correggere insieme), poi l'applicazione a tutto il gioco, poi il controllo con le schermate di tutte le modalità.
