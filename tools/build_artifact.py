# GPverse · Novanta — costruisce un unico file HTML autosufficiente (CSS, font e JS dentro) in dist/novanta.html.
# Uso: python3 tools/build_artifact.py
import re, base64, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..') + '/'
h = open(R + 'index.html', encoding='utf-8').read()
css = open(R + 'css/style.css', encoding='utf-8').read()
css = re.sub(r'url\("fonts/([\w-]+\.woff2)"\)', lambda m: 'url("data:font/woff2;base64,' + base64.b64encode(open(R + 'css/fonts/' + m.group(1), 'rb').read()).decode() + '")', css)
css = re.sub(r'url\("\.\./(img/[\w-]+)\.webp"\)', lambda m: 'url("data:image/webp;base64,' + base64.b64encode(open(R + m.group(1) + '.webp', 'rb').read()).decode() + '")', css)
h = h.replace('<link rel="stylesheet" href="css/style.css">', '<style>' + css + '</style>')
volti = ','.join('%s:"data:image/webp;base64,%s"' % (f[:-5], base64.b64encode(open(R + 'img/volti/' + f, 'rb').read()).decode()) for f in sorted(os.listdir(R + 'img/volti')))   # i ritratti (js/volto.js)
h = h.replace('<script src="js/', '<script>const FACE_DATA={' + volti + '};</script>\n<script src="js/', 1)
h = re.sub(r'<script src="(js/[\w]+\.js)"></script>', lambda m: '<script>' + open(R + m.group(1), encoding='utf-8').read().replace('</script', '<\\/script') + '</script>', h)
os.makedirs(R + 'dist', exist_ok=True)
open(R + 'dist/novanta.html', 'w', encoding='utf-8').write(h)
print(len(h), 'byte -> dist/novanta.html')
