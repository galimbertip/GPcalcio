/* GPverse · Novanta — la somiglianza (V.0.173.0): il volto di chi ti sta intorno viene dal suo paese e dalla sua famiglia, in tutte le modalità.
   Prima amici e amori nascevano tutti con un volto «italiano», e tutta la famiglia aveva la tua stessa carnagione.
   - VO_MIX: i paesi in cui la gente è davvero mista; pesi per carnagione (0 chiarissima … 6 scurissima, 9 = Asia orientale). Brasile dal censimento 2022
     (circa 45% «parda», 43% «branca», 10% «preta»), Stati Uniti dal censimento 2020; gli altri sono stime larghe, non dati ufficiali. Gli altri paesi usano F_TONE (js/volto.js).
   - I genitori vengono ognuno dal suo paese, ma insieme devono poter avere te; i fratelli stanno vicino a te, i figli fra i due genitori.
   Sola interfaccia: le prove senza schermo non la caricano. */
'use strict';
const VO_MIX = {
  BRA: [5, 19, 20, 19, 20, 6, 11], COL: [3, 14, 20, 25, 23, 6, 9], VEN: [3, 16, 22, 25, 22, 5, 7], ECU: [1, 7, 17, 30, 32, 6, 7], PAN: [1, 9, 18, 26, 26, 8, 12], CRC: [4, 20, 26, 26, 16, 3, 5], HON: [1, 8, 20, 32, 31, 4, 4],
  MEX: [2, 10, 21, 32, 31, 3, 1], PER: [1, 8, 18, 32, 34, 4, 3], BOL: [1, 5, 13, 34, 42, 4, 1], PAR: [3, 15, 27, 31, 21, 2, 1], USA: [22, 28, 12, 9, 8, 5, 10, 6], CAN: [26, 32, 12, 9, 6, 2, 4, 9],
  FRA: [20, 31, 20, 12, 6, 3, 8], ENG: [32, 35, 11, 7, 7, 3, 5], NED: [34, 34, 10, 8, 6, 3, 5], BEL: [28, 35, 15, 10, 5, 2, 5], POR: [6, 30, 33, 20, 5, 2, 4]
};
const voMisto = n => !!VO_MIX[n] || ['af', 'nf', 'sa', 'eo'].some(k => F_TONE[k][2].includes(n));
/** la carnagione di una persona di quel paese: sempre la stessa per lo stesso nome */
function voTone(naz, seed) {
  const r = fRng(fHash('mix|' + seed)), w = VO_MIX[naz]; if (!w) return naz === 'ITA' ? clamp(fTone('ITA', fRng(fHash(seed))), 0, 9) : clamp(fTone(naz, r), 0, 9);
  r(); let x = r() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) { x -= w[i]; if (x < 0) return i === 7 ? 9 : i; } return 2;
}
/** nome e cognome di un altro paese: la famiglia viene da lì (Pablo López in Brasile); se il cognome c'è anche qui, è di qui */
const VO_NOMI = {};
function voNome(o, n) {
  const k = n + '|' + o.n + '|' + o.c + '|' + o.g; if (VO_NOMI[k]) return VO_NOMI[k]; const g = o.g === 'f' ? 'f' : 'm', ha = (z, x) => (orCogn(z) || []).includes(x);
  const due = z => ha(z, o.c) && [false, true].some(v => (orNomi(z, g, v) || []).includes(o.n));
  if (ha(n, o.c)) return (VO_NOMI[k] = voMisto(n) && n !== 'FRA' ? n : ['af', 'nf'].flatMap(t => F_TONE[t][2]).find(due) || n);   // Moussa Diallo a Parigi: il cognome è anche francese, la famiglia viene dal Mali
  const L = ['ITA'].concat(Object.keys(FXN)).filter(z => z !== n && ha(z, o.c));
  return (VO_NOMI[k] = L.find(z => [false, true].some(v => (orNomi(z, g, v) || []).includes(o.n))) || (L.includes('ITA') ? 'ITA' : L[0]) || n);
}
/** da dove viene: il suo paese se scritto, il luogo di nascita, altrimenti dove sei cresciuto */
function voPaese(o) {
  const p = S.player || {}, casa = p.casaN || 'ITA'; let n = o.naz || (o.lu ? o.lu.split('|')[1] || 'ITA' : '') || (o.c ? casa : typeof pnNatOf === 'function' ? pnNatOf(o.n, o.g) : casa);
  if (o.naz2) n = o.naz2;   // nato qui, ma la famiglia viene da un altro paese (js/radici.js)
  return o.c ? voNome(o, n) : n;
}
/** la carnagione dei genitori e dei fratelli, decisa insieme: { id: tono } */
function voFam() {
  const p = S.player, f = S.vita && S.vita.fam, io = fTone0(), R0 = {}; if (!f || io == null) return R0;
  const mia = p.naz || 'ITA', N = f.gen.map(g => g.naz || mia), misti = N.some(n => n !== mia) || voMisto(mia), h = o => fHash('fam|' + o.n + o.c + o.id);
  if (!misti) return R0;
  const tira = (g, n, ok, male) => { let b = null, bm = 99; for (let k = 0; k < 14; k++) { const t = voTone(n, 'fam' + k + g.n + g.c + g.id); if (ok(t)) return t; if (male(t) < bm) { bm = male(t); b = t; } } return b; };
  if (io === 9) f.gen.forEach((g, i) => { R0[g.id] = F_TONE.eo[2].includes(N[i]) || (!i && !N.some(n => F_TONE.eo[2].includes(n))) ? 9 : tira(g, N[i], () => true, () => 0); });
  else {
    // prima chi viene dal paese meno vario, poi l'altro: la media dei due deve stare vicino a te
    const G = f.gen.map((g, i) => [g, N[i]]).sort((a, b) => (voMisto(a[1]) ? 1 : 0) - (voMisto(b[1]) ? 1 : 0)), a = G[0]; if (a) R0[a[0].id] = tira(a[0], a[1], t => t < 9 && Math.abs(t - io) <= 2, t => t === 9 ? 50 : Math.abs(t - io));
    if (G[1]) { const t1 = R0[a[0].id]; R0[G[1][0].id] = tira(G[1][0], G[1][1], t => t < 9 && Math.abs((t + t1) / 2 - io) <= 1, t => t === 9 ? 50 : Math.abs((t + t1) / 2 - io)); }
  }
  f.fr.forEach(o => { R0[o.id] = io === 9 ? 9 : clamp(io + [0, 0, -1, 1, 1][h(o) % 5], 0, 6); });
  return R0;
}
/** un figlio sta fra i due genitori; se è adottato viene dal suo paese */
function voFiglio(o) {
  const v = S.vita, io = fTone0(), f = (v.figli || []).find(z => z.n === o.n && z.b === o.b) || o; if (io == null) return null; if (f.ad) return voTone(voPaese(f), 'f' + f.n + f.b);
  const q = [v.partner].concat(v.ex || []).find(z => z && z.n === f.con); if (!q) return io;
  const t = +F_ALBUM[fWho(pnLoveFace(q, 30))][1], h = fHash('figlio|' + f.n + f.b); if (io === 9 || t === 9) return io === t || h % 2 ? 9 : 3;
  const m = (io + t) / 2; return m % 1 ? Math.floor(m) + h % 2 : m;
}
{ const _fp = faceOfPerson; faceOfPerson = function (o, rel) {
  const r = _fp.apply(this, arguments); try {
    voMigra(); const f = S.vita && S.vita.fam;
    if (rel === 'figlio' && o.id == null) r.tone = voFiglio(o);
    else if (f && o.id != null && (f.gen.some(z => z.id === o.id) || f.fr.some(z => z.id === o.id && z.n === o.n))) { const t = voFam()[o.id]; if (t != null) r.tone = t; }
    else if (!rel) r.tone = voTone(voPaese(o), r.seed);
  } catch (e) { if (typeof gpErr === 'function') gpErr(401, e, false); }
  return r; }; }
// partite già iniziate: nei paesi misti amici e parenti con un volto che non torna ne ricevono un altro; chi ami, gli ex e i figli restano com'erano
function voMigra() {
  if (!S || !S.player || S.migVolto || !S.vita || !S.vita.fam) return; S.migVolto = 1; const p = S.player, m = S.volti, B = S.voltiB || {}; if (!m) return;
  const me = faceOfMe().seed, via = x => { const j = m[x.seed]; if (j != null && x.seed !== me && x.tone != null && fTd(+F_ALBUM[j][1], x.tone) > 1) { delete m[x.seed]; delete B[x.seed]; } };
  if (voMisto(p.casaN || 'ITA') || voMisto(p.naz || 'ITA')) { const f = S.vita.fam, am = [S.vita.partner].concat(S.vita.ex || []).filter(Boolean).map(z => z.n);
    f.gen.concat(f.fr).forEach(o => via(faceOfPerson(o, o.r))); (S.vita.amici || []).filter(o => !am.includes(o.n) && voMisto(voPaese(o))).forEach(o => via(faceOfPerson(o)));
    if (typeof gmSync === 'function') gmSync(); }
}
