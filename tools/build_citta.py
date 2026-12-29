#!/usr/bin/env python3
# GPverse · Novanta — dove sono le città dei club esteri (V.0.142.0): js/wdata.js + geonames → js/citta.js
# Uso: pip install geonamescache && python3 tools/build_citta.py   (da rifare quando si aggiungono club veri di un paese)
import json, math, os, re, subprocess, unicodedata
import geonamescache
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CC = dict(ENG='GB', SCO='GB', ESP='ES', GER='DE', FRA='FR', POR='PT', NED='NL', BEL='BE', TUR='TR', SUI='CH', AUT='AT', GRE='GR', CZE='CZ', DEN='DK', CRO='HR', UKR='UA',
          POL='PL', SRB='RS', NOR='NO', SWE='SE', ROU='RO', BRA='BR', ARG='AR', MEX='MX', USA='US', JPN='JP', KSA='SA',
          IRL='IE', NIR='GB', WAL='GB', SVK='SK', SLO='SI', HUN='HU', BUL='BG', ALB='AL', KOS='XK', MKD='MK', MNE='ME', BIH='BA', CYP='CY', MLT='MT', LUX='LU', ISL='IS', FIN='FI', EST='EE', LVA='LV', LTU='LT',
          GEO='GE', ARM='AM', AZE='AZ', KAZ='KZ', ISR='IL', FRO='FO', AND='AD', GIB='GI', SMR='SM')
# società che stanno oltre confine o in località che geonames non ha
FIX = {('IRL', 'Derry'): (55.0, -7.3), ('WAL', 'Oswestry'): (52.86, -3.05),
       ('AZE', 'Masazir'): (40.5, 49.77), ('FIN', 'Mariehamn'): (60.1, 19.94), ('FRO', 'Norðragøta'): (62.2, -6.74), ('FRO', 'Runavík'): (62.11, -6.72),
       ('FRO', 'Skála'): (62.19, -6.77), ('FRO', 'Toftir'): (62.09, -6.74), ('HUN', 'Felcsút'): (47.45, 18.59), ('IRL', 'Crossabeg'): (52.39, -6.5),
       ('ISL', 'Njarðvík'): (63.98, -22.53), ('ISR', "Modi'in-Maccabim-Re'ut"): (31.9, 35.01), ('ISR', 'Reineh'): (32.72, 35.31), ('LTU', 'Galinė'): (54.8, 25.1),
       ('LUX', 'Berbourg'): (49.73, 6.4), ('LUX', 'Hostert'): (49.69, 6.25), ('MLT', "St. Andrew's"): (35.93, 14.47), ('NIR', 'Loughgall'): (54.41, -6.61),
       ('NIR', 'Lurgan'): (54.46, -6.33), ('SMR', 'Falciano'): (43.98, 12.5), ('SMR', 'San Giovanni sotto le Penne'): (43.95, 12.43), ('SVK', 'Malženice'): (48.46, 17.68),
       ('WAL', "Connah's Quay"): (53.22, -3.06), ('WAL', 'Old Colwyn'): (53.29, -3.7),
       ('WAL', 'Caersws'): (52.52, -3.43), ('WAL', 'Llanuwchllyn'): (52.86, -3.67), ('WAL', 'Penrhyn-coch'): (52.45, -3.99), ('WAL', 'Aberavon'): (51.6, -3.81), ('WAL', 'Baglan'): (51.62, -3.8),
       ('WAL', 'Ely'): (51.48, -3.25), ('WAL', 'Pontardawe'): (51.72, -3.85), ('WAL', 'Treforest'): (51.59, -3.32), ('WAL', 'Ynyshir'): (51.62, -3.42),
       ('BIH', 'Aleksandrovac'): (44.97, 17.3), ('BIH', 'Gabela'): (43.06, 17.68), ('BIH', 'Istočno Sarajevo'): (43.82, 18.37), ('BIH', 'Vojkovići'): (43.8, 18.36),
       ('CYP', 'Akrotiri'): (34.6, 32.95), ('CYP', 'Nisou'): (35.03, 33.39), ('KOS', 'Hajvali'): (42.62, 21.19), ('MNE', 'Radanovići'): (42.35, 18.77)}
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
        at = None if nat in ('WAL', 'BIH') else z['at']   # due gironi che coprono mezzo paese: la città vera, non il centro
        if at:
            d = lambda x: math.hypot((x[1] - at[0]) * 111, (x[2] - at[1]) * 70)
            l = [x for x in l if d(x) < 90]
            if not l: continue
            b = min(l, key=d)
            if d(b) < 12: continue          # basta il centro del girone
        else:
            if not l:
                no += 1
                if len(cities[nat]) < 40: print('   ?', nat, n)
                continue
            b = max(l)
        L.append(f'{n},{round(b[1] * 10)},{round(b[2] * 10)}')
    print(nat, len(cities[nat]), 'città,', len(L), 'in tabella,', no, 'senza posizione')
    out.append(f"  {nat}: {json.dumps(';'.join(L), ensure_ascii=False)}")
txt = '/* GPverse · Novanta — dove sono le città dei club esteri: nome, latitudine e longitudine × 10. Generato da tools/build_citta.py: non modificare a mano. */\n\'use strict\';\nconst OR_CITTA = {\n' + ',\n'.join(out) + '\n};\n'
open(os.path.join(ROOT, 'js', 'citta.js'), 'w').write(txt); print(len(txt.encode()) // 1024, 'KB')
