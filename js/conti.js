/* GPverse · Novanta — i conti di tutte le società (V.0.100.0)
   Ogni club italiano ha una cassa e una proprietà (ricca, solida, normale, fragile). A fine stagione il bilancio dipende
   da ricavi (categoria, piazza, classifica) e da quanto si è speso per essere forti; le proprietà ricche ripianano, quelle
   fragili no. I conti pesano sul mercato (chi ha soldi si rinforza, chi è in crisi no), in Serie A-D gli stipendi non pagati
   costano punti in classifica, e in Serie C e D chi non ha i soldi per iscriversi riparte dalla categoria sotto (le altre
   vengono ripescate). Ogni tanto un club cambia proprietà. Il club del presidente (tu) ha già i suoi conti veri. */

const FZ_OWN = { ric: ['ricca', 0.35, 0.10], sol: ['solida', 0.15, 0.30], nor: ['normale', 0.02, 0.45], fra: ['fragile', -0.12, 0.15] };   // nome, cassa iniziale (× ricavi), probabilità
function fzR(c) { return (typeof PR !== 'undefined' ? PR.R[c.tier] : 1e5) * (typeof clubSize === 'function' ? clubSize(c) : 1); }
function fzMine(c) { return typeof presCid === 'function' && presCid() === c.id; }
function fzPickOwn() { let r = R(), k = 'nor'; for (const [kk, o] of Object.entries(FZ_OWN)) { if (r < o[2]) { k = kk; break; } r -= o[2]; } return k; }
function fzOf(c) {
  if (!c || c.nat) return null;
  if (!c.fz) { const o = c.tier <= 1 && R() < 0.3 ? 'ric' : fzPickOwn(); c.fz = { k: Math.round(fzR(c) * (FZ_OWN[o][1] + gauss() * 0.06)), o }; }
  return c.fz;
}
function fzRatio(c) { const z = fzOf(c); return z ? z.k / Math.max(1, fzR(c)) : 0; }
function fzLab(c) { const r = fzRatio(c); return r > 0.3 ? ['conti solidissimi', 'ok-t'] : r > 0.05 ? ['conti in ordine', 'ok-t'] : r > -0.2 ? ['conti in difficoltà', 'gold'] : ['conti a rischio', 'bad-t']; }
// sul mercato: chi ha soldi alza l'asticella, chi è in crisi la abbassa
function fzAdj(c) {
  if (!c || c.nat || fzMine(c)) return 0;
  const z = fzOf(c), r = fzRatio(c);
  return (z.o === 'ric' ? 0.8 : 0) + (r > 0.3 ? 0.5 : r > 0.05 ? 0 : r > -0.2 ? -0.8 : -1.8);
}
// fine stagione: il bilancio di ognuno
function fzSeason() {
  const L = [], sold = [];
  S.comps.filter(cm => cm.kind === 'senior' && !cm.nat).forEach(cm => {
    const tb = sortedTable(cm), n = tb.length;
    tb.forEach((r, i) => {
      const c = club(r.id); if (!c || c.nat || fzMine(c)) return; const z = fzOf(c), R0 = fzR(c), b = TIERS[c.tier].base;
      const pf = (n / 2 - i) / n, spend = clamp((c.str - b) / 3, -1, 2.5);
      let res = R0 * (0.015 + 0.05 * pf + 0.045 * gauss() - 0.055 * spend);
      if (z.o === 'ric' && z.k + res < R0 * 0.1) res += Math.max(0, -(z.k + res)) * 0.85 + R0 * 0.05;
      else if (z.o === 'sol' && z.k + res < 0) res += -(z.k + res) * 0.45;
      else if (z.o === 'nor' && z.k + res < -0.2 * R0 && R() < 0.5) res += R0 * 0.12;
      z.k = Math.round(z.k + res); z.last = Math.round(res); z.pen = 0;
      // in crisi profonda: a volte arriva una nuova proprietà
      if (z.k < -0.25 * R0 && R() < (z.o === 'fra' ? 0.25 : 0.12)) { const o = R() < 0.25 ? 'ric' : R() < 0.5 ? 'sol' : 'nor'; z.o = o; z.k = Math.round(R0 * 0.05); sold.push(c); }
    });
  });
  if (sold.length) addMsg('Notizie', 'Cambi di proprietà', `In estate cambiano proprietà ${sold.length} società in difficoltà:\n${sold.slice(0, 12).map(c => `• ${c.name} (${TIERS[c.tier].name}): nuovi soci ${FZ_OWN[c.fz.o][0] === 'ricca' ? 'con grandi ambizioni' : 'che ripianano i debiti'}`).join('\n')}${sold.length > 12 ? '\n… e altre ' + (sold.length - 12) : ''}`);
}
// chi non riesce a iscriversi: Serie C e D (in A e B una proprietà nuova si trova sempre)
function fzFailing() {
  const out = new Set();
  S.clubs.forEach(c => { if (c.nat || fzMine(c) || c.tier < 2 || c.tier > 3 || c.parent != null) return; const z = fzOf(c); if (z && z.k < -0.33 * fzR(c) && z.o !== 'ric') out.add(c.id); });
  return out;
}
// stipendi non pagati: punti di penalizzazione (Serie A-D), tre controlli a stagione
function fzWeek() {
  if (!S || !S.clubs || ![14, 27, 40].includes(S.week)) return;
  const key = S.season * 100 + S.week; if (S.fzW === key) return; S.fzW = key;
  const pen = [];
  S.comps.filter(cm => cm.kind === 'senior' && !cm.nat && cm.tier <= 3).forEach(cm => cm.teams.forEach(id => {
    const c = club(id); if (!c || fzMine(c) || c.parent != null) return; const z = fzOf(c);
    if (z.k < -0.3 * fzR(c) && R() < (c.tier <= 1 ? 0.35 : 0.7) && cm.table[id]) { const d = c.tier <= 1 ? 2 : rint(2, 4); cm.table[id].pt -= d; z.pen = (z.pen || 0) + d; pen.push([c, d]); }
  }));
  if (!pen.length) return;
  addMsg('Notizie', 'Penalizzazioni per stipendi non pagati', `Il Tribunale federale ha penalizzato le società che non hanno pagato stipendi e contributi nei termini:\n${pen.map(([c, d]) => `• ${c.name} (${TIERS[c.tier].name}): −${d} punti`).join('\n')}`);
  const me = typeof myClubNow === 'function' ? myClubNow() : null, mp = pen.find(([c]) => c.id === me);
  if (mp) addMsg('Segreteria — ' + mp[0].name, 'Ci hanno tolto ' + mp[1] + ' punti', 'La società non ha pagato gli stipendi nei termini: penalizzazione in classifica. Nello spogliatoio si parla solo di questo, e qualcuno chiede di essere ceduto a gennaio.');
}
// a fine stagione, dentro promozioni e retrocessioni: chi fallisce scende e chi è sotto viene ripescato
let FZ_FAIL = null;
if (typeof promoteRelegate === 'function') { const _pr = promoteRelegate; promoteRelegate = function () {
  try { fzSeason(); FZ_FAIL = fzFailing(); } catch (e) { console.error(e); FZ_FAIL = null; }
  const notes = _pr.apply(this, arguments);
  try {
    if (FZ_FAIL && FZ_FAIL.size) {
      const L = [...FZ_FAIL].map(id => club(id));
      L.forEach(c => { const z = fzOf(c); z.o = fzPickOwn(); if (z.o === 'fra') z.o = 'nor'; z.k = Math.round(fzR(c) * 0.03); z.fail = S.season; c.str = Math.round((c.str - 2) * 10) / 10; });
      addMsg('Notizie', 'Non iscritte: ' + L.length + ' società', `Non hanno trovato i soldi per iscriversi al prossimo campionato:\n${L.map(c => `• ${c.name}: riparte dalla ${TIERS[c.tier].name} con una nuova società`).join('\n')}\n\nAl loro posto sono state ripescate altre squadre.`);
      const me = typeof myClubNow === 'function' ? myClubNow() : null;
      if (me != null && FZ_FAIL.has(me)) addMsg('Segreteria — ' + club(me).name, 'La società non si è iscritta', `I conti non tornavano: ${club(me).name} non si iscrive e riparte dalla ${TIERS[club(me).tier].name} con una nuova società. I contratti restano, ma la categoria è un'altra.`);
    }
  } catch (e) { console.error(e); }
  FZ_FAIL = null; return notes;
}; }
if (typeof postDown === 'function') { const _pd = postDown; postDown = function (ti, tabs, rel, notes) {
  const r = _pd.apply(this, arguments);
  if (FZ_FAIL && FZ_FAIL.size) tabs.forEach(tb => tb.forEach(row => { if (FZ_FAIL.has(row.id) && !rel.includes(row.id)) { rel.push(row.id); notes[row.id] = 'Non iscritta per problemi economici: riparte dalla categoria sotto'; } }));
  return r;
}; }
if (typeof postUp === 'function') { const _pu = postUp; postUp = function (ti, tabs, prom, rep, notes) {
  const r = _pu.apply(this, arguments);
  if (FZ_FAIL && FZ_FAIL.size) { for (const L of [prom, rep]) for (let i = L.length - 1; i >= 0; i--) if (FZ_FAIL.has(L[i])) { notes[L[i]] = 'Promossa sul campo, ma non iscritta per problemi economici'; L.splice(i, 1); } }
  return r;
}; }
// la scheda del club: i conti e la proprietà
if (typeof clubCard === 'function') { const _cc = clubCard; clubCard = function (id) {
  const h = _cc.apply(this, arguments);
  try { const c = club(id); if (!c || c.nat || fzMine(c)) return h; const z = fzOf(c), [l, cls] = fzLab(c);
    return h + `<div class="card" style="margin-top:12px"><h3>Conti e proprietà</h3><div class="kv"><span>Proprietà</span><span>${FZ_OWN[z.o][0]}</span><span>Situazione</span><span class="${cls}">${l}</span>${z.last != null ? `<span>Ultimo bilancio</span><span>${z.last >= 0 ? 'utile' : 'perdita'} di ${eur(Math.abs(z.last))}</span>` : ''}${z.pen ? `<span>Penalizzazioni</span><span class="bad-t">−${z.pen} punti per stipendi non pagati</span>` : ''}${z.fail ? `<span>Ripartenza</span><span>non iscritta nel ${seasonLabel(z.fail)}</span>` : ''}</div></div>`;
  } catch (e) { return h; } }; }
// ogni settimana (in tutte le modalità)
for (const fn of ['advanceWeek', 'advanceExecWeek', 'advanceCoachWeek']) {
  if (typeof globalThis[fn] !== 'function') continue;
  const _f = globalThis[fn]; globalThis[fn] = function () { const r = _f.apply(this, arguments); try { fzWeek(); } catch (e) { console.error(e); } return r; };
}
