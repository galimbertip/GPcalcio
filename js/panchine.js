/* GPverse · Novanta — il mercato di allenatori e dirigenti, e il prestito chiesto dal calciatore (V.0.91.0)
   Panchine e scrivanie: un'altra società nota il tuo lavoro e ti cerca anche a stagione in corso. Chiede alla tua
   società il permesso di parlarti: se te lo danno trattano l'indennizzo, se no puoi solo dimetterti. Oppure ti propone un
   preaccordo per la prossima stagione (che può uscire sui giornali). Tu puoi ascoltare, restare o usare l'offerta per
   strappare un rinnovo con aumento. Da presidente, DS o direttore tecnico succede anche al contrario: un club ti chiede
   il tuo allenatore.
   Da calciatore: quando la tua società accetta un'offerta per te, puoi chiedere che sia un prestito invece della
   cessione, per avere la porta aperta per tornare. */

const PN_CAR = c => c ? c.name : 'la società';
function pnWeekOk() { const w = S.week; return w >= 6 && w <= 33; }
function pnLink(cid) { return typeof club === 'function' && club(cid) ? club(cid).name : ''; }

/* ---------- allenatore ---------- */
function pnCoachPick() {
  const co = S.coach, j = co && co.job; if (!j) return null;
  const cur = prestige(j.clubId, j.team, j.role);
  const l = S.clubs.filter(c => c.id !== j.clubId && c.parent == null && lgLive(c) && !c.nat &&
    prestige(c.id, 'S', 'capo') > cur + 3 && prestige(c.id, 'S', 'capo') <= (co.rep || 0) + 16 && qualified(c.id, 'S', 'capo'));
  return l.length ? pick(l) : null;
}
function pnCoachWeek() {
  const co = S.coach, j = co && co.job; if (!j || j.interim || (typeof vitaOpen === 'function' && vitaOpen())) return;
  const conf = co.board ? co.board.conf : 50; if (conf < 58) return;
  const P = co.pn || (co.pn = {}); if (P.at && nowAbs() - P.at < 30) return;
  const est = S.week >= 22 && S.week <= 33;
  if (!pnWeekOk() || R() > 0.006 + (co.rep || 0) / 5000 + (conf - 58) / 6000) return;
  const c = pnCoachPick(); if (!c) return; P.at = nowAbs();
  const sal = Math.round(coachSalary(c.id, 'S', 'capo') * rnd(1.05, 1.25) / 100) * 100, ind = Math.round(Math.max(j.salary || 0, 5000) * Math.max(0.5, j.years - 0.5) * 0.6 / 1000) * 1000;
  spawnEvent(EVENTS.find(e => e.k === 'pn_co'), { cid: c.id, my: j.clubId, sal, ind, est: est && R() < 0.6 ? 1 : 0, years: rint(2, 3) });
}
function pnRenewOffer(kind, cid, role, team, sal, years, body) {
  if (kind === 'coach') addMsg('Società — ' + club(cid).name, 'Rinnovo con aumento', body + `\n\nContratto: ${years} ${years > 1 ? 'stagioni' : 'stagione'} a ${eur(sal)} l'anno.`, { type: 'joboffer', state: 'open', offer: { clubId: cid, team, role, years, salary: sal }, exp: Math.min(52, S.week + 3) });
  else addMsg('Presidente — ' + club(cid).name, 'Rinnovo con aumento', body + `\n\nContratto: ${years} ${years > 1 ? 'stagioni' : 'stagione'} a ${eur(sal)} l'anno.`, { type: 'execjob', state: 'open', offer: { clubId: cid, role, years, salary: sal }, exp: Math.min(52, S.week + 3) });
}
// la risposta della tua società quando un club chiede il permesso di parlarti
function pnPermit(conf, est) { return est ? 1 : R() < (conf >= 75 ? 0.45 : 0.7); }
function pnOpts(kind) {
  const H = () => kind === 'coach' ? S.coach : S.exec, J = () => H().job, B = () => H().board;
  const offer = (m, dim) => {
    const d = m.data, c = club(d.cid);
    if (kind === 'coach') addMsg('Società — ' + c.name, `Offerta: primo allenatore · ${c.name}`, (d.est ? `Preaccordo per la prossima stagione: dal 1° luglio la squadra è tua.` : dim ? `Ti vogliamo subito. La tua società non ti libera: per venire devi dimetterti.` : `Ti vogliamo subito: con la tua società ci siamo accordati per un indennizzo di ${eur(d.ind)}, lo paghiamo noi.`) + `\n\nContratto: ${d.years} stagioni a ${eur(d.sal)} l'anno.`,
      { type: 'joboffer', state: 'open', offer: { clubId: d.cid, team: 'S', role: 'capo', years: d.years, salary: d.sal, pnEst: d.est || 0, pnDim: dim ? d.my : null }, exp: Math.min(52, S.week + 3) });
    else addMsg('Presidente — ' + c.name, `Offerta: ${EROLE[d.role].toLowerCase()} · ${c.name}`, (d.est ? 'Preaccordo per la prossima stagione: cominci il 1° luglio.' : dim ? 'Ti vogliamo subito. La tua società non ti libera: per venire devi dimetterti.' : `Ti vogliamo subito: con la tua società ci siamo accordati per un indennizzo di ${eur(d.ind)}, lo paghiamo noi.`) + `\n\nContratto: ${d.years} stagioni a ${eur(d.sal)} l'anno.`,
      { type: 'execjob', state: 'open', offer: { clubId: d.cid, role: d.role, years: d.years, salary: d.sal, pnEst: d.est || 0, pnDim: dim ? d.my : null }, exp: Math.min(52, S.week + 3) });
  };
  return [
    ['Ascolto la proposta', (c, m) => { const d = m.data, b = B(), conf = b ? b.conf : 50;
      if (d.est) { offer(m, false); if (R() < 0.3) { if (b) b.conf = clamp(b.conf - 10, 0, 100); if (typeof socAdd === 'function') socAdd('stampa', 'Rassegna stampa', `Indiscrezione: ${S.player.cognome} ha già parlato con ${club(d.cid).name} per la prossima stagione. In società non l'hanno presa bene.`); return { _r: 'L\'offerta è in Posta. Ma la notizia è uscita sui giornali, e in società sono freddi.' }; } return { _r: 'Il preaccordo è in Posta: decidi tu.' }; }
      if (pnPermit(conf, 0)) { offer(m, false); return { _r: `La tua società dà il permesso: ${club(d.cid).name} pagherà l'indennizzo. L'offerta è in Posta.` }; }
      offer(m, true); if (b) b.conf = clamp(b.conf - 4, 0, 100); return { _r: 'La tua società dice no: «Ha un contratto con noi.» L\'offerta resta, ma per accettarla devi dimetterti.' }; }],
    ['Resto: qui ho un progetto', (c, m) => { const b = B(), j = J(); if (b) b.conf = clamp(b.conf + 8, 0, 100); H().rep = clamp((H().rep || 0) + 0.5, 0, 100);
      if (j && R() < 0.45) { pnRenewOffer(kind, j.clubId, j.role, j.team, Math.round((j.salary || 0) * 1.15 / 100) * 100, (j.years || 1) + 1, 'Abbiamo saputo che hai detto di no a un\'offerta per restare con noi. Grazie: vogliamo premiarti.'); return { _r: 'La società l\'ha saputo e ti ringrazia: c\'è una proposta di rinnovo in Posta.' }; }
      return { _r: 'Lo dici al presidente: apprezza, e te lo ricorderà.' }; }],
    ['Lo faccio sapere alla società: voglio un aumento', (c, m) => { const b = B(), j = J(), conf = b ? b.conf : 50;
      if (j && conf >= 60 && R() < 0.6) { pnRenewOffer(kind, j.clubId, j.role, j.team, Math.round(Math.max(j.salary || 0, m.data.sal * 0.9) / 100) * 100, (j.years || 1) + 1, `Abbiamo saputo dell'interesse di ${club(m.data.cid).name}. Non vogliamo perderti.`); return { _r: 'Mossa riuscita: la società rilancia con un rinnovo e un aumento (in Posta).' }; }
      if (b) b.conf = clamp(b.conf - 6, 0, 100); return { _r: 'Il presidente non gradisce i ricatti: «Se vuoi andare, vai.» Il clima si raffredda.' }; }]
  ];
}
if (typeof EVENTS !== 'undefined') EVENTS.push(
  { k: 'pn_co', from: 'Il tuo procuratore', when: () => false, t: (c, d) => `${club(d.cid).name} ti vuole`, def: 1,
    b: (c, d) => d.est ? `${club(d.cid).name} (${lgName(club(d.cid))}) ha notato il tuo lavoro: per la prossima stagione vorrebbe te in panchina. Offrono ${d.years} stagioni a ${eur(d.sal)} l'anno. Sarebbe un preaccordo: finisci la stagione dove sei.`
      : `${club(d.cid).name} (${lgName(club(d.cid))}) ha chiesto alla tua società il permesso di parlarti: ti vorrebbe subito in panchina, ${d.years} stagioni a ${eur(d.sal)} l'anno. Per liberarti dovrebbe pagare un indennizzo (si parla di ${eur(d.ind)}).`,
    o: pnOpts('coach') },
  { k: 'pn_ex', from: 'Il tuo procuratore', when: () => false, t: (c, d) => `${club(d.cid).name} ti vuole`, def: 1,
    b: (c, d) => d.est ? `${club(d.cid).name} (${lgName(club(d.cid))}) ti vorrebbe come ${EROLE[d.role].toLowerCase()} dalla prossima stagione: ${d.years} stagioni a ${eur(d.sal)} l'anno. Sarebbe un preaccordo.`
      : `${club(d.cid).name} (${lgName(club(d.cid))}) ha chiesto alla tua società il permesso di parlarti: ti vorrebbe subito come ${EROLE[d.role].toLowerCase()}, ${d.years} stagioni a ${eur(d.sal)} l'anno, con un indennizzo di ${eur(d.ind)}.`,
    o: pnOpts('exec') },
  { k: 'pn_mycoach', from: 'Segreteria', when: () => false, t: (c, d) => `${club(d.cid).name} vuole il nostro allenatore`, def: 1,
    b: (c, d) => `${club(d.cid).name} (${lgName(club(d.cid))}) chiede il permesso di parlare con ${d.n}, il nostro allenatore: lo vorrebbero ${d.est ? 'dalla prossima stagione' : 'subito'}. Offrono un indennizzo di ${eur(d.ind)}. Il mister, si capisce, è lusingato.`,
    o: [['Lo lascio andare e incasso l\'indennizzo', (c, m) => { const r = pnSwapCoach(m.data); return { _r: r }; }],
        ['No: ha un contratto con noi', (c, m) => { const e = S.exec, k = e.cl && e.cl.coach; if (k && R() < 0.5) { k.q = clamp(k.q - 0.6, 1, 20); return { _r: `${m.data.n} resta, ma è deluso: si vede in allenamento.` }; } return { _r: `${m.data.n}: «Va bene, qui sto bene. Finiamo il lavoro.»` }; }],
        ['Gli rinnovo il contratto con un aumento', (c, m) => { const e = S.exec, k = e.cl && e.cl.coach; if (!k) return { _r: '' }; const old = k.sal; k.sal = Math.round(k.sal * 1.3 / 100) * 100; if (e.cl.budget) e.cl.budget.tr -= Math.round((k.sal - old) * 0.5); return { _r: `${m.data.n} firma: ingaggio da ${eur(old)} a ${eur(k.sal)}. Resta con noi, contento.` }; }]] }
);
// a stagione in corso: un preaccordo firmato si realizza a luglio
function pnPreWeek(kind) {
  const H = kind === 'coach' ? S.coach : S.exec; if (!H || !H.pnPre || S.week !== END_WEEK + 1) return;
  const o = H.pnPre; delete H.pnPre;
  const m = { id: -1, state: 'open', offer: o, type: kind === 'coach' ? 'joboffer' : 'execjob' };
  addMsg(kind === 'coach' ? 'Società — ' + club(o.clubId).name : 'Presidente — ' + club(o.clubId).name, 'Il preaccordo diventa realtà', `Comincia la nuova stagione: da oggi lavori per ${club(o.clubId).name}, come d'accordo.`);
  if (kind === 'coach') coachAcceptOffer(m); else execAcceptJob(m);
}
if (typeof coachAcceptOffer === 'function') { const _ca = coachAcceptOffer; coachAcceptOffer = function (m) {
  const o = m.offer;
  if (o && o.pnEst && m.id !== -1) { m.state = 'accepted'; S.coach.pnPre = Object.assign({}, o, { pnEst: 0 }); return addMsg('Società — ' + club(o.clubId).name, 'Preaccordo firmato', `Dal 1° luglio sarai l'allenatore di ${club(o.clubId).name}. Fino ad allora, testa alla tua squadra.`); }
  const dim = o && o.pnDim != null ? o.pnDim : null;
  const r = _ca.apply(this, arguments);
  if (dim != null && m.state === 'accepted') { S.coach.rep = clamp((S.coach.rep || 0) - 3, 0, 100); if (typeof socAdd === 'function') socAdd('curva', 'Curva ' + club(dim).name, `Se n'è andato a stagione in corso, dimettendosi. Ricordatevelo.`); addMsg('Segreteria — ' + club(dim).name, 'Dimissioni', `Hai rassegnato le dimissioni per andare a ${club(o.clubId).name}. In società non la dimenticheranno.`); }
  return r; }; }
if (typeof execAcceptJob === 'function') { const _ea = execAcceptJob; execAcceptJob = function (m) {
  const o = m.offer;
  if (o && o.pnEst && m.id !== -1) { m.state = 'accepted'; S.exec.pnPre = Object.assign({}, o, { pnEst: 0 }); return addMsg('Presidente — ' + club(o.clubId).name, 'Preaccordo firmato', `Dal 1° luglio sarai il ${EROLE[o.role].toLowerCase()} di ${club(o.clubId).name}.`); }
  const dim = o && o.pnDim != null ? o.pnDim : null;
  const r = _ea.apply(this, arguments);
  if (dim != null && m.state === 'accepted') { S.exec.rep = clamp((S.exec.rep || 0) - 3, 0, 100); addMsg('Segreteria — ' + club(dim).name, 'Dimissioni', `Hai rassegnato le dimissioni per andare a ${club(o.clubId).name}. In società non la dimenticheranno.`); }
  return r; }; }

/* ---------- dirigente ---------- */
function pnExecWeek() {
  const e = S.exec, j = e && e.job; if (!j || S.agency || (typeof vitaOpen === 'function' && vitaOpen())) return;
  pnPreWeek('exec');
  if (j.role !== 'pres') {
    const conf = e.board ? e.board.conf : 50, P = e.pn || (e.pn = {});
    if (conf >= 58 && pnWeekOk() && !(P.at && nowAbs() - P.at < 30) && R() < 0.006 + (e.rep || 0) / 5000 + (conf - 58) / 6000) {
      const cur = execPrestige(j.clubId, j.role), l = S.clubs.filter(c => c.id !== j.clubId && c.parent == null && !c.nat && lgLive(c) && execPrestige(c.id, j.role) > cur + 3 && execPrestige(c.id, j.role) <= (e.rep || 0) + 16 && execReq(c.id, j.role).ok);
      if (l.length) { const c = pick(l); P.at = nowAbs(); const sal = Math.round(execSalary(c.id, j.role) * rnd(1.05, 1.25) / 100) * 100;
        spawnEvent(EVENTS.find(z => z.k === 'pn_ex'), { cid: c.id, my: j.clubId, role: j.role, sal, ind: Math.round(Math.max(j.salary || 0, 5000) * Math.max(0.5, j.years - 0.5) * 0.6 / 1000) * 1000, est: S.week >= 22 && R() < 0.6 ? 1 : 0, years: rint(2, 3) }); return; }
    }
  }
  // il tuo allenatore fa gola
  if (['pres', 'ds', 'dt'].includes(j.role) && e.cl && e.cl.coach && e.cl.coach.nome) {
    const k = e.cl.coach, conf = e.board ? e.board.conf : 50, P = e.pnc || (e.pnc = {}), w = S.week;
    if ((pnWeekOk() || (w >= 36 && w <= 44)) && conf >= 60 && !(P.at && nowAbs() - P.at < 40) && R() < 0.007 + (k.q || 10) / 3000) {
      const me = club(j.clubId), l = S.clubs.filter(c => c.id !== me.id && c.parent == null && !c.nat && lgLive(c) && c.tier < me.tier + (k.q >= 14 ? 1 : 0) && c.tier >= me.tier - 2);
      if (l.length) { const c = pick(l); P.at = nowAbs(); spawnEvent(EVENTS.find(z => z.k === 'pn_mycoach'), { cid: c.id, n: k.nome, ind: Math.round((k.sal || 5000) * rnd(0.6, 1.2) / 1000) * 1000, est: w >= 36 ? 1 : 0 }); }
    }
  }
}
function pnSwapCoach(d) {
  const e = S.exec, j = e.job; if (!j || !e.cl) return '';
  if (e.cl.budget) e.cl.budget.tr += d.ind; else if (typeof presBook === 'function' && typeof P_ === 'function' && P_()) presBook('ind', d.ind);
  const c = club(j.clubId), nc = typeof coachCandidates === 'function' ? coachCandidates()[0] : null; if (!nc) return '';
  if (typeof DB !== 'undefined' && DB && typeof coachOfClub === 'function') {
    const old = coachOfClub(j.clubId, 'S'); if (old && typeof releaseCoach === 'function') releaseCoach(old);
    if (typeof dbNewCoach === 'function') { const z = dbNewCoach({ level: nc.q, name: nc.nome, cl: j.clubId, job: 'S' }); c.coach = z.name; c.style = z.style; c.mod = z.mod; nc.dbid = z.id; }
  }
  e.cl.coach = nc; e.cl.cands = null;
  addMsg('Segreteria — ' + c.name, 'Cambio in panchina', `${d.n} va a ${club(d.cid).name}: incassiamo ${eur(d.ind)} di indennizzo. Il nuovo allenatore è ${nc.nome}. (Se non ti convince, puoi cambiarlo dalla pagina dell'allenatore.)`);
  return `${d.n} va via, arrivano ${eur(d.ind)}. In panchina c'è ${nc.nome}.`;
}
if (typeof PR_VOCI !== 'undefined') PR_VOCI.ind = 'Indennizzi per allenatori ceduti';
if (typeof coachEvents === 'function') { const _ce = coachEvents; coachEvents = function () { const r = _ce.apply(this, arguments); try { if (S.mode === 'coach') { pnPreWeek('coach'); pnCoachWeek(); } } catch (x) { console.error(x); } return r; }; }
if (typeof execWeekly === 'function') { const _ew = execWeekly; execWeekly = function () { const r = _ew.apply(this, arguments); try { if (S.mode === 'exec') pnExecWeek(); } catch (x) { console.error(x); } return r; }; }

/* ---------- calciatore: «mandatemi in prestito» ---------- */
function plLoanAsk(mid) {
  const m = S.msgs.find(z => z.id === mid); if (!m || m.state !== 'open' || m.type !== 'offer') return '';
  const o = m.offer; if (!o.fee || o.loan || o.pz || o.renew) return 'Si può chiedere solo quando le società hanno trovato l\'accordo per il cartellino';
  if (o.lreq) return 'L\'hai già chiesto';
  o.lreq = 1; m.state = 'neg';
  const L = MK().plr || (MK().plr = []); L.push({ mid, due: mkNow() + 1, m: { from: m.f0 || m.from, title: m.title, offer: Object.assign({}, o) } });
  return 'Il tuo procuratore lo propone alle due società: risposta la settimana prossima';
}
function plLoanWeek() {
  const L = MK().plr; if (!L || !L.length) return;
  MK().plr = L.filter(q => {
    if (q.due > mkNow()) return true;
    const m = S.msgs.find(z => z.id === q.mid) || (q.m && Object.assign({ state: 'neg' }, q.m)); if (!m || m.state !== 'neg') return false;
    const o = m.offer, x = club(o.clubId), own = myClub(), age = ageNow(), rk = typeof pRank === 'function' ? pRank() : 'rot';
    m.state = 'answ';
    if (!own || !x) return false;
    if (S.player.loan) { pNegShut(m, x, `nel frattempo sei già andato in prestito: ${x.name} si ferma qui.`); return false; }
    const back = () => addMsg(m.from, 'Prestito: no, solo il cartellino', `${x.name} non vuole un prestito: «Lo vogliamo nostro.» L'offerta di prima resta valida: ${o.years} ${o.years > 1 ? 'anni' : 'anno'} a ${eur(o.salary)} a stagione.`, { type: 'offer', state: 'open', offer: Object.assign({}, o, { lreq: 1, re: 1 }), exp: S.week + 2 });
    // chi compra: un giovane o uno che deve ancora dimostrare lo prende volentieri in prestito; un titolare forte lo vuole suo
    const yes = R() < (age <= 23 ? 0.75 : age <= 27 ? 0.55 : 0.35) * (o.clau ? 0.4 : 1);
    if (!yes) { back(); return false; }
    // chi vende: rinuncia ai soldi subito, quindi vuole il riscatto (a volte l'obbligo)
    const f = R() < 0.6 ? 'dr' : R() < 0.5 ? 'obc' : 'pre', t = { f, fee: Math.round(o.fee * rnd(0.08, 0.15) / 500) * 500, ws: 100, d: 1 };
    if (f !== 'pre') { t.risc = Math.round(o.fee * rnd(1.0, 1.1) / 500) * 500; t.nc = { years: o.years, salary: o.salary }; }
    if (f === 'obc') t.c = lnCondGen(S.player.ruolo, x.id);
    if (f === 'pre' && rk === 'tit') { back(); return false; }
    addMsg(m.from, 'Prestito: si può fare', `${x.name} e ${own.name} sono d'accordo: invece della cessione, ${f === 'pre' ? 'un prestito secco' : f === 'dr' ? 'un prestito con diritto di riscatto' : 'un prestito con obbligo di riscatto condizionato'}. ${f === 'dr' ? 'Se a fine stagione non ti riscattano, torni a casa.' : f === 'pre' ? 'A fine stagione torni a casa.' : 'Se la condizione non scatta, torni a casa.'}\n\n${pLoanTerms(t, own, x)}`,
      { type: 'offer', state: 'open', offer: { clubId: x.id, kind: 'senior', loan: 1, up: x.tier < own.tier ? 1 : 0, dr: f !== 'pre' ? 1 : 0, lt: t, years: S.player.contract.years, salary: S.player.contract.salary, lreq: 1, re: 1 }, exp: S.week + 2 });
    return false;
  });
}
if (typeof pMarketWeek === 'function') { const _pm = pMarketWeek; pMarketWeek = function () { const r = _pm.apply(this, arguments); try { if (!S.mode || S.mode === 'player') plLoanWeek(); } catch (x) { console.error(x); } return r; }; }
