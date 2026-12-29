/* Novanta — coppe, playoff, playout e coppe europee (V.0.10.0)
   Regole 2026/27 (FIGC, Lega B, Lega Pro, LND, UEFA), adattate alle dimensioni del nostro mondo:
   - Serie A: retrocedono 18ª, 19ª e 20ª. 1ª-4ª Champions, 5ª Europa League, 6ª Conference; la vincitrice di Coppa Italia va in Europa League.
   - Serie B: 1ª e 2ª promosse, playoff 3ª-8ª (turno preliminare 5ª-8ª e 6ª-7ª, semifinali e finale andata/ritorno; niente playoff se la 3ª ha 14 punti
     sulla 4ª). Retrocedono 18ª, 19ª, 20ª e la perdente del playout 16ª-17ª (non si gioca con più di 4 punti di distacco).
   - Serie C: le 3 vincitrici dei gironi promosse, la quarta dai playoff a 28 squadre (dalla 2ª alla 10ª di ogni girone + vincitrice della Coppa Italia Serie C).
     Retrocedono l'ultima di ogni girone e le perdenti dei playout 16ª-19ª e 17ª-18ª (non si giocano con più di 8 punti di distacco).
   - Serie D: le vincitrici dei gironi promosse in C; i playoff (2ª-5ª, gare secche, senza rigori) valgono per la graduatoria dei ripescaggi.
     Nella realtà retrocedono in 4 per girone: da noi l'Eccellenza ha 12 gironi invece di 28, quindi ne retrocedono 2 (l'ultima e la perdente del playout 16ª-17ª).
   - Eccellenza: le vincitrici dei gironi in D, le seconde (o le vincitrici dei playoff 2ª-5ª) agli spareggi nazionali, la vincitrice della Coppa Italia Dilettanti in D.
   - Promozione, Prima, Seconda, Terza: prime promosse, playoff 2ª-5ª di girone, playout in coda.
   Se promozioni e retrocessioni non tornano, si fanno ripescaggi o retrocessioni aggiuntive, come succede davvero ogni estate. */

/* ---------- forza e nomi (club italiani e stranieri) ---------- */
// club stranieri (nomi di fantasia come quelli italiani), nazione e forza
const FOREIGN = [
  ['Madrid Blanca', 'ESP', 91], ['Manchester Celeste', 'ENG', 90], ['Monaco di Baviera', 'GER', 90], ['Liverpool Rossa', 'ENG', 90], ['Londra Cannonieri', 'ENG', 90], ['Barcellona Blaugrana', 'ESP', 90],
  ['Parigi Rossoblù', 'FRA', 90], ['Londra Blu', 'ENG', 87], ['Madrid Colchonera', 'ESP', 87], ['Leverkusen Farmacisti', 'GER', 86], ['Dortmund Gialloneri', 'GER', 86], ['Newcastle Bianconeri', 'ENG', 86],
  ['Londra Speroni', 'ENG', 83], ['Manchester Rossa', 'ENG', 83], ['Birmingham Villans', 'ENG', 83], ['Lipsia Tori Rossi', 'GER', 83], ['Lisbona Aquile', 'POR', 82], ['Lisbona Leoni', 'POR', 82],
  ['Bilbao Leoni', 'ESP', 82], ['Porto Dragoni', 'POR', 81], ['Principato Biancorosso', 'FRA', 81], ['Marsiglia Focesi', 'FRA', 81], ['Villarreal Sottomarino', 'ESP', 81], ['Francoforte Aquile', 'GER', 81],
  ['Eindhoven Contadini', 'NED', 81], ['Brighton Gabbiani', 'ENG', 81], ['Rotterdam Biancorossa', 'NED', 80], ['Amsterdam Lancieri', 'NED', 80], ['Bruges Nerazzurra', 'BEL', 80], ['Istanbul Giallorossa', 'TUR', 80],
  ['San Sebastián Biancoblù', 'ESP', 80], ['Siviglia Verdiblanca', 'ESP', 80], ['Lilla Mastini', 'FRA', 80], ['Stoccarda Biancorossa', 'GER', 80], ['Nottingham Foresta', 'ENG', 80], ['Istanbul Canarini', 'TUR', 79],
  ['Lione Gones', 'FRA', 79], ['Londra Aquile', 'ENG', 79], ['Nizza Aquilotti', 'FRA', 78], ['Glasgow Biancoverde', 'SCO', 78], ['Lens Sangue e Oro', 'FRA', 78], ['Friburgo Brisgovia', 'GER', 78],
  ['Siviglia Biancorossa', 'ESP', 78], ['Londra Martelli', 'ENG', 78], ['Londra Cottagers', 'ENG', 78], ['Glasgow Blu', 'SCO', 77], ['Pireo Biancorossi', 'GRE', 77], ['Salisburgo Tori', 'AUT', 77],
  ['Donetsk Minatori', 'UKR', 77], ['Braga Arsenalistas', 'POR', 77], ['Istanbul Aquile Nere', 'TUR', 77], ['Wolfsburg Lupi', 'GER', 77], ['Sinsheim Biancoblù', 'GER', 77], ['Valencia Pipistrelli', 'ESP', 77],
  ['Vigo Celesti', 'ESP', 77], ['Strasburgo Biancoblù', 'FRA', 77], ['Rennes Rossonera', 'FRA', 77], ['Zagabria Blu', 'CRO', 76], ['Belgrado Biancorossa', 'SRB', 76], ['Praga Biancorossa', 'CZE', 76],
  ['Bodø Gialli', 'NOR', 76], ['Bruxelles Gialloblù', 'BEL', 76], ['Magonza Carnevale', 'GER', 76], ['Madrid Vallecano', 'ESP', 76], ['Alkmaar Rossa', 'NED', 76], ['Praga Granata', 'CZE', 75],
  ['Berna Gialloneri', 'SUI', 75], ['Copenaghen Leoni', 'DEN', 75], ['Bruxelles Viola', 'BEL', 75], ['Salonicco Bianconeri', 'GRE', 75], ['Genk Minatori', 'BEL', 75], ['Herning Lupi', 'DEN', 74],
  ['Enschede Tukkers', 'NED', 74], ['Budapest Verdebianca', 'HUN', 74], ['Atene Giallonera', 'GRE', 74], ['Atene Trifogli', 'GRE', 74], ['Basilea Rossoblù', 'SUI', 74], ['Graz Neri', 'AUT', 74],
  ['Kiev Bianchi', 'UKR', 74], ['Trebisonda Bordò', 'TUR', 74], ['Heidenheim Biancorossa', 'GER', 74], ['Razgrad Aquile', 'BUL', 73], ['Ağdam Cavalli', 'AZE', 73], ['Vienna Verdebianca', 'AUT', 73],
  ['Malmö Celesti', 'SWE', 73], ['Varsavia Militari', 'POL', 73], ['Plzeň Birrai', 'CZE', 73], ['Tel Aviv Gialli', 'ISR', 72], ['Gand Bufali', 'BEL', 73], ['Utrecht Rossa', 'NED', 73],
  ['Lugano Bianconeri', 'SUI', 72], ['Linz Bianconeri', 'AUT', 72], ['Molde Blu', 'NOR', 72], ['Poznań Ferrovieri', 'POL', 72], ['Bucarest Rossoblù', 'ROU', 72], ['Spalato Bili', 'CRO', 72],
  ['Belgrado Bianconera', 'SRB', 72], ['Pafo Blu', 'CYP', 72], ['Bergen Rossi', 'NOR', 71], ['Białystok Giallorossa', 'POL', 71], ['Bratislava Celesti', 'SVK', 71], ['Fiume Bianchi', 'CRO', 71],
  ['Stoccolma Blu', 'SWE', 71], ['Cluj Ferrovieri', 'ROU', 70], ['Nicosia Verde', 'CYP', 70], ['Edimburgo Granata', 'SCO', 70], ['Aberdeen Dons', 'SCO', 70], ['Göteborg Gialloneri', 'SWE', 70],
  ['Nicosia Gialloblù', 'CYP', 69], ['Celje Gialloblù', 'SLO', 68], ['Lubiana Draghi', 'SLO', 68], ['Dublino Biancoverde', 'IRL', 67], ['Astana Gialloazzurri', 'KAZ', 66], ['Almaty Giallonera', 'KAZ', 66],
  ['Helsinki Biancoblù', 'FIN', 66], ['Mostar Nobili', 'BIH', 65], ['Banja Luka Rossoblù', 'BIH', 65], ['Erevan Arca', 'ARM', 64], ['Reykjavík Vichinghi', 'ISL', 63], ['Larne Invincibili', 'NIR', 62],
  ['Tetovo Rossonera', 'MKD', 62]];
const isF = id => typeof id === 'string';
function cupStr(id) {
  if (isF(id)) return FOREIGN[+id.slice(1)][2];
  if (S.mode === 'coach' && S.coach && S.coach.job && S.coach.job.clubId === id && S.coach.job.team === 'S' && S.coach.job.role === 'capo' && typeof coachTeamStr === 'function') return coachTeamStr();
  return S.clubs[id].str + (S.clubs[id].stadB || 0) * 0.3 + (typeof clubCondMod === 'function' ? clubCondMod(id) : 0);
}
function cupName(id) { return isF(id) ? FOREIGN[+id.slice(1)][0] + ' (' + FOREIGN[+id.slice(1)][1] + ')' : S.clubs[id].name + (S.clubs[id].nat ? ' (' + S.clubs[id].nat + ')' : ''); }
function cupSeed(id) { if (isF(id) || (S.clubs[id] && S.clubs[id].nat)) return 2000 + cupStr(id); const c = S.clubs[id]; return (TIERS.length - c.tier) * 100 + c.str; }

/* ---------- la mia squadra nelle coppe ---------- */
function cupMyClub() {
  if (S.mode === 'coach') { const j = S.coach && S.coach.job; return j && j.team === 'S' ? j.clubId : null; }
  if (S.mode === 'exec') { const j = S.exec && S.exec.job; return j ? j.clubId : null; }
  const p = S.player; return p && p.clubId != null && (p.status === 'senior' || p.callUp) ? p.clubId : null;
}
// una partita giocata dalla mia squadra: risultato, eventuale presenza del giocatore, riga per la posta
function cupMine(o, h, a, gh, ga, leg) {
  const me = cupMyClub(); if (me == null || (h !== me && a !== me)) return;
  const home = h === me, opp = home ? a : h, gf = home ? gh : ga, gs = home ? ga : gh;
  let line = `${o.comp} · ${o.round}${leg ? (leg === 1 ? ' (andata)' : ' (ritorno)') : ''}: ${home ? S.clubs[me].name + ' – ' + cupName(opp) : cupName(opp) + ' – ' + S.clubs[me].name} ${gh}-${ga}`;
  const p = S.player;
  if ((S.mode === 'player' || !S.mode) && p && p.clubId === me) {
    const rec = { season: S.season, week: S.week, comp: o.comp + ' · ' + o.round, opp: cupName(opp), home, gf, ga: gs, played: false, mins: 0, senior: true, g: 0, a: 0, voto: null, why: '', cup: 1 };
    if (p.injury > 0) rec.why = 'infortunato';
    else if (inPerm(wkBond(S.week))) rec.why = 'in permesso';
    else if (p.squal > 0 && o.post) { rec.why = 'squalificato'; p.squal--; }
    else {
      const sc = typeof compOfClub === 'function' && compOfClub(me), g = sc && sc.table[me] ? sc.table[me].g : 0;
      const share = clamp((S.ss.presPS + 1) / (g + 2), 0.08, 0.95) * (o.big ? 1.05 : 0.9);
      if (R() < share) {
        const role = ROLES[p.ruolo];
        rec.played = true; rec.mins = R() < 0.8 ? 90 : rint(20, 70);
        for (let i = 0; i < gf; i++) { const x = R(); if (x < role.gShare * 0.9 * rec.mins / 90) rec.g++; else if (x < (role.gShare * 0.9 + role.aShare) * rec.mins / 90) rec.a++; }
        let v = 6.1 + (gf - gs) * 0.2 + rec.g * 0.8 + rec.a * 0.4 + gauss() * 0.45 + (perf() - 6.2) * 0.5;
        if (p.ruolo === 'P') v += gs === 0 ? 0.5 : -gs * 0.15;
        rec.voto = Math.round(clamp(v, 4.5, 10) * 2) / 2;
        const s = S.ss; s.pres++; s.presPS++; s.min += rec.mins; s.gol += rec.g; s.ass += rec.a; s.voti.push(rec.voto); if (p.status === 'youth') ssAgg(s, rec);
        (s.cupP = s.cupP || {})[o.cup] = 1;
        const cs = S.clubStats[me] || (S.clubStats[me] = { pres: 0, gol: 0, stagioni: [] }); cs.pres++; cs.gol += rec.g;
        p.rep = clamp(p.rep + (rec.voto - 6.3) * 0.03 * (o.big ? 3 : 1.5), 0, 100);
        line += ` — hai giocato${rec.mins < 90 ? ' ' + rec.mins + "'" : ''}, voto ${rec.voto}${rec.g ? ', ' + rec.g + (rec.g > 1 ? ' gol' : ' gol') : ''}${rec.a ? ', ' + rec.a + ' assist' : ''}`;
      } else { rec.why = 'non convocato'; line += ' — non sei sceso in campo'; }
    }
    if (rec.why === 'infortunato') line += ' — eri infortunato';
    if (rec.why === 'squalificato') line += ' — eri squalificato';
    S.myRes.push(rec); if (S.myRes.length > 60) S.myRes.shift();
  }
  const recOut = (S.mode === 'player' || !S.mode) && S.myRes.length && S.myRes[S.myRes.length - 1].cup && S.myRes[S.myRes.length - 1].week === S.week ? S.myRes[S.myRes.length - 1] : null;
  if (S.mode === 'coach' && S.coach && S.coach.team) S.coach.team.morale = clamp(S.coach.team.morale + (gf > gs ? 3 : gf < gs ? -3 : 0), 10, 100);
  if (typeof presCid === 'function' && presCid() === me && o.prize) presBook('pr', gf > gs ? o.prize[0] : gf === gs ? o.prize[1] : 0);
  (S.cupLines = S.cupLines || []).push(line);
  return recOut;
}
function cupFlush(title) {
  const L = S.cupLines; S.cupLines = [];
  if (!L || !L.length) return;
  const me = cupMyClub(); if (me == null) return;
  addMsg('Segreteria — ' + S.clubs[me].name, title || 'Coppe', L.join('\n'));
}

/* ---------- una partita e un turno a eliminazione diretta ---------- */
function cupGame(h, a, o, leg) {
  const sh = cupStr(h), sa = cupStr(a), me = cupMyClub();
  let g, M = null;
  if (me != null && (h === me || a === me) && typeof lmCupGame === 'function') { const x = lmCupGame(h, a, o, leg, sh, sa); g = x.g; M = x.M; }   // la tua partita: minuto per minuto, da guardare in 2D
  else if (o.neutral) { const d = (sh - sa) / 9; g = [poisson(clamp(1.27 + 0.5 * d, 0.15, 6)), poisson(clamp(1.27 - 0.5 * d, 0.15, 6))]; }
  else g = simMatch(sh, sa);
  if (typeof clubPlayed === 'function') { clubPlayed(h, g[0], g[1]); clubPlayed(a, g[1], g[0]); }
  if (!M && typeof psMatch === 'function') { psMatch(h, g[0], g[1]); psMatch(a, g[1], g[0]); }
  const rec = cupMine(o, h, a, g[0], g[1], leg);
  if (M) lmCupBuild(h, a, o, leg, M, rec);
  return g;
}
// a = squadra meglio piazzata (o testa di serie): gioca il ritorno (o la gara secca) in casa
function koTie(a, b, o) {
  const res = []; let ga = 0, gb = 0;
  o.tieA = a; o.tieB = b; o.tiePrev = [0, 0];
  if (o.legs === 2) {
    const k1 = koKey(o, a, b), pre = o.useL1 && S.cupL1 && S.cupL1[k1];   // V.0.27.3: l'andata giocata davvero la settimana prima
    if (pre) delete S.cupL1[k1];
    const g1 = pre || cupGame(b, a, o, 1); gb += g1[0]; ga += g1[1]; res.push([b, a, g1[0], g1[1]]);
    o.tiePrev = [ga, gb];
    const g2 = cupGame(a, b, o, 2); ga += g2[0]; gb += g2[1]; res.push([a, b, g2[0], g2[1]]);
  } else {
    const h = o.neutral || o.drawHome ? (R() < 0.5 ? a : b) : a, x = h === a ? b : a;
    const g = cupGame(h, x, o, 0); if (h === a) { ga += g[0]; gb += g[1]; } else { gb += g[0]; ga += g[1]; } res.push([h, x, g[0], g[1]]);
  }
  let w = ga > gb ? a : gb > ga ? b : null, how = '';
  if (w == null) {
    if (o.tie === 'better') { w = a; how = 'per il miglior piazzamento'; }
    else {
      const d = (cupStr(a) - cupStr(b)) / 9, ea = poisson(clamp(0.33 + 0.12 * d, 0.05, 1.5)), eb = poisson(clamp(0.33 - 0.12 * d, 0.05, 1.5));
      if (ea !== eb) { w = ea > eb ? a : b; how = 'ai supplementari'; }
      else if (o.tie === 'etbetter') { w = a; how = 'dopo i supplementari, per il miglior piazzamento'; }
      else { w = R() < 0.5 + clamp(d * 0.04, -0.12, 0.12) ? a : b; how = 'ai rigori'; }
    }
    const me = cupMyClub();
    if (how && me != null && (a === me || b === me) && S.cupLines && S.cupLines.length) S.cupLines[S.cupLines.length - 1] += ` · passa ${cupName(w)} ${how}`;
  }
  if (S.weekMatches) S.weekMatches.forEach(L => { const r = L.cupRef; if (r && r.a === a && r.b === b && r.cup === o.cup && L.week === S.week) r.wOld = w; });
  if (S.lastMatch && S.lastMatch.cupRef && S.lastMatch.cupRef.a === a && S.lastMatch.cupRef.b === b) S.lastMatch.cupRef.wOld = w;
  return { w, l: w === a ? b : a, res, how, agg: [ga, gb] };
}
function koKey(o, a, b) { return (o.cup || o.comp) + '|' + a + '|' + b; }
// V.0.27.3: andata e ritorno in due settimane diverse. Prima si giocano le andate (risultati salvati), al ritorno si chiude il turno
function koPairing(list, seeded) {
  const l = list.slice(), pairs = [];
  if (!seeded) shuffle(l);
  while (l.length > 1) { let a = l.shift(), b = l.pop(); if (!seeded && cupSeed(b) > cupSeed(a)) [a, b] = [b, a]; pairs.push([a, b]); }
  return { pairs, left: l };
}
function koFirstLegs(pairs, o) {
  S.cupL1 = S.cupL1 || {};
  pairs.forEach(([a, b]) => { o.tieA = a; o.tieB = b; o.tiePrev = [0, 0]; S.cupL1[koKey(o, a, b)] = cupGame(b, a, o, 1); });
}
function koPairs(list, o, seeded) {
  // list ordinata dalla migliore: 1ª contro ultima, 2ª contro penultima...
  const l = list.slice(), out = [], wins = [], pairs = [];
  if (!seeded) shuffle(l);
  while (l.length > 1) {
    let a = l.shift(), b = l.pop();
    if (!seeded && cupSeed(b) > cupSeed(a)) [a, b] = [b, a];
    pairs.push([a, b]);
  }
  cupDrawNote(o, pairs, seeded);   // V.0.37.0: il sorteggio, prima delle partite
  pairs.forEach(([a, b]) => { const t = koTie(a, b, o); out.push(t); wins.push(t.w); });
  if (l.length) wins.push(l[0]);
  return { ties: out, wins };
}

/* ---------- coppe nazionali a eliminazione diretta ---------- */
function roundName(n) { return n <= 2 ? 'Finale' : n <= 4 ? 'Semifinali' : n <= 8 ? 'Quarti di finale' : n <= 16 ? 'Ottavi di finale' : n <= 32 ? 'Sedicesimi' : n <= 64 ? 'Trentaduesimi' : 'Primo turno'; }
function mkCup(id, name, teams, sched, extra) {
  // sched: [{w:[week] o [andata, ritorno], to, legs, neutral, enter:[ids]}]
  return Object.assign({ id, name, alive: teams.slice(), teams: teams.slice(), sched, r: 0, ties: [], log: [], winner: null, runner: null, tie: 'pens' }, extra || {});
}
function cupRoundStart(cup) {
  const rd = cup.sched[cup.r];
  if (rd.enter) cup.alive = cup.alive.concat(rd.enter.filter(x => !cup.alive.includes(x)));
  if (rd.from) cup.alive = rd.from.map(cid => { const c = S.cups.list.find(x => x.id === cid); return c && c.winner; }).filter(x => x != null);
  const n = cup.alive.length, to = clamp(rd.to, Math.ceil(n / 2), n);
  const nMatch = Math.max(0, n - to);
  const sorted = cup.alive.slice().sort((a, b) => cupSeed(b) - cupSeed(a));
  const playing = sorted.slice(n - 2 * nMatch), bye = sorted.slice(0, n - 2 * nMatch);
  return { rd, playing, bye, name: rd.name || (bye.length ? (n > 64 ? 'Turno preliminare' : 'Primo turno') : roundName(n)) };
}
function cupWeekOne(cup) {
  if (cup.winner != null || cup.r >= cup.sched.length) return;
  const rd = cup.sched[cup.r];
  const mkO = cur => ({ comp: cup.name, round: cur.name, cup: cup.id, legs: rd.legs || 1, neutral: !!rd.neutral, tie: cup.tie, big: cup.big, prize: cup.prize, drawHome: cup.drawHome });
  // V.0.57.0: il sorteggio si fa una o due settimane prima del turno (se il turno prima è già finito), non nella settimana della partita
  if (!cup.cur && !rd.from && rd.w[0] > S.week && rd.w[0] - S.week <= 2) { const cur = cupRoundStart(cup); cur.early = 1; cur.pre = koPairing(cur.playing, !!cup.seeded); cup.cur = cur; cupDrawNote(mkO(cur), cur.pre.pairs, !!cup.seeded); return; }
  if (!rd.w.includes(S.week)) return;
  if (rd.w[0] === S.week && !(cup.cur && cup.cur.early)) cup.cur = cupRoundStart(cup);
  const cur = cup.cur; if (!cur) return;
  const o = mkO(cur);
  if (rd.legs === 2 && S.week === rd.w[0]) { cur.pr = cur.pre || koPairing(cur.playing, !!cup.seeded); if (!cur.pre) cupDrawNote(o, cur.pr.pairs, !!cup.seeded); koFirstLegs(cur.pr.pairs, o); return; }   // V.0.27.3: l'andata
  let kp;
  if (rd.legs === 2 && cur.pr) { o.useL1 = 1; const ties = cur.pr.pairs.map(([a, b]) => koTie(a, b, o)); kp = { ties, wins: ties.map(t => t.w).concat(cur.pr.left) }; }
  else if (cur.pre) { const ties = cur.pre.pairs.map(([a, b]) => koTie(a, b, o)); kp = { ties, wins: ties.map(t => t.w).concat(cur.pre.left) }; }
  else kp = koPairs(cur.playing, o, !!cup.seeded);
  cup.log.push({ n: cur.name, w: S.week, t: kp.ties.map(t => [t.res.map(x => x.slice()), t.w, t.how]) });
  cup.alive = cur.bye.concat(kp.wins);
  cup.r++; cup.cur = null;
  if (cup.alive.length === 1 && !cup.sched.slice(cup.r).some(r => r.enter || r.from)) cupWon(cup, kp.ties[kp.ties.length - 1]);
}
function cupWon(cup, final) {
  cup.winner = cup.alive[0]; cup.runner = final ? final.l : null;
  if (typeof pcTrophy === 'function') pcTrophy(cup.winner, cup.name, 2);
  const w = cup.winner;
  if (!isF(w)) {
    const c = S.clubs[w]; (c.pal = c.pal || []).push({ s: S.season, t: cup.name }); if (c.pal.length > 12) c.pal.shift();
  }
  const me = cupMyClub();
  if (me != null && me === w) {
    const p = S.player;
    if ((S.mode === 'player' || !S.mode) && p && S.ss.cupP && S.ss.cupP[cup.id]) { p.trofei.push(seasonLabel(S.season) + ' — ' + cup.name + ' (' + S.clubs[w].name + ')'); p.rep = clamp(p.rep + (cup.big ? 6 : 2), 0, 100); }
    if (S.mode === 'coach' && S.coach) S.coach.rep = clamp(S.coach.rep + (cup.big ? 6 : 2), 0, 100);
    if (S.mode === 'exec' && S.exec) S.exec.rep = clamp(S.exec.rep + (cup.big ? 4 : 1.5), 0, 100);
    if (S.cupLines) S.cupLines.push(`🏆 ${S.clubs[w].name} vince ${cup.name}!`);
  }
  const mt = me != null ? S.clubs[me].tier : (S.player && S.player.clubId != null ? S.clubs[S.player.clubId].tier : null);
  if (cup.news && (cup.tn == null || cup.tn === mt)) addMsg('Notizie', cup.name + ': vince ' + cupName(w), `${cupName(w)} vince ${cup.name} ${seasonLabel(S.season)}${cup.runner != null ? ', in finale contro ' + cupName(cup.runner) : ''}.`);
}

/* ---------- coppe europee: fase campionato a 36 e eliminazione diretta ---------- */
const EURO = [
  { id: 'UCL', name: 'Champions League', n: 8, lw: [3, 5, 7, 10, 12, 15, 20, 22], ko: [[24, 26], [28, 29], [32, 33], [35, 36], [39]], prize: [2.1e6, 0.7e6], part: 18.6e6, fr: [0, 48], nF: 32 },
  { id: 'UEL', name: 'Europa League', n: 8, lw: [3, 5, 7, 10, 12, 15, 20, 22], ko: [[24, 26], [28, 29], [32, 33], [35, 36], [38]], prize: [0.45e6, 0.15e6], part: 4.3e6, fr: [14, 85], nF: 34 },
  { id: 'UECL', name: 'Conference League', n: 6, lw: [4, 6, 8, 11, 13, 16], ko: [[24, 26], [28, 29], [32, 33], [35, 36], [38]], prize: [0.4e6, 0.13e6], part: 3.2e6, fr: [35, 200], nF: 35 }];
function euroBuild(q) {
  const used = new Set(), out = [], fx = typeof fxEuroTeams === 'function' ? fxEuroTeams() : { UCL: [], UEL: [], UECL: [] };
  const modeled = new Set(S.clubs.filter(c => c.nat).map(c => c.nat));
  const rest = FOREIGN.map((f, i) => i).filter(i => !modeled.has(FOREIGN[i][1]));     // gli altri paesi (Belgio, Scozia, Turchia...)
  const small = typeof fxEuroSmall === 'function' ? fxEuroSmall() : []; let spill = [];   // V.0.145.0: chi non entra in una coppa piena scende in quella dopo
  EURO.forEach(E => {
    const all = [...new Set((q[E.id] || []).filter(id => S.clubs[id]).concat(fx[E.id], spill))], ita = all.slice(0, 36); spill = all.slice(36); if (E.id !== 'UCL') while (ita.length < 36 && small.length) { const x = small.shift(); if (!ita.includes(x)) ita.push(x); }   // V.0.24.0: con tanti paesi, oltre 36 restano fuori i più deboli
    const need = 36 - ita.length, take = [];
    if (modeled.size) { for (const i of rest) { if (take.length >= need) break; if (!used.has(i)) take.push(i); } }
    else {
      const pool = FOREIGN.map((f, i) => i).filter(i => i >= E.fr[0] && i < E.fr[1] && !used.has(i));
      if (E.id === 'UCL') pool.slice(0, 10).forEach(i => take.push(i));
      shuffle(pool.filter(i => !take.includes(i))).forEach(i => { if (take.length < need) take.push(i); });
    }
    take.forEach(i => used.add(i));
    const teams = ita.concat(take.map(i => 'f' + i)), table = {};
    teams.forEach(t => table[t] = { g: 0, v: 0, n: 0, p: 0, gf: 0, gs: 0, pt: 0 });
    out.push({ id: E.id, name: E.name, teams, table, met: {}, lw: E.lw, ko: E.ko, md: 0, phase: 'lega', alive: null, ties: [], log: [], winner: null, prize: E.prize, part: E.part, big: true, ita });
    const me = cupMyClub();
    if (me != null && ita.includes(me) && typeof presCid === 'function' && presCid() === me) presBook('pr', E.part);
  });
  return out;
}
function nation(id) { return isF(id) ? FOREIGN[+id.slice(1)][1] : (S.clubs[id] && S.clubs[id].nat) || 'ITA'; }
function euroWeek(e) {
  if (e.winner != null) return;
  const o = { comp: e.name, cup: e.id, big: true, prize: e.prize, tie: 'pens', euro: true };
  const md = e.lw.indexOf(S.week);
  if (md >= 0) {
    // giornata della fase campionato: accoppiamenti senza ripetizioni e senza derby nazionali
    let best = null;
    for (let tr = 0; tr < 40 && !best; tr++) {
      const l = shuffle(e.teams.slice()), pr = []; let ok = true;
      while (l.length) {
        const a = l.shift(); let j = l.findIndex(b => !e.met[a + '|' + b] && nation(a) !== nation(b));
        if (j < 0) { ok = false; j = 0; }
        pr.push([a, l.splice(j, 1)[0]]);
      }
      if (ok || tr === 39) best = pr;
    }
    o.round = 'Fase campionato, ' + (md + 1) + 'ª giornata'; o.lp = true; o.tieA = null;
    const rows = [];
    best.forEach(([a, b]) => {
      e.met[a + '|' + b] = e.met[b + '|' + a] = 1;
      const [ga, gb] = cupGame(a, b, o, 0), ta = e.table[a], tb = e.table[b];
      ta.g++; tb.g++; ta.gf += ga; ta.gs += gb; tb.gf += gb; tb.gs += ga;
      if (ga > gb) { ta.v++; tb.p++; ta.pt += 3; } else if (gb > ga) { tb.v++; ta.p++; tb.pt += 3; } else { ta.n++; tb.n++; ta.pt++; tb.pt++; }
      if (!isF(a) || !isF(b)) rows.push([a, b, ga, gb]);
    });
    e.log.push({ n: o.round, w: S.week, t: rows.map(r => [[r], null, '']) });
    if (md === e.lw.length - 1) {
      const t = euroTable(e);
      e.alive = { top: t.slice(0, 8).map(r => r.id), po: t.slice(8, 24).map(r => r.id) };
      e.phase = 'ko'; e.kr = 0; e.met = {};
      const me = cupMyClub();
      if (me != null && e.teams.includes(me)) {
        const pos = t.findIndex(r => r.id === me) + 1;
        (S.cupLines = S.cupLines || []).push(`${e.name}: fase campionato chiusa al ${pos}° posto` + (pos <= 8 ? ' — qualificati direttamente agli ottavi!' : pos <= 24 ? ' — si va agli spareggi per gli ottavi.' : ' — eliminati.'));
      }
    }
    return;
  }
  if (e.phase !== 'ko') return;
  o.lp = false;
  const kw = e.ko[e.kr]; if (!kw || !kw.includes(S.week)) return;
  o.legs = kw.length; o.neutral = kw.length === 1;
  const names = ['Spareggi', 'Ottavi di finale', 'Quarti di finale', 'Semifinali', 'Finale'];
  o.round = names[e.kr];
  let pairs = e.kp || [];
  if (!pairs.length) {
    if (e.kr === 0) { const p = e.alive.po; for (let i = 0; i < 8; i++) pairs.push([p[i], p[15 - i]]); }
    else if (e.kr === 1) { const t = e.alive.top, w = e.alive.cur; for (let i = 0; i < 8; i++) pairs.push([t[i], w[7 - i]]); }
    else { const l = shuffle(e.alive.cur.slice()); for (let i = 0; i < l.length; i += 2) pairs.push(cupSeed(l[i]) >= cupSeed(l[i + 1]) ? [l[i], l[i + 1]] : [l[i + 1], l[i]]); }
    cupDrawNote(o, pairs, e.kr <= 1);
  }
  if (kw.length === 2 && S.week === kw[0]) { e.kp = pairs; koFirstLegs(pairs, o); return; }   // V.0.27.3: l'andata, la settimana prima del ritorno
  e.kp = null; if (kw.length === 2) o.useL1 = 1;
  const ties = pairs.map(([a, b]) => koTie(a, b, o));
  e.log.push({ n: o.round, w: S.week, t: ties.filter(t => !isF(t.w) || !isF(t.l)).map(t => [t.res, t.w, t.how]) });
  e.alive.cur = ties.map(t => t.w);
  e.kr++;
  if (e.alive.cur.length === 1) { e.alive = [e.alive.cur[0]]; cupWonEuro(e, ties[0]); }
}
function cupWonEuro(e, fin) {
  e.winner = fin.w; e.runner = fin.l;
  if (typeof pcTrophy === 'function') pcTrophy(e.winner, e.name, 3);
  if (!isF(fin.w)) { const c = S.clubs[fin.w]; (c.pal = c.pal || []).push({ s: S.season, t: e.name }); }
  const me = cupMyClub();
  if (me != null && me === fin.w) {
    const p = S.player;
    if ((S.mode === 'player' || !S.mode) && p && S.ss.cupP && S.ss.cupP[e.id]) { p.trofei.push(seasonLabel(S.season) + ' — ' + e.name + ' (' + S.clubs[me].name + ')'); p.rep = clamp(p.rep + 10, 0, 100); }
    if (S.mode === 'coach' && S.coach) S.coach.rep = clamp(S.coach.rep + 10, 0, 100);
    if (S.mode === 'exec' && S.exec) S.exec.rep = clamp(S.exec.rep + 6, 0, 100);
    (S.cupLines = S.cupLines || []).push(`🏆 ${S.clubs[me].name} vince la ${e.name}!`);
  }
  if (!isF(fin.w) || !isF(fin.l)) addMsg('Notizie', `${e.name}: vince ${cupName(fin.w)}`, `Finale di ${e.name} ${seasonLabel(S.season)}: ${cupName(fin.w)} batte ${cupName(fin.l)}${fin.how ? ' ' + fin.how : ''}.`);
}
function euroAlive(e, id) {
  if (e.winner != null) return e.winner === id;
  if (e.phase === 'lega') return true;
  const a = e.alive; if (!a) return false;
  if (e.kr === 0) return a.top.includes(id) || a.po.includes(id);
  return (a.cur || []).includes(id) || (e.kr === 1 && a.top.includes(id));
}
function euroTable(e) {
  return Object.entries(e.table).map(([id, r]) => Object.assign({ id: isNaN(+id) ? id : +id }, r)).sort((a, b) => b.pt - a.pt || (b.gf - b.gs) - (a.gf - a.gs) || b.gf - a.gf);
}

/* ---------- costruzione delle coppe della stagione ---------- */
function prevRank(ti) {
  // classifica dell'anno scorso nella categoria (se c'è), altrimenti per forza
  return itc().filter(c => c.tier === ti).map(c => { const h = (c.hist || []).find(x => x.s === S.season - 1 && x.t === ti); return { id: c.id, k: h ? h.p : 99, s: c.str }; })
    .sort((a, b) => a.k - b.k || b.s - a.s).map(x => x.id);
}
function buildCups() {
  const L = [], by = ti => itc().filter(c => c.tier === ti).map(c => c.id);
  const A = prevRank(0), B = by(1), C = by(2).sort((a, b) => S.clubs[b].str - S.clubs[a].str);
  // Coppa Italia: 20 di A, 20 di B, 4 di C; le prime 8 di A entrano agli ottavi
  const ci = A.slice(8).concat(B, C.slice(0, 4));
  L.push(mkCup('CI', 'Coppa Italia', ci, [{ w: [2], to: 32 }, { w: [3], to: 16 }, { w: [14], to: 8 }, { w: [19], to: 8, enter: A.slice(0, 8), name: 'Ottavi di finale' }, { w: [23], to: 4 },
    { w: [28, 33], to: 2, legs: 2 }, { w: [37], to: 1, neutral: true }], { big: true, news: true, seeded: true, prize: [0.6e6, 0] }));
  L.push(mkCup('CIC', 'Coppa Italia Serie C', C.slice(4), [{ w: [2], to: 32 }, { w: [9], to: 16 }, { w: [15], to: 8 }, { w: [20], to: 4 }, { w: [24, 26], to: 2, legs: 2 }, { w: [30, 33], to: 1, legs: 2 }], { news: true, drawHome: true, tn: 2 }));
  L.push(mkCup('CID', 'Coppa Italia Serie D', by(3), [{ w: [2], to: 128 }, { w: [6], to: 64 }, { w: [10], to: 32 }, { w: [14], to: 16 }, { w: [19], to: 8 }, { w: [23], to: 4 }, { w: [28], to: 2 }, { w: [35], to: 1, neutral: true }], { news: true, drawHome: true, tn: 3 }));
  // Coppa Italia Dilettanti: fase regionale (un tabellone per girone di Eccellenza) e fase nazionale tra le vincitrici
  const eg = TIERS[4].gironi, reg = [];
  for (let g = 0; g < eg; g++) {
    const t = itc().filter(c => c.tier === 4 && c.girone === g).map(c => c.id); if (t.length < 2) continue;
    reg.push('CIE' + g);
    L.push(mkCup('CIE' + g, 'Coppa Italia Eccellenza — fase regionale ' + GIRONI[g], t, [{ w: [2], to: 8 }, { w: [7], to: 4 }, { w: [12], to: 2 }, { w: [16], to: 1, neutral: true }], { drawHome: true, sub: 1 }));
  }
  L.push(mkCup('CIDil', 'Coppa Italia Dilettanti', [], [{ w: [21], to: 8, from: reg, name: 'Fase nazionale, primo turno' }, { w: [25], to: 4 }, { w: [29, 31], to: 2, legs: 2 }, { w: [34], to: 1, neutral: true }], { news: true, tn: 4 }));
  [[5, 'Coppa Italia Promozione'], [6, 'Coppa Prima Categoria'], [7, 'Coppa Seconda Categoria'], [8, 'Coppa Terza Categoria']].forEach(([ti, nm]) => {
    const t = by(ti); if (t.length < 4) return;
    const k = Math.ceil(Math.log2(t.length)), ws = [3, 8, 13, 19, 24, 28, 32, 36].slice(-k), sched = [];
    for (let i = 0; i < k; i++) sched.push({ w: [ws[i]], to: Math.pow(2, k - 1 - i), neutral: i === k - 1 });
    L.push(mkCup('CT' + ti, nm, t, sched, { drawHome: true }));
  });
  // Supercoppa Italiana a 4 (dicembre/gennaio, in campo neutro)
  const sq = (S.superQ || A.slice(0, 4)).filter(id => S.clubs[id] && S.clubs[id].tier === 0);
  if (sq.length === 4) L.push(mkCup('SCI', 'Supercoppa Italiana', [sq[0], sq[3], sq[1], sq[2]], [{ w: [17], to: 2, neutral: true, name: 'Semifinali' }, { w: [18], to: 1, neutral: true }], { big: true, news: true, seeded: true, prize: [1.5e6, 0] }));
  const q = S.euroQ || { UCL: A.slice(0, 4), UEL: A.slice(4, 6), UECL: A.slice(6, 7) };
  S.cups = { season: S.season, list: L, euro: euroBuild(q) };
  S.cupWin = {};
}
function cupWeek() {
  if (!S || !S.clubs) return;
  if (!S.cups || S.cups.season !== S.season) {
    if (S.week <= 2) buildCups();
    else { S.cups = { season: S.season, list: [], euro: [], late: 1 }; S.cupWin = {}; }   // partita caricata a stagione in corso: le coppe partono dalla prossima
  }
  S.cupLines = [];
  postQRelease();
  if (S.week > END_WEEK) return;
  S.cups.list.forEach(c => { cupWeekOne(c); if (c.winner != null) S.cupWin[c.id] = { w: c.winner, r: c.runner }; });
  S.cups.euro.forEach(euroWeek);
  cupFlush('Coppe · settimana ' + S.week);
}
function cupOf(cid) {
  if (!S.cups || S.cups.season !== S.season) return [];
  const all = S.cups.list.concat(S.cups.euro);
  return all.filter(c => c.teams.includes(cid) || (c.sched && c.sched.some(r => r.enter && r.enter.includes(cid))) || (c.log && c.log.some(l => l.t.some(t => t[0].some(m => m[0] === cid || m[1] === cid)))));
}
// qualificazioni europee e Supercoppa (dalla classifica finale di Serie A e dalla Coppa Italia)
function euroQualify(tabA) {
  if (!tabA || !tabA.length) return;
  const ord = tabA.map(r => r.id), ci = S.cupWin && S.cupWin.CI;
  const q = { UCL: ord.slice(0, 4), UEL: [], UECL: [] }, taken = new Set(q.UCL);
  if (ci && S.clubs[ci.w] && S.clubs[ci.w].tier === 0 && !taken.has(ci.w)) { q.UEL.push(ci.w); taken.add(ci.w); }
  ord.forEach(id => { if (taken.has(id)) return; if (q.UEL.length < 2) { q.UEL.push(id); taken.add(id); } else if (q.UECL.length < 1) { q.UECL.push(id); taken.add(id); } });
  S.euroQ = q;
  const sq = [ord[0], ord[1]]; if (ci) { [ci.w, ci.r].forEach(x => { if (x != null && !sq.includes(x) && S.clubs[x] && S.clubs[x].tier === 0) sq.push(x); }); }
  ord.forEach(id => { if (sq.length < 4 && !sq.includes(id)) sq.push(id); });
  S.superQ = sq.slice(0, 4);
}

/* ---------- promozioni e retrocessioni con playoff e playout ---------- */
// posizioni dal fondo: -1 = ultima
const DN = [
  { direct: [-1, -2, -3] },                                        // Serie A
  { direct: [-1, -2, -3], pl: [[-5, -4]], gap: 4, legs: 2 },        // Serie B: 16ª-17ª
  { direct: [-1], pl: [[-5, -2], [-4, -3]], gap: 8, legs: 2 },      // Serie C: 16ª-19ª, 17ª-18ª
  { direct: [-1], pl: [[-3, -2]], gap: 7, legs: 1 },                // Serie D: ultima + playout 16ª-17ª
  { pl: [[-2, -1]], gap: 7, legs: 1 },                              // Eccellenza: playout 15ª-16ª
  { pl: [[-2, -1]], gap: 7, legs: 1 },                              // Promozione
  { direct: [-1], pl: [[-3, -2]], gap: 7, legs: 1 },                // Prima
  { direct: [-1], pl: [[-3, -2]], gap: 7, legs: 1 },                // Seconda
  null];                                                            // Terza: non si retrocede
const UP = [null, { po: 'B' }, { po: 'C' }, { po: 'D' }, { po: 'ECC' }, { po: 'GIR', pair: true }, { po: 'GIR' }, { po: 'GIR', pair: true }, { po: 'GIR' }];   // V.0.108.0: in Seconda spareggio tra le vincitrici dei playoff (160 gironi sopra i 96 di Prima)
const ppg = r => r.pt / Math.max(1, r.g);
function postLine(s) { (S.postLines = S.postLines || []).push(s); }
function postDown(ti, tabs, rel, notes) {
  const R_ = DN[ti]; if (!R_) return;
  const lowName = TIERS[ti + 1].name;
  tabs.forEach(tb => {
    const n = tb.length, at = k => tb[(k > 0 ? k : n + 1 + k) - 1];
    if (n < 8) return;
    (R_.direct || []).forEach(k => { const r = at(k); rel.push(r.id); notes[r.id] = 'Retrocessa in ' + lowName; });
    (R_.pl || []).forEach(([x, y]) => {
      const A = at(x), B = at(y), gap = A.pt - B.pt, nm = 'Playout ' + TIERS[ti].name;
      if (gap > R_.gap) { rel.push(B.id); notes[B.id] = 'Retrocessa in ' + lowName + ` (playout non disputato: ${gap} punti di distacco)`; notes[A.id] = notes[A.id] || 'Salva senza playout'; return; }
      const t = koTie(A.id, B.id, { comp: nm, round: (n + 1 + x) + 'ª contro ' + (n + 1 + y) + 'ª', legs: R_.legs, tie: R_.legs === 2 ? 'better' : 'etbetter', post: 1 });
      rel.push(t.l); notes[t.l] = 'Retrocessa in ' + lowName + ' dopo il playout'; notes[t.w] = 'Salva ai playout';
    });
  });
}
function girPO(tb, gapSkip, nm, notes, legs) {
  // playoff di girone 2ª-5ª: semifinali 2ª-5ª e 3ª-4ª, finale in casa della meglio piazzata; parità → migliore piazzamento
  if (tb.length < 6) return { w: tb[1] && tb[1].id, l: [] };
  if (tb[1].pt - tb[2].pt >= gapSkip) { notes[tb[1].id] = 'Playoff non disputati: vince la 2ª con ' + (tb[1].pt - tb[2].pt) + ' punti di vantaggio'; return { w: tb[1].id, l: [] }; }
  const o = { comp: nm, legs: 1, tie: 'etbetter', post: 1 };
  o.round = 'semifinale'; const s1 = koTie(tb[1].id, tb[4].id, o), s2 = koTie(tb[2].id, tb[3].id, o);
  const rank = id => tb.findIndex(r => r.id === id);
  const [a, b] = rank(s1.w) < rank(s2.w) ? [s1.w, s2.w] : [s2.w, s1.w];
  o.round = 'finale'; const f = koTie(a, b, o);
  return { w: f.w, l: [f.l, s1.l, s2.l] };
}
function postUp(ti, tabs, prom, rep, notes) {
  const R_ = UP[ti]; if (!R_) return;
  const upName = TIERS[ti - 1].name, nm = 'Playoff ' + TIERS[ti].name;
  const pro = (id, why) => { if (prom.includes(id)) return; prom.push(id); notes[id] = why; };
  if (R_.po === 'B') {
    const tb = tabs[0]; if (!tb || tb.length < 8) return;
    pro(tb[0].id, 'Promossa in ' + upName + ' (1ª)'); pro(tb[1].id, 'Promossa in ' + upName + ' (2ª)');
    if (tb[2].pt - tb[3].pt >= 14) { pro(tb[2].id, 'Promossa in ' + upName + ' senza playoff (14 punti sulla 4ª)'); return; }
    const o = { comp: nm, legs: 1, tie: 'etbetter', post: 1, big: true };
    o.round = 'turno preliminare'; const p1 = koTie(tb[4].id, tb[7].id, o), p2 = koTie(tb[5].id, tb[6].id, o);
    o.round = 'semifinale'; o.legs = 2; o.tie = 'better'; const s1 = koTie(tb[2].id, p2.w, o), s2 = koTie(tb[3].id, p1.w, o);
    const rk = id => tb.findIndex(r => r.id === id); const [a, b] = rk(s1.w) < rk(s2.w) ? [s1.w, s2.w] : [s2.w, s1.w];
    o.round = 'finale'; const f = koTie(a, b, o);
    pro(f.w, 'Promossa in ' + upName + ' vincendo i playoff'); notes[f.l] = notes[f.l] || 'Finale playoff persa';
    rep.push(f.l, s1.l, s2.l);
    postLine(`${nm}: promossa ${S.clubs[f.w].name} (finale contro ${S.clubs[f.l].name}).`);
    return;
  }
  // tutti gli altri: le prime dei gironi salgono
  tabs.forEach(tb => { if (tb.length) pro(tb[0].id, 'Promossa in ' + upName + ' (1ª nel girone)'); });
  if (R_.po === 'C') {
    const cw = S.cupWin && S.cupWin.CIC && S.cupWin.CIC.w, posOf = id => { for (const tb of tabs) { const i = tb.findIndex(r => r.id === id); if (i >= 0) return { i, r: tb[i] }; } return null; };
    const seed = id => { const p = posOf(id); return p ? p.i * 10 - ppg(p.r) : 999; };
    const o = { comp: nm, legs: 1, tie: 'better', post: 1, big: true };
    const nat1 = [], seconds = [];
    tabs.forEach(tb => {
      if (tb.length < 12) return;
      seconds.push(tb[1].id); nat1.push(tb[2].id);
      let gp = tb.slice(3, 10).map(r => r.id); if (cw != null && gp.includes(cw)) { gp = gp.filter(x => x !== cw).concat(tb[10].id); }
      // 1° turno di girone: 5ª-10ª, 6ª-9ª, 7ª-8ª; 2° turno: la 4ª contro la peggiore delle vincenti
      o.round = 'primo turno del girone'; const r1 = [koTie(gp[1], gp[6], o), koTie(gp[2], gp[5], o), koTie(gp[3], gp[4], o)].map(t => t.w).sort((a, b) => seed(a) - seed(b));
      o.round = 'secondo turno del girone'; const t1 = koTie(gp[0], r1[2], o), t2 = koTie(r1[0], r1[1], o);
      nat1.push(t1.w, t2.w); rep.push(t1.l, t2.l);
    });
    if (cw != null && S.clubs[cw] && S.clubs[cw].tier === 2 && !prom.includes(cw) && !nat1.includes(cw) && !seconds.includes(cw)) { nat1.push(cw); notes[cw] = 'Ai playoff da vincitrice della Coppa Italia Serie C'; }
    o.legs = 2; o.round = 'primo turno nazionale';
    const k1 = koPairs(nat1.sort((a, b) => seed(a) - seed(b)), o, true);
    o.round = 'secondo turno nazionale';
    const k2 = koPairs(seconds.concat(k1.wins).sort((a, b) => seed(a) - seed(b)), o, true);
    o.round = 'semifinale'; const k3 = koPairs(k2.wins.sort((a, b) => seed(a) - seed(b)), o, true);
    o.round = 'finale'; o.tie = 'pens'; const k4 = koPairs(k3.wins.sort((a, b) => seed(a) - seed(b)), o, true);
    const w = k4.wins[0];
    if (w != null) { pro(w, 'Promossa in ' + upName + ' vincendo i playoff'); const fl = k4.ties[0] && k4.ties[0].l; if (fl != null) { rep.push(fl); notes[fl] = notes[fl] || 'Finale playoff persa'; } postLine(`${nm}: quarta promossa ${S.clubs[w].name}.`); }
    k3.ties.forEach(t => rep.push(t.l));
    return;
  }
  if (R_.po === 'D') {
    const cw = S.cupWin && S.cupWin.CID && S.cupWin.CID.w;
    if (cw != null && S.clubs[cw] && S.clubs[cw].tier === 3 && !prom.includes(cw)) { rep.push(cw); notes[cw] = 'Vince la Coppa Italia Serie D: prima nella graduatoria dei ripescaggi'; }
    const ws = [];
    tabs.forEach(tb => { const g = girPO(tb, 10, nm, notes); if (g.w != null) { ws.push(tb.find(r => r.id === g.w)); notes[g.w] = notes[g.w] || 'Vince i playoff del girone (graduatoria ripescaggi)'; } });
    ws.sort((a, b) => ppg(b) - ppg(a)).forEach(r => rep.push(r.id));
    return;
  }
  if (R_.po === 'ECC') {
    const reps = [];
    tabs.forEach(tb => { const g = girPO(tb, 10, nm, notes); if (g.w != null && !prom.includes(g.w)) reps.push(tb.find(r => r.id === g.w)); });
    const o = { comp: 'Spareggi nazionali Eccellenza', round: 'spareggio promozione', legs: 2, tie: 'pens', post: 1 };
    const l = reps.sort((a, b) => ppg(b) - ppg(a)).map(r => r.id);
    const k = koPairs(l, o, false);
    k.ties.forEach(t => { pro(t.w, 'Promossa in ' + upName + ' vincendo gli spareggi nazionali'); rep.push(t.l); notes[t.l] = notes[t.l] || 'Spareggio nazionale perso'; });
    const cw = S.cupWin && S.cupWin.CIDil;
    if (cw) [cw.w, cw.r].some(id => { if (id != null && S.clubs[id] && S.clubs[id].tier === 4 && !prom.includes(id)) { pro(id, 'Promossa in ' + upName + ' vincendo la Coppa Italia Dilettanti' + (id === cw.r ? ' (da finalista: la vincitrice era già promossa)' : '')); return true; } return false; });
    return;
  }
  if (R_.po === 'GIR') {
    const ws = [];
    tabs.forEach(tb => { const g = girPO(tb, 10, nm, notes); if (g.w != null && !prom.includes(g.w)) { ws.push(g.w); g.l.forEach(x => rep.push(x)); } });
    if (!R_.pair) { ws.forEach(id => pro(id, 'Promossa in ' + upName + ' vincendo i playoff')); return; }
    const o = { comp: 'Spareggi ' + TIERS[ti].name, round: 'finale tra vincitrici dei playoff', legs: 1, neutral: true, tie: 'pens', post: 1 };
    for (let i = 0; i < ws.length; i += 2) {
      if (ws[i + 1] == null) { pro(ws[i], 'Promossa in ' + upName + ' vincendo i playoff'); continue; }
      const t = koTie(ws[i], ws[i + 1], o); pro(t.w, 'Promossa in ' + upName + ' vincendo i playoff'); rep.unshift(t.l); notes[t.l] = notes[t.l] || 'Spareggio playoff perso';
    }
  }
}
function promoteRelegate() {
  const notes = {};
  const tabs = {}; S.comps.forEach(cm => tabs[cm.id] = sortedTable(cm));
  const tierTabs = ti => S.comps.filter(cm => cm.kind === 'senior' && cm.tier === ti && !cm.nat).map(cm => tabs[cm.id]).filter(tb => tb && tb.length);
  S.comps.filter(cm => cm.kind === 'senior').forEach(cm => tabs[cm.id].forEach((r, i, arr) => {
    const x = S.clubs[r.id]; x.hist = (x.hist || []).filter(h => h.s !== S.season);
    x.hist.push({ s: S.season, t: cm.tier, g: S.clubs[r.id].girone, p: i + 1, n: arr.length, pt: r.pt, lg: cm.lg });
    if (x.hist.length > 8) x.hist.shift();
  }));
  S.cupLines = []; S.postLines = [];
  const a0 = tierTabs(0)[0];
  if (a0 && a0.length) {
    notes[a0[0].id] = 'Campione d\'Italia';
    euroQualify(a0);
    const q = S.euroQ; [['UCL', 'Champions League'], ['UEL', 'Europa League'], ['UECL', 'Conference League']].forEach(([k, n]) => q[k].forEach(id => { if (!notes[id]) notes[id] = 'Qualificata in ' + n; }));
  }
  if (typeof fxPromote === 'function') fxPromote(Object.fromEntries(S.comps.filter(cm => cm.nat).map(cm => [cm.lg, tabs[cm.id]])), notes);
  const moved = new Set();
  for (let ti = 1; ti < TIERS.length; ti++) {
    const up = TIERS[ti - 1], low = TIERS[ti];
    const lowT = tierTabs(ti), upT = tierTabs(ti - 1);
    if (!lowT.length || !upT.length) continue;
    const prom = [], rep = [], rel = [];
    postDown(ti - 1, upT, rel, notes);
    postUp(ti, lowT, prom, rep, notes);
    let pr = prom.filter(id => !moved.has(id)), rl = rel.filter(id => !moved.has(id));
    if (rl.length > pr.length) {          // ripescaggi
      const cand = rep.concat(lowT.flatMap(tb => tb.slice(1, 6)).sort((a, b) => ppg(b) - ppg(a)).map(r => r.id)).filter((id, i, a) => a.indexOf(id) === i && !pr.includes(id) && !moved.has(id));
      cand.slice(0, rl.length - pr.length).forEach(id => { pr.push(id); notes[id] = 'Ripescata in ' + up.name; });
    } else if (pr.length > rl.length) {   // retrocessioni aggiuntive
      const pool = []; upT.forEach(tb => tb.forEach((r, i, arr) => pool.push({ id: r.id, pos: arr.length - i, pt: ppg(r) })));
      pool.sort((a, b) => a.pos - b.pos || a.pt - b.pt).filter(x => !rl.includes(x.id) && !moved.has(x.id)).slice(0, pr.length - rl.length)
        .forEach(x => { rl.push(x.id); notes[x.id] = 'Retrocessa in ' + low.name + ' (retrocessione aggiuntiva per completare gli organici)'; });
    }
    pr.forEach(id => { S.clubs[id].tier = ti - 1; moved.add(id); const h = S.clubs[id].hist; if (h && h.length) h[h.length - 1].e = 'P'; });
    rl.forEach(id => { S.clubs[id].tier = ti; moved.add(id); const h = S.clubs[id].hist; if (h && h.length) h[h.length - 1].e = 'R'; });
  }
  const me = cupMyClub() != null ? cupMyClub() : (S.player && S.player.clubId);
  const lastW = (S.postQ || []).filter(x => x.LM && x.s === S.season).reduce((m, x) => Math.max(m, x.w), 0);
  const say = (f, t, b) => lastW ? postQAdd({ s: S.season, w: lastW, msg: [f, t, b] }) : addMsg(f, t, b);   // V.0.27.3: il verdetto dopo l'ultima partita
  if (S.cupLines.length && me != null) say('Segreteria — ' + S.clubs[me].name, 'Playoff e playout', S.cupLines.join('\n') + (notes[me] ? '\n\n' + notes[me] + '.' : ''));
  S.cupLines = [];
  if (S.postLines.length) say('Notizie', 'Verdetti di fine stagione', S.postLines.join('\n'));
  if (typeof bFixTiers === 'function') bFixTiers();   // le seconde squadre restano sotto la prima
  fillWorld();
  const dbw = typeof dbOn === 'function' && dbOn();
  if (dbw) S.dbEndDue = true;   // contratti, prestiti, ritiri: il 1° luglio (julyWeek)
  if (typeof fxFixNames === 'function') fxFixNames();
  S.clubs.forEach(c => {
    if (c.nat) { c.youth = Math.round((c.youth + (c.str + 1 - c.youth) * 0.15 + gauss() * 1.5) * 10) / 10; return; }
    const b = TIERS[c.tier].base;
    if (!dbw) c.str = Math.round((c.str + (b - c.str) * 0.3 + gauss() * 1.6) * 10) / 10;
    c.youth = Math.round((c.youth + (b + (TIERS[c.tier].pro ? 3 : 0) - c.youth) * 0.15 + gauss() * 1.5) * 10) / 10;
  });
  assignGironi(true);
  return notes;
}
// zone della classifica per categoria (per i colori della tabella)
function tableZone(tier, i, n) {
  const pos = i + 1, fromB = n - i, d = DN[tier];
  if (tier === 0) { if (pos === 1) return 'zone-up'; if (pos <= 4) return 'zone-cl'; if (pos <= 6) return 'zone-eu'; }
  else if (pos === 1 || (tier === 1 && pos === 2)) return 'zone-up';
  else if ((tier === 1 && pos <= 8) || (tier === 2 && pos <= 10) || (tier > 2 && pos <= 5)) return 'zone-po';
  if (d) {
    if ((d.direct || []).some(k => n + 1 + k === pos)) return 'zone-dn';
    if ((d.pl || []).some(pr => pr.some(k => n + 1 + k === pos))) return 'zone-pl';
  }
  return '';
}
function cupsCard(cid) {
  const L = cupOf(cid); if (!L.length) return '';
  const row = c => {
    if (c.lw) {   // europea
      const t = euroTable(c), pos = t.findIndex(r => r.id === cid) + 1;
      const st = c.winner != null ? (c.winner === cid ? '🏆 vincitrice' : 'eliminata · vince ' + esc(cupName(c.winner))) : c.phase === 'lega' ? `fase campionato: ${pos}° su 36 (${c.table[cid].pt} pt in ${c.table[cid].g} gare)` : euroAlive(c, cid) ? 'in corsa · ' + ['spareggi', 'ottavi', 'quarti', 'semifinali', 'finale'][c.kr] : 'eliminata';
      return `<tr><td><b>${esc(c.name)}</b></td><td>${st}</td></tr>`;
    }
    const alive = c.alive.includes(cid) || (c.sched[c.r] && c.sched[c.r].enter && c.sched[c.r].enter.includes(cid));
    const st = c.winner === cid ? '🏆 vincitrice' : c.winner != null ? 'eliminata · vince ' + esc(cupName(c.winner)) : alive ? 'in corsa' + (c.sched[c.r] ? ' · prossimo turno settimana ' + c.sched[c.r].w[c.sched[c.r].w.length - 1] : '') : 'eliminata';
    return `<tr><td><b>${esc(c.name)}</b></td><td>${st}</td></tr>`;
  };
  const games = [];
  L.forEach(c => (c.log || []).forEach(l => l.t.forEach(t => t[0].forEach(m => { if (m[0] === cid || m[1] === cid) games.push([l.w, `<tr><td class="mute">${esc(c.name)} · ${esc(l.n)}</td><td>${esc(cupName(m[0]))} – ${esc(cupName(m[1]))}</td><td class="n" style="white-space:nowrap"><b>${m[2]}-${m[3]}</b></td></tr>`]); }))));
  games.sort((a, b) => b[0] - a[0]);
  return `<table>${L.map(row).join('')}</table>${games.length ? `<table style="margin-top:8px">${games.slice(0, 10).map(g => g[1]).join('')}</table>` : ''}`;
}
function palmaresHTML(c) { return c.pal && c.pal.length ? c.pal.slice().reverse().map(x => `${seasonLabel(x.s)} ${esc(x.t)}`).join(' · ') : ''; }

/* V.0.27.3: playoff e playout della tua squadra una settimana alla volta.
   Gli spareggi si decidono tutti a fine campionato (servono per promozioni e retrocessioni), ma le partite della tua squadra
   arrivano una per settimana, con la vigilia, la partita in 2D e il tabellino; il verdetto arriva dopo l'ultima. */
function postQAdd(it) { (S.postQ = S.postQ || []).push(it); }
function postQNext() { const q = (S.postQ || []).filter(x => x.LM && x.s === S.season); return Math.min(S.week + 1 + q.length, JULY_W - 1); }   // entro fine giugno
function postQRelease() {
  const q = S.postQ; if (!q || !q.length) return;
  q.filter(x => x.s === S.season && x.w <= S.week || x.s < S.season).forEach(x => {
    if (x.LM && x.s === S.season) { x.LM.week = S.week; if (x.LM.rec) x.LM.rec.week = S.week; lmPush(x.LM); }
    else if (x.msg) addMsg(x.msg[0], x.msg[1], x.msg[2]);
  });
  S.postQ = q.filter(x => x.s === S.season && x.w > S.week);
}

/* ================= V.0.35.0: meteo, campi impraticabili, rinvii e recuperi =================
   Ogni settimana il tempo per zona (Nord, Centro, Sud). Con la pioggia forte o la neve i campi in erba dei dilettanti
   diventano impraticabili: la partita è rinviata e si recupera di mercoledì qualche settimana dopo (un turno
   infrasettimanale vero, che passa dalla solita strada: formazione, 2D, tabellino). I campi in sintetico non si fermano
   per la pioggia; con la neve a volte sì. In Serie A e B quasi mai. */
const WX_T = { sole: ['☀️', 'sereno'], nuv: ['⛅', 'nuvoloso'], piog: ['🌧️', 'pioggia'], forte: ['⛈️', 'pioggia battente'], neve: ['❄️', 'neve'], neb: ['🌫️', 'nebbia'], caldo: ['🔥', 'caldo'] };
const WX_PP = [0.004, 0.01, 0.04, 0.10, 0.17, 0.22, 0.27, 0.32, 0.35];   // rinvio con pioggia battente su erba, per categoria
function wxZone(c) { const g = c && c.geo != null ? c.geo : 40; return g <= 33 ? 'n' : g <= 62 ? 'c' : 's'; }
function wxMonth() { return curDate().getMonth(); }
function wxWeek() {
  if (S.wx && S.wx.w === S.season * 60 + S.week) return S.wx;
  const m = wxMonth(), z = {};
  for (const k of ['n', 'c', 's']) {
    const wet = [0.08, 0.1, 0.12, 0.13, 0.1, 0.05, 0.03, 0.04, 0.08, 0.16, 0.2, 0.14][m] * (k === 's' ? 0.8 : 1);
    const snow = [0.1, 0.08, 0.03, 0, 0, 0, 0, 0, 0, 0, 0.02, 0.07][m] * (k === 'n' ? 1 : k === 'c' ? 0.6 : 0.25);
    const r = R();
    z[k] = r < snow ? 'neve' : r < snow + wet ? 'forte' : r < snow + wet * 2.5 ? 'piog' : (m >= 5 && m <= 7 && R() < 0.4) ? 'caldo' : (m >= 10 || m <= 1) && k === 'n' && R() < 0.25 ? 'neb' : R() < 0.45 ? 'nuv' : 'sole';
  }
  S.wx = { w: S.season * 60 + S.week, z }; return S.wx;
}
// il tempo su un campo (la zona, con un po' di variabilità locale)
function wxAt(c) { const W = wxWeek(), t = W.z[wxZone(c)]; if ((t === 'forte' || t === 'neve') && ((c.id * 2654435761 + S.week) >>> 0) % 10 >= 7) return 'piog'; return t; }
function wxLine(c) { if (!c || c.nat) return ''; const t = WX_T[wxAt(c)]; return t ? `${t[0]} Meteo a ${c.city}: ${t[1]} · campo in ${clubField(c) === 'sint' ? 'sintetico' : 'erba'}` : ''; }
// il tipo di campo: stabile per ogni club (in Serie A e B erba; nei dilettanti tanti sintetici)
function clubField(c) {
  if (!c) return 'erba'; if (c.fld) return c.fld;
  const pct = [0, 0, 0.1, 0.25, 0.45, 0.45, 0.35, 0.3, 0.25][c.tier] || 0, h = ((c.id * 2246822519) >>> 0) % 1000 / 1000;
  return h < pct ? 'sint' : 'erba';
}
function wxPostpone(comp, h, a, wk) {
  if (comp.kind !== 'senior' || S._mid || wk !== Math.floor(wk)) return false;
  const c = S.clubs[h]; if (!c || c.nat) return false;
  const t = wxAt(c); if (t !== 'forte' && t !== 'neve') return false;
  const last = Math.max(...comp.weeks.filter(x => x > 0)); if (wk > last - 2 || wk >= END_WEEK - 2) return false;   // a fine campionato si gioca comunque
  let p = WX_PP[c.tier] || 0.3; if (clubField(c) === 'sint') p = t === 'neve' ? p * 0.5 : 0; else if (t === 'neve') p = Math.min(0.9, p * 1.6 + (c.tier <= 1 ? 0.03 : 0));
  return R() < p ? t : false;
}
// il recupero: un mercoledì libero, 2-5 settimane dopo, senza altri turni infrasettimanali del campionato
function wxRecover(comp, h, a, wk, t) {
  const last = Math.max(...comp.weeks.filter(x => x > 0));
  comp.ppx = comp.ppx || {};
  for (let d = 2; d <= 8; d++) {
    const due = wk + d; if (due > last) break;
    const w5 = due - 0.5, i = comp.weeks.indexOf(w5);
    if (i >= 0 && !comp.ppx[i]) continue;   // c'è già un turno infrasettimanale del calendario
    if (i >= 0 && comp.rounds[i].some(([x, y]) => x === h || x === a || y === h || y === a)) continue;
    (comp.ppd = comp.ppd || {})[wk + '|' + h + '|' + a] = due;
    if (i >= 0) comp.rounds[i].push([h, a]); else { comp.rounds.push([[h, a]]); comp.weeks.push(w5); comp.ppx[comp.rounds.length - 1] = 1; }
    return due;
  }
  return null;
}
function wxNote(comp, h, a, wk, t, due) {
  const me = cupMyClub(); if (me !== h && me !== a) return;
  const H = S.clubs[h], A = S.clubs[a], dt = weekDate(S.season, due); dt.setDate(dt.getDate() - 4);
  const who = H.tier >= 4 ? 'Comitato regionale LND' : H.tier === 3 ? 'Dipartimento Interregionale' : 'Lega';
  addMsg(who, `Rinviata: ${H.name} – ${A.name}`, `${t === 'neve' ? 'La neve ha coperto il campo' : 'Dopo il sopralluogo dell\'arbitro con i due capitani il terreno di gioco è stato giudicato impraticabile: il pallone non rimbalza e in diverse zone c\'è acqua'} (${H.city}). La partita è rinviata.\n\nSi recupera mercoledì ${dt.toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })}, in notturna.`);
}

// nell'intestazione: il tempo dove giochi (o dove vivi)
function wxTop() { try { const id = cupMyClub(), c = id != null ? S.clubs[id] : (S.player && S.player.clubId != null ? S.clubs[S.player.clubId] : null); if (!c || c.nat) return ''; const t = WX_T[wxAt(c)]; return t ? ` <span title="${t[1]} a ${c.city}">${t[0]}</span>` : ''; } catch (e) { return ''; } }

/* V.0.37.0: il sorteggio della tua coppa, da guardare con le palline */
function cupDrawNote(o, pairs, seeded) {
  const me = cupMyClub(); if (me == null || !pairs || pairs.length < 2 || !pairs.some(p => p.includes(me))) return;
  const mine = pairs.find(p => p.includes(me)), opp = mine[0] === me ? mine[1] : mine[0];
  const full = `${seeded ? 'Accoppiamenti secondo il tabellone.' : 'Sorteggio integrale.'} Per la tua squadra: ${cupName(mine[0])} – ${cupName(mine[1])}${o.legs === 2 ? ' (andata e ritorno)' : ''}.\n\nTutti gli accoppiamenti:\n${pairs.map(p => cupName(p[0]) + ' – ' + cupName(p[1])).join('\n')}`;
  // V.0.44.0: niente spoiler: l'esito si scopre guardando il sorteggio (o subito, se si vuole)
  const m = addMsg(o.comp, `Sorteggio: ${o.comp} — ${o.round}`, `Oggi il sorteggio di ${o.comp} (${o.round}). ${seeded ? 'Accoppiamenti secondo il tabellone.' : 'Sorteggio integrale: può capitare chiunque.'}\n\nGuardalo dal vivo, oppure scopri subito con chi giocherete.`,
    { type: 'draw', dp: pairs.map(p => p.map(String)), dn: o.comp + ' · ' + o.round, dme: String(me) });
  if (m) { m.dfull = full; m.pre = 1; }   // arriva prima della partita, non dopo
  const soc = ['@' + (typeof socSlug === 'function' ? socSlug(S.clubs[me].name) : 'club'), `🎱 ${o.comp}, ${o.round}: sarà ${cupName(mine[0])} – ${cupName(mine[1])}!`];
  if (m) m.dsoc = soc; else if (typeof socAdd === 'function') socAdd('club', soc[0], soc[1]);   // il post del club arriva quando scopri il sorteggio
}
function drawShow(m) {
  const pairs = m.dp, nm = id => cupName(isNaN(+id) ? id : +id), me = m.dme;
  const box = document.createElement('div'); box.className = 'modal';
  box.innerHTML = `<div class="card" style="max-width:560px"><h3>🎱 ${esc(m.dn)}</h3><div id="drUrn" style="display:flex;flex-wrap:wrap;gap:6px;margin:10px 0">${pairs.flat().map(() => '<span class="pill" style="background:#e5e7eb;color:#111;border-radius:50%;width:26px;height:26px;display:inline-grid;place-items:center">⚽</span>').join('')}</div><div id="drOut" style="min-height:120px"></div><div class="row" style="justify-content:flex-end;margin-top:10px"><button id="drSkip">Salta</button><button class="pri" id="drClose">Chiudi</button></div></div>`;
  document.body.appendChild(box);
  const out = box.querySelector('#drOut'), urn = box.querySelector('#drUrn'); let i = 0, t = null, fast = false;
  const step = () => { if (i >= pairs.length) return; const [a, b] = pairs[i++]; [0, 1].forEach(() => { if (urn.firstChild) urn.removeChild(urn.firstChild); });
    const mine = a === me || b === me, d = document.createElement('div'); d.style.cssText = 'padding:6px 8px;border-radius:6px;margin:3px 0;' + (mine ? 'background:var(--acc);color:#fff;font-weight:700' : 'background:var(--panel2)');
    d.textContent = nm(a) + '  –  ' + nm(b); out.appendChild(d); t = setTimeout(step, fast ? 60 : (mine ? 1600 : 900)); };
  t = setTimeout(step, 700);
  box.querySelector('#drSkip').onclick = () => { fast = true; clearTimeout(t); step(); };
  box.querySelector('#drClose').onclick = () => { clearTimeout(t); box.remove(); };
}
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-draw]'); if (!b) return; const m = S.msgs.find(z => z.id === +b.dataset.draw); if (!m) return; if (m.dfull) { m.body = m.dfull; delete m.dfull; m.dseen = 1; if (m.dsoc && typeof socAdd === 'function') socAdd('club', m.dsoc[0], m.dsoc[1]); delete m.dsoc; saveLocal(); } if (b.dataset.now) render(); else { drawShow(m); render(); } });

/* ---------- V.0.41.0: riforme dei campionati ----------
   Le regole valgono per tutte le modalità (calciatore, allenatore, dirigente, presidente, procuratore).
   A fine stagione (settimana END_WEEK+3) la Federazione può approvare una riforma, che entra in vigore alla settimana 1 della stagione dopo.
   und[tier] = [moltiplicatore dell'obbligo, età limite]: 1 = come oggi, 0 = obbligo abolito */
const RULES0 = { subs: 5, rosa: 28, und: { 3: [1, 21.5], 4: [1, 20.5], 5: [1, 20.5], 6: [1, 20.5] }, flav: [] };
const UND_N = { 3: 1, 4: 2, 5: 2, 6: 1 };            // quanti under in campo con l'obbligo «normale»
const UND_PTS = { 3: 7, 4: 6, 5: 4, 6: 2 };          // quanto pesa per chi sceglie la formazione
function RULES() { if (!S.rules) S.rules = { cur: JSON.parse(JSON.stringify(RULES0)), next: null, dec: null, log: [] }; return S.rules; }
function rule(k) { return ((S && S.rules && S.rules.cur) || RULES0)[k]; }
function undRule(tier) { const u = rule('und') || RULES0.und; return u[tier] || null; }
function undNeed(tier) { const u = undRule(tier); return u ? Math.round(UND_N[tier] * u[0]) : 0; }
function rulesMaxSubs() { return rule('subs') || 5; }
function rulesRosa() { return rule('rosa') || 28; }
const T_NAME = { 3: 'Serie C', 4: 'Serie D', 5: 'Eccellenza', 6: 'Promozione' };
const REFORMS = [
  { id: 'und_c_off', w: 1, ok: c => c.und[3][0] > 0, fx: c => { c.und[3][0] = 0; }, t: 'Serie C: via l\'obbligo dei giovani', b: 'La Lega Pro abolisce l\'obbligo di schierare un under: al suo posto i premi per il minutaggio dei giovani restano facoltativi. Ai giovani servirà più merito per giocare.' },
  { id: 'und_c_on', w: 1.2, ok: c => c.und[3][0] === 0, fx: c => { c.und[3][0] = 1; }, t: 'Serie C: torna l\'obbligo dei giovani', b: 'La Lega Pro reintroduce l\'obbligo di un under 21 in campo, con i premi per il minutaggio.' },
  { id: 'und_d_up', w: 1, ok: c => c.und[4][0] < 1.4, fx: c => { c.und[4][0] = 1.5; }, t: 'Serie D: un under in più', b: 'Dalla prossima stagione in Serie D gli under obbligatori in campo diventano tre.' },
  { id: 'und_d_dn', w: 1, ok: c => c.und[4][0] > 0.6, fx: c => { c.und[4][0] = 0.5; }, t: 'Serie D: un solo under obbligatorio', b: 'La LND riduce l\'obbligo in Serie D a un solo under in campo: le società chiedevano più libertà.' },
  { id: 'und_d_std', w: 0.8, ok: c => c.und[4][0] !== 1, fx: c => { c.und[4][0] = 1; }, t: 'Serie D: si torna a due under', b: 'In Serie D gli under obbligatori tornano due.' },
  { id: 'und_age_up', w: 0.8, ok: c => c.und[5][1] < 21.5, fx: c => { c.und[5][1] = 21.5; c.und[6][1] = 21.5; }, t: 'Eccellenza e Promozione: under fino a 21 anni', b: 'Il comitato regionale alza l\'età degli under: in Eccellenza e Promozione contano come giovani anche i ventunenni.' },
  { id: 'und_age_dn', w: 0.8, ok: c => c.und[5][1] > 20.5, fx: c => { c.und[5][1] = 20.5; c.und[6][1] = 20.5; }, t: 'Eccellenza e Promozione: under fino a 20 anni', b: 'Gli under in Eccellenza e Promozione tornano quelli fino a 20 anni.' },
  { id: 'subs3', w: 0.25, ok: c => c.subs === 5, fx: c => { c.subs = 3; }, t: 'L\'IFAB riporta i cambi a tre', b: 'Dopo anni di prova, l\'IFAB torna alle tre sostituzioni a partita, in tutte le categorie.' },
  { id: 'subs5', w: 1.5, ok: c => c.subs !== 5, fx: c => { c.subs = 5; }, t: 'Tornano i cinque cambi', b: 'L\'IFAB riapre alle cinque sostituzioni a partita.' },
  { id: 'rosa25', w: 0.7, ok: c => c.rosa > 25, fx: c => { c.rosa = 25; }, t: 'Rose a 25 giocatori', b: 'Nuovo tetto: ogni società potrà tesserare al massimo 25 giocatori in prima squadra. Mercato più stretto, più spazio ai giovani del vivaio.' },
  { id: 'rosa30', w: 0.6, ok: c => c.rosa < 30, fx: c => { c.rosa = 30; }, t: 'Rose allargate a 30 giocatori', b: 'Le società potranno tesserare fino a 30 giocatori in prima squadra.' },
  { id: 'rosa28', w: 0.9, ok: c => c.rosa !== 28, fx: c => { c.rosa = 28; }, t: 'Rose di nuovo a 28', b: 'Il tetto alla rosa torna a 28 giocatori.' },
  { id: 'varC', w: 0.7, ok: c => !c.flav.includes('varC'), fx: c => { c.flav.push('varC'); }, t: 'Il VAR arriva in Serie C', b: 'Dalla prossima stagione la tecnologia VAR sarà usata anche in Serie C (a chiamata degli allenatori).' },
  { id: 'blu', w: 0.6, ok: c => !c.flav.includes('blu'), fx: c => { c.flav.push('blu'); }, t: 'Cartellino blu nei dilettanti', b: 'Sperimentazione nei campionati dilettanti: per proteste e falli tattici il cartellino blu manda il giocatore 10 minuti fuori.' },
  { id: 'semi', w: 0.6, ok: c => !c.flav.includes('semi'), fx: c => { c.flav.push('semi'); }, t: 'Fuorigioco semiautomatico in Serie B', b: 'Anche la Serie B adotta il fuorigioco semiautomatico.' },
  { id: 'eff', w: 0.5, ok: c => !c.flav.includes('eff'), fx: c => { c.flav.push('eff'); }, t: 'Tempo effettivo nel campionato Primavera', b: 'Prova del tempo effettivo (due tempi da 30 minuti a cronometro fermo) nel campionato Primavera.' },
  { id: 'cam', w: 0.5, ok: c => !c.flav.includes('cam'), fx: c => { c.flav.push('cam'); }, t: 'Arbitri con la bodycam', b: 'Gli arbitri di Serie A indosseranno una telecamera: le immagini in tv dopo le partite.' }
];
const FLAV_TXT = { varC: 'VAR anche in Serie C', blu: 'cartellino blu (10 minuti fuori) nei dilettanti', semi: 'fuorigioco semiautomatico in Serie B', eff: 'tempo effettivo nella Primavera', cam: 'arbitri di Serie A con la bodycam' };
function rulesWeek() {
  const RR = RULES();
  if (S.undFillS !== S.season && typeof dbUnderFill === 'function') { S.undFillS = S.season; dbUnderFill(); }   // V.0.42.0: gli under in rosa, una volta a stagione (e subito nei salvataggi vecchi)
  if (S.week === END_WEEK + 3 && RR.dec !== S.season) {
    RR.dec = S.season;
    const nAll = R() < 0.4 ? (R() < 0.25 ? 2 : 1) : 0, c = JSON.parse(JSON.stringify(RR.cur)), ids = [];
    for (let n = 0; n < nAll; n++) {
      const pool = REFORMS.filter(f => !ids.includes(f.id) && f.ok(c) && !(RR.log.length && RR.log[RR.log.length - 1].s === S.season && RR.log[RR.log.length - 1].ids.includes(f.id)));
      if (!pool.length) break; let tot = pool.reduce((a, f) => a + f.w, 0), x = R() * tot, f = pool[0];
      for (const z of pool) { x -= z.w; if (x <= 0) { f = z; break; } }
      f.fx(c); ids.push(f.id);
    }
    if (ids.length) {
      RR.next = { s: S.season + 1, ids };
      const fs = ids.map(id => REFORMS.find(f => f.id === id));
      addMsg('Federazione', ids.length > 1 ? `Approvate ${ids.length} riforme per il ${seasonLabel(S.season + 1)}` : `Riforma approvata: ${fs[0].t}`, fs.map(f => `${f.t.toUpperCase()}\n${f.b}`).join('\n\n') + `\n\nEntra in vigore dalla prossima stagione (${seasonLabel(S.season + 1)}). Le regole sono in «Campionati».`);   // V.0.44.0: la Posta è testo semplice
    }
  }
  if (S.week === 1 && RR.next && S.season >= RR.next.s) {
    const fs = RR.next.ids.map(id => REFORMS.find(f => f.id === id)).filter(Boolean);
    fs.forEach(f => f.fx(RR.cur)); RR.log.push({ s: S.season, ids: RR.next.ids }); if (RR.log.length > 40) RR.log.shift(); RR.next = null;
    if (fs.length) addMsg('Federazione', 'Da oggi in vigore: ' + fs.map(f => f.t).join(' · '), `Comincia la stagione ${seasonLabel(S.season)} con le nuove regole:\n\n` + rulesListHTML().replace(/<li>/g, '• ').replace(/<\/li>/g, '\n').replace(/<[^>]+>/g, '').trim());
  }
}
function rulesListHTML() {
  const c = (S.rules && S.rules.cur) || RULES0, li = [];
  li.push(`Sostituzioni per partita: <b>${c.subs}</b>`);
  li.push(`Rosa della prima squadra: al massimo <b>${c.rosa}</b> giocatori`);
  [3, 4, 5, 6].forEach(t => { const u = c.und[t]; if (!u) return; const n = Math.round(UND_N[t] * u[0]);
    li.push(`${T_NAME[t]}: ${n ? `<b>${n}</b> under in campo (fino a ${Math.floor(u[1])} anni)${t === 3 ? ', con premi per il minutaggio' : ''}` : 'nessun obbligo di under'}`); });
  if (c.flav.length) li.push('Novità: ' + c.flav.map(f => FLAV_TXT[f]).filter(Boolean).join(', '));
  return '<ul style="margin:4px 0 0 18px;padding:0">' + li.map(x => `<li>${x}</li>`).join('') + '</ul>';
}
function rulesCardHTML() {
  const RR = RULES(), nx = RR.next ? RR.next.ids.map(id => REFORMS.find(f => f.id === id)).filter(Boolean) : [];
  let mine = '';
  if (S.mode === 'coach' && S.coach && S.coach.team && S.coach.job && S.coach.job.team === 'S') { const cl = club(S.coach.job.clubId), need = cl ? undNeed(cl.tier) : 0;
    if (need) { const lim = undRule(cl.tier)[1], xi = typeof availableXI === 'function' ? availableXI(false) : [], n = xi.filter(x => x.eta < lim).length;
      mine = `<p>${n >= need ? '✅' : '⚠️'} La tua formazione: <b>${n}</b> under su <b>${need}</b> richiesti${n < need ? ' — se scendi in campo così la Lega ti multa e la società non gradisce.' : '.'}</p>`; } }
  return `<div class="card"><h3>Regole della stagione ${seasonLabel(S.season)}</h3>${rulesListHTML()}${mine}
    ${nx.length ? `<p style="margin-top:8px"><b>Già approvato per il ${seasonLabel(RR.next.s)}:</b> ${nx.map(f => esc(f.t)).join(' · ')}</p>` : ''}
    ${RR.log.length ? `<p class="mute" style="margin-top:8px">Riforme passate: ${RR.log.slice(-6).reverse().map(l => seasonLabel(l.s) + ' ' + l.ids.map(id => (REFORMS.find(f => f.id === id) || {}).t).filter(Boolean).join(', ')).join(' · ')}</p>` : ''}</div>`;
}
// allenatore: chi non schiera gli under richiesti viene multato
function rulesUnderCheck(co, j, r) {
  if (!j || j.role !== 'capo' || j.team !== 'S') return; const cl = club(j.clubId); if (!cl) return;
  const need = undNeed(cl.tier); if (!need || !r || !r.lg) return;
  const lim = undRule(cl.tier)[1], n = (typeof availableXI === 'function' ? availableXI(false) : []).filter(x => x.eta < lim).length;
  if (n >= need) return;
  if (co.board && co.board.conf != null) co.board.conf = Math.max(0, co.board.conf - 2);
  co.undF = co.undF || {}; const k = S.season; co.undF[k] = (co.undF[k] || 0) + 1;
  if (co.undF[k] === 1 || co.undF[k] === 3) addMsg('Lega — giudice sportivo', 'Regola degli under non rispettata', `Contro ${S.clubs[r.opp] ? S.clubs[r.opp].name : 'l\'avversario'} in campo c'erano ${n} under invece di ${need}. Ammenda alla società${co.undF[k] >= 3 ? ' e, alla prossima, il presidente vuole parlarti' : ''}. Controlla la formazione: le regole sono in «Campionati».`);
}
