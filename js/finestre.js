/* GPverse · Novanta — le date di mercato di ogni paese (V.0.170.0)
   Fonte: periodi di tesseramento depositati alla FIFA dalle federazioni (raccolta ScoutHub verificata il 23/11/2026),
   confrontati con le leghe per i campionati maggiori: vedi STUDIO-tesseramenti.md.
   [estate dal, al, inverno dal, al], ognuno [mese, giorno]; si ripetono ogni anno. Per l'Italia decide mkWins (js/market.js). */
'use strict';
const FN_WIN = {
  ENG: [[6, 15], [9, 1], [1, 1], [2, 1]], ESP: [[7, 1], [9, 1], [1, 2], [2, 1]], GER: [[7, 1], [9, 1], [1, 1], [2, 1]], FRA: [[6, 15], [9, 1], [1, 1], [2, 1]],
  POR: [[7, 1], [9, 15], [1, 4], [2, 6]], NED: [[6, 22], [9, 2], [1, 4], [2, 2]], BEL: [[6, 17], [9, 3], [1, 2], [2, 3]], SCO: [[6, 15], [9, 3], [1, 5], [2, 4]],
  TUR: [[6, 22], [9, 4], [1, 1], [2, 5]], SUI: [[7, 1], [9, 8], [1, 15], [2, 15]], AUT: [[6, 23], [9, 3], [1, 3], [2, 8]], GRE: [[7, 1], [9, 15], [1, 2], [2, 5]],
  CZE: [[6, 21], [9, 8], [1, 16], [2, 12]], DEN: [[6, 15], [9, 2], [1, 1], [2, 1]], CRO: [[6, 27], [9, 7], [1, 10], [2, 17]], UKR: [[7, 1], [9, 4], [1, 26], [3, 12]],
  POL: [[7, 1], [9, 9], [1, 18], [2, 27]], SRB: [[7, 2], [9, 18], [1, 15], [2, 12]], NOR: [[7, 14], [9, 2], [1, 30], [3, 31]], SWE: [[7, 7], [8, 31], [1, 29], [3, 25]],
  ROU: [[6, 16], [9, 7], [1, 12], [2, 8]], BRA: [[7, 20], [9, 11], [1, 5], [3, 3]], ARG: [[7, 9], [9, 2], [1, 14], [3, 10]], MEX: [[7, 2], [9, 11], [1, 1], [2, 9]],
  USA: [[7, 13], [9, 2], [1, 26], [3, 26]], JPN: [[6, 29], [9, 16], [2, 1], [3, 3]], KSA: [[7, 22], [10, 12], [1, 3], [1, 31]], IRL: [[7, 1], [7, 28], [12, 1], [2, 22]],
  NIR: [[6, 15], [9, 1], [1, 1], [2, 1]], WAL: [[6, 15], [9, 1], [1, 1], [2, 1]], SVK: [[6, 22], [9, 13], [1, 25], [2, 21]], SLO: [[6, 19], [9, 7], [1, 16], [2, 15]],
  HUN: [[6, 15], [9, 3], [1, 15], [2, 14]], BUL: [[6, 29], [9, 8], [1, 18], [2, 25]], ALB: [[7, 1], [8, 31], [1, 1], [2, 1]], MKD: [[6, 15], [9, 6], [1, 15], [2, 11]],
  MNE: [[6, 8], [8, 6], [1, 17], [2, 13]], BIH: [[6, 13], [9, 4], [1, 9], [2, 5]], CYP: [[6, 21], [9, 9], [1, 1], [1, 31]], MLT: [[6, 12], [8, 31], [1, 6], [2, 5]],
  LUX: [[6, 15], [8, 31], [1, 5], [2, 1]], ISL: [[7, 16], [8, 12], [2, 5], [4, 29]], FIN: [[6, 30], [8, 24], [2, 4], [3, 31]], EST: [[7, 1], [8, 17], [1, 1], [3, 5]],
  LVA: [[6, 25], [8, 14], [1, 15], [3, 13]], LTU: [[6, 15], [7, 15], [1, 7], [3, 18]], GEO: [[6, 22], [8, 2], [1, 1], [3, 11]], ARM: [[6, 21], [9, 12], [2, 1], [2, 28]],
  AZE: [[6, 19], [9, 10], [1, 14], [2, 10]], KAZ: [[6, 10], [7, 16], [1, 19], [4, 3]], ISR: [[6, 29], [9, 16], [1, 11], [2, 10]], FRO: [[6, 15], [7, 14], [1, 8], [3, 13]],
  AND: [[6, 12], [9, 1], [1, 5], [2, 3]], GIB: [[6, 12], [9, 1], [1, 4], [2, 2]], SMR: [[6, 11], [9, 2], [1, 4], [1, 31]],
};
const FN_RIS = [[7, 1], [8, 31], [1, 1], [1, 31]];   // di riserva, dove la FIFA non ha pubblicato date (Kosovo)
function fnDate(nat, dil) { return (dil && TS_WIN[nat]) || FN_WIN[nat] || FN_RIS; }
const FN_F = {};
// le finestre di una società estera, nella forma di mkWins: una funzione che le dà per la stagione che comincia nell'anno y
function fnWins(x) {
  const dil = x.tier > 2, k = x.nat + (dil ? 'd' : 'p'); if (FN_F[k]) return FN_F[k];
  const w = fnDate(x.nat, dil), D = (y, d) => new Date(y, d[0] - 1, d[1], 12);
  return (FN_F[k] = y => [
    { k: 'est', n: 'Sessione estiva', a: D(y, w[0]), b: D(y, w[1]) },
    { k: 'inv', n: 'Sessione invernale', a: D(w[2][0] > 6 ? y : y + 1, w[2]), b: D(y + 1, w[3]) },
    { k: 'sv', n: 'Svincolati', a: D(y, [7, 1]), b: D(y + 1, [3, 31]) }]);
}
// c'è almeno un paese seguito dove oggi si può comprare? (una risposta a settimana)
let FN_Q = null;
function fnQualcuno() {
  const k = S.season * 100 + S.week; if (FN_Q && FN_Q[0] === k) return FN_Q[1];
  FN_Q = [k, Object.keys(FN_WIN).some(nat => mkSess({ nat, tier: 0 }).open)]; return FN_Q[1];
}
// "dal 15 giugno al 1° settembre e dal 1° gennaio al 1° febbraio"
function fnTxt(nat, dil) {
  const g = d => (d[1] === 1 ? '1°' : d[1]) + ' ' + ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'][d[0] - 1];
  const w = nat && nat !== 'ITA' ? fnDate(nat, dil) : dil ? [[7, 1], [9, 30], [12, 1], [12, 16]] : [[6, 29], [9, 1], [12, 28], [2, 1]];
  const dal = d => ([8, 11].includes(d[1]) ? 'dall\'' : 'dal ') + g(d), al = d => ([8, 11].includes(d[1]) ? 'all\'' : 'al ') + g(d);
  return `${dal(w[0])} ${al(w[1])} e ${dal(w[2])} ${al(w[3])}`;
}
