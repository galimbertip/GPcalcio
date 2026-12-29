/* V.0.85.0 — Le nazionali di calcio a 5 e di beach soccer.
   - Calciatore: chi gioca bene nella Serie A di calcio a 5 (o è tra i migliori della A2), o nel beach soccer, viene convocato
     in nazionale: amichevoli e qualificazioni nelle soste, e i tornei veri. Calcio a 5: l'Europeo (ogni quattro anni,
     a gennaio-febbraio) e il Mondiale (ogni quattro anni, in autunno). Beach soccer: l'Euro Beach Soccer League ogni estate
     e il Mondiale negli anni dispari. Ogni partita si guarda in 2D sul campo piccolo, con presenze, gol e voto.
   - Allenatore: chi ha allenato nel calcio a 5 o nel beach può diventare CT di quella nazionale (senza un club di calcio a 11):
     stesse partite, fiducia della federazione, trofei, rinnovo o esonero. */

const FN_TOP = { c5: { ESP: 72, BRA: 74, POR: 71, ARG: 68, IRN: 66, RUS: 65, KAZ: 64, ITA: 62, CRO: 58, UKR: 58, CZE: 57, SRB: 57, JPN: 55, THA: 55, MAR: 60, FRA: 56, SVN: 55, NED: 52, POL: 54, AZE: 56 },
  bs: { BRA: 74, POR: 71, ESP: 66, ITA: 67, RUS: 69, IRN: 66, SEN: 64, JPN: 62, UKR: 60, SUI: 63, BLR: 61, TAH: 60, URU: 58, PAR: 60, MEX: 57, FRA: 56, POL: 55, EGY: 55 } };
const FN_NAME = { c5: 'Nazionale di calcio a 5', bs: 'Nazionale di beach soccer' };
function fnStr(k, c) { return (FN_TOP[k] || {})[c] || 50 + ([...c].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 7); }
function fnOpp(k, home, strong) { const L = Object.keys(FN_TOP[k]).filter(c => c !== home && NT[c]); if (strong) L.sort((a, b) => fnStr(k, b) - fnStr(k, a)); return strong ? pick(L.slice(0, 8)) : pick(L); }
function fnNat() { return typeof orNaz === 'function' ? orNaz() : 'ITA'; }   // il paese del personaggio (V.0.142.0)
function FNS() { return S.fnat || (S.fnat = {}); }
// le finestre: amichevoli/qualificazioni e i tornei
function fnWeeks(k) { return k === 'c5' ? [11, 20, 30] : [3, 6]; }
function fnTour(k) {      // il torneo di questa stagione, se c'è
  if (k === 'c5') { if ((S.season + 1) % 4 === 2) return { n: 'Europeo di calcio a 5', W: [21, 22, 23] }; if (S.season % 4 === 0) return { n: 'Mondiale di calcio a 5', W: [4, 5, 6] }; return null; }
  return S.season % 2 === 1 ? { n: 'Mondiale di beach soccer', W: [7, 8, 9] } : { n: 'Euro Beach Soccer League · Superfinal', W: [7, 8, 9] };
}

/* ——— una partita della nazionale (in 2D sul campo piccolo) ——— */
function fnGame(k, opp, tag, me, co) {
  const my = 0, a = { n: ntName(fnNat()), str: fnStr(k, fnNat()) }, b = { n: ntName(opp), str: fnStr(k, opp) };
  if (co && S.coach && S.coach.fnat) a.str += ((S.coach.attrs.tat || 10) - 10 + (S.coach.attrs.mot || 10) - 10) / 6;
  const lam = lmLambdas(a.str, b.str, true).map(x => x * (k === 'c5' ? 2.2 : 2.8)), M = { lam, mod: [1, 1], st: [0, 0], seed: (R() * 1e9) | 0, ev: [], len: 90, noAI: 1 }; lmPlay(M, 0);
  let rec = null; if (me) { const p = S.player, o = ovr(), pres = R() < clamp(0.6 + (o - a.str) / 20, 0.3, 0.97); let g = 0, as = 0;
    if (pres) for (let i = 0; i < M.gh; i++) { const x = R(), sh = (p.ruolo === 'A' ? 0.3 : p.ruolo === 'C' ? 0.2 : p.ruolo === 'D' ? 0.1 : 0.01); if (x < sh) g++; else if (x < sh + 0.15) as++; }
    const v = Math.round(clamp(6 + (o - a.str) / 30 + g * 0.5 + (M.gh - M.ga) * 0.1 + (R() - 0.5), 4.5, 9.5) * 2) / 2; rec = pres ? { played: true, g, a: as, voto: v } : { played: false };
    const F = FNS(), st = F[k] || (F[k] = { pres: 0, gol: 0, conv: 0 }); if (pres) { st.pres++; st.gol += g; } }
  try { const LM = fjLM(k, [a, b], M, my, !!co, rec && rec.played ? rec : null); if (LM) { LM.comp = FN_NAME[k] + ' · ' + tag; LM.fnat = 1; } } catch (x) { console.error(x); }
  return { gf: M.gh, ga: M.ga, rec, a, b };
}
{ const _lc = lmClub; lmClub = function (id, LM) { const r = _lc.apply(this, arguments); if (r && typeof id === 'string' && /^F5(c5|bs)\|/.test(id) && NT && Object.keys(NT).some(c => ntName(c) === r.name)) { const c = Object.keys(NT).find(x => ntName(x) === r.name); if (typeof NT_KIT !== 'undefined' && NT_KIT[c]) r.col = NT_KIT[c]; else if (c === 'ITA') r.col = ['#1f4ea3', '#ffffff']; } return r; }; }

/* ——— da calciatore: la convocazione ——— */
function fnCallable(k) { const p = S.player, D = p && p.disc; if (!D || p.injury > 0 || (S.mode && S.mode !== 'player')) return 0; if (k !== D.k && !(k === 'bs' && D.bs)) return 0;
  let M = null; try { const W = futBuild(k); W.lv.forEach((G, li) => G.forEach(T => T.forEach(t => { if (t.me) M = { li, t }; }))); } catch (x) { } if (!M) return 0;
  const o = ovr(), vm = (D.ss.voti || []).length ? D.ss.voti.reduce((a, b) => a + b, 0) / D.ss.voti.length : 6.2;
  if (M.li === 0 && o >= M.t.str - 2 && vm >= 6.3) return 0.75; if (M.li === 0 && o >= M.t.str - 6) return 0.3; if (M.li === 1 && o >= M.t.str + 6 && vm >= 6.8) return 0.25; return 0; }
function fnPlayerWeek() {
  const p = S.player; if (!p || !p.disc) return; const F = FNS();
  ['c5', 'bs'].forEach(k => { const ch = fnCallable(k); const T = fnTour(k), w = S.week, tag = k + ':' + S.season;
    // il torneo: chi era convocato nell'ultima finestra ci va (una partita a settimana, a eliminazione)
    if (T && T.W.includes(w)) { const st = F[k + 't'] || (F[k + 't'] = {}); if (st.s !== S.season) { st.s = S.season; st.r = 0; st.in = ch > 0 && R() < ch + 0.15; st.out = 0; if (st.in) addMsg('Federazione', 'Convocato: ' + T.n, `Sei nella lista per ${T.n}. Si gioca a eliminazione diretta, una partita a settimana.`); }
      if (!st.in || st.out || T.W.indexOf(w) !== st.r) return; const rn = ['Quarti di finale', 'Semifinale', 'Finale'][st.r], g = fnGame(k, fnOpp(k, fnNat(), true), T.n + ' · ' + rn, true);
      const win = g.gf > g.ga || (g.gf === g.ga && R() < 0.5); fnMsg(k, rn + (g.gf === g.ga ? ' (ai rigori ' + (win ? 'passiamo' : 'usciamo') + ')' : ''), g, T.n);
      if (!win) { st.out = 1; return; } st.r++; if (st.r === 3) { st.out = 1; (p.trofei = p.trofei || []).push(seasonLabel(S.season) + ' — ' + T.n + ' (Italia)'); p.rep = clamp(p.rep + 3, 0, 100); addMsg('Federazione', 'Campioni! ' + T.n, `L'Italia vince ${T.n}. Una medaglia che non ti toglie nessuno.`); } return; }
    if (!fnWeeks(k).includes(w) || F['w' + k] === S.season * 100 + w) return; F['w' + k] = S.season * 100 + w;
    if (!ch || R() > ch) return; const st = F[k] || (F[k] = { pres: 0, gol: 0, conv: 0 }); st.conv++;
    if (st.conv === 1) addMsg('Federazione', 'Convocato nella ' + FN_NAME[k] + '!', `La prima convocazione nella ${FN_NAME[k]}. Il raduno è a ${k === 'c5' ? 'Coverciano' : 'Terracina'}.`);
    for (let i = 0; i < 2; i++) { const g = fnGame(k, fnOpp(k, fnNat(), false), i ? 'Qualificazioni' : 'Amichevole', true); fnMsg(k, i ? 'Qualificazioni' : 'Amichevole', g); }
  });
}
function fnMsg(k, tag, g, tn) { const r = g.rec || {}, cog = S.player ? S.player.cognome : ''; addMsg('Federazione', `${FN_NAME[k].replace('Nazionale di ', 'Italia ')}: ${g.a.n} ${g.gf}-${g.ga} ${g.b.n}`, `${tn ? tn + ' · ' : ''}${tag}: ${g.a.n} – ${g.b.n} ${g.gf}-${g.ga}.\n${r.played ? `${cog}: ${r.g ? r.g + (r.g > 1 ? ' gol' : ' gol') + ', ' : ''}${r.a ? r.a + ' assist, ' : ''}voto ${r.voto.toFixed(1)}.` : `${cog} resta in panchina.`}\nLa partita è nella pagina Partita.`); }
{ const _fc = futCard; futCard = function () { let h = _fc.apply(this, arguments); try { const F = FNS(), L = ['c5', 'bs'].filter(k => F[k] && F[k].conv); if (L.length) { const i = h.indexOf('<span>Ultima partita</span>');
  const add = L.map(k => `<span>${FN_NAME[k]}</span><span>${F[k].conv} convocazioni · ${F[k].pres} presenze · ${F[k].gol} gol</span>`).join(''); if (i >= 0) h = h.slice(0, i) + add + h.slice(i); } } catch (x) { } return h; }; }

/* ——— da allenatore: CT della nazionale di calcio a 5 o di beach soccer ——— */
EVENTS.push({ k: 'fn_ct', from: 'Federazione', when: () => false, def: 1, t: (c, d) => 'La panchina della ' + FN_NAME[d.k],
  b: (c, d) => `La federazione ti offre la panchina della ${FN_NAME[d.k]}: ${eur(d.sal)} a stagione, due anni. Hai allenato nel ${d.k === 'c5' ? 'calcio a 5' : 'beach soccer'} e ti conoscono: ${d.k === 'c5' ? 'si gioca nelle soste, con l\'Europeo e il Mondiale' : 'si gioca d\'estate, con l\'Euro Beach Soccer League e il Mondiale'}. Per farlo non puoi avere un club di calcio a 11.`,
  o: [['Accetto', (c, m) => { const d = m.data; S.coach.fnat = { k: d.k, sal: d.sal, since: S.season, until: S.season + 2, conf: 60, ss: { v: 0, n: 0, p: 0 } }; return { _r: 'Sei il CT della ' + FN_NAME[d.k] + '.' }; }], ['No, grazie', () => ({ _r: 'Ringrazi la federazione.' })]] });
function fnCoachWeek() {
  const co = S.coach; if (!co || S.mode !== 'coach') return; const t = co.fnat, w = S.week;
  if (!t) { if (co.job || co.ct || co.u21 || S.msgs.some(m => m.ev === 'fn_ct' && m.state === 'open')) return; const ex = (co.hist || []).filter(h => /Calcio a 5|Beach soccer/.test(h.squadra || '')), k = ex.length ? (/Beach/.test(ex[ex.length - 1].squadra) ? 'bs' : 'c5') : (co.fut ? co.fut.k : null);
    if (!k || co.rep < 28 || (ex.length < 1 && !co.fut) || R() > 0.01) return; spawnEvent(EVENTS.find(e => e.k === 'fn_ct'), { k, sal: k === 'c5' ? 45000 : 20000 }); return; }
  if (co.job) { co.hist.push({ stagione: seasonLabel(S.season), club: 'Italia', clubId: null, squadra: FN_NAME[t.k], ruolo: 'Commissario tecnico', v: t.ss.v, n: t.ss.n, p: t.ss.p, pos: '—', note: 'Lasciata per un club' }); co.fnat = null; return; }
  const k = t.k; S.player.money = (S.player.money || 0) + t.sal / 52; const res = g => { const r = g.gf > g.ga ? 'v' : g.gf < g.ga ? 'p' : 'n'; t.ss[r]++; t.conf = clamp(t.conf + (r === 'v' ? 3 : r === 'p' ? -4 : 0), 0, 100); return r; };
  const T = fnTour(k);
  if (T && T.W.includes(w)) { if (t.ts !== S.season) { t.ts = S.season; t.r = 0; t.out = 0; } if (t.out || T.W.indexOf(w) !== t.r) return; const rn = ['Quarti di finale', 'Semifinale', 'Finale'][t.r], g = fnGame(k, fnOpp(k, fnNat(), true), T.n + ' · ' + rn, false, true); res(g);
    const win = g.gf > g.ga || (g.gf === g.ga && R() < 0.5); addMsg('Federazione', `${T.n} · ${rn}: ${g.a.n} ${g.gf}-${g.ga} ${g.b.n}`, (win ? 'Avanti!' : 'Eliminati.') + ' La partita è nella pagina Partita.');
    if (!win) { t.out = 1; t.conf = clamp(t.conf + t.r * 6 - 4, 0, 100); } else if (++t.r === 3) { t.out = 1; (co.trofei = co.trofei || []).push(seasonLabel(S.season) + ' — ' + T.n + ' (Italia, CT)'); co.rep = clamp(co.rep + 5, 0, 100); t.conf = 100; addMsg('Federazione', 'Campioni! ' + T.n, 'L\'Italia vince ' + T.n + ' con te in panchina.'); } }
  else if (fnWeeks(k).includes(w) && t.lw !== S.season * 100 + w) { t.lw = S.season * 100 + w; for (let i = 0; i < 2; i++) { const g = fnGame(k, fnOpp(k, fnNat(), false), i ? 'Qualificazioni' : 'Amichevole', false, true); res(g); addMsg('Federazione', `${FN_NAME[k]}: ${g.a.n} ${g.gf}-${g.ga} ${g.b.n}`, (i ? 'Qualificazioni' : 'Amichevole') + '. La partita è nella pagina Partita.'); } }
  if (t.conf < 20) { co.hist.push({ stagione: seasonLabel(S.season), club: 'Italia', clubId: null, squadra: FN_NAME[k], ruolo: 'Commissario tecnico', v: t.ss.v, n: t.ss.n, p: t.ss.p, pos: '—', note: 'Esonerato' }); co.fnat = null; addMsg('Federazione', 'Esonerato', 'La federazione cambia il CT della ' + FN_NAME[k] + '.'); return; }
  if (w === 46 && S.season >= t.until) { if (t.conf >= 50) { t.until = S.season + 2; addMsg('Federazione', 'Rinnovo', 'Altri due anni con la ' + FN_NAME[k] + '.'); } else { co.hist.push({ stagione: seasonLabel(S.season), club: 'Italia', clubId: null, squadra: FN_NAME[k], ruolo: 'Commissario tecnico', v: t.ss.v, n: t.ss.n, p: t.ss.p, pos: '—', note: 'Contratto scaduto' }); co.fnat = null; addMsg('Federazione', 'Fine del contratto', 'Il contratto non viene rinnovato.'); } }
}
function fnCoachHTML() { const t = S.coach && S.coach.fnat; if (!t) return ''; const T = fnTour(t.k);
  return `<div class="card" style="grid-column:1/-1"><h3>CT · ${FN_NAME[t.k]}</h3><div class="kv"><span>Contratto</span><span>${eur(t.sal)} a stagione, fino al ${seasonLabel(t.until)}</span><span>Fiducia della federazione</span><span>${confBar(Math.round(t.conf))}</span>
    <span>Bilancio</span><span>${t.ss.v}V ${t.ss.n}N ${t.ss.p}P</span><span>Calendario</span><span>${t.k === 'c5' ? 'soste di novembre, gennaio e marzo' : 'raduni di settembre e ottobre'}${T ? ' · in questa stagione: ' + esc(T.n) : ''}</span></div>
    <p class="mute" style="font-size:.82rem">Le partite si guardano in 2D nella pagina Partita. Conta la tua bravura (tattica e motivazione).</p></div>`; }
if (typeof CVIEWS !== 'undefined' && CVIEWS.lavoro) { const _l = CVIEWS.lavoro; CVIEWS.lavoro = function () { const h = _l.apply(this, arguments); try { return fnCoachHTML() + h; } catch (x) { return h; } }; }
{ const _aw = advanceWeek; advanceWeek = function () { const r = _aw.apply(this, arguments); try { if (S && (!S.mode || S.mode === 'player')) fnPlayerWeek(); if (S && S.mode === 'coach') fnCoachWeek(); } catch (x) { console.error(x); } return r; }; }
