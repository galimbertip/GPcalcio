/* GPverse — GP Calcio — interfaccia della carriera da dirigente (V.0.4.0) */
'use strict';

const XVIEWS = {}, XBIND = {};
function execMenu() {
  const j = S.exec.job, r = j ? j.role : null, m = [['home', 'Panoramica'], ['posta', 'Posta'], ['lavoro', 'Lavoro'], ['diploma', 'Diploma DS']];
  if (r === 'ds' || r === 'dt') m.push(['rosa', 'Rosa'], ['mercato', 'Mercato'], ['staff', 'Staff tecnico']);
  if (r === 'rsg' || r === 'dt') m.push(['vivaio', 'Vivaio']);
  if (r === 'oss') m.push(['osserva', 'Osservazione']);
  return m.concat([['comp', 'Competizione'], ['mondo', 'Campionati'], ['carriera', 'Carriera'], ['salva', 'Salvataggi']]);
}
function renderExec() {
  const p = S.player, e = S.exec, j = e.job, c = j ? club(j.clubId) : null, unread = S.msgs.filter(m => !m.read).length;
  const menu = execMenu();
  if (!menu.some(([k]) => k === VIEW)) VIEW = 'home';
  $('#top').innerHTML = `${logoHTML()}
    <div class="club">${crest(c)}<div><b>${esc(p.nome)} ${esc(p.cognome)}</b><br><span class="mute" style="font-size:.8rem">${j ? esc(EROLE[j.role]) + ' · ' + esc(c.name) : 'Dirigente senza incarico'}</span></div></div>
    <div class="date">${fmtDate(curDate())}<br><small>Stagione ${seasonLabel(S.season)} · settimana ${S.week}${inWindow() ? ' · mercato aperto' : ''}</small></div>
    <button id="cont">Continua ▶<span class="k">${nextLabel()}</span></button>`;
  $('#side').innerHTML = menu.map(([k, n]) => `<button data-v="${k}" class="${VIEW === k ? 'on' : ''}">${n}${k === 'posta' && unread ? `<span class="badge">${unread}</span>` : ''}</button>`).join('');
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
  return `<div class="grid">
   <div class="card hl"><div class="row">${crest(c, true)}<div><h2 style="margin:0">${esc(p.nome)} ${esc(p.cognome)}</h2>
    <span class="mute">${ageNow()} anni · ${j ? esc(EROLE[j.role]) + ', ' + esc(c.name) + ' (' + TIERS[c.tier].name + ')' : 'senza incarico'}</span></div></div>
    <div class="kv" style="margin-top:12px"><span>Reputazione</span><span>${starStr(clamp(e.rep / 18, 0.5, 5))}</span>
    <span>Diploma DS</span><span>${e.dip ? `<span class="ok-t">✔ ${e.dip.via}, ${seasonLabel(e.dip.season)}</span>` : e.course ? '<span class="gold">' + esc(ECOURSES[e.course.k].n) + (e.course.state === 'domanda' ? ' — domanda inviata' : ' — in corso') + '</span>' : 'non ancora'}</span>
    <span>Risparmi</span><span>${eur(Math.round(p.money))}</span>
    ${j ? `<span>Contratto</span><span>${j.years} ${j.years > 1 ? 'stagioni' : 'stagione'} · ${eur(j.salary)}/anno</span>` : ''}</div>
    ${!j ? '<p class="mute">Cerca un incarico in <b>Lavoro</b>.</p>' : ''}</div>
   ${j ? `<div class="card"><h3>Stagione ${seasonLabel(S.season)}</h3><div class="kv">
     <span>Campionato</span><span>${esc(compOfClub(j.clubId).name)}</span>
     <span>Posizione</span><span>${sortedTable(compOfClub(j.clubId)).findIndex(r => r.id === j.clubId) + 1}°</span>
     <span>Obiettivo</span><span>${esc(e.board.label)}</span>
     ${e.board.exp ? `<span>Fiducia del presidente</span><span>${confBar(e.board.conf)}</span>` : ''}
     ${e.cl && e.cl.roster ? `<span>Budget trasferimenti</span><span>${eur(Math.round(e.cl.budget.tr))}</span><span>Monte ingaggi</span><span class="${wageBill() > e.cl.budget.wg ? 'bad-t' : ''}">${eur(wageBill())} / ${eur(e.cl.budget.wg)}</span>
       <span>Allenatore</span><span>${esc(e.cl.coach.nome)} ${starsOf(e.cl.coach.q * 5)}</span><span>Forza squadra</span><span>${starStr(stars(c.str))}</span>` : ''}
     ${j.role === 'rsg' || j.role === 'dt' ? `<span>Settore giovanile</span><span>${starStr(stars(c.youth))}</span>` : ''}
   </div><h3 style="margin-top:12px">Ultimi risultati della prima squadra</h3>${resTable(S.myRes.slice(-5).reverse())}</div>` : ''}
   <div class="card"><h3>Posta recente</h3>${S.msgs.slice(0, 5).map(m => `<div class="msg ${m.read ? '' : 'unread'}" data-m="${m.id}"><div><div class="t">${esc(m.title)}${m.state === 'open' ? ' <span class="pill gold">da decidere</span>' : ''}</div><div class="f">${esc(m.from)}</div></div></div>`).join('')}</div></div>`;
};
XBIND.home = () => bindMsgs();

function execOfferBox(m) {
  const o = m.offer, c = club(o.clubId);
  if (m.type === 'sellofer') {
    return `<div class="card" style="margin-top:14px;background:var(--panel2)"><div class="kv"><span>Acquirente</span><span>${esc(c.name)} (${TIERS[c.tier].name})</span><span>Offerta</span><span>${eur(o.fee)}</span></div>
    ${m.state === 'open' ? `<div class="row" style="margin-top:12px"><button class="ok" data-acc="${m.id}">Accetta la cessione</button><button class="no" data-dec="${m.id}">Rifiuta</button></div>` : ''}</div>`;
  }
  const rq = S.exec && m.type === 'execjob' ? execReq(o.clubId, o.role) : { ok: true, txt: '' };
  return `<div class="card" style="margin-top:14px;background:var(--panel2)"><div class="row">${crest(c, true)}<div><b>${esc(c.name)}</b><br><span class="mute">${TIERS[c.tier].name} · ${esc(c.city)}</span></div></div>
    <div class="kv" style="margin-top:10px"><span>Ruolo</span><span>${EROLE[o.role]}</span>${rq.txt ? `<span>Qualifica richiesta</span><span>${esc(rq.txt)} ${rq.ok ? '<span class="ok-t">✔</span>' : '<span class="bad-t">✖</span>'}</span>` : ''}
    <span>Durata</span><span>${o.years} ${o.years > 1 ? 'stagioni' : 'stagione'}</span>${o.salary ? `<span>Compenso</span><span>${eur(o.salary)} / stagione</span>` : ''}</div>
    ${m.state === 'open' ? `<div class="row" style="margin-top:12px"><button class="ok" data-acc="${m.id}" ${rq.ok ? '' : 'disabled'}>Accetta</button><button class="no" data-dec="${m.id}">Rifiuta</button></div>` : ''}</div>`;
}

XVIEWS.lavoro = () => {
  const e = S.exec, j = e.job, p = S.player;
  const list = e.vac.slice().sort((a, b) => execPrestige(b.clubId, b.role) - execPrestige(a.clubId, a.role));
  const pend = new Set(e.apps.map(a => a.vid));
  return `<div class="grid" style="grid-template-columns:minmax(0,1fr)">
   <div class="card"><div class="row" style="justify-content:space-between"><div><h3 style="margin:0">Tornare ad allenare?</h3><span class="mute">Puoi lasciare la scrivania e tornare in panchina: patentini, qualità e storico da allenatore restano tuoi${S.coach ? '' : ' (se non hai patentini, si parte dal corso propedeutico)'}.</span></div><button id="bToCoach">Torna in panchina…</button></div></div>
   ${j ? `<div class="card"><div class="row" style="justify-content:space-between"><div><h3 style="margin:0">Incarico attuale</h3>${esc(EROLE[j.role])} · <b>${esc(club(j.clubId).name)}</b> (${TIERS[club(j.clubId).tier].name})</div><button class="no" id="bRes">Dimettiti…</button></div></div>` : ''}
   <div class="card"><h3>Incarichi liberi</h3>
    <p class="mute" style="font-size:.85rem;margin-top:0">Osservatore e responsabile del settore giovanile non richiedono qualifiche. Il DS nei professionisti deve essere iscritto all'Elenco Speciale; il DT, nel gioco, deve avere un patentino alto da allenatore.</p>
    ${list.length ? `<table class="stack"><tr><th></th><th>Società</th><th>Ruolo</th><th>Qualifica</th><th>Prestigio</th><th class="n">Distanza</th><th></th></tr>
    ${list.map(v => { const c = club(v.clubId), rq = execReq(v.clubId, v.role);
      return `<tr><td>${crest(c)}</td><td><b>${esc(c.name)}</b><br><span class="mute" style="font-size:.78rem">${TIERS[c.tier].name}</span></td><td>${EROLE[v.role]}</td>
       <td>${esc(rq.txt)} ${rq.ok ? '<span class="ok-t">✔</span>' : '<span class="bad-t">✖</span>'}</td><td>${starStr(clamp(execPrestige(v.clubId, v.role) / 17, 0.5, 5))}</td>
       <td class="n">${Math.round(cityDist(c, p) * 11)} km</td><td class="n">${pend.has(v.id) ? '<span class="pill">candidato</span>' : `<button class="pri" data-ap="${v.id}" ${rq.ok ? '' : 'disabled'}>Candidati</button>`}</td></tr>`; }).join('')}</table>`
      : '<p class="mute">Nessun incarico libero al momento.</p>'}</div></div>`;
};
XBIND.lavoro = () => {
  $('#bToCoach').onclick = async () => {
    const r = await modal('Tornare ad allenare?', 'Lasci l\'incarico da dirigente (se ne hai uno) e torni alla carriera da allenatore: cercherai una panchina tra le offerte in Lavoro.', [['Annulla'], ['Torno in panchina', 'pri']]);
    if (r.i === 1) { backToCoach(); saveLocal(); VIEW = 'lavoro'; render(); }
  };
  document.querySelectorAll('[data-ap]').forEach(b => b.onclick = () => { const er = execApply(+b.dataset.ap); toast(er || 'Candidatura inviata'); saveLocal(); render(); });
  if ($('#bRes')) $('#bRes').onclick = async () => { const r = await modal('Dimettersi?', 'Lasci subito la società.', [['Annulla'], ['Mi dimetto', 'no']]); if (r.i === 1) { execResign(); saveLocal(); render(); } };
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

XVIEWS.rosa = () => {
  const e = S.exec, c = club(e.job.clubId), order = { P: 0, D: 1, C: 2, A: 3 };
  const xi = new Set(bestXI(e.cl.roster).map(x => x.id));
  const ros = e.cl.roster.slice().sort((a, b) => order[a.ruolo] - order[b.ruolo] || b.ovr - a.ovr);
  return `<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Rosa · ${esc(c.name)} (${ros.length} giocatori)</h3>
    <span>Budget ${eur(Math.round(e.cl.budget.tr))} · ingaggi <span class="${wageBill() > e.cl.budget.wg ? 'bad-t' : ''}">${eur(wageBill())}</span> / ${eur(e.cl.budget.wg)}</span></div>
    <table class="stack" style="margin-top:10px"><tr><th>Ruolo</th><th>Giocatore</th><th class="n">Età</th><th>Valore tecnico</th><th class="n">Ingaggio</th><th class="n">Contratto</th><th class="n">Valore</th><th></th></tr>
    ${ros.map(x => `<tr><td>${ROLES[x.ruolo].name}</td><td>${esc(x.nome)} ${esc(x.cognome)}${xi.has(x.id) ? ' <span class="pill">titolare</span>' : ''}${x.sale ? ' <span class="pill gold">in vendita</span>' : ''}</td>
      <td class="n">${x.eta}</td><td>${starStr(stars(x.ovr))}</td><td class="n">${eur(x.sal)}</td><td class="n">${x.anni} ${x.anni > 1 ? 'anni' : 'anno'}</td><td class="n">${eur(playerValue(x.ovr, x.eta, c.tier))}</td>
      <td class="n"><button data-sale="${x.id}">${x.sale ? 'Togli dal mercato' : 'Vendi'}</button> ${x.anni <= 1 ? `<button data-ren="${x.id}">Rinnova</button>` : ''} <button class="no" data-rel="${x.id}">Svincola</button></td></tr>`).join('')}</table>
    <p class="mute" style="font-size:.8rem">I giocatori in vendita ricevono offerte durante le finestre di mercato (luglio-agosto e gennaio). Svincolare costa metà degli ingaggi rimanenti. La forza della squadra dipende dagli 11 migliori e dall'allenatore.</p></div>`;
};
XBIND.rosa = () => {
  document.querySelectorAll('[data-sale]').forEach(b => b.onclick = () => { toggleSale(b.dataset.sale); saveLocal(); render(); });
  document.querySelectorAll('[data-ren]').forEach(b => b.onclick = () => { toast(renewPlayer(b.dataset.ren)); saveLocal(); render(); });
  document.querySelectorAll('[data-rel]').forEach(b => b.onclick = async () => {
    const r = await modal('Svincolare il giocatore?', 'Paghi una buonuscita pari a metà degli ingaggi che restano.', [['Annulla'], ['Svincola', 'no']]);
    if (r.i === 1) { const er = releasePlayer(b.dataset.rel); toast(er || 'Giocatore svincolato'); saveLocal(); render(); }
  });
};

XVIEWS.mercato = () => {
  const e = S.exec, f = SEL.mf || 'all';
  const pend = new Set(e.offers.map(o => o.mid));
  const list = e.market.filter(x => f === 'all' || (f === 'sv' ? x.clubId == null : x.ruolo === f)).sort((a, b) => b.ovr - a.ovr);
  return `<div class="card"><div class="row" style="justify-content:space-between"><div><h3 style="margin:0">Mercato ${inWindow() ? '<span class="ok-t">aperto</span>' : '<span class="bad-t">chiuso</span> (solo svincolati)'}</h3>
     <span class="mute">Budget trasferimenti ${eur(Math.round(e.cl.budget.tr))} · finestre: 1 luglio – 1 settembre e gennaio</span></div>
     <select id="mf" style="width:auto">${[['all', 'Tutti'], ['P', 'Portieri'], ['D', 'Difensori'], ['C', 'Centrocampisti'], ['A', 'Attaccanti'], ['sv', 'Svincolati']].map(([k, n]) => `<option value="${k}" ${f === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
   <table class="stack" style="margin-top:10px"><tr><th>Giocatore</th><th>Ruolo</th><th class="n">Età</th><th>Squadra</th><th>Stima del valore</th><th class="n">Richiesta</th><th class="n">Ingaggio chiesto</th><th></th></tr>
   ${list.map(x => { const [lo, hi] = estimate(x), oc = x.clubId != null ? club(x.clubId) : null;
     return `<tr><td>${esc(x.nome)} ${esc(x.cognome)}</td><td>${ROLES[x.ruolo].name}</td><td class="n">${x.eta}</td><td>${oc ? esc(oc.name) + '<br><span class="mute" style="font-size:.75rem">' + TIERS[oc.tier].name + '</span>' : '<i>svincolato</i>'}</td>
      <td>${rangeStars(lo, hi)}${x.seen ? ' <span class="pill">visionato</span>' : ''}</td><td class="n">${x.ask ? eur(x.ask) : '—'}</td><td class="n">${eur(x.sal)}</td>
      <td class="n">${pend.has(x.mid) ? '<span class="pill gold">trattativa</span>' : `${x.seen ? '' : `<button data-see="${x.mid}">Visiona</button> `}<button class="pri" data-bid="${x.mid}">Offerta</button>`}</td></tr>`; }).join('')}</table>
   <p class="mute" style="font-size:.8rem">La stima dipende dalla tua capacità di valutare il talento: visionare un giocatore la rende più precisa (massimo tre a settimana). Le risposte arrivano la settimana dopo.</p></div>`;
};
XBIND.mercato = () => {
  $('#mf').onchange = ev => { SEL.mf = ev.target.value; render(); };
  document.querySelectorAll('[data-see]').forEach(b => b.onclick = () => { const er = scoutPlayer(+b.dataset.see); toast(er || 'Relazione dell\'osservatore ricevuta'); saveLocal(); render(); });
  document.querySelectorAll('[data-bid]').forEach(b => b.onclick = async () => {
    const x = S.exec.market.find(m => m.mid === +b.dataset.bid); if (!x) return;
    const r = await modal(`Offerta per ${esc(x.nome)} ${esc(x.cognome)}`, `
      <label>Cifra al club (€)</label><input id="oFee" type="number" min="0" step="1000" value="${x.ask}">
      <label>Ingaggio annuo offerto (€)</label><input id="oSal" type="number" min="0" step="100" value="${x.sal}">
      <label>Durata del contratto</label><select id="oAnni">${[1, 2, 3, 4, 5].map(n => `<option ${n === 3 ? 'selected' : ''}>${n}</option>`).join('')}</select>`,
      [['Annulla'], ['Invia offerta', 'pri']], () => ({ fee: +$('#oFee').value, sal: +$('#oSal').value, anni: +$('#oAnni').value }));
    if (r.i !== 1) return;
    const er = makeBid(x.mid, r.data.fee, r.data.sal, r.data.anni); toast(er || 'Offerta inviata'); saveLocal(); render();
  });
};

XVIEWS.staff = () => {
  const e = S.exec, c = club(e.job.clubId), k = e.cl.coach, cands = coachCandidates();
  return `<div class="grid"><div class="card"><h3>Allenatore della prima squadra</h3><div class="kv">
    <span>Allenatore</span><span><b>${esc(k.nome)}</b></span><span>Qualità</span><span>${starsOf(k.q * 5)}</span><span>Patentino</span><span>${esc(k.lic)}</span><span>Ingaggio</span><span>${eur(k.sal)}</span></div>
    <p class="mute" style="font-size:.82rem">Un allenatore migliore alza il rendimento della squadra. Esonerarlo costa metà del suo ingaggio.</p></div>
   <div class="card"><h3>Allenatori liberi</h3><table class="stack"><tr><th>Allenatore</th><th>Qualità</th><th>Patentino</th><th class="n">Ingaggio</th><th></th></tr>
    ${cands.map((x, i) => `<tr><td>${esc(x.nome)}</td><td>${starsOf(x.q * 5)}</td><td>${esc(x.lic)}</td><td class="n">${eur(x.sal)}</td><td class="n"><button class="pri" data-hire="${i}">Ingaggia</button></td></tr>`).join('')}</table>
    <p class="mute" style="font-size:.8rem">La lista si aggiorna ogni settimana.</p></div></div>`;
};
XBIND.staff = () => document.querySelectorAll('[data-hire]').forEach(b => b.onclick = async () => {
  const r = await modal('Cambiare allenatore?', 'L\'attuale allenatore viene esonerato.', [['Annulla'], ['Conferma', 'pri']]);
  if (r.i === 1) { const er = hireCoach(+b.dataset.hire); toast(er || 'Nuovo allenatore ingaggiato'); saveLocal(); render(); }
});

XVIEWS.vivaio = () => {
  const e = S.exec, c = club(e.job.clubId), inv = e.cl.youthInv, order = { P: 0, D: 1, C: 2, A: 3 };
  const sel = (k, n) => `<label>${n}: <b>${inv[k]}%</b></label><input type="range" min="0" max="100" value="${inv[k]}" data-inv="${k}">`;
  return `<div class="grid"><div class="card"><h3>Investimenti nel settore giovanile</h3>
    <div class="kv"><span>Livello del vivaio</span><span>${starStr(stars(c.youth))}</span><span>Inizio stagione</span><span>${starStr(stars(e.cl.startYouth))}</span></div>
    ${sel('str', 'Strutture e campi')}${sel('tec', 'Tecnici e istruttori')}${sel('sco', 'Osservatori sul territorio')}
    <p class="mute" style="font-size:.8rem">Le tre voci si dividono il 100% del budget del vivaio. Strutture e tecnici fanno crescere il livello del settore giovanile; gli osservatori portano nuovi ragazzi di talento.</p></div>
   <div class="card"><h3>I ragazzi più promettenti</h3><table class="stack"><tr><th>Ruolo</th><th>Giocatore</th><th class="n">Età</th><th>Oggi</th><th>Potenziale (stima)</th><th></th></tr>
    ${e.cl.vivaio.slice().sort((a, b) => order[a.ruolo] - order[b.ruolo] || b.pot - a.pot).map(x => { const err = clamp((21 - e.attrs.val) / 2.5, 1, 8), m = x.pot + x.err * err * 0.7;
      return `<tr><td>${ROLES[x.ruolo].name}</td><td>${esc(x.nome)} ${esc(x.cognome)}</td><td class="n">${x.eta}</td><td>${starStr(stars(x.ovr))}</td><td>${rangeStars(m - err, m + err)}</td>
       <td class="n">${x.eta >= 16 ? `<button class="pri" data-pro="${x.id}">Promuovi in prima squadra</button>` : ''}</td></tr>`; }).join('') || '<tr><td colspan="6" class="mute">Nessun ragazzo segnalato</td></tr>'}</table></div></div>`;
};
XBIND.vivaio = () => {
  document.querySelectorAll('[data-inv]').forEach(r => r.onchange = () => {
    const inv = S.exec.cl.youthInv, k = r.dataset.inv, v = +r.value, others = Object.keys(inv).filter(x => x !== k);
    const rest = 100 - v, sum = others.reduce((a, x) => a + inv[x], 0) || 1;
    inv[k] = v; others.forEach((x, i) => inv[x] = i === 0 ? Math.round(rest * inv[x] / sum) : 0);
    inv[others[1]] = 100 - v - inv[others[0]];
    saveLocal(); render();
  });
  document.querySelectorAll('[data-pro]').forEach(b => b.onclick = () => { toast(promoteYouth(b.dataset.pro)); saveLocal(); render(); });
};

XVIEWS.osserva = () => {
  const e = S.exec, t = e.task;
  const reps = e.reports.filter(r => r.state !== 'old');
  return `<div class="grid"><div class="card"><h3>Il tuo incarico</h3>
    <label>Zona da battere</label><select id="tA">${Object.entries(AREE).map(([k, v]) => `<option value="${k}" ${t.area === k ? 'selected' : ''}>${v.n}</option>`).join('')}</select>
    <label>Livello</label><select id="tL">${Object.entries(LIVELLI).map(([k, v]) => `<option value="${k}" ${t.liv === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
    <p class="mute" style="font-size:.82rem;margin-top:10px">Ogni settimana giri i campi della zona. A fine stagione la società giudica le tue segnalazioni: un vero talento ti fa crescere di reputazione, un abbaglio no. E se scarti un ragazzo che poi esplode, si viene a sapere.</p></div>
   <div class="card"><h3>Relazioni</h3>${reps.length ? `<table class="stack"><tr><th>Giocatore</th><th class="n">Età</th><th>Ruolo</th><th>Squadra</th><th>Il tuo giudizio sul potenziale</th><th></th></tr>
    ${reps.map(x => `<tr><td>${esc(x.nome)} ${esc(x.cognome)}</td><td class="n">${x.eta}</td><td>${ROLES[x.ruolo].name}</td><td>${esc(club(x.clubId).name)}</td><td>${starStr(stars(x.est))}</td>
      <td class="n">${x.state === 'new' ? `<button class="ok" data-sig="${x.rid}">Segnala</button> <button data-sca="${x.rid}">Scarta</button>` : x.state === 'sig' ? '<span class="pill gold">segnalato</span>' : '<span class="pill">scartato</span>'}</td></tr>`).join('')}</table>` : '<p class="mute">Ancora nessuna relazione: continua a girare i campi.</p>'}</div></div>`;
};
XBIND.osserva = () => {
  $('#tA').onchange = ev => { S.exec.task.area = ev.target.value; saveLocal(); };
  $('#tL').onchange = ev => { S.exec.task.liv = ev.target.value; saveLocal(); };
  document.querySelectorAll('[data-sig]').forEach(b => b.onclick = () => { reportAction(+b.dataset.sig, 'sig'); saveLocal(); render(); });
  document.querySelectorAll('[data-sca]').forEach(b => b.onclick = () => { reportAction(+b.dataset.sca, 'sca'); saveLocal(); render(); });
};

XVIEWS.comp = () => {
  const j = S.exec.job; if (!j) return `<div class="card"><p class="mute">Senza incarico. Tutti i campionati sono in "Campionati".</p></div>`;
  return `<div class="grid">${tableCard(compOfClub(j.clubId), j.clubId)}<div class="card"><h3>Risultati</h3>${resTable(S.myRes.slice().reverse())}</div></div>`;
};
XVIEWS.mondo = () => VIEWS.mondo();
XBIND.mondo = () => BIND.mondo();
XVIEWS.carriera = () => {
  const e = S.exec, h = e.hist, ch = S.coach ? S.coach.hist : [], ph = S.hist;
  const tot = ph.reduce((a, x) => ({ pres: a.pres + x.pres, gol: a.gol + x.gol }), { pres: 0, gol: 0 });
  return `<div class="grid">${lifeCareerCard()}
   <div class="card"><h3>Da allenatore</h3>${ch.length ? `<div class="kv"><span>Stagioni</span><span>${ch.length}</span><span>Patentino più alto</span><span>${esc(bestLic())}</span></div>` : '<p class="mute">—</p>'}</div>
   <div class="card"><h3>Da calciatore</h3>${ph.length ? `<div class="kv"><span>Stagioni</span><span>${ph.length}</span><span>Presenze</span><span>${tot.pres}</span><span>Gol</span><span>${tot.gol}</span></div>` : `<p class="mute">${esc(PASSATO[e.from] ? PASSATO[e.from].n : '—')}</p>`}</div></div>`;
};
