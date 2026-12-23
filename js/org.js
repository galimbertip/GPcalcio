/* V.0.73.0 — Organigrammi per livello (STUDIO-STAFF.md, punti 3 e 4).
   - Da primo allenatore assegni un compito al tuo vice e ai collaboratori (fase difensiva, offensiva, piazzati,
     avversario, singoli, giovani): la loro qualità entra in partita come il tuo lavoro quando eri tu il vice.
   - Da vice: il mister che stimi, se viene esonerato o va in un club più grande, ti chiama a seguirlo.
   - La società ha un organigramma che cambia con la categoria: in Serie A tante figure distinte (proprietario, AD, DG,
     DS, segretario generale, team manager, SLO, ufficio stampa, marketing…), scendendo i ruoli si sommano, nei
     dilettanti pochi volontari (presidente, vice, segretario, cassiere, dirigente accompagnatore, magazziniere).
     Le persone hanno un nome e qualche storia: il segretario che sbaglia un tesseramento, il magazziniere storico che va
     in pensione, lo SLO che chiede un incontro con la curva, la trasferta che va storta. Da DS in Serie D fai anche il DG;
     in Promozione fai un po' di tutto. */

/* ——— 1) da capo: i compiti del tuo staff ——— */
const ORG_TASK = ['dif', 'off', 'sp', 'avv', 'sing', 'giov'];
function orgStaffTasks() { const x = typeof stCtx === 'function' ? stCtx() : null; if (!x || x.k !== 'coach' || !x.o.staff) return []; return x.o.staff.list.filter(z => z.r === 'vice' || z.r === 'coll'); }
function orgTaskEff(z) { const x = stCtx(); return clamp((z.q - (x ? stQStd(x) : 10)) / 6, -1, 1); }
{ const _mm = tiMatchMods; tiMatchMods = function (t, oppId) { const r = _mm.apply(this, arguments); try { orgStaffTasks().forEach(z => { if (!z.cp) return; const e = orgTaskEff(z);
      if (z.cp === 'dif') r.d *= 1 - 0.04 * e; if (z.cp === 'off') r.a *= 1 + 0.035 * e; if (z.cp === 'sp') r.sq *= 1 + 0.08 * e; if (z.cp === 'avv') { r.a *= 1 + 0.015 * e; r.d *= 1 - 0.015 * e; } }); } catch (x) {} return r; }; }
{ const _tw = tacWeek; tacWeek = function () { const r = _tw.apply(this, arguments); try { const t = S.coach && S.coach.team; if (t) orgStaffTasks().forEach(z => { const e = orgTaskEff(z);
      if (z.cp === 'sing' && t.morale != null) t.morale = clamp(t.morale + 0.3 * (1 + e), 10, 100); if (z.cp === 'giov' && t.roster) t.roster.filter(x => x.eta <= 20).forEach(x => x.ovr = Math.min(99, x.ovr + 0.015 * (1 + e))); }); } catch (x) {} return r; }; }
function orgTasksHTML() { const L = orgStaffTasks(); if (!L.length) return '';
  return `<div class="card" style="grid-column:1/-1"><h3>I compiti del tuo staff</h3><p class="mute" style="font-size:.84rem;margin-top:0">Come faceva il tuo mister quando eri vice: a ognuno un compito. Più è bravo rispetto allo standard della categoria, più si vede in campo.</p>
    <table>${L.map(z => `<tr><td><b>${esc(z.n)}</b> <span class="mute">${ST_N[z.r]} · qualità ${z.q}</span></td><td><select data-orgt="${z.id}" style="width:auto"><option value="">nessun compito preciso</option>${ORG_TASK.map(k => `<option value="${k}" ${z.cp === k ? 'selected' : ''}>${STW[k].n}</option>`).join('')}</select></td><td class="${orgTaskEff(z) > 0 ? 'ok-t' : orgTaskEff(z) < 0 ? 'bad-t' : 'mute'}">${orgTaskEff(z) > 0.15 ? 'sopra lo standard' : orgTaskEff(z) < -0.15 ? 'sotto lo standard' : 'nella media'}</td></tr>`).join('')}</table></div>`; }
{ const _sv = staffView; staffView = function () { const h = _sv.apply(this, arguments); try { const a = orgTasksHTML(); if (!a) return h; const i = h.lastIndexOf('</div>'); return h.slice(0, i) + a + h.slice(i); } catch (x) { return h; } }; }

/* ——— 2) da vice: seguire il mister ——— */
{ const _ss = staffSacking; staffSacking = function (pos) { const co = S.coach, j = co && co.job, old = j && j.npc, f = co ? co.mfid : 0; const r = _ss.apply(this, arguments);
    try { if (j && old && j.npc !== old) co.stwFollow = { n: old, at: bondNow() + rint(3, 10), why: 'sack', from: j.clubId, p: f >= 60 ? 1 : 0 }; } catch (x) {} return r; }; }
function orgFollowWeek() {
  const co = S.coach; if (!co) return; const j = co.job, F = co.stwFollow;
  // il mister che si è portato dietro te: il nome giusto sulla panchina
  if (F && F.go && j && j.clubId === F.cid && j.role !== 'capo') { j.npc = F.n; co.mfid = Math.max(co.mfid, F.mf || 65); co.stwFollow = null; addMsg('Mister ' + F.n, 'Di nuovo insieme', `«Te l'avevo detto che ci saremmo ritrovati.» Si riparte con ${F.n}, che ti conosce e si fida.`); return; }
  if (F && !F.go && !F.p) { co.stwFollow = null; return; }
  if (F && !F.go && bondNow() >= F.at) { const cur = j ? club(j.clubId) : F.from != null ? club(F.from) : null, t0 = cur ? cur.tier : 3;
    const L0 = itc().filter(c => c.tier >= Math.max(0, t0 - 1) && c.tier <= t0 + (F.why === 'sack' ? 1 : 0) && (!j || c.id !== j.clubId) && c.parent == null), Lq = L0.filter(c => typeof qualified !== 'function' || qualified(c.id, 'S', 'vice')), L = Lq;
    const c = L.length ? pick(L) : null; if (!c) { co.stwFollow = null; if (L0.length) addMsg('Mister ' + F.n, 'Ti avrei portato con me', `${F.n}: «Ho trovato squadra e ti volevo con me, ma senza il patentino giusto non ti possono tesserare. Prendilo, la prossima volta non ti lascio a casa.»`); return; }
    F.go = 1; F.cid = c.id; F.mf = co.mfid;
    jobOffer(c.id, 'S', 'vice', `Sono ${F.n}. ${F.why === 'sack' ? 'Dopo l\'esonero ho trovato squadra' : 'Ho firmato'} al ${c.name}: voglio te come vice, come prima.`); return; }
  // a fine stagione il mister bravo può andare in un club più grande, e chiederti di seguirlo
  if (j && (j.role === 'vice' || j.role === 'collab') && S.week === END_WEEK && !F && co.mfid >= 70 && typeof teamPosition === 'function') { const comp = jobComp(), pos = teamPosition(), n = comp ? comp.teams.length : 16;
    if (pos && pos <= n / 3 && R() < 0.3) { const old = j.npc; co.stwFollow = { n: old, at: bondNow() + 2, why: 'up' }; j.pendingNpc = pick(NOMI) + ' ' + pick(COGNOMI);
      addMsg('Mister ' + old, 'Il mister va via', `${old}: «Ho ricevuto un'offerta da un club più importante e la accetto. Ti chiamo appena so se posso portarti con me.»`); } }
}
{ const _sw = staffWeek; staffWeek = function () { const r = _sw.apply(this, arguments); try { orgFollowWeek(); } catch (x) { console.error(x); } return r; }; }
// senza squadra: l'offerta del mister arriva lo stesso
{ const _aw = typeof advanceCoachWeek === 'function' ? advanceCoachWeek : null; if (_aw) advanceCoachWeek = function () { const r = _aw.apply(this, arguments); try { if (S.coach && !S.coach.job && S.coach.stwFollow) orgFollowWeek(); } catch (x) {} return r; }; }

// chi se ne va con il vecchio mister, lui non lo dimentica
{ const ev = EVENTS.find(e => e.k === 'st_esonero'); if (ev && ev.o[1]) { const f1 = ev.o[1][1]; ev.o[1][1] = function () { const F = S.coach && S.coach.stwFollow; const r = f1.apply(this, arguments); if (F) { F.p = 1; F.at = Math.min(F.at, bondNow() + rint(2, 5)); } return r; }; } }

/* ——— 3) l'organigramma della società, per categoria (estende le figure della società della V.0.25.4) ——— */
Object.assign(FIG_R, { dg: 'Direttore generale', slo: 'Rapporti con i tifosi (SLO)', mkt: 'Marketing e sponsor', med: 'Responsabile area medica', vp: 'Vicepresidente', cas: 'Cassiere', acc: 'Dirigente accompagnatore' });
function orgTier(c) { return c.nat ? Math.min(c.tier, 1) : clamp(c.tier, 0, 8); }
figRoles = function (c) { if (!c) return []; const t = orgTier(c);
  if (t <= 1) return ['pres', 'ad', 'dg', 'ds', 'seg', 'tm', 'stampa', 'slo', 'mkt', 'med', 'rsg', 'mag'];
  if (t === 2) return ['pres', 'dg', 'ds', 'seg', 'tm', 'stampa', 'slo', 'rsg', 'mag'];
  if (t === 3) return ['pres', 'ds', 'seg', 'tm', 'stampa', 'rsg', 'mag'];
  if (t <= 5) return ['pres', 'vp', 'ds', 'seg', 'cas', 'acc', 'rsg', 'mag'];
  return ['pres', 'vp', 'seg', 'acc', 'mag']; };
// chi fa più ruoli insieme, per categoria
function orgAlso(c) { const t = orgTier(c); return t <= 2 ? {} : t === 3 ? { ds: ['direttore generale'] } : t <= 5 ? { ds: ['direttore generale'], seg: ['ufficio stampa'], acc: ['team manager'] } : { pres: ['direttore sportivo'], seg: ['cassiere', 'settore giovanile'], acc: ['team manager'] }; }
{ const _fh = figsHTML; figsHTML = function (cid, actions) { let h = _fh.apply(this, arguments); try { const c = club(cid), al = orgAlso(c), t = orgTier(c);
    Object.entries(al).forEach(([r, L]) => { h = h.replace(`<b>${esc(FIG_R[r])}</b>`, `<b>${esc(FIG_R[r])}</b> <span class="mute" style="font-size:.8rem">(anche ${L.join(', ')})</span>`); });
    h += `<p class="mute" style="font-size:.8rem;margin:6px 0 0">${t <= 1 ? 'Un club di vertice: ogni ruolo ha la sua persona.' : t === 2 ? 'Serie C: tanti ruoli, il bilancio stretto.' : t === 3 ? 'Serie D: il DS fa anche il direttore generale.' : t <= 5 ? 'Dilettanti: volontari che fanno più cose; il presidente spesso mette i soldi di tasca sua.' : 'Una società di paese: quattro amici e il campo del Comune.'}</p>`; } catch (x) {} return h; }; }
Object.assign(FIG_ACT, { dg: ['Incontro con il direttore generale', 6], slo: ['Chiedi allo SLO il polso della curva', 6], mkt: ['Una serata con gli sponsor', 8], med: ['Punto con l\'area medica', 5], vp: ['Un caffè con il vicepresidente', 6], cas: ['Passa dal cassiere', 8], acc: ['Organizza le trasferte con l\'accompagnatore', 6] });
{ const _fa = figAct; figAct = function (r) { if (!['dg', 'slo', 'mkt', 'med', 'vp', 'cas', 'acc'].includes(r)) return _fa.apply(this, arguments);
    const co = S.coach, j = co && co.job; if (!j || j.role !== 'capo') return ''; const c = club(j.clubId), f = figsOf(c.id)[r], now = S.season * 60 + S.week; if (!f) return '';
    co.figCd = co.figCd || {}; if ((co.figCd[r] || 0) > now) return 'Ne avete parlato da poco'; co.figCd[r] = now + FIG_ACT[r][1]; f.rel = clamp((f.rel || 50) + 5, 0, 100);
    const b = co.board, t = co.team; let txt = '';
    if (r === 'dg') { if (b) b.conf = clamp(b.conf + 2, 0, 100); txt = '«Le idee sono chiare, mister: la proprietà la sostiene.» (fiducia della società +2)'; }
    if (r === 'slo') { if (t) t.morale = clamp(t.morale + 1, 10, 100); txt = pick(['«La curva è con lei, ma vuole vedere più grinta in casa.»', '«I tifosi chiedono di vedere più ragazzi del vivaio.»', '«Dopo le ultime partite c\'è malumore: una parola in conferenza aiuterebbe.»']); }
    if (r === 'mkt') { if (b) b.conf = clamp(b.conf + 1, 0, 100); txt = 'Una cena con gli sponsor e qualche foto: in società apprezzano (fiducia +1).'; }
    if (r === 'med') { const x = t && t.roster && t.roster.find(z => z.inj > 1); if (x) x.inj--; txt = x ? `Con l'area medica avete pianificato il rientro di ${x.cognome}: una settimana in meno.` : 'Nessun infortunato serio: si lavora sulla prevenzione.'; }
    if (r === 'vp') { if (b) b.conf = clamp(b.conf + 1, 0, 100); txt = '«Il presidente si fida, ma i risultati devono arrivare. Io ci metto una buona parola.»'; }
    if (r === 'cas') txt = '«Rimborsi in regola, ma per le spese extra serve l\'ok del presidente.» Nei dilettanti ogni euro conta.';
    if (r === 'acc') { if (t) t.morale = clamp(t.morale + 2, 10, 100); txt = 'Pulmino, orari, merende: la trasferta filerà liscia (morale +2).'; }
    addMsg(FIG_R[r] + ' ' + f.n + ' — ' + c.name, FIG_ACT[r][0], txt); return 'Fatto: la risposta è in Posta'; }; }
function orgMine() { if (S.mode === 'exec' && S.exec && S.exec.job) return { cid: S.exec.job.clubId, role: S.exec.job.role }; if (S.mode === 'coach' && S.coach && S.coach.job) return { cid: S.coach.job.clubId, role: 'coach' }; if ((!S.mode || S.mode === 'player') && S.player && S.player.clubId != null && S.player.status !== 'retired') return { cid: S.player.clubId, role: 'player' }; return null; }

/* ——— 4) le persone della società ——— */
function orgFx(o) { const m = orgMine(), out = [], sg = v => (v > 0 ? '+' : '') + v; if (!m) return '';
  if (o.mor) { if (m.role === 'player') { S.player.morale = clamp(S.player.morale + o.mor, 0, 100); out.push('morale ' + sg(o.mor)); } else if (m.role === 'coach' && S.coach.team) { S.coach.team.morale = clamp((S.coach.team.morale || 60) + o.mor, 10, 100); out.push('morale della squadra ' + sg(o.mor)); } }
  if (o.conf) { const b = m.role === 'coach' ? S.coach.board : m.role !== 'player' && S.exec ? S.exec.board : null; if (b) { b.conf = clamp(b.conf + o.conf, 0, 100); out.push('fiducia della società ' + sg(o.conf)); } }
  if (o.money) { S.player.money += o.money; out.push((o.money > 0 ? 'incassi ' : 'spendi ') + eur(Math.abs(o.money))); }
  return out.length ? ' (' + out.join(', ') + ')' : ''; }
EVENTS.push(
  { k: 'org_seg', from: (c, d) => d.pn + ', segretario', when: () => false, t: 'Un tesseramento sbagliato', def: 0,
    b: (c, d) => `${d.pn} è mortificato: un modulo inviato in ritardo, e un giocatore${d.role === 'player' ? ' (un tuo compagno)' : ''} non risulta tesserato per la partita di domenica. ${d.t >= 4 ? 'Qui in segreteria è tutto volontariato.' : ''}`,
    o: [[(c, d) => d.role === 'exec' ? 'Ci passo la notte e lo sistemo io' : 'Non è il momento di dare colpe', (c, m) => ({ _r: 'Telefonate, PEC e una corsa al comitato: risolto in extremis. ' + (m.data.role === 'exec' ? 'In società lo sanno.' + orgFx({ conf: 2 }) : 'Il segretario non lo dimenticherà.' + orgFx({ mor: 1 })) })],
        ['Che paghi chi ha sbagliato', (c, m) => ({ _r: 'La multa arriva lo stesso, e in segreteria il clima si gela.' + orgFx({ conf: -1, mor: -1 }) })]] },
  { k: 'org_mag', from: (c, d) => d.pn, when: () => false, t: 'Il magazziniere va in pensione', def: 0,
    b: (c, d) => `${d.pn}, il magazziniere, lascia dopo ${d.y} anni. Ha lavato maglie di tre generazioni e sa il numero di scarpe di tutti. Nello spogliatoio c'è aria di festa e di malinconia.`,
    o: [['Una festa con la squadra e una maglia con il suo nome', (c, m) => ({ _r: 'Applausi, qualche lacrima e la sua maglia appesa nello spogliatoio.' + orgFx({ mor: 4, money: -200 }) })], ['Un saluto veloce', () => ({ _r: 'Una stretta di mano. Qualcuno si aspettava di più.' + orgFx({ mor: -1 }) })]] },
  { k: 'org_slo', from: (c, d) => d.pn + ', rapporti con i tifosi', when: () => false, t: 'La curva chiede un incontro', def: 0,
    b: (c, d) => `${d.pn}: «La curva vuole parlare con noi dopo le ultime partite. Meglio esserci, e ascoltarli.»`,
    o: [['Ci vado e ci metto la faccia', (c, m) => ({ _r: 'Un\'ora tesa ma onesta. Alla fine qualche applauso.' + orgFx({ mor: 2, conf: 1 }) })], ['Manda qualcun altro', () => ({ _r: 'La curva non la prende bene: alla prossima partita uno striscione polemico.' + orgFx({ mor: -2 }) })]] },
  { k: 'org_tm', from: (c, d) => d.pn + ', ' + (d.rn || '').toLowerCase(), when: () => false, t: 'La trasferta va storta', def: 0,
    b: (c, d) => `${d.pn}: «${d.t >= 4 ? 'Il pulmino del presidente non parte: ci organizziamo con le macchine dei genitori?' : 'Il pullman è fermo in autostrada: arriveremo allo stadio a ridosso del riscaldamento.'}»`,
    o: [['Si stringono i denti e si gioca', () => ({ _r: 'Si arriva di corsa, si gioca con il fiatone: ma lo spogliatoio ne esce unito.' + orgFx({ mor: 2 }) })], ['Chiediamo il rinvio', () => ({ _r: 'Rinvio negato, e una partita giocata col muso.' + orgFx({ mor: -2 }) })]] },
  { k: 'org_dg', from: 'Società', when: () => false, t: 'Fai anche il direttore generale', def: 0,
    b: (c, d) => `In ${d.t === 3 ? 'Serie D' : 'questa categoria'} il DS fa anche il DG: ${pick(['il Comune vuole rivedere la convenzione dello stadio', 'lo sponsor di maglia chiede più visibilità sui social', 'la banca chiede le garanzie per il fido della stagione'])}. Tocca a te.`,
    o: [['Me ne occupo io (una settimana persa per il mercato)', () => ({ _r: 'Risolto, a costo di qualche telefonata al mercato in meno.' + orgFx({ conf: 3 }) })], ['Lo giro al presidente', () => ({ _r: 'Il presidente sbuffa: «Ti pago anche per questo.»' + orgFx({ conf: -2 }) })]] }
);
function orgWeek() {
  const m = orgMine(); if (!m || vitaOpen() || R() > 0.03) return; const c = club(m.cid); if (!c || c.parent != null) return; const F = figsOf(m.cid), t = orgTier(c), p = k => F[k];
  const L = []; if (p('seg') && t >= 3) L.push(['org_seg', 'seg']); if (p('mag') && S.season - p('mag').since >= 18) L.push(['org_mag', 'mag']); if (p('slo')) L.push(['org_slo', 'slo']); if (p('tm') || p('acc')) L.push(['org_tm', p('tm') ? 'tm' : 'acc']);
  if (m.role === 'ds' && t >= 3) L.push(['org_dg', 'ds']); if (!L.length) return;
  const [k, r] = pick(L), who = p(r) || {};
  const ev = EVENTS.find(e => e.k === k); if (ev) spawnEvent(ev, { pn: who.n, y: S.season - (who.since || S.season), t, role: m.role === 'player' ? 'player' : m.role === 'coach' ? 'coach' : 'exec', rn: FIG_R[r] || '' });
  if (k === 'org_mag') F.mag = Object.assign(figMake(c, 'mag'), { since: S.season });
}
{ const _vw = vitaWeek; vitaWeek = function () { const r = _vw.apply(this, arguments); try { orgWeek(); } catch (x) { console.error(x); } return r; }; }
// gli imprevisti dello staff rimasti aperti quando sei già fuori dallo staff si chiudono da soli
{ const _re = resolveEvent; resolveEvent = function (id) { const m = S.msgs.find(z => z.id === id); if (m && m.type === 'event' && m.state === 'open' && /^st_/.test(m.ev || '') && S.mode === 'coach' && !(S.coach && S.coach.job && S.coach.team)) { m.state = 'done'; m.res = 'Non fai più parte di quello staff.'; return m.res; } return _re.apply(this, arguments); }; }
// da dirigente: le persone della tua società, con i ruoli doppi della categoria
if (typeof XVIEWS !== 'undefined' && XVIEWS.lavoro) { const _xl = XVIEWS.lavoro; XVIEWS.lavoro = function () { const h = _xl.apply(this, arguments); try { const j = S.exec && S.exec.job; if (!j) return h; return h + `<div class="grid" style="grid-template-columns:minmax(0,1fr)"><div class="card"><h3>Le persone della società</h3>${figsHTML(j.clubId, false)}</div></div>`; } catch (x) { return h; } }; }
