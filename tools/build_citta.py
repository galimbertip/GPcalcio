#!/usr/bin/env python3
# GPverse · Novanta — dove sono le città dei club esteri (V.0.142.0): js/wdata.js + geonames → js/citta.js
# Uso: pip install geonamescache && python3 tools/build_citta.py   (da rifare quando si aggiungono club veri di un paese)
import json, math, os, re, subprocess, unicodedata
import geonamescache
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CC = dict(ENG='GB', SCO='GB', ESP='ES', GER='DE', FRA='FR', POR='PT', NED='NL', BEL='BE', TUR='TR', SUI='CH', AUT='AT', GRE='GR', CZE='CZ', DEN='DK', CRO='HR', UKR='UA',
          POL='PL', SRB='RS', NOR='NO', SWE='SE', ROU='RO', BRA='BR', ARG='AR', MEX='MX', USA='US', JPN='JP', KSA='SA')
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
        at = z['at']
        if at:
            d = lambda x: math.hypot((x[1] - at[0]) * 111, (x[2] - at[1]) * 70)
            l = [x for x in l if d(x) < 90]
            if not l: continue
            b = min(l, key=d)
            if d(b) < 12: continue          # basta il centro del girone
        else:
            if not l: no += 1; continue
            b = max(l)
        L.append(f'{n},{round(b[1] * 10)},{round(b[2] * 10)}')
    print(nat, len(cities[nat]), 'città,', len(L), 'in tabella,', no, 'senza posizione')
    out.append(f"  {nat}: {json.dumps(';'.join(L), ensure_ascii=False)}")
txt = '/* GPverse · Novanta — dove sono le città dei club esteri: nome, latitudine e longitudine × 10. Generato da tools/build_citta.py: non modificare a mano. */\n\'use strict\';\nconst OR_CITTA = {\n' + ',\n'.join(out) + '\n};\n'
open(os.path.join(ROOT, 'js', 'citta.js'), 'w').write(txt); print(len(txt.encode()) // 1024, 'KB')
