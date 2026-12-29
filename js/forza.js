/* GPverse · Novanta — il peso dei campionati (V.0.143.0)
   Ogni campionato ha una forza sulla stessa scala, in Italia e all'estero: chi fatica in una categoria di un paese forte può giocare
   in una categoria più alta di un paese più piccolo, e viceversa. La usano le offerte, il mercato delle altre squadre, le panchine,
   le scrivanie, i procuratori, e il valore di gol e presenze. */

/* ---------- la forza ---------- */
// la forza di un livello è a metà fra quella di partenza e quella delle squadre che ci giocano adesso (si ricalcola ogni tre mesi)
let WL = null;
function wlTab() {
  const k = S.season * 100 + Math.floor(S.week / 13);
  if (WL && WL.c === S.clubs && WL.k === k && WL.n === S.clubs.length) return WL.m;
  const m = {}; for (const c of S.clubs) { const id = wlKey(c), z = m[id] || (m[id] = [0, 0]); z[0] += c.str; z[1]++; }
  for (const id in m) { const b = id[0] === '#' ? TIERS[+id.slice(1)].base : WL_B[id]; m[id] = b * 0.5 + m[id][0] / m[id][1] * 0.5; }
  WL = { c: S.clubs, k, n: S.clubs.length, m }; return m;
}
const WL_B = {};
function wlKey(c) { const l = c.nat && FXL[c.lg]; if (!l) return '#' + c.tier; const k = c.nat + l.lv; if (WL_B[k] == null) WL_B[k] = l.base; return k; }
function wlOf(c) { const k = wlKey(c), v = wlTab()[k]; return v == null ? fxBase(c) : v; }
// la categoria italiana che vale altrettanto, con la virgola (1,5 = a metà fra Serie B e Serie C)
function wlTier(b) {
  if (b >= TIERS[0].base) return 0;
  for (let i = 1; i < TIERS.length; i++) if (b >= TIERS[i].base) return i - (b - TIERS[i].base) / (TIERS[i - 1].base - TIERS[i].base);
  return TIERS.length - 1;
}
function wlT(c) { return c.nat ? wlTier(fxBase(c)) : c.tier; }
// un valore che dipende dalla categoria, per un club estero preso nel punto giusto fra due categorie
function wlAt(arr, c) { if (!c.nat) return arr[c.tier]; const t = wlT(c), i = Math.floor(t), f = t - i; return f ? arr[i] * (1 - f) + arr[i + 1] * f : arr[i]; }
function wlNum(b) { return Math.round(clamp(b / 0.82, 1, 100)); }   // per chi legge: 100 è il campionato più forte del mondo
function wlLike(b) {
  if (b >= TIERS[0].base + 2) return 'più forte della Serie A';
  const t = wlTier(b), i = Math.round(t); if (Math.abs(t - i) <= 0.3 || t > 7.7) return 'vale la ' + TIERS[i].name + (i === 4 || i === 5 ? ' italiana' : '');
  return `fra ${TIERS[Math.floor(t)].name} e ${TIERS[Math.ceil(t)].name}`;
}
function wlTxt(c) { const b = wlOf(c); return `${wlNum(b)}/100${c.nat ? ' · ' + wlLike(b) : ''}`; }
// quanto valgono un gol o una presenza: 1 in Serie A
function wlK(b) { return clamp(Math.pow(Math.max(0, b - 20) / 56, 1.5), 0.03, 1.15); }

/* ---------- chi può farsi avanti ---------- */
const WL_LV = [6, 3, 1.2, 0.5, 0.25, 0.15];   // all'estero ci si muove soprattutto per le prime divisioni
function wlPick(l, w) {   // estrazione pesata
  const ws = l.map(w); let t = ws.reduce((a, b) => a + b, 0); if (!(t > 0)) return null;
  t *= R(); for (let i = 0; i < l.length; i++) { t -= ws[i]; if (t < 0) return l[i]; } return l[l.length - 1];
}
const wlLing = n => !n || n === 'ITA' ? 'italiano' : FXN[n] ? FXN[n].lingua : '';
const wlSame = (a, b) => { const y = wlLing(b).split(' e '); return wlLing(a).split(' e ').some(k => k && y.includes(k)); };
// quanto è probabile che la società x cerchi qualcuno che sta nel paese «from» (home = dove abita, mia(n) = paesi suoi)
function wlW(x, from, home, mia) {
  const b = fxBase(x), n = x.nat || 'ITA', own = n === from;
  if (b < 53) {   // i dilettanti non tesserano gente dall'altra parte del mondo
    const km = home ? orKm(x, home) : null; return km != null && km <= 60 ? 2 : km != null && km <= 150 ? 0.4 : own ? 0.03 : mia && mia(n) ? 0.05 : 0;
  }
  if (own) return 3;
  return (x.nat ? WL_LV[Math.min(5, FXL[x.lg] ? FXL[x.lg].lv : 5)] : x.tier <= 1 ? 4 : 2) * (x.nat && FXN[x.nat].nw && !(mia && mia(n)) ? 0.35 : 1) * (mia && mia(n) ? 3 : wlSame(n, from) ? 1.8 : 1);
}
function wlMia(n) { return typeof orMia === 'function' && orMia(n); }
function wlHome() { return S.vita && S.vita.home || S.player; }
function wlLand() { return typeof orLand === 'function' ? orLand() : 'ITA'; }

/* ---------- il calciatore ---------- */
// trovi poco spazio, o giochi male: qui il livello è troppo alto
function wlFatica() {
  const p = S.player, s = S.ss; if (!s) return false; if (p.status === 'free') return true; if (p.status !== 'senior') return false;
  return s.team >= 8 && s.pres / s.team < 0.4 || s.voti.length >= 8 && perf() < 5.95 || dbOn() && pRank() === 'esu';
}
// l'offerta dall'estero, prima squadra (la chiama fxOffers)
function wlOffer(intensity, has) {
  const p = S.player, o = ovr(), age = ageFloat(), c = myClub(), pf = perf(), from = wlLand(), fat = wlFatica(), home = wlHome();
  const cb = c ? wlOf(c) : o, lv = x => FXL[x.lg] ? FXL[x.lg].lv : 5, up = x => lv(x) === 0 && fxBase(x) < 69 ? (fat ? 6.5 : 5) : lv(x) === 1 && fxBase(x) < 62 ? 4 : fat ? 1.5 : 3;
  const chance = 0.018 * intensity * Math.max(fat ? 1.3 : 0, clamp(1 + (pf - 6.4) * 1.5, 0.3, 3)) * (p.rep > 40 ? 1.5 : 1) * (c && c.nat ? 1.6 : 1) * (o < 50 ? 0.4 : 1);
  if (R() >= chance) return;
  // nelle prime divisioni dei paesi più piccoli chi arriva da un calcio più forte viene preso anche se è un gradino sotto
  const l = S.clubs.filter(x => x.nat && x.nat !== from && x.id !== (c && c.id) && x.parent == null && !(typeof orSeconda === 'function' && orSeconda(x)) && x.str >= o - 6 && x.str <= o + up(x) && !has(x.id));
  if (!l.length) return;
  let x = null; for (let i = 0; i < 4 && !x; i++) { const y = wlPick(l, z => wlW(z, from, home, wlMia) * (!fat ? 1 : lv(z) === 0 ? 2 : lv(z) === 1 ? 1.5 : 0.4)); if (!y) return; if (typeof orVieto !== 'function' || !orVieto(y)) x = y; }
  if (!x) return;
  const n = natOf(x), xb = wlOf(x), sal = Math.round(salaryFor(Math.min(x.tier, 8), o) * fxSal(x) * rnd(0.9, 1.3) / 100) * 100, years = age < 24 ? rint(2, 4) : age > 32 ? 1 : rint(1, 3);
  if (typeof pOfferRoute === 'function' && pOfferRoute(x, years, sal)) return;   // sotto contratto: prima si accordano le società
  const why = c && fat && FXL[x.lg].lv <= 1 && p.status === 'senior' ? ` Da voi trovi poco spazio: qui saresti in ${FXL[x.lg].lv ? 'seconda' : 'prima'} divisione, in un campionato che ${xb < cb - 3 ? 'vale meno del tuo' : xb > cb + 3 ? 'vale anche più del tuo' : 'vale più o meno quanto il tuo'}.` : '';
  const ling = typeof orParla === 'function' && orParla(n.lingua);
  addMsg('Direttore sportivo — ' + x.name, 'Offerta dall\'estero: ' + x.name, `${x.name} (${lgName(x)}, ${n.paese}) ti offre un contratto di ${years} ${years > 1 ? 'anni' : 'anno'} a ${eur(sal)} lordi a stagione.${why} ${wlMia(x.nat) ? 'È un paese che è anche il tuo.' : ling ? 'Cambieresti paese, ma la lingua la parli già.' : `Cambieresti paese: nuova lingua (${n.lingua}), nuova città, e all'inizio servirà tempo per ambientarsi.`}`,
    { type: 'offer', state: 'open', offer: { clubId: x.id, kind: 'senior', salary: sal, years, k: rnd(0.95, 1.1) }, exp: S.week + 3 });
}
// chi ti osserva e chi sente il tuo procuratore: società alla tua portata, non una a caso nel mondo
function wlSeen(l, sc) {
  const kn = sc ? l.filter(x => sc[x.id]) : []; if (kn.length && R() < 0.65) return pick(kn);
  const from = wlLand(), h = wlHome(); return wlPick(l, x => wlW(x, from, h, wlMia));
}
function wlSpliceIx(pool) { const from = wlLand(), h = wlHome(), x = wlPick(pool, z => wlW(z, from, h, wlMia) + 0.001); return Math.max(0, pool.indexOf(x)); }

/* ---------- panchine e scrivanie ---------- */
// nelle prime divisioni più piccole il nome fatto in un calcio più forte apre qualche porta in più
function wlDoor(c) { return c.nat && FXL[c.lg] && FXL[c.lg].lv === 0 && fxBase(c) < 69 && c.nat !== (typeof orHome === 'function' ? orHome() : 'ITA') ? 0.86 : 1; }
function wlJob(l) { return wlPick(l, c => WL_LV[Math.min(5, FXL[c.lg] ? FXL[c.lg].lv : 5)]) || pick(l); }

/* ---------- il mercato delle altre squadre ---------- */
// un club estero compra soprattutto in casa; più il campionato è forte, più guarda fuori. Da un paese più forte si scende volentieri in una prima divisione
function wlNo(c, z) {
  const a = c.nat || 'ITA', b = z.nat || 'ITA'; if (a === b) return false; if (!c.nat) return false;   // per i club italiani resta la regola di sempre
  const f = fxBase(c); if (f < 53) return R() > 0.02;
  let ok = f >= 73 ? 0.5 : f >= 65 ? 0.3 : f >= 60 ? 0.15 : 0.06; if (FXL[c.lg] && FXL[c.lg].lv === 0 && fxBase(z) > f - 8) ok += 0.12; if (wlSame(a, b)) ok += 0.08;
  return R() > ok;
}
// i campionati esteri restano del loro livello, come le categorie italiane: senza, crescevano un po' ogni anno
if (typeof dbCalibrate === 'function') { const _dc = dbCalibrate; dbCalibrate = function () {
  const r = _dc.apply(this, arguments), m = {}; S.clubs.forEach(c => { if (c.nat && FXL[c.lg] && lgLive(c) && rosterOf(c.id).length) (m[wlKey(c)] || (m[wlKey(c)] = [])).push(c.id); });
  for (const key in m) { const now = m[key].reduce((a, id) => a + clubStrDB(id), 0) / m[key].length, k = 1 + (WL_B[key] / now - 1) * 0.5; if (Math.abs(k - 1) < 0.004) continue;
    m[key].forEach(id => rosterOf(id).forEach(x => { AK.forEach(a => { x.at[a] = Math.round(clamp(x.at[a] * k, 1, 20) * 4) / 4; }); x.ovr = plOvr(x); })); }
  return r; }; }
// il cliente dell'agenzia all'estero
function wlAgy(pool, cur) { const from = cur ? cur.nat || 'ITA' : 'ITA'; return wlPick(pool, x => wlW(x, from, cur || null, null) + 0.001); }

/* ---------- il valore di gol e presenze ---------- */
// ogni riga dello storico ricorda la forza del campionato di quella stagione
function wlWeek() {
  const m = S.wlS && S.wlS.s === S.season ? S.wlS : (S.wlS = { s: S.season, b: {} }); if (S.week >= END_WEEK) return;
  const add = id => { const c = id != null && club(id); if (c && m.b[id] == null) m.b[id] = Math.round(wlOf(c) * 10) / 10; };
  if (!S.mode || S.mode === 'player') add(S.player.clubId); else if (S.coach && S.coach.job) add(S.coach.job.clubId);
  if (S.coach && S.coach.hist && S.coach.hist.length) wlMark(S.coach.hist.slice(-3));
}
function wlRow(h) { if (h.fz) return h.fz; const c = h.clubId != null && club(h.clubId); return c ? wlOf(c) : null; }
function wlMark(l) { (l || []).forEach(h => { if (h.fz == null && h.clubId != null && club(h.clubId)) h.fz = S.wlS && h.stagione === seasonLabel(S.wlS.s) && S.wlS.b[h.clubId] || Math.round(wlOf(club(h.clubId)) * 10) / 10; }); return l; }
function wlPt(w, h) { const t = h.fz ? wlTier(h.fz) : wlT(S.clubs[h.clubId]), i = Math.floor(t); return w[i] + (i < 8 ? (w[i + 1] - w[i]) * (t - i) : 0); }   // i punti di una stagione secondo il livello di allora
const wlPrima = h => h.squadra && h.squadra.startsWith('Prima') && h.clubId != null;
function wlSum(rows) { const t = { pres: 0, gol: 0, wp: 0, wg: 0, b: 0 }; rows.filter(wlPrima).forEach(h => { const b = wlRow(h); if (!b) return; const k = wlK(b); t.pres += h.pres; t.gol += h.gol; t.wp += h.pres * k; t.wg += h.gol * k; t.b += h.pres * b; }); t.b = t.pres ? t.b / t.pres : 0; return t; }
if (typeof ssRows === 'function') { const _r = ssRows; ssRows = function () { return wlMark(_r.apply(this, arguments)); }; }
if (typeof vitaWeek === 'function') { const _v = vitaWeek; vitaWeek = function () { const r = _v.apply(this, arguments); wlWeek(); return r; }; }

/* ---------- la Scarpa d'Oro: i gol dei campionati europei, pesati come nel regolamento vero (2, 1,5 o 1 punto) ---------- */
const WL_EXTRA = new Set('BRA ARG MEX USA JPN KSA'.split(' '));
function wlScarpa() {
  if (typeof psOn !== 'function' || !psOn() || typeof compPlayers !== 'function') return null;
  const L = S.comps.filter(c => c.kind === 'senior' && (c.nat ? FXL[c.lg] && FXL[c.lg].lv === 0 && !WL_EXTRA.has(c.nat) : c.tier === 0));
  const rk = [...new Set(L.map(c => c.nat || 'ITA'))].map(n => [n, n === 'ITA' ? TIERS[0].base : FXN[n].lg[0].base]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  const out = []; L.forEach(comp => { const i = rk.indexOf(comp.nat || 'ITA'), k = i < 5 ? 2 : i < 22 ? 1.5 : 1;
    compPlayers(comp).filter(z => z[1][2] > 0 && z[0].id != null).sort((a, b) => b[1][2] - a[1][2]).slice(0, 5).forEach(z => out.push({ x: z[0], cid: z[2], gol: z[1][2], pt: z[1][2] * k, comp: comp.lg ? FXL[comp.lg].paese : 'Italia' })); });
  return out.sort((a, b) => b.pt - a.pt || a.gol - b.gol).slice(0, 10);
}
if (typeof seasonAwards === 'function') { const _sa = seasonAwards; seasonAwards = function () {
  const r = _sa.apply(this, arguments), l = wlScarpa(); if (!l || !l.length) return r;
  const p = S.player, me = (!S.mode || S.mode === 'player') && p, lab = seasonLabel(S.season), w = l[0], isMe = z => !!(me && (z.x.me || z.x === p));
  const rec = (S.awards || []).find(a => a.s === S.season), nm = z => z.x.nome + ' ' + z.x.cognome, f = v => String(v).replace('.', ',');
  if (rec) rec.so = [nm(w), club(w.cid).name, isMe(w), isMe(w) ? null : w.x.id, w.gol, w.pt];
  if (isMe(w)) { p.trofei.push(lab + ' — Scarpa d\'Oro'); p.rep = clamp(p.rep + 10, 0, 100); } else (w.x.tro = w.x.tro || []).push(lab + ' · Scarpa d\'Oro');
  addMsg('Notizie', 'Scarpa d\'Oro ' + lab + ': vince ' + nm(w), `I gol non pesano tutti uguale: nei cinque campionati europei più forti valgono 2 punti, negli altri 1,5.\n${l.map((z, i) => `${i + 1}. ${nm(z)}${isMe(z) ? ' (tu)' : ''} (${club(z.cid).name}, ${z.comp}), ${z.gol} gol, ${f(z.pt)} punti`).join('\n')}`);
  return r; }; }

/* ---------- interfaccia ---------- */
const wlKv = (h, c) => c ? h.replace(/<div class="kv" style="margin-top:10px">/, m => `${m}<span>Forza del campionato</span><span>${esc(wlTxt(c))}</span>`) : h;
if (typeof offerBox === 'function') { const _o = offerBox; offerBox = function (m) { return wlKv(_o.apply(this, arguments), m.offer.kind !== 'renew' && m.offer.kind !== 'youth' && club(m.offer.clubId)); }; }
if (typeof jobOfferBox === 'function') { const _o = jobOfferBox; jobOfferBox = function (m) { return wlKv(_o.apply(this, arguments), m.offer.team === 'S' && club(m.offer.clubId)); }; }
if (typeof execOfferBox === 'function') { const _o = execOfferBox; execOfferBox = function (m) { return wlKv(_o.apply(this, arguments), m.type === 'execjob' && club(m.offer.clubId)); }; }
// tutti i livelli del mondo in fila, dal più forte
function wlList() {
  const m = wlTab(), out = TIERS.map((t, i) => ({ k: '#' + i, n: t.name, p: 'Italia', b: m['#' + i] || t.base }));
  FX.forEach(n => { const seen = new Set(); n.lg.forEach(l => { const k = n.nat + l.lv; if (seen.has(k) || !m[k] || S.lg && S.lg[n.nat] === 'off') return; seen.add(k); out.push({ k, n: l.lvName || l.name, p: n.paese, b: m[k] }); }); });
  return out.sort((a, b) => b.b - a.b);
}
function wlHTML() {
  const c = typeof myClubNow === 'function' ? club(myClubNow()) : null, my = c ? wlKey(c) : null, all = wlList(), i = all.findIndex(z => z.k === my), top = all.slice(0, 40);
  const row = (z, n) => `<tr${z.k === my ? ' class="me"' : ''}><td class="n">${n}</td><td>${esc(z.n)}<br><span class="mute" style="font-size:.78rem">${esc(z.p)}</span></td><td class="n"><b>${wlNum(z.b)}</b></td></tr>`;
  return `<div class="card" style="margin-top:14px"><h3>La forza dei campionati</h3><p class="mute" style="font-size:.85rem;margin-top:0">Tutti i campionati sulla stessa scala, da 1 a 100: conta quanto sono forti le squadre che ci giocano oggi. Chi fatica in una categoria può trovare posto più in alto in un paese più piccolo.</p>
    ${c ? `<div class="kv"><span>Il tuo</span><span><b>${esc(lgName(c))}</b> · ${esc(wlTxt(c))} · ${i + 1}° su ${all.length}</span></div>` : ''}
    <details style="margin-top:8px"><summary>La classifica</summary><table class="nosort nostack"><tr><th class="n">#</th><th>Campionato</th><th class="n">Forza</th></tr>${top.map((z, j) => row(z, j + 1)).join('')}${i >= 40 ? all.slice(Math.max(40, i - 2), i + 3).map((z, j) => row(z, Math.max(40, i - 2) + j + 1)).join('') : ''}</table></details></div>`;
}
function wlNumeri() {
  const c = myClub(), live = S.ss && c && S.player.status !== 'retired' && !S.hist.some(x => x.stagione === seasonLabel(S.season)) ? ssRows({ stagione: seasonLabel(S.season), clubId: c.id, squadra: typeof myLabel === 'function' ? myLabel() : '' }) : [];
  const t = wlSum(S.hist.concat(live)); if (!t.pres) return '';
  return `<div class="card"><h3>Quanto valgono i tuoi numeri</h3><div class="kv"><span>Forza media dei tuoi campionati</span><span><b>${wlNum(t.b)}/100</b> · ${esc(wlLike(t.b))}</span>
    <span>Presenze in prima squadra</span><span>${t.pres} · come ${Math.round(t.wp)} in Serie A</span><span>Gol in prima squadra</span><span>${t.gol} · come ${Math.round(t.wg)} in Serie A</span></div>
    <p class="mute" style="font-size:.8rem">Un gol in un campionato forte pesa di più. Conta per la reputazione, per chi ti cerca e, un giorno, per la carriera da allenatore.</p></div>`;
}
if (typeof VIEWS !== 'undefined') {
  { const _m = VIEWS.mondo; VIEWS.mondo = function () { return _m.apply(this, arguments) + wlHTML(); }; }
  { const _c = VIEWS.carriera; VIEWS.carriera = function () { const h = _c.apply(this, arguments); return S.coach || S.exec ? h : h.replace('<div class="card"><h3>Trofei</h3>', m => wlNumeri() + m); }; }
}
if (typeof awardsHTML === 'function') { const _a = awardsHTML; awardsHTML = function () {
  const h = _a.apply(this, arguments), l = (S.awards || []).filter(a => a.so).slice(-6).reverse(); if (!h || !l.length) return h;
  return h.replace(/<\/div>\s*$/, `<h3 style="margin-top:12px">Scarpa d'Oro</h3><table class="nostack">${l.map(a => `<tr><td>${seasonLabel(a.s)}</td><td>${a.so[3] != null ? `<a class="lnk" data-lq="${a.so[3]}">${esc(a.so[0])}</a>` : esc(a.so[0])}${a.so[2] ? ' (tu)' : ''} <span class="mute">${esc(a.so[1])}</span></td><td class="n">${a.so[4]} gol</td></tr>`).join('')}</table></div>`); }; }
