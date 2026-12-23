/* V.0.79.0 — Le consegne del mister e le istruzioni degli avversari.
   - Da calciatore: il mister ti dà le consegne, cioè il ruolo con la palla, il compito senza palla e una richiesta
     personale. Non sempre quello che ti riesce meglio: dipende anche da come gioca lui. Puoi dire di sì, chiedere un
     ruolo più adatto (se si fida di te ti ascolta) o annuire e fare a modo tuo. Seguirle pesa sui voti (se il ruolo ti
     si addice) e ti fa imparare il ruolo; fare a modo tuo funziona solo se giochi bene, altrimenti perdi la sua fiducia.
   - Gli avversari hanno istruzioni loro (linea, pressing, passaggi, ripartenze…), legate a come gioca l'allenatore e
     a quanto sono forti. Si vedono nel prepartita e nella relazione degli osservatori; da allenatore, nella pagina
     Tattica, con cosa funziona contro di loro e cosa no. Le contromosse pesano sulla partita. */

/* ——— le istruzioni degli avversari ——— */
const OTI_K = ['rit', 'pas', 'zon', 'cro', 'cos', 'rec', 'per', 'lin', 'pre', 'int', 'con'];
function oppTi(cid) {
  if (typeof cid !== 'number' || !club(cid)) return null;
  const z = typeof dbOn === 'function' && dbOn() && typeof coachOfClub === 'function' ? coachOfClub(cid, 'S') : null, st = tiOppStyle(cid);
  let h = 17; for (const ch of cid + ':' + S.season + ':' + (z ? z.name : '')) h = (h * 31 + ch.charCodeAt(0)) % 1000003;
  const rng = lmRng(h), c = club(cid), peers = S.clubs.filter(x => x.tier === c.tier && x.str), avg = peers.length ? peers.reduce((a, x) => a + x.str, 0) / peers.length : c.str;
  const big = (c.str || avg) > avg + 3, small = (c.str || avg) < avg - 3, p = q => rng() < q, ti = Object.assign({}, TI_DEF);
  if (st === 'tec') { ti.pas = p(0.7) ? 'cor' : 'mis'; ti.cos = p(0.5) ? 'bas' : 'mis'; ti.rit = p(0.3) ? 'bas' : 'nor'; ti.zon = p(0.5) ? 'cen' : 'mis'; ti.per = p(0.4) ? 'cpr' : 'nor'; }
  if (st === 'fis') { ti.pas = p(0.5) ? 'lun' : 'dir'; ti.cro = p(0.6) ? 'alt' : 'mis'; ti.con = p(0.4) ? 'dur' : 'nor'; ti.int = p(0.4) ? 'alt' : 'nor'; ti.zon = p(0.5) ? 'fas' : 'mis'; }
  if (st === 'tat') { ti.rec = p(0.5) ? 'con' : 'nor'; ti.per = p(0.5) ? 'rip' : 'nor'; ti.lin = p(0.4) ? 'bas' : 'med'; ti.pre = p(0.4) ? 'bas' : 'med'; }
  if (big) { if (p(0.5)) ti.pre = 'alt'; if (p(0.45)) ti.lin = 'alt'; if (p(0.3)) ti.rit = 'alt'; }
  if (small) { if (p(0.55)) ti.lin = 'bas'; if (p(0.5)) ti.pre = 'bas'; if (p(0.5)) ti.rec = 'con'; }
  if (ti.lin === 'alt' && ti.int === 'bas') ti.int = 'nor'; if (ti.lin === 'bas' && ti.pre === 'alt') ti.pre = 'med';
  return ti;
}
function oppTiTxt(ti, max) { if (!ti) return ''; const L = OTI_K.filter(k => ti[k] !== TI_DEF[k]).map(k => { const o = tiOpt(k, ti[k]); return o ? tiName(k).toLowerCase() + ': ' + o.n.toLowerCase() : null; }).filter(Boolean); return (max ? L.slice(0, max) : L).join(', ') || 'niente di particolare, istruzioni normali'; }
// cosa funziona contro di loro (dal tuo punto di vista): a = i tuoi gol, d = i loro
function oppCounter(my, op) {
  let a = 1, d = 1; const ok = [], ko = [], f = (cond, da, dd, txt) => { if (!cond) return; a *= da; d *= dd; ((da >= 1 && dd <= 1) ? ok : ko).push(txt); };
  // se loro giocano aperti (o chiusi) la partita è più aperta (o più chiusa) per tutti e due
  let pa = 1, pd = 1; OTI_K.forEach(k => { const o = tiOpt(k, op[k]); if (!o) return; if (o.a) pa *= o.a; if (o.d) pd *= o.d; }); const open = 1 + (Math.sqrt(pa * pd) - 1) * 0.4; a *= open; d *= open;
  const hiLine = op.lin === 'alt', block = op.lin === 'bas' || op.pre === 'bas', press = op.pre === 'alt' || op.int === 'alt';
  f(hiLine && (my.pas === 'dir' || my.pas === 'lun'), 1.04, 1, 'palla in verticale alle spalle della loro linea alta');
  f(hiLine && my.rec === 'con', 1.03, 1, 'il contropiede trova campo contro la loro linea alta');
  f(block && my.tir === 'fuo', 1.03, 1, 'i tiri da fuori contro il loro blocco basso');
  f(block && my.cro === 'alt', 1.02, 1, 'i cross alti contro una squadra chiusa in area');
  f(block && my.zon === 'fas', 1.02, 1, 'allargare il gioco contro il blocco basso');
  f(block && my.rec === 'con', 0.97, 1, 'il contropiede non trova spazio: loro stanno bassi');
  f(block && my.pas === 'lun', 0.97, 1, 'i lanci lunghi contro una difesa bassa finiscono al portiere');
  f(press && my.cos === 'bas', 1, 1.04, 'costruire dal basso contro il loro pressing è un rischio');
  f(press && (my.cos === 'sal' || my.rin === 'lun'), 1.02, 1, 'saltare il loro pressing con la palla lunga');
  f(op.pas === 'cor' && (my.pre === 'alt' || my.int === 'alt'), 1.03, 1, 'il pressing alto disturba il loro palleggio');
  f(op.pas === 'lun' && my.lin === 'alt', 1, 1.04, 'linea alta contro i loro lanci lunghi: attenzione alle spalle');
  f(op.pas === 'lun' && my.lin === 'bas', 1, 0.97, 'linea bassa: i loro lanci lunghi trovano poco');
  f(op.rec === 'con' && my.lin === 'alt', 1, 1.04, 'la loro ripartenza contro la tua linea alta');
  f(op.rec === 'con' && my.per === 'cpr', 1, 0.97, 'il contropressing spegne le loro ripartenze');
  f(op.rec === 'con' && my.die === 'uno', 1, 1.02, 'sui tuoi angoli resta dietro uno solo contro una squadra che riparte');
  f(op.cro === 'alt' && my.mar === 'uom', 1, 0.98, 'la marcatura a uomo sui loro cross alti');
  f(op.zon === 'fas' && my.fas === 'est', 1, 1.02, 'li spingi sulle fasce, proprio dove vogliono andare');
  f(op.zon === 'fas' && my.fas === 'cen', 1, 0.98, 'chiudi le fasce, dove attaccano loro');
  return { a: clamp(a, 0.9, 1.1), d: clamp(d, 0.9, 1.1), ok, ko };
}
{ const _tm = tiMatchMods; tiMatchMods = function (t, oppId) { const r = _tm.apply(this, arguments); try { const op = oppTi(oppId); if (op) { const C = oppCounter(tiOf(t), op); r.a *= C.a; r.d *= C.d; } } catch (x) { console.error(x); } return r; }; }
// nel prepartita e nelle formazioni: come si mettono
{ const _hp = lmHowPlays; lmHowPlays = function (LM, s) { const r = _hp.apply(this, arguments); try { const cid = s === 0 ? LM.h : LM.a;
    if (LM.yth || LM.nat || typeof cid !== 'number') return r;
    const mineCo = S.mode === 'coach' && S.coach && S.coach.job && cid === S.coach.job.clubId, minePl = (S.mode === 'player' || !S.mode) && S.player && cid === S.player.clubId;
    if (minePl && S.player.mi && S.player.mi.ok != null) return r + ' · a te chiede: ' + miTxt(S.player.mi, true);
    if (mineCo || minePl) return r; const op = oppTi(cid); return op ? r + ' · ' + oppTiTxt(op, 3) : r; } catch (x) { return r; } }; }
// la relazione degli osservatori sul prossimo avversario
if (typeof cmScoutWeek === 'function') { const _sw = cmScoutWeek; cmScoutWeek = function (m, c, now) { const before = new Set(S.msgs.map(x => x.id)); const r = _sw.apply(this, arguments);
  try { S.msgs.filter(x => !before.has(x.id) && /^Relazione sul prossimo avversario/.test(x.title)).forEach(x => { const t = S.coach && S.coach.team, opp = t && t.prep ? t.prep.opp : null, op = oppTi(opp); if (!op) return;
    const C = t && t.tac ? oppCounter(tiOf(t), op) : null; x.body += `\n\nCome si mettono: ${oppTiTxt(op)}.` + (C ? (C.ok.length ? `\nCon le tue istruzioni funziona: ${C.ok.join('; ')}.` : '') + (C.ko.length ? `\nAttento: ${C.ko.join('; ')}.` : '') : ''); }); } catch (x) { console.error(x); }
  return r; }; }
// nella pagina Tattica: il prossimo avversario
function oppTiHTML(t) {
  if (typeof dashNext !== 'function' || typeof jobComp !== 'function') return ''; const nx = dashNext(jobComp(), S.coach.job.clubId); if (!nx) return ''; const oc = club(nx.opp), op = oppTi(nx.opp); if (!op) return '';
  const C = oppCounter(tiOf(t), op), pct = (v, inv) => { const p = Math.round((v - 1) * 100); return p === 0 ? '<span class="mute">=</span>' : `<span class="${(p > 0) !== !!inv ? 'ok-t' : 'bad-t'}">${p > 0 ? '+' : ''}${p}%</span>`; };
  const z = typeof dbOn === 'function' && dbOn() && typeof coachOfClub === 'function' ? coachOfClub(nx.opp, 'S') : null;
  return `<div class="card" style="grid-column:1/-1"><h3>Il prossimo avversario: ${esc(oc.name)}</h3><div class="kv">
    <span>Allenatore</span><span>${z ? esc(z.name) + ' · ' + esc(z.mod || '') : '—'}</span><span>Come si mettono</span><span style="font-size:.86rem">${esc(oppTiTxt(op))}</span>
    <span>Contro di loro, con le tue istruzioni</span><span style="font-size:.85rem">gol fatti ${pct(C.a)} · gol subiti ${pct(C.d, 1)}</span></div>
    ${C.ok.length ? `<p class="ok-t" style="font-size:.84rem;margin:8px 0 0">✓ ${C.ok.map(esc).join('<br>✓ ')}</p>` : ''}${C.ko.length ? `<p class="bad-t" style="font-size:.84rem;margin:6px 0 0">⚠ ${C.ko.map(esc).join('<br>⚠ ')}</p>` : ''}
    ${!C.ok.length && !C.ko.length ? '<p class="mute" style="font-size:.84rem;margin:8px 0 0">Le tue istruzioni non cambiano molto contro di loro. Le contromosse: palla in verticale contro la linea alta, tiri da fuori e cross contro il blocco basso, pressing alto contro chi palleggia, linea bassa contro i lanci lunghi.</p>' : ''}</div>`;
}
{ const _tv = tacticView; tacticView = function () { let h = _tv.apply(this, arguments); try { const co = S.coach, t = co && co.team; if (t && t.tac && co.job && co.job.role === 'capo' && co.job.team === 'S' && jobFormat().n === 11) { const add = oppTiHTML(t); if (add) { const i = h.lastIndexOf('</div>'); h = h.slice(0, i) + add + h.slice(i); } } } catch (x) { console.error(x); } return h; }; }

/* ——— le consegne del mister (da calciatore) ——— */
const MI_PI = {
  P: [['Esci sui cross', { pre: 2, for: 1 }], ['Gioca coi piedi, imposta tu', { pas: 2, dec: 1 }], ['Rinvia lungo, niente rischi', { for: 1, dec: 1 }]],
  D: [['Imposta da dietro', { pas: 2, tec: 1 }], ['Anticipa l\'attaccante', { con: 2, vel: 1 }], ['Resta in linea, niente avventure', { pos: 2, dec: 1 }], ['Spingi sulla fascia', { vel: 2, res: 1 }]],
  C: [['Inserisciti in area', { tir: 1, vel: 1, det: 1 }], ['Gioca semplice, a due tocchi', { pas: 2, dec: 1 }], ['Pressa il portatore', { res: 2, det: 1 }], ['Cerca la verticale', { pas: 2, tec: 1 }]],
  A: [['Attacca la profondità', { vel: 2, dec: 1 }], ['Vieni incontro a legare il gioco', { pas: 1, tec: 2 }], ['Tira appena vedi la porta', { tir: 2 }], ['Primo difensore: pressa i centrali', { res: 2, det: 1 }]]
};
const MI_STY = { tec: { tec: 1, pas: 1, dri: 1 }, fis: { for: 1, res: 1, con: 1, vel: 1 }, tat: { pos: 1, dec: 1, mar: 1 } };
function miFit(w) { const at = S.player.attrs, ks = Object.keys(w || {}); if (!ks.length) return 0; const all = ATTRS.map(a => at[a[0]] || 8).filter((v, i) => S.player.ruolo === 'P' || i < 12), mean = all.reduce((a, b) => a + b, 0) / all.length;
  const tot = ks.reduce((a, k) => a + w[k], 0); return ks.reduce((a, k) => a + (at[k] || 8) * w[k], 0) / tot - mean; }
function miAff(w, st) { const S2 = MI_STY[st] || {}; return Object.keys(w || {}).reduce((a, k) => a + (S2[k] ? w[k] : 0), 0); }
function miPick(list, st, rng, best) { let b = null, bv = -1e9; list.forEach(([k, w]) => { const v = miFit(w) + (best ? 0 : miAff(w, st) * 0.9 + rng() * 2); if (v > bv) { bv = v; b = k; } }); return b; }
function miKey() { const p = S.player, m = myMister(); return p.clubId + '|' + p.status + '|' + (m ? m.name : '') + '|' + S.season + '|' + (typeof myNat === 'function' ? myNat() : p.ruolo); }
function miMake(best) {
  const p = S.player, m = myMister() || {}, nat = typeof myNat === 'function' ? myNat() : 'PC', ga = roleGrpA(nat), gd = roleGrpD(nat), st = m.style || 'tat';
  let h = 5; for (const ch of miKey()) h = (h * 31 + ch.charCodeAt(0)) % 1000003; const rng = lmRng(h), pb = best || rng() < 0.45;
  const RA = Object.entries(ROLE_A[ga] || {}).map(([k, v]) => [k, v[1]]), RD = Object.entries(ROLE_D[gd] || {}).map(([k, v]) => [k, v[1]]), PI = (MI_PI[p.ruolo] || MI_PI.C).map((x, i) => [i, x[1]]);
  return { k: miKey(), ga, gd, ra: miPick(RA, st, rng, pb), rd: miPick(RD, st, rng, pb), pi: miPick(PI, st, rng, pb), ok: null, w: S.week, bad: 0 };
}
function miTxt(mi, short) { const ra = (ROLE_A[mi.ga] || {})[mi.ra], rd = (ROLE_D[mi.gd] || {})[mi.rd], pi = (MI_PI[S.player.ruolo] || MI_PI.C)[mi.pi];
  return short ? [ra && ra[0], rd && rd[0]].filter(Boolean).join(', ').toLowerCase() : `${ra ? ra[0].toLowerCase() : '—'} con la palla, senza palla ${rd ? rd[0].toLowerCase() : '—'}. E poi: ${pi ? pi[0].charAt(0).toLowerCase() + pi[0].slice(1) : ''}`; }
function miFitAll(mi) { const ra = (ROLE_A[mi.ga] || {})[mi.ra], rd = (ROLE_D[mi.gd] || {})[mi.rd], pi = (MI_PI[S.player.ruolo] || MI_PI.C)[mi.pi];
  return (miFit(ra && ra[1]) * 2 + miFit(rd && rd[1]) + miFit(pi && pi[1])) / 4; }
function miFitWord(v) { return v >= 1.5 ? 'ti calza a pennello' : v >= 0.3 ? 'ti si addice' : v > -0.8 ? 'te la cavi' : 'non è il tuo calcio'; }
EVENTS.push({ k: 'mi_cons', from: () => { const m = myMister(); return m ? 'Mister ' + m.name : 'Il mister'; }, when: () => false, def: 0,
  t: () => 'Le consegne del mister',
  b: (c, d) => { const mi = S.player.mi; return `Il mister ti prende da parte prima dell'allenamento. «Da te voglio questo: ${miTxt(mi)}.»\n\nA conti fatti ${miFitWord(miFitAll(mi))}.`; },
  o: [['Va bene, mister', () => { const p = S.player; p.mi.ok = 1; p.fid = clamp(p.fid + 2, 0, 100); return { _r: 'Il mister annuisce. In campo si vedrà se ti riesce.' }; }],
    ['Gli chiedo un ruolo più adatto a me', () => { const p = S.player; if (p.fid >= 55 || p.rep >= 45 || R() < 0.3) { const k = p.mi.k; p.mi = Object.assign(miMake(true), { k, ok: 1 }); p.fid = clamp(p.fid + 1, 0, 100); return { _r: `Ci pensa un attimo. «Va bene, proviamo così: ${miTxt(p.mi)}.»` }; }
      p.mi.ok = 1; p.fid = clamp(p.fid - 3, 0, 100); return { _r: '«Qui le decisioni le prendo io.» Le consegne restano quelle, e lui se lo ricorderà.' }; }],
    ['Annuisco, ma in campo faccio a modo mio', () => { S.player.mi.ok = -1; return { _r: 'Dici di sì. In campo però giocherai come sai: se va bene nessuno dirà niente.' }; }]] });
function miWeek() {
  const p = S.player; if (!p || S.mode && S.mode !== 'player' || !(p.status === 'senior' || p.status === 'youth') || !myClub() || ageNow() < 13 || typeof myMister !== 'function') return;
  if (S.msgs.some(m => m.ev === 'mi_cons' && m.state === 'open')) return;
  if (!p.mi || p.mi.k !== miKey()) { p.mi = miMake(false); spawnEvent(EVENTS.find(e => e.k === 'mi_cons'), {}); return; }
  const mi = p.mi, L = S.lastLineup; if (mi.ok == null || !L || !L.played || L.season !== S.season || L.week !== S.week - 1 && L.week !== S.week) return;
  if (mi.lw === L.week) return; mi.lw = L.week; const v = (S.ss.voti || []).slice(-1)[0] || 6;
  if (mi.ok === 1) { // imparare il ruolo: gli attributi che servono crescono un po'
    const ra = (ROLE_A[mi.ga] || {})[mi.ra], w = (ra && ra[1]) || {}, tot = Object.values(w).reduce((a, b) => a + b, 0) || 1; Object.keys(w).forEach(k => { if (p.attrs[k] != null) p.attrs[k] = clamp(p.attrs[k] + 0.03 * w[k] / tot, 1, 20); }); }
  else { if (v >= 7) p.fid = clamp(p.fid + 0.3, 0, 100); else { p.fid = clamp(p.fid - 1.5, 0, 100); mi.bad++; }
    if (mi.bad === 3) { mi.bad++; const m = myMister(); addMsg(m ? 'Mister ' + m.name : 'Il mister', 'Ti avevo chiesto un\'altra cosa', `«Ti ho detto come giocare e tu fai di testa tua. Così non si va avanti: o fai quello che ti chiedo o vai in panchina.»`); if (R() < 0.5) p.benched = Math.max(p.benched || 0, 1); } }
}
{ const _sw = sysWeek; sysWeek = function () { const r = _sw.apply(this, arguments); try { miWeek(); } catch (x) { console.error(x); } return r; }; }
// sul voto: seguire le consegne rende se il ruolo ti si addice; fare a modo tuo è un azzardo
{ const _sb = sysBonus; sysBonus = function () { let b = _sb.apply(this, arguments); const p = S.player, mi = p && p.mi; if (!mi || mi.ok == null || mi.k !== miKey()) return b;
  if (mi.ok === 1) b += clamp(miFitAll(mi) / 8, -0.3, 0.3) + 0.04; else b += (typeof gauss === 'function' ? gauss() : R() - 0.5) * 0.4 + 0.05; return b; }; }
function miHTML() { const p = S.player, mi = p && p.mi; if (!mi || mi.k !== miKey()) return '';
  return `<span>Le consegne del mister</span><span>${esc(miTxt(mi))} <span class="mute" style="font-size:.78rem">(${miFitWord(miFitAll(mi))}${mi.ok === -1 ? ' · tu fai a modo tuo' : mi.ok == null ? ' · in attesa della tua risposta' : ''})</span>${mi.ok === -1 ? ' <button id="bMiOk" style="padding:2px 8px">Da oggi le seguo</button>' : ''}</span>`; }
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', e => { if (!e.target || e.target.id !== 'bMiOk') return; const mi = S.player && S.player.mi; if (!mi) return; mi.ok = 1; mi.bad = 0; S.player.fid = clamp(S.player.fid + 1, 0, 100); toast('Il mister se ne accorge subito'); saveLocal(); render(); });
