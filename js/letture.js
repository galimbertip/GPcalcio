/* GPverse · Novanta — la ragnatela letta da tutti (V.0.93.0)
   Il registro delle scelte (S.web.f, V.0.68.0) adesso lo leggono anche:
   - la STAMPA: chi cambia maglia ogni anno, chi resta una vita, le promesse non mantenute, la bella vita mentre le cose
     vanno male, la testa altrove, il muro di silenzio con i giornalisti. Diventano articoli e domande, e le risposte
     tornano nel registro (una parola data alla stampa si controlla);
   - i PROCURATORI e le società: con chi ha cambiato squadra troppe volte i contratti si accorciano, chi è una bandiera
     vale qualcosa in più; il tuo procuratore ogni estate ti dice come ti vedono;
   - lo SPOGLIATOIO: i compagni (o la squadra, o il presidente) ti conoscono di fama quando arrivi, si accorgono delle
     promesse non mantenute, coprono chi ha la famiglia in difficoltà, rispettano chi non stacca mai. */

function lrN(t, weeks, pred) { return typeof webCount === 'function' ? webCount(t, weeks, pred) : 0; }
function lrF(t, weeks) { const now = bondNow(); return WEB().f.filter(f => f.t === t && now - f.at <= weeks); }
function lrH() { const w = socWho(); return w === 'player' ? S.player : w === 'coach' ? S.coach : S.exec; }
function lrCid() { return typeof myClubNow === 'function' ? myClubNow() : null; }
function lrBad() {   // le cose vanno male?
  const w = socWho();
  if (w === 'player') return (S.player.fid || 50) < 40 || (S.player.morale || 50) < 35;
  const b = w === 'coach' ? S.coach.board : S.exec && S.exec.board; return !!(b && b.conf < 40);
}
function LR() { const W = WEB(); return W.lr || (W.lr = { cd: {}, cur: undefined, at: 0 }); }

/* ---------- la stampa ---------- */
function lrPressWeek() {
  if (typeof mdWho !== 'function' || !mdWho() || (typeof vitaOpen === 'function' && vitaOpen())) return;
  if (!webCd('lrP', 12) ) return; if (R() > 0.35) { WEB().cd.lrP -= 10; return; }   // ci riprova tra un paio di settimane
  const L = LR(), c = club(lrCid()), now = bondNow(), pk = typeof pressPick === 'function' ? pressPick() : null; if (!c || !pk) return;
  const [T, j] = pk, base = { tv: T.n, gn: j.n, gid: j.id, club: c.name, cid: c.id };
  const mordi = lrF('mordi', 156), band = lrF('bandiera', 600), since = now - (L.at || now);
  const spesa = lrF('spesa', 26).reduce((s, f) => s + (f.x || 0), 0), famlav = lrN('fam>lav', 30) + lrN('fam', 30) * 0.5, sil = lrN('silenzio', 20);
  const rotta = WEB().f.find(f => f.t === 'promessaLav' && f.rotta && !f.lr && now - f.at <= 40), parola = WEB().f.find(f => f.t === 'parola' && !f.done);
  // una parola data alla stampa che non hai mantenuto
  if (parola && now - parola.at > 104) parola.done = 1;
  if (parola && !parola.done && parola.cid !== c.id && club(parola.cid)) { parola.done = 1; parola.rotta = 1; mdNote(`«Qui resto», diceva. Poi è andato via`, `${T.n}: ${j.n} ripesca l'intervista in cui avevi promesso di restare al ${club(parola.cid).name}. «Parole al vento.»`, { rep: -2, cur: -2 }); return; }
  if (mordi.length && since < 30 && !L.cd.mordi) { L.cd.mordi = now; return spawnEvent(EVENTS.find(e => e.k === 'lr_mordi'), Object.assign({ n: mordi.length, last: mordi[0].ttl }, base)); }
  if (band.length && !L.cd.band && R() < 0.5) { L.cd.band = now; return spawnEvent(EVENTS.find(e => e.k === 'lr_band'), Object.assign({ old: band[0].ttl, y: band[0].x, ocid: band[0].cid }, base)); }
  if (rotta) { rotta.lr = 1; return mdNote('Promesse e fatti', `${T.n}: «Aveva promesso di tornare al cento per cento. Si è visto poco.» L'articolo di ${j.n} gira nello spogliatoio e in società.`, { conf: -3, rep: -1 }); }
  if (spesa >= 150000 && lrBad() && !(L.cd.vita && now - L.cd.vita < 40)) { L.cd.vita = now; return spawnEvent(EVENTS.find(e => e.k === 'lr_vita'), Object.assign({ x: Math.round(spesa) }, base)); }
  if (famlav >= 4 && lrBad() && !(L.cd.testa && now - L.cd.testa < 40)) { L.cd.testa = now; return spawnEvent(EVENTS.find(e => e.k === 'lr_testa'), base); }
  if (sil >= 3 && !(L.cd.sil && now - L.cd.sil < 30)) { L.cd.sil = now; pressFor().forEach(t => pressStaff(t).forEach(([, x]) => pressRap(x.id, -2))); return mdNote('Il muro di silenzio', `${T.n}: «Niente interviste, niente risposte.» I giornalisti che ti seguono se lo segnano: i rapporti si raffreddano.`, {}); }
  const pm = WEB().f.find(f => f.t === 'prom-' && !f.lr && now - f.at <= 20); if (pm) { pm.lr = 1; return mdNote('Le promesse di inizio stagione', `${T.n} fa i conti: gli obiettivi annunciati in estate non sono arrivati. «Chi promette troppo…»`, { conf: -2 }); }
  const pp = WEB().f.find(f => f.t === 'prom+' && !f.lr && now - f.at <= 20); if (pp) { pp.lr = 1; return mdNote('Parola mantenuta', `${T.n}: obiettivi promessi in estate, obiettivi raggiunti. «Uno che sa quello che dice.»`, { rep: 1, cur: 2 }); }
}
function mdNote(t, b, fx) { const r = typeof mdFx === 'function' ? mdFx(fx || {}) : ''; addMsg('Rassegna stampa', t, b + r); }
if (typeof EVENTS !== 'undefined') EVENTS.push(
  { k: 'lr_mordi', from: (c, d) => d.tv, when: () => false, t: 'Uno che non resta?', def: 2,
    b: (c, d) => `${d.gn} (${d.tv}): «Negli ultimi anni ha cambiato maglia spesso${d.last ? ', l\'ultima volta lasciando il ' + d.last + ' dopo pochi mesi' : ''}. Perché i tifosi del ${d.club} dovrebbero credere che questa volta è diverso?»`,
    o: [['«Qui resto: ve lo prometto»', (c, m) => { webAdd('parola', { cid: m.data.cid, ttl: 'qui resto' }); return { _r: 'Titolo a tutta pagina: «Qui resto». Adesso sono parole scritte.' + mdFx({ cur: 4 }) }; }],
        ['«Il calcio è fatto così: conta il campo»', () => ({ _r: 'Sincero, ma ai tifosi non piace.' + mdFx({ cur: -2, rep: 1 }) })],
        ['Non rispondo', (c, m) => { webAdd('silenzio', { cid: m.data.cid }); pressRap(m.data.gid, -4); return { _r: 'Il giornalista prende nota del silenzio.' }; }]] },
  { k: 'lr_band', from: (c, d) => d.tv, when: () => false, t: 'Il cuore dove sta?', def: 1,
    b: (c, d) => `${d.gn} (${d.tv}): «${d.y ? d.y + ' anni' : 'Tanti anni'} al ${d.old}: per molti è ancora casa sua. Oggi è al ${d.club}: il cuore dove sta?»`,
    o: [['«Il ' + 'mio passato lo porto con me, ma oggi c\'è solo questa maglia»', () => ({ _r: 'Risposta perfetta: tutti contenti.' + mdFx({ cur: 3, rep: 1 }) })],
        ['«Il mio vecchio club resterà sempre casa mia»', (c, m) => { if (typeof lkAdd === 'function') lkAdd(m.data.ocid, 3); return { _r: 'Al vecchio club apprezzano. Qui un po\' meno.' + mdFx({ cur: -3 }) }; }]] },
  { k: 'lr_vita', from: (c, d) => d.tv, when: () => false, t: 'La bella vita', def: 2,
    b: (c, d) => `${d.gn} (${d.tv}) scrive delle tue spese degli ultimi mesi (si parla di ${eur(d.x)} tra auto, case e lussi) mentre al ${d.club} le cose vanno male. «Forse servirebbe più testa sul lavoro.»`,
    o: [['«I miei soldi sono miei»', () => ({ _r: 'Hai ragione, ma il tono non piace.' + mdFx({ cur: -3, fol: 0.03 }) })], ['Mi scuso: «Capisco chi è arrabbiato»', () => ({ _r: 'Il pezzo si sgonfia.' + mdFx({ cur: 1 }) })], ['Ignoro', (c, m) => { webAdd('silenzio', { cid: m.data.cid }); return { _r: 'Silenzio.' }; }]] },
  { k: 'lr_testa', from: (c, d) => d.tv, when: () => false, t: 'La testa è altrove?', def: 2,
    b: (c, d) => `${d.gn} (${d.tv}): «Le voci dicono che negli ultimi tempi la sua testa è più a casa che al ${d.club}. È così?»`,
    o: [['«La mia famiglia non si tocca»', () => ({ _r: 'Molti ti danno ragione, qualcuno no.' + mdFx({ rep: 1, cur: -1 }) })], ['«Avete ragione: da domani darò di più»', () => { webAdd('promessaLav', {}); return { _r: 'Una promessa pubblica: adesso la controllano tutti.' + mdFx({ conf: 2 }) }; }],
        ['Non rispondo', (c, m) => { webAdd('silenzio', { cid: m.data.cid }); return { _r: 'Il giornalista prende nota del silenzio.' }; }]] }   // V.0.103.0: mancava, e la domanda senza risposta dava errore
);

/* ---------- procuratori e società: il tuo curriculum ---------- */
function lrCv() { const m = lrN('mordi', 260), b = lrN('bandiera', 1000), r = WEB().f.filter(f => (f.t === 'parola' || f.t === 'promessaLav') && f.rotta).length; return { m, b, r }; }
if (typeof addMsg === 'function') { const _am = addMsg; addMsg = function (from, title, body, extra) {
  try {
    const o = extra && extra.offer, t = extra && extra.type;
    if (o && !o.lrDone && (((t === 'offer') && o.kind === 'senior' && !o.loan && !o.renew) || ((t === 'joboffer' || t === 'execjob') && o.clubId !== lrCid())) && S.web) {
      o.lrDone = 1; const cv = lrCv(), notes = [];
      const y0 = o.years, s0 = o.salary;
      if (cv.m >= 2 && o.years > 1) { o.years = Math.max(1, o.years - 1); notes.push('con i tanti cambi di squadra degli ultimi anni, la società non se la sente di firmare un contratto più lungo'); }
      if (cv.b >= 1 && o.salary) { o.salary = Math.round(o.salary * 1.05 / 100) * 100; notes.push('la tua fama di bandiera conta: ti offrono un po\' di più'); }
      if (cv.r >= 2) notes.push('in società hanno letto delle promesse non mantenute: ti chiederanno fatti');
      if (notes.length) body = (body || '') + `\n\n(${notes.join('; ')}.)`.replace(/\(\w/, s => s.toUpperCase());
      if (o.years !== y0) body = body.replace(new RegExp('\\b' + y0 + ' (stagioni|anni)'), (m0, u) => o.years + ' ' + (o.years > 1 ? u : u === 'anni' ? 'anno' : 'stagione'));
      if (o.salary !== s0 && s0) body = body.split(eur(s0)).join(eur(o.salary));
    }
  } catch (e) { }
  return _am.call(this, from, title, body, extra); }; }
function lrAgentWeek() {
  if (S.week !== 2 || LR().ag === S.season) return; LR().ag = S.season;
  const a = typeof agOf === 'function' ? agOf() : null; if (!a || !S.web) return;
  const cv = lrCv(); if (!cv.m && !cv.b && !cv.r) return;
  const L = []; if (cv.b) L.push('la tua fama di bandiera ti apre porte: le società sanno che con te si costruisce');
  if (cv.m >= 2) L.push(`${cv.m} cambi di maglia lampo negli ultimi anni: le società ti propongono contratti più corti`); else if (cv.m) L.push('un addio veloce si nota, ma per ora non pesa');
  if (cv.r) L.push(`${cv.r === 1 ? 'una promessa non mantenuta' : cv.r + ' promesse non mantenute'} sui giornali: chi ti vuole chiede garanzie`);
  addMsg('Procuratore — ' + a.n, 'Come ti vedono le società', `${a.n}: «Ho fatto il giro di telefonate dell'estate. ${L.map(s => s[0].toUpperCase() + s.slice(1)).join('. ')}.»`);
}

/* ---------- lo spogliatoio ---------- */
function lrLockerWeek() {
  const L = LR(), cid = lrCid(), w = socWho(), now = bondNow();
  if (L.cur === undefined) { L.cur = cid; L.at = now; return; }
  if (cid !== L.cur) { L.cur = cid; L.at = now; L.cd = {};
    if (cid == null) return; const c = club(cid), cv = lrCv();
    if (w === 'player' && S.player.status === 'senior' && ageNow() >= 18) {
      if (cv.m >= 2) { spAdd(-6); addMsg('Spogliatoio — ' + c.name, 'Ti conoscono di fama', 'Il primo giorno qualcuno scherza: «Quanto resti, sei mesi?» Nello spogliatoio ti conoscono di fama: dovrai conquistarli. (spogliatoio -6)'); }
      else if (cv.b) { spAdd(5); addMsg('Spogliatoio — ' + c.name, 'Rispetto', `I compagni sanno chi sei: uno che resta e lotta per la maglia. Il capitano ti accoglie per primo. (spogliatoio +5)`); }
    } else if (w === 'coach' && S.coach.team) {
      if (cv.m >= 2) { S.coach.team.morale = clamp(S.coach.team.morale - 4, 10, 100); addMsg('Spogliatoio — ' + c.name, 'La squadra ti studia', 'I senatori ti guardano con sospetto: «Un altro allenatore di passaggio?» Dovrai convincerli con i fatti.'); }
      else if (cv.b) { S.coach.team.morale = clamp(S.coach.team.morale + 4, 10, 100); addMsg('Spogliatoio — ' + c.name, 'Un allenatore che resta', 'La squadra sa della tua storia: uno che si lega ai suoi club. Si parte con fiducia.'); }
    } else if (w === 'exec' && S.exec.board && cv.m >= 2) { S.exec.board.conf = clamp(S.exec.board.conf - 5, 0, 100); addMsg('Presidente — ' + c.name, 'Un dirigente di passaggio?', '«Ho letto i giornali: lei cambia spesso società. Qui vogliamo un progetto lungo.» (fiducia -5)'); }
    return;
  }
  if (cid == null || (typeof vitaOpen === 'function' && vitaOpen())) return;
  // promesse rotte: il gruppo se ne accorge
  const rotta = WEB().f.find(f => f.t === 'promessaLav' && f.rotta && !f.lk && now - f.at <= 40);
  if (rotta) { rotta.lk = 1;
    if (w === 'player') { spAdd(-4); addMsg('Spogliatoio', 'Il capitano ti prende da parte', '«Avevi detto che tornavi al cento per cento. Il gruppo se n\'è accorto che non è così.» (spogliatoio -4)'); }
    else if (w === 'coach' && S.coach.team) { S.coach.team.morale = clamp(S.coach.team.morale - 4, 10, 100); addMsg('Spogliatoio', 'I senatori parlano', 'I giocatori più esperti hanno notato che le parole non sono diventate fatti. Il clima ne risente.'); }
    return; }
  if (!webCd('lrS', 20)) return;
  const fl = lrN('fam>lav', 26), lf = lrN('lav>fam', 26), sil = lrN('silenzio', 26);
  if (w === 'player' && fl >= 3 && R() < 0.5) { spAdd(3); addMsg('Spogliatoio', 'Il gruppo ti copre', 'I compagni hanno capito che a casa è un periodo complicato: qualcuno ti accompagna agli allenamenti, il capitano parla con il mister. (spogliatoio +3)'); return; }
  if (w === 'coach' && S.coach.team && lf >= 4 && R() < 0.5) { S.coach.team.morale = clamp(S.coach.team.morale + 3, 10, 100); addMsg('Spogliatoio', 'Il mister che non stacca mai', 'La squadra vede che sei il primo ad arrivare e l\'ultimo ad andare via. Si allena di conseguenza. Ma a casa…'); if (S.vita) S.vita.ser = clamp(S.vita.ser - 2, 0, 100); return; }
  if (w === 'coach' && S.coach.team && fl >= 4 && lrBad() && R() < 0.5) { S.coach.team.morale = clamp(S.coach.team.morale - 3, 10, 100); addMsg('Spogliatoio', 'Il gruppo ti sente lontano', 'Nello spogliatoio si dice che ultimamente sei distratto. I risultati non aiutano.'); return; }
  if (w === 'coach' && S.coach.team && sil >= 3 && R() < 0.5) { S.coach.team.morale = clamp(S.coach.team.morale + 2, 10, 100); addMsg('Spogliatoio', 'Ci metti la faccia tu (o no?)', 'Con la stampa hai scelto il silenzio: i giocatori lo leggono come un modo per proteggerli. Almeno loro apprezzano.'); }
}
{ const _vw = vitaWeek; vitaWeek = function () { const r = _vw.apply(this, arguments); try { if (typeof WEB === 'function') { lrLockerWeek(); lrPressWeek(); lrAgentWeek(); } } catch (e) { console.error(e); } return r; }; }
if (typeof WEB_T !== 'undefined') { WEB_T.parola = 'Una parola data alla stampa'; }
