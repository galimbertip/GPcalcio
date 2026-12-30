/* V.0.68.0 — La ragnatela: le scelte si parlano.
   Ogni decisione lascia un fatto in un registro unico (S.web.f). Il registro lo leggono tutti:
   - ogni imprevisto risolto viene pesato da solo: cosa ha guadagnato e cosa ha perso fra famiglia, lavoro, amici, soldi e serenità;
   - chi mette troppe volte il lavoro davanti alla famiglia (o il contrario) se lo sente dire, e la promessa che fai si controlla;
   - le squadre si ricordano come te ne sei andato: bandiera o mordi e fuggi, ti accolgono di conseguenza quando torni;
   - anni dopo il passato torna: un figlio che ricorda le partite saltate, un vecchio club che ti invita, una curva che non dimentica;
   - in Carriera la scheda «Cosa resta delle tue scelte» mostra il bilancio. */
function WEB() { return S.web || (S.web = { f: [], cd: {}, cur: undefined, since: 0 }); }
function webAdd(t, o) { const W = WEB(), f = Object.assign({ t, at: bondNow(), s: S.season, w: S.week }, o || {}); W.f.unshift(f); if (W.f.length > 300) W.f.length = 300; return f; }
function webCount(t, weeks, pred) { const now = bondNow(); return WEB().f.filter(f => f.t === t && now - f.at <= weeks && (!pred || pred(f))).length; }
function webCd(k, w) { const W = WEB(), now = bondNow(); if (W.cd[k] && now - W.cd[k] < w) return false; W.cd[k] = now; return true; }
function webWho() { return vitaWho(); }

/* ——— 1) ogni scelta pesata: istantanea prima e dopo ——— */
function webAvg(a) { return a.length ? a.reduce((p, q) => p + q, 0) / a.length : null; }
function webSnap() {
  const v = S.vita, who = webWho(), p = S.player, o = {};
  if (v) {
    const fam = []; if (v.partner) fam.push(v.partner.v);
    (v.figli || []).forEach(f => fam.push(kidV(f)));
    const g = v.fam && v.fam.gen ? v.fam.gen.map(x => x.v) : []; if (g.length) fam.push(webAvg(g));
    o.fam = (fam.length ? fam.reduce((a, b) => a + b, 0) : 0) + (v.ser || 0) * 0.5;   // la famiglia e la tua serenità
    o.ami = v.amici && v.amici.length ? webAvg(v.amici.map(a => a.v)) * v.amici.length / 3 : 0;
    o.ser = v.ser || 0;
  }
  o.lav = who === 'player' ? (p.fid || 0) + (p.rep || 0) * 0.5 + (p.sp || 0) * 0.5 : who === 'coach' ? (S.coach && S.coach.board ? S.coach.board.conf : 0) : (S.exec && S.exec.board ? S.exec.board.conf : 0);
  o.money = p ? p.money || 0 : 0;
  return o;
}
const WEB_SKIP = /^(fe_|web_)/;   // le feste e i messaggi della ragnatela si pesano da soli
{ const _re = resolveEvent; resolveEvent = function (id, i, auto) {
    const m = S.msgs.find(z => z.id === id), open = m && m.type === 'event' && m.state === 'open', a = open ? webSnap() : null;
    const r = _re.apply(this, arguments);
    if (open && m.state === 'done') try { webJudge(m, a, webSnap(), !!auto); } catch (x) { console.error(x); }
    return r; }; }
function webJudge(m, a, b, auto) {
  const d = { fam: (b.fam || 0) - (a.fam || 0), ami: (b.ami || 0) - (a.ami || 0), lav: (b.lav || 0) - (a.lav || 0), money: (b.money || 0) - (a.money || 0) };
  const cid = typeof myClubNow === 'function' ? myClubNow() : null, base = { ev: m.ev, cid, ttl: m.title };
  if (/^web_/.test(m.ev)) return;
  if (auto) webAdd('silenzio', base);   // non hai risposto: anche questo si nota
  // il tempo è uno solo: una scelta che fa bene al lavoro è tempo tolto alla vita fuori, e viceversa
  if (d.lav >= 1 && d.fam <= -1) webAdd('lav>fam', base);
  else if (d.fam >= 1 && d.lav <= -1) webAdd('fam>lav', base);
  else if (d.lav >= 1 && d.fam + d.ami <= 0.5) webAdd('lav', base);
  else if ((d.fam >= 1 || d.ami >= 1) && d.lav <= 0.5) webAdd('fam', base);
  if (d.fam <= -5) webAdd('fam-', base);
  if (d.money <= -2000) webAdd('spesa', Object.assign({ x: -d.money }, base));
}
function webScore(weeks, since) { const now = bondNow(), F = WEB().f.filter(f => now - f.at <= weeks && (since == null || f.at > since)), c = t => F.filter(f => f.t === t).length;
  return { L: c('lav') + 2 * c('lav>fam'), F: c('fam') + 2 * c('fam>lav') }; }
// le promesse si controllano dopo qualche settimana
function webPromWeek() {
  const W = WEB(), now = bondNow(), v = S.vita;
  W.f.filter(f => (f.t === 'promessa' || f.t === 'promessaLav') && !f.done).forEach(pr => {
    const sc = webScore(99, pr.at), age = now - pr.at;
    if (pr.t === 'promessa' && v && v.partner) {
      if (sc.L >= 4 && sc.F <= 1) { pr.done = 1; pr.rotta = 1; v.partner.v = clamp(v.partner.v - 8, 0, 100); v.ser = clamp(v.ser - 4, 0, 100); addMsg(v.partner.n, 'Me l\'avevi promesso', `${v.partner.n}: «Avevi detto che saresti stato più presente. Sono passate ${age} settimane e non è cambiato niente.» (rapporto -8, serenità -4)`); }
      else if (age >= 16) { pr.done = 1; if (sc.F >= 2) { pr.ok = 1; v.partner.v = clamp(v.partner.v + 5, 0, 100); addMsg(v.partner.n, 'Lo vedo che ci sei', `${v.partner.n}: «Te lo devo dire: in questi mesi ci sei stato davvero. Grazie.» (rapporto +5)`); } }
    }
    if (pr.t === 'promessaLav') {
      if (webWho() === 'player' && ageNow() < 16) { pr.done = 1; return; }
      // V.0.156.0: la promessa vale per chi l'ha ricevuta: se cambi squadra o resti senza, non te ne parla più nessuno
      const sc0 = socClub(), cl = sc0 ? sc0.id : null; if (pr.cl == null) pr.cl = cl; if (cl == null || pr.cl !== cl || (webWho() === 'player' && !myMister())) { pr.done = 1; return; }
      const who = webWho(), up = n => { if (who === 'player') S.player.fid = clamp((S.player.fid || 0) + n, 0, 100); else if (who === 'coach' && S.coach.board) S.coach.board.conf = clamp(S.coach.board.conf + n, 0, 100); else if (S.exec && S.exec.board) S.exec.board.conf = clamp(S.exec.board.conf + n, 0, 100); };
      if (sc.F >= 4 && sc.L <= 1) { pr.done = 1; pr.rotta = 1; up(-5); addMsg(who === 'player' ? 'Il mister' : 'Il presidente', 'Parole e fatti', `«Mi avevi detto che tornavi al cento per cento. Non l'ho visto.» (${who === 'player' ? 'fiducia del mister' : 'fiducia della società'} -5)`); }
      else if (age >= 16) { pr.done = 1; if (sc.L >= 2) { pr.ok = 1; up(3); addMsg(who === 'player' ? 'Il mister' : 'Il presidente', 'Parola mantenuta', `«Hai fatto quello che avevi detto. Lo apprezzo.» (${who === 'player' ? 'fiducia del mister' : 'fiducia della società'} +3)`); } }
    }
  });
}
// quando trovi l'equilibrio, si vede
function webBalWeek() { const sc = webScore(30), v = S.vita; if (sc.L >= 4 && sc.F >= 4 && Math.abs(sc.L - sc.F) <= 2 && v && webCd('bal', 40)) { v.ser = clamp(v.ser + 4, 0, 100); webAdd('equilibrio', {});
  addMsg('Vita', 'Un equilibrio che regge', `Nelle ultime settimane hai tenuto insieme ${vitaWork() ? 'il lavoro' : 'i tuoi impegni'} e la vita fuori: nessuno si lamenta, e tu dormi meglio. (serenità +4)`); } }

/* ——— 2) i conti con la famiglia e con il lavoro ——— */
EVENTS.push(
  { k: 'web_fam', from: (c, d) => d.n, when: () => false, once: 99,
    t: () => 'Ci sei solo per la squadra?',
    b: (c, d) => `${d.n}: «Ultimamente scegli sempre il lavoro. ${d.list ? 'Ho fatto il conto: ' + d.list + '. ' : ''}${d.kids ? 'I bambini me lo chiedono, dov\'è papà. ' : ''}Non ti chiedo di mollare tutto, ti chiedo di esserci.»`,
    o: [['Hai ragione: da adesso ci sono di più', (c, m) => { webAdd('promessa', {}); return vitaFx({ v: 4, ser: 2, _r: '«Vediamo.» Ti ha creduto a metà: adesso tocca a te.' }); }],
        ['È il mio lavoro, lo sapevi', (c, m) => { webAdd('lav>fam', { x: 6, ev: 'web_fam' }); return vitaFx({ v: -7, ser: -4, _r: 'Silenzio a cena per tre giorni. Il messaggio è arrivato, il tuo e il suo.' }); }],
        ['Portiamo la famiglia dentro: una cena con la squadra, le partite insieme', (c, m) => { webAdd('fam', { ttl: 'la famiglia allo stadio' }); return vitaFx({ v: 3, ser: 1, money: -150, _r: 'Allo stadio in tribuna, la cena di squadra con le famiglie: non risolve tutto, ma è un ponte.' }); }]] },
  { k: 'web_lav', from: (c, d) => d.from, when: () => false, once: 99,
    t: () => 'La testa è altrove?',
    b: (c, d) => `${d.from}: «Nelle ultime settimane hai messo spesso altro davanti al lavoro. Va bene la famiglia, la capisco, ma qui si nota. ${d.who === 'player' ? 'Il gruppo ha bisogno di te tutto.' : d.who === 'coach' ? 'La squadra deve sentire che il mister c\'è.' : 'Le decisioni non aspettano.'}»`,
    o: [['Avete ragione: torno al cento per cento', (c, m) => { webAdd('promessaLav', {}); return vitaFx({ fid: 3, conf: 3, morale: -1, ser: -2, _r: 'Una stretta di mano. La promessa adesso pesa anche di là.' }); }],
        ['La famiglia viene prima, e rendo lo stesso', (c, m) => { webAdd('fam>lav', { x: 4, ev: 'web_lav' }); return vitaFx({ fid: -4, conf: -4, ser: 3, v: 2, _r: 'Ti guardano un po\' storto. Adesso conta solo il campo: se i risultati arrivano, nessuno dirà più niente.' }); }],
        ['Spiego cosa sta succedendo a casa', (c, m) => vitaFx({ fid: 1, conf: 1, ser: 1, _r: 'Ti ascoltano davvero. «Se serve qualche giorno, chiedilo prima.»' })]] }
);
function webLabel(f) { return '«' + (f.ttl || '').replace(/[.?!:]+$/, '') + '»'; }
function webFamWeek() {
  const v = S.vita; if (!v || !v.partner || v.partner.dist || ageNow() < 18) return;
  const sc = webScore(30); if (sc.L < 6 || sc.L < sc.F * 2 + 2 || vitaOpen() || !webCd('fam', 26)) return;
  const L = WEB().f.filter(f => (f.t === 'lav>fam' || f.t === 'lav') && bondNow() - f.at <= 30 && f.ttl).slice(0, 3).map(webLabel);
  spawnEvent(EVENTS.find(e => e.k === 'web_fam'), { n: v.partner.n, list: L.join(', '), kids: (v.figli || []).some(f => vitaAge(f.b) >= 3 && vitaAge(f.b) <= 14) });
}
function webLavWeek() {
  if (webWho() === 'player' && ageNow() < 16) return;   // V.0.158.0: a un bambino il mister non parla di lavoro
  if (!vitaWork()) return; const sc = webScore(30); if (sc.F < 6 || sc.F < sc.L * 2 + 2 || vitaOpen() || !webCd('lav', 26)) return;
  const who = webWho(), from = who === 'player' ? 'Il mister' : who === 'coach' ? (S.coach.ct ? 'Il presidente federale' : 'Il presidente') : 'Il presidente';
  const L = WEB().f.filter(f => (f.t === 'fam>lav' || f.t === 'fam') && bondNow() - f.at <= 30 && f.ttl).slice(0, 3).map(webLabel);
  spawnEvent(EVENTS.find(e => e.k === 'web_lav'), { from, who, list: L.join(', ') });
}

/* ——— 3) le squadre si ricordano come te ne sei andato ——— */
function webClubWeek() {
  const W = WEB(), cid = typeof myClubNow === 'function' ? myClubNow() : null, now = bondNow();
  if (W.cur === undefined) { W.cur = cid; W.since = now; return; }
  if (cid === W.cur) return;
  const old = W.cur, ten = (now - (W.since || now)) / 52, who = webWho();
  if (old != null && club(old)) {
    const t = ten >= 4 ? 'bandiera' : ten < 1 && cid != null ? 'mordi' : 'addio';   // mordi e fuggi solo se sei passato subito a un altro club
    const kid = who === 'player' && typeof ageNow === 'function' && ageNow() < 17;   // V.0.83.0: da bambino o da ragazzo cambiare squadra è normale: nessun rancore
    if (!kid || t === 'bandiera') webAdd(t, { cid: old, x: Math.round(ten * 10) / 10, who, ttl: club(old).name });
    if (typeof lkAdd === 'function') lkAdd(old, t === 'bandiera' ? 8 : t === 'mordi' ? (kid ? 0 : -2) : 1, t === 'bandiera' ? 'ci hai passato ' + Math.round(ten) + ' anni' : '');
  }
  if (cid != null && club(cid)) {
    const back = W.f.filter(f => f.cid === cid && /^(bandiera|mordi|addio)$/.test(f.t)), x = club(cid);
    if (back.length) { const b = back[0], p = S.player, v = S.vita;
      if (b.t === 'bandiera') { if (v) v.ser = clamp(v.ser + 6, 0, 100); if (who === 'player') p.morale = clamp(p.morale + 8, 0, 100); else if (who === 'coach' && S.coach.board) S.coach.board.conf = clamp(S.coach.board.conf + 6, 0, 100);
        addMsg('Tifosi — ' + x.name, 'Bentornato a casa', `Al ${x.name} non ti hanno dimenticato: ${b.x} anni ${b.who === 'player' ? 'con questa maglia' : 'qui'}. Striscione in curva e applausi alla presentazione. (serenità +6${who === 'player' ? ', morale +8' : who === 'coach' ? ', fiducia della società +6' : ''})`); }
      else if (b.t === 'mordi') { if (v) v.ser = clamp(v.ser - 3, 0, 100); if (who === 'player') p.morale = clamp(p.morale - 4, 0, 100);
        addMsg('Tifosi — ' + x.name, 'La curva non ha dimenticato', `L'ultima volta qui sei durato meno di una stagione e te ne sei andato appena hai potuto. Alla presentazione qualche fischio: dovrai conquistarli. (serenità -3${who === 'player' ? ', morale -4' : ''})`); }
      else addMsg('Tifosi — ' + x.name, 'Una faccia conosciuta', `Al ${x.name} ti conoscono già: ${b.who === 'player' ? 'ci avevi giocato' : 'c\'eri già stato'}. Accoglienza tranquilla, nessuno deve presentarti a nessuno.`);
    }
  }
  W.cur = cid; W.since = now;
}

/* ——— 4) anni dopo, il passato torna ——— */
function webBackWeek() {
  const W = WEB(), now = bondNow(); if (!webCd('back', 20) || R() > 0.5) { return; }
  const young = webWho() === 'player' && typeof ageNow === 'function' && ageNow() < 18;
  const old = W.f.filter(f => !f.back && now - f.at >= 78 && /^(lav>fam|fam>lav|bandiera|mordi)$/.test(f.t) && !(young && f.cid != null) && !(f.t === 'mordi' && typeof ageNow === 'function' && webWho() === 'player' && ageNow() - (now - f.at) / 52 < 17));
  if (!old.length) return; const f = pick(old), v = S.vita; f.back = 1;
  const yrs = Math.round((now - f.at) / 52);
  if ((f.t === 'lav>fam' || f.t === 'fam>lav') && v) {
    const k = (v.figli || []).filter(x => vitaAge(x.b) >= 8 && vitaAge(x.b) - yrs >= 3); if (!k.length) return; const kid = pick(k);
    if (f.t === 'lav>fam') { kid.v = clamp(kidV(kid) - 5, 0, 100); addMsg(kid.n, 'Te lo ricordi?', `${kid.n}: «Ti ricordi ${yrs} anni fa? ${f.ttl ? '«' + f.ttl + '».' : ''} Tu avevi scelto il lavoro. Io me lo ricordo.» Lo dice ridendo, ma non troppo. (rapporto con ${kid.n} -5)`); }
    else { kid.v = clamp(kidV(kid) + 5, 0, 100); addMsg(kid.n, 'Un ricordo che conta', `${kid.n}: «Ti ricordi ${yrs} anni fa? Quella volta che hai lasciato perdere tutto per stare con noi. Ci penso spesso.» (rapporto con ${kid.n} +5)`); }
    return;
  }
  if (f.cid != null && club(f.cid)) { const x = club(f.cid);
    if (f.t === 'bandiera') { if (typeof lkAdd === 'function') lkAdd(f.cid, 4); if (v) v.ser = clamp(v.ser + 3, 0, 100); if (S.player) S.player.rep = clamp((S.player.rep || 0) + 1, 0, 100);
      addMsg(x.name, 'Un invito dal passato', `Il ${x.name} festeggia una ricorrenza e ti vuole in tribuna d'onore: per loro sei ancora uno di casa. (serenità +3, reputazione +1)`); }
    else { if (typeof lkAdd === 'function') lkAdd(f.cid, -3); addMsg('Stampa — ' + x.name, 'Il passato che non passa', `Sul giornale di ${x.city || 'casa loro'} tornano a parlare di te: l'addio di ${yrs} anni fa al ${x.name} brucia ancora. Un tifoso storico: «Se ne andò alla prima occasione.»`); }
  }
}
{ const _vw = vitaWeek; vitaWeek = function () { const r = _vw.apply(this, arguments); try { webClubWeek(); webPromWeek(); webFamWeek(); webLavWeek(); webBalWeek(); webBackWeek(); } catch (x) { console.error(x); } return r; }; }

/* ——— 5) in Carriera: cosa resta delle tue scelte ——— */
const WEB_T = { 'lav>fam': 'Il lavoro prima della famiglia', 'fam>lav': 'La famiglia prima del lavoro', lav: 'Tempo per il lavoro', fam: 'Tempo per la famiglia e gli amici', equilibrio: 'Un equilibrio che regge', 'fam-': 'Un colpo alla famiglia', silenzio: 'Non hai risposto', promessa: 'Una promessa a casa', promessaLav: 'Una promessa sul lavoro', bandiera: 'Bandiera', mordi: 'Mordi e fuggi', addio: 'Un addio', spesa: 'Una spesa importante' };
function webHTML() {
  const W = WEB(), F = W.f.filter(f => WEB_T[f.t]); if (!F.length) return '';
  const c = t => F.filter(f => f.t === t).length, lf = c('lav') + 2 * c('lav>fam'), fl = c('fam') + 2 * c('fam>lav'), tot = lf + fl || 1, pc = Math.round(fl / tot * 100);
  const cl = {}; F.filter(f => /^(bandiera|mordi|addio)$/.test(f.t)).forEach(f => { cl[f.cid] = cl[f.cid] || f; });
  return `<div class="card" style="grid-column:1/-1"><h3>Cosa resta delle tue scelte</h3>
    <p style="margin:4px 0">Lavoro <span style="width:180px;height:10px;display:inline-flex;vertical-align:middle;border-radius:5px;overflow:hidden;margin:0 6px"><i style="width:${100 - pc}%;background:#8b7cf6"></i><i style="width:${pc}%;background:var(--ok)"></i></span> Famiglia e amici <span class="mute">(scelte per il lavoro ${lf}, per la vita fuori ${fl})</span></p>
    ${Object.keys(cl).length ? `<p style="margin:4px 0"><b>Come ti ricordano:</b> ${Object.values(cl).map(f => `${esc(club(f.cid) ? club(f.cid).name : f.ttl)} — ${WEB_T[f.t].toLowerCase()}${f.x ? ' (' + f.x + ' anni)' : ''}`).join(' · ')}</p>` : ''}
    <table class="stack"><tr><th>Quando</th><th>Cosa</th><th>Da dove</th></tr>${F.filter(f => f.t !== 'lav' && f.t !== 'fam').slice(0, 10).map(f => `<tr><td class="mute">${typeof seasonLabel === 'function' ? seasonLabel(f.s) : f.s}, sett. ${f.w}</td><td>${WEB_T[f.t]}${f.rotta ? ' <span class="bad-t">(rotta)</span>' : ''}</td><td>${esc(f.ttl || '')}</td></tr>`).join('')}</table>
    <p class="mute" style="font-size:.8rem">Ogni scelta lascia un segno: chi è a casa, chi è al lavoro e le squadre dove sei passato se lo ricordano, anche anni dopo.</p></div>`;
}
{ const _bh = bondsHTML; bondsHTML = function () { return _bh.apply(this, arguments) + webHTML(); }; }
