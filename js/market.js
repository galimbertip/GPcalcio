/* GPverse — Novanta — calciomercato (V.0.7.0)
   Sessioni reali FIGC/LND, trattative a più passaggi (società e poi giocatore), prestiti e formule,
   osservatori e ricerca, procuratore e richieste di cessione per il calciatore. */
'use strict';

/* ---------- sessioni (comunicati FIGC/LND 2026/27, ripetuti ogni anno) ----------
   Serie A: 29 giugno – 1 settembre; Serie B e C: 1 luglio – 1 settembre; inverno 28 dicembre – 1 febbraio (FIGC, C.U. 24).
   Dilettanti (LND): 1 luglio – 30 settembre e 1 – 16 dicembre.
   Svincolati: si possono tesserare dal 1 luglio al 31 marzo. Liste di svincolo suppletive LND: 1 – 15 dicembre. */
function mkWins(tier, y) {
  const D = (yy, m, d) => new Date(yy, m - 1, d, 12);
  if (tier <= 2) return [
    { k: 'est', n: 'Sessione estiva', a: D(y, tier === 0 ? 6 : 7, tier === 0 ? 29 : 1), b: D(y, 9, 1) },
    { k: 'inv', n: 'Sessione invernale', a: D(y, 12, 28), b: D(y + 1, 2, 1) },
    { k: 'sv', n: 'Svincolati', a: D(y, 7, 1), b: D(y + 1, 3, 31) }];
  return [
    { k: 'est', n: 'Sessione estiva', a: D(y, 7, 1), b: D(y, 9, 30) },
    { k: 'inv', n: 'Sessione invernale', a: D(y, 12, 1), b: D(y, 12, 16) },
    { k: 'sv', n: 'Svincolati', a: D(y, 7, 1), b: D(y + 1, 3, 31) },
    { k: 'lsv', n: 'Liste di svincolo suppletive', a: D(y, 12, 1), b: D(y, 12, 15) }];
}
const MK_SESS_CACHE = {};
function mkSess(q) {   // V.0.170.0: meglio la società che la sola categoria: all'estero valgono le date di quel paese (js/finestre.js)
  const x = q && typeof q === 'object' ? q : null, tier = x ? x.tier : q, W = x && x.nat && typeof fnWins === 'function' ? fnWins(x) : null;
  const key = S.season * 100 + S.week + '_' + (W ? x.nat + (tier > 2 ? 'd' : 'p') : tier);
  if (MK_SESS_CACHE[key]) return MK_SESS_CACHE[key];
  const a = curDate(), b = new Date(a); a.setHours(0); b.setDate(b.getDate() + 6); b.setHours(23);   // V.0.170.0: la settimana conta intera, anche se il mercato apre la domenica
  const L = [S.season - 1, S.season, S.season + 1].flatMap(y => W ? W(y) : mkWins(tier, y));
  const hit = k => L.find(w => w.k === k && w.a <= b && w.b >= a) || null;
  const open = hit('est') || hit('inv');
  const next = L.filter(w => (w.k === 'est' || w.k === 'inv') && w.a > b).sort((p, q) => p.a - q.a)[0];
  const r = { open, next, free: !!hit('sv') || !!open, lsv: hit('lsv'), last: !!open && open.b <= b, lnd: tier > 2 && !(x && x.nat) };
  for (const k in MK_SESS_CACHE) if (!k.startsWith(S.season * 100 + S.week + '_')) delete MK_SESS_CACHE[k];
  return (MK_SESS_CACHE[key] = r);
}
const mkD = d => d.toLocaleDateString('it-IT', { day: 'numeric', month: 'long' });
function mkSessTxt(tier, x, io) {   // x = la società: all'estero si dice il suo campionato; io = il mercato del calciatore, con le date del paese
  const s = mkSess(x || tier), who = x && x.nat ? (tier <= 2 && FXL[x.lg] ? 'club di ' + (FXL[x.lg].lvName || FXL[x.lg].name) : 'dilettanti') : tier <= 2 ? 'club di ' + TIERS[tier].name : 'dilettanti (LND)';
  if (s.open) return `<span class="ok-t">${s.open.n || (s.open.a.getMonth() >= 4 ? 'Sessione estiva' : 'Sessione invernale')} aperta</span> per i ${who}: chiude il ${mkD(s.open.b)}${s.last ? ' (ultima settimana!)' : ''}.`;
  return `<span class="bad-t">Mercato chiuso</span> per i ${who}: riapre il ${s.next ? mkD(s.next.a) : '—'}. ` + (x && x.nat ? (s.free ? 'Gli svincolati si possono ancora tesserare.' : 'Per ora non si possono tesserare nemmeno gli svincolati.') : s.free ? 'Gli svincolati si possono tesserare fino al 31 marzo.' : 'Fino al 1° luglio non si possono tesserare nemmeno gli svincolati.');
}

/* ---------- valore di un cartellino ---------- */
const TIER_VAL = [1, 1, 0.9, 0.12, 0.06, 0.035, 0.02, 0.015, 0.01];   // tra i dilettanti i cartellini valgono poco (premi e rimborsi, non veri trasferimenti)
function playerValue(o, age, tier) {
  const af = age < 21 ? 1.6 : age < 24 ? 1.35 : age < 29 ? 1.15 : age < 32 ? 0.8 : 0.45;
  return Math.max(500, Math.round(1000 * Math.pow(1.16, o - 20) * af * TIER_VAL[tier || 0] / 500) * 500);
}


/* ---------- stato del mercato ---------- */
const mkNow = () => S.season * 60 + S.week;     // settimana assoluta (le trattative non dipendono da altri moduli)
function MK() {
  if (!S.mk) S.mk = { kn: {}, short: [], sc: [], neg: [], nid: 1, sale: {}, blk: {}, seen: { w: 0, n: 0 }, rep: [] };
  return S.mk;
}
// la società gestita dal giocatore come DS o DT (null se non sei dirigente con rosa)
function mkMine() { const e = S.mode === 'exec' && S.exec; return e && e.job && e.cl && e.cl.ds ? e.job.clubId : null; }
const mkNm = x => `${x.nome} ${x.cognome}`;
const mkR = x => ROLES[x.ruolo].name.toLowerCase();

/* ---------- ingaggio, valore e importanza in rosa ---------- */
function plWage(x) {
  if (x.w) return x.w;
  const c = x.cl >= 0 ? club(x.cl) : null, t = c ? c.tier : 8;
  return Math.round(salaryFor(t, x.ovr) * (0.8 + ((x.id * 7919) % 41) / 100) / 100) * 100;
}
function mkValue(x, tier) {
  if (x.cl < 0) return 0;
  const t = tier == null ? club(x.cl).tier : tier, age = plEta(x);
  let v = playerValue(x.ovr, age, t);
  if (age < 24 && x.pa > x.ovr + 4) v *= 1 + Math.min(0.6, (x.pa - x.ovr) / 40);
  const late = S.week >= 18 && S.week <= END_WEEK, ct = x.ct;
  v *= ct <= 1 ? (late ? 0.4 : 0.65) : ct === 2 ? 0.88 : 1;
  return Math.max(500, Math.round(v / 500) * 500);
}
// titolare, rotazione o esubero nella sua squadra
function plRank(x) {
  if (x.cl < 0) return 'sv';
  const same = rosterOf(x.cl).filter(y => y.ruolo === x.ruolo).sort((a, b) => b.ovr - a.ovr), i = same.indexOf(x);
  return i < XI_N[x.ruolo] ? 'tit' : i < XI_N[x.ruolo] * 2 ? 'rot' : 'esu';
}
const RANK_T = { tit: 'titolare', rot: 'rotazione', esu: 'poco utilizzato', sv: 'svincolato' };

/* ---------- conoscenza: cosa sai davvero di un giocatore ---------- */
function mkKn(x) {
  const mine = mkMine(), m = MK();
  if (mine != null && x.cl === mine) return 100;
  let b = 10;
  if (mine != null && x.cl >= 0) { const c = club(x.cl), me = club(mine); b = compOfClub(x.cl) === compOfClub(mine) ? 50 : c.tier === me.tier ? 32 : Math.abs(c.tier - me.tier) === 1 ? 22 : 10; }
  return Math.max(b, m.kn[x.id] || 0);
}
function mkErr(x) {     // incertezza sul livello (in punti di valore): dipende da quanto lo conosci e da quanto sai valutare
  const val = S.exec ? S.exec.attrs.val : 10;
  return (100 - mkKn(x)) / 100 * clamp((24 - val) / 2.2, 2, 9);
}
function mkNoise(x, s) { return ((x.id * 9301 + 49297 * (s || 1)) % 233280) / 233280 * 2 - 1; }
function mkEst(x) { const e = mkErr(x), m = x.ovr + mkNoise(x) * e * 0.7; return [m - e, m + e, m]; }
function mkEstPot(x) { const e = mkErr(x) * 1.3 + 2, m = Math.max(x.ovr, x.pa) + mkNoise(x, 3) * e * 0.7; return [Math.max(mkEst(x)[0], m - e), m + e]; }
function mkAttrTxt(x, k) {
  const kn = mkKn(x), v = x.at[k];
  if (kn >= 60) return v < 9.95 ? v.toFixed(1) : String(Math.round(v));
  if (kn >= 20) { const e = Math.round((60 - kn) / 10) + 1, m = Math.round(v + mkNoise(x, k.charCodeAt(0)) * e * 0.6); return `${clamp(m - e, 1, 20)}–${clamp(m + e, 1, 20)}`; }
  return '?';
}

/* ---------- ricerca ---------- */
function mkSearch(f) {
  const mine = mkMine(), out = [], m = MK(), sh = new Set(m.short);
  for (const id in DB.pl) {
    const x = DB.pl[id];
    if (x.cl === -2 || x.cl === -3 || x.cl === mine) continue;
    if (x.ext && !(m.found || []).includes(x.id)) continue;   // i talenti all'estero li trovano solo i tuoi osservatori
    if (f.only === 'ext' && !x.ext) continue;
    if (f.only === 'sh' && !sh.has(x.id)) continue;
    if (f.only === 'sv' && (x.cl !== -1 || x.ext)) continue;
    if (f.only === 'sc' && !(x.cl >= 0 && x.ct <= 1)) continue;
    if (f.r && x.ruolo !== f.r) continue;
    if (f.pos && !posList(x, 13).includes(f.pos)) continue;   // naturale o adatto in quella posizione
    const age = plEta(x); if (age < f.amin || age > f.amax) continue;
    if (x.cl >= 0) { const t = club(x.cl).tier; if (t < f.tmin || t > f.tmax) continue; }
    else if (f.only !== 'sv' && f.only !== 'sh' && f.tmax < 8 && f.nosv) continue;
    const est = mkEst(x);
    if (est[2] < f.lmin) continue;
    if (f.sty && typeof styleOf === 'function' && (styleOf(x) || {}).k !== f.sty) continue;   // stile di gioco
    const val = x.cl >= 0 ? mkValue(x) : x.ext ? x.ext.fee : 0;
    if (f.pmax && val > f.pmax) continue;
    out.push({ x, est, val, age });
    if (out.length > 4000) break;
  }
  return out.sort((a, b) => b.est[2] - a.est[2]).slice(0, 120);
}

/* ---------- osservatori e visioni ---------- */
function mkScouts() { const t = club(mkMine()).tier; return [4, 4, 3, 2, 2, 1, 1, 1, 1][t]; }
function mkToggleShort(id) { const m = MK(), i = m.short.indexOf(id); if (i >= 0) { m.short.splice(i, 1); return 'Tolto dalla lista degli obiettivi'; } m.short.push(id); return 'Aggiunto alla lista degli obiettivi'; }
function mkVisiona(id) {
  const m = MK(), x = DB.pl[id]; if (!x) return '';
  if (m.seen.w !== mkNow()) m.seen = { w: mkNow(), n: 0 };
  if (m.seen.n >= 3) return 'Questa settimana hai già visto giocare tre giocatori';
  m.seen.n++; m.kn[id] = Math.min(75, Math.max(m.kn[id] || 0, mkKn(x)) + 30);
  return `Sei andato a vederlo giocare: ora ne sai di più (conoscenza ${m.kn[id]}%)`;
}
function mkSendScout(id) {
  const m = MK(), x = DB.pl[id]; if (!x) return '';
  if (m.sc.some(s => s.pid === id)) return 'Un osservatore lo sta già seguendo';
  if (m.sc.length + (m.mis || []).length >= mkScouts()) return `Tutti i tuoi osservatori (${mkScouts()}) sono già impegnati`;
  const far = x.cl >= 0 && Math.abs(club(x.cl).geo - club(mkMine()).geo) > 30;
  m.sc.push({ pid: id, due: mkNow() + (far ? 3 : 2), from: mkNow() });
  return `Osservatore mandato: la relazione arriva tra ${far ? 3 : 2} settimane`;
}
function mkScoutWeek() {
  const m = MK(), now = mkNow(), e = S.exec;
  m.sc = m.sc.filter(s => {
    if (s.due > now) return true;
    const x = DB.pl[s.pid]; if (!x) return false;
    m.kn[x.id] = clamp(Math.max(m.kn[x.id] || 0, 80 + e.attrs.val), 0, 100);
    const ks = AK.filter(k => x.ruolo === 'P' ? true : !['rif', 'pre'].includes(k)).sort((a, b) => x.at[b] - x.at[a]);
    const nm = k => ATTRS.find(a => a[0] === k)[1].toLowerCase();
    const me = club(mkMine()), est = mkEst(x), pot = mkEstPot(x), my = rosterOf(me.id).filter(y => y.ruolo === x.ruolo && y !== x).sort((a, b) => b.ovr - a.ovr);   // senza confrontarlo con sé stesso
    const tit = my[XI_N[x.ruolo] - 1], verdict = !tit || est[2] > tit.ovr + 1.5 ? 'Da prendere: sarebbe titolare da noi.' : est[2] > (my[XI_N[x.ruolo] * 2 - 1] || tit).ovr ? 'Utile come alternativa, alza il livello della rosa.' : pot[1] > me.str + 4 && plEta(x) < 22 ? 'Oggi non basta, ma ha margini: da seguire o prendere in prestito.' : 'Non è all\'altezza della nostra rosa.';
    const rep = `${mkNm(x)}, ${plEta(x)} anni, ${mkR(x)}${x.cl >= 0 ? ' del ' + club(x.cl).name + ' (' + lgName(club(x.cl)) + ', ' + RANK_T[plRank(x)] + ')' : ', svincolato'}.\n` +
      `Livello oggi: ${starTxt5(stars(est[0]))} – ${starTxt5(stars(est[1]))}. Potenziale: ${starTxt5(stars(pot[0]))} – ${starTxt5(stars(Math.min(99, pot[1])))}.\n` +
      `Punti forti: ${ks.slice(0, 3).map(nm).join(', ')}. Punti deboli: ${ks.slice(-2).map(nm).join(', ')}.\n` +
      (typeof posList === 'function' ? `Posizioni: ${(posList(x, 13).length ? posList(x, 13) : [bestPos(x)]).map(k => PG[k].toLowerCase()).join(', ')}. ${x.cl === mkMine() ? 'È già un nostro giocatore.' : (o => o ? 'Da noi in quella posizione oggi gioca ' + mkNm(o) + (o.ovr > x.ovr ? ', che è più forte.' : ', che è meno forte.') : 'Da noi in quella posizione non c\'è un titolare di ruolo.')(rosterOf(me.id).filter(y => y !== x && bestPos(y) === bestPos(x)).sort((a, b) => b.ovr - a.ovr)[0])}\n` : '') +
      (x.cl >= 0 ? `Contratto: ancora ${x.ct} ${x.ct > 1 ? 'stagioni' : 'stagione'}, circa ${eur(plWage(x))} l'anno. Valore stimato: ${eur(mkValue(x))}.${x.cr ? ' Ha una clausola rescissoria di ' + eur(x.cr) + '.' : ''}\n` : `Chiede circa ${eur(Math.round(salaryFor(me.tier, x.ovr) / 100) * 100)} l'anno.\n`) +
      `Giudizio: ${verdict}`;
    m.rep.unshift({ pid: x.id, w: now, t: rep }); if (m.rep.length > 25) m.rep.pop();
    addMsg('Osservatore — ' + me.name, 'Relazione su ' + mkNm(x), rep, { pl: [x.id], plk: 'ds' });
    return false;
  });
}

/* ---------- trattative ---------- */
/* ---------- V.0.25.2: condizioni dei prestiti, le stesse in tutte le modalità ----------
   formula (secco, diritto, obbligo, obbligo condizionato), riscatto, condizione, durata (fino al 30 giugno o biennale),
   controriscatto (la società che cede può riprenderlo dopo il riscatto), quota dello stipendio, contratto già fissato in caso di riscatto */
const LN_F = { pre: 'Prestito secco', dr: 'Prestito con diritto di riscatto', ob: 'Prestito con obbligo di riscatto', obc: 'Prestito con obbligo di riscatto condizionato' };
const LN_LOANS = ['pre', 'dr', 'ob', 'obc'];
const LN_CONDS = [['pres:20', 'almeno 20 presenze'], ['pres:15', 'almeno 15 presenze'], ['salv', 'salvezza della squadra'], ['promo', 'promozione della squadra'], ['gol:10', 'almeno 10 gol']];
function lnCondParse(v) { if (!v) return null; const [k, n] = String(v).split(':'); return n ? { k, n: +n } : { k }; }
function lnCondTxt(c) { return !c ? '' : c.k === 'pres' ? `con almeno ${c.n} presenze` : c.k === 'gol' ? `con almeno ${c.n} gol` : c.k === 'salv' ? 'se la squadra si salva' : 'se la squadra viene promossa'; }
function lnCondGen(role, cid) {
  const c = club(cid), r = R(), it = c && !c.nat;
  if (it && r < 0.35) return c.tier > 0 && R() < 0.3 ? { k: 'promo' } : { k: 'salv' };
  if (role === 'A' && r < 0.55) return { k: 'gol', n: rint(6, 12) };
  return { k: 'pres', n: rint(14, 24) };
}
function lnZone(cid) {
  const c = club(cid); if (!c || typeof compOfClub !== 'function') return '';
  const cp = compOfClub(cid); if (!cp || !cp.table || !cp.table[cid]) return '';
  const t = sortedTable(cp), i = t.findIndex(r => r.id === cid);
  return c.nat ? (i >= t.length - 3 ? 'zone-dn' : i === 0 ? 'zone-up' : '') : tableZone(c.tier, i, t.length);
}
function lnCondMet(c, cid, pres, gol) {
  if (!c) return true;
  if (c.k === 'pres') return (pres || 0) >= c.n;
  if (c.k === 'gol') return (gol || 0) >= c.n;
  const z = lnZone(cid); return c.k === 'salv' ? z !== 'zone-dn' && z !== 'zone-pl' : z === 'zone-up';
}
function lnForm(l) { return l.f || (l.ob ? (l.c ? 'obc' : 'ob') : l.dr ? 'dr' : 'pre'); }
function lnEnd(dur) { return (S.week > END_WEEK ? S.season + 1 : S.season) + ((dur || 1) > 1 ? 1 : 0); }   // ultima stagione: finisce il 30 giugno
function lnDesc(l) {
  const f = lnForm(l), amt = l.risc || (l.dr > 1 ? l.dr : 0), t = [LN_F[f]];
  if (amt) t.push((f === 'dr' ? 'riscatto a ' : 'riscatto obbligatorio a ') + eur(amt));
  if (f === 'obc' && l.c) t.push('obbligo ' + lnCondTxt(l.c));
  if ((l.d || l.dur) > 1) t.push('biennale');
  if (l.u != null) t.push('fino al 30 giugno ' + (l.u + 1));
  if (l.rb) t.push('controriscatto ' + eur(l.rb));
  if (l.ws != null && l.ws !== 100) t.push(l.ws + '% dello stipendio a chi lo prende');
  return t.join(' · ');
}
// condizioni di un prestito offerto (calciatore e modalità senza trattativa)
function lnGen(val, role, to, opt) {
  opt = opt || {}; const r = R(), r5 = v => Math.round(v / 500) * 500;
  const f = opt.f || (r < 0.38 ? 'pre' : r < 0.68 ? 'dr' : r < 0.86 ? 'obc' : 'ob');
  const t = { f, fee: R() < 0.55 ? 0 : r5(val * rnd(0.04, 0.12)), ws: pick([100, 100, 100, 75, 50]), d: f === 'pre' && R() < 0.2 ? 2 : 1 };
  if (f !== 'pre') { t.risc = r5(val * rnd(0.8, 1.1)); if (R() < 0.3) t.rb = r5(t.risc * rnd(1.3, 1.8)); }
  if (f === 'obc') t.c = lnCondGen(role, to);
  return t;
}
const FORM = { def: 'Definitivo', pre: 'Prestito secco', dr: 'Prestito con diritto di riscatto', ob: 'Prestito con obbligo di riscatto', obc: 'Prestito con obbligo di riscatto condizionato', sv: 'Svincolato', pz: 'Parametro zero (precontratto)', ren: 'Rinnovo' };
function mkNeg(id) { return MK().neg.find(n => n.id === id); }
function mkOpenFor(pid) { return MK().neg.find(n => n.pid === pid && !['ok', 'ko'].includes(n.st)); }
function mkWho(n) { const x = DB.pl[n.pid]; return x ? mkNm(x) : 'giocatore'; }
function mkTermsTxt(n) {
  const t = [FORM[n.f]];
  if (n.fee) t.push((n.f === 'def' ? 'cartellino ' : 'costo del prestito ') + eur(n.fee));
  if (n.risc) t.push('riscatto ' + eur(n.risc));
  if (n.so) t.push(n.so + '% sulla futura rivendita');
  if (n.f === 'obc' && n.c) t.push('obbligo ' + lnCondTxt(n.c));
  if (n.dur > 1) t.push('prestito biennale');
  if (n.rb) t.push((n.f === 'def' ? 'recompra ' : 'controriscatto ') + eur(n.rb));
  if (n.rate > 1) t.push('in ' + n.rate + ' rate');
  if (n.cp != null && DB.pl[n.cp]) t.push('più ' + mkNm(DB.pl[n.cp]) + ' come contropartita');
  if (n.ws != null) t.push(n.ws + '% dello stipendio a chi lo prende');
  if (n.gm) t.push('minutaggio garantito');
  return t.join(' · ');
}
function mkContrTxt(c) { return c ? `${eur(c.w)} l'anno per ${c.y} ${c.y > 1 ? 'stagioni' : 'stagione'}${c.pr && PRM_T[c.pr] ? ' · promessa: ' + PRM_T[c.pr][0].toLowerCase() : ''}${c.bf ? ' · bonus alla firma ' + eur(c.bf) : ''}${c.cr ? ' · clausola rescissoria ' + eur(c.cr) : ''}` : ''; }
// ogni passaggio della trattativa è un messaggio in Posta (e la trattativa resta visibile in Trattative)
function mkPost(n, title, body, open) {
  S.msgs.forEach(m => { if (m.type === 'mkneg' && m.neg === n.id && m.state === 'open') m.state = 'closed'; });
  const from = n.kind === 'sell' ? 'Trattativa — ' + club(n.buyer).name : n.st === 'pl' || n.kind === 'ren' || n.f === 'sv' || n.f === 'pz' ? 'Procuratore di ' + mkWho(n) : 'Trattativa — ' + club(n.seller).name;
  n.log.push(`${seasonLabel(S.season)} sett. ${S.week}: ${title}`);
  if (open === null) return;               // le tue mosse restano nel registro della trattativa, non in Posta
  addMsg(from, title, body, { type: 'mkneg', neg: n.id, state: open ? 'open' : 'closed' });
}
function mkBudget() { return S.exec && S.exec.cl && S.exec.cl.budget ? S.exec.cl.budget : { tr: 0, wg: 0 }; }   // senza incarico: niente budget (e niente errori aprendo le vecchie trattative)
// la tua proposta (acquisto, svincolato, precontratto o rinnovo)
function mkStart(pid, kind, t) {
  const m = MK(), x = DB.pl[pid], mine = mkMine(), me = club(mine); if (!x) return 'Giocatore non trovato';
  if (mkOpenFor(pid)) return 'C\'è già una trattativa aperta per lui';
  if (m.blk[pid] && m.blk[pid] >= mkNow()) return 'Con questa società la porta è chiusa fino alla prossima sessione';
  const s = mkSess(me);
  if (kind === 'buy') {
    if (x.ln) return 'È in prestito: se ne riparla a fine prestito';
    if (x.cl === -1) { if (!s.free) return 'Fino al 1° luglio non si possono tesserare svincolati'; t.f = 'sv'; }
    else if (LN_LOANS.includes(t.f) && m.lwAngry && m.lwAngry[x.cl] >= S.season) return 'Dopo il richiamo di gennaio, ' + lwA(club(x.cl).name, 'il') + ' non ti presta giocatori fino alla prossima stagione';   // V.0.26.2
    else if (t.f === 'pz') { if (x.ct > 1 || S.week < 18 || S.week > END_WEEK) return 'Il precontratto si firma solo con chi ha il contratto in scadenza a giugno, da gennaio'; }
    else if (!s.open) t.wait = 1;   // a mercato chiuso l'offerta si prepara e parte all'apertura della finestra
    if (rosterOf(mine).length + m.neg.filter(n => n.kind === 'buy' && n.st === 'pl').length >= 30) return 'Rosa piena (massimo 30 giocatori)';
    const up = (t.fee || 0) / (t.rate || 1);
    if (up > mkBudget().tr) return 'Il budget per i trasferimenti non basta (' + eur(Math.round(mkBudget().tr)) + ')';
  }
  const n = { wait: t.wait || 0, rate: t.rate || 1, cp: t.cp != null ? t.cp : null, id: m.nid++, pid, kind, f: t.f || (kind === 'ren' ? 'ren' : 'def'), fee: t.fee || 0, risc: t.risc || 0, so: t.so || 0,
    buyer: kind === 'sell' ? t.buyer : mine, seller: x.cl, cl: t.cl || null, st: 'club', rnd: 0, prnd: 0, pat: 3, k: rnd(0.9, 1.12), k2: rnd(0.88, 1.0), due: mkNow() + 1, turn: 'them', log: [], ws: kind === 'sell' && t.ws != null ? t.ws : null, la: mkNow(),
    c: t.f === 'obc' ? (t.c || lnCondGen(x.ruolo, mine)) : null, dur: LN_LOANS.includes(t.f) && t.dur > 1 ? 2 : 1, rb: t.f && t.f !== 'def' && t.f !== 'pre' && t.rb ? t.rb : (t.f === 'def' ? t.rb || 0 : 0) };
  if (kind === 'ren' || n.f === 'sv' || n.f === 'pz') { n.st = 'pl'; n.want = mkWant(n); n.turn = 'me'; }
  m.neg.push(n);
  if (kind === 'ren' && typeof dsUmRenewed === 'function') dsUmRenewed(x);
  if (n.st === 'pl') { mkPost(n, (kind === 'ren' ? 'Rinnovo di ' : 'Contatti con ') + mkNm(x), mkWantTxt(n), true); return ''; }
  mkPost(n, 'Offerta inviata per ' + mkNm(x), `Hai offerto a ${club(x.cl).name}: ${mkTermsTxt(n)}. La risposta arriva la settimana prossima.`, null);
  return '';
}
// cosa chiede il giocatore (tramite il procuratore)
function mkWant(n) {
  const x = DB.pl[n.pid], b = club(n.buyer), age = plEta(x), lvT = TIERS.findIndex(t => x.ovr >= t.base - 3), cur = x.cl >= 0 ? club(x.cl).tier : (lvT < 0 ? 8 : lvT);   // svincolato: conta il suo livello, non la Terza Categoria
  let f = 1;
  const down = b.tier - cur; if (n.kind !== 'ren' && down > 0) f *= 1 + down * 0.15;
  const my = rosterOf(b.id).filter(y => y.ruolo === x.ruolo && y !== x).sort((a, c) => c.ovr - a.ovr), tit = my[XI_N[x.ruolo] - 1];
  if (tit && x.ovr < tit.ovr - 3) f *= 1.1;                                    // verrebbe a fare panchina: vuole di più
  if (LN_LOANS.includes(n.f)) f = Math.min(f, 1.05);
  let w = Math.max(salaryFor(b.tier, x.ovr) * f, x.cl >= 0 ? plWage(x) * (n.kind === 'ren' ? 1.05 : 1.08) : 0);
  if (n.kind === 'ren' && plRank(x) === 'esu') w = Math.min(w, plWage(x));
  const um = n.kind === 'ren' && typeof dbUm === 'function' ? dbUm(x) : null;   // V.0.25.8: l'umore pesa sul rinnovo
  if (um != null) w *= um < 45 ? 1.15 : um > 75 ? 0.95 : 1;
  const y = LN_LOANS.includes(n.f) ? (n.dur > 1 ? 2 : 1) : age < 23 ? 4 : age < 27 ? 3 : age < 31 ? 2 : 1;
  const refuse = (um != null && um < 28 && plEta(x) < 33) || (n.kind === 'buy' && n.f !== 'sv' && down >= 2 && age < 29 && n.k > 1.0 && !LN_LOANS.includes(n.f)) || (n.f === 'sv' && !x.ext && down >= 3 && age < 31);   // uno svincolato forte non scende di tre categorie
  return { w: Math.round(w / 100) * 100, y, refuse, comm: b.tier <= 2 && n.kind !== 'ren' ? Math.round(w * 0.06 / 100) * 100 : 0 };
}
function mkWantTxt(n) {
  const x = DB.pl[n.pid], w = n.want;
  if (w.refuse) return n.kind === 'ren' ? `${mkNm(x)} è scontento: gioca poco e non vuole rinnovare. Il procuratore fa sapere che a fine contratto se ne andrà.` : `${mkNm(x)} non vuole scendere di categoria: il procuratore fa sapere che non è interessato.`;
  return `Il procuratore di ${mkNm(x)} chiede ${eur(w.w)} l'anno per ${w.y} ${w.y > 1 ? 'stagioni' : 'stagione'}` + (w.comm ? `, più una commissione di ${eur(w.comm)} per lui` : '') + '. Fai la tua proposta di contratto.' +
    (n.kind === 'ren' ? ' La durata vale dalla prossima stagione.' : '');
}
// risposte della controparte (la settimana dopo)
function mkTick() {
  const m = MK(), now = mkNow(), mine = mkMine();
  for (const n of m.neg) {
    if (['ok', 'ko'].includes(n.st)) continue;
    const x = DB.pl[n.pid];
    if (!x || (n.kind !== 'ren' && n.f !== 'pz' && n.kind !== 'sell' && x.cl !== n.seller) || (n.kind === 'sell' && x.cl !== mine)) { n.st = 'ko'; mkPost(n, 'Trattativa saltata: ' + mkWho(n), 'Il giocatore non è più disponibile.', false); continue; }
    // offerte preparate a mercato chiuso: partono quando si apre la finestra
    if (n.wait) { if (!mkSess(club(n.buyer)).open) continue; n.wait = 0; n.due = now; n.la = now; mkPost(n, 'Offerta partita: ' + mkWho(n), 'Si è aperto il mercato: l\'offerta preparata è stata inviata. Risposta la prossima settimana.', false); continue; }
    // a mercato chiuso le operazioni non depositate saltano
    const tierW = n.kind === 'sell' && !(n.buyer != null && mkSess(club(n.buyer)).open) ? club(mine) : club(n.buyer);   // conta la finestra di chi compra
    if (n.kind !== 'ren' && n.f !== 'sv' && n.f !== 'pz' && !mkSess(tierW).open && mkNow() - (n.la || 0) > 1) { n.st = 'ko';   // (una settimana di tolleranza per le risposte all'ultimo giorno)
      mkPost(n, 'Mercato chiuso: ' + mkWho(n), 'La sessione è finita prima che l\'operazione fosse depositata in Lega. Trattativa chiusa.', false); continue; }
    if (n.turn === 'me') { if (now - n.due > 3) { n.st = 'ko'; mkPost(n, 'Trattativa scaduta: ' + mkWho(n), 'Nessuna risposta da parte tua per tre settimane: l\'altra parte ha chiuso.', false); } continue; }
    if (n.due > now) continue;
    if (n.kind === 'sell') mkSellResp(n, x); else if (n.st === 'club') mkClubResp(n, x); else mkPlResp(n, x);
  }
  m.neg = m.neg.filter(n => !['ok', 'ko'].includes(n.st) || now - (n.end || now) < 30);
}
// la società che vende valuta la tua offerta
function mkClubResp(n, x) {
  const s = club(n.seller), me = club(n.buyer), rk = plRank(x), tf = (1 + (S.exec.attrs.tra - 10) * 0.012) * (typeof ambMul === 'function' ? ambMul() : 1);
  // quanto chiedono: il valore, un po' di più per un titolare o il migliore, pesato sulle categorie di chi vende e di chi compra
  const base = mkValue(x);
  let V = base * (rk === 'tit' ? 1.15 : rk === 'rot' ? 1 : 0.8) * clamp(n.k, 0.92, 1.08);
  if (rk === 'tit' && rosterOf(s.id).filter(y => y.ruolo === x.ruolo).sort((a, b) => b.ovr - a.ovr)[0] === x) V *= 1.15;   // il migliore della rosa
  if (!s.nat && !me.nat) V *= me.tier < s.tier ? 1.1 : me.tier > s.tier ? 0.9 : 1;   // a un club più grande chiedono un po' di più, a uno più piccolo un po' meno
  const gem = plEta(x) <= 21 && x.pa >= s.str + 6 && !s.nat;   // il gioiello del vivaio: lo vendono caro, a volte non lo vendono
  if (gem) V *= 1.4;
  V = Math.min(V, base * (gem ? 2 : 1.5)) * (typeof crMul === 'function' ? crMul(n.seller, n.buyer) : 1);   // V.0.89.0: rivali e amici   // mai più di una volta e mezza il valore (due volte per un gioiello)
  if (gem && x.pa >= s.str + 12 && n.rnd === 0 && mkNoise(x, 7) > 0) { n.rnd++; n.st = 'ko'; n.end = mkNow(); return mkPost(n, 'Incedibile: ' + mkNm(x), `${s.name}: "${x.cognome} è il gioiello del nostro vivaio, non è in vendita. Ripassate tra qualche anno."`, false); }
  n.rnd++;
  const cpX = n.cp != null && DB.pl[n.cp] && DB.pl[n.cp].cl === n.buyer ? DB.pl[n.cp] : null, cpV = cpX ? mkValue(cpX) * (cpX.ovr >= s.str - 2 ? 0.9 : 0.6) : 0, clV = typeof trClVal === 'function' ? trClVal(n, x, V) : 0;   // gli serve davvero? (e le clausole, V.0.89.0)
  const val = ((n.f === 'def' ? n.fee + n.so / 100 * V * 0.5 : n.f === 'pre' ? n.fee + V * 0.25 * (n.dur > 1 ? 1.6 : 1) : n.f === 'dr' ? n.fee + n.risc * 0.6 : n.f === 'obc' ? n.fee + n.risc * 0.8 : n.fee + n.risc * 0.95) * (1 - 0.04 * ((n.rate || 1) - 1)) * (n.rb && n.f !== 'def' ? 1.08 : 1) + cpV + clV) * tf;
  const loanNo = (n.f === 'pre' || n.f === 'dr' || (n.f === 'obc' && n.dur > 1)) && rk === 'tit';
  if (n.f === 'def' && x.cr && n.fee >= x.cr) return mkClubOk(n, x, `${s.name} non può opporsi: hai pagato la clausola rescissoria.`);
  if (!loanNo && val >= V) return mkClubOk(n, x, `${s.name} accetta: ${mkTermsTxt(n)}.`);
  if (loanNo) { n.st = 'ko'; n.end = mkNow(); return mkPost(n, 'Niente prestito per ' + mkNm(x), `${s.name}: "È un nostro titolare, in prestito non lo diamo. Se lo volete, fate un'offerta per il cartellino."`, false); }
  if (val >= V * 0.55 && n.rnd < 4 && n.pat > 0) {
    const need = V * 1.04 / tf - cpV - clV;
    n.ask = n.f === 'def' ? { fee: Math.round(Math.max(need - n.so / 100 * V * 0.5, n.fee * 1.05) / 500) * 500 } :
      n.f === 'pre' ? { fee: Math.round(Math.max(need - V * 0.25, 500) / 500) * 500 } :
      n.f === 'dr' ? { fee: n.fee, risc: Math.round(Math.max((need - n.fee) / 0.6, n.risc) / 500) * 500 } : n.f === 'obc' ? { fee: n.fee, risc: Math.round(Math.max((need - n.fee) / 0.8, n.risc) / 500) * 500 } : { fee: n.fee, risc: Math.round(Math.max((need - n.fee) / 0.95, n.risc) / 500) * 500 };
    n.turn = 'me'; n.due = mkNow();
    return mkPost(n, 'Controproposta per ' + mkNm(x), `${s.name} giudica bassa l'offerta (${mkTermsTxt(n)}). Chiedono: ${mkTermsTxt(Object.assign({}, n, n.ask))}.`, true);
  }
  n.pat -= val < V * 0.45 ? 2 : 1;
  if (n.pat <= 0 || n.rnd >= 4) { n.st = 'ko'; n.end = mkNow(); MK().blk[x.id] = mkNow() + 10;
    return mkPost(n, 'Trattativa chiusa: ' + mkNm(x), `${s.name} chiude: "Offerte così non ci interessano. Per questo giocatore non chiamateci per un po'."`, false); }
  n.turn = 'me'; n.ask = null; n.due = mkNow();
  mkPost(n, 'Offerta respinta per ' + mkNm(x), `${s.name} respinge l'offerta (${mkTermsTxt(n)}) senza fare richieste${val < V * 0.45 ? ': l\'hanno presa quasi come un\'offesa' : ''}. Puoi rilanciare o lasciar perdere.`, true);
}
function mkClubOk(n, x, txt) {
  n.st = 'pl'; n.want = mkWant(n); n.turn = 'me'; n.due = mkNow();
  if (n.want.refuse) { n.st = 'ko'; n.end = mkNow(); return mkPost(n, 'Il giocatore dice no: ' + mkNm(x), txt + '\n' + mkWantTxt(n), false); }
  mkPost(n, 'Accordo con la società per ' + mkNm(x), txt + '\nOra serve l\'accordo con il giocatore. ' + mkWantTxt(n), true);
}
// il giocatore (procuratore) valuta il contratto
function mkPlResp(n, x) {
  const w = n.want, c = n.offer, tf = (1 + (S.exec.attrs.tra - 10) * 0.012) * (typeof ambMul === 'function' ? ambMul() : 1) + (S.exec.attrs.ret - 10) * 0.005;
  let eff = (c.w + (c.bf || 0) / c.y) * tf;
  eff *= Math.pow(0.95, Math.max(0, Math.abs(c.y - w.y) - 1));
  if (c.cr && c.cr < Math.max(mkValue(x) * 1.5, 20000)) eff *= 1.04;
  if (c.cr && c.cr > mkValue(x) * 4) eff *= 0.97;
  if (c.pr && PRM_T[c.pr]) eff *= PRM_T[c.pr][2];   // V.0.25.9: la promessa sul ruolo convince
  if (typeof trCcVal === 'function') eff += trCcVal(c, x, n.buyer) * tf;   // V.0.89.0: bonus, aumenti, clausole
  if (n.want.rq && !(c.cc && c.cc[n.want.rq])) eff *= 0.94;   // quello che chiedeva il procuratore
  n.prnd++;
  if (eff >= w.w * n.k2) return mkDone(n, x);
  if (n.prnd < 3 && eff >= w.w * 0.7) {
    w.w = Math.round(Math.max(w.w * 0.97, (w.w * 2 + eff) / 3) / 100) * 100; n.turn = 'me'; n.due = mkNow();
    return mkPost(n, 'Il procuratore rilancia: ' + mkNm(x), `La tua proposta (${mkContrTxt(c)}) non basta. Ora chiede ${eur(w.w)} l'anno per ${w.y} ${w.y > 1 ? 'stagioni' : 'stagione'}.`, true);
  }
  n.st = 'ko'; n.end = mkNow();
  mkPost(n, 'Niente accordo con ' + mkNm(x), `${mkNm(x)} rifiuta: ${eff < w.w * 0.7 ? 'la proposta era troppo lontana dalle sue richieste' : 'dopo tre proposte le parti restano distanti'}.`, false);
}
function mkDone(n, x) {
  const e = S.exec, me = club(n.buyer), b = mkBudget(), c = n.offer, from = x.cl;
  const rt = n.rate || 1, first = Math.round(n.fee / rt), extFee = n.f === 'sv' && x.ext ? x.ext.fee : 0, cost = first + (c.bf || 0) + (n.want.comm || 0) + extFee;   // dall'estero: il cartellino al club straniero
  if (n.kind !== 'ren' && cost > b.tr) { n.st = 'ko'; n.end = mkNow(); return mkPost(n, 'Operazione bloccata: ' + mkNm(x), `L'amministrazione blocca tutto: servono ${eur(cost)} e nel budget ne restano ${eur(Math.round(b.tr))}.`, false); }
  b.tr -= cost; n.st = 'ok'; n.end = mkNow();
  if (n.kind === 'buy') (e.prQ = e.prQ || []).push(x.id);   // V.0.27.1: la presentazione
  if (rt > 1) { const mm = MK(); mm.inst = mm.inst || []; for (let i = 1; i < rt; i++) mm.inst[i - 1] = (mm.inst[i - 1] || 0) + Math.round((n.fee - first) / (rt - 1)); }
  if (n.cp != null && DB.pl[n.cp] && DB.pl[n.cp].cl === n.buyer && n.kind === 'buy') { const y = DB.pl[n.cp]; dbMove(y, n.seller, 'contropartita'); y.ct = Math.max(y.ct || 1, 2); n.cpDone = mkNm(y); }
  e.attrs.tra = clamp(e.attrs.tra + 0.08, 1, 20);
  if (n.kind === 'ren') {
    x.ct = (S.week > END_WEEK ? 0 : 1) + c.y; x.w = c.w; if (c.cr) x.cr = c.cr;
    delete MK().sale[x.id];
    return mkPost(n, 'Rinnovo firmato: ' + mkNm(x), `${mkNm(x)} rinnova: ${mkContrTxt(c)} (dalla prossima stagione).`, false);
  }
  if (n.f === 'pz') {
    x.pre = { c: n.buyer, w: c.w, y: c.y, cr: c.cr || 0 };
    if (c.pr && PRM_T[c.pr]) { x.prm = { k: c.pr, s: S.season, w: S.season * 60 + S.week }; }   // V.0.25.9: la promessa fatta all'acquisto
  return mkPost(n, 'Precontratto firmato: ' + mkNm(x), `${mkNm(x)} ha firmato con ${me.name}: arriverà a parametro zero a fine stagione, quando scade il contratto con ${club(from).name}. ${mkContrTxt(c)}.`, false);
  }
  const loan = LN_LOANS.includes(n.f), ct = x.ct;
  const extN = x.ext ? x.ext.n + ' (' + x.ext.paese + ')' : null; delete x.ext;
  dbMove(x, n.buyer, loan ? 'prestito' : extN ? 'acquisto dall\'estero: ' + extN : n.f === 'sv' ? 'firma' : 'acquisto', extN ? extFee : n.fee || 0);
  if (loan) { x.ct = ct; x.ln = { o: from, u: lnEnd(n.dur), dr: n.risc || 0, ob: n.f === 'ob' || n.f === 'obc' ? 1 : 0, w0: x.w || 0 }; if (n.f === 'obc' && n.c) x.ln.c = n.c; if (n.dur > 1) x.ln.d = 2; if (n.rb && n.f !== 'pre') x.ln.rb = n.rb; }
  else { x.ct = c.y; if (c.cr) x.cr = c.cr; else delete x.cr; if (n.so && from >= 0) x.so = [from, n.so]; }
  x.w = c.w; MK().kn[x.id] = 100; MK().short = MK().short.filter(i => i !== x.id);
  if (c.pr && PRM_T[c.pr]) x.prm = { k: c.pr, s: S.season, w: S.season * 60 + S.week };   // V.0.25.9: la promessa fatta all'acquisto
  mkPost(n, (loan ? 'In prestito: ' : 'Colpo di mercato: ') + mkNm(x),
    `${mkNm(x)} (${mkR(x)}, ${plEta(x)} anni) è un nuovo giocatore di ${me.name}` + (from >= 0 ? ` dal ${club(from).name}` : ' (era svincolato)') + `.\nFormula: ${mkTermsTxt(n)}.\nContratto: ${mkContrTxt(c)}.` +
    (n.want.comm ? `\nCommissione al procuratore: ${eur(n.want.comm)}.` : '') + (loan ? `\nIl prestito dura fino al 30 giugno ${x.ln.u + 1}${n.f === 'ob' ? ': poi il riscatto è obbligatorio' : n.f === 'obc' ? ': poi il riscatto è obbligatorio ' + lnCondTxt(n.c) : n.f === 'dr' ? ': poi potrai decidere se riscattarlo' : ''}.` : ''), false);
  updateClubStrength();
}
// le tue mosse
function mkAct(id, act, data) {
  const n = mkNeg(id); if (!n || n.turn !== 'me' || ['ok', 'ko'].includes(n.st)) return 'Trattativa non più attiva';
  n.la = mkNow();
  const x = DB.pl[n.pid];
  if (act === 'drop') { n.st = 'ko'; n.end = mkNow(); mkPost(n, 'Hai lasciato perdere: ' + mkNm(x), 'Trattativa chiusa da te.', null); return 'Trattativa chiusa'; }
  if (n.kind === 'sell') {
    if (act === 'acc') return mkSellAccept(n, x);
    if (act === 'rel') { n.ask = { fee: Math.max(0, Math.round(data.fee / 500) * 500) }; n.turn = 'them'; n.due = mkNow() + 1; mkPost(n, 'Hai chiesto ' + eur(n.ask.fee) + ' per ' + mkNm(x), 'Risposta la settimana prossima.', null); return 'Controproposta inviata'; }
  }
  if (n.st === 'club') {
    if (act === 'acc' && n.ask) { Object.assign(n, n.ask); if (n.fee > mkBudget().tr) return 'Il budget non basta'; mkClubOk(n, x, `Hai accettato la richiesta di ${club(n.seller).name}: ${mkTermsTxt(n)}.`); return 'Accordo con la società'; }
    if (act === 'rel') {
      if (data.fee > mkBudget().tr) return 'Il budget per i trasferimenti non basta';
      Object.assign(n, { f: data.f, fee: data.fee, risc: data.risc || 0, so: data.so || 0 }); if (n.f === 'obc' && !n.c) n.c = lnCondGen(x.ruolo, n.buyer); if (n.f !== 'obc') n.c = null; if (!LN_LOANS.includes(n.f)) n.dur = 1; n.turn = 'them'; n.due = mkNow() + 1;
      mkPost(n, 'Nuova offerta per ' + mkNm(x), `Hai proposto: ${mkTermsTxt(n)}. Risposta la settimana prossima.`, null); return 'Offerta inviata';
    }
  }
  if (n.st === 'pl') {
    if (act === 'acc') { n.offer = Object.assign({ w: n.want.w, y: n.want.y, bf: 0, cr: 0 }, typeof trWantCl === 'function' ? trWantCl(n) : {}); return mkDone(n, x) || 'Firmato!'; }
    if (act === 'con') {
      n.offer = { w: Math.max(0, Math.round(data.w / 100) * 100), y: clamp(data.y, 1, 5), bf: Math.max(0, data.bf || 0), cr: Math.max(0, data.cr || 0), pr: data.pr && PRM_T[data.pr] ? data.pr : '', cc: typeof ccClean === 'function' ? ccClean(data.cc) : null };
      n.turn = 'them'; n.due = mkNow() + 1;
      mkPost(n, 'Proposta di contratto a ' + mkNm(x), `Hai proposto ${mkContrTxt(n.offer)}. Risposta la settimana prossima.`, null); return 'Proposta inviata';
    }
  }
  return '';
}

/* ---------- cessioni (le altre società si fanno avanti) ---------- */
function mkSellWeek() {
  const mine = mkMine(), me = club(mine), m = MK();
  const chiuso = !mkSess(me).open; if (chiuso && !(typeof fnQualcuno === 'function' && fnQualcuno())) return;   // V.0.170.0: da noi è chiuso, ma altrove si compra ancora
  for (const x of rosterOf(mine)) {
    if (x.ln || mkOpenFor(x.id)) continue;
    const s = m.sale[x.id], rk = plRank(x), good = x.ovr > me.str + 2, d = m.dest && m.dest[x.id];
    const ch = d ? 0.45 : s === 'v' ? 0.3 : s === 'p' ? 0.35 : good ? 0.03 : 0.008;
    if (R() > ch) continue;
    const loan = d ? d.f !== 'def' : s === 'p' || (!s && plEta(x) < 23 && rk !== 'tit' && R() < 0.5);
    if (d) {   // mandato con condizioni (vedi scouts.js)
      const aff = me.affil, pool = d.cl != null ? [club(d.cl)] : destClubs(me, x.ovr, loan);
      const b = pick(pool); if (!b || (chiuso && !mkSess(b).open)) continue;
      const isA = b.id === aff, lv = x.ovr - b.str;
      let why = loan && d.gm && !isA && lv < -3 ? 'non gli garantiscono il posto da titolare' : loan && !isA && d.ws >= 75 && lv < -3 ? `non vogliono pagargli il ${d.ws}% dello stipendio` : !loan && lv < -5 ? 'non è del loro livello' : (!isA && R() < (d.ws / 100) * 0.25 + (d.gm ? 0.15 : 0) + (d.rb ? 0.1 : 0) + d.so / 250) ? 'le condizioni sono troppo pesanti' : '';
      if (why) { if (d.cl != null) { addMsg('Direttore sportivo — ' + me.name, 'No di ' + b.name + ' per ' + mkNm(x), `${b.name}: ${why}.`); delete m.dest[x.id]; } continue; }
      const V = mkValue(x, Math.min(b.tier, me.tier)), f = d.f;
      const n = { id: m.nid++, pid: x.id, kind: 'sell', f, fee: f === 'def' ? Math.round(V * rnd(0.75, 0.95) * (1 - d.so / 300) * (d.rb ? 0.92 : 1) / 500) * 500 : f === 'pre' ? 0 : Math.round(V * rnd(0.05, 0.12) / 500) * 500,
        risc: f !== 'def' && f !== 'pre' ? Math.round(V * rnd(0.8, 1.0) / 500) * 500 : 0, so: f === 'def' ? d.so : 0, rb: f !== 'pre' ? d.rb : 0, ws: loan ? d.ws : null, gm: loan && d.gm ? 1 : 0, c: f === 'obc' ? (d.c || lnCondGen(x.ruolo, b.id)) : null, dur: loan && d.dur > 1 ? 2 : 1, cl: typeof trAiCl === 'function' ? trAiCl(x, b, f) : null,
        buyer: b.id, seller: mine, st: 'club', rnd: 0, prnd: 0, pat: 2, k: rnd(0.95, 1.15), turn: 'me', due: mkNow(), log: [], max: 0 };
      n.max = Math.round((f === 'def' ? V : Math.max(n.fee, V * 0.12)) * n.k / 500) * 500;
      m.neg.push(n);
      mkPost(n, (loan ? 'Prestito: ' : 'Offerta per ') + mkNm(x), `${b.name} (${lgName(b)}) risponde al tuo mandato: ${mkTermsTxt(n)}.`, true);
      continue;
    }
    const pool0 = itc().filter(b => b.id !== mine && Math.abs(b.tier - me.tier) <= 2 && (loan ? b.str <= x.ovr + 1.5 && b.str >= x.ovr - 6 : b.str >= x.ovr - 5 && b.str <= x.ovr + 3) && rosterOf(b.id).length < 28 && !(typeof crBlock === 'function' && crBlock(b.id, mine)));
    // V.0.25.5: i club esteri comprano i giocatori bravi (osservatori stranieri)
    const fxP = x.ovr >= me.str && plEta(x) <= 30 && R() < (chiuso ? 0.5 : 0.2) ? S.clubs.filter(b => b.nat && b.id !== mine && mkSess(b).open && b.str >= x.ovr - 3 && b.str <= x.ovr + 4 && rosterOf(b.id).length < 30) : [];
    const pool = fxP.length ? fxP : chiuso ? [] : pool0;
    if (!pool.length) continue;
    const b = pick(pool), V = mkValue(x, Math.min(b.tier, me.tier)) * (rk === 'tit' ? 1.15 : 1);
    const f = loan ? (R() < 0.42 ? 'pre' : R() < 0.5 ? 'dr' : R() < 0.5 ? 'obc' : 'ob') : 'def';
    const n = { id: m.nid++, pid: x.id, kind: 'sell', f, fee: f === 'def' ? Math.round(V * rnd(0.6, 0.95) / 500) * 500 : f === 'pre' ? 0 : Math.round(V * rnd(0.05, 0.15) / 500) * 500,
      risc: f !== 'def' && f !== 'pre' ? Math.round(V * rnd(0.75, 1.0) / 500) * 500 : 0, so: f === 'def' && R() < 0.2 ? 10 : 0, c: f === 'obc' ? lnCondGen(x.ruolo, b.id) : null, dur: f === 'pre' && R() < 0.2 ? 2 : 1, cl: typeof trAiCl === 'function' ? trAiCl(x, b, f) : null,
      buyer: b.id, seller: mine, st: 'club', rnd: 0, prnd: 0, pat: 2, k: s === 'v' ? rnd(0.9, 1.12) : rnd(1.0, 1.25), turn: 'me', due: mkNow(), log: [], max: 0 };
    n.max = Math.round((f === 'def' ? V : Math.max(n.fee, V * 0.12)) * n.k / 500) * 500;
    m.neg.push(n);
    mkPost(n, (loan ? 'Richiesta di prestito per ' : 'Offerta per ') + mkNm(x), `${b.name} (${lgName(b)}) propone: ${mkTermsTxt(n)}.` + (s ? '' : ' Il giocatore non era sul mercato.'), true);
  }
}
function mkSellResp(n, x) {        // la società che compra risponde alla tua richiesta
  const b = club(n.buyer); n.rnd++;
  if (n.ask.fee <= n.max) { n.fee = n.ask.fee; n.turn = 'me'; n.due = mkNow(); n.ask = null; return mkPost(n, b.name + ' accetta: ' + mkNm(x), `${b.name} accetta la tua richiesta: ${mkTermsTxt(n)}. Confermi la cessione?`, true); }
  if (n.ask.fee <= n.max * 1.3 && n.rnd < 3) { n.fee = Math.round((n.fee + n.max) / 2 / 500) * 500; n.turn = 'me'; n.due = mkNow(); n.ask = null;
    return mkPost(n, b.name + ' rilancia: ' + mkNm(x), `${b.name} non arriva alla tua cifra ma alza l'offerta: ${mkTermsTxt(n)}.`, true); }
  n.st = 'ko'; n.end = mkNow(); mkPost(n, b.name + ' si ritira: ' + mkNm(x), `${b.name} considera troppo alta la richiesta e lascia perdere.`, false);
}
function mkSellAccept(n, x) {
  const mine = mkMine(), me = club(mine), b = club(n.buyer), loan = n.f !== 'def';
  // il giocatore deve essere d'accordo
  const down = b.tier - me.tier, rk = plRank(x);
  if (!loan && down >= 2 && plEta(x) < 30 && rk !== 'esu' && R() < 0.6) { n.st = 'ko'; n.end = mkNow(); mkPost(n, mkNm(x) + ' rifiuta il trasferimento', `Accordo tra le società, ma ${mkNm(x)} non vuole scendere in ${lgName(b)}.`, false); return 'Il giocatore rifiuta'; }
  const bud = mkBudget(), ct = x.ct; let txt = '';
  bud.tr += n.fee;
  if (!loan && x.so && x.so[0] !== n.buyer && x.so[0] >= 0) { const q = Math.round(n.fee * x.so[1] / 100); bud.tr -= q; txt = ` Al ${club(x.so[0]).name} va il ${x.so[1]}% (${eur(q)}) per la clausola sulla rivendita.`; }
  if (!loan && typeof cMem === 'function') { const cap = clubCaps(x.cl).cap === x.id, ss = typeof psSeason === 'function' ? psSeason(x) : null; if (cap || (ss && ss[2] >= 8) || plEta(x) >= 30 && x.wk >= 5) cMem('cessione', { n: mkNm(x), cap, at: bondNow() + rint(1, 2) }); }   // V.0.26.1: la curva non dimentica
  dbMove(x, n.buyer, loan ? 'prestito' : 'cessione', n.fee || 0);
  if (loan) { x.ct = ct; x.ln = { o: mine, u: lnEnd(n.dur), dr: n.risc, ob: n.f === 'ob' || n.f === 'obc' ? 1 : 0, ws: n.ws != null ? n.ws : 100 }; if (n.f === 'obc' && n.c) x.ln.c = n.c; if (n.dur > 1) x.ln.d = 2; if (n.rb && n.f !== 'pre') x.ln.rb = n.rb; if (n.gm) x.gm = 1; }
  else { delete x.so; delete x.cr; if (n.so) x.so = [mine, n.so]; if (n.rb) x.rb = { o: mine, v: n.rb }; }
  delete MK().sale[x.id]; if (MK().dest) delete MK().dest[x.id];
  n.st = 'ok'; n.end = mkNow(); S.exec.attrs.tra = clamp(S.exec.attrs.tra + 0.05, 1, 20);
  mkPost(n, (loan ? 'Ceduto in prestito: ' : 'Cessione: ') + mkNm(x), `${mkNm(x)} passa al ${b.name}: ${mkTermsTxt(n)}.` + (n.fee ? ` L'incasso (${eur(n.fee)}) va nel budget per i trasferimenti.` : '') + txt, false);
  updateClubStrength();
  return 'Cessione fatta';
}
// rescissione consensuale: il giocatore si libera pagando una parte di ciò che resta del contratto
function mkRescCost(x) {
  const me = club(mkMine()), s = mkSess(me), lnd = s.lnd;
  const freeWin = lnd && (s.lsv || (S.week >= END_WEEK - 2 && S.week <= 43));
  const left = plWage(x) * Math.max(1, x.ct - (S.week > END_WEEK ? 0 : 0.5));
  return { cost: Math.round(left * (freeWin ? 0.1 : plEta(x) > 31 ? 0.4 : 0.55) / 100) * 100, freeWin };
}
function mkRescind(id) {
  const x = DB.pl[id]; if (!x || x.cl !== mkMine()) return '';
  if (x.ln) return 'È in prestito da noi: a fine stagione torna alla sua società';
  const { cost } = mkRescCost(x); if (cost > mkBudget().tr) return 'Non hai budget per la buonuscita (' + eur(cost) + ')';
  mkBudget().tr -= cost; dbMove(x, -1, 'svincolato'); delete x.w; delete x.cr; delete MK().sale[x.id];
  updateClubStrength(); return `${mkNm(x)} svincolato (buonuscita ${eur(cost)})`;
}

/* ---------- fine stagione: prestiti, riscatti, precontratti, contratti del DS ---------- */
function mkRiscattoAsk() {       // a fine aprile il DS decide sui prestiti con diritto di riscatto
  const mine = mkMine(); if (mine == null) return;
  rosterOf(mine).filter(x => x.ln && x.ln.dr && !x.ln.ob && x.ln.u === S.season && x.ln.ex == null).forEach(x => {
    addMsg('Segreteria — ' + club(mine).name, 'Riscatto di ' + mkNm(x) + '?', `${mkNm(x)} è da noi in prestito dal ${club(x.ln.o).name} con diritto di riscatto a ${eur(x.ln.dr)}. Lo riscattiamo? Decidi entro fine stagione (se non rispondi, torna alla sua società).`,
      { type: 'mkrisc', state: 'open', pid: x.id, exp: END_WEEK });
  });
}
function mkRiscatto(m, yes) {
  const x = DB.pl[m.pid]; m.state = yes ? 'accepted' : 'declined'; if (!x || !x.ln) return '';
  if (yes && x.ln.dr > mkBudget().tr) { m.state = 'open'; return 'Il budget non basta per il riscatto'; }
  x.ln.ex = yes ? 1 : 0; return yes ? 'Riscatto deciso: a fine stagione resta da noi' : 'Tornerà alla sua società';
}
function mkSeasonEnd() {        // chiamata da dbSeasonEnd prima dei contratti
  const mine = mkMine(), out = [];
  for (const id in DB.pl) {
    const x = DB.pl[id];
    if (!x.ln || x.ln.u > S.season) continue;
    const b = x.cl, own = x.ln.o;
    const ss = typeof psSeason === 'function' ? psSeason(x) || [] : [], met = x.ln.ob && x.ln.c ? lnCondMet(x.ln.c, b, ss[1], ss[2]) : true;
    let keep = x.ln.ob ? met : (b === mine ? x.ln.ex === 1 : x.ln.dr && x.ovr >= club(b).str - 1 && R() < 0.5);
    if (x.ln.ob && x.ln.c && (b === mine || own === mine)) out.push(`${mkNm(x)}: obbligo di riscatto ${lnCondTxt(x.ln.c)} — ${met ? 'condizione raggiunta' : 'condizione non raggiunta, l\'obbligo non scatta'}`);
    if (b >= 0 && own === mine && keep) out.push(`${mkNm(x)}: riscattato dal ${club(b).name}` + (x.ln.dr ? ` (+${eur(x.ln.dr)})` : ''));
    if (keep) {
      if (b === mine) { mkBudget().tr -= x.ln.dr; out.push(`${mkNm(x)}: riscattato dal ${club(own).name} per ${eur(x.ln.dr)}`); }
      if (own === mine) mkBudget().tr += x.ln.dr;
      x.ct = rint(2, 3) + 1; const rb = x.ln.rb; delete x.ln; dbNews(x, own, b, 'riscatto');
      if (rb && own >= 0) { x.rb = { o: own, v: rb }; if (own === mine) out.push(`${mkNm(x)}: abbiamo il controriscatto a ${eur(rb)}`); }
    } else {
      const ct = x.ct; if (b === mine) out.push(`${mkNm(x)}: torna al ${club(own).name}`); if (own === mine) out.push(`${mkNm(x)}: rientra dal prestito al ${club(b).name}`);
      delete x.ln; delete x.gm; dbMove(x, own, 'rientro'); x.ct = ct; if (x.w && own !== mine) delete x.w;
    }
  }
  if (mine != null && out.length) addMsg('Segreteria — ' + club(mine).name, 'Prestiti: fine stagione', out.join('\n'));
}
// contratti in scadenza della tua squadra: niente rinnovi automatici, decidi tu
function mkExpiry(x) {
  const mine = mkMine();
  if (x.pre) { const p = x.pre; delete x.pre; dbMove(x, p.c, 'parametro zero'); x.ct = p.y + 1; x.w = p.w; if (p.cr) x.cr = p.cr; return true; }
  if (mine != null && x.cl === mine) { (S.mkGone = S.mkGone || []).push(mkNm(x)); dbNews(x, x.cl, -1, 'svincolato'); dbMove(x, -1, 'scaduto'); delete x.w; return true; }
  return false;
}
function mkExpiryMsg() {
  const mine = mkMine(), l = S.mkGone; S.mkGone = [];
  if (mine != null && l && l.length) addMsg('Segreteria — ' + club(mine).name, 'Contratti scaduti', 'Lasciano la squadra a parametro zero: ' + l.join(', ') + '.');
}
function mkExpiringReminder() {
  const mine = mkMine(); if (mine == null) return;
  const l = rosterOf(mine).filter(x => x.ct <= 1 && !x.ln && !mkOpenFor(x.id));
  if (l.length) addMsg('Segreteria — ' + club(mine).name, 'Contratti in scadenza', `A fine stagione scadono i contratti di: ${l.map(x => `${mkNm(x)} (${mkR(x)}, ${plEta(x)} anni)`).join('; ')}.\nChi non rinnovi se ne va a parametro zero. I rinnovi si trattano dalla Rosa.`);
}

/* ---------- settimana del DS ---------- */
function mkExecWeek() {
  const mine = mkMine(); if (mine == null || !dbOn()) return;
  const me = club(mine), s = mkSess(me), w = S.week;
  mkTick(); mkScoutWeek(); mkSellWeek();
  const prev = MK().lastOpen;
  if (s.open && !prev) addMsg('Lega', s.open.n + ' aperta', `Da oggi si possono depositare trasferimenti e prestiti fino al ${mkD(s.open.b)}. ` + (me.nat ? '' : s.lnd ? 'Per i dilettanti la sessione estiva arriva al 30 settembre, quella invernale va dal 1 al 16 dicembre.' : 'Per i professionisti l\'estate chiude il 1° settembre, l\'inverno va dal 28 dicembre al 1° febbraio.'));
  if (s.last) addMsg('Lega', 'Ultimi giorni di mercato', `La ${s.open.n.toLowerCase()} chiude il ${mkD(s.open.b)}: le operazioni non chiuse entro la scadenza saltano.`);
  if (s.lsv && !MK().lsvW) { MK().lsvW = 1; addMsg('Lega', 'Liste di svincolo suppletive', 'Dal 1 al 15 dicembre puoi svincolare i giocatori con una buonuscita minima.'); }
  if (!s.lsv) MK().lsvW = 0;
  MK().lastOpen = !!s.open;
  if (w === 30) mkExpiringReminder();
  if (w === 34) mkRiscattoAsk();
}

/* ---------- carriera da calciatore: procuratore, richieste, offerte che passano dalla società ---------- */
function agentOf() {
  const p = S.player;
  if (p.agent === true) p.agent = { n: orPers(), q: 9, c: 5, nz: rdPaese(), ld: rdPaese() };   // dall'imprevisto "procuratore" di prima della V.0.7.0
  return p.agent || null;
}
function agentCands() {
  const m = MK();
  if (!m.agC || m.agC.s !== S.season) {
    const rp = S.player.rep;
    m.agC = { s: S.season, l: [0, 1, 2, 3].map(i => agMake(rp, i * 0.8, 'player')) };   // V.0.25.3: con agenzia, specialità, assistiti e recensioni
  }
  return m.agC.l;
}
function hireAgent(i) { const a = agentCands()[i]; if (!a) return ''; S.player.agent = Object.assign({}, a); delete S.player.mand; return `${a.n} è il tuo procuratore`; }
function fireAgent() { const a = agentOf(); S.player.agent = null; return a ? `Hai chiuso con ${a.n}` : ''; }
function agentQ() { const a = agentOf(); return a ? a.q : 0; }
// quanto conta il giocatore nella sua squadra (per la società, se arriva un'offerta)
function pRank() {
  const p = S.player, c = myClub(); if (!c || !dbOn()) return 'rot';
  const o = ovr(), better = rosterOf(c.id).filter(y => y.ruolo === p.ruolo && y.ovr > o).length;
  return better < XI_N[p.ruolo] ? 'tit' : better < XI_N[p.ruolo] * 2 ? 'rot' : 'esu';
}
function pValue() { const c = myClub(); return playerValue(ovr(), ageNow(), c ? c.tier : 8); }
function pTied() { const p = S.player; return p.status === 'senior' && p.contract && (p.contract.years > 1 || (p.contract.years === 1 && S.week < 18)); }
// richiesta di cessione o di prestito alla società
function pRequest(k) {
  const p = S.player, c = myClub(), rk = pRank();
  if (k === 'none') { p.req = null; return 'Richiesta ritirata'; }
  if (p.status !== 'senior' || !p.contract) return '';
  const key = rk === 'tit' && ovr() >= c.str;
  if (k === 'cess') {
    if (key && R() < 0.6) { p.fid = clamp(p.fid - 6, 0, 100); p.morale = clamp(p.morale - 5, 0, 100); p.req = 'cessNo';
      addMsg('Direttore sportivo — ' + c.name, 'Richiesta di cessione respinta', 'Sei troppo importante per noi: non ti cediamo, a meno che non arrivi un\'offerta che non possiamo rifiutare. Il mister non l\'ha presa bene.'); return 'La società dice no'; }
    p.req = 'cess'; p.fid = clamp(p.fid - 3, 0, 100);
    addMsg('Direttore sportivo — ' + c.name, 'Sei sul mercato', 'Va bene: ascolteremo le offerte per te. Quando si apre la sessione di mercato ti faremo sapere.'); return 'Sei sul mercato';
  }
  if (k === 'pres') {
    if (rk === 'tit') { addMsg('Direttore sportivo — ' + c.name, 'Niente prestito', 'Giochi titolare: non ha senso mandarti in prestito.'); return 'La società dice no'; }
    p.req = 'pres'; addMsg('Direttore sportivo — ' + c.name, 'Prestito: ci pensiamo noi', 'D\'accordo: cerchiamo una squadra dove tu possa giocare con continuità, in prestito fino a fine stagione.'); return 'La società cerca un prestito';
  }
  return '';
}
// un club ti vuole ma sei sotto contratto: prima deve convincere la tua società
function pTransferOffer(x, years, sal) {
  const p = S.player, c = myClub(), rk = pRank(), V = pValue(), fee = Math.round(V * rnd(0.7, 1.15) / 500) * 500;
  // V.0.34.0: non solo acquisti: chi ti vuole può chiederti in prestito (più spesso se sei giovane o giochi poco)
  if (!p.loan && !S.msgs.some(m => m.type === 'offer' && m.state === 'open' && m.offer.loan) && R() < (ageNow() <= 23 || rk === 'rot' || rk === 'esu' ? 0.45 : 0.15) && rk !== 'tit') { pLoanOffer(x, x.tier < c.tier, true); return; }
  const ok = p.req === 'fam' && typeof vitaNearSeek === 'function' && vitaNearSeek(x) ? fee >= V * (rk === 'tit' ? 0.8 : 0.6) : p.req === 'cess' ? fee >= V * 0.55 : p.req === 'cessNo' ? fee >= V * 1.5 : rk === 'esu' ? fee >= V * 0.5 : rk === 'rot' ? fee >= V * 0.85 && R() < 0.75 : fee >= V * 1.25;
  if (!ok) {
    if (mkNow() - (MK().rejW || -99) < 6) return;          // non più di un avviso ogni sei settimane
    MK().rejW = mkNow();
    addMsg('Direttore sportivo — ' + c.name, 'Offerta respinta per te', `${x.name} (${lgName(x)}) ha offerto ${eur(fee)} per il tuo cartellino, ma la società ha detto no.` + (p.req ? '' : ' Se vuoi andartene puoi chiedere la cessione (Giocatore → Mercato).'));
    return;
  }
  addMsg('Direttore sportivo — ' + x.name, 'Accordo con la tua società: ' + x.name,
    `${x.name} (${lgName(x)}) e ${c.name} hanno trovato l'accordo per il tuo cartellino (${eur(fee)}). Ora tocca a te: ti offrono ${years} ${years > 1 ? 'anni' : 'anno'} a ${eur(sal)} a stagione. Puoi accettare, trattare o rifiutare.`,
    { type: 'offer', state: 'open', offer: { clubId: x.id, kind: 'senior', years, salary: sal, fee, from: c.id, k: rnd(0.95, 1.1) }, exp: S.week + 3 });
}
// offerte da calciatore: gestite qui quando c'è l'anagrafe (ritorna true se l'offerta è stata trattata)
function pOfferRoute(x, years, sal) {
  const p = S.player;
  if (!dbOn() || p.status !== 'senior' || !p.contract) return false;
  if (p.pre) return true;                                    // hai già firmato un precontratto
  if (pTied()) { if (!mkSess(x).open) return true; pTransferOffer(x, years, sal); return true; }
  if (S.week >= 18 && S.week <= END_WEEK && p.contract.years === 1) {   // contratto in scadenza: precontratto a parametro zero
    addMsg('Direttore sportivo — ' + x.name, 'Precontratto: ' + x.name, `Il tuo contratto scade a giugno: ${x.name} (${lgName(x)}) ti offre ${years} ${years > 1 ? 'anni' : 'anno'} a ${eur(sal)} a stagione, a parametro zero dalla prossima stagione.`,
      { type: 'offer', state: 'open', offer: { clubId: x.id, kind: 'senior', years, salary: sal, pz: 1, k: rnd(0.95, 1.1) }, exp: S.week + 3 });
    return true;
  }
  return false;
}
// prestiti per chi gioca poco (o se l'hai chiesto)
function pLoanWeek() {
  const p = S.player, c = myClub(); if (!dbOn() || p.status !== 'senior' || !p.contract || p.loan || !c || !pTied()) return;
  if (!mkSess(c).open) return;
  if (S.msgs.some(m => m.type === 'offer' && m.state === 'open' && m.offer.loan)) return;
  const ratio = S.ss.team >= 6 ? S.ss.pres / S.ss.team : 0.6, young = ageNow() <= 23, up = p.req === 'presUp';
  const want = p.req === 'pres' || up ? 0.35 : young && ratio < 0.35 ? 0.08 : 0;
  if (R() > want * (1 + agentQ() / 30)) return;
  // in categoria superiore (per mettersi in vetrina) o più in basso (per giocare)
  const o = ovr(), pool = orSoc().filter(x => x.id !== c.id && (up ? x.tier < c.tier && x.tier >= c.tier - 1 && x.str <= o + 5 && x.str >= o - 2 : x.tier >= c.tier && x.tier <= c.tier + 2 && x.str <= o + 1 && x.str >= o - 5) && mkSess(x).open);
  if (!pool.length) return;
  pLoanOffer(pick(pool), up, false);
}
// V.0.34.0: l'offerta di prestito (chiesta da te, o un club che ti vuole e propone il prestito alla tua società)
function pLoanOffer(x, up, ask) {
  const p = S.player, c = myClub(), o = ovr();
  const t = lnGen(playerValue(o, ageNow(), c.tier), p.ruolo, x.id);
  t.nc = { years: rint(2, 4), salary: Math.round(Math.max(p.contract.salary, salaryFor(x.tier, o)) * rnd(1, 1.15) / 100) * 100 };   // il contratto se scatta il riscatto
  addMsg('Direttore sportivo — ' + c.name, 'Prestito al ' + x.name, `${x.name} (${lgName(x)}) ${ask ? 'si è fatto avanti per te: non vuole comprarti, ma ti chiede in prestito' : 'ti chiede in prestito'}: ${up ? 'è una categoria sopra la tua, la vetrina che cercavi' : 'lì giocheresti con continuità'}. La società è d'accordo, decidi tu.\n\n${pLoanTerms(t, c, x)}`,
    { type: 'offer', state: 'open', offer: { clubId: x.id, kind: 'senior', loan: 1, up: up ? 1 : 0, dr: t.f !== 'pre' ? 1 : 0, lt: t, years: p.contract.years, salary: p.contract.salary }, exp: S.week + 2 });
}
// le condizioni del prestito, scritte per il calciatore
function pLoanTerms(t, own, to) {
  const end = lnEnd(t.d), S_ = S.player.contract;
  const L = [`Formula: ${LN_F[t.f].toLowerCase()}${t.d > 1 ? ', biennale' : ''}, fino al 30 giugno ${end + 1}.`];
  if (t.fee) L.push(`${to.name} paga ${eur(t.fee)} a ${own.name} per il prestito.`);
  L.push(`Stipendio: resta quello del tuo contratto (${eur(S_.salary)} a stagione)${t.ws !== 100 ? `, il ${t.ws}% lo paga ${to.name}` : ', lo paga tutto ' + to.name}.`);
  if (t.f === 'dr') L.push(`Diritto di riscatto a ${eur(t.risc)}: a fine prestito ${to.name} può decidere di tenerti.`);
  if (t.f === 'ob') L.push(`Obbligo di riscatto a ${eur(t.risc)}: a fine prestito diventi un giocatore di ${to.name}.`);
  if (t.f === 'obc') L.push(`Obbligo di riscatto a ${eur(t.risc)} ${lnCondTxt(t.c)}; altrimenti torni a ${own.name}.`);
  if (t.rb) L.push(`Controriscatto: dopo il riscatto ${own.name} può riprenderti per ${eur(t.rb)} (nella sessione estiva successiva).`);
  if (t.nc && t.f !== 'pre') L.push(`Se vieni riscattato: contratto già fissato di ${t.nc.years} anni a ${eur(t.nc.salary)} a stagione.`);
  return L.join('\n');
}
// a nuova stagione: rientro dal prestito o riscatto
function pLoanEnd() {
  const p = S.player; if (!p.loan) return;
  const L = p.loan; p.loan = null;
  if (p.status !== 'senior' || !p.contract) return;
  const vm = S.ss && S.ss.voti && S.ss.voti.length ? S.ss.voti.reduce((a, b) => a + b, 0) / S.ss.voti.length : 6;
  const cur = myClub();
  if (L.up && vm >= 6.4) {        // il prestito in categoria superiore è andato bene: sei in vetrina
    p.rep = clamp(p.rep + 3, 0, 100);
    addMsg('Direttore sportivo — ' + club(L.o).name, 'Ti sei messo in vetrina', `Con il ${cur ? cur.name : 'club del prestito'} hai fatto bene in una categoria superiore (media ${vm.toFixed(2)}): ora vali di più e le richieste per te non mancheranno.`);
    p.req = 'cess';
  }
  const f = lnForm(L), ds = cur ? 'Direttore sportivo — ' + cur.name : '';
  const met = f !== 'obc' || (cur && lnCondMet(L.c, cur.id, S.ss && S.ss.pres, S.ss && S.ss.gol));
  const buy = cur && (f === 'ob' || (f === 'obc' && met) || (f === 'dr' && vm >= 6.4 && R() < 0.7) || (f === 'obc' && !met && vm >= 6.6 && R() < 0.35));
  if (f === 'obc' && cur) addMsg(ds, 'Obbligo di riscatto: ' + (met ? 'condizione raggiunta' : 'condizione non raggiunta'), `L'obbligo di riscatto scattava ${lnCondTxt(L.c)}: ${met ? 'è successo, il riscatto è automatico.' : buy ? 'non è successo, ma ti vogliamo lo stesso e paghiamo il riscatto.' : 'non è successo: torni alla tua squadra.'}`);
  if (buy) {
    const nc = L.nc || { years: 2, salary: Math.round(Math.max(p.contract.salary, salaryFor(cur.tier, ovr())) / 100) * 100 };
    addMsg(ds, 'Ti riscattiamo', `${cur.name} ${f === 'dr' ? 'ha esercitato il diritto di riscatto' : 'ha pagato il riscatto'}${L.risc ? ' (' + eur(L.risc) + ' al ' + club(L.o).name + ')' : ''}: resti qui a titolo definitivo, con un contratto di ${nc.years} anni a ${eur(nc.salary)} a stagione.${L.rb ? `\nAttenzione: ${club(L.o).name} ha il controriscatto a ${eur(L.rb)} e può riprenderti nella prossima sessione estiva.` : ''}`);
    if (typeof dbTr === 'function') { /* storico trasferimenti gestito da moveTo per i cambi di club */ }
    p.contract = { years: nc.years, salary: nc.salary }; if (L.rb) p.rb = { o: L.o, v: L.rb, c: cur.id, u: S.season + 1 };
    return;
  }
  const own = club(L.o), ct = p.contract;
  moveTo(L.o, 'senior', { years: ct.years, salary: ct.salary });
  addMsg('Direttore sportivo — ' + own.name, 'Rientro dal prestito', `Il prestito è finito: torni al ${own.name}.`);
}
// il calciatore tratta il proprio contratto
function pNegotiate(mid, ask, years) {
  const m = S.msgs.find(z => z.id === mid); if (!m || m.state !== 'open') return '';
  const o = m.offer; if (o.loan) return 'Il prestito non si tratta: lo stipendio resta quello del contratto';
  if ((o.nr || 0) >= 2) return 'Il club ha già detto che questa è l\'ultima offerta';
  m.state = 'neg';
  (MK().pn = MK().pn || []).push({ mid, ask: Math.round(ask / 100) * 100, y: years, due: mkNow() + 1, m: { from: m.f0 || m.from, title: m.title, offer: Object.assign({}, o) } });
  return 'Richiesta inviata: risposta la settimana prossima';
}
// V.0.149.0: una trattativa finisce sempre con una risposta scritta
function pNegShut(m, x, t) { return addMsg(m.from, 'Trattativa chiusa: ' + x.name, t[0].toUpperCase() + t.slice(1)); }
function pNegTick() {
  const l = MK().pn; if (!l || !l.length) return;
  const now = mkNow();
  MK().pn = l.filter(q => {
    if (q.due > now) return true;
    const m = S.msgs.find(z => z.id === q.mid) || (q.m && Object.assign({ state: 'neg' }, q.m)); if (!m || m.state !== 'neg') return false;   // V.0.149.0: la risposta arriva anche se l'offerta è uscita dalla Posta
    const o = m.offer, x = club(o.clubId), k = o.k || 1, nr = (o.nr || 0) + 1;
    const max = Math.round(o.salary * (1.06 + agentQ() * 0.006 + S.player.rep / 300) * k / 100) * 100;
    // V.0.77.0: la durata si tratta davvero. Il club arriva fino a dove ha senso per l'età e per quanto ti vuole (prima: se chiedevi più di un anno di differenza restava la loro, anche con «richiesta accettata»)
    const age = typeof ageNow === 'function' ? ageNow() : 26, ageMax = age <= 27 ? 5 : age <= 30 ? 4 : age <= 32 ? 3 : 2, yMax = Math.max(o.years, Math.min(ageMax, o.years + (k >= 1.1 ? 3 : 2)));
    const yrs = clamp(q.y, Math.max(1, Math.min(q.y, o.years - 1)), yMax);
    m.state = 'answ'; const L = S.player.loan;
    if (L && o.clubId !== L.o) { pNegShut(m, x, `nel frattempo sei andato in prestito, e il cartellino non si può più trattare: ${x.name} si ferma qui.`); return false; }
    if (o.from != null && o.from !== S.player.clubId) { pNegShut(m, x, `nel frattempo hai cambiato squadra: ${x.name} si ferma qui.`); return false; }
    const re = (sal, ttl, body) => addMsg(m.from, ttl, body, { type: 'offer', state: 'open', offer: Object.assign({}, o, { salary: sal, years: yrs, nr, re: 1 }), exp: S.week + 2 }) || pNegShut(m, x, `${x.name} ci ha pensato e ha cambiato idea: la trattativa finisce qui.`);
    if (q.ask <= max) re(q.ask, (yrs === q.y ? 'Richiesta accettata: ' : 'Accordo sull\'ingaggio: ') + x.name, yrs === q.y ? `${x.name} accetta: ${yrs} ${yrs > 1 ? 'anni' : 'anno'} a ${eur(q.ask)} a stagione. Manca solo la tua firma.` : `${x.name} accetta l'ingaggio (${eur(q.ask)} a stagione), ma sulla durata arriva a ${yrs} ${yrs > 1 ? 'anni' : 'anno'}: tu ne avevi chiesti ${q.y}${q.y > yrs ? (age > 30 ? ', e alla tua età non vanno oltre' : ', di più non se la sentono') : ''}. Se ti va bene, manca solo la tua firma.`);
    else if (q.ask > max * 1.3 && R() < 0.4) addMsg(m.from, 'Offerta ritirata: ' + x.name, `${x.name} considera eccessiva la richiesta (${eur(q.ask)}) e ritira l'offerta.`);
    else if (nr < 2) re(Math.round(max * 0.97 / 100) * 100, 'Controproposta: ' + x.name, `${x.name} non arriva a ${eur(q.ask)} ma sale a ${eur(Math.round(max * 0.97 / 100) * 100)} a stagione per ${yrs} ${yrs > 1 ? 'anni' : 'anno'}.`);
    else re(o.salary, 'Ultima offerta: ' + x.name, `${x.name} resta sulla sua proposta: ${eur(o.salary)} a stagione. Prendere o lasciare.`);
    return false;
  });
}
function pMarketWeek() {
  if (S.mode !== 'player' && S.mode) return;
  pNegTick(); pLoanWeek();
  const p = S.player, c = myClub();
  if (p.status === 'senior' && c && dbOn()) {
    const s = mkSess(c), prev = MK().lastOpen;
    if (s.open && !prev && (p.req || agentOf())) addMsg(agentOf() ? 'Il tuo procuratore' : 'Lega', s.open.n + ' aperta', `Il mercato è aperto fino al ${mkD(s.open.b)}.` + (p.req === 'cess' ? ' Sei sulla lista dei cedibili: le offerte passano dalla società.' : ''));
    MK().lastOpen = !!s.open;
    if (s.open && p.req === 'fam' && R() < 0.3 * (1 + agentQ() / 20)) genOffers(2);          // V.0.41.1: la famiglia si è trasferita, chi è vicino si fa avanti
    else if (s.open && p.req === 'cess' && R() < 0.12 * (1 + agentQ() / 20)) genOffers(1.6);
    else if (s.open && S.week <= END_WEEK && R() < 0.25) genOffers(0.6);          // mercato invernale
    else if (s.open && agentOf() && R() < agentQ() / 120) genOffers(1);
  }
}

/* ---------- riepilogo mensile dei movimenti della società (V.0.8.0) ----------
   Tutte le squadre del club che segui (prima squadra e, da calciatore, la tua squadra giovanile): arrivi e partenze,
   compresi svincoli, contratti scaduti, ritiri, prestiti e rientri. Arriva il primo lunedì di ogni mese. */
function mktWatch() {
  if (S.mode === 'exec') { const m = mkMine(); return m != null ? m : typeof presCid === 'function' ? presCid() : null; }
  if (S.mode === 'coach') return null;
  const c = S.player && S.player.clubId != null ? club(S.player.clubId) : null; return c ? c.id : null;
}
const MKT_T = { acquisto: 'acquisto', firma: 'da svincolato', prestito: 'in prestito', rientro: 'rientro dal prestito', riscatto: 'riscatto', cessione: 'cessione', svincolato: 'svincolato', 'parametro zero': 'a parametro zero', vivaio: 'dal vivaio', ritiro: 'si ritira', scaduto: 'contratto scaduto', annata: 'passa alla categoria successiva', nuovo: 'nuovo arrivo', lascia: 'lascia la squadra' };
function mktLog(x, from, to, t, cat) {
  const w = mktWatch(); if (w == null || (from !== w && to !== w)) return;
  const nm = x.nome + ' ' + x.cognome, r = x.ruolo ? ROLES[x.ruolo].name.toLowerCase() : '', age = x.nato != null ? plEta(x) : x.eta;
  (S.mktLog = S.mktLog || []).push({ n: nm, r, a: age, from, to, t, cat: cat || 'Prima squadra', d: S.week });
  // da calciatore: un concorrente forte nel tuo ruolo lo sai subito
  if (S.mode !== 'exec' && !S.evMove && to === w && cat == null && S.player.status === 'senior' && x.ruolo === S.player.ruolo && x.ovr > ovr() && dbOn())
    addMsg('Mercato — ' + club(w).name, 'Arriva un concorrente: ' + nm, `${nm} (${age} anni) arriva nel tuo ruolo ed è forte. Il posto è in discussione.`);
}
function mktMonthly() {
  const d = curDate(), key = d.getFullYear() * 12 + d.getMonth();
  if (S.mktMonth == null) { S.mktMonth = key; return; }
  if (key === S.mktMonth) return;
  const prevD = new Date(d); prevD.setDate(prevD.getDate() - 7);
  S.mktMonth = key;
  const l = S.mktLog || []; S.mktLog = [];
  const w = mktWatch(); if (w == null || !l.length) return;
  const c = club(w), mese = prevD.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' });
  const cats = [...new Set(l.map(e => e.cat))];
  const other = id => id >= 0 ? club(id).name : null;
  const body = cats.map(cat => {
    const L = l.filter(e => e.cat === cat), inn = L.filter(e => e.to === w), out = L.filter(e => e.from === w);
    const fi = e => `${e.me ? '★ ' : ''}${e.n}${e.r ? ' (' + e.r + (e.a ? ', ' + e.a + ' anni' : '') + ')' : ''}` + (other(e.from) ? ' dal ' + other(e.from) : '') + (MKT_T[e.t] && e.t !== 'acquisto' ? ' — ' + MKT_T[e.t] : '');
    const fo = e => `${e.n}${e.r ? ' (' + e.r + ')' : ''}` + (other(e.to) ? ' al ' + other(e.to) : '') + (MKT_T[e.t] && e.t !== 'cessione' && e.t !== 'acquisto' ? ' — ' + MKT_T[e.t] : '');
    return `${cat.toUpperCase()}\nArrivi (${inn.length}): ${inn.length ? inn.map(fi).join('; ') : 'nessuno'}.\nPartenze (${out.length}): ${out.length ? out.map(fo).join('; ') : 'nessuna'}.`;
  }).join('\n\n');
  addMsg('Mercato — ' + c.name, 'Movimenti di mercato · ' + mese, body);
}

// fattibilità di un acquisto per il DS: soldi, ruolo nella sua squadra, categoria, giocatore in vendita
function mkFeas(x, val) {
  const mine = mkMine(), me = club(mine), b = mkBudget(), why = [];
  if (x.cl === mine) return { p: 0, lab: 'è già tuo', cls: 'mute', why: [] };
  let p = 0.85 + ((S.exec.attrs.tra || 10) - 10) / 60;
  if (x.cl >= 0 && val > b.tr * 1.05 && !x.ln) {   // fuori budget: resta possibile con le rate o una contropartita tecnica
    const myBest = Math.max(0, ...rosterOf(mkMine()).filter(y => !y.ln).map(y => mkValue(y)));
    if (val / 3 > b.tr && val - myBest * 0.8 > b.tr) return { p: 0, lab: 'fuori budget', cls: 'bad-t', why: ['vale ' + eur(val) + ', budget trasferimenti ' + eur(b.tr), 'neanche con 3 rate o una contropartita'] };
    p *= 0.6; why.push('fuori budget: solo con le rate o una contropartita tecnica');
  }
  const rk = x.cl >= 0 ? plRank(x) : null, cc = x.cl >= 0 ? club(x.cl) : null;
  if (rk === 'tit') { p *= 0.45; why.push('per la sua squadra è un titolare'); }
  if (cc && cc.tier < me.tier) { p *= 0.55; why.push('dovrebbe scendere di categoria'); }
  if (cc && x.ct <= 1) { p *= 1.15; why.push('contratto in scadenza'); }
  if (x.cl < 0) { p = Math.min(0.95, p * 1.1); why.push('svincolato'); }
  if (x.ln) { p *= 0.3; why.push('è in prestito altrove'); }
  p = Math.min(0.97, p);
  return { p, lab: p > 0.7 ? 'alta' : p > 0.45 ? 'media' : 'bassa', cls: p > 0.7 ? 'ok-t' : p > 0.45 ? 'warn-t' : 'bad-t', why };
}

// stelle come testo (nei messaggi, dove l'HTML non si vede): ★★★½☆
function starTxt5(n) { const f = Math.floor(n), h = n - f >= 0.5; return '★'.repeat(clamp(f, 0, 5)) + (h ? '½' : '') + '☆'.repeat(Math.max(0, 5 - f - (h ? 1 : 0))); }

/* ---------- V.0.26.2: il controllo sui giocatori in prestito ----------
   La società proprietaria del cartellino controlla che il giocatore giochi: se gioca poco chiama la società dove è in
   prestito (che di solito gli dà più spazio), alla seconda volta lo richiama a gennaio (prestiti secchi o con diritto).
   Da calciatore puoi chiamare tu la tua società. Da DS e allenatore vale per i tuoi prestati e per quelli che hai preso. */
function lwA(n, p) { const v = /^[AEIOUaeiou]/.test(n); return ({ il: v ? "l'" : 'il ', Il: v ? "L'" : 'Il ', al: v ? "all'" : 'al ', dal: v ? "dall'" : 'dal ' })[p] + n; }   // al Monza, all'Alcione
function lwGames(cid) { const cp = typeof compOfClub === 'function' ? compOfClub(cid) : null; return cp && cp.table && cp.table[cid] ? cp.table[cid].g || 0 : 0; }
function lwJan() { const s = mkSess((typeof myClubNow === 'function' && club(myClubNow())) || 1); return s && s.open && S.week >= 16 && S.week <= 24; }
function lwRecallable(f) { return !f || f === 'pre' || f === 'dr'; }
// calciatore in prestito
function lwPlayerShare() { const p = S.player, g = lwGames(p.clubId); return g >= 4 ? Math.min(1, (S.ss && S.ss.pres || 0) / g) : null; }
function lwPlayerWeek() {
  const p = S.player, L = p.loan; if (!L || p.status !== 'senior' || S.week < 8 || S.week > END_WEEK) return;
  const now = S.season * 60 + S.week; L.lw = L.lw || { n: 0, w: now };
  if (now - L.lw.w < 6) return; L.lw.w = now;
  const sh = lwPlayerShare(); if (sh == null) return;
  const own = club(L.o), cur = myClub();
  if (sh >= 0.45) return;
  L.lw.n++;
  if (L.lw.n >= 2 && lwJan() && lwRecallable(L.f)) return lwRecall(`Al ${cur.name} hai giocato ${Math.round(sh * 100)}% delle partite: non è quello che avevamo concordato. Ti richiamiamo: a gennaio torni da noi (o ti troviamo un'altra squadra).`);
  if (R() < 0.6) { p.fid = clamp(p.fid + 10, 0, 100); addMsg('Direttore sportivo — ' + own.name, 'Abbiamo chiamato il ' + cur.name, `Ti seguiamo: hai giocato ${Math.round(sh * 100)}% delle partite. Abbiamo chiamato ${lwA(cur.name, 'il')}: il mister ci ha promesso più spazio (fiducia del mister +10).`); }
  else addMsg('Direttore sportivo — ' + own.name, 'Stai giocando poco', `Hai giocato ${Math.round(sh * 100)}% delle partite ${lwA(cur.name, 'al')}. Abbiamo chiesto spiegazioni: ${L.lw.n >= 2 ? 'se non cambia, a gennaio ti richiamiamo.' : 'vediamo le prossime settimane.'}`);
}
function lwRecall(txt) {
  const p = S.player, L = p.loan, own = club(L.o); if (!own) return;
  addMsg('Direttore sportivo — ' + own.name, 'Ti richiamiamo dal prestito', txt);
  p.loan = null; const ct = p.contract || { years: 1, salary: 0 };
  moveTo(own.id, 'senior', { years: ct.years, salary: ct.salary }); p.req = 'pres';   // la società cercherà un'altra squadra dove farti giocare
}
// il calciatore chiama la sua società
function lwPlayerCall() {
  const p = S.player, L = p.loan; if (!L) return '';
  const now = S.season * 60 + S.week; L.lwc = L.lwc || 0; if (now - L.lwc < 6) return 'Hai chiamato da poco: aspetta qualche settimana';
  L.lwc = now; const sh = lwPlayerShare(), own = club(L.o), cur = myClub();
  if (sh == null) return 'È presto: aspetta qualche partita';
  if (sh >= 0.5) { if (R() < 0.3) { p.fid = clamp(p.fid - 4, 0, 100); addMsg('Mister ' + misterName(), 'Ho saputo della telefonata', 'Ho saputo che ti sei lamentato con la tua società. Giochi più di metà delle partite: pensa a lavorare.'); }
    addMsg('Direttore sportivo — ' + own.name, 'Giochi, resta lì', `Hai giocato ${Math.round(sh * 100)}% delle partite ${lwA(cur.name, 'al')}: per noi va bene così. Continua a lavorare.`); return 'La tua società dice che va bene così'; }
  if (lwJan() && lwRecallable(L.f) && R() < 0.55) { lwRecall(`Ci hai chiamato e hai ragione: ${lwA(cur.name, 'al')} non ti fanno giocare (${Math.round(sh * 100)}%). Torni da noi e ti troviamo una squadra dove giocare.`); return 'La tua società ti richiama'; }
  p.fid = clamp(p.fid + 8, 0, 100);
  addMsg('Direttore sportivo — ' + own.name, 'Abbiamo chiamato il ' + cur.name, `Hai fatto bene a chiamarci. Abbiamo parlato con ${lwA(cur.name, 'il')}: ti daranno più spazio (fiducia del mister +8).${lwRecallable(L.f) ? ' Se non cambia, a gennaio ti richiamiamo.' : ' Con l\'obbligo di riscatto non possiamo richiamarti, ma li teniamo d\'occhio.'}`);
  return 'La tua società ha chiamato';
}
// DS: i tuoi prestati e quelli che hai preso in prestito
function lwExecWeek() {
  if (S.mode !== 'exec' || !S.exec || !S.exec.job || typeof DB === 'undefined' || !DB || S.week < 8 || S.week > END_WEEK) return;
  const mine = mkMine(); if (mine == null) return;
  const now = S.season * 60 + S.week, M = MK(); M.lw = M.lw || {};
  Object.values(DB.pl).forEach(x => {
    if (!x.ln || x.cl < 0) return;
    const out = x.ln.o === mine && x.cl !== mine, inn = x.cl === mine && x.ln.o !== mine; if (!out && !inn) return;
    const k = M.lw[x.id] || (M.lw[x.id] = { w: now, n: 0 }); if (now - k.w < 6) return; k.w = now;
    const g = lwGames(x.cl); if (g < 5) return;
    const ss = psSeason(x), sh = Math.min(1, (ss ? ss[1] : 0) / g), need = x.gm ? 0.6 : 0.4;
    if (sh >= need) return;
    k.n++;
    if (out) addMsg('Osservatori', 'Prestito: ' + mkNm(x) + ' gioca poco', `${mkNm(x)} ${lwA(club(x.cl).name, 'al')} ha giocato ${Math.round(sh * 100)}% delle partite${x.gm ? ', nonostante il minutaggio garantito' : ''}. Dalla pagina Rosa e contratti (Prestiti) puoi chiamare la società${lwRecallable(lnForm(x.ln)) ? ' o, a gennaio, richiamarlo' : ''}.`);
    else { const o = club(x.ln.o);
      if (k.n >= 2 && lwJan() && lwRecallable(lnForm(x.ln))) { addMsg('Direttore sportivo — ' + o.name, 'Richiamiamo ' + mkNm(x), `Vi avevamo chiesto di farlo giocare: ${Math.round(sh * 100)}% delle partite non basta. Lo richiamiamo. E per i prossimi prestiti ci penseremo due volte.`); x.lnPush = 0; dbMove(x, o.id, 'fine prestito (richiamato)', 0); delete x.ln; M.lwAngry = M.lwAngry || {}; M.lwAngry[o.id] = S.season + 1; }
      else addMsg('Direttore sportivo — ' + o.name, 'Fate giocare ' + mkNm(x), `${mkNm(x)} è nostro e da voi ha giocato ${Math.round(sh * 100)}% delle partite${x.gm ? ' (avevate garantito il minutaggio)' : ''}. ${k.n >= 2 ? 'Se non cambia, a gennaio lo richiamiamo.' : 'Contiamo su di voi.'} Puoi chiedere al mister di farlo giocare (Il mister → Fallo giocare).`); }
  });
}
function lwExecCall(id) {
  const x = DB.pl[id], mine = mkMine(); if (!x || !x.ln || x.ln.o !== mine || x.cl === mine) return '';
  const now = S.season * 60 + S.week, M = MK(); M.lwc = M.lwc || {}; if (M.lwc[id] && now - M.lwc[id] < 6) return 'Hai chiamato da poco';
  M.lwc[id] = now; const b = club(x.cl);
  if (R() < (x.gm ? 0.85 : 0.6)) { x.lnPush = now + 6; addMsg('Direttore sportivo — ' + b.name, 'Avrà più spazio', `Abbiamo ricevuto la tua chiamata: ${mkNm(x)} giocherà di più nelle prossime settimane.`); return lwA(b.name, 'Il') + ' gli darà più spazio'; }
  addMsg('Direttore sportivo — ' + b.name, 'Decide il mister', `Il mister fa le sue scelte: per ora ${mkNm(x)} parte dietro.`); return lwA(b.name, 'Il') + ' non promette niente';
}
function lwExecRecall(id) {
  const x = DB.pl[id], mine = mkMine(); if (!x || !x.ln || x.ln.o !== mine || x.cl === mine) return '';
  if (!lwJan()) return 'Si può richiamare solo nella sessione di gennaio';
  if (!lwRecallable(lnForm(x.ln))) return 'Con l\'obbligo di riscatto non si può richiamare';
  const from = club(x.cl); delete x.ln; dbMove(x, mine, 'rientro anticipato dal prestito', 0);
  addMsg('Direttore sportivo — ' + from.name, 'Rientro di ' + mkNm(x), `Come richiesto, ${mkNm(x)} torna da voi a gennaio.`);
  return mkNm(x) + ' rientra';
}
