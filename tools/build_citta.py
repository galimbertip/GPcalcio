#!/usr/bin/env python3
# GPverse · Novanta — dove sono le città dei club esteri (V.0.142.0): js/wdata.js + geonames → js/citta.js
# Uso: pip install geonamescache && python3 tools/build_citta.py   (da rifare quando si aggiungono club veri di un paese)
import glob, json, math, os, re, subprocess, unicodedata
import geonamescache
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CC = dict(ENG='GB', SCO='GB', ESP='ES', GER='DE', FRA='FR', POR='PT', NED='NL', BEL='BE', TUR='TR', SUI='CH', AUT='AT', GRE='GR', CZE='CZ', DEN='DK', CRO='HR', UKR='UA',
          POL='PL', SRB='RS', NOR='NO', SWE='SE', ROU='RO', BRA='BR', ARG='AR', MEX='MX', USA='US', JPN='JP', KSA='SA',
          IRL='IE', NIR='GB', WAL='GB', SVK='SK', SLO='SI', HUN='HU', BUL='BG', ALB='AL', KOS='XK', MKD='MK', MNE='ME', BIH='BA', CYP='CY', MLT='MT', LUX='LU', ISL='IS', FIN='FI', EST='EE', LVA='LV', LTU='LT',
          GEO='GE', ARM='AM', AZE='AZ', KAZ='KZ', ISR='IL', FRO='FO', AND='AD', GIB='GI', SMR='SM')
# società che stanno oltre confine o in località che geonames non ha
FIX = {('BRA', 'Santana'): (-0.04, -51.17), ('BRA', 'Cruzeiro'): (-15.79, -47.94), ('BRA', 'São Mateus'): (-18.72, -39.86), ('BRA', 'Pinheiros'): (-18.37, -40.21), ('BRA', 'Ubá'): (-21.12, -42.94), ('BRA', 'Bragança'): (-1.05, -46.77), ('BRA', 'Santa Izabel do Pará'): (-1.3, -48.16), ('BRA', 'Patos'): (-7.02, -37.28), ('BRA', 'Pombal'): (-6.77, -37.8), ('BRA', 'Itaporanga'): (-7.3, -38.15), ('BRA', 'Umbuzeiro'): (-7.7, -35.66), ('BRA', 'Massaranduba'): (-7.2, -35.79), ('BRA', 'Limoeiro'): (-7.87, -35.45), ('BRA', 'São Gonçalo'): (-22.83, -43.05), ('BRA', 'Paraty'): (-23.22, -44.71), ('BRA', 'Lajeado'): (-29.47, -51.96), ('BRA', 'Penápolis'): (-21.42, -50.08), ('BRA', 'Parnaíba'): (-2.9, -41.78), ('BRA', 'Goiana'): (-7.56, -35.0), ('BRA', 'Palmeira dos Índios'): (-9.41, -36.63),   # V.0.175.0: omonimie fra stati
       ('IRL', 'Derry'): (55.0, -7.3), ('WAL', 'Oswestry'): (52.86, -3.05),
       ('AZE', 'Masazir'): (40.5, 49.77), ('FIN', 'Mariehamn'): (60.1, 19.94), ('FRO', 'Norðragøta'): (62.2, -6.74), ('FRO', 'Runavík'): (62.11, -6.72),
       ('FRO', 'Skála'): (62.19, -6.77), ('FRO', 'Toftir'): (62.09, -6.74), ('HUN', 'Felcsút'): (47.45, 18.59), ('IRL', 'Crossabeg'): (52.39, -6.5),
       ('ISL', 'Njarðvík'): (63.98, -22.53), ('ISR', "Modi'in-Maccabim-Re'ut"): (31.9, 35.01), ('ISR', 'Reineh'): (32.72, 35.31), ('LTU', 'Galinė'): (54.8, 25.1),
       ('LUX', 'Berbourg'): (49.73, 6.4), ('LUX', 'Hostert'): (49.69, 6.25), ('MLT', "St. Andrew's"): (35.93, 14.47), ('NIR', 'Loughgall'): (54.41, -6.61),
       ('NIR', 'Lurgan'): (54.46, -6.33), ('SMR', 'Falciano'): (43.98, 12.5), ('SMR', 'San Giovanni sotto le Penne'): (43.95, 12.43), ('SVK', 'Malženice'): (48.46, 17.68),
       ('WAL', "Connah's Quay"): (53.22, -3.06), ('WAL', 'Old Colwyn'): (53.29, -3.7),
       ('WAL', 'Caersws'): (52.52, -3.43), ('WAL', 'Llanuwchllyn'): (52.86, -3.67), ('WAL', 'Penrhyn-coch'): (52.45, -3.99), ('WAL', 'Aberavon'): (51.6, -3.81), ('WAL', 'Baglan'): (51.62, -3.8),
       ('WAL', 'Ely'): (51.48, -3.25), ('WAL', 'Pontardawe'): (51.72, -3.85), ('WAL', 'Treforest'): (51.59, -3.32), ('WAL', 'Ynyshir'): (51.62, -3.42),
       ('BIH', 'Aleksandrovac'): (44.97, 17.3), ('BIH', 'Gabela'): (43.06, 17.68), ('BIH', 'Istočno Sarajevo'): (43.82, 18.37), ('BIH', 'Vojkovići'): (43.8, 18.36),
       ('CYP', 'Akrotiri'): (34.6, 32.95), ('CYP', 'Nisou'): (35.03, 33.39), ('KOS', 'Hajvali'): (42.62, 21.19), ('MNE', 'Radanovići'): (42.35, 18.77),
       ('WAL', 'Carno'): (52.56, -3.53), ('WAL', 'Cefn Mawr'): (52.97, -3.07), ('WAL', 'Corwen'): (52.98, -3.38), ('WAL', 'Kerry'): (52.5, -3.26), ('WAL', 'Penycae'): (53.0, -3.08), ('WAL', 'New Radnor'): (52.24, -3.16), ('WAL', 'Ponciau'): (53.01, -3.05), ('WAL', 'Kinmel Bay'): (53.31, -3.52), ('WAL', 'Llannefydd'): (53.21, -3.53), ('WAL', 'Llay'): (53.1, -2.99), ('WAL', 'Mynydd Isa'): (53.16, -3.11), ('WAL', 'Trearddur Bay'): (53.28, -4.62), ('WAL', 'Croesyceiliog'): (51.65, -3.01), ('WAL', 'Penperlleni'): (51.74, -2.98), ('WAL', 'Penrhiwceiber'): (51.67, -3.36), ('WAL', "Taff's Well"): (51.55, -3.27), ('WAL', 'Aberdulais'): (51.68, -3.78),
       ('BIH', 'Poljice'): (44.5, 18.5), ('BIH', 'Maoča'): (44.77, 18.67),
       ('CYP', 'Kellia'): (34.98, 33.62), ('CYP', 'Latsia'): (35.1, 33.38), ('CYP', 'Vrysoules'): (35.08, 33.87),
       ('ISL', 'Blönduós'): (65.66, -20.28), ('ISL', 'Grenivík'): (65.95, -18.18),
       ('KOS', 'Dobrajë e Madhe'): (42.5, 21.1), ('KOS', 'Has'): (42.3, 20.4),
       ('NIR', 'Dollingstown'): (54.46, -6.3),
       ('SVK', 'Častkovce'): (48.69, 17.78), ('SVK', 'Kalinovo'): (48.4, 19.7), ('SVK', 'Podkonice'): (48.8, 19.26), ('SVK', 'Raslavice'): (49.15, 21.32), ('SLO', 'Martjanci'): (46.69, 16.19), ('SLO', 'Dobrovce'): (46.45, 15.7), ('SLO', 'Hajdina'): (46.41, 15.84), ('BUL', 'Kuklen'): (42.03, 24.78), ('ISR', 'Arraba'): (32.85, 35.34),
       ('CYP', 'Kouklia'): (34.70, 32.58), ('CYP', 'Korakou'): (35.04, 32.88), ('CYP', 'Mandria'): (34.71, 32.52), ('CYP', 'Anageia'): (35.06, 33.29), ('CYP', 'Paliometocho'): (35.13, 33.2), ('CYP', 'Agios Theodoros'): (34.8, 33.38),
       ('LUX', 'Folschette'): (49.81, 5.87), ('LUX', 'Harlange'): (49.93, 5.79), ('LUX', 'Christnach'): (49.79, 6.27), ('LUX', 'Munsbach'): (49.63, 6.27), ('LUX', 'Remerschen'): (49.49, 6.35), ('LUX', 'Mensdorf'): (49.65, 6.3),
       ('LVA', 'Upesciems'): (56.97, 24.36), ('LVA', 'Staicele'): (57.84, 24.75), ('LVA', 'Kalupe'): (56.11, 26.6),
       ('ISL', 'Ólafsfjörður'): (66.07, -18.65), ('ISL', 'Reykholt'): (64.17, -20.45), ('ISL', 'Stokkseyri'): (63.84, -21.06), ('EST', 'Vastseliina'): (57.73, 27.28), ('EST', 'Kose'): (59.19, 25.16), ('EST', 'Rummu'): (59.23, 24.2), ('ISL', 'Hafnir'): (63.93, -22.68),
       ('MKD', 'Ljuboten'): (42.1, 21.43), ('MKD', 'Nikištane'): (42.08, 21.33), ('MKD', 'Ržaničino'): (41.93, 21.6), ('MKD', 'Slupčane'): (42.21, 21.62), ('MKD', 'Dobrošane'): (42.13, 21.76), ('MKD', 'Turnovo'): (41.42, 22.78), ('MKD', 'Gorno Jabolčište'): (41.79, 21.58), ('MKD', 'Golemo Konjari'): (41.36, 21.47), ('MKD', 'Pepelište'): (41.51, 22.06), ('MKD', 'Dolni Disan'): (41.44, 22.06), ('MKD', 'Presil'): (41.37, 21.2), ('MKD', 'Velgošti'): (41.13, 20.83), ('MKD', 'Kravari'): (40.98, 21.33), ('MKD', 'Nošpal'): (41.16, 21.45), ('MKD', 'Gorna Rečica'): (41.97, 20.94),
       ('ISR', 'Majdal Shams'): (33.27, 35.77), ('ISR', 'Kaukab Abu al-Hija'): (32.83, 35.25), ('ISR', 'Mashhad'): (32.74, 35.33), ('ISR', 'Beit Dagan'): (32.0, 34.83), ('ISR', 'Kfar Kama'): (32.72, 35.44), ('ISR', 'Ein as-Sahla'): (32.49, 35.11), ('ISR', "Mu'awiya"): (32.53, 35.1), ('ISR', 'Barkai'): (32.47, 35.03), ('ISR', "Barta'a"): (32.47, 35.09), ('ISR', 'Oranit'): (32.13, 34.99), ('ISR', 'Tira'): (32.23, 34.95), ('ISR', 'Ariel'): (32.1, 35.18),
       ('DEN', 'Viby Sjælland'): (55.55, 12.02), ('DEN', 'Nykøbing Sjælland'): (55.92, 11.67), ('DEN', 'Hårlev'): (55.35, 12.24), ('DEN', 'Ejby'): (55.43, 9.93), ('DEN', 'Brønshøj'): (55.7, 12.5), ('DEN', 'Rungsted'): (55.88, 12.54), ('DEN', 'Klampenborg'): (55.77, 12.59), ('DEN', 'Karlslunde'): (55.56, 12.23), ('DEN', 'Gentofte'): (55.75, 12.55), ('DEN', 'Kirke Såby'): (55.65, 11.88), ('DEN', 'Bagsværd'): (55.76, 12.46), ('DEN', 'Kastrup'): (55.63, 12.65), ('DEN', 'Oure'): (55.12, 10.74), ('DEN', 'Risskov'): (56.19, 10.23), ('DEN', 'Højbjerg'): (56.11, 10.2), ('DEN', 'Gladsaxe'): (55.73, 12.49), ('DEN', 'Brabrand'): (56.15, 10.11), ('DEN', 'Hellerup'): (55.73, 12.57),
       # Ucraina: paesi sotto i mille abitanti (geonames, Wikipedia); quelli con omonimi lontani e senza posizione nota valgono il centro del loro girone
       ('UKR', 'Andriivka'): (50.21, 24.38), ('UKR', 'Starosillia'): (46.89, 30.09), ('UKR', 'Yakovlivka'): (46.86, 29.96), ('UKR', 'Kremydivka'): (46.72, 30.87), ('UKR', 'Stari Maiaky'): (47.34, 30.32), ('UKR', 'Usatove'): (46.54, 30.66), ('UKR', 'Yasky'): (46.52, 30.09), ('UKR', 'Kulevcha'): (46.03, 29.93), ('UKR', 'Kamchyk'): (45.96, 29.69), ('UKR', 'Novohryhorivka'): (47.33, 31.18), ('UKR', 'Arbuzynka'): (47.91, 31.32), ('UKR', 'Domanivka'): (47.63, 30.99), ('UKR', 'Pivdennoukrainsk'): (47.81, 31.22), ('UKR', 'Voznesensk'): (47.57, 31.31), ('UKR', 'Letychiv'): (49.39, 27.62), ('UKR', 'Starokostiantyniv'): (49.75, 27.22), ('UKR', 'Vinkivtsi'): (49.03, 27.23), ('UKR', 'Novyi Yarychiv'): (49.9, 24.3), ('UKR', 'Velyka Severynka'): (48.61, 32.23), ('UKR', 'Baikivtsi'): (49.56, 25.67), ('UKR', 'Borshchivka'): (50.6, 26.3), ('UKR', 'Borshchovychi'): (49.86, 24.28), ('UKR', 'Bratkovychi'): (49.79, 23.59), ('UKR', 'Buhryn'): (50.54, 26.53), ('UKR', 'Chornobai'): (49.67, 32.33), ('UKR', 'Denykhivka'): (49.3, 29.8), ('UKR', 'Dmytrivka'): (50.46, 30.17), ('UKR', 'Dobrosyn'): (50.13, 23.84), ('UKR', 'Hirka Polonka'): (50.68, 25.25), ('UKR', 'Hirske'): (49.47, 23.8), ('UKR', 'Hladkovychi'): (51.34, 28.89), ('UKR', 'Horodok Rivne'): (50.66, 26.17), ('UKR', 'Horodzhiv'): (50.13, 23.77), ('UKR', 'Hryniv'): (49.7, 24.27), ('UKR', 'Kalynivka'): (50.56, 30.82), ('UKR', 'Kernytsia'): (49.78, 23.76), ('UKR', 'Klepachi'): (50.07, 32.97), ('UKR', 'Kochubiivka'): (49.44, 32.04), ('UKR', 'Kornyn'): (50.56, 26.29), ('UKR', 'Kudrivka'): (51.65, 32.63), ('UKR', 'Lintsi'): (48.57, 22.55), ('UKR', 'Mykhailivka-Rubezhivka'): (50.5, 30.15), ('UKR', 'Mykolaiv'): (49.52, 23.98), ('UKR', 'Myrne'): (50.6, 26.3), ('UKR', 'Naraiv'): (49.53, 24.78), ('UKR', 'Novosilky'): (50.26, 24.24), ('UKR', 'Novozhukiv'): (50.66, 25.95), ('UKR', 'Opishnia'): (49.96, 34.6), ('UKR', 'Pavliv'): (50.26, 24.53), ('UKR', 'Pavlivka'): (48.98, 24.64), ('UKR', 'Pidberiztsi'): (49.99, 24.24), ('UKR', 'Pisochna'): (49.45, 23.97), ('UKR', 'Pistyn'): (48.36, 25.02), ('UKR', 'Pykulovychi'): (49.87, 24.24), ('UKR', 'Rokyta'): (49.59, 33.63), ('UKR', 'Romaniv Lviv'): (49.67, 23.9), ('UKR', 'Murovane'): (49.88, 24.1), ('UKR', 'Savyntsi'): (49.97, 33.6), ('UKR', 'Severynivka'): (51.55, 33.92), ('UKR', 'Shpaniv'): (50.66, 26.26), ('UKR', 'Stanyshivka'): (50.22, 28.73), ('UKR', 'Taikury'): (50.53, 26.37), ('UKR', 'Ternopillia'): (49.63, 23.94), ('UKR', 'Triitsia'): (48.45, 25.21), ('UKR', 'Troitske'): (49.95, 36.12), ('UKR', 'Trostianets Volyn'): (50.96, 25.55), ('UKR', 'Tyshkivka'): (48.49, 30.93), ('UKR', 'Uhryniv'): (50.85, 24.7), ('UKR', 'Vasylkivtsi'): (49.09, 26.08), ('UKR', 'Velyki Hayi'): (49.52, 25.64), ('UKR', 'Velykyi Zhytyn'): (50.66, 26.35), ('UKR', 'Vikno'): (49.34, 26.07), ('UKR', 'Vilkhivtsi'): (48.94, 24.71), ('UKR', 'Vyshnivchyk'): (49.42, 26.85), ('UKR', 'Zabolottsi'): (50.03, 24.97), ('UKR', 'Zapytiv'): (49.92, 24.21), ('UKR', 'Zelene'): (49.06, 25.67),
       ('MNE', 'Zelenika'): (42.45, 18.57), ('MNE', 'Radovići'): (42.39, 18.68)}
# V.0.175.0: città di squadre inventate che restano nelle partite già iniziate
# paesi con molte città omonime o assenti dall'atlante: le posizioni raccolte insieme ai club, in data/citta/PAESE.json
for _f in glob.glob(os.path.join(ROOT, 'data', 'citta', '*.json')):
    FIX.update({(os.path.basename(_f)[:3], n): tuple(p[:2]) for n, p in json.load(open(_f)).items()})
EXTRA = {'POL': 'Blachownia,508,190;Brwinów,521,207;Czerwionka-Leszczyny,502,187;Fordon,531,182;Gierłoż,541,215;Jastrzębie Zdrój,500,186;Jelcz,510,173;Kokoszki,544,185;Krynica-Zdrój,494,210;Milicz,515,173;Myszków,506,193;Nakło nad Notecią,531,176;Orzesze,502,188;Puck,547,184;Puszczykowo,523,168;Rogoźno,528,170;Sochaczew,522,202;Sulechów,521,156;Szczecinek,537,167;Szerszenie,524,230;Wodzisław Śląski,500,185;Wronki,527,164;Wągrowiec,528,172;Żory,500,187',
         'ARG': 'Caucete,-317,-683;Cruz del Eje,-307,-648;Cutral-Có,-389,-692;Deán Funes,-304,-644;El Bolsón,-420,-715;La Paz,-307,-596;Nogoyá,-324,-598;Nueve de Julio,-354,-609;Pocito,-317,-686;Profesor Salvador Mazza,-220,-637;San Antonio de Areco,-343,-595;San Carlos de Bariloche,-411,-713;San Martín de los Andes,-402,-714;San Nicolás de los Arroyos,-333,-602;Tunuyán,-336,-690;Veinticinco de Mayo,-354,-602;Villaguay,-319,-590',
         'BRA': 'Angra dos Reis,-230,-443;Apucarana,-236,-515;Araguari,-186,-482;Atibaia,-231,-466;Balneário Camboriú,-270,-486;Botucatu,-229,-484;Breves,-17,-505;Cabo de Santo Agostinho,-83,-350;Codó,-45,-439;Cotia,-236,-469;Eunápolis,-164,-396;Fazenda Rio Grande,-257,-493;Francisco Morato,-233,-467;Garanhuns,-89,-365;Igarassu,-78,-349;Itaboraí,-227,-429;Itaguaí,-229,-438;Itaituba,-43,-560;Itanhaém,-242,-468;Itaperuna,-212,-419;Itapetininga,-236,-481;Juiz de Fora,-218,-434;Magé,-227,-430;Mogi Guaçu,-224,-469;Ourinhos,-230,-499;Passos,-207,-466;Praia Grande,-240,-464;Rio das Ostras,-225,-419;Santo Antônio de Jesus,-130,-393;Sapucaia do Sul,-298,-511;São José,-276,-486;São Vicente,-240,-464;Tangará da Serra,-146,-575;Tatuí,-234,-479;Teixeira de Freitas,-175,-397;Teresópolis,-224,-430;Umuarama,-238,-533;Varginha,-216,-454;Vespasiano,-197,-439'}
JS = '''const vm=require("vm"),fs=require("fs"),c={};vm.createContext(c);vm.runInContext(fs.readFileSync("js/wdata.js","utf8")+";this.W=WD",c);
const o={};c.W.forEach(w=>{const m=o[w.nat]={};w.t.forEach(t=>t.g.forEach(g=>g[1].forEach(k=>{const z=m[k[1]]=m[k[1]]||{at:null};if(g[3])z.at=g[3]})))});console.log(JSON.stringify(o))'''
cities = json.loads(subprocess.run(['node', '-e', JS], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
def key(s):
    for a, b in ('ıi', ('ß', 'ss'), 'øo', 'đd', 'łl'): s = s.replace(a, b)
    s = ''.join(c for c in unicodedata.normalize('NFD', s).lower() if not unicodedata.combining(c))
    return re.sub(r'[^a-z0-9]+', ' ', re.sub(r'\(.*?\)', '', s)).strip()
by = {}
for c in geonamescache.GeonamesCache(min_city_population=1000).get_cities().values():
    for n in {key(x) for x in [c['name']] + c['alternatenames']}:
        if n: by.setdefault((c['countrycode'], n), []).append((c['population'], c['latitude'], c['longitude'], c['admin1code']))
out = []
for nat in sorted(cities):
    if nat not in CC: print('manca il codice di', nat); continue
    L, no = [], 0
    for n, z in sorted(cities[nat].items()):
        l = by.get((CC[nat], key(n or '')), [])
        if nat in ('ENG', 'SCO'): l = [x for x in l if (x[3] == 'SCT') == (nat == 'SCO')]
        if nat in ('NIR', 'WAL'): l = [x for x in l if x[3] == {'NIR': 'NIR', 'WAL': 'WLS'}[nat]]
        if (nat, n) in FIX: l = [(1, *FIX[nat, n], '')]
        at = None if nat in ('WAL', 'BIH', 'KAZ', 'SLO', 'SVK', 'HUN', 'BUL', 'ALB', 'LVA', 'ISR', 'MKD', 'MNE', 'LUX', 'EST', 'GEO', 'ISL', 'FIN', 'DEN', 'BRA', 'ARG', 'POL') else z['at']   # paesi piccoli, gironi larghi: la città vera, non il centro
        if at:
            d = lambda x: math.hypot((x[1] - at[0]) * 111, (x[2] - at[1]) * 70)
            l = [x for x in l if d(x) < 90] or [x for x in l if d(x) < 300]   # V.0.162.0: un girone può coprire mezza nazione (Cham è a 130 km dal centro della Bayernliga)
            if not l: continue
            b = min(l, key=d)
            if d(b) < 6: continue           # basta il centro del girone più locale (orTab prende l'ultimo)
        else:
            if not l:
                no += 1
                if len(cities[nat]) < 100: print('   ?', nat, n)
                continue
            b = max(l)
        L.append(f'{n},{round(b[1] * 10)},{round(b[2] * 10)}')
    print(nat, len(cities[nat]), 'città,', len(L), 'in tabella,', no, 'senza posizione')
    out.append(f"  {nat}: {json.dumps(';'.join(L + ([EXTRA[nat]] if nat in EXTRA else [])), ensure_ascii=False)}")
txt = '/* GPverse · Novanta — dove sono le città dei club esteri: nome, latitudine e longitudine × 10. Generato da tools/build_citta.py: non modificare a mano. */\n\'use strict\';\nconst OR_CITTA = {\n' + ',\n'.join(out) + '\n};\n'
open(os.path.join(ROOT, 'js', 'citta.js'), 'w').write(txt); print(len(txt.encode()) // 1024, 'KB')
