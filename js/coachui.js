/* GPverse — Novanta — interfaccia della carriera da allenatore (V.0.3.0) */
'use strict';

const CMENU = [['home', 'Panoramica'], ['posta', 'Posta'], ['lavoro', 'Lavoro'], ['societa', 'Richieste alla società'], ['patentini', 'Patentini'], ['squadra', 'Squadra'], ['tattica', 'Tattica'], ['cmerc', 'Mercato'], ['oss', 'Osservatori'], ['staff', 'Staff'], ['spog', 'Spogliatoio'],
  ['allen', 'Allenamento'], ['cal', 'Calendario'], ['partita', 'Partita'], ['comp', 'Competizione'], ['mondo', 'Campionati'], ['hof', 'Hall of Fame'], ['naz', 'Nazionali'], ['ct', 'Nazionale (CT)'], ['giov', 'Settore giovanile'], ['vita', 'Vita'], ['patr', 'Patrimonio'], ['social', 'Social'], ['carriera', 'Carriera'], ['salva', '☰ Menu']];
const CVIEWS = {}, CBIND = {};

function renderCoach() {
  const p = S.player, co = S.coach, j = co.job, c = j ? club(j.clubId) : null, unread = S.msgs.filter(m => !m.read).length;
  $('#top').innerHTML = `${logoHTML()}
    <div class="club">${crest(c)}<div><b>Mister ${esc(p.cognome)}</b><br><span class="mute" style="font-size:.8rem">${j ? esc(RUOLI_T[j.role]) + ' · ' + esc(teamLabel(j.clubId, j.team)) + ' · ' + esc(c.name) : co.ct && typeof ntName === 'function' ? 'Commissario tecnico · ' + esc(ntName(co.ct.c)) : (S.coach.ct ? 'Commissario tecnico · ' + esc(ntName(S.coach.ct.c)) : S.coach.u21 ? 'CT ' + (typeof ycName === 'function' ? ycName(S.coach.u21.cat || 21) : 'Under 21') + ' · ' + esc(ntName(S.coach.u21.c)) : (typeof fjLabel === 'function' && fjLabel()) || 'Senza squadra')}</span></div></div>
    <div class="date">${fmtDate(flowDate())}${typeof wxTop === 'function' ? wxTop() : ''}<br><small>${seasonTop()}</small></div>
    ${contHTML()}`;
  $('#side').innerHTML = CMENU.map(([k, n]) => sideBtn(k, n, unread)).join('');
  document.querySelectorAll('#side button').forEach(b => b.onclick = () => { VIEW = b.dataset.v; SEL = {}; render(); });
  $('#cont').onclick = cont;
  const v = CVIEWS[VIEW] || VIEWS[VIEW] || CVIEWS.home;
  $('#view').innerHTML = v();
  const b = CBIND[VIEW] || (CVIEWS[VIEW] ? null : BIND[VIEW]);
  if (b) b();
  $('#view').scrollTop = 0;
  if (typeof reapplySorts === 'function') reapplySorts();
}
function licBadges() {
  const co = S.coach;
  return LIC_ORDER.map(l => `<span class="pill ${hasLic(l) ? 'lic-on' : 'lic-off'}">${LIC[l]}</span>`).join(' ');
}
function confBar(v) { return uiBar(v, { full: 1 }); }

CVIEWS.home = () => {
  const p = S.player, co = S.coach, j = co.job, c = j ? club(j.clubId) : null;
  const comp = j ? jobComp() : null, ss = co.ss;
  let next = '';
  if (j) for (let w = S.week + 1; w <= Math.min(52, S.week + 12); w++) { const m = matchOfWeek(comp, j.clubId, w); if (m) { next = `${m.home ? 'vs' : '@'} ${esc(S.clubs[m.opp].name)} · settimana ${w}`; break; } }
  const cr = co.course;
  return `<div class="grid">
   <div class="card hl"><div class="row">${crest(c, true)}<div><h2 style="margin:0">Mister ${esc(p.nome)} ${esc(p.cognome)}</h2>
     <span class="mute">${ageNow()} anni · ${j ? esc(RUOLI_T[j.role]) + ' · ' + esc(teamLabel(j.clubId, j.team)) + ', ' + esc(c.name) : (S.coach.ct ? 'Commissario tecnico · ' + esc(ntName(S.coach.ct.c)) : S.coach.u21 ? 'CT ' + (typeof ycName === 'function' ? ycName(S.coach.u21.cat || 21) : 'Under 21') + ' · ' + esc(ntName(S.coach.u21.c)) : (typeof fjLabel === 'function' && fjLabel()) || 'Senza squadra')}</span></div></div>
     <div style="margin:12px 0">${licBadges()}</div>
     <div class="kv"><span>Reputazione</span><span>${starStr(clamp(co.rep / 18, 0.5, 5))}</span>
     <span>Corso in corso</span><span>${cr ? esc(COURSES[cr.k].n) + (cr.state === 'domanda' ? ' (domanda inviata)' : ' · fine settimana ' + ((cr.end - 1) % 52 + 1)) : '—'}</span>
     ${co.test && !hasLic('C') ? `<span>Test di idoneità</span><span>superato (${co.test.score}/60)</span>` : ''}
     ${j ? `<span>Contratto</span><span>${j.years} ${j.years > 1 ? 'stagioni' : 'stagione'} · ${j.salary ? eur(j.salary) + '/anno' : 'rimborso spese'} <button data-cn style="margin-left:6px">Dettagli</button></span>` : ''}
     ${j && j.role !== 'capo' ? `<span>Primo allenatore</span><span>${esc(j.npc)}${j.acting ? ' · <span class="gold">domenica in panchina ci vai tu</span>' : ''}</span>` : ''}${j && j.role === 'capo' && j.interim ? '<span>Incarico</span><span class="gold">traghettatore fino a fine stagione</span>' : ''}</div>
     ${!j ? '<p class="mute">Sei senza panchina: guarda le offerte in <b>Lavoro</b> e i corsi in <b>Patentini</b>.</p>' : ''}</div>
   ${j ? `<div class="card"><h3>Stagione ${seasonLabel(S.season)}</h3><div class="kv">
     <span>Campionato</span><span>${esc(comp.name)}</span>
     <span>Posizione</span><span>${teamPosition() ? teamPosition() + '°' : 'senza classifica'}</span>
     <span>Bilancio</span><span>${ss.v}V ${ss.n}N ${ss.p}P · gol ${ss.gf}-${ss.gs}</span>
     <span>Prossima partita</span><span>${next || '—'}</span>
     ${j.role === 'capo' && co.board ? `<span>Obiettivo</span><span>${esc(co.board.label)}</span><span>Fiducia società</span><span>${confBar(co.board.conf)}</span>` : ''}
     <span>Forma fisica</span><span>${confBar(co.team.forma)}</span><span>Intesa tattica</span><span>${confBar(co.team.intesa)}</span><span>Morale</span><span>${confBar(co.team.morale)}</span>
     ${j.role !== 'capo' ? `<span>Fiducia del mister in te</span><span>${confBar(co.mfid == null ? 55 : co.mfid)}</span><span>Fiducia della società</span><span>${confBar(co.sfid == null ? 50 : co.sfid)}</span>` : ''}
     </div><h3 style="margin-top:12px">Ultimi risultati</h3>${resTable(S.myRes.slice(-5).reverse())}</div>` : ''}
   <div class="card"><h3>Posta recente</h3>${S.msgs.slice(0, 5).map(m => `<div class="msg ${m.read ? '' : 'unread'}" data-m="${m.id}"><div><div class="t">${esc(m.title)}${m.state === 'open' ? ' <span class="pill gold">da decidere</span>' : ''}</div><div class="f">${esc(m.from)}</div></div></div>`).join('')}</div>
  </div>`;
};
CBIND.home = () => bindMsgs();

function jobOfferBox(m) {
  const o = m.offer, c = club(o.clubId), q = !!S.coach && qualified(o.clubId, o.team, o.role);
  return `<div class="card" style="margin-top:14px;background:var(--panel2)"><div class="row">${crest(c, true)}<div><b>${esc(c.name)}</b><br>
    <span class="mute">${esc(teamLabel(o.clubId, o.team))} · ${lgName(c)} · ${esc(c.city)}</span></div></div>
    <div class="kv" style="margin-top:10px">${typeof jobGeo === 'function' ? (g => `<span>Dove</span><span>${esc(g.city)}${g.reg ? ', ' + esc(g.reg) : ''}${g.km < 9999 ? ' · ' + g.km + ' km da casa' : ''} · <b>${esc(g.mvT)}</b></span>`)(jobGeo(c)) : ''}<span>Ruolo</span><span>${RUOLI_T[o.role]}</span><span>Licenza richiesta</span><span>${reqLabel(reqFor(o.clubId, o.team, o.role))} ${q ? '<span class="ok-t">✔</span>' : '<span class="bad-t">✖</span>'}</span>
    <span>Durata</span><span>${o.years} ${o.years > 1 ? 'stagioni' : 'stagione'}</span><span>Compenso</span><span>${o.salary ? eur(o.salary) + ' / stagione' : 'rimborso spese'}</span></div>
    ${m.state === 'open' ? `<div class="row" style="margin-top:14px"><button class="ok" data-acc="${m.id}" ${q ? '' : 'disabled'}>Accetta</button><button class="no" data-dec="${m.id}">Rifiuta</button></div>` : ''}</div>`;
}

CVIEWS.lavoro = () => {
  const co = S.coach, j = co.job, p = S.player;
  const all = co.vac.slice().sort((a, b) => prestige(b.clubId, b.team, b.role) - prestige(a.clubId, a.team, a.role)), jf = jobFilt(co);
  const list = all.filter(v => jobOk(club(v.clubId), jf, qualified(v.clubId, v.team, v.role)));
  const pend = new Set(co.apps.map(a => a.vid));
  return `<div class="grid" style="grid-template-columns:minmax(0,1fr)">
   <div class="card"><div class="row" style="justify-content:space-between"><div><h3 style="margin:0">Dietro la scrivania?</h3><span class="mute">Puoi lasciare la panchina e iniziare la carriera da dirigente: osservatore, responsabile del vivaio, DS o direttore tecnico.</span></div><button id="bToExec">Passa a dirigente…</button></div></div>
   ${j ? `<div class="card"><div class="row" style="justify-content:space-between"><div><h3 style="margin:0">Incarico attuale</h3>
     ${esc(RUOLI_T[j.role])} · ${esc(teamLabel(j.clubId, j.team))} · <b>${esc(club(j.clubId).name)}</b> (${lgName(club(j.clubId))})</div>
     <button class="no" id="bRes">Dimettiti…</button></div></div>` : co.exo ? `<div class="card"><h3 style="margin:0">Ancora sotto contratto</h3>${esc(club(co.exo.clubId).name)} ti paga dopo l'esonero: ${eur(co.exo.salary / 52)} a settimana, ${co.exo.years > 1 ? `ancora ${co.exo.years} stagioni con questa` : 'fino alla fine della stagione'}. Si interrompe se accetti un altro incarico.</div>` : ''}
   ${typeof idleHTML === 'function' ? idleHTML() : ''}
   ${typeof spCoursesHTML === 'function' ? spCoursesHTML() : ''}
   ${typeof agPanelHTML === 'function' ? agPanelHTML() : ''}
   <div class="card"><h3>Panchine libere</h3>
    <p class="mute" style="font-size:.85rem;margin-top:0">Ci si candida fino a tre posti alla volta; la risposta arriva in una o due settimane. Senza la licenza richiesta dalla FIGC la società non può tesserarti.</p>
    ${jobFiltHTML(co, list.length, all.length)}
    ${list.length ? `<table class="stack"><tr><th></th><th>Società</th><th>Città</th><th>Squadra</th><th>Ruolo</th><th>Licenza richiesta</th><th>Prestigio</th><th class="n">Da casa</th><th></th></tr>
    ${list.map(v => {
      const c = club(v.clubId), r = reqFor(v.clubId, v.team, v.role), q = qualified(v.clubId, v.team, v.role);
      return `<tr><td>${crest(c)}</td><td><b>${esc(c.name)}</b><br><span class="mute" style="font-size:.78rem">${lgName(c)}</span></td><td>${jobGeoCell(c)}</td><td>${esc(teamLabel(v.clubId, v.team))}</td><td>${RUOLI_T[v.role]}</td>
       <td>${reqLabel(r)} ${q ? '<span class="ok-t">✔</span>' : '<span class="bad-t">✖</span>'}</td><td>${starStr(clamp(prestige(v.clubId, v.team, v.role) / 16, 0.5, 5))}</td>
       <td class="n">${jobMoveCell(c)}</td>
       <td class="n">${pend.has(v.id) ? '<span class="pill">candidato</span>' : `<button class="pri" data-ap="${v.id}" ${q ? '' : 'disabled'}>Candidati</button>`}</td></tr>`;
    }).join('')}</table>` : all.length ? '<p class="mute">Nessun posto con questi filtri: allarga la zona.</p>' : '<p class="mute">Nessun posto libero al momento: riprova tra qualche settimana (il mercato si muove soprattutto d\'estate).</p>'}
   </div></div>`;
};
CBIND.lavoro = () => {
  $('#bToExec').onclick = async () => {
    const r = await modal('Passare alla carriera da dirigente?', 'Lasci la panchina (e l\'eventuale incarico attuale). I patentini restano tuoi: con UEFA A o PRO potrai fare il direttore tecnico.', [['Annulla'], ['Passo a dirigente', 'pri']]);
    if (r.i === 1) { if (S.coach.job) closeJobSeason('Passato a dirigente'); initExec('coach'); saveLocal(); VIEW = 'lavoro'; render(); }
  };
  document.querySelectorAll('[data-ap]').forEach(b => b.onclick = () => { const e = applyJob(+b.dataset.ap); toast(e || 'Candidatura inviata'); saveLocal(); render(); });
  if (typeof agPanelBind === 'function') agPanelBind();
  if ($('#bRes')) $('#bRes').onclick = async () => {
    const r = await modal('Dimettersi?', 'Lasci subito la squadra e rinunci al contratto.', [['Annulla'], ['Mi dimetto', 'no']]);
    if (r.i === 1) { resignJob(); saveLocal(); render(); }
  };
};

// richieste alla dirigenza (come nel "board" di Football Manager)
CVIEWS.societa = () => {
  const co = S.coach, j = co.job;
  if (!j) return '<div class="card"><p class="mute">Senza squadra non hai una società a cui chiedere nulla.</p></div>';
  const c = club(j.clubId), l = rqCoachList(), md = rqMood(), q = RQ(co);
  const st = r => r.st === 'pend' ? '<span class="gold">in attesa di risposta</span>' : r.st === 'wait' ? `<span class="mute">riprova tra ${r.wait} sett.</span>` : r.st === 'no' ? '<span class="mute">non ora</span>' : `<button class="pri" data-rq="${r.k}">Chiedi</button>`;
  return `<div class="grid">
   ${typeof figsHTML === 'function' ? `<div class="card" style="grid-column:1/-1"><h3>Le persone della società</h3>${figsHTML(c.id, true)}
    <p class="mute" style="font-size:.8rem">Il presidente ${esc((FIG_CAR[figPresCar(c.id)] || ['', ''])[0])}: ${esc((FIG_CAR[figPresCar(c.id)] || ['', ''])[1])}. La barra è il rapporto con te (per il presidente, la fiducia della società). Parlarci ogni tanto aiuta: con il presidente conta come va la squadra.</p></div>` : ''}
   <div class="card"><h3>Richieste ${j.role === 'capo' ? 'alla società' : 'al mister e alla società'}</h3>
    <p style="margin-top:0">La ${j.role === 'capo' ? 'società' : 'squadra'} oggi è <b class="${md[1]}">${md[0]}</b> nei tuoi confronti (${Math.round(rqConf())}/100). Più va bene la squadra, più è facile ottenere quello che chiedi; un no fa perdere un po' di fiducia, e dopo ogni richiesta bisogna aspettare prima di riproporla.</p>
    <table class="stack"><tr><th>Richiesta</th><th>Cosa comporta</th><th></th></tr>${l.map(r => `<tr><td><b>${esc(r.n)}</b></td><td class="mute" style="font-size:.85rem">${esc(r.d)}</td><td class="n" style="white-space:nowrap">${st(r)}</td></tr>`).join('')}</table></div>
   <div class="card"><h3>La società</h3><div class="kv">
    <span>Strutture</span><span>${starStr(clamp(TIERS[c.tier].fac * 5 + (c.facB || 0) * 0.5, 0.5, 5))}${c.facW ? ' <span class="gold">lavori in corso</span>' : ''}</span>
    <span>Settore giovanile</span><span>${starStr(stars(c.youth))}</span>
    <span>Stadio</span><span>${c.stadB ? 'rinnovato' + (c.stadB > 1 ? ' e ampliato' : '') : 'quello di sempre'}${c.stadW ? ' <span class="gold">lavori in corso</span>' : ''}</span>
    <span>Staff</span><span>${typeof stGet === 'function' && stGet() ? stGet().list.length + ' persone' + (co.team && co.team.staffPlus ? ', budget aumentato' : '') + ' (pagina Staff)' : 'standard'}</span>
    <span>Affiliazione</span><span>${c.affil != null ? esc(club(c.affil).name) : 'nessuna'}</span>
    ${j.role === 'capo' && co.board ? `<span>Obiettivo</span><span>${esc(co.board.label)}</span>` : ''}</div>
    <h3 style="margin-top:14px">Le ultime risposte</h3>${q.log.length ? q.log.slice(0, 10).map(x => `<div style="margin-bottom:6px"><span class="${x.yes ? 'ok-t' : 'bad-t'}">${x.yes ? '✔' : '✖'}</span> <b>${esc((REQS_C.find(r => r.k === x.k) || {}).n || x.k)}</b> <span class="mute" style="font-size:.8rem">· ${seasonLabel(x.s)} sett. ${x.w}</span><br><span class="mute" style="font-size:.85rem">${esc(x.t)}</span></div>`).join('') : '<p class="mute">Nessuna richiesta finora.</p>'}</div></div>`;
};
CBIND.societa = () => { document.querySelectorAll('[data-fig]').forEach(b => b.onclick = () => { toast(figAct(b.dataset.fig)); saveLocal(); render(); }); cbSocRq(); };
const cbSocRq = () => document.querySelectorAll('[data-rq]').forEach(b => b.onclick = () => { toast(rqCoachAsk(b.dataset.rq)); saveLocal(); render(); });

CVIEWS.patentini = () => {
  const co = S.coach, rp = rankingPoints(), cr = co.course;
  const row = k => {
    const K = COURSES[k], reqs = courseReqs(k), ok = reqs.every(r => r.ok), open = courseWindowOpen(k);
    // chi ha già un patentino superiore lo "contiene": la UEFA B comprende la Licenza D, e così via
    const got = k === 'T' ? (hasLic('C') || (co.test && co.test.exp >= nowAbs())) : hasLic(k);
    const by = !co.lic[k] && k !== 'T' ? ['B', 'A', 'PRO'].find(l => co.lic[l]) : null;
    const win = K.win.map(([a, b]) => k === 'T' ? 'sempre aperte' : `${shortDate(a)} – ${shortDate(b)}`).join(' e ');
    let st;
    if (got) st = `<span class="ok-t">✔ ${k === 'T' ? (hasLic('C') ? 'Superato (hai già la UEFA C)' : 'Idoneo (' + co.test.score + '/60)') : co.lic[k] ? 'Conseguita ' + seasonLabel(co.lic[k].season) + ' · ' + co.lic[k].voto + '/100' : 'Compresa nella ' + LIC[by]}</span>`;
    else if (cr && cr.k === k) st = `<span class="gold">${cr.state === 'domanda' ? 'Domanda inviata' : 'In corso'}</span>`;
    else st = `<button class="pri" data-en="${k}" ${ok && open && !cr ? '' : 'disabled'}>${!open ? 'Iscrizioni chiuse' : cr ? 'Hai già un corso' : 'Iscriviti'}</button>`;
    return `<div class="course"><div class="row" style="justify-content:space-between"><b>${esc(K.n)}</b>${st}</div>
      <div class="mute" style="font-size:.8rem;margin:4px 0">Iscrizioni: ${win} · durata ${K.dur} settimane</div>
      ${got ? '' : `<div class="reqs">${reqs.map(r => `<span class="${r.ok ? 'ok-t' : 'bad-t'}">${r.ok ? '✔' : '✖'} ${esc(r.t)}</span>`).join('')}${k !== 'T' ? `<span class="${open ? 'ok-t' : 'bad-t'}">${open ? '✔ Iscrizioni aperte adesso' : '✖ Iscrizioni chiuse in questo periodo'}</span>` : ''}</div>`}
      ${!got && k !== 'T' ? `<div class="mute" style="font-size:.8rem;margin-top:4px">${esc(licenceText(k))}</div>` : ''}</div>`;
  };
  return `<div class="grid">
   <div class="card"><h3>Percorso FIGC</h3>${['T', 'C', 'D', 'B', 'A', 'PRO'].map(row).join('')}
    <p class="mute" style="font-size:.78rem">La UEFA B comprende la Licenza D. Requisiti e abilitazioni seguono i comunicati del Settore Tecnico FIGC.</p></div>
   <div class="card"><h3>Chi può allenare dove</h3><table>
    <tr><th>Campionato</th><th>Allenatore</th><th>Vice / collaboratori</th></tr>
    <tr><td>Serie A e B</td><td>UEFA PRO</td><td>UEFA A / UEFA B</td></tr>
    <tr><td>Serie C</td><td>UEFA A</td><td>UEFA B</td></tr><tr><td>Serie D</td><td>UEFA B</td><td>UEFA B</td></tr>
    <tr><td>Eccellenza → Seconda Cat.</td><td>Licenza D</td><td>Licenza D</td></tr><tr><td>Terza Categoria</td><td>nessun obbligo</td><td>nessun obbligo</td></tr>
    <tr><td>Primavera</td><td>UEFA A</td><td>UEFA B</td></tr><tr><td>Juniores dilettanti</td><td>UEFA C o Licenza D</td><td>—</td></tr>
    <tr><td>Allievi, Giovanissimi</td><td>UEFA C</td><td>UEFA C</td></tr><tr><td>Attività di base</td><td>UEFA C</td><td>collaboratori senza licenza</td></tr></table>
    <h3 style="margin-top:14px">Punteggio per le graduatorie di Coverciano</h3>
    <div class="kv"><span>Carriera da calciatore</span><span>${rp.calc} / 35</span><span>Carriera da allenatore</span><span>${rp.all} / 40</span>
    <span>Titolo di studio</span><span>${rp.studio} / 7</span><span>Qualifiche FIGC</span><span>${rp.qual} / 10</span><span>Esame UEFA B</span><span>${rp.esame} / 10</span></div></div>
   <div class="card"><h3>Le tue qualità da allenatore</h3>${CATTR.map(([k, n]) => { const v = co.attrs[k]; return `<div class="attr"><span>${n}</span><b class="${aCls(v)}">${v < 9.95 ? v.toFixed(1) : Math.round(v)}</b></div>`; }).join('')}
    <p class="mute" style="font-size:.8rem">Crescono lavorando sul campo e con i corsi.</p></div></div>`;
};
function shortDate(w) { const d = weekDate(S.season, w); return d.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' }); }
CBIND.patentini = () => document.querySelectorAll('[data-en]').forEach(b => b.onclick = () => { const e = enrollCourse(b.dataset.en); toast(e || 'Iscrizione fatta'); saveLocal(); render(); });

CVIEWS.squadraOld = () => {
  const co = S.coach, j = co.job;
  if (!j) return `<div class="card"><h2>Nessuna squadra</h2><p class="mute">Trova una panchina in <b>Lavoro</b>.</p></div>`;
  const t = co.team, f = jobFormat(), comp = jobComp(), base = comp.kind === 'youth' && comp.base, capo = j.role === 'capo';
  const xi = base ? [] : availableXI(false), inXI = new Set(xi.map(x => x.id));
  const str = teamStr(comp, j.clubId), order = { P: 0, D: 1, C: 2, A: 3 };
  const ros = t.roster.slice().sort((a, b) => order[a.ruolo] - order[b.ruolo] || b.ovr - a.ovr);
  const lu = { fmt: Object.assign({}, f, { mod: f.n === 11 ? t.mod : f.mod }), starters: (base ? ros.filter(x => !x.inj).slice(0, f.n) : xi).map(x => ({ id: x.id, n: x.cognome, r: x.ruolo })), bench: [] };
  const sel = t.xi ? t.xi.length : 0;
  const sqH = typeof sqHTML === 'function' ? sqHTML() : '';
  return `<div class="grid">
   ${sqH}
   <div class="card"><div class="row" style="justify-content:space-between"><div><h3 style="margin:0">${esc(teamLabel(j.clubId, j.team))} · ${f.n} contro ${f.n}</h3>
     <span class="mute">${capo ? 'Decidi tu modulo e titolari' : 'Formazione del mister ' + esc(j.npc)}</span></div>
     ${capo && f.n === 11 ? `<select id="mod" style="width:auto">${MODULI.map(m => `<option ${t.mod === m ? 'selected' : ''}>${m}</option>`).join('')}</select>` : ''}</div>
     ${pitchHTML(lu, club(j.clubId), (() => { for (let w = S.week; w <= S.week + 8; w++) { const m = matchOfWeek(comp, j.clubId, w); if (m) return kitFor(club(j.clubId), S.clubs[m.opp], m.home); } return 'home'; })())}
     ${capo && !base ? xiWarning(xi, f, t) : ''}
     ${capo && !base ? xiPicker(xi, f, t, str) : ''}
     ${capo && !base ? `<div class="row" style="margin-top:10px"><button id="bAuto">Scelta automatica</button><span class="mute" style="font-size:.82rem">${t.xi ? 'Formazione scelta da te' : 'Ora sceglie lo staff in automatico: cambia un posto per fare la tua'}</span></div>` : ''}
     ${base ? '<p class="mute" style="font-size:.82rem">Nell\'attività di base giocano tutti, a rotazione.</p>' : ''}
     ${!capo ? `<p class="mute" style="font-size:.82rem">Da ${esc(RUOLI_T[j.role].toLowerCase())} la formazione la decide il mister ${esc(j.npc)}: la sceglierai tu quando sarai l'allenatore (o se ti affidano la panchina).</p>` : ''}</div>
   <div class="card"><h3>Rosa</h3><table class="stack"><tr><th>Ruolo</th><th>Giocatore</th><th class="n">Età</th><th>Valore</th><th class="n">Pres</th><th class="n">Gol</th><th>${capo && !base ? 'Titolare' : ''}</th></tr>
    ${ros.map(x => `<tr><td>${ROLES[x.ruolo].name}</td><td><a class="lnk" data-lr="${x.id}">${esc(x.nome)} ${esc(x.cognome)}</a>${x.nuovo === S.season ? ' <span class="pill">nuovo</span>' : ''}${x.inj ? ` <span class="bad-t">✚ ${x.inj} sett.</span>` : ''}</td><td class="n">${x.eta}</td>
      <td>${starStr(clamp(2.5 + (x.ovr - str) / 2, 0.5, 5))}</td><td class="n">${x.pres}</td><td class="n">${x.gol}</td>
      <td>${capo && !base ? `<input type="checkbox" data-xi="${x.id}" ${inXI.has(x.id) ? 'checked' : ''} ${x.inj ? 'disabled' : ''} style="width:auto">` : ''}</td></tr>`).join('')}</table>
    ${capo && !base ? '<p class="mute" style="font-size:.8rem">Spunta un giocatore per farlo titolare: prende il posto del titolare meno forte del suo ruolo. Togli la spunta per mandarlo in panchina. Oppure scegli posto per posto nel riquadro della formazione. Chi gioca fuori ruolo rende meno; un infortunato viene sostituito in automatico.</p>' : ''}</div></div>`;
};
// la formazione posto per posto: per ogni posto un menu con tutta la rosa (prima i giocatori di quel ruolo)
function xiPicker(xi, f, t, str) {
  const roles = slotRoles(f), fit = t.roster.filter(x => !x.inj), order = { P: 0, D: 1, C: 2, A: 3 };
  const cnt = {}; const lab = r => { cnt[r] = (cnt[r] || 0) + 1; return ROLES[r].name + (roles.filter(z => z === r).length > 1 ? ' ' + cnt[r] : ''); };
  return `<h3 style="margin-top:12px">Formazione titolare</h3><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:6px">${roles.map((r, i) => {
    const cur = xi[i], opts = fit.slice().sort((a, b) => (b.ruolo === r) - (a.ruolo === r) || order[a.ruolo] - order[b.ruolo] || b.ovr - a.ovr);
    return `<label style="margin:0"><span class="mute" style="font-size:.78rem">${lab(r)}</span><select data-slot="${i}">${opts.map(x => `<option value="${x.id}" ${cur && cur.id === x.id ? 'selected' : ''}>${esc(x.cognome)} ${esc(x.nome[0])}. · ${x.ruolo}${x.ruolo !== r ? ' (fuori ruolo)' : ''} · ${clamp(2.5 + (x.ovr - str) / 2, 0.5, 5).toFixed(1)}★</option>`).join('')}</select></label>`; }).join('')}</div>`;
}
function xiWarning(xi, f, t) {
  const sl = slotsOf(Object.assign({}, f, { mod: f.n === 11 ? t.mod : f.mod })), cnt = { P: 0, D: 0, C: 0, A: 0 };
  xi.forEach(x => cnt[x.ruolo]++);
  const w = [];
  if (f.gk && !cnt.P) w.push('Nessun portiere in campo!');
  ['D', 'C', 'A'].forEach(r => { if (cnt[r] > sl[r]) w.push(`${cnt[r] - sl[r]} ${ROLES[r].name.toLowerCase()} fuori ruolo`); });
  return w.length ? `<div class="warn">⚠ ${w.join(' · ')}</div>` : '';
}
CBIND.squadraOld = () => {
  const t = S.coach.team; if (!t) return;
  if ($('#mod')) $('#mod').onchange = e => {      // cambiando modulo restano gli stessi titolari, risistemati per ruolo
    const keep = availableXI(false).slice().sort((a, b) => 'PDCA'.indexOf(a.ruolo) - 'PDCA'.indexOf(b.ruolo)).map(x => x.id);
    t.mod = e.target.value; t.xi = t.xi ? keep : null; t.xs = 1; saveLocal(); render(); };
  document.querySelectorAll('[data-slot]').forEach(sl => sl.onchange = () => {
    const cur = availableXI(false).map(x => x.id), i = +sl.dataset.slot, id = sl.value, j = cur.indexOf(id);
    if (j >= 0) cur[j] = cur[i]; cur[i] = id;            // se era già titolare, i due si scambiano il posto
    t.xi = cur; t.xs = 1; saveLocal(); render(); });
  if ($('#bAuto')) $('#bAuto').onclick = () => { t.xi = null; saveLocal(); render(); toast('Formazione automatica'); };
  document.querySelectorAll('[data-xi]').forEach(b => b.onchange = () => {
    const xi = availableXI(false), cur = xi.map(x => x.id), id = b.dataset.xi, x = t.roster.find(z => z.id === id), roles = slotRoles(jobFormat());
    if (b.checked) {
      // entra al posto del titolare meno forte del suo ruolo (o, se non ce n'è, del meno forte in assoluto)
      let k = -1, best = 1e9; xi.forEach((y, i) => { const sc = (roles[i] === x.ruolo ? 0 : 1000) + y.ovr; if (sc < best) { best = sc; k = i; } });
      if (k >= 0) { toast(xi[k].cognome + ' va in panchina'); cur[k] = id; }
    } else { const i = cur.indexOf(id); if (i >= 0) cur[i] = null; }   // il posto lo prende il migliore della panchina
    t.xi = cur; t.xs = 1; saveLocal(); render();
  });
};

CVIEWS.allenOld = () => {
  const co = S.coach, j = co.job;
  if (!j) return `<div class="card"><p class="mute">Senza squadra non c'è un programma di allenamento.</p></div>`;
  const capo = j.role === 'capo', plan = coachWeekPlan(S.week), t = co.team, opts = Object.keys(SESS).filter(k => sessOk(k, t && t.lvl));
  const md = capo ? t.plan.md : PLANS[levelOf(j.clubId, j.team)].md;
  const cells = GIORNI.map((g, i) => {
    if (capo) {
      const cur = t.plan.d[i] || [];
      const sel = n => `<select data-day="${i}" data-n="${n}" ${i === md ? 'disabled' : ''} title="${cur[n] ? esc(SESS[cur[n]].n) : 'Seduta ' + (n + 1)}"><option value="">—</option>${AREE_ALL.map(([a, an]) => `<optgroup label="${an}">${opts.filter(k => (SESS_AREA[k] || 'tec') === a).map(k => `<option value="${k}" ${cur[n] === k ? 'selected' : ''}>${esc(SESS[k].n)}</option>`).join('')}</optgroup>`).join('')}</select>`;
      return `<div class="day"><div class="dh">${g}</div>${i === md ? '<div class="sess s-match">Giorno partita</div>' : sel(0) + sel(1) + sel(2)}</div>`;
    }
    const d = plan.days[i];
    return `<div class="day"><div class="dh">${g}</div>${d.s.map(k => `<div class="sess s-${k}">${SESS[k].s}</div>`).join('') + d.m.map(m => `<div class="sess s-match">${m.home ? 'vs' : '@'} ${esc(S.clubs[m.opp].name)}</div>`).join('') || '<div class="mute rest">Riposo</div>'}</div>`;
  }).join('');
  return `<div class="grid" style="grid-template-columns:minmax(0,1fr)">
   <div class="card"><h3 style="margin:0">${capo ? 'Il tuo programma settimanale' : 'Programma del mister ' + esc(j.npc)}</h3>
    <div class="mute" style="margin-top:4px">${capo ? 'Resta valido anche nelle stagioni successive, finché alleni la stessa squadra. Fino a tre sedute al giorno. Atletica alza la forma, tattica e partitelle l\'intesa, la tecnica fa crescere i giovani, il recupero abbassa il rischio di infortuni. Troppo carico porta infortuni.' : esc(plan.label)}</div>
    <div class="week">${cells}</div>
    ${capo ? `<div class="kv" style="margin-top:12px"><span>Forma fisica</span><span>${confBar(t.forma)}</span><span>Intesa tattica</span><span>${confBar(t.intesa)}</span><span>Morale</span><span>${confBar(t.morale)}</span></div>` : ''}</div>
   <div class="card">${calendarHTML(coachWeekPlan)}</div></div>`;
};
CBIND.allenOld = () => {
  const t = S.coach.team; if (!S.coach.job || !t) return;
  document.querySelectorAll('[data-day]').forEach(s => s.onchange = () => {
    const d = +s.dataset.day, n = +s.dataset.n, cur = (t.plan.d[d] || []).slice();
    cur[n] = s.value || null; t.plan.d[d] = cur.filter(Boolean); if (!t.plan.d[d].length) delete t.plan.d[d];
    saveLocal(); toast('Programma aggiornato');
  });
  const mv = d => { const [y, m] = SEL.calMese; const n = new Date(y, m + d, 1); SEL.calMese = [n.getFullYear(), n.getMonth()]; render(); };
  $('#cPrev').onclick = () => mv(-1); $('#cNext').onclick = () => mv(1); $('#cToday').onclick = () => { SEL.calMese = null; render(); };
};

CVIEWS.comp = () => {
  const j = S.coach.job; if (!j) return `<div class="card"><p class="mute">Senza squadra. Puoi consultare tutti i campionati in "Campionati".</p></div>`;
  const comp = jobComp();
  if (comp.kind === 'youth' && comp.base) return `<div class="card"><h2>${esc(comp.name)}</h2><p class="mute">Attività di base: niente classifiche.</p>${resTable(S.myRes.slice().reverse())}</div>`;
  return `<div class="grid">${tableCard(comp, j.clubId)}${j.team === 'S' ? cupsBox(j.clubId) : ''}<div class="card"><h3>Risultati</h3>${resTable(S.myRes.slice().reverse())}</div></div>`;
};
CVIEWS.squadra = () => !S.coach.job ? rosterView() : jobFormat().n === 11 ? rosterView() : CVIEWS.squadraOld();   // senza panchina: rosterView mostra «Nessuna squadra»
CBIND.squadra = () => { if (!S.coach.job || !S.coach.team) return; if (jobFormat().n !== 11) CBIND.squadraOld(); if (typeof restBind === 'function') restBind(() => S.coach.team.roster); if (typeof indBind === 'function') { indBind(() => S.coach.team.roster); numBind(S.coach.team); } };
CVIEWS.tattica = () => tacticView();
CBIND.tattica = () => tacBind();
CVIEWS.oss = () => scoutsView();
CVIEWS.staff = () => staffView();
CBIND.staff = () => staffBind();
CVIEWS.cal = () => calView();
CBIND.cal = () => { if (typeof amBind === 'function') amBind(); };
CBIND.oss = () => scoutsBind();
CVIEWS.cmerc = () => cmView();
CBIND.cmerc = () => bindCm();
CVIEWS.spog = () => coachSpogHTML();
CBIND.spog = () => { document.querySelectorAll('[data-ciz]').forEach(b => b.onclick = () => { toast(cInizDo(b.dataset.ciz)); saveLocal(); render(); }); if (typeof umBind === 'function') umBind(); };
CVIEWS.mondo = () => VIEWS.mondo();
CBIND.mondo = () => BIND.mondo();

CVIEWS.carriera = () => {
  const co = S.coach, h = co.hist, ph = S.hist;
  const tot = ph.reduce((a, x) => ({ pres: a.pres + x.pres, gol: a.gol + x.gol }), { pres: 0, gol: 0 });
  return `<div class="grid">${lifeCareerCard()}${typeof exMatesHTML === 'function' ? exMatesHTML() : ''}${typeof bondsHTML === 'function' ? bondsHTML() : ''}
   <div class="card"><h3>Patentini</h3>${LIC_ORDER.map(l => `<div class="attr"><span>${LIC[l]}</span><b>${co.lic[l] ? seasonLabel(co.lic[l].season) : '—'}</b></div>`).join('')}</div>
   <div class="card"><h3>Da calciatore</h3>${ph.length ? `<div class="kv"><span>Stagioni</span><span>${ph.length}</span><span>Presenze</span><span>${tot.pres}</span><span>Gol</span><span>${tot.gol}</span><span>Trofei</span><span>${S.player.trofei.length}</span></div>` : `<p class="mute">${esc(PASSATO[co.from] ? PASSATO[co.from].n : '—')}</p>`}</div></div>`;
};

CVIEWS.ct = () => ctView();
CBIND.ct = () => ctBind();

/* ================= V.0.45.0 — allenamento stile FM: il mese, settimana per settimana =================
   La «settimana tipo» (t.plan.d) resta la base. Ogni settimana può avere il suo focus, la sua intensità e le sue sedute (t.plan.wk[stagione*100+settimana]).
   Il focus prepara le sedute intorno alle partite: recupero il giorno dopo, rifinitura il giorno prima; si possono cambiare una per una. */
const TFOCUS = {
  tpl: { n: 'Settimana tipo' },
  bal: { n: 'Equilibrato', l: ['tat', 'tec', 'fis', 'tor', 'pos', 'dif', 'tem', 'par'] },
  inp: { n: 'Tattico · in possesso', l: ['pos', 'cst', 'sch', 'tra', 'tor', 'cro', 'tem', 'par'] },
  oop: { n: 'Tattico · non possesso', l: ['dif', 'pre', 'tat', 'dpz', 'tra', 'pal', 'par'] },
  fis: { n: 'Fisico', l: ['fis', 'aer', 'ric', 'pal2', 'sab', 'gps', 'coo', 'par', 'pvn'] },
  tec: { n: 'Tecnico', l: ['tec', 'dri', 'tor', 'tir', 'pdb', 'cro', 'ind', 'gio', 'coo'] },
  avv: { n: 'Preparazione della partita', l: ['vid', 'tat', 'pal', 'dpz', 'dif', 'sch', 'rig', 'rif'] },
  gio: { n: 'Crescita dei giovani', l: ['tec', 'coo', 'ruo', 'tor', 'pdb', 'gio', 'ind', 'tem'] },
  rec: { n: 'Recupero', l: ['rec', 'pis', 'cri', 'pvn', 'mnt', 'vid', 'lib'] }
};
const TINT = ['Molto leggera', 'Leggera', 'Normale', 'Alta', 'Molto alta'];
function tKey(w) { return S.season * 100 + w; }
function tOv(t, w) { return t && t.plan && t.plan.wk ? t.plan.wk[tKey(w)] : null; }
function tDays(t, w) { const o = tOv(t, w); return o && o.d ? o.d : (t && t.plan ? t.plan.d : {}); }
function tInt(t, w) { const o = tOv(t, w); return o && o.i ? o.i : 3; }
function tIntMul(t, w) { return [0.7, 0.85, 1, 1.15, 1.3][tInt(t, w) - 1]; }
// le partite della settimana (giorno 0 = lunedì): campionato, coppe, recuperi, amichevoli
function tMatches(w) { if (typeof calRows !== 'function') return []; return calRows().filter(r => r.w === w && !r.tbd && r.h != null); }
function tGen(t, w, f) {
  const F = TFOCUS[f]; if (!F || !F.l) return null;
  const md = new Set(tMatches(w).map(r => r.day)); if (!md.size && t.plan.md != null && weekPhase(w, t.lvl) === 'stagione') md.add(t.plan.md);
  const prevSun = tMatches(w - 1).some(r => r.day === 6) || (weekPhase(w - 1, t.lvl) === 'stagione' && t.plan.md === 6);   // la domenica prima si è giocato: il lunedì si recupera
  const trainDays = Object.keys(t.plan.d).map(Number), per = Math.max(...Object.values(t.plan.d).map(v => v.length), 1), d = {};
  let k = 0;
  for (let i = 0; i < 7; i++) {
    if (md.has(i)) continue;
    if (md.has(i - 1) || (i === 0 && prevSun)) { if (trainDays.includes(i) || md.has(i - 1)) d[i] = per >= 2 ? ['rec', 'pis'] : ['rec']; continue; }
    if (!trainDays.includes(i)) continue;
    if (md.has(i + 1)) { d[i] = per >= 2 ? ['rif', 'vid'] : ['rif']; continue; }
    const fl = F.l.filter(x => sessOk(x, t.lvl)); if (!fl.length) continue; d[i] = []; for (let n = 0; n < per; n++) d[i].push(fl[k++ % fl.length]);
  }
  return d;
}
function tSet(t, w, o) { t.plan.wk = t.plan.wk || {}; const k = tKey(w); if (!o) delete t.plan.wk[k]; else t.plan.wk[k] = o;
  Object.keys(t.plan.wk).forEach(x => { if (+x < tKey(S.week) - 60) delete t.plan.wk[x]; }); }
function tEnsure(t, w) { const o = tOv(t, w); if (o && o.d) return o; const n = { f: o ? o.f : 'man', i: o ? o.i : 3, d: JSON.parse(JSON.stringify(t.plan.d)) }; tSet(t, w, n); return n; }
CVIEWS.allen = () => {
  const co = S.coach, j = co.job; if (!j || j.role !== 'capo' || !co.team) return CVIEWS.allenOld();
  const t = co.team, opts = Object.keys(SESS).filter(k => sessOk(k, t.lvl)), now = curDate();
  if (!SEL.tm) SEL.tm = [now.getFullYear(), now.getMonth()];
  const [y, mo] = SEL.tm, mesi = ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'];
  const weeks = []; for (let w = 1; w <= SEASON_WEEKS; w++) { const d = weekDate(S.season, w), e = new Date(d); e.setDate(e.getDate() + 6); if ((d.getMonth() === mo && d.getFullYear() === y) || (e.getMonth() === mo && e.getFullYear() === y && d.getMonth() !== mo)) weeks.push(w); }
  const cid = j.clubId, nm = id => lmClub(id).name, short = id => { const n = nm(id); return n.length > 13 ? n.slice(0, 12) + '…' : n; };
  const sel = (w, i, n, cur, ed) => ed ? `<select class="ts ta-${cur ? SESS_AREA[cur] || 'tec' : 'none'}" data-tw="${w}" data-day="${i}" data-n="${n}" title="${cur ? esc(SESS[cur].n) : 'Seduta libera'}"><option value="">—</option>${AREE_ALL.map(([a, an]) => `<optgroup label="${an}">${opts.filter(k => (SESS_AREA[k] || 'tec') === a).map(k => `<option value="${k}"${k === cur ? ' selected' : ''}>${SESS[k].s}</option>`).join('')}</optgroup>`).join('')}</select>`
    : `<div class="ts ta-${cur ? SESS_AREA[cur] || 'tec' : 'none'} past">${cur ? SESS[cur].s : '—'}</div>`;
  const rows = weeks.map(w => {
    const ph = weekPhase(w, t.lvl), off = ph === 'vacanze' || ph === 'sosta', ed = w >= S.week && !off, days = tDays(t, w), o = tOv(t, w), ms = tMatches(w), d0 = weekDate(S.season, w);
    const cells = GIORNI.map((g, i) => { const dd = new Date(d0); dd.setDate(dd.getDate() + i); const m = ms.find(r => r.day === i);
      const body = off ? `<div class="ts ta-none past">${ph === 'sosta' ? 'Sosta' : 'Vacanze'}</div>` : m ? `<div class="tmatch">${crest(lmClub(m.h === cid ? m.a : m.h))}<b>${esc(short(m.h === cid ? m.a : m.h))}</b><span>${m.h === cid ? 'C' : 'T'} · ${esc(m.comp.split(' — ')[0].replace(/ \(.*/, '').slice(0, 14))}</span>${m.played && m.gh != null ? `<span class="${(m.h === cid ? m.gh - m.ga : m.ga - m.gh) > 0 ? 'ok-t' : (m.h === cid ? m.gh - m.ga : m.ga - m.gh) < 0 ? 'bad-t' : ''}">${m.gh}-${m.ga}</span>` : ''}</div>` : [0, 1, 2].map(n => sel(w, i, n, (days[i] || [])[n], ed)).join('');
      return `<div class="tday${dd.getMonth() !== mo ? ' other' : ''}${w === S.week ? ' now' : ''}"><div class="tdn"><span class="only-m">${g} </span>${dd.getDate()}${dd.getDate() === 1 ? ' ' + mesi[dd.getMonth()].slice(0, 3) : ''}</div>${body}</div>`; }).join('');
    const ctl = off ? `<div class="mute" style="font-size:.8rem">${ph === 'sosta' ? 'Sosta natalizia' : 'Vacanze'}</div>` : `
      <select data-tf="${w}" ${ed ? '' : 'disabled'}>${Object.entries(TFOCUS).map(([k, x]) => `<option value="${k}"${(o ? o.f : 'tpl') === k ? ' selected' : ''}>${x.n}</option>`).join('')}${o && o.f === 'man' ? '<option value="man" selected>Personalizzata</option>' : ''}</select>
      <label class="tint">Intensità <b>${TINT[tInt(t, w) - 1]}</b><input type="range" min="1" max="5" step="1" value="${tInt(t, w)}" data-ti="${w}" ${ed ? '' : 'disabled'}></label>
      <div class="row" style="gap:4px">${ed ? `<button data-tc="${w}">Copia</button><button data-tp="${w}" ${SEL.tclip ? '' : 'disabled'}>Incolla</button><button data-tx="${w}" title="Torna alla settimana tipo">Svuota</button>` : '<span class="mute" style="font-size:.75rem">settimana passata</span>'}</div>`;
    return `<div class="twk${w === S.week ? ' now' : ''}"><div class="tctl"><div class="mute" style="font-size:.72rem">Settimana ${w}</div>${ctl}</div>${cells}</div>`;
  }).join('');
  const nx = typeof dashNext === 'function' ? dashNext(jobComp(), cid) : null, oc = nx ? club(nx.opp) : null, f = weekFocus ? weekFocus() : null;
  return `<div class="dash">
     <div class="dtile"><div class="dt-h">${uiIcon('board')} Questa settimana</div><b>${esc((TFOCUS[(tOv(t, S.week) || {}).f] || { n: (tOv(t, S.week) || {}).f === 'man' ? 'Personalizzata' : 'Settimana tipo' }).n)}</b><div class="mute">Intensità: ${TINT[tInt(t, S.week) - 1].toLowerCase()}</div></div>
     <div class="dtile" data-go="oss"><div class="dt-h">${uiIcon('eye')} Prossimo avversario</div>${oc ? `<div class="dt-m">${crest(oc)}<b>${esc(oc.name)}</b></div><div class="mute">${nx.home ? 'in casa' : 'in trasferta'} · ${esc(nx.comp)}</div>` : '<div class="mute">—</div>'}</div>
     <div class="dtile" data-go="tattica"><div class="dt-h">${uiIcon('board')} Preparazione</div>${f ? `<div class="mute" style="font-size:.8rem">Video ${f.vid} · difesa ${f.dif} · schemi ${f.sch} · pressing ${f.pre} · piazzati ${f.pal}</div>` : ''}</div>
     <div class="dtile"><div class="dt-h">${uiIcon('heart')} La squadra</div><div class="dt-bar"><span>Forma</span>${uiBar(t.forma, { full: 1 })}</div><div class="dt-bar"><span>Intesa</span>${uiBar(t.intesa, { full: 1 })}</div><div class="dt-bar"><span>Morale</span>${uiBar(t.morale, { full: 1 })}</div></div>
   </div>
   <div class="card"><div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><h3 style="margin:0">Programma di allenamento</h3>
     <div class="row" style="gap:6px"><button id="tPrev">◀</button><b style="min-width:130px;text-align:center">${mesi[mo]} ${y}</b><button id="tNext">▶</button><button id="tToday">Oggi</button></div></div>
     <p class="mute" style="font-size:.8rem;margin:6px 0 10px">Per ogni settimana scegli il focus (prepara le sedute intorno alle partite: recupero il giorno dopo, rifinitura il giorno prima) e l'intensità (più alta: crescita e forma più in fretta, ma più stanchezza e infortuni). Ogni seduta si cambia dal menu; Copia e Incolla passano una settimana all'altra; Svuota torna alla settimana tipo.</p>
     <div class="tcal"><div class="twk thead"><div></div>${GIORNI.map(g => `<div>${g}</div>`).join('')}</div>${rows}</div>
     <div class="row" style="gap:12px;margin-top:8px;font-size:.75rem;flex-wrap:wrap">${AREE_ALL.map(([a, an]) => `<span><span class="ts ta-${a} dot"></span> ${an}</span>`).join('')}</div></div>
   <details class="card"><summary><b>La settimana tipo</b> <span class="mute">— vale per le settimane senza focus</span></summary>${CVIEWS.allenOld()}</details>`;
};
CBIND.allen = () => {
  const co = S.coach, t = co.team; if (!co.job || !t) return;
  if (co.job.role !== 'capo') { CBIND.allenOld(); return; }
  try { CBIND.allenOld(); } catch (e) { }
  const rr = () => { saveLocal(); render(); };
  document.querySelectorAll('[data-tw]').forEach(sl => sl.onchange = () => { const w = +sl.dataset.tw, d = +sl.dataset.day, n = +sl.dataset.n, o = tEnsure(t, w); o.f = 'man'; const cur = (o.d[d] || []).slice(); cur[n] = sl.value || null; o.d[d] = cur.filter(Boolean); if (!o.d[d].length) delete o.d[d]; rr(); });
  document.querySelectorAll('[data-tf]').forEach(sl => sl.onchange = () => { const w = +sl.dataset.tf, f = sl.value, i = tInt(t, w); if (f === 'tpl') tSet(t, w, i !== 3 ? { f: 'tpl', i } : null); else if (f !== 'man') tSet(t, w, { f, i, d: tGen(t, w, f) }); toast('Settimana ' + w + ': ' + TFOCUS[f].n); rr(); });
  document.querySelectorAll('[data-ti]').forEach(r => r.onchange = () => { const w = +r.dataset.ti, o = tOv(t, w) || { f: 'tpl' }; o.i = +r.value; tSet(t, w, o); rr(); });
  document.querySelectorAll('[data-tc]').forEach(b => b.onclick = () => { const w = +b.dataset.tc; SEL.tclip = JSON.parse(JSON.stringify(tOv(t, w) || { f: 'tpl', i: 3 })); toast('Settimana ' + w + ' copiata'); render(); });
  document.querySelectorAll('[data-tp]').forEach(b => b.onclick = () => { const w = +b.dataset.tp, c = SEL.tclip; if (!c) return; const o = JSON.parse(JSON.stringify(c)); if (o.f && TFOCUS[o.f] && TFOCUS[o.f].l) o.d = tGen(t, w, o.f); tSet(t, w, o.f === 'tpl' && (o.i || 3) === 3 ? null : o); toast('Incollata nella settimana ' + w); rr(); });
  document.querySelectorAll('[data-tx]').forEach(b => b.onclick = () => { tSet(t, +b.dataset.tx, null); rr(); });
  const mv = d => { const [y, m] = SEL.tm; const n = new Date(y, m + d, 1); SEL.tm = [n.getFullYear(), n.getMonth()]; render(); };
  if ($('#tPrev')) { $('#tPrev').onclick = () => mv(-1); $('#tNext').onclick = () => mv(1); $('#tToday').onclick = () => { SEL.tm = null; render(); }; }
};

/* V.0.49.0 — da allenatore puoi riconvertire un tuo giocatore (come Ancelotti con Pirlo, Lippi con Zambrotta) */
function crcStart(x, to) {
  const t = S.coach && S.coach.team; if (!t || !x || x.rc) return 'È già in riconversione';
  const m = posMap(x), from = bestPos(x), a = x.eta || 25, fit = m[to] || 1, oldR = x.ruolo, newR = PG_R[to];
  const d = x.at ? ovrOf(x.at, newR) - ovrOf(x.at, oldR) : 0, back = RCV_BACK[from] === to;
  // chi è giovane e titolare può non prenderla bene
  if (a < 27 && !back && d < 0 && R() < 0.4) { x.mor = clamp((x.mor || 60) - 6, 0, 100); return `${x.cognome} non è convinto: «Io sono un ${PG[from].toLowerCase()}». Riprova più avanti.`; }
  x.rc = { from, fromR: oldR, to, at: bondNow(), f0: Math.round(fit) };
  x.ruolo = newR; x.posN = to; m[to] = Math.max(6, fit); x.ovr = Math.round((x.ovr + d) * 10) / 10;
  if (typeof DB !== 'undefined' && DB && x.db != null && DB.pl[x.db]) { const z = DB.pl[x.db]; z.ruolo = newR; z.posN = to; z.pp = m; z.ovr = x.ovr; }
  return `${x.nome} ${x.cognome} da ${PG[from].toLowerCase()} a ${PG[to].toLowerCase()}: dieci settimane per impararlo.`;
}
function crcWeek() {
  const t = S.coach && S.coach.team; if (!t) return;
  t.roster.forEach(x => { if (!x.rc) return; const m = posMap(x); m[x.rc.to] = Math.min(17, Math.round(((m[x.rc.to] || 1) + 0.6) * 100) / 100);
    if (bondNow() - x.rc.at >= RCV_W) { const r = x.rc; x.rc = null; if (typeof DB !== 'undefined' && DB && x.db != null && DB.pl[x.db]) DB.pl[x.db].pp = m;
      addMsg('Staff tecnico', `${x.cognome}: com'è andata la riconversione`, `Dieci settimane da ${PG[r.to].toLowerCase()}: adattamento ${Math.round(m[r.to])}/20 (prima ${r.f0}/20). ${m[r.to] >= 13 ? 'Ormai è adatto al ruolo nuovo.' : 'Gli serve ancora tempo: giocando migliora.'} Se vuoi riportarlo indietro, dalla sua scheda.`); } });
}
{ const _cma = coachMateActs; coachMateActs = function (x) {
  let h = _cma.apply(this, arguments); const t = S.coach && S.coach.team; if (!t || S.coach.job.role !== 'capo' || !x || x.ruolo === 'P' || jobFormat().n !== 11) return h;
  const from = bestPos(x), L = (RCV_TO[from] || []).filter(z => z[0] !== from);
  const box = x.rc ? `<div class="mute" style="font-size:.85rem;margin:4px 0">In riconversione da ${esc(PG[x.rc.from].toLowerCase())} a ${esc(PG[x.rc.to].toLowerCase())} (${Math.min(RCV_W, bondNow() - x.rc.at)}/${RCV_W} sett.).</div>`
    : L.length ? `<div class="row" style="gap:8px;align-items:center;margin:4px 0"><label class="mute" style="font-size:.85rem">Cambiagli ruolo <select data-crc="${esc(String(x.id))}" style="width:auto"><option value="">—</option>${L.map(([k, tt]) => `<option value="${k}" title="${esc(tt)}">${esc(PG[k])}${RCV_BACK[from] === k ? ' (più arretrato)' : ''}</option>`).join('')}</select></label></div>` : '';
  return h + box; }; }
{ const _cw = ctWeek; ctWeek = function () { const r = _cw.apply(this, arguments); try { crcWeek(); } catch (e) { } return r; }; }
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('change', e => {
  const s = e.target && e.target.dataset && e.target.dataset.crc; if (s == null || !e.target.value) return;
  const t = S.coach && S.coach.team, x = t && t.roster.find(z => String(z.id) === s); if (!x) return; toast(crcStart(x, e.target.value)); saveLocal(); render(); });
