/* Novanta — la partita in 2D (V.0.12.0, V.0.12.1)
   La tua partita (campionato, coppe, playoff e playout) si gioca minuto per minuto, con la stessa media gol di prima:
   tiri, parate, pali, angoli, falli, cartellini, cambi (anche degli avversari).
   Si guarda dal vivo dopo "Continua", prima di vedere il risultato, su un campo visto dall'alto; a velocità variabile o solo le azioni salienti.
   Da primo allenatore, mentre guardi, cambi mentalità e fai le sostituzioni: il resto della partita si rigioca
   (e in coppa può cambiare chi passa il turno). I marcatori della cronaca sono quelli delle statistiche della rosa. */

/* ---------- motore minuto per minuto ---------- */
const SPG = 8.5;                       // tiri per gol
function lmRng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function lmLambdas(sh, sa, neutral) { const d = (sh - sa) / 9; return neutral ? [clamp(1.27 + 0.5 * d, 0.15, 6), clamp(1.27 - 0.5 * d, 0.15, 6)] : [clamp(1.4 + 0.5 * d, 0.15, 6), clamp(1.15 - 0.5 * d, 0.12, 6)]; }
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
// V.0.25.1: i tempi dell'attività di base (fino agli Esordienti): ogni tempo è una partita a sé; vinto = 1 punto, pareggio = 1 punto a testa
function lmTempi(M, k) {
  const tg = [[0, 0], [0, 0], [0, 0]]; M.ev.forEach(e => { if (e.t === 'gol' && e.k <= (k == null ? 999 : k)) tg[Math.min(2, Math.floor(e.k / 30))][e.s]++; });
  const cur = k == null ? 3 : Math.min(2, Math.floor(k / 30)), pts = [0, 0];
  tg.forEach((g, i) => { if (k != null && i >= cur && !(k >= M.len - 1 && i === 2)) return; if (g[0] > g[1]) pts[0]++; else if (g[1] > g[0]) pts[1]++; else { pts[0]++; pts[1]++; } });
  return { tg, pts, cur };
}
function lmMinLab(M, k) {
  if (M.tl) { const t = Math.min(2, Math.floor(k / 30)); return (t + 1) + '° t. ' + (Math.floor((k - t * 30) / 30 * M.tl) + 1) + "'"; } const h1 = 45 + M.st[0]; if (k < h1) return k < 45 ? (k + 1) + "'" : '45+' + (k - 44) + "'"; const k2 = k - h1; return k2 < 45 ? (k2 + 46) + "'" : '90+' + (k2 - 44) + "'"; }
function liveMatch(sh, sa, neutral, tl) {
  // tl: attività di base, tre tempi da tl minuti veri (niente recupero); la partita resta di 90 «minuti» di gioco, 30 per tempo
  const M = { lam: lmLambdas(sh, sa, neutral), mod: [1, 1], st: tl ? [0, 0] : [rint(1, 3), rint(2, 6)], seed: (R() * 1e9) | 0, ev: [] };
  if (tl) M.tl = tl;
  M.len = 90 + M.st[0] + M.st[1];
  lmPlay(M, 0);
  if (tl) M.ev.forEach(e => { if (e.c) delete e.c; });   // attività di base: niente cartellini
  return M;
}

/* ---------- squadre, formazioni, nomi ---------- */
// i club stranieri delle coppe europee: nome e colori per maglie e stemma
const LM_FC = {}, LM_COL = [['#ffffff', '#1d3c8c'], ['#c8102e', '#ffffff'], ['#0b2a6b', '#e4b021'], ['#111111', '#ffffff'], ['#2f8f3a', '#ffffff'], ['#6cabdd', '#ffffff'], ['#f2c200', '#111111'], ['#7a1b2c', '#7fb3e6'], ['#5b2a86', '#ffffff'], ['#ff7a00', '#111111'], ['#e30613', '#111111'], ['#003da5', '#e30613']];
function lmClub(id, LM) {
  if (LM && LM.sqN && LM.sqN[id]) { const c = club(id); return c ? Object.assign({}, c, { name: LM.sqN[id] }) : c; }
  if (typeof id !== 'string') return club(id);
  if (LM_FC[id]) return LM_FC[id];
  const i = +id.slice(1), f = FOREIGN[i];
  return LM_FC[id] = { id: 'F' + i, name: f[0], col: LM_COL[(i * 7) % LM_COL.length], tier: 0, founded: 1890 + (i * 13) % 80, str: f[2], city: f[0].split(' ')[0] };
}
function lmSlots(mod, n, gk) {
  const lines = (mod || '4-4-2').split('-').map(Number), rows = (gk ? [1] : []).concat(lines), out = [];
  rows.forEach((cnt, ri) => { for (let ci = 0; ci < cnt; ci++) out.push({ ri, ci, rn: cnt, R: rows.length, r: gk && ri === 0 ? 'P' : ri <= (gk ? 1 : 0) ? 'D' : ri === rows.length - 1 ? 'A' : 'C' }); });
  return out.slice(0, n);
}
function lmBase(q) { const pr = q.R > 1 ? q.ri / (q.R - 1) : 0.5; return { x: q.r === 'P' ? 4 : 14 + pr * 34, y: (q.ci + 1) / (q.rn + 1) * 68 }; }
function lmTeam(list) {
  const nums = typeof shirtNumbers === 'function' ? shirtNumbers(list.map(x => ({ id: x.id, r: x.r, me: x.me }))) : {};
  return list.map((x, i) => {
    // dalle coordinate della tattica (0-100 su tutto il campo) a quelle del blocco squadra
    // ax/dx: profondità 0-100 nella propria metà di riferimento (0 = la tua porta), ay/dy: larghezza in metri
    if (x.ax != null) { const cy = v => v / 100 * 68;
      return { id: x.id, n: x.n, r: x.r, me: !!x.me, num: x.num || nums[x.id] || i + 1, ax: x.ax, ay: cy(x.ay), dx: x.dx, dy: cy(x.dy), hist: [] }; }
    const b = lmBase(x), v = x.r === 'P' ? 4 : 15 + (b.x - 14) / 34 * 58;
    return { id: x.id, n: x.n, r: x.r, me: !!x.me, num: nums[x.id] || i + 1, ax: v, ay: 34 + (b.y - 34) * 1.08, dx: v, dy: 34 + (b.y - 34) * 0.82, hist: [] }; });
}
// chi occupa quel posto al minuto k (dopo i cambi)
function slotAt(q, k) { let o = q; (q.hist || []).forEach(h => { if (h.k <= k) o = h; }); return o; }
function lmFmtOf() {
  if (S.mode === 'coach' && S.coach.job) return Object.assign({ gk: true }, jobFormat());
  const f = S.lastLineup && S.lastLineup.fmt; if (f) return Object.assign({}, f, { gk: f.gk != null ? f.gk : f.n > 3 });
  return { n: 11, mod: '4-4-2', gk: true };
}
function lmPool(cid, n) {
  // giocatori dell'avversario: dall'anagrafe se c'è, altrimenti nomi inventati (sempre gli stessi per quella squadra e stagione)
  if (n === 11 && typeof dbOn === 'function' && dbOn()) { const l = rosterOf(cid).filter(x => !(typeof ntAway === 'function' && ntAway(x))).sort((a, b) => b.ovr - a.ovr); if (l.length >= 14) return l.map(x => ({ id: 'o' + x.id, n: x.cognome, r: x.ruolo })); }
  const rng = lmRng((typeof cid === 'string' ? 5000 + +cid.slice(1) : cid) * 977 + S.season * 13), out = [];
  // la nazionalità della squadra decide i cognomi (club stranieri delle coppe e dei campionati esteri)
  const nat = typeof cid === 'string' ? FOREIGN[+cid.slice(1)][1] : (club(cid) || {}).nat, used = new Set();
  const sur = () => { for (let k = 0; k < 6; k++) { const n = (typeof natSurname === 'function' && natSurname(nat, rng)) || COGNOMI[Math.floor(rng() * COGNOMI.length)]; if (!used.has(n) || k === 5) { used.add(n); return n; } } };
  ['P', 'P', 'D', 'D', 'D', 'D', 'D', 'D', 'C', 'C', 'C', 'C', 'C', 'C', 'A', 'A', 'A', 'A', 'C', 'D'].forEach((r, i) => out.push({ id: 'g' + cid + '_' + i, n: sur(), r }));
  return out;
}
function lmOppList(cid, fmt) {
  const c = lmClub(cid), cm = (typeof coachOfClub === 'function' && typeof dbOn === 'function' && dbOn() && coachOfClub(cid, 'S')) || null;
  const slots = lmSlots(fmt.n === 11 ? ((cm && cm.mod) || c.mod || '4-4-2') : fmt.mod, fmt.n, fmt.gk !== false);
  let pool = lmPool(cid, fmt.n);
  const list = slots.map(q => { const x = pool.find(z => z.r === q.r) || pool[0]; pool = pool.filter(z => z !== x); return Object.assign({}, q, x); });
  return { list, bench: pool };
}
function lmMyList(fmt) {
  if (S.mode === 'coach') {
    if (!S.coach.job || !S.coach.team) return null;   // esonerato proprio in quella partita
    const t = S.coach.team;
    if (jobFormat().n === 11 && typeof tacSlots === 'function') {      // le tue due disposizioni, con le posizioni che hai scelto
      const sl = tacSlots(t), xi = tacXI(t, false), bench = tacBench(t, xi);
      return { list: sl.map((s, i) => xi[i] && { id: xi[i].id, n: xi[i].cognome, r: PG_R[SLOT_G[s.ca]] || xi[i].ruolo, ax: s.ax, ay: s.ay, dx: s.dx, dy: s.dy, num: xi[i].num }).filter(Boolean),
        bench: bench.map(x => ({ id: x.id, n: x.cognome, r: x.ruolo, num: x.num })) };
    }
    const xi = typeof availableXI === 'function' ? availableXI(false).filter(Boolean) : [], slots = lmSlots(jobFormat().mod, xi.length, true);
    return { list: xi.map((x, i) => Object.assign({}, slots[i] || { ri: 1, ci: i, rn: 11, R: 4 }, { id: x.id, n: x.cognome, r: x.ruolo })), bench: [] };
  }
  const lu = S.lastLineup; if (!lu) return null;
  const rows = (fmt.gk ? [1] : []).concat(fmt.mod.split('-').map(Number));
  const ord = { P: 0, D: 1, C: 2, A: 3 }, st = lu.starters.slice().sort((a, b) => ord[a.r] - ord[b.r]);
  const slots = lmSlots(fmt.mod, st.length, fmt.gk);
  const one = (x, i) => ({ id: x.me ? 'me' : (x.id || 'm' + i), n: x.me ? S.player.cognome : (x.cognome || x.n || '?'), r: x.r, me: !!x.me });
  return { list: st.map((x, i) => Object.assign({}, x.ri != null && x.pos ? { ri: x.ri, ci: x.ci, rn: x.rn, R: rows.length } : slots[i], one(x, i))), bench: (lu.bench || []).map(one) };
}
// costruisce la partita da guardare (campionato o coppa)
function lmMake(o) {
  // o: { M, mine, opp, home, comp, compId, rec, starter, cupRef, post }
  const fmt = lmFmtOf(), rng = lmRng(o.M.seed);
  let my = S.mode === 'exec' ? null : lmMyList(fmt);
  if (!my || !my.list.length) { const x = lmOppList(o.mine, fmt); my = { list: x.list.map(z => Object.assign(z, { id: 'h' + z.id })), bench: x.bench.map(z => Object.assign(z, { id: 'h' + z.id })) }; }
  if (S.mode === 'exec' && typeof dsLineup === 'function') dsLineup(my, !o.compId);   // le richieste e le indicazioni del DS al mister
  const op = lmOppList(o.opp, Object.assign({}, fmt, { n: my.list.length }));
  const exIds = typeof exMatch === 'function' && !o.base ? exMatch(o.opp, op.list.concat(op.bench || []).map(z => z.id)) : [];   // ex compagni nella squadra avversaria
  if (typeof lmIni === 'function') { lmIni(my.list.concat(my.bench || [])); lmIni(op.list.concat(op.bench || [])); }   // omonimi: iniziale del nome
  const hid = o.home ? o.mine : o.opp, aid = o.home ? o.opp : o.mine, mySide = o.home ? 0 : 1;
  const T = o.home ? [lmTeam(my.list), lmTeam(op.list)] : [lmTeam(op.list), lmTeam(my.list)];
  const benches = o.home ? [my.bench, op.bench] : [op.bench, my.bench];
  { const cb = typeof compById === 'function' ? compById(o.compId) : null;   // V.0.25.0: nell'attività di base (fino agli Esordienti) numeri progressivi: titolari da 1, poi la panchina
    if (cb && cb.kind === 'youth' && cb.base) T.forEach((t, s) => { t.forEach((q, i) => q.num = i + 1); (benches[s] || []).forEach((b, j) => b.num = t.length + 1 + j); }); }
  const bn = benches.map(b => b.slice(0, 12).map(x => ({ n: x.n, r: x.r, num: x.num || '' })));   // la panchina com'era al fischio d'inizio
  const kh = typeof kitFor === 'function' ? kitFor(lmClub(hid), lmClub(aid), true) : 'home', ka = typeof kitFor === 'function' ? kitFor(lmClub(aid), lmClub(hid), false) : 'away';
  const rc = S.mode === 'coach' || S.mode === 'exec' ? null : o.rec;   // da allenatore o dirigente non sei tu in campo
  const ycp = typeof compById === 'function' ? compById(o.compId) : null, yth = !!(ycp && ycp.kind === 'youth');
  const LM = { season: S.season, week: S.week, comp: o.comp, compId: o.compId, h: hid, a: aid, mySide, M: o.M, T, kits: [kh, ka], seen: 0, mode: S.mode || 'player', fmt, yth, mine: o.mine,
    rec: rc ? { voto: rc.voto, g: rc.g || 0, a: rc.a || 0, mins: rc.mins || 0, played: !!rc.played, starter: !!o.starter, yc: !!rc.yc, rc: !!rc.rc, why: rc.why || '' } : null,
    coach: S.mode === 'coach' && S.coach.job && S.coach.job.role === 'capo' && S.coach.job.team === 'S' && !o.post, cupRef: o.cupRef || null, post: !!o.post, subs: [], ment: 'eq', base: !!o.base, bn, mid: S._mid ? 1 : 0 };
  if (LM.mode === 'coach' && !(S.coach.job && S.coach.job.role === 'capo') && o.compId) LM.coach = false;
  LM.ex = exIds;
  // V.0.25.2: sei titolare ma la formazione viene dall'anagrafe (coppe): prendi il posto di chi ha il tuo ruolo
  if (LM.rec && LM.rec.played && o.starter && !T[mySide].some(x => x.me) && S.player) {
    const gk = S.player.ruolo === 'P', q = gk ? T[mySide].find(x => x.r === 'P') : (T[mySide].find(x => x.r === S.player.ruolo && x.r !== 'P') || T[mySide].find(x => x.r !== 'P'));   // V.0.84.0: il portiere va in porta
    if (q) { q.id = 'me'; q.n = S.player.cognome; q.me = true; if (S.player.num) q.num = S.player.num; }
  }
  // tu che entri dalla panchina
  const me = T[mySide].findIndex(x => x.me);
  if (LM.rec && LM.rec.played && me < 0 && !LM.base) {
    const k = Math.max(46, o.M.len - LM.rec.mins), cand = T[mySide].map((q, i) => i).filter(i => S.player.ruolo === 'P' ? T[mySide][i].r === 'P' : T[mySide][i].r !== 'P');   // V.0.84.0: il portiere entra solo al posto del portiere
    const i = cand.find(i => T[mySide][i].r === S.player.ruolo) ?? cand[cand.length - 1];
    const q = T[mySide][i]; LM.subs.push({ k, s: mySide, out: q.n, inN: S.player.cognome, inMe: 1 });
    q.hist.push({ k, id: 'me', n: S.player.cognome, num: S.player.num || 99, me: true, r: q.r });
  } else if (LM.rec && LM.rec.played && me >= 0 && LM.rec.mins < 85 && !LM.base) {
    const b = benches[mySide].find(x => x.r === T[mySide][me].r) || benches[mySide][0];
    if (b) { benches[mySide] = benches[mySide].filter(x => x !== b); T[mySide][me].hist.push({ k: LM.rec.mins, id: b.id, n: b.n, num: 12 + LM.subs.length, r: T[mySide][me].r }); LM.subs.push({ k: LM.rec.mins, s: mySide, out: S.player.cognome, inN: b.n, outMe: 1 }); }
  }
  if (LM.base) lmBaseRotation(LM, benches, o.tempi, rng);
  // cambi automatici: gli avversari sempre, la tua squadra solo se non sei tu l'allenatore
  for (let s = 0; s < 2; s++) {
    if (LM.base || (s === mySide && LM.mode === 'coach' && LM.coach)) continue;
    const n = Math.min(rint(2, 4), typeof rulesMaxSubs === 'function' ? rulesMaxSubs() : 5), ks = Array.from({ length: n }, () => rint(55, 86)).sort((a, b) => a - b);
    ks.forEach((k, j) => {
      const cand = T[s].map((q, i) => i).filter(i => T[s][i].r !== 'P' && !slotAt(T[s][i], 999).me && !T[s][i].hist.length && !(s === mySide && T[s][i].me));
      const bs = benches[s].filter(x => !x.me);   // V.0.34.0: tu entri solo quando lo dice il tuo tabellino (prima potevi entrare due volte)
      if (!cand.length || !bs.length) return;
      const i = cand[Math.floor(rng() * cand.length)], q = T[s][i], b = bs.find(x => x.r === q.r) || bs[0];
      benches[s] = benches[s].filter(x => x !== b);
      const usedN = new Set(T[s].flatMap(z => [z.num].concat((z.hist || []).map(h => h.num)))); let nn = b.num && !usedN.has(b.num) ? b.num : 12; while (usedN.has(nn)) nn++;   // numeri di maglia diversi da chi è già in campo
      q.hist.push({ k, id: b.id, n: b.n, num: nn, r: q.r });
      LM.subs.push({ k, s, out: q.n, inN: b.n });
    });
  }
  lmNames(LM, 0);
  return LM;
}
// attività di base: chi è in panchina gioca tutto il secondo tempo al posto dei titolari; nel terzo tornano i titolari (o li sceglie il mister)
function lmBaseRotation(LM, benches, tempi, rng) {
  LM.tempi = 1;
  for (let s = 0; s < 2; s++) {
    const T = LM.T[s], mineSide = s === LM.mySide && LM.mode !== 'coach' && LM.mode !== 'exec';
    let B = (benches[s] || []).slice();
    const meB = mineSide ? B.find(x => x.me) : null;
    if (meB && !(tempi && tempi[1])) B = B.filter(x => x !== meB);
    const meS = mineSide ? T.findIndex(q => q.me) : -1;
    const order = T.map((q, i) => i).filter(i => T[i].r !== 'P' || B.some(b => b.r === 'P'));
    if (meS >= 0) { order.splice(order.indexOf(meS), 1); order.unshift(meS); }   // tu titolare: il secondo tempo lo guardi dalla panchina
    const repl = [];
    for (const i of order) { if (!B.length) break; const q = T[i], b = B.find(x => x.r === q.r) || B.find(x => x.r !== 'P') || B[0]; B = B.filter(x => x !== b);
      q.hist.push({ k: 30, id: b.me ? 'me' : b.id, n: b.n, num: b.num, r: q.r, me: !!b.me }); LM.subs.push({ k: 30, s, out: q.me ? (S.player ? S.player.cognome : '') : q.n, outMe: q.me ? 1 : 0, inN: b.n, inMe: b.me ? 1 : 0 }); repl.push([i, b]); }
    // terzo tempo: tornano i titolari, salvo le scelte che riguardano te
    repl.forEach(([i, b]) => { const q = T[i]; let back = true;
      if (q.me && tempi && !tempi[2]) back = false; if (b.me && tempi && tempi[2]) back = false;
      if (!q.me && !b.me && rng() < 0.3) back = false;   // il mister lascia in campo qualcuno di quelli entrati
      if (back) { q.hist.push({ k: 60, id: q.me ? 'me' : q.id, n: q.n, num: q.num, r: q.r, me: !!q.me }); LM.subs.push({ k: 60, s, out: b.me ? (S.player ? S.player.cognome : '') : b.n, outMe: b.me ? 1 : 0, inN: q.n, inMe: q.me ? 1 : 0 }); } });
  }
}
// partita di campionato (chiamata dopo processPlayerMatch, coachMatch o execMatch)
function lmBuild(pm, rec) {
  const r = pm && pm.result; if (!r || !r.live) return;
  const comp = compById(pm.compId);
  const LM = lmMake({ M: r.live, mine: pm.clubId, opp: r.opp, home: r.home, comp: comp ? comp.name : r.comp, compId: pm.compId, rec, starter: !!pm.starter, base: comp && comp.kind === 'youth' && comp.base, tempi: pm.tempi });
  if (typeof sqLM === 'function' && LM.base !== false) sqLM(LM, pm);   // V.0.25.6: le squadre dell'annata (A, B, C… o i colori)
  if (LM.mode === 'coach') lmCoachGoals(LM, 1, 0);
  lmPush(LM);
}
function lmPush(LM) {
  const key = S.season + ':' + S.week;
  if (S.lmKey !== key) { S.lmKey = key; S.weekMatches = []; S.lmSel = 0; }
  if (S.lastMatch && S.weekMatches[S.lmSel] && S.lastMatch.week === S.week) S.weekMatches[S.lmSel] = S.lastMatch;
  S.weekMatches.push(LM); S.lmSel = S.weekMatches.length - 1; S.lastMatch = LM;
  if (typeof lmArchive === 'function') lmArchive(LM);
}
function lmSelect(i) {
  if (!S.weekMatches || !S.weekMatches[i]) return;
  S.weekMatches[S.lmSel] = S.lastMatch; S.lmSel = i; S.lastMatch = S.weekMatches[i]; LMV.seenKey = '';
}
// marcatori, assist, ammoniti dal minuto "from": coerenti con il tuo tabellino (gol, assist, cartellini, minuti)
function lmNames(LM, from) {
  const M = LM.M, rng = lmRng(M.seed + 7 + from);
  const pickW = (side, w, k) => { const l = LM.T[side].map((q, i) => i).filter(i => !slotAt(LM.T[side][i], k).me); const ws = l.map(i => w[LM.T[side][i].r] || 0.1), tot = ws.reduce((a, b) => a + b, 0); let q = rng() * tot; for (let j = 0; j < l.length; j++) { q -= ws[j]; if (q <= 0) return l[j]; } return l[0]; };
  const mySlot = LM.T[LM.mySide].findIndex(q => q.me || (q.hist || []).some(h => h.me)), rc = LM.rec;
  const onPitch = k => mySlot >= 0 && slotAt(LM.T[LM.mySide][mySlot], k).me;
  let myG = rc && rc.played ? rc.g : 0, myA = rc && rc.played ? rc.a : 0;
  M.ev.forEach(e => { if (e.p != null && e.k < from) { if (e.s === LM.mySide && e.t === 'gol' && e.p === mySlot && onPitch(e.k)) myG--; if (e.as === mySlot && e.s === LM.mySide && onPitch(e.k)) myA--; } });
  const mine = M.ev.filter(e => e.k >= from && e.t === 'gol' && e.s === LM.mySide && onPitch(e.k));
  // i tuoi gol sui gol della squadra quando eri in campo
  shuffle(mine.slice()).forEach(e => { if (myG > 0) { e.p = mySlot; myG--; } });
  M.ev.forEach(e => {
    if (e.x) return;   // V.0.88.0: le note non hanno un giocatore
    if (e.k < from || (e.p != null && e.p === mySlot && e.t === 'gol')) { if (e.t === 'gol' && e.p === mySlot && e.as == null && rng() < 0.7) { const a = pickW(e.s, { A: 2, C: 3, D: 1, P: 0.05 }, e.k); if (a !== e.p) e.as = a; } return; }
    if (e.t === 'gol') {
      e.p = pickW(e.s, { A: 5, C: 2.2, D: 0.7, P: 0.02 }, e.k);
      if (e.s === LM.mySide && myA > 0 && onPitch(e.k)) { e.as = mySlot; myA--; }
      else if (rng() < 0.7) { const a = pickW(e.s, { A: 2, C: 3, D: 1, P: 0.05 }, e.k); if (a !== e.p) e.as = a; }
    } else if (e.t === 'fallo' && e.c) e.p = pickW(e.s, { D: 3, C: 2, A: 1, P: 0.1 }, e.k);
    else if (e.t !== 'ang') {
      e.p = pickW(e.s, { A: 4, C: 2.5, D: 0.8, P: 0 }, e.k);
      // anche tu tiri, colpisci pali e ti fai parare i tiri: più spesso se sei un attaccante e se stai giocando bene
      if (e.s === LM.mySide && onPitch(e.k) && e.t !== 'fallo') { const r = LM.T[LM.mySide][mySlot].r, v = rc && rc.voto ? rc.voto : 6;
        if (rng() < ({ A: 0.24, C: 0.13, D: 0.05, P: 0 }[r] || 0.1) * (1 + (v - 6) * 0.35)) e.p = mySlot; }
    }
  });
  // il tuo cartellino
  if (from === 0 && rc && (rc.yc || rc.rc) && mySlot >= 0 && rc.played) {
    const ks = []; for (let k = 1; k < M.len; k++) if (onPitch(k)) ks.push(k);
    if (ks.length) { M.ev.push({ k: ks[Math.floor(rng() * ks.length)], s: LM.mySide, t: 'fallo', c: rc.rc ? 'r' : 'y', p: mySlot }); M.ev.sort((a, b) => a.k - b.k); }
  }
}
function lmPName(LM, s, i, k) { if (i == null || !LM.T[s][i]) return ''; const o = slotAt(LM.T[s][i], k); return o.me ? (S.player && S.player.cognome ? S.player.cognome + ' (tu)' : 'Tu') : o.n; }
// da allenatore: i gol della cronaca vanno nelle statistiche della rosa
function lmCoachGoals(LM, sign, from) {
  const t = S.coach && S.coach.team; if (!t) return;
  LM.M.ev.forEach(e => { if (e.t !== 'gol' || e.s !== LM.mySide || e.k < from) return; const id = slotAt(LM.T[LM.mySide][e.p], e.k).id, x = t.roster.find(z => z.id === id); if (x) x.gol = Math.max(0, x.gol + sign); });
}

/* ---------- il pallone: azioni, passaggi, tiri (deterministici per la stessa partita) ---------- */
function lmBall(LM) {
  const M = LM.M, rng = lmRng(M.seed + 1), T = M.len * 60, H1 = (45 + M.st[0]) * 60;
  const kf = [], push = (t, x, y, s, h, f) => kf.push({ t, x, y, s, h, f });
  const evT = M.ev.filter(e => (e.t !== 'fallo' || e.c) && !e.x).map(e => Object.assign({ at: e.k * 60 + 8 + Math.floor(rng() * 44) }, e));
  const pos = (s, i, bx) => lmPos(LM, s, i, bx, 0, s);   // chi ha la palla gioca nella sua forma d'attacco
  let t = 0, s = 0, h = LM.T[0].length - 1, bx = 52.5, by = 34, ei = 0;
  push(0, 52.5, 34, 0, h);
  const passTo = (side, dt, i) => { const p = pos(side, i, bx); t += dt; h = i; bx = p.x; by = p.y; push(t, bx, by, side, h); };
  const pass = (side, dt, adv) => {
    const tm = LM.T[side], dir = side === 0 ? 1 : -1;
    const c = tm.map((q, i) => { const p = pos(side, i, bx); const prog = (p.x - bx) * dir; return { i, p, w: q.r === 'P' && adv > 0 ? 0.02 : Math.max(0.05, 1 + prog / 15 * adv) / (1 + Math.hypot(p.x - bx, p.y - by) / 30) }; }).filter(o => o.i !== h);
    const tot = c.reduce((a, o) => a + o.w, 0); let q = rng() * tot, o = c[0]; for (const z of c) { q -= z.w; if (q <= 0) { o = z; break; } }
    passTo(side, dt, o.i);
  };
  const half2 = () => { t = H1 + 1; s = 1; h = LM.T[1].length - 1; bx = 52.5; by = 34; push(t, bx, by, s, h, 'ko'); };
  let didHalf = false;
  while (t < T - 5) {
    if (!didHalf && t >= H1 - 4) { push(H1 - 2, bx, by, s, h); didHalf = true; half2(); continue; }
    const e = evT[ei];
    if (e && e.at <= t) { ei++; continue; }
    if (e && e.at - t < 22 && !(e.at > H1 && t < H1)) {
      if (e.t === 'fallo') { t = e.at; push(t, bx, by, s, h, 'fallo'); t += 6; push(t, bx, by, s, h); ei++; continue; }
      if (s !== e.s) { t = Math.max(t + 1, e.at - 18); s = e.s; h = pickNear(s); push(t, bx, by, s, h, 'rec'); }
      while (e.at - t > 6) pass(s, Math.min(e.at - t - 4, 3 + rng() * 3), 2.2);
      if (e.p != null && e.p !== h && e.t !== 'ang') passTo(s, Math.max(1, e.at - t - 1), e.p);   // la palla arriva a chi tira
      const gx = s === 0 ? 105 : 0;
      if (e.t === 'ang') {   // V.0.81.0: l'angolo con lo schema (primo palo, secondo palo, dischetto, corto), e il gol di testa se arriva
        t = e.at; const cy = rng() < 0.5 ? 0.5 : 67.5, X = x => gx === 105 ? x : 105 - x, sch = typeof lmSchOf === 'function' ? lmSchOf(LM, s, rng) : null, P = typeof lmSchPath === 'function' && sch ? lmSchPath(sch, cy, rng) : null;
        const nx = evT[ei + 1], spg = nx && nx.t === 'gol' && nx.sp && nx.s === s && nx.k === e.k;
        if (!P) { push(t, X(104.5), cy, s, -1, 'ang'); t += 7; push(t, X(96), 30 + rng() * 8, s, -1, 'cross'); t += 2; s = 1 - s; h = 0; bx = X(99); by = 34; push(t, bx, by, s, h); ei++; continue; }
        const wp = P.wp.map(([x, y]) => [X(x), y]), run = P.run.map(r => r.map(([x, y]) => [X(x), y]));
        const t0 = t; push(t, X(104.5), cy, s, -1, 'ang'); Object.assign(kf[kf.length - 1], { sch, wp, run, t0 }); t += 4; push(t, X(104.5), cy, s, -1, 'ang'); Object.assign(kf[kf.length - 1], { sch, wp, run, t0 });
        for (let j = 0; j < P.wp.length; j++) { const last = j === P.wp.length - 1; t += P.dt[j]; push(t, wp[j][0], wp[j][1], s, -1, last && spg ? 'tiro' : last ? 'cross' : 'pass'); Object.assign(kf[kf.length - 1], { run, t0 }); }
        if (spg) { t += 0.9; push(t, X(105.8), 30.5 + rng() * 7, s, -1, 'gol'); t += 25; s = 1 - s; h = LM.T[s].length - 1; bx = 52.5; by = 34; push(t, bx, by, s, h, 'ko'); ei += 2; continue; }
        t += 2; s = 1 - s; h = 0; bx = X(97); by = 34 + (rng() - 0.5) * 16; push(t, bx, by, s, h); ei++; continue; }
      t = Math.max(t + 0.5, e.at); push(t, bx, by, s, h, 'tiro');
      t += 1.2;
      if (e.t === 'gol') { push(t, gx === 105 ? 105.8 : -0.8, 30.5 + rng() * 7, s, -1, 'gol'); t += 25; s = 1 - s; h = LM.T[s].length - 1; bx = 52.5; by = 34; push(t, bx, by, s, h, 'ko'); }
      else if (e.t === 'parata') { push(t, gx === 105 ? 101.5 : 3.5, 31 + rng() * 6, 1 - s, 0, 'parata'); s = 1 - s; h = 0; bx = gx === 105 ? 101.5 : 3.5; by = 34; t += 4; push(t, bx, by, s, h); }
      else if (e.t === 'palo') { push(t, gx === 105 ? 104.7 : 0.3, rng() < 0.5 ? 30.4 : 37.6, s, -1, 'palo'); t += 1; bx = gx === 105 ? 95 : 10; by = 25 + rng() * 18; s = rng() < 0.5 ? s : 1 - s; h = pickNear(s); push(t, bx, by, s, h); }
      else { push(t, gx === 105 ? 106 : -1, rng() < 0.5 ? 26 + rng() * 2 : 40 + rng() * 2, s, -1, 'fuori'); t += 8; s = 1 - s; h = 0; bx = gx === 105 ? 99.5 : 5.5; by = 34; push(t, bx, by, s, h, 'rinvio'); }
      ei++; continue;
    }
    const keep = s === 0 ? M.poss : 1 - M.poss;
    if (rng() < 0.16 * (1.1 - keep)) { s = 1 - s; h = pickNear(s); const p = pos(s, h, bx); t += 1.5 + rng() * 2; bx = (bx + p.x) / 2; by = (by + p.y) / 2; push(t, bx, by, s, h, 'rec'); }
    else pass(s, 2 + rng() * 3.5, 0.5);
    if ((s === 0 && bx > 88) || (s === 1 && bx < 17)) { pass(s, 2.5, -1.5); }
  }
  push(T, bx, by, s, h, 'fine');
  return kf;
  function pickNear(side) { let b = 1, bd = 1e9; LM.T[side].forEach((q, i) => { if (q.r === 'P') return; const p = pos(side, i, bx), d = Math.hypot(p.x - bx, p.y - by); if (d < bd) { bd = d; b = i; } }); return b; }
}
function lmPos(LM, s, i, bx, t, poss) {
  // tutto nel riferimento della squadra (0 = la sua porta, 105 = quella avversaria), poi si gira per la squadra di destra
  const q = LM.T[s][i], own = s === 0 ? bx : 105 - bx, gk = q.r === 'P';
  if (q.ax == null) { q.ax = q.dx = gk ? 4 : 15 + ((q.bx || 30) - 14) / 34 * 58; q.ay = 34 + ((q.by || 34) - 34) * 1.08; q.dy = 34 + ((q.by || 34) - 34) * 0.82; }   // partite salvate con la versione precedente
  let d, y;
  if (gk) { d = 4 + (own - 52.5) * 0.07; y = 34; }
  else if (LMV.pre) { d = 7 + (q.ax + q.dx) / 2 * 0.42; y = (q.ay + q.dy) / 2; let x = d; if (s === 1) { x = 105 - x; y = 68 - y; } return { x: clamp(x, 1.5, 103.5), y: clamp(y, 3, 65) }; }   // prima del fischio: schierati nella propria metà
  else if (poss == null) { d = 6 + (q.ax + q.dx) / 2 * 0.72 + (own - 52.5) * 0.3; y = (q.ay + q.dy) / 2; }        // palla ferma: blocco a metà
  else if (poss === s) { d = 18 + q.ax * 0.85 + (own - 50) * 0.4; y = 34 + (q.ay - 34) * 1.04; }               // con la palla: si sale e ci si allarga
  else { d = 8 + q.dx * 0.6 + (own - 45) * 0.45; y = 34 + (q.dy - 34) * 0.86; }                                 // senza palla: corti, stretti e verso la palla
  if (!gk) { d += Math.sin(t / 6 + i * 1.7 + s) * 1.3; y += Math.cos(t / 7.5 + i * 2.3 + s * 3) * 1.6; d = clamp(d, 8, 97); }
  let x = d; if (s === 1) { x = 105 - x; y = 68 - y; }
  return { x: clamp(x, 1.5, 103.5), y: clamp(y, 1.5, 66.5) };
}

/* ---------- vista ---------- */
const LMV = { play: true, speed: 'hl', hold: 0, jump: 0, t: 0, last: 0, raf: 0, kf: null, kfKey: '', seenKey: '' };
function lmWatch() { return !S.opts || S.opts.watch !== false; }   // di default si guarda dal vivo
function lmStats(LM, k) {
  const ev = LM.M.ev.filter(e => e.k <= k), st = [0, 1].map(() => ({ tiri: 0, porta: 0, ang: 0, falli: 0, y: 0, r: 0, g: 0 }));
  ev.forEach(e => { const z = st[e.s]; if (['gol', 'parata', 'palo', 'fuori'].includes(e.t)) { z.tiri++; if (e.t === 'gol' || e.t === 'parata') z.porta++; } if (e.t === 'gol') z.g++; if (e.t === 'ang') z.ang++; if (e.t === 'fallo') { z.falli++; if (e.c === 'y') z.y++; if (e.c === 'r') z.r++; } });
  return st;
}
// V.0.25.1: come è nato il gol (sempre lo stesso racconto per la stessa partita)
function lmGoalTxt(LM, e) {
  const r = lmRng(LM.M.seed + e.k * 17 + e.s * 5)(), q = LM.T[e.s][e.p] || {}, a = e.as != null ? LM.T[e.s][e.as] : null, nm = i => esc(lmPName(LM, e.s, i, e.k));
  const corner = LM.M.ev.some(z => z.t === 'ang' && z.s === e.s && z.k >= e.k - 1 && z.k <= e.k), foul = LM.M.ev.some(z => z.t === 'fallo' && z.s !== e.s && z.k === e.k);
  if (corner) return pick2(r, [`sugli sviluppi di un calcio d'angolo, colpo di testa${a ? ' sul cross di ' + nm(e.as) : ''}`, `mischia in area dopo l'angolo: il tap-in è vincente`, `angolo${a ? ' battuto da ' + nm(e.as) : ''}, stacco perfetto sul secondo palo`]);
  if (foul && r < 0.45) return pick2(r * 2, ['calcio di rigore: tiro angolato, portiere spiazzato', 'punizione dal limite: palla sopra la barriera, sotto l\'incrocio']);
  if (!a) return pick2(r, ['tiro da fuori area che si infila all\'angolino', 'slalom tra due avversari e diagonale sul secondo palo', 'recupera palla a centrocampo, punta la porta e calcia forte sul primo palo', 'approfitta di un errore in uscita della difesa e deposita in rete', 'conclusione al volo dal limite dell\'area']);
  if (a.r === 'D') return pick2(r, [`cross dalla fascia di ${nm(e.as)} e colpo di testa sul secondo palo`, `sovrapposizione di ${nm(e.as)} sulla fascia, palla tesa in mezzo e piatto sotto porta`]);
  if (a.r === 'C') return pick2(r, [`filtrante di ${nm(e.as)} che taglia la difesa, controllo e tiro`, `uno-due con ${nm(e.as)} al limite e sinistro a giro`, `lancio lungo di ${nm(e.as)}, stop a seguire e tocco sotto all'uscita del portiere`]);
  return pick2(r, [`sponda di ${nm(e.as)} e tiro di prima intenzione`, `${nm(e.as)} si libera sul fondo e mette in mezzo: deve solo spingerla dentro`, `contropiede: ${nm(e.as)} conduce e serve l'accorrente compagno`]);
}
function pick2(r, l) { return l[Math.floor(r * l.length) % l.length]; }
// la cronaca: tutto quello che è successo fino al minuto k, dal più recente (si scorre)
function lmFeed(LM, k) {
  const out = [];
  LM.M.ev.filter(e => e.k <= k).forEach(e => {
    const ml = lmMinLab(LM.M, e.k), team = lmClub(e.s === 0 ? LM.h : LM.a, LM).name, nm = i => esc(lmPName(LM, e.s, i, e.k));
    if (e.x) { if (e.txt) out.push([e.k, `${e.ic || '🔄'} <b>${ml}</b> ${e.s != null ? '<b>' + esc(team) + '</b>: ' : ''}${esc(e.txt)}`, 0]); return; }   // V.0.88.0: le note (tattica che cambia, meteo, carattere)
    if (e.t === 'gol') out.push([e.k, `⚽ <b>${ml}</b> GOL di ${nm(e.p)} (${esc(team)})${e.why ? ' · ' + esc(e.why) : ''}${e.as != null ? ' · assist ' + nm(e.as) : ''}<div class="lm-d">${lmGoalTxt(LM, e)}</div>`, 1]);
    else if (e.t === 'fallo' && e.c) out.push([e.k, `${e.c === 'r' ? '🟥' : '🟨'} <b>${ml}</b> ${e.c === 'r' ? 'espulso' : 'ammonito'} ${nm(e.p)} (${esc(team)})${e.why ? ' · ' + esc(e.why) : ''}`, 0]);
    else if (e.t === 'palo') out.push([e.k, `🥅 <b>${ml}</b> palo di ${nm(e.p)} (${esc(team)})`, 0]);
    else if (e.t === 'parata') out.push([e.k, `🧤 <b>${ml}</b> parata sul tiro di ${nm(e.p)} (${esc(team)})`, 0]);
    else if (e.t === 'fuori') out.push([e.k, `💨 <b>${ml}</b> tiro fuori di ${nm(e.p)} (${esc(team)})`, 0]);
    else if (e.t === 'ang') out.push([e.k, `🚩 <b>${ml}</b> calcio d'angolo per ${esc(team)}`, 0]);
  });
  const myN = S.player ? S.player.cognome : 'tu';
  LM.subs.filter(x => x.k <= k).forEach(x => out.push([x.k, `<span class="ev-ic">${uiIcon('swap')}</span> <b>${lmMinLab(LM.M, x.k)}</b> ${esc(lmClub(x.s === 0 ? LM.h : LM.a, LM).name)}: entra ${x.inMe ? esc(myN) : esc(x.inN)}, esce ${x.outMe ? esc(myN) : esc(x.out || '')}`, 0]));
  if (LM.M.tl) { const T = lmTempi(LM.M, k); [30, 60, LM.M.len].forEach((b, t) => { if (k >= b - (t === 2 ? 1 : 0)) out.push([b - 0.01, `<span class="mute">⏸ Fine del ${t + 1}° tempo: ${T.tg[t][0]}-${T.tg[t][1]}</span>`, 0]); }); }
  else if (k >= 45 + LM.M.st[0]) out.push([45 + LM.M.st[0] - 0.01, `<span class="mute">⏸ Fine del primo tempo</span>`, 0]);
  return out.sort((a, b) => b[0] - a[0]).map(x => `<div class="${x[2] ? 'lm-g' : ''}">${x[1]}</div>`).join('');
}
function lmCanChange(LM) { return LM.coach && !!(S.coach && S.coach.job) && LM.seen < LM.M.len * 60 - 30 && LM.season === S.season && LM.week === S.week && !LM.post && (LM.compId != null || (LM.cupRef && !LM.cupRef.first)); }
function matchView() {
  if (!LMV.spInit) { LMV.spInit = 1; try { LMV.spA = localStorage.getItem('gpc_spA') || '1'; LMV.spB = localStorage.getItem('gpc_spB') || '18'; } catch (x) { } }   // le velocità scelte restano
  const LM = S.lastMatch;
  if (!LM) return `<div class="card"><h2>Partita</h2><p class="mute">Qui guardi le partite della tua squadra in 2D. Gioca la prossima e torna qui.</p>
    <label style="display:flex;align-items:center;gap:6px;width:auto;margin:0"><input type="checkbox" id="lmAuto" style="width:auto" ${lmWatch() ? 'checked' : ''}> guarda la partita dal vivo dopo «Continua»</label></div>`;
  const ch = lmClub(LM.h, LM), ca = lmClub(LM.a, LM);
  const ctrl = lmCanChange(LM);
  const bench = ctrl ? (typeof tacBench === 'function' && jobFormat().n === 11 ? tacBench(S.coach.team, tacXI(S.coach.team, false)) : S.coach.team.roster.filter(x => x.inj === 0)).filter(x => !LM.T[LM.mySide].some(q => slotAt(q, 999).id === x.id || q.id === x.id || (q.hist || []).some(h => h.id === x.id))) : [];
  const tabs = S.weekMatches && S.weekMatches.length > 1 && S.weekMatches.some(x => x.week === LM.week && x.season === LM.season) ? `<div class="row" style="gap:6px;margin-bottom:8px;flex-wrap:wrap">${S.weekMatches.map((x, i) => `<button data-lms="${i}" class="${i === S.lmSel ? 'pri' : ''}">${esc(x.comp)}${x.mid ? ' (mercoledì)' : ''}: ${esc(lmClub(x.h, x).name)} – ${esc(lmClub(x.a, x).name)}</button>`).join('')}</div>` : '';
  const used = LM.subs.filter(x => x.coach).length;
  return `${tabs}<div class="grid lm-grid">
   <div class="card lm-main">
    <div class="lm-score"><span>${crest(ch)} <b>${esc(ch.name)}</b></span><span class="lm-res" id="lmRes">0 - 0</span><span><b>${esc(ca.name)}</b> ${crest(ca)}</span></div>
    <div class="mute" style="text-align:center;font-size:.85rem">${esc(LM.comp)} · <span id="lmMin">0'</span></div>
    ${lmPreKick(LM) ? lmPreHTML(LM) : ''}
    <canvas id="lmCv" width="1050" height="680" style="display:block;width:min(100%, calc(58vh * 1.544));margin:8px auto 0;border-radius:8px;background:#2e7d32"></canvas>
    ${lmPreKick(LM) ? '' : lmCtlHTML(false)}
    ${lmEnded(LM) ? lmPostHTML(LM) : ''}
   </div>
   <div class="card"><h3>Cronaca</h3><div id="lmFeed" class="lm-feed"></div>
     <h3 style="margin-top:12px">Statistiche</h3><div id="lmStats"></div>
     ${lmPreKick(LM) || lmEnded(LM) ? '' : `<h3 style="margin-top:12px">Formazioni e voti <span class="mute" style="font-size:.75rem;font-weight:400">(dal vivo; a fine partita nel riepilogo)</span></h3><div id="lmLine" class="lm-line"></div>`}
     ${lmPreKick(LM) ? '' : LM.rec && LM.rec.played && LM.mode !== 'coach' ? `<h3 style="margin-top:12px">Tu</h3><div id="lmMe"></div>` : LM.rec && LM.mode !== 'coach' && LM.mode !== 'exec' ? `<p class="mute">${LM.rec.why === 'in panchina' ? 'Sei rimasto in panchina senza entrare.' : 'Non hai giocato: ' + esc(LM.rec.why || '') + '.'}</p>` : ''}
     ${ctrl && LMV.ht && Math.abs(LMV.t - LM.M.len * 30) < 1 ? `<div class="card hl" style="margin-top:12px"><h3>Intervallo</h3><p class="mute" style="margin-top:0">Partita ferma: fai i cambi, cambia indicazioni${LM.talk ? '' : ' e parla alla squadra'}, poi riprendi.</p>${typeof stViceTip === 'function' ? stViceTip(LM) : ''}
       ${LM.talk ? `<p>Discorso fatto: ${{ calma: 'calma e concentrazione', car: 'incoraggiamento', urla: 'sfuriata' }[LM.talk]}.</p>` : `<div class="row" style="gap:6px;flex-wrap:wrap"><button data-talk="calma">Calma, teniamo il risultato</button><button data-talk="car">Incoraggia: ci crediamo</button><button data-talk="urla">Sfuriata nello spogliatoio</button></div>`}
       <button class="pri" id="lmResume" style="margin-top:8px">▶ Inizia il secondo tempo</button></div>` : ''}
     ${ctrl ? `<h3 style="margin-top:12px">Dalla panchina</h3>
       <div class="kv"><span>Mentalità</span><span><select id="lmMent" style="width:auto">${[['dif', 'Difensiva'], ['eq', 'Equilibrata'], ['off', 'Offensiva'], ['all', 'Tutti in attacco']].map(([k, n]) => `<option value="${k}" ${LM.ment === k ? 'selected' : ''}>${n}</option>`).join('')}</select></span>
       <span>Pressing</span><span><select id="lmPress" style="width:auto">${[['alto', 'Alto'], ['med', 'Medio'], ['basso', 'Basso, aspettiamoli']].map(([k, n]) => `<option value="${k}" ${(LM.press || 'med') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></span>
       <span>Ritmo</span><span><select id="lmRitmo" style="width:auto">${[['lento', 'Lento, gestiamo palla'], ['norm', 'Normale'], ['veloce', 'Alto, verticalizziamo']].map(([k, n]) => `<option value="${k}" ${(LM.ritmo || 'norm') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></span>
       <span>Cambio</span><span><select id="lmOut" style="width:auto">${LM.T[LM.mySide].map((q, i) => { const o = slotAt(q, 999); return `<option value="${i}">esce ${esc(o.n)} (${q.r})</option>`; }).join('')}</select>
       <select id="lmIn" style="width:auto">${bench.map(x => `<option value="${x.id}">entra ${esc(x.cognome)} (${x.ruolo}, ${Math.round(x.ovr)})</option>`).join('')}</select> <button id="lmSub" ${bench.length && used < rulesMaxSubs() ? '' : 'disabled'}>Cambia (${used}/${rulesMaxSubs()})</button></span></div>
       <div style="margin-top:8px"><b>Urla dalla panchina</b> <span class="mute" style="font-size:.8rem">(valgono dieci minuti; più efficaci se sai motivare; al massimo 5 a partita)</span><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:4px">${Object.entries(LM_SHOUT).map(([k, v]) => `<button data-shout="${k}" ${LM.shK || (LM.shN || 0) >= 5 ? 'disabled' : ''}>${esc(v[2])}</button>`).join('')}</div>${LM.shK ? `<p class="gold" style="margin:4px 0 0">📣 «${esc(LM_SHOUT[LM.shK][2])}» fino al ${LM.shUntil}'</p>` : ''}</div>
       <p class="mute" style="font-size:.82rem;margin:6px 0 0">Le scelte valgono dal minuto in cui le fai: il resto della partita si rigioca${LM.cupRef ? ' (e può cambiare chi passa il turno)' : ''}.</p>`
       : LM.coach && LM.post ? '<p class="mute">Playoff e playout si giocano tutti insieme a fine stagione: qui li rivedi.</p>' : ''}
   </div></div>`;
}
// V.0.25.1: i comandi della partita, a icone (la spiegazione compare passandoci sopra); prima del fischio d'inizio stanno nel riquadro delle formazioni
function lmCtlHTML(pre) {
  const spA = [['0.5', 'lente'], ['1', 'normali'], ['1.6', 'veloci'], ['3', 'velocissime']], spB = [['skip', 'salta'], ['40', 'velocissimo'], ['18', 'veloce'], ['8', 'normale'], ['same', 'come le azioni']];
  return `<div class="lm-ctl">${pre ? '' : `<button class="pri lm-btn" id="lmPlay" title="In pausa puoi fare cambi e dare indicazioni">${LMV.play ? '⏸ Pausa' : '▶ Gioca'}</button>
      <button class="lm-btn" id="lmRestart" title="Rivedi la partita dall'inizio">⏮ Dall'inizio</button><button class="lm-btn" id="lmEnd" title="Salta al risultato finale">⏭ Risultato</button>`}
      <label class="lm-sel" title="Quanto vanno veloci le azioni da gol, i tiri, gli angoli">Azioni <select id="lmSpA">${spA.map(([k, n]) => `<option value="${k}" ${(LMV.spA || '1') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="lm-sel" title="Quanto va veloce il tempo tra un'azione e l'altra">Tra le azioni <select id="lmSpB">${spB.map(([k, n]) => `<option value="${k}" ${(LMV.spB || '18') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <select id="lmSpd" style="display:none">${[['hl', 'Azioni salienti'], ['3', 'Lenta'], ['12', 'Normale'], ['60', 'Veloce'], ['600', 'Velocissima']].map(([k, n]) => `<option value="${k}" ${LMV.speed === k ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <label class="lm-sel" title="Dopo «Continua» la partita si apre dal vivo"><input type="checkbox" id="lmAuto" ${lmWatch() ? 'checked' : ''}> Guarda dal vivo</label>
      <button class="lm-btn" id="lmExit" title="Esci dalla partita e vai al risultato">✖ Esci</button></div>`;
}
function lmPreKick(LM) { const f = typeof flowCur === 'function' && flowCur(); if (!(f && f.match && !f.done && LM.week === S.week && LM.season === S.season)) return false; const k = mtKey(LM); return f.ms ? !(f.kk || []).includes(k) && !(f.mdone || []).includes(k) : !f.kick; }
function lmKey(LM) { return LM.season + ':' + LM.week + ':' + LM.M.seed + ':' + LM.M.ev.length + ':' + LM.subs.length + ':' + LM.ment + ':' + LM.press + ':' + LM.ritmo + ':' + LM.talk + ':' + LM.comp; }
function bindMatch() {
  document.querySelectorAll('[data-lms]').forEach(b => b.onclick = () => { lmSelect(+b.dataset.lms); render(); });
  if ($('#lmAuto')) $('#lmAuto').onchange = e => { S.opts = S.opts || {}; S.opts.watch = e.target.checked; saveLocal(); };
  const LM = S.lastMatch; if (!LM) return;
  const cv = $('#lmCv'); if (!cv) return;
  const key = lmKey(LM), sk = LM.season + ':' + LM.week + ':' + LM.comp + ':' + LM.h;
  if (LMV.kfKey !== key) { LM.M.poss = clamp(0.5 + (LM.M.lam[0] * LM.M.mod[0] - LM.M.lam[1] * LM.M.mod[1]) / 6, 0.32, 0.68); LMV.kf = lmBall(LM); LMV.kfKey = key; }
  if (LMV.seenKey !== sk) { LMV.t = LM.seen || 0; LMV.seenKey = sk; LMV.ht = 0; LMV.hold = 0; LMV.jump = 0; }
  if (lmPreKick(LM)) { LMV.t = 0; LMV.play = false; LM.seen = 0; }   // prima del «Via!» la partita non è ancora cominciata
  if ($('#lmPlay')) $('#lmPlay').onclick = () => { if (LMV.ht) { LMV.ht = 0; LMV.t += 0.5; } LMV.play = !LMV.play; $('#lmPlay').textContent = LMV.play ? '⏸ Pausa' : '▶ Gioca'; };
  $('#lmSpA').onchange = e => { LMV.spA = e.target.value; try { localStorage.setItem('gpc_spA', LMV.spA); } catch (x) { } };
  $('#lmSpB').onchange = e => { LMV.spB = e.target.value; try { localStorage.setItem('gpc_spB', LMV.spB); } catch (x) { } };
  if ($('#lmRestart')) $('#lmRestart').onclick = () => { LMV.ht = 0; LMV.t = 0; LMV.play = true; $('#lmPlay').textContent = '⏸ Pausa'; };
  $('#lmExit').onclick = () => lmExit();
  if ($('#lmKick')) $('#lmKick').onclick = () => { S.flow.kick = true; S.flow.kk = (S.flow.kk || []).concat([mtKey(LM)]); LMV.play = true; LMV.t = 0; render(); };
  if ($('#lmPostCont')) $('#lmPostCont').onclick = () => { if (flowState().k === 'adv') VIEW = 'home'; const c = $('#cont'); if (c) c.click(); };
  if ($('#lmReplay')) $('#lmReplay').onclick = () => { LMV.ht = 0; LMV.t = 0; LMV.play = true; LMV.lastK = -1; window.scrollTo(0, 0); };
  LMV.pre = lmPreKick(LM);
  if (lmEnded(LM)) lmSyncVotes(LM);
  if (lmPreKick(LM)) LMV.play = false;
  if ($('#lmEnd')) $('#lmEnd').onclick = () => { LMV.t = LM.M.len * 60; LM.seen = LMV.t; if (typeof flowMatchDone === 'function' && LM.week === S.week) flowMatchDone(mtKey(LM)); };
  if ($('#lmMent')) $('#lmMent').onchange = e => { lmCoachChange(LM, { ment: e.target.value }); render(); };
  document.querySelectorAll('[data-shout]').forEach(b => b.onclick = () => { lmCoachChange(LM, { shout: b.dataset.shout }); render(); });
  if ($('#lmPress')) $('#lmPress').onchange = e => { lmCoachChange(LM, { press: e.target.value }); render(); };
  if ($('#lmRitmo')) $('#lmRitmo').onchange = e => { lmCoachChange(LM, { ritmo: e.target.value }); render(); };
  document.querySelectorAll('[data-talk]').forEach(b => b.onclick = () => { lmCoachChange(LM, { talk: b.dataset.talk }); toast({ calma: 'La squadra rientra concentrata.', car: 'La squadra rientra carica.', urla: LM.talkB[0] > 1 ? 'La sfuriata ha svegliato tutti.' : 'La sfuriata ha innervosito la squadra.' }[b.dataset.talk]); render(); });
  if ($('#lmResume')) $('#lmResume').onclick = () => { LMV.ht = 0; LMV.play = true; LMV.t += 0.5; render(); };
  if ($('#lmSub')) $('#lmSub').onclick = () => { lmCoachChange(LM, { out: +$('#lmOut').value, inId: $('#lmIn').value }); render(); };
  cancelAnimationFrame(LMV.raf); LMV.last = performance.now(); LMV.lastK = -1;
  const ctx = cv.getContext('2d');
  const step = now => {
    if (!document.body.contains(cv)) return;
    const dt = Math.min(0.1, (now - LMV.last) / 1000); LMV.last = now;
    const END = LM.M.len * 60;
    if (LMV.play && LMV.t < END) {
      const KEY = ['tiro', 'ang', 'fallo', 'gol', 'ko'], t0 = LMV.t;
      if (LMV.hold > 0) LMV.hold -= dt;                       // pausa dopo un tiro o un gol, o dopo un salto
      else {
        // V.0.22.0, come in FM: una velocità per le azioni e una per i momenti tra un'azione e l'altra
        const nx = LMV.kf.find(f => f.t > LMV.t && KEY.includes(f.f) && f.f !== 'ko'), gap = nx ? nx.t - LMV.t : 1e9;
        const sa = +(LMV.spA || 1), sb = LMV.spB || '18';
        let sp;
        if (gap > 22 && sb === 'skip') { const HT = END / 2; LMV.t = nx ? (LMV.t < HT && nx.t - 16 > HT ? HT : nx.t - 16) : END; LMV.hold = nx ? 0.5 : 0; LMV.jump = 1; sp = 0; LMV.ff = 0; }
        else if (gap > 22) { sp = sb === 'same' ? 4 * sa : +sb * (gap > 60 ? 1.6 : 1); LMV.ff = sb === 'same' ? 0 : 0.4; }
        else { sp = (gap < 8 ? 1.6 : 4) * sa; LMV.ff = Math.max(0, (LMV.ff || 0) - dt); }
        LMV.t = Math.min(END, LMV.t + dt * sp);
        if (LM.shUntil && LMV.t / 60 >= LM.shUntil && lmCanChange(LM)) { LM.shUntil = 0; lmCoachChange(LM, { unshout: 1 }); requestAnimationFrame(() => render()); }
        const hit = LMV.kf.find(f => f.t > t0 && f.t <= LMV.t && ['tiro', 'gol'].includes(f.f));
        if (hit && sa < 3) LMV.hold = (hit.f === 'gol' ? 2.2 : 0.9) / Math.max(1, sa);
        const HT = END / 2;
        if (t0 < HT && LMV.t >= HT) {     // intervallo: chi è in panchina si ferma, gli altri vedono il cartello
          LMV.t = HT; LMV.ht = 1; LMV.jump = 0;
          if (lmCanChange(LM)) { LMV.play = false; LM.seen = Math.max(LM.seen || 0, HT); requestAnimationFrame(() => render()); return; }
          LMV.hold = 2.5;
        }
      }
      if (LMV.t > (LM.seen || 0)) LM.seen = LMV.t;
    }
    lmDraw(ctx, LM, LMV.t);
    lmClock(ctx, LM, LMV.t, END);
    if (LMV.ff > 0 && LMV.play && LMV.t < END) { ctx.save(); ctx.globalAlpha = Math.min(1, LMV.ff * 3); lmTag(ctx, '⏩ avanti veloce fino alla prossima azione', 525, 58); ctx.restore(); }
    if (LMV.jump > 0) { LMV.jump -= dt; ctx.save(); ctx.globalAlpha = Math.min(1, LMV.jump * 1.5); ctx.fillStyle = 'rgba(10,12,18,.55)'; ctx.fillRect(0, 42, 1050, 30); ctx.fillStyle = '#fff'; ctx.font = 'bold 16px system-ui'; ctx.textAlign = 'center'; ctx.fillText('⏩ ' + (Math.floor(LMV.t / 60) + 1) + "' — nuova azione", 525, 58); ctx.restore(); }
    const k = Math.min(LM.M.len - 1, Math.floor(LMV.t / 60));
    if (k !== LMV.lastK || LMV.t >= END) {
      const was = LMV.lastK; LMV.lastK = k; lmPanel(LM, LMV.t >= END ? LM.M.len : k, LMV.t >= END);
      if (LMV.t >= END && was !== -2) { LMV.lastK = -2; const f = typeof flowCur === 'function' && flowCur(); if (f && !f.done && LM.week === S.week) { flowMatchDone(mtKey(LM)); requestAnimationFrame(() => render()); return; } if ($('#lmSub') || !$('#lmPost')) { requestAnimationFrame(() => render()); return; } }   // a fine partita si chiude la panchina
    }
    LMV.raf = requestAnimationFrame(step);
  };
  LMV.raf = requestAnimationFrame(step);
}
function lmClock(ctx, LM, t, END) {
  const k = Math.min(LM.M.len - 1, Math.floor(t / 60)), st = lmStats(LM, t >= END ? LM.M.len : k), sc = 90 / LM.M.len;   // il tempo mostrato è sempre su 90'
  const tt = t * sc, mm = Math.floor(tt / 60), ss = Math.floor(tt % 60), half = Math.abs(t - END / 2) < 0.5 && LMV.ht;
  const lab = t >= END ? 'FINALE' : half ? 'INTERVALLO' : String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillRect(14, 14, 250, 44);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 26px system-ui'; ctx.textAlign = 'left';
  ctx.fillText(lab, 26, 46); ctx.textAlign = 'right'; ctx.fillText(st[0].g + ' - ' + st[1].g, 252, 46);
  if (half || t >= END) { ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, 300, 1050, 80); ctx.fillStyle = '#fff'; ctx.font = 'bold 34px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(t >= END ? 'Fine partita · ' + st[0].g + ' - ' + st[1].g : 'Intervallo · ' + st[0].g + ' - ' + st[1].g, 525, 352); }
  ctx.restore();
}
// voto in tempo reale di chi è in campo: gol, assist, tiri, parate, cartellini e andamento della partita
function lmVote(LM, s, i, j, kin, kEnd, excl) {
  // voto di chi è stato nel posto i della squadra s dal minuto kin; excl: gli episodi dal minuto kEnd in poi non sono suoi (è uscito)
  const q = LM.T[s][i], st = lmStats(LM, Math.min(kEnd, LM.M.len)), ev = LM.M.ev.filter(e => e.k >= kin && (excl ? e.k < kEnd : e.k <= kEnd));
  const span = kEnd - kin + (excl ? 0 : 1), played = Math.min(1, span / 60), form = (lmRng(LM.M.seed + s * 31 + i * 7 + j * 13)() - 0.5) * 1.1;   // come sta giocando, al di là degli episodi
  let v = 6 + (st[s].g - st[1 - s].g) * 0.12 * Math.min(1, span / 45) + form * played;
  ev.forEach(e => {
    if (e.s === s && e.p === i) { if (e.t === 'gol') v += 1; else if (e.t === 'parata' || e.t === 'palo') v += 0.15; else if (e.t === 'fuori') v -= 0.05; if (e.t === 'fallo' && e.c) v -= e.c === 'r' ? 1.5 : 0.4; }
    if (e.s === s && e.as === i && e.t === 'gol') v += 0.6;
    if (q.r === 'P' && e.s !== s) { if (e.t === 'gol') v -= 0.35; if (e.t === 'parata') v += 0.3; }
  });
  return Math.round(clamp(v, 4, 10) * 2) / 2;
}
// voto in tempo reale di chi è in campo: gol, assist, tiri, parate, cartellini e andamento della partita
// il tuo voto minuto per minuto: arriva al voto della partita (lo stesso nel pannello «Tu», nella pagella e nel riepilogo)
function lmMyVote(LM, k) {
  const r = LM.rec; if (!r || r.voto == null || !r.played) return null;
  if (LM.M.tl) return k >= LM.M.len - 1 ? r.voto : Math.round((6 + (r.voto - 6) * clamp(k / LM.M.len, 0, 1)) * 2) / 2;
  const slot = LM.T[LM.mySide].findIndex(q => q.me || (q.hist || []).some(h => h.me)); if (slot < 0) return null;
  const inK = r.starter ? 0 : Math.max(46, LM.M.len - r.mins), outK = r.starter ? (r.mins < 85 ? r.mins : LM.M.len) : LM.M.len;
  if (k >= outK || k >= LM.M.len) return r.voto;
  if (k < inK) return null;
  const frac = clamp((k - inK) / Math.max(1, outK - inK), 0, 1);
  const g = LM.M.ev.filter(e => e.t === 'gol' && e.k <= k && e.s === LM.mySide && e.p === slot && slotAt(LM.T[LM.mySide][slot], e.k).me).length;
  const a = LM.M.ev.filter(e => e.t === 'gol' && e.k <= k && e.s === LM.mySide && e.as === slot && slotAt(LM.T[LM.mySide][slot], e.k).me).length;
  return Math.round((6 + (r.voto - 6 - (r.g * 0.8 + r.a * 0.4)) * frac + g * 0.8 + a * 0.4) * 2) / 2;
}
function lmLiveVotes(LM, k) {
  return [0, 1].map(s => LM.T[s].map((q, i) => {
    const o = slotAt(q, k), hs = (q.hist || []).filter(h => h.k <= k), from = hs.slice(-1)[0], kin = from ? from.k : 0;
    const mv = o.me ? lmMyVote(LM, k) : null;
    return { n: o.me ? (S.player ? S.player.cognome : 'Tu') : o.n, num: o.num || q.num, r: q.r, me: !!o.me, v: mv != null ? mv : lmVote(LM, s, i, hs.length, kin, k, false), sub: !!from };
  }));
}
// a fine partita: tutti quelli che hanno giocato, anche chi è uscito, con minuti, gol, assist, cartellini e voto
function lmFinal(LM) {
  const L = LM.M.len, ev = LM.M.ev;
  return [0, 1].map(s => LM.T[s].map((q, i) => {
    const chain = [{ k: 0, o: q }].concat((q.hist || []).map(h => ({ k: h.k, o: h })));
    return chain.map((c, j) => {
      const kin = c.k, last = j === chain.length - 1, kout = last ? L : chain[j + 1].k, o = c.o;
      const mine = ev.filter(e => e.s === s && e.k >= kin && e.k < (last ? L + 1 : kout));
      const g = mine.filter(e => e.t === 'gol' && e.p === i).map(e => e.k), a = mine.filter(e => e.t === 'gol' && e.as === i).length;
      const y = mine.filter(e => e.t === 'fallo' && e.c === 'y' && e.p === i).map(e => e.k), rd = mine.filter(e => e.t === 'fallo' && e.c === 'r' && e.p === i).map(e => e.k);
      const mins = Math.round((kout - kin) * 90 / L);
      let v = lmVote(LM, s, i, j, kin, last ? L : kout, !last);
      if (o.me && LM.rec && LM.rec.voto != null) v = LM.rec.voto;
      const sv = mins < 15 && !g.length && !a && !y.length && !rd.length && !o.me;   // senza voto: troppo poco in campo
      return { id: o.id, n: o.me ? (S.player ? S.player.cognome : 'Tu') : o.n, num: o.num || q.num, r: q.r, me: !!o.me, s, i, j, kin: j ? kin : null, kout: last ? null : kout, mins, g, a, y, rd, v, sv };
    }).reduce((acc, p) => {   // nei tempi dell'attività di base chi rientra nel terzo tempo resta una sola riga
      const d = LM.tempi && acc.find(z => String(z.id) === String(p.id));
      if (!d) acc.push(p); else { d.mins += p.mins; d.g = d.g.concat(p.g); d.a += p.a; d.y = d.y.concat(p.y); d.rd = d.rd.concat(p.rd); d.v = Math.round((d.v + p.v)) / 2; d.kout = p.kout; d.sv = d.sv && p.sv; }
      return acc;
    }, []);
  }));
}
// come gioca una squadra: modulo, allenatore e stile
function lmHowPlays(LM, s) {
  const cid = s === 0 ? LM.h : LM.a;
  if (S.mode === 'coach' && S.coach.job && cid === S.coach.job.clubId && S.coach.team && S.coach.team.tac) { const tc = S.coach.team.tac; return `${tc.att}${tc.def !== tc.att ? ' (senza palla ' + tc.def + ')' : ''} · la tua squadra`; }
  const st = { tec: 'gioco tecnico', fis: 'gioco fisico', tat: 'gioco tattico', att: 'offensivo', dif: 'difensivo' };
  if (LM.yth) {   // V.0.25.0: nelle giovanili l'allenatore della squadra giovanile, con la disposizione del formato in cui si gioca
    const f = LM.fmt || { n: 11 }, yk = typeof youthCat === 'function' && typeof myClub === 'function' && myClub() ? (youthCat(myClub()) || {}).key : null;
    let m = cid === LM.mine && (S.mode === 'player' || !S.mode) && typeof myMister === 'function' ? myMister() : null;
    if (m && LM.sqCoach && LM.sqCoach !== m.name) m = Object.assign({}, m, { name: LM.sqCoach });   // V.0.25.6: l'istruttore che segue la squadra questo weekend
    if (!m) { let h = 7; for (const ch of String(cid) + ':' + S.season + ':' + yk) h = (h * 31 + ch.charCodeAt(0)) % 100003; m = { name: NOMI[h % NOMI.length] + ' ' + COGNOMI[(h >> 3) % COGNOMI.length], style: ['tec', 'fis', 'tat'][h % 3], mod: MODULI[h % MODULI.length] }; }
    const mod = f.n < 11 && yk && typeof fmtMod === 'function' ? fmtMod(yk, m.mod) : f.n < 11 ? f.mod : m.mod;
    return `${f.n < 11 ? f.n + ' contro ' + f.n + ', ' : ''}${mod} · all. ${m.name}${st[m.style] ? ', ' + st[m.style] : ''}`;
  }
  const z = typeof cid === 'number' && typeof dbOn === 'function' && dbOn() && typeof coachOfClub === 'function' ? coachOfClub(cid, 'S') : null, c = lmClub(cid);
  return `${(z && z.mod) || c.mod || '4-4-2'}${z ? ' · all. ' + z.name + (st[z.style] ? ', ' + st[z.style] : '') : c.coach ? ' · all. ' + c.coach : ''}`;
}
function lmLineHTML(LM, k) {
  // V.0.25.1: a fine partita gli stessi voti del riepilogo (una sola pagella), compreso chi è uscito
  const L = k >= LM.M.len ? lmFinal(LM).map(t => t.flat().map(p => ({ n: p.n, num: p.num, r: p.r, me: p.me, v: p.v, sub: p.j > 0, sv: p.sv }))) : lmLiveVotes(LM, k), names = [lmClub(LM.h, LM).name, lmClub(LM.a, LM).name];
  const col = (l, s) => `<div><b style="font-size:.85rem">${esc(names[s])}</b><div class="mute" style="font-size:.75rem;margin-bottom:2px">${esc(lmHowPlays(LM, s))}</div><table class="nosort">${l.map(p => `<tr${p.me ? ' class="me"' : ''}><td class="n mute">${p.num}</td><td>${esc(p.n)}${p.sub ? ' <span class="mute" title="Entrato dalla panchina">↑</span>' : ''}</td><td class="n">${p.sv ? '<span class="mute">s.v.</span>' : `<span class="vchip ${p.v >= 7 ? 'ok' : p.v < 6 ? 'ko' : ''}">${p.v.toFixed(1)}</span>`}</td></tr>`).join('')}</table></div>`;
  return col(L[0], 0) + col(L[1], 1);
}
/* ---------- prepartita e dopopartita (V.0.19.1) ---------- */
const LM_RN = { P: 'Por', D: 'Dif', C: 'Cen', A: 'Att' }, LM_RO = { P: 0, D: 1, C: 2, A: 3 };
function lmEnded(LM) { return (LM.seen || 0) >= LM.M.len * 60 - 1 && !lmPreKick(LM); }
// le due formazioni schierate, la panchina e il fischio d'inizio
function lmPreHTML(LM) {
  const names = [lmClub(LM.h, LM), lmClub(LM.a, LM)], f = typeof flowCur === 'function' && flowCur();
  const col = s => {
    const xi = LM.T[s].map((q, i) => ({ q, i })).sort((a, b) => LM_RO[a.q.r] - LM_RO[b.q.r] || (a.q.ay || 0) - (b.q.ay || 0));
    const bn = (LM.bn && LM.bn[s]) || [];
    return `<div><div class="lm-pre-t">${crest(names[s])} <b>${esc(names[s].name)}</b></div>
      <div class="mute" style="font-size:.78rem;margin-bottom:4px">${esc(lmHowPlays(LM, s))}${typeof clubCondTxt === 'function' ? ' · ' + clubCondTxt(s === 0 ? LM.h : LM.a) : ''}</div>
      <table class="nosort">${xi.map(({ q }) => `<tr${q.me ? ' class="me"' : ''}><td class="n mute">${q.num}</td><td>${esc(q.me ? (S.player ? S.player.cognome : 'Tu') + ' (tu)' : q.n)}${typeof lmCapTag === 'function' ? lmCapTag(LM, s, q.id) : ''}${(LM.ex || []).length && (LM.ex || []).includes((typeof psDbOf === 'function' && psDbOf(q.id) || {}).id) ? ' <span class="pill gold" title="Avete giocato insieme per almeno due stagioni">ex</span>' : ''}</td><td class="mute">${LM_RN[q.r] || q.r}</td></tr>`).join('')}</table>
      ${bn.length ? `<div class="mute" style="font-size:.78rem;margin-top:4px"><b>Panchina:</b> ${bn.map(x => esc(x.n) + (x.num ? ' (' + x.num + ')' : '')).join(', ')}</div>` : ''}</div>`;
  };
  return `<div class="lm-pre" id="lmPre"><div class="lm-pre-h"><b>${esc(LM.comp)}</b>${LM.mid ? ' · mercoledì, turno infrasettimanale' : f ? ' · ' + DAYS[f.md] : ''} · le formazioni ufficiali</div>
    <div class="lm-pre-grid">${col(0)}${col(1)}</div>${typeof refLine === 'function' ? refLine(LM) : ''}${typeof stPreTip === 'function' ? stPreTip(LM) : ''}
    <div style="text-align:center;margin-top:10px"><button class="pri" id="lmKick">📣 Fischio d'inizio</button></div>${lmCtlHTML(true)}</div>`;
}
// il riepilogo a fine partita: marcatori, cartellini, cambi, formazioni finali con i voti
function lmPostHTML(LM) {
  const F = lmFinal(LM), st = lmStats(LM, LM.M.len), cl = [lmClub(LM.h, LM), lmClub(LM.a, LM)], ml = k => lmMinLab(LM.M, k);
  const all = F.flat(2), best = all.filter(p => !p.sv).sort((a, b) => b.v - a.v || b.g.length - a.g.length)[0];
  const list = (s, pick, ico) => { const l = F[s].flat().filter(p => pick(p).length).map(p => `${esc(p.n)} ${pick(p).map(ml).join(', ')}`); return l.length ? `${ico} ${l.join(' · ')}` : ''; };
  const subs = s => LM.subs.filter(x => x.s === s).sort((a, b) => a.k - b.k).map(x => `<div><span class="ev-ic">${uiIcon('swap')}</span> <b>${ml(x.k)}</b> ↑ ${x.inMe ? esc(S.player ? S.player.cognome : 'tu') : esc(x.inN)} ↓ ${x.outMe ? esc(S.player ? S.player.cognome : 'tu') : esc(x.out || '')}</div>`).join('');
  const ast = s => { const l = F[s].flat().filter(p => p.a).map(p => esc(p.n) + (p.a > 1 ? ' ×' + p.a : '')); return l.length ? '🅰 Assist: ' + l.join(', ') : ''; };
  const row = p => `<tr class="${p.me ? 'me' : ''}${p.j ? ' lm-sub' : ''}"><td class="n mute">${p.num}</td><td>${p.j ? '↳ ' : ''}${esc(p.n)}${!p.j && typeof lmCapTag === 'function' ? lmCapTag(LM, p.s, p.id) : ''} <span class="mute">${LM_RN[p.r] || ''}</span>
      ${Array(p.g.length).fill('<span class="ev-ic">' + uiIcon('ball') + '</span>').join('')}${p.a ? ' 🅰' + (p.a > 1 ? '×' + p.a : '') : ''}${p.y.length ? ' <span class="cardy"></span>' : ''}${p.rd.length ? ' <span class="cardr"></span>' : ''}${p.kin != null ? ` <span class="ok-t">↑${ml(p.kin)}</span>` : ''}${p.kout != null ? ` <span class="warn-t">↓${ml(p.kout)}</span>` : ''}${best && p === best ? ' ⭐' : ''}</td>
      <td class="n">${p.sv ? '<span class="mute">s.v.</span>' : `<span class="vchip ${p.v >= 7 ? 'ok' : p.v < 6 ? 'ko' : ''}">${p.v.toFixed(1)}</span>`}</td></tr>`;
  const col = s => `<div><div class="lm-pre-t">${crest(cl[s])} <b>${esc(cl[s].name)}</b></div><div class="mute" style="font-size:.78rem">${esc(lmHowPlays(LM, s))}</div>
      <div class="lm-post-ev">${[list(s, p => p.g, '<span class="ev-ic">' + uiIcon('ball') + '</span>'), ast(s), list(s, p => p.y, '<span class="cardy"></span>'), list(s, p => p.rd, '<span class="cardr"></span>')].filter(Boolean).map(x => `<div>${x}</div>`).join('') || '<div class="mute">Nessun gol e nessun cartellino.</div>'}${subs(s)}</div>
      <table class="nosort">${F[s].map(ch => ch.map(row).join('')).join('')}</table></div>`;
  const poss = Math.round((LM.M.poss || 0.5) * 100);
  const cur = LM.week === S.week && LM.season === S.season;
  return `<div class="lm-post" id="lmPost"><div class="lm-pre-h">Fine partita · <b>${esc(LM.comp)}</b></div>
    <div class="lm-post-score">${crest(cl[0])} <span>${esc(cl[0].name)}</span> <b>${LM.M.tl ? lmTempi(LM.M, null).pts.join(' - ') : st[0].g + ' - ' + st[1].g}</b> <span>${esc(cl[1].name)}</span> ${crest(cl[1])}</div>
    ${LM.M.tl ? `<div class="mute" style="text-align:center;font-size:.85rem">Risultato per tempi (vinto 1 punto, pareggio 1 a testa): ${lmTempi(LM.M, null).tg.map((g, i) => `${i + 1}° tempo ${g[0]}-${g[1]}`).join(' · ')} · gol ${st[0].g}-${st[1].g}</div>` : ''}
    <div class="mute" style="text-align:center;font-size:.85rem">Possesso ${poss}% - ${100 - poss}% · tiri ${st[0].tiri} - ${st[1].tiri} (in porta ${st[0].porta} - ${st[1].porta}) · angoli ${st[0].ang} - ${st[1].ang}${best ? ` · migliore in campo: ⭐ <b>${esc(best.n)}</b> (${esc(cl[best.s].name)}, ${best.v.toFixed(1)})` : ''}</div>
    <div class="lm-pre-grid" style="margin-top:8px">${col(0)}${col(1)}</div>${typeof refLine === 'function' ? refLine(LM) : ''}
    <div style="text-align:center;margin-top:10px">${cur ? '<button class="pri" id="lmPostCont">Continua ▶</button> ' : ''}<button id="lmReplay">⏮ Rivedi la partita</button></div></div>`;
}
// da allenatore i voti della partita finiscono nella rosa (ultime 5 e media): quelli del riepilogo, compresi i subentrati
function lmSyncVotes(LM) {
  if (!LM || LM.vSync || LM.mode !== 'coach' || !S.coach || !S.coach.team || LM.season !== S.season || LM.week !== S.week) return;
  LM.vSync = 1; const t = S.coach.team, key = LM.season * 60 + LM.week;
  lmFinal(LM)[LM.mySide].flat().forEach(p => {
    const x = t.roster.find(z => z.id === p.id); if (!x || p.sv) return;
    if (x.vsS !== S.season) { x.vsS = S.season; x.vs = 0; x.vn = 0; }
    x.vt = x.vt || [];
    if (x.vtW === key && x.vt.length) { const old = x.vt[x.vt.length - 1]; x.vt[x.vt.length - 1] = p.v; x.vs += p.v - old; }
    else { x.vt = x.vt.concat(p.v).slice(-5); x.vs += p.v; x.vn++; x.vtW = key; }
  });
}
function lmSyncWeek() { const l = (S.weekMatches || []).concat(S.lastMatch ? [S.lastMatch] : []); l.forEach(m => { lmSyncVotes(m); if (typeof psFromLM === 'function' && m.season === S.season && m.week === S.week) { psFromLM(m); if (typeof dsAfterMatch === 'function') dsAfterMatch(m); if (typeof refCount === 'function' && !m.ami) refCount(m); } }); }
function lmPanel(LM, k, end) {
  if (LMV.pre) k = -1;   // prima del fischio d'inizio non è successo niente
  const st = lmStats(LM, k);
  if (!$('#lmRes')) return;
  if (LM.M.tl && k >= 0) { const T = lmTempi(LM.M, end ? LM.M.len : k); $('#lmRes').textContent = T.pts[0] + ' - ' + T.pts[1]; $('#lmRes').title = 'Tempi vinti (pareggio = 1 a testa). Tempo in corso: ' + (T.tg[T.cur] ? T.tg[T.cur].join('-') : ''); }
  else $('#lmRes').textContent = st[0].g + ' - ' + st[1].g;
  $('#lmMin').textContent = end ? 'Finale' : k < 0 ? 'prima del fischio d\'inizio' : lmMinLab(LM.M, k);
  const fh = lmFeed(LM, k) || (k < 0 ? '<span class="mute">Squadre in campo, si aspetta il fischio d\'inizio.</span>' : '<span class="mute">Calcio d\'inizio.</span>');
  if (LMV.feedH !== fh || !$('#lmFeed').innerHTML) { $('#lmFeed').innerHTML = fh; LMV.feedH = fh; }   // si riscrive solo quando succede qualcosa: si può scorrere
  if ($('#lmLine')) $('#lmLine').innerHTML = lmLineHTML(LM, end ? LM.M.len : k);
  const poss = Math.round((LM.M.poss || 0.5) * 100), row = (n, a, b) => `<tr><td class="n">${a}</td><td style="text-align:center" class="mute">${n}</td><td>${b}</td></tr>`;
  $('#lmStats').innerHTML = `<table>${row('Possesso', poss + '%', (100 - poss) + '%')}${row('Tiri', st[0].tiri, st[1].tiri)}${row('In porta', st[0].porta, st[1].porta)}${row('Angoli', st[0].ang, st[1].ang)}${row('Falli', st[0].falli, st[1].falli)}${row('Ammoniti', st[0].y, st[1].y)}${st[0].r + st[1].r ? row('Espulsi', st[0].r, st[1].r) : ''}</table>`;
  if ($('#lmMe') && LM.rec) {
    const r = LM.rec, slot = LM.T[LM.mySide].findIndex(q => q.me || (q.hist || []).some(h => h.me));
    const inK = r.starter ? 0 : Math.max(46, LM.M.len - r.mins), outK = r.starter ? (r.mins < 85 ? r.mins : LM.M.len) : LM.M.len;
    const on = k >= inK, frac = clamp((k - inK) / Math.max(1, outK - inK), 0, 1);
    const g = LM.M.ev.filter(e => e.t === 'gol' && e.k <= k && e.s === LM.mySide && e.p === slot && slotAt(LM.T[LM.mySide][slot], e.k).me).length;
    const a = LM.M.ev.filter(e => e.t === 'gol' && e.k <= k && e.s === LM.mySide && e.as === slot && slotAt(LM.T[LM.mySide][slot], e.k).me).length;
    const v = lmMyVote(LM, end ? LM.M.len : k);
    $('#lmMe').innerHTML = `<div class="kv"><span>In campo</span><span>${on ? (r.starter ? 'dal 1\'' : 'dal ' + lmMinLab(LM.M, inK)) + (outK < LM.M.len && (end || k >= outK) ? ', fino al ' + lmMinLab(LM.M, outK) : '') : 'in panchina'}</span><span>Voto</span><span>${v != null ? '<b>' + v.toFixed(1) + '</b>' : '—'}</span>${g ? `<span>Gol</span><span>${g}</span>` : ''}${a ? `<span>Assist</span><span>${a}</span>` : ''}</div>`;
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
  const W = 1050, H = 680, sx = W / 105, sy = H / 68, k = Math.floor(t / 60);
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
  const K = [clubKits(lmClub(LM.h, LM)), clubKits(lmClub(LM.a, LM))];
  for (let s = 0; s < 2; s++) {
    const kit = K[s][LM.kits[s]], gkKit = K[s][s === 0 ? 'gk1' : 'gk2'];
    const P = LM.T[s].map((q, i) => lmPos(LM, s, i, B.x, t, B.s));
    let near = -1, nd = 1e9; P.forEach((p, i) => { if (LM.T[s][i].r === 'P') return; const d = Math.hypot(p.x - B.x, p.y - B.y); if (d < nd) { nd = d; near = i; } });
    if (LMV.pre) { /* schierati: nessuno va sul pallone */ }
    else if (B.h >= 0 && B.s === s && LM.T[s][B.h]) { const p = P[B.h]; const w = 0.45 + 0.55 * B.u; p.x += (B.x - p.x) * w; p.y += (B.y - p.y) * w; }
    else if (near >= 0) { const p = P[near]; p.x += (B.x - p.x) * 0.55; p.y += (B.y - p.y) * 0.55; }
    P.forEach((p, i) => {
      const q = LM.T[s][i], o = slotAt(q, k), kk = q.r === 'P' ? gkKit : kit, x = p.x * sx, y = p.y * sy;
      ctx.beginPath(); ctx.arc(x + 2, y + 3, 13, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fillStyle = kk.b; ctx.fill();
      ctx.lineWidth = o.me ? 4 : 2.5; ctx.strokeStyle = o.me ? '#ffd43b' : kk.s; ctx.stroke();
      ctx.fillStyle = lum(kk.b) > 0.55 ? '#111' : '#fff'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.num, x, y + 1);
      if (LMV.pre) { ctx.font = 'bold 12px sans-serif'; ctx.fillStyle = 'rgba(0,0,0,.55)'; const nm = o.me ? 'Tu' : o.n, w = ctx.measureText(nm).width; ctx.fillRect(x - w / 2 - 3, y + 15, w + 6, 16); ctx.fillStyle = '#fff'; ctx.fillText(nm, x, y + 24); }
      else if (o.me || (B.h === i && B.s === s)) { ctx.font = '12px sans-serif'; ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.fillText(o.me ? 'Tu' : o.n, x, y - 22); }
    });
  }
  const lift = B.a.f === 'tiro' || B.a.f === 'cross' || B.a.f === 'rinvio' ? Math.sin(B.u * Math.PI) * 6 : 0;
  ctx.beginPath(); ctx.arc(B.x * sx + 2, B.y * sy + 3, 6, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fill();
  ctx.beginPath(); ctx.arc(B.x * sx, B.y * sy - lift, 6 + lift * 0.3, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#222'; ctx.lineWidth = 1; ctx.stroke();
  const fl = B.a.f;
  const big = (txt, col) => { ctx.font = 'bold 54px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillText(txt, W / 2 + 3, 93); ctx.fillStyle = col || '#fff'; ctx.fillText(txt, W / 2, 90); };
  if (fl === 'gol' && t - B.a.t < 22) big('GOL!', '#ffd43b');
  else if (fl === 'parata' && t - B.a.t < 3) big('Parata!');
  else if (fl === 'palo' && t - B.a.t < 3) big('Palo!');
  else if (t >= LM.M.len * 60) big('Fine partita');
  else if (Math.abs(t - (45 + LM.M.st[0]) * 60) < 6) big('Intervallo');
}

/* ---------- l'allenatore cambia la partita mentre la guarda ---------- */
const LM_SHOUT = { spingi: [1.12, 1.06, 'Spingete! Andiamo a prenderla!'], calma: [0.95, 0.9, 'Calma! Palla a terra, giochiamo'], press: [1.07, 0.95, 'Pressate alti, non fateli respirare'], chiudi: [0.85, 0.8, 'Chiudetevi, stringete le linee'], conc: [1.03, 0.97, 'Concentrati! Ancora dieci minuti'] };
function lmCoachChange(LM, o) {
  if (!lmCanChange(LM)) return;
  const k = Math.min(LM.M.len - 1, Math.floor((LMV.t || LM.seen || 0) / 60) + 1);
  const old = [LM.M.gh, LM.M.ga], mySide = LM.mySide;
  lmCoachGoals(LM, -1, k);
  if (o.shout && LM_SHOUT[o.shout]) { const q = (S.coach.attrs && S.coach.attrs.mot) || 10, f = 0.6 + q / 25, b = LM_SHOUT[o.shout]; LM.shB = [1 + (b[0] - 1) * f, 1 + (b[1] - 1) * f]; LM.shUntil = k + 10; LM.shN = (LM.shN || 0) + 1; LM.shK = o.shout; (LM.shLog = LM.shLog || []).push([k, o.shout]); }   // V.0.39.0: le urla dalla panchina, per dieci minuti
  if (o.unshout) { LM.shB = null; LM.shK = null; }
  if (o.ment || o.press || o.ritmo || o.talk || o.shout || o.unshout) {
    if (o.ment) LM.ment = o.ment; if (o.press) LM.press = o.press; if (o.ritmo) LM.ritmo = o.ritmo;
    if (o.talk && !LM.talk) { LM.talk = o.talk; const r = lmRng(LM.M.seed + 77)(); LM.talkB = { calma: [1, 0.94], car: [1.06, 1], urla: r < 0.6 ? [1.12, 1.02] : [0.94, 1] }[o.talk]; }
    const m = { dif: [0.75, 0.8], eq: [1, 1], off: [1.25, 1.2], all: [1.55, 1.5] }[LM.ment || 'eq'],
      p = { alto: [1.08, 0.97], med: [1, 1], basso: [0.92, 0.9] }[LM.press || 'med'], r = { lento: [0.88, 0.88], norm: [1, 1], veloce: [1.1, 1.08] }[LM.ritmo || 'norm'], tb = LM.talkB || [1, 1];
    const sh = LM.shB || [1, 1]; LM.M.mod[mySide] = m[0] * p[0] * r[0] * tb[0] * sh[0] * (LM.subB || 1); LM.M.mod[1 - mySide] = m[1] * p[1] * r[1] * tb[1] * sh[1];
  }
  if (o.inId != null) {
    if (LM.subs.filter(x => x.coach).length >= rulesMaxSubs()) return;   // V.0.41.0: cambi finiti
    const t = S.coach.team, x = t.roster.find(z => String(z.id) === String(o.inId)), q = LM.T[mySide][o.out]; if (!x || !q) return;
    const cur = slotAt(q, k), outObj = t.roster.find(z => z.id === cur.id), d = ((x.ovr - (outObj ? outObj.ovr : x.ovr)) / 9) * 0.25 + 0.03;   // gambe fresche
    LM.subB = (LM.subB || 1) * Math.exp(d); LM.M.mod[mySide] *= Math.exp(d);
    LM.subs.push({ k, s: mySide, coach: 1, out: cur.n, inN: x.cognome });
    q.hist.push({ k, id: x.id, n: x.cognome, num: 12 + LM.subs.length, r: q.r });
    x.pres++;
  }
  lmPlay(LM.M, k, lmRng(LM.M.seed + k * 31 + LM.subs.length * 7));
  lmNames(LM, k);
  lmCoachGoals(LM, 1, k);
  lmCommit(LM, old);
  if (typeof lmArchive === 'function') lmArchive(LM);
}
// aggiorna classifica (o coppa), statistiche e morale se il risultato è cambiato
function lmCommit(LM, old) {
  const nw = [LM.M.gh, LM.M.ga]; if (nw[0] === old[0] && nw[1] === old[1]) return;
  const my = LM.mySide, gfO = old[my], gaO = old[1 - my], gfN = nw[my], gaN = nw[1 - my];
  const co = S.coach, cls = (a, b) => a > b ? 'v' : a < b ? 'p' : 'n';
  const mv = { v: 6, n: 0, p: -6 };
  if (LM.cupRef) { lmCupCommit(LM, old); if (co.team) co.team.morale = clamp(co.team.morale + (mv[cls(gfN, gaN)] - mv[cls(gfO, gaO)]) / 2, 10, 100); return; }
  const comp = compById(LM.compId); if (!comp || !comp.table) return;
  const th = comp.table[LM.h], ta = comp.table[LM.a];
  const res = (g1, g2, row, sign) => { row.gf += sign * g1; row.gs += sign * g2; if (g1 > g2) { row.v += sign; row.pt += 3 * sign; } else if (g1 < g2) row.p += sign; else { row.n += sign; row.pt += sign; } };
  res(old[0], old[1], th, -1); res(old[1], old[0], ta, -1); res(nw[0], nw[1], th, 1); res(nw[1], nw[0], ta, 1);
  const ss = co.ss; ss[cls(gfO, gaO)]--; ss[cls(gfN, gaN)]++; ss.gf += gfN - gfO; ss.gs += gaN - gaO;
  const recs = S.myRes.filter(r => r.week === LM.week && r.season === LM.season && r.coach && !r.cup), rec = LM.mid ? recs[0] : recs[recs.length - 1]; if (rec) { rec.gf = gfN; rec.ga = gaN; }   // con il turno infrasettimanale ci sono due partite nella settimana
  if (co.team) co.team.morale = clamp(co.team.morale - mv[cls(gfO, gaO)] + mv[cls(gfN, gaN)], 10, 100);
  if (co.board) co.board.conf = clamp(co.board.conf + ({ v: 2.5, n: 0, p: -2.8 }[cls(gfN, gaN)] - { v: 2.5, n: 0, p: -2.8 }[cls(gfO, gaO)]), 0, 100);
}

/* ---------- coppe: la partita della tua squadra in 2D e le scelte dalla panchina ---------- */
// chiamata da cupGame: restituisce i gol [casa, trasferta]
function lmCupGame(h, a, o, leg, sh, sa) {
  const M = liveMatch(sh, sa, !!o.neutral);
  return { g: [M.gh, M.ga], M };
}
function lmCupBuild(h, a, o, leg, M, rec) {
  const me = cupMyClub(), home = h === me;
  const ref = o.post ? null : { cup: o.cup, euro: !!o.euro, a: o.tieA, b: o.tieB, legs: o.legs || 1, leg: leg || 0, prev: o.tiePrev ? o.tiePrev.slice() : [0, 0], tie: o.tie, lp: !!o.lp };
  if (ref && ref.legs === 2 && ref.leg === 1) ref.first = 1;
  const LM = lmMake({ M, mine: me, opp: home ? a : h, home, comp: o.comp + ' · ' + o.round + (leg ? (leg === 1 ? ' (andata)' : ' (ritorno)') : ''), compId: null, rec, starter: rec ? rec.mins >= 85 || rec.starter : false, cupRef: ref, post: !!o.post });
  LM.cupH = h; LM.cupA = a;
  if (LM.mode === 'coach') lmCoachGoals(LM, 1, 0);
  if (o.post && typeof postQAdd === 'function') { const w = postQNext(); LM.week = w; if (rec) rec.week = w; postQAdd({ s: S.season, w, LM }); return; }   // V.0.27.3: una partita a settimana
  lmPush(LM);
  if (ref) ref.idx = S.weekMatches.length - 1;
}
function lmCupCommit(LM, old) {
  const r = LM.cupRef, nw = [LM.M.gh, LM.M.ga];
  const hIsA = LM.cupH === r.a;
  // fase campionato europea: si aggiorna la classifica
  if (r.lp) {
    const e = S.cups.euro.find(x => x.id === r.cup); if (!e) return;
    const upd = (g1, g2, row, sign) => { row.gf += sign * g1; row.gs += sign * g2; if (g1 > g2) { row.v += sign; row.pt += 3 * sign; } else if (g1 < g2) row.p += sign; else { row.n += sign; row.pt += sign; } };
    upd(old[0], old[1], e.table[LM.cupH], -1); upd(old[1], old[0], e.table[LM.cupA], -1); upd(nw[0], nw[1], e.table[LM.cupH], 1); upd(nw[1], nw[0], e.table[LM.cupA], 1);
    return;
  }
  if (r.first) { const k = r.cup + '|' + r.a + '|' + r.b; if (S.cupL1 && S.cupL1[k]) S.cupL1[k] = nw; return; }   // V.0.27.3: l'andata cambiata dalla panchina vale per il ritorno, la settimana dopo
  const ga = r.prev[0] + (hIsA ? nw[0] : nw[1]), gb = r.prev[1] + (hIsA ? nw[1] : nw[0]);
  const gaO = r.prev[0] + (hIsA ? old[0] : old[1]), gbO = r.prev[1] + (hIsA ? old[1] : old[0]);
  const win = (x, y) => x > y ? r.a : y > x ? r.b : null;
  const wOld = r.wOld != null ? r.wOld : win(gaO, gbO);
  let wNew = win(ga, gb);
  if (wNew == null) wNew = r.tie === 'better' || r.tie === 'etbetter' ? r.a : (R() < 0.5 ? r.a : r.b);
  r.wOld = wNew;
  const lose = wNew === r.a ? r.b : r.a, txt = `${cupName(wNew)} passa il turno${ga === gb ? (r.tie === 'better' || r.tie === 'etbetter' ? ' per il miglior piazzamento' : ' ai rigori') : ''}.`;
  if (wOld == null || wOld === wNew) { LM.cupNote = txt; return; }
  const sw = arr => { const i = arr.indexOf(wOld); if (i >= 0) arr[i] = wNew; };
  if (r.euro) {
    const e = S.cups.euro.find(x => x.id === r.cup); if (!e) return;
    if (e.alive && e.alive.cur) sw(e.alive.cur);
    if (Array.isArray(e.alive)) sw(e.alive);
    if (e.winner === wOld) { e.winner = wNew; e.runner = lose; }
  } else {
    const c = S.cups.list.find(x => x.id === r.cup); if (!c) return;
    sw(c.alive);
    if (c.winner === wOld) {
      c.winner = wNew; c.runner = lose; S.cupWin[c.id] = { w: wNew, r: lose };
      const ol = S.clubs[wOld]; if (ol && ol.pal) { const i = ol.pal.findIndex(x => x.s === S.season && x.t === c.name); if (i >= 0) ol.pal.splice(i, 1); }
      const nc = S.clubs[wNew]; if (nc) (nc.pal = nc.pal || []).push({ s: S.season, t: c.name });
    }
  }
  LM.cupNote = txt;
  addMsg('Segreteria — ' + lmClub(cupMyClub()).name, LM.comp, `Con i cambi dalla panchina il risultato è cambiato: finisce ${nw[0]}-${nw[1]}. ${txt}`);
}
