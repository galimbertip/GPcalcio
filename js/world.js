/* Novanta — il mondo, prima parte (V.0.23.0)
   - Classifiche dei singoli per ogni campionato: marcatori, assist, media voto (dalle statistiche vere).
   - Premi di fine stagione: Pallone d'Oro (tutti i campionati del gioco, anche tu da calciatore), Golden Boy (under 21),
     capocannoniere di ogni campionato. Albo d'oro.
   - Arbitri: ogni partita della tua squadra ha arbitro, assistenti e quarto uomo (Serie A e B anche il VAR),
     presi da un elenco fisso per categoria e paese, con le loro presenze e i cartellini. */

/* ---------- classifiche dei singoli ---------- */
function compPlayers(comp) {
  if (!comp || typeof psOn !== 'function' || !psOn()) return [];
  const out = []; comp.teams.forEach(cid => { if (typeof cid !== 'number') return; rosterOf(cid).forEach(x => { const s = psSeason(x); if (s && s[1]) out.push([x, s, cid]); }); });
  return out;
}
function rankHTML(comp) {
  const L = compPlayers(comp); if (!L.length) return '';
  const g = Math.max(...Object.values(comp.table).map(r => r.g), 1), minP = Math.max(3, Math.round(g * 0.4));
  const top = (f, n, filt) => L.filter(filt || (() => true)).sort((a, b) => f(b) - f(a)).slice(0, n);
  const row = ([x, s, cid], v) => `<tr><td><a class="lnk" data-lq="${x.id}">${esc(x.nome[0] + '. ' + x.cognome)}</a> ${typeof natTag === 'function' ? natTag(x) : ''}</td><td class="mute" style="font-size:.82rem">${esc(club(cid).name)}</td><td class="n"><b>${v}</b></td></tr>`;
  const col = (t, l, v) => `<div><h4 style="margin:0 0 4px">${t}</h4><table class="nosort">${l.map(z => row(z, v(z))).join('')}</table></div>`;
  return `<div class="card" style="margin-top:14px"><h3>Classifiche dei giocatori</h3><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(250px,1fr))">
    ${col('Marcatori', top(z => z[1][2] * 100 - z[1][1], 10, z => z[1][2] > 0), z => z[1][2])}
    ${col('Assist', top(z => z[1][3] * 100 - z[1][1], 10, z => z[1][3] > 0), z => z[1][3])}
    ${col(`Media voto (almeno ${minP} voti)`, top(z => z[1][4] / Math.max(1, z[1][5]), 10, z => z[1][5] >= minP), z => (z[1][4] / 10 / z[1][5]).toFixed(2))}</div></div>`;
}

/* ---------- premi di fine stagione ---------- */
function lgBase(cid) { const c = club(cid); return c.nat && typeof FXL !== 'undefined' && FXL[c.lg] ? FXL[c.lg].base : TIERS[c.tier].base; }
// V.0.41.1: il Pallone d'Oro non va a chi segna di più: come nel regolamento vero lo vota una giuria di giornalisti
// (uno per ognuno dei primi 100 paesi del ranking FIFA). Ognuno sceglie 10 dei 30 candidati e dà 15, 12, 10, 8, 7, 5, 4, 3, 2, 1 punti.
// Criteri, in ordine: 1) prestazioni individuali decisive, 2) risultati e trofei di squadra, 3) classe e fair play. Stagione agosto-luglio.
// A parità di punti vince chi ha più primi posti (poi secondi, poi terzi).
function awScore(o) {   // o: { lv, pres, gol, ass, avg, ruolo, team }  — il merito "oggettivo" che i giurati vedono, ognuno a modo suo
  const lvF = clamp((o.lv - 40) / 40, 0.3, 1.15), rl = { P: 0.6, D: 0.8, C: 1, A: 1 }[o.ruolo] || 1;
  const ind = (o.avg - 6) * 22 * Math.min(1, o.pres / 28) + (o.gol * (o.ruolo === 'A' ? 0.55 : 0.9) + o.ass * 0.45) * lvF + o.pres * 0.12 * rl;
  return (o.lv - 50) * 1.3 + ind + (o.team || 0) * 9 * lvF + (o.fp || 0);
}
const AW_PTS = [15, 12, 10, 8, 7, 5, 4, 3, 2, 1];
function awVote(list, jurors, pts, noise) {   // ogni giurato vede il merito con il suo occhio e ordina i suoi preferiti
  list.forEach(c => { c.pts = 0; c.v1 = 0; c.v2 = 0; c.v3 = 0; });
  for (let j = 0; j < jurors; j++) {
    const taste = { A: gauss() * 2, C: gauss() * 2, D: gauss() * 2, P: gauss() * 2 }, team = 1 + gauss() * 0.25;   // c'è chi guarda i gol, chi i trofei, chi i difensori
    list.map(c => ({ c, v: c.base + (c.team || 0) * 9 * (team - 1) + (taste[c.ruolo] || 0) + gauss() * noise })).sort((a, b) => b.v - a.v)
      .slice(0, pts.length).forEach((o, i) => { o.c.pts += pts[i]; if (i === 0) o.c.v1++; else if (i === 1) o.c.v2++; else if (i === 2) o.c.v3++; });
  }
  return list.sort((a, b) => b.pts - a.pts || b.v1 - a.v1 || b.v2 - a.v2 || b.v3 - a.v3);
}
function seasonAwards() {
  if (typeof psOn !== 'function' || !psOn()) return;
  const lab = seasonLabel(S.season), cand = [];
  for (const id in DB.pl) {
    const x = DB.pl[id], s = x.ss && x.ss[0] === S.season ? x.ss : null; if (!s || s[1] < 10 || x.cl < 0) continue;
    const tro = (x.tro || []).filter(t => t.startsWith(lab)).length;
    cand.push({ x, id: x.id, n: x.nome + ' ' + x.cognome, cid: x.cl, age: plEta(x), ruolo: x.ruolo, lv: lgBase(x.cl), pres: s[1], gol: s[2], ass: s[3], avg: s[5] ? s[4] / 10 / s[5] : 6, team: tro });
  }
  // tu, da calciatore
  const p = S.player;
  if ((S.mode === 'player' || !S.mode) && p && p.clubId != null && (p.status === 'senior') && S.ss && S.ss.pres >= 10) {
    const v = S.ss.voti; cand.push({ me: 1, n: p.nome + ' ' + p.cognome, cid: p.clubId, age: ageNow(), ruolo: p.ruolo, lv: lgBase(p.clubId), pres: S.ss.pres, gol: S.ss.gol, ass: S.ss.ass, avg: v.length ? v.reduce((a, b) => a + b, 0) / v.length : 6, team: (p.trofei || []).filter(t => t.startsWith(lab)).length });
  }
  if (!cand.length) return;
  cand.forEach(c => { c.base = awScore(c); c.sc = c.base + gauss() * 3; });
  // i 30 candidati li sceglie la redazione di France Football; poi votano i 100 giurati
  const po = awVote(cand.slice().sort((a, b) => b.sc - a.sc).slice(0, 30).map(c => Object.assign({}, c)), 100, AW_PTS, 7);
  // Golden Boy (Tuttosport): giornalisti europei, 5 nomi a testa (10, 7, 5, 3, 1 punti)
  const gb = awVote(cand.filter(c => c.age <= 21).sort((a, b) => b.sc - a.sc).slice(0, 20).map(c => Object.assign({}, c)), 40, [10, 7, 5, 3, 1], 6).slice(0, 10);
  // capocannonieri: a fine campionato
  const cap = [];
  S.comps.filter(c => c.kind === 'senior' && (c.nat ? FXL[c.lg] && FXL[c.lg].eq === 0 : c.tier <= 3)).forEach(comp => {
    const L = compPlayers(comp).sort((a, b) => b[1][2] - a[1][2]); if (!L.length || !L[0][1][2]) return;
    const best = L[0]; (best[0].tro = best[0].tro || []).push(lab + ' · Capocannoniere ' + comp.name); cap.push([comp.name, best[0].nome + ' ' + best[0].cognome, club(best[2]).name, best[1][2], comp.nat || (comp.tier ? 'IT' + comp.tier : 'ITA')]);
  });
  const row = c => ({ n: c.n, cl: club(c.cid).name, me: !!c.me, id: c.id || null, gol: c.gol, ass: c.ass, avg: Math.round(c.avg * 100) / 100, pts: c.pts, v1: c.v1 });
  const rec = { s: S.season, po: [], gb: [], cap };
  (S.awards = S.awards || []).push(rec); if (S.awards.length > 40) S.awards.shift();
  addMsg('Notizie', 'Capocannonieri ' + lab, `Capocannonieri della stagione ${lab}:\n${(n => n === 'ITA' ? cap : cap.filter(c => c[4] === n).concat(cap.filter(c => c[4] !== n && !/^IT\d/.test(c[4]))))(rdPaese()).map(c => `• ${c[0]}: ${c[1]} (${c[2]}), ${c[3]} gol`).join('\n')}`);
  // V.0.24.1: come nella realtà il Pallone d'Oro non si assegna a giugno: i 30 candidati ad agosto, la cerimonia a fine settembre; il Golden Boy a novembre
  S.awPend = { s: S.season, lab, po: po.map(row), gb: gb.map(row), st: 0 };
}
// le date dei premi: candidati al Pallone d'Oro (inizio agosto), cerimonia (fine settembre), Golden Boy (metà novembre)
function awWeek() {
  const A = S.awPend; if (!A) return;
  const now = S.season * 100 + S.week, p = S.player, me = (S.mode === 'player' || !S.mode) && p;
  const nm = c => `${c.n} (${c.cl}${c.me ? ', tu' : ''})`, rec = (S.awards || []).find(r => r.s === A.s);
  const give = (c, t) => { if (!c) return; if (c.me) { if (me) { p.trofei.push(A.lab + ' — ' + t); p.rep = clamp(p.rep + (t === 'Pallone d\'Oro' ? 25 : 8), 0, 100); } } else if (DB && DB.pl[c.id]) { const x = DB.pl[c.id]; (x.tro = x.tro || []).push(A.lab + ' · ' + t); } };
  if (A.st === 0 && now >= A.s * 100 + 49) {
    A.st = 1; const myPos = A.po.findIndex(c => c.me);
    addMsg('Notizie', 'Pallone d\'Oro: i 30 candidati', `France Football ha annunciato i 30 candidati al Pallone d'Oro ${A.s + 1} (stagione ${A.lab}):\n${A.po.slice().sort((a, b) => a.n.localeCompare(b.n)).map(nm).join(', ')}.\n\nLa cerimonia è a fine settembre a Parigi.`);
    if (myPos >= 0) addMsg('France Football', 'Sei tra i 30 candidati al Pallone d\'Oro!', 'Il tuo nome è nella lista dei 30 candidati. La cerimonia è a fine settembre.');
  }
  if (A.st === 1 && now >= (A.s + 1) * 100 + 4) {
    A.st = 2; const myPos = A.po.findIndex(c => c.me); give(A.po[0], 'Pallone d\'Oro');
    if (rec) rec.po = A.po.slice(0, 10).map(c => [c.n, c.cl, c.me, c.id]);
    addMsg('Notizie', 'Pallone d\'Oro ' + (A.s + 1) + ': vince ' + A.po[0].n, `Pallone d'Oro ${A.s + 1} (stagione ${A.lab}) — la cerimonia a Parigi\n${A.po.slice(0, 10).map((c, i) => `${i + 1}. ${nm(c)} — ${c.pts != null ? c.pts + ' punti' + (c.v1 ? ' (' + c.v1 + (c.v1 > 1 ? ' primi posti' : ' primo posto') + ')' : '') + ' · ' : ''}${c.gol} gol, ${c.ass} assist, media ${c.avg.toFixed(2)}`).join('\n')}` + (myPos >= 10 ? `\n…\n${myPos + 1}. tu${A.po[myPos].pts != null ? ' — ' + A.po[myPos].pts + ' punti' : ''}` : '') + '\n\nVotano 100 giornalisti, uno per ognuno dei primi 100 paesi del ranking FIFA: 10 nomi a testa, da 15 punti al primo a 1 al decimo. Contano prima le prestazioni individuali, poi i trofei di squadra, poi classe e fair play.');
    if (myPos === 0) addMsg('France Football', 'Hai vinto il Pallone d\'Oro!', 'Sei il miglior giocatore della stagione. Il premio più importante della carriera.');
    if (myPos > 0 && myPos <= 4 && p) { p.poPod = (p.poPod || 0) + (myPos <= 2 ? 1 : 0.5); }   // V.0.44.0: anche i podi contano per il CT
    if (myPos === 0) {} else if (myPos > 0) addMsg('France Football', 'Pallone d\'Oro: il tuo piazzamento', `Hai chiuso al ${myPos + 1}° posto nella votazione dei giornalisti${A.po[myPos].pts != null ? ', con ' + A.po[myPos].pts + ' punti' + (A.po[myPos].v1 ? ' e ' + A.po[myPos].v1 + (A.po[myPos].v1 > 1 ? ' voti' : ' voto') + ' da primo posto' : '') : ''}.`);
  }
  if (A.st === 2 && now >= (A.s + 1) * 100 + 12) {
    A.st = 3; give(A.gb[0], 'Golden Boy'); if (rec) rec.gb = A.gb.slice(0, 3).map(c => [c.n, c.cl, c.me, c.id]);
    addMsg('Notizie', 'Golden Boy ' + (A.s + 1) + ': vince ' + (A.gb[0] ? A.gb[0].n : '—'), `Golden Boy (miglior under 21 della stagione ${A.lab}):\n${A.gb.slice(0, 5).map((c, i) => `${i + 1}. ${nm(c)}`).join('\n')}`);
    if (A.gb[0] && A.gb[0].me) addMsg('Tuttosport', 'Hai vinto il Golden Boy!', 'Sei il miglior under 21 della stagione.');
    S.awPend = null;
  }
}
function awardsHTML() {
  const A = (S.awards || []).slice().reverse(); if (!A.length) return '';
  return `<div class="card" style="margin-top:14px"><h3>Albo d'oro</h3><table><tr><th>Stagione</th><th>Pallone d'Oro</th><th>Golden Boy</th><th>Capocannoniere Serie A</th></tr>${A.slice(0, 12).map(a => { const sa = a.cap.find(c => c[0] === 'Serie A');
    const who = z => z ? `${z[3] != null ? `<a class="lnk" data-lq="${z[3]}">${esc(z[0])}</a>` : esc(z[0])}${z[2] ? ' (tu)' : ''} <span class="mute">${esc(z[1])}</span>` : '—';
    return `<tr><td>${seasonLabel(a.s)}</td><td>${a.po[0] ? '🏆 ' + who(a.po[0]) : '<span class="mute">a settembre</span>'}</td><td>${a.gb[0] ? who(a.gb[0]) : '<span class="mute">a novembre</span>'}</td><td>${sa ? esc(sa[1]) + ' <span class="mute">' + sa[3] + ' gol</span>' : '—'}</td></tr>`; }).join('')}</table></div>`;
}

/* ---------- arbitri ---------- */
const REF_SEZ = ['Roma 1', 'Milano', 'Napoli', 'Torino', 'Bologna', 'Firenze', 'Genova', 'Bari', 'Palermo', 'Padova', 'Verona', 'Brescia', 'Lecce', 'Catania', 'Ancona', 'Pescara', 'Cagliari', 'Livorno', 'Udine', 'Trento', 'Bergamo', 'Monza', 'Parma', 'Reggio Calabria', 'Salerno', 'Treviso', 'Perugia', 'Sassari'];
function refPool(key) {
  S.refs = S.refs || {};
  if (S.refs[key]) return S.refs[key];
  const [nat, lv] = key.split(':'), n = lv === 'a' ? 22 : lv === 'b' ? 30 : 40, rng = lmRng(hashStr ? hashStr(key + (S.gameId || '')) : 7);
  const fx = typeof FXN !== 'undefined' && FXN[nat];
  const out = []; for (let i = 0; i < n; i++) {
    const nm = fx ? fx.nomi[Math.floor(rng() * fx.nomi.length)] + ' ' + fx.cogn[Math.floor(rng() * fx.cogn.length)] : NOMI[Math.floor(rng() * NOMI.length)] + ' ' + COGNOMI[Math.floor(rng() * COGNOMI.length)];
    out.push({ n: nm, sez: fx ? '' : REF_SEZ[Math.floor(rng() * REF_SEZ.length)], sev: Math.round((0.7 + rng() * 0.6) * 100) / 100, p: 0, y: 0, r: 0 });
  }
  return (S.refs[key] = out);
}
/* V.0.25.1: chi arbitra dipende dalla categoria (regolamenti AIA/FIGC/LND):
   Serie A e B arbitro, due assistenti, quarto uomo, VAR e AVAR (designati in tutta Italia); Serie C arbitro, assistenti, quarto uomo (FVS a chiamata);
   Serie D arbitro e assistenti da tutta Italia; Eccellenza e Promozione arbitro e assistenti del comitato regionale;
   Prima, Seconda e Terza Categoria solo l'arbitro della sezione locale, con gli «assistenti di parte» (un dirigente per squadra);
   giovanili nazionali arbitro e assistenti; giovanili regionali e provinciali solo l'arbitro; Esordienti il dirigente-arbitro della squadra di casa;
   Pulcini, Primi Calci e Piccoli Amici l'autoarbitraggio (i bambini, con l'aiuto degli istruttori). */
function refMode(LM) {
  const cid = typeof LM.h === 'number' ? LM.h : LM.a, c = typeof cid === 'number' ? club(cid) : null, cp = typeof compById === 'function' ? compById(LM.compId) : null;
  if (c && c.nat) { const t = FXL[c.lg] ? FXL[c.lg].lv : 0; return { crew: t === 0 ? 'var' : t <= 1 ? 'quarto' : 'terna', lv: t === 0 ? 'a' : t <= 2 ? 'b' : 'c', nat: c.nat }; }
  if (cp && cp.kind === 'youth') {
    const key = cp.catKey || (LM.fmt && LM.fmt.n);
    if (cp.base) return { crew: (LM.fmt && LM.fmt.n >= 9) || key === 'es' ? 'dirigente' : 'auto', lv: 'c', nat: 'ITA' };
    if (cp.yt && !cp.dil) return { crew: 'terna', lv: 'b', nat: 'ITA' };
    return { crew: 'solo', lv: 'c', nat: 'ITA', local: 1 };
  }
  const t = c ? c.tier : 0;
  return { crew: t <= 1 ? 'var' : t === 2 ? 'quarto' : t <= 5 ? 'terna' : 'solo', lv: t <= 1 ? 'a' : t <= 3 ? 'b' : 'c', nat: 'ITA', local: t >= 4 ? 1 : 0 };
}
// arbitro, assistenti, quarto uomo e VAR sempre persone diverse
function refDistinct(pool, a, l) { const used = new Set([a.n]), out = []; l.forEach(z => { let k = pool.indexOf(z); while (used.has(pool[k].n)) k = (k + 1) % pool.length; used.add(pool[k].n); out.push(pool[k].n); }); return out; }
function refFor(LM) {
  if (LM.ref && LM.ref.crew) return LM.ref;
  const md = refMode(LM), cid = typeof LM.h === 'number' ? LM.h : LM.a, c = typeof cid === 'number' ? club(cid) : null;
  const nat = md.nat, lv = md.lv, pool = refPool(nat + ':' + lv), rng = lmRng(LM.M.seed + 31);
  const pk = () => pool[Math.floor(rng() * pool.length)], a = pk(); let b = pk(), d = pk(); if (b === a) b = pool[(pool.indexOf(a) + 1) % pool.length];
  // sezione: in Serie A-D da tutta Italia; dai dilettanti in giù della zona (la città di un club vicino)
  let sez = a.sez;
  if (md.local && c && !c.nat) { const near = S.clubs.filter(x => !x.nat && cityDist(x, c) < 35); sez = (near.length ? near[Math.floor(rng() * near.length)] : c).city; }
  const ia = pool.indexOf(a), cr = refDistinct(pool, a, [b, pool[(ia + 3) % pool.length], d, pool[(ia + 5) % pool.length], pool[(ia + 7) % pool.length]]);
  LM.ref = { n: a.n, sez, k: nat + ':' + lv, i: ia, crew: md.crew,
    as: ['var', 'quarto', 'terna'].includes(md.crew) ? cr.slice(0, 2) : null,
    q: md.crew === 'var' || md.crew === 'quarto' ? cr[2] : null, var: md.crew === 'var' ? cr[3] : null, avar: md.crew === 'var' ? cr[4] : null };
  if (md.crew === 'dirigente' || md.crew === 'auto') { const h = lmClub(LM.h, LM); LM.ref.n = md.crew === 'dirigente' ? NOMI[Math.floor(rng() * NOMI.length)] + ' ' + COGNOMI[Math.floor(rng() * COGNOMI.length)] : null; LM.ref.casa = h.name; }
  return LM.ref;
}
function refLine(LM) {
  if (!LM || !LM.M) return '';
  const r = refFor(LM), z = refPool(r.k)[r.i], st = 'font-size:.8rem;text-align:center;margin-top:4px';
  if (r.crew === 'auto') return `<div class="mute" style="${st}">Autoarbitraggio: i bambini si fermano da soli quando c'è un fallo, con l'aiuto degli istruttori (dirigente garante di ${esc(r.casa)}).</div>`;
  if (r.crew === 'dirigente') return `<div class="mute" style="${st}">Arbitra il dirigente-arbitro di ${esc(r.casa)}, <b>${esc(r.n)}</b> (attività di base: niente arbitri dell'AIA).</div>`;
  const stats = z && z.p ? ` · ${z.p} partite con noi, ${z.y} gialli, ${z.r} rossi` : '';
  const crew = r.crew === 'solo' ? ' · assistenti di parte (un dirigente per squadra)' : ` · assistenti ${esc(r.as[0])} e ${esc(r.as[1])}` + (r.q ? ` · quarto uomo ${esc(r.q)}` : '') + (r.var ? ` · VAR ${esc(r.var)}, AVAR ${esc(r.avar)}` : r.crew === 'quarto' && r.k.startsWith('ITA') ? ' · FVS (revisione a chiamata)' : '');
  return `<div class="mute" style="${st}">Arbitro <b>${esc(r.n)}</b>${r.sez ? ' (sezione di ' + esc(r.sez) + ')' : ''}${stats}${crew}</div>`;
}
// a fine partita: le statistiche dell'arbitro
function refCount(LM) {
  if (!LM || LM.refDone || !LM.M) return; LM.refDone = 1;
  const r = refFor(LM), z = refPool(r.k)[r.i]; if (!z) return;
  z.p++; LM.M.ev.forEach(e => { if (e.t === 'fallo' && e.c === 'y') z.y++; if (e.t === 'fallo' && e.c === 'r') z.r++; });
}
