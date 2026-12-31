/* Novanta — osservatori e mercato in uscita (V.0.15.0)
   - Osservatori veri (allenatore): nome, bravura, zona. Tre incarichi: un giocatore, il prossimo avversario
     (relazione prima della partita, squadra preparata), una ricerca (ruolo, età, zona: Nord, Centro, Sud, estero).
   - Da calciatore: gli osservatori delle altre squadre vengono a vederti; se giochi bene l'interesse cresce
     e arrivano offerte. "Chi ti segue" in Giocatore (preciso se hai un procuratore, voci se non ce l'hai).
   - Mercato in uscita (allenatore e DS): proponi un giocatore a una squadra o al miglior offerente; cessione con
     recompra e percentuale sulla rivendita; prestito secco, con diritto o con obbligo, con la quota di stipendio
     pagata da chi lo prende e il minutaggio garantito. Le affiliate accettano i prestiti con minutaggio garantito.
     I prestiti si seguono settimana per settimana (presenze, voti, crescita). */

/* ---------- osservatori dell'allenatore ---------- */
const ZONE_N = { all: 'tutta Italia', nord: 'Nord', centro: 'Centro', sud: 'Sud e isole', est: 'estero' };
function cmStaff(m) {
  const n = cmScouts(), c = club(S.coach.job.clubId);
  m.st = (m.st || []).slice(0, n);
  while (m.st.length < n) {
    const q = Math.round(clamp(8 + (8 - c.tier) * 0.9 + gauss() * 2.5, 3, 19));
    m.st.push({ id: 'os' + (++S.npcId), n: orPers(c), q, z: pick(['nord', 'centro', 'sud', TIERS[c.tier].pro ? 'est' : 'all']) });
  }
  return m.st;
}
function cmBusy(m, sid) { return (m.sc || []).some(s => s.sid === sid); }
function cmFreeScout(m, zone) {
  const l = cmStaff(m).filter(o => !cmBusy(m, o.id)); if (!l.length) return null;
  return l.sort((a, b) => (b.z === zone) - (a.z === zone) || b.q - a.q)[0];
}
// incarico: giocatore (dal Mercato), prossimo avversario, ricerca
function cmScout(id) {
  const m = cmState(), x = m.pool.find(z => z.id === id); if (!x) return '';
  m.sc = m.sc || [];
  if (x.kn >= 80) return 'Lo conosci già bene: c\'è la relazione';
  if (m.sc.some(s => s.id === id)) return 'Lo stanno già seguendo';
  const o = cmFreeScout(m, x.from >= 0 ? cmZone(club(x.from)) : 'all'); if (!o) return `I tuoi osservatori (${cmScouts()}) sono tutti impegnati`;
  const far = x.from >= 0 && (cmZone(club(x.from)) === 'est' || cmZone(club(x.from)) !== (cmZones()[o.z] ? o.z : 'all'));
  m.sc.push({ id, sid: o.id, due: S.season * 60 + S.week + 1 + (far ? 1 : 0) + (o.q < 8 ? 1 : 0) });
  return `${o.n} va a vedere ${x.cognome}: relazione in ${1 + (far ? 1 : 0) + (o.q < 8 ? 1 : 0)} settimane.`;
}
function cmScoutOpp(sid) {
  const m = cmState(), o = cmStaff(m).find(z => z.id === sid); if (!o || cmBusy(m, sid)) return 'Osservatore impegnato';
  const nx = cmNextMatch(); if (!nx) return 'Nelle prossime settimane non ci sono partite';
  m.sc.push({ t: 'opp', sid, opp: nx.opp, w: nx.w, due: S.season * 60 + Math.max(S.week + 1, nx.w - 1) });
  return `${o.n} va a vedere ${club(nx.opp).name}: relazione prima della partita.`;
}
function cmScoutSearch(sid, r, amax, zone) {
  const m = cmState(), o = cmStaff(m).find(z => z.id === sid); if (!o || cmBusy(m, sid)) return 'Osservatore impegnato';
  m.sc.push({ t: 'cerca', sid, r, amax, zone, due: S.season * 60 + S.week + 2 + (zone === 'est' ? 1 : 0) });
  return `${o.n} cerca: ${r ? ROLES[r].name.toLowerCase() : 'qualsiasi ruolo'}, fino a ${amax} anni, ${cmZoneN(zone)}. Segnalazioni tra 2-3 settimane.`;
}
function cmNextMatch() {
  const j = S.coach.job, comp = jobComp(); if (!comp) return null;
  for (let w = S.week + 1; w <= S.week + 5; w++) { const m = matchOfWeek(comp, j.clubId, w); if (m) return { opp: m.opp, w, home: m.home }; }
  return null;
}
// le relazioni (chiamata ogni settimana dal mercato)
function cmScoutWeek(m, c, now) {
  const done = (m.sc || []).filter(s => now >= s.due);
  done.forEach(s => {
    const o = cmStaff(m).find(z => z.id === s.sid) || { n: 'Il nostro osservatore', q: 10 };
    if (s.t === 'opp') {
      const oc = club(s.opp), comp = jobComp(), tb = comp ? sortedTable(comp) : [], pos = tb.findIndex(r => r.id === s.opp) + 1;
      const res = (S.myResAll || []).length ? '' : '';
      const mod = (typeof dbOn === 'function' && dbOn() && coachOfClub(s.opp, 'S') || {}).mod || oc.mod || '4-4-2';
      const str = oc.str, mine = coachTeamStr(), lines = ['Difesa', 'Centrocampo', 'Attacco'], weak = lines[Math.floor(R() * 3)], strong = lines.filter(l => l !== weak)[Math.floor(R() * 2)];
      const acc = o.q >= 14 ? 'preciso' : o.q >= 9 ? 'abbastanza preciso' : 'approssimativo';
      S.coach.team.prep = { opp: s.opp, w: s.w, b: 0.15 + o.q / 50 };
      addMsg('Osservatori — ' + c.name, 'Relazione sul prossimo avversario: ' + oc.name, `${o.n} ha visto ${oc.name} (${pos ? pos + '° in classifica' : lgName(oc)}). Giocano con il ${mod}.\n\nPunto forte: ${strong.toLowerCase()}. Punto debole: ${weak.toLowerCase()}.\n${str > mine + 2 ? 'Sono più forti di noi: meglio partire coperti e ripartire.' : str < mine - 2 ? 'Siamo più forti: possiamo fare la partita.' : 'Partita equilibrata: decidono i dettagli e i calci piazzati.'}\n\nRelazione ${acc}. La squadra sa cosa aspettarsi: un piccolo vantaggio in quella partita.`);
      return;
    }
    if (s.t === 'cerca') {
      const L = [], n = 3 + (o.q >= 12 ? 1 : 0) + (o.q >= 16 ? 1 : 0);
      const dbL = typeof dbOn === 'function' && dbOn() && typeof cmDbPick === 'function' ? cmDbPick(c, n, { r: s.r || null, zone: s.zone, amax: s.amax }) : null;   // dall'anagrafe
      for (let i = 0; i < n; i++) { const x = dbL ? (dbL[i] ? cmFromDB(dbL[i], c) : null) : cmMk(c, s.r || pick(['D', 'C', 'C', 'A', 'D']), R() < 0.15, { zone: s.zone, amax: s.amax, young: s.amax <= 21 }); if (!x) continue; x.kn = Math.min(92, 55 + o.q * 1.8); x.seg = 1; x.seg = o.n; if (s.amax <= 21) x.pot = Math.max(x.pot, x.ovr + rnd(3, 12)); L.push(x); }
      m.pool = L.concat(m.pool);
      addMsg('Osservatori — ' + c.name, 'Segnalazioni di ' + o.n, `${o.n} ti segnala ${L.length} giocatori (${s.r ? ROLES[s.r].name.toLowerCase() : 'vari ruoli'}, fino a ${s.amax} anni, ${cmZoneN(s.zone)}):\n` +
        L.map(x => `• ${x.nome} ${x.cognome}, ${x.eta} anni, ${PG[bestPos(x)].toLowerCase()}, ${x.from >= 0 ? club(x.from).name : 'svincolato'} — livello ${cmRange(x)}${x.pot > x.ovr + 4 ? ', margini di crescita' : ''}`).join('\n') + '\n\nLi trovi in cima alla lista del Mercato.', { pl: L.map(x => x.id), plk: 'cm' });
      return;
    }
    const x = m.pool.find(z => z.id === s.id); if (!x) return;
    x.kn = Math.min(95, 60 + o.q * 1.8);
    addMsg('Osservatori — ' + c.name, 'Relazione su ' + x.nome + ' ' + x.cognome, cmReport(x, o.n + ' (' + (o.q >= 14 ? 'osservatore esperto' : o.q >= 9 ? 'osservatore' : 'osservatore alle prime armi') + ')'), { pl: [x.id], plk: 'cm' });
  });
  m.sc = (m.sc || []).filter(s => now < s.due);
}
function scoutsView() {
  if (!cmOn()) return `<div class="card"><h2>Osservatori</h2><p class="mute">Gli osservatori lavorano per il primo allenatore della prima squadra.</p></div>`;
  const m = cmState(), st = cmStaff(m), nx = cmNextMatch(), F = SEL.osc || (SEL.osc = { r: '', a: 23, z: 'all' });
  const task = o => { const s = (m.sc || []).find(z => z.sid === o.id); if (!s) return '<span class="ok-t">libero</span>'; const left = s.due - (S.season * 60 + S.week);
    return (s.t === 'opp' ? 'prossimo avversario: ' + esc(club(s.opp).name) : s.t === 'cerca' ? 'ricerca ' + (s.r ? ROLES[s.r].name.toLowerCase() : 'vari ruoli') + ', ' + cmZoneN(s.zone) : 'segue ' + esc((m.pool.find(z => z.id === s.id) || {}).cognome || '?')) + ` <span class="mute">(${left <= 0 ? 'questa settimana' : left + ' sett.'})</span>`; };
  const rows = st.map(o => `<tr><td><b>${esc(o.n)}</b></td><td>${starStr(clamp(o.q / 4, 0.5, 5))}</td><td>${cmZoneN(o.z)}</td><td>${task(o)}</td>
    <td class="n" style="white-space:nowrap">${cmBusy(m, o.id) ? '' : `<button data-oo="${o.id}" ${nx ? '' : 'disabled'}>Avversario</button> <button data-oc="${o.id}" class="pri">Cerca</button>`}</td></tr>`).join('');
  const seg = m.pool.filter(x => x.seg || x.rpt).slice(0, 12).map(x => `<tr><td><b>${esc(x.nome)} ${esc(x.cognome)}</b> <span class="mute">${esc(x.seg || 'relazione')}</span></td><td>${PG_S[bestPos(x)]}</td><td class="n">${x.eta}</td><td>${x.from >= 0 ? esc(club(x.from).name) : 'svincolato'}</td><td class="n">${cmRange(x)}</td><td class="n">${x.fee ? eur(x.fee) : '—'}</td></tr>`).join('');
  return `<div class="vstack">
   <div class="card hl"><h3>Osservatori · ${esc(club(S.coach.job.clubId).name)}</h3>
    <p class="mute" style="font-size:.85rem;margin-top:0">Più un osservatore è bravo, più le sue relazioni sono precise e veloci; nella sua zona lavora meglio. Per andare a vedere un giocatore preciso usa «Osserva» nel Mercato.</p>
    <table><tr><th>Osservatore</th><th>Bravura</th><th>Zona</th><th>Incarico</th><th></th></tr>${rows}</table>
    <div class="row" style="gap:6px;margin-top:10px;flex-wrap:wrap"><span class="mute">Ricerca:</span>
     <select id="oR" style="width:auto"><option value="">tutti i ruoli</option>${['P', 'D', 'C', 'A'].map(r => `<option value="${r}" ${F.r === r ? 'selected' : ''}>${ROLES[r].name}</option>`).join('')}</select>
     <select id="oA" style="width:auto">${[19, 21, 23, 26, 30, 35].map(a => `<option value="${a}" ${F.a === a ? 'selected' : ''}>fino a ${a} anni</option>`).join('')}</select>
     <select id="oZ" style="width:auto">${Object.entries(cmZones()).map(([k, n]) => `<option value="${k}" ${F.z === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
    ${nx ? `<p class="mute" style="font-size:.85rem">Prossima partita: ${esc(club(nx.opp).name)} (settimana ${nx.w}). Una relazione sull'avversario dà un piccolo vantaggio in quella partita.</p>` : ''}</div>
   ${seg ? `<div class="card" style="grid-column:1/-1"><h3>Segnalati e relazioni</h3><table><tr><th>Giocatore</th><th>Pos.</th><th class="n">Età</th><th>Squadra</th><th class="n">Livello</th><th class="n">Cartellino</th></tr>${seg}</table></div>` : ''}</div>`;
}
function scoutsBind() {
  const F = SEL.osc || (SEL.osc = { r: '', a: 23, z: 'all' });
  if ($('#oR')) { $('#oR').onchange = e => { F.r = e.target.value; }; $('#oA').onchange = e => { F.a = +e.target.value; }; $('#oZ').onchange = e => { F.z = e.target.value; }; }
  document.querySelectorAll('[data-oo]').forEach(b => b.onclick = () => { toast(cmScoutOpp(b.dataset.oo)); saveLocal(); render(); });
  document.querySelectorAll('[data-oc]').forEach(b => b.onclick = () => { toast(cmScoutSearch(b.dataset.oc, F.r, F.a, F.z)); saveLocal(); render(); });
}

/* ---------- mercato in uscita (allenatore) ---------- */
const LOAN_F = { pre: 'Prestito secco', dr: 'Prestito con diritto di riscatto', ob: 'Prestito con obbligo di riscatto', obc: 'Prestito con obbligo di riscatto condizionato', def: 'Cessione definitiva' };
function cmAffil() { const c = club(S.coach.job.clubId); return c.affil != null && club(c.affil) ? [club(c.affil)] : []; }
// squadre adatte: per i prestiti anche categorie sotto (dove il giocatore può giocare), per le cessioni il suo livello
function destClubs(me, ovr, loan) {
  const ok = z => z.id !== me.id && (loan ? z.tier >= me.tier - 1 && z.tier <= me.tier + 3 && z.str <= ovr + 3 && z.str >= ovr - 10 : Math.abs(z.tier - me.tier) <= 2 && Math.abs(z.str - ovr) < 8);
  let l = itc().filter(ok);
  if (l.length < 4) l = itc().filter(z => z.id !== me.id).sort((a, b) => Math.abs(a.str - ovr) - Math.abs(b.str - ovr)).slice(0, 10);
  return l.sort((a, b) => b.str - a.str).slice(0, 16);
}
function cmDestList(x, loan) {
  const c = club(S.coach.job.clubId), aff = cmAffil();
  return aff.concat(destClubs(c, x.ovr, loan !== false).filter(z => !aff.includes(z)));
}
async function cmPropose(id) {
  const t = S.coach.team, x = t.roster.find(z => z.id === id); if (!x) return;
  const dests = cmDestList(x, true).concat(cmDestList(x, false).filter(z => !cmDestList(x, true).includes(z))).slice(0, 22), aff = cmAffil(), val = playerValue(x.ovr, x.eta, club(S.coach.job.clubId).tier);
  const body = `<div class="kv"><span>Giocatore</span><span><b>${esc(x.nome)} ${esc(x.cognome)}</b>, ${x.eta} anni, ${PG[bestPos(x)].toLowerCase()} · valore circa ${eur(val)}</span>
    <span>Formula</span><span><select id="pF" style="width:auto">${Object.entries(LOAN_F).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></span>
    <span>A chi</span><span><select id="pD" style="width:auto"><option value="">al miglior offerente</option>${dests.map(z => `<option value="${z.id}">${esc(z.name)} (${esc(lgName(z))})${aff.includes(z) ? ' · affiliata' : ''}</option>`).join('')}</select></span>
    <span>Stipendio (prestiti)</span><span><select id="pW" style="width:auto">${[100, 75, 50, 25, 0].map(v => `<option value="${v}">${v}% lo paga chi lo prende</option>`).join('')}</select></span>
    <span>Minutaggio (prestiti)</span><span><label style="display:flex;gap:6px;align-items:center;margin:0;width:auto"><input type="checkbox" id="pG" style="width:auto"> garantito: deve giocare titolare</label></span>
    <span>Obbligo condizionato</span><span><select id="pC" style="width:auto">${LN_CONDS.map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></span>
    <span>Durata (prestiti)</span><span><select id="pY" style="width:auto"><option value="1">fino al 30 giugno</option><option value="2">biennale</option></select></span>
    <span>Recompra / controriscatto</span><span><select id="pR" style="width:auto"><option value="0">nessuna</option>${[1.5, 2, 3].map(k => `<option value="${Math.round(val * k / 1000) * 1000}">${eur(Math.round(val * k / 1000) * 1000)}</option>`).join('')}</select></span>
    <span>% sulla rivendita</span><span><select id="pS" style="width:auto">${[0, 10, 20, 30, 50].map(v => `<option value="${v}">${v}%</option>`).join('')}</select></span></div>
    <p class="mute" style="font-size:.82rem">Più chiedi (stipendio a carico loro, minutaggio garantito, recompra, percentuale) più è difficile che accettino o meno pagano. Le affiliate accettano i prestiti con minutaggio garantito. Il DS lavora nelle settimane di mercato aperto.</p>`;
  const r = await modal('Proponi ' + esc(x.cognome), body, [['Annulla'], ['Dai mandato al DS', 'pri']], () => ({ f: $('#pF').value, cl: $('#pD').value, ws: +$('#pW').value, gm: $('#pG').checked, rb: +$('#pR').value, so: +$('#pS').value, c: lnCondParse($('#pC').value), dur: +$('#pY').value || 1 }));
  if (r.i !== 1) return;
  const m = cmState(), d = r.data; if (d.f !== 'obc') d.c = null; if (d.f === 'def') d.dur = 1; if (d.f === 'pre') d.rb = 0; d.cl = d.cl === '' ? null : +d.cl; d.since = S.season * 60 + S.week;
  (m.dest = m.dest || {})[x.id] = d; m.marks[x.id] = d.f === 'def' ? 'vendi' : 'prest';
  toast(`Mandato al DS: ${LOAN_F[d.f].toLowerCase()}${d.cl != null ? ' → ' + club(d.cl).name : ''}.`); saveLocal(); render();
}
// l'offerta per un giocatore con il mandato (chiamata da cmWeek): null se nessuno risponde, {} se c'è un rifiuto già comunicato
function cmDestOffer(m, x, c) {
  const d = m.dest && m.dest[x.id]; if (!d) return null;
  if (R() > 0.45) return null;
  const aff = cmAffil().map(z => z.id), loan = d.f !== 'def';
  const pool = d.cl != null ? [club(d.cl)] : cmDestList(x, loan);
  const b = pick(pool); if (!b) return null;
  const isA = aff.includes(b.id), lv = x.ovr - b.str;
  // condizioni: chi lo prende valuta se gli serve e quanto gli costa
  let why = '';
  if (loan && d.gm && !isA && lv < -3) why = `non gli garantiscono il posto da titolare: per loro ${x.cognome} non è all'altezza`;
  else if (loan && !isA && d.ws >= 75 && lv < -3) why = `non vogliono pagargli il ${d.ws}% dello stipendio`;
  else if (!loan && lv < -5) why = 'non è del loro livello';
  else if (!isA && R() < (d.ws / 100) * 0.25 + (d.gm ? 0.15 : 0) + (d.rb ? 0.1 : 0) + d.so / 250) why = 'le condizioni sono troppo pesanti';
  if (why) { if (d.cl != null) { addMsg('DS — ' + c.name, 'No di ' + b.name + ' per ' + x.cognome, `${b.name}: ${why}. Proviamo con un'altra squadra?`); delete m.dest[x.id]; } return {}; }
  const V = playerValue(x.ovr, x.eta, c.tier) * (b.tier < c.tier ? 1.2 : 1);
  const fee = d.f === 'def' ? Math.round(V * rnd(0.8, 1.05) * (1 - d.so / 300) * (d.rb ? 0.92 : 1) / 500) * 500 : d.f === 'pre' ? 0 : Math.round(V * rnd(0.05, 0.12) / 500) * 500;
  const risc = d.f !== 'def' && d.f !== 'pre' ? Math.round(V * rnd(0.8, 1.05) / 500) * 500 : 0;
  return { b, fee, risc, d };
}
// prestiti in corso: presenze, voti, crescita (ogni settimana di campionato)
function cmLoanWeek(m) {
  (m.out || []).forEach(x => {
    const l = x.ln; if (!l || S.week < 2 || S.week > END_WEEK - 1) return;
    const b = club(l.cl); if (!b) return;
    const nowW = S.season * 60 + S.week, share = l.gm ? 0.92 : l.push && l.push >= nowW ? 0.85 : clamp(0.5 + (x.ovr - b.str) / 7, 0.06, 0.95);
    l.wk = (l.wk || 0) + 1;
    if (l.wk >= 6 && l.wk % 6 === 0 && l.p / l.wk < 0.4) addMsg('Osservatori', 'Prestito: ' + x.cognome + ' gioca poco', `${x.nome} ${x.cognome} ${lwA(b.name, 'al')} ha giocato ${l.p} partite su ${l.wk}${l.gm ? ', nonostante il minutaggio garantito' : ''}. Dal Mercato (prestiti) puoi chiamare la società.`);
    if (R() < share) {
      l.p++; const v = Math.round(clamp(6.1 + (x.ovr - b.str) / 12 + gauss() * 0.55, 4.5, 9) * 2) / 2; l.v.push(v); if (l.v.length > 40) l.v.shift();
      if (R() < { P: 0, D: 0.04, C: 0.1, A: 0.3 }[x.ruolo]) l.g++;
    }
    const pot = x.pot || x.ovr + Math.max(0, 23 - x.eta) * 1.5;
    if (x.eta <= 23 && pot > x.ovr) x.ovr = Math.round((x.ovr + (pot - x.ovr) * 0.007 * (share > 0.6 ? 1.6 : share > 0.3 ? 0.9 : 0.3)) * 100) / 100;
  });
}
// fine stagione: rientro, riscatto con diritto (se ha giocato bene) o con obbligo
function cmLoanEnd(m, c) {
  const back = [], lines = [], keep = [];
  (m.out || []).forEach(x => {
    const l = x.ln || { p: 0, v: [], g: 0, f: 'pre', o0: x.ovr }, avg = l.v.length ? l.v.reduce((a, b) => a + b, 0) / l.v.length : null, gr = x.ovr - (l.o0 || x.ovr), b = club(l.cl);
    const st = `${x.cognome} (${b ? b.name : '?'}): ${l.p} presenze${l.g ? ', ' + l.g + ' gol' : ''}${avg ? ', media ' + avg.toFixed(2) : ''}${gr > 0.3 ? ', è cresciuto (+' + gr.toFixed(1) + ')' : ''}`;
    if (l.u != null && l.u > S.season) { keep.push(x); lines.push(st + ' → resta in prestito anche la prossima stagione (biennale).'); l.p = 0; l.g = 0; l.v = []; return; }
    const met = l.f !== 'obc' || lnCondMet(l.c, l.cl, l.p, l.g);
    if (l.f === 'obc') lines.push(`${x.cognome}: obbligo di riscatto ${lnCondTxt(l.c)} — ${met ? 'condizione raggiunta' : 'condizione non raggiunta'}.`);
    if (l.f === 'ob' || (l.f === 'obc' && met) || (l.f === 'dr' && avg && avg >= 6.4 && R() < 0.6)) {
      if (l.rb) (m.sold = m.sold || []).push({ n: x.nome + ' ' + x.cognome, x: Object.assign({}, x, { ln: undefined }), cl: l.cl, rb: l.rb, rbv: l.rb, so: 0, s: S.season, ovr: x.ovr, o0: x.ovr, eta: x.eta, pot: x.pot || x.ovr }); if (typeof coachDbOut === 'function') coachDbOut(x, l.cl, 'riscatto'); { const q = Math.round((l.risc || 0) * CM_SHARE); m.budget += q; m.inc = (m.inc || 0) + q; } m.log.unshift({ s: S.season, w: S.week, t: 'out', n: x.nome + ' ' + x.cognome, r: x.ruolo, d: 'riscattato', c: b ? b.name : '', f: l.risc || 0 }); lines.push(st + ` → riscattato per ${eur(l.risc || 0)}.`); return; }
    delete x.ln; x.nuovo = 0; back.push(x); lines.push(st + ' → rientra.');
  });
  m.out = keep;
  return { back, lines };
}
// cessioni passate: recompra e percentuale sulla rivendita
function cmSoldWeek(m, c) {
  if (S.week !== JULY_W + 1) return;
  (m.sold || []).forEach(o => {
    o.eta++; if (o.eta <= 24 && o.pot > o.ovr) o.ovr = Math.min(o.pot, o.ovr + rnd(0.5, 2.5)); else if (o.eta > 30) o.ovr -= rnd(0, 1.5);
    o.rbv = o.rb ? Math.round(o.rb * (1 + Math.max(0, o.ovr - o.o0) / 20) / 1000) * 1000 : 0;
    if (o.so && !o.resold && R() < (o.eta <= 24 ? 0.25 : 0.12)) {
      o.resold = 1; const fee = Math.round(playerValue(o.ovr, o.eta, c.tier) * rnd(0.8, 1.6) / 1000) * 1000, q = Math.round(fee * o.so / 100);
      { const qq = Math.round(q * CM_SHARE); m.budget += qq; m.inc = (m.inc || 0) + qq; }
      addMsg('DS — ' + c.name, 'Rivenduto ' + o.n + ': arriva la nostra percentuale', `${o.n}, che avevamo ceduto a ${club(o.cl).name}, è stato rivenduto per ${eur(fee)}. Il ${o.so}% è nostro: ${eur(q)} (il 70% torna nel tuo budget).`);
    }
  });
  m.sold = (m.sold || []).filter(o => S.season - o.s <= 4 && !(o.resold && !o.rb));
}
function cmBuyBack(i) {
  const m = cmState(), o = m.sold[i], c = club(S.coach.job.clubId); if (!o || !o.rb) return '';
  if (!mkSess(c.tier).open) return 'Mercato chiuso: la recompra si esercita a mercato aperto';
  const left = cmLeft(m); if (o.rbv > left.fee) return `Servono ${eur(o.rbv)}: a budget ne hai ${eur(left.fee)}`;
  m.spent += o.rbv; const x = Object.assign({}, o.x, { ovr: o.ovr, eta: o.eta, inj: 0, pres: 0, gol: 0, nuovo: S.season, id: 'n' + (++S.npcId) });
  S.coach.team.roster.push(x); m.sold.splice(i, 1);
  m.log.unshift({ s: S.season, w: S.week, t: 'in', n: x.nome + ' ' + x.cognome, r: x.ruolo, d: 'recompra', c: club(o.cl).name, f: o.rbv });
  if (typeof coachDbSync === 'function') coachDbSync();
  return `${x.cognome} torna da noi: recompra esercitata per ${eur(o.rbv)}.`;
}
function cmOutHTML(m) {
  const aff = cmAffil(), out = (m.out || []), sold = (m.sold || []).filter(o => o.rb || o.so);
  const lo = out.map(x => { const l = x.ln || {}, avg = l.v && l.v.length ? (l.v.reduce((a, b) => a + b, 0) / l.v.length).toFixed(2) : '—', gr = x.ovr - (l.o0 || x.ovr);
    return `<tr><td><b>${esc(x.cognome)}</b> <span class="mute">${x.eta} anni</span></td><td>${esc((club(l.cl) || {}).name || '?')}</td><td>${esc(lnDesc(Object.assign({}, l, { ws: null })))}${l.gm ? ' · minutaggio garantito' : ''}</td><td class="n">${l.ws != null ? l.ws + '%' : '—'}</td><td class="n">${l.p || 0}</td><td class="n">${avg}</td><td class="n ${gr > 0.3 ? 'ok-t' : ''}">${gr > 0.05 ? '+' + gr.toFixed(1) : '—'}</td><td>${l.push && l.push >= S.season * 60 + S.week ? '<span class="ok-t">più spazio</span>' : `<button data-cmlw="${esc(String(x.id))}">Chiama</button>`}</td></tr>`; }).join('');
  const so = sold.map((o, i) => `<tr><td><b>${esc(o.n)}</b></td><td>${esc(club(o.cl).name)}</td><td class="n">${o.rb ? eur(o.rbv || o.rb) : '—'}</td><td class="n">${o.so ? o.so + '%' : '—'}${o.resold ? ' (già incassata)' : ''}</td><td class="n">${o.rb ? `<button data-rb="${m.sold.indexOf(o)}">Esercita recompra</button>` : ''}</td></tr>`).join('');
  return `<div class="card"><h3>Società affiliate</h3>${aff.length ? aff.map(z => `<p style="margin:4px 0">${crest(z)} <a class="lnk" data-lc="${z.id}">${esc(z.name)}</a> · ${esc(lgName(z))} — accetta i tuoi giovani in prestito con minutaggio garantito</p>`).join('') : '<p class="mute">Nessuna affiliata. Puoi chiederne una alla società in «Richieste alla società».</p>'}</div>
   ${lo ? `<div class="card"><h3>I nostri in prestito</h3><table><tr><th>Giocatore</th><th>Squadra</th><th>Formula</th><th class="n">Stipendio a loro</th><th class="n">Pres</th><th class="n">Media</th><th class="n">Crescita</th><th>Controllo</th></tr>${lo}</table></div>` : ''}
   ${so ? `<div class="card"><h3>Ceduti con recompra o percentuale</h3><table><tr><th>Giocatore</th><th>Oggi al</th><th class="n">Recompra</th><th class="n">% rivendita</th><th></th></tr>${so}</table></div>` : ''}`;
}

/* ---------- DS (dirigente): mandato, condizioni, recompra ---------- */
async function mkPropose(id) {
  const x = DB.pl[id], mine = mkMine(), me = club(mine); if (!x) return;
  const aff = me.affil != null && club(me.affil) ? [club(me.affil)] : [];
  const dests = aff.concat(destClubs(me, x.ovr, true).concat(destClubs(me, x.ovr, false)).filter((z, i, a) => !aff.includes(z) && a.indexOf(z) === i).slice(0, 22));
  const val = mkValue(x);
  const body = `<div class="kv"><span>Giocatore</span><span><b>${esc(mkNm(x))}</b>, ${plEta(x)} anni · valore circa ${eur(val)}</span>
    <span>Formula</span><span><select id="pF" style="width:auto">${Object.entries(LOAN_F).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></span>
    <span>A chi</span><span><select id="pD" style="width:auto"><option value="">al miglior offerente</option>${dests.map(z => `<option value="${z.id}">${esc(z.name)} (${esc(lgName(z))})${aff.includes(z) ? ' · affiliata' : ''}</option>`).join('')}</select></span>
    <span>Stipendio (prestiti)</span><span><select id="pW" style="width:auto">${[100, 75, 50, 25, 0].map(v => `<option value="${v}">${v}% lo paga chi lo prende</option>`).join('')}</select></span>
    <span>Minutaggio (prestiti)</span><span><label style="display:flex;gap:6px;align-items:center;margin:0;width:auto"><input type="checkbox" id="pG" style="width:auto"> garantito</label></span>
    <span>Obbligo condizionato</span><span><select id="pC" style="width:auto">${LN_CONDS.map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></span>
    <span>Durata (prestiti)</span><span><select id="pY" style="width:auto"><option value="1">fino al 30 giugno</option><option value="2">biennale</option></select></span>
    <span>Recompra / controriscatto</span><span><select id="pR" style="width:auto"><option value="0">nessuna</option>${[1.5, 2, 3].map(k => `<option value="${Math.round(val * k / 1000) * 1000}">${eur(Math.round(val * k / 1000) * 1000)}</option>`).join('')}</select></span>
    <span>% sulla rivendita</span><span><select id="pS" style="width:auto">${[0, 10, 20, 30, 50].map(v => `<option value="${v}">${v}%</option>`).join('')}</select></span></div>`;
  const r = await modal('Proponi ' + esc(mkNm(x)), body, [['Annulla'], ['Metti sul mercato', 'pri']], () => ({ f: $('#pF').value, cl: $('#pD').value, ws: +$('#pW').value, gm: $('#pG').checked, rb: +$('#pR').value, so: +$('#pS').value, c: lnCondParse($('#pC').value), dur: +$('#pY').value || 1 }));
  if (r.i !== 1) return;
  const m = MK(), d = r.data; if (d.f !== 'obc') d.c = null; if (d.f === 'def') d.dur = 1; if (d.f === 'pre') d.rb = 0; d.cl = d.cl === '' ? null : +d.cl;
  (m.dest = m.dest || {})[x.id] = d; m.sale[x.id] = d.f === 'def' ? 'v' : 'p';
  toast('Giocatore proposto: le offerte arrivano a mercato aperto.'); saveLocal(); render();
}
// recompra: il giocatore torna (dal mercato del DS)
function mkBuyBack(id) {
  const x = DB.pl[id], mine = mkMine(); if (!x || !x.rb || x.rb.o !== mine) return '';
  if (!mkSess(club(mine).tier).open) return 'Mercato chiuso';
  const b = mkBudget(); if (b.tr < x.rb.v) return `Servono ${eur(x.rb.v)} di budget trasferimenti`;
  b.tr -= x.rb.v; const v = x.rb.v; delete x.rb; dbMove(x, mine, 'recompra'); x.ct = 3; DB._idx = null;
  return `${mkNm(x)} torna da noi: recompra esercitata per ${eur(v)}.`;
}
function mkOutHTML() {
  const mine = mkMine(), me = club(mine), aff = me.affil != null && club(me.affil) ? club(me.affil) : null;
  const rb = Object.values(DB.pl).filter(x => (x.rb && x.rb.o === mine) || (x.so && x.so[0] === mine && x.cl !== mine));
  return `<div class="card"><h3>Società affiliata</h3>${aff ? `<p>${crest(aff)} <a class="lnk" data-lc="${aff.id}">${esc(aff.name)}</a> · ${esc(lgName(aff))} — accetta i tuoi giovani in prestito con minutaggio garantito</p>` : `<p class="mute">Nessuna affiliata.</p><button id="mkAff">Cerca un'affiliazione</button>`}</div>
   ${rb.length ? `<div class="card"><h3>Ceduti con recompra o percentuale</h3><table><tr><th>Giocatore</th><th>Oggi al</th><th class="n">Recompra</th><th class="n">% rivendita</th><th></th></tr>${rb.map(x => `<tr><td>${mkPlLink(x)}</td><td>${x.cl >= 0 ? esc(club(x.cl).name) : 'svincolato'}</td><td class="n">${x.rb && x.rb.o === mine ? eur(x.rb.v) : '—'}</td><td class="n">${x.so && x.so[0] === mine ? x.so[1] + '%' : '—'}</td><td>${x.rb && x.rb.o === mine ? `<button data-mrb="${x.id}">Esercita recompra</button>` : ''}</td></tr>`).join('')}</table></div>` : ''}`;
}
function mkAffiliate() {
  const mine = mkMine(), me = club(mine); if (me.affil != null) return '';
  const e = S.exec; if ((e.affT || -99) > S.season * 60 + S.week - 26) return 'Ci hai già provato da poco';
  e.affT = S.season * 60 + S.week;
  const pro = TIERS[me.tier].pro, l = itc().filter(z => z.id !== mine && z.affil == null && (pro ? z.tier >= me.tier + 2 && z.tier <= me.tier + 4 : z.tier < me.tier && z.tier >= Math.max(0, me.tier - 3)));
  if (!l.length || R() > 0.55 + (e.attrs.net || 10) / 60) return 'Nessun club per ora: riprova tra qualche mese.';
  const a = pick(l.sort((x, y) => cityDist(x, me) - cityDist(y, me)).slice(0, 6)); me.affil = a.id; me.youth = clamp(me.youth + 1, 5, 95);
  return `Accordo di affiliazione con ${a.name} (${lgName(a)}).`;
}

/* ---------- il calciatore: chi ti osserva ---------- */
function scoutMeWeek() {
  const p = S.player, lu = S.lastLineup; if (!p || !['senior', 'youth', 'free'].includes(p.status)) return;
  const sc = p.scouts || (p.scouts = {});
  // l'interesse cala piano se non ti vedono
  if (S.week % 4 === 0) Object.keys(sc).forEach(k => { sc[k].i = Math.max(0, sc[k].i - 4); if (sc[k].i <= 0) delete sc[k]; });
  if (!lu || lu.week !== S.week || lu.season !== S.season || !lu.played) return;
  const rec = S.myRes[S.myRes.length - 1]; if (!rec || !rec.played || rec.voto == null) return;
  const c = myClub(), o = ovr(), age = ageFloat();
  const youth = p.status === 'youth';
  if (R() > (youth ? 0.22 : 0.28) * (1 + (p.rep || 0) / 80)) return;
  const euOk = x => !x.nat || (age >= 16 && typeof FXN !== 'undefined' && FXN[x.nat] && FXN[x.nat].ue && FXL[x.lg] && FXL[x.lg].lv === 0);   // V.0.25.5: all'estero a 16-17 anni solo nell'Unione Europea
  const pool = S.clubs.filter(x => x.id !== c.id && (youth ? (x.parent == null && x.youth > c.youth + 1 && (age >= 16 || cityDist(x, c) < 25) && euOk(x)) : (x.str > c.str - 1 && x.str < o + 7 && (!x.nat || age >= 18))));
  if (!pool.length) return;
  const x = youth ? pick(pool.sort((a, b) => (sc[b.id] ? 1 : 0) - (sc[a.id] ? 1 : 0)).slice(0, 12)) : wlSeen(pool, sc); if (!x) return;   // V.0.143.0: chi ti osserva dipende dal peso del tuo campionato
  const e = sc[x.id] || (sc[x.id] = { i: 0, n: 0 }), was = e.i;
  e.n++; e.i = clamp(e.i + (rec.voto - 6.1) * 14 + (rec.g || 0) * 6, 0, 100); e.last = S.season * 60 + S.week;
  const a = typeof agentOf === 'function' && agentOf();
  const nowW = S.season * 60 + S.week, first = e.n === 1 && rec.voto >= 6.5 && !(S.scMsgW && nowW - S.scMsgW < 12);   // V.0.84.0: «c'era un osservatore» al massimo una volta ogni tre mesi
  if (first) S.scMsgW = nowW;
  if (first || (was < 60 && e.i >= 60)) addMsg(a ? 'Procuratore — ' + a.n : 'Voci di spogliatoio', e.i >= 60 ? x.name + ' fa sul serio' : 'In tribuna c\'era un osservatore',
    e.i >= 60 ? `${x.name} (${lgName(x)}${x.nat && typeof natOf === 'function' && natOf(x) ? ', ' + natOf(x).paese : ''}) ti ha fatto osservare più volte: il loro osservatore ha scritto relazioni molto buone. ${a ? 'Mi hanno chiamato: se continui così, alla prossima finestra di mercato arriva l\'offerta.' : 'Si dice che possa arrivare un\'offerta.'}`
      : `${a ? 'Ti segnalo che' : 'Pare che'} domenica in tribuna ci fosse un osservatore di ${x.name} (${lgName(x)}${x.nat && typeof natOf === 'function' && natOf(x) ? ', ' + natOf(x).paese : ''}). ${rec.voto >= 6.5 ? 'Hai fatto una bella partita: ha preso appunti.' : 'Non è stata la tua partita migliore.'}`);
  // interesse alto + mercato aperto: arriva l'offerta
  scOfferNow(x, e);
}
function scOfferNow(x, e) {
  const p = S.player, o = ovr(), age = ageFloat(), youth = p.status === 'youth';
  if (e.i >= 75 && !e.off && typeof mkSess === 'function' && (mkSess(x.tier).open || p.status === 'free')) {
    e.off = 1; e.i = 45;
    if (youth) addMsg('Osservatori — ' + x.name, 'Ti vogliono nel loro settore giovanile', `Dopo averti seguito per settimane, ${x.name} ti offre un posto nel suo settore giovanile.`, { type: 'offer', state: 'open', offer: { clubId: x.id, kind: 'youth' }, exp: S.week + 4 });
    else {
      const years = age < 24 ? rint(2, 4) : rint(1, 3), sal = Math.round(salaryFor(Math.min(x.tier, 8), o) * (typeof fxSal === 'function' ? fxSal(x) : 1) * rnd(0.95, 1.2) / 100) * 100;
      if (!(typeof pOfferRoute === 'function' && pOfferRoute(x, years, sal)))
        addMsg('Direttore sportivo — ' + x.name, 'Offerta di contratto: ' + x.name, `Ti abbiamo seguito a lungo: ${x.name} (${lgName(x)}) ti offre ${years} ${years > 1 ? 'anni' : 'anno'} a ${eur(sal)} a stagione.`, { type: 'offer', state: 'open', offer: { clubId: x.id, kind: 'senior', years, salary: sal, k: rnd(0.95, 1.1) }, exp: S.week + 3 });
    }
  }
}
function scoutMeHTML() {
  const p = S.player, sc = p.scouts; if (!sc || !Object.keys(sc).length) return '';
  const a = typeof agentOf === 'function' && agentOf();
  const l = Object.entries(sc).map(([id, e]) => ({ c: club(+id), e })).filter(o => o.c).sort((a, b) => b.e.i - a.e.i).slice(0, 8);
  const lab = i => i >= 75 ? 'pronta a fare un\'offerta' : i >= 50 ? 'è venuta a vederti più volte' : i >= 25 ? 'si è informata su di te' : 'ti segue';   // V.0.25.3: livelli di interesse
  return `<div class="card"><h3>Chi ti segue</h3>${a ? '' : '<p class="mute" style="font-size:.82rem;margin-top:0">Senza procuratore sono solo voci: con un procuratore sapresti esattamente chi e quanto.</p>'}
    <div class="scl">${l.map(o => `<div class="scl-r">${crest(o.c)}<div class="scl-n"><a class="lnk" data-lc="${o.c.id}">${esc(o.c.name)}</a><span class="mute">${esc(lgName(o.c))}${o.c.nat && typeof natOf === 'function' && natOf(o.c) ? ' · ' + esc(natOf(o.c).paese) : ''}</span></div>
      <div class="scl-i">${a ? starStr(o.e.i >= 75 ? 4 : o.e.i >= 50 ? 3 : o.e.i >= 25 ? 2 : 1) : ''}<span>${lab(o.e.i)}</span>${o.e.n ? `<span class="mute">visto ${o.e.n} ${o.e.n > 1 ? 'volte' : 'volta'}${o.e.ag ? ' · sentita dal procuratore' : ''}</span>` : ''}</div>
      ${ageNow() >= 16 && o.c.id !== p.clubId ? `<div class="scl-b"><button data-scx="${o.c.id}:vel" title="In modo discreto">Fatti sentire</button><button data-scx="${o.c.id}:esp" title="In modo esplicito">Contattali</button></div>` : ''}</div>`).join('')}</div>
    <p class="mute" style="font-size:.78rem">«Fatti sentire»: un like, un messaggio a un ex compagno che gioca lì, ti fai vedere a una loro partita (discreto). «Contattali»: chiami tu il direttore sportivo (o lo fa il procuratore): l'interesse sale di più, ma la tua società può venirlo a sapere.<br>Livelli: ti segue ★ · si è informata ★★ · è venuta a vederti più volte ★★★ · pronta a fare un'offerta ★★★★.</p></div>`;
}

/* ---------- il vivaio della tua società (Primavera / Juniores): promozioni e aggregazioni ---------- */
function cmViv(m) {
  // V.0.25.0: il vivaio è la Primavera/Juniores vera del settore giovanile (gli stessi ragazzi in tutte le modalità)
  const cid = S.coach.job.clubId, c = club(cid);
  if (typeof ytOn === 'function' && ytOn() && ytType(c)) { ytWake(cid); const k = ytCats(c)[0][0], agg = new Set(S.coach.team.roster.filter(x => x.yAgg).map(x => x.yAgg));
    return ytTeam(cid, k).filter(d => !agg.has(d.id)).map(d => Object.assign(dbToCoach(d), { id: 'y' + d.id, yid: d.id })); }
  return [];
}
function cmVivWeek(m) { }
function cmPromote(id, temp) {
  const x = cmViv(cmState()).find(z => z.id === id); if (!x) return '';
  return ytPromote(x.yid, temp);
}
// gli aggregati tornano nel vivaio dopo la partita
function cmAggBack(m) {
  const t = S.coach.team, now = S.season * 60 + S.week, back = t.roster.filter(x => x.agg && x.agg <= now);
  if (!back.length) return;
  t.roster = t.roster.filter(x => !back.includes(x)); if (t.xi) t.xi = t.xi.map(i => back.some(b => b.id === i) ? null : i);
  back.forEach(x => m.log.unshift({ s: S.season, w: S.week, t: 'out', n: x.nome + ' ' + x.cognome, r: x.ruolo, d: 'torna nel vivaio', c: '—', f: 0 }));
}
function cmVivHTML(m) {
  const v = cmViv(m).slice().sort((a, b) => 'PDCA'.indexOf(a.ruolo) - 'PDCA'.indexOf(b.ruolo) || b.ovr - a.ovr), c = club(S.coach.job.clubId);
  const agg = S.coach.team.roster.filter(x => x.agg);
  return `<div class="card"><h3>Il nostro vivaio · ${esc(c.name)}</h3>
    <p class="mute" style="font-size:.85rem;margin-top:0">I ragazzi della Primavera/Juniores, quelli veri del settore giovanile (tutte le squadre nella pagina Settore giovanile). «Promuovi» lo porta in prima squadra con un contratto; «Aggrega» lo convoca per una partita (per un'emergenza) e poi torna nel vivaio. A fine stagione chi esce dall'età sale in prima squadra se è all'altezza, altrimenti lascia il club.</p>
    ${agg.length ? `<p>Aggregati adesso: ${agg.map(x => esc(x.cognome)).join(', ')} (tornano nel vivaio dopo la partita).</p>` : ''}
    <table><tr><th>Ragazzo</th><th>Pos.</th><th class="n">Età</th><th class="n">Livello</th><th>Da noi oggi</th><th></th></tr>
    ${v.map(x => `<tr><td><b>${esc(x.nome)} ${esc(x.cognome)}</b></td><td>${posLab(x)}</td><td class="n">${x.eta}</td><td class="n">${starStr(clamp((x.ovr - c.str) / 3.5 + 3, 0.5, 5))}${x.pot > x.ovr + 6 ? ' <span class="ok-t" title="Margini di crescita">↗</span>' : ''}</td><td>${starTxt(x.ovr, c)}</td>
      <td class="n" style="white-space:nowrap"><button data-vag="${x.id}">Aggrega</button> <button data-vpr="${x.id}" class="pri">Promuovi</button></td></tr>`).join('')}</table></div>`;
}

// V.0.26.2: l'allenatore chiama la società dove ha mandato un suo giocatore in prestito
function cmLwCall(id) {
  const m = cmState(), x = (m.out || []).find(z => String(z.id) === String(id)); if (!x || !x.ln) return '';
  const now = S.season * 60 + S.week, b = club(x.ln.cl); if (x.ln.lwc && now - x.ln.lwc < 6) return 'Hai chiamato da poco';
  x.ln.lwc = now;
  if (R() < (x.ln.gm ? 0.85 : 0.6)) { x.ln.push = now + 6; addMsg('DS — ' + b.name, 'Avrà più spazio', `${x.nome} ${x.cognome} giocherà di più nelle prossime settimane.`); return lwA(b.name, 'Il') + ' gli darà più spazio'; }
  addMsg('DS — ' + b.name, 'Decide il mister', `Il mister fa le sue scelte: per ora ${x.cognome} parte dietro.`); return lwA(b.name, 'Il') + ' non promette niente';
}
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('[data-cmlw]'); if (!b) return; toast(cmLwCall(b.dataset.cmlw)); saveLocal(); render(); });

/* V.0.37.0: il calciatore cerca la società che lo segue, in modo velato o esplicito */
function scContact(id, how) {
  const p = S.player, sc = p.scouts || {}, e = sc[id], x = club(id), now = bondNow(), a = typeof agentOf === 'function' && agentOf(), c = myClub(); if (!e || !x) return '';
  if (e.cc && now - e.cc < 8) return 'Ti sei già fatto sentire da poco: aspetta qualche settimana';
  e.cc = now;
  if (how === 'vel') {
    e.i = clamp(e.i + rint(6, 14), 0, 100);
    const leak = c && R() < 0.12; if (leak) { p.fid = clamp(p.fid - 2, 0, 100); addMsg('Voci di spogliatoio', 'Qualcuno ha notato', `In società hanno notato che metti like ai post di ${x.name}. Nessuno ti ha detto niente, ma il mister ti guarda storto.`); }
    return pick([`Un messaggio a un ex compagno che gioca nel ${x.name}: «Parlate bene di me».`, `Domenica sei andato a vedere il ${x.name} in tribuna: qualcuno ti ha riconosciuto.`, `Un like qua, un commento là: al ${x.name} se ne sono accorti.`]) + ' (interesse in crescita)';
  }
  const warm = e.i >= 25, open = mkSess(x.tier).open || p.status === 'free';
  e.i = clamp(e.i + (warm ? rint(18, 30) : rint(4, 10)), 0, 100);
  let r = a ? `${a.n} ha chiamato il direttore sportivo del ${x.name}` : `Hai chiamato tu il direttore sportivo del ${x.name}`;
  r += warm ? ': «Ci interessa, ne parliamo presto».' : ': «Grazie, ti terremo presente». Non sembra una priorità.';
  if (c && p.status === 'senior' && R() < (a ? 0.3 : 0.5)) { p.fid = clamp(p.fid - 5, 0, 100); if (typeof spAdd === 'function') spAdd(-2); addMsg('Direttore sportivo — ' + c.name, 'Abbiamo saputo della telefonata', `Ci è arrivata voce che hai contattato il ${x.name}. Sei sotto contratto con noi: queste cose si fanno parlando prima con la società. Il mister non l'ha presa bene.`); r += ' La tua società lo è venuta a sapere.'; }
  if (open) scOfferNow(x, e); else if (e.i >= 75) r += ' L\'offerta può arrivare quando si apre il mercato.';
  return r;
}
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-scx]'); if (!b) return; const [id, how] = b.dataset.scx.split(':'); toast(scContact(+id, how)); saveLocal(); render(); });
