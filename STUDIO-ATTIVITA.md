# Studio — le attività extra del personaggio (23/12)

Nota di Paolo: gli imprevisti sono sempre gli stessi. Il socio compare dal nulla. Le frasi sono generiche ("allargare la scuola calcio"). La scuola calcio non funziona come nella realtà (affiliazione a un club). La compagna fa la commessa e io apro un negozio di articoli sportivi, ma le due cose non si parlano. Tutta questa parte è abbozzata e va rivista.

## 1. Come funziona oggi (js/pres.js, «la casa e le attività», V.0.54.0)

**Le attività.** Sono sette: bar, ristorante, negozio di articoli sportivi, scuola calcio con il tuo nome, palestra, bed and breakfast, appartamento da affittare.
- Ognuna ha solo tre numeri: il capitale, un rendimento medio e la variabilità.
- Si apre con un clic, dai 18 anni, al massimo quattro attività e solo nella città dove vivi.
- Sei sempre proprietario al 100%. Non c'è chi gestisce, non c'è personale, non ci sono spese, non serve tempo.

**Gli incassi.** Ogni settimana l'attività rende in modo casuale attorno alla media. La fama aggiunge un piccolo bonus, che vale +2% per la scuola calcio se sei famoso. Il valore dell'attività cresce o cala di conseguenza.

**Gli imprevisti.** Ogni settimana c'è il 3,5% di probabilità che ne arrivi uno, scelto fra tre:
- **Guai**: quattro frasi in tutto (condizionatore, controllo sanitario, dipendente, tubatura). Valgono per qualsiasi tipo di attività, quindi capita la tubatura dell'appartamento o il controllo sanitario della scuola calcio. Il mittente è sempre "Il tuo socio".
- **Offerta**: un imprenditore offre tra il 115 e il 155% del valore. È solo un "sì" o "no".
- **Socio**: "Il socio vuole allargarsi (un locale accanto, più personale)". Il socio non esiste da nessuna parte e la frase è uguale per tutti i tipi.

**Dove si vede.** C'è una scheda "Casa e investimenti" nella pagina Vita e una riga per ogni attività nell'agenda della settimana.

**Cosa manca: l'attività non si parla con niente.**
- Non si parla con la famiglia: il lavoro del coniuge, i figli iscritti alla scuola calcio.
- Non si parla con la carriera: club, patentini, giovanili, fama.
- Non si parla con l'agenda: il tempo che ci dedichi.
- Non si parla con la ragnatela: soci, litigi, ricordi.
- Non si parla con i traslochi: cambi città e il bar resta lì senza nessuno che lo gestisce.

## 2. I problemi, uno per uno

| Problema | Perché succede | Come va |
|---|---|---|
| Imprevisti sempre uguali | 3 eventi generici, 4 testi, nessun ricordo di cosa è già successo | Eventi **per tipo di attività**, molti, con memoria: non si ripetono per anni e alcuni hanno un seguito |
| Il socio dal nulla | Il socio è solo un mittente | Il socio esiste solo se **lo scegli all'apertura** o se **qualcuno si propone** (amico, fratello, ex compagno, imprenditore, coniuge), con un nome, una quota e un carattere |
| «Allargare la scuola calcio» | Un testo solo per tutto | Ogni tipo ha le sue leve: la scuola calcio aggiunge categorie e iscritti e ottiene il riconoscimento FIGC, il bar fa l'aperitivo e le partite in TV, il negozio apre l'online… |
| La scuola calcio non è realistica | È un negozio con un altro nome | Iscritti per annata, istruttori con patentino, campo del Comune, **affiliazione a un club**, riconoscimento federale, tornei, genitori, talenti che vanno ai provini |
| La compagna commessa non c'entra | Coniuge e attività non si parlano | **Chi gestisce** è una scelta: tu, il coniuge (se il suo lavoro è adatto, e può proporlo lei), il socio, un gestore assunto |
| Cambi città, l'attività resta | Nessun controllo | Quando ti trasferisci serve qualcuno che la gestisca, altrimenti la vendi o la chiudi. Puoi anche aprirla nella città natale |
| Le offerte di acquisto sono un numero a caso | Valore casuale | Il valore nasce dagli **utili veri** (un multiplo dell'utile annuo); possono arrivare più acquirenti, si tratta, e il socio ha la prelazione |

## 3. Proposta

### 3.1 Aprire un'attività: una scelta vera
L'apertura diventa una piccola procedura in quattro passi:
1. **Cosa e dove.** Scegli il tipo, la città (dove vivi, la città natale o la città del club) e la dimensione (piccola, media, grande), che decide capitale, incassi e rischi.
2. **Con chi.**
   - Da solo.
   - Con un socio scelto tra persone vere: amici, fratelli, ex compagni o vecchi compagni di squadra dai Legami, il coniuge, oppure un imprenditore locale con i soldi ma senza legame.
   - Si decide la **quota** (es. 50/50, 70/30). Il socio mette la sua parte di capitale e ha un **carattere** (affidabile, ambizioso, spendaccione, furbo) che decide cosa proporrà poi.
3. **Chi la manda avanti.**
   - **Tu**: rende di più, ma costa tempo. Ogni settimana l'agenda lo sa e la ragnatela registra "tempo per il lavoro". Non è possibile se giochi o alleni ad alto livello.
   - **Il coniuge**: se il suo lavoro è adatto (commessa per il negozio, cuoca per il ristorante, barista per il bar, insegnante o istruttrice per la scuola calcio, personal trainer per la palestra), lascia il suo impiego. Il rapporto sale se lo voleva e scende se l'ha fatto per te.
   - **Il socio**.
   - **Un gestore assunto**: ha uno stipendio, una bravura e un'onestà nascoste che si scoprono col tempo.
4. **Il conto.** Prima di aprire vedi capitale, spese fisse previste, tempo di rientro e rischio.

### 3.2 Il coniuge e l'attività (la nota della commessa)
- Se il coniuge fa un lavoro adatto, all'apertura il gioco propone: "Lo gestisco io?".
- Con un'attività aperta, ogni tanto è il coniuge a proporsi: "Sono stanca del negozio dove lavoro: il nostro lo potrei mandare avanti io".
- **Effetti:**
  - Il coniuge diventa il gestore, con una bravura legata al suo vecchio lavoro.
  - Cambia il suo lavoro nella scheda Vita.
  - La famiglia diventa più legata all'attività: i successi fanno bene al rapporto, le crisi pesano a casa.
- Anche il contrario: se il coniuge perde il lavoro o vuole cambiare, l'idea di aprire qualcosa insieme può nascere da lui o da lei.

### 3.3 I soci: solo persone vere
- Il socio esiste solo se c'è dall'apertura oppure se si propone, con un evento: "Marco, il tuo amico d'infanzia, vorrebbe entrare nel bar: mette 40.000 € per il 30%".
- **Durante:** può proporre di allargare con progetti credibili per quel tipo di attività, chiedere soldi, voler uscire (quota da liquidare), litigare con il gestore. Se è furbo, può nascondere un buco.
- **Con la ragnatela:** il socio è un **Legame**. Un'attività che va bene rafforza l'amicizia, una lite la rovina, e anni dopo lo si ricorda ("Con Marco non vi parlate dai tempi del bar").
- **Rilevare la sua quota o vendergli la tua:** si tratta, e il socio ha la prelazione se arriva un compratore.

### 3.4 Ogni tipo di attività ha la sua vita
Per ogni tipo: leve proprie (2-4 decisioni ricorrenti) e almeno 8-10 imprevisti propri, con un seguito. Esempi:

- **Bar**:
  - Leve: orari, aperitivo, partite in TV (abbonamento), "bar dei tifosi" della tua squadra.
  - Imprevisti: rissa dopo il derby; licenza per i tavolini fuori; la macchinetta del caffè; il gestore che non batte gli scontrini; la serata di Champions con il locale pieno; i tuoi compagni che vengono dopo la vittoria (fama).
- **Ristorante**:
  - Leve: chef e menù.
  - Imprevisti: le recensioni online; il critico; il fornitore che aumenta i prezzi; la cena della squadra; la cucina da rifare; lo chef che se ne va con la ricetta.
- **Negozio di articoli sportivi**:
  - Leve: fornitori, saldi, negozio online.
  - Imprevisti: **le maglie del tuo club** (licenza di merchandising, legata alla fama e al club dove sei); la catena che apre a 200 metri; la squadra del paese che vuole lo sponsor tecnico; il magazzino.
- **Scuola calcio**: vedi 3.5.
- **Palestra**:
  - Leve: abbonamenti con i picchi di settembre e gennaio; istruttori; corsi.
  - Imprevisti: i macchinari; il preparatore atletico della tua squadra che ci lavora; una palestra low cost vicino.
- **Bed and breakfast**:
  - Leve: la stagionalità e le recensioni.
  - Imprevisti: i tifosi in trasferta il giorno della partita; un ospite che fa danni; gli adeguamenti per le norme.
- **Appartamento**:
  - Imprevisti: gli inquilini, la morosità, la caldaia, la ristrutturazione; affitto lungo o breve.

### 3.5 La scuola calcio, come nella realtà
- **Il cuore della scuola calcio sono gli iscritti per annata:** Piccoli Amici, Primi Calci, Pulcini, Esordienti, poi magari Giovanissimi. Iscrizioni a settembre, quote e kit, il campo in affitto dal Comune o di una società.
- **Istruttori:**
  - Servono istruttori con il patentino: se sei allenatore con licenza puoi farlo tu, altrimenti ne assumi.
  - Il responsabile tecnico può essere un ex compagno.
- **Il riconoscimento FIGC:** si parte come attività di base. Con qualità, istruttori qualificati e progetti si sale a scuola calcio riconosciuta, poi qualificata, poi Élite. Il riconoscimento attira più iscritti e permette tornei ufficiali.
- **L'affiliazione a un club:**
  - Un club professionistico (meglio se della zona o uno a cui sei legato) propone di affiliarsi. Ti dà divise, metodologia, tecnici in visita, tornei con il club e una vetrina per i ragazzi.
  - In cambio il club ha il diritto di vedere per primo i talenti. Se un tuo ragazzo firma, ti arriva il premio di formazione.
  - Si può anche rifiutare per restare indipendenti, oppure cambiare club alla scadenza.
- **Collegamenti con il resto del gioco:**
  - I **tuoi figli** si iscrivono, con il dilemma "papà è il presidente".
  - I talenti passano nel **settore giovanile** vero del gioco, e un giorno puoi ritrovarli in Serie A.
  - Se sei allenatore o DS, puoi portare un ragazzo nel tuo club.
- **Imprevisti propri:**
  - genitori che protestano per il minutaggio;
  - il campo del Comune che non viene rinnovato;
  - un istruttore che se ne va;
  - il torneo di Pasqua;
  - il ragazzo prodigio conteso da tre club;
  - un infortunio con l'assicurazione;
  - la festa di fine anno.
- **"Allargare" diventa:** aprire una categoria in più, prendere un secondo campo, aprire la sezione femminile, fare il camp estivo.

### 3.6 Soldi veri e tempo vero
- **I conti.** Incassi, spese fisse (affitto, personale, utenze) e utile, mese per mese. Le tasse sono una parte dei costi, con il rischio di controlli se tagli troppo (come in Football President 27).
- **Il valore.** Un multiplo dell'utile degli ultimi 12 mesi, più il valore del locale se è tuo.
- **Il tempo.** Gestirla tu occupa l'agenda: una sera a settimana, il weekend nei mesi pieni. Va in conflitto con partite, allenamenti e famiglia, e la ragnatela lo registra.
- **Traslochi.** Quando cambi città il gioco chiede chi la gestisce adesso (il coniuge se si trasferisce con te non può più farlo): il socio, un gestore, oppure vendi.

### 3.7 Una pagina per le attività
Ogni attività ha una scheda con:
- conti e grafico degli incassi;
- chi la gestisce e chi ci lavora;
- socio e quote;
- leve e decisioni;
- storia degli eventi;
- valore e pulsanti vendi/chiudi/cedi quota.

Nella Vita resta solo il riassunto.

## 4. In che ordine

1. **Fase A — le fondamenta**:
   - l'apertura guidata (dove, dimensione, socio vero, chi gestisce, conto);
   - il coniuge gestore;
   - soci come Legami;
   - conti veri, con utile e valore basato sugli utili;
   - il trasloco;
   - la pagina delle attività.
2. **Fase B — la vita di ogni tipo**: le leve e 8-10 imprevisti con memoria e seguito per bar, ristorante, negozio, palestra, B&B, appartamento.
3. **Fase C — la scuola calcio vera**: iscritti per annata, istruttori e patentini, campo del Comune, riconoscimento FIGC, affiliazione a un club, talenti nel settore giovanile, figli iscritti.
4. **Fase D — i collegamenti**: maglie del club al negozio, bar dei tifosi, compagni nel locale, fisco, la ragnatela (litigi con il socio che restano, il coniuge e l'attività).
