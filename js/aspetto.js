/* GPverse · Novanta — l'aspetto del personaggio (V.0.161.0)
   Il volto del protagonista si sceglie alla creazione e si può cambiare dalla pagina Vita (tutte le modalità) o dalla propria scheda:
   è uno dei ritratti di js/volto.js, quindi cresce e invecchia da solo. Sta in S.player.volto; senza scelta decide il gioco, come prima. */
'use strict';
// dei ritratti maschili: capelli (b biondi, r rossi, c castani, n neri), taglio (c corti, z rasati, l lunghi o mossi, i ricci), occhi (a azzurri, v verdi o grigi, s scuri), da adulto (b barba, f baffi, o occhiali, p viso pulito)
const ASP_T = { 0: 'ccap', 1: 'bcap', 2: 'czvp', 3: 'rlap', 4: 'bivf', 5: 'clvo', 6: 'czsp', 7: 'ncap', 8: 'ccsp', 9: 'nisp', 10: 'nzsb', 11: 'bcap', 12: 'ccsp', 13: 'ncvf', 14: 'czvp', 15: 'nlsp', 16: 'ciso', 17: 'ccsp', 18: 'nlvp',
  19: 'ccvb', 20: 'clsp', 21: 'ncsp', 22: 'ncsb', 23: 'czsp', 24: 'ncsp', 25: 'nisf', 26: 'nlso', 27: 'ncsp', 28: 'nisb', 29: 'nzsp', 30: 'nisp', 31: 'ncsf', 32: 'nisp', 45: 'clsp' };
const ASP_F = [
  ['Pelle', { 1: 'chiara', 2: 'olivastra', 3: 'ambrata', 4: 'scura' }],
  ['Capelli', { b: 'biondi', r: 'rossi', c: 'castani', n: 'neri' }], ['Taglio', { c: 'corti', z: 'rasati', l: 'lunghi o mossi', i: 'ricci' }],
  ['Occhi', { a: 'azzurri', v: 'verdi o grigi', s: 'scuri' }], ['Da adulto', { b: 'con la barba', f: 'con i baffi', o: 'con gli occhiali', p: 'viso pulito' }]];
function aspTono(i) { return +F_ALBUM[i][1]; }
function aspPelle(i) { const t = aspTono(i); return t <= 1 ? '1' : t <= 3 ? '2' : t === 6 || t === 5 ? '4' : '3'; }
function aspTratti(i) { return ASP_T[i] ? aspPelle(i) + ASP_T[i] : null; }
/** i ritratti che rispondono ai filtri (una lettera per filtro, '' = tutti) */
function aspLista(f, g) { return F_ALBUM.map((x, i) => i).filter(i => F_ALBUM[i][0] === (g || 'm') && (f || []).every((v, k) => !v || (aspTratti(i) || '')[k] === v)); }
function aspDi(i) { const t = aspTratti(i); return t ? `pelle ${ASP_F[0][1][t[0]]}, capelli ${ASP_F[1][1][t[1]]} ${ASP_F[2][1][t[2]]}, occhi ${ASP_F[3][1][t[3]]}` : ''; }

/* ---------- il volto scelto vale dappertutto ---------- */
{ const _fw = fWho; fWho = function (p) { return p && p.vi != null && F_ALBUM[p.vi] ? p.vi : _fw.apply(this, arguments); }; }   // vi: un ritratto preciso (le anteprime)
{ const _fm = faceOfMe; faceOfMe = function () { const r = _fm.apply(this, arguments), i = S.player.volto; if (i != null && F_ALBUM[i]) (S.volti || (S.volti = {}))[r.seed] = i; return r; }; }   // anche se poi cambi nome
{ const _ft = fTone0; fTone0 = function () { const i = S && S.player ? S.player.volto : null; return i != null && F_ALBUM[i] ? aspTono(i) : _ft.apply(this, arguments); }; }   // la famiglia ti somiglia
/** cambia il volto: chi aveva quello scelto prende il tuo di prima; i parenti con una carnagione troppo diversa ne ricevono un altro */
function aspSet(i) {
  const p = S.player; if (!p || !F_ALBUM[i]) return false;
  const me = faceOfMe(), old = fWho(me), m = S.volti || (S.volti = {}), B = S.voltiB || (S.voltiB = {}), k = fKid(i);
  p.volto = i; Object.keys(m).forEach(s => { if (s !== me.seed && m[s] === i) m[s] = old; }); m[me.seed] = i;
  Object.keys(B).forEach(s => { if (B[s][0] === k) delete B[s]; }); delete B[me.seed]; if (me.age != null && me.age < 8) B[me.seed] = [k, S.season || 0];
  const v = S.vita; if (v) { const t = aspTono(i), via = o => { const s = o.seed, j = m[s]; if (j != null && fTd(aspTono(j), o.tone != null ? o.tone : t) > 2) { delete m[s]; delete B[s]; } };
    if (v.fam) v.fam.gen.concat(v.fam.fr).forEach(o => via(faceOfPerson(o, o.r))); (v.figli || []).forEach(f => via(faceOfPerson({ n: f.n, b: f.b, g: f.g }, 'figlio')));
    if (v.fam && typeof gmSync === 'function') gmSync(); }
  return true;
}
['newGame', 'newCoachGame', 'newExecGame', 'newPresGame'].forEach(n => { const f = { newGame, newCoachGame, newExecGame, newPresGame }[n], w = function (cfg) { const r = f.apply(this, arguments); if (cfg && cfg.volto != null && S && S.player && S.player.volto !== cfg.volto) aspSet(cfg.volto); return r; };
  if (n === 'newGame') newGame = w; else if (n === 'newCoachGame') newCoachGame = w; else if (n === 'newExecGame') newExecGame = w; else newPresGame = w; });

/* ---------- la scelta ---------- */
const ASP_ETA = [[2, '2 anni'], [6, '6'], [11, '11'], [20, '20'], [42, '42'], [70, '70']];
function aspStrip(i, g) { return `<div class="asp-eta">${ASP_ETA.map(([a, t]) => `<span>${uiFace({ vi: i, age: a, g, seed: 'asp' }, 52)}<small>${t}</small></span>`).join('')}</div>`; }
/** apre la scelta; torna il numero del ritratto, null per «decide il gioco», undefined se si annulla */
async function aspApri(sel, o) {
  o = o || {}; const g = o.g || 'm', f = ASP_F.map(() => ''); let cur = sel;
  const pr = modal('Scegli il tuo volto', `<div class="asp-f">${g === 'm' ? ASP_F.map(([n, v], k) => `<label>${n}<select data-aspf="${k}"><option value="">tutti</option>${Object.entries(v).map(([a, t]) => `<option value="${a}">${t}</option>`).join('')}</select></label>`).join('') : ''}</div><div id="aspVede"></div><div class="asp-g" id="aspG"></div>`,
    [['Annulla']].concat(o.auto ? [['Decide il gioco']] : [], [['Scelgo questo', 'pri']]));
  const box = [...document.querySelectorAll('.modal')].pop(), G = box.querySelector('#aspG'), W = box.querySelector('#aspVede'), ok = box.querySelector('button.pri');
  const vede = () => { ok.disabled = cur == null; W.innerHTML = cur == null ? '<p class="mute">Tocca un volto per vederlo da bambino ad anziano.</p>' : aspStrip(cur, g) + `<p class="mute" style="margin:4px 0 8px;font-size:.85rem">${aspDi(cur)}</p>`; };
  const griglia = () => { const l = aspLista(f, g); G.innerHTML = l.length ? l.map(i => `<button data-asp="${i}" class="${i === cur ? 'on' : ''}" title="${aspDi(i)}">${uiFace({ vi: i, age: 20, g, seed: 'asp' }, 60)}</button>`).join('') : '<p class="mute">Nessun volto così: allarga la scelta.</p>';
    G.querySelectorAll('[data-asp]').forEach(b => b.onclick = () => { cur = +b.dataset.asp; G.querySelectorAll('.on').forEach(x => x.classList.remove('on')); b.classList.add('on'); vede(); }); };
  box.querySelectorAll('[data-aspf]').forEach(s => s.onchange = () => { f[+s.dataset.aspf] = s.value; griglia(); });
  vede(); griglia();
  const r = await pr; return r.i === 0 ? undefined : o.auto && r.i === 1 ? null : cur;
}
async function aspCambia() { const g = gmMeG(), i = await aspApri(fWho(faceOfMe()), { g }); if (i == null) return; aspSet(i); saveLocal(); render(); toast('Il tuo volto è cambiato'); }

/* alla creazione */
if (typeof showCreate === 'function') { const _sc = showCreate; showCreate = function () {
  const r = _sc.apply(this, arguments), c = CREATE, cards = document.querySelectorAll('.screen > .card'); if (!c || cards.length < 2) return r;
  const d = document.createElement('div'); d.className = 'card'; d.style.marginTop = '14px'; cards[1].after(d);
  const fai = () => { d.innerHTML = `<h3>Il tuo aspetto</h3>${c.volto != null ? aspStrip(c.volto, 'm') : '<p class="mute" style="margin:0 0 8px">Per ora decide il gioco, secondo la tua origine. Se vuoi, scegli tu: il volto cresce e invecchia con te, e la tua famiglia ti somiglierà.</p>'}<button id="aspB">${c.volto != null ? 'Cambia volto' : 'Scegli il volto'}</button>`;
    d.querySelector('#aspB').onclick = async () => { const i = await aspApri(c.volto, { auto: 1 }); if (i !== undefined) { c.volto = i; fai(); } }; };
  fai(); return r; }; }
/* in Vita (tutte le modalità) e nella propria scheda da calciatore */
if (typeof vitaPageBind === 'function') { const _vb = vitaPageBind; vitaPageBind = function () {
  const r = _vb.apply(this, arguments), t = document.querySelector('#view .aff-tabs'); if (!t) return r;
  const p = S.player, d = document.createElement('div'); d.className = 'asp-me'; d.innerHTML = `${uiFace(faceOfMe(), 56)}<div><b>${esc(p.nome)} ${esc(p.cognome)}</b><br><span class="mute">${ageNow()} anni</span></div><button id="aspMe">Cambia volto</button>`;
  t.after(d); d.querySelector('#aspMe').onclick = aspCambia; return r; }; }
if (typeof BIND !== 'undefined') { const _bg = BIND.gioc; BIND.gioc = function () { const r = _bg && _bg.apply(this, arguments), f = document.querySelector('#view .plh-face'); if (f) { f.style.cursor = 'pointer'; f.title = 'Cambia volto'; f.onclick = aspCambia; } return r; }; }
