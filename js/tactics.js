/* Novanta — posizioni, tattica e amichevoli (V.0.14.0)
   - Ogni giocatore ha una sua posizione naturale e un grado di adattamento alle altre (1-20): naturale, adatto,
     adattabile, fuori ruolo. Si impara giocando. Chi gioca fuori posizione rende meno.
   - Da allenatore: due disposizioni come in FM (in possesso e non possesso), più moduli, posizioni personalizzabili
     trascinando i giocatori, titolari, panchina e riserve, calci piazzati, intesa con il sistema.
   - Indici della rosa: capacità, andamento, affiatamento, adattamento al sistema, confronto nel ruolo.
   - Amichevoli in precampionato e nelle settimane senza partite, per allenatore e dirigente. */

/* ---------- posizioni ---------- */
const PG = { P: 'Portiere', DC: 'Difensore centrale', TS: 'Terzino sinistro', TD: 'Terzino destro', MED: 'Mediano', CC: 'Centrocampista centrale', MEZ: 'Mezzala',
  TRQ: 'Trequartista', ES: 'Esterno sinistro', ED: 'Esterno destro', AS: 'Ala sinistra', AD: 'Ala destra', PC: 'Punta centrale' };
const PG_S = { P: 'POR', DC: 'DC', TS: 'TS', TD: 'TD', MED: 'MED', CC: 'CC', MEZ: 'MEZ', TRQ: 'TRQ', ES: 'ES', ED: 'ED', AS: 'ALA S', AD: 'ALA D', PC: 'PUNTA' };
const PG_R = { P: 'P', DC: 'D', TS: 'D', TD: 'D', MED: 'C', CC: 'C', MEZ: 'C', TRQ: 'C', ES: 'C', ED: 'C', AS: 'A', AD: 'A', PC: 'A' };
// le caselle dei moduli (DCS, MEZD...) corrispondono a una posizione
const SLOT_G = { P: 'P', TS: 'TS', DCS: 'DC', DC: 'DC', DCD: 'DC', TD: 'TD', ES: 'ES', MEZS: 'MEZ', MED: 'MED', CC: 'CC', MEZD: 'MEZ', ED: 'ED', TRQ: 'TRQ', AS: 'AS', PC: 'PC', AD: 'AD', DIF: 'DC', CEN: 'CC', ATT: 'PC' };
// quanto una posizione "insegna" le altre (0-1): la base dell'adattamento
const PG_NEAR = {
  DC: { TS: 0.55, TD: 0.55, MED: 0.6 }, TS: { TD: 0.45, DC: 0.55, ES: 0.7, AS: 0.4 }, TD: { TS: 0.45, DC: 0.55, ED: 0.7, AD: 0.4 },
  MED: { CC: 0.8, DC: 0.55, MEZ: 0.6 }, CC: { MED: 0.8, MEZ: 0.8, TRQ: 0.6 }, MEZ: { CC: 0.8, MED: 0.55, TRQ: 0.6, ES: 0.5, ED: 0.5 },
  TRQ: { CC: 0.6, MEZ: 0.6, PC: 0.55, AS: 0.45, AD: 0.45 }, ES: { ED: 0.55, TS: 0.55, AS: 0.75, MEZ: 0.5 }, ED: { ES: 0.55, TD: 0.55, AD: 0.75, MEZ: 0.5 },
  AS: { AD: 0.6, ES: 0.7, PC: 0.55, TRQ: 0.45 }, AD: { AS: 0.6, ED: 0.7, PC: 0.55, TRQ: 0.45 }, PC: { TRQ: 0.55, AS: 0.5, AD: 0.5 }, P: {} };
function natGroup(ruolo, lato, rr) {
  rr = rr || R;
  if (ruolo === 'P') return 'P';
  if (ruolo === 'D') return lato === 's' ? 'TS' : lato === 'd' ? 'TD' : 'DC';
  if (ruolo === 'A') return lato && lato !== 'c' && rr() < 0.4 ? (lato === 's' ? 'AS' : 'AD') : 'PC';   // la maggior parte degli attaccanti sono punte
  if (lato === 's') return rr() < 0.55 ? 'ES' : 'MEZ';
  if (lato === 'd') return rr() < 0.55 ? 'ED' : 'MEZ';
  const q = rr(); return q < 0.4 ? 'CC' : q < 0.7 ? 'MED' : q < 0.85 ? 'MEZ' : 'TRQ';
}
function hashStr(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
// mappa posizione → valore 1-20 (si crea una volta per giocatore, sempre uguale)
function posMap(x) {
  if (x.pp) return x.pp;
  const rr = lmRng(hashStr((x.db != null ? x.db : x.id != null ? x.id : '') + (x.cognome || '') + (x.nato || '')));
  // chi non ha un lato (le rose generate) ne prende uno: servono terzini e ali veri, non solo centrali
  const lato = x.lato || (x.ruolo === 'P' ? 'c' : (l => l[Math.floor(rr() * l.length)])(x.ruolo === 'C' ? ['s', 'c', 'c', 'd'] : ['s', 'c', 'd']));
  const g = x.posN || natGroup(x.ruolo, lato, rr), m = {};
  Object.keys(PG).forEach(k => {
    if (k === g) m[k] = 18 + Math.floor(rr() * 3);
    else if (k === 'P' || g === 'P') m[k] = 1;
    else { const n = (PG_NEAR[g] || {})[k] || (PG_R[k] === PG_R[g] ? 0.3 : 0.1); m[k] = Math.max(1, Math.min(19, Math.round(n * 18 + (rr() - 0.5) * 8 + (rr() < 0.12 ? 5 : 0)))); }
  });
  // un secondo ruolo "vero" per qualcuno (il terzino che fa anche il centrale, l'esterno che fa l'ala...)
  if (g !== 'P' && rr() < 0.35) { const nb = Object.keys(PG_NEAR[g] || {}); if (nb.length) { const k = nb[Math.floor(rr() * nb.length)]; m[k] = Math.max(m[k], 15 + Math.floor(rr() * 4)); } }
  x.pp = m; return m;
}
function posFit(x, code) { const g = SLOT_G[code] || code; return posMap(x)[g] || 1; }
function fitLab(v) { return v >= 17 ? ['Naturale', 'ok-t'] : v >= 13 ? ['Adatto', 'ok-t'] : v >= 9 ? ['Adattabile', ''] : ['Fuori ruolo', 'bad-t']; }
function fitMul(v) { return 0.78 + 0.22 * clamp(v / 18, 0, 1); }
function bestPos(x) { const m = posMap(x); return Object.keys(m).sort((a, b) => m[b] - m[a])[0]; }
// posizione per le tabelle: la naturale in grassetto più quelle in cui è adatto (es. «TD · TS, DC»)
// ordine di campo: dal portiere all'attacco, in ogni reparto da destra a sinistra
const POS_ORD = ['P', 'TD', 'DC', 'TS', 'MED', 'ED', 'CC', 'MEZ', 'ES', 'TRQ', 'AD', 'PC', 'AS'];
function posK(g) { const i = POS_ORD.indexOf(g); return 100 - (i < 0 ? 50 : i); }   // decrescente = dal portiere in giù
function posLab(x) {
  if (!x) return ''; const b = bestPos(x), o = posList(x, 13).filter(k => k !== b).slice(0, 2);
  return `<span data-k="${posK(b)}" title="${esc(PG[b])}${o.length ? ' · adatto anche: ' + o.map(k => PG[k].toLowerCase()).join(', ') : ''}"><b>${PG_S[b]}</b>${o.length ? ' <span class="mute">' + o.map(k => PG_S[k]).join(', ') + '</span>' : ''}${typeof styTag === 'function' ? '<br>' + styTag(x) : ''}</span>`;
}
function posList(x, min) { const m = posMap(x); return Object.keys(m).filter(k => m[k] >= (min || 13)).sort((a, b) => m[b] - m[a]); }

// il calciatore: la mappa nasce dal ruolo e dal lato scelti e cresce con i minuti giocati in ogni posizione
function myPosMap() {
  const p = S.player;
  const g = p.posN && PG_R[p.posN] === p.ruolo ? p.posN : natGroup(p.ruolo, p.lato || 'c', () => 0.2);   // lato centrale: centrocampista centrale
  if (!p.pp || p.ppK !== p.ruolo + (p.lato || 'c') + (p.posN || '')) {
    const old = p.pp; p.pp = null; const m = posMap({ id: 'me', cognome: p.cognome, ruolo: p.ruolo, lato: p.lato || 'c', posN: g });
    if (old) Object.keys(m).forEach(k => { m[k] = Math.max(m[k], Math.min(17, old[k] || 0)); });
    m[g] = Math.max(m[g], 19); p.pp = m; p.ppK = p.ruolo + (p.lato || 'c') + (p.posN || ''); p.ppG = g;
  }
  return p.pp;
}
function myNat() { myPosMap(); return S.player.ppG || 'CC'; }
// chiamata dopo la partita: giocando in una posizione la impari
function myPosPlayed(code, mins) {
  if (!code) return 1;
  const m = myPosMap(), g = SLOT_G[code] || code, v = m[g] || 1;
  if (mins > 0 && v < 20) m[g] = Math.min(20, Math.round((v + 0.12 * mins / 90 * (v < 9 ? 0.6 : 1)) * 100) / 100);
  return fitMul(v);
}
// il mister ti sposta: te lo dice la prima volta (e ti spiega perché)
function myPosNotice(code, starter) {
  if (!code) return;
  const p = S.player, g = SLOT_G[code] || code, nat = myNat(); if (g === nat) return;
  const seen = p.posSeen || (p.posSeen = {}); if (seen[g]) return; seen[g] = 1;
  const v = myPosMap()[g] || 1, fl = fitLab(v), mod = S.lastLineup && S.lastLineup.fmt ? S.lastLineup.fmt.mod : null, has = mod && FORMS[mod] && FORMS[mod].some(q => (SLOT_G[q.c] || q.c) === nat), why = has ? `da ${PG[nat].toLowerCase()} per ora gioca un compagno, e a te ti voglio in campo lo stesso` : PG_R[g] === PG_R[nat] ? `nel ${mod || 'nostro modulo'} non c'è la casella da ${PG[nat].toLowerCase()}` : 'mi manca un giocatore in quel ruolo';
  addMsg('Mister ' + misterName(), 'Ti sposto: ' + PG[g].toLowerCase(), `${starter ? 'Domenica' : 'Se entri'} giochi da ${PG[g].toLowerCase()}: ${why}. Per te è una posizione "${fl[0].toLowerCase()}" (${Math.round(v)}/20).` +
    (v < 13 ? ' All\'inizio renderai un po\' meno, ma più ci giochi più la impari.' : ' Ti ci vedo bene.') + ' La tua posizione preferita resta quella che hai scelto nella scheda Giocatore.');
}

/* ---------- moduli: caselle e coordinate (x: dalla propria porta 0 a quella avversaria 100; y: da sinistra 0 a destra 100) ---------- */
const F_ROW = { D: 18, DM: 32, M: 42, AM: 58, F: 72, FF: 78 };
function fr(code, x, y) { return { c: code, x, y }; }
const FORMS = {
  '4-4-2': [fr('P', 4, 50), fr('TS', 20, 12), fr('DC', 17, 38), fr('DC', 17, 62), fr('TD', 20, 88), fr('ES', 44, 12), fr('CC', 40, 38), fr('CC', 40, 62), fr('ED', 44, 88), fr('PC', 70, 40), fr('PC', 70, 60)],
  '4-3-3': [fr('P', 4, 50), fr('TS', 20, 12), fr('DC', 17, 38), fr('DC', 17, 62), fr('TD', 20, 88), fr('MEZS', 42, 28), fr('MED', 34, 50), fr('MEZD', 42, 72), fr('AS', 68, 14), fr('PC', 74, 50), fr('AD', 68, 86)],
  '4-2-3-1': [fr('P', 4, 50), fr('TS', 20, 12), fr('DC', 17, 38), fr('DC', 17, 62), fr('TD', 20, 88), fr('MED', 33, 38), fr('MED', 33, 62), fr('ES', 54, 14), fr('TRQ', 56, 50), fr('ED', 54, 86), fr('PC', 74, 50)],
  '4-3-1-2': [fr('P', 4, 50), fr('TS', 20, 12), fr('DC', 17, 38), fr('DC', 17, 62), fr('TD', 20, 88), fr('MEZS', 40, 28), fr('MED', 34, 50), fr('MEZD', 40, 72), fr('TRQ', 56, 50), fr('PC', 72, 38), fr('PC', 72, 62)],
  '4-1-4-1': [fr('P', 4, 50), fr('TS', 20, 12), fr('DC', 17, 38), fr('DC', 17, 62), fr('TD', 20, 88), fr('MED', 30, 50), fr('ES', 46, 12), fr('MEZS', 44, 36), fr('MEZD', 44, 64), fr('ED', 46, 88), fr('PC', 72, 50)],
  '4-4-1-1': [fr('P', 4, 50), fr('TS', 20, 12), fr('DC', 17, 38), fr('DC', 17, 62), fr('TD', 20, 88), fr('ES', 44, 12), fr('CC', 40, 38), fr('CC', 40, 62), fr('ED', 44, 88), fr('TRQ', 60, 50), fr('PC', 74, 50)],
  '4-5-1': [fr('P', 4, 50), fr('TS', 20, 12), fr('DC', 17, 38), fr('DC', 17, 62), fr('TD', 20, 88), fr('ES', 44, 10), fr('MEZS', 42, 32), fr('MED', 36, 50), fr('MEZD', 42, 68), fr('ED', 44, 90), fr('PC', 70, 50)],
  '4-3-2-1': [fr('P', 4, 50), fr('TS', 20, 12), fr('DC', 17, 38), fr('DC', 17, 62), fr('TD', 20, 88), fr('MEZS', 40, 28), fr('MED', 34, 50), fr('MEZD', 40, 72), fr('TRQ', 58, 36), fr('TRQ', 58, 64), fr('PC', 74, 50)],
  '4-2-4': [fr('P', 4, 50), fr('TS', 20, 12), fr('DC', 17, 38), fr('DC', 17, 62), fr('TD', 20, 88), fr('CC', 38, 38), fr('CC', 38, 62), fr('AS', 66, 12), fr('PC', 72, 40), fr('PC', 72, 60), fr('AD', 66, 88)],
  '3-5-2': [fr('P', 4, 50), fr('DCS', 18, 26), fr('DC', 16, 50), fr('DCD', 18, 74), fr('ES', 42, 8), fr('MEZS', 42, 32), fr('MED', 34, 50), fr('MEZD', 42, 68), fr('ED', 42, 92), fr('PC', 70, 40), fr('PC', 70, 60)],
  '3-4-3': [fr('P', 4, 50), fr('DCS', 18, 26), fr('DC', 16, 50), fr('DCD', 18, 74), fr('ES', 42, 8), fr('CC', 38, 38), fr('CC', 38, 62), fr('ED', 42, 92), fr('AS', 66, 18), fr('PC', 74, 50), fr('AD', 66, 82)],
  '3-4-2-1': [fr('P', 4, 50), fr('DCS', 18, 26), fr('DC', 16, 50), fr('DCD', 18, 74), fr('ES', 42, 8), fr('CC', 36, 38), fr('CC', 36, 62), fr('ED', 42, 92), fr('TRQ', 58, 36), fr('TRQ', 58, 64), fr('PC', 74, 50)],
  '3-4-1-2': [fr('P', 4, 50), fr('DCS', 18, 26), fr('DC', 16, 50), fr('DCD', 18, 74), fr('ES', 42, 8), fr('CC', 36, 38), fr('CC', 36, 62), fr('ED', 42, 92), fr('TRQ', 56, 50), fr('PC', 72, 38), fr('PC', 72, 62)],
  '5-3-2': [fr('P', 4, 50), fr('TS', 24, 8), fr('DCS', 16, 30), fr('DC', 14, 50), fr('DCD', 16, 70), fr('TD', 24, 92), fr('MEZS', 40, 30), fr('MED', 34, 50), fr('MEZD', 40, 70), fr('PC', 68, 40), fr('PC', 68, 60)],
  '5-4-1': [fr('P', 4, 50), fr('TS', 22, 8), fr('DCS', 16, 30), fr('DC', 14, 50), fr('DCD', 16, 70), fr('TD', 22, 92), fr('ES', 40, 14), fr('CC', 36, 38), fr('CC', 36, 62), fr('ED', 40, 86), fr('PC', 66, 50)],
  '2-3-5': [fr('P', 4, 50), fr('DC', 22, 36), fr('DC', 22, 64), fr('TS', 40, 10), fr('MED', 36, 50), fr('TD', 40, 90), fr('AS', 70, 10), fr('MEZS', 62, 32), fr('PC', 76, 50), fr('MEZD', 62, 68), fr('AD', 70, 90)],
  '3-2-5': [fr('P', 4, 50), fr('DCS', 20, 28), fr('DC', 18, 50), fr('DCD', 20, 72), fr('MED', 36, 40), fr('MED', 36, 60), fr('AS', 70, 10), fr('TRQ', 62, 34), fr('PC', 76, 50), fr('TRQ', 62, 66), fr('AD', 70, 90)]
};
const FORM_ORD = ['4-4-2', '4-3-3', '4-2-3-1', '4-3-1-2', '4-1-4-1', '4-4-1-1', '4-5-1', '4-3-2-1', '4-2-4', '3-5-2', '3-4-3', '3-4-2-1', '3-4-1-2', '5-3-2', '5-4-1', '2-3-5', '3-2-5'];
// la stessa casella i ha un codice in possesso e uno in non possesso: si abbinano per reparto e lato
function formPair(att, def) {
  const A = FORMS[att], D = FORMS[def], used = new Set(), map = [];
  A.forEach((s, i) => {
    let best = -1, bd = 1e9;
    D.forEach((d, j) => { if (used.has(j)) return; const dist = Math.abs(d.y - s.y) * 1.2 + Math.abs(d.x - s.x) * 0.7 + (s.c === 'P' ? 0 : d.c === 'P' ? 1e6 : 0); if (dist < bd) { bd = dist; best = j; } });
    used.add(best); map.push(best);
  });
  return map;   // map[i] = casella di D che occupa chi è nella casella i di A
}
function tacOf(t) {
  if (!t.tac) { const m = FORMS[t.mod] ? t.mod : '4-4-2'; t.tac = { att: m, def: m, pa: null, pd: null, bench: null, sp: {}, fam: {}, ment: 'eq' }; }
  return t.tac;
}
function tacSlots(t) {
  const tc = tacOf(t), A = FORMS[tc.att], D = FORMS[tc.def], pair = formPair(tc.att, tc.def);
  return A.map((s, i) => { const d = D[pair[i]], pa = tc.pa && tc.pa[i], pd = tc.pd && tc.pd[i];
    return { i, ca: s.c, cd: d.c, ax: pa ? pa.x : s.x, ay: pa ? pa.y : s.y, dx: pd ? pd.x : d.x, dy: pd ? pd.y : d.y, r: PG_R[SLOT_G[s.c]] }; });
}
// adattamento di un giocatore a una casella: conta di più la posizione in possesso
function slotFit(x, sl) { return posFit(x, sl.ca) * 0.55 + posFit(x, sl.cd) * 0.45; }
function famKey(t) { const tc = tacOf(t); return tc.att + '|' + tc.def; }
function famOf(t) { const tc = tacOf(t); return tc.fam[famKey(t)] != null ? tc.fam[famKey(t)] : 35; }

/* ---------- formazione dell'allenatore (calcio a 11) ---------- */
function tacXI(t, auto) {
  const sl = tacSlots(t), fit = t.roster.filter(x => x.inj === 0 && !(x.sq > 0) && !(typeof resting === 'function' && resting(x))), used = new Set(), xi = new Array(sl.length).fill(null);   // chi è a riposo non gioca
  const auto1 = new Set();
  if (!auto && t.xi) t.xi.forEach((id, i) => { if (i >= sl.length || id == null) return; const x = fit.find(z => z.id === id); if (x && !used.has(x)) { xi[i] = x; used.add(x); } });
  // i posti liberi: il migliore per quella casella (livello × adattamento)
  sl.map(s => s).sort((a, b) => (a.ca === 'P' ? -1 : 0) - (b.ca === 'P' ? -1 : 0)).forEach(s => {
    if (xi[s.i]) return;
    let best = null, bv = -1; fit.forEach(x => { if (used.has(x)) return; const v = (typeof condOvr === 'function' ? condOvr(x) : x.ovr) * fitMul(slotFit(x, s)); if (v > bv) { bv = v; best = x; } });
    if (best) { xi[s.i] = best; used.add(best); auto1.add(s.i); }
  });
  // V.0.42.0: nella tua prima squadra le caselle scelte in automatico rispettano la regola degli under (le tue scelte a mano no: lì decidi tu)
  const co = S.coach;
  if (co && t === co.team && co.job && co.job.team === 'S' && typeof undNeed === 'function') {
    const cl = club(co.job.clubId), need = cl ? undNeed(cl.tier) : 0, lim = need ? undRule(cl.tier)[1] : 0;
    let have = xi.filter(x => x && x.eta < lim).length;
    while (have < need) {
      let bestSw = null, loss = Infinity;
      sl.forEach(s => { const x = xi[s.i]; if (!x || !auto1.has(s.i) || x.eta < lim || s.ca === 'P') return;
        fit.forEach(u => { if (used.has(u) || !(u.eta < lim)) return; const d = (x.ovr * fitMul(slotFit(x, s))) - (u.ovr * fitMul(slotFit(u, s))); if (d < loss) { loss = d; bestSw = [s.i, u]; } }); });
      if (!bestSw) break; used.delete(xi[bestSw[0]]); xi[bestSw[0]] = bestSw[1]; used.add(bestSw[1]); have++;
    }
  }
  return xi;
}
function tacBench(t, xi) {
  const tc = tacOf(t), inXI = new Set(xi.filter(Boolean).map(x => x.id)), fit = t.roster.filter(x => x.inj === 0 && !inXI.has(x.id) && !(typeof resting === 'function' && resting(x)));
  let b = (tc.bench || []).map(id => fit.find(x => x.id === id)).filter(Boolean);
  if (!tc.bench) b = fit.slice().sort((a, b2) => b2.ovr - a.ovr);
  return b.slice(0, 9);
}
function tacStrength(t, xi) {
  const sl = tacSlots(t); let s = 0, n = 0;
  const lv = x => typeof condOvr === 'function' ? condOvr(x) : x.ovr;   // stanchezza e stress pesano
  sl.forEach((q, i) => { const x = xi[i]; if (!x) return; s += lv(x) * fitMul(slotFit(x, q)); n++; });
  if (!xi[0] || posFit(xi[0], 'P') < 9) s *= 0.85;                    // senza un portiere vero!
  const prep = t.prep && t.prep.w === S.week ? t.prep.b : 0;   // relazione dell'osservatore sull'avversario
  const chem = typeof chemBonus === 'function' ? chemBonus(t, xi) : 0;   // affiatamento tra compagni vicini
  const eff = typeof effBonus === 'function' ? effBonus(t, xi) : 0;   // V.0.33.0: adesione dei giocatori e settimana tipo
  return n ? s / 11 + (famOf(t) - 50) / 25 + spBonus(t, xi) + prep + chem + eff : 0;
}
// calci piazzati: chi li batte conta (un po')
function spBonus(t, xi) {
  const sp = tacOf(t).sp || {}, at = x => x ? cmAt(x) : null, by = id => xi.find(x => x && x.id === id);
  const rig = at(by(sp.rig)), pun = at(by(sp.pun)), ang = at(by(sp.ang));
  let b = 0; if (rig) b += (rig.tir + rig.det - 20) / 60; if (pun) b += (pun.tir + pun.tec - 20) / 70; if (ang) b += (ang.pas + ang.tec - 20) / 80;
  const fp = typeof weekFocus === 'function' ? Math.min(2, weekFocus().pal || 0) : 0;   /* V.0.33.0: palle inattive in settimana */
  return clamp(b * (1 + fp * 0.25), -0.4, 0.7);
}
// attributi dei giocatori della rosa dell'allenatore (stabili, seguono il livello)
function cmAt(x) {
  if (!x.at) { const a = makeAttrs(x.ovr, x.ruolo); for (const k in a) a[k] = Math.round(a[k]); x.at = a; x.atO = x.ovr; }
  else if (x.atO != null && Math.abs(x.ovr - x.atO) >= 0.5) { const f = x.ovr / Math.max(1, x.atO); for (const k in x.at) x.at[k] = Math.round(clamp(x.at[k] * f, 1, 20)); x.atO = x.ovr; }
  return x.at;
}

/* ---------- indici della rosa ---------- */
const STYLE_W = { tat: { pos: 2, dec: 2, mar: 1, pas: 1 }, tec: { tec: 2, pas: 2, dri: 1, dec: 1 }, fis: { vel: 2, res: 2, for: 1, con: 1 } };
function idxOf(x, t, str) {
  const at = cmAt(x), sty = coachStyleOf(), w = STYLE_W[sty] || STYLE_W.tat;
  const sys = Object.entries(w).reduce((a, [k, v]) => a + (at[k] || 10) * v, 0) / Object.values(w).reduce((a, b) => a + b, 0);
  const vt = x.vt || [], form = vt.length ? vt.reduce((a, b) => a + b, 0) / vt.length : null;
  const aff = clamp(20 + (x.wk || 0) * 1.6 + (t.intesa - 50) / 2 + (x.sp || 0), 0, 100);
  const g = bestPos(x), peers = t.roster.filter(z => bestPos(z) === g).sort((a, b) => b.ovr - a.ovr), rk = peers.indexOf(x) + 1;
  return { cap: x.ovr, stars: clamp(2.5 + (x.ovr - str) / 2, 0.5, 5), form, aff: Math.round(aff), sys: Math.round(sys * 5), g, rk, of: peers.length };
}
function idxTxt(i) { return `${i.rk}° su ${i.of} ${PG_S[i.g]}`; }
// voti dei titolari dopo ogni partita (per l'andamento)
function tacRate(xi, gf, ga, LM) {
  xi.forEach((x, i) => {
    if (!x) return;
    let v = 6.1 + (gf - ga) * 0.25 + gauss() * 0.55;
    if (LM) { const myS = LM.mySide; LM.M.ev.forEach(e => { if (e.t === 'gol' && e.s === myS) { const o = slotAt(LM.T[myS][e.p], e.k); if (o.id === x.id) v += 0.9; const a = e.as != null && slotAt(LM.T[myS][e.as], e.k); if (a && a.id === x.id) v += 0.4; } }); }
    if (x.ruolo === 'P') v += ga === 0 ? 0.6 : -ga * 0.2;
    const vv = Math.round(clamp(v, 4.5, 9.5) * 2) / 2;
    x.vt = (x.vt || []).concat(vv).slice(-5); x.vtW = S.season * 60 + S.week;
    if (x.vsS !== S.season) { x.vsS = S.season; x.vs = 0; x.vn = 0; }   // media voto della stagione
    x.vs += vv; x.vn++;
  });
}
// ogni settimana: affiatamento (settimane in rosa) e intesa con il sistema di gioco
function tacWeek() {
  const co = S.coach, t = co && co.team; if (!t || !co.job || co.job.role !== 'capo') return;
  t.roster.forEach(x => { x.wk = (x.wk || 0) + 1; });
  if (jobFormat().n !== 11) return;
  const tc = tacOf(t), k = famKey(t), a = co.attrs || {};
  tc.fam[k] = clamp((tc.fam[k] != null ? tc.fam[k] : 35) + 3 + ((a.tat || 10) - 10) / 4, 0, 100);
  Object.keys(tc.fam).forEach(z => { if (z !== k) tc.fam[z] = Math.max(20, tc.fam[z] - 0.5); });
}

/* ---------- amichevoli (allenatore e dirigente) ---------- */
function amCid() { if (S.mode === 'coach') { const j = S.coach.job; return j && j.team === 'S' && j.role === 'capo' ? j.clubId : null; } if (S.mode === 'exec') { const j = S.exec.job; return j && (j.role === 'pres' || j.role === 'ds' || j.role === 'dt') ? j.clubId : null; } return null; }
function amBusy(cid, w) {
  const c = club(cid), comp = compOfClub(cid);
  if (comp && (comp.weeks.includes(w) || comp.weeks.includes(w - 0.5))) return true;
  if (S.cups && S.cups.list) { if (S.cups.list.some(cu => cu.sched && cu.sched.some(r => r.w.includes(w)) && (cu.alive.includes(cid) || cu.sched.some(r => r.enter && r.enter.includes(cid))))) return true; }
  if (S.cups && S.cups.euro) if (S.cups.euro.some(e => e.teams.includes(cid) && (e.lw.includes(w) || e.ko.some(k => k.includes(w))))) return true;
  return false;
}
// settimane libere per un'amichevole: precampionato (luglio-agosto), settimane senza partite (soste)
function amFree(cid) { const out = []; for (let w = S.week + 1; w <= S.week + 26; w++) { const ww = ((w - 1) % 52) + 1; if (ww === END_WEEK) continue; if (ww > END_WEEK + 3 || !amBusy(cid, ww)) out.push(ww); } return out.slice(0, 6); }
function amOpps(cid) {
  const c = club(cid), pool = S.clubs.filter(x => x.id !== cid);
  const near = shuffle(itc().filter(x => x.id !== cid && Math.abs(x.tier - c.tier) <= 1 && cityDist(x, c) < 15)).slice(0, 3);
  const big = itc().filter(x => x.tier < c.tier || (x.tier === c.tier && x.str > c.str + 3)).sort((a, b) => b.str - a.str).slice(0, 12);
  const small = shuffle(itc().filter(x => x.tier >= c.tier + 2 && cityDist(x, c) < 10)).slice(0, 2);
  const abroad = TIERS[c.tier].pro ? shuffle(pool.filter(x => x.nat && Math.abs(x.str - c.str) < 8)).slice(0, 3) : [];
  return [...new Set([...shuffle(big).slice(0, 3), ...near, ...small, ...abroad])];
}
function amList() { const m = S.am || (S.am = []); return m; }
function amBook(opp, w, home) {
  const cid = amCid(); if (cid == null) return 'Solo da primo allenatore, DS o presidente';
  if (amList().some(a => a.w === w && a.s === (w >= S.week ? S.season : S.season + 1))) return 'C\'è già un\'amichevole quella settimana';
  if (amList().filter(a => !a.done).length >= 6) return 'Hai già 6 amichevoli in programma';
  const o = club(opp), big = o.str > club(cid).str + 4;
  // le squadre più forti accettano solo se c'è un motivo (prestigio, incasso, un torneo estivo)
  if (big && R() < 0.35) return `${o.name} declina: hanno già il calendario pieno.`;
  const s = w > S.week ? S.season : S.season + 1;
  amList().push({ id: 'am' + (++S.npcId), cid, opp, w, s, home: !!home, done: false });
  return `Amichevole fissata: ${home ? club(cid).name + ' – ' + o.name : o.name + ' – ' + club(cid).name}, settimana ${w}.`;
}
function amWeek() {
  const L = amList(); if (!L.length) return;
  const cid = amCid();
  L.filter(a => !a.done && a.w === S.week && a.s === S.season).forEach(a => {
    a.done = true;
    if (cid == null || a.cid !== cid) return;
    const c = club(cid), o = club(a.opp), h = a.home ? cid : a.opp, aw = a.home ? a.opp : cid;
    const sh = (h === cid && S.mode === 'coach' ? coachTeamStr() : club(h).str), sa = (aw === cid && S.mode === 'coach' ? coachTeamStr() : club(aw).str);
    const M = liveMatch(sh - (h === cid ? 0 : 1), sa);   // in amichevole si gira molto: risultato meno legato alla forza
    const gf = a.home ? M.gh : M.ga, gs = a.home ? M.ga : M.gh, lines = [];
    a.res = [M.gh, M.ga];
    if (S.mode === 'coach') {
      const t = S.coach.team; t.forma = clamp(t.forma + 4, 30, 100); t.intesa = clamp(t.intesa + 3, 0, 100); t.morale = clamp(t.morale + (gf > gs ? 3 : gf < gs ? -2 : 0), 10, 100);
      const tc = tacOf(t), k = famKey(t); tc.fam[k] = clamp((tc.fam[k] || 35) + 4, 0, 100);
      if (R() < 0.12) { const x = pick(t.roster.filter(z => !z.inj)); if (x) { x.inj = rint(1, 3); lines.push(`Si è fatto male ${x.cognome}: ${x.inj} settimane.`); } }
      lines.push('Più forma, più intesa e più confidenza con il sistema di gioco.');
    }
    if (S.mode === 'exec') {
      const inc = a.home ? Math.round((TIERS[c.tier].pro ? 4000 : 400) * (1 + o.str / 60) * rnd(0.7, 1.3)) : -Math.round((TIERS[c.tier].pro ? 1500 : 200) * rnd(0.8, 1.2));
      if (typeof presCid === 'function' && presCid() === cid) presBook(inc > 0 ? 'bi' : 'ge', inc);
      lines.push(inc > 0 ? `Incasso: ${eur(inc)}.` : `Trasferta: ${eur(-inc)} di spese.`);
    }
    if (typeof lmMake === 'function') { const LM = lmMake({ M, mine: cid, opp: a.opp, home: a.home, comp: 'Amichevole', compId: null, rec: null }); LM.coach = false; LM.psDone = 1; LM.ami = 1; lmPush(LM); }
    addMsg('Segreteria — ' + c.name, 'Amichevole: ' + club(h).name + ' – ' + club(aw).name + ' ' + M.gh + '-' + M.ga, `Amichevole ${a.home ? 'in casa' : 'in trasferta'} contro ${o.name} (${lgName(o)}): finisce ${M.gh}-${M.ga}. ${lines.join(' ')} La rivedi nella pagina Partita.`);
  });
  S.am = L.filter(a => !a.done || a.s === S.season && S.week - a.w < 6);
}
function amHTML() {
  const cid = amCid(); if (cid == null) return '';
  const free = amFree(cid), opps = amOpps(cid), L = amList().filter(a => a.cid === cid);
  const rows = L.map(a => `<tr><td>sett. ${a.w}</td><td>${a.home ? '<b>' + esc(club(cid).name) + '</b> – ' + esc(club(a.opp).name) : esc(club(a.opp).name) + ' – <b>' + esc(club(cid).name) + '</b>'}</td><td class="n">${a.res ? a.res.join('-') : '<span class="mute">in programma</span>'}</td></tr>`).join('');
  return `<div class="card"><h3>Amichevoli</h3>
    <p class="mute" style="font-size:.85rem;margin-top:0">In precampionato e nelle settimane senza partite. Servono a fare minuti, forma e intesa (e, in casa, incasso). Le squadre molto più forti possono dire di no.</p>
    ${free.length ? `<div class="row" style="gap:6px;flex-wrap:wrap"><select id="amW" style="width:auto">${free.map(w => `<option value="${w}">settimana ${w} · ${shortDate(w)}</option>`).join('')}</select>
      <select id="amO" style="width:auto">${opps.map(x => `<option value="${x.id}">${esc(x.name)} (${esc(lgName(x))})</option>`).join('')}</select>
      <select id="amH" style="width:auto"><option value="1">in casa</option><option value="0">in trasferta</option></select><button class="pri" id="amB">Organizza</button></div>` : '<p class="mute">Nessuna settimana libera nei prossimi sei mesi: le amichevoli si giocano in precampionato e nelle settimane senza partite (soste).</p>'}
    ${rows ? `<table style="margin-top:8px">${rows}</table>` : ''}</div>`;
}
function amBind() { if ($('#amB')) $('#amB').onclick = () => { toast(amBook(+$('#amO').value, +$('#amW').value, $('#amH').value === '1')); saveLocal(); render(); }; }

/* ---------- interfaccia dell'allenatore: Squadra (la rosa) e Tattica ---------- */
function tacNums(t) { if (!t.roster.every(x => x.num)) { const n = shirtNumbers(t.roster.map(x => ({ id: x.id, r: x.ruolo }))); t.roster.forEach(x => { if (!x.num) x.num = n[x.id]; }); } }
const AT_S = { tec: 'Tec', pas: 'Pas', tir: 'Tir', dri: 'Dri', mar: 'Mar', con: 'Con', pos: 'Pos', dec: 'Dec', det: 'Det', vel: 'Vel', res: 'Res', for: 'For', rif: 'Rif', pre: 'Pre' };
function rosterView() {
  const co = S.coach, j = co.job, t = co.team;
  if (!j || !t) return `<div class="card"><h2>Nessuna squadra</h2><p class="mute">Trova una panchina in <b>Lavoro</b>.</p></div>`;
  const comp = jobComp(), str = teamStr(comp, j.clubId), xi = availableXI(false), inXI = new Set(xi.map(x => x.id)), f = jobFormat(), capo = j.role === 'capo';
  const bench = f.n === 11 ? new Set(tacBench(t, tacXI(t, false)).map(x => x.id)) : new Set();
  tacNums(t);
  const ros = t.roster.slice().sort((a, b) => 'PDCA'.indexOf(a.ruolo) - 'PDCA'.indexOf(b.ruolo) || b.ovr - a.ovr);
  const col = v => v >= 15 ? 'ok-t' : v >= 10 ? '' : v >= 6 ? 'mute' : 'bad-t';
  const rows = ros.map(x => {
    const i = idxOf(x, t, str), at = cmAt(x), pl = posList(x, 13);
    const st = inXI.has(x.id) ? '<span class="pill" style="background:var(--ok);color:#000">titolare</span>' : bench.has(x.id) ? '<span class="pill">panchina</span>' : '';
    return `<tr>${capo && typeof numCell === 'function' ? numCell(x) : `<td class="n">${x.num}</td>`}<td><a class="lnk" data-lr="${x.id}">${esc(x.nome[0])}. ${esc(x.cognome)}</a> ${typeof natTag === 'function' ? natTag(x) : ''} ${st}${x.inj ? ` <span class="bad-t">✚${x.inj}</span>` : ''}${x.nuovo === S.season ? ' <span class="pill">nuovo</span>' : ''}</td><td class="n">${x.eta}</td>
      <td data-k="${posK(i.g)}" title="${pl.map(k => PG[k] + ' ' + Math.round(posMap(x)[k])).join(', ')}"><b>${PG_S[i.g]}</b>${pl.length > 1 ? ' <span class="mute">' + pl.slice(1, 3).map(k => PG_S[k]).join(' ') + '</span>' : ''}${typeof styTag === 'function' ? '<br>' + styTag(x) : ''}</td>
      <td class="n" data-v="${x.ovr}">${starStr(i.stars)}</td><td style="white-space:nowrap">${(x.vt || []).map(v => `<span class="vchip ${v >= 7 ? 'ok' : v < 6 ? 'ko' : ''}">${v}</span>`).join('') || '<span class="mute">—</span>'}</td><td class="n" data-k="${x.vsS === S.season && x.vn ? (x.vs / x.vn).toFixed(2) : 0}">${x.vsS === S.season && x.vn ? '<b>' + (x.vs / x.vn).toFixed(2) + '</b> <span class="mute">(' + x.vn + ')</span>' : '—'}</td><td class="n">${i.aff}</td><td class="n">${i.sys}</td><td class="n" data-v="${i.rk}">${idxTxt(i)}</td>
      <td class="n">${x.pres}</td><td class="n">${x.gol}</td>${typeof condCells === 'function' ? condCells(x) + '<td>' + restSel(x) + '</td><td>' + (typeof indSel === 'function' ? indSel(x) : '') + '</td>' : '<td></td><td></td><td></td>'}
      ${Object.keys(AT_S).filter(k => (k !== 'rif' && k !== 'pre') || x.ruolo === 'P').length && Object.keys(AT_S).map(k => `<td class="n ${col(at[k])}">${(k === 'rif' || k === 'pre') && x.ruolo !== 'P' ? '' : Math.round(at[k])}</td>`).join('')}</tr>`;
  }).join('');
  return `<div class="grid" style="grid-template-columns:minmax(0,1fr)"><div class="card"><h3>Rosa · ${esc(teamLabel(j.clubId, j.team))}</h3>
    <p class="mute" style="font-size:.85rem;margin-top:0">Capacità: livello rispetto alla squadra. Ultime 5: le ultime pagelle. Media: media voto della stagione (tra parentesi le partite con voto). Affiatamento: da quanto è con voi e quanto è unito il gruppo (0-100). Sistema: quanto è adatto al tuo modo di allenare (${esc(STILI[coachStyleOf()] || '')}). Confronto: posto nella gerarchia della sua posizione. Cond.: condizione fisica (cala giocando e con i carichi, torna con il riposo). Stress: sale con partite di fila, sconfitte e critiche. Tocca un'intestazione per ordinare, un nome per la scheda completa. Formazione, panchina e calci piazzati sono in <b>Tattica</b>.</p>
    <div style="overflow-x:auto"><table><tr><th class="n">N°</th><th>Giocatore</th><th class="n">Età</th><th>Posizioni</th><th class="n">Capacità</th><th title="Le ultime 5 pagelle (la più recente a destra)">Ultime 5</th><th class="n" title="Media voto della stagione">Media</th><th class="n">Affiat.</th><th class="n">Sistema</th><th class="n">Confronto</th><th class="n">Pres</th><th class="n">Gol</th><th class="n" title="Condizione fisica: 100% = fresco">Cond.</th><th title="Stress">Stress</th><th title="Mettilo a riposo">Riposo</th><th title="Allenamento individuale">Individuale</th>
    ${Object.values(AT_S).map(n => `<th class="n">${n}</th>`).join('')}</tr>${rows}</table></div></div>
    ${f.n !== 11 ? '' : ''}</div>`;
}
function posGridHTML(x) {
  const m = posMap(x), cell = (k, l, tp) => { const v = Math.round(m[k]), fl = fitLab(v); return `<div class="pgc" style="left:${l}%;top:${tp}%" title="${PG[k]}: ${fl[0]} (${v}/20)"><b class="${fl[1]}">${PG_S[k]}</b><span>${v}</span></div>`; };
  return `<h3 style="margin-top:14px">Posizioni</h3><div class="pgrid">${cell('PC', 50, 6)}${cell('AS', 15, 10)}${cell('AD', 85, 10)}${cell('TRQ', 50, 26)}${cell('ES', 12, 36)}${cell('MEZ', 32, 40)}${cell('CC', 50, 44)}${cell('ED', 88, 36)}${cell('MED', 50, 60)}${cell('TS', 12, 70)}${cell('DC', 50, 76)}${cell('TD', 88, 70)}${cell('P', 50, 92)}</div>
    <p class="mute" style="font-size:.8rem">17-20 naturale · 13-16 adatto · 9-12 adattabile · sotto 9 fuori ruolo. Si impara giocandoci.</p>`;
}
// la pagina Tattica: due disposizioni, campo con i giocatori da toccare e trascinare, titolari, panchina, riserve, calci piazzati
const TACV = { ph: 'att', sel: null };
function tacticView() {
  const co = S.coach, j = co.job, t = co.team;
  if (!j || !t) return `<div class="card"><h2>Nessuna squadra</h2></div>`;
  const f = jobFormat(), capo = j.role === 'capo';
  if (f.n !== 11) return CVIEWS.squadraOld ? CVIEWS.squadraOld() : '<div class="card"><p class="mute">Nel calcio a 5, 7 e 9 la formazione si sceglie in Squadra.</p></div>';
  const tc = tacOf(t), sl = tacSlots(t), xi = tacXI(t, false), bench = tacBench(t, xi), comp = jobComp(), str = teamStr(comp, j.clubId);
  tacNums(t);
  const inXI = new Set(xi.filter(Boolean).map(x => x.id)), inB = new Set(bench.map(x => x.id));
  const res = t.roster.filter(x => !inXI.has(x.id) && !inB.has(x.id)).sort((a, b) => 'PDCA'.indexOf(a.ruolo) - 'PDCA'.indexOf(b.ruolo) || b.ovr - a.ovr);
  const selS = TACV.sel != null ? sl[TACV.sel] : null, ph = TACV.ph;
  const K = clubKits(club(j.clubId)).home, GK = clubKits(club(j.clubId)).gk1;
  const dot = (s, x) => { const fv = x ? slotFit(x, s) : 0, fl = fitLab(fv), px = ph === 'att' ? s.ax : s.dx, py = ph === 'att' ? s.ay : s.dy, code = ph === 'att' ? s.ca : s.cd, kk = s.ca === 'P' ? GK : K;
    return `<div class="tdot ${TACV.sel === s.i ? 'sel' : ''}" data-ts="${s.i}" style="left:${py}%;top:${100 - px}%"><b style="background:${kk.b};color:${lum(kk.b) > 0.55 ? '#111' : '#fff'};border-color:${fv >= 17 ? '#4ade80' : fv >= 13 ? '#a3e635' : fv >= 9 ? '#facc15' : '#f87171'}">${x ? x.num : '?'}</b><span>${x ? esc(x.cognome) : 'vuoto'}</span><i>${esc(code)}${x ? ' · ' + fl[0].toLowerCase() : ''}</i></div>`; };
  const fitCell = x => { if (!selS) return ''; const v = slotFit(x, selS), fl = fitLab(v); return `<td class="${fl[1]}" style="white-space:nowrap">${fl[0]} ${Math.round(v)}</td>`; };
  const row = (x, kind, k) => { const i = idxOf(x, t, str);
    return `<tr class="${selS ? 'pickable' : ''}" data-tp="${x.id}"><td class="n">${x.num}</td><td><b>${esc(x.cognome)}</b> ${typeof condBar === 'function' ? condBar(x) : ''} <span class="mute">${PG_S[i.g]}</span>${typeof styleOf === 'function' && styleOf(x) ? ' <i class="mute" style="font-size:.75rem">' + esc(styleOf(x).n) + '</i>' : ''}${x.inj ? ' <span class="bad-t">✚' + x.inj + '</span>' : ''}</td><td>${starStr(i.stars)}</td><td class="n">${i.form != null ? i.form.toFixed(1) : '—'}</td>${fitCell(x)}
      <td class="n" style="white-space:nowrap">${kind === 'b' ? `<button data-bu="${x.id}" title="Su">↑</button><button data-bd="${x.id}" title="Giù">↓</button><button data-bx="${x.id}" title="Togli dalla panchina">✕</button>` : kind === 'r' && !x.inj ? `<button data-ba="${x.id}">→ panchina</button>` : ''}</td></tr>`; };
  const xiRows = sl.map((s, i) => { const x = xi[i]; if (!x) return ''; const v = slotFit(x, s), fl = fitLab(v);
    return `<tr class="${TACV.sel === i ? 'me' : ''}" data-ts="${i}" style="cursor:pointer"><td class="mute">${s.ca}${s.cd !== s.ca ? '/' + s.cd : ''}</td><td class="n">${x.num}</td><td><b>${esc(x.cognome)}</b> ${typeof condBar === 'function' ? condBar(x) : ''}${typeof strOf === 'function' && strOf(x) >= 75 ? ' <span class="bad-t" title="Sotto pressione">⚡</span>' : ''}</td><td class="${fl[1]}">${fl[0]} ${Math.round(v)}</td><td>${starStr(idxOf(x, t, str).stars)}</td></tr>`; }).join('');
  const sp = tc.sp || (tc.sp = {}), xl = xi.filter(Boolean), best = (k) => xl.slice().sort((a, b) => k(cmAt(b), b) - k(cmAt(a), a))[0];
  const capK = (a, x) => x.eta + (x.wk || 0) / 10 + a.det, capA = best(capK);
  const auto = { cap: capA, vic: xl.filter(x => x !== (xl.find(z => z.id === sp.cap) || capA)).sort((a, b) => capK(cmAt(b), b) - capK(cmAt(a), a))[0], rig: best(a => a.tir + a.det), pun: best(a => a.tir + a.tec), ang: best(a => a.pas + a.tec) };
  const spSel = (k, n) => `<span>${n}</span><span><select data-sp="${k}" style="width:auto"><option value="">automatico (${esc((auto[k] || {}).cognome || '—')})</option>${xl.map(x => `<option value="${x.id}" ${sp[k] === x.id ? 'selected' : ''}>${esc(x.cognome)}</option>`).join('')}</select></span>`;
  const fam = famOf(t);
  return `<div class="grid tac-grid">
   <div class="card"><div class="row" style="gap:8px;flex-wrap:wrap;justify-content:space-between">
     <div class="row" style="gap:6px"><button class="${ph === 'att' ? 'pri' : ''}" data-ph="att">In possesso</button><button class="${ph === 'def' ? 'pri' : ''}" data-ph="def">Non possesso</button></div>
     <div class="row" style="gap:6px"><select id="tAtt" style="width:auto" title="Disposizione in possesso" ${capo ? '' : 'disabled'}>${FORM_ORD.map(m => `<option ${tc.att === m ? 'selected' : ''}>${m}</option>`).join('')}</select>
     <select id="tDef" style="width:auto" title="Disposizione in non possesso" ${capo ? '' : 'disabled'}>${FORM_ORD.map(m => `<option ${tc.def === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div></div>
     <p class="mute" style="font-size:.82rem;margin:8px 0">${ph === 'att' ? 'Quando avete palla' : 'Quando la palla ce l\'hanno loro'}: ${esc(ph === 'att' ? tc.att : tc.def)}. ${capo ? 'Tocca un giocatore in campo e poi un altro titolare per scambiarli, o uno in elenco per cambiarlo; trascinalo per spostarne la posizione.' : 'La formazione la decide il mister ' + esc(j.npc) + '.'}</p>
     <div class="tpitch" id="tPitch"><div class="pl half"></div><div class="pl circle"></div><div class="pl box b1"></div><div class="pl box b2"></div>${sl.map((s, i) => dot(s, xi[i])).join('')}</div>
     <div class="kv" style="margin-top:10px"><span>Intesa con il sistema</span><span>${confBar(fam)} <span class="mute" style="font-size:.8rem">cresce allenandosi e giocando con le stesse disposizioni; cambiarle la fa ripartire</span></span></div>
     ${capo ? `<div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><button id="tAuto">Formazione automatica</button><button id="tReset">Posizioni del modulo (${ph === 'att' ? 'possesso' : 'non possesso'})</button></div>` : ''}</div>
   <div class="card"><h3>Titolari</h3><table>${xiRows}</table>
     ${selS ? `<p class="mute" style="font-size:.82rem">Posto selezionato: <b>${PG[SLOT_G[selS.ca]]}</b>${selS.cd !== selS.ca ? ' (in non possesso ' + PG[SLOT_G[selS.cd]].toLowerCase() + ')' : ''}. Tocca un altro titolare (in campo o in elenco) per scambiarli, oppure uno dalla panchina o dalle riserve per metterlo lì.</p>` : ''}
     <h3 style="margin-top:12px">Panchina <span class="mute" style="font-size:.8rem">(${bench.length}/9, in ordine: i primi entrano per primi)</span></h3><table>${bench.map(x => row(x, 'b')).join('') || '<tr><td class="mute">vuota</td></tr>'}</table>
     <h3 style="margin-top:12px">Riserve e indisponibili</h3><table>${res.map(x => row(x, 'r')).join('') || '<tr><td class="mute">nessuno</td></tr>'}</table></div>
   <div class="card"><h3>Calci piazzati e fascia</h3><div class="kv">${spSel('cap', 'Capitano')}${spSel('vic', 'Vice capitano')}${spSel('rig', 'Rigori')}${spSel('pun', 'Punizioni')}${spSel('ang', 'Calci d\'angolo')}</div>
     <p class="mute" style="font-size:.82rem">Un buon rigorista e un buon tiratore di punizioni valgono qualche gol a stagione.</p></div>
   ${typeof effHTML === 'function' ? effHTML(t) : ''}
   ${typeof chemHTML === 'function' ? chemHTML(t) : ''}
   ${typeof amHTML === 'function' ? amHTML() : ''}</div>`;
}
function tacBind() {
  const t = S.coach && S.coach.team; if (!t) return;
  const capo = S.coach.job && S.coach.job.role === 'capo', tc = tacOf(t);
  const save = () => { saveLocal(); render(); };
  document.querySelectorAll('[data-ph]').forEach(b => b.onclick = () => { TACV.ph = b.dataset.ph; render(); });
  amBind();
  if (!capo) return;
  const setXI = arr => { t.xi = arr; t.xs = 1; };
  const curXI = () => tacXI(t, false).map(x => x ? x.id : null);
  if ($('#tAtt')) $('#tAtt').onchange = e => { const keep = curXI(); tc.att = e.target.value; tc.pa = null; setXI(keep); save(); };
  if ($('#tDef')) $('#tDef').onchange = e => { tc.def = e.target.value; tc.pd = null; save(); };
  if ($('#tAuto')) $('#tAuto').onclick = () => { t.xi = null; tc.bench = null; TACV.sel = null; toast('Formazione automatica'); save(); };
  if ($('#tReset')) $('#tReset').onclick = () => { if (TACV.ph === 'att') tc.pa = null; else tc.pd = null; save(); };
  document.querySelectorAll('[data-sp]').forEach(s => s.onchange = () => { tc.sp[s.dataset.sp] = s.value || null; saveLocal(); });
  // panchina
  const benchIds = () => tacBench(t, tacXI(t, false)).map(x => x.id);
  document.querySelectorAll('[data-ba]').forEach(b => b.onclick = e => { e.stopPropagation(); const l = benchIds(); if (l.length >= 9) { toast('Panchina piena: togline uno'); return; } l.push(b.dataset.ba); tc.bench = l; save(); });
  document.querySelectorAll('[data-bx]').forEach(b => b.onclick = e => { e.stopPropagation(); tc.bench = benchIds().filter(id => id !== b.dataset.bx); save(); });
  document.querySelectorAll('[data-bu],[data-bd]').forEach(b => b.onclick = e => { e.stopPropagation(); const l = benchIds(), id = b.dataset.bu || b.dataset.bd, i = l.indexOf(id), j = i + (b.dataset.bu ? -1 : 1); if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; tc.bench = l; save(); });
  // scegliere un posto e poi un giocatore
  // due titolari: tocchi il primo e poi il secondo e si scambiano il posto
  const pickSlot = i => { if (TACV.sel != null && TACV.sel !== i) { const cur = curXI(), a = cur[TACV.sel]; cur[TACV.sel] = cur[i]; cur[i] = a; setXI(cur); TACV.sel = null; toast('Scambiati di posto'); save(); return; } TACV.sel = TACV.sel === i ? null : i; render(); };
  document.querySelectorAll('tr[data-ts]').forEach(r => r.onclick = () => pickSlot(+r.dataset.ts));
  document.querySelectorAll('tr[data-tp]').forEach(r => r.onclick = () => {
    if (TACV.sel == null) return;
    const id = r.dataset.tp, x = t.roster.find(z => z.id === id); if (!x || x.inj) { toast('Infortunato'); return; }
    const cur = curXI(), i = TACV.sel, j = cur.indexOf(id), out = cur[i];
    if (j >= 0) { cur[j] = out; cur[i] = id; } else { cur[i] = id; const l = benchIds(); const k = l.indexOf(id); if (k >= 0 && out) l[k] = out; tc.bench = l; }
    setXI(cur); TACV.sel = null; save();
  });
  // in campo: tocco = seleziona, trascinamento = sposta la posizione
  const pitch = $('#tPitch'); if (!pitch) return;
  pitch.querySelectorAll('.tdot').forEach(d => {
    d.onpointerdown = ev => {
      ev.preventDefault(); const i = +d.dataset.ts, r = pitch.getBoundingClientRect(), x0 = ev.clientX, y0 = ev.clientY; let moved = false;
      d.setPointerCapture(ev.pointerId);
      d.onpointermove = e => { if (Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) > 5) moved = true; if (!moved) return;
        const px = clamp((e.clientX - r.left) / r.width * 100, 3, 97), py = clamp((e.clientY - r.top) / r.height * 100, 3, 97); d.style.left = px + '%'; d.style.top = py + '%'; };
      d.onpointerup = e => {
        d.onpointermove = null; d.onpointerup = null;
        if (!moved) { pickSlot(i); return; }
        const px = clamp((e.clientX - r.left) / r.width * 100, 3, 97), py = clamp((e.clientY - r.top) / r.height * 100, 3, 97);
        const sl = tacSlots(t), key = TACV.ph === 'att' ? 'pa' : 'pd';
        tc[key] = tc[key] || sl.map(s => TACV.ph === 'att' ? { x: s.ax, y: s.ay } : { x: s.dx, y: s.dy });
        tc[key][i] = { x: Math.round(100 - py), y: Math.round(px) };
        if (sl[i].ca === 'P') tc[key][i] = { x: clamp(100 - py, 2, 20), y: px };
        save();
      };
    };
  });
}
// il tuo modo di allenare: la qualità più alta tra tattica, tecnica e preparazione fisica
function coachStyleOf() { const a = (S.coach && S.coach.attrs) || {}; return ['tat', 'tec', 'fis'].sort((p, q) => (a[q] || 0) - (a[p] || 0))[0]; }

/* ================= V.0.33.0: efficacia tattica (i quattro pilastri, come in FM27) e settimana tipo =================
   La settimana tipo è il programma di allenamento che c'è già: le sedute specifiche (video, palle inattive, pressing,
   fase difensiva, schemi, transizioni) ora pesano anche sulla partita di quella settimana. Nessun processo nuovo in parallelo. */
let WF_C = null;
function weekFocus() {
  const co = S.coach, t = co && co.team; if (!t || !co.job || co.job.role !== 'capo') return { vid: 0, pal: 0, pre: 0, dif: 0, sch: 0, tra: 0 };
  const key = S.season * 60 + S.week + '|' + JSON.stringify(t.plan && (typeof tDays === 'function' ? tDays(t, S.week) : t.plan.d));
  if (WF_C && WF_C.k === key) return WF_C.v;
  const f = { vid: 0, pal: 0, pre: 0, dif: 0, sch: 0, tra: 0 };
  try { coachWeekPlan(S.week).days.forEach(d => d.s.forEach(k => { if (k === 'rif') f.pal += 0.5; else if (f[k] != null) f[k]++; })); } catch (e) { }
  WF_C = { k: key, v: f }; return f;
}
function effPillars(t, xi) {
  xi = xi || tacXI(t, false);
  const sl = tacSlots(t), xl = xi.filter(Boolean), f = weekFocus();
  const und = famOf(t);
  const qual = xl.length ? clamp(sl.reduce((a, q, i) => a + (xi[i] ? slotFit(xi[i], q) : 0), 0) / xl.length * 5, 0, 100) : 0;
  const adh = xl.length ? clamp(xl.reduce((a, x) => a + (x.um == null ? 62 : x.um), 0) / xl.length * 0.7 + (t.morale || 60) * 0.3, 0, 100) : 50;
  const info = clamp(20 + (t.prep && t.prep.w === S.week ? 40 : 0) + Math.min(2, f.vid) * 15 + (typeof stFx === 'function' && stFx().rate ? 5 : 0), 0, 100);
  const tot = und * 0.3 + qual * 0.3 + adh * 0.25 + info * 0.15;
  return { und, qual, adh, info, tot, f };
}
// quello che le pilastre aggiungono alla forza (comprensione e qualità c'erano già: intesa con il sistema e adattamento al posto)
function effBonus(t, xi) {
  const p = effPillars(t, xi), f = p.f;
  const adhB = clamp((p.adh - 60) / 50, -0.5, 0.3);
  const foc = Math.min(0.25, f.dif * 0.06 + f.sch * 0.06 + f.tra * 0.04) + Math.min(0.3, f.pre * 0.1) + Math.min(2, f.vid) * 0.05;
  return adhB + foc;
}
function effBar(v) { return uiBar(v, { w: 110, num: 1 }); }
function effHTML(t) {
  if (jobFormat().n !== 11) return '';
  const xi = tacXI(t, false), p = effPillars(t, xi), f = p.f, low = xi.filter(x => x && x.um != null && x.um < 40);
  const fs = [f.vid && 'video sull\'avversario', f.pal && 'palle inattive', f.pre && 'pressing', f.dif && 'fase difensiva', f.sch && 'schemi offensivi', f.tra && 'transizioni'].filter(Boolean);
  const tip = p.und < 50 ? 'Tieni le stesse disposizioni e allena la tattica: la comprensione sale ogni settimana.' : p.qual < 60 ? 'Qualche titolare è fuori posizione: prova la formazione automatica o un modulo più adatto alla rosa.' : p.adh < 55 ? 'I titolari non credono nel progetto: colloqui, gerarchie chiare e qualche vittoria.' : p.info < 50 ? 'Manda un osservatore sul prossimo avversario o metti una seduta video prima della partita.' : 'La squadra è pronta: non cambiare troppo.';
  return `<div class="card"><h3>Efficacia tattica ${effBar(p.tot)}</h3><div class="kv">
    <span title="Quanto la squadra conosce le tue disposizioni">Comprensione tattica</span><span>${effBar(p.und)}</span>
    <span title="Quanto i titolari sono adatti ai posti in cui giocano">Giocatori adatti</span><span>${effBar(p.qual)}</span>
    <span title="Umore dei titolari e morale del gruppo">Adesione dei giocatori</span><span>${effBar(p.adh)}</span>
    <span title="Osservatori, match analyst e sedute video sul prossimo avversario">Prossimo avversario</span><span>${effBar(p.info)}</span></div>
    <p class="mute" style="font-size:.82rem;margin:8px 0 0">${tip}</p>
    <p class="mute" style="font-size:.8rem;margin:6px 0 0"><b>Settimana tipo</b>: ${fs.length ? 'questa settimana alleni ' + fs.join(', ') + ', e si vedrà in partita' : 'nessuna seduta specifica: aggiungi in Allenamento video, palle inattive, pressing, fase difensiva, schemi o transizioni per preparare la partita'}.${low.length ? ' Non credono nel sistema: ' + low.map(x => esc(x.cognome)).join(', ') + '.' : ''}</p></div>`;
}

/* ---------- la riunione mensile dello staff: suggerimenti che si accettano con un clic ---------- */
function smMonthly() {
  const co = S.coach, t = co && co.team, j = co && co.job; if (!t || !j || j.role !== 'capo' || jobFormat().n !== 11) return;
  const d = curDate(); if (d.getDate() > 7 || S.week > END_WEEK || co.smM === S.season * 100 + d.getMonth()) return;
  co.smM = S.season * 100 + d.getMonth(); co.smW = S.season * 60 + S.week;
  const sug = [], nm = x => x.nome + ' ' + x.cognome, xi = tacXI(t, false), sl = tacSlots(t), f = weekFocus();
  const tired = typeof fatOf === 'function' ? t.roster.filter(x => x.inj === 0 && !x.rest && fatOf(x) >= 62).sort((a, b) => fatOf(b) - fatOf(a))[0] : null;
  if (tired) sug.push({ t: `Il preparatore: ${nm(tired)} è in riserva (${Math.round(fatOf(tired))}). Due giorni senza allenamento, senza perdere la partita.`, a: ['rest', tired.id] });
  const sad = t.roster.filter(x => x.um != null && x.um < 40).sort((a, b) => a.um - b.um)[0];
  if (sad) sug.push({ t: `Il vice: ${nm(sad)} è giù di morale. Un elogio davanti al gruppo lo rimetterebbe in carreggiata.`, a: ['talk', sad.id] });
  const bad = sl.findIndex((q, i) => xi[i] && slotFit(xi[i], q) < 10);
  if (bad >= 0) sug.push({ t: `Il collaboratore tecnico: ${nm(xi[bad])} gioca fuori posizione. Rifacciamo la formazione mettendo ognuno dove rende di più.`, a: ['auto', 0] });
  if (!f.vid && t.plan && t.plan.d) sug.push({ t: 'Il match analyst: una seduta video il giorno prima della partita, per preparare l\'avversario.', a: ['vid', 0] });
  const young = t.roster.filter(x => x.eta <= 21 && x.pot && x.pot > x.ovr + 4 && (x.ger || 'ris') !== 'alt' && (x.ger || '') !== 'tit').sort((a, b) => b.pot - a.pot)[0];
  if (young) sug.push({ t: `Il responsabile del vivaio: ${nm(young)} (${young.eta} anni) è pronto per più minuti. Lo promuoviamo ad alternativa?`, a: ['young', young.id] });
  if (!sug.length) return;
  addMsg('Staff tecnico', 'Riunione mensile dello staff', 'Ecco cosa propone lo staff per questo mese. Puoi accettare ogni suggerimento con un clic.', { type: 'smsug', sug });
}
function smDo(mid, i) {
  const m = S.msgs.find(z => z.id === mid), s = m && m.sug && m.sug[i]; if (!s || s.done) return '';
  const t = S.coach.team, x = id => t.roster.find(z => z.id === id); let r = '';
  if (s.a[0] === 'rest' && x(s.a[1])) r = condRest(x(s.a[1]), 2);
  else if (s.a[0] === 'talk' && x(s.a[1])) r = umTalk(s.a[1], 'lode');
  else if (s.a[0] === 'young' && x(s.a[1])) r = gerSet(s.a[1], 'alt');
  else if (s.a[0] === 'auto') { t.xi = tacXI(t, true).map(z => z && z.id); r = 'Formazione rifatta'; }
  else if (s.a[0] === 'vid') { const md = t.plan.md, k = String(Math.max(0, md - 1)), dd = typeof tOv === 'function' && tOv(t, S.week) && tOv(t, S.week).d ? tOv(t, S.week).d : t.plan.d, day = dd[k] || (dd[k] = []); if (day.filter(Boolean).length < 3) { day.push('vid'); r = 'Seduta video aggiunta il giorno prima della partita'; } else r = 'Quel giorno è già pieno: aggiungila a mano in Allenamento'; }
  s.done = true; return r || 'Fatto';
}
function smsugBox(m) {
  return `<div style="margin-top:12px">${m.sug.map((s, i) => `<div class="row" style="gap:8px;align-items:flex-start;margin-bottom:8px"><div style="flex:1">${esc(s.t)}</div>${s.done ? '<span class="ok-t">✓ fatto</span>' : `<button class="pri" data-sms="${m.id}:${i}">Fai</button>`}</div>`).join('')}</div>`;
}

/* ---------- per il DS e il presidente: l'efficacia del loro allenatore (stima) ---------- */
function effExecHTML(cid) {
  if (cid == null || typeof coachOfClub !== 'function') return '';
  const z = coachOfClub(cid, 'S'); if (!z) return '';
  const since = typeof z.since === 'number' ? z.since : S.season, wk = Math.max(0, (S.season - since) * 40 + S.week);
  const und = clamp(35 + wk * 2.2, 0, 100), ros = typeof rosterOf === 'function' ? rosterOf(cid).filter(x => x.cl === cid) : [];
  const adh = ros.length ? clamp(ros.reduce((a, x) => a + (x.um == null ? 62 : x.um), 0) / ros.length, 0, 100) : 60;
  const q = z.a ? clamp(((z.a.tat || 10) + (z.a.mot || 10) + (z.a.let || 10)) / 3 * 5, 0, 100) : 50;
  return `<div class="card"><h3>Efficacia tattica dell'allenatore <span class="mute" style="font-size:.8rem">(stima dello staff)</span></h3><div class="kv">
    <span>Comprensione del suo sistema</span><span>${effBar(und)}</span><span>Adesione dei giocatori</span><span>${effBar(adh)}</span><span>Qualità dell'allenatore</span><span>${effBar(q)}</span></div>
    <p class="mute" style="font-size:.8rem;margin:6px 0 0">La comprensione cresce con le settimane passate con lo stesso allenatore: cambiarlo spesso la fa ripartire. L'adesione segue l'umore della rosa.</p></div>`;
}

/* ---------- da calciatore: quanto capisci il sistema del tuo mister ---------- */
function sysWeek() {
  const p = S.player; if (!p || !(p.status === 'senior' || p.status === 'youth') || !myClub()) return;
  const m = typeof myMister === 'function' ? myMister() : null, key = p.clubId + '|' + p.status + '|' + (m ? m.name : '');
  if (p.sysK !== key) { const keepish = p.sysK && p.sysK.split('|')[0] === String(p.clubId) && p.sysU != null; p.sysK = key; p.sysU = keepish ? Math.max(30, p.sysU * 0.5) : 30; }
  const dec = (p.attrs && p.attrs.dec) || 10, inj = p.injury > 0;
  p.sysU = clamp(p.sysU + (inj ? 0.4 : 1.6 + (dec - 10) / 8), 0, 100);
  if (!p.sysMsg && p.sysU >= 75) { p.sysMsg = key; addMsg(m ? 'Mister ' + m.name : 'Il mister', 'Hai capito come giochiamo', 'In allenamento ormai sai sempre dove metterti, senza che te lo dica. Si vede anche in partita.'); }
  if (p.sysMsg && p.sysMsg !== key && p.sysU < 75) p.sysMsg = null;
}
function sysBonus() { const p = S.player; return p && p.sysU != null ? (p.sysU - 50) / 250 : 0; }
