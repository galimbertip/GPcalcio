/* GPverse — Novanta — carriera da allenatore (V.0.3.0)
   Patentini e abilitazioni secondo i comunicati FIGC 2025/26 e 2026/27. */
'use strict';

const LIC = { C: 'UEFA C', D: 'Licenza D', B: 'UEFA B', A: 'UEFA A', PRO: 'UEFA PRO' };
const LIC_ORDER = ['C', 'D', 'B', 'A', 'PRO'];
const CATS = [
  { key: 'pa', name: 'Piccoli Amici', u: 'U6/U7', base: true, d: 6 },
  { key: 'pc', name: 'Primi Calci', u: 'U8/U9', base: true, d: 8 },
  { key: 'pu', name: 'Pulcini', u: 'U10/U11', base: true, d: 10 },
  { key: 'es', name: 'Esordienti', u: 'U12/U13', base: true, d: 12 },
  { key: 'gi', name: 'Giovanissimi', u: 'U14/U15', base: false, d: 14 },
  { key: 'al', name: 'Allievi', u: 'U16/U17', base: false, d: 16 },
  { key: 'ju', name: 'Juniores', u: 'U19', base: false, d: 18 },
];
const RUOLI_T = { capo: 'Allenatore', vice: 'Allenatore in seconda', collab: 'Collaboratore tecnico' };
const CATTR = [['tat', 'Conoscenza tattica'], ['tec', 'Insegnamento tecnico'], ['fis', 'Preparazione fisica'], ['gio', 'Lavoro con i giovani'], ['mot', 'Motivazione'], ['let', 'Lettura della partita']];
const STUDIO = { media: { n: 'Licenza media', pt: 0 }, diploma: { n: 'Diploma', pt: 3 }, laurea: { n: 'Laurea triennale', pt: 5 }, magistrale: { n: 'Laurea magistrale / Scienze motorie', pt: 7 } };
const PASSATO = {
  nessuno: { n: 'Mai giocato seriamente', pt: 0, rep: 0, a: 6 },
  dilettante: { n: 'Ex calciatore dilettante', pt: 6, rep: 4, a: 7.5 },
  semipro: { n: 'Ex calciatore di Serie D / C', pt: 16, rep: 10, a: 8.5 },
  pro: { n: 'Ex calciatore di Serie B', pt: 26, rep: 18, a: 9.5 },
  campione: { n: 'Ex campione di Serie A', pt: 35, rep: 30, a: 10.5 },
};
// corsi: finestre di iscrizione (settimane della stagione), inizio, durata in settimane
const COURSES = {
  T: { n: 'Corso propedeutico online + test di idoneità', short: 'Test di idoneità', win: [[1, 52]], dur: 5 },
  C: { n: 'Corso UEFA C', short: 'UEFA C', win: [[10, 15]], start: 19, dur: 12 },
  D: { n: 'Corso Licenza D', short: 'Licenza D', win: [[2, 7], [24, 29]], startAfter: 3, dur: 10 },
  B: { n: 'Corso UEFA B', short: 'UEFA B', win: [[15, 20]], start: 27, dur: 12 },
  A: { n: 'Corso UEFA A — Coverciano', short: 'UEFA A', win: [[36, 44]], start: 54, dur: 15 },
  PRO: { n: 'Corso UEFA PRO — Coverciano', short: 'UEFA PRO', win: [[36, 44]], start: 54, dur: 38 },
};

const C_ = () => S.coach;
const absW = (s, w) => (s - 2026) * 52 + w;
const nowAbs = () => absW(S.season, S.week);
function catByKey(k) { return CATS.find(c => c.key === k); }
function hasLic(l) {
  const L = C_().lic;
  if (l === 'C') return !!(L.C || L.B || L.A || L.PRO);
  if (l === 'D') return !!(L.D || L.B || L.A || L.PRO);
  if (l === 'B') return !!(L.B || L.A || L.PRO);
  if (l === 'A') return !!(L.A || L.PRO);
  return !!L.PRO;
}
function bestLic() { for (const l of ['PRO', 'A', 'B', 'D', 'C']) if (C_().lic[l]) return LIC[l]; return 'Nessuna'; }
function teamLabel(cid, team) {
  const c = club(cid);
  if (team === 'S') return 'Prima squadra';
  const ct = catByKey(team);
  if (c.nat && typeof ytType === 'function' && ytType(c) === 'fx') return ytName(c, ytMapKey(c, team));   // V.0.30.0: il settore giovanile vero
  if (c.nat && typeof fxYouthCat === 'function') { const fy = fxYouthCat(c, ct.d); if (fy) return fy.name + ' (' + fy.u + ')'; }   // V.0.28.1: le categorie del paese
  return team === 'ju' ? (TIERS[c.tier].pro ? 'Primavera' : 'Juniores') : ct.name;
}
// tabella FIGC dell'obbligatorietà dei tecnici
function reqFor(cid, team, role) {
  const t = club(cid).tier, pro = TIERS[t].pro;
  if (team === 'S') {
    if (t <= 1) return role === 'capo' ? ['PRO'] : role === 'vice' ? ['A'] : ['B'];
    if (t === 2) return role === 'capo' ? ['A'] : ['B'];
    if (t === 3) return ['B'];
    if (t <= 7) return ['D'];
    return [];                                   // Terza Categoria: nessun obbligo
  }
  if (team === 'ju') return pro ? (role === 'capo' ? ['A'] : ['B']) : (role === 'collab' ? [] : ['C', 'D']);
  if (team === 'gi' || team === 'al') return role === 'collab' ? [] : ['C'];
  return role === 'capo' ? ['C'] : [];          // attività di base: un tecnico UEFA C per categoria
}
function qualified(cid, team, role) { const r = reqFor(cid, team, role); return !r.length || r.some(hasLic); }
function reqLabel(r) { return r.length ? r.map(x => LIC[x]).join(' o ') : 'Nessuna'; }
function prestige(cid, team, role) {
  const c = club(cid);
  let v = wlAt([82, 66, 50, 38, 28, 20, 13, 8, 4], c) * wlDoor(c);
  if (team !== 'S') v = v * { pa: 0.08, pc: 0.1, pu: 0.13, es: 0.18, gi: 0.28, al: 0.36, ju: 0.48 }[team] + (TIERS[c.tier].pro ? 5 : 0);
  return v * (role === 'capo' ? 1 : role === 'vice' ? 0.72 : 0.45);
}
function levelOf(cid, team) {
  const c = club(cid);
  if (team === 'S') return c.tier <= 2 ? 'pro' : c.tier === 3 ? 'semi' : c.tier === 4 ? 'ama3' : 'ama2';
  if (team === 'pa' || team === 'pc') return 'baby';
  if (catByKey(team).base) return 'base';
  return TIERS[c.tier].pro ? 'youthPro' : 'youthAma';
}
function idolBonus(cid) { const cs = S.clubStats[cid]; return cs ? clamp(cs.pres / 60, 0, 3) : 0; }
function coachSalary(cid, team, role) {
  const c = club(cid);
  let s = [900000, 250000, 70000, 30000, 14000, 7000, 3500, 1800, 600][c.tier];
  if (team !== 'S') s *= TIERS[c.tier].pro ? 0.12 : 0.15;
  s *= role === 'capo' ? 1 : role === 'vice' ? 0.45 : 0.25;
  if (c.nat && typeof fxSal === 'function') s *= fxSal(c);   // V.0.28.0: gli stipendi del campionato estero
  return Math.max(0, Math.round(s * (1 + C_().rep / 120) / 100) * 100);
}

/* ---------- avvio della carriera ---------- */
function exPlayerPoints() {
  const w = [3.5, 2.6, 1.8, 1.1, 0.7, 0.5, 0.35, 0.25, 0.15];
  let pt = 0;
  S.hist.forEach(h => { if (h.squadra && h.squadra.startsWith('Prima') && h.clubId != null) pt += wlPt(w, h) * Math.min(1, h.pres / 15); });
  return Math.round(clamp(pt, 0, 35));
}
function initCoach(bg) {
  const p = S.player, a = p.attrs;
  let attrs, rep, pts;
  if (bg) {
    const P = PASSATO[bg], b = P.a;
    attrs = { tat: b + gauss(), tec: b + gauss(), fis: b - 0.5 + gauss(), gio: 7 + gauss() * 1.5, mot: b + gauss(), let: b - 0.5 + gauss() };
    rep = P.rep; pts = P.pt;
  } else {
    const lvl = clamp(ovr() / 10, 2, 9.5);
    attrs = { tat: 3 + (a.dec + a.pos) * 0.22 + lvl * 0.3, tec: 3 + a.tec * 0.3 + lvl * 0.2, fis: 3 + a.res * 0.2 + rnd(0, 2),
      gio: 5 + gauss() * 1.5, mot: 4 + a.det * 0.25 + p.rep / 15, let: 3 + a.dec * 0.3 + lvl * 0.25 };
    rep = clamp(p.rep * 0.6 + idolBest() * 2, 0, 40); pts = exPlayerPoints();
  }
  for (const k in attrs) attrs[k] = clamp(attrs[k] + rnd(-0.5, 0.5), 1, 20);
  S.mode = 'coach';
  S.coach = { attrs, lic: {}, test: null, wAfter: { C: 0, B: 0, A: 0 }, job: null, course: null, apps: [], vac: [], vacId: 0,
    rep, pts, hist: [], team: null, board: null, ss: null, from: bg || 'ex', started: seasonLabel(S.season) };
  S.youth = null; S.myRes = []; S.lastLineup = null; S.rosters = {};
  S.msgs.forEach(m => { if (m.state === 'open') m.state = 'expired'; });
  coachResetSS();
  refreshVacancies(14);
  const idol = idolClub();
  if (idol != null) {
    const team = pick(['es', 'gi', 'al']);
    jobOffer(idol, team, 'collab', `Per noi sei stato un idolo: ti vogliamo nello staff del settore giovanile, come collaboratore tecnico degli ${teamLabel(idol, team)}.`);
  }
  addMsg('GPverse', 'Inizia la carriera da allenatore',
    'Per allenare servono i patentini. Senza licenza puoi fare il collaboratore tecnico nelle giovanili oppure allenare in Terza Categoria. ' +
    'Il primo passo è il corso propedeutico online con il test di idoneità, poi la UEFA C. Trovi tutto in "Patentini"; le panchine libere sono in "Lavoro".');
}
function idolBest() { let b = 0; for (const id in S.clubStats) b = Math.max(b, idolBonus(+id)); return b; }
function idolClub() { let best = null, v = 0.8; for (const id in S.clubStats) { const x = idolBonus(+id); if (x > v) { v = x; best = +id; } } return best; }
function coachResetSS() { S.coach.ss = { g: 0, v: 0, n: 0, p: 0, gf: 0, gs: 0 }; }

/* ---------- mercato degli allenatori ---------- */
function vacKey(v) { return v.clubId + '|' + v.team + '|' + v.role; }
function refreshVacancies(n) {
  const co = C_(), now = nowAbs(), p = S.player;
  co.vac = co.vac.filter(v => v.exp >= now);
  const have = new Set(co.vac.map(vacKey));
  if (co.job) have.add(vacKey(co.job));
  const teams = ['S', 'S', 'S', 'pa', 'pc', 'pu', 'es', 'gi', 'al', 'ju'];
  let tries = 0;
  while (n > 0 && tries++ < 400) {
    const near = R() < 0.55, fx = !near && R() < 0.3 ? fxJobClubs() : null;   // V.0.28.0: panchine all'estero
    const fxY = fx && R() < 0.4 ? fx.filter(fxYouthOk) : null;   // V.0.28.1: anche i settori giovanili esteri
    let c = fxY && fxY.length ? pick(fxY) : fx && fx.length ? wlJob(fx) : pick(orVac());
    if (near) { const l = orNear(p, 14); if (l.length) c = pick(l); }
    if (c.nat && !fxJobOk(c)) continue;
    const team = c.nat ? (fxY && fxY.length ? pick(ytType(c) === 'fx' ? ['gi', 'al', 'ju'] : ['al', 'ju']) : 'S') : pick(teams), role = c.nat ? pick(['capo', 'capo', 'vice']) : pick(['capo', 'capo', 'vice', 'collab']);
    const pr = prestige(c.id, team, role);
    if (pr > co.rep + 14 + (near ? 0 : -6)) continue;            // fuori portata
    if (pr < co.rep - 30 && R() < 0.8) continue;                    // troppo poco per te
    const v = { id: ++co.vacId, clubId: c.id, team, role, exp: now + rint(3, 8) };
    if (have.has(vacKey(v))) continue;
    have.add(vacKey(v)); co.vac.push(v); n--;
  }
}
function applyJob(vid) {
  const co = C_(), v = co.vac.find(x => x.id === vid); if (!v) return 'Posto non più disponibile';
  if (co.apps.length >= 3) return 'Hai già tre candidature in corso';
  if (co.apps.some(a => a.vid === vid)) return 'Ti sei già candidato';
  co.apps.push({ vid, v: Object.assign({}, v), at: nowAbs(), ans: nowAbs() + rint(1, 3) });
  return '';
}
function decideApps() {
  const co = C_(), now = nowAbs(), p = S.player;
  co.apps = co.apps.filter(a => {
    if (a.ans > now) return true;
    const v = a.v, c = club(v.clubId), nm = `${teamLabel(v.clubId, v.team)} di ${c.name}`;
    if (!qualified(v.clubId, v.team, v.role)) {
      addMsg('Segreteria — ' + c.name, 'Candidatura respinta', `Per il ruolo di ${RUOLI_T[v.role].toLowerCase()} della ${nm} serve: ${reqLabel(reqFor(v.clubId, v.team, v.role))}. Senza il patentino non possiamo tesserarti.`);
      return false;
    }
    const pr = prestige(v.clubId, v.team, v.role);
    const ch = sig((co.rep + idolBonus(v.clubId) * 6 - pr + 4) / 5) * (cityDist(c, p) < 15 ? 1 : 0.75);
    if (R() < ch) jobOffer(v.clubId, v.team, v.role, `Abbiamo valutato la tua candidatura: il posto di ${RUOLI_T[v.role].toLowerCase()} della ${nm} è tuo, se lo vuoi.`);
    else addMsg('Segreteria — ' + c.name, 'Candidatura non accolta', `Per la ${nm} abbiamo scelto un altro profilo. Grazie comunque.`);
    co.vac = co.vac.filter(x => x.id !== v.id);
    return false;
  });
}
function jobOffer(cid, team, role, body) {
  const c = club(cid), years = role === 'capo' && team === 'S' ? rint(1, 2) : 1, salary = coachSalary(cid, team, role);
  addMsg('Società — ' + c.name, `Offerta: ${RUOLI_T[role].toLowerCase()} · ${teamLabel(cid, team)} · ${c.name}`,
    body + `\n\nContratto: ${years} ${years > 1 ? 'stagioni' : 'stagione'}, ${salary ? eur(salary) + ' a stagione' : 'rimborso spese'}.`,
    { type: 'joboffer', state: 'open', offer: { clubId: cid, team, role, years, salary }, exp: S.week + 3 > 52 ? 52 : S.week + 3 });
}
function coachAcceptOffer(m) {
  const o = m.offer, co = C_();
  if (!qualified(o.clubId, o.team, o.role)) { addMsg('Settore Tecnico FIGC', 'Tesseramento impossibile', 'Non hai la licenza richiesta per questo incarico.'); m.state = 'declined'; return; }
  m.state = 'accepted';
  const j = co.job;
  if (j && j.clubId === o.clubId && j.team === o.team && j.role === o.role) {   // rinnovo
    j.years += o.years; j.salary = o.salary;
    addMsg('Società — ' + club(o.clubId).name, 'Rinnovo firmato', 'Resti al tuo posto anche nella prossima stagione.');
    return;
  }
  S.msgs.forEach(z => { if (z !== m && z.type === 'joboffer' && z.state === 'open') z.state = 'expired'; });
  if (j && j.clubId === o.clubId && j.team === o.team && j.role === o.role && co.team) {   // conferma: cambia solo il contratto
    j.years = Math.max(j.years, o.years); j.salary = o.salary; delete j.noRenew;
    addMsg('Società — ' + club(o.clubId).name, 'Rinnovo firmato', `Contratto rinnovato: ${j.years} ${j.years > 1 ? 'stagioni' : 'stagione'} a ${eur(o.salary)} l'anno. La squadra, gli obiettivi e la stagione in corso restano quelli di adesso.`);
    return;
  }
  if (j && j.clubId === o.clubId && j.team === o.team && co.team) {      // stessa squadra, nuovo ruolo: niente da rifare
    closeJobSeason('Promosso a ' + RUOLI_T[o.role].toLowerCase());
    const was = j.role; j.role = o.role; j.years = Math.max(1, o.years); j.salary = o.salary; j.npc = o.role === 'capo' ? null : (j.npc || orPers());
    if (o.role === 'capo') { co.board = boardObjective(); co.team.xi = null; j.interim = !!o.interim; }
    addMsg('Società — ' + club(o.clubId).name, o.role === 'capo' ? 'La squadra è tua' : 'Nuovo ruolo nello staff',
      o.role === 'capo' ? `Da oggi sei il primo allenatore${o.interim ? ' (traghettatore fino a fine stagione)' : ''}. Obiettivo della società: ${co.board.label}.` : `Da ${RUOLI_T[was].toLowerCase()} passi a ${RUOLI_T[o.role].toLowerCase()}.`);
    return;
  }
  if (co.job) closeJobSeason('Lasciato per un nuovo incarico');
  startJob(o.clubId, o.team, o.role, o.years, o.salary);
}
function startJob(cid, team, role, years, salary) {
  const co = C_(), c = club(cid);
  co.exo = null;
  co.job = { clubId: cid, team, role, years, salary, since: seasonLabel(S.season), npc: role === 'capo' ? null : orPers(c) };
  if (S.week >= END_WEEK) co.job.fresh = true;
  co.vac = co.vac.filter(v => vacKey(v) !== vacKey(co.job));
  coachResetSS(); S.myRes = [];
  setupTeam();
  if (typeof stGet === 'function') stGet();   // lo staff tecnico (con i fedelissimi che ti seguono)
  addMsg('Segreteria — ' + c.name, 'Benvenuto, mister', `Da oggi sei ${RUOLI_T[role].toLowerCase()} della ${teamLabel(cid, team)} di ${c.name} (${lgName(c)}).` +
    (role !== 'capo' ? ` Lavorerai con il mister ${co.job.npc}.` : ` Obiettivo della società: ${co.board.label}.`));
}
function resignJob() {
  const co = C_(); if (!co.job) return;
  const c = club(co.job.clubId);
  closeJobSeason('Dimissioni');
  addMsg('GPverse', 'Dimissioni', `Hai lasciato ${c.name}.`);
  if (typeof stLeave === 'function') stLeave(); co.job = null; co.team = null; co.board = null; S.youth = null;
  co.rep = clamp(co.rep - 1, 0, 100);
}
function closeJobSeason(note) {
  const co = C_(), j = co.job, ss = co.ss; if (!j) return;
  if (ss.g + ss.v + ss.n + ss.p === 0 && !note) return;
  co.hist.push({ stagione: seasonLabel(S.season), club: club(j.clubId).name, clubId: j.clubId, squadra: teamLabel(j.clubId, j.team), ruolo: RUOLI_T[j.role],
    v: ss.v, n: ss.n, p: ss.p, pos: teamPosition(), note: note || '' });
  coachResetSS();
}

/* ---------- squadra allenata ---------- */
function jobComp() { const j = C_().job; if (!j) return null; return j.team === 'S' ? compOfClub(j.clubId) : S.youth; }
function jobFormat() {
  const j = C_().job, c = club(j.clubId);
  if (j.team !== 'S' && FORMATI[j.team]) return FORMATI[j.team];
  const t = C_().team; return { n: 11, mod: (t && t.tac && t.tac.att) || (t && t.mod) || c.mod, gk: true, min: 90 };
}
// la squadra giovanile dell'allenatore: il campionato vero del settore giovanile se la società ha i ragazzi veri
function coachYouthComp(c, team) {
  if (typeof ytUnlink === 'function') ytUnlink();
  S.youth = null; if (team === 'S') return;
  const cat = catByKey(team);
  if (c.nat && !(typeof ytType === 'function' && ytType(c) === 'fx' && ytOn())) { const fy = typeof fxYouthCat === 'function' ? fxYouthCat(c, cat.d) : null; S.youth = fy ? fxYouthComp(c, fy) : null; return; }   // V.0.28.1: giovanili estere
  if (cat && !cat.base && typeof ytLinkYouth === 'function' && ytOn() && ytType(c)) { if (ytType(c) === 'dil') ytWake(c.id); const k = ytMapKey(c, team); if (k && ytLinkYouth(c.id, k)) return; }
  S.youth = youthCompFor(c, cat);
}
function setupTeam() {
  const co = C_(), j = co.job, c = club(j.clubId);
  coachYouthComp(c, j.team);
  const comp = jobComp(), lvl = levelOf(j.clubId, j.team);
  const days = {}; Object.entries(PLANS[lvl].d).forEach(([k, v]) => days[k] = v.slice());
  co.team = { season: S.season, mod: c.mod, plan: { md: PLANS[lvl].md, d: days }, lvl, key: j.clubId + ':' + j.team, forma: 70, intesa: 45, morale: 60, xi: null, roster: [] };
  co.team.ytk = S.youth && S.youth.yt ? S.youth.yk : null;
  if (j.team === 'S' && typeof dbUnderFillClub === 'function' && typeof dbOn === 'function' && dbOn()) dbUnderFillClub(c);   // V.0.42.0
  co.team.roster = co.team.ytk ? ytCoachRoster(j.clubId, co.team.ytk) : j.team === 'S' && typeof dbOn === 'function' && dbOn() && typeof coachRosterFromDB === 'function' && rosterOf(j.clubId).length >= 16 ? coachRosterFromDB(j.clubId) : genTeamRoster();
  if (j.team === 'S' && typeof dbOn === 'function' && dbOn()) co.dbLinked = co.team.roster.some(x => x.db != null);
  co.board = boardObjective();
}
// a nuova stagione la squadra non si rifà da zero: chi resta invecchia di un anno (e cresce o cala),
// nelle giovanili i più grandi salgono di categoria e arrivano i ragazzi dell'annata sotto; il programma resta il tuo
function carryTeam() {
  const co = C_(), j = co.job, c = club(j.clubId), old = co.team;
  if (!old || !old.roster || old.key && old.key !== j.clubId + ':' + j.team) { setupTeam(); return; }
  coachYouthComp(c, j.team);
  // V.0.25.0: la squadra giovanile è fatta dei ragazzi veri del settore giovanile (cambiano per età a fine stagione, nell'anagrafe)
  if (S.youth && S.youth.yt) {
    const k = S.youth.yk, before = new Set(old.roster.map(x => x.db)), now = ytCoachRoster(j.clubId, k), nm = l => l.map(x => x.nome + ' ' + x.cognome).join(', ');
    const stay = now.filter(x => before.has(x.db)), arr = now.filter(x => !before.has(x.db)), gone = old.roster.filter(x => !now.some(y => y.db === x.db));
    arr.forEach(x => x.nuovo = S.season); co.team.roster = now; co.team.ytk = k; co.team.season = S.season; co.team.lvl = levelOf(j.clubId, j.team);
    co.team.xi = null; co.team.forma = 62; co.team.intesa = clamp(old.intesa * 0.6 + 15, 30, 80); co.team.morale = 60; co.board = boardObjective();
    addMsg('Settore giovanile — ' + c.name, 'La rosa della nuova stagione', `${ytName(c, k)}: restano ${stay.length} ragazzi.` + (gone.length ? `\nPassano alla categoria successiva o lasciano: ${nm(gone)}.` : '') + (arr.length ? `\nArrivano: ${nm(arr)}.` : '') + `\nObiettivo: ${co.board.label}.`);
    return;
  }
  const comp = jobComp(), lvl = levelOf(j.clubId, j.team), cat = j.team === 'S' ? null : catByKey(j.team);
  const str = teamStr(comp, j.clubId), out = [], up = [], rit = [];
  // da primo allenatore della prima squadra il mercato passa dal DS (pagina Mercato): niente partenze né arrivi a sorpresa
  const cm = !cat && j.role === 'capo' && typeof cmState === 'function', m = cm ? cmState() : null;
  old.roster.forEach(x => {
    x.eta++; x.tp = (x.tp || 0) + x.pres; x.tg = (x.tg || 0) + x.gol; x.pres = 0; x.gol = 0; x.inj = 0; delete x.nuovo;
    if (cat) { if (x.eta > cat.d - 1) { up.push(x); x.gone = 1; } return; }
    // prima squadra: crescita o declino, contratti e cessioni
    const f = interp(AGE_CURVE, x.eta) / interp(AGE_CURVE, x.eta - 1);
    x.ovr = Math.round(Math.max(2, x.eta < 24 && x.pot > x.ovr ? x.ovr + (x.pot * interp(AGE_CURVE, x.eta) - x.ovr) * 0.6 : x.ovr * f) * 10) / 10 + Math.round(gauss() * 5) / 10;
    if (x.eta >= 36 || (x.eta >= 33 && R() < 0.25)) { rit.push(x); x.gone = 1; if (typeof coachDbOut === 'function') coachDbOut(x, -2, 'ritiro'); }
    else if (!cm && R() < (x.ovr < str - 6 ? 0.45 : x.ovr > str + 4 ? 0.22 : 0.14)) { out.push(x); x.gone = 1; }
  });
  co.team.roster = old.roster.filter(x => !x.gone);
  // chi arriva: completa la rosa ruolo per ruolo
  const fresh = genTeamRoster(), cnt = { P: 0, D: 0, C: 0, A: 0 }, want = { P: 0, D: 0, C: 0, A: 0 };
  fresh.forEach(x => want[x.ruolo]++); co.team.roster.forEach(x => cnt[x.ruolo]++);
  const arr = [];
  if (cm) Object.keys(want).forEach(r => want[r] = Math.min(want[r], CM_MIN[r]));   // si riempie solo il minimo, con i ragazzi del vivaio
  fresh.forEach(x => { if (cnt[x.ruolo] < want[x.ruolo]) { if (cm) { x.eta = rint(18, 19); x.ovr = Math.round(Math.max(2, Math.min(x.ovr, str - 4) - rnd(0, 3)) * 10) / 10; x.pot = x.ovr + rnd(4, 12); x.viv = 1; } cnt[x.ruolo]++; x.nuovo = S.season; if (cat) { x.eta = cat.d - 2; x.ovr = Math.round(Math.max(2, x.ovr - 1.5) * 10) / 10; } co.team.roster.push(x); arr.push(x); } });
  // il programma resta; cambia solo se cambia il livello (es. dai dilettanti ai professionisti)
  if (old.lvl && old.lvl !== lvl) { const days = {}; Object.entries(PLANS[lvl].d).forEach(([k, v]) => days[k] = v.slice()); co.team.plan = { md: PLANS[lvl].md, d: days }; }
  co.team.season = S.season; co.team.lvl = lvl; if (co.team.xi) co.team.xi = co.team.xi.filter(id => co.team.roster.some(x => x.id === id));
  co.team.forma = 62; co.team.intesa = clamp(old.intesa * 0.7 + 15, 30, 80); co.team.morale = 60;
  co.board = boardObjective();
  const nm = l => l.map(x => x.nome + ' ' + x.cognome).join(', ');
  if (cm) { rit.forEach(x => m.log.unshift({ s: S.season, w: S.week, t: 'out', n: x.nome + ' ' + x.cognome, r: x.ruolo, d: 'ritiro', c: '—', f: 0 }));
    arr.forEach(x => m.log.unshift({ s: S.season, w: S.week, t: 'in', n: x.nome + ' ' + x.cognome, r: x.ruolo, d: 'dal vivaio', c: '—', f: 0 })); }
  addMsg('Segreteria — ' + c.name, 'La rosa della nuova stagione',
    `Restano ${co.team.roster.length - arr.length} giocatori della scorsa stagione.` +
    (up.length ? `\nSalgono di categoria (età): ${nm(up)}.` : '') + (out.length ? `\nLasciano la squadra: ${nm(out)}.` : '') + (rit.length ? `\nSi ritirano: ${nm(rit)}.` : '') +
    (arr.length ? (cm ? `\nSalgono dal vivaio per completare i ruoli: ${nm(arr)}.` : `\nNuovi arrivi: ${nm(arr)}.`) : '') + (cm ? '\nGli altri movimenti li decidi tu con il DS, nella pagina Mercato.' : '') + (old.lvl && old.lvl !== lvl ? '\nCambia il livello della squadra: il programma di allenamento è stato adattato, controllalo in Allenamento.' : '\nIl tuo programma di allenamento resta quello della scorsa stagione.') +
    `\nObiettivo: ${co.board.label}.`);
}
function genTeamRoster() {
  const co = C_(), j = co.job, f = jobFormat(), sl = slotsOf(f), comp = jobComp();
  const str = teamStr(comp, j.clubId), cat = j.team === 'S' ? null : catByKey(j.team);
  const cnt = { P: f.gk ? 2 : 0, D: Math.max(2, sl.D * 2), C: Math.max(2, sl.C * 2), A: Math.max(2, sl.A * 2) };
  if (f.n === 11) { cnt.P = 3; cnt.D = sl.D + 4; cnt.C = sl.C + 4; cnt.A = sl.A + 3; }
  const nSq = cat && cat.base && typeof sqCount === 'function' ? sqCount(club(j.clubId), j.team) : 1;   // V.0.25.6: tutta l'annata, divisa in più squadre
  if (nSq > 1) for (const r in cnt) cnt[r] = Math.ceil(cnt[r] * nSq * 0.75);
  const list = [];
  for (const r of ['P', 'D', 'C', 'A']) for (let i = 0; i < cnt[r]; i++) {
    const tit = i < (sl[r] || 1);
    const eta = cat ? cat.d - rint(0, 1) - 1 : rint(18, 34);
    const o = Math.max(2, str + (tit ? 1 : -3) - (nSq > 1 ? i / cnt[r] * nSq : 0) + gauss() * 2.5);
    list.push({ id: 'n' + (++S.npcId), nome: pick(NOMI), cognome: pick(COGNOMI), ruolo: r, eta, ovr: o,
      pot: cat ? o / interp(AGE_CURVE, eta + 0.5) * rnd(0.85, 1.25) : o, inj: 0, pres: 0, gol: 0 });
  }
  const fc = club(j.clubId); if (fc && fc.nat && typeof FXN !== 'undefined' && FXN[fc.nat]) { const ent = cat && typeof FX_YCAT !== 'undefined' && FX_YCAT[fc.nat] ? FX_YCAT[fc.nat].find(e => cat.d <= e[0]) : null;
    list.forEach(x => { x.nome = pick(FXN[fc.nat].nomi); x.cognome = pick(FXN[fc.nat].cogn); x.naz = fc.nat; if (ent) x.eta = ent[0] - 1 - rint(0, 1); }); }   // V.0.28.1: ragazzi del paese
  return list;
}
// ruolo di ogni posto in campo, nell'ordine del modulo (portiere, difesa, centrocampo, attacco)
function slotRoles(f) { const sl = slotsOf(f), o = []; ['P', 'D', 'C', 'A'].forEach(r => { for (let i = 0; i < (sl[r] || 0); i++) o.push(r); }); while (o.length < f.n) o.push('C'); return o.slice(0, f.n); }
// la formazione: quella scelta da te (posto per posto); chi è infortunato viene sostituito dal migliore disponibile per quel posto
function availableXI(auto) {
  const t = C_().team, f = jobFormat(), roles = slotRoles(f);
  if (f.n === 11 && typeof tacXI === 'function') return tacXI(t, auto).filter(Boolean);   // V.0.14.0: caselle della tattica
  if (t.xi && !t.xs) { t.xi = t.xi.map(id => t.roster.find(x => x.id === id)).filter(Boolean).sort((a, b) => 'PDCA'.indexOf(a.ruolo) - 'PDCA'.indexOf(b.ruolo)).map(x => x.id); t.xs = 1; }   // formazioni di prima della V.0.6.3
  const fit = (typeof sqRosterC === 'function' ? sqRosterC(t) : t.roster).filter(x => x.inj === 0 && !(typeof resting === 'function' && resting(x))), used = new Set(), xi = new Array(roles.length).fill(null);
  if (!auto && t.xi) t.xi.forEach((id, i) => { if (i >= roles.length || id == null) return; const x = fit.find(z => z.id === id); if (x && !used.has(x)) { xi[i] = x; used.add(x); } });
  roles.forEach((r, i) => {
    if (xi[i]) return;
    const c = fit.filter(x => !used.has(x)).sort((a, b) => (b.ruolo === r) - (a.ruolo === r) || b.ovr - a.ovr)[0];
    if (c) { xi[i] = c; used.add(c); }
  });
  return xi.filter(Boolean);
}
function xiStrength(xi) {
  const f = jobFormat(), sl = slotsOf(f), cnt = { P: 0, D: 0, C: 0, A: 0 };
  if (f.n === 11 && typeof tacStrength === 'function') return tacStrength(C_().team, tacXI(C_().team, false));
  let s = 0;
  xi.forEach(x => {
    cnt[x.ruolo]++;
    s += x.ovr * (cnt[x.ruolo] > (sl[x.ruolo] || 0) ? 0.85 : 1);   // fuori ruolo rende meno
  });
  if (f.gk && cnt.P === 0) s *= 0.8;                                 // senza portiere!
  return xi.length ? s / f.n : 0;
}
function coachTeamStr() {
  const co = C_(), t = co.team, a = co.attrs, comp = jobComp(), base = comp.kind === 'youth' && comp.base;
  const xi = base ? t.roster.filter(x => x.inj === 0) : availableXI(false);
  const avg = base ? xi.reduce((s, x) => s + x.ovr, 0) / Math.max(1, xi.length) : xiStrength(xi);
  return avg + (t.forma - 70) / 12 + (t.intesa - 50) / 14 + (t.morale - 50) / 25 + (a.let - 10) / 6 + (a.mot - 10) / 10 + (typeof stFx === 'function' ? stFx().str : 0) - (typeof ambLv === 'function' ? (1 - ambLv()) * 1.8 : 0);   // V.0.28.0: la lingua
}
function teamPosition() {
  const comp = jobComp(); if (!comp || (comp.kind === 'youth' && comp.base)) return null;
  return sortedTable(comp).findIndex(r => r.id === C_().job.clubId) + 1;
}
// V.0.166.0: posizioni sopra (o sotto) l'obiettivo. «Salvezza» vuol dire salvarsi: chi si salva l'ha raggiunta, chi retrocede no
function boardGap(b, comp, pos, senior) {
  const d = b.exp - pos; if (!senior || b.label !== 'Salvezza' || !comp || !comp.teams) return d;
  const n = comp.teams.length, z = comp.nat ? fxZone(comp, pos - 1, n) : tableZone(comp.tier, pos - 1, n);
  return z === 'zone-dn' ? Math.min(d, -1) : z === 'zone-pl' ? d : Math.max(d, 0);
}
function boardObjective() {
  const co = C_(), j = co.job, comp = jobComp();
  if (comp.kind === 'youth' && comp.base) return { label: 'Far divertire e crescere i bambini', exp: null, conf: 60 };
  const list = comp.teams.slice().sort((a, b) => teamStr(comp, b) - teamStr(comp, a)), n = list.length;
  const r = list.indexOf(j.clubId) + 1, tier = club(j.clubId).tier;
  let label;
  if (j.team !== 'S') label = r <= 2 ? 'Vincere il campionato' : r <= n / 2 ? 'Parte alta della classifica' : 'Far crescere i ragazzi';
  else if (tier === 0) label = r <= 2 ? 'Vincere lo scudetto' : r <= 6 ? 'Qualificarsi per l\'Europa' : r <= 14 ? 'Centro classifica' : 'Salvezza';
  else label = r <= 2 ? 'Vincere il campionato' : r <= Math.ceil(n * 0.3) ? 'Lottare per la promozione' : r <= Math.ceil(n * 0.65) ? 'Centro classifica' : 'Salvezza';
  return { label, exp: r, conf: 60 };
}
function teamWeek() {
  const co = C_(), t = co.team, a = co.attrs, plan = coachWeekPlan(S.week);
  let load = 0, tat = 0, fis = 0, tec = 0, rec = 0;
  plan.days.forEach(d => d.s.forEach(k => {
    if (!SESS[k]) return;
    const ar = SESS_AREA[k] || 'tec';
    load += SESS[k].f == null ? 1 : SESS[k].f;
    if (ar === 'tat') tat += k === 'vid' ? 0.6 : 1;
    if (ar === 'fis') fis++;
    if (ar === 'tec' || k === 'pos' || k === 'par') tec++;
    if (ar === 'rec') rec += k === 'pvn' ? 0.7 : 1;
    if (k === 'pre' || k === 'ami') fis += 0.4;
    if (k === 'mnt') t.morale = clamp(t.morale + 1.2, 0, 100);   // V.0.45.1: il mental coach
    if (k === 'lib') { t.morale = clamp(t.morale + 0.6, 0, 100); rec += 0.6; }
  }));
  const off = plan.phase === 'vacanze' || plan.phase === 'sosta', iq = typeof tIntMul === 'function' && co.job.role === 'capo' ? tIntMul(t, S.week) : 1;   // V.0.45.0: l'intensità
  fis *= iq; tat *= iq; tec *= iq;   // il carico resta quello delle sedute: la fatica in più dell'intensità è a parte
  const tm = (typeof rqTrainMul === 'function' ? rqTrainMul() : 1), im = (typeof rqInjMul === 'function' ? rqInjMul() : 1) * Math.pow(iq, 1.6);   // strutture e staff ottenuti dalla società
  t.forma = clamp(t.forma + fis * 2.4 * (0.6 + a.fis / 25) * tm + rec * 1.2 - (off ? 2 : 4.5) - Math.max(0, load - 9) * 1.5 - (iq - 1) * 6, 30, 100);
  t.intesa = clamp(t.intesa + tat * 1.4 * (0.6 + a.tat / 25) * tm - (off ? 1 : 2.2), 10, 100);
  t.morale = clamp(t.morale + (60 - t.morale) * 0.05, 10, 100);
  const youth = co.job.team !== 'S';
  t.roster.forEach(x => {
    if (x.inj > 0) { x.inj--; if (x.inj > 0 && typeof stFx === 'function' && R() < stFx().heal) x.inj--; return; }   // medico e fisioterapisti accorciano i tempi
    if (youth) {
      const target = x.pot * interp(AGE_CURVE, x.eta + S.week / 52);
      if (target > x.ovr) x.ovr += (target - x.ovr) * 0.02 * (0.6 + tec * 0.08) * (0.7 + a.gio / 30) * tm;
    }
    if (!off && R() < 0.0035 * (0.5 + load / 7) * (t.forma < 50 ? 1.6 : 1) * (rec >= 2 ? 0.75 : 1) * im * (1 + Math.max(0, (typeof fatOf === 'function' ? fatOf(x) : 0) - 65) / 30)) x.inj = rint(1, 6);
  });
}
function coachWeekPlan(week) {
  const co = C_(), j = co.job;
  if (!j) return weekPlan(week, null);
  const lvl = levelOf(j.clubId, j.team), c = club(j.clubId), comp = jobComp();
  if (j.role !== 'capo') return weekPlan(week, lvl, c, comp);
  const phase = weekPhase(week, lvl), days = GIORNI.map(() => ({ s: [], m: [] }));
  if (phase === 'vacanze') return { phase, label: 'Vacanze estive', days };
  if (phase === 'sosta') return { phase, label: 'Sosta natalizia', days };
  Object.entries(typeof tDays === 'function' ? tDays(co.team, week) : co.team.plan.d).forEach(([k, v]) => { if (days[k]) days[k].s = v.filter(Boolean); });   // V.0.45.0: la settimana può avere il suo programma
  const m = matchOfWeek(comp, j.clubId, week);
  if (m) days[co.team.plan.md].m.push(m);
  return { phase, label: phase === 'precampionato' ? 'Precampionato · programma tuo' : 'Il tuo programma', days };
}

/* ---------- corsi e patentini ---------- */
function courseWindowOpen(k) { return COURSES[k].win.some(([a, b]) => S.week >= a && S.week <= b); }
function courseReqs(k) {
  const co = C_(), age = ageNow(), L = co.lic, out = [];
  const add = (ok, t) => out.push({ ok, t });
  if (k === 'T') { add(age >= 18, 'Età minima 18 anni'); add(!co.test || co.test.exp < nowAbs(), 'Nessuna idoneità ancora valida'); }
  if (k === 'C') { add(age >= 18, 'Età minima 18 anni'); add(!!co.test && co.test.exp >= nowAbs(), 'Test di idoneità superato (valido 24 mesi)'); add(!hasLic('C'), 'Non già in possesso'); }
  if (k === 'D') { add(age >= 23, 'Età minima 23 anni'); add(!!L.C, 'UEFA C conseguita in Italia'); add(!!L.C && (S.season - L.C.season >= 2 || co.pts >= 10), 'Due stagioni dopo la UEFA C (o carriera da calciatore)'); add(!hasLic('D'), 'Non già in possesso'); }
  if (k === 'B') { add(age >= 23, 'Età minima 23 anni'); add(hasLic('C'), 'UEFA C'); add(co.wAfter.C >= 26, `6 mesi da allenatore o vice dopo la UEFA C (${Math.floor(co.wAfter.C / 4.3)}/6)`); add(!hasLic('B'), 'Non già in possesso'); }
  if (k === 'A') { add(hasLic('B'), 'UEFA B'); add(co.wAfter.B >= 35, `8 mesi da allenatore dopo la UEFA B (${Math.floor(co.wAfter.B / 4.3)}/8)`); add(!hasLic('A'), 'Non già in possesso'); }
  if (k === 'PRO') { add(age >= 30, 'Età minima 30 anni'); add(hasLic('A'), 'UEFA A'); add(co.wAfter.A >= 35, `8 mesi da allenatore dopo la UEFA A (${Math.floor(co.wAfter.A / 4.3)}/8)`); add(!hasLic('PRO'), 'Non già in possesso'); }
  return out;
}
function rankingPoints() {   // graduatoria Coverciano: calciatore 35, allenatore 40, studio 7, qualifiche 10, esame 10
  const co = C_(), w = [6, 4.5, 3.2, 2.2, 1.5, 1.1, 0.8, 0.6, 0.4];
  let coachPt = 0;
  co.hist.forEach(h => { if (h.ruolo !== RUOLI_T.collab) coachPt += (h.squadra === 'Prima squadra' ? wlPt(w, h) : 1) * (h.ruolo === RUOLI_T.capo ? 1 : 0.6); });
  const qual = LIC_ORDER.filter(l => co.lic[l]).length * 2;
  const exam = co.lic.B ? (co.lic.B.voto - 60) / 4 : 0;
  return { calc: Math.min(35, co.pts), all: Math.round(Math.min(40, coachPt)), studio: STUDIO[S.player.studio].pt, qual: Math.min(10, qual), esame: Math.round(clamp(exam, 0, 10)) };
}
function enrollCourse(k) {
  const co = C_();
  if (co.course) return 'Sei già iscritto a un corso';
  if (!courseWindowOpen(k)) return 'Iscrizioni chiuse in questo periodo';
  if (courseReqs(k).some(r => !r.ok)) return 'Non hai tutti i requisiti';
  const K = COURSES[k], now = nowAbs();
  let start;
  if (k === 'T') start = now;
  else if (K.startAfter) start = absW(S.season, COURSES[k].win.find(([a, b]) => S.week >= a && S.week <= b)[1]) + K.startAfter;
  else start = absW(S.season, K.start);
  co.course = { k, state: k === 'T' ? 'corso' : 'domanda', start, end: start + K.dur, decide: k === 'T' ? null : start - 1 };
  addMsg('Settore Tecnico FIGC', 'Iscrizione: ' + K.n, k === 'T' ? 'Hai iniziato il corso propedeutico online (38 ore di lezioni video in 10 moduli). Alla fine ti aspetta il test: 60 domande in 60 minuti.'
    : 'Domanda inviata. La graduatoria degli ammessi esce poco prima dell\'inizio del corso.');
  return '';
}
function courseTick() {
  const co = C_(), cr = co.course; if (!cr) return;
  const now = nowAbs(), K = COURSES[cr.k], avg = CATTR.reduce((s, [k]) => s + co.attrs[k], 0) / CATTR.length;
  if (cr.state === 'domanda' && now >= cr.decide) {
    let ch;
    if (cr.k === 'C') ch = clamp(0.5 + (co.test.score - 36) / 40, 0.5, 0.97);
    else if (cr.k === 'D') ch = clamp(0.55 + co.pts / 60 + co.wAfter.C / 300, 0.4, 0.95);
    else if (cr.k === 'B') ch = clamp(0.45 + ((co.lic.C ? co.lic.C.voto : 70) - 65) / 60 + co.wAfter.C / 400, 0.3, 0.95);
    else { const r = rankingPoints(), tot = r.calc + r.all + r.studio + r.qual + r.esame; ch = sig((tot - (cr.k === 'A' ? 32 : 42)) / 6); }
    if (R() < ch) { cr.state = 'corso'; addMsg('Settore Tecnico FIGC', 'Ammesso: ' + K.n, `Sei nella graduatoria degli ammessi. Il corso dura ${K.dur} settimane${cr.k === 'A' || cr.k === 'PRO' ? ', al Centro Tecnico Federale di Coverciano' : ''}.`); }
    else { co.course = null; addMsg('Settore Tecnico FIGC', 'Non ammesso: ' + K.n, 'Questa volta non sei rientrato nella graduatoria. Potrai riprovare al prossimo bando.'); }
    return;
  }
  if (cr.state === 'corso' && now >= cr.end) {
    co.course = null;
    if (cr.k === 'T') {
      let score = 0, ok = true;
      for (let b = 0; b < 4; b++) { let c = 0; for (let q = 0; q < 15; q++) if (R() < 0.5 + avg / 55) c++; if (c < 9) ok = false; score += c; }
      if (ok) { co.test = { score, exp: now + 104 }; addMsg('Settore Tecnico FIGC', 'Test di idoneità superato', `Punteggio ${score}/60. L'idoneità vale 24 mesi: puoi iscriverti al corso UEFA C (bandi a novembre-dicembre).`); co.attrs.tat += 0.3; }
      else addMsg('Settore Tecnico FIGC', 'Test di idoneità non superato', `Totale ${score}/60, ma serve almeno 9 su 15 in ogni blocco. Puoi ripeterlo nella prossima sessione.`);
      return;
    }
    const pass = { C: 0.88, D: 0.85, B: 0.8, A: 0.75, PRO: 0.75 }[cr.k] + (avg - 8) * 0.03;
    if (R() < pass) {
      const voto = Math.round(clamp(62 + avg * 1.8 + gauss() * 7, 60, 100));
      co.lic[cr.k] = { season: S.season, voto };
      const boost = { C: { tec: 1, gio: 1 }, D: { tat: 0.7, mot: 0.5 }, B: { tat: 1, let: 0.5, fis: 0.5 }, A: { tat: 1, let: 1 }, PRO: { tat: 0.7, tec: 0.7, fis: 0.7, gio: 0.7, mot: 0.7, let: 0.7 } }[cr.k];
      for (const a in boost) co.attrs[a] = clamp(co.attrs[a] + boost[a], 1, 20);
      co.rep = clamp(co.rep + { C: 1, D: 2, B: 3, A: 5, PRO: 8 }[cr.k], 0, 100);
      addMsg('Settore Tecnico FIGC', 'Abilitato: ' + LIC[cr.k], `Hai superato l'esame finale con ${voto}/100. ` + licenceText(cr.k));
    } else addMsg('Settore Tecnico FIGC', 'Esame non superato: ' + LIC[cr.k], 'Insufficiente in più materie: dovrai ripetere il corso a un prossimo bando.');
  }
}
function licenceText(k) {
  return {
    C: 'Ora puoi allenare Giovanissimi e Allievi, essere il tecnico di una categoria dell\'attività di base e guidare le Juniores dilettanti.',
    D: 'Ora puoi allenare le prime squadre dilettanti: Eccellenza, Promozione, Prima e Seconda Categoria.',
    B: 'Ora puoi allenare in Serie D e fare il vice o il collaboratore in Serie C, B e A.',
    A: 'Ora puoi allenare in Serie C e la Primavera, e fare il vice in Serie A e B.',
    PRO: 'Hai il patentino più alto: puoi allenare in Serie A e Serie B.',
  }[k];
}

/* ---------- settimana dell'allenatore ---------- */
const PRE_WEEK_C = 44;
function advanceCoachWeek() {
  S.week++;
  if (S.week > SEASON_WEEKS) coachNewSeason();
  const co = C_(), j = co.job;
  let pm = null;
  if (j) {
    const comp = jobComp();
    if (comp && comp.weeks.includes(S.week)) pm = { compId: comp.id, clubId: j.clubId, boost: (j.role === 'capo' ? coachTeamStr() - teamStr(comp, j.clubId) : staffBoost()) + (club(j.clubId).stadB || 0) * 0.3 };
  }
  if (typeof flowMarkA === 'function') flowMarkA();
  midPass(mids => { const comp = j && jobComp(); return comp && mids.includes(comp) ? { compId: comp.id, clubId: j.clubId, boost: (j.role === 'capo' ? coachTeamStr() - teamStr(comp, j.clubId) : staffBoost()) + (club(j.clubId).stadB || 0) * 0.3 } : null; },
    pm2 => { if (!C_().job || !C_().team) return; const r2 = coachMatch(pm2); if (j.role !== 'capo') staffAfterMatch(pm2, r2); if (typeof lmBuild === 'function') lmBuild(pm2, r2); });
  for (const c of S.comps) simRound(c, S.week, pm);
  if (S.youth) simRound(S.youth, S.week, pm);
  if (typeof cupWeek === 'function') cupWeek();
  let rec = null;
  if (pm && pm.result && C_().job && C_().team) { rec = coachMatch(pm);   // (se a metà settimana è arrivato l'esonero, la partita del weekend non è più tua)
    if (j && j.role !== 'capo') staffAfterMatch(pm, rec); if (typeof lmBuild === 'function') lmBuild(pm, rec); }
  if (typeof flowMarkB === 'function') flowMarkB();
  coachWeekly();
  coachEvents();
  if (typeof natWeekAll === 'function') natWeekAll();
  if (typeof julyWeek === 'function') julyWeek();
  if (S.week === PRE_WEEK_C && typeof preSpawn === 'function') preSpawn();
  if (S.week === 1 && typeof numSpawn === 'function') numSpawn();   // numeri di maglia della nuova stagione
  if (typeof cmOn === 'function') { if (cmOn()) cmSnap(cmState()); else if (co.cm) delete co.cm.snap; }
  return rec;
}
function coachMatch(pm) {
  const co = C_(), r = pm.result, ss = co.ss, t = co.team, j = co.job;
  const rec = { season: S.season, week: S.week, comp: r.comp, opp: S.clubs[r.opp].name, home: r.home, gf: r.gf, ga: r.ga, played: true, senior: false, coach: true, why: '' };
  if (r.gf > r.ga) ss.v++; else if (r.gf < r.ga) ss.p++; else ss.n++;
  ss.g++; ss.gf += r.gf; ss.gs += r.ga;
  S.myRes.push(rec); if (S.myRes.length > 60) S.myRes.shift();
  if (typeof rulesUnderCheck === 'function') rulesUnderCheck(co, j, r);   // V.0.41.0
  const comp = jobComp(), base = comp.kind === 'youth' && comp.base;
  const xi = j.role === 'capo' && !base ? availableXI(false) : (base && typeof sqRosterC === 'function' ? sqRosterC(t) : t.roster).filter(x => x.inj === 0).sort((a, b) => b.ovr - a.ovr).slice(0, base ? 99 : jobFormat().n);
  xi.forEach(x => x.pres++);
  if (typeof umMatch === 'function' && j.role === 'capo' && !base) umMatch(xi);   // V.0.25.5: chi gioca e chi no
  if (typeof tacRate === 'function' && !base) tacRate(xi, r.gf, r.ga, null);
  if (!r.live) for (let g = 0; g < r.gf; g++) {   // con la partita in 2D i marcatori li decide la cronaca
    const w = xi.map(x => ({ A: 5, C: 2, D: 0.7, P: 0.02 }[x.ruolo] * x.ovr)), tot = w.reduce((a, b) => a + b, 0);
    let q = R() * tot; for (let i = 0; i < xi.length; i++) { q -= w[i]; if (q <= 0) { xi[i].gol++; break; } }
  }
  t.morale = clamp(t.morale + (r.gf > r.ga ? 6 : r.gf < r.ga ? -6 : 0), 10, 100);
  t.forma = clamp(t.forma - 2, 30, 100);
  if (j.role === 'capo' && co.board && co.board.exp) {
    const pos = teamPosition(), b = co.board;
    const fm = typeof figConfMul === 'function' ? figConfMul(j.clubId) : 1;   // V.0.25.4: il carattere del presidente
    b.conf = clamp(b.conf + ((r.gf > r.ga ? 2.5 : r.gf < r.ga ? -2.8 : 0) + (b.exp - pos) * 0.35) * fm + (55 - b.conf) * 0.03, 0, 100);
    if (b.conf < (typeof figSackAt === 'function' ? figSackAt(j.clubId) : 12) && S.week > 8 && j.team === 'S') sacked();
  }
  co.rep = clamp(co.rep + (r.gf > r.ga ? 0.06 : r.gf < r.ga ? -0.04 : 0) * (j.role === 'capo' ? 1 : 0.3), 0, 100);
  return rec;
}
function sacked() {
  const co = C_(), c = club(co.job.clubId);
  closeJobSeason('Esonerato');
  addMsg('Presidente — ' + c.name, 'Esonerato', 'I risultati non arrivano: la società ha deciso di sollevarti dall\'incarico. Il contratto verrà rispettato fino alla scadenza' + (co.job.salary ? `: ${eur(co.job.salary / 52)} a settimana ${co.job.years > 1 ? `per questa stagione e ${co.job.years > 2 ? `le prossime ${co.job.years - 1}` : 'la prossima'}` : 'fino alla fine della stagione'}, se prima non accetti un altro incarico.` : '.'));
  co.exo = co.job.salary ? { clubId: co.job.clubId, salary: co.job.salary, years: co.job.years } : null;   // V.0.166.0: esonerato ma ancora sotto contratto
  co.rep = clamp(co.rep - 4, 0, 100);
  if (typeof stLeave === 'function') stLeave(); co.job = null; co.team = null; co.board = null; S.youth = null;
  refreshVacancies(6);
}
function coachWeekly() {
  const co = C_(), j = co.job;
  if (j) {
    S.player.money += j.salary / 52;
    if (j.role !== 'collab') ['C', 'B', 'A'].forEach(l => { if (hasLic(l)) co.wAfter[l]++; });
    const g = j.role === 'capo' ? 0.02 : j.role === 'vice' ? 0.014 : 0.01;
    const keys = j.team === 'S' ? ['tat', 'let', 'mot', 'fis', 'tec'] : ['gio', 'tec', 'mot', 'tat'];
    const k = pick(keys); co.attrs[k] = clamp(co.attrs[k] + g * 3, 1, 20);
    co.rep = clamp(co.rep + 0.01 + prestige(j.clubId, j.team, j.role) / 4000, 0, 100);
    if (j.role === 'capo') { teamWeek(); if (typeof stWeek === 'function') stWeek(); }
    else if (co.team) co.team.roster.forEach(x => { if (x.inj > 0) x.inj--; });
    if (j.role !== 'capo') staffWeek();
    if (typeof rqCoachWeek === 'function') rqCoachWeek();     // risposte alle richieste alla società
    if (typeof umWeek === 'function') umWeek();               // V.0.25.5: umore dei giocatori e promesse
    if (typeof capWeek === 'function') capWeek();             // V.0.25.9: il capitano parla per la squadra
  } else if (co.exo) S.player.money += co.exo.salary / 52;
  if (typeof agWeek === 'function') agWeek();   // V.0.25.3: il mandato al procuratore
  if (typeof bondWeek === 'function') bondWeek();   // V.0.26.0: i legami
  if (typeof ctWeek === 'function') ctWeek();   // V.0.28.0: commissario tecnico
  const age = ageNow();
  if (age > 62 && R() < 0.003) CATTR.forEach(([k]) => co.attrs[k] = clamp(co.attrs[k] - 0.1, 1, 20));
  courseTick();
}
function coachEvents() {
  const co = C_(), w = S.week;
  S.msgs.forEach(m => { if (m.state === 'open' && m.exp && (m.exp < w || (w === 1 && m.exp > 40))) m.state = 'expired'; });
  decideApps();
  co.vac = co.vac.filter(v => v.exp >= nowAbs());
  const target = w >= 36 || w <= 4 ? 16 : 8;
  if (co.vac.length < target) refreshVacancies(Math.min(3, target - co.vac.length));
  // offerte spontanee se hai buona reputazione
  if (R() < 0.02 + co.rep / 2500 && (w >= 36 || w <= 4 || !co.job)) {
    const l = co.vac.filter(v => qualified(v.clubId, v.team, v.role) && (!co.job || prestige(v.clubId, v.team, v.role) > prestige(co.job.clubId, co.job.team, co.job.role) + 2));
    if (l.length) { const v = pick(l); jobOffer(v.clubId, v.team, v.role, `Ti seguiamo da tempo: vorremmo te come ${RUOLI_T[v.role].toLowerCase()} della ${teamLabel(v.clubId, v.team)}.`); co.vac = co.vac.filter(x => x !== v); }
  }
  // scelte non fatte in tempo
  S.msgs.forEach(m => { if (m.type === 'event' && m.state === 'open' && m.exp < w && typeof resolveEvent === 'function') resolveEvent(m.id, -1, true); });
  if (w === END_WEEK) coachSeasonEnd();
  if (w === 36 && co.job && co.job.years === 1) renewalCoach();
  if (w === 38 && co.job) staffSeasonEnd();
  if (typeof lifeCoachWeek === 'function') lifeCoachWeek();   // conferenze stampa
  if (typeof cmWeek === 'function') cmWeek();                 // mercato: risposte del DS e offerte per i tuoi
  if (typeof tacWeek === 'function') { tacWeek(); amWeek(); if (typeof smMonthly === 'function') smMonthly(); coachConcussion(); }  // intesa con il sistema, amichevoli
  if (typeof condWeek === 'function') condWeek();             // stanchezza e stress
  if (typeof growthWeek === 'function') growthWeek();         // crescita, allenamento individuale, affiatamento
  if (typeof dbOn === 'function' && dbOn()) {                  // il mondo dell'anagrafe: mercato delle altre squadre, forza, la tua rosa allineata
    dbMarketWeek(); if (S.week === 25) dbSyncStr();
    if (typeof coachDbSync === 'function') coachDbSync();
  }
}
function renewalCoach() {
  const co = C_(), j = co.job, c = club(j.clubId);
  const ok = j.role !== 'capo' || !co.board || co.board.conf >= 40;
  if (ok && R() < 0.85) jobOffer(j.clubId, j.team, j.role, `${c.name} vuole confermarti anche per la prossima stagione.`);
  else { j.noRenew = S.season; addMsg('Società — ' + c.name, 'Non confermato', 'A fine stagione la società cambierà guida tecnica: il tuo contratto non verrà rinnovato. La decisione è presa: non c\'è margine per un prolungamento.'); }
}
function coachSeasonEnd() {
  const co = C_(), j = co.job;
  let note = '';
  if (j) {
    const pos = teamPosition(), c = club(j.clubId);
    if (j.team === 'S' && pos === 1) note = c.tier === 0 ? 'Campione d\'Italia' : 'Promozione in ' + TIERS[c.tier - 1].name;
    else if (pos) note = pos + '° posto';
    if (j.role === 'capo' && co.board && co.board.exp && pos) {
      const d = boardGap(co.board, jobComp(), pos, j.team === 'S');
      co.rep = clamp(co.rep + d * 0.5 + (pos === 1 ? 5 : 0) * (j.team === 'S' ? 1 : 0.4), 0, 100);
      addMsg('Presidente — ' + c.name, 'Bilancio della stagione', `Obiettivo: ${co.board.label}. Arrivati ${pos}°` + (d >= 0 ? ': stagione positiva.' : ': ci aspettavamo di più.'));
    }
    if (j.team !== 'S' && j.role === 'capo' && co.team) {
      const grown = co.team.roster.filter(x => x.ovr > x.pot * interp(AGE_CURVE, x.eta + 0.7) * 0.97).length;
      co.rep = clamp(co.rep + grown * 0.15, 0, 100);
    }
    closeJobSeason(note);
  }
  execSwitchOffer();
  promoteRelegate();
}
function coachNewSeason() {
  S.season++; S.week = 1;
  const co = C_();
  useNextComps();
  if (co.exo && --co.exo.years <= 0) { addMsg('GPverse', 'Finisce il vecchio contratto', `Il contratto con ${club(co.exo.clubId).name}, che ti pagava anche dopo l'esonero, è scaduto: da oggi niente più stipendio.`); co.exo = null; }
  if (co.job) {
    if (co.job.fresh) delete co.job.fresh; else co.job.years--;
    if (co.job.years <= 0) {
      const c = club(co.job.clubId);
      addMsg('GPverse', 'Contratto scaduto', `Il tuo contratto con ${c.name} è terminato. Cerca una nuova panchina in "Lavoro".`);
      if (typeof stLeave === 'function') stLeave(); co.job = null; co.team = null; co.board = null; S.youth = null;
    } else { carryTeam(); if (typeof preApply === 'function') preApply(); }
    if (typeof coachDbSync === 'function' && dbOn()) { coachDbSync(); dbSyncStr(); }
  }
  if (typeof calPublish === 'function') calPublish();
  S.myRes = []; coachResetSS();
  refreshVacancies(10);
}

/* ---------- avvio da nuova partita ---------- */
function newCoachGame(cfg) {
  newGame(Object.assign({}, cfg, { destino: 'casuale' }));   // l'anagrafe creata con la partita resta: serve anche all'allenatore
  S.player.status = 'retired';
  S.player.retired = { age: ageNow(), season: seasonLabel(S.season), reason: 'allenatore' };
  S.player.studio = cfg.studio;
  initCoach(cfg.passato);
}


/* ================= lo staff: allenatore in seconda e collaboratore tecnico =================
   Il primo allenatore ti affida sedute, reparti, singoli giocatori, l'analisi degli avversari; giocatori, società,
   giornalisti e tifosi ti cercano. Contano due rapporti: la fiducia del mister (mfid) e quella della società (sfid).
   Se il mister viene espulso o squalificato vai in panchina tu; se viene esonerato puoi diventare il traghettatore,
   restare con il nuovo mister o essere mandato via con lui. A fine stagione un mister che ti stima può portarti con sé. */
function staffInit() { const co = C_(); if (co.mfid == null) co.mfid = 55; if (co.sfid == null) co.sfid = 50; if (co.sboost == null) co.sboost = 0; }
function staffBoost() {
  const co = C_(), t = co.team; staffInit();
  let b = co.sboost + (t ? (t.intesa - 45) / 30 + (t.forma - 70) / 45 + (t.morale - 60) / 60 : 0);
  if (co.job.acting) b += actingBoost();
  return clamp(b, -3, 4);
}
function actingBoost() { const co = C_(), a = co.attrs, ac = co.job.acting; return (a.let - 10) / 5 + (a.mot - 10) / 8 + (ac.mode === 'att' ? 0.6 : ac.mode === 'dif' ? -0.2 : 0) + gauss() * 0.5; }
function staffMate() { const t = C_().team; if (!t || !t.roster.length) return null; const l = t.roster.filter(x => x.inj === 0); return l.length ? pick(l) : null; }
function sfx(o) {                       // effetti delle scelte nello staff
  const co = C_(), t = co.team, out = [];
  const sg = v => (v > 0 ? '+' : '') + Math.round(v);
  if (o.mfid) { co.mfid = clamp(co.mfid + o.mfid, 0, 100); out.push('fiducia del mister ' + sg(o.mfid)); }
  if (o.sfid) { co.sfid = clamp(co.sfid + o.sfid, 0, 100); out.push('fiducia della società ' + sg(o.sfid)); }
  if (t && o.intesa) { t.intesa = clamp(t.intesa + o.intesa, 10, 100); out.push('intesa ' + sg(o.intesa)); }
  if (t && o.forma) { t.forma = clamp(t.forma + o.forma, 20, 100); out.push('forma ' + sg(o.forma)); }
  if (t && o.tmor) { t.morale = clamp(t.morale + o.tmor, 10, 100); out.push('morale squadra ' + sg(o.tmor)); }
  if (o.boost) { co.sboost = clamp(co.sboost + o.boost, -1.5, 2.5); out.push('preparazione partita ' + (o.boost > 0 ? 'migliore' : 'peggiore')); }
  if (o.rep) { co.rep = clamp(co.rep + o.rep, 0, 100); out.push('reputazione ' + sg(o.rep)); }
  if (o.attr) for (const k in o.attr) { co.attrs[k] = clamp(co.attrs[k] + o.attr[k], 1, 20); out.push((CATTR.find(c => c[0] === k) || [k, k])[1].toLowerCase() + ' +' + o.attr[k].toFixed(1)); }
  return { _r: (o._r || '') + (out.length ? ' (' + out.join(', ') + ')' : '') };
}
const FOCUS_N = { tat: 'tattica', tec: 'tecnica', fis: 'atletica' };
EVENTS.push(
  { k: 'st_seduta', from: () => 'Mister ' + C_().job.npc, when: () => false, t: 'Ti affido la seduta di domani',
    b: () => `Il mister ha un impegno con la società: la seduta di domani la conduci tu. "Fai tu, mi fido."`, def: 3,
    o: [['Seduta tattica: movimenti e distanze', () => sfx({ intesa: 4, mfid: 2, attr: { tat: 0.3 }, _r: 'Squadra corta e ordinata: il mister ha visto il video e approva.' }), ''],
        ['Seduta tecnica: possesso e uno contro uno', () => sfx({ tmor: 3, mfid: 2, boost: 0.2, attr: { tec: 0.3 }, _r: 'Ritmo alto e tanto pallone: i ragazzi si sono divertiti.' }), ''],
        ['Seduta atletica: forza e resistenza', () => R() < 0.15 ? (staffInjure(), sfx({ forma: 3, mfid: -2, _r: 'Carico forse eccessivo: un giocatore si è fermato.' })) : sfx({ forma: 5, mfid: 1, attr: { fis: 0.3 }, _r: 'Gambe pesanti oggi, ma la condizione cresce.' }), ''],
        ['Chiedo al mister cosa preferisce', () => sfx({ mfid: 1, intesa: 1, _r: 'Il mister ti dà le indicazioni: tutto liscio, senza iniziativa.' }), '']] },
  { k: 'st_singolo', from: () => 'Mister ' + C_().job.npc, when: () => false, t: (c, d) => 'Lavoro individuale con ' + d.name,
    prep: () => { const x = staffMate(); return x ? { id: x.id, name: x.nome + ' ' + x.cognome, ruolo: x.ruolo } : null; },
    b: (c, d) => `Il mister ti chiede di seguire ${d.name} (${ROLES[d.ruolo].name.toLowerCase()}) per qualche settimana: "Ha qualità, ma deve crescere."`, def: 0,
    o: [['Lavoro sulla tecnica', (c, m) => { staffGrow(m.data.id, 0.8); return sfx({ mfid: 2, attr: { tec: 0.2, gio: 0.2 }, _r: m.data.name + ' è migliorato nei fondamentali.' }); }, ''],
        ['Lavoro sul fisico', (c, m) => { staffGrow(m.data.id, 0.5); return sfx({ mfid: 1, forma: 1, attr: { fis: 0.2 }, _r: m.data.name + ' è più reattivo e resistente.' }); }, ''],
        ['Parlo con lui: testa e fiducia', (c, m) => { staffGrow(m.data.id, 0.3); return sfx({ tmor: 3, mfid: 1, attr: { mot: 0.3 }, _r: m.data.name + ' si sente considerato: in allenamento è un altro.' }); }, '']] },
  { k: 'st_reparto', from: () => 'Mister ' + C_().job.npc, when: () => false, t: (c, d) => 'Ti affido ' + d.rep,
    prep: () => { const r = pick([['D', 'la difesa'], ['C', 'il centrocampo'], ['A', 'gli attaccanti'], ['P', 'i portieri']]); return { r: r[0], rep: r[1] }; },
    b: (c, d) => `Per tutta la settimana lavorerai a parte con ${d.rep}. "Voglio vedere i movimenti fatti a memoria."`, def: 0,
    o: [['Lavoro sui movimenti di reparto', () => sfx({ intesa: 5, mfid: 2, boost: 0.3, attr: { tat: 0.3 }, _r: 'Il reparto si muove meglio insieme.' }), ''],
        ['Lavoro sulle situazioni da palla inattiva', () => sfx({ boost: 0.5, mfid: 2, attr: { let: 0.2 }, _r: 'Schemi su corner e punizioni pronti per domenica.' }), ''],
        ['Lavoro leggero, la squadra è stanca', () => sfx({ forma: 4, mfid: -1, _r: 'Recupero fatto, il mister avrebbe voluto di più.' }), '']] },
  { k: 'st_avversario', from: () => 'Mister ' + C_().job.npc, when: () => false, t: 'Studia il prossimo avversario',
    b: () => 'Il mister ti chiede una relazione sul prossimo avversario: moduli, palle inattive, giocatori chiave.', def: 1,
    o: [['La studio a fondo (anche di sera)', () => sfx({ boost: 0.4 + C_().attrs.let / 40, mfid: 3, attr: { let: 0.3 }, _r: 'Relazione dettagliatissima: il mister la usa per il piano partita.' }), ''],
        ['Relazione veloce sui punti chiave', () => sfx({ boost: 0.2, mfid: 1, _r: 'Il necessario c\'è.' }), '']] },
  { k: 'st_lamentela', from: () => 'Spogliatoio', when: () => false, t: (c, d) => d.name + ' si sfoga con te',
    prep: () => { const x = staffMate(); return x ? { name: x.nome + ' ' + x.cognome } : null; },
    b: (c, d) => `${d.name} gioca poco e si sfoga con te: "Il mister non mi vede. Tu cosa dici?"`, def: 2,
    o: [['Difendo il mister', () => sfx({ mfid: 3, tmor: -1, _r: 'Il ragazzo non è convinto, il mister lo viene a sapere e apprezza.' }), ''],
        ['Riferisco tutto al mister', () => sfx({ mfid: 4, tmor: -3, _r: 'Il mister ti ringrazia, ma nello spogliatoio ti guardano storto.' }), ''],
        ['Lo ascolto e lo motivo', () => sfx({ tmor: 3, attr: { mot: 0.2 }, _r: 'Il ragazzo si allena con un\'altra faccia.' }), '']] },
  { k: 'st_disaccordo', from: () => 'Il tuo istinto', when: () => false, t: 'Non sei d\'accordo con il mister',
    b: () => `Il mister ${C_().job.npc} vuole cambiare modulo proprio adesso. Secondo te è un errore.`, def: 1,
    o: [['Glielo dico in privato', () => R() < 0.5 + (C_().mfid - 50) / 100 ? sfx({ mfid: 3, boost: 0.3, _r: 'Ci ripensa: "Hai ragione, teniamo il nostro sistema."' }) : sfx({ mfid: -4, _r: '"Le scelte le faccio io." Il clima si raffredda.' }), ''],
        ['Faccio il mio lavoro e taccio', () => sfx({ mfid: 1, _r: 'Il mister va avanti per la sua strada.' }), ''],
        ['Ne parlo con qualche giocatore', () => sfx({ mfid: -10, tmor: -2, sfid: -2, _r: 'Il mister lo scopre: tra voi è calato il gelo.' }), '']] },
  { k: 'st_societa', from: () => 'Direttore sportivo — ' + club(C_().job.clubId).name, when: () => false, t: 'Il direttore vuole un tuo parere',
    b: () => 'Le cose non vanno bene. Il direttore ti prende da parte: "Tu che lo vedi ogni giorno, il mister ha ancora la squadra in mano?"', def: 2,
    o: [['Sì, ha la squadra in mano: va sostenuto', () => sfx({ mfid: 5, sfid: -1, _r: 'Il mister lo viene a sapere e te ne è grato.' }), ''],
        ['Serve una scossa', () => { const r = sfx({ sfid: 5, mfid: R() < 0.35 ? -20 : 0, _r: 'Il direttore prende nota.' }); return r; }, ''],
        ['Non spetta a me giudicare', () => sfx({ sfid: 1, _r: 'Risposta diplomatica.' }), '']] },
  { k: 'st_giornalista', from: () => 'Stampa locale', when: () => false, t: 'Un giornalista ti cerca',
    b: () => 'Un giornalista ti chiede un\'intervista: "Si parla di te come futuro allenatore della squadra. Cosa rispondi?"', def: 1,
    o: [['"Sono qui per aiutare il mister"', () => sfx({ mfid: 3, rep: 0.5, _r: 'Intervista pulita, il mister apprezza.' }), ''],
        ['Non rilascio interviste', () => sfx({ _r: 'Nessun titolo, nessun problema.' }), ''],
        ['"Un giorno mi piacerebbe, certo"', () => sfx({ rep: 2, sfid: 1, mfid: -8, _r: 'Il titolo del giorno dopo non piace al mister.' }), '']] },
  { k: 'st_tifosi', from: () => 'Curva', when: () => false, t: 'I tifosi contestano',
    b: () => 'Dopo l\'ennesima sconfitta i tifosi aspettano lo staff all\'uscita.', def: 1,
    o: [['Vado a parlarci io', () => R() < 0.6 ? sfx({ sfid: 3, rep: 1, _r: 'Hai messo la faccia: la tensione cala.' }) : sfx({ mfid: 1, _r: 'Insulti e fischi, ma il mister ha visto che ci hai provato.' }), ''],
        ['Lascio parlare la società', () => sfx({ _r: 'Ci pensa il presidente.' }), '']] },
  { k: 'st_acting', from: () => 'Mister ' + C_().job.npc, when: () => false, t: 'Domenica in panchina ci vai tu',
    b: (c, d) => d.why + ' Domenica la squadra la guidi tu. Come la imposti?', def: 0,
    o: [['Come farebbe il mister', () => { C_().job.acting = { mode: 'std' }; return sfx({ mfid: 3, _r: 'Stesso piano gara del mister.' }); }, ''],
        ['Più offensiva', () => { C_().job.acting = { mode: 'att' }; return sfx({ _r: 'Ci prendiamo qualche rischio per vincerla.' }); }, ''],
        ['Più prudente', () => { C_().job.acting = { mode: 'dif' }; return sfx({ _r: 'Prima non prenderle.' }); }, '']] },
  { k: 'st_esonero', from: (c, d) => 'Società — ' + club(C_().job.clubId).name, when: () => false, t: (c, d) => 'Esonerato il mister ' + d.old,
    b: (c, d) => `Con la squadra al ${d.pos}° posto la società ha esonerato ${d.old}. Arriva ${d.nuovo}, che si porta il suo staff: vuole sapere se resti.`, def: 0,
    o: [['Resto e mi metto a disposizione', () => R() < 0.45 + (C_().sfid - 50) / 80 ? sfx({ _r: 'Il nuovo mister ti conferma nello staff. Si riparte da capo.' }) : (staffDismiss('Il nuovo mister ha preferito i suoi collaboratori.'), { _r: 'Il nuovo mister ha preferito i suoi collaboratori: sei fuori.' }), ''],
        ['Me ne vado con il vecchio mister', () => { const d = staffDismiss('Hai lasciato la società insieme al tuo mister.'); return { _r: 'Lealtà: lasci la squadra con lui.' }; }, '']] }
);
function staffGrow(id, d) { const x = C_().team.roster.find(z => z.id === id); if (x) x.ovr = Math.round((x.ovr + d) * 10) / 10; }
// V.0.39.0: il protocollo commozione nella squadra che alleni
function coachConcussion() {
  const t = S.coach.team, j = S.coach.job; if (!t || !j || !(S.weekMatches || []).some(x => x.week === S.week && x.season === S.season)) return;
  if (R() > 0.012) return; const xi = (t.xi || []).map(id => t.roster.find(z => z.id === id)).filter(x => x && !x.inj && x.ruolo !== 'P'); if (!xi.length) return;
  const x = pick(xi); x.inj = rint(1, 2);
  addMsg('Medico sociale', 'Protocollo commozione: ' + x.cognome, `${x.nome} ${x.cognome} ha preso un colpo alla testa in partita: è uscito subito per il protocollo (il cambio per commozione non conta tra i cambi). Rientro per gradi: riposo, lavoro leggero, corsa senza contatto, allenamento completo, poi il via libera. Fermo ${x.inj} ${x.inj > 1 ? 'settimane' : 'settimana'}.`);
}
function staffInjure() { const x = staffMate(); if (x) x.inj = rint(1, 3); }
function staffSpawn(k, data) { const ev = EVENTS.find(e => e.k === k); return ev && spawnEvent(ev, data); }
function staffDismiss(why) {
  const co = C_(), j = co.job; if (!j) return;
  const c = club(j.clubId);
  closeJobSeason('Esonerato con lo staff');
  S.player.money += j.salary * 0.25;
  addMsg('Società — ' + c.name, 'Fuori dallo staff', why + ' La società ti liquida una parte del contratto.');
  if (typeof stLeave === 'function') stLeave(); co.job = null; co.team = null; co.board = null; S.youth = null; co.mfid = 55; co.sfid = 50; co.sboost = 0;
}
function staffWeek() {
  const co = C_(), j = co.job; staffInit();
  co.sboost *= 0.6;                                              // la preparazione vale per la partita successiva
  co.mfid = clamp(co.mfid + (55 - co.mfid) * 0.01, 0, 100);
  if (S.msgs.some(m => m.type === 'event' && m.state === 'open')) return;
  const w = S.week, inS = w >= 2 && w <= 38, comp = jobComp(), pos = teamPosition(), n = comp ? comp.teams.length : 16;
  // esonero del mister
  if (inS && w > 7 && pos && pos > n * 0.7 && R() < (pos > n * 0.85 ? 0.05 : 0.025)) return staffSacking(pos);
  if (!inS) return;
  // il mister delega di più a chi stima (il collaboratore un po' meno del vice)
  const pDel = (j.role === 'vice' ? 0.3 : 0.22) + (co.mfid - 50) / 250;
  if (R() < pDel) return staffSpawn(pick(['st_seduta', 'st_singolo', 'st_singolo', 'st_reparto', 'st_avversario']));
  if (R() < 0.1) {
    const bad = pos && pos > n * 0.6;
    const l = ['st_lamentela', 'st_disaccordo', 'st_giornalista'].concat(bad ? ['st_societa', 'st_tifosi'] : []);
    return staffSpawn(pick(l));
  }
}
function staffSacking(pos) {
  const co = C_(), j = co.job, c = club(j.clubId), old = j.npc;
  // il vice con la licenza giusta e la fiducia della società può diventare il traghettatore
  if (j.role === 'vice' && qualified(j.clubId, j.team, 'capo') && R() < 0.35 + (co.sfid - 50) / 60) {
    j.npc = old;
    jobOffer(j.clubId, j.team, 'capo', `Il mister ${old} è stato esonerato (squadra al ${pos}° posto). La società vuole affidare a te la squadra fino a fine stagione, da traghettatore.`);
    const m = S.msgs[0]; if (m && m.offer) m.offer.interim = true;
    j.pendingNpc = orPers();
    return;
  }
  const nuovo = orPers();
  j.npc = nuovo; co.mfid = 45;
  staffSpawn('st_esonero', { old, nuovo, pos });
}
// dopo la partita: espulsioni del mister, panchina da traghettatore
function staffAfterMatch(pm, rec) {
  const co = C_(), j = co.job; staffInit();
  if (j.acting) {
    const r = pm.result, win = r.gf > r.ga, loss = r.gf < r.ga;
    sfx({ sfid: win ? 5 : loss ? -2 : 1, rep: win ? 1.5 : 0.3, mfid: win ? 2 : 0 });
    addMsg('Società — ' + club(j.clubId).name, 'La tua partita in panchina', `${rec.home ? 'vs' : '@'} ${rec.opp}: ${r.gf}-${r.ga}. ` + (win ? 'Vittoria con te in panchina: in società se ne parla bene.' : loss ? 'Sconfitta, ma hai tenuto la squadra in mano.' : 'Pareggio: prova ordinata.'));
    j.acting = null;
  }
  if (j.pendingNpc && j.role !== 'capo') { j.npc = j.pendingNpc; delete j.pendingNpc; co.mfid = 45; addMsg('Società — ' + club(j.clubId).name, 'Nuovo allenatore', `Arriva il nuovo mister ${j.npc}. Tu resti nel suo staff.`); }
  // il mister espulso: finisci tu la partita e la prossima tocca a te
  if (R() < 0.035) {
    addMsg('Mister ' + j.npc, 'Il mister è stato espulso', `Contro ${rec.opp} il mister è stato espulso nel secondo tempo: hai guidato tu la squadra fino alla fine. Il giudice sportivo lo ha squalificato per una giornata.`);
    sfx({ rep: 0.5 });
    staffSpawn('st_acting', { why: 'Il mister è squalificato.' });
  } else if (R() < 0.012) staffSpawn('st_acting', { why: 'Il mister ha l\'influenza.' });
}
// a fine stagione un mister che ti stima ti porta con sé
function staffSeasonEnd() {
  const co = C_(), j = co.job; if (!j || j.role === 'capo') return;
  staffInit();
  if (co.mfid >= 72 && R() < 0.4) {
    const cur = club(j.clubId), l = itc().filter(z => z.tier < cur.tier && z.tier >= Math.max(0, cur.tier - 2) && z.id !== cur.id);
    const z = l.length ? pick(l) : null;
    if (z) jobOffer(z.id, 'S', j.role === 'collab' && R() < 0.5 ? 'vice' : j.role, `Il mister ${j.npc} ha firmato con il ${z.name} e vuole portarti con sé nel suo staff.`);
  } else if (co.sfid >= 70 && j.role === 'vice' && qualified(j.clubId, j.team, 'capo') && R() < 0.35)
    jobOffer(j.clubId, j.team, 'capo', `${club(j.clubId).name} cambia allenatore e pensa a te per la prossima stagione: conosci la squadra meglio di chiunque.`);
}

/* ---------- dalla scrivania di nuovo in panchina ---------- */
function backToCoach() {
  if (S.exec && S.exec.job) { closeExecSeason('Tornato ad allenare'); addMsg('GPverse', 'Torni in panchina', `Lasci ${club(S.exec.job.clubId).name}: riparte la carriera da allenatore.`); S.exec.job = null; S.exec.cl = null; S.exec.board = null; }
  if (S.coach && S.coach.hist) {
    const co = S.coach; S.mode = 'coach'; co.job = null; co.team = null; co.board = null; co.apps = []; co.vac = [];
    S.youth = null; S.myRes = []; coachResetSS();
    S.msgs.forEach(m => { if (m.state === 'open' && m.type !== 'joboffer') m.state = 'expired'; });
    refreshVacancies(12);
  } else {
    initCoach(S.exec && PASSATO[S.exec.from] ? S.exec.from : undefined);
    refreshVacancies(12);
  }
}
// da dirigente, ogni tanto qualcuno ti rivuole in panchina
function coachReturnOffer() {
  const co = S.coach; if (!co || !co.lic || !hasLic('C') || R() > 0.012) return;
  const l = orVac().filter(c => qualified(c.id, 'S', 'capo') && Math.abs([85, 68, 52, 40, 30, 21, 14, 9, 5][c.tier] - (co.rep + (S.exec ? S.exec.rep : 0) / 2)) < 14);
  if (l.length) jobOffer(pick(l).id, 'S', 'capo', 'Ci serve un allenatore e abbiamo pensato a te: lasceresti la scrivania per tornare in panchina?');
}
