/* GPverse · Novanta — il tuo contratto in corso (V.0.149.0): una scheda con società, scadenza, ingaggio, clausole, procuratore e prestito.
   Vale per calciatore, allenatore, commissario tecnico e dirigente; il presidente lo vede solo se è stato nominato da una proprietà, il procuratore lavora in proprio. */
'use strict';
function cnEnd(ct, who) {   // il 30 giugno in cui finisce: da luglio il calciatore ha già scalato la stagione, chi firma a giugno (fresh) parte da quella dopo
  const nx = ct.fresh || (who === 'player' && S.week >= JULY_W) ? 1 : 0; return S.season + ct.years + nx;
}
function cnData() {   // null = in questa modalità non c'è un contratto da mostrare
  if (!S || !S.player || S.player.status === 'retired' && (!S.mode || S.mode === 'player') || S.agency) return null;
  const who = !S.mode || S.mode === 'player' ? 'player' : S.mode, p = S.player, a = typeof agOf === 'function' ? agOf() : null, L = [], add = (k, v) => L.push([k, v]);
  const lk = c => `<a class="lnk" data-lc="${c.id}">${esc(c.name)}</a>`, yrs = n => n + (n > 1 ? ' stagioni' : ' stagione');
  const pay = (sal, own) => { const q = a && a.c ? a.c : 0; add('Ingaggio', sal ? `<b>${eur(sal)}</b> a stagione` : 'solo rimborso spese'); if (sal) { if (q) add('Procuratore', `${esc(a.n)}, prende il ${q}% (${eur(Math.round(sal * q / 100))} a stagione)`); else if (own) add('Procuratore', 'nessuno: tieni tutto tu'); add('Ti restano', `${eur(Math.round(sal * (1 - q / 100)))} a stagione, circa ${eur(Math.round(sal * (1 - q / 100) / 52))} a settimana`); } };
  const last = e => S.season + 1 >= e ? ' <span class="gold">(ultima stagione)</span>' : '';
  if (who === 'player') {
    const ct = p.contract, c = p.loan ? club(p.loan.o) : p.clubId != null ? club(p.clubId) : null;
    const nx = p.acc && S.clubs[p.acc.m.offer.clubId] ? `${lk(club(p.acc.m.offer.clubId))}, dal ${esc(p.acc.d)}${p.acc.m.offer.loan ? ' (in prestito)' : p.acc.m.offer.years ? `: ${p.acc.m.offer.years} ${p.acc.m.offer.years > 1 ? 'anni' : 'anno'} a ${eur(p.acc.m.offer.salary)} a stagione` : ''}` : '';
    if (!ct) return { L, no: (nx ? `Accordo firmato con ${nx}.<br><br>` : '') + (p.status === 'youth' && c ? `Nel settore giovanile di ${lk(c)} sei tesserato, ma non hai ancora un contratto. Il primo arriva quando la società decide di puntare su di te.<br><br>${tsTxt()}` : p.status === 'free' || !c ? tsGio() ? 'Sei svincolato: puoi firmare con qualunque settore giovanile. Le proposte arrivano in Posta.' : 'Sei svincolato: non hai un contratto con nessuna società.' : `Giochi con ${lk(c)} senza un contratto.`) };
    if (c) add('Società', lk(c)); const e = cnEnd(ct, who); add('Scade il', `<b>30 giugno ${e}</b>${last(e)}`); add('Durata residua', yrs(ct.years) + (ct.fresh ? ', dal 1° luglio' : '')); pay(ct.salary, 1);
    const cc = ct.cc && typeof ccTxt === 'function' ? ccTxt(ct.cc).split(' · ').filter(Boolean) : [];
    add('Clausole e bonus', cc.length ? cc.map(t => '• ' + esc(t[0].toUpperCase() + t.slice(1))).join('<br>') : 'nessuna'); if (ct.cc && ct.cc.earn > 0) add('Bonus maturati', `${eur(Math.round(ct.cc.earn))} in questa stagione`);
    if (p.loan) add('Prestito', `giochi con ${lk(club(p.clubId))}: ${esc(lnDesc(p.loan))}${p.loan.nc && p.loan.f !== 'pre' ? `. Se ti riscattano: ${p.loan.nc.years} ${p.loan.nc.years > 1 ? 'anni' : 'anno'} a ${eur(p.loan.nc.salary)} a stagione` : ''}`);
    if (p.rb && !p.loan) add('Controriscatto', `${lk(club(p.rb.o))} può riprenderti per ${eur(p.rb.v)}`);
    if (nx) add('Prossima squadra', nx);
    if (p.pre) add('Dopo', `precontratto firmato con ${lk(club(p.pre.clubId))}: ${p.pre.years} ${p.pre.years > 1 ? 'anni' : 'anno'} a ${eur(p.pre.salary)} a stagione`);
    return { L };
  }
  const h = who === 'coach' ? S.coach : S.exec, j = h && h.job;
  if (who === 'coach' && !j && h && h.ct) { add('Federazione', esc(ntName(h.ct.c))); add('Incarico', 'Commissario tecnico'); if (h.ct.until) add('Scade nel', `<b>${h.ct.until}</b>`); pay(h.ct.sal); return { L }; }
  if (!j) return { L, no: 'Al momento non hai un incarico, quindi nemmeno un contratto.' };
  const c = club(j.clubId);
  if (j.role === 'pres') { const o = typeof P_ === 'function' && P_() && P_().own; if (!o) return null; add('Società', lk(c)); add('Incarico', `Presidente nominato da ${esc(o.n)}`); pay(j.salary || o.sal || 0); return { L }; }
  add('Società', lk(c)); add('Incarico', who === 'coach' ? esc(RUOLI_T[j.role]) + ' · ' + esc(teamLabel(j.clubId, j.team)) : esc(EROLE[j.role]));
  if (j.years > 0) { const e = cnEnd(j, who); add('Scade il', `<b>30 giugno ${e}</b>${last(e)}`); add('Durata residua', yrs(j.years)); } if (j.since) add('In carica dal', esc(String(j.since)));
  pay(j.salary || 0); return { L };
}
function cnHTML(bare) {
  let d = null; try { d = cnData(); } catch (e) { console.error(e); } if (!d) return '';
  const b = d.no ? `<p class="mute" style="margin:0">${d.no}</p>` : `<div class="kv">${d.L.map(([k, v]) => `<span>${k}</span><span>${v}</span>`).join('')}</div>`;
  return bare ? b : `<div class="card" id="cnCard"><h3>Il tuo contratto</h3>${b}</div>`;
}
function cnOpen() { modal('Il tuo contratto', cnHTML(1), [['Chiudi', 'pri']]); }
{ const first = (h, x) => { const i = h.indexOf('<div class="grid"'), k = i < 0 ? -1 : h.indexOf('>', i); return !x || k < 0 ? h : h.slice(0, k + 1) + x + h.slice(k + 1); };
  const wrap = (V, k) => { if (!V || !V[k]) return; const _v = V[k]; V[k] = function () { return first(_v.apply(this, arguments), cnHTML()); }; };
  if (typeof VIEWS !== 'undefined') wrap(VIEWS, 'gioc'); if (typeof CVIEWS !== 'undefined') wrap(CVIEWS, 'lavoro'); if (typeof XVIEWS !== 'undefined') wrap(XVIEWS, 'lavoro');
  if (typeof document !== 'undefined') document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('[data-cn]'); if (b) cnOpen(); }); }
