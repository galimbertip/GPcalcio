/* V.0.70.0 — Le attività rifatte (fase A dello studio STUDIO-ATTIVITA.md).
   Prima: un clic, 100% tuo, nessuno che la manda avanti, tre imprevisti uguali per tutti e un «socio» che non esisteva.
   Adesso:
   - l'apertura è una scelta vera: dove (dove vivi, la città natale o la città del club), quanto grande, con chi (un socio
     vero: coniuge, fratelli, amici, vecchi compagni dai Legami o un imprenditore, con la sua quota e il suo carattere)
     e chi la manda avanti (tu, il coniuge se il suo lavoro è adatto, il socio o un gestore assunto);
   - conti veri: incassi, spese, stipendio del gestore, la tua parte di utile; il valore nasce dagli utili;
   - un socio entra dopo solo se qualcuno si propone; il coniuge può proporsi per gestirla;
   - i progetti per crescere sono quelli del tipo di attività (la scuola calcio apre una categoria, il bar il dehors…);
   - i guai sono del tipo di attività e li porta chi la gestisce;
   - quando traslochi bisogna decidere chi la manda avanti;
   - il socio è una persona: gli affari vanno bene o male anche per l'amicizia. */

const BZ_SIZE = { p: { n: 'Piccola', k: 0.6 }, m: { n: 'Media', k: 1 }, g: { n: 'Grande', k: 1.8 } };
// lavori del coniuge adatti a gestire ogni tipo di attività
const BZ_FIT = { bar: /barist|camerier|commess|cuoc/, rist: /cuoc|chef|camerier|barist/, neg: /commess|negozi|impiegat/, scuola: /insegnant|maestr|allenat|istruttr|educat|fisioterap/, palestra: /personal|istruttr|fisioterap|preparat/, bnb: /recept|agente immobil|impiegat|commess|camerier/, appart: /agente immobil|impiegat|geometr|architett|avvocat/ };
const BZ_SALR = { bar: 0.2, rist: 0.18, neg: 0.17, scuola: 0.15, palestra: 0.17, bnb: 0.12, appart: 0.01 };   // lo stipendio del gestore, in quota del capitale all'anno
const BZ_SAL = new Proxy({}, { get: (o, k) => Math.round(((INV_ATT[k] || {}).cap || 80000) * (BZ_SALR[k] || 0.15) / 52) });
const BZ_CAR = { aff: 'affidabile', amb: 'ambizioso', spe: 'spendaccione', fur: 'furbo' };
const BZ_GROW = {
  bar: ['un dehors con i tavolini fuori e l\'aperitivo della sera', 'le partite in TV con l\'abbonamento e il maxischermo'],
  rist: ['una sala privata per cene ed eventi', 'il pranzo veloce per gli uffici della zona'],
  neg: ['il negozio online con le spedizioni', 'un reparto running con il test del passo'],
  scuola: ['una categoria in più (gli Esordienti) e un secondo campo in affitto dal Comune', 'il camp estivo di due settimane', 'la sezione femminile'],
  palestra: ['una sala corsi con gli istruttori', 'l\'area funzionale e il personal training'],
  bnb: ['due camere in più nell\'appartamento accanto', 'la colazione con i prodotti del territorio e le recensioni curate'],
  appart: ['una ristrutturazione per l\'affitto breve ai turisti', 'l\'arredamento nuovo per alzare l\'affitto']
};
const BZ_TROUBLE = {
  bar: ['La macchina del caffè si è rotta in pieno orario di punta', 'I vigili contestano i tavolini fuori senza permesso', 'Una rissa dopo il derby: vetrina rotta'],
  rist: ['Il frigorifero della cucina ha ceduto: merce da buttare', 'Un controllo sanitario chiede lavori in cucina', 'Lo chef si è licenziato a metà settimana'],
  neg: ['Il fornitore aumenta i prezzi delle scarpe', 'Il magazzino si è allagato', 'Una catena apre a duecento metri'],
  scuola: ['Il Comune non rinnova la convenzione del campo: va trovata un\'altra soluzione', 'Un istruttore se ne va a metà stagione', 'L\'assicurazione chiede l\'adeguamento per gli infortuni dei bambini'],
  palestra: ['Due tapis roulant fuori uso', 'Una palestra low cost apre nella via accanto', 'L\'impianto di aerazione va rifatto'],
  bnb: ['Un ospite ha lasciato la camera devastata', 'Una recensione pessima finisce in cima', 'La caldaia si spegne in pieno inverno'],
  appart: ['L\'inquilino non paga da due mesi', 'Si rompe la caldaia', 'Infiltrazioni dal piano di sopra']
};
function bzNm() { return pick(NOMI) + ' ' + pick(COGNOMI); }
function bzKey(a) { return a.id || (a.id = 'b' + Math.floor(R() * 1e9)); }
function bzFind(id) { return INV().att.find(a => a.id === id); }
function bzName(a) { return a.n; }
// i vecchi salvataggi: chi la gestiva? un gestore, da adesso
function bzFix(a) {
  if (!a.sz) { a.sz = 'm'; a.ges = a.ges || 'ger'; a.ger = a.ger || { n: bzNm(), sal: BZ_SAL[a.k] || 400, sk: 0.95 + R() * 0.15, on: 0.9 + R() * 0.1 }; a.h = a.h || []; bzKey(a); }
  a.h = a.h || []; return a;
}

/* ——— chi può fare il socio: persone vere ——— */
function bzBondWho(b) { return ({ mister: 'il tuo ex allenatore', pres: 'il tuo ex presidente', ds: 'il tuo ex direttore sportivo', allievo: 'un tuo ex giocatore', mentore: 'il tuo vecchio compagno e mentore' })[b && b.t] || 'vecchio compagno di squadra'; }
function bzWho(so) { if (so && so.id && /^bo:/.test(so.id) && typeof bonds === 'function') { const b = bonds()[so.id.slice(3)]; if (b) so.who = bzBondWho(b); } return so ? so.who : ''; }
function bzCands() {
  const L = [], v = V(), F = VF();
  if (v.partner && !v.partner.dist) L.push({ id: 'pa', n: v.partner.n, who: 'coniuge', car: 'aff' });
  (F.fam.fr || []).filter(g => g.v >= 45 && vaAge(g.nato) >= 20).forEach(g => L.push({ id: 'fr:' + g.id, n: g.n, who: g.r, car: g.v >= 70 ? 'aff' : pick(['aff', 'amb', 'spe']) }));
  (F.amici || []).filter(a => a.v >= 55).forEach(a => L.push({ id: 'am:' + a.id, n: a.n, who: 'amico', car: pick(['aff', 'aff', 'amb', 'spe', 'fur']) }));
  if (typeof bonds === 'function') Object.values(bonds()).filter(b => b.v >= 50 && b.n).slice(0, 4).forEach(b => L.push({ id: 'bo:' + b.k, n: b.n, who: bzBondWho(b), car: pick(['aff', 'amb', 'fur']) }));   // V.0.82.0: chi è davvero (prima tutti «vecchio compagno»)
  const I = INV(); if (!I.imp) I.imp = { n: bzNm(), car: pick(['amb', 'amb', 'fur', 'aff']) }; L.push({ id: 'imp', n: I.imp.n, who: 'imprenditore della zona', car: I.imp.car });
  return L;
}
// il socio è una persona: i suoi affari pesano sul vostro rapporto
function bzRel(s, d) { if (!s) return; try { const v = V(), F = VF();
  if (s.id === 'pa' && v.partner) v.partner.v = clamp(v.partner.v + d, 0, 100);
  else if (s.id.startsWith('fr:')) { const g = F.fam.fr.find(z => 'fr:' + z.id === s.id); if (g) g.v = clamp(g.v + d, 0, 100); }
  else if (s.id.startsWith('am:')) { const g = F.amici.find(z => 'am:' + z.id === s.id); if (g) g.v = clamp(g.v + d, 0, 100); }
  else if (s.id.startsWith('bo:') && typeof bondAdd === 'function') bondAdd(s.id.slice(3), d);
} catch (x) {} }
function bzCities() { const L = [], add = (c, why) => { if (c && !L.some(z => z.c === c)) L.push({ c, why }); };
  add(invCity(), 'dove vivi'); add(vgHomeTown() && vgHomeTown().city, 'la tua città'); const cid = typeof myClubNow === 'function' ? myClubNow() : null; if (cid != null && club(cid) && club(cid).city) add(club(cid).city, 'la città del club'); return L; }
// puoi mandarla avanti tu? non se giochi o alleni ad alto livello
function bzCanRun() { const who = vitaWho(); if (!vitaWork()) return true; const cid = myClubNow(), c = cid != null ? club(cid) : null; if (c && c.tier <= 2) return false; return who !== 'coach' || !(S.coach && S.coach.ct); }
function bzPaFit(k) { const pa = V().partner; return !!(pa && !pa.dist && pa.job && BZ_FIT[k] && BZ_FIT[k].test(pa.job)); }

/* ——— aprire ——— */
function bzCost(k, sz) { return Math.round(INV_ATT[k].cap * BZ_SIZE[sz].k / 1000) * 1000; }
function bzOpen(o) {
  const A = INV_ATT[o.k], I = INV(), p = S.player; if (!A) return ''; if (ageNow() < 18) return 'Sei ancora minorenne'; if (I.att.length >= 4) return 'Hai già quattro attività: basta così';
  const cap = bzCost(o.k, o.sz || 'm'), cand = o.soc ? bzCands().find(c => c.id === o.soc) : null, q = cand ? clamp(+o.q || 0.3, 0.1, 0.5) : 0, mine = Math.round(cap * (1 - q));
  if (p.money < mine) return `Ti servono ${eur(mine)} (la tua parte del capitale)`;
  if (o.ges === 'io' && !bzCanRun()) return 'Con il tuo lavoro non hai il tempo per mandarla avanti tu';
  if (o.ges === 'pa' && !(V().partner && !V().partner.dist)) return 'Non c\'è un coniuge che possa gestirla';
  if (o.ges === 'soc' && !cand) return 'Per farla gestire al socio serve un socio';
  p.money -= mine;
  const a = { id: 'b' + Math.floor(R() * 1e9), k: o.k, sz: o.sz || 'm', city: o.city || invCity(), cap, val: cap, tr: A.mu + (R() - 0.5) * 0.06, at: bondNow(), last: 0, tot: 0, h: [], ges: o.ges || 'ger', mySk: 0.85 + R() * 0.3 };
  a.n = A.n.replace(/^Un[ao]? |^Una /, '') + (a.sz === 'g' ? ' (grande)' : a.sz === 'p' ? ' (piccolo)' : '') + ' a ' + a.city;
  if (o.k === 'scuola') a.n = 'Scuola calcio ' + (S.player.cognome || '') + ' a ' + a.city + (a.sz === 'g' ? ' (grande)' : a.sz === 'p' ? ' (piccola)' : '');
  if (cand) { a.soc = { id: cand.id, n: cand.n, who: cand.who, car: cand.car, q, in: Math.round(cap * q) }; if (cand.id === 'imp') INV().imp = null; }
  if (a.ges === 'ger') a.ger = { n: bzNm(), sal: Math.round((BZ_SAL[o.k] || 400) * BZ_SIZE[a.sz].k), sk: 0.85 + R() * 0.3, on: 0.88 + R() * 0.12 };
  if (a.ges === 'pa') bzPaTake(a, false);
  I.att.push(a); bzRel(a.soc, 4);
  invLog(`Aperto: ${a.n} (${eur(cap)}${a.soc ? `, ${Math.round(q * 100)}% di ${a.soc.n}` : ''}).`);
  if (o.k === 'scuola' && socWho() === 'player') S.player.rep = clamp(S.player.rep + 2, 0, 100);
  if (typeof webAdd === 'function') webAdd('spesa', { x: mine, ttl: 'Aperto: ' + a.n });
  return `${A.n} a ${a.city}: si parte!${a.soc ? ` Socio: ${a.soc.n} (${Math.round(q * 100)}%).` : ''} Gestione: ${bzGesTxt(a)}.`;
}
function bzPaTake(a, wanted) { const pa = V().partner; if (!pa) return; const fit = BZ_FIT[a.k] && BZ_FIT[a.k].test(pa.job || ''); a.ges = 'pa'; a.paSk = fit ? 1.12 : 0.92; a.paOld = pa.job; pa.job = 'gestisce ' + a.n.replace(/ a .*$/, '').toLowerCase(); pa.v = clamp(pa.v + (wanted || fit ? 6 : -3), 0, 100); a.ger = null; }
function bzGesTxt(a) { return a.ges === 'io' ? 'tu' : a.ges === 'pa' ? (V().partner ? V().partner.n : 'il coniuge') : a.ges === 'soc' ? (a.soc ? a.soc.n + ', il socio' : 'il socio') : a.ger ? a.ger.n + ', il gestore' : 'un gestore'; }
function bzSk(a) { return a.ges === 'io' ? a.mySk : a.ges === 'pa' ? (a.paSk || 1) : a.ges === 'soc' ? ({ aff: 1.05, amb: 1.02, spe: 0.88, fur: 1 }[a.soc && a.soc.car] || 1) : a.ger ? a.ger.sk : 0.9; }

/* ——— la settimana: conti veri ——— */
invWeek = (function (_old) { return function () {
  const I = S.inv; if (!I) return;
  const att = I.att; I.att = []; try { _old.apply(this, arguments); } finally { I.att = att; }   // la casa come prima
  const p = S.player, f = typeof tlFame === 'function' ? tlFame() : 30, now = bondNow();
  att.forEach(a => { bzFix(a); const A = INV_ATT[a.k], sz = BZ_SIZE[a.sz].k;
    let r = a.tr + (R() - 0.5) * A.sd + (a.k !== 'appart' ? f / 2500 : 0); if (a.k === 'scuola' && f > 50) r += 0.02; if (a.ges === 'io' || a.ges === 'pa') r += 0.01;   // l'occhio del padrone
    let fixed = a.cap * 0.22 / 52, lordo = a.cap * (r + (BZ_SALR[a.k] || 0.15)) / 52 * bzSk(a) + fixed, sal = a.ges === 'ger' && a.ger ? a.ger.sal : 0;
    if (a.k === 'scuola' && typeof scWeek === 'function') { const z = scWeek(a); lordo = z.inc * bzSk(a); fixed = z.cost; sal = a.ges === 'ger' && a.ger ? a.ger.sal * 0.5 : 0; }   // V.0.71.0: la scuola calcio ha i suoi conti
    let steal = 0; if (a.ges === 'ger' && a.ger && a.ger.on < 0.93) steal = Math.max(0, lordo) * (1 - a.ger.on) * 0.6; if (a.ges === 'soc' && a.soc && a.soc.car === 'fur') steal = Math.max(0, lordo) * 0.04;
    const utile = lordo - fixed - sal - steal, mio = utile * (1 - (a.soc ? a.soc.q : 0));
    a.inc = Math.round(lordo + fixed); a.spese = Math.round(fixed * 2 + sal); a.last = Math.round(mio); a.tot += mio; p.money += mio; a.steal = (a.steal || 0) + steal;
    a.h.push(Math.round(utile)); if (a.h.length > 52) a.h.shift();
    const yr = a.h.length >= 12 ? a.h.reduce((x, y) => x + y, 0) / a.h.length * 52 : a.cap * A.mu;
    a.val = Math.max(Math.round(a.cap * 0.3), Math.round(a.cap * 0.35 + Math.max(0, yr) * 3.5));
    a.tr = clamp(a.tr + (R() - 0.5) * 0.01, -0.12, 0.2);
    // tempo: se la mandi avanti tu, è lavoro (la ragnatela lo sa); il coniuge vive gli alti e bassi
    if (a.ges === 'io' && now % 4 === 0 && typeof webAdd === 'function') webAdd('lav', { ttl: a.n });
    if (a.ges === 'pa' && V().partner && now % 4 === 0) { const m4 = a.h.slice(-4).reduce((x, y) => x + y, 0); V().partner.v = clamp(V().partner.v + (m4 > 0 ? 0.6 : -0.8), 0, 100); }
  });
  bzEvents(att);
}; })(invWeek);
function bzEvents(att) {
  if (!att.length || vitaOpen()) return; const now = bondNow(), here = invCity(), v = V();
  // trasloco: chi la manda avanti adesso?
  const far = att.find(a => a.city !== here && (a.ges === 'io' || a.ges === 'pa') && !a.trAsk);
  if (far) { far.trAsk = 1; return bzSpawn('bz_trasloco', far); }
  att.forEach(a => { if (a.city === here) a.trAsk = 0; });
  // il gestore che ruba, prima o poi, si scopre
  const thief = att.find(a => (a.steal || 0) > a.cap * 0.04 && !a.caught);
  if (thief && R() < 0.15) { thief.caught = 1; return bzSpawn('bz_ladro', thief); }
  if (R() > 0.05) return;
  const a = pick(att), opts = [];
  opts.push('bz_guai'); if (now - a.at > 30) opts.push('bz_offerta');
  if (a.soc && a.soc.car !== 'aff') opts.push('bz_allarga'); if (a.soc) opts.push('bz_allarga');
  if (a.soc && now - a.at > 52 && R() < 0.3) opts.push('bz_esce');
  if (!a.soc && now - a.at > 26) opts.push('bz_propone');
  if (a.ges !== 'pa' && v.partner && !v.partner.dist && (bzPaFit(a.k) || /disoccup|casaling/.test(v.partner.job || '')) && !a.paAsk) opts.push('bz_coniuge', 'bz_coniuge');
  bzSpawn(pick(opts), a);
}
function bzSpawn(k, a, extra) { const ev = EVENTS.find(e => e.k === k); if (!ev) return false; return spawnEvent(ev, Object.assign({ id: bzKey(a), n: a.n, k: a.k }, extra || {})); }
function bzFrom(a) { return a.ges === 'pa' && V().partner ? V().partner.n : a.ges === 'soc' && a.soc ? a.soc.n + ' (socio)' : a.ges === 'ger' && a.ger ? a.ger.n + ' (gestore)' : 'Il commercialista'; }
function bzSell(a, price, why) { const I = INV(), i = I.att.indexOf(a); if (i < 0) return ''; const mine = Math.round(price * (1 - (a.soc ? a.soc.q : 0))); S.player.money += mine; I.att.splice(i, 1);
  if (a.ges === 'pa' && V().partner) { V().partner.job = a.paOld || 'in cerca di lavoro'; }
  if (a.soc) bzRel(a.soc, price >= a.cap ? 3 : -2);
  invLog(`Venduto ${a.n}: ${eur(price)}${a.soc ? ` (a te ${eur(mine)})` : ''}${why ? ' — ' + why : ''}.`); return `Venduto per ${eur(price)}${a.soc ? `: la tua parte è ${eur(mine)}` : ''}.`; }
invSell = function (i) { const a = INV().att[i]; if (!a) return ''; bzFix(a); return bzSell(a, Math.round(a.val * (0.85 + R() * 0.15)), 'vendita rapida'); };

EVENTS.push(
  { k: 'bz_guai', from: (c, d) => { const a = bzFind(d.id); return a ? bzFrom(a) : 'Attività'; }, when: () => false, t: (c, d) => 'Un problema: ' + d.n, def: 0,
    b: (c, d) => { const a = bzFind(d.id); d.cost = a ? Math.round(a.cap * (0.04 + R() * 0.08)) : 1000; d.share = a && a.soc ? Math.round(d.cost * (1 - a.soc.q)) : d.cost; return `${pick(BZ_TROUBLE[d.k] || BZ_TROUBLE.bar)}. Per rimediare servono ${eur(d.cost)}${d.share !== d.cost ? ` (la tua parte ${eur(d.share)})` : ''}.`; },
    o: [['Si sistema subito', (c, m) => { S.player.money -= m.data.share; invLog(`${m.data.n}: spese impreviste ${eur(m.data.cost)}.`); return { _r: 'Sistemato. Si riparte.' }; }],
        ['Tiriamo avanti così', (c, m) => { const a = bzFind(m.data.id); if (a) a.tr -= 0.05; return { _r: 'Si risparmia oggi, si paga domani: gli incassi caleranno.' }; }]] },
  { k: 'bz_offerta', from: 'Un imprenditore', when: () => false, t: (c, d) => 'Vogliono comprare: ' + d.n, def: 1,
    b: (c, d) => { const a = bzFind(d.id); if (!a) return ''; d.off = Math.round(a.val * (1.05 + R() * 0.35)); const y = a.h.length ? Math.round(a.h.reduce((x, z) => x + z, 0) / a.h.length * 52) : 0;
      return `Un imprenditore della zona offre ${eur(d.off)} per ${d.n}. Ci avevate messo ${eur(a.cap)}, l'ultimo anno ha reso ${eur(y)}.${a.soc ? ` ${a.soc.n} ha diritto di prelazione: può comprare lui la tua quota allo stesso prezzo.` : ''}`; },
    o: [['Vendiamo tutto', (c, m) => { const a = bzFind(m.data.id); return { _r: a ? bzSell(a, m.data.off, 'offerta accettata') + ' Stretta di mano, firma dal notaio.' : '' }; }],
        [(c, d) => { const a = bzFind(d.id); return a && a.soc ? `Vendo la mia quota a ${a.soc.n}` : 'Chiedo di più'; }, (c, m) => { const a = bzFind(m.data.id); if (a && !a.soc) { if (R() < 0.4) return { _r: bzSell(a, Math.round(m.data.off * 1.12), 'rilancio accettato') + ' Ha rilanciato del 12%: affare fatto.' }; return { _r: '«Allora niente.» L\'imprenditore si alza e se ne va.' }; } if (!a || !a.soc) return { _r: 'Ci credi ancora.' };
          const mine = Math.round(m.data.off * (1 - a.soc.q)), I = INV(); S.player.money += mine; I.att.splice(I.att.indexOf(a), 1); bzRel(a.soc, 5); invLog(`${a.n}: la tua quota passa a ${a.soc.n} per ${eur(mine)}.`); return { _r: `${a.soc.n} esercita la prelazione: l'attività è sua. A te ${eur(mine)}.` }; }],
        ['Non è in vendita', () => ({ _r: 'Ci credi ancora.' })]] },
  { k: 'bz_allarga', from: (c, d) => { const a = bzFind(d.id); return a && a.soc ? a.soc.n : 'Il socio'; }, when: () => false, t: (c, d) => 'Una proposta per ' + d.n, def: 1,
    // V.0.148.0: senza un'idea nuova il socio non scrive (prima chiedeva di decidere su niente)
    prep: (c, d) => { const a = bzFind(d.id); if (!a || !a.soc) return null; const L = (BZ_GROW[a.k] || BZ_GROW.bar).filter(z => !(a.grown || []).includes(z)); if (!L.length) return null; d.what = pick(L); d.add = Math.round(a.cap * 0.4); d.mine = Math.round(d.add * (1 - a.soc.q)); return d; },
    b: (c, d) => { const a = bzFind(d.id); if (!a || !a.soc || !d.what) return ''; const w = a.soc.id === 'pa' ? '' : a.soc.who;
      return `${a.soc.n}${w ? ` (${w})` : ''} ha il ${Math.round(a.soc.q * 100)}% di ${a.n} e vuole ingrandirla: «Ho un'idea: ${d.what}. Serve un investimento di ${eur(d.add)}, la tua parte è ${eur(d.mine)}. ${a.soc.car === 'amb' ? 'Dobbiamo crescere, adesso o mai più.' : a.soc.car === 'spe' ? 'Fidati, si ripaga in un attimo.' : 'Ci ho pensato bene.'}»`; },
    o: [['Ci sto', (c, m) => { const a = bzFind(m.data.id); if (!a || !m.data.what) return { _r: '' }; if (S.player.money < m.data.mine) return { _r: 'Non hai i soldi: niente da fare.' }; S.player.money -= m.data.mine; (a.grown = a.grown || []).push(m.data.what); a.cap += m.data.add; a.val += m.data.add;
          const ok = R() < ({ aff: 0.7, amb: 0.6, spe: 0.35, fur: 0.5 }[a.soc.car] || 0.5); a.tr += ok ? 0.04 : -0.03; bzRel(a.soc, ok ? 4 : -2); invLog(`${a.n}: ${m.data.what} (${eur(m.data.add)}).`); return { _r: ok ? 'Si parte. Dopo qualche mese i numeri danno ragione al socio.' : 'Si parte, ma i clienti nuovi non arrivano come sperato.' }; }],
        ['Restiamo come siamo', (c, m) => { const a = bzFind(m.data.id); if (a) bzRel(a.soc, a.soc.car === 'amb' ? -4 : -1); return { _r: a && a.soc.car === 'amb' ? `${a.soc.n} ci resta male: «Così non si cresce mai.»` : 'Va bene così.' }; }]] },
  { k: 'bz_esce', from: (c, d) => { const a = bzFind(d.id); return a && a.soc ? a.soc.n : 'Il socio'; }, when: () => false, t: (c, d) => 'Il socio vuole uscire: ' + d.n, def: 1,
    b: (c, d) => { const a = bzFind(d.id); if (!a || !a.soc) return ''; d.q = Math.round(a.val * a.soc.q); return `${a.soc.n}: «Ho bisogno di liquidità${a.soc.who === 'coniuge' ? ' per un progetto mio' : ''}. Vorrei uscire: la mia quota (${Math.round(a.soc.q * 100)}%) vale ${eur(d.q)}.»`; },
    o: [[(c, d) => `Rilevo la sua quota (${eur(d.q)})`, (c, m) => { const a = bzFind(m.data.id); if (!a || !a.soc) return { _r: '' }; if (S.player.money < m.data.q) return { _r: 'Non hai i soldi: dovrà trovare un altro compratore.' }; S.player.money -= m.data.q; bzRel(a.soc, 4); invLog(`${a.n}: rilevata la quota di ${a.soc.n} (${eur(m.data.q)}).`); if (a.ges === 'soc') { a.ges = 'ger'; a.ger = { n: bzNm(), sal: Math.round((BZ_SAL[a.k] || 400) * BZ_SIZE[a.sz].k), sk: 0.85 + R() * 0.3, on: 0.88 + R() * 0.12 }; } a.soc = null; return { _r: 'Adesso è tutta tua. Vi salutate con una stretta di mano.' }; }],
        ['Che venda a chi vuole', (c, m) => { const a = bzFind(m.data.id); if (!a || !a.soc) return { _r: '' }; const old = a.soc.n; bzRel(a.soc, -3); a.soc = { id: 'imp', n: bzNm(), who: 'imprenditore della zona', car: pick(['amb', 'fur', 'aff']), q: a.soc.q, in: a.soc.in }; if (a.ges === 'soc') a.ges = 'ger', a.ger = { n: bzNm(), sal: BZ_SAL[a.k] || 400, sk: 0.9 + R() * 0.2, on: 0.9 + R() * 0.1 }; return { _r: `${old} vende la sua quota a ${a.soc.n}, che non conosci. Si ricomincia da capo, con un socio nuovo.` }; }]] },
  { k: 'bz_propone', from: (c, d) => d.cn, when: () => false, t: (c, d) => d.cn + ' vorrebbe entrare: ' + d.n, def: 1,
    prep: (c, d) => { const a = bzFind(d.id); if (!a) return null; const L = bzCands().filter(z => z.id !== 'pa'); if (!L.length) return null; const z = pick(L); d.q = pick([0.2, 0.3, 0.4]); d.put = Math.round(a.val * d.q); if (z.id === 'imp') INV().imp = null; return Object.assign(d, { cid: z.id, cn: z.n, who: z.who, car: z.car }); },
    b: (c, d) => `${d.cn} (${d.who}): «Ho visto come va ${d.n}. Ci metterei ${eur(d.put)} per entrare con il ${Math.round(d.q * 100)}%. Avrei anche qualche idea per farla crescere.»`,
    o: [['Benvenuto a bordo', (c, m) => { const a = bzFind(m.data.id); if (!a || a.soc) return { _r: '' }; const d = m.data; S.player.money += d.put; a.soc = { id: d.cid, n: d.cn, who: d.who, car: d.car, q: d.q, in: d.put }; bzRel(a.soc, 5); invLog(`${a.n}: entra ${d.cn} con il ${Math.round(d.q * 100)}% (${eur(d.put)}).`); return { _r: `Firmato: ${d.cn} è il tuo socio. ${eur(d.put)} entrano subito.` }; }],
        ['Grazie, ma resto da solo', (c, m) => { bzRel({ id: m.data.cid }, -2); return { _r: `${m.data.cn} capisce, ma un po' ci resta male.` }; }]] },
  { k: 'bz_coniuge', from: (c, d) => V().partner ? V().partner.n : 'Famiglia', when: () => false, t: (c, d) => 'La mandiamo avanti noi?', def: 1,
    prep: (c, d) => { const a = bzFind(d.id), pa = V().partner; if (!a || !pa) return null; a.paAsk = 1; return Object.assign(d, { pn: pa.n, job: pa.job, fit: bzPaFit(a.k) }); },
    b: (c, d) => `${d.pn}: «${d.fit ? `Io faccio ${d.job} da anni: ${d.n} lo saprei mandare avanti meglio di ${bzFrom(bzFind(d.id)).replace(/ \(.*\)$/, '')}.` : `Il mio lavoro (${d.job}) non mi dà niente: e se ${d.n} lo gestissi io?`} Lascerei il mio lavoro.»`,
    o: [['Sì, è tua', (c, m) => { const a = bzFind(m.data.id); if (!a) return { _r: '' }; bzPaTake(a, true); invLog(`${a.n}: la gestisce ${m.data.pn}.`); return { _r: `${m.data.pn} lascia il lavoro e prende in mano ${m.data.n}. Adesso gli alti e bassi si portano anche a casa.` }; }],
        ['Meglio di no', (c, m) => { if (V().partner) V().partner.v = clamp(V().partner.v - (m.data.fit ? 5 : 2), 0, 100); return { _r: `«Come vuoi.» ${m.data.fit ? 'Non l\'ha presa bene: ci teneva.' : ''}` }; }]] },
  { k: 'bz_trasloco', from: 'Commercialista', when: () => false, t: (c, d) => 'Chi manda avanti ' + d.n + '?', def: 1,
    b: (c, d) => { const a = bzFind(d.id); return `Adesso vivete lontano da ${a ? a.city : 'lì'}: ${a && a.ges === 'pa' ? (V().partner ? V().partner.n : 'il coniuge') + ' non può più seguirla' : 'non puoi più seguirla tu'}. Qualcuno deve mandarla avanti.`; },
    o: [[(c, d) => { const a = bzFind(d.id); return a && a.soc ? `La affido al socio (${a.soc.n})` : 'Assumo un gestore'; }, (c, m) => { const a = bzFind(m.data.id); if (!a) return { _r: '' }; if (a.ges === 'pa' && V().partner) V().partner.job = a.paOld || V().partner.job;
          if (a.soc) { a.ges = 'soc'; bzRel(a.soc, 3); return { _r: `${a.soc.n} prende in mano tutto. «Tranquillo, ci penso io.»` }; } a.ges = 'ger'; a.ger = { n: bzNm(), sal: Math.round((BZ_SAL[a.k] || 400) * BZ_SIZE[a.sz].k), sk: 0.85 + R() * 0.3, on: 0.88 + R() * 0.12 }; return { _r: `Assunto ${a.ger.n} come gestore (${eur(a.ger.sal)} a settimana).` }; }],
        ['Vendo', (c, m) => { const a = bzFind(m.data.id); return { _r: a ? bzSell(a, Math.round(a.val * 0.9), 'trasloco') : '' }; }]] },
  { k: 'bz_ladro', from: 'Commercialista', when: () => false, t: (c, d) => 'I conti non tornano: ' + d.n, def: 0,
    b: (c, d) => { const a = bzFind(d.id); return `Controllando i conti di ${d.n} mancano circa ${eur(Math.round((a && a.steal) || 0))}. ${a && a.ges === 'soc' ? `Le uscite strane portano a ${a.soc.n}, il socio.` : `Tutto porta a ${a && a.ger ? a.ger.n : 'chi la gestisce'}.`}`; },
    o: [[(c, d) => { const a = bzFind(d.id); return a && a.ges === 'soc' ? 'Chiudo con il socio: rilevo la quota' : 'Licenzio il gestore e ne prendo un altro'; }, (c, m) => { const a = bzFind(m.data.id); if (!a) return { _r: '' }; a.steal = 0;
          if (a.ges === 'soc' && a.soc) { const q = Math.round(a.val * a.soc.q * 0.7); if (S.player.money < q) return { _r: 'Non hai i soldi per liquidarlo: resta, ma lo tieni d\'occhio.' }; S.player.money -= q; bzRel(a.soc, -25); a.soc = null; a.ges = 'ger'; a.ger = { n: bzNm(), sal: BZ_SAL[a.k] || 400, sk: 0.9 + R() * 0.2, on: 0.95 }; if (typeof webAdd === 'function') webAdd('fam-', { ttl: 'Lite con il socio' }); return { _r: `Liquidato a ${eur(q)}, con gli avvocati. L'amicizia, se c'era, è finita qui.` }; }
          a.ger = { n: bzNm(), sal: BZ_SAL[a.k] || 400, sk: 0.85 + R() * 0.3, on: 0.95 + R() * 0.05 }; return { _r: `Licenziato. Al suo posto ${a.ger.n}.` }; }],
        ['Gli do un\'altra possibilità', (c, m) => { const a = bzFind(m.data.id); if (a) { a.steal = 0; if (a.ger) a.ger.on = Math.min(1, a.ger.on + 0.04); } return { _r: 'Una chiacchierata a quattr\'occhi. Promette che non succederà più.' }; }]] }
);

/* ——— la pagina: le tue attività ——— */
const BZV = { k: 'bar', sz: 'm', city: '', soc: '', q: '0.3', ges: 'ger' };
invHTML = (function (_old) { return function () {
  if (ageNow() < 18) return ''; const I = INV(), att = I.att; I.att = []; let h; try { h = _old.apply(this, arguments); } finally { I.att = att; }
  h = h.replace(/<div style="margin-top:8px;font-size:\.88rem">Apri un'attività[\s\S]*?<\/div>/, '');
  return h + bzHTML(); }; })(invHTML);
function bzHTML() {
  const I = INV(), m = S.player.money, cities = bzCities(), cands = bzCands(), pa = V().partner;
  if (!BZV.city || !cities.some(c => c.c === BZV.city)) BZV.city = cities[0] ? cities[0].c : invCity();
  const cards = I.att.map(a => { bzFix(a); const yr = a.h.length ? Math.round(a.h.reduce((x, y) => x + y, 0) / a.h.length * 52) : 0, q = a.soc ? a.soc.q : 0;
    return `<div style="padding:8px 0;border-bottom:1px solid var(--line);font-size:.88rem"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>${uiIcon('cart')} ${esc(a.n)}</b><span><button data-bz="sell:${a.id}">Vendi (${eur(Math.round(a.val * (1 - q) * 0.9))})</button></span></div>
      <div class="mute">Gestione: ${esc(bzGesTxt(a))}${a.soc ? ` · socio ${esc(a.soc.n)} (${esc(bzWho(a.soc))}, ${Math.round(q * 100)}%, ${BZ_CAR[a.soc.car]})` : ' · tutta tua'}</div>
      <div>Ultima settimana: incassi ${eur(a.inc || 0)}, spese ${eur(a.spese || 0)}, a te <span class="${a.last >= 0 ? 'ok-t' : 'bad-t'}">${a.last >= 0 ? '+' : ''}${eur(a.last)}</span> · utile dell'ultimo anno ${eur(yr)} · vale ${eur(a.val)}${q ? ` (la tua parte ${eur(Math.round(a.val * (1 - q)))})` : ''} · in tutto ti ha dato ${a.tot >= 0 ? '+' : ''}${eur(Math.round(a.tot))}</div>
      <div style="margin-top:4px">Chi la manda avanti: <select data-bzg="${a.id}" style="width:auto">${[['ger', 'un gestore'], ['io', 'io'], ['pa', pa ? pa.n : 'il coniuge'], ['soc', 'il socio']].filter(([k]) => k !== 'soc' || a.soc).filter(([k]) => k !== 'pa' || (pa && !pa.dist)).map(([k, n]) => `<option value="${k}" ${a.ges === k ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></div></div>`; }).join('');
  const k = BZV.k, cap = bzCost(k, BZV.sz), sc = cands.find(c => c.id === BZV.soc), q = sc ? +BZV.q : 0, mine = Math.round(cap * (1 - q)), sal = BZV.ges === 'ger' ? Math.round((BZ_SAL[k] || 400) * BZ_SIZE[BZV.sz].k) : 0;
  const est = Math.round(cap * (INV_ATT[k].mu + (BZ_SALR[k] || 0.15))), fit = BZV.ges === 'pa' && pa ? (bzPaFit(k) ? `${pa.n} fa ${pa.job}: è adatta a gestirla` : `${pa.n} fa ${pa.job}: dovrebbe imparare da zero`) : '';
  const sel = (id, opts, v) => `<select data-bzo="${id}" style="width:auto">${opts.map(([a, b]) => `<option value="${a}" ${String(v) === String(a) ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select>`;
  const form = I.att.length >= 4 ? '<p class="mute">Hai già quattro attività.</p>' : `<div class="kv" style="font-size:.88rem;margin-top:8px">
      <span>Cosa</span><span>${sel('k', Object.entries(INV_ATT).map(([z, A]) => [z, A.n]), k)}</span>
      <span>Dove</span><span>${sel('city', cities.map(c => [c.c, c.c + ' (' + c.why + ')']), BZV.city)}</span>
      <span>Quanto grande</span><span>${sel('sz', Object.entries(BZ_SIZE).map(([z, s]) => [z, s.n + ' — ' + eur(bzCost(k, z))]), BZV.sz)}</span>
      <span>Con chi</span><span>${sel('soc', [['', 'da solo']].concat(cands.map(c => [c.id, c.n + ' (' + c.who + ')'])), BZV.soc)} ${sc ? sel('q', [['0.2', 'al 20%'], ['0.3', 'al 30%'], ['0.5', 'al 50%']], BZV.q) : ''}</span>
      <span>Chi la manda avanti</span><span>${sel('ges', [['ger', 'un gestore assunto'], ['io', 'io']].concat(pa && !pa.dist ? [['pa', pa.n]] : []).concat(sc ? [['soc', sc.n + ', il socio']] : []), BZV.ges)}</span>
      <span>Il conto</span><span>capitale ${eur(cap)}${sc ? `, la tua parte ${eur(mine)} (${sc.n} mette ${eur(cap - mine)})` : ''} · utile previsto all'anno circa ${eur(est)}${sal ? ` meno il gestore (${eur(sal * 52)})` : ''}${BZV.ges === 'io' ? (bzCanRun() ? ' · ti costerà tempo ogni settimana' : ' · <span class="bad-t">con il tuo lavoro non hai il tempo</span>') : ''}${fit ? ' · ' + esc(fit) : ''}${sc ? ` · ${sc.n} è ${BZ_CAR[sc.car]}` : ''}</span></div>
    <button data-bz="open" ${m < mine ? 'disabled' : ''}>Apri${m < mine ? ' (non hai abbastanza soldi)' : ''}</button>`;
  return `<div class="card"><h3>🏪 Le tue attività</h3><p class="mute" style="font-size:.84rem;margin-top:0">Un'attività è un piccolo pezzo di vita: chi ci metti dentro, chi la manda avanti e dove conta quanto i soldi.</p>${cards || '<p class="mute">Nessuna attività per ora.</p>'}
    <h4 style="margin:12px 0 0">Aprire un'attività</h4>${form}</div>`;
}
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('change', e => { const t = e.target; if (!t || !t.dataset) return;
    if (t.dataset.bzo) { BZV[t.dataset.bzo] = t.value; if (t.dataset.bzo === 'soc' && !t.value && BZV.ges === 'soc') BZV.ges = 'ger'; render(); }
    if (t.dataset.bzg) { const a = bzFind(t.dataset.bzg); if (!a) return; const g = t.value;
      if (g === 'io' && !bzCanRun()) { toast('Con il tuo lavoro non hai il tempo'); render(); return; }
      if (a.ges === 'pa' && g !== 'pa' && V().partner) V().partner.job = a.paOld || V().partner.job;
      if (g === 'pa') bzPaTake(a, false); else { a.ges = g; if (g === 'ger' && !a.ger) a.ger = { n: bzNm(), sal: Math.round((BZ_SAL[a.k] || 400) * BZ_SIZE[a.sz].k), sk: 0.85 + R() * 0.3, on: 0.88 + R() * 0.12 }; }
      invLog(`${a.n}: adesso la gestisce ${bzGesTxt(a)}.`); toast('Gestione: ' + bzGesTxt(a)); saveLocal(); render(); } });
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-bz]'); if (!t) return; const [a, b] = t.dataset.bz.split(':'); let r = '';
    if (a === 'open') r = bzOpen({ k: BZV.k, sz: BZV.sz, city: BZV.city, soc: BZV.soc, q: BZV.q, ges: BZV.ges });
    if (a === 'sell') { const x = bzFind(b); if (x) { bzFix(x); r = bzSell(x, Math.round(x.val * 0.9), 'vendita'); } }
    if (r) toast(r); saveLocal(); render(); });
}
