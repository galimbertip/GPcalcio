/* GPverse · Novanta — Hall of Fame e «Vai avanti fino a…» (V.0.98.0)
   Dallo studio di PC Calcio e Scudetto: le leggende che si ritirano restano nella storia del gioco (con le bandiere di un solo club,
   l'albo d'oro dei premi e i ragazzi prodigio del momento); e un pulsante per far correre il tempo fino a una data o a un evento,
   fermandosi da solo quando c'è da decidere. */

/* ---------- le leggende: si scrivono quando un giocatore si ritira ---------- */
function hofBase(cid) { const c = club(cid); if (!c) return 40; return c.nat && typeof FXL !== 'undefined' && FXL[c.lg] ? FXL[c.lg].base : (TIERS[c.tier] || {}).base || 40; }
function hofEntry(x) {
  const h = x.h || []; let apps = 0, gol = 0, lv = 0; const per = {};
  h.forEach(r => { apps += r[2] || 0; gol += r[3] || 0; lv += hofBase(r[1]) * (r[2] || 0); per[r[1]] = (per[r[1]] || 0) + 1; });
  lv = apps ? lv / apps : 40;
  // la carriera prima dell'inizio della partita non è nello storico: si stima dalla media delle stagioni note
  const miss = h.length ? Math.max(0, Math.min(18, Math.floor(h[0][0] - x.nato - 19))) : 0;
  if (miss && h.length) { apps += Math.round(apps / h.length * miss * 0.9); gol += Math.round(gol / h.length * miss * 0.85); }
  const top = Object.keys(per).sort((a, b) => per[b] - per[a])[0], tro = x.tro || [], nc = x.nc ? x.nc[0] : 0, ng = x.nc ? x.nc[1] || 0 : 0;
  const po = tro.filter(t => /Pallone d'Oro/.test(t)).length, gb = tro.filter(t => /Golden Boy/.test(t)).length;
  const sc = Math.round(apps * 0.1 * Math.max(0.2, (lv - 30) / 40) + gol * (x.ruolo === 'A' ? 0.25 : 0.45) * Math.max(0.2, (lv - 30) / 40) + tro.length * 9 + nc * 1.1 + po * 60 + gb * 12 + Math.max(0, lv - 60) * 2.5);
  const c = top != null ? club(+top) : null;
  return { n: x.nome + ' ' + x.cognome, id: x.id, r: x.ruolo, naz: x.naz || (c && c.nat) || 'ITA', nato: Math.floor(x.nato), rit: S.season, apps, gol, nc, ng, tro: tro.length, po, gb,
    best: tro.filter(t => !/Capocannoniere/.test(t)).slice(-3).map(t => t.split(' · ').slice(1).join(' · ') || t),
    cl: c ? c.name : '—', cid: top != null ? +top : null, cs: top != null ? per[top] + (h.length && +top === h[0][1] && x.js != null ? Math.max(0, h[0][0] - x.js) : 0) : 0, lv: Math.round(lv), sc, st: h.length + miss };
}
function hofAdd(x) {
  if (!S || !x || !x.h || !x.h.length) return;
  const e = hofEntry(x); if (e.st < 8) return;
  if (e.sc >= 150 || e.po || e.tro >= 5) { (S.hof = S.hof || []).push(e); S.hof.sort((a, b) => b.sc - a.sc); if (S.hof.length > 200) S.hof.length = 200; }
  if (e.cs >= 10 && e.lv >= 44) { (S.hofB = S.hofB || []).push(e); if (S.hofB.length > 150) S.hofB.shift(); }
}
if (typeof mktLog === 'function') { const _ml = mktLog; mktLog = function (x, from, to, t) {
  try { if (t === 'ritiro') hofAdd(x); } catch (e) { console.error(e); }
  return _ml.apply(this, arguments); }; }

/* ---------- la pagina ---------- */
const HOF = { f: 'all' };
function hofFlag(n) { return typeof flagOf === 'function' ? flagOf(n) + ' ' : ''; }
function hofHTML() {
  const ita = e => { const c = e.cid != null ? club(e.cid) : null; return c && !c.nat; };
  const flt = L => HOF.f === 'ita' ? L.filter(ita) : HOF.f === 'fx' ? L.filter(e => !ita(e)) : L;
  const L = flt(S.hof || []), B = flt((S.hofB || []).slice().reverse()), A = (S.awards || []).slice().reverse();
  const pl = (n, id) => id != null && DB && DB.pl[id] ? `<a class="lnk" data-lq="${id}">${esc(n)}</a>` : esc(n);
  const leg = L.length ? `<table><tr><th class="n">#</th><th>Leggenda</th><th>Anni</th><th>Il suo club</th><th class="n">Pres.</th><th class="n">Gol</th><th class="n">Naz.</th><th class="n">Trofei</th><th>Il meglio</th></tr>${L.slice(0, 40).map((e, i) =>
    `<tr><td class="n">${i + 1}</td><td>${hofFlag(e.naz)}<b>${esc(e.n)}</b> <span class="mute">${ROLES[e.r] ? ROLES[e.r].name.toLowerCase() : ''}</span></td><td class="mute">${e.nato}–${e.rit + 1}</td><td>${esc(e.cl)} <span class="mute">(${e.cs} st.)</span></td><td class="n">${e.apps}</td><td class="n">${e.gol}</td><td class="n">${e.nc || '—'}</td><td class="n">${e.tro || '—'}</td><td style="font-size:.82rem">${e.po ? '<b>Pallone d\'Oro' + (e.po > 1 ? ' ×' + e.po : '') + '</b> · ' : ''}${esc(e.best.filter(t => !/Pallone/.test(t)).join(' · '))}</td></tr>`).join('')}</table>`
    : `<p class="mute">Ancora nessuna leggenda: entrano qui i grandi giocatori quando si ritirano (presenze ad alto livello, gol, trofei, nazionale, premi). Con le stagioni la sala si riempie.</p>`;
  const band = B.length ? `<table><tr><th>Bandiera</th><th>Club</th><th class="n">Stagioni</th><th class="n">Pres.</th><th class="n">Gol</th><th>Ritiro</th></tr>${B.slice(0, 30).map(e =>
    `<tr><td>${hofFlag(e.naz)}${esc(e.n)}</td><td>${esc(e.cl)}</td><td class="n">${e.cs}</td><td class="n">${e.apps}</td><td class="n">${e.gol}</td><td class="mute">${seasonLabel(e.rit)}</td></tr>`).join('')}</table>`
    : `<p class="mute">Chi gioca almeno dieci stagioni con la stessa maglia, quando smette, finisce qui.</p>`;
  const albo = A.filter(r => (r.po && r.po.length) || (r.gb && r.gb.length)).length ? `<table><tr><th>Stagione</th><th>Pallone d'Oro</th><th>Golden Boy</th></tr>${A.filter(r => (r.po && r.po.length) || (r.gb && r.gb.length)).map(r =>
    `<tr><td class="mute">${seasonLabel(r.s)}</td><td>${r.po && r.po[0] ? (r.po[0][2] ? '<b>Tu</b>' : pl(r.po[0][0], r.po[0][3])) + ' <span class="mute">' + esc(r.po[0][1]) + '</span>' : '—'}</td><td>${r.gb && r.gb[0] ? (r.gb[0][2] ? '<b>Tu</b>' : pl(r.gb[0][0], r.gb[0][3])) + ' <span class="mute">' + esc(r.gb[0][1]) + '</span>' : '—'}</td></tr>`).join('')}</table>`
    : `<p class="mute">Il primo Pallone d'Oro si assegna a fine settembre della seconda stagione, il Golden Boy a novembre.</p>`;
  // i ragazzi prodigio: i migliori ventenni e più giovani, per talento (stima della redazione)
  let prod = [];
  if (DB && DB.pl) { for (const id in DB.pl) { const x = DB.pl[id]; if (x.cl < 0) continue; const a = typeof plEta === 'function' ? plEta(x) : 30; if (a >= 21) continue; prod.push([x, a]); }
    const ps = x => x.ovr * 0.5 + (x.pa || x.ovr) * 0.5; prod = prod.sort((p, q) => ps(q[0]) - ps(p[0])).slice(0, 12); }
  const pro = prod.length ? `<table><tr><th>Prodigio</th><th class="n">Età</th><th>Club</th><th>Ruolo</th><th class="n">Talento</th></tr>${prod.map(([x, a]) => { const c = club(x.cl);
    return `<tr><td>${hofFlag(x.naz || (c && c.nat) || 'ITA')}${pl(x.nome + ' ' + x.cognome, x.id)}</td><td class="n">${Math.floor(a)}</td><td>${c ? esc(c.name) : '—'}</td><td class="mute">${ROLES[x.ruolo] ? ROLES[x.ruolo].name : ''}</td><td class="n">${'★'.repeat(Math.max(1, Math.min(5, Math.round((x.pa - 60) / 8))))}</td></tr>`; }).join('')}</table>` : '<p class="mute">Nessun dato.</p>';
  return `<div class="card hl"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><div><h2 style="margin:0">${typeof uiIcon === 'function' ? uiIcon('star') + ' ' : ''}Hall of Fame</h2>
    <span class="mute">La storia del calcio del tuo mondo: chi l'ha fatta e chi la farà.</span></div>
    <select id="hofF" style="width:auto"><option value="all" ${HOF.f === 'all' ? 'selected' : ''}>Tutti i paesi</option><option value="ita" ${HOF.f === 'ita' ? 'selected' : ''}>Club italiani</option><option value="fx" ${HOF.f === 'fx' ? 'selected' : ''}>Club esteri</option></select></div></div>
   <div class="card" style="margin-top:14px"><h3>Le leggende</h3>${leg}</div>
   <div class="f2" style="margin-top:14px"><div class="card"><h3>Le bandiere</h3>${band}</div><div class="card"><h3>Albo d'oro</h3>${albo}</div></div>
   <div class="card" style="margin-top:14px"><h3>I ragazzi prodigio</h3><div class="mute" style="font-size:.82rem;margin-bottom:6px">I talenti più grandi fino a 20 anni, secondo le redazioni. Alcuni diventeranno leggende, altri si perderanno.</div>${pro}</div>`;
}
function hofBind() {
  if ($('#hofF')) $('#hofF').onchange = e => { HOF.f = e.target.value; render(); };
}
if (typeof VIEWS !== 'undefined') { VIEWS.hof = () => hofHTML(); if (typeof BIND !== 'undefined') BIND.hof = hofBind; }
if (typeof MENU_IC !== 'undefined') MENU_IC.hof = 'star';

/* ---------- Vai avanti fino a… ---------- */
const AV = { on: false, stop: false };
const AV_T = [
  ['match', 'Alla prossima partita', 'si ferma quando c\'è una partita da guardare'],
  ['dec', 'Alla prossima decisione', 'le partite passano con il risultato; si ferma alla prima cosa da decidere'],
  ['month', 'A fine mese', ''],
  ['market', 'All\'apertura del mercato', ''],
  ['season', 'Alla fine della stagione', 'l\'ultima settimana, prima dei verdetti'],
  ['date', 'A una data', '']];
function avMyTier() { const c = typeof myClubNow === 'function' ? club(myClubNow()) : null; return c && !c.nat ? c.tier : 2; }
function avOpen() {
  if (AV.on) return;
  const d = curDate(), iso = new Date(d.getTime() + 30 * 864e5).toISOString().slice(0, 10);
  const body = `<div style="display:flex;flex-direction:column;gap:6px">${AV_T.map((t, i) => `<label style="display:flex;gap:8px;align-items:flex-start;cursor:pointer"><input type="radio" name="avT" value="${t[0]}" ${i === 1 ? 'checked' : ''}><span><b>${t[1]}</b>${t[0] === 'date' ? ` <input type="date" id="avD" value="${iso}" style="width:auto;margin-left:6px">` : ''}${t[2] ? `<br><span class="mute" style="font-size:.8rem">${t[2]}</span>` : ''}</span></label>`).join('')}
    <p class="mute" style="font-size:.8rem;margin:6px 0 0">Il tempo corre da solo: le notizie si segnano come lette (le ritrovi in Posta), le partite si saltano al risultato. Si ferma sempre quando c'è da decidere.</p></div>`;
  modal('Vai avanti fino a…', body, [['Annulla'], ['Vai ⏩', 'pri']], () => { const r = document.querySelector('input[name=avT]:checked'); return { t: r ? r.value : 'dec', d: ($('#avD') || {}).value }; })
    .then(r => { if (r.i === 1 && r.data) avStart(r.data.t, r.data.d); });
}
function avStart(t, d) {
  const d0 = curDate();
  AV.on = true; AV.stop = false; AV.t = t; AV.s0 = S.season; AV.m0 = d0.getMonth(); AV.y0 = d0.getFullYear(); AV.n = 0; AV.weeks = 0; AV.closed = false; AV.why = '';
  AV.d = t === 'date' && d ? new Date(d + 'T12:00:00') : null; AV.tier = avMyTier();
  if (t === 'date' && (!AV.d || isNaN(AV.d) || AV.d <= d0)) { AV.on = false; toast('Scegli una data dopo oggi'); return; }
  avOverlay(); setTimeout(avStep, 30);
}
function avOverlay() {
  let o = $('#avOv'); if (!o) { o = document.createElement('div'); o.id = 'avOv'; document.body.appendChild(o); }
  o.innerHTML = `<div><b>⏩ Si va avanti…</b><span id="avTx">${esc(fmtDate(curDate()))}</span><button id="avStop">Ferma</button></div>`;
  // V.0.139.2: basta appoggiare il dito, e si vede subito che è stato preso; ci si ferma alla fine della settimana in corso
  const b = $('#avStop'), st = () => { if (AV.stop) return; AV.stop = true; b.textContent = 'Mi fermo…'; b.disabled = true; };
  b.onpointerdown = st; b.onclick = st;
}
function avDone(why) {
  AV.on = false; const o = $('#avOv'); if (o) o.remove();
  saveLocal(); render(); if (why) toast(why);
}
function avReached() {
  const d = curDate();
  if (AV.t === 'month') return d.getMonth() !== AV.m0 || d.getFullYear() !== AV.y0 ? 'Inizia un nuovo mese' : '';
  if (AV.t === 'season') return S.season !== AV.s0 || S.week >= END_WEEK ? 'Ultima settimana della stagione' : '';
  if (AV.t === 'date') return d >= AV.d ? 'Arrivato al ' + fmtDate(d) : '';
  if (AV.t === 'market' && typeof mkSess === 'function') { const s = mkSess((typeof myClubNow === 'function' && club(myClubNow())) || AV.tier); if (!s.open) AV.closed = true; return s.open && AV.closed ? s.open.n + ' aperta' : ''; }
  return '';
}
// V.0.139.3: si salva fra una settimana e l'altra, aspettando la fine; prima i salvataggi partivano mentre il gioco correva e si buttavano via a metà
function avSave(next) {
  const go = () => setTimeout(next, 30); let f = false; const fin = () => { if (!f) { f = true; go(); } };
  try { saveLocalNow(); if (typeof dbSaveSoon === 'function') clearTimeout(dbSaveSoon.t); if (DB && typeof IDB !== 'undefined' && IDB.ok) { setTimeout(fin, 20000); dbFase(dbSaveCalm()).then(fin, fin); } else fin(); } catch (e) { if (typeof gpErr === 'function') gpErr(202, e, false); fin(); }
}
function avStep() {
  if (!AV.on) return;
  if (AV.stop) return avDone('Fermato');
  try {
    if (S.player && (S.mode === 'player' || !S.mode) && S.player.status === 'retired') return avDone('');
    if (++AV.n > 900 || AV.weeks > 60) return avDone('Fermato: più di un anno di cammino');
    // il prepartita di chi non gioca: si sceglie da solo la prima risposta (la più normale)
    const mo = S.msgs.find(z => z.type === 'matchpre' && z.state === 'open' && z.outWhy);
    if (mo && typeof MT_OUT !== 'undefined') { const k = Object.keys(MT_OUT)[0], o = MT_OUT[k]; mo.state = 'done'; const eff = typeof evFx === 'function' ? evFx(o[1]) : []; mo.res = o[2] + (eff.length ? ' (' + eff.join(', ') + ')' : ''); }
    const st = flowState();
    if (st.k === 'dec') { VIEW = 'posta'; SEL.msg = st.m.id; return avDone('Da decidere: ' + st.m.title); }
    if (st.k === 'news') { st.m.read = true; if (S.flow && st.m.day != null) S.flow.day = Math.max(S.flow.day || 0, st.m.day); return setTimeout(avStep, 0); }
    if (st.k === 'match') {
      if (AV.t === 'match') { AV.on = false; const o = $('#avOv'); if (o) o.remove(); flowCont(); saveLocal(); toast('C\'è la partita'); return; }
      const nm = flowNext(), i = nm ? flowLMi(nm.k) : -1, LM = i >= 0 ? S.weekMatches[i] : null;
      if (LM) { LM.seen = LM.M.len * 60; if (S.lastMatch === LM && typeof LMV !== 'undefined') LMV.t = LM.M.len * 60; flowMatchDone(mtKey(LM)); } else flowMatchDone(nm ? nm.k : undefined);
      return setTimeout(avStep, 0);
    }
    const why = avReached(); if (why) return avDone(why);
    const hv = weekHeavy(); if (hv && AV.hv !== S.season + ':' + S.week) {   // prima l'avviso a schermo, poi il lavoro
      AV.hv = S.season + ':' + S.week; const t = $('#avTx'); if (t) t.textContent = hv + '…'; return S.week === JULY_W - 1 || S.week === JULY_W + 1 ? avSave(avStep) : setTimeout(avStep, 30); }
    if (hv) { weekGoA().then(avNext, avKo); return; }
    weekGo(); avNext();
  } catch (e) { avKo(e); }
}
function avKo(e) { console.error(e); avDone('Fermato per un errore'); }
function avNext() {
  AV.weeks++; const tx = $('#avTx'); if (tx) tx.textContent = fmtDate(curDate());
  if (AV.weeks % 8 === 0) return avSave(avStep);
  setTimeout(avStep, 30);   // un respiro fra le settimane: lo schermo si aggiorna e «Ferma» risponde
}
if (typeof contHTML === 'function') { const _ch = contHTML; contHTML = function (dis) {
  const h = _ch.apply(this, arguments); if (dis) return h;
  setTimeout(() => { const b = $('#avBtn'); if (b) b.onclick = avOpen; }, 0);
  return `<span class="avWrap">${h}<button id="avBtn" title="Vai avanti fino a…" aria-label="Vai avanti fino a">⏩</button></span>`; }; }
