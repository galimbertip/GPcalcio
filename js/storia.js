/* GPverse · Novanta — la vostra storia, e gli studi che finiscono (V.0.168.0), in tutte le modalità.
   stStoria(o): la storia con qualcuno parte da quando vi siete conosciuti davvero (compagni di classe, amici, insieme), in ordine e con date solari.
   stStudi(o, eta): chi studia si laurea (o cerca lavoro) e poi lavora; o.fs = età in cui finisce. Vale per chi ami, amici ed ex. */
'use strict';
const ST_FINE = /finita|lasciati|Meglio amici|Ti ha tradito/;
function stQ(h, e) { return /infanzia|elementari/.test(h) && e >= 13 ? 'da bambini' : /superiori|compagn. di classe/.test(h) && e >= 20 ? 'a scuola' : /università/.test(h) && e >= 28 ? 'all\'università' : /cugin/.test(h) ? 'da sempre' : null; }
function stStoria(o, am) {   // am = l'amico che era (o che è)
  if (!o || !o.tp) return; const a = am || o.am0, now = bondNow(), seen = new Set(), at = x => x.s * 52 + (x.w == null ? 26 : x.w), isCon = x => x.k === 'con' || /^Vi siete conosciut/.test(x.t);
  let L = (a && a.tp && a !== o ? a.tp : []).concat(o.tp), k0 = L[0] && L[0].s != null ? at(L[0]) : now;
  L = L.map((x, i) => { if (x.s != null) k0 = at(x); return [x, k0, i]; }).sort((p, q) => p[1] - q[1] || p[2] - q[2]);
  const con = L.filter(z => isCon(z[0])), c0 = con[0]; let T = con.length || a && a.b != null ? { s: 0, w: 0, t: 'Vi siete conosciuti', k: 'con' } : null;
  if (T) { const b = Math.min(c0 && c0[0].s != null ? c0[1] : Infinity, a && a.b != null ? a.b : Infinity, ...L.filter(z => z[0].s != null && !isCon(z[0])).map(z => z[1])); /* V.0.175.0: mai dopo il primo ricordo insieme */ if (b < Infinity) { T.s = Math.floor(b / 52); T.w = b % 52; } else T = c0[0];
    if (c0) T.t = c0[0].t; if (a && a.how) { T.t = 'Vi siete conosciuti: ' + vaHowG(a.how, a.g || o.g); const q = a.b != null && stQ(a.how, ageNow() - Math.floor((now - a.b) / 52)); if (q) T.q = q; } }
  const out = T ? [T] : []; let ins = null, rit = -99;
  for (const [x, t] of L) {
    if (isCon(x)) continue; const k = x.k ? String(x.k).replace(/^ins2$/, 'ins') : x.t, id = k + '|' + x.s + '|' + x.w; if (seen.has(id)) continue; seen.add(id);
    if (/^fin\d/.test(k) && L.some(z => z[0] !== x && !/^fin\d/.test(z[0].k || '') && ST_FINE.test(z[0].t) && Math.abs(z[1] - t) < 9)) continue;   // è già scritto come è finita
    if (k === 'rit') rit = t;
    if (k === 'ins') { if (ins != null) { if (t - rit < 9 || t - ins < 2) continue; out.push(Object.assign({}, x, { k: 'ins2', t: 'Di nuovo insieme' })); ins = t; continue; } ins = t; }
    out.push(x);
  }
  while (out.length > 20) { const i = out.findIndex((x, j) => j && !x.k); if (i < 0) break; out.splice(i, 1); }
  o.tp.splice(0, o.tp.length, ...out);
}
/* ---------- gli studi ---------- */
const ST_ST = /^student/;
function stMest(g, e, h) { const l = (g === 'm' ? VA_JOB : VA_JOB_F).concat(g === 'm' ? VITA_JOBS_M : VITA_JOBS).filter(j => !/student/.test(j) && (e >= 25 || !PG_LAU.test(j))), q = e >= 25 ? l.filter(j => PG_LAU.test(j)) : l; return q[h % q.length]; }
function stStudi(o, e, parla) {
  if (!o || !(e >= 19) || e >= 67 || !ST_ST.test(o.job || '')) return; const g = o.g === 'm' ? 'm' : 'f', h = affH(o.n + (o.c || '') + g);
  if (o.fs == null) { o.fs = [19, 19, 22, 22, 23, 23, 25, 19, 22, 25][h % 10]; if (/universit/.test(o.job)) o.fs = Math.max(22, o.fs, Math.min(26, e + 1)); }   // chi conosci già all'università ha almeno un anno davanti
  if (e < o.fs) { o.job = g === 'f' ? 'studentessa universitaria' : 'studente universitario'; return; }
  const lau = o.fs >= 22, ora = e === o.fs; o.job = stMest(g, e, h);
  if (!parla || !ora) return; affTp(o, lau ? (g === 'f' ? 'Si è laureata' : 'Si è laureato') : 'Il primo lavoro', 'lau');
  addMsg(o.n, lau ? 'È fatta: laurea!' : 'Il primo lavoro', lau ? `${o.n} esce dall'aula con la corona d'alloro di traverso: «Finito. Adesso tocca lavorare davvero.» Comincia subito: ${o.job}.` : `Finita la scuola, ${o.n} ha deciso di non andare avanti con gli studi: «Voglio guadagnarmi le mie cose.» Ha trovato lavoro: ${o.job}.`);
}
function stSync() {
  const v = S && S.vita; if (!v || !v.figli) return; const pa = v.partner, c = v.cotta;
  if (pa) { stStudi(pa, pgEta('pa', pa), 1); stStoria(pa); } if (c) stStoria(c);
  (v.amici || []).forEach(a => { stStudi(a, affAge(a)); if (a.tp && a.tp.length) stStoria(a, a); });
  (v.ex || []).forEach(x => { if (x.fine != null && x.eta != null) stStudi(x, lgAge(x)); if (x.tp && x.tp.length) stStoria(x); });
}
// vi rimettete insieme: resta scritto anche quando vi eravate lasciati
{ const _ls = lgSync; lgSync = function () {
  const v = S.vita, pa = v && v.partner, x = pa && !pa.fq && (v.ex || []).find(z => z.n === pa.n), r = _ls.apply(this, arguments);
  if (x && x.fine && !v.ex.includes(x) && pa.tp && !pa.tp.some(z => ST_FINE.test(z.t) && Math.abs(z.s * 52 + (z.w || 0) - x.fine) < 9)) { pa.tp.push({ s: Math.floor(x.fine / 52), w: x.fine % 52, t: 'Vi siete lasciati', k: 'fin' + x.fine }); stStoria(pa); }
  return r; }; }
if (typeof vitaWeek === 'function') { const _vw = vitaWeek; vitaWeek = function () { const r = _vw.apply(this, arguments); try { stSync(); } catch (e) { console.error(e); } return r; }; }
if (typeof resolveEvent === 'function') { const _re = resolveEvent; resolveEvent = function () { const r = _re.apply(this, arguments); try { stSync(); } catch (e) { console.error(e); } return r; }; }
