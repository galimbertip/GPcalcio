# GPverse · Novanta — prepara i ritratti dei bambini (2 e 6 anni, V.0.151.0) per il gioco.
# Uso: python3 tools/build_bimbi.py <cartella con b00.png, b01.png…: anteprima del servizio grafico, due riquadri affiancati>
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
    def lato(col):                                                   # sopra le spalle solo fondo (l'orecchio può toccare il bordo), sotto la maglietta
        c = col.astype(float); via = np.sqrt(((c - f) ** 2).sum(axis=1)) > 48; via[su:] = False; c[via] = f
        c[:su] = nd.gaussian_filter1d(c[:su], 12, axis=0, mode='nearest'); return c.astype('uint8')[:, None]
    a[:, :x0] = lato(a[:, x0]); a[:, x1:] = lato(a[:, x1 - 1])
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

for f in sorted(x for x in os.listdir(sys.argv[1]) if re.fullmatch(r'b\d\d\.png', x)):
    t = Image.open(f'{sys.argv[1]}/{f}'); w = t.width // 2; s = Image.new('RGBA', (N * 2, N))
    for j in range(2):
        c, ok, y1, y2 = cella(pulita(t.crop((j * w, 0, j * w + w, t.height))), False); s.paste(rifinita(c), (j * N, 0))
        if not ok or y1 > .14 or y2 < .7: print(f, j, 'da guardare', ok, round(y1, 2), round(y2, 2))
    o = f'{R}/img/volti/{f[:-4]}.webp'; s.save(o, quality=82, method=6, alpha_quality=70); print(o[-8:], os.path.getsize(o))
