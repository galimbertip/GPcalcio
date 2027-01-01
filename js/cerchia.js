/* GPverse · Novanta — la cerchia (V.0.169.0), in tutte le modalità, solo da adulti.
   1) Figli non cercati: un ritardo in coppia (ch_ritardo), un ex che aspetta un figlio tuo (ch_ex), una notte o un tradimento (ch_notte).
      v.att = {due, con, sor: 1 non cercato, nt: 1 con qualcuno con cui non c'è stata una storia}. Chi non è accanto a te sta in v.ex (nt: 1): così affido e spese funzionano.
   2) Chi ami e i tuoi figli hanno un rapporto con i tuoi amici: sta in v.trio (affPair), cambia ogni settimana, si vede nelle schede e fa nascere situazioni.
      f.pad = {id, n, g} padrino o madrina. Prova: node tests/cerchia.js */
'use strict';
const chZio = g => g === 'f' ? 'zia' : 'zio';
const chIo = () => S.player && S.player.sesso === 'f' ? 'f' : 'm';
function chFertile(g, e) { return chIo() === 'm' && g === 'f' && e >= 18 && e <= 44 && ageNow() >= 18 && ageNow() <= 65; }
function chLibero() { const v = V(); return !v.att && !v.trying && !v.adoz && v.figli.length < 6 && !v.figli.some(f => bondNow() - f.b < 45); }
function chMesi() { const a = V().att; return a ? Math.max(1, Math.round((a.due - bondNow()) / 4.3)) : 0; }
function chAtt(con, w, o) { V().att = Object.assign({ due: bondNow() + w, con, sor: 1 }, o || {}); }
function chMadre(d) {   // la madre di tuo figlio, se non state insieme, resta fra le persone della tua vita
  const v = V(); if (lgExBy(d.n) || (v.partner && v.partner.n === d.n)) return lgExBy(d.n);
  const x = { n: d.n, g: d.g || 'f', eta: d.eta || clamp(ageNow() - 2, 20, 42), s: S.season, fine: bondNow(), dur: 0, lg: 1, v: 42, lc: bondNow(), nt: 1, tp: [{ s: S.season, w: S.week, t: 'Aspetta un figlio da te', k: 'con' }] };
  x.job = d.job || vitaJob(x.g, x.eta); v.ex = (v.ex || []).concat([x]); return x;
}
function chQuanto(n) { return n ? ` Nascerà fra circa ${n} mesi.` : ''; }

EVENTS.push(
  { k: 'ch_ritardo', from: () => V().partner ? V().partner.n : 'Vita', once: 999, when: () => false, def: 1,
    prep: (c, d) => { const v = V(), pa = v.partner; if (!pa || !chLibero() || vpSame(pa) || !chFertile(pa.g, naEta(pa, pa.since))) return null; return Object.assign(d, { n: pa.n, cv: pa.conv || pa.sp ? 1 : 0, k: v.figli.filter(f => vitaAge(f.b) < 18 && lgConTe(f)).map(f => f.n), pos: d.pos == null ? (R() < 0.62 ? 1 : 0) : d.pos }); },
    t: 'Un ritardo', b: (c, d) => `${d.n}: «Ho un ritardo di dieci giorni. Il test è in bagno, ancora chiuso. Lo so, non lo avevamo deciso.» ${d.k.length ? `Di là ${d.k.length > 1 ? 'giocano' : 'gioca'} ${d.k.join(' e ')}, e in casa c'è già abbastanza confusione.` : d.cv ? 'In casa, per un minuto, si sente soltanto il frigorifero.' : 'Non vivete ancora insieme, e di figli avevate parlato solo per scherzo.'}`,
    o: [['Lo facciamo insieme, adesso', (c, m) => chTest(m.data, 8)], ['Qualunque cosa dica, io ci sono', (c, m) => chTest(m.data, 5)], ['Un figlio adesso? Non me la sento', (c, m) => chTest(m.data, -10)]] },
  { k: 'ch_ex', from: (c, d) => d.n, once: 999, when: () => false, def: 2,
    prep: (c, d) => { const v = V(), now = bondNow(); if (!chLibero()) return null; const x = (v.ex || []).find(z => (!d.n || z.n === d.n) && chExOk(z, now)); return x ? Object.assign(d, { n: x.n, g: x.g, pn: v.partner ? v.partner.n : '', w: now - x.fine }) : null; },
    t: 'Devo dirtelo di persona', b: (c, d) => `${d.n} ti chiede di vedervi, e non vuole dire perché. Arriva in anticipo. «Sono incinta. I conti sono facili: stavamo ancora insieme. Io lo tengo, e non sono qui per farti tornare. Ma dovevi saperlo da me.»${d.pn ? ` ${d.pn} non sa ancora niente.` : ''}`,
    o: [['Ci sarò, per tutto quello che serve', (c, m) => { const d = m.data, x = lgExBy(d.n); chAtt(d.n, 35 - clamp(d.w, 4, 14)); if (x) x.v = clamp(x.v + 15, 0, 100); return vitaFx({ ser: 1, _r: `${d.n} tira un respiro lungo. Non tornate insieme, ma da oggi avete qualcosa che vi terrà vicini per sempre.${chQuanto(chMesi())}${d.pn ? ` La sera lo racconti a ${d.pn}: ascolta fino in fondo, e ti chiede di non nasconderle niente.`.replace('nasconderle', V().partner && V().partner.g === 'm' ? 'nascondergli' : 'nasconderle') : ''}` }); }],
        [(c, d) => d.pn ? `Ne parlo prima con ${d.pn}` : 'E se ci riprovassimo?', (c, m) => { const d = m.data, v = V(), x = lgExBy(d.n); chAtt(d.n, 35 - clamp(d.w, 4, 14)); const q = chQuanto(chMesi());
          if (v.partner) return R() < clamp(0.35 + (v.partner.v - 45) / 90, 0.15, 0.9) ? vitaFx({ v: 3, ser: 1, _r: `«È successo prima di me», dice ${v.partner.n} dopo un lungo silenzio. «Se ci sei tu, ci sono anch'io.»${q}` }) : vitaFx({ v: -14, ser: -5, _r: `${v.partner.n} non urla. «Dammi qualche giorno.» Ne passano nove.${q}` });
          if (x && R() < clamp(0.25 + x.v / 120, 0.15, 0.85)) { v.cotta = null; v.partner = { n: x.n, g: x.g, eta: lgAge(x), job: x.job || vitaJob(x.g, lgAge(x)), since: bondNow(), v: clamp(x.v + 8, 55, 74), kk: 1, tp: [{ s: S.season, w: S.week, t: 'Di nuovo insieme, aspettando un figlio', k: 'rit' }] }; lgSync(); return vitaFx({ ser: 8, _r: `«Non per lui. Per noi», mette in chiaro ${d.n}. Poi ride e piange insieme. Ci riprovate.${q}` }); }
          return vitaFx({ ser: -4, _r: `«No. Saremmo di nuovo lì fra sei mesi.» ${d.n} ti stringe la mano. «Però fai il padre. Quello sì.»${q}` }); }],
        ['Ho bisogno di tempo per capire', (c, m) => { const d = m.data, x = lgExBy(d.n); chAtt(d.n, 35 - clamp(d.w, 4, 14)); if (x) x.v = clamp(x.v - 12, 0, 100); return vitaFx({ ser: -6, _r: `«Il tempo ce l'hai, ma non tanto.» ${d.n} paga il caffè e se ne va.${chQuanto(chMesi())}` }); }]] },
  { k: 'ch_notte', from: 'Vita', once: 999, when: () => false, def: 2,
    prep: (c, d) => { const v = V(), pa = v.partner; if (!chLibero() || !d.n || (pa && pa.n === d.n)) return null; return Object.assign(d, { g: 'f', pn: pa ? pa.n : '', dv: pa ? ffDove(pa) : '' }); },
    t: (c, d) => `Un messaggio da ${d.n}`, b: (c, d) => `«Sono ${d.n}. Ho scritto e cancellato questo messaggio per tre giorni. Sono incinta, e sei stato solo tu. Ho deciso di tenerlo. Non ti chiedo niente, ma era giusto che lo sapessi.»${d.pn ? ` ${d.dv}, e non sa nulla di quella notte.` : ' Ti siedi sul bordo del letto e lo rileggi da capo.'}`,
    o: [[(c, d) => d.pn ? 'Ci sarò per il bambino. Ma in silenzio' : 'È anche figlio mio: ci sarò', (c, m) => { const d = m.data, x = chMadre(d); chAtt(d.n, rint(25, 29), { nt: 1 }); if (x) x.v = clamp(x.v + 14, 0, 100); if (d.pn && V().tra) V().tra.inc = 1; return vitaFx({ ser: d.pn ? -12 : -3, _r: d.pn ? `Chiudi la porta prima di telefonare. Parlate di visite, di date, di soldi.${chQuanto(chMesi())} Un segreto così cresce da solo, e non resterà un segreto a lungo.` : `Vi vedete in un bar, alla luce del giorno, quasi due sconosciuti. Ne uscite con un calendario di visite e un numero salvato.${chQuanto(chMesi())}` }); }],
        [(c, d) => d.pn ? `Lo dico a ${d.pn}, stasera` : 'Vediamoci: proviamo a conoscerci davvero', (c, m) => { const d = m.data, v = V(), pa = v.partner;
          if (pa) { chMadre(d); chAtt(d.n, rint(25, 29), { nt: 1 }); v.tra = null; const q = chQuanto(chMesi()); if (R() < clamp(0.08 + (pa.v - 50) / 120, 0.04, 0.45)) { affTp(pa, 'Un tradimento, e un figlio che arriva. È rimast' + lgG(pa.g)); return vitaFx({ v: -36, ser: -12, _r: `Due frasi, e la seconda è peggio della prima. ${pa.n} dorme altrove per settimane. Poi torna: «Il bambino non ha colpe. Tu sì.»${q}` }); } lgBreak('tra'); return vitaFx({ ser: -20, _r: `${d.pn} ti lascia finire. «Un figlio», ripete. Poi prende le chiavi, e non le posa più.${q}` }); }
          v.cotta = null; lgFreq({ n: d.n, g: 'f', eta: d.eta || clamp(ageNow() - 2, 20, 42), job: d.job || vitaJob('f', 25) }, 52); chAtt(d.n, rint(25, 29)); return vitaFx({ ser: 3, _r: `Cominciate dalla fine: prima un figlio in arrivo, poi il primo appuntamento. ${d.n} ride: «Almeno non ci annoieremo.»${chQuanto(chMesi())}` }); }],
        ['Mi serve tempo, non so che dire', (c, m) => { const d = m.data, x = chMadre(d); chAtt(d.n, rint(25, 29), { nt: 1 }); if (x) x.v = clamp(x.v - 10, 0, 100); if (d.pn && V().tra) V().tra.inc = 1; return vitaFx({ ser: -9, _r: `«Lo immaginavo.» Poi, un minuto dopo: «Quando vuoi, sai dove trovarmi».${chQuanto(chMesi())}` }); }]] },

  /* ---------- chi ami, i figli e gli amici ---------- */
  { k: 'ch_pad', from: () => V().partner ? V().partner.n : 'Vita', once: 999, when: () => false, def: 2,
    prep: (c, d) => { const v = VF(), now = bondNow(), f = v.figli.find(z => !z.pad && now - z.b >= 5 && now - z.b < 45 && lgConTe(z)); if (!f) return null;
      const L = v.amici.filter(a => a.st >= 3 && !a.lite && affAge(a) >= 18).sort((a, b) => b.st - a.st || b.v - a.v).slice(0, 2).map(a => ({ id: a.id, n: a.n, g: a.g })), s = v.fam.fr.find(z => vaAge(z.nato) >= 18 && z.v >= 50); if (s && L.length < 2) L.push({ id: s.id, n: s.n, g: s.g, fr: 1 }); return L.length > 1 ? Object.assign(d, { f: f.n, L, pa: v.partner ? v.partner.n : '' }) : null; },
    t: (c, d) => `Una persona in più per ${d.f}`, b: (c, d) => `${d.pa ? d.pa + ': ' : 'Ci pensi da giorni: '}«A chi chiediamo di fare da padrino o da madrina a ${d.f}? In chiesa o senza chiesa non importa. Voglio qualcuno che ci sia davvero, anche fra vent'anni.»`.replace(/^Ci pensi da giorni: «A chi chiediamo/, 'Ci pensi da giorni: «A chi chiedo'),
    o: [0, 1].map(i => [(c, d) => `${/^a/i.test(d.L[i].n) ? 'Ad' : 'A'} ${d.L[i].n}`, (c, m) => chPadrino(m.data, i)]).concat([[(c, d) => d.pa ? 'A nessuno: bastiamo noi' : 'A nessuno: basto io', (c, m) => { const f = chKid(m.data.f); if (f) f.pad = { no: 1 }; return vitaFx({ ser: 1, _r: 'Meno cerimonie, meno regali da scambiarsi. Chi vorrà esserci, ci sarà lo stesso.' }); }]]) },
  { k: 'ch_zio', from: 'Vita', once: 999, when: () => false, def: 2,
    prep: (c, d) => { const z = chTrova('kid', 3, 11, 62, 101); return z ? Object.assign(d, { id: z.a.id, n: z.a.n, g: z.a.g, f: z.k.n, e: vitaAge(z.k.b), pa: V().partner ? V().partner.n : '' }) : null; },
    t: (c, d) => `«Viene anche ${chZio(d.g)} ${d.n}?»`, b: (c, d) => `${d.f} ha ${d.e} anni e un nuovo idolo, che non sei tu. ${d.n} sa fare le voci dei cartoni, perde sempre a carte e non guarda mai l'orologio. «Viene anche ${chZio(d.g)} ${d.n}?» È la terza volta che lo chiede, oggi.`,
    o: [[(c, d) => `${d.g === 'f' ? 'La' : 'Lo'} invito a cena`, (c, m) => { chPiu(m.data, 8); return affFxA(m.data.id, 6, 6, { ser: 4, money: -25, _r: `Costruiscono una fortezza di cuscini in mezzo al salotto. Alle dieci ${m.data.f} dorme, e voi restate a parlare piano fra le macerie.` }); }],
        [(c, d) => d.pa ? 'Un pomeriggio solo loro due, e io esco con ' + d.pa : 'Un pomeriggio solo loro due, e io riposo', (c, m) => { chPiu(m.data, 12); return affFxA(m.data.id, 4, 6, { v: 6, ser: 3, money: m.data.pa ? -40 : 0, _r: `Gelato, altalena, un ginocchio sbucciato «ma non ho pianto». ${m.data.f} racconta tutto per due giorni.` }); }],
        ['Un\'altra volta: stasera solo noi', (c, m) => { const f = chKid(m.data.f); if (f) f.v = clamp(kidV(f) + 3, 0, 100); return vitaFx({ ser: 1, _r: 'Broncio di cinque minuti. Poi la vostra partita a carte, e per una volta perdi anche tu.' }); }]] },
  { k: 'ch_tieni', from: (c, d) => d.n, once: 999, when: () => false, def: 0,
    prep: (c, d) => { const pa = V().partner; if (!pa || pa.dist) return null; const z = chTrova('kid', 1, 9, 45, 101, a => a.st >= 2 && affAge(a) >= 18); return z ? Object.assign(d, { id: z.a.id, n: z.a.n, g: z.a.g, f: z.k.n, tot: V().figli.filter(f => vitaAge(f.b) < 10 && lgConTe(f)).length, pa: pa.n }) : null; },
    t: 'Stasera ci penso io', b: (c, d) => `${d.n}: «Tu e ${d.pa} avete la faccia di chi non esce da mesi. Sabato ${d.tot > 1 ? 'i bambini li tengo io' : `${d.f} sta con me`}. Pizza, un cartone e a letto alle nove. Forse alle dieci.»`,
    o: [['Accettato, e non accetto ripensamenti', (c, m) => { chPiu(m.data, 9); return affFxA(m.data.id, 5, 8, { v: 9, ser: 5, money: -70, _r: `Tu e ${m.data.pa} vi ritrovate a un tavolo senza seggiolone. A casa, al ritorno, dormono tutti sul divano, ${m.data.n} ${m.data.g === 'f' ? 'compresa' : 'compreso'}.` }); }],
        ['Vieni, ma restiamo a casa tutti insieme', (c, m) => { chPiu(m.data, 6); chPiuPa(m.data, 6); return affFxA(m.data.id, 4, 5, { v: 3, ser: 3, _r: 'Pizza per tutti e cartone scelto a maggioranza. Il film dei grandi lo cominciate a mezzanotte, e non lo finite.' }); }],
        ['Grazie, ma non me la sento', (c, m) => affFxA(m.data.id, -2, 0, { _r: '«Come vuoi. L\'offerta resta valida.»' })]] },
  { k: 'ch_segreto', from: (c, d) => d.n, once: 999, when: () => false, def: 1,
    prep: (c, d) => { const z = chTrova('kid', 13, 17, 56, 101, a => affAge(a) >= 18); return z ? Object.assign(d, { id: z.a.id, n: z.a.n, g: z.a.g, f: z.k.n, fg: z.k.g, w: pick(['un brutto voto nascosto da due settimane', 'una cotta che non sa a chi raccontare', `una discussione pesante con il gruppo di amici`, 'la paura di deluderti']) }) : null; },
    t: (c, d) => `${d.f} si è confidat${lgG(d.fg)} con me`, b: (c, d) => `${d.n}: «${d.f} mi ha raccontato una cosa e mi ha chiesto di non dirtela. Niente di pericoloso: ${d.w}. Te lo dico perché, al posto tuo, vorrei saperlo. Però non farmi fare la figura della spia.»`,
    o: [['Grazie. Farò finta di niente, ma con gli occhi più aperti', (c, m) => { const f = chKid(m.data.f); if (f) f.v = clamp(kidV(f) + 5, 0, 100); chPiu(m.data, 5); return affFxA(m.data.id, 6, 12, { ser: 2, _r: `Non chiedi niente. La sera lasci aperta la porta della cucina e prepari due tazze. Alla terza sera ${m.data.f} si siede e comincia a parlare.` }); }],
        [(c, d) => `Ne parlo subito con ${d.f}`, (c, m) => { const f = chKid(m.data.f); if (f) f.v = clamp(kidV(f) - 6, 0, 100); chPiu(m.data, -18); return affFxA(m.data.id, -3, 0, { ser: -3, _r: `«Te l'ha detto ${m.data.n}!» La porta sbatte. ${m.data.f} adesso si fida un po' meno di tutti e due.` }); }],
        ['Perché lo dice a te e non a me?', (c, m) => affFxA(m.data.id, -6, 0, { ser: -4, _r: '«Perché io non posso metterti in punizione.» Ha ragione, e ti dà fastidio lo stesso.' })]] },
  { k: 'ch_tavola', from: () => V().partner ? V().partner.n : 'Vita', once: 999, when: () => false, def: 2,
    prep: (c, d) => { const z = chTrova('pa', 0, 99, 0, 42, a => a.v >= 45); return z ? Object.assign(d, { id: z.a.id, n: z.a.n, g: z.a.g, pa: V().partner.n, cv: V().partner.conv ? 1 : 0 }) : null; },
    t: (c, d) => `${d.pa} e ${d.n} non si prendono`, b: (c, d) => `${d.pa}: «${d.cv ? `${d.n} è di nuovo sul nostro divano` : `Stasera c'è anche ${d.n}, vero?`}. Lo so che ${d.g === 'f' ? 'è una tua amica' : 'è un tuo amico'}. Ma quando c'è ${d.g === 'f' ? 'lei' : 'lui'} tu sei un'altra persona, e io divento un soprammobile.»`,
    o: [[(c, d) => `Hai ragione: più tempo per noi due`, (c, m) => affFxA(m.data.id, -7, 0, { v: 7, ser: -1, _r: `Una sera alla settimana diventa solo vostra. ${m.data.n} se ne accorge, e per un po' non scrive.` })],
        [(c, d) => `${d.n} fa parte della mia vita`, (c, m) => { chPiuPa(m.data, -5); return affFxA(m.data.id, 3, 4, { v: -8, ser: -2, _r: '«Non ti ho chiesto di scegliere. Ti ho chiesto di accorgertene.»' }); }],
        ['Una cena in tre, e vi lascio parlare', (c, m) => { if (R() < 0.62) { chPiuPa(m.data, 20); return affFxA(m.data.id, 3, 4, { v: 4, ser: 3, money: -45, _r: `Scoprono di odiare la stessa canzone, poi di avere gli stessi ricordi di scuola. Al caffè stanno già prendendo in giro te.` }); } chPiuPa(m.data, -6); return affFxA(m.data.id, -2, 0, { v: -4, ser: -3, money: -45, _r: 'Silenzi, forchette, un commento sul vino. Chiedi il conto prima del dolce.' }); }]] },
  { k: 'ch_complici', from: (c, d) => d.n, once: 999, when: () => false, def: 0,
    prep: (c, d) => { const z = chTrova('pa', 0, 99, 66, 101); return z ? Object.assign(d, { id: z.a.id, n: z.a.n, g: z.a.g, pa: V().partner.n, pg: V().partner.g, giu: (V().ser || 50) < 52 ? 1 : 0 }) : null; },
    t: (c, d) => d.giu ? 'Parlane con chi ti aspetta' : 'Quei due sono d\'accordo', b: (c, d) => d.giu ? `${d.n}: «Mi ha chiamato ${d.pa}. È preoccupat${lgG(d.pg)}: dice che torni, mangi e non racconti niente. Non te lo dirà mai, quindi te lo dico io.»` : `${d.pa} e ${d.n} si scrivono da giorni e smettono di parlare quando arrivi. Poi, un venerdì, ${d.n} suona alla porta con una borsa già pronta: «Andiamo via tutti e tre fino a domani. Abbiamo deciso noi.»`,
    o: [[(c, d) => d.giu ? `Stasera parlo con ${d.pa}` : 'Prendo la giacca', (c, m) => { chPiuPa(m.data, 5); return affFxA(m.data.id, 6, 8, m.data.giu ? { v: 9, ser: 6, _r: `Cominci dalla cosa più piccola, e dopo un'ora arrivi a quella grande. ${m.data.pa} non ti dà consigli: ti tiene la mano.` } : { v: 7, ser: 7, money: -90, _r: 'Una casa fredda in collina, carte, vino e coperte. Le due persone che ti conoscono meglio hanno smesso di contendersi te.' }); }],
        [(c, d) => d.giu ? 'Sto bene, davvero' : 'Questa volta non posso', (c, m) => affFxA(m.data.id, -2, 0, { v: -4, ser: -2, _r: m.data.giu ? '«Certo.» Non ci crede, e nemmeno tu.' : 'Partono in due, per dispetto. Le foto che ti mandano sono bellissime.' })]] }
);
function chTest(d, dv) {
  const pa = V().partner; if (!pa) return vitaFx({});
  if (!d.pos) return vitaFx({ v: dv > 0 ? Math.ceil(dv / 2) : dv, ser: dv > 0 ? 1 : -2, _r: `Una linea sola. Falso allarme. ${dv > 0 ? `Vi guardate, e nessuno dei due saprebbe dire se è sollievo o qualcos'altro.` : `${pa.n} butta via il test. «Almeno adesso so come la pensi.»`}` });
  chAtt(pa.n, rint(32, 35)); affTp(pa, 'Un figlio in arrivo, senza averlo cercato', 'sor' + bondNow()); const q = chQuanto(chMesi());
  return vitaFx({ v: dv, ser: dv > 0 ? 5 : -5, _r: dv > 0 ? `Due linee. ${pa.n} ride con le lacrime agli occhi: «E adesso?» Adesso si cambiano tutti i programmi.${q}` : `Due linee. «Io lo voglio, anche se hai paura», dice ${pa.n}. Ci metti una notte intera a capire che la paura non è un no. La mattina dopo sei tu a preparare la colazione.${q}` });
}
function chKid(n) { return V().figli.find(f => f.n === n); }
function chPadrino(d, i) {
  const f = chKid(d.f), p = d.L[i], ma = p.g === 'f' ? 'Madrina' : 'Padrino'; if (!f) return vitaFx({}); f.pad = { id: p.id, n: p.n, g: p.g };
  const a = affFr(p.id); if (a) { affTp(a, `${ma} di ${f.n}`, 'pad' + f.n); chPiu({ id: p.id, f: f.n }, 26); return affFxA(p.id, 10, 25, { ser: 5, v: 3, _r: `${p.n} resta senza parole, e non succede mai. Poi prende in braccio ${f.n} come se fosse di vetro: «Ci sarò. Sempre.»` }); }
  return vaFx(p.id, 10, { ser: 5, v: 3, _r: `«Era ora che me lo chiedessi», dice ${p.n}. Ma si asciuga gli occhi con la manica.` });
}
/* chi c'è intorno: L = affAll(), una volta sola */
function chDue(d, ty) { const L = affAll(), a = L.find(x => x.id === d.id), b = ty === 'pa' ? L.find(x => x.id === 'PA') : L.find(x => x.ty === 'kid' && x.n === d.f); return a && b && a.ty === 'am' ? [a, b] : null; }
function chPiu(d, n) { const p = chDue(d, 'kid'); if (p) affPairAdd(p[0], p[1], n); }
function chPiuPa(d, n) { const p = chDue(d, 'pa'); if (p) affPairAdd(p[0], p[1], n); }
function chTrova(ty, e0, e1, p0, p1, ok) {   // un amico e chi ami (o un figlio) il cui rapporto sta fra p0 e p1
  const L = affAll(), B = L.filter(x => x.ty === ty && (ty === 'pa' ? !x.o.fq && !x.far : x.eta >= e0 && x.eta <= e1 && lgConTe(x.o))), A = L.filter(x => x.ty === 'am' && !x.far && !x.o.lite && x.o.st >= 2 && (!ok || ok(x.o))), C = [];
  B.forEach(b => A.forEach(a => { const p = affPair(a, b); if (p >= p0 && p < p1) C.push({ a: a.o, k: b.o, p }); })); return C.length ? pick(C) : null;
}
function chLegami() {   // ogni settimana ci si conosce un po' di più (o un po' di meno)
  const v = VF(), T = v.trio, L = affAll(), pa = v.partner, B = L.filter(x => x.ty === 'pa' || (x.ty === 'kid' && x.eta < 30)), am = L.filter(x => x.ty === 'am'); if (!B.length) return;
  const key = (a, b) => [a, b].sort().join('|');
  if (pa && pa.am0) am.forEach(a => { const k0 = key(pa.am0.id, a.id), k = key('PA', a.id); if (T[k] == null && T[k0] != null) T[k] = T[k0]; });   // chi ami era già nel gruppo
  B.forEach(b => am.forEach(a => {
    const k = key(a.id, b.id), h = affH('ch' + a.id + b.n) % 20, p = affPair(a, b), kid = b.ty === 'kid', f = b.o; if (kid && f.pad && f.pad.id === a.id) { T[k] = Math.max(p, 70); return; }
    if (T[k] == null) { T[k] = p; return; } if (a.far || b.far || a.o.lite || (kid && !lgConTe(f))) { T[k] = +Math.max(20, p - 0.08).toFixed(2); return; }
    const m = clamp((kid ? 16 + a.o.st * 11 + (a.o.v - 50) / 4 : 30 + a.o.st * 5) + h * 1.9, 15, 90), q = kid ? 0.014 : pa.conv ? 0.018 : 0.01; if (p < m || p > m + 25) T[k] = +(p + (m - p) * q).toFixed(2);
  }));
}
function chExOk(x, now) { const t = now - x.fine; return !!x.g && !x.nt && !x.rg && x.fine != null && x.eta != null && x.s != null && t >= 4 && t <= 14 && (x.dur || 0) >= 6 && !x.inc && chFertile(x.g, lgAge(x)); }
function chWeek() {
  const v = V(), now = bondNow(), pa = v.partner, a = v.att; if (S.chW === now) return; S.chW = now; if (ageNow() < 18) return;
  chLegami();
  if (a && a.sor && a.con && !(pa && pa.n === a.con) && !lgExBy(a.con)) chMadre({ n: a.con, g: 'f' });   // vi stavate solo frequentando, ed è finita
  v.figli.forEach(f => { if (f.con && vitaAge(f.b) < 18 && f.sorK && !(pa && pa.n === f.con) && !lgExBy(f.con)) chMadre({ n: f.con, g: 'f' }); });
  v.amici.forEach(z => { if (!z.lite || now - z.lite < 3 || z.chP === z.lite) return; const k = v.figli.find(f => vitaAge(f.b) >= 4 && vitaAge(f.b) <= 12 && lgConTe(f) && affPair({ id: z.id, ty: 'am', o: z }, { id: 'K' + v.figli.indexOf(f) + f.n, ty: 'kid', o: f }) >= 60); if (k) { z.chP = z.lite; v.ser = clamp(v.ser - 1, 0, 100); addMsg(k.n, `Perché ${z.n} non viene più?`, `${k.n}, mentre si lava i denti: «Perché ${chZio(z.g)} ${z.n} non viene più? Ho fatto qualcosa io?» No, ${k.n}. Sono i grandi che a volte litigano per niente. (serenità -1)`); } });
  if (vitaOpen() || (vitaWho() === 'player' && S.player.status === 'retired')) return;
  if (v.tra && v.tra.inc && pa && pa.n === v.tra.p && a && a.con === v.tra.n && a.due - now <= 19) { if (vitaSpawn('lg_scop', {})) return; }
  if (a && a.sor && pa && pa.n === a.con && !pa.conv && !pa.sp && !pa.dist && !pa.fq && !a.cv && a.due - now <= 24) { a.cv = 1; if (vitaSpawn('v_conv', {})) return; }
  if (chLibero()) {
    if (pa && !pa.fq && !pa.dist && !vpSame(pa) && pa.v >= 30 && now - pa.since >= 10) { const e = naEta(pa, pa.since); if (chFertile(pa.g, e) && (v.cd.ch_ritardo == null || now - v.cd.ch_ritardo >= 50) && R() < (e < 26 ? 0.003 : e < 36 ? 0.0025 : 0.0012) && vitaSpawn('ch_ritardo', {})) return; }
    const x = (v.ex || []).find(z => chExOk(z, now)); if (x && R() < 0.005 * mmF()) { x.inc = 1; if (vitaSpawn('ch_ex', { n: x.n })) return; }
    const t = v.tra; if (t && !t.pub && !t.chT && now - t.at >= 6 && now - t.at <= 16 && chFertile(t.g, t.eta || clamp(ageNow() - 2, 20, 42)) && R() < 0.007 * mmF()) { t.chT = 1; if (vitaSpawn('ch_notte', { n: t.n, eta: t.eta, job: t.job })) return; }
    const q = v.ntt; if (q && now - q.at >= 6) { if (now - q.at > 14 || (pa && pa.n === q.n)) v.ntt = null; else if (!pa && chFertile(q.g, q.eta) && R() < 0.008 * mmF()) { v.ntt = null; if (vitaSpawn('ch_notte', { n: q.n, eta: q.eta, job: q.job })) return; } }
  }
  const ok = (k, w) => v.cd[k] == null || now - v.cd[k] >= w; if (!v.amici.length || (!pa && !v.figli.length)) return;
  if (ok('ch_pad', 20) && v.figli.some(f => !f.pad && now - f.b >= 5 && now - f.b < 45) && R() < 0.12 && vitaSpawn('ch_pad', {})) return;
  if (!ok('chG', 14) || R() > 0.035) return;
  const L = shuffle([['ch_zio', 90], ['ch_tieni', 70], ['ch_segreto', 90], ['ch_tavola', 80], ['ch_complici', 150]].filter(z => ok(...z))); for (const [k] of L) if (vitaSpawn(k, {})) { v.cd.chG = now; return; }
}
{ const _vw = vitaWeek; vitaWeek = function () {
  const v = S.vita && V(), a = v && v.att, n = v && v.figli ? v.figli.length : 0, r = _vw.apply(this, arguments);
  try { if (a && v.figli.length > n) v.figli.slice(n).forEach(f => { if (a.sor) f.sorK = 1; }); chWeek(); } catch (e) { console.error(e); } return r; }; }
// una notte e basta: se n'è andata, ma può avere una storia dopo
{ const e = EVENTS.find(z => z.k === 'lg_notte'); if (e) { const f = e.o[0][1]; e.o[0][1] = function (c, m) { const r = f.apply(this, arguments), d = m.data; if (!V().partner) V().ntt = { n: d.n, g: d.g, eta: d.eta, job: d.job, at: bondNow() }; return r; }; } }
// scoperto con un figlio in arrivo
{ const e = EVENTS.find(z => z.k === 'lg_scop'); if (e) { const b = e.b; e.b = (c, d) => { const a = V().att; return b(c, d) + (a && a.con === d.x ? ' Sotto il telefono c\'è la foto di un\'ecografia.' : ''); }; } }
{ const e = EVENTS.find(z => z.k === 'lg_affido'); if (e) { const b = e.b; e.b = (c, d) => { const x = lgExBy(d.n), t = b(c, d); return x && x.nt ? t.replace('Fra noi è finita, ma', 'Fra noi non c\'è mai stata una storia vera, ma') : t; }; } }
// una nascita quando non state insieme
{ const e = EVENTS.find(z => z.k === 'v_nascita'); if (e) {
  const fuori = d => { const f = d && chKid(d.n), pa = V().partner; return f && f.con && !(pa && pa.n === f.con) ? f.con : ''; }, b = e.b, o0 = e.o[0], o1 = e.o[1], tx = (o, c, d) => typeof o === 'function' ? o(c, d) : o;
  e.b = (c, d) => { const x = fuori(d); return x ? `${x} ti ha telefonato dall'ospedale alle quattro del mattino: ${d.n2 ? `${d.n} e ${d.n2} sono nati` : `${d.n} è ${d.g === 'm' ? 'nato' : 'nata'}`}, e stanno tutti bene. Non vivete insieme, ma sei già in macchina.` : b(c, d); };
  e.o[0] = [(c, d) => tx(o0[0], c, d), (c, m) => fuori(m.data) ? vitaFx({ ser: 9, fid: -2, conf: -1, _r: `${m.data.n} ti stringe un dito e non lo molla più. ${fuori(m.data)} ti guarda: «Vedi che sei capace?»` }) : o0[1](c, m)];
  e.o[1] = [(c, d) => { const t = tx(o1[0], c, d); return fuori(d) ? t.replace('da loro', 'in ospedale') : t; }, (c, m) => { const x = fuori(m.data); if (!x) return o1[1](c, m); const q = lgExBy(x); if (q) q.v = clamp(q.v - 5, 0, 100); return vitaFx({ ser: 3, fid: 1, conf: 1, _r: `Arrivi la sera, con dei fiori comprati di corsa. ${x} dorme. ${m.data.n} no, e vi guardate a lungo.` }); }]; } }

/* ---------- da vedere ---------- */
function chW(p) { return p >= 75 ? 'affezionatissimi' : p >= 55 ? 'affezionati' : p >= 35 ? 'si conoscono' : 'si vedono poco'; }
function chRiga(a) {   // sotto un amico: come va con chi ami e con i figli
  const L = affAll().filter(x => x.ty === 'pa' || (x.ty === 'kid' && x.eta < 30)), me = { id: a.id, ty: 'am', o: a }; if (!L.length || ageNow() < 18) return '';
  return `<div class="mute" style="font-size:.78rem">${L.slice(0, 4).map(x => { const p = affPair(me, x), pad = x.o.pad && x.o.pad.id === a.id; return `${esc(x.n)}: ${pad ? (a.g === 'f' ? 'è la madrina' : 'è il padrino') : x.ty === 'kid' ? chW(p) : affPairW(p)}`; }).join(' · ')}</div>`;
}
function chCon(z) {   // nella scheda di chi ami o di un figlio: gli amici
  if (!z || (z.ty !== 'pa' && z.ty !== 'kid')) return ''; const L = affAll(), me = L.find(x => x.o === z.o); if (!me) return '';
  const A = L.filter(x => x.ty === 'am').map(x => [x, affPair(x, me)]).sort((a, b) => b[1] - a[1]).slice(0, 8), p = z.o.pad; if (!A.length && !(p && p.n)) return '';
  return `<h4>Con i tuoi amici</h4>${p && p.n ? `<div class="aff-l"><span>${esc(p.n)}</span><span class="mute">${p.g === 'f' ? 'la madrina' : 'il padrino'}</span></div>` : ''}${A.filter(([x]) => !(p && p.id === x.id)).map(([x, q]) => `<div class="aff-l"><span>${esc(x.o.n + ' ' + (x.o.c || ''))}</span><span class="mute">${z.ty === 'kid' ? chW(q) : affPairW(q)}</span></div>`).join('')}`;
}
function chArrivo() {   // un figlio in arrivo da chi non è accanto a te
  const v = V(), a = v.att, pa = v.partner; if (!a || !a.con || (pa && pa.n === a.con)) return ''; const x = lgExBy(a.con), n = chMesi();
  return `<div class="card"><h3>In arrivo</h3><div class="kv"><span>${a.tw ? 'Due gemelli' : a.g ? (a.g === 'm' ? 'Un maschio' : 'Una femmina') : 'Un bambino'}</span><span>${a.n ? esc(a.n) + (a.n2 ? ' e ' + esc(a.n2) : '') + ', ' : ''}tra ${n} mes${n === 1 ? 'e' : 'i'}</span><span>${x && x.g === 'm' ? 'Padre' : 'Madre'}</span><span>${x && x.g ? pnLove(x) : esc(a.con)}${v.tra && v.tra.inc && pa ? `<br><span class="mute">${esc(pa.n)} non lo sa</span>` : ''}</span></div></div>`;
}
if (typeof vitaPage === 'function') { const _vp = vitaPage; vitaPage = function () { let h = _vp.apply(this, arguments); try { const c = chArrivo(), i = h.search(/<div class="card"[^>]*><h3>Vita sentimentale/); if (c) h = i >= 0 ? h.slice(0, i) + c + h.slice(i) : h + c; } catch (e) { console.error(e); } return h; }; }
