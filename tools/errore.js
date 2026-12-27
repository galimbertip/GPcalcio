/* GPverse · Novanta — legge un codice di errore: node tools/errore.js NV-0.139.1-401-32.386 */
const { execSync } = require('child_process'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), m = /^([A-Z]+)-(\d+\.\d+\.\d+)-(\d{3})(?:-(\d+)\.(\d+))?$/.exec((process.argv[2] || '').trim());
if (!m) { console.log('Codice non valido. Esempio: NV-0.139.1-401-32.386'); process.exit(1); }
const [, app, v, n, f, r] = m, t = fs.readFileSync(R + '/js/errori.js', 'utf8'), d = new RegExp('\\b' + n + ": '((?:\\\\.|[^'])*)'").exec(t);
console.log(`app ${app} · versione V.${v} · ${n} ${d ? d[1].replace(/\\'/g, "'") : 'sconosciuto'}`);
if (f) {
  const g = a => execSync('git ' + a, { cwd: R, maxBuffer: 1e8 }).toString();
  // l'ultimo commit che ha quella versione
  const c = g('log --all --format=%h').split('\n').filter(Boolean).find(h => g(`show ${h}:js/engine.js`).includes(`version: 'V.${v}'`));
  if (!c) { console.log('versione non trovata in git (serve git fetch?)'); process.exit(1); }
  const s = [...g(`show ${c}:index.html`).matchAll(/<script src="([^"?]+)/g)].map(x => x[1]), file = s[f - 1];
  if (!file) { console.log('file fuori elenco (versione in un solo file o estensione del browser), riga ' + r); process.exit(0); }
  const L = g(`show ${c}:${file}`).split('\n'); console.log(`${file}:${r} (commit ${c})`);
  for (let i = Math.max(1, r - 3); i <= Math.min(L.length, +r + 2); i++) console.log((i == r ? '> ' : '  ') + i + ' ' + L[i - 1].slice(0, 400));
}
