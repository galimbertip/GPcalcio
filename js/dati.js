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
  mig1130: {
    'Agazzanese': ['Bologna', 'Agazzano'], 'Arcetana': ['Bologna', 'Scandiano'], 'Atletic Cdr Mutina': ['Bologna', 'Campogalliano'], 'Bobbiese': ['Bologna', 'Bobbio'],
    'Castellana Fontana': ['Bologna', 'Castel San Giovanni'], 'Fidentina Borgo San Donnino': ['Bologna', 'Fidenza'], 'Pontenurese': ['Bologna', 'Pontenure'], 'S. Agostino': ['Bologna', 'Terre del Reno'],
    'Vis Cittadella': ['Cittadella', 'Modena'], 'Futball Cava Ronco': ['Bologna', 'Forlì'], 'Inter Sm Sammaurese': ['Bologna', 'San Mauro Pascoli'], 'Massa Lombarda': ['Massa', 'Massa Lombarda'],
    'Osteria Grande': ['Bologna', 'Castel San Pietro Terme'], 'Pietracuta': ['Bologna', 'San Leo'], 'San Marino Calcio': ['Bologna', 'San Marino'], 'Sanpaimola': ['Bologna', 'Conselice'],
    'Savignanese': ['Savignano sul Panaro', 'Savignano sul Rubicone'], 'Valsanterno 2009': ['Bologna', 'Borgo Tossignano'], 'Castiglionese': ['Castiglione dei Pepoli', 'Castiglion Fiorentino'], 'Edelweiss Jolly': ['Bologna', 'Forlì'],
    'Falkgalileo': ['Bologna', 'Reggio Emilia'], 'Granamica': ["Granarolo dell'Emilia", 'Minerbio'], 'MSP Calcio': ['Bologna', 'Monte San Pietro'], 'Reno': ['Casalecchio di Reno', 'Ravenna'],
    'X Martiri': ['Comacchio', 'Ferrara'], 'Atletico Torrenova': ['Casalecchio di Reno', 'Roma'], 'Posta Fibreno': ['Casalecchio di Reno', 'Posta Fibreno'], 'Sorbolo Biancazzurra': ['San Prospero', 'Sorbolo Mezzani'],
    'Accademia Marignanese': ['Tizzano Val Parma', 'San Giovanni in Marignano'], 'Anzolavino Calcio': ['Lugo', "Anzola dell'Emilia"], 'Arquatese': ["Lugagnano Val d'Arda", "Castell'Arquato"], 'Atletico SPM Calcio': ['Gambettola', 'San Cesario sul Panaro'],
    'Bando': ['San Lazzaro di Savena', 'Argenta'], 'Basca 2002': ['Fusignano', 'San Giorgio di Piano'], 'Basilicastello': ['Vigarano Mainarda', 'Montechiarugolo'], 'Bellariva Virtus': ['Riccione', 'Rimini'],
    'Boca Barco': ['San Leo', 'Bibbiano'], 'Boma Fellegara': ['Roncofreddo', 'Scandiano'], 'Borgonovese': ['Bore', 'Borgonovo Val Tidone'], 'C.erika Lavezzola': ['Copparo', 'Conselice'],
    'Calcio Forlimpopoli 1928': ['Montiano', 'Forlimpopoli'], 'Calcio Pontelagoscuro': ['San Possidonio', 'Ferrara'], 'Ceretolese': ['Solarolo', 'Casalecchio di Reno'], 'Classe': ['Maiolo', 'Ravenna'],
    'Colombaro': ['Montefiorino', 'Formigine'], 'Crespo Calcio': ['Sala Baganza', 'Valsamoggia'], 'Daino Santa Croce': ['Casalgrande', 'Reggio Emilia'], 'Due Emme 1992': ['Tredozio', 'Mercato Saraceno'],
    'F.C. Valsa Savignano': ['Montegridolfo', 'Savignano sul Panaro'], 'Fognano Calcio': ['Camposanto', 'Parma'], 'Fosso Ghiaia': ['Borghi', 'Ravenna'], 'Frugesport': ['Fiumalbo', 'Massa Lombarda'],
    'Gallo': ['Pianello Val Tidone', 'Poggio Renatico'], 'Granata': ['Mirandola', 'Cesenatico'], 'Junior Drago': ['Rocca San Casciano', 'Gossolengo'], 'Junior Finale': ['Fusignano', 'Finale Emilia'],
    'Levizzano': ['Serramazzoni', 'Castelvetro di Modena'], 'Madonnina Calcio': ['Casalgrande', 'Modena'], 'Marzolara': ['Maranello', 'Calestano'], 'Montombraro 1929': ['Nonantola', 'Zocca'],
    'Pianta': ['Cadelbosco di Sopra', 'Forlì'], 'Polisportiva il Cervo': ['Montegridolfo', 'Collecchio'], 'Real Salabolognese': ['San Pietro in Casale', 'Sala Bolognese'], 'Reno Molinella 1911': ['Casalecchio di Reno', 'Molinella'],
    'Rivara': ['Villa Minozzo', 'San Felice sul Panaro'], 'Rumagna': ['Maranello', 'Cesena'], 'S. Ermete 1970': ['Cervia', 'Santarcangelo di Romagna'], 'San Lazzaro A.farnesiana': ['Fontanelice', 'Piacenza'],
    'San Bartolo Gabicce Mare': ["Castelnovo ne' Monti", 'Gabicce Mare'], 'San Lorenzo Monticelli': ['Parma', "Monticelli d'Ongina"], 'San Secondo 1917': ['Gossolengo', 'San Secondo Parmense'], 'San Vittore': ['Luzzara', 'Cesena'],
    'Savarna': ['Fontanellato', 'Ravenna'], 'Savena Calcio': ['Fontevivo', 'Bologna'], 'Savio Calcio': ['Baiso', 'Ravenna'], 'Sermide Calcio': ['Tizzano Val Parma', 'Sermide e Felonica'],
    'Sporting Fiorenzuola': ['Dovadola', 'Fiorenzuola'], 'Stella Azzurra Zolino': ['Cento', 'Imola'], 'Stella Rossa C.borsetti': ['Morciano di Romagna', 'Ravenna'], 'Superga 63': ['Rocca San Casciano', 'Cattolica'],
    'Tozzona Pedagna': ['Monte San Pietro', 'Imola'], 'Trebbo 1979': ['Fiumalbo', 'Castel Maggiore'], 'Unione Calciocasalese': ["Varano de' Melegari", 'Casalmaggiore'], 'United Montefredente': ['Sasso Marconi', 'San Benedetto Val di Sambro'],
    'Vecchiazzano': ['Montegridolfo', 'Forlì'], 'Vezzano': ['Maiolo', 'Vezzano sul Crostolo'], 'Viadana': ['Bardi', 'Viadana'], 'Viarolese Sissa': ['Castelnovo di Sotto', 'Sissa Trecasali'],
    'Vicofertile': ['Solignano', 'Parma'], 'Victoria': ['San Pietro in Casale', 'Rimini'], 'Virtus Libertas': ['Sarmato', 'Reggio Emilia'], 'Vis RF Faventia': ['Gossolengo', 'Faenza'],
    'Vis S.prospero': ['Formigine', 'San Prospero'], 'Ziano': ['Spilamberto', 'Ziano Piacentino'], 'Afc Santa Maria Codifiume': ['Marzabotto', 'Argenta'], 'Alberonese': ['Goro', 'Cento'],
    'Amaranto Castel Guelfo': ['Castel Maggiore', 'Castel Guelfo di Bologna'], 'Amici di Stefano 2017': ['Spilamberto', 'Copparo'], 'Antal Pallavicini Uscsi': ['Montegridolfo', 'Bologna'], 'Appennino 2000': ['San Mauro Pascoli', "Castel d'Aiano"],
    'Argentana': ['Bobbio', 'Argenta'], 'Around Sport': ['Borgo Tossignano', 'Longiano'], 'Arzenta': ['Travo', 'Argenta'], 'Asar Accademia Calcio': ['Saludecio', 'Riccione'],
    'Astra': ['Riccione', 'Parma'], 'Athletic Club 1969': ['Goro', 'Marzabotto'], 'Athletic Poggio': ['Saludecio', 'Poggio Torriana'], 'Athletic Valli': ['Carpi', 'Mirandola'],
    'Atletic Frampula': ['Castelvetro Piacentino', 'Forlì'], 'Atletic Progetto Montagna': ["Sant'Ilario d'Enza", "Castelnovo ne' Monti"], 'Atletico Borgo 1993': ['Minerbio', 'Bologna'], 'Balca Poggese': ['Monte San Pietro', 'Poggio Renatico'],
    'Barcaccia': ['Bologna', 'Canossa'], 'Bobbio 2012 Perino': ['Bobbio', 'Ferriere'], 'Borgo Tuliero': ['Farini', 'Faenza'], 'Centro Polivalente Limidi': ['San Pietro in Cerro', 'Soliera'],
    'Combisalso': ['Caorso', 'Salsomaggiore'], 'Consandolo Calcio': ['Fontevivo', 'Argenta'], 'Consolata 67': ['Riolo Terme', 'Sassuolo'], 'Corlo': ['Cattolica', 'Formigine'],
    'Dismano United': ['Fiumalbo', 'Cesena'], 'Dogatese': ['Soragna', 'Ostellato'], 'Eri 96 Baganzola': ['Carpi', 'Parma'], 'Fiumanese': ['Cento', 'Predappio'],
    "Fly Sant'Antonio 1929": ['Pavullo nel Frignano', 'Medicina'], 'Folgore Futura': ['Talamello', 'Medesano'], 'Fonta Calcio 2011': ['Budrio', 'Fontanellato'], 'Fornace Zarattini': ['Sarsina', 'Ravenna'],
    'Fossolo 76 Calcio': ['Casalgrande', 'Bologna'], 'Frutteti': ['Fontanelice', 'Ferrara'], 'Funo': ['Montefiorino', 'Argelato'], 'Ghiare': ['Lagosanto', 'Langhirano'],
    'Giovanili Santerno': ['Ferrara', 'Ravenna'], 'Laghese': ['Castelvetro Piacentino', 'Lagosanto'], 'Latino': ['Castrocaro Terme e Terra del Sole', 'Rimini'], 'Levante': ['Castelnuovo Rangone', 'Brescello'],
    'Libertas Ghepard Calcio': ["Castell'Arquato", 'Sala Bolognese'], 'Lovers 1997': ['Premilcuore', 'Argelato'], 'Low Street Ponte Nuovo': ['Borgo Tossignano', 'Ravenna'], 'M.t. 1960': ['Fontanelice', 'Montechiarugolo'],
    'Madonna di Sotto': ['Vigolzone', 'Sassuolo'], 'Marina Calcio': ['San Possidonio', 'Ravenna'], 'Mezzano': ['Galeata', 'Ravenna'], 'Miramare United': ['Casalgrande', 'Rimini'],
    'Monte Grimano Terme': ['Ferrara', 'Monte Grimano Terme'], 'Montecavolo': ['Borgo Val di Taro', 'Quattro Castella'], 'Morciano Calcio': ['Camposanto', 'Morciano di Romagna'], 'Murri San Lazzaro': ['Bologna', 'San Lazzaro di Savena'],
    'Olimpia Quartesana': ['Scandiano', 'Ferrara'], 'Original Celtic Bhoys': ['Galeata', 'Reggio Emilia'], 'Ozzano Claterna': ['Canossa', "Ozzano dell'Emilia"], 'Pavullo F.c.f': ['Solarolo', 'Pavullo nel Frignano'],
    'PGS Smile': ['Budrio', 'Formigine'], 'Pianellese': ['Felino', 'Pianello Val Tidone'], 'Pioppe Calcio': ['Castelvetro di Modena', 'Vergato'], 'Piumazzo 1970': ['Lugo', 'Castelfranco Emilia'],
    'Pol. Guarda': ['Vigolzone', 'Riva del Po'], 'Polisportiva Capanni': ['Bagnolo in Piano', 'Savignano sul Rubicone'], 'Polisportiva Cognentese': ['Sissa Trecasali', 'Modena'], 'Polisportiva Inzani': ['San Giorgio Piacentino', 'Parma'],
    'Polisportiva Roteglia': ["Varano de' Melegari", 'Castellarano'], 'Polisportiva Solarese': ['Solarolo', 'Bomporto'], 'Ponte Ronca': ['Casalecchio di Reno', 'Zola Predosa'], 'Pontolliese 1907': ['Massa Lombarda', "Ponte dell'Olio"],
    'Porretta 1924': ['Gazzola', 'Alto Reno Terme'], 'Porto Fuori Calcio': ['Montecchio Emilia', 'Ravenna'], 'PSP': ['Travo', 'Imola'], 'Puianello': ['Coli', 'Quattro Castella'],
    'Punta Marina Terme': ['Forlì', 'Ravenna'], 'Rapid Viadana': ['Gatteo', 'Viadana'], 'Rayo Granarolo': ['San Giorgio di Piano', "Granarolo dell'Emilia"], 'Real Bologna': ['Bologna', 'Castenaso'],
    'Real Dragone': ['Bagnacavallo', 'Palagano'], 'Real Montefeltro': ['Baricella', 'San Leo'], 'Real Morciano': ['Borgo Val di Taro', 'Morciano di Romagna'], 'Real Voltanese F.c': ['Guiglia', 'Lugo'],
    'Riolese Sportiva': ['Agazzano', 'Riolo Terme'], 'River Delfini 2018': ['Besenzone', 'Rimini'], 'Riverniviano': ['Maiolo', 'Rivergaro'], 'Rubicone Calisese': ['Calendasco', 'Cesena'],
    'San Bartolomeo in Bosco': ['Castel Guelfo di Bologna', 'Ferrara'], 'San Zaccaria': ['Savignano sul Panaro', 'Ravenna'], 'Saliceta Polisportiva': ['Castrocaro Terme e Terra del Sole', 'Modena'], 'Salicetese': ['Campogalliano', 'Cadeo'],
    'San Carlo': ['Castel di Casio', 'Cesena'], 'San Colombano Italtex': ['Fontevivo', 'Meldola'], 'San Faustino': ['Caorso', 'Rubiera'], 'San Giuseppe Calcio': ['San Lazzaro di Savena', 'Piacenza'],
    'San Leo C.s.m': ['San Leo', 'Sorbolo Mezzani'], 'San Paolo': ['Rottofreno', 'Modena'], 'San Polo Calcio (pc)': ['Alta Val Tidone', 'Podenzano'], 'San Polo Calcio (pr)': ['Montechiarugolo', 'Torrile'],
    'San Prospero': ['San Prospero', 'Correggio'], 'Sannazzarese': ['Zocca', "Monticelli d'Ongina"], 'Santagata Sport': ['Castiglione dei Pepoli', "Sant'Agata sul Santerno"], 'Siepelunga Bellaria': ['Bellaria-Igea Marina', 'Bologna'],
    'Solignano (mo)': ['Solignano', 'Castelvetro di Modena'], 'Spezzanese': ['Casalecchio di Reno', 'Fiorano Modenese'], 'Sport Club Mezzani': ['Goro', 'Sorbolo Mezzani'], 'Sporting Valsanterno': ['Castelvetro Piacentino', 'Casalfiumanese'],
    'Torresavio': ['Montecchio Emilia', 'Cesena'], 'Tresigallo Calcio': ['Savignano sul Panaro', 'Tresignana'], 'Ubersetto': ['Casina', 'Fiorano Modenese'], 'Vallalta': ['Bettola', 'Concordia sulla Secchia'],
    'Valsambro': ['Fabbrico', 'San Benedetto Val di Sambro'], 'Valtarese Calcio': ['Castel di Casio', 'Borgo Val di Taro'], 'Valverde': ['Fontanellato', 'Cesenatico'], 'Vatra': ['San Cesario sul Panaro', 'Lugo'],
    'Venturina Art': ['San Pietro in Casale', 'Gaggio Montano'], 'Vigolo': ['Marzabotto', 'Piacenza'], 'Virtus Bagnolo': ['Bagnolo Cremasco', 'Bagnolo in Piano'], 'Virtus Calerno': ['Solarolo', "Sant'Ilario d'Enza"],
    'Virtus Cibeno': ['Riccione', 'Carpi'], 'Virtus Mandrio': ['Poggio Renatico', 'Correggio'], 'Virtus Possidiese': ['Meldola', 'San Possidonio'], 'Virtus San Mauro a Mare': ['Rivergaro', 'San Mauro Pascoli'],
    'Vita 1907': ['Medolla', 'Faenza'], 'Wild Bagnara': ['Sassuolo', 'Bagnara di Romagna'], 'XII Morelli': ['Vernasca', 'Cento'], 'Airone Petroniano': ['Bologna', 'Calderara di Reno'],
    'Sporting Valsetta': ['Castiglione dei Pepoli', 'Monzuno'], 'Cesenatico FC': ['Cesena', 'Cesenatico'], 'Monari Nasi San Damaso': ['Travo', 'Modena'], 'Virtus Castelfranco': ['Cattolica', 'Castelfranco Emilia'],
    'Persiceto Calcio': ['Castelnovo di Sotto', 'San Giovanni in Persiceto'], 'Libertas Castel San Pietro': ['Argenta', 'Castel San Pietro Terme'], 'United Valsamoggia': ['Castel San Giovanni', 'Valsamoggia'], 'Casalecchio 1921': ['Dozza', 'Casalecchio di Reno'],
    'Real Medla': ['Quattro Castella', 'Meldola'], 'Portomaggiore': ['Sogliano al Rubicone', 'Portomaggiore'] },
  mig1140: {
    'Belvedere': ['Firenze', 'Grosseto'], 'Castelnuovo Garfagnana': ['Castelnuovo Berardenga', 'Castelnuovo di Garfagnana'], 'Fratres Perignano': ['Firenze', 'Casciana Terme Lari'], 'Lampo Meridien': ['Firenze', 'Lamporecchio'],
    'Real Forte Querceta': ['Firenze', 'Forte dei Marmi'], 'San Giuliano': ['Firenze', 'San Giuliano Terme'], 'Tuttocuoio': ['Firenze', 'San Miniato'], 'Antella': ['Firenze', 'Bagno a Ripoli'],
    'Asta': ['Firenze', 'Siena'], 'Baldaccio Bruni': ['Firenze', 'Sansepolcro'], 'Colligiana': ['Firenze', "Colle Val d'Elsa"], 'Lastrigiana': ['Firenze', 'Lastra a Signa'],
    'Sansovino': ['Firenze', 'Monte San Savino'], 'Sestese': ['Firenze', 'Sesto Fiorentino'], 'Atletico Maremma': ['Grosseto', 'Orbetello'], 'New Team San Giuliano': ['San Giuliano Terme', 'San Romano in Garfagnana'],
    'Piazza 55': ['Pescia', 'Piazza al Serchio'], 'Urbino Taccola': ['Vecchiano', 'Vicopisano'], 'Atletico Spedalino': ['Pistoia', 'Agliana'], 'Stella Rossa': ['Montale', 'Castelfranco di Sotto'],
    'Chianti Nord': ['Scandicci', 'Fiesole'], 'Daytona Calcio': ['Firenze', 'Campi Bisenzio'], 'Sporting Arno': ['Firenze', 'Scandicci'], 'Capolona Quarata': ['Capolona', 'Arezzo'],
    'Castelnuovese': ['Castelnuovo Berardenga', 'Cavriglia'], 'Spoiano': ['Arezzo', 'Civitella in Val di Chiana'], 'Atletico Etruria': ['Casciana Terme Lari', 'Collesalvetti'], 'Acciaiolo Calcio': ['Marliana', 'Fauglia'],
    "Audace Isola D'Elba": ['Terricciola', 'Portoferraio'], 'Colli Marittimi': ['San Godenzo', 'Montescudaio'], 'Rosignano Solvay 1922': ['Castelfiorentino', 'Rosignano Marittimo'], 'Crespina Calcio': ['Pratovecchio Stia', 'Crespina Lorenzana'],
    'Donoratico': ['Lamporecchio', 'Castagneto Carducci'], 'Vada 1963': ['Zeri', 'Rosignano Marittimo'], 'Alberese': ['Vagli Sotto', 'Grosseto'], 'Argentario': ['Poggibonsi', 'Monte Argentario'],
    'Campiglia Colle': ['Castiglion Fiorentino', "Colle Val d'Elsa"], "Ponte D'Arbia": ['Fiesole', "Monteroni d'Arbia"], 'Rosia': ["Rignano sull'Arno", 'Sovicille'], 'Torrenieri': ['Collesalvetti', 'Montalcino'],
    'Gragnolese': ['Massa e Cozzile', 'Fivizzano'], 'Monti Unione Sportiva': ['Pietrasanta', 'Licciana Nardi'], 'Monzone 1926': ['Asciano', 'Fivizzano'], 'Pappiana': ['Licciana Nardi', 'San Giuliano Terme'],
    'Pontasserchio': ['Riparbella', 'San Giuliano Terme'], 'Ricortola 1972': ['Massa e Cozzile', 'Massa'], 'San Macario Oltreserchio': ['Fauglia', 'Lucca'], 'San Vitale Candia': ['Castelfranco Piandiscò', 'Massa'],
    'Serricciolo': ['Portoferraio', 'Aulla'], 'Valfreddana': ['Calcinaia', 'Pescaglia'], 'Vallizeri': ['San Romano in Garfagnana', 'Zeri'], 'Atletico Castiglione': ['Arezzo', 'Castiglione di Garfagnana'],
    'Atletico Penarol': ['Lamporecchio', 'Gallicano'], 'Cascio': ['Cascina', 'Molazzana'], 'Diavoli Neri Gorfigliano': ['Vicopisano', 'Minucciano'], 'Folgor Marlia 1905': ['Calenzano', 'Capannori'],
    'Ghivizzano': ['Massa', 'Coreglia Antelminelli'], 'Morianese': ['Castiglion Fibocchi', 'Lucca'], 'Staffoli': ['Greve in Chianti', "Santa Croce sull'Arno"], 'Vorno 1972': ['Massa Marittima', 'Capannori'],
    'Cintolese Calcio': ['Poppi', 'Monsummano Terme'], 'Las Vegas': ['Licciana Nardi', 'Vaiano'], 'Maliseti Seano': ['Laterina Pergine Valdarno', 'Prato'], 'Montagna Pistoiese': ['Pistoia', 'San Marcello Piteglio'],
    'Montalbano Cecina': ["Colle di Val d'Elsa", 'Larciano'], 'Olimpia': ['Guardistallo', 'Quarrata'], 'Olmi': ['Altopascio', 'Agliana'], 'San Felice': ['Seravezza', 'Massa e Cozzile'],
    'Valbisenzio Calcioacademy': ['Montieri', 'Vaiano'], 'Valenzatico Calcio': ['Pelago', 'Quarrata'], 'Albereta San Salvi': ['Coreglia Antelminelli', 'Firenze'], 'Antellese Calcio': ['Pieve Fosciana', 'Bagno a Ripoli'],
    'Duccio Dini': ['Volterra', 'Firenze'], 'Floriagafir Bellariva': ['Palazzuolo sul Senio', 'Firenze'], 'Leccese': ['Sesto Fiorentino', 'Reggello'], 'Ludus 90 Valle Dell Arno': ['Palaia', 'Fiesole'],
    'Molinense': ['Castel Focognano', 'Pontassieve'], 'Rignano Calcio': ['Pieve Fosciana', "Rignano sull'Arno"], 'San Clemente': ['Montecatini Val di Cecina', 'Reggello'], 'Sancat': ['Castelnuovo di Garfagnana', 'Firenze'],
    'Virtus Bronzetto 1963': ['Marliana', 'Firenze'], 'Virtus Lilliano': ['Capalbio', 'Bagno a Ripoli'], 'Audace Legnaia': ['Montecatini-Terme', 'Firenze'], 'Casellina': ['Capoliveri', 'Scandicci'],
    'Castellina Scalo': ['Mulazzo', 'Monteriggioni'], 'Grevigiana': ['Capannoli', 'Greve in Chianti'], 'Mercatale': ['Terricciola', 'San Casciano in Val di Pesa'], 'Nuova Sangimignanese Calcio': ['Massa Marittima', 'San Gimignano'],
    'Polisportiva la Lanterna': ['Scarperia e San Piero', 'Lastra a Signa'], 'Porta Romana': ['Asciano', 'Firenze'], 'San Maria': ['Montevarchi', 'Empoli'], 'Sambuca U. Casini': ['Gambassi Terme', 'Barberino Tavarnelle'],
    'San Giusto le Bagnese': ['Bagnone', 'Firenze'], 'San Vincenzo a Torri': ['San Vincenzo', 'Scandicci'], 'Sporting Lazzeretto': ['Porcari', 'Cerreto Guidi'], 'Staggia': ['Pomarance', 'Poggibonsi'],
    'Virtus Rifredi': ['Orbetello', 'Firenze'], 'Atletica Castello': ['Massa', 'Firenze'], 'Atletico Esperia': ['Poppi', 'Firenze'], 'Florence Sporting Club': ['Signa', 'Firenze'],
    'Laurenziana': ['Torrita di Siena', 'Firenze'], 'Mezzana': ['Castel Focognano', 'Prato'], 'Naldi': ['Santa Fiora', 'Carmignano'], 'Paperino San Giorgio': ['Fucecchio', 'Prato'],
    'Reconquista': ['Piombino', 'Scarperia e San Piero'], 'Rinascita Doccia': ['Agliana', 'Sesto Fiorentino'], 'San Lorenzo Campi Giovani': ['Gallicano', 'Campi Bisenzio'], 'San Giusto': ['Castel del Piano', 'Prato'],
    'Scarperia 1920': ['Castelnuovo di Val di Cecina', 'Scarperia e San Piero'], 'Sesto Calcio 2010': ['Sassetta', 'Sesto Fiorentino'], 'Virtus Comeana': ['Certaldo', 'Carmignano'], 'Castelfranco Calcio': ['Capolona', 'Castelfranco di Sotto'],
    'Corazzano': ['Buggiano', 'San Miniato'], 'Forcoli 1921 Valdera': ['San Marcello Piteglio', 'Palaia'], 'Golena Darno': ['Marradi', 'Pisa'], 'Marinese 1925 F.c': ["Rignano sull'Arno", 'Pisa'],
    'Montefoscoli Calcio 1922': ['Villafranca in Lunigiana', 'Palaia'], 'Ponte a Cappiano F.c': ['Barberino Tavarnelle', 'Fucecchio'], 'Ponte a Elsa 2005': ['Filattiera', 'San Miniato'], 'Porta a Lucca': ['Lucca', 'Pisa'],
    'San Prospero Navacchio': ['Villa Collemandina', 'Cascina'], 'Stella Azzurra': ['Abetone Cutigliano', 'Pontedera'], 'Volterrana 2016': ['Santa Fiora', 'Volterra'], 'Castelnuovo Val di Cecina': ['Seggiano', 'Castelnuovo di Val di Cecina'],
    'Guasticce': ['Impruneta', 'Collesalvetti'], 'La Cantera Acli Gabbro': ['Firenze', 'Rosignano Marittimo'], 'Monteverdi 2006': ['Abbadia San Salvatore', 'Monteverdi Marittimo'], 'Palazzi Calcio': ['Vicopisano', 'Cecina'],
    'Riotorto': ['Monterotondo Marittimo', 'Piombino'], 'Tirrenia': ['Pietrasanta', 'Pisa'], 'Tre e 23 Academy': ['Firenze', 'Livorno'], 'Arno Castiglioni Laterina': ['Bientina', 'Laterina Pergine Valdarno'],
    'Calcio Pestello': ['Portoferraio', 'Montevarchi'], 'Fratta S.caterina': ['Borgo a Mozzano', 'Cortona'], 'Fratticciola': ['Capalbio', 'Cortona'], 'Fulgor Castelfranco': ['Capolona', 'Castelfranco Piandiscò'],
    'Guazzino': ['Castel Focognano', 'Sinalunga'], 'M.c. Valdichiana Calcio': ['Vaiano', 'Marciano della Chiana'], 'Pieve al Toppo 06': ['Scarlino', 'Civitella in Val di Chiana'], 'Pratovecchio Pol': ['Signa', 'Pratovecchio Stia'],
    'Rassina': ['Monteverdi Marittimo', 'Castel Focognano'], 'Vaggio Piandisco 1932': ['Pieve Fosciana', 'Castelfranco Piandiscò'], 'Atletico Piazze': ['Pescia', 'Cetona'], 'Fonte Bel Verde': ['Abbadia San Salvatore', 'San Casciano dei Bagni'],
    'Gruppo Sportivo Petroio': ['Altopascio', 'Montalcino'], 'Luigi Meroni': ['Rosignano Marittimo', 'Siena'], 'Monteroni': ['Quarrata', "Monteroni d'Arbia"], 'Monticchiello': ['Cetona', 'Pienza'],
    'Nuova Polisportiva Serre': ['Lucca', 'Rapolano Terme'], 'Quercegrossa': ['Monterchi', 'Castelnuovo Berardenga'], 'Unione Pol.poliziana': ['San Romano in Garfagnana', 'Montepulciano'], 'Voluntas': ['Villa Collemandina', 'Trequanda'],
    'Alta Maremma': ['Grosseto', 'Roccastrada'], 'Amiata': ['Signa', 'Abbadia San Salvatore'], 'Fonteblanda': ['Piancastagnaio', 'Orbetello'], 'Intercomunale S.fiora': ['Pratovecchio Stia', 'Santa Fiora'],
    'Magliano Santandrea': ['Pieve Santo Stefano', 'Orbetello'], 'Mancianomarsiliana': ['Castellina in Chianti', 'Manciano'], 'Paganico': ['Barga', 'Civitella Paganico'], 'Ribolla': ['Bagnone', 'Roccastrada'],
    'Sticciano': ['Lucca', 'Roccastrada'] },
  mig1150: {
    'Chiesanuova': ['Ancona', 'Treia'], 'Sangiustese': ['Ancona', 'Monte San Giusto'], 'Castelfrettese': ['Castelfidardo', 'Falconara Marittima'], 'Monturano Calcio': ['Fermo', 'Monte Urano'],
    'Della Rovere Calcio': ['Senigallia', 'Terre Roveresche'], 'Maior': ['Senigallia', 'Colli al Metauro'], 'Osteria Nuova': ['Pesaro', 'Montelabbate'], 'Real Altofoglia': ['Lunano', "Belforte all'Isauro"],
    'Piane MG': ['Montegranaro', 'Montegiorgio'], 'Salvano': ['Ascoli Piceno', 'Fermo'], 'Tirassegno 95': ['Ascoli Piceno', 'Fermo'], 'Cesane': ['Fossombrone', 'Isola del Piano'],
    'Furlo': ['Fermignano', 'Acqualagna'], 'Olimpya Villa Palombara': ['Pesaro', 'Montefelcino'], 'Babbucce': ['Pesaro', 'Tavullia'], 'Casa 33': ['Fano', 'Pesaro'],
    'Valfoglia': ['Vallefoglia', 'Montecalvo in Foglia'] },
  mig1160: {
    'Cittadella Modena': ['Cittadella', 'Modena'], "Sant'Angelo": ['Milano', "Sant'Angelo Lodigiano"], 'Budoni': ['Roma', 'Budoni'], 'Cos Sarrabus Ogliastra': ['Roma', 'Muravera'],
    'Monastir': ['Roma', 'Monastir'], 'Ossese': ['Roma', 'Ossi'], 'Albalonga': ['Roma', 'Albano Laziale'], 'Aranova': ['Roma', 'Fiumicino'],
    'Unipomezia': ['Roma', 'Pomezia'], 'Afragolese': ['Roma', 'Afragola'], 'Gelbison': ['Roma', 'Vallo della Lucania'], 'Paganese': ['Paganico Sabino', 'Pagani'],
    'Sarnese': ['Roma', 'Sarno'], 'Turris': ['Bari', 'Torre del Greco'], 'Nocerina': ['Bari', 'Nocera Inferiore'], 'Palmese': ['Bari', 'Palma Campania'],
    'Real Normanna': ['Bari', 'Aversa'], 'Ebolitana': ['Bari', 'Eboli'], 'Gladiator': ['Bari', 'Santa Maria Capua Vetere'], 'Castrumfavara': ['Palermo', 'Favara'],
    'Nissa': ['Palermo', 'Caltanissetta'], 'Nuova Igea Virtus': ['Palermo', 'Barcellona Pozzo di Gotto'], 'Digiesse Praiatortora': ['Palermo', 'Praia a Mare'], 'Reggina': ['Palermo', 'Reggio Calabria'],
    'Sambiase': ['Palermo', 'Lamezia Terme'], 'Vibonese': ['Palermo', 'Vibo Valentia'], 'Borgo Palidoro': ['Roma', 'Fiumicino'], 'Fregene': ['Roma', 'Fiumicino'],
    'W3 Maccarese': ['Roma', 'Fiumicino'], 'Arce': ['Roma', 'Arce'], 'Città MSG Campano': ['Roma', 'Monte San Giovanni Campano'], 'Sterparo': ['Roma', 'Ripi'],
    'A. Ferraris Villanova': ['Roma', 'Guidonia'], 'Anitrella': ['Roma', 'Monte San Giovanni Campano'], 'Atletico Lariano': ['Ariano Irpino', 'Lariano'], 'Campo di Carne': ['Roma', 'Aprilia'],
    'Cynthia': ['Roma', 'Genzano di Roma'], 'Gregoriana': ['Roma', 'San Gregorio da Sassola'], 'Hermada': ['Roma', 'Terracina'], 'Nova 7': ['Roma', 'Guidonia'],
    'Nuova Pescia Romana': ['Roma', 'Montalto di Castro'], "Campo dell'Oro": ['Roma', 'Civitavecchia'], 'Maremmana': ['Grosseto', 'Montalto di Castro'], 'Etrurians': ['Pontecagnano Faiano', 'Ladispoli'],
    'Tirreno Sansa': ['Casalecchio di Reno', 'Roma'], 'FC Sassacci': ['Viterbo', 'Civita Castellana'] },
  mig1170: {
    'Torrese': ["Torre de' Passeri", 'Castellalto'], 'FC Matese': ['Bojano', 'Piedimonte Matese'], 'Aurora Alto Casertano': ['Venafro', 'Pietramelara'], 'CNC Sporting': ['Campobasso', 'Campomarino'],
    'Ortigia': ['Montesilvano', 'Ortucchio'], 'Marruci': ["L'Aquila", 'Pizzoli'], 'Lorenzo Giangiacomo Villa': ['Villa Santa Maria', 'Francavilla al Mare'], 'Val di Sangro': ['Castel di Sangro', 'Atessa'],
    'Vis Cerratina': ['Pescara', 'Pianella'], 'Ala Fidelis': ['Campobasso', 'Alfedena'], 'Real Santangiolese': ['Campobasso', "Sant'Angelo d'Alife"], 'Real Volturno': ['Campobasso', 'Pietramelara'],
    'Maronea': ['Campobasso', 'Montefalcone nel Sannio'], 'Polisportiva Fortore': ['Campobasso', 'San Bartolomeo in Galdo'], 'Molise United': ['Campobasso', 'Portocannone'], 'Casali Dauni': ['Campobasso', 'Casalvecchio di Puglia'],
    'Frentania': ['Campobasso', 'Serracapriola'], 'Polisportiva Civitate': ['Campobasso', 'San Paolo di Civitate'], 'Cerrese 1980': ['Campobasso', 'Cerro al Volturno'] },
  mig1180: {
    'Albanova': ['Napoli', 'Casal di Principe'], 'Virtus Puteolana': ['Napoli', 'Pozzuoli'], 'Virtus Stabia': ['Napoli', 'Castellammare di Stabia'], 'Heraclea': ['Napoli', 'Candela'],
    'Alta Hirpinia': ['Napoli', 'Montella'], 'Folgore Cappella': ['Napoli', 'Bacoli'], 'Academy Pasquale Foggia': ['Foggia', 'Acerra'], 'Rione Terra': ['Napoli', 'Pozzuoli'],
    'Marchesa': ['Napoli', 'Boscoreale'], 'Boca Academy': ['Napoli', 'Portici'], 'Viribus Unitis 1917': ['Napoli', 'Somma Vesuviana'], 'San Giorgio Calcio': ['Napoli', 'San Giorgio a Cremano'],
    'Vico Calcio': ['Napoli', 'Palma Campania'], 'Agropoli': ['Sarno', 'Agropoli'], 'Prosangiorgese': ['San Giorgio a Cremano', 'Castel San Giorgio'], 'Victoria Marra': ['Pontecagnano Faiano', 'Scafati'],
    'Poseidon 1958': ['Salerno', 'Capaccio Paestum'], 'New Ten Old Gen': ['Napoli', 'Aversa'], 'Nuova San Martino': ['Napoli', 'Grazzanise'], 'Ciro Caruso': ['Napoli', 'Giugliano'],
    'CUS Vesevo': ['Napoli', 'Ercolano'], 'Real RF': ['Napoli', 'Succivo'], 'Real San Giovanni': ['Napoli', 'Frattamaggiore'], 'Stella Rossa Duemilasei': ['Rimini', 'Napoli'],
    'Tavernanova Calcio': ['Napoli', 'Casalnuovo di Napoli'], 'Messercola': ['Napoli', 'Cervino'], 'Comprensorio Miscano': ['Napoli', 'Montecalvo Irpino'], 'Sporting Venticano Pietradefusi': ['Pietradefusi', 'Venticano'],
    'Felice Scandone': ['Avellino', 'Montella'], 'Miuli': ['Avellino', 'Marigliano'], 'Piazzolla FC': ['Napoli', 'Nola'], "Sant'Andrea": ['Napoli', "Sant'Andrea di Conza"],
    'FC Leopardi': ['Napoli', 'Torre del Greco'], 'Micri': ['Napoli', "Pomigliano d'Arco"], 'San Giovanni Battista': ['Napoli', 'Massa Lubrense'], 'Atletico Nuceria 2017': ['Nocera Inferiore', 'Nocera Superiore'],
    'Bagnese Calcio': ['Napoli', 'Scafati'], 'Fidelis Agro': ['Sarno', 'Nocera Inferiore'], 'Piccolo Stadio Red Lions': ['Napoli', "Cava de' Tirreni"], 'Caprioli': ['Capri', 'Pisciotta'],
    'Akropolis 2021': ['Napoli', 'Serre'], 'Faraone': ['Napoli', 'Rofrano'], 'Quadrivio': ['Napoli', 'Campagna'], 'Real Carillia': ['Napoli', 'Altavilla Silentina'],
    'Atletico Agropoli': ['Sarno', 'Agropoli'], 'Giffonese': ['Grumo Nevano', 'Giffoni Valle Piana'], 'Lavorate Calcio': ['Battipaglia', 'Sarno'], 'Alessandro de Dominicis': ['Torre Le Nocelle', 'Bonito'],
    'Andreolana Sport': ['Mugnano di Napoli', 'Santa Maria Capua Vetere'], 'Angels Episcopio': ['Gesualdo', 'Sarno'], 'Antonio Tedino': ['Baronissi', 'Foglianise'], 'Borbonia Felix': ['San Martino Valle Caudina', 'Mugnano di Napoli'],
    'Boys Melito': ['Pontelandolfo', 'Melito di Napoli'], 'Casola Calcio': ['Vibonati', 'Casola di Napoli'], 'Club Pontecagnano': ['Maiori', 'Pontecagnano Faiano'], 'Dbfs San Pietro': ['Mariglianella', 'Napoli'],
    'Ebvrvm 2024': ['Vairano Patenora', 'Eboli'], 'Football Club Lago Patria': ['Pozzuoli', 'Giugliano'], 'Football Club Montefalcone': ['Tramonti', 'Montefalcone di Val Fortore'], 'Fox Paestum': ['Torre Annunziata', 'Capaccio Paestum'],
    'G. Carotenuto': ['Castelpagano', 'Monteforte Irpino'], 'Gaianese': ['Morigerati', 'Fisciano'], 'Mithraeum 2018': ['Piano di Sorrento', 'Santa Maria Capua Vetere'], 'Nova Spes': ['Contursi Terme', 'Montoro'],
    'Olevanese 2025': ['Calitri', 'Olevano sul Tusciano'], 'Palinuro 2023': ['San Gregorio Matese', 'Centola'], 'Piano Pizzeria Lucia': ['Atripalda', 'Piano di Sorrento'], 'Picentina 2022': ['Serramezzana', 'Giffoni Sei Casali'],
    'Piedimonte Calcio': ['Marzano di Nola', 'Nocera Inferiore'], 'Polisportiva Conza 2023': ['Roscigno', 'Conza della Campania'], 'Polisportiva Terminio': ['Castel San Giorgio', 'Volturara Irpina'], 'Pro Sala Football Club': ['Montoro', 'Sala Consilina'],
    'Protopisani Soccer': ['Vietri sul Mare', 'Napoli'], 'Quinque de Roca': ['Castelvenere', 'Roccarainola'], 'Real Anzano 2023': ["Sant'Angelo a Fasanella", 'Anzano di Puglia'], 'Real Cilento 2022': ['Castellabate', 'Stella Cilento'],
    'Real Gricignano': ['Marzano Appio', 'Gricignano di Aversa'], 'Real Spartacus': ['Corbara', 'Recale'], 'Rinascita Marzanese': ['Boscoreale', 'Marzano di Nola'], 'Rinascita Sanfeliciana': ['Castel Baronia', 'San Felice a Cancello'],
    'Rufoli': ['San Marco dei Cavoti', 'Salerno'], 'Salzano Team Calcio': ['Marano di Napoli', 'Nocera Superiore'], 'Santa Tecla Calcio 2019': ['Montecorvino Rovella', 'Montecorvino Pugliano'], 'Serra 2007': ['San Giovanni a Piro', 'Pratola Serra'],
    'Socrates Carpignano': ['Cervino', 'Grottaminarda'], 'Sol Sports Club': ['Alfano', 'Solofra'], 'Valanfra Football Club': ['Volla', 'Marigliano'], 'Valentino Mazzola': ['San Rufo', 'Pellezzano'],
    'Dinamo San Felice': ['San Gregorio Matese', 'Montoro'], 'Vibinum Calcio': ['Pompei', 'Bovino'], 'Eclanese': ['Casapesenna', 'Mirabella Eclano'], 'Santangelo a Scala': ['Scala', "Sant'Angelo a Scala"],
    'Banzano Football Club': ['Carinaro', 'Montoro'], 'Frasso Club 2014': ['Rofrano', 'Frasso Telesino'], 'Academy Brignola': ['Pisciotta', 'Telese Terme'], 'Sporting Santantimo': ['Chiusano di San Domenico', "Sant'Antimo"],
    'Olimpia San Marco 2025': ['San Nicola Manfredi', 'San Marco Evangelista'], 'Atletico Speranza': ['Andretta', 'San Felice a Cancello'], 'Virtus Secondigliano': ['San Marcellino', 'Napoli'], 'Cortocircuito': ['Stio', 'Boscoreale'],
    'Real Sanseverino': ['Ottaviano', 'Mercato San Severino'], 'Zenit Pontecagnano 2025': ['Caggiano', 'Pontecagnano Faiano'], 'Real Santa Cecilia 2025': ['Pago del Vallo di Lauro', 'Eboli'], 'Castelnuovo Cilento': ['San Giovanni a Piro', 'Castelnuovo Cilento'],
    'Atletico San Marco': ['Roccapiemonte', 'Camerota'], 'Polisportiva Lorenzo Toriello': ['Napoli', 'San Michele di Serino'] },
  mig1190: {
    'Brilla Campi': ['Bari', 'Campi Salentina'], 'Polimnia': ['Bari', 'Polignano a Mare'], 'Taurisano': ['Bari', 'Taurisano'], 'Ugento': ['Bari', 'Ugento'],
    'Arboris Belli': ['Bari', 'Alberobello'], 'Atletico Gargano': ['Bari', 'Vieste'], 'Don Uva': ['Bari', 'Bisceglie'], 'San Marco': ['Bari', 'San Marco in Lamis'],
    'Atletico Tricase': ['Bari', 'Tricase'], 'Ruffano': ['Bari', 'Ruffano'], 'San Vito': ['Bari', 'San Vito dei Normanni'], 'Sava': ['Bari', 'Sava'],
    'Sporting Oria': ['Bari', 'Oria'], 'Terre di Acaya e Roca': ['Bari', 'Vernole'], 'Real Siti': ['Foggia', 'Stornarella'] },
  mig1200: {
    'Admo Pro Pellaro': ['Cosenza', 'Reggio Calabria'], 'Deliese': ['Cosenza', 'Delianuova'], 'Isola Capo Rizzuto': ['Cosenza', 'Isola di Capo Rizzuto'], 'Nuova Ada': ['Catanzaro', 'Dasà'],
    'Prasar': ['Lamezia Terme', 'Catanzaro'] },
  mig1210: {
    'Kamarat': ['Palermo', 'Cammarata'], 'San Giorgio Piana': ['Palermo', 'Piana degli Albanesi'], 'Gemini Calcio': ['Palermo', 'San Giovanni Gemini'], 'Oratorio San Ciro e Giorgio': ['Palermo', 'Marineo'],
    'Aluntina': ["Sant'Agata di Militello", "San Marco d'Alunzio"], 'Pro Mende': ['Palermo', 'Santa Lucia del Mela'], 'Nuova Rinascita': ['Palermo', 'Patti'], 'Etnea Calcio Club': ['Catania', 'Linguaglossa'],
    'Futura': ['Catania', 'Taormina'], 'Real Rocchenere': ['Mongiuffi Melia', 'Pagliara'], 'Belsitana': ['Palermo', 'Montemaggiore Belsito'], 'Club Sportivo': ['Messina', 'Oliveri'],
    'Melas': ['Messina', 'Santa Lucia del Mela'], 'Polisportiva Orsa': ['Messina', 'Barcellona Pozzo di Gotto'], 'Rocca 2023 Dil': ['Messina', 'Capri Leone'], 'Aci e Galatea': ['Messina', 'Acireale'],
    'Alkantara': ['Messina', 'Castiglione di Sicilia'], 'Città di Santa Teresa': ['Messina', 'Santa Teresa di Riva'], 'D. Stella Nascente': ['Messina', "Aci Sant'Antonio"], 'Virtus Russocalcio': ['Messina', 'Santa Venerina'],
    'Motta': ['Catania', "Motta Sant'Anastasia"], 'San Pietro': ['Catania', 'San Pietro Clarenza'], 'Sporting Casale': ['Catania', 'Catenanuova'], 'Città di Santa Croce': ['Ragusa', 'Santa Croce Camerina'],
    'Don Bosco 2000': ['Ragusa', 'Aidone'] },
  mig1220: {
    'Atletico Uri': ['Cagliari', 'Uri'], 'Ilvamaddalena': ['Cagliari', 'La Maddalena'], 'Accademia Sulcitana': ['Carbonia', 'Villa San Pietro'], 'Tharros': ['Cabras', 'Oristano'],
    'Monte Alma': ['Sassari', 'Nulvi'], 'Gialeto': ['Cagliari', 'Serramanna'], 'Idolo': ['Cagliari', 'Arzana'], 'Don Bosco Fortitudo': ['Cagliari', 'Guspini'],
    'Verde Isola': ['Cagliari', 'Carloforte'], 'Lulese': ['Nuoro', 'Lula'], 'Supramonte': ['Nuoro', 'Orgosolo'], 'Lauras': ['Sassari', 'Luras'],
    'Malaspina': ['Sassari', 'Osilo'], 'Accademia Sarrabese': ['Cagliari', 'Villaputzu'], 'Kalagonis': ['Cagliari', 'Maracalagonis'], 'La Salle': ['Cagliari', 'Monserrato'],
    'Atletico Cortoghiana': ['Cagliari', 'Carbonia'], 'Bindua': ['Cagliari', 'Iglesias'], 'Matzaccarese': ['Cagliari', 'San Giovanni Suergiu'], 'Pgs Audax': ['Cagliari', 'Capoterra'],
    'Pula': ['Cagliari', 'Pula'], 'Monreale': ['Cagliari', 'San Gavino Monreale'], 'Ales': ['Oristano', 'Ales'], 'Minerva': ['Nuoro', 'Villanova Monteleone'],
    'Turralva': ['Nuoro', 'Torralba'], 'Sporting Paduledda': ['Sassari', "Trinità d'Agultu e Vignola"], 'Turritana': ['Turri', 'Porto Torres'], 'Tzaramonte': ['Sassari', 'Chiaramonti'],
    'Calagonone': ['Nuoro', 'Dorgali'], 'Footballclub Biasì': ['Olbia', 'Padru'], 'Loiri': ['Olbia', 'Loiri Porto San Paolo'], 'Porto Cervo': ['Olbia', 'Arzachena'],
    'Porto San Paolo': ['Olbia', 'Loiri Porto San Paolo'], 'Frassinetti Elmas': ['Villasor', 'Elmas'], 'Santa Lucia Barrali': ['Cagliari', 'Barrali'] },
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
  'Dianese & Golfo': 'Golfo Dianese 1923', 'Don Bosco Vallecrosia Intemelia': 'Vallecrosia Academy', 'Foce del Magra Ameglia': 'Iron Fox Amegliese', "Via dell'Acciaio": "Rabona Via dell'Acciaio", 'Bargagli': 'Bargagli San Siro', 'Segesta Special Service': 'Segesta Sestri Levante', "Olimpic Pra' Pegliese": 'Pegliese', 'San Bartolomeo': 'San Bartolomeo Cervo', 'Follo San Martino': 'Follo', 'Sciarborasca': 'Sciarbo & Cogo', 'Vecchiaudace Campomorone': 'Audace Campomorone',
  'Petroniano Idea Calcio': 'Airone Petroniano', 'Sporting Pianorese 1955': 'Real Sporting Pianorese', 'Valsetta Lagaro': 'Sporting Valsetta', 'Bakia Cesenatico': 'Cesenatico FC', 'Quattro Castella Re': 'Borzanese Quattrocastella', 'Polivalente S.damaso': 'Monari Nasi San Damaso', 'Virtus Castelfrancocalcio': 'Virtus Castelfranco', 'Persiceto 85': 'Persiceto Calcio', 'Libertas Castel S.pietro': 'Libertas Castel San Pietro', 'Bazzanese Calcio 1923': 'United Valsamoggia', 'La Dozza Casalecchio 1921': 'Casalecchio 1921', 'Medla': 'Real Medla', 'Portuense Etrusca': 'Portomaggiore',
  'Portuali Dorica': 'Portuali Ancona', 'Cagliese': 'Cagli Sport Associati', 'San Costanzo': 'San Costanzo Marottese', 'Tavullia Vismara': 'Tavullia Valfoglia', 'Elpidiense Cascinare': 'Elpidiense 1930', 'Palmense': 'Palmense Fermana', 'Castellonese': 'Castelleonese', 'Torre Valfoglia': 'Valfoglia', 'Tevere Sansepolcro': 'Vivi Altotevere Sansepolcro',
  'World Sporting Academy': 'World Sportservice',
  'Volturnia': 'Cerrese 1980',
  'Loreto Toriello': 'Polisportiva Lorenzo Toriello', 'Pimonte Football Club': 'Pimonte 1970',
  'Lipari': 'Ludica Lipari',
  'Next Generation Himalaya': 'Himalaya Mulinu Becciu', 'Frassinettielmas Villasor': 'Frassinetti Elmas', 'Santa Lucia': 'Santa Lucia Barrali', 'Sporting Mandas': 'Unione Sportiva Mandas', 'Sporting Alghero': 'La Palma Sporting Alghero', 'Antiochense Calasetta': 'Calasetta' };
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
    if (S && S.clubs && (S.renV || 0) < 1220) { S.renV = 1220; amaRename(); }   // prima i nomi, poi i comuni; aumentare il numero quando si allunga AMA_REN
    if (S && S.clubs) for (const [k, fix] of Object.entries(AMA_FIX)) if (!S[k]) { S[k] = 1; amaFixTowns(fix); }
    if (S && S.clubs && !S.mig0970 && typeof fxAddLower === 'function') {   // V.0.96.0-0.97.0: categorie inferiori all'estero (idempotente)
      S.mig0970 = 1; const k = fxAddLower(); if (k && typeof DB !== 'undefined' && DB) DB._idx = null;
    }
    if (S && S.player && !S.mig1420 && typeof orMigra === 'function') { S.mig1420 = 1; orMigra(); }
    if (S && S.player && S.vita && !S.mig1440 && typeof lgMigra === 'function') { S.mig1440 = 1; lgMigra(); }   // V.0.144.0: di chi sono i figli, gli ex   // V.0.142.0: la nazionalità scritta a mano diventa un paese
    if (S && S.player && S.clubs && !S.mig1460 && typeof pnMigra === 'function') { S.mig1460 = 1; pnMigra(); }   // V.0.146.0: partner, ex e amici sono persone con nome e cognome
    if (S && S.player && S.clubs && !S.mig1680 && typeof stSync === 'function') { S.mig1680 = 1; stSync(); }   // V.0.168.0: studi che finiscono, storie che partono da quando vi siete conosciuti
    if (S && S.vita && S.vita.trying && S.vita.partner && typeof vpSame === 'function' && vpSame(S.vita.partner)) { S.vita.trying = null; S.vita.adoz = S.vita.adoz || { at: bondNow() + rint(40, 90) }; }   // V.0.154.0: affido o adozione, non una gravidanza
    if (S && S.msgs) S.msgs.forEach(m => { if (m.ev === 'bz_allarga' && m.state === 'open' && !(m.data || {}).what) { m.state = 'done'; m.read = 1; m.title = 'Nessuna novità: ' + ((m.data || {}).n || 'l\'attività'); } });   // V.0.148.0: proposte vuote già in Posta
    if (S && S.clubs && typeof fxNew === 'function' && fxNew() && typeof DB !== 'undefined' && DB) DB._idx = null;   // V.0.145.0: i paesi piccoli
    if (S && S.clubs && typeof fxRealize === 'function' && fxRealize() && typeof DB !== 'undefined' && DB) DB._idx = null;
  } catch (e) { console.error(e); }
  return r; }; }
