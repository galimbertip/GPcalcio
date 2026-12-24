#!/usr/bin/env python3
"""V.0.95.0: il paese vero dei club dilettanti.
Molti club reali (raccolti negli anni dalle pagine dei campionati) avevano come città il capoluogo di regione
(«Torino», «Milano», «Napoli», «Verona»…) perché il nome del paese non era stato riconosciuto. Qui si cerca il comune
vero partendo dal nome della società (Valenzana → Valenza, Gricignano → Gricignano di Aversa, Sancataldese → San
Cataldo) tra i comuni vicini a quello indicato, e si riscrive AMA_CLUBS in js/data.js.
Uso: python3 tools/fix_ama_towns.py [--dry]"""
import json, re, subprocess, sys, unicodedata, math
DRY = '--dry' in sys.argv
JS = 'js/data.js'
out = subprocess.run(['node', '-e', """
const vm=require('vm'),fs=require('fs');const c={console};vm.createContext(c);
vm.runInContext(fs.readFileSync('js/data.js','utf8')+';this.R={A:AMA_CLUBS,P:COMUNI_PACK,C:CITIES.map(x=>[x[0],x[1],LON[x[0]]])};',c);
console.log(JSON.stringify(c.R));"""], capture_output=True, text=True, check=True).stdout
D = json.loads(out)
A, comuni = D['A'], [r.split('|') for r in D['P'].split(';')]
pos = {n: (g, l) for n, g, l in D['C'] if l is not None}
def norm(s): return re.sub(r'[^a-z ]', ' ', unicodedata.normalize('NFKD', s.lower()).encode('ascii', 'ignore').decode()).strip()
def ns(s): return norm(s).replace(' ', '')
def dist(a, b):
    if a not in pos or b not in pos: return 999
    return math.hypot(pos[a][0] - pos[b][0], (pos[a][1] - pos[b][1]) * 7.5)
ALIAS = {'pro patria': 'Busto Arsizio', 'pro sesto': 'Sesto San Giovanni', 'triestina': 'Trieste', 'mestre': 'Venezia', 'lucchese': 'Lucca', 'pistoiese': 'Pistoia', 'maceratese': 'Macerata',
  'sanremese': 'Sanremo', 'derthona': 'Tortona', 'biellese': 'Biella', 'correggese': 'Correggio', 'solbiatese': 'Solbiate Olona', 'varesina': 'Venegono Superiore', 'luparense': 'San Martino di Lupari',
  'fezzanese': 'Portovenere', 'ligorna': 'Genova', 'lascaris': 'Pianezza', 'chisola': 'Vinovo', 'tritium': 'Trezzo sull\'Adda', 'villa valle': 'Villa d\'Almè', 'pavonese': 'Pavone del Mella',
  'real calepina': 'Telgate', 'leon': 'Vimercate', 'cjarlins muzane': 'Carlino', 'obermais': 'Merano', 'lentigione': 'Brescello', 'tropical coriano': 'Coriano', 'oltrepo': 'Voghera',
  'ghiviborgo': 'Borgo a Mozzano', 'grassina': 'Bagno a Ripoli', 'rondinella marzocco': 'Firenze', 'san donato tavarnelle': 'Barberino Tavarnelle', 'nuova ternana': 'Terni', 'mezzolara': 'Budrio',
  'progresso': 'Castel Maggiore', 'atletico ascoli': 'Ascoli Piceno', 'santegidiese': "Sant'Egidio alla Vibrata", 'angelana': 'Santa Maria degli Angeli', 'sporting trestina': 'Città di Castello',
  'sandona': 'San Donà di Piave', 'vigor lamezia': 'Lamezia Terme', 'beppe viola': 'Verona', 'sampierdarenese': 'Genova', 'marassi': 'Genova', 'multedo': 'Genova', 'ravecca': 'Genova', 'begato': 'Genova', 'burlando': 'Genova', 'superba': 'Genova', 'genovese boccadasse': 'Genova', 'stella sestrese': 'Genova', 'via dell acciaio': 'Genova', 'voltri 87': 'Genova', 'olimpic pra pegliese': 'Genova', 'san desiderio': 'Genova', 'lanteri sassari': 'Sassari', 'san paolo sassari': 'Sassari', 'frog milano': 'Milano', 'iris 1914': 'Milano', 'niguarda': 'Milano', 'partizan bonola': 'Milano', 'centro schuster': 'Milano', 'orione': 'Milano', 'garibaldina 1932': 'Milano', 'leone xiii sport': 'Milano', 'fatimatraccia': 'Milano', 'san crisostomo': 'Milano', 'palermo calcio popolare': 'Palermo', 'sferracavallo 2023': 'Palermo', 'delfini sporting arenella': 'Palermo', 'virtus messina': 'Messina', 'nuova peloro': 'Messina', 'stefano catania': 'Catania', 'ragusa boys': 'Ragusa', 'molise united': 'Campobasso', 'pro termoli': 'Termoli', 'campobasso': 'Campobasso', 'sestrese': 'Genova', 'sant albano': "Sant'Albano Stura", 'sporting ponte': 'Ponte', 'bassano': 'Bassano del Grappa', 'nibbiano e valtidone': 'Alta Val Tidone', 'milan futuro': 'Solbiate Arno'}
GEN = set('asd ssd us ss ac fc as afc sc gs ss calcio football club polisportiva pol atletico atl real sporting virtus nuova new citta di del della dei delle san santa sant academy accademia team sport united unione oratorio juventina juve fbc cf usd asc csd ad gsd ssc ssdarl arl srl young boys social 1919 1920'.split())
names = sorted(set([c[0] for c in comuni] + [c[0] for c in D['C']]))
first = {}
for n in names: first.setdefault(ns(n)[:4], []).append(n)
def cands(club):
    words = [w for w in norm(club).split() if w and not w.isdigit()]
    toks = []
    for i in range(len(words)):
        for j in range(i + 1, min(len(words), i + 4) + 1):
            t = ''.join(words[i:j])
            if j - i == 1 and (words[i] in GEN or len(t) < 5): continue
            toks.append(t)
    found = {}
    for t in toks:
        for n in first.get(t[:4], []):
            c = ns(n); k = 0
            while k < min(len(c), len(t)) and c[k] == t[k]: k += 1
            multi = t not in words
            ok = (c == t) or (not multi and ((k >= 6 and (k >= len(c) - 2 or k == len(t))) or (k >= 5 and len(c) == k) or (k >= 4 and k >= len(c) - 1 and re.search(r'(ese|ense|ana|ano|ina|ino|ini|ensi)$', t))))
            m = re.match(r'(.{5,})(ese|ense)$', t)
            if not ok and not multi and m and c.startswith(m.group(1)): ok, k = True, len(m.group(1)) + 1
            if ok: found[n] = max(found.get(n, 0), k + (10 if c == t else 0))
    return found
changed, kept, unk = 0, 0, []
cnt = {t: {} for t in A}
for t, L in A.items():
    for r in L: cnt[t][r[1]] = cnt[t].get(r[1], 0) + 1
for t, L in A.items():
    for r in L:
        name, city = r[0], r[1]
        if ns(city) in ns(name): kept += 1; continue      # il nome contiene già la città: va bene
        if cnt[t].get(city, 0) < 4: kept += 1; continue      # una città precisa: la teniamo (solo i capoluoghi «di ripiego» si correggono)
        al = next((v for k, v in ALIAS.items() if re.search(r'(^| )' + k + r'( |$)', norm(name))), None)
        if al and al in pos: r[1] = al; changed += 1; continue
        f = cands(name)
        best = None
        for n, sc in f.items():
            d = dist(n, city)
            if d > ((26 if t == '3' else 16) if sc >= 10 else (14 if t == '3' else 9)): continue                                   # troppo lontano: omonimo di un'altra regione
            key = (sc, -d)
            if not best or key > best[0]: best = (key, n)
        if best and best[1] != city:
            if DRY and (changed % 9 == 0): print(f'{t}: {name:32s} {city:14s} -> {best[1]}')
            r[1] = best[1]; changed += 1
        elif not best: unk.append((t, name, city))
print('cambiati', changed, 'già giusti', kept, 'non trovati', len(unk), file=sys.stderr)
if DRY:
    for u in unk[:40]: print('?', u)
else:
    js = open(JS).read()
    a = js.index('const AMA_CLUBS = ')
    b = js.index(']]};', a) + 4
    body = 'const AMA_CLUBS = {' + ',\n'.join(json.dumps(k) + ':[' + ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in v) + ']' for k, v in A.items()) + '};'
    open(JS, 'w').write(js[:a] + body + js[b:])
