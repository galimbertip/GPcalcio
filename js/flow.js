/* Novanta — la settimana a tappe (V.0.16.0)
   Il mondo si simula ancora settimana per settimana, ma la settimana si vive giorno per giorno:
   «Continua» diventa «Prossima notizia» finché ci sono notizie nuove, «Guarda la partita» il giorno della partita
   (che comincia solo quando premi «Via!»), poi le notizie del dopo partita, e solo alla fine «Avanza».
   Le notizie del dopo partita (risultati, interviste, giudice sportivo, coppe) restano nascoste finché non hai
   visto la partita o non ne sei uscito. Una decisione obbligatoria ferma tutto. */

const FLOW_POST_EV = ['c_post', 'intervista', 'stampaGol', 'virale', 'social', 'tifosi'];
const FLOW_POST_RE = /^Infortunio|dopo la partita|dopo la sconfitta|dopo il gol|dopo la vittoria|Contestazione|Giudice|Squalific|ammonizion|diffidat|Coppe ·|Playoff|Playout|Verdetti|risultat|GOL|Esonerat|post dopo|Riepilogo della stagione|Bilancio stagione|Classifica finale|Fine stagione/i;
const DAYS = ['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica'];

function flowOn() { return !!S && (S.mode !== 'player' || (S.player && S.player.status !== 'retired')); }
// prima di simulare: da qui in poi i messaggi sono di questa settimana
function flowBegin() { S.flow = { wk: S.season * 60 + S.week + 1, a: S.msgId, b0: null, b1: null, news: [], held: [], match: false, kick: false, done: false, day: 0, md: 6 }; }
// chiamate dal motore attorno alla partita (vedi advanceWeek, advanceCoachWeek, advanceExecWeek)
function flowMarkA() { if (S.flow) S.flow.b0 = S.msgId; }
function flowMarkB() { if (S.flow) S.flow.b1 = S.msgId; }
// dopo la simulazione: ogni notizia ha il suo giorno; quelle del dopo partita aspettano la partita
function flowSetup() {
  const f = S.flow; if (!f) return;
  f.wk = S.season * 60 + S.week;
  const mine = (S.weekMatches || []).filter(x => x.week === S.week && x.season === S.season);
  f.match = mine.length > 0 && (typeof lmWatch !== 'function' || lmWatch());
  // V.0.44.0: le partite della settimana una alla volta, ognuna nel suo giorno (mercoledì le coppe e i recuperi, domenica il campionato)
  const dayOf = x => x.mid || x.cupRef || x.compId == null ? 2 : 6;
  const ord = mine.map(x => [mtKey(x), dayOf(x)]).sort((a, b) => a[1] - b[1]);
  f.ms = ord.map(x => x[0]); f.msd = ord.map(x => x[1]); f.mdone = []; f.kk = [];
  f.md = ord.length ? ord[0][1] : 6;
  const nw = S.msgs.filter(m => m.id > f.a).reverse();
  const isPost = m => !m.pre && ((f.b0 != null && m.id > f.b0 && m.id <= (f.b1 != null ? f.b1 : f.b0)) || (m.ev && FLOW_POST_EV.includes(m.ev)) || FLOW_POST_RE.test(m.title || ''));
  const pre = nw.filter(m => !mine.length || !isPost(m)), post = mine.length ? nw.filter(isPost) : [];
  pre.forEach((m, i) => { m.day = mine.length ? Math.min(f.md - 1, Math.floor(i * f.md / Math.max(1, pre.length))) : Math.min(6, Math.floor(i * 7 / Math.max(1, pre.length))); });
  const lastD = ord.length ? ord[ord.length - 1][1] : 6;
  post.forEach((m, i) => { m.day = Math.min(6, lastD + Math.floor(i * (7 - lastD) / Math.max(1, post.length))); });
  f.news = nw.map(m => m.id);
  if (f.match) { f.held = post; S.msgs = S.msgs.filter(m => !post.includes(m)); mtPreMsgs(); }
  else { f.done = true; if (typeof lmSyncWeek === 'function') lmSyncWeek(); if (mine.length) mtPostMsgs(); }
  f.day = 0;
}
// la prossima partita della settimana ancora da giocare (chiave e giorno)
function flowNext(f) { f = f || flowCur(); if (!f || !f.match || f.done || !f.ms) return null; const i = f.ms.findIndex(k => !f.mdone.includes(k)); return i < 0 ? null : { k: f.ms[i], d: f.msd[i], i }; }
function flowLMi(k) { return (S.weekMatches || []).findIndex(x => x.week === S.week && x.season === S.season && mtKey(x) === k); }
// una partita è finita (vista fino in fondo, saltata al risultato o abbandonata): il suo tabellino; dopo l'ultima, le notizie del dopo
function flowMatchDone(k) {
  const f = S.flow; if (!f || f.done) return;
  if (!f.ms) { f.ms = []; f.mdone = []; f.msd = []; }   // salvataggi di prima della V.0.44
  const nx = flowNext(f); if (!k && nx) k = nx.k;
  if (k && !f.mdone.includes(k)) f.mdone.push(k);
  const i = f.ms.indexOf(k); f.day = i >= 0 ? f.msd[i] : f.md; f.kk = (f.kk || []).concat(k ? [k] : []);
  mtPostMsgs(k);
  if (!flowNext(f)) {
    f.done = true; f.kick = true;
    if (typeof lmSyncWeek === 'function') lmSyncWeek();
    if (f.held.length) { S.msgs = f.held.slice().reverse().concat(S.msgs).sort((a, b) => b.id - a.id); f.held = []; }
    mtPostMsgs();
  } else mtPreMsgs();
  saveLocal();
}
function flowCur() { const f = S.flow; return f && f.wk === S.season * 60 + S.week ? f : null; }
function flowDate() { const f = flowCur(), d = curDate(); if (f) d.setDate(d.getDate() + (f.day || 0)); return d; }
// cosa fa il pulsante adesso
function flowState() {
  const f = flowCur();
  const dec = S.msgs.find(m => m.state === 'open' && (m.type === 'career' || m.type === 'event' || (m.exp != null && m.exp <= S.week)));
  if (dec) return { k: 'dec', m: dec, lab: '⚠ Decidi prima', sub: dec.title };
  const must = S.msgs.filter(m => m.must && !m.read && m.season === S.season).reverse()[0];
  const news = f ? S.msgs.filter(m => f.news.includes(m.id) && !m.read).sort((a, b) => (a.day || 0) - (b.day || 0) || a.id - b.id) : [];
  const nm = flowNext(f), mdNow = nm ? nm.d : (f ? f.md : 6);
  const preNews = f && f.match && !f.done ? news.filter(m => (m.day || 0) < mdNow || (m.type === 'matchpost') ) : news;
  const nx = preNews[0] || (must && (!f || f.done || !f.match) ? must : null);
  if (nx) return { k: 'news', m: nx, lab: '📨 Prossima notizia', sub: (nx.day != null && f ? DAYS[nx.day] + ' · ' : '') + nx.title };
  if (f && f.match && !f.done && nm) { const LM = (S.weekMatches || [])[flowLMi(nm.k)]; return { k: 'match', lab: '⚽ La partita', sub: DAYS[nm.d] + ' · ' + (LM ? lmClub(LM.h, LM).name + ' – ' + lmClub(LM.a, LM).name : '') }; }
  return { k: 'adv', lab: 'Avanza ▶', sub: nextLabel() };
}
function contHTML(dis) { const st = flowState(); return `<button id="cont" class="${st.k === 'adv' ? '' : 'flow-' + st.k}" ${dis ? 'disabled' : ''} title="${esc(st.sub || '')}">${st.lab}<span class="k">${esc((st.sub || '').slice(0, 46))}</span></button>`; }
// il pulsante Continua
function flowCont() {
  const st = flowState();
  if (st.k === 'dec') { VIEW = 'posta'; SEL.msg = st.m.id; render(); toast('Prima devi rispondere: ' + st.m.title); return true; }
  if (st.k === 'news') { st.m.read = true; if (S.flow && st.m.day != null) S.flow.day = Math.max(S.flow.day || 0, st.m.day); VIEW = 'posta'; SEL.msg = st.m.id; saveLocal(); render(); return true; }
  if (st.k === 'match') { const nm = flowNext(), pm = nm && S.msgs.find(m => m.type === 'matchpre' && m.lmk === nm.k);
    if (pm && VIEW !== 'posta' || pm && SEL.msg !== pm.id) { S.flow.day = nm.d; pm.read = true; VIEW = 'posta'; SEL.msg = pm.id; render(); return true; }   // V.0.25.2: prima l'annuncio con le formazioni
    const i = nm ? flowLMi(nm.k) : -1; if (i >= 0) lmSelect(i); S.flow.day = nm ? nm.d : S.flow.md;
    VIEW = 'partita'; LMV.t = 0; LMV.play = false; LMV.seenKey = ''; LMV.ht = 0; if (S.lastMatch) S.lastMatch.seen = 0; render(); return true; }
  return false;   // avanza
}

/* ---------- inizio stagione dell'allenatore: ritiro e giorni di allenamento (prima settimana di luglio) ---------- */
const RIT = {
  sede: { n: 'In sede, al nostro centro sportivo', fx: { forma: 6, intesa: 2, tmor: 0 } },
  coll: { n: 'Ritiro di due settimane in collina, vicino a casa', fx: { forma: 9, intesa: 5, tmor: 2 } },
  montB: { n: 'Una settimana in montagna', fx: { forma: 10, intesa: 6, tmor: 3 } },
  mont: { n: 'Ritiro in montagna (tre settimane)', fx: { forma: 13, intesa: 7, tmor: 3 } },
  est: { n: 'Tournée all\'estero con amichevoli di prestigio', fx: { forma: 9, intesa: 6, tmor: 6, rep: 1 } }
};
const ritLab = k => RIT[k].n;
// le scelte cambiano con la categoria: sono nei dati del messaggio, così restano anche dopo un ricaricamento
EVENTS.push({ k: 'c_rit', from: (c, d) => 'Segreteria — ' + d.club, when: () => false, t: 'La preparazione estiva: dove andiamo in ritiro?',
  b: (c, d) => `Mister, la società deve prenotare il ritiro della prossima stagione. ${d.lv === 'pro' ? 'Possiamo stare fuori anche qualche settimana.' : 'Siamo dilettanti: i ragazzi lavorano, meglio non stare via troppo.'} Più si lavora insieme, più la squadra arriva in forma e unita. Le amichevoli estive le organizzi nella pagina Calendario.`, def: 0,
  o: [0, 1, 2].map(i => [(c, d) => ritLab(d.keys[i]), (c, m) => preRit(m.data.keys[i]), '']) });
EVENTS.push({ k: 'c_gio', from: (c, d) => 'Segreteria — ' + d.club, when: () => false, t: 'Quanti giorni di allenamento a settimana?',
  b: (c, d) => `Per la prossima stagione dobbiamo fissare i giorni di allenamento (campi, staff, ${d.lv === 'pro' ? 'preparatori' : 'orari di lavoro dei ragazzi'}). Più sedute fanno crescere di più ma stancano e aumentano gli infortuni. Le singole sedute le personalizzi poi in Allenamento.`, def: 1,
  o: [0, 1, 2].map(i => [(c, d) => `${d.days[i]} giorni${d.days[i] >= 6 ? ' (con doppie sedute)' : ''}`, (c, m) => { preDays(m.data.days[i]); return `Fissati ${m.data.days[i]} giorni di allenamento a settimana. Le sedute le cambi giorno per giorno in Allenamento.`; }, '']) });
function preRit(k) { const o = RIT[k]; S.coach.pre = Object.assign({ k }, o.fx); return `Prenotato: ${o.n.toLowerCase()}. L'effetto si vede all'inizio della stagione (forma +${o.fx.forma}, intesa +${o.fx.intesa}${o.fx.tmor ? ', morale +' + o.fx.tmor : ''}).`; }
function preSpawn() {
  const co = S.coach, j = co && co.job; if (!j || j.role !== 'capo' || j.team !== 'S' || !co.team) return;
  if ((co.preDone || 0) === S.season) return; co.preDone = S.season;
  const c = club(j.clubId), lv = TIERS[c.tier].pro ? 'pro' : 'ama';
  const keys = lv === 'ama' ? ['sede', 'coll', 'montB'] : c.tier <= 1 ? ['coll', 'mont', 'est'] : ['sede', 'coll', 'mont'];
  const days = lv === 'pro' ? [4, 5, 6] : /Terza|Seconda|Prima/.test(TIERS[c.tier].name) ? [2, 3, 4] : [3, 4, 5];
  spawnEvent(EVENTS.find(e => e.k === 'c_rit'), { club: c.name, lv, keys });
  spawnEvent(EVENTS.find(e => e.k === 'c_gio'), { club: c.name, lv, days });
}
function preDays(n) {
  const t = S.coach.team, cur = Object.values(t.plan.d).flat().filter(Boolean), base = ['fis', 'tec', 'tat', 'tir', 'dif', 'pos', 'rif', 'rec'];
  const md = t.plan.md, dayIdx = { 2: [1, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 3, 4, 5] }[n].filter(x => x !== md);
  const pool = cur.length ? cur.concat(base) : base, d = {}; let i = 0;
  dayIdx.forEach((k, j) => { const two = n >= 5 || j % 2 === 0; d[k] = [pool[i++ % pool.length]].concat(two ? [pool[i++ % pool.length]] : []); if (n >= 6 && j < 3) d[k].push(pool[i++ % pool.length]); });
  t.plan = { md, d }; t.days = n;
}
// all'inizio della stagione il ritiro fa il suo effetto (la rosa nuova riparte da forma e morale di base)
function preApply() {
  const co = S.coach, p = co && co.pre, t = co && co.team; if (!p || !t) return;
  t.forma = clamp(t.forma + (p.forma || 0), 20, 100); t.intesa = clamp(t.intesa + (p.intesa || 0), 10, 100); t.morale = clamp(t.morale + (p.tmor || 0), 10, 100); if (p.rep) co.rep = clamp(co.rep + p.rep, 0, 100);
  addMsg('Preparatore atletico', 'Il ritiro è finito', `${RIT[p.k] ? RIT[p.k].n : 'Il ritiro'}: la squadra arriva all'inizio della stagione con forma ${Math.round(t.forma)}, intesa ${Math.round(t.intesa)} e morale ${Math.round(t.morale)}.`);
  delete co.pre;
}

/* ---------- archivio dei risultati (con i marcatori) ---------- */
function lmArchive(LM) {
  if (!LM || !LM.M) return;
  S.arch = (S.arch || []).filter(a => a.s >= S.season - 1);
  const key = LM.season + ':' + LM.week + (LM.mid ? 'm' : '') + ':' + LM.h + ':' + LM.a + ':' + LM.comp;
  const sc = LM.M.ev.filter(e => e.t === 'gol').map(e => [e.s, lmPName(LM, e.s, e.p, e.k) || '?', lmMinLab(LM.M, e.k)]);
  const xi = s => LM.T[s].map(q => { const o = slotAt(q, 0); return [o.me ? (S.player ? S.player.cognome : 'Tu') : o.n, q.r, q.num]; });
  const rec = { key, s: LM.season, w: LM.mid ? LM.week - 0.5 : LM.week, comp: LM.comp, cup: LM.compId == null, h: LM.h, a: LM.a, gh: LM.M.gh, ga: LM.M.ga, sc, xh: xi(0), xa: xi(1) };
  const i = S.arch.findIndex(a => a.key === key); if (i >= 0) S.arch[i] = rec; else S.arch.push(rec);
}

/* ---------- calendario della squadra: tutte le partite, risultati e marcatori ---------- */
function calClub() {
  const pl = (!S.mode || S.mode === 'player') && S.player && S.player.status !== 'retired' ? myClub() : null;   // V.0.44.0: anche il calciatore
  const cid = S.mode === 'coach' ? (S.coach.job ? S.coach.job.clubId : null) : S.mode === 'exec' ? (S.exec.job ? S.exec.job.clubId : null) : pl ? pl.id : null;
  if (cid == null) return null;
  if (pl) { if (S.player.status === 'youth') return S.youth ? { cid, comp: S.youth, yth: 1 } : null; }
  // dopo il sorteggio di luglio il calendario è quello della stagione che sta per iniziare
  if (S.nextComps && S.nextS === S.season + 1 && (S.mode !== 'coach' || S.coach.job.team === 'S')) { const c = club(cid), nc = c.nat ? S.nextComps.find(x => x.lg === c.lg) : S.nextComps.find(x => x.tier === c.tier && x.girone === c.girone && !x.nat); if (nc) return { cid, comp: nc, next: 1 }; }
  return { cid, comp: S.mode === 'coach' ? jobComp() : compOfClub(cid) };
}
function calRows() {
  const cc = calClub(); if (!cc || !cc.comp) return [];
  const { cid, comp } = cc, ss = cc.next ? S.season + 1 : S.season, out = [], arch = cc.next ? [] : (S.arch || []).filter(a => a.s === S.season && (a.h === cid || a.a === cid));
  comp.weeks.forEach(w => {
    const m = matchOfWeek(comp, cid, w); if (!m) return;
    const a = arch.find(x => x.w === w && !x.cup), hh = m.home ? cid : m.opp, aa = m.home ? m.opp : cid, pp = comp.ppd && comp.ppd[w + '|' + hh + '|' + aa], ri = comp.weeks.indexOf(w), rec = comp.ppx && comp.ppx[ri];   // V.0.35.0: rinvii e recuperi
    out.push({ s: ss, w: Math.ceil(w), day: w % 1 ? 2 : 6, comp: comp.name + (rec ? ' (recupero, mercoledì)' : w % 1 ? ' (turno infrasettimanale)' : ''), h: m.home ? cid : m.opp, a: m.home ? m.opp : cid, played: !cc.next && (w < S.week || (w === S.week && (!flowCur() || flowCur().done))), arc: a, gh: a ? a.gh : null, ga: a ? a.ga : null });
  });
  Object.entries(comp.ppd || {}).forEach(([k, due]) => { const [w, h, a] = k.split('|').map(Number); if (h !== cid && a !== cid) return; const d = weekDate(ss, due); d.setDate(d.getDate() - 4);   // V.0.35.0: le partite rinviate
    out.push({ s: ss, w, day: 6, comp: comp.name + ' · rinviata (campo impraticabile), si recupera mercoledì ' + d.toLocaleDateString('it-IT', { day: 'numeric', month: 'long' }), h, a, played: false }); });
  arch.filter(a => a.cup).forEach(a => out.push({ w: a.w, day: 2, comp: a.comp, h: a.h, a: a.a, played: a.w < S.week || !flowCur() || flowCur().done, arc: a, gh: a.gh, ga: a.ga }));
  // amichevoli organizzate e non ancora giocate
  if (typeof amList === 'function') amList().filter(a => a.cid === cid && !a.done && a.s === S.season).forEach(a => out.push({ w: a.w, day: 3, comp: 'Amichevole', h: a.home ? cid : a.opp, a: a.home ? a.opp : cid, played: false }));
  // turni di coppa ancora da giocare (se sei ancora dentro)
  if (typeof cupOf === 'function' && !cc.next) cupOf(cid).forEach(cp => {
    if (cp.winner != null) return;
    if (cp.lw) { (cp.lw || []).filter(w => w > S.week && !out.some(r => r.w === w && r.comp.startsWith(cp.name))).slice(0, 2).forEach(w => out.push({ w, day: 2, comp: cp.name, tbd: 'avversario dal sorteggio della fase campionato' })); return; }
    const rd = cp.sched && cp.sched[cp.r]; if (!rd) return;
    const inn = (cp.alive || []).includes(cid) || (rd.enter || []).includes(cid);
    if (inn && rd.w[0] > S.week) out.push({ w: rd.w[0], day: 2, comp: cp.name + ' · ' + (rd.name || 'prossimo turno'), tbd: 'sorteggio prima del turno' });
  });
  // V.0.44.0: le soste per le nazionali (si fermano i campionati professionistici)
  { const c = club(cid); if (!cc.yth && c && (c.tier <= 3 || c.nat) && typeof NT_WIN !== 'undefined') NT_WIN.forEach(w => { if (w < 2 || out.some(r => r.w === w && !r.tbd && r.comp && !/infrasettimanale|recupero/.test(r.comp))) return; out.push({ s: ss, w, day: 0, comp: 'Sosta per le nazionali', tbd: 'campionato fermo, partite delle nazionali', sosta: 1 }); }); }
  return out.sort((x, y) => x.w - y.w || x.day - y.day);
}
function calView() {
  const cc = calClub(); if (!cc) return `<div class="card"><h2>Calendario</h2><p class="mute">Senza squadra non c'è calendario.</p></div>`;
  const cid = cc.cid, rows = calRows();
  const dt = r => { const d = weekDate(r.s || S.season, r.w); d.setDate(d.getDate() + r.day); return d.toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' }); };
  const res = r => { if (r.tbd) return `<span class="mute">${esc(r.tbd)}</span>`; if (!r.played || r.gh == null) return '<span class="mute">—</span>';
    const my = r.h === cid ? r.gh : r.ga, ot = r.h === cid ? r.ga : r.gh; return `<b class="${my > ot ? 'ok-t' : my < ot ? 'bad-t' : ''}">${r.gh} - ${r.ga}</b>`; };
  const scorers = r => !r.played || !r.arc ? '' : r.arc.sc.map(([s, n, m]) => `<span class="${(s === 0 ? r.h : r.a) === cid ? '' : 'mute'}">${esc(n)} ${esc(m)}</span>`).join(', ');
  const nm = id => id == null ? '' : `${crest(lmClub(id))} ${esc(lmClub(id).name)}`;
  const body = rows.map(r => `<tr class="${r.w === S.week ? 'me' : ''}"><td class="mute" style="white-space:nowrap">${dt(r)}</td><td>${esc(r.comp)}</td><td>${r.tbd ? '' : nm(r.h) + ' – ' + nm(r.a)}</td><td class="n">${res(r)}</td><td style="font-size:.85rem">${scorers(r)}</td></tr>`).join('');
  return `${typeof amHTML === 'function' && S.mode && S.mode !== 'player' ? amHTML() : ''}<div class="card"><h2>Calendario · ${esc(club(cid).name)} · ${seasonLabel(cc.next ? S.season + 1 : S.season)}</h2>${cc.next ? '<p class="ok-t" style="margin:0">Calendario della prossima stagione, sorteggiato a luglio.</p>' : ''}
    <p class="mute" style="margin-top:0">Le partite vere della stagione: campionato (la domenica), coppe (a metà settimana)${S.mode && S.mode !== 'player' ? ', amichevoli (le organizzi qui sopra)' : ''} e soste per le nazionali. I turni di coppa si conoscono dopo il sorteggio.</p>
    <table class="nosort nostack calt"><tr><th>Data</th><th>Competizione</th><th>Partita</th><th class="n">Risultato</th><th>Marcatori</th></tr>${body || '<tr><td colspan="5" class="mute">Il calendario esce all\'inizio della stagione.</td></tr>'}</table></div>`;
}
// messaggio con il calendario appena pubblicato
function calPublish() {
  const cc = calClub(); if (!cc || !cc.comp || S.calPub === S.season) return;   // già annunciato al sorteggio di luglio
  const rows = calRows().filter(r => !r.tbd).slice(0, 5), cid = cc.cid;
  addMsg('Lega — ' + cc.comp.name, 'È uscito il calendario della stagione', `Il calendario di ${cc.comp.name} è ufficiale. Le prime giornate:\n` +
    rows.map(r => { const d = weekDate(S.season, r.w); d.setDate(d.getDate() + r.day); return `• ${d.toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' })}: ${lmClub(r.h).name} – ${lmClub(r.a).name}`; }).join('\n') + '\n\nTutte le partite, con risultati e marcatori, nella pagina Calendario.', { must: 1 });
}

/* ---------- l'ultima formazione di una squadra (scheda della società) ---------- */
function clubLastXI(cid) {
  let a = (S.arch || []).filter(x => (x.h === cid || x.a === cid) && x.xh).sort((p, q) => (q.s * 60 + q.w) - (p.s * 60 + p.w))[0];
  let list, tit;
  const dbR = typeof dbOn === 'function' && dbOn() && typeof cid === 'number' ? rosterOf(cid) : null;
  if (a && dbR && dbR.length) { const names = new Set(dbR.map(d => d.cognome)), l = a.h === cid ? a.xh : a.xa; if (l.filter(x => names.has(x[0])).length < 7) a = null; }   // partita archiviata prima che la rosa fosse quella vera
  if (a) { list = a.h === cid ? a.xh : a.xa; const o = lmClub(a.h === cid ? a.a : a.h); tit = `Ultima formazione · ${esc(a.comp)} contro ${esc(o.name)} (${a.gh}-${a.ga})`; }
  else {
    const c = club(cid); if (!c) return '';
    if (dbR && dbR.length >= 11) list = dbBestXI(dbR).map((d, i) => [d.cognome, d.ruolo, i + 1]);
    else { const f = lmOppList(cid, { n: 11, mod: c.mod || '4-4-2', gk: true }); list = f.list.map((x, i) => [x.n, x.r, i + 1]); } tit = `Formazione tipo · ${esc(c.mod || '4-4-2')}`;
  }
  const by = r => list.filter(x => x[1] === r).map(x => esc(x[0])).join(', ');
  return `<h3 style="margin-top:14px">${tit}</h3><div class="kv" style="font-size:.9rem">${['P', 'D', 'C', 'A'].map(r => `<span class="mute">${ROLES[r].name}</span><span>${by(r) || '—'}</span>`).join('')}</div>`;
}

// a metà luglio: il sorteggio dei calendari della prossima stagione
function calPublishNext() {
  const cc = calClub(); if (!cc || !cc.comp || !cc.next) return;
  const rows = calRows().filter(r => !r.tbd && !r.sosta), cid = cc.cid, me = club(cid);
  S.calPub = S.season + 1;
  // V.0.45.0: il sorteggio dei calendari come un evento: le giornate che contano si scoprono una alla volta
  const fd = r => { const d = weekDate(r.s, r.w); d.setDate(d.getDate() + r.day); return d.toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' }); };
  const opp = r => r.h === cid ? r.a : r.h, line = r => `${lmClub(r.h).name} – ${lmClub(r.a).name}`;
  const lg = rows.filter(r => !/recupero/.test(r.comp)), n = lg.length, half = Math.ceil(n / 2), L = [];
  if (!n) return;
  L.push(['1ª giornata', lg[0]]);
  const ds = me && me.geo != null ? lg.slice(0, half).map(r => [r, S.clubs[opp(r)]]).filter(z => z[1] && z[1].geo != null).sort((a, b) => cityDist(me, a[1]) - cityDist(me, b[1]))[0] : null;
  if (ds && cityDist(me, ds[1]) * 11 <= 60) { L.push(['Il derby (andata)', ds[0]]); const rt = lg.slice(half).find(r => opp(r) === opp(ds[0])); if (rt) L.push(['Il derby (ritorno)', rt]); }
  const big = lg.slice(0, half).map(r => [r, S.clubs[opp(r)]]).filter(z => z[1]).sort((a, b) => (b[1].str || 0) - (a[1].str || 0)).slice(0, 2);
  big.forEach(([r, c]) => { if (!L.some(x => x[1] === r)) L.push(['Contro ' + c.name + ' (tra le favorite)', r]); });
  const mid = lg.filter(r => /infrasettimanale/.test(r.comp)); if (mid.length) L.push([`Turno infrasettimanale${mid.length > 1 ? ' (' + mid.length + ' in stagione)' : ''}`, mid[0]]);
  L.push(['Giro di boa: 1ª di ritorno', lg[half] || lg[n - 1]]);
  L.push(['Ultima giornata', lg[n - 1]]);
  const items = L.filter((x, i, a) => x[1] && a.findIndex(y => y[1] === x[1] && y[0] === x[0]) === i).map(([t, r]) => [t, fd(r), line(r), r.h === cid ? 'casa' : 'trasferta']);
  const full = `Sorteggiati i calendari di ${cc.comp.name} ${seasonLabel(S.season + 1)}.\n\n` + items.map(x => `${x[0]}: ${x[2]} (${x[1]}, ${x[3]})`).join('\n') + `\n\nLe prime giornate:\n` + lg.slice(0, 5).map(r => `• ${fd(r)}: ${line(r)}`).join('\n') + '\n\nTutto il calendario nella pagina Calendario.';
  const m = addMsg('Lega — ' + cc.comp.name, 'Sorteggio dei calendari: ' + cc.comp.name + ' ' + seasonLabel(S.season + 1), `Oggi in diretta il sorteggio dei calendari di ${cc.comp.name} ${seasonLabel(S.season + 1)}.\n\nGuardalo dal vivo, giornata per giornata, oppure scopri subito il calendario della tua squadra.`, { must: 1, type: 'caldraw' });
  if (m) { m.dfull = full; m.cdl = items; }
}
// l'animazione: le giornate che contano escono una alla volta
function calDrawShow(m) {
  const it = m.cdl || [], box = document.createElement('div'); box.className = 'modal';
  box.innerHTML = `<div class="card" style="max-width:600px"><h3>📅 ${esc(m.title.replace(/^Sorteggio dei calendari: /, ''))}</h3><p class="mute" style="margin-top:0">Il sorteggio dei calendari, in diretta.</p><div id="cdOut" style="min-height:120px"></div><div class="row" style="gap:8px;margin-top:10px"><button id="cdSkip">Salta</button><button id="cdClose" class="pri">Chiudi</button></div></div>`;
  document.body.appendChild(box);
  const out = box.querySelector('#cdOut'); let i = 0, t = null, fast = false;
  const step = () => { if (i >= it.length) return; const x = it[i++], d = document.createElement('div'); d.className = 'cd-row';
    d.innerHTML = `<span class="mute">${esc(x[0])}</span><b>${esc(x[2])}</b><span class="mute">${esc(x[1])} · ${esc(x[3])}</span>`; out.appendChild(d); t = setTimeout(step, fast ? 60 : 1300); };
  t = setTimeout(step, 600);
  box.querySelector('#cdSkip').onclick = () => { fast = true; clearTimeout(t); step(); };
  box.querySelector('#cdClose').onclick = () => { clearTimeout(t); box.remove(); };
}
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-cdraw]'); if (!b) return; const m = S.msgs.find(z => z.id === +b.dataset.cdraw); if (!m) return;
  if (m.dfull) { m.body = m.dfull; delete m.dfull; saveLocal(); } if (!b.dataset.now) calDrawShow(m); render(); });

/* ---------- V.0.25.2: la partita in Posta (tutte le modalità)
   Il giorno della partita arriva il messaggio con le formazioni, le panchine e l'arbitro: da lì scegli se guardarla o andare al risultato.
   Se sei fuori (infortunato, squalificato, scelta del mister) scegli anche come viverla. Dopo, un secondo messaggio con il tabellino:
   risultato, marcatori e come sono nati i gol, assist, cartellini, cambi, pagelle, statistiche e arbitro. ---------- */
const MT_OUT = { trib: ['In tribuna con i compagni', { sp: 2, fid: 1 }, 'Eri in tribuna: a fine partita sei sceso negli spogliatoi. I compagni l\'hanno apprezzato.'],
  tv: ['La guardo in TV / in streaming', {}, 'L\'hai vista da casa, con il fiato sospeso.'],
  casa: ['Resto a casa (recupero, riposo)', { sp: -1, cond: 2 }, 'Hai pensato a recuperare: qualche compagno ha notato la tua assenza.'] };
const mtStrip = h => String(h || '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
function mtTeams(LM) { return [lmClub(LM.h, LM).name, lmClub(LM.a, LM).name]; }
function mtPreText(LM) {
  const nm = mtTeams(LM), ord = { P: 0, D: 1, C: 2, A: 3 };
  const side = s => { const l = LM.T[s].slice().sort((a, b) => ord[a.r] - ord[b.r]), bn = (LM.bn && LM.bn[s]) || [];
    const cap = typeof lmCaps === 'function' ? lmCaps(LM, s) : {}, tag = q => String(q.id) === String(cap.c) ? ' (C)' : String(q.id) === String(cap.v) ? ' (VC)' : '';
    return `${nm[s]} — ${lmHowPlays(LM, s)}\n${l.map(q => `${q.num}. ${q.me ? (S.player ? S.player.cognome : 'tu') + ' (tu)' : q.n}${tag(q)} · ${LM_RN[q.r] || q.r}`).join('\n')}` + (bn.length ? `\nPanchina: ${bn.map(x => x.n + (x.num ? ' (' + x.num + ')' : '')).join(', ')}` : ''); };
  const r = LM.rec, xiMe = [0, 1].some(s => (LM.T[s] || []).some(q => q.me)), me = LM.mode === 'player' && r ? (xiMe ? 'Sei tra i titolari.' : r.played ? (r.starter ? 'Sei tra i titolari.' : 'Parti dalla panchina.') : r.why === 'in panchina' ? 'Parti dalla panchina.' : `Non giochi: ${r.why || 'non convocato'}.`) : '';
  const wl = typeof wxLine === 'function' ? wxLine(lmClub(LM.h, LM)) : '';
  return `${LM.comp}${LM.mid ? ' · mercoledì, turno infrasettimanale' : ''}\n${nm[0]} – ${nm[1]}${wl ? '\n' + wl : ''}\n\n${side(0)}\n\n${side(1)}\n\n${mtStrip(typeof refLine === 'function' ? refLine(LM) : '')}` + (me ? `\n\n${me}` : '');
}
function mtPostText(LM) {
  const nm = mtTeams(LM), F = lmFinal(LM), st = lmStats(LM, LM.M.len), ml = k => lmMinLab(LM.M, k), T = LM.M.tl ? lmTempi(LM.M, null) : null;
  const res = T ? `${T.pts[0]}-${T.pts[1]} (risultato per tempi: ${T.tg.map((g, i) => (i + 1) + '° ' + g[0] + '-' + g[1]).join(', ')}; gol ${st[0].g}-${st[1].g})` : `${st[0].g}-${st[1].g}`;
  const goals = LM.M.ev.filter(e => e.t === 'gol').map(e => `⚽ ${ml(e.k)} ${mtStrip(lmPName(LM, e.s, e.p, e.k))} (${nm[e.s]})${e.as != null ? ', assist ' + mtStrip(lmPName(LM, e.s, e.as, e.k)) : ''} — ${mtStrip(lmGoalTxt(LM, e))}`);
  const cards = LM.M.ev.filter(e => e.t === 'fallo' && e.c).map(e => `${e.c === 'r' ? '🟥' : '🟨'} ${ml(e.k)} ${mtStrip(lmPName(LM, e.s, e.p, e.k))} (${nm[e.s]})`);
  const subs = LM.subs.slice().sort((a, b) => a.k - b.k).map(x => `🔁 ${ml(x.k)} ${nm[x.s]}: ↑ ${x.inMe ? (S.player ? S.player.cognome : 'tu') : x.inN} ↓ ${x.outMe ? (S.player ? S.player.cognome : 'tu') : x.out || ''}`);
  const all = F.flat(2), best = all.filter(p => !p.sv).sort((a, b) => b.v - a.v || b.g.length - a.g.length)[0];
  const pag = s => `${nm[s]}: ${F[s].flat().map(p => `${p.n}${p.me ? ' (tu)' : ''} ${p.sv ? 's.v.' : p.v.toFixed(1)}`).join(', ')}`;
  const poss = Math.round((LM.M.poss || 0.5) * 100);
  return `${LM.comp}\n${nm[0]} – ${nm[1]} ${res}\n\n` + (goals.length ? goals.join('\n') : 'Nessun gol.') + (cards.length ? '\n' + cards.join('\n') : '') + (subs.length ? '\n\n' + subs.join('\n') : '') +
    `\n\nPagelle\n${pag(0)}\n${pag(1)}` + (best ? `\nMigliore in campo: ⭐ ${best.n} (${nm[best.s]}, ${best.v.toFixed(1)})` : '') +
    `\n\nPossesso ${poss}%-${100 - poss}% · tiri ${st[0].tiri}-${st[1].tiri} (in porta ${st[0].porta}-${st[1].porta}) · angoli ${st[0].ang}-${st[1].ang} · falli ${st[0].falli}-${st[1].falli}\n${mtStrip(typeof refLine === 'function' ? refLine(LM) : '')}`;
}
function mtKey(LM) { return LM.season + ':' + LM.week + ':' + LM.h + ':' + LM.a + ':' + (LM.mid ? 1 : 0); }
// il messaggio della vigilia (uno per partita della settimana)
function mtPreMsgs() {
  const f = S.flow; if (!f) return; const nx = flowNext(f);
  (S.weekMatches || []).forEach((LM, i) => {
    if (LM.week !== S.week || LM.season !== S.season) return;
    const k = mtKey(LM); if (nx && k !== nx.k) return;   // V.0.44.0: l'annuncio arriva solo per la prossima partita
    if (S.msgs.some(m => m.type === 'matchpre' && m.lmk === k)) return;
    const inXI = [0, 1].some(s => (LM.T[s] || []).some(q => q.me)), onB = [0, 1].some(s => ((LM.bn && LM.bn[s]) || []).some(q => q.me));   // V.0.34.0: se sei in formazione o in panchina non sei «fuori»
    const out = LM.mode === 'player' && LM.rec && !LM.rec.played && !inXI && !onB && /infortun|squalific|scelta del mister|non convocato/.test(LM.rec.why || '');
    const nm = mtTeams(LM), m = addMsg('Partita', `Si gioca: ${nm[0]} – ${nm[1]}`, mtPreText(LM), { type: 'matchpre', lmk: k, li: i, state: out ? 'open' : undefined, outWhy: out ? LM.rec.why : null, day: nx ? nx.d : f.md });
    if (m) m.must = 0;
  });
}
// il tabellino (dopo la partita, vista o saltata)
function mtPostMsgs(only) {
  (S.weekMatches || []).filter(x => x.week === S.week && x.season === S.season).forEach(LM => {
    const k = mtKey(LM); if (only && k !== only) return; if (LM.tabDone || S.msgs.some(m => m.type === 'matchpost' && m.lmk === k)) return; LM.tabDone = 1;
    const st = lmStats(LM, LM.M.len), nm = mtTeams(LM), T = LM.M.tl ? lmTempi(LM.M, null).pts : [st[0].g, st[1].g];
    const fi = S.flow && S.flow.ms ? S.flow.ms.indexOf(k) : -1, m = addMsg('Partita', `Tabellino: ${nm[0]} ${T[0]}-${T[1]} ${nm[1]}`, mtPostText(LM), { type: 'matchpost', lmk: k, day: fi >= 0 ? S.flow.msd[fi] : S.flow ? S.flow.md : 6 });
    if (m) { m.read = false; if (S.flow && S.flow.news) S.flow.news.push(m.id); }
  });
}
function mtBox(m) {
  if (m.type === 'matchpre') {
    const f = flowCur(), live = f && f.match && !f.done && S.msgs.indexOf(m) >= 0 && m.season === S.season && !(f.mdone || []).includes(m.lmk);
    const tab = S.msgs.find(z => z.type === 'matchpost' && z.lmk === m.lmk);
    const out = m.outWhy ? `<div class="card" style="margin-top:12px;background:var(--panel2)"><b>${esc(m.outWhy[0].toUpperCase() + m.outWhy.slice(1))}: come vivi la partita?</b>
      ${m.state === 'open' ? `<div style="display:flex;flex-direction:column;gap:8px;margin-top:8px">${Object.entries(MT_OUT).map(([k, o]) => `<button data-mtr="${m.id}" data-k="${k}" style="text-align:left">${o[0]}</button>`).join('')}</div>` : `<p class="mute" style="margin:6px 0 0">${esc(m.res || '')}</p>`}</div>` : '';
    return out + (live ? `<div class="row" style="gap:10px;margin-top:14px;flex-wrap:wrap"><button class="pri lm-btn" data-mgo="${m.li}">▶ Guarda la partita</button><button class="lm-btn" data-mres="${m.li}">⏭ Vai al risultato</button></div>`
      : tab ? `<div class="row" style="margin-top:14px"><button class="lm-btn" data-msg="${tab.id}">📋 Il tabellino</button></div>` : '');
  }
  if (m.type === 'matchpost') return `<div class="row" style="margin-top:14px"><button class="lm-btn" data-mview="1">📺 Rivedi la partita in 2D</button></div>`;
  return '';
}
function mtBind() {
  document.querySelectorAll('[data-mtr]').forEach(b => b.onclick = () => { const m = S.msgs.find(z => z.id === +b.dataset.mtr), o = MT_OUT[b.dataset.k]; if (!m || m.state !== 'open') return;
    m.state = 'done'; const eff = typeof evFx === 'function' ? evFx(o[1]) : []; m.res = o[2] + (eff.length ? ' (' + eff.join(', ') + ')' : ''); saveLocal(); render(); });
  document.querySelectorAll('[data-mgo]').forEach(b => b.onclick = () => { const m = S.msgs.find(z => z.type === 'matchpre' && z.state === 'open'); if (m) { toast('Prima scegli come vivi la partita'); return; }
    const pm0 = S.msgs.find(z => z.type === 'matchpre' && z.li === +b.dataset.mgo && z.week === S.week); lmSelect(+b.dataset.mgo); S.flow.day = pm0 && S.flow.ms ? S.flow.msd[Math.max(0, S.flow.ms.indexOf(pm0.lmk))] : S.flow.md; VIEW = 'partita'; LMV.t = 0; LMV.play = false; LMV.seenKey = ''; LMV.ht = 0; if (S.lastMatch) S.lastMatch.seen = 0; render(); });
  document.querySelectorAll('[data-mres]').forEach(b => b.onclick = () => { const m = S.msgs.find(z => z.type === 'matchpre' && z.state === 'open'); if (m) { toast('Prima scegli come vivi la partita'); return; }
    const LM = (S.weekMatches || [])[+b.dataset.mres]; if (!LM) return; LM.seen = LM.M.len * 60; const k = mtKey(LM);   // V.0.44.0: solo questa partita
    if (S.lastMatch === LM) LMV.t = LM.M.len * 60;
    flowMatchDone(k); const t = S.msgs.find(z => z.type === 'matchpost' && z.lmk === k); if (t) { SEL.msg = t.id; t.read = true; } VIEW = 'posta'; saveLocal(); render(); });
  document.querySelectorAll('[data-msg]').forEach(b => b.onclick = () => { SEL.msg = +b.dataset.msg; render(); });
  document.querySelectorAll('[data-mview]').forEach(b => b.onclick = () => { VIEW = 'partita'; render(); });
}
