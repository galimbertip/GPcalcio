/* GP Calcio — stanchezza e stress dei giocatori (V.0.17.1)
   Il recupero va a giorni, non a clic: la stanchezza sale nel giorno della partita e poi cala ogni giorno
   (più in fretta con le sedute di recupero, più piano con carichi pesanti e per i più anziani).
   Si vede scendere mentre scorri la settimana e alla partita successiva conta quanto è rimasto.
   Lo stress sale con le partite di fila, le sconfitte, le critiche e per un titolare lasciato fuori; scende con
   le vittorie, il riposo e un buon clima. In campo conta il livello di giornata.
   Allenatore: rosa con condizione e stress, riposo individuale (2 giorni: salta gli allenamenti; 1 o 2 settimane:
   salta anche le partite), avvisi del preparatore. Dirigente e presidente: condizione e stress della rosa del club.
   Calciatore: la tua condizione resta quella di sempre (p.cond). */

function ageOf(x) { return x.eta != null ? x.eta : typeof plEta === 'function' && x.nato != null ? plEta(x) : 25; }
function dayAbs(week, d) { return S.season * 400 + week * 7 + (d || 0); }
function dayNow() { const f = typeof flowCur === 'function' && flowCur(); return dayAbs(S.week, f ? (f.day || 0) : 6); }
function dayMatch() { return dayAbs(S.week, (S.flow && S.flow.md) || 6); }
// quanto recupera al giorno
function condRate(x) {
  let r = 9 - Math.max(0, ageOf(x) - 30) * 0.35;
  const t = S.mode === 'coach' && C_() && C_().team;
  if (t && t.plan) { const s = Object.values((typeof tDays === 'function' ? tDays(t, S.week) : t.plan.d) || {}).flat().filter(Boolean); r += s.filter(k => k === 'rec' || k === 'pis').length * 1.2 - Math.max(0, s.length - 8) * 0.4; }
  if (typeof stFx === 'function') r += stFx().rate;   // preparatore atletico e nutrizionista
  return Math.max(4, r);
}
function fatAt(x, day) { if (!x.fat) return 0; return Math.max(0, x.fat - condRate(x) * Math.max(0, day - (x.fd != null ? x.fd : day))); }
function fatOf(x) { return fatAt(x, dayNow()); }
function strOf(x) { return x.str || 0; }
function resting(x, day) { return !!x.rest && x.rest > (day != null ? day : dayMatch()); }
// livello di giornata: quanto rende nel giorno della partita
function condOvr(x) { return x.ovr - Math.max(0, fatAt(x, dayMatch()) - 30) * 0.07 - Math.max(0, strOf(x) - 45) * 0.05; }
function fatLab(f) { return f < 25 ? ['fresco', 'ok-t'] : f < 50 ? ['riposato', ''] : f < 72 ? ['stanco', 'warn-t'] : ['esausto', 'bad-t']; }
function strLab(s) { return s < 30 ? ['sereno', 'ok-t'] : s < 55 ? ['normale', ''] : s < 75 ? ['teso', 'warn-t'] : ['sotto pressione', 'bad-t']; }
function condBar(x) {
  const cond = Math.round(100 - fatOf(x)), r = resting(x, dayNow());
  return `<span class="cbar" title="Condizione fisica ${cond}% · ${fatLab(100 - cond)[0]}${r ? ' · a riposo' : ''}"><i class="${cond > 75 ? 'tn5' : cond > 50 ? 'tn4' : cond > 28 ? 'tn3' : 'tn1'}" style="width:${cond}%"></i></span>${r ? ' <span title="A riposo">💤</span>' : ''}`;
}
function condCells(x) {
  const s = Math.round(strOf(x)), sl = strLab(s);
  return `<td class="n" data-k="${Math.round(100 - fatOf(x))}">${condBar(x)}</td><td class="${sl[1]}" data-k="${s}" title="Stress ${s}/100">${sl[0]}</td>`;
}
// riposo deciso dall'allenatore: 2 giorni (salta gli allenamenti), 7 o 14 (salta anche le partite)
function condRest(x, days) {
  const now = dayNow();
  if (!days) { delete x.rest; return `${x.cognome} torna a disposizione.`; }
  x.fat = Math.max(0, fatAt(x, now) - days * 3.5); x.fd = now; x.rest = now + days; x.str = Math.max(0, strOf(x) - days * 1.5);
  return days <= 2 ? `${x.cognome} salta gli allenamenti per due giorni: recupera senza perdere la partita.` : `${x.cognome} a riposo per ${days === 7 ? 'una settimana' : 'due settimane'}: salta anche le partite.`;
}
function restSel(x) {
  const r = resting(x, dayNow()), opts = [[0, r ? 'richiama' : '—'], [2, '2 giorni'], [7, '1 settimana'], [14, '2 settimane']];
  return `<select data-rest="${x.id}" style="width:auto;padding:2px 4px;font-size:.8rem" title="Mettilo a riposo">${opts.map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select>`;
}
function restBind(list) { document.querySelectorAll('[data-rest]').forEach(s => s.onchange = () => { const x = list().find(z => String(z.id) === s.dataset.rest); if (x) { toast(condRest(x, +s.value)); saveLocal(); setTimeout(render, 0); } }); }
// minuti giocati questa settimana dalla squadra cid (campionato, coppe, amichevoli), in partite intere
function condPlayed(cid) {
  const mins = {};
  (S.weekMatches || []).filter(LM => LM.week === S.week && LM.season === S.season && (LM.h === cid || LM.a === cid)).forEach(LM => {
    const side = LM.h === cid ? 0 : 1, len = LM.M.len || 90;
    LM.T[side].forEach(q => {
      const h = q.hist && q.hist.length ? q.hist : [{ k: 0, id: q.id }];
      h.forEach((o, i) => { const id = String(o.id != null ? o.id : q.id).replace(/^o/, ''), from = o.k || 0, to = i + 1 < h.length ? h[i + 1].k : len; mins[id] = (mins[id] || 0) + Math.max(0, to - from) / len; });
    });
  });
  return mins;
}
// una settimana per una rosa (allenatore: la tua squadra; dirigente/presidente: la squadra del club)
function condTeam(list, cid, xiIds, res, morale) {
  const mins = condPlayed(cid), md = dayMatch(), vals = Object.values(mins), games = vals.length ? Math.max(...vals.map(v => Math.ceil(v - 0.01))) : 0;
  const tired = [], tense = [];
  list.forEach(x => {
    const m = mins[String(x.id)] || 0;
    if (m > 0) { const cost = (24 + Math.max(0, ageOf(x) - 29) * 1.3) * (x.ruolo === 'P' ? 0.35 : 1); x.fat = Math.round(Math.min(100, fatAt(x, md) + cost * m) * 10) / 10; x.fd = md; }
    let s = strOf(x);
    if (m > 0.5) s += 4 + (games >= 2 ? 3 : 0) + (res < 0 ? 7 : res > 0 ? -2 : 0);
    else if (xiIds && !xiIds.has(x.id) && (x.pres || 0) >= 4 && S.week <= END_WEEK && !resting(x)) s += 2;   // titolare abituale lasciato fuori
    if (x.inj > 2) s += 2;
    s -= 2.5 + (typeof stFx === 'function' ? stFx().calm : 0) + (morale > 70 ? 2 : 0) + (S.week > END_WEEK ? 8 : 0) + (resting(x, dayNow()) ? 4 : 0);
    x.str = Math.round(clamp(s, 0, 100) * 10) / 10;
    if (xiIds && xiIds.has(x.id) && fatAt(x, md + 7) >= 40) tired.push(x);
    if (x.str >= 75) tense.push(x);
  });
  return { tired, tense };
}
function condWeek() {
  const co = C_(), j = co && co.job, t = co && co.team; if (!j || !t || !t.roster) return;
  const lr = S.myRes[S.myRes.length - 1], res = lr && lr.week === S.week && lr.coach ? Math.sign(lr.gf - lr.ga) : 0;
  const xi = typeof tacXI === 'function' && jobFormat().n === 11 ? tacXI(t, false).filter(Boolean) : [];
  const { tired, tense } = condTeam(t.roster, j.clubId, new Set(xi.map(x => x.id)), res, t.morale);
  if (tense.length >= 3) t.morale = clamp(t.morale - tense.length * 0.5, 10, 100);
  if (j.role === 'capo' && (tired.length >= 2 || tense.length >= 2) && (co.condMsg || 0) < S.season * 60 + S.week - 2) {
    co.condMsg = S.season * 60 + S.week;
    addMsg('Preparatore atletico', tired.length >= 2 ? 'Turnover: alcuni titolari non recuperano' : 'Qualcuno è sotto pressione',
      (tired.length ? `Per la prossima partita non saranno al meglio: ${tired.map(x => x.cognome + ' (condizione prevista ' + Math.round(100 - fatAt(x, dayMatch() + 7)) + '%)').join(', ')}. Valuta di farli riposare (in Squadra puoi metterli a riposo).\n` : '') +
      (tense.length ? `Sotto pressione: ${tense.map(x => x.cognome).join(', ')}. Qualche giorno di riposo o una vittoria aiutano.\n` : '') +
      '\nCondizione e stress di ognuno sono in Squadra e in Tattica; la formazione automatica ne tiene conto.');
  }
}
// dirigente e presidente: la rosa del club, con le scelte dell'allenatore
function condWeekClub() {
  if (typeof dbOn !== 'function' || !dbOn() || !S.exec || !S.exec.job) return;
  const cid = S.exec.job.clubId, list = rosterOf(cid), lr = (S.weekMatches || []).find(LM => LM.week === S.week && (LM.h === cid || LM.a === cid) && LM.compId != null);
  const res = lr ? Math.sign((lr.h === cid ? 1 : -1) * (lr.M.gh - lr.M.ga)) : 0;
  condTeam(list, cid, new Set(dbBestXI(list).map(x => x.id)), res, 60);
}
// critiche (o difese) in pubblico: lo stress del gruppo cambia
function condStress(v) { const t = C_() && C_().team; if (t && t.roster) t.roster.forEach(x => x.str = Math.round(clamp(strOf(x) + v, 0, 100) * 10) / 10); }

/* ---------- le altre squadre: stanchezza e stress di squadra (tutte le modalità) ----------
   Ogni club ha una stanchezza (cf) che sale a ogni partita (campionato e coppe) e cala ogni settimana, e uno
   stress (cs) che sale con le sconfitte e cala con le vittorie. Pesano sulla forza della squadra in partita:
   chi gioca coppa e campionato arriva più stanco, chi perde di fila è più teso. */
function clubWk() { return S.season * 60 + S.week; }
function clubCond(id) {
  const c = typeof id === 'number' ? S.clubs[id] : null; if (!c) return { f: 0, s: 0 };
  const w = clubWk();
  return { f: (c.cf || 0) * Math.pow(0.4, Math.max(0, w - (c.cfW || w))), s: (c.cs || 0) * Math.pow(0.85, Math.max(0, w - (c.csW || w))) };   // recupero settimana per settimana
}
function clubCondMod(id) { const k = clubCond(id); return -Math.max(0, k.f - 25) * 0.05 - Math.max(0, k.s - 40) * 0.04; }
function clubPlayed(id, gf, ga) {
  const c = typeof id === 'number' ? S.clubs[id] : null; if (!c) return;
  const k = clubCond(id), w = clubWk();
  c.cf = Math.round(Math.min(100, k.f + 18)); c.cfW = w;
  c.cs = Math.round(clamp(k.s + (gf < ga ? 8 : gf === ga ? 2 : -6), 0, 100)); c.csW = w;
}
function clubCondTxt(id) {
  const k = clubCond(id), f = Math.round(100 - k.f);
  return `condizione ${f}%${k.s >= 55 ? ', squadra tesa' : k.s <= 15 ? ', squadra serena' : ''}`;
}
