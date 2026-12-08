/* GP Calcio — partita 2D, movimento fluido e grafica nuova (V.0.21.0)
   Il racconto della partita (azioni, passaggi, tiri, gol: lmBall in match2d.js) resta lo stesso: cambia come si vede.
   - I giocatori corrono davvero: ognuno ha una posizione che insegue il suo posto con una velocità massima
     (niente salti quando cambia il possesso); la squadra passa con gradualità dalla forma d'attacco a quella difensiva
     e scivola verso il lato della palla. Chi riceve va incontro al pallone, il più vicino degli avversari pressa.
   - Il pallone parte veloce e rallenta; i lanci lunghi e i tiri si alzano, con l'ombra a terra; scia sui tiri.
   - Campo con erba tagliata, tutte le linee, porte con la rete; maglie con il disegno vero (strisce, bande, maniche…);
     tabellone in alto; scritte per gol (con il marcatore), parate, pali, cartellini, angoli.
   - Disegno nitido anche sugli schermi ad alta densità. */

const LMR = { key: '', P: null, ph: [0.5, 0.5], lt: null, trail: [], dpr: 0 };
const L2M = 26, L2W = 1050, L2H = 680, L2X = (L2W - 2 * L2M) / 105, L2Y = (L2H - 2 * L2M) / 68;
const l2x = x => L2M + x * L2X, l2y = y => L2M + y * L2Y;

// posto di un giocatore con la fase di gioco continua (0 = difende, 1 = attacca) e la palla in (bx, by)
function lmPosPh(LM, s, i, bx, by, t, ph) {
  const q = LM.T[s][i], own = s === 0 ? bx : 105 - bx, oy = s === 0 ? by : 68 - by, gk = q.r === 'P';
  if (q.ax == null) { q.ax = q.dx = gk ? 4 : 15 + ((q.bx || 30) - 14) / 34 * 58; q.ay = 34 + ((q.by || 34) - 34) * 1.08; q.dy = 34 + ((q.by || 34) - 34) * 0.82; }
  let d, y;
  if (gk) { d = 3.5 + Math.max(0, own - 40) * 0.09; y = 34 + (oy - 34) * 0.14; }
  else {
    const dA = 18 + q.ax * 0.85 + (own - 50) * 0.4, yA = 34 + (q.ay - 34) * 1.04, dD = 8 + q.dx * 0.6 + (own - 45) * 0.45, yD = 34 + (q.dy - 34) * 0.84;
    d = dD + (dA - dD) * ph; y = yD + (yA - yD) * ph;
    y += (oy - 34) * (0.16 + 0.14 * (1 - ph));                                     // la squadra scivola verso il lato della palla
    d += Math.sin(t / 6 + i * 1.7 + s) * 1.2; y += Math.cos(t / 7.5 + i * 2.3 + s * 3) * 1.4;
    d = clamp(d, 6, 99);
  }
  let x = d; if (s === 1) { x = 105 - x; y = 68 - y; }
  return { x: clamp(x, 1, 104), y: clamp(y, 1, 67) };
}
// il pallone: parte veloce e rallenta (i tiri vanno dritti)
function lmBallAt(t) {
  const kf = LMV.kf; let i = 0, lo = 0, hi = kf.length - 1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (kf[m].t <= t) { i = m; lo = m + 1; } else hi = m - 1; }
  const a = kf[i], b = kf[Math.min(kf.length - 1, i + 1)], u = b.t > a.t ? clamp((t - a.t) / (b.t - a.t), 0, 1) : 1;
  const shot = ['tiro', 'gol', 'palo', 'parata', 'fuori'].includes(b.f) || a.f === 'tiro';
  const e = a.f === 'gol' ? (u < 0.82 ? 0 : (v => v * v * (3 - 2 * v))((u - 0.82) / 0.18)) : shot ? u : 1 - (1 - u) * (1 - u);   // dopo il gol la palla resta in rete, poi torna a centrocampo
  const dist = Math.hypot(b.x - a.x, b.y - a.y), loft = a.f === 'cross' || a.f === 'rinvio' || a.f === 'ang' || dist > 28 ? Math.min(9, dist / 5) : shot ? Math.min(3, dist / 10) : 0;
  return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, z: Math.sin(u * Math.PI) * loft, s: b.s, h: b.h, a, b, u };
}
// un passo di movimento: tutti inseguono il loro posto, senza teletrasporti
function lmMove(LM, t, B) {
  const key = LM.season + ':' + LM.week + ':' + LM.M.seed + ':' + LM.comp;
  const gdt = LMR.key !== key || LMR.lt == null ? 999 : t - LMR.lt;
  const snap = gdt < 0 || gdt > 12 || LMV.pre;
  if (LMR.key !== key) { LMR.key = key; LMR.P = null; LMR.trail = []; }
  LMR.lt = t;
  const P = LMR.P || (LMR.P = [0, 1].map(s => LM.T[s].map(() => ({ x: 52.5, y: 34, a: 0, v: 0 }))));
  for (let s = 0; s < 2; s++) {
    const tg = B.s === s ? 1 : 0; LMR.ph[s] = snap ? tg : LMR.ph[s] + (tg - LMR.ph[s]) * (1 - Math.exp(-gdt / 2.4));
    let near = -1, nd = 1e9;
    if (B.s !== s) P[s].forEach((p, i) => { if (LM.T[s][i].r === 'P') return; const d = Math.hypot(p.x - B.x, p.y - B.y); if (d < nd) { nd = d; near = i; } });
    LM.T[s].forEach((q, i) => {
      const p = P[s][i]; if (!p) return;
      let T = LMV.pre ? lmPos(LM, s, i, 52.5, 0, null) : lmPosPh(LM, s, i, B.x, B.y, t, LMR.ph[s]), vmax = 6.2;
      if (!LMV.pre && B.s === s && i === B.h) { T = { x: B.b.x, y: B.b.y }; vmax = 8.5; }                     // chi riceve va incontro al pallone
      else if (!LMV.pre && i === near) { const dir = s === 0 ? -1 : 1; T = { x: B.x + dir * 1.2, y: B.y }; vmax = 7.8; }   // il più vicino pressa
      if (snap) { p.x = T.x; p.y = T.y; p.v = 0; return; }
      const dx = T.x - p.x, dy = T.y - p.y, d = Math.hypot(dx, dy), step = Math.min(d, vmax * gdt, d * Math.min(1, gdt * 3));
      if (d > 0.01) { p.x += dx / d * step; p.y += dy / d * step; p.a = Math.atan2(dy, dx); }
      p.v = gdt > 0 ? step / gdt : 0;
    });
  }
  // scia dei tiri
  if (['tiro', 'gol', 'palo', 'parata', 'fuori'].includes(B.b.f) || B.a.f === 'tiro') { LMR.trail.push([B.x, B.y, t]); }
  LMR.trail = LMR.trail.filter(z => t - z[2] < 1.6 && t >= z[2]).slice(-24);
  return P;
}

/* ---------- disegno ---------- */
function lmSetDpr(ctx) {
  const cv = ctx.canvas, k = clamp(Math.round((window.devicePixelRatio || 1) * Math.max(1, cv.clientWidth || L2W) / L2W * 4) / 4, 1, 2);
  if (cv.width !== Math.round(L2W * k)) { cv.width = Math.round(L2W * k); cv.height = Math.round(L2H * k); }
  ctx.setTransform(cv.width / L2W, 0, 0, cv.height / L2H, 0, 0);
}
// V.0.25.1: il campo ha le misure del formato (calcio a 3, 5, 7, 9, 11): le linee in metri veri, i giocatori più grandi nei campi piccoli
const LM_FIELD = { 3: { L: 25, W: 16, area: 0, sm: 0, goal: 3, spot: 0, cc: 3 }, 5: { L: 40, W: 25, area: [6, 12], sm: 0, goal: 4, spot: 6, cc: 4 },
  7: { L: 55, W: 36, area: [9, 22], sm: 0, goal: 5, spot: 7, cc: 6 }, 9: { L: 65, W: 45, area: [13, 30], sm: [5, 14], goal: 6, spot: 9, cc: 7 },
  11: { L: 105, W: 68, area: [16.5, 40.32], sm: [5.5, 18.32], goal: 7.32, spot: 11, cc: 9.15 } };
function lmFieldOf(LM) { const n = (LM && LM.fmt && LM.fmt.n) || 11; return LM_FIELD[n >= 11 ? 11 : n >= 9 ? 9 : n >= 7 ? 7 : n >= 5 ? 5 : 3]; }
function lmPitch(ctx, LM) {
  const F = lmFieldOf(LM), mx = v => v * 105 / F.L, my = v => v * 68 / F.W;   // metri → coordinate del campo
  ctx.fillStyle = '#1f5f27'; ctx.fillRect(0, 0, L2W, L2H);
  const ns = Math.max(6, Math.round(F.L / 7.5));
  for (let i = 0; i < ns; i++) { ctx.fillStyle = i % 2 ? '#2f8a3a' : '#2a7f35'; ctx.fillRect(l2x(i * 105 / ns), L2M, L2X * 105 / ns + 1, L2Y * 68); }
  const g = ctx.createRadialGradient(L2W / 2, L2H * 0.35, 60, L2W / 2, L2H / 2, L2W * 0.65); g.addColorStop(0, 'rgba(255,255,255,.07)'); g.addColorStop(1, 'rgba(0,0,0,.22)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, L2W, L2H);
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2; ctx.lineJoin = 'round';
  ctx.strokeRect(l2x(0), l2y(0), L2X * 105, L2Y * 68);
  ctx.beginPath(); ctx.moveTo(l2x(52.5), l2y(0)); ctx.lineTo(l2x(52.5), l2y(68)); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(l2x(52.5), l2y(34), mx(F.cc) * L2X, my(F.cc) * L2Y, 0, 0, Math.PI * 2); ctx.stroke();
  const spot = (x, y) => { ctx.beginPath(); ctx.arc(l2x(x), l2y(y), 2.6, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fill(); };
  spot(52.5, 34);
  [0, 1].forEach(side => {
    const X = v => side ? 105 - v : v;
    if (F.area) { const d = mx(F.area[0]), w = my(F.area[1]); ctx.strokeRect(Math.min(l2x(X(0)), l2x(X(d))), l2y(34 - w / 2), d * L2X, w * L2Y);
      if (F.L >= 105) { ctx.save(); ctx.beginPath(); ctx.rect(side ? l2x(0) : l2x(d), 0, side ? l2x(105 - d) - l2x(0) : L2W, L2H); ctx.clip(); ctx.beginPath(); ctx.ellipse(l2x(X(mx(F.spot))), l2y(34), mx(9.15) * L2X, my(9.15) * L2Y, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); } }
    if (F.sm) { const d = mx(F.sm[0]), w = my(F.sm[1]); ctx.strokeRect(Math.min(l2x(X(0)), l2x(X(d))), l2y(34 - w / 2), d * L2X, w * L2Y); }
    if (F.spot) spot(X(mx(F.spot)), 34);
    [0, 68].forEach(y => { ctx.beginPath(); ctx.ellipse(l2x(X(0)), l2y(y), mx(1) * L2X, my(1) * L2Y, 0, side ? (y ? Math.PI : Math.PI / 2) : (y ? -Math.PI / 2 : 0), side ? (y ? Math.PI * 1.5 : Math.PI) : (y ? 0 : Math.PI / 2)); ctx.stroke(); });
    const gd = Math.min(mx(2), 4.5), gw = gd * L2X, gx = side ? l2x(105) : l2x(0) - gw, gh = my(F.goal) * L2Y, gy = l2y(34) - gh / 2;
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(gx, gy, gw, gh);
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let k = gx; k <= gx + gw; k += 5) { ctx.moveTo(k, gy); ctx.lineTo(k, gy + gh); } for (let k = gy; k <= gy + gh; k += 5) { ctx.moveTo(gx, k); ctx.lineTo(gx + gw, k); } ctx.stroke(); ctx.restore();
    ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.strokeRect(gx, gy, gw, gh); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,.85)';
  });
}
function lmShirt(ctx, x, y, r, kit, num, ring) {
  ctx.save();
  ctx.beginPath(); ctx.ellipse(x + 2.5, y + 4, r * 1.05, r * 0.8, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = kit.b; ctx.fill(); ctx.clip();
  ctx.fillStyle = kit.s;
  const p = kit.p;
  if (p === 'strisce') for (let k = -r; k < r; k += r * 0.66) ctx.fillRect(x + k + r * 0.16, y - r, r * 0.33, 2 * r);
  else if (p === 'righine') for (let k = -r; k < r; k += r * 0.4) ctx.fillRect(x + k, y - r, r * 0.12, 2 * r);
  else if (p === 'bande') for (let k = -r; k < r; k += r * 0.66) ctx.fillRect(x - r, y + k + r * 0.16, 2 * r, r * 0.33);
  else if (p === 'meta') ctx.fillRect(x, y - r, r, 2 * r);
  else if (p === 'diagonale') { ctx.beginPath(); ctx.moveTo(x - r, y + r * 0.3); ctx.lineTo(x + r * 0.3, y - r); ctx.lineTo(x + r, y - r * 0.3); ctx.lineTo(x - r * 0.3, y + r); ctx.fill(); }
  else if (p === 'fascia') ctx.fillRect(x - r, y - r * 0.22, 2 * r, r * 0.44);
  else if (p === 'maniche') { ctx.fillRect(x - r, y - r, r * 0.42, 2 * r); ctx.fillRect(x + r * 0.58, y - r, r * 0.42, 2 * r); }
  // luce
  const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, 1, x, y, r * 1.1); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.25)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  ctx.restore();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.lineWidth = ring ? 3.5 : 1.6; ctx.strokeStyle = ring || 'rgba(0,0,0,.55)'; ctx.stroke();
  // numero con il bordo, leggibile su qualunque maglia
  ctx.font = 'bold ' + Math.round(r * 0.95) + 'px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const light = lum(kit.b) > 0.55; ctx.lineWidth = 3; ctx.strokeStyle = light ? 'rgba(255,255,255,.85)' : 'rgba(0,0,0,.6)'; ctx.strokeText(num, x, y + 1);
  ctx.fillStyle = light ? '#111' : '#fff'; ctx.fillText(num, x, y + 1);
}
function lmTag(ctx, txt, x, y, bg) {
  ctx.font = '600 12px system-ui, sans-serif'; const w = ctx.measureText(txt).width + 10;
  ctx.fillStyle = bg || 'rgba(10,12,18,.72)'; lmRound(ctx, x - w / 2, y - 9, w, 18, 6); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, y + 0.5);
}
function lmRound(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function lmDraw(ctx, LM, t) {
  lmSetDpr(ctx);
  const k = Math.floor(t / 60), B = lmBallAt(t), P = lmMove(LM, t, B);
  lmPitch(ctx, LM);
  const FS = clamp(Math.sqrt(105 / lmFieldOf(LM).L), 1, 1.75), myN = S.player ? S.player.cognome : 'Tu';   // nei campi piccoli i giocatori si vedono più grandi
  const K = [clubKits(lmClub(LM.h, LM)), clubKits(lmClub(LM.a, LM))];
  // giocatori: prima chi è lontano dalla palla, poi chi è vicino (sopra)
  const all = [];
  for (let s = 0; s < 2; s++) LM.T[s].forEach((q, i) => all.push([s, i, Math.hypot(P[s][i].x - B.x, P[s][i].y - B.y)]));
  all.sort((a, b) => b[2] - a[2]).forEach(([s, i]) => {
    const q = LM.T[s][i], o = slotAt(q, k), p = P[s][i], kit = q.r === 'P' ? K[s][s === 0 ? 'gk1' : 'gk2'] : K[s][LM.kits[s]];
    const bob = p.v > 1.5 ? Math.sin(t * 9 + i * 1.3 + s) * 0.9 : 0, x = l2x(p.x), y = l2y(p.y) + bob, carrier = !LMV.pre && B.s === s && B.h === i && B.u > 0.85;
    lmShirt(ctx, x, y, 14 * FS, kit, o.num, o.me ? '#ffd43b' : carrier ? '#ffffff' : null);
    if (LMV.pre) lmTag(ctx, o.me ? myN : o.n, x, y + 25 * FS);
    else if (o.me) lmTag(ctx, myN, x, y - 25 * FS, 'rgba(180,140,0,.85)');
    else if (carrier) lmTag(ctx, o.n, x, y - 25 * FS);
  });
  // scia e pallone
  if (LMR.trail.length > 1) { ctx.save(); ctx.lineCap = 'round'; for (let j = 1; j < LMR.trail.length; j++) { const a = LMR.trail[j - 1], b = LMR.trail[j]; ctx.strokeStyle = `rgba(255,255,255,${0.08 + 0.4 * j / LMR.trail.length})`; ctx.lineWidth = 2 + 4 * j / LMR.trail.length; ctx.beginPath(); ctx.moveTo(l2x(a[0]), l2y(a[1])); ctx.lineTo(l2x(b[0]), l2y(b[1])); ctx.stroke(); } ctx.restore(); }
  const bx = l2x(B.x), by = l2y(B.y), z = B.z * 3.2;
  ctx.beginPath(); ctx.ellipse(bx + z * 0.5, by + 3 + z * 0.4, 6 + z * 0.15, 4, 0, 0, Math.PI * 2); ctx.fillStyle = `rgba(0,0,0,${0.35 - Math.min(0.2, z / 120)})`; ctx.fill();
  const r = 6.2 + z * 0.12;
  ctx.beginPath(); ctx.arc(bx, by - z, r, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = '#333'; ctx.stroke();
  ctx.save(); ctx.translate(bx, by - z); ctx.rotate(t * 3); ctx.fillStyle = '#2b2b2b'; ctx.beginPath(); for (let j = 0; j < 5; j++) { const a = j * Math.PI * 2 / 5; ctx.lineTo(Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42); } ctx.fill(); ctx.restore();
  lmBanner(ctx, LM, t, B);
}
// le scritte: gol con il marcatore, parate, pali, cartellini, angoli
function lmBanner(ctx, LM, t, B) {
  const f = B.a.f, dt = t - B.a.t, cl = [lmClub(LM.h, LM), lmClub(LM.a, LM)], K = [clubKits(cl[0]), clubKits(cl[1])];
  const sideOf = s => K[s][LM.kits[s]].b;
  const ev = (type, s) => LM.M.ev.filter(e => e.t === type && (s == null || e.s === s) && Math.abs(e.k * 60 + 30 - B.a.t) < 75).sort((a, b) => Math.abs(a.k * 60 - B.a.t) - Math.abs(b.k * 60 - B.a.t))[0];
  let txt = null, sub = '', col = 'rgba(10,12,18,.8)';
  if (f === 'gol' && dt < 22) { const s = B.a.s, e = ev('gol', s); txt = 'GOL!'; sub = e && e.p != null ? lmPName(LM, s, e.p, e.k) + ' · ' + cl[s].name : cl[s].name; col = sideOf(s); }
  else if (f === 'parata' && dt < 3) txt = 'Parata!';
  else if (f === 'palo' && dt < 3) txt = 'Palo!';
  else if (f === 'ang' && dt < 4) txt = 'Calcio d\'angolo';
  else if (f === 'fallo' && dt < 4) { const e = LM.M.ev.find(z => z.t === 'fallo' && z.c && Math.abs(z.k * 60 - B.a.t) < 70); if (e) { txt = e.c === 'r' ? '🟥 Espulso' : '🟨 Ammonito'; sub = e.p != null ? lmPName(LM, e.s, e.p, e.k) : ''; } else txt = 'Fallo'; }
  if (!txt) return;
  const a = Math.min(1, (f === 'gol' ? 22 : 4) - dt, dt * 4);
  ctx.save(); ctx.globalAlpha = clamp(a, 0, 1);
  const w = Math.max(260, (sub.length + 4) * 11), h = sub ? 84 : 56, x = L2W / 2 - w / 2, y = L2H - h - 40;
  ctx.fillStyle = col; lmRound(ctx, x, y, w, h, 14); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.stroke();
  const light = col[0] === '#' && lum(col) > 0.6;
  ctx.fillStyle = light ? '#111' : '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '900 ' + (f === 'gol' ? 40 : 28) + 'px system-ui, sans-serif'; ctx.fillText(txt, L2W / 2, y + (sub ? 30 : h / 2));
  if (sub) { ctx.font = '600 18px system-ui, sans-serif'; ctx.fillText(sub, L2W / 2, y + 62); }
  ctx.restore();
}
// tabellone: le due squadre con il colore, il risultato e il tempo
function lmClock(ctx, LM, t, END) {
  const k = Math.min(LM.M.len - 1, Math.floor(t / 60)), st = lmStats(LM, LMV.pre ? -1 : t >= END ? LM.M.len : k), sc = 90 / LM.M.len;   // prima del fischio d'inizio 0-0
  const tt = t * sc, mm = Math.floor(tt / 60), ss = Math.floor(tt % 60), half = Math.abs(t - END / 2) < 0.5 && LMV.ht;
  let lab = LMV.pre ? '00:00' : t >= END ? 'FINALE' : half ? 'INTERVALLO' : String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
  if (LM.M.tl && !LMV.pre && t < END) { const tp = Math.min(2, Math.floor(k / 30)), sec = (t / 60 - tp * 30) / 30 * LM.M.tl * 60; lab = (tp + 1) + '°T ' + String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(Math.floor(sec % 60)).padStart(2, '0'); }
  if (LM.M.tl && !LMV.pre) { const T = lmTempi(LM.M, t >= END ? null : k); st[0] = Object.assign({}, st[0], { g: T.pts[0] }); st[1] = Object.assign({}, st[1], { g: T.pts[1] }); }
  const cl = [lmClub(LM.h, LM), lmClub(LM.a, LM)], K = [clubKits(cl[0]), clubKits(cl[1])], ab = c => (c.name.split(/\s+/)[0] || '').slice(0, 3).toUpperCase();
  ctx.save();
  const w = 330, x = L2W / 2 - w / 2, y = 4;
  ctx.fillStyle = 'rgba(10,12,18,.82)'; lmRound(ctx, x, y, w, 34, 10); ctx.fill();
  [0, 1].forEach(s => { const kit = K[s][LM.kits[s]], cx = s ? x + w - 18 : x + 18; ctx.beginPath(); ctx.arc(cx, y + 17, 8, 0, Math.PI * 2); ctx.fillStyle = kit.b; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = kit.s; ctx.stroke(); });
  ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.font = '700 15px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.fillText(ab(cl[0]), x + 32, y + 18); ctx.textAlign = 'right'; ctx.fillText(ab(cl[1]), x + w - 32, y + 18);
  ctx.textAlign = 'center'; ctx.font = '900 20px system-ui, sans-serif'; ctx.fillText(st[0].g + ' – ' + st[1].g, L2W / 2 - 34, y + 18);
  ctx.fillStyle = '#ffd43b'; ctx.font = '700 14px system-ui, sans-serif'; ctx.fillText(lab, L2W / 2 + 42, y + 18);
  if (half || t >= END) {
    ctx.fillStyle = 'rgba(10,12,18,.6)'; ctx.fillRect(0, L2H / 2 - 44, L2W, 88); ctx.fillStyle = '#fff'; ctx.font = '900 36px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText((t >= END ? 'Fine partita · ' : 'Intervallo · ') + st[0].g + ' – ' + st[1].g, L2W / 2, L2H / 2);
  }
  ctx.restore();
}
