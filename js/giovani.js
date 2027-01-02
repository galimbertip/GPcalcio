/* V.0.80.0 — Le persone della società e i momenti della squadra anche da calciatore, a ogni età.
   - Le persone della società (segretario, magazziniere, team manager o accompagnatore) entrano nella vita del calciatore
     con eventi pensati per lui, non per chi dirige: da bambino sono piccole storie raccontate in casa (senza scelte da
     grandi), da ragazzo e da adulto ci sono scelte da compagno di squadra. Prima arrivavano anche a un bambino di 5 anni
     gli stessi eventi del dirigente (il tesseramento sbagliato, la curva che chiede un incontro, la trasferta da gestire).
   - I momenti della squadra (tre sconfitte, quattro vittorie di fila) anche nelle giovanili, con eventi adatti all'età
     (la merenda e il gelato da piccoli, la chat di squadra da ragazzi, l'istruttore che vi porta a vedere la prima
     squadra), e con gli amici, in tutte le modalità: vengono a vederti quando va bene, ti tirano fuori di casa quando va male. */

function plAge() { return typeof ageNow === 'function' ? ageNow() : 20; }
function plMate() { const R0 = S.rosters && (S.rosters[S.player.status === 'senior' ? 'S' : 'Y'] || S.rosters.S), L = R0 && Array.isArray(R0.list) ? R0.list : Array.isArray(R0) ? R0 : []; const x = L.filter(z => !z.me && (z.cognome || z.n)).length ? pick(L.filter(z => !z.me && (z.cognome || z.n))) : null; return x ? (x.nome ? x.nome + ' ' : '') + (x.cognome || x.n) : pick(typeof VITA_NM !== 'undefined' ? VITA_NM : ['Luca']); }
function plParent() { try { const v = VF(), L = v.fam.gen.filter(x => x.id === 'pa' || x.id === 'ma'); return L.length ? pick(L) : null; } catch (x) { return null; } }

EVENTS.push(
  // da ragazzo (12-17)
  { k: 'po_seg_y', from: (c, d) => d.pn + ', segretario', when: () => false, t: 'Il cartellino non è arrivato', def: 0,
    b: (c, d) => `${d.pn} ti prende da parte, mortificato: il tuo cartellino non è stato rinnovato in tempo e domenica non puoi giocare. «Colpa mia, lo sistemo per la prossima.»`,
    o: [['«Succede. Vengo lo stesso a vedere i compagni»', { sp: 3, fid: 1, morale: -1 }, 'I compagni ti vedono in tribuna con la tuta della società. Il mister lo nota.'],
        ['Lo racconto a casa, arrabbiato', { morale: -3 }, 'I tuoi chiamano la società. Il segretario si scusa anche con loro, ma da quel giorno ti saluta un po\' meno.'],
        ['Ne approfitto per riposare', { morale: 1, cond: 2 }, 'Un weekend sul divano: alla ripresa hai le gambe fresche.']] },
  { k: 'po_mag_y', from: (c, d) => d.pn, when: () => false, t: 'Il magazziniere va in pensione', def: 0,
    b: (c, d) => `${d.pn}, il magazziniere, lascia dopo ${d.y} anni. È quello che ti ha dato la prima tuta della società e ti chiama per cognome come un giocatore vero.`,
    o: [['Con i compagni gli prepariamo un biglietto firmato da tutti', { sp: 3, morale: 2 }, 'Si commuove e lo appende nello stanzino delle maglie. «Lo lascio qui per chi arriva dopo di me.»'],
        ['Lo saluto a fine allenamento', { morale: 1 }, 'Una stretta di mano: «Mi raccomando, ragazzo. Ti voglio vedere in prima squadra.»']] },
  { k: 'po_tm_y', from: (c, d) => d.pn + ', accompagnatore', when: () => false, t: 'Il pulmino non parte', def: 0,
    b: (c, d) => `${d.pn} scrive nella chat dei genitori: il pulmino della società è rotto e domenica la trasferta si fa con le macchine.`,
    o: [[c => 'Chiedo ai miei di dare un passaggio a tre compagni', { sp: 4, morale: 1 }, 'In macchina si canta per tutto il viaggio. Arrivate per primi.'],
        ['Mi arrangio con i miei e basta', { morale: 0 }, 'Ognuno per conto suo: si arriva alla spicciolata.']] },
  // da adulto
  { k: 'po_seg', from: (c, d) => d.pn + ', segretario', when: () => false, t: 'Un tesseramento sbagliato', def: 0,
    b: (c, d) => `${d.pn} è mortificato: un modulo inviato in ritardo e ${d.mate} non risulta tesserato per domenica. Nello spogliatoio volano parole grosse.`,
    o: [['Sdrammatizzo: «Ci tocca correre anche per lui»', { sp: 4 }, 'Qualche risata, la tensione scende. Il segretario ti ringrazia con lo sguardo.'],
        ['Difendo il segretario: «Lavora gratis per noi»', (c, m) => m.data.t >= 4 ? { sp: 2, fid: 1 } : { sp: 1 }, 'Il discorso è chiuso. Il segretario non lo dimenticherà.'],
        ['Mi unisco a chi protesta', { sp: -1, morale: -1 }, 'Lo sfogo serve a poco: domenica lui resta fuori lo stesso, e in segreteria il clima si gela.']] },
  { k: 'po_mag', from: (c, d) => d.pn, when: () => false, t: 'Il magazziniere va in pensione', def: 0,
    b: (c, d) => `${d.pn}, il magazziniere, lascia dopo ${d.y} anni. Sa il numero di scarpe di tutti e qualche segreto dello spogliatoio.`,
    o: [['Organizzo con il capitano una maglia firmata da tutta la squadra', { sp: 4, money: -50 }, 'Glielo consegnate a centrocampo prima della partita: lo stadio applaude.'],
        ['Un saluto e un abbraccio', { sp: 1 }, '«Trattate bene il prossimo», vi dice. E se ne va con la sua borsa.']] },
  { k: 'po_tm', from: (c, d) => d.pn + ', ' + (d.rn || 'team manager').toLowerCase(), when: () => false, t: 'La trasferta va storta', def: 0,
    b: (c, d) => `${d.pn}: «${d.t >= 4 ? 'Il pulmino del presidente non parte: si va con le macchine, chi ne ha una dia un passaggio.' : 'Il pullman è fermo in autostrada: arriveremo allo stadio a ridosso del riscaldamento.'}»`,
    o: [[(c, d) => d.t >= 4 ? 'Carico in macchina tre compagni' : 'Tengo su il morale del pullman', { sp: 3, morale: 1 }, 'Si arriva con il fiatone ma ridendo: lo spogliatoio ne esce unito.'],
        ['Cuffie e silenzio, concentrato sulla partita', { cond: 1 }, 'Ognuno nel suo mondo. Almeno sei riposato.']] }
);
// da bambino: piccole storie, senza scelte da grandi
function plCat() { const n = myClub() && youthCat(myClub()).name; return n ? affCap(sqArt(n, 'nei')) + ' ' + n : 'Alla nostra età'; }   // la categoria in cui giochi davvero
const PO_KID = [
  (d, par) => ['Il cartellino dimenticato', `${par ? par.r === 'papà' ? 'Papà' : 'La mamma' : 'A casa'} ride: il segretario ${d.pn} si è dimenticato i cartellini e prima della partita l'arbitro vi ha fatto mettere in fila per riconoscervi. «${plCat()} succede anche questo.»`],
  (d) => ['Il regalo del magazziniere', `${d.pn}, il magazziniere, ti ha regalato un paio di calzettoni della prima squadra. «Così ti abitui.» Li metti anche per dormire.`],
  (d, par) => ['In trasferta con le macchine', `Il pulmino della società è rotto: ${par ? (par.r === 'papà' ? 'papà' : 'la mamma') : 'un genitore'} porta in macchina te, ${plMate()} e ${plMate()}. Cantate per tutto il viaggio.`],
  (d) => ['La festa di fine allenamento', `${d.pn}, il segretario, ha portato le pizzette per tutti dopo l'allenamento: oggi compie gli anni e ha più di sessant'anni. Gli cantate «tanti auguri» in mezzo al campo.`]
];
{ const _ow = orgWeek; orgWeek = function () {
  const m = orgMine(); if (!m || m.role !== 'player') return _ow.apply(this, arguments);
  if (vitaOpen() || R() > 0.025) return; const c = club(m.cid); if (!c) return; const F = figsOf(c.parent != null ? c.parent : m.cid), t = orgTier(c), a = plAge(), f = k => F[k];
  const who = r => f(r) || { n: c.nat ? orPers(c) : pick(typeof VITA_NM_OLD !== 'undefined' ? VITA_NM_OLD : ['Franco']) + ' ' + pick(COGNOMI), since: S.season - rint(5, 30) };
  // V.0.83.0: niente doppioni. Ogni storia torna al massimo ogni due stagioni, il regalo del magazziniere arriva una volta sola,
  // e chi va in pensione ci va una volta sola (poi arriva il nuovo magazziniere)
  const PL = S.poL || (S.poL = {}), seen = key => PL[key] != null && S.season - PL[key] < 2, mark = key => { PL[key] = S.season; };
  if (a < 12) { const ok = [0, 1, 2, 3].filter(k => !seen('kid' + k) && !(k === 1 && PL['gift:' + who('mag').n] != null)); if (!ok.length) return; const k = pick(ok), r = ['seg', 'mag', 'acc', 'seg'][k], d = { pn: who(r).n }, par = plParent(), [tt, body] = PO_KID[k](d, par);
    mark('kid' + k); if (k === 1) PL['gift:' + d.pn] = S.season; addMsg((k === 0 || k === 2) && par ? (par.r === 'papà' ? 'Papà' : 'Mamma') : 'Al campo', tt, body); return; }
  const y = a < 18, mg = f('mag'), L = [['seg', y ? 'po_seg_y' : 'po_seg'], [f('tm') ? 'tm' : 'acc', y ? 'po_tm_y' : 'po_tm']];
  if (mg && S.season - (mg.since || S.season) >= 18) L.push(['mag', y ? 'po_mag_y' : 'po_mag']);
  const L2 = L.filter(([r, k]) => !seen(k.replace('_y', '') + ':' + m.cid)); if (!L2.length) return; const [r, k] = pick(L2), w = who(r); mark(k.replace('_y', '') + ':' + m.cid);
  const ev = EVENTS.find(e => e.k === k); if (ev) spawnEvent(ev, { pn: w.n, y: Math.max(8, S.season - (w.since || S.season)), t, rn: FIG_R[r] || '', mate: plMate() });
  if (r === 'mag' && f('mag')) { const own = c.parent != null ? club(c.parent) : c; F.mag = Object.assign(figMake(own, 'mag'), { since: S.season }); }
}; }

/* ——— i momenti della squadra: giovani e amici ——— */
EVENTS.push(
  { k: 'cy_bimbo', from: (c, d) => d.pr === 'pa' ? 'Papà' : 'Mamma', when: () => false, t: 'Dopo la partita', def: 0,
    b: (c, d) => `Avete perso di nuovo e in macchina sei muto. ${d.pr === 'pa' ? 'Papà' : 'La mamma'} si ferma davanti alla gelateria: «L'importante è divertirsi. Ti sei divertito?»`,
    o: [[() => S.player.ruolo === 'P' ? 'Racconti la tua parata più bella' : S.player.ruolo === 'D' ? 'Racconti di quando hai fermato il loro attaccante' : 'Racconti il tuo dribbling più bello', { morale: 4 }, 'Lo racconti tre volte. Alla fine del gelato ridi.'],
        ['«Sì, ma voglio vincere!»', { morale: 2, attr: { det: 1 } }, '«Allora ci alleniamo in cortile», ti dice. E lo fate davvero.']] },
  { k: 'cy_chat', from: c => 'Chat di squadra', when: () => false, t: 'La chat della squadra', def: 0,
    b: () => `Tre sconfitte di fila. Nella chat della squadra nessuno scrive più, solo un audio del capitano che dice «così non va».`,
    o: [['Scrivo un messaggio per tirare su il gruppo', () => (S.player.sp || 50) >= 45 ? { sp: 4, morale: 2, _r: 'Arrivano pollici e cuori. Al prossimo allenamento c\'è un\'altra aria.' } : { sp: 1, _r: 'Qualcuno risponde, altri no: non sei ancora tra quelli che trascinano.' }],
        ['Mando un meme sull\'ultima partita', { sp: 2, morale: 2 }, 'Ridono tutti, anche il capitano. Per oggi basta.'],
        ['Silenzio la chat e mi alleno da solo', { sp: -1, attr: { det: 1 } }, 'Qualcuno pensa che te ne freghi. Tu intanto corri.']] },
  { k: 'cy_elogi', from: () => { const m = typeof myMister === 'function' && myMister(); return m ? 'Mister ' + m.name : 'Il mister'; }, when: () => false, t: () => plAge() < 14 ? 'Il premio dell\'istruttore' : 'Pizza offerta dal mister', def: 0,
    b: () => `Quattro vittorie di fila. Il mister ${plAge() < 14 ? 'vi porta tutti a vedere la prima squadra, in tribuna con la tuta della società' : 'offre la pizza a tutta la squadra dopo l\'allenamento'}.`,
    o: [['Mi siedo vicino ai compagni con cui parlo meno', { sp: 4 }, 'Scopri che il terzino sinistro tifa la tua stessa squadra. Nuovo amico.'],
        ['Sto vicino al mister e gli faccio mille domande', { fid: 4, attr: { dec: 1 } }, 'Ti spiega come si muove il centravanti della prima squadra. Te lo ricorderai.']] },
  { k: 'cf_vince', from: (c, d) => d.fn, when: () => false, t: 'I tuoi amici vengono a vederti', def: 0,
    b: (c, d) => S.mode !== 'coach' && plAge() < 14 ? `${d.fn} ha visto che le cose vanno bene: «Domenica vengo a vederti con i miei genitori! Poi merenda tutti insieme?»` : `${d.fn} ha visto che le cose vanno bene: «Domenica veniamo tutti a vederti${S.mode === 'coach' ? ' in panchina' : ''}. Poi festeggiamo?»`,
    o: [[() => (S.mode !== 'coach' && plAge() < 14) ? '«Vi aspetto!»' : '«Vi aspetto, e dopo si festeggia»', () => (S.mode !== 'coach' && plAge() < 14) ? { morale: 4, _r: 'Ti salutano dalla tribuna con un cartellone fatto a mano. Dopo, merenda tutti insieme.' } : ({ morale: 4, cond: S.mode === 'coach' ? 0 : -1 }), 'Striscione fatto in casa in tribuna e una serata da ricordare.'],
        ['«Venite, ma dopo vado a dormire presto»', { morale: 2 }, 'Ti salutano dalla tribuna. La sera vanno avanti senza di te, ma lo capiscono.']] },
  { k: 'cf_perde', from: (c, d) => d.fn, when: () => false, t: 'Gli amici ti cercano', def: 0,
    b: (c, d) => S.mode !== 'coach' && plAge() < 14 ? `${d.fn} suona al citofono: «Oggi pomeriggio vieni ai giardinetti con noi? Niente calcio, promesso. Giochiamo a nascondino.»` : `${d.fn} ti scrive: «Abbiamo visto i risultati. Stasera esci con noi, non si discute: niente calcio, promesso.»`,
    o: [[() => (S.mode !== 'coach' && plAge() < 14) ? 'Vado con loro' : 'Esco con loro', () => (S.mode !== 'coach' && plAge() < 14) ? { morale: 5, _r: 'Un pomeriggio intero a correre e ridere, senza pensare alla partita. Ti serviva.' } : ({ morale: 5, cond: S.mode === 'coach' ? 0 : -1 }), 'Una sera intera senza parlare di calcio. Ti serviva.'],
        [() => (S.mode !== 'coach' && plAge() < 14) ? '«Oggi no, resto a casa»' : '«Grazie, ma stasera resto a casa»', { morale: 1 }, '«Allora la prossima volta non scappi.» Ti fa piacere che ti abbiano cercato.']] }
);
function cyWeek() {
  if (S.week < 3 || S.week > END_WEEK) return; const r = ctxRun(); if (!r.last || r.last.season !== S.season || r.last.week < S.week - 1) return;
  S.ctxL = S.ctxL || {}; const now = S.season * 52 + S.week, can = (k, gap) => (S.ctxL[k] || -99) < now - (gap || 8) && !S.msgs.some(m => m.ev === k && m.state === 'open');
  const go = (k, d) => { const ev = EVENTS.find(e => e.k === k); if (ev && spawnEvent(ev, d || {})) S.ctxL[k] = now; return true; };
  const p = S.player, pl = (!S.mode || S.mode === 'player') && p && (p.status === 'youth' || p.status === 'senior'), co = typeof ctxWho === 'function' && ctxWho() === 'coach', a = plAge();
  // i giovani (prima i momenti di squadra valevano solo per la prima squadra)
  if (pl && p.status === 'youth') {
    if (r.l >= 3 && a < 12 && can('cy_bimbo')) { const pp = plParent(); return go('cy_bimbo', { pr: pp && pp.r === 'papà' ? 'pa' : 'ma' }); }
    if (r.l >= 3 && a >= 12 && can('cy_chat')) return go('cy_chat');
    if (r.w >= 4 && can('cy_elogi')) return go('cy_elogi');
  }
  // gli amici (dai 10 anni; calciatore e allenatore)
  if ((pl && a >= 10) || co) { let fr = null; try { const v = VF(); fr = v.amici && v.amici.length ? pick(v.amici) : null; } catch (x) { fr = null; } if (!fr) return;
    const d = { fn: fr.n + (fr.c ? ' ' + fr.c : '') };
    if (r.w >= 4 && can('cf_vince', 12) && R() < 0.5) return go('cf_vince', d);
    if (r.l >= 3 && can('cf_perde', 12) && R() < 0.5) return go('cf_perde', d); }
}
{ const _cw = ctxWeek; ctxWeek = function () { const r = _cw.apply(this, arguments); try { if (!S.msgs.some(m => m.type === 'event' && m.state === 'open' && /^c[xyf]_/.test(m.ev || ''))) cyWeek(); } catch (x) { console.error(x); } return r; }; }
