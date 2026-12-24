/* GPverse · Novanta — il Comune nei dilettanti (V.0.92.0)
   Tra i dilettanti (dalla Serie D in giù) lo stadio è quasi sempre del Comune. Il sindaco, il rapporto con
   l'amministrazione, la convenzione del campo (con il canone e la scadenza), il bando per lo sport, la commissione di
   vigilanza, i lavori che chiudono il campo e costringono a giocare altrove, le richieste del Comune, la festa del
   patrono, le elezioni comunali, e l'assemblea dei soci che a fine stagione approva (o no) il bilancio.
   Il presidente decide; il DS, l'allenatore e il calciatore vivono le conseguenze (e le leggono in Posta). */

const COM_CAN = [0, 0, 0, 25000, 12000, 6000, 3000, 1500, 800];
const COM_LISTE = ['Insieme per', 'Nuovo Orizzonte', 'Civica per', 'Rinascita', 'Progetto Comune', 'Uniti per', 'Viviamo'];
let COM_TOWNS = null;
function comTown(c) {   // il paese della società: a volte nei dati c'è il capoluogo, ma il nome dice il paese
  if (!c) return '';
  if (c.comTown) return c.comTown;
  try { if (!COM_TOWNS && typeof COMUNI_PACK === 'string') COM_TOWNS = COMUNI_PACK.split(';').map(x => x.split('|')[0]);
    const n = c.name.replace(/^(A\.?S\.?D\.?|U\.?S\.?|S\.?S\.?|Polisportiva|Atletico|Real|Sporting|Virtus|Città di|Calcio)\s+/i, '');
    const best = (COM_TOWNS || []).filter(t => t === n || t.startsWith(n + ' ') || n.startsWith(t + ' ')).sort((a, b) => b.length - a.length)[0];
    c.comTown = best || c.city; } catch (e) { c.comTown = c.city; }
  return c.comTown;
}
function comOn(c) { return !!(c && !c.nat && c.parent == null && c.tier >= 3); }
function comCid() { const id = typeof trMyCid === 'function' ? trMyCid() : null; return id != null && comOn(club(id)) ? id : null; }
function comPres() { return S.mode === 'exec' && typeof P_ === 'function' && P_() && typeof presCid === 'function' && presCid() === comCid(); }
function comNome() { return pick(NOMI) + ' ' + pick(COGNOMI); }
function COM() {
  const cid = comCid(); if (cid == null) return null;
  if (!S.com || S.com.cid !== cid) { const c = club(cid);
    S.com = { cid, sin: { n: comNome(), k: pick(['amico', 'neutro', 'neutro', 'ostile']) }, rel: rint(40, 65), conv: { scad: S.season + rint(1, 3), can: COM_CAN[c.tier] || 800 }, el: S.season + rint(1, 4), ex: null, quota: 0, ko: 0, cd: {} }; }
  return S.com;
}
function comRel(d) { const C = COM(); if (C) C.rel = clamp(C.rel + d, 0, 100); }
function comSay(t, b) { const C = COM(); if (!C) return; addMsg('Comune di ' + comTown(club(C.cid)), t, b); }
function comRelLab(v) { return v >= 75 ? ['ottimo', 'ok-t'] : v >= 55 ? ['buono', 'ok-t'] : v >= 35 ? ['normale', ''] : v >= 20 ? ['freddo', 'warn-t'] : ['pessimo', 'bad-t']; }
// il campo chiuso: si gioca altrove
function comExile(weeks, why) {
  const C = COM(); if (!C) return; const c = club(C.cid);
  const near = S.clubs.filter(z => z.id !== c.id && z.city !== c.city && !z.nat && z.parent == null && typeof cityDist === 'function' && cityDist(z, c) < 4 && z.tier >= 3).sort((a, b) => cityDist(a, c) - cityDist(b, c))[0];
  if (C.ex && C.ex.end >= mkNow() + weeks) { addMsg('Segreteria — ' + c.name, 'Ancora lontano da casa', `${why}: tanto si gioca già a ${C.ex.where}.`); return; }
  C.ex = { end: mkNow() + weeks, where: C.ex ? C.ex.where : near ? comTown(near) : 'un paese vicino', why };
  const msg = `${why}: per ${weeks >= 30 ? 'tutta la stagione' : 'circa ' + weeks + ' settimane'} le partite in casa si giocano a ${C.ex.where}. Meno pubblico, tifosi scontenti.`;
  addMsg('Segreteria — ' + c.name, 'Si gioca a ' + C.ex.where, msg);
  if (typeof socAdd === 'function') socAdd('curva', 'Curva ' + c.name, `Giocare in casa a ${C.ex.where}… Ridateci il nostro campo!`);
}
function comExiled() { const C = S.com; return !!(C && C.ex && C.ex.end > mkNow() && C.cid === comCid()); }
if (typeof presBook === 'function') { const _pb = presBook; presBook = function (k, v) {
  try { const C = S.com; if (C && typeof presCid === 'function' && presCid() === C.cid) {
    if (k === 'bi' && v > 0 && comExiled()) v *= 0.6;
    if (k === 'bi' && v > 0 && C.trib && C.trib > mkNow()) v *= 0.75;
    if (k === 'ct' && v > 0 && C.quota) v *= 1 + C.quota * 0.12; } } catch (e) { }
  return _pb.call(this, k, v); }; }

/* ---------- la settimana ---------- */
function comWeek() {
  const C = COM(); if (!C) return; const c = club(C.cid), w = S.week, pres = comPres(), P = pres ? P_() : null, open = typeof vitaOpen === 'function' && vitaOpen();
  // il rapporto si muove piano: il sindaco amico aiuta, quello ostile no
  C.rel = clamp(C.rel + (C.sin.k === 'amico' ? 0.06 : C.sin.k === 'ostile' ? -0.06 : 0) + (50 - C.rel) * 0.004, 0, 100);
  if (P) { P.cash -= C.conv.can / 52; P.led.sd = (P.led.sd || 0) - C.conv.can / 52; if (comExiled()) P.fans = clamp(P.fans - 0.15, 0, 100); }
  if (C.ex && C.ex.end <= mkNow()) { const wh = C.ex.where; C.ex = null; addMsg('Segreteria — ' + c.name, 'Si torna a casa', `Finito l'esilio a ${wh}: dalla prossima partita si gioca di nuovo sul nostro campo.`); if (P) P.fans = clamp(P.fans + 4, 0, 100); }
  // la convenzione in scadenza
  if (w === 33 && C.conv.scad === S.season && !C.cd.cv) { C.cd.cv = S.season;
    const k = C.rel < 35 ? 1.5 : C.rel > 70 ? 0.95 : 1.15, nc = Math.round(C.conv.can * k / 100) * 100;
    if (pres) spawnEvent(EVENTS.find(e => e.k === 'com_conv'), { can: C.conv.can, nc, city: comTown(c) });
    else { if (C.rel < 25 && R() < 0.4) comExile(40, 'Il Comune e la società non si sono accordati sulla convenzione del campo'); else { C.conv.can = nc; C.conv.scad = S.season + 4; comSay('Convenzione del campo rinnovata', `Il Comune e ${c.name} hanno rinnovato la convenzione dello stadio per quattro anni (canone ${eur(nc)} l'anno).`); } } }
  if (C.cd.cv && C.cd.cv < S.season) delete C.cd.cv;
  // il bando per lo sport (il presidente)
  if (pres && w === 10 && C.cd.bando !== S.season && !open) { C.cd.bando = S.season; spawnEvent(EVENTS.find(e => e.k === 'com_bando'), { city: comTown(c), v: Math.round((COM_CAN[c.tier] || 800) * rnd(0.8, 1.6) / 100) * 100 }); return; }
  // le elezioni comunali
  if (w === 36 && C.el === S.season && C.cd.el !== S.season) { C.cd.el = S.season; comElezioni(pres); return; }
  // l'assemblea dei soci (il presidente)
  if (pres && w === 39 && C.cd.ass !== S.season) { C.cd.ass = S.season; comAssemblea(); return; }
  // gli imprevisti con il Comune (un paio a stagione)
  if (!open && w >= 4 && w <= 34 && R() < 0.04 && (!C.cd.ev || mkNow() - C.cd.ev > 10)) {
    C.cd.ev = mkNow(); const k = pick(['com_agib', 'com_scuole', 'com_lavori', 'com_patrono', 'com_luci']);
    if (pres) { spawnEvent(EVENTS.find(e => e.k === k), { city: comTown(c), cost: Math.round((COM_CAN[c.tier] || 800) * rnd(1, 3) / 100) * 100 }); return; }
    comAuto(k, c);
  }
}
// senza il presidente al comando: decide la società, tu lo leggi (e un po' ti tocca)
function comAuto(k, c) {
  const w = typeof socWho === 'function' ? socWho() : 'player';
  if (k === 'com_lavori') { if (R() < 0.5) comExile(rint(4, 8), 'Il Comune rifà il manto del campo'); }
  else if (k === 'com_agib') { const C = COM(); C.trib = mkNow() + rint(4, 10); comSay('Tribuna chiusa', `La commissione di vigilanza ha chiuso la tribuna dello stadio di ${comTown(c)}: si gioca a porte quasi chiuse finché non finiscono i lavori.`); }
  else if (k === 'com_patrono') { comSay('La festa del patrono', `Per la festa del patrono il sindaco ${COM().sin.n} invita la squadra in piazza: foto, autografi e la benedizione delle maglie.`);
    if (w === 'player' && typeof V === 'function') { V().ser = clamp(V().ser + 2, 0, 100); } if (typeof socAdd === 'function') socAdd('tifoso', 'Un tifoso', `Bella la squadra in piazza per il patrono. Così si fa.`); }
  else if (k === 'com_luci') comSay('Il nuovo impianto di illuminazione', `Il Comune ha rifatto le luci dello stadio: si potrà giocare anche la sera.`);
}
// le elezioni
function comElezioni(pres) {
  const C = COM(), c = club(C.cid), a = { n: comNome(), l: pick(COM_LISTE) + ' ' + comTown(c), k: pick(['amico', 'neutro']) }, b = { n: comNome(), l: pick(COM_LISTE.filter(x => !a.l.startsWith(x))) + ' ' + comTown(c), k: pick(['neutro', 'ostile']) };
  a.p = a.k === 'amico' ? 'promette di rifare lo stadio e di sostenere lo sport di base' : 'vuole tenere i conti in ordine: «Prima le strade, poi lo sport»';
  b.p = b.k === 'ostile' ? 'vuole spostare il campo fuori città e costruire case al suo posto' : 'promette nuovi impianti per le scuole e le palestre';
  C.cand = [a, b];
  if (pres) spawnEvent(EVENTS.find(e => e.k === 'com_elez'), { city: comTown(c), a, b });
  else comVoto(null);
}
function comVoto(side) {
  const C = COM(), c = club(C.cid), [a, b] = C.cand || []; if (!a) return '';
  const win = R() < (C.sin.k === 'ostile' ? 0.6 : 0.5) ? a : b, lose = win === a ? b : a;
  C.sin = { n: win.n, k: win.k }; C.el = S.season + 5; delete C.cand;
  if (side) { if (side === win) comRel(18); else comRel(-22); }
  comSay('Il nuovo sindaco', `Elezioni comunali a ${comTown(c)}: vince ${win.n} (${win.l}), che ${win.p}. Battuto ${lose.n}.` + (side ? side === win ? ' Lo avevi appoggiato: in Comune hai un amico.' : ' Avevi appoggiato l\'altro: in Comune se lo ricorderanno.' : ''));
  if (win.k === 'ostile' && R() < 0.5) { const P = comPres() ? P_() : null; addMsg('Rassegna stampa', 'Il campo in pericolo?', `Il nuovo sindaco ${win.n} conferma: «L'area dello stadio è da ripensare.» I tifosi del ${c.name} sono preoccupati.`); if (P) P.fans = clamp(P.fans - 5, 0, 100); C.rel = Math.min(C.rel, 35); }
  return '';
}
// l'assemblea dei soci
function comAssemblea() {
  const C = COM(), P = P_(), c = club(C.cid), conf = S.exec.board ? S.exec.board.conf : 50;
  const sc = (P.cash >= 0 ? 25 : -20) + (conf - 50) * 0.8 + (P.fans - 50) * 0.5 + 55;
  spawnEvent(EVENTS.find(e => e.k === 'com_ass'), { ok: R() * 100 < clamp(sc, 5, 97) ? 1 : 0, cash: Math.round(P.cash), city: comTown(c) });
}
const comP = () => P_();
if (typeof EVENTS !== 'undefined') EVENTS.push(
  { k: 'com_conv', from: 'Comune', when: () => false, t: 'La convenzione del campo', def: 0,
    b: (c, d) => `La convenzione con il Comune di ${d.city} per lo stadio scade a giugno. Il Comune propone di rinnovarla per quattro anni a ${eur(d.nc)} l'anno (oggi ${eur(d.can)}).`,
    o: [['Firmo', (c, m) => { const C = COM(); C.conv.can = m.data.nc; C.conv.scad = S.season + 4; comRel(4); return { _r: `Convenzione rinnovata fino al ${S.season + 5}.` }; }],
        ['Tratto sul canone', (c, m) => { const C = COM(); if (R() * 100 < C.rel) { C.conv.can = Math.round(m.data.can / 100) * 100; C.conv.scad = S.season + 4; return { _r: 'L\'assessore allo sport cede: stesso canone di prima per altri quattro anni.' }; } C.conv.can = Math.round(m.data.nc * 1.05 / 100) * 100; C.conv.scad = S.season + 4; comRel(-5); return { _r: 'In Comune non gradiscono: firmi, ma a un canone ancora più alto.' }; }],
        ['Chiedo la gestione diretta dell\'impianto', (c, m) => { const C = COM(); C.conv.can = Math.round(m.data.nc * 0.35 / 100) * 100; C.conv.scad = S.season + 6; C.gest = 1; comRel(3); return { _r: 'Lo stadio lo gestite voi per sei anni: canone basso, ma manutenzione, luce e custode sono a carico vostro. In cambio il bar e gli affitti del campo sono vostri.' }; }],
        ['Rifiuto: troviamo un altro campo', (c, m) => { comRel(-15); comExile(40, 'Niente accordo sulla convenzione'); const C = COM(); C.conv.scad = S.season + 1; return { _r: 'Si gioca altrove per un anno. Poi se ne riparla.' }; }]] },
  { k: 'com_bando', from: 'Comune', when: () => false, t: 'Il bando per lo sport', def: 3,
    b: (c, d) => `Il Comune di ${d.city} apre il bando per i contributi alle società sportive: fino a ${eur(d.v)} per un progetto. Quale presenti?`,
    o: [['Il settore giovanile: istruttori e materiale', (c, m) => comBando(m.data.v, 'gio')], ['Il calcio integrato con i ragazzi con disabilità', (c, m) => comBando(m.data.v, 'inc')],
        ['La sezione femminile', (c, m) => comBando(m.data.v, 'fem')], ['Non partecipiamo', () => ({ _r: 'Quest\'anno niente.' })]] },
  { k: 'com_agib', from: 'Commissione di vigilanza', when: () => false, t: 'La tribuna non è a norma', def: 1,
    b: (c, d) => `La commissione di vigilanza sui locali di pubblico spettacolo ha trovato la tribuna dello stadio di ${d.city} non a norma (uscite di sicurezza, estintori, transenne). Finché non si sistema, capienza ridotta. I lavori costano ${eur(d.cost)}.`,
    o: [['Paghiamo noi e sistemiamo subito', (c, m) => { const P = comP(); if (P) { P.cash -= m.data.cost; P.led.sd = (P.led.sd || 0) - m.data.cost; } const C = COM(); C.trib = mkNow() + 2; comRel(3); return { _r: 'Due settimane e la tribuna riapre. In Comune apprezzano.' }; }],
        ['L\'impianto è del Comune: tocca a loro', (c, m) => { const C = COM(), wk = C.rel >= 55 ? rint(3, 6) : rint(8, 16); C.trib = mkNow() + wk; comRel(-2); return { _r: `Il Comune ci mette ${wk} settimane. Intanto si gioca con la tribuna chiusa.` }; }]] },
  { k: 'com_scuole', from: 'Comune', when: () => false, t: 'Il campo per le scuole', def: 0,
    b: (c, d) => `L'assessore all'istruzione chiede di usare il campo la mattina per l'educazione fisica delle scuole del paese, gratis.`,
    o: [['Certo, il campo è di tutti', () => { comRel(8); return { _r: 'I bambini delle elementari sul nostro campo. Il manto ne soffre un po\', il paese apprezza molto.' }; }],
        ['No: il manto si rovina', () => { comRel(-7); return { _r: 'In Comune non la prendono bene.' }; }]] },
  { k: 'com_lavori', from: 'Comune', when: () => false, t: 'I lavori al campo', def: 1,
    b: (c, d) => `Il Comune ha ottenuto i fondi per rifare il manto e gli spogliatoi dello stadio. I lavori partono a giorni: sei-otto settimane senza campo.`,
    o: [['Chiediamo di spostarli in estate', () => { if (R() * 100 < COM().rel + 10) { comRel(-1); return { _r: 'Il sindaco accetta: i lavori si faranno a fine stagione.' }; } comExile(rint(6, 8), 'Il Comune rifà il manto e gli spogliatoi'); comRel(-3); return { _r: 'Niente da fare: i fondi scadono. Si gioca fuori casa per un po\'.' }; }],
        ['Va bene: un campo nuovo vale il sacrificio', () => { comExile(rint(6, 8), 'Il Comune rifà il manto e gli spogliatoi'); comRel(5); return { _r: 'Si va in esilio, ma si torna in un impianto rinnovato.' }; }]] },
  { k: 'com_patrono', from: 'Comune', when: () => false, t: 'La festa del patrono', def: 0,
    b: (c, d) => `Il sindaco invita la squadra alla festa del patrono: sfilata in piazza, torneo dei bambini, la benedizione delle maglie. Serve un contributo di ${eur(Math.round(d.cost / 3))} per il palco.`,
    o: [['Ci siamo, e paghiamo il palco', (c, m) => { const P = comP(); if (P) { P.cash -= Math.round(m.data.cost / 3); P.led.ev = (P.led.ev || 0) - Math.round(m.data.cost / 3); P.fans = clamp(P.fans + 4, 0, 100); } comRel(5); return { _r: 'Piazza piena, bambini con le maglie della squadra. Il paese è con voi.' }; }],
        ['Andiamo, ma il palco no', () => { comRel(1); return { _r: 'Presenza fatta. Il sindaco ringrazia, un po\' freddo.' }; }]] },
  { k: 'com_luci', from: 'Comune', when: () => false, t: 'L\'illuminazione dello stadio', def: 1,
    b: (c, d) => `Le torri faro dello stadio sono vecchie: il Comune propone di rifarle a LED dividendo la spesa. La vostra parte è ${eur(d.cost)}.`,
    o: [['Facciamolo', (c, m) => { const P = comP(); if (P) { P.cash -= m.data.cost; P.led.sd = (P.led.sd || 0) - m.data.cost; P.fans = clamp(P.fans + 2, 0, 100); } comRel(6); return { _r: 'Luci nuove: si possono giocare le partite in notturna e si risparmia sulla bolletta.' }; }],
        ['Non ci sono i soldi', () => { comRel(-2); return { _r: 'Se ne riparlerà.' }; }]] },
  { k: 'com_elez', from: 'Rassegna stampa', when: () => false, t: (c, d) => 'Le elezioni comunali a ' + d.city, def: 2,
    b: (c, d) => `A ${d.city} si vota per il sindaco. ${d.a.n} (${d.a.l}) ${d.a.p}. ${d.b.n} (${d.b.l}) ${d.b.p}. I giornali ti chiedono da che parte sta il presidente della squadra.`,
    o: [[(c, d) => 'Appoggio ' + d.a.n, (c, m) => ({ _r: comVoto(COM().cand && COM().cand[0]) || 'Hai fatto la tua scelta.' })], [(c, d) => 'Appoggio ' + d.b.n, (c, m) => ({ _r: comVoto(COM().cand && COM().cand[1]) || 'Hai fatto la tua scelta.' })],
        ['La società resta fuori dalla politica', () => ({ _r: comVoto(null) || 'Nessuna dichiarazione.' })]] },
  { k: 'com_ass', from: 'Assemblea dei soci', when: () => false, t: 'L\'assemblea dei soci', def: 0,
    b: (c, d) => `I soci si riuniscono per il bilancio della stagione (cassa ${eur(d.cash)}). ${d.ok ? 'L\'aria è buona: si va verso l\'approvazione.' : 'In sala c\'è tensione: qualcuno chiede conto dei risultati e dei soldi.'} Prima del voto puoi proporre qualcosa.`,
    o: [['Presento il bilancio e basta', (c, m) => comAss(m.data, 0)], ['Propongo di aumentare la quota associativa', (c, m) => comAss(m.data, 1)], ['Prometto un rinforzo e una festa per i soci', (c, m) => comAss(m.data, 2)]] }
);
function comBando(v, k) {
  const C = COM(), P = comP(), c = club(C.cid); if (k === 'fem' && typeof femOf === 'function' && !femOf(c)) return { _r: 'Senza una sezione femminile il progetto non è ammissibile.' };
  const ch = 0.3 + C.rel / 200 + (C.sin.k === 'amico' ? 0.15 : C.sin.k === 'ostile' ? -0.15 : 0) + (k === 'inc' ? 0.1 : 0);
  if (R() > ch) { comRel(-1); return { _r: 'Il bando va ad altre società. Sarà per il prossimo anno.' }; }
  if (P) { P.cash += v; P.led.ct = (P.led.ct || 0) + v; }
  if (k === 'gio') c.youth = clamp(c.youth + 1.5, 5, 95);
  if (k === 'inc') { S.exec.rep = clamp((S.exec.rep || 0) + 1.5, 0, 100); if (P) P.fans = clamp(P.fans + 3, 0, 100); if (typeof socAdd === 'function') socAdd('stampa', 'Rassegna stampa', `Calcio integrato: ${c.name} apre le porte ai ragazzi con disabilità, con il contributo del Comune.`); }
  if (k === 'fem' && femOf(c)) femOf(c).str = clamp((femOf(c).str || 40) + 1.5, 10, 95);
  comRel(2);
  return { _r: `Progetto approvato: ${eur(v)} dal Comune.` };
}
function comAss(d, k) {
  const C = COM(), P = comP(), c = club(C.cid); let ok = d.ok;
  if (k === 1) { if (R() < 0.6) { C.quota = Math.min(3, (C.quota || 0) + 1); ok = ok && R() < 0.8; } else ok = 0; }
  if (k === 2) { ok = ok || R() < 0.5; if (P) { P.mb = (P.mb || 0) + 20000; P.cash -= 5000; P.led.ev = (P.led.ev || 0) - 5000; } }
  if (ok) { C.ko = 0; if (S.exec.board) S.exec.board.conf = clamp(S.exec.board.conf + 5, 0, 100); return { _r: `Bilancio approvato${k === 1 ? (C.quota ? ', e la quota sale: più entrate dai soci la prossima stagione' : '') : ''}${k === 2 ? '. Hai promesso un rinforzo: il DS ha un po\' di budget in più' : ''}. Applausi in sala.` }; }
  C.ko = (C.ko || 0) + 1; if (P) P.fans = clamp(P.fans - 6, 0, 100); if (S.exec.board) S.exec.board.conf = clamp(S.exec.board.conf - 10, 0, 100);
  if (C.ko >= 2) { if (typeof socAdd === 'function') socAdd('curva', 'Curva ' + c.name, 'Due bilanci bocciati di fila. Presidente, è ora di farsi da parte.'); return { _r: 'Bilancio bocciato per la seconda volta di fila: i soci chiedono le tue dimissioni. Se non cambia qualcosa, la piazza non ti seguirà più.' }; }
  return { _r: 'Bilancio bocciato. Si dovrà rifare l\'assemblea, ma soprattutto ricucire con i soci.' };
}
{ const _vw = vitaWeek; vitaWeek = function () { const r = _vw.apply(this, arguments); try { comWeek(); } catch (e) { console.error(e); } return r; }; }

/* ---------- interfaccia ---------- */
function comHTML(full) {
  const C = COM(); if (!C) return ''; const c = club(C.cid), [rl, rc] = comRelLab(C.rel);
  return `<div class="card"><h3>Il Comune di ${esc(comTown(c))}</h3><div class="kv"><span>Sindaco</span><span>${esc(C.sin.n)} <span class="mute">(${C.sin.k === 'amico' ? 'vicino allo sport' : C.sin.k === 'ostile' ? 'freddo con la società' : 'né amico né nemico'})</span></span>
    <span>Rapporto</span><span class="${rc}">${rl}</span><span>Stadio</span><span>comunale, ${C.gest ? 'in gestione diretta alla società' : 'in convenzione'} · canone ${eur(C.conv.can)} l'anno · scade nel ${C.conv.scad + 1}</span>
    ${comExiled() ? `<span>Campo</span><span class="bad-t">si gioca a ${esc(C.ex.where)} ancora per ${C.ex.end - mkNow()} settimane</span>` : ''}${C.trib && C.trib > mkNow() ? `<span>Tribuna</span><span class="warn-t">chiusa ancora per ${C.trib - mkNow()} settimane</span>` : ''}
    <span>Prossime elezioni</span><span>${C.el === S.season ? 'quest\'anno' : seasonLabel(C.el)}</span>${full && C.quota ? `<span>Quota soci</span><span>aumentata ${C.quota} ${C.quota > 1 ? 'volte' : 'volta'}</span>` : ''}</div>
    ${full ? '<p class="mute" style="font-size:.8rem">Tra i dilettanti lo stadio è del Comune: un buon rapporto aiuta con la convenzione, i bandi, i lavori e i permessi. Il bando per lo sport arriva in autunno, l\'assemblea dei soci a fine stagione.</p>' : ''}</div>`;
}
if (typeof XVIEWS !== 'undefined' && XVIEWS.stadio) { const _st = XVIEWS.stadio; XVIEWS.stadio = () => { const h = _st(); const x = comHTML(true); return x ? h.replace(/<\/div>\s*$/, '') + x + '</div>' : h; }; }
if (typeof clubCard === 'function') { const _cc = clubCard; clubCard = function (id) { const h = _cc.apply(this, arguments); try { if (S.com && S.com.cid === id) return h + comHTML(false); } catch (e) { } return h; }; }
