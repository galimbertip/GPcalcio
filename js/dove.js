/* GPverse · Novanta — dove sta ogni squadra: città, regione, paese e distanza da casa (V.0.163.0). Le regioni estere sono in js/regioni.js.
   «All'estero» vuol dire fuori dal paese dove abiti, non fuori dall'Italia. Vale per tutte le modalità. */
'use strict';
const DV_CH = (() => { const l = []; for (let i = 48; i < 240; i++) if ((i < 127 || i >= 192) && !'\'"\\`'.includes(String.fromCharCode(i))) l.push(String.fromCharCode(i)); return l; })(), DV_T = {};   // stesso ordine di tools/build_regioni.py
function dvReg(c) {   // la regione; '' se non si sa o se il paese è troppo piccolo per averne
  if (!c || !c.city) return ''; if (!c.nat) return typeof cityReg === 'function' ? cityReg(c.city) : '';
  let t = DV_T[c.nat]; if (!t) { t = DV_T[c.nat] = new Map(); const r = typeof OR_REG !== 'undefined' && OR_REG[c.nat];
    if (r && typeof FXN !== 'undefined' && FXN[c.nat]) { const n = r[0].split(';'), l = orCittaL(c.nat); if (l.length === r[1].length) l.forEach((x, i) => { const k = DV_CH.indexOf(r[1][i]); if (k >= 0 && n[k]) t.set(x, n[k]); }); } }
  if (t.has(c.city) || !t.size) return t.get(c.city) || '';
  // V.0.175.0: la città di una squadra inventata rimasta in una partita già iniziata: vale la regione della città più vicina
  const P = orTab(c.nat), q = P.get(c.city); let b = '', g = 1e9; if (q) t.forEach((r, x) => { const z = P.get(x), d = z ? orCD(z, q) : 1e9; if (d < g) { g = d; b = r; } }); t.set(c.city, b); return b;
}
function dvPaese(c) { return nazName(c && c.nat || 'ITA'); }
function dvFuori(c) { return !!c && !orDom(c); }                       // all'estero, per chi vive dove vivi tu
function dvTxt(c) { const r = dvReg(c), p = dvPaese(c); return [c.city, r !== c.city ? r : '', p !== c.city ? p : ''].filter(Boolean).join(', '); }
function dvCasa() { const v = S.vita; return v && v.home && v.home.city ? v.home : S.player && S.player.citta ? { city: S.player.citta, geo: S.player.geo, lon: S.player.lon, nat: S.player.casaN || null } : null; }
function dvKm(c) {   // quanto è lontana da casa tua, a parole
  const h = dvCasa(); if (!c || !h) return ''; if (h.city === c.city && (h.nat || null) === (c.nat || null)) return 'nella tua città';
  const k = orKm(c, h); return k == null ? '' : k < 2 ? 'a due passi da casa' : `a ${k.toLocaleString('it-IT')} km da casa (${h.city})`;
}
function dvRow(c) { const k = dvKm(c); return `<span>Dove</span><span>${esc(dvTxt(c))}${k ? ` <span class="mute">· ${esc(k)}</span>` : ''}${dvFuori(c) ? ' · <b>all\'estero</b>' : ''}</span>`; }

// posti di lavoro: regione e paese anche per le società estere, e i filtri di zona per chi vive fuori dall'Italia
{ const _jg = jobGeo; jobGeo = function (c) { const g = _jg.apply(this, arguments), r = c && c.nat ? dvReg(c) : ''; if (r && r !== c.city) g.reg = r + ', ' + dvPaese(c); return g; }; }
{ const _jk = jobOk; jobOk = function (c, f, ok) { const h = orHome(), z = f && f.z || 'any'; if (h === 'ITA' || !c || (f.lic && !ok) || !/^(estero|casa|pend|reg)$/.test(z)) return _jk.apply(this, arguments);
  if (z === 'estero') return !orDom(c); if (!orDom(c)) return false; if (z === 'reg') { const r = dvReg(dvCasa()); return !!r && r === dvReg(c); } return jobGeo(c).km <= (z === 'casa' ? 60 : 150); }; }
// l'invito a un provino dice dove si va
{ const _am = addMsg; addMsg = function (from, title, body, extra) { try { if (extra && extra.ev === 'provino' && extra.club != null && S.clubs[extra.club]) { const c = S.clubs[extra.club], k = dvKm(c); body += `\n\nDove: ${dvTxt(c)}${k ? ', ' + k : ''}.`; } } catch (e) { console.error(e); } return _am.call(this, from, title, body, extra); }; }
