/* GP Calcio — il DS in stagione (V.0.20.1)
   - Il rapporto con l'allenatore (0-100) e le riunioni: «fallo giocare» (campionato o coppa, per valutarlo),
     confronto sulla squadra, indicazioni sulla gestione (giovani, titolari, turnover).
   - Il mister ti cerca: rinforzi, giocatori scontenti, liti, procuratori che propongono i loro assistiti.
   - Osservatori in missione in giro per il mondo, in qualsiasi momento: Italia per zone, i campionati esteri
     dell'anagrafe, Sud America, Africa, Est Europa, Scandinavia, Benelux e Alpi. Dai paesi senza campionato
     nel gioco arrivano talenti di club stranieri: si comprano pagando il cartellino al loro club.
   - Il mercato della società, stagione per stagione (acquisti e cessioni con le cifre), per ogni club. */

function dsOn() { const e = S.mode === 'exec' && S.exec, j = e && e.job; return !!(j && (j.role === 'ds' || j.role === 'dt') && e.cl && e.cl.ds && typeof dbOn === 'function' && dbOn()); }
function dsSt() { const c = S.exec.cl; return c.dsr || (c.dsr = { rel: 55, cd: {}, req: null, line: 'eq', mis: [], lastW: 0 }); }
function dsCoach() { return (S.exec.cl.coach && S.exec.cl.coach.nome) || 'il mister'; }
function dsMine() { return S.exec.job.clubId; }
const DS_LINE = { eq: 'Come crede lui', gio: 'Più spazio ai giovani', tit: 'Punta sui titolari', rot: 'Gestisci le forze (turnover)' };
function dsRel(d) { const st = dsSt(); st.rel = clamp(Math.round((st.rel + d) * 10) / 10, 0, 100); }
function dsRelTxt(v) { return v >= 75 ? ['ottimo', 'ok-t'] : v >= 55 ? ['buono', ''] : v >= 35 ? ['teso', 'warn-t'] : ['pessimo', 'bad-t']; }
function dsNow() { return S.season * 60 + S.week; }

/* ---------- formazione della tua squadra: le indicazioni del DS ---------- */
// chiamata da lmMake per la partita della tua squadra (DS e direttore tecnico)
function dsLineup(my, cup) {
  if (!dsOn() || !my || !my.list) return;
  const st = dsSt(), db = id => psDbOf(id), swap = (i, b) => { const a = my.list[i]; my.bench = my.bench.filter(z => z !== b); my.bench.push({ id: a.id, n: a.n, r: a.r, num: a.num }); Object.assign(a, { id: b.id, n: b.n }); };
  // «fallo giocare»
  const rq = st.req;
  if (rq && !rq.done && (rq.k === 'any' || (rq.k === 'cup') === !!cup)) {
    const b = my.bench.find(z => (db(z.id) || {}).id === rq.pid);
    if (b) { const cand = my.list.map((z, i) => [z, i]).filter(([z]) => z.r === b.r && z.r !== 'P'); const g = cand.sort((p, q) => ((db(p[0].id) || {}).ovr || 0) - ((db(q[0].id) || {}).ovr || 0))[0] || (b.r === 'P' ? my.list.map((z, i) => [z, i]).find(([z]) => z.r === 'P') : null);
      if (g) { swap(g[1], b); rq.done = dsNow(); } }
    else if (my.list.some(z => (db(z.id) || {}).id === rq.pid)) rq.done = dsNow();      // era già titolare
  }
  // la linea che hai dato al mister
  if (st.line === 'gio' || (st.line === 'rot' && !cup) || (cup && st.line !== 'tit')) {
    let n = st.line === 'gio' ? 2 : cup ? 2 : 1;
    my.list.forEach((z, i) => {
      if (n <= 0 || z.r === 'P' || (rq && (db(z.id) || {}).id === rq.pid)) return;
      const x = db(z.id); if (!x) return;
      const pool = my.bench.filter(b => b.r === z.r).map(b => [b, db(b.id)]).filter(([, y]) => y);
      const pickB = st.line === 'gio' ? pool.filter(([, y]) => plEta(y) <= 21).sort((p, q) => q[1].ovr - p[1].ovr)[0]
        : (typeof fatOf === 'function' && fatOf(x) > 50) || cup ? pool.sort((p, q) => q[1].ovr - p[1].ovr)[0] : null;
      if (pickB && (st.line !== 'gio' || plEta(x) > 21)) { swap(i, pickB[0]); n--; }
    });
  }
}
// dopo la partita: il mister ti racconta com'è andato quello che gli avevi chiesto di far giocare
function dsAfterMatch(LM) {
  if (!dsOn() || !LM || LM.mode !== 'exec') return;
  const st = dsSt(), rq = st.req; if (!rq || !rq.done || rq.rep || rq.done !== LM.season * 60 + LM.week) return;
  const p = lmFinal(LM)[LM.mySide].flat().find(z => (psDbOf(z.id) || {}).id === rq.pid), x = DB.pl[rq.pid]; if (!x) return;
  rq.rep = 1; st.req = null;
  if (!p) { addMsg('Allenatore — ' + dsCoach(), 'Non è entrato: ' + x.cognome, `Alla fine ${x.cognome} non è sceso in campo: la partita non lo permetteva. Ci riproviamo.`); return; }
  const v = p.sv ? null : p.v, g = p.g.length, good = v != null && v >= 6.5;
  dsRel(good ? 2 : v != null && v < 5.5 ? -1 : 0.5);
  addMsg('Allenatore — ' + dsCoach(), `Com'è andato ${x.cognome}`, `Come mi avevi chiesto ho fatto giocare ${x.nome} ${x.cognome} (${LM.comp}): ${p.mins} minuti${v != null ? ', voto ' + v.toFixed(1) : ''}${g ? ', ' + g + ' gol' : ''}${p.a ? ', ' + p.a + ' assist' : ''}.\n\n` +
    (good ? 'Mi è piaciuto: si è meritato altre occasioni.' : v != null && v < 5.5 ? 'Non era pronto: per ora resta dietro agli altri.' : 'Prestazione ordinaria: deve crescere, ma può servire.'));
  if (good && typeof MK === 'function') MK().kn[x.id] = 100;
}

/* ---------- riunioni con il mister ---------- */
function dsCan(k, wk) { const st = dsSt(); return !st.cd[k] || st.cd[k] + (wk || 1) <= dsNow(); }
function dsNextCup() {
  const me = dsMine();
  for (const lm of (S.weekMatches || [])) if (lm.week === S.week && lm.cupRef && !lm.post) return true;
  return typeof cupsCard === 'function' && /\bprossimo|da giocare/i.test(cupsCard(me) || '');
}
function dsPlay(pid, k) {
  if (!dsCan('play')) return 'Ne avete già parlato questa settimana';
  const st = dsSt(), x = DB.pl[pid]; if (!x || x.cl !== dsMine()) return '';
  const ros = rosterOf(dsMine()), xi = dbBestXI(ros), w = xi.filter(y => y.ruolo === x.ruolo).sort((a, b) => a.ovr - b.ovr)[0];
  st.cd.play = dsNow();
  if (xi.includes(x)) return `${dsCoach()}: «${x.cognome} gioca già, è un titolare.»`;
  const gap = w ? Math.max(0, w.ovr - x.ovr) : 0;
  const p = clamp(0.3 + st.rel / 140 + (k === 'cup' ? 0.3 : k === 'any' ? 0.15 : 0) - gap / 12, 0.05, 0.97);
  if (R() < p) { st.req = { pid, k, w: dsNow() }; if (k !== 'cup' && gap > 4) dsRel(-1.5);
    return `${dsCoach()}: «D'accordo, ${x.cognome} gioca ${k === 'cup' ? 'la prossima partita di coppa' : k === 'any' ? 'la prossima partita' : 'la prossima di campionato'}. Poi ti dico.»`; }
  dsRel(-2);
  return `${dsCoach()}: «${gap > 4 ? 'Non è pronto: davanti a lui ci sono giocatori molto più forti.' : 'Adesso no: la squadra ha bisogno di equilibrio.'} Decido io la formazione.»`;
}
// il confronto sulla squadra: chi va, chi delude, dove serve un rinforzo
function dsTalk() {
  if (!dsCan('talk', 2)) return null;
  const st = dsSt(); st.cd.talk = dsNow(); dsRel(1);
  const me = dsMine(), ros = rosterOf(me).filter(x => x.cl === me), av = x => psAvg(x);
  const played = ros.filter(x => psSeason(x) && psSeason(x)[5] >= 3).sort((a, b) => av(b) - av(a));
  const comp = compOfClub(me), mates = comp ? comp.teams.filter(id => id !== me) : [];
  const roleAvg = (cid, r) => { const l = dbBestXI(rosterOf(cid)).filter(x => x.ruolo === r); return l.length ? l.reduce((a, x) => a + x.ovr, 0) / l.length : 0; };
  const gaps = ['P', 'D', 'C', 'A'].map(r => [r, roleAvg(me, r) - mates.reduce((a, id) => a + roleAvg(id, r), 0) / Math.max(1, mates.length)]).sort((a, b) => a[1] - b[1]);
  const need = gaps[0], young = ros.filter(x => plEta(x) <= 21).sort((a, b) => b.ovr - a.ovr)[0];
  const t = `Ho parlato a lungo con ${dsCoach()}.\n\n` +
    (played.length ? `Chi sta andando forte: ${played.slice(0, 3).map(x => x.cognome + ' (media ' + av(x).toFixed(2) + ')').join(', ')}.\nChi delude: ${played.slice(-2).reverse().map(x => x.cognome + ' (' + av(x).toFixed(2) + ')').join(', ')}.\n` : 'È presto per giudicare i singoli: servono più partite.\n') +
    `\nIl reparto più debole rispetto alle altre del campionato: ${ROLES[need[0]].name.toLowerCase()}${need[1] < -1 ? ' (siamo sotto la media)' : ' (ma siamo nella media)'}. ` +
    (need[1] < -1 ? `«Se c'è la possibilità, mi serve un ${ROLES[need[0]].name.toLowerCase()} che parta titolare.»` : '«Questa rosa mi basta: piuttosto teniamo i migliori.»') +
    (young ? `\n\nDei giovani gli piace ${young.nome} ${young.cognome} (${plEta(young)} anni): «Se gioca qualche partita cresce in fretta.»` : '');
  st.talk = { w: dsNow(), t, need: need[0] };
  addMsg('Allenatore — ' + dsCoach(), 'Confronto sulla squadra', t);
  return t;
}
function dsSetLine(k) {
  const st = dsSt(); if (st.line === k) return '';
  if (!dsCan('line', 2)) return 'Avete cambiato indicazioni da poco: lascialo lavorare';
  st.cd.line = dsNow();
  if (st.rel < 30 && k !== 'eq') { dsRel(-2); return `${dsCoach()}: «La squadra la gestisco io.» Il rapporto è troppo teso per dargli indicazioni.`; }
  st.line = k; dsRel(k === 'eq' ? 2 : -1);
  return `${dsCoach()} ne prende nota: «${DS_LINE[k]}».`;
}

/* ---------- il mister (e non solo) ti cerca ---------- */
EVENTS.push(
  { k: 'd_rinf', from: () => 'Allenatore — ' + dsCoach(), when: () => false, t: (c, d) => 'Il mister chiede un ' + d.rn,
    b: (c, d) => `«Direttore, ci manca un ${d.rn} vero. Così facciamo fatica: ${d.why}» ${dsCoach()} vuole sapere cosa intendi fare.`, def: 1,
    o: [['Ci lavoro subito: cerco un titolare', (c, m) => { dsRel(3); dsSt().want = m.data.r; return { _r: 'Il mister apprezza. In Cerca giocatori trovi già il filtro sul ruolo.' }; }, ''],
        ['Non ci sono soldi: lavora con questi', () => { dsRel(-4); return { _r: 'Il mister non è contento, ma andrà avanti.' }; }, ''],
        ['Proponigli di far crescere un giovane della rosa', () => { dsRel(-1); dsSt().line = 'gio'; return { _r: 'Il mister ci prova: più spazio ai giovani.' }; }, '']] },
  { k: 'd_scont', from: (c, d) => 'Procuratore di ' + d.n, when: () => false, t: (c, d) => d.n + ' chiede più spazio',
    b: (c, d) => `${d.n} gioca poco (${d.pres} presenze) e non ci sta: il suo procuratore chiede chiarezza. «O gioca, o a gennaio vuole andare via.»`, def: 2,
    o: [['Parlo con il mister: deve dargli una possibilità', (c, m) => { dsSt().req = { pid: m.data.pid, k: 'any', w: dsNow() }; dsRel(-1.5); return { _r: 'Il mister lo farà giocare la prossima partita, controvoglia.' }; }, ''],
        ['Lo metto sul mercato', (c, m) => { if (typeof MK === 'function') MK().sale[m.data.pid] = 'v'; return { _r: 'È in vendita: le offerte arrivano a mercato aperto.' }; }, ''],
        ['Deve lavorare e aspettare il suo momento', (c, m) => { const x = DB.pl[m.data.pid]; if (x) x.str = clamp((x.str || 30) + 15, 0, 100); return { _r: 'Il giocatore incassa, ma è nervoso.' }; }, '']] },
  { k: 'd_lite', from: () => 'Allenatore — ' + dsCoach(), when: () => false, t: (c, d) => 'Lite tra il mister e ' + d.n,
    b: (c, d) => `In allenamento ${d.n} ha risposto male a ${dsCoach()} davanti a tutti. Il mister vuole che la società stia dalla sua parte.`, def: 2,
    o: [['Sto con il mister: multa al giocatore', (c, m) => { dsRel(4); const x = DB.pl[m.data.pid]; if (x) x.str = clamp((x.str || 30) + 20, 0, 100); return { _r: 'Il mister si sente sostenuto; il giocatore è furioso.' }; }, ''],
        ['Difendo il giocatore', () => { dsRel(-5); return { _r: 'Il giocatore ti ringrazia, il mister molto meno.' }; }, ''],
        ['Li faccio parlare e chiudiamo qui', () => { const ok = R() < 0.6; dsRel(ok ? 2 : -1); return { _r: ok ? 'Chiarimento sincero: tutto risolto.' : 'Si sono stretti la mano, ma la tensione resta.' }; }, '']] },
  { k: 'd_proc', from: (c, d) => 'Procuratore — ' + d.ag, when: () => false, t: (c, d) => 'Ti propongo ' + d.n,
    b: (c, d) => `Buongiorno direttore, sono ${d.ag}. Seguo ${d.n} (${d.eta} anni, ${d.rn}${d.cl ? ', ' + d.cl : ', svincolato'}): fa al caso vostro. Le mando le sue partite?`, def: 1,
    o: [['Sì: mettilo nella lista obiettivi', (c, m) => { const mm = MK(); if (!mm.short.includes(m.data.pid)) mm.short.push(m.data.pid); mm.kn[m.data.pid] = Math.max(mm.kn[m.data.pid] || 0, 55); return { _r: 'Video ricevuti: ora lo conosci meglio, è nella lista obiettivi.' }; }, ''],
        ['No, grazie', () => ({ _r: 'Il procuratore saluta e riattacca.' }), '']] }
);
function dsEvents() {
  const st = dsSt(), me = dsMine(), c = club(me);
  // le decisioni non prese in tempo
  S.msgs.forEach(m => { if (m.type === 'event' && m.state === 'open' && /^d_/.test(m.ev || '') && (m.exp < S.week || (S.week === 1 && m.exp > 40))) resolveEvent(m.id, -1, true); });
  if (S.msgs.some(m => m.type === 'event' && m.state === 'open' && /^d_/.test(m.ev || ''))) return;
  if (S.week > END_WEEK && S.week < 47) return;            // estate: niente
  if (R() > 0.17) return;
  const ev = k => EVENTS.find(e => e.k === k), ros = rosterOf(me).filter(x => x.cl === me), xi = new Set(dbBestXI(ros).map(x => x.id));
  const r = R();
  if (r < 0.3) {
    const comp = compOfClub(me), roleAvg = (cid, q) => { const l = dbBestXI(rosterOf(cid)).filter(x => x.ruolo === q); return l.length ? l.reduce((a, x) => a + x.ovr, 0) / l.length : 0; };
    const g = ['D', 'C', 'A'].map(q => [q, roleAvg(me, q) - comp.teams.reduce((a, id) => a + roleAvg(id, q), 0) / comp.teams.length]).sort((a, b) => a[1] - b[1])[0];
    if (g[1] < -1.5) spawnEvent(ev('d_rinf'), { r: g[0], rn: ROLES[g[0]].name.toLowerCase(), why: g[0] === 'A' ? 'non segniamo abbastanza.' : g[0] === 'D' ? 'prendiamo troppi gol.' : 'a centrocampo andiamo sotto.' });
  } else if (r < 0.55) {
    const x = ros.filter(y => !xi.has(y.id) && plEta(y) >= 21 && psSeason(y) !== null ? psSeason(y)[1] < S.week / 4 : !xi.has(y.id)).sort((a, b) => b.ovr - a.ovr)[0];
    if (x && S.week > 6 && S.week < END_WEEK) spawnEvent(ev('d_scont'), { pid: x.id, n: x.nome + ' ' + x.cognome, pres: psSeason(x) ? psSeason(x)[1] : 0 });
  } else if (r < 0.7) {
    const x = pick(ros.filter(y => plEta(y) >= 22)); if (x && S.week < END_WEEK) spawnEvent(ev('d_lite'), { pid: x.id, n: x.nome + ' ' + x.cognome });
  } else {
    const need = st.want || pick(['D', 'C', 'A']), lo = c.str - 2, hi = c.str + 5;
    const l = Object.values(DB.pl).filter(y => y.ruolo === need && y.cl !== me && y.cl !== -2 && y.cl !== -3 && !y.ext && y.ovr >= lo && y.ovr <= hi && plEta(y) <= 30 && (y.cl === -1 || Math.abs(club(y.cl).tier - c.tier) <= 1)).slice(0, 200);
    const x = l.length ? pick(l) : null;
    if (x) spawnEvent(ev('d_proc'), { pid: x.id, n: x.nome + ' ' + x.cognome, eta: plEta(x), rn: ROLES[x.ruolo].name.toLowerCase(), cl: x.cl >= 0 ? club(x.cl).name : '', ag: pick(NOMI) + ' ' + pick(COGNOMI) });
  }
}

/* ---------- osservatori in missione nel mondo ---------- */
const DS_ZONES = {
  N: { n: 'Italia del Nord', it: 'N' }, C: { n: 'Italia del Centro', it: 'C' }, S: { n: 'Italia del Sud', it: 'S' }, I: { n: 'Sicilia e Sardegna', it: 'I' },
  ENG: { n: 'Inghilterra', fx: 'ENG' }, ESP: { n: 'Spagna', fx: 'ESP' }, GER: { n: 'Germania', fx: 'GER' }, FRA: { n: 'Francia', fx: 'FRA' }, POR: { n: 'Portogallo', fx: 'POR' }, NED: { n: 'Olanda', fx: 'NED' },
  SAM: { n: 'Sud America', ext: ['BRA', 'ARG', 'URU', 'COL', 'ECU', 'PAR'], q: 1.1 }, AFR: { n: 'Africa', ext: ['SEN', 'CIV', 'NGA', 'GHA', 'MAR', 'CMR', 'MLI'], q: 1.05 },
  EST: { n: 'Europa dell\'Est', ext: ['CRO', 'SRB', 'POL', 'CZE', 'UKR', 'HUN', 'ROU', 'SLO'], q: 1 }, SCA: { n: 'Scandinavia', ext: ['NOR', 'SWE', 'DEN', 'FIN'], q: 0.95 },
  BEN: { n: 'Belgio, Svizzera, Austria, Scozia', ext: ['BEL', 'SUI', 'AUT', 'SCO'], q: 0.97 }
};
const DS_PAESE = { BRA: 'Brasile', ARG: 'Argentina', URU: 'Uruguay', COL: 'Colombia', ECU: 'Ecuador', PAR: 'Paraguay', SEN: 'Senegal', CIV: 'Costa d\'Avorio', NGA: 'Nigeria', GHA: 'Ghana', MAR: 'Marocco', CMR: 'Camerun', MLI: 'Mali',
  CRO: 'Croazia', SRB: 'Serbia', POL: 'Polonia', CZE: 'Rep. Ceca', UKR: 'Ucraina', HUN: 'Ungheria', ROU: 'Romania', SLO: 'Slovenia', NOR: 'Norvegia', SWE: 'Svezia', DEN: 'Danimarca', FIN: 'Finlandia', BEL: 'Belgio', SUI: 'Svizzera', AUT: 'Austria', SCO: 'Scozia' };
const DS_NOMI = { BRA: ['Gabriel', 'Lucas', 'Matheus', 'Pedro', 'Rafael', 'Vinícius', 'Thiago', 'Felipe', 'Bruno', 'Igor', 'João', 'Endrick'], ARG: ['Santiago', 'Matías', 'Nicolás', 'Facundo', 'Lautaro', 'Julián', 'Thiago', 'Valentín', 'Franco', 'Enzo'],
  URU: ['Facundo', 'Agustín', 'Rodrigo', 'Federico', 'Maximiliano', 'Nahitan'], COL: ['Juan', 'Andrés', 'Luis', 'Jhon', 'Daniel', 'Yerry'], ECU: ['Moisés', 'Piero', 'Kendry', 'Willian'], PAR: ['Miguel', 'Julio', 'Diego', 'Ramón'],
  SEN: ['Moussa', 'Ismaïla', 'Pape', 'Cheikh', 'Idrissa', 'Lamine', 'Nicolas'], CIV: ['Franck', 'Wilfried', 'Serge', 'Simon', 'Yann', 'Ibrahim'], NGA: ['Victor', 'Samuel', 'Ademola', 'Kelechi', 'Wilfred', 'Chidera'], GHA: ['Mohammed', 'Kamaldeen', 'Inaki', 'Thomas', 'Kwame'],
  MAR: ['Achraf', 'Youssef', 'Hakim', 'Sofiane', 'Bilal', 'Azzedine'], CMR: ['André', 'Bryan', 'Carlos', 'Vincent'], MLI: ['Yves', 'Amadou', 'Moussa', 'Hamari'] };
const DS_COGN = { BRA: ['Silva', 'Santos', 'Oliveira', 'Souza', 'Pereira', 'Costa', 'Rodrigues', 'Almeida', 'Nascimento', 'Lima', 'Araújo', 'Ferreira', 'Carvalho', 'Gomes', 'Ribeiro', 'Martins'],
  ARG: ['González', 'Rodríguez', 'Fernández', 'López', 'Martínez', 'Díaz', 'Pérez', 'Gómez', 'Romero', 'Sosa', 'Álvarez', 'Benítez', 'Acosta', 'Medina'], URU: ['Rodríguez', 'Suárez', 'Cáceres', 'Valverde', 'Bentancur', 'Olivera', 'Araújo'],
  COL: ['Rodríguez', 'Gómez', 'Muñoz', 'Mina', 'Cuadrado', 'Arias', 'Borja', 'Sánchez'], ECU: ['Caicedo', 'Hincapié', 'Estupiñán', 'Plata', 'Valencia'], PAR: ['Almirón', 'Gómez', 'Enciso', 'Romero', 'Sanabria'],
  SEN: ['Diallo', 'Sarr', 'Mané', 'Koulibaly', 'Gueye', 'Ndiaye', 'Diatta', 'Mendy', 'Camara', 'Seck'], CIV: ['Koné', 'Kessié', 'Zaha', 'Bamba', 'Traoré', 'Coulibaly', 'Diallo'], NGA: ['Osimhen', 'Okafor', 'Ndidi', 'Chukwueze', 'Iheanacho', 'Lookman', 'Ajayi', 'Onyeka'],
  GHA: ['Partey', 'Kudus', 'Ayew', 'Williams', 'Salisu', 'Mensah', 'Asante'], MAR: ['Hakimi', 'En-Nesyri', 'Ziyech', 'Amrabat', 'Ounahi', 'Mazraoui', 'Saibari'], CMR: ['Anguissa', 'Mbeumo', 'Onana', 'Toko Ekambi', 'Ngadeu'], MLI: ['Bissouma', 'Haidara', 'Traoré', 'Diarra', 'Touré'] };
const DS_CLUBS = { BRA: ['Atlético Mineiro Jr', 'Fluminense Jovem', 'Santos Praia', 'Grêmio Sul', 'Bahia Esporte', 'Athletico do Paraná'], ARG: ['Boca del Plata', 'River Norte', 'Rosario Central Jr', 'Vélez Sur', 'Racing Avellaneda', 'Lanús Granate'],
  URU: ['Nacional Montevideo', 'Peñarol Aurinegro', 'Defensor Violeta'], COL: ['Atlético Nacional Verde', 'Millonarios Azul', 'Junior Barranquilla'], ECU: ['Independiente del Valle Jr', 'Barcelona Guayaquil'], PAR: ['Olimpia Asunción', 'Cerro Porteño'],
  SEN: ['Génération Foot', 'Diambars Saly', 'Casa Sports'], CIV: ['ASEC Mimosas', 'Africa Sports Abidjan'], NGA: ['Enyimba Aba', 'Remo Stars', 'Kano Pillars'], GHA: ['Right to Dream', 'Asante Kotoko', 'Hearts of Oak'],
  MAR: ['Raja Casablanca', 'Wydad Rossi', 'FUS Rabat'], CMR: ['Coton Sport', 'Canon Yaoundé'], MLI: ['Djoliba AC', 'Stade Malien'] };
function dsExtName(nat) {
  const n = DS_NOMI[nat] ? pick(DS_NOMI[nat]) : pick(['Luka', 'Marko', 'Ivan', 'Nikola', 'Jonas', 'Oliver', 'Lucas', 'Emil', 'Filip', 'Adam', 'Mateo', 'Erik', 'Viktor', 'Kristian']);
  const c = DS_COGN[nat] ? pick(DS_COGN[nat]) : NAT_COGN[nat] ? pick(NAT_COGN[nat]) : pick(COGNOMI);
  return [n, c];
}
function dsExtClub(nat) { return DS_CLUBS[nat] ? pick(DS_CLUBS[nat]) : pick(['FC', 'Sporting', 'Dinamo', 'Olimpija', 'Rapid', 'Union']) + ' ' + pick(['Nord', 'Sud', 'Capitale', 'Città', 'Est', 'Ovest', 'Porto']); }
function dsMisFree() { const m = MK(); return mkScouts() - m.sc.length - (m.mis || []).length; }
function dsSendMission(z, r, amax) {
  if (!DS_ZONES[z]) return '';
  if (dsMisFree() <= 0) return `Tutti i tuoi osservatori (${mkScouts()}) sono già impegnati`;
  const m = MK(), far = DS_ZONES[z].ext || DS_ZONES[z].fx ? 3 : 2;
  (m.mis = m.mis || []).push({ z, r: r || '', amax: amax || 23, due: mkNow() + far + (DS_ZONES[z].ext && R() < 0.5 ? 1 : 0), from: mkNow() });
  return `Osservatore in partenza per ${DS_ZONES[z].n}: torna tra ${far}-${far + 1} settimane con le sue segnalazioni`;
}
function dsMissionWeek() {
  const m = MK(), now = mkNow(), e = S.exec, me = club(dsMine());
  m.mis = (m.mis || []).filter(s => {
    if (s.due > now) return true;
    const Z = DS_ZONES[s.z], val = e.attrs.val, n = 3 + (val >= 14 ? 1 : 0) + (R() < 0.4 ? 1 : 0), found = [];
    const okR = x => !s.r || x.ruolo === s.r, okA = x => plEta(x) <= s.amax;
    if (Z.it || Z.fx) {
      const pool = Object.values(DB.pl).filter(x => x.cl >= 0 && x.cl !== me.id && okR(x) && okA(x) && !x.ext && (Z.it ? !club(x.cl).nat && typeof areaOf === 'function' && areaOf(club(x.cl)) === Z.it : club(x.cl).nat === Z.fx));
      // l'occhio dell'osservatore: più è bravo il DS, più le segnalazioni sono buone (potenziale con un po' di errore)
      pool.forEach(x => x._sc = Math.max(x.pa, x.ovr) + gauss() * (16 - val / 2) * 0.5 - Math.max(0, x.ovr - me.str - 6));
      pool.sort((a, b) => b._sc - a._sc).slice(0, n).forEach(x => { delete x._sc; found.push(x); });
      pool.forEach(x => delete x._sc);
    } else {
      for (let i = 0; i < n; i++) {
        const nat = pick(Z.ext), [nome, cognome] = dsExtName(nat), age = Math.round(clamp(s.amax - Math.abs(gauss()) * 3 - R() * 2, 16, s.amax));
        const ruolo = s.r || pick(['D', 'C', 'C', 'A', 'A', 'D', 'P']);
        const lvl = me.str * interp(AGE_CURVE, age) / interp(AGE_CURVE, 26) + gauss() * 4 + (val - 10) * 0.25 + (Z.q - 1) * 10;
        const x = dbNewPlayer({ ruolo, ovr: Math.max(20, lvl), age: age + R() * 0.8, cl: -1, nome, cognome, ct: 3 });
        x.pa = Math.round(clamp(Math.max(x.pa, x.ovr / interp(AGE_CURVE, age) * rnd(0.98, 1.2) * Z.q), x.ovr, 99) * 10) / 10;
        x.naz = nat; x.ext = { n: dsExtClub(nat), paese: DS_PAESE[nat] || nat, fee: Math.max(20000, Math.round(playerValue(x.ovr, age, me.tier) * rnd(0.7, 1.3) * (1 + Math.max(0, x.pa - x.ovr) / 50) / 5000) * 5000), until: now + 16 };
        found.push(x);
      }
    }
    m.found = (m.found || []).concat(found.map(x => x.id)).slice(-60);
    found.forEach(x => { m.kn[x.id] = Math.round(clamp(Math.max(m.kn[x.id] || 0, 55 + val * 1.5), 0, 95)); });
    const line = x => { const p = mkEstPot(x); return `• ${mkNm(x)}, ${plEta(x)} anni, ${mkR(x)} — ${x.cl >= 0 ? club(x.cl).name + ' (' + lgName(club(x.cl)) + ')' : x.ext.n + ' (' + x.ext.paese + '), cartellino ' + eur(x.ext.fee)} · livello ${Math.round(mkEst(x)[2])}, potenziale ${Math.round(p[0])}-${Math.round(p[1])}`; };
    addMsg('Osservatori — ' + me.name, 'Missione in ' + Z.n + ': ' + found.length + ' segnalati', `Il nostro osservatore è tornato da ${Z.n}${s.r ? ' (cercava: ' + ROLES[s.r].name.toLowerCase() + ')' : ''}, giocatori fino a ${s.amax} anni.\n\n${found.map(line).join('\n')}\n\nLi trovi in Cerca giocatori (mostra «Talenti all'estero» per chi gioca fuori dai campionati del gioco) e nella pagina Osservatori.${Z.ext ? ' Per quelli all\'estero si paga il cartellino al loro club quando firmano con noi.' : ''}`, { pl: found.map(x => x.id), plk: 'ds' });
    return false;
  });
  // i talenti stranieri non presi tornano nell'ombra
  for (const id in DB.pl) { const x = DB.pl[id]; if (x.ext && x.cl === -1 && x.ext.until < now && !(m.short || []).includes(x.id) && !(m.neg || []).some(n => n.pid === x.id && n.st !== 'ko' && n.st !== 'ok')) { delete DB.pl[id]; } }
}

/* ---------- la settimana del DS ---------- */
function dsWeek() {
  if (!dsOn()) return;
  const st = dsSt();
  // il rapporto con il mister segue i risultati
  const lm = (S.weekMatches || []).filter(x => x.week === S.week && x.season === S.season && x.mode === 'exec');
  lm.forEach(x => { const s = lmStats(x, x.M.len), g = s[x.mySide].g - s[1 - x.mySide].g; dsRel(g > 0 ? 0.6 : g < 0 ? -0.4 : 0); });
  dsRel((55 - st.rel) * 0.01);
  if (st.req && st.req.w + 6 < dsNow()) st.req = null;
  if (typeof S.exec.cl.coach === 'object' && st.coachN !== dsCoach()) { st.coachN = dsCoach(); st.rel = 55; st.line = 'eq'; st.req = null; }   // allenatore nuovo: si riparte
  dsMissionWeek();
  dsEvents();
}

/* ---------- pagina: il mister ---------- */
function dsMisterView() {
  if (!dsOn()) return '<div class="card"><p class="mute">Le riunioni con l\'allenatore sono del direttore sportivo e del direttore tecnico.</p></div>';
  const st = dsSt(), me = dsMine(), ros = rosterOf(me).filter(x => x.cl === me).sort((a, b) => MK_ORDER[a.ruolo] - MK_ORDER[b.ruolo] || b.ovr - a.ovr), xi = new Set(dbBestXI(ros).map(x => x.id));
  const rl = dsRelTxt(st.rel), k = S.exec.cl.coach, rq = st.req && DB.pl[st.req.pid];
  return `<div class="grid" style="grid-template-columns:minmax(0,1fr)">
   <div class="card"><h2>L'allenatore: ${esc(dsCoach())}</h2><div class="kv">
    <span>Rapporto con te</span><span><span class="cbar" style="display:inline-block;width:120px;vertical-align:middle"><i style="width:${st.rel}%;background:${st.rel >= 55 ? '#16a34a' : st.rel >= 35 ? '#f59e0b' : '#dc2626'}"></i></span> <b class="${rl[1]}">${rl[0]}</b> (${Math.round(st.rel)})</span>
    <span>Qualità</span><span>${starsOf(k.q * 5)}</span>
    <span>Le tue indicazioni</span><span>${DS_LINE[st.line]}</span>
    ${rq ? `<span>Gli hai chiesto</span><span>di far giocare <b>${esc(mkNm(rq))}</b> (${st.req.k === 'cup' ? 'in coppa' : st.req.k === 'any' ? 'la prossima partita' : 'in campionato'})${st.req.done ? ' — fatto, aspetta il suo giudizio' : ''}</span>` : ''}</div>
    <p class="mute" style="font-size:.82rem">Un buon rapporto rende il mister più disponibile alle tue richieste. Sale con le vittorie e quando lo sostieni, scende se gli imponi le tue scelte o lo lasci solo.</p></div>
   <div class="card"><h3>Riunione</h3>
    <div style="margin-bottom:10px"><b>Fallo giocare</b> <span class="mute">— per valutare un giocatore, o per dargli una possibilità</span><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:4px">
     <select id="dsPl" style="width:auto">${ros.filter(x => !xi.has(x.id)).map(x => `<option value="${x.id}">${esc(mkNm(x))} (${posLab(x).replace(/<[^>]+>/g, '')}, ${plEta(x)} anni)</option>`).join('')}</select>
     <select id="dsK" style="width:auto"><option value="cup">nella prossima partita di coppa</option><option value="lg">nella prossima di campionato</option><option value="any">nella prossima partita</option></select>
     <button class="pri" id="dsPlay" ${dsCan('play') ? '' : 'disabled title="Una richiesta a settimana"'}>Chiediglielo</button></div></div>
    <div style="margin-bottom:10px"><b>Confronto sulla squadra</b> <span class="mute">— chi va, chi delude, dove serve un rinforzo</span><div style="margin-top:4px"><button id="dsTalk" ${dsCan('talk', 2) ? '' : 'disabled title="Ogni due settimane"'}>Parliamone</button></div>
     ${st.talk ? `<div class="mute" style="white-space:pre-line;font-size:.85rem;margin-top:6px">${esc(st.talk.t)}</div>` : ''}</div>
    <div><b>Indicazioni sulla gestione</b><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:4px">${Object.entries(DS_LINE).map(([key, n]) => `<button data-dsl="${key}" class="${st.line === key ? 'pri' : ''}">${n}</button>`).join('')}</div>
     <p class="mute" style="font-size:.8rem">Più spazio ai giovani: un paio di ragazzi sotto i 22 anni in campo (crescono di più). Turnover: chi è stanco riposa e in coppa giocano le seconde linee. Punta sui titolari: sempre i migliori, anche in coppa.</p></div></div></div>`;
}
function dsMisterBind() {
  const go = t => { if (t) toast(t); saveLocal(); setTimeout(render, 0); };
  if ($('#dsPlay')) $('#dsPlay').onclick = () => go(dsPlay(+$('#dsPl').value, $('#dsK').value));
  if ($('#dsTalk')) $('#dsTalk').onclick = () => { dsTalk(); go(''); };
  document.querySelectorAll('[data-dsl]').forEach(b => b.onclick = () => go(dsSetLine(b.dataset.dsl)));
}
// card nella pagina Osservatori
function dsMisHTML() {
  if (!dsOn()) return '';
  const m = MK(), mis = m.mis || [], found = (m.found || []).map(id => DB.pl[id]).filter(Boolean).slice(-12).reverse();
  return `<div class="card" style="grid-column:1/-1"><h3>Missioni nel mondo</h3>
   <div class="row" style="gap:6px;flex-wrap:wrap"><select id="dsZ" style="width:auto">${Object.entries(DS_ZONES).map(([k, z]) => `<option value="${k}">${z.n}</option>`).join('')}</select>
    <select id="dsR" style="width:auto"><option value="">tutti i ruoli</option>${['P', 'D', 'C', 'A'].map(r => `<option value="${r}" ${dsSt().want === r ? 'selected' : ''}>${ROLES[r].name}</option>`).join('')}</select>
    <select id="dsA" style="width:auto">${[19, 21, 23, 26, 30].map(a => `<option value="${a}" ${a === 23 ? 'selected' : ''}>fino a ${a} anni</option>`).join('')}</select>
    <button class="pri" id="dsMis" ${dsMisFree() > 0 ? '' : 'disabled title="Osservatori tutti impegnati"'}>Manda un osservatore</button></div>
   ${mis.length ? `<p style="margin:8px 0 0">${mis.map(s => `🌍 ${DS_ZONES[s.z].n}${s.r ? ' (' + ROLES[s.r].name.toLowerCase() + ')' : ''}: torna tra ${Math.max(0, s.due - mkNow())} sett.`).join(' · ')}</p>` : ''}
   ${found.length ? `<h3 style="margin-top:10px">Ultimi segnalati</h3><table class="stack"><tr><th>Giocatore</th><th>Pos.</th><th class="n">Età</th><th>Dove gioca</th><th>Livello</th><th>Potenziale</th><th class="n">Costo</th><th></th></tr>${found.map(x => `<tr><td>${mkPlLink(x)} ${typeof natTag === 'function' ? natTag(x) : ''}</td><td>${posLab(x)}</td><td class="n">${plEta(x)}</td><td>${mkClLink(x.cl, x)}</td><td>${mkStars(x)}</td><td>${rangeStars(...mkEstPot(x))}</td><td class="n">${x.ext ? eur(x.ext.fee) : x.cl >= 0 ? eur(mkValue(x)) : '—'}</td><td class="n"><button data-mka="sl" data-id="${x.id}">${(m.short || []).includes(x.id) ? '★' : '☆'}</button> <button class="pri" data-mka="bid" data-id="${x.id}">Tratta</button></td></tr>`).join('')}</table>` : ''}
   <p class="mute" style="font-size:.8rem">Le missioni usano gli stessi osservatori delle relazioni (${mkScouts()} per la nostra categoria) e si possono fare in qualsiasi momento. In Italia e nei campionati esteri del gioco segnalano giocatori dell'anagrafe; in Sud America, Africa, Est Europa, Scandinavia e nelle Alpi scoprono talenti di club stranieri: firmano con noi pagando il cartellino al loro club (restano disponibili circa quattro mesi). Più sai valutare, migliori sono le segnalazioni.</p></div>`;
}
function dsMisBind() { if ($('#dsMis')) $('#dsMis').onclick = () => { toast(dsSendMission($('#dsZ').value, $('#dsR').value, +$('#dsA').value)); saveLocal(); setTimeout(render, 0); }; }

/* ---------- il mercato di una società, stagione per stagione ---------- */
const MV = { s: null };
function trSeasons(cid) { const l = [...new Set((DB && DB.tr || []).filter(r => r[6] === cid || r[7] === cid).map(r => r[0]))].sort((a, b) => b - a); return l; }
function clubMarketHTML(cid, compact) {
  if (!DB || !DB.tr) return '';
  const ss = trSeasons(cid); if (!ss.length) return compact ? '' : '<div class="card"><h3>Mercato della società</h3><p class="mute">Nessun movimento registrato ancora.</p></div>';
  const sel = ss.includes(MV.s) ? MV.s : ss[0], rows = DB.tr.filter(r => r[0] === sel && (r[6] === cid || r[7] === cid));
  const nm = id => id >= 0 ? `<a class="lnk" data-lc="${id}">${esc(club(id).name)}</a>` : id === -2 ? 'ritiro' : 'svincolati';
  const tip = t => esc(String(t).replace(/^acquisto dall'estero: (.*)$/, 'dall\'estero ($1)'));
  const ins = rows.filter(r => r[7] === cid), outs = rows.filter(r => r[6] === cid);
  const spent = ins.reduce((a, r) => a + (r[9] || 0), 0), got = outs.reduce((a, r) => a + (r[9] || 0), 0);
  const tb = (l, other) => l.length ? `<table class="stack"><tr><th>Giocatore</th><th>Ruolo</th><th class="n">Età</th><th>${other}</th><th>Operazione</th><th class="n">Cifra</th></tr>${l.map(r => `<tr><td>${DB.pl[r[2]] ? `<a class="lnk" data-lq="${r[2]}">${esc(r[3])}</a>` : esc(r[3])}</td><td>${r[4] ? ROLES[r[4]].name : ''}</td><td class="n">${r[5] || ''}</td><td>${nm(other === 'Da' ? r[6] : r[7])}</td><td class="mute">${tip(r[8])}</td><td class="n">${r[9] ? eur(r[9]) : '—'}</td></tr>`).join('')}</table>` : '<p class="mute">Nessuno.</p>';
  return `<div class="${compact ? '' : 'card'}"><h3>Mercato della società · ${seasonLabel(sel)}</h3>
   <div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:6px">${ss.map(s => `<button data-mvs="${s}" class="${s === sel ? 'pri' : ''}">${seasonLabel(s)}</button>`).join('')}</div>
   <div class="kv"><span>Speso</span><span>${eur(spent)}</span><span>Incassato</span><span>${eur(got)}</span><span>Saldo</span><span class="${got - spent >= 0 ? 'ok-t' : 'bad-t'}">${eur(got - spent)}</span></div>
   <h4 style="margin:10px 0 4px">Acquisti e arrivi (${ins.length})</h4>${tb(ins, 'Da')}<h4 style="margin:10px 0 4px">Cessioni e partenze (${outs.length})</h4>${tb(outs, 'A')}
   <p class="mute" style="font-size:.78rem">Le cifre dei trasferimenti tra le altre società sono stime del valore. Si tengono le ultime due stagioni di tutte le società e tutto lo storico di quelle in cui sei stato.</p></div>`;
}
if (typeof document !== 'undefined') document.addEventListener('click', ev => { const b = ev.target.closest('[data-mvs]'); if (!b) return; MV.s = +b.dataset.mvs; const md = b.closest('.modal'); if (md && typeof clubCard === 'function') { const box = b.closest('[data-cm]'); if (box) { box.innerHTML = clubMarketHTML(+box.dataset.cm, true); return; } } render(); });

/* ---------- in Posta: i giocatori segnalati dagli osservatori, con i pulsanti (V.0.22.0) ---------- */
function plMsgBox(m) {
  if (!m || !m.pl || !m.pl.length) return '';
  const box = rows => rows ? `<div class="card" style="margin-top:12px;background:var(--panel2)"><h3 style="margin-top:0">I giocatori della relazione</h3><div style="overflow-x:auto"><table>${rows}</table></div></div>` : '';
  if (m.plk === 'ds' && typeof mkMine === 'function' && mkMine() != null && DB) {
    const mm = MK();
    return box(m.pl.map(id => DB.pl[id]).filter(Boolean).map(x => `<tr><td>${mkPlLink(x)}</td><td>${posLab(x)}</td><td class="n">${plEta(x)}</td><td>${mkClLink(x.cl, x)}</td><td class="n" style="white-space:nowrap">
      <button data-mka="sl" data-id="${x.id}">${mm.short.includes(x.id) ? '★' : '☆'} Obiettivi</button> <button class="pri" data-mka="bid" data-id="${x.id}" ${x.cl === mkMine() ? 'disabled title="È già nostro"' : ''}>Tratta</button></td></tr>`).join(''));
  }
  if (m.plk === 'cm' && S.mode === 'coach' && typeof cmOn === 'function' && cmOn()) {
    const cm = cmState(), pend = new Set((cm.req || []).map(r => r.id));
    return box(m.pl.map(id => cm.pool.find(z => z.id === id)).filter(Boolean).map(x => `<tr><td><b>${esc(x.nome)} ${esc(x.cognome)}</b></td><td>${posLab(x)}</td><td class="n">${x.eta}</td><td>${x.from >= 0 ? esc(club(x.from).name) : 'svincolato'}</td><td class="n" style="white-space:nowrap">
      <button class="pri" data-cma="${x.id}" ${pend.has(x.id) ? 'disabled' : ''}>Chiedi al DS</button>${x.from >= 0 ? ` <button data-cmp="${x.id}">In prestito</button>` : ''}</td></tr>`).join(''));
  }
  return '';
}
function plMsgBind() {
  document.querySelectorAll('.card [data-cma]').forEach(b => b.onclick = () => { toast(cmAsk(b.dataset.cma, 'acq')); saveLocal(); render(); });
  document.querySelectorAll('.card [data-cmp]').forEach(b => b.onclick = () => { toast(cmAsk(b.dataset.cmp, 'prest')); saveLocal(); render(); });
}

/* ---------- V.0.25.8: l'umore dei giocatori della rosa per DS e presidente, i colloqui e i rinnovi ----------
   Umore = quanto gioca rispetto a quanto si aspetta (secondo il posto in rosa) più l'effetto dei colloqui, che si
   attenua col tempo. Un giocatore scontento chiede di più per rinnovare, o non rinnova; uno felice fa uno sconto. */
function dbUm(x) {
  if (!x || x.cl == null || x.cl < 0) return null;
  const ss = typeof psSeason === 'function' ? psSeason(x) : null, cp = typeof compOfClub === 'function' ? compOfClub(x.cl) : null, g = cp && cp.table && cp.table[x.cl] ? cp.table[x.cl].g || 0 : 0;
  const rk = typeof plRank === 'function' ? plRank(x) : 'rot', exp = { tit: 0.8, rot: 0.45, esu: 0.15 }[rk] || 0.45;
  let v = 62;
  if (g >= 4) v += (Math.min(1, (ss ? ss[1] : 0) / g) - exp) * 60;
  if (x.umB) { const wk = S.season * 60 + S.week - x.umB[1]; v += x.umB[0] * Math.pow(0.93, Math.max(0, wk)); }
  if (x.umP && S.season * 60 + S.week > x.umP) { x.umB = [(x.umB ? x.umB[0] : 0) - 15, S.season * 60 + S.week]; delete x.umP; }   // la promessa del contratto non mantenuta
  return clamp(Math.round(v), 0, 100);
}
function umAdd(x, d) { const now = S.season * 60 + S.week, cur = x.umB ? x.umB[0] * Math.pow(0.93, Math.max(0, now - x.umB[1])) : 0; x.umB = [Math.round((cur + d) * 10) / 10, now]; }
const DSUM_T = { lode: 'Fagli i complimenti', spazio: 'Chiedi al mister più spazio per lui', contr: 'Prometti il rinnovo del contratto', pazienza: 'Chiedigli pazienza', via: 'Digli che è sul mercato' };
function dsPlTalk(id, k) {
  const x = DB.pl[id], mine = typeof mkMine === 'function' ? mkMine() : null; if (!x || x.cl !== mine || !DSUM_T[k]) return '';
  const now = S.season * 60 + S.week; if (x.umC && x.umC > now) return `Con ${x.cognome} hai parlato da poco`;
  x.umC = now + 4;
  const e = S.exec, lea = e && e.attrs ? e.attrs.lea || 10 : 10, ok = R() < clamp(0.45 + lea / 40, 0.3, 0.95), u = dbUm(x);
  let txt = '';
  if (k === 'lode') { umAdd(x, 6); txt = '«Grazie direttore, fa piacere.» (umore +6)'; }
  else if (k === 'spazio') { umAdd(x, 10); if (typeof dsRel === 'function') dsRel(-3); txt = 'Ne hai parlato con il mister: lui non l\'ha presa benissimo (rapporto con il mister -3), ma il giocatore si sente considerato (umore +10).'; }
  else if (k === 'contr') { umAdd(x, 9); x.umP = now + 12; txt = `«Allora aspetto la proposta.» Hai 12 settimane per avviare il rinnovo (Rosa → Rinnova), altrimenti si sentirà preso in giro.`; }
  else if (k === 'pazienza') { if (ok) { umAdd(x, 4); txt = '«Va bene, aspetto il mio momento.» (umore +4)'; } else { umAdd(x, -4); txt = '«Pazienza? È tutta la stagione che aspetto.» (umore -4)'; } }
  else if (k === 'via') { umAdd(x, u != null && u < 35 ? 6 : -12); MK().sale[x.id] = 'v'; txt = u != null && u < 35 ? '«Meglio così, voglio giocare.» Ora è in vendita.' : '«Se non mi volete, me ne vado.» Ora è in vendita (umore in calo).'; }
  addMsg('Spogliatoio', 'Colloquio con ' + x.nome + ' ' + x.cognome, txt);
  return 'Colloquio fatto';
}
// il rinnovo promesso è partito: la promessa è mantenuta
function dsUmRenewed(x) { if (x && x.umP) { delete x.umP; umAdd(x, 5); } }
function dsUmHTML() {
  const e = S.exec, j = e && e.job; if (!j || !['ds', 'dt'].includes(j.role)) return '';
  const now = S.season * 60 + S.week, l = rosterOf(j.clubId).map(x => ({ x, u: dbUm(x) })).sort((a, b) => a.u - b.u);
  const face = v => typeof umFace === 'function' ? umFace(v) : '';
  return `<div class="card"><h3>Umore e colloqui</h3><table class="stack"><tr><th>Giocatore</th><th>Umore</th><th class="n">Presenze</th><th>Contratto</th><th>Colloquio</th></tr>
    ${l.map(({ x, u }) => { const ss = typeof psSeason === 'function' ? psSeason(x) : null, cd = x.umC && x.umC > now;
      return `<tr><td>${mkPlLink(x)} <span class="mute">${plEta(x)} anni</span></td><td style="white-space:nowrap">${face(u)} ${confBar(u)}</td><td class="n">${ss ? ss[1] : 0}</td>
        <td>${x.ct <= 1 ? '<span class="bad-t">scade</span>' : x.ct + ' stag.'}${x.umP ? ' <span class="gold">rinnovo promesso</span>' : ''}</td>
        <td>${cd ? `<span class="mute">tra ${x.umC - now} sett.</span>` : `<select data-dsum="${x.id}" style="width:auto"><option value="">Parla…</option>${Object.entries(DSUM_T).map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select>`}</td></tr>`; }).join('')}</table>
    <p class="mute" style="font-size:.8rem">L'umore dipende da quanto gioca rispetto al suo posto in rosa e dai colloqui. Chi è scontento chiede di più per rinnovare o non rinnova; chi è felice fa uno sconto. Le promesse vanno mantenute.</p></div>`;
}
function dsUmBind() { document.querySelectorAll('[data-dsum]').forEach(s => s.onchange = () => { if (!s.value) return; toast(dsPlTalk(+s.dataset.dsum, s.value)); saveLocal(); render(); }); }

/* ---------- V.0.25.9: promesse all'acquisto, il capitano voce dello spogliatoio, il presidente nello spogliatoio ---------- */
// [nome, quanto deve giocare (quota di presenze), quanto convince nel contratto]
const PRM_T = { tit: ['Sarà titolare', 0.65, 1.12], rot: ['Giocherà con continuità', 0.4, 1.06], gio: ['Spazio per crescere', 0.2, 1.03] };
// ogni 8 settimane di stagione: la promessa viene verificata; dopo una stagione scade
function prmWeek() {
  if (typeof DB === 'undefined' || !DB || !DB.pl || S.week > END_WEEK || S.week < 10) return;
  const mine = S.mode === 'exec' && typeof mkMine === 'function' ? mkMine() : null; if (mine == null) return;
  const now = S.season * 60 + S.week;
  rosterOf(mine).forEach(x => {
    const P = x.prm; if (!P || !PRM_T[P.k]) return;
    if (now - P.w > 60) { delete x.prm; return; }                 // dopo un anno la promessa è chiusa
    if (now - P.w < 8 || (P.ch && now - P.ch < 8)) return;
    P.ch = now;
    const ss = psSeason(x), cp = compOfClub(mine), g = cp && cp.table && cp.table[mine] ? cp.table[mine].g || 0 : 0; if (g < 5) return;
    const share = Math.min(1, (ss ? ss[1] : 0) / g), need = PRM_T[P.k][1];
    if (share + 0.08 < need) {
      umAdd(x, -12); P.ko = (P.ko || 0) + 1;
      addMsg('Il procuratore di ' + x.cognome, 'Promessa non mantenuta: ' + x.nome + ' ' + x.cognome, `Al momento dell'acquisto gli avevate promesso: «${PRM_T[P.k][0].toLowerCase()}». Ha giocato ${Math.round(share * 100)}% delle partite. Così non va: ${P.ko >= 2 ? 'vuole andare via.' : 'parlatene con il mister.'}`);
      if (P.ko >= 2) { MK().sale[x.id] = 'v'; delete x.prm; }
    } else umAdd(x, 2);
  });
}
// il capitano parla a nome della squadra (allenatore, DS, presidente)
function capWeek() {
  const now = S.season * 60 + S.week; if (S.week < 6 || S.week > END_WEEK) return;
  if (S.mode === 'coach') {
    const co = S.coach, t = co && co.team, j = co && co.job; if (!t || !j || j.role !== 'capo' || j.team !== 'S') return;
    const caps = clubCaps(j.clubId), cap = t.roster.find(x => x.id === caps.cap); if (!cap) return;
    const sad = t.roster.filter(x => x.um != null && x.um < 35), avg = t.roster.reduce((a, x) => a + (x.um == null ? 62 : x.um), 0) / t.roster.length;
    if (cap.um != null && cap.um < 35) t.morale = clamp(t.morale - 1, 10, 100);   // un capitano scontento pesa su tutti
    if (co.capW && now - co.capW < 8) return;
    if (sad.length >= 4 || avg < 45 || t.morale < 40) {
      co.capW = now;
      addMsg('Il capitano ' + cap.nome + ' ' + cap.cognome, 'Il capitano parla per la squadra', `Mister, parlo a nome del gruppo. ${t.morale < 40 ? 'Lo spogliatoio è giù: servono una vittoria e qualche parola giusta.' : 'Diversi ragazzi sono scontenti.'}${sad.length ? ' In particolare ' + sad.slice(0, 3).map(x => x.cognome).join(', ') + ': giocano poco e iniziano a lamentarsi.' : ''} Un colloquio con loro, o una serata di squadra, aiuterebbe.`);
    } else if (avg > 72 && t.morale > 70 && R() < 0.3) { co.capW = now; addMsg('Il capitano ' + cap.nome + ' ' + cap.cognome, 'Lo spogliatoio è con te', 'Mister, glielo dico a nome di tutti: il gruppo crede in quello che facciamo. Andiamo avanti così.'); t.morale = clamp(t.morale + 2, 10, 100); }
    return;
  }
  if (S.mode === 'exec' && typeof mkMine === 'function' && S.exec.job) {
    const mine = mkMine(); if (mine == null) return;
    const ros = rosterOf(mine), caps = clubCaps(mine), cap = ros.find(x => x.id === caps.cap); if (!cap) return;
    const st = S.exec.capW || 0; if (now - st < 10) return;
    const sad = ros.filter(x => dbUm(x) < 35);
    if (sad.length >= 5) { S.exec.capW = now;
      addMsg('Il capitano ' + cap.nome + ' ' + cap.cognome, 'Il capitano viene in sede', `${S.exec.job.role === 'pres' ? 'Presidente' : 'Direttore'}, parlo a nome dello spogliatoio: ${sad.length} compagni giocano poco e sono scontenti (${sad.slice(0, 4).map(x => x.cognome).join(', ')}). ${S.exec.job.role === 'pres' ? 'Una sua visita nello spogliatoio farebbe bene.' : 'Ci parli, o li faccia giocare altrove.'}`); }
  }
}
// il presidente nello spogliatoio (una visita ogni sei settimane) e il premio partita
const PRES_V = { parla: 'Discorso alla squadra', premio: 'Premio partita per la prossima vittoria', cena: 'Cena con la squadra', strig: 'Strigliata dopo una sconfitta' };
function presVisit(k) {
  const cid = typeof presCid === 'function' ? presCid() : null; if (cid == null || !PRES_V[k]) return '';
  const e = S.exec, now = S.season * 60 + S.week; if (e.pvW && now - e.pvW < 6) return 'Sei passato da poco: troppe visite tolgono effetto';
  const c = club(cid), cp = compOfClub(cid), tab = cp && cp.table ? sortedTable(cp) : [], pos = tab.findIndex(r => r.id === cid) + 1, good = pos > 0 && pos <= Math.ceil(tab.length / 2);
  const ros = rosterOf(cid); let txt = '';
  if (k === 'parla') { ros.forEach(x => umAdd(x, good ? 3 : 2)); txt = good ? 'Applausi nello spogliatoio: la squadra sente la società vicina (umore della rosa in su).' : 'Hai parlato di unità e di fiducia: i ragazzi apprezzano (umore in su).'; }
  else if (k === 'premio') { const cost = Math.round(Math.max(2000, (c.tier <= 1 ? 300000 : c.tier <= 2 ? 60000 : c.tier <= 4 ? 8000 : 2500)) / 500) * 500; c.pbo = { until: now + 1, v: 0.8 }; if (typeof presBook === 'function') presBook('ev', -cost); ros.forEach(x => umAdd(x, 2)); txt = `Premio di ${eur(cost)} se vincete la prossima: la squadra va in campo più carica (un po' di forza in più questa settimana).`; }
  else if (k === 'cena') { ros.forEach(x => umAdd(x, 4)); txt = 'Una bella serata: si ride, si parla, il gruppo si unisce (umore della rosa in su).'; }
  else if (k === 'strig') { if (good) { ros.forEach(x => umAdd(x, -4)); txt = 'Una strigliata mentre la squadra va bene? I giocatori non capiscono (umore in giù).'; } else { ros.forEach(x => umAdd(x, -2)); c.pbo = { until: now + 1, v: 0.5 }; txt = 'Parole dure. Qualcuno abbassa lo sguardo: in campo ci metteranno qualcosa in più, ma il clima è teso.'; } }
  e.pvW = now;
  addMsg('Spogliatoio — ' + c.name, PRES_V[k], txt);
  return 'Fatto: il resoconto è in Posta';
}
function presVisitHTML() {
  const e = S.exec, now = S.season * 60 + S.week, wait = e.pvW && now - e.pvW < 6 ? 6 - (now - e.pvW) : 0;
  const cid = presCid(), ros = rosterOf(cid), um = ros.length ? Math.round(ros.reduce((a, x) => a + dbUm(x), 0) / ros.length) : 62, sad = ros.filter(x => dbUm(x) < 35);
  return `<div class="card"><h3>Lo spogliatoio</h3><div class="kv"><span>Umore della rosa</span><span>${typeof umFace === 'function' ? umFace(um) : ''} ${confBar(um)}</span><span>Scontenti</span><span>${sad.length ? sad.slice(0, 6).map(x => esc(x.cognome)).join(', ') : 'nessuno'}</span></div>
    <div class="row" style="flex-wrap:wrap;gap:6px;margin-top:8px">${wait ? `<span class="mute">Prossima visita tra ${wait} ${wait > 1 ? 'settimane' : 'settimana'}.</span>` : Object.entries(PRES_V).map(([k, n]) => `<button data-pv="${k}">${esc(n)}</button>`).join('')}</div>
    <p class="mute" style="font-size:.8rem">Una visita ogni sei settimane. Il premio partita costa (dipende dalla categoria) e dà un po' di forza per la prossima partita; la strigliata funziona solo dopo i passi falsi.</p></div>`;
}

/* ---------- V.0.27.1: le conferenze stampa del DS e del presidente ----------
   La presentazione dei nuovi acquisti, il futuro del mister quando le cose vanno male, il bilancio a fine mercato,
   gli obiettivi del presidente a inizio stagione. Le parole tornano qualche settimana dopo. */
function xcRole() { const e = S.mode === 'exec' && S.exec, j = e && e.job; return j && (j.role === 'ds' || j.role === 'dt') ? 'ds' : j && j.role === 'pres' ? 'pres' : null; }
function xcFans(d) { const e = S.exec; if (e.cl && e.cl.pres) e.cl.pres.fans = clamp(e.cl.pres.fans + d, 0, 100); }
function xcConf(d) { const e = S.exec; if (e.board) e.board.conf = clamp(e.board.conf + d, 0, 100); }
function xcRel(d) { if (xcRole() === 'ds' && S.exec.cl && S.exec.cl.ds) dsSt().rel = clamp(dsSt().rel + d, 0, 100); }
function xcPos() { const cid = S.exec.job.clubId, cp = compOfClub(cid); if (!cp || !cp.table) return null; const t = sortedTable(cp); return { pos: t.findIndex(r => r.id === cid) + 1, n: t.length }; }
function xcLater(k, w, d) { const e = S.exec; (e.xq = e.xq || []).push({ k, at: S.season * 60 + S.week + w, d: d || {}, cl: e.job.clubId }); }
function xcFx(o) {   // effetti: tifosi (presidente), fiducia della società e rapporto con il mister (DS)
  const r = xcRole(), t = [];
  if (o.fans && r === 'pres') { xcFans(o.fans); t.push('umore dei tifosi ' + (o.fans > 0 ? '+' : '') + o.fans); }
  if (o.conf && r === 'ds') { xcConf(o.conf); t.push('fiducia del presidente ' + (o.conf > 0 ? '+' : '') + o.conf); }
  if (o.rel && r === 'ds') { xcRel(o.rel); t.push('rapporto con il mister ' + (o.rel > 0 ? '+' : '') + o.rel); }
  if (o.rep) { S.exec.rep = clamp(S.exec.rep + o.rep, 0, 100); t.push('reputazione ' + (o.rep > 0 ? '+' : '') + o.rep); }
  return { _r: (o._r || '') + (t.length ? ' (' + t.join(', ') + ')' : '') };
}
function xcWeek() {
  const r = xcRole(), e = S.exec; if (!r) { if (e) e.xq = []; return; }
  const cid = e.job.clubId, c = club(cid), now = S.season * 60 + S.week;
  S.msgs.forEach(m => { if (m.type === 'event' && m.state === 'open' && /^x_/.test(m.ev || '') && (m.exp < S.week || (S.week === 1 && m.exp > 40))) resolveEvent(m.id, -1, true); });
  // le parole che tornano
  (e.xq || []).filter(q => q.at <= now && q.cl === cid).forEach(q => {
    const p = xcPos(), exp = e.board && e.board.exp;
    if (q.k === 'colpo') { const x = DB.pl[q.d.id]; if (!x || x.cl !== cid) return; const a = psAvg(x), ss = psSeason(x), pr = ss ? ss[1] : 0;
      if (a != null && pr >= 4 && a < 6) { xcFans(-3); xcConf(-2); addMsg('Rassegna stampa', 'Il colpo che volevate?', `Alla presentazione avevi detto che ${mkNm(x)} era il colpo della stagione. Media voto ${a.toFixed(2)} in ${pr} partite: i giornali te lo ricordano e i tifosi mugugnano.`); }
      else if (a != null && a >= 6.6) { xcFans(3); xcConf(2); addMsg('Rassegna stampa', 'Avevi ragione su ' + x.cognome, `Lo avevi presentato come il colpo della stagione e ${mkNm(x)} non ti sta smentendo: media voto ${a.toFixed(2)}. Applausi alla società.`); } }
    else if (q.k === 'fiducia' && p) { const better = p.pos < q.d.pos;
      if (better) { xcConf(3); xcFans(3); addMsg('Rassegna stampa', 'La fiducia ha pagato', `Quando tutti chiedevano la testa dell'allenatore lo hai confermato. Da ${q.d.pos}° a ${p.pos}°: la scelta si è rivelata giusta.`); }
      else { xcConf(-4); xcFans(-3); addMsg('Rassegna stampa', 'Fiducia mal riposta?', `Avevi confermato l'allenatore senza se e senza ma. La squadra è ancora ${p.pos}°: ${r === 'pres' ? 'la piazza' : 'il presidente'} comincia a chiedere conto anche a te.`); } }
    else if (q.k === 'mercato' && p && exp) { if (p.pos > exp + 2) { xcConf(-3); xcFans(-3); addMsg('Rassegna stampa', 'Il mercato da applausi', `A fine mercato avevi parlato di un mercato da applausi. Siamo ${p.pos}°, sotto l'obiettivo: i giornalisti rileggono le tue parole.`); } else if (p.pos <= exp) { xcConf(2); addMsg('Rassegna stampa', 'Il mercato ha funzionato', `Il mercato che avevi difeso in conferenza sta dando i suoi frutti: ${p.pos}° posto.`); } }
    else if (q.k === 'obiettivo' && p) { if (q.d.alto && p.pos > Math.ceil(p.n / 3)) { xcFans(-8); addMsg('Curva', 'Avevate promesso di puntare in alto', `Il presidente a inizio stagione aveva promesso di puntare in alto: siamo ${p.pos}°. Striscione davanti alla sede.`); }
      else if (q.d.alto) { xcFans(5); addMsg('Rassegna stampa', 'Promessa mantenuta', `Il presidente aveva detto di puntare in alto, ed eccoci: ${p.pos}°. La piazza sogna.`); }
      else if (q.d.trans && p.pos <= Math.ceil(p.n / 2)) { xcFans(6); addMsg('Rassegna stampa', 'Altro che transizione', `Doveva essere un anno di transizione e invece siamo ${p.pos}°: i tifosi si divertono.`); } }
  });
  e.xq = (e.xq || []).filter(q => q.at > now && q.cl === cid);
  if (S.msgs.some(m => m.type === 'event' && m.state === 'open')) return;
  e.xcd = e.xcd || {}; const cd = (k, w) => !e.xcd[k] || now - e.xcd[k] >= w, go = (k, d) => { if (spawnEvent(EVENTS.find(v => v.k === k), d)) e.xcd[k] = now; };
  // gli obiettivi del presidente
  if (r === 'pres' && S.week >= 1 && S.week <= 4 && cd('x_obj', 40)) return go('x_obj', {});
  // la presentazione dei nuovi acquisti
  const q = (e.prQ || []).filter(id => DB.pl[id] && DB.pl[id].cl === cid); e.prQ = [];
  if (q.length && cd('x_pres', 3)) { const x = q.map(id => DB.pl[id]).sort((a, b) => b.ovr - a.ovr)[0]; if (x.ovr >= c.str - 1 || R() < 0.4) return go('x_pres', { id: x.id, n: mkNm(x) }); }
  // il futuro del mister
  const tb = compOfClub(cid) && compOfClub(cid).table && compOfClub(cid).table[cid];
  if (tb) { e.xh = (e.xh || []).filter(h => h.s === S.season).concat([{ s: S.season, g: tb.g, pt: tb.pt }]).slice(-10);
    const old = e.xh.find(h => tb.g - h.g >= 4); if (old && tb.pt - old.pt <= 1 && S.week <= END_WEEK - 3 && cd('x_crisi', 10)) { const p = xcPos(); return go('x_crisi', { pos: p ? p.pos : 0 }); } }
  // il bilancio del mercato, alla chiusura della finestra
  const open = mkSess(c.tier).open; if (e.xmo && !open && cd('x_merc', 10)) { e.xmo = open; return go('x_merc', {}); } e.xmo = open;
}
if (typeof EVENTS !== 'undefined') EVENTS.push(
  { k: 'x_pres', once: 999, from: 'Ufficio stampa', when: () => false, t: (c, d) => 'Presentazione di ' + d.n,
    b: (c, d) => `Sala stampa piena per la presentazione di ${d.n}. La prima domanda è per te: «Che giocatore avete preso?»`, def: 1,
    o: [['È il colpo che volevamo', (c, m) => { const x = DB.pl[m.data.id]; if (x) umAdd(x, 10); xcLater('colpo', 10, { id: m.data.id }); return xcFx({ fans: 3, conf: 1, _r: 'Titoloni sui giornali. Adesso però ci si aspetta molto da lui.' }); }],
        ['Un giocatore utile, vedremo sul campo', (c, m) => { const x = DB.pl[m.data.id]; if (x) umAdd(x, 3); return xcFx({ _r: 'Parole equilibrate. Il giocatore si sente a suo agio.' }); }],
        ['Parlerà il campo', (c, m) => { const x = DB.pl[m.data.id]; if (x) umAdd(x, -3); return xcFx({ fans: -1, _r: 'Freddezza in sala. Il giocatore si aspettava qualche parola in più.' }); }]] },
  { k: 'x_crisi', once: 999, from: 'Ufficio stampa', when: () => false, t: 'Conferenza stampa: il futuro dell\'allenatore',
    b: (c, d) => `Un punto nelle ultime quattro partite, ${d.pos ? d.pos + '° posto' : 'classifica che preoccupa'}. I giornalisti hanno una sola domanda: «L'allenatore è in discussione?»`, def: 1,
    o: [['Il mister non è in discussione', (c, m) => { xcLater('fiducia', 6, { pos: m.data.pos || 99 }); return xcFx({ rel: 12, fans: -2, _r: 'Il mister ti ha chiamato per ringraziarti. Adesso però la squadra deve rispondere.' }); }],
        ['Valutiamo tutto, a fine settimana decideremo', () => xcFx({ rel: -12, conf: 1, fans: 1, _r: 'L\'allenatore l\'ha letta sui giornali. Al centro sportivo il clima è gelido.' })],
        ['Nessun commento', () => xcFx({ rel: -4, _r: 'Il silenzio fa più rumore delle parole.' })]] },
  { k: 'x_merc', once: 999, from: 'Ufficio stampa', when: () => false, t: 'Conferenza stampa: il bilancio del mercato',
    b: () => 'Il mercato si è chiuso. Conferenza stampa di fine sessione: «Siete soddisfatti delle operazioni?»', def: 1,
    o: [['Un mercato da applausi', () => { xcLater('mercato', 10, {}); return xcFx({ fans: 3, conf: 1, _r: 'Entusiasmo tra i tifosi. Le tue parole verranno ricordate.' }); }],
        ['Manca ancora qualcosa, lo ammetto', () => xcFx({ rel: 5, conf: -1, _r: 'L\'allenatore apprezza la sincerità.' })],
        ['Colpa dei procuratori e dei prezzi folli', () => xcFx({ rep: -1, _r: 'Qualche agente non l\'ha presa bene. Ai tifosi non interessa.' })]] },
  { k: 'x_obj', once: 999, from: 'Ufficio stampa', when: () => false, t: 'Il presidente presenta la stagione',
    b: () => 'Conferenza stampa di inizio stagione. I giornalisti chiedono al presidente l\'obiettivo.', def: 1,
    o: [['Puntiamo in alto', () => { xcLater('obiettivo', 22, { alto: 1 }); return xcFx({ fans: 6, _r: 'La piazza si accende. Adesso servono i risultati.' }); }],
        ['Un obiettivo realistico, passo dopo passo', () => xcFx({ fans: 1, _r: 'Parole sensate.' })],
        ['È un anno di transizione', () => { xcLater('obiettivo', 22, { trans: 1 }); return xcFx({ fans: -5, _r: 'I tifosi si aspettavano di più.' }); }]] }
);
