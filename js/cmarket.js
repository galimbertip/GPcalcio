/* GP Calcio — il mercato da allenatore (V.0.12.1)
   In Italia l'allenatore non compra da solo: indica al direttore sportivo chi vuole e chi può partire.
   - Pagina Mercato (primo allenatore della prima squadra): sessioni vere, budget per i cartellini e spazio per gli ingaggi
     che la società ti mette a disposizione, ricerca con filtri e livello stimato (più preciso se sai leggere le partite).
   - "Chiedi al DS" (acquisto o prestito): la risposta arriva la settimana dopo. Il DS può dire sì, dirti che non ci sono i soldi
     (e proporti un'alternativa), che la società non vende o che il giocatore non vuole venire.
   - In uscita: segni chi è in vendita, chi va in prestito e chi è incedibile; le offerte arrivano in Posta e decidi tu.
   - I prestiti rientrano a fine stagione. */

function cmOn() { const co = S.coach, j = co && co.job; return !!(j && j.role === 'capo' && j.team === 'S' && co.team); }
const CM_BUDGET = [14e6, 2.2e6, 380e3, 50e3, 12e3, 5e3, 2500, 1200, 600];
function cmDS(c) { if (!c.dsN) c.dsN = pick(NOMI) + ' ' + pick(COGNOMI); if (c.dsQ == null) c.dsQ = Math.round(rnd(0.45, 0.95) * 100) / 100; return c.dsN; }
function cmState() {
  const co = S.coach, j = co.job, c = club(j.clubId);
  let m = co.cm;
  if (!m || m.club !== j.clubId) m = co.cm = { club: j.clubId, win: '', budget: 0, spent: 0, wage: 0, wused: 0, pool: [], pw: -99, req: [], marks: {}, log: [], out: [], back: [] };
  const s = mkSess(c.tier), wk = s.open ? S.season + ':' + s.open.k : '';
  if (s.open && m.win !== wk) {
    // nuova sessione: la società fissa il budget (più alto se si fida di te e se il club è grande)
    const conf = co.board ? co.board.conf : 55, big = clamp(1 + (c.str - TIERS[c.tier].base) / 10, 0.5, 2.5), win = s.open.k === 'inv' ? 0.45 : 1;
    const left = Math.max(0, m.budget - m.spent) * 0.4;
    m.budget = Math.round((CM_BUDGET[c.tier] * big * (0.6 + conf / 100) * win + left) / 500) * 500; m.spent = 0;
    if (s.open.k === 'est' || !m.wage) { m.wage = Math.round(salaryFor(c.tier, TIERS[c.tier].base) * 2.2 * big * (0.7 + conf / 160) / 100) * 100; m.wused = 0; }
    m.win = wk; m.pw = -99;
    addMsg('DS — ' + c.name, s.open.n + ': il budget', `Mister, per la ${s.open.n.toLowerCase()} la società ci mette a disposizione ${eur(m.budget)} per i cartellini e ${eur(m.wage - m.wused)} di ingaggi annui in più. Dimmi chi ti serve: tratto io. (Pagina Mercato.)`);
  }
  if (S.season * 60 + S.week - m.pw >= 4) cmPool(m, c);
  return m;
}
function cmPool(m, c) {
  m.pw = S.season * 60 + S.week; const str = club(S.coach.job.clubId).str, L = [];
  const let_ = S.coach.attrs.let || 10, err = 1.5 + (20 - let_) / 4;
  const mk = (r, free) => {
    const up = R() < 0.25, fromT = free ? c.tier : clamp(c.tier + (up ? -1 : R() < 0.35 ? 1 : 0), 0, TIERS.length - 1);
    const from = free ? -1 : (pick(S.clubs.filter(x => x.tier === fromT && x.id !== c.id)) || {}).id;
    const eta = rint(18, 33), ovr = Math.round((str + gauss() * 3.5 + (up ? 4 : 0) + (free ? -2 : 0) + (eta > 30 ? -1 : 0)) * 10) / 10;
    const fee = free ? 0 : Math.round(playerValue(ovr, eta, fromT) * rnd(0.85, 1.2) / 500) * 500;
    const wage = Math.round(salaryFor(c.tier, ovr) * rnd(0.85, 1.25) / 100) * 100;
    return { id: 'cm' + (++S.npcId), nome: pick(NOMI), cognome: pick(COGNOMI), ruolo: r, eta, ovr, pot: eta < 23 ? ovr + rnd(1, 8) : ovr, from: from == null ? -1 : from, fromT, fee, wage,
      loan: !free && (eta <= 23 || fromT < c.tier) && R() < 0.7, est: Math.round(ovr + gauss() * err), err: Math.round(err) };
  };
  ['P', 'P', 'P', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'A', 'A', 'A', 'A', 'A', 'A', 'A'].forEach(r => L.push(mk(r, false)));
  ['P', 'D', 'D', 'C', 'C', 'C', 'A', 'A'].forEach(r => L.push(mk(r, true)));
  // chi era già stato chiesto resta in lista
  m.pool = m.pool.filter(x => m.req.some(q => q.id === x.id)).concat(L);
}
function cmLeft(m) { return { fee: Math.max(0, m.budget - m.spent), wage: Math.max(0, m.wage - m.wused) }; }
function cmCanAsk(x, kind) {
  if (!cmOn()) return 'Solo da primo allenatore';
  const m = S.coach.cm, c = club(S.coach.job.clubId), s = mkSess(c.tier);
  if (m.req.some(q => q.id === x.id)) return 'Già chiesto';
  if (m.req.length >= 3) return 'Hai già 3 richieste in corso';
  if (x.from >= 0 && !s.open) return 'Mercato chiuso';
  if (x.from < 0 && !s.open && !s.free) return 'Tesseramenti chiusi';
  if (kind === 'prest' && !x.loan) return 'Non in prestito';
  if (S.coach.team.roster.length >= 30) return 'Rosa piena (30)';
  return '';
}
function cmAsk(id, kind) {
  const m = cmState(), x = m.pool.find(z => z.id === id); if (!x) return '';
  const why = cmCanAsk(x, kind); if (why) return why;
  m.req.push({ id, kind, w: S.season * 60 + S.week });
  return `Richiesta al DS per ${x.nome} ${x.cognome}: risposta la prossima settimana.`;
}
function cmAnswer(m, q) {
  const co = S.coach, c = club(co.job.clubId), ds = cmDS(c), x = m.pool.find(z => z.id === q.id); if (!x) return;
  const loan = q.kind === 'prest', fee = loan ? Math.round(x.fee * 0.12 / 500) * 500 : x.fee, wage = loan ? Math.round(x.wage * 0.6 / 100) * 100 : x.wage, left = cmLeft(m);
  const fromC = x.from >= 0 ? club(x.from) : null, who = `${x.nome} ${x.cognome}`;
  const say = t => addMsg('DS — ' + c.name, (loan ? 'Prestito: ' : 'Mercato: ') + who, t);
  if (fee > left.fee) {
    const alt = m.pool.filter(z => z.ruolo === x.ruolo && z.id !== x.id && z.fee <= left.fee && z.wage <= left.wage).sort((a, b) => b.est - a.est)[0];
    return say(`Mister, ${who} costa ${eur(fee)} e a noi restano ${eur(left.fee)}. Non ci arriviamo.` + (alt ? ` Ho però trovato ${alt.nome} ${alt.cognome} (${ROLES[alt.ruolo].name.toLowerCase()}, ${alt.eta} anni, ${alt.from >= 0 ? club(alt.from).name : 'svincolato'}, ${eur(alt.fee)}): se ti va, chiedimelo dalla pagina Mercato.` : ''));
  }
  if (wage > left.wage) return say(`${who} chiede ${eur(wage)} l'anno: siamo oltre il tetto ingaggi che ci ha dato la società (restano ${eur(left.wage)}). Se liberiamo qualcuno se ne può riparlare.`);
  const q_ = c.dsQ || 0.7;
  if (fromC && !loan && x.ovr > fromC.str + 1.5 && R() > 0.4 + q_ * 0.3) return say(`Il ${fromC.name} non lo vende: per loro ${x.cognome} è un titolare. Ci ho provato, ma niente.`);
  if (fromC && loan && R() > 0.55 + q_ * 0.35) return say(`Il ${fromC.name} preferisce tenerlo o mandarlo altrove: prestito saltato.`);
  if (x.fromT < c.tier && !loan && R() > 0.45 + q_ * 0.3) return say(`${who} non vuole scendere di categoria: ha detto no.`);
  if (R() > 0.78 + q_ * 0.2) return say(`All'ultimo ${who} ha scelto un'altra squadra. Peccato.`);
  m.spent += fee; m.wused += wage;
  const p = { id: 'n' + (++S.npcId), nome: x.nome, cognome: x.cognome, ruolo: x.ruolo, eta: x.eta, ovr: x.ovr, pot: x.pot, inj: 0, pres: 0, gol: 0, nuovo: S.season, loanIn: loan ? 1 : 0, from: x.from };
  co.team.roster.push(p);
  m.pool = m.pool.filter(z => z !== x);
  m.log.unshift({ s: S.season, w: S.week, t: 'in', n: who, r: x.ruolo, d: (loan ? 'prestito' : x.from >= 0 ? 'acquisto' : 'svincolato'), c: fromC ? fromC.name : '—', f: fee });
  say(`Fatto! ${who} è un nostro giocatore${loan ? ' (in prestito fino a fine stagione)' : ''}${fee ? ', per ' + eur(fee) : ''}. Ingaggio ${eur(wage)} l'anno. Il livello vero lo vedrai in allenamento: da noi è ${starTxt(x.ovr, c)}.`);
}
function starTxt(o, c) { const d = o - c.str; return d > 3 ? 'uno dei migliori della rosa' : d > 0 ? 'da titolare' : d > -3 ? 'da rotazione' : 'una riserva'; }
const CM_MIN = { P: 2, D: 5, C: 5, A: 3 };
function cmCanLeave(x) { const l = S.coach.team.roster.filter(z => z.ruolo === x.ruolo && z !== x && !z.gone); return l.length >= CM_MIN[x.ruolo]; }
EVENTS.push({ k: 'cm_off', from: (c, d) => 'DS — ' + d.club, when: () => false, t: (c, d) => (d.loan ? 'Richiesta di prestito per ' : 'Offerta per ') + d.name,
  b: (c, d) => `${d.buyer} ${d.loan ? 'chiede ' + d.name + ' in prestito fino a fine stagione' : 'offre ' + eur(d.fee) + ' per ' + d.name}${d.unsol ? '. Non era sul mercato, ma è un\'offerta seria' : ''}. Che faccio, mister?`, def: 1,
  o: [['Accetta', (c, m) => cmSell(m.data, true), ''], ['Rifiuta', (c, m) => cmSell(m.data, false), '']] });
function cmSell(d, yes) {
  const co = S.coach, t = co.team, x = t && t.roster.find(z => z.id === d.id); const cm = co.cm;
  if (!x) return { _r: 'Il giocatore non è più in rosa.' };
  if (!yes) { if (d.unsol && co.board) co.board.conf = clamp(co.board.conf - 1, 0, 100); return { _r: 'Il DS ringrazia e chiude la porta.' + (d.unsol ? ' In società qualcuno storce il naso: erano soldi.' : '') }; }
  if (!cmCanLeave(x)) return { _r: `Non possiamo: senza ${x.cognome} resteremmo con troppo pochi giocatori nel suo ruolo.` };
  t.roster = t.roster.filter(z => z !== x);
  if (t.xi) t.xi = t.xi.map(id => id === x.id ? null : id);
  if (cm) {
    cm.budget += d.loan ? 0 : Math.round(d.fee * 0.5);
    cm.wused = Math.max(0, cm.wused - Math.round(salaryFor(club(co.job.clubId).tier, x.ovr) * (d.loan ? 0.5 : 1)));
    if (d.loan) cm.out.push(x);
    cm.log.unshift({ s: S.season, w: S.week, t: 'out', n: x.nome + ' ' + x.cognome, r: x.ruolo, d: d.loan ? 'prestito' : 'cessione', c: d.buyer, f: d.loan ? 0 : d.fee });
    delete cm.marks[x.id];
  }
  t.morale = clamp(t.morale + (x.ovr > club(co.job.clubId).str + 2 ? -3 : 0), 10, 100);
  return { _r: d.loan ? `${x.cognome} va in prestito al ${d.buyer}: rientrerà a fine stagione.` : `${x.cognome} è ceduto al ${d.buyer}. Metà dell'incasso (${eur(Math.round(d.fee * 0.5))}) torna nel tuo budget.` };
}
function cmWeek() {
  if (!cmOn()) return;
  const co = S.coach, m = cmState(), c = club(co.job.clubId), now = S.season * 60 + S.week, s = mkSess(c.tier);
  // risposte del DS
  m.req.filter(q => now - q.w >= 1).forEach(q => { cmAnswer(m, q); m.req = m.req.filter(z => z !== q); });
  // offerte per i tuoi giocatori
  if (s.open && !S.msgs.some(x => x.ev === 'cm_off' && x.state === 'open')) {
    const ev = EVENTS.find(e => e.k === 'cm_off'), t = co.team, best = t.roster.slice().sort((a, b) => b.ovr - a.ovr).slice(0, 3);
    for (const x of t.roster) {
      const mk = m.marks[x.id]; if (mk === 'inc') continue;
      const p = mk === 'vendi' || mk === 'prest' ? 0.25 : best.includes(x) ? 0.03 : 0;
      if (R() >= p) continue;
      const loan = mk === 'prest', bt = clamp(c.tier + (x.ovr > c.str + 2 ? -1 : R() < 0.5 ? 0 : 1), 0, TIERS.length - 1);
      const buyer = pick(S.clubs.filter(z => z.tier === bt && z.id !== c.id)); if (!buyer) continue;
      const fee = Math.round(playerValue(x.ovr, x.eta, c.tier) * (bt < c.tier ? 1.3 : 1) * rnd(0.75, !mk ? 1.5 : 1.1) / 500) * 500;
      spawnEvent(ev, { id: x.id, name: x.nome + ' ' + x.cognome, club: c.name, buyer: buyer.name, fee, loan, unsol: !mk });
      break;
    }
  }
  // fine stagione: tornano i prestiti (i tuoi rientrano, quelli presi in prestito ripartono)
  if (S.week === END_WEEK + 1) {
    const t = co.team, gone = t.roster.filter(x => x.loanIn), back = m.out.splice(0);
    t.roster = t.roster.filter(x => !x.loanIn).concat(back.map(x => Object.assign(x, { eta: x.eta, nuovo: 0 })));
    if (gone.length || back.length) addMsg('DS — ' + c.name, 'Fine dei prestiti', (gone.length ? 'Tornano alle loro squadre: ' + gone.map(x => x.cognome).join(', ') + '. ' : '') + (back.length ? 'Rientrano dal prestito: ' + back.map(x => x.cognome).join(', ') + '.' : ''));
  }
}
function cmView() {
  if (!cmOn()) return `<div class="card"><h2>Mercato</h2><p class="mute">Il mercato della prima squadra lo decide il direttore sportivo con il primo allenatore. Da ${S.coach.job ? 'questo incarico' : 'disoccupato'} puoi solo seguirlo dai giornali.</p></div>`;
  const co = S.coach, m = cmState(), c = club(co.job.clubId), left = cmLeft(m), ds = cmDS(c), F = SEL.cm || (SEL.cm = { r: '', a: 40, free: false, max: 0 });
  let L = m.pool.slice();
  if (F.r) L = L.filter(x => x.ruolo === F.r); if (F.a) L = L.filter(x => x.eta <= F.a); if (F.free) L = L.filter(x => x.from < 0); if (F.max) L = L.filter(x => x.fee <= left.fee);
  L.sort((a, b) => b.est - a.est);
  const rows = L.map(x => { const w1 = cmCanAsk(x, 'acq'), w2 = cmCanAsk(x, 'prest'), pend = m.req.find(q => q.id === x.id);
    return `<tr><td><b>${esc(x.nome)} ${esc(x.cognome)}</b></td><td>${ROLES[x.ruolo].name}</td><td class="n">${x.eta}</td><td>${x.from >= 0 ? esc(club(x.from).name) + ' <span class="mute">(' + TIERS[x.fromT].name + ')</span>' : '<span class="ok-t">svincolato</span>'}</td>
      <td class="n">${x.est - x.err}–${x.est + x.err}</td><td class="n">${x.fee ? eur(x.fee) : '—'}</td><td class="n">${eur(x.wage)}</td>
      <td class="n">${pend ? '<span class="mute">in attesa</span>' : `<button data-cma="${x.id}" ${w1 ? 'disabled title="' + esc(w1) + '"' : 'class="pri"'}>Chiedi al DS</button>${x.loan ? ` <button data-cmp="${x.id}" ${w2 ? 'disabled' : ''}>Prestito</button>` : ''}`}</td></tr>`; }).join('');
  const ros = co.team.roster.slice().sort((a, b) => 'PDCA'.indexOf(a.ruolo) - 'PDCA'.indexOf(b.ruolo) || b.ovr - a.ovr).map(x => `<tr><td>${esc(x.nome)} ${esc(x.cognome)}${x.loanIn ? ' <span class="pill">prestito</span>' : ''}${x.nuovo === S.season ? ' <span class="pill">nuovo</span>' : ''}</td><td>${ROLES[x.ruolo].name}</td><td class="n">${x.eta}</td><td class="n">${Math.round(x.ovr)}</td>
    <td><select data-cmm="${x.id}" style="width:auto" ${x.loanIn ? 'disabled' : ''}>${[['', 'nessuna indicazione'], ['vendi', 'in vendita'], ['prest', 'da prestare'], ['inc', 'incedibile']].map(([k, n]) => `<option value="${k}" ${(m.marks[x.id] || '') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></td></tr>`).join('');
  const log = m.log.slice(0, 15).map(x => `<tr><td class="mute">${seasonLabel(x.s)} · sett. ${x.w}</td><td>${x.t === 'in' ? '<span class="ok-t">arriva</span>' : '<span class="bad-t">parte</span>'}</td><td>${esc(x.n)} (${x.r})</td><td>${esc(x.d)}${x.c && x.c !== '—' ? ' · ' + esc(x.c) : ''}</td><td class="n">${x.f ? eur(x.f) : ''}</td></tr>`).join('');
  return `<div class="grid">
   <div class="card hl"><h3>Mercato · ${esc(c.name)}</h3><p>${mkSessTxt(c.tier)}</p><div class="kv">
     <span>Direttore sportivo</span><span>${esc(ds)}</span>
     <span>Budget cartellini</span><span><b>${eur(left.fee)}</b> <span class="mute">di ${eur(m.budget)}</span></span>
     <span>Ingaggi in più</span><span><b>${eur(left.wage)}</b> l'anno <span class="mute">di ${eur(m.wage)}</span></span>
     <span>Richieste in corso</span><span>${m.req.length ? m.req.map(q => { const x = m.pool.find(z => z.id === q.id); return x ? esc(x.cognome) + (q.kind === 'prest' ? ' (prestito)' : '') : ''; }).join(', ') : 'nessuna'}</span></div>
     <p class="mute" style="font-size:.85rem;margin:8px 0 0">Il livello è una stima: più sai leggere le partite, più è precisa. Quando vendi, metà dell'incasso torna nel budget. Le offerte per i tuoi giocatori arrivano in Posta a mercato aperto.</p></div>
   <div class="card" style="grid-column:1/-1"><h3>Cerca giocatori</h3>
     <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px">
       <select id="cmR" style="width:auto"><option value="">tutti i ruoli</option>${['P', 'D', 'C', 'A'].map(r => `<option value="${r}" ${F.r === r ? 'selected' : ''}>${ROLES[r].name}</option>`).join('')}</select>
       <select id="cmA" style="width:auto">${[40, 30, 26, 23, 21].map(a => `<option value="${a}" ${F.a === a ? 'selected' : ''}>${a === 40 ? 'ogni età' : 'fino a ' + a + ' anni'}</option>`).join('')}</select>
       <label style="width:auto;display:flex;gap:6px;align-items:center;margin:0"><input type="checkbox" id="cmF" style="width:auto" ${F.free ? 'checked' : ''}> solo svincolati</label>
       <label style="width:auto;display:flex;gap:6px;align-items:center;margin:0"><input type="checkbox" id="cmM" style="width:auto" ${F.max ? 'checked' : ''}> nel budget</label></div>
     <table class="sortable"><tr><th>Giocatore</th><th>Ruolo</th><th class="n">Età</th><th>Squadra</th><th class="n">Livello stimato</th><th class="n">Cartellino</th><th class="n">Ingaggio</th><th></th></tr>${rows || '<tr><td class="mute" colspan="8">Nessuno con questi filtri.</td></tr>'}</table></div>
   <div class="card"><h3>In uscita</h3><table><tr><th>Giocatore</th><th>Ruolo</th><th class="n">Età</th><th class="n">Liv.</th><th>Indicazione al DS</th></tr>${ros}</table></div>
   ${log ? `<div class="card"><h3>Movimenti</h3><table>${log}</table></div>` : ''}</div>`;
}
function bindCm() {
  const F = SEL.cm || (SEL.cm = {});
  if ($('#cmR')) { $('#cmR').onchange = e => { F.r = e.target.value; render(); }; $('#cmA').onchange = e => { F.a = +e.target.value; render(); }; $('#cmF').onchange = e => { F.free = e.target.checked; render(); }; $('#cmM').onchange = e => { F.max = e.target.checked ? 1 : 0; render(); }; }
  document.querySelectorAll('[data-cma]').forEach(b => b.onclick = () => { toast(cmAsk(b.dataset.cma, 'acq')); saveLocal(); render(); });
  document.querySelectorAll('[data-cmp]').forEach(b => b.onclick = () => { toast(cmAsk(b.dataset.cmp, 'prest')); saveLocal(); render(); });
  document.querySelectorAll('[data-cmm]').forEach(s => s.onchange = () => { const m = S.coach.cm; if (s.value) m.marks[s.dataset.cmm] = s.value; else delete m.marks[s.dataset.cmm]; saveLocal(); });
}
