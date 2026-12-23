/* V.0.72.0 — Lo staff che lavora davvero (STUDIO-STAFF.md, punti 1 e 2).
   Da allenatore in seconda o collaboratore tecnico prima si aspettava un evento ogni tanto. Adesso:
   - il mandato: a inizio stagione (e quando arriva un mister nuovo) il capo ti affida dei compiti. Pochi e precisi in
     Serie A (fase difensiva, palle inattive…), tanti nei dilettanti (anche riscaldamento, portieri, palloni e distinte);
   - la settimana: per ogni compito scegli come lavorare; la qualità dipende dai tuoi attributi, dal tempo (più compiti,
     meno tempo per ciascuno) e da quanto segui le idee del mister;
   - quello che produci entra nella squadra: gol subiti e fatti, gol da palla inattiva, preparazione della partita,
     forma, infortuni, morale, crescita dei giovani;
   - il punto del mister ogni mese: voti, fiducia, più deleghe o un compito tolto; il confronto se vai contro le sue idee;
   - in partita: all'intervallo proponi qualcosa; se si fida lo prova, e il secondo tempo dice chi aveva ragione;
   - il curriculum di ogni stagione (con i numeri) che fa crescere la reputazione. */

const STW = {
  dif: { n: 'Fase difensiva', at: 'tat', ap: [['lin', 'Linea e coperture', 'tat'], ['due', 'Duelli e marcature', 'fis'], ['cro', 'Difesa sui cross', 'tec']] },
  off: { n: 'Fase offensiva', at: 'tat', ap: [['pos', 'Possesso e combinazioni', 'tec'], ['ver', 'Attacco alla profondità', 'fis'], ['fin', 'Finalizzazione', 'tec']] },
  sp: { n: 'Calci piazzati', at: 'tat', ap: [['sch', 'Schemi su angoli e punizioni', 'tat'], ['tir', 'Tiratori e calci da fermo', 'tec'], ['dsp', 'Difesa sui piazzati', 'tat']] },
  avv: { n: 'Analisi dell\'avversario', at: 'tat', ap: [['vid', 'Video e report', 'tat'], ['dat', 'Dati e statistiche', 'tat'], ['liv', 'Visto dal vivo', 'tec']] },
  risc: { n: 'Riscaldamento e attivazione', at: 'fis', ap: [['pre', 'Attivazione e prevenzione', 'fis'], ['pal', 'Con la palla', 'tec']] },
  gk: { n: 'Portieri', at: 'tec', ap: [['tuf', 'Tecnica e tuffi', 'tec'], ['pie', 'Uscite e gioco con i piedi', 'tat']] },
  inf: { n: 'Recupero degli infortunati', at: 'fis', ap: [['gra', 'Rientro graduale', 'fis'], ['acc', 'Rientro accelerato', 'fis']] },
  sing: { n: 'Lavoro con i singoli', at: 'mot', ap: [['esc', 'Tenere sul pezzo chi gioca poco', 'tat'], ['tec', 'Tecnica individuale', 'tec']] },
  giov: { n: 'I giovani aggregati', at: 'tec', ap: [['cre', 'Farli crescere', 'tec'], ['gru', 'Inserirli nel gruppo', 'tat']] },
  log: { n: 'Palloni, campo e distinte', at: 'tat', ap: [['ord', 'Tutto in ordine', 'tat']] }
};
const STW_STY = { tat: 'tattico', tec: 'tecnico', fis: 'fisico' };
function stwOn() { const co = S.mode === 'coach' && S.coach, j = co && co.job; return j && (j.role === 'vice' || j.role === 'collab') ? j : null; }
function stwTier() { const j = stwOn(); const c = j && club(j.clubId); return c ? (c.nat ? Math.min(c.tier, 2) : c.tier) : 3; }
function stwPool(tier) { const P = ['dif', 'off', 'sp', 'avv']; if (tier >= 2) P.push('sing'); if (tier >= 3) P.push('risc', 'gk', 'giov'); if (tier >= 4) P.push('inf', 'log'); return P; }
function stwN(j, tier) { const n = tier <= 1 ? 2 : tier === 2 ? 3 : tier === 3 ? 4 : 5; return Math.max(1, n - (j.role === 'collab' ? 1 : 0)); }
function stwAt(k) { const a = (S.coach && S.coach.attrs) || {}; return a[STW[k].at] != null ? a[STW[k].at] : 10; }
// il mandato: il mister sceglie dove gli servi, guardando anche le tue qualità
function stwMandate(j, why) {
  const tier = stwTier(), P = stwPool(tier), n = stwN(j, tier), a = S.coach.attrs || {};
  const ord = P.map(k => [k, stwAt(k) + R() * 4 + (k === 'log' || k === 'gk' ? (tier >= 4 ? 3 : -2) : 0)]).sort((x, y) => y[1] - x[1]).map(z => z[0]);
  const M = j.man = { npc: j.npc, s: S.season, sty: j.man && j.man.npc === j.npc ? j.man.sty : pick(['tat', 'tec', 'fis']), t: [], cv: (j.man && j.man.cv) || [], st: { sp: 0, ga: 0, gp: 0, gf: 0, sug: 0, sugOk: 0 }, mis: 0 };
  const old = (j.man && j.man.t) || []; M.t = ord.slice(0, n).map(k => { const o = old.find(z => z.k === k); return { k, ap: o ? o.ap : (STW[k].ap.find(z => z[2] === M.sty) || STW[k].ap[0])[0], q: o ? o.q : 50 }; });   // come lavorare te lo dice lui
  addMsg('Mister ' + j.npc, 'Il tuo mandato', `${why || 'Si comincia.'} Il mister: «Ecco di cosa ti occupi tu: ${M.t.map(t => STW[t.k].n.toLowerCase()).join(', ')}. Io lavoro in modo ${STW_STY[M.sty]}: tienilo presente.» Lo trovi in Lavoro.`);
  return M;
}
function stwMan() { const j = stwOn(); if (!j) return null; if (!j.man || j.man.npc !== j.npc) stwMandate(j, j.man ? `È arrivato il nuovo mister, ${j.npc}.` : null); else if (j.man.s !== S.season) stwMandate(j, 'Nuova stagione, nuovi compiti.'); return j.man; }
function stwEff(t) { return clamp((t.q - 50) / 50, -1, 1); }

/* ——— la settimana ——— */
function stwWeek() {
  const j = stwOn(); if (!j) return; const M = stwMan(); if (!M) return; const co = S.coach, team = co.team, inS = S.week >= 1 && S.week <= END_WEEK + 1, n = M.t.length;
  M.t.forEach(t => { const ap = STW[t.k].ap.find(z => z[0] === t.ap) || STW[t.k].ap[0], fit = ap[2] === M.sty || STW[t.k].ap.length === 1;
    const wq = 42 + (stwAt(t.k) - 10) * 4 + (R() - 0.5) * 14 - Math.max(0, n - 2) * 3 + (fit ? 5 : -4) + (co.mfid - 50) / 10;
    t.q = clamp(t.q * 0.8 + wq * 0.2, 0, 100);
    if (!inS || !team) return; const e = stwEff(t);
    if (t.k === 'risc' && team.roster && e > 0 && R() < 0.2 * e) { const i = team.roster.find(x => x.inj === 1); if (i) i.inj = 0; }
    if (t.k === 'inf' && team.roster) team.roster.filter(x => x.inj > 1).forEach(x => { if (R() < (t.ap === 'acc' ? 0.35 : 0.2) * (0.6 + e * 0.4)) { x.inj--; if (t.ap === 'acc' && R() < 0.08) { x.inj += 2; addMsg('Infermeria', 'Ricaduta', `${x.cognome} ha forzato il rientro e si è fatto di nuovo male.`); } } });
    if (t.k === 'sing' && team.morale != null) team.morale = clamp(team.morale + 0.4 * (1 + e), 10, 100);
    if (t.k === 'giov' && team.roster) team.roster.filter(x => x.eta <= 20).forEach(x => { x.ovr = Math.min(99, x.ovr + 0.02 * (1 + e)); });
    if (t.k === 'log') co.mfid = clamp(co.mfid + 0.2 * (1 + e), 0, 100);
    if (t.k === 'avv') co.sboost += 0.08 * (1 + e);
  });
  if (inS && M.t.filter(t => { const ap = STW[t.k].ap.find(z => z[0] === t.ap); return ap && ap[2] !== M.sty && STW[t.k].ap.length > 1; }).length > M.t.length / 2) M.mis++;
  // il punto del mister, ogni quattro settimane di stagione
  if (inS && S.week % 4 === 0) stwReview(j, M);
  if (M.mis >= 6 && !vitaOpen() && (!M.cfW || bondNow() - M.cfW >= 10)) { M.mis = 0; M.cfW = bondNow(); staffSpawn('stw_confronto', { sty: STW_STY[M.sty] }); }
}
function stwReview(j, M) {
  const avg = M.t.reduce((x, t) => x + t.q, 0) / M.t.length, v = Math.round(clamp(4 + avg / 14, 4, 9) * 2) / 2, co = S.coach;
  co.mfid = clamp(co.mfid + (v - 6) * 1.5, 0, 100);
  const best = M.t.slice().sort((x, y) => y.q - x.q)[0], worst = M.t.slice().sort((x, y) => x.q - y.q)[0];
  let extra = '';
  if (co.mfid >= 72 && M.t.length < Math.min(stwPool(stwTier()).length, stwN(j, stwTier()) + 2) && R() < 0.4) { const k = stwPool(stwTier()).find(z => !M.t.some(t => t.k === z)); if (k) { M.t.push({ k, ap: STW[k].ap[0][0], q: 55 }); extra = ` Mi fido: da adesso segui anche ${STW[k].n.toLowerCase()}.`; } }
  else if (co.mfid <= 35 && M.t.length > 1 && worst.q < 45) { M.t = M.t.filter(t => t !== worst); extra = ` ${STW[worst.k].n} la seguo io da adesso.`; }
  addMsg('Mister ' + j.npc, 'Il punto del mister', `Voto del mese: ${v}. ${v >= 7 ? 'Bel lavoro.' : v >= 6 ? 'Si può fare meglio.' : 'Così non va.'} Il meglio: ${STW[best.k].n.toLowerCase()}${M.t.length > 1 ? `; da migliorare: ${STW[worst.k].n.toLowerCase()}` : ''}.${extra} (fiducia del mister ${v >= 6 ? '+' : ''}${Math.round((v - 6) * 1.5)})`);
}
EVENTS.push(
  { k: 'stw_confronto', from: () => 'Mister ' + (stwOn() || {}).npc, when: () => false, t: 'Ti avevo chiesto un\'altra cosa', def: 0,
    b: (c, d) => `Il mister ti prende da parte dopo l'allenamento: «Io gioco un calcio ${d.sty}, lo sai. Le tue sedute vanno da un'altra parte. Qui decido io.»`,
    o: [['Ha ragione: mi adeguo', () => { const M = stwMan(); if (M) M.t.forEach(t => { const ap = STW[t.k].ap.find(z => z[2] === M.sty); if (ap) t.ap = ap[0]; }); sfx({ mfid: 4 }); return { _r: 'Cambi le tue sedute sul suo modo di giocare. Il clima migliora.' }; }],
        ['Gli spiego perché lo faccio', () => { const ok = R() < ((S.coach.attrs.mot || 10) + (S.coach.mfid || 50) / 5) / 35; sfx({ mfid: ok ? 3 : -5 }); return { _r: ok ? '«Va bene, proviamo per un mese. Poi vediamo.»' : '«Non ti pago per spiegarmi il calcio.» Il clima si raffredda.' }; }]] }
);
{ const _sw = staffWeek; staffWeek = function () { const r = _sw.apply(this, arguments); try { stwWeek(); } catch (x) { console.error(x); } return r; }; }

/* ——— in partita: il tuo lavoro pesa, e all'intervallo proponi ——— */
let STW_CTX = null;
{ const _sr = simRound; simRound = function (comp, wk, pm) { const j = stwOn(); STW_CTX = j && pm && pm.clubId === j.clubId && pm.compId === comp.id ? { comp, wk, cid: pm.clubId } : null; try { return _sr.apply(this, arguments); } finally { STW_CTX = null; } }; }
{ const _lm = liveMatch; liveMatch = function (sh, sa, neutral, tl) {
    const M = _lm.apply(this, arguments); if (!STW_CTX || M.ti || tl) return M; const j = stwOn(), Mn = j && stwMan(); if (!Mn) return M;
    try { const c = STW_CTX.comp, r = c.weeks.indexOf(STW_CTX.wk), pair = r >= 0 && c.rounds[r] ? c.rounds[r].find(p => p[0] === STW_CTX.cid || p[1] === STW_CTX.cid) : null; if (!pair) return M;
      const my = pair[0] === STW_CTX.cid ? 0 : 1, T = { my, a: 1, d: 1, sq: 1, ang: 1, foul: 1, fat: 1, far: 1 };
      Mn.t.forEach(t => { const e = stwEff(t); if (t.k === 'dif') T.d *= 1 - 0.06 * e; if (t.k === 'off') T.a *= 1 + 0.05 * e; if (t.k === 'sp') { T.sq *= 1 + 0.12 * e; if (t.ap === 'dsp') T.d *= 1 - 0.02 * e; } if (t.k === 'avv') { T.a *= 1 + 0.02 * e; T.d *= 1 - 0.02 * e; } if (t.k === 'gk') T.d *= 1 - 0.03 * e; });
      // l'intervallo: proponi un cambio; il mister lo accetta se si fida
      if (R() < 0.35) { const tat = (S.coach.attrs.tat || 10), acc = R() < (S.coach.mfid || 50) / 110, good = R() < 0.35 + (tat - 10) / 25;
      M.stw = { acc, good, txt: pick(['alzare il terzino destro sulla loro ala lenta', 'passare a tre dietro per coprire le ripartenze', 'pressare il loro regista con la punta', 'spostare la mezzala sul centrale ammonito', 'abbassare la linea, ci stanno prendendo alle spalle']) };
      if (acc) { const f = good ? 1.08 : 0.95; M.stw.f = f; T.a *= Math.sqrt(f); T.d /= Math.sqrt(f); } }
      M.ti = T; M.stwOn = 1; lmPlay(M, 0);
    } catch (x) { console.error(x); }
    return M; }; }
{ const _lb = lmBuild; lmBuild = function (pm, rec) { const r = _lb.apply(this, arguments); try { const j = stwOn(), M = j && j.man; const LM = (S.weekMatches || []).slice(-1)[0];
    if (M && LM && LM.M && LM.M.ti && LM.M.stwOn && !LM.M.stwDone && LM.week === S.week) { LM.M.stwDone = 1; const T = LM.M.ti, my = T.my, ev = LM.M.ev, s = LM.M.stw || {};
      M.st.gf += ev.filter(e => e.t === 'gol' && e.s === my).length; M.st.ga += ev.filter(e => e.t === 'gol' && e.s !== my).length; M.st.gp++; M.st.sp += ev.filter(e => e.t === 'gol' && e.s === my && e.sp).length; if (s.acc) M.st.sug++;
      const h2 = side => ev.filter(e => e.t === 'gol' && e.s === side && e.k > 45).length, h1 = side => ev.filter(e => e.t === 'gol' && e.s === side && e.k <= 45).length, d2 = h2(my) - h2(1 - my) - (h1(my) - h1(1 - my)) * 0.5;
      if (s.acc && d2 !== 0) { const right = d2 > 0; if (right) M.st.sugOk++; S.coach.mfid = clamp(S.coach.mfid + (right ? 2 : -2), 0, 100);
        addMsg('Mister ' + j.npc, right ? 'L\'intervallo ti ha dato ragione' : 'All\'intervallo hai sbagliato', `All'intervallo hai proposto di ${s.txt}. Il mister ci ha provato: secondo tempo ${h2(my)}-${h2(1 - my)}. ${right ? '«Buona lettura.»' : '«La prossima volta ci pensi due volte.»'}`); }
    } } catch (x) { console.error(x); } return r; }; }

/* ——— il curriculum: a fine stagione ——— */
function stwSeasonEnd() { const j = stwOn(), M = j && j.man; if (!M || M.cvS === S.season || !M.st.gp) return; M.cvS = S.season;
  const c = club(j.clubId), avg = M.t.reduce((x, t) => x + t.q, 0) / M.t.length, voto = Math.round(clamp(4 + avg / 14, 4, 9) * 2) / 2;
  const line = `${seasonLabel(S.season)}, ${RUOLI_T[j.role].toLowerCase()} al ${c.name} (mister ${j.npc}): ${M.t.map(t => STW[t.k].n.toLowerCase()).join(', ')} · voto ${voto} · gol fatti ${M.st.gf}, subiti ${M.st.ga} in ${M.st.gp} partite${M.st.sp ? `, ${M.st.sp} da palla inattiva` : ''}${M.st.sug ? ` · intervallo: ${M.st.sugOk} letture giuste su ${M.st.sug}` : ''}`;
  M.cv.unshift(line); S.coach.rep = clamp((S.coach.rep || 0) + (voto - 6) * 1.2, 0, 100); M.st = { sp: 0, ga: 0, gp: 0, gf: 0, sug: 0, sugOk: 0 };
  addMsg('Carriera', 'Il tuo curriculum si allunga', line + `. (reputazione ${voto >= 6 ? '+' : ''}${Math.round((voto - 6) * 1.2)})`); }
{ const _sw2 = staffWeek; staffWeek = function () { const r = _sw2.apply(this, arguments); try { if (S.week === END_WEEK) stwSeasonEnd(); } catch (x) { console.error(x); } return r; }; }

/* ——— la pagina: il tuo lavoro ——— */
function stwHTML() {
  const j = stwOn(); if (!j) return ''; const M = stwMan(), co = S.coach, tier = stwTier();
  return `<div class="card" style="grid-column:1/-1"><h3>Il tuo lavoro nello staff</h3><p class="mute" style="font-size:.84rem;margin-top:0">Mister ${esc(j.npc)} · gioca un calcio <b>${STW_STY[M.sty]}</b> · fiducia ${Math.round(co.mfid)} · ${tier <= 1 ? 'in Serie A lo staff è grande: pochi compiti, precisi' : tier >= 4 ? 'nei dilettanti si fa un po\' di tutto' : 'staff di media grandezza'}.</p>
    <table><tr><th>Compito</th><th>Come lavori</th><th class="n">Qualità</th></tr>${M.t.map((t, i) => `<tr><td><b>${STW[t.k].n}</b></td><td><select data-stw="${i}" style="width:auto">${STW[t.k].ap.map(([k, n, s]) => `<option value="${k}" ${t.ap === k ? 'selected' : ''}>${n}${s === M.sty ? ' ✓' : ''}</option>`).join('')}</select></td><td class="n" style="white-space:nowrap">${confBar(Math.round(t.q))} ${Math.round(t.q)}</td></tr>`).join('')}</table>
    <p class="mute" style="font-size:.8rem">✓ = in linea con il calcio del mister. Più compiti hai, meno tempo per ciascuno. Ogni mese il mister ti dà un voto; in partita, all'intervallo, gli proponi una mossa.</p>
    ${M.cv.length ? `<h4 style="margin:8px 0 4px">Curriculum</h4><div style="font-size:.84rem">${M.cv.slice(0, 5).map(esc).join('<br>')}</div>` : ''}</div>`;
}
if (typeof CVIEWS !== 'undefined') { const _lv = CVIEWS.lavoro; CVIEWS.lavoro = function () { const h = _lv.apply(this, arguments); try { const add = stwHTML(); if (!add) return h; const i = h.indexOf('>') + 1; return h.slice(0, i) + add + h.slice(i); } catch (x) { console.error(x); return h; } }; }
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('change', e => { const t = e.target; if (!t || !t.dataset || t.dataset.stw == null) return; const M = stwMan(); if (!M) return; const x = M.t[+t.dataset.stw]; if (x) { x.ap = t.value; toast(STW[x.k].n + ': ' + STW[x.k].ap.find(z => z[0] === t.value)[1]); saveLocal(); render(); } });
