/* GPverse · Novanta — i gemelli: il tuo, quelli fra i tuoi fratelli e quelli fra i tuoi figli (V.0.158.0) */
'use strict';
/* o.gm = 1  è il TUO gemello: compie gli anni con te (gmSync tiene la data sulla tua). Al massimo uno.
   o.gf = id (fratelli) o nome (figli) dell'altro gemello.   o.om = 1  gemelli identici: stesso volto.
   v.att.tw = 1  parto gemellare in arrivo (g, n il primo; g2, n2 il secondo). */
let GM_P = null;   // solo per le prove: la stessa probabilità dappertutto
const GM_TU = () => GM_P == null ? 0.05 : GM_P, GM_FR = () => GM_P == null ? 0.04 : GM_P, GM_FIGLI = () => GM_P == null ? 0.03 : GM_P;   // un po' più spesso che nella realtà, sennò non si vedrebbero mai
function gmMio() { const v = S.vita; return v && v.fam && v.fam.fr.find(f => f.gm) || null; }
function gmMeG() { return S.player.sesso === 'f' || S.player.g === 'f' ? 'f' : 'm'; }
function gmN(o) { return (o.g === 'f' ? 'sorella' : 'fratello') + ' ' + (o.g === 'f' ? 'gemella' : 'gemello'); }
function gmNato() { const x = ageFloat(), a = ageNow(); return bondNow() - a * 52 - clamp(Math.floor((x - a) * 52), 0, 51); }
function gmFai(f, om) { f.gm = 1; f.om = om && f.g === gmMeG() ? 1 : 0; f.r = gmN(f); f.nato = gmNato(); }
const gmE = p => p.join(' e ').replace(/ e (?=[EÈ])/, ' ed ');
function gmDi(ty, o) { const v = V(); return !o.gf ? null : ty === 'kid' ? v.figli.find(z => z.n === o.gf) || null : v.fam.fr.find(z => z.id === o.gf) || null; }
/* una famiglia nuova: a volte uno dei fratelli è il tuo gemello, a volte sono gemelli fra loro */
if (typeof VF === 'function') { const _vf = VF; VF = function () {
  const nuova = !(S.vita && S.vita.fam), v = _vf.apply(this, arguments);
  if (nuova && v.fam && v.fam.fr.length) { const F = v.fam.fr;
    if (R() < GM_TU()) gmFai(F[0], R() < 0.45);
    else if (F.length > 1 && R() < GM_FR()) { const [a, b] = F, q = / (maggiore|minore)/.exec(a.r); b.nato = a.nato; b.r = (b.g === 'f' ? 'sorella' : 'fratello') + (q ? q[0] : ''); a.gf = b.id; b.gf = a.id; a.om = b.om = a.g === b.g && R() < 0.45 ? 1 : 0; } }
  return v; }; }
function gmSync() {
  const v = S.vita; if (!v || !v.fam || !S.player) return; const m = gmMio(); if (m) m.nato = gmNato();
  if (typeof fWho !== 'function') return; S.volti = S.volti || {};   // identici: stesso volto, segnato nel salvataggio
  const same = (a, b) => { const i = fWho(a); if (S.volti[b.seed] !== i) S.volti[b.seed] = i; if (a.age != null && a.age < 8 && typeof fKidOf === 'function') { fKidOf(a, i); S.voltiB[b.seed] = S.voltiB[a.seed].slice(); } };
  if (m && m.om) same(faceOfMe(), faceOfPerson(m, m.r));
  v.fam.fr.forEach(o => { const z = o.om && o.gf && o.id < o.gf && gmDi('fr', o); if (z) same(faceOfPerson(o, o.r), faceOfPerson(z, z.r)); });
  v.figli.forEach((o, i) => { const z = o.om && gmDi('kid', o); if (z && v.figli.indexOf(z) > i) { const f = x => faceOfPerson({ n: x.n, b: x.b, g: x.g }, 'figlio'); same(f(o), f(z)); } });
}
if (typeof pgAll === 'function') { const _pa = pgAll; pgAll = function () { const m = gmMio(); if (m) m.nato = gmNato(); return _pa.apply(this, arguments); }; }
if (typeof pgSync === 'function') { const _ps = pgSync; pgSync = function () { const r = _ps.apply(this, arguments); gmSync(); return r; }; }

/* ---------- quando i gemelli li aspetti tu ---------- */
function gmAttesa() {
  const v = V(), a = v.att; if (!a) return; const left = a.due - bondNow(), w = lgAtt(), ins = v.partner && v.partner.n === w;
  if (!a.m1 && left <= 20 && left > 0 && !a.gmx) { a.gmx = 1; if (R() >= GM_FIGLI()) return;
    a.tw = 1; a.m1 = 1; a.om = R() < 0.35 ? 1 : 0; a.g = a.g || (R() < 0.5 ? 'm' : 'f'); a.g2 = a.om ? a.g : R() < 0.5 ? 'm' : 'f';
    const s = a.g === a.g2 ? (a.g === 'm' ? 'due maschi' : 'due femmine') : 'un maschio e una femmina';
    addMsg(w, 'L\'ecografia: sono due', `${ins ? 'Siete andati insieme all\'ecografia.' : (a.nt ? 'Non state insieme' : 'Vi siete lasciati') + ', ma all\'ecografia non hai voluto mancare.'} La dottoressa sposta la sonda, si ferma, sorride: «Qui ce n'è un altro.» Sono gemelli: ${s}. ${ins ? `Tu e ${w} vi guardate, e nessuno dei due riesce a dire niente.` : `${w} ti ha dato una copia della foto: due puntini vicini.`}`);
    v.ser = clamp(v.ser + 6, 0, 100); }
  else if (a.tw && !a.m2 && left <= 12) { if (vitaOpen()) return; a.m2 = 1; const L = []; for (let i = 0; i < 40 && L.length < 2; i++) { const p = [vitaName(a.g, 0, false), vitaName(a.g2, 0, false)]; if (p[0] !== p[1] && !L.some(q => q.some(n => p.includes(n)))) L.push(p); } if (L.length > 1) vitaSpawn('gm_nomi', { L }); }
}
function gmParto(a, f) {   // il secondo, pochi minuti dopo
  if (!a || !a.tw || !f) return null; const g = a.g2 || f.g, n = a.n2 && a.n2 !== f.n ? a.n2 : vitaName(g, 0, false);
  const z = { n, g, b: f.b, con: f.con, gf: f.n, om: a.om ? 1 : 0 }; f.gf = n; f.om = z.om; V().figli.push(z); return z;
}

/* ---------- la vita con un gemello ---------- */
const gmEv = (k, x) => Object.assign({ k, once: 999, from: (c, d) => d.n, when: () => false, def: 0, prep: (c, d) => { const m = gmMio(); return m ? Object.assign(d, { id: m.id, n: m.n, g: m.g, a: ageNow(), casa: pgConTe('fr', m) }) : null; } }, x);
const gmFx = (m, dv, fx) => { mmUp({ t: 'fr', id: m.data.id }, dv); const r = vitaFx(fx); r._r = (r._r || '') + ` (${m.data.n}: rapporto ${dv > 0 ? '+' : ''}${dv})`; return r; };
EVENTS.push(
  gmEv('gm_compl', { t: 'Un compleanno in due', b: (c, d) => d.a < 13 ? `Due torte o una sola? La mamma lo chiede ogni anno. ${d.n} la vuole alla fragola, tu al cioccolato.`.replace('La mamma lo chiede', VF().fam.gen.some(g => g.id === 'ma') ? 'La mamma lo chiede' : 'Te lo chiedono') : d.casa ? `Compi gli anni, e li compie anche ${d.n}. Una festa sola, come sempre, con gli amici dell'uno e dell'altr${d.g === 'f' ? 'a' : 'o'} mischiati.` : `Compi gli anni, e li compie anche ${d.n}. Per una vita li avete festeggiati insieme. Adesso ognuno ha casa sua.`,
    o: [[(c, d) => d.a < 13 ? 'Una torta sola, metà e metà' : d.casa ? 'Festa insieme, come sempre' : 'Quest\'anno di nuovo insieme', (c, m) => gmFx(m, 8, { ser: 4, money: m.data.a >= 18 ? -60 : 0, _r: m.data.a < 13 ? 'Le candeline le spegnete nello stesso momento, dopo aver litigato per chi contava fino a tre.' : 'Qualcuno canta gli auguri con due nomi e sbaglia l\'ordine, ogni volta. Va bene così.' })],
        [(c, d) => d.a < 13 ? 'Voglio la mia torta, solo mia' : 'Ognuno la sua festa', (c, m) => gmFx(m, -4, { ser: 1, _r: m.data.a < 13 ? 'Due torte, due desideri. Poi però ne assaggi un pezzo della sua.' : `Una bella serata. A mezzanotte però cerchi ${m.data.n} con gli occhi, per abitudine.` })]] }),
  gmEv('gm_scambio', { t: 'E se oggi facessi io?', b: (c, d) => `${d.n} ha la verifica di matematica e tu no. Siete identici, e la maestra vi ha già confusi due volte. «Vai tu al mio posto. Chi se ne accorge?»`,
    o: [['Ci sto: scambiamoci', (c, m) => R() < 0.5 ? gmFx(m, 7, { ser: 3, _r: 'Nessuno si accorge di niente. Ridete fino a sera, con la testa sotto il cuscino.' }) : gmFx(m, 4, { ser: -3, _r: 'Ti tradisce la mano con cui scrivi. Una nota sul diario per uno, e la cena in silenzio. Ma vi siete divertiti.' })],
        ['No, ma ti aiuto a studiare', (c, m) => gmFx(m, 3, { ser: 1, _r: 'Un pomeriggio di frazioni. Prende sette, e un po\' è anche tuo.' })]] }),
  gmEv('gm_calcio', { t: 'Quello che gioca a calcio', b: (c, d) => `In paese, per tutti, tu sei «quello che gioca a calcio» e ${d.n} è «l'altr${d.g === 'f' ? 'a' : 'o'}». Oggi l'ha sentito anche ${d.g === 'f' ? 'lei' : 'lui'}, e a casa non ha detto una parola.`,
    o: [['', (c, m) => gmFx(m, 9, { ser: 2, _r: `Niente pallone, per una volta. ${m.data.n} ti insegna una cosa in cui è molto più brav${m.data.g === 'f' ? 'a' : 'o'} di te. E lo sa.` })],
        ['Lascio correre: passerà', (c, m) => gmFx(m, -7, { ser: -1, _r: 'Passa, sì. Ma da quel giorno alle tue partite viene un po\' meno.' })]] }),
  gmEv('gm_foto', { t: 'Ti hanno visto, ma non eri tu', b: (c, d) => `Una foto gira da ieri: sembri tu, a mezzanotte, in un locale. Invece è ${d.n}, che ti somiglia come una goccia d'acqua e non ci ha nemmeno pensato. «Scusa. Vuoi che lo dica io?»`,
    o: [['Una foto insieme, e la cosa finisce in una risata', (c, m) => gmFx(m, 6, { ser: 2, _r: 'Due facce uguali, una sola didascalia: «Indovinate chi si allena domattina».' })],
        ['', (c, m) => gmFx(m, -6, { ser: -2, _r: '«Non posso mica cambiare faccia.» Ha ragione, e ti dà fastidio.' })]] }),
  gmEv('gm_sente', { t: 'Come se lo sapesse', b: (c, d) => `Non hai detto a nessuno che è un periodo storto. ${d.n} ${d.casa ? 'entra in camera e si siede sul tuo letto' : 'si presenta sotto casa senza avvisare'}: «Che succede? Lo sento da due giorni.»`,
    o: [['', (c, m) => gmFx(m, 7, { ser: 7, _r: 'Con gli altri devi spiegare. Qui bastano mezze frasi.' })],
        ['Niente, davvero', (c, m) => gmFx(m, -2, { ser: 1, _r: '«Va bene. Allora sto qui a non parlare anch\'io.» E resta.' })]] }),
  { k: 'gm_nomi', once: 999, from: () => lgAtt(), when: () => false, def: 0, t: 'Due nomi, stavolta',
    b: (c, d) => `${lgAtt()}: «Uno era già difficile. Ne servono due che stiano bene insieme, ma senza sembrare un duo comico. Ne ho segnati quattro: ${d.L.map(gmE).join(', oppure ')}.»`,
    o: [0, 1].map(i => [(c, d) => gmE(d.L[i]), (c, m) => { const a = V().att, p = m.data.L[i]; if (a) { a.n = p[0]; a.n2 = p[1]; } return vitaFx({ v: 4, ser: 2, _r: `Deciso: ${gmE(p)}. Li provate ad alta voce, come se doveste chiamarli a cena.` }); }]) }
);
{ const e = k => EVENTS.find(x => x.k === k); e('gm_foto').o[1][0] = (c, d) => 'Potevi stare più attent' + (d.g === 'f' ? 'a' : 'o'); e('gm_calcio').o[0][0] = (c, d) => `Un pomeriggio a fare quello che piace a ${d.n}`; e('gm_sente').o[0][0] = (c, d) => (d.g === 'f' ? 'Le' : 'Gli') + ' racconto tutto';
  const n = e('v_nascita'); if (n) { const t = n.t, b = n.b; n.t = (c, d) => d.n2 ? `Sono nat${d.g === 'f' && d.g2 === 'f' ? 'e' : 'i'} ${gmE([d.n, d.n2])}!` : t(c, d); n.b = (c, d) => d.n2 ? b(c, d).replace(/^.*? stanotte\./, `Prima ${d.n}, e sette minuti dopo ${d.n2}. Due pianti diversi nella stessa stanza, stanotte.`).replace('Le prime settimane si dorme poco.', 'Le prime settimane non si dorme: quando finisce uno comincia l\'altro.') : b(c, d); } }
function gmWeek() {
  const v = VF(), m = gmMio(), a = ageNow(), now = bondNow(); if (!m || vitaOpen()) return; const x = ageFloat() - a, ok = (k, w) => !v.cd[k] || now - v.cd[k] >= w;
  if (a >= 5 && x < 0.04 && ok('gm_compl', a < 20 ? 100 : 200)) { vitaSpawn('gm_compl', {}); return; }
  if (now - (v.cd.gmL || -99) < 20 || R() > 0.03) return; const L = [], pl = vitaWho() === 'player' && vitaWork();
  if (m.om && a >= 8 && a <= 13 && ok('gm_scambio', 110)) L.push('gm_scambio');
  if (pl && a >= 9 && a <= 17 && ok('gm_calcio', 200)) L.push('gm_calcio');
  if (m.om && a >= 19 && a <= 45 && vitaWork() && ok('gm_foto', 260)) L.push('gm_foto');
  if (a >= 13 && v.ser < 48 && ok('gm_sente', 90)) L.push('gm_sente');
  if (L.length && vitaSpawn(pick(L), {})) v.cd.gmL = now;
}
if (typeof vitaWeek === 'function') { const _vw = vitaWeek; vitaWeek = function () { try { gmAttesa(); } catch (e) { console.error(e); } const r = _vw.apply(this, arguments); try { gmWeek(); } catch (e) { console.error(e); } return r; }; }
/* nelle schede e nei testi */
if (typeof mmWho === 'function') { const _mw = mmWho; mmWho = function (r) { const w = _mw.apply(this, arguments); if (w && r.t === 'fr' && w.o.gm) w.N = (w.g === 'f' ? 'La tua gemella ' : 'Il tuo gemello ') + w.n; return w; }; }
if (typeof pgLeg === 'function') { const _pl = pgLeg; pgLeg = function (ty, o) { return ty === 'fr' && o.gm ? gmN(o) : _pl.apply(this, arguments); }; }
if (typeof pgKV === 'function') { const _kv = pgKV; pgKV = function (p) { const L = _kv.apply(this, arguments), z = p.ty === 'fr' || p.ty === 'kid' ? gmDi(p.ty, p.o) : null, w = p.g === 'f' ? 'gemella' : 'gemello'; if (z) L.unshift(['Gemelli', `${w} di ${z.n}${p.o.om ? ', identici' : ''}`.replace('identici', p.g === 'f' ? 'identiche' : 'identici')]); else if (p.ty === 'fr' && p.o.gm) L.unshift(['Gemelli', p.o.om ? 'siete identici' : 'nati lo stesso giorno, ma non identici']); return L; }; }
