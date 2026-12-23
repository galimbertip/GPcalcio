/* V.0.81.0 — Gli schemi sui calci d'angolo disegnati nella partita 2D.
   - Ogni angolo si batte con uno schema: primo palo con la spizzata, secondo palo, sul dischetto a rimorchio, corto e cross.
     La tua squadra usa quello scelto nella pagina Tattica (o nelle istruzioni del CT); gli avversari quello che viene dal
     loro modo di giocare (i fisici in area, i tecnici corto o a rimorchio, «variare» cambia ogni volta).
   - Prima della battuta lo schema si vede sul campo: la traiettoria del pallone, i movimenti di chi va a colpire e il nome.
     Il gol da palla inattiva arriva proprio da lì: di testa sul primo o sul secondo palo, di piatto dal dischetto.
   - Nella pagina Tattica, sui calci piazzati, il disegno dello schema scelto. */

const SCH_K = ['pri', 'sec', 'dis', 'cor'];
// i percorsi per un angolo dall'alto (y = 0.5) verso la porta di destra; dal basso si specchiano
const SCH_P = {
  pri: { wp: [[100, 29]], dt: [2.2], run: [[[93, 25], [100, 29.5]], [[92, 40], [99, 35]]] },
  sec: { wp: [[99, 40.5]], dt: [2.7], run: [[[91, 30], [99.5, 40]], [[94, 45], [100.5, 38]]] },
  dis: { wp: [[99.5, 27], [88, 34]], dt: [2.0, 1.1], run: [[[83, 29], [88, 34]], [[95, 23], [99.5, 27]]] },
  cor: { wp: [[99, 7], [95, 36]], dt: [1.4, 2.4], run: [[[96, 14], [99, 7]], [[89, 31], [95, 36]]] }
};
function lmSchPath(sch, cy, rng) { const P = SCH_P[sch]; if (!P) return null; const my = y => cy > 34 ? 68 - y : y, j = () => (rng() - 0.5) * 1.6;
  return { wp: P.wp.map(([x, y]) => [x + j(), my(y) + j()]), dt: P.dt.slice(), run: P.run.map(r => r.map(([x, y]) => [x, my(y)])) }; }
function lmSchOf(LM, s, rng) {
  const T = LM.M && LM.M.ti; let k = null;
  if (T && s === T.my && T.sch) k = T.sch; else if (T && s !== T.my && T.osch) k = T.osch;
  if (!k) { const cid = s ? LM.a : LM.h, st = typeof cid === 'number' && typeof tiOppStyle === 'function' ? tiOppStyle(cid) : null;
    k = st === 'fis' ? (rng() < 0.5 ? 'pri' : 'sec') : st === 'tec' ? (rng() < 0.5 ? 'cor' : 'dis') : 'mis'; }
  if (k === 'mis' || !SCH_P[k]) k = SCH_K[Math.floor(rng() * SCH_K.length)];
  return k;
}
function schName(k) { const o = typeof tiOpt === 'function' ? tiOpt('ang', k) : null; return o ? o.n : k; }
// lo schema della tua squadra e quello dell'avversario nella partita
if (typeof tiMatchMods === 'function') { const _tm = tiMatchMods; tiMatchMods = function (t, oppId) { const r = _tm.apply(this, arguments); try { r.sch = tiOf(t).ang; } catch (x) { } return r; }; }

/* ——— il disegno sul campo, prima della battuta ——— */
function lmSchDraw(ctx, LM, t, B) {
  const a = B.a; if (!a || a.f !== 'ang' || !a.sch || !a.wp) return; const dt = t - a.t, al = clamp(Math.min(dt * 3, 1), 0, 1) * 0.95;
  ctx.save(); ctx.globalAlpha = al; ctx.lineCap = 'round';
  const arrow = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash([10, 8]); ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(l2x(x), l2y(y)) : ctx.moveTo(l2x(x), l2y(y))); ctx.stroke(); ctx.setLineDash([]);
    const [x1, y1] = pts[pts.length - 2], [x2, y2] = pts[pts.length - 1], an = Math.atan2(l2y(y2) - l2y(y1), l2x(x2) - l2x(x1)); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(l2x(x2), l2y(y2));
    ctx.lineTo(l2x(x2) - 14 * Math.cos(an - 0.45), l2y(y2) - 14 * Math.sin(an - 0.45)); ctx.lineTo(l2x(x2) - 14 * Math.cos(an + 0.45), l2y(y2) - 14 * Math.sin(an + 0.45)); ctx.closePath(); ctx.fill(); };
  arrow([[a.x, a.y]].concat(a.wp), '#ffd43b', 4);
  (a.run || []).forEach(r => arrow(r, 'rgba(255,255,255,.85)', 3));
  const tx = a.wp[0][0], ty = a.wp[a.wp.length - 1][1]; ctx.beginPath(); ctx.arc(l2x(a.wp[a.wp.length - 1][0]), l2y(ty), 16, 0, Math.PI * 2); ctx.strokeStyle = '#ffd43b'; ctx.lineWidth = 3; ctx.stroke();
  const cl = lmClub(a.s ? LM.a : LM.h, LM), txt = 'Schema · ' + schName(a.sch); ctx.font = '700 17px system-ui, sans-serif'; const w = ctx.measureText(txt).width + 26, bx0 = clamp(l2x(tx) - w / 2, 8, L2W - w - 8), by0 = a.y < 34 ? l2y(50) : l2y(14);
  ctx.fillStyle = 'rgba(10,12,18,.82)'; lmRound(ctx, bx0, by0, w, 34, 10); ctx.fill(); ctx.fillStyle = '#ffd43b'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, bx0 + w / 2, by0 + 17);
  ctx.font = '600 12px system-ui, sans-serif'; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillText(cl.name, bx0 + w / 2, by0 + 46);
  ctx.restore();
}
if (typeof lmBanner === 'function') { const _lb = lmBanner; lmBanner = function (ctx, LM, t, B) { try { lmSchDraw(ctx, LM, t, B); } catch (x) { } return _lb.apply(this, arguments); }; }

/* ——— nella pagina Tattica: il disegno dello schema scelto ——— */
function schSvg(k) { const P = SCH_P[k]; if (!P) return '<p class="mute" style="font-size:.84rem">«Variare»: ogni angolo uno schema diverso, così gli avversari non si preparano.</p>';
  const X = x => (x - 76) * 9, Y = y => y * 4.2, pl = pts => pts.map(([x, y]) => X(x).toFixed(0) + ',' + Y(y).toFixed(0)).join(' ');
  const arr = (pts, c, w) => `<polyline points="${pl(pts)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="7 5" marker-end="url(#ah${c === '#ffd43b' ? 'y' : 'w'})"/>`;
  return `<svg viewBox="0 0 270 290" style="max-width:300px;width:100%;background:#2f7a3b;border-radius:10px;margin-top:8px">
    <defs><marker id="ahy" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#ffd43b"/></marker><marker id="ahw" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#fff"/></marker></defs>
    <g stroke="rgba(255,255,255,.75)" stroke-width="2" fill="none"><rect x="${X(88.5)}" y="${Y(13.84)}" width="${X(105) - X(88.5)}" height="${Y(54.16) - Y(13.84)}"/><rect x="${X(99.5)}" y="${Y(24.84)}" width="${X(105) - X(99.5)}" height="${Y(43.16) - Y(24.84)}"/><line x1="${X(105)}" y1="0" x2="${X(105)}" y2="290"/></g>
    <rect x="${X(105)}" y="${Y(30.34)}" width="6" height="${Y(37.66) - Y(30.34)}" fill="#fff"/><circle cx="${X(94)}" cy="${Y(34)}" r="2.5" fill="#fff"/>
    ${arr([[104.5, 0.5]].concat(P.wp), '#ffd43b', 3)}${P.run.map(r => arr(r, '#fff', 2)).join('')}<circle cx="${X(P.wp[P.wp.length - 1][0])}" cy="${Y(P.wp[P.wp.length - 1][1])}" r="9" fill="none" stroke="#ffd43b" stroke-width="2"/>
    <text x="8" y="282" fill="#fff" font-size="12" font-family="system-ui">giallo: il pallone · bianco: chi va a colpire</text></svg>`; }
if (typeof tiHTML === 'function') { const _th = tiHTML; tiHTML = function (t) { let h = _th.apply(this, arguments); try { if (TIV.g !== 'sp') return h; const k = tiOf(t).ang; h += `<div class="card" style="grid-column:1/-1"><h3>Lo schema sugli angoli: ${esc(schName(k))}</h3><p class="mute" style="font-size:.84rem;margin-top:0">Così si batte ogni nostro angolo; in partita lo vedi disegnato sul campo prima della battuta.</p>${schSvg(k)}</div>`; } catch (x) { console.error(x); } return h; }; }

/* ——— chi va a colpire si muove davvero sullo schema ——— */
if (typeof lmMove === 'function') { const _mv = lmMove; lmMove = function (LM, t, B) { const P = _mv.apply(this, arguments); try {
  const a = B && B.a; if (!a || !a.run || a.t0 == null || t - a.t0 > 11) return P; const s = a.s, L = P[s]; if (!L) return P; const used = new Set();
  a.run.forEach(r => { let bi = -1, bd = 1e9; L.forEach((p, i) => { if (used.has(i) || LM.T[s][i].r === 'P') return; const d = Math.hypot(p.x - r[0][0], p.y - r[0][1]); if (d < bd) { bd = d; bi = i; } }); if (bi < 0) return; used.add(bi);
    const u = clamp((t - a.t0 - 2.5) / 4.5, 0, 1), e = u * u * (3 - 2 * u), x = r[0][0] + (r[1][0] - r[0][0]) * e, y = r[0][1] + (r[1][1] - r[0][1]) * e, w = clamp((t - a.t0) / 2, 0, 1);
    L[bi] = Object.assign({}, L[bi], { x: L[bi].x + (x - L[bi].x) * w, y: L[bi].y + (y - L[bi].y) * w, v: 2 }); });
  } catch (x) { } return P; }; }
