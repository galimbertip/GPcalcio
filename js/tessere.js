/* GPverse · Novanta — i tesseramenti veri, paese per paese, e la maggiore età (V.0.164.0)
   Fonti e punti non verificati: STUDIO-tesseramenti.md. Solo calciatore, tranne tsMaj che vale per tutti.
   - Nelle giovanili il tesseramento ha una fine: S.player.ts = { c società, u stagione che lo chiude }. Il 30 giugno si rinnova in due,
     oppure sei svincolato: vale se la società non ti conferma, e vale se sei tu a non voler restare (tranne dove serve il suo permesso).
   - Uno svincolato giovane (tsGio) riceve proposte dai settori giovanili vicino a casa, a qualunque età. Nessuno viene mai spostato d'ufficio.
   - TS_MAJ: la maggiore età civile (firme, procuratore, acquisti). Le storie d'amore da adulti, la Nazionale e l'art. 19 FIFA restano a 18 ovunque. */
'use strict';
const TS_MAJ = { SCO: 16 };   // in tutti gli altri paesi del gioco è 18
function tsMaj(n) { let c = n; if (!c) try { c = rdPaese(); } catch (e) { c = 'ITA'; } return TS_MAJ[c] || 18; }
function tsMinor() { return ageNow() < tsMaj(); }

/* r = la regola in una frase; perm = da ragazzo non puoi andartene senza il sì della società */
const TS_R = {
  ITA: { r: 'In Italia il tesseramento nelle giovanili dura una stagione, due se entri in una società professionistica a 14 anni. Il 30 giugno finisce: se non viene rinnovato sei svincolato.' },
  ENG: { r: 'In Inghilterra un ragazzo dell\'accademia è registrato per una stagione, per due se comincia da Under 13 o da Under 15. Poi, senza rinnovo, è libero.' },
  SCO: { r: 'In Scozia la registrazione dei ragazzi finisce con la stagione e si rinnova solo se siete tutti d\'accordo.' },
  ESP: { r: 'In Spagna la licenza dei ragazzi vale una stagione; da Juvenil può durare di più, se la firmi così.' },
  FRA: { r: 'In Francia la licenza vale una stagione, e dal 1° giugno al 15 luglio si cambia squadra senza chiedere il permesso.' },
  POR: { r: 'In Portogallo la licenza di chi non ha un contratto vale una stagione.' },
  GER: { r: 'In Germania resti iscritto finché non dai la disdetta, di solito entro il 30 giugno. Se la società dà il suo benestare giochi subito con quella nuova, altrimenti puoi dover aspettare fino a novembre.' },
  AUT: { r: 'In Austria si cambia fra il 5 e il 15 luglio: la vecchia società dà il benestare, oppure quella nuova le paga un indennizzo.', perm: 1 },
  BEL: { r: 'In Belgio chi non è professionista può dare le dimissioni ogni anno, dal 1° al 30 aprile: valgono dal 1° luglio.' },
  NED: { r: 'In Olanda il passaggio si chiede entro il 15 giugno e vale dal 1° luglio.' },
  CZE: { r: 'In Cechia dal 1° al 14 giugno si può cambiare anche senza il permesso della società: il passaggio vale dal 1° luglio.' },
  CRO: { r: 'In Croazia per cambiare serve il nulla osta (istupnica): se lo chiedi entro il 31 luglio, chi non ha un contratto lo deve avere.' },
  TUR: { r: 'In Turchia, prima dei 18 anni, per lasciare la società serve il suo permesso scritto.', perm: 1 },
  GRE: { r: 'In Grecia un dilettante cambia squadra solo con il consenso della sua società.', perm: 1 }
};
// dove l'iscrizione non scade da sola: a fine stagione si resta, oppure la società (o tu) la chiude
const TS_SF = new Set(['GER', 'AUT', 'BEL', 'NED', 'CZE', 'CRO', 'TUR', 'GRE']);
function tsFine(c) { return TS_SF.has(tsNat(c)) ? 'il 30 giugno la società chiude la tua iscrizione' : 'il 30 giugno il tesseramento finisce'; }
function tsNat(c) { return (c && c.nat) || 'ITA'; }
function tsRule(n) { return (TS_R[n] || {}).r || 'A fine stagione, il 30 giugno, tu e la società decidete se andare avanti insieme.'; }
function tsDur(c, age) {   // quante stagioni dura una firma nelle giovanili
  const n = tsNat(c), pro = TIERS[c.tier].pro; if (n === 'ITA') return pro && age >= 14 && age < 15 ? 2 : 1;
  if (n === 'ENG' && pro) { const u = yearsFromBirth() + (S.week >= END_WEEK ? 1 : 0); return u === 13 || u === 15 ? 2 : 1; } return 1;
}
function tsSync() {
  const p = S.player; if (!trfPl() || p.status !== 'youth' || p.clubId == null) { if (p && p.ts) delete p.ts; return null; }
  if (!p.ts || p.ts.c !== p.clubId) p.ts = { c: p.clubId, u: S.season + (S.week >= JULY_W ? 1 : 0) + tsDur(myClub(), ageNow()) - 1 };
  return p.ts;
}
function tsEnd() { const t = tsSync(); return t ? t.u + 1 : null; }   // l'anno del 30 giugno
function tsTxt() { const e = tsEnd(), c = myClub(); return e ? `${TS_SF.has(tsNat(c)) ? 'Tu e la società decidete se continuare entro il' : 'Il tesseramento vale fino al'} <b>30 giugno ${e}</b>. <span class="mute">${esc(tsRule(tsNat(c)))}</span>` : ''; }
function tsGio() { const p = S.player; return trfPl() && p.status === 'free' && !p.disc && yearsFromBirth() + (S.week >= END_WEEK ? 1 : 0) <= 19; }

/* ---------- il 30 giugno ---------- */
function tsLibero(io) {
  const p = S.player, c = myClub(); if (!c) return; const min = tsMinor();
  p.status = 'free'; p.clubId = null; p.contract = null; p.callUp = false; p.captain = false; p.vice = false; S.freeWeeks = 0; S.youth = null; S.torneo = null; S.cut = null; delete p.ts; delete S.tsNo;
  addMsg('Segreteria — ' + c.name, 'Sei svincolato', `${TS_SF.has(tsNat(c)) ? `Il 30 giugno si è chiusa la tua iscrizione a ${c.name}${io ? ': la disdetta l\'hai data tu' : ': la società non ti ha confermato'}` : `Il 30 giugno è finito il tuo tesseramento con ${c.name}${io ? ', come avevi deciso' : ': la società non lo ha rinnovato'}`}. Da oggi sei libero di firmare con chi vuoi${min ? ', insieme ai tuoi genitori' : ''}. Le proposte arrivano in Posta: intanto allenati per conto tuo, e la forma la tieni.`);
}
{ const _pj = playerJuly; playerJuly = function (late) {
  const r = _pj.apply(this, arguments);
  try { const p = S.player, t = tsSync(), s = late ? S.season - 1 : S.season;
    if (t && !trfAcc() && t.u <= (S.week >= JULY_W || late ? s : s - 1)) {
      const k = S.cut && S.cut.clubId === p.clubId && !S.cut.stay, io = S.tsNo === p.clubId;
      if (k || io) tsLibero(io && !k); else { t.u = s + tsDur(myClub(), ageNow()); }
    } if (S.cut && S.cut.stay) S.cut = null; delete S.tsNo; } catch (e) { console.error(e); }
  return r; }; }
// chi è legato per un'altra stagione non passa dalla conferma
{ const _yc = youthConfirm; youthConfirm = function () { const t = tsSync(); if (t && t.u > S.season) return; const r = _yc.apply(this, arguments); return r; }; }

/* ---------- anche tu puoi non rinnovare ---------- */
EVENTS.push({ k: 'ts_rinn', once: 999, when: () => false, def: 0, from: () => 'Settore giovanile — ' + myClub().name, t: 'Il tesseramento per l\'anno prossimo',
  prep: (c, d) => { const x = myClub(); return x ? Object.assign(d, { c: x.id, n: x.name, nat: tsNat(x), min: tsMinor() }) : null; },
  b: (c, d) => `${d.n} ti vuole anche la prossima stagione${d.min ? ' e ha preparato i moduli per te e per i tuoi genitori' : ''}. ${tsRule(d.nat)}`,
  o: [[(c, d) => d.nat === 'ITA' ? 'Rinnovo: resto qui' : 'Resto qui', (c, m) => ({ fid: 1, _r: `Firme fatte: anche l'anno prossimo giochi con ${m.data.n}.` })],
      ['Non rinnovo: dal 1° luglio cerco altro', (c, m) => { S.tsNo = m.data.c; tsCerca(2); return { fid: -8, _r: `Lo dici guardando negli occhi il responsabile. Fino al 30 giugno sei ancora un giocatore di ${m.data.n}, poi sei svincolato.` }; }]] });
function tsWeek() {
  const p = S.player; if (!trfPl()) return; const t = tsSync();
  if (S.week === 39 && t && t.u === S.season && !S.cut && !trfAcc() && ageNow() >= 12 && yearsFromBirth() < 19 && !(TS_R[tsNat(myClub())] || {}).perm) spawnEvent(EVENTS.find(e => e.k === 'ts_rinn'), {});
  if (tsGio() && !trfAcc() && (S.week >= JULY_W || S.week <= 36) && S.week % 2 === 0) tsCerca(1);
}

/* ---------- le proposte per un ragazzo senza squadra ---------- */
function tsCerca(n) {
  const p = S.player, o = ovr(), af = ageFloat(), has = id => S.msgs.some(m => m.type === 'offer' && m.state === 'open' && m.offer.clubId === id); if (openOffers().filter(m => m.type === 'offer').length >= 3) return [];
  const L = orCtx(orLand(), () => { const near = ytc().filter(x => x.id !== p.clubId && !has(x.id) && !trfNo(x.id) && cityDist(x, p) < 7), ok = near.filter(x => youthStrAt(x, af) <= o + 3).sort((a, b) => youthStrAt(b, af) - youthStrAt(a, af));
    return ok.length ? shuffle(ok.slice(0, 6)).slice(0, n) : near.sort((a, b) => a.youth - b.youth).slice(0, n); });   // qualcuno che ti fa giocare, vicino a casa, c'è sempre
  return L.filter(trfInvita);
}
{ const _go = genOffers; genOffers = function () { if (trfPl() && tsGio() && ageNow() < 16) return; return _go.apply(this, arguments); }; }   // prima dei 16 anni niente prime squadre
{ const _am = addMsg; addMsg = function (from, title, body, extra) {
  const o = extra && extra.type === 'offer' && extra.offer;
  if (o && o.kind === 'senior' && trfPl() && ageNow() < 18) {   // FIFA: da minorenni il contratto dura al massimo tre stagioni; sotto i 16 non si firma
    if (ageNow() < 16) return null;
    if (o.years > 3) { body = String(body).replace(new RegExp('\\b' + o.years + ' (anni|stagioni)'), '3 $1'); o.years = 3; }
  }
  if (title === 'Un anno senza squadra' && tsGio()) { from = 'Famiglia'; body = 'È passato quasi un anno da quando sei senza squadra. A casa nessuno ti mette fretta, ma le società qui intorno un posto per te lo trovano: guarda le proposte in Posta.'; }
  return _am.call(this, from, title, body, extra); }; }
{ const _ce = calendarEvents; calendarEvents = function () { const r = _ce.apply(this, arguments); try { tsWeek(); } catch (e) { console.error(e); } return r; }; }

/* ---------- quando si cambia, per i dilettanti: date dei regolamenti federali [mese, giorno] ---------- */
const TS_WIN = { AUT: [[7, 5], [7, 15], [1, 7], [2, 6]], CZE: [[7, 1], [9, 23], [1, 1], [3, 31]], CRO: [[6, 26], [9, 5], [1, 10], [2, 17]], GER: [[7, 1], [8, 31], [1, 1], [1, 31]] };
function tsSess(x) {
  const w = x.tier > 2 && TS_WIN[x.nat]; if (!w) return mkSess(x.tier); const a = curDate(), b = new Date(a); b.setDate(b.getDate() + 6); const L = [];
  for (let y = a.getFullYear(); y <= a.getFullYear() + 1; y++) for (const i of [2, 0]) L.push({ a: new Date(y, w[i][0] - 1, w[i][1], 12), b: new Date(y, w[i + 1][0] - 1, w[i + 1][1], 12) });
  const open = L.find(z => z.a <= b && z.b >= a) || null; return { open, next: L.find(z => z.a > b), free: !!open || mkSess(x.tier).free };
}
