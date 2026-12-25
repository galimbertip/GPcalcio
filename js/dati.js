/* GPverse · Novanta — i dati dei dilettanti (V.0.95.0)
   I club dilettanti reali ora hanno il loro paese vero (vedi tools/fix_ama_towns.py): prima molti avevano come città il
   capoluogo di regione. Nei salvataggi di prima si corregge alla prima apertura: città, posizione e distanze. */
/* Paesi sbagliati corretti nelle versioni dopo la V.0.95.0: { flag: { club: [paese sbagliato, paese giusto] } }.
   Il club si sposta solo se ha ancora il paese sbagliato. */
const AMA_FIX = {
  mig1010: { 'Caselle': ['Verona', 'Sommacampagna'], 'PGS Concordia': ['Concordia sulla Secchia', 'Verona'], 'Consolini': ['Verona', 'Costermano sul Garda'], 'Lugagnano': ['Verona', 'Sona'],
    'Sona': ['Verona', 'Sona'], 'Olimpica Dossobuono': ['Verona', 'Villafranca di Verona'], 'Alpo Club 98': ['Verona', 'Villafranca di Verona'], 'Alte Ceccato': ['Verona', 'Montecchio Maggiore'],
    'Sambonifacese': ['Verona', 'San Bonifacio'], 'Provese': ['Verona', 'San Bonifacio'], 'Valdalpone': ['Verona', 'Roncà'], 'Virtus Borgo Venezia': ['Venezia', 'Verona'] },
  mig1020: { 'Calcio Teor': ['Udine', 'Rivignano Teor'], 'Forum Julii': ['Udine', 'Cividale del Friuli'], 'Juventina S. Andrea': ['Udine', 'Gorizia'], 'Kras Repen': ['Udine', 'Monrupino'],
    'Tamai': ['Udine', 'Brugnera'], 'San Luigi': ['Udine', 'Trieste'], 'Sanvitese': ['San Vito di Fagagna', 'San Vito al Tagliamento'], 'Ancona Lumignacco': ['Ancona', 'Pavia di Udine'],
    'Bujese': ['Udine', 'Buja'], 'Centro Sedia Natisone': ['Udine', 'San Giovanni al Natisone'], 'Corno': ['Udine', 'Corno di Rosazzo'], 'Corva': ['Udine', 'Azzano Decimo'],
    "Sant'Andrea San Vito": ['Udine', 'Trieste'], 'Sistiana Sesljan': ['Udine', 'Duino Aurisina'] },
  mig1030: { 'Berton Bolzano Vicentino': ['Bolzano', 'Bolzano Vicentino'] },
  mig1040: {
    'Montecchio Gallo': ['Montecchio', 'Vallefoglia'], 'Angelana': ['Ancona', 'Assisi'], 'Atletico BMG': ['Perugia', "Giano dell'Umbria"], 'Ellera Calcio': ['Perugia', 'Corciano'],
    'Nuova Alba': ['Alba', 'Perugia'], 'Olympiathyrus S.Valentino': ['Perugia', 'Terni'], 'Padule': ['Perugia', 'Gubbio'], 'Tavernelle': ['Perugia', 'Panicale'],
    'Calzolaro': ['Perugia', 'Umbertide'], 'Capocavallo': ['Perugia', 'Corciano'], 'Castel del Piano': ['Castel del Piano', 'Perugia'], 'Lama': ['Perugia', 'San Giustino'],
    'San Feliciano': ['Perugia', 'Magione'], 'Mantignana Montemalbe': ['Perugia', 'Corciano'], 'Nestor': ['Perugia', 'Marsciano'], 'Selci Nardi': ['Selci', 'San Giustino'],
    'Tuoro': ['Perugia', 'Tuoro sul Trasimeno'], 'Ventinella': ['Perugia', 'Magione'], 'Amerina': ['Perugia', 'Amelia'], 'Campitello': ['Perugia', 'Terni'],
    'Castello': ['Perugia', 'Montecastrilli'], 'Cerqueto': ['Perugia', 'Gualdo Tadino'], 'Clitunno Ducato': ['Perugia', 'Spoleto'], 'Gualdo': ['Gualdo', 'Gualdo Tadino'],
    'Petrignano': ['Perugia', 'Assisi'], 'Rivo Subasio': ['Perugia', 'Assisi'], 'S.Venanzo': ['Perugia', 'San Venanzo'] },
  mig1050: { 'Virtus Francavilla': ['Francavilla in Sinni', 'Francavilla Fontana'], 'Sanseverinese': ['San Severino Lucano', 'Mercato San Severino'], 'Lykos': ['Lagonegro', 'Tolve'],
    'ACS 09': ['Potenza', "Sant'Arcangelo"], 'Tito': ['Potenza', 'Tito'] },
  mig1060: {
    'Burecorrubbio': ['Verona', 'San Pietro in Cariano'], 'Calmasino': ['Verona', 'Bardolino'], 'Colà Villa dei Cedri': ['Verona', 'Lazise'], 'Gargagnago': ['Verona', "Sant'Ambrogio di Valpolicella"],
    'Nuova New Rangers': ['Verona', 'Bussolengo'], 'La Vetta': ['Verona', "Sant'Ambrogio di Valpolicella"], 'Real Valpolicella Academy': ['Verona', 'Negrar di Valpolicella'], 'Torri': ['Verona', 'Torri del Benaco'],
    'Borgo San Pancrazio': ['San Pancrazio', 'Verona'], 'Pozzo IFA Verona': ['Verona', 'San Giovanni Lupatoto'], 'Raldon': ['Verona', 'San Giovanni Lupatoto'], 'San Martino': ['Verona', 'San Martino Buon Albergo'],
    'Sommacustoza': ['Verona', 'Sommacampagna'], 'Alpo Lepanto': ['Verona', 'Villafranca di Verona'], 'Aurora Marchesino': ['Marcheno', 'Buttapietra'], 'Bonarubiana': ['Verona', 'San Pietro di Morubio'],
    'Boys Gazzo': ['Gazzo', 'Gazzo Veronese'], 'Cherubine': ['Verona', 'Cerea'], 'Amatori Bonferraro': ['Verona', 'Sorgà'], 'Rosegaferro': ['Verona', 'Villafranca di Verona'],
    'Porto': ['Verona', 'Legnago'], 'Quaderni': ['Verona', 'Villafranca di Verona'], 'Sampietrina': ['Verona', 'Legnago'], 'Union Best': ['Verona', 'Erbè'],
    'La Masia': ['Verona', 'Val Liona'], 'Cavalponica Aurora': ['Verona', 'Veronella'], 'Gazzolo': ['Gazzo', 'Arcole'], 'La Contea': ['Verona', 'Montorso Vicentino'],
    'Locara': ['Verona', 'San Bonifacio'], 'Napoleonica': ['Verona', 'Arcole'], 'Nova Gens': ['Verona', 'Noventa Vicentina'], 'San Vitale': ['Verona', 'Montecchio Maggiore'],
    'Union MC': ['Verona', 'Mezzane di Sotto'] },
  mig1070: {
    'France Sport': ['Como', 'Maccagno con Pino e Veddasca'], 'Polisportiva Aurora': ['Como', 'Montano Lucino'], 'Rondo Dinamo': ['Monza', 'Sesto San Giovanni'], 'Rivoltana': ['Crema', "Rivolta d'Adda"],
    'La Piccola Atene': ['Mantova', 'Sabbioneta'], 'Deltapo': ['Lodi', 'Spinadesco'], 'Uggiatese Calcio': ['Calcio', 'Uggiate-Trevano'], 'Nino Ronco': ['Ronco Briantino', 'Ornago'],
    'Rapid United': ['Bozzolo', 'Rivarolo Mantovano'], 'Albosaggia Ponchiera': ['Sondrio', 'Albosaggia'] },
  mig1090: {
    'San Michele': ['Como', 'Varese'], 'Sesto 2012': ['Monza', 'Sesto San Giovanni'], 'Alto Lario': ['Lecco', 'Gravedona ed Uniti'], 'San Giorgio': ['Lecco', 'Molteno'],
    'Berbenno': ['Berbenno', 'Berbenno di Valtellina'], 'La Sportiva Ome': ['Brescia', 'Ome'], 'Oratorio San Michele': ['Brescia', 'Travagliato'], 'Nizza': ['Pavia', 'Ponte Nizza'],
    'Mocchetti SVO': ['Legnano', 'San Vittore Olona'], 'Locate Bergamasco': ['Locate di Triulzi', 'Ponte San Pietro'], 'Pontirolo Badalasco': ['Crema', "Fara Gera d'Adda"], 'Vigor Paderno': ['Monza', 'Paderno Dugnano'] },
  mig1100: {
    'Fratta Terme': ['Fratta Polesine', 'Bertinoro'], 'Ambrosiana': ['Verona', "Sant'Ambrogio di Valpolicella"], 'Piovese': ['Verona', 'Piove di Sacco'], 'Villafranchese': ['Verona', 'Villafranca Padovana'],
    'PortoMansuè': ['Verona', 'Mansuè'], 'Union Monte': ['Verona', 'Montebelluna'], 'Eclisse Careni Pievigina': ['Verona', 'Pieve di Soligo'], 'Union Pro': ['Verona', 'Mogliano Veneto'],
    'LiaPiave': ['Verona', 'San Polo di Piave'], 'Arcella': ['Verona', 'Padova'], 'Godigese': ['Verona', 'Castello di Godego'], 'Baldo Junior Team': ['Verona', 'Affi'],
    'Isola Rizza Roverchiara': ['Roverchiara', 'Isola Rizza'], 'Pedemonte': ['Pedemonte', 'San Pietro in Cariano'], 'Real Valpolicella': ['Verona', 'Marano di Valpolicella'], 'Scaligera': ['Verona', 'Isola della Scala'],
    'Union Cologna Minerbe': ['Minerbe', 'Cologna Veneta'], 'United Borgoricco Campetra': ['Verona', 'Borgoricco'], 'Galliera Veneta': ['Galliera', 'Galliera Veneta'] },
  mig1110: {
    'Aurora Cantalupo': ['Cantalupo Ligure', 'Cerro Maggiore'], 'Autovip San Mauro Calcio': ['Torino', 'San Mauro Torinese'], 'Aygreville': ['Torino', 'Aymavilles'], 'Briga': ['Torino', 'Briga Novarese'],
    'Calcio Settimo': ['Settimo Vittone', 'Settimo Torinese'], 'Città di Casale': ['Casale Corte Cerro', 'Casale Monferrato'], 'Fulgor Chiavazzese': ['Torino', 'Biella'], 'Novaromentin': ['Torino', 'Romentino'],
    'Pro Eureka': ['Torino', 'Settimo Torinese'], 'Albese': ['Torino', 'Alba'], 'Cheraschese': ['Torino', 'Cherasco'], 'Monregale': ['Torino', 'Mondovì'],
    'Ovadese': ['Torino', 'Ovada'], 'Polisportiva Gaviese': ['Torino', 'Gavi'], 'Pro Villafranca': ['Villafranca Piemonte', "Villafranca d'Asti"], 'Spartak San Damiano': ['Torino', "San Damiano d'Asti"],
    'Feriolo': ['Torino', 'Baveno'], 'Juventus Domo': ['Torino', 'Domodossola'], "Olimpia Sant'Agabio": ['Torino', 'Novara'], 'Valle Cervo San Lorenzo': ['Torino', 'Andorno Micca'],
    'Atletico C.B.N.': ['Torino', 'Nole'], 'Carrara 90': ['Carrara', 'Torino'], 'Union Bb Vallesusa': ['Torino', 'Bussoleno'], 'Bisalta': ['Torino', 'Chiusa di Pesio'],
    'Boves Mdg Cuneo': ['Cuneo', 'Boves'], 'Pedona Borgo': ['Torino', 'Borgo San Dalmazzo'], 'S.Sebastiano': ['Torino', 'Fossano'], 'S.Secondo': ['Torino', 'San Secondo di Pinerolo'],
    'Saviglianese': ['Torino', 'Savigliano'], 'Valle Varaita': ['Torino', 'Verzuolo'], 'Acqui': ['Torino', 'Acqui Terme'], 'Annonese': ['Torino', 'Castello di Annone'],
    'Arquatese Valli Borbera': ['Torino', 'Arquata Scrivia'], 'Frugarolese': ['Torino', 'Frugarolo'], 'Monferrato': ['Torino', 'San Salvatore Monferrato'], 'Novese': ['Torino', 'Novi Ligure'],
    'Sale': ['Torino', 'Sale'], 'Santostefanese': ['Santo Stefano Roero', 'Santo Stefano Belbo'], 'Sporting Club': ['Torino', 'Beinasco'], 'Pertusa': ['Pertusio', 'Torino'],
    'Azzurra': ['Cuneo', 'Morozzo'], 'Roretese': ['Cuneo', 'Cherasco'], 'Beppe Viola Calcio': ['Viola', 'Torino'] },
  mig1120: {
    'Sori': ['Genova', 'Sori'], 'Calvarese': ['Genova', 'San Colombano Certenoli'], 'Caperanese': ['Genova', 'Chiavari'], 'Ceparana': ['La Spezia', 'Bolano'],
    'Riccò le Rondini': ['La Spezia', 'Riccò del Golfo di Spezia'], 'San Lazzaro Lunense': ['La Spezia', 'Sarzana'], 'Sporting Club Aurora': ['La Spezia', 'Sestri Levante'], 'Golfo Dianese 1923': ['Savona', 'Diano Marina'],
    'Segesta Sestri Levante': ['La Spezia', 'Sestri Levante'], 'San Bartolomeo Cervo': ['Savona', 'San Bartolomeo al Mare'], 'Sciarbo & Cogo': ['Genova', 'Cogoleto'] },
};
/* V.0.108.0: club che ora hanno il nome di oggi. Nei salvataggi di prima si rinominano, altrimenti a fine stagione,
   quando le categorie si completano coi club veri, entrerebbero una seconda volta col nome nuovo. */
const AMA_REN = {
  'Giovanile Tralbe Calcio': 'Trealbe', 'Polisportiva Presezzo': 'Presezzo 1954', 'Clusone': 'Città di Clusone', 'Oratorio Albino Calcio': 'Oratorio Albino', 'Roncadelle': 'CSC Roncadelle',
  'Real Flero': 'Flero', 'Cavallasca': 'CDA e Cavallasca', 'Olimpic Cilavegna': 'Cilavegna Olimpic', 'Gambolò Gifra': 'Gambolò', 'Varedo': 'Aurora Varedo', 'Bugugiate': 'Buguggiate',
  'Lavena Tresiana': 'Olimpia Tresiana', 'Oratorio Zanetti': 'Futura Zanetti', 'Calcistica Valtenesi': 'Valtenesi', 'Pantigliate Calcio 1977': 'Panthers 1977', 'Gussago Calcio 1981': 'Gussago 1981',
  'Sporting Valentinomazzola': 'Sporting Valentino Mazzola',
  'Voluntas Osio Sotto': 'Voluntas Osio', 'Mozzanichese': 'Mozzanica', 'Pieranica 1970': 'Pieranica', 'Ombriano Aurora': 'Aurora Ombriano',
  'PSG San Giovanni in Croce': 'Polisportiva San Giovanni in Croce', 'Boca Junior 2005': 'Boca Junior', 'Bariese': 'Barianese', 'Belgioioso Constantes': 'Rondine 1924 Belgioioso',
  'Colnaghese': 'Colnago', 'Calcio Pro Paullo': 'Paullese', 'Certosa di Pavia': 'Real Certosa', 'Caravate': 'Accademia Verbano Caravate',
  'Esperia Lomazzo Calcio': 'Lomazzo', 'Valmadrera Cg': 'Valmadrera', 'Immacolata Alzano': 'Città di Alzano 1921', 'Busnago': 'Città di Busnago',
  'Atletico Offlaga': 'Offlaga', 'Badalasco': 'Pontirolo Badalasco', 'Eden Esine': 'Eden Valgrigna', 'Ausonia 1931': 'Ausonia Academy',
  'Vigor': 'Vigor Paderno', 'Virtus Abbiatense': 'Virtus Abbiatense e Ozzero', 'Rivanazzanese': 'Rivanazzano Terme', 'San Luigi Albizzate': 'San Luigi Academy Visconti',
  'Hf Calcio': 'Albate HF', 'Don Bosco Bodio': 'Bodio Academy', 'Oratorio Lograto': 'Lograto', 'Santa Rita Vedetta': 'Santa Rita Milano',
  'Fontanella': 'Aurora Fontanella', 'Real Calcinatese': 'Calcinatese Bergamo',
  'Unione Minerbe': 'Union Cologna Minerbe', 'United BC': 'United Borgoricco Campetra', 'Galliera': 'Galliera Veneta',
  'Dianese & Golfo': 'Golfo Dianese 1923', 'Don Bosco Vallecrosia Intemelia': 'Vallecrosia Academy', 'Foce del Magra Ameglia': 'Iron Fox Amegliese', "Via dell'Acciaio": "Rabona Via dell'Acciaio", 'Bargagli': 'Bargagli San Siro', 'Segesta Special Service': 'Segesta Sestri Levante', "Olimpic Pra' Pegliese": 'Pegliese', 'San Bartolomeo': 'San Bartolomeo Cervo', 'Follo San Martino': 'Follo', 'Sciarborasca': 'Sciarbo & Cogo', 'Vecchiaudace Campomorone': 'Audace Campomorone' };
function amaRename() {
  const has = new Set(S.clubs.map(c => c.name));
  S.clubs.forEach(c => {
    const n = !c.nat && !c.real && Object.prototype.hasOwnProperty.call(AMA_REN, c.name) && AMA_REN[c.name];
    if (n && !has.has(n)) { has.add(n); c.name = n; }
  });
}
function amaFixTowns(fix) {
  S.clubs.forEach(c => {
    const f = !c.nat && !c.real && Object.prototype.hasOwnProperty.call(fix, c.name) && fix[c.name]; if (!f || c.city !== f[0]) return;
    const cg = cityOf(f[1]); if (!cg) return;
    c.city = f[1]; c.geo = cg[1] + (R() - 0.5) * 0.6; c.lon = (LON[c.city] || c.lon); delete c.comTown;
  });
}
{ const _mg = migrate; migrate = function () {
  const r = _mg.apply(this, arguments);
  try {
    if (S && S.clubs && !S.mig0950 && typeof AMA_CLUBS !== 'undefined') {
      S.mig0950 = 1; const map = {};
      for (const t in AMA_CLUBS) AMA_CLUBS[t].forEach(x => { map[x[0]] = x[1]; });
      S.clubs.forEach(c => {
        if (c.nat || c.real || !map[c.name] || map[c.name] === c.city) return;
        const cg = typeof cityOf === 'function' ? cityOf(map[c.name]) : null; if (!cg) return;
        c.city = map[c.name]; c.geo = cg[1] + (R() - 0.5) * 0.6; c.lon = (LON[c.city] || c.lon); delete c.comTown;
      });
    }
    if (S && S.clubs && (S.renV || 0) < 1120) { S.renV = 1120; amaRename(); }   // prima i nomi, poi i comuni; aumentare il numero quando si allunga AMA_REN
    if (S && S.clubs) for (const [k, fix] of Object.entries(AMA_FIX)) if (!S[k]) { S[k] = 1; amaFixTowns(fix); }
    if (S && S.clubs && !S.mig0970 && typeof fxAddLower === 'function') {   // V.0.96.0-0.97.0: categorie inferiori all'estero (idempotente)
      S.mig0970 = 1; const k = fxAddLower(); if (k && typeof DB !== 'undefined' && DB) DB._idx = null;
    }
  } catch (e) { console.error(e); }
  return r; }; }
