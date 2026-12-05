/* GP Calcio — il mondo, prima parte (V.0.23.0)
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
function awScore(o) {   // o: { lv, pres, gol, ass, avg, ruolo, team }
  const rl = { P: 0.6, D: 0.8, C: 1, A: 1.1 }[o.ruolo] || 1;
  return (o.lv - 50) * 1.6 + o.avg * 12 * Math.min(1, o.pres / 25) + o.gol * (o.ruolo === 'A' ? 1.1 : 1.4) + o.ass * 0.8 + (o.team || 0) * 6 + o.pres * 0.15 * rl;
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
  cand.forEach(c => c.sc = awScore(c) + gauss() * 2);
  const po = cand.slice().sort((a, b) => b.sc - a.sc).slice(0, 30), gb = cand.filter(c => c.age <= 21).sort((a, b) => b.sc - a.sc).slice(0, 10);
  const give = (c, t) => { if (!c) return; if (c.me) { p.trofei.push(lab + ' — ' + t); p.rep = clamp(p.rep + (t === 'Pallone d\'Oro' ? 25 : 8), 0, 100); } else { (c.x.tro = c.x.tro || []).push(lab + ' · ' + t); } };
  give(po[0], 'Pallone d\'Oro'); give(gb[0], 'Golden Boy');
  // capocannonieri
  const cap = [];
  S.comps.filter(c => c.kind === 'senior' && (c.nat ? FXL[c.lg] && FXL[c.lg].eq === 0 : c.tier <= 3)).forEach(comp => {
    const L = compPlayers(comp).sort((a, b) => b[1][2] - a[1][2]); if (!L.length || !L[0][1][2]) return;
    const best = L[0]; (best[0].tro = best[0].tro || []).push(lab + ' · Capocannoniere ' + comp.name); cap.push([comp.name, best[0].nome + ' ' + best[0].cognome, club(best[2]).name, best[1][2]]);
  });
  const nm = c => `${c.n} (${club(c.cid).name}${c.me ? ', tu' : ''})`;
  const rec = { s: S.season, po: po.slice(0, 10).map(c => [c.n, club(c.cid).name, !!c.me, c.id || null]), gb: gb.slice(0, 3).map(c => [c.n, club(c.cid).name, !!c.me, c.id || null]), cap };
  (S.awards = S.awards || []).push(rec); if (S.awards.length > 40) S.awards.shift();
  const myPos = po.findIndex(c => c.me);
  addMsg('Notizie', 'Pallone d\'Oro ' + lab + ': vince ' + po[0].n, `Pallone d'Oro ${lab}\n${po.slice(0, 10).map((c, i) => `${i + 1}. ${nm(c)} — ${c.gol} gol, ${c.ass} assist, media ${c.avg.toFixed(2)}`).join('\n')}` +
    (myPos >= 10 ? `\n…\n${myPos + 1}. tu` : '') + `\n\nGolden Boy (miglior under 21): ${gb[0] ? nm(gb[0]) : '—'}.\n\nCapocannonieri:\n${cap.map(c => `• ${c[0]}: ${c[1]} (${c[2]}), ${c[3]} gol`).join('\n')}`);
  if (myPos === 0) addMsg('France Football', 'Hai vinto il Pallone d\'Oro!', 'Sei il miglior giocatore della stagione. Il premio più importante della carriera.');
  else if (myPos > 0 && myPos < 30) addMsg('France Football', 'Sei tra i candidati al Pallone d\'Oro', `Hai chiuso al ${myPos + 1}° posto nella votazione.`);
}
function awardsHTML() {
  const A = (S.awards || []).slice().reverse(); if (!A.length) return '';
  return `<div class="card" style="margin-top:14px"><h3>Albo d'oro</h3><table><tr><th>Stagione</th><th>Pallone d'Oro</th><th>Golden Boy</th><th>Capocannoniere Serie A</th></tr>${A.slice(0, 12).map(a => { const sa = a.cap.find(c => c[0] === 'Serie A');
    const who = z => z ? `${z[3] != null ? `<a class="lnk" data-lq="${z[3]}">${esc(z[0])}</a>` : esc(z[0])}${z[2] ? ' (tu)' : ''} <span class="mute">${esc(z[1])}</span>` : '—';
    return `<tr><td>${seasonLabel(a.s)}</td><td>🏆 ${who(a.po[0])}</td><td>${who(a.gb[0])}</td><td>${sa ? esc(sa[1]) + ' <span class="mute">' + sa[3] + ' gol</span>' : '—'}</td></tr>`; }).join('')}</table></div>`;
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
function refFor(LM) {
  if (LM.ref) return LM.ref;
  const cid = typeof LM.h === 'number' ? LM.h : LM.a, c = typeof cid === 'number' ? club(cid) : null;
  const nat = c && c.nat ? c.nat : 'ITA', t = c ? (c.nat ? (FXL[c.lg] ? FXL[c.lg].eq : 0) : c.tier) : 0, lv = t <= 1 ? 'a' : t <= 3 ? 'b' : 'c', pool = refPool(nat + ':' + lv), rng = lmRng(LM.M.seed + 31);
  const pk = () => pool[Math.floor(rng() * pool.length)], a = pk(); let b = pk(), d = pk(); if (b === a) b = pool[(pool.indexOf(a) + 1) % pool.length];
  LM.ref = { n: a.n, sez: a.sez, k: nat + ':' + lv, i: pool.indexOf(a), as: [b.n, pool[(pool.indexOf(a) + 3) % pool.length].n], q: d.n, var: lv === 'a' ? pool[(pool.indexOf(a) + 5) % pool.length].n : null };
  return LM.ref;
}
function refLine(LM) {
  if (!LM || !LM.M) return '';
  const r = refFor(LM), z = refPool(r.k)[r.i];
  return `<div class="mute" style="font-size:.8rem;text-align:center;margin-top:4px">Arbitro <b>${esc(r.n)}</b>${r.sez ? ' (sezione di ' + esc(r.sez) + ')' : ''}${z && z.p ? ` · ${z.p} partite con noi, ${z.y} gialli, ${z.r} rossi` : ''} · assistenti ${esc(r.as.join(' e '))} · quarto uomo ${esc(r.q)}${r.var ? ' · VAR ' + esc(r.var) : ''}</div>`;
}
// a fine partita: le statistiche dell'arbitro
function refCount(LM) {
  if (!LM || LM.refDone || !LM.M) return; LM.refDone = 1;
  const r = refFor(LM), z = refPool(r.k)[r.i]; if (!z) return;
  z.p++; LM.M.ev.forEach(e => { if (e.t === 'fallo' && e.c === 'y') z.y++; if (e.t === 'fallo' && e.c === 'r') z.r++; });
}
