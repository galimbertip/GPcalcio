#!/usr/bin/env python3
"""V.0.25.2: tutti i comuni italiani come città dove vivere.
Fonti: comuni-json (matteocontrini, elenco ISTAT aggiornato) + italy_geo.json (coordinate).
geo (0 = nord, 100 = sud) stimato dai 4 comuni già in gioco più vicini; lon dalla longitudine vera.
Scrive il blocco tra // COMUNI-BEGIN e // COMUNI-END in js/data.js."""
import json, math, re, subprocess, sys, unicodedata
SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/comuni'
com = json.load(open(SRC + '/comuni.json'))
geo = json.load(open(SRC + '/italy_geo.json'))
byIst = {int(g['istat']): (float(g['lat']), float(g['lng'])) for g in geo if g.get('lat') and str(g.get('istat','')).isdigit()}
def norm(s): return re.sub(r'[^a-z]', '', unicodedata.normalize('NFKD', s.lower()).encode('ascii', 'ignore').decode())
byName = {}
for g in geo:
    if g.get('lat') and str(g.get('istat','')).isdigit(): byName.setdefault(norm(g['comune']), []).append((float(g['lat']), float(g['lng'])))
# città già in gioco (nome, geo, lon)
js = open('js/data.js').read()
out = subprocess.run(['node', '-e', """
const fs=require('fs'),vm=require('vm');const c={};vm.createContext(c);
let s=fs.readFileSync('js/data.js','utf8');s=s.replace(/\\/\\/ COMUNI-BEGIN[\\s\\S]*?\\/\\/ COMUNI-END/,'');
vm.runInContext(s+';this.R=CITIES.map(x=>[x[0],x[1],LON[x[0]]||null]);',c);console.log(JSON.stringify(c.R));"""], capture_output=True, text=True, check=True).stdout
base = json.loads(out)
prov = {}
for c in com:
    p = prov.setdefault(c['sigla'], [])
    ll = byIst.get(int(c['codice']))
    if ll: p.append(ll)
def coords(c):
    ll = byIst.get(int(c['codice']))
    if ll: return ll
    cand = byName.get(norm(c['nome']))
    if cand and len(cand) == 1: return cand[0]
    p = prov.get(c['sigla'])
    if p: return (sum(x[0] for x in p) / len(p), sum(x[1] for x in p) / len(p))
    return None
def dist(a, b): return math.hypot(a[0] - b[0], (a[1] - b[1]) * math.cos(math.radians((a[0] + b[0]) / 2)))
train, baseLL = [], {}
for n, g, lon in base:
    cand = byName.get(norm(n))
    if not cand:
        k = [v for key, v in byName.items() if key.startswith(norm(n))]
        cand = k[0] if len(k) == 1 else None
    if cand:
        ll = cand[0] if len(cand) == 1 or lon is None else min(cand, key=lambda q: abs(q[1] - lon))
        train.append((ll, g)); baseLL[n] = ll
def estGeo(ll):
    near = sorted(train, key=lambda t: dist(t[0], ll))[:4]
    w = [1 / (dist(t[0], ll) + 0.02) ** 2 for t in near]
    return sum(t[1] * x for t, x in zip(near, w)) / sum(w)
names = {norm(n) for n, _, _ in base}
cnt = {}
for c in com: cnt[c['nome']] = cnt.get(c['nome'], 0) + 1
rows = []
for c in sorted(com, key=lambda c: c['nome']):
    ll = coords(c)
    if not ll: continue
    nm = c['nome'] if cnt[c['nome']] == 1 else f"{c['nome']} ({c['sigla']})"
    if norm(nm) in names: continue
    # già in gioco con nome breve (Civitanova = Civitanova Marche, Giugliano = Giugliano in Campania)
    if c['nome'] in ("Reggio di Calabria", "Reggio nell'Emilia", 'Bolzano/Bozen', 'Aosta/Aoste'): continue   # già in gioco con il nome breve
    eg = estGeo(ll)
    if any(norm(c['nome']).startswith(norm(n)) and len(norm(n)) >= 5 and ((n in baseLL and dist(baseLL[n], ll) < 0.05) or abs(g - eg) <= 1.5) for n, g, _ in base): continue
    rows.append(f"{nm.replace('|', ' ')}|{round(eg)}|{round(ll[1], 2)}|{c['sigla']}")
pack = ';'.join(rows).replace('\\', '').replace('"', "'")
block = ("// COMUNI-BEGIN (generato da tools/build_comuni.py: tutti i comuni italiani, nome|geo|longitudine|provincia)\n"
         "const COMUNI_PACK = \"" + pack + "\";\n"
         "const CITIES_BASE = CITIES.length;   // le città dei club generati restano quelle dell'elenco principale\n"
         "const PROV = {};                      // provincia di ogni comune\n"
         "COMUNI_PACK.split(';').forEach(r => { const [n, g, l, p] = r.split('|'); if (LON[n] == null || !CITIES.some(c => c[0] === n)) { CITIES.push([n, +g]); LON[n] = +l; } PROV[n] = p; });\n"
         "// COMUNI-END")
if '// COMUNI-BEGIN' in js: js = re.sub(r'// COMUNI-BEGIN[\s\S]*?// COMUNI-END', lambda m: block, js)
else:
    anchor = "/* Club dilettanti reali"
    js = js.replace(anchor, block + "\n\n" + anchor, 1)
open('js/data.js', 'w').write(js)
print(len(com), 'comuni nelle fonti,', len(rows), 'aggiunti,', len(train), 'città di riferimento per geo')
