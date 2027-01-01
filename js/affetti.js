/* GPverse · Novanta — gli affetti: amicizie e amori che evolvono, cose da fare in gruppo con parenti e amici (V.0.124.0) */
'use strict';
/* - Amicizie a tappe: conoscente → amico → amico vero → amico di una vita. Contano il rapporto (v) e le cose vissute insieme (pt).
     Ogni amico ha un carattere; si litiga, si fa pace, ci si perde di vista e a volte ci si ritrova.
   - Gli affetti si conoscono fra loro: v.trio tiene quanto vanno d'accordo a due a due (parenti, amici, chi ti sta accanto).
   - Da un'amicizia può nascere un amore; le storie cominciano dai primi appuntamenti (partner.fq) e hanno fasi e tappe.
   - Azioni di gruppo: scegli chi, scegli cosa. Vale in tutte le modalità: la vita privata è una sola (S.vita). */

const AFF_ST = ['', 'conoscente', 'amic*', 'amic* ver*', 'amic* di una vita'];
const AFF_CAR = { all: ['allegr*', 'dove arriva si ride'], lea: ['leale', 'quello che promette, lo fa'], per: ['permalos*', 'si offende facilmente, ma poi passa'], avv: ['avventuros*', 'ha sempre un\'idea nuova'], ris: ['riservat*', 'parla poco, ascolta molto'], amb: ['ambizios*', 'pensa sempre al prossimo passo'] };
function affO(t, g) { return String(t).replace(/\*/g, g === 'f' ? 'a' : 'o'); }
function affLo(g) { return g === 'f' ? 'la' : 'lo'; }
function affGli(g) { return g === 'f' ? 'le' : 'gli'; }
function affH(s) { let h = 7; s = String(s); for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
function affCap(t) { return t ? t[0].toUpperCase() + t.slice(1) : t; }
function affAge(a) { return naEta(a, a.b); }
function affCous(a) { return /^cugin/.test(a.how || ''); }
function affTp(o, t, k) { o.tp = o.tp || []; if (k && o.tp.some(x => x.k === k)) return; o.tp.push({ s: S.season, w: S.week, t, k: k || undefined }); if (o.tp.length > 16) { const i = o.tp.findIndex((x, j) => j && !x.k); if (i > 0) o.tp.splice(i, 1); } }   // V.0.168.0: le tappe importanti (con una chiave) non si perdono mai
// ai dati di un amico mancano le tappe (salvataggi di prima, amici della prima ora): si completano una volta sola, senza tirare a caso
function affFix(a) {
  if (a.st != null) return a;
  const h = affH(a.id), old = /infanzia|elementari|cugin/.test(a.how || '') || bondNow() - a.b > 260;
  a.v = Math.max(a.v, 20); a.car = Object.keys(AFF_CAR)[(h >>> 7) % 6]; a.at = h % 100 < (a.g === 'f' ? 45 : 14) ? 1 : 0; a.am = 0;
  a.st = a.v >= 65 && old ? 3 : a.v >= 30 ? 2 : 1; a.pt = [0, 0, 20, 55][a.st]; a.v0 = a.v;
  return a;
}
{ const _vf = VF; VF = function () { const v = _vf.apply(this, arguments); v.amici.forEach(affFix); v.persi = v.persi || []; v.trio = v.trio || {}; v.cd = v.cd || {}; return v; }; }

/* ---------- le persone, tutte insieme ---------- */
function affAll() {
  const v = VF(), L = [], pa = v.partner, far = !vaAtHome() && vaParFar(), kid = ageNow() < 14;
  if (pa) L.push({ id: 'PA', ty: 'pa', n: pa.n, o: pa, g: pa.g, eta: naEta(pa, pa.since), far: !!pa.dist });
  v.figli.forEach((f, i) => L.push({ id: 'K' + i + f.n, ty: 'kid', n: f.n, o: f, g: f.g, eta: vitaAge(f.b), far: false }));
  v.fam.gen.forEach(g => L.push({ id: g.id, ty: 'gen', n: affCap(g.r), o: g, g: g.id === 'ma' ? 'f' : 'm', eta: vaAge(g.nato), far }));
  v.fam.fr.forEach(g => L.push({ id: g.id, ty: 'fr', n: g.n, o: g, g: g.g, eta: vaAge(g.nato), far }));
  v.amici.slice().sort((a, b) => b.st - a.st || b.v - a.v).forEach(a => L.push({ id: a.id, ty: 'am', n: a.n, o: a, g: a.g, eta: affAge(a), far: !kid && !!(a.lontano || vgFriendKm(a) > 60) }));
  return L;
}
function affV(x) { return x.ty === 'kid' ? kidV(x.o) : x.o.v; }
function affUp(x, d) { x.o.v = clamp(affV(x) + d, 0, 100); if (x.ty !== 'pa') x.o.lc = bondNow(); }
/* quanto vanno d'accordo due persone fra loro */
function affPair(a, b) {
  const T = V().trio || (V().trio = {}), k = [a.id, b.id].sort().join('|'); if (T[k] != null) return T[k];
  const fam = x => x.ty === 'gen' || x.ty === 'fr', h = affH(k) % 20, kid = a.ty === 'kid' || b.ty === 'kid', amk = a.ty === 'am' ? a.o : b.ty === 'am' ? b.o : null, pa = a.ty === 'pa' || b.ty === 'pa';
  if (kid && amk) return 12 + (amk.st || 1) * 10 + h;   // V.0.169.0: un amico che si vede poco non è già uno zio
  return kid ? 62 + h : fam(a) && fam(b) ? 58 + h : pa ? 34 + h : a.ty === 'am' && b.ty === 'am' ? (/infanzia|elementari|classe|superiori/.test(a.o.how) && /infanzia|elementari|classe|superiori/.test(b.o.how) ? 45 : 30) + h : 40 + h;
}
function affPairAdd(a, b, d) { const p = clamp(affPair(a, b) + d, 0, 100); V().trio[[a.id, b.id].sort().join('|')] = Math.round(p); return p; }
function affPairW(p) { return p >= 75 ? 'inseparabili' : p >= 55 ? 'amici' : p >= 35 ? 'si conoscono' : p >= 20 ? 'si sopportano' : 'non si possono vedere'; }

/* ---------- cose da fare in gruppo ---------- */
// cost: a testa; far: va bene anche con chi vive lontano; kid: si può fare anche da bambini; amin: età minima di tutti
const AFF_G = {
  cena: { n: 'Cena a casa', cost: 10, cd: 2, dv: 4, ser: 3, kid: 1, t: ['Tavola lunga, sedie spaiate e una pentola di pasta che non finisce mai.', 'Si cena tardi, si parla sopra gli altri e nessuno guarda il telefono.'] },
  pranzo: { n: 'Il pranzo della domenica', cost: 0, cd: 3, dv: 5, ser: 4, kid: 1, when: L => L.some(x => x.ty === 'gen') && L.length > 1, no: 'Serve almeno un genitore', t: ['Lasagne, arrosto e il caffè sul divano: si finisce alle cinque.', 'Le solite storie di famiglia, raccontate per l\'ennesima volta. E si ride lo stesso.'] },
  giochi: { n: 'Giochi da tavolo o film', cost: 0, cd: 2, dv: 3, ser: 2, kid: 1, t: ['Una partita infinita: alla fine nessuno ricorda chi ha vinto.', 'Film sul divano, coperte e popcorn dappertutto.'] },
  calcetto: { n: 'Partitella al campetto', cost: 6, cd: 2, dv: 5, ser: 3, kid: 1, min: 2, amin: 5, amax: 62, t: ['Squadre fatte a caso, zaini per pali e un gol contestato per tutta la sera.', 'Due ore di pallone e la birra (o l\'aranciata) dopo.'] },
  pizza: { n: 'Pizza tutti insieme', cost: 20, cd: 2, dv: 5, ser: 3, t: ['Un tavolo lungo, le pizze in mezzo e il conto diviso male.', 'Si ride tanto che dal tavolo vicino si girano.'] },
  gita: { n: 'Una gita fuori porta', cost: 22, cd: 4, dv: 6, ser: 5, kid: 1, t: ['Il lago, i panini, una passeggiata più lunga del previsto.', 'Un borgo in collina, foto di gruppo e gelato prima di tornare.'] },
  grigliata: { n: 'Una grigliata', cost: 14, cd: 5, dv: 6, ser: 4, min: 3, when: () => S.week >= 28 || S.week <= 6, no: 'Con la bella stagione', t: ['Chi accende il fuoco, chi dà consigli non richiesti, chi mangia prima degli altri.', 'Carne un po\' bruciata, chitarra stonata, serata perfetta.'] },
  parco: { n: 'Parco divertimenti', cost: 48, cd: 10, dv: 7, ser: 5, amin: 4, amax: 70, when: L => ageNow() < 18 || L.some(x => x.eta <= 17), no: 'Serve qualcuno sotto i 18 anni', kid: 1, t: ['Montagne russe, zucchero filato e tutti senza voce.', 'Una giornata intera tra le giostre: a casa si dorme in piedi.'] },
  stadio: { n: 'Tutti allo stadio', cost: 18, cd: 4, dv: 5, ser: 3, when: () => vitaWork() && inSeason(), no: 'A campionato in corso', t: ['Li senti dalla tribuna per tutta la partita. Dopo, foto e panini.', 'Sciarpe per tutti e un posto a tavola dopo la partita.'] },
  serata: { n: 'Serata fuori', cost: 45, cd: 3, dv: 6, ser: 4, amin: 18, late: 1, when: L => !L.some(x => x.ty === 'gen'), no: 'Non con i genitori', t: ['Un locale, poi un altro, poi un cornetto alle quattro.', 'Concerto in piazza e poi a parlare sulle panchine fino a tardi.'] },
  casa: { n: 'Torni a casa e li vedi tutti', cost: 20, cd: 5, dv: 7, ser: 5, far: 1, trip: 1, when: L => L.every(x => x.ty === 'gen' || x.ty === 'fr' || (x.ty === 'am' && !x.o.lontano && !x.o.pl)) && L.some(x => x.far), no: 'Solo con chi vive dove sei cresciuto', t: ['Un viaggio lungo, una tavolata e il quartiere di sempre. Riparti con le vaschette piene.', 'Due giorni nel posto dove sei cresciuto, e ti sembra di non essere mai andato via.'] },
  video: { n: 'Videochiamata di gruppo', cost: 0, cd: 2, dv: 2, ser: 1, far: 1, min: 2, when: L => L.some(x => x.far), no: 'Per chi vive lontano', t: ['Parlano tutti insieme, uno resta bloccato con la bocca aperta: una meraviglia.'] },
  weekend: { n: 'Un weekend via', cost: 160, cd: 10, dv: 8, ser: 6, far: 1, tired: 1, t: ['Una casa in affitto, la spesa fatta in dieci minuti e carte fino a notte.', 'Terme, montagna e una cena che non finiva più.'] },
  vacanza: { n: 'Una settimana di vacanza', cost: 620, cd: 26, dv: 11, ser: 10, far: 1, hol: 1, t: ['Mare, ombrelloni vicini e cene sul porto. Una settimana che resterà nelle foto.', 'Una casa grande, turni per la doccia e tramonti da cartolina.'] }
};
const AFF_KT = {   // V.0.158.0: le stesse cose, viste da un bambino
  cena: ['Tavola lunga, sedie spaiate e una pentola di pasta che non finisce mai.', 'I grandi parlano, voi sotto il tavolo avete già inventato un gioco.'],
  giochi: ['Una partita infinita: alla fine nessuno ricorda chi ha vinto.', 'Un cartone sul divano, coperte e popcorn dappertutto.'],
  calcetto: ['Zaini per pali e un gol contestato fino all\'ora di merenda.', 'Due ore di pallone, poi l\'aranciata tutta d\'un fiato.'],
  gita: ['Il lago, i panini e i sassi da far rimbalzare sull\'acqua.', 'Una passeggiata, un gelato e la testa contro il finestrino al ritorno.'],
  grigliata: ['I grandi intorno al fuoco, voi a rincorrervi con le dita unte.', 'Carne un po\' bruciata e una partita sul prato finché fa buio.'],
  stadio: ['Li senti dalla tribuna per tutta la partita. Dopo, foto e panini.', 'Hanno fatto un cartellone con il tuo nome. Dopo, merenda per tutti.']
};
let AFF_SEL = new Set(), AFF_OFF = false, AFF_TAB = 'p';
function affSel() { const L = affAll(); return L.filter(x => AFF_SEL.has(x.id)); }
function affCost(k, L, off) { const x = AFF_G[k]; if (ageNow() < 16) return 0; const mine = 1 + L.filter(z => z.ty !== 'am').length + (off ? L.filter(z => z.ty === 'am').length : 0); return x.cost * mine + (x.trip ? vgTrip(vgKm(vgHomeTown())).c : 0); }
// perché no: 'x' = qui non ha senso (non si mostra), altrimenti il motivo
function affWhy(k, L) {
  const x = AFF_G[k], v = V(), now = bondNow(), age = ageNow(); if (!x || !L.length) return 'x';
  if (age < 14 && !x.kid) return 'x'; if (age < 18 && (k === 'serata' || ((k === 'weekend' || k === 'vacanza') && !L.some(z => z.ty === 'gen')))) return 'x';
  if (L.filter(z => x.far || !z.far).length < (x.min || 1)) return L.every(z => z.far) ? 'x' : 'siete in pochi'; if (x.when && !x.when(L)) return 'x';
  if (!x.far && L.every(z => z.far)) return 'x';
  if (L.some(z => z.eta < (x.amin || 0) || z.eta > (x.amax || 120))) return 'non è per tutti';
  const cd = v.cd['grp' + k + (L.some(z => z.ty === 'am') ? 'A' : 'F')]; if (cd && now - cd < x.cd) return 'fatto da poco';
  if (x.hol && !famHoliday()) return 'quando sei libero';
  return null;
}
/* ritorna una frase (non si fa) oppure { t, h } da mostrare in una scheda */
function affGo(k, ids, off) {
  const v = VF(), x = AFF_G[k], now = bondNow(), L0 = affAll().filter(z => ids.includes(z.id)), why = affWhy(k, L0);
  if (why) return why === 'x' ? 'Con questo gruppo non si può fare' : affCap(why);
  if (v.grpW && v.grpW.w === now && v.grpW.n >= 2) return 'Questa settimana avete già fatto abbastanza: alla prossima';
  if (affCost(k, L0, off) > (S.player.money || 0)) return 'Non hai abbastanza soldi';
  const no = [], L = [];
  L0.forEach(z => { const a = z.o;
    if (a.lite) return no.push([z, 'avete litigato e non vuole venire']); const P = typeof pgOf === 'function' ? pgOf(z.ty, a) : null;
    if (z.far && !x.far) return no.push([z, 'vive troppo lontano']);
    const p = z.eta < 3 ? 1 : z.ty === 'pa' || z.ty === 'kid' || (z.ty === 'fr' && P && P.conTe) ? 0.97 : z.ty === 'gen' ? 0.93 : z.ty === 'fr' ? 0.72 + affV(z) / 400 : 0.5 + affV(z) / 220 - (x.cost >= 100 && !off ? 0.12 : 0);
    if (R() > p) return no.push([z, P ? pgNo(z) : 'questa volta non può' ]); L.push(z); });
  v.grpW = v.grpW && v.grpW.w === now ? { w: now, n: v.grpW.n + 1 } : { w: now, n: 1 };
  const noT = no.map(([z, w]) => `${esc(z.n)}: ${w}`).join('<br>');
  if (L.length < (x.min || 1)) return { t: x.n, h: `<p>Alla fine non se n'è fatto niente.</p><p class="mute">${noT}</p>` };
  v.cd['grp' + k + (L0.some(z => z.ty === 'am') ? 'A' : 'F')] = now;
  const cost = affCost(k, L, off); if (cost) S.player.money = Math.max(0, S.player.money - cost);
  const rows = L.map(z => { const was = Math.round(affV(z)); let d = x.dv + (off && z.ty === 'am' ? 2 : 0) + (z.o.car === 'all' ? 1 : 0); if (z.o.gw === now || was >= 80) d = Math.ceil(d / 2); z.o.gw = now; affUp(z, d); return `<tr><td>${esc(z.n)}</td><td class="n">${was} → <b>${Math.round(affV(z))}</b></td></tr>`; });
  // e fra di loro
  const nt = [];
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j], p = affPair(a, b), hot = (p < 30 ? 0.2 : p < 45 ? 0.05 : 0.01) + ((a.o.car === 'per') + (b.o.car === 'per')) * 0.04;
    if (Math.min(a.eta, b.eta) >= 6 && R() < hot) { affPairAdd(a, b, -9); nt.push(`${esc(a.n)} e ${esc(b.n)} hanno discusso per una sciocchezza.`); continue; }
    const q = affPairAdd(a, b, x.dv >= 7 ? 6 : 4);
    if (p < 55 && q >= 55) nt.push(a.ty !== 'am' || b.ty !== 'am' ? `${esc(a.n)} e ${esc(b.n)} ormai vanno proprio d'accordo.` : `${esc(a.n)} e ${esc(b.n)} sono diventati amici fra loro.`);
    else if (p < 75 && q >= 75) nt.push(`${esc(a.n)} e ${esc(b.n)} sono inseparabili.`);
  }
  if (v.partner && L.some(z => z.ty === 'pa') && L.some(z => z.ty === 'gen')) v.partner.met = true;
  const ser = x.ser + (L.length >= 4 ? 1 : 0) - (nt.some(t => /discusso/.test(t)) ? 2 : 0); v.ser = clamp(v.ser + ser, 0, 100);
  let ex = ''; const pl = vitaWho() === 'player' && S.player.status !== 'retired';
  if (pl && x.late && evCtx().matchSoon) { S.player.cond = clamp(S.player.cond - 3, 30, 100); ex = ', condizione -3: la partita è vicina'; }
  else if (pl && (x.tired || x.trip) && inSeason()) { S.player.cond = clamp(S.player.cond - 2, 30, 100); ex = ', condizione -2'; }
  else if (pl && k === 'vacanza') S.player.cond = clamp(S.player.cond + 4, 30, 100);
  return { t: x.n, ok: 1, h: `<p>${esc(pick((ageNow() < 14 && AFF_KT[k]) || x.t))}</p><table class="nostack">${rows.join('')}</table>${nt.length ? `<p>${nt.join('<br>')}</p>` : ''}${noT ? `<p class="mute">${noT}</p>` : ''}<p class="mute">Serenità ${ser >= 0 ? '+' : ''}${ser}${cost ? ', ' + eur(cost) : ''}${ex}</p>` };
}

/* ---------- le amicizie evolvono ---------- */
function affNeed(a) {
  if (a.lite) return 'Avete litigato: prima di tutto bisogna chiarirsi.';
  if (a.st === 1) return a.v < 55 ? 'Vi conoscete da poco: vedetevi un po\' di più.' : 'Ancora qualche giornata insieme e sarete amici.';
  if (a.st === 2) return a.v < 72 ? 'Siete amici. Per diventare amici veri serve più confidenza.' : a.pt < 45 ? 'Vi volete bene, ma avete ancora poche cose vissute insieme.' : 'Un amico vero si riconosce nel momento del bisogno.';
  if (a.st === 3) return bondNow() - a.b < 520 && !/infanzia|elementari/.test(a.how || '') ? 'Su questa persona puoi contare. Il resto lo fanno gli anni.' : a.v < 80 || a.pt < 110 ? 'Su questa persona puoi contare. Continuate a esserci l\'uno per l\'altro.' : 'Ormai è una di quelle amicizie che non finiscono.';
  return 'Uno di quei legami che si contano sulle dita di una mano.';
}
function affStep(a, st, t) { const up = st > a.st; a.st = st; affTp(a, affCap(affO(AFF_ST[st], a.g))); if (t) addMsg(a.n, up ? 'Un\'amicizia che cresce' : 'Vi siete allontanati', t); }
function affLose(a, why) { const v = V(); v.amici = v.amici.filter(z => z !== a); a.quando = bondNow(); a.lite = null; affTp(a, 'Vi siete persi di vista'); v.persi = [a].concat(v.persi || []).slice(0, 8); AFF_SEL.delete(a.id); if (why) addMsg('Vita', 'Persi di vista', why); }
function affBack(a, d) { const v = V(); v.persi = (v.persi || []).filter(z => z.id !== a.id); if (v.amici.some(z => z.id === a.id)) return; a.st = Math.max(1, Math.min(2, a.st)); a.v = d || 45; a.v0 = a.v; a.lc = bondNow(); a.am = 0; affTp(a, 'Vi siete ritrovati'); v.amici.push(a); }
function affWeek() {
  const v = VF(), now = bondNow(), age = ageNow();
  v.amici.slice().forEach(a => {
    if (a.v > a.v0) a.pt += (a.v - a.v0) * 0.6; if (now - (a.lc || 0) <= 1) a.pt += 1;   // tutto quello che fate insieme resta, da qualunque parte venga
    a.v = clamp(a.v + [0, -0.12, 0.04, 0.09, 0.12][a.st] - (a.lite ? 0.5 : 0), 0, 100); if (a.am > 0) a.am = Math.max(0, a.am - 0.25);
    if (a.lite && now - a.lite > 26) a.lite = null;
    if (a.st === 1 && a.v >= 55 && a.pt >= 12) affStep(a, 2, age < 14 ? `Tu e ${a.n} vi cercate sempre: stessa panchina, stessa squadra, metà merenda per uno. Adesso siete amici.` : `${a.n} non è più solo una conoscenza: vi scrivete quasi ogni giorno, e il sabato si dà per scontato che ci siate tutti e due.`);
    else if (a.st === 2 && a.v >= 82 && a.pt >= 90) affStep(a, 3, `${age < 14 ? `Tu e ${a.n} avete un segreto, un saluto tutto vostro e sempre un posto tenuto per l'altro.` : `Dopo tutto quello che avete passato, con ${a.n} non serve più nemmeno spiegarsi.`} È ${a.g === 'f' ? 'un\'amica vera' : 'un amico vero'}.`);
    else if (a.st === 3 && a.v >= 80 && a.pt >= 110 && (now - a.b >= 520 || (/infanzia|elementari/.test(a.how || '') && age >= 18))) affStep(a, 4, `Tu e ${a.n} vi conoscete da una vita. ${age < 25 ? 'Sono cambiate le scuole, le squadre, le compagnie' : 'Sono cambiate le case, i lavori, le squadre'}: voi no.`);
    else if (a.st === 4 && a.v < 45) affStep(a, 3, `Con ${a.n} vi sentite sempre meno. L'affetto resta, l'abitudine no.`);
    else if (a.st === 3 && a.v < 36) affStep(a, 2, `Con ${a.n} non è più come prima: ${a.lontano ? 'la distanza si sente' : 'sempre un impegno, sempre «la prossima settimana»'}.`);
    else if (a.st === 2 && a.v < 22) affStep(a, 1, `Tu e ${a.n} ormai vi salutate e poco più.`);
    else if (a.st === 1 && a.v <= 10) affLose(a, `Tu e ${a.n} ${age < 14 ? 'non giocate più insieme' : 'non vi sentite più'} da mesi. Senza un litigio, senza un motivo: è andata così. Se vuoi, puoi sempre ${age < 14 ? 'invitar' : 'ricontattar'}${affLo(a.g)}${age < 14 ? ' di nuovo' : ''}.`);
    a.v0 = a.v;
  });
  // coppie fra i tuoi amici: qualcuna finisce
  v.amici.forEach(a => { if (a.fid && !a.sp && R() < 0.0025) { const b = v.amici.find(z => z.id === a.fid); a.fid = null; if (b) { b.fid = null; affPairAdd({ id: a.id, ty: 'am', o: a }, { id: b.id, ty: 'am', o: b }, -45); addMsg('Amici', 'Si sono lasciati', `${a.n} e ${b.n} si sono lasciati. Adesso, quando si organizza qualcosa, tutti ti chiedono: «Ma viene anche…?»`); } } });
  if (vitaOpen() || now - (v.lastG || -99) < 6 || R() > 0.1) return;
  const L = [], ok = (k, w) => !v.cd[k] || now - v.cd[k] >= w, am = v.amici, near = am.filter(a => !a.lontano && !a.lite), love = affLoveable;
  if (near.some(a => a.st === 2 && a.v >= 68 && a.pt >= 40) && ok('v_affProva', 16)) L.push('v_affProva', 'v_affProva');
  if (near.some(a => a.st >= 3) && ok('v_affProva', 60)) L.push('v_affProva');
  if (near.some(a => a.st >= 2) && ok('v_affLite', 40)) L.push('v_affLite');
  if (am.some(a => a.lite && now - a.lite >= 3)) L.push('v_affPace', 'v_affPace', 'v_affPace');
  if (v.persi.some(a => now - a.quando >= 26) && ok('v_affRit', 50)) L.push('v_affRit');
  if (affDuel() && ok('v_affDue', 90)) L.push('v_affDue');
  if (affMatch() && ok('v_affCoppia', 60)) L.push('v_affCoppia');
  if (!v.partner && near.some(a => love(a) && (a.am >= 25 || (a.at && a.v >= 66))) && ok('v_affScint', 40)) L.push('v_affScint');
  const pa = v.partner;
  if (pa && !pa.fq && !pa.dist && pa.v >= 38 && pa.v < 66 && now - pa.since >= 104 && ok('v_affRout', 60)) L.push('v_affRout');
  if (pa && age >= 18 && near.some(affRival) && ok('v_affGel', 80)) L.push('v_affGel');
  if (!pa && age >= 18 && (v.ex || []).some(x => x.g && !x.nt && !x.back && naEta(x, x.fine) >= 18 && now - x.fine >= 40) && ok('v_affEx', 80)) L.push('v_affEx');
  if (L.length) affSpawn(pick(L));
}
function affSpawn(k, d) { const ok = vitaSpawn(k, d || {}); if (ok) V().lastG = bondNow(); return ok; }
function affLoveable(a) { const v = V(), c = v.cerca; const me = ageNow(), e = affAge(a), okE = me >= 18 ? e >= 18 && Math.abs(e - me) <= 15 : me >= 13 && e >= 13 && e < 18 && Math.abs(e - me) <= 2;   // V.0.141.0: anche fra ragazzi, solo coetanei
  return okE && !v.cotta && !affCous(a) && !a.sp && !a.fid && !a.lite && !(a.no && bondNow() - a.no < 104) && (c === 'b' || c === a.g); }
function affRival(a) { const c = V().cerca; return !affCous(a) && !a.sp && a.v >= 72 && affAge(a) >= 18 && (c === 'b' || c === a.g) && affPair({ id: 'PA', ty: 'pa', o: V().partner }, { id: a.id, ty: 'am', o: a }) < 55; }
function affMatch() { const l = V().amici.filter(a => !a.sp && !a.fid && !affCous(a) && !a.lontano && affAge(a) >= 18); for (const a of l) for (const b of l) if (a.g === 'f' && b.g === 'm' && Math.abs(affAge(a) - affAge(b)) <= 12 && affPair({ id: a.id, ty: 'am', o: a }, { id: b.id, ty: 'am', o: b }) >= 58) return [a, b]; return null; }
function affDuelW(a, b) {   // V.0.166.0: sui figli litiga chi ti sta accanto, e solo se in casa ci sono bambini; la casa dei nonni è affare di famiglia
  const pa = a.ty === 'pa' || b.ty === 'pa', L = ['chi ospita il prossimo Natale', 'una frase detta a tavola'];
  if (pa && V().figli.some(f => vitaAge(f.b) < 18)) L.push('come vanno educati i bambini'); if (!pa) L.push('i soldi della casa dei nonni'); return L;
}
function affDuel() { const me = ageNow(), l = affAll().filter(x => (me < 14 ? x.eta >= 4 && x.eta < 15 && x.ty !== 'gen' : x.eta >= 14) && x.ty !== 'kid' && !x.o.lite && (x.ty !== 'am' || x.o.st >= 2)), c = []; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) if ((V().trio || {})[[l[i].id, l[j].id].sort().join('|')] != null || (l[i].ty !== 'am' && l[j].ty !== 'am')) c.push([l[i], l[j]]); if (!c.length) return null; c.sort((a, b) => affPair(...a) - affPair(...b)); return pick(c.slice(0, 3)); }
{ const _vw = vaWeek; vaWeek = function () { const r = _vw.apply(this, arguments); try { affWeek(); } catch (e) { console.error(e); } return r; }; }
{ const _pf = vaPickFriend; vaPickFriend = function (f) { return _pf.call(this, a => !a.lite && (!f || f(a))); }; }

/* ---------- a tu per tu: chiarirsi, confidarsi, uscire a due ---------- */
Object.assign(VA_ACT, {
  chiar: { n: 'Chiaritevi', cd: 3, cost: 0, dv: 6, ser: 2 },
  sfogo: { n: 'Confidati', cd: 8, cost: 0, dv: 4, ser: 5 },
  due: { n: 'Un\'uscita a due', cd: 3, cost: 60, dv: 6, ser: 3 }
});
{ const _va = vaAct; vaAct = function (id, k) {
  const p = vaFind(id), v = V(), now = bondNow(), a = VA_ACT[k], ck = 'va' + k + id;
  if (p && p.lite && k !== 'chiar') return `Con ${p.n} hai litigato: prima dovete chiarirvi`;
  if (!p || !/^(chiar|sfogo|due)$/.test(k)) return _va.apply(this, arguments);
  if (v.cd[ck] && now - v.cd[ck] < a.cd) return 'Lo hai fatto da poco: aspetta qualche settimana';
  const teen = ageNow() < 18, cost = !a.cost ? 0 : ageNow() < 16 ? 0 : teen ? 15 : a.cost;
  if (cost > (S.player.money || 0)) return 'Non hai abbastanza soldi';
  if (k === 'due' && (!affLoveable(p) || v.partner)) return '';
  v.cd[ck] = now; p.lc = now; if (cost) S.player.money -= cost;
  if (k === 'chiar') {
    if (R() < (p.car === 'per' ? 0.45 : 0.7) + p.st * 0.05) { p.lite = null; p.pt += 6; p.v = clamp(p.v + 10, 0, 100); v.ser = clamp(v.ser + 3, 0, 100); affTp(p, 'Avete litigato e fatto pace'); return `Tu e ${p.n} vi siete chiariti: un abbraccio e tutto passa (rapporto +10, serenità +3)`; }
    p.v = clamp(p.v - 2, 0, 100); return `${p.n} è ancora arrabbiat${p.g === 'f' ? 'a' : 'o'}: serve un po' di tempo`;
  }
  if (k === 'sfogo') { const g = v.ser < 45 ? 8 : 4; v.ser = clamp(v.ser + g, 0, 100); p.v = clamp(p.v + 4, 0, 100); return pick([`Racconti tutto a ${p.n}. Non ha una soluzione, ma ascolta fino in fondo`, `${p.n} ti dice quello che nessun altro ti direbbe. Avevi bisogno di sentirlo`]) + ` (rapporto +4, serenità +${g})`; }
  p.v = clamp(p.v + a.dv, 0, 100); v.ser = clamp(v.ser + 3, 0, 100); const was = p.am; p.am = clamp((p.am || 0) + (p.at ? rint(12, 20) : rint(1, 6)), 0, 100);
  if (teen) return (p.at ? pick([`Un gelato con ${p.n}: gli altri dovevano venire, ma non vi siete accorti che mancavano`, `Tornate a casa insieme, e la strada sembra troppo corta`]) : pick([`Un pomeriggio con ${p.n}, a ridere di niente`, `${p.n} ti chiede consiglio su una persona che ${affGli(p.g)} piace. Non sei tu`])) + ` (rapporto +${a.dv}${cost ? ', ' + eur(cost) : ''})` + (was < 30 && p.am >= 30 ? '. Fra voi c\'è qualcosa' : '');
  return (p.at ? pick([`Cena con ${p.n}: vi accorgete che il locale sta chiudendo solo quando spengono le luci`, `Una passeggiata con ${p.n}. A un certo punto smettete di parlare, e va bene così`]) : pick([`Una bella serata con ${p.n}, da amici`, `${p.n} ti racconta di una persona che ${affGli(p.g)} piace. Non sei tu`])) + ` (rapporto +${a.dv}, ${eur(a.cost)})` + (was < 30 && p.am >= 30 ? '. Fra voi c\'è qualcosa' : '');
}; }
/* dirlo o non dirlo */
function affDeclare(id, sure) {
  const v = VF(), a = v.amici.find(z => z.id === id); if (!a || v.partner) return {};
  if (sure || R() < (a.at ? clamp(0.4 + (a.am || 0) / 130 + (a.v - 60) / 300, 0.2, 0.95) : 0.03)) {
    v.amici = v.amici.filter(z => z !== a); AFF_SEL.delete(a.id); const now = bondNow(), eta = affAge(a);
    v.partner = { n: a.n, g: a.g, eta, job: a.job || vitaJob(a.g, eta), since: now, v: clamp(Math.round(a.v), 58, 84), am0: Object.assign({}, a, { am: 0 }), tpK: 1, tp: [{ s: Math.floor(a.b / 52), w: a.b % 52, t: 'Vi siete conosciuti: ' + vaHowG(a.how, a.g), k: 'con' }, { s: S.season, w: S.week, t: 'Da amici a qualcosa di più', k: 'ins' }] };
    return vitaFx({ ser: 10, _r: `${a.n} ti guarda e ride: «Ce ne hai messo di tempo.» State insieme.` });
  }
  a.am = 0; a.no = bondNow(); a.v = clamp(a.v - (a.st >= 3 ? 8 : 14), 0, 100); affTp(a, 'Hai detto quello che provavi');
  return vitaFx({ ser: -7, _r: `${a.n} ti prende la mano: «Ti voglio bene, ma non così.» Per un po' sarà strano vedersi.` });
}

/* ---------- le storie d'amore: fasi e tappe ---------- */
function affFase(pa) {
  const w = bondNow() - pa.since; if (pa.fq) return pa.v >= 55 ? 'primi appuntamenti: c\'è intesa' : 'primi appuntamenti: vi state conoscendo';
  return pa.v < 30 ? 'in crisi' : pa.v < 45 ? 'vi state allontanando' : w < 52 && pa.v >= 55 ? 'innamorati persi' : pa.v >= 82 ? 'complici in tutto' : pa.v >= 62 ? 'un periodo sereno' : 'un po\' di abitudine';
}
{ const _st = vitaStato; vitaStato = function (pa) { return pa && pa.fq ? 'vi state frequentando' : _st.apply(this, arguments); }; }
function affLove() {
  const v = V(), pa = v.partner, now = bondNow(), old = v.paS;
  if (old && (!pa || pa.n !== old.n)) {   // la storia è finita (per qualunque motivo): si ricorda chi era
    const x = (v.ex || []).slice().reverse().find(z => z.n === old.n && !z.g); if (x) Object.assign(x, { g: old.g, eta: naEta(old, old.since), job: old.job, fine: now, dur: now - old.since, sp: old.sp });
    if (old.am0) { const z = x || (v.ex || []).slice().reverse().find(q => q.n === old.n); pnBack(old.am0, old, z && z.why); }
    v.paS = null; Object.keys(v.trio || {}).forEach(k => { if (/(^|\|)PA(\||$)/.test(k)) delete v.trio[k]; });
  }
  if (!pa) return;
  if (!pa.tp) { pa.tp = []; affTpAt(pa, 'Vi siete conosciuti', 'con', Math.floor(pa.since / 52), pa.since % 52); if (!pa.fq && now - pa.since > 2) { if (pa.conv) affTpAt(pa, 'A vivere insieme', 'conv', null); if (pa.sp) affTpAt(pa, 'Il matrimonio', 'sp', null); } }
  if (!pa.fq) affTp(pa, 'Avete deciso di stare insieme', 'ins'); if (pa.conv) affTp(pa, 'A vivere insieme', 'conv'); if (pa.wed && !pa.sp) affTp(pa, 'La proposta', 'wed'); if (pa.sp) affTp(pa, 'Il matrimonio', 'sp');
  v.figli.forEach(f => { if (f.b >= pa.since && now - f.b < 40) affTp(pa, (f.g === 'f' ? 'È nata ' : 'È nato ') + f.n, 'f' + f.n); });
  if (pa.v < 28 && !(pa.crT && now - pa.crT < 52)) { pa.crT = now; affTp(pa, 'Un momento difficile'); pa.crO = 1; } else if (pa.crO && pa.v >= 55) { pa.crO = 0; affTp(pa, 'Vi siete ritrovati'); }
  if (pa.fq) {
    const w = now - pa.since;
    if (pa.v < 34 || w > 40) { v.partner = null; v.paS = null; if (pa.am0) pnBack(pa.am0, pa, 'mai'); v.ser = clamp(v.ser - 3, 0, 100); addMsg(pa.n, 'Non è scattata', `Con ${pa.n} i messaggi si sono fatti più corti, poi più rari. Nessuno dei due ha detto niente: è finita così, prima di cominciare (serenità -3).`); return; }
    if (w >= 7 && pa.v >= 44 && !vitaOpen() && !(v.cd.v_affIns && now - v.cd.v_affIns < 8)) affSpawn('v_affIns');
  }
  v.paS = { n: pa.n, g: pa.g, eta: pa.eta, job: pa.job, since: pa.since, sp: pa.sp ? 1 : 0, am0: pa.am0, v: Math.round(pa.v), tp: pa.tp };
}
function affTpAt(o, t, k, s, w) { o.tp.push({ s, w, t, k }); }
{ const _vw = vitaWeek; vitaWeek = function () { const r = _vw.apply(this, arguments); try { affLove(); } catch (e) { console.error(e); } return r; }; }
{ const _vs = vitaSpawn; vitaSpawn = function (k) {
  const v = V(), pa = v.partner;
  if (pa && pa.fq) {
    if (k === 'v_trasf') { const c = club(v.cl); v.partner = null; v.paS = null; if (pa.am0) pnBack(pa.am0, pa, 'mai'); v.ser = clamp(v.ser - 4, 0, 100); v.home = { city: c.city, geo: c.geo, lon: c.lon, nat: c.nat || null }; addMsg(pa.n, 'Troppo lontano', `${pa.n}: «${c.city} è lontana, e noi ci conosciamo appena. Meglio fermarsi qui, con un bel ricordo.» (serenità -4)`); return false; }
    if (/^v_(conv|proposta|figlio|suoceri|anniv|lavlei|out|crisi|adoz)$/.test(k)) return false;
  }
  return _vs.apply(this, arguments); }; }
if (typeof vpPropHTML === 'function') { const _pp = vpPropHTML; vpPropHTML = function (pa) { return pa && pa.fq ? '' : _pp.apply(this, arguments); }; }
{ const ev = EVENTS.find(e => e.k === 'v_incontro'); if (ev) { const f = ev.o[0][1]; ev.o[0][1] = function (c, m) { const r = f.apply(this, arguments), pa = V().partner; if (pa) { pa.fq = 1; pa.how = m.data.how; pa.tp = [{ s: S.season, w: S.week, t: affCap(m.data.how), k: 'con' }]; if (r && r._r) r._r = r._r.replace('State insieme.', 'Vi state frequentando.'); } return r; }; } }
{ const ev = EVENTS.find(e => e.k === 'va_nuovo'); if (ev) { const f = ev.o[0][1]; ev.t = (c, d) => 'Una nuova conoscenza: ' + d.a.n;
  ev.o[0][1] = function (c, m) { const a = affFix(m.data.a); a.st = 1; a.pt = 0; a.v = a.v0 = rint(36, 48); affTp(a, 'Vi siete conosciuti'); const r = f.apply(this, arguments); if (r && r._r) r._r = r._r.replace('entra nella tua cerchia di amici.', 'entra nel tuo giro. Il resto si vedrà.'); return r; }; } }

/* ---------- i momenti che cambiano un rapporto ---------- */
function affFr(id) { return VF().amici.find(a => a.id === id); }
function affFxA(id, dv, pt, o) { const a = affFr(id); if (a) a.pt = Math.max(0, a.pt + (pt || 0)); return vaFx(id, dv, o); }
const AFF_BIS = { kid: [['a scuola lo prendono in giro', 'a scuola la prendono in giro'], ['a casa i suoi litigano spesso, e la sera ha paura', 'a casa i suoi litigano spesso, e la sera ha paura'], ['si è trasferito il suo cane dai nonni e gli manca', 'si è trasferito il suo cane dai nonni e le manca']], teen: [['i suoi litigano spesso e non vuole tornare a casa', 'i suoi litigano spesso e non vuole tornare a casa'], ['l\'hanno bocciato e non sa come dirlo ai suoi', 'l\'hanno bocciata e non sa come dirlo ai suoi'], ['è stato lasciato e non parla più con nessuno', 'è stata lasciata e non parla più con nessuno']],
  ad: [['ha perso il lavoro stamattina', 'ha perso il lavoro stamattina'], ['suo padre è in ospedale', 'suo padre è in ospedale'], ['è stato lasciato dopo anni', 'è stata lasciata dopo anni'], ['ha un debito che non lo fa dormire', 'ha un debito che non la fa dormire']] };
const AFF_WHY = { kid: ['una figurina prestata e mai restituita', 'chi doveva fare il capitano nella partita in cortile', 'un segreto raccontato a tutta la classe'], teen: ['una battuta detta davanti a tutti', 'un sabato in cui non ti sei fatto vivo', 'una foto pubblicata senza chiedere'], ad: ['tutte le volte che hai dato buca all\'ultimo', 'una frase di troppo a cena', 'dei soldi prestati e mai più nominati', 'un messaggio lasciato senza risposta per settimane'] };
function affEta() { const a = ageNow(); return a < 14 ? 'kid' : a < 18 ? 'teen' : 'ad'; }
EVENTS.push(
  { k: 'v_affProva', once: 999, from: (c, d) => d.n || 'Amici', when: () => false,
    prep: (c, d) => { const l = V().amici.filter(a => !a.lite && !a.lontano && a.st >= 2), a = pick(l.filter(z => z.st === 2 && z.v >= 68 && z.pt >= 40)) || pick(l.filter(z => z.st >= 3)); if (!a) return null; return Object.assign(d, { id: a.id, n: a.n, g: a.g, e: affEta(), w: pick(AFF_BIS[affEta()])[a.g === 'f' ? 1 : 0], far: vgFriendKm(a) > 60 }); },
    t: (c, d) => d.n + ' ha bisogno di te', b: (c, d) => d.e === 'kid' ? `Oggi ${d.n} non ride e non ha voglia di giocare. Ti siedi lì vicino, e dopo un po' te lo dice piano: ${d.w}.` : `Ti chiama ${d.n}, e capisci subito che qualcosa non va: ${d.w}. «Lo so che è tardi… hai un momento?»`, def: 1,
    o: [[(c, d) => d.e === 'kid' ? (d.g === 'f' ? 'La' : 'Lo') + ' invito a casa mia, a merenda' : d.far ? (d.e === 'teen' ? 'Domani mi faccio accompagnare' : 'Mi metto in viaggio') : 'Arrivo', (c, m) => { const a = affFr(m.data.id), up = a && a.st === 2; const r = affFxA(m.data.id, 12, 25, { ser: 3, cond: vitaWho() === 'player' && m.data.e !== 'kid' ? -3 : 0, money: m.data.far ? -80 : 0, _r: `${m.data.e === 'kid' ? 'Pane e cioccolata, una pista sul tappeto, e a un certo punto ride. «Da te si sta bene.»' : 'Restate a parlare fino a tardi. «Non me lo dimentico.»'}${up ? ` Da ${m.data.e === 'kid' ? 'oggi' : 'stasera'} ${m.data.n} è ${m.data.g === 'f' ? 'un\'amica vera' : 'un amico vero'}.` : ''}` }); if (up) affStep(a, 3); return r; }],
        [(c, d) => d.e === 'kid' ? 'Divido la merenda e resto lì' : 'Resto al telefono finché serve', (c, m) => affFxA(m.data.id, 4, 8, { ser: 1, _r: m.data.e === 'kid' ? 'Non dite quasi niente. Metà panino per uno, e va già un po\' meglio.' : 'Un\'ora al telefono. Alla fine la voce è un po\' più leggera.' })],
        [(c, d) => d.e === 'kid' ? 'Torno a giocare con gli altri' : 'Adesso non posso, ci sentiamo domani', (c, m) => affFxA(m.data.id, -12, -10, { ser: -2, _r: m.data.e === 'kid' ? 'Quando ti giri, su quella panchina non c\'è più nessuno.' : '«Certo, scusa se ti ho disturbato.» Domani non richiama.' })]] },
  { k: 'v_affLite', once: 999, from: (c, d) => d.n || 'Amici', when: () => false,
    prep: (c, d) => { const l = V().amici.filter(a => !a.lite && a.st >= 2); if (!l.length) return null; const p = l.filter(a => a.car === 'per'), a = p.length && R() < 0.5 ? pick(p) : pick(l); return Object.assign(d, { id: a.id, n: a.n, g: a.g, e: affEta(), w: pick(AFF_WHY[affEta()]) }); },
    t: (c, d) => 'Hai litigato con ' + d.n, b: (c, d) => `È cominciata da ${d.w}, è finita con ${d.e === 'kid' ? '«non sei più mio amico»' : 'le cose che non si dovrebbero dire'}. ${d.n} ${d.e === 'kid' ? 'è andat' + (d.g === 'f' ? 'a' : 'o') + ' a giocare da un\'altra parte' : 'se n\'è andat' + (d.g === 'f' ? 'a' : 'o') + ' senza salutare'}.`, def: 2,
    o: [['Chiedo scusa', (c, m) => { const a = affFr(m.data.id); if (R() < 0.75 || !a) return affFxA(m.data.id, 2, 5, { _r: m.data.e === 'kid' ? '«Scusa.» «Scusa anche tu.» Due minuti dopo state già correndo.' : 'Un messaggio, una risposta dopo un\'ora: «Scusa anche tu.» Passata.' }); a.lite = bondNow(); return affFxA(m.data.id, -5, 0, { ser: -2, _r: 'Le scuse arrivano, il perdono non ancora.' }); }],
        ['Ho ragione io, e lo sa', (c, m) => { const a = affFr(m.data.id); if (a) a.lite = bondNow(); return affFxA(m.data.id, -12, 0, { ser: -3, _r: 'Forse hai ragione. Intanto non vi parlate più.' }); }],
        ['Lascio passare qualche giorno', (c, m) => { const a = affFr(m.data.id), l = R() < 0.45; if (a && l) a.lite = bondNow(); return affFxA(m.data.id, -7, 0, { ser: -1, _r: l ? 'I giorni diventano una settimana, e nessuno fa il primo passo.' : m.data.e === 'kid' ? 'Il giorno dopo giocate insieme come se niente fosse. Quasi.' : 'Dopo qualche giorno vi scrivete come se niente fosse. Quasi.' }); }]] },
  { k: 'v_affPace', once: 999, from: (c, d) => d.n || 'Amici', when: () => false,
    prep: (c, d) => { const a = pick(V().amici.filter(z => z.lite)); if (!a) return null; return Object.assign(d, { id: a.id, n: a.n, g: a.g }); },
    t: (c, d) => ageNow() < 13 ? d.n + ' vuole fare pace' : d.n + ' ti scrive', b: (c, d) => ageNow() < 13 ? `Dopo settimane senza parlarvi, ${d.n} ti si pianta davanti con il pallone sotto il braccio: «Giochiamo?»` : `«Senti, è una cosa stupida. Mi manchi. ${ageNow() < 16 ? 'Vieni al campetto?' : 'Un caffè?'}» È ${d.n}, dopo settimane di silenzio.`, def: 0,
    o: [[() => ageNow() < 13 ? 'Giochiamo!' : 'Dove e quando', (c, m) => { const a = affFr(m.data.id); if (a) { a.lite = null; affTp(a, 'Avete litigato e fatto pace'); } return affFxA(m.data.id, 13, 12, { ser: 4, _r: ageNow() < 13 ? 'Dopo cinque minuti nessuno dei due si ricorda più perché avevate litigato.' : (ageNow() < 16 ? 'Due tiri al pallone' : 'Due caffè') + ', mezz\'ora di imbarazzo e poi le solite risate. A volte un litigio avvicina.' }); }],
        [() => ageNow() < 13 ? 'Con te non gioco' : 'Non sono ancora pronto', (c, m) => affFxA(m.data.id, -8, 0, { ser: -1, _r: ageNow() < 13 ? 'Abbassa la testa e va a palleggiare contro il muro.' : '«Ok. Quando vuoi, sai dove trovarmi.»' })]] },
  { k: 'v_affRit', once: 999, from: (c, d) => d.n || 'Vita', when: () => false,
    prep: (c, d) => { const a = pick((V().persi || []).filter(z => bondNow() - z.quando >= 26)); if (!a) return null; const y = Math.round((bondNow() - a.quando) / 52); return Object.assign(d, { id: a.id, n: a.n, g: a.g, y, ex: a.ex }); },
    t: (c, d) => 'Chi si rivede: ' + d.n, b: (c, d) => ageNow() < 13 ? `Al parco, in cima allo scivolo, c'è ${d.n}. ${d.y > 1 ? `Sono passati ${d.y} anni` : 'È passato un bel po\' di tempo'} dall'ultima volta. «Ehi! Ma allora abiti ancora qui!»` : `${pick([`Incroci ${d.n} per caso, in fila alla cassa.`, `Un messaggio che non ti aspettavi: è ${d.n}.`])} ${d.y > 1 ? `Sono passati ${d.y} anni.` : 'È passato un bel po\' di tempo.'}${d.ex ? ' Un tempo siete stati più che amici.' : ''} «Ma dove eri finito? Dobbiamo assolutamente vederci.»`, def: 1,
    o: [[() => ageNow() < 13 ? 'Giochiamo subito insieme' : 'Stasera, senza rimandare', (c, m) => { const a = (V().persi || []).find(z => z.id === m.data.id); if (a) affBack(a, 52); return vitaFx({ ser: 4, money: -25, _r: 'Bastano dieci minuti e sembra ieri. Vi siete ritrovati.' }); }],
        [() => ageNow() < 13 ? 'Ciao, e torno dai miei amici' : 'Certo, ci sentiamo', () => vitaFx({ _r: ageNow() < 13 ? 'Un saluto con la mano, da lontano.' : 'Lo dite tutti e due. Poi nessuno chiama.' })]] },
  { k: 'v_affDue', once: 999, from: 'Vita', when: () => false,
    prep: (c, d) => { const p = affDuel(); if (!p) return null; const [a, b] = p; return Object.assign(d, { a: a.id, b: b.id, na: a.n, nb: b.n, tt: a.g === 'f' && b.g === 'f' ? 'Tutte' : 'Tutti', fam: a.ty !== 'am' && b.ty !== 'am', kid: ageNow() < 14, w: pick(ageNow() < 14 ? ['chi doveva stare in porta', 'un gioco prestato e tornato rotto', 'chi si siede vicino a te'] : a.ty === 'gen' && b.ty === 'gen' ? ['i soldi per le vacanze', 'un anniversario dimenticato', 'chi doveva passare dal meccanico', 'una frase detta a tavola'] : a.ty !== 'am' && b.ty !== 'am' ? affDuelW(a, b) : ['una cena finita male', 'una cosa riferita alla persona sbagliata', 'una vecchia storia mai chiarita']) }); },
    t: (c, d) => `${d.na} e ${d.nb} non si parlano`, b: (c, d) => `${d.na} e ${d.nb} hanno litigato per ${d.w}. ${d.tt || 'Tutti'} e due ti raccontano la loro versione, e ${(d.tt || 'Tutti').toLowerCase()} e due si aspettano che tu stia dalla loro parte.`, def: 2,
    o: [[(c, d) => 'Sto con ' + d.na, (c, m) => affSide(m.data, 0)], [(c, d) => 'Sto con ' + d.nb, (c, m) => affSide(m.data, 1)],
        [(c, d) => d.kid ? 'Propongo un gioco da fare in tre' : 'Li faccio sedere allo stesso tavolo', (c, m) => { const L = affAll(), a = L.find(x => x.id === m.data.a), b = L.find(x => x.id === m.data.b); if (!a || !b) return vitaFx({}); if (R() < 0.62) { affPairAdd(a, b, 14); affUp(a, 4); affUp(b, 4); return vitaFx({ ser: 3, _r: `${m.data.kid ? 'All\'inizio non si guardano. Poi arriva una risata, e tocca già a tutti e due contro di te.' : 'All\'inizio non si guardano. Al dolce ridono.'} (${a.n} e ${b.n}: rapporto con te +4)` }); } affPairAdd(a, b, -8); affUp(a, -2); affUp(b, -2); return vitaFx({ ser: -2, _r: `Pessima idea: hanno ricominciato ${m.data.kid ? 'dopo cinque minuti' : 'prima dell\'antipasto'}. (${a.n} e ${b.n}: rapporto con te -2)` }); }]] },
  { k: 'v_affCoppia', once: 999, from: 'Amici', when: () => false,
    prep: (c, d) => { const p = affMatch(); if (!p) return null; return Object.assign(d, { a: p[0].id, b: p[1].id, na: p[0].n, nb: p[1].n }); },
    t: (c, d) => `${d.na} e ${d.nb} stanno insieme`, b: (c, d) => `Te lo dicono in due, un po' rossi: a forza di vedersi con te, ${d.na} e ${d.nb} si sono innamorati. «In fondo è merito tuo.»`, def: 0,
    o: [['Lo sapevo da mesi! Brindiamo', (c, m) => { affPairM(m.data); return affBoth(m.data, 6, { ser: 4, money: -30, _r: 'Una bottiglia, tre bicchieri e la promessa di non farti fare il terzo incomodo.' }); }],
        ['Basta che non mi mettiate in mezzo', (c, m) => { affPairM(m.data); return affBoth(m.data, -2, { _r: 'Ridono. Più o meno.' }); }]] },
  { k: 'v_affScint', once: 999, from: 'Vita', when: () => false,
    prep: (c, d) => { const l = V().amici.filter(a => affLoveable(a) && !a.lontano && (a.am >= 25 || (a.at && a.v >= 66))).sort((a, b) => (b.am || 0) - (a.am || 0)), a = l[0]; if (!a || V().partner) return null; return Object.assign(d, { id: a.id, n: a.n, g: a.g }); },
    t: (c, d) => `${d.n}, e qualcosa di diverso`, b: (c, d) => `${lgExBy(d.n) ? `Con ${d.n} vi eravate lasciati, e siete tornati amici.` : `Tu e ${d.n} siete amici da tempo.`} Però ultimamente uno sguardo dura un secondo di troppo, e quando arriva un suo messaggio sorridi prima di leggerlo. Gli altri se ne sono già accorti.`, def: 2,
    o: [[(c, d) => affCap(affGli(d.g)) + ' dico quello che provo', (c, m) => affDeclare(m.data.id)],
        ['Meglio non rovinare un\'amicizia', (c, m) => { const a = affFr(m.data.id); if (a) { a.am = 0; a.no = bondNow(); } return affFxA(m.data.id, 2, 0, { ser: -2, _r: 'Certe cose si tengono per sé. L\'amicizia resta.' }); }],
        ['Aspetto, e vedo cosa succede', (c, m) => { const a = affFr(m.data.id); if (a) a.am = clamp((a.am || 0) + 10, 0, 100); return vitaFx({ _r: 'Intanto vi vedete anche domani. (In Vita puoi proporre un\'uscita a due.)' }); }]] },
  { k: 'v_affIns', once: 999, from: () => V().partner ? V().partner.n : 'Vita', when: () => false, t: 'Noi due, cosa siamo?',
    b: () => { const pa = V().partner; return `Vi vedete da un paio di mesi. ${pa.n}, appoggiat${pa.g === 'f' ? 'a' : 'o'} al cancello di casa: «Mia sorella mi ha chiesto se ho qualcuno. Che le dico?»`; }, def: 1,
    o: [['Dille di sì', () => { const pa = V().partner; if (pa) pa.fq = 0; return vitaFx({ v: 10, ser: 7, _r: 'Da stasera state insieme, per davvero.' }); }],
        ['Andiamoci piano', () => vitaFx({ v: -5, _r: '«Va bene, piano.» Ma si vede che sperava in un\'altra risposta.' })],
        ['Ti voglio bene, ma come amici', () => { const v = VF(), pa = v.partner; if (!pa) return vitaFx({}); const eta = naEta(pa, pa.since); v.partner = null; v.paS = null; if (pa.am0) { pnBack(pa.am0, pa, 'mai'); return vitaFx({ ser: -2, _r: `Un po' ci resta male, poi tornate a scrivervi come prima. ${pa.n} resta fra i tuoi amici.` }); } const a = affFix({ id: 'a' + Math.floor(R() * 1e9).toString(36), n: pa.n, c: pnReg(pa.n, pa.g)[0], g: pa.g, eta, b: bondNow(), how: 'vi siete frequentati per un po\'', job: pa.job, city: v.home.city, v: 42, lc: bondNow() }); a.st = 1; a.pt = 5; a.no = bondNow(); a.at = 0; v.amici.push(a); return vitaFx({ ser: -2, _r: `Un po' ci resta male, poi vi scrivete ancora. ${pa.n} resta nel tuo giro.` }); }]] },
  { k: 'v_affRout', once: 999, from: () => V().partner ? V().partner.n : 'Vita', when: () => false, t: 'Le solite sere',
    b: () => `Cena, divano, telefono, buonanotte. ${V().partner.n}: «Ti ricordi l'ultima volta che abbiamo fatto qualcosa per la prima volta?»`, def: 2,
    o: [['Prenoto un viaggio per stasera', () => vitaFx({ v: 14, ser: 5, money: -400, cond: -2, _r: 'Uno zaino in due e un treno preso al volo. Come all\'inizio.' })],
        ['Ci iscriviamo a un corso insieme', () => vitaFx({ v: 9, ser: 3, money: -120, _r: 'Ballo, cucina, ceramica: fate pena in tutto, ma ridete.' })],
        ['Va bene anche così', () => vitaFx({ v: -6, _r: '«Sì. Certo.» E spegne la luce.' })]] },
  { k: 'v_affGel', once: 999, from: () => V().partner ? V().partner.n : 'Vita', when: () => false,
    prep: (c, d) => { const a = pick(V().amici.filter(z => !z.lite && !z.lontano && affRival(z))); if (!a) return null; return Object.assign(d, { id: a.id, n: a.n, g: a.g }); },
    t: (c, d) => 'Chi è, di preciso, ' + d.n + '?', b: (c, d) => `${V().partner.n}: «Ti scrive ${d.n}. Di nuovo. Non sono gelos${V().partner.g === 'f' ? 'a' : 'o'}, eh. Però parli più con ${d.g === 'f' ? 'lei' : 'lui'} che con me.»`, def: 1,
    o: [[(c, d) => 'Venerdì cena a tre: così vi conoscete', (c, m) => { const L = affAll(), a = L.find(x => x.id === m.data.id), p = L.find(x => x.ty === 'pa'); if (a && p) affPairAdd(a, p, 22); return affFxA(m.data.id, 2, 2, { v: 6, ser: 2, money: -60, _r: 'Alla fine si alleano per prenderti in giro. Missione compiuta.' }); }],
        ['È solo un\'amicizia, non esagerare', () => vitaFx({ v: -8, ser: -2, _r: 'La discussione finisce. Il discorso no.' })],
        [(c, d) => `Hai ragione, vedrò ${d.n} un po' meno`, (c, m) => affFxA(m.data.id, -12, 0, { v: 5, _r: 'In casa torna il sereno. Dall\'altra parte qualcuno si chiede cosa ha fatto.' })]] },
  { k: 'v_affEx', once: 999, from: (c, d) => d.n || 'Vita', when: () => false,
    prep: (c, d) => { if (V().partner) return null; const l = (V().ex || []).filter(z => z.g && !z.nt && !z.back && naEta(z, z.fine) >= 18 && bondNow() - z.fine >= 40), x = l[l.length - 1]; if (!x) return null; x.back = 1; return Object.assign(d, { n: x.n, g: x.g, job: x.job, eta: naEta(x, x.fine), y: Math.max(1, Math.round((bondNow() - x.fine) / 52)) }); },
    t: (c, d) => 'Un messaggio di ' + d.n, b: (c, d) => `«Ho visto una cosa che mi ha fatto pensare a te. Come stai?» È ${d.n}. Vi siete lasciati ${d.y === 1 ? 'più o meno un anno fa' : d.y + ' anni fa'}.`, def: 1,
    o: [['Ci vediamo per un caffè', (c, m) => { const v = V(), d = m.data; if (v.partner || R() < 0.45) return vitaFx({ ser: 1, _r: 'Un caffè, qualche ricordo, un abbraccio. Adesso siete solo due persone che si vogliono bene.' }); v.partner = { n: d.n, g: d.g, eta: d.eta, job: d.job, since: bondNow(), v: 54, fq: 1, tp: [{ s: S.season, w: S.week, t: 'Vi siete ritrovati', k: 'con' }] }; if (v.persi) v.persi = v.persi.filter(z => !(z.ex && z.n === d.n)); return vitaFx({ ser: 6, _r: 'Il caffè diventa una cena, la cena una passeggiata. Ci riprovate, un passo alla volta.' }); }],
        ['Bene, grazie. Ti auguro il meglio', () => vitaFx({ ser: 2, _r: 'Rispondi, e ti accorgi che non fa più male.' })]] }
);
function affSide(d, i) { const L = affAll(), a = L.find(x => x.id === d.a), b = L.find(x => x.id === d.b); if (!a || !b) return vitaFx({}); const y = i ? b : a, n = i ? a : b; affUp(y, 6); affUp(n, -9); affPairAdd(a, b, -6); return vitaFx({ ser: -1, _r: `${y.n} ti ringrazia. ${n.n} no. (${y.n} +6, ${n.n} -9)` }); }
function affPairM(d) { const a = affFr(d.a), b = affFr(d.b); if (a && b) { a.fid = b.id; b.fid = a.id; affTp(a, 'Si mette con ' + b.n); affTp(b, 'Si mette con ' + a.n); affPairAdd({ id: a.id, ty: 'am', o: a }, { id: b.id, ty: 'am', o: b }, 25); } }
function affBoth(d, n, o) { [d.a, d.b].forEach(id => { const a = affFr(id); if (a) { a.v = clamp(a.v + n, 0, 100); a.lc = bondNow(); } }); return vitaFx(o); }
function affNew() { const v = VF(), now = bondNow(); if (v.amici.length >= 12) return 'Hai già tante persone da seguire'; if (v.cd.affNew && now - v.cd.affNew < 6) return 'Ci hai provato da poco: aspetta qualche settimana'; if (vitaOpen()) return 'Prima rispondi alla decisione che hai in Posta'; v.cd.affNew = now; if (ageNow() >= 16) S.player.money = Math.max(0, S.player.money - 20); v.ser = clamp(v.ser + 1, 0, 100);
  return R() < 0.6 && vaSpawn('va_nuovo') ? 'Hai conosciuto qualcuno: guarda la Posta' : ageNow() < 14 ? 'Un pomeriggio al parco, ma ognuno giocava per conto suo' : 'Una serata diversa, ma nessuno con cui sia scattato qualcosa'; }
function affCall(id) { const v = VF(), a = v.persi.find(z => z.id === id), now = bondNow(); if (!a) return ''; if (a.pr && now - a.pr < 12) return 'Ci hai provato da poco: aspetta'; a.pr = now; if (R() < 0.35 + a.pt / 250) { affBack(a, 45); return `${a.n} risponde subito: «Pensavo ti fossi dimenticato di me!» Vi siete ritrovati`; } return ageNow() < 13 ? `${a.n} oggi non può: magari un'altra volta` : `${a.n} ha letto il messaggio. Nessuna risposta, per ora`; }

/* ---------- la pagina Vita: persone e il resto ---------- */
function affFace(x, z) { return typeof uiFace === 'function' ? uiFace(x.ty === 'pa' ? pnLoveFace(x.o, x.eta) : x.ty === 'kid' ? faceOfPerson({ n: x.o.n, b: x.o.b, g: x.g }, 'figlio') : faceOfPerson(x.o, x.o.r), z || 40) : ''; }
function affGroupHTML() {
  const L = affAll(); if (L.length < 2) return ''; const sel = L.filter(x => AFF_SEL.has(x.id)), am = sel.some(x => x.ty === 'am'), Q = [];
  if (L.filter(x => x.ty !== 'am').length > 1) Q.push(['fam', 'Tutta la famiglia']); if (L.filter(x => pgConTe(x.ty, x.o)).length > 1) Q.push(['cas', 'Chi vive con te']); if (L.filter(x => x.ty === 'am').length > 1) Q.push(['am', 'Tutti gli amici']); if (sel.length) Q.push(['no', 'Nessuno']);
  const acts = Object.keys(AFF_G).map(k => [k, affWhy(k, sel)]).filter(x => x[1] !== 'x'), low = [];
  for (let i = 0; i < sel.length; i++) for (let j = i + 1; j < sel.length; j++) if (affPair(sel[i], sel[j]) < 30) low.push(`${sel[i].n} e ${sel[j].n}`);
  return `<div class="card aff-g" style="grid-column:1/-1"><h3>Fate qualcosa insieme</h3><div class="aff-q">${Q.map(q => `<button data-affq="${q[0]}">${q[1]}</button>`).join('')}</div>
    <div class="aff-ps">${L.map(x => `<button class="aff-p${AFF_SEL.has(x.id) ? ' on' : ''}" data-affsel="${esc(x.id)}" aria-pressed="${AFF_SEL.has(x.id)}">${affFace(x)}<span>${esc(x.n)}${x.eta > 0 ? `<small>${x.eta} ann${x.eta === 1 ? 'o' : 'i'}</small>` : ''}${x.o.lite ? '<small>avete litigato</small>' : x.far ? '<small>lontano</small>' : ''}</span></button>`).join('')}</div>
    ${sel.length ? `<div class="aff-a"><b>Tu${sel.length > 5 ? ` e altri ${sel.length}` : ', ' + sel.map(x => esc(x.n)).join(', ')}</b>${low.length ? `<p class="gold" style="font-size:.82rem;margin:4px 0">Attenzione: ${esc(low.slice(0, 3).join('; '))} non vanno molto d'accordo.</p>` : ''}
      ${am && ageNow() >= 16 ? `<label class="aff-o"><input type="checkbox" id="affOff"${AFF_OFF ? ' checked' : ''}> Offri tu anche agli amici</label>` : ''}
      <div class="aff-b">${acts.map(([k, w]) => { const c = affCost(k, sel, AFF_OFF); return `<button data-affgo="${k}"${w ? ' disabled' : ''}>${esc(AFF_G[k].n)}<small>${w ? esc(w) : c ? eur(c) : 'gratis'}</small></button>`; }).join('')}</div></div>` : '<p class="mute" style="margin:8px 0 0;font-size:.85rem">Tocca le persone che vuoi con te, poi scegli cosa fare. Chi si trova bene insieme si avvicina anche fra di loro.</p>'}</div>`;
}
function affFamW(v) { return v >= 80 ? 'molto uniti' : v >= 60 ? 'uniti' : v >= 40 ? 'rapporto normale' : v >= 25 ? 'distanti' : 'vi parlate appena'; }
function affChip(a) { const t = a.lite ? 'avete litigato' : affO(AFF_ST[a.st], a.g); return `<span class="chip${a.lite ? ' bad' : a.st >= 4 ? ' gold' : a.st === 3 ? ' ok' : a.st === 2 ? ' info' : ''}">${t}</span>${a.am >= 30 && !a.lite ? ' <span class="chip warn">c\'è qualcosa</span>' : ''}`; }
function affFriendRow(a) {
  const age = ageNow(), far = a.lontano || vgFriendKm(a) > 60, love = !V().partner && affLoveable(a) && !far, b = a.fid ? V().amici.find(z => z.id === a.fid) : null;
  const ks = a.lite ? ['chiar'] : (far ? ['chiama', 'regalo'] : age < 14 ? ['gioca', 'parco'] : ['chiama', 'uscita', age >= 18 ? 'serata' : 'regalo']).concat(a.st >= 3 && age >= 14 ? ['sfogo'] : [], love && a.st >= 2 ? ['due'] : []);
  return `<tr><td><div class="face-cell">${affFace({ ty: 'am', o: a, n: a.n, g: a.g })}<div><a class="lnk" data-affp="${a.id}"><b>${esc(a.n)} ${esc(a.c)}</b></a><br><span class="mute" style="font-size:.78rem">${esc(vaHowG(a.how, a.g))}${lgExTxt(a) ? ' · ' + esc(lgExTxt(a)) : ''}</span></div></div></td><td class="n">${affAge(a)}<span class="only-m"> anni</span></td><td>${esc(pgOcc('am', a).t)}${pgSub('am', a)}${a.sp ? `<br><span class="mute">${affO('sposat*', a.g)}</span>` : b ? `<br><span class="mute">sta con ${esc(b.n)}</span>` : ''}</td><td><span style="white-space:nowrap">${vaBar(a.v)}</span><div>${affChip(a)}</div>${typeof chRiga === 'function' ? chRiga(a) : ''}</td><td class="mute">${vaLast(a)}</td><td>${vaBtns(a, ks)}${love && a.am >= 30 ? `<button class="pri" data-affdich="${a.id}" style="margin:2px">${affCap(affGli(a.g))} dici cosa provi</button>` : ''}</td></tr>`;
}
function affFriendsHTML() {
  const v = VF(), l = v.amici.slice().sort((a, b) => b.st - a.st || b.v - a.v);
  return `<div class="card" style="grid-column:1/-1"><h3>Amici fuori dal calcio (${l.length})</h3>${l.length ? `<table class="nostack rel"><tr><th>Chi</th><th class="n">Età</th><th>Cosa fa</th><th>Legame</th><th>Ultima volta</th><th></th></tr>${l.map(affFriendRow).join('')}</table>` : '<p class="mute">Per ora nessuno: si conosce sempre qualcuno, ' + (ageNow() < 14 ? 'a scuola, al parco' : 'al lavoro, al bar') + ', a una festa.</p>'}
    <div class="row" style="margin-top:8px"><button data-affnew="1">Conosci gente nuova${ageNow() >= 16 ? ' · ' + eur(20) : ''}</button></div>
    ${v.persi.length ? `<details style="margin-top:10px"><summary>Persi di vista (${v.persi.length})</summary>${v.persi.map(a => `<div class="aff-l"><span>${esc(a.n)} ${esc(a.c || '')} <span class="mute">${a.ex ? esc(lgExTxt(a) || 'un vecchio amore') : esc(vaHowG(a.how, a.g))}</span></span><button data-affcall="${a.id}">Ricontatta</button></div>`).join('')}</details>` : ''}
    <p class="mute" style="font-size:.8rem">Da conoscenti si diventa amici, e qualcuno resta per la vita: contano il tempo passato insieme e i momenti in cui ci sei. Tocca un nome per la vostra storia.</p></div>`;
}
// V.0.145.0: la vita va per mesi e anni, non per stagioni. Di un ricordo vecchio si sa solo la stagione: fra un anno e l'altro
function vtQuando(s, w) { return w == null ? s + ' o ' + (s + 1) : weekDate(s, w).toLocaleDateString('it-IT', { month: 'long', year: 'numeric' }); }
function vtFine(x) { const q = !x.dur && x.fine === x.s * 52 + 30; if (x.fine && !q) { const m = vtQuando(Math.floor(x.fine / 52), x.fine % 52); return (/^[ao]/.test(m) ? 'ad ' : 'a ') + m; } return x.s == null ? '' : `fra il ${x.s} e il ${x.s + 1}`; }
function affTpHTML(tp) { return tp && tp.length ? `<div class="aff-tp">${tp.map(x => `<div><span class="mute">${x.q ? esc(x.q) : x.s == null ? '' : vtQuando(x.s, x.w)}</span><span>${esc(x.t)}</span></div>`).join('')}</div>` : ''; }
function affLoveHTML(pa) { return `${pa.fq && pa.v >= 52 && bondNow() - pa.since >= 3 ? `<div class="row" style="margin-top:8px"><button class="pri" data-affins="1">${affCap(affGli(pa.g))} chiedi di stare insieme</button></div>` : ''}${pa.tp && pa.tp.length ? `<details style="margin-top:8px"><summary>La vostra storia</summary>${affTpHTML(pa.tp)}</details>` : ''}`; }
function affCard(id) {
  const a = affFr(id); if (!a) return; const L = affAll(), me = L.find(x => x.id === id), oth = L.filter(x => x.id !== id && (V().trio[[id, x.id].sort().join('|')] != null)).map(x => [x, affPair(me, x)]).sort((p, q) => q[1] - p[1]).slice(0, 8), C = AFF_CAR[a.car] || AFF_CAR.lea;
  modal(esc(a.n + ' ' + a.c), `<div class="face-row">${affFace(me, 74)}<b>${affAge(a)} anni</b></div><div class="kv">${pgKV(pgOf('am', a)).map(([x, y]) => `<span>${x}</span><span>${esc(y)}</span>`).join('')}<span>Legame</span><span>${affChip(a)}</span><span>Rapporto</span><span>${vaBar(a.v)}</span><span>Carattere</span><span>${affO(C[0], a.g)}: ${C[1]}</span><span>Vi conoscete</span><span>${esc(vaHowG(a.how, a.g))}</span>${lgExTxt(a) ? `<span>Fra voi</span><span>${esc(lgExTxt(a))}</span>` : ''}</div><p>${affNeed(a)}</p>${a.tp && a.tp.length ? '<h4>La vostra storia</h4>' + affTpHTML(a.tp) : ''}${oth.length ? `<h4>Con gli altri</h4>${oth.map(([x, p]) => `<div class="aff-l"><span>${esc(x.n)}</span><span class="mute">${x.ty === 'kid' && typeof chW === 'function' ? chW(p) : affPairW(p)}</span></div>`).join('')}` : ''}`, [['Chiudi']]);
}
/* due linguette: le persone, e tutto il resto (casa, tempo libero, squadra del cuore, schedina) */
function affTabs() {
  const v = document.getElementById('view'); if (!v || !v.querySelector('#vitaCard')) return;
  const n = document.createElement('div'); n.className = 'aff-tabs'; n.innerHTML = [['p', 'Le persone'], ['t', 'Tu e il tempo libero']].map(([k, t]) => `<button data-afftab="${k}" class="${AFF_TAB === k ? 'on' : ''}">${t}</button>`).join('');
  v.insertBefore(n, v.firstChild);
  v.querySelectorAll('.card').forEach(c => { if (c.parentElement.closest('.card')) return; const h = c.querySelector('h3'), p = !!h && /insieme|sentimentale|famiglia|^amici|^in arrivo|segret|di nascosto|nessuno sa/i.test(h.textContent); if (p !== (AFF_TAB === 'p')) c.style.display = 'none'; });
  const one = [...v.querySelectorAll('.grid > .card')].filter(c => c.style.display !== 'none' && !c.style.gridColumn); if (one.length === 1) one[0].style.gridColumn = '1/-1';
}
{ const _vb = vitaPageBind; vitaPageBind = function () {
  const r = _vb.apply(this, arguments), on = (s, f) => document.querySelectorAll(`#view [data-${s}]`).forEach(b => b.onclick = () => f(b.getAttribute('data-' + s))), done = t => { if (t) toast(t); saveLocal(); render(); };
  affTabs();
  on('afftab', k => { AFF_TAB = k; render(); });
  on('affsel', id => { if (AFF_SEL.has(id)) AFF_SEL.delete(id); else AFF_SEL.add(id); render(); });
  on('affq', q => { AFF_SEL = new Set(affAll().filter(x => q === 'fam' ? x.ty !== 'am' : q === 'cas' ? pgConTe(x.ty, x.o) : q === 'am' ? x.ty === 'am' : false).map(x => x.id)); render(); });
  on('affgo', k => { const z = affGo(k, [...AFF_SEL], AFF_OFF); if (typeof z === 'string') return done(z); done(); modal(z.t, z.h, [['Chiudi']]); });
  on('affp', affCard); on('affnew', () => done(affNew())); on('affcall', id => done(affCall(id)));
  on('affins', () => { const pa = V().partner; if (!pa) return; pa.fq = 0; const z = vitaFx({ v: 8, ser: 6, _r: `${pa.n} non ti lascia finire la frase. State insieme.` }); affLove(); done(z._r); });
  on('affdich', async id => { const a = affFr(id); if (!a) return; const q = await modal('Dirlo o non dirlo', `<p>Se ${esc(a.n)} non prova lo stesso, l'amicizia ne risentirà.</p>`, [['Non ora'], ['Glielo dico'.replace('Glielo', a.g === 'f' ? 'Le' : 'Gli').replace('dico', 'parlo'), 'pri']]); if (q.i === 1) done(affDeclare(id)._r); });
  const o = document.getElementById('affOff'); if (o) o.onchange = () => { AFF_OFF = o.checked; render(); };
  return r; }; }
