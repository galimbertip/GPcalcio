/* V.0.74.0 — Proprietario e presidente: la stessa persona o due figure diverse.
   - Ogni società ha una proprietà. Nei club grandi spesso non coincide con il presidente (un fondo americano, una famiglia
     di industriali, un gruppo); scendendo di categoria quasi sempre il presidente è anche il padrone (il «patron»).
     La proprietà compare tra le persone della società, e da allenatore ci puoi parlare.
   - Le proprietà cambiano: a fine stagione qualche club viene venduto. Se è il tuo, cambia tutto: da calciatore arrivano
     ambizioni o tagli, da allenatore la nuova proprietà vuole conoscerti (e può volere un suo uomo), da DS può confermarti
     o sostituirti, da presidente nominato può revocarti.
   - Da presidente puoi essere il padrone (comprando le quote, come prima) oppure il presidente scelto da una proprietà:
     niente capitale tuo, uno stipendio, la proprietà mette i soldi (e ricapitalizza se si fida), ti dà obiettivi e a fine
     stagione ti giudica: conferma o revoca. La società non la puoi vendere: non è tua. */

function ownName(k, c) { return k === 'fondo' ? pick(['Atlas', 'Redwood', 'Bluestone', 'Harbor', 'Summit', 'Northgate']) + ' ' + pick(['Capital', 'Partners', 'Sports Group']) : k === 'pop' ? 'Azionariato popolare ' + c.name : k === 'cord' ? 'Cordata ' + pick(COGNOMI) + '-' + pick(COGNOMI) : k === 'grp' ? 'Gruppo ' + pick(COGNOMI) + ' ' + pick(['Holding', 'Industrie', 'S.p.A.']) : k === 'imp' ? pick(NOMI) + ' ' + pick(COGNOMI) : 'Famiglia ' + pick(COGNOMI); }
const OWN_T = { fondo: ['un fondo d\'investimento americano', 'amb'], fam: ['una famiglia di industriali', 'pru'], grp: ['un gruppo industriale', 'amb'], imp: ['un imprenditore', 'pru'], cord: ['una cordata di imprenditori locali', 'pru'], pop: ['l\'azionariato popolare dei tifosi', 'pas'] };
const OWN_CAR = { amb: 'ambiziosa: vuole crescere in fretta', pru: 'prudente: prima i conti', pas: 'passionale: prima la piazza' };
function ownSep(t) { return [0.7, 0.45, 0.25, 0.08, 0.05, 0.03, 0.02, 0.01, 0.01][clamp(t, 0, 8)]; }
function ownOf(cid) {
  const c = club(cid); if (!c) return null; if (c.parent != null && club(c.parent)) return ownOf(c.parent);
  if (!c.own) { const sep = R() < ownSep(c.nat ? 0 : c.tier); const k = sep ? (c.tier <= 1 ? pick(['fondo', 'fam', 'grp', 'fondo']) : pick(['imp', 'cord', 'grp', 'fam', 'pop'])) : null;
    c.own = sep ? { sep: 1, k, n: ownName(k, c), car: OWN_T[k][1], since: S.season - rint(0, 15) } : { sep: 0 }; }
  return c.own;
}
function ownLabel(o) { return o && o.sep ? `${o.n} (${OWN_T[o.k][0]})` : ''; }
function ownIsMe(cid) { const e = S.mode === 'exec' && S.exec, p = e && e.cl && e.cl.pres; return !!(p && e.job && e.job.clubId === cid && !p.own); }

/* ——— la proprietà tra le persone della società ——— */
FIG_R.prop = 'Proprietà';
{ const _fr = figRoles; figRoles = function (c) { const L = _fr.apply(this, arguments); try { const o = c && ownOf(c.id); if (o && o.sep && !ownIsMe(c.id)) return ['prop'].concat(L); } catch (x) {} return L; }; }
{ const _fo = figsOf; figsOf = function (cid) { const f = _fo.apply(this, arguments); try { const o = ownOf(cid); if (o && o.sep) { if (!f.prop || f.prop.on !== o.n) f.prop = Object.assign(figMake(club(cid), 'prop'), { n: o.n, on: o.n, job: OWN_T[o.k][0], since: o.since, car: o.car === 'amb' ? 'amb' : o.car === 'pas' ? 'pass' : 'avaro' }); } else if (f.prop) delete f.prop; } catch (x) {} return f; }; }
{ const _fh = figsHTML; figsHTML = function (cid) { let h = _fh.apply(this, arguments); try { const o = ownOf(cid); if (o && !o.sep) h = h.replace('<b>Presidente</b>', '<b>Presidente e proprietario</b>'); if (o && o.sep && o.k !== 'imp') h = h.replace(/(<b>Proprietà<\/b><\/td><td>[^<]*)<span class="mute">\d+ anni<\/span>/, '$1'); } catch (x) {} return h; }; }
FIG_ACT.prop = ['Incontro con la proprietà', 10];
{ const _fa = figAct; figAct = function (r) { if (r !== 'prop') return _fa.apply(this, arguments);
    const co = S.coach, j = co && co.job; if (!j || j.role !== 'capo') return ''; const c = club(j.clubId), o = ownOf(c.id), now = S.season * 60 + S.week; if (!o || !o.sep) return '';
    co.figCd = co.figCd || {}; if ((co.figCd.prop || 0) > now) return 'Ne avete parlato da poco'; co.figCd.prop = now + FIG_ACT.prop[1];
    const b = co.board, pos = b && b.exp && typeof teamPosition === 'function' ? teamPosition() : null, good = pos == null || !b.exp || pos <= b.exp; let txt;
    if (good) { if (b) b.conf = clamp(b.conf + 3, 0, 100); const m = co.cm; if (o.car === 'amb' && m && m.budget != null) { const add = Math.round((m.budget || 0) * 0.08 / 500) * 500; m.budget += add; txt = `«Ci piace quello che vediamo. Per gennaio ci sono altri ${eur(add)}: alziamo l'asticella.»`; } else txt = '«Continuate così. Noi ci siamo.» (fiducia della società +3)'; }
    else { if (b) b.conf = clamp(b.conf + (o.car === 'pas' ? 1 : -2), 0, 100); txt = o.car === 'pas' ? '«La piazza soffre, ma è con lei. Non molli.»' : '«Abbiamo investito per altri risultati. Il presidente sa cosa pensiamo.»'; }
    addMsg('Proprietà — ' + c.name, 'Incontro con la proprietà', txt); return 'Fatto: la risposta è in Posta'; }; }

/* ——— 2) le proprietà cambiano ——— */
function ownChange(cid, mine) {
  const c = club(cid), old = ownOf(cid), k = c.tier <= 1 ? pick(['fondo', 'grp', 'fam']) : pick(['imp', 'cord', 'grp', 'fam']);
  c.own = { sep: c.tier <= 2 || R() < 0.5 ? 1 : 0, k, n: ownName(k, c), car: OWN_T[k][1], since: S.season };
  if (!c.own.sep) c.own = { sep: 0, since: S.season };
  // la nuova proprietà sceglie il suo presidente (e a volte il suo DS)
  const F = S.figs && S.figs[cid]; if (F) { if (!(S.mode === 'exec' && S.exec.job && S.exec.job.clubId === cid && S.exec.job.role === 'pres')) F.pres = figMake(c, 'pres'); if (R() < 0.5 && F.ds && !(S.mode === 'exec' && S.exec.job && S.exec.job.clubId === cid && S.exec.job.role === 'ds')) F.ds = figMake(c, 'ds'); }
  const who = c.own.sep ? ownLabel(c.own) : 'un nuovo presidente-proprietario', amb = c.own.car === 'amb';
  if (amb) c.str = Math.round((c.str + 0.8) * 10) / 10;
  if (!mine) { if (OWN_L) OWN_L.push([c, `Il ${c.name} (${TIERS[c.tier].name}) passa a ${who}.${amb && c.tier <= 1 ? ' Si annunciano investimenti importanti.' : ''}`]); return; }
  const m = orgMine(); if (!m) return;
  if (m.role === 'player') { addMsg('Società — ' + c.name, 'Nuova proprietà', `Il club passa a ${who}. ${amb ? 'Promettono investimenti e una squadra più forte: chi non è all\'altezza rischia di partire.' : 'La parola d\'ordine è contenere i costi: niente spese folli.'}`); if (!amb && S.player.contract && S.player.contract.salary > 0) S.player.morale = clamp(S.player.morale - 2, 0, 100); return; }
  if (m.role === 'coach') { const b = S.coach.board; if (b) b.conf = 50; const ev = EVENTS.find(e => e.k === 'own_coach'); if (ev) spawnEvent(ev, { cn: c.name, who, amb: amb ? 1 : 0 }); return; }
  if (m.role === 'ds' || m.role === 'dt' || m.role === 'rsg' || m.role === 'oss' || m.role === 'rcf') { const keep = R() < 0.35 + (S.exec.rep || 0) / 200 + (S.exec.board ? (S.exec.board.conf - 50) / 150 : 0);
    if (keep) { if (S.exec.board) S.exec.board.conf = 55; addMsg('Proprietà — ' + c.name, 'Confermato dalla nuova proprietà', `${who} rileva il club e ti conferma: «Conosci la squadra meglio di chiunque. Ripartiamo da te.»`); }
    else { addMsg('Proprietà — ' + c.name, 'La nuova proprietà cambia', `${who} rileva il club e vuole persone sue. Ti ringraziano e ti liquidano il contratto.`); S.player.money += (S.exec.job.salary || 0) * 0.5; closeExecSeason('Nuova proprietà'); S.exec.job = null; S.exec.cl = null; S.exec.board = null; }
    return; }
  if (m.role === 'pres') { const p = S.exec.cl && S.exec.cl.pres; if (p && p.own) { addMsg('Proprietà — ' + c.name, 'Cambio di proprietà', `${who} compra il club. La nuova proprietà sceglie il suo presidente: grazie e arrivederci.`); S.player.money += (S.exec.job.salary || 0) * 0.5; closeExecSeason('Nuova proprietà'); S.exec.job = null; S.exec.cl = null; S.exec.board = null; } }
}
EVENTS.push({ k: 'own_coach', from: (c, d) => 'Proprietà — ' + d.cn, when: () => false, t: 'La nuova proprietà vuole conoscerti', def: 0,
  b: (c, d) => `Il club è passato a ${d.who}. I nuovi proprietari ti convocano: «Vogliamo capire il suo progetto.${d.amb ? ' Noi pensiamo in grande.' : ''}»`,
  o: [['Presento il mio progetto, con numeri e giovani', () => { const ok = R() < 0.45 + ((S.coach.attrs.mot || 10) + (S.coach.attrs.let || 10)) / 80; return { _r: ok ? 'Li hai convinti: «Andiamo avanti con lei.»' + (typeof orgFx === 'function' ? orgFx({ conf: 12 }) : '') : '«Ci pensiamo.» Il clima resta freddo.' + (typeof orgFx === 'function' ? orgFx({ conf: -6 }) : '') }; }],
      ['Chiedo investimenti per competere', (c, m) => ({ _r: m.data.amb ? 'Musica per le loro orecchie: «È quello che volevamo sentire.»' + (typeof orgFx === 'function' ? orgFx({ conf: 8 }) : '') : '«Prima i conti, mister.» Partenza in salita.' + (typeof orgFx === 'function' ? orgFx({ conf: -8 }) : '') })],
      ['Dico che i risultati parleranno per me', () => ({ _r: 'Rispettano la sicurezza, ma vogliono vederla in campo.' })]] });
/* V.0.160.0: un solo sistema per tutti i cambi di proprietà. Chi ha appena comprato non rivende prima di cinque stagioni (tre se il club
   è in crisi); fra A e B circa due o tre passaggi l'anno, come nella realtà, molti meno fra i dilettanti. La notizia è una sola a stagione
   e parla dei club importanti e di quelli del tuo campionato. */
let OWN_L = null;
const OWN_P = [0.04, 0.045, 0.045, 0.012, 0.007, 0.005, 0.004, 0.003, 0.003];
function ownAnni(c) { return c.own && c.own.since != null ? S.season - c.own.since : 99; }
function ownCrisi(c) { return c.tier <= 2 ? 0.7 : c.tier === 3 ? 0.5 : 0.12; }
function ownSeasonWeek() {
  if (S.week !== END_WEEK + 2 || S.ownS === S.season) return; S.ownS = S.season;
  const q = new Set(S.ownQ || []); S.ownQ = []; OWN_L = [];
  const m = orgMine(), mineId = m ? (club(m.cid) && club(m.cid).parent != null ? club(m.cid).parent : m.cid) : null;
  itc().filter(c => c.parent == null).forEach(c => { if (ownIsMe(c.id)) return; const cr = q.has(c.id), y = ownAnni(c); if (cr ? y >= 3 : y >= 5 && R() < OWN_P[clamp(c.tier, 0, 8)]) ownChange(c.id, c.id === mineId); });
  const L = OWN_L; OWN_L = null; const mc = mineId != null ? club(mineId) : null, cm = mc && S.comps.find(x => x.kind === 'senior' && x.teams.includes(mc.id));
  const T = L.filter(([c]) => c.tier <= 1 || (mc && c.tier <= 2 && mc.tier <= 2) || (cm && cm.teams.includes(c.id))).sort((a, b) => a[0].tier - b[0].tier).slice(0, 8);
  if (T.length) addMsg('Notizie', T.length === 1 ? 'Il ' + T[0][0].name + ' cambia proprietà' : 'Cambi di proprietà', T.length === 1 ? T[0][1] : 'Le società che in estate passano di mano:\n' + T.map(x => '• ' + x[1]).join('\n'));
}
{ const _vw = vitaWeek; vitaWeek = function () { const r = _vw.apply(this, arguments); try { ownSeasonWeek(); } catch (x) { console.error(x); } return r; }; }

/* ——— 3) il presidente scelto dalla proprietà ——— */
function presOwnSal(t) { return [900000, 220000, 70000, 25000, 9000, 4000, 1500, 600, 300][clamp(t, 0, 8)]; }
{ const _po = presOffer; presOffer = function () { const r = _po.apply(this, arguments); try { const e = S.exec; if (!e || (e.job && e.job.role === 'pres') || e.rep < 20 || R() > 0.03) return r;
      const maxT = e.rep >= 70 ? 0 : e.rep >= 55 ? 1 : e.rep >= 40 ? 2 : e.rep >= 28 ? 3 : 4;
      const L = itc().filter(c => c.parent == null && c.tier >= maxT && c.tier <= maxT + 2 && ownOf(c.id).sep && (!e.job || c.id !== e.job.clubId)); if (!L.length) return r; const c = pick(L), o = ownOf(c.id), sal = presOwnSal(c.tier);
      addMsg('Proprietà — ' + c.name, 'Ti vogliono come presidente del ' + c.name, `${o.n} (${OWN_T[o.k][0]}, proprietà ${OWN_CAR[o.car]}) cerca un presidente per il ${c.name} (${lgName(c)}). Non devi comprare niente: i soldi li mette la proprietà, tu guidi il club. Stipendio ${eur(sal)} a stagione. A fine stagione si fanno i conti: obiettivi e bilancio.`,
        { type: 'pres', state: 'open', opts: [['Accetto', 'take'], ['No, grazie', 'no']], data: { cid: c.id, price: 0, debt: 0, own: 1, sal }, exp: Math.min(52, S.week + 3) }); } catch (x) { console.error(x); } return r; }; }
{ const _pt = presTake; presTake = function (m) { const d = m.data; if (!d || !d.own) return _pt.apply(this, arguments);
    const e = S.exec; if (e.job) closeExecSeason('Lasciato per la presidenza'); m.state = 'accepted';
    const c = club(d.cid), o = ownOf(d.cid), cash = Math.round(presR(c) * rnd(0.02, 0.12) / 1000) * 1000;
    presStart(d.cid, 0, cash, 'nomina'); e.job.salary = d.sal; const p = P_(); p.own = { n: o.n, k: o.k, car: o.car, conf: 60, sal: d.sal };
    if (o.car === 'amb') p.mb = Math.round(p.mb * 1.4 / 1000) * 1000; if (o.car === 'pru') p.tetto = Math.min(p.tetto, 0.6);
    addMsg('Proprietà — ' + c.name, 'Benvenuto, presidente', `${o.n}: «Il club lo guida lei. Noi mettiamo i mezzi e vogliamo risultati: ${OBJ_L[p.obj].toLowerCase()}, e i conti in ordine. A fine stagione ci vediamo.» (proprietà ${OWN_CAR[o.car]})`);
    return 'Sei il presidente del ' + c.name; }; }
// i soldi li mette la proprietà, lo stipendio lo paga il club
{ const _pw = presWeek; presWeek = function () { const r = _pw.apply(this, arguments); try { const p = P_(); if (!p || !p.own) return r; const c = club(presCid()), o = p.own;
      S.player.money += o.sal / 52; presBook('st', -o.sal / 52);
      if (p.cash < -p.R * 0.08 && !o.recW || p.cash < -p.R * 0.08 && bondNow() - o.recW > 26) { o.recW = bondNow();
        if (o.conf >= 45) { const add = Math.round(p.R * 0.15 / 1000) * 1000; presBook('ct', add); o.conf = clamp(o.conf - 6, 0, 100); addMsg('Proprietà — ' + c.name, 'La proprietà ricapitalizza', `${o.n} versa ${eur(add)} per coprire il rosso. «Ma non diventi un'abitudine.» (fiducia della proprietà -6)`); }
        else { o.conf = clamp(o.conf - 10, 0, 100); addMsg('Proprietà — ' + c.name, 'La proprietà non copre più', `${o.n}: «Non mettiamo altri soldi. Rientri lei, o a fine stagione ne parliamo.» (fiducia della proprietà -10)`); } } } catch (x) { console.error(x); } return r; }; }
{ const _se = presSeasonEnd; presSeasonEnd = function () { const p = P_(), pos = p ? posNow() : 0, exp = p ? presExpPos() : 0, c = p ? club(presCid()) : null; const r = _se.apply(this, arguments);
    try { if (p && p.own) { const o = p.own, h = p.hist[0] || {}, prom = pos === 1 && c.tier > 0, d = (exp - pos) * 3 + (h.tot > 0 ? 5 : -6) + (prom ? 15 : 0) + (o.car === 'pas' ? (p.fans - 55) / 5 : 0);
        o.conf = clamp(o.conf + d, 0, 100);
        if (o.conf < 30) { addMsg('Proprietà — ' + c.name, 'Presidenza revocata', `${o.n}: «Obiettivi mancati e conti che non tornano. Grazie del lavoro, ma cambiamo.» Lasci la presidenza del ${c.name}.`); S.exec.rep = clamp(S.exec.rep - 4, 0, 100); closeExecSeason('Revocato dalla proprietà'); S.exec.job = null; S.exec.cl = null; S.exec.board = null; }
        else addMsg('Proprietà — ' + c.name, 'La proprietà ti conferma', `${o.n}: «${o.conf >= 70 ? 'Ottima stagione: andiamo avanti insieme, con più ambizione.' : 'Si può fare meglio, ma andiamo avanti.'}» (fiducia della proprietà ${Math.round(o.conf)})`); } } catch (x) { console.error(x); } return r; }; }
// non è tua: non la puoi vendere
{ const _ps = presSell; presSell = function (v) { const p = P_(); if (p && p.own) { const c = club(presCid()); closeExecSeason('Dimissioni'); addMsg('Proprietà — ' + c.name, 'Dimissioni accettate', `${p.own.n} prende atto delle tue dimissioni. Il club non era tuo: non c'è niente da vendere.`); S.exec.job = null; S.exec.cl = null; S.exec.board = null; return 'Ti sei dimesso'; } return _ps.apply(this, arguments); }; }
// nel bilancio: chi è il padrone
if (typeof XVIEWS !== 'undefined' && XVIEWS.bilancio) { const _xb = XVIEWS.bilancio; XVIEWS.bilancio = function () { let h = _xb.apply(this, arguments); try { const p = P_(); if (!p) return h; const line = p.own ? `<div class="card" style="grid-column:1/-1"><h3>La proprietà</h3><p style="margin:4px 0"><b>${esc(p.own.n)}</b> · ${esc(OWN_T[p.own.k][0])} · ${esc(OWN_CAR[p.own.car])}</p><div class="kv"><span>Fiducia nel presidente</span><span>${confBar(Math.round(p.own.conf))}</span><span>Il tuo stipendio</span><span>${eur(p.own.sal)} a stagione (lo paga il club)</span></div><p class="mute" style="font-size:.8rem">I soldi li mette la proprietà: se il conto va troppo in rosso può ricapitalizzare, se si fida. A fine stagione conferma o revoca. Non puoi vendere il club: puoi solo dimetterti.</p></div>` : `<div class="card" style="grid-column:1/-1"><p style="margin:0"><b>Sei presidente e proprietario</b>: i soldi sono tuoi, le decisioni pure. Puoi vendere quando vuoi.</p></div>`;
      const i = h.indexOf('>') + 1; return h.slice(0, i) + line + h.slice(i); } catch (x) { return h; } }; }
