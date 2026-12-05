/* GP Calcio — prime e seconde squadre (V.0.17.3)
   Le Under 23 di Serie C (es. Bergamo Nerazzurra Under 23) e Milan Futuro sono la seconda squadra di un club:
   - non possono giocare nella stessa categoria della prima squadra né sopra: se salgono troppo restano sotto
     (scambiando il posto con la migliore di quella categoria), se la prima squadra scende al loro livello scendono;
   - i giocatori passano da una squadra all'altra senza trasferimento: giovani (fino a 23 anni) e pochi fuoriquota;
   - a fine stagione la prima squadra richiama i migliori giovani della seconda e ci manda chi gioca poco;
   - da allenatore e da DS li sposti tu: Mercato (allenatore) e Rosa e contratti (DS). */

const B_OVER = 4;   // fuoriquota (sopra i 23 anni) ammessi nella seconda squadra
function bLink() {
  if (S.bLinked === 3) return;
  const byName = {}; S.clubs.forEach(c => byName[c.name] = c);
  S.clubs.forEach(c => {
    let p = null;
    if (/ Under 23$/.test(c.name)) p = byName[c.name.replace(/ Under 23$/, '')];
    else if (c.name === 'Milan Futuro') p = byName['Milano Rossonera'];
    if (p && p !== c) { c.parent = p.id; p.bteam = c.id; }
  });
  S.bLinked = 3;
}
function bParent(c) { return c && c.parent != null ? club(c.parent) : null; }
function bTeam(c) { return c && c.bteam != null ? club(c.bteam) : null; }
// dopo promozioni e retrocessioni: la seconda squadra resta sotto la prima
function bFixTiers() {
  bLink();
  const lines = [];
  S.clubs.filter(c => c.parent != null).forEach(b => {
    const p = club(b.parent); if (!p || b.tier > p.tier) return;
    const T = p.tier + 1; if (T >= TIERS.length) return;
    const pool = itc().filter(z => z.tier === T && z.parent == null && z.id !== p.id);
    const z = pool.sort((a, c) => ((a.hist || []).slice(-1)[0] || { p: 99 }).p - ((c.hist || []).slice(-1)[0] || { p: 99 }).p)[0]; if (!z) return;
    const [bt, bg] = [b.tier, b.girone]; b.tier = z.tier; b.girone = z.girone; z.tier = bt; z.girone = bg;
    lines.push(`${b.name} non può giocare nella stessa categoria (o sopra) di ${p.name}: resta in ${TIERS[b.tier].name} e al suo posto sale ${z.name}.`);
  });
  if (lines.length) addMsg('Notizie', 'Seconde squadre', lines.join('\n'));
}
function bEligible(d, toB, b) {
  const eta = d.eta != null ? d.eta : plEta(d);
  if (!toB) return '';
  if (eta <= 23) return '';
  const over = rosterOf(b.id).filter(y => plEta(y) > 23).length;
  return over >= B_OVER ? `Nella seconda squadra ci sono già ${B_OVER} fuoriquota (sopra i 23 anni)` : '';
}
// fine stagione (squadre non tue): la prima richiama i migliori giovani della seconda e ci manda chi gioca poco
function bSeasonMoves() {
  if (typeof dbOn !== 'function' || !dbOn()) return;
  bLink();
  const lock = new Set([typeof coachCid === 'function' ? coachCid() : null, typeof dbLock === 'function' ? dbLock() : null].filter(v => v != null));
  S.clubs.filter(c => c.bteam != null).forEach(p => {
    const b = club(p.bteam); if (!b || lock.has(p.id) || lock.has(b.id)) return;
    const A = rosterOf(p.id), B = rosterOf(b.id), xi = new Set(dbBestXI(A).map(x => x.id));
    const weakA = A.filter(x => !xi.has(x.id)).sort((a, c) => a.ovr - c.ovr);
    B.filter(x => plEta(x) <= 23).sort((a, c) => c.ovr - a.ovr).slice(0, 2).forEach(x => { if (weakA.length && x.ovr > weakA[0].ovr + 1) { dbMove(x, p.id, 'dalla seconda squadra'); } });
    A.filter(x => !xi.has(x.id) && plEta(x) <= 21 && !x.ln).sort((a, c) => a.ovr - c.ovr).slice(0, 2).forEach(x => dbMove(x, b.id, 'alla seconda squadra'));
  });
  DB._idx = null;
}
// allenatore: porta su un giocatore della seconda squadra, o manda giù un tuo giovane
function bCoachUp(dbId) {
  const cid = coachCid(), c = club(cid), b = bTeam(c), d = DB.pl[dbId], t = S.coach.team, m = cmState();
  if (!b || !d || d.cl !== b.id) return '';
  if (t.roster.length >= 30) return 'Hai già 30 giocatori in prima squadra';
  dbMove(d, cid, 'dalla seconda squadra'); DB._idx = null;
  const x = dbToCoach(d); x.nuovo = S.season; t.roster.push(x);
  m.log.unshift({ s: S.season, w: S.week, t: 'in', n: d.nome + ' ' + d.cognome, r: d.ruolo, d: 'dalla seconda squadra', c: b.name, f: 0 });
  coachDbSync();
  return `${d.cognome} sale dalla seconda squadra: niente trasferimento, è già nostro.`;
}
function bCoachDown(id) {
  const cid = coachCid(), c = club(cid), b = bTeam(c), t = S.coach.team, m = cmState(), x = t.roster.find(z => z.id === id);
  if (!b || !x) return '';
  const why = bEligible(x, true, b); if (why) return why;
  if (!cmCanLeave(x)) return `Senza ${x.cognome} resteremmo con troppo pochi giocatori nel suo ruolo`;
  t.roster = t.roster.filter(z => z !== x); if (t.xi) t.xi = t.xi.map(i => i === x.id ? null : i);
  coachDbOut(x, b.id, 'alla seconda squadra');
  m.log.unshift({ s: S.season, w: S.week, t: 'out', n: x.nome + ' ' + x.cognome, r: x.ruolo, d: 'alla seconda squadra', c: b.name, f: 0 });
  coachDbSync();
  return `${x.cognome} va a giocare nella seconda squadra: resta nostro, lo puoi richiamare quando vuoi.`;
}
function bCoachHTML() {
  if (typeof dbOn !== 'function' || !dbOn()) return '';
  bLink();
  const cid = coachCid(), c = cid != null ? club(cid) : null, b = bTeam(c), p = bParent(c);
  if (p) return `<div class="card"><h3>Prima squadra</h3><p>Alleni la seconda squadra di ${crest(p)} <a class="lnk" data-lc="${p.id}">${esc(p.name)}</a> (${esc(lgName(p))}): a fine stagione la prima squadra può richiamare i tuoi giovani migliori e mandarti chi gioca poco.</p></div>`;
  if (!b) return '';
  const B = rosterOf(b.id).slice().sort((x, y) => 'PDCA'.indexOf(x.ruolo) - 'PDCA'.indexOf(y.ruolo) || y.ovr - x.ovr), over = B.filter(x => plEta(x) > 23).length;
  const young = S.coach.team.roster.filter(x => (x.eta || 30) <= 23).sort((a, y) => a.ovr - y.ovr);
  return `<div class="card"><h3>Seconda squadra · ${crest(b)} <a class="lnk" data-lc="${b.id}">${esc(b.name)}</a> <span class="mute">${esc(lgName(b))}</span></h3>
    <p class="mute" style="font-size:.85rem;margin-top:0">I giocatori passano da una squadra all'altra senza trasferimento. Nella seconda squadra giocano i giovani (fino a 23 anni) e al massimo ${B_OVER} fuoriquota (ora ${over}). Non può giocare nella stessa categoria della prima squadra.</p>
    <table><tr><th>Giocatore</th><th>Pos.</th><th class="n">Età</th><th>Da noi</th><th></th></tr>
    ${B.map(d => `<tr><td><a class="lnk" data-lq="${d.id}">${esc(d.nome)} ${esc(d.cognome)}</a></td><td>${posLab(d)}</td><td class="n">${plEta(d)}</td><td>${starTxt(d.ovr, c)}</td><td class="n"><button data-bup="${d.id}">Porta in prima squadra</button></td></tr>`).join('')}</table>
    ${young.length ? `<p style="margin:10px 0 4px">Manda giù a giocare:</p><div class="row" style="gap:6px;flex-wrap:wrap">${young.map(x => `<button data-bdn="${x.id}">${esc(x.cognome)} (${x.eta}, ${PG_S[bestPos(x)]})</button>`).join('')}</div>` : ''}</div>`;
}
function bCoachBind() {
  document.querySelectorAll('[data-bup]').forEach(b => b.onclick = () => { toast(bCoachUp(+b.dataset.bup)); saveLocal(); render(); });
  document.querySelectorAll('[data-bdn]').forEach(b => b.onclick = () => { toast(bCoachDown(b.dataset.bdn)); saveLocal(); render(); });
}
// DS: lo stesso dalla rosa
function bDsHTML() {
  if (typeof dbOn !== 'function' || !dbOn() || typeof mkMine !== 'function') return '';
  bLink();
  const mine = mkMine(), c = club(mine), b = bTeam(c); if (!b) return '';
  const B = rosterOf(b.id).slice().sort((x, y) => y.ovr - x.ovr), young = rosterOf(mine).filter(x => plEta(x) <= 23 && !x.ln).sort((a, y) => a.ovr - y.ovr);
  return `<div class="card"><h3>Seconda squadra · ${crest(b)} <a class="lnk" data-lc="${b.id}">${esc(b.name)}</a> <span class="mute">${esc(lgName(b))}</span></h3>
    <p class="mute" style="font-size:.85rem;margin-top:0">Passaggi senza trasferimento; nella seconda squadra i giovani fino a 23 anni e al massimo ${B_OVER} fuoriquota.</p>
    <table><tr><th>Giocatore</th><th>Pos.</th><th class="n">Età</th><th>Livello</th><th></th></tr>
    ${B.map(d => `<tr><td>${mkPlLink(d)}</td><td>${posLab(d)}</td><td class="n">${plEta(d)}</td><td>${starStr(stars(d.ovr))}</td><td class="n"><button data-dbup="${d.id}">In prima squadra</button></td></tr>`).join('')}</table>
    ${young.length ? `<p style="margin:10px 0 4px">Manda giù a giocare:</p><div class="row" style="gap:6px;flex-wrap:wrap">${young.map(x => `<button data-dbdn="${x.id}">${esc(x.cognome)} (${plEta(x)})</button>`).join('')}</div>` : ''}</div>`;
}
function bDsBind() {
  document.querySelectorAll('[data-dbup]').forEach(b => b.onclick = () => { const d = DB.pl[+b.dataset.dbup]; if (d) { dbMove(d, mkMine(), 'dalla seconda squadra'); DB._idx = null; toast(d.cognome + ' sale in prima squadra.'); saveLocal(); render(); } });
  document.querySelectorAll('[data-dbdn]').forEach(b => b.onclick = () => { const d = DB.pl[+b.dataset.dbdn], bt = bTeam(club(mkMine())); if (!d || !bt) return; const w = bEligible(d, true, bt); if (w) return toast(w); dbMove(d, bt.id, 'alla seconda squadra'); DB._idx = null; toast(d.cognome + ' va nella seconda squadra.'); saveLocal(); render(); });
}
