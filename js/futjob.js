/* V.0.82.0 — Calcio a 5 e beach soccer da allenatore e da dirigente, e le partite in 2D sul campo piccolo.
   - Allenatore e dirigente senza un incarico nel calcio a 11 ricevono offerte dal calcio a 5 (d'inverno) e dal beach
     soccer (d'estate): la categoria dipende dalla reputazione. Si lascia quando si firma con un club di calcio a 11.
   - Allenatore: il sistema (1-2-1 a rombo, 2-2 a quadrato, 3-1, 4-0 di movimento), il pressing e il portiere di
     movimento; conta anche quanto sei bravo (tattica e motivazione). Dirigente: il budget, i rinforzi e le cessioni.
   - Fiducia della società, piazzamento atteso, promozioni, scudetti, rinnovo o addio a fine stagione; la riga nella Carriera.
   - Ogni partita della tua squadra (anche da calciatore nel calcio a 5 e nel beach) si guarda in 2D sul campo piccolo:
     cinque contro cinque, parquet per il calcio a 5 e sabbia per il beach, con tanti gol come nella realtà. */

function FJ() { if (typeof S === 'undefined' || !S) return null; return S.mode === 'coach' && S.coach ? S.coach.fut || null : S.mode === 'exec' && S.exec ? S.exec.fut || null : null; }
function fjSet(v) { if (S.mode === 'coach') S.coach.fut = v; else if (S.mode === 'exec') S.exec.fut = v; }
function fjWho() { return S.mode === 'coach' ? S.coach : S.exec; }
function fjDisc(k) { return k === 'c5' ? 'Calcio a 5' : 'Beach soccer'; }
function fjTeam(J) { if (!J) return null; const W = futBuild(J.k); for (let li = 0; li < W.lv.length; li++) for (let gi = 0; gi < W.lv[li].length; gi++) { const t = W.lv[li][gi].find(x => x.co); if (t) return { W, li, gi, t, T: W.lv[li][gi] }; } return null; }
function fjLabel() { const J = FJ(); return J ? (S.mode === 'coach' ? 'Allenatore' : 'Direttore sportivo') + ' · ' + J.n + ' (' + fjDisc(J.k).toLowerCase() + ')' : ''; }
const FJ_SIS = { '121': ['1-2-1, a rombo', '1-2-1'], '22': ['2-2, a quadrato', '2-2'], '31': ['3-1', '3-1'], '40': ['4-0, di movimento', '4'] };

/* ——— le offerte ——— */
EVENTS.push({ k: 'fj_offer', from: (c, d) => d.n, when: () => false, def: 1,
  t: (c, d) => (d.k === 'c5' ? 'Calcio a 5: ' : 'Beach soccer: ') + (d.r === 'coach' ? 'ti vogliono in panchina' : 'ti vogliono come direttore sportivo'),
  b: (c, d) => `Il presidente di ${d.n} (${FUT_LV[d.k][d.li][0]} di ${fjDisc(d.k).toLowerCase()}) ti chiama: «${d.r === 'coach' ? 'Ci serve un allenatore che conosca il calcio: il campo è piccolo, ma le idee contano il doppio.' : 'Ci serve qualcuno che sappia costruire una squadra con pochi soldi.'}» ${eur(d.sal)} ${d.k === 'c5' ? 'a stagione (settembre-maggio)' : 'per l\'estate'}. Se arriva una proposta dal calcio a 11 potrai andare.`,
  o: [['Accetto', (c, m) => { const d = m.data, W = futBuild(d.k); W.lv.forEach(G => G.forEach(T => T.forEach(t => delete t.co))); const G = W.lv[d.li].find(T => T.some(t => t.n === d.n)) || W.lv[d.li][0], t = G.find(x => x.n === d.n) || pick(G); t.co = 1;
      fjSet({ k: d.k, n: t.n, li: d.li, sal: d.sal, since: S.season, conf: 60, ss: { v: 0, n: 0, p: 0 }, tac: { sis: '121', pr: 'meta', pm: 'perde' }, bud: d.r === 'coach' ? 0 : Math.round(d.sal * 1.5), boost: 0 });
      return { _r: `Sei ${d.r === 'coach' ? 'l\'allenatore' : 'il direttore sportivo'} di ${t.n}. Trovi tutto nella pagina Lavoro.` }; }], ['No, grazie', () => ({ _r: 'Ringrazi: per ora aspetti il calcio a 11.' })]] });
function fjOfferWeek() {
  const w = S.week, X = fjWho(); if (!X || X.fut) return; if (S.mode === 'coach' && (X.job || X.ct || X.u21)) return; if (S.mode === 'exec' && X.job) return; if (S.mode !== 'coach' && S.mode !== 'exec') return;
  if (S.msgs.some(m => m.ev === 'fj_offer' && m.state === 'open')) return; const k = (w >= 42 || w <= 8) && R() < 0.5 ? 'c5' : w >= 40 && w <= 50 ? 'bs' : (w >= 42 || w <= 12) ? 'c5' : null; if (!k || R() > 0.03) return;
  const rep = X.rep || 20, li = k === 'c5' ? (rep >= 40 ? 0 : rep >= 22 ? 1 : 2) : (rep >= 30 ? 0 : 1), W = futBuild(k), G = pick(W.lv[li]), t = pick(G);
  const sal = Math.round((k === 'c5' ? [30000, 10000, 3000][li] : [5000, 1500][li]) * (S.mode === 'exec' ? 0.9 : 1) * (0.8 + R() * 0.4) / 500) * 500;
  spawnEvent(EVENTS.find(e => e.k === 'fj_offer'), { k, li, n: t.n, sal, r: S.mode === 'coach' ? 'coach' : 'ds' });
}

/* ——— la partita della tua squadra, in 2D ——— */
function fjMod(J) { if (!J) return 0; if (S.mode === 'coach') { const a = S.coach.attrs || {}; return ((a.tat || 10) - 10 + (a.mot || 10) - 10 + (a.gio || 10) - 10) / 6; } return J.boost || 0; }
function futMyRes(k) { const W = futBuild(k), r = W.myRes; return r && r.w === S.season * 100 + S.week ? r : null; }
// chiamata da futPlay per la partita che ti riguarda: [gol della prima, gol della seconda]
function futMyGame(k, a, b) {
  const J = FJ(), coSide = J && J.k === k && (a.co || b.co) ? (a.co ? 0 : 1) : null, p = S.player;
  const meSide = coSide == null && (!S.mode || S.mode === 'player') && p && p.disc && (a.me || b.me) ? (a.me ? 0 : 1) : null; const my = coSide != null ? coSide : meSide; if (my == null || typeof lmPlay !== 'function') return null;
  const T = [a, b], st = [a.str, b.str]; if (coSide != null) st[my] += fjMod(J);
  const lam = lmLambdas(st[0], st[1], true).map(x => x * (k === 'c5' ? 2.4 : 3.0));
  if (coSide != null && S.mode === 'coach') { const tc = J.tac || {}, f = (x, y) => { lam[my] *= x; lam[1 - my] *= y; };
    if (tc.pr === 'alto') f(1.06, 1.05); if (tc.pr === 'basso') f(0.93, 0.9); if (tc.pm === 'sempre') f(1.08, 1.15); if (tc.pm === 'mai') f(0.97, 0.97); if (tc.sis === '40') f(1.05, 1.04); if (tc.sis === '22') f(0.97, 0.95); if (tc.sis === '31') f(1.03, 1); }
  const M = { lam, mod: [1, 1], st: [0, 0], seed: (R() * 1e9) | 0, ev: [], len: 90, noAI: 1 }; lmPlay(M, 0); const gs = [M.gh, M.ga];
  // da calciatore: giochi? gol, assist, voto (le stesse regole di prima, ma la partita è quella che vedi)
  let rec = null; if (meSide != null) { const tStr = T[my].str, o = ovr() + (p.attrs.tec ? (p.attrs.tec - 12) : 0) * 0.8 - (k === 'c5' ? 0 : 2), pres = R() < clamp(0.55 + (o - tStr) / 25, 0.15, 0.97);
    let g = 0, as = 0; if (pres) for (let i = 0; i < gs[my]; i++) { const x = R(), sh = (p.ruolo === 'A' ? 0.36 : p.ruolo === 'C' ? 0.24 : p.ruolo === 'D' ? 0.12 : 0.01) * (1 + (o - tStr) / 40); if (x < sh) g++; else if (x < sh + 0.18) as++; }
    const v = Math.round(clamp(6 + (o - tStr) / 30 + g * 0.5 + (gs[my] - gs[1 - my]) * 0.1 + (R() - 0.5), 4.5, 9.5) * 2) / 2;
    futBuild(k).myRes = { w: S.season * 100 + S.week, pres, g, a: as, v }; rec = pres ? { played: true, g, a: as, voto: v } : null; }
  try { fjLM(k, T, M, my, coSide != null, rec); } catch (x) { console.error(x); }
  if (coSide != null) J.last = { h: a.n, a: b.n, gh: gs[0], ga: gs[1], my };
  return gs;
}
function fjNames(t) { if (!t.rs || t.rs.length < 10) { const rng = lmRng([...t.n].reduce((h, c) => h * 31 + c.charCodeAt(0), 7) % 1000003); t.rs = []; for (let i = 0; i < 10; i++) t.rs.push(COGNOMI[Math.floor(rng() * COGNOMI.length)]); } return t.rs; }
function fjList(t, side, sis, meRec) {
  const sl = lmSlots(sis || '1-2-1', 5, true), nm = fjNames(t);
  const L = sl.map((q, i) => Object.assign({}, q, { id: side + 'f' + i, n: nm[i], r: q.r, num: [1, 4, 7, 10, 9][i] || i + 1 }));
  if (meRec) { const p = S.player, j = Math.max(1, L.findIndex((q, i) => i > 0 && q.r === p.ruolo)); L[j] = Object.assign({}, L[j], { id: 'me', n: p.cognome, me: true, num: p.maglia || L[j].num }); }
  return L;
}
function fjId(k, t) { return 'F5' + k + '|' + t.n; }
function fjLM(k, T, M, my, co, rec) {
  const W = futBuild(k), J = FJ(), sis = co && S.mode === 'coach' && J ? FJ_SIS[(J.tac || {}).sis || '121'][1] : '1-2-1';
  let li = 0, gi = 0; W.lv.forEach((G, a) => G.forEach((TT, b) => { if (TT.includes(T[0])) { li = a; gi = b; } }));
  const lists = [0, 1].map(s => fjList(T[s], s ? 'o' : 'n', s === my ? sis : '1-2-1', s === my ? rec : null));
  const LM = { season: S.season, week: S.week, comp: futLvName(k, li, gi), compId: null, h: fjId(k, T[0]), a: fjId(k, T[1]), mySide: my, M, T: [lmTeam(lists[0]), lmTeam(lists[1])], kits: typeof kitFor === 'function' ? [kitFor(lmClub(fjId(k, T[0])), lmClub(fjId(k, T[1])), true), kitFor(lmClub(fjId(k, T[1])), lmClub(fjId(k, T[0])), false)] : ['home', 'away'],
    rec, coach: S.mode === 'coach', fx5: 1, fut: k, fmt: { n: 5, mod: sis }, subs: [], ment: 'eq', base: false };
  lmNames(LM, 0); lmPush(LM); return LM;
}
{ const _lc = lmClub; lmClub = function (id, LM) { if (typeof id === 'string' && /^F5(c5|bs)\|/.test(id)) { if (!LM_FC[id]) { const n = id.slice(5), h = [...n].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 100003, 11);
  LM_FC[id] = { id, name: n, col: LM_COL[h % LM_COL.length], tier: 5, founded: 1980 + h % 40, str: 55, city: n.split(' ')[0] }; } return LM_FC[id]; } return _lc.apply(this, arguments); }; }
{ const _cc = lmCommit; lmCommit = function (LM) { if (LM && LM.fx5) return; return _cc.apply(this, arguments); }; }
{ const _cg = lmCoachGoals; lmCoachGoals = function (LM) { if (LM && LM.fx5) return; return _cg.apply(this, arguments); }; }
{ const _ch = lmCanChange; lmCanChange = function (LM) { if (LM && LM.fx5) return false; return _ch.apply(this, arguments); }; }
// il parquet e la sabbia
if (typeof lmPitch === 'function') { const _lp = lmPitch; lmPitch = function (ctx, LM) { const r = _lp.apply(this, arguments); if (LM && LM.fut) { ctx.save(); ctx.globalCompositeOperation = 'color'; ctx.fillStyle = LM.fut === 'c5' ? '#c98a4b' : '#e3c48a'; ctx.fillRect(0, 0, L2W, L2H); ctx.restore(); } return r; }; }
{ const _hp = lmHowPlays; lmHowPlays = function (LM, s) { if (LM && LM.fut) { const J = FJ(); return (LM.fmt && s === LM.mySide ? LM.fmt.mod : '1-2-1') + (s === LM.mySide && J && S.mode === 'coach' ? ' · la tua squadra' : '') + ' · ' + fjDisc(LM.fut).toLowerCase(); } return _hp.apply(this, arguments); }; }

/* ——— la stagione: risultati, fiducia, fine ——— */
function fjWeek() {
  const J = FJ(), X = fjWho(); if (!J) return fjOfferWeek();
  if ((S.mode === 'coach' && (X.job || X.ct || X.u21)) || (S.mode === 'exec' && X.job)) return fjEnd('Lasciata per il calcio a 11');
  const MT = fjTeam(J); if (!MT) { fjSet(null); return; } J.li = MT.li;
  if (futOn(J.k)) { S.player.money = (S.player.money || 0) + J.sal / (J.k === 'c5' ? 33 : 9); if (S.mode === 'coach') { const k = pick(['tat', 'gio', 'mot']); X.attrs[k] = clamp(X.attrs[k] + 0.02, 1, 20); }
    const L = J.last; if (L && L.w !== S.season * 100 + S.week) { L.w = S.season * 100 + S.week; const gf = L.my ? L.ga : L.gh, ga = L.my ? L.gh : L.ga, r = gf > ga ? 'v' : gf < ga ? 'p' : 'n'; J.ss[r]++; J.conf = clamp(J.conf + (r === 'v' ? 2 : r === 'p' ? -2.5 : 0), 0, 100); X.rep = clamp((X.rep || 0) + (r === 'v' ? 0.08 : -0.04), 0, 100); } }
  if (J.conf < 15) { addMsg(J.n, 'Esonerato', `La società di ${J.n} cambia ${S.mode === 'coach' ? 'allenatore' : 'direttore sportivo'}: i risultati non arrivano.`); fjEnd('Esonerato'); }
}
function fjEnd(why, pos) { const J = FJ(), X = fjWho(); if (!J) return; const M = fjTeam(J); if (M) delete M.t.co;
  (X.hist = X.hist || []).push({ stagione: seasonLabel(S.season), club: J.n, clubId: null, squadra: fjDisc(J.k), ruolo: S.mode === 'coach' ? 'Allenatore' : 'Direttore sportivo', v: J.ss.v, n: J.ss.n, p: J.ss.p, pos: pos || '—', note: why }); fjSet(null); }
// a fine stagione (prima che la classifica si azzeri)
{ const _fe = futEnd; futEnd = function (k) { const J = FJ(); let info = null;
  try { if (J && J.k === k) { const M = fjTeam(J); if (M) { const s = futSort(M.T), pos = s.indexOf(M.t) + 1, exp = M.T.slice().sort((a, b) => b.str - a.str).indexOf(M.t) + 1; info = { pos, exp, li: M.li, n: M.T.length, lvn: futLvName(k, M.li, M.gi) }; } } } catch (x) { console.error(x); }
  const r = _fe.apply(this, arguments);
  if (info) { const X = fjWho(), J2 = FJ(), champ = info.pos === 1 && info.li === 0, up = info.pos === 1 && info.li > 0, down = info.pos >= info.n - 1 && info.li < FUT_LV[k].length - 1;
    if (champ) (X.trofei = X.trofei || []).push(seasonLabel(S.season) + ' — Scudetto ' + fjDisc(k).toLowerCase() + ' (' + J2.n + ')');
    if (up) (X.trofei = X.trofei || []).push(seasonLabel(S.season) + ' — Promozione in ' + FUT_LV[k][info.li - 1][0] + ' di ' + fjDisc(k).toLowerCase() + ' (' + J2.n + ')');
    J2.conf = clamp(J2.conf + (info.exp - info.pos) * 4 + (champ || up ? 15 : 0) - (down ? 20 : 0), 0, 100);
    const note = `${info.pos}° in ${info.lvn}${champ ? ' · campioni d\'Italia' : up ? ' · promossi' : down ? ' · retrocessi' : ''}`;
    X.hist = X.hist || []; X.hist.push({ stagione: seasonLabel(S.season), club: J2.n, clubId: null, squadra: fjDisc(k), ruolo: S.mode === 'coach' ? 'Allenatore' : 'Direttore sportivo', v: J2.ss.v, n: J2.ss.n, p: J2.ss.p, pos: info.pos + '°', note });
    const stay = J2.conf >= 45; addMsg(J2.n, stay ? 'Si continua insieme' : 'Ci salutiamo', `Stagione finita: ${note}. ${J2.ss.v} vittorie, ${J2.ss.n} pareggi, ${J2.ss.p} sconfitte (ci si aspettava il ${info.exp}° posto). ${stay ? 'Il presidente ti conferma per la prossima stagione.' : 'Il presidente ringrazia, ma cambia.'}`);
    J2.ss = { v: 0, n: 0, p: 0 }; J2.boost = 0; if (S.mode === 'exec') J2.bud = (J2.bud || 0) + Math.round(J2.sal * 1.5); if (!stay) { const M = fjTeam(J2); if (M) delete M.t.co; fjSet(null); } else if (J2.k === 'bs') { /* l'estate dopo si riparte */ } }
  return r; }; }
// futPlay: la partita della tua squadra si gioca davvero (in 2D)
{ const _aw = advanceWeek; advanceWeek = function () { const r = _aw.apply(this, arguments); try { if (S && (S.mode === 'coach' || S.mode === 'exec')) fjWeek(); } catch (x) { console.error(x); } return r; }; }

/* ——— nella pagina Lavoro ——— */
function fjHTML() { const J = FJ(); if (!J) return ''; const M = fjTeam(J); if (!M) return ''; const tb = futSort(M.T), pos = tb.indexOf(M.t) + 1, co = S.mode === 'coach', tc = J.tac || {};
  const sel = (id, opts, v) => `<select id="${id}" style="width:auto">${opts.map(([k, n]) => `<option value="${k}" ${v === k ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
  return `<div class="card" style="grid-column:1/-1"><h3>${fjDisc(J.k)} · ${esc(J.n)}</h3><div class="kv">
    <span>Ruolo</span><span>${co ? 'Allenatore' : 'Direttore sportivo'} · ${eur(J.sal)} ${J.k === 'c5' ? 'a stagione' : 'per l\'estate'}</span><span>Campionato</span><span>${esc(futLvName(J.k, M.li, M.gi))}${pos ? ' · ' + pos + '°' : ''} ${futOn(J.k) ? '' : '<span class="mute">(fuori stagione)</span>'}</span>
    <span>Fiducia della società</span><span>${confBar(Math.round(J.conf))}</span><span>Bilancio</span><span>${J.ss.v}V ${J.ss.n}N ${J.ss.p}P</span>
    <span>Ultima partita</span><span>${J.last ? esc(`${J.last.h} ${J.last.gh}-${J.last.ga} ${J.last.a}`) + ' <span class="mute">(in 2D nella pagina Partita)</span>' : '—'}</span>
    ${co ? `<span>Sistema</span><span>${sel('fjSis', Object.entries(FJ_SIS).map(([k, v]) => [k, v[0]]), tc.sis || '121')}</span><span>Pressing</span><span>${sel('fjPr', [['alto', 'Tutto campo'], ['meta', 'Da metà campo'], ['basso', 'Basso, si aspetta']], tc.pr || 'meta')}</span>
      <span>Portiere di movimento</span><span>${sel('fjPm', [['mai', 'Mai'], ['perde', 'Solo se perdiamo nel finale'], ['sempre', 'Spesso, per attaccare in cinque']], tc.pm || 'perde')}</span>`
    : `<span>Budget</span><span>${eur(J.bud || 0)} · forza della squadra ${Math.round(M.t.str + (J.boost || 0))}</span>`}</div>
    ${co ? '<p class="mute" style="font-size:.82rem">Il 4-0 e il portiere di movimento fanno segnare di più ma lasciano spazio; il pressing basso chiude le partite. Conta anche la tua bravura (tattica, motivazione, gestione del gruppo).</p>'
      : `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><button id="fjBuy" ${(J.bud || 0) < fjCost(J) || (J.boost || 0) >= 6 ? 'disabled' : ''}>Prendi un rinforzo (${eur(fjCost(J))})</button><button id="fjSell" ${(J.boost || 0) <= -4 ? 'disabled' : ''}>Cedi un ingaggio pesante (+${eur(Math.round(fjCost(J) * 0.6))})</button></div>`}
    <table style="margin-top:8px"><tr><th>#</th><th>Squadra</th><th class="n">G</th><th class="n">GF-GS</th><th class="n">Pt</th></tr>${tb.map((t, i) => `<tr class="${t.co ? 'hl' : ''}"><td>${i + 1}</td><td>${esc(t.n)}</td><td class="n">${t.g}</td><td class="n">${t.gf}-${t.gs}</td><td class="n">${t.pt}</td></tr>`).join('')}</table>
    <div class="row" style="margin-top:8px"><button class="no" id="fjQuit">Lascia l'incarico</button></div></div>`; }
function fjCost(J) { return J.k === 'c5' ? [20000, 7000, 2500][J.li] || 2500 : [4000, 1200][J.li] || 1200; }
if (typeof CVIEWS !== 'undefined' && CVIEWS.lavoro) { const _l = CVIEWS.lavoro; CVIEWS.lavoro = function () { const h = _l.apply(this, arguments); try { return fjHTML() + h; } catch (x) { console.error(x); return h; } }; }
if (typeof XVIEWS !== 'undefined' && XVIEWS.lavoro) { const _l = XVIEWS.lavoro; XVIEWS.lavoro = function () { const h = _l.apply(this, arguments); try { return fjHTML() + h; } catch (x) { console.error(x); return h; } }; }
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('change', e => { const J = FJ(), id = e.target && e.target.id; if (!J || !/^fj(Sis|Pr|Pm)$/.test(id || '')) return; J.tac = J.tac || {}; J.tac[{ fjSis: 'sis', fjPr: 'pr', fjPm: 'pm' }[id]] = e.target.value; saveLocal(); render(); });
  document.addEventListener('click', e => { const J = FJ(), id = e.target && e.target.id; if (!J || !/^fj(Buy|Sell|Quit)$/.test(id || '')) return;
    if (id === 'fjBuy' && (J.bud || 0) >= fjCost(J)) { J.bud -= fjCost(J); J.boost = (J.boost || 0) + 1.5; toast('Rinforzo preso: la squadra sale'); }
    if (id === 'fjSell') { J.bud = (J.bud || 0) + Math.round(fjCost(J) * 0.6); J.boost = (J.boost || 0) - 1.2; J.conf = clamp(J.conf + 1, 0, 100); toast('Ingaggio ceduto: il presidente apprezza i conti'); }
    if (id === 'fjQuit') { fjEnd('Dimissioni'); toast('Hai lasciato l\'incarico'); }
    saveLocal(); render(); });
}
