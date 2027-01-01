# GPverse · Novanta — prepara i ritratti dei bambini (2 e 6 anni, V.0.151.0) per il gioco.
# Uso: python3 tools/build_bimbi.py <cartella con b00.png, b01.png…: anteprima del servizio grafico, due riquadri affiancati>
# Dalla V.0.174.0 anche i grandi: p47.png… con quattro riquadri affiancati (10, 21, 42, 68 anni) diventano img/volti/pNN.webp.
# Ognuno diventa img/volti/bNN.webp (due età in fila, 160 px l'una), con la stessa maglietta trasparente dei grandi. Ordine e colori in F_KIDS (js/volto.js).
import os, re, sys
import numpy as np
from PIL import Image
R = os.path.dirname(os.path.abspath(__file__)); src = open(R + '/build_volti.py', encoding='utf-8').read()
exec(src[:src.index("os.makedirs(R + '/img/volti'")].replace("os.path.abspath(__file__)", "R + '/x'"))   # la stessa «cella» dei ritratti dei grandi

def pulita(q):
    """Il servizio mette fasce di colore ai lati e a volte una riga bianca: si allunga la foto fino ai bordi."""
    a = np.asarray(q.convert('RGB')).copy(); s = a.astype(float).std(axis=0).mean(axis=1); W = a.shape[1]; c = W // 2
    x0 = c
    while x0 > 0 and s[x0] > 3: x0 -= 1
    x1 = c
    while x1 < W - 1 and s[x1] > 3: x1 += 1
    x0 += 3; x1 -= 3; H = a.shape[0]; su = int(H * .7); f = np.median(a[int(H * .02):int(H * .12), x0:x1].reshape(-1, 3), axis=0)
    for y in range(int(H * .13), -1, -1):                            # una riga bianca sopra la testa: si copre con il fondo sotto
        r = a[y, x0:x1].astype(float); z = np.sqrt(((r - f) ** 2).sum(axis=1)) > 45
        if (z & (r.mean(axis=1) > f.mean() + 20)).mean() > .5: a[max(0, y - 2):y + 3] = a[y + 4]
    def lato(x, passo):                                              # sopra le spalle solo fondo (l'orecchio può toccare il bordo), sotto la maglietta; i capelli lunghi sfumano
        c = a[:, x].astype(float); y = np.arange(H); su2 = int(H * .9)
        fondo = np.sqrt(((c - f) ** 2).sum(axis=1)) < 30; fondo[su2:] = False
        maglia = (c.max(axis=1) - c.min(axis=1) < 28) & (c.mean(axis=1) > 120) & ~fondo; maglia[:su] = False
        giu = np.nonzero(maglia)[0]; inizio = giu[0] if len(giu) > 6 else H
        p = np.empty_like(c); q = y[fondo] if fondo.sum() > 9 else y[:1]
        for k in range(3):
            p[:, k] = nd.gaussian_filter1d(np.interp(y, q, c[q, k] if fondo.sum() > 9 else f[k:k + 1]), 12, mode='nearest')
            if inizio < H: p[inizio:, k] = np.interp(y[inizio:], giu, c[giu, k])
        n = (x if passo < 0 else W - 1 - x)
        for d in range(1, n + 1):
            v = max(0, 1 - d / 12) ** 1.5; a[:, x + passo * d] = (c * v + p * (1 - v)).astype('uint8')
    lato(x0, -1); lato(x1 - 1, 1)
    return Image.fromarray(a)

def rifinita(c):
    """Niente resti di maglietta grigia ai lati e un colletto tondo quando la foto finisce sul collo."""
    b = np.asarray(c).copy(); Y, X = np.mgrid[:N, :N]; X = X - N / 2
    for x in range(N):
        if abs(x - N / 2) < 27: continue
        t = np.nonzero(b[int(N * .6):, x, 3] < 140)[0]
        if len(t):
            y = int(N * .6) + t[0]; k = b[y:, x, 3] > 120; b[y:, x][k] = (0, 0, 0, 25)
    collo = b[:, N // 2 - 5:N // 2 + 5, 3].mean(axis=1) > 150; y = int(N * .6) + int(np.argmin(collo[int(N * .6):]))
    sotto = (Y > y - 9 + 9 * np.sqrt(np.clip(1 - (X / 30) ** 2, 0, 1))) & (abs(X) < 34) & (Y > y - 9) & (b[..., 3] > 120); b[sotto] = (0, 0, 0, 25)
    return Image.fromarray(b, 'RGBA')

for f in sorted(x for x in os.listdir(sys.argv[1]) if re.fullmatch(r'[bp]\d\d\.png', x)):
    t = Image.open(f'{sys.argv[1]}/{f}'); g = f[0] == 'p'; k = 4 if g else 2; w = t.width // k; s = Image.new('RGBA', (N * k, N))
    for j in range(k):
        c, ok, y1, y2 = cella(pulita(t.crop((j * w, 0, j * w + w, t.height))), g); s.paste(c if g else rifinita(c), (j * N, 0))
        if not ok or y1 > .14 or y2 < .7: print(f, j, 'da guardare', ok, round(y1, 2), round(y2, 2))
    o = f'{R}/img/volti/{f[:-4]}.webp'; s.save(o, quality=82, method=6, alpha_quality=70); print(o[-8:], os.path.getsize(o))
