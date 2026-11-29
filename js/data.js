/* GPverse — GP Calcio — dati di base
   (c) GPverse. Città reali, club e persone di fantasia. */
'use strict';

// [nome, geo] — geo: 0 = estremo nord, 100 = estremo sud (serve per i gironi e per le distanze)
// Le prime 100 città ospitano i club professionistici (Serie A, B, C).
const CITIES = [
 ['Roma',58],['Milano',12],['Napoli',72],['Torino',10],['Palermo',91],['Genova',22],['Bologna',29],['Firenze',37],
 ['Bari',70],['Catania',95],['Venezia',15],['Verona',17],['Messina',89],['Padova',16],['Trieste',13],['Brescia',14],
 ['Parma',25],['Taranto',77],['Prato',36],['Modena',26],['Reggio Calabria',90],['Reggio Emilia',25],['Perugia',46],['Ravenna',29],
 ['Livorno',40],['Cagliari',86],['Foggia',66],['Rimini',33],['Salerno',74],['Ferrara',23],['Sassari',80],['Latina',63],
 ['Monza',11],['Siracusa',98],['Pescara',52],['Bergamo',12],['Forlì',30],['Trento',7],['Vicenza',16],['Terni',51],
 ['Bolzano',4],['Novara',12],['Piacenza',21],['Ancona',42],['Andria',69],['Arezzo',41],['Udine',9],['Cesena',31],
 ['Lecce',81],['Pesaro',37],['La Spezia',28],['Alessandria',18],['Barletta',68],['Catanzaro',87],['Pistoia',35],['Pisa',39],
 ['Lucca',35],['Brindisi',79],['Como',10],['Treviso',14],['Varese',9],['Grosseto',47],['Asti',17],['Caserta',68],
 ['Ragusa',99],['Cremona',19],['Pavia',16],['Carpi',24],['Massa',31],['Potenza',73],['Cosenza',83],['Vigevano',15],
 ['Lamezia Terme',87],['Trapani',90],['Viterbo',55],['Matera',75],['Avellino',70],['Benevento',67],['Crotone',86],['Savona',24],
 ['Lecco',10],['Mantova',20],['Frosinone',64],['Cuneo',21],['Pordenone',11],['Agrigento',97],['Imperia',27],['Teramo',50],
 ['Chieti',53],['Campobasso',62],['L\'Aquila',54],['Rovigo',21],['Belluno',7],['Sondrio',5],['Biella',11],['Vercelli',14],
 ['Gubbio',44],['Siena',43],['Empoli',38],['Sassuolo',26],
 // centri minori
 ['Legnano',11],['Busto Arsizio',10],['Seregno',11],['Lumezzane',13],['Chiari',13],['Crema',16],['Lodi',16],['Fidenza',23],
 ['Imola',29],['Faenza',30],['Lugo',28],['Cattolica',34],['Fano',38],['Senigallia',40],['Jesi',42],['Macerata',44],
 ['Fermo',46],['Ascoli Piceno',48],['Civitanova',45],['Foligno',48],['Spoleto',49],['Orvieto',52],['Rieti',55],['Tivoli',59],
 ['Anzio',61],['Aprilia',61],['Cassino',65],['Formia',66],['Sora',63],['Isernia',63],['Termoli',60],['Vasto',57],
 ['Lanciano',55],['Sulmona',56],['Avezzano',57],['Giulianova',49],['Nola',71],['Aversa',70],['Torre del Greco',72],['Pompei',73],
 ['Sorrento',74],['Battipaglia',75],['Eboli',75],['Cava de\' Tirreni',74],['Nocera Inferiore',73],['Altamura',72],['Monopoli',74],['Bisceglie',69],
 ['Molfetta',70],['Trani',69],['Cerignola',67],['Manfredonia',65],['San Severo',64],['Gallipoli',83],['Nardò',82],['Martina Franca',76],
 ['Francavilla Fontana',78],['Melfi',70],['Rossano',83],['Vibo Valentia',88],['Paola',84],['Acireale',94],['Gela',97],['Caltanissetta',95],
 ['Enna',95],['Marsala',91],['Mazara del Vallo',92],['Licata',97],['Modica',99],['Bagheria',91],['Olbia',79],['Nuoro',82],
 ['Oristano',84],['Alghero',81],['Iglesias',87],['Carbonia',88],['Tempio Pausania',79],['Sanremo',28],['Chiavari',24],['Rapallo',23],
 ['Ivrea',9],['Pinerolo',12],['Bra',20],['Alba',19],['Chieri',12],['Casale Monferrato',15],['Tortona',18],['Novi Ligure',19],
 ['Domodossola',6],['Verbania',8],['Saronno',11],['Gallarate',10],['Cantù',10],['Desio',11],['Merate',10],['Treviglio',13],
 ['Darfo Boario',10],['Desenzano',15],['Salò',14],['Bassano del Grappa',13],['Schio',14],['Thiene',14],['Cittadella',14],['Este',18],
 ['Chioggia',18],['San Donà di Piave',13],['Portogruaro',12],['Conegliano',11],['Montebelluna',12],['Feltre',9],['Gorizia',10],['Monfalcone',12],
 ['Rovereto',9],['Arco',9],['Merano',3],['Bressanone',2],['Brunico',1],['Fiorenzuola',22],['Salsomaggiore',23],['Guastalla',23],
 ['Correggio',24],['Mirandola',22],['Vignola',27],['Cento',24],['Comacchio',25],['Argenta',26],['Poggibonsi',42],['Colle Val d\'Elsa',42],
 ['Montevarchi',40],['Sansepolcro',42],['Cortona',44],['Piombino',45],['Cecina',43],['Viareggio',34],['Pontedera',39],['San Miniato',38],
 ['Fucecchio',37],['Figline',39],['Città di Castello',43],['Assisi',47],['Todi',49],['Narni',52],['Civitavecchia',56],['Fiumicino',59],
 ['Ladispoli',57],['Velletri',61],['Frascati',60],['Pomezia',61],['Terracina',64],['Fondi',65],['Gaeta',66],['Ostuni',78],['Fasano',76],
];

const NOMI = ['Luca','Marco','Andrea','Matteo','Lorenzo','Alessandro','Francesco','Davide','Simone','Federico','Riccardo','Gabriele',
 'Tommaso','Leonardo','Edoardo','Giacomo','Nicolò','Filippo','Pietro','Samuele','Emanuele','Daniele','Stefano','Paolo','Giorgio',
 'Antonio','Giuseppe','Salvatore','Vincenzo','Mattia','Christian','Manuel','Diego','Alessio','Michele','Fabio','Roberto','Enrico',
 'Valerio','Cristian','Raffaele','Gennaro','Ciro','Domenico','Claudio','Massimo','Jacopo','Elia','Kevin','Denis'];
const COGNOMI = ['Rossi','Russo','Ferrari','Esposito','Bianchi','Romano','Colombo','Ricci','Marino','Greco','Bruno','Gallo','Conti',
 'De Luca','Mancini','Costa','Giordano','Rizzo','Lombardi','Moretti','Barbieri','Fontana','Santoro','Mariani','Rinaldi','Caruso',
 'Ferrara','Galli','Martini','Leone','Longo','Gentile','Martinelli','Vitale','Lombardo','Serra','Coppola','De Santis','D\'Angelo',
 'Marchetti','Parisi','Villa','Conte','Ferraro','Ferri','Fabbri','Bianco','Marini','Grasso','Valentini','Messina','Sala','De Rosa',
 'Gatti','Pellegrini','Palumbo','Sanna','Farina','Rizzi','Monti','Cattaneo','Morelli','Amato','Silvestri','Mazza','Testa','Grassi',
 'Pellegrino','Carbone','Giuliani','Benedetti','Barone','Rossetti','Caputo','Montanari','Guerra','Palmieri','Bernardi','Martino',
 'Fiore','De Angelis','Ferretti','Bellini','Basile','Riva','Donati','Piras','Vitali','Battaglia','Sartori','Neri','Costantini'];

const COLORI = [['#c8102e','#ffffff'],['#003da5','#ffffff'],['#000000','#ffffff'],['#ffd100','#003da5'],['#00843d','#ffffff'],
 ['#6c1d45','#ffffff'],['#7a003c','#ffd100'],['#e35205','#000000'],['#5bc2e7','#ffffff'],['#000000','#c8102e'],
 ['#003da5','#c8102e'],['#ffd100','#c8102e'],['#00843d','#000000'],['#ffffff','#c8102e'],['#ffffff','#003da5'],['#4b306a','#ffffff']];

// Piramide italiana (semplificata nel numero di gironi delle categorie dilettanti)
const TIERS = [
 {name:'Serie A',            short:'A',   gironi:1, size:20, base:76, pro:true,  fac:1.00},
 {name:'Serie B',            short:'B',   gironi:1, size:20, base:65, pro:true,  fac:0.85},
 {name:'Serie C',            short:'C',   gironi:3, size:20, base:56, pro:true,  fac:0.70},
 {name:'Serie D',            short:'D',   gironi:4, size:18, base:49, pro:false, fac:0.55},
 {name:'Eccellenza',         short:'Ecc', gironi:4, size:16, base:43, pro:false, fac:0.45},
 {name:'Promozione',         short:'Pro', gironi:4, size:16, base:38, pro:false, fac:0.36},
 {name:'Prima Categoria',    short:'1ª',  gironi:4, size:16, base:33, pro:false, fac:0.28},
 {name:'Seconda Categoria',  short:'2ª',  gironi:4, size:16, base:29, pro:false, fac:0.22},
 {name:'Terza Categoria',    short:'3ª',  gironi:4, size:16, base:25, pro:false, fac:0.16},
];
const GIRONI = 'ABCDEFGHI';

// Attributi (scala 1-20 come in FM)
const ATTRS = [
 ['tec','Tecnica','Tecnici'],['pas','Passaggio','Tecnici'],['tir','Tiro','Tecnici'],['dri','Dribbling','Tecnici'],
 ['mar','Marcatura','Difensivi'],['con','Contrasto','Difensivi'],
 ['pos','Posizione','Mentali'],['dec','Decisioni','Mentali'],['det','Determinazione','Mentali'],
 ['vel','Velocità','Fisici'],['res','Resistenza','Fisici'],['for','Forza','Fisici'],
 ['rif','Riflessi','Portiere'],['pre','Presa','Portiere'],
];
const FISICI = ['vel','res','for'];

const ROLES = {
 P:{name:'Portiere',       w:{rif:5,pre:5,pos:3,dec:2,det:1,for:1,vel:1,pas:1}, gShare:0,    aShare:0.01},
 D:{name:'Difensore',      w:{mar:4,con:4,pos:3,for:2,vel:2,dec:2,det:1,pas:1,res:1,tec:1}, gShare:0.05, aShare:0.07},
 C:{name:'Centrocampista', w:{pas:4,tec:3,dec:3,res:2,pos:2,dri:1,tir:1,con:1,det:1,vel:1}, gShare:0.12, aShare:0.20},
 A:{name:'Attaccante',     w:{tir:5,dri:3,tec:3,vel:3,dec:2,for:1,det:1,pas:1}, gShare:0.30, aShare:0.14},
};

const FOCUS = {
 gen:{name:'Generale',              w:{}},
 tec:{name:'Tecnica e palleggio',   w:{tec:2.5,pas:2.5,dri:2.5}},
 tir:{name:'Tiro e finalizzazione', w:{tir:3,tec:1.5}},
 dif:{name:'Difesa',                w:{mar:2.5,con:2.5,pos:2}},
 fis:{name:'Preparazione fisica',   w:{vel:2.5,res:2.5,for:2.5}},
 men:{name:'Tattica e mentalità',   w:{dec:2.5,pos:2.5,det:2}},
 gk: {name:'Allenamento portieri',  w:{rif:3,pre:3}},
};
const INTENSITA = {leg:{name:'Leggero',g:0.75,inj:0.6}, norm:{name:'Normale',g:1,inj:1}, int:{name:'Intenso',g:1.3,inj:1.8}};

// Curva di sviluppo: frazione del potenziale raggiunta a una certa età
const AGE_CURVE = [[4,0.06],[5,0.10],[8,0.24],[11,0.38],[14,0.56],[16,0.68],[18,0.80],[20,0.89],[23,0.96],[26,1],[29,1],
 [31,0.97],[33,0.92],[35,0.85],[37,0.77],[40,0.66],[45,0.5],[50,0.38],[60,0.25]];

const INFORTUNI_LIEVI = ['Contrattura al polpaccio','Distorsione alla caviglia','Affaticamento muscolare','Contusione alla coscia','Lieve stiramento'];
const INFORTUNI_MEDI = ['Stiramento al bicipite femorale','Lesione muscolare','Distorsione al ginocchio','Frattura di un dito del piede','Pubalgia'];
const INFORTUNI_GRAVI = ['Rottura del legamento crociato','Frattura di tibia e perone','Lesione del tendine d\'Achille','Lesione del menisco con complicazioni'];

// longitudine approssimativa (gradi est) per calcolare le distanze reali tra le città
const LON = {'Roma':12.5,'Milano':9.2,'Napoli':14.3,'Torino':7.7,'Palermo':13.4,'Genova':8.9,'Bologna':11.3,'Firenze':11.3,'Bari':16.9,'Catania':15.1,
'Venezia':12.3,'Verona':11,'Messina':15.6,'Padova':11.9,'Trieste':13.8,'Brescia':10.2,'Parma':10.3,'Taranto':17.2,'Prato':11.1,'Modena':10.9,
'Reggio Calabria':15.6,'Reggio Emilia':10.6,'Perugia':12.4,'Ravenna':12.2,'Livorno':10.3,'Cagliari':9.1,'Foggia':15.5,'Rimini':12.6,'Salerno':14.8,'Ferrara':11.6,
'Sassari':8.6,'Latina':12.9,'Monza':9.3,'Siracusa':15.3,'Pescara':14.2,'Bergamo':9.7,'Forlì':12,'Trento':11.1,'Vicenza':11.5,'Terni':12.6,
'Bolzano':11.4,'Novara':8.6,'Piacenza':9.7,'Ancona':13.5,'Andria':16.3,'Arezzo':11.9,'Udine':13.2,'Cesena':12.2,'Lecce':18.2,'Pesaro':12.9,
'La Spezia':9.8,'Alessandria':8.6,'Barletta':16.3,'Catanzaro':16.6,'Pistoia':10.9,'Pisa':10.4,'Lucca':10.5,'Brindisi':17.9,'Como':9.1,'Treviso':12.2,
'Varese':8.8,'Grosseto':11.1,'Asti':8.2,'Caserta':14.3,'Ragusa':14.7,'Cremona':10,'Pavia':9.2,'Carpi':10.9,'Massa':10.1,'Potenza':15.8,
'Cosenza':16.3,'Vigevano':8.9,'Lamezia Terme':16.3,'Trapani':12.5,'Viterbo':12.1,'Matera':16.6,'Avellino':14.8,'Benevento':14.8,'Crotone':17.1,'Savona':8.5,
'Lecco':9.4,'Mantova':10.8,'Frosinone':13.3,'Cuneo':7.5,'Pordenone':12.7,'Agrigento':13.6,'Imperia':8,'Teramo':13.7,'Chieti':14.2,'Campobasso':14.7,
"L'Aquila":13.4,'Rovigo':11.8,'Belluno':12.2,'Sondrio':9.9,'Biella':8.1,'Vercelli':8.4,'Gubbio':12.6,'Siena':11.3,'Empoli':10.9,'Sassuolo':10.8,
'Legnano':8.9,'Busto Arsizio':8.9,'Seregno':9.2,'Lumezzane':10.3,'Chiari':9.9,'Crema':9.7,'Lodi':9.5,'Fidenza':10.1,'Imola':11.7,'Faenza':11.9,
'Lugo':11.9,'Cattolica':12.7,'Fano':13,'Senigallia':13.2,'Jesi':13.2,'Macerata':13.5,'Fermo':13.7,'Ascoli Piceno':13.6,'Civitanova':13.7,'Foligno':12.7,
'Spoleto':12.7,'Orvieto':12.1,'Rieti':12.9,'Tivoli':12.8,'Anzio':12.6,'Aprilia':12.7,'Cassino':13.8,'Formia':13.6,'Sora':13.6,'Isernia':14.2,
'Termoli':15,'Vasto':14.7,'Lanciano':14.4,'Sulmona':13.9,'Avezzano':13.4,'Giulianova':13.9,'Nola':14.5,'Aversa':14.2,'Torre del Greco':14.4,'Pompei':14.5,
'Sorrento':14.4,'Battipaglia':15,'Eboli':15.1,"Cava de' Tirreni":14.7,'Nocera Inferiore':14.6,'Altamura':16.6,'Monopoli':17.3,'Bisceglie':16.5,'Molfetta':16.6,'Trani':16.4,
'Cerignola':15.9,'Manfredonia':15.9,'San Severo':15.4,'Gallipoli':18,'Nardò':18,'Martina Franca':17.3,'Francavilla Fontana':17.6,'Melfi':15.7,'Rossano':16.6,'Vibo Valentia':16.1,
'Paola':16,'Acireale':15.2,'Gela':14.2,'Caltanissetta':14.1,'Enna':14.3,'Marsala':12.4,'Mazara del Vallo':12.6,'Licata':13.9,'Modica':14.8,'Bagheria':13.5,
'Olbia':9.5,'Nuoro':9.3,'Oristano':8.6,'Alghero':8.3,'Iglesias':8.5,'Carbonia':8.5,'Tempio Pausania':9.1,'Sanremo':7.8,'Chiavari':9.3,'Rapallo':9.2,
'Ivrea':7.9,'Pinerolo':7.3,'Bra':7.9,'Alba':8,'Chieri':7.8,'Casale Monferrato':8.5,'Tortona':8.9,'Novi Ligure':8.8,'Domodossola':8.3,'Verbania':8.6,
'Saronno':9,'Gallarate':8.8,'Cantù':9.1,'Desio':9.2,'Merate':9.4,'Treviglio':9.6,'Darfo Boario':10.2,'Desenzano':10.5,'Salò':10.5,'Bassano del Grappa':11.7,
'Schio':11.4,'Thiene':11.5,'Cittadella':11.8,'Este':11.7,'Chioggia':12.3,'San Donà di Piave':12.6,'Portogruaro':12.8,'Conegliano':12.3,'Montebelluna':12,'Feltre':11.9,
'Gorizia':13.6,'Monfalcone':13.5,'Rovereto':11,'Arco':10.9,'Merano':11.2,'Bressanone':11.7,'Brunico':11.9,'Fiorenzuola':9.9,'Salsomaggiore':10,'Guastalla':10.7,
'Correggio':10.8,'Mirandola':11.1,'Vignola':11,'Cento':11.3,'Comacchio':12.2,'Argenta':11.8,'Poggibonsi':11.1,"Colle Val d'Elsa":11.1,'Montevarchi':11.6,'Sansepolcro':12.1,
'Cortona':12,'Piombino':10.5,'Cecina':10.5,'Viareggio':10.2,'Pontedera':10.6,'San Miniato':10.9,'Fucecchio':10.8,'Figline':11.5,'Città di Castello':12.2,'Assisi':12.6,
'Todi':12.4,'Narni':12.5,'Civitavecchia':11.8,'Fiumicino':12.2,'Ladispoli':12.1,'Velletri':12.8,'Frascati':12.7,'Pomezia':12.5,'Terracina':13.2,'Fondi':13.4,
'Gaeta':13.6,'Ostuni':17.6,'Fasano':17.4};
function cityDist(a, b) { // a,b: {geo, lon}
  return Math.hypot(a.geo - b.geo, (a.lon - b.lon) * 7.5);
}

/* ---------- V.0.2.0: allenamento deciso dal mister ---------- */
// tipi di seduta: peso sugli attributi
const SESS = {
  gio: { n: 'Giochi di abilità', s: 'Giochi', w: { tec: 2, dri: 2, vel: 1 } },
  tec: { n: 'Tecnica', s: 'Tecnica', w: { tec: 2, pas: 2, dri: 1.5 } },
  tir: { n: 'Tiro in porta', s: 'Tiro', w: { tir: 3, tec: 1 } },
  fis: { n: 'Preparazione atletica', s: 'Atletica', w: { vel: 2, res: 2.5, for: 2 }, f: 1.4 },
  tat: { n: 'Tattica', s: 'Tattica', w: { pos: 2.5, dec: 2, mar: 1 } },
  dif: { n: 'Fase difensiva', s: 'Difesa', w: { mar: 2.5, con: 2.5, pos: 1 } },
  pos: { n: 'Possesso palla', s: 'Possesso', w: { pas: 2.5, dec: 1.5, tec: 1 } },
  par: { n: 'Partitella', s: 'Partitella', w: { dec: 1, tec: 1, pas: 1, res: 1 } },
  rif: { n: 'Rifinitura e palle inattive', s: 'Rifinitura', w: { pos: 1, dec: 1 }, f: 0.5 },
  rec: { n: 'Defaticante', s: 'Recupero', w: {}, f: 0.2 },
};
const GIORNI = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];
// settimana tipo per livello (indice giorno 0 = lunedì); md = giorno partita
const PLANS = {
  baby:     { name: 'Scuola calcio',                 md: 5, d: { 1: ['gio'], 3: ['gio', 'par'] } },
  base:     { name: 'Attività di base',              md: 5, d: { 0: ['tec'], 2: ['gio', 'tir'], 4: ['tec', 'par'] } },
  youthAma: { name: 'Settore giovanile dilettanti',  md: 5, d: { 0: ['fis', 'tec'], 2: ['tat', 'tir'], 4: ['pos', 'par'] } },
  youthPro: { name: 'Settore giovanile professionistico', md: 5, d: { 0: ['rec'], 1: ['tec', 'fis'], 2: ['tat'], 3: ['tir', 'dif'], 4: ['rif'] } },
  ama2:     { name: 'Dilettanti (due sere)',         md: 6, d: { 1: ['fis', 'par'], 3: ['tat', 'tir'] } },
  ama3:     { name: 'Dilettanti (tre sere)',         md: 6, d: { 0: ['fis'], 2: ['tat', 'tec'], 4: ['tir', 'par'] } },
  semi:     { name: 'Semiprofessionisti',            md: 6, d: { 0: ['rec'], 1: ['fis', 'tec'], 2: ['tat'], 3: ['tir', 'dif'], 4: ['rif'] } },
  pro:      { name: 'Professionisti',                md: 6, d: { 0: ['rec'], 1: ['fis', 'tec'], 2: ['tat', 'dif'], 3: ['pos', 'tir'], 4: ['tat'], 5: ['rif'] } },
};
const STILI = { tec: 'Tecnico', fis: 'Atletico', tat: 'Tattico' };
// scelte del giocatore
const PRESENZA = { sempre: { n: 'A tutti gli allenamenti', a: 1, fid: 0.6 }, spesso: { n: 'Ogni tanto salto', a: 0.7, fid: -1.2 }, raro: { n: 'Ci vado poco', a: 0.35, fid: -3 } };
const IMPEGNO = { min: { n: 'Il minimo', g: 0.8, inj: 0.7, fid: -0.8, c: 3 }, norm: { n: 'Normale', g: 1, inj: 1, fid: 0.1, c: 0 }, max: { n: 'Al massimo', g: 1.2, inj: 1.35, fid: 0.6, c: -3 } };
const EXTRA = {
  none: { n: 'Nessuno', w: {} },
  tec:  { n: 'Palleggio e tecnica al parchetto', w: { tec: 2.5, dri: 2, pas: 1 } },
  tir:  { n: 'Tiri contro il muro', w: { tir: 3, tec: 1 } },
  fis:  { n: 'Corsa e palestra', w: { vel: 2, res: 2.5, for: 2 } },
  men:  { n: 'Video e studio tattico', w: { pos: 2, dec: 2.5 } },
  gk:   { n: 'Lavoro da portiere con un amico', w: { rif: 3, pre: 3 } },
};
// formato di gioco per categoria (FIGC: Piccoli Amici 3c3, Primi Calci 5c5, Pulcini 7c7, Esordienti 9c9)
const FORMATI = { pa: { n: 3, mod: '1-1-1', gk: false, min: 45 }, pc: { n: 5, mod: '2-1-1', gk: true, min: 50 },
  pu: { n: 7, mod: '2-3-1', gk: true, min: 60 }, es: { n: 9, mod: '3-3-2', gk: true, min: 70 } };
const MODULI = ['4-4-2', '4-3-3', '3-5-2', '4-2-3-1', '4-3-1-2'];

/* ---------- V.0.4.1: i miei allenamenti extra (cambiano con l'età) ---------- */
// a: età minima, z: età massima, f: carico, rec: recupero, inj: rischio, cost: € a seduta, gk: solo portieri
const PERS = {
  riposo:   { n: 'Riposo', s: 'Riposo', a: 0, w: {}, f: 0, rec: 3 },
  compiti:  { n: 'Compiti e riposo', s: 'Compiti', a: 0, z: 15, w: {}, f: 0, rec: 3 },
  cortile:  { n: 'Partitella al parchetto con gli amici', s: 'Parchetto', a: 5, w: { tec: 1.5, dri: 1.5, dec: 1, res: 0.5 }, f: 0.8 },
  muro:     { n: 'Palleggi e passaggi contro il muro', s: 'Muro', a: 5, w: { tec: 2, pas: 2 }, f: 0.6 },
  sport:    { n: 'Un altro sport (nuoto, basket…)', s: 'Altro sport', a: 5, z: 15, w: { vel: 1, res: 1.5, for: 0.5, dec: 0.5 }, f: 0.8 },
  coni:     { n: 'Conduzione e dribbling tra i coni', s: 'Dribbling', a: 8, w: { dri: 3, tec: 1 }, f: 0.7 },
  tiri:     { n: 'Tiri in porta con gli amici', s: 'Tiri', a: 8, w: { tir: 3, tec: 1 }, f: 0.7 },
  parate:   { n: 'Parate con un amico', s: 'Parate', a: 8, gk: true, w: { rif: 3, pre: 3 }, f: 0.7 },
  video:    { n: 'Guardare partite e video di calcio', s: 'Video', a: 10, w: { pos: 2, dec: 2 }, f: 0.1 },
  corsa:    { n: 'Corsa', s: 'Corsa', a: 12, w: { res: 3, vel: 1 }, f: 1.1 },
  corpo:    { n: 'Esercizi a corpo libero', s: 'Corpo libero', a: 13, w: { for: 2, res: 1, vel: 0.5 }, f: 0.9 },
  scatti:   { n: 'Scatti e agilità', s: 'Scatti', a: 14, w: { vel: 3, dri: 0.5 }, f: 1.1, inj: 1.15 },
  privato:  { n: 'Allenatore privato di tecnica', s: 'Tecnica privata', a: 14, w: { tec: 2.5, dri: 1.5, pas: 1.5, tir: 1 }, f: 0.9, cost: 50 },
  piscina:  { n: 'Piscina e recupero', s: 'Piscina', a: 14, w: { res: 0.5 }, f: 0.2, rec: 7, inj: 0.9 },
  palestra: { n: 'Palestra con i pesi', s: 'Palestra', a: 16, w: { for: 3, vel: 1 }, f: 1.3, inj: 1.2 },
  analisi:  { n: 'Analisi video delle tue partite', s: 'Analisi video', a: 16, w: { dec: 3, pos: 2 }, f: 0.1 },
  yoga:     { n: 'Stretching e yoga', s: 'Stretching', a: 16, w: {}, f: 0.2, rec: 5, inj: 0.85 },
  pt:       { n: 'Personal trainer', s: 'Personal trainer', a: 18, w: { for: 2, vel: 2, res: 2, tec: 0.5 }, f: 1.2, cost: 100 },
  fisio:    { n: 'Fisioterapista privato', s: 'Fisioterapia', a: 18, w: {}, f: 0, rec: 9, inj: 0.8, cost: 70 },
};
const PERS_GROUPS = [['Tecnica', ['tec', 'pas', 'dri']], ['Tiro', ['tir']], ['Difesa', ['mar', 'con']], ['Mentale', ['pos', 'dec', 'det']], ['Fisico', ['vel', 'res', 'for']], ['Portiere', ['rif', 'pre']]];
const EXTRA_TO_PERS = { tec: 'muro', tir: 'tiri', fis: 'corsa', men: 'video', gk: 'parate' };

/* ---------- V.0.4.1: club professionistici reali con nome modificato ----------
   Come nei giochi senza licenza: squadre vere (stagione 2026/27), colori sociali veri, nome cambiato in un particolare.
   [nome nel gioco, città, colore 1, colore 2, forza iniziale, girone (solo Serie C)] */
const REAL_CLUBS = {
  0: [
    ['Bergamo Nerazzurra', 'Bergamo', '#1e71b8', '#000000', 79], ['Bologna Rossoblù', 'Bologna', '#a21c26', '#1a2f48', 76],
    ['Cagliari Isolana', 'Cagliari', '#a6192e', '#002350', 70], ['Como Lariana', 'Como', '#003da5', '#ffffff', 75],
    ['Firenze Viola', 'Firenze', '#4b2884', '#ffffff', 76], ['Frosinone Ciociara', 'Frosinone', '#ffd100', '#003da5', 68],
    ['Genova Grifone', 'Genova', '#a21c26', '#1a2f48', 72], ['Milano Nerazzurra', 'Milano', '#0068a8', '#000000', 84],
    ['Torino Bianconera', 'Torino', '#000000', '#ffffff', 81], ['Roma Biancoceleste', 'Roma', '#87d8f7', '#ffffff', 76],
    ['Lecce Giallorossa', 'Lecce', '#ffd100', '#c8102e', 69], ['Milano Rossonera', 'Milano', '#c8102e', '#000000', 81],
    ['Monza Brianzola', 'Monza', '#c8102e', '#ffffff', 70], ['Napoli Partenopea', 'Napoli', '#12a0d7', '#ffffff', 82],
    ['Parma Crociata', 'Parma', '#ffd100', '#003da5', 71], ['Roma Giallorossa', 'Roma', '#8e1f2f', '#f0bc42', 78],
    ['Sassuolo Neroverde', 'Sassuolo', '#00a752', '#000000', 71], ['Torino Granata', 'Torino', '#8a1e03', '#ffffff', 73],
    ['Udine Bianconera', 'Udine', '#000000', '#ffffff', 72], ['Venezia Arancioneroverde', 'Venezia', '#f47920', '#00843d', 69],
  ],
  1: [
    ['Modena Canarina', 'Modena', '#ffd100', '#003da5', 66], ['Arezzo Amaranto', 'Arezzo', '#8b1a2b', '#ffffff', 62],
    ['Ascoli Bianconera', 'Ascoli Piceno', '#000000', '#ffffff', 62], ['Vicenza Biancorossa', 'Vicenza', '#c8102e', '#ffffff', 64],
    ['Benevento Stregone', 'Benevento', '#ffd100', '#c8102e', 63], ['Pisa Nerazzurra', 'Pisa', '#003da5', '#000000', 66],
    ['Verona Scaligera', 'Verona', '#003da5', '#ffd100', 67], ['Padova Biancoscudata', 'Padova', '#ffffff', '#c8102e', 64],
    ['Mantova Virgiliana', 'Mantova', '#ffffff', '#c8102e', 63], ['Carrara Marmifera', 'Carrara', '#ffd100', '#003da5', 62],
    ['Genova Blucerchiata', 'Genova', '#0055a4', '#ffffff', 66], ['Cesena Cavalluccio', 'Cesena', '#000000', '#ffffff', 64],
    ['Chiavari Biancoceleste', 'Chiavari', '#87cefa', '#ffffff', 62], ['Avellino Irpina', 'Avellino', '#00843d', '#ffffff', 63],
    ['Stabia Gialloblù', 'Castellammare di Stabia', '#ffd100', '#003da5', 63], ['Palermo Rosanero', 'Palermo', '#f5a3c7', '#000000', 68],
    ['Alto Adige Sudtirolo', 'Bolzano', '#c8102e', '#ffffff', 63], ['Cremona Grigiorossa', 'Cremona', '#8a8d8f', '#c8102e', 67],
    ['Empoli Azzurra', 'Empoli', '#005eb8', '#ffffff', 67], ['Catanzaro Giallorossa', 'Catanzaro', '#ffd100', '#c8102e', 66],
  ],
  2: [
    ['Valseriana Celeste', 'Albino', '#87cefa', '#003da5', 54, 0], ['Alcione Meneghina', 'Milano', '#f47920', '#003da5', 53, 0],
    ['Arzignano Chiampo', 'Arzignano', '#ffd100', '#87cefa', 53, 0], ['Carpi Biancorossa', 'Carpi', '#c8102e', '#ffffff', 55, 0],
    ['Cittadella Granata', 'Cittadella', '#8a1e03', '#ffffff', 56, 0], ['Desenzano Gardesana', 'Desenzano', '#003da5', '#ffffff', 52, 0],
    ['Belluno Dolomitica', 'Belluno', '#003da5', '#ffd100', 53, 0], ['Carate Folgore', 'Carate Brianza', '#003da5', '#ffffff', 52, 0],
    ['Gorgonzola Biancazzurra', 'Gorgonzola', '#ffffff', '#003da5', 54, 0], ['Torino Bianconera Under 23', 'Torino', '#000000', '#ffffff', 56, 0],
    ['Lecco Bluceleste', 'Lecco', '#003da5', '#87cefa', 55, 0], ['Lumezzane Rossoblù', 'Lumezzane', '#c8102e', '#003da5', 53, 0],
    ['Novara Azzurra', 'Novara', '#003da5', '#ffffff', 55, 0], ['Franciacorta Ospitaletto', 'Ospitaletto', '#003da5', '#ffd100', 52, 0],
    ['Crema Gialloblù', 'Crema', '#ffd100', '#003da5', 53, 0], ['Vercelli Bianca', 'Vercelli', '#ffffff', '#000000', 54, 0],
    ['Renate Nerazzurra', 'Renate', '#003da5', '#000000', 54, 0], ['Trento Aquilotti', 'Trento', '#ffd100', '#003da5', 55, 0],
    ['Treviso Biancoceleste', 'Treviso', '#87cefa', '#ffffff', 54, 0], ['Brescia Leonessa', 'Brescia', '#003da5', '#ffffff', 59, 0],
    ['Bergamo Nerazzurra Under 23', 'Bergamo', '#1e71b8', '#000000', 56, 1], ['Campobasso Rossoblù', 'Campobasso', '#c8102e', '#003da5', 55, 1],
    ['Forlì Biancorossa', 'Forlì', '#c8102e', '#ffffff', 53, 1], ['Grosseto Maremmana', 'Grosseto', '#c8102e', '#ffffff', 53, 1],
    ['Gubbio Rossoblù', 'Gubbio', '#c8102e', '#003da5', 54, 1], ['Guidonia Montecelio', 'Guidonia', '#c8102e', '#003da5', 53, 1],
    ['Latina Nerazzurra', 'Latina', '#003da5', '#000000', 53, 1], ['Livorno Amaranto', 'Livorno', '#8b1a2b', '#ffffff', 55, 1],
    ['Ostia Lido Biancoviola', 'Roma', '#ffffff', '#4b2884', 52, 1], ['Perugia Grifone', 'Perugia', '#c8102e', '#ffffff', 55, 1],
    ['Pescara Delfino', 'Pescara', '#003da5', '#ffffff', 58, 1], ['Piancastagnaio Bianconera', 'Piancastagnaio', '#000000', '#ffffff', 52, 1],
    ['Pineto Biancazzurra', 'Pineto', '#003da5', '#ffffff', 52, 1], ['Ravenna Giallorossa', 'Ravenna', '#ffd100', '#c8102e', 56, 1],
    ['Reggio Granata', 'Reggio Emilia', '#8a1e03', '#ffffff', 58, 1], ['San Benedetto Rossoblù', 'San Benedetto del Tronto', '#c8102e', '#003da5', 54, 1],
    ['Spezia Aquilotti', 'La Spezia', '#ffffff', '#000000', 59, 1], ['Sassari Rossoblù', 'Sassari', '#c8102e', '#003da5', 54, 1],
    ['Vado Rossoblù', 'Vado Ligure', '#c8102e', '#003da5', 52, 1], ['Pesaro Biancorossa', 'Pesaro', '#c8102e', '#ffffff', 54, 1],
    ['Altamura Biancorossa', 'Altamura', '#c8102e', '#ffffff', 53, 2], ['Cerignola Ofantina', 'Cerignola', '#ffd100', '#003da5', 55, 2],
    ['Bari Galletto', 'Bari', '#c8102e', '#ffffff', 59, 2], ['Barletta Biancorossa', 'Barletta', '#c8102e', '#ffffff', 53, 2],
    ['Casarano Rossazzurra', 'Casarano', '#c8102e', '#003da5', 53, 2], ['Caserta Rossoblù', 'Caserta', '#c8102e', '#003da5', 54, 2],
    ['Catania Rossazzurra', 'Catania', '#c8102e', '#87cefa', 59, 2], ['Cava Metelliana', 'Cava de\' Tirreni', '#003da5', '#ffffff', 54, 2],
    ['Cosenza Lupi', 'Cosenza', '#c8102e', '#003da5', 56, 2], ['Crotone Pitagorica', 'Crotone', '#c8102e', '#003da5', 56, 2],
    ['Foggia Satanelli', 'Foggia', '#c8102e', '#000000', 56, 2], ['Giugliano Gialloblù', 'Giugliano', '#ffd100', '#003da5', 53, 2],
    ['Milano Nerazzurra Under 23', 'Milano', '#0068a8', '#000000', 56, 2], ['Monopoli Biancoverde', 'Monopoli', '#00843d', '#ffffff', 55, 2],
    ['Picerno Rossoblù', 'Picerno', '#c8102e', '#003da5', 53, 2], ['Potenza Rossoblù', 'Potenza', '#c8102e', '#003da5', 55, 2],
    ['Salerno Granata', 'Salerno', '#8a1e03', '#ffffff', 58, 2], ['Torre Annunziata Bianca', 'Torre Annunziata', '#ffffff', '#000000', 53, 2],
    ['Scafati Gialloblù', 'Scafati', '#ffd100', '#003da5', 53, 2], ['Sorrento Rossonera', 'Sorrento', '#c8102e', '#000000', 53, 2],
  ],
};
// città delle squadre reali non presenti nell'elenco principale: [nome, geo, longitudine]
[['Giugliano', 72, 14.2], ['Carrara', 31, 10.1], ['Castellammare di Stabia', 73, 14.5], ['Albino', 12, 9.8], ['Arzignano', 16, 11.3], ['Carate Brianza', 11, 9.2],
 ['Gorgonzola', 12, 9.4], ['Ospitaletto', 13, 10.1], ['Renate', 11, 9.3], ['Guidonia', 59, 12.7], ['Piancastagnaio', 48, 11.7],
 ['Pineto', 50, 14.1], ['San Benedetto del Tronto', 47, 13.9], ['Vado Ligure', 25, 8.4], ['Casarano', 83, 18.2], ['Picerno', 72, 15.6],
 ['Torre Annunziata', 73, 14.45], ['Scafati', 73, 14.53]].forEach(([n, g, l]) => { CITIES.push([n, g]); LON[n] = l; });
