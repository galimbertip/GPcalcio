/* GPverse · Novanta — il procuratore è del paese dove vivi, e il mandato parla di quel paese (V.0.165.0)
   Zone, categorie e paesi del mandato (calciatore, allenatore, dirigente), i filtri dei posti di lavoro e le ricerche degli osservatori:
   mai «tutta Italia» o «Serie C» a chi gioca in Germania. */
'use strict';
function agHere() { return agWho() === 'player' ? orLand() : orHome(); }              // il paese del mandato: dove giochi, o dove abiti
function agQui() { return (agWho() === 'player' && typeof rdQui === 'function' && rdQui()) || jobHome(); }   // dove dormi adesso, anche se casa è altrove
function agCasa() { return (S.vita && (S.vita.seek || S.vita.home)) || S.player; }
function agCittaN(h) { return (h && (h.city || h.citta)) || ''; }

/* ---------- le zone ---------- */
function agZones() {
  const l = agHere(); if (l === 'ITA') return AG_ZONE;
  const n = nazName(l), h = agCasa(), q = agQui(), r = typeof dvReg === 'function' && (q.nat || null) === l ? dvReg(q) : '', o = { any: n + ', tutto il paese', casa: `vicino a casa (${agCittaN(h)}, entro 60 km)`, pend: `senza trasferirmi (entro 150 km da ${agCittaN(q)})` };
  if (r) o.reg = `nella mia regione (${r})`; o.estero = n + ' ed estero'; o.solo = 'solo all\'estero'; return o;
}
function agZonaTxt(z) { const o = agZones(); return o[z] || (agHere() === 'ITA' ? AG_ZONE[z] || z : o.any); }
{ const _az = agZoneOk; agZoneOk = function (c, M) {
  const l = agHere(); if (l === 'ITA' || !c || !M || typeof M !== 'object') return _az.apply(this, arguments);
  const n = c.nat || 'ITA', N = M.naz && M.naz.length ? M.naz : null; if (N && (M.z !== 'estero' || n !== l)) return N.includes(n);
  if (M.z === 'casa' || M.z === 'pend') { const k = orKm(c, M.z === 'casa' ? agCasa() : agQui()); return k != null && k <= (M.z === 'pend' ? 150 : S.vita && S.vita.seek && S.vita.seek.km || 60); }
  if (n !== l) return M.z === 'estero' || M.z === 'solo'; if (M.z === 'solo') return false;
  if (M.z === 'reg') { const r = dvReg(agQui()); return !r || r === dvReg(c); } return true; }; }
{ const _yz = agYouthZone; agYouthZone = function (x, M) { return agHere() === 'ITA' ? _yz.apply(this, arguments) : agZoneOk(x, M); }; }

/* ---------- le categorie ---------- */
function agLivelli(l) { const o = {}; for (const k in FXL) { const x = FXL[k]; if (x && x.nat === l && o[x.lv] == null) o[x.lv] = x.lvName || x.name; } return Object.keys(o).map(Number).sort((a, b) => a - b).map(v => ({ lv: v, n: o[v] })); }
function agCatOpts() {
  const l = agHere(), c = club(agClubNow()), q = '<option value="9">qualsiasi categoria</option>', op = (v, n, s) => `<option value="${v}" ${s ? 'selected' : ''}>almeno ${esc(n)}</option>`;
  if (l === 'ITA') return TIERS.map((t, i) => op(i, t.name, i === Math.max(0, (c || { tier: 8 }).tier))).join('') + q;
  const L = agLivelli(l), k = c && c.nat === l && FXL[c.lg] ? FXL[c.lg].lv : L.length ? L[L.length - 1].lv : 0;
  return L.map(z => op('L' + z.lv, z.n, z.lv === k)).join('') + q;
}
function agCatOk(x, M) {   // la categoria minima: nel paese del mandato conta il livello, altrove la forza del campionato
  if (M.lv == null) return x.tier <= Math.max(M.cat, 0);
  if ((x.nat || 'ITA') === M.ln) return !!FXL[x.lg] && FXL[x.lg].lv <= M.lv;
  const v = wlTab()[M.ln + M.lv]; return v == null || wlOf(x) >= v - 1.5;
}
function agCatTxt(M) {
  if (M.lv != null) { const z = agLivelli(M.ln).find(q => q.lv === M.lv); return z ? 'almeno ' + z.n : 'qualsiasi categoria'; }
  if (M.cat >= 9) return 'qualsiasi categoria'; const l = agHere(); if (l === 'ITA') return 'almeno ' + TIERS[M.cat].name;
  let m = -1; for (const c of S.clubs) if (c.nat === l && c.tier <= M.cat && FXL[c.lg] && FXL[c.lg].lv > m) m = FXL[c.lg].lv;
  const z = agLivelli(l).find(q => q.lv === m); return z ? 'almeno ' + z.n : 'qualsiasi categoria';
}
{ const _as = agStart; agStart = function (d) {
  const t = String(d && d.cat), L = /^L\d+$/.test(t); if (L) d = Object.assign({}, d, { cat: 9 });
  const h = agHost(), p = h && h.mand, r = _as.call(this, d); if (L && h && h.mand && h.mand !== p) { h.mand.lv = +t.slice(1); h.mand.ln = agHere(); } return r; }; }
// i paesi da scegliere: tutti tranne il tuo, Italia compresa per chi vive fuori
{ const _an = agNats; agNats = function () { const l = agHere(), L = _an.apply(this, arguments).filter(n => n !== l); if (l !== 'ITA') L.push('ITA'); return L.sort((a, b) => agNatName(a).localeCompare(agNatName(b), 'it')); }; }

/* ---------- chi è il procuratore ---------- */
const AG_SOC = { tedesco: ['Sportberatung', '& Partner Spielerberatung', 'Sportmanagement'], francese: ['Conseil Sport', '& Associés Sport'], spagnolo: ['Representación Deportiva', 'Gestión Deportiva'], portoghese: ['Gestão Desportiva', 'Sports'],
  olandese: ['Voetbaladvies', 'Sportmanagement'], inglese: ['Sports Management', '& Co Football Agency'], danese: ['Sport Management', '& Partner'], altro: ['Sport Management', 'Football Agency', 'Sports Group'] };
function agAgenzia(l, n) { if (l === 'ITA') return pick(AG_AGENZ); const g = String(FXN[l] && FXN[l].lingua || '').split(' e ')[0]; return `${String(n).split(' ').slice(1).join(' ') || n} ${pick(AG_SOC[g] || AG_SOC.altro)}`; }
function agAssistiti(a, l) {   // due su tre giocano nel paese dove lavora
  if (l === 'ITA' || typeof DB === 'undefined' || !DB || !DB.pl) return; const o = []; for (const id in DB.pl) { const x = DB.pl[id], c = x && x.cl >= 0 && club(x.cl); if (c && c.nat === l && x.ovr >= 20 + a.q * 2 && x.ovr <= 45 + a.q * 3) o.push(x); }
  const L = shuffle(o).slice(0, 2).map(x => `${x.nome} ${x.cognome} (${club(x.cl).name})`); a.cl = L.concat((a.cl || []).filter(t => !L.includes(t))).slice(0, 3);
}
function agRecens(a) { (a.rv || []).forEach(r => { r.by = orPers().replace(/ (\S)\S*$/, ' $1.'); }); }
function agDi(a, l, casa) { a.ld = l; a.nz = casa || l; a.ag = agAgenzia(l, a.n); return a; }
{ const _am = agMake; agMake = function (rep, i, who) {
  const a = _am.apply(this, arguments), l = rdPaese(), P = orPass().filter(n => n !== l);
  if (P.length && l !== 'ITA' && R() < 0.15) { const n = pick(P), t = n === 'ITA' ? pick(NOMI) + ' ' + pick(COGNOMI) : natPerson(n); if (t) { a.n = t; agDi(a, l, n); agAssistiti(a, l); return a; } }   // ogni tanto un connazionale che lavora lì
  agDi(a, l); agAssistiti(a, l); return a; }; }
{ const _af = agFill; agFill = function (a) { const v = a && !a.rv, r = _af.apply(this, arguments); if (v) agDi(a, a.ld || rdPaese(), a.nz); return r; }; }
// chi cambia paese trova procuratori del posto
{ const _ac = agentCands; agentCands = function () { const m = MK(); if (m.agC && m.agC.l[0] && m.agC.l[0].ld !== rdPaese()) m.agC = null; return _ac.apply(this, arguments); }; }
{ const _ac = agCands; agCands = function () { const h = agHost(); if (agWho() !== 'player' && h && h.agC && h.agC.l[0] && h.agC.l[0].ld !== rdPaese()) h.agC = null; return _ac.apply(this, arguments); }; }
function agDove(a) { if (!a.nz) return ''; const f = flagOf(a.nz); return `${f ? f + ' ' : ''}${nazName(a.nz)}${a.ld && a.ld !== a.nz ? ', lavora in ' + nazName(a.ld) : ''}`; }

// partite già iniziate: chi vive fuori aveva un procuratore con nome, agenzia e recensioni italiani. Resta lui (bravura, commissione, mandato), ma è del posto
function agMigra() {
  const l = rdPaese(), done = new Set();
  for (const h of [S.player, S.coach, S.exec]) { const a = h && h.agent; if (!a || typeof a !== 'object' || a.nz || done.has(a)) continue; done.add(a);
    if (l === 'ITA') { a.nz = a.ld = 'ITA'; continue; }
    const old = a.n, ita = NOMI.includes(old.split(' ')[0]) && COGNOMI.includes(old.split(' ').slice(1).join(' ')), nn = ita && natPerson(l); if (nn) a.n = nn;
    agDi(a, l); agAssistiti(a, l); agRecens(a);
    if (nn) (S.msgs || []).forEach(m => { for (const k of ['from', 'f0', 'title', 'body']) if (typeof m[k] === 'string' && m[k].includes(old)) m[k] = m[k].split(old).join(nn); }); }
  if (S.mk && S.mk.agC) S.mk.agC = null;
}
{ const _mg = migrate; migrate = function () { const r = _mg.apply(this, arguments); try { if (S && S.player && S.clubs && !S.mig1650) { S.mig1650 = 1; agMigra(); } } catch (e) { console.error(e); } return r; }; }

// V.0.165.0: chi arriva in una squadra «solo risultati» trova subito i compagni (prima nascevano solo nelle partite con la scelta dei campionati)
{ const _mt = moveTo; moveTo = function (cid) { const r = _mt.apply(this, arguments); try { if (typeof lgWake === 'function' && typeof DB !== 'undefined' && DB && dbOn()) lgWake(cid); } catch (e) { console.error(e); } return r; }; }

/* ---------- i posti di lavoro: allenatore e dirigente che abitano fuori dall'Italia ---------- */
function jobRegs() { const h = orHome(); return h === 'ITA' ? [...new Set(Object.values(PROV_REG))].sort() : typeof OR_REG !== 'undefined' && OR_REG[h] ? [...new Set(OR_REG[h][0].split(';'))].filter(Boolean).sort((a, b) => a.localeCompare(b, 'it')) : []; }
function jobZones() { const h = orHome(); if (h === 'ITA') return JOB_Z; const o = Object.assign({}, JOB_Z); ['nord', 'centro', 'sud'].forEach(k => delete o[k]); if (!jobRegs().length) delete o.reg; o.ita = 'Solo ' + nazName(h); return o; }
{ const _jk = jobOk; jobOk = function (c, f, ok) {
  const h = orHome(), z = f && f.z || 'any'; if (h === 'ITA' || !c || (f.lic && !ok) || /^(any|estero|casa|pend|reg)$/.test(z)) return _jk.apply(this, arguments);
  return orDom(c) && (!jobRegs().includes(z) || dvReg(c) === z); }; }

/* ---------- gli osservatori dell'allenatore: cercano nel paese della tua squadra ---------- */
function cmNat() { const j = S.coach && S.coach.job, c = j && club(j.clubId); return c && c.nat || null; }
function cmZones() { const n = cmNat(); return n ? { all: nazName(n) + ', tutto il paese', est: 'estero' } : ZONE_N; }
function cmZoneN(z) { const o = cmZones(); return o[z] || o.all; }
{ const _cz = cmZone; cmZone = function (x) { const n = cmNat(); return n ? ((x.nat || null) === n ? 'all' : 'est') : _cz.apply(this, arguments); }; }
