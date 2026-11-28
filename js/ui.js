/* GPverse — GP Calcio — interfaccia */
'use strict';

const $ = s => document.querySelector(s);
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let VIEW = 'home', SEL = {}, CREATE = null;

function crest(c, big) {
  if (!c) return `<span class="crest${big ? ' big' : ''}" style="background:#333;color:#999">—</span>`;
  return `<span class="crest${big ? ' big' : ''}" style="background:${c.col[0]};color:${c.col[1]}">${esc(initials(c.name))}</span>`;
}
function starStr(n) { let s = ''; for (let i = 1; i <= 5; i++) s += n >= i ? '★' : n >= i - 0.5 ? '<span class="half">★</span>' : '<span class="empty">★</span>'; return `<span class="stars">${s}</span>`; }
function aCls(v) { return v < 6 ? 'a1' : v < 11 ? 'a2' : v < 16 ? 'a3' : 'a4'; }
function toast(t) { document.querySelectorAll('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }
function modal(title, body, buttons) {
  return new Promise(res => {
    const w = document.createElement('div'); w.className = 'modal';
    w.innerHTML = `<div class="card"><h2>${title}</h2><div class="mbody">${body}</div><div class="row" style="justify-content:flex-end;margin-top:14px">${buttons.map((b, i) => `<button data-i="${i}" class="${b[1] || ''}">${b[0]}</button>`).join('')}</div></div>`;
    document.body.appendChild(w);
    w.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const ta = w.querySelector('textarea'); const v = ta ? ta.value : null; w.remove(); res({ i: +b.dataset.i, v }); });
  });
}
function verTag() { return `<div class="ver">GPverse · ${GAME.name} ${GAME.version}</div>`; }
function logoHTML() { return `<div class="gp"><div class="logo">GP</div><div>GPverse<small>${GAME.name} · ${GAME.version}</small></div></div>`; }

/* ================= schermata iniziale ================= */
function showTitle() {
  document.body.innerHTML = `<div class="screen"><div class="hero">
    <div class="logo">GP</div>
    <h1>${GAME.name}</h1>
    <div class="mute">GPverse · ${GAME.version} · ${GAME.tag}</div>
    <p class="mute" style="max-width:520px;margin:18px auto">Una vita intera nel calcio: dal primo calcio a un pallone fino alla Serie A… o alla Terza Categoria. Decidi tu, il campo farà il resto.</p>
    <div class="row" style="justify-content:center;margin-top:22px">
      ${hasLocal() ? '<button class="pri" id="bLoad">Continua la carriera</button>' : ''}
      <button class="${hasLocal() ? '' : 'pri'}" id="bNew">Nuova carriera</button>
      <button id="bImp">Importa salvataggio</button>
    </div></div></div>${verTag()}`;
  if ($('#bLoad')) $('#bLoad').onclick = () => { loadLocal(); bootGame(); };
  $('#bNew').onclick = async () => {
    if (hasLocal()) { const r = await modal('Nuova carriera', 'Il salvataggio automatico attuale verrà sostituito. Se vuoi tenerlo, esportalo prima dal menu Salvataggi.', [['Annulla'], ['Inizia', 'pri']]); if (r.i !== 1) return; }
    showCreate();
  };
  $('#bImp').onclick = importSave;
}

/* ================= creazione personaggio ================= */
function showCreate() {
  CREATE = CREATE || { modo: 'calciatore', nome: pick(NOMI), cognome: pick(COGNOMI), sopr: '', citta: 'Milano', luogo: '', naz: 'Italiana',
    giorno: rint(1, 28), mese: rint(1, 12), eta: 5, piede: 'destro', altezza: 180, ruolo: 'C', numero: 10, destino: 'casuale' };
  const c = CREATE;
  const modes = [['calciatore', 'Calciatore', 'Dai Piccoli Amici al ritiro', true], ['allenatore', 'Allenatore', 'Dalla gavetta alla panchina', false],
    ['dirigente', 'Dirigente', 'DS o direttore tecnico', false], ['presidente', 'Presidente', 'Alla guida di un club', false]];
  const cityOpts = CITIES.slice().sort((a, b) => a[0].localeCompare(b[0])).map(x => `<option ${x[0] === c.citta ? 'selected' : ''}>${esc(x[0])}</option>`).join('');
  const mesi = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  document.body.innerHTML = `<div class="screen">
   <div class="row" style="justify-content:space-between">${logoHTML()}<button id="bBack">← Indietro</button></div>
   <div class="card" style="margin-top:16px"><h3>1 · Tipo di partita</h3>
     <div class="modes">${modes.map(m => `<button class="mode ${c.modo === m[0] ? 'sel' : ''}" data-m="${m[0]}" ${m[3] ? '' : 'disabled'}><b>${m[1]}</b><br><span class="mute" style="font-size:.8rem">${m[3] ? m[2] : 'In arrivo nelle prossime versioni'}</span></button>`).join('')}</div>
   </div>
   <div class="card" style="margin-top:14px"><h3>2 · Dati personali</h3>
     <div class="f3">
       <div><label>Nome</label><input id="nome" value="${esc(c.nome)}" maxlength="24"></div>
       <div><label>Cognome</label><input id="cognome" value="${esc(c.cognome)}" maxlength="24"></div>
       <div><label>Soprannome (facoltativo)</label><input id="sopr" value="${esc(c.sopr)}" maxlength="20"></div>
     </div>
     <div class="f3">
       <div><label>Città dove vivi</label><select id="citta">${cityOpts}</select></div>
       <div><label>Luogo di nascita</label><input id="luogo" value="${esc(c.luogo)}" placeholder="come la città" maxlength="30"></div>
       <div><label>Nazionalità</label><input id="naz" value="${esc(c.naz)}" maxlength="24"></div>
     </div>
     <div class="f3">
       <div><label>Giorno di nascita</label><input id="giorno" type="number" min="1" max="28" value="${c.giorno}"></div>
       <div><label>Mese di nascita</label><select id="mese">${mesi.map((m, i) => `<option value="${i + 1}" ${c.mese === i + 1 ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
       <div><label>Piede</label><select id="piede">${['destro', 'sinistro', 'ambidestro'].map(x => `<option ${c.piede === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
     </div>
     <div class="f3">
       <div><label>Ruolo preferito</label><select id="ruolo">${Object.entries(ROLES).map(([k, r]) => `<option value="${k}" ${c.ruolo === k ? 'selected' : ''}>${r.name}</option>`).join('')}</select></div>
       <div><label>Numero di maglia preferito</label><input id="numero" type="number" min="1" max="99" value="${c.numero}"></div>
       <div><label>Altezza da adulto (cm)</label><input id="altezza" type="number" min="150" max="210" value="${c.altezza}"></div>
     </div>
   </div>
   <div class="card" style="margin-top:14px"><h3>3 · Da dove parti</h3>
     <div class="f2">
       <div><label>Età di partenza: <b id="etaL">${c.eta}</b> anni</label><input id="eta" type="range" min="5" max="30" value="${c.eta}">
         <div class="mute" id="etaHint" style="font-size:.82rem;margin-top:6px"></div></div>
       <div><label>Destino</label><select id="destino">
         <option value="casuale" ${c.destino === 'casuale' ? 'selected' : ''}>Casuale — realistico (consigliato)</option>
         <option value="promettente" ${c.destino === 'promettente' ? 'selected' : ''}>Promettente</option>
         <option value="fenomeno" ${c.destino === 'fenomeno' ? 'selected' : ''}>Fenomeno</option></select>
         <div class="mute" style="font-size:.82rem;margin-top:6px">Il tuo potenziale resta nascosto: lo staff può solo stimarlo. Ambiente, minuti giocati e infortuni possono alzarlo o abbassarlo.</div></div>
     </div>
   </div>
   <div class="row" style="justify-content:flex-end;margin:16px 0 40px"><button class="pri" id="bGo">Avanti: scegli la squadra →</button></div>
  </div>${verTag()}`;
  const hint = () => {
    const e = +$('#eta').value; $('#etaL').textContent = e;
    $('#etaHint').textContent = e <= 6 ? 'Partirai dai Piccoli Amici, alla scuola calcio sotto casa.'
      : e <= 9 ? 'Inizi un po\' più tardi degli altri: niente di grave.'
        : e <= 19 ? 'Inizi a giocare da ragazzo: parti indietro tecnicamente, ma i progressi potrebbero sorprenderti… oppure no.'
          : 'Parti da adulto, senza giovanili alle spalle: dovrai convincere qualche squadra dilettante.';
  };
  $('#eta').oninput = hint; hint();
  document.querySelectorAll('.mode').forEach(b => b.onclick = () => { if (!b.disabled) { c.modo = b.dataset.m; showCreate(); } });
  $('#bBack').onclick = () => { CREATE = null; showTitle(); };
  $('#bGo').onclick = () => {
    for (const k of ['nome', 'cognome', 'sopr', 'citta', 'luogo', 'naz', 'piede', 'ruolo', 'destino']) c[k] = $('#' + k).value.trim();
    for (const k of ['giorno', 'mese', 'eta', 'numero', 'altezza']) c[k] = +$('#' + k).value;
    if (!c.nome || !c.cognome) { toast('Inserisci nome e cognome'); return; }
    c.giorno = clamp(c.giorno || 1, 1, 28);
    // anno di nascita: età compiuta al 1° settembre 2026
    const after = c.mese > 9 || (c.mese === 9 && c.giorno > 1);
    const y = 2026 - c.eta - (after ? 1 : 0);
    const nascita = `${y}-${String(c.mese).padStart(2, '0')}-${String(c.giorno).padStart(2, '0')}`;
    newGame(Object.assign({}, c, { nascita }));
    showClubChoice();
  };
}

function showClubChoice() {
  const sc = startingClubs(), p = S.player;
  document.body.innerHTML = `<div class="screen">${logoHTML()}
   <div class="card" style="margin-top:16px"><h2>${esc(p.nome)} ${esc(p.cognome)}, ${ageNow()} anni</h2>
   <p class="mute">${sc.kind === 'youth' ? 'Queste società vicino a ' + esc(p.citta) + ' hanno posto nel loro settore giovanile. Dove vuoi iniziare?' :
      'Senza un passato nelle giovanili, ecco le squadre disposte a darti una possibilità:'}</p>
   <table><tr><th></th><th>Società</th><th class="hide-m">Città</th><th>Categoria</th><th>Strutture</th></tr>
   ${sc.list.map(c => `<tr><td>${crest(c)}</td><td><b>${esc(c.name)}</b></td><td class="hide-m">${esc(c.city)}</td><td>${TIERS[c.tier].name}</td><td>${starStr(TIERS[c.tier].fac * 5)}</td>
     <td class="n"><button class="pri" data-c="${c.id}">Scegli</button></td></tr>`).join('')}</table>
   <p class="mute" style="font-size:.82rem">Le strutture contano: più sono buone, più cresci. Ma in una società grande rischi anche di giocare meno.</p>
   </div></div>${verTag()}`;
  document.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { joinStartingClub(+b.dataset.c, sc.kind); saveLocal(); bootGame(); });
}

/* ================= gioco ================= */
const MENU = [['home', 'Panoramica'], ['posta', 'Posta'], ['gioc', 'Giocatore'], ['allen', 'Allenamento'], ['squadra', 'Squadra'],
  ['comp', 'Competizione'], ['mondo', 'Campionati'], ['carriera', 'Carriera'], ['salva', 'Salvataggi']];

function bootGame() {
  document.body.innerHTML = `<div id="app"><header id="top"></header><nav id="side"></nav><main id="view"></main></div>${verTag()}`;
  VIEW = 'home'; render();
}
function render() {
  const p = S.player, c = myClub(), unread = S.msgs.filter(m => !m.read).length;
  const d = curDate();
  $('#top').innerHTML = `${logoHTML()}
    <div class="club">${crest(c)}<div><b>${esc(p.nome)} ${esc(p.cognome)}</b><br><span class="mute" style="font-size:.8rem">${c ? esc(c.name) + ' · ' + esc(myLabel()) : esc(myLabel())}</span></div></div>
    <div class="date">${fmtDate(d)}<br><small>Stagione ${seasonLabel(S.season)} · settimana ${S.week}</small></div>
    <button id="cont" ${p.status === 'retired' ? 'disabled' : ''}>Continua ▶<span class="k">${nextLabel()}</span></button>`;
  $('#side').innerHTML = MENU.map(([k, n]) => `<button data-v="${k}" class="${VIEW === k ? 'on' : ''}">${n}${k === 'posta' && unread ? `<span class="badge">${unread}</span>` : ''}</button>`).join('');
  document.querySelectorAll('#side button').forEach(b => b.onclick = () => { VIEW = b.dataset.v; SEL = {}; render(); });
  $('#cont').onclick = cont;
  $('#view').innerHTML = (VIEWS[VIEW] || VIEWS.home)();
  if (BIND[VIEW]) BIND[VIEW]();
  $('#view').scrollTop = 0;
}
function nextLabel() {
  const w = S.week;
  if (w >= END_WEEK && w < 52) return 'mercato estivo';
  if (w === 52) return 'nuova stagione';
  return 'prossima settimana';
}
function cont() {
  const pending = openOffers().filter(m => m.type === 'career');
  if (pending.length) { VIEW = 'posta'; SEL.msg = pending[0].id; render(); toast('Devi prima prendere una decisione'); return; }
  const rec = advanceWeek();
  saveLocal();
  render();
  if (rec) {
    if (rec.played) toast(`${rec.home ? 'vs' : '@'} ${rec.opp}: ${rec.gf}-${rec.ga} · voto ${rec.voto}${rec.g ? ' · ⚽×' + rec.g : ''}${rec.a ? ' · assist ' + rec.a : ''}`);
    else toast(`${rec.home ? 'vs' : '@'} ${rec.opp}: ${rec.gf}-${rec.ga} · ${rec.why}`);
  }
}

const VIEWS = {};
const BIND = {};

VIEWS.home = () => {
  const p = S.player, c = myClub(), o = ovr(), [pl, ph] = scoutPotential(), s = S.ss;
  const last = S.myRes.slice(-5).reverse();
  const msgs = S.msgs.slice(0, 5);
  if (p.status === 'retired') return retiredView();
  return `<div class="grid">
   <div class="card hl"><div class="row">${crest(c, true)}<div><h2 style="margin:0">${esc(p.nome)} ${esc(p.sopr ? '«' + p.sopr + '» ' : '')}${esc(p.cognome)}</h2>
     <span class="mute">${ageNow()} anni · ${ROLES[p.ruolo].name} · piede ${p.piede}</span></div></div>
     <div class="kv" style="margin-top:12px">
      <span>Squadra</span><span>${c ? esc(c.name) : 'Nessuna (svincolato)'}</span>
      <span>Categoria</span><span>${esc(myLabel())}</span>
      <span>Livello attuale</span><span>${starStr(stars(o))}</span>
      <span>Potenziale (stima)</span><span>${starStr(stars(pl))} – ${starStr(stars(ph))}</span>
      ${ageNow() < 20 ? `<span>Tra i coetanei</span><span>${peerLabel(o)}</span>` : `<span>Livello da</span><span>${levelLabel(o)}</span>`}
      <span>Morale</span><span>${moraleTxt(p.morale)}</span>
      <span>Condizione</span><span><div class="bar"><i style="width:${p.cond}%"></i></div></span>
      ${p.injury ? `<span>Infortunio</span><span class="bad-t">${esc(p.injuryName)} · ${p.injury} sett.</span>` : ''}
     </div></div>
   <div class="card"><h3>Stagione ${seasonLabel(S.season)}</h3>
     <div class="kv"><span>Presenze</span><span>${s.pres}${s.presPS && p.status === 'youth' ? ` (di cui ${s.presPS} in prima squadra)` : ''}</span>
     <span>Minuti</span><span>${s.min}</span><span>Gol</span><span>${s.gol}</span><span>Assist</span><span>${s.ass}</span>
     <span>Voto medio</span><span>${s.voti.length ? perf().toFixed(2) : '—'}</span></div>
     <h3 style="margin-top:14px">Ultime partite</h3>${resTable(last)}</div>
   <div class="card"><h3>Posta recente</h3>${msgs.map(m => `<div class="msg ${m.read ? '' : 'unread'}" data-m="${m.id}"><div><div class="t">${esc(m.title)}${m.state === 'open' ? ' <span class="pill gold">da decidere</span>' : ''}</div><div class="f">${esc(m.from)}</div></div></div>`).join('') || '<p class="mute">Nessun messaggio</p>'}</div>
  </div>`;
};
BIND.home = () => document.querySelectorAll('.msg').forEach(x => x.onclick = () => { VIEW = 'posta'; SEL.msg = +x.dataset.m; render(); });

function peerLabel(o) {
  const r = o / (38 * interp(AGE_CURVE, ageFloat()));
  return r > 1.7 ? '<span class="gold">Un talento raro</span>' : r > 1.3 ? '<span class="ok-t">Tra i migliori</span>' : r > 1.05 ? '<span class="ok-t">Sopra la media</span>' : r > 0.85 ? 'Nella media' : '<span class="bad-t">Indietro</span>';
}
function moraleTxt(m) { return m > 85 ? '<span class="ok-t">Ottimo</span>' : m > 65 ? '<span class="ok-t">Buono</span>' : m > 45 ? 'Discreto' : m > 25 ? '<span class="bad-t">Basso</span>' : '<span class="bad-t">Pessimo</span>'; }
function resTable(list) {
  if (!list.length) return '<p class="mute">Nessuna partita giocata</p>';
  return `<table>${list.map(r => {
    const res = r.gf > r.ga ? 'ok-t' : r.gf < r.ga ? 'bad-t' : '';
    return `<tr><td>${r.home ? 'Casa' : 'Trasf.'}</td><td>${esc(r.opp)}${r.senior && S.player.status === 'youth' ? ' <span class="pill">1ª squadra</span>' : ''}</td><td class="n ${res}"><b>${r.gf}-${r.ga}</b></td>
     <td class="n">${r.played ? (r.voto != null ? r.voto.toFixed(1) : '') + (r.g ? ' ⚽' + (r.g > 1 ? r.g : '') : '') : '<span class="mute">' + esc(r.why) + '</span>'}</td></tr>`;
  }).join('')}</table>`;
}

VIEWS.posta = () => {
  const sel = S.msgs.find(m => m.id === SEL.msg) || S.msgs[0];
  if (sel) sel.read = true;
  return `<div class="grid" style="grid-template-columns:minmax(260px,1fr) 2fr">
   <div class="card" style="padding:0;max-height:75vh;overflow:auto">${S.msgs.map(m => `<div class="msg ${m.read ? '' : 'unread'}" data-m="${m.id}" ${sel && m.id === sel.id ? 'style="background:#2c2550"' : ''}>
     <div><div class="t">${esc(m.title)}</div><div class="f">${esc(m.from)} · ${seasonLabel(m.season)} sett. ${m.week}${m.state === 'open' ? ' · <span class="gold">da decidere</span>' : ''}</div></div></div>`).join('')}</div>
   <div class="card">${sel ? `<h2>${esc(sel.title)}</h2><div class="mute" style="margin-bottom:12px">${esc(sel.from)}</div><div class="msgbody">${esc(sel.body)}</div>
     ${sel.type === 'offer' && sel.offer ? offerBox(sel) : ''}
     ${sel.type === 'career' && sel.state === 'open' ? `<div class="row" style="margin-top:16px"><button class="no" data-acc="${sel.id}">Mi ritiro</button><button class="ok" data-dec="${sel.id}">Ci provo comunque</button></div>` : ''}
     ${sel.state && sel.state !== 'open' ? `<p class="mute" style="margin-top:14px">${{ accepted: '✔ Accettata', declined: '✖ Rifiutata', expired: '⌛ Scaduta' }[sel.state]}</p>` : ''}`
    : '<p class="mute">Nessun messaggio</p>'}</div></div>`;
};
function offerBox(m) {
  const c = club(m.offer.clubId), o = m.offer;
  return `<div class="card" style="margin-top:14px;background:var(--panel2)"><div class="row">${crest(c, true)}<div><b>${esc(c.name)}</b><br>
    <span class="mute">${TIERS[c.tier].name}${TIERS[c.tier].gironi > 1 ? ' · girone ' + GIRONI[c.girone] : ''} · ${esc(c.city)}</span></div></div>
    <div class="kv" style="margin-top:10px"><span>Strutture</span><span>${starStr(TIERS[c.tier].fac * 5)}</span>
    <span>Livello squadra</span><span>${starStr(stars(o.kind === 'youth' ? c.youth : c.str))}</span>
    ${o.years ? `<span>Durata</span><span>${o.years} ${o.years > 1 ? 'anni' : 'anno'}</span><span>Ingaggio</span><span>${eur(o.salary)} / stagione</span>` : ''}</div>
    ${m.state === 'open' ? `<div class="row" style="margin-top:14px"><button class="ok" data-acc="${m.id}">Accetta</button><button class="no" data-dec="${m.id}">Rifiuta</button></div>` : ''}</div>`;
}
BIND.posta = () => {
  document.querySelectorAll('.msg').forEach(x => x.onclick = () => { SEL.msg = +x.dataset.m; render(); });
  document.querySelectorAll('[data-acc]').forEach(b => b.onclick = () => { acceptOffer(+b.dataset.acc); saveLocal(); render(); });
  document.querySelectorAll('[data-dec]').forEach(b => b.onclick = () => { declineOffer(+b.dataset.dec); saveLocal(); render(); });
};

VIEWS.gioc = () => {
  const p = S.player, groups = {};
  ATTRS.forEach(([k, n, g]) => (groups[g] = groups[g] || []).push([k, n]));
  const order = p.ruolo === 'P' ? ['Portiere', 'Mentali', 'Fisici', 'Tecnici', 'Difensivi'] : ['Tecnici', 'Difensivi', 'Mentali', 'Fisici', 'Portiere'];
  return `<div class="grid">
   <div class="card"><h3>Dati personali</h3><div class="kv">
     <span>Nome</span><span>${esc(p.nome)} ${esc(p.cognome)}</span>${p.sopr ? `<span>Soprannome</span><span>${esc(p.sopr)}</span>` : ''}
     <span>Nato il</span><span>${new Date(p.nascita).toLocaleDateString('it-IT')} a ${esc(p.luogo)}</span><span>Età</span><span>${ageNow()} anni</span>
     <span>Nazionalità</span><span>${esc(p.naz)}</span><span>Vive a</span><span>${esc(p.citta)}</span>
     <span>Ruolo</span><span><select id="ruoloSel" style="width:auto">${Object.entries(ROLES).map(([k, r]) => `<option value="${k}" ${p.ruolo === k ? 'selected' : ''}>${r.name}</option>`).join('')}</select></span>
     <span>Piede</span><span>${p.piede}</span><span>Maglia preferita</span><span>${p.numero}</span><span>Altezza da adulto</span><span>${p.altezza} cm</span>
     <span>Reputazione</span><span>${starStr(clamp(p.rep / 12, 0, 5))}</span><span>Risparmi</span><span>${eur(Math.round(p.money))}</span>
     ${p.contract ? `<span>Contratto</span><span>${p.contract.years} ${p.contract.years > 1 ? 'stagioni' : 'stagione'} · ${eur(p.contract.salary)}/anno</span>` : ''}
   </div><p class="mute" style="font-size:.8rem">Cambiare ruolo è possibile, ma gli attributi restano quelli: un attaccante che fa il portiere parte da zero.</p>
   <button id="bRit" class="no" style="margin-top:8px">Ritirati dal calcio giocato…</button></div>
   <div class="card"><h3>Attributi</h3><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px">
    ${order.map(g => `<div><div class="mute" style="font-size:.75rem;margin-bottom:4px">${g.toUpperCase()}</div>${groups[g].map(([k, n]) => {
      const v = p.attrs[k], t = v < 9.95 ? v.toFixed(1) : Math.round(v); return `<div class="attr"><span>${n}</span><b class="${aCls(v)}">${t}</b></div>`;
    }).join('')}</div>`).join('')}</div></div></div>`;
};
BIND.gioc = () => {
  $('#ruoloSel').onchange = e => { S.player.ruolo = e.target.value; saveLocal(); render(); toast('Ruolo cambiato'); };
  $('#bRit').onclick = async () => {
    const r = await modal('Ritirarsi?', `Vuoi davvero chiudere qui la carriera da calciatore, a ${ageNow()} anni? Non si torna indietro.`, [['No, continuo'], ['Sì, mi ritiro', 'no']]);
    if (r.i === 1) { retire('scelta'); saveLocal(); VIEW = 'home'; render(); }
  };
};

VIEWS.allen = () => {
  const p = S.player, c = myClub();
  return `<div class="grid"><div class="card"><h3>Programma di allenamento</h3>
    <label>Intensità</label><select id="tInt">${Object.entries(INTENSITA).map(([k, v]) => `<option value="${k}" ${p.train.int === k ? 'selected' : ''}>${v.name}</option>`).join('')}</select>
    <label>Focus individuale</label><select id="tFoc">${Object.entries(FOCUS).map(([k, v]) => `<option value="${k}" ${p.train.focus === k ? 'selected' : ''}>${v.name}</option>`).join('')}</select>
    <p class="mute" style="font-size:.85rem;margin-top:12px">Allenarsi forte fa crescere di più ma aumenta il rischio di infortuni e stanca. Il focus decide quali attributi migliorano per primi.</p></div>
   <div class="card"><h3>Dove ti alleni</h3><div class="kv">
    <span>Società</span><span>${c ? esc(c.name) : 'Da solo (svincolato)'}</span>
    <span>Strutture</span><span>${starStr(c ? TIERS[c.tier].fac * 5 : 0.5)}</span>
    <span>Condizione</span><span>${p.cond.toFixed(0)}%</span></div>
    <p class="mute" style="font-size:.85rem">Da svincolato ti alleni da solo: cresci poco e il morale cala. Giocare con continuità è la cosa che aiuta di più.</p></div></div>`;
};
BIND.allen = () => {
  $('#tInt').onchange = e => { S.player.train.int = e.target.value; saveLocal(); toast('Intensità aggiornata'); };
  $('#tFoc').onchange = e => { S.player.train.focus = e.target.value; saveLocal(); toast('Focus aggiornato'); };
};

VIEWS.squadra = () => {
  const c = myClub(); if (!c) return `<div class="card"><h2>Nessuna squadra</h2><p class="mute">Sei svincolato. Continua ad allenarti e controlla la posta: le offerte arrivano soprattutto durante il mercato estivo e a gennaio.</p></div>`;
  const sc = compOfClub(c.id), pos = sortedTable(sc).findIndex(r => r.id === c.id) + 1;
  const cs = S.clubStats[c.id];
  return `<div class="grid"><div class="card hl"><div class="row">${crest(c, true)}<div><h2 style="margin:0">${esc(c.name)}</h2><span class="mute">${esc(c.city)} · fondata nel ${c.founded}</span></div></div>
    <div class="kv" style="margin-top:12px"><span>Prima squadra</span><span>${esc(sc.name)} · ${pos}° posto</span>
    <span>Forza prima squadra</span><span>${starStr(stars(c.str))}</span><span>Forza settore giovanile</span><span>${starStr(stars(c.youth))}</span>
    <span>Strutture</span><span>${starStr(TIERS[c.tier].fac * 5)}</span>
    ${S.youth ? `<span>La tua squadra</span><span>${esc(S.youth.name)}</span>` : ''}
    ${cs ? `<span>Con questa maglia</span><span>${cs.pres} presenze, ${cs.gol} gol</span>` : ''}</div></div>
    <div class="card"><h3>Calendario e risultati</h3>${resTable(S.myRes.slice().reverse())}</div></div>`;
};

VIEWS.comp = () => {
  const p = S.player, c = myClub();
  if (!c) return `<div class="card"><p class="mute">Nessuna competizione: sei svincolato. Puoi consultare tutti i campionati nella sezione Campionati.</p></div>`;
  let out = '';
  if (S.youth) out += S.youth.base ? `<div class="card"><h2>${esc(S.youth.name)}</h2><p class="mute">Nell'attività di base la FIGC non prevede classifiche: si gioca per imparare e giocano tutti.</p>${resTable(S.myRes.filter(r => !r.senior).slice().reverse())}</div>` : tableCard(S.youth, c.id);
  out += tableCard(compOfClub(c.id), c.id);
  return `<div class="grid">${out}</div>`;
};
function tableCard(comp, hl) {
  const t = sortedTable(comp), n = t.length;
  const tier = comp.tier, senior = comp.kind === 'senior';
  const up = senior && tier > 0 ? (TIERS[tier].gironi === 1 ? 3 : 1) : 0;
  const dn = senior && tier < TIERS.length - 1 ? (TIERS[tier + 1].gironi === 1 ? 3 : Math.ceil(TIERS[tier + 1].gironi / TIERS[tier].gironi)) : 0;
  return `<div class="card"><h2>${esc(comp.name)}</h2><table><tr><th>#</th><th></th><th>Squadra</th><th class="n">G</th><th class="n hide-m">V</th><th class="n hide-m">N</th><th class="n hide-m">P</th><th class="n">DR</th><th class="n">Pt</th></tr>
   ${t.map((r, i) => { const cl = S.clubs[r.id]; const z = (tier === 0 && i === 0) || i < up ? 'zone-up' : i >= n - dn ? 'zone-dn' : '';
    return `<tr class="${r.id === hl ? 'me' : ''} ${z}"><td>${i + 1}</td><td>${crest(cl)}</td><td>${esc(cl.name)}</td><td class="n">${r.g}</td><td class="n hide-m">${r.v}</td><td class="n hide-m">${r.n}</td><td class="n hide-m">${r.p}</td><td class="n">${r.gf - r.gs}</td><td class="n"><b>${r.pt}</b></td></tr>`; }).join('')}
  </table></div>`;
}

VIEWS.mondo = () => {
  const ti = SEL.tier != null ? SEL.tier : (myClub() ? myClub().tier : 0);
  const t = TIERS[ti];
  const comps = S.comps.filter(c => c.tier === ti);
  const g = SEL.gir != null ? SEL.gir : (myClub() && myClub().tier === ti ? myClub().girone : 0);
  return `<div class="card"><div class="row"><select id="wTier" style="width:auto">${TIERS.map((x, i) => `<option value="${i}" ${i === ti ? 'selected' : ''}>${x.name}</option>`).join('')}</select>
    ${t.gironi > 1 ? `<select id="wGir" style="width:auto">${comps.map((c, i) => `<option value="${i}" ${i === g ? 'selected' : ''}>Girone ${GIRONI[i]}</option>`).join('')}</select>` : ''}
    <span class="mute">Italia · ${S.clubs.length} società · altri paesi in arrivo</span></div></div>
    <div style="margin-top:14px">${tableCard(comps[Math.min(g, comps.length - 1)], S.player.clubId)}</div>`;
};
BIND.mondo = () => {
  $('#wTier').onchange = e => { SEL.tier = +e.target.value; SEL.gir = 0; render(); };
  if ($('#wGir')) $('#wGir').onchange = e => { SEL.gir = +e.target.value; render(); };
};

VIEWS.carriera = () => {
  const h = S.hist, tot = h.reduce((a, x) => ({ pres: a.pres + x.pres, gol: a.gol + x.gol, ass: a.ass + x.ass }), { pres: 0, gol: 0, ass: 0 });
  const idols = Object.entries(S.clubStats).filter(([, v]) => v.pres > 0).sort((a, b) => b[1].pres - a[1].pres).slice(0, 5);
  return `<div class="grid"><div class="card" style="grid-column:1/-1"><h3>Storico stagioni</h3>
    ${h.length ? `<table><tr><th>Stagione</th><th>Età</th><th>Società</th><th class="hide-m">Squadra</th><th class="n">Pres</th><th class="n">Gol</th><th class="n hide-m">Ass</th><th class="n">Voto</th><th class="hide-m">Note</th></tr>
    ${h.map(x => `<tr><td>${x.stagione}</td><td>${x.eta}</td><td>${esc(x.club)}</td><td class="hide-m">${esc(x.squadra)}</td><td class="n">${x.pres}</td><td class="n">${x.gol}</td><td class="n hide-m">${x.ass}</td><td class="n">${x.voto ? x.voto.toFixed(2) : '—'}</td><td class="hide-m mute">${esc(x.note)}</td></tr>`).join('')}
    <tr><td colspan="4"><b>Totale</b></td><td class="n"><b>${tot.pres}</b></td><td class="n"><b>${tot.gol}</b></td><td class="n hide-m"><b>${tot.ass}</b></td><td colspan="2"></td></tr></table>` : '<p class="mute">La prima stagione si chiude a giugno.</p>'}</div>
   <div class="card"><h3>Trofei</h3>${S.player.trofei.length ? S.player.trofei.map(t => `<div>🏆 ${esc(t)}</div>`).join('') : '<p class="mute">Ancora nessuno</p>'}</div>
   <div class="card"><h3>Le tue maglie</h3>${idols.length ? `<table>${idols.map(([id, v]) => `<tr><td>${crest(S.clubs[id])}</td><td>${esc(S.clubs[id].name)}</td><td class="n">${v.pres} pres</td><td class="n">${v.gol} gol</td></tr>`).join('')}</table>` : '<p class="mute">—</p>'}
    <p class="mute" style="font-size:.8rem">Dove diventi un idolo, un giorno potrebbero chiamarti come allenatore, dirigente… o presidente.</p></div></div>`;
};

VIEWS.salva = () => `<div class="grid"><div class="card"><h3>Salvataggio</h3>
   <p class="mute">La partita si salva da sola ogni settimana in questo dispositivo. Per giocare sia da PC sia da telefono, esporta il file e importalo sull'altro dispositivo.</p>
   <div class="row"><button class="pri" id="bExp">Esporta salvataggio</button><button id="bImp2">Importa salvataggio</button></div></div>
   <div class="card"><h3>Partita</h3><div class="row"><button id="bTitle">Torna al menu principale</button></div>
   <p class="mute" style="margin-top:12px">${GAME.name} ${GAME.version} · GPverse</p></div></div>`;
BIND.salva = () => { $('#bExp').onclick = exportSave; $('#bImp2').onclick = importSave; $('#bTitle').onclick = () => { saveLocal(); CREATE = null; showTitle(); }; };

function retiredView() {
  const p = S.player, h = S.hist, tot = h.reduce((a, x) => ({ pres: a.pres + x.pres, gol: a.gol + x.gol }), { pres: 0, gol: 0 });
  const best = h.filter(x => x.squadra.startsWith('Prima')).map(x => x.club);
  return `<div class="card hl" style="max-width:720px"><h2>Fine della carriera da calciatore</h2>
   <p>${esc(p.nome)} ${esc(p.cognome)} si è ritirato a <b>${p.retired.age} anni</b> (stagione ${p.retired.season})${p.retired.reason === 'infortunio' ? ', fermato da un grave infortunio' : ''}.</p>
   <div class="kv"><span>Stagioni giocate</span><span>${h.length}</span><span>Presenze totali</span><span>${tot.pres}</span><span>Gol</span><span>${tot.gol}</span>
   <span>Trofei</span><span>${p.trofei.length}</span><span>Ultima squadra</span><span>${h.length ? esc(h[h.length - 1].club) : '—'}</span></div>
   <div class="card" style="margin-top:16px;background:var(--panel2)"><h3>Il prossimo capitolo</h3>
   <p class="mute">Dalla V.0.2.0: corso Licenza D, poi collaboratore tecnico, vice, primo allenatore… e i patentini UEFA C, B, A e PRO con i requisiti veri. Più avanti le carriere da dirigente e da presidente.</p></div></div>`;
}

/* ================= salvataggi su file ================= */
function exportSave() {
  const txt = JSON.stringify(S);
  try {
    const b = new Blob([txt], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = `GPverse_GPCalcio_${S.player.cognome}_${S.season}.json`.replace(/\s+/g, '');
    document.body.appendChild(a); a.click(); a.remove();
  } catch (e) { }
  modal('Esporta salvataggio', 'Se il download non è partito, copia il codice qui sotto e incollalo con «Importa» sull\'altro dispositivo.<textarea readonly style="width:100%;height:120px;margin-top:10px">' + esc(txt) + '</textarea>',
    [['Copia codice', 'pri'], ['Chiudi']]).then(r => { if (r.i === 0) { try { navigator.clipboard.writeText(txt).then(() => toast('Copiato'), () => toast('Copia non riuscita: seleziona il testo a mano')); } catch (e) { } } });
}
function loadData(t) {
  try { const d = JSON.parse(t); if (!d.player || !d.clubs) throw 0; S = d; saveLocal(); bootGame(); toast('Salvataggio caricato'); }
  catch (e) { toast('Salvataggio non valido'); }
}
async function importSave() {
  const r = await modal('Importa salvataggio', 'Scegli il file .json esportato, oppure incolla qui il codice copiato.<textarea style="width:100%;height:110px;margin-top:10px" placeholder="Incolla qui il codice"></textarea>', [['Annulla'], ['Scegli file…'], ['Carica codice', 'pri']]);
  if (r.i === 2) { loadData(r.v); return; }
  if (r.i !== 1) return;
  const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
  i.onchange = () => {
    const f = i.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => loadData(r.result);
    r.readAsText(f);
  };
  i.click();
}

/* ================= avvio ================= */
window.addEventListener('load', () => {
  showTitle();
  if ('serviceWorker' in navigator) {
    try { navigator.serviceWorker.register('sw.js').catch(() => { }); } catch (e) { }
  }
});
