/* V.0.78.0 — Le nazionali giovanili, dall'Under 21 all'Under 15: panchine, tornei veri, istruzioni e partite in 2D.
   - Le federazioni offrono le panchine di Under 21, 20, 19, 18, 17, 16 e 15 (UEFA A per le più grandi, UEFA B per le
     più piccole; conta l'esperienza con i settori giovanili). Ogni categoria ha la sua regola d'età (nati dal 1° gennaio).
   - Ogni categoria ha il suo calendario: Under 21 girone di qualificazione ed Europeo; Under 19 e Under 17 turno di
     qualificazione, turno élite e fase finale (Europeo, o il torneo della confederazione), con il Mondiale Under 17
     d'autunno per chi arriva in semifinale; Under 20 il torneo élite e, negli anni dispari, il Mondiale Under 20;
     Under 18, 16 e 15 amichevoli nelle soste e un torneo internazionale (Montaigu per l'Under 16).
   - Le istruzioni del CT anche nelle giovanili (con l'intesa che cresce a ogni raduno) e le partite in 2D, con le
     scelte dalla panchina nelle partite che non decidono subito niente; il prepartita la settimana prima. */

const YC = {
  21: { n: 'Under 21', lic: 'A', rep: [28, 70], sal: 0.35, k: 'lg' },
  20: { n: 'Under 20', lic: 'A', rep: [24, 64], sal: 0.26, k: 'u20' },
  19: { n: 'Under 19', lic: 'A', rep: [20, 60], sal: 0.22, k: 'el', fin: [45, 46, 47] },
  18: { n: 'Under 18', lic: 'B', rep: [16, 56], sal: 0.17, k: 'fr', tor: 'Torneo internazionale Under 18', torW: 33 },
  17: { n: 'Under 17', lic: 'B', rep: [14, 56], sal: 0.17, k: 'el', fin: [37, 38, 39], wc: [12, 13, 14] },
  16: { n: 'Under 16', lic: 'B', rep: [10, 52], sal: 0.13, k: 'fr', tor: 'Torneo di Montaigu', torW: 32 },
  15: { n: 'Under 15', lic: 'B', rep: [8, 50], sal: 0.11, k: 'fr', tor: 'Torneo di sviluppo UEFA', torW: 34 }
};
const Y_CONF = { UEFA: 'Europeo', CONMEBOL: 'Sudamericano', CAF: 'Coppa d\'Africa', AFC: 'Coppa d\'Asia', CONCACAF: 'Campionato CONCACAF', OFC: 'Campionato dell\'Oceania' };
function yCat() { const t = u21Of(); return t && t.cat ? t.cat : 21; }
function ycName(n) { return (YC[n || yCat()] || YC[21]).n; }
function yFinName(c, n) { const f = Y_CONF[(NT[c] || [])[1]] || 'Campionato continentale'; return f + ' ' + ycName(n); }
function yLim(n) { n = n || yCat(); return n === 21 ? u21Year() - 23 : S.season + 1 - n; }          // nati dal 1° gennaio di quest'anno

/* ——— il bacino di ogni categoria ——— */
u21Gen = function (c) {
  const n = yCat(); S.ntGenU = S.ntGenU || {}; const key = c + '|' + n; let G = S.ntGenU[key];
  if (!G || G.s !== S.season) { const base = ntGen(c); const top = (base.length ? base.reduce((a, x) => Math.max(a, x.ovr), 0) : 64) - 9 - (21 - n) * 2.6;
    let s = 0; for (const ch of c) s = s * 31 + ch.charCodeAt(0); const rng = typeof lmRng === 'function' ? lmRng(s * 13 + S.season + n * 101) : R, cl = n >= 19 ? ntGenClubs(c) : ['settore giovanile · ' + ntName(c)], L = [];
    ['P', 'P', 'P'].concat(Array(10).fill('D'), Array(10).fill('C'), Array(7).fill('A')).forEach((r, i) => { const [nm, s2] = ntGenName(c, rng);
      L.push({ id: 'g' + c + 'u' + n + 'i' + i + 's' + S.season, nome: nm, cognome: s2, ruolo: r, nato: Math.round((S.season + 0.67 - (n - 2.4 + rng() * 2)) * 100) / 100, ovr: Math.round((top - (i % 10) * 0.8 - rng() * 4) * 10) / 10, club: cl[Math.floor(rng() * cl.length)], inj: 0, gen: 1 }); });
    G = S.ntGenU[key] = { s: S.season, l: L }; }
  return G.l;
};
u21Pool = function (c) {
  const n = yCat(), lim = yLim(n), by = x => Math.floor(S.season + 0.6 - ageAtNato(x.nato));
  const db = (ntIdx()[c] || []).filter(x => x.cl !== -2 && x.cl !== -3 && by(x) >= lim && ageAtNato(x.nato) >= n - 4);
  return db.concat(c === 'ITA' && db.length > 40 ? [] : u21Gen(c)).sort((a, b) => b.ovr - a.ovr).slice(0, 50);
};
{ const _us = u21Str; u21Str = function (c) { return _us.apply(this, arguments) - (21 - yCat()) * 1.5; }; }

/* ——— le partite: in 2D con le istruzioni ——— */
let YCTX = 0;
function yCtx(fn) { YCTX++; try { return fn(); } finally { YCTX--; } }
{ const _co = ctOf; ctOf = function () { if (YCTX) return u21Of(); return _co.apply(this, arguments); }; }
{ const _cx = ctXI; ctXI = function (c) { if (YCTX && u21Of() && c === u21Of().c) return u21XI(); return _cx.apply(this, arguments); }; }
{ const _ns = ntSquad; ntSquad = function (c) { if (YCTX && u21Of()) return c === u21Of().c ? u21Squad() : u21Pool(c); return _ns.apply(this, arguments); }; }
function ytTiProfile(t) { return yCtx(() => ctTiProfile(t)); }

// una partita: o = { opp, home, tag, g (gruppo da aggiornare), live (si può cambiare dalla panchina), neutral, w (peso) }
function yPlay(o) {
  const t = u21Of(), n = yCat(), sh = u21Str(t.c) + (o.home && !o.neutral ? 1 : 0), so = u21Str(o.opp) + (!o.home && !o.neutral ? 1 : 0);
  const h = o.home ? t.c : o.opp, a = o.home ? o.opp : t.c; let gh, ga, M = null;
  if (typeof liveMatch === 'function') { yCtx(() => { NT2D = { o: { neutral: o.neutral }, M: null, h, a }; try { [gh, ga] = simMatch(o.home ? sh : so, o.home ? so : sh); M = NT2D.M; } finally { NT2D = null; } }); }
  else [gh, ga] = simMatch(o.home ? sh : so, o.home ? so : sh);
  const gf = o.home ? gh : ga, gs = o.home ? ga : gh, xi = u21XI(), sc = [];
  for (let i = 0; i < gf; i++) { const w = xi.map(x => ({ A: 5, C: 2.2, D: 0.7, P: 0.02 }[x.ruolo])), tot = w.reduce((p, q) => p + q, 0); let q = R() * tot, k = 0; for (; k < xi.length - 1; k++) { q -= w[k]; if (q <= 0) break; } sc.push(xi[k]); (xi[k].u21 = xi[k].u21 || [0, 0])[1]++; }
  xi.forEach(x => { x.u21 = x.u21 || [0, 0]; x.u21[0]++; });
  const r = gf > gs ? 'v' : gf < gs ? 'p' : 'n', wt = o.w == null ? 1 : o.w; t.ss[r]++;
  t.conf = clamp(t.conf + (r === 'v' ? 4 : r === 'p' ? -5 : 0) * wt, 0, 100); S.coach.rep = clamp(S.coach.rep + (r === 'v' ? 0.4 : r === 'p' ? -0.3 : 0) * wt, 0, 100);
  const nm = ycName(n).replace('Under ', 'U'), txt = `${ntName(h)} ${nm} – ${ntName(a)} ${nm} ${gh}-${ga}`;
  addMsg('Federazione — ' + ntName(t.c), 'Tabellino ' + ycName(n) + ': ' + txt, `${o.tag}\n${txt}\n\n${ntName(t.c)} ${nm} (${t.mod || '4-4-2'}): ${xi.map(x => x.ruolo + ' ' + x.cognome).join(' · ')}\nMarcatori: ${sc.length ? sc.map(x => x.cognome).join(', ') : 'nessuno'}${M ? '\n\nLa partita è nella pagina Partita.' : ''}`);
  (t.log = t.log || []).push(seasonLabel(S.season) + ' · ' + txt); t.log = t.log.slice(-30);
  if (M) try { yCtx(() => natBuildLM(h, a, M, {}, [gh, ga])); const LM = S.lastMatch; if (LM && LM.nat) { LM.ynt = 1; LM.comp = ycName(n) + ' · ' + o.tag; LM.grp = o.live ? 1 : 0; LM.yFx = { opp: o.opp, g: o.g || null, my: t.c }; } } catch (x) { console.error(x); }
  if (o.g) yRes(o.g, t.c, o.opp, gf, gs, 1);
  ti_fam(t);
  return [gf, gs];
}
function ti_fam(t) { if (t.tiW === S.season * 100 + S.week) return; t.tiW = S.season * 100 + S.week; ctTi(t); t.tiFam = clamp(t.tiFam + 12 + ((S.coach.attrs.tat || 10) - 10), 0, 100); }
function yG(key) { const t = u21Of(); return t && t.y && t.y.G[key]; }
function yRes(key, x, y, gx, gy, sign) { const G = yG(key); if (!G) return; const pt = (a, b) => a > b ? 3 : a === b ? 1 : 0;
  G.pts[x] += sign * pt(gx, gy); G.pts[y] += sign * pt(gy, gx); G.gd[x] += sign * (gx - gy); G.gd[y] += sign * (gy - gx); G.gp[x] += sign; G.gp[y] += sign; }
function ySimOthers(key, a, b) { const G = yG(key); if (!G) return; const oth = G.teams.filter(c => c !== a && c !== b);
  for (let i = 0; i + 1 < oth.length; i += 2) { const [x, y] = simMatch(u21Str(oth[i]) + 0.5, u21Str(oth[i + 1])); yRes(key, oth[i], oth[i + 1], x, y, 1); } }
function yRank(key) { const G = yG(key); return G.teams.slice().sort((a, b) => G.pts[b] - G.pts[a] || G.gd[b] - G.gd[a]); }
// il risultato cambiato dalla panchina
function yCommit(LM, old, nw) {
  if (nw[0] === old[0] && nw[1] === old[1]) return; const t = u21Of(); if (!t || !LM.yFx) return; const my = LM.mySide, f = LM.yFx, cls = (x, y) => x > y ? 'v' : x < y ? 'p' : 'n';
  if (f.g && yG(f.g)) { yRes(f.g, f.my, f.opp, old[my], old[1 - my], -1); yRes(f.g, f.my, f.opp, nw[my], nw[1 - my], 1); }
  t.ss[cls(old[my], old[1 - my])] = Math.max(0, t.ss[cls(old[my], old[1 - my])] - 1); t.ss[cls(nw[my], nw[1 - my])]++;
}

/* ——— il calendario della stagione ——— */
function yNewG(teams) { const G = { teams, pts: {}, gd: {}, gp: {} }; teams.forEach(c => { G.pts[c] = 0; G.gd[c] = 0; G.gp[c] = 0; }); return G; }
function yOpps(c, k, strong) { let L = Object.keys(NT).filter(x => x !== c && NT[x][1] === NT[c][1]); if (L.length < k) L = Object.keys(NT).filter(x => x !== c);
  if (strong) L = L.sort((a, b) => ntStr(b) - ntStr(a)).slice(0, Math.max(k, 14)); return shuffle(L).slice(0, k); }
function yBuild(t) {
  const n = t.cat || 21, C = YC[n], y = t.y = { s: S.season, cal: [], G: {}, fin: null, notes: [] }, cal = y.cal, add = (w, opp, home, tag, g, live, extra) => cal.push(Object.assign({ w, opp, home, tag, g, live }, extra || {}));
  const fr = (w, k) => { yOpps(t.c, k).forEach((o, i) => add(w, o, i % 2 === 0, 'Amichevole', null, 1, { wt: 0.4 })); };
  if (C.k === 'lg') { const G = y.G.g = yNewG([t.c].concat(yOpps(t.c, 5))); for (let i = 0; i < 10; i++) add(NT_WIN[Math.floor(i / 2)], G.teams[1 + (i % 5)], i < 5 ? i % 2 === 0 : i % 2 === 1, 'Qualificazioni all\'' + yFinName(t.c, n), 'g', 1);
    y.end = { w: 42, g: 'g' }; }
  else if (C.k === 'u20') { const G = y.G.g = yNewG([t.c].concat(yOpps(t.c, 7))), W = [1, 6, 6, 11, 11, 30, 30]; W.forEach((w, i) => add(w, G.teams[1 + i], i % 2 === 0, 'Torneo élite Under 20', 'g', 1));
    fr(41, 2); y.end = { w: 31, g: 'g' };
    if (S.season % 2 === 1) { const UE = Object.keys(NT).filter(c => NT[c][1] === NT[t.c][1]).sort((a, b) => ntStr(b) - ntStr(a)), q = UE.indexOf(t.c) < 6 ? R() < 0.75 : R() < 0.3;
      y.notes.push(q ? 'In questa stagione c\'è il Mondiale Under 20 (settembre-ottobre): siamo qualificati con l\'Europeo Under 19 dell\'estate.' : 'Il Mondiale Under 20 di questa stagione si gioca senza di noi: l\'Under 19 dell\'estate non si è qualificata.');
      if (q) t.wc = { r: 0, W: [3, 4, 5], name: 'Mondiale Under 20' }; } }
  else if (C.k === 'el') { const G = y.G.q = yNewG([t.c].concat(yOpps(t.c, 3))); for (let i = 0; i < 3; i++) add(6, G.teams[1 + i], false, 'Turno di qualificazione dell\'' + yFinName(t.c, n), 'q', 1, { neutral: 1 });
    fr(1, 2); fr(11, 2); if (C.fin[0] > 41) fr(41, 2); y.qW = 7; y.elW = 30; y.elR = 31;
    if (C.wc && t.wcq === S.season) t.wc = { r: 0, W: C.wc, name: 'Mondiale Under 17' }; }
  else { NT_WIN.forEach(w => fr(w, 2)); const G = y.G.tor = yNewG([t.c].concat(yOpps(t.c, 3))); for (let i = 0; i < 3; i++) add(C.torW, G.teams[1 + i], false, C.tor, 'tor', 1, { neutral: 1 }); y.end = { w: C.torW + 1, g: 'tor', tor: 1 }; }
  cal.sort((a, b) => a.w - b.w);
  // arrivi a stagione iniziata: le partite già giocate (senza di te)
  cal.filter(e => e.w < S.week).forEach(e => { e.done = 1; if (!e.g || !e.opp) return; const [x, yy] = simMatch(u21Str(t.c), u21Str(e.opp)); yRes(e.g, t.c, e.opp, x, yy, 1); ySimOthers(e.g, t.c, e.opp); });
  // salvataggi di prima (V.0.66.0): il girone dell'Under 21 già in corso resta quello
  if (n === 21 && t.g && t.g.s === S.season && t.g.teams) { const G = y.G.g; G.teams = t.g.teams.slice(); G.teams.forEach(c => { G.pts[c] = t.g.pts[c] || 0; G.gd[c] = 0; G.gp[c] = t.g.gp[c] || 0; });
    cal.forEach((e, i) => { if (e.g === 'g') { e.opp = G.teams[1 + (i % 5)]; e.done = i < (t.g.i || 0) ? 1 : e.done; } }); }
  t.g = y.G.g ? Object.assign(y.G.g, { s: S.season }) : null;
  if (y.notes.length) addMsg('Federazione — ' + ntName(t.c), ycName(n) + ': la stagione', y.notes.join('\n'));
}
function yKO(t, X, tag, onWin) {        // una fase a eliminazione (quarti, semifinale, finale): una partita a settimana
  const rn = ['Quarti di finale', 'Semifinale', 'Finale'][X.r], opp = yOpps(t.c, 1, true)[0];
  const [gf, ga] = yPlay({ opp, home: false, neutral: 1, tag: tag + ' · ' + rn, w: 1.5 }); const win = gf > ga || (gf === ga && R() < 0.5 + (u21Str(t.c) - u21Str(opp)) / 40);
  if (gf === ga) addMsg('Federazione — ' + ntName(t.c), rn + ': ai rigori', win ? 'Passiamo ai rigori!' : 'Fuori ai rigori.');
  if (!win) { addMsg('Federazione — ' + ntName(t.c), tag + ': è finita', `Eliminati in ${rn.toLowerCase()}. ${X.r >= 1 ? 'Un buon torneo.' : ''}`); t.conf = clamp(t.conf + X.r * 6, 0, 100); if (onWin) onWin(X.r, false); return false; }
  if (X.r === 2) { (S.coach.trofei = S.coach.trofei || []).push(seasonLabel(S.season) + ' — ' + tag + ' (' + ntName(t.c) + ', CT)'); S.coach.rep = clamp(S.coach.rep + (yCat() >= 19 ? 8 : 5), 0, 100); t.conf = 100;
    addMsg('Federazione — ' + ntName(t.c), 'Campioni! ' + tag, `${ntName(t.c)} vince: ${tag}. Tanti di questi ragazzi li rivedrai in alto.`); if (onWin) onWin(3, true); return false; }
  X.r++; if (onWin) onWin(X.r, null); return true;
}
u21Week = function () {
  const co = S.coach; if (!co || S.mode !== 'coach') return; const t = co.u21, w = S.week;
  if (t) {
    if (co.job || co.ct) { u21End(co.job ? 'Lasciata per un club' : 'Passato alla nazionale maggiore'); return; }
    const n = t.cat || 21, C = YC[n], tag = ycName(n);
    S.player.money += t.sal / 52; const k = pick(n >= 19 ? ['gio', 'tat', 'mot'] : ['gio', 'gio', 'mot']); co.attrs[k] = clamp(co.attrs[k] + 0.03, 1, 20);
    if (!t.y || t.y.s !== S.season) yBuild(t);
    const y = t.y;
    // il prepartita
    const next = y.cal.filter(e => e.w === w + 1 && !e.done && e.opp);
    if (next.length) { const P = ytTiProfile(t), sc = c => { const L = u21Pool(c).slice(0, 2); return L.map(x => x.cognome + ' (' + x.ruolo + ')').join(' e '); };
      addMsg('Staff — ' + ntName(t.c) + ' ' + tag, 'Prepartita: la settimana prossima', `Le convocazioni sono nella pagina della nazionale. Si gioca:\n${next.map(e => `• ${e.tag}: ${e.home ? ntName(t.c) + ' – ' + ntName(e.opp) : ntName(e.opp) + ' – ' + ntName(t.c)}${e.neutral ? ' (campo neutro)' : ''}. Da tenere d'occhio: ${sc(e.opp)}.`).join('\n')}\n\nLe istruzioni sono coerenti con i ragazzi al ${Math.round(50 + P.fit * 50)}%, l'intesa è al ${Math.round(t.tiFam)}%.`); }
    // le partite della settimana
    y.cal.filter(e => e.w === w && !e.done && e.opp).forEach(e => { e.done = 1; yPlay({ opp: e.opp, home: e.home, neutral: e.neutral, tag: e.tag, g: e.g, live: e.live, w: e.wt });
      if (e.g) ySimOthers(e.g, t.c, e.opp); });
    // chiusure dei gironi
    if (y.end && w === y.end.w && !y.end.done) { y.end.done = 1; const rk = yRank(y.end.g), pos = rk.indexOf(t.c) + 1;
      if (C.k === 'lg') { if (pos === 1 || (pos === 2 && R() < 0.5)) { t.conf = clamp(t.conf + 10, 0, 100); co.rep = clamp(co.rep + 2, 0, 100); t.eu = { r: 0 }; addMsg('Federazione — ' + ntName(t.c), 'Qualificati: ' + yFinName(t.c, n), `Girone chiuso al ${pos}° posto: la fase finale si gioca d'estate.`); }
        else { t.conf = clamp(t.conf - 12, 0, 100); addMsg('Federazione — ' + ntName(t.c), 'Fuori: ' + yFinName(t.c, n), `Girone chiuso al ${pos}° posto: niente fase finale. La federazione si aspettava di più.`); } }
      else if (y.end.tor || C.k === 'u20') { const nm = y.end.tor ? C.tor : 'Torneo élite Under 20';
        if (pos === 1) { (co.trofei = co.trofei || []).push(seasonLabel(S.season) + ' — ' + nm + ' (' + ntName(t.c) + ' ' + tag + ', CT)'); t.conf = clamp(t.conf + 8, 0, 100); co.rep = clamp(co.rep + 1.5, 0, 100); }
        else t.conf = clamp(t.conf + (pos === 2 ? 2 : pos >= 4 ? -6 : -2), 0, 100);
        addMsg('Federazione — ' + ntName(t.c), nm + (pos === 1 ? ': lo vinciamo!' : ': ' + pos + '° posto'), `Classifica finale: ${rk.map((c, i) => (i + 1) + '. ' + ntName(c) + ' ' + yG(y.end.g).pts[c]).join(' · ')}`); } }
    if (C.k === 'el') {
      if (w === y.qW && !y.qD) { y.qD = 1; const rk = yRank('q'), pos = rk.indexOf(t.c) + 1;
        if (pos <= 2) { const G = y.G.el = yNewG([t.c].concat(yOpps(t.c, 3, true).filter(c => !y.G.q.teams.includes(c)).slice(0, 3)));
          if (G.teams.length < 4) G.teams = [t.c].concat(yOpps(t.c, 3)); G.teams.forEach(c => { G.pts[c] = 0; G.gd[c] = 0; G.gp[c] = 0; });
          for (let i = 0; i < 3; i++) y.cal.push({ w: y.elW, opp: G.teams[1 + i], home: i === 0, tag: 'Turno élite dell\'' + yFinName(t.c, n), g: 'el', live: 1, neutral: i ? 1 : 0 });
          t.conf = clamp(t.conf + 3, 0, 100); addMsg('Federazione — ' + ntName(t.c), tag + ': al turno élite', `Turno di qualificazione chiuso al ${pos}° posto. A marzo il turno élite con ${G.teams.slice(1).map(ntName).join(', ')}: passa la prima.`); }
        else { t.conf = clamp(t.conf - 15, 0, 100); addMsg('Federazione — ' + ntName(t.c), tag + ': fuori al primo turno', `Turno di qualificazione chiuso al ${pos}° posto. Niente turno élite: un brutto colpo per il movimento.`); } }
      if (w === y.elR && y.G.el && !y.elD) { y.elD = 1; const rk = yRank('el'), pos = rk.indexOf(t.c) + 1;
        if (pos === 1 || (pos === 2 && R() < 0.4)) { t.eu = { r: 0 }; t.conf = clamp(t.conf + 10, 0, 100); co.rep = clamp(co.rep + 2, 0, 100); addMsg('Federazione — ' + ntName(t.c), 'Qualificati: ' + yFinName(t.c, n), `Turno élite chiuso al ${pos}° posto: andiamo alla fase finale.`); }
        else { t.conf = clamp(t.conf - 8, 0, 100); addMsg('Federazione — ' + ntName(t.c), 'Fuori: ' + yFinName(t.c, n), `Turno élite chiuso al ${pos}° posto: niente fase finale.`); } } }
    // fasi finali e mondiali
    const F = C.k === 'lg' ? [46, 47, 48] : C.fin;
    if (t.eu && F && w === F[t.eu.r]) { if (!yKO(t, t.eu, yFinName(t.c, n), (r, won) => { if (C.wc && (r >= 1 || won)) t.wcq = S.season + 1; })) t.eu = null; }
    if (t.wc && w === t.wc.W[t.wc.r]) { if (!yKO(t, t.wc, t.wc.name)) t.wc = null; }
    if (t.conf < 20) { u21End('Esonerato'); addMsg('Federazione — ' + ntName(t.c), 'Esonerato', 'La federazione cambia il CT dell\'' + tag + '.'); return; }
    if (t.until && S.season > t.until && w === 46) { if (t.conf >= 50) { t.until = S.season + 2; addMsg('Federazione — ' + ntName(t.c), 'Rinnovo', 'Rinnovato per due anni con l\'' + tag + '.'); } else { u21End('Contratto scaduto'); addMsg('Federazione — ' + ntName(t.c), 'Fine del contratto', 'Il contratto con l\'' + tag + ' non viene rinnovato.'); } }
    // fine stagione: chi sale di categoria
    if (w === 44 && t.upW !== S.season) { t.upW = S.season;
      const best = u21Squad().slice().sort((a, b) => b.ovr - a.ovr).slice(0, 3); if (n < 21 && best.length) addMsg('Federazione — ' + ntName(t.c), tag + ': il bilancio della stagione', `${t.ss.v} vittorie, ${t.ss.n} pareggi, ${t.ss.p} sconfitte finora. I ragazzi più pronti per salire di categoria: ${best.map(x => x.nome + ' ' + x.cognome + ' (' + x.ruolo + ')').join(', ')}.`); }
    return;
  }
  // le offerte
  if (co.job || co.ct || S.msgs.some(m => m.ev === 'u21_offer' && m.state === 'open')) return;
  const yx = (co.hist || []).filter(h => /Primavera|Under|Allievi|Giovanissimi|Juniores|Esordienti|Pulcini/.test(h.squadra || '')).length;
  const cats = Object.keys(YC).map(Number).filter(n => hasLic(YC[n].lic) && co.rep >= YC[n].rep[0] - Math.min(8, yx * 2) && co.rep <= YC[n].rep[1]); if (!cats.length) return;
  if (R() > ((w >= 44 || w <= 6) ? 0.03 : 0.008) * (1 + Math.min(1.5, yx * 0.3)) * (1 + 0.2 * (cats.length - 1))) return;
  const n = co.rep >= 40 ? pick(cats.filter(x => x >= 19).concat(cats)) : pick(cats), lo = n === 21 ? 14 : 14 + (21 - n) * 2;
  const L = Object.keys(NT).filter(c => ctPrest(c) - lo <= co.rep + 8 && ctPrest(c) - lo >= co.rep - 25 && (c !== 'ITA' || co.rep >= (n >= 19 ? 55 : 40))); if (!L.length) return;
  const c = pick(L); spawnEvent(EVENTS.find(e => e.k === 'u21_offer'), { c, n: ntName(c), cat: n, sal: Math.round(ctSal(c) * YC[n].sal / 1000) * 1000 });
};
u21End = function (why) { const co = S.coach, t = co.u21; if (!t) return; const nm = ycName(t.cat || 21);
  co.hist.push({ stagione: seasonLabel(S.season), club: ntName(t.c) + ' ' + nm, clubId: null, squadra: 'Nazionale ' + nm, ruolo: 'Commissario tecnico', v: t.ss.v, n: t.ss.n, p: t.ss.p, pos: '—', note: why }); co.u21 = null; };
{ const E = EVENTS.find(e => e.k === 'u21_offer'); if (E) {
  E.t = (c, d) => 'L\'' + ycName(d.cat || 21) + ' di ' + d.n;
  E.b = (c, d) => { const n = d.cat || 21, C = YC[n], what = C.k === 'lg' ? 'girone di qualificazione e fase finale d\'estate' : C.k === 'el' ? 'turno di qualificazione, turno élite e fase finale' + (C.wc ? ', e il Mondiale Under 17 per chi arriva in semifinale' : '') : C.k === 'u20' ? 'il torneo élite e, negli anni dispari, il Mondiale Under 20' : 'amichevoli nelle soste e il ' + C.tor;
    return `La federazione ti offre la panchina della nazionale ${C.n}: ${eur(d.sal)} a stagione, contratto di due anni. Si gioca: ${what}. ${n <= 17 ? 'Qui conta far crescere i ragazzi più dei risultati.' : 'Si lavora con i ragazzi migliori del paese.'}`; };
  E.o = [['Accetto', (c, m) => { const d = m.data; S.coach.u21 = { c: d.c, cat: d.cat || 21, sal: d.sal, since: S.season, until: S.season + 2, conf: 60, sq: null, ss: { v: 0, n: 0, p: 0 } }; return { _r: 'Sei il CT dell\'' + ycName(d.cat || 21) + ' di ' + d.n + '. Trovi tutto nella pagina Nazionale (CT).' }; }], ['No, grazie', () => ({ _r: 'Rifiuti con cortesia.' })]]; } }

function yBusy(w) { const t = u21Of(); if (!t || !t.y || t.y.s !== S.season) return false; const C = YC[t.cat || 21]; return t.y.cal.some(e => e.w === w) || !!(t.eu && (C.k === 'lg' ? [46, 47, 48] : C.fin || []).includes(w)) || !!(t.wc && t.wc.W.includes(w)); }

/* ——— nella pagina della nazionale ——— */
function yGHTML(key, title) { const G = yG(key), t = u21Of(); if (!G) return ''; return `<table style="margin-top:8px"><tr><th>${esc(title)}</th><th class="n">G</th><th class="n">DR</th><th class="n">Pt</th></tr>${yRank(key).map(c => `<tr class="${c === t.c ? 'hl' : ''}"><td>${esc(ntName(c))}</td><td class="n">${G.gp[c]}</td><td class="n">${G.gd[c] > 0 ? '+' : ''}${G.gd[c]}</td><td class="n">${G.pts[c]}</td></tr>`).join('')}</table>`; }
{ const _uh = u21HTML; u21HTML = function () {
  const t = u21Of(); if (!t) return ''; if (!t.y || t.y.s !== S.season) yBuild(t); const n = t.cat || 21, C = YC[n], nm = ycName(n), y = t.y;
  let h = _uh.apply(this, arguments);
  h = h.replace('CT Under 21 · ', 'CT ' + nm + ' · ').replace(/nati dal 1° gennaio \d+ \(Europeo \d+\)/, `nati dal 1° gennaio ${yLim(n)}`).replace('Pres./gol U21', 'Pres./gol').replace('<th>Girone di qualificazione</th>', `<th>${C.k === 'u20' ? 'Torneo élite' : 'Girone di qualificazione'}</th>`);
  const nx = y.cal.filter(e => !e.done && e.opp).slice(0, 4), wk = w => w === S.week ? 'questa settimana' : fmtDate(weekDate(S.season, w));
  const extra = (C.k === 'el' ? yGHTML('q', 'Turno di qualificazione') + yGHTML('el', 'Turno élite') : '') + (C.k === 'fr' ? yGHTML('tor', C.tor) : '') +
    `<p class="mute" style="font-size:.84rem;margin:8px 0 0">${nx.length ? 'Prossime partite: ' + nx.map(e => esc(wk(e.w) + ' · ' + (e.home ? 'contro ' : 'con ') + ntName(e.opp) + ' (' + e.tag.replace(/ dell'.*/, '') + ')')).join(' · ') : 'Nessuna partita in calendario per ora.'}${t.eu ? ' · Qualificati alla fase finale: ' + esc(yFinName(t.c, n)) : ''}${t.wc ? ' · ' + esc(t.wc.name) + ' in calendario' : ''}</p>`;
  const i = h.indexOf('<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px"><label>Modulo'); if (i >= 0) h = h.slice(0, i) + extra + h.slice(i);
  const ti = yCtx(() => ctTiHTML(t)).replace(/data-cti=/g, 'data-yti=').replace('Le istruzioni del CT', 'Le istruzioni · ' + nm).replace('Come nel club: valgono in tutte le partite della nazionale.', 'Come nel club: valgono in tutte le partite di questa nazionale giovanile.');
  return h + ti;
}; }
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('change', e => { const s = e.target; if (!s || !s.dataset || !s.dataset.yti) return; const t = u21Of(); if (!t) return; ctTi(t)[s.dataset.yti] = s.value; t.tiFam = Math.max(20, (t.tiFam || 50) - 8); saveLocal(); render(); });
