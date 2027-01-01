/* GPverse · Novanta — errori parlanti (V.0.139.1)
   Modulo autonomo, uguale in tutte le app GPverse: va caricato per PRIMO e si configura con GP_ERR_APP.
   Ogni errore ha un codice da dettare o copiare:  NV-0.139.1-401-32.386
     NV        l'app            0.139.1  la versione
     401       che cosa è successo (la prima cifra è la famiglia)
     32.386    solo per i difetti del programma: file (posizione in index.html, da 1; 0 = fuori elenco) e riga
   Si legge con:  node tools/errore.js NV-0.139.1-401-32.386 */
const GP_ERR_APP = { sigla: 'NV', key: 'gpcalcio_err', ver: () => typeof GAME !== 'undefined' ? GAME.version : (((document.title || '').match(/V\.[\d.]+/) || [])[0] || '0'), stato: () => typeof S !== 'undefined' && S ? [S.mode || 'player', S.season, S.week, typeof VIEW !== 'undefined' ? VIEW : ''].join('/') : 'nessuna partita' };
const GP_ERR = {
  101: 'Connessione: il dispositivo è senza rete', 102: 'Connessione: un file dell\'app non si è scaricato', 103: 'Connessione: il servizio non risponde',
  104: 'Sincronizzazione: GitHub non accetta la chiave (scaduta, cancellata o sbagliata)', 105: 'Sincronizzazione: la chiave non può leggere o scrivere il repository', 106: 'Sincronizzazione: la password non corrisponde', 107: 'Sincronizzazione: un altro dispositivo ha inviato nello stesso momento',
  201: 'Dispositivo: la memoria del browser non risponde', 202: 'Dispositivo: spazio esaurito, il salvataggio non è riuscito', 203: 'Dispositivo: l\'app si è chiusa da sola (di solito memoria insufficiente)', 204: 'Dispositivo: il browser non permette di salvare',
  205: 'Dispositivo: una settimana ci ha messo troppo tempo',
  301: 'Salvataggio: la partita non si trova', 302: 'Salvataggio: la partita c\'è ma non si apre', 303: 'Salvataggio: aggiornamento della partita non completo', 304: 'Salvataggio: file importato non valido',
  401: 'Programma: errore imprevisto', 402: 'Programma: errore in un\'operazione in attesa', 403: 'Programma: errore gestito, il gioco è andato avanti'
};
const GPE = { log: [], seen: {}, fase: '', js: null };
// l'elenco dei file si segna a fine caricamento: la schermata iniziale cancella i tag degli script
function gpErrJs() { return GPE.js || [...document.querySelectorAll('script[src]')].map(s => s.src.split('?')[0]); }
function gpErrLog() { try { const l = JSON.parse(localStorage.getItem(GP_ERR_APP.key) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return GPE.log; } }
function gpErrDove(e) {   // file e riga dal primo punto dell'errore che sta in un file dell'app
  if (!e || typeof document === 'undefined') return '';
  const l = gpErrJs();
  for (const r of (e.filename ? [e.filename + ':' + e.lineno + ':0'] : []).concat(String(e.stack || '').split('\n'))) {
    const m = /((?:https?|file|blob|content):[^\s()]*?)(?:\?[^:\s]*)?:(\d+):\d+/.exec(r); if (!m) continue;
    return (l.indexOf(m[1]) + 1) + '.' + m[2];
  }
  return '';
}
// registra un errore e restituisce il codice; mostra: false = solo nell'elenco
function gpErr(n, e, mostra) {
  let cod = ''; try {
    const famiglia4 = n >= 400 || n === 302 || n === 303, dove = famiglia4 ? gpErrDove(e) : '';
    cod = GP_ERR_APP.sigla + '-' + String(GP_ERR_APP.ver()).replace(/^V\./, '') + '-' + n + (dove ? '-' + dove : '');
    const k = GPE.seen[cod] = (GPE.seen[cod] || 0) + 1;
    if (k === 1) {
      const m = gpMem().replace(/^, /, '');
      GPE.log = [{ cod, t: new Date().toISOString().slice(0, 16), txt: e ? String(e.message || e).slice(0, 200) : '', st: e && e.stack ? String(e.stack).split('\n').slice(0, 5).map(x => x.trim().replace(/https?:\/\/[^/]+/g, '')).join(' < ').slice(0, 500) : '', s: String(GP_ERR_APP.stato()), f: GPE.fase, m, rete: navigator.onLine === false ? 'no' : 'sì' }].concat(gpErrLog()).slice(0, 20);
      try { localStorage.setItem(GP_ERR_APP.key, JSON.stringify(GPE.log)); } catch (x) { }
      if (mostra !== false) gpErrBar(cod, n);
    }
  } catch (x) { }
  return cod;
}
function gpErrTesto(l) {   // quello che si copia: niente nomi né dati personali
  return (l || gpErrLog()).map(x => [x.cod, GP_ERR[(x.cod.split('-')[2])] || '', x.t, x.s, x.f && 'fase ' + x.f, x.m, 'rete ' + x.rete, x.txt, x.st].filter(Boolean).join(' | ')).join('\n') + '\n' + navigator.userAgent + ' | ' + innerWidth + 'x' + innerHeight;
}
function gpErrCopia(l) { const t = gpErrTesto(l), ok = () => typeof toast === 'function' && toast('Copiato'); try { navigator.clipboard.writeText(t).then(ok, () => prompt('Copia questo testo', t)); } catch (e) { prompt('Copia questo testo', t); } }
function gpErrBar(cod, n) {
  const go = () => {
    const o = document.getElementById('gpErr'); if (o) o.remove();
    const d = document.createElement('div'); d.id = 'gpErr'; d.setAttribute('role', 'alert');
    d.style.cssText = 'position:fixed;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:99999;max-width:560px;margin:auto;background:#2a1458;color:#fff;border:1px solid #d4a017;border-radius:12px;padding:10px 12px;font:14px/1.35 system-ui,sans-serif;display:flex;gap:8px;align-items:center';
    const t = document.createElement('div'); t.style.flex = '1'; const a = document.createElement('div'), b = document.createElement('b'); a.textContent = GP_ERR[n] || 'Errore'; b.textContent = cod; b.style.cssText = 'user-select:all;-webkit-user-select:all;color:#ffd866'; t.append(a, b);
    const bt = (x, f) => { const q = document.createElement('button'); q.textContent = x; q.style.cssText = 'min-height:40px;padding:0 12px'; q.onclick = f; return q; };
    d.append(t, bt('Copia', () => gpErrCopia(gpErrLog().filter(x => x.cod === cod).slice(0, 1))), bt('Chiudi', () => d.remove())); document.documentElement.appendChild(d);
  };
  document.body ? go() : addEventListener('DOMContentLoaded', go);
}
// in che punto siamo: se l'app muore, alla riapertura si sa durante che cosa
// limite di memoria del browser e memoria del dispositivo (quella usata Chrome non la dice davvero: è arrotondata e vecchia di minuti)
function gpMem() { const m = typeof performance !== 'undefined' && performance.memory, d = navigator.deviceMemory; return (m ? ', limite ' + Math.round(m.jsHeapSizeLimit / 1e6) + ' MB' : '') + (d ? ', dispositivo ' + d + ' GB' : ''); }
const gpVivo = f => { const k = GP_ERR_APP.key + '_vivo', x = (f || 'uso') + gpMem() + '@' + GP_ERR_APP.ver(); localStorage.setItem(k, x); try { sessionStorage.setItem(k, '1'); } catch (e) { } };   // con la versione: dopo un aggiornamento si sa se è successo con quella vecchia
let GP_SCHEDA = false;   // all'avvio: questa scheda era viva e non si è mai chiusa
function gpCrollo(p, k) {   // è stato un crollo vero?
  const fz = p.split(',')[0], n = typeof performance !== 'undefined' && performance.getEntriesByType ? (performance.getEntriesByType('navigation')[0] || {}).type : '';
  let due = false; try { due = /^(settimana|apertura)/.test(fz) && localStorage.getItem(k + '_ult') === fz; localStorage.setItem(k + '_ult', fz); } catch (e) { }
  return due || (GP_SCHEDA && n === 'reload');
}
function gpFase(f) { GPE.fase = f || ''; try { if (document.visibilityState === 'visible') gpVivo(f); } catch (e) { } }
if (typeof window !== 'undefined' && typeof document !== 'undefined' && window.addEventListener) {
  document.addEventListener('DOMContentLoaded', () => { GPE.js = gpErrJs(); });
  window.addEventListener('error', e => {
    const t = e.target; if (t && t !== window && (t.tagName === 'SCRIPT' || t.tagName === 'LINK')) { gpErr(navigator.onLine === false ? 101 : 102, String(t.src || t.href).split('/').slice(-2).join('/')); return; }
    if (t && t !== window) return; if (/ResizeObserver|^Script error/.test(e.message || '')) return;
    gpErr(e.error && e.error.name === 'QuotaExceededError' ? 202 : 401, e.error || { message: e.message, filename: e.filename, lineno: e.lineno });
  }, true);
  window.addEventListener('unhandledrejection', e => { const r = e.reason; if (r && (r.name === 'AbortError' || r.name === 'NotAllowedError')) return; gpErr(r && r.name === 'QuotaExceededError' ? 202 : r instanceof TypeError && /fetch|network|load failed/i.test(r.message) ? (navigator.onLine === false ? 101 : 103) : 402, r); });
  const ce = console.error; console.error = function (...a) { const e = a.find(x => x instanceof Error); if (e) gpErr(403, e, false); return ce.apply(console, a); };
  // chiusura improvvisa. V.0.173.0: il segno da solo non basta, perché chiudendo tutta la finestra (o Nexus) il browser può spegnere l'app senza avvisarla,
  // e due copie aperte insieme si vedono a vicenda. Si avvisa solo se la stessa scheda riparte dopo un crollo, o se ci si ferma due volte nello stesso punto di un lavoro pesante; il resto va solo nel registro
  try {
    const k = GP_ERR_APP.key + '_vivo', era = localStorage.getItem(k); localStorage.removeItem(k); try { GP_SCHEDA = !!sessionStorage.getItem(k); } catch (e) { }
    if (era) window.addEventListener('load', () => { const f = GPE.fase; const [p, v] = era.split('@'); GPE.fase = p + (v === GP_ERR_APP.ver() ? '' : ' (successo con ' + (v || 'una versione precedente') + ')'); const c = gpCrollo(p, k); gpErr(203, c ? null : { message: 'forse una chiusura normale: solo nel registro' }, c); GPE.fase = f; });
    window.addEventListener('pagehide', () => { localStorage.removeItem(k); try { sessionStorage.removeItem(k); } catch (e) { } });
    document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' ? (localStorage.removeItem(k), sessionStorage.removeItem(k)) : gpVivo(GPE.fase));
    if (document.visibilityState === 'visible') gpVivo('avvio'); window.addEventListener('load', () => { if (!GPE.fase) gpFase('titolo'); });
  } catch (e) { window.addEventListener('load', () => gpErr(204, e)); }
}
