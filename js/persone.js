/* GPverse · Novanta — le persone hanno un nome (V.0.146.0) */
'use strict';
/* - Chi ami è una persona sola: se l'amica con cui ti metti insieme è già fra gli amici non nasce un doppione. Partner, amori da ragazzi
     ed ex hanno cognome, volto e scheda (pnCard). v.cgn = { 'Elisa|f': [cognome, seme del volto] } vale per tutta la vita.
   - Ogni notizia in Posta ha una firma: pnSign(from, titolo, testo, extra) la chiama addMsg (js/engine.js). Le figure della società
     vengono da figsOf, lo staff da stGet, i giornalisti dalle redazioni; tutti gli altri (giudice sportivo, commercialista, banca…)
     da S.uff, sempre la stessa persona finché resta al suo posto.
   - Il controllo: chi firma deve poterlo fare. Non tu, non chi non c'è, non chi si occupa d'altro (PN_COMP), non chi in quella
     categoria non esiste (in Terza le offerte le fa il presidente). Senza una persona restano solo le voci di PN_VOCI. */

/* ---------- chi è chi, nella vita ---------- */
const pnK = (n, g) => n + '|' + (g === 'm' ? 'm' : 'f');
function pnNatOf(n, g) {   // un nome del paese dove giochi vuole un cognome di quel paese
  const cl = typeof vitaClubNow === 'function' ? vitaClubNow() : null, c = cl != null ? S.clubs[cl] : null, h = orHome();
  const has = k => k !== 'ITA' && [false, true].some(o => (orNomi(k, g, o) || []).includes(n)), it = [false, true].some(o => (orNomi('ITA', g, o) || []).includes(n));
  if (c && c.nat && c.nat !== h && has(c.nat) && !it) return c.nat; return h !== 'ITA' && !has(h) && it ? 'ITA' : h;
}
function pnSame(n, g) { const v = S.vita || {}; return (v.amici || []).concat(v.persi || []).find(a => a.n === n && a.g === g) || null; }
function pnSeed(a) { return 'v' + (a.n || '') + (a.c || '') + (a.id || ''); }
function pnReg(n, g) {
  const v = V(), R0 = v.cgn || (v.cgn = {}), k = pnK(n, g); if (R0[k]) return R0[k];
  const a = pnSame(n, g) || [v.partner, v.cotta].map(x => x && x.am0).find(x => x && x.n === n && x.g === g);
  const io = S.player && S.player.cognome, l = orCogn(pnNatOf(n, g)) || COGNOMI; let c = pick(l); for (let i = 0; i < 5 && c === io; i++) c = pick(l);   // V.0.166.0: chi incontri non ha il tuo cognome
  return R0[k] = a && a.c ? [a.c, pnSeed(a)] : [c, ''];
}
function pnFull(n, g) { return n + ' ' + pnReg(n, g)[0]; }
function pnLoveFace(o, age) {   // il volto di chi ami, o hai amato: lo stesso di sempre
  const r = pnReg(o.n, o.g); if (!r[1]) r[1] = 'v' + o.n + (o.since || o.at || r[0]);
  return { seed: r[1], age, g: o.g === 'm' ? 'm' : 'f', naz: 'ITA', near: 1, tone: typeof voTone === 'function' ? voTone(voPaese(o), r[1]) : null };
}
// la stessa persona due volte: fra gli amici e accanto a te
function pnJoin(o, da) {
  const v = V(), a = (v.amici || []).concat(v.persi || []).find(z => z.n === o.n && z.g === o.g); if (!a) return;
  const eta = o.eta + vitaAge(o[da]), ea = affAge(a); if (Math.abs(eta - ea) > 8 || (eta >= 18) !== (ea >= 18) && Math.abs(eta - ea) > 3) return;
  o.eta = ea - vitaAge(o[da]); (v.cgn = v.cgn || {})[pnK(o.n, o.g)] = [a.c, pnSeed(a)];
  const t0 = a.tp && a.tp.length ? a.tp : [{ s: Math.floor(a.b / 52), w: a.b % 52, t: 'Vi siete conosciuti: ' + vaHowG(a.how, a.g), k: 'con' }];
  o.tp = t0.concat((o.tp || []).filter(x => !/^Vi siete conosciuti/.test(x.t))).slice(-20); o.am0 = Object.assign({}, a, { am: 0, lite: null });
  if (da === 'since') { if (v.paX && v.paX.n === o.n) Object.assign(v.paX, { eta: o.eta, tp: o.tp }); if (v.paS && v.paS.n === o.n) Object.assign(v.paS, { eta: o.eta, am0: o.am0 }); }
  v.amici = v.amici.filter(z => z !== a); if (v.persi) v.persi = v.persi.filter(z => z !== a); if (typeof AFF_SEL !== 'undefined') AFF_SEL.delete(a.id);
}
// la storia finisce: chi era un amico torna fra gli amici, con un po' di freddo. Si perde di vista solo se è finita male (V.0.147.0)
function pnBack(a0, o, why) {
  const v = V(), now = bondNow(), rv = o.v == null ? 45 : o.v, male = why === 'tra' || rv < 12, a = Object.assign({}, a0, { ex: why === 'mai' ? a0.ex : 1, lite: null, am: 0, at: 0, lc: now, quando: now });
  if ((v.amici || []).some(z => z.id === a.id)) return; v.persi = (v.persi || []).filter(z => z.id !== a.id);
  const seen = new Set(), tp = (a0.tp || []).concat(o.tp || []).filter(x => { const k = x.t + x.s; return seen.has(k) ? false : seen.add(k); }); a.tp = tp.map((x, i) => [x, i]).sort((p, q) => (p[0].s - q[0].s) || ((p[0].w || 0) - (q[0].w || 0)) || p[1] - q[1]).map(x => x[0]).slice(-20);
  affTp(a, why === 'mai' ? 'Meglio amici' : male ? 'La vostra storia è finita male' : 'La vostra storia è finita, siete rimasti amici');
  if (male) { a.st = 1; v.persi = [a].concat(v.persi).slice(0, 8); return; }
  a.v = why === 'mai' ? clamp(Math.round(rv), 42, 65) : clamp(Math.round(rv * 0.4 + 22), 28, 58); a.v0 = a.v; a.st = a.v >= 40 ? 2 : 1; a.pt = Math.min(a.pt || 0, 40); a.no = now; v.amici.push(affFix(a));
}
function pnSync() {
  const v = S && S.vita; if (!v || !v.figli) return; const pa = v.partner, c = v.cotta;
  if (pa) { pnJoin(pa, 'since'); pnReg(pa.n, pa.g); } if (c) { pnJoin(c, 'at'); pnReg(c.n, c.g); }
  (v.ex || []).forEach(x => { if (!x.g || x.eta == null || x.fine == null) lgFill(x); pnReg(x.n, x.g); const a = pnSame(x.n, x.g); if (a) x.eta = affAge(a) - Math.floor((bondNow() - x.fine) / 52); });
}
function pnMigra() {   // partite iniziate prima: i doppioni diventano una persona, la posta già arrivata prende la firma
  if (typeof lgSync === 'function') lgSync(); pnSync();
  (S.msgs || []).forEach(m => { if (m.f0 || !m.from) return; const z = pnSign(m.from, m.title, m.body, m); if (z) { m.f0 = m.from; m.from = z.f; m.pn = z.w; } });
}
if (typeof vitaWeek === 'function') { const _vw = vitaWeek; vitaWeek = function () { const r = _vw.apply(this, arguments); try { pnSync(); } catch (e) { console.error(e); } return r; }; }
if (typeof resolveEvent === 'function') { const _re = resolveEvent; resolveEvent = function () { const r = _re.apply(this, arguments); try { pnSync(); } catch (e) { console.error(e); } return r; }; }

/* ---------- uffici, redazioni, società ---------- */
function pnNome(nat, g) { const n = orNomi(nat, g) || orNomi('ITA', g), c = orCogn(nat) || COGNOMI; return pick(n) + ' ' + pick(c); }
function pnNat() { const c = socClub(); return (c && c.nat) || 'ITA'; }
function pnUff(key, pf, nat) {   // chi sta in quell'ufficio: resta qualche anno, poi arriva un altro
  const U = S.uff || (S.uff = {}); let x = U[key];
  if (!x || S.season - x.s > x.d || x.e + S.season - x.s > 68) { const g = R() < (pf == null ? 0.4 : pf) ? 'f' : 'm'; x = U[key] = { n: pnNome(nat || pnNat(), g), g, e: rint(31, 60), s: S.season, d: rint(5, 12) };
    const k = Object.keys(U); if (k.length > 160) k.slice(0, 40).forEach(z => delete U[z]); }
  return x;
}
// se in quella società il ruolo non c'è, chi lo fa davvero; se sei tu, chi ti scrive al posto tuo
const PN_ALT = { ds: ['ds', 'pres', 'vp', 'seg'], pres: ['pres', 'ad', 'vp', 'ds', 'seg'], ad: ['ad', 'dg', 'cas', 'seg'], dg: ['dg', 'ds', 'pres', 'seg'], tm: ['tm', 'acc', 'seg'], stampa: ['stampa', 'seg'], mkt: ['mkt', 'dg', 'seg'], slo: ['slo', 'seg'], rsg: ['rsg', 'seg'], seg: ['seg'], cas: ['cas', 'ad', 'seg'], med: ['med'], mag: ['mag', 'seg'] };
function pnFig(c, r, no) {
  const cn = c.name; if (c.parent != null && club(c.parent)) c = club(c.parent); const has = figRoles(c), me = figMe(c.id);
  const k = (PN_ALT[r] || [r, 'seg']).find(z => has.includes(z) && z !== me && z !== no); if (!k) return null;
  const f = figsOf(c.id)[k]; return f ? { f: (k === 'ds' ? 'DS' : FIG_R[k]) + ' ' + f.n + ' — ' + cn, w: 'f:' + c.id + ':' + k } : null;
}
function pnClubN(n) {
  if (!FIG_IDX || FIG_IDX.n !== S.clubs.length) { FIG_IDX = new Map(); S.clubs.forEach(c => { if (!FIG_IDX.has(c.name)) FIG_IDX.set(c.name, c); }); FIG_IDX.n = S.clubs.length; }
  return FIG_IDX.get(n) || null;
}
const PN_ST = { 'Preparatore atletico': 'prep', Preparatore: 'prep', 'Staff tecnico': 'vice', Staff: 'vice', 'Lo staff': 'vice', 'Analisi video': 'anal', 'Ufficio analisi': 'anal', 'Il preparatore dei portieri': 'port', 'Staff medico': 'med' };
const PN_STL = { vice: ['Vice allenatore', 'Vice allenatrice'], prep: ['Preparatore atletico', 'Preparatrice atletica'], anal: ['Match analyst', 'Match analyst'], port: ['Preparatore dei portieri', 'Preparatrice dei portieri'], med: ['Medico sociale', 'Medico sociale'] };
function pnStaff(c, r) {
  const co = S.coach && S.coach.staff, ex = S.exec && S.exec.staff, st = [S.mode === 'coach' && co, S.mode === 'exec' && ex].find(z => z && c && z.cid === c.id), p = st && st.list.find(z => z.r === r);
  if (p) return { f: PN_STL[r][0] + ' ' + p.n + (c ? ' — ' + c.name : '') };
  if (r === 'med' && c && figRoles(c).includes('med')) return pnFig(c, 'med');
  if (r === 'med' && c) return pnOff(['', 'mas:' + c.id, 'Massaggiatore', 'Massaggiatrice', 0.25], c.name, c.nat);   // nei campi di periferia il medico non c'è
  return pnOff(['', 'st:' + r + ':' + (c ? c.id : ''), PN_STL[r][0], PN_STL[r][1], r === 'med' ? 0.35 : 0.12], c ? c.name : '', c && c.nat);
}
function pnOff(z, org, nat) { const x = pnUff(z[1], z[4], nat); return { f: (x.g === 'f' ? z[3] : z[2]) + ' ' + x.n + (org ? ' — ' + org : ''), w: 'u:' + z[1] + '~' + (x.g === 'f' ? z[3] : z[2]) + (org ? ' — ' + org : '') }; }
// chi scrive da un ufficio: [voce di prima, chiave, lui, lei, quante donne]
const PN_OFF = [
  [/^(Federazione|FIGC)$/, 'fed', 'Segretario federale', 'Segretaria federale', 0.35], [/^Settore Tecnico FIGC$/, 'stf', 'Responsabile dei corsi', 'Responsabile dei corsi', 0.3], [/^Settore Giovanile e Scolastico$/, 'sgs', 'Delegato', 'Delegata', 0.4],
  [/^Lega$/, 'lega', 'Segretario di Lega', 'Segretaria di Lega', 0.35], [/^Giudice sportivo$/, 'giud', 'Giudice sportivo', 'Giudice sportiva', 0.3], [/^Procura federale$/, 'proc', 'Procuratore federale', 'Procuratrice federale', 0.3], [/^Procura della Repubblica$/, 'pdr', 'Pubblico ministero', 'Pubblica ministero', 0.5],
  [/^Comitato regionale LND$/, 'lnd', 'Presidente del comitato', 'Presidente del comitato', 0.2], [/^Co\.Vi\.So\.C\.$/, 'cov', 'Ispettore', 'Ispettrice', 0.4], [/^Commissione di vigilanza$/, 'vig', 'Commissario', 'Commissaria', 0.4],
  [/^Banca$/, 'banca', 'Consulente', 'Consulente', 0.5], [/^(Il tuo c|Il c|C)ommercialista$/, 'comm', 'Commercialista', 'Commercialista', 0.45], [/^Agenzia delle Entrate$/, 'ade', 'Funzionario', 'Funzionaria', 0.5], [/^Guardia di Finanza$/, 'gdf', 'Maresciallo', 'Maresciallo', 0.2],
  [/^Agenzia immobiliare$/, 'imm', 'Agente immobiliare', 'Agente immobiliare', 0.5], [/^Agenzia pubblicitaria$/, 'pub', 'Responsabile', 'Responsabile', 0.5], [/^Casa editrice$/, 'ed', 'Editor', 'Editor', 0.6], [/^Associazione$/, 'ass', 'Volontario', 'Volontaria', 0.6],
  [/^Calcio femminile$/, 'fem', 'Responsabile del femminile', 'Responsabile del femminile', 0.7],
  [/^Scuola$/, 'scu', 'Professor', 'Professoressa', 0.7], [/^Scuola guida$|^Autoscuola /, 'gui', 'Istruttore', 'Istruttrice', 0.3], [/^Università$/, 'uni', 'Professor', 'Professoressa', 0.4], [/^Pediatra$/, 'ped', 'Pediatra', 'Pediatra', 0.6], [/^Ufficio immigrazione$/, 'imi', 'Funzionario', 'Funzionaria', 0.5],
  [/^Comune( di .+)?$/, 'com', 'Segretario comunale', 'Segretaria comunale', 0.5], [/^Commercianti$/, 'neg', 'Presidente dei commercianti', 'Presidente dei commercianti', 0.4], [/^(Curva|I tifosi|Tifosi)$/, 'cur', 'Capo tifoseria', 'Capo tifoseria', 0.1],
  [/^(Soci|Assemblea dei soci)$/, 'soc', 'Socio', 'Socia', 0.3], [/^Store$/, 'sto', 'Responsabile dello store', 'Responsabile dello store', 0.5], [/^Ufficio prestiti$/, 'pre', 'Responsabile dei prestiti', 'Responsabile dei prestiti', 0.2],
  [/^(Osservatori|Rete osservatori)$/, 'oss', 'Osservatore', 'Osservatrice', 0.12], [/^Sala stampa$/, 'ssn', 'Addetto stampa', 'Addetta stampa', 0.5], [/^Il vicino di casa$/, 'vic', 'Il tuo vicino di casa', 'La tua vicina di casa', 0.5], [/^Il tuo capo$/, 'capo', 'Il tuo capo', 'La tua capa', 0.4], [/^Il (tuo )?socio$/, 'sio', 'Il tuo socio', 'La tua socia', 0.3],
  [/^(Al campo|Il dirigente accompagnatore)$/, 'acc', 'Dirigente accompagnatore', 'Dirigente accompagnatrice', 0.25], [/^Nonno$/, 'non', 'Nonno', 'Nonno', 0], [/^Agenzia$/, 'age', 'Il tuo collaboratore', 'La tua collaboratrice', 0.5], [/^Attività$/, 'att', 'Responsabile', 'Responsabile', 0.5],
  [/^(Il Sole 24 Ore|France Football|Tuttosport|Televisione)$/, 'gio', 'Giornalista', 'Giornalista', 0.4]
];
// chi non è una persona, e non deve averla
const PN_VOCI = /^(GPverse|Vita( .+)?|Social|Il tuo istinto|Il tuo corpo|Numero sconosciuto|Partita|Lavoro|Sondaggio( .+)?)$/;
// passa di qui una volta sola: chi ti scrive senza dire chi è
const PN_UNO = [[/^Un procuratore$/, 'Procuratore', 'Procuratrice'], [/^Un osservatore$/, 'Osservatore', 'Osservatrice'], [/^Un imprenditore$/, 'Imprenditore', 'Imprenditrice'], [/^Un'azienda locale$|^Lo sponsor$/, 'Imprenditore', 'Imprenditrice'], [/^Un conoscente$/, 'Un conoscente,', 'Una conoscente,'], [/^Un compagno di scuola$/, 'Un compagno di scuola,', 'Una compagna di scuola,'], [/^Procuratore di (.+)$/, 'Procuratore', 'Procuratrice']];
const PN_NEG = /^(Banca di|Panificio|Macelleria|Ferramenta|Impresa|Studio|Pizzeria|Agriturismo|Bar|Autofficina|Farmacia|Ristorante|Trattoria|Cantina|Caseificio|Officina|Gelateria|Supermercat|Hotel|Albergo|Concessionaria|Birrificio|Vivaio|Mobilificio|Tipografia|Azienda|Cantine|Edil) /;
// di cosa si occupa chi: argomento → il ruolo giusto
const PN_COMP = [
  [/^(Presidente|DS|Direttore sportivo|Segreteria|Società|Direzione)$/, /^Infortunio|ricaduta|visite mediche/i, 'med'],
  [/^(Segreteria|Società)$/, /crisi di risultati|chiede rinforzi|vuole il nostro allenatore|^Offerta (di contratto|per)|^Contratto in scadenza|^Rinnovo|^Il mercato/i, 'ds'],
  [/^(Segreteria|Società)$/, /^Benvenuto|obiettiv|prometti|^Esonera|^Fiducia/i, 'pres'], [/^(Segreteria|Società)$/, /sponsor/i, 'mkt'], [/^(Segreteria|Società)$/, /sale un ragazzo|vivaio/i, 'rsg'], [/^(Segreteria|Società)$/, /^Coppe · settimana|chi parte$|^Playoff/i, 'tm'],
  [/^(Presidente|DS|Direttore sportivo)$/, /squalific|tesserament|iscrizione al campionato/i, 'seg'], [/^Società$/, /^Offerta: /i, 'ds'], [/^(Presidente|Direttore sportivo|DS)$/, /^Bilancio della stagione/i, 'cas']
];
function pnPress(T, naz) {   // la firma sull'articolo
  let L = typeof pressFor === 'function' ? pressFor() : []; if (naz || !L.length) { const n = pnNat(), k = (PRESS_NAT[n] || []).length ? n : 'ITA'; L = [pressGet('N:' + k + ':' + fHashN(T) % Math.min(3, PRESS_NAT[k].length))]; }
  const t = L[fHashN(T + 'x') % L.length]; if (!t) return null; const p = t.st.inv[fHashN(T + 'y') % t.st.inv.length] || t.st.capo; return p ? { f: p.n + ' (' + t.n + ')' } : null;
}
function fHashN(s) { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
function pnCap(c, txt) {   // chi parla per la squadra: il capitano, o il vice se si parla di lui (o se il capitano sei tu)
  const p = S.player, no = n => txt.includes(n) || (vitaWho() === 'player' && p && n === p.cognome); let l = [];
  if (c && !(vitaWho() === 'player' && p.status === 'youth') && typeof clubCaps === 'function' && typeof dbOn === 'function' && dbOn()) l = clubCaps(c.id).db.map(i => i != null && DB.pl[i]).filter(Boolean);
  if (!l.length && S.rosters) { const r = S.rosters[p && p.status === 'youth' ? 'Y' : 'S'] || S.rosters.S; l = ((r && r.list) || []).filter(x => !x.me && x.cognome).slice().sort((a, b) => (b.ovr || 0) - (a.ovr || 0)).slice(0, 3); }
  const i = l.findIndex(x => !no(x.cognome)); if (i >= 0) return { f: (i ? 'Vice capitano ' : 'Capitano ') + l[i].nome + ' ' + l[i].cognome };
  // V.0.147.0: si parla di tutti i graduati: scrive il compagno più esperto fra quelli non nominati
  const o = (c && typeof dbOn === 'function' && dbOn() ? rosterOf(c.id) : []).filter(x => x.cognome && !no(x.cognome)).sort((a, b) => (parseInt(a.nato) || 0) - (parseInt(b.nato) || 0) || (b.ovr || 0) - (a.ovr || 0))[0];
  return o ? { f: 'Per i compagni, ' + o.nome + ' ' + o.cognome } : null;
}
function pnFam(T, B) {   // chi, in famiglia
  const v = VF(), pa = v.partner, G = id => v.fam.gen.find(x => x.id === id), t = T + ' ' + B, say = r => new RegExp('(^|\\n|\\. )(La |Il )?' + r + '[^«.]{0,40}: «', 'i').test(B);
  const mk = x => x && { f: `${affCap(x.r)} (${x.n} ${x.c})`, w: 'v:' + x.id }, ma = G('ma'), pp = G('pa');
  if (ma && say('mamma')) return mk(ma); if (pp && say('papà')) return mk(pp);
  if (pa && !pa.fq && !/dai tuoi|compie \d+ anni/.test(t) && !t.includes(pa.n)) return pnLife(pa.n, pa.g);
  const l = [ma && !/mamma/i.test(T) && ma, pp && !/papà/i.test(T) && pp].filter(Boolean); if (l.length) return mk(/la mamma/i.test(B) && pp && l.includes(pp) ? pp : l[0]);
  const f = v.fam.fr.find(x => vaAge(x.nato) >= 12 && !t.includes(x.n)); if (f) return mk(f); return pa ? pnLife(pa.n, pa.g) : null;
}
function pnLife(n, g) { return { f: pnFull(n, g), w: 'v:' + pnK(n, g) }; }
function pnTheir(n, x) {   // «Elisa» da solo: chi è, fra quelli che conosci
  const v = S.vita; if (!v) return null; const d = (x && x.data) || {}, a = (v.amici || []).concat(v.persi || []);
  const h = d.id && a.find(z => z.id === d.id && z.n === n); if (h) return { f: h.n + ' ' + h.c, w: 'v:' + h.id };
  for (const o of [v.partner, v.cotta]) if (o && o.n === n) return pnLife(n, o.g);
  const fam = v.fam ? v.fam.fr.concat(v.fam.gen) : [], known = d.id && fam.concat(a).some(z => z.id === d.id);   // d.id può essere anche quello di un'attività
  const fr = fam.find(z => z.n === n || z.r === n.toLowerCase()); if (fr && (!known || d.id === fr.id)) return { f: fr.n + ' ' + fr.c, w: 'v:' + fr.id };
  const k = (v.figli || []).find(z => z.n === n); if (k) return vitaAge(k.b) < 6 ? null : { f: n + ' ' + (S.player.cognome || ''), w: 'k:' + n };
  const f = a.find(z => z.n === n); if (f) return { f: f.n + ' ' + f.c, w: 'v:' + f.id };
  const e = (v.ex || []).find(z => z.n === n); if (e || (d.n === n && d.g)) return pnLife(n, e ? e.g : d.g);
  const q = ['f', 'm'].find(z => v.cgn && v.cgn[n + '|' + z]); return q ? pnLife(n, q) : null;   // una storia chiusa in questo momento
}
function pnSign(from, title, body, x) {
  if (typeof from !== 'string' || !S || !S.clubs || !S.player) return null; const T = String(title || ''), B = String(body || ''), m = /^(.*?) — (.+)$/.exec(from); let b = m ? m[1] : from; const org = m ? m[2] : '', d = (x && x.data) || {};
  if (PN_VOCI.test(from)) { if (from !== 'Vita' || !d.n || !d.g) return null; const p = pnTheir(d.n, x); return p ? { f: 'Vita · ' + p.f, w: p.w } : null; }
  // la vita: nome e cognome, e se il testo parla di lei la notizia non può averla scritta lei
  const life = !m && !/ /.test(b) && !/^(Mamma|Papà|Nonno|Famiglia|Amici)$/.test(b) && pnTheir(b, x);
  if (life) return !B.includes('«') && (T + B).includes(b) ? { f: 'Vita · ' + life.f, w: life.w } : life;
  if (!m && (S.vita ? S.vita.figli || [] : []).some(k => k.n === b)) b = 'Famiglia';
  if (/^(Famiglia|Mamma|Papà|Mamma e papà)$/.test(b)) { const v = VF(), G = id => v.fam.gen.find(z => z.id === id), a = G('ma'), p = G('pa'), one = z => ({ f: `${affCap(z.r)} (${z.n} ${z.c})`, w: 'v:' + z.id });
    if (b === 'Mamma' && a) return one(a); if (b === 'Papà' && p) return one(p); if (b === 'Mamma e papà' && a && p) return { f: `Mamma e papà (${a.n} e ${p.n} ${p.c})`, w: 'v:ma' }; return pnFam(T, B); }
  if (/^(Amici|Gli amici|Amici del paese|Il tuo amico)$/.test(b)) { const l = VF().amici.filter(z => !z.lite && !(T + B).includes(z.n)).sort((p, q) => q.st - p.st || q.v - p.v), a = l[fHashN(T) % Math.min(3, l.length || 1)]; return a ? { f: a.n + ' ' + a.c, w: 'v:' + a.id } : null; }
  if (b === 'Il tuo procuratore' || (b === 'Agenzia' && vitaWho() === 'player')) { const a = agentOf(); return a ? { f: 'Procuratore ' + a.n } : pnOff(['', 'aic', 'Delegato', 'Delegata', 0.35], 'Associazione calciatori'); }
  if (/^(Il )?[Mm]ister$/.test(b)) { const z = vitaWho() === 'player' && myMister(); return z ? { f: 'Mister ' + z.name } : null; }
  if (/procura federale/i.test(B) && b === 'Giudice sportivo') b = 'Procura federale';
  const c = (org && pnClubN(org)) || (org ? null : socClub()), cn = c ? ' — ' + c.name : '';
  if (b === 'Il presidente' || b === 'Il capitano') return c ? (b === 'Il capitano' ? pnCap(c, T + B) : pnFig(c, 'pres')) : null;
  if (/^(Spogliatoio|I compagni|Chat di squadra|Voci di spogliatoio)$/.test(b)) { const q = /^Colloquio con (.+)$/.exec(T); return q ? { f: q[1] + cn } : pnCap(c, T + ' ' + B); }
  if (b === 'Proprietà' && c) { const w = /^((?:Gruppo|Famiglia|[A-ZÀ-Ý])[^(:«]{3,40}?)(?: \(|:| rileva| compra| versa)/.exec(B); if (w) return /^(Gruppo|Famiglia)|S\.p\.A|Holding|Fondo|Capital|Group/.test(w[1]) ? pnOff([0, 'own:' + w[1], 'Amministratore', 'Amministratrice', 0.25], w[1]) : { f: w[1] + cn }; }
  if (c && org || c && /^(Segreteria|Società|Ufficio stampa|Settore giovanile|Magazziniere|Direttore sportivo|DS)$/.test(b)) {
    const z = PN_COMP.find(q => q[0].test(b) && q[1].test(T)); if (z) return z[2] === 'med' ? pnStaff(c, 'med') : pnFig(c, z[2]);
    const r = { Presidente: 'pres', Proprietà: 'pres', 'Direttore sportivo': 'ds', DS: 'ds', Trattativa: 'ds', Mercato: 'ds', Segreteria: 'seg', Società: 'dg', Direzione: 'dg', Amministrazione: 'cas', 'Settore giovanile': 'rsg', Magazziniere: 'mag', 'Ufficio stampa': 'stampa' }[b]; if (r) return pnFig(c, r);
  }
  if (b === 'Allenatore prima squadra') { const z = typeof misterOf === 'function' && misterOf('S'); return z ? { f: 'Mister ' + z.name } : null; }
  if (b === 'Federazione' && org === 'Rappresentativa') { const r = typeof rapReg === 'function' && rapReg(); return pnOff([0, 'sel:' + (r || ''), 'Selezionatore', 'Selezionatore', 0], org); }
  if (PN_ST[b]) return pnStaff(c || socClub(), PN_ST[b]);
  const g = /^Ufficio stampa · domanda di (?:il |la |un |una )?(.+)$/.exec(from); if (g) return pnOff(['', 'gio:' + g[1], 'Giornalista', 'Giornalista', 0.4], affCap(g[1]));
  if (/^(Notizie|Calciomercato|Voci di mercato)$/.test(b)) return pnPress(T, 1); if (/^(Rassegna stampa|Stampa|Stampa locale|Giornale locale|La Gazzetta)$/.test(b)) return pnPress(T);
  if (!m && /\.it$|^Radio /.test(b) || (typeof pressFor === 'function' && pressFor().some(t => t.n === b))) { const t = pressFor().find(z => z.n === b); return t ? { f: t.st.inv[fHashN(T + 'y') % t.st.inv.length].n + ' (' + b + ')' } : pnOff([0, 'gio:' + b, 'Giornalista', 'Giornalista', 0.4], b); }
  if (T === 'Le iscrizioni') return pnOff([0, 'scc:' + b, 'Responsabile', 'Responsabile', 0.3], b);
  if (!m && pnClubN(b)) return pnFig(pnClubN(b), 'pres');
  const tv = !m && new RegExp('([A-ZÀ-Ý][\\wÀ-ÿ\'’]+(?: [A-ZÀ-Ý][\\wÀ-ÿ\'’]+){1,2})(?:, che conduce| \\(' + b.replace(/[^\wÀ-ÿ -]/g, '.') + '\\))').exec(B); if (tv) return { f: tv[1] + ' (' + b + ')' };
  const fu = !m && /presidente di /.test(B) && B.includes(b) && !/^Il |^Un /.test(b); if (fu) return pnOff(['', 'fut:' + b, 'Presidente', 'Presidente', 0.15], b);
  const u = PN_UNO.find(z => z[0].test(from)); if (u) { const w = R() < 0.25, q = u[0].exec(from); return { f: (w ? u[2] : u[1]) + ' ' + pnNome(pnNat(), w ? 'f' : 'm') + (q[1] ? ' — assiste ' + q[1] : '') }; }
  if (b === 'Scuola' && vitaWho() === 'player' && S.season - birthYear() <= 10) return pnOff(['', 'sce', 'Maestro', 'Maestra', 0.85], org || b);   // alle elementari
  const o = PN_OFF.find(z => z[0].test(b)); if (o) { const loc = /^(com|cur|soc|sto|oss|acc|pre|ssn)$/.test(o[1]), nm = o[1] === 'non' ? null : org || (/^(Nonno|Il |Agenzia$|Commercialista|Giudice|Procura|Settore|Lega|Curva|I tifosi|Tifosi|Al campo|Assemblea|Osservatori|Rete)/.test(b) ? (loc && c ? c.name : '') : b);
    const r = pnOff([0, o[1] + (loc ? ':' + (org || (c ? c.id : '')) : o[1] === 'gio' ? ':' + b : ''), o[2], o[3], o[4]], nm); return o[1] === 'non' ? { f: r.f.replace(/^Nonno (.+)$/, 'Nonno ($1)'), w: r.w } : r; }
  if (!m && Object.values(FED_FIX).includes(b) || /^Federazione di /.test(b)) { const nat = Object.keys(FED_FIX).find(k => FED_FIX[k] === b); return pnOff([0, 'fed:' + b, 'Segretario federale', 'Segretaria federale', 0.35], from, nat); }
  if (PN_NEG.test(b)) return pnOff([0, 'neg:' + b, 'Titolare', 'Titolare', 0.4], b);
  if (/^(Coppa|Supercoppa|Champions|Europa|Conference|Lega) ?/.test(b)) return pnOff([0, 'cmp', 'Responsabile delle competizioni', 'Responsabile delle competizioni', 0.35], org || b);
  if (c && !m && S.soc && S.soc.cr && Object.values(S.soc.cr).some(l => l.some(z => z.n === b && z.k !== 'fan'))) { const w = pnUff('cr:' + b, 0.3); return { f: w.n + ' (' + b + ')', w: 'u:cr:' + b + '~' + b }; }
  return null;
}
// mamma e papà che non ci sono più non mandano messaggi, e un nonno non ha cent'anni
if (typeof spawnEvent === 'function') { const _se = spawnEvent; spawnEvent = function (ev) {
  if (ev && typeof ev.from === 'string' && S.vita !== undefined) { const f = ev.from; if (/^(Mamma|Papà|Mamma e papà|Nonno)$/.test(f)) { const g = VF().fam.gen; if (f === 'Nonno' ? ageNow() > 28 : f === 'Mamma e papà' ? !g.length : !g.some(z => z.id === (f === 'Mamma' ? 'ma' : 'pa'))) return false; } }
  return _se.apply(this, arguments); }; }

/* ---------- la scheda ---------- */
function pnFind(w) {
  const v = S.vita && V(), k = w.slice(2); if (w[0] === 'k') return v && v.figli.some(f => f.n === k) ? { ty: 'kid', o: v.figli.find(f => f.n === k) } : null;
  if (w[0] === 'v' && v) { const g = VF().fam.gen.concat(v.fam.fr).find(z => z.id === k); if (g) return { ty: 'fam', o: g };
    const a = v.amici.concat(v.persi || []).find(z => z.id === k); if (a) return { ty: 'am', o: a };
    const is = z => z && (pnK(z.n, z.g) === k || (z.am0 && z.am0.id === k)); if (is(v.partner)) return { ty: 'pa', o: v.partner }; if (is(v.cotta)) return { ty: 'co', o: v.cotta };
    const x = (v.ex || []).slice().reverse().find(is); if (x) return { ty: 'ex', o: x }; return null; }
  if (w[0] === 'f') { const [i, r] = k.split(':'), c = club(+i), f = c && S.figs && S.figs[i] && S.figs[i][r]; return f ? { ty: 'fig', o: f, c, r } : null; }
  if (w[0] === 'u') { const [key, lab] = k.split('~'), u = S.uff && S.uff[key]; return u ? { ty: 'uff', o: u, lab } : null; }
  return null;
}
function pnFace(z, s) {
  if (!z || typeof uiFace !== 'function') return ''; const o = z.o;
  return uiFace(z.ty === 'pa' ? pnLoveFace(o, naEta(o, o.since)) : z.ty === 'co' ? pnLoveFace(o, naEta(o, o.at)) : z.ty === 'ex' ? pnLoveFace(o, lgAge(o)) : z.ty === 'kid' ? faceOfPerson({ n: o.n, b: o.b, g: o.g }, 'figlio') : z.ty === 'fam' || z.ty === 'am' ? faceOfPerson(o, o.r)
    : z.ty === 'fig' ? { seed: 'f' + o.n, age: o.eta + S.season - 2026, naz: z.c.nat || 'ITA', wear: 'giacca' } : { seed: 'u' + o.n, age: o.e + S.season - o.s, g: o.g, naz: pnNat(), wear: 'giacca' }, s || 40);
}
function pnNameOf(z) { const o = z.o; return z.ty === 'fig' || z.ty === 'uff' ? o.n : z.ty === 'kid' ? o.n : z.ty === 'am' || z.ty === 'fam' ? o.n + ' ' + o.c : pnFull(o.n, o.g); }
function pnLnk(w, t) { return `<a class="lnk" data-pn="${esc(w)}">${esc(t)}</a>`; }
function pnLove(o, bold) { return pnLnk('v:' + pnK(o.n, o.g), pnFull(o.n, o.g)); }
function pnCard(w) {
  const z = pnFind(w); if (!z) return; const o = z.o, v = S.vita, now = bondNow(), kv = [], kids = n => lgFiglio({ n }).map(f => f.n).join(' e '); let more = '', tp = o.tp;
  if (z.ty === 'am' && v.amici.includes(o)) return affCard(o.id);
  if (z.ty === 'pa' || z.ty === 'co' || z.ty === 'ex') {
    kv.push(['Età', pgEta(z.ty, o) + ' anni']); kv.push(...pgKV(pgOf(z.ty, o)));
    kv.push(['Fra voi', z.ty === 'pa' ? vitaStato(o) : z.ty === 'co' ? rgStato(o) : `${o.dur ? 'insieme ' + lgDur(o.dur) + ', ' : ''}finita ${vtFine(o)}`]);
    const a = o.am0 || pnSame(o.n, o.g); if (a) kv.push(['Vi conoscete', vaHowG(a.how, a.g)]); else if (o.how) kv.push(['Vi conoscete', o.how]);
    if (kids(o.n)) kv.push(['Figli insieme', kids(o.n)]); more = `<span>Rapporto</span><span>${vaBar(o.v)} <span class="mute">${z.ty === 'pa' ? affFase(o) : z.ty === 'co' ? rgFase(o) : lgExW(o.v)}</span></span>`;
  } else if (z.ty === 'fam') { kv.push(['Chi è', o.r], ['Età', vaAge(o.nato) + ' anni'], ...pgKV(pgOf(o.id === 'pa' || o.id === 'ma' ? 'gen' : 'fr', o))); more = `<span>Rapporto</span><span>${vaBar(o.v)} <span class="mute">${affFamW(o.v)}</span></span>`; }
  else if (z.ty === 'kid') { const a = vitaAge(o.b), pa = v.partner, con = o.con && (pa && pa.n === o.con ? pa : lgExBy(o.con)); kv.push(['Chi è', o.g === 'f' ? 'tua figlia' : 'tuo figlio'], ['Età', a < 1 ? 'pochi mesi' : a + (a === 1 ? ' anno' : ' anni')], ...pgKV(pgOf('kid', o))); if (con && con.g) more = `<span>${con.g === 'm' ? 'Padre' : 'Madre'}</span><span>${pnLove(con)}</span>`; more += `<span>Rapporto</span><span>${vaBar(kidV(o))}</span>`; }
  else if (z.ty === 'am') { kv.push(['Età', affAge(o) + ' anni'], ['Vi conoscete', vaHowG(o.how, o.g)], ...pgKV(pgOf('ps', o)), ['Adesso', 'vi siete persi di vista']); }
  else if (z.ty === 'fig') { kv.push(['Ruolo', FIG_R[z.r]], ['Società', z.c.name], [o.g === 'f' ? 'Nata il' : 'Nato il', nsTxt(nsUff(o, o.eta + S.season - 2026, z.c.nat, z.c.city))], ['Età', nsEta(o.dn) + ' anni'], ['In società dal', String(o.since)]); if (o.job) kv.push(['Mestiere', o.job]); if (FIG_CAR[o.car] && ['pres', 'ad', 'ds'].includes(z.r)) kv.push(['Carattere', FIG_CAR[o.car][0] + ': ' + FIG_CAR[o.car][1]]); }
  else kv.push(['Chi è', z.lab || ''], [o.g === 'f' ? 'Nata il' : 'Nato il', nsTxt(nsUff(o, o.e + S.season - o.s, pnNat(), null))], ['Età', nsEta(o.dn) + ' anni'], ['Al suo posto dal', String(o.s)]);
  modal(esc(pnNameOf(z)), `<div class="face-row">${pnFace(z, 74)}<div class="kv" style="flex:1">${kv.map(([a, b]) => `<span>${esc(a)}</span><span>${esc(b)}</span>`).join('')}${more}</div></div>${tp && tp.length ? '<h4>La vostra storia</h4>' + affTpHTML(tp) : ''}${typeof chCon === 'function' ? chCon(z) : ''}`, [['Chiudi']]);
}
// in Posta: volto, nome e scheda di chi scrive
function pnFrom(m) {
  const z = m.pn && pnFind(m.pn); if (!z && m.pn && m.data && m.data.n && m.data.g && m.data.eta && m.pn === 'v:' + pnK(m.data.n, m.data.g)) return `<div class="face-row">${uiFace(pnLoveFace(m.data, m.data.eta), 44)}<div class="mute">${esc(m.from)}</div></div>`;   // l'hai appena conosciuta
  if (!z) return `<div class="mute" style="margin-bottom:12px">${linkify(m.from)}</div>`; const n = pnNameOf(z), i = m.from.indexOf(n);
  return `<div class="face-row">${pnFace(z, 44)}<div class="mute">${i >= 0 ? esc(m.from.slice(0, i)) + pnLnk(m.pn, n) + linkify(m.from.slice(i + n.length)) : esc(m.from)}</div></div>`;
}
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', e => { const a = e.target && e.target.closest && e.target.closest('[data-pn]'); if (a && S) { e.preventDefault(); pnCard(a.dataset.pn); } });
