#!/usr/bin/env python3
# GPverse · Novanta — in che regione sta ogni città dei club esteri (V.0.163.0): js/wdata.js + geonames → js/regioni.js
# Uso: pip install geonamescache && python3 tools/build_regioni.py   (da rifare insieme a build_citta.py quando cambiano i club esteri)
import json, math, os, re, subprocess, collections
import geonamescache
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
src = open(os.path.join(ROOT, 'tools', 'build_citta.py')).read()
ns = {'__file__': os.path.join(ROOT, 'tools', 'build_citta.py')}
exec(src[:src.index("JS = '''")], ns); CC, FIX = ns['CC'], ns['FIX']
exec(src[src.index('def key(s):'):src.index('by = {}')], ns); key = ns['key']
P = lambda s: dict(x.split('=') for x in s.split('; '))
REG = {
 'GER': P('01=Baden-Württemberg; 02=Baviera; 03=Brema; 04=Amburgo; 05=Assia; 06=Bassa Sassonia; 07=Renania Settentrionale-Vestfalia; 08=Renania-Palatinato; 09=Saarland; 10=Schleswig-Holstein; 11=Brandeburgo; 12=Meclemburgo-Pomerania Anteriore; 13=Sassonia; 14=Sassonia-Anhalt; 15=Turingia; 16=Berlino'),
 'ESP': P('07=Baleari; 27=La Rioja; 29=Comunità di Madrid; 31=Murcia; 32=Navarra; 34=Asturie; 39=Cantabria; 51=Andalusia; 52=Aragona; 53=Canarie; 54=Castiglia-La Mancia; 55=Castiglia e León; 56=Catalogna; 57=Estremadura; 58=Galizia; 59=Paesi Baschi; 60=Comunità Valenciana; CE=Ceuta; ML=Melilla'),
 'FRA': P("11=Île-de-France; 24=Centro-Valle della Loira; 27=Borgogna-Franca Contea; 28=Normandia; 32=Alta Francia; 44=Grand Est; 52=Paesi della Loira; 53=Bretagna; 75=Nuova Aquitania; 76=Occitania; 84=Alvernia-Rodano-Alpi; 93=Provenza-Alpi-Costa Azzurra; 94=Corsica"),
 'POR': P('02=distretto di Aveiro; 03=distretto di Beja; 04=distretto di Braga; 05=distretto di Bragança; 06=distretto di Castelo Branco; 07=distretto di Coimbra; 08=distretto di Évora; 09=Algarve; 10=Madera; 11=distretto di Guarda; 13=distretto di Leiria; 14=distretto di Lisbona; 16=distretto di Portalegre; 17=distretto di Porto; 18=distretto di Santarém; 19=distretto di Setúbal; 20=distretto di Viana do Castelo; 21=distretto di Vila Real; 22=distretto di Viseu; 23=Azzorre'),
 'NED': P('01=Drenthe; 02=Frisia; 03=Gheldria; 04=Groninga; 05=Limburgo; 06=Brabante Settentrionale; 07=Olanda Settentrionale; 09=Utrecht; 10=Zelanda; 11=Olanda Meridionale; 15=Overijssel; 16=Flevoland'),
 'BEL': P('BRU=Bruxelles; VLG=Fiandre; WAL=Vallonia'),
 'SUI': P('AG=Canton Argovia; AI=Canton Appenzello Interno; AR=Canton Appenzello Esterno; BE=Canton Berna; BL=Canton Basilea Campagna; BS=Canton Basilea Città; FR=Canton Friburgo; GE=Canton Ginevra; GL=Canton Glarona; GR=Canton Grigioni; JU=Canton Giura; LU=Canton Lucerna; NE=Canton Neuchâtel; NW=Canton Nidvaldo; OW=Canton Obvaldo; SG=Canton San Gallo; SH=Canton Sciaffusa; SO=Canton Soletta; SZ=Canton Svitto; TG=Canton Turgovia; TI=Canton Ticino; UR=Canton Uri; VD=Canton Vaud; VS=Canton Vallese; ZG=Canton Zugo; ZH=Canton Zurigo'),
 'AUT': P('01=Burgenland; 02=Carinzia; 03=Bassa Austria; 04=Alta Austria; 05=Salisburghese; 06=Stiria; 07=Tirolo; 08=Vorarlberg; 09=Vienna'),
 'GRE': P('736572=Monte Athos; ESYE11=Macedonia Orientale e Tracia; ESYE12=Macedonia Centrale; ESYE13=Macedonia Occidentale; ESYE14=Tessaglia; ESYE21=Epiro; ESYE22=Isole Ionie; ESYE23=Grecia Occidentale; ESYE24=Grecia Centrale; ESYE25=Peloponneso; ESYE31=Attica; ESYE41=Egeo Settentrionale; ESYE42=Egeo Meridionale; ESYE43=Creta'),
 'CZE': P('52=Praga; 78=Moravia Meridionale; 79=Boemia Meridionale; 80=Vysočina; 81=regione di Karlovy Vary; 82=regione di Hradec Králové; 83=regione di Liberec; 84=regione di Olomouc; 85=Moravia-Slesia; 86=regione di Pardubice; 87=regione di Plzeň; 88=Boemia Centrale; 89=regione di Ústí nad Labem; 90=regione di Zlín'),
 'DEN': P('17=Capitale; 18=Jutland Centrale; 19=Jutland Settentrionale; 20=Selandia; 21=Danimarca Meridionale'),
 'CRO': P('01=regione di Bjelovar e della Bilogora; 02=regione di Slavonski Brod e della Posavina; 03=regione di Dubrovnik e della Narenta; 04=Istria; 05=regione di Karlovac; 06=regione di Koprivnica e Križevci; 07=regione di Krapina e dello Zagorje; 08=Lika e Segna; 09=Međimurje; 10=regione di Osijek e della Baranja; 11=regione di Požega e della Slavonia; 12=Litoraneo-montana; 13=regione di Sebenico e Tenin; 14=regione di Sisak e della Moslavina; 15=Spalatino-dalmata; 16=regione di Varaždin; 17=regione di Virovitica e della Podravina; 18=regione di Vukovar e della Sirmia; 19=Zaratino; 20=regione di Zagabria; 21=Zagabria'),
 'UKR': P('01=oblast’ di Čerkasy; 02=oblast’ di Černihiv; 03=oblast’ di Černivci; 04=oblast’ di Dnipropetrovs’k; 05=oblast’ di Donec’k; 06=oblast’ di Ivano-Frankivs’k; 07=oblast’ di Charkiv; 08=oblast’ di Cherson; 09=oblast’ di Chmel’nyc’kyj; 10=oblast’ di Kirovohrad; 11=Crimea; 12=Kiev; 13=oblast’ di Kiev; 14=oblast’ di Luhans’k; 15=oblast’ di Leopoli; 16=oblast’ di Mykolaïv; 17=oblast’ di Odessa; 18=oblast’ di Poltava; 19=oblast’ di Rivne; 20=Sebastopoli; 21=oblast’ di Sumy; 22=oblast’ di Ternopil’; 23=oblast’ di Vinnycja; 24=Volinia; 25=Transcarpazia; 26=oblast’ di Zaporižžja; 27=oblast’ di Žytomyr'),
 'SRB': P('r0=area di Belgrado; r1=Banato Settentrionale; r2=Banato Centrale; r3=Banato Meridionale; r4=Bačka Settentrionale; r5=Bačka Occidentale; r6=Bačka Meridionale; r7=distretto della Sirmia; r8=distretto della Mačva; r9=distretto della Kolubara; r10=distretto di Zlatibor; r11=distretto di Braničevo; r12=distretto del Podunavlje; r13=distretto della Šumadija; r14=distretto della Raška; r15=distretto della Moravica; r16=distretto della Rasina; r17=distretto del Pomoravlje; r18=distretto di Bor; r19=distretto di Zaječar; r20=distretto di Pirot; r21=distretto della Nišava; r22=distretto della Jablanica; r23=distretto della Toplica; r24=distretto della Pčinja; r25=Kosovo'),   # i distretti: geonames non li ha, vengono da data/citta/SRB.json
 'POL': P('72=Bassa Slesia; 73=Cuiavia-Pomerania; 74=voivodato di Łódź; 75=voivodato di Lublino; 76=voivodato di Lubusz; 77=Piccola Polonia; 78=Masovia; 79=voivodato di Opole; 80=Precarpazia; 81=Podlachia; 82=Pomerania; 83=Slesia; 84=Santacroce; 85=Varmia-Masuria; 86=Grande Polonia; 87=Pomerania Occidentale'),
 'NOR': P('01=Akershus; 04=Buskerud; 05=Finnmark; 08=Møre og Romsdal; 09=Nordland; 12=Oslo; 13=Østfold; 14=Rogaland; 17=Telemark; 18=Troms; 20=Vestfold; 21=Trøndelag; 34=Innlandet; 42=Agder; 46=Vestland'),
 'SWE': P('02=Blekinge; 03=contea di Gävleborg; 05=Gotland; 06=Halland; 07=Jämtland; 08=contea di Jönköping; 09=contea di Kalmar; 10=Dalarna; 12=contea di Kronoberg; 14=Norrbotten; 15=contea di Örebro; 16=Östergötland; 18=Södermanland; 21=contea di Uppsala; 22=Värmland; 23=Västerbotten; 24=Västernorrland; 25=Västmanland; 26=contea di Stoccolma; 27=Scania; 28=Västra Götaland'),
 'ROU': P('01=distretto di Alba; 02=distretto di Arad; 03=distretto di Argeș; 04=distretto di Bacău; 05=distretto di Bihor; 06=distretto di Bistrița-Năsăud; 07=distretto di Botoșani; 08=distretto di Brăila; 09=distretto di Brașov; 10=Bucarest; 11=distretto di Buzău; 12=distretto di Caraș-Severin; 13=distretto di Cluj; 14=distretto di Costanza; 15=distretto di Covasna; 16=distretto di Dâmbovița; 17=distretto di Dolj; 18=distretto di Galați; 19=distretto di Gorj; 20=distretto di Harghita; 21=distretto di Hunedoara; 22=distretto di Ialomița; 23=distretto di Iași; 25=distretto di Maramureș; 26=distretto di Mehedinți; 27=distretto di Mureș; 28=distretto di Neamț; 29=distretto di Olt; 30=distretto di Prahova; 31=distretto di Sălaj; 32=distretto di Satu Mare; 33=distretto di Sibiu; 34=distretto di Suceava; 35=distretto di Teleorman; 36=distretto di Timiș; 37=distretto di Tulcea; 38=distretto di Vaslui; 39=distretto di Vâlcea; 40=distretto di Vrancea; 41=distretto di Călărași; 42=distretto di Giurgiu; 43=distretto di Ilfov'),
 'BRA': P('01=Acre; 02=Alagoas; 03=Amapá; 04=Amazonas; 05=Bahia; 06=Ceará; 07=Distretto Federale; 08=Espírito Santo; 11=Mato Grosso do Sul; 13=Maranhão; 14=Mato Grosso; 15=Minas Gerais; 16=Pará; 17=Paraíba; 18=Paraná; 20=Piauí; 21=stato di Rio de Janeiro; 22=Rio Grande do Norte; 23=Rio Grande do Sul; 24=Rondônia; 25=Roraima; 26=Santa Catarina; 27=stato di San Paolo; 28=Sergipe; 29=Goiás; 30=Pernambuco; 31=Tocantins'),
 'ARG': P('01=provincia di Buenos Aires; 02=Catamarca; 03=Chaco; 04=Chubut; 05=provincia di Córdoba; 06=Corrientes; 07=Buenos Aires; 08=Entre Ríos; 09=Formosa; 10=Jujuy; 11=La Pampa; 12=La Rioja; 13=Mendoza; 14=Misiones; 15=Neuquén; 16=Río Negro; 17=Salta; 18=San Juan; 19=San Luis; 20=Santa Cruz; 21=Santa Fe; 22=Santiago del Estero; 23=Terra del Fuoco; 24=Tucumán'),
 'MEX': P('01=Aguascalientes; 02=Bassa California; 03=Bassa California del Sud; 04=Campeche; 05=Chiapas; 06=Chihuahua; 07=Coahuila; 08=Colima; 09=Città del Messico; 10=Durango; 11=Guanajuato; 12=Guerrero; 13=Hidalgo; 14=Jalisco; 15=Stato del Messico; 16=Michoacán; 17=Morelos; 18=Nayarit; 19=Nuevo León; 20=Oaxaca; 21=Puebla; 22=Querétaro; 23=Quintana Roo; 24=San Luis Potosí; 25=Sinaloa; 26=Sonora; 27=Tabasco; 28=Tamaulipas; 29=Tlaxcala; 30=Veracruz; 31=Yucatán; 32=Zacatecas'),
 'USA': P('AK=Alaska; AL=Alabama; AR=Arkansas; AZ=Arizona; CA=California; CO=Colorado; CT=Connecticut; DC=Distretto di Columbia; DE=Delaware; FL=Florida; GA=Georgia; HI=Hawaii; IA=Iowa; ID=Idaho; IL=Illinois; IN=Indiana; KS=Kansas; KY=Kentucky; LA=Louisiana; MA=Massachusetts; MD=Maryland; ME=Maine; MI=Michigan; MN=Minnesota; MO=Missouri; MS=Mississippi; MT=Montana; NC=Carolina del Nord; ND=Dakota del Nord; NE=Nebraska; NH=New Hampshire; NJ=New Jersey; NM=Nuovo Messico; NV=Nevada; NY=stato di New York; OH=Ohio; OK=Oklahoma; OR=Oregon; PA=Pennsylvania; RI=Rhode Island; SC=Carolina del Sud; SD=Dakota del Sud; TN=Tennessee; TX=Texas; UT=Utah; VA=Virginia; VT=Vermont; WA=stato di Washington; WI=Wisconsin; WV=Virginia Occidentale; WY=Wyoming'),
 'KSA': P('14=Mecca; 10=Riyadh; 05=Medina; 06=Provincia Orientale; 08=al-Qasim; 19=Tabuk; 13=Ha’il; 16=Najran; 11=Asir; 17=Jizan; 15=Confini Settentrionali; 20=al-Jawf; 02=al-Baha; 00=Najran'),
 'JPN': P('01=Aichi; 02=Akita; 03=Aomori; 04=Chiba; 05=Ehime; 06=Fukui; 07=Fukuoka; 08=Fukushima; 09=Gifu; 10=Gunma; 11=Hiroshima; 12=Hokkaido; 13=Hyogo; 14=Ibaraki; 15=Ishikawa; 16=Iwate; 17=Kagawa; 18=Kagoshima; 19=Kanagawa; 20=Kochi; 21=Kumamoto; 22=Kyoto; 23=Mie; 24=Miyagi; 25=Miyazaki; 26=Nagano; 27=Nagasaki; 28=Nara; 29=Niigata; 30=Oita; 31=Okayama; 32=Osaka; 33=Saga; 34=Saitama; 35=Shiga; 36=Shimane; 37=Shizuoka; 38=Tochigi; 39=Tokushima; 40=Tokyo; 41=Tottori; 42=Toyama; 43=Wakayama; 44=Yamagata; 45=Yamaguchi; 46=Yamanashi; 47=Okinawa'),
 'TUR': {k: 'provincia di ' + v for k, v in P('02=Adıyaman; 03=Afyonkarahisar; 04=Ağrı; 05=Amasya; 07=Adalia; 08=Artvin; 09=Aydın; 10=Balıkesir; 11=Bilecik; 12=Bingöl; 13=Bitlis; 14=Bolu; 15=Burdur; 16=Bursa; 17=Çanakkale; 19=Çorum; 20=Denizli; 21=Diyarbakır; 22=Edirne; 23=Elazığ; 24=Erzincan; 25=Erzurum; 26=Eskişehir; 28=Giresun; 31=Hatay; 32=Mersin; 33=Isparta; 34=Istanbul; 35=Smirne; 37=Kastamonu; 38=Kayseri; 39=Kırklareli; 40=Kırşehir; 41=Kocaeli; 43=Kütahya; 44=Malatya; 45=Manisa; 46=Kahramanmaraş; 48=Muğla; 49=Muş; 50=Nevşehir; 52=Ordu; 53=Rize; 54=Sakarya; 55=Samsun; 57=Sinop; 58=Sivas; 59=Tekirdağ; 60=Tokat; 61=Trebisonda; 62=Tunceli; 63=Şanlıurfa; 64=Uşak; 65=Van; 66=Yozgat; 68=Ankara; 69=Gümüşhane; 70=Hakkâri; 71=Konya; 72=Mardin; 73=Niğde; 74=Siirt; 75=Aksaray; 76=Batman; 77=Bayburt; 78=Karaman; 79=Kırıkkale; 80=Şırnak; 81=Adana; 82=Çankırı; 83=Gaziantep; 84=Kars; 85=Zonguldak; 86=Ardahan; 87=Bartın; 88=Iğdır; 89=Karabük; 90=Kilis; 91=Osmaniye; 92=Yalova; 93=Düzce').items()},
}
# l'Inghilterra in geonames è un pezzo solo: la regione è quella della città campione più vicina
ENG = {
 'Nord Est': 'Newcastle upon Tyne;Sunderland;Durham;Darlington;Middlesbrough;Hartlepool;Alnwick;Berwick-Upon-Tweed;Hexham;Consett;Redcar;Bishop Auckland;Morpeth;Barnard Castle',
 'Nord Ovest': 'Manchester;Liverpool;Preston;Blackpool;Lancaster;Carlisle;Kendal;Barrow in Furness;Penrith;Workington;Chester;Crewe;Macclesfield;Warrington;Burnley;Bolton;Oldham;Stockport;Southport;Clitheroe;Nelson;Rochdale;Congleton;Wilmslow;Nantwich',
 'Yorkshire e Humber': 'Leeds;Sheffield;Kingston upon Hull;York;Bradford;Doncaster;Scarborough;Harrogate;Skipton;Halifax;Huddersfield;Barnsley;Rotherham;Scunthorpe;Grimsby;Whitby;Northallerton;Goole;Bridlington;Todmorden;Settle;Barnoldswick;Selby;Richmond',
 'Midlands Orientali': 'Nottingham;Derby;Leicester;Lincoln;Northampton;Chesterfield;Mansfield;Buxton;Glossop;Worksop;Boston;Skegness;Grantham;Kettering;Corby;Loughborough;Hinckley;Daventry;Matlock;Ashbourne;Stamford;Spalding;Gainsborough;Louth;Swadlincote;Brackley;Rushden;Wellingborough;Ilkeston;Oakham;Market Harborough;Lutterworth',
 'Midlands Occidentali': 'Birmingham;Coventry;Wolverhampton;Stoke-on-Trent;Stafford;Shrewsbury;Telford;Hereford;Worcester;Burton upon Trent;Tamworth;Nuneaton;Rugby;Stratford-upon-Avon;Leamington Spa;Kidderminster;Redditch;Evesham;Oswestry;Ludlow;Leek;Uttoxeter;Ross on Wye;Leominster;Whitchurch;Atherstone;Malvern',
 'Inghilterra Orientale': 'Norwich;Ipswich;Cambridge;Peterborough;Luton;Bedford;Watford;St Albans;Stevenage;Chelmsford;Colchester;Southend-on-Sea;Basildon;Harlow;Great Yarmouth;Lowestoft;King\'s Lynn;Bury St Edmunds;Ely;Wisbech;Thetford;Hertford;Bishops Stortford;Hemel Hempstead;Huntingdon;Royston;Grays;Brentwood;Clacton-on-Sea;Hitchin;Biggleswade;Leighton Buzzard;Dunstable;Borehamwood;Waltham Abbey;Cheshunt;Saint Neots',
 'Londra': 'London;Croydon;Bromley;Harrow;Enfield;Romford;Ilford;Kingston upon Thames;Sutton;Hounslow;Uxbridge;Barnet;Bexley;Wembley;Woolwich;Walthamstow;Tooting',
 'Sud Est': 'Brighton;Southampton;Portsmouth;Oxford;Reading;Milton Keynes;Canterbury;Dover;Maidstone;Guildford;Crawley;Hastings;Eastbourne;Winchester;Basingstoke;Aylesbury;High Wycombe;Slough;Newbury;Margate;Ashford;Folkestone;Royal Tunbridge Wells;Dartford;Gravesend;Worthing;Chichester;Woking;Redhill;Epsom;Farnborough;Andover;Lymington;Newport;Bicester;Witney;Didcot;Buckingham;Staines;Gillingham;Horsham;Banbury;Chesham;Amersham;Fordingbridge;Ringwood;Sevenoaks;Walton-on-Thames;Abingdon;Wantage;Faringdon;Chipping Norton',
 'Sud Ovest': 'Bristol;Plymouth;Exeter;Bournemouth;Poole;Swindon;Gloucester;Cheltenham;Bath;Taunton;Yeovil;Salisbury;Truro;Penzance;Torquay;Barnstaple;Weymouth;Dorchester;Weston-super-Mare;Trowbridge;Chippenham;Stroud;Cirencester;Tewkesbury;Bideford;Bodmin;Newquay;Tiverton;Frome;Bridgwater;Shaftesbury;Lechlade;Marlborough;Moreton in Marsh;Christchurch;Wimborne Minster;Launceston;Minehead',
}
JS = '''const vm=require("vm"),fs=require("fs"),c={};vm.createContext(c);vm.runInContext(fs.readFileSync("js/wdata.js","utf8")+fs.readFileSync("js/citta.js","utf8")+";this.W=WD;this.C=OR_CITTA",c);
const o={};c.W.forEach(w=>{const m=new Map(),p={};(c.C[w.nat]||"").split(";").forEach(r=>{const a=r.split(","),lo=+a.pop(),la=+a.pop();if(a[0])p[a.join(",")]=[la/10,lo/10]});w.t.forEach(t=>t.g.forEach(g=>g[1].forEach(k=>{if(k[1])m.set(k[1],g[3]||m.get(k[1])||null)})));o[w.nat]=[...m].map(([n,at])=>[n,p[n]||at,p[n]?1:0])});console.log(JSON.stringify(o))'''
W = json.loads(subprocess.run(['node', '-e', JS], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
D = lambda a, b: math.hypot((a[0] - b[0]) * 111, (a[1] - b[1]) * 111 * math.cos(math.radians(a[0])))
geo = collections.defaultdict(list); by = collections.defaultdict(list)
for c in geonamescache.GeonamesCache(min_city_population=1000).get_cities().values():
    x = (c['latitude'], c['longitude'], c['admin1code'], c['population']); geo[c['countrycode']].append(x)
    for n in {key(z) for z in [c['name']] + c['alternatenames']}:
        if n: by[c['countrycode'], n].append(x)
anc = []
for r, l in ENG.items():
    for n in l.split(';'):
        q = [x for x in by['GB', key(n)] if x[2] == 'ENG']
        if q: anc.append((*max(q, key=lambda x: x[3])[:2], r))
        else: print('campione senza posizione:', n)
CH = [chr(i) for i in [*range(48, 127), *range(192, 240)] if chr(i) not in '\'"\\`']
MANO = {('GER', 'Friburgo'): 'Baden-Württemberg', ('GER', 'Lippetal'): 'Renania Settentrionale-Vestfalia', ('GER', 'Ahrensfelde'): 'Brandeburgo', ('ESP', 'Algeciras'): 'Andalusia', ('ESP', 'Antequera'): 'Andalusia', ('ESP', 'Torremolinos'): 'Andalusia',
        ('FRA', 'Lège-Cap-Ferret'): 'Nuova Aquitania', ('BEL', 'Woluwe-Saint-Pierre'): 'Bruxelles', ('BEL', 'Voormezele'): 'Fiandre', ('BEL', 'Houtaing'): 'Vallonia',
        ('FRA', 'Monaco'): '', ('USA', 'Toronto'): '', ('USA', 'Vancouver'): '', ('USA', 'Lakewood Ranch'): 'Florida', ('USA', 'Atene'): 'Georgia', ('JPN', 'Nagoya / Toyota'): 'Aichi', ('BRA', 'Palmeira dos Índios'): 'Alagoas',
        ('UKR', 'Kudrivka'): 'oblast’ di Černihiv', ('UKR', 'Zaporizhia'): 'oblast’ di Zaporižžja', ('POL', 'Nieciecza'): 'Piccola Polonia', ('MEX', 'Los Cabos'): 'Bassa California del Sud', ('ENG', 'Crosby'): 'Nord Ovest'}
# la regione raccolta insieme ai club (terzo valore di data/citta/PAESE.json)
for _n in W:
    _f = os.path.join(ROOT, 'data', 'citta', _n + '.json')
    if os.path.exists(_f): MANO.update({(_n, c): p[2] for c, p in json.load(open(_f)).items() if len(p) > 2})
out = []
for nat in W:
    if nat != 'ENG' and nat not in REG: continue
    names = list(ENG) if nat == 'ENG' else sorted(set(REG[nat].values()), key=list(REG[nat].values()).index)
    s, no = '', []
    for n, at, vera in W[nat]:
        l = by[CC[nat], key(n)] if nat != 'ENG' else [x for x in by['GB', key(n)] if x[2] == 'ENG']
        p = min(l, key=lambda x: D(at, x)) if at and l else max(l, key=lambda x: x[3]) if l else None
        if p and at and D(at, p) > 300: p = None
        if nat == 'ENG':
            q = p[:2] if p else at; r = min(anc, key=lambda a: D(q, a))[2] if q else None
            if r and not p and len({a[2] for a in sorted(anc, key=lambda a: D(q, a))[:3]}) > 1: r = None
        elif p: r = REG[nat].get(p[2])
        elif at:   # non trovata: vale la regione solo se intorno sono tutte della stessa
            v = {REG[nat].get(x[2]) for x in sorted(geo[CC[nat]], key=lambda x: D(at, x))[:3 if vera else 12]}; r = v.pop() if len(v) == 1 else None
        else: r = None
        r = MANO.get((nat, n), r) or None
        if r is None: no.append(n)
        s += CH[names.index(r)] if r else ' '
    print(nat, len(s), 'città,', len(no), 'senza regione', no[:14])
    out.append(f"  {nat}: [{json.dumps(';'.join(names), ensure_ascii=False)}, {json.dumps(s)}]")
txt = '/* GPverse · Novanta — la regione di ogni città dei club esteri: nomi, poi un carattere per città nell\'ordine di js/wdata.js (V.0.163.0). Generato da tools/build_regioni.py: non modificare a mano. */\n\'use strict\';\nconst OR_REG = {\n' + ',\n'.join(out) + '\n};\n'
open(os.path.join(ROOT, 'js', 'regioni.js'), 'w').write(txt); print(len(txt.encode()) // 1024, 'KB', ''.join(CH[:3]))
