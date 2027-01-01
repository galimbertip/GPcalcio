/* GPverse · Novanta — fiamme (V.0.166.0): quando sei impegnato e arriva qualcun altro, da una parte o dall'altra.
   Tu che ci provi (pulsante in Vita), un ex che torna o che cerchi tu, chi ti chiede di scegliere, e chi ci prova con la persona che ami.
   Solo fra maggiorenni, testi sobri, in tutte le modalità. Usa gli stati di tentazioni.js: v.flt (messaggi), v.tra (tradimento taciuto; qui anche
   ex = è un ex, st = storia che continua, sc = ha chiesto di scegliere, det = lo ha detto a chi ami). v.avv = chi ci prova con chi ami {ty, id, n, g, at, k}.
   «I momenti difficili» (v.mmo) regolano anche questi: da spenti resta solo ciò che cerchi tu. Prova: node tests/fiamme.js */
'use strict';
const ffLui = g => vitaPn(g).a;
function ffDove(pa) { return pa.conv && !pa.dist ? `${pa.n} è nella stanza accanto` : `${pa.n} ti ha appena scritto «buonanotte»`; }
function ffCasa() { const pa = V().partner; return pa && pa.conv ? 'a casa' : 'a cena'; }
function ffGusto(g) { const c = V().cerca; return c === 'b' || c === g; }
function ffExOk(x) { const pa = V().partner; return !!x && !!x.g && !x.rg && !x.nt && x.eta != null && x.fine != null && lgAge(x) >= 18 && ffGusto(x.g) && !(pa && pa.n === x.n); }
function ffEx(n) { const x = lgExBy(n); return x && x.g ? x : null; }
function ffKids(pa) { return lgOurs(pa).filter(f => vitaAge(f.b) < 18).map(f => f.n); }
function ffSpog(d) {   // lo spogliatoio lo sente: gruppo del calciatore o squadra dell'allenatore
  const w = vitaWho(); if (w === 'player') { if (S.player.status === 'senior' && myClub()) spAdd(d); } else if (w === 'coach' && S.coach.job && S.coach.team && S.coach.team.morale != null) S.coach.team.morale = clamp(S.coach.team.morale + d / 2, 10, 100);
}
/* la storia finisce per colpa tua: figli, famiglia, amici comuni, spogliatoio, giornali */
function ffGira(pa, k) {
  const v = VF(), ours = k, big = ours.filter(f => vitaAge(f.b) >= 8);
  ours.forEach(f => { f.v = clamp(kidV(f) - (vitaAge(f.b) >= 8 ? 14 : 4), 0, 100); });
  v.fam.gen.forEach(g => { if (g.v != null) g.v = clamp(g.v - 4, 0, 100); });
  const am = v.amici.filter(a => !a.lite && a.n !== pa.n && affAge(a) >= 18 && a.v >= 45), lato = am.length > 2 ? am.map(a => [affPair({ id: 'PA', ty: 'pa', o: pa }, { id: a.id, ty: 'am', o: a }) + R() * 15, a]).sort((a, b) => b[0] - a[0])[0][1] : null;   // V.0.169.0: chi le voleva più bene
   if (lato) { lato.v = clamp(lato.v - 15, 0, 100); affTp(lato, 'Ha preso le parti di ' + pa.n); }
  ffSpog(-4);
  if (big.length) { const f = pick(big), e = vitaAge(f.b); addMsg(f.n, 'Perché?', e < 13 ? `${f.n}: «Ho sentito tutto dalla mia stanza. È colpa mia?» No, che non lo è. Glielo ripeti finché non si addormenta.` : `${f.n}: «Me l'hanno detto gli altri, prima di te. Adesso non ho voglia di parlarne.» La porta resta chiusa, e ci vorrà tempo.`); }
  else if (lato) addMsg(lato.n, 'Da che parte sto', `${lato.n}: «Voglio bene a tutti e due, ma stavolta hai sbagliato tu. ${pa.n} ha bisogno di qualcuno, e io ci sono. Ne riparliamo fra un po'.»`);
  if (typeof tnNoto === 'function' && tnNoto()) tnRep(-2);
}
{ const _lb = lgBreak; lgBreak = function (why) { const pa = V().partner, k = pa && why === 'tra' ? lgOurs(pa).slice() : null, r = _lb.apply(this, arguments); if (k && !pa.fq) try { ffGira(pa, k); } catch (e) { console.error(e); } return r; }; }
{ const _tt = tnTra; tnTra = function (d) { const r = _tt.apply(this, arguments), t = V().tra; if (t) { t.st = 1; if (d.eta) { t.eta = d.eta; t.job = d.job; } if (ffEx(d.n)) { t.ex = 1; const x = ffEx(d.n); x.v = clamp(x.v + 12, 0, 100); } } return r; }; }
function ffPassa(d) {   // lasci chi hai accanto e ti metti con l'altra persona
  const v = V(), pa = v.partner, t = v.tra || {}, x = ffEx(d.n), eta = x ? lgAge(x) : t.eta || clamp(ageNow() - rint(0, 4), 18, 80), vecchio = pa ? pa.n : ''; if (pa) lgBreak('tra');
  v.cotta = null; v.partner = { n: d.n, g: d.g, eta, job: (x && x.job) || t.job || vitaJob(d.g, eta), since: bondNow(), v: 62, how: x && !x.nt ? 'vi siete ritrovati' : 'quando stavi ancora con ' + vecchio, tp: [{ s: S.season, w: S.week, t: x && !x.nt ? 'Vi siete ritrovati' : 'È cominciata di nascosto', k: x && !x.nt ? 'rit' : 'con' }] };
  lgSync(); return vecchio;
}
function ffExDi(d) { const x = ffEx(d.n); if (x) x.lc = bondNow(); return x; }
function ffParole(x) {   // che cosa scrive un ex dipende da com'è finita
  const k = lgFiglio(x).filter(f => vitaAge(f.b) < 18 && vitaAge(f.b) >= 4), n = x.np && x.np.n ? ` Con ${x.np.n} non va, e forse non è mai andata.` : '';
  if (k.length) return `«${k[0].n} oggi mi ha chiesto com'eravamo noi due, prima. ${k[0].g === 'f' ? 'Le' : 'Gli'} ho raccontato le cose belle, e non riesco più a smettere di pensarci.${n}»`;
  if (x.why === 'lei') return `«Ho sbagliato io, e ci ho messo troppo a dirlo. Non ti chiedo niente. Però mi manchi.${n}»`;
  if (x.why === 'tra') return `«Per un bel po' ti ho odiato. Adesso mi manchi, e basta.${n}»`;
  return pick([`«Ho ritrovato una nostra foto. Eravamo belli. Ci pensi mai?${n}»`, `«Lo so che non dovrei scriverti. Stasera alla radio c'era la nostra canzone.${n}»`]);
}
const FF_LUOGHI = ['Alla cena di un amico', 'All\'inaugurazione di un locale', 'A un concerto', 'Alla festa di uno sponsor', 'In palestra, all\'ora di chiusura'];
EVENTS.push(
  /* ci provi tu */
  { k: 'ff_prova', from: 'Vita', once: 999, when: () => false, def: 2, prep: (c, d) => tnDef(c, d) && Object.assign(d, { p: pick(FF_LUOGHI) }),
    t: 'Uno sguardo di troppo', b: (c, d) => `${d.p} c'è ${d.n}, ${d.eta} anni, ${d.job}. Vi siete guardati due volte, e la terza non era un caso. ${d.pn} stasera non c'è, e tu lo sai benissimo.`,
    o: [['Ci provo', (c, m) => {
          const d = m.data, v = V(), pa = v.partner; if (!pa) return vitaFx({}); const r = R();
          if (r < 0.5) { v.flt = { n: d.n, g: d.g, eta: d.eta, job: d.job, at: bondNow() }; return vitaFx({ ser: 2, _r: `Una battuta, una risata, un numero scritto sul telefono. Lungo la strada di casa ti senti dieci anni di meno. Poi ti ricordi di ${pa.n}.` }); }
          if (r < 0.8) return vitaFx({ ser: -3, _r: `${d.n} sorride: ${pa.sp ? '«Bella, la fede.»' : '«E la persona con cui stai lo sa?»'} Resti lì con il bicchiere in mano.` });
          ffSpog(-1); return vitaFx({ v: -14, ser: -5, _r: `Va male due volte: ${d.n} ti dice di no, e al tavolo accanto c'è un'amica di ${pa.n}. Quando vi vedete, sa già tutto.` }); }],
        ['Due chiacchiere, e basta', () => vitaFx({ ser: 1, _r: 'Un bicchiere, un po\' di musica, due parole. Piacere a qualcuno fa bene anche quando non porta da nessuna parte.' })],
        ['Prendo la giacca e vado', (c, m) => vitaFx({ v: 2, ser: 1, _r: `«Sei tornato presto», dice ${m.data.pn} quando vi sentite. Già.` })]] },
  /* un ex che torna */
  { k: 'ff_torna', from: 'Vita', once: 999, when: () => false, def: 1,
    prep: (c, d) => { const v = V(); if (!tnOk() || v.tra || v.flt) return null; const L = (v.ex || []).filter(x => ffExOk(x) && (x.rt || 0) < 2 && bondNow() - x.fine >= 20 && x.v >= (x.why === 'tra' ? 25 : 12)); if (!L.length) return null; const x = d.x ? L.find(z => z.n === d.x) : pick(L); if (!x) return null; x.rt = (x.rt || 0) + 1; return Object.assign(d, { n: x.n, g: x.g, pn: v.partner.n, t: ffParole(x), q: vtFine(x), dv: ffDove(v.partner) }); },
    t: (c, d) => `${d.n}, dopo tanto tempo`, b: (c, d) => `È tardi, e sullo schermo compare un nome che non leggevi da un pezzo: ${d.n}. La vostra storia è finita ${d.q}. ${d.t} ${d.dv}.`,
    o: [['Rispondo: «Ci penso anch\'io»', (c, m) => { const x = ffExDi(m.data); if (x) x.v = clamp(x.v + 10, 0, 100); V().flt = { n: m.data.n, g: m.data.g, ex: 1, at: bondNow() }; return vitaFx({ ser: 1, _r: 'Tre parole, e sei di nuovo lì dove eravate rimasti. Spegni lo schermo prima che faccia luce.' }); }],
        ['Con gentilezza: è passato', (c, m) => { const x = ffExDi(m.data); if (x) x.v = clamp(x.v + 3, 0, 100); return vitaFx({ ser: 2, _r: `«Ti voglio bene, ma la mia vita adesso è qui.» ${m.data.n} ci mette un po' a rispondere. Poi: «Chi hai accanto è fortunat${lgG((V().partner || {}).g)}».` }); }],
        [(c, d) => `Lo faccio leggere a ${d.pn}`, (c, m) => { const d = m.data, x = ffExDi(d), pa = V().partner; if (x) x.v = clamp(x.v - 5, 0, 100); if (!pa) return vitaFx({}); return R() < 0.75 ? vitaFx({ v: 6, ser: 2, _r: `${pa.n} legge, resta in silenzio, poi ti ridà il telefono: «Grazie. Non eri obbligato a dirmelo».` }) : vitaFx({ v: -5, ser: -2, _r: `«E perché scrive proprio a te, proprio adesso?» Hai fatto la cosa giusta, ma la serata finisce storta lo stesso.` }); }]] },
  /* lo cerchi tu */
  { k: 'ff_cerca', from: 'Vita', once: 999, when: () => false, def: 2,
    prep: (c, d) => { const v = V(), x = ffEx(d.x); return tnOk() && !v.tra && !v.flt && ffExOk(x) ? Object.assign(d, { n: x.n, g: x.g, pn: v.partner.n, dv: ffDove(v.partner), q: vtFine(x) }) : null; },
    t: (c, d) => `Scrivere a ${d.n}`, b: (c, d) => `Hai aperto la vecchia conversazione con ${d.n}, ferma a quando è finita, ${d.q}. Il cursore lampeggia. ${d.dv}.`,
    o: [['«Mi manchi»', (c, m) => { const d = m.data, v = V(), x = ffExDi(d); if (!x) return vitaFx({}); if (R() < clamp(0.15 + x.v / 110 + (x.np ? -0.15 : 0), 0.05, 0.8)) { x.v = clamp(x.v + 10, 0, 100); v.flt = { n: d.n, g: d.g, ex: 1, at: bondNow() }; return vitaFx({ ser: 3, _r: `Passano venti minuti, lunghissimi. Poi: «Anche tu». E in un attimo è l'una di notte.` }); } x.v = clamp(x.v - 6, 0, 100); return vitaFx({ ser: -5, _r: x.np ? `«Sto con ${x.np.n}, e sto bene. Torna da chi ti aspetta.» Cancelli tutto, ma ormai l'hai scritto.` : `«Hai una persona accanto. Non farlo a ${ffLui((v.partner || {}).g || 'f')}, e non farlo a me.» Ha ragione, ed è la parte peggiore.` }); }],
        ['Solo «Come stai?»', (c, m) => { const x = ffExDi(m.data); if (x) x.v = clamp(x.v + 6, 0, 100); return vitaFx({ ser: 1, _r: `Vi raccontate due cose, da persone grandi. ${m.data.n} sta bene. Ti fa piacere, davvero.` }); }],
        ['Cancello e chiudo il telefono', () => vitaFx({ ser: 1, _r: 'Certe porte è meglio guardarle da fuori. Posi il telefono in un\'altra stanza.' })]] },
  /* l'altra persona chiede di scegliere */
  { k: 'ff_scelta', from: 'Vita', once: 999, when: () => false, def: 2,
    prep: (c, d) => { const v = V(), t = v.tra, pa = v.partner; if (!tnOk() || !t || !t.st || t.pub || t.p !== pa.n) return null; return Object.assign(d, { n: t.n, g: t.g, pn: pa.n, pg: pa.g, sp: pa.sp ? 1 : 0, ex: t.ex ? 1 : 0, k: ffKids(pa), due: t.sc ? 1 : 0 }); },
    t: (c, d) => d.due ? 'Non aspetto più' : 'Devi scegliere', b: (c, d) => `${d.n}: «${d.due ? 'Mi avevi chiesto tempo. Te l\'ho dato, e sono ancora qui a nascondermi.' : d.ex ? 'Ci siamo già persi una volta. Non voglio essere il tuo segreto.' : 'Non riesco più a salutarti in un parcheggio e a fare finta di niente.'} O ${ffLui(d.pg)}, o me.» ${d.pn} non sa nulla.${d.k.length ? ` E ci ${d.k.length > 1 ? 'sono' : 'è'} ${d.k.join(' e ')}.` : ''}`,
    o: [[(c, d) => `Lascio ${d.pn}, sto con ${d.n}`, (c, m) => { const d = m.data, v = V(); if (!v.partner) return vitaFx({}); ffPassa(d); return vitaFx({ ser: d.k.length ? -12 : -5, _r: `Lo dici a ${d.pn} guardando il pavimento. ${d.sp ? 'Sul tavolo resta la fede. ' : ''}${d.k.length ? `La cosa più difficile è la porta della stanza di ${d.k.join(' e ')}.` : 'Dura dieci minuti, e sembra una notte intera.'} Da stasera tu e ${d.n} non dovete più nascondervi.` }); }],
        [(c, d) => `È finita, ${d.n}`, (c, m) => { const v = V(), d = m.data, x = ffEx(d.n); if (x) x.v = clamp(x.v - 18, 0, 100); if (v.tra && R() < 0.3) { v.tra.det = 1; v.tra.pub = 1; return vitaFx({ ser: -5, _r: `${d.n} annuisce, troppo in fretta. «Va bene. Ma ${d.pn} ha il diritto di saperlo.»` }); } v.tra = null; return vitaFx({ ser: -3, _r: 'Nessuna scenata: un abbraccio freddo, e i passi che si allontanano. Torni a casa con un segreto che adesso è soltanto tuo.' }); }],
        ['Ho bisogno di tempo', (c, m) => { const t = V().tra, d = m.data; if (t) { if (d.due && R() < 0.55) { t.det = 1; t.pub = 1; return vitaFx({ ser: -6, _r: `«Allora scelgo io.» ${d.n} prende il telefono e il cappotto, in quest'ordine.` }); } t.sc = bondNow(); t.at = Math.max(t.at, bondNow() - 20); } return vitaFx({ ser: -4, _r: `${d.n} ti guarda a lungo. «Tempo. Certo.» Vivere due vite stanca più di una partita.` }); }]] },
  /* qualcuno ci prova con chi ami */
  { k: 'ff_corte', from: 'Vita', once: 999, when: () => false, def: 0,
    prep: (c, d) => { const v = V(), pa = v.partner; if (!tnOk() || v.avv) return null; const a = ffRivale(pa, d.ty); return a ? Object.assign(d, a, { pn: pa.n, pg: pa.g }) : null; },
    t: (c, d) => `Qualcuno ci prova con ${d.pn}`, b: (c, d) => ({
      ex: `${d.pn} posa il telefono a faccia in giù un attimo troppo tardi. Era ${d.n}, il suo ex: «Mi scrive da qualche giorno. Dice che ha fatto l'errore della sua vita.»`,
      col: `Alla cena di lavoro di ${d.pn} conosci ${d.n}, di cui senti parlare da settimane. Le sue battute vanno tutte in una direzione, e non è la tua.`,
      am: `${d.n} è tuo amico da una vita. Per questo ci metti un po' a capire perché scriva a ${d.pn} più che a te, e sempre quando tu non ci sei.`,
      mate: `In spogliatoio te lo dicono a mezza voce: ${d.n}, tuo compagno di squadra, ha scritto a ${d.pn}. Più di una volta, e non per parlare di calcio.` })[d.ty],
    o: [[(c, d) => `Mi fido di ${d.pn}`, (c, m) => { ffAvv(m.data, 0); return vitaFx({ v: 3, ser: -1, _r: `Non chiedi niente, e ${m.data.pn} se ne accorge. La fiducia è anche questo: restare con una domanda in tasca.` }); }],
        [(c, d) => `Ne parlo con ${d.pn}`, (c, m) => { const pa = V().partner; ffAvv(m.data, 1); return pa && pa.v < 50 && R() < 0.5 ? vitaFx({ v: -5, ser: -3, _r: '«Mi stai controllando?» Partite da lì e finite alle due di notte, a parlare di tutto il resto.' }) : vitaFx({ v: 5, ser: 1, _r: `«Hai fatto bene a dirmelo», dice ${m.data.pn}. «So difendermi. Ma mi piace che ti importi.»` }); }],
        [(c, d) => `Vado a dirlo in faccia a ${d.n}`, (c, m) => { const d = m.data; ffAvv(d, 2); if (d.ty === 'am') { const a = affFr(d.id); if (a) { a.v = clamp(a.v - 25, 0, 100); affTp(a, `Ci ha provato con ${d.pn}`); } return vitaFx({ ser: -4, _r: `${d.n} prima ride, poi smette. «Hai ragione. Mi vergogno.» Da quella sera fra voi due c'è una sedia vuota.` }); }
          if (d.ty === 'mate') { const x = mateById(d.id); if (x) relAdd(x, -25); ffSpog(-5); return vitaFx({ ser: -3, _r: `Lo aspetti fuori dalle docce. Vi dividono in tre, e per una settimana in spogliatoio si parla sottovoce. Però ha capito.${R() < 0.5 ? tnRep(-1) : ''}` }); }
          return R() < 0.6 ? vitaFx({ v: 1, ser: 1, _r: `Due minuti, voce bassa, nessuna scenata. ${d.n} alza le mani e cambia strada.` }) : vitaFx({ v: -7, ser: -4, _r: `Alzi la voce davanti a tutti. ${d.pn} ti porta via per un braccio: «Di chi non ti fidavi, di ${d.n} o di me?»` }); }]] },
  /* come va a finire, se va male */
  { k: 'ff_ceduto', from: 'Vita', once: 999, when: () => false, def: 2,
    prep: (c, d) => { const v = V(), a = v.avv, pa = v.partner; return a && tnOk() && a.p === pa.n ? Object.assign(d, a, { pn: pa.n, pg: pa.g, k2: ffKids(pa), cv: pa.conv ? 1 : 0 }) : null; },
    t: 'Devo dirti una cosa', b: (c, d) => `${d.pn} si siede di fronte a te e non si toglie il cappotto. «È successo, con ${d.n}. Una volta. Non so nemmeno spiegarti perché.»${d.k2.length ? ` Di là, ${d.k2.join(' e ')} non ${d.k2.length > 1 ? 'devono' : 'deve'} sentire.` : ''}`,
    o: [['Restiamo, ma ricominciamo da capo', (c, m) => { const pa = V().partner; V().avv = null; if (pa) { affTp(pa, 'Un tradimento, e il perdono'); pa.v = Math.max(pa.v, 40); } return vitaFx({ v: 4, ser: -9, _r: 'Ci vogliono settimane prima di riuscire a riderci insieme di qualcosa. Poi, una sera, succede.' }); }],
        ['Non posso. È finita', (c, m) => { const d = m.data; lgBreak('lei'); const x = ffEx(d.pn); if (x && R() < 0.6) x.np = { n: d.n, g: d.g, at: bondNow() }; V().avv = null; ffTaglia(d); return vitaFx({ ser: -13, _r: `${d.cv ? 'Metti due cose in una borsa' : 'Ti alzi'} e non sbatti la porta. ${x && x.np ? `Un mese dopo ti dicono che ${d.pn} e ${d.n} stanno insieme. Lo sapevi già.` : 'Gli amici non fanno domande: apparecchiano per uno in più.'}` }); }],
        ['Ho bisogno di qualche giorno', (c, m) => { V().avv = null; return vitaFx({ v: -10, ser: -9, _r: (m.data.cv ? 'Dormi in un\'altra stanza, parlate solo delle cose pratiche.' : 'Per una settimana non vi vedete, solo qualche messaggio.') + ' Non è una risposta, ma è quello che riesci a dare.' }); }]] }
);
function ffRivale(pa, ty) {   // chi può essere: un amico vero, un compagno di squadra vero, un ex o un collega di chi ami
  const v = V(), g = S.player.sesso === 'f' ? 'f' : 'm', e = naEta(pa, pa.since), L = [];
  const am = v.amici.filter(a => a.g === g && !a.lite && !affCous(a) && !a.sp && !a.fid && affAge(a) >= 18 && Math.abs(affAge(a) - e) <= 12), co = vitaWho() === 'player' && S.player.status === 'senior' ? mates().filter(x => x.eta >= 20 && !x.amico && Math.abs(x.eta - e) <= 10) : [];
  if (am.length) L.push('am'); if (co.length) L.push('mate'); L.push('ex', 'ex', 'col', 'col'); const t = ty && L.includes(ty) ? ty : pick(L); if (ty && t !== ty) return null;
  if (t === 'am') { const a = pick(am); return { ty: t, id: a.id, n: a.n, g }; }
  if (t === 'mate') { const x = pick(co); return { ty: t, id: x.id, n: mateName(x), g }; }
  const n = vitaName(g, e); v.metN = (v.metN || []).concat([n]).slice(-12); return { ty: t, n, g };
}
function ffAvv(d, k) { const pa = V().partner; if (pa) V().avv = { ty: d.ty, id: d.id, n: d.n, g: d.g, p: pa.n, at: bondNow(), k }; }
function ffTaglia(d) { if (d.ty === 'am') { const a = affFr(d.id); if (a) { a.v = 5; affTp(a, 'Ti ha tradito'); } } else if (d.ty === 'mate') { const x = mateById(d.id); if (x) relAdd(x, -40); ffSpog(-6); } }
function ffFine() {   // qualche settimana dopo si sa com'è andata
  const v = V(), a = v.avv, pa = v.partner; if (!pa || pa.n !== a.p) { v.avv = null; return false; }
  if (R() < clamp((58 - pa.v) / 80 + (pa.dist ? 0.08 : 0) - (a.k === 1 ? 0.05 : 0), 0.01, 0.5)) { if (vitaSpawn('ff_ceduto', {})) return true; }
  v.avv = null; pa.v = clamp(pa.v + 4, 0, 100); const gl = a.g === 'f' ? 'Le' : 'Gli';
  addMsg(pa.n, gl + ' ho detto di no', `${pa.n}: «${a.n} ci ha riprovato. ${gl} ho detto di no, e questa volta ha capito. ${a.k === 0 ? 'Tu non mi hai chiesto niente: è per questo che te lo racconto.' : a.k === 1 ? 'Avevi ragione a parlarmene.' : 'E comunque so rispondere anche da sol' + lgG(pa.g) + '.'}» (rapporto +4)`);
  return true;
}
{ const e = EVENTS.find(z => z.k === 'lg_scop'); if (e) { const b0 = e.b; e.b = (c, d) => { const v = V(); return v.tra && v.tra.det ? `${d.x} ha mantenuto la parola: ha scritto a ${d.pn}, e ha scritto tutto. ${d.pn} ti passa il telefono senza dire niente. Poi: «È vero?»` : b0(c, d); }; } }
{ const e = EVENTS.find(z => z.k === 'tn_chat2'); if (e) { const b0 = e.b; e.b = (c, d) => d.ex ? `Con ${d.n} vi scrivete ogni sera, come una volta. Adesso vuole vederti: «Un'ora, nel nostro posto». Sapete tutti e due che non sarà soltanto un'ora. ${d.pn} non sa nulla.` : b0(c, d); } }

/* ---------- ogni settimana ---------- */
function ffWeek() {
  const v = V(), now = bondNow(); if (S.ffW === now) return; S.ffW = now;
  if (v.avv && (!v.partner || v.partner.n !== v.avv.p)) v.avv = null;
  if (vitaOpen() || !tnOk()) return; const pa = v.partner, F = typeof mmF === 'function' ? mmF() : 1;
  const ok = (x, n) => v.cd[x] == null || now - v.cd[x] >= n, go = (x, q) => R() < q && vitaSpawn(x, {});
  if (v.avv) { if (now - v.avv.at >= 4 && R() < 0.35) ffFine(); return; }
  if (v.tra) { const t = v.tra; if (t.st && !t.pub && now - t.at >= 5 && (!t.sc || now - t.sc >= 8)) go('ff_scelta', (t.ex ? 0.16 : 0.1) * (t.v == null ? 0.7 : 0.25 + t.v / 110)); return; }
  if (v.flt || !F) return;
  if (now - pa.since >= 12 && ok('ff_torna', 60) && go('ff_torna', 0.007 * F * (pa.v < 50 ? 1.5 : 1))) return;
  if (now - pa.since >= 26 && ageNow() <= 60 && ok('ff_corte', 110)) go('ff_corte', 0.004 * F * (pa.v < 50 ? 2 : 1) * (pa.dist ? 1.5 : 1));
}
{ const _vw = vitaWeek; vitaWeek = function () { const r = _vw.apply(this, arguments); try { ffWeek(); } catch (e) { console.error(e); } return r; }; }

/* ---------- nella pagina Vita ---------- */
function ffGo(k, d) {
  const v = V(); if (!tnOk()) return 'Non adesso'; if (v.tra || v.flt) return 'Hai già una storia da tenere nascosta: una basta';
  if (S.msgs.some(m => /^ff_/.test(m.ev || '') && m.state === 'open')) return 'C\'è già una decisione che ti aspetta: guarda la Posta';
  if (k === 'ff_prova' && v.cd.ff_prova != null && bondNow() - v.cd.ff_prova < 8) return 'Ci hai provato da poco: lascia passare qualche settimana';
  return vitaSpawn(k, d || {}) ? 1 : 'Non adesso';
}
LG_ACT.cerca = { n: 'Scrivi di nascosto', cd: 12, ok: x => tnOk() && !V().tra && !V().flt && ffExOk(x) && bondNow() - x.fine >= 4 };
{ const _ld = lgExDo; lgExDo = function (k, i) {
  if (k !== 'cerca') return _ld.apply(this, arguments); const x = (V().ex || [])[i]; if (!x || !LG_ACT.cerca.ok(x)) return ''; x.cd = x.cd || {};
  if (x.cd.cerca && bondNow() - x.cd.cerca < 12) return 'Lo hai fatto da poco: aspetta qualche settimana';
  const r = ffGo('ff_cerca', { x: x.n }); if (r !== 1) return r; x.cd.cerca = bondNow(); return 'Hai aperto la vecchia conversazione: guarda la Posta'; }; }
{ const _tb = tnBtnHTML; tnBtnHTML = function () { const h = _tb.apply(this, arguments); return h && ['f', 'm', 'b'].includes(V().cerca) ? h + ' <button data-ff="ff_prova" class="ghost" style="margin-top:10px">Guardarsi intorno</button>' : h; }; }
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('[data-ff]'); if (!b) return; const r = ffGo(b.dataset.ff); if (r === 1) { VIEW = 'posta'; SEL.msg = S.msgs[0].id; } else toast(r); saveLocal(); render(); });
