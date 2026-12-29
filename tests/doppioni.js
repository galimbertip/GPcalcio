/* GPverse · Novanta — nessuna funzione dichiarata due volte: la seconda copre la prima in silenzio (V.0.154.0). Uso: node tests/doppioni.js */
const fs = require('fs'), D = require('path').join(__dirname, '..', 'js') + '/', SI = ['lmBallAt', 'lmClock', 'lmDraw'], su = {};   // la partita ridisegnata (match2dr.js) copre apposta quella vecchia
fs.readdirSync(D).filter(f => f.endsWith('.js')).forEach(f => fs.readFileSync(D + f, 'utf8').split('\n').forEach((r, i) => { const m = r.match(/^(?:async )?function ([\w$]+)/); if (m) (su[m[1]] = su[m[1]] || []).push(f + ':' + (i + 1)); }));
const no = Object.entries(su).filter(([k, l]) => l.length > 1 && !SI.includes(k));
console.log('doppioni ' + no.length + (no.length ? '\n' + no.map(([k, l]) => k + ' → ' + l.join(', ')).join('\n') : '')); process.exitCode = no.length ? 1 : 0;
