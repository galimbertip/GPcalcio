/* Novanta — il settore giovanile vero, uguale per tutte le modalità (V.0.25.0)
   I ragazzi delle giovanili sono nell'anagrafe come tutti gli altri giocatori (x.cl = -3, x.yc = società, x.yk = squadra):
   da calciatore sono i tuoi compagni, da allenatore la tua rosa (giovanili) o il vivaio da cui pescare (prima squadra),
   da DS e presidente il vivaio da promuovere. Stessi ragazzi, stesse squadre, stessi campionati, stesse regole.
   Squadre per società (stagione 2026/27, per anno di nascita):
   · Serie A e B: Primavera (U20), Under 18, Under 17, Under 16, Under 15, Under 14;
   · Serie C: Primavera, Under 17, Under 16, Under 15;
   · Serie D e dilettanti: Juniores (U19), Allievi (U17), Giovanissimi (U15).
   Campionati nazionali per le società professionistiche (Primavera 1-2-3-4 con promozioni e retrocessioni e lo scudetto,
   Under 18, Under 17-16-15-14 di Serie A e B, Under 17-16-15 di Serie C con le fasi finali); per i dilettanti la Juniores
   Nazionale (Serie D) e i campionati regionali e provinciali, giocati con i ragazzi veri della tua società.
   I ragazzi veri ci sono per tutte le società professionistiche; tra i dilettanti nella tua società (in qualsiasi modalità). */

const YT_DEF = {
  pro: [['pri', 'Primavera', 18, 19], ['u18', 'Under 18', 17, 17], ['u17', 'Under 17', 16, 16], ['u16', 'Under 16', 15, 15], ['u15', 'Under 15', 14, 14], ['u14', 'Under 14', 13, 13]],
  c: [['pri', 'Primavera', 17, 19], ['u17', 'Under 17', 16, 16], ['u16', 'Under 16', 15, 15], ['u15', 'Under 15', 14, 14]],
  dil: [['jun', 'Juniores', 17, 18], ['all', 'Allievi', 15, 16], ['gio', 'Giovanissimi', 13, 14]]
};
// V.0.30.0: i settori giovanili esteri (club di prima divisione dei campionati giocati), con le categorie del paese
const YT_FX = {
  ESP: [['x19', 'Juvenil', 17, 18], ['x17', 'Cadete', 15, 16], ['x15', 'Infantil', 13, 14]],
  GER: [['x19', 'A-Jugend', 17, 18], ['x17', 'B-Jugend', 15, 16], ['x15', 'C-Jugend', 13, 14]],
  FRA: [['x19', 'U19 Nationaux', 17, 18], ['x17', 'U17 Nationaux', 15, 16], ['x15', 'U15', 13, 14]],
  POR: [['x19', 'Juniores', 17, 18], ['x17', 'Juvenis', 15, 16], ['x15', 'Iniciados', 13, 14]],
  NED: [['x19', 'Onder 19', 17, 18], ['x17', 'Onder 17', 15, 16], ['x15', 'Onder 15', 13, 14]],
  ENG: [['x19', 'Under 18 Premier League', 17, 18], ['x17', 'Under 16', 15, 16], ['x15', 'Under 14', 13, 14]]
};
const YT_N = { pri: 24, jun: 22, x19: 24 };
const YT_TOP = { pri: 1, jun: 1 };
function ytOn() { return typeof DB !== 'undefined' && !!DB && typeof dbOn === 'function' && dbOn(); }
function ytType(c) { if (!c || c.parent != null) return null;
  if (c.nat) return YT_FX[c.nat] && typeof FXL !== 'undefined' && FXL[c.lg] && FXL[c.lg].lv === 0 && (typeof lgLive !== 'function' || lgLive(c)) ? 'fx' : null; return c.tier <= 1 ? 'pro' : c.tier === 2 ? 'c' : 'dil'; }
function ytCats(c) { const t = ytType(c); return t === 'fx' ? YT_FX[c.nat] : t ? YT_DEF[t] : []; }
function ytCat(c, k) { return ytCats(c).find(z => z[0] === k); }
function ytLive(c) { return !!ytType(c) && (c.tier <= 2 || !!c.ytOn); }
const ytBy = x => Math.floor(x.nato);                     // anno di nascita
const ytD = (x, s) => (s == null ? S.season : s) - ytBy(x);   // età «di categoria» nella stagione
function ytKeyFor(c, d) { const z = ytCats(c).find(z => d >= z[2] && d <= z[3]); return z ? z[0] : null; }
function ytName(c, k) { const z = ytCat(c, k); return z ? z[1] : k; }

/* ---------- indice: i ragazzi per società e squadra ---------- */
let YT_IX = null, YT_IXK = '', YT_REV = 0;
function ytDirty() { YT_REV++; }
function ytIdx() {
  const k = (DB.gid || '') + ':' + DB.next + ':' + YT_REV;
  if (YT_IX && YT_IXK === k) return YT_IX;
  const m = new Map();
  for (const id in DB.pl) { const x = DB.pl[id]; if (x.cl !== -3) continue; const key = x.yc + ':' + x.yk; if (!m.has(key)) m.set(key, []); m.get(key).push(x); }
  m.forEach(l => l.sort((a, b) => b.ovr - a.ovr));
  YT_IX = m; YT_IXK = k; return m;
}
function ytIxOk() { return !!YT_IX && YT_IXK === (DB.gid || '') + ':' + DB.next + ':' + YT_REV; }   // da chiedere prima di creare il giocatore
function ytIxAdd(x) { const key = x.yc + ':' + x.yk; let l = YT_IX.get(key); if (!l) YT_IX.set(key, l = []); let i = l.findIndex(z => z.ovr < x.ovr); if (i < 0) i = l.length; l.splice(i, 0, x); YT_IXK = (DB.gid || '') + ':' + DB.next + ':' + YT_REV; }
function ytTeam(cid, k) { return ytOn() ? (ytIdx().get(cid + ':' + k) || []) : []; }
function ytAll(cid) { return ytCats(club(cid)).flatMap(z => ytTeam(cid, z[0])); }
function ytStr(cid, k) {
  const c = club(cid), z = ytCat(c, k), l = ytTeam(cid, k);
  if (l.length >= 11) { const xi = typeof dbBestXI === 'function' ? dbBestXI(l) : l.slice(0, 11); return xi.reduce((a, x) => a + x.ovr, 0) / xi.length + 1; }
  return c.youth * interp(AGE_CURVE, (z ? (z[2] + z[3]) / 2 : 17) + 0.4);
}

/* ---------- i ragazzi ---------- */
function ytNewKid(c, k, d) {
  const r = pick(['P', 'D', 'D', 'D', 'C', 'C', 'C', 'A', 'A', 'D', 'C']), age = d + 0.45, cur = interp(AGE_CURVE, age);
  const o = Math.max(2, c.youth * cur * rnd(0.86, 1.1) + gauss() * 1.6);
  const ok0 = ytIxOk();   // V.0.40.0: l'indice si aggiorna, non si ricostruisce a ogni ragazzo
  const x = dbNewPlayer({ ruolo: r, ovr: o, age, cl: -3, ct: 0 });
  x.nato = Math.round((S.season - d + 0.03 + R() * 0.94) * 100) / 100;
  x.pa = Math.round(clamp(x.ovr / interp(AGE_CURVE, Math.max(13, ageAtNato(x.nato))) * rnd(0.86, 1.22), x.ovr, 99) * 10) / 10;
  x.yc = c.id; x.yk = k; delete x.js;
  if (ok0) ytIxAdd(x);
  return x;
}
function ytGen(c, roles) {
  if (!ytOn() || !ytLive(c)) return 0;
  let n = 0;
  ytCats(c).forEach(([k, , lo, hi]) => {
    const l = ytTeam(c.id, k), want = YT_N[k] || 22, cnt = { P: 0, D: 0, C: 0, A: 0 }; l.forEach(x => cnt[x.ruolo]++);
    const need = { P: 3, D: 7, C: 7, A: 4 };
    for (let i = l.length; i < want; i++) {
      const x = ytNewKid(c, k, rint(lo, hi)); n++;
      const miss = Object.keys(need).find(r => cnt[r] < need[r]); if (miss && x.ruolo !== miss) { x.ruolo = miss; x.ovr = plOvr(x); }
      cnt[x.ruolo]++;
      if (c.nat && typeof fxName === 'function' && FXN[c.nat]) { if (R() < 0.9) fxName(x, FXN[c.nat]); }   // ragazzi del paese (qualche straniero)
      else if (typeof dbForeignize === 'function' && R() < 0.12) dbForeignize(x, c);
    }
    if (l.length < want) ytTeam(c.id, k).sort((a, b) => b.ovr - a.ovr);
  });
  return n;
}
function ytWake(cid) { const c = club(cid); if (!c || !ytType(c) || ytLive(c) && ytAll(cid).length) return; c.ytOn = 1; ytGen(c); }
function ytEnsure() { if (!ytOn()) return; let n = 0; S.clubs.forEach(c => { if (ytLive(c) && !ytTeam(c.id, ytCats(c)[0][0]).length) n += ytGen(c); }); if (n) { DB._idx = null; if (typeof dbTouch === 'function') dbTouch(); } }

/* ---------- campionati ---------- */
const YT_CNAME = { pri: 'Primavera', u18: 'Under 18', u17: 'Under 17', u16: 'Under 16', u15: 'Under 15', u14: 'Under 14', jun: 'Juniores', all: 'Allievi', gio: 'Giovanissimi' };
function ytGroups(ids, g) {                                // gironi per area geografica (da nord a sud)
  const l = ids.slice().sort((a, b) => club(b).geo - club(a).geo), out = Array.from({ length: g }, () => []);
  l.forEach((id, i) => out[Math.min(g - 1, Math.floor(i * g / l.length))].push(id)); return out;
}
function ytComp(id, name, k, teams, ex) {
  const str = {}; teams.forEach(t => str[t] = Math.round(ytStr(t, k) * 10) / 10);
  const c = makeComp(id, name, teams, 3, teams.length >= 16 ? 36 : 34, 'youth', Object.assign({ str, yk: k, yt: 1, season: S.season }, ex || {}));
  // V.0.31.3: mai due giornate nella stessa settimana: con 18-20 squadre si allunga la stagione (settembre-maggio), oltre le 20 si gioca un girone solo d'andata
  if (c.rounds.length > c.weeks.length || new Set(c.weeks).size < c.weeks.length) {
    if (teams.length > 20) c.rounds = c.rounds.slice(0, teams.length - (teams.length % 2 ? 0 : 1));
    c.weeks = spread(2, Math.min(END_WEEK - 1, Math.max(2 + c.rounds.length - 1, 36)), c.rounds.length);
    if (new Set(c.weeks).size < c.weeks.length) c.weeks = c.rounds.map((r, i) => 2 + i);
  }
  c.pi = 0; return c;
}
function ytPrimLevels() {                                  // Primavera 1-2-3-4: il livello resta alla società (c.ypl)
  const pro = S.clubs.filter(c => !c.nat && c.parent == null && c.tier <= 2);
  if (pro.some(c => !c.ypl)) {
    const r = pro.slice().sort((a, b) => a.tier - b.tier || b.youth - a.youth);
    r.forEach((c, i) => { if (!c.ypl) c.ypl = i < 20 ? 1 : i < 52 ? 2 : i < 76 ? 3 : 4; });
  }
  return pro;
}
function ytBuild() {
  const comps = [], ab = S.clubs.filter(c => !c.nat && c.parent == null && c.tier <= 1).map(c => c.id), cc = S.clubs.filter(c => !c.nat && c.parent == null && c.tier === 2).map(c => c.id);
  const pro = ytPrimLevels();
  [1, 2, 3, 4].forEach(L => {
    const t = pro.filter(c => c.ypl === L).map(c => c.id); if (t.length < 4) return;
    const g = L === 1 ? 1 : Math.max(1, Math.round(t.length / 14));
    ytGroups(t, g).forEach((gr, i) => comps.push(ytComp('yP' + L + (g > 1 ? 'ABCD'[i] : ''), 'Primavera ' + L + (g > 1 ? ' — Girone ' + 'ABCD'[i] : ''), 'pri', gr, { lvl: L })));
  });
  const a = S.clubs.filter(c => !c.nat && c.parent == null && c.tier === 0).map(c => c.id);
  if (a.length >= 4) comps.push(ytComp('yU18', 'Under 18 Serie A', 'u18', a, { fin: 1 }));
  ['u17', 'u16', 'u15', 'u14'].forEach(k => ytGroups(ab, 3).forEach((gr, i) => comps.push(ytComp('y' + k + 'AB' + 'ABC'[i], YT_CNAME[k] + ' Serie A e B — Girone ' + 'ABC'[i], k, gr, { fin: 'AB' }))));
  ['u17', 'u16', 'u15'].forEach(k => ytGroups(cc, 4).forEach((gr, i) => comps.push(ytComp('y' + k + 'C' + 'ABCD'[i], YT_CNAME[k] + ' Serie C — Girone ' + 'ABCD'[i], k, gr, { fin: 'C' }))));
  // dilettanti: i gironi delle società con i ragazzi veri (la tua) con le avversarie della zona
  S.clubs.filter(c => ytType(c) === 'dil' && c.ytOn).forEach(c => YT_DEF.dil.forEach(([k]) => comps.push(ytDilComp(c, k))));
  // V.0.30.0: estero, un campionato nazionale per categoria (le società di prima divisione)
  const fxc = {}; S.clubs.forEach(c => { if (ytType(c) === 'fx') (fxc[c.nat] = fxc[c.nat] || []).push(c.id); });
  Object.entries(fxc).forEach(([n, ids]) => { if (ids.length < 4) return; YT_FX[n].forEach(([k, nm]) => comps.push(ytComp('yX' + n + k, nm + ' · ' + ((FXN[n] && FXN[n].paese) || n), k, ids, { fx: n }))); });
  S.yt = { s: S.season, comps, fin: [] };
}
const YT_LV = ['Provinciale', 'Regionale'];
function ytDilLvl(c, k) { return c.yl && c.yl[k] != null ? c.yl[k] : c.tier <= 4 ? 1 : 0; }
function ytDilComp(c, k) {
  const nat = k === 'jun' && c.tier === 3, lv = ytDilLvl(c, k);
  const pool = S.clubs.filter(x => x.id !== c.id && !x.nat && x.parent == null && (nat ? x.tier === 3 : x.tier >= 3 && ytDilLvl(x, k) === lv && !(k === 'jun' && x.tier === 3)))
    .sort((a, b) => cityDist(a, c) - cityDist(b, c)).slice(0, nat ? 15 : 13).map(x => x.id);
  const name = YT_CNAME[k] + (nat ? ' Nazionale' : ' ' + YT_LV[lv]) + ' — girone di ' + c.city;
  return ytComp('yD' + c.id + k, name, k, [c.id].concat(pool), { dil: c.id, lvl: nat ? 2 : lv });
}
function ytCompOf(cid, k) { return S.yt && S.yt.comps.find(cp => cp.yk === k && cp.str[cid] != null); }

/* ---------- la settimana (tutte le modalità) ---------- */
function ytWeek() {
  if (!ytOn()) return;
  ytEnsure();
  if (!S.yt || S.yt.s !== S.season) { if (S.week <= 4 || !S.yt) ytBuild(); else return; }
  ytRelink();
  const linked = S.youth && S.youth.yt ? S.youth : null;
  S.yt.comps.forEach(cp => {
    if (cp === linked) { cp.pi = cp.weeks.filter(w => w < S.week).length; return; }   // la tua partita la gioca la tua carriera
    while (cp.pi < cp.weeks.length && cp.weeks[cp.pi] < S.week) { const w = cp.weeks[cp.pi]; simRound(cp, w, null); ytStats(cp); cp.pi++; }
  });
  if (S.week % 4 === 0) S.yt.comps.forEach(cp => Object.keys(cp.str).forEach(t => { if (ytTeam(+t, cp.yk).length) cp.str[t] = Math.round(ytStr(+t, cp.yk) * 10) / 10; }));
  if (S.mode === 'coach') ytCoachSync();
  if (S.week === END_WEEK + 1 && !S.yt.finDone) ytFinals();
}
// presenze e gol dei ragazzi veri (chi gioca: i migliori, con un po' di turnover)
function ytStats(cp) {
  (cp.last && cp.last.res || []).filter(x => x[2] != null).forEach(([h, a, gh, ga]) => [[h, gh], [a, ga]].forEach(([t, g]) => {
    const l = ytTeam(t, cp.yk); if (l.length < 11) return;
    const xi = l.filter(x => R() < 0.9).slice(0, 11), sub = l.filter(x => !xi.includes(x)).slice(0, 3);
    xi.concat(sub).forEach(x => { if (!x.ys || x.ys[0] !== S.season) x.ys = [S.season, 0, 0]; x.ys[1]++; });
    for (let i = 0; i < g; i++) { const w = xi.map(x => ({ A: 5, C: 2.2, D: 0.7, P: 0.02 }[x.ruolo])), tot = w.reduce((p, q) => p + q, 0); let r = R() * tot, j = 0; for (; j < xi.length - 1; j++) { r -= w[j]; if (r <= 0) break; } xi[j].ys[2]++; }
  }));
}
function ytKo(a, b) { const [x, y] = simMatch(ytStr(a, ytKo.k) + 0.5, ytStr(b, ytKo.k)); return { w: x > y ? a : x < y ? b : (R() < 0.5 ? a : b), s: `${club(a).name} – ${club(b).name} ${x}-${y}${x === y ? ' (rigori)' : ''}` }; }
// fasi finali: scudetto Primavera (playoff 1ª-6ª) e final four delle altre categorie nazionali
function ytFinals() {
  S.yt.finDone = 1; const out = [], my = typeof myClubNow === 'function' ? myClubNow() : null;
  const p1 = S.yt.comps.find(c => c.id === 'yP1');
  const ko = (k, list, name) => { ytKo.k = k; let al = list.slice(); const lines = [];
    while (al.length > 1) { const nx = []; for (let i = 0; i < al.length / 2; i++) { const m = ytKo(al[i], al[al.length - 1 - i]); nx.push(m.w); lines.push(m.s); } al = nx; }
    S.yt.fin.push([name, al[0]]); (club(al[0]).trophies = club(al[0]).trophies || []).push(seasonLabel(S.season) + ' — ' + name);
    ytTeam(al[0], k).forEach(x => (x.tro = x.tro || []).push(seasonLabel(S.season) + ' · ' + name));
    out.push(`${name}: ${club(al[0]).name}${lines.length ? '\n  ' + lines.join('\n  ') : ''}`); return al[0]; };
  if (p1) { const t = sortedTable(p1).map(r => r.id); ytKo.k = 'pri'; const q1 = ytKo(t[2], t[5]).w, q2 = ytKo(t[3], t[4]).w; ko('pri', [t[0], t[1], q2, q1].filter(x => x != null), 'Scudetto Primavera'); }
  const fin = (k, tag, name) => { const g = S.yt.comps.filter(c => c.yk === k && c.fin === tag); if (!g.length) return;
    const tabs = g.map(sortedTable), w = tabs.map(t => t[0].id), sec = tabs.map(t => t[1]).sort((a, b) => b.pt - a.pt)[0]; const l = w.concat(sec ? [sec.id] : []).slice(0, 4); if (l.length >= 2) ko(k, l, name); };
  const u18 = S.yt.comps.find(c => c.id === 'yU18'); if (u18) { const t = sortedTable(u18).map(r => r.id); ko('u18', t.slice(0, 4), 'Scudetto Under 18'); }
  ['u17', 'u16', 'u15', 'u14'].forEach(k => fin(k, 'AB', 'Scudetto ' + YT_CNAME[k] + ' Serie A e B'));
  ['u17', 'u16', 'u15'].forEach(k => fin(k, 'C', 'Scudetto ' + YT_CNAME[k] + ' Serie C'));
  S.yt.comps.filter(c => c.fx).forEach(cp => { const w = sortedTable(cp)[0]; if (!w) return; const name = cp.name.split(' · ')[0] + ' (' + ((FXN[cp.fx] && FXN[cp.fx].paese) || cp.fx) + ')';   // V.0.30.0: i campioni esteri
    S.yt.fin.push([name, w.id]); (club(w.id).trophies = club(w.id).trophies || []).push(seasonLabel(S.season) + ' — ' + name); ytTeam(w.id, cp.yk).forEach(x => (x.tro = x.tro || []).push(seasonLabel(S.season) + ' · ' + name)); });
  if (out.length) addMsg('Notizie', 'Giovanili: i titoli della stagione', out.join('\n\n'));
  if (my != null && S.yt.fin.some(f => f[1] === my)) addMsg('Settore giovanile — ' + club(my).name, 'Un titolo per il nostro vivaio!', S.yt.fin.filter(f => f[1] === my).map(f => '🏆 ' + f[0]).join('\n'));
}

/* ---------- fine stagione (1° luglio): promozioni, chi sale di categoria, chi esce dal vivaio, i nuovi ---------- */
function* ytSeasonEnd() {   // a bocconi: la chiama dbSeasonEndG
  if (!ytOn() || !S.yt) return;
  const my = typeof myClubNow === 'function' ? myClubNow() : null, lines = [];
  // Primavera: le ultime due della 1 scendono, le prime dei gironi della 2 salgono; tra 2-3 e 3-4 le ultime due di ogni girone e le prime due
  [1, 2, 3].forEach(L => {
    const up = S.yt.comps.filter(c => c.yk === 'pri' && c.lvl === L), dn = S.yt.comps.filter(c => c.yk === 'pri' && c.lvl === L + 1); if (!up.length || !dn.length) return;
    const per = L === 1 ? 2 : 2, down = up.flatMap(c => sortedTable(c).slice(-per).map(r => r.id)), rank = [];
    dn.forEach(c => sortedTable(c).forEach((r, i) => rank.push({ id: r.id, i, pt: r.pt })));
    rank.sort((a, b) => a.i - b.i || b.pt - a.pt); const ups = rank.slice(0, down.length).map(r => r.id);
    down.forEach(id => { club(id).ypl = L + 1; if (id === my) lines.push(`La Primavera retrocede in Primavera ${L + 1}.`); });
    ups.forEach(id => { club(id).ypl = L; if (id === my) lines.push(`La Primavera sale in Primavera ${L}!`); });
  });
  // dilettanti: chi vince il girone sale (provinciale → regionale), le ultime due scendono
  S.yt.comps.filter(c => c.dil != null && c.lvl < 2).forEach(c => { const t = sortedTable(c);
    t.forEach((r, i) => { const x = club(r.id); x.yl = x.yl || {}; const l = ytDilLvl(x, c.yk); if (i === 0 && l === 0) { x.yl[c.yk] = 1; if (x.id === my) lines.push(`${YT_CNAME[c.yk]}: promossi nel campionato regionale!`); } else if (i >= t.length - 2 && l === 1) { x.yl[c.yk] = 0; if (x.id === my) lines.push(`${YT_CNAME[c.yk]}: retrocessi nel campionato provinciale.`); } }); });
  // i ragazzi: chi cambia squadra per età, chi esce dal vivaio (in prima squadra o libero)
  const nextS = S.season + 1, ccid = typeof coachCid === 'function' ? coachCid() : null, myUp = [], myOut = [], myQuit = [], myCut = [], myMove = [], myIn = [], myUpC = [];
  const gradN = {}, grads = Object.values(DB.pl).filter(x => x.cl === -3).sort((a, b) => b.ovr - a.ovr);   // i migliori per primi
  let nn = 0;
  for (const x of grads) {
    if (++nn % 100 === 0) yield;
    const c = club(x.yc), d = ytD(x, nextS), k = c && ytLive(c) ? ytKeyFor(c, d) : null;
    if (k) {
      // V.0.25.2: la squadra resta quella della sua annata; solo qualche caso: chi smette, chi viene lasciato andare, chi passa a un club più grande, chi gioca sotto età
      const team = ytTeam(c.id, x.yk), rank = team.indexOf(x) / Math.max(1, team.length - 1), mineC = c.id === my;
      const quit = 0.015 + (rank > 0.8 ? 0.04 : 0) + (d >= 16 ? 0.015 : 0), cut = ytType(c) !== 'dil' && rank > 0.88 ? 0.35 : 0;
      const r = R();
      if (r < quit + cut) { x.cl = -2; x.ret = nextS; delete x.yc; delete x.yk; if (mineC) (r < quit ? myQuit : myCut).push(x); continue; }
      if (rank < 0.12 && R() < 0.06) {   // un club più grande lo vuole (stessa categoria)
        const big = S.clubs.filter(z => ytLive(z) && z.id !== c.id && z.youth > c.youth + 3 && cityDist(z, c) < 60 && ytKeyFor(z, d)).sort((p2, q2) => q2.youth - p2.youth)[0];
        if (big) { x.yc = big.id; x.yk = ytKeyFor(big, d); if (mineC) myMove.push([x, big]); if (big.id === my) myIn.push([x, c]); continue; }
      }
      x.yk = k;
      const cats = ytCats(c).map(z => z[0]), up = cats[cats.indexOf(k) - 1];
      if (up && rank < 0.05 && x.pa > x.ovr + 10 && R() < 0.35) { x.yk = up; x.yup = 1; if (mineC) myUpC.push([x, up]); } else delete x.yup;   // sotto età nella categoria sopra
      continue;
    }
    // fuori età: i migliori salgono in prima squadra (al massimo quattro per società), gli altri cercano squadra
    const ros = c && c.id >= 0 ? rosterOf(c.id) : [], same = ros.filter(z => z.ruolo === x.ruolo).sort((a, b) => a.ovr - b.ovr), worst = same.length ? same[0].ovr : 0;
    gradN[x.yc] = gradN[x.yc] || 0;
    const good = c && ros.length + gradN[x.yc] < 30 && gradN[x.yc] < 4 && (x.ovr >= worst - 1.5 || (x.pa >= c.str + 2 && x.ovr >= c.str - 9));
    if (good) gradN[x.yc]++;
    delete x.yk; delete x.yc;
    if (good) { x.cl = c.id; x.ct = rint(2, 3); x.js = nextS; x.w = Math.round(salaryFor(c.tier, x.ovr) * 0.5 * (c.nat && typeof fxSal === 'function' ? fxSal(c) : 1) / 100) * 100; dbNews(x, -3, c.id, 'vivaio'); if (c.id === my) myUp.push(x);
      if (c.id === ccid && S.coach && S.coach.team && typeof dbToCoach === 'function') { S.coach.team.roster.push(Object.assign(dbToCoach(x), { nuovo: nextS, viv: 1 }));
        const m = typeof cmState === 'function' ? cmState() : null; if (m) m.log.unshift({ s: S.season, w: S.week, t: 'in', n: x.nome + ' ' + x.cognome, r: x.ruolo, d: 'promosso dal vivaio', c: c.name + ' (giovanili)', f: 0 }); } }
    else { x.cl = -1; x.ct = 0; if (c && c.id === my) myOut.push(x); }
  }
  DB._idx = null; ytDirty();
  for (const c of S.clubs) if (ytLive(c)) { const s = S.season; S.season = nextS; ytGen(c); S.season = s; yield; }   // l'annata nuova (e chi completa le squadre)
  if (my != null && ytLive(club(my))) {
    const nm = l => l.map(x => `${x.nome} ${x.cognome} (${x.ruolo}, ${x.ovr.toFixed(0)})`).join(', ');
    addMsg('Settore giovanile — ' + club(my).name, 'Il vivaio della nuova stagione', (lines.length ? lines.join('\n') + '\n\n' : '') +
      (myUp.length ? `Salgono in prima squadra dalla Primavera/Juniores: ${nm(myUp)}.\n` : '') + (myOut.length ? `Lasciano il vivaio (fuori età, non confermati): ${nm(myOut)}.\n` : '') +
      (myUpC.length ? `Giocheranno sotto età nella categoria superiore: ${myUpC.map(([x, k]) => x.nome + ' ' + x.cognome + ' (' + ytName(club(my), k) + ')').join(', ')}.\n` : '') +
      (myMove.length ? `Passano a un settore giovanile più grande: ${myMove.map(([x, z]) => x.nome + ' ' + x.cognome + ' (' + z.name + ')').join(', ')}.\n` : '') +
      (myIn.length ? `Arrivano da altre società: ${myIn.map(([x, z]) => x.nome + ' ' + x.cognome + ' (da ' + z.name + ')').join(', ')}.\n` : '') +
      (myCut.length ? `Non confermati: ${nm(myCut)}.\n` : '') + (myQuit.length ? `Smettono di giocare: ${nm(myQuit)}.\n` : '') +
      `Gli altri passano insieme alla categoria della loro annata; nelle squadre arrivano i nuovi solo dove servono. Li trovi nella pagina Settore giovanile.`);
  }
  S.yt.s = -1;   // a settembre si rifanno i campionati
}

/* ---------- la tua squadra giovanile (calciatore e allenatore delle giovanili) ---------- */
// la categoria del calciatore / dell'allenatore → la squadra vera della società
function ytMapKey(c, oldKey, d) {
  if (!ytLive(c)) return null;
  if (d != null) return ytKeyFor(c, d);
  const t = ytType(c); if (t === 'fx') return { gi: 'x15', al: 'x17', ju: 'x19' }[oldKey] || null;
  return { gi: t === 'dil' ? 'gio' : 'u15', al: t === 'dil' ? 'all' : 'u17', ju: t === 'dil' ? 'jun' : 'pri' }[oldKey] || null;
}
// S.youth diventa il campionato vero (stesso oggetto: non salvato due volte)
function ytLinkYouth(cid, k) {
  if (!ytOn() || k == null) return null;
  ytEnsure();
  if (!S.yt || S.yt.s !== S.season) ytBuild();
  let cp = ytCompOf(cid, k);
  if (!cp && ytType(club(cid)) === 'dil') { ytWake(cid); cp = ytDilComp(club(cid), k); S.yt.comps.push(cp); }
  if (!cp) return null;
  Object.defineProperty(S, 'youth', { value: cp, writable: true, enumerable: false, configurable: true });
  S.youthRef = cp.id; return cp;
}
function ytUnlink() { if (S.youthRef) { delete S.youthRef; const d = Object.getOwnPropertyDescriptor(S, 'youth'); if (d && !d.enumerable) { delete S.youth; S.youth = null; } } }
function ytRelink() {
  if (!S.youthRef) return;
  const need = S.mode === 'coach' ? !!(S.coach && S.coach.job && S.coach.job.team !== 'S') : (S.mode === 'player' || !S.mode) ? !!(S.player && S.player.status === 'youth') : false;
  if (!need || !S.yt) { ytUnlink(); return; }
  const d = Object.getOwnPropertyDescriptor(S, 'youth'), cp = S.yt.comps.find(c => c.id === S.youthRef);
  if (cp && (!d || d.value !== cp)) Object.defineProperty(S, 'youth', { value: cp, writable: true, enumerable: false, configurable: true });
  if (!cp) delete S.youthRef;
}
// compagni (calciatore) dall'anagrafe
function ytMatesFor(cid, k) { return ytTeam(cid, k).map(x => { x.eta = plEta(x); x.mate = 1; return x; }); }
// allenatore delle giovanili: la rosa sono i ragazzi veri, allineati ogni settimana
function ytCoachSync() {
  const co = S.coach, j = co && co.job, t = co && co.team; if (!j || j.team === 'S' || !t || !t.roster || !t.ytk) return;
  t.roster.forEach(x => { const d = x.db != null && DB.pl[x.db]; if (!d || d.cl !== -3) return;
    if (Math.abs(d.ovr - x.ovr) > 0.3) { const f = x.ovr / Math.max(1, d.ovr); AK.forEach(a => { if (d.at[a] != null) d.at[a] = Math.round(clamp(d.at[a] * f, 1, 20) * 4) / 4; }); d.ovr = plOvr(d); }
    if (x.pres != null) { if (!d.ys || d.ys[0] !== S.season) d.ys = [S.season, 0, 0]; d.ys[1] = x.pres; d.ys[2] = x.gol || 0; } });
}
function ytCoachRoster(cid, k) { return ytTeam(cid, k).map(d => Object.assign(dbToCoach(d), { id: 'y' + d.id })); }

/* ---------- promuovere un ragazzo in prima squadra (DS, presidente, allenatore della prima squadra) ---------- */
function ytPromote(id, temp) {
  const x = DB.pl[id]; if (!x || x.cl !== -3) return 'Ragazzo non trovato';
  const c = club(x.yc);
  if (S.mode === 'coach' && typeof coachCid === 'function' && coachCid() === c.id) {
    const t = S.coach.team; if (t.roster.length >= (temp ? 32 : 30)) return temp ? 'Rosa troppo piena anche per un aggregato' : 'Hai già 30 giocatori: prima libera un posto';
    if (temp) { t.roster.push(Object.assign(dbToCoach(x), { id: 'y' + x.id, agg: S.season * 60 + S.week + 1, yAgg: x.id, viv: 1 }));
      const m = typeof cmState === 'function' ? cmState() : null; if (m) m.log.unshift({ s: S.season, w: S.week, t: 'in', n: x.nome + ' ' + x.cognome, r: x.ruolo, d: 'aggregato dal vivaio', c: c.name + ' (giovanili)', f: 0 }); return `${x.cognome} si allena con la prima squadra ed è convocabile per la prossima partita; poi torna nel vivaio.`; }
  } else if (temp) return '';
  if (rosterOf(c.id).length >= 30 && !(S.mode === 'coach')) return 'La prima squadra ha già 30 giocatori';
  x.cl = c.id; x.ct = 3; x.js = S.season; x.w = Math.round(salaryFor(c.tier, x.ovr) * 0.5 / 100) * 100; delete x.yc; delete x.yk;
  DB._idx = null; ytDirty(); dbNews(x, -3, c.id, 'vivaio'); if (typeof dbTouch === 'function') dbTouch();
  if (S.mode === 'coach' && coachCid() === c.id) { S.coach.team.roster.push(Object.assign(dbToCoach(x), { nuovo: S.season, viv: 1 })); const m = typeof cmState === 'function' ? cmState() : null;
    if (m) { m.log.unshift({ s: S.season, w: S.week, t: 'in', n: x.nome + ' ' + x.cognome, r: x.ruolo, d: 'promosso dal vivaio', c: c.name + ' (giovanili)', f: 0 }); m.wused += Math.round(salaryFor(c.tier, x.ovr) * 0.3 / 100) * 100; } }
  if (typeof updateClubStrength === 'function' && S.mode === 'exec') updateClubStrength();
  return `${x.nome} ${x.cognome} entra in prima squadra con il primo contratto (3 stagioni).`;
}
function ytRelease(id) { const x = DB.pl[id]; if (!x || x.cl !== -3) return ''; const n = x.nome + ' ' + x.cognome; delete x.yc; delete x.yk; x.cl = -1; ytDirty(); return `${n} lascia il vivaio.`; }

// salvataggi di prima: un calciatore delle giovanili di una seconda squadra passa alle giovanili della prima squadra
function ytFixB() {
  const p = S.player; if (!p || (S.mode && S.mode !== 'player') || p.status !== 'youth' || p.clubId == null) return;
  const b = club(p.clubId); if (!b || b.parent == null) return;
  const a = club(b.parent); p.clubId = a.id; if (S.rosters) delete S.rosters.Y;
  if (typeof buildYouthComp === 'function') buildYouthComp();
  addMsg('Settore giovanile — ' + a.name, 'Le giovanili sono della prima squadra', `Le seconde squadre come ${b.name} non hanno un settore giovanile: i ragazzi fanno parte del vivaio di ${a.name}. Da oggi la tua squadra giovanile è quella di ${a.name}.`);
}
/* ---------- pagina «Settore giovanile» (tutte le modalità) ---------- */
const YTV = { c: null, k: null };
function ytView() {
  if (!ytOn()) return '<div class="card"><p class="mute">Il settore giovanile si apre con l\'anagrafe.</p></div>';
  ytEnsure(); if (!S.yt || S.yt.s !== S.season) ytBuild();
  const my = typeof myClubNow === 'function' ? myClubNow() : null, cid = YTV.c != null && club(YTV.c) ? YTV.c : my;
  const pros = S.clubs.filter(c => ytLive(c) && (c.tier <= 2 || c.id === my)).sort((a, b) => a.tier - b.tier || a.name.localeCompare(b.name));
  const sel = `<select id="ytClub" style="width:auto">${(cid != null && !pros.some(c => c.id === cid) ? [club(cid)] : []).concat(pros).map(c => `<option value="${c.id}" ${c.id === cid ? 'selected' : ''}>${esc(c.name)}${c.id === my ? ' (la tua)' : ''}</option>`).join('')}</select>`;
  if (cid == null || !ytType(club(cid))) return `<div class="card"><h2>Settore giovanile</h2><div class="row" style="gap:8px">${sel}</div><p class="mute">Scegli una società.</p></div>`;
  const c = club(cid); if (!ytLive(c)) return `<div class="card"><h2>Settore giovanile</h2>${sel}<p class="mute">${esc(c.name)}: settore giovanile solo con la forza (${starStr(stars(c.youth))}). I ragazzi veri ci sono per le società professionistiche e per la tua.</p></div>`;
  const cats = ytCats(c), k = cats.some(z => z[0] === YTV.k) ? YTV.k : cats[0][0], cp = ytCompOf(cid, k) || (S.youth && S.youth.yk === k && S.youth.str[cid] != null ? S.youth : null);
  const mine = cid === my, canPro = mine && (S.mode === 'exec' || (S.mode === 'coach' && typeof coachCid === 'function' && coachCid() === cid));
  const l = ytTeam(cid, k).slice().sort((a, b) => 'PDCA'.indexOf(a.ruolo) - 'PDCA'.indexOf(b.ruolo) || b.ovr - a.ovr);
  const val = S.mode === 'exec' && typeof E_ === 'function' && E_() && E_().attrs ? E_().attrs.val : S.mode === 'coach' ? 12 : 10, err = clamp((21 - val) / 2.5, 1, 8);
  const est = x => mine || S.mode !== 'player' ? (Math.round(x.ovr + (mine ? 0 : (x.id % 7 - 3) * err / 4))) : '—';
  const potS = x => { const g = x.pa - x.ovr; return g > 18 ? '<span class="ok-t" title="Margini enormi">↗↗</span>' : g > 9 ? '<span class="ok-t" title="Buoni margini">↗</span>' : ''; };
  const ys = x => x.ys && x.ys[0] === S.season ? x.ys : [0, 0, 0];
  const tab = cp ? `<h3 style="margin-top:12px">${esc(cp.name)}</h3><div style="overflow-x:auto"><table class="nosort"><tr><th class="n">#</th><th>Squadra</th><th class="n">G</th><th class="n">V</th><th class="n">N</th><th class="n">P</th><th class="n">DR</th><th class="n">Pt</th></tr>
    ${sortedTable(cp).map((r, i) => `<tr class="${r.id === cid ? 'me' : ''}"><td class="n">${i + 1}</td><td>${crest(club(r.id))} <a class="lnk" data-ytc="${r.id}">${esc(club(r.id).name)}</a></td><td class="n">${r.g}</td><td class="n">${r.v}</td><td class="n">${r.n}</td><td class="n">${r.p}</td><td class="n">${r.gf - r.gs}</td><td class="n"><b>${r.pt}</b></td></tr>`).join('')}</table></div>` : '<p class="mute">Campionato della squadra: a settembre.</p>';
  const fin = (S.yt.fin || []).filter(f => f[1] === cid);
  return `<div class="grid" style="grid-template-columns:minmax(0,1fr)"><div class="card">
   <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><h2 style="margin:0">Settore giovanile</h2>${sel}<span class="mute">vivaio ${starStr(stars(c.youth))}${c.ypl ? ' · Primavera ' + c.ypl : ''}</span></div>
   <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">${cats.map(([kk, n, lo, hi]) => `<button data-ytk="${kk}" class="${kk === k ? 'pri' : ''}">${n} <span class="mute" style="font-size:.75rem">${S.season - hi}${hi !== lo ? '-' + String(S.season - lo).slice(2) : ''}</span> (${ytTeam(cid, kk).length})</button>`).join('')}</div>
   ${fin.length ? `<p>🏆 ${fin.map(f => esc(f[0])).join(' · ')}</p>` : ''}
   <div style="overflow-x:auto;margin-top:8px"><table><tr><th>Ragazzo</th><th>Pos.</th><th class="n">Età</th><th class="n">Liv.</th><th></th><th class="n">Pres.</th><th class="n">Gol</th>${canPro ? '<th></th>' : ''}</tr>
   ${l.map(x => `<tr><td>${typeof natTag === 'function' ? natTag(x) + ' ' : ''}<a class="lnk" data-lq="${x.id}">${esc(x.nome + ' ' + x.cognome)}</a></td><td>${typeof posLab === 'function' ? posLab(x) : x.ruolo}</td><td class="n">${plEta(x)}</td><td class="n">${est(x)}</td><td>${mine ? potS(x) : ''}</td><td class="n">${ys(x)[1]}</td><td class="n">${ys(x)[2]}</td>
     ${canPro ? `<td style="white-space:nowrap"><button data-ytp="${x.id}">Promuovi</button>${S.mode === 'coach' && YT_TOP[k] ? ` <button data-yta="${x.id}">Aggrega</button>` : ''} <button data-ytr="${x.id}" title="Lascia andare">✕</button></td>` : ''}</tr>`).join('')}</table></div>
   <p class="mute" style="font-size:.8rem">Gli stessi ragazzi in tutte le modalità: compagni da calciatore, rosa da allenatore delle giovanili, vivaio da promuovere da allenatore, DS e presidente. A fine stagione chi esce dall'età della Primavera/Juniores sale in prima squadra se è all'altezza, altrimenti lascia il club.</p>
   ${tab}</div></div>`;
}
function ytBind() {
  if ($('#ytClub')) $('#ytClub').onchange = e => { YTV.c = +e.target.value; YTV.k = null; render(); };
  document.querySelectorAll('[data-ytk]').forEach(b => b.onclick = () => { YTV.k = b.dataset.ytk; render(); });
  document.querySelectorAll('[data-ytc]').forEach(b => b.onclick = () => { YTV.c = +b.dataset.ytc; render(); });
  document.querySelectorAll('[data-ytp]').forEach(b => b.onclick = () => { const r = ytPromote(+b.dataset.ytp); if (r) toast(r); saveLocal(); render(); });
  document.querySelectorAll('[data-yta]').forEach(b => b.onclick = () => { const r = ytPromote(+b.dataset.yta, true); if (r) toast(r); saveLocal(); render(); });
  document.querySelectorAll('[data-ytr]').forEach(b => b.onclick = () => { if (!confirm('Lasciare andare il ragazzo?')) return; const r = ytRelease(+b.dataset.ytr); if (r) toast(r); saveLocal(); render(); });
}

/* ---------- V.0.25.6: le squadre dell'annata nell'attività di base ----------
   Piccoli Amici, Primi Calci e Pulcini: fino a quattro formazioni (A, B, C, D, o con i colori); Esordienti: due.
   I bambini si allenano tutti insieme; ogni settimana sono convocati in una delle squadre secondo bravura, impegno e resa
   (la A è la più forte). Gli istruttori dell'annata si dividono a turno ogni weekend per seguire tutte le formazioni.
   Vale per il calciatore (i compagni dell'annata) e per l'allenatore (che segue a turno le squadre). */
const SQ_COL = ['Bianchi', 'Rossi', 'Blu', 'Gialli', 'Verdi', 'Neri', 'Arancio', 'Azzurri', 'Viola', 'Granata'];
function sqHash(s) { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) % 1000003; return h; }
function sqCount(c, key) {
  if (!c || !['pa', 'pc', 'pu', 'es'].includes(key)) return 1;
  const big = c.tier <= 2 || c.youth >= 60, mid = c.tier <= 5;
  if (key === 'es') return big || mid ? 2 : 1;
  return big ? 4 : mid ? 3 : 2;
}
function sqNames(c, n) {
  const h = sqHash(c.id + ':' + (c.name || '')), cols = h % 3 === 0;   // un terzo delle società usa i colori
  if (!cols) return 'ABCD'.slice(0, n).split('');
  const l = SQ_COL.slice(), out = []; let k = h;
  for (let i = 0; i < n; i++) { k = (k * 17 + 11) % 997; out.push(l.splice(k % l.length, 1)[0]); }
  return out;
}
function sqLabel(c, key, i) { const n = sqCount(c, key); return n > 1 ? sqNames(c, n)[Math.min(i, n - 1)] : ''; }
// gli istruttori dell'annata (il primo è il mister della categoria)
function sqStaff(c, key, n, head) {
  S.sqStaff = S.sqStaff || {};
  const k = c.id + ':' + key, cur = S.sqStaff[k];
  if (!cur || cur.s !== S.season || cur.l.length !== n) S.sqStaff[k] = { s: S.season, l: [head || (pick(NOMI) + ' ' + pick(COGNOMI))].concat(Array.from({ length: n - 1 }, () => pick(NOMI) + ' ' + pick(COGNOMI))) };
  if (head) S.sqStaff[k].l[0] = head;
  return S.sqStaff[k].l;
}
// divide l'annata in n squadre: per ogni ruolo i migliori nella prima, poi nella seconda… (così ogni squadra ha il portiere)
function sqSplit(l, n) {
  const teams = Array.from({ length: n }, () => []), by = {};
  l.forEach(z => (by[z.r] = by[z.r] || []).push(z));
  Object.values(by).forEach(g => { g.sort((a, b) => b.s - a.s); g.forEach((z, k) => teams[Math.min(n - 1, Math.floor(k * n / g.length))].push(z.id)); });
  return teams;
}
function sqArt(n, p) { const v = /^[AEIOU]/.test(n); return { nei: v ? 'negli' : 'nei', dei: v ? 'degli' : 'dei', i: v ? 'gli' : 'i' }[p]; }   // nei Pulcini, negli Esordienti
function sqCoachFor(staff, i, w) { return staff[(i + w) % staff.length]; }   // a turno, ogni weekend
/* calciatore */
function sqMyKey() { const p = S.player, c = myClub(); if (!c || p.status !== 'youth') return null; const y = youthCat(c); return y && y.base ? y.key : null; }
function sqEnsureRoster() {
  const c = myClub(), key = sqMyKey(); if (!key) return;
  const n = sqCount(c, key), r = S.rosters && S.rosters.Y; if (!r || n <= 1) return;
  const f = FORMATI[key], need = n * (f.n + 2) - 1;
  let guard = 0;
  while (r.list.length < need && guard++ < 8) {
    const extra = genRosterFor(c, 'Y', f, (r.str || 10) - 1 - guard * 0.6).list;
    extra.forEach(x => { x.sqx = 1; x.imp = Math.round(rnd(-1.5, 1.5) * 10) / 10; });
    r.list.push(...extra.slice(0, need - r.list.length));
  }
  r.list.forEach(x => { if (x.imp == null) x.imp = Math.round(rnd(-1.5, 1.5) * 10) / 10; });
}
function sqMyScore() {
  const p = S.player, imp = { min: -1.5, norm: 0, max: 1.5 }[p.train && p.train.imp] || 0;
  const tw = typeof trainingWeek === 'function' ? trainingWeek() : null, work = tw && tw.work != null ? (tw.work - 1) * 3 : 0;
  const v = (S.ss && S.ss.voti || []).slice(-3), res = v.length ? (v.reduce((a, b) => a + b, 0) / v.length - 6.3) * 2 : 0;
  return ovr() + imp + work + res + (p.fid - 50) / 20;
}
// le convocazioni della settimana: chi va nella A, nella B…
function sqWeek() {
  const c = myClub(), key = sqMyKey(); if (!key) { S.sq = null; return null; }
  const n = sqCount(c, key); if (n <= 1) { S.sq = null; return null; }
  sqEnsureRoster();
  const r = S.rosters.Y, now = S.season * 60 + S.week;
  if (S.sq && S.sq.at === now && S.sq.k === key) return S.sq;
  const all = r.list.filter(x => !x.gone).map(x => ({ id: x.id, r: x.ruolo, s: x.ovr + (x.imp || 0) + gauss() * 0.8 }));
  all.push({ id: 'me', r: typeof effRole === 'function' ? effRole(FORMATI[key]) : S.player.ruolo, s: sqMyScore() + gauss() * 0.5 });
  const teams = sqSplit(all, n);
  const my = teams.findIndex(t => t.includes('me')), names = sqNames(c, n), mis = typeof myMister === 'function' && myMister();
  const staff = sqStaff(c, key, n, mis ? mis.name : null);
  const prev = S.sq && S.sq.k === key && S.sq.s === S.season ? S.sq.my : null;
  S.sq = { at: now, s: S.season, k: key, n, names, teams, my, coach: teams.map((_, i) => sqCoachFor(staff, i, S.week)) };
  const cat = youthCat(c);
  if (prev == null) addMsg('Mister ' + S.sq.coach[my], 'Le squadre ' + sqArt(cat.name, 'dei') + ' ' + cat.name, `${sqArt(cat.name, 'nei').replace(/^n/, 'N')} ${cat.name} ${c.name} ha ${n} squadre: ${names.map(z => cat.name + ' ' + z).join(', ')}${names[0] === 'A' ? ' (la A è la più forte)' : ' (i ' + names[0] + ' sono la squadra più forte)'}. Vi allenate tutti insieme e ogni settimana gli istruttori decidono le convocazioni secondo bravura, impegno e come giocate. Gli istruttori si dividono a turno le squadre.\n\nQuesta settimana giochi con ${sqArt(cat.name, 'i')} ${cat.name} ${names[my]}.`);
  else if (prev !== my) addMsg('Mister ' + S.sq.coach[my], (my < prev ? 'Sali ' : 'Scendi ') + sqArt(cat.name, 'nei') + ' ' + cat.name + ' ' + names[my], my < prev ? `Bravo: ti sei allenato bene e in partita ti sei fatto valere. Questa settimana giochi con ${sqArt(cat.name, 'i')} ${cat.name} ${names[my]}.` : `Questa settimana giochi con ${sqArt(cat.name, 'i')} ${cat.name} ${names[my]}: c'è chi si è impegnato di più. Lavora e torni su.`);
  return S.sq;
}
// la rosa della tua squadra di questa settimana (per la formazione)
function sqMyRoster() {
  const q = S.sq, r = S.rosters && S.rosters.Y; if (!q || !r) return r;
  const ids = new Set(q.teams[q.my]); return Object.assign({}, r, { list: r.list.filter(x => ids.has(x.id)) });
}
/* allenatore: segue a turno una delle squadre dell'annata */
function sqCoachInfo() {
  const co = S.coach, j = co && co.job; if (!j || !co.team || !['pa', 'pc', 'pu', 'es'].includes(j.team)) return null;
  const c = club(j.clubId), n = sqCount(c, j.team); if (n <= 1) return null;
  const now = S.season * 60 + S.week, t = co.team;
  if (t.sq && t.sq.at === now) return t.sq;
  const l = t.roster.filter(x => x.inj === 0).map(x => ({ id: x.id, r: x.ruolo, s: x.ovr + (x.imp == null ? (x.imp = Math.round(rnd(-1.5, 1.5) * 10) / 10) : x.imp) + gauss() * 0.8 }));
  const teams = sqSplit(l, n);
  const me = S.player.nome + ' ' + S.player.cognome, staff = sqStaff(c, j.team, n, me), follow = staff.findIndex(z => z === me), names = sqNames(c, n);
  const mine = ((0 - S.week) % n + n) % n;   // la squadra che segui tu: sqCoachFor(staff, i, w) === staff[0]
  t.sq = { at: now, n, names, teams, mine, coach: teams.map((_, i) => sqCoachFor(staff, i, S.week)) };
  return t.sq;
}
function sqRosterC(t) {
  const q = sqCoachInfo(); if (!q || !t) return t ? t.roster : [];
  const ids = new Set(q.teams[q.mine]); return t.roster.filter(x => ids.has(x.id));
}
// in campo: i nomi delle squadre (Bergamo Nerazzurra B contro Monza Brianzola B)
function sqLM(LM, pm) {
  if (!LM) return;
  if ((!S.mode || S.mode === 'player') && S.sq && pm && pm.base && pm.sq != null) {
    const me = club(pm.clubId), oid = pm.result ? pm.result.opp : null, op = typeof oid === 'number' ? club(oid) : null, i = pm.sq;
    LM.sqN = {}; LM.sqN[me.id] = me.name + ' ' + S.sq.names[i];
    if (op) { const on = sqCount(op, S.sq.k); if (on > 1) LM.sqN[op.id] = op.name + ' ' + sqNames(op, on)[Math.min(i, on - 1)]; }
    LM.sqCoach = S.sq.coach[i];
  }
  if (S.mode === 'coach') { const q = sqCoachInfo(); if (q) { const j = S.coach.job, me = club(j.clubId), oid = pm && pm.result ? pm.result.opp : null, op = typeof oid === 'number' ? club(oid) : null;
    LM.sqN = {}; LM.sqN[me.id] = me.name + ' ' + q.names[q.mine]; if (op) { const on = sqCount(op, j.team); if (on > 1) LM.sqN[op.id] = op.name + ' ' + sqNames(op, on)[Math.min(q.mine, on - 1)]; } } }
}
function sqHTML() {
  const p = S.player;
  if ((!S.mode || S.mode === 'player') && p.status === 'youth') {
    const q = S.sq && S.sq.s === S.season && S.sq.k === sqMyKey() ? S.sq : null; if (!q) return '';
    const c = myClub(), cat = youthCat(c), r = S.rosters.Y, nm = id => { if (id === 'me') return '<b>tu</b>'; const x = r.list.find(z => z.id === id); return x ? esc(x.nome + ' ' + x.cognome) : '?'; };
    return `<div class="card" style="grid-column:1/-1"><h3>Le squadre ${sqArt(cat.name, 'dei')} ${esc(cat.name)} (${q.n})</h3>
      <p style="margin-top:0">Questa settimana giochi con ${sqArt(cat.name, 'i')} <b>${esc(cat.name + ' ' + q.names[q.my])}</b>${q.my === 0 ? ' — la squadra più forte' : ''}.</p>
      <table class="stack"><tr><th>Squadra</th><th>Istruttore questo weekend</th><th>Convocati</th></tr>${q.teams.map((t, i) => `<tr class="${i === q.my ? 'me' : ''}"><td><b>${esc(cat.name + ' ' + q.names[i])}</b></td><td>${esc(q.coach[i])}</td><td style="font-size:.85rem">${t.map(nm).join(', ')}</td></tr>`).join('')}</table>
      <p class="mute" style="font-size:.8rem">Vi allenate tutti insieme; le convocazioni cambiano ogni settimana secondo bravura, impegno negli allenamenti e come giocate. Gli istruttori dell'annata si dividono a turno le squadre ogni weekend.</p></div>`;
  }
  if (S.mode === 'coach') {
    const q = sqCoachInfo(); if (!q) return '';
    const t = S.coach.team, cat = catByKey(S.coach.job.team), nm = id => { const x = t.roster.find(z => z.id === id); return x ? esc(x.nome + ' ' + x.cognome) : '?'; };
    return `<div class="card" style="grid-column:1/-1"><h3>Le squadre dell'annata (${q.n})</h3>
      <p style="margin-top:0">Questo weekend segui ${sqArt(cat.name, 'i')} <b>${esc(cat.name + ' ' + q.names[q.mine])}</b>: in campo vanno loro. Le altre squadre le seguono gli altri istruttori, a turno.</p>
      <table class="stack"><tr><th>Squadra</th><th>Istruttore</th><th>Convocati</th></tr>${q.teams.map((tt, i) => `<tr class="${i === q.mine ? 'me' : ''}"><td><b>${esc(cat.name + ' ' + q.names[i])}</b></td><td>${esc(q.coach[i])}</td><td style="font-size:.85rem">${tt.map(nm).join(', ')}</td></tr>`).join('')}</table></div>`;
  }
  return '';
}

/* ================= V.0.55.0 — le iscrizioni del settore giovanile =================
   La società decide quali campionati giovanili disputare (rispettando il minimo del regolamento) e quante squadre avere
   per annata nell'attività di base. Le scelte valgono dalla stagione successiva (le iscrizioni si fanno in estate).
   Chi decide: presidente, DS, direttore tecnico e responsabile del settore giovanile della società. */
const YT_MIN = { pro: ['pri', 'u17', 'u16', 'u15'], c: ['pri', 'u17', 'u15'], dil: [] };
const YT_BASE = [['es', 'Esordienti', 3], ['pu', 'Pulcini', 4], ['pc', 'Primi Calci', 4], ['pa', 'Piccoli Amici', 4]];
const YT_COST = { pro: 140000, c: 60000, dil: 9000, fx: 120000, base: 2500 };
function ytMin(c) { const t = ytType(c); if (t === 'dil') return c.tier <= 4 ? ['jun'] : []; if (t === 'fx') return ytCats(c).map(z => z[0]); return YT_MIN[t] || []; }
function ytReg(c, k) { return !(c && c.yreg && c.yreg[k] === 0); }
function ytCanEdit(c) { const e = S.mode === 'exec' && S.exec, j = e && e.job; return !!(j && c && j.clubId === c.id && ['pres', 'ds', 'dt', 'rsg'].includes(j.role)); }
function ytPlanOf(c) { return c.yplan || (c.yplan = { reg: Object.assign({}, c.yreg || {}), sq: Object.assign({}, c.ysq || {}) }); }
function ytPlanSet(c, k, on) { if (!ytCanEdit(c)) return 'Non decidi tu'; if (!on && ytMin(c).includes(k)) return 'Il regolamento lo rende obbligatorio'; const P = ytPlanOf(c); if (on) delete P.reg[k]; else P.reg[k] = 0; return on ? 'Iscritta dalla prossima stagione' : 'Non verrà iscritta dalla prossima stagione'; }
function ytSqSet(c, key, n) { if (!ytCanEdit(c)) return 'Non decidi tu'; const b = YT_BASE.find(z => z[0] === key); if (!b) return ''; ytPlanOf(c).sq[key] = clamp(n | 0, 1, b[2]); return ''; }
function ytCostOf(c, plan) { const t = ytType(c), reg = plan ? plan.reg : (c.yreg || {}), sq = plan ? plan.sq : (c.ysq || {}); let v = ytCats(c).filter(z => reg[z[0]] !== 0).length * (YT_COST[t] || 0);
  YT_BASE.forEach(([k]) => { v += (sq[k] != null ? sq[k] : sqCountBase(c, k)) * YT_COST.base * (c.tier <= 2 ? 3 : 1); }); return v; }
// le squadre dell'attività di base: quelle che la società ha deciso (0 = non iscritta), altrimenti come prima
const sqCountBase = sqCount;
sqCount = function (c, key) { if (c && c.ysq && c.ysq[key] != null && ['pa', 'pc', 'pu', 'es'].includes(key)) return Math.max(1, c.ysq[key]); return sqCountBase(c, key); };
// nei campionati giovanili gioca solo chi è iscritto
{ const _yc = ytComp; ytComp = function (id, name, k, teams, ex) { return _yc.call(this, id, name, k, teams.filter(t => ytReg(club(t), k)), ex); }; }
// all'inizio della stagione nuova: le decisioni dell'estate diventano le iscrizioni
{ const _yb = ytBuild; ytBuild = function () {
  if (!S.yt || S.yt.s !== S.season) S.clubs.forEach(c => { if (!c.yplan) return; const P = c.yplan, was = Object.assign({}, c.yreg || {});
    c.yreg = Object.keys(P.reg).length ? Object.assign({}, P.reg) : null; c.ysq = Object.keys(P.sq).length ? Object.assign({}, P.sq) : null; c.yplan = null;
    // i ragazzi delle categorie ritirate cercano un'altra squadra
    let out = 0; ytCats(c).forEach(([k]) => { if (!ytReg(c, k) && was[k] !== 0) ytTeam(c.id, k).slice().forEach(x => { ytRelease(x.id); out++; }); });
    const on = ytCats(c).filter(([k]) => ytReg(c, k) && was[k] === 0).length; c.youth = clamp((c.youth || 40) + on * 1.5 - (out ? 2 : 0), 5, 99);
    if (ytCanEdit(c) || (typeof myClubNow === 'function' && myClubNow() === c.id)) addMsg('Settore giovanile', 'Le iscrizioni della stagione', `${c.name}: ${ytCats(c).filter(([k]) => ytReg(c, k)).map(z => z[1]).join(', ') || 'nessun campionato giovanile'}.${out ? ` ${out} ragazzi delle categorie ritirate se ne vanno.` : ''}${on ? ' Le categorie nuove partono con i ragazzi che arriveranno.' : ''}`);
  });
  return _yb.apply(this, arguments); }; }
function ytRegHTML(c) {
  if (!c || !ytType(c) || !ytCanEdit(c)) return '';
  const P = ytPlanOf(c), min = ytMin(c), tot = ytCostOf(c, P), now = ytCostOf(c);
  const rows = ytCats(c).map(([k, n]) => { const req = min.includes(k), on = P.reg[k] !== 0; return `<label style="display:flex;gap:8px;align-items:center;padding:3px 0"><input type="checkbox" data-yreg="${k}" ${on ? 'checked' : ''} ${req ? 'disabled' : ''}> ${esc(n)}${req ? ' <span class="mute" style="font-size:.78rem">(obbligatoria)</span>' : ''}${ytReg(c, k) !== on ? ` <span class="gold" style="font-size:.78rem">${on ? 'si iscrive' : 'si ritira'} dalla prossima stagione</span>` : ''}</label>`; }).join('');
  const base = YT_BASE.map(([k, n, mx]) => { const cur = P.sq[k] != null ? P.sq[k] : sqCountBase(c, k); return `<label style="display:flex;gap:8px;align-items:center;padding:3px 0">${esc(n)}: <select data-ysq="${k}" style="width:auto">${Array.from({ length: mx }, (_, i) => i + 1).map(i => `<option value="${i}" ${i === cur ? 'selected' : ''}>${i + (i === 1 ? ' squadra' : ' squadre')}</option>`).join('')}</select></label>`; }).join('');
  return `<div class="card"><h3>📝 Iscrizioni ai campionati giovanili</h3><p class="mute" style="font-size:.84rem;margin-top:0">Decidi tu quali categorie iscrivere (quelle obbligatorie per il regolamento della tua categoria no) e quante squadre avere per annata nell'attività di base. Vale dalla prossima stagione: chi resta senza campionato se ne va; una categoria nuova fa crescere il vivaio.</p>
    <div class="grid" style="grid-template-columns:1fr 1fr;gap:12px"><div><b>Campionati</b>${rows}</div><div><b>Attività di base</b>${base}</div></div>
    <p style="font-size:.88rem;margin-bottom:0">Costo stimato a stagione (iscrizioni, tecnici, campi, trasferte): <b>${eur(tot)}</b>${tot !== now ? ` <span class="mute">(ora ${eur(now)})</span>` : ''}</p></div>`;
}
{ const _yv = ytView; ytView = function () { let h = _yv.apply(this, arguments); try { const my = typeof myClubNow === 'function' ? myClubNow() : null, cid = YTV.c != null && club(YTV.c) ? YTV.c : my; if (cid != null && cid === my) h += ytRegHTML(club(cid)); if (cid != null) h += femCardHTML(club(cid)); } catch (e) { } return h; }; }
function femCardHTML(c) {
  const f = typeof femOf === 'function' ? femOf(c) : null; if (!f) return c && c.fsNext ? `<div class="card"><h3>⚽ Calcio femminile</h3><p>${esc(c.name)}: la sezione femminile partirà la prossima stagione.</p></div>` : '';
  const cp = S.yt && S.yt.comps.find(x => x.yk === 'fem' && x.str[c.id] != null), l = ytTeam(c.id, 'fem');
  return `<div class="card"><h3>⚽ ${esc(c.name)} — calcio femminile</h3><div class="kv"><span>Campionato</span><span>${esc(femLvName(c))}</span><span>Forza</span><span>${starStr(stars(f.str))}</span><span>Giocatrici in anagrafe</span><span>${l.length || '—'}</span></div>
    ${cp ? `<table class="nosort" style="margin-top:8px"><tr><th class="n">#</th><th>Squadra</th><th class="n">G</th><th class="n">Pt</th></tr>${sortedTable(cp).map((r, i) => `<tr class="${r.id === c.id ? 'me' : ''}"><td class="n">${i + 1}</td><td>${crest(club(r.id))} <a class="lnk" data-ytc="${r.id}">${esc(club(r.id).name)}</a></td><td class="n">${r.g}</td><td class="n">${r.pt}</td></tr>`).join('')}</table>` : ''}</div>`;
}
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('change', e => {
  const t = e.target; if (!S || !t || !t.dataset) return; const my = typeof myClubNow === 'function' ? myClubNow() : null; if (my == null) return; const c = club(my);
  if (t.dataset.yreg) { toast(ytPlanSet(c, t.dataset.yreg, t.checked)); saveLocal(); render(); }
  else if (t.dataset.ysq) { ytSqSet(c, t.dataset.ysq, +t.value); saveLocal(); render(); }
});

/* ================= V.0.56.0 — il calcio femminile =================
   Le società possono avere la sezione femminile (prima squadra femminile). Quattro livelli in Italia: Serie A (12),
   Serie B (14), Serie C (3 gironi), Eccellenza (4 gironi). Le giocatrici vere (anagrafe) ci sono in A e B e nella sezione
   dove lavori tu; le altre squadre hanno la forza. Le giocatrici stanno nell'anagrafe come il vivaio (cl −3, yk 'fem'):
   stessa macchina dei campionati giovanili, ma età adulte, crescita e ritiro propri.
   Allenatore e dirigente possono passare liberamente tra maschile e femminile; il presidente può aprire la sezione. */
const FEM_LV = [['Serie A Femminile', 12, 1, 62], ['Serie B Femminile', 14, 1, 52], ['Serie C Femminile', 36, 3, 44], ['Eccellenza Femminile', 40, 4, 37]];
const FEM_CAT = { key: 'fe', name: 'Prima squadra femminile', u: 'Femminile', base: false, d: 30, fem: 1 };
function femOf(c) { return c && c.parent == null && !c.nat && c.fs ? c.fs : null; }
function femLvName(c) { const f = femOf(c); return f ? FEM_LV[f.lv][0] : ''; }
function femLive(c) { const f = femOf(c); return !!f && (f.lv <= 1 || !!f.on); }
function femEnsure() {
  if (S.femInit) return; S.femInit = 1;
  const base = S.clubs.filter(c => !c.nat && c.parent == null), used = new Set();
  const take = (pool, n, lv) => { pool.filter(c => !used.has(c.id)).slice(0, n).forEach(c => { used.add(c.id); c.fs = { lv, str: Math.round((FEM_LV[lv][3] + gauss() * 3) * 10) / 10, since: S.season - rint(1, 15) }; }); };
  take(base.filter(c => c.tier <= 1).sort((a, b) => b.str - a.str + (R() - 0.5) * 6), 12, 0);
  take(base.filter(c => c.tier <= 2).sort((a, b) => b.str - a.str + (R() - 0.5) * 10), 14, 1);
  take(shuffle(base.filter(c => c.tier >= 1 && c.tier <= 4)), 36, 2);
  take(shuffle(base.filter(c => c.tier >= 2 && c.tier <= 6)), 40, 3);
}
function femGen(c) {
  if (!ytOn() || !femLive(c)) return 0; const l = ytTeam(c.id, 'fem'), need = { P: 3, D: 7, C: 7, A: 5 }, cnt = { P: 0, D: 0, C: 0, A: 0 }; l.forEach(x => cnt[x.ruolo]++); let n = 0;
  for (let i = l.length; i < 22; i++) {
    const r = Object.keys(need).find(k => cnt[k] < need[k]) || pick(['D', 'C', 'A']), age = i < 4 ? rint(17, 19) : rint(18, 33), ok0 = ytIxOk();
    const x = dbNewPlayer({ ruolo: r, ovr: Math.max(4, c.fs.str * rnd(0.84, 1.1) * interp(AGE_CURVE, age) / interp(AGE_CURVE, 26)), age, cl: -3, ct: rint(1, 2) });
    x.nome = pick(VITA_NF); x.fem = 1; x.yc = c.id; x.yk = 'fem'; delete x.js; cnt[r]++; n++;
    if (typeof dbForeignize === 'function' && R() < (c.fs.lv === 0 ? 0.25 : 0.06)) { dbForeignize(x, c); if (!/a$/.test(x.nome)) x.nome = pick(VITA_NF); }
    if (ok0) ytIxAdd(x); else ytDirty();   // V.0.139.2: l'indice si aggiorna, non si rifà per ogni società
  }
  return n;
}
function femComps() {
  femEnsure(); const out = [], by = lv => S.clubs.filter(c => femOf(c) && c.fs.lv === lv).map(c => c.id);
  S.clubs.forEach(c => { if (femLive(c) && ytTeam(c.id, 'fem').length < 18) femGen(c); });
  FEM_LV.forEach(([nm, , g], lv) => { const ids = by(lv); if (ids.length < 4) return; const gr = g > 1 ? ytGroups(ids, g) : [ids];
    gr.forEach((t, i) => out.push(ytComp('fF' + lv + (g > 1 ? 'ABCD'[i] : ''), nm + (g > 1 ? ' — Girone ' + 'ABCD'[i] : ''), 'fem', t, { fem: 1, lvl: lv }))); });
  return out;
}
{ const _ys = ytStr; ytStr = function (cid, k) { if (k === 'fem') { const c = club(cid), l = ytTeam(cid, 'fem'); if (l.length < 11) return c.fs ? c.fs.str : 30; } return _ys.apply(this, arguments); }; }
{ const _yb2 = ytBuild; ytBuild = function () { const r = _yb2.apply(this, arguments); try { S.yt.comps = S.yt.comps.concat(femComps()); } catch (e) { if (typeof console !== 'undefined') console.warn('fem', e.message); } return r; }; }
// a fine stagione: promozioni e retrocessioni, sezioni nuove, le giocatrici crescono, calano, smettono
{ const _ye = ytSeasonEnd; ytSeasonEnd = function* () {
  const my = typeof myClubNow === 'function' ? myClubNow() : null, lines = [];
  try {
    const C = lv => (S.yt ? S.yt.comps : []).filter(c => c.yk === 'fem' && c.lvl === lv), mv = (id, lv, t) => { const c = club(id); if (!c.fs) return; const was = c.fs.lv; c.fs.lv = lv; if (lv > 1 && was <= 1 && ytTeam(id, 'fem').length) c.fs.on = 1; if (id === my || (c.fs && c.fs.coach)) lines.push(`${c.name} femminile: ${t} in ${FEM_LV[lv][0]}.`); };
    const rank = cs => cs.flatMap(c => sortedTable(c).map((r, i) => ({ id: r.id, i, pt: r.pt, n: c.teams.length })));
    const step = (lv, nDown) => { const up = C(lv), dn = C(lv + 1); if (!up.length || !dn.length) return;
      const down = up.flatMap(c => sortedTable(c).slice(-Math.ceil(nDown / up.length)).map(r => r.id)).slice(0, nDown);
      const ups = rank(dn).sort((a, b) => a.i - b.i || b.pt - a.pt).slice(0, down.length).map(r => r.id);
      down.forEach(id => mv(id, lv + 1, 'retrocede')); ups.forEach(id => mv(id, lv, 'promossa')); };
    (S.yt ? S.yt.comps : []).filter(c => c.yk === 'fem').forEach(c => sortedTable(c).forEach((r, i) => { const x = club(r.id); if (x.fs) x.fs.last = { s: S.season, pos: i + 1, lv: c.lvl, n: c.name }; }));
    step(0, 2); step(1, 3); step(2, 6);
    (S.yt ? S.yt.comps : []).filter(c => c.yk === 'fem').forEach(c => sortedTable(c).forEach((r, i) => { const x = club(r.id); if (x.fs) x.fs.str = clamp(x.fs.str + (c.teams.length / 2 - i) * 0.15 + gauss() * 0.6 + (x.fs.inv || 0), 20, 85); }));
    // ogni estate qualche società apre la sezione femminile
    shuffle(S.clubs.filter(c => !c.nat && c.parent == null && !c.fs && c.tier <= 5)).slice(0, rint(2, 5)).forEach(c => { c.fs = { lv: 3, str: Math.round((FEM_LV[3][3] - 3 + gauss() * 3) * 10) / 10, since: S.season + 1 }; });
    S.clubs.forEach(c => { if (c.fsNext) { c.fs = c.fsNext; delete c.fsNext; if (c.id === my) lines.push(`${c.name}: nasce la sezione femminile, si parte dall'Eccellenza.`); } });
  } catch (e) { }
  // il vivaio non deve vedere le giocatrici
  const fem = Object.values(DB.pl || {}).filter(x => x.cl === -3 && x.yk === 'fem'); fem.forEach(x => x.cl = -6);
  try { yield* _ye.apply(this, arguments); } finally { fem.forEach(x => x.cl = -3); }
  const nextS = S.season + 1; let ret = 0;
  fem.forEach(x => { const a = nextS - x.nato; if (a < 24 && x.pa > x.ovr) x.ovr = Math.round((x.ovr + (x.pa - x.ovr) * 0.3) * 10) / 10; else if (a > 30) x.ovr = Math.max(3, Math.round((x.ovr - rnd(0.4, 2)) * 10) / 10);
    if (a >= 36 || (a >= 31 && R() < 0.18)) { x.cl = -2; x.ret = nextS; delete x.yc; delete x.yk; ret++; }
    else if (club(x.yc) && !femLive(club(x.yc))) { x.cl = -2; delete x.yc; delete x.yk; } });
  ytDirty(); DB._idx = null;
  yield 'femminile';
  for (const c of S.clubs) if (femLive(c)) { const s = S.season; S.season = nextS; femGen(c); S.season = s; yield; }
  if (lines.length) addMsg('Calcio femminile', 'Verdetti della stagione', lines.join('\n'));
}; }
// le giocatrici non sono ragazzi del vivaio da promuovere in prima squadra maschile
{ const _yr = ytRelease; ytRelease = function (id) { const x = DB.pl[id]; if (x && x.yk === 'fem') { const n = x.nome + ' ' + x.cognome; x.cl = -2; delete x.yc; delete x.yk; ytDirty(); return n + ' lascia la squadra.'; } return _yr.apply(this, arguments); }; }
// l'allenatore della femminile: la squadra «fe» passa per la stessa strada delle giovanili vere
{ const _cb = catByKey; catByKey = function (k) { return k === 'fe' ? FEM_CAT : _cb(k); }; }
{ const _mk = ytMapKey; ytMapKey = function (c, oldKey, d) { if (oldKey === 'fe') { if (!femOf(c)) return null; c.fs.on = 1; if (!ytTeam(c.id, 'fem').length) femGen(c); return 'fem'; } return _mk.apply(this, arguments); }; }
{ const _tl = teamLabel; teamLabel = function (cid, team) { return team === 'fe' ? 'Prima squadra femminile' : _tl.apply(this, arguments); }; }
{ const _pr = prestige; prestige = function (cid, team, role) { if (team !== 'fe') return _pr.apply(this, arguments); const f = femOf(club(cid)); const v = f ? [44, 30, 18, 10][f.lv] : 8; return v * (role === 'capo' ? 1 : role === 'vice' ? 0.72 : 0.45); }; }
{ const _lo = levelOf; levelOf = function (cid, team) { if (team !== 'fe') return _lo.apply(this, arguments); const f = femOf(club(cid)); return !f ? 'ama2' : f.lv === 0 ? 'semi' : f.lv === 1 ? 'ama3' : 'ama2'; }; }
{ const _rq = reqFor; reqFor = function (cid, team, role) { if (team !== 'fe') return _rq.apply(this, arguments); const f = femOf(club(cid)); if (!f) return []; return f.lv === 0 ? (role === 'capo' ? ['A'] : ['B']) : f.lv <= 2 ? (role === 'capo' ? ['B'] : []) : (role === 'capo' ? ['D'] : []); }; }
{ const _cs = coachSalary; coachSalary = function (cid, team, role) { if (team !== 'fe') return _cs.apply(this, arguments); const f = femOf(club(cid)), s = f ? [65000, 24000, 8000, 2500][f.lv] : 1500; return Math.round(s * (role === 'capo' ? 1 : role === 'vice' ? 0.45 : 0.25) * (1 + C_().rep / 120) / 100) * 100; }; }
{ const _rv = refreshVacancies; refreshVacancies = function (n) { const r = _rv.apply(this, arguments); try {
  femEnsure(); const co = C_(), have = new Set(co.vac.map(vacKey)); if (co.job) have.add(vacKey(co.job));
  const L = shuffle(S.clubs.filter(c => femOf(c))).slice(0, 40); let k = Math.max(1, Math.round((n || 4) / 4));
  for (const c of L) { if (k <= 0) break; const role = pick(['capo', 'capo', 'vice']), pr = prestige(c.id, 'fe', role); if (pr > co.rep + 14 || (pr < co.rep - 30 && R() < 0.7)) continue;
    const v = { id: ++co.vacId, clubId: c.id, team: 'fe', role, exp: nowAbs() + rint(3, 8) }; if (have.has(vacKey(v))) continue; have.add(vacKey(v)); co.vac.push(v); k--; }
} catch (e) { } return r; }; }
