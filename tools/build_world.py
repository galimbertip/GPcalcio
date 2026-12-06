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
}
ORDER = list(C.keys())
# regole dei livelli aggiunti con la seconda raccolta (V.0.24.1): retrocesse per girone del livello sopra
RX = {'CZE': {0: [2, None]}, 'DEN': {0: [2, None], 1: [2, None]}, 'CRO': {0: [1, None]}, 'UKR': {0: [2, None], 1: [2, None]}, 'POL': {0: [3, None], 1: [3, None]},
      'SRB': {0: [2, None]}, 'NOR': {0: [2, None], 1: [2, None]}, 'SWE': {0: [2, None]}, 'ROU': {0: [2, None], 1: [4, None]}, 'MEX': {0: [0, None], 1: [2, None]},
      'JPN': {0: [3, None], 1: [2, None]}, 'KSA': {0: [3, None]}, 'GRE': {1: [4, None]}, 'BRA': {2: [4, None]}, 'AUT': {1: [3, None]}, 'GER': {2: [4, None]},
      'SCO': {3: [1, None]}, 'USA': {0: [0, None], 1: [0, None]}}

HEX = {'white': '#ffffff', 'red': '#c8102e', 'blue': '#003da5', 'black': '#111111', 'yellow': '#ffd100', 'green': '#00843d', 'navy': '#14254a', 'sky blue': '#6cabdd',
       'claret': '#7a263a', 'orange': '#f07d00', 'gold': '#d8a42a', 'purple': '#4b306a', 'amber': '#ffbf00', 'maroon': '#6c1d45', 'violet': '#6a3d9a', 'pink': '#f4a6c0',
       'brown': '#6b3e26', 'grey': '#8a8d8f', 'burgundy': '#800020', 'crimson': '#b0102e', 'silver': '#c0c0c0'}
# aggettivo (forma singola) e prefisso per i composti
ADJ = {'white': ('bianca', 'Bianco'), 'red': ('rossa', 'Rosso'), 'crimson': ('rossa', 'Rosso'), 'blue': ('blu', 'Blu'), 'navy': ('blu', 'Blu'), 'black': ('nera', 'Nero'),
       'yellow': ('gialla', 'Giallo'), 'amber': ('gialla', 'Giallo'), 'gold': ('oro', 'Oro'), 'green': ('verde', 'Verde'), 'sky blue': ('celeste', 'Celeste'),
       'claret': ('granata', 'Granata'), 'maroon': ('granata', 'Granata'), 'burgundy': ('granata', 'Granata'), 'orange': ('arancio', 'Arancio'), 'purple': ('viola', 'Viola'),
       'violet': ('viola', 'Viola'), 'pink': ('rosa', 'Rosa'), 'brown': ('marrone', 'Marrone'), 'grey': ('grigia', 'Grigio'), 'silver': ('argento', 'Argento')}
SUF2 = {'blu': 'blù', 'bianca': 'bianca', 'rossa': 'rossa', 'nera': 'nera'}
CITY_IT = {'London': 'Londra', 'Munich': 'Monaco', 'München': 'Monaco', 'Cologne': 'Colonia', 'Köln': 'Colonia', 'Frankfurt': 'Francoforte', 'Stuttgart': 'Stoccarda', 'Hamburg': 'Amburgo',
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
    cand += [base + ' ' + f for f in FALLBACK]
    for n in cand:
        if n not in used: return n
    i = 2
    while f'{base} {i}' in used: i += 1
    return f'{base} {i}'

def city_it(c, nat=None):
    c = (c or '').split(',')[0].strip()
    if nat == 'FRA' and c in ('Monaco', 'Fontvieille'): return 'Principato'
    c = re.sub(r' (upon|im|am|an der|de la Plana|de Llobregat|del Vallès)( .*)?$', '', c)
    return CITY_IT.get(c, c)

def main():
    out = []
    mods = {}
    used = set()
    for code in ORDER:
        p = os.path.join(SRC, code + '.json')
        if not os.path.exists(p): continue
        d = json.load(open(p))
        paese, lingua, ue, eu, prolv, bases, sals, rules = C[code]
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
                        par = max(realmap.keys(), key=lambda r: len(os.path.commonprefix([r, nm])), default=None)
                        if par and len(os.path.commonprefix([par, nm])) >= 4: nm = realmap[par] + ' B'
                        elif li < prolv: nm = pro_name(cl, used, city_it(cl.get('city') or nm, code)) + ' B'
                    elif li < prolv: nm = realmap[nm]
                    if nm in used and li >= prolv: nm = nm + ' (' + (cl.get('city') or '') + ')'
                    used.add(nm)
                    z = (math.log(cl['capacity']) - mu) / (sd or 1) if cl.get('capacity') and caps else -0.3
                    cl_out.append([nm, city_it(cl.get('city') or ''), round(max(-3.5, min(4.5, 1.7 * z)), 1), hexes(cl.get('colors')), 1 if cl.get('bTeam') else 0])
                groups.append([g.get('name') or '', cl_out])
            rule = rules[li] if li < len(rules) else None
            tiers.append({'n': t['name'], 'b': bases[li], 's': sals[li], 'g': groups, 'r': rule, 'pro': 1 if li < prolv else 0})
        out.append({'nat': code, 'paese': paese, 'lingua': lingua, 'ue': ue, 'eu': eu, 't': tiers, 'src': d.get('season')})
    js = '/* GP Calcio — campionati esteri generati da data/leagues con tools/build_world.py (V.0.24.0). Non modificare a mano. */\nconst WD = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(os.path.join(ROOT, 'js', 'wdata.js'), 'w').write(js)
    print('paesi', len(out), 'club', sum(len(g[1]) for c in out for t in c['t'] for g in t['g']), 'bytes', len(js))
    for c in out[:2]:
        for t in c['t'][:2]: print(c['nat'], t['n'], [x[0] for x in t['g'][0][1][:8]])

main()
