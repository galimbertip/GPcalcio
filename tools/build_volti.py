# GPverse · Novanta — prepara i ritratti del servizio grafico per il gioco.
# Uso: python3 tools/build_volti.py <cartella con una sottocartella per persona (tavola.jpg + ritratti.json)>
# Ogni persona diventa img/volti/pNN.webp: quattro età in fila, 160 px l'una. La maglietta grigia diventa un'ombra
# trasparente: il gioco ci disegna sotto la maglia del club, la tuta o la giacca, e le pieghe restano quelle vere.
# Serve: pip install pillow numpy scipy
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
N, COLLO = 160, .79                     # lato della cella; altezza del colletto nella cella
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
# corrette a occhio: il disegno non segue sempre la carnagione chiesta (9 = lineamenti dell'Asia orientale)
OCCHIO = {'p24': 4, 'p25': 4, 'p26': 9, 'p27': 9, 'p28': 6, 'p29': 9, 'p30': 4, 'p31': 6, 'p32': 6, 'p34': 9, 'p43': 9, 'p44': 6}
CARN = ['molto_chiara', 'chiara', 'olivastra', 'ambrata', 'bruna', 'scura', 'molto_scura']

def cella(q, donna):
    """q: un riquadro della tavola (512 px). Testa e colletto finiscono sempre alla stessa altezza."""
    L = q.width; q = q.crop((3, 3, L - 3, L - 3)); a = np.asarray(q.convert('RGB')).astype(np.float32); H, W = a.shape[:2]
    m = nd.gaussian_filter(a, (1.4, 1.4, 0)); freddo = m[..., 2] - m[..., 0]                # pelle: rosso oltre il blu; maglietta: quasi neutra; fondo: blu
    grigio = (freddo > -7) & (freddo < 27); luce = m.mean(axis=2); lati = [np.median(luce[round(H * .5):round(H * .72), z]) for z in (slice(2, 26), slice(W - 26, W - 2))]
    grigio[:, :W // 2] &= luce[:, :W // 2] > lati[0] + 6; grigio[:, W // 2:] &= luce[:, W // 2:] > lati[1] + 6          # la maglietta è più chiara del fondo
    centro = grigio[:, int(W * .45):int(W * .55)].mean(axis=1) > .6; collo = H - 1
    while collo > H * .5 and centro[max(0, collo - 4):collo + 1].any(): collo -= 1
    if collo > H - 6 or collo <= H * .55: collo = round(H * .93)
    grigio[:round(collo - H * .16)] = False
    lab, n = nd.label(nd.binary_opening(grigio, iterations=2)); maglia = np.zeros((H, W), bool)
    for i in range(1, n + 1):
        z = lab == i
        if z[-4:].any() and z.sum() > H * W * .002: maglia |= z
    maglia = nd.binary_closing(np.pad(maglia, 9, mode='edge'), iterations=7)[9:-9, 9:-9]
    maglia = nd.binary_fill_holes(np.pad(maglia, ((0, 1), (0, 0)), constant_values=True))[:-1]
    fondo = np.median(a[round(H * .12):round(H * .3), 4:round(W * .07)].reshape(-1, 3), axis=0)
    testa = np.sqrt(((a - fondo) ** 2).sum(axis=2)) > 46
    righe = testa[:, int(W * .38):int(W * .62)].mean(axis=1) > .25; cima = next((y for y in range(H - 6) if righe[y:y + 6].all()), 10)
    maglia = nd.binary_dilation(maglia, iterations=1)
    lum = nd.gaussian_filter(a.mean(axis=2), 1.5); rif = np.percentile(lum[maglia], 80) if maglia.any() else 200
    alfa = nd.gaussian_filter(maglia.astype(float), 1.1); ombra = np.clip((1 - lum / rif) * 1.5, 0, .75) * 255
    rgb = np.where(maglia[..., None], 0, a); A = 255 * (1 - alfa) + ombra * alfa
    k = (COLLO - .075) * N / (collo - cima); im = Image.fromarray(np.clip(np.dstack([rgb, A]), 0, 255).astype('uint8'), 'RGBA')
    b = np.asarray(im.resize((round(W * k), round(H * k)), Image.LANCZOS)).copy(); y0 = round(COLLO * N - collo * k); x0 = (N - b.shape[1]) // 2
    if y0 < 0: b = b[-y0:]; y0 = 0
    if x0 < 0: b = b[:, -x0:-x0 + N]; x0 = 0
    giu = max(0, N - y0 - b.shape[0])
    if y0:                                                           # sopra la testa solo fondo, anche se i capelli toccano il bordo
        r0 = b[0].astype(float); d = np.sqrt(((r0[:, :3] - fondo) ** 2).sum(axis=1)) < 40
        if d.sum() > 10 and not d.all():
            for c in range(3): r0[:, c] = np.interp(np.arange(len(d)), np.nonzero(d)[0], r0[d, c])
            b[0] = r0.astype('uint8'); alto = r0.astype('uint8')
        else: alto = b[0]
    if giu:                                                          # sotto la foto continua il tessuto, con ombre morbide
        r = b[-4:].astype(float).mean(axis=0); r[:, 3] = np.where(r[:, 3] < 150, np.median(b[-16:-5, :, 3], axis=0), r[:, 3]); lontano = np.abs(np.arange(len(r)) - len(r) / 2) > len(r) * .17; pelo = (r[:, 3] > 200) & lontano & donna & ((r[:, 0] - r[:, 2] > 4) | (r[:, :3].mean(axis=1) < 95)) & (r[:, :3].max(axis=1) > 12)
        base = np.where(r[:, 3] < 150, r[:, 3], 30); r[~pelo] = 0; r[~pelo, 3] = nd.gaussian_filter1d(base, 9, mode='nearest')[~pelo] * .45; sotto = np.repeat(r[None], giu, axis=0); sotto[:, pelo, 3] *= np.linspace(1, 0, giu)[:, None] ** .7; b = np.vstack([b, sotto.astype('uint8')])
    if y0: b = np.vstack([np.repeat(alto[None], y0, axis=0), b])
    b = np.pad(b, ((0, 0), (x0, N - x0 - b.shape[1]), (0, 0)), mode='edge')[:N]
    return Image.fromarray(b, 'RGBA'), bool(maglia.sum() > H * W * .03), cima / H, collo / H

os.makedirs(R + '/img/volti', exist_ok=True); lista = []; tot = 0
for i, d in enumerate(sorted(x for x in os.listdir(sys.argv[1]) if os.path.exists(f'{sys.argv[1]}/{x}/ritratti.json'))):
    m = json.load(open(f'{sys.argv[1]}/{d}/ritratti.json', encoding='utf-8')); s = Image.new('RGBA', (N * 4, N)); tav = Image.open(f'{sys.argv[1]}/{d}/tavola.jpg')
    for j, r in enumerate(m['ritratti']):
        w = tav.width // 2; c, ok, y1, y2 = cella(tav.crop((j % 2 * w, j // 2 * w, j % 2 * w + w, j // 2 * w + w)), m['persona']['sesso'] == 'donna'); s.paste(c, (j * N, 0))
        if not ok or y1 > .12 or y2 < .78: print(d, r['eta'], 'da guardare', round(y1, 2), round(y2, 2))
    f = f'{R}/img/volti/p{i:02d}.webp'; s.save(f, quality=80, method=6, alpha_quality=70); tot += os.path.getsize(f)
    lista.append(('f' if m['persona']['sesso'] == 'donna' else 'm') + str(OCCHIO.get(d, CARN.index(m['persona']['carnagione']))))
print(len(lista), 'persone', tot // 1024, 'KB'); print("const F_ALBUM = '" + ' '.join(lista) + "'.split(' ');")
