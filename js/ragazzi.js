/* GPverse · Novanta — gli amori da ragazzi e le amicizie che diventano amore (V.0.141.0) */
'use strict';
/* - Dai 13 ai 17 anni si può avere una storia vera, fra coetanei: ci si vede, si decide di stare insieme, il primo bacio, le gelosie,
     San Valentino, i tuoi che lo scoprono. Sta in v.cotta = { n, g, eta, at, v, st: 1 vi vedete | 2 state insieme, tp, cd, met, dist, am0 }.
   - Può finire (e allora resta fra le storie passate) oppure durare: quando avete tutti e due 18 anni diventa v.partner, con la sua storia.
   - Le amicizie: l'attrazione cresce con il tempo passato insieme, può nascere dove non c'era, e a volte è l'altra persona a dirlo.
     Vale per tutti: fra ragazzi si va in v.cotta, da adulti (in ogni modalità) in v.partner. */
const RG_MIN = 13;
function rgTeen() { const a = ageNow(); return a >= RG_MIN && a < 18; }
function rgC() {   // la storia da ragazzi di adesso; quelle dei salvataggi di prima (solo nome e data) si completano qui
  const c = V().cotta; if (!c) return null;
  if (c.st == null) { c.eta = Math.max(RG_MIN, ageNow() - vitaAge(c.at || bondNow())); c.at = c.at || bondNow(); c.v = 52 + (c.v || 0) * 6; c.st = 1; }
  c.tp = c.tp || []; c.cd = c.cd || {}; return c;
}
function rgAge(c) { return c.eta + vitaAge(c.at); }
function rgFx(dv, o) {
  const c = rgC(), r = vitaFx(o || {});
  if (c && dv) { c.v = clamp(c.v + dv, 0, 100); r._r = (r._r || '') + ` (tu e ${c.n}: ${dv > 0 ? '+' : ''}${dv})`; }
  return r;
}
function rgStart(x, st, v) {
  const c = V().cotta = { n: x.n, g: x.g, eta: x.eta, at: bondNow(), v: v || 54, st: st || 1, cd: {}, tp: [] };
  if (x.am0) c.am0 = x.am0; affTp(c, x.how || 'Vi siete conosciuti', 'con'); if (c.st === 2) affTp(c, x.ins || 'State insieme', 'ins'); return c;
}
function rgEnd(txt) {
  const v = V(), c = rgC(); if (!c) return; const now = bondNow();
  if (c.st === 2) v.ex = (v.ex || []).concat([{ n: c.n, s: S.season, g: c.g, eta: rgAge(c), job: vitaJob(c.g, rgAge(c)), fine: now, dur: now - c.at, rg: 1 }]);
  if (c.am0 && !(v.persi || []).some(z => z.id === c.am0.id)) { const a = c.am0; a.quando = now; a.st = 2; a.ex = 1; affTp(a, 'La vostra storia è finita'); v.persi = [a].concat(v.persi || []).slice(0, 8); }
  v.cotta = null; v.cd.cr_cotta = now; if (txt) addMsg('Vita', 'Finisce così', txt);
}
function rgStato(c) { return c.st === 1 ? 'vi state vedendo' : (c.g === 'f' ? 'è la tua ragazza' : 'è il tuo ragazzo') + (c.dist ? ' · lontani' : ''); }
function rgFase(c) { return c.v < 32 ? 'non va più tanto bene' : c.v < 48 ? 'un periodo così così' : c.v < 65 ? 'state bene insieme' : c.v < 82 ? 'cotti a puntino' : 'inseparabili'; }

/* ---------- i momenti ---------- */
const rgSpec = (k, t, b, o, def, extra) => ({ k, once: 999, when: () => false, from: (c, d) => d.n || 'Vita', def: def || 0,
  prep: (c, d) => { const x = rgC(); if (!x) return null; Object.assign(d, { n: x.n, g: x.g, o: x.g === 'f' ? 'a' : 'o', a: ageNow() }); return extra ? extra(c, d, x) : d; }, t, b, o });
EVENTS.push(
  rgSpec('rg_insieme', 'Ma noi due stiamo insieme?', (c, d) => `Tornate a casa a piedi, e la strada più lunga la scegliete sempre. ${d.n} si ferma: «${d.g === 'f' ? 'Le mie amiche' : 'Gli altri'} dicono che stiamo insieme. È vero?»`,
    [['Per me sì', () => { const c = rgC(); if (c) { c.st = 2; affTp(c, 'State insieme', 'ins'); } return rgFx(10, { ser: 7, morale: 4, _r: 'Vi prendete per mano. Fino a casa nessuno dei due la lascia.' }); }],
     ['Non lo so, andiamo piano', () => rgFx(-6, { _r: '«Ok.» Ma cammina un po\' più veloce.' })],
     ['Preferisco restare amici', () => { rgEnd(); return vitaFx({ ser: -2, _r: 'Meglio dirlo adesso che dopo. Per qualche giorno vi evitate in corridoio.' }); }]]),
  rgSpec('rg_bacio', 'La panchina dietro la scuola', (c, d) => `${pick(['È quasi ora di cena', 'Sta per piovere', 'L\'autobus è già passato due volte'])} e nessuno dei due si alza. ${d.n} smette di parlare e ti guarda. Ti accorgi che il cuore va più forte che al novantesimo.`,
    [[(c, d) => `Mi avvicino e ${d.g === 'f' ? 'la' : 'lo'} bacio`, (c, m) => { const x = rgC(); if (x) { x.bacio = 1; affTp(x, 'Il primo bacio', 'bacio'); } return rgFx(12, { ser: 9, morale: 5, _r: R() < 0.5 ? 'Vi scontrate con il naso, ridete, e poi riesce benissimo. Il primo bacio non si scorda.' : 'Dura un secondo, o forse un\'ora. Torni a casa senza sapere che strada hai fatto.' }); }],
     ['Mi blocco e parlo della partita', () => rgFx(-2, { _r: 'Dieci minuti sul fuorigioco. Alla fine ride: «Sei proprio scemo.» La prossima volta, forse.' })]]),
  rgSpec('rg_genitori', 'A casa l\'hanno capito', (c, d) => `La mamma, mentre sparecchi: «E ${d.n} chi è? Ti scrive a tutte le ore.» Papà fa finta di guardare la tv, ma ha abbassato il volume.`,
    [[(c, d) => `Racconto tutto e ${d.g === 'f' ? 'la' : 'lo'} invito a merenda`, (c, m) => { const x = rgC(); if (x) { x.met = 1; affTp(x, 'A casa conoscono ' + x.n, 'met'); } VF().fam.gen.forEach(g => { g.v = clamp(g.v + 4, 0, 100); }); return rgFx(7, { ser: 4, _r: 'La mamma tira fuori le foto di te a tre anni. Vorresti sparire, ma ridono tutti.' }); }],
     ['«È solo un\'amicizia»', () => rgFx(-3, { _r: '«Certo», dice la mamma. Non ci crede nessuno.' })],
     ['Mi arrabbio: sono fatti miei', () => { VF().fam.gen.forEach(g => { g.v = clamp(g.v - 5, 0, 100); }); return vitaFx({ ser: -3, _r: 'Porta sbattuta. Dopo cena papà bussa: «Quando vuoi, noi siamo qui.»' }); }]]),
  rgSpec('rg_gelosia', (c, d) => `Una foto, e ${d.n} non risponde`, (c, d) => `Hai messo un cuore a una foto di un'altra persona della scuola. ${d.n} l'ha visto. L'ultimo messaggio è «divertiti», con il punto.`,
    [['Vado a parlarne di persona', () => R() < 0.75 ? rgFx(6, { ser: 2, _r: 'Dieci minuti davanti al cancello, poi un abbraccio. Per messaggio non si sarebbe risolto mai.' }) : rgFx(-4, { ser: -2, _r: 'Non vuole parlarne. Almeno ci hai provato.' })],
     ['Rispondo: «Ma che ho fatto?»', () => rgFx(-9, { ser: -2, _r: 'Trentadue messaggi dopo, è peggio di prima.' })],
     ['Aspetto che passi', () => rgFx(-5, { ser: -1, _r: 'Passa. Ma non del tutto.' })]]),
  rgSpec('rg_partita', (c, d) => `${d.n} vuole venire a vederti`, (c, d) => `${d.n}: «Domenica vengo alla partita. Non ci capisco niente, ma ${S.player.ruolo === 'P' ? 'il portiere si trova facile' : 'il tuo numero lo so'}.» Nello spogliatoio lo sanno già tutti.`,
    [['Che bello, ti cerco in tribuna', () => rgFx(7, R() < 0.7 ? { ser: 3, morale: 5, _r: 'I compagni ti prendono in giro per tutta la settimana. Tu corri il doppio.' } : { ser: 2, morale: -1, _r: 'Guardi più la tribuna che il pallone, e il mister se ne accorge. Però a fine partita c\'è un abbraccio.' })],
     ['Meglio di no, mi emoziono', () => rgFx(-4, { _r: '«Va bene, mi racconti tu.» Ci teneva, però.' })]], 0),
  rgSpec('rg_sanval', 'San Valentino', (c, d) => `Oggi è San Valentino, e tu hai qualcuno a cui pensare. In classe girano bigliettini, e ${d.n} oggi ha un\'aria strana.`,
    [['Un biglietto scritto a mano', () => rgFx(10, { ser: 4, _r: 'Tre brutte copie per quattro righe. Lo terrà in un cassetto per anni.' })],
     ['Cioccolatini e una passeggiata', () => rgFx(7, { ser: 3, money: -12, _r: 'I cioccolatini li mangi quasi tutti tu.' })],
     ['È una festa inventata per vendere', () => rgFx(-9, { ser: -2, _r: 'Forse hai ragione. Ma non era il giorno giusto per dirlo.' })]]),
  rgSpec('rg_tempo', '«Ci vediamo mai?»', (c, d) => `${d.n}: «Lunedì allenamento, mercoledì allenamento, venerdì allenamento, domenica la partita. Io quando ci sono?»`,
    [['Il sabato pomeriggio è nostro, sempre', () => rgFx(9, { ser: 3, _r: 'Un patto con il mignolo. Il sabato pomeriggio il telefono resta in tasca.' })],
     ['Salto un allenamento e sto con te', () => rgFx(8, { fid: -4, ser: 3, _r: 'Un pomeriggio bellissimo. Al campo, il giorno dopo, meno.' })],
     ['Il calcio per me viene prima', () => rgFx(-13, { morale: -1, attr: { det: 0.1 }, _r: 'Silenzio. Poi: «Almeno sei sincero.»' })]]),
  rgSpec('rg_lite', (c, d) => `Tu e ${d.n} avete litigato`, (c, d) => `Una sciocchezza: ${pick(['un messaggio letto e lasciato lì', 'una battuta davanti agli altri', 'mezz\'ora di ritardo senza avvisare', 'un segreto raccontato alla compagnia'])}. Però stavolta vi siete detti cose che non pensavate.`,
    [['Chiedo scusa io', () => rgFx(6, { ser: 1, _r: '«Scusa tu? Dai, scusa anch\'io.» E la giornata riparte.' })],
     ['Chiedo consiglio al mio migliore amico', () => rgFx(R() < 0.6 ? 4 : -4, { ser: 1, _r: 'Ti ascolta, poi ti spiega come faresti a sbagliare tutto. Stranamente aiuta.' })],
     ['Non cedo', () => rgFx(-12, { ser: -4, morale: -2, _r: 'Tre giorni senza un messaggio. Il telefono lo guardi ogni cinque minuti.' })]]),
  rgSpec('rg_estate', 'L\'ultimo giorno prima delle vacanze', (c, d) => `${d.n} parte con i suoi e sta via quasi un mese. «Mi scrivi?»`,
    [['Tutti i giorni', () => rgFx(6, { ser: 2, _r: 'Foto dal mare, vocali lunghissimi e il conto dei giorni sul calendario.' })],
     ['Una cartolina, come una volta', () => rgFx(9, { ser: 3, _r: 'Arriva dopo che è già tornat' + '*' + '. La appende sopra la scrivania.' })],
     ['Vediamo come va', () => rgFx(-10, { ser: -2, _r: 'I messaggi si diradano. L\'estate è lunga.' })]]),
  rgSpec('rg_lontano', 'La distanza', (c, d) => `Adesso vivi lontano da casa per il calcio. ${d.n}, in videochiamata: «È bellissimo quello che fai. Solo che non sei qui.»`,
    [['Ce la facciamo: ci vediamo quando torno', () => rgFx(6, { ser: 2, _r: 'Il venerdì sera hai un treno, e qualcuno al binario.' })],
     ['Forse è meglio lasciarci', (c, m) => { rgEnd(); return vitaFx({ ser: -7, morale: -3, _r: `Piangete tutti e due. ${m.data.n}: «Diventa forte, almeno.»` }); }]]),
  rgSpec('rg_diciotto', 'Un anno dopo l\'altro', (c, d) => `La compagnia di allora si è un po\' persa, voi no. ${d.n}: «Ti ricordi quando non riuscivi nemmeno a parlarmi?»`,
    [['Me lo ricordo benissimo', () => rgFx(6, { ser: 5, _r: 'Restate a raccontarvi com\'era cominciata, ognuno con la sua versione.' })],
     ['Io parlavo, eri tu che non rispondevi', () => rgFx(6, { ser: 5, _r: 'La discussione va avanti ridendo fino al portone.' })]]),
  // l'amicizia: stavolta è l'altra persona a dirlo (ragazzi e adulti, tutte le modalità)
  { k: 'rg_dich', once: 999, from: (c, d) => d.n || 'Vita', when: () => false, def: 1,
    prep: (c, d) => { const a = affFr(d.id); if (!a || V().partner || V().cotta || !affLoveable(a)) return null; return Object.assign(d, { n: a.n, g: a.g, teen: rgTeen() }); },
    t: (c, d) => d.n + ' deve dirti una cosa',
    b: (c, d) => d.teen ? `${d.n} ti aspetta fuori dal campo e gira intorno al discorso per un quarto d'ora. Poi: «Senti, a me tu piaci. Non come amico.»` : `${d.n} ti accompagna fino al portone, ma non se ne va. «Ci conosciamo da tanto, e forse faccio una sciocchezza. Ma a me non basta più essere amici.»`,
    o: [['Aspettavo solo che lo dicessi', (c, m) => affDeclare(m.data.id, true)],
        ['Dammi un po\' di tempo', (c, m) => { const a = affFr(m.data.id); if (a) a.am = clamp((a.am || 0) + 12, 0, 100); V().cd.rg_amore = bondNow() - 22; return affFxA(m.data.id, 1, 0, { _r: '«Tutto il tempo che vuoi.» Adesso, quando vi vedete, è diverso.' }); }],
        ['Ti voglio bene, ma come amici', (c, m) => { const a = affFr(m.data.id); if (a) { a.am = 0; a.at = 0; a.no = bondNow(); } return affFxA(m.data.id, -9, 0, { ser: -2, _r: 'Annuisce, sorride a metà. Ci vorrà qualche settimana, poi tornerete quelli di prima. O quasi.' }); }]] }
);
{ const ev = EVENTS.find(e => e.k === 'rg_estate'), f = ev.o[1][1]; ev.o[1][1] = (c, m) => { const r = f(c, m); r._r = r._r.replace('*', m.data.o); return r; }; }
// le due situazioni della V.0.83.0 entrano nella storia nuova
{ const ev = EVENTS.find(e => e.k === 'cr_cotta'); if (ev) ev.o[0][1] = (c, m) => { const d = m.data;
    if (R() < 0.62) { rgStart({ n: d.n, g: d.g, eta: clamp(ageNow() + rint(-1, 1), RG_MIN, 17), how: 'Vi siete conosciuti ' + d.w }, 1, rint(50, 58)); return vitaFx({ ser: 5, _r: `${d.n} risponde dopo dieci minuti che sembrano un'ora. Il giorno dopo andate a prendere un gelato insieme, e vi vedete anche quello dopo.` }); }
    return vitaFx({ ser: -2, morale: -1, _r: 'Visualizzato, nessuna risposta. Ci rimani male per qualche giorno, poi passa.' }); }; }
{ const ev = EVENTS.find(e => e.k === 'cr_uscita'); if (ev) { ev.when = () => false; const D = [8, 4, -7]; ev.o.forEach((o, i) => { const f = o[1]; o[1] = (c, m) => { const x = V().cotta, was = x && x.v, r = f(c, m); if (x) { x.v = was; x.v = clamp(x.v + D[i], 0, 100); r._r += ` (tu e ${x.n}: ${D[i] > 0 ? '+' : ''}${D[i]})`; } return r; }; }); } }

/* ---------- le azioni, dalla pagina Vita ---------- */
const RG_ACT = {
  vedi: { n: 'Un pomeriggio insieme', cd: 2, v: 6, ser: 2, near: 1, t: ['Un gelato in due e tre giri dell\'isolato per non tornare a casa.', 'Al parco con le cuffiette divise a metà.', 'Fate i compiti insieme. Pochi compiti.'] },
  scrivi: { n: 'Vi scrivete fino a tardi', cd: 2, v: 3, ser: 1, cond: -1, t: ['«Attacca tu.» «No, attacca tu.» Mezzanotte passata.', 'Quarantasei messaggi per dirsi buonanotte.'] },
  cinema: { n: 'Cinema e pizza', cd: 4, v: 8, ser: 3, cost: 18, near: 1, t: ['Il film era bruttissimo. Non se n\'è accorto nessuno dei due.', 'Una pizza in due, e l\'ultima fetta se la litigano tutti.'] },
  regalo: { n: 'Un regalino', cd: 12, v: 7, ser: 1, cost: 15, t: ['Un braccialetto di corda. Non se lo toglie più.', 'Una playlist fatta apposta, con i titoli che formano una frase.'] },
  casa: { n: 'A merenda da te', cd: 6, v: 5, ser: 3, near: 1, met: 1, t: ['La mamma ha fatto la torta e papà racconta sempre la stessa storia.', 'Torneo di videogiochi: hai perso, e ti dispiace meno del solito.'] },
  parla: { n: 'Parlate di come va', cd: 5, v: 9, ser: 2, low: 1, t: ['Vi dite tutto, sul muretto, finché fa buio. Adesso va meglio.'] }
};
function rgCan(k) { const c = rgC(), a = RG_ACT[k]; return !!(c && a && !(a.near && c.dist) && !(a.met && !c.met) && !(a.low && c.v >= 48)); }
function rgAct(k) {
  const c = rgC(), a = RG_ACT[k], now = bondNow(); if (!rgCan(k)) return '';
  if (c.cd[k] && now - c.cd[k] < a.cd) return 'Lo avete fatto da poco: aspetta qualche settimana';
  const cost = ageNow() >= 16 ? a.cost || 0 : 0; if (cost > (S.player.money || 0)) return 'Non hai abbastanza soldi';
  c.cd[k] = now; S.player.money = Math.max(0, (S.player.money || 0) - cost); c.v = clamp(c.v + a.v, 0, 100); V().ser = clamp(V().ser + a.ser, 0, 100);
  if (a.cond && vitaWho() === 'player') S.player.cond = clamp(S.player.cond + a.cond, 30, 100);
  if (a.met) VF().fam.gen.forEach(g => { g.v = clamp(g.v + 1, 0, 100); });
  return pick(a.t) + ` (tu e ${c.n}: +${a.v}, serenità +${a.ser}${cost ? ', ' + eur(cost) : ''})`;
}
function rgAsk() { const c = rgC(); if (!c || c.st !== 1) return ''; if (c.v >= 52 || R() < 0.4) { c.st = 2; c.v = clamp(c.v + 8, 0, 100); affTp(c, 'State insieme', 'ins'); V().ser = clamp(V().ser + 6, 0, 100); return `${c.n} diventa ross${c.g === 'f' ? 'a' : 'o'}: «Pensavo che non me l'avresti mai chiesto.» State insieme.`; } c.v = clamp(c.v - 6, 0, 100); return `${c.n}: «Aspettiamo un po', dai.» Non è un no.`; }
function rgEsci() {   // con la compagnia, il sabato pomeriggio
  if (!rgTeen()) return ''; const v = V(), now = bondNow(); if (v.cd.esci && now - v.cd.esci < 4) return 'Siete usciti da poco'; v.cd.esci = now; v.ser = clamp(v.ser + 2, 0, 100);
  if (!v.cotta && v.cerca !== '?' && !vitaOpen() && R() < 0.3 && vitaSpawn('cr_cotta', { w: 'nella compagnia del sabato pomeriggio' })) return 'Un sabato in centro con la compagnia, e qualcuno che non riesci a smettere di guardare (la decisione è in Posta).';
  return pick(['Un giro in centro, un panino e mille risate', 'Tutto il pomeriggio sul muretto a non fare niente: perfetto']) + ' (serenità +2).';
}
function rgHTML() {
  const v = V(), c = rgC(), now = bondNow();
  if (!c) return `<p>${ageNow() < 15 ? 'Per adesso nessuno di speciale: la scuola, gli amici, il pallone.' : 'Nessuna storia, per ora.'}</p><div class="kv"><span>Ti interessano</span><span><select id="vitaCerca">${[['f', 'le ragazze'], ['m', 'i ragazzi'], ['b', 'le ragazze e i ragazzi']].concat(v.cerca === '?' ? [['?', 'non lo so ancora']] : []).map(([k, t]) => `<option value="${k}"${v.cerca === k ? ' selected' : ''}>${t}</option>`).join('')}</select></span></div>
    <div class="row" style="gap:6px;margin-top:8px"><button data-rg="esci">Esci con la compagnia</button></div>`;
  const w = now - c.at;
  return `<div class="kv"><span>Con</span><span><b>${typeof pnLove === 'function' ? pnLove(c) : esc(c.n)}</b>, ${rgAge(c)} anni</span><span>Situazione</span><span>${rgStato(c)}</span>
     <span>${c.st === 1 ? 'Vi vedete da' : 'Dall\'inizio'}</span><span>${w < 5 ? Math.max(1, w) + (w <= 1 ? ' settimana' : ' settimane') : w < 52 ? Math.max(1, Math.round(w / 4.3)) + (w < 7 ? ' mese' : ' mesi') : Math.floor(w / 52) + (w < 104 ? ' anno' : ' anni')}</span>
     <span>Come va</span><span>${vaBar(c.v)} <span class="mute">${rgFase(c)}</span></span></div>
    <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">${c.st === 1 && w >= 2 ? `<button class="pri" data-rg="insieme">${c.g === 'f' ? 'Le' : 'Gli'} chiedi di stare insieme</button>` : ''}${Object.keys(RG_ACT).filter(rgCan).map(k => `<button data-rg="${k}">${RG_ACT[k].n}${RG_ACT[k].cost && ageNow() >= 16 ? ' · ' + eur(RG_ACT[k].cost) : ''}</button>`).join('')}<button data-rg="lascia">Meglio finirla qui</button></div>
    ${c.tp.length ? `<details style="margin-top:8px"><summary>La vostra storia</summary>${affTpHTML(c.tp)}</details>` : ''}`;
}
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', async e => {
  const b = e.target && e.target.closest && e.target.closest('[data-rg]'); if (!b) return; const k = b.getAttribute('data-rg'); let t = '';
  if (k === 'esci') t = rgEsci(); else if (k === 'insieme') t = rgAsk();
  else if (k === 'lascia') { const c = rgC(); if (!c) return; const q = await modal('Finirla qui?', `<p>Con ${esc(c.n)} non si torna indietro tanto facilmente.</p>`, [['Ci ripenso'], ['Sì, è finita', 'pri']]); if (q.i !== 1 || !V().cotta) return; const n = c.n; rgEnd(); V().ser = clamp(V().ser - 5, 0, 100); t = `Glielo dici di persona. Con ${n} è finita (serenità -5).`; if (c.g === 'f') t = t.replace('Glielo dici', 'Le parli').replace('Le parli di persona', 'Le parli a quattr\'occhi'); }
  else t = rgAct(k);
  if (t) toast(t); saveLocal(); render(); });

/* ---------- settimana per settimana ---------- */
function rgWeek() {
  const v = V(), now = bondNow(), a = ageNow(); if (!v || !v.cd) return;
  rgFriends(v, now, a);
  const c = rgC(); if (!c) { if (rgTeen() && v.cerca !== '?' && !v.partner && !vitaOpen() && (v.cd.cr_cotta == null || now - v.cd.cr_cotta >= 20) && R() < 0.045) vitaSpawn('cr_cotta', {}); return; }
  if (v.partner) { v.cotta = null; return; }
  const w = now - c.at;
  if (a >= 18 && rgAge(c) >= 18) {   // grandi tutti e due: la storia continua, da adulti
    if (c.st === 1) c.st = 2; const eta = c.eta;
    v.partner = { n: c.n, g: c.g, eta, job: vitaJob(c.g, rgAge(c)), since: c.at, v: clamp(Math.round(c.v), 40, 92), tpK: 1, tp: c.tp.slice(), how: 'state insieme da ragazzi', met: !!c.met, rg: 1 };
    if (c.dist) v.partner.dist = true; if (c.am0) v.partner.am0 = c.am0; affTp(v.partner, 'Siete diventati grandi insieme', 'gr'); v.cotta = null;
    addMsg(v.partner.n, 'Siete diventati grandi insieme', `Tutti dicevano che a quell'età non dura. Tu e ${v.partner.n} siete ancora qui: vi siete conosciuti da ragazzini e adesso si comincia a parlare di futuro.`); return;
  }
  const far = a >= 14 && vgKm(vgHomeTown()) > 60; if (!far) c.dist = 0;
  c.v = clamp(c.v - (c.st === 1 ? 0.45 : 0.32) - (c.dist ? 0.35 : 0), 0, 100); if (c.v >= 60) v.ser = clamp(v.ser + 0.25, 0, 100);
  const p = c.v < 22 ? 0.35 : c.v < 38 ? 0.05 : c.v < 55 ? 0.022 : c.v < 80 ? 0.017 : 0.01;   // a quell'età anche le storie belle finiscono, ma non tutte
  if (w >= 5 && !vitaOpen() && R() < p) {
    const n = c.n, L = c.st === 1 ? `Con ${n} vi vedete sempre meno, finché un sabato nessuno dei due scrive. Finisce prima di cominciare davvero.`
      : `Con ${n} è finita: ${pick(['un messaggio lungo e uno corto', 'due parole all\'uscita da scuola', 'una telefonata piena di silenzi'])}. Seguono ${pick(['una canzone ascoltata cento volte', 'un pomeriggio intero sul divano', 'gli amici che ti portano al campetto per forza'])}. A ${a} anni sembra la fine del mondo, poi torna la voglia di giocare.`;
    v.ser = clamp(v.ser - (c.st === 1 ? 2 : 6), 0, 100); rgEnd(L + ` (serenità -${c.st === 1 ? 2 : 6})`); return;
  }
  if (vitaOpen()) return;
  const ok = (k, n) => !c.cd[k] || now - c.cd[k] >= n, go = k => { if (vitaSpawn(k, {})) c.cd[k] = now; };
  if (far && !c.dist) { c.dist = 1; return go('rg_lontano'); }
  if (c.st === 1) { if (w >= 3 && c.v >= 46 && ok('rg_insieme', 6) && R() < 0.3) go('rg_insieme'); else if (w >= 2 && !c.out && !c.dist && S.week <= END_WEEK && vitaWho() === 'player' && S.player.clubId != null && R() < 0.12) { c.out = 1; vitaSpawn('cr_uscita', {}); } return; }
  if (S.week === 24 && ok('rg_sanval', 40)) return go('rg_sanval');
  if (S.week >= 45 && S.week <= 48 && ok('rg_estate', 40) && !c.dist && R() < 0.4) return go('rg_estate');
  if (!c.bacio && !c.dist && w >= 4 && c.v >= 52 && ok('rg_bacio', 5) && R() < 0.3) return go('rg_bacio');
  if (R() > 0.1) return;
  const L = [], pl = vitaWho() === 'player' && S.player.clubId != null && inSeason();
  if (!c.met && w >= 6 && !c.dist && ok('rg_genitori', 20)) L.push('rg_genitori', 'rg_genitori');
  if (ok('rg_gelosia', 40)) L.push('rg_gelosia'); if (ok('rg_lite', 26)) L.push('rg_lite');
  if (pl && !c.dist && ok('rg_partita', 45)) L.push('rg_partita'); if (pl && ok('rg_tempo', 45)) L.push('rg_tempo');
  if (w >= 104 && a >= 16 && ok('rg_diciotto', 999)) L.push('rg_diciotto');
  if (L.length) go(pick(L));
}
/* le amicizie: chi si vede spesso può scoprire qualcos'altro */
function rgFriends(v, now, a) {
  if (v.partner || v.cotta || a < RG_MIN) return; const l = (v.amici || []).filter(x => !x.lontano && affLoveable(x)); if (!l.length) return;
  l.forEach(x => {
    if (!x.at) { if (x.st >= 2 && x.v >= 64 && R() < 0.01) x.at = 1; return; }
    if (now - (x.lc || 0) <= 1) x.am = clamp((x.am || 0) + rint(2, 5), 0, 100); else if (x.v >= 62) x.am = clamp((x.am || 0) + 0.5, 0, 100);
  });
  if (vitaOpen() || (v.cd.rg_amore && now - v.cd.rg_amore < 30)) return;
  const x = l.filter(z => z.at && z.st >= 2 && (z.am >= 18 || z.v >= 70)).sort((p, q) => (q.am || 0) - (p.am || 0))[0]; if (!x || R() > 0.14) return;
  if (R() < 0.5 ? vitaSpawn('rg_dich', { id: x.id }) : x.am >= 25 || x.v >= 66 ? vitaSpawn('v_affScint', {}) : false) v.cd.rg_amore = now;
}
crCottaWeek = function () {};   // la settimana delle cotte adesso è qui, in tutte le modalità
{ const _vw = vitaWeek; vitaWeek = function () { const r = _vw.apply(this, arguments); try { if (!(vitaWho() === 'player' && S.player.status === 'retired')) rgWeek(); } catch (e) { console.error(e); } return r; }; }
{ const _vs = vitaSpawn; vitaSpawn = function (k, d) {
  const v = V();
  if (v.cotta && /^(v_incontro|v_affScint|v_affEx|v_affIns|v_orient2|cr_cotta|rg_dich)$/.test(k)) return false;
  if (k === 'cr_cotta' && !rgTeen()) return false;
  if (k === 'v_incontro' && ageNow() < 18 && v.cerca !== '?') return rgTeen() ? _vs.call(this, 'cr_cotta', d || {}) : false;   // da minorenni ci si innamora dei coetanei
  return _vs.apply(this, arguments); }; }
if (typeof vaPartnerAct === 'function') { const _pa = vaPartnerAct; vaPartnerAct = function (k) { return k === 'esci' && ageNow() < 18 ? rgEsci() : _pa.apply(this, arguments); }; }
/* dirlo a un amico, da ragazzi: si finisce in una storia fra coetanei */
{ const _ad = affDeclare; affDeclare = function (id, sure) {
  const v = VF(); if (v.cotta || v.partner) return {}; const a = v.amici.find(z => z.id === id); if (!a) return {};
  if (!affLoveable(a) && !a.lite) return vitaFx({ _r: 'Forse non è il momento.' });
  if (!rgTeen()) return _ad.call(this, id, sure);
  if (sure || R() < (a.at ? clamp(0.45 + (a.am || 0) / 130 + (a.v - 60) / 300, 0.25, 0.95) : 0.08)) {
    v.amici = v.amici.filter(z => z !== a); AFF_SEL.delete(a.id);
    const c = rgStart({ n: a.n, g: a.g, eta: affAge(a), how: 'Vi siete conosciuti: ' + vaHowG(a.how, a.g), ins: 'Da amici a qualcosa di più', am0: Object.assign({}, a, { am: 0 }) }, 2, clamp(Math.round(a.v), 58, 82));
    return vitaFx({ ser: 9, morale: 4, _r: `${c.n} ride, poi ti prende la mano: «Ce ne hai messo di tempo.» State insieme.` });
  }
  a.am = 0; a.no = bondNow(); a.v = clamp(a.v - (a.st >= 3 ? 7 : 12), 0, 100); affTp(a, 'Hai detto quello che provavi');
  return vitaFx({ ser: -6, morale: -2, _r: `${a.n} abbassa gli occhi: «Per me sei un amico, il migliore.» Per qualche settimana, a scuola, fate finta di niente.` });
}; }
