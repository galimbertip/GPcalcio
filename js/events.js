/* GPverse · Novanta — imprevisti, scelte, compagni e disciplina della carriera da calciatore.
   In Posta arrivano situazioni da gestire: si sceglie una risposta e le conseguenze toccano fiducia del mister,
   rapporto con lo spogliatoio, morale, reputazione, condizione, soldi e attributi. Alcune scelte hanno un seguito
   nelle settimane successive. Se non rispondi entro una settimana vale la risposta di default.
   I compagni nominati sono quelli veri della tua rosa (Squadra → Rosa). */

function evAttr(k, d) { const p = S.player; if (p.attrs[k] != null) p.attrs[k] = clamp(p.attrs[k] + d, 1, 20); }
function evFx(fx) {
  const p = S.player, out = [];
  if (!fx) return out;
  const sign = v => (v > 0 ? '+' : '') + (Math.abs(v) < 1 ? v.toFixed(1) : Math.round(v));
  if (fx.fid) { p.fid = clamp(p.fid + fx.fid, 0, 100); out.push('fiducia del mister ' + sign(fx.fid)); }
  if (fx.sp) { spAdd(fx.sp); out.push('rapporto con i compagni ' + sign(fx.sp)); }
  if (fx.morale) { p.morale = clamp(p.morale + fx.morale, 0, 100); out.push('morale ' + sign(fx.morale)); }
  if (fx.rep) { p.rep = clamp(p.rep + fx.rep, 0, 100); out.push('reputazione ' + sign(fx.rep)); }
  if (fx.cond) { p.cond = clamp(p.cond + fx.cond, 30, 100); out.push('condizione ' + sign(fx.cond)); }
  if (fx.money) { p.money = Math.max(0, p.money + fx.money); out.push((fx.money > 0 ? 'incassi ' : 'spendi ') + eur(Math.abs(fx.money))); }
  if (fx.attr) for (const k in fx.attr) { evAttr(k, fx.attr[k]); const a = ATTRS.find(x => x[0] === k); out.push((a ? a[1] : k) + ' ' + sign(fx.attr[k])); }
  if (fx.pa) { p.pa = clamp(p.pa + fx.pa, 15, 100); }
  if (fx.squal) { p.squal = (p.squal || 0) + fx.squal; out.push(`squalificato per ${p.squal} ${p.squal > 1 ? 'partite' : 'partita'}`); }
  if (fx.bench) { p.benched = (p.benched || 0) + fx.bench; out.push('fuori la prossima partita per scelta del mister'); }
  if (fx.hot) { p.hot = fx.hot; out.push('nervi tesi in vista della partita'); }
  if (fx.offers) { genOffers(fx.offers); out.push('qualche club si informa su di te'); }
  if (fx.captain) { p.captain = true; out.push('sei il capitano'); }
  if (fx.inj) { p.injury = Math.max(p.injury || 0, fx.inj); p.injuryName = p.injuryName || 'affaticamento muscolare'; out.push('fermo ' + fx.inj + (fx.inj > 1 ? ' settimane' : ' settimana')); }
  if (fx.flag) (S.evFlags = S.evFlags || {})[fx.flag] = S.season;
  return out;
}

/* ---------- compagni di squadra (la rosa vera) ---------- */
function evRoster() { ensureRosters(); const p = S.player; return S.rosters && (p.status === 'youth' ? S.rosters.Y : S.rosters.S) || null; }
function evMate(f) { const r = evRoster(); if (!r) return null; const l = r.list.filter(x => !x.gone && (!f || f(x))); return l.length ? pick(l) : null; }
function mateById(id) { const r = evRoster(); return r ? r.list.find(x => x.id === id) : null; }
function mateName(x) { return x ? x.nome + ' ' + x.cognome : 'un compagno'; }
function evAddMate(o) {
  const r = evRoster(); if (!r) return null;
  if (r.db) {                                    // prima squadra: un giocatore vero dell'anagrafe
    const c = myClub(), x = dbNewPlayer(Object.assign({ ruolo: pick(['D', 'C', 'A']), ovr: c.str - 2 + gauss() * 2, age: o && o.eta ? o.eta : seniorAge(), cl: c.id }, o || {}, { eta: undefined }));
    x.mate = 1; dbNews(x, -1, c.id, 'firma'); dbTouch(); ensureRosters(); x.eta = plEta(x); x.nuovo = S.season; return x;
  }
  S.npcId = (S.npcId || 0) + 1;
  const x = Object.assign({ id: 'n' + S.npcId, nome: pick(NOMI), cognome: pick(COGNOMI), ruolo: pick(['D', 'C', 'A']),
    eta: S.player.status === 'youth' ? ageNow() + pick([0, 0, 1]) : rint(19, 31), ovr: Math.round((r.str || ovr()) * 10 - 20) / 10, nuovo: S.season }, o);
  if (!(o && o.nome) && myClub() && myClub().nat && FXN[myClub().nat]) fxName(x, FXN[myClub().nat]);
  r.list.push(x); return x;
}
const RUOLO = r => ROLES[r].name.toLowerCase();
function nearPro(maxTier) { const p = S.player; return ytc().filter(x => x.tier <= (maxTier == null ? 2 : maxTier)).sort((a, b) => cityDist(a, p) - cityDist(b, p)); }
function catNextSeason(x) { const s = S.season; if (S.week > END_WEEK) S.season = s + 1; const y = youthCat(x); S.season = s; return y; }
function aCity(c) { return (/^[AEIOUÈ]/i.test(c) ? 'ad ' : 'a ') + c; }
function clubTxt(x) { return `${x.name} (${lgName(x)}, ${x.city})`; }
const OUTW = { inj: 'sei infortunato', squal: 'sei squalificato', bench: 'il mister ti ha lasciato fuori', perm: 'sei in permesso' };

/* Elenco delle situazioni.
   when(c): se può capitare · prep(c): prepara i dati (compagno, club...), null = non ora
   t, b, etichette delle risposte: testo o funzione (c, d) · o: [risposta, effetti o funzione (c, m), esito]
   def: risposta se non decidi · once: quante volte in carriera (di base 3)
   fit: 1 = serve potersi allenare, 2 = serve poter giocare la prossima partita */
const EVENTS = [
  // ---------------- bambini ----------------
  { k: 'verifica', fit: 1, from: 'Mamma', when: c => c.age >= 7 && c.age <= 14 && c.inSeason && c.hasClub, t: 'Verifica domani',
    b: 'Domani c\'è la verifica di matematica e stasera hai allenamento. A casa sono preoccupati per i voti.', def: 1,
    o: [['Vado ad allenarmi lo stesso', { fid: 3, morale: -4 }, 'Al campo ci sei, ma a casa la musica è cambiata.'],
        ['Salto l\'allenamento e studio', { fid: -4, morale: 3 }, 'Verifica andata bene. Il mister però ha notato l\'assenza.'],
        ['Allenamento e poi studio fino a tardi', { fid: 2, cond: -10, attr: { det: 0.2 } }, 'Stanco morto, ma hai fatto tutto.']] },
  { k: 'festa', once: 2, from: 'Un compagno di scuola', when: c => c.age >= 6 && c.age <= 13 && c.inSeason && c.hasClub && c.matchSoon, t: 'Festa di compleanno sabato',
    prep: (c, d) => Object.assign(d || {}, { out: c.out || null }),   // V.0.160.0: chi non poteva giocare non viene punito dal mister
    b: c => 'Sei invitato alla festa di un amico proprio il giorno della partita.' + (c.out ? ' Tanto tu non puoi giocare: ' + OUTW[c.out] + '.' : ''), def: 0,
    o: [[c => c.out ? 'Vado a vedere i compagni' : 'Vado alla partita', c => c.out ? { sp: 3, morale: -1 } : { fid: 2, sp: 1, morale: -2 }, 'Gli amici di scuola capiranno.'],
        ['Vado alla festa', c => c.out ? { morale: 6, sp: -1 } : { fid: -5, sp: -2, morale: 6 }, 'Ti sei divertito un mondo.']] },
  { k: 'ruolo', once: 2, fit: 1, from: c => 'Mister ' + c.coach, when: c => c.age >= 8 && c.age <= 17 && c.hasClub && c.inSeason && !c.trial,
    prep: c => { const p = S.player, o = ['D', 'C', 'A'].filter(r => r !== p.ruolo && p.ruolo !== 'P'); if (!o.length) return null;
      o.sort((a, b) => ovrOf(p.attrs, b) - ovrOf(p.attrs, a)); return { role: R() < 0.7 ? o[0] : pick(o) }; },
    t: 'Proviamo un ruolo nuovo?',
    b: (c, d) => `Il mister vuole provarti per un mese da ${RUOLO(d.role)} invece che da ${RUOLO(S.player.ruolo)}. "Poi ne riparliamo e vediamo dove rendi di più."`, def: 0,
    o: [['Ci provo volentieri', (c, m) => { const p = S.player; p.trial = { role: m.data.role, from: p.ruolo, at: S.season * 52 + S.week, club: p.clubId };
          evLater(4, 'ruoloEsito', { role: m.data.role }); return { fid: 4 }; }, 'Per le prossime 4 settimane giochi e ti alleni nel nuovo ruolo.'],
        ['Preferisco restare nel mio ruolo', { fid: -3, morale: 1 }, 'Il mister annuisce, poco convinto.']] },
  { k: 'ruoloEsito', from: c => 'Mister ' + c.coach, when: () => false, t: 'Il nuovo ruolo: com\'è andata?',
    b: (c, d) => { const p = S.player, nw = Math.round(ovrOf(p.attrs, d.role)), old = Math.round(ovrOf(p.attrs, p.ruolo)), v = d.voto;
      return `Un mese da ${RUOLO(d.role)}: ` + (v ? `voto medio ${v.toFixed(1)} nelle partite giocate. ` : 'poche partite per giudicare. ') +
        `Il mister ti valuta ${nw} da ${RUOLO(d.role)} e ${old} da ${RUOLO(p.ruolo)}. ` + (d.rec ? `"Secondo me ti trovi meglio da ${RUOLO(d.role)}." ` : `"Secondo me il tuo ruolo resta quello di prima." `) + 'Tu dove ti trovi meglio?'; },
    prep: (c, d) => { const p = S.player, at = p.trial ? p.trial.at : 0, rs = S.myRes.filter(r => r.played && r.voto != null && (r.season || S.season) * 52 + r.week >= at);
      const voto = rs.length ? rs.reduce((a, r) => a + r.voto, 0) / rs.length : 0;
      return Object.assign({}, d, { voto, rec: ovrOf(p.attrs, d.role) + (voto ? (voto - 6.2) * 6 : 0) >= ovrOf(p.attrs, p.ruolo) - 1 }); }, def: 1,
    o: [[(c, d) => 'Resto ' + RUOLO(d.role), (c, m) => { const p = S.player, d = m.data; p.ruolo = d.role; p.trial = null; return { fid: d.rec ? 4 : -1, morale: 3, _r: 'Da oggi sei un ' + RUOLO(d.role) + '.' + (d.rec ? ' Il mister è d\'accordo.' : ' Il mister ha qualche dubbio, ma ti accontenta.') }; }, ''],
        [(c, d) => 'Torno ' + RUOLO(S.player.ruolo), (c, m) => { S.player.trial = null; return { fid: m.data.rec ? -3 : 2, _r: 'Torni nel tuo ruolo di sempre.' + (m.data.rec ? ' Il mister ci è rimasto un po\' male.' : '') }; }, '']] },
  { k: 'lato', once: 2, fit: 1, from: c => 'Mister ' + c.coach, when: c => c.age >= 13 && c.hasClub && c.inSeason && !c.trial && !S.player.latoTrial && c.role !== 'P',
    prep: c => { const p = S.player, cur = p.lato || 'c', opts = ['s', 'c', 'd'].filter(x => x !== cur);
      const piede = p.piede === 'sinistro' ? 's' : p.piede === 'destro' ? 'd' : null;
      const to = piede && piede !== cur && R() < 0.6 ? piede : pick(opts);
      const why = to === piede ? 'Col tuo piede ' + p.piede + ' su quella fascia puoi crossare e chiudere meglio.' : to === 'c' ? 'In mezzo mi serve qualcuno che legga il gioco come te.' : 'Su quella fascia siamo corti e tu hai gamba.';
      return { lato: to, from: cur, why }; },
    t: 'Ti provo dall\'altra parte?',
    b: (c, d) => `Il mister vuole provarti per un mese da ${LATI[S.player.ruolo][d.lato].toLowerCase()} invece che da ${LATI[S.player.ruolo][d.from].toLowerCase()}. "${d.why} Poi vediamo dove rendi di più."`, def: 0,
    o: [['Ci provo', (c, m) => { const p = S.player; p.latoTrial = { lato: m.data.lato, from: m.data.from, at: S.season * 52 + S.week, club: p.clubId };
          evLater(4, 'latoEsito', { lato: m.data.lato, from: m.data.from }); return { fid: 3 }; }, 'Per le prossime 4 settimane il mister ti schiera nella nuova posizione.'],
        ['Preferisco restare dove gioco', { fid: -2, morale: 1 }, 'Il mister annuisce: per ora resti dove sei.']] },
  { k: 'latoEsito', from: c => 'Mister ' + c.coach, when: () => false, t: 'Il nuovo lato: com\'è andata?',
    prep: (c, d) => { const p = S.player, at = p.latoTrial ? p.latoTrial.at : 0;
      const vs = r => r.played && r.voto != null && r.senior === (p.status === 'senior');
      const nw = S.myRes.filter(r => vs(r) && r.season * 52 + r.week >= at), old = S.myRes.filter(r => vs(r) && r.season * 52 + r.week < at).slice(-6);
      const avg = l => l.length ? l.reduce((a, r) => a + r.voto, 0) / l.length : 0;
      const a = avg(nw), b = avg(old);
      return Object.assign({}, d, { a, b, n: nw.length, rec: nw.length >= 2 && (b ? a >= b + 0.1 : a >= 6.3) }); },
    b: (c, d) => { const L = LATI[S.player.ruolo];
      return `Un mese da ${L[d.lato].toLowerCase()}: ` + (d.n ? `voto medio ${d.a.toFixed(1)} in ${d.n} partite` + (d.b ? ` (prima, da ${L[d.from].toLowerCase()}, ${d.b.toFixed(1)}). ` : '. ') : 'poche partite per giudicare. ') +
        (d.rec ? `"Secondo me lì rendi di più."` : `"Secondo me sei più utile dove giocavi prima."`) + ' Tu dove ti trovi meglio?'; }, def: 1,
    o: [[(c, d) => 'Resto ' + LATI[S.player.ruolo][d.lato].toLowerCase(), (c, m) => { const p = S.player; p.lato = m.data.lato; p.latoTrial = null; return { fid: m.data.rec ? 3 : -1, morale: 2, _r: 'Da oggi la tua posizione è ' + LATI[p.ruolo][m.data.lato].toLowerCase() + '.' }; }, ''],
        [(c, d) => 'Torno ' + LATI[S.player.ruolo][d.from].toLowerCase(), (c, m) => { S.player.latoTrial = null; return { fid: m.data.rec ? -2 : 2, _r: 'Torni nella tua posizione di sempre.' }; }, '']] },
  { k: 'papa', fit: 2, once: 2, from: 'GPverse', when: c => c.age >= 7 && c.age <= 15 && c.inSeason && c.playedLast && !c.flags.papaOk, t: 'Tuo padre urla dalla tribuna',
    b: 'Durante la partita tuo padre ha urlato contro l\'arbitro e il mister. Ti sei vergognato.', def: 1,
    o: [['Ne parlo con lui a casa', { morale: 4, flag: 'papaOk' }, 'Ha capito: d\'ora in poi starà più tranquillo.'],
        ['Lascio perdere', { morale: -3, fid: -2, sp: -1 }, 'Il mister ha chiesto alla società di parlare con i genitori.']] },
  { k: 'camp', fit: 1, from: (c, d) => 'Settore giovanile — ' + d.name, when: c => c.age >= 7 && c.age <= 17 && c.summer,
    prep: () => { const l = nearPro(1).slice(0, 4); const x = l.length ? pick(l) : null; return x ? { id: x.id, name: x.name } : null; },
    t: (c, d) => 'Camp estivo ' + d.name,
    b: (c, d) => { const x = club(d.id); return `Il settore giovanile del ${clubTxt(x)} organizza un camp di una settimana ${aCity(x.city)}, con i suoi allenatori. Costa 250 €. Gli osservatori del club passano spesso a vedere.`; }, def: 1,
    o: [['Mi iscrivo', (c, m) => { const x = club(m.data.id), af = ageFloat();
          if (S.player.status === 'youth' && ovr() > youthStrAt(x, af) - 2 && R() < 0.3) evLater(1, 'campOfferta', { id: x.id });
          return { money: -250, attr: { tec: 0.3, pas: 0.2 }, rep: 1, _r: 'Una settimana intensa con i tecnici del ' + x.name + ': hai imparato parecchio.' }; }, ''],
        ['Resto in vacanza', { morale: 3, cond: 6 }, 'Riposo e mare.']] },
  { k: 'finestra', once: 1, from: 'Il vicino di casa', when: c => c.age >= 6 && c.age <= 12, t: 'Pallonata nella finestra',
    b: 'Giocando in cortile hai preso in pieno la finestra dei vicini. Vetro rotto.', def: 1,
    o: [['Suono il campanello e chiedo scusa', { money: -60, morale: -1, attr: { det: 0.1 } }, 'Apprezzano che tu sia venuto: paghi il vetro con la paghetta.'],
        ['Scappo', () => R() < 0.6 ? { morale: -5, money: -60, _r: 'Ti hanno visto: vetro da pagare e punizione, niente parchetto per un po\'.' } : { morale: 1, _r: 'Nessuno ti ha visto... per questa volta.' }, '']] },
  { k: 'nonno', once: 1, fit: 2, from: 'Nonno', when: c => c.age >= 6 && c.age <= 14 && c.inSeason && c.hasClub && c.matchSoon, t: 'Il nonno viene a vederti',
    b: 'Domenica il nonno viene per la prima volta a vederti giocare. Ci tiene tantissimo.', def: 0,
    o: [['Gli dedico la partita', { morale: 6, fid: 1 }, 'Il nonno è il più rumoroso della tribuna.'],
        ['Mi metto ansia da solo', { morale: -2, attr: { det: 0.15 } }, 'Un po\' teso, ma lui è fiero lo stesso.']] },
  { k: 'gita', once: 2, from: 'Scuola', when: c => c.age >= 8 && c.age <= 14 && c.inSeason && c.hasClub && c.matchSoon, t: 'Gita scolastica',
    b: c => 'La gita di classe di due giorni cade proprio nel fine settimana della partita.' + (c.out ? ' Tu comunque non giocheresti: ' + OUTW[c.out] + '.' : ''), def: 0,
    o: [['Vado in gita', c => c.out ? { morale: 6 } : { morale: 6, fid: -3 }, 'Due giorni bellissimi con i compagni di classe.'],
        [c => c.out ? 'Resto per stare vicino alla squadra' : 'Resto per la partita', c => c.out ? { morale: -3, sp: 3 } : { morale: -3, fid: 3, sp: 1 }, 'La squadra lo apprezza, i compagni di classe un po\' meno.']] },
  { k: 'scarpini', once: 2, from: 'Mamma', when: c => c.age >= 6 && c.age <= 15 && c.hasClub && c.inSeason, t: 'Scarpini rotti',
    b: 'Gli scarpini si sono aperti in punta. Ne servirebbero di nuovi, ma costano.', def: 1,
    o: [['Li compriamo nuovi', { money: -70, morale: 4 }, 'Scarpini nuovi, morale alle stelle.'],
        ['Tiro avanti con questi', () => R() < 0.2 ? { cond: -8, morale: -3, _r: 'Una vescica tremenda: hai giocato malissimo.' } : { morale: -1 }, 'Si va avanti con un po\' di nastro adesivo.']] },
  // V.0.25.3: imprevisti della vita di tutti i giorni
  { k: 'piedi', once: 2, from: 'Mamma', when: c => c.age >= 9 && c.age <= 15 && c.hasClub, t: 'Ti crescono i piedi',
    b: 'Gli scarpini di settembre ti stanno già stretti: in un anno hai preso un numero e mezzo. Le dita fanno male dopo ogni allenamento.', def: 1,
    o: [['Scarpini nuovi, del numero giusto', { money: -80, morale: 3 }, 'Finalmente comodi: senti di nuovo il pallone.'],
        ['Stringo i denti fino a fine stagione', () => R() < 0.3 ? { cond: -6, inj: 1, _r: 'Un\'unghia nera e una settimana di stop.' } : { cond: -3, morale: -2 }, 'Male ai piedi, ma si tira avanti.'],
        ['Quelli usati di mio cugino', { money: -10, morale: -1, sp: 1 }, 'Un po\' rovinati, ma della misura giusta.']] },
  { k: 'auto', once: 2, fit: 1, from: 'Papà', when: c => c.age >= 6 && c.age <= 17 && c.hasClub && c.inSeason, t: 'La macchina di papà si è rotta',
    b: 'La macchina è dal meccanico per tutta la settimana e papà non può accompagnarti agli allenamenti.', def: 2,
    o: [['Chiedo un passaggio a un compagno', { sp: 3, fid: 0.5 }, 'Il papà di un compagno passa a prenderti ogni volta: in macchina si ride un sacco.'],
        [c => c.age >= 11 ? 'Vado in bici o con l\'autobus' : 'Chiedo al nonno se mi accompagna', c => c.age >= 11 ? { cond: -4, fid: 2, attr: { det: 0.15 }, _r: 'Ci metti il doppio, ma non salti niente.' } : R() < 0.7 ? { morale: 3, _r: pick(['Il nonno dice di sì, ma in cambio sabato lo aiuti nell\'orto.', 'Il nonno ti accompagna volentieri: in macchina ti racconta di quando giocava lui.', 'Il nonno ci sta, a patto che lo aiuti a lavare la macchina.']) } : { fid: -2, _r: 'Il nonno quella settimana ha le visite dal medico: un allenamento lo salti.' }, ''],
        ['Salto gli allenamenti della settimana', { fid: -4, cond: 4 }, 'Una settimana a casa: il mister ha chiesto dov\'eri.']] },
  { k: 'tardi', once: 1, from: 'Pediatra', when: c => c.age >= 11 && c.age <= 14, t: 'Crescerai più tardi',
    b: 'Alla visita il pediatra ti dice che sei tra quelli che crescono più tardi: per un paio d\'anni i compagni saranno più alti e più forti di te.', def: 0,
    o: [['Allora punto su tecnica e testa', { morale: -1, attr: { tec: 0.25, dec: 0.2 }, pa: 1 }, 'Tanti campioni sono cresciuti tardi: intanto impari a giocare d\'astuzia.'],
        ['Ci rimango male', { morale: -6 }, 'Vedere i compagni più grossi pesa, ma passerà.']] },
  { k: 'scatto', once: 1, from: 'Preparatore', when: c => c.age >= 12 && c.age <= 15 && c.hasClub, t: 'Lo scatto di crescita',
    b: 'In pochi mesi sei cresciuto di parecchi centimetri: ginocchia che fanno male e un po\' di goffaggine con il pallone.', def: 0,
    o: [['Lavoro su coordinazione e stretching', { cond: -3, attr: { vel: 0.25, for: 0.2 } }, 'Il corpo nuovo comincia a rispondere.'],
        ['Faccio come sempre', () => R() < 0.35 ? { inj: 2, _r: 'Dolore al ginocchio da crescita: due settimane ferme.', attr: { for: 0.2 } } : { attr: { for: 0.2, tec: -0.1 } }, 'Più forte, ma il pallone ogni tanto scappa.']] },
  { k: 'influenza', once: 2, from: 'Mamma', when: c => c.age >= 6 && c.age <= 17 && c.hasClub && c.inSeason && c.matchSoon && !c.injury, t: 'L\'influenza a casa',
    b: 'Mezza famiglia è a letto con l\'influenza e ti senti la febbre addosso.', def: 0,
    o: [['Resto a letto qualche giorno', { cond: -6, fid: -1 }, 'Tre giorni sotto le coperte: torni prima del previsto.'],
        ['Mi alleno lo stesso', () => R() < 0.5 ? { cond: -12, inj: 1, _r: 'Febbre alta: una settimana a casa.' } : { fid: 2, cond: -8 }, 'Il mister apprezza, il fisico un po\' meno.']] },
  { k: 'patente', once: 1, from: 'Scuola guida', when: c => c.age >= 18 && c.age <= 20, t: 'L\'esame della patente',
    b: 'L\'esame di guida è fissato per giovedì, proprio prima dell\'allenamento di rifinitura.', def: 0,
    o: [['Faccio l\'esame', () => R() < 0.75 ? { money: -400, morale: 6, _r: 'Promosso: da oggi agli allenamenti ci vai da solo.' } : { money: -400, morale: -4, _r: 'Bocciato al parcheggio: si riprova tra un mese.' }, ''],
        ['Lo rimando', { fid: 1, morale: -1 }, 'Prima il calcio. La patente può aspettare.']] },
  { k: 'diluvio', once: 2, fit: 1, from: c => 'Mister ' + c.coach, when: c => c.age >= 7 && c.hasClub && c.inSeason, t: 'Allenamento sotto il diluvio',
    b: 'Piove a dirotto, ma il mister conferma l\'allenamento. Metà squadra ha già detto che non viene.', def: 0,
    o: [['Ci vado', { fid: 4, sp: 1, cond: -4, attr: { det: 0.2 } }, 'Eravate in sei, fango ovunque. Il mister non lo dimentica.'],
        ['Resto a casa', { fid: -2 }, 'Come metà squadra.']] },
  { k: 'stadio', once: 2, from: 'Papà', when: c => c.age >= 6 && c.age <= 16 && c.inSeason,
    prep: () => { const h = nearPro(0)[0]; if (!h) return null; const a = pick(nearPro(0).filter(x => x.id !== h.id && x.tier === h.tier)); if (!a) return null; return { h: h.name, a: a.name, city: h.city }; },
    t: (c, d) => 'Allo stadio: ' + d.h + ' – ' + d.a,
    b: (c, d) => `Papà ha preso i biglietti per ${d.h} – ${d.a}, Serie A, ${aCity(d.city)}. Si parte domenica presto.`, def: 0,
    o: [['Che bello, andiamo!', { morale: 7, attr: { dec: 0.1 } }, 'Hai guardato come si muovono i campioni senza palla.'],
        ['Preferisco giocare al parchetto', { morale: 2, attr: { tec: 0.1 } }, 'Tutto il pomeriggio a palleggiare.']] },
  { k: 'porta', once: 2, fit: 2, from: c => 'Mister ' + c.coach, when: c => c.age >= 6 && c.age <= 12 && c.hasClub && c.inSeason && c.matchSoon && c.role !== 'P',
    prep: () => { const g = evMate(x => x.ruolo === 'P'); return { name: g ? mateName(g) : 'Il portiere' }; },
    t: 'Manca il portiere', b: (c, d) => `${d.name} è malato e il mister chiede chi va in porta sabato.`, def: 1,
    o: [['Ci vado io', { fid: 5, sp: 2, morale: -1, attr: { rif: 0.3, pre: 0.2 } }, 'Qualche parata e tanto coraggio: il mister ti ringrazia.'],
        ['Faccio finta di niente', { fid: -1 }, 'Ci va un altro, a malincuore.']] },
  { k: 'nuovo', from: 'Spogliatoio', when: c => c.age >= 8 && c.hasClub && (c.inSeason || c.summer),
    prep: c => { const x = evAddMate({}); return x ? { id: x.id, name: mateName(x), ruolo: x.ruolo } : null; },
    t: (c, d) => 'Il nuovo arrivato: ' + d.name,
    b: (c, d) => `In squadra è arrivato ${d.name} (${RUOLO(d.ruolo)}). ` + (c.age <= 16 ? 'Alcuni compagni lo prendono in giro e lui resta sempre in disparte.' : 'Non conosce nessuno e a fine allenamento va via da solo.'), def: 1,
    o: [[c => c.age <= 16 ? 'Lo difendo e lo faccio giocare con noi' : 'Lo invito a pranzo con il gruppo', (c, m) => { const x = mateById(m.data.id); if (x) x.amico = true; return { morale: 3, sp: 3, fid: 2 }; }, 'Hai trovato un amico. E il mister ha notato tutto.'],
        ['Non mi immischio', { morale: -1, sp: -1 }, 'Il ragazzo è rimasto in disparte.']] },
  { k: 'amico', once: 2, from: (c, d) => d.name, when: c => c.age >= 9 && c.age <= 17 && c.hasClub && c.youth && c.summer,
    prep: c => { const p = S.player, me = myClub(), a = evMate(x => x.amico) || evMate(); if (!a) return null;
      const af = ageFloat(), cur = youthStrAt(me, af);
      const x = shuffle(orSocY().filter(z => z.id !== me.id && orCtx(orLand(), () => cityDist(z, p)) < (c.age >= 14 ? 20 : 9) && youthStrAt(z, af) > cur - 2 && youthStrAt(z, af) < cur + 8))[0];
      return x ? { id: a.id, name: mateName(a), club: x.id, cname: x.name } : null; },
    t: (c, d) => d.name + ' cambia squadra',
    b: (c, d) => { const x = club(d.club), y = catNextSeason(x), me = myClub(), cmp = youthStrAt(x, ageFloat()) - youthStrAt(me, ageFloat());
      return `«Il prossimo anno gioco nel ${x.name}, ${aCity(x.city)}. Vieni con me?» È il compagno con cui vai più d'accordo. Lì ti aspetta: ` +
        `${y ? y.name + ' (' + y.u + ')' : 'settore giovanile'}, società con la prima squadra in ${lgName(x)}. ` +
        (cmp > 3 ? 'È un settore giovanile più forte del vostro. ' : cmp < -3 ? 'È un settore giovanile meno forte del vostro, ma lì giocherebbe sempre. ' : 'Più o meno del vostro livello. ').trim(); }, def: 1,
    o: [['Chiedo se c\'è posto anche per me', (c, m) => { amicoLeaves(m.data); evLater(rint(1, 2), 'amicoEsito', m.data); if (R() < 0.6) evLater(1, 'societa', m.data); return { morale: 1 }; }, 'Il tuo amico parlerà con i suoi nuovi dirigenti.'],
        ['Resto nella mia squadra', (c, m) => { amicoLeaves(m.data); return { morale: -3, fid: 2, sp: 1 }; }, 'Vi vedrete da avversari.'],
        ['Provo a convincerlo a restare', (c, m) => R() < 0.35 ? { sp: 4, morale: 4, _r: m.data.name + ' ci ha ripensato: resta con voi!' } : (amicoLeaves(m.data), { morale: -3, _r: m.data.name + ' ha deciso: va al ' + m.data.cname + '.' }), '']] },
  { k: 'societa', from: c => 'Settore giovanile — ' + c.clubName, when: () => false, t: 'La società ha saputo...',
    b: (c, d) => `Il responsabile del settore giovanile ti ha chiamato: "Ci hanno detto che hai chiesto informazioni al ${d.cname}. Vuoi andare via?"`, def: 0,
    o: [['No, voglio restare qui', { fid: 2, sp: 1, morale: 1 }, '"Bene, contiamo su di te."'],
        ['Dipende da quanto gioco', { fid: -2 }, '"Il posto si conquista in allenamento, come per tutti."'],
        ['Sì, voglio cambiare', { fid: -6, sp: -2 }, '"Se arriva una richiesta la valuteremo. Ma fino ad allora sei un nostro giocatore."']] },
  { k: 'scherzo', once: 2, from: 'Spogliatoio', when: c => c.age >= 10 && c.hasClub && c.inSeason,
    prep: () => { const a = evMate(), b = evMate(x => !a || x.id !== a.id); return a && b ? { a: mateName(a), b: mateName(b) } : null; },
    t: 'Lo scherzo nello spogliatoio', b: (c, d) => `${d.a} vuole nascondere i vestiti di ${d.b} mentre è sotto la doccia e ti chiede di fare da palo.`, def: 1,
    o: [['Ci sto', () => R() < 0.3 ? { sp: 2, fid: -4, _r: 'Il mister vi ha beccati: giro di campo extra per tutti e due.' } : { sp: 3, morale: 2 }, 'Risate per tutta la settimana.'],
        ['Lascio perdere', { sp: -1 }, '"Che noia che sei."']] },
  // V.0.25.1: nelle categorie dove non ci sono gli assistenti dell'AIA, la bandierina la tiene un dirigente… o chi non gioca
  { k: 'guardalinee', fit: 2, from: 'Il dirigente accompagnatore', when: c => c.senior && c.age >= 18 && c.tier >= 6 && c.inSeason && c.matchSoon && (c.out || c.benchRun >= 1), t: 'Manca il guardalinee di parte',
    b: 'Domenica il dirigente che fa da assistente di parte non c\'è. «Tanto non giochi dall\'inizio: la bandierina nel primo tempo la tieni tu?»', def: 0,
    o: [['Va bene, la tengo io', () => R() < 0.25 ? { sp: 3, fid: 2, morale: -1, _r: 'Un fuorigioco dubbio sventolato contro di voi: in panchina qualcuno ti guarda storto, ma il mister ringrazia.' } : { sp: 3, fid: 2 }, 'Primo tempo con la bandierina in mano: la squadra apprezza.'],
        ['Meglio di no, mi scaldo per entrare', { fid: -1 }, 'Trovano un altro: il magazziniere.']] },
  // ---------------- ragazzi ----------------
  { k: 'rappr', fit: 1, from: 'Federazione — Rappresentativa', when: c => c.age >= 14 && c.age <= 18 && c.inSeason && c.form >= 6.7 && !!rapReg(),
    prep: (c, d) => { const r = rapReg(); return r ? Object.assign(d, { reg: r, cat: rapCat(), nat: rapNata() }) : null; }, t: (c, d) => 'Convocazione: Rappresentativa ' + rapDi(d.reg),
    b: (c, d) => `Le tue prestazioni sono state notate: sei convocato al raduno della Rappresentativa ${rapDi(d.reg)} ${d.cat}, la selezione dei migliori ragazzi dei dilettanti della regione.` + (d.nat && d.nat !== d.reg ? `\n\nTu sei cresciuto in un'altra regione (${d.nat}), ma conta dove sei tesserato: con la tua società (${c.clubName}) giochi per ${rapArt(d.reg)}.` : ''), def: 0,
    o: [['Vado al raduno', (c, m) => { evLater(1, 'rapprRaduno', { reg: m.data.reg }); return { rep: 4, attr: { det: 0.2, dec: 0.2 }, cond: -8, morale: 6 }; }, 'Esperienza importante: ti hanno visto in tanti. La settimana prossima i tecnici decidono chi gioca.'],
        ['Rinuncio, preferisco riposare', { rep: -1, cond: 6 }, 'Occasione persa.']] },
  { k: 'serata', fit: 2, from: 'Gli amici', when: c => c.age >= 15 && c.inSeason && c.hasClub && c.matchSoon, t: 'Sabato sera in centro',
    b: c => c.age < 18 ? 'La compagnia si trova in centro la sera prima della partita. «Dai, vieni! Una pizza e due chiacchiere.» A casa il coprifuoco è alle undici.' : 'Gli amici ti propongono di uscire la sera prima della partita. "Dai, rientri presto!"', def: 1,
    o: [['Esco', c => c.age < 18 ? (R() < 0.35 ? { morale: 3, cond: -8, fid: -3, _r: 'Rientri a mezzanotte e mezza: papà ti aspetta in cucina, e la domenica la mamma lo racconta al mister.' } : { morale: 6, cond: -5, _r: 'Una bella serata, e alle undici sei a casa. Quasi.' }) : R() < 0.4 ? { morale: 5, cond: -15, fid: -8, _r: 'Qualcuno ti ha visto rientrare all\'alba e l\'ha riferito al mister.' } : { morale: 6, cond: -10 }, 'Serata divertente, gambe pesanti.'],
        ['Resto a casa', { morale: -2, attr: { det: 0.15 } }, 'Domani sarai al cento per cento.']] },
  { k: 'procuratore', once: 1, from: 'Un procuratore', when: c => c.age >= 15 && c.age <= 30 && !c.agent && c.rep >= 8, t: 'Un procuratore vuole seguirti',
    b: c => c.age < tsMaj() ? 'Un agente ti ha visto giocare e ha parlato con i tuoi: vorrebbe seguirti. Sei minorenne, quindi il mandato lo firmano anche loro. Trattiene il 10% dei futuri ingaggi.' : 'Un agente ti ha visto giocare e vorrebbe rappresentarti. Trattiene il 10% dei futuri ingaggi.', def: 1,
    o: [[c => c.age < tsMaj() ? 'Ne parliamo a casa e firmiamo' : 'Firmo con lui', () => { S.player.agent = true; return { rep: 2, offers: 0.6 }; }, 'Ha già fatto qualche telefonata.'],
        ['Per ora faccio da solo', { morale: 1 }, 'Ti ha lasciato il suo biglietto da visita.']] },
  { k: 'lite', fit: 1, from: 'Spogliatoio', when: c => c.age >= 11 && c.hasClub && c.inSeason,
    prep: () => { const x = evMate(z => !z.amico); return x ? { name: mateName(x), id: x.id } : null; },
    t: (c, d) => 'Lite con ' + d.name, b: (c, d) => `In allenamento ${d.name} ti ha steso con un\'entrata dura e poi ti ha insultato.`, def: 2,
    o: [['Chiarisco a fine allenamento', { morale: 2, fid: 2, sp: 2 }, 'Vi siete stretti la mano.'],
        ['Rispondo per le rime', () => R() < 0.5 ? { fid: -6, sp: -3, bench: 1, morale: -2, _r: 'È volata qualche spinta: il mister ti lascia fuori la prossima partita.' } : { fid: -3, sp: -1, morale: 1 }, 'Il mister vi ha separati.'],
        ['Faccio finta di niente', { morale: -2 }, 'Brucia, ma vai avanti.']] },
  { k: 'virale', from: 'Social', when: c => c.age >= 13 && c.lastGoal, t: 'Il tuo gol è virale',
    b: 'Un video del tuo ultimo gol sta girando parecchio sui social.', def: 1,
    o: [['Lo ripubblico con una dedica', { rep: 2, morale: 4, sp: -1 }, 'Tanti like, qualche compagno ti prende in giro.'],
        ['Ringrazio i compagni per l\'assist', { sp: 3, fid: 1 }, 'Lo spogliatoio apprezza.']] },
  { k: 'scuola_super', once: 2, from: 'Scuola', when: c => c.age >= 16 && c.age <= 19 && c.inSeason && S.player.stK !== 2 && !(typeof crScuolaFine === 'function' && crScuolaFine()), t: 'Esami in arrivo',
    b: 'Si avvicinano gli esami: i professori ti chiedono più impegno nello studio.', def: 0,
    o: [['Riduco un po\' il calcio', { fid: -3, morale: 2, cond: 5 }, 'Gli studi ringraziano.'],
        ['Il calcio prima di tutto', { fid: 2, morale: -3, attr: { det: 0.2 } }, 'Speriamo vada bene...']] },
  // ---------------- adulti ----------------
  { k: 'capitano', once: 1, from: c => 'Mister ' + c.coach, when: c => c.age >= 20 && c.senior && c.fid >= 78 && c.sp >= 62 && !c.captain && c.inSeason, t: 'La fascia di capitano',
    b: 'Il capitano ha lasciato la squadra e il mister ti chiede di prendere la fascia.', def: 0,
    o: [['Accetto con orgoglio', { morale: 8, sp: 3, attr: { det: 0.3, dec: 0.2 }, rep: 2, captain: true }, 'Da oggi la fascia è tua.'],
        ['Preferisco pensare solo a giocare', { fid: -2 }, 'Il mister rispetta la scelta.']] },
  { k: 'intervista', from: 'Ufficio stampa', when: c => c.senior && c.inSeason && c.recentLoss && c.playedLast && !c.out, t: 'Intervista dopo la sconfitta',
    b: 'Un giornalista ti chiede se la squadra è ancora con l\'allenatore.', def: 2,
    o: [['Difendo mister e compagni', { fid: 4, sp: 2, rep: 1 }, 'Risposta da leader.'],
        ['Dico che qualcosa non va', { fid: -9, sp: -3, rep: 2, morale: 2 }, 'Il titolo del giorno dopo è tutto per te. Mister e compagni non hanno gradito.'],
        ['Nessun commento', {}, 'Tutto tranquillo.']] },
  { k: 'ritardo', fit: 1, from: 'Segreteria', when: c => c.hasClub && c.inSeason && c.age >= 14, t: c => c.youth ? 'Di nuovo in ritardo' : 'Multa per ritardo',
    b: c => c.youth ? 'Sei arrivato tardi all\'allenamento per la seconda volta. Nelle giovanili non ci sono multe: chi arriva tardi porta i palloni e le porticine per una settimana.' : 'Sei arrivato tardi all\'allenamento per la seconda volta. Il regolamento interno prevede una multa da versare nella cassa comune della squadra.', def: 0,
    o: [[c => c.youth ? 'Va bene, li porto io' : 'Pago e chiedo scusa', c => c.youth ? { fid: 1, sp: 2, _r: 'Una settimana carico come un mulo. I compagni applaudono ogni volta che passi.' } : ({ money: -Math.max(20, Math.round((S.player.contract ? S.player.contract.salary : 500) * 0.01)), fid: 1, sp: 1 }), 'Questione chiusa: la cassa servirà per la cena di fine anno.'],
        [c => c.youth ? 'Colpa dell\'autobus, non è giusto' : 'Contesto la multa', { fid: -6, sp: -2, morale: 1 }, 'Risposta secca: le regole sono uguali per tutti.']] },
  { k: 'sponsor', once: 2, from: 'Un\'azienda locale', when: c => c.age >= 17 && c.rep >= 15, t: 'Proposta di sponsorizzazione',
    b: 'Un\'azienda della zona vuole usare la tua immagine sui social per una stagione.', def: 1,
    o: [['Accetto', c => ({ money: Math.round(300 + c.rep * c.rep * 6), rep: 1, fid: -1 }), 'Soldi facili, qualche impegno in più.'],
        ['Rifiuto, voglio concentrarmi', { fid: 1 }, 'Ci saranno altre occasioni.']] },
  { k: 'tifosi', from: 'Curva', when: c => c.senior && c.recentLoss && c.tier <= 6, t: 'Contestazione dei tifosi',
    b: 'Dopo l\'ultima sconfitta un gruppo di tifosi aspetta la squadra all\'uscita.', def: 1,
    o: [['Vado a parlarci a nome della squadra', () => R() < 0.6 ? { rep: 3, morale: 3, sp: 3 } : { morale: -6, sp: 1, _r: 'Non è andata bene: insulti e tensione. I compagni però hanno apprezzato.' }, 'Hai messo la faccia: tifosi e compagni ti rispettano.'],
        ['Tiro dritto', { rep: -1, morale: -1 }, 'Qualche fischio.']] },
  { k: 'panchina', from: 'Il tuo istinto', when: c => c.senior && c.benchRun >= 3, t: 'Troppa panchina',
    b: 'Sono tre partite che non parti titolare. Cosa fai?', def: 1,
    o: [['Chiedo spiegazioni al mister', () => R() < 0.5 ? { fid: 7, morale: 3, _r: 'Il mister ti dà fiducia: avrai la tua occasione.' } : { fid: -4, morale: -3, _r: 'Il mister non ha apprezzato il confronto.' }, ''],
        ['Lavoro in silenzio', { fid: 3, sp: 1, attr: { det: 0.2 } }, 'Il mister se ne accorge.'],
        ['Chiedo la cessione', { fid: -10, sp: -2, morale: -2, offers: 1 }, 'La società ascolterà le offerte.']] },
  { k: 'cena', once: 4, from: c => c.capName ? c.capName + ' (capitano)' : 'I compagni', when: c => c.hasClub && c.age >= 16 && (c.inSeason || S.week === 40), t: 'Cena di squadra',
    b: 'I compagni organizzano una cena per fare gruppo.', def: 0,
    o: [['Vado', { morale: 5, money: -40, sp: 4 }, 'Serata che unisce lo spogliatoio.'],
        ['Resto a casa', { morale: -1, sp: -3 }, 'Qualcuno ci è rimasto male.']] },
  { k: 'dolore', fit: 2, from: 'Staff medico', when: c => c.hasClub && c.inSeason && c.cond < 70 && c.age >= 14 && c.matchSoon, t: 'Fastidio muscolare',
    b: 'Senti un fastidio alla coscia. Lo staff dice che puoi giocare, ma c\'è un rischio.', def: 1,
    o: [['Stringo i denti e gioco', () => { if (R() < 0.3) { injure(); return { fid: 2, _r: 'Il muscolo ha ceduto: ' + S.player.injuryName + '.' }; } return { fid: 3, sp: 1, cond: -4 }; }, 'Hai retto. Il mister apprezza.'],
        ['Mi fermo una settimana', { bench: 1, cond: 15 }, 'Meglio una partita persa che un mese.']] },
  { k: 'preparatore', fit: 1, from: 'Preparatore atletico', when: c => c.hasClub && c.age >= 15 && c.inSeason, t: 'Lavoro extra in palestra',
    b: 'Il preparatore ti propone un ciclo di lavoro extra sulla forza dopo gli allenamenti.', def: 1,
    o: [['Ci sto', { cond: -8, attr: { for: 0.3, res: 0.2 }, fid: 2 }, 'Fatica, ma il corpo risponde.'],
        ['No, sono già carico', { cond: 4 }, 'Ok, se ne riparla.']] },
  { k: 'rivale', from: 'Segreteria', when: c => c.senior && c.summer && c.hasClub,
    prep: c => { const p = S.player, me = myClub();
      if (typeof dbOn === 'function' && dbOn()) {               // un giocatore vero, preso da un'altra squadra
        const o = ovr(), cand = Object.values(DB.pl).filter(x => x.cl >= 0 && x.cl !== me.id && x.ruolo === p.ruolo && x.ovr >= o - 0.5 && x.ovr <= o + 4 && Math.abs(club(x.cl).tier - me.tier) <= 1);
        const x = cand.length ? pick(cand) : null; if (!x) return null;
        const from = club(x.cl).name; S.evMove = 1; dbMove(x, me.id, 'acquisto'); S.evMove = 0; x.mate = 1; ensureRosters();
        return { id: x.id, name: mateName(x), from };
      }
      const from = pick(orSoc().filter(z => z.id !== p.clubId && Math.abs(z.tier - me.tier) <= 1));
      const x = evAddMate({ ruolo: p.ruolo === 'P' ? 'P' : p.ruolo, ovr: Math.round((ovr() + rnd(-0.5, 2.5)) * 10) / 10, eta: rint(20, 30) });
      return x ? { id: x.id, name: mateName(x), from: from ? from.name : 'un\'altra squadra' } : null; },
    t: (c, d) => 'Arriva ' + d.name, b: (c, d) => `La società ha preso ${d.name} dal ${d.from}: gioca nel tuo stesso ruolo. Il posto da titolare adesso è in discussione.`, def: 0,
    o: [['Raddoppio l\'impegno', { attr: { det: 0.3 }, cond: -5, fid: 2 }, 'Che vinca il migliore.'],
        ['Chiedo garanzie alla società', { fid: -4, morale: 2 }, 'Ti rassicurano, a parole.'],
        ['Lo accolgo bene in squadra', (c, m) => { const x = mateById(m.data.id); if (x) x.amico = true; return { sp: 4, fid: 1 }; }, 'Rivali in campo, amici fuori.']] },
  { k: 'lavoro', once: 2, from: 'Un conoscente', when: c => c.age >= 18 && c.tier >= 4 && c.hasClub, t: 'Un lavoro part-time',
    b: 'Ti offrono un lavoro part-time in un magazzino: comodo per arrotondare, meno energie per il calcio.', def: 1,
    o: [['Accetto', { money: 1800, cond: -10, morale: -1 }, 'Qualche soldo in più in tasca.'],
        ['Rifiuto', { cond: 2 }, 'Il calcio viene prima.']] },
  { k: 'combine', once: 1, fit: 2, from: 'Numero sconosciuto', when: c => c.senior && c.age >= 18 && c.inSeason && c.matchSoon && R() < 0.25, t: 'Una proposta strana',
    b: 'Un tizio ti offre 3.000 € per "far perdere" la squadra domenica. Dice che nessuno lo saprà.', def: 1,
    o: [['Rifiuto e lo segnalo alla società', { rep: 4, fid: 4, sp: 2 }, 'La società ti ringrazia: è partita una segnalazione.'],
        ['Rifiuto e basta', {}, 'Hai chiuso il telefono.'],
        ['Accetto', () => R() < 0.55 ? { money: 3000, squal: 10, rep: -20, fid: -40, sp: -30, morale: -15, _r: 'Scoperto. La procura federale ti squalifica per 10 giornate e lo spogliatoio non ti perdona.' } : { money: 3000, morale: -8, _r: 'Nessuno se ne è accorto. Per ora.' }, '']] },
  { k: 'derby', fit: 2, from: 'Social', when: c => c.senior && c.inSeason && c.matchSoon, t: 'Provocazioni prima della partita',
    b: 'Un avversario della prossima partita ti prende in giro sui social.', def: 1,
    o: [['Rispondo a tono', { rep: 1, morale: 2, hot: 1 }, 'Domenica sarà una battaglia.'],
        ['Ignoro', { attr: { det: 0.1 } }, 'Risponderai sul campo.']] },
  { k: 'provinoS', fit: 1, from: 'Un osservatore', when: c => c.free && c.age >= 14, t: 'Un provino',
    b: 'Un osservatore ti invita a un provino con una squadra della zona.', def: 0,
    o: [['Vado', { offers: 1, cond: -5 }, 'Hai dato tutto: vedremo.'],
        ['Non mi sento pronto', { morale: -3 }, 'Peccato.']] },
  { k: 'riab', once: 4, from: 'Staff medico', when: c => c.injury >= 3, t: 'Recupero: che tempi ti dai?',
    b: 'Lo staff medico ti spiega il percorso di recupero. Qualcuno nello spogliatoio ti dice che si può rientrare prima.', def: 1,
    o: [['Forzo i tempi per rientrare prima', () => { const p = S.player; p.injury = Math.max(1, Math.round(p.injury * 0.6)); if (R() < 0.35) { p.injury += rint(2, 5); return { morale: -6, _r: 'Ricaduta: lo stop si allunga (' + p.injury + ' settimane).' }; } return { fid: 2, _r: 'Il corpo ha risposto: rientri prima del previsto (' + p.injury + (p.injury > 1 ? ' settimane' : ' settimana') + ').' }; }, ''],
        ['Rispetto i tempi dei medici', { morale: -2, attr: { det: 0.1 } }, 'Pazienza: si torna quando si è pronti.'],
        ['Pago un fisioterapista privato', () => { if (S.player.money < 300) return { morale: -1, _r: 'Non hai abbastanza soldi: rispetti i tempi dello staff.' }; S.player.injury = Math.max(1, S.player.injury - 1); return { money: -300, _r: 'Sedute extra di fisioterapia: una settimana in meno di stop.' }; }, '']] },
  // ---------------- inviti (arrivano da altre parti del gioco) ----------------
  { k: 'provino', from: c => 'Osservatori', when: () => false, t: 'Provino', b: '', def: 1,
    o: [['Vado al provino', (c, m) => provinoResult(m), ''],
        ['No, resto nella mia squadra', { fid: 2, morale: -1 }, 'Il tuo mister apprezza la fedeltà.']] },
];

// il tuo amico se ne va: esce dalla rosa, ma te lo ricordi (e se lo raggiungi, lo ritrovi)
function amicoLeaves(d) {
  const x = mateById(d.id); if (!x) return;
  x.gone = true; S.friendAt = { id: x.id, clubId: d.club, name: d.name, p: Object.assign({}, x, { gone: false, eta0: x.eta - ageNow() }) };
}
// seguiti programmati
function evLater(weeks, k, d) { (S.later = S.later || []).push({ at: S.season * 52 + S.week + weeks, k, d }); }
function evLaterRun() {
  const now = S.season * 52 + S.week, due = (S.later || []).filter(x => x.at <= now);
  S.later = (S.later || []).filter(x => x.at > now);
  for (const x of due) {
    if (x.k === 'amicoEsito') amicoEsito(x.d);
    else if (x.k === 'rapprRaduno' || x.k === 'rapprTorneo') rapprEsito(x.k, x.d);
    else if (x.k === 'campOfferta') { const z = club(x.d.id); if (z && S.player.status === 'youth' && S.player.clubId !== z.id) addMsg('Settore giovanile — ' + z.name, 'Ti abbiamo notato al camp', `I tecnici del ${clubTxt(z)} ti hanno visto al camp estivo e ti offrono un posto nel loro settore giovanile.`, { type: 'offer', state: 'open', offer: { clubId: z.id, kind: 'youth' }, exp: Math.min(52, S.week + 3) }); }
    else if (x.k === 'latoEsito') { if (S.player.latoTrial && S.player.latoTrial.lato === x.d.lato) spawnEvent(EVENTS.find(e => e.k === 'latoEsito'), x.d); }
    else if (x.k === 'ruoloEsito') { if (S.player.trial && S.player.trial.role === x.d.role) spawnEvent(EVENTS.find(e => e.k === 'ruoloEsito'), x.d); }
    else if (typeof memLater === 'function' && x.k.startsWith('mem:')) memLater(x);
    else if (x.k === 'societa') { if (myClub() && S.player.status === 'youth') spawnEvent(EVENTS.find(e => e.k === 'societa'), x.d); }
  }
}
// V.0.23.2 — la Rappresentativa regionale: dopo il raduno si sa se giochi, la partita, il Torneo delle Regioni in primavera
const RAP_REG = ['Lombardia', 'Piemonte', 'Veneto', 'Liguria', 'Emilia-Romagna', 'Toscana', 'Lazio', 'Campania', 'Puglia', 'Sicilia', 'Sardegna', 'Marche', 'Umbria', 'Abruzzo', 'Calabria', 'Friuli-Venezia Giulia', 'Trentino', 'Alto Adige', 'Basilicata', 'Molise', "Valle d'Aosta"];
function rapDi(r) { return /^(Molise|Lazio|Veneto|Piemonte|Trentino|Friuli)/.test(r) ? 'del ' + r : r === 'Marche' ? 'delle Marche' : /^[AEIOU]/.test(r) ? "dell'" + r : 'della ' + r; }
function rapArt(r) { return rapDi(r).replace(/^dell'/, "l'").replace(/^delle /, 'le ').replace(/^della /, 'la ').replace(/^del /, 'il '); }
/* V.0.141.0: la selezione è quella della regione dove sei tesserato (il comitato della tua società), non di dove sei nato.
   Prende i ragazzi dei dilettanti: chi è nel vivaio di un club professionistico ha i suoi campionati nazionali. Trento e Bolzano hanno due comitati. */
function rapRegOf(x) { let r = x && x.city && typeof cityReg === 'function' ? cityReg(x.city) : ''; if (r === 'Trentino-Alto Adige') { const pv = typeof PROV !== 'undefined' ? PROV[x.city] : ''; r = pv === 'BZ' || (!pv && cityDist(x, cityOf('Bolzano')) < cityDist(x, cityOf('Trento'))) ? 'Alto Adige' : 'Trentino'; } return r; }
function rapReg() { const c = myClub(); return c && !c.nat && c.tier >= 3 ? rapRegOf(c) : ''; }
function rapNata() { const p = S.player; return p.citta ? rapRegOf({ city: p.citta, geo: p.geo, lon: p.lon }) : ''; }
function rapCat() { const a = ageNow(); return a <= 15 ? 'Under 15' : a <= 17 ? 'Under 17' : 'Under 19'; }
function rapGame(opp) {
  const p = S.player, f = perf(), gs = rint(0, 3), ga = rint(0, 3);
  let g = 0; for (let k = 0; k < gs; k++) if (R() < ROLES[p.ruolo].gShare * 1.1) g++;
  const voto = clamp(Math.round((f + rnd(-0.6, 0.7) + g * 0.5 + (gs > ga ? 0.2 : gs < ga ? -0.2 : 0)) * 2) / 2, 4.5, 9);
  const r = p.rap || (p.rap = { pres: 0, gol: 0, conv: 0 }); r.pres++; r.gol += g;
  return { opp, gs, ga, g, voto, line: `${r.reg || 'Rappresentativa'} – ${opp} ${gs}-${ga} · hai giocato, voto ${voto}${g ? ', ' + g + ' gol' : ''}` };
}
function rapprEsito(k, d) {
  const p = S.player; if (!p || p.status === 'retired' || ageNow() > 18) return;
  const r = p.rap || (p.rap = { pres: 0, gol: 0, conv: 0 }), me = myClub(), af = ageFloat();
  const lvl = me ? ovr() - youthStrAt(me, af) : 0, ch = clamp(0.45 + lvl * 0.05 + (perf() - 6.3) * 0.4 + (r.pres ? 0.15 : 0), 0.1, 0.92);
  const reg = (d && d.reg) || r.reg || rapReg(), cur = rapReg();
  if (!cur || cur !== reg) { if (reg) addMsg('Federazione — Rappresentativa', 'Non sei più selezionabile', `Per la Rappresentativa ${rapDi(reg)} servono i ragazzi tesserati nella regione: ${cur ? 'adesso giochi per una società di un\'altra regione, e dovranno notarti i tecnici di qui.' : 'con la tua nuova situazione non puoi più essere convocato.'}`); return; }
  r.reg = reg; const others = RAP_REG.filter(x => x !== reg);
  if (p.injury > 1) { addMsg('Federazione — Rappresentativa', 'Rappresentativa: sei infortunato', 'Il selezionatore sa del tuo infortunio: per questa volta niente. Ti richiamerà quando starai bene.'); return; }
  if (k === 'rapprRaduno') {
    if (R() > ch) { addMsg('Federazione — Rappresentativa', 'Raduno: per ora non giochi', 'Al raduno ti sei allenato con la Rappresentativa ' + rapDi(reg) + ', ma per la partita il selezionatore ha scelto altri. Ti terrà d\'occhio: continua a giocare bene con la tua squadra.'); return; }
    r.conv++; const opp = pick(others), m = rapGame(opp);
    let txt = `Il selezionatore ti ha scelto per l'amichevole fra la Rappresentativa ${rapDi(reg)} ${rapCat()} e quella ${rapDi(opp)}.\n\n${m.line}.`;
    if (S.week < 30 && !(S.later || []).some(x => x.k === 'rapprTorneo')) { evLater(31 - S.week, 'rapprTorneo', { reg }); txt += '\n\nSe continui così, in primavera puoi essere tra i convocati per il Torneo delle Regioni.'; }
    p.rep = clamp(p.rep + (m.voto >= 7 ? 3 : 1), 0, 100); p.morale = clamp(p.morale + (m.voto >= 6.5 ? 4 : -1), 0, 100);
    addMsg('Federazione — Rappresentativa', `${reg}: contro ${opp} ${m.gs}-${m.ga}, voto ${m.voto}`, txt);
    rapScout(m.voto); return;
  }
  // Torneo delle Regioni: girone con due avversarie e, se si passa, semifinale e finale
  if (R() > ch + 0.1) { addMsg('Federazione — Rappresentativa', 'Torneo delle Regioni: non sei tra i convocati', 'Il selezionatore ' + rapDi(reg) + ' ha diramato la lista per il Torneo delle Regioni: questa volta non ci sei.'); return; }
  r.conv++; const games = shuffle(others).slice(0, 2).map(o => rapGame(o)), pt = games.reduce((a, m) => a + (m.gs > m.ga ? 3 : m.gs === m.ga ? 1 : 0), 0), out = games.map(m => 'Girone: ' + m.line), all = games.slice();
  let fin;
  if (pt >= 4) { const s = rapGame(pick(others.slice(2))); all.push(s); out.push('Semifinale: ' + s.line + (s.gs === s.ga ? ' (rigori)' : ''));
    if (s.gs > s.ga || (s.gs === s.ga && R() < 0.5)) { const f = rapGame(pick(others.slice(2).filter(x => x !== s.opp))); all.push(f); out.push('Finale: ' + f.line + (f.gs === f.ga ? ' (rigori)' : ''));
      const won = f.gs > f.ga || (f.gs === f.ga && R() < 0.5);
      fin = won ? '\n\n🏆 Avete vinto il Torneo delle Regioni!' : '\n\nFinale persa, ma è stato un torneo bellissimo.'; if (won) { p.trofei.push(seasonLabel(S.season) + ' — Torneo delle Regioni'); p.rep = clamp(p.rep + 6, 0, 100); } }
    else fin = '\n\nFuori in semifinale.'; } else fin = '\n\nFuori nel girone.';
  const avg = all.reduce((a, m) => a + m.voto, 0) / all.length;
  addMsg('Federazione — Rappresentativa', 'Torneo delle Regioni con ' + rapArt(reg), out.join('\n') + fin + `\n\nCon la Rappresentativa ${rapDi(reg)}: ${r.pres} presenze, ${r.gol} gol.`);
  p.rep = clamp(p.rep + 3, 0, 100); rapScout(avg + 0.2);
}
function rapScout(v) {   // in tribuna ci sono gli osservatori dei club professionistici
  const p = S.player, me = myClub(); if (v < 7 || p.status !== 'youth' || R() > 0.4) return;
  const l = nearPro(1).filter(x => !me || (x.id !== me.id && youthStrAt(x, ageFloat()) > youthStrAt(me, ageFloat()) - 1)).slice(0, 5); if (!l.length) return;
  const x = pick(l); addMsg('Settore giovanile — ' + x.name, 'Ti abbiamo visto con la Rappresentativa', `I nostri osservatori erano in tribuna: ci sei piaciuto. Se vuoi, nella prossima stagione c'è un posto per te nel settore giovanile del ${clubTxt(x)}.`,
    { type: 'offer', state: 'open', offer: { clubId: x.id, kind: 'youth' }, exp: Math.min(52, S.week + 4) });
}
function amicoEsito(d) {
  const p = S.player, x = club(d.club), me = myClub(); if (!x || !me || p.clubId === x.id) return;
  const af = ageFloat(), gap = ovr() - youthStrAt(x, af);
  if (R() < clamp(0.4 + gap * 0.07 + (perf() - 6.3) * 0.3, 0.05, 0.9))
    addMsg('Settore giovanile — ' + x.name, 'C\'è posto anche per te', `${d.name} ci ha parlato di te e i nostri tecnici ti hanno visto giocare: se vuoi, nella prossima stagione c'è un posto per te nel ${x.name}.`,
      { type: 'offer', state: 'open', offer: { clubId: x.id, kind: 'youth' }, exp: Math.min(52, S.week + 4) });
  else addMsg(d.name, 'Niente da fare', `Ho chiesto ai dirigenti del ${x.name}, ma per la nostra annata la rosa è già al completo. Mi dispiace! Ci vediamo da avversari${catNextSeason(x) && catNextSeason(x).key === (youthCat(me) || {}).key ? ' in campionato' : ''}.`);
}

function evCtx() {
  const p = S.player, c = myClub(), last = S.myRes.slice(-4), lr = last[last.length - 1];
  let benchRun = 0; for (let i = S.myRes.length - 1; i >= 0 && i >= S.myRes.length - 6; i--) { const r = S.myRes[i]; if (!r.senior || r.why === 'infortunato' || r.why === 'squalificato' || r.why === 'in permesso') break; if (r.played && r.mins >= 60) break; benchRun++; }
  const votes = last.filter(r => r.voto != null).map(r => r.voto);
  let nextW = null; if (c) for (let w = S.week + 1; w <= Math.min(52, S.week + 2); w++) if (hasMatchIn(w)) { nextW = w; break; }
  return { age: ageNow(), hasClub: !!c, clubName: c ? c.name : '', youth: p.status === 'youth', senior: p.status === 'senior', free: p.status === 'free', tier: c ? c.tier : 9,
    role: p.ruolo, trial: !!p.trial, flags: S.evFlags || {}, injury: p.injury || 0, inSeason: inSeason(), summer: S.week > END_WEEK, rep: p.rep, fid: p.fid, sp: p.sp == null ? 50 : p.sp,
    cond: p.cond, agent: !!p.agent, captain: !!p.captain, matchSoon: nextW != null, out: nextW != null ? unavailIn(nextW) : null,
    playedLast: !!(lr && lr.played && lr.week === S.week),
    form: votes.length ? votes.reduce((a, b) => a + b, 0) / votes.length : 0, lastGoal: !!(lr && lr.g && lr.week === S.week),
    recentLoss: !!(lr && lr.week === S.week && lr.gf < lr.ga), benchRun, coach: misterName(), capName: null };
}
function evText(v, c, d) { return typeof v === 'function' ? v(c, d) : v; }
function spawnEvent(ev, data) {
  const c = evCtx(); let d = data || {};
  if (ev.prep) { const r = ev.prep(c, d); if (!r) return false; d = r; }
  const from = evText(ev.from, c, d), t = evText(ev.t, c, d), b = evText(ev.b, c, d); if (!String(b || '').trim()) return false;   // V.0.148.0: niente decisioni senza un testo che le spieghi
  if (typeof pgOk === 'function' && !pgOk(ev, d, t, b, ev.o.map(o => evText(o[0], c, d)))) return false;   // V.0.158.0: la situazione deve andare d'accordo con la scheda della persona
  addMsg(from, t, b,
    { type: 'event', state: 'open', ev: ev.k, data: d, opts: ev.o.map(o => evText(o[0], c, d)), exp: Math.min(52, S.week + 1) });
  return true;
}
function evLabels(m) { const ev = EVENTS.find(e => e.k === m.ev); return m.opts || (ev ? ev.o.map(o => typeof o[0] === 'function' ? o[0](evCtx(), m.data || {}) : o[0]) : []); }
function resolveEvent(id, i, auto) {
  const m = S.msgs.find(x => x.id === id); if (!m || m.type !== 'event' || m.state !== 'open') return '';
  const ev = EVENTS.find(e => e.k === m.ev); if (!ev) { m.state = 'declined'; return ''; }
  const idx = ev.o[i] ? i : (ev.def || 0), o = ev.o[idx], label = evLabels(m)[idx] || '';
  m.data = m.data || {};
  let fx = typeof o[1] === 'function' ? o[1](evCtx(), m) : o[1];
  const txt = (fx && fx._r) || o[2] || '';
  const eff = evFx(fx);
  m.state = 'done'; m.choice = idx; m.auto = !!auto;
  if (typeof memOnChoice === 'function') memOnChoice(m.ev, idx, m.data);   // V.0.26.0: alcune scelte tornano dopo
  const q = /^«.*»$/.test(label.trim()) ? label + ' ' : '«' + label + '». ';   // V.0.46.0: le risposte già tra virgolette non si raddoppiano
  m.res = (auto ? 'Non hai deciso in tempo: ' + q : q) + txt + (eff.length ? ' (' + eff.join(', ') + ')' : '');
  m.res = txIt(m.res); return m.res;
}
function playerEvents() {
  const p = S.player; if (!p || p.status === 'retired') return;
  // risposte non date in tempo
  S.msgs.forEach(m => { if (m.type === 'event' && m.state === 'open' && (m.exp < S.week || (S.week === 1 && m.exp > 40))) resolveEvent(m.id, -1, true); });
  // la prova nel nuovo ruolo finisce se cambi squadra
  if (p.trial && p.trial.club != null && p.trial.club !== p.clubId) p.trial = null;
  if (p.latoTrial && p.latoTrial.club !== p.clubId) p.latoTrial = null;
  evLaterRun();
  if (S.msgs.some(m => m.type === 'event' && m.state === 'open')) return;
  const age = ageNow(); if (age < 6) return;
  if (R() > (inSeason() ? (age < 13 ? 0.24 : 0.3) : 0.18)) return;
  const c = evCtx(), last = S.evLast || (S.evLast = {}), now = S.season * 52 + S.week;
  const cnt = S.evCount || (S.evCount = {});
  // ogni situazione al massimo una volta ogni 52 settimane e poche volte in carriera
  const ok = EVENTS.filter(e => (!last[e.k] || now - last[e.k] >= 52) && (cnt[e.k] || 0) < (e.once || 3) &&
    !(e.fit && p.injury > 0) && !(e.fit === 2 && c.out) && e.when(c));
  for (const ev of (typeof evPesca === 'function' ? evPesca(ok, c, 3) : shuffle(ok).slice(0, 3))) {   // V.0.141.0: contano età, ruolo e quante volte è già successo
    if (spawnEvent(ev)) { last[ev.k] = now; cnt[ev.k] = (cnt[ev.k] || 0) + 1; return; }
  }
}

/* ---------- cartellini e squalifiche ---------- */
// il quadro disciplinare, così è chiaro cosa hai già scontato e cosa ti resta
function discTxt(prev) {
  const p = S.player, sv = p.served && p.served.s === S.season ? p.served : null;
  return (prev > 0 ? `\nSi aggiunge alla squalifica che stai scontando: in totale salti le prossime ${p.squal} partite.` : sv ? `\nLa squalifica precedente l'hai già scontata (ultima partita saltata: contro ${sv.opp}, settimana ${sv.w}).` : '') +
    `\nAmmonizioni in stagione: ${p.diff || 0}.`;
}
const CARD_P = { P: 0.03, D: 0.22, C: 0.16, A: 0.09 };
function matchDiscipline(rec, pm) {
  const p = S.player; if (!pm.played || pm.base) return;                 // nell'attività di base niente cartellini né squalifiche
  const youth = !pm.senior, frac = pm.frac;
  const temper = 1 + (p.hot ? 0.8 : 0) - (p.attrs.dec - 10) * 0.03;
  let yc = R() < (CARD_P[p.ruolo] || 0.12) * frac * temper;
  let rc = R() < 0.007 * frac * temper * (p.hot ? 2 : 1) * (youth ? 0.5 : 1);
  if (yc && R() < 0.06) { rc = true; rec.second = true; }
  p.hot = 0;
  const s = S.ss;
  if (rc) {
    rec.rc = true; s.rossi = (s.rossi || 0) + 1;
    const n = rec.second ? 1 : rint(1, 3);
    const prev = p.squal || 0; p.squal = prev + n;
    rec.voto = Math.max(4.5, (rec.voto || 6) - 1);
    p.fid = clamp(p.fid - 4, 0, 100);
    addMsg('Giudice sportivo', 'Espulso: ' + n + (n > 1 ? ' giornate' : ' giornata') + ' di squalifica',
      (rec.second ? 'Doppia ammonizione' : 'Rosso diretto') + ` contro ${rec.opp}. Il giudice sportivo ti ha squalificato per ${n} ${n > 1 ? 'giornate' : 'giornata'}.` + discTxt(prev));
  } else if (yc) {
    rec.yc = true; s.gialli = (s.gialli || 0) + 1;
    p.diff = (p.diff || 0) + 1;
    const first = youth ? 4 : 5, every = youth ? 3 : 4;
    if (p.diff === first || (p.diff > first && (p.diff - first) % every === 0)) {
      const prev = p.squal || 0; p.squal = prev + 1;
      addMsg('Giudice sportivo', 'Squalificato per somma di ammonizioni', `Con il giallo contro ${rec.opp} sei arrivato a ${p.diff} ammonizioni in stagione: salti la prossima partita.` + discTxt(prev));
    } else if (p.diff === first - 1 || (p.diff > first && (p.diff - first) % every === every - 1)) {
      addMsg('Giudice sportivo', 'Sei diffidato', `Ammonizione contro ${rec.opp} (${p.diff} in stagione): al prossimo giallo scatta la squalifica.`);
    }
  }
}

/* ================= V.0.49.0 — cambiare ruolo: con l'età, per scelta, per un'idea del mister =================
   Matthäus da centrocampista a libero, Pirlo da trequartista a regista, Zambrotta da ala a terzino, il bomber che a 33 anni
   fa la seconda punta. Una riconversione dura una decina di settimane: nella posizione nuova parti da quanto la conosci
   e la impari in allenamento e giocando; alla fine si decide se restare o tornare indietro. */
const RCV_TO = {
  PC: [['TRQ', 'Dietro la punta: meno scatti, più testa. Fai segnare gli altri e ogni tanto segni tu.'], ['AS', 'Largo a sinistra: spazio per rientrare e tirare.'], ['AD', 'Largo a destra: spazio per rientrare e tirare.']],
  AS: [['ES', 'Esterno di centrocampo: più lavoro, ma tocchi più palloni.'], ['TS', 'Terzino, come Zambrotta: la corsa ce l\'hai, il cross pure.'], ['PC', 'Punta centrale: in area, a fare gol.']],
  AD: [['ED', 'Esterno di centrocampo: più lavoro, ma tocchi più palloni.'], ['TD', 'Terzino, come Zambrotta: la corsa ce l\'hai, il cross pure.'], ['PC', 'Punta centrale: in area, a fare gol.']],
  TRQ: [['MED', 'Regista davanti alla difesa, come Pirlo: tutti i palloni passano da te.'], ['CC', 'Centrocampista centrale: più equilibrio, meno metri da fare in avanti.'], ['PC', 'Falso nove: parti da punta e vieni incontro.']],
  MEZ: [['MED', 'Davanti alla difesa: meno campo da coprire, più geometria.'], ['CC', 'In mezzo al campo, centrale.'], ['ES', 'Più largo, a tutta fascia.'], ['ED', 'Più largo, a tutta fascia.']],
  CC: [['MED', 'Davanti alla difesa: meno corsa, più posizione.'], ['DC', 'Centrale difensivo: la lettura conta più delle gambe.'], ['TRQ', 'Più vicino alla porta.']],
  MED: [['DC', 'Libero, come Matthäus: comandi la difesa e imposti da dietro.'], ['CC', 'Un passo più avanti.']],
  ES: [['TS', 'Terzino sinistro: stesse fasce, più copertura.'], ['AS', 'Ala: più vicino alla porta.'], ['MEZ', 'Mezzala: dentro al campo.']],
  ED: [['TD', 'Terzino destro: stesse fasce, più copertura.'], ['AD', 'Ala: più vicino alla porta.'], ['MEZ', 'Mezzala: dentro al campo.']],
  TS: [['DC', 'Centrale: la corsa conta meno, la lettura di più.'], ['ES', 'Più avanti, a spingere.']],
  TD: [['DC', 'Centrale: la corsa conta meno, la lettura di più.'], ['ED', 'Più avanti, a spingere.']],
  DC: [['MED', 'Un passo avanti, a schermare.'], ['TS', 'Terzino: se hai ancora gamba.'], ['TD', 'Terzino: se hai ancora gamba.']], P: []
};
const RCV_W = 10;
// i ruoli "più indietro", quelli che servono quando le gambe non sono più quelle di prima
const RCV_BACK = { PC: 'TRQ', AS: 'ES', AD: 'ED', TRQ: 'MED', MEZ: 'MED', CC: 'MED', MED: 'DC', ES: 'TS', ED: 'TD', TS: 'DC', TD: 'DC' };
function rcvLocked() { const p = S.player; return p && (p.status === 'senior' || p.status === 'free' || p.status === 'retired') && ageNow() >= 16; }
function rcvFrom() { return myNat(); }
// quanto conviene (per il mister e per te): differenza di rendimento + l'età che pesa sui ruoli di corsa
function rcvScore(to) {
  const p = S.player, from = rcvFrom(), a = ageNow(), rNew = PG_R[to], rOld = p.ruolo;
  const d = ovrOf(p.attrs, rNew) - ovrOf(p.attrs, rOld), back = RCV_BACK[from] === to ? 1 : 0, fam = (myPosMap()[to] || 1);
  const gol = p.ruolo === 'A' && S.ss && (S.ss.pres || 0) >= 10 && (S.ss.gol || 0) / Math.max(1, S.ss.pres) < 0.15 ? 1.5 : 0;
  return d + back * Math.max(0, a - 29) * 0.7 + gol + (fam - 9) / 6;
}
function rcvStart(to, by) {
  const p = S.player, from = rcvFrom(), old = myPosMap(), f0 = old[to] || 1, oldNat = old[from];
  p.rcv = { from, fromR: p.ruolo, fromL: p.lato, to, at: bondNow(), by, f0: Math.round(f0) };
  p.ruolo = PG_R[to]; p.posN = to; p.trial = null;
  if (['TS', 'ES', 'AS'].includes(to)) p.lato = 's'; else if (['TD', 'ED', 'AD'].includes(to)) p.lato = 'd'; else p.lato = 'c';
  const m = myPosMap(); m[to] = Math.max(6, f0); m[from] = Math.max(m[from] || 0, oldNat || 18);
  p.rcvH = (p.rcvH || []).concat([{ s: S.season, from, to, by }]).slice(-10);
}
function rcvBack() {
  const p = S.player, r = p.rcv; if (!r) return; const m = myPosMap(), keep = Object.assign({}, m);
  p.ruolo = r.fromR; p.posN = r.from; p.lato = r.fromL || p.lato; p.rcv = null;
  const n = myPosMap(); Object.keys(keep).forEach(k => n[k] = Math.max(n[k] || 0, Math.min(17, keep[k])));
}
function rcvWeekly() {
  const p = S.player; if (!p || (S.mode && S.mode !== 'player') || p.status !== 'senior') return;
  const r = p.rcv;
  if (r && !r.done) {   // in allenamento si impara la posizione nuova
    const m = myPosMap(); m[r.to] = Math.min(17, Math.round(((m[r.to] || 1) + 0.55) * 100) / 100);
    if (bondNow() - r.at >= RCV_W && !S.msgs.some(z => z.ev === 'rcv_esito' && z.state === 'open')) { r.done = 1; const ev = EVENTS.find(e => e.k === 'rcv_esito'); if (ev) spawnEvent(ev, { to: r.to, from: r.from }); }
    return;
  }
  // il mister ci pensa (soprattutto quando passano gli anni)
  if (!myClub() || !inSeason() || S.msgs.some(z => z.type === 'event' && z.state === 'open') || (p.rcvCd && bondNow() - p.rcvCd < 30)) return;
  const a = ageNow(), from = rcvFrom(), L = (RCV_TO[from] || []).map(([to, t]) => [to, t, rcvScore(to)]).sort((x, y) => y[2] - x[2]); if (!L.length) return;
  const [to, t, sc] = L[0], pr = a >= 30 ? (sc >= 0 ? 0.07 : 0) : a >= 20 ? (sc >= 1.5 ? 0.015 : 0) : 0;
  if (R() < pr) { p.rcvCd = bondNow(); const ev = EVENTS.find(e => e.k === 'rcv_mister'); if (ev) spawnEvent(ev, { to, t, old: a >= 30 }); }
}
function rcvAsk(to) {
  const p = S.player; if (!rcvLocked() || p.status !== 'senior' || !myClub()) return 'Serve una squadra';
  if (p.rcv && !p.rcv.done) return 'Sei già in riconversione';
  const opt = (RCV_TO[rcvFrom()] || []).find(x => x[0] === to) || (PG[to] && to !== 'P' && to !== rcvFrom() ? [to, 'Un cambio grande: proviamoci.'] : null); if (!opt) return 'Ruolo non disponibile';
  if (p.rcvAsk && bondNow() - p.rcvAsk < 8) return 'Ne hai parlato da poco con il mister: aspetta qualche settimana';
  p.rcvAsk = bondNow();
  const sc = rcvScore(to), ok = (p.fid || 50) >= 40 && sc + (p.fid - 55) / 15 + (R() - 0.5) * 2 >= -1.5;
  if (!ok) { addMsg('Mister ' + misterName(), 'Ne riparliamo', `«Da ${PG[to].toLowerCase()}? Per ora mi servi dove sei. Lavora, poi vediamo.»`); return 'Il mister per ora dice di no'; }
  rcvStart(to, 'tu'); p.fid = clamp(p.fid + 1, 0, 100);
  addMsg('Mister ' + misterName(), 'Proviamo', `«D'accordo: ti provo da ${PG[to].toLowerCase()}. ${opt[1]} Dieci settimane, poi tiriamo le somme.»`);
  return 'Il mister ti prova da ' + PG[to].toLowerCase();
}
if (typeof EVENTS !== 'undefined') EVENTS.push(
  { k: 'rcv_mister', from: c => 'Mister ' + c.coach, when: () => false, t: (c, d) => d.old ? 'Un ruolo nuovo per la seconda parte di carriera?' : 'Il mister ha un\'idea',
    b: (c, d) => `${d.old ? `«Hai ${ageNow()} anni e il calcio lo leggi meglio di tutti. Le gambe non sono più quelle di dieci anni fa, è normale: ma da ${PG[d.to].toLowerCase()} puoi incidere ancora tanto.»` : `«Ti vedo da ${PG[d.to].toLowerCase()}. Fidati.»`}\n\n${d.t}\n\nSarebbero una decina di settimane per impararla: all'inizio renderai meno, poi si vede.`, def: 0,
    o: [['Ci provo', (c, m) => { rcvStart(m.data.to, 'mister'); return { fid: 4, morale: 1, _r: `Da domani ti alleni da ${PG[m.data.to].toLowerCase()}.` }; }],
        ['No, il mio ruolo è questo', (c, m) => ({ fid: m.data.old ? -2 : -3, morale: 1, _r: 'Il mister annuisce. «Come vuoi. Ma pensaci.»' })]] },
  { k: 'rcv_esito', from: c => 'Mister ' + c.coach, when: () => false, t: 'Il nuovo ruolo: si resta o si torna indietro?',
    b: (c, d) => { const m = myPosMap(), p = S.player, a = Math.round(ovrOf(p.attrs, PG_R[d.to])), b = Math.round(ovrOf(p.attrs, PG_R[d.from])); return `Dieci settimane da ${PG[d.to].toLowerCase()}: adattamento ${Math.round(m[d.to])}/20 (da ${PG[d.from].toLowerCase()} ${Math.round(m[d.from] || 0)}/20). Valutazione: ${a} da ${RUOLO(PG_R[d.to])}, ${b} da ${RUOLO(PG_R[d.from])}. Il mister: «${rcvScore(d.to) >= 0 ? 'Secondo me il tuo futuro è lì.' : 'Non sono convinto: decidi tu.'}»`; }, def: 0,
    o: [[(c, d) => 'Resto ' + PG[d.to].toLowerCase(), (c, m) => { const p = S.player; p.rcv = null; p.rep = clamp(p.rep + 1, 0, 100); return { fid: rcvScore(m.data.to) >= 0 ? 3 : 0, morale: 2, _r: `Da oggi sei un ${PG[m.data.to].toLowerCase()}. Una seconda carriera comincia.` }; }],
        [(c, d) => 'Torno ' + PG[d.from].toLowerCase(), (c, m) => { rcvBack(); return { fid: rcvScore(m.data.to) >= 0 ? -2 : 1, _r: 'Torni nella posizione di sempre. Qualcosa del nuovo ruolo ti resta.' }; }]] }
);
{ const _pe = playerEvents; playerEvents = function () { const r = _pe.apply(this, arguments); try { rcvWeekly(); } catch (e) { } return r; }; }
function rcvRowHTML() {
  const p = S.player, r = p.rcv, from = rcvFrom(), L0 = RCV_TO[from] || [], L = L0.concat(Object.keys(PG).filter(k => k !== from && k !== 'P' && !L0.some(z => z[0] === k)).map(k => [k, 'Un cambio grande: il mister ci deve credere, e servono settimane.']));
  return `<span>Ruolo</span><span>${esc(ROLES[p.ruolo].name)} · <b>${esc(PG[from] || '')}</b>${r && !r.done ? ` <span class="gold">in riconversione da ${esc(PG[r.from].toLowerCase())} (${Math.min(RCV_W, bondNow() - r.at)}/${RCV_W} sett.)</span>` : ''}</span>
    ${p.status === 'senior' && L.length && !(r && !r.done) ? `<span>Cambiare ruolo</span><span><select id="rcvSel" style="width:auto"><optgroup label="Consigliati">${L0.map(([k]) => `<option value="${k}">${esc(PG[k])} (${esc(ROLES[PG_R[k]].name.toLowerCase())})</option>`).join('')}</optgroup><optgroup label="Altri ruoli">${L.slice(L0.length).map(([k]) => `<option value="${k}">${esc(PG[k])} (${esc(ROLES[PG_R[k]].name.toLowerCase())})</option>`).join('')}</optgroup></select> <button id="bRcv">Ne parlo con il mister</button><br><span class="mute" style="font-size:.78rem">${esc(L[0][1])}</span></span>` : ''}
    ${(p.rcvH || []).length ? `<span>I tuoi ruoli</span><span class="mute" style="font-size:.85rem">${p.rcvH.map(h => seasonLabel(h.s) + ': ' + PG[h.from].toLowerCase() + ' → ' + PG[h.to].toLowerCase()).join(' · ')}</span>` : ''}`;
}
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#bRcv'); if (!b) return; const s = document.getElementById('rcvSel'); if (s) { toast(rcvAsk(s.value)); saveLocal(); render(); } });
  document.addEventListener('change', e => { if (e.target && e.target.id === 'rcvSel') { const L = RCV_TO[rcvFrom()] || [], x = L.find(z => z[0] === e.target.value) || [0, 'Un cambio grande: il mister ci deve credere, e servono settimane.']; const n = e.target.parentNode.querySelector('.mute'); if (n) n.textContent = x[1]; } });
}
