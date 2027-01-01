/* GPverse · Novanta — i legami che restano: ex, figli, casa e soldi dei ragazzi, storie di una notte (V.0.144.0) */
'use strict';
/* - Chi è stato importante non sparisce: v.ex tiene ogni storia finita con il suo rapporto (v), quanto è durata, la vostra storia (tp),
     se era un'amica o un amico. Se avete un figlio insieme resta nella tua vita per sempre.
   - Ogni figlio sa di chi è (f.con = nome dell'altro genitore) e, se vi lasciate, dove vive: f.sta = 'alt' una settimana per uno,
     'ex' con l'altro genitore (e tu contribuisci), 'me' con te. Un partner nuovo i tuoi figli li conosce con calma (pa.kk).
   - lgCasa(): dove vivi davvero (con i tuoi, nel convitto della società, in affitto, con chi ami).
   - Chi è nelle giovanili ha una paghetta, dai 16 anni un rimborso se la società è professionistica, e d'estate può lavorare (v.est).
   - Solo fra adulti: le storie di una notte, le tentazioni e i tradimenti, raccontati con discrezione. Vale per tutte le modalità. */

/* ---------- di chi sono i figli ---------- */
function lgOurs(pa) { return pa ? V().figli.filter(f => f.con ? f.con === pa.n : f.b >= pa.since) : []; }
function lgExBy(n) { return ((S.vita && S.vita.ex) || []).slice().reverse().find(x => x.n === n) || null; }
function lgAtt() { const v = V(); return (v.att && v.att.con) || (v.partner ? v.partner.n : 'Famiglia'); }   // chi aspetta il bambino con te
function lgConTe(f, festa) {   // vive (anche) con te? Nelle feste, da separati, un anno per uno
  const pa = V().partner; if (!f.sta || f.sta === 'me' || vitaAge(f.b) >= 18 || (pa && f.con === pa.n)) return true;
  return festa ? S.season % 2 === 0 : f.sta === 'alt';
}
function lgGen(x) { return x && x.g === 'm' ? 'il padre' : 'la madre'; }
function lgConTxt(f) {
  const pa = V().partner; if (!f.con || (pa && pa.n === f.con)) return ''; const x = lgExBy(f.con);
  return `<br><span class="mute" style="font-size:.78rem">${lgGen(x)} è ${x && x.g ? pnLove(x) : esc(f.con)}${vitaAge(f.b) >= 18 || !f.sta ? '' : f.sta === 'alt' ? ' · una settimana con te, una con ' + (x && x.g === 'm' ? 'lui' : 'lei') : f.sta === 'ex' ? ' · con te nei weekend' : ' · vive con te'}</span>`;
}
function lgKids() { return V().figli.filter(f => vitaAge(f.b) <= 12 && lgConTe(f)); }
function lgKidsTxt(t) {   // «i bambini» quando il bambino è uno solo
  const k = lgKids(); if (k.length !== 1) return t; const n = k[0].n;
  return t.replace(/i bambini parlano/g, n + ' parla').replace(/con i bambini/g, 'con ' + n).replace(/tiene i bambini/g, 'tiene ' + n);
}

/* ---------- gli ex restano ---------- */
function lgSync() {
  const v = S.vita; if (!v || !v.figli) return; const pa = v.partner, now = bondNow(), P = v.paX;
  if (P && (!pa || pa.n !== P.n)) {   // la storia è finita: chi era, com'era, quanto è durata
    let x = (v.ex || []).slice().reverse().find(z => z.n === P.n);
    if (!x && !P.fq) { x = { n: P.n, s: S.season }; v.ex = (v.ex || []).concat([x]); }
    if (x && !x.lg) { if (!x.fine) Object.assign(x, { g: P.g, eta: naEta(P, P.since), job: P.job, fine: now, dur: now - P.since }); Object.assign(x, { lg: 1, conv: P.conv, sp: x.sp || P.sp || P.d1, dur: (x.dur || 0) + (P.d0 || 0), tp: (P.tp || []).slice(-20), v: clamp(Math.round(P.v * 0.5), 12, 45), lc: now }); if (x.why == null && P.tra) x.why = 'tra'; }
    v.paX = null; v.trying = null; if (v.tra) v.tra = null;
  }
  (v.ex || []).forEach(x => { if (!x.lg) { x.lg = 1; if (!x.g) lgFill(x); if (x.v == null) x.v = 35; x.lc = x.lc || x.fine; } });
  if (pa) {
    const i = (v.ex || []).findIndex(z => z.n === pa.n);   // vi siete rimessi insieme: la storia riprende da dove era
    if (i >= 0 && !pa.fq) { const x = v.ex[i]; v.ex = v.ex.filter(z => z !== x); pa.tp = (x.tp || []).concat(pa.tp || []).slice(-24); pa.ric = (x.ric || 0) + 1; pa.d0 = x.dur || 0; if (x.sp) pa.d1 = 1; v.figli.forEach(f => { if (f.con === pa.n) delete f.sta; }); if (v.persi) v.persi = v.persi.filter(z => !(z.ex && z.n === pa.n)); }
    v.paX = { n: pa.n, g: pa.g, eta: pa.eta, job: pa.job, since: pa.since, v: Math.round(pa.v), conv: pa.conv ? 1 : 0, sp: pa.sp ? 1 : 0, fq: pa.fq ? 1 : 0, d0: pa.d0 || 0, d1: pa.d1 || 0, tp: pa.tp };
    if (pa.conv || pa.sp) pa.kk = 1;
  }
}
function lgFill(x) {   // storie chiuse prima che si ricordasse chi era
  const all = VITA_NM.concat(VITA_NM_MORE, VITA_NM_OLD), c = V().cerca; x.g = x.g || (all.includes(x.n) ? 'm' : VITA_NF.concat(VITA_NF_MORE, VITA_NF_OLD).includes(x.n) ? 'f' : c === 'm' ? 'm' : 'f');
  const a0 = Math.max(18, ageNow() - (S.season - (x.s == null ? S.season : x.s))); x.eta = x.eta || a0; x.job = x.job || vitaJob(x.g, x.eta); if (!x.fine) x.fine = Math.min(bondNow(), (x.s == null ? S.season : x.s) * 52 + 30);
}
function lgAge(x) { return naEta(x, x.fine); }
function lgDur(w) { return !w ? '' : w < 9 ? 'qualche settimana' : w < 52 ? Math.round(w / 4.3) + ' mesi' : w < 104 ? 'più di un anno' : Math.floor(w / 52) + ' anni'; }
function lgFiglio(x) { return V().figli.filter(f => f.con === x.n); }
function lgExTxt(a) { const x = lgExBy(a.n); if (!x || (x.g && a.g && x.g !== a.g) || (S.vita.partner && S.vita.partner.n === a.n)) return a.ex ? 'vi siete visti per un po\'' : ''; return 'siete stati insieme' + (x.dur ? ' per ' + lgDur(x.dur) : '') + (x.s != null ? ' (fino ' + vtFine(x) + ')' : ''); }
function lgExW(v) { return v < 20 ? 'non vi parlate' : v < 38 ? 'solo lo stretto necessario' : v < 58 ? 'rapporti civili' : v < 75 ? 'vi volete bene' : 'complici come una volta'; }
function lgAm(x) { return (V().amici || []).find(a => a.n === x.n && a.g === x.g); }   // siete rimasti amici: il rapporto è quello dell'amicizia
const LG_ACT = {
  senti: { n: 'Senti come va', cd: 6, ok: x => !lgAm(x) },
  figli: { n: 'Parlate dei figli', cd: 4, ok: x => lgFiglio(x).some(f => vitaAge(f.b) < 18) },
  scusa: { n: 'Chiedi scusa', cd: 20, ok: x => x.why === 'tra' && !x.sc && x.v < 60 },
  torna: { n: 'Riprovateci', cd: 26, ok: x => !V().partner && !V().cotta && ageNow() >= 18 && lgAge(x) >= 18 && x.v >= 58 && bondNow() - x.fine >= 8 }
};
function lgExDo(k, i) {
  const v = V(), x = (v.ex || [])[i], A = LG_ACT[k], now = bondNow(); if (!x || !A || !A.ok(x)) return '';
  x.cd = x.cd || {}; if (x.cd[k] && now - x.cd[k] < A.cd) return 'Lo hai fatto da poco: aspetta qualche settimana';
  x.cd[k] = now; x.lc = now; if (lgAm(x)) x.v = lgAm(x).v; const lei = x.g === 'm' ? 'lui' : 'lei', up = d => { x.v = clamp(x.v + d, 0, 100); return ` (rapporto ${d > 0 ? '+' : ''}${d})`; };
  if (k === 'senti') return x.v < 18 && R() < 0.5 ? `${x.n} legge e non risponde` : pick([`Dieci minuti al telefono con ${x.n}: più facile di quanto pensassi`, `${x.n} ti racconta le novità, tu le tue. Fa piacere`, `Un messaggio, poi un altro. Con ${x.n} si riesce di nuovo a scherzare`]) + up(rint(4, 7));
  if (k === 'figli') { const f = lgFiglio(x).filter(z => vitaAge(z.b) < 18); f.forEach(z => { z.v = clamp((z.v == null ? 70 : z.v) + 2, 0, 100); }); v.ser = clamp(v.ser + 1, 0, 100); return `Tu e ${x.n} vi organizzate: turni, ${vitaAge(f[0].b) >= 6 ? 'scuola' : 'asilo'}, pediatra. Per ${f.map(z => z.n).join(' e ')} siete ancora una squadra` + up(5); }
  if (k === 'scusa') { x.sc = 1; return R() < 0.6 ? `Ascolta fino in fondo. «Ci ho messo tanto a non pensarci più. Grazie per averlo detto»` + up(14) : `«Adesso?» E chiude. Però ${lei} lo sa` + up(3); }
  if (R() < clamp(0.2 + (x.v - 55) / 70, 0.1, 0.8)) {
    v.partner = { n: x.n, g: x.g, eta: lgAge(x), job: x.job || vitaJob(x.g, lgAge(x)), since: now, v: clamp(x.v, 55, 72), kk: 1, tp: [{ s: S.season, w: S.week, t: 'Vi siete ritrovati', k: 'rit' }] };
    lgSync(); v.ser = clamp(v.ser + 8, 0, 100); return `${x.n} ci pensa un attimo, poi ti prende la mano. Ci riprovate (serenità +8)`;
  }
  v.ser = clamp(v.ser - 4, 0, 100); return `«Siamo stati bene. Ma è passato.» ${x.n} ti abbraccia, e capisci che è vero (serenità -4)` + up(-4);
}
function lgExHTML() {
  const v = V(); lgSync(); pnSync(); const L = (v.ex || []).map((x, i) => [x, i]).slice(-8).reverse().sort((a, b) => lgFiglio(b[0]).length - lgFiglio(a[0]).length); if (!L.length) return '';
  return `<div class="card" style="grid-column:1/-1"><h3>Vita sentimentale: le storie passate</h3><table class="nostack rel"><tr><th>Chi</th><th class="n">Età</th><th>La vostra storia</th><th>Rapporto</th><th></th></tr>${L.map(([x, i]) => {
    const K = lgFiglio(x), am = lgAm(x); if (am) x.v = Math.round(am.v);
    return `<tr><td><div class="face-cell">${typeof uiFace === 'function' ? uiFace(pnLoveFace(x, lgAge(x)), 36) : ''}<div><b>${pnLove(x)}</b><br><span class="mute" style="font-size:.78rem">${K.length ? `${lgGen(x)} di ${esc(K.map(f => f.n).join(' e '))}` : x.sp ? (x.g === 'm' ? 'ex marito' : 'ex moglie') : x.conv ? 'avete convissuto' : x.nt ? 'una notte, e poi un figlio in arrivo' : x.rg ? 'un amore da ragazzi' : 'siete stati insieme'}${am ? ' · siete rimasti amici' : ''}</span></div></div></td><td class="n">${lgAge(x)}<span class="only-m"> anni</span></td><td>${x.dur ? 'Insieme ' + lgDur(x.dur) + ', ' : ''}finita ${vtFine(x)}${x.tp && x.tp.length ? `<details><summary>I ricordi</summary>${affTpHTML(x.tp)}</details>` : ''}</td><td><span style="white-space:nowrap">${vaBar(x.v)}</span><div>${am ? affChip(am) : lgExW(x.v)}</div></td><td>${Object.keys(LG_ACT).filter(k => LG_ACT[k].ok(x)).map(k => `<button data-lgex="${k}:${i}" style="margin:2px">${LG_ACT[k].n}</button>`).join('')}</td></tr>`; }).join('')}</table></div>`;
}
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', async e => {
  const b = e.target && e.target.closest && e.target.closest('[data-lgex]'); if (!b) return; const [k, i] = b.dataset.lgex.split(':');
  if (k === 'torna') { const q = await modal('Riprovarci', `<p>Vuoi chiedere a ${esc(V().ex[+i].n)} di tornare insieme?</p>`, [['Non ora'], ['Sì, ci provo', 'pri']]); if (q.i !== 1) return; }
  const t = lgExDo(k, +i); if (t) toast(t); saveLocal(); render(); });

/* ---------- dove vivi ---------- */
{ const _ah = vaAtHome; vaAtHome = function () {
  const v = VF(), pl = vitaWho() === 'player', far = pl && ageNow() >= 14 && myClub() && vaParKm() > 80;
  if (v.partner && v.partner.conv) return false;
  if (pl && S.player.status === 'youth') return !far;   // finché sei nelle giovanili: con i tuoi, o nel convitto se la società è lontana
  if (far) { if (ageNow() >= 18) v.outH = true; return false; }
  return _ah.apply(this, arguments); }; }
function lgCasa() {
  const v = VF(), p = S.player, c = vitaWho() === 'player' ? myClub() : null, pa = v.partner, own = S.inv && S.inv.casa && !S.inv.casa.aff ? S.inv.casa : null, gen = v.fam.gen.some(g => g.id === 'pa' || g.id === 'ma');
  if (pa && pa.conv && !pa.dist) return { k: 'pa', city: v.home.city, t: `con ${pa.n}${lgKids().length ? ' e ' + lgKids().map(f => f.n).join(' e ') : ''}${own && own.city === v.home.city ? ', in casa vostra' : ''}` };
  if (c && p.status === 'youth' && !vaAtHome()) return TIERS[c.tier].pro ? { k: 'conv', city: c.city, t: `nel convitto della società (${c.name})`, d: `Vitto, alloggio e scuola li paga la società. La tua famiglia è a ${vgHomeTown().city}.` } : { k: 'conv', city: c.city, t: 'da una famiglia che ospita i ragazzi della società', d: `La tua famiglia è a ${vgHomeTown().city}: l'ospitalità la paga la società.` };
  if (vaAtHome()) return { k: 'miei', city: (v.home || {}).city, t: gen ? 'a casa con i tuoi' : 'nella casa di famiglia' };
  const far = vgHere(); return { k: 'solo', city: far.city, t: own && own.city === far.city ? 'in casa tua' : 'in affitto' };
}
function lgCasaHTML() { const h = lgCasa(), e = lgEntrate(); return `<span>Dove vivi</span><span>${esc(h.city || '')}, ${esc(h.t)}${h.d ? `<br><span class="mute" style="font-size:.8rem">${esc(h.d)}</span>` : ''}</span>${e.length ? `<span>Entrate</span><span>${e.map(x => `${esc(x[0])} ${eur(x[1])}`).join(' · ')} <span class="mute">a settimana</span></span>` : ''}`; }
if (typeof invHTML === 'function') { const _ih = invHTML; invHTML = function () {   // «Vivi in affitto» solo se è vero
  const h = _ih.apply(this, arguments); try { const z = lgCasa(); return z.k === 'miei' || z.k === 'conv' ? h.replace(/Vivi in affitto a [^.<]*\./, `Vivi ${esc(z.t)}, a ${esc(z.city || '')}.`) : h; } catch (e) { return h; } }; }

/* ---------- i soldi dei ragazzi ---------- */
function lgPaghetta() {
  const p = S.player, v = VF(), a = ageNow(); if (vitaWho() !== 'player' || a < 14 || a > 20 || p.contract || p.status === 'retired' || !v.fam.gen.length || (v.partner && v.partner.conv) || v.job === 'part' || v.job === 'full') return 0;
  return a < 16 ? 10 : a < 18 ? 20 : 30;
}
function lgRimborso() {   // dai 16 anni, nelle giovanili dei professionisti
  const p = S.player, c = myClub(), a = ageNow(); if (vitaWho() !== 'player' || p.status !== 'youth' || !c || a < 16 || p.contract || !TIERS[c.tier].pro) return 0;
  return ([200, 110, 60][Math.min(2, c.tier)]) * (a >= 18 ? 1 : 0.5);
}
function lgEntrate() {
  const v = V(), L = [], a = lgPaghetta(), b = lgRimborso(); if (a) L.push(['paghetta', a]); if (b) L.push(['rimborso della società', b]);
  if (v.est) L.push(['lavoro estivo', v.est.pay]); return L;
}
const LG_EST = [   // lavori per l'estate: nome, come lo racconti, paga a settimana, fatica, età minima
  ['lavapiatti in pizzeria', 'Piatti, pentole e un caldo da non credere', 170, 0.8, 16], ['al banco di una gelateria', 'Coni, coppette e la fila fino a mezzanotte', 180, 0.5, 16], ['animatore al centro estivo', 'Trenta bambini e una partita di pallone che non finisce mai', 140, 0.4, 16],
  ['commesso in un negozio di sport', 'Scarpini da provare tutto il giorno: almeno sei nel tuo', 190, 0.3, 17], ['cameriere in un ristorante', 'Tre piatti per braccio e la mancia il sabato', 230, 0.8, 18], ['bagnino in piscina', 'Fischietto al collo e un occhio sempre all\'acqua', 250, 0.4, 18], ['raccolta della frutta', 'Sveglia alle cinque, alle due hai finito', 260, 1.2, 18]];
function lgEstOk() {
  const p = S.player, v = V(), a = ageNow(), c = myClub(); return vitaWho() === 'player' && a >= 16 && a <= 21 && S.week >= END_WEEK && S.week <= END_WEEK + 3 && v.estS !== S.season && !v.est && !(p.injury > 3) &&
    (p.status === 'youth' || p.status === 'free' || (p.status === 'senior' && c && c.tier >= 4)) && v.job !== 'part' && v.job !== 'full' && !(p.contract && p.contract.salary > 12000);
}
function lgSoldi() {
  const p = S.player, v = V(), now = bondNow(); if (vitaWho() !== 'player' || p.status === 'retired') return;
  p.money = (p.money || 0) + lgPaghetta() + lgRimborso();
  if (v.est) { const e = v.est; if (now > e.a || p.injury > 3) { v.est = null; addMsg('Lavoro', 'Il lavoro estivo è finito', `${p.injury > 3 ? 'Con l\'infortunio hai dovuto smettere.' : 'Ultimo giorno: si ricomincia a pensare solo al pallone.'} In tutto hai messo da parte ${eur(e.tot)}.`); } else { p.money += e.pay; e.tot += e.pay; p.cond = clamp(p.cond - e.c, 30, 100); } }
}

/* ---------- le situazioni ---------- */
const lgG = g => g === 'f' ? 'a' : 'o';
function lgWho() { const v = V(), g = v.cerca === 'b' ? (R() < 0.5 ? 'f' : 'm') : v.cerca === 'm' ? 'm' : 'f', a = ageNow(), eta = clamp(a + (a < 24 ? rint(0, 4) : rint(-6, 4)), Math.max(18, Math.floor(a / 2) + 7), 80), n = vitaName(g, eta); v.metN = (v.metN || []).concat([n]).slice(-12); return { n, g, eta, job: vitaJob(g, eta) }; }
function lgFreq(d, x) { V().partner = { n: d.n, g: d.g, eta: d.eta, job: d.job, since: bondNow(), v: x || 50, fq: 1, how: 'conosciut' + lgG(d.g) + ' una sera', tp: [{ s: S.season, w: S.week, t: 'Vi siete conosciuti una sera', k: 'con' }] }; lgSync(); }
function lgBreak(why) {   // la storia finisce, con il suo perché
  const v = V(), pa = v.partner; if (!pa) return; if (!v.paX || v.paX.n !== pa.n) lgSync();
  v.ex = (v.ex || []).concat([{ n: pa.n, s: S.season, why }]); v.partner = null; v.trying = null; v.pend = []; v.tra = null; lgSync();
}
function lgSal() { return (typeof famCurSal === 'function' ? famCurSal() : 0) / 52; }
function lgMant() { const n = V().figli.filter(f => f.sta === 'ex' && vitaAge(f.b) < 18).length; return n ? Math.round(clamp(lgSal() * (0.1 + 0.05 * n), 45 * n, 2500 * n)) : 0; }
EVENTS.push(
  { k: 'lg_estate', from: 'Vita', once: 99, when: () => false, def: 2,
    prep: (c, d) => { const L = shuffle(LG_EST.filter(x => ageNow() >= x[4])); return Object.assign(d, { a: L[0], b: L[1], kid: ageNow() < 18 }); },
    t: 'Un lavoro per l\'estate?', b: (c, d) => `La stagione è finita e fino al ritiro ci sono sei settimane libere. ${d.kid ? 'Papà: «Alla tua età io d\'estate lavoravo. Fa bene, e qualche soldo tuo fa comodo.»' : 'I soldi non bastano mai, e chiedere sempre ai tuoi comincia a pesare.'} In paese cercano: ${d.a[0]} (${eur(d.a[2])} a settimana) oppure ${d.b[0]} (${eur(d.b[2])}).`,
    o: [[(c, d) => affCap(d.a[0]), (c, m) => lgEstGo(m.data.a)], [(c, d) => affCap(d.b[0]), (c, m) => lgEstGo(m.data.b)],
        ['Quest\'estate riposo: ne ho bisogno', () => { V().estS = S.season; return vitaFx({ ser: 3, cond: 3, _r: 'Mare, amici e sveglia tardi. Le gambe ringraziano, il portafoglio meno.' }); }]] },
  { k: 'lg_affido', from: (c, d) => d.n, once: 99, when: () => false, def: 0,
    prep: (c, d) => { const v = V(), f = v.figli.filter(z => z.con && !z.sta && vitaAge(z.b) < 18 && !(v.partner && v.partner.n === z.con) && lgExBy(z.con)); if (!f.length) return null; const x = lgExBy(f[0].con), k = f.filter(z => z.con === x.n); return Object.assign(d, { n: x.n, g: x.g, k: k.map(z => z.n) }); },
    t: (c, d) => 'E ' + d.k.join(' e ') + '?', b: (c, d) => `${d.n}: «Fra noi è finita, ma ${d.k.length > 1 ? d.k.join(' e ') + ' restano' : d.k[0] + ' resta'} di tutti e due. Dobbiamo decidere dove ${d.k.length > 1 ? 'vivranno' : 'vivrà'}, e farlo senza litigare.»`,
    o: [['Una settimana per uno', (c, m) => lgStan(m.data, 'alt', 6, { ser: 2, _r: `Due camerette, due spazzolini, un calendario attaccato al frigo. ${m.data.n} apprezza: «Così ${m.data.k.length > 1 ? 'hanno' : 'ha'} tutti e due.»` })],
        [(c, d) => `Con ${d.g === 'm' ? 'lui' : 'lei'}, da me nei weekend`, (c, m) => lgStan(m.data, 'ex', 2, { ser: -5, _r: `Con i tuoi orari è la cosa più sensata. La casa, il lunedì, è troppo silenziosa. Ogni settimana contribuisci alle spese.` })],
        [(c, d) => d.k.length > 1 ? 'Vorrei che stessero con me' : 'Vorrei che stesse con me', (c, m) => R() < 0.35 ? lgStan(m.data, 'me', -14, { ser: 3, _r: `Ne parlate con gli avvocati. Alla fine ${m.data.n} accetta, ma qualcosa fra voi si è rotto.` }) : lgStan(m.data, 'alt', -10, { ser: -4, _r: `${m.data.n} non è d'accordo e il giudice nemmeno: una settimana per uno. Potevate arrivarci parlando.` })]] },
  { k: 'lg_conosce', from: () => V().partner ? V().partner.n : 'Vita', once: 99, when: () => false, def: 1,
    prep: (c, d) => { const v = V(), pa = v.partner, k = v.figli.filter(f => vitaAge(f.b) < 18 && !lgOurs(pa).includes(f)); return pa && k.length ? Object.assign(d, { k: k.map(f => f.n) }) : null; },
    t: (c, d) => 'Conoscere ' + d.k.join(' e '), b: (c, d) => `${V().partner.n}: «Mi parli sempre di ${d.k.join(' e ')}. Quando vuoi, e se lo vuoi tu, mi piacerebbe ${d.k.length > 1 ? 'conoscerli' : 'conoscere tuo figlio'.replace('tuo figlio', d.k[0])}.»`,
    o: [['Un pomeriggio al parco, senza fretta', (c, m) => { const v = V(), pa = v.partner; if (pa) { pa.kk = 1; affTp(pa, 'Conosce ' + m.data.k.join(' e ')); } v.figli.filter(f => m.data.k.includes(f.n)).forEach(f => { f.v = clamp(kidV(f) + (R() < 0.75 ? 2 : -3), 0, 100); }); return vitaFx({ v: 8, ser: 4, _r: `All'inizio silenzio, poi un gelato, poi una gara di corsa. Tornando a casa: «È simpatic${pa ? lgG(pa.g) : 'o'}. Torna?»` }); }],
        ['È presto, aspettiamo ancora', () => vitaFx({ v: -2, _r: '«Va bene. Quando sarà il momento.»' })]] },
  /* ——— solo fra adulti ——— */
  { k: 'lg_notte', from: 'Vita', once: 999, when: () => false, def: 2,
    prep: (c, d) => { if (ageNow() < 18 || V().partner || V().cotta) return null; return Object.assign(d, lgWho(), { p: pick(['Alla festa di compleanno di un amico', 'In un locale del centro', 'Al matrimonio di un cugino', 'A un concerto, sotto il palco', 'Al tavolo accanto, in pizzeria']) }); },
    t: 'Una sera, e basta', b: (c, d) => `${d.p} hai conosciuto ${d.n}, ${d.eta} anni, ${d.job}. Avete riso tutta la sera, gli altri se ne sono andati e nessuno dei due ha voglia di tornare a casa.${vitaWho() === 'player' && c.matchSoon ? ' Fra poco però c\'è la partita.' : ''}`,
    o: [['Andiamo via insieme', (c, m) => { const d = m.data, v = V(), r = R(); (v.flirt = v.flirt || []).push({ n: d.n, g: d.g, s: S.season }); if (v.flirt.length > 12) v.flirt.shift(); const x = { cond: vitaWho() === 'player' && c.matchSoon ? -4 : -1 };
          if (r < 0.28) { lgFreq(d, 50); return vitaFx(Object.assign(x, { ser: 5, _r: `Doveva essere una notte sola. A mezzogiorno siete ancora al bar a fare colazione, e ${d.n} ti chiede quando vi rivedete.` })); }
          if (r < 0.85) return vitaFx(Object.assign(x, { ser: 4, _r: `La mattina dopo un caffè, un sorriso, nessuna promessa. Vi siete voluti bene per una notte: va bene così.` }));
          return vitaFx(Object.assign(x, { ser: -3, _r: `Ti svegli e ${d.n} se n'è già andat${lgG(d.g)}, senza un biglietto. Pensavi di non restarci male, e invece un po' sì.` })); }],
        ['Meglio lasciarsi il numero', (c, m) => { if (R() < 0.5) { lgFreq(m.data, 54); return vitaFx({ ser: 4, _r: `Il giorno dopo un messaggio, la sera un altro. Con ${m.data.n} vi state frequentando.` }); } return vitaFx({ ser: 1, _r: 'Il numero resta in rubrica. Una bella serata, e niente di più.' }); }],
        ['Saluto e torno a casa', () => vitaFx({ cond: 1, _r: 'Un taxi, le luci della città e il letto. Domani sei fresco.'.replace('fresco', S.player.sesso === 'f' ? 'fresca' : 'fresco') })]] },
  { k: 'lg_tenta', from: 'Vita', once: 999, when: () => false, def: 1,
    prep: (c, d) => { const pa = V().partner; if (!pa || pa.fq || ageNow() < 18) return null; return Object.assign(d, lgWho(), { pn: pa.n, dove: vitaWork() ? 'È tardi, sei fuori città per lavoro e l\'albergo ha ancora il bar aperto.' : 'È tardi, e la festa sta finendo.' }); },
    t: 'Nessuno lo saprebbe', b: (c, d) => `${d.dove} ${d.n} ti ascolta come non succedeva da tempo, e a un certo punto ti sfiora la mano. A casa c'è ${d.pn}.`,
    o: [['Resto', (c, m) => { const v = V(), pa = v.partner; if (!pa) return vitaFx({}); v.tra = { n: m.data.n, g: m.data.g, at: bondNow(), p: pa.n }; return vitaFx({ ser: -8, _r: `Nel viaggio di ritorno guardi fuori dal finestrino. ${pa.n} ti ha scritto «buonanotte», e non sai cosa rispondere.` }); }],
        ['Mi alzo e me ne vado', () => vitaFx({ ser: 2, _r: 'In ascensore ti guardi allo specchio e tiri un sospiro. Certe cose non serve raccontarle.' })],
        [(c, d) => `Me ne vado, e a ${d.pn} lo racconto`, () => R() < 0.6 ? vitaFx({ v: 5, ser: 3, _r: 'Silenzio, poi un abbraccio più lungo del solito: «Grazie per avermelo detto.»' }) : vitaFx({ v: -5, ser: -2, _r: '«E perché me lo dici? Dovevo saperlo?» Ci vorrà qualche giorno.' })]] },
  { k: 'lg_colpa', from: 'Vita', once: 999, when: () => false, def: 1,
    prep: (c, d) => { const v = V(); return v.tra && v.partner && v.partner.n === v.tra.p ? Object.assign(d, { pn: v.partner.n }) : null; },
    t: 'Quella notte', b: (c, d) => `Sono passate settimane, ma ogni volta che ${d.pn} ti sorride ci ripensi. Potresti dirlo. Potresti anche non dirlo mai.`,
    o: [['Dico la verità', () => { const v = V(), pa = v.partner; if (!pa) return vitaFx({}); v.tra = null; pa.tr = 1; if (R() < clamp(0.25 + (pa.v - 40) / 90, 0.1, 0.8)) { affTp(pa, 'Un tradimento, e il perdono'); return vitaFx({ v: -24, ser: -6, _r: `Piange, poi non parla per tre giorni. «Resto. Ma mi devi dare tempo.» Niente sarà facile, ma almeno è vero.` }); } const n = pa.n; lgBreak('tra'); return vitaFx({ ser: -16, _r: `${n} ascolta in piedi, con il cappotto ancora addosso. Poi prende le chiavi. È finita.` }); }],
        ['Me lo tengo dentro', () => { const v = V(); if (v.tra) v.tra.z = 1; return vitaFx({ ser: -5, _r: 'Sorridi anche tu. È il silenzio più rumoroso che conosci.' }); }]] },
  { k: 'lg_scop', from: () => V().partner ? V().partner.n : 'Vita', once: 999, when: () => false, def: 0,
    prep: (c, d) => { const v = V(); return v.tra && v.partner ? Object.assign(d, { x: v.tra.n, pn: v.partner.n }) : null; },
    t: 'Ha scoperto tutto', b: (c, d) => `Il tuo telefono è sul tavolo, acceso su un messaggio di ${d.x}. ${d.pn} è sedut${lgG(V().partner.g)} di fronte: «Da quanto tempo pensavi di tenermelo nascosto?»`,
    o: [['Chiedo scusa, senza cercare scuse', () => { const v = V(), pa = v.partner; if (!pa) return vitaFx({}); v.tra = null; if (R() < clamp(0.1 + (pa.v - 45) / 110, 0.05, 0.55)) { affTp(pa, 'Un tradimento, e il perdono'); return vitaFx({ v: -34, ser: -8, _r: 'Dorme da un\'amica per una settimana. Poi torna: «Non so se ce la faccio. Proviamo.»' }); } const n = pa.n; lgBreak('tra'); return vitaFx({ ser: -18, _r: `Non basta. ${n} fa la valigia in silenzio, ed è peggio delle urla.` }); }],
        ['Allora è meglio finirla qui', () => { const n = V().partner ? V().partner.n : ''; lgBreak('tra'); return vitaFx({ ser: -13, _r: `${n} annuisce piano: «Bastava dirlo prima.»` }); }]] },
  { k: 'lg_luilei', from: 'Vita', once: 999, when: () => false, def: 2,
    prep: (c, d) => { const pa = V().partner; return pa && !pa.fq ? Object.assign(d, { pn: pa.n, g: pa.g, cv: !!pa.conv }) : null; },
    t: 'Una voce che non volevi sentire', b: (c, d) => `Un amico ti prende da parte: «Non so come dirtelo. Ho visto ${d.pn} con un'altra persona. E non sembravano amici.» La sera${V().partner && V().partner.conv ? ', a casa' : ', sotto casa sua'}, ${d.pn} abbassa gli occhi prima ancora che tu finisca la domanda.`,
    o: [['Voglio capire, e provare a perdonare', () => { const pa = V().partner; if (pa) { affTp(pa, 'Un tradimento, e il perdono'); pa.v = Math.max(pa.v, 38); } return vitaFx({ v: 4, ser: -9, _r: 'Una notte intera a parlare, come non facevate da un anno. Fa male, ma vi siete detti tutto.' }); }],
        ['È finita', (c, m) => { lgBreak('lei'); return vitaFx({ ser: -13, _r: (m.data.cv ? 'Raccogli le tue cose in due borse.' : 'Torni indietro a piedi, senza sentire il freddo.') + ' Gli amici, quella sera, non fanno domande: aprono la porta.' }); }],
        ['Faccio finta di niente', () => vitaFx({ v: -10, ser: -10, _r: 'Non dici nulla. Ma da quella sera, in casa, si parla solo del tempo.' })]] }
);
function lgEstGo(x) { const v = V(); v.estS = S.season; v.est = { n: x[0], pay: x[2], c: x[3], a: bondNow() + 6, tot: 0 }; return vitaFx({ ser: 1, _r: `${x[1]}. Sei settimane a ${eur(x[2])}: soldi tuoi, guadagnati da te.` }); }
function lgStan(d, sta, dv, o) { const v = V(), x = lgExBy(d.n); v.figli.forEach(f => { if (f.con === d.n && vitaAge(f.b) < 18) f.sta = sta; }); if (x) x.v = clamp(x.v + dv, 0, 100); return vitaFx(o); }

/* ---------- ogni settimana ---------- */
function lgWeek() {
  const v = V(), now = bondNow(), a = ageNow(), pa = v.partner; if (S.lgW === now) return; S.lgW = now;
  lgSync(); lgSoldi();
  (v.ex || []).forEach(x => { x.v = clamp(x.v - (lgFiglio(x).length ? 0.05 : 0.15), lgFiglio(x).length ? 20 : 8, 100); });
  const mt = lgMant(); if (mt) S.player.money = Math.max(0, (S.player.money || 0) - mt);
  v.figli.forEach(f => { if (f.sta === 'ex' && vitaAge(f.b) < 18) f.v = clamp(kidV(f) - 0.12, 15, 100); });
  if (vitaOpen() || (S.player.status === 'retired' && vitaWho() === 'player')) return;
  const ok = (k, w) => !v.cd[k] || now - v.cd[k] >= w, go = (k, p) => R() < p && vitaSpawn(k, {});
  if (lgEstOk() && go('lg_estate', 0.6)) return;
  if (v.figli.some(f => f.con && !f.sta && vitaAge(f.b) < 18 && !(pa && pa.n === f.con) && lgExBy(f.con)) && go('lg_affido', 0.9)) return;
  if (a < 18 || !['f', 'm', 'b'].includes(v.cerca)) return;
  if (pa && !pa.fq && !pa.kk && now - pa.since >= 10 && v.figli.some(f => vitaAge(f.b) < 18 && !lgOurs(pa).includes(f)) && ok('lg_conosce', 12) && go('lg_conosce', 0.3)) return;
  if (v.tra && (!pa || pa.n !== v.tra.p)) v.tra = null;
  if (v.tra) { const w = now - v.tra.at; if (w >= 4 && !v.tra.z && go('lg_colpa', 0.35)) return; if (w >= 6 && v.tra.z && go('lg_scop', 0.022)) return; if (w > 90) v.tra = null; return; }
  if (!pa && !v.cotta && a <= 60 && ok('lg_notte', 16) && go('lg_notte', a <= 35 ? 0.014 : 0.006)) return;
  if (pa && !pa.fq && naEta(pa, pa.since) >= 18 && now - pa.since >= 30) {
    if (a <= 60 && ok('lg_tenta', 90) && go('lg_tenta', 0.0025 * (pa.v < 45 ? 3 : pa.v < 62 ? 1.6 : 1) * (pa.dist ? 1.6 : 1))) return;
    if (ok('lg_luilei', 260) && go('lg_luilei', (pa.v < 40 ? 0.007 : pa.v < 58 ? 0.0015 : 0.0002) * (pa.dist ? 1.8 : 1))) return;
  }
}
{ const _vw = vitaWeek; vitaWeek = function () { const r = _vw.apply(this, arguments); try { lgWeek(); } catch (e) { console.error(e); } return r; }; }
if (typeof vaPartnerAct === 'function') { const _pa = vaPartnerAct; vaPartnerAct = function (k) {   // una serata fuori può finire in tanti modi
  const v = V(), n0 = v.cd && v.cd.esci, r = _pa.apply(this, arguments);
  if (k === 'esci' && ageNow() >= 18 && !v.partner && !v.cotta && v.cd.esci !== n0 && !vitaOpen() && ['f', 'm', 'b'].includes(v.cerca) && R() < 0.2 && vitaSpawn('lg_notte', {})) return 'Una serata fuori, e un incontro (guarda la Posta)'; return r; }; }

/* ---------- le partite già iniziate ---------- */
function lgMigra() {
  const v = V(), pa = v.partner, now = bondNow();
  (v.ex || []).forEach(x => { if (!x.g || !x.fine) lgFill(x); });
  const ex = v.ex || [];
  v.figli.forEach(f => {   // di chi è: chi era con te quando è nato
    if (f.con) return; const s = Math.floor(f.b / 52);
    const x = pa && f.b >= pa.since + (f.ad ? 0 : 26) ? pa : ex.find(z => z.dur && f.b >= z.fine - z.dur && f.b <= z.fine + 38) || ex.find(z => !z.rg && !z.dur && z.s >= s) || (!ex.some(z => !z.rg) && pa ? pa : ex.filter(z => !z.rg).pop());
    if (x) f.con = x.n;
  });
  if (v.att && !v.att.con && pa) v.att.con = pa.n;
  (v.amici || []).concat(v.persi || []).forEach(a => { if (ex.some(x => x.n === a.n && x.g === a.g)) a.ex = 1; });
  lgSync();
}
