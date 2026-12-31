/* V.0.84.0 — Giocare di più: l'opportunità promessa, le amichevoli infrasettimanali, il prestito per giocare.
   - Se il mister ti promette spazio, le due partite dopo giochi davvero (il portiere va in porta).
   - Chi gioca poco disputa le amichevoli infrasettimanali (ogni tanto, o sempre se lo chiedi): voto, parate o gol,
     un po' di crescita e la fiducia del mister.
   - Si può chiedere il prestito per giocare: dai 17 anni, anche dalla Primavera se hai un contratto da professionista. */

{ const _pm = planPlayerMatch; planPlayerMatch = function () { const r = _pm.apply(this, arguments); try { const p = S.player; if (r && p && p.chanceN > 0) p.chanceN--; } catch (x) { } return r; }; }

/* ——— le amichevoli infrasettimanali ——— */
function amGioWeek() {
  const p = S.player, c = myClub(); if (!p || !c || (S.mode && S.mode !== 'player') || !['youth', 'senior'].includes(p.status) || p.injury > 0 || p.loanOut || ageNow() < 12) return;
  const L = S.lastLineup; if (!L || L.season !== S.season || L.week < S.week - 1 || L.played || L.week > END_WEEK || p.amW === S.season * 100 + L.week) return; p.amW = S.season * 100 + L.week;
  if (!(p.amichOn === S.season || R() < 0.3)) return;
  const vic = S.clubs.filter(x => (x.nat || null) === (c.nat || null) && x.id !== c.id && x.parent == null && x.tier >= Math.min(9, c.tier + (c.nat ? 0 : 1)) && x.tier <= c.tier + 3), near = c.nat ? vic.filter(x => orKm(x, c) <= 90) : [], pool = near.length ? near : vic, opp = pool.length ? pick(pool) : null, on = opp ? opp.name : 'una rappresentativa della zona';
  const o = ovr(), ts = L.kind === 'S' ? c.str : (S.rosters.Y && S.rosters.Y.str) || c.str - 8, v = Math.round(clamp(6.1 + (o - ts) / 25 + gauss() * 0.6, 4.5, 9) * 2) / 2, cog = p.cognome;
  const gf = Math.max(0, Math.round(1.6 + (v - 6) * 0.8 + gauss() * 0.9)), ga = Math.max(0, Math.round(1.2 - (p.ruolo === 'P' ? (v - 6) * 0.8 : (v - 6) * 0.3) + gauss() * 0.8));
  let me; if (p.ruolo === 'P') { const sv = Math.max(1, Math.round(2 + (v - 6) * 1.5 + R() * 2)); me = `${cog} in porta: ${sv} parate${v >= 7.5 ? ', una da vedere e rivedere' : ''}${ga ? `, ${ga} ${ga > 1 ? 'gol subiti' : 'gol subito'}` : ', porta inviolata'}.`; }
  else { const g = Math.min(gf, v >= 7.5 ? rint(1, 2) : v >= 6.5 && R() < (p.ruolo === 'A' ? 0.5 : 0.25) ? 1 : 0); me = g ? `${cog} segna ${g > 1 ? 'due gol' : 'un gol'}.` : p.ruolo === 'D' ? `${cog} in difesa: ${v >= 6.5 ? 'pulito e attento' : 'qualche sbavatura'}.` : `${cog} gioca tutta la partita: ${v >= 6.5 ? 'tanto movimento e buone giocate' : 'fatica a trovare la posizione'}.`; }
  const A = p.amich && p.amich.s === S.season ? p.amich : (p.amich = { s: S.season, pres: 0, voti: [] }); A.pres++; A.voti.push(v);
  p.fid = clamp(p.fid + (v >= 7 ? 2 : v < 5.5 ? -1 : 0.6), 0, 100); p.morale = clamp(p.morale + (v >= 6.5 ? 2 : 0), 0, 100);
  const k = p.ruolo === 'P' ? pick(['rif', 'pre', 'pos']) : pick(['tec', 'dec', 'pos', 'pas']); if (p.attrs[k] != null) p.attrs[k] = clamp(p.attrs[k] + 0.04, 1, 20);
  const m = typeof myMister === 'function' ? myMister() : null;
  addMsg(m ? 'Mister ' + m.name : c.name, `Amichevole del giovedì: ${c.name} ${gf}-${ga} ${on}`, `Per chi ha giocato poco domenica, l'amichevole infrasettimanale contro ${on}. ${me} Voto ${v.toFixed(1)}.${v >= 7 ? ' Il mister prende nota.' : ''}\nAmichevoli giocate in questa stagione: ${A.pres} (media voto ${(A.voti.reduce((a, b) => a + b, 0) / A.voti.length).toFixed(2)}).`);
}

/* ——— le richieste: le amichevoli e il prestito per giocare ——— */
REQS_P.push(
  { k: 'amich', n: 'Giocare le amichevoli infrasettimanali', d: 'Quando non giochi la domenica, giochi l\'amichevole del giovedì: minuti, voto e la fiducia del mister.', cd: 26, when: p => ['senior', 'youth'].includes(p.status) && p.amichOn !== S.season && S.week <= END_WEEK },
  { k: 'prestY', n: 'Andare in prestito per giocare', d: 'Dai 17 anni: una squadra di categoria più bassa dove giocare con continuità. Dalla Primavera serve un contratto da professionista.', cd: 13, when: p => ['senior', 'youth'].includes(p.status) && ageNow() >= 17 && !p.loan && p.req !== 'pres' && p.req !== 'presY' }
);
{ const _rw = rqPlayerWeek; rqPlayerWeek = function () {
  const p = S.player, q = p && p.rq, now = rqNow(), mine = q ? q.pend.filter(x => (x.k === 'amich' || x.k === 'prestY') && x.due <= now) : [];
  if (mine.length) q.pend = q.pend.filter(x => !mine.includes(x));
  const r = _rw.apply(this, arguments);
  try { const c = myClub(); if (c) mine.forEach(x => { const R0 = REQS_P.find(z => z.k === x.k); q.cd[x.k] = now + R0.cd; const ds = 'Direttore sportivo — ' + c.name, mis = 'Mister ' + ((typeof myMister === 'function' && myMister()) || { name: '' }).name;
    if (x.k === 'amich') { if (R() < 0.85) { p.amichOn = S.season; addMsg(mis, 'Le amichevoli del giovedì', `«D'accordo: ogni settimana in cui non giochi la domenica, al giovedì c'è l'amichevole e ${p.ruolo === 'P' ? 'in porta ci vai tu' : 'giochi tu, tutta la partita'}. Fammi vedere qualcosa.»`); }
      else addMsg(mis, 'Niente amichevoli, per ora', '«Questa settimana no: il campo è occupato e i ragazzi sono stanchi. Ne riparliamo.»'); }
    if (x.k === 'prestY') { const ratio = S.ss.team >= 4 ? S.ss.pres / S.ss.team : 0.5, yes = ratio < 0.5 || p.fid < 55 ? R() < 0.8 : R() < 0.35;
      if (!yes) { addMsg(ds, 'Niente prestito', 'Per ora resti qui: il mister conta su di te e lo spazio arriverà.'); return; }
      if (!p.contract) { p.amichOn = S.season; addMsg(ds, 'Prestito: serve un contratto', 'Senza un contratto da professionista non possiamo mandarti in prestito. Intanto giochi le amichevoli del giovedì; quando firmerai il primo contratto ne riparliamo.'); return; }
      p.req = p.status === 'senior' ? 'pres' : 'presY'; addMsg(ds, 'Ti cerchiamo una squadra', `D'accordo: cerchiamo una squadra di categoria più bassa dove tu possa giocare con continuità. ${mkSess(c.tier).open ? 'Il mercato è aperto: ti facciamo sapere a breve.' : 'Appena si apre il mercato ti facciamo sapere.'}`); } }); } catch (x) { console.error(x); }
  return r; }; }
function presYWeek() { const p = S.player, c = myClub(); if (!p || p.req !== 'presY' || !c || p.loan || !p.contract || typeof dbOn !== 'function' || !dbOn()) return; if (!mkSess(c.tier).open || R() > 0.35) return;
  if (S.msgs.some(m => m.type === 'offer' && m.state === 'open' && m.offer.loan)) return; const o = ovr();
  const pool = orSoc().filter(x => x.id !== c.id && x.tier > c.tier && x.tier <= c.tier + 3 && x.str <= o + 4 && mkSess(x.tier).open); if (!pool.length) return; pLoanOffer(pick(pool), false, false); }
{ const _aw = advanceWeek; advanceWeek = function () { const r = _aw.apply(this, arguments); try { if (S && (!S.mode || S.mode === 'player')) { amGioWeek(); presYWeek(); } } catch (x) { console.error(x); } return r; }; }

/* ——— V.0.84.0: i messaggi della prima squadra non arrivano a chi gioca nelle giovanili ———
   Il pronostico e il bilancio dell'opinionista (con il voto al giocatore), gli obiettivi della società per la stagione e i
   cambi nelle redazioni riguardano la prima squadra: a un ragazzo delle giovanili non arrivano più. «Non è una partita come
   le altre» da bambino non arriva, da ragazzo al massimo una volta a stagione. */
{ const _am = addMsg; addMsg = function (from, title, body, extra) {
  try { const p = S && S.player; if (p && (!S.mode || S.mode === 'player') && p.status === 'youth' && typeof title === 'string') {
    if (/^(Il pronostico: |Il bilancio: |Gli obiettivi della stagione$|Obiettivi: \d|Cambi nelle redazioni$)/.test(title) && !p.callUp) return null;
    if (title === 'Non è una partita come le altre') { const a = typeof ageNow === 'function' ? ageNow() : 20; if (a < 12) return null; if (a < 16) { if (S.lkY === S.season) return null; S.lkY = S.season; } } } } catch (x) { }
  return _am.apply(this, arguments); }; }
