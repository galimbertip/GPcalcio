/* V.0.87.0 — Il rivale personale, i profili di crescita e le promesse di inizio stagione.
   - Il rivale (calciatore, dai 16 anni): un coetaneo dello stesso ruolo e livello in un'altra squadra della tua categoria.
     Ogni tanto la stampa lancia la sfida per le prossime cinque partite (più gol, più assist, voto medio più alto); il duello
     diretto quando le squadre si incontrano. Vincere dà morale e reputazione; la rivalità dura finché lui resta in categoria.
   - I profili di crescita del protagonista: precoce, normale, tardivo, longevo. Il picco e il declino cambiano con il profilo;
     lo staff te lo fa capire verso i 18 anni e lo trovi nella pagina Giocatore.
   - Le promesse di inizio stagione: allenatore e dirigente promettono un piazzamento alla società (o il presidente ai tifosi).
     La promessa ambiziosa dà fiducia subito ma a fine anno si fanno i conti; quella prudente il contrario. */

/* ——— i profili di crescita ——— */
const GP_PROF = { pre: ['Precoce', 'cresce presto, dà il meglio prima dei 26 anni e cala prima'], nor: ['Normale', 'il picco tra i 26 e i 29 anni'], tar: ['Tardivo', 'cresce piano, dà il meglio verso i 28-30 anni'], lon: ['Longevo', 'il picco normale, ma il declino arriva tardi e piano'] };
function gpProf() { const p = S.player; if (!p) return 'nor'; if (!p.gpf) { const x = R(); p.gpf = x < 0.2 ? 'pre' : x < 0.62 ? 'nor' : x < 0.82 ? 'tar' : 'lon'; } return p.gpf; }
function gpAge(a) { const k = S && S.mode !== 'coach' && S.mode !== 'exec' ? gpProf() : 'nor';
  if (k === 'pre') return a + (a < 14 ? a / 14 * 1.4 : 1.4); if (k === 'tar') return a < 30 ? a - (a < 14 ? a / 14 * 1.5 : 1.5) : a - 1.5 + Math.min(1.5, (a - 30) * 0.5); if (k === 'lon') return a < 29 ? a : 29 + (a - 29) * 0.6; return a; }
function gpWeek() { const p = S.player; if (!p || (S.mode && S.mode !== 'player') || p.gpSeen || ageNow() < 18) return; p.gpSeen = 1; const k = gpProf(), m = typeof myMister === 'function' && myMister();
  addMsg(m ? 'Mister ' + m.name : 'Lo staff', 'Che tipo di giocatore sei', { pre: 'Il preparatore ti guarda i test: «Tu sei uno che è sbocciato presto. Goditi questi anni, ma dopo i 26-27 dovrai lavorare il doppio per restare a questo livello.»', nor: 'Il preparatore ti guarda i test: «Sei nella media: il meglio arriverà tra i 26 e i 29 anni. Lavora e ci arrivi.»', tar: 'Il preparatore ti guarda i test: «Tu sei uno che matura tardi. Non avere fretta: verso i 28-30 anni sarai al tuo meglio.»', lon: 'Il preparatore ti guarda i test: «Hai un fisico che dura. Se ti curi, a 34-35 anni giocherai ancora come adesso.»' }[k]); }

/* ——— il rivale personale ——— */
function rvPick() {
  const p = S.player, c = myClub(); if (!c || typeof dbOn !== 'function' || !dbOn()) return null; const a = ageNow(), o = ovr();
  const L = Object.values(DB.pl).filter(x => x.cl >= 0 && x.cl !== c.id && x.ruolo === p.ruolo && club(x.cl) && club(x.cl).tier === c.tier && Math.abs(ageAtNato(x.nato) - a) <= 2.2);
  if (!L.length) return null; const x = pick(L.sort((u, v) => Math.abs(u.ovr - o) - Math.abs(v.ovr - o)).slice(0, 6)); return { id: x.id, n: x.nome + ' ' + x.cognome, cog: x.cognome, cid: x.cl, since: S.season, w: 0, l: 0, h: [0, 0, 0] };
}
function rvX(r) { return r && DB && DB.pl[r.id]; }
const RV_K = { A: [['gol', 'più gol'], ['gol', 'più gol'], ['voto', 'voto medio più alto']], C: [['ga', 'più gol e assist'], ['ass', 'più assist'], ['voto', 'voto medio più alto']], D: [['voto', 'voto medio più alto'], ['voto', 'voto medio più alto'], ['ga', 'più gol e assist']], P: [['voto', 'voto medio più alto']] };
function rvWeek() {
  const p = S.player, c = myClub(); if (!p || (S.mode && S.mode !== 'player') || p.status !== 'senior' || !c || ageNow() < 16) return; let r = p.riv;
  const x = rvX(r); if (r && (!x || x.cl < 0 || !club(x.cl) || club(x.cl).tier !== c.tier || S.season - r.since >= 4)) { if (r && x) addMsg('Rassegna stampa', 'La rivalità si chiude', `Con ${r.n} finisce qui: ${x.cl < 0 ? 'ha smesso' : 'le vostre strade si separano'}. Bilancio delle sfide: ${r.w} a ${r.l}${r.w > r.l ? ' per te' : r.w < r.l ? ' per lui' : ''}.`); p.riv = r = null; }
  if (!r) { if (S.week > 4 && S.week < END_WEEK - 6 && R() < 0.06) { r = p.riv = rvPick(); if (r) addMsg('Rassegna stampa', 'Il tuo rivale: ' + r.n, `I giornali vi mettono a confronto: ${r.n}, ${plEta(rvX(r))} anni, ${ROLES[p.ruolo].name.toLowerCase()} come te, gioca nel ${club(r.cid).name}. Stessa età, stesso ruolo, stessa categoria: da oggi ogni domenica qualcuno farà il paragone.`); } return; }
  r.cid = rvX(r).cl;
  // il duello diretto
  const L = S.lastLineup, last = S.myRes && S.myRes[S.myRes.length - 1];
  if (L && L.played && L.season === S.season && L.week >= S.week - 1 && last && club(r.cid) && last.opp === club(r.cid).name && r.dw !== S.season * 100 + L.week) { r.dw = S.season * 100 + L.week; const mv = (S.ss.voti || []).slice(-1)[0] || 6, hv = Math.round(clamp(6 + (rvX(r).ovr - ovr()) / 40 + gauss() * 0.6, 4.5, 9) * 2) / 2;
    const k = mv > hv ? 0 : mv < hv ? 2 : 1; r.h[k]++; p.morale = clamp(p.morale + (k === 0 ? 3 : k === 2 ? -2 : 0), 0, 100);
    addMsg('Rassegna stampa', 'Il duello con ' + r.cog, `${club(r.cid).name} contro di voi, e i giornali guardano soprattutto voi due. Il tuo voto ${mv.toFixed(1)}, il suo ${hv.toFixed(1)}: ${k === 0 ? 'questa volta l\'hai vinta tu.' : k === 2 ? 'questa volta l\'ha vinta lui.' : 'pari.'} Duelli diretti: ${r.h[0]} vinti, ${r.h[1]} pari, ${r.h[2]} persi.`); }
  // la sfida a cinque partite
  const sf = r.sf;
  if (!sf && S.week > 2 && S.week < END_WEEK - 6 && (r.nx || 0) <= S.season * 60 + S.week && R() < 0.2) { const [k, t] = pick(RV_K[p.ruolo] || RV_K.C);
    r.sf = { k, t, pres0: S.ss.pres, gol0: S.ss.gol, ass0: S.ss.ass, nv0: (S.ss.voti || []).length, w0: S.week };
    addMsg('Rassegna stampa', 'La sfida: tu contro ' + r.cog, `Il giornale lancia la sfida: chi farà ${t} nelle prossime cinque partite, tu o ${r.n}? Se ne parlerà in tutti i bar della città.`); return; }
  if (sf && (S.ss.pres - sf.pres0 >= 5 || S.week - sf.w0 >= 8 || S.week >= END_WEEK)) {
    const gp = Math.max(1, S.ss.pres - sf.pres0), mg = S.ss.gol - sf.gol0, ma = S.ss.ass - sf.ass0, vv = (S.ss.voti || []).slice(sf.nv0), mv = vv.length ? vv.reduce((a, b) => a + b, 0) / vv.length : 0, hx = rvX(r);
    const lam = rr => { let n = 0, L = Math.exp(-rr), q = 1; do { n++; q *= R(); } while (q > L); return n - 1; };
    const gr = ({ A: 0.32, C: 0.12, D: 0.05, P: 0 }[p.ruolo] || 0.1) * (1 + (hx.ovr - 60) / 60), ar = ({ A: 0.15, C: 0.2, D: 0.07, P: 0 }[p.ruolo] || 0.1);
    const hg = lam(gr * 5), ha = lam(ar * 5), hv = Math.round(clamp(6.1 + (hx.ovr - ovr()) / 40 + gauss() * 0.25, 5, 8) * 100) / 100;
    const mine = sf.k === 'gol' ? mg : sf.k === 'ass' ? ma : sf.k === 'ga' ? mg + ma : mv, his = sf.k === 'gol' ? hg : sf.k === 'ass' ? ha : sf.k === 'ga' ? hg + ha : hv;
    const fmt = v => sf.k === 'voto' ? (v ? v.toFixed(2).replace('.', ',') : '—') : String(v), win = mine > his, draw = mine === his;
    if (win) { r.w++; p.morale = clamp(p.morale + 5, 0, 100); p.rep = clamp(p.rep + 0.6, 0, 100); } else if (!draw) { r.l++; p.morale = clamp(p.morale - 3, 0, 100); }
    addMsg('Rassegna stampa', win ? 'Sfida vinta contro ' + r.cog : draw ? 'Sfida pari con ' + r.cog : 'Sfida persa contro ' + r.cog, `Cinque partite dopo: tu ${fmt(mine)}, ${r.cog} ${fmt(his)} (${sf.t}). ${win ? 'Il giornale ti dà ragione, e in città te lo dicono tutti.' : draw ? 'Pari: la sfida è rimandata.' : 'Questa volta ha vinto lui, e qualcuno te lo fa notare.'} Bilancio delle sfide: ${r.w} a ${r.l}.`);
    r.sf = null; r.nx = S.season * 60 + S.week + 6; }
}
function rvHTML() { const p = S.player, r = p && p.riv, x = rvX(r); if (!r || !x) return '';
  const sf = r.sf, prog = sf ? (sf.k === 'voto' ? (() => { const vv = (S.ss.voti || []).slice(sf.nv0); return vv.length ? (vv.reduce((a, b) => a + b, 0) / vv.length).toFixed(2) : '—'; })() : sf.k === 'gol' ? S.ss.gol - sf.gol0 : sf.k === 'ass' ? S.ss.ass - sf.ass0 : S.ss.gol - sf.gol0 + S.ss.ass - sf.ass0) : null;
  return `<div class="card"><h3>Il tuo rivale</h3><div class="kv"><span>Chi è</span><span><b>${esc(r.n)}</b> · ${plEta(x)} anni · ${esc(club(x.cl).name)} · livello ${starStr(stars(x.ovr))}</span>
    <span>Sfide</span><span>${r.w} vinte · ${r.l} perse</span><span>Duelli diretti</span><span>${r.h[0]} vinti · ${r.h[1]} pari · ${r.h[2]} persi</span>
    ${sf ? `<span>Sfida in corso</span><span>${esc(sf.t)} in cinque partite · tu finora ${esc(String(prog))} (${S.ss.pres - sf.pres0}/5)</span>` : ''}</div></div>`; }
function gpHTML() { const p = S.player; if (!p || !p.gpSeen) return ''; const g = GP_PROF[gpProf()]; return `<span>Profilo di crescita</span><span>${g[0]} <span class="mute" style="font-size:.8rem">(${g[1]})</span></span>`; }
if (typeof VIEWS !== 'undefined' && VIEWS.gioc) { const _g = VIEWS.gioc; VIEWS.gioc = function () { let h = _g.apply(this, arguments); try { const gh = gpHTML(); if (gh) h = h.replace('<span>Piede</span>', gh + '<span>Piede</span>'); const rv = rvHTML(); if (rv) { const i = h.lastIndexOf('</div>'); h = h.slice(0, i) + rv + h.slice(i); } } catch (x) { } return h; }; }

/* ——— le promesse di inizio stagione ——— */
function prCtx() { const z = typeof objMyClub === 'function' ? objMyClub() : null; if (!z) return null; const w = socWho(); if (w === 'player') return null;
  if (w === 'coach' && !(S.coach.job && S.coach.job.role === 'capo' && S.coach.job.team === 'S' && S.coach.board)) return null; if (w === 'exec' && !(S.exec.job && S.exec.board)) return null;
  const [c, cp] = z, n = cp.teams.length, rank = cp.teams.slice().sort((a, b) => S.clubs[b].str - S.clubs[a].str).indexOf(c.id) + 1; return { w, c, cp, n, rank, pres: w === 'exec' && S.exec.job.role === 'pres' }; }
EVENTS.push({ k: 'pr_prom', from: (c, d) => d.pres ? 'Conferenza di inizio stagione' : 'Società — ' + d.cn, when: () => false, def: 1, once: 99,
  t: (c, d) => d.pres ? 'Cosa prometti ai tifosi?' : 'Cosa prometti alla società?',
  b: (c, d) => `${d.pres ? 'Alla presentazione della squadra i tifosi aspettano una parola' : 'Il presidente ti chiede un obiettivo, nero su bianco'}. Sulla carta ${d.cn} vale il ${d.rank}° posto su ${d.n}. A fine stagione ${d.pres ? 'i tifosi' : 'la società'} ti chiederà conto di quello che dici oggi.`,
  o: [[(c, d) => `«Arriviamo almeno ${d.a}°»`, (c, m) => prSet(m.data, m.data.a, 5), 'Applausi. Adesso bisogna mantenere.'],
      [(c, d) => `«Puntiamo al ${d.r}° posto»`, (c, m) => prSet(m.data, m.data.r, 2), 'Una promessa misurata: nessuno si esalta, nessuno si preoccupa.'],
      [(c, d) => `«L'obiettivo è stare sopra il ${d.m}° posto»`, (c, m) => prSet(m.data, m.data.m, -2), 'Qualcuno storce il naso: «Tutto qui?» Ma sarà difficile deluderli.']] });
function prSet(d, pos, conf) { const o = objMine(); if (o) o.prom = { pos, cn: d.cn }; const B = d.w === 'coach' ? S.coach.board : S.exec.board; if (B) B.conf = clamp(B.conf + conf, 0, 100); return {}; }
function prStart() { const x = prCtx(); if (!x || !objMine() || objMine().prom || objMine().promAsk) return; objMine().promAsk = 1;
  spawnEvent(EVENTS.find(e => e.k === 'pr_prom'), { cn: x.c.name, n: x.n, rank: x.rank, a: Math.max(1, x.rank - 3), r: x.rank, m: Math.min(x.n, x.rank + 3), w: x.w, pres: x.pres }); }
function prEnd() { const o = objMine(); if (!o || !o.prom || o.promDone) return; o.promDone = 1; const x = prCtx(); if (!x) return;
  // V.0.166.0: chi è salito o sceso è già iscritto al campionato nuovo: il piazzamento si legge nella classifica che ha appena finito
  const cp = x.cp.table && x.cp.table[x.c.id] ? x.cp : S.comps.find(c => c.kind === 'senior' && c.table && c.table[x.c.id]); if (!cp) return;
  const tb = sortedTable(cp), pos = tb.findIndex(r => r.id === x.c.id) + 1, ok = pos <= o.prom.pos, gap = pos - o.prom.pos;
  const B = x.w === 'coach' ? S.coach.board : S.exec.board, X = x.w === 'coach' ? S.coach : S.exec; if (B) B.conf = clamp(B.conf + (ok ? 8 : -(5 + gap * 3)), 0, 100); X.rep = clamp(X.rep + (ok ? 1.5 : -1.2), 0, 100);
  if (typeof webAdd === 'function') try { webAdd(ok ? 'prom+' : 'prom-', { cid: x.c.id }); } catch (e) { }
  addMsg(x.pres ? 'I tifosi' : 'Società — ' + x.c.name, ok ? 'Promessa mantenuta' : 'La promessa non mantenuta', ok ? `Avevi detto ${o.prom.pos}°: siete arrivati ${pos}°. ${x.pres ? 'In curva compare uno striscione con il tuo nome.' : 'Il presidente te lo riconosce davanti a tutto il consiglio.'}` : `Avevi promesso il ${o.prom.pos}° posto, siete arrivati ${pos}°. ${x.pres ? 'Allo stadio te lo ricordano con un coro poco simpatico.' : 'Il presidente non lo dimentica: «Le parole hanno un peso.»'}`); }
{ const _aw = advanceWeek; advanceWeek = function () { const r = _aw.apply(this, arguments); try { if (!S) return r; if (!S.mode || S.mode === 'player') { gpWeek(); rvWeek(); } if (S.week === 3) prStart(); if (S.week === END_WEEK + 1) prEnd(); } catch (x) { console.error(x); } return r; }; }
