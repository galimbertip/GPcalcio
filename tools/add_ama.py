#!/usr/bin/env python3
"""V.0.95.0: aggiunge club dilettanti reali da data/ama/*.txt ad AMA_CLUBS (js/data.js).
Formato del file: righe «@categoria etichetta città-di-riferimento» seguite dai nomi separati da «;».
I nomi si ripuliscono (via A.S.D., U.S., S.S.D. a r.l., «Calcio» quando c'è altro…), si saltano quelli già presenti
in qualsiasi categoria, e la città di riferimento la corregge poi tools/fix_ama_towns.py cercando il paese vero.
V.0.101.0: un nome può avere già il suo comune («nome | comune»): si tiene com'è scritto, e se il club c'è già in quella
categoria gli si corregge il comune (in questo caso fix_ama_towns.py non serve).
Uso: python3 tools/add_ama.py data/ama/aggiunte_0950.txt && python3 tools/fix_ama_towns.py"""
import json, re, subprocess, sys, unicodedata
SRC = sys.argv[1]
JS = 'js/data.js'
out = subprocess.run(['node', '-e', """
const vm=require('vm'),fs=require('fs');const c={console};vm.createContext(c);
vm.runInContext(fs.readFileSync('js/data.js','utf8')+';this.R={A:AMA_CLUBS,C:CITIES.map(x=>x[0])};',c);console.log(JSON.stringify(c.R));"""], capture_output=True, text=True, check=True).stdout
D = json.loads(out); A = D['A']; cities = set(D['C'])
def key(s): return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFKD', s.lower()).encode('ascii', 'ignore').decode())
have = {key(r[0]) for L in A.values() for r in L}
SIGLE = r"(A\.?\s?S\.?\s?D\.?|A\.?\s?S\.?\s?C\.?|A\.?C\.?\s?D\.?|A\.?\s?P\.?\s?D\.?|A\.?D\.?P\.?|U\.?\s?S\.?\s?D\.?|U\.?\s?S\.?\s?O\.?|U\.?\s?S\.?|S\.?\s?S\.?\s?D\.?\s?(A\s?R\.?\s?L\.?)?|SSDARL|S\.?\s?R\.?\s?L\.?S?\.?|A\.?\s?S\.?|A\.?\s?C\.?|F\.?\s?C\.?\s?D\.?|G\.?\s?S\.?\s?D\.?|G\.?\s?S\.?|C\.?\s?S\.?\s?C\.?|C\.?\s?S\.?\s?O\.?|S\.?\s?C\.?|S\.?\s?S\.?|F\.?\s?C\.?|POL\.?\s?D\.?|POL\.?|ASD\.?US|ASD\.?C\.?|ACS\.?D\.?|ASC\.?D\.?|A\.?P\.?|POL\s?DIL|PSA|A\s?R\.?\s?L\.?|ASD|SSD|USD|ACD|GSD|APD|FCD|ASC|AC|AS|US|SC|GS|FC)"
SMALL = {'di', 'del', 'della', 'dei', 'delle', 'e', 'de', 'da', 'dal', 'in', 'al', 'sul', 'sotto', 'sopra', 'la', 'le', 'lo', 'il'}
def clean(n):
    s = ' ' + n.strip() + ' '
    for _ in range(3): s = re.sub(r'(?i)(?<=[\s.])' + SIGLE + r'(?=[\s.,]|$)', ' ', s)
    s = re.sub(r'\s+', ' ', s).strip(' .,-')
    words = s.split(' ')
    if len(words) > 1 and words[0].lower() == 'calcio': words = words[1:]
    if len(words) > 1 and words[-1].lower() == 'calcio': words = words[:-1]
    out = []
    for i, w in enumerate(words):
        lw = w.lower()
        if i and lw in SMALL: out.append(lw); continue
        if re.fullmatch(r"([A-Za-z]\.){2,}[A-Za-z]?\.?", w): out.append(w.upper().replace('.', '') if len(w) <= 8 else w); continue
        if w.isupper() or w.islower(): w = w.capitalize()
        w = re.sub(r"(['’])([a-zà-ù])", lambda m: m.group(1) + m.group(2).upper(), w)
        out.append(w)
    s = ' '.join(out).replace('S.giovanni', 'San Giovanni').replace('S.giacomo', 'San Giacomo').replace('S.agapito', 'Sant\'Agapito').replace('S.angelo', 'Sant\'Angelo').replace('S.anna', 'Sant\'Anna')
    s = re.sub(r'\bCitta\b', 'Città', s)
    return s.strip()
tier, city, added, skipped, moved = None, None, 0, 0, 0
for line in open(SRC, encoding='utf8'):
    line = line.strip()
    if not line or line.startswith('#'): continue
    if line.startswith('@'):
        p = line[1:].split(' ', 2); tier, city = p[0], p[2]
        if city not in cities: sys.exit('città di riferimento sconosciuta: ' + city)
        continue
    for raw in line.split(';'):
        if not raw.strip(): continue
        if '|' in raw:   # comune preciso
            n, town = (x.strip() for x in raw.split('|')); k = key(n)
            if town not in cities: sys.exit('comune sconosciuto: ' + town + ' (' + n + ')')
            old = next((r for r in A.get(tier, []) if key(r[0]) == k), None)
            if old:
                skipped += 1
                if old[1] != town: print('  comune corretto:', old[0], old[1], '->', town, file=sys.stderr); old[1] = town; moved += 1
            elif k in have: sys.exit('omonimo in un\'altra categoria: ' + n)
            else: have.add(k); A.setdefault(tier, []).append([n, town]); added += 1
            continue
        n = clean(raw); k = key(n)
        if not n or k in have: skipped += 1; continue
        have.add(k); A.setdefault(tier, []).append([n, city]); added += 1
print('aggiunti', added, 'già presenti', skipped, 'comuni corretti', moved, file=sys.stderr)
js = open(JS).read()
a = js.index('const AMA_CLUBS = '); b = js.index(']]};', a) + 4
body = 'const AMA_CLUBS = {' + ',\n'.join(json.dumps(k) + ':[' + ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in v) + ']' for k, v in A.items()) + '};'
open(JS, 'w').write(js[:a] + body + js[b:])
