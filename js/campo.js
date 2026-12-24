/* V.0.88.0 — La partita viva: l'avversario che cambia tattica, il carattere dei giocatori, il meteo che pesa.
   - Le squadre guidate dal computer cambiano durante la gara: al 60' chi perde passa a un modulo più offensivo (e lascia
     spazio), chi vince largo gestisce; al 75' chi vince di un gol si chiude con un difensore in più. Lo dice la cronaca, e
     da allenatore puoi rispondere dalla panchina.
   - Il carattere dei giocatori: i leader suonano la carica nei finali tirati, i nervosi prendono più cartellini, i freddi
     segnano i gol pesanti dell'ultimo quarto d'ora.
   - Il meteo pesa davvero: sotto la pioggia la palla scivola (più errori e gol sporchi), sui campi pesanti e con la neve
     contano i giocatori fisici, con il caldo si cala nel finale. In 2D si vedono pioggia e neve. */

let LM_CTX = null;
function plPers(id) { const h = ((typeof id === 'number' ? id : [...String(id)].reduce((a, c) => a * 31 + c.charCodeAt(0), 7)) * 2654435761 >>> 0) % 100; return h < 8 ? 'leader' : h < 22 ? 'nervoso' : h < 32 ? 'freddo' : ''; }
const PERS_N = { leader: 'un leader', nervoso: 'un tipo nervoso', freddo: 'freddo sotto porta' };

/* ——— il contesto della partita: meteo e stile delle squadre ——— */
{ const _lm = liveMatch; liveMatch = function (sh, sa, neutral, tl) { const M = _lm.apply(this, arguments); const C = LM_CTX; if (!C || tl) return M;
  try { const hc = club(C.h), ac = club(C.a); if (!hc || !ac) return M; M.ctxH = C.h; M.ctxA = C.a; const wx = typeof wxAt === 'function' ? wxAt(hc) : 'sole', fld = typeof clubField === 'function' ? clubField(hc) : 'erba'; M.wx = wx; M.fld = fld;
    const st = [C.h, C.a].map(id => typeof tiOppStyle === 'function' ? tiOppStyle(id) : 'tat'), heavy = (wx === 'forte' || wx === 'neve' || (wx === 'piog' && hc.tier >= 4)) && fld === 'erba';
    const f = [1, 1], both = wx === 'piog' || wx === 'forte' ? 1.06 : wx === 'neve' ? 0.92 : 1; f[0] *= both; f[1] *= both;
    if (heavy) [0, 1].forEach(s => { if (st[s] === 'fis') f[s] *= 1.07; if (st[s] === 'tec') f[s] *= 0.94; });
    M.wxMod = f; M.mod = [M.mod[0] * f[0], M.mod[1] * f[1]];
    const L = { piog: ['🌧️', 'Si gioca sotto la pioggia: palla che scivola, occhio agli errori'], forte: ['⛈️', 'Pioggia battente' + (heavy ? ': campo pesante, si fatica a far girare palla. Qui contano i fisici' : '')], neve: ['❄️', 'Neve sul campo: palla arancione, gioco spezzettato' + (heavy ? ', vince chi ha più gamba' : '')], caldo: ['🔥', 'Caldo pesante: nel finale le gambe si fanno sentire'], neb: ['🌫️', 'Nebbia: dalla tribuna si vede poco'] }[wx];
    if (L) M.wxNote = L; lmPlay(M, 0); } catch (x) { console.error(x); } return M; }; }

/* ——— le tattiche che cambiano e la carica dei leader ——— */
function lmAI(M, s) { return !(M.ti && M.ti.my === s) && !(M.coachSide === s); }   // il lato guidato da te non cambia da solo
function lmGoalsAt(M, k) { const g = [0, 0]; M.ev.forEach(e => { if (e.t === 'gol' && e.k < k) g[e.s]++; }); return g; }
{ const _lp = lmPlay; lmPlay = function (M, from, rr) {
  if (M.tl || M.noAI) return _lp.apply(this, arguments);
  from = from || 0; M.aiN = M.aiN || {};
  // le note già decise restano; quelle successive al punto di ripartenza si ridecidono
  const keep = (M.ev || []).filter(e => e.x && e.k < from), ai = M.aiN; Object.keys(ai).forEach(k => { if (+k >= from) { const a = ai[k]; M.mod[a.s] /= a.f[0]; M.mod[1 - a.s] /= a.f[1]; delete ai[k]; } });
  _lp.call(this, M, from, rr);
  const add = [];
  if (M.wxNote && from === 0) add.push({ k: 0, x: 1, t: 'nota', ic: M.wxNote[0], txt: M.wxNote[1] });
  const check = (k, fn) => { if (from > k || k >= M.len - 5) return; const g = lmGoalsAt(M, k); for (const s of [0, 1]) { if (!lmAI(M, s)) continue; const d = g[s] - g[1 - s], r = fn(s, d); if (r) { ai[k] = { s, f: r.f }; M.mod[s] *= r.f[0]; M.mod[1 - s] *= r.f[1]; add.push({ k, s, x: 1, t: 'tat', ic: r.ic || '🔄', txt: r.txt }); _lp.call(this, M, k, rr); return true; } } };
  check(60, (s, d) => d <= -1 ? { f: [1.22, 1.12], txt: pick(['cambia modulo: dentro una punta, si attacca in quattro', 'passa al 3-4-3, tutti in avanti', 'toglie un mediano e mette un attaccante']) } : d >= 2 ? { f: [0.85, 0.92], ic: '🧊', txt: 'gestisce il vantaggio: palla a terra e ritmi bassi' } : null);
  check(75, (s, d) => d === 1 ? { f: [0.78, 0.88], ic: '🧱', txt: pick(['si chiude: dentro un difensore, difesa a cinque', 'abbassa il baricentro e difende il vantaggio']) } : null);
  check(82, (s, d) => d === -1 || d === 0 ? (M.lead && M.lead[s] ? { f: [1.12, 1.04], ic: '📣', txt: `${M.lead[s]}, il leader, suona la carica` } : null) : null);
  if (M.wx === 'caldo') check(70, () => null);
  M.ev = M.ev.filter(e => !(e.x && e.k >= from)).concat(keep.filter(e => !M.ev.includes(e)), add).sort((a, b) => a.k - b.k); lmScore(M);
}; }

/* ——— il carattere nei nomi: cartellini ai nervosi, gol pesanti ai freddi, i leader ——— */
{ const _ln = lmNames; lmNames = function (LM, from) { const r = _ln.apply(this, arguments); try {
  const M = LM.M; if (!M || M.tl || LM.fx5) return r; const on = (s, k) => LM.T[s].map((q, i) => [i, slotAt(q, k)]).filter(([i, z]) => z && !z.me && z.id != null);
  // i leader in campo (per la carica dell'82')
  if (!M.lead) { M.lead = [0, 1].map(s => { const L = on(s, 80).filter(([i, z]) => plPers(z.id) === 'leader'); return L.length ? (L[0][1].n || '').split(' ').pop() : null; }); }
  if (LM.coach && M.coachSide == null) M.coachSide = LM.mySide;
  // la carica del leader nei finali tirati (nella cronaca; da allenatore, se rigiochi la partita, pesa anche sul risultato)
  if (!M.ev.some(e => e.x && e.k === 82)) { const g = lmGoalsAt(M, 82); [0, 1].forEach(s => { if (M.lead[s] && g[s] <= g[1 - s] && g[1 - s] - g[s] <= 1 && M.len > 85) M.ev.push({ k: 82, s, x: 1, t: 'tat', ic: '📣', txt: `${M.lead[s]}, il leader, suona la carica` }); }); M.ev.sort((a, b) => a.k - b.k); }
  M.ev.forEach(e => { if (e.k < (from || 0) || e.x) return;
    if (e.t === 'fallo' && e.c && !e.why) { const N = on(e.s, e.k).filter(([i, z]) => plPers(z.id) === 'nervoso'); const cur = slotAt(LM.T[e.s][e.p] || {}, e.k);
      if (cur && cur.me) return; if (N.length && R() < 0.3) { e.p = N[0][0]; e.why = 'un tipo nervoso'; } else if (cur && plPers(cur.id) === 'nervoso' && e.c === 'r') e.why = 'un tipo nervoso'; }
    if (e.t === 'gol' && e.k >= 75 && !e.why) { const cur = slotAt(LM.T[e.s][e.p] || {}, e.k); if (!cur || cur.me) return; const g = lmGoalsAt(M, e.k); if (Math.abs(g[0] - g[1]) > 1) return;
      const F = on(e.s, e.k).filter(([i, z]) => plPers(z.id) === 'freddo' && z.r !== 'P' && i !== e.as); if (plPers(cur.id) === 'freddo') e.why = 'freddo sotto porta'; else if (F.length && R() < 0.35) { e.p = F[0][0]; e.why = 'freddo sotto porta'; } } });
  } catch (x) { console.error(x); } return r; }; }

/* ——— pioggia e neve sul campo 2D ——— */
if (typeof lmPitch === 'function') { const _pp = lmPitch; lmPitch = function (ctx, LM) { const r = _pp.apply(this, arguments); try { const wx = LM && LM.M && LM.M.wx; if (!wx || !/piog|forte|neve/.test(wx)) return r;
  const n = wx === 'forte' ? 140 : wx === 'neve' ? 110 : 70, t = (typeof performance !== 'undefined' ? performance.now() : 0) / 1000; ctx.save(); ctx.globalAlpha = wx === 'neve' ? 0.8 : 0.35; ctx.strokeStyle = '#cfe3ff'; ctx.fillStyle = '#ffffff'; ctx.lineWidth = 1.4;
  for (let i = 0; i < n; i++) { const sx = (i * 97.13 % 1) * L2W, sp = wx === 'neve' ? 40 : 520, y = ((i * 53.7 + t * sp) % L2H), x = (sx + (wx === 'neve' ? Math.sin(t + i) * 12 : -y * 0.18)) % L2W;
    if (wx === 'neve') { ctx.beginPath(); ctx.arc(x < 0 ? x + L2W : x, y, 2.2, 0, Math.PI * 2); ctx.fill(); } else { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 16); ctx.stroke(); } }
  ctx.restore(); } catch (x) { } return r; }; }
