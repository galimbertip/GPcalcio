/* GP Calcio — statistiche vere, partita per partita (V.0.20.0)
   Ogni partita delle prime squadre (campionati italiani ed esteri, coppe) assegna presenze, titolarità, gol, assist,
   pagelle e cartellini ai giocatori dell'anagrafe. La partita che guardi in 2D vale per quello che si è visto
   (riepilogo di fine partita); le altre si simulano con il risultato vero: gioca chi è più forte, con un po' di turnover.
   Sulla scheda di ogni giocatore: x.ss = [stagione, presenze, gol, assist, somma voti ×10, partite con voto, gialli,
   rossi, da titolare] e x.vt = ultime 5 pagelle. A fine stagione lo storico prende i numeri veri.
   Capitano e vice di ogni squadra; iniziale del nome per gli omonimi. */

function psOn() { return typeof dbOn === 'function' && dbOn() && !!DB; }
function psRec(x) { if (!x.ss || x.ss[0] !== S.season) x.ss = [S.season, 0, 0, 0, 0, 0, 0, 0, 0]; return x.ss; }
function psSeason(x) { return x.ss && x.ss[0] === S.season ? x.ss : null; }
function psAvg(x) { const s = psSeason(x); return s && s[5] ? s[4] / 10 / s[5] : null; }
function psAdd(x, o) {
  const s = psRec(x); s[1]++; if (o.tit) s[8]++; s[2] += o.g || 0; s[3] += o.a || 0; s[6] += o.y || 0; s[7] += o.r || 0;
  if (o.v != null) { s[4] += Math.round(o.v * 10); s[5]++; x.vt = (x.vt || []).concat(o.v).slice(-5); x.vw = S.season * 60 + S.week; }
}
// una partita simulata: chi gioca, chi segna, i voti
function psMatch(cid, gf, ga) {
  if (typeof cid !== 'number' || !psOn() || !S.clubs[cid]) return;
  const ros = rosterOf(cid).filter(x => !(x.ln && x.ln.o === cid && x.cl !== cid) && !(typeof ntAway === 'function' && ntAway(x))); if (ros.length < 11) return;   // chi è in Coppa d'Africa non gioca
  let xi = dbBestXI(ros); const used = new Set(xi.map(x => x.id));
  const bench = ros.filter(x => !used.has(x.id)).sort((a, b) => b.ovr - a.ovr);
  const forced = typeof dsForced === 'function' ? dsForced(cid) : null;
  xi = xi.map(x => {                                                        // un po' di turnover
    if (x.ruolo !== 'P' && R() < 0.12) { const b = bench.find(y => y.ruolo === x.ruolo && !used.has(y.id)); if (b) { used.add(b.id); return b; } }
    return x;
  });
  const nowW = S.season * 60 + S.week, pushed = !forced ? ros.find(x => x.lnPush && x.lnPush >= nowW && !xi.includes(x) && x.ruolo !== 'P' && R() < 0.65) : null;   // V.0.26.2: la proprietaria ha chiamato
  if (pushed) { const k = xi.findIndex(x => x.ruolo === pushed.ruolo); if (k >= 0) { xi[k] = pushed; used.add(pushed.id); } }
  if (forced && !xi.includes(forced) && forced.cl === cid) { const k = xi.findIndex(x => x.ruolo === forced.ruolo && x.ruolo !== 'P') ; xi[k >= 0 ? k : xi.length - 1] = forced; used.add(forced.id); }
  const subs = bench.filter(y => !used.has(y.id) && y.ruolo !== 'P').slice(0, 7).sort(() => R() - 0.5).slice(0, rint(2, 4));
  const on = xi.concat(subs), avg = xi.reduce((a, x) => a + x.ovr, 0) / xi.length;
  const st = new Map(on.map(x => [x.id, { g: 0, a: 0, y: 0, r: 0 }]));
  const pickW = (w, ex) => { const l = on.filter(x => x !== ex), ws = l.map(x => (w[x.ruolo] || 0.1) * Math.pow(Math.max(1, x.ovr) / Math.max(1, avg), 2) * (subs.includes(x) ? 0.35 : 1)), tot = ws.reduce((a, b) => a + b, 0); let q = R() * tot; for (let i = 0; i < l.length; i++) { q -= ws[i]; if (q <= 0) return l[i]; } return l[0]; };
  for (let i = 0; i < gf; i++) { const s = pickW({ A: 5, C: 2.2, D: 0.7, P: 0.02 }); st.get(s.id).g++; if (R() < 0.7) { const a = pickW({ A: 2, C: 3, D: 1, P: 0.05 }, s); st.get(a.id).a++; } }
  on.forEach(x => { const o = st.get(x.id); if (R() < 0.085) o.y = 1; if (R() < 0.005) o.r = 1; });
  on.forEach(x => {
    const o = st.get(x.id), sub = subs.includes(x);
    let v = 6 + (gf - ga) * 0.15 + gauss() * (sub ? 0.3 : 0.5) + (x.ovr - avg) * 0.03 + o.g * 1 + o.a * 0.5 - o.y * 0.3 - o.r * 1.5;
    if (x.ruolo === 'P') v += ga === 0 ? 0.5 : -0.25 * ga;
    psAdd(x, { tit: !sub, g: o.g, a: o.a, y: o.y, r: o.r, v: sub && R() < 0.4 ? null : Math.round(clamp(v, 4, 10) * 2) / 2 });
  });
}
// dalla partita guardata in 2D: chi c'era davvero, gol, assist, cartellini e voto del riepilogo
function psDbOf(id) {
  let s = String(id); if (s[0] === 'h') s = s.slice(1);
  if (s[0] === 'o') return DB.pl[+s.slice(1)] || null;
  if (s[0] === 'd' && DB.pl[+s.slice(1)]) return DB.pl[+s.slice(1)];
  const t = S.coach && S.coach.team, x = t && t.roster && t.roster.find(z => String(z.id) === String(id));
  if (x && x.db != null) return DB.pl[x.db] || null;
  return /^\d+$/.test(s) ? DB.pl[+s] || null : null;
}
function psFromLM(LM) {
  if (!LM || LM.psDone || !psOn() || LM.base || LM.ami || typeof lmFinal !== 'function') return;
  const comp = LM.compId != null ? compById(LM.compId) : null; if (comp && comp.kind !== 'senior') { LM.psDone = 1; return; }
  LM.psDone = 1;
  lmFinal(LM).forEach(side => side.flat().forEach(p => { const x = psDbOf(p.id); if (!x || p.me) return; psAdd(x, { tit: p.j === 0, g: p.g.length, a: p.a, y: p.y.length ? 1 : 0, r: p.rd.length ? 1 : 0, v: p.sv ? null : p.v }); }));
}

/* ---------- capitano e vice ---------- */
function clubCaps(cid) {
  if (S.mode === 'coach' && typeof coachCid === 'function' && coachCid() === cid && S.coach.team) {
    const t = S.coach.team, sp = (t.tac && t.tac.sp) || {}, xi = typeof tacXI === 'function' ? tacXI(t, false).filter(Boolean) : t.roster;
    const k = x => (x.eta || 25) + (x.wk || 0) / 10 + ((typeof cmAt === 'function' ? cmAt(x).det : 10) || 10), srt = xi.slice().sort((a, b) => k(b) - k(a));
    const cap = xi.find(x => x.id === sp.cap) || srt[0], vic = xi.find(x => x.id === sp.vic && x !== cap) || srt.find(x => x !== cap);
    return { cap: cap && cap.id, vic: vic && vic.id, db: [cap && cap.db, vic && vic.db] };
  }
  if (!psOn() || typeof cid !== 'number') return { cap: null, vic: null, db: [] };
  const ros = rosterOf(cid).filter(x => x.cl === cid), xi = new Set(dbBestXI(ros).map(x => x.id));
  const k = x => (S.season - (x.js || S.season)) * 2 + (plEta(x) >= 26 ? 3 : 0) + (xi.has(x.id) ? 4 : 0) + x.ovr / 10 + (x.at.det || 10) / 5;
  const srt = ros.slice().sort((a, b) => k(b) - k(a));
  return { cap: srt[0] && srt[0].id, vic: srt[1] && srt[1].id, db: [srt[0] && srt[0].id, srt[1] && srt[1].id] };
}
function capTag(x, caps) { if (!x || !caps) return ''; const id = x.id; return id === caps.cap || (x.db != null && x.db === caps.db[0]) ? ' <span class="pill" title="Capitano">C</span>' : id === caps.vic || (x.db != null && x.db === caps.db[1]) ? ' <span class="pill" title="Vice capitano">VC</span>' : ''; }
// in partita: chi porta la fascia (se il capitano non gioca, il vice) tra i titolari
function lmCaps(LM, s) {
  if (LM.caps && LM.caps[s]) return LM.caps[s];
  // V.0.25.0: nella tua squadra da calciatore conta la tua fascia; nelle giovanili capitano e vice sono tra chi è in campo (i più grandi e bravi)
  const cid0 = s === 0 ? LM.h : LM.a, mineP = (LM.mode === 'player' || !LM.mode) && S.player && cid0 === S.player.clubId;
  if (mineP || LM.yth) {
    const me = LM.T[s].find(q => q.me), oth = LM.T[s].filter(q => !q.me).slice().sort((a, b) => ((b.eta || 0) - (a.eta || 0)) || ((b.o || b.ovr || 0) - (a.o || a.ovr || 0)));
    let r;
    if (mineP && me && S.player.captain) r = { c: me.id, v: oth[0] ? oth[0].id : null };
    else if (mineP && me && S.player.vice) r = { c: oth[0] ? oth[0].id : null, v: me.id };
    else if (mineP || LM.yth) { const caps0 = !LM.yth ? clubCaps(cid0) : { cap: null, vic: null }, is = (q, w) => w != null && (String(q.id) === String(w) || (psOn() && (psDbOf(q.id) || {}).id === w));
      const cq = LM.T[s].find(q => is(q, caps0.cap)) || oth[0], vq = LM.T[s].find(q => is(q, caps0.vic) && q !== cq) || oth.find(q => q !== cq);
      r = { c: cq ? cq.id : null, v: vq ? vq.id : null }; }
    (LM.caps = LM.caps || [])[s] = r; return r;
  }
  const caps = clubCaps(s === 0 ? LM.h : LM.a);
  const is = (q, w) => w != null && (String(q.id) === String(w) || (psOn() && (psDbOf(q.id) || {}).id === w));
  const cq = LM.T[s].find(q => is(q, caps.cap)), vq = LM.T[s].find(q => is(q, caps.vic));
  const r = { c: cq ? cq.id : vq ? vq.id : null, v: cq && vq ? vq.id : null };
  (LM.caps = LM.caps || [])[s] = r; return r;
}
function lmCapTag(LM, s, id) { const c = lmCaps(LM, s); return id != null && String(id) === String(c.c) ? ' <span class="pill" title="Capitano">C</span>' : id != null && String(id) === String(c.v) ? ' <span class="pill" title="Vice capitano">VC</span>' : ''; }

/* ---------- omonimi: l'iniziale del nome (sulle liste della partita, prima di fare squadre e cambi) ---------- */
function lmIni(list) {
  const cnt = {}; list.forEach(o => { cnt[o.n] = (cnt[o.n] || 0) + 1; });
  list.forEach(o => { if (cnt[o.n] > 1 && !o.me) { const x = psOn() ? psDbOf(o.id) : null, f = (x && x.nome) || o.f; if (f) o.n = f[0] + '. ' + o.n; } });
}

/* ---------- interfaccia ---------- */
function vchips(vt) { return (vt || []).map(v => `<span class="vchip ${v >= 7 ? 'ok' : v < 6 ? 'ko' : ''}">${v}</span>`).join('') || '<span class="mute">—</span>'; }
function psHTML(x) {
  const s = psSeason(x); if (!s && !(x.vt && x.vt.length)) return '';
  const av = psAvg(x);
  return `<h3 style="margin-top:14px">Stagione ${seasonLabel(S.season)}</h3><div class="kv">
    <span>Presenze</span><span>${s ? s[1] + (s[1] ? ' (' + s[8] + ' da titolare)' : '') : 0}</span>${x.ruolo !== 'P' || (s && s[2]) ? `<span>Gol</span><span>${s ? s[2] : 0}</span>` : ''}<span>Assist</span><span>${s ? s[3] : 0}</span>
    <span>Media voto</span><span>${av != null ? '<b>' + av.toFixed(2) + '</b>' : '—'}</span><span>Ultime pagelle</span><span>${vchips(x.vt)}</span>
    ${s && (s[6] || s[7]) ? `<span>Cartellini</span><span>${s[6] ? '🟨 ' + s[6] : ''}${s[7] ? ' 🟥 ' + s[7] : ''}</span>` : ''}</div>`;
}
// colonne per le tabelle delle rose (DS, presidente, schede): ultime 5, media, presenze, gol, assist
function psCells(x) { const s = psSeason(x), av = psAvg(x);
  return `<td style="white-space:nowrap">${vchips(x.vt)}</td><td class="n" data-k="${av || 0}">${av != null ? '<b>' + av.toFixed(2) + '</b>' : '—'}</td><td class="n">${s ? s[1] : 0}</td><td class="n">${s ? s[2] : 0}</td><td class="n">${s ? s[3] : 0}</td>`; }
const PS_TH = '<th>Ultime 5</th><th class="n">Media</th><th class="n">Pres.</th><th class="n">Gol</th><th class="n">Ass.</th>';

/* ================= V.0.37.0: Top 11 della giornata e della stagione, Top 50 giovani, report di metà stagione, Deadline Day ================= */
const T11_F = { P: 1, D: 4, C: 3, A: 3 };
function t11Pick(cands, score) {
  const out = []; for (const r of ['P', 'D', 'C', 'A']) out.push(...cands.filter(x => x.ruolo === r).sort((a, b) => score(b) - score(a)).slice(0, T11_F[r]));
  return out;
}
function t11Rows(l, val) { return l.map(x => `<tr><td>${esc(typeof LM_RN !== "undefined" && LM_RN[x.ruolo] ? LM_RN[x.ruolo] : x.ruolo)}</td><td><a class="lnk" data-lq="${x.id}">${esc(x.nome[0] + '. ' + x.cognome)}</a></td><td class="mute">${esc((S.clubs[x.cl] || { name: '' }).name)}</td><td class="n"><b>${val(x)}</b></td></tr>`).join(''); }
function top11HTML(comp) {
  if (!comp || !psOn() || comp.kind !== 'senior') return '';
  const teams = new Set(comp.teams), pl = []; for (const id in DB.pl) { const x = DB.pl[id]; if (teams.has(x.cl)) pl.push(x); }
  const nw = S.season * 60 + S.week, played = comp.last ? comp.last.w : null;
  const day = pl.filter(x => x.vt && x.vt.length && x.vw && nw - x.vw <= 1);
  const tab = comp.table ? Object.values(comp.table) : [], g = tab.length ? Math.max(...tab.map(t => t.g)) : 0, minP = Math.max(3, Math.round(g * 0.45));
  const ss = pl.filter(x => { const s = psSeason(x); return s && s[5] >= minP; });
  const d11 = day.length >= 11 ? t11Pick(day, x => x.vt[x.vt.length - 1] + (psSeason(x) ? psSeason(x)[2] * 0.01 : 0)) : [], s11 = ss.length >= 11 ? t11Pick(ss, x => psAvg(x) || 0) : [];
  if (!d11.length && !s11.length) return '';
  return `<div class="grid" style="margin-top:14px">${d11.length ? `<div class="card"><h3>Top 11 della giornata</h3><table class="nosort">${t11Rows(d11, x => x.vt[x.vt.length - 1].toFixed(1))}</table></div>` : ''}
    ${s11.length ? `<div class="card"><h3>Top 11 della stagione</h3><table class="nosort">${t11Rows(s11, x => (psAvg(x) || 0).toFixed(2))}</table><p class="mute" style="font-size:.78rem">Media voto, almeno ${minP} partite con voto. Modulo 4-3-3.</p></div>` : ''}</div>`;
}
function top50HTML() {
  if (!psOn()) return '';
  const l = []; for (const id in DB.pl) { const x = DB.pl[id]; if (x.cl >= 0 && S.clubs[x.cl] && plEta(x) <= 21 && plEta(x) >= 16) l.push(x); }
  const sc = x => x.ovr * 0.55 + (x.pa || x.ovr) * 0.45 + (psAvg(x) || 6) * 2;
  const top = l.sort((a, b) => sc(b) - sc(a)).slice(0, 50);
  if (!top.length) return '';
  return `<div class="card" style="margin-top:14px"><h3>Top 50 giovani (under 21)</h3><table>${'<tr><th class="n">#</th><th>Giocatore</th><th class="n">Età</th><th>Ruolo</th><th>Società</th><th class="n">Livello</th></tr>' + top.map((x, i) => `<tr><td class="n">${i + 1}</td><td><a class="lnk" data-lq="${x.id}">${esc(x.nome + ' ' + x.cognome)}</a></td><td class="n">${plEta(x)}</td><td>${esc(x.ruolo)}</td><td>${esc(S.clubs[x.cl].name)} <span class="mute">${esc(lgName(S.clubs[x.cl]))}</span></td><td>${starStr(clamp(Math.round(x.ovr / 10) / 2, 0.5, 5))}</td></tr>`).join('')}</table><p class="mute" style="font-size:.78rem">I talenti che contano di più oggi e domani: livello, margini di crescita e rendimento della stagione.</p></div>`;
}
// il report di metà stagione (tutte le modalità), a metà gennaio
function midReport() {
  const id = typeof cupMyClub === 'function' ? cupMyClub() : null; if (id == null || S.week !== 20 || S.midRep === S.season) return; S.midRep = S.season;
  const c = S.clubs[id], comp = compOfClub(id); if (!comp || !comp.table || !comp.table[id]) return;
  const tb = sortedTable(comp), pos = tb.findIndex(t => t[0] === id || t.id === id) + 1, me = comp.table[id];
  const L = [`${c.name} in ${comp.name}: ${pos ? pos + 'º posto' : ''} con ${me.pt} punti in ${me.g} partite (${me.v} vittorie, ${me.n} pareggi, ${me.p} sconfitte), gol fatti ${me.gf}, subiti ${me.gs}.`];
  if (psOn()) {
    const ros = rosterOf(id).filter(x => x.cl === id), sc = ros.map(x => [x, psSeason(x)]).filter(z => z[1]);
    const top = sc.slice().sort((a, b) => b[1][2] - a[1][2])[0], best = sc.filter(z => z[1][5] >= 5).sort((a, b) => b[1][4] / b[1][5] - a[1][4] / a[1][5])[0];
    const meG = vitaWho() === 'player' && S.ss && S.player.clubId === id ? S.ss.gol : -1;   // V.0.44.0: ci sei anche tu
    if (meG > 0 && (!top || meG >= top[1][2])) L.push(`Capocannoniere della squadra: tu, con ${meG} gol in tutte le competizioni${top && top[1][2] ? ` (dietro di te ${top[0].nome} ${top[0].cognome} con ${top[1][2]})` : ''}.`);
    else if (top && top[1][2]) L.push(`Capocannoniere della squadra: ${top[0].nome} ${top[0].cognome} con ${top[1][2]} gol in tutte le competizioni${meG > 0 ? ` (tu ne hai ${meG})` : ''}.`);
    if (best) L.push(`Il migliore per media voto: ${best[0].nome} ${best[0].cognome} (${(best[1][4] / 10 / best[1][5]).toFixed(2)}).`);
  }
  const w = vitaWho();
  if (w === 'player' && S.ss) L.push(`Tu: in campionato ${S.ss.lp != null ? S.ss.lp : Math.min(S.ss.pres, S.ss.team || 0)} presenze su ${S.ss.team || 0} partite della squadra${S.ss.lg != null ? ' e ' + S.ss.lg + ' gol' : ''}; in tutte le competizioni ${S.ss.pres} presenze, ${S.ss.gol} gol, ${S.ss.ass} assist${S.ss.voti && S.ss.voti.length ? ', media voto ' + (S.ss.voti.reduce((a, b) => a + b, 0) / S.ss.voti.length).toFixed(2) : ''}.`);
  if (w === 'coach' && S.coach.board) L.push(`La società: fiducia ${Math.round(S.coach.board.conf)}/100${S.coach.board.obj ? ', obiettivo: ' + S.coach.board.obj : ''}.`);
  if (typeof SOC === 'function' && typeof socCurOn === 'function' && socCurOn()) L.push(`La curva: ${Math.round(SOC().cur)}/100.`);
  L.push(pos && pos <= 3 ? 'Il girone di ritorno decide tutto: ora non si molla.' : pos && pos >= tb.length - 3 ? 'Serve una svolta nel girone di ritorno.' : 'A metà strada: c\'è ancora tutto da giocare.');
  addMsg('Staff tecnico', 'Report di metà stagione', L.join('\n\n'));
}
// Deadline Day: l'ultima settimana della sessione di mercato
function ddWeek() {
  const id = typeof cupMyClub === 'function' ? cupMyClub() : null; if (id == null) return; const c = S.clubs[id]; if (!c || c.nat || typeof mkSess !== 'function') return;
  const s = mkSess(c.tier); if (!s.open || !s.last || S.ddK === S.season * 100 + S.week) return; S.ddK = S.season * 100 + S.week;
  const w = vitaWho(), L = [];
  if (w === 'player' && S.player.status === 'senior') {
    if (typeof genOffers === 'function') genOffers(2.5);
    const sc = S.player.scouts || {}; Object.entries(sc).forEach(([k, e]) => { if (e.i >= 50 && !e.off) { e.i = Math.min(100, e.i + 25); if (typeof scOfferNow === 'function' && S.clubs[+k]) scOfferNow(S.clubs[+k], e); } });
    const a = typeof agentOf === 'function' && agentOf(); L.push(a ? `${a.n}: «Oggi il telefono non smette di suonare. Se arriva qualcosa di serio te lo giro subito: c'è tempo fino a mezzanotte.»` : 'Ultimo giorno di mercato: tra i compagni girano voci, telefonate, visite mediche dell\'ultimo minuto.');
  }
  if (w === 'exec' && typeof dsOn === 'function' && dsOn() && typeof mkSellWeek === 'function') { mkSellWeek(); mkSellWeek(); L.push('Al telefono dalla mattina: le altre società provano gli ultimi colpi anche sui tuoi giocatori (guarda la Posta).'); }
  if (w === 'coach') L.push('Il DS ti tiene aggiornato ogni ora: chi arriva e chi parte si decide entro mezzanotte.');
  const tr = (typeof DB !== 'undefined' && DB && DB.tr || []).filter(r => S.season * 60 + r[1] >= S.season * 60 + S.week - 3 && r[9] > 0 && S.clubs[r[7]] && !S.clubs[r[7]].nat).sort((a, b) => b[9] - a[9]).slice(0, 5);
  if (tr.length) L.push('I colpi degli ultimi giorni:\n' + tr.map(r => `${r[3]}: ${S.clubs[r[6]] ? S.clubs[r[6]].name : 'svincolato'} → ${S.clubs[r[7]].name} (${eur(r[9])})`).join('\n'));
  addMsg('Calciomercato', `Deadline Day: chiude la ${s.open.n.toLowerCase()}`, L.join('\n\n') || 'Ultimo giorno di mercato.');
}
