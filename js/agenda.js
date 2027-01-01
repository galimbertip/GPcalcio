/* V.0.67.0 — L'agenda: un solo calendario per lavoro e vita.
   Prima ogni evento si faceva i conti da solo («alla prossima sosta», «domenica c'è la partita») e sbagliava con il CT,
   con chi è senza squadra, con chi gioca le coppe o il Boxing Day. Adesso tutti chiedono all'agenda:
   - agState(w): cosa fai nella settimana w (partita, nazionale, libero) e perché;
   - agNextFree(): il primo weekend davvero libero, detto a parole («questo weekend», «alla sosta di ottobre», «a Natale»);
   - le feste (Natale, Capodanno, Pasqua, Ferragosto) arrivano quando cadono e si incastrano con le partite;
   - le attività con i parenti lontani propongono una data vera, non una sosta che per te non esiste. */
const AG_MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
function agDate(w) { return weekDate(S.season, w); }
function agMonth(w) { const d = agDate(w); d.setDate(d.getDate() + 6); return AG_MESI[d.getMonth()]; }
function agWeekOf(d) { const s0 = seasonStart(S.season); return Math.floor((d - s0) / 864e5 / 7) + 1; }
function agEaster(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return new Date(y, mo - 1, da); }
function agFestaW() { const y = S.season; return { natale: agWeekOf(new Date(y, 11, 24)), capodanno: agWeekOf(new Date(y, 11, 31)), pasqua: agWeekOf(agEaster(y + 1)) , ferragosto: agWeekOf(new Date(y + 1, 7, 15)) }; }

// è nel giro della nazionale (giocatore): convocato nell'ultimo anno
function agConvLikely() { const p = S.player; return !!(p && p.convS && bondNow() - p.convS <= 52); }
{ const _am = addMsg; addMsg = function (from, title) { try { if (vitaWho() === 'player' && /^(FIGC|Federazione)| — (Under \d\d|Nazionale maggiore)$/.test(from || '') && /^Convocat/.test(title || '')) S.player.convS = bondNow(); } catch (x) {} return _am.apply(this, arguments); }; }

function agComp() {
  const who = vitaWho(), cid = typeof myClubNow === 'function' ? myClubNow() : null; if (cid == null) return null;
  if (who === 'player' && S.player.status === 'youth') return S.youth && S.youth.weeks ? S.youth : null;
  try { return compOfClub(cid) || null; } catch (x) { return null; }
}
function agState(w) {
  if (w == null) w = S.week;
  const who = vitaWho(), r = { w, work: vitaWork(), match: false, mid: false, nt: false, summer: w > END_WEEK || w < 1, why: '' };
  if (who === 'player' && S.player.status === 'retired') r.work = false;
  if (who === 'coach' && S.coach) {
    if (S.coach.ct && (NT_WIN.includes(w) || (typeof NT_TOUR_W !== 'undefined' && NT_TOUR_W.includes(w) && agTourMine()))) { r.nt = true; r.why = 'sei in ritiro con la nazionale'; }
    if (S.coach.u21 && (NT_WIN.includes(w) || (typeof yBusy === 'function' && yBusy(w)))) { r.nt = true; r.why = 'sei in ritiro con l\'' + (typeof ycName === 'function' ? ycName(S.coach.u21.cat || 21) : 'Under 21'); }
  }
  if (who === 'player' && r.work && agConvLikely() && NT_WIN.includes(w)) { r.nt = true; r.why = 'probabilmente sarai convocato in nazionale'; }
  const cm = r.work ? agComp() : null;
  if (cm && cm.weeks) { r.match = cm.weeks.some(x => x === w); r.mid = cm.weeks.some(x => x === w - 0.5); }
  else if (r.work && (S.coach && S.coach.job || S.exec && S.exec.job || who === 'player' && (myClubNow() != null || S.player.disc))) r.match = w >= 2 && w < END_WEEK && !XMAS_W.includes(w) && !NT_WIN.includes(w);
  if (r.match && !r.why) r.why = who === 'exec' || who === 'pres' ? 'domenica c\'è la partita della squadra' : 'domenica c\'è la partita';
  r.busy = r.match || r.nt;
  r.free = !r.busy;
  return r;
}
function agTourMine() { try { const t = S.coach.ct, N = S.nat; return !!(t && N && N.tour && N.tour.some(x => x.teams && x.teams.includes(t.c) && !x.done)); } catch (x) { return false; } }
// il primo weekend libero da questa settimana (compresa) in avanti
function agNextFree(from) {
  if (from == null) from = S.week;
  if (!vitaWork()) return { w: from, now: true, txt: 'questo weekend', when: 'questo weekend' };
  for (let w = from; w <= from + 30; w++) {
    const ww = w > 52 ? w - 52 : w, st = agState(ww); if (!st.free) continue;
    let txt;
    if (ww === S.week) txt = 'questo weekend';
    else if (ww === S.week + 1) txt = 'il prossimo weekend';
    else if (NT_WIN.includes(ww)) txt = 'alla sosta per le nazionali di ' + agMonth(ww);
    else if (XMAS_W.includes(ww)) txt = 'durante le feste di Natale';
    else if (ww > END_WEEK || w > 52) txt = 'quest\'estate, a campionato finito';
    else { const d = agDate(ww); d.setDate(d.getDate() + 5); txt = 'il weekend del ' + d.getDate() + ' ' + AG_MESI[d.getMonth()]; }
    return { w: ww, now: ww === S.week, txt, when: txt };
  }
  return { w: from + 4, now: false, txt: 'appena avrai un weekend libero', when: 'appena avrai un weekend libero' };
}
function agCap(s) { return s ? s[0].toUpperCase() + s.slice(1) : s; }

// la domenica impegnata adesso la decide l'agenda (anche CT, dirigenti, futsal, soste e Natale)
vitaSunBusy = function () { const st = agState(); return st.work && st.busy ? 1 : 0; };

/* Le frasi fisse sulle soste diventano la data vera */
function agFix(t) {
  if (typeof t !== 'string' || !/sosta/.test(t)) return t;
  const nf = agNextFree(S.week + 1), q = nf.txt;
  return t.replace(/Un weekend da loro alla prossima sosta/g, 'Un weekend da loro ' + q)
    .replace(/La prima domenica di sosta/g, agCap(q))
    .replace(/Fatela alla prossima sosta: torno apposta/g, 'Fatela ' + q + ': torno apposta')
    .replace(/Allora alla sosta\./g, 'Allora ' + q + '.')
    .replace(/alla prossima sosta/g, q);
}
// weekend senza partita (sosta, CT fuori dalle finestre, Natale libero): spariscono partite e stadio dai testi
const AG_NOMATCH = [[/Vengo alla partita e poi mi porti/g, 'Mi porti'], [/Ti ospito io: ti aspetto allo stadio/g, 'Ti ospito io: ti vengo a prendere'], [/,? ?ma c'è la partita la domenica/g, ''], [/ ?Domenica mattina però c'è la partita\./g, ''], [/ ?Il giorno dopo però c'è la partita\./g, ''], [/ ?Domenica c'è la partita\./g, ''], [/: domani c'è la partita/g, '']];
function agNoMatch(t) { if (typeof t !== 'string') return t; AG_NOMATCH.forEach(([a, b]) => { t = t.replace(a, b); }); return t; }
// in ritiro con la nazionale non si fanno pranzi, visite e cene: l'invito arriva per il primo weekend libero
const AG_AWAY = /^(va_stadio|va_stadioF|va_pranzo|va_rimpatriataF|v_suoceri|va_cena)$/;
{ const _se = spawnEvent; spawnEvent = function (ev, data) {
    let st = null; try { st = agState(); } catch (x) {}
    if (ev && st && st.nt && AG_AWAY.test(ev.k)) return false;
    const r = _se.apply(this, arguments);
    if (r) { const m = S.msgs.find(z => z.ev === (ev && ev.k) && z.state === 'open'); if (m && !m.agf) { m.agf = 1; const nm = st && st.work && !st.match && /^(v_|va_|tl_|md_|cx_)/.test(ev.k || ''), f = t => { t = agFix(t); return nm ? agNoMatch(t) : t; }; m.title = f(m.title); m.body = f(m.body); if (m.opts) m.opts = m.opts.map(f); } }
    return r; }; }
{ const _re = resolveEvent; resolveEvent = function (id) { const r = _re.apply(this, arguments); const m = S.msgs.find(z => z.id === id); if (m && m.agf && typeof m.res === 'string') { m.res = agFix(m.res); return typeof r === 'string' ? agFix(r) : r; } return r; }; }

/* ——— Le feste ——— */
// V.0.144.0: la famiglia di casa è chi vive con te (conviventi, sposati, figli); una fidanzata o un fidanzato ha la sua casa
function agNucleo() { const v = V(), p = v.partner, pa = p && !p.dist && (p.conv || p.sp) ? p : null, k = v.figli.filter(f => vitaAge(f.b) >= 0 && vitaAge(f.b) <= 25 && (typeof lgConTe !== 'function' || lgConTe(f, 1))); return { pa, k }; }
function agNucleoTxt() { const { pa, k } = agNucleo(), kids = k.length === 1 ? k[0].n : k.length ? 'i bambini' : ''; return [pa ? pa.n : '', kids].filter(Boolean).join(' e '); }
function agParents() { return (VF().fam.gen || []).filter(g => (g.id === 'pa' || g.id === 'ma') && vaAge(g.nato) < 95); }
function agKidsUp(n) { agNucleo().k.forEach(f => { f.v = clamp(kidV(f) + n, 0, 100); f.lc = bondNow(); }); }
function agParUp(n) { agParents().forEach(g => { g.v = clamp(g.v + n, 0, 100); g.lc = bondNow(); }); }
function agFrUp(n) { (VF().fam.fr || []).forEach(g => { g.v = clamp(g.v + n, 0, 100); g.lc = bondNow(); }); }
function agFriendsUp(n) { (VF().amici || []).filter(a => !a.lontano).forEach(a => { a.v = clamp(a.v + n, 0, 100); a.lc = bondNow(); }); }
function agParTrip() { const km = vaParFar() ? vgKm(vgHomeTown()) : 0; return { km, trip: vgTrip(km), far: km > 60 }; }

function agFestaData(kind) {
  const st = agState(), nxt = agState(S.week + 1), { pa, k } = agNucleo(), par = agParents(), pt = agParTrip();
  const play = kind === 'capodanno' ? nxt.match || st.match : st.match;
  return { play, nt: st.nt, pa: pa ? pa.n : '', kids: k.length, pic: k.filter(f => vitaAge(f.b) <= 11).length, nucleo: agNucleoTxt(), fid: !pa && V().partner && !V().partner.fq ? V().partner.n : '', gio: typeof lgCasa === 'function' && /^(miei|conv)$/.test(lgCasa().k) ? lgCasa().k : '', par: par.length, far: pt.far, km: pt.km, trip: pt.trip, city: vgHomeTown().city, who: vitaWho() };
}
function agMatchLine(d, kind) {
  if (d.nt) return '\n\nQuesta settimana sei in ritiro con la nazionale: vale la pena sapere che gli orari li decide la federazione.';
  if (!d.play) return '';
  return kind === 'natale' ? '\n\nSotto le feste si gioca: la mattina di Natale c\'è l\'allenamento e il giorno dopo si va in ritiro.' : kind === 'capodanno' ? '\n\nA inizio gennaio si torna in campo: il cenone sì, l\'alba no.' : kind === 'pasqua' ? '\n\nNel weekend di Pasqua c\'è la partita.' : '';
}
EVENTS.push(
  { k: 'fe_natale', from: 'Famiglia', when: () => false, once: 99,
    t: () => 'Natale: dove lo passiamo?',
    b: (c, d) => (d.nucleo ? `${d.pa ? d.pa + ': «' : '«'}Allora, questo Natale? ${d.pic > 1 ? 'I bambini contano i giorni. ' : d.pic ? 'In casa c\'è chi conta i giorni. ' : ''}${d.par ? (d.far ? `I tuoi ci aspettano ${aCity(d.city)}, ma sono ${d.km >= 1500 ? 'lontanissimi' : d.km + ' km'}.` : 'I tuoi ci aspettano per la Vigilia.') : ''}»` : `${d.par ? (d.far ? `La mamma ha chiamato: «Torni ${aCity(d.city)} per Natale, vero?»` : 'La mamma ha già deciso il menù della Vigilia.') : 'Natale si avvicina, e la casa è silenziosa.'}${d.fid ? ` E ${d.fid} ti ha chiesto se il pomeriggio vi vedete.` : ''}`) + agMatchLine(d, 'natale'),
    o: [[(c, d) => d.nucleo ? 'A casa nostra, solo noi' : d.fid ? (d.far && (d.play || d.nt) ? `Una videochiamata a casa, poi il pomeriggio con ${d.fid}` : `Pranzo con i miei${d.par ? '' : ' amici'}, il pomeriggio da ${d.fid}`) : 'Con gli amici di sempre', (c, m) => { const d = m.data; if (!d.nucleo && d.fid) { agParUp(d.par ? 4 : 0); if (d.far && (d.play || d.nt)) return vitaFx({ v: 7, ser: 4, money: -40, _r: `La mamma in videochiamata, la tavolata intera che saluta. Poi due ore con ${d.fid}, un pacchetto e una cioccolata calda.` }); return vitaFx({ v: 7, ser: 5, money: -(40 + (d.far && d.par ? d.trip.c : 0)), _r: `Il pranzo ${d.par ? 'dai tuoi' : 'con gli amici'}, poi una corsa a casa di ${d.fid} con un pacchetto in tasca. A cena ti hanno tenuto da parte il pandoro.` }); } if (d.nucleo) { agKidsUp(8); agParUp(d.par ? -3 : 0); return vitaFx({ v: 7, ser: 6, money: -(150 + d.kids * 80), _r: d.kids ? 'Albero storto, tombola e i regali aperti alle otto del mattino. È il vostro Natale.' : 'Albero storto, una cena in due e i regali scartati a mezzanotte. È il vostro Natale.' }); } agFriendsUp(6); return vitaFx({ ser: 3, money: d.gio ? -30 : -80, _r: 'Una tavolata di amici, tutti un po\' lontani da casa: un Natale diverso, ma non da soli.' }); }],
        [(c, d) => !d.par ? 'Una cena tranquilla e il telefono acceso' : d.play || d.nt ? (d.far ? 'Una videochiamata lunga con i miei, poi si recupera' : 'La Vigilia dai miei, poi di corsa in ritiro') : d.far ? `Dai miei, tutti insieme (${d.trip.t})` : 'Vigilia e pranzo dai miei, tutti insieme', (c, m) => { const d = m.data; if (!d.par) return vitaFx({ ser: -2, _r: 'Il panettone, un film e qualche messaggio di auguri. Va bene così, quest\'anno.' }); if ((d.play || d.nt) && d.far) { agParUp(2); return vitaFx({ v: 1, ser: 1, _r: 'Mezz\'ora di videochiamata con tutta la tavola dei tuoi davanti allo schermo. La mamma piange un po\'.' }); } agParUp(9); agFrUp(4); agKidsUp(5); return vitaFx({ v: d.nucleo ? 3 : 0, ser: 5, money: -((d.far ? d.trip.c * (1 + (d.pa ? 1 : 0) + d.kids) : 0) + (d.gio ? 30 : 120)), cond: d.play && !d.far ? -2 : d.far ? d.trip.f : 0, _r: 'Tre generazioni allo stesso tavolo, il papà che taglia il cappone e i cugini che non si vedevano da un anno.' }); }],
        [(c, d) => d.par && d.nucleo ? 'Invitiamo tutti da noi' : d.gio ? 'Mi alleno anche a Natale' : 'Lavoro anche a Natale', (c, m) => { const d = m.data; if (d.par && d.nucleo) { agParUp(7); agFrUp(5); agKidsUp(6); return vitaFx({ v: d.far ? -2 : 3, ser: 3, money: -(250 + d.kids * 80), _r: `Casa piena, ${d.pa || 'tutti'} ai fornelli dalle sei del mattino. Stanchi morti, ma è stato bello.` }); } agParUp(-4); if (d.gio) return vitaFx({ v: -2, ser: -1, fid: 2, cond: 1, _r: 'Una corsa la mattina di Natale, con la nebbia e nessuno in giro. A pranzo arrivi tardi e la mamma ti guarda storto.' }); return vitaFx({ v: -4, ser: -3, conf: 2, morale: 1, _r: 'Video delle partite e telefono sempre in mano. In società apprezzano, a casa un po\' meno.' }); }]] },
  { k: 'fe_capo', from: 'Amici', when: () => false, once: 99,
    t: () => 'Capodanno',
    b: (c, d) => `Gli amici: «Cenone e veglione? Abbiamo prenotato un locale, manchi solo tu${d.pa || d.fid ? ' (porta ' + (d.pa || d.fid) + ')' : ''}.»` + agMatchLine(d, 'capodanno'),
    o: [['Festa fino all\'alba', (c, m) => { const d = m.data; agFriendsUp(7); return vitaFx({ ser: 5, v: d.pa || d.fid ? 3 : 0, money: d.gio ? -50 : -120, cond: d.play ? -4 : -1, fid: d.play ? -3 : 0, _r: d.play ? 'Bellissimo, ma il 2 gennaio in allenamento le gambe non giravano. E qualcuno se n\'è accorto.' : 'Brindisi, botti e a letto alle cinque. Si comincia l\'anno col sorriso.' }); }],
        [(c, d) => d.kids ? 'Cenone a casa, in famiglia' : d.pa ? `Cenone a casa, io e ${d.pa}` : d.gio && d.par ? (d.far ? 'Cenone con i compagni del convitto e poi a letto' : 'Cenone con i miei e poi a letto') : 'Cenone e poi a letto', (c, m) => { const d = m.data; agKidsUp(5); agFriendsUp(-1); if (d.gio && d.par) agParUp(d.far ? 1 : 3); return vitaFx({ v: d.pa ? 5 : 0, ser: 4, money: d.gio ? 0 : -60, _r: d.gio && d.par ? `${d.far ? 'Lenticchie della mensa, tombola in sala comune e la videochiamata a casa.' : 'Lenticchie, tombola e il papà che si addormenta prima di mezzanotte.'}${d.fid ? ' A mezzanotte in punto il primo messaggio è per ' + d.fid + '.' : ''}` : !d.kids && d.pa ? 'Lenticchie, un film e il brindisi in balcone, voi due.' : d.nucleo ? 'Lenticchie, il conto alla rovescia in pigiama e ' + (d.pic ? (d.pic > 1 ? 'i bambini addormentati' : 'chi si addormenta') + ' sul divano prima di mezzanotte.' : 'gli auguri a mezzanotte, tutti in casa.') : 'Il brindisi davanti alla tv, poi a letto presto: il primo gennaio sei l\'unico sveglio.' }); }],
        [(c, d) => d.play ? 'A letto presto: c\'è la partita' : 'Un brindisi veloce e via', (c, m) => { const d = m.data; agFriendsUp(-3); return vitaFx({ ser: 1, cond: d.play ? 1 : 0, fid: d.play ? 2 : 0, _r: d.play ? 'Mezzanotte con un bicchiere d\'acqua. All\'allenamento del 2 eri il più fresco di tutti.' : 'Un brindisi, gli auguri e a mezzanotte e mezza sei già a casa.' }); }]] },
  { k: 'fe_pasqua', from: 'Famiglia', when: () => false, once: 99,
    t: () => 'Pasqua e Pasquetta',
    b: (c, d) => `${d.pa ? d.pa + ': «' : (d.par ? 'La mamma: «' : '«')}${d.par && !d.far ? 'Pranzo di Pasqua dai tuoi, e Pasquetta?' : 'Che facciamo a Pasqua? E a Pasquetta una gita fuori porta?'}${d.pic ? ' E un uovo di cioccolato grande, mi raccomando.' : ''}»` + agMatchLine(d, 'pasqua'),
    o: [[(c, d) => d.play || d.nt ? 'Pranzo di Pasqua veloce, poi lavoro' : 'Pasquetta al lago con gli amici', (c, m) => { const d = m.data; if (d.play || d.nt) { agKidsUp(2); return vitaFx({ v: 1, ser: 1, _r: 'Uova di cioccolato aperte in fretta, poi il borsone. Pasquetta la fanno senza di te.' }); } agFriendsUp(6); agKidsUp(5); return vitaFx({ v: d.pa ? 4 : 0, ser: 5, money: -50, _r: 'Grigliata, pallone e il primo sole caldo dell\'anno. Una giornata semplice.' }); }],
        [(c, d) => d.par && !d.far ? 'Tutti dai miei' : d.par ? 'Una videochiamata ai miei' : 'Una giornata tranquilla a casa', (c, m) => { const d = m.data; if (d.par && !d.far) { agParUp(7); agFrUp(3); agKidsUp(4); return vitaFx({ v: d.pa ? 2 : 0, ser: 4, money: -40, _r: 'Agnello, colomba e ' + (d.pic ? 'la nonna che nasconde le uova in giardino.' : 'la mamma che ti riempie il piatto due volte.') }); } agParUp(d.par ? 2 : 0); return vitaFx({ ser: 2, _r: 'Una Pasqua lenta: colazione lunga, una passeggiata e niente sveglia.' }); }]] },
  { k: 'fe_ago', from: 'Famiglia', when: () => false, once: 99,
    t: () => 'Ferragosto',
    b: (c, d) => (d.who === 'player' || d.who === 'coach') && vitaWork() ? 'Ferragosto cade in pieno precampionato: amichevoli, doppie sedute e la squadra in ritiro. A casa chiedono almeno un giorno.' : `Ferragosto: mezza Italia al mare.${d.nucleo ? ' ' + d.nucleo + (d.kids || d.pa && d.kids ? ' ti guardano' : ' ti guarda') + ' con la borsa già pronta.' : ''}`,
    o: [[(c, d) => vitaWork() && (d.who === 'player' || d.who === 'coach') ? 'Un giorno al mare, il permesso lo chiedo' : 'Mare, ombrellone e anguria', (c, m) => { const d = m.data; agKidsUp(6); agFriendsUp(3); return vitaFx({ v: d.pa ? 5 : 0, ser: 5, money: -80, fid: vitaWork() && d.who === 'player' ? -1 : 0, _r: 'Sabbia ovunque, un tuffo all\'ora di pranzo e il tramonto sul bagnasciuga.' }); }],
        ['Resto in città', (c, m) => vitaFx({ ser: 1, fid: vitaWork() && m.data.who === 'player' ? 1 : 0, _r: 'Città vuota, aria condizionata e silenzio. Non è male nemmeno così.' })]] }
);
function agFesteWeek() {
  const v = V(); if (ageNow() < 18) return; if (vitaWho() === 'player' && S.player.status === 'retired' && S.mode === 'player') return;
  const F = agFestaW(), ky = S.season; v.fe = v.fe || {};
  const go = (kind, k) => { if (S.week !== F[kind] || v.fe[kind] === ky) return; v.fe[kind] = ky; const ev = EVENTS.find(e => e.k === k); if (ev) spawnEvent(ev, agFestaData(kind)); };
  go('natale', 'fe_natale'); go('capodanno', 'fe_capo'); go('pasqua', 'fe_pasqua'); if (F.ferragosto > END_WEEK) go('ferragosto', 'fe_ago');
}
{ const _vw = vitaWeek; vitaWeek = function () { const r = _vw.apply(this, arguments); try { agFesteWeek(); } catch (x) { console.error(x); } return r; }; }

/* Vacanze e viaggi: si fanno quando sei davvero libero (estate, feste senza partite, Pasqua, o quando non lavori) */
function agHoliday() { const st = agState(), pq = agFestaW().pasqua; return !st.work || S.week > END_WEEK || S.week <= 1 || st.free && (XMAS_W.includes(S.week) || Math.abs(S.week - pq) <= 1); }
famHoliday = agHoliday;
