/* GPverse · Novanta — la stessa carriera su tutti i dispositivi (V.0.140.0)
   Le carriere stanno in un repository GitHub PRIVATO del giocatore, compresse e criptate prima dell'invio.
   Riusa l'elenco e i comandi del «cloud» di js/ui.js (CLOUD, cloudSave, cloudLoad…): quando la sincronizzazione è attiva rispondono queste funzioni.
   - Chiave d'accesso (limitata a quel repository) e password si scrivono nel gioco e restano solo nell'archivio del dispositivo:
     mai nel codice, nei salvataggi o negli errori. Della password resta solo la chiave che ne deriva, che non si può esportare.
   - chiave.json: sale e prova della password. Un ramo «carriera-…» per carriera, sempre con un solo commit:
     messaggio = scheda criptata, ora/NNN = i pezzi, prima/ = la copia precedente.
   - Due dispositivi andati avanti ognuno per conto suo non si sovrascrivono mai da soli: si sceglie. */
const SY = { on: false, repo: '', token: '', key: null, how: 'wifi', last: 0, idxAt: 0, prog: '', seen: {}, asked: '', wait: null };
const SY_API = 'https://api.github.com', SY_LS = 'gpverse_gpcalcio_sync', SY_PZ = 2e6, SY_IT = 600000, SY_MIN = 10 * 60000;
const syRef = r => 'heads/' + r, syTe = new TextEncoder(), syTd = new TextDecoder();

/* ---------- da quale copia si è partiti: { gid: { id, at, h } } ---------- */
function syBases() { try { return JSON.parse(localStorage.getItem(SY_LS) || '{}') || {}; } catch (e) { return {}; } }
function syBase(gid, v) { const b = syBases(); if (v === undefined) return b[gid] || {}; if (v) b[gid] = v; else delete b[gid]; try { localStorage.setItem(SY_LS, JSON.stringify(b)); } catch (e) { } return v; }
function syAt(gid) { if (S && S.gameId === gid && !TITLE_ON) return S.savedAt || 0; const x = slotsGet().find(z => z.gid === gid); return x ? x.at || 0 : 0; }
// ok = uguale, manda = qui è più avanti, altrove = l'altro è più avanti, due = sono andati avanti tutti e due, tolta = non c'è più, no = mai inviata
function syState(gid) {
  const c = CLOUD.idx && CLOUD.idx[gid], b = syBase(gid), at = syAt(gid);
  if (!c) return b.id ? 'tolta' : 'no';
  if (c.id === b.id) return at > (b.at || 0) ? 'manda' : 'ok';
  if (c.dev === devId() && c.ver <= at) return 'manda';        // l'ho mandata io, ma il gioco si è chiuso prima di segnarlo
  return b.id && at <= (b.at || 0) ? 'altrove' : 'due';
}

/* ---------- GitHub ---------- */
function syErr(n, txt) { const e = new Error(txt); e.sy = n; return e; }
async function syReq(m, p, body, o) {
  o = o || {}; const giri = o.giri || 3;
  for (let i = 1; ; i++) {
    let r; try {
      r = await fetch(SY_API + '/repos/' + (o.repo || SY.repo) + p, { method: m, cache: 'no-store', headers: Object.assign({ Authorization: 'Bearer ' + (o.token || SY.token), Accept: o.raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json' }, body ? { 'Content-Type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined });
      if (r.ok) return r.status === 204 ? null : o.raw ? new Uint8Array(await r.arrayBuffer()) : await r.json();
    } catch (e) { if (i >= giri || navigator.onLine === false) throw syErr(navigator.onLine === false ? 101 : 103, 'nessuna risposta da GitHub'); r = null; }
    if (r) {
      const s = r.status, pieno = s === 429 || (s === 403 && (r.headers.get('x-ratelimit-remaining') === '0' || r.headers.get('retry-after')));
      if ((o.va || []).includes(s)) return { manca: s };
      if (s === 401) throw syErr(104, 'risposta 401');
      if (pieno) throw syErr(103, 'troppe richieste');
      if (s === 403 || s === 404) throw syErr(105, 'risposta ' + s);
      if (s < 500 || i >= giri) throw syErr(103, 'risposta ' + s + ' a ' + m + ' ' + p.split('/').slice(0, 3).join('/'));
    }
    await new Promise(z => setTimeout(z, 1500 * i));
  }
}

/* ---------- criptare ---------- */
async function syKey(pass, salt, it) { const k = await crypto.subtle.importKey('raw', syTe.encode(pass.normalize('NFC')), 'PBKDF2', false, ['deriveKey']); return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: it }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); }
async function syEnc(u, chi, key) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: syTe.encode(chi) }, key || SY.key, u)), o = new Uint8Array(12 + c.length); o.set(iv); o.set(c, 12); return o; }
async function syDec(u, chi, key) { try { return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12), additionalData: syTe.encode(chi) }, key || SY.key, u.subarray(12))); } catch (e) { throw syErr(106, 'non si decripta'); } }
async function sySha(u) { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', u))].map(x => x.toString(16).padStart(2, '0')).join(''); }
async function syRamo(gid) { return 'carriera-' + (await sySha(syTe.encode('novanta:' + gid))).slice(0, 24); }

/* ---------- elenco ---------- */
async function syIndex() {
  try {
    const l = await syReq('GET', '/git/matching-refs/heads/carriera-?per_page=100'), idx = {}, seen = {};
    for (const r of l) {
      const sha = r.object.sha; let m = SY.seen[sha];
      if (!m) try {
        const c = await syReq('GET', '/git/commits/' + sha); m = JSON.parse(syTd.decode(await syDec(bytesOf(c.message.trim().split('\n').pop()), 'scheda')));
        m.ramo = r.ref.replace('refs/heads/', ''); m.sha = sha; m.tree = c.tree.sha;
      } catch (e) { if (e.sy && e.sy !== 106) throw e; syNota(e); continue; }          // una scheda rovinata non nasconde le altre
      seen[sha] = idx[m.gid] = m;
    }
    SY.seen = seen; CLOUD.idx = idx; SY.idxAt = Date.now(); CLOUD.err = '';
  } catch (e) { syNota(e); CLOUD.idx = CLOUD.idx || {}; SY.idxErr = e; return null; }
  SY.idxErr = null; return CLOUD.idx;
}
const SY_TX = { 107: 'Un altro dispositivo ha inviato nello stesso momento: controlla e riprova.', 101: 'Sei senza rete: riprovo più tardi.', 103: 'GitHub non risponde: riprovo più tardi.', 104: 'GitHub non accetta più la chiave (scaduta, cancellata o copiata male): scollega e ricollega con una chiave nuova.', 105: 'La chiave non può leggere o scrivere quel repository: controlla nome e permesso «Contents: Read and write».', 106: 'La password non corrisponde a quella con cui sono state criptate le carriere.' };
// ogni inciampo lascia il codice nell'elenco e la spiegazione nel Menu; la barra compare solo se l'hai chiesto tu
function syNota(e, mostra) {
  const n = e && e.sy || 403, cod = typeof gpErr === 'function' ? gpErr(n, e, !!mostra) : '';
  CLOUD.err = (SY_TX[n] || 'La sincronizzazione si è fermata.') + (cod ? ' ' + cod : ''); return CLOUD.err;
}

/* ---------- invio ---------- */
// la partita a pezzi, nello stesso testo di slotParts(): S, \u0001, anagrafe
function* syPezzi() {
  const s = Object.assign({}, S, { savedAt: 0 }), big = Object.keys(s).filter(k => Array.isArray(s[k]) && s[k].length > 400), base = Object.assign({}, s); big.forEach(k => { delete base[k]; });
  const giro = function* (n, passo, f) { let v = ''; for (let i = 0; i < n; i += passo) { const t = f(i).slice(1, -1); if (t) { yield v + t; v = ','; } } };
  yield JSON.stringify(base).slice(0, -1);
  for (const k of big) { yield ',' + JSON.stringify(k) + ':['; yield* giro(s[k].length, 400, i => JSON.stringify(s[k].slice(i, i + 400))); yield ']'; }
  yield '}\u0001'; if (!DB) return;
  const h = dbHead(), t = h.indexOf('"pl":0'), d = DB, ids = Object.keys(d.pl); yield h.slice(0, t) + '"pl":['; yield* giro(ids.length, DB_CH, i => dbChunk(d, ids, i)); yield ']' + h.slice(t + 6);
}
// la compressione a sorsi da mezzo MB: tutta insieme fermava lo schermo per qualche secondo
async function syGz(b) {
  const c = new CompressionStream('gzip'), w = c.writable.getWriter(), fine = new Response(c.readable).arrayBuffer(), u = new Uint8Array(await b.arrayBuffer());
  for (let i = 0; i < u.length; i += 5e5) { await w.write(u.subarray(i, i + 5e5)); await new Promise(z => setTimeout(z, 0)); }
  await w.close(); return new Uint8Array(await fine);
}
// la fotografia: un pezzo per volta, così lo schermo risponde. Se intanto tocchi qualcosa o passa una settimana si ricomincia; al terzo giro tutto di fila
let SY_TOC = 0;
async function syFoto() {
  const chi = () => [S && S.gameId, S && S.season, S && S.week, S && S.msgId, DB && DB.v, DB && DB.next, WK_BUSY, SY_TOC].join();
  for (let g = 1; g <= 3; g++) {
    const k0 = chi(), l = []; let t = performance.now(), ok = true;
    for (const p of syPezzi()) { l.push(syTe.encode(p)); if (g < 3 && performance.now() - t > 30) { await new Promise(z => setTimeout(z, 4)); if (chi() !== k0) { ok = false; break; } t = performance.now(); } }
    if (ok) return { blob: new Blob(l), at: S.savedAt || Date.now(), meta: slotMeta() }; if (!S || WK_BUSY) return null;
  }
}
function syNet() {       // con «solo Wi-Fi» il telefono che non sa dire su che rete è non invia da solo; il PC sì
  if (navigator.onLine === false) return false; if (SY.how === 'mano') return false; if (SY.how === 'sempre') return true;
  const c = navigator.connection; if (c && c.saveData) return false; if (c && c.type) return c.type !== 'cellular';
  return !/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
}
const syQui = m => `${esc(seasonLabel(m.season))}, settimana ${m.week}`, syOra = t => new Date(t).toLocaleString('it-IT', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
function syProg(t) { SY.prog = t; document.querySelectorAll('[data-syp]').forEach(e => { e.textContent = t; }); }
async function sySave(o) {
  o = o || {};
  if (!SY.on || CLOUD.busy || !S || !S.gameId || SAVE_STALE || WK_BUSY) { if (o.ora) toast(CLOUD.busy ? 'Sto già inviando' : 'Adesso non si può inviare: riprova tra poco'); return false; }
  if (!o.ora && !syNet()) { if (!o.quiet) toast('Salvato su questo dispositivo. Per gli altri: Menu → Invia adesso'); return false; }
  const gid = S.gameId, meta = slotMeta(), at = S.savedAt || Date.now(), dico = t => { syProg(t); };
  CLOUD.busy = true; SY.last = Date.now(); const bg = o.bg ? await (SY.foto = syFoto().catch(() => null)) : null;   // bg: si esce, la partita si fotografa subito e il resto va in sottofondo
  dico('Controllo gli altri dispositivi…'); cloudRefreshUI();
  try {
    const idx = await syIndex(); if (!idx) { if (o.ora) syNota(SY.idxErr, true); return false; }
    let cur = idx[gid]; const st = syState(gid), altro = cur && cur.id !== syBase(gid).id && !(cur.dev === devId() && cur.ver <= at);
    if (st === 'tolta' && o.quiet) { CLOUD.err = 'Questa carriera è stata tolta dall\'archivio da un altro dispositivo: non la rimetto da solo. Per rimandarla: Invia adesso.'; return false; }
    if (altro) {
      if (o.quiet) { CLOUD.err = `Su ${cur.devn || 'un altro dispositivo'} questa carriera è andata avanti per conto suo: non ho sovrascritto niente. Per scegliere: Invia adesso.`; return false; }
      const r = await modal('Due versioni della stessa carriera', `<p>Questa carriera è andata avanti anche altrove.</p><p><b>${esc(cur.devn || 'Altro dispositivo')}</b>: ${syQui(cur)}, salvata il ${syOra(cur.ver)}.</p><p><b>Questo dispositivo</b>: ${syQui(meta)}, salvata il ${syOra(at)}.</p><p class="mute">Quella che non scegli viene sostituita.</p>`, [['Decido dopo', 'pri'], ['Prendo l\'altra'], ['Tengo questa', 'danger']]);
      if (r.i === 1) { CLOUD.busy = false; await syLoad(gid); return false; }
      if (r.i !== 2) return false;
    }
    if (WK_BUSY || !bg && (!S || S.gameId !== gid)) return false;
    dico('Preparo la carriera…'); const f = bg || await syFoto(); if (!f) return false; const m2 = f.meta, at2 = f.at, bytes = f.blob;
    const h = await sySha(await bytes.arrayBuffer()), b = syBase(gid);
    if (cur && cur.id === b.id && b.h === h) { syBase(gid, { id: b.id, at: at2, h }); if (!o.quiet) toast('Già aggiornata su tutti i dispositivi'); return true; }   // si è solo aperta e chiusa
    const gz = await syGz(bytes);
    const id = Date.now().toString(36) + '-' + [...crypto.getRandomValues(new Uint8Array(6))].map(x => x.toString(16).padStart(2, '0')).join(''), n = Math.ceil(gz.length / SY_PZ), sh = []; let fatti = 0, k = 0;
    dico('Invio 0%');
    const lav = async () => { while (k < n) { const i = k++, e = await syEnc(gz.subarray(i * SY_PZ, (i + 1) * SY_PZ), id + ':' + i + '/' + n); sh[i] = (await syReq('POST', '/git/blobs', { content: b64of(e), encoding: 'base64' })).sha; dico(`Invio ${Math.round(++fatti * 100 / n)}%`); } };
    await Promise.all([lav(), lav()]);
    const M = Object.assign(m2, { id, n, ver: at2, dev: devId(), devn: devName(), kb: Math.round(gz.length / 1024) });
    const tr = sh.map((s, i) => ({ path: 'ora/' + String(i).padStart(3, '0'), mode: '100644', type: 'blob', sha: s }));
    tr.push({ path: 'ora/scheda', mode: '100644', type: 'blob', content: b64of(await syEnc(syTe.encode(JSON.stringify(M)), 'scheda')) });
    if (cur) { const v = (await syReq('GET', '/git/trees/' + cur.tree)).tree.find(x => x.path === 'ora'); if (v) tr.push({ path: 'prima', mode: '040000', type: 'tree', sha: v.sha }); }
    const tree = await syReq('POST', '/git/trees', { tree: tr });
    const chi = { name: 'Novanta', email: 'novanta@users.noreply.github.com' }, c = await syReq('POST', '/git/commits', { message: 'GPverse · Novanta\n\n' + b64of(await syEnc(syTe.encode(JSON.stringify(M)), 'scheda')), tree: tree.sha, parents: [], author: chi, committer: chi });
    // un ultimo sguardo: se nel frattempo ha inviato un altro dispositivo, ci si ferma
    const ramo = await syRamo(gid), via = await syReq('GET', '/git/ref/' + syRef(ramo), null, { va: [404] }), mentre = () => syErr(107, 'un altro dispositivo ha inviato nello stesso momento');
    if (cur ? via.manca || via.object.sha !== cur.sha : !via.manca) throw mentre();
    if (cur) await syReq('PATCH', '/git/refs/' + syRef(ramo), { sha: c.sha, force: true });
    else if ((await syReq('POST', '/git/refs', { ref: 'refs/' + syRef(ramo), sha: c.sha }, { va: [422] })).manca) throw mentre();
    Object.assign(M, { ramo, sha: c.sha, tree: tree.sha }); CLOUD.idx = Object.assign({}, CLOUD.idx, { [gid]: M }); SY.seen[c.sha] = M;
    syBase(gid, { id, at: at2, h }); CLOUD.err = ''; SY.last = Date.now(); if (!o.quiet) toast('Inviata: la ritrovi sugli altri dispositivi'); return true;
  } catch (e) { syNota(e, !o.quiet && !o.bg); return false; }
  finally { CLOUD.busy = false; syProg(''); cloudRefreshUI(); }
}

/* ---------- ricevere ---------- */
async function syLoad(gid, prima) {
  if (!SY.on || CLOUD.busy) { toast('Sto ancora lavorando con l\'archivio: riprova tra poco'); return false; }
  CLOUD.busy = true; toast('Scarico la carriera…');
  const o = document.createElement('div'); o.id = 'avOv'; o.innerHTML = '<div><b>Scarico la carriera</b><span data-syp></span></div>'; document.body.appendChild(o);
  try {
    const idx = await syIndex(); if (!idx) throw SY.idxErr; const m = idx[gid]; if (!m) { toast('Questa carriera non è più nell\'archivio'); return false; }
    const all = (await syReq('GET', '/git/trees/' + m.tree + '?recursive=1')).tree, dir = prima ? 'prima/' : 'ora/', tr = {}; all.forEach(x => { if (x.type === 'blob' && x.path.startsWith(dir)) tr[x.path.slice(dir.length)] = x.sha; });
    if (!tr.scheda) { toast('Non c\'è una copia precedente'); return false; }
    const q = JSON.parse(syTd.decode(await syDec(bytesOf(syTd.decode(await syReq('GET', '/git/blobs/' + tr.scheda, null, { raw: 1 })).trim()), 'scheda')));
    if (syVer(q.v) > syVer(GAME.version)) { await modal('Prima aggiorna il gioco', `Questa carriera è stata salvata con la ${esc(q.v)}, qui c'è la ${esc(GAME.version)}. Chiudi e riapri il gioco con la rete attiva, poi riprova.`, [['Ho capito', 'pri']]); return false; }
    const pz = []; let k = 0, fatti = 0; const lav = async () => { while (k < q.n) { const i = k++; pz[i] = await syDec(await syReq('GET', '/git/blobs/' + tr[String(i).padStart(3, '0')], null, { raw: 1 }), q.id + ':' + i + '/' + q.n); syProg(`${Math.round(++fatti * 100 / q.n)}%`); } };
    await Promise.all([lav(), lav(), lav()]);
    const txt = await new Response(new Blob(pz).stream().pipeThrough(new DecompressionStream('gzip'))).text(), t = txt.indexOf('\u0001'); if (t < 0) throw syErr(302, 'carriera incompleta');
    // la carriera aperta adesso, se è un'altra, va nel suo cassetto (anche dalla schermata iniziale)
    const act = slotsGet().find(z => z.act); if ((S && S.gameId ? S.gameId : act && act.gid) !== gid && (S || hasLocal()) && !(await slotStash())) return false;
    SAVE_STALE = false; clearTimeout(SAVE_T); SAVE_T = null; loadParts(txt.slice(0, t), txt.slice(t + 1), prima ? 'Copia precedente caricata' : 'Carriera aggiornata');
    if (typeof gpFase === 'function') gpFase('gioco');
    syBase(gid, prima ? { id: m.id, at: 0 } : { id: q.id, at: S.savedAt }); SY.last = Date.now(); CLOUD.err = ''; return true;
  } catch (e) { syNota(e, true); return false; }
  finally { CLOUD.busy = false; o.remove(); syProg(''); }
}
function syVer(v) { return String(v || '').replace(/^V\./, '').split('.').reduce((a, b) => a * 1000 + (+b || 0), 0); }
async function syDelete(gid) {
  try { const idx = await syIndex(); if (!idx) throw SY.idxErr; const m = idx[gid]; if (m) await syReq('DELETE', '/git/refs/' + syRef(m.ramo), null, { va: [422, 404] }); delete CLOUD.idx[gid]; syBase(gid, null); } catch (e) { syNota(e, true); }
}

/* ---------- da solo: mentre giochi, quando esci dall'app, quando torni ---------- */
function syAuto(min) {
  if (!SY.on || CLOUD.busy || !S || TITLE_ON || !syNet() || Date.now() - SY.last < (min || SY_MIN)) return;
  if (WK_BUSY || (typeof AV !== 'undefined' && AV.on)) return;
  const st = syState(S.gameId); if (st === 'ok' || SY.asked && st !== 'manda' && st !== 'no') return;
  SY.last = Date.now(); setTimeout(() => sySave({ quiet: true }), min ? 0 : 1500);
}
async function syCheck() {      // un altro dispositivo è più avanti? si propone, una volta sola per ogni versione
  if (!SY.on || CLOUD.busy || Date.now() - SY.idxAt < 60000 || navigator.onLine === false) return;
  const gia = SY.idxAt; if (!(await syIndex()) && gia) return; cloudRefreshUI(); if (!S || TITLE_ON || WK_BUSY || (typeof AV !== 'undefined' && AV.on) || document.querySelector('.modal') || CLOUD.busy) return;
  const gid = S.gameId, c = CLOUD.idx[gid], st = syState(gid); if (!c || (st !== 'altrove' && st !== 'due') || SY.asked === c.id) return; SY.asked = c.id;
  const r = await modal('Hai giocato altrove', syAltrove(c, st, slotMeta()), [['Resto qui'], ['Continuo da lì', 'pri']]); if (r.i === 1) syLoad(gid);
}
function syAltrove(c, st, q) { return `<p>Su <b>${esc(c.devn || 'un altro dispositivo')}</b> questa carriera è a ${syQui(c)} (salvata il ${syOra(c.ver)}).</p><p>Qui è a ${syQui(q)}.</p>${st === 'due' ? '<p class="mute">Anche qui la partita è stata salvata dopo l\'ultimo invio: se prendi l\'altra, quella parte si perde.</p>' : ''}`; }

/* ---------- collegare questo dispositivo ---------- */
function syRepoDi() { const m = /^([\w-]+)\.github\.io$/.exec(location.hostname); return m ? m[1] + '/Novanta-dati' : ''; }
async function syConnect(v) {
  v = v || { repo: syRepoDi(), token: '' };
  const own = v.repo.split('/')[0], url = 'https://github.com/settings/personal-access-tokens/new?name=' + encodeURIComponent('Novanta ' + devName()) + '&description=Novanta&expires_in=365&contents=write' + (own ? '&target_name=' + encodeURIComponent(own) : '');
  let r = await modal('Collega questo dispositivo', `${v.err ? `<p style="color:var(--bad)">${esc(v.err)}</p>` : ''}<p>Le carriere vanno in un tuo repository GitHub <b>privato</b>, criptate prima di partire.</p>
    <label>Repository (nome/repository)</label><input id="syR" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(v.repo)}">
    <label>Chiave d'accesso</label><input id="syT" type="password" autocomplete="off" value="${esc(v.token)}">
    <p class="mute" style="font-size:.82rem"><a href="${esc(url)}" target="_blank" rel="noopener noreferrer" style="color:var(--acc)">Crea la chiave su GitHub</a>: in «Repository access» scegli «Only select repositories» e solo quel repository, poi controlla che ci sia «Contents: Read and write». Una chiave per dispositivo: resta soltanto qui.</p>`,
    [['Annulla'], ['Avanti', 'pri']], () => ({ repo: $('#syR').value.trim().replace(/^https:\/\/github\.com\//, '').replace(/(\.git)?\/*$/, ''), token: $('#syT').value.trim() }));
  if (r.i !== 1) return false; const d = r.data, o = { repo: d.repo, token: d.token }, ko = e => syConnect(Object.assign({}, d, { err: typeof e === 'string' ? e : syNota(e) }));
  if (!/^[\w.-]+\/[\w.-]+$/.test(d.repo) || !d.token) return ko('Servono il repository, scritto nome/repository, e la chiave.');
  if (!(window.crypto && crypto.subtle) || typeof CompressionStream === 'undefined') return ko('Questo browser è troppo vecchio per criptare le carriere: aggiornalo.');
  try {
    toast('Controllo la chiave…'); const R = await syReq('GET', '', null, o); if (R.private !== true) return ko('Quel repository è pubblico: rendilo privato su GitHub, poi riprova.');
    await syReq('POST', '/git/blobs', { content: 'Novanta', encoding: 'utf-8' }, Object.assign({ va: [409] }, o));   // la chiave può scrivere? (409: repository ancora vuoto)
    const leggi = async () => { const f = await syReq('GET', '/contents/chiave.json', null, Object.assign({ va: [404] }, o)); return f.manca ? null : JSON.parse(syTd.decode(bytesOf(f.content.replace(/\s/g, '')))); };
    let k = await leggi(), key = null, err = '';
    while (!key) {
      r = await modal(k ? 'La tua password' : 'Scegli una password', `${err ? `<p style="color:var(--bad)">${esc(err)}</p>` : ''}<p>${k ? 'La stessa che hai scelto sul primo dispositivo.' : 'Cripta le carriere: sarà la stessa su tutti i dispositivi. <b>Segnala da qualche parte</b>: se la perdi, le copie nell\'archivio non si aprono più.'}</p><label>Password</label><input id="syP" type="password" autocomplete="${k ? 'current' : 'new'}-password">${k ? '' : '<label>Ripeti la password</label><input id="syP2" type="password" autocomplete="new-password">'}`, [['Annulla'], ['Collega', 'pri']], () => [$('#syP').value, k ? '' : $('#syP2').value]);
      if (r.i !== 1) return false; const [p, p2] = r.data;
      if (!k && p.length < 10) { err = 'Almeno 10 caratteri.'; continue; } if (!k && p !== p2) { err = 'Le due password sono diverse.'; continue; }
      toast('Un momento…');
      if (k) { const q = await syKey(p, bytesOf(k.sale), k.giri); try { await syDec(bytesOf(k.prova), 'prova', q); key = q; } catch (e) { err = 'La password non è quella giusta.'; } continue; }
      const sale = crypto.getRandomValues(new Uint8Array(16)), q = await syKey(p, sale, SY_IT), j = { nota: 'GPverse · Novanta: serve ad aprire le carriere, non cancellare. La password non è qui.', v: 1, sale: b64of(sale), giri: SY_IT, prova: b64of(await syEnc(syTe.encode('novanta'), 'prova', q)) };
      const w = await syReq('PUT', '/contents/chiave.json', { message: 'GPverse · Novanta', content: b64of(syTe.encode(JSON.stringify(j, null, 1))) }, Object.assign({ va: [409, 422] }, o));
      if (w.manca) { k = await leggi(); if (!k) throw syErr(103, 'risposta ' + w.manca + ' alla prima scrittura'); err = 'Un altro dispositivo ha appena scelto la password: scrivi quella.'; } else key = q;
    }
    Object.assign(SY, { on: true, repo: d.repo, token: d.token, key, seen: {}, last: 0 });
    if (!(await syTieni())) toast('Collegato, ma questo browser non lo ricorderà alla prossima apertura');
  } catch (e) { return ko(e); }
  CLOUD.st = 'on'; CLOUD.err = ''; await syIndex(); TITLE_ON ? showTitle() : cloudRefreshUI();
  const n = Object.keys(CLOUD.idx || {}).length;
  if (S && !TITLE_ON && syState(S.gameId) === 'no') { r = await modal('Dispositivo collegato', `${n ? `Nell'archivio ${n === 1 ? 'c\'è già una carriera' : 'ci sono già ' + n + ' carriere'}: la trovi nell'elenco. ` : ''}Mando anche quella aperta adesso? Pesa circa 12-15 MB.`, [['Dopo'], ['Invia', 'pri']]); if (r.i === 1) sySave({ ora: true }); }
  else toast(n ? 'Collegato: le carriere sono nell\'elenco' : 'Collegato');
  return true;
}
const syTieni = () => idbPut('sync', { repo: SY.repo, token: SY.token, key: SY.key, how: SY.how });
async function syOff() {
  const r = await modal('Scollegare questo dispositivo?', 'Chiave e password si cancellano da qui. Le carriere restano su questo dispositivo e nell\'archivio.', [['Annulla'], ['Scollega', 'danger']]); if (r.i !== 1) return;
  await idbPut('sync', null); Object.assign(SY, { on: false, token: '', key: null, seen: {} }); CLOUD.st = 'off'; CLOUD.idx = null; CLOUD.err = ''; TITLE_ON ? showTitle() : render();
}
async function syInit() {
  if (window.claude && window.claude.use) return;          // dentro Claude c'è già il suo cloud
  const d = await idbGet('sync'); if (!d || !d.token || !d.key) return;
  Object.assign(SY, { on: true, repo: d.repo, token: d.token, key: d.key, how: d.how || 'wifi', last: Date.now() - SY_MIN / 2 }); CLOUD.st = 'on'; cloudRefreshUI(); await syIndex(); cloudRefreshUI();
}

/* ---------- pagine ---------- */
const SY_LAB = { ok: 'uguale su tutti i dispositivi', manda: 'da inviare', altrove: 'più avanti su un altro dispositivo', due: 'due versioni diverse', tolta: 'tolta dall\'archivio', no: 'mai inviata' };
function syHTML() {
  if (window.claude && window.claude.use) return '';
  if (!SY.on) return `<div class="card"><h3>Su tutti i dispositivi</h3><p class="mute">Continua la stessa carriera su telefono, portatile e PC: il gioco la tiene, criptata, in un tuo repository GitHub privato.</p><button class="pri" id="syGo">Collega questo dispositivo</button></div>`;
  const st = S && S.gameId ? syState(S.gameId) : '', c = S && CLOUD.idx && CLOUD.idx[S.gameId];
  return `<div class="card"><h3>Su tutti i dispositivi</h3><div class="kv"><span>Questa carriera</span><span id="sySt">${!CLOUD.idx || SY.idxErr ? 'non controllata' : SY_LAB[st] || ''}</span>${c ? `<span>Ultimo invio</span><span>${esc(c.devn)}, ${syOra(c.ver)}</span>` : ''}</div>
    <div class="row" style="margin-top:10px"><button class="pri" id="sySend">Invia adesso</button>${st === 'altrove' || st === 'due' ? '<button id="syGet">Continua da lì</button>' : ''}<button id="syPrev">Copia precedente</button></div>
    <label>Invio automatico (12-15 MB ogni volta)</label><select id="syHow">${[['wifi', 'Solo con il Wi-Fi'], ['sempre', 'Sempre'], ['mano', 'Mai, premo io']].map(([k, t]) => `<option value="${k}"${SY.how === k ? ' selected' : ''}>${t}</option>`).join('')}</select>
    <p class="mute" style="font-size:.82rem;margin-top:10px">Parte quando salvi, quando esci e ogni tanto mentre giochi.</p><button id="syKo">Scollega</button></div>`;
}
function syBind() {
  const on = (s, f) => { const b = $(s); if (b) b.onclick = f; }; on('#syGo', () => syConnect()); on('#syKo', syOff);
  on('#sySend', () => { saveLocalNow(); sySave({ ora: true }); }); on('#syGet', () => syLoad(S.gameId));
  on('#syPrev', async () => { const r = await modal('Copia precedente', 'Si riapre la carriera com\'era al penultimo invio. Quella che stai giocando su questo dispositivo viene sostituita.', [['Annulla', 'pri'], ['Riapri', 'danger']]); if (r.i === 1) syLoad(S.gameId, true); });
  const h = $('#syHow'); if (h) h.onchange = () => { SY.how = h.value; syTieni(); };
}
if (typeof VIEWS !== 'undefined' && VIEWS.salva) {
  const _v = VIEWS.salva, _b = BIND.salva;
  VIEWS.salva = () => _v().replace('<div class="card"><h3>File</h3>', () => `<div id="syBox" style="display:contents">${syHTML()}</div><div class="card"><h3>File</h3>`);
  BIND.salva = () => { _b(); syBind(); };
}
if (typeof showTitle === 'function') { const _t = showTitle; showTitle = function () { const r = _t.apply(this, arguments), i = $('#bImp'); if (i && !SY.on && !(window.claude && window.claude.use)) { const b = document.createElement('button'); b.id = 'syGo'; b.textContent = 'Collega gli altri dispositivi'; i.after(b); b.onclick = () => syConnect(); } return r; }; }
// il «cloud» di js/ui.js risponde con queste funzioni quando la sincronizzazione è attiva
{ const _s = cloudSave, _l = cloudLoad, _d = cloudDelete, _i = cloudIndex, _h = cloudStHTML, _r = cloudRefreshUI;
  cloudSave = function (o) { return SY.on ? sySave(o) : _s(o); }; cloudLoad = function (g) { return SY.on ? syLoad(g) : _l(g); };
  cloudDelete = function (g) { return SY.on ? syDelete(g) : _d(g); }; cloudIndex = function () { return SY.on ? syIndex() : _i(); };
  cloudStHTML = function () { if (!SY.on) return window.claude && window.claude.use ? _h() : '☁ Per giocare la stessa carriera su più dispositivi collegali qui sotto, oppure usa Esporta/Importa.'; return `☁ <b>Sincronizzazione attiva</b> <span data-syp>${esc(SY.prog)}</span>${CLOUD.err ? '<br><span style="color:var(--bad)">' + esc(CLOUD.err) + '</span>' : ''}`; };
  cloudRefreshUI = function () {
    if (!SY.on) return _r(); const m = document.querySelector('.modal');
    if (TITLE_ON && !m && $('#tCloud') && !$('#bSlots') && slotsAll().length) return showTitle();
    const t = $('#slotBox'); if (t) { t.innerHTML = slotsHTML(); slotsBind(() => S && !TITLE_ON ? render() : showTitle()); } const c = $(TITLE_ON ? '#tCloud' : '#cloudSt'); if (c) c.innerHTML = cloudStHTML(); const b = $('#syBox'); if (b && !m) { b.innerHTML = syHTML(); syBind(); }
  };
  const _n = cloudNewer; cloudNewer = function (x, c) { if (!SY.on) return _n(x, c); const s = x ? syState(x.gid) : 'altrove'; return s === 'altrove' || s === 'due'; };
  const _w = cloudWait; cloudWait = function () { if (!SY.on || Date.now() - SY.idxAt < 60000 || navigator.onLine === false) return _w(); SY.wait = SY.wait || syIndex().finally(() => { SY.wait = null; }); return Promise.race([SY.wait, new Promise(r => setTimeout(r, 6000))]); };
  cloudFoto = async function () { if (!CLOUD.busy || !SY.foto) return true; const o = document.createElement('div'); o.id = 'avOv'; o.innerHTML = '<div><b>Salvo la carriera</b></div>'; document.body.appendChild(o); await SY.foto; o.remove(); return true; };
  const _t = slotTouch; slotTouch = function () { const r = _t.apply(this, arguments); syAuto(); return r; };
}
if (typeof window !== 'undefined' && window.addEventListener) {
  ['pointerdown', 'click', 'keydown', 'change'].forEach(k => document.addEventListener(k, () => { SY_TOC++; }, true));
  window.addEventListener('load', () => syInit().catch(e => syNota(e)));
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' ? syAuto(3 * 60000) : syCheck());
  window.addEventListener('online', () => syCheck());
}
