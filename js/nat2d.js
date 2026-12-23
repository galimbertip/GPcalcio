/* V.0.77.0 — La nazionale come un club anche in campo: partita in 2D, prepartita e istruzioni del CT.
   - Le partite della tua nazionale si giocano minuto per minuto e si guardano in 2D nella pagina Partita (con le
     maglie della nazionale), con i tuoi undici e quelli dell'avversario presi dai convocati veri.
   - Nelle partite dei gironi puoi cambiare dalla panchina: mentalità, pressing, ritmo, discorso all'intervallo e cambi
     tra i convocati; il risultato nuovo entra nella classifica del girone.
   - Il prepartita: la settimana prima della sosta, in Posta, chi affronti, quanto vale, come gioca e chi temere.
   - Le istruzioni del CT: ritmo, passaggi, dove si attacca, linea, pressing, transizioni e angoli, come in FM27
     (le stesse della tattica del club), con la coerenza con i convocati e un'intesa che cresce a ogni raduno. */

/* ——— le maglie delle nazionali ——— */
const NT_KIT = { ITA: ['#1f4ea3', '#ffffff'], FRA: ['#1a2f6b', '#ffffff'], ESP: ['#c8102e', '#f6c400'], ENG: ['#ffffff', '#1d2f6f'], GER: ['#ffffff', '#111111'], POR: ['#8b1e2d', '#1f6f3a'], NED: ['#f36c21', '#ffffff'], BEL: ['#c8102e', '#111111'], CRO: ['#e30613', '#ffffff'], BRA: ['#f6d21a', '#1f8a3a'], ARG: ['#75aadb', '#ffffff'], URU: ['#5aa9e6', '#111111'], USA: ['#ffffff', '#1d2f6f'], MEX: ['#1e6b3a', '#ffffff'], JPN: ['#1b2f7a', '#ffffff'], SUI: ['#d8001a', '#ffffff'], DEN: ['#c8102e', '#ffffff'], SWE: ['#f6d21a', '#1f4ea3'], POL: ['#ffffff', '#dc143c'], SRB: ['#c6363c', '#ffffff'], TUR: ['#e30a17', '#ffffff'], AUT: ['#ed2939', '#ffffff'], SCO: ['#1d2f6f', '#ffffff'], NOR: ['#ba0c2f', '#ffffff'], CZE: ['#d7141a', '#ffffff'], GRE: ['#0d5eaf', '#ffffff'], UKR: ['#f6d21a', '#1f4ea3'], ROU: ['#f6d21a', '#1f4ea3'] };
function natLmId(c) { return 'N' + c; }
{ const _lc = lmClub; lmClub = function (id, LM) { if (typeof id === 'string' && /^N[A-Z]{3}$/.test(id)) { if (!LM_FC[id]) { const c = id.slice(1), col = NT_KIT[c] || LM_COL[(c.charCodeAt(0) * 7 + c.charCodeAt(2)) % LM_COL.length]; LM_FC[id] = { id, name: ntName(c), col, tier: 0, founded: 1900, str: NT[c] ? NT[c][2] : 60, city: ntName(c), nat: c }; } return LM_FC[id]; } return _lc.apply(this, arguments); }; }

/* ——— le istruzioni del CT ——— */
const CTI_K = ['rit', 'pas', 'zon', 'lin', 'pre', 'int', 'rec', 'per', 'ang'];
function ctTi(t) { t.ti = t.ti || {}; CTI_K.forEach(k => { if (!t.ti[k]) t.ti[k] = TI_DEF[k]; }); if (t.tiFam == null) t.tiFam = 50; return t.ti; }
function ctTiProfile(t) {
  const ti = ctTi(t), xi = ctXI(t.c), P = { a: 1, d: 1, ang: 1, sq: 1, foul: 1, fat: 1, far: 1, fit: 0, notes: [] }; let fs = 0, fn = 0;
  const grp = g => xi.filter(x => g === 'T' ? x.ruolo !== 'P' : g === 'F' ? x.ruolo === 'C' || x.ruolo === 'A' : x.ruolo === g);
  CTI_K.forEach(k => { const o = tiOpt(k, ti[k]); if (!o) return; ['a', 'd', 'ang', 'sq', 'foul', 'fat', 'far'].forEach(z => { if (o[z]) P[z] *= o[z]; });
    if (o.rq) Object.entries(o.rq).forEach(([g, at]) => { const L = grp(g); if (!L.length) return; const tot = Object.values(at).reduce((a, b) => a + b, 0), avg = L.reduce((s, x) => s + Object.entries(at).reduce((q, [kk, w]) => q + (cmAt(x)[kk] || 10) * w, 0) / tot, 0) / L.length, sc = clamp((avg - 11) / 4, -1, 1); fs += sc; fn++;
      if (sc <= -0.5) P.notes.push(`${tiName(k)} «${o.n.toLowerCase()}»: ${TI_GRP[g]} convocati non hanno le qualità`); }); });
  TI_BAD.forEach(([c, txt]) => { if (Object.entries(c).every(([k, v]) => !CTI_K.includes(k) || ti[k] === v) && Object.keys(c).every(k => CTI_K.includes(k))) { P.notes.unshift(txt); fs -= 1.5; fn++; P.d *= 1.05; } });
  P.fit = clamp(fn ? fs / fn : 0, -1, 1); const cmp = (v, f, lo, hi) => clamp(1 + (v - 1) * f, lo, hi);
  P.a = cmp(P.a * (1 + P.fit * 0.04), 0.55, 0.8, 1.22); P.d = cmp(P.d * (1 + Math.max(0, -P.fit) * 0.06), 0.55, 0.8, 1.22); P.ang = cmp(P.ang, 0.8, 0.7, 1.4); P.sq = cmp(P.sq, 0.9, 0.85, 1.2); P.foul = cmp(P.foul, 0.8, 0.7, 1.5); P.fat = cmp(P.fat, 0.6, 0.85, 1.25);
  // l'intesa: le nazionali si vedono poco
  const f = t.tiFam / 100; P.a = 1 + (P.a - 1) * (0.5 + f / 2); P.d = 1 + (P.d - 1) * (0.5 + f / 2) + (1 - f) * 0.03;
  return P;
}
{ const _cw = ctWeek; ctWeek = function () { const r = _cw.apply(this, arguments); try { const t = ctOf(); if (t && NT_WIN.includes(S.week)) { ctTi(t); t.tiFam = clamp(t.tiFam + 12 + ((S.coach.attrs.tat || 10) - 10), 0, 100); } } catch (x) { console.error(x); } return r; }; }

/* ——— la partita in 2D ——— */
let NT2D = null, NT_GRP = 0;
{ const _pg = ntPlayGroups; ntPlayGroups = function () { NT_GRP = 1; try { return _pg.apply(this, arguments); } finally { NT_GRP = 0; } }; }
{ const _sm = simMatch; simMatch = function (sh, sa) { if (NT2D && !NT2D.M) { const t = ctOf(), M = liveMatch(sh, sa, !!NT2D.o.neutral), P = ctTiProfile(t), my = NT2D.h === t.c ? 0 : 1;
    M.ti = { my, sch: ctTi(t).ang, a: P.a, d: P.d, ang: P.ang, sq: P.sq, foul: P.foul, fat: P.fat, far: P.far }; lmPlay(M, 0); NT2D.M = M; return [M.gh, M.ga]; } return _sm.apply(this, arguments); }; }   // le istruzioni del CT pesano sui minuti
{ const _nm = ntMatch; ntMatch = function (h, a, o) {
    const t = ctOf(); if (!t || (h !== t.c && a !== t.c) || typeof liveMatch !== 'function') return _nm.apply(this, arguments);
    NT2D = { o: o || {}, M: null, h, a }; let r;
    try { r = _nm.apply(this, arguments); } finally { const ctx = NT2D; NT2D = null; try { if (ctx.M) natBuildLM(h, a, ctx.M, o || {}, r); } catch (x) { console.error(x); } }
    return r; }; }
function natList(c, xi, mod, me) {
  const slots = lmSlots(mod || '4-4-2', 11, true), ord = { P: 0, D: 1, C: 2, A: 3 }, L = xi.slice().sort((x, y) => ord[x.ruolo] - ord[y.ruolo]);
  return L.map((x, i) => Object.assign({}, slots[i] || { ri: 1, ci: i, rn: 11, R: 4 }, { id: (me ? 'n' : 'o') + x.id, n: x.cognome, r: x.ruolo, num: i + 1 }));
}
// nazionali senza convocati nell'anagrafe: undici con i cognomi del paese (sempre gli stessi per la stagione)
function natGenList(c) { const rng = lmRng(c.charCodeAt(0) * 977 + c.charCodeAt(2) * 31 + S.season * 13), used = new Set(), slots = lmSlots('4-4-2', 11, true);
  const sur = () => { for (let k = 0; k < 6; k++) { const n = (typeof natSurname === 'function' && natSurname(c, rng)) || COGNOMI[Math.floor(rng() * COGNOMI.length)]; if (!used.has(n) || k === 5) { used.add(n); return n; } } };
  return slots.map((q, i) => Object.assign({}, q, { id: 'g' + c + i, n: sur(), r: q.r, num: i + 1 })); }
function natBuildLM(h, a, M, o, r) {
  const t = ctOf(), my = h === t.c ? 0 : 1, opp = my ? h : a;
  const sqO = ntSquad(opp), xiO = sqO.length >= 11 ? ntXI(sqO) : null;
  const myL = natList(t.c, ctXI(t.c), t.mod, 1), opL = xiO ? natList(opp, xiO, '4-4-2', 0) : natGenList(opp);
  const benchMy = ntSquad(t.c).filter(x => !ctXI(t.c).includes(x) && !(x.inj > 0)).slice(0, 12);
  const T = my ? [lmTeam(opL), lmTeam(myL)] : [lmTeam(myL), lmTeam(opL)];
  const comp = o.big ? 'Fase finale' : NT_GRP ? 'Qualificazioni / Nations League' : 'Amichevole';
  const LM = { season: S.season, week: S.week, comp: comp, compId: null, h: natLmId(h), a: natLmId(a), mySide: my, M, T, kits: typeof kitFor === 'function' ? [kitFor(lmClub(natLmId(h)), lmClub(natLmId(a)), true), kitFor(lmClub(natLmId(a)), lmClub(natLmId(h)), false)] : ['home', 'away'], seen: 0, mode: 'coach', fmt: { n: 11, gk: true, mod: t.mod || '4-4-2' }, yth: false, mine: natLmId(t.c),
    rec: null, coach: true, nat: 1, grp: NT_GRP ? 1 : 0, natFx: { h, a }, subs: [], ment: 'eq', base: false, natBench: benchMy.map(x => x.id) };
  { const bl = benchMy.map(x => ({ n: x.cognome, r: x.ruolo, num: '' })); LM.bn = my ? [[], bl] : [bl, []]; }
  // cambi dell'avversario
  const rng = lmRng(M.seed), os = 1 - my, ks = [rint(58, 70), rint(70, 84)]; ks.forEach((k, j) => { const i = 1 + Math.floor(rng() * 10), q = LM.T[os][i]; if (!q || q.r === 'P') return; q.hist.push({ k, id: 'os' + j, n: pick(COGNOMI), num: 14 + j, r: q.r }); LM.subs.push({ k, s: os, out: q.n, inN: q.hist[q.hist.length - 1].n }); });
  lmNames(LM, 0);
  lmPush(LM);
}
// il risultato cambia (istruzioni o scelte dalla panchina): si aggiorna il girone
function natCommit(LM, old, nw) {
  nw = nw || [LM.M.gh, LM.M.ga]; if (LM.ynt) return typeof yCommit === 'function' ? yCommit(LM, old, nw) : undefined; if (nw[0] === old[0] && nw[1] === old[1]) return; const { h, a } = LM.natFx;
  (S.nat.comps || []).forEach(cp => cp.groups.forEach(g => g.fx.forEach(f => { if (f.h !== h || f.a !== a || f.gh !== old[0] || f.ga !== old[1]) return;
    const th = g.table[h], ta = g.table[a], res = (g1, g2, row, sign) => { row.gf += sign * g1; row.gs += sign * g2; if (g1 > g2) { row.v += sign; row.pt += 3 * sign; } else if (g1 < g2) row.p += sign; else { row.n += sign; row.pt += sign; } };
    res(old[0], old[1], th, -1); res(old[1], old[0], ta, -1); res(nw[0], nw[1], th, 1); res(nw[1], nw[0], ta, 1); f.gh = nw[0]; f.ga = nw[1]; })));
  const t = ctOf(); if (t && t.ss) { const my = LM.mySide, cls = (x, y) => x > y ? 'v' : x < y ? 'p' : 'n'; t.ss[cls(old[my], old[1 - my])] = Math.max(0, (t.ss[cls(old[my], old[1 - my])] || 0) - 1); t.ss[cls(nw[my], nw[1 - my])] = (t.ss[cls(nw[my], nw[1 - my])] || 0) + 1; }
}
{ const _cc = lmCommit; lmCommit = function (LM, old) { if (LM && LM.nat) return natCommit(LM, old); return _cc.apply(this, arguments); }; }
{ const _cg = lmCoachGoals; lmCoachGoals = function (LM) { if (LM && LM.nat) return; return _cg.apply(this, arguments); }; }
let NAT_CTL = 0;
{ const _cc2 = lmCanChange; lmCanChange = function (LM) { if (LM && LM.nat) return !!(NAT_CTL && ctOf() && LM.grp && LM.seen < LM.M.len * 60 - 30 && LM.season === S.season && LM.week === S.week); return _cc2.apply(this, arguments); }; }
function natSub(LM, out, inId) {
  const t = ctOf(); if (!t || (LM.subs.filter(x => x.coach).length >= 5)) return; const my = LM.mySide, k = Math.min(LM.M.len - 1, Math.floor((LMV.t || LM.seen || 0) / 60) + 1);
  const x = ntSquad(t.c).find(z => String(z.id) === String(inId)), q = LM.T[my][out]; if (!x || !q) return; const old = [LM.M.gh, LM.M.ga];
  const cur = slotAt(q, k), outX = ntSquad(t.c).find(z => 'n' + z.id === cur.id), d = ((x.ovr - (outX ? outX.ovr : x.ovr)) / 9) * 0.25 + 0.03;
  LM.subB = (LM.subB || 1) * Math.exp(d); LM.M.mod[my] *= Math.exp(d);
  LM.subs.push({ k, s: my, coach: 1, out: cur.n, inN: x.cognome }); q.hist.push({ k, id: 'n' + x.id, n: x.cognome, num: 12 + LM.subs.length, r: q.r });
  LM.natBench = LM.natBench.filter(id => id !== x.id);
  lmPlay(LM.M, k, lmRng(LM.M.seed + k * 31 + LM.subs.length * 7)); lmNames(LM, k); natCommit(LM, old);
}
// dalla panchina della nazionale
function natCtlHTML(LM) {
  const t = ctOf(); NAT_CTL = 1; const ok = lmCanChange(LM); NAT_CTL = 0; if (!ok) return LM.nat && !LM.grp ? '<p class="mute">Nelle fasi finali la partita si guarda: le scelte si fanno prima, nella pagina Nazionale (CT).</p>' : '';
  const sq = ntSquad(t.c), bench = (LM.natBench || []).map(id => sq.find(x => x.id === id)).filter(Boolean), used = LM.subs.filter(x => x.coach).length;
  return `<div class="card"><h3>Dalla panchina · ${esc(ntName(t.c))}${LM.ynt && typeof ycName === 'function' ? ' ' + ycName(t.cat || 21) : ''}</h3><div class="kv">
    <span>Mentalità</span><span><select id="ntMent" style="width:auto">${[['dif', 'Difensiva'], ['eq', 'Equilibrata'], ['off', 'Offensiva'], ['all', 'Tutti in attacco']].map(([k, n]) => `<option value="${k}" ${(LM.ment || 'eq') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></span>
    <span>Pressing</span><span><select id="ntPress" style="width:auto">${[['alto', 'Alto'], ['med', 'Medio'], ['basso', 'Basso']].map(([k, n]) => `<option value="${k}" ${(LM.press || 'med') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></span>
    <span>Ritmo</span><span><select id="ntRitmo" style="width:auto">${[['lento', 'Lento'], ['norm', 'Normale'], ['veloce', 'Alto']].map(([k, n]) => `<option value="${k}" ${(LM.ritmo || 'norm') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></span>
    <span>Cambio</span><span><select id="ntOut" style="width:auto">${LM.T[LM.mySide].map((q, i) => `<option value="${i}">esce ${esc(slotAt(q, 999).n)} (${q.r})</option>`).join('')}</select> <select id="ntIn" style="width:auto">${bench.map(x => `<option value="${x.id}">entra ${esc(x.cognome)} (${x.ruolo}, ${Math.round(x.ovr)})</option>`).join('')}</select> <button id="ntSub" ${bench.length && used < 5 ? '' : 'disabled'}>Cambia (${used}/5)</button></span></div>
    ${LM.talk ? '' : `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><button data-ntalk="calma">Discorso: calma</button><button data-ntalk="car">Incoraggia</button><button data-ntalk="urla">Sfuriata</button></div>`}</div>`;
}
{ const _mv = matchView; matchView = function () { let h = _mv.apply(this, arguments); try { const LM = S.lastMatch; if (LM && LM.nat) { const add = LM.ynt && typeof yCtx === 'function' ? yCtx(() => natCtlHTML(LM)) : natCtlHTML(LM); if (add) { const i = h.indexOf('<div class="card"><h3>Cronaca'); h = i >= 0 ? h.slice(0, i) + add + h.slice(i) : h + add; } } } catch (x) { console.error(x); } return h; }; }
if (typeof document !== 'undefined' && document.addEventListener) {
  const go = fn => { const LM = S.lastMatch; if (!LM || !LM.nat) return; NAT_CTL = 1; try { if (LM.ynt && typeof yCtx === 'function') yCtx(() => fn(LM)); else fn(LM); } finally { NAT_CTL = 0; } saveLocal(); render(); };
  document.addEventListener('change', e => { const id = e.target && e.target.id; if (id === 'ntMent') go(LM => lmCoachChange(LM, { ment: e.target.value })); if (id === 'ntPress') go(LM => lmCoachChange(LM, { press: e.target.value })); if (id === 'ntRitmo') go(LM => lmCoachChange(LM, { ritmo: e.target.value })); });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#ntSub,[data-ntalk]'); if (!b) return; if (b.id === 'ntSub') go(LM => { NAT_CTL = 1; if (lmCanChange(LM)) natSub(LM, +$('#ntOut').value, $('#ntIn').value); }); else go(LM => lmCoachChange(LM, { talk: b.dataset.ntalk })); });
}

/* ——— il prepartita: la settimana prima della sosta ——— */
function natNextFx(t) { const w = NT_WIN.find(x => x === S.week + 1); if (w == null) return []; const L = [];
  (S.nat.comps || []).forEach(cp => cp.groups.forEach(g => g.fx.forEach(f => { if ((f.h === t.c || f.a === t.c) && f.gh == null && (f.slot === w + 0.3 || f.slot === w + 0.7)) L.push({ f, cp }); }))); return L.sort((x, y) => x.f.slot - y.f.slot); }
function natScout(c) { const sq = ntSquad(c), best = sq.slice().sort((a, b) => b.ovr - a.ovr).slice(0, 2), sty = pick(['palleggio e pazienza', 'ripartenze veloci', 'gioco fisico e palle alte', 'pressing alto', 'blocco basso e contropiede']); return { best, sty, rk: ntRank().indexOf(c) + 1 }; }
{ const _cw2 = ctWeek; ctWeek = function () { const r = _cw2.apply(this, arguments); try { const t = ctOf(); if (t && t.preW !== S.season * 100 + S.week) { const L = natNextFx(t); if (L.length) { t.preW = S.season * 100 + S.week;
        const txt = L.map(({ f, cp }) => { const opp = f.h === t.c ? f.a : f.h, sc = natScout(opp); return `• ${ntName(f.h)} – ${ntName(f.a)} (${f.h === t.c ? 'in casa' : 'in trasferta'}): ${ntName(opp)} è ${sc.rk}ª nel ranking, gioca con ${sc.sty}.${sc.best.length ? ' Da tenere d\'occhio: ' + sc.best.map(x => x.cognome).join(' e ') + '.' : ''}`; }).join('\n');
        const P = ctTiProfile(t); addMsg('Staff — ' + ntName(t.c), 'Prepartita della sosta', `Le partite della prossima settimana:\n${txt}\n\nLe istruzioni che hai dato (${tiOpt('lin', ctTi(t).lin).n.toLowerCase()} la linea, pressing ${tiOpt('int', ctTi(t).int).n.toLowerCase()}): coerenza con i convocati ${Math.round(50 + P.fit * 50)}/100.${P.notes.length ? ' Attenzione: ' + P.notes[0] + '.' : ''} Le partite si guardano in 2D nella pagina Partita.`); } } } catch (x) { console.error(x); } return r; }; }

/* ——— nella pagina della nazionale: le istruzioni ——— */
function ctTiHTML(t) {
  const ti = ctTi(t), P = ctTiProfile(t), pct = (v, inv) => { const p = Math.round((v - 1) * 100); return p === 0 ? '<span class="mute">=</span>' : `<span class="${(p > 0) !== !!inv ? 'ok-t' : 'bad-t'}">${p > 0 ? '+' : ''}${p}%</span>`; };
  return `<div class="card" style="grid-column:1/-1"><h3>Le istruzioni del CT</h3><p class="mute" style="font-size:.84rem;margin-top:0">Come nel club: valgono in tutte le partite della nazionale. Le nazionali si vedono poco: l'intesa cresce a ogni raduno.</p>
    <div class="kv">${CTI_K.map(k => { const l = Object.values(TI).map(g => g.l[k]).find(Boolean); return `<span>${l.n}</span><span><select data-cti="${k}" style="width:auto">${Object.entries(l.o).map(([v, o]) => `<option value="${v}" ${ti[k] === v ? 'selected' : ''}>${o.n}</option>`).join('')}</select></span>`; }).join('')}
      <span>Coerenza con i convocati</span><span>${confBar(Math.round(50 + P.fit * 50))}</span><span>Intesa sulle istruzioni</span><span>${confBar(Math.round(t.tiFam))}</span>
      <span>Effetto previsto</span><span style="font-size:.85rem">gol fatti ${pct(P.a)} · gol subiti ${pct(P.d, 1)} · angoli ${pct(P.ang)} · palle inattive ${pct(P.sq)} · fatica ${pct(P.fat, 1)}</span></div>
    ${P.notes.length ? `<p class="bad-t" style="font-size:.84rem;margin:8px 0 0">⚠ ${P.notes.slice(0, 4).map(esc).join('<br>⚠ ')}</p>` : ''}</div>`;
}
{ const _cv = ctView; ctView = function () { const h = _cv.apply(this, arguments); try { const t = ctOf(); if (!t) return h; return h + ctTiHTML(t); } catch (x) { console.error(x); return h; } }; }
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('change', e => { const s = e.target; if (!s || !s.dataset || !s.dataset.cti) return; const t = ctOf(); if (!t) return; ctTi(t)[s.dataset.cti] = s.value; t.tiFam = Math.max(20, t.tiFam - 10); saveLocal(); render(); });
