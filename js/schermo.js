/* GPverse · Novanta — lo schermo: la pagina resta dov'è dopo un'azione, le schede si chiudono sempre, il telefono (V.0.123.0) */
'use strict';
// File di sola interfaccia, da caricare per ultimo: avvolge render(), uguale per tutte le modalità.

/* ---------- la pagina resta dov'è ---------- */
const SCR = { view: null, mode: null, click: null };
const SCR_IN = '.posta-list,.tcal,.fmwrap,.card,.sez,.lm-feed,[style*="overflow"]';   // riquadri con uno scorrimento proprio
function scrSig(el) {   // la firma di un comando, per ritrovarlo dopo il nuovo disegno
  const at = [...el.attributes].filter(a => !/^(class|style|disabled|title)$/.test(a.name)).map(a => a.name + '=' + a.value).sort().join('|');
  return el.tagName + '|' + (at || el.textContent.trim());
}
function scrSame(root, el) { const g = scrSig(el); return [...root.querySelectorAll(el.tagName)].filter(z => scrSig(z) === g); }
function scrNote(e) {
  const v = document.getElementById('view'), t = e.target && e.target.closest ? e.target : null; if (!t || !v) return;
  if (t.closest('#side,#bnav,#cont,#avBtn,[data-go]')) { SCR.click = { nav: Date.now() }; return; }
  const el = t.closest('button,select,input,summary,a,[data-m],[data-c]');
  SCR.click = el && v.contains(el) ? { el, sig: scrSig(el), tag: el.tagName, i: scrSame(v, el).indexOf(el), y: el.getBoundingClientRect().top } : {};
}
document.addEventListener('click', scrNote, true); document.addEventListener('change', scrNote, true);
function scrSave() {
  const v = document.getElementById('view'); if (!v || !v.childElementCount || SCR.view !== VIEW || SCR.mode !== S.mode || (SCR.click && Date.now() - SCR.click.nav < 2500)) return null;
  const c = SCR.click; if (c && c.el && c.el.isConnected) c.y = c.el.getBoundingClientRect().top;
  return { top: v.scrollTop, c, inn: [...v.querySelectorAll(SCR_IN)].map(z => [z.scrollTop, z.scrollLeft]), det: [...v.querySelectorAll('details')].map(d => d.open) };
}
function scrBack(k) {
  const v = document.getElementById('view'); if (!v || !k) return;
  const det = [...v.querySelectorAll('details')]; if (det.length === k.det.length) det.forEach((d, i) => { if (k.det[i]) d.open = true; });
  if (k.inn.some(p => p[0] || p[1])) { const inn = [...v.querySelectorAll(SCR_IN)]; if (inn.length === k.inn.length) inn.forEach((z, i) => { const p = k.inn[i]; if (p[0]) z.scrollTop = p[0]; if (p[1]) z.scrollLeft = p[1]; }); }
  const c = k.c; let now = null;
  if (c && c.sig) { const l = [...v.querySelectorAll(c.tag)].filter(z => scrSig(z) === c.sig); now = l[c.i] || l[0] || null; }
  if (VIEW === 'partita' && c && c.sig && !now) return;   // dal prepartita alla partita è un'altra schermata: si parte dall'alto
  v.scrollTop = k.top;
  // se sopra è comparso o sparito qualcosa, il pulsante premuto resta sotto il dito
  if (now) { const d = now.getBoundingClientRect().top - c.y; if (d && Math.abs(d) < v.clientHeight) v.scrollTop += d; }
}
{ const _r = render; render = function () {
  let k = null; try { k = scrSave(); } catch (e) { }
  const out = _r.apply(this, arguments);
  try { scrFit(); SCR.view = VIEW; SCR.mode = S.mode; scrBack(k); } catch (e) { console.warn(e); }
  return out; }; }

/* ---------- le schede si chiudono sempre: la X in alto, Esc, un tocco fuori ---------- */
const SCR_NO = /^(chiudi|annulla|no|non ora|lascia|lascia stare|indietro|più tardi|ok|salta|esci)\b/i;
function scrExit(w) {   // il pulsante che chiude senza decidere niente
  const bs = [...w.querySelectorAll('.card > .row button, .card > button')], l = bs.length ? bs : [...w.querySelectorAll('button:not(.mx)')];
  const no = l.filter(b => !b.disabled && SCR_NO.test(b.textContent.trim())); return no[no.length - 1] || (l.length === 1 ? l[0] : null);
}
function scrModal(w) {
  const card = w.firstElementChild; if (!card || w.querySelector('.mx')) return;
  if (card.querySelector(':scope > .mbody')) card.classList.add('mcard');
  if (!scrExit(w)) return;   // una scelta obbligata: si esce solo scegliendo
  const x = document.createElement('button'); x.className = 'mx'; x.setAttribute('aria-label', 'Chiudi'); x.textContent = '✕';
  x.onclick = e => { e.stopPropagation(); const b = scrExit(w); if (b) b.click(); else w.remove(); };
  card.insertBefore(x, card.firstChild);
}
new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) if (n.classList && n.classList.contains('modal')) scrModal(n); }).observe(document.documentElement, { childList: true, subtree: true });
document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; const w = [...document.querySelectorAll('.modal')].pop(), x = w && w.querySelector('.mx'); if (x) x.click(); });
document.addEventListener('click', e => { const w = e.target; if (w.classList && w.classList.contains('modal') && w.querySelectorAll('.card > .row button').length === 1) { const x = w.querySelector('.mx'); if (x) x.click(); } });

/* ---------- il telefono: schede compatte e indice della pagina ---------- */
function scrFit() {
  const v = document.getElementById('view'); if (!v) return;
  if (innerWidth > 760) return;
  const tds = [...v.querySelectorAll('table.stack2 td')];
  tds.forEach(td => { const n = td.textContent.trim().length, l = (td.dataset.l || '').length; if (td.querySelector('button,select,input') || n + l > 21) td.classList.add('wide'); else if (n && n < 4 && l && l < 4) td.classList.add('tiny'); });
  tds.filter(td => td.scrollWidth > td.clientWidth + 1).forEach(td => td.classList.add('wide'));   // prima si misura tutto, poi si cambia
  // indice: solo nelle pagine lunghe con tante schede
  if (/^(posta|partita|tattica|form|squadra|vita)$/.test(VIEW)) return;
  const L = []; v.querySelectorAll('h3').forEach(h => { const c = h.closest('.card'); if (!c || !c.offsetParent || L.some(x => x[1].contains(c)) || (c.parentElement && c.parentElement.closest('.card'))) return; const t = h.textContent.replace(/\(.*?\)|[—·:].*$/g, '').replace(/^[^\p{L}\d]+/u, '').trim(); if (t) L.push([t, c]); });
  if (L.length < 4 || v.scrollHeight < v.clientHeight * 2.2) return;
  const n = document.createElement('nav'); n.className = 'sez';
  L.forEach(([t, c]) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => v.scrollTo({ top: v.scrollTop + c.getBoundingClientRect().top - v.getBoundingClientRect().top - n.offsetHeight - 8, behavior: 'smooth' }); n.appendChild(b); });
  v.insertBefore(n, v.firstChild);
}
