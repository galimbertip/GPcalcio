/* GP Calcio — crescita, allenamento individuale, affiatamento, numeri di maglia (allenatore, V.0.18.0)
   - Crescita settimanale: i giovani (fino a 24 anni) crescono verso il loro potenziale più in fretta se giocano
     e se li alleni bene; dai 31 anni chi gioca poco cala un po' prima.
   - Allenamento individuale: una posizione da imparare (l'adattamento sale settimana dopo settimana, giocandoci
     sale di più) oppure un aspetto da migliorare (tecnica, tiro, difesa, fisico, testa).
   - Affiatamento in campo: ogni coppia di compagni vicini (in campo, nella tua disposizione) che gioca insieme si
     intende sempre meglio; conta nella forza della squadra. Chi gioca in una posizione la impara.
   - Numeri di maglia: a inizio stagione si decide come assegnarli; nella Squadra puoi cambiarli tu. */

const IND = { tec: ['Tecnica e passaggio', ['tec', 'pas', 'dri']], tir: ['Tiro', ['tir']], dif: ['Difesa', ['mar', 'con', 'pos']], fis: ['Fisico', ['vel', 'res', 'for']], men: ['Testa', ['dec', 'det']], gk: ['Portiere', ['rif', 'pre']] };
function indSel(x) {
  const v = x.ind || '';
  return `<select data-ind="${x.id}" style="width:auto;padding:2px 4px;font-size:.8rem" title="Allenamento individuale"><option value="">collettivo</option>
    <optgroup label="Imparare una posizione">${Object.keys(PG).filter(k => k !== 'P' || x.ruolo === 'P').map(k => `<option value="pos:${k}" ${v === 'pos:' + k ? 'selected' : ''}>${PG[k]} (${Math.round(posMap(x)[k] || 1)})</option>`).join('')}</optgroup>
    <optgroup label="Migliorare">${Object.entries(IND).filter(([k]) => (k === 'gk') === (x.ruolo === 'P') || k === 'men' || k === 'fis').map(([k, [n]]) => `<option value="at:${k}" ${v === 'at:' + k ? 'selected' : ''}>${n}</option>`).join('')}</optgroup></select>`;
}
function indBind(list) { document.querySelectorAll('[data-ind]').forEach(s => s.onchange = () => { const x = list().find(z => String(z.id) === s.dataset.ind); if (!x) return; x.ind = s.value || null; toast(s.value ? `${x.cognome}: allenamento individuale impostato.` : `${x.cognome} torna all'allenamento collettivo.`); saveLocal(); setTimeout(render, 0); }); }
function pairKey(a, b) { return a < b ? a + '|' + b : b + '|' + a; }
// coppie di compagni vicini nella tua disposizione (difensori tra loro, mediano e centrali, punte...)
function chemPairs(t, xi) {
  const sl = tacSlots(t), P = [];
  for (let i = 0; i < sl.length; i++) for (let j = i + 1; j < sl.length; j++) {
    const a = xi[i], b = xi[j]; if (!a || !b) continue;
    const d = Math.hypot(sl[i].ax - sl[j].ax, (sl[i].ay - sl[j].ay) * 0.8);
    if (d < 28) P.push([a, b, i, j]);
  }
  return P;
}
function chemOf(t, a, b) { return ((t.chem || {})[pairKey(a.id, b.id)]) || 20; }
// bonus in partita: da -0,5 (sconosciuti) a +1 (affiatati)
function chemBonus(t, xi) { const P = chemPairs(t, xi); if (!P.length) return 0; const m = P.reduce((s, [a, b]) => s + chemOf(t, a, b), 0) / P.length; return clamp((m - 40) / 60, -0.5, 1); }
function growthWeek() {
  const co = C_(), j = co && co.job, t = co && co.team; if (!j || !t || !t.roster) return;
  const mins = typeof condPlayed === 'function' ? condPlayed(j.clubId) : {}, a = co.attrs || {}, coachQ = ((a.tec || 10) + (a.gio || 10)) / 40, off = S.week > END_WEEK && S.week < 46;
  const eleven = jobFormat().n === 11, xi = eleven ? tacXI(t, false) : [], sl = eleven ? tacSlots(t) : [];
  t.roster.forEach(x => {
    const m = mins[String(x.id)] || 0, eta = x.eta || 25;
    // crescita e calo
    if (!off && !x.inj) {
      if (eta <= 24 && (x.pot || x.ovr) > x.ovr) x.ovr = Math.round((x.ovr + ((x.pot || x.ovr) - x.ovr) * 0.0035 * (0.4 + Math.min(1.2, m)) * (0.7 + coachQ) * (x.ind && x.ind.startsWith('at:') ? 1.25 : 1) * (x.ruolo === 'P' ? 1 + (typeof stFx === 'function' ? stFx().gk : 0) : typeof stFx === 'function' ? stFx().grow : 1)) * 100) / 100;
      else if (eta >= 31 && m < 0.3) x.ovr = Math.round((x.ovr - 0.01 * (eta - 30)) * 100) / 100;
    }
    // allenamento individuale
    if (x.ind && !x.inj && !off) {
      const [k, v] = x.ind.split(':');
      if (k === 'pos') { const pm = posMap(x); if (pm[v] < 18) pm[v] = Math.round(Math.min(18, pm[v] + 0.3 * (0.8 + coachQ) * (eta <= 24 ? 1.3 : 0.8)) * 100) / 100; }
      if (k === 'at' && IND[v]) { const at = cmAt(x); IND[v][1].forEach(q => { if (at[q] != null && at[q] < 20) at[q] = Math.round(Math.min(20, at[q] + 0.035 * (eta <= 24 ? 1.4 : 0.8)) * 100) / 100; }); }
    }
  });
  // chi gioca in una posizione la impara un po'; le coppie vicine si intendono meglio
  if (eleven) {
    xi.forEach((x, i) => { if (!x || (mins[String(x.id)] || 0) < 0.5) return; const g = SLOT_G[sl[i].ca], pm = posMap(x); if (pm[g] < 17) pm[g] = Math.round(Math.min(17, pm[g] + 0.15) * 100) / 100; });
    const ch = t.chem || (t.chem = {});
    chemPairs(t, xi).forEach(([a, b]) => { if ((mins[String(a.id)] || 0) >= 0.5 && (mins[String(b.id)] || 0) >= 0.5) { const k = pairKey(a.id, b.id); ch[k] = Math.min(100, (ch[k] || 20) + 6); } });
    if (S.week % 4 === 0) { const ids = new Set(t.roster.map(x => String(x.id))); Object.keys(ch).forEach(k => { const [p, q] = k.split('|'); if (!ids.has(p) || !ids.has(q)) delete ch[k]; else ch[k] = Math.max(20, ch[k] - 2); }); }
  }
}
function chemHTML(t) {
  const xi = tacXI(t, false), P = chemPairs(t, xi).map(([a, b]) => [a, b, chemOf(t, a, b)]).sort((p, q) => q[2] - p[2]);
  if (!P.length) return '';
  const bar = v => `<span class="cbar" title="${Math.round(v)}/100"><i style="width:${v}%;background:${v >= 70 ? '#22c55e' : v >= 45 ? '#a3e635' : v >= 30 ? '#f59e0b' : '#ef4444'}"></i></span>`;
  const b = chemBonus(t, xi);
  return `<div class="card"><h3>Intesa in campo</h3><p class="mute" style="font-size:.85rem;margin-top:0">Le coppie di compagni vicini nella tua disposizione: più giocano insieme, più si intendono. Vale ${b >= 0 ? '+' : ''}${b.toFixed(2)} sulla forza della squadra.</p>
    <table class="nosort">${P.slice(0, 14).map(([x, y, v]) => `<tr><td>${esc(x.cognome)} – ${esc(y.cognome)}</td><td>${bar(v)}</td><td class="mute">${v >= 70 ? 'affiatati' : v >= 45 ? 'si conoscono' : v >= 30 ? 'da rodare' : 'quasi sconosciuti'}</td></tr>`).join('')}</table></div>`;
}

/* ---------- numeri di maglia ---------- */
const NUM_PREF = { P: [1, 12, 22, 1, 1, 33, 99], D: [2, 3, 4, 5, 6, 13, 14, 15, 23, 24, 26, 3, 5], C: [4, 6, 7, 8, 10, 16, 17, 18, 20, 21, 25, 8, 10], A: [7, 9, 10, 11, 9, 19, 27, 29, 32, 99, 9, 11] };
function numPref(x) { if (!x.npf) x.npf = pick(NUM_PREF[x.ruolo] || [x.num || 30]); return x.npf; }
function numAssign(t, how) {
  const L = t.roster.slice(), used = new Set(), out = [];
  const order = how === 'asta' ? L.sort((a, b) => b.ovr + (b.eta || 25) / 10 - a.ovr - (a.eta || 25) / 10 + gauss()) : how === 'sorte' ? shuffle(L) : L.sort((a, b) => (a.nuovo === S.season) - (b.nuovo === S.season) || (b.eta || 25) - (a.eta || 25));
  order.forEach(x => {
    let n = numPref(x); if (how === 'sorte') n = rint(1, 40);
    if (used.has(n)) { const alt = (NUM_PREF[x.ruolo] || []).find(v => !used.has(v)); n = alt != null && !used.has(alt) ? alt : n; }
    while (used.has(n)) n = n >= 99 ? 2 : n + 1;
    used.add(n); x.num = n; if (n === numPref(x)) out.push(x);
  });
  // il portiere titolare ha l'1
  const gk = L.filter(y => y.ruolo === 'P').sort((a, b) => b.ovr - a.ovr)[0], one = L.find(y => y.num === 1);
  if (gk && one !== gk) { if (one) one.num = gk.num; gk.num = 1; }
  return out;
}
EVENTS.push({ k: 'c_num', from: (c, d) => 'Magazziniere — ' + d.club, when: () => false, t: 'I numeri di maglia della nuova stagione',
  b: (c, d) => `Mister, prima di stampare le maglie dobbiamo decidere i numeri. Ognuno ha il suo preferito: alcuni li vogliono in due.`, def: 0,
  o: [['Chi è da più tempo in squadra sceglie per primo', (c, m) => { const ok = numAssign(C_().team, 'anz'); return { _r: `Fatto: ${ok.length} giocatori hanno il loro numero preferito. I nuovi si adattano.` }; }, ''],
      ['Asta tra i giocatori: il ricavato in beneficenza', (c, m) => { const ok = numAssign(C_().team, 'asta'); C_().rep = clamp(C_().rep + 1, 0, 100); C_().team.morale = clamp(C_().team.morale + 3, 10, 100); return { _r: `L'asta è stata un successo: ${eur(rint(8, 40) * 500)} in beneficenza, ${ok.length} giocatori con il numero che volevano. Bella figura con i tifosi.` }; }, ''],
      ['Tiriamo a sorte', (c, m) => { numAssign(C_().team, 'sorte'); C_().team.morale = clamp(C_().team.morale - 2, 10, 100); return { _r: 'Numeri sorteggiati: qualcuno brontola.' }; }, ''],
      ['Decido io (li cambio in Squadra)', () => ({ _r: 'I numeri restano quelli di adesso: in Squadra tocca il numero di un giocatore per cambiarlo.' }), '']] });
function numSpawn() {
  const co = C_(), j = co && co.job; if (!j || j.role !== 'capo' || !co.team || (co.numDone || 0) === S.season) return;
  co.numDone = S.season; spawnEvent(EVENTS.find(e => e.k === 'c_num'), { club: club(j.clubId).name });
}
function numCell(x) { return `<td class="n"><input data-num="${x.id}" type="number" min="1" max="99" value="${x.num || ''}" style="width:52px;padding:2px 4px" title="Numero preferito: ${numPref(x)}"></td>`; }
function numBind(t) {
  document.querySelectorAll('[data-num]').forEach(inp => inp.onchange = () => {
    const x = t.roster.find(z => String(z.id) === inp.dataset.num), n = clamp(+inp.value || 0, 1, 99); if (!x) return;
    const y = t.roster.find(z => z !== x && z.num === n); if (y) { y.num = x.num; toast(`${y.cognome} prende il ${y.num}.`); }
    x.num = n; saveLocal(); setTimeout(render, 0);   // dopo che il campo ha perso il fuoco
  });
}
