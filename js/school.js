/* V.0.71.0 — La scuola calcio vera (fase C dello studio STUDIO-ATTIVITA.md).
   Non è più un negozio con un altro nome:
   - iscritti per annata (Piccoli Amici, Primi Calci, Pulcini, Esordienti; poi Giovanissimi e la sezione femminile),
     con le iscrizioni a settembre, le quote e il camp estivo;
   - istruttori con o senza patentino, un responsabile tecnico qualificato (puoi essere tu, se hai la licenza);
   - il campo: in convenzione con il Comune (costa poco ma va rinnovata), in affitto da una società, o tuo;
   - il riconoscimento federale: scuola di base → riconosciuta → qualificata → Élite, valutato a fine stagione;
   - l'affiliazione a un club professionistico: divise, metodo, tecnici in visita e più iscritti, in cambio il club
     vede per primo i tuoi ragazzi; se uno firma, ti arriva il premio di formazione;
   - i talenti: ogni anno qualche ragazzo promettente; anni dopo può esordire tra i grandi, e te lo raccontano;
   - i tuoi figli iscritti, e i genitori che vogliono vederli giocare di più. */

const SC_CAT = [['pa', 'Piccoli Amici', 5, 6], ['pc', 'Primi Calci', 7, 8], ['pu', 'Pulcini', 9, 10], ['es', 'Esordienti', 11, 12], ['gi', 'Giovanissimi', 13, 14]];
const SC_RIC = ['Scuola calcio di base', 'Scuola calcio riconosciuta', 'Scuola calcio qualificata', 'Scuola calcio Élite'];
const SC_QUOTA = 420;   // quota annua per iscritto
function SC(a) {
  if (!a.sc) { const k = BZ_SIZE[a.sz || 'm'].k, cats = a.sz === 'p' ? ['pa', 'pc'] : a.sz === 'g' ? ['pa', 'pc', 'pu', 'es'] : ['pa', 'pc', 'pu'];
    a.sc = { cats, iscr: {}, istr: [], campo: 'comune', conv: S.season + 1, ric: 0, aff: null, tal: [], ex: [], fem: 0, camp: 0, quota: SC_QUOTA, me: scCanTeach() ? 1 : 0, hist: [] };
    cats.forEach(c => a.sc.iscr[c] = Math.round(rint(10, 18) * k));
    const need = scNeed(a); for (let i = 0; i < need; i++) a.sc.istr.push(scNewIstr(i === 0)); }
  return a.sc;
}
// V.0.82.0: la sezione femminile con le sue categorie (prima era un numero solo, senza categorie)
const SC_FEM = [['u10', 'Under 10 femminile (Pulcine)'], ['u12', 'Under 12 femminile'], ['u15', 'Under 15 femminile']];
function scFem(s) { if (s.fem && !s.femC) s.femC = { u12: s.fem }; if (!s.femC) return null; s.fem = Object.values(s.femC).reduce((x, y) => x + y, 0); return s.femC; }
function scFemOpen(s, n) { if (s.fem) return false; s.femC = { u12: n || rint(8, 14) }; scFem(s); return true; }
function scFemTxt(s) { const F = scFem(s); return F ? 'femminile: ' + SC_FEM.filter(c => F[c[0]] != null).map(c => c[1].replace(' femminile', '') + ' ' + F[c[0]]).join(', ') : ''; }
function scTot(a) { const s = SC(a); return Object.values(s.iscr).reduce((x, y) => x + y, 0) + (s.fem || 0); }
function scNeed(a) { return Math.max(1, Math.ceil(Object.values(a.sc.iscr).reduce((x, y) => x + y, 0) / 18) + (a.sc.fem ? 1 : 0)); }
function scNewIstr(pat) { return { n: bzNm(), pat: pat ? 1 : R() < 0.4 ? 1 : 0, sk: 0.8 + R() * 0.4, sal: pat ? 80 : 55 }; }
function scCanTeach() { const L = S.coach && S.coach.lic; return !!(L && (L.C || L.D || L.B || L.A || L.PRO)); }
function scCity(a) { return a.city; }
function scRicTxt(a) { return SC_RIC[SC(a).ric]; }

/* ——— la settimana: quote, costi, calendario della scuola ——— */
function scWeek(a) {
  const s = SC(a), w = S.week, tot = scTot(a), inSeason = w >= 1 && w <= END_WEEK;
  // le iscrizioni a settembre (settimana 1): dipendono da fama, riconoscimento, affiliazione, passaparola, la tua scuola dei figli
  if (w === 1 && s.isS !== S.season) { s.isS = S.season; scIscrizioni(a); }
  const istrSal = s.istr.reduce((x, i) => x + i.sal, 0), campo = s.campo === 'comune' ? 45 : s.campo === 'soc' ? 130 : 25, kit = tot * 1.2;
  let inc = 0, cost = 0;
  if (inSeason) { inc = tot * s.quota / END_WEEK; cost = istrSal + campo + kit + (s.aff ? -15 : 0); }
  else if (s.camp && w > END_WEEK && w <= END_WEEK + 6) { inc = tot * 0.4 * 150 / 6; cost = istrSal * 0.8 + campo; }
  else cost = campo * 0.5;
  // fine stagione: la valutazione federale e i talenti
  if (w === END_WEEK && s.evS !== S.season) { s.evS = S.season; scEndSeason(a); }
  // la convenzione con il Comune
  if (s.campo === 'comune' && w === 30 && s.conv <= S.season && s.cvS !== S.season) { s.cvS = S.season; bzSpawn('sc_comune', a); }
  return { inc, cost };
}
function scIscrizioni(a) {
  const s = SC(a), f = typeof tlFame === 'function' ? tlFame() : 30, k = BZ_SIZE[a.sz || 'm'].k, q = s.istr.length ? s.istr.reduce((x, i) => x + i.sk * (i.pat ? 1.1 : 0.9), 0) / s.istr.length : 0.9;
  const base = 12 * k * (1 + s.ric * 0.18 + (s.aff ? 0.2 : 0) + f / 200) * q * clamp(1 - (s.quota - SC_QUOTA) / 600, 0.7, 1.3), prev = scTot(a);
  s.cats.forEach(c => { const old = s.iscr[c] || 0; s.iscr[c] = Math.max(4, Math.round(old * 0.55 + base * (0.75 + R() * 0.5) * 0.6)); });
  { const F = scFem(s); if (F) { Object.keys(F).forEach(c => { F[c] = Math.max(5, Math.round(F[c] * 0.6 + base * (0.15 + R() * 0.15))); }); scFem(s); } }
  // i tuoi figli si iscrivono
  const kids = V().figli.filter(x => vitaAge(x.b) >= 5 && vitaAge(x.b) <= 12 && (x.cal || kidInt(x) === 'calcio'));
  s.figli = kids.map(x => x.n);
  // servono istruttori
  while (s.istr.length < scNeed(a)) s.istr.push(scNewIstr(false));
  const now = scTot(a);
  invLog(`${a.n}: iscrizioni ${now} ragazzi (${now >= prev ? '+' : ''}${now - prev}).`);
  addMsg(a.n, 'Le iscrizioni', `Si riparte: ${now} iscritti (${s.cats.map(c => SC_CAT.find(z => z[0] === c)[1] + ' ' + s.iscr[c]).join(', ')}${s.fem ? '; ' + scFemTxt(s) : ''}).${s.figli.length ? ` Ci sono anche ${s.figli.join(' e ')}: «${s.figli.length > 1 ? 'i figli' : 'il figlio'} del presidente», dicono i genitori.` : ''}${scNeed(a) > s.istr.length ? '' : ''}`);
}
function scEndSeason(a) {
  const s = SC(a), tot = scTot(a), pat = s.istr.filter(i => i.pat).length, resp = s.me || s.istr.some(i => i.pat && i.sk >= 1);
  // il riconoscimento federale
  const req = [null, { n: 40, cats: 2, pat: 1 }, { n: 80, cats: 3, pat: 0.7 }, { n: 130, cats: 4, pat: 1 }];
  let ric = s.ric; const ok = l => { const r = req[l]; return resp && tot >= r.n && s.cats.length >= r.cats && pat / Math.max(1, s.istr.length) >= r.pat && (l < 3 || (s.aff || s.fem)); };
  if (ric < 3 && ok(ric + 1) && (ric < 2 || (s.ricS != null && S.season - s.ricS >= 1))) { ric++; s.ricS = S.season; }
  else if (ric > 0 && !ok(ric)) ric--;
  const up = ric > s.ric, down = ric < s.ric; s.ric = ric;
  s.hist.push({ s: S.season, n: tot, ric });
  addMsg('Settore Giovanile e Scolastico', up ? 'Riconoscimento: si sale!' : down ? 'Riconoscimento: si scende' : 'La valutazione di fine anno', `${a.n}: ${up ? 'da quest\'anno siete ' : down ? 'mancano dei requisiti, tornate ' : 'restate '}${SC_RIC[ric].toLowerCase()}.${ric < 3 && !up ? ' Per salire: ' + scNext(a) + '.' : ''}`);
  if (up && socWho() === 'player') S.player.rep = clamp(S.player.rep + 1, 0, 100);
  // i talenti dell'anno: i più grandi passano ai provini
  const nT = Math.max(0, Math.round(tot / 60 + (s.aff ? 0.5 : 0) + R() - 0.5));
  for (let i = 0; i < nT; i++) s.tal.push({ n: pick(NOMI) + ' ' + pick(COGNOMI), age: rint(9, 12), pot: rint(55, 90) + s.ric * 2, s: S.season });
  const ripe = s.tal.filter(t => t.age + (S.season - t.s) >= 12 && !t.done);
  if (ripe.length) bzSpawn('sc_talento', a, { t: ripe.sort((x, y) => y.pot - x.pot)[0].n });
  // l'affiliazione: chi ha un riconoscimento viene notato
  if (!s.aff && s.ric >= 1 && R() < 0.5) bzSpawn('sc_aff', a);
  else if (s.aff && s.aff.until <= S.season) bzSpawn('sc_affrin', a);
}
function scNext(a) { const s = SC(a), tot = scTot(a), L = [], req = [null, { n: 40, cats: 2 }, { n: 80, cats: 3 }, { n: 130, cats: 4 }][s.ric + 1]; if (!req) return '';
  if (tot < req.n) L.push(`almeno ${req.n} iscritti`); if (s.cats.length < req.cats) L.push(`${req.cats} categorie`); if (!(s.me || s.istr.some(i => i.pat && i.sk >= 1))) L.push('un responsabile tecnico qualificato');
  if (s.ric + 1 >= 2 && s.istr.some(i => !i.pat)) L.push('istruttori con il patentino'); if (s.ric + 1 === 3 && !s.aff && !s.fem) L.push('l\'affiliazione a un club o la sezione femminile');
  return L.join(', ') || 'un\'altra stagione così'; }
function scAffClubs(a) { const reg = typeof cityReg === 'function' ? cityReg(a.city) : null;
  return S.clubs.filter(c => !c.nat && c.tier <= 2 && c.parent == null).map(c => ({ c, d: c.city === a.city ? 0 : reg && typeof cityReg === 'function' && cityReg(c.city) === reg ? 1 : 2 })).sort((x, y) => x.d - y.d || x.c.tier - y.c.tier).slice(0, 4).map(z => z.c); }

/* ——— gli imprevisti e le proposte della scuola ——— */
EVENTS.push(
  { k: 'sc_comune', from: (c, d) => 'Comune di ' + (bzFind(d.id) || {}).city, when: () => false, t: 'La convenzione del campo', def: 1,
    b: (c, d) => `La convenzione per il campo comunale scade a fine stagione. L'assessore allo sport: «Per rinnovarla ci serve un progetto: corsi gratuiti per le scuole del quartiere e la manutenzione degli spogliatoi a carico vostro.»`,
    o: [['Rinnoviamo: facciamo il progetto (2.500 €)', (c, m) => { const a = bzFind(m.data.id); if (!a) return { _r: '' }; S.player.money -= 2500; SC(a).conv = S.season + 3; SC(a).iscr.pa = (SC(a).iscr.pa || 0) + 4; return { _r: 'Convenzione rinnovata per tre anni. I corsi nelle scuole portano anche qualche bambino in più.' }; }],
        ['Andiamo in affitto da una società (costa di più)', (c, m) => { const a = bzFind(m.data.id); if (a) SC(a).campo = 'soc'; return { _r: 'Un campo in affitto da una società vicina: più caro, ma niente politica.' }; }],
        [(c, d) => `Ci facciamo il nostro campo (${eur(90000)})`, (c, m) => { const a = bzFind(m.data.id); if (!a) return { _r: '' }; if (S.player.money < 90000) return { _r: 'Non ci sono i soldi: si va in affitto.' }; S.player.money -= 90000; SC(a).campo = 'mio'; a.cap += 90000; a.val += 60000; return { _r: 'Un campo in sintetico tutto vostro: la scuola adesso ha una casa.' }; }]] },
  { k: 'sc_genitori', from: (c, d) => 'Genitori — ' + d.n, when: () => false, t: 'I genitori protestano', def: 0,
    b: (c, d) => { const a = bzFind(d.id), f = a && SC(a).figli && SC(a).figli.length ? SC(a).figli[0] : null; d.f = f; return f ? `Alla riunione dei genitori volano parole grosse: «${f} gioca sempre perché è figlio del presidente.» L'istruttore è in imbarazzo.` : 'Un gruppo di genitori dei Pulcini protesta: «I nostri figli giocano poco, a quell\'età devono giocare tutti.»'; },
    o: [['Regola chiara: tutti giocano lo stesso tempo', (c, m) => { const a = bzFind(m.data.id); if (a) a.tr += 0.01; return { _r: 'Minutaggio uguale per tutti, scritto e appeso in bacheca. Le acque si calmano.' }; }],
        [(c, d) => d.f ? 'Difendo l\'istruttore e mio figlio' : 'Decide l\'istruttore, punto', (c, m) => { const a = bzFind(m.data.id); if (a) { const s = SC(a); s.cats.forEach(k => s.iscr[k] = Math.max(4, s.iscr[k] - 1)); } return { _r: 'Due famiglie ritirano i bambini. Il passaparola, per un po\', non sarà dei migliori.' }; }]] },
  { k: 'sc_istr', from: (c, d) => d.n, when: () => false, t: 'Un istruttore se ne va', def: 0,
    prep: (c, d) => { const a = bzFind(d.id); if (!a) return null; const s = SC(a); if (!s.istr.length) return null; const i = s.istr.reduce((p, q) => q.sk > p.sk ? q : p); d.in = i.n; return d; },
    b: (c, d) => `${d.in}, il tuo istruttore migliore, ha ricevuto un'offerta dal settore giovanile di una società più grande. «Mi dispiace, ma è un'occasione.»`,
    o: [['Gli alzo il rimborso (+40 € a settimana)', (c, m) => { const a = bzFind(m.data.id); const i = a && SC(a).istr.find(z => z.n === m.data.in); if (i) i.sal += 40; return { _r: 'Resta. «Qui mi trovo bene, e i bambini mi conoscono.»' }; }],
        ['Lo lascio andare con un in bocca al lupo', (c, m) => { const a = bzFind(m.data.id); if (a) { const s = SC(a); s.istr = s.istr.filter(z => z.n !== m.data.in); s.istr.push(scNewIstr(false)); } return { _r: 'Al suo posto un ragazzo giovane, senza patentino. Ci vorrà tempo.' }; }]] },
  { k: 'sc_torneo', from: (c, d) => d.n, when: () => false, t: 'Il torneo di Pasqua', def: 0,
    b: () => 'Si può organizzare il torneo di Pasqua: venti squadre, i genitori al bar, magari qualche osservatore. Costa 3.000 € tra arbitri, medaglie e campo.',
    o: [['Organizziamolo', (c, m) => { const a = bzFind(m.data.id); if (!a) return { _r: '' }; S.player.money -= 3000; const s = SC(a); s.cats.forEach(k => s.iscr[k] += 1); a.tr += 0.02; return { _r: 'Tre giorni di festa, foto sul giornale locale e qualche iscrizione in più per l\'anno prossimo.' }; }], ['Quest\'anno no', () => ({ _r: 'Si va al torneo degli altri.' })]] },
  { k: 'sc_talento', from: 'Osservatori', when: () => false, t: (c, d) => d.t + ' fa gola a tutti', def: 0,
    prep: (c, d) => { const a = bzFind(d.id); if (!a) return null; const s = SC(a), t = s.tal.find(z => z.n === d.t); if (!t) return null; const L = s.aff ? [club(s.aff.cid)] : scAffClubs(a).slice(0, 3); if (!L.length || !L[0]) return null; d.cl = L.map(c => c.name); d.cid = L[0] ? L[0].id : null; d.prem = Math.round(2000 + t.pot * 60); return d; },
    b: (c, d) => { const a = bzFind(d.id), s = a ? SC(a) : {}; return `${d.t}, dei tuoi Esordienti, ha piedi da campioncino. ${s.aff ? `Il ${d.cl[0]}, il club a cui siete affiliati, lo vuole nel suo settore giovanile: è nei patti.` : `Lo cercano ${d.cl.join(', ')}.`} Il premio di formazione per la scuola sarebbe di ${eur(d.prem)}.`; },
    o: [[(c, d) => `Va al ${d.cl[0]}`, (c, m) => { const a = bzFind(m.data.id); if (!a) return { _r: '' }; const s = SC(a), t = s.tal.find(z => z.n === m.data.t); if (t) { t.done = 1; s.ex.push({ n: t.n, cl: m.data.cl[0], cid: m.data.cid, s: S.season, pot: t.pot }); } S.player.money += Math.round(m.data.prem * (1 - (a.soc ? a.soc.q : 0))); if (s.aff) s.aff.good = (s.aff.good || 0) + 1; invLog(`${a.n}: ${m.data.t} al ${m.data.cl[0]} (premio ${eur(m.data.prem)}).`); return { _r: `${m.data.t} firma per il ${m.data.cl[0]}. A casa sua piangono tutti, dalla gioia. Il nome della tua scuola gira.` }; }],
        ['Resta con noi ancora un anno', (c, m) => { const a = bzFind(m.data.id); const t = a && SC(a).tal.find(z => z.n === m.data.t); if (t) t.pot = Math.max(50, t.pot - 4); if (a && SC(a).aff) SC(a).aff.bad = (SC(a).aff.bad || 0) + 1; return { _r: 'Resta un anno in più. I genitori un po\' brontolano.' }; }]] },
  { k: 'sc_aff', from: (c, d) => d.cn, when: () => false, t: (c, d) => 'Una proposta di affiliazione dal ' + d.cn, def: 0,
    prep: (c, d) => { const a = bzFind(d.id); if (!a) return null; const L = scAffClubs(a); if (!L.length) return null; const x = typeof lkOf === 'function' ? L.sort((p, q) => lkOf(q.id) - lkOf(p.id))[0] : L[0]; d.cid = x.id; d.cn = x.name; return d; },
    b: (c, d) => `Il responsabile del settore giovanile del ${d.cn}: «Seguiamo ${d.n} da un po'. Vi proponiamo l'affiliazione per due stagioni: le nostre divise, la nostra metodologia, i nostri tecnici che vengono da voi una volta al mese, tornei con noi. In cambio vediamo per primi i vostri ragazzi.»`,
    o: [['Firmiamo', (c, m) => { const a = bzFind(m.data.id); if (!a) return { _r: '' }; const s = SC(a); s.aff = { cid: m.data.cid, until: S.season + 2, good: 0, bad: 0 }; s.istr.forEach(i => i.sk = Math.min(1.25, i.sk + 0.05)); if (typeof lkAdd === 'function') lkAdd(m.data.cid, 6); invLog(`${a.n}: affiliata al ${m.data.cn}.`); return { _r: `${a.n} diventa scuola affiliata al ${m.data.cn}: lo stemma sulle maglie, e i genitori sono entusiasti.` }; }],
        ['Restiamo indipendenti', () => ({ _r: 'Niente padroni: i ragazzi migliori li porterai dove vuoi tu.' })]] },
  { k: 'sc_affrin', from: (c, d) => (club((SC(bzFind(d.id) || {}).aff || {}).cid) || {}).name || 'Il club', when: () => false, t: 'L\'affiliazione scade', def: 0,
    b: (c, d) => { const a = bzFind(d.id), af = a && SC(a).aff; return `L'affiliazione con il ${club(af.cid).name} scade. ${af.bad ? 'Non hanno gradito quando ci avete negato un ragazzo.' : af.good ? 'Sono contenti: dalla vostra scuola sono arrivati ' + af.good + ' ragazzi.' : 'Vogliono rinnovare.'}`; },
    o: [['Rinnoviamo', (c, m) => { const a = bzFind(m.data.id), af = a && SC(a).aff; if (af) af.until = S.season + 2; return { _r: 'Altri due anni insieme.' }; }], ['Chiudiamo', (c, m) => { const a = bzFind(m.data.id); if (a) SC(a).aff = null; return { _r: 'Si torna indipendenti.' }; }]] }
);
// gli imprevisti della scuola durante la stagione, al posto di quelli generici
{ const _bs = bzSpawn; bzSpawn = function (k, a, extra) { if (a && a.k === 'scuola' && k === 'bz_guai' && S.week >= 3 && S.week <= END_WEEK) k = pick(['sc_genitori', 'sc_istr', 'bz_guai', S.week >= 26 && S.week <= 31 ? 'sc_torneo' : 'sc_genitori']); return _bs.call(this, k, a, extra); }; }
// l'allargamento della scuola: categorie vere, la sezione femminile, il camp
// V.0.82.0: chi propone di allargare la scuola guarda cosa c'è già (prima proponeva la sezione femminile anche a chi l'aveva aperta)
function scFemOf(w) { return SC_FEM.find(z => w.includes(z[1].split(' (')[0])); }
function scIdeas(a) { const s = SC(a), L = []; const F = scFem(s); if (F) { const c = SC_FEM.find(z => F[z[0]] == null); if (c) L.push('l\'' + c[1].split(' (')[0] + ', per le bambine che crescono'); }
  if (s.cats.includes('es') && !s.cats.includes('gi')) L.push('i Giovanissimi, per tenere i ragazzi fino a 14 anni'); return L; }
function scHas(a, w) { const s = SC(a); if (/^l'Under/.test(w)) { const c = scFemOf(w), F = scFem(s); return !c || !F || F[c[0]] != null; } if (/Giovanissimi/.test(w)) return s.cats.includes('gi'); return /femminile/.test(w) ? !!s.fem : /Esordienti/.test(w) ? s.cats.includes('es') : /camp/.test(w) ? !!s.camp : false; }
{ const ev = EVENTS.find(e => e.k === 'bz_allarga'); if (ev) { const p0 = ev.prep; ev.prep = (c, d) => { const a = bzFind(d.id); if (a && a.k === 'scuola') { a.grown = a.grown || []; BZ_GROW.scuola = BZ_GROW.scuola.slice(0, 3).concat(scIdeas(a)); (BZ_GROW.scuola || []).forEach(w => { if (scHas(a, w) && !a.grown.includes(w)) a.grown.push(w); }); } return p0(c, d); }; } }
{ const ev = EVENTS.find(e => e.k === 'bz_allarga'); if (ev) { const o0 = ev.o[0][1]; ev.o[0][1] = (c, m) => { const r = o0(c, m), a = bzFind(m.data.id); if (a && a.k === 'scuola' && a.grown && a.grown.includes(m.data.what)) { const s = SC(a), w = m.data.what;
      if (/Esordienti/.test(w)) { ['pu', 'es'].forEach(k => { if (!s.cats.includes(k)) { s.cats.push(k); s.iscr[k] = rint(10, 16); } }); s.campo = s.campo === 'comune' ? 'comune' : s.campo; }
      if (/^l'Under/.test(w)) { const fc = scFemOf(w), F = scFem(s); if (fc && F && F[fc[0]] == null) { F[fc[0]] = rint(6, 10); scFem(s); } } else if (/femminile/.test(w)) scFemOpen(s); if (/Giovanissimi/.test(w) && !s.cats.includes('gi')) { s.cats.push('gi'); s.iscr.gi = rint(8, 14); } if (/camp/.test(w)) s.camp = 1; while (s.istr.length < scNeed(a)) s.istr.push(scNewIstr(false)); } return r; }; } }
// anni dopo: il tuo ex allievo arriva tra i grandi
function scBackWeek() { const I = S.inv; if (!I || !I.att.length || R() > 0.02) return; const L = []; I.att.filter(a => a.k === 'scuola' && a.sc).forEach(a => a.sc.ex.forEach(e => { if (!e.back && S.season - e.s >= 5 && e.pot >= 75) L.push([a, e]); }));
  if (!L.length) return; const [a, e] = pick(L); e.back = 1; if (V()) V().ser = clamp(V().ser + 4, 0, 100);
  addMsg('Stampa', e.n + ' esordisce tra i grandi', `${e.n}, cresciuto nella tua scuola (${a.n}) e passato al ${e.cl}, ha esordito in prima squadra. Nell'intervista ringrazia «i primi istruttori, quelli che mi hanno insegnato a calciare». (serenità +4)`); }
{ const _iw = invWeek; invWeek = function () { const r = _iw.apply(this, arguments); try { scBackWeek(); } catch (x) { console.error(x); } return r; }; }

/* ——— nella scheda: la scuola per com'è ——— */
function scHTML(a) {
  const s = SC(a), tot = scTot(a), pat = s.istr.filter(i => i.pat).length;
  return `<div style="margin-top:6px;padding:8px;border:1px solid var(--line);border-radius:8px;font-size:.85rem">
    <div><b>${esc(scRicTxt(a))}</b>${s.aff ? ` · affiliata al <b>${esc(club(s.aff.cid).name)}</b> fino al ${seasonLabel(s.aff.until)}` : ' · indipendente'}${s.ric < 3 ? ` <span class="mute">(per salire: ${esc(scNext(a))})</span>` : ''}</div>
    <div>Iscritti ${tot}: ${s.cats.map(c => SC_CAT.find(z => z[0] === c)[1] + ' ' + (s.iscr[c] || 0)).join(' · ')}${s.fem ? ' · ' + esc(scFemTxt(s)) : ''}${s.camp ? ' · camp estivo' : ''} · quota ${eur(s.quota)} l'anno</div>
    <div>Istruttori ${s.istr.length} (${pat} con il patentino)${s.me ? ' · il responsabile tecnico sei tu' : ''} · campo: ${s.campo === 'comune' ? 'comunale, convenzione fino al ' + seasonLabel(s.conv) : s.campo === 'soc' ? 'in affitto da una società' : 'vostro'}${scNeed(a) > s.istr.length ? ' · <span class="bad-t">servono altri istruttori</span>' : ''}</div>
    ${s.figli && s.figli.length ? `<div>Ci giocano anche ${esc(s.figli.join(' e '))}.</div>` : ''}
    ${s.ex.length ? `<div class="mute">Ragazzi passati ai professionisti: ${s.ex.map(e => esc(e.n) + ' (' + esc(e.cl) + ', ' + seasonLabel(e.s) + ')').join(', ')}</div>` : ''}
    <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><button data-sc="istr:${a.id}">Prendi un istruttore con patentino (80 €/sett.)</button><button data-sc="corso:${a.id}">Manda un istruttore al corso (600 €)</button>${scCanTeach() ? `<button data-sc="me:${a.id}">${s.me ? 'Lascio il ruolo di responsabile tecnico' : 'Faccio io il responsabile tecnico'}</button>` : ''}
      ${SC_CAT.some(c => !s.cats.includes(c[0])) ? `<button data-sc="cat:${a.id}">Apri ${esc(SC_CAT.find(c => !s.cats.includes(c[0]))[1])} (3.000 €)</button>` : ''}${s.fem ? (SC_FEM.some(c => scFem(s)[c[0]] == null) ? `<button data-sc="femc:${a.id}">Apri l'${esc(SC_FEM.find(c => scFem(s)[c[0]] == null)[1])} (2.000 €)</button>` : '') : `<button data-sc="fem:${a.id}">Sezione femminile (4.000 €)</button>`}${s.camp ? '' : `<button data-sc="camp:${a.id}">Camp estivo (2.000 €)</button>`}
      <label style="font-size:.82rem">Quota <select data-scq="${a.id}" style="width:auto">${[320, 380, 420, 480, 560].map(q => `<option value="${q}" ${s.quota === q ? 'selected' : ''}>${eur(q)}</option>`).join('')}</select></label></div></div>`;
}
{ const _bh = bzHTML; bzHTML = function () { let h = _bh.apply(this, arguments); try { INV().att.filter(a => a.k === 'scuola').forEach(a => { const mark = `data-bzg="${a.id}"`, i = h.indexOf(mark); if (i < 0) return; const j = h.indexOf('</div></div>', i); if (j < 0) return; h = h.slice(0, j + 6) + scHTML(a) + h.slice(j + 6); }); } catch (x) { console.error(x); } return h; }; }
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-sc]'); if (!t) return; const [k, id] = t.dataset.sc.split(':'), a = bzFind(id); if (!a) return; const s = SC(a); let r = '';
    if (k === 'istr') { s.istr.push(Object.assign(scNewIstr(true), { pat: 1 })); r = 'Preso un istruttore con il patentino'; }
    if (k === 'corso') { const i = s.istr.find(z => !z.pat); if (!i) r = 'Hanno già tutti il patentino'; else if (S.player.money < 600) r = 'Non hai abbastanza soldi'; else { S.player.money -= 600; i.pat = 1; i.sal += 20; i.sk = Math.min(1.25, i.sk + 0.05); r = `${i.n} prende il patentino`; } }
    const pay = c => { if (S.player.money < c) { r = 'Non hai abbastanza soldi'; return false; } S.player.money -= c; a.cap += c; return true; };
    if (k === 'cat') { const c = SC_CAT.find(z => !s.cats.includes(z[0])); if (c && pay(3000)) { s.cats.push(c[0]); s.iscr[c[0]] = rint(8, 14); r = 'Aperti i ' + c[1]; } }
    if (k === 'fem' && !s.fem && pay(4000)) { scFemOpen(s); r = 'Nasce la sezione femminile, con l\'Under 12'; }
    if (k === 'femc' && s.fem) { const c = SC_FEM.find(z => scFem(s)[z[0]] == null); if (c && pay(2000)) { scFem(s)[c[0]] = rint(6, 10); scFem(s); r = 'Aperta l\'' + c[1]; } }
    if (k === 'camp' && !s.camp && pay(2000)) { s.camp = 1; r = 'Il camp estivo si farà a fine stagione'; }
    if (/^(cat|fem|femc|camp)$/.test(k) && r && !/soldi/.test(r)) { while (s.istr.length < scNeed(a)) s.istr.push(scNewIstr(false)); invLog(a.n + ': ' + r.toLowerCase() + '.'); }
    if (k === 'me') { s.me = s.me ? 0 : 1; r = s.me ? 'Sei il responsabile tecnico della scuola' : 'Hai lasciato il ruolo'; if (s.me && typeof webAdd === 'function') webAdd('lav', { ttl: 'Responsabile tecnico di ' + a.n }); }
    if (r) toast(r); saveLocal(); render(); });
  document.addEventListener('change', e => { const t = e.target; if (!t || !t.dataset || !t.dataset.scq) return; const a = bzFind(t.dataset.scq); if (!a) return; SC(a).quota = +t.value; toast('Quota aggiornata: conta alle prossime iscrizioni'); saveLocal(); render(); });
}
