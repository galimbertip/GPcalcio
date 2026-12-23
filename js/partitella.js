/* V.0.79.0 — La partitella del giovedì: titolari contro riserve.
   - Allenatore: una volta a settimana, dalla pagina Allenamento, la partitella in 2D (titolari con la maglia, riserve con
     le pettorine). Si provano le istruzioni (l'intesa cresce), chi è fuori ha l'occasione di farsi vedere, si fatica un
     po'; se le riserve vincono si caricano e i titolari si svegliano. Non conta per la classifica.
   - Calciatore: ogni tanto la partitella c'è anche per te, con i titolari o con le riserve, e il mister prende nota. */

{ const _lc = lmClub; lmClub = function (id, LM) { if (typeof id === 'string' && /^T[TR]\d+$/.test(id)) { if (!LM_FC[id]) { const c = club(+id.slice(2)) || {}, tit = id[1] === 'T';
  LM_FC[id] = { id, name: tit ? 'Titolari' : 'Riserve', col: tit ? (c.col || ['#1f4ea3', '#ffffff']) : ['#f07c1a', '#1a1a1a'], tier: c.tier || 0, founded: c.founded || 1900, str: c.str || 60, city: c.city || '' }; } return LM_FC[id]; } return _lc.apply(this, arguments); }; }
{ const _cc = lmCommit; lmCommit = function (LM) { if (LM && LM.pt) return; return _cc.apply(this, arguments); }; }
{ const _cg = lmCoachGoals; lmCoachGoals = function (LM) { if (LM && LM.pt) return; return _cg.apply(this, arguments); }; }
{ const _ch = lmCanChange; lmCanChange = function (LM) { if (LM && LM.pt) return false; return _ch.apply(this, arguments); }; }
if (typeof lmArchive === 'function') { const _la = lmArchive; lmArchive = function (LM) { if (LM && LM.pt) return; return _la.apply(this, arguments); }; }
function ptCan() { const co = S.coach, t = co && co.team; return !!(S.mode === 'coach' && co.job && co.job.role === 'capo' && co.job.team === 'S' && t && t.roster && t.roster.length >= 18 && typeof jobFormat === 'function' && jobFormat().n === 11); }
function ptPlay() {
  if (!ptCan()) return null; const co = S.coach, t = co.team, cid = co.job.clubId; if (t.ptW === S.season * 100 + S.week) return null; t.ptW = S.season * 100 + S.week;
  const xi = tacXI(t).filter(Boolean), used = new Set(xi), rest = t.roster.filter(x => !used.has(x) && !(x.inj > 0)).sort((a, b) => b.ovr - a.ovr), res = [], need = { P: 1, D: 4, C: 4, A: 2 };
  rest.forEach(x => { if (need[x.ruolo] > 0 && res.length < 11) { res.push(x); need[x.ruolo]--; } }); rest.forEach(x => { if (res.length < 11 && !res.includes(x) && (x.ruolo !== 'P' || !res.some(y => y.ruolo === 'P'))) res.push(x); });
  if (res.length < 11 || xi.length < 11) return null;
  const av = L => L.reduce((a, x) => a + x.ovr, 0) / L.length, M = liveMatch(av(xi), av(res), true);
  const nm = x => Object.assign({}, x, { cognome: x.cognome || x.n || '—' }), L0 = natList(cid, xi.map(nm), (t.tac && t.tac.att) || '4-4-2', 1), L1 = natList(cid, res.map(nm), '4-4-2', 0);
  const LM = { season: S.season, week: S.week, comp: 'Partitella · titolari contro riserve', compId: null, h: 'TT' + cid, a: 'TR' + cid, mySide: 0, M, T: [lmTeam(L0), lmTeam(L1)], kits: ['home', 'home'], rec: null, coach: true, pt: 1, subs: [], ment: 'eq', base: false };
  lmNames(LM, 0); lmPush(LM);
  // gli effetti
  const tc = tacOf(t); if (tc.tiFam != null) tc.tiFam = clamp(tc.tiFam + 5, 0, 100);
  const day = typeof dayAbs === 'function' ? dayAbs(S.week, 3) : 0; t.roster.forEach(x => { if (!used.has(x) && !res.includes(x)) return; if (typeof fatAt === 'function') { x.fat = Math.round(Math.min(100, fatAt(x, day) + 9) * 10) / 10; x.fd = day; } });
  const gt = M.gh, gr = M.ga, F = typeof lmFinal === 'function' ? lmFinal(LM) : null, best = F ? F[1].flat().filter(p => !p.sv).sort((a, b) => b.v - a.v)[0] : null;
  const bx = best ? res.find(x => 'o' + x.id === best.id) : null, worst = F ? F[0].flat().filter(p => !p.sv).sort((a, b) => a.v - b.v)[0] : null, wx = worst ? xi.find(x => 'n' + x.id === worst.id) : null;
  if (gr > gt) { res.forEach(x => { if (x.str != null) x.str = Math.max(0, x.str - 3); }); xi.forEach(x => { if (x.str != null) x.str = Math.min(100, x.str + 2); }); }
  const txt = gr > gt ? `Vincono le riserve ${gr}-${gt}: chi gioca poco si carica, i titolari si sono presi una lezione.` : gr === gt ? `Finisce ${gt}-${gr}: equilibrio, le riserve hanno tenuto testa.` : `Vincono i titolari ${gt}-${gr}.`;
  t.ptSpot = bx && best.v >= 6.5 ? bx.id : null;
  addMsg('Staff — ' + club(cid).name, 'Partitella: ' + (gr > gt ? 'vincono le riserve' : gr === gt ? 'pareggio' : 'vincono i titolari'), `${txt}\n${bx && best.v >= 6.5 ? `Si è messo in mostra ${best.n} (voto ${best.v.toFixed(1)}): merita una chance.` : 'Nessuno tra le riserve ha davvero convinto.'}${wx && worst.v < 5.8 ? `\nTra i titolari è mancato ${worst.n}.` : ''}\nLe istruzioni sono state provate in campo: l'intesa sale un po'. La partita è nella pagina Partita.`);
  return LM;
}
function ptHTML() { if (!ptCan()) return ''; const t = S.coach.team, done = t.ptW === S.season * 100 + S.week, sp = t.ptSpot != null ? t.roster.find(x => x.id === t.ptSpot) : null;
  return `<div class="card"><h3>Partitella: titolari contro riserve</h3><p class="mute" style="font-size:.85rem;margin-top:0">Una volta a settimana, in 2D. Non conta per la classifica: si provano le istruzioni (l'intesa sale), chi è fuori può farsi vedere, si fatica un po'.</p>
    ${sp ? `<p style="font-size:.86rem">Nell'ultima si è messo in mostra <b>${esc((sp.nome ? sp.nome + ' ' : '') + (sp.cognome || sp.n || ''))}</b>.</p>` : ''}
    <button class="pri" id="bPt" ${done ? 'disabled' : ''}>${done ? 'Già giocata questa settimana' : 'Gioca la partitella'}</button></div>`; }
if (typeof CVIEWS !== 'undefined' && CVIEWS.allen) { const _av = CVIEWS.allen; CVIEWS.allen = function () { const h = _av.apply(this, arguments); try { return h + ptHTML(); } catch (x) { console.error(x); return h; } }; }
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', e => { if (!e.target || e.target.id !== 'bPt') return; const LM = ptPlay(); if (!LM) return toast('La partitella non si può fare'); saveLocal(); VIEW = 'partita'; render(); });

// da calciatore
function ptPlayerWeek() {
  const p = S.player; if (!p || S.mode && S.mode !== 'player' || p.status !== 'senior' || !myClub() || p.injury > 0 || R() > 0.12) return; if (S.week > END_WEEK) return;
  const L = S.lastLineup, tit = !!(L && L.starters && L.starters.some(x => x.me)), m = myMister(), who = m ? 'Mister ' + m.name : 'Il mister';
  const v = (typeof gauss === 'function' ? gauss() : R() - 0.5) * 1 + (typeof sysBonus === 'function' ? sysBonus() * 2 : 0) + (tit ? 0 : 0.25), good = v > 0.6, bad = v < -0.7;
  p.fid = clamp(p.fid + (good ? (tit ? 1 : 2.5) : bad ? -1.5 : 0), 0, 100);
  addMsg(who, 'Partitella del giovedì', `Titolari contro riserve, e tu sei ${tit ? 'con i titolari' : 'con le pettorine delle riserve'}. ${good ? (tit ? 'Fai la tua parte e anche di più: il mister annuisce.' : 'Giochi una partitella da protagonista: il mister ti ha visto, eccome.') : bad ? 'Giornata storta: palloni persi e un paio di urlacci del mister.' : 'Una partitella normale, niente di speciale.'}`);
}
{ const _sw = sysWeek; sysWeek = function () { const r = _sw.apply(this, arguments); try { ptPlayerWeek(); } catch (x) { console.error(x); } return r; }; }
