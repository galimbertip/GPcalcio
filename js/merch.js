/* GPverse · Novanta — merchandising e servizi dello stadio (V.0.99.0)
   Dallo studio di PC Calcio e Scudetto: il presidente apre il negozio, sceglie il prezzo della maglia, la ristorazione,
   il parcheggio e, in Serie A e B, il museo con il tour dello stadio. Si guadagna a ogni partita in casa (in base agli
   spettatori e all'umore dei tifosi) e ogni settimana (negozio online, museo); a luglio si presenta la maglia nuova. */

const MZ_SHOP = [
  { n: 'Niente', s: 0 },
  { n: 'Bancarella il giorno della partita', s: 0.6, f: 0.003, m: 500, w: 0.00003 },
  { n: 'Store allo stadio', s: 1.3, f: 0.012, m: 3000, w: 0.00015 },
  { n: 'Store in centro città', s: 1.9, f: 0.03, m: 15000, w: 0.0003, t: 4 },
  { n: 'Negozio online e spedizioni', s: 2.3, f: 0.02, m: 8000, w: 0.0002, on: 1, t: 3 }];
const MZ_FOOD = [
  { n: 'Niente', s: 0 },
  { n: 'Chiosco (panini e bibite)', s: 0.7, f: 0.002, m: 600, w: 0.00002 },
  { n: 'Punti ristoro in ogni settore', s: 1.5, f: 0.01, m: 5000, w: 0.0001, t: 5 },
  { n: 'Hospitality e sky box', s: 2.6, f: 0.035, m: 0, w: 0.0003, t: 2, hosp: 1 }];
const MZ_KIT = [['pop', 'Popolare', 0.8, 0.6], ['nor', 'Normale', 1, 0], ['alt', 'Alto', 1.25, -0.5]];   // prezzo della maglia: vendite, umore dei tifosi a settimana
function MZ(p) { p = p || (typeof P_ === 'function' ? P_() : null); if (!p) return null; return p.mz || (p.mz = { shop: 0, food: 0, kit: 'nor', park: 0, mus: 0, kf: 1, st: 0, boost: 0, sea: 0 }); }
function mzTier() { const c = typeof presCid === 'function' && presCid() != null ? club(presCid()) : null; return c ? c.tier : 8; }
function mzCost(L, lv) { const p = P_(), o = L[lv]; return Math.round(Math.max(o.m || 0, p.R * (o.f || 0)) / 500) * 500; }
function mzOk(o, t) { return o.t == null || t <= o.t; }
// a ogni partita in casa: chi viene allo stadio compra
function mzMatch(r) {
  const p = P_(), z = MZ(p); if (!z || !r || !r.home || !r.spett) return;
  const t = mzTier(), att = r.spett, fan = 0.55 + p.fans / 110, kit = MZ_KIT.find(k => k[0] === z.kit) || MZ_KIT[1];
  const tk = t <= 1 ? 1 : t === 2 ? 0.85 : 0.7, boost = z.boost > 0 ? 1.3 : 1;
  const shop = att * MZ_SHOP[z.shop].s * Math.pow(kit[2], 0.4) * z.kf * fan * tk * boost;   // un prezzo più alto vende meno pezzi ma rende di più
  const food = att * MZ_FOOD[z.food].s * tk * (0.8 + fan * 0.3) + (MZ_FOOD[z.food].hosp ? p.R * 0.0015 * fan : 0);
  const park = z.park ? att * 0.3 * 2.5 * tk : 0;
  const v = Math.round(shop + food + park);
  if (v > 0) { presBook('mz', v); z.sea += v; }
  const win = r.gf > r.ga; z.st = win ? z.st + 1 : 0;
  if (z.st === 3 && z.shop) { z.boost = 4; addMsg('Store — ' + club(presCid()).name, 'Le maglie vanno a ruba', 'Tre vittorie di fila: al negozio le maglie della squadra vanno a ruba. Per un mese si vende di più.'); }
}
// ogni settimana: costi del personale, negozio online, museo; a luglio la maglia nuova
function mzWeek() {
  const p = P_(), z = MZ(p); if (!z) return;
  const t = mzTier(), fan = 0.55 + p.fans / 110, c = club(presCid());
  let cost = 0; [[MZ_SHOP, z.shop], [MZ_FOOD, z.food]].forEach(([L, lv]) => { cost += p.R * (L[lv].w || 0); });
  if (z.park) cost += p.R * 0.00003; if (z.mus) cost += p.R * 0.00015;
  if (cost) presBook('mz', -Math.round(cost));
  let inc = 0;
  if (MZ_SHOP[z.shop].on) inc += p.R * 0.0012 * fan * z.kf;
  if (z.mus) inc += p.R * 0.0011 * fan * (1 + Math.min(10, (c.trophies || []).length) * 0.05);
  if (inc) { presBook('mz', Math.round(inc)); z.sea += Math.round(inc); }
  const kit = MZ_KIT.find(k => k[0] === z.kit); if (kit && kit[3] && z.shop) p.fans = clamp(p.fans + kit[3] * 0.08, 0, 100);
  if (z.boost > 0) z.boost--;
  if (S.week === 47 && z.shop && z.kitW !== S.season) {
    z.kitW = S.season;
    addMsg('Store — ' + c.name, 'La maglia della nuova stagione', `Lo sponsor tecnico ha preparato tre proposte per la maglia della stagione ${seasonLabel(S.season + 1)}. Quale presentiamo ai tifosi?`,
      { type: 'pres', state: 'open', exp: Math.min(52, S.week + 2), opts: [['La tradizione: i colori di sempre, senza sorprese', 'mzk0'], ['Un disegno nuovo e coraggioso (piace ai ragazzi, divide i tifosi storici)', 'mzk1'], ['Una maglia retrò in edizione limitata', 'mzk2']] });
  }
}
function mzChoice(m, k) {
  const p = P_(), z = MZ(p), c = club(presCid()); m.state = 'accepted'; m.pick = k;
  let t;
  if (k === 'mzk0') { z.kf = 1; p.fans = clamp(p.fans + 3, 0, 100); t = 'Maglia della tradizione: i tifosi storici approvano, le vendite saranno nella media.'; }
  else if (k === 'mzk1') { const ok = R() < 0.6; z.kf = ok ? 1.3 : 0.95; p.fans = clamp(p.fans + (ok ? 1 : -3), 0, 100); t = ok ? 'La maglia nuova piace: sui social ne parlano tutti e le vendite partono forte.' : 'La maglia nuova divide: in curva c\'è chi la chiama «il pigiama». Si vende meno del previsto.'; }
  else { presBook('mz', -Math.round(Math.max(1500, p.R * 0.004))); z.kf = 1.15; p.fans = clamp(p.fans + 2, 0, 100); t = 'Edizione limitata retrò: costa un po\' di più produrla, ma i collezionisti fanno la fila.'; }
  addMsg('Store — ' + c.name, 'Maglia presentata', t); return t;
}
function mzBuy(what) {
  const p = P_(), z = MZ(p); if (!z) return '';
  const t = mzTier();
  if (what === 'shop' || what === 'food') {
    const L = what === 'shop' ? MZ_SHOP : MZ_FOOD, nx = z[what] + 1; if (nx >= L.length) return 'Già al massimo';
    if (!mzOk(L[nx], t)) return 'Non in questa categoria';
    if (L[nx].hosp && p.comf < 3) return 'Per l\'hospitality serve uno stadio più comodo (almeno 3 stelle di comfort)';
    const cost = mzCost(L, nx); if (p.cash - cost < -0.15 * p.R) return 'Non ci sono i soldi in cassa';
    presBook('mz', -cost); z[what] = nx; return `Fatto: ${L[nx].n.toLowerCase()} (${eur(cost)})`;
  }
  if (what === 'park') { if (z.park) return 'C\'è già'; if (p.cap < 1500) return 'Lo stadio è troppo piccolo per un parcheggio a pagamento'; const cost = Math.round(Math.max(3000, p.R * 0.008) / 500) * 500; if (p.cash - cost < -0.15 * p.R) return 'Non ci sono i soldi in cassa'; presBook('mz', -cost); z.park = 1; return `Parcheggio aperto (${eur(cost)})`; }
  if (what === 'mus') { if (z.mus) return 'C\'è già'; if (t > 1) return 'Museo e tour dello stadio solo in Serie A e B'; const cost = Math.round(p.R * 0.03 / 1000) * 1000; if (p.cash - cost < -0.15 * p.R) return 'Non ci sono i soldi in cassa'; presBook('mz', -cost); z.mus = 1; return `Museo e tour dello stadio aperti (${eur(cost)})`; }
  if (what.startsWith('kit:')) { z.kit = what.slice(4); return 'Prezzo della maglia: ' + MZ_KIT.find(k => k[0] === z.kit)[1].toLowerCase(); }
  return '';
}
function mzHTML() {
  const p = typeof P_ === 'function' ? P_() : null, z = MZ(p); if (!z || presCid() == null) return '';
  const t = mzTier(), row = (lab, cur, nx, cost, key, why) => `<div class="row" style="justify-content:space-between;margin:6px 0;gap:8px"><span><b>${lab}</b><br><span class="mute" style="font-size:.82rem">${esc(cur)}</span></span>${nx ? `<button data-mz="${key}" title="${esc(why || '')}">${esc(nx)} <span class="mute">· ${eur(cost)}</span></button>` : '<span class="mute" style="font-size:.8rem">' + esc(why || 'al massimo') + '</span>'}</div>`;
  const nxt = (L, lv) => { const n = L[lv + 1]; return n && mzOk(n, t) ? n : null; };
  const sN = nxt(MZ_SHOP, z.shop), fN = nxt(MZ_FOOD, z.food);
  return `<div class="card" style="grid-column:1/-1"><h3>Merchandising e servizi</h3>
    ${row('Negozio', MZ_SHOP[z.shop].n, sN && sN.n, sN && mzCost(MZ_SHOP, z.shop + 1), 'shop', sN ? '' : 'al massimo per la categoria')}
    ${row('Ristorazione', MZ_FOOD[z.food].n, fN && fN.n, fN && mzCost(MZ_FOOD, z.food + 1), 'food', fN ? '' : 'al massimo per la categoria')}
    ${row('Parcheggio', z.park ? 'a pagamento, il giorno della partita' : 'nessuno', !z.park && p.cap >= 1500 ? 'Apri il parcheggio' : '', Math.round(Math.max(3000, p.R * 0.008) / 500) * 500, 'park', p.cap < 1500 ? 'serve uno stadio da almeno 1.500 posti' : 'c\'è già')}
    ${t <= 1 ? row('Museo e tour dello stadio', z.mus ? 'aperto tutti i giorni' : 'nessuno', z.mus ? '' : 'Apri il museo', Math.round(p.R * 0.03 / 1000) * 1000, 'mus', 'c\'è già') : ''}
    ${z.shop ? `<div class="row" style="gap:8px;align-items:center;margin-top:8px"><b>Prezzo della maglia</b>${MZ_KIT.map(k => `<button data-mz="kit:${k[0]}" class="${z.kit === k[0] ? 'pri' : ''}">${k[1]}</button>`).join('')}</div>
      <p class="mute" style="font-size:.78rem;margin:4px 0 0">Popolare: si vendono più maglie e i tifosi apprezzano. Alto: si guadagna di più a pezzo, ma se ne vendono meno e in curva brontolano.</p>` : ''}
    <div class="kv" style="margin-top:10px"><span>Incassi della stagione</span><span>${eur(Math.round(z.sea))}</span><span>Saldo della voce (con i costi)</span><span>${eur(Math.round(p.led.mz || 0))}</span>${z.boost > 0 ? '<span>Effetto vittorie</span><span class="ok-t">maglie a ruba ancora per ' + z.boost + ' settimane</span>' : ''}</div>
    <p class="mute" style="font-size:.78rem;margin-bottom:0">Negozio, ristorazione e parcheggio guadagnano a ogni partita in casa: più spettatori e tifosi contenti, più incassi. Il negozio online e il museo rendono ogni settimana. A luglio si presenta la maglia nuova.</p></div>`;
}
if (typeof PR_VOCI !== 'undefined') PR_VOCI.mz = 'Merchandising e servizi';
if (typeof presMatch === 'function') { const _pm = presMatch; presMatch = function (r) { const x = _pm.apply(this, arguments); try { mzMatch(r); } catch (e) { console.error(e); } return x; }; }
if (typeof presWeek === 'function') { const _pw = presWeek; presWeek = function () { const x = _pw.apply(this, arguments); try { if (P_()) mzWeek(); } catch (e) { console.error(e); } return x; }; }
if (typeof presChoice === 'function') { const _pc = presChoice; presChoice = function (mid, k) {
  if (typeof k === 'string' && /^mzk\d/.test(k)) { const m = S.msgs.find(x => x.id === mid); if (!m || m.state !== 'open') return ''; if (!P_() || presCid() == null) { m.state = 'closed'; return 'Non sei più il presidente.'; } return mzChoice(m, k); }
  return _pc.apply(this, arguments); }; }
if (typeof presSeasonEnd === 'function') { const _pe = presSeasonEnd; presSeasonEnd = function () { const p = P_(), z = p && p.mz, s = z ? z.sea : 0; const x = _pe.apply(this, arguments); if (z) { if (s > 0) addMsg('Store — ' + club(presCid()).name, 'Merchandising: la stagione', `Negozio, ristorazione e servizi hanno incassato ${eur(Math.round(s))} in questa stagione.`); z.sea = 0; } return x; }; }
if (typeof XVIEWS !== 'undefined' && XVIEWS.stadio) {
  const _st = XVIEWS.stadio; XVIEWS.stadio = () => { const h = _st(); return typeof P_ === 'function' && P_() ? h.replace(/<\/div>\s*$/, '') + mzHTML() + '</div>' : h; };
  const _sb = typeof XBIND !== 'undefined' ? XBIND.stadio : null;
  if (typeof XBIND !== 'undefined') XBIND.stadio = () => { if (_sb) _sb(); document.querySelectorAll('[data-mz]').forEach(b => b.onclick = () => { toast(mzBuy(b.dataset.mz) || ''); saveLocal(); render(); }); };
}
