/* GPverse · Novanta — la relazione segreta (V.0.170.0): chi frequenti di nascosto si vede in Vita, e la storia la porti avanti tu.
   Solo fra maggiorenni, testi sobri, in tutte le modalità. Completa gli stati di tentazioni.js e fiamme.js:
   v.flt (messaggi) e v.tra (tradimento taciuto) hanno in più  v = quanto tiene a te, r = quanto rischi di essere scoperto, da = da quando,
   lc = ultima volta che vi siete sentiti, tp = i vostri ricordi, cd = attese dei pulsanti, fin = è finita ma chi ami non lo sa.
   le = la sua vita: chi ha accanto e i figli (V.0.171.0).
   v.dopo = chi ti aspetta se la tua storia ufficiale finisce. Prova: node tests/segreto.js */
'use strict';
function sgT() {   // la storia di adesso, completa di tutto (anche se è cominciata prima di questa versione)
  const v = S.vita && V(), pa = v && v.partner, t = v && (v.tra || v.flt); if (!t || !pa || !t.g || (v.tra && t.p !== pa.n) || !tnOk()) return null;
  const x = ffEx(t.n);
  if (t.da == null) t.da = t.at; if (t.lc == null) t.lc = Math.max(t.at, bondNow() - 2); if (t.v == null) t.v = x ? clamp(Math.round(x.v), 35, 70) : 42; if (t.r == null) t.r = v.tra ? 22 : 8;
  if (t.eta == null) t.eta = x ? lgAge(x) - vitaAge(t.da) : clamp(ageNow() - 2, 18, 80); if (!t.job) t.job = (x && x.job) || vitaJob(t.g, t.eta);
  if (!t.tp) { t.tp = []; affTpAt(t, x ? 'Vi siete risentiti' : 'Vi siete conosciuti', 'sg0', Math.floor(t.da / 52), t.da % 52); if (v.tra) affTpAt(t, 'La prima volta da soli', 'sg1', Math.floor(t.at / 52), t.at % 52); }
  t.cd = t.cd || {}; sgLei(t); return t;
}
const sgEta = t => naEta(t, t.da);
const sgStato = t => { const v = V(); return !v.tra ? 'msg' : t.fin ? 'fin' : t.st ? 'st' : 'notte'; };
function sgRischio(r) { return r < 20 ? 'nessuno sospetta niente' : r < 40 ? 'qualche scusa di troppo' : r < 60 ? 'qualcuno comincia a farsi domande' : r < 80 ? 'vi hanno quasi scoperti' : 'è questione di giorni'; }
function sgTiene(x, g) { const o = lgG(g); return x < 20 ? 'si sta allontanando' : x < 40 ? 'è soltanto un\'avventura' : x < 60 ? 'ci tiene' : x < 80 ? 'è innamorat' + o : 'vorrebbe una vita con te'; }
/* ---------- la vita di chi frequenti (V.0.171.0) ----------
   t.le = {s: 'si' single, 'cop' sta con qualcuno, 'spo' sposat*, 'sep' separat*; n, g il partner; k i figli [{n, g, b}]; h = 1 non te l'ha detto; sa = 1 il partner sa di voi} */
function sgLei(t) {
  if (t.le) return t.le; const x = ffEx(t.n), e = sgEta(t), r = R(), io = S.player.sesso === 'f' ? 'f' : 'm';
  if (x && x.np && x.np.n) return (t.le = { s: 'cop', n: x.np.n, g: x.np.g || (t.g === 'f' ? 'm' : 'f'), k: [] });
  if (x) return (t.le = { s: 'si', k: [] });
  const P = e < 24 ? [0.8, 1, 1] : e < 31 ? [0.55, 0.84, 0.96] : e < 41 ? [0.3, 0.52, 0.85] : [0.25, 0.4, 0.75], s = r < P[0] ? 'si' : r < P[1] ? 'cop' : r < P[2] ? 'spo' : 'sep', L = { s, k: [] };
  if (s === 'cop' || s === 'spo') { L.g = t.g !== io || R() < 0.6 ? io : io === 'm' ? 'f' : 'm'; for (let i = 0; i < 6; i++) { L.n = vitaName(L.g, e); if (L.n !== t.n && L.n !== V().partner.n && L.n !== S.player.nome) break; } if (R() < 0.3) L.h = 1; }
  if (e >= 27 && R() < { si: 0.12, cop: 0.3, spo: 0.65, sep: 0.6 }[s]) for (let i = 0, n = R() < 0.35 ? 2 : 1; i < n; i++) { const g = R() < 0.5 ? 'm' : 'f'; let nn = ''; for (let j = 0; j < 8; j++) { nn = vitaName(g, 5); if (nn !== t.n && !L.k.some(z => z.n === nn) && !V().figli.some(z => z.n === nn)) break; } L.k.push({ n: nn, g, b: bondNow() - 52 * rint(1, clamp(e - 23, 1, 17)) - rint(0, 40) }); }
  L.k.sort((a, b) => a.b - b.b); return (t.le = L);
}
const sgE = l => l.join(' e ').replace(/ e E/g, ' ed E');
const sgImp = L => !!L && (L.s === 'cop' || L.s === 'spo');
const sgMar = L => L.s === 'spo' ? (L.g === 'm' ? 'marito' : 'moglie') : L.g === 'm' ? 'compagno' : 'compagna';
const sgPic = L => L.k.filter(f => vitaAge(f.b) < 14);
const sgLo = g => g === 'f' ? 'la' : 'lo';
function sgSit(t) { const L = sgLei(t), o = lgG(t.g); return L.h ? 'dice di essere single' : L.s === 'spo' ? `sposat${o} con ${L.n}` : L.s === 'cop' ? `sta con ${L.n}` : L.s === 'sep' ? 'separat' + o : 'single'; }
function sgFigli(t) { const L = sgLei(t), m = lgFiglio({ n: t.n }).map(f => f.n); if (L.h) return m.length ? m.join(' e ') + ', con te' : ''; return L.k.map(f => { const a = vitaAge(f.b); return `${f.n}, ${a < 1 ? 'pochi mesi' : a + (a === 1 ? ' anno' : ' anni')}`; }).concat(m.length ? [m.join(' e ') + ', con te'] : []).join('; '); }
function sgSepara(t) { const L = sgLei(t); L.ex = L.n; L.s = 'sep'; L.h = 0; const x = ffEx(t.n); if (x) x.np = null; affTp(t, `Ha lasciato ${L.ex}`); }
function sgDote(t, pa) {   // i figli che porta con sé quando diventa la persona che hai accanto (gli stessi posti di momenti.js)
  const L = t.le; pa.fgk = 1; if (!L || !L.k.length || mmFgOf(pa)) return; const v = V(), K = L.k.slice().reverse().map(f => ({ n: f.n, g: f.g, b: f.b, v: 42 }));
  (v.fgm = v.fgm || {})[pa.n + '|' + pa.g] = Object.assign(K[0], K[1] ? { f2: K[1] } : {}); affTp(pa, `Hai conosciuto ${sgE(L.k.map(f => f.n))}`);
}
// la stessa persona di prima, quando la storia passa dai messaggi a qualcosa di più, o da una notte a una relazione
{ const _tt = tnTra; tnTra = function (d) {
  const f = V().flt, prima = f && f.n === d.n ? sgT() : null, r = _tt.apply(this, arguments), t = V().tra;
  if (t && prima) { for (const k of ['v', 'da', 'eta', 'job', 'tp', 'cd', 'nb', 'le']) if (prima[k] != null) t[k] = prima[k]; t.r = clamp((prima.r || 0) + 14, 0, 100); t.lc = bondNow(); affTp(t, 'La prima volta da soli', 'sg1'); }
  return r; }; }
{ const e = EVENTS.find(z => z.k === 'lg_tenta'); if (e) { const f0 = e.o[0][1]; e.o[0][1] = function (c, m) { const r = f0.apply(this, arguments), t = V().tra; if (t && m.data) { if (m.data.eta) t.eta = m.data.eta; if (m.data.job) t.job = m.data.job; } return r; }; } }
{ const e = EVENTS.find(z => z.k === 'ff_scelta'); if (e) {
  const t0 = e.t, b0 = e.b, f0 = e.o[1][1];
  e.t = (c, d) => d.io ? 'Adesso si decide' : t0(c, d);
  e.b = (c, d) => d.io ? `Hai chiesto a ${d.n} di vedervi per parlare, e lo sapete tutti e due di che cosa. «Dimmelo tu, allora. Che cosa siamo?» ${d.pn} non sa nulla.${d.k.length ? ` E ci ${d.k.length > 1 ? 'sono' : 'è'} ${d.k.join(' e ')}.` : ''}` : b0(c, d);
  const g0 = e.o[0][1], b1 = e.b;
  e.b = (c, d) => { const t = !d.io && sgT(), L = t && t.n === d.n ? t.le : null; return b1(c, d) + (sgImp(L) && !L.h ? ` «Io con ${L.n} ho deciso: ${sgLo(L.g)} lascio.»` : ''); };
  e.o[0][1] = function (c, m) {   // anche l'altra persona deve lasciare qualcuno, e non è detto che lo faccia
    const t = sgT(), d = m.data, L = t && t.n === d.n ? t.le : null, v = V(); if (!L || !sgImp(L) || !v.partner) return g0.apply(this, arguments);
    if (R() < clamp(0.1 + t.v / 110 + (d.io ? 0 : 0.15) - (sgPic(L).length ? 0.1 : 0), 0.15, 0.95)) { const X = L.n, hh = L.h; sgSepara(t); const r = g0.apply(this, arguments); const z = hh ? ` «A casa mia c'era ${X}, e non te l'avevo detto», ti confessa ${d.n}. «Adesso non c'è più.»` : ` La stessa sera ${d.n} lo dice a ${X}.`; return Object.assign(r, { _r: / \([^()]*\)$/.test(r._r) ? r._r.replace(/ \([^()]*\)$/, q => z + q) : r._r + z }); }
    const h = L.h; SG_Z = 1; try { lgBreak('tra'); } finally { SG_Z = 0; } v.dopo = null;
    return vitaFx({ ser: -16, _r: `Lo dici a ${d.pn}, e per te non si torna indietro. Poi chiami ${d.n}. ${h ? `Un silenzio lungo: «Non te l'ho mai detto. C'è ${L.n}, a casa.»` : `«Ci ho provato. Ma non riesco a lasciare ${L.n}${sgPic(L).length ? ', non con ' + sgE(sgPic(L).map(f => f.n)) : ''}.»`} In una sera hai perso tutti e due.` });
  };
  // chiudere la storia non cancella ciò che è stato: il segreto resta, finché non lo dici o non passa il tempo
  e.o[1][1] = function () { const t = V().tra, r = f0.apply(this, arguments); if (t && !V().tra && V().partner) { V().tra = t; sgFine(t); } return r; };
} }
let SG_Z = 0;
function sgFine(t) { t.fin = bondNow(); t.st = 0; t.sc = null; t.z = 1; t.inc = t.inc || 0; affTp(t, 'È finita', 'sg9'); }
function sgDillo() { const e = EVENTS.find(z => z.k === 'lg_colpa'); return e.o[0][1](null, { data: {} }); }

/* ---------- quello che puoi fare tu ---------- */
const SG_ACT = {
  scrivi: { n: 'Scriv*', cd: 1, v: 4, r: 2, ser: 1, st: 'msg st', l: ['Il telefono è in silenzioso, lo schermo verso il basso. Vi raccontate la giornata.', 'Un messaggio prima di dormire, cancellato un minuto dopo.', 'Mezz\'ora al telefono, in macchina, prima di rientrare.'] },
  vedi: { n: 'Vedetevi', cd: 2, cost: 60, v: 8, r: 7, ser: 3, st: 'st', l: ['Un ristorante a quaranta minuti da casa, dove non vi conosce nessuno.', 'Due ore soltanto, e il telefono spento. Sulla via del ritorno prepari la scusa.', 'Una passeggiata lungo il fiume, di sera. Per un po\' vi dimenticate di guardarvi intorno.'] },
  regalo: { n: 'Un regalo', cd: 8, cost: 150, v: 9, r: 6, ser: 1, st: 'st', l: ['Un pacchetto piccolo, pagato in contanti. Lo apre piano: «Non dovevi».', 'Un libro con una riga sottolineata a matita. Capisce subito quale.'] },
  notte: { n: 'Un weekend via', cd: 10, cost: 450, v: 14, r: 15, ser: 5, pa: -4, cond: -2, st: 'st', l: ['Due giorni in una città dove siete due persone qualunque. A casa hai detto che era per lavoro.', 'Un albergo sul lago, fuori stagione. Domenica sera, al casello, torna tutto com\'era.'] },
  cauto: { n: 'Più prudenza', cd: 6, v: -6, r: -18, ser: 0, st: 'st', l: ['Niente messaggi la sera, niente posti in centro. Annuisce, ma non gli piace.', 'Vi date delle regole. Sono regole giuste, e fanno male lo stesso.'] },
};
const sgN = (k, g) => k === 'scrivi' ? 'Scrivi' + (g === 'f' ? 'le' : 'gli') : SG_ACT[k].n;
function sgDo(k) {
  const v = V(), t = sgT(), a = SG_ACT[k], now = bondNow(); if (!t || !a || !a.st.split(' ').includes(sgStato(t))) return '';
  if (t.cd[k] != null && now - t.cd[k] < a.cd) return k === 'scrivi' ? 'Vi siete già sentiti questa settimana' : 'È passato troppo poco tempo: aspetta qualche settimana';
  if (a.cost && (S.player.money || 0) < a.cost) return 'Non hai abbastanza soldi';
  t.cd[k] = now; t.lc = now; if (a.cost) S.player.money = Math.max(0, S.player.money - a.cost);
  t.v = clamp(t.v + a.v, 0, 100); t.r = clamp(t.r + a.r + (tnNoto() && a.r > 3 ? 3 : 0) + (sgImp(t.le) && a.r > 3 ? 2 : 0), 0, 100);
  if (v.tra) { if (k !== 'cauto') t.at = Math.max(t.at, now - 10); } else t.at = Math.max(t.at, now - 6);
  const x = ffEx(t.n); if (x) { x.v = clamp(x.v + Math.round(a.v / 3), 0, 100); x.lc = now; }
  if (k === 'notte') affTp(t, 'Un weekend lontano da tutti'); if (k === 'regalo') affTp(t, 'Un regalo tuo'); if (a.cond && vitaWho() === 'player') S.player.cond = clamp(S.player.cond + a.cond, 30, 100);
  let s = pick(a.l); if (k === 'cauto' && t.g === 'f') s = s.replace('non gli piace', 'non le piace');
  if (k === 'vedi' && R() < 0.35) { const L = t.le, P = sgPic(L); s += sgImp(L) && !L.h ? ` Alle undici deve andare: ${L.n} ${sgLo(t.g)} aspetta alzat${lgG(L.g)}.` : P.length && !L.h ? ` Parla tutta la sera di ${P[0].n}, e se ne accorge solo alla fine.` : L.h ? ' Ogni tanto guarda il telefono, e lo gira verso il tavolo.' : ''; }
  if (!a.pa && a.r > 3 && R() < t.r / 250) { s += ` A casa ${v.partner.n} ti chiede com'è andata la serata, e aspetta un attimo di troppo prima di crederti.`; v.partner.v = clamp(v.partner.v - 2, 0, 100); }
  const r = vitaFx({ ser: a.ser, v: a.pa })._r; return s + ` (${t.n} ${a.v > 0 ? '+' : ''}${a.v}, rischio ${a.r > 0 ? '+' : ''}${a.r})` + (r ? ' ' + r : '');
}
function sgPost(k, d) { if (S.msgs.some(m => m.ev === k && m.state === 'open')) return 'C\'è già una decisione che ti aspetta: guarda la Posta'; return vitaSpawn(k, d || {}) ? 1 : 'Non adesso'; }
// i passi che cambiano tutto: torna un testo, oppure 1 se la decisione è arrivata in Posta
function sgPasso(k) {
  const v = V(), t = sgT(), pa = v.partner; if (!t) return ''; const s = sgStato(t), g = t.g === 'f' ? 'le' : 'gli';
  if (k === 'incontro' && s === 'msg') return sgPost('tn_chat2');
  if (k === 'scegli' && s === 'st') return sgPost('ff_scelta', { io: 1 });
  if (k === 'inizia' && s === 'notte') { t.st = 1; t.v = clamp(t.v + 6, 0, 100); t.lc = bondNow(); affTp(t, 'Vi siete cercati di nuovo'); return vitaFx({ ser: 1, _r: `«Pensavo che non mi avresti più cercat${lgG(t.g)}.» Non è più una notte sola: adesso è una storia, e la devi nascondere.` })._r; }
  if (k === 'basta' && s === 'msg') { v.flt = null; return vitaFx({ ser: 2, _r: `${g === 'le' ? 'Le' : 'Gli'} scrivi che finisce qui, e cancelli la conversazione. Non è successo niente, e non succederà.` })._r; }
  if (k === 'chiudi' && (s === 'st' || s === 'notte')) {
    if (s === 'notte') { sgFine(t); return vitaFx({ ser: 1, _r: `È stata una volta, e non ce ne sarà un'altra. ${pa.n} però non sa niente, e quello te lo porti dietro.` })._r; }
    const d = { n: t.n, pn: pa.n, g: t.g }, r = EVENTS.find(z => z.k === 'ff_scelta').o[1][1](null, { data: d }); return r._r;
  }
  if (k === 'dillo' && s !== 'msg') return sgDillo()._r;
  return '';
}

/* ---------- quello che succede da solo ---------- */
function sgCasa(t) {   // perché stasera si può
  const L = t.le, P = sgPic(L); if (L.h) return ''; const k = P.length ? `${sgE(P.map(f => f.n))} ${P.length > 1 ? 'dormono' : 'dorme'} dalla nonna` : '';
  return sgImp(L) ? `${L.n} è via fino a domani${k ? ' e ' + k : ''}. Vieni?` : k ? `Stasera ${k}. Vieni?` : '';
}
{ const e = EVENTS.find(z => z.k === 'lg_scop'); if (e) { const b0 = e.b; e.b = (c, d) => { const t = V().tra; return t && t.alt && t.le ? `${t.le.n}, ${t.le.g === 'm' ? 'il' : 'la'} ${sgMar(t.le)} di ${d.x}, ha scritto a ${d.pn}. Con le date, i posti, i messaggi. ${d.pn} ti passa il telefono senza guardarti: «Dimmi che non è vero.»` : b0(c, d); }; } }
EVENTS.push(
  { k: 'sg_chiama', from: 'Vita', once: 999, when: () => false, def: 1,
    prep: (c, d) => { const t = sgT(), pa = V().partner; return t && sgStato(t) === 'st' && !t.pub ? Object.assign(d, { n: t.n, g: t.g, eta: sgEta(t), job: t.job, pn: pa.n, cv: pa.conv && !pa.dist ? 1 : 0, q: rint(0, 2), ca: sgCasa(t) }) : null; },
    t: (c, d) => ['Stasera?', 'Solo un\'ora', 'Una brutta giornata'][d.q], b: (c, d) => `${d.n}: «${[d.ca || 'Stasera sono a casa. Vieni?', 'Sono vicino al campo. Ci vediamo? Solo un\'ora, promesso.', 'Oggi è andato tutto storto. Ho bisogno di vederti, non di un messaggio.'][d.q]}» ${d.cv ? `${d.pn} ha già apparecchiato per due.` : `Con ${d.pn} avevate detto di vedervi.`}`,
    o: [['Invento una scusa e vado', (c, m) => { const t = sgT(); if (t) { t.v = clamp(t.v + 9, 0, 100); t.r = clamp(t.r + 12, 0, 100); t.lc = bondNow(); t.at = Math.max(t.at, t.lc - 10); } return vitaFx({ v: -4, ser: 1, _r: `«Un imprevisto al lavoro.» Lo dici bene, ormai. ${m.data.cv ? `Quando rientri, ${m.data.pn} ha lasciato il tuo piatto coperto.` : `${m.data.pn} risponde soltanto: «Va bene».`}` }); }],
        ['Stasera non posso', (c, m) => { const t = sgT(); if (t) { t.v = clamp(t.v - 5, 0, 100); t.lc = bondNow(); } return vitaFx({ v: 1, _r: `«Certo. Capisco.» ${m.data.n} capisce sempre, e ogni volta un po' meno.` }); }],
        ['Non scrivermi quando sono a casa', (c, m) => { const t = sgT(); if (t) { t.v = clamp(t.v - 9, 0, 100); t.r = clamp(t.r - 10, 0, 100); } return vitaFx({ ser: -1, _r: `Nessuna risposta fino al giorno dopo. Poi: «Ho capito qual è il mio posto».` }); }]] },
  /* non te l'aveva detto */
  { k: 'sg_scopre', from: 'Vita', once: 999, when: () => false, def: 1,
    prep: (c, d) => { const t = sgT(), L = t && t.le; return t && L.h && !t.fin && !t.pub ? Object.assign(d, { n: t.n, g: t.g, eta: sgEta(t), job: t.job, x: L.n, mr: sgMar(L), sp: L.s === 'spo' ? 1 : 0, k: L.k.map(f => f.n), pn: V().partner.n }) : null; },
    t: 'C\'è una cosa che non ti ho detto', b: (c, d) => `${d.n} gira il bicchiere fra le dita. «Non sono single. ${d.sp ? `Sono sposat${lgG(d.g)} con ${d.x}` : `Sto con una persona, si chiama ${d.x}`}.${d.k.length ? ` E a casa ${d.k.length > 1 ? 'ci sono' : 'c\'è'} ${sgE(d.k)}.` : ''} Avrei dovuto dirtelo la prima sera.» Anche tu, la prima sera, non avevi parlato volentieri di ${d.pn}.`,
    o: [['Siamo in due ad avere qualcosa da perdere', (c, m) => { const t = sgT(); if (t) { t.le.h = 0; t.v = clamp(t.v + 6, 0, 100); t.r = clamp(t.r + 5, 0, 100); affTp(t, `Ti ha detto di ${m.data.x}`); } return vitaFx({ ser: -2, _r: `Ride piano, senza allegria. Adesso le bugie da ricordare sono il doppio, e anche le persone che potrebbero scoprirvi.` }); }],
        ['Dovevi dirmelo subito', (c, m) => { const t = sgT(); if (t) { t.le.h = 0; t.v = clamp(t.v - 8, 0, 100); affTp(t, `Ti ha detto di ${m.data.x}`); } return vitaFx({ ser: -3, _r: `«Lo so.» Per qualche giorno vi scrivete poco. Hai ragione tu, ma non sei nella posizione migliore per fare la morale.` }); }],
        ['Allora finisce qui', (c, m) => { const t = sgT(), v = V(); if (t) { t.le.h = 0; if (v.tra) sgFine(t); else v.flt = null; } return vitaFx({ ser: 1, _r: `Paghi il conto per tutti e due. ${m.data.n} non ti chiede di restare.` }); }]] },
  /* chi ha accanto lo scopre */
  { k: 'sg_altro', from: 'Vita', once: 999, when: () => false, def: 0,
    prep: (c, d) => { const t = sgT(), L = t && t.le; return t && sgImp(L) && !L.h && !L.sa && sgStato(t) === 'st' && !t.pub ? Object.assign(d, { n: L.n, g: L.g, y: t.n, yg: t.g, mr: sgMar(L), pn: V().partner.n, k: sgPic(L).map(f => f.n) }) : null; },
    t: 'So chi sei', b: (c, d) => `Un numero che non conosci. «Sono ${d.n}, ${d.g === 'm' ? 'il' : 'la'} ${d.mr} di ${d.y}. Ho letto tutto.${d.k.length ? ` A casa c'è chi non c'entra niente: ${sgE(d.k)}.` : ''} Se non finisce oggi, domani scrivo a ${d.pn}.»`,
    o: [['Chiudo la storia, oggi stesso', (c, m) => { const t = sgT(); if (t) { t.le.sa = 1; sgFine(t); } return vitaFx({ ser: -7, _r: `Una telefonata di due minuti. ${m.data.y} piange e dice che è giusto così. ${m.data.n} non scriverà più, ma adesso una persona in più sa che cosa hai fatto.` }); }],
        [(c, d) => `Lo dico io a ${d.pn}, prima di ${d.g === 'm' ? 'lui' : 'lei'}`, () => { const t = sgT(); if (t) t.le.sa = 1; return sgDillo(); }],
        ['«Ti sbagli, non so di che cosa parli»', (c, m) => { const t = sgT(), d = m.data; if (t) { t.le.sa = 1; if (R() < 0.6) { t.alt = 1; t.pub = 1; return vitaFx({ ser: -6, _r: `«Va bene.» Nient'altro. È la risposta che fa più paura.` }); } t.r = clamp(t.r + 15, 0, 100); if (R() < 0.5) { sgSepara(t); t.v = clamp(t.v + 6, 0, 100); return vitaFx({ ser: -5, _r: `Per una settimana non succede niente. Poi ${d.y} ti scrive da un'altra casa: con ${d.n} è finita.` }); } t.v = clamp(t.v - 15, 0, 100); } return vitaFx({ ser: -5, _r: `${d.n} non risponde. ${d.y}, da quel giorno, si fa sentire molto meno: a casa deve ricostruire tutto.` }); }]] },
  /* lascia chi ha accanto */
  { k: 'sg_lascia', from: 'Vita', once: 999, when: () => false, def: 0,
    prep: (c, d) => { const t = sgT(), L = t && t.le; return t && sgImp(L) && !L.h && sgStato(t) === 'st' && !t.pub ? Object.assign(d, { n: t.n, g: t.g, eta: sgEta(t), job: t.job, x: L.n, xg: L.g, k: sgPic(L).map(f => f.n), pn: V().partner.n }) : null; },
    t: (c, d) => `Ho lasciato ${d.x}`, b: (c, d) => `${d.n} ti chiama, e non lo fa mai. «È finita. L'ho lasciat${d.xg === 'f' ? 'a' : 'o'}. ${d.k.length ? `${sgE(d.k)} ${d.k.length > 1 ? 'dormono' : 'dorme'} nella stanza degli ospiti, da mia madre.` : 'Stanotte dormo da un\'amica.'} Non ti sto chiedendo niente.» Ma la domanda c'è, e riguarda ${d.pn}.`,
    o: [['«Sono qui»', (c, m) => { const t = sgT(); if (t) { sgSepara(t); t.v = clamp(t.v + 12, 0, 100); t.r = clamp(t.r + 6, 0, 100); } return vitaFx({ ser: 1, _r: `Restate al telefono fino a tardi, tu in macchina sotto casa. Adesso a nascondersi sei rimasto soltanto tu.` }); }],
        ['«Non te l\'avevo chiesto»', (c, m) => { const t = sgT(); if (t) { sgSepara(t); t.v = clamp(t.v - 20, 0, 100); } return vitaFx({ ser: -4, _r: `Un silenzio. «No, infatti. L'ho fatto per me.» E riattacca per prima.`.replace('prima', m.data.g === 'f' ? 'prima' : 'primo') }); }],
        [(c, d) => `«Allora lascio ${d.pn} anch'io»`, (c, m) => { const t = sgT(), d = m.data, pa = V().partner; if (!t || !pa) return vitaFx({}); sgSepara(t); ffPassa({ n: d.n, g: d.g }); return vitaFx({ ser: -6, _r: `Lo dici a ${d.pn} la sera stessa. Due case che si chiudono nella stessa settimana, e una che deve ancora cominciare.` }); }]] },
  { k: 'sg_sospetto', from: 'Vita', once: 999, when: () => false, def: 2,
    prep: (c, d) => { const t = sgT(), pa = V().partner; return t && V().tra && !t.pub ? Object.assign(d, { n: pa.n, g: pa.g, x: t.n, q: rint(0, 2), cv: pa.conv && !pa.dist ? 1 : 0 }) : null; },
    t: 'Con chi scrivi?', b: (c, d) => [`${d.n} posa la forchetta. «È la terza volta che giri il telefono quando mi siedo. Con chi scrivi?»`, `«Ho chiamato dove mi avevi detto che eri, l'altra sera. Non c'eri.» ${d.n} non alza la voce. È peggio.`, `${d.n} ha trovato uno scontrino: cena per due, in un posto dove non siete mai stati insieme. «Me lo spieghi tu?»`][d.q],
    o: [['Ho la scusa pronta', (c, m) => { const t = sgT(), ok = !t || R() < clamp(0.75 - t.r / 200, 0.25, 0.75); if (t) t.r = clamp(t.r + (ok ? 2 : 18), 0, 100); return ok ? vitaFx({ ser: -4, _r: `Una cena con gente del calcio, il telefono scarico. ${m.data.n} annuisce. Ti ha creduto, e non ne vai fiero.` }) : vitaFx({ v: -12, ser: -5, _r: `Ti contraddici alla seconda domanda. ${m.data.n} non chiede più niente, ma da quella sera guarda tutto.` }); }],
        [(c, d) => `Dico la verità a ${d.n}`, () => sgDillo()],
        ['Mi offendo e cambio stanza', (c, m) => { const t = sgT(); if (t) t.r = clamp(t.r + 6, 0, 100); return vitaFx({ v: -7, ser: -3, _r: `Una porta chiusa, e dall'altra parte il silenzio. Sai benissimo chi dei due avrebbe il diritto di arrabbiarsi.` }); }]] },
  { k: 'sg_liberi', from: 'Vita', once: 999, when: () => false, def: 1,
    prep: (c, d) => { const v = V(), t = v.dopo; return t && !v.partner && ageNow() >= 18 ? Object.assign(d, { n: t.n, g: t.g, eta: naEta(t, t.da), job: t.job, px: t.p, lx: t.le && t.le.ex && t.le.nu ? t.le.ex : '' }) : null; },
    t: 'Adesso non c\'è più niente da nascondere', b: (c, d) => `${d.n} ha saputo che con ${d.px} è finita. ${d.lx ? `«Anch'io ho lasciato ${d.lx}. ` : '«'}Non ti chiedo di decidere adesso. Però non c'è più nessuno a cui mentire. Ci proviamo, alla luce del sole?»`,
    o: [[(c, d) => `Sì: io e ${d.n}`, (c, m) => { const v = V(), t = v.dopo; if (!t || v.partner) return vitaFx({}); ffPassa({ n: t.n, g: t.g, px: t.p, t }); v.dopo = null; return vitaFx({ ser: 7, _r: `La prima cena in un posto vicino a casa, seduti accanto alla vetrina. ${m.data.n} ride: «Mi sento osservat${lgG(m.data.g)}».` }); }],
        ['Ho bisogno di stare da solo', (c, m) => { V().dopo = null; return vitaFx({ ser: -2, _r: `${m.data.n} ci mette un po' a rispondere. «Allora non ero io, il problema. E non ero la soluzione.» Ha ragione.` }); }]] }
);
// chi era un segreto diventa la persona che hai accanto: si porta dietro i ricordi e quanto ci tiene
{ const _fp = ffPassa; ffPassa = function (d) {
  const t = d.t || sgT(); SG_Z = 1; let r; try { r = _fp.apply(this, arguments); } finally { SG_Z = 0; } const pa = V().partner; V().dopo = null;
  if (t && pa && pa.n === t.n) { pa.v = clamp(Math.round(t.v || 62), 50, 88); if (t.eta != null && !ffEx(t.n)) { pa.eta = naEta(t, t.da); if (t.nb != null) pa.nb = t.nb; } if (d.px) pa.how = 'quando stavi ancora con ' + d.px; const L = (t.tp || []).filter(x => x.k !== 'sg0' && x.k !== 'sg9'); pa.tp = pa.tp.map(x => x.k === 'con' && t.da != null ? Object.assign({}, x, { s: Math.floor(t.da / 52), w: t.da % 52 }) : x).concat(L); affTp(pa, 'Alla luce del sole', 'ins'); sgDote(t, pa); stStoria(pa); }
  return r; }; }
// la tua storia ufficiale finisce: chi ti aspettava è ancora lì
{ const _lb = lgBreak; lgBreak = function () { const t = V().tra && sgT(), via = t && t.st && !t.fin && t.v >= 30 ? Object.assign({}, t, { q: bondNow() }) : null, r = _lb.apply(this, arguments); V().dopo = via; V().flt = null;
  if (via && sgImp(via.le) && !SG_Z) { const L = via.le; if (via.v >= 58) { sgSepara(via); L.nu = 1; } else { V().dopo = null; addMsg(via.n, 'Mi dispiace', `${via.n}: «Ho saputo di te e ${via.p}. Mi dispiace davvero.${L.h ? ` Però devo dirti una cosa: non sono liber${lgG(via.g)}. Sto con ${L.n}.` : ` Ma io ${L.n} non ${sgLo(L.g)} lascio${sgPic(L).length ? `, c'è ${sgPic(L)[0].n}` : ''}.`} È meglio se ci fermiamo qui.»`); } }
  return r; }; }
function sgWeek() {
  const v = V(), now = bondNow(); if (S.sgW === now) return; S.sgW = now;
  if (v.dopo) { if (v.partner || now - v.dopo.q > 30) v.dopo = null; else if (now - v.dopo.q >= 2 && !vitaOpen() && R() < 0.35 && vitaSpawn('sg_liberi', {})) return; }
  const t = sgT(); if (!t) return; const s = sgStato(t), pa = v.partner; t.r = clamp(t.r - 1.2, 0, 100);
  if (s === 'fin') { if (now - t.fin > 30 && !t.inc) v.tra = null; return; }
  if (now - t.lc >= 3) t.v = clamp(t.v - (s === 'st' ? 2 : 1), 0, 100);
  if (s === 'st' && t.v < 12 && !t.pub) {   // ti stanca aspettare
    sgFine(t); const det = R() < 0.2; if (det) { t.det = 1; t.pub = 1; }
    addMsg(t.n, 'Io mi fermo qui', `${t.n}: «${sgImp(t.le) && !t.le.h ? `${t.le.n} comincia a fare domande, e tu non ci sei mai.` : 'Sono settimane che aspetto una tua parola.'} Non sono arrabbiat${lgG(t.g)}, sono stanc${t.g === 'f' ? 'a' : 'o'}. ${det ? `Però a ${pa.n} lo devi, e se non lo fai tu lo faccio io.` : 'Stammi bene.'}»`); return;
  }
  if (vitaOpen() || t.pub) return; if (t.le.h && now - t.da >= 3 && R() < 0.12 && vitaSpawn('sg_scopre', {})) return; if (s === 'msg') return;
  const ok = (k, n) => v.cd[k] == null || now - v.cd[k] >= n, go = (k, q) => R() < q && vitaSpawn(k, {});
  if (t.r >= 60 && go('lg_scop', (t.r - 50) / 100 * 0.12)) return;
  if (t.r >= 35 && ok('sg_sospetto', 10) && go('sg_sospetto', 0.03 + t.r / 1200)) return;
  if (s === 'st' && sgImp(t.le) && !t.le.h) { if (!t.le.sa && t.r >= 35 && go('sg_altro', t.r / 1500)) return; if (t.v >= 65 && now - t.da >= 10 && ok('sg_lascia', 30) && go('sg_lascia', 0.05)) return; }
  if (s === 'st' && ok('sg_chiama', 7)) go('sg_chiama', 0.07);
}
{ const _vw = vitaWeek; vitaWeek = function () { const r = _vw.apply(this, arguments); try { sgWeek(); } catch (e) { console.error(e); } return r; }; }
{ const _tn = tnRowHTML; tnRowHTML = function () { const t = sgT(), h = _tn.apply(this, arguments); return t ? h.replace('hai la testa altrove', `hai la testa altrove (${esc(t.n)})`) : h; }; }

/* ---------- nella pagina Vita ---------- */
function sgHTML() {
  const v = V(), t = sgT(); if (!t) return ''; const s = sgStato(t), pa = v.partner, x = ffEx(t.n), now = bondNow(), nome = typeof pnFull === 'function' ? pnFull(t.n, t.g) : t.n, b = (k, n, c) => `<button data-sgp="${k}"${c ? ` class="${c}"` : ''}>${esc(n)}</button>`;
  const T = { msg: 'Messaggi di nascosto', notte: 'Una notte che nessuno sa', st: 'Una relazione segreta', fin: 'Un segreto che resta' }[s], A = t.pub ? [] : Object.keys(SG_ACT).filter(k => SG_ACT[k].st.split(' ').includes(s));
  const P = t.pub ? b('dillo', 'Dillo a ' + pa.n) : s === 'msg' ? b('incontro', 'Vedetevi, da soli') + b('basta', 'Smetti di scrivere') : s === 'notte' ? b('inizia', 'Cercal' + lgG(t.g) + ' di nuovo') + b('chiudi', 'È stata una volta sola') + b('dillo', 'Dillo a ' + pa.n) : s === 'st' ? b('scegli', 'Decidi: ' + pa.n + ' o ' + t.n) + b('chiudi', 'Chiudi la storia') + b('dillo', 'Dillo a ' + pa.n) : b('dillo', 'Dillo a ' + pa.n);
  return `<div class="card" id="sgCard"><h3>${T}</h3><div class="face-row">${typeof uiFace === 'function' && typeof pnLoveFace === 'function' ? uiFace(pnLoveFace(Object.assign({ since: t.da }, t), sgEta(t)), 56) : ''}<div><b>${x && typeof pnLove === 'function' ? pnLove(x) : esc(nome)}</b><div class="mute">${sgEta(t)} anni, ${esc(t.job)}${x && !x.nt ? ` · ${t.g === 'f' ? 'la tua ex' : 'il tuo ex'}` : ''}</div></div></div>
    <div class="kv"><span>${s === 'fin' ? 'Cominciata' : 'Da'}</span><span>${s === 'fin' ? vtQuando(Math.floor(t.da / 52), t.da % 52) : now - t.da < 4 ? 'pochi giorni' : lgDur(now - t.da)}</span>${s === 'fin' ? `<span>Finita</span><span>${vtQuando(Math.floor(t.fin / 52), t.fin % 52)}</span>` : `<span>Per te</span><span>${vaBar(Math.round(t.v))} <span class="mute">${sgTiene(t.v, t.g)}</span></span>`}
    <span>Situazione</span><span>${esc(sgSit(t))}${sgImp(t.le) && !t.le.h ? `<br><span class="mute">${esc(t.le.n)} ${t.le.sa ? 'sa di voi' : 'non sa niente'}</span>` : ''}</span>${sgFigli(t) ? `<span>${t.le.k.length + lgFiglio({ n: t.n }).length > 1 ? 'Figli' : (t.le.h ? lgFiglio({ n: t.n }) : t.le.k.concat(lgFiglio({ n: t.n })))[0].g === 'f' ? 'Una figlia' : 'Un figlio'}</span><span>${esc(sgFigli(t))}</span>` : ''}
    <span>Rischio</span><span>${uiBar(t.r, { w: 80, num: 1, inv: 1 })} <span class="mute">${t.alt ? esc(t.le.n) + ' ha deciso di parlare' : t.det ? esc(t.n) + ' ha deciso di parlare' : t.pub ? 'ormai lo sanno in tanti' : sgRischio(t.r)}</span></span><span>${esc(pa.n)}</span><span class="${t.pub ? 'bad-t' : ''}">${t.pub ? 'sta per saperlo' : 'non sa niente'}</span></div>
    ${A.length ? `<div class="love-b" style="margin-top:10px">${A.map(k => `<button data-sg="${k}">${sgN(k, t.g)}${SG_ACT[k].cost ? `<small>${eur(SG_ACT[k].cost)}</small>` : ''}</button>`).join('')}</div>` : ''}<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${P}</div>${affTpHTML(t.tp)}</div>`;
}
if (typeof vitaPage === 'function') { const _vp = vitaPage; vitaPage = function () { let h = _vp.apply(this, arguments); try { const c = sgHTML(), i = h.search(/<div class="card"[^>]*><h3>Famiglia/); if (c) h = i >= 0 ? h.slice(0, i) + c + h.slice(i) : h + c; } catch (e) { console.error(e); } return h; }; }
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', async e => {
  const dico = r => { if (r && r.length > 90) modal('Vita', `<p>${esc(r)}</p>`, [['Chiudi']]); else if (r) toast(r); }, q = s => e.target && e.target.closest && e.target.closest(s), a = q('[data-sg]'), p = q('[data-sgp]'); if (!a && !p) return;
  if (a) { const r = sgDo(a.dataset.sg); saveLocal(); render(); dico(r); return; }
  const k = p.dataset.sgp, t = sgT(); if (!t) return; const n = esc(V().partner.n);
  const Q = { dillo: ['Dire la verità', `<p>Lo dici a ${n}, adesso. Può perdonarti, o può finire tutto.</p>`, 'Lo dico'], chiudi: ['Chiudere', `<p>Con ${esc(t.n)} finisce qui. ${n} continuerà a non sapere, a meno che qualcuno non parli.</p>`, 'Chiudo'] }[k];
  if (Q) { const z = await modal(Q[0], Q[1], [['Non ora'], [Q[2], 'pri']]); if (z.i !== 1) return; }
  const r = sgPasso(k); if (r === 1) { VIEW = 'posta'; SEL.msg = S.msgs[0].id; } saveLocal(); render(); if (r !== 1) dico(r);
});
