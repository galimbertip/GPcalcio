/* GPverse · Novanta — cripta i dati personali del protagonista in un salvataggio esportato, per poterlo tenere nel repo (pubblico).
   Cifrati (AES-256-GCM, chiave da scrypt): nome, cognome, soprannome, data e luogo di nascita, città e posizione. Al loro posto
   restano valori finti, così il file si apre lo stesso nel gioco. La chiave NON va mai messa nel repo.
   Uso: node tools/cripta_salvataggio.js cripta   salvataggio.json criptato.json file-con-la-chiave
        node tools/cripta_salvataggio.js decripta criptato.json salvataggio.json file-con-la-chiave */
const fs = require('fs'), cr = require('crypto');
const [, , op, src, dst, kf] = process.argv;
if (!kf || !['cripta', 'decripta'].includes(op)) { console.error('uso: cripta|decripta origine destinazione file-chiave'); process.exit(1); }
const FINTI = { nome: 'Nome', cognome: 'Riservato', sopr: '', nascita: '2020-01-01', luogo: 'Roma', citta: 'Roma', geo: 58, lon: 12.5 };
const pass = fs.readFileSync(kf, 'utf8').trim(), d = JSON.parse(fs.readFileSync(src, 'utf8')), p = d.player;
if (pass.length < 16) { console.error('chiave troppo corta (almeno 16 caratteri)'); process.exit(1); }
if (op === 'cripta') {
  if (d._cripto) { console.error('già criptato'); process.exit(1); }
  const veri = {}; for (const k in FINTI) if (k in p) { veri[k] = p[k]; p[k] = FINTI[k]; }
  const salt = cr.randomBytes(16), iv = cr.randomBytes(12), c = cr.createCipheriv('aes-256-gcm', cr.scryptSync(pass, salt, 32), iv);
  const testo = Buffer.concat([c.update(JSON.stringify(veri).padEnd(512), 'utf8'), c.final()]);
  d._cripto = { alg: 'aes-256-gcm+scrypt', salt: salt.toString('base64'), iv: iv.toString('base64'), tag: c.getAuthTag().toString('base64'), dati: testo.toString('base64') };
} else {
  const x = d._cripto, b = k => Buffer.from(x[k], 'base64'), c = cr.createDecipheriv('aes-256-gcm', cr.scryptSync(pass, b('salt'), 32), b('iv'));
  c.setAuthTag(b('tag')); Object.assign(p, JSON.parse(Buffer.concat([c.update(b('dati')), c.final()]).toString('utf8'))); delete d._cripto;
}
fs.writeFileSync(dst, JSON.stringify(d)); console.log(op + ': fatto → ' + dst);
