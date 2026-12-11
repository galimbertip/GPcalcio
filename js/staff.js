/* GP Calcio — lo staff tecnico (V.0.19.2)
   Persone vere (nome, età, qualità 1-20, ingaggio, contratto) intorno all'allenatore: vice, collaboratori tecnici,
   preparatore atletico, preparatore dei portieri, match analyst, medico, fisioterapisti, mental coach, nutrizionista,
   team manager. Quanti e quali dipende dalla categoria; la società dà un budget per gli ingaggi dello staff.
   Ognuno pesa davvero: allenamenti, infortuni e tempi di recupero, stanchezza, stress, crescita (portieri compresi),
   relazione sull'avversario, consigli del vice in partita. Lo staff "standard" della categoria vale come prima:
   meglio dello standard aiuta, peggio toglie.
   Allenatore (primo allenatore): pagina Staff, i fedelissimi ti seguono quando cambi squadra.
   DS e direttore tecnico: lo staff dell'allenatore del club (pagina Staff tecnico). Presidente: idem, pagato dal bilancio. */

const ST_R = ['vice', 'coll', 'prep', 'port', 'anal', 'med', 'fisio', 'mental', 'nutri', 'tm'];
const ST_N = { vice: 'Allenatore in seconda', coll: 'Collaboratore tecnico', prep: 'Preparatore atletico', port: 'Preparatore dei portieri', anal: 'Match analyst',
  med: 'Medico sociale', fisio: 'Fisioterapista', mental: 'Mental coach', nutri: 'Nutrizionista', tm: 'Team manager' };
const ST_D = {
  vice: 'Legge la partita con te: un po\' di forza in più in campo e i consigli all\'intervallo.',
  coll: 'Segue i reparti e i singoli: allenamenti più efficaci, crescita dei giovani e lavoro individuale.',
  prep: 'Carichi giusti: si recupera prima dalla stanchezza e ci si fa meno male.',
  port: 'Lavora con i portieri: crescono di più e rendono meglio in partita.',
  anal: 'Studia il prossimo avversario: prima di ogni partita una relazione e un piccolo vantaggio.',
  med: 'Prevenzione e diagnosi: meno infortuni e tempi di recupero più brevi.',
  fisio: 'Terapie e massaggi: si torna prima dagli infortuni, meno ricadute.',
  mental: 'Lavora sulla testa: lo stress cala più in fretta.',
  nutri: 'Alimentazione e integrazione: recupero un po\' più veloce, meno infortuni muscolari.',
  tm: 'Organizzazione, trasferte, rapporti con la società: lo spogliatoio sta meglio.'
};
// posti massimi e staff "standard" per categoria (A, B, C, D, Eccellenza, Promozione, Prima, Seconda, Terza)
const ST_MAX = [[1, 3, 2, 2, 2, 2, 4, 1, 1, 1], [1, 2, 2, 1, 2, 1, 3, 1, 1, 1], [1, 2, 1, 1, 1, 1, 2, 1, 1, 1], [1, 1, 1, 1, 1, 1, 2, 1, 0, 1], [1, 1, 1, 1, 1, 1, 1, 0, 0, 1],
  [1, 1, 1, 1, 0, 1, 1, 0, 0, 1], [1, 0, 1, 1, 0, 0, 1, 0, 0, 1], [1, 0, 1, 1, 0, 0, 1, 0, 0, 0], [1, 0, 0, 1, 0, 0, 1, 0, 0, 0]];
const ST_STD = [[1, 2, 2, 1, 2, 1, 3, 1, 1, 1], [1, 1, 1, 1, 1, 1, 2, 0, 1, 1], [1, 1, 1, 1, 1, 1, 1, 0, 0, 1], [1, 0, 1, 1, 0, 1, 1, 0, 0, 1], [1, 0, 1, 1, 0, 0, 1, 0, 0, 1],
  [1, 0, 1, 1, 0, 0, 1, 0, 0, 0], [1, 0, 0, 1, 0, 0, 1, 0, 0, 0], [1, 0, 0, 1, 0, 0, 0, 0, 0, 0], [1, 0, 0, 0, 0, 0, 0, 0, 0, 0]];
const ST_YMAX = [1, 1, 1, 1, 0, 0, 1, 0, 0, 0], ST_YSTD = [1, 0, 1, 1, 0, 0, 0, 0, 0, 0];
const ST_Q = [13, 12, 11, 10, 9, 8, 7, 6, 5];                                        // qualità tipica per categoria
const ST_BASE = [180000, 60000, 32000, 15000, 6000, 3000, 1500, 800, 400];          // ingaggio annuo di riferimento
const ST_RW = { vice: 1.6, coll: 0.9, prep: 1.1, port: 0.9, anal: 0.8, med: 1, fisio: 0.7, mental: 0.8, nutri: 0.6, tm: 0.7 };
const ST_BG = {
  vice: ['ex calciatore di Serie B, una vita da vice', 'ex capitano, appena smesso di giocare', 'ha guidato squadre giovanili per anni', 'patentino UEFA A, cerca esperienza in prima squadra'],
  coll: ['ex centrocampista, ottimo con i giovani', 'specialista di palle inattive', 'viene dal settore giovanile', 'laureato in Scienze motorie, molto tattico'],
  prep: ['laurea in Scienze motorie, ex atleta', 'ha lavorato con la Nazionale giovanile', 'specialista in prevenzione degli infortuni', 'metodi moderni con GPS e dati'],
  port: ['ex portiere di categoria', 'ha cresciuto portieri arrivati in Serie A', 'ex terzo portiere, grande lavoratore', 'specialista delle uscite alte'],
  anal: ['ingegnere appassionato di dati', 'ex osservatore, occhio per i dettagli', 'ha lavorato in una federazione estera', 'giovane, bravissimo con i video'],
  med: ['specialista in medicina dello sport', 'ortopedico con esperienza in Serie A', 'medico di base, segue la squadra da anni', 'fisiatra, molto attento alla prevenzione'],
  fisio: ['osteopata', 'massaggiatore storico del club', 'esperto di riabilitazione', 'ex fisioterapista del ciclismo'],
  mental: ['psicologo dello sport', 'ha lavorato con atleti olimpici', 'ex calciatore, oggi coach', 'specialista di gestione della pressione'],
  nutri: ['biologo nutrizionista', 'lavora anche con il basket', 'specialista di integrazione', 'ex sportivo, molto pratico'],
  tm: ['ex dirigente accompagnatore', 'conosce tutti in Lega', 'ex giocatore del club, amato dai tifosi', 'organizzatissimo']
};

/* ---------- dove sta lo staff ---------- */
function stCtx() {
  if (S.mode === 'coach') { const co = S.coach, j = co && co.job; return j && j.role === 'capo' && co.team ? { k: 'coach', cid: j.clubId, youth: j.team !== 'S', o: co } : null; }
  if (S.mode === 'exec') { const e = S.exec, j = e && e.job; return j && e.cl && ['ds', 'dt', 'pres'].includes(j.role) ? { k: j.role === 'pres' ? 'pres' : 'ds', cid: j.clubId, youth: false, o: e.cl } : null; }
  return null;
}
function stTier(x) { const c = club(x.cid); return c ? clamp(c.tier, 0, 8) : 0; }   // V.0.29.0: all'estero il livello equivalente del campionato (prima valeva sempre la Serie A)
function stMax(x, r) { const i = ST_R.indexOf(r), plus = x.k === 'coach' && S.coach.team && S.coach.team.staffPlus && (r === 'coll' || r === 'anal') ? 1 : 0; return (x.youth ? ST_YMAX[i] : ST_MAX[stTier(x)][i]) + plus; }
function stStd(x, r) { const i = ST_R.indexOf(r); return x.youth ? (stTier(x) <= 2 ? ST_YSTD[i] : i === 0 || i === 3 ? 1 : 0) : ST_STD[stTier(x)][i]; }
function stQStd(x) { return ST_Q[stTier(x)] - (x.youth ? 1 : 0); }
function stSal(tier, r, q, youth) { return Math.max(200, Math.round(ST_BASE[tier] * ST_RW[r] * Math.pow(1.12, q - 10) * (youth ? 0.5 : 1) / 100) * 100); }
function stName(x) { const c = x && club(x.cid), n = c && c.nat && typeof FXN !== 'undefined' ? FXN[c.nat] : null; return n && R() < 0.85 ? pick(n.nomi) + ' ' + pick(n.cogn) : pick(NOMI) + ' ' + pick(COGNOMI); }
function stGen(x, r, q) {
  q = Math.round(clamp(q != null ? q : stQStd(x) + gauss() * 2.2, 2, 20));
  return { id: 'st' + (++S.npcId), r, n: stName(x), eta: rint(r === 'vice' || r === 'tm' ? 32 : 27, 64), q, sal: stSal(stTier(x), r, q, x.youth), ct: rint(1, 3), fed: false, bg: pick(ST_BG[r]), since: S.season };
}
// lo staff del club: creato la prima volta (o quando cambi squadra), con i fedelissimi che ti seguono
function stGet() {
  const x = stCtx(); if (!x) return null;
  const o = x.o;
  if (!o.staff || o.staff.cid !== x.cid || !!o.staff.youth !== x.youth) {
    const old = o.staff, fed = ((old && old.list) || []).filter(z => z.fed).concat(x.k === 'coach' ? (S.coach.stFed || []) : []);
    if (x.k === 'coach') S.coach.stFed = [];
    const st = { cid: x.cid, youth: x.youth, list: [], extra: 0, cand: null };
    ST_R.forEach(r => { for (let i = 0; i < stStd(x, r); i++) st.list.push(stGen(x, r)); });
    const came = [], wait = [];
    fed.forEach(z => {
      const same = st.list.filter(y => y.r === z.r);
      if (stMax(x, z.r) <= 0) { wait.push(z); return; }
      if (same.length >= stMax(x, z.r)) { const w = same.sort((a, b) => a.q - b.q)[0]; st.list = st.list.filter(y => y !== w); }
      z.sal = Math.max(z.sal * 0.6, stSal(stTier(x), z.r, z.q, x.youth)); z.sal = Math.round(z.sal / 100) * 100; z.ct = Math.max(z.ct, 2); z.since = S.season;
      st.list.push(z); came.push(z);
    });
    if (x.k === 'coach') S.coach.stFed = wait;
    st.bud = Math.round(stWages(st) * 1.05);
    o.staff = st;
    addMsg('Segreteria — ' + club(x.cid).name, 'Lo staff tecnico', `Ecco lo staff che lavorerà ${x.k === 'coach' ? 'con te' : 'con l\'allenatore'}:\n${stSort(st.list).map(z => '• ' + ST_N[z.r] + ': ' + z.n + ' (' + stQTxt(z.q) + ')').join('\n')}` +
      (came.length ? `\n\nTi hanno seguito: ${came.map(z => z.n).join(', ')}.` : '') + (wait.length ? `\n\nQui non c'è posto per: ${wait.map(z => z.n + ' (' + ST_N[z.r].toLowerCase() + ')').join(', ')}. Ti aspettano per la prossima squadra.` : '') +
      '\n\nLo gestisci nella pagina Staff: assunzioni, rinnovi, licenziamenti.');
  }
  return o.staff;
}
function stSort(l) { return l.slice().sort((a, b) => ST_R.indexOf(a.r) - ST_R.indexOf(b.r) || b.q - a.q); }
function stQTxt(q) { return q >= 16 ? 'eccellente' : q >= 13 ? 'molto bravo' : q >= 10 ? 'bravo' : q >= 7 ? 'discreto' : 'alle prime armi'; }

/* ---------- budget ---------- */
function stBudget(x, st) {
  const t = stTier(x); let b = 0;
  ST_R.forEach(r => { b += stStd(x, r) * stSal(t, r, stQStd(x), x.youth); });
  b = b * 1.15 * (x.k === 'coach' && S.coach.team && S.coach.team.staffPlus ? 1.25 : 1);
  b = Math.max(b, st && st.bud || 0);   // la società copre almeno lo staff che c'era a inizio stagione
  return b >= 20000 ? Math.round(b / 1000) * 1000 : Math.round(b / 100) * 100;
}
function stWages(st) { return st.list.reduce((a, z) => a + z.sal, 0); }
function stRoom(x, st) { return x.k === 'pres' ? Infinity : stBudget(x, st) - stWages(st) - (st.extra || 0); }

/* ---------- effetti ---------- */
function stLev(list, r) { const l = list.filter(z => z.r === r).map(z => z.q).sort((a, b) => b - a); return l.length ? clamp((l[0] + l.slice(1).reduce((a, q) => a + q * 0.25, 0)) / 20, 0, 1.3) : 0; }
function stLevStd(x, r) { const n = stStd(x, r), q = stQStd(x); return n ? clamp((q + q * 0.25 * (n - 1)) / 20, 0, 1.3) : 0; }
const ST_NONE = { train: 1, inj: 1, heal: 0, rate: 0, calm: 0, str: 0, grow: 1, gk: 0, mor: 0 };
function stFx() {
  const x = stCtx(); if (!x || !x.o.staff) return ST_NONE;
  const st = x.o.staff; if (st.cid !== x.cid) return ST_NONE;
  const k = st.fxK === S.season * 60 + S.week + ':' + st.list.length + ':' + stWages(st) ? st.fx : null; if (k) return k;
  const d = {}; ST_R.forEach(r => d[r] = stLev(st.list, r) - stLevStd(x, r));
  const fx = {
    train: clamp(1 + 0.15 * d.coll + 0.08 * d.vice + 0.06 * d.prep, 0.85, 1.2),
    inj: clamp(1 - 0.3 * d.prep - 0.2 * d.med - 0.15 * d.fisio - 0.08 * d.nutri, 0.6, 1.45),
    heal: clamp(0.3 * d.med + 0.3 * d.fisio, 0, 0.6),
    rate: clamp(3 * d.prep + 1.5 * d.nutri, -2.5, 3),
    calm: clamp(3 * d.mental + (stLev(st.list, 'mental') > 0 && !stStd(x, 'mental') ? 0.5 : 0), -2, 3),
    str: clamp(0.6 * d.vice + 0.3 * d.port + 0.2 * d.coll, -0.6, 0.8),
    grow: clamp(1 + 0.4 * d.coll, 0.8, 1.3),
    gk: clamp(d.port, -0.5, 0.7),
    mor: clamp(0.8 * d.tm, -0.5, 0.6), d
  };
  st.fx = fx; st.fxK = S.season * 60 + S.week + ':' + st.list.length + ':' + stWages(st);
  return fx;
}

/* ---------- la settimana: contratti, relazione dell'analista, team manager ---------- */
function stWeek() {
  const x = stCtx(); if (!x) return;
  const st = stGet(); if (!st) return;
  const fx = stFx(), c = club(x.cid);
  if (x.k === 'coach' && S.coach.team) {
    const t = S.coach.team;
    t.morale = clamp(t.morale + fx.mor, 10, 100);
    // il match analyst prepara la prossima partita (se non l'ha già fatto un osservatore)
    const an = st.list.filter(z => z.r === 'anal').sort((a, b) => b.q - a.q)[0];
    if (an && typeof matchOfWeek === 'function') { const m = matchOfWeek(jobComp(), x.cid, S.week + 1);
      if (m && !(t.prep && t.prep.w === S.week + 1)) t.prep = { opp: m.opp, w: S.week + 1, b: Math.round((0.04 + 0.12 * stLev(st.list, 'anal')) * 100) / 100, an: an.n }; }
  }
  // contratti: avviso a primavera, scadenza il 30 giugno
  if (S.week === 36) { const l = st.list.filter(z => z.ct <= 1); if (l.length) addMsg('Segreteria — ' + c.name, 'Staff: contratti in scadenza', `Il 30 giugno scadono i contratti di:\n${l.map(z => '• ' + z.n + ', ' + ST_N[z.r].toLowerCase() + ' (' + stQTxt(z.q) + ')').join('\n')}\n\nSe non decidi niente la società li rinnova per due stagioni. Chi non vuoi più, nella pagina Staff segnalo con «Lascia andare».`); }
  if (S.week === JULY_W) {
    // chi scade: la società rinnova chi non hai lasciato andare (e chi accetta), gli altri vanno via
    const gone = [], ren = [], hired = [];
    st.list.forEach(z => { z.eta++; if (z.ct > 1) { z.ct--; return; }
      if (!z.go && !z.noRen && (z.fed || z.eta < 68)) { z.ct = 2; z.sal = Math.round(z.sal * 1.04 / 100) * 100; ren.push(z); } else gone.push(z); });
    st.list = st.list.filter(z => !gone.includes(z)); st.extra = 0;
    // i posti che una squadra della categoria ha di solito: se restano scoperti la società li copre
    ST_R.forEach(r => { while (st.list.filter(z => z.r === r).length < stStd(x, r)) { const z = stGen(x, r); st.list.push(z); hired.push(z); } });
    st.bud = Math.round(Math.max(stBudget(x, null), stWages(st) * 1.05)); st.fxK = null;
    if (gone.length || hired.length || ren.length) addMsg('Segreteria — ' + c.name, 'Staff: la nuova stagione', (ren.length ? `Rinnovati per due stagioni: ${ren.map(z => z.n + ' (' + ST_N[z.r].toLowerCase() + ')').join(', ')}.\n` : '') +
      (gone.length ? `Lasciano il club: ${gone.map(z => z.n + ' (' + ST_N[z.r].toLowerCase() + ')').join(', ')}.\n` : '') + (hired.length ? `Arrivano, scelti dalla società per coprire i posti: ${hired.map(z => z.n + ' (' + ST_N[z.r].toLowerCase() + ', ' + stQTxt(z.q) + ')').join(', ')}.\n` : '') +
      `\nBudget dello staff per la stagione: ${x.k === 'pres' ? 'lo decidi tu' : eur(stBudget(x, st))}. Tutto si cambia nella pagina Staff.`);
  }
}
// all'intervallo: il consiglio del vice
function stViceTip(LM) {
  const x = stCtx(); if (!x || x.k !== 'coach') return '';
  const st = x.o.staff, v = st && st.list.find(z => z.r === 'vice'); if (!v) return '';
  const k = Math.floor(LM.M.len / 2), s = lmStats(LM, k), me = LM.mySide, a = s[me], b = s[1 - me], diff = a.g - b.g;
  const good = v.q >= 9 || lmRng(LM.M.seed + 5)() < v.q / 10;
  let tip;
  if (!good) tip = 'Mister, secondo me va bene così: continuiamo.';
  else if (diff < 0 && a.tiri <= b.tiri) tip = 'Mister, siamo troppo bassi e non tiriamo mai: alzerei il pressing e la mentalità.';
  else if (diff < 0) tip = 'Mister, creiamo ma non la buttiamo dentro: più gente in area, ritmo alto.';
  else if (diff > 1) tip = 'Mister, partita in mano: abbassiamo il ritmo e gestiamo, magari un cambio per chi è stanco.';
  else if (diff === 1) tip = b.tiri > a.tiri ? 'Mister, soffriamo: coperti e ripartenze, pressing medio.' : 'Mister, stiamo bene: teniamo l\'equilibrio, attenti alle palle inattive.';
  else tip = a.tiri > b.tiri + 2 ? 'Mister, siamo meglio noi: un attaccante in più e la vinciamo.' : 'Mister, partita bloccata: proviamo ad alzare il ritmo.';
  return `<p style="margin:6px 0"><b>Il vice ${esc(v.n)}:</b> «${tip}»</p>`;
}
// prima della partita: la relazione del match analyst
function stPreTip(LM) {
  const x = stCtx(); if (!x || x.k !== 'coach' || LM.mode !== 'coach') return '';
  const t = S.coach.team, p = t && t.prep; if (!p || p.w !== LM.week) return '';
  const opp = LM.mySide === 0 ? LM.a : LM.h; if (p.opp !== opp) return '';
  return `<div class="mute" style="font-size:.8rem;margin-top:6px;text-align:center">📋 ${p.an ? 'Il match analyst ' + esc(p.an) : 'Gli osservatori'} ha${p.an ? '' : 'nno'} preparato la partita: ${esc(lmHowPlays(LM, 1 - LM.mySide))}. Un piccolo vantaggio.</div>`;
}

/* ---------- azioni ---------- */
function stCands(x, st) {
  const key = S.season * 60 + Math.floor(S.week / 4);
  if (!st.cand || st.cand.k !== key) {
    const l = [];
    ST_R.forEach(r => { if (stMax(x, r) <= 0) return; for (let i = 0; i < 4; i++) l.push(Object.assign(stGen(x, r, stQStd(x) + rnd(-3, 5)), { ct: rint(1, 3) })); });
    st.cand = { k: key, list: l };
  }
  return st.cand.list;
}
function stAcc(x, z) { return clamp(1 - (z.q - stQStd(x) - 2) * 0.14, 0.1, 1); }
function stHire(id) {
  const x = stCtx(), st = stGet(); if (!st) return 'Nessuno staff da gestire';
  const z = (st.cand && st.cand.list || []).find(y => y.id === id); if (!z) return 'Candidato non più disponibile';
  if (st.list.filter(y => y.r === z.r).length >= stMax(x, z.r)) return 'Posti pieni per questo ruolo: prima libera un posto';
  if (z.sal > stRoom(x, st)) return 'Fuori budget: servono ' + eur(z.sal) + ', ne restano ' + eur(Math.max(0, stRoom(x, st)));
  st.cand.list = st.cand.list.filter(y => y !== z);
  if (R() > stAcc(x, z)) return z.n + ' ha rifiutato: punta a una squadra di categoria superiore';
  z.since = S.season; st.list.push(z); st.fxK = null;
  return z.n + ' è il nuovo ' + ST_N[z.r].toLowerCase();
}
function stFireCost(z) { return Math.round(z.sal * 0.5 / 100) * 100; }
function stFire(id) {
  const x = stCtx(), st = stGet(); const z = st && st.list.find(y => y.id === id); if (!z) return '';
  const cost = stFireCost(z);
  if (x.k === 'pres') presBook('st', -cost); else st.extra = (st.extra || 0) + cost;
  st.list = st.list.filter(y => y !== z); st.fxK = null;
  if (x.k === 'coach' && S.coach.board && z.q >= stQStd(x)) S.coach.board.conf = clamp(S.coach.board.conf - 1, 0, 100);
  return z.n + ' lascia lo staff (buonuscita ' + eur(cost) + ')';
}
function stRenew(id) {
  const x = stCtx(), st = stGet(); const z = st && st.list.find(y => y.id === id); if (!z) return '';
  const ns = Math.round(z.sal * 1.06 / 100) * 100;
  if (ns - z.sal > stRoom(x, st)) return 'Fuori budget per l\'aumento richiesto';
  if (!z.fed && R() > stAcc(x, z) + 0.25) { z.ct = Math.max(z.ct, 1); z.noRen = 1; return z.n + ' non rinnova: a fine stagione va via'; }
  z.sal = ns; z.ct += 2; z.go = false; st.fxK = null;
  return z.n + ' rinnova per due stagioni (' + eur(ns) + ' l\'anno)';
}
function stFedToggle(id) {
  const st = stGet(); const z = st && st.list.find(y => y.id === id); if (!z) return '';
  if (!z.fed && st.list.filter(y => y.fed).length >= 3) return 'Al massimo tre fedelissimi';
  z.fed = !z.fed; return z.fed ? z.n + ' ti seguirà se cambi squadra' : z.n + ' resterà al club';
}
// quando l'allenatore lascia la squadra: i fedelissimi aspettano la prossima panchina
function stLeave() { const co = S.coach; if (!co || !co.staff) return; const f = co.staff.list.filter(z => z.fed); if (f.length) co.stFed = (co.stFed || []).concat(f); co.staff = null; }

/* ---------- pagina ---------- */
function staffView() {
  const x = stCtx();
  if (!x) return `<div class="card"><h2>Staff</h2><p class="mute">Lo staff tecnico lo gestisce il primo allenatore (o il DS e il presidente del club).${S.mode === 'coach' && S.coach.stFed && S.coach.stFed.length ? ' Ti aspettano: ' + S.coach.stFed.map(z => esc(z.n) + ' (' + ST_N[z.r].toLowerCase() + ')').join(', ') + '.' : ''}</p></div>`;
  const st = stGet(), fx = stFx(), bud = stBudget(x, st), room = stRoom(x, st), list = stSort(st.list), cands = stCands(x, st);
  const pct = v => (v >= 0 ? '+' : '−') + Math.abs(Math.round(v * 100)) + '%';
  const fxRow = (n, v, good) => `<span>${n}</span><span class="${Math.abs(v) < 0.005 ? 'mute' : good ? 'ok-t' : 'bad-t'}">${Math.abs(v) < 0.005 ? 'come lo standard' : n === 'In partita' ? (v > 0 ? '+' : '−') + Math.abs(v).toFixed(2) + ' di forza' : pct(v)}</span>`;
  const sel = ST_VIEW.r || 'tutti';
  const rows = ST_R.filter(r => stMax(x, r) > 0).map(r => {
    const l = list.filter(z => z.r === r), free = stMax(x, r) - l.length;
    return l.map(z => `<tr><td>${ST_N[r]}</td><td><b>${esc(z.n)}</b>${z.fed ? ' <span title="Fedelissimo: ti segue se cambi squadra">⭐</span>' : ''}<div class="mute" style="font-size:.75rem">${esc(z.bg)}</div></td><td class="n">${z.eta}</td><td data-v="${z.q}">${starsOf(z.q * 5)} <span class="mute" style="font-size:.75rem">${stQTxt(z.q)}</span></td><td class="n">${eur(z.sal)}</td><td class="n">${z.ct <= 1 ? '<span class="warn-t">scade a giugno</span>' + (z.go ? '<div class="mute" style="font-size:.72rem">va via</div>' : '') : z.ct + ' stagioni'}${z.noRen ? '<div class="mute" style="font-size:.72rem">non rinnova</div>' : ''}</td>
      <td class="n" style="white-space:nowrap">${x.k === 'coach' ? `<button data-stf="${z.id}" title="I fedelissimi (max 3) ti seguono quando cambi squadra">${z.fed ? '★' : '☆'}</button> ` : ''}${z.ct <= 1 && !z.noRen ? `<button data-str="${z.id}">Rinnova</button> <button data-stg="${z.id}" title="Il 30 giugno va via senza costi">${z.go ? 'Tienilo' : 'Lascia andare'}</button> ` : ''}<button class="no" data-stx="${z.id}" title="Buonuscita ${eur(stFireCost(z))}">Licenzia</button></td></tr>`).join('')
      + (free > 0 ? Array.from({ length: free }, () => `<tr class="mute"><td>${ST_N[r]}</td><td colspan="5"><i>posto libero</i>${stStd(x, r) > l.length ? ' <span class="warn-t">(di solito in questa categoria c\'è)</span>' : ''}</td><td class="n"><button data-stc="${r}">Cerca</button></td></tr>`).join('') : '');
  }).join('');
  const cl = cands.filter(z => sel === 'tutti' || z.r === sel);
  return `<div class="grid" style="grid-template-columns:minmax(0,1fr)">
   <div class="card"><h2>Staff tecnico · ${esc(club(x.cid).name)}${x.youth ? ' (giovanili)' : ''}</h2>
    <div class="kv"><span>Budget della società per lo staff</span><span>${x.k === 'pres' ? 'lo decidi tu (dal bilancio)' : eur(bud) + '/anno'}</span><span>Ingaggi attuali</span><span>${eur(stWages(st))}/anno</span>
     ${st.extra ? `<span>Buonuscite di questa stagione</span><span>${eur(st.extra)}</span>` : ''}${x.k !== 'pres' ? `<span>Margine</span><span class="${room < 0 ? 'bad-t' : ''}">${eur(room)}</span>` : ''}</div>
    <h3 style="margin-top:12px">Cosa porta rispetto a uno staff normale per la categoria</h3>
    <div class="kv">${fxRow('Allenamenti', fx.train - 1, fx.train >= 1)}${fxRow('Rischio infortuni', fx.inj - 1, fx.inj <= 1)}${fxRow('Recupero dagli infortuni', fx.heal, true)}
     <span>Recupero dalla stanchezza</span><span class="${Math.abs(fx.rate) < 0.05 ? 'mute' : fx.rate > 0 ? 'ok-t' : 'bad-t'}">${Math.abs(fx.rate) < 0.05 ? 'come lo standard' : (fx.rate > 0 ? '+' : '−') + Math.abs(fx.rate).toFixed(1) + ' punti al giorno'}</span>
     <span>Stress</span><span class="${Math.abs(fx.calm) < 0.05 ? 'mute' : fx.calm > 0 ? 'ok-t' : 'bad-t'}">${Math.abs(fx.calm) < 0.05 ? 'come lo standard' : (fx.calm > 0 ? 'cala ' : 'sale ') + Math.abs(fx.calm).toFixed(1) + ' punti a settimana'}</span>
     ${fxRow('Crescita dei giovani', fx.grow - 1, fx.grow >= 1)}${fxRow('In partita', fx.str, fx.str >= 0)}</div></div>
   <div class="card"><h3>Lo staff (${st.list.length})</h3><div style="overflow-x:auto"><table><tr><th>Ruolo</th><th>Nome</th><th class="n">Età</th><th>Qualità</th><th class="n">Ingaggio</th><th class="n">Contratto</th><th></th></tr>${rows}</table></div>
    <p class="mute" style="font-size:.8rem">Licenziare costa metà dell'ingaggio annuo${x.k === 'pres' ? '' : ', che si toglie dal budget della stagione'}. I contratti scadono il 30 giugno.${x.k === 'coach' ? ' ⭐ = fedelissimo: ti segue quando cambi squadra (al massimo tre).' : ''}</p></div>
   <div class="card"><h3>Candidati</h3><div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px"><select id="stSel" style="width:auto"><option value="tutti">Tutti i ruoli</option>${ST_R.filter(r => stMax(x, r) > 0).map(r => `<option value="${r}" ${sel === r ? 'selected' : ''}>${ST_N[r]}</option>`).join('')}</select>
     <span class="mute" style="font-size:.82rem">${sel !== 'tutti' ? esc(ST_D[sel]) : 'La lista si aggiorna ogni mese.'}</span></div>
    <div style="overflow-x:auto"><table><tr><th>Ruolo</th><th>Nome</th><th class="n">Età</th><th>Qualità</th><th class="n">Ingaggio</th><th>Disponibilità</th><th></th></tr>
    ${cl.map(z => { const a = stAcc(x, z), full = st.list.filter(y => y.r === z.r).length >= stMax(x, z.r), over = z.sal > room;
      return `<tr><td>${ST_N[z.r]}</td><td>${esc(z.n)}<div class="mute" style="font-size:.75rem">${esc(z.bg)}</div></td><td class="n">${z.eta}</td><td data-v="${z.q}">${starsOf(z.q * 5)}</td><td class="n${over ? ' bad-t' : ''}">${eur(z.sal)}</td><td>${a >= 0.8 ? '<span class="ok-t">alta</span>' : a >= 0.45 ? 'media' : '<span class="warn-t">bassa</span>'}</td>
      <td class="n"><button class="pri" data-sth="${z.id}" ${full || over ? 'disabled' : ''} title="${full ? 'Posti pieni per questo ruolo' : over ? 'Fuori budget' : ''}">Ingaggia</button></td></tr>`; }).join('') || '<tr><td colspan="7" class="mute">Nessun candidato.</td></tr>'}</table></div></div>
   <div class="card"><h3>I ruoli</h3><div class="kv">${ST_R.filter(r => stMax(x, r) > 0).map(r => `<span>${ST_N[r]} <span class="mute">(${stMax(x, r)} ${stMax(x, r) > 1 ? 'posti' : 'posto'})</span></span><span class="mute">${esc(ST_D[r])}</span>`).join('')}</div></div></div>`;
}
const ST_VIEW = { r: 'tutti' };
function staffBind() {
  const go = (f, id) => { toast(f(id)); saveLocal(); setTimeout(render, 0); };
  if ($('#stSel')) $('#stSel').onchange = e => { ST_VIEW.r = e.target.value; render(); };
  document.querySelectorAll('[data-stc]').forEach(b => b.onclick = () => { ST_VIEW.r = b.dataset.stc; render(); });
  document.querySelectorAll('[data-sth]').forEach(b => b.onclick = () => go(stHire, b.dataset.sth));
  document.querySelectorAll('[data-str]').forEach(b => b.onclick = () => go(stRenew, b.dataset.str));
  document.querySelectorAll('[data-stg]').forEach(b => b.onclick = () => go(id => { const z = stGet().list.find(y => y.id === id); z.go = !z.go; return z.go ? z.n + ' andrà via il 30 giugno' : z.n + ' resta: la società lo rinnoverà'; }, b.dataset.stg));
  document.querySelectorAll('[data-stf]').forEach(b => b.onclick = () => go(stFedToggle, b.dataset.stf));
  document.querySelectorAll('[data-stx]').forEach(b => b.onclick = async () => { const z = stGet().list.find(y => y.id === b.dataset.stx); const r = await modal('Licenziare ' + z.n + '?', 'Buonuscita: ' + eur(stFireCost(z)) + '.', [['Annulla'], ['Licenzia', 'no']]); if (r.i === 1) go(stFire, b.dataset.stx); });
}
