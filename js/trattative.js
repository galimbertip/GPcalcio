/* GPverse · Novanta — trattative a fasi, clausole stile FM e rapporti fra club (V.0.89.0)
   Le fasi: sondaggio (com'è la situazione, quanto vogliono, se lo prestano), offerta, la società che a volte si prende
   una settimana per pensarci, l'accordo, il contratto con il procuratore, un altro club che si inserisce all'ultimo
   («ultima chance»), le visite mediche e il deposito. Le clausole: tra le società (bonus a presenze, a gol, a obiettivo,
   percentuale sul plusvalore, diritto di prelazione, contributo all'ingaggio nei prestiti, minutaggio garantito con
   penale, opzione di prolungamento) e nei contratti (bonus a presenza e a gol, bonus obiettivo, aumenti annui, aumento
   con la promozione e taglio con la retrocessione, clausola rescissoria anche solo per l'estero, opzione di rinnovo del
   club, bonus fedeltà). I rapporti fra club: tra rivali storici quasi non si tratta, tra società affiliate o della
   stessa proprietà è più facile, e ogni affare (o sgarbo) lascia il segno.
   Tutte le modalità: DS e presidente, allenatore (il DS che compra per te), calciatore, procuratore. */

/* ---------- rapporti fra club ---------- */
function crKey(a, b) { return a < b ? a + '-' + b : b + '-' + a; }
function crSame(A, B) {
  if (!A || !B) return false;
  if (A.affil === B.id || B.affil === A.id || A.parent === B.id || B.parent === A.id) return true;
  return !!(A.own && B.own && A.own.sep && B.own.sep && A.own.n && A.own.n === B.own.n);
}
function crRel(a, b) {
  if (a == null || b == null || a < 0 || b < 0 || a === b) return 0;
  const A = club(a), B = club(b); if (!A || !B) return 0;
  let r = 0; const rl = typeof rivLevel === 'function' ? rivLevel(A, B) : 0;
  r -= [0, 12, 35, 60][rl] || 0;
  if (crSame(A, B)) r += 45;
  return clamp(r + ((S.crel || {})[crKey(a, b)] || 0), -100, 100);
}
function crAdd(a, b, d) { if (a == null || b == null || a < 0 || b < 0 || a === b || !S) return; S.crel = S.crel || {}; const k = crKey(a, b); S.crel[k] = clamp((S.crel[k] || 0) + d, -40, 40); }
function crLab(a, b) {
  const v = crRel(a, b), A = club(a), B = club(b), rl = A && B && typeof rivLevel === 'function' ? rivLevel(A, B) : 0;
  if (crSame(A, B)) return ['stessa proprietà o affiliate: si tratta in famiglia', 'ok-t'];
  if (v <= -50) return [(rl >= 2 ? 'rivali storici' : 'rapporti pessimi') + ': trattare è quasi impossibile', 'bad-t'];
  if (v <= -20) return [rl ? 'rivali: rapporti freddi, prezzi più alti' : 'rapporti freddi', 'warn-t'];
  if (v >= 35) return ['ottimi rapporti', 'ok-t'];
  if (v >= 15) return ['buoni rapporti', 'ok-t'];
  return ['rapporti normali', ''];
}
function crMul(a, b) { const v = crRel(a, b); return v <= -50 ? 1.5 : v <= -20 ? 1.15 : v >= 35 ? 0.9 : v >= 15 ? 0.95 : 1; }
function crBlock(a, b) { return crRel(a, b) <= -50 && R() < 0.85; }
function trMyCid() {
  if (S.mode === 'exec') { const m = typeof mkMine === 'function' ? mkMine() : null; if (m != null) return m; const p = typeof presCid === 'function' ? presCid() : null; if (p != null) return p; return S.exec && S.exec.job ? S.exec.job.clubId : null; }
  if (S.mode === 'coach') return S.coach && S.coach.job ? S.coach.job.clubId : null;
  return S.player && S.player.clubId != null ? S.player.clubId : null;
}

/* ---------- clausole: testi ---------- */
const TR_BT = { promo: 'se la squadra viene promossa', salv: 'se la squadra si salva' };
function clTxt(cl) {
  if (!cl) return '';
  const t = [];
  if (cl.bp) t.push(`bonus di ${eur(cl.bp.v)} dopo ${cl.bp.n} presenze`);
  if (cl.bg) t.push(`bonus di ${eur(cl.bg.v)} dopo ${cl.bg.n} gol`);
  if (cl.bt) t.push(`bonus di ${eur(cl.bt.v)} ${TR_BT[cl.bt.k] || ''}`);
  if (cl.pv) t.push(`${cl.pv}% sul plusvalore della futura rivendita`);
  if (cl.prl) t.push('diritto di prelazione');
  if (cl.ws != null && cl.ws < 100) t.push(`stipendio pagato al ${cl.ws}% da chi lo prende`);
  if (cl.gm) t.push('minutaggio garantito' + (cl.pen ? ` (penale ${eur(cl.pen)})` : ''));
  if (cl.opz) t.push(`opzione di prolungamento del prestito (${eur(cl.opz)})`);
  return t.join(' · ');
}
function ccTxt(cc) {
  if (!cc) return '';
  const t = [];
  if (cc.ba) t.push(`${eur(cc.ba)} a presenza`);
  if (cc.bgl) t.push(`${eur(cc.bgl)} a gol`);
  if (cc.bo) t.push(`bonus di ${eur(cc.bo.v)} ${TR_BT[cc.bo.k] || ''}`);
  if (cc.ai) t.push(`aumento del ${cc.ai}% a stagione`);
  if (cc.ap) t.push(`+${cc.ap}% con la promozione`);
  if (cc.rr) t.push(`-${cc.rr}% con la retrocessione`);
  if (cc.cr) t.push(`clausola rescissoria ${eur(cc.cr)}`);
  if (cc.crx) t.push(`clausola rescissoria per l'estero ${eur(cc.crx)}`);
  if (cc.opt) t.push('opzione di rinnovo di un anno a favore del club');
  if (cc.lb) t.push(`bonus fedeltà di ${eur(cc.lb)} a fine contratto`);
  return t.join(' · ');
}
const r100 = v => Math.round((v || 0) / 100) * 100, r500 = v => Math.round((v || 0) / 500) * 500;
function trClean(cl) {   // solo valori sensati
  if (!cl) return null; const o = {};
  if (cl.bp && cl.bp.n > 0 && cl.bp.v > 0) o.bp = { n: clamp(Math.round(cl.bp.n), 1, 200), v: r500(cl.bp.v) };
  if (cl.bg && cl.bg.n > 0 && cl.bg.v > 0) o.bg = { n: clamp(Math.round(cl.bg.n), 1, 100), v: r500(cl.bg.v) };
  if (cl.bt && TR_BT[cl.bt.k] && cl.bt.v > 0) o.bt = { k: cl.bt.k, v: r500(cl.bt.v) };
  if (cl.pv > 0) o.pv = clamp(Math.round(cl.pv), 1, 50);
  if (cl.prl) o.prl = 1;
  if (cl.ws != null && cl.ws < 100) o.ws = clamp(Math.round(cl.ws), 0, 100);
  if (cl.gm) { o.gm = 1; if (cl.pen > 0) o.pen = r500(cl.pen); }
  if (cl.opz > 0) o.opz = r500(cl.opz);
  return Object.keys(o).length ? o : null;
}
function ccClean(cc) {
  if (!cc) return null; const o = {};
  ['ba', 'bgl', 'lb', 'cr', 'crx'].forEach(k => { if (cc[k] > 0) o[k] = r100(cc[k]); });
  if (cc.bo && TR_BT[cc.bo.k] && cc.bo.v > 0) o.bo = { k: cc.bo.k, v: r100(cc.bo.v) };
  ['ai', 'ap', 'rr'].forEach(k => { if (cc[k] > 0) o[k] = clamp(Math.round(cc[k]), 1, 50); });
  if (cc.opt) o.opt = 1;
  return Object.keys(o).length ? o : null;
}

/* ---------- quanto valgono le clausole ---------- */
function trExpPres(x, cid) { const c = club(cid); if (!c) return 15; const d = x.ovr - c.str; return d > 1 ? 28 : d > -3 ? 18 : 8; }
function trExpGol(x, pres) { return pres * ({ A: 0.32, C: 0.1, D: 0.03, P: 0 })[x.ruolo]; }
function trPObj(k, cid) { const c = club(cid); if (!c) return 0.5; const d = c.str - TIERS[c.tier].base; return k === 'promo' ? (c.tier === 0 || c.nat ? 0.05 : clamp(0.15 + d / 25, 0.03, 0.6)) : clamp(0.7 + d / 25, 0.3, 0.97); }
// per la società che vende: quanto valgono (in euro di oggi) le clausole che le offri
function trClVal(n, x, V) {
  const cl = n.cl; if (!cl) return 0;
  const pres = trExpPres(x, n.buyer); let v = 0;
  if (cl.bp) v += cl.bp.v * clamp(pres * 1.6 / cl.bp.n, 0, 1) * 0.6;
  if (cl.bg) v += cl.bg.v * clamp(trExpGol(x, pres) * 1.6 / cl.bg.n, 0, 1) * 0.6;
  if (cl.bt) v += cl.bt.v * trPObj(cl.bt.k, n.buyer) * 0.6;
  if (cl.pv && n.f === 'def') v += cl.pv / 100 * V * 0.3;
  if (cl.prl && n.f === 'def') v += V * 0.03;
  if (cl.ws != null && LN_LOANS.includes(n.f)) v -= (100 - cl.ws) / 100 * plWage(x) * 0.8;
  if (cl.gm && LN_LOANS.includes(n.f)) v += V * 0.04 + (cl.pen || 0) * 0.4;
  if (cl.opz && n.f === 'pre') v += cl.opz * 0.4 - V * 0.03;
  return v;
}
// per il giocatore: quanto vale ogni anno il pacchetto di clausole (sopra l'ingaggio)
function trCcVal(c, x, cid) {
  const cc = c && c.cc; if (!cc) return 0;
  const w = c.w || plWage(x), pres = trExpPres(x, cid), y = c.y || 1, cl = club(cid); let v = 0;
  if (cc.ba) v += cc.ba * pres * 0.8;
  if (cc.bgl) v += cc.bgl * trExpGol(x, pres) * 0.7;
  if (cc.bo) v += cc.bo.v * trPObj(cc.bo.k, cid) * 0.6;
  if (cc.ai) v += w * cc.ai / 100 * (y - 1) / 2;
  if (cc.ap) v += w * cc.ap / 100 * trPObj('promo', cid) * 0.5;
  if (cc.rr) v -= w * cc.rr / 100 * (1 - trPObj('salv', cid)) * 0.8;
  if (cc.crx && cl && x.ovr >= cl.str) v += w * 0.04;
  if (cc.opt) v -= w * 0.04;
  if (cc.lb) v += cc.lb / y * 0.8;
  return v;
}

/* ---------- le richieste del procuratore sulle clausole ---------- */
function trRqKey(x, b) {
  const a = plEta(x);
  if (a <= 25 && x.pa >= (b.str || 40) + 4 && b.tier >= 1) return 'crx';
  if (a >= 30) return 'lb';
  if (x.ruolo === 'A') return 'bgl';
  return pick(['ba', 'ai']);
}
function trRqDef(k, n, x) {
  const w = n.want.w;
  return { ba: { ba: Math.max(100, r100(w / 60)) }, bgl: { bgl: Math.max(100, r100(w / 25)) }, crx: { crx: Math.round(mkValue(x) * 2.5 / 1000) * 1000 || 20000 }, ai: { ai: 5 }, lb: { lb: r100(w * 0.15) } }[k] || {};
}
const TR_RQ = { ba: 'un bonus a presenza', bgl: 'un bonus per ogni gol', crx: 'una clausola rescissoria per l\'estero', ai: 'un aumento a ogni stagione', lb: 'un bonus fedeltà a fine contratto' };
function trWantCl(n) { const x = DB.pl[n.pid], k = n.want && n.want.rq; return k && x ? { cc: trRqDef(k, n, x) } : {}; }

/* ---------- le clausole che propongono gli altri (cessioni, offerte da calciatore) ---------- */
function trAiCl(x, b, f) {
  if (R() > 0.35) return null; const V = mkValue(x, b.tier), o = {};
  if (f === 'def') { const r = R(); if (r < 0.4) o.bp = { n: pick([15, 20, 25, 30]), v: r500(V * rnd(0.08, 0.2)) }; else if (r < 0.65 && x.ruolo === 'A') o.bg = { n: pick([8, 10, 15]), v: r500(V * rnd(0.08, 0.2)) }; else o.bt = { k: b.tier > 0 && !b.nat && R() < 0.5 ? 'promo' : 'salv', v: r500(V * rnd(0.08, 0.18)) }; }
  else if (LN_LOANS.includes(f)) { if (R() < 0.5) { o.gm = 1; o.pen = r500(V * rnd(0.03, 0.08)); } else o.bp = { n: pick([10, 15, 20]), v: r500(V * rnd(0.04, 0.1)) }; }
  return trClean(o);
}
function trGenCc(tier, sal, o) {   // calciatore: le clausole che il club mette nel contratto
  if (tier > 4 || R() > 0.6) return null;
  const c = {}, r = R();
  if (r < 0.45) c.ba = Math.max(50, r100(sal / rnd(50, 90)));
  if (R() < 0.3) c.bgl = Math.max(100, r100(sal / rnd(20, 35)));
  if (R() < 0.25) c.bo = { k: tier > 0 && R() < 0.5 ? 'promo' : 'salv', v: r100(sal * rnd(0.08, 0.2)) };
  if (R() < 0.2) c.ai = pick([3, 5]);
  if (R() < 0.15 && tier > 0) { c.ap = pick([10, 20]); c.rr = pick([10, 20, 30]); }
  if (R() < 0.18 && o && o.years >= 2) c.opt = 1;
  return ccClean(c);
}

/* ---------- DS: sondaggio ---------- */
function mkProbe(id) {
  const x = DB.pl[id], mine = mkMine(); if (!x || mine == null) return '';
  if (x.cl < 0) return 'È svincolato: basta contattare il procuratore';
  if (x.cl === mine) return 'È già nostro';
  const m = MK(); m.pb = m.pb || {}; const q = m.pb[id];
  if (q && mkNow() - q.at < 6) return q.due > mkNow() ? 'Hai già chiesto informazioni: risposta in settimana' : 'Hai già fatto un sondaggio da poco';
  m.pb[id] = { at: mkNow(), due: mkNow() + 1, cl: x.cl };
  return `Telefonata ${lwA(club(x.cl).name, 'al')}: chiedi com'è la situazione di ${x.cognome}. Risposta la settimana prossima.`;
}
function trProbeWeek() {
  const m = MK(), mine = mkMine(); if (!m.pb || mine == null) return;
  for (const id in m.pb) {
    const q = m.pb[id]; if (q.done || q.due > mkNow()) continue; q.done = 1;
    const x = DB.pl[id]; if (!x || x.cl !== q.cl || x.cl < 0) continue;
    const s = club(x.cl), rk = plRank(x), rel = crRel(mine, s.id), tra = S.exec.attrs.tra || 10;
    let V = mkValue(x) * (rk === 'tit' ? 1.15 : rk === 'rot' ? 1 : 0.8) * crMul(s.id, mine);
    const gem = plEta(x) <= 21 && x.pa >= s.str + 6 && !s.nat; if (gem) V *= 1.4;
    const err = clamp(0.3 - tra / 80, 0.06, 0.25), lo = r500(V * (1 - err)), hi = r500(V * (1 + err));
    const sale = !s.nat && rosterOf(s.id).filter(y => y.ruolo === x.ruolo).length > XI_N[x.ruolo] + 2;
    let t;
    if (rel <= -50) t = `${s.name}: «Con voi? Lo sapete come la pensano i nostri tifosi. Non se ne parla.» Tra le due società non si tratta (${crLab(mine, s.id)[0]}).`;
    else if (gem && x.pa >= s.str + 12) t = `${s.name}: «${x.cognome} è il gioiello del vivaio: non è in vendita.» Forse tra qualche anno.`;
    else {
      const loan = rk !== 'tit' || plEta(x) <= 21;
      t = `${s.name} risponde sul conto di ${mkNm(x)} (${RANK_T[rk]} da loro, contratto per altre ${x.ct} ${x.ct > 1 ? 'stagioni' : 'stagione'}).\n` +
        `• Situazione: ${rk === 'tit' ? 'per loro è importante, lo lasciano partire solo per una cifra seria' : sale ? 'sono disposti ad ascoltare offerte' : 'non è sul mercato, ma se ne può parlare'}.\n` +
        `• Prezzo indicativo: tra ${eur(lo)} e ${eur(hi)}${tra < 9 ? ' (sulle cifre il tuo fiuto è ancora approssimativo)' : ''}.\n` +
        `• Prestito: ${loan ? (rk === 'tit' ? 'solo con obbligo di riscatto' : 'disponibili, anche secco') : 'no'}.\n` +
        `• Preferenze: ${x.cr ? 'c\'è una clausola rescissoria di ' + eur(x.cr) + '; ' : ''}${plEta(x) <= 23 ? 'gradirebbero una percentuale sulla rivendita o sul plusvalore' : 'meglio tutto subito che a rate'}.\n` +
        `• Rapporti tra le società: ${crLab(mine, s.id)[0]}.`;
      q.ok = 1; crAdd(mine, s.id, 1);
    }
    addMsg('Sondaggio — ' + s.name, 'Sondaggio per ' + mkNm(x), t);
  }
  for (const id in m.pb) if (mkNow() - m.pb[id].at > 20) delete m.pb[id];
}

/* ---------- DS: le fasi dentro la trattativa ---------- */
{ const _st = mkStart; mkStart = function (pid, kind, t) {
    if (t && t.cl) t.cl = trClean(t.cl);
    const r = _st.apply(this, arguments);
    if (!r) { const n = mkOpenFor(pid), q = MK().pb && MK().pb[pid];
      if (n && q && q.ok && mkNow() - q.at <= 10) { n.k = clamp(n.k, 0.95, 1.04); n.pat += 1; n.probe = 1; } }
    return r; }; }
{ const _tt = mkTermsTxt; mkTermsTxt = function (n) { const a = _tt.apply(this, arguments), b = n && n.cl ? clTxt(n.cl) : ''; return b ? a + ' · ' + b : a; }; }
{ const _ct = mkContrTxt; mkContrTxt = function (c) { const a = _ct.apply(this, arguments), b = c && c.cc ? ccTxt(c.cc) : ''; return b ? a + ' · ' + b : a; }; }
{ const _w = mkWant; mkWant = function (n) {
    const w = _w.apply(this, arguments), x = DB.pl[n.pid], b = club(n.buyer);
    if (x && b && !w.refuse && b.tier <= 4 && !LN_LOANS.includes(n.f) && R() < 0.45) w.rq = trRqKey(x, b);
    return w; }; }
{ const _wt = mkWantTxt; mkWantTxt = function (n) { const t = _wt.apply(this, arguments), k = n.want && n.want.rq; return k && !n.want.refuse ? t.replace(/\. Fai la tua proposta/, `, e vuole anche ${TR_RQ[k]}. Fai la tua proposta`) : t; }; }
// la società che vende: rivali che non trattano, a volte una settimana per pensarci
{ const _cr = mkClubResp; mkClubResp = function (n, x) {
    const s = club(n.seller), now = mkNow();
    if (n.rnd === 0 && crRel(n.seller, n.buyer) <= -50 && R() < 0.8) {
      n.rnd++; n.st = 'ko'; n.end = now; crAdd(n.seller, n.buyer, -2);
      return mkPost(n, 'Niente da fare per ' + mkNm(x), `${s.name}: «A voi? Non scherziamo.» Tra le due società non si tratta: ${crLab(n.buyer, n.seller)[0]}.`, false);
    }
    const rk = plRank(x);
    if (!n.think && n.rnd === 0 && (rk === 'tit' || n.fee >= 500000) && R() < 0.4) {
      n.think = 1; n.due = now + 1;
      return mkPost(n, s.name + ' ci pensa: ' + mkNm(x), `${s.name} ha ricevuto l'offerta (${mkTermsTxt(n)}) e si prende una settimana: ne parlano con l'allenatore e con la proprietà.`, false);
    }
    const blk0 = MK().blk[x.id];
    const r = _cr.apply(this, arguments);
    if (n.st === 'ko' && MK().blk[x.id] !== blk0) crAdd(n.seller, n.buyer, -6);   // offerte da offesa: i rapporti si raffreddano
    return r; }; }
// il procuratore: le clausole chieste, e a volte un altro club che si inserisce
function trRivalPick(n, x) {
  const b = club(n.buyer), o = x.ovr;
  const l = S.clubs.filter(c => c.id !== n.buyer && c.id !== n.seller && c.parent == null && !c.nat === !b.nat && Math.abs(c.tier - b.tier) <= 1 && c.str >= o - 5 && c.str <= o + 6 && lgLive(c) && mkSess(c.tier).open && rosterOf(c.id).length < 28);
  return l.length ? pick(l) : null;
}
{ const _pr = mkPlResp; mkPlResp = function (n, x) {
    const c = n.offer;
    if (n.kind === 'buy' && !n.rvx && n.f !== 'pz' && club(n.buyer).tier <= 5 && R() < (x.ovr >= club(n.buyer).str ? 0.15 : 0.08)) {
      const rv = trRivalPick(n, x);
      if (rv) {
        const w = r100(Math.max(n.want.w, c ? c.w : 0) * rnd(1.08, 1.2));
        n.rvx = { cl: rv.id, w }; n.want.w = Math.max(n.want.w, w); n.last = 1; n.turn = 'me'; n.due = mkNow();
        return mkPost(n, 'Si inserisce ' + rv.name + ': ' + mkNm(x), `Prima di rispondere, il procuratore di ${mkNm(x)} ti avvisa: ${rv.name} (${lgName(rv)}) offre ${eur(w)} l'anno. È la tua ultima occasione: se non arrivi almeno lì, ${x.cognome} firma con loro.`, true);
      }
    }
    const lost = n.last && n.rvx && c && c.w + (c.bf || 0) / (c.y || 1) + (typeof trCcVal === 'function' ? trCcVal(c, x, n.buyer) : 0) < n.rvx.w * 0.97;
    const r = lost ? (n.st = 'pl') : _pr.apply(this, arguments);
    if (n.last && n.st !== 'ok' && n.st !== 'med' && n.rvx) {   // ultima chance persa: va dall'altra parte
      const rv = club(n.rvx.cl); n.st = 'ko'; n.end = mkNow();
      if (rv && x.cl === n.seller) { const fee = n.f === 'def' ? n.fee : 0; dbMove(x, rv.id, fee ? 'acquisto' : 'firma', fee); x.w = n.rvx.w; x.ct = n.want.y; }
      mkPost(n, mkNm(x) + ' firma con ' + (rv ? rv.name : 'un altro club'), `Non hai pareggiato l'offerta: ${mkNm(x)} ha scelto ${rv ? rv.name : 'l\'altra società'}.`, false);
    }
    return r; }; }
// visite mediche prima del deposito
{ const _dn = mkDone; mkDone = function (n, x) {
    if (n.kind === 'buy' && n.f !== 'pz' && !n.medOk && n.st !== 'med') {
      n.st = 'med'; n.turn = 'them'; n.due = mkNow() + 1; n.la = mkNow();
      mkPost(n, 'Visite mediche per ' + mkNm(x), `Accordo su tutto: ${mkNm(x)} è atteso per le visite mediche. Se va tutto bene, si firma e si deposita il contratto in Lega.`, false);
      return 'Accordo raggiunto: ora le visite mediche';
    }
    const r = _dn.apply(this, arguments);
    if (n.st === 'ok') trRegister(n, x);
    return r; }; }
const TR_MED = ['una vecchia lesione al menisco', 'una tendinopatia al ginocchio mai risolta', 'un problema alla caviglia operata due anni fa', 'una pubalgia che si porta dietro da mesi'];
function trMedWeek() {
  const now = mkNow();
  for (const n of MK().neg) {
    if (n.st !== 'med' || n.due > now) continue;
    const x = DB.pl[n.pid];
    if (!x || (n.f !== 'sv' && x.cl !== n.seller)) { n.st = 'ko'; n.end = now; mkPost(n, 'Trattativa saltata: ' + mkWho(n), 'Il giocatore non è più disponibile.', false); continue; }
    const pr = 0.05 + (plEta(x) >= 30 ? 0.05 : 0) + (x.ovr >= 60 ? 0.02 : 0);
    if (R() < pr) { n.st = 'medko'; n.turn = 'me'; n.due = now; n.medP = pick(TR_MED);
      mkPost(n, 'Visite mediche: c\'è un problema (' + mkNm(x) + ')', `Lo staff medico ha trovato ${n.medP}. Niente che gli impedisca di giocare adesso, ma il rischio è che nel tempo renda meno. Puoi firmare lo stesso, chiedere uno sconto o lasciar perdere.`, true);
      continue; }
    n.medOk = 1; n.log.push(`${seasonLabel(S.season)} sett. ${S.week}: visite mediche superate`);
    mkDone(n, x);
  }
}
{ const _tk = mkTick; mkTick = function () { if (MK().neg) trMedWeek(); return _tk.apply(this, arguments); }; }
{ const _a = mkAct; mkAct = function (id, act, data) {
    const n = mkNeg(id);
    if (n && n.st === 'medko' && n.turn === 'me') {
      const x = DB.pl[n.pid]; n.la = mkNow();
      if (act === 'medok') { n.medOk = 1; x.pa = Math.max(x.ovr, x.pa - 3); n.medRisk = 1; return mkDone(n, x) || 'Firmato'; }
      if (act === 'medsc') {
        if (n.medsc) return 'Lo sconto l\'hai già chiesto';
        n.medsc = 1;
        if (n.fee > 0 && R() < 0.6) { n.fee = r500(n.fee * 0.8); n.medOk = 1; x.pa = Math.max(x.ovr, x.pa - 3); n.medRisk = 1; mkPost(n, 'Sconto accettato: ' + mkNm(x), `${club(n.seller).name} accetta di scendere a ${eur(n.fee)} per via delle visite.`, null); return mkDone(n, x) || 'Firmato con lo sconto'; }
        mkPost(n, 'Niente sconto per ' + mkNm(x), `${club(n.seller).name} non scende: «Il ragazzo sta bene, i nostri medici non hanno mai visto niente.» Firma o lascia perdere.`, true); return 'Non scendono';
      }
      if (act === 'drop') { n.st = 'ko'; n.end = mkNow(); mkPost(n, 'Hai lasciato perdere: ' + mkNm(x), 'Visite non superate: trattativa chiusa da te.', null); return 'Trattativa chiusa'; }
    }
    return _a.apply(this, arguments); }; }
// accordo fatto: clausole sul giocatore
function trBz(cl, by, to) { const z = []; if (cl.bp) z.push({ k: 'bp', n: cl.bp.n, v: cl.bp.v, by, to, acc: 0 }); if (cl.bg) z.push({ k: 'bg', n: cl.bg.n, v: cl.bg.v, by, to, acc: 0 }); if (cl.bt) z.push({ k: 'bt', ob: cl.bt.k, v: cl.bt.v, by, to }); return z; }
function trRegister(n, x) {
  const mine = mkMine(), cl = n.cl, c = n.offer;
  if (c && c.cc) x.cc = Object.assign({}, c.cc, { s0: S.season });
  if (n.kind === 'buy' && n.seller >= 0) {
    crAdd(n.buyer, n.seller, 4);
    if (cl) {
      const z = trBz(cl, n.buyer, n.seller);
      if (z.length) x.bz = (x.bz || []).concat(z);
      if (n.f === 'def' && cl.pv) x.pv = [n.seller, cl.pv, n.fee || 0];
      if (n.f === 'def' && cl.prl) x.prl = n.seller;
      if (x.ln) { if (cl.ws != null) x.ln.ws = cl.ws; if (cl.gm) { x.gm = 1; if (cl.pen) x.ln.pen = cl.pen; } if (cl.opz && n.f === 'pre') x.ln.opz = cl.opz; }
    }
  }
  if (n.medRisk) x.medR = 1;
}
// cessioni: prelazione, plusvalore, bonus a nostro favore
{ const _sa = mkSellAccept; mkSellAccept = function (n, x) {
    const mine = mkMine(), loan = n.f !== 'def';
    if (!loan && x.prl != null && x.prl !== n.buyer && x.prl >= 0 && club(x.prl) && x.ovr >= club(x.prl).str - 5 && R() < 0.5) {
      const p = club(x.prl); n.buyer = p.id;
      addMsg('Segreteria — ' + club(mine).name, 'Diritto di prelazione: ' + mkNm(x), `${p.name} esercita il diritto di prelazione: pareggia l'offerta (${eur(n.fee)}) e ${mkNm(x)} va da loro.`);
    }
    const pv = x.pv, bz0 = (x.bz || []).length;
    const r = _sa.apply(this, arguments);
    if (n.st === 'ok') {
      crAdd(mine, n.buyer, 4);
      if (!loan && pv && pv[0] !== n.buyer && pv[0] >= 0 && club(pv[0])) { const q = r500(Math.max(0, (n.fee || 0) - pv[2]) * pv[1] / 100); if (q > 0) { mkBudget().tr -= q; addMsg('Segreteria — ' + club(mine).name, 'Plusvalore: ' + mkNm(x), `Va ${lwA(club(pv[0]).name, 'al')} il ${pv[1]}% del plusvalore (${eur(q)}): l'avevamo pagato ${eur(pv[2])}, l'abbiamo venduto a ${eur(n.fee)}.`); } }
      if (!loan) { delete x.pv; delete x.prl; }
      if (n.cl) { const z = trBz(n.cl, n.buyer, mine); if (z.length) x.bz = (x.bz || []).slice(0, bz0).concat(z);
        if (loan && x.ln && n.cl.pen) x.ln.pen = n.cl.pen; }
    }
    return r; }; }
{ const _rc = lwExecRecall; lwExecRecall = function (id) { const x = DB.pl[id], from = x && x.cl; const r = _rc.apply(this, arguments); if (x && from != null && x.cl !== from) crAdd(mkMine(), from, -8); return r; }; }

/* ---------- bonus che maturano (tutte le società: paga o incassa chi tratta da DS, il procuratore ci guadagna) ---------- */
function trProg(z, x) {   // presenze e gol accumulati dal giorno del trasferimento
  const s = psSeason(x) || [S.season, 0, 0];
  if (z.ss !== S.season) { z.ss = S.season; z.lp = z.lp == null ? s[1] : 0; z.lg = z.lg == null ? s[2] : 0; }
  const dp = Math.max(0, s[1] - z.lp), dg = Math.max(0, s[2] - z.lg); z.lp = s[1]; z.lg = s[2];
  return [dp, dg];
}
function trBonusWeek(cids) {
  if (!DB) return; const mine = cids[0];
  for (const x of cids.flatMap(c => rosterOf(c))) {
    if (x.bz && x.bz.length) {
      x.bz = x.bz.filter(z => {
        if (x.cl !== z.by) return false;          // è andato via: il bonus decade
        if (z.k === 'bt') return true;            // a fine stagione
        const [dp, dg] = trProg(z, x); z.acc += z.k === 'bp' ? dp : dg;
        if (z.acc < z.n) return true;
        if (z.by === mine && mine != null) { mkBudget().tr -= z.v; addMsg('Segreteria — ' + club(mine).name, 'Bonus maturato: ' + mkNm(x), `${mkNm(x)} è arrivato a ${z.n} ${z.k === 'bp' ? 'presenze' : 'gol'} con noi: ${lwA(club(z.to).name, 'al')} vanno ${eur(z.v)}, come da contratto.`); }
        else if (z.to === mine && mine != null) { mkBudget().tr += z.v; addMsg('Segreteria — ' + club(mine).name, 'Bonus incassato: ' + mkNm(x), `${mkNm(x)} ha fatto ${z.n} ${z.k === 'bp' ? 'presenze' : 'gol'} con ${lwA(club(z.by).name, 'il')}: ci spettano ${eur(z.v)}, già nel budget.`); }
        return false;
      });
      if (!x.bz.length) delete x.bz;
    }
    if (x.cc && (x.cc.ba || x.cc.bgl) && x.cl === mine) {
      const z = x.cc.pg || (x.cc.pg = {}); const [dp, dg] = trProg(z, x), v = dp * (x.cc.ba || 0) + dg * (x.cc.bgl || 0);
      if (v > 0) { mkBudget().tr -= v; const m = MK(); m.ccP = m.ccP && m.ccP.s === S.season ? m.ccP : { s: S.season, v: 0 }; m.ccP.v += v; }
    }
  }
}
// i bonus sui giocatori della tua squadra che sono in giro (ceduti con bonus)
function trBonusOut(mine) {
  if (!DB || mine == null) return [];
  const l = []; for (const id in DB.pl) { const x = DB.pl[id]; if (x.bz && x.bz.some(z => z.to === mine) && x.cl >= 0) l.push(x.cl); }
  return [...new Set(l)];
}
function trDsWeek() {
  const mine = mkMine(); if (mine == null || !dbOn()) return;
  trProbeWeek();
  trBonusWeek([mine].concat(trBonusOut(mine).filter(c => c !== mine)));
  const w = S.week;
  if (w === 34) trOptAsk(mine);
}
function trOptAsk(mine) {
  rosterOf(mine).forEach(x => {
    if (x.cc && x.cc.opt && x.ct <= 1 && !x.ln) addMsg('Segreteria — ' + club(mine).name, 'Opzione di rinnovo: ' + mkNm(x), `Il contratto di ${mkNm(x)} scade a giugno, ma c'è l'opzione di rinnovo di un anno a nostro favore (stesso ingaggio, ${eur(plWage(x))}). La esercitiamo?`, { type: 'mkopt', state: 'open', pid: x.id, exp: END_WEEK });
    if (x.ln && x.ln.opz && x.ln.o !== mine && x.ln.u === S.season && !x.ln.ob) addMsg('Segreteria — ' + club(mine).name, 'Prolungare il prestito di ' + mkNm(x) + '?', `Il prestito di ${mkNm(x)} ${lwA(club(x.ln.o).name, 'dal')} finisce a giugno. Con l'opzione possiamo tenerlo un'altra stagione pagando ${eur(x.ln.opz)}.`, { type: 'mkopz', state: 'open', pid: x.id, exp: END_WEEK });
  });
}
{ const _ew = mkExecWeek; mkExecWeek = function () { const r = _ew.apply(this, arguments); try { trDsWeek(); } catch (e) { console.warn(e); } return r; }; }
// fine stagione: bonus obiettivo, aumenti, penali del minutaggio, bonus fedeltà
function trDsSeasonEnd() {
  const mine = mkMine(); if (mine == null || !DB) return;
  const out = [], bud = mkBudget(), zone = lnZone(mine), promo = lnCondMet({ k: 'promo' }, mine), salv = lnCondMet({ k: 'salv' }, mine), down = zone === 'zone-dn';
  for (const id in DB.pl) {
    const x = DB.pl[id];
    if (x.bz) x.bz = x.bz.filter(z => z.k !== 'bt' ? true : trBtPay(z, x, mine, out));
    if (x.bz && !x.bz.length) delete x.bz;
    if (x.cl !== mine) continue;
    const cc = x.cc;
    if (cc) {
      if (cc.bo && ((cc.bo.k === 'promo' && promo) || (cc.bo.k === 'salv' && salv))) { bud.tr -= cc.bo.v; out.push(`${mkNm(x)}: bonus ${cc.bo.k === 'promo' ? 'promozione' : 'salvezza'} ${eur(cc.bo.v)}`); }
      if (x.ct > 1) {
        const w0 = plWage(x); let w = w0;
        if (cc.ai) w *= 1 + cc.ai / 100;
        if (cc.ap && promo) w *= 1 + cc.ap / 100;
        if (cc.rr && down) w *= 1 - cc.rr / 100;
        if (Math.round(w) !== Math.round(w0)) { x.w = r100(w); out.push(`${mkNm(x)}: ingaggio da ${eur(w0)} a ${eur(x.w)}${cc.rr && down ? ' (taglio per la retrocessione)' : cc.ap && promo ? ' (aumento per la promozione)' : ' (aumento annuo)'}`); }
      }
      if (cc.lb && x.ct <= 1) { bud.tr -= cc.lb; out.push(`${mkNm(x)}: bonus fedeltà di fine contratto ${eur(cc.lb)}`); delete cc.lb; }
    }
    if (x.ln && x.ln.o !== mine && x.ln.pen && x.gm) { const g = lwGames(mine), ss = psSeason(x); if (g >= 10 && (ss ? ss[1] : 0) < g * 0.5) { bud.tr -= x.ln.pen; out.push(`${mkNm(x)}: minutaggio garantito non rispettato (${ss ? ss[1] : 0} presenze su ${g}), penale di ${eur(x.ln.pen)} ${lwA(club(x.ln.o).name, 'al')}`); } }
  }
  // i nostri giocatori in prestito con minutaggio garantito: la penale ce la pagano
  for (const id in DB.pl) { const x = DB.pl[id]; if (x.ln && x.ln.o === mine && x.cl !== mine && x.cl >= 0 && x.ln.pen && x.gm) { const g = lwGames(x.cl), ss = psSeason(x); if (g >= 10 && (ss ? ss[1] : 0) < g * 0.5) { bud.tr += x.ln.pen; out.push(`${mkNm(x)}: ${lwA(club(x.cl).name, 'il')} non l'ha fatto giocare abbastanza, incassiamo la penale di ${eur(x.ln.pen)}`); } } }
  const cp = MK().ccP; if (cp && cp.s === S.season && cp.v > 0) out.push(`Bonus a presenze e gol pagati ai nostri giocatori in stagione: ${eur(Math.round(cp.v))}`);
  if (out.length) addMsg('Segreteria — ' + club(mine).name, 'Clausole: il conto di fine stagione', out.join('\n'));
}
function trBtPay(z, x, mine, out) {   // bonus obiettivo tra società: si decide a fine stagione, una volta sola
  if (x.cl !== z.by) return false;
  if (!lnCondMet({ k: z.ob }, z.by)) { z.age = (z.age || 0) + 1; return z.age < 2; }   // vale per due stagioni
  if (z.by === mine) { mkBudget().tr -= z.v; out.push(`${mkNm(x)}: bonus (${TR_BT[z.ob]}) ${lwA(club(z.to).name, 'al')}, ${eur(z.v)}`); }
  else if (z.to === mine) { mkBudget().tr += z.v; out.push(`${mkNm(x)}: ${lwA(club(z.by).name, 'il')} ci paga il bonus (${TR_BT[z.ob]}), ${eur(z.v)}`); }
  return false;
}
{ const _se = mkSeasonEnd; mkSeasonEnd = function () { try { trDsSeasonEnd(); } catch (e) { console.warn(e); } return _se.apply(this, arguments); }; }

/* ---------- calciatore: clausole nel tuo contratto, rivali e clausola rescissoria ---------- */
if (typeof addMsg === 'function') { const _am = addMsg; addMsg = function (from, title, body, extra) {
  try {
    const o = extra && extra.type === 'offer' && extra.offer;
    if (o && (o.kind === 'senior' || o.kind === 'renew') && !o.loan && S.player && (!S.mode || S.mode === 'player') && o.salary) {
      if (o.cc === undefined) { const c = club(o.clubId); o.cc = c ? trGenCc(c.nat ? 1 : c.tier, o.salary, o) : null; }
      if (o.cc) body = (body || '') + `\n\nClausole del contratto: ${ccTxt(o.cc)}.`;
    }
  } catch (e) { }
  return _am.call(this, from, title, body, extra); }; }
if (typeof acceptOffer === 'function') { const _ao = acceptOffer; acceptOffer = function (id) {
  const m = S.msgs.find(z => z.id === id);
  if (m && m.state === 'open' && (m.type === 'mkopt' || m.type === 'mkopz')) return trOptAccept(m, true);
  const o = m && m.type === 'offer' && m.state === 'open' ? m.offer : null;
  const r = _ao.apply(this, arguments), p = S.player;
  if (o && m.state === 'accepted' && o.cc && !o.loan && p && p.contract) {
    if (o.pz) { if (p.pre) p.pre.cc = Object.assign({}, o.cc); }
    else if (o.kind === 'renew' || p.clubId === o.clubId) { const c = myClub(); p.contract.cc = Object.assign({}, o.cc, { s0: S.season, t0s: S.season, t0: c ? c.tier : null, lp: (S.ss && S.ss.pres) || 0, lg: (S.ss && S.ss.gol) || 0, earn: 0 }); }
  } else if (o && m.state === 'accepted' && !o.loan && p && p.contract && o.kind !== 'youth' && (o.kind === 'renew' || p.clubId === o.clubId)) delete p.contract.cc;
  return r; }; }
if (typeof declineOffer === 'function') { const _do = declineOffer; declineOffer = function (id) {
  const m = S.msgs.find(z => z.id === id);
  if (m && m.state === 'open' && (m.type === 'mkopt' || m.type === 'mkopz')) return trOptAccept(m, false);
  return _do.apply(this, arguments); }; }
function trOptAccept(m, yes) {
  const x = DB && DB.pl[m.pid]; m.state = yes ? 'accepted' : 'declined'; if (!x) return '';
  if (m.type === 'mkopt') { if (yes && x.cc) { x.ct += 1; delete x.cc.opt; } return yes ? `Opzione esercitata: ${mkNm(x)} resta un'altra stagione` : 'Lasciamo scadere il contratto'; }
  if (yes && x.ln) { if (x.ln.opz > mkBudget().tr) { m.state = 'open'; return 'Il budget non basta'; } mkBudget().tr -= x.ln.opz; x.ln.u += 1; delete x.ln.opz; return `Prestito di ${mkNm(x)} prolungato di una stagione`; }
  return yes ? '' : 'Il prestito finisce a giugno';
}
// le clausole che chiedi trattando (bonus, rescissoria, aumento annuo, togliere l'opzione)
const TR_PCL = [['ba', 'Bonus a presenza'], ['bgl', 'Bonus per ogni gol'], ['cr', 'Clausola rescissoria'], ['crx', 'Clausola rescissoria per l\'estero'], ['ai', 'Aumento del 5% a stagione'], ['nopt', 'Niente opzione di rinnovo per il club']];
if (typeof pNegotiate === 'function') { const _pn = pNegotiate; pNegotiate = function (mid, ask, years, cl) {
  const r = _pn.apply(this, arguments), l = MK().pn;
  if (cl && cl.length && l && l.length && l[l.length - 1].mid === mid) l[l.length - 1].cl = cl.slice(0, 6);
  return r; }; }
if (typeof pNegTick === 'function') { const _pt = pNegTick; pNegTick = function () {
  const l = (MK().pn || []).filter(q => q.due <= mkNow() && q.cl), id0 = S.nextMsgId || Math.max(0, ...S.msgs.map(m => m.id));
  const m0 = new Map(l.map(q => [q, S.msgs.find(z => z.id === q.mid)]));
  const r = _pt.apply(this, arguments);
  l.forEach(q => {
    const old = m0.get(q); if (!old || !old.offer) return;
    const nm = S.msgs.filter(z => z.id > id0 && z.type === 'offer' && z.offer && z.offer.clubId === old.offer.clubId && z.state === 'open').pop(); if (!nm) return;
    const o = nm.offer, k = o.k || 1, cc = Object.assign({}, o.cc || {}), yes = [], no = [], sal = o.salary, V = typeof pValue === 'function' ? pValue() : sal * 2;
    q.cl.forEach(c => {
      if (c !== 'nopt' && cc[c]) return;   // c'era già
      const ok = R() < clamp(0.4 + (typeof agentQ === 'function' ? agentQ() : 0) / 40 + (k - 1) * 2 + (S.player.rep || 0) / 400, 0.1, 0.9), lab = (TR_PCL.find(z => z[0] === c) || [c, c])[1].toLowerCase();
      if (!ok) { no.push(lab); return; }
      if (c === 'ba') cc.ba = Math.max(cc.ba || 0, Math.max(50, r100(sal / 60)));
      else if (c === 'bgl') cc.bgl = Math.max(cc.bgl || 0, Math.max(100, r100(sal / 25)));
      else if (c === 'cr') cc.cr = Math.round(V * rnd(2, 3.5) / 1000) * 1000 || 50000;
      else if (c === 'crx') cc.crx = Math.round(V * rnd(1.4, 2.2) / 1000) * 1000 || 30000;
      else if (c === 'ai') cc.ai = 5;
      else if (c === 'nopt') delete cc.opt;
      yes.push(lab);
    });
    o.cc = ccClean(cc);
    if (yes.length || no.length) nm.body += `\n\nSulle clausole che hai chiesto: ${yes.length ? 'sì a ' + yes.join(', ') : ''}${yes.length && no.length ? '; ' : ''}${no.length ? 'no a ' + no.join(', ') : ''}.` + (o.cc ? `\nClausole del contratto ora: ${ccTxt(o.cc)}.` : '');
  });
  return r; }; }
// la tua società e i rivali; la clausola rescissoria che un club paga per te
if (typeof pTransferOffer === 'function') { const _to = pTransferOffer; pTransferOffer = function (x, years, sal) {
  const p = S.player, c = myClub(), cc = p.contract && p.contract.cc;
  const cr = cc ? (cc.crx && x.nat ? Math.min(cc.crx, cc.cr || Infinity) : cc.cr) : 0;
  if (c && cr && cr <= pValue() * 1.8 && R() < 0.6 && !S.msgs.some(m => m.type === 'offer' && m.state === 'open' && m.offer.clubId === x.id)) {
    addMsg('Direttore sportivo — ' + x.name, x.name + ' paga la tua clausola',
      `${x.name} (${lgName(x)}) ha depositato la clausola rescissoria (${eur(cr)}): ${c.name} non può opporsi. Ora tocca a te: ti offrono ${years} ${years > 1 ? 'anni' : 'anno'} a ${eur(sal)} a stagione.`,
      { type: 'offer', state: 'open', offer: { clubId: x.id, kind: 'senior', years, salary: sal, fee: cr, from: c.id, k: rnd(1, 1.12), clau: 1 }, exp: S.week + 3 });
    return;
  }
  if (c && crRel(x.id, c.id) <= -50 && R() < 0.75) {
    if (mkNow() - (MK().rejW || -99) < 6) return; MK().rejW = mkNow();
    addMsg('Direttore sportivo — ' + c.name, 'Ai rivali mai', `${x.name} si è fatto avanti per te, ma alla società non vogliono neanche sentirli: ${crLab(c.id, x.id)[0]}. Per andare lì servirebbe una clausola rescissoria.`);
    return;
  }
  return _to.apply(this, arguments); }; }
// i soldi dei bonus e gli effetti di fine stagione
function trPlWeek() {
  const p = S.player, ct = p && p.contract, cc = ct && ct.cc; if (!cc || p.status !== 'senior' || !S.ss) return;
  const c = myClub(); if (c && (cc.t0s !== S.season)) { cc.t0s = S.season; cc.t0 = c.tier; cc.lp = S.ss.pres || 0; cc.lg = S.ss.gol || 0; cc.earn = 0; }
  if ((S.ss.pres || 0) < (cc.lp || 0)) cc.lp = 0; if ((S.ss.gol || 0) < (cc.lg || 0)) cc.lg = 0;   // stagione nuova: si riparte da zero
  if (p.loan) return;                       // in prestito i bonus non valgono (sono del contratto con la tua società)
  const dp = Math.max(0, (S.ss.pres || 0) - (cc.lp || 0)), dg = Math.max(0, (S.ss.gol || 0) - (cc.lg || 0));
  cc.lp = S.ss.pres || 0; cc.lg = S.ss.gol || 0;
  const v = dp * (cc.ba || 0) + dg * (cc.bgl || 0);
  if (v > 0) { p.money += v * (1 - (p.agent && p.agent.c ? p.agent.c / 100 : 0)); cc.earn = (cc.earn || 0) + v; }
}
if (typeof pMarketWeek === 'function') { const _pm = pMarketWeek; pMarketWeek = function () { const r = _pm.apply(this, arguments); try { if (!S.mode || S.mode === 'player') trPlWeek(); } catch (e) { console.warn(e); } return r; }; }
if (typeof playerJuly === 'function') { const _pj = playerJuly; playerJuly = function (late) {
  const p = S.player; if (!p || (S.mode && S.mode !== 'player')) return _pj.apply(this, arguments);
  const ct = p.contract, cc = ct && ct.cc, c = myClub(), out = [], pre = p.pre && p.pre.cc ? { cid: p.pre.clubId, cc: p.pre.cc } : null;
  if (cc && c && p.status === 'senior' && !ct.fresh && !p.loan) {
    const t0 = cc.t0 != null && cc.t0s === (late ? S.season - 1 : S.season) ? cc.t0 : c.tier, promo = c.tier < t0, down = c.tier > t0;
    if (cc.earn > 0) out.push(`bonus a presenze e gol della stagione: ${eur(Math.round(cc.earn))}`);
    if (cc.bo && ((cc.bo.k === 'promo' && promo) || (cc.bo.k === 'salv' && !down))) { p.money += cc.bo.v; out.push(`bonus ${cc.bo.k === 'promo' ? 'promozione' : 'salvezza'}: ${eur(cc.bo.v)}`); }
    if (ct.years === 1 && cc.opt && S.ss && (S.ss.pres || 0) >= 8 && R() < 0.75) { ct.years++; delete cc.opt; out.push(`la società ha esercitato l'opzione: il contratto si allunga di un anno`); }
    else if (ct.years === 1 && cc.lb) { p.money += cc.lb; out.push(`bonus fedeltà di fine contratto: ${eur(cc.lb)}`); delete cc.lb; }
    if (ct.years > 1) { const s0 = ct.salary; let s = s0; if (cc.ai) s *= 1 + cc.ai / 100; if (cc.ap && promo) s *= 1 + cc.ap / 100; if (cc.rr && down) s *= 1 - cc.rr / 100; s = r100(s); if (s !== s0) { ct.salary = s; out.push(`ingaggio da ${eur(s0)} a ${eur(s)}${cc.rr && down ? ' (taglio per la retrocessione)' : cc.ap && promo ? ' (aumento per la promozione)' : ' (aumento annuo)'}`); } }
    cc.earn = 0;
  }
  const r = _pj.apply(this, arguments);
  if (pre && p.contract && p.clubId === pre.cid && !p.contract.cc) p.contract.cc = Object.assign({}, pre.cc, { s0: S.season });
  if (out.length && c) addMsg('Segreteria — ' + c.name, 'Il tuo contratto: clausole di fine stagione', out.map(t => '• ' + t).join('\n'));
  return r; }; }

/* ---------- procuratore: rivali, clausole ottenute per gli assistiti, percentuale sui bonus ---------- */
if (typeof agyTry === 'function') { const _ag = agyTry; agyTry = function (p) {
  const a = AGY(), x = agyPl(p.id), d0 = a ? a.deals : 0, from = x ? x.cl : null;
  const r = _ag.apply(this, arguments);
  if (a && x && a.deals > d0 && x.cl !== from && x.cl >= 0) {
    const c = club(x.cl), q = clamp(a.rep / 60, 0.1, 0.9), cc = {};
    if (R() < 0.5 + q * 0.3) cc.ba = Math.max(50, r100(x.w / rnd(45, 80)));
    if (x.ruolo === 'A' || R() < 0.25) cc.bgl = Math.max(100, r100(x.w / rnd(18, 30)));
    if (R() < 0.3 + q * 0.3) cc.ai = pick([3, 5]);
    if (c.tier <= 3 && R() < 0.25 + q * 0.4) cc.crx = Math.round(mkValue(x) * rnd(1.6, 2.6) / 1000) * 1000;
    if (plEta(x) >= 29 && R() < 0.5) cc.lb = r100(x.w * rnd(0.1, 0.2));
    x.cc = ccClean(cc); if (from >= 0 && crRel(from, x.cl) > -50) crAdd(from, x.cl, 2);
    if (x.cc) addMsg('Agenzia', `Le clausole di ${x.cognome}`, `Nel contratto con ${c.name} hai strappato anche: ${ccTxt(x.cc)}.\nSui bonus che maturano prendi anche tu la tua percentuale.`);
  }
  return r; }; }
if (typeof agyWeek === 'function') { const _aw = agyWeek; agyWeek = function () {
  const r = _aw.apply(this, arguments);
  try { const a = AGY(); if (a && DB) a.cl.forEach(k => { const x = agyPl(k.id); if (!x || !x.cc || x.cl < 0 || !(x.cc.ba || x.cc.bgl)) return; const z = x.cc.pg || (x.cc.pg = {}), [dp, dg] = trProg(z, x), v = (dp * (x.cc.ba || 0) + dg * (x.cc.bgl || 0)) * k.pct / 100; if (v > 0) { S.player.money += v; a.earn += v; a.earnS += v; } }); } catch (e) { }
  return r; }; }

/* ---------- allenatore: il DS che compra per te (rivali, clausole sui bonus) ---------- */
if (typeof cmFeas === 'function') { const _cf = cmFeas; cmFeas = function (x, m, kind) {
  const f = _cf.apply(this, arguments), me = S.coach && S.coach.job ? S.coach.job.clubId : null;
  if (!f || f.p <= 0 || x.from == null || x.from < 0 || me == null) return f;
  const v = crRel(me, x.from);
  if (v <= -50) { f.p *= 0.2; f.why.push(crLab(me, x.from)[0]); }
  else if (v <= -20) { f.p *= 0.75; f.why.push('rapporti freddi con la sua società'); }
  else if (v >= 15) { f.p = Math.min(0.97, f.p * 1.1); f.why.push(crLab(me, x.from)[0]); }
  f.lab = f.p > 0.7 ? 'alta' : f.p > 0.45 ? 'media' : 'bassa'; f.cls = f.p > 0.7 ? 'ok-t' : f.p > 0.45 ? 'warn-t' : 'bad-t';
  return f; }; }
if (typeof cmAnswer === 'function') { const _ca = cmAnswer; cmAnswer = function (m, q) {
  const co = S.coach, c = club(co.job.clubId), x = m.pool.find(z => z.id === q.id);
  if (x && x.from >= 0 && crRel(c.id, x.from) <= -50 && R() < 0.8) { crAdd(c.id, x.from, -1); return addMsg('DS — ' + c.name, 'Mercato: ' + x.nome + ' ' + x.cognome, `Mister, con ${lwA(club(x.from).name, 'il')} non si tratta: ${crLab(c.id, x.from)[0]}. Ci ho provato, mi hanno attaccato il telefono in faccia.`); }
  const n0 = co.team.roster.length; const r = _ca.apply(this, arguments);
  if (x && co.team.roster.length > n0) {
    const p = co.team.roster[co.team.roster.length - 1], fee = x.fee || 0;
    if (x.from >= 0) crAdd(c.id, x.from, 3);
    if (fee > 0 && !p.loanIn && R() < 0.5) { const k = x.ruolo === 'A' && R() < 0.5 ? 'bg' : 'bp', n = k === 'bg' ? pick([8, 10, 12]) : pick([15, 20, 25]), v = r500(fee * rnd(0.1, 0.2));
      p.bz = { k, n, v, to: x.from, p0: p.pres || 0, g0: p.gol || 0 };
      addMsg('DS — ' + c.name, 'I dettagli dell\'accordo per ' + p.cognome, `Mister, per chiudere ho concesso ${lwA(club(x.from).name, 'al')} un bonus di ${eur(v)} quando ${p.cognome} arriverà a ${n} ${k === 'bp' ? 'presenze' : 'gol'} con noi. Si paga dal budget del mercato.`); }
  }
  return r; }; }
if (typeof cmWeek === 'function') { const _cw = cmWeek; cmWeek = function () {
  const r = _cw.apply(this, arguments);
  try { if (cmOn()) { const co = S.coach, m = cmState(), c = club(co.job.clubId); co.team.roster.forEach(p => { const z = p.bz; if (!z || p.gone) return; const got = z.k === 'bp' ? (p.pres || 0) - z.p0 : (p.gol || 0) - z.g0; if (got < 0) { z.p0 = p.pres || 0; z.g0 = p.gol || 0; return; } if (got >= z.n) { m.spent += z.v; delete p.bz; addMsg('DS — ' + c.name, 'Bonus maturato: ' + p.cognome, `${p.cognome} è arrivato a ${z.n} ${z.k === 'bp' ? 'presenze' : 'gol'}: ${club(z.to) ? lwA(club(z.to).name, 'al') : 'al suo vecchio club'} vanno ${eur(z.v)}, li togliamo dal budget del mercato.`); } }); } } catch (e) { }
  return r; }; }

/* ---------- salvataggio dei nuovi dati sui giocatori ---------- */
if (typeof dbExt === 'function') { const _de = dbExt; dbExt = function (x) { const o = _de.apply(this, arguments) || {}; let n = Object.keys(o).length; for (const k of ['bz', 'cc', 'pv', 'prl', 'medR']) if (x[k] != null) { o[k] = x[k]; n++; } return n ? o : 0; }; }

/* ---------- interfaccia (solo nel gioco: i test non caricano la grafica) ---------- */
if (typeof clubCard === 'function') { const _cc = clubCard; clubCard = function (id) {
  const h = _cc.apply(this, arguments), me = trMyCid(); if (me == null || me === id || !club(me)) return h;
  const [t, cls] = crLab(me, id);
  const row = `<span>Rapporti con ${esc(club(me).name)}</span><span class="${cls}">${esc(t)}</span>`;
  return h.includes('<span>Ambizioni</span>') ? h.replace('<span>Ambizioni</span>', row + '<span>Ambizioni</span>') : h + `<p style="margin-top:10px;font-size:.88rem"><b>Rapporti con ${esc(club(me).name)}:</b> <span class="${cls}">${esc(t)}</span></p>`; }; }
if (typeof mkNegBox === 'function') { const _nb = mkNegBox; mkNegBox = function (n) {
  let h = _nb.apply(this, arguments); if (!n || typeof mkMine !== 'function' || mkMine() == null) return h;
  const other = n.kind === 'sell' ? n.buyer : n.seller;
  if (n.st === 'med' || n.st === 'medko') h = h.replace(/<span>Fase<\/span><span>[^<]*<\/span>/, '<span>Fase</span><span>Visite mediche</span>');
  if (n.last && n.rvx && n.st === 'pl') h = h.replace(/<span>Fase<\/span><span>[^<]*<\/span>/, `<span>Fase</span><span class="bad-t">Ultima chance: ${esc(club(n.rvx.cl).name)} offre ${eur(n.rvx.w)} l'anno</span>`);
  const extra = (other != null && other >= 0 && n.kind !== 'ren' ? `<span>Rapporti</span><span class="${crLab(mkMine(), other)[1]}">${esc(crLab(mkMine(), other)[0])}</span>` : '') +
    (n.want && n.want.rq && n.st === 'pl' ? `<span>Chiede anche</span><span>${esc(TR_RQ[n.want.rq])}</span>` : '') + (n.st === 'medko' && n.medP ? `<span>Visite</span><span class="bad-t">${esc(n.medP)}</span>` : '');
  if (extra) h = h.replace('<span>Stato</span>', extra + '<span>Stato</span>');
  if (n.st === 'medko' && n.turn === 'me') h = h.replace(/<div class="row" style="margin-top:10px">[\s\S]*?<\/div>/, `<div class="row" style="margin-top:10px"><button class="ok" data-mkn="medok" data-n="${n.id}">Firma lo stesso</button>${n.medsc ? '' : `<button data-mkn="medsc" data-n="${n.id}">Chiedi uno sconto</button>`}<button class="no" data-mkn="drop" data-n="${n.id}">Lascia stare</button></div>`);
  return h; }; }
