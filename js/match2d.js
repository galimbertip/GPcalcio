/* GP Calcio — la partita in 2D (V.0.12.0)
   La tua partita si gioca minuto per minuto (stessa media gol di prima): tiri, parate, pali, angoli, falli, cartellini, cambi.
   Si rivede su un campo visto dall'alto, con i giocatori con il colore e il numero di maglia, il pallone che gira,
   le azioni che portano ai tiri, a velocità variabile o solo le azioni salienti; tabellino e statistiche dal vivo.
   Da primo allenatore, mentre guardi, puoi cambiare mentalità e fare le sostituzioni: il resto della partita si rigioca. */

/* ---------- motore minuto per minuto ---------- */
const SPG = 8.5;                       // tiri per gol
function lmRng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function lmLambdas(sh, sa) { const d = (sh - sa) / 9; return [clamp(1.4 + 0.5 * d, 0.15, 6), clamp(1.15 - 0.5 * d, 0.12, 6)]; }
// genera gli eventi dal minuto "from" (indice di minuto 0..len-1) in poi; ev: eventi già accaduti
function lmPlay(M, from, rr) {
  rr = rr || R; const ev = M.ev.filter(e => e.k < from), L = M.len;
  const lam = [M.lam[0] * M.mod[0], M.lam[1] * M.mod[1]];
  for (let k = from; k < L; k++) {
    for (let s = 0; s < 2; s++) {
      const late = k > 80 ? 1.1 : 1;
      if (rr() < lam[s] * SPG / (L * 1.015) * late) {
        const r = rr();
        if (r < 1 / SPG) ev.push({ k, s, t: 'gol' });
        else if (r < 0.42) ev.push({ k, s, t: 'parata' });
        else if (r < 0.46) ev.push({ k, s, t: 'palo' });
        else ev.push({ k, s, t: 'fuori' });
      }
      if (rr() < 0.055 * (lam[s] / 1.3 + 0.3)) ev.push({ k, s, t: 'ang' });
      if (rr() < 0.13) { const e = { k, s, t: 'fallo' }; ev.push(e); if (rr() < 0.15) e.c = rr() < 0.04 ? 'r' : 'y'; }
    }
  }
  ev.sort((a, b) => a.k - b.k);
  M.ev = ev; lmScore(M);
}
function lmScore(M) { M.gh = M.ev.filter(e => e.t === 'gol' && e.s === 0).length; M.ga = M.ev.filter(e => e.t === 'gol' && e.s === 1).length; }
function lmMinLab(M, k) { const h1 = 45 + M.st[0]; if (k < h1) return k < 45 ? (k + 1) + "'" : '45+' + (k - 44) + "'"; const k2 = k - h1; return k2 < 45 ? (k2 + 46) + "'" : '90+' + (k2 - 44) + "'"; }
// la partita della mia squadra in simRound: stessa distribuzione di simMatch
function liveMatch(sh, sa) {
  const M = { lam: lmLambdas(sh, sa), mod: [1, 1], st: [rint(1, 3), rint(2, 6)], seed: (R() * 1e9) | 0, ev: [] };
  M.len = 90 + M.st[0] + M.st[1];
  lmPlay(M, 0);
  return M;
}

/* ---------- la partita da rivedere: squadre, formazioni, nomi ---------- */
function lmSlots(mod, n, gk) {
  const lines = (mod || '4-4-2').split('-').map(Number), rows = (gk ? [1] : []).concat(lines), out = [];
  rows.forEach((cnt, ri) => { for (let ci = 0; ci < cnt; ci++) out.push({ ri, ci, rn: cnt, R: rows.length, r: gk && ri === 0 ? 'P' : ri <= (gk ? 1 : 0) ? 'D' : ri === rows.length - 1 ? 'A' : 'C' }); });
  return out.slice(0, n);
}
function lmBase(q) { const pr = q.R > 1 ? q.ri / (q.R - 1) : 0.5; return { x: q.r === 'P' ? 4 : 14 + pr * 34, y: (q.ci + 1) / (q.rn + 1) * 68 }; }
function lmTeam(cid, list, fmt) {
  // list: [{id, n, r, me, ri, ci, rn, R}] già in ordine di formazione
  const nums = typeof shirtNumbers === 'function' ? shirtNumbers(list.map(x => ({ id: x.id, r: x.r, me: x.me }))) : {};
  return list.map((x, i) => { const b = lmBase(x); return { id: x.id, n: x.n, r: x.r, me: !!x.me, num: nums[x.id] || i + 1, bx: b.x, by: b.y }; });
}
function lmOppList(cid, fmt, rng) {
  const c = club(cid), slots = lmSlots(fmt.n === 11 ? ((typeof coachOfClub === 'function' && typeof dbOn === 'function' && dbOn() && coachOfClub(cid, 'S') || {}).mod || c.mod || '4-4-2') : fmt.mod, fmt.n, fmt.gk !== false);
  let pool = typeof dbOn === 'function' && dbOn() && fmt.n === 11 ? rosterOf(cid).slice() : [];
  return slots.map((q, i) => {
    let x = null;
    if (pool.length) { const l = pool.filter(z => z.ruolo === q.r).sort((a, b) => b.ovr - a.ovr); x = l[0] || pool.sort((a, b) => b.ovr - a.ovr)[0]; pool = pool.filter(z => z !== x); }
    return Object.assign({}, q, { id: x ? 'o' + x.id : 'o' + i, n: x ? x.cognome : COGNOMI[Math.floor(rng() * COGNOMI.length)] });
  });
}
function lmMyList(fmt) {
  // calciatore: la formazione dell'ultima partita; allenatore: i tuoi titolari
  if (S.mode === 'coach') {
    const t = S.coach.team, xi = typeof availableXI === 'function' ? availableXI(false) : [], slots = lmSlots(jobFormat().mod, xi.length, true);
    return xi.map((x, i) => Object.assign({}, slots[i] || { ri: 1, ci: i, rn: 11, R: 4 }, { id: x.id, n: x.cognome, r: x.ruolo, obj: x }));
  }
  const lu = S.lastLineup; if (!lu) return null;
  const rows = (fmt.gk ? [1] : []).concat(fmt.mod.split('-').map(Number));
  const ord = { P: 0, D: 1, C: 2, A: 3 }, st = lu.starters.slice().sort((a, b) => ord[a.r] - ord[b.r]);
  const slots = lmSlots(fmt.mod, st.length, fmt.gk);
  return st.map((x, i) => Object.assign({}, x.ri != null && x.pos ? { ri: x.ri, ci: x.ci, rn: x.rn, R: rows.length } : slots[i], { id: x.me ? 'me' : (x.id || 'm' + i), n: x.me ? S.player.cognome : (x.cognome || x.n || '?'), r: x.r, me: !!x.me }));
}
function lmBuild(pm, rec) {
  const r = pm && pm.result; if (!r || !r.live) return;
  const comp = compById(pm.compId), mine = pm.clubId, opp = r.opp, home = r.home;
  const M = r.live, rng = lmRng(M.seed);
  const fmt = S.mode === 'coach' ? Object.assign({ gk: true }, jobFormat()) : (S.lastLineup && S.lastLineup.fmt) || { n: 11, mod: '4-4-2', gk: true };
  if (fmt.gk == null) fmt.gk = fmt.n > 3;
  let myL = S.mode === 'exec' ? null : lmMyList(fmt);
  if (!myL || !myL.length) myL = lmOppList(mine, fmt, rng).map(x => Object.assign(x, { id: 'h' + x.id }));
  const opL = lmOppList(opp, Object.assign({}, fmt, { n: myL.length }), rng);
  const hL = home ? myL : opL, aL = home ? opL : myL, hid = home ? mine : opp, aid = home ? opp : mine;
  const T = [lmTeam(hid, hL, fmt), lmTeam(aid, aL, fmt)];
  const mySide = home ? 0 : 1;
  const kh = typeof kitFor === 'function' ? kitFor(club(hid), club(aid), true) : 'home', ka = typeof kitFor === 'function' ? kitFor(club(aid), club(hid), false) : 'away';
  const LM = { season: S.season, week: S.week, comp: comp ? comp.name : r.comp, compId: pm.compId, h: hid, a: aid, mySide, M, T, kits: [kh, ka], seen: 0, mode: S.mode || 'player',
    rec: rec ? { voto: rec.voto, g: rec.g || 0, a: rec.a || 0, mins: rec.mins || 0, played: !!rec.played, starter: !!pm.starter, yc: !!rec.yc, rc: !!rec.rc, why: rec.why || '' } : null,
    coach: S.mode === 'coach' && S.coach.job && S.coach.job.role === 'capo', subs: [], ment: 'eq', base: comp && comp.kind === 'youth' && comp.base };
  lmNames(LM);
  S.lastMatch = LM;
}
// marcatori, assist, ammoniti: coerenti con quello che è successo a te (gol, assist, cartellini, minuti)
function lmNames(LM) {
  const M = LM.M, rng = lmRng(M.seed + 7), pickW = (side, w) => { const l = LM.T[side].filter((x, i) => !x.me && !lmOff(LM, side, i, 999)); const ws = l.map(x => w[x.r] || 0.1), tot = ws.reduce((a, b) => a + b, 0); let q = rng() * tot; for (let i = 0; i < l.length; i++) { q -= ws[i]; if (q <= 0) return LM.T[side].indexOf(l[i]); } return 0; };
  const me = LM.T[LM.mySide].findIndex(x => x.me), rc = LM.rec;
  let myG = rc && rc.played ? rc.g : 0, myA = rc && rc.played ? rc.a : 0;
  const onPitch = k => { if (!rc || !rc.played || me < 0) return false; const inK = rc.starter ? 0 : M.len - rc.mins, outK = rc.starter ? rc.mins >= 90 ? 999 : rc.mins : 999; return k >= inK && k < outK; };
  M.ev.forEach(e => {
    if (e.p != null) return;
    if (e.t === 'gol') {
      if (e.s === LM.mySide && myG > 0 && me >= 0) { e.p = me; myG--; }
      else e.p = pickW(e.s, { A: 5, C: 2.2, D: 0.7, P: 0.02 });
      if (rng() < 0.7) { if (e.s === LM.mySide && myA > 0 && me >= 0 && e.p !== me) { e.as = me; myA--; } else { let a = pickW(e.s, { A: 2, C: 3, D: 1, P: 0.05 }); if (a !== e.p) e.as = a; } }
    } else if (e.t === 'fallo' && e.c) e.p = pickW(e.s, { D: 3, C: 2, A: 1, P: 0.1 });
    else if (e.t !== 'ang') e.p = pickW(e.s, { A: 4, C: 2.5, D: 0.8, P: 0 });
  });
  // gol e assist tuoi non ancora assegnati: sui gol della tua squadra quando eri in campo
  M.ev.filter(e => e.t === 'gol' && e.s === LM.mySide && e.p !== me).forEach(e => { if (myG > 0 && onPitch(e.k)) { e.p = me; myG--; } });
  // il tuo cartellino
  if (rc && (rc.yc || rc.rc) && me >= 0) { const k = clamp(Math.round((rc.starter ? 10 : M.len - rc.mins) + rng() * Math.max(1, rc.mins - 10)), 1, M.len - 1); M.ev.push({ k, s: LM.mySide, t: 'fallo', c: rc.rc ? 'r' : 'y', p: me }); M.ev.sort((a, b) => a.k - b.k); }
  // il tuo ingresso o la tua uscita
  if (rc && rc.played && me >= 0 && !LM.base) {
    if (!rc.starter) LM.subs.push({ k: Math.max(46, M.len - rc.mins), s: LM.mySide, inMe: 1, out: LM.T[LM.mySide].findIndex((x, i) => i !== me && x.r === LM.T[LM.mySide][me].r) });
    else if (rc.mins < 85) LM.subs.push({ k: rc.mins, s: LM.mySide, outMe: 1 });
  }
}
function lmOff(LM, side, i, k) { return false; }   // (le uscite per espulsione restano in campo nel disegno, si segnano nel tabellino)

/* ---------- il pallone: azioni, passaggi, tiri (deterministici per la stessa partita) ---------- */
function lmBall(LM) {
  const M = LM.M, rng = lmRng(M.seed + 1), T = M.len * 60, H1 = (45 + M.st[0]) * 60;
  const kf = [], push = (t, x, y, s, h, f) => kf.push({ t, x, y, s, h, f });
  const evT = M.ev.filter(e => e.t !== 'fallo' || e.c).map(e => Object.assign({ at: e.k * 60 + 8 + Math.floor(rng() * 44) }, e));
  const pos = (s, i, bx) => lmPos(LM, s, i, bx, 0);
  let t = 0, s = 0, h = LM.T[0].length - 1, bx = 52.5, by = 34, ei = 0;
  push(0, 52.5, 34, 0, h);
  const pass = (side, dt, adv) => {
    const tm = LM.T[side], dir = side === 0 ? 1 : -1;
    const c = tm.map((q, i) => { const p = pos(side, i, bx); const prog = (p.x - bx) * dir; return { i, p, w: q.r === 'P' && adv > 0 ? 0.02 : Math.max(0.05, 1 + prog / 15 * adv) / (1 + Math.hypot(p.x - bx, p.y - by) / 30) }; }).filter(o => o.i !== h);
    const tot = c.reduce((a, o) => a + o.w, 0); let q = rng() * tot, o = c[0]; for (const z of c) { q -= z.w; if (q <= 0) { o = z; break; } }
    t += dt; h = o.i; bx = o.p.x; by = o.p.y; push(t, bx, by, side, h);
  };
  const half2 = () => { t = H1 + 1; s = 1; h = LM.T[1].length - 1; bx = 52.5; by = 34; push(t, bx, by, s, h, 'ko'); };
  let didHalf = false;
  while (t < T - 5) {
    if (!didHalf && t >= H1 - 4) { push(H1 - 2, bx, by, s, h); didHalf = true; half2(); continue; }
    const e = evT[ei];
    if (e && e.at <= t) { ei++; continue; }
    if (e && e.at - t < 22 && !(e.at > H1 && t < H1)) {
      // costruzione dell'azione che porta all'evento
      if (e.t === 'fallo') { t = e.at; push(t, bx, by, s, h, 'fallo'); t += 6; push(t, bx, by, s, h); ei++; continue; }
      if (s !== e.s) { t = Math.max(t + 1, e.at - 18); s = e.s; h = LM.T[s].reduce((b, q, i) => Math.hypot(pos(s, i, bx).x - bx, pos(s, i, bx).y - by) < Math.hypot(pos(s, b, bx).x - bx, pos(s, b, bx).y - by) ? i : b, 0); push(t, bx, by, s, h, 'rec'); }
      while (e.at - t > 4) pass(s, Math.min(e.at - t - 2, 3 + rng() * 3), 2.2);
      const gx = s === 0 ? 105 : 0, sh = { x: bx, y: by };
      if (e.t === 'ang') { t = e.at; const cy = rng() < 0.5 ? 0.5 : 67.5; push(t, gx === 105 ? 104.5 : 0.5, cy, s, -1, 'ang'); t += 7; push(t, gx === 105 ? 96 : 9, 30 + rng() * 8, s, -1, 'cross'); t += 2; s = 1 - s; h = 0; bx = gx === 105 ? 99 : 6; by = 34; push(t, bx, by, s, h); ei++; continue; }
      t = e.at; push(t, sh.x, sh.y, s, h, 'tiro');
      t += 1.2;
      if (e.t === 'gol') { push(t, gx === 105 ? 105.8 : -0.8, 30.5 + rng() * 7, s, -1, 'gol'); t += 25; s = 1 - s; h = LM.T[s].length - 1; bx = 52.5; by = 34; push(t, bx, by, s, h, 'ko'); }
      else if (e.t === 'parata') { const gk = 0; push(t, gx === 105 ? 101.5 : 3.5, 31 + rng() * 6, 1 - s, gk, 'parata'); s = 1 - s; h = gk; bx = gx === 105 ? 101.5 : 3.5; by = 34; t += 4; push(t, bx, by, s, h); }
      else if (e.t === 'palo') { push(t, gx === 105 ? 104.7 : 0.3, rng() < 0.5 ? 30.4 : 37.6, s, -1, 'palo'); t += 1; bx = gx === 105 ? 95 : 10; by = 25 + rng() * 18; s = rng() < 0.5 ? s : 1 - s; h = pickNear(s); push(t, bx, by, s, h); }
      else { push(t, gx === 105 ? 106 : -1, rng() < 0.5 ? 26 + rng() * 2 : 40 + rng() * 2, s, -1, 'fuori'); t += 8; s = 1 - s; h = 0; bx = gx === 105 ? 99.5 : 5.5; by = 34; push(t, bx, by, s, h, 'rinvio'); }
      ei++; continue;
    }
    // gioco normale: passaggi, ogni tanto la palla cambia squadra
    const keep = s === 0 ? M.poss : 1 - M.poss;
    if (rng() < 0.16 * (1.1 - keep)) { s = 1 - s; h = pickNear(s); const p = pos(s, h, bx); t += 1.5 + rng() * 2; bx = (bx + p.x) / 2; by = (by + p.y) / 2; push(t, bx, by, s, h, 'rec'); }
    else pass(s, 2 + rng() * 3.5, 0.5);
    // le difese chiudono: niente azioni pericolose senza un evento vero
    if ((s === 0 && bx > 88) || (s === 1 && bx < 17)) { pass(s, 2.5, -1.5); }
  }
  push(T, bx, by, s, h, 'fine');
  return kf;
  function pickNear(side) { let b = 0, bd = 1e9; LM.T[side].forEach((q, i) => { if (q.r === 'P') return; const p = pos(side, i, bx), d = Math.hypot(p.x - bx, p.y - by); if (d < bd) { bd = d; b = i; } }); return b; }
}
// posizione di un giocatore: formazione + blocco che segue il pallone + piccoli movimenti
function lmPos(LM, s, i, bx, t, poss) {
  const q = LM.T[s][i]; let x = q.bx, y = q.by;
  if (s === 1) { x = 105 - x; y = 68 - y; }
  const gk = q.r === 'P', sh = (bx - 52.5) * (gk ? 0.08 : 0.42);
  x += sh + (poss == null ? 0 : (poss === s ? 1 : -1) * (s === 0 ? 1 : -1) * (gk ? 0 : 5));
  if (!gk) { x += Math.sin(t / 6 + i * 1.7 + s) * 1.3; y += Math.cos(t / 7.5 + i * 2.3 + s * 3) * 1.6; }
  return { x: clamp(x, 1.5, 103.5), y: clamp(y, 1.5, 66.5) };
}

/* ---------- vista ---------- */
const LMV = { play: true, speed: 'hl', t: 0, last: 0, raf: 0, kf: null, kfKey: '' };
function lmStats(LM, k) {
  const ev = LM.M.ev.filter(e => e.k <= k), st = [0, 1].map(s => ({ tiri: 0, porta: 0, ang: 0, falli: 0, y: 0, r: 0, g: 0 }));
  ev.forEach(e => { const z = st[e.s]; if (['gol', 'parata', 'palo', 'fuori'].includes(e.t)) { z.tiri++; if (e.t === 'gol' || e.t === 'parata') z.porta++; } if (e.t === 'gol') z.g++; if (e.t === 'ang') z.ang++; if (e.t === 'fallo') { z.falli++; if (e.c === 'y') z.y++; if (e.c === 'r') z.r++; } });
  return st;
}
function lmFeed(LM, k) {
  const nm = (s, i) => i == null || !LM.T[s][i] ? '' : (LM.T[s][i].me ? 'Tu' : LM.T[s][i].n);
  const out = [];
  LM.M.ev.filter(e => e.k <= k).forEach(e => {
    const ml = lmMinLab(LM.M, e.k), team = club(e.s === 0 ? LM.h : LM.a).name;
    if (e.t === 'gol') out.push([e.k, `⚽ <b>${ml}</b> ${esc(nm(e.s, e.p))} (${esc(team)})${e.as != null ? ' · assist ' + esc(nm(e.s, e.as)) : ''}`, 1]);
    else if (e.t === 'fallo' && e.c) out.push([e.k, `${e.c === 'r' ? '🟥' : '🟨'} <b>${ml}</b> ${esc(nm(e.s, e.p))} (${esc(team)})`, 0]);
    else if (e.t === 'palo') out.push([e.k, `🥅 <b>${ml}</b> palo di ${esc(nm(e.s, e.p))}`, 0]);
    else if (e.t === 'parata' && LM.M.ev.length < 400 && Math.abs(e.k - k) < 3) out.push([e.k, `🧤 <b>${ml}</b> parata sul tiro di ${esc(nm(e.s, e.p))}`, 0]);
  });
  LM.subs.filter(x => x.k <= k).forEach(x => out.push([x.k, `🔁 <b>${lmMinLab(LM.M, x.k)}</b> ${x.inMe ? 'entri tu' + (x.out >= 0 && LM.T[x.s][x.out] ? ' al posto di ' + esc(LM.T[x.s][x.out].n) : '') : x.outMe ? 'esci tu' : 'esce ' + esc(x.outN || '') + ', entra ' + esc(x.inN || '')}`, 0]));
  return out.sort((a, b) => b[0] - a[0]).slice(0, 12).map(x => `<div class="${x[2] ? 'lm-g' : ''}">${x[1]}</div>`).join('');
}
function matchView() {
  const LM = S.lastMatch;
  if (!LM) return `<div class="card"><h2>Partita</h2><p class="mute">Qui rivedi l'ultima partita della tua squadra in 2D. Gioca la prossima e torna qui.</p></div>`;
  const ch = club(LM.h), ca = club(LM.a), K = [clubKits(ch)[LM.kits[0]], clubKits(ca)[LM.kits[1]]];
  const ctrl = LM.coach && LM.seen < LM.M.len * 60 && LM.season === S.season && LM.week === S.week;
  const bench = ctrl ? (S.coach.team.roster.filter(x => x.inj === 0 && !LM.T[LM.mySide].some(q => q.id === x.id))) : [];
  return `<div class="grid lm-grid">
   <div class="card lm-main">
    <div class="lm-score"><span>${crest(ch)} <b>${esc(ch.name)}</b></span><span class="lm-res" id="lmRes">0 - 0</span><span><b>${esc(ca.name)}</b> ${crest(ca)}</span></div>
    <div class="mute" style="text-align:center;font-size:.85rem">${esc(LM.comp)} · <span id="lmMin">0'</span></div>
    <canvas id="lmCv" width="1050" height="680" style="width:100%;border-radius:8px;margin-top:8px;background:#2e7d32"></canvas>
    <div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap">
      <button class="pri" id="lmPlay">${LMV.play ? '⏸ Pausa' : '▶ Gioca'}</button>
      <select id="lmSpd" style="width:auto">${[['hl', 'Azioni salienti'], ['60', 'Normale (1 minuto al secondo)'], ['180', 'Veloce'], ['600', 'Velocissima']].map(([k, n]) => `<option value="${k}" ${LMV.speed === k ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <button id="lmRestart">⏮ Dall'inizio</button><button id="lmEnd">⏭ Risultato finale</button>
      <label style="display:flex;align-items:center;gap:6px;width:auto;margin:0"><input type="checkbox" id="lmAuto" style="width:auto" ${S.opts && S.opts.watch ? 'checked' : ''}> apri la partita dopo ogni gara</label>
    </div>
   </div>
   <div class="card"><h3>Cronaca</h3><div id="lmFeed" class="lm-feed"></div>
     <h3 style="margin-top:12px">Statistiche</h3><div id="lmStats"></div>
     ${LM.rec && LM.rec.played && LM.mode !== 'coach' ? `<h3 style="margin-top:12px">Tu</h3><div id="lmMe"></div>` : LM.rec && LM.mode !== 'coach' && LM.mode !== 'exec' ? `<p class="mute">Non hai giocato: ${esc(LM.rec.why || '')}.</p>` : ''}
     ${ctrl ? `<h3 style="margin-top:12px">Dalla panchina</h3>
       <div class="kv"><span>Mentalità</span><span><select id="lmMent" style="width:auto">${[['dif', 'Difensiva'], ['eq', 'Equilibrata'], ['off', 'Offensiva'], ['all', 'Tutti in attacco']].map(([k, n]) => `<option value="${k}" ${LM.ment === k ? 'selected' : ''}>${n}</option>`).join('')}</select></span>
       <span>Cambio</span><span><select id="lmOut" style="width:auto">${LM.T[LM.mySide].map((q, i) => `<option value="${i}">esce ${esc(q.n)} (${q.r})</option>`).join('')}</select>
       <select id="lmIn" style="width:auto">${bench.map(x => `<option value="${x.id}">entra ${esc(x.cognome)} (${x.ruolo}, ${Math.round(x.ovr)})</option>`).join('')}</select> <button id="lmSub" ${bench.length && LM.subs.filter(x => x.coach).length < 5 ? '' : 'disabled'}>Cambia</button></span></div>
       <p class="mute" style="font-size:.82rem;margin:6px 0 0">Le scelte valgono dal minuto in cui le fai: il resto della partita si rigioca. Massimo 5 cambi.</p>` : ''}
   </div></div>`;
}
function lmKey(LM) { return LM.season + ':' + LM.week + ':' + LM.M.seed + ':' + LM.M.ev.length + ':' + LM.subs.length + ':' + LM.ment; }
function bindMatch() {
  const LM = S.lastMatch; if (!LM) return;
  const cv = $('#lmCv'); if (!cv) return;
  const key = lmKey(LM);
  if (LMV.kfKey !== key) { LM.M.poss = clamp(0.5 + (LM.M.lam[0] - LM.M.lam[1]) / 6, 0.32, 0.68); LMV.kf = lmBall(LM); LMV.kfKey = key; if (LMV.seenKey !== LM.season + ':' + LM.week) { LMV.t = LM.seen || 0; LMV.seenKey = LM.season + ':' + LM.week; } }
  $('#lmPlay').onclick = () => { LMV.play = !LMV.play; $('#lmPlay').textContent = LMV.play ? '⏸ Pausa' : '▶ Gioca'; };
  $('#lmSpd').onchange = e => { LMV.speed = e.target.value; };
  $('#lmRestart').onclick = () => { LMV.t = 0; LMV.play = true; $('#lmPlay').textContent = '⏸ Pausa'; };
  $('#lmEnd').onclick = () => { LMV.t = LM.M.len * 60; };
  $('#lmAuto').onchange = e => { S.opts = S.opts || {}; S.opts.watch = e.target.checked; saveLocal(); };
  if ($('#lmMent')) $('#lmMent').onchange = e => { lmCoachChange(LM, { ment: e.target.value }); render(); };
  if ($('#lmSub')) $('#lmSub').onclick = () => { lmCoachChange(LM, { out: +$('#lmOut').value, inId: $('#lmIn').value }); render(); };
  cancelAnimationFrame(LMV.raf); LMV.last = performance.now(); LMV.lastK = -1;
  const ctx = cv.getContext('2d');
  const step = now => {
    if (!document.body.contains(cv)) return;
    const dt = Math.min(0.1, (now - LMV.last) / 1000); LMV.last = now;
    const END = LM.M.len * 60;
    if (LMV.play && LMV.t < END) {
      let sp = +LMV.speed;
      if (LMV.speed === 'hl') { const nx = LMV.kf.find(f => f.t > LMV.t && ['tiro', 'ang', 'fallo', 'gol', 'ko'].includes(f.f)); sp = nx && nx.t - LMV.t < 14 ? 6 : nx && nx.t - LMV.t < 40 ? 30 : 400; if (nx && nx.f === 'ko' && nx.t - LMV.t < 25) sp = 400; }
      LMV.t = Math.min(END, LMV.t + dt * sp);
      if (LMV.t > (LM.seen || 0)) LM.seen = LMV.t;
    }
    lmDraw(ctx, LM, LMV.t);
    const k = Math.min(LM.M.len - 1, Math.floor(LMV.t / 60));
    if (k !== LMV.lastK || LMV.t >= END) { LMV.lastK = k; lmPanel(LM, LMV.t >= END ? LM.M.len : k, LMV.t >= END); }
    LMV.raf = requestAnimationFrame(step);
  };
  LMV.raf = requestAnimationFrame(step);
}
function lmPanel(LM, k, end) {
  const st = lmStats(LM, k), ch = club(LM.h), ca = club(LM.a);
  $('#lmRes').textContent = st[0].g + ' - ' + st[1].g;
  $('#lmMin').textContent = end ? 'Finale' : (k < 45 + LM.M.st[0] && k >= 45 ? lmMinLab(LM.M, k) : lmMinLab(LM.M, k));
  $('#lmFeed').innerHTML = lmFeed(LM, k) || '<span class="mute">Calcio d\'inizio.</span>';
  const poss = Math.round((LM.M.poss || 0.5) * 100), row = (n, a, b) => `<tr><td class="n">${a}</td><td style="text-align:center" class="mute">${n}</td><td>${b}</td></tr>`;
  $('#lmStats').innerHTML = `<table>${row('Possesso', poss + '%', (100 - poss) + '%')}${row('Tiri', st[0].tiri, st[1].tiri)}${row('In porta', st[0].porta, st[1].porta)}${row('Angoli', st[0].ang, st[1].ang)}${row('Falli', st[0].falli, st[1].falli)}${row('Ammoniti', st[0].y, st[1].y)}${st[0].r + st[1].r ? row('Espulsi', st[0].r, st[1].r) : ''}</table>`;
  if ($('#lmMe') && LM.rec) {
    const r = LM.rec, me = LM.T[LM.mySide].findIndex(x => x.me), inK = r.starter ? 0 : LM.M.len - r.mins, outK = r.starter ? r.mins : LM.M.len;
    const on = k >= inK, frac = clamp((k - inK) / Math.max(1, outK - inK), 0, 1);
    const g = LM.M.ev.filter(e => e.t === 'gol' && e.k <= k && e.s === LM.mySide && e.p === me).length, a = LM.M.ev.filter(e => e.t === 'gol' && e.k <= k && e.s === LM.mySide && e.as === me).length;
    const v = end || k >= outK ? r.voto : on ? Math.round((6 + (r.voto - 6 - (r.g * 0.8 + r.a * 0.4)) * frac + g * 0.8 + a * 0.4) * 2) / 2 : null;
    $('#lmMe').innerHTML = `<div class="kv"><span>In campo</span><span>${on ? (r.starter ? 'dal 1\'' : 'dal ' + lmMinLab(LM.M, inK)) + (r.mins < 85 && r.starter ? ', fino al ' + lmMinLab(LM.M, outK) : '') : 'in panchina, entrerai al ' + lmMinLab(LM.M, inK)}</span><span>Voto</span><span>${v != null ? '<b>' + v.toFixed(1) + '</b>' : '—'}</span>${g ? `<span>Gol</span><span>${g}</span>` : ''}${a ? `<span>Assist</span><span>${a}</span>` : ''}</div>`;
  }
}
function lmBallAt(t) {
  const kf = LMV.kf; let i = 0, lo = 0, hi = kf.length - 1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (kf[m].t <= t) { i = m; lo = m + 1; } else hi = m - 1; }
  const a = kf[i], b = kf[Math.min(kf.length - 1, i + 1)], u = b.t > a.t ? clamp((t - a.t) / (b.t - a.t), 0, 1) : 1;
  const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, s: b.s, h: b.h, a, b, u };
}
function lmDraw(ctx, LM, t) {
  const W = 1050, H = 680, sx = W / 105, sy = H / 68;
  // campo
  for (let i = 0; i < 12; i++) { ctx.fillStyle = i % 2 ? '#2f7f34' : '#2a7530'; ctx.fillRect(i * W / 12, 0, W / 12 + 1, H); }
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2;
  ctx.strokeRect(4, 4, W - 8, H - 8);
  ctx.beginPath(); ctx.moveTo(W / 2, 4); ctx.lineTo(W / 2, H - 4); ctx.stroke();
  ctx.beginPath(); ctx.arc(W / 2, H / 2, 9.15 * sx, 0, Math.PI * 2); ctx.stroke();
  [[0, 1], [W, -1]].forEach(([x0, d]) => {
    ctx.strokeRect(Math.min(x0, x0 + d * 16.5 * sx), (34 - 20.15) * sy, 16.5 * sx, 40.3 * sy);
    ctx.strokeRect(Math.min(x0, x0 + d * 5.5 * sx), (34 - 9.15) * sy, 5.5 * sx, 18.3 * sy);
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(x0 === 0 ? 0 : W - 6, (34 - 3.66) * sy, 6, 7.32 * sy);
  });
  const B = lmBallAt(t);
  const K = [clubKits(club(LM.h)), clubKits(club(LM.a))];
  for (let s = 0; s < 2; s++) {
    const kit = K[s][LM.kits[s]], gkKit = K[s][s === 0 ? 'gk1' : 'gk2'];
    const P = LM.T[s].map((q, i) => lmPos(LM, s, i, B.x, t, B.s));
    // chi ha la palla e chi va a pressare
    let near = -1, nd = 1e9; P.forEach((p, i) => { if (LM.T[s][i].r === 'P') return; const d = Math.hypot(p.x - B.x, p.y - B.y); if (d < nd) { nd = d; near = i; } });
    if (B.h >= 0 && B.s === s && LM.T[s][B.h]) { const p = P[B.h]; const w = 0.45 + 0.55 * B.u; p.x += (B.x - p.x) * w; p.y += (B.y - p.y) * w; }
    else if (near >= 0) { const p = P[near]; p.x += (B.x - p.x) * 0.55; p.y += (B.y - p.y) * 0.55; }
    P.forEach((p, i) => {
      const q = LM.T[s][i], k = q.r === 'P' ? gkKit : kit, x = p.x * sx, y = p.y * sy;
      ctx.beginPath(); ctx.arc(x + 2, y + 3, 13, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fillStyle = k.b; ctx.fill();
      ctx.lineWidth = q.me ? 4 : 2.5; ctx.strokeStyle = q.me ? '#ffd43b' : k.s; ctx.stroke();
      ctx.fillStyle = lum(k.b) > 0.55 ? '#111' : '#fff'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(q.num, x, y + 1);
      if (q.me || (B.h === i && B.s === s)) { ctx.font = '12px sans-serif'; ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.fillText(q.me ? 'Tu' : q.n, x, y - 22); }
    });
  }
  // pallone
  const lift = B.a.f === 'tiro' || B.a.f === 'cross' || B.a.f === 'rinvio' ? Math.sin(B.u * Math.PI) * 6 : 0;
  ctx.beginPath(); ctx.arc(B.x * sx + 2, B.y * sy + 3, 6, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fill();
  ctx.beginPath(); ctx.arc(B.x * sx, B.y * sy - lift, 6 + lift * 0.3, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#222'; ctx.lineWidth = 1; ctx.stroke();
  // scritte
  const fl = B.a.f;
  const big = (txt, col) => { ctx.font = 'bold 54px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillText(txt, W / 2 + 3, 93); ctx.fillStyle = col || '#fff'; ctx.fillText(txt, W / 2, 90); };
  if (fl === 'gol' && t - B.a.t < 22) big('GOL!', '#ffd43b');
  else if (fl === 'parata' && t - B.a.t < 3) big('Parata!');
  else if (fl === 'palo' && t - B.a.t < 3) big('Palo!');
  else if (t >= LM.M.len * 60) big('Fine partita');
  else if (Math.abs(t - (45 + LM.M.st[0]) * 60) < 6) big('Intervallo');
}

/* ---------- l'allenatore cambia la partita mentre la guarda ---------- */
function lmCoachChange(LM, o) {
  if (!LM.coach || LM.season !== S.season || LM.week !== S.week) return;
  const k = Math.min(LM.M.len - 1, Math.floor((LMV.t || LM.seen || 0) / 60) + 1);
  const old = [LM.M.gh, LM.M.ga], mySide = LM.mySide;
  if (o.ment) {
    LM.ment = o.ment; const m = { dif: [0.75, 0.8], eq: [1, 1], off: [1.25, 1.2], all: [1.55, 1.5] }[o.ment];
    LM.M.mod[mySide] = m[0] * (LM.subB || 1); LM.M.mod[1 - mySide] = m[1];
  }
  if (o.inId != null) {
    const t = S.coach.team, x = t.roster.find(z => String(z.id) === String(o.inId)), q = LM.T[mySide][o.out]; if (!x || !q) return;
    const outObj = t.roster.find(z => z.id === q.id), d = ((x.ovr - (outObj ? outObj.ovr : x.ovr)) / 9) * 0.25 + 0.03;   // gambe fresche
    LM.subB = (LM.subB || 1) * Math.exp(d); LM.M.mod[mySide] *= Math.exp(d);
    LM.subs.push({ k, s: mySide, coach: 1, outN: q.n, inN: x.cognome });
    Object.assign(q, { id: x.id, n: x.cognome, r: x.ruolo, num: q.num });
    x.pres++;
  }
  // il resto della partita si rigioca dal minuto k
  lmPlay(LM.M, k, lmRng(LM.M.seed + k * 31 + LM.subs.length * 7)); lmNames(Object.assign({}, LM, { subs: [], rec: null }));
  lmCommit(LM, old);
}
// aggiorna classifica, statistiche e morale se il risultato è cambiato
function lmCommit(LM, old) {
  const nw = [LM.M.gh, LM.M.ga]; if (nw[0] === old[0] && nw[1] === old[1]) return;
  const comp = compById(LM.compId); if (!comp || !comp.table) return;
  const th = comp.table[LM.h], ta = comp.table[LM.a];
  const res = (g1, g2, row, sign) => { row.gf += sign * g1; row.gs += sign * g2; if (g1 > g2) { row.v += sign; row.pt += 3 * sign; } else if (g1 < g2) row.p += sign; else { row.n += sign; row.pt += sign; } };
  res(old[0], old[1], th, -1); res(old[1], old[0], ta, -1); res(nw[0], nw[1], th, 1); res(nw[1], nw[0], ta, 1);
  const my = LM.mySide, gfO = old[my], gaO = old[1 - my], gfN = nw[my], gaN = nw[1 - my];
  const co = S.coach, ss = co.ss, cls = (a, b) => a > b ? 'v' : a < b ? 'p' : 'n';
  ss[cls(gfO, gaO)]--; ss[cls(gfN, gaN)]++; ss.gf += gfN - gfO; ss.gs += gaN - gaO;
  const rec = S.myRes.slice().reverse().find(r => r.week === LM.week && r.season === LM.season && r.coach); if (rec) { rec.gf = gfN; rec.ga = gaN; }
  const mv = { v: 6, n: 0, p: -6 };
  if (co.team) co.team.morale = clamp(co.team.morale - mv[cls(gfO, gaO)] + mv[cls(gfN, gaN)], 10, 100);
  if (co.board) co.board.conf = clamp(co.board.conf + ({ v: 2.5, n: 0, p: -2.8 }[cls(gfN, gaN)] - { v: 2.5, n: 0, p: -2.8 }[cls(gfO, gaO)]), 0, 100);
}
