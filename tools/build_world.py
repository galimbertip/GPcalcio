# GP Calcio — genera js/wdata.js dai dati raccolti in data/leagues/*.json (V.0.24.0)
# I club professionistici prendono un nome modificato (città in italiano + colori sociali, come per i club italiani);
# i dilettanti e semiprofessionisti tengono il nome vero. Forza nel campionato stimata dalla capienza dello stadio.
import json, math, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'data', 'leagues')

# paese: nome, lingua, UE, posti europei [UCL, UEL, UECL], livelli professionistici, base e stipendi per livello, regole tra i livelli
# regole: per ogni passaggio L -> L+1: [retrocesse per girone del livello L, tipo] tipo: 'ko4' playoff 3a-6a, 'bar' spareggio, None diretto
C = {
 'ENG': ('Inghilterra', 'inglese', False, [4, 2, 1], 4, [81, 69, 61, 55, 49, 44], [2.2, 1.1, 0.6, 0.4, 0.25, 0.15], [[3, 'ko4'], [3, 'ko4'], [4, 'ko4'], [2, 'ko4'], [4, None]]),
 'ESP': ('Spagna', 'spagnolo', True, [4, 2, 1], 2, [79, 67, 57, 50], [1.3, 0.75, 0.3, 0.15], [[3, 'ko4'], [4, None], [5, None]]),
 'GER': ('Germania', 'tedesco', True, [4, 2, 1], 3, [78, 68, 60], [1.35, 0.8, 0.4], [[2, 'bar'], [2, 'bar']]),
 'FRA': ('Francia', 'francese', True, [3, 2, 1], 2, [76, 65, 56], [1.05, 0.55, 0.25], [[2, 'bar'], [2, 'bar']]),
 'POR': ('Portogallo', 'portoghese', True, [2, 1, 1], 2, [71, 60, 52], [0.55, 0.3, 0.15], [[2, 'bar'], [2, None]]),
 'NED': ('Olanda', 'olandese', True, [2, 1, 1], 2, [72, 61], [0.65, 0.3], [[2, 'bar']]),
 'BEL': ('Belgio', 'francese e olandese', True, [2, 1, 1], 2, [70, 58], [0.6, 0.25], [[2, None]]),
 'SCO': ('Scozia', 'inglese', False, [1, 1, 2], 2, [66, 56, 50, 45], [0.5, 0.2, 0.12, 0.08], [[1, 'bar'], [1, 'bar'], [1, 'bar']]),
 'TUR': ('Turchia', 'turco', False, [2, 1, 1], 2, [72, 61], [0.8, 0.3], [[3, 'ko4']]),
 'SUI': ('Svizzera', 'tedesco e francese', False, [1, 1, 1], 2, [66, 56], [0.55, 0.2], [[1, 'bar']]),
 'AUT': ('Austria', 'tedesco', True, [1, 1, 1], 2, [66, 56], [0.45, 0.18], [[1, None]]),
 'GRE': ('Grecia', 'greco', True, [1, 1, 1], 1, [66, 55], [0.4, 0.12], [[2, None]]),
 'CZE': ('Repubblica Ceca', 'ceco', True, [1, 1, 1], 1, [65], [0.3], []),
 'DEN': ('Danimarca', 'danese', True, [1, 1, 1], 1, [65], [0.4], []),
 'CRO': ('Croazia', 'croato', True, [1, 1, 1], 1, [64], [0.25], []),
 'UKR': ('Ucraina', 'ucraino', False, [1, 1, 1], 1, [64], [0.25], []),
 'POL': ('Polonia', 'polacco', True, [1, 1, 1], 1, [64], [0.3], []),
 'SRB': ('Serbia', 'serbo', False, [1, 1, 1], 1, [63], [0.2], []),
 'NOR': ('Norvegia', 'norvegese', False, [1, 1, 1], 1, [63], [0.35], []),
 'SWE': ('Svezia', 'svedese', True, [1, 1, 1], 1, [63], [0.3], []),
 'ROU': ('Romania', 'rumeno', True, [1, 1, 1], 1, [62], [0.2], []),
 'BRA': ('Brasile', 'portoghese', False, None, 2, [74, 64, 56], [0.7, 0.25, 0.1], [[4, None], [4, None]]),
 'ARG': ('Argentina', 'spagnolo', False, None, 2, [72, 61], [0.4, 0.12], [[2, None]]),
 'MEX': ('Messico', 'spagnolo', False, None, 1, [69], [0.6], []),
 'USA': ('Stati Uniti', 'inglese', False, None, 2, [69, 58], [0.9, 0.2], [[0, None]]),
 'JPN': ('Giappone', 'giapponese', False, None, 1, [67], [0.5], []),
 'KSA': ('Arabia Saudita', 'arabo', False, None, 1, [68], [1.6], []),
 # V.0.145.0 — paesi piccoli (in fondo: gli indici dei campionati di prima non cambiano). Posti in Europa: None qui, li danno i campioni più forti (fxEuroSmall in js/abroad.js)
 'IRL': ('Irlanda', 'inglese', True, None, 1, [56, 48, 39], [0.2, 0.06, 0.02], [[1, 'bar'], [1, None]]),
 'NIR': ('Irlanda del Nord', 'inglese', False, None, 0, [51, 43, 34], [0.1, 0.03, 0.01], [[1, 'bar'], [1, 'bar']]),
 'WAL': ('Galles', 'inglese', False, None, 0, [46, 38, 29], [0.06, 0.02, 0.007], [[2, None], [3, None]]),
 'SVK': ('Slovacchia', 'slovacco', True, None, 1, [59, 50, 41], [0.2, 0.06, 0.02], [[1, 'bar'], [3, None]]),
 'SLO': ('Slovenia', 'sloveno', True, None, 1, [59, 50, 41], [0.18, 0.05, 0.017], [[1, 'bar'], [2, None]]),
 'HUN': ('Ungheria', 'ungherese', True, None, 2, [61, 52, 43], [0.3, 0.1, 0.033], [[1, 'bar'], [2, None]]),
 'BUL': ('Bulgaria', 'bulgaro', True, None, 1, [59, 49, 40], [0.2, 0.06, 0.02], [[2, None], [4, None]]),
 'ALB': ('Albania', 'albanese', False, None, 1, [54, 45, 36, 28], [0.1, 0.03, 0.01, 0.004], [[1, 'bar'], [2, None], [2, None]]),
 'KOS': ('Kosovo', 'albanese', False, None, 1, [53, 44, 35], [0.08, 0.02, 0.007], [[2, 'bar'], [2, None]]),
 'MKD': ('Macedonia del Nord', 'macedone', False, None, 1, [52, 43, 34], [0.07, 0.02, 0.007], [[2, 'bar'], [3, None]]),
 'MNE': ('Montenegro', 'montenegrino', False, None, 1, [51, 42, 33], [0.06, 0.02, 0.007], [[1, 'bar'], [2, None]]),
 'BIH': ('Bosnia ed Erzegovina', 'bosniaco', False, None, 1, [56, 46, 37], [0.12, 0.03, 0.01], [[2, None], [4, None]]),
 'CYP': ('Cipro', 'greco', True, None, 1, [61, 50, 41, 32], [0.35, 0.07, 0.023, 0.008], [[3, None], [3, None], [3, None]]),
 'MLT': ('Malta', 'maltese e inglese', True, None, 1, [50, 41, 32, 24], [0.08, 0.02, 0.007, 0.003], [[2, None], [2, None], [2, None]]),
 'LUX': ('Lussemburgo', 'francese e tedesco', True, None, 0, [49, 40, 31], [0.1, 0.03, 0.01], [[2, 'bar'], [2, None]]),
 'ISL': ('Islanda', 'islandese', True, None, 1, [54, 46, 37, 28, 21, 15], [0.15, 0.04, 0.013, 0.005, 0.002, 0.001], [[2, None], [2, None], [2, None], [2, None], [2, None]]),
 'FIN': ('Finlandia', 'finlandese', True, None, 1, [56, 48, 39, 31, 24], [0.18, 0.06, 0.02, 0.008, 0.003], [[1, 'bar'], [2, 'bar'], [3, None], [6, None]]),
 'EST': ('Estonia', 'estone', True, None, 1, [50, 41, 32, 24, 18, 13, 9], [0.08, 0.02, 0.007, 0.003, 0.0015, 0.0008, 0.0005], [[1, 'bar'], [2, 'bar'], [2, None], [2, None], [2, None], [1, None]]),
 'LVA': ('Lettonia', 'lettone', True, None, 1, [54, 42, 33, 25], [0.12, 0.03, 0.01, 0.004], [[1, 'bar'], [2, None], [2, None]]),
 'LTU': ('Lituania', 'lituano', True, None, 1, [53, 43, 34], [0.1, 0.03, 0.01], [[1, 'bar'], [2, None]]),
 'GEO': ('Georgia', 'georgiano', False, None, 1, [55, 46, 37, 28, 20], [0.1, 0.03, 0.01, 0.004, 0.0015], [[1, 'bar'], [2, 'bar'], [3, None], [3, None]]),
 'ARM': ('Armenia', 'armeno', False, None, 1, [54, 42, 33], [0.12, 0.03, 0.01], [[1, 'bar'], [1, None]]),
 'AZE': ('Azerbaigian', 'azero', False, None, 1, [58, 45, 36], [0.3, 0.04, 0.012], [[1, 'bar'], [1, None]]),
 'KAZ': ('Kazakistan', 'kazako e russo', False, None, 1, [57, 45, 36], [0.3, 0.05, 0.017], [[2, None], [2, None]]),
 'ISR': ('Israele', 'ebraico', False, None, 2, [62, 53, 44, 35, 27], [0.4, 0.12, 0.04, 0.013, 0.005], [[2, None], [2, None], [4, None], [8, None]]),
 'FRO': ('Isole Faroe', 'faroese', False, None, 0, [47, 38, 29], [0.07, 0.02, 0.007], [[2, None], [1, None]]),
 'AND': ('Andorra', 'catalano e spagnolo', True, None, 0, [41, 32], [0.05, 0.01], [[1, 'bar']]),
 'GIB': ('Gibilterra', 'inglese', False, None, 0, [42], [0.06], []),
 'SMR': ('San Marino', 'italiano', True, None, 0, [36], [0.02], []),
}
ORDER = list(C.keys())
# regole dei livelli aggiunti con la seconda raccolta (V.0.24.1): retrocesse per girone del livello sopra
RX = {'ESP': {3: [4, None], 4: [4, None]}, 'ENG': {5: [4, None], 6: [4, None], 7: [4, None], 8: [2, None]}, 'CZE': {0: [2, None], 1: [2, None], 2: [3, None], 3: [2, None]}, 'DEN': {0: [2, None], 1: [2, None]}, 'CRO': {0: [1, None]}, 'UKR': {0: [2, None], 1: [2, None]}, 'POL': {0: [3, None], 1: [3, None]},
      'SRB': {0: [2, None]}, 'NOR': {0: [2, None], 1: [2, None]}, 'SWE': {0: [2, None]}, 'ROU': {0: [2, None], 1: [4, None]}, 'MEX': {0: [0, None], 1: [2, None]},
      'JPN': {0: [3, None], 1: [2, None]}, 'KSA': {0: [3, None]}, 'GRE': {1: [4, None]}, 'TUR': {3: [2, None], 4: [4, None]}, 'SUI': {2: [2, None], 3: [2, None], 4: [3, None]}, 'BRA': {2: [4, None]}, 'AUT': {1: [3, None], 2: [3, None]}, 'GER': {2: [4, None], 3: [3, None], 4: [4, None]},
      'SCO': {3: [1, None], 4: [1, None], 5: [3, None], 6: [3, None], 7: [3, None], 8: [2, None]}, 'USA': {0: [0, None], 1: [0, None], 2: [0, None], 3: [0, None]}}

HEX = {'white': '#ffffff', 'red': '#c8102e', 'blue': '#003da5', 'black': '#111111', 'yellow': '#ffd100', 'green': '#00843d', 'navy': '#14254a', 'sky blue': '#6cabdd',
       'claret': '#7a263a', 'orange': '#f07d00', 'gold': '#d8a42a', 'purple': '#4b306a', 'amber': '#ffbf00', 'maroon': '#6c1d45', 'violet': '#6a3d9a', 'pink': '#f4a6c0',
       'brown': '#6b3e26', 'grey': '#8a8d8f', 'burgundy': '#800020', 'crimson': '#b0102e', 'silver': '#c0c0c0'}
# aggettivo (forma singola) e prefisso per i composti
ADJ = {'white': ('bianca', 'Bianco'), 'red': ('rossa', 'Rosso'), 'crimson': ('rossa', 'Rosso'), 'blue': ('blu', 'Blu'), 'navy': ('blu', 'Blu'), 'black': ('nera', 'Nero'),
       'yellow': ('gialla', 'Giallo'), 'amber': ('gialla', 'Giallo'), 'gold': ('oro', 'Oro'), 'green': ('verde', 'Verde'), 'sky blue': ('celeste', 'Celeste'),
       'claret': ('granata', 'Granata'), 'maroon': ('granata', 'Granata'), 'burgundy': ('granata', 'Granata'), 'orange': ('arancio', 'Arancio'), 'purple': ('viola', 'Viola'),
       'violet': ('viola', 'Viola'), 'pink': ('rosa', 'Rosa'), 'brown': ('marrone', 'Marrone'), 'grey': ('grigia', 'Grigio'), 'silver': ('argento', 'Argento')}
SUF2 = {'blu': 'blù', 'bianca': 'bianca', 'rossa': 'rossa', 'nera': 'nera'}
CITY_IT = {'Dublin': 'Dublino', 'Durrës': 'Durazzo', 'Vlorë': 'Valona', 'Shkodër': 'Scutari', 'Korçë': 'Coriza', 'Yerevan': 'Erevan', 'Ljubljana': 'Lubiana', 'Koper': 'Capodistria', 'Luxembourg': 'Lussemburgo', 'Jerusalem': 'Gerusalemme', 'Acre': 'Acri', 'Valletta': 'La Valletta', 'Gibraltar': 'Gibilterra', 'Ohrid': 'Ocrida', 'Ulcinj': 'Dulcigno', 'Kotor': 'Cattaro', 'Bar': 'Antivari', 'Famagusta': 'Famagosta', 'Paphos': 'Pafo', 'Nazareth': 'Nazaret', 'Lezhë': 'Alessio',
  'Dunkirk': 'Dunkerque', 'London': 'Londra', 'Munich': 'Monaco', 'München': 'Monaco', 'Cologne': 'Colonia', 'Köln': 'Colonia', 'Frankfurt': 'Francoforte', 'Stuttgart': 'Stoccarda', 'Hamburg': 'Amburgo',
  'Berlin': 'Berlino', 'Bremen': 'Brema', 'Nuremberg': 'Norimberga', 'Nürnberg': 'Norimberga', 'Seville': 'Siviglia', 'Sevilla': 'Siviglia', 'Barcelona': 'Barcellona', 'Zaragoza': 'Saragozza',
  'A Coruña': 'La Coruña', 'Cádiz': 'Cadice', 'Córdoba': 'Cordova', 'Lisbon': 'Lisbona', 'Lisboa': 'Lisbona', 'Marseille': 'Marsiglia', 'Lyon': 'Lione', 'Nice': 'Nizza', 'Paris': 'Parigi',
  'Toulouse': 'Tolosa', 'Strasbourg': 'Strasburgo', 'Lille': 'Lilla', 'Dijon': 'Digione', 'The Hague': "L'Aia", 'Den Haag': "L'Aia", 'Groningen': 'Groninga', 'Nijmegen': 'Nimega',
  'Brussels': 'Bruxelles', 'Antwerp': 'Anversa', 'Ghent': 'Gand', 'Bruges': 'Bruges', 'Liège': 'Liegi', 'Edinburgh': 'Edimburgo', 'Istanbul': 'Istanbul', 'Geneva': 'Ginevra',
  'Zürich': 'Zurigo', 'Zurich': 'Zurigo', 'Basel': 'Basilea', 'Lucerne': 'Lucerna', 'Vienna': 'Vienna', 'Wien': 'Vienna', 'Athens': 'Atene', 'Thessaloniki': 'Salonicco', 'Piraeus': 'Pireo',
  'Prague': 'Praga', 'Copenhagen': 'Copenaghen', 'Warsaw': 'Varsavia', 'Kraków': 'Cracovia', 'Krakow': 'Cracovia', 'Belgrade': 'Belgrado', 'Bucharest': 'Bucarest', 'Kyiv': 'Kiev',
  'Moscow': 'Mosca', 'São Paulo': 'San Paolo', 'Rio de Janeiro': 'Rio de Janeiro', 'Mexico City': 'Città del Messico', 'New York': 'New York', 'Gothenburg': 'Göteborg', 'Hanover': 'Hannover', 'Brighton and Hove': 'Brighton', 'Leipzig': 'Lipsia', 'Dresden': 'Dresda', 'Mainz': 'Magonza', 'Freiburg': 'Friburgo', 'Lucerne ': 'Lucerna'}
GENERIC = ['United', 'City', 'Athletic', 'Atlético', 'Atletico', 'Sporting', 'Racing', 'Real', 'Olympique', 'Stade', 'Union', 'Dynamo', 'Dinamo', 'Rapid', 'Sparta', 'Slavia', 'Wanderers',
  'Rovers', 'Town', 'County', 'Albion', 'Deportivo', 'Club', 'Fortuna', 'Eintracht', 'Borussia', 'Vitória', 'Nacional', 'Independiente', 'Universidad', 'Unión', 'Lokomotiv', 'Spartak', 'Hapoel', 'Maccabi']
GEN_IT = {'United': 'Unita', 'City': 'Città', 'Town': 'Town', 'Rovers': 'Rovers'}
FALLBACK = ['Sporting', 'Athletic', 'Unione', 'Club', 'Racing', 'Atletico', 'Olimpia', 'Vittoria']

def adj(colors):
    cs = [c for c in (colors or []) if c in ADJ]
    if not cs: return None
    one = ADJ[cs[0]][0]
    # con il bianco come secondo colore (spesso solo i calzoncini) basta il primo: «Londra Rossa», «Manchester Celeste»
    if len(cs) == 1 or ADJ[cs[1]][0] == one or (cs[1] == 'white' and cs[0] != 'white'): return one.capitalize()
    a, b = ADJ[cs[0]], ADJ[cs[1]]
    if b[0] == 'bianca' or a[0] == 'bianca': x, y = (a, b) if a[0] == 'bianca' else (b, a)   # il bianco davanti: Biancorossa, Bianconera
    elif b[0] == 'blu' or a[0] == 'blu': x, y = (b, a) if a[0] == 'blu' else (a, b)          # il blu in fondo: Rossoblù, Gialloblù
    else: x, y = a, b
    if x[0] in ('granata', 'viola', 'oro', 'rosa', 'marrone', 'argento', 'arancio', 'celeste') or y[0] in ('granata', 'oro', 'marrone', 'argento', 'viola', 'rosa'):
        if x[0] == 'bianca' and y[0] == 'celeste': return 'Biancoceleste'
        return x[0].capitalize() + ' e ' + y[0]
    return x[1] + SUF2.get(y[0], y[0])

def hexes(colors):
    cs = [HEX[c] for c in (colors or []) if c in HEX]
    if not cs: return None
    if len(cs) == 1: cs.append('#ffffff' if cs[0] != '#ffffff' else '#111111')
    return cs[:2]

def pro_name(club, used, city):
    a = adj(club.get('colors'))
    base = city + (' ' + a if a else '')
    words = re.findall(r"[\wÀ-ÿ']+", club['name'])
    tok = next((w for w in words if w in GENERIC), None)
    cand = [base] if a else []
    if tok: cand.append(base + ' ' + GEN_IT.get(tok, tok))
    k = sum(map(ord, club['name'])) % len(FALLBACK) if club.get('nw') and not a else 0   # senza colori: non tutti «Sporting»
    cand += [base + ' ' + f for f in FALLBACK[k:] + FALLBACK[:k]]
    for n in cand:
        if n not in used: return n
    i = 2
    while f'{base} {i}' in used: i += 1
    return f'{base} {i}'

def city_it(c, nat=None):
    c = re.sub(r' (community )?\((plays|displaced) .*\)$| community \(displaced\)$', '', (c or '').split(',')[0].strip()); c = 'Brussels' if c.startswith('Brussels (') else c   # V.0.145.0: «Pitești (plays in Mioveni)» è Pitești
    if nat == 'FRA' and c in ('Monaco', 'Fontvieille'): return 'Principato'
    c = re.sub(r' (upon|im|am|an der|de la Plana|de Llobregat|del Vallès)( .*)?$', '', c)
    return CITY_IT.get(c, c)

# V.0.96.0 — categorie inferiori dei campionati esteri: club generati su città vere (geonamescache, località oltre i 500 abitanti)
# V.0.97.0 — fino all'ultima categoria di ogni paese (ogni livello rappresentato da alcuni gironi)
# per paese: (nome del livello, gironi, squadre per girone, regioni opzionali [(nome girone, [codici admin1])], aggiungi al livello esistente)
ISO = {'ENG': 'GB', 'SCO': 'GB', 'ESP': 'ES', 'GER': 'DE', 'FRA': 'FR', 'POR': 'PT', 'NED': 'NL', 'BEL': 'BE', 'TUR': 'TR', 'SUI': 'CH', 'AUT': 'AT', 'GRE': 'GR',
       'CZE': 'CZ', 'DEN': 'DK', 'CRO': 'HR', 'UKR': 'UA', 'POL': 'PL', 'SRB': 'RS', 'NOR': 'NO', 'SWE': 'SE', 'ROU': 'RO', 'BRA': 'BR', 'ARG': 'AR', 'MEX': 'MX',
       'USA': 'US', 'JPN': 'JP', 'KSA': 'SA'}
def _L(*xs): return [(n, g, p, None, 0) for (n, g, p) in xs]
GEN = {
 # ENG (V.0.125.0), SCO (V.0.126.0) e GER (V.0.127.0, fino al sesto livello): club veri fino all'ultimo livello (data/leagues, livelli con rv)
 'CZE': _L(('Krajský přebor', 4, 16), ('I. A třída', 4, 14), ('I. B třída', 4, 14), ('Okresní přebor', 3, 14), ('III. třída', 3, 12), ('IV. třída', 2, 12)),
 'DEN': _L(('3. division', 1, 12), ('Danmarksserien', 4, 10), ('Serie 1', 3, 10), ('Serie 2', 3, 10), ('Serie 3', 3, 10), ('Serie 4', 2, 10)),
 'CRO': _L(('Druga NL', 1, 16), ('Treća NL', 3, 16), ('1. ŽNL', 3, 14), ('2. ŽNL', 3, 12), ('3. ŽNL', 2, 12)),
 'UKR': _L(('Campionato amatoriale', 2, 14), ('Campionati regionali (oblast)', 3, 12)),
 'POL': _L(('III liga', 4, 18), ('IV liga', 4, 16), ('Klasa okręgowa', 4, 16), ('Klasa A', 4, 14), ('Klasa B', 3, 12), ('Klasa C', 3, 10)),
 'SRB': _L(('Srpska liga', 4, 16), ('Zonske lige', 4, 16), ('Okružne lige', 4, 14), ('Opštinske lige', 3, 12)),
 'NOR': _L(('3. divisjon', 4, 14), ('4. divisjon', 4, 12), ('5. divisjon', 4, 12), ('6. divisjon', 3, 10), ('7. divisjon', 2, 10)),
 'SWE': _L(('Ettan', 2, 16), ('Division 2', 4, 14), ('Division 3', 4, 12), ('Division 4', 4, 12), ('Division 5', 4, 12), ('Division 6', 3, 12), ('Division 7', 3, 10)),
 'ROU': _L(('Liga IV', 4, 16), ('Liga V', 4, 14), ('Liga VI', 3, 12)),
 'BRA': _L(('Campionati statali (Série A2)', 4, 16), ('Campionati statali (Série A3)', 4, 12)),
 'ARG': _L(('Primera C / Regional Amateur', 3, 18), ('Primera D / ligas regionales', 3, 16)),
 'MEX': _L(('Liga TDP', 4, 16), ('Ligas estatales amateur', 3, 14)),
 'USA': _L(('USL League Two', 4, 16), ('UPSL', 4, 12)),
 'JPN': _L(('Japan Football League', 1, 16), ('Campionati regionali', 4, 10), ('Campionati prefettizi', 4, 12)),
 'KSA': _L(('Saudi Second Division', 2, 16), ('Saudi Third Division', 3, 14)),
}
GEN_PAT = {
 'ENG': ['{} Town', '{} United', '{} FC', '{} Athletic', '{} Rovers'], 'SCO': ['{} Juniors', '{} Thistle', '{} United', '{} Amateurs'],
 'ESP': ['CD {}', 'UD {}', 'CF {}', 'SD {}', 'Atlético {}', 'Club Deportivo {}'], 'FRA': ['US {}', 'AS {}', 'FC {}', 'ES {}', 'Stade {}', 'Olympique {}'],
 'GER': ['SV {}', 'TSV {}', 'FC {}', 'SpVgg {}', 'VfB {}', 'TuS {}', 'SC {}'], 'POR': ['GD {}', 'SC {}', 'CD {}', 'FC {}', 'AD {}', 'União {}'],
 'NED': ['VV {}', 'SV {}', 'RKSV {}', 'SC {}', 'VV {} Boys'], 'BEL': ['KFC {}', 'RFC {}', 'SK {}', 'RC {}', 'VC {}'],
 'TUR': ['{}spor', '{} Belediyespor', '{} Gençlikspor', '{} İdmanyurdu'], 'SUI': ['FC {}', 'SC {}', 'FC {} 1912'],
 'AUT': ['SV {}', 'SC {}', 'ASK {}', 'USV {}', 'ATSV {}'], 'GRE': ['AO {}', 'PAS {}', 'Asteras {}', 'Atromitos {}', 'Doxa {}'],
 'CZE': ['FK {}', 'SK {}', 'TJ {}', 'MFK {}'], 'DEN': ['{} IF', '{} BK', '{} FC', '{} B'], 'CRO': ['NK {}', 'HNK {}'], 'UKR': ['FK {}', 'FC {}', 'Kolos {}', 'Ahrobiznes {}'],
 'POL': ['KS {}', 'Unia {}', 'Sparta {}', 'Orzeł {}', 'Start {}', 'Pogoń {}'], 'SRB': ['FK {}', 'OFK {}', 'Radnički {}', 'Mladost {}'],
 'NOR': ['{} IL', '{} FK', '{} IF', '{} BK'], 'SWE': ['{} IF', '{} FF', 'IFK {}', '{} BK', '{} IK'], 'ROU': ['CS {}', 'ACS {}', 'Unirea {}', 'Viitorul {}', 'Progresul {}'],
 'BRA': ['{} EC', '{} FC', 'EC {}', 'Esporte Clube {}', 'Atlético {}'], 'ARG': ['Club Atlético {}', 'Sportivo {}', 'Deportivo {}', 'Juventud {}'],
 'MEX': ['Club {}', 'Deportivo {}', 'Atlético {}', 'Real {}'], 'USA': ['{} FC', '{} United', 'FC {}', '{} SC'], 'JPN': ['FC {}', '{} SC', '{} FC'],
 'KSA': ['{} FC', '{} SC', '{} Club'],
}
_GN = None
def gn_cities(iso):
    global _GN
    if _GN is None:
        import geonamescache
        _GN = {}
        for c in geonamescache.GeonamesCache(min_city_population=500).get_cities().values(): _GN.setdefault(c['countrycode'], []).append(c)
    return _GN.get(iso, [])

def kd_split(ts, k):
    if k <= 1 or len(ts) <= 1: return [ts]
    la = [t['latitude'] for t in ts]; lo = [t['longitude'] for t in ts]; cl = math.cos(math.radians(sum(la) / len(la)))
    ax = 'latitude' if (max(la) - min(la)) >= (max(lo) - min(lo)) * cl else 'longitude'
    ts = sorted(ts, key=lambda t: t[ax]); k1 = k // 2; cut = round(len(ts) * k1 / k)
    return kd_split(ts[:cut], k1) + kd_split(ts[cut:], k - k1)

def dir_label(g, cx, cy, sx, sy):
    gx = sum(t['longitude'] for t in g) / len(g); gy = sum(t['latitude'] for t in g) / len(g)
    ns = 'Nord' if gy > cy + 0.25 * sy else 'Sud' if gy < cy - 0.25 * sy else ''
    ew = 'Est' if gx > cx + 0.25 * sx else 'Ovest' if gx < cx - 0.25 * sx else ''
    return (ns + '-' + ew if ns and ew else ns or ew or 'Centro')

def gen_tiers(code, tiers_src, used):
    import random
    rnd = random.Random('gp' + code)
    if code not in GEN: return
    iso = ISO[code]
    taken = set(); mine = set(used)
    for t in tiers_src:
        for g in t['groups']:
            for cl in g['clubs']:
                mine.add(cl['name'])
                for w in [cl.get('city') or ''] + re.findall(r"[\wÀ-ÿ'-]+", cl['name']): taken.add(w.split(',')[0].strip().lower())
    allc = gn_cities(iso)
    if code in ('ENG', 'SCO'):   # Gran Bretagna: Scozia (admin1 SCT) e Inghilterra (ENG) separate
        allc = [c for c in allc if c['admin1code'] == ('SCT' if code == 'SCO' else 'ENG')]
    if code == 'UKR': allc = [c for c in allc if c['admin1code'] not in ('11', '20', '05', '14')]   # Crimea, Sevastopoli, Donetsk e Luhansk: nessun calcio ucraino oggi
    allc = sorted(allc, key=lambda c: -c['population'])
    big = [b for b in allc if b['population'] >= 20000]
    def nearbig(c):
        for b in big:
            if b['population'] <= 3 * c['population']: break
            r = 0.16 if b['population'] > 700000 else 0.1 if b['population'] > 150000 else 0.06
            if abs(b['latitude'] - c['latitude']) < r and abs(b['longitude'] - c['longitude']) < r * 1.5: return True
        return False
    need = sum(g * p for (_, g, p, _r, _a) in GEN[code]) * 3 + 200
    ok = []
    for c in allc:   # niente quartieri: scarta una località vicina a una molto più grande
        nm = c['name']
        if re.search(r'\d|District|Arrondissement|-ku$|-shi$|Ward|County|Municipality|Rejon|Borough|Bezirk', nm) or nm.lower() in taken: continue
        if any(a.lower() in taken for a in (c.get('alternatenames') or [])[:40] if len(a) > 3): continue
        if nearbig(c): continue
        if code in ('KSA', 'GRE', 'JPN', 'UKR', 'SRB', 'CRO', 'ARG', 'MEX', 'BRA', 'USA'):
            if code in ('KSA', 'GRE', 'JPN'):
                import unicodedata
                c = dict(c, name=re.sub(r"[’‘ʻʼ`]", "", ''.join(ch for ch in unicodedata.normalize('NFKD', nm) if not unicodedata.combining(ch))))
        ok.append(c)
        if len(ok) >= need and code not in ('GER', 'AUT'): break
    pool = ok
    pats = GEN_PAT.get(code, ['FC {}'])
    for (lvname, ng, per, regions, append) in GEN[code]:
        groups = []
        if regions:
            for (gname, codes) in regions:
                cand = [c for c in pool if c['admin1code'] in codes][:per * 2]
                pick = sorted(rnd.sample(cand, min(per, len(cand))), key=lambda c: -c['population']) if cand else []
                groups.append((gname, pick))
        else:
            cand = pool[:int(ng * per * 2.2)]
            pick = rnd.sample(cand, min(ng * per, len(cand)))
            parts = kd_split(pick, ng)
            lo = [t['longitude'] for t in pick]; la = [t['latitude'] for t in pick]
            cx, cy = sum(lo) / len(lo), sum(la) / len(la); sx, sy = max(lo) - min(lo), max(la) - min(la)
            labs = [dir_label(g, cx, cy, sx, sy) for g in parts] if ng > 1 else ['']
            if len(set(labs)) < len(labs): labs = ['Girone ' + chr(65 + i) for i in range(ng)]
            groups = [(lvname + (' — ' + l if l else ''), g) for l, g in zip(labs, parts)]
        sel = {id(c) for _, g in groups for c in g}
        pool = [c for c in pool if id(c) not in sel]
        outg = []
        for gname, g in groups:
            cls = []
            for c in g:
                nm = None
                for _ in range(12):
                    n = rnd.choice(pats).format(c['name'])
                    if n not in mine: nm = n; break
                if not nm: continue
                mine.add(nm)
                cls.append({'name': nm, 'city': c['name'], 'colors': None, 'capacity': int(300 + c['population'] / 25), 'bTeam': False, 'gen': 1})
            if len(cls) >= 6: outg.append({'name': gname, 'clubs': cls, 'gen': 1})
            if outg and code == 'CZE' and len(cls) >= 6: outg[-1]['at'] = [round(sum(c[k] for c in g) / len(g), 2) for k in ('latitude', 'longitude')]   # V.0.139.0: livelli generati sotto quelli veri: chi sale va nel girone vicino
        if not outg: continue
        if append and tiers_src:
            tiers_src[-1]['groups'] = tiers_src[-1]['groups'] + outg; tiers_src[-1]['name'] = lvname
        else:
            tiers_src.append({'name': lvname, 'level': (tiers_src[-1]['level'] + 1) if tiers_src else 1, 'groups': outg, 'gen': 1})

def main():
    out = []
    mods = {}
    used = set()
    for code in ORDER:
        p = os.path.join(SRC, code + '.json')
        if not os.path.exists(p): continue
        d = json.load(open(p))
        paese, lingua, ue, eu, prolv, bases, sals, rules = C[code]
        if d.get('nw'):
            for t in d['tiers']:
                for g in t['groups']:
                    for cl in g['clubs']: cl['nw'] = 1
        tiers = []
        tiers_src = []
        for t in d['tiers']:
            if not any(g.get('clubs') for g in (t.get('groups') or [])): continue
            t = dict(t); t['groups'] = [g for g in t['groups'] if g.get('clubs')]
            if tiers_src and tiers_src[-1]['level'] == t['level']:   # due campionati allo stesso livello (es. Argentina, Stati Uniti): diventano gironi
                prev = tiers_src[-1]
                if len(prev['groups']) == 1 and not prev['groups'][0].get('name'): prev['groups'][0]['name'] = prev['name']
                for g in t['groups']: g['name'] = (t['name'].split('(')[0].strip() + (' — ' + g['name'] if g.get('name') and g['name'] != t['name'] else '')).strip()
                prev['groups'] = prev['groups'] + t['groups']; prev['name'] = prev['name'].split('(')[0].strip() + ' / ' + t['name'].split('(')[0].strip()
                continue
            tiers_src.append(t)
        gen_tiers(code, tiers_src, used)
        bases, sals, rules = list(bases), list(sals), list(rules)
        while len(bases) < len(tiers_src): bases.append(max(24, bases[-1] - (5 if bases[-1] > 50 else 4))); sals.append(round(sals[-1] * 0.5, 3))
        for li in range(len(rules), len(tiers_src) - 1):   # regole di default: retrocedono abbastanza squadre per promuovere tutte le prime dei gironi sotto
            ug, dg = len(tiers_src[li]['groups']), len(tiers_src[li + 1]['groups'])
            rules.append([max(1, -(-dg // ug)), None])
        for k, v in RX.get(code, {}).items():
            if k < len(rules): rules[k] = v
        # prima i nomi dei club professionistici (le seconde squadre dopo, con il nome della prima)
        realmap = {}
        for li, t in enumerate(tiers_src):
            for g in t['groups']:
                for cl in g['clubs']:
                    if li < prolv and not cl.get('bTeam'):
                        n = pro_name(cl, used, city_it(cl.get('city') or cl['name'], code)); used.add(n); realmap[cl['name']] = n
        for li, t in enumerate(tiers_src):
            groups = []
            caps = [cl.get('capacity') for g in t['groups'] for cl in g['clubs'] if cl.get('capacity')]
            mu = sum(math.log(x) for x in caps) / len(caps) if caps else 0
            sd = (sum((math.log(x) - mu) ** 2 for x in caps) / len(caps)) ** 0.5 if len(caps) > 1 else 1
            for gi, g in enumerate(t['groups']):
                cl_out = []
                for cl in g['clubs']:
                    nm = cl['name']
                    if cl.get('bTeam'):
                        par = cl.get('parent') or max(realmap.keys(), key=lambda r: len(os.path.commonprefix([r, nm])), default=None)
                        if cl.get('parent') is False: pass   # seconda squadra di un club non professionistico: resta il suo nome
                        elif cl.get('parent'): nm = realmap[par] + ' ' + (cl.get('sig') or ('C' if nm.endswith(' III') or cl.get('terza') else 'B'))   # sig: dalla terza squadra in giù (C, D: Svizzera)
                        elif par and len(os.path.commonprefix([par, nm])) >= 4: nm = realmap[par] + ' B'
                        elif li < prolv: nm = pro_name(cl, used, city_it(cl.get('city') or nm, code)) + ' B'
                    elif li < prolv: nm = realmap[nm]
                    if nm in used and li >= prolv: nm = nm + ' (' + (cl.get('city') or '') + ')'
                    used.add(nm)
                    z = (math.log(cl['capacity']) - mu) / (sd or 1) if cl.get('capacity') and caps else -0.3
                    cl_out.append([nm, city_it(cl.get('city') or ''), round((max(-3.5, min(4.5, 1.7 * z)) if not cl.get('top') else 1.5 + cl['top'] / 0.85 * 0.8) if cl.get('capacity') or cl.get('top') or not d.get('nw') else -0.5, 1), hexes(cl.get('colors')), 1 if cl.get('bTeam') else 0] + ([cl['casa']] if cl.get('casa') is not None else []))   # casa: girone di casa (indice nel primo livello regionale) dei club dei livelli nazionali
                groups.append([g.get('name') or '', cl_out] + ([1] + ([g['at']] if g.get('at') else []) if g.get('gen') else [0, g['at']] + ([[g['zona'], g['retro'], g['fam']] + ([1] if g.get('prima') else [])] if 'zona' in g else []) if g.get('at') else []))   # at: centro del girone (promosse e retrocesse vanno in quello vicino)
            rule = rules[li] if li < len(rules) else None
            tiers.append({'n': t['name'], 'b': bases[li], 's': sals[li], 'g': groups, 'r': rule, 'pro': 1 if li < prolv else 0})
            if t.get('rv'): tiers[-1]['rv'] = 1   # livello con i club veri al posto di quelli generati
        out.append({'nat': code, 'paese': paese, 'lingua': lingua, 'ue': ue, 'eu': eu, 't': tiers, 'src': d.get('season')})
        if d.get('nw'): out[-1]['nw'] = 1   # paese aggiunto dopo: campionati in fondo all'elenco, nelle partite già iniziate nasce adesso (fxNew)
        if d.get('rv'): out[-1]['rv'] = d['rv']   # si alza a ogni raccolta: le partite già iniziate si aggiornano (fxRealize)
        if d.get('ren'): out[-1]['ren'] = d['ren']   # nomi corretti: vecchio → nuovo, per i salvataggi
    js = '/* GP Calcio — campionati esteri generati da data/leagues con tools/build_world.py (V.0.24.0). Non modificare a mano. */\nconst WD = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(os.path.join(ROOT, 'js', 'wdata.js'), 'w').write(js)
    print('paesi', len(out), 'club', sum(len(g[1]) for c in out for t in c['t'] for g in t['g']), 'bytes', len(js))
    for c in out[:2]:
        for t in c['t'][:2]: print(c['nat'], t['n'], [x[0] for x in t['g'][0][1][:8]])

main()
