/* GP Calcio — stanchezza e stress dei giocatori (allenatore, V.0.16.2)
   Ogni giocatore ha due valori da 0 a 100:
   - stanchezza (fat): sale con le partite giocate (di più con due partite in settimana, per chi ha più anni e meno
     resistenza) e con i carichi di allenamento; scende con il riposo, le sedute di recupero e i giorni liberi.
   - stress (str): sale con le partite di fila, le sconfitte e le critiche in pubblico, e per un titolare che finisce
     in panchina; scende con le vittorie, il riposo e un buon clima nello spogliatoio.
   In campo conta il livello "di giornata": i giocatori stanchi o sotto pressione rendono meno, la formazione automatica
   li fa riposare, la stanchezza alta aumenta gli infortuni, lo stress di molti abbassa il morale. */

function fatOf(x) { return x.fat || 0; }
function strOf(x) { return x.str || 0; }
// livello di giornata: quanto rende oggi
function condOvr(x) { return x.ovr - Math.max(0, fatOf(x) - 35) * 0.065 - Math.max(0, strOf(x) - 45) * 0.05; }
function fatLab(f) { return f < 25 ? ['fresco', 'ok-t'] : f < 50 ? ['riposato', ''] : f < 72 ? ['stanco', 'warn-t'] : ['esausto', 'bad-t']; }
function strLab(s) { return s < 30 ? ['sereno', 'ok-t'] : s < 55 ? ['normale', ''] : s < 75 ? ['teso', 'warn-t'] : ['sotto pressione', 'bad-t']; }
function condBar(x) {
  const cond = Math.round(100 - fatOf(x));
  return `<span class="cbar" title="Condizione fisica ${cond}% · ${fatLab(fatOf(x))[0]}"><i style="width:${cond}%;background:${cond > 75 ? '#22c55e' : cond > 50 ? '#a3e635' : cond > 28 ? '#f59e0b' : '#ef4444'}"></i></span>`;
}
function condCells(x) {
  const s = Math.round(strOf(x)), sl = strLab(s);
  return `<td class="n" data-k="${Math.round(100 - fatOf(x))}">${condBar(x)}</td><td class="${sl[1]}" data-k="${s}" title="Stress ${s}/100">${sl[0]}</td>`;
}
// quanto ha giocato ognuno questa settimana (campionato, coppe, amichevoli), in partite intere
function condPlayed(t) {
  const cid = C_().job.clubId, mins = {};
  (S.weekMatches || []).filter(LM => LM.week === S.week && LM.season === S.season && (LM.h === cid || LM.a === cid)).forEach(LM => {
    const side = LM.h === cid ? 0 : 1, len = LM.M.len || 90;
    LM.T[side].forEach(q => {
      const h = q.hist && q.hist.length ? q.hist : [{ k: 0, id: q.id }];
      h.forEach((o, i) => { const id = String(o.id != null ? o.id : q.id).replace(/^o/, ''), from = o.k || 0, to = i + 1 < h.length ? h[i + 1].k : len; mins[id] = (mins[id] || 0) + Math.max(0, to - from) / len; });
    });
  });
  return mins;
}
function condWeek() {
  const co = C_(), j = co && co.job, t = co && co.team; if (!j || !t || !t.roster) return;
  const mins = condPlayed(t), vals = Object.values(mins), games = vals.length ? Math.max(1, Math.round(Math.max(...vals))) : 0;
  const lr = S.myRes[S.myRes.length - 1], res = lr && lr.week === S.week && lr.coach ? Math.sign(lr.gf - lr.ga) : 0;
  const sess = Object.values((t.plan && t.plan.d) || {}).flat().filter(Boolean), load = sess.length, rec = sess.filter(k => k === 'rec' || k === 'pis').length;
  const off = S.week > END_WEEK && S.week < 46;   // vacanze
  const xi = typeof tacXI === 'function' && jobFormat().n === 11 ? tacXI(t, false).filter(Boolean) : [], xiIds = new Set(xi.map(x => x.id));
  const tired = [], tense = [];
  t.roster.forEach(x => {
    const m = mins[x.id] || 0, at = typeof cmAt === 'function' ? cmAt(x) : null, res_ = at && at.res != null ? at.res : 12;
    let f = fatOf(x);
    f += m * (13 + Math.max(0, x.eta - 29) * 1.1 - (res_ - 12) * 0.5) * (games >= 2 ? 1.2 : 1) * (x.ruolo === 'P' ? 0.35 : 1);   // il portiere si stanca poco
    f += off ? 0 : load * 0.9;
    f -= off ? 30 : 19 + rec * 4 + Math.max(0, 6 - load / 2) * 1.5 + (m === 0 ? 6 : 0);
    x.fat = Math.round(clamp(f, 0, 100) * 10) / 10;
    let s = strOf(x);
    if (m > 0.5) s += 4 + (games >= 2 ? 3 : 0) + (res < 0 ? 7 : res > 0 ? -2 : 0);
    else if (!xiIds.has(x.id) && x.pres >= 4 && S.week <= END_WEEK) s += 2;      // titolare abituale lasciato fuori
    if (x.inj > 2) s += 2;
    s -= 2.5 + (t.morale > 70 ? 2 : 0) + (off ? 10 : 0);
    x.str = Math.round(clamp(s, 0, 100) * 10) / 10;
    if (xiIds.has(x.id) && x.fat >= 72) tired.push(x);
    if (x.str >= 75) tense.push(x);
  });
  if (tense.length >= 3) t.morale = clamp(t.morale - tense.length * 0.5, 10, 100);
  // il preparatore avvisa quando i titolari sono cotti (al massimo ogni tre settimane)
  if (j.role === 'capo' && (tired.length >= 2 || tense.length >= 2) && (co.condMsg || 0) < S.season * 60 + S.week - 2) {
    co.condMsg = S.season * 60 + S.week;
    addMsg('Preparatore atletico', tired.length >= 2 ? 'Turnover: alcuni titolari sono stanchi' : 'Qualcuno è sotto pressione',
      (tired.length ? `Stanchi: ${tired.map(x => x.cognome + ' (condizione ' + Math.round(100 - x.fat) + '%)').join(', ')}. Se giocano rendono meno e rischiano di farsi male: valuta di farli riposare.\n` : '') +
      (tense.length ? `Sotto pressione: ${tense.map(x => x.cognome).join(', ')}. Una partita di riposo o una vittoria aiutano.\n` : '') +
      '\nCondizione e stress di ognuno sono in Squadra e in Tattica; la formazione automatica ne tiene conto.');
  }
}
// critiche (o difese) in pubblico: lo stress del gruppo cambia
function condStress(v) { const t = C_() && C_().team; if (t && t.roster) t.roster.forEach(x => x.str = Math.round(clamp(strOf(x) + v, 0, 100) * 10) / 10); }
