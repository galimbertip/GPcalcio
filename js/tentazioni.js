/* GPverse · Novanta — tentazioni e crisi (V.0.150.0): in una relazione può arrivare qualcuno, oppure una domanda su sé stessi.
   Solo fra adulti, con discrezione, in tutte le modalità. Un segreto (v.tra) o un dubbio taciuto (v.cri) toglie testa al lavoro: morale, condizione, fiducia;
   se sei conosciuto può finire sui giornali, e ci va di mezzo la reputazione. v.flt = messaggi con qualcuno, in attesa di sviluppi. */
'use strict';
const TN_CHI = { f: 'le donne', m: 'gli uomini' };
function tnOk() { const v = V(), pa = v.partner; return !!pa && !pa.fq && ageNow() >= 18 && naEta(pa, pa.since) >= 18 && !(vitaWho() === 'player' && S.player.status === 'retired'); }
function tnWho() { const v = V(), c0 = v.cerca; if (v.cri) v.cerca = v.cri.to; try { return lgWho(); } finally { v.cerca = c0; } }
function tnRep(d) {   // reputazione e fiducia di chi ti dà lavoro; torna il testo dell'effetto
  const w = vitaWho(), o = w === 'player' ? S.player : w === 'coach' ? S.coach : S.exec; if (!o) return '';
  const r0 = o.rep || 0; o.rep = clamp(r0 + d, 0, 100);
  if (w === 'player') S.player.fid = clamp((S.player.fid || 0) + d, 0, 100); else if (o.board && o.board.conf != null) o.board.conf = clamp(o.board.conf + d, 0, 100);
  if (typeof socCur === 'function') socCur(d);
  const k = Math.round(o.rep - r0); return k ? ` Reputazione ${k > 0 ? '+' : ''}${k}.` : '';
}
function tnNoto() { const w = vitaWho(), o = w === 'player' ? S.player : w === 'coach' ? S.coach : S.exec; return !!o && (o.rep || 0) >= 18 && (w === 'player' ? S.player.status === 'senior' && !!myClub() : !!o.job); }
function tnCapo() { const w = vitaWho(); if (w === 'player') return myClub() && S.player.status === 'senior' ? 'Mister ' + misterName() : null; const j = w === 'coach' ? S.coach.job : S.exec && S.exec.job; return j && j.role !== 'pres' ? 'Presidente — ' + club(j.clubId).name : null; }
function tnTra(d) { const v = V(), pa = v.partner; if (pa) v.tra = { n: d.n, g: d.g, at: bondNow(), p: pa.n }; v.flt = null; }
function tnLascia() { const n = V().partner ? V().partner.n : ''; lgBreak('or'); return n; }
function tnCambia(k) { const v = V(); v.cerca = k; v.orH = (v.orH || []).concat([{ s: S.season, k }]); v.cri = null; }
const tnDef = (c, d) => { const pa = V().partner; return tnOk() ? Object.assign(d, tnWho(), { pn: pa.n }) : null; };
EVENTS.push(
  { k: 'tn_chat', from: 'Vita', once: 999, when: () => false, def: 1, prep: tnDef,
    t: 'Un messaggio, la sera', b: (c, d) => `${d.n}, ${d.eta} anni, ${d.job}: vi siete conosciuti a una cena e da allora ogni tanto ti scrive. Stasera il messaggio è diverso: «Non riesco a smettere di pensare a quella sera». ${d.pn} è nella stanza accanto.`,
    o: [['Rispondo', (c, m) => { V().flt = { n: m.data.n, g: m.data.g, eta: m.data.eta, job: m.data.job, at: bondNow() }; return vitaFx({ ser: 1, _r: 'Un messaggio, poi dieci. Metti il telefono in silenzioso, e ti accorgi che è la prima volta che lo fai.' }); }],
        ['Non rispondo', () => vitaFx({ ser: 1, _r: 'Appoggi il telefono a faccia in giù e torni di là. Domani non ci penserai più.' })],
        ['Scrivo che amo un\'altra persona', (c, m) => vitaFx({ v: 3, ser: 2, _r: `«Scusa, non avrei dovuto.» Finisce lì. Quella sera abbracci ${m.data.pn} un po' più forte.` })]] },
  { k: 'tn_chat2', from: 'Vita', once: 999, when: () => false, def: 1,
    prep: (c, d) => { const v = V(); return tnOk() && v.flt ? Object.assign(d, v.flt, { pn: v.partner.n }) : null; },
    t: 'Vediamoci', b: (c, d) => `Con ${d.n} vi scrivete da settimane. Adesso ti chiede di vedervi, da soli. Sai benissimo che non sarebbe solo un caffè, e che ${d.pn} non sa nulla.`,
    o: [['Ci vado', (c, m) => { tnTra(m.data); return vitaFx({ ser: -7, _r: 'Torni a casa a notte fonda, con una scusa preparata in macchina. Ti hanno creduto. È questo che pesa di più.' }); }],
        ['Basta: cancello il numero', () => { V().flt = null; return vitaFx({ ser: 2, _r: 'Un tocco sullo schermo e la conversazione non c\'è più. Respiri.' }); }],
        ['Lo racconto a casa', (c, m) => { V().flt = null; return R() < 0.5 ? vitaFx({ v: 4, ser: 3, _r: `${m.data.pn} si arrabbia, poi ti chiede che cosa ti mancava. Era da tanto che non parlavate così.` }) : vitaFx({ v: -10, ser: -4, _r: `«Settimane? Per settimane?» ${m.data.pn} ${V().partner && V().partner.conv ? 'dorme sul divano' : 'se ne va senza salutare'}. Non è successo niente, ma a volte non basta.` }); }]] },
  { k: 'tn_lavoro', from: 'Vita', once: 999, when: () => false, def: 1, prep: (c, d) => vitaWork() ? tnDef(c, d) : null,
    t: 'Sempre l\'ultima macchina nel parcheggio', b: (c, d) => `Da quando ${d.n} lavora in società vi trovate spesso a parlare, dopo che gli altri sono andati via. Stasera, davanti alla macchina, nessuno dei due saluta per primo. A casa c'è ${d.pn}.`,
    o: [['Resto ancora un po\'', (c, m) => { tnTra(m.data); return vitaFx({ ser: -7, _r: 'Il giorno dopo, al campo, fate finta di niente tutti e due. Un magazziniere vi ha visti, forse.' }); }],
        ['Saluto e metto in moto', () => vitaFx({ ser: 1, _r: 'Dallo specchietto vedi la luce del parcheggio spegnersi. Era la cosa giusta.' })],
        ['Meglio parlarci chiaro: solo colleghi', (c, m) => vitaFx({ ser: 2, _r: `${m.data.n} annuisce, un po' in imbarazzo. Da domani si torna a parlare di lavoro.` })]] },
  { k: 'tn_ex', from: 'Vita', once: 999, when: () => false, def: 1,
    prep: (c, d) => { const v = V(); if (!tnOk()) return null; const L = (v.ex || []).filter(x => x.g && !x.rg && !x.nt && x.eta && lgAge(x) >= 18 && (x.v || 0) >= 45 && x.n !== v.partner.n && (v.cerca === 'b' || v.cerca === x.g)); if (!L.length) return null; const x = pick(L); return Object.assign(d, { n: x.n, g: x.g, pn: v.partner.n }); },
    t: 'Chi si rivede', b: (c, d) => `Incontri ${d.n} per caso, dopo tanto tempo. Un aperitivo, i ricordi, e quella confidenza che non se n'è mai andata. «E se avessimo sbagliato a lasciarci?» A casa ti aspetta ${d.pn}.`,
    o: [['Per una sera è come allora', (c, m) => { tnTra(m.data); return vitaFx({ ser: -7, _r: 'Per qualche ora non è passato neanche un giorno. Poi guardi l\'orologio, e ne sono passati tanti.' }); }],
        ['È stato bello, ma è passato', () => vitaFx({ ser: 2, _r: 'Vi abbracciate e ognuno va dalla sua parte. Certe storie sono belle perché sono finite bene.' })],
        ['Vado via subito', () => vitaFx({ _r: 'Lasci i soldi sul tavolo e una scusa. In macchina ti batte il cuore, e non sai se è paura o nostalgia.' })]] },
  { k: 'tn_notte', from: 'Vita', once: 999, when: () => false, def: 1, prep: (c, d) => vitaWho() === 'player' && S.player.status === 'senior' && c.matchSoon && !S.player.injury && ageNow() >= 18 ? Object.assign(d, { x: 1 }) : null,
    t: 'I compagni escono', b: () => 'Mancano tre giorni alla partita. Nel gruppo dei più scatenati gira un messaggio: tavolo prenotato in un locale, si torna «presto». Nessuno, fra quelli che scrivono, è mai tornato presto.',
    o: [['Vado', () => { S.player.sp = clamp((S.player.sp || 50) + 4, 0, 100); if (R() < 0.3) { const t = tnRep(-3); return vitaFx({ ser: 1, cond: -10, _r: `Alle quattro siete ancora lì, e qualcuno vi filma. La mattina il video è sul telefono del mister.${t}` }); } return vitaFx({ ser: 4, cond: -8, _r: 'Una gran serata, e un allenamento con le gambe di legno. Il gruppo però ti sente uno dei suoi.' }); }],
        ['Un\'ora e poi a letto', () => { S.player.sp = clamp((S.player.sp || 50) + 1, 0, 100); return vitaFx({ ser: 2, cond: -2, _r: 'Alle undici e mezza sei già in taxi. Ti prendono in giro, ma con affetto.' }); }],
        ['Stasera no', () => vitaFx({ cond: 1, _r: 'Cena leggera e luce spenta alle undici. Domenica si vedrà la differenza.' })]] },
  { k: 'tn_foto', from: 'Sala stampa', once: 999, when: () => false, def: 1,
    prep: (c, d) => { const v = V(); return tnOk() && v.tra && v.tra.p === v.partner.n ? Object.assign(d, { n: v.tra.n, pn: v.partner.n }) : null; },
    t: 'Domani esce una foto', b: (c, d) => `«Ti avviso prima che tu lo legga: un sito ha una foto tua con ${d.n}, di sera, e non lascia molti dubbi. Domani è ovunque. Vuoi dire qualcosa?» ${d.pn} non sa ancora niente.`,
    o: [['Ne parlo a casa prima che esca', (c, m) => { const v = V(), pa = v.partner, t = tnRep(-2); if (!pa) return vitaFx({ _r: t }); v.tra = null; if (R() < clamp(0.2 + (pa.v - 40) / 95, 0.1, 0.7)) { affTp(pa, 'Un tradimento, e il perdono'); return vitaFx({ v: -26, ser: -8, _r: `Meglio da te che da un titolo. ${m.data.pn} piange, si chiude in camera, ma il giorno dopo c'è ancora.${t}` }); } lgBreak('tra'); return vitaFx({ ser: -16, _r: `${m.data.pn} ti ascolta fino alla fine, poi fa la valigia. Quando la foto esce, casa è già vuota.${t}` }); }],
        ['Nessun commento', () => { const v = V(); if (v.tra) v.tra.pub = 1; return vitaFx({ ser: -6, _r: `Il silenzio non ferma niente: la foto fa il giro dei social e dello stadio.${tnRep(-4)}` }); }],
        ['Smentisco tutto', () => { const v = V(), ok = R() < 0.35; if (v.tra) { v.tra.neg = 1; if (!ok) v.tra.pub = 1; } return ok ? vitaFx({ ser: -5, _r: 'La foto è mossa, la smentita secca: dopo tre giorni nessuno ne parla più. Tu sì, ogni notte.' }) : vitaFx({ ser: -9, _r: `Il giorno dopo esce una seconda foto, ed è nitidissima. Adesso sei anche un bugiardo.${tnRep(-7)}` }); }]] },
  { k: 'tn_crisi', from: 'Vita', once: 999, when: () => false, def: 3,
    prep: (c, d) => { const v = V(); if (!tnOk() || !TN_CHI[v.partner.g]) return null; const to = v.partner.g === 'f' ? 'm' : 'f'; return Object.assign(d, { pn: v.partner.n, g: v.partner.g, to, b: v.cerca === 'b' ? 1 : 0, z: v.cri ? 1 : 0 }); },
    t: (c, d) => d.z ? 'Non passa' : 'Una domanda che non ti lascia', b: (c, d) => d.z ? `Hai provato a non pensarci, ma ogni giorno è un po' più difficile: guardi ${TN_CHI[d.to]}, e ti chiedi chi sei davvero. ${d.pn} se n'è accort${lgG(d.g)}: «Sei qui, ma non ci sei.»` : `Vuoi bene a ${d.pn}, e questo lo sai. Ma da settimane ti accorgi di guardare ${TN_CHI[d.to]} con altri occhi, e la notte ci pensi. È una fase, o è una parte di te che non avevi mai ascoltato?`,
    o: [[(c, d) => `Ne parlo con ${d.pn}`, (c, m) => { const v = V(), pa = v.partner; if (!pa) return vitaFx({}); if (R() < clamp(0.3 + (pa.v - 45) / 80, 0.15, 0.85)) { tnCambia('b'); affTp(pa, 'Ti sei confidato, ed è rimast' + lgG(pa.g)); return vitaFx({ v: -4, ser: 8, _r: `Le parole escono piano. ${pa.n} resta in silenzio, poi ti prende la mano: «Grazie per avermelo detto. Io sono qui, se ci sei tu.» Ti piacciono le donne e gli uomini, e ami ${pa.n}.` }); } tnCambia('b'); const n = tnLascia(); return vitaFx({ ser: -9, _r: `${n} ti ascolta e non si arrabbia. «Non posso essere la risposta a questa domanda.» Vi lasciate in lacrime, senza rancore.` }); }],
        ['Ho bisogno di capire chi sono, senza mentire a nessuno', (c, m) => { const n = tnLascia(); tnCambia(m.data.to); return vitaFx({ ser: -8, _r: `Dirlo a ${n} è la cosa più difficile che tu abbia fatto. Adesso c'è un appartamento silenzioso, e per la prima volta nessuna bugia. Da qui in poi cercherai ${TN_CHI[m.data.to]}.` }); }],
        ['Ci ho riflettuto: è stato solo un momento', () => { V().cri = null; return vitaFx({ ser: 2, v: 2, _r: 'Una domanda onesta, e una risposta onesta. Torni a guardare chi hai accanto.' }); }],
        ['Per ora lo tengo per me', (c, m) => { V().cri = { at: V().cri ? V().cri.at : bondNow(), to: m.data.to }; return vitaFx({ ser: -5, _r: 'Sorridi, cambi discorso, vai ad allenarti più del solito. Il pensiero viene con te.'.replace('ad allenarti', vitaWho() === 'player' ? 'ad allenarti' : 'al lavoro') }); }]] }
);
{ const e = EVENTS.find(z => z.k === 'lg_scop'); if (e) { const b0 = e.b; e.b = (c, d) => { const v = V(); return v.tra && v.tra.pub ? `La foto è sul telefono di ${d.pn}, e su quello di tutti gli altri. È sedut${lgG(v.partner.g)} al tavolo della cucina: «L'ho saputo da un sito. Da un sito.»` : b0(c, d); }; } }
/* ---------- ogni settimana ---------- */
function tnPeso() { const v = V(), now = bondNow(); return (v.tra && now - v.tra.at < 30 ? 1 : 0) + (v.cri && now - v.cri.at < 30 ? 1 : 0); }
function tnWeek() {
  const v = V(), now = bondNow(); if (S.tnW === now) return; S.tnW = now;
  if (!v.partner) { v.cri = null; v.flt = null; }
  const pa = v.partner, w = vitaWho(), k = tnPeso(), p = S.player;
  if (k) {   // la testa è altrove
    v.ser = clamp(v.ser - 0.5 * k, 0, 100);
    if (w === 'player') { p.morale = clamp(p.morale - 0.7 * k, 5, 100); if (R() < 0.25) p.cond = clamp(p.cond - 2, 30, 100); }
    else if (w === 'coach') { if (S.coach.team && S.coach.job) S.coach.team.morale = clamp(S.coach.team.morale - 0.3 * k, 10, 100); }
    else if (S.exec && S.exec.board && S.exec.board.conf != null) S.exec.board.conf = clamp(S.exec.board.conf - 0.25 * k, 0, 100);
    const da = now - Math.min(v.tra ? v.tra.at : now, v.cri ? v.cri.at : now), f = tnCapo();
    if (da >= 4 && f && (v.cd.tn_testa == null || now - v.cd.tn_testa > 40) && R() < 0.2) { v.cd.tn_testa = now; if (w === 'player') p.fid = clamp((p.fid || 0) - 2, 0, 100); addMsg(f, 'Dove hai la testa?', w === 'player' ? 'In allenamento arrivi sempre un attimo dopo. Non voglio sapere che cosa succede a casa, ma se hai bisogno di parlarne la porta è aperta. In campo mi servi intero.' : 'Ti vedo distante da qualche settimana. Se c\'è un problema, risolvilo: qui c\'è bisogno di te, tutto intero.'); }
  }
  if (vitaOpen() || ageNow() < 18) return;
  const ok = (x, n) => v.cd[x] == null || now - v.cd[x] >= n, go = (x, q) => R() < q && vitaSpawn(x, {});
  if (vitaWho() === 'player' && ok('tn_notte', 30) && go('tn_notte', ageNow() < 30 ? 0.03 : 0.01)) return;
  if (!tnOk()) return;
  if (v.tra) { if (v.tra.pub) { go('lg_scop', 0.9); return; } if (tnNoto() && !v.tra.neg && now - v.tra.at >= 2 && ok('tn_foto', 60) && go('tn_foto', 0.05)) return; return; }
  if (v.flt) { if (now - v.flt.at >= 3 && go('tn_chat2', 0.4)) return; if (now - v.flt.at > 20) v.flt = null; return; }
  if (v.cri && now - v.cri.at >= 6 && ok('tn_crisi', 8) && go('tn_crisi', 0.12)) return;
  const f = (pa.v < 45 ? 2.2 : pa.v < 62 ? 1.5 : 1) * (pa.dist ? 1.5 : 1) * (v.ser < 40 ? 1.3 : 1) * (v.cri ? 1.6 : 1) * (ageNow() > 50 ? 0.4 : 1);
  if (now - pa.since >= 20 && ['f', 'm', 'b'].includes(v.cerca) && ok('tn', 26) && R() < 0.02 * f) { for (const x of shuffle(['tn_chat', 'tn_lavoro', 'tn_ex', 'lg_tenta'])) if (vitaSpawn(x, {})) { v.cd.tn = now; return; } }
  if (!v.cri && v.cerca !== 'b' && now - pa.since >= 30 && ageNow() <= 60 && ok('tn_crisi', 260)) go('tn_crisi', 0.004 * (pa.v < 50 ? 2 : 1));
}
{ const _vw = vitaWeek; vitaWeek = function () { const r = _vw.apply(this, arguments); try { tnWeek(); } catch (e) { console.error(e); } return r; }; }
/* ---------- nella pagina Vita ---------- */
function tnBtnHTML() { return tnOk() ? '<button data-tn="or" class="ghost" style="margin-top:10px">Ho un dubbio su di me</button>' : ''; }
function tnRowHTML() {
  const v = V(); if (!v.partner) return ''; const k = tnPeso();
  return `<span>Ti interessano</span><span>${v.cerca === 'b' ? 'le donne e gli uomini' : TN_CHI[v.cerca] || '—'}</span>${k ? '<span>Pensieri</span><span class="bad-t">hai la testa altrove, e si vede anche sul lavoro</span>' : ''}`;
}
function tnDubbio() {
  if (!tnOk()) return 'Non adesso'; const v = V(); if (S.msgs.some(m => m.ev === 'tn_crisi' && m.state === 'open')) return 'Ci stai già pensando: guarda la Posta';
  if (v.cd.tn_crisi != null && bondNow() - v.cd.tn_crisi < 4) return 'Ci hai pensato da poco: datti qualche settimana';
  return vitaSpawn('tn_crisi', {}) ? 1 : 'Non adesso';
}
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('[data-tn]'); if (!b) return; const r = tnDubbio(); if (r === 1) { VIEW = 'posta'; SEL.msg = S.msgs[0].id; } else toast(r); saveLocal(); render(); });
