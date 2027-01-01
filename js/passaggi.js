/* GPverse · Novanta — cambiare squadra quando si può (V.0.163.0): il sì a un'offerta vale subito solo a mercato aperto,
   altrimenti è un accordo (S.player.acc) che scatta alla prossima finestra. Chi rifiuta non viene mai trasferito lo stesso: se nessuno
   rinnova il tesseramento, dal 1° luglio è svincolato (js/tessere.js).
   Solo calciatore: allenatori e dirigenti si possono ingaggiare tutto l'anno. */
'use strict';
let TRF_GO = 0;
const trfPl = () => !!(S && S.player && (!S.mode || S.mode === 'player'));
const trfAcc = () => trfPl() ? S.player.acc || null : null;
function trfWait(o, x) {   // null = puoi andare subito, altrimenti il giorno in cui si può
  const p = S.player, s = tsSess(x); if (o.now || o.kind === 'renew' || o.pz || x.id === p.clubId) return null;
  if (p.status === 'free') { if (s.free || (o.kind === 'youth' && S.week <= 36)) return null; const d = curDate(), y = d.getFullYear(); return new Date(d.getMonth() >= 6 ? y + 1 : y, 6, 1, 12); }
  return s.open ? null : s.next ? s.next.a : null;
}
const trfD = d => mkD(d).replace(/^1 /, '1° ');
function trfNota(m) { const o = m && m.offer, x = o && S.clubs[o.clubId], d = x && trfPl() ? trfWait(o, x) : null; return d ? `${S.player.status === 'free' ? 'I tesseramenti sono chiusi' : 'Il mercato è chiuso'}: se accetti ti trasferisci dal ${trfD(d)}.` : ''; }
function trfDefer(m) {   // chiamata da acceptOffer: vero se è solo un accordo per la prossima finestra
  if (TRF_GO || !trfPl() || m.type !== 'offer') return false; const p = S.player, o = m.offer, x = club(o.clubId), d = trfWait(o, x); if (!d) return false;
  const c = myClub(), g = trfD(d); p.pre = null;
  p.acc = { m: { id: m.id, from: m.from, title: m.title, body: m.body, type: 'offer', offer: Object.assign({}, o), season: m.season, week: m.week, read: true }, d: g, from: p.clubId, s: S.season, w: S.week };
  addMsg('Segreteria — ' + x.name, 'Accordo firmato: ' + x.name, `${tsMinor() ? 'I tuoi genitori hanno firmato per te' : 'Hai firmato'}: ${o.loan ? 'andrai in prestito a' : 'la tua prossima squadra è'} ${x.name} (${dvTxt(x)}). ${p.status === 'free' ? `I tesseramenti sono chiusi: potrai giocare con noi dal ${g}.` : `Il mercato è chiuso, quindi ti trasferirai alla riapertura, dal ${g}.`}${c ? ` Fino ad allora resti a ${c.name}: finisci bene quello che hai cominciato.` : ''}`);
  return true;
}
function trfWeek() {
  const a = trfAcc(); if (!a) return; const p = S.player, o = a.m.offer, x = S.clubs[o.clubId];
  if (p.status === 'retired' || !x || p.clubId === x.id) { p.acc = null; return; }
  if (trfWait(o, x)) return;
  p.acc = null;
  if ((o.kind === 'youth' && yearsFromBirth() >= 20) || (o.loan && (p.status !== 'senior' || !p.contract || p.loan || p.clubId !== a.from))) { addMsg('Segreteria — ' + x.name, 'Accordo decaduto', `L'accordo con ${x.name} non vale più: ${o.loan ? 'il prestito era legato alla squadra e al contratto di allora' : 'hai superato l\'età del settore giovanile'}. ${p.clubId != null ? `Resti a ${myClub().name}.` : 'Sei libero di scegliere un\'altra squadra.'}`); return; }
  let m = S.msgs.find(z => z.id === a.m.id), tmp = !m; if (tmp) { m = Object.assign({}, a.m); S.msgs.push(m); }
  m.state = 'open'; S.stayGo = m.id; TRF_GO = 1; try { acceptOffer(m.id); } finally { TRF_GO = 0; S.stayGo = 0; if (tmp) S.msgs = S.msgs.filter(z => z !== m); }
}
{ const _ce = calendarEvents; calendarEvents = function () { try { trfWeek(); } catch (e) { console.error(e); } return _ce.apply(this, arguments); }; }
// con un accordo firmato non arrivano altre proposte, e la società di adesso non decide più il tuo futuro
{ const _am = addMsg; addMsg = function (from, title, body, extra) { if (extra && extra.type === 'offer' && !TRF_GO && trfAcc()) return null; return _am.apply(this, arguments); }; }
{ const stop = f => function () { return trfAcc() ? undefined : f.apply(this, arguments); };
  genOffers = stop(genOffers); provinoInvite = stop(provinoInvite); youthConfirm = stop(youthConfirm); firstTeamDecision = stop(firstTeamDecision); renewalDecision = stop(renewalDecision); pLoanWeek = stop(pLoanWeek); agWeek = stop(agWeek);
  const _po = pOfferRoute; pOfferRoute = function () { return trfAcc() ? true : _po.apply(this, arguments); }; }

/* ---------- non confermato nelle giovanili: decidi tu ---------- */
function trfNo(cid) { return !!(S.cut && (S.cut.no || []).includes(cid)) || S.msgs.some(m => m.type === 'offer' && m.state === 'declined' && m.offer && m.offer.kind === 'youth' && m.offer.clubId === cid && bondNow() - (m.season * 52 + m.week) < 30); }
function trfCutIds() { const k = S.cut; return k ? [...new Set([k.to].concat(k.ids || []))].filter(id => id != null && !trfNo(id)) : []; }   // le proposte ancora valide
function trfInvita(x) { return addMsg('Settore giovanile — ' + x.name, 'Vieni da noi', `${x.name} (${lgName(x)}) ti offre un posto nel suo settore giovanile per la prossima stagione: da noi giocheresti con continuità.`,
  { type: 'offer', state: 'open', offer: { clubId: x.id, kind: 'youth' }, exp: 52 }); }
function trfCutNo(m) {   // hai rifiutato una proposta
  const k = S.cut, p = S.player; if (!k || !trfPl() || p.status !== 'youth' || p.clubId !== k.clubId || m.type !== 'offer' || !m.offer || m.offer.kind !== 'youth') return;
  k.no = (k.no || []).concat(m.offer.clubId); if (k.stay || k.fin || trfCutIds().length) return; const c = myClub();
  if (!k.again) { k.again = 1; const af = ageFloat() + 0.5, o = ovr();
    const l = orCtx(orLand(), () => ytc().filter(x => x.id !== c.id && !trfNo(x.id) && cityDist(x, p) < 6 && youthStrAt(x, af) <= o + 3).sort((a, b) => youthStrAt(b, af) - youthStrAt(a, af)).slice(0, 2)).filter(trfInvita);
    if (l.length) { k.ids = (k.ids || []).concat(l.map(x => x.id)); k.to = l[0].id; return; } }
  k.to = null; k.fin = 1;
  addMsg('Settore giovanile — ' + c.name, 'Dal 1° luglio sei libero', `Hai detto di no a tutte le proposte. Noi però non ti confermiamo: ${tsFine(c)} e dal 1° luglio sei svincolato, libero di scegliere un'altra società. Fino ad allora ti alleni ancora con noi.`);
}

/* ---------- partite già iniziate: chi era stato trasferito dopo un rifiuto può tornare indietro ---------- */
function trfMigra() {
  const p = S.player; if (!trfPl() || p.status !== 'youth' || p.clubId == null) return;
  const no = S.msgs.find(m => m.type === 'offer' && m.state === 'declined' && m.offer && m.offer.kind === 'youth' && m.offer.clubId === p.clubId), w = no && S.msgs.find(m => m.id > no.id && /^Benvenut[oa] a/.test(m.title || '') && /^Lasci /.test(m.body || ''));
  if (!w || S.msgs.some(m => m.type === 'offer' && m.state === 'accepted' && m.offer && m.offer.clubId === p.clubId)) return; const x = myClub(), nm = (/^Lasci (.+?)\. Da oggi sei/.exec(w.body) || [])[1], c = S.clubs.find(z => z.name === nm && (z.nat || null) === (x.nat || null)); if (!c || c.id === x.id) return;
  addMsg('Settore giovanile — ' + c.name, 'Se vuoi, torna da noi', `Avevi detto di no a ${x.name} e ti hanno tesserato lo stesso: è stato un errore, e non doveva succedere. Il tuo posto da noi c'è ancora: se accetti torni subito, senza aspettare il mercato. Se invece ormai ti trovi bene lì, rifiuta e resta dove sei.`,
    { type: 'offer', state: 'open', offer: { clubId: c.id, kind: 'youth', now: 1, re: 1 }, exp: Math.max(S.week, Math.min(52, S.week + 10)) });
}
{ const _mg = migrate; migrate = function () { const r = _mg.apply(this, arguments); try { if (S && S.player && S.clubs && !S.mig1630) { S.mig1630 = 1; trfMigra(); } } catch (e) { console.error(e); } return r; }; }
