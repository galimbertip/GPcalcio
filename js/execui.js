/* GPverse — Novanta — interfaccia della carriera da dirigente (V.0.4.0) */
'use strict';

const XVIEWS = {}, XBIND = {};
function execMenu() {
  const j = S.exec.job, r = j ? j.role : null, m = S.agency ? [['home', 'Panoramica'], ['posta', 'Posta'], ['agenzia', 'Agenzia']] : [['home', 'Panoramica'], ['posta', 'Posta'], ['lavoro', 'Lavoro'], ['diploma', 'Diploma DS']];
  if (r === 'ds' || r === 'dt') m.push(['rosa', 'Rosa e contratti'], ['mercato', 'Cerca giocatori'], ['trattative', 'Trattative'], ['osservatori', 'Osservatori'], ['mister', 'Il mister'], ['staff', 'Staff tecnico'], ['mstor', 'Mercato della società']);
  if (r === 'rsg' || r === 'dt' || r === 'ds' || r === 'pres') m.push(['vivaio', 'Settore giovanile']);
  if (r === 'oss') m.push(['osserva', 'Osservazione']);
  if (r === 'pres') { m.splice(m.findIndex(x => x[0] === 'diploma'), 1); m.push(['bilancio', 'Bilancio'], ['stadio', 'Stadio e tifosi'], ['pstaff', 'Allenatore e DS'], ['psquadra', 'Squadra'], ['mstor', 'Mercato della società']); }
  return m.concat([['cal', 'Calendario'], ['partita', 'Partita'], ['comp', 'Competizione'], ['mondo', 'Campionati'], ['hof', 'Hall of Fame'], ['naz', 'Nazionali'], ['vita', 'Vita'], ['patr', 'Patrimonio'], ['social', 'Social'], ['carriera', 'Carriera'], ['salva', '☰ Menu']]);
}
function renderExec() {
  const p = S.player, e = S.exec, j = e.job, c = j ? club(j.clubId) : null, unread = S.msgs.filter(m => !m.read).length;
  const menu = execMenu();
  if (!menu.some(([k]) => k === VIEW)) VIEW = 'home';
  $('#top').innerHTML = `${logoHTML()}
    <div class="club">${crest(c)}<div><b>${esc(p.nome)} ${esc(p.cognome)}</b><br><span class="mute" style="font-size:.8rem">${j ? esc(EROLE[j.role]) + ' · ' + esc(c.name) : 'Dirigente senza incarico'}</span></div></div>
    <div class="date">${fmtDate(flowDate())}${typeof wxTop === 'function' ? wxTop() : ''}<br><small>${seasonTop()}${mkMine() != null && mkSess(club(mkMine()).tier).open ? ' · mercato aperto' : ''}</small></div>
    ${contHTML()}`;
  $('#side').innerHTML = menu.map(([k, n]) => sideBtn(k, n, unread)).join('');
  document.querySelectorAll('#side button').forEach(b => b.onclick = () => { VIEW = b.dataset.v; SEL = {}; render(); });
  $('#cont').onclick = cont;
  const v = XVIEWS[VIEW] || VIEWS[VIEW];
  $('#view').innerHTML = v();
  const b = XBIND[VIEW] || (XVIEWS[VIEW] ? null : BIND[VIEW]);
  if (b) b();
  $('#view').scrollTop = 0;
  if (typeof reapplySorts === 'function') reapplySorts();
}
const starsOf = v => starStr(clamp(v / 20, 0.5, 5));
function rangeStars(lo, hi) { return `${starStr(clamp(Math.round(lo / 10) / 2, 0.5, 5))} – ${starStr(clamp(Math.round(hi / 10) / 2, 0.5, 5))}`; }

XVIEWS.home = () => {
  const p = S.player, e = S.exec, j = e.job, c = j ? club(j.clubId) : null;
  if (j && j.role === 'pres') return presHome();
  return `<div class="grid">
   <div class="card hl"><div class="row">${crest(c, true)}<div><h2 style="margin:0">${esc(p.nome)} ${esc(p.cognome)}</h2>
    <span class="mute">${ageNow()} anni · ${j ? esc(EROLE[j.role]) + ', ' + esc(c.name) + ' (' + lgName(c) + ')' : 'senza incarico'}</span></div></div>
    <div class="kv" style="margin-top:12px"><span>Reputazione</span><span>${starStr(clamp(e.rep / 18, 0.5, 5))}</span>
    <span>Diploma DS</span><span>${e.dip ? `<span class="ok-t">✔ ${e.dip.via}, ${seasonLabel(e.dip.season)}</span>` : e.course ? '<span class="gold">' + esc(ECOURSES[e.course.k].n) + (e.course.state === 'domanda' ? ' — domanda inviata' : ' — in corso') + '</span>' : 'non ancora'}</span>
    <span>Risparmi</span><span>${eur(Math.round(p.money))}</span>
    ${j ? `<span>Contratto</span><span>${j.years} ${j.years > 1 ? 'stagioni' : 'stagione'} · ${eur(j.salary)}/anno${cnHTML(1) ? ' <button data-cn style="margin-left:6px">Dettagli</button>' : ''}</span>` : ''}</div>
    ${!j ? '<p class="mute">Cerca un incarico in <b>Lavoro</b>.</p>' : ''}</div>
   ${j ? `<div class="card"><h3>Stagione ${seasonLabel(S.season)}</h3><div class="kv">
     <span>Campionato</span><span>${esc(compOfClub(j.clubId).name)}</span>
     <span>Posizione</span><span>${sortedTable(compOfClub(j.clubId)).findIndex(r => r.id === j.clubId) + 1}°</span>
     <span>Obiettivo</span><span>${esc(e.board.label)}</span>
     ${e.board.exp ? `<span>Fiducia del presidente</span><span>${confBar(e.board.conf)}</span>` : ''}
     ${e.cl && e.cl.ds ? `<span>Budget trasferimenti</span><span>${eur(Math.round(e.cl.budget.tr))}</span><span>Monte ingaggi</span><span class="${wageBill() > e.cl.budget.wg ? 'bad-t' : ''}">${eur(wageBill())} / ${eur(e.cl.budget.wg)}</span>
       <span>Allenatore</span><span>${esc(e.cl.coach.nome)} ${starsOf(e.cl.coach.q * 5)}</span><span>Forza squadra</span><span>${starStr(stars(c.str))}</span>` : ''}
     ${j.role === 'rsg' || j.role === 'dt' ? `<span>Settore giovanile</span><span>${starStr(stars(c.youth))}</span>` : ''}
   </div><h3 style="margin-top:12px">Ultimi risultati della prima squadra</h3>${resTable(S.myRes.slice(-5).reverse())}</div>` : ''}
   <div class="card"><h3>Posta recente</h3>${S.msgs.slice(0, 5).map(m => `<div class="msg ${m.read ? '' : 'unread'}" data-m="${m.id}"><div><div class="t">${esc(m.title)}${m.state === 'open' ? ' <span class="pill gold">da decidere</span>' : ''}</div><div class="f">${esc(m.from)}</div></div></div>`).join('')}</div></div>`;
};
XBIND.home = () => bindMsgs();

function execOfferBox(m) {
  const o = m.offer, c = club(o.clubId);
  if (m.type === 'sellofer') {
    return `<div class="card" style="margin-top:14px;background:var(--panel2)"><div class="kv"><span>Acquirente</span><span>${esc(c.name)} (${lgName(c)})</span><span>Offerta</span><span>${eur(o.fee)}</span></div>
    ${m.state === 'open' ? `<div class="row" style="margin-top:12px"><button class="ok" data-acc="${m.id}">Accetta la cessione</button><button class="no" data-dec="${m.id}">Rifiuta</button></div>` : ''}</div>`;
  }
  const rq = S.exec && m.type === 'execjob' ? execReq(o.clubId, o.role) : { ok: true, txt: '' };
  return `<div class="card" style="margin-top:14px;background:var(--panel2)"><div class="row">${crest(c, true)}<div><b>${esc(c.name)}</b><br><span class="mute">${lgName(c)} · ${esc(c.city)}</span></div></div>
    <div class="kv" style="margin-top:10px">${typeof jobGeo === 'function' ? (g => `<span>Dove</span><span>${esc(g.city)}${g.reg ? ', ' + esc(g.reg) : ''}${g.km < 9999 ? ' · ' + g.km + ' km da casa' : ''} · <b>${esc(g.mvT)}</b></span>`)(jobGeo(c)) : ''}<span>Ruolo</span><span>${EROLE[o.role]}</span>${rq.txt ? `<span>Qualifica richiesta</span><span>${esc(rq.txt)} ${rq.ok ? '<span class="ok-t">✔</span>' : '<span class="bad-t">✖</span>'}</span>` : ''}
    <span>Durata</span><span>${o.years} ${o.years > 1 ? 'stagioni' : 'stagione'}</span>${o.salary ? `<span>Compenso</span><span>${eur(o.salary)} / stagione</span>` : ''}</div>
    ${m.state === 'open' ? `<div class="row" style="margin-top:12px"><button class="ok" data-acc="${m.id}" ${rq.ok ? '' : 'disabled'}>Accetta</button><button class="no" data-dec="${m.id}">Rifiuta</button></div>` : ''}</div>`;
}

XVIEWS.lavoro = () => {
  const e = S.exec, j = e.job, p = S.player;
  const all = e.vac.slice().sort((a, b) => execPrestige(b.clubId, b.role) - execPrestige(a.clubId, a.role)), jf = jobFilt(e);
  const list = all.filter(v => jobOk(club(v.clubId), jf, execReq(v.clubId, v.role).ok));
  const pend = new Set(e.apps.map(a => a.vid));
  return `<div class="grid" style="grid-template-columns:minmax(0,1fr)">
   <div class="card"><div class="row" style="justify-content:space-between"><div><h3 style="margin:0">Tornare ad allenare?</h3><span class="mute">Puoi lasciare la scrivania e tornare in panchina: patentini, qualità e storico da allenatore restano tuoi${S.coach ? '' : ' (se non hai patentini, si parte dal corso propedeutico)'}.</span></div><button id="bToCoach">Torna in panchina…</button></div></div>
   ${presSaleCard()}
   ${j ? `<div class="card"><div class="row" style="justify-content:space-between"><div><h3 style="margin:0">Incarico attuale</h3>${esc(EROLE[j.role])} · <b>${esc(club(j.clubId).name)}</b> (${lgName(club(j.clubId))})</div><button class="no" id="bRes">${j.role === 'pres' ? 'Vendi la società…' : 'Dimettiti…'}</button></div></div>` : ''}
   ${typeof idleHTML === 'function' ? idleHTML() : ''}
   ${typeof agPanelHTML === 'function' ? agPanelHTML() : ''}
   ${j && j.role === 'pres' ? '' : `<div class="card"><h3>Incarichi liberi</h3>
    <p class="mute" style="font-size:.85rem;margin-top:0">Osservatore e responsabile del settore giovanile non richiedono qualifiche. Il DS nei professionisti deve essere iscritto all'Elenco Speciale; il DT, nel gioco, deve avere un patentino alto da allenatore.</p>
    ${jobFiltHTML(e, list.length, all.length)}
    ${list.length ? `<table class="stack"><tr><th></th><th>Società</th><th>Città</th><th>Pos.</th><th>Qualifica</th><th>Prestigio</th><th class="n">Da casa</th><th></th></tr>
    ${list.map(v => { const c = club(v.clubId), rq = execReq(v.clubId, v.role);
      return `<tr><td>${crest(c)}</td><td><b>${esc(c.name)}</b><br><span class="mute" style="font-size:.78rem">${lgName(c)}</span></td><td>${jobGeoCell(c)}</td><td>${EROLE[v.role]}</td>
       <td>${esc(rq.txt)} ${rq.ok ? '<span class="ok-t">✔</span>' : '<span class="bad-t">✖</span>'}</td><td>${starStr(clamp(execPrestige(v.clubId, v.role) / 17, 0.5, 5))}</td>
       <td class="n">${jobMoveCell(c)}</td><td class="n">${pend.has(v.id) ? '<span class="pill">candidato</span>' : `<button class="pri" data-ap="${v.id}" ${rq.ok ? '' : 'disabled'}>Candidati</button>`}</td></tr>`; }).join('')}</table>`
      : all.length ? '<p class="mute">Nessun incarico con questi filtri: allarga la zona.</p>' : '<p class="mute">Nessun incarico libero al momento.</p>'}</div>`}</div>`;
};
XBIND.lavoro = () => {
  $('#bToCoach').onclick = async () => {
    const r = await modal('Tornare ad allenare?', 'Lasci l\'incarico da dirigente (se ne hai uno) e torni alla carriera da allenatore: cercherai una panchina tra le offerte in Lavoro.', [['Annulla'], ['Torno in panchina', 'pri']]);
    if (r.i === 1) { backToCoach(); saveLocal(); VIEW = 'lavoro'; render(); }
  };
  document.querySelectorAll('[data-ap]').forEach(b => b.onclick = () => { const er = execApply(+b.dataset.ap); toast(er || 'Candidatura inviata'); saveLocal(); render(); });
  if (typeof agPanelBind === 'function') agPanelBind();
  if ($('#bRes')) $('#bRes').onclick = async () => {
    if (S.exec.job.role === 'pres') { const v = Math.round(clubValue(club(presCid())) * 0.85 / 1000) * 1000 + Math.min(0, P_().cash);
      const r = await modal('Vendere la società?', `Un acquirente si trova subito, ma al ribasso: circa ${eur(Math.max(0, v))} (valore delle quote meno i debiti).`, [['Annulla'], ['Vendo', 'no']]); if (r.i === 1) { toast(presSell(Math.max(0, v))); saveLocal(); render(); } return; }
    const r = await modal('Dimettersi?', 'Lasci subito la società.', [['Annulla'], ['Mi dimetto', 'no']]); if (r.i === 1) { execResign(); saveLocal(); render(); } };
  document.querySelectorAll('[data-buy]').forEach(b => b.onclick = async () => {
    const o = clubsForSale().find(x => x.id === +b.dataset.buy), c = club(o.id);
    const r = await modal('Comprare ' + esc(c.name) + '?', `Paghi ${eur(o.price)} per le quote${o.debt > 0 ? ` e ti fai carico di ${eur(o.debt)} di debiti` : o.debt < 0 ? `; in cassa trovi ${eur(-o.debt)}` : ''}. ${S.exec.job ? 'Lasci l\'incarico attuale.' : ''}`, [['Annulla'], ['Compro', 'pri']]);
    if (r.i === 1) { const er = buyClub(o.id); toast(er || 'Sei il nuovo presidente'); saveLocal(); if (!er) VIEW = 'home'; render(); } });
};

function nextWin(win) { const w = S.week; const f = win.map(x => x[0]).sort((a, b) => a - b); return f.find(a => a > w) || f[0]; }
XVIEWS.diploma = () => {
  const e = S.exec, rk = execRanking();
  const row = k => {
    const K = ECOURSES[k], reqs = execCourseReqs(k), open = K.win.some(([a, b]) => S.week >= a && S.week <= b);
    let st;
    if (e.dip) st = '<span class="ok-t">✔ Diplomato</span>';
    else if (e.course && e.course.k === k) st = `<span class="gold">${e.course.state === 'domanda' ? 'Domanda inviata' : 'In corso'}</span>`;
    else st = `<button class="pri" data-en="${k}" ${reqs.every(r => r.ok) && open && !e.course ? '' : 'disabled'}>${!open ? 'Iscrizioni chiuse' : e.course ? 'Hai già un corso' : 'Iscriviti'}</button>`;
    return `<div class="course"><div class="row" style="justify-content:space-between"><b>${esc(K.n)}</b>${st}</div>
      <div class="mute" style="font-size:.8rem;margin:4px 0">Iscrizioni: ${K.win.map(([a, b]) => shortDate(a) + ' – ' + shortDate(b)).join(' e ')} · ${esc(K.note)}</div>
      <div class="reqs">${reqs.map(r => `<span class="${r.ok ? 'ok-t' : 'bad-t'}">${r.ok ? '✔' : '✖'} ${esc(r.t)}</span>`).join('')}
        ${e.dip ? '' : `<span class="${open ? 'ok-t' : 'bad-t'}">${open ? '✔ Iscrizioni aperte adesso' : '✖ Iscrizioni chiuse: riaprono il ' + shortDate(nextWin(K.win))}</span>`}</div></div>`;
  };
  return `<div class="grid">
   <div class="card"><h3>Diploma di Direttore Sportivo</h3>${row('DSC')}${row('DSA')}
    <p class="mute" style="font-size:.8rem">Il diploma porta all'iscrizione nell'Elenco Speciale dei Direttori Sportivi, obbligatoria nel gioco per fare il DS in Serie A, B e C. Il bando FIGC non prevede limiti di età. La quota del corso accreditato è un valore di gioco.</p></div>
   <div class="card"><h3>Punteggio in graduatoria (Coverciano)</h3><div class="kv">
    <span>Carriera da calciatore / allenatore</span><span>${rk.carriera} / 35</span><span>Attività da dirigente</span><span>${rk.dirigente} / 20</span><span>Titolo di studio</span><span>${rk.studio} / 7</span></div>
    <h3 style="margin-top:14px">Le tue qualità da dirigente</h3>${EATTR.map(([k, n]) => { const v = e.attrs[k]; return `<div class="attr"><span>${n}</span><b class="${aCls(v)}">${v < 9.95 ? v.toFixed(1) : Math.round(v)}</b></div>`; }).join('')}</div></div>`;
};
XBIND.diploma = () => document.querySelectorAll('[data-en]').forEach(b => b.onclick = () => { const er = execEnroll(b.dataset.en); toast(er || 'Domanda inviata'); saveLocal(); render(); });

/* ---------- mercato del DS (V.0.7.0) ---------- */
const MK_ORDER = { P: 0, D: 1, C: 2, A: 3 };
function mkHead() {
  const e = S.exec, c = club(e.job.clubId), b = e.cl.budget;
  return `<div class="card"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><b>${esc(c.name)}</b> · ${lgName(c)}<br><span style="font-size:.85rem">${mkSessTxt(c.tier, c)}</span></div>
    <div style="text-align:right;font-size:.85rem">Budget trasferimenti <b>${eur(Math.round(b.tr))}</b><br>Monte ingaggi <b class="${wageBill() > b.wg ? 'bad-t' : ''}">${eur(wageBill())}</b> / ${eur(b.wg)}</div></div></div>`;
}
const mkStars = x => { const [lo, hi] = mkEst(x); return hi - lo < 1.2 ? starStr(stars(x.ovr)) : rangeStars(lo, hi); };
const mkPlLink = x => `<a class="lnk" data-lq="${x.id}">${esc(x.nome)} ${esc(x.cognome)}</a>`;
const mkClLink = (cid, x) => cid >= 0 ? `<a class="lnk" data-lc="${cid}">${esc(club(cid).name)}</a>` : x && x.ext ? `<span title="Cartellino: ${eur(x.ext.fee)}">🌍 ${esc(x.ext.n)} <span class="mute">(${esc(x.ext.paese)})</span></span>` : '<i>svincolato</i>';
XVIEWS.rosa = () => {
  const e = S.exec, cid = e.job.clubId, c = club(cid), m = MK();
  const xi = new Set(dbBestXI(rosterOf(cid)).map(x => x.id));
  const ros = rosterOf(cid).slice().sort((a, b) => MK_ORDER[a.ruolo] - MK_ORDER[b.ruolo] || b.ovr - a.ovr);
  const away = Object.values(DB.pl).filter(x => x.ln && x.ln.o === cid), caps = typeof clubCaps === 'function' ? clubCaps(cid) : null;
  const st = x => { const n = mkOpenFor(x.id); return (xi.has(x.id) ? ' <span class="pill">titolare</span>' : '') + (x.ln ? ` <span class="pill">in prestito ${txIt('dal ' + esc(club(x.ln.o).name))}${x.ln.dr ? ', ' + esc(lnDesc(x.ln).split(' · ').slice(1, 3).join(', ')) : ''}</span>` : '') +
    (m.sale[x.id] === 'v' ? ' <span class="pill gold">in vendita</span>' : m.sale[x.id] === 'p' ? ' <span class="pill gold">da prestare</span>' : '') + (n ? ' <span class="pill gold">trattativa</span>' : '') + (x.pre ? ' <span class="pill">ha firmato altrove</span>' : ''); };
  return `<div class="grid" style="grid-template-columns:minmax(0,1fr)">${mkHead()}
   <div class="card"><h3>Rosa (${ros.length} giocatori)</h3>
    <table class="stack"><tr><th>Pos.</th><th>Giocatore</th><th class="n">Età</th><th>Livello</th><th>Potenziale</th><th class="n">Ingaggio</th><th class="n">Contratto</th><th class="n">Valore</th><th class="n">Cond.</th><th>Stress</th>${typeof PS_TH !== 'undefined' ? PS_TH : ''}<th>Mercato</th><th></th></tr>
    ${ros.map(x => `<tr><td>${posLab(x)}</td><td>${mkPlLink(x)}${typeof capTag === 'function' ? capTag(x, caps) : ''} ${typeof natTag === 'function' ? natTag(x) : ''}${st(x)}</td><td class="n">${plEta(x)}</td><td>${starStr(stars(x.ovr))}</td><td>${rangeStars(...mkEstPot(x))}</td>
      <td class="n">${eur(plWage(x))}</td><td class="n ${x.ct <= 1 && !x.ln ? 'bad-t' : ''}">${x.ln ? 'prestito' : x.ct + (x.ct > 1 ? ' stagioni' : ' stagione')}</td><td class="n">${eur(mkValue(x))}</td>${typeof condCells === 'function' ? condCells(x) : '<td></td><td></td>'}${typeof psCells === 'function' ? psCells(x) : ''}
      <td>${x.ln ? '' : `<select data-sl="${x.id}" style="width:auto"><option value="">Non in vendita</option><option value="v" ${m.sale[x.id] === 'v' ? 'selected' : ''}>In vendita</option><option value="p" ${m.sale[x.id] === 'p' ? 'selected' : ''}>Da prestare</option></select>`}</td>
      <td class="n" style="white-space:nowrap">${x.ln ? '' : `<button data-prop="${x.id}" title="Cessione o prestito con le tue condizioni">Proponi</button> <button data-ren="${x.id}" ${mkOpenFor(x.id) ? 'disabled' : ''}>Rinnova</button> ${typeof uiBtn === 'function' ? uiBtn('Rescindi', { kind: 'danger', data: { resc: x.id }, cost: mkRescCost(x).cost, title: 'La buonuscita: una parte degli ingaggi che restano' }) : `<button class="no" data-resc="${x.id}">Rescindi</button>`}`}</td></tr>`).join('')}</table>
    <p class="mute" style="font-size:.8rem">Chi è "in vendita" o "da prestare" riceve offerte durante la sessione di mercato; per i titolari bravi arrivano offerte anche se non sono sul mercato. I contratti in rosso scadono a fine stagione: se non rinnovi, il giocatore se ne va a parametro zero. La rescissione costa una parte degli ingaggi che restano (molto meno, nei dilettanti, nelle liste di svincolo di dicembre e di fine stagione).</p></div>
   ${away.length ? `<div class="card"><h3>In prestito altrove</h3><table class="stack"><tr><th>Giocatore</th><th>Pos.</th><th class="n">Età</th><th>Squadra</th><th>Formula</th><th>Gioca?</th><th class="n">Stipendio a loro</th><th>Presenze · controllo</th></tr>${away.map(x => `<tr><td>${mkPlLink(x)}</td><td>${posLab(x)}</td><td class="n">${plEta(x)}</td><td>${mkClLink(x.cl, x)}</td><td>${esc(lnDesc(x.ln))}</td><td>${x.gm ? '<span class="ok-t">minutaggio garantito</span>' : dbBestXI(rosterOf(x.cl)).includes(x) ? 'titolare' : '<span class="bad-t">poco</span>'}</td><td class="n">${x.ln.ws != null ? x.ln.ws + '%' : '100%'}</td><td style="white-space:nowrap">${(() => { const ss = psSeason(x), g = lwGames(x.cl); return g >= 3 ? `<span class="mute">${ss ? ss[1] : 0}/${g}</span> ` : ''; })()}<button data-lwc="${x.id}">Chiama</button>${lwJan() && lwRecallable(lnForm(x.ln)) ? ` <button data-lwr="${x.id}">Richiama</button>` : ''}</td></tr>`).join('')}</table></div>` : ''}
   ${typeof dsUmHTML === 'function' ? dsUmHTML() : ''}
   ${typeof bDsHTML === 'function' ? bDsHTML() : ''}
   ${typeof mkOutHTML === 'function' ? mkOutHTML() : ''}</div>`;
};
async function mkRenewUI(id) {
  const x = DB.pl[id]; if (!x) return;
  const er = mkStart(id, 'ren', {}); if (er) { toast(er); return; }
  saveLocal(); VIEW = 'trattative'; render();
}
async function mkRescUI(id) {
  const x = DB.pl[id]; if (!x) return;
  const q = mkRescCost(x);
  const r = await modal('Rescindere il contratto?', `${esc(mkNm(x))} diventa svincolato. Buonuscita: <b>${eur(q.cost)}</b>${q.freeWin ? ' (siamo nelle liste di svincolo dei dilettanti: costa poco)' : ''}.`, [['Annulla'], ['Rescindi', 'no']]);
  if (r.i === 1) { toast(mkRescind(id) || ''); saveLocal(); render(); }
}
XBIND.rosa = () => {
  document.querySelectorAll('[data-sl]').forEach(b => b.onchange = () => { const v = b.value; if (v) MK().sale[b.dataset.sl] = v; else delete MK().sale[b.dataset.sl]; saveLocal(); render(); });
  document.querySelectorAll('[data-ren]').forEach(b => b.onclick = () => mkRenewUI(+b.dataset.ren));
  if (typeof dsUmBind === 'function') dsUmBind();
  document.querySelectorAll('[data-lwc]').forEach(b => b.onclick = () => { toast(lwExecCall(+b.dataset.lwc)); saveLocal(); render(); });
  document.querySelectorAll('[data-lwr]').forEach(b => b.onclick = () => { toast(lwExecRecall(+b.dataset.lwr)); saveLocal(); render(); });
  document.querySelectorAll('[data-resc]').forEach(b => b.onclick = () => mkRescUI(+b.dataset.resc));
  document.querySelectorAll('[data-prop]').forEach(b => b.onclick = () => mkPropose(+b.dataset.prop));
  document.querySelectorAll('[data-mrb]').forEach(b => b.onclick = () => { toast(mkBuyBack(+b.dataset.mrb)); saveLocal(); render(); });
  if (typeof bDsBind === 'function') bDsBind();
  if ($('#mkAff')) $('#mkAff').onclick = () => { toast(mkAffiliate()); saveLocal(); render(); };
};

// ricerca
function mkFilt() {
  const c = club(S.exec.job.clubId);
  if (!SEL.mkf) SEL.mkf = { r: '', lato: '', amin: 17, amax: 34, tmin: Math.max(0, c.tier - 1), tmax: Math.min(8, c.tier + 1), lmin: Math.round(c.str - 4), pmax: 0, only: '' };
  return SEL.mkf;
}
XVIEWS.mercato = () => {
  const f = mkFilt(), e = S.exec, m = MK(), sh = new Set(m.short), c = club(e.job.clubId);
  const res = mkSearch(f), scouting = new Set(m.sc.map(z => z.pid));
  const opt = (v, cur, n) => `<option value="${v}" ${String(cur) === String(v) ? 'selected' : ''}>${n}</option>`;
  const tierOpts = cur => TIERS.map((t, i) => opt(i, cur, t.name)).join('');
  return `<div class="grid" style="grid-template-columns:minmax(0,1fr)">${mkHead()}
   <div class="card"><h3>Cerca giocatori</h3><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px">
    <label>Ruolo<select data-f="r">${opt('', f.r, 'Tutti')}${Object.entries(ROLES).map(([k, r]) => opt(k, f.r, r.name)).join('')}</select></label>
    <label>Posizione<select data-f="pos">${opt('', f.pos, 'Qualsiasi')}${Object.keys(PG).map(k => opt(k, f.pos, PG[k])).join('')}</select></label>
    ${typeof styOptions === 'function' ? `<label>Stile di gioco<select data-f="sty"><option value="">Qualsiasi</option>${styOptions(f.sty)}</select></label>` : ''}
    <label>Età da<input type="number" data-f="amin" value="${f.amin}" min="16" max="40"></label><label>Età fino a<input type="number" data-f="amax" value="${f.amax}" min="16" max="40"></label>
    <label>Categoria da<select data-f="tmin">${tierOpts(f.tmin)}</select></label><label>Categoria fino a<select data-f="tmax">${tierOpts(f.tmax)}</select></label>
    <label>Livello minimo (stima)<select data-f="lmin">${[0, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5].map(v => opt(v * 20 - (v ? 5 : 0), f.lmin, v ? '≈ ' + v + ' ★' : 'Qualsiasi')).join('')}${opt(f.lmin, f.lmin, '≈ ' + (stars(f.lmin)) + ' ★ (la tua squadra)')}</select></label>
    <label>Valore massimo (€)<input type="number" data-f="pmax" value="${f.pmax || ''}" placeholder="nessun limite" step="1000"></label>
    <label>Mostra<select data-f="only">${opt('', f.only, 'Tutti')}${opt('sv', f.only, 'Solo svincolati')}${opt('sc', f.only, 'Contratto in scadenza')}${opt('sh', f.only, 'Lista obiettivi')}${opt('ext', f.only, 'Talenti all\'estero (osservatori)')}</select></label></div>
    <p class="mute" style="font-size:.8rem;margin-bottom:0">Livello e potenziale sono stime: quanto sono precise dipende da quanto conosci il giocatore (colonna "Conosci") e dalla tua capacità di valutare il talento. Vederlo giocare (3 a settimana) o mandare un osservatore le rende precise.</p></div>
   <div class="card"><h3>Risultati (${res.length}${res.length >= 120 ? ', i primi 120' : ''})</h3>
    <table class="stack"><tr><th>Giocatore</th><th>Pos.</th><th class="n">Età</th><th>Squadra</th><th>Livello (stima)</th><th>Potenziale</th><th class="n">Contratto</th><th class="n">Valore</th><th class="n">Conosci</th><th title="Probabilità che la trattativa vada in porto, secondo te">Fattibilità</th><th></th></tr>
    ${res.map(({ x, val, age }) => { const cc = x.cl >= 0 ? club(x.cl) : null;
      return `<tr><td>${sh.has(x.id) ? '★ ' : ''}${mkPlLink(x)}${mkOpenFor(x.id) ? ' <span class="pill gold">trattativa</span>' : ''}</td><td>${posLab(x)}</td><td class="n">${age}</td>
       <td>${mkClLink(x.cl, x)}${cc ? '<br><span class="mute" style="font-size:.75rem">' + TIERS[cc.tier].short + ' · ' + RANK_T[plRank(x)] + '</span>' : ''}</td><td>${mkStars(x)}</td><td>${rangeStars(...mkEstPot(x))}</td>
       <td class="n">${cc ? (x.ln ? 'in prestito' : x.ct + (x.ct > 1 ? ' st.' : ' st.')) : '—'}</td><td class="n">${cc || x.ext ? eur(val) : '—'}</td><td class="n">${mkKn(x)}%</td><td>${(f => `<span class="${f.cls}" title="${esc(f.why.join(' · '))}" data-k="${Math.round(f.p * 100)}">${f.lab}${f.p > 0 ? ' · ' + Math.round(f.p * 100) + '%' : ''}</span>`)(mkFeas(x, val))}</td>
       <td class="n" style="white-space:nowrap"><button data-mka="sl" data-id="${x.id}" title="Lista obiettivi">${sh.has(x.id) ? '★' : '☆'}</button> <button data-mka="vis" data-id="${x.id}">Visiona</button> <button data-mka="oss" data-id="${x.id}" ${scouting.has(x.id) ? 'disabled' : ''}>Osservatore</button> ${cc && !x.ln ? `<button data-mka="son" data-id="${x.id}" title="Chiedi alla società com'è la situazione, quanto vogliono e se lo prestano">Sondaggio</button> ` : ''}<button class="pri" data-mka="bid" data-id="${x.id}">Tratta</button></td></tr>`; }).join('') || '<tr><td colspan="10" class="mute">Nessun giocatore con questi filtri.</td></tr>'}</table></div></div>`;
};
XBIND.mercato = () => {
  document.querySelectorAll('[data-f]').forEach(el => el.onchange = () => {
    const f = mkFilt(), k = el.dataset.f, v = el.value;
    f[k] = ['r', 'only', 'lato', 'pos', 'sty'].includes(k) ? v : +v || 0;
    if (k === 'amin' || k === 'amax') f[k] = clamp(+v || (k === 'amin' ? 16 : 40), 15, 45);
    render();
  });
};
// azioni sul mercato: dai risultati, dalle schede giocatore, dalle trattative (anche dentro una finestra)
async function mkBidUI(id) {
  const x = DB.pl[id]; if (!x) return;
  const me = club(mkMine()), pz = x.cl >= 0 && x.ct <= 1 && S.week >= 18 && S.week <= END_WEEK;
  if (x.cl === -1 || x.cl === mkMine()) { const er = x.cl === -1 ? mkStart(id, 'buy', {}) : mkStart(id, 'ren', {}); toast(er || 'Contatti avviati: trovi la richiesta del procuratore in Trattative'); if (!er) { VIEW = 'trattative'; } saveLocal(); render(); return; }
  const v = mkValue(x);
  const r = await modal(`Offerta per ${esc(mkNm(x))}`, `<div class="kv"><span>Squadra</span><span>${esc(club(x.cl).name)} (${lgName(club(x.cl))})</span><span>Valore stimato</span><span>${eur(v)}</span><span>Contratto</span><span>ancora ${x.ct} ${x.ct > 1 ? 'stagioni' : 'stagione'}</span>${x.cr ? `<span>Clausola rescissoria</span><span>${eur(x.cr)}</span>` : ''}<span>Budget</span><span>${eur(Math.round(S.exec.cl.budget.tr))}</span></div>
    <label>Formula</label><select id="mF">${[['def', 'Acquisto a titolo definitivo'], ['pre', 'Prestito secco (fino a fine stagione)'], ['dr', 'Prestito con diritto di riscatto'], ['ob', 'Prestito con obbligo di riscatto'], ['obc', 'Prestito con obbligo di riscatto condizionato']].concat(pz ? [['pz', 'Precontratto a parametro zero (arriva a giugno)']] : []).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select>
    <label>Cifra alla società adesso (€) — per i prestiti è il costo del prestito</label><input id="mFee" type="number" min="0" step="500" value="${Math.round(v * 0.85 / 500) * 500}" oninput="moneyHint(this)"><span class="money-hint"></span>
    <label>Riscatto a fine prestito (€)</label><input id="mRisc" type="number" min="0" step="500" value="${Math.round(v / 500) * 500}" oninput="moneyHint(this)"><span class="money-hint"></span>
    <label>Condizione dell'obbligo (solo obbligo condizionato)</label><select id="mC">${LN_CONDS.map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select>
    <label>Durata (prestiti)</label><select id="mY"><option value="1">fino al 30 giugno</option><option value="2">biennale (due stagioni)</option></select>
    <label>Controriscatto a loro favore (prestiti con riscatto: abbassa le pretese)</label><select id="mRb"><option value="0">nessuno</option>${[1.4, 1.8, 2.5].map(k => `<option value="${Math.round(v * k / 1000) * 1000}">${eur(Math.round(v * k / 1000) * 1000)}</option>`).join('')}</select>
    <label>Pagamento della cifra</label><select id="mRate"><option value="1">tutto subito</option><option value="2">in 2 rate (metà adesso, metà alla prossima estate)</option><option value="3">in 3 rate (un terzo l'anno)</option></select>
    <label>Contropartita tecnica (un tuo giocatore che va a loro)</label><select id="mCp"><option value="">nessuna</option>${rosterOf(mkMine()).filter(y => !y.ln && y.id !== x.id).sort((a, b) => mkValue(b) - mkValue(a)).slice(0, 25).map(y => `<option value="${y.id}">${esc(mkNm(y))} · ${PG_S[bestPos(y)]} · ${eur(mkValue(y))}</option>`).join('')}</select>
    <label>Percentuale sulla futura rivendita a loro (solo definitivo)</label><select id="mSo">${[0, 10, 15, 20, 30].map(n => `<option value="${n}">${n ? n + '%' : 'nessuna'}</option>`).join('')}</select>
    <details style="margin-top:10px"><summary><b>Clausole aggiuntive</b> <span class="mute" style="font-size:.8rem">(bonus, plusvalore, prelazione, prestiti)</span></summary>
     <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:6px">
      <label>Bonus dopo N presenze<input id="kBpN" type="number" min="0" max="200" value="0"></label><label>… importo (€)<input id="kBpV" type="number" min="0" step="500" value="${Math.round(v * 0.1 / 500) * 500}"></label>
      <label>Bonus dopo N gol<input id="kBgN" type="number" min="0" max="100" value="0"></label><label>… importo (€)<input id="kBgV" type="number" min="0" step="500" value="${Math.round(v * 0.1 / 500) * 500}"></label>
      <label>Bonus obiettivo<select id="kBt"><option value="">nessuno</option><option value="salv">se ci salviamo</option><option value="promo">se veniamo promossi</option></select></label><label>… importo (€)<input id="kBtV" type="number" min="0" step="500" value="${Math.round(v * 0.1 / 500) * 500}"></label>
      <label>% sul plusvalore (definitivo)<select id="kPv">${[0, 10, 15, 20, 30].map(n => `<option value="${n}">${n ? n + '%' : 'nessuna'}</option>`).join('')}</select></label>
      <label>Diritto di prelazione a loro<select id="kPrl"><option value="0">no</option><option value="1">sì</option></select></label>
      <label>Stipendio che paghiamo (prestiti)<select id="kWs">${[100, 75, 50].map(n => `<option value="${n}">${n}%</option>`).join('')}</select></label>
      <label>Minutaggio garantito (prestiti)<select id="kGm"><option value="0">no</option><option value="1">sì</option></select></label><label>… penale se non gioca (€)<input id="kPen" type="number" min="0" step="500" value="${Math.round(v * 0.05 / 500) * 500}"></label>
      <label>Opzione di prolungamento (prestito secco, €)<input id="kOpz" type="number" min="0" step="500" value="0"></label></div>
     <p class="mute" style="font-size:.8rem">I bonus si pagano solo se maturano (dal budget dei trasferimenti) e abbassano la cifra che chiedono adesso. Il plusvalore è una percentuale sul guadagno di una futura rivendita; con la prelazione, se un giorno lo vendi, loro possono pareggiare l'offerta e riprenderselo. Nei prestiti puoi chiedere che una parte dello stipendio la paghino loro (lo rende più caro) o garantire il minutaggio (con una penale se gioca meno di metà delle partite).</p></details>
    <p class="mute" style="font-size:.8rem">La società risponde la settimana dopo: accetta, chiede di più o rifiuta. Con l'accordo tra le società si tratta il contratto con il giocatore. Il riscatto si paga a fine stagione. Una percentuale sulla rivendita abbassa la cifra che chiedono. Con le rate il budget di oggi paga solo la prima: le altre si tolgono dal budget delle estati successive. Una contropartita tecnica vale come parte del prezzo.</p>`,
    [['Annulla'], ['Invia', 'pri']], () => ({ f: $('#mF').value, fee: +$('#mFee').value || 0, risc: +$('#mRisc').value || 0, so: +$('#mSo').value || 0, rate: +$('#mRate').value || 1, cp: $('#mCp').value ? +$('#mCp').value : null, c: lnCondParse($('#mC').value), dur: +$('#mY').value || 1, rb: +$('#mRb').value || 0,
      cl: { bp: { n: +$('#kBpN').value || 0, v: +$('#kBpV').value || 0 }, bg: { n: +$('#kBgN').value || 0, v: +$('#kBgV').value || 0 }, bt: $('#kBt').value ? { k: $('#kBt').value, v: +$('#kBtV').value || 0 } : null, pv: +$('#kPv').value || 0, prl: +$('#kPrl').value, ws: +$('#kWs').value, gm: +$('#kGm').value, pen: +$('#kPen').value || 0, opz: +$('#kOpz').value || 0 } }));
  if (r.i !== 1) return;
  { const c = r.data.cl, f = r.data.f; if (f !== 'def') { c.pv = 0; c.prl = 0; } if (!LN_LOANS.includes(f)) { c.ws = 100; c.gm = 0; } if (!c.gm) c.pen = 0; if (f !== 'pre') c.opz = 0; }
  const d = r.data; if (d.f !== 'obc') d.c = null; if (!LN_LOANS.includes(d.f)) d.dur = 1; if (d.f === 'def' || d.f === 'pre' || d.f === 'pz') d.rb = 0; if (d.f === 'pre' || d.f === 'pz' || d.f === 'def') d.risc = 0; if (d.f !== 'def') d.so = 0; if (d.f === 'pz') d.fee = 0;
  const er = mkStart(id, 'buy', d); toast(er || (mkSess(club(mkMine()).tier).open ? 'Offerta inviata' : 'Mercato chiuso: offerta preparata, parte all\'apertura della finestra')); saveLocal(); render();
}
async function mkContractUI(n) {
  const x = DB.pl[n.pid], w = n.want, pro = club(n.buyer).tier <= 2;
  const r = await modal(`Contratto per ${esc(mkNm(x))}`, `<p>Il procuratore chiede <b>${eur(w.w)}</b> l'anno per <b>${w.y}</b> ${w.y > 1 ? 'stagioni' : 'stagione'}${w.comm ? ` (più ${eur(w.comm)} di commissione)` : ''}.</p>
    <label>Ingaggio annuo (€)</label><input id="cW" type="number" min="0" step="100" value="${Math.round(w.w * 0.93 / 100) * 100}" oninput="moneyHint(this)"><span class="money-hint"></span>
    <label>Durata${n.kind === 'ren' ? ' (dalla prossima stagione)' : ''}</label><select id="cY">${[1, 2, 3, 4, 5].map(k => `<option ${k === w.y ? 'selected' : ''}>${k}</option>`).join('')}</select>
    <label>Bonus alla firma (€, dal budget trasferimenti)</label><input id="cB" type="number" min="0" step="500" value="0" oninput="moneyHint(this)"><span class="money-hint"></span>
    ${n.kind !== 'ren' ? `<label>Promessa sul ruolo (convince il giocatore, ma va mantenuta)</label><select id="cP"><option value="">nessuna promessa</option>${Object.entries(PRM_T).map(([k, v]) => `<option value="${k}">${esc(v[0])}</option>`).join('')}</select>` : ''}
    ${pro ? '<label>Clausola rescissoria (€, 0 = nessuna)</label><input id="cR" type="number" min="0" step="10000" value="0" oninput="moneyHint(this)"><span class="money-hint"></span>' : ''}
    ${w.rq ? `<p class="gold" style="font-size:.85rem">Il procuratore chiede anche ${esc(TR_RQ[w.rq])}.</p>` : ''}
    <details style="margin-top:8px" ${w.rq ? 'open' : ''}><summary><b>Clausole del contratto</b></summary><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:6px">
     <label>Bonus a presenza (€)<input id="kBa" type="number" min="0" step="50" value="${w.rq === 'ba' ? Math.max(100, Math.round(w.w / 60 / 100) * 100) : 0}"></label>
     <label>Bonus a gol (€)<input id="kBgl" type="number" min="0" step="100" value="${w.rq === 'bgl' ? Math.max(100, Math.round(w.w / 25 / 100) * 100) : 0}"></label>
     <label>Bonus obiettivo<select id="kBo"><option value="">nessuno</option><option value="salv">salvezza</option><option value="promo">promozione</option></select></label><label>… importo (€)<input id="kBoV" type="number" min="0" step="500" value="${Math.round(w.w * 0.1 / 500) * 500}"></label>
     <label>Aumento annuo<select id="kAi">${[0, 3, 5, 10].map(k => `<option value="${k}" ${w.rq === 'ai' && k === 5 ? 'selected' : ''}>${k ? '+' + k + '%' : 'nessuno'}</option>`).join('')}</select></label>
     <label>Con la promozione<select id="kAp">${[0, 10, 20, 30].map(k => `<option value="${k}">${k ? '+' + k + '%' : 'niente'}</option>`).join('')}</select></label>
     <label>Con la retrocessione<select id="kRr">${[0, 10, 20, 30].map(k => `<option value="${k}">${k ? '-' + k + '%' : 'niente'}</option>`).join('')}</select></label>
     ${pro ? `<label>Rescissoria solo per l'estero (€)<input id="kCrx" type="number" min="0" step="10000" value="${w.rq === 'crx' ? Math.round(mkValue(x) * 2.5 / 1000) * 1000 : 0}"></label>` : ''}
     <label>Opzione di rinnovo +1 anno per noi<select id="kOpt"><option value="0">no</option><option value="1">sì</option></select></label>
     <label>Bonus fedeltà a fine contratto (€)<input id="kLb" type="number" min="0" step="500" value="${w.rq === 'lb' ? Math.round(w.w * 0.15 / 100) * 100 : 0}"></label></div>
     <p class="mute" style="font-size:.8rem">I bonus convincono il giocatore e si pagano solo se maturano. L'opzione di rinnovo non gli piace; la riduzione in caso di retrocessione nemmeno.</p></details>
    <p class="mute" style="font-size:.8rem">Il bonus alla firma conta come ingaggio spalmato sugli anni. Una clausola bassa piace al giocatore (può liberarsi più facilmente), una molto alta no.</p>`,
    [['Annulla'], ['Proponi', 'pri']], () => ({ w: +$('#cW').value || 0, y: +$('#cY').value || 1, bf: +$('#cB').value || 0, cr: $('#cR') ? +$('#cR').value || 0 : 0, pr: $('#cP') ? $('#cP').value : '',
      cc: { ba: +$('#kBa').value || 0, bgl: +$('#kBgl').value || 0, bo: $('#kBo').value ? { k: $('#kBo').value, v: +$('#kBoV').value || 0 } : null, ai: +$('#kAi').value || 0, ap: +$('#kAp').value || 0, rr: +$('#kRr').value || 0, crx: $('#kCrx') ? +$('#kCrx').value || 0 : 0, opt: +$('#kOpt').value, lb: +$('#kLb').value || 0 } }));
  if (r.i !== 1) return;
  toast(mkAct(n.id, 'con', r.data)); saveLocal(); render();
}
async function mkRelUI(n) {
  if (n.kind === 'sell') {
    const r = await modal('Controproposta', `<label>Quanto chiedi (€)</label><input id="sF" type="number" min="0" step="500" value="${Math.round(n.fee * 1.25 / 500) * 500}" oninput="moneyHint(this)"><span class="money-hint"></span>`, [['Annulla'], ['Invia', 'pri']], () => ({ fee: +$('#sF').value || 0 }));
    if (r.i === 1) { toast(mkAct(n.id, 'rel', r.data)); saveLocal(); render(); }
    return;
  }
  if (n.st === 'pl') return mkContractUI(n);
  const r = await modal('Nuova offerta', `<label>Formula</label><select id="mF">${['def', 'pre', 'dr', 'ob', 'obc'].map(k => `<option value="${k}" ${n.f === k ? 'selected' : ''}>${FORM[k]}</option>`).join('')}</select>
    <label>Cifra adesso (€)</label><input id="mFee" type="number" min="0" step="500" value="${(n.ask && n.ask.fee) || Math.round(n.fee * 1.15 / 500) * 500}" oninput="moneyHint(this)"><span class="money-hint"></span>
    <label>Riscatto (€)</label><input id="mRisc" type="number" min="0" step="500" value="${(n.ask && n.ask.risc) || n.risc}" oninput="moneyHint(this)"><span class="money-hint"></span>
    <label>Percentuale sulla rivendita</label><select id="mSo">${[0, 10, 15, 20, 30].map(k => `<option value="${k}" ${n.so === k ? 'selected' : ''}>${k ? k + '%' : 'nessuna'}</option>`).join('')}</select>`,
    [['Annulla'], ['Invia', 'pri']], () => ({ f: $('#mF').value, fee: +$('#mFee').value || 0, risc: +$('#mRisc').value || 0, so: +$('#mSo').value || 0, c: n.c, dur: n.dur, rb: n.rb }));
  if (r.i !== 1) return;
  const d = r.data; if (d.f === 'pre') d.risc = 0; if (d.f !== 'def') d.so = 0;
  toast(mkAct(n.id, 'rel', d)); saveLocal(); render();
}
// i pulsanti di una trattativa (in Posta, in Trattative)
function mkNegBox(n) {
  if (!n || typeof mkMine !== 'function' || mkMine() == null) return '<p class="mute" style="margin-top:10px">Trattativa chiusa: non sei più il direttore sportivo di questa società.</p>';
  if (!n) return '';
  const x = DB.pl[n.pid], me = n.turn === 'me' && !['ok', 'ko'].includes(n.st);
  const stTxt = n.st === 'ok' ? '<span class="ok-t">✔ Conclusa</span>' : n.st === 'ko' ? '<span class="bad-t">✖ Saltata</span>' : me ? '<span class="gold">Tocca a te</span>' : '⏳ Aspetti la risposta (la settimana prossima)';
  const phase = n.kind === 'sell' ? 'Cessione' : n.kind === 'ren' ? 'Rinnovo' : n.st === 'pl' ? 'Contratto con il giocatore' : n.f === 'sv' ? 'Svincolato' : 'Accordo tra le società';
  let btn = '';
  if (me) {
    if (n.kind === 'sell') btn = `<button class="ok" data-mkn="acc" data-n="${n.id}">Accetta${n.fee ? ' ' + eur(n.fee) : ''}</button><button data-mkn="rel" data-n="${n.id}">Chiedi di più</button><button class="no" data-mkn="drop" data-n="${n.id}">Rifiuta</button>`;
    else if (n.st === 'club') btn = (n.ask ? `<button class="ok" data-mkn="acc" data-n="${n.id}">Accetta la richiesta</button>` : '') + `<button data-mkn="rel" data-n="${n.id}">Rilancia</button><button class="no" data-mkn="drop" data-n="${n.id}">Lascia stare</button>`;
    else btn = `<button class="ok" data-mkn="acc" data-n="${n.id}">Accetta le richieste</button><button data-mkn="rel" data-n="${n.id}">Fai una proposta</button><button class="no" data-mkn="drop" data-n="${n.id}">Lascia stare</button>`;
  }
  return `<div class="card" style="margin-top:14px;background:var(--panel2)"><div class="kv">
    <span>Giocatore</span><span>${x ? mkPlLink(x) + ` (${mkR(x)}, ${plEta(x)} anni)` : '—'}</span>
    <span>${n.kind === 'sell' ? 'Acquirente' : 'Società'}</span><span>${n.kind === 'sell' ? mkClLink(n.buyer) : n.seller >= 0 && n.kind !== 'ren' ? mkClLink(n.seller) : n.kind === 'ren' ? 'la tua' : 'svincolato'}</span>
    <span>Fase</span><span>${phase}</span><span>Formula</span><span>${esc(mkTermsTxt(n))}</span>
    ${x && x.cl >= 0 && n.kind !== 'ren' ? `<span>Valore di mercato</span><span>${eur(mkValue(x))} <span class="mute">· budget trasferimenti ${eur(Math.round(mkBudget().tr))}</span></span>` : ''}
    ${n.ask && n.st === 'club' && n.kind !== 'sell' ? `<span>Loro chiedono</span><span>${esc(mkTermsTxt(Object.assign({}, n, n.ask)))}</span>` : ''}
    ${n.want && n.st === 'pl' ? `<span>Il giocatore chiede</span><span>${eur(n.want.w)} l'anno · ${n.want.y} ${n.want.y > 1 ? 'stagioni' : 'stagione'}${n.want.comm ? ' · commissione ' + eur(n.want.comm) : ''}</span>` : ''}
    ${n.offer ? `<span>Tua ultima proposta</span><span>${esc(mkContrTxt(n.offer))}</span>` : ''}
    <span>Stato</span><span>${stTxt}</span></div>
    ${btn ? `<div class="row" style="margin-top:10px">${btn}</div>` : ''}
    <details style="margin-top:8px"><summary class="mute" style="font-size:.8rem">Cronologia</summary><div class="mute" style="font-size:.8rem;white-space:pre-line">${esc(n.log.join('\n'))}</div></details></div>`;
}
XVIEWS.trattative = () => {
  const m = MK(), act = m.neg.filter(n => !['ok', 'ko'].includes(n.st)).sort((a, b) => (b.turn === 'me') - (a.turn === 'me')), done = m.neg.filter(n => ['ok', 'ko'].includes(n.st)).slice(-15).reverse();
  return `<div class="grid" style="grid-template-columns:minmax(0,1fr)">${mkHead()}
   <div class="card"><h3>Trattative in corso (${act.length})</h3>${act.length ? act.map(mkNegBox).join('') : '<p class="mute">Nessuna trattativa aperta. Cerca giocatori in "Cerca giocatori" o nella scheda di un giocatore.</p>'}
    <p class="mute" style="font-size:.8rem">Come funziona: 0) se vuoi, prima un sondaggio (quanto vogliono, se lo prestano, che aria tira tra le società); 1) offerta alla società (cartellino o prestito, con o senza riscatto); 2) la società accetta, fa una controproposta o rifiuta (dopo troppe offerte basse chiude la porta); 3) con l'accordo tra le società si tratta l'ingaggio (e le clausole) con il procuratore del giocatore; a volte un altro club si inserisce e hai un'ultima occasione per pareggiare; 4) visite mediche e deposito. Le risposte arrivano la settimana dopo. Le operazioni non chiuse entro la fine della sessione saltano; svincolati, rinnovi e precontratti no.</p></div>
   ${done.length ? `<div class="card"><h3>Ultime trattative chiuse</h3><table class="stack"><tr><th>Giocatore</th><th>Tipo</th><th>Esito</th><th>Formula</th></tr>${done.map(n => { const x = DB.pl[n.pid]; return `<tr><td>${x ? mkPlLink(x) : '—'}</td><td>${n.kind === 'sell' ? 'cessione al ' + esc(club(n.buyer).name) : n.kind === 'ren' ? 'rinnovo' : 'acquisto'}</td><td>${n.st === 'ok' ? '<span class="ok-t">fatta</span>' : '<span class="bad-t">saltata</span>'}</td><td>${esc(mkTermsTxt(n))}</td></tr>`; }).join('')}</table></div>` : ''}</div>`;
};
XVIEWS.osservatori = () => {
  const m = MK(), e = S.exec, sh = m.short.map(id => DB.pl[id]).filter(Boolean);
  return `<div class="grid">
   <div class="card"><h3>Osservatori (${m.sc.length}/${mkScouts()} impegnati)</h3>${m.sc.length ? `<table class="stack"><tr><th>Giocatore</th><th>Squadra</th><th>Relazione</th></tr>${m.sc.map(z => { const x = DB.pl[z.pid]; return x ? `<tr><td>${mkPlLink(x)}</td><td>${mkClLink(x.cl, x)}</td><td>tra ${z.due - mkNow()} ${z.due - mkNow() === 1 ? 'settimana' : 'settimane'}</td></tr>` : ''; }).join('')}</table>` : '<p class="mute">Nessun osservatore al lavoro. Mandali dalla ricerca o dalla scheda di un giocatore.</p>'}
    <p class="mute" style="font-size:.8rem">Quanti osservatori hai dipende dalla categoria della società. Una relazione arriva in 2 settimane (3 se il giocatore è lontano) e ti fa conoscere il giocatore quasi del tutto. In più puoi andare a vedere tu tre giocatori a settimana (${Math.max(0, 3 - (m.seen.w === mkNow() ? m.seen.n : 0))} rimasti).</p></div>
   <div class="card"><h3>Lista obiettivi (${sh.length})</h3>${sh.length ? `<table class="stack"><tr><th>Giocatore</th><th>Pos.</th><th class="n">Età</th><th>Squadra</th><th>Livello</th><th class="n">Conosci</th><th></th></tr>${sh.map(x => `<tr><td>${mkPlLink(x)}</td><td>${posLab(x)}</td><td class="n">${plEta(x)}</td><td>${mkClLink(x.cl, x)}</td><td>${mkStars(x)}</td><td class="n">${mkKn(x)}%</td><td class="n"><button data-mka="sl" data-id="${x.id}">Togli</button> ${x.cl >= 0 && !x.ln ? `<button data-mka="son" data-id="${x.id}">Sondaggio</button> ` : ''}<button class="pri" data-mka="bid" data-id="${x.id}">Tratta</button></td></tr>`).join('')}</table>` : '<p class="mute">Vuota. Aggiungi giocatori con ☆ dalla ricerca o dalla scheda.</p>'}</div>
   ${typeof dsMisHTML === 'function' ? dsMisHTML() : ''}
   <div class="card" style="grid-column:1/-1"><h3>Ultime relazioni</h3>${m.rep.length ? m.rep.slice(0, 8).map(r => { const x = DB.pl[r.pid]; return `<div style="margin-bottom:10px"><b>${x ? mkPlLink(x) : '—'}</b><div class="mute" style="white-space:pre-line;font-size:.85rem">${esc(r.t)}</div></div>`; }).join('') : '<p class="mute">Nessuna relazione ancora.</p>'}</div></div>`;
};
XBIND.osservatori = () => { if (typeof dsMisBind === 'function') dsMisBind(); };
XVIEWS.mister = () => dsMisterView();
XBIND.mister = () => dsMisterBind();
XVIEWS.mstor = () => `<div class="grid" style="grid-template-columns:minmax(0,1fr)">${clubMarketHTML(S.exec.job.clubId)}</div>`;
XVIEWS.staff = () => {
  const e = S.exec, c = club(e.job.clubId), k = e.cl.coach, cands = coachCandidates();
  return `<div class="grid"><div class="card"><h3>Allenatore della prima squadra</h3><div class="kv">
    <span>Allenatore</span><span><b>${esc(k.nome)}</b></span><span>Qualità</span><span>${starsOf(k.q * 5)}</span><span>Patentino</span><span>${esc(k.lic)}</span><span>Ingaggio</span><span>${eur(k.sal)}</span></div>
    <p class="mute" style="font-size:.82rem">Un allenatore migliore alza il rendimento della squadra. Esonerarlo costa metà del suo ingaggio.</p></div>
   <div class="card"><h3>Allenatori liberi</h3><table class="stack"><tr><th>Allenatore</th><th>Qualità</th><th>Patentino</th><th class="n">Ingaggio</th><th></th></tr>
    ${cands.map((x, i) => `<tr><td>${esc(x.nome)}</td><td>${starsOf(x.q * 5)}</td><td>${esc(x.lic)}</td><td class="n">${eur(x.sal)}</td><td class="n">${typeof uiBtn === 'function' ? uiBtn('Ingaggia', { kind: 'pri', data: { hire: i }, cost: Math.round(S.exec.cl.coach.sal * 0.5), title: 'Esonerare l\'allenatore di adesso costa metà del suo ingaggio' }) : `<button class="pri" data-hire="${i}">Ingaggia</button>`}</td></tr>`).join('')}</table>
    <p class="mute" style="font-size:.8rem">La lista si aggiorna ogni settimana.</p></div></div>${typeof staffView === 'function' ? staffView() : ''}`;
};
XBIND.staff = () => { if (typeof staffBind === 'function') staffBind(); XBIND.staffC(); };
XBIND.staffC = () => document.querySelectorAll('[data-hire]').forEach(b => b.onclick = async () => {
  const r = await modal('Cambiare allenatore?', 'L\'attuale allenatore viene esonerato.', [['Annulla'], ['Conferma', 'pri']]);
  if (r.i === 1) { const er = hireCoach(+b.dataset.hire); toast(er || 'Nuovo allenatore ingaggiato'); saveLocal(); render(); }
});

XVIEWS.vivaio = () => {
  // V.0.25.0: il settore giovanile vero (gli stessi ragazzi e campionati di tutte le modalità); qui anche gli investimenti
  const e = S.exec, c = club(e.job.clubId), inv = e.cl && e.cl.youthInv;
  const sel = (k, n) => `<label>${n}: <b>${inv[k]}%</b></label><input type="range" min="0" max="100" value="${inv[k]}" data-inv="${k}">`;
  YTV.c = YTV.c != null && YTV.c !== c.id ? YTV.c : c.id;
  return (inv && e.job.role !== 'pres' ? `<div class="card" style="margin-bottom:14px"><h3>Investimenti nel settore giovanile</h3>
    <div class="kv"><span>Livello del vivaio</span><span>${starStr(stars(c.youth))}</span><span>Inizio stagione</span><span>${starStr(stars(e.cl.startYouth))}</span></div>
    ${sel('str', 'Strutture e campi')}${sel('tec', 'Tecnici e istruttori')}${sel('sco', 'Osservatori sul territorio')}
    <p class="mute" style="font-size:.8rem">Le tre voci si dividono il 100% del budget del vivaio. Strutture e tecnici fanno crescere il livello del settore giovanile (e i ragazzi nuovi che arrivano ogni anno); gli osservatori portano ragazzi migliori.</p></div>` : '') + ytView();
};
XBIND.vivaio = () => {
  document.querySelectorAll('[data-inv]').forEach(r => r.onchange = () => {
    const inv = S.exec.cl.youthInv, k = r.dataset.inv, v = +r.value, others = Object.keys(inv).filter(x => x !== k);
    const rest = 100 - v, sum = others.reduce((a, x) => a + inv[x], 0) || 1;
    inv[k] = v; others.forEach((x, i) => inv[x] = i === 0 ? Math.round(rest * inv[x] / sum) : 0);
    inv[others[1]] = 100 - v - inv[others[0]];
    saveLocal(); render();
  });
  ytBind();
};

XVIEWS.osserva = () => {
  const e = S.exec, t = e.task;
  const reps = e.reports.filter(r => r.state !== 'old');
  return `<div class="grid"><div class="card"><h3>Il tuo incarico</h3>
    <label>Zona da battere</label><select id="tA">${Object.entries(AREE).map(([k, v]) => `<option value="${k}" ${t.area === k ? 'selected' : ''}>${v.n}</option>`).join('')}</select>
    <label>Livello</label><select id="tL">${Object.entries(LIVELLI).map(([k, v]) => `<option value="${k}" ${t.liv === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
    <p class="mute" style="font-size:.82rem;margin-top:10px">Ogni settimana giri i campi della zona. A fine stagione la società giudica le tue segnalazioni: un vero talento ti fa crescere di reputazione, un abbaglio no. E se scarti un ragazzo che poi esplode, si viene a sapere.</p></div>
   <div class="card"><h3>Relazioni</h3>${reps.length ? `<table class="stack"><tr><th>Giocatore</th><th class="n">Età</th><th>Pos.</th><th>Squadra</th><th>Il tuo giudizio sul potenziale</th><th></th></tr>
    ${reps.map(x => `<tr><td>${esc(x.nome)} ${esc(x.cognome)}</td><td class="n">${x.eta}</td><td>${posLab(x)}</td><td>${esc(club(x.clubId).name)}</td><td>${starStr(stars(x.est))}</td>
      <td class="n">${x.state === 'new' ? `<button class="ok" data-sig="${x.rid}">Segnala</button> <button data-sca="${x.rid}">Scarta</button>` : x.state === 'sig' ? '<span class="pill gold">segnalato</span>' : '<span class="pill">scartato</span>'}</td></tr>`).join('')}</table>` : '<p class="mute">Ancora nessuna relazione: continua a girare i campi.</p>'}</div></div>`;
};
XBIND.osserva = () => {
  $('#tA').onchange = ev => { S.exec.task.area = ev.target.value; saveLocal(); };
  $('#tL').onchange = ev => { S.exec.task.liv = ev.target.value; saveLocal(); };
  document.querySelectorAll('[data-sig]').forEach(b => b.onclick = () => { reportAction(+b.dataset.sig, 'sig'); saveLocal(); render(); });
  document.querySelectorAll('[data-sca]').forEach(b => b.onclick = () => { reportAction(+b.dataset.sca, 'sca'); saveLocal(); render(); });
};

XVIEWS.cal = () => calView();
XBIND.cal = () => { if (typeof amBind === 'function') amBind(); };
XVIEWS.comp = () => {
  const j = S.exec.job; if (!j) return `<div class="card"><p class="mute">Senza incarico. Tutti i campionati sono in "Campionati".</p></div>`;
  return `<div class="grid">${tableCard(compOfClub(j.clubId), j.clubId)}${cupsBox(j.clubId)}<div class="card"><h3>Risultati</h3>${resTable(S.myRes.slice().reverse())}</div></div>`;
};
XVIEWS.mondo = () => VIEWS.mondo();
XBIND.mondo = () => BIND.mondo();
XVIEWS.carriera = () => {
  const e = S.exec, h = e.hist, ch = S.coach ? S.coach.hist : [], ph = S.hist;
  const tot = ph.reduce((a, x) => ({ pres: a.pres + x.pres, gol: a.gol + x.gol }), { pres: 0, gol: 0 });
  return `<div class="grid">${lifeCareerCard()}${typeof exMatesHTML === 'function' ? exMatesHTML() : ''}${typeof bondsHTML === 'function' ? bondsHTML() : ''}
   <div class="card"><h3>Da allenatore</h3>${ch.length ? `<div class="kv"><span>Stagioni</span><span>${ch.length}</span><span>Patentino più alto</span><span>${esc(bestLic())}</span></div>` : '<p class="mute">—</p>'}</div>
   <div class="card"><h3>Da calciatore</h3>${ph.length ? `<div class="kv"><span>Stagioni</span><span>${ph.length}</span><span>Presenze</span><span>${tot.pres}</span><span>Gol</span><span>${tot.gol}</span></div>` : `<p class="mute">${esc(PASSATO[e.from] ? PASSATO[e.from].n : '—')}</p>`}</div></div>`;
};

// pulsanti di mercato ovunque (tabelle, schede, Posta): un solo gestore
document.addEventListener('click', async ev => {
  const a = ev.target.closest('[data-mka],[data-mkn]');
  if (!a || typeof S === 'undefined' || !S || S.mode !== 'exec' || mkMine() == null) return;
  const md = a.closest('.modal'); if (md) md.remove();         // chiude la scheda da cui arriva il clic
  if (a.dataset.mkn) {
    const n = mkNeg(+a.dataset.n); if (!n) return;
    if (a.dataset.mkn === 'rel') return mkRelUI(n);
    if (a.dataset.mkn === 'acc' && n.st === 'pl' && n.kind !== 'sell') {
      const r = await modal('Accettare le richieste?', `Firmi ${esc(mkNm(DB.pl[n.pid]))} a ${eur(n.want.w)} l'anno per ${n.want.y} ${n.want.y > 1 ? 'stagioni' : 'stagione'}${n.want.comm ? ', più ' + eur(n.want.comm) + ' di commissione' : ''}${n.fee ? ', e alla società vanno ' + eur(n.fee) : ''}.`, [['Annulla'], ['Firma', 'pri']]);
      if (r.i !== 1) return;
    }
    toast(mkAct(n.id, a.dataset.mkn) || ''); saveLocal(); render(); return;
  }
  const id = +a.dataset.id, k = a.dataset.mka;
  if (k === 'sl') toast(mkToggleShort(id));
  else if (k === 'vis') toast(mkVisiona(id));
  else if (k === 'oss') toast(mkSendScout(id));
  else if (k === 'son' && typeof mkProbe === 'function') toast(mkProbe(id));
  else if (k === 'bid') return mkBidUI(id);
  else if (k === 'ren') return mkRenewUI(id);
  else if (k === 'resc') return mkRescUI(id);
  else if (k === 'play' && typeof dsPlay === 'function') toast(dsPlay(id, 'any'));
  saveLocal(); render();
});

/* ---------- presidente (V.0.8.0) ---------- */
function presSaleCard() {
  const e = S.exec, l = clubsForSale().slice().sort((a, b) => b.price - a.price), p = S.player;
  if (!l.length) return '';
  return `<div class="card"><h3>Società in vendita</h3><p class="mute" style="font-size:.85rem;margin-top:0">Il tuo patrimonio: <b>${eur(Math.round(p.money))}</b>. Il prezzo è quello delle quote; i debiti (o i soldi in cassa) passano a te. L'elenco cambia ogni tre mesi.</p>
   <table class="stack"><tr><th></th><th>Società</th><th>Categoria</th><th>Prezzo</th><th>Debiti</th><th>Bacino</th><th></th></tr>
   ${l.map(o => { const c = club(o.id); return `<tr><td>${crest(c)}</td><td><a class="lnk" data-lc="${c.id}">${esc(c.name)}</a>${o.idol ? ' <span class="pill gold">qui eri un idolo</span>' : ''}<br><span class="mute" style="font-size:.78rem">${esc(c.city)}${c.nat && FXN[c.nat] ? ' · ' + esc(FXN[c.nat].paese) : ''}</span></td><td>${lgName(c)}</td>
     <td>${eur(o.price)}</td><td>${o.debt > 0 ? '<span class="bad-t">' + eur(o.debt) + '</span>' : 'in cassa ' + eur(-o.debt)}</td><td>${starStr(clamp(clubSize(c) * 2.5, 0.5, 5))}</td>
     <td class="n"><button class="pri" data-buy="${o.id}" ${p.money >= o.price ? '' : 'disabled'}>${p.money >= o.price ? 'Compra' : 'Troppo cara'}</button></td></tr>`; }).join('')}</table></div>`;
}
const fansBar = v => confBar(v) + `<span class="mute" style="font-size:.8rem">${Math.round(v)}/100</span>`;
function presLedTable(led, cols) {
  const ks = Object.keys(PR_VOCI), ent = ks.filter(k => (led[k] || 0) > 0), usc = ks.filter(k => (led[k] || 0) < 0);
  const tot = Object.values(led).reduce((a, b) => a + b, 0);
  return `<table><tr><th>Entrate</th><th class="n"></th></tr>${ent.map(k => `<tr><td>${PR_VOCI[k]}</td><td class="n ok-t">${eur(Math.round(led[k]))}</td></tr>`).join('') || '<tr><td class="mute">—</td><td></td></tr>'}
    <tr><th>Uscite</th><th></th></tr>${usc.map(k => `<tr><td>${PR_VOCI[k]}</td><td class="n bad-t">${fmtK(led[k])}</td></tr>`).join('') || '<tr><td class="mute">—</td><td></td></tr>'}
    <tr><td><b>Risultato</b></td><td class="n"><b class="${tot >= 0 ? 'ok-t' : 'bad-t'}">${fmtK(tot)}</b></td></tr></table>`;
}
function presHome() {
  const e = S.exec, p = P_(), c = club(presCid()), z = presCoach(), pos = posNow();
  const avg = p.att.length ? Math.round(p.att.reduce((a, b) => a + b, 0) / p.att.length) : 0;
  return `<div class="grid">
   <div class="card hl"><div class="row">${crest(c, true)}<div><h2 style="margin:0">${esc(c.name)}</h2><span class="mute">Presidente ${esc(S.player.nome)} ${esc(S.player.cognome)} · dal ${seasonLabel(p.since)} · ${lgName(c)}</span></div></div>
    <div class="kv" style="margin-top:12px"><span>Classifica</span><span>${pos}° in ${esc(compOfClub(c.id).name)} (obiettivo: ${OBJ_L[p.obj].toLowerCase()}, ${presExpPos()}° o meglio)</span>
     <span>Cassa</span><span class="${p.cash < 0 ? 'bad-t' : ''}">${fmtK(p.cash)}${p.loan ? ' · prestito ' + eur(p.loan) : ''}</span><span>Risultato della stagione</span><span>${fmtK(Object.values(p.led).reduce((a, b) => a + b, 0))}</span>
     <span>Il tuo patrimonio</span><span>${eur(Math.round(S.player.money))}</span>
     <span>Umore dei tifosi</span><span>${fansBar(p.fans)}</span><span>Spettatori medi</span><span>${avg || '—'} / ${p.cap} posti${p.abb ? ' · ' + p.abb + ' abbonati' : ''}</span>
     <span>Allenatore</span><span>${z ? `<a class="lnk" data-lk="${z.id}">${esc(z.name)}</a> ${starsOf(coachQ(z) * 5)}` : '—'}</span><span>Direttore sportivo</span><span>${esc(p.ds.nome)} ${starsOf(p.ds.q * 5)}</span>
     <span>Sponsor di maglia</span><span>${p.spons ? esc(p.spons.n) + ' · ' + eur(p.spons.amt) + '/anno' : '<span class="bad-t">nessuno</span>'}</span><span>Forza squadra</span><span>${starStr(stars(c.str))}</span></div></div>
   <div class="card"><h3>Ultimi risultati</h3>${resTable(S.myRes.slice(-6).reverse())}</div>
   <div class="card"><h3>Posta recente</h3>${S.msgs.slice(0, 6).map(m => `<div class="msg ${m.read ? '' : 'unread'}" data-m="${m.id}"><div><div class="t">${esc(m.title)}${m.state === 'open' ? ' <span class="pill gold">da decidere</span>' : ''}</div><div class="f">${esc(m.from)}</div></div></div>`).join('')}</div></div>`;
}
XVIEWS.bilancio = () => {
  const p = P_(), c = club(presCid()), sel = (id, L, cur) => `<select id="${id}">${L.map(([k, n]) => `<option value="${k}" ${cur === k ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
  const wb = presWages();
  return `<div class="grid">
   <div class="card"><h3>Stagione ${seasonLabel(S.season)} (finora)</h3>${presLedTable(p.led)}
    <p class="mute" style="font-size:.8rem">Ricavi attesi in un anno per una società come la nostra: circa ${eur(Math.round(p.R))}. Le entrate fisse arrivano settimana per settimana, i biglietti a ogni partita in casa, gli abbonamenti in estate.</p></div>
   <div class="card"><h3>Le tue decisioni</h3><div class="kv">
     <span>Cassa</span><span class="${p.cash < 0 ? 'bad-t' : ''}">${fmtK(p.cash)} (scoperto concesso fino a ${eur(Math.round(p.R * 0.15))}, al 7%)</span>
     <span>Prestito bancario</span><span>${eur(p.loan)} al 5%</span>
     <span>Monte ingaggi</span><span class="${wb > p.tetto * p.R ? 'bad-t' : ''}">${eur(wb)} (tetto ${eur(Math.round(p.tetto * p.R))})</span></div>
    <label>Prezzo dei biglietti</label>${sel('pPrice', PRICE_L.map(x => [x[0], x[1]]), p.price_l)}
    <label>Investimento nel settore giovanile</label>${sel('pYinv', YINV_L.map(x => [x[0], x[1]]), p.yinv)}
    <label>Tetto ingaggi per il DS (sui ricavi attesi)</label>${sel('pTetto', [[0.5, '50%: prudente'], [0.6, '60%'], [0.65, '65%: normale'], [0.75, '75%'], [0.9, '90%: tutto sulla squadra']].map(([v, n]) => [String(v), n]), String(p.tetto))}
    <label>Budget per i trasferimenti del DS (€)</label><input id="pMb" type="number" step="1000" min="0" value="${Math.round(p.mb)}">
    <label>Obiettivo dichiarato</label>${sel('pObj', OBJ_L.map((n, i) => [String(i), n]), String(p.obj))}
    <div class="row" style="margin-top:12px;flex-wrap:wrap;gap:6px"><button id="pRecap">Versa soldi tuoi in società…</button>${p.loan ? '<button id="pRepay">Restituisci il prestito…</button>' : ''}</div>
    <p class="mute" style="font-size:.8rem">Il DS compra e firma da solo, ma solo dentro il budget e il tetto ingaggi. Un obiettivo alto alza le attese dei tifosi: se i risultati non arrivano, l'umore cala. Prezzi alti incassano di più a partita ma portano meno gente.</p></div>
   <div class="card" style="grid-column:1/-1"><h3>Stagioni precedenti</h3>${p.hist.length ? `<table class="stack"><tr><th>Stagione</th><th>Categoria</th><th class="n">Pos.</th><th class="n">Spettatori</th><th class="n">Umore</th><th class="n">Risultato</th><th class="n">Cassa a fine anno</th></tr>
    ${p.hist.map(h => `<tr><td>${h.s}</td><td>${lgName(h)}</td><td class="n">${h.pos}°</td><td class="n">${h.att}</td><td class="n">${h.fans}</td><td class="n ${h.tot >= 0 ? 'ok-t' : 'bad-t'}">${fmtK(h.tot)}</td><td class="n">${fmtK(h.cash)}</td></tr>`).join('')}</table>` : '<p class="mute">Nessuna stagione chiusa da presidente.</p>'}</div></div>`;
};
XBIND.bilancio = () => {
  const on = (id, k) => { if ($('#' + id)) $('#' + id).onchange = ev => { presSet(k, ev.target.value); saveLocal(); render(); }; };
  on('pPrice', 'price_l'); on('pYinv', 'yinv'); on('pTetto', 'tetto'); on('pMb', 'mb'); on('pObj', 'obj');
  $('#pRecap').onclick = async () => { const r = await modal('Versare soldi in società', `Hai ${eur(Math.round(S.player.money))}.<label>Quanto versi (€)</label><input id="rv" type="number" step="1000" min="0" value="${Math.max(0, Math.round(-P_().cash / 1000) * 1000)}">`, [['Annulla'], ['Versa', 'pri']], () => +$('#rv').value || 0);
    if (r.i === 1) { toast(presRecap(r.data) || ''); saveLocal(); render(); } };
  if ($('#pRepay')) $('#pRepay').onclick = async () => { const r = await modal('Restituire il prestito', `<label>Quanto restituisci (€)</label><input id="rv" type="number" step="1000" min="0" value="${P_().loan}">`, [['Annulla'], ['Restituisci', 'pri']], () => +$('#rv').value || 0);
    if (r.i === 1) { toast(presRepay(r.data) || ''); saveLocal(); render(); } };
};
XVIEWS.stadio = () => {
  const p = P_(), c = club(presCid()), avg = p.att.length ? Math.round(p.att.reduce((a, b) => a + b, 0) / p.att.length) : 0;
  return `<div class="grid">
   <div class="card"><h3>Lo stadio</h3><div class="kv"><span>Capienza</span><span>${p.cap} posti</span><span>Comfort</span><span>${starStr(p.comf)}</span>
    <span>Spettatori medi</span><span>${avg || '—'}${avg ? ' (' + Math.round(avg / p.cap * 100) + '% di riempimento)' : ''}</span><span>Abbonati</span><span>${p.abb || '—'}</span>
    <span>Lavori</span><span>${p.works ? `${WORKS[p.works.k].n}: ${p.works.perm ? 'si aspettano i permessi del comune' : 'finiscono tra ' + (p.works.end - mkNow()) + ' settimane'}` : 'nessuno'}</span></div>
    <h3 style="margin-top:14px">Investimenti</h3>${Object.entries(WORKS).filter(([k, W]) => !(W.one && (p.done || {})[k]) && !(W.c && c.tier <= 1) && !(k === 'sint' && (c.tier <= 1 || clubField(c) === 'sint'))).map(([k, W]) => `<div class="row" style="justify-content:space-between;margin:6px 0"><span>${W.n}<br><span class="mute" style="font-size:.8rem">${eur(presWorkCost(k))}${W.fix && club(presCid()).tier >= 3 ? ' (il resto lo mettono il comune e il bando regionale)' : ''} · ${W.d} settimane</span></span><button data-work="${k}" ${p.works ? 'disabled' : ''}>Avvia</button></div>`).join('')}</div>
   <div class="card"><h3>I tifosi</h3><div class="kv"><span>Umore</span><span>${fansBar(p.fans)}</span><span>Cosa si aspettano</span><span>${OBJ_L[p.obj]}</span><span>Ultime presenze</span><span>${p.att.slice(-6).join(' · ') || '—'}</span></div>
    <p class="mute" style="font-size:.8rem">L'umore sale con le vittorie e con i risultati sopra le attese, scende con le sconfitte e con le promesse non mantenute. Conta per gli spettatori, il merchandising, gli sponsor e per le contestazioni.</p></div></div>`;
};
{ const _st = XVIEWS.stadio; XVIEWS.stadio = () => _st().replace(/<\/div>\s*$/, '') + (typeof presClubHTML === 'function' ? presClubHTML() : '') + '</div>'; }
XBIND.stadio = () => document.querySelectorAll('[data-work]').forEach(b => b.onclick = () => { toast(presWork(b.dataset.work) || ''); saveLocal(); render(); });
XVIEWS.pstaff = () => {
  const p = P_(), z = presCoach(), cands = presCoachCands(), ds = presDSCands();
  return `<div class="grid" style="grid-template-columns:minmax(0,1fr)">
   <div class="card"><h3>Allenatore</h3>${z ? `<div class="kv"><span>Nome</span><span><a class="lnk" data-lk="${z.id}">${esc(z.name)}</a></span><span>Qualità</span><span>${starsOf(coachQ(z) * 5)}</span><span>Stile e modulo</span><span>${{ tat: 'tattico', tec: 'tecnico', fis: 'atletico' }[z.style]} · ${z.mod}</span><span>Ingaggio</span><span>${eur(presCoachSal(z))}</span><span>In panchina dal</span><span>${seasonLabel(z.since)}</span></div>` : '<p class="bad-t">Nessun allenatore!</p>'}
    ${p.sack ? '<p class="gold">Hai deciso l\'esonero: scegli il sostituto qui sotto, oppure affida la squadra a un traghettatore.</p>' : ''}
    ${z ? `<div class="row" style="gap:6px;margin-top:8px"><button data-tragh="1" ${p.sack ? 'class="pri"' : ''}>Esonera e affida la squadra a un traghettatore</button></div>` : ''}${p.tragh && z && z.id === p.tragh ? '<p class="mute" style="font-size:.85rem">In panchina c\'è il traghettatore: puoi sempre scegliere un allenatore qui sotto.</p>' : ''}
    <h3 style="margin-top:14px">Allenatori liberi</h3><table class="stack"><tr><th>Nome</th><th class="n">Età</th><th>Qualità</th><th>Stile</th><th>Modulo</th><th class="n">Ingaggio</th><th></th></tr>
    ${cands.map(x => `<tr><td><a class="lnk" data-lk="${x.id}">${esc(x.name)}</a></td><td class="n">${Math.floor(ageAtNato(x.nato))}</td><td>${starsOf(coachQ(x) * 5)}</td><td>${{ tat: 'tattico', tec: 'tecnico', fis: 'atletico' }[x.style]}</td><td>${x.mod}</td><td class="n">${eur(presCoachSal(x))}</td><td class="n"><button class="pri" data-hc="${x.id}">${z ? 'Esonera e prendi' : 'Prendi'}</button></td></tr>`).join('') || '<tr><td colspan="7" class="mute">Nessuno disponibile.</td></tr>'}</table>
    <p class="mute" style="font-size:.8rem">Esonerare costa metà dell'ingaggio dell'allenatore (un quarto a stagione finita).</p></div>
   <div class="card"><h3>Direttore sportivo</h3><div class="kv"><span>Nome</span><span>${esc(p.ds.nome)}</span><span>Qualità</span><span>${starsOf(p.ds.q * 5)}</span><span>Ingaggio</span><span>${eur(p.ds.sal)}</span></div>
    <h3 style="margin-top:12px">Cosa fa il DS</h3><p style="font-size:.9rem;margin-top:0">Il mercato lo fa lui: compra, vende, firma gli svincolati e rinnova, dentro i limiti che gli dai tu: il <b>budget per i trasferimenti</b> e il <b>tetto ingaggi</b> (Bilancio), e la <b>linea</b> qui sotto. A fine sessione ti manda il resoconto; tutti i movimenti sono in «Mercato della società».</p>
    <div class="kv"><span>Linea di mercato</span><span><select id="dsLinea" style="width:auto">${Object.entries(DS_LINEA).map(([k, v]) => `<option value="${k}" ${presDSLinea() === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select><br><span class="mute" style="font-size:.8rem">${DS_LINEA[presDSLinea()][1]}</span></span>
      <span>Budget trasferimenti</span><span>${eur(Math.round(p.mb))}</span><span>Monte ingaggi</span><span>${eur(Math.round(presWages()))} su ${eur(Math.round(p.tetto * p.R))}</span></div>
    <p class="mute" style="font-size:.8rem">Un DS bravo trova giocatori migliori con gli stessi soldi.</p>
    <table class="stack"><tr><th>Candidato</th><th>Qualità</th><th class="n">Ingaggio</th><th></th></tr>${ds.map((d, i) => `<tr><td>${esc(d.nome)}</td><td>${starsOf(d.q * 5)}</td><td class="n">${eur(d.sal)}</td><td class="n"><button data-hd="${i}">Assumi</button></td></tr>`).join('')}</table></div></div>${typeof staffView === 'function' ? staffView() : ''}`;
};
XBIND.pstaff = () => {
  if (typeof staffBind === 'function') staffBind();
  document.querySelectorAll('[data-hc]').forEach(b => b.onclick = async () => { const r = await modal('Cambiare allenatore?', 'Il nuovo allenatore arriva subito.', [['Annulla'], ['Confermo', 'pri']]); if (r.i === 1) { toast(presHireCoach(+b.dataset.hc) || 'Fatto'); saveLocal(); render(); } });
  document.querySelectorAll('[data-hd]').forEach(b => b.onclick = () => { toast(presHireDS(+b.dataset.hd)); saveLocal(); render(); });
  const tg = document.querySelector('[data-tragh]'); if (tg) tg.onclick = async () => { const r = await modal('Esonero', 'Esoneri l\'allenatore e la squadra passa a un traghettatore (l\'allenatore delle giovanili o il vice). Potrai scegliere il nuovo allenatore quando vuoi.', [['Annulla'], ['Confermo', 'pri']]); if (r.i === 1) { toast(presCaretaker()); saveLocal(); render(); } };
  const dl = $('#dsLinea'); if (dl) dl.onchange = () => { P_().dsL = dl.value; toast('Linea del DS: ' + DS_LINEA[dl.value][0]); saveLocal(); render(); };
};
XVIEWS.psquadra = () => {
  const cid = presCid(), caps = typeof clubCaps === 'function' ? clubCaps(cid) : null, c = club(cid), ros = rosterOf(cid).slice().sort((a, b) => 'PDCA'.indexOf(a.ruolo) - 'PDCA'.indexOf(b.ruolo) || b.ovr - a.ovr), xi = new Set(dbBestXI(ros).map(x => x.id));
  const news = (DB.news || []).filter(n => n[2] === cid || n[3] === cid).slice(-12).reverse();
  return `<div class="grid" style="grid-template-columns:minmax(0,1fr)">${typeof presVisitHTML === 'function' ? presVisitHTML() : ''}<div class="card"><h3>Rosa della prima squadra (${ros.length})</h3>
   <table class="stack"><tr><th>Pos.</th><th>Giocatore</th><th class="n">Età</th><th>Livello</th><th class="n">Ingaggio</th><th class="n">Contratto</th><th class="n">Cond.</th><th>Stress</th>${typeof PS_TH !== 'undefined' ? PS_TH : ''}</tr>
   ${ros.map(x => `<tr><td>${posLab(x)}</td><td><a class="lnk" data-lq="${x.id}">${esc(x.nome)} ${esc(x.cognome)}</a>${typeof capTag === 'function' ? capTag(x, caps) : ''} ${typeof natTag === 'function' ? natTag(x) : ''}${xi.has(x.id) ? ' <span class="pill">titolare</span>' : ''}</td><td class="n">${plEta(x)}</td><td>${starStr(stars(x.ovr))}</td><td class="n">${eur(plWage(x))}</td><td class="n">${x.ln ? 'prestito' : x.ct + (x.ct > 1 ? ' stagioni' : ' stagione')}</td>${typeof condCells === 'function' ? condCells(x) : '<td></td><td></td>'}${typeof psCells === 'function' ? psCells(x) : ''}</tr>`).join('')}</table>
   <p class="mute" style="font-size:.8rem">La rosa la costruisce il tuo direttore sportivo, dentro il budget e il tetto ingaggi che decidi in Bilancio. I movimenti arrivano ogni mese in Posta.</p></div></div>`;
};
XBIND.psquadra = () => document.querySelectorAll('[data-pv]').forEach(b => b.onclick = () => { toast(presVisit(b.dataset.pv)); saveLocal(); render(); });
// le scelte del presidente in Posta
document.addEventListener('click', ev => {
  const a = ev.target.closest('[data-pc]'); if (!a || typeof S === 'undefined' || !S || S.mode !== 'exec') return;
  const m = S.msgs.find(x => x.id === +a.dataset.pc); if (!m) return;
  const t = a.dataset.k === 'take' ? presTake(m) : a.dataset.k === 'no' ? (m.state = 'declined', '') : presChoice(m.id, a.dataset.k);
  if (t) toast(t); saveLocal(); render();
});
/* V.0.33.0: l'efficacia tattica dell'allenatore vista da DS e presidente */
{ const _ps = XVIEWS.pstaff; XVIEWS.pstaff = () => _ps().replace(/<\/div>\s*$/, '') + (typeof effExecHTML === 'function' ? effExecHTML(presCid()) : '') + '</div>'; }
{ const _mi = XVIEWS.mister; XVIEWS.mister = () => { const h = _mi(); return typeof dsOn === 'function' && dsOn() && typeof effExecHTML === 'function' ? h.replace(/<\/div>\s*$/, '') + effExecHTML(dsMine()) + '</div>' : h; }; }

XVIEWS.agenzia = () => agyView(); XBIND.agenzia = () => agyBind();

/* ================= V.0.43.0 — grafica fase 4: Panoramica a cruscotto, telefono (menu in basso, tabelle a schede) ================= */
// il contesto del cruscotto: squadra, campionato, i due indicatori che contano e l'obiettivo, per ogni modalità
function dashCtx() {
  try {
    if (S.mode === 'coach') { const co = S.coach, j = co.job; if (!j || !co.team) return null;
      return { cid: j.clubId, comp: jobComp(), mood: [['Fiducia della società', co.board ? co.board.conf : null], ['Morale della squadra', co.team.morale]], obj: co.board && co.board.label }; }
    if (S.mode === 'exec') { const e = S.exec, j = e.job; if (!j) return null;
      const pres = j.role === 'pres', p = pres && typeof P_ === 'function' ? P_() : null;
      return { cid: j.clubId, comp: compOfClub(j.clubId), mood: pres ? [['Umore dei tifosi', p && p.fans != null ? p.fans : null]] : [['Fiducia del presidente', e.board && e.board.exp ? e.board.conf : null], ['Rapporto con il mister', e.cl && e.cl.dsr ? e.cl.dsr.rel : null]], obj: e.board && e.board.label }; }
    const p = S.player; if (!p || p.status === 'retired') return null;
    const c = myClub(); if (!c) return null;
    const comp = p.status === 'youth' && S.youth ? S.youth : compOfClub(c.id);
    return { cid: c.id, comp, mood: [['Fiducia del mister', p.fid], ['Morale', p.morale]], obj: null };
  } catch (e) { return null; }
}
function dashNext(comp, cid) {
  if (!comp || !comp.weeks) return null;
  const done = typeof flowCur === 'function' && flowCur() && flowCur().done;
  for (const w of comp.weeks) { if (w < S.week || (Math.ceil(w) === S.week && done)) continue; const m = matchOfWeek(comp, cid, w); if (!m) continue; const on = club(m.opp) ? club(m.opp).name : ''; if (S.myRes.some(r => r.season === S.season && r.week === Math.ceil(w) && r.opp === on)) continue; return Object.assign({ w }, m); }   // già giocata
  return null;
}
function dashHTML() {
  const x = dashCtx(); if (!x || !x.comp) return '';
  const c = club(x.cid), comp = x.comp, nx = dashNext(comp, x.cid);
  let tbl = null; try { if (!comp.base && comp.rounds) { const t = sortedTable(comp), i = t.findIndex(r => r.id === x.cid); if (i >= 0) tbl = { pos: i + 1, n: t.length, pts: t[i].pt, gap: t[0].pt - t[i].pt }; } } catch (e) { }
  const form = S.myRes.filter(r => r.gf != null && r.played !== false).slice(-5);
  const unread = S.msgs.filter(m => !m.read), dec = S.msgs.filter(m => m.state === 'open');
  const oc = nx ? club(nx.opp) : null, dd = nx ? weekDate(S.season, Math.ceil(nx.w)) : null;
  if (dd) dd.setDate(dd.getDate() + (nx.w % 1 ? 2 : 6));   // la domenica, o il mercoledì del turno infrasettimanale (come nel Calendario)
  const tile = (t, body, go) => `<div class="dtile"${go ? ` data-go="${go}"` : ''}><div class="dt-h">${t}</div>${body}</div>`;
  return `<div class="dash">
    ${tile(uiIcon('ball') + ' Prossima partita', nx && oc ? `<div class="dt-m">${crest(c)}<span class="mute">${nx.home ? 'in casa' : 'fuori'}</span>${crest(oc)}</div><b>${esc(oc.name)}</b><div class="mute">${esc(nx.comp)}${dd ? ' · ' + dd.toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' }) : ''}</div>` : '<div class="mute">Nessuna partita in calendario.</div>', S.mode === 'player' ? 'partita' : 'cal')}
    ${tile(uiIcon('trophy') + ' Classifica', tbl ? `<div class="dt-big">${tbl.pos}°<small>/${tbl.n}</small></div><div>${tbl.pts} punti${tbl.gap ? ` · <span class="mute">−${tbl.gap} dalla prima</span>` : ' · <span class="ok-t">in testa</span>'}</div>` : `<div class="mute">${comp.base ? 'Attività di base: niente classifica' : 'Classifica non ancora disponibile'}</div>`, 'mondo')}
    ${tile(uiIcon('chart') + ' Forma', form.length ? `<div class="dt-form">${form.map(r => { const k = r.gf > r.ga ? 'v' : r.gf < r.ga ? 'p' : 'n'; return `<span class="fr ${k}" title="${esc(r.opp || '')} ${r.gf}-${r.ga}">${k.toUpperCase()}</span>`; }).join('')}</div><div class="mute">ultime ${form.length}</div>` : '<div class="mute">Ancora nessuna partita.</div>')}
    ${tile(uiIcon('heart') + ' Umore', x.mood.filter(m => m[1] != null).map(([n, v]) => `<div class="dt-bar"><span>${n}</span>${uiBar(v, { full: 1 })}</div>`).join('') || '<div class="mute">—</div>')}
    ${tile(uiIcon('mail') + ' Posta', `<div class="dt-big">${unread.length}<small> da leggere</small></div>${dec.length ? `<div class="gold">${dec.length} ${dec.length > 1 ? 'decisioni' : 'decisione'} da prendere</div>` : ''}${unread.slice(0, 2).map(m => `<div class="dt-msg">${esc(m.title)}</div>`).join('')}`, 'posta')}
    ${x.obj ? tile(uiIcon('flag') + ' Obiettivo', `<b>${esc(x.obj)}</b>`) : ''}
  </div>`;
}
{ const wrap = (o, k) => { if (!o || !o[k]) return; const f = o[k]; o[k] = function () { return dashHTML() + f.apply(this, arguments); }; };
  wrap(VIEWS, 'home'); wrap(CVIEWS, 'home'); wrap(XVIEWS, 'home'); }

// dopo ogni disegno: menu in basso per il telefono, tabelle che diventano schede
const BNAV_KEYS = [['posta'], ['squadra', 'psquadra', 'rosa', 'agenzia', 'societa'], ['partita'], ['vita'], ['home']];
function uiAfter() {
  const side = document.getElementById('side'); if (!side) return;
  let bn = document.getElementById('bnav'); if (!bn) { bn = document.createElement('nav'); bn.id = 'bnav'; document.body.appendChild(bn); }
  const btns = [...side.querySelectorAll('button[data-v]')], keys = btns.map(b => b.dataset.v), pick = [];
  BNAV_KEYS.forEach(l => { const k = l.find(z => keys.includes(z)); if (k && !pick.includes(k)) pick.push(k); });
  bn.innerHTML = pick.slice(0, 4).map(k => { const b = btns.find(z => z.dataset.v === k); return `<button data-bv="${k}" class="${VIEW === k ? 'on' : ''}">${b.innerHTML}</button>`; }).join('') + `<button data-bv="__more" class="${side.classList.contains('open') ? 'on' : ''}">${uiIcon('menu')}<span>Altro</span></button>`;
  bn.querySelectorAll('button').forEach(b => b.onclick = () => { if (b.dataset.bv === '__more') { side.classList.toggle('open'); uiAfter(); return; } side.classList.remove('open'); VIEW = b.dataset.bv; SEL = {}; render(); window.scrollTo(0, 0); });
  side.querySelectorAll('button').forEach(b => { const f = b.onclick; b.onclick = e => { side.classList.remove('open'); if (f) f.call(b, e); }; });
  // tabelle: sotto i 600 px quelle con molte colonne diventano schede (le classifiche e le formazioni no: lì si scorre)
  document.querySelectorAll('#view table').forEach(t => {
    if (t.dataset.st || t.classList.contains('nostack') || t.closest('.lm-wrap,.pgrid,.week')) return; t.dataset.st = 1;
    const hr = t.querySelector('tr'); if (!hr) return; const hs = [...hr.children]; if (hs.length < 5 || !hs.every(h => h.tagName === 'TH')) return;
    if (/^(#|pos\.?)$/i.test(hs[0].textContent.trim()) && hs.some(h => /^(pt|punti)$/i.test(h.textContent.trim()))) return;   // classifica
    const lab = hs.map(h => h.textContent.trim());
    t.querySelectorAll('tr').forEach((r, i) => { if (!i) return; const cs = [...r.children]; if (cs.length !== lab.length) { r.classList.add('st-tot'); return; } cs.forEach((td, j) => { if (!td.dataset.l && lab[j]) td.dataset.l = lab[j]; }); });   // righe con celle unite (i totali): niente etichette
    t.classList.add('stack2'); t.classList.remove('stack');   // V.0.123.0: i due stili insieme si pestavano i piedi
  });
}
document.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (!g || !S) return; VIEW = g.dataset.go; SEL = {}; render(); window.scrollTo(0, 0); });
{ const _r = render; render = function () { const out = _r.apply(this, arguments); try { uiAfter(); } catch (e) { console.warn(e); } return out; }; }


/* V.0.54.0 — l'agenda della settimana nella Panoramica (agendaHTML in pres.js) */
{ const _dh = dashHTML; dashHTML = function () { let h = _dh.apply(this, arguments); try { const a = agendaHTML(); if (!a) return h; if (!h) return `<div class="dash">${a}</div>`; const k = h.lastIndexOf('</div>'); return h.slice(0, k) + a + h.slice(k); } catch (e) { return h; } }; }
/* V.0.56.0 — la pagina del calcio femminile per presidente, DS, DT e responsabile */
XVIEWS.femm = () => femExecHTML();
{ const _em = execMenu; execMenu = function () { const m = _em.apply(this, arguments), j = S.exec && S.exec.job; if (j && ['pres', 'ds', 'dt', 'rcf'].includes(j.role)) { const i = m.findIndex(x => x[0] === 'cal'); m.splice(i >= 0 ? i : m.length, 0, ['femm', 'Calcio femminile']); } return m; }; }
{ const _dh2 = dashHTML; dashHTML = function () { let h = _dh2.apply(this, arguments); try { const a = typeof objHTML === 'function' ? objHTML() : ''; if (!a) return h; if (!h) return `<div class="dash">${a}</div>`; const k = h.lastIndexOf('</div>'); return h.slice(0, k) + a + h.slice(k); } catch (e) { return h; } }; }

{ const _dh = dashHTML; dashHTML = function () { return (S.player && S.player.disc && (!S.mode || S.mode === 'player') ? futCard() : '') + _dh.apply(this, arguments); }; }

{ const _dh2 = dashHTML; dashHTML = function () { return (typeof spCardHTML === 'function' ? spCardHTML() : '') + _dh2.apply(this, arguments); }; }
