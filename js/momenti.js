/* GPverse · Novanta — i momenti difficili (V.0.154.0): malattie, lutti, separazioni e famiglie allargate, in tutte le modalità.
   v.mal malattie di chi ti è vicino, v.mem chi non c'è più, v.lut il lutto in corso, v.psi un periodo buio tuo, v.nn i nonni, v.fgm i figli del partner, v.mmo quanto spesso (0 normali, 1 rari, 2 spenti).
   Mai genitori che muoiono a chi è minorenne, mai malattie gravi ai bambini. Testi sobri: si racconta chi resta. */
'use strict';
const MM_LIV = ['Come nella vita', 'Rari', 'Spenti'];
function mmF() { return [1, 0.35, 0][V().mmo || 0]; }
function mmCap(t) { return affCap(t); }
/* ---------- di chi si parla ---------- */
function mmWho(r) {
  const v = VF(); let o = null, g, eta, N, n, a, con, di;
  if (r.t === 'gen') { o = v.fam.gen.find(x => x.id === r.id); if (!o) return null; const ma = r.id === 'ma'; return { o, g: ma ? 'f' : 'm', eta: vaAge(o.nato), N: ma ? 'La mamma' : 'Papà', n: ma ? 'la mamma' : 'papà', a: ma ? 'alla mamma' : 'a papà', con: ma ? 'con la mamma' : 'con papà', di: ma ? 'della mamma' : 'di papà' }; }
  if (r.t === 'fr') { o = v.fam.fr.find(x => x.id === r.id); if (!o) return null; g = o.g; eta = vaAge(o.nato); N = (g === 'f' ? 'Tua sorella ' : 'Tuo fratello ') + o.n; }
  else if (r.t === 'am') { o = v.amici.find(x => x.id === r.id); if (!o) return null; g = o.g; eta = affAge(o); N = (g === 'f' ? 'La tua amica ' : 'Il tuo amico ') + o.n; }
  else if (r.t === 'pa') { o = v.partner && v.partner.n === r.id ? v.partner : null; if (!o) return null; g = o.g; eta = naEta(o, o.since); N = o.n; }
  else if (r.t === 'kid') { o = v.figli.find(x => x.n === r.id); if (!o) return null; g = o.g; eta = vitaAge(o.b); N = o.n; }
  if (!o) return null; n = o.n; a = 'a ' + n; con = 'con ' + n; di = 'di ' + n; return { o, g, eta, N, n, a, con, di };
}
function mmUp(r, d) { const w = mmWho(r); if (!w) return; w.o.v = clamp((r.t === 'kid' ? kidV(w.o) : w.o.v) + d, 0, 100); if (r.t !== 'pa') w.o.lc = bondNow(); }
function mmLista() {   // chi ti è vicino, con l'età
  const v = VF(), L = v.fam.gen.map(x => ({ t: 'gen', id: x.id })).concat(v.fam.fr.map(x => ({ t: 'fr', id: x.id })), v.amici.filter(a => a.v >= 40).map(x => ({ t: 'am', id: x.id })), v.figli.filter(f => vitaAge(f.b) >= 1).map(f => ({ t: 'kid', id: f.n })));
  if (v.partner && !v.partner.fq) L.push({ t: 'pa', id: v.partner.n });
  const sick = new Set((v.mal || []).map(m => m.r.t + m.r.id)); return L.filter(r => !sick.has(r.t + r.id));
}
/* ---------- il lavoro ---------- */
function mmPerm(n) { const p = S.player; if (vitaWho() !== 'player' || !myClub() || !['senior', 'youth'].includes(p.status)) return ''; p.perm = bondNow() + n - 1; return inSeason() ? ` La società ti dà ${n > 1 ? n + ' settimane' : 'una settimana'} di permesso.` : ''; }
function mmLav(d) { const w = vitaWho(), b = w === 'coach' ? S.coach.board : w === 'exec' && S.exec ? S.exec.board : null; if (w === 'player') S.player.fid = clamp((S.player.fid || 0) + d, 0, 100); else if (b && b.conf != null) b.conf = clamp(b.conf + d, 0, 100); }
function mmSoldi(x) { return Math.max(0, Math.round((S.player.money || 0) * x / 100) * 100); }
/* ---------- le malattie ---------- */
const MM_LIEVI = [
  { k: 'infl', n: 'una brutta influenza', t: 'Febbre alta da tre giorni, tosse e nessuna voglia di mangiare.', d: [1, 2], a: [0, 99] }, { k: 'polm', n: 'una polmonite', t: 'La febbre non scendeva: i medici hanno trovato una polmonite. Si cura, ma ci vuole riposo.', d: [3, 6], a: [4, 99] },
  { k: 'app', n: 'un\'appendicite', t: 'Un mal di pancia nella notte, il pronto soccorso e l\'operazione all\'alba. È andato tutto bene.', d: [2, 4], a: [6, 60] }, { k: 'bra', n: 'un braccio rotto', t: 'Una caduta stupida e un braccio rotto: gesso per qualche settimana.', d: [4, 6], a: [5, 80] },
  { k: 'var', n: 'la varicella', t: 'Bolle dappertutto e un gran prurito: è varicella.', d: [2, 2], a: [1, 10] }, { k: 'sch', n: 'un\'ernia alla schiena', t: 'Non riusciva più ad alzarsi dal letto: un\'ernia. Riposo, fisioterapia e pazienza.', d: [4, 8], a: [32, 90] }];
const MM_GRAVI = [
  { k: 'cuo', n: 'un problema al cuore', t: 'Un dolore al petto, la corsa in ospedale, l\'operazione nella notte. Adesso è fuori pericolo, ma la strada è lunga.', d: [12, 22], a: [48, 99], m: 1 },
  { k: 'ser', n: 'una malattia seria', t: 'Gli esami hanno trovato qualcosa che non doveva esserci. Comincia una cura lunga, con mesi di ospedale avanti e indietro.', d: [20, 44], a: [28, 99], m: 1 },
  { k: 'ict', n: 'un ictus', t: 'Una mattina le parole non uscivano più. In ospedale sono stati veloci: ora bisogna reimparare tutto, un pezzo alla volta.', d: [18, 36], a: [62, 99], m: 1 },
  { k: 'inc', n: 'un brutto incidente', t: 'Un incidente in macchina, l\'ambulanza, ore di attesa in corridoio. Si riprenderà, ma l\'aspettano mesi di riabilitazione.', d: [12, 24], a: [18, 80] }];
const mmMal = k => MM_LIEVI.concat(MM_GRAVI).find(x => x.k === k);
function mmAmm(r, x, o) { const v = V(); v.mal = v.mal || []; v.malN = (v.malN || 0) + 1; const m = Object.assign({ id: v.malN, r, k: x.k, at: bondNow(), due: bondNow() + rint(x.d[0], x.d[1]), h: 0 }, o || {}); v.mal.push(m); return m; }
function mmAiuta(id, h, dv) { const m = (V().mal || []).find(z => z.id === id); if (m) m.h = Math.min(6, m.h + h); if (m && dv) mmUp(m.r, dv); }
{ const _ps = typeof pnSign === 'function' ? pnSign : null; if (_ps) pnSign = function (from, t, b, x) { return from === 'Vita' && x && /^mm_/.test(x.ev || '') ? null : _ps.apply(this, arguments); }; }   // il titolo dice già di chi si parla
const mmEv = (k, o) => Object.assign({ k, from: 'Vita', once: 999, when: () => false }, o);
const mmD = (c, d) => { const w = mmWho(d.r); if (!w) return null; const x = d.k ? mmMal(d.k) : null; return Object.assign(d, { N: w.N, n: w.n, a: w.a, con: w.con, di: w.di, g: w.g, eta: w.eta, kid: ageNow() < 18, mt: x ? x.t : '', mn: x ? x.n : '', casa: typeof pgConTe === 'function' ? pgConTe(d.r.t, w.o) : false, pic: ageNow() < 14, cost: ageNow() >= 18 ? clamp(mmSoldi(0.06), 800, 40000) : 0 }); };
EVENTS.push(
  mmEv('mm_lieve', { def: 1, prep: (c, d) => { const z = mmD(c, d); if (z) z.mid = mmAmm(d.r, mmMal(d.k), { lv: 1 }).id; return z; },
    t: (c, d) => `${d.N}: ${d.mn}`, b: (c, d) => `${d.N} non sta bene. ${d.mt}`,
    o: [[(c, d) => d.pic && !d.casa ? 'Chiedo ai miei di portarmi a salutar' + affLo(d.g) : d.kid ? 'Faccio compagnia, con un film e una coperta' : d.casa ? 'Resto a casa e me ne occupo io' : 'Passo a trovare chi sta male, con la spesa', (c, m) => { mmUp(m.data.r, 8); mmAiuta(m.data.mid, 2); return vitaFx({ ser: 1, cond: m.data.casa && !m.data.kid ? -2 : -1, _r: `${m.data.pic ? (m.data.casa ? 'Il tuo pupazzo sul cuscino, un cartone visto a metà.' : 'Un gioco in scatola sul letto e la merenda per due.') : 'Una tazza di tè, due chiacchiere, un film visto a metà.'} ${mmCap(m.data.n)} dice che va già meglio.` }); }],
        [(c, d) => d.pic ? affCap(affGli(d.g)) + ' faccio un disegno' : d.casa ? 'Do una mano quando posso' : 'Una telefonata ogni sera', (c, m) => { mmUp(m.data.r, 3); mmAiuta(m.data.mid, 1); return vitaFx({ _r: m.data.pic ? (m.data.casa ? 'Resta appoggiato al comodino, in piedi contro il bicchiere.' : 'Glielo porta la mamma, piegato in quattro nella busta.') : m.data.casa ? 'La spesa, un bicchiere d\'acqua, la porta chiusa piano. In casa ci si aiuta così.' : 'Cinque minuti ogni giorno. Sembra poco, ma si aspettano.' }); }]] }),
  mmEv('mm_grave', { def: 2, prep: (c, d) => { const z = mmD(c, d); if (z) z.mid = mmAmm(d.r, mmMal(d.k), { lv: 2, mor: d.mor ? 1 : 0, ric: d.ric || 0 }).id; return z; },
    t: (c, d) => d.ric ? `${d.N}: è tornata la paura` : d.casa ? `Una notte in ospedale` : `La telefonata che non vuoi ricevere`, b: (c, d) => d.ric ? `Sembrava passata. Invece ${d.n} deve ricominciare le cure: ${d.mn}, di nuovo. «Ce l'abbiamo fatta una volta», dice, ma la voce è stanca.` : `${d.N}, ${d.eta} anni. ${d.mt}`,
    o: [[(c, d) => d.kid ? 'Voglio stare lì, ogni pomeriggio' : 'Lascio tutto e corro in ospedale', (c, m) => { mmUp(m.data.r, 14); mmAiuta(m.data.mid, 2); const t = m.data.kid ? '' : mmPerm(1); if (!m.data.kid && vitaWho() !== 'player') mmLav(-1); return vitaFx({ ser: -4, cond: -2, _r: `Una sedia di plastica, una mano nella tua, poche parole. Quando ti vede, ${m.data.n} sorride.${t}` }); }],
        [(c, d) => d.pic ? 'Preparo un disegno per la sua camera' : d.kid ? 'Mi occupo delle cose di casa' : `Cerco i medici migliori (${eur(d.cost)})`, (c, m) => { mmUp(m.data.r, 8); mmAiuta(m.data.mid, m.data.kid ? 2 : 3); return vitaFx({ ser: -3, money: m.data.kid ? 0 : -Math.min(m.data.cost, S.player.money || 0), _r: m.data.pic ? 'Un sole, una casa e tutti voi davanti. Lo attaccano al muro con il cerotto, e chi entra chiede chi l\'ha fatto.' : m.data.kid ? 'La spesa, i piatti, il cane del vicino. Nessuno te l\'ha chiesto, e tutti se ne accorgono.' : 'Telefonate, appuntamenti, un secondo parere. Non sai se cambierà le cose, ma hai fatto tutto quello che potevi.' }); }],
        [(c, d) => d.pic ? 'Ho paura: resto a casa' : 'Non ce la faccio ad andarci: telefono', (c, m) => { mmUp(m.data.r, m.data.pic ? 0 : -6); if (m.data.pic) return vitaFx({ ser: -5, _r: 'Nessuno ti rimprovera. «Ci andiamo quando te la senti tu.» Quella sera ti lasciano la luce accesa.' }); return vitaFx({ ser: -7, _r: 'Parli del tempo e della squadra, mai della malattia. Quando chiudi, resti a lungo con il telefono in mano.' }); }]] }),
  mmEv('mm_buio', { def: 0, prep: (c, d) => { const z = mmD(c, d); if (z) z.mid = mmAmm(d.r, { k: 'buio', d: [16, 30] }, { lv: 3 }).id; return z; },
    t: (c, d) => `${d.N} non è più ${d.g === 'f' ? 'la stessa' : 'lo stesso'}`, b: (c, d) => `Da settimane ${d.n} dorme poco, ${d.casa ? 'parla appena' : 'non risponde'}, trova una scusa per non uscire. Stavolta te lo dice, guardando da un'altra parte: «Non ho niente, ed è proprio questo. Non sento più niente.»`,
    o: [['Ascolto, senza dare consigli', (c, m) => { mmUp(m.data.r, 10); mmAiuta(m.data.mid, 2); return vitaFx({ ser: -1, _r: 'Restate seduti a lungo. A un certo punto parla, e tu non interrompi. «Grazie per non avermi detto di reagire.»' }); }],
        ['Propongo uno specialista, e vado anch\'io la prima volta', (c, m) => { mmUp(m.data.r, 7); mmAiuta(m.data.mid, 4); return vitaFx({ ser: -1, money: m.data.kid ? 0 : -80, _r: `Prima dice no, poi forse, poi «va bene, ma vieni». In sala d'attesa sfogliate riviste vecchie di un anno. ${mmCap(m.data.n)} entra.` }); }],
        ['«Dai, tirati su: passerà»', (c, m) => { mmUp(m.data.r, -9); return vitaFx({ ser: -2, _r: 'Annuisce e cambia discorso. Hai la sensazione che non te ne parlerà più.' }); }]] }),
  /* ——— tu ——— */
  mmEv('mm_io', { def: 0, prep: (c, d) => { const w = vitaWho(), p = S.player, a = ageNow(); if (w === 'player' && (p.injury > 0 || !myClub())) return null;
      const x = pick(w === 'player' ? [['una brutta influenza', 1, 'Trentanove di febbre e le ossa rotte.'], ['una brutta influenza', 1, 'Ti svegli e la stanza gira. Il termometro dice trentanove e due.'], ['una bronchite', 2, 'La tosse non passava: è bronchite.'], ['un\'appendicite', 4, 'Un dolore nella notte, l\'ospedale, l\'operazione. Tutto bene, ma ora serve calma.'], ['la mononucleosi', 6, 'Settimane di stanchezza senza motivo. Poi gli esami: mononucleosi.']].filter(z => a >= 12 || z[1] < 4)
        : [['una brutta influenza', 1, 'Trentanove di febbre e il telefono che non smette di suonare.'], ['una polmonite', 3, 'La tosse che trascuravi è diventata una polmonite.']].concat(a >= 45 ? [['un campanello d\'allarme', 3, 'Una fitta al petto in ufficio. I medici: «Stavolta è solo un avvertimento. Stress, poco sonno, troppi caffè.»']] : []));
      return Object.assign(d, { n: x[0], w: x[1], x: x[2], pl: w === 'player' }); },
    t: (c, d) => 'Ti fermi tu: ' + d.n, b: (c, d) => `${d.x} ${ageNow() < 14 ? 'Il pediatra' : 'Il medico'} è chiaro: ${d.w > 1 ? d.w + ' settimane' : 'una settimana'} di riposo.`,
    o: [['Mi curo come si deve', (c, m) => { const d = m.data; if (d.pl) { S.player.injury = d.w; S.player.injuryName = d.n; } else mmLav(-0.5 * d.w); return vitaFx({ ser: 1, _r: d.pl ? (ageNow() < 13 ? 'Letto, brodo e cartoni animati.' : 'Letto, brodo e serie tv.') + ' Tornerai quando sarai pronto.' : 'Il lavoro va avanti anche senza di te. È una scoperta utile.' }); }],
        ['Stringo i denti e torno prima', (c, m) => { const d = m.data, bad = R() < 0.4, w = Math.max(1, bad ? d.w + 1 : d.w - 1); if (d.pl) { S.player.injury = w; S.player.injuryName = d.n; } if (bad) return vitaFx({ ser: -4, cond: -8, _r: 'Troppo presto. Una ricaduta, e si ricomincia da capo: più a lungo di prima.' }); mmLav(1); return vitaFx({ ser: -2, cond: -6, _r: 'Torni con le gambe molli, ma torni. Per qualche giorno si vede.' }); }]] }),
  mmEv('mm_testa', { def: 2, prep: (c, d) => ageNow() < 14 || V().psi && V().psi.h ? null : Object.assign(d, { kid: ageNow() < 18, w: vitaWho(), x: V().partner && !V().partner.fq ? V().partner.n : (vaPickFriend() || { n: '' }).n }),
    t: 'Non è solo stanchezza', b: (c, d) => `Ti svegli già stanco. ${d.w === 'player' ? 'Il campo, che era il posto più bello del mondo, è diventato un posto come un altro.' : 'Il lavoro che hai sempre sognato è diventato una lista di cose da finire.'} Rispondi «tutto bene» a tutti, da settimane, e nessuno se n'è accorto.${d.x ? ` Tranne ${d.x}: «Tu come stai, davvero?»` : ''}`,
    o: [[(c, d) => d.kid ? 'Ne parlo a casa e con la psicologa' : 'Chiedo aiuto a uno specialista', (c, m) => { V().psi = { at: bondNow(), h: 2 }; return vitaFx({ ser: 5, money: m.data.kid ? 0 : -500, _r: 'La prima volta non sai da dove cominciare. Dopo un\'ora non hai risolto niente, ma l\'hai detto ad alta voce.' }); }],
        [(c, d) => d.x ? `Mi confido con ${d.x}` : 'Ne parlo con chi mi vuole bene', (c, m) => { V().psi = { at: bondNow(), h: 1 }; return vitaFx({ v: V().partner && V().partner.n === m.data.x ? 6 : 0, ser: 3, _r: 'Una passeggiata lunga, senza telefono. Non ti dice cosa fare. Ti dice: «Ci sono.»' }); }],
        ['Passerà: non dico niente', () => { V().psi = { at: bondNow(), h: 0 }; return vitaFx({ ser: -4, _r: '«Tutto bene.» Ti riesce sempre meglio, e non è una bella cosa.' }); }]] }),
  mmEv('mm_racc', { def: 1, prep: (c, d) => tnNoto() ? Object.assign(d, { x: 1 }) : null,
    t: 'Raccontarlo?', b: () => 'Stai meglio. Un giornalista che stimi prepara un servizio sulla salute della mente nello sport e ti chiede, con delicatezza, se hai voglia di raccontare il tuo periodo buio.',
    o: [['Lo racconto', () => { const t = tnRep(2); return vitaFx({ ser: 4, _r: `«Pensavo di essere l'unico.» Nei giorni dopo ti scrivono in centinaia, anche ragazzi delle giovanili. Uno solo dice: grazie, adesso lo dico ai miei.${t}` }); }],
        ['Preferisco tenerlo per me', () => vitaFx({ ser: 1, _r: 'Capisce, e non insiste. È la tua storia: decidi tu a chi raccontarla.' })]] }),
  /* ——— gli addii ——— */
  mmEv('mm_nonno', { def: 0, prep: (c, d) => { const v = V(), nn = mmNonni(), L = [].concat(Array(nn.m).fill('m'), Array(nn.f).fill('f')); if (!L.length) return null; const g = pick(L), used = (v.mem || []).map(x => x.n), n = pick((g === 'm' ? VITA_NM_OLD : VITA_NF_OLD).filter(x => !used.includes(x))); nn[g]--;
      const eta = clamp(ageNow() + rint(54, 66), 66, 98); mmMem({ t: 'nonno', id: 'nn' + n, r: g === 'm' ? 'nonno' : 'nonna', n, c: pick([vaSur(), (VF().fam.gen.find(z => z.id === 'ma') || {}).cn || pick(COGNOMI)]), g, eta }); return Object.assign(d, { n, g, r: g === 'm' ? 'nonno' : 'nonna', kid: ageNow() < 14, eta }); },
    t: (c, d) => `${mmCap(d.r)} ${d.n}`, b: (c, d) => d.kid ? `A casa parlano piano. Poi si siedono accanto a te: ${d.r} ${d.n} non c'è più. Era molto ${d.g === 'f' ? 'anziana' : 'anziano'} e molto stanc${lgG(d.g)}. ${d.g === 'f' ? 'La sua merenda' : 'La sua sedia'} a bordo campo resta lì, nella tua testa.` : `${mmCap(d.r)} ${d.n} se n'è andat${lgG(d.g)} nel sonno, a ${d.eta} anni. Aveva ancora in tasca il ritaglio di giornale con il tuo nome.`,
    o: [['Voglio salutare anch\'io', (c, m) => { mmLut(0.6, 8, m.data.r + ' ' + m.data.n); VF().fam.gen.forEach(g => { g.v = clamp(g.v + 6, 0, 100); }); return vitaFx({ ser: -5, _r: `Una chiesa piena, i cugini che non vedevi da anni, le mani dei tuoi che stringono le tue. Quella sera si raccontano le storie ${m.data.g === 'f' ? 'della nonna' : 'del nonno'}, e si ride anche.` }); }],
        [(c, d) => d.kid ? 'Faccio un disegno' : (d.g === 'f' ? 'La' : 'Lo') + ' saluto a modo mio, da solo', (c, m) => { mmLut(0.6, 8, m.data.r + ' ' + m.data.n); return vitaFx({ ser: -4, _r: m.data.kid ? 'Un campo verde, tu con la maglia e una persona grande in tribuna. Lo tiene la mamma nel portafoglio.'.replace('Lo tiene la mamma', VF().fam.gen.some(x => x.id === 'ma') ? 'Lo tiene la mamma' : 'Resta') : 'Torni nel posto dove andavate insieme. Resti finché fa buio.' }); }]] }),
  mmEv('mm_lutto', { def: 1, prep: (c, d) => Object.assign(d, { pl: vitaWho() === 'player' && !!myClub(), ms: vitaWork() }),
    t: (c, d) => d.t2, b: (c, d) => d.b2,
    o: [['Resto con la famiglia, tutto il tempo che serve', (c, m) => { mmLut(m.data.p, 18, m.data.chi); const t = mmPerm(2); VF().fam.gen.concat(VF().fam.fr).forEach(g => { g.v = clamp(g.v + 10, 0, 100); g.lc = bondNow(); }); return vitaFx({ v: 4, ser: -8, _r: `Le visite, le telefonate, i vestiti da scegliere. E poi il silenzio, da dividere in ${VF().fam.gen.length + VF().fam.fr.length > 1 ? 'tanti' : 'due'}.${t}` }); }],
        ['Il funerale, poi torno al lavoro', (c, m) => { mmLut(m.data.p, 24, m.data.chi); VF().fam.gen.concat(VF().fam.fr).forEach(g => { g.v = clamp(g.v + 3, 0, 100); g.lc = bondNow(); }); return vitaFx({ ser: -11, _r: m.data.pl ? 'Il giorno dopo sei al campo. Nessuno sa cosa dire, e va bene così: ti passano il pallone.' : 'Il giorno dopo sei al tuo posto. Qualcuno ti lascia un caffè sulla scrivania, senza dire niente.' }); }],
        [(c, d) => d.pl ? 'Gioco la prossima, per ' + d.pr : 'La prossima partita è per ' + d.pr, (c, m) => { mmLut(m.data.p, 24, m.data.chi); mmLav(2); if (vitaWho() === 'coach' && S.coach.team) S.coach.team.morale = clamp(S.coach.team.morale + 4, 10, 100); return vitaFx({ ser: -10, morale: 6, _r: `Un minuto di silenzio, il lutto al braccio di tutti. Alzi gli occhi al cielo una volta sola. Dopo, negli spogliatoi, ti lasci andare.` }); }]] }),
  mmEv('mm_anniv', { def: 0, prep: (c, d) => { const x = (V().mem || []).find(z => z.id === d.id); return x ? Object.assign(d, { r: x.r, n: x.n, g: x.g, y: Math.round((bondNow() - x.at) / 52), kv: V().figli.filter(f => vitaAge(f.b) >= 4 && vitaAge(f.b) <= 16).map(f => f.n)[0] || '' }) : null; },
    t: (c, d) => d.y === 1 ? 'Un anno senza ' + mmDi(d) : `${d.y} anni senza ${mmDi(d)}`, b: (c, d) => `${d.y === 1 ? 'È passato un anno' : 'Sono passati ' + d.y + ' anni'}. Ti succede ancora di prendere il telefono per raccontare qualcosa ${d.r === 'mamma' ? 'alla mamma' : 'a ' + mmDi(d)}, e di fermarti un attimo prima.`,
    o: [[(c, d) => d.kv ? `Ci vado con ${d.kv}` : 'Porto dei fiori', (c, m) => vitaFx({ ser: 3, _r: m.data.kv ? `${m.data.kv} fa mille domande. Rispondi a tutte, e ti accorgi che ricordi più cose di quante pensavi.` : 'Racconti com\'è andata la stagione, a bassa voce. Il guardiano fa finta di non sentire.' })],
        ['Guardo le vecchie foto', () => vitaFx({ ser: 2, _r: 'Una scatola di scarpe, foto storte, una partita di vent\'anni fa. In tribuna, sfocata, una mano che saluta.' })]] }),
  mmEv('mm_casa', { def: 1, prep: (c, d) => Object.assign(d, { fr: VF().fam.fr.filter(f => vaAge(f.nato) >= 18).map(f => f.n), city: vgHomeTown().city }),
    t: 'La casa dove sei cresciuto', b: (c, d) => `Dal notaio, con una penna che non scrive. La casa di ${d.city} adesso è ${d.fr.length ? 'tua e di ' + d.fr.join(' e ') : 'tua'}. Venderla vorrebbe dire ${eur(d.amt)}${d.fr.length ? ' per la tua parte' : ''}. Sul muro della cucina ci sono ancora le tacche della tua altezza.`,
    o: [['La teniamo', () => { VF().fam.fr.forEach(f => { f.v = clamp(f.v + 8, 0, 100); }); V().casaG = bondNow(); return vitaFx({ ser: 6, _r: 'Le chiavi restano nel cassetto. Ogni tanto qualcuno va ad aprire le finestre.' }); }],
        ['La vendiamo', (c, m) => vitaFx({ ser: -3, money: m.data.amt, _r: 'La compra una coppia giovane, lei incinta. Chiedi se puoi tenere lo stipite della cucina. Dicono di sì.' })],
        [(c, d) => d.fr.length ? `La lascio a ${d.fr[0]}` : 'La diamo in affitto a una famiglia', (c, m) => { if (m.data.fr.length) { const f = VF().fam.fr.find(z => z.n === m.data.fr[0]); if (f) f.v = clamp(f.v + 22, 0, 100); return vitaFx({ ser: 4, _r: `${m.data.fr[0]} non trova le parole. «Per te ci sarà sempre una stanza.»` }); } return vitaFx({ ser: 3, money: Math.round(m.data.amt * 0.08 / 100) * 100, _r: 'Due bambini, e un pallone in giardino. Andava bene così.' }); }]] }),
  mmEv('mm_comp', { def: 0, prep: (c, d) => { const w = vitaWho(); if (ageNow() < 14) return null; if (w === 'player') { const x = evMate(); if (!x || !vitaWork()) return null; return Object.assign(d, { id: x.id, n: mateName(x), w }); } if (!vitaWork()) return null; return Object.assign(d, { n: pnNome(pnNat(), 'm'), w }); },
    t: (c, d) => 'Un posto vuoto nello spogliatoio', b: (c, d) => d.w === 'player' ? `${d.n} oggi non c'era. Poi la voce, piano, fra gli armadietti: suo padre se n'è andato nella notte.` : `${d.n}, uno del tuo gruppo di lavoro, ha perso il padre nella notte. Ti ha scritto lui, scusandosi per il disturbo.`,
    o: [['Vado da lui', (c, m) => { if (m.data.id != null && typeof mateById === 'function') { const x = mateById(m.data.id); if (x && typeof relAdd === 'function') relAdd(x, 18); } if (m.data.w === 'player') spAdd(4); else mmLav(1); return vitaFx({ ser: -1, _r: 'Non sai cosa dire e infatti non dici quasi niente. Ti abbraccia più forte di quanto ti aspettassi.' }); }],
        [(c, d) => d.w === 'player' ? 'Propongo il lutto al braccio per tutti' : 'Tutto il tempo che gli serve, e il lutto al braccio domenica', (c, m) => { if (m.data.w === 'player') spAdd(6); else mmLav(2); return vitaFx({ _r: 'Domenica, prima del fischio, un minuto in cui non vola una mosca. Lui guarda dalla televisione.' }); }],
        ['Un messaggio', () => vitaFx({ _r: '«Ti sono vicino.» Risponde con un cuore, tre giorni dopo.' })]] }),
  /* ——— le famiglie che cambiano ——— */
  mmEv('mm_sepgen', { from: 'Mamma e papà', def: 1, prep: (c, d) => { const g = VF().fam.gen; if (g.length < 2 || V().fam.sep) return null; V().fam.sep = bondNow(); return Object.assign(d, { kid: ageNow() < 14, h: vaAtHome() }); },
    t: 'Dobbiamo dirti una cosa', b: (c, d) => `Sono seduti tutti e due sul divano, e non succedeva da un po'. «Abbiamo deciso di separarci. Non è colpa di nessuno, e di sicuro non è colpa tua. ${d.h ? 'Papà avrà una casa qui vicino, con una stanza anche per te.' : 'Restiamo i tuoi genitori, tutti e due.'}»`,
    o: [['Chiedo perché', () => vitaFx({ ser: -9, _r: 'Provano a spiegartelo, uno per volta, senza farsi male. Non capisci tutto, ma capisci che ci hanno provato a lungo.' })],
        ['Li abbraccio', () => { VF().fam.gen.forEach(g => { g.v = clamp(g.v + 8, 0, 100); }); return vitaFx({ ser: -6, _r: 'Restate così, in tre, finché si raffredda la cena. Due case, d\'ora in poi. Ma sempre i tuoi.' }); }],
        [(c, d) => d.kid ? 'Esco a tirare calci al pallone' : 'Me ne vado sbattendo la porta', (c, m) => { VF().fam.gen.forEach(g => { g.v = clamp(g.v - 6, 0, 100); }); return vitaFx({ ser: -8, morale: -2, _r: 'Contro il muro, cento volte, finché non fa buio. Poi papà arriva, si leva la giacca e si mette in porta.' }); }]] }),
  mmEv('mm_npgen', { from: (c, d) => d.id === 'ma' ? 'Mamma' : 'Papà', def: 1, prep: (c, d) => { const g = VF().fam.gen.find(x => x.id === d.id); if (!g || g.np) return null; const s = d.id === 'ma' ? 'm' : 'f', e = clamp(vaAge(g.nato) + rint(-7, 4), 35, 85); return Object.assign(d, { n: vitaName(s, e, false), g: s, e, ved: VF().fam.gen.length < 2 }); },
    t: 'Vorrei presentarti una persona', b: (c, d) => `${d.id === 'ma' ? 'La mamma' : 'Papà'} ci gira intorno per tutta la ${VF().fam.gen.some(x => x.id === d.id && pgConTe('gen', x)) ? 'cena' : 'telefonata'}, poi: «Ho conosciuto una persona. Si chiama ${d.n}. ${d.ved ? 'Nessuno prende il posto di nessuno, lo sai. Ma la casa era troppo silenziosa.' : 'Con lei sto bene.'.replace('lei', d.g === 'f' ? 'lei' : 'lui')} Domenica viene a pranzo. Ci saresti?»`,
    o: [[() => vaAtHome() ? 'Va bene, ci sono' : 'Ci sono, e porto il dolce', (c, m) => mmNp(m.data, 65, 12, { ser: 3, _r: `${m.data.n} è più emozionat${lgG(m.data.g)} di te. Al caffè racconta una storia buffa, e ${m.data.id === 'ma' ? 'la mamma' : 'papà'} ride come non sentivi da tempo.` })],
        ['Ho bisogno di un po\' di tempo', (c, m) => mmNp(m.data, 45, -2, { ser: -1, _r: '«Hai ragione. Quando vuoi tu.» E lo pensa davvero.' })],
        [(c, d) => `Non ${d.g === 'f' ? 'la' : 'lo'} voglio conoscere`, (c, m) => mmNp(m.data, 20, -14, { ser: -4, _r: 'Un silenzio lungo. «Va bene.» Ma non va bene, e lo sapete tutti e due.' })]] }),
  mmEv('mm_npex', { from: (c, d) => d.x, def: 0, prep: (c, d) => { const x = (V().ex || []).find(z => z.n === d.x && !z.np); if (!x) return null; const k = V().figli.filter(f => f.con === x.n && vitaAge(f.b) < 18); if (!k.length) return null; const s = x.g === 'm' ? 'f' : 'm'; return Object.assign(d, { n: vitaName(s, lgAge(x)), g: s, xg: x.g, k: k.map(f => f.n) }); },
    t: 'C\'è una novità', b: (c, d) => `${d.x}: «Preferisco che tu lo sappia da me. Da qualche mese c'è ${d.n}. ${d.k.join(' e ')} ${d.k.length > 1 ? 'l\'hanno' : 'l\'ha'} conosciut${lgG(d.g)}, e per ora va bene. Ma il posto tuo è il tuo.»`,
    o: [['Sono contento per te', (c, m) => mmEx(m.data, 10, 0, { ser: 1, _r: `«Grazie. Non era scontato.» Alla recita di fine anno siete seduti nella stessa fila, tutti e tre.` })],
        [(c, d) => `Vorrei conoscere ${d.n}`, (c, m) => mmEx(m.data, 6, 2, { ser: 2, _r: `Un caffè, un po' rigido. Poi ${m.data.n} dice che ${m.data.k[0]} parla sempre di te, e l'aria si scioglie.` })],
        ['Con i miei figli no', (c, m) => mmEx(m.data, -14, -4, { ser: -5, _r: `«Non lo decidi tu.» ${m.data.k[0]}, quel weekend, ti chiede perché sei arrabbiato.` })]] }),
  mmEv('mm_fgpa', { from: (c, d) => d.pn, def: 1, prep: (c, d) => { const v = V(), pa = v.partner; if (!pa) return null; const ep = naEta(pa, pa.since), e = rint(2, Math.min(15, ep - 23)), g = R() < 0.5 ? 'm' : 'f'; return Object.assign(d, { pn: pa.n, pg: pa.g, n: vitaName(g, e, false), g, e }); },
    t: 'C\'è una persona che devi conoscere', b: (c, d) => `${d.pn} posa la forchetta: «Volevo dirtelo prima, ma avevo paura che scappassi. Ho ${d.g === 'f' ? 'una figlia' : 'un figlio'}. Si chiama ${d.n}, ha ${d.e} anni. ${d.g === 'f' ? 'Viene prima lei' : 'Viene prima lui'}, sempre. Se ti va, sabato siamo al parco.»`,
    o: [['Sabato ci sono', (c, m) => mmFg(m.data, 62, { v: 12, ser: 3, _r: `${m.data.n} ti studia per mezz'ora. Poi ti lancia il pallone. È un esame, e l'hai passato.` })],
        ['Con calma, un passo alla volta', (c, m) => mmFg(m.data, 48, { v: 4, _r: `${m.data.pn} sembra quasi sollevat${lgG(m.data.pg)}. «Un passo alla volta va benissimo.»` })],
        ['Non me la sento', (c, m) => { const x = mmFg(m.data, 25, { v: -22, ser: -5, _r: `${m.data.pn} annuisce piano. «Almeno lo hai detto.» Ma adesso fra voi c'è una porta chiusa.` }); return x; }]] }),
  mmEv('mm_fgpa2', { from: (c, d) => d.pn, def: 0, prep: (c, d) => { const v = V(), pa = v.partner, f = pa && mmFgOf(pa); if (!f) return null; const e = vitaAge(f.b); if (e < 9 || e > 17) return null; return Object.assign(d, { pn: pa.n, n: f.n, g: f.g, e }); },
    t: (c, d) => `La porta di ${d.n}`, b: (c, d) => `Una discussione per il telefono a tavola, e ${d.n}, ${d.e} anni, ti grida quello che forse aspettava di dire: «Tu non sei mio padre!» Poi la porta della camera. ${d.pn} ti guarda.`,
    o: [['Busso, e mi siedo per terra', (c, m) => { const f = mmFgOf(V().partner); if (f) f.v = clamp(f.v + 14, 0, 100); return vitaFx({ v: 6, ser: 1, _r: `«Hai ragione, non lo sono. Però ci sono.» Dopo un po' la porta si apre di due dita.` }); }],
        [(c, d) => `Lascio che ci parli ${d.pn}`, () => vitaFx({ ser: -1, _r: 'Li senti parlare piano. A colazione nessuno ne parla, ma ti passa il latte.' })],
        ['In questa casa ci sono delle regole', (c, m) => { const f = mmFgOf(V().partner); if (f) f.v = clamp(f.v - 14, 0, 100); return vitaFx({ v: -6, ser: -3, _r: 'Le regole sono giuste. Il momento no.' }); }]] }),
  mmEv('mm_div', { from: 'Vita', def: 0, prep: (c, d) => { const x = (V().ex || []).find(z => z.n === d.x); if (!x) return null; const a = vaPickFriend(z => z.n !== x.n); return Object.assign(d, { g: x.g, tra: x.why === 'tra', p18: mmSoldi(0.18), p30: mmSoldi(0.3), p8: mmSoldi(0.08), av: Math.max(1500, mmSoldi(0.03)), am: a ? a.id : null, an: a ? a.n : '', K: V().figli.some(f => f.con === x.n && vitaAge(f.b) < 18) }); },
    t: (c, d) => vpSame(d) && vpRito(d)[0] === 'u' ? 'Lo scioglimento dell\'unione civile' : 'Le carte del divorzio', b: (c, d) => `Due sedie, due avvocati, un tavolo troppo lungo. Con ${d.x} bisogna dividere gli anni passati insieme: la casa, i risparmi, persino i dischi.${d.K ? ' E tutto quello che decidete adesso lo sentiranno anche i figli.' : ''}${d.an ? ` ${d.an}, intanto, non sa più chi invitare a cena.` : ''}`,
    o: [[(c, d) => `Un accordo, senza guerra (${eur(d.p18)})`, (c, m) => mmDiv(m.data, m.data.p18, 14, 0, { ser: -3, _r: 'Una firma, una stretta di mano, un caffè al bar sotto lo studio. Si può finire anche così.' })],
        ['Che decida il giudice', (c, m) => { const d = m.data, w = R() < (d.tra ? 0.3 : 0.5); return mmDiv(d, (w ? d.p8 : d.p30) + d.av, -22, -9, { ser: -9, _r: `Undici mesi di lettere e udienze. ${w ? 'Il giudice ti dà ragione su quasi tutto' : 'Il giudice dà ragione all\'altra parte'}. ${d.an ? d.an + ' ha smesso di chiamarti. ' : ''}Nessuno, uscendo, ha l'aria di chi ha vinto.` }); }],
        [(c, d) => `Lascio più di quanto mi chiedono (${eur(d.p30)})`, (c, m) => mmDiv(m.data, m.data.p30, 26, 3, { ser: 2, _r: `${m.data.x} rilegge il foglio due volte. «Non me l'aspettavo.» I soldi tornano, la pace meno.` })]] })
);
function mmDi(d) { return d.r === 'mamma' ? 'la mamma' : d.r === 'papà' ? 'papà' : d.n; }
function mmNp(d, v0, dv, o) { const g = VF().fam.gen.find(x => x.id === d.id); if (g) { g.np = { n: d.n, g: d.g, e: d.e, at: bondNow(), v: v0 }; g.v = clamp(g.v + dv, 0, 100); } return vitaFx(o); }
function mmEx(d, dv, dk, o) { const v = V(), x = (v.ex || []).find(z => z.n === d.x); if (x) { x.np = { n: d.n, g: d.g, at: bondNow() }; x.v = clamp(x.v + dv, 0, 100); } v.figli.forEach(f => { if (d.k.includes(f.n)) f.v = clamp(kidV(f) + dk, 0, 100); }); return vitaFx(o); }
function mmFgOf(pa) { return pa && V().fgm && V().fgm[pa.n + '|' + pa.g] || null; }
function mmFg(d, v0, o) { const v = V(); (v.fgm = v.fgm || {})[d.pn + '|' + d.pg] = { n: d.n, g: d.g, b: bondNow() - d.e * 52 - rint(0, 40), v: v0 }; if (v.partner && v.partner.n === d.pn) affTp(v.partner, `Hai conosciuto ${d.n}, ${d.g === 'f' ? 'sua figlia' : 'suo figlio'}`); return vitaFx(o); }
function mmDiv(d, soldi, dx, da, o) { const v = V(), x = (v.ex || []).find(z => z.n === d.x), a = d.am && v.amici.find(z => z.id === d.am); S.player.money = Math.max(0, (S.player.money || 0) - soldi); if (x) { x.v = clamp(x.v + dx, 0, 100); x.div = 2; } if (a && da) a.v = clamp(a.v + da, 0, 100); if (dx < 0) v.figli.forEach(f => { if (f.con === d.x) f.v = clamp(kidV(f) - 6, 0, 100); }); o._r += ` In tutto ${eur(soldi)}.`; return vitaFx(o); }
/* ---------- chi non c'è più ---------- */
function mmNonni() { const v = V(); if (!v.nn) { const a = ageNow(), q = a < 12 ? 0.92 : a < 20 ? 0.75 : a < 30 ? 0.4 : 0, z = () => (R() < q ? 1 : 0) + (R() < q ? 1 : 0); v.nn = { m: z(), f: z() }; } return v.nn; }
function mmMem(x) { const v = V(); x.at = bondNow(); x.s = S.season; x.w = S.week; x.next = x.at + 52; (v.mem = v.mem || []).push(x); if (v.mem.length > 24) v.mem.shift(); return x; }
function mmLut(p, w, chi) { V().lut = { at: bondNow(), p, w, chi }; }
function mmMorte(r, k) {   // una persona se ne va: resta il ricordo, e l'evento per salutarla
  const v = VF(), w = mmWho(r); if (!w || !['gen', 'fr', 'am'].includes(r.t)) return false; const o = w.o, sol = v.fam.gen.length === 2 && r.t === 'gen';
  const t2 = w.N, addio = k ? `Ha lottato a lungo, senza lamentarsi quasi mai. Stanotte se n'è andat${lgG(w.g)}, a ${w.eta} anni, con qualcuno accanto a tenere la mano.` : `Una telefonata all'alba, e dal modo in cui dicono il tuo nome hai già capito. ${w.N} se n'è andat${lgG(w.g)} all'improvviso, a ${w.eta} anni.`;
  const al = sol ? v.fam.gen.find(x => x !== o) : null, b2 = addio + (al ? ` ${al.id === 'ma' ? 'La mamma' : 'Papà'} è in cucina e ha apparecchiato per due, per abitudine.` : r.t === 'am' ? ' Il telefono è pieno di vostre foto.' : ' La casa, adesso, è piena di gente e vuota lo stesso.');
  if (!vitaSpawn('mm_lutto', { t2, b2, p: r.t === 'gen' ? 1.4 : 1, chi: r.t === 'gen' ? w.n : o.n, pr: r.t === 'gen' ? (r.id === 'ma' ? 'lei' : 'lui') : o.n })) return false;
  mmMem({ t: r.t, id: o.id, r: r.t === 'gen' ? o.r : r.t === 'fr' ? (w.g === 'f' ? 'sorella' : 'fratello') : (w.g === 'f' ? 'amica' : 'amico'), n: o.n, c: o.c, g: w.g, eta: w.eta });
  if (r.t === 'gen') { v.fam.gen = v.fam.gen.filter(x => x !== o); v.fam.sep = al ? v.fam.sep : null; if (al) v.fam.sol = bondNow(); const nf = 1 + v.fam.fr.filter(f => vaAge(f.nato) >= 18).length;
    v.ere = { at: bondNow() + rint(8, 14), da: o.r, casa: al ? 0 : 1, amt: Math.round((al ? rint(4000, 26000) : rint(70000, 170000)) / nf / 500) * 500 }; }
  else if (r.t === 'fr') v.fam.fr = v.fam.fr.filter(x => x !== o); else v.amici = v.amici.filter(x => x !== o);
  v.mal = (v.mal || []).filter(m => !(m.r.t === r.t && m.r.id === r.id));
  const cap = typeof tnCapo === 'function' ? tnCapo() : null; if (cap) addMsg(cap, 'Ti siamo vicini', vitaWho() === 'player' ? 'Abbiamo saputo. Prenditi il tempo che ti serve: la tua maglia non si muove da lì. Domenica giocheremo tutti con il lutto al braccio.' : 'Abbiamo saputo. Per qualche giorno pensiamo a tutto noi. Domenica la squadra scenderà in campo con il lutto al braccio.');
  return true;
}
/* ---------- quanto pesa ---------- */
function mmPeso() {
  const v = V(), now = bondNow(); let k = 0; (v.mal || []).forEach(m => { if (m.lv >= 2) k = Math.max(k, m.r.t === 'am' || m.lv === 3 ? 0.4 : 0.8); });
  if (v.lut) k += v.lut.p * Math.max(0, 1 - (now - v.lut.at) / v.lut.w); if (v.psi) k += [1, 0.5, 0.35][v.psi.h]; return Math.min(2, k);
}
function mmPesa() {
  const v = V(), k = mmPeso(), w = vitaWho(), p = S.player; if (!k) return; v.ser = clamp(v.ser - 0.45 * k, 0, 100);
  if (w === 'player') { p.morale = clamp(p.morale - 0.55 * k, 5, 100); if (v.psi && !v.psi.h && R() < 0.2) p.cond = clamp(p.cond - 2, 30, 100); }
  else if (w === 'coach') { if (S.coach.team && S.coach.job) S.coach.team.morale = clamp(S.coach.team.morale - 0.2 * k, 10, 100); }
  else if (S.exec && S.exec.board && S.exec.board.conf != null) S.exec.board.conf = clamp(S.exec.board.conf - 0.12 * k, 0, 100);
}
/* ---------- ogni settimana ---------- */
function mmGompertz(a) { return a < 50 ? 0 : 0.014 * Math.exp((a - 70) / 9) / 52; }
function mmFine(m) {   // com'è andata a finire: true se ha aperto una decisione
  const v = V(), w = mmWho(m.r), via = () => { v.mal = v.mal.filter(z => z !== m); }; if (!w) { via(); return false; }
  if (m.lv === 1) { via(); return false; }
  if (m.lv === 3) { if (m.h < 2 && R() < 0.4) { m.due = bondNow() + rint(8, 16); return false; } via(); mmUp(m.r, 6 + m.h); v.ser = clamp(v.ser + 3, 0, 100); addMsg('Vita', `${w.N} sta meglio`, `${w.N} ti ha mandato una foto: un tavolino al sole, due tazze. «Non è finita, ma oggi avevo voglia di uscire.»${m.h >= 2 ? ' Poi un secondo messaggio: «Tu c\'eri.»' : ''}`); return false; }
  if (m.mor && mmF() && ageNow() >= 18 && R() < clamp(0.3 + (w.eta - 70) / 50 + (m.ric || 0) * 0.15 - m.h * 0.05, 0.08, 0.75)) return mmMorte(m.r, m.k);
  via(); mmUp(m.r, 5); v.ser = clamp(v.ser + 7, 0, 100); if (S.player && vitaWho() === 'player') S.player.morale = clamp(S.player.morale + 5, 5, 100);
  addMsg('Vita', `${w.N}: una buona notizia`, `I medici sorridono, stavolta. Il peggio è passato: ${mmMal(m.k).n}, e adesso si può parlarne al passato. ${w.N} vuole festeggiare a tavola, con tutti. Anche con te.${m.h >= 3 ? ' «Senza di te non ce l\'avrei fatta.»' : ''}`);
  if (m.k !== 'inc' && (m.ric || 0) < 1 && R() < 0.14) (v.rica = v.rica || []).push({ at: bondNow() + rint(30, 90), r: m.r, k: m.k, mor: m.mor }); return false;
}
function mmWeek() {
  const v = VF(), now = bondNow(); if (S.mmW === now) return; const n = S.mmW == null ? 1 : clamp(now - S.mmW, 1, 3); S.mmW = now;
  if (S.player.status === 'retired' && vitaWho() === 'player') return; mmPesa(); const F = mmF(), a = ageNow(), pa = v.partner;
  if (v.lut && now - v.lut.at > v.lut.w) v.lut = null;
  if (v.psi) { const p = v.psi, d = now - p.at; if (p.h && d >= (p.h === 2 ? 14 : 22)) { v.psi = null; v.ser = clamp(v.ser + 12, 0, 100); if (vitaWho() === 'player') S.player.morale = clamp(S.player.morale + 8, 5, 100); addMsg('Vita', 'Un po\' di luce', 'Stamattina ti sei accorto di aver fischiettato sotto la doccia. Non c\'è stato un giorno preciso: è passata piano, come era arrivata. Adesso sai che si può chiedere aiuto.'); if (!vitaOpen() && p.h === 2 && R() < 0.5 && vitaSpawn('mm_racc', {})) return; } else if (!p.h && d >= 52) v.psi = null; }
  if (!F) { v.mal = []; v.rica = []; v.psi = null; }
  if (vitaOpen()) return;   // una cosa alla volta: il resto aspetta
  const ok = (k, w) => v.cd[k] == null || now - v.cd[k] >= w, go = (k, q, d) => R() < q * n && vitaSpawn(k, d || {});
  // ciò che è già successo va avanti
  for (const m of (v.mal || []).slice()) if (now >= m.due && mmFine(m)) return;
  if (v.ere && now >= v.ere.at) { const e = v.ere; v.ere = null; if (e.casa) { if (a >= 18 && vitaSpawn('mm_casa', { amt: e.amt })) return; } else if (e.amt && a >= 18) { S.player.money = (S.player.money || 0) + e.amt; addMsg('Vita', e.da === 'mamma' ? 'Quello che ha lasciato la mamma' : 'Quello che ha lasciato papà', `Il notaio legge in fretta. C'è un libretto con il tuo nome, aperto quando avevi sei anni: ${eur(e.amt)}. E una busta con tutti i tuoi ritagli di giornale, in ordine di data.`); } }
  const x = (v.ex || []).find(z => z.sp && !z.div && now - z.fine < 26); if (x && a >= 18) { x.div = 1; if (vitaSpawn('mm_div', { x: x.n })) return; }
  for (const z of (v.mem || [])) if (z.t !== 'nonno' && now >= z.next) { const y = Math.round((now - z.at) / 52); z.next = z.at + 52 * (y < 2 ? 2 : y + 5); if (F && vitaSpawn('mm_anniv', { id: z.id })) return; }
  if (v.psi && !v.psi.h && now - v.psi.at >= 10 && ok('mm_testa', 10) && go('mm_testa', 0.2)) return;
  if (F && v.rica && v.rica.length) { const q = v.rica.find(z => now >= z.at); if (q) { v.rica = v.rica.filter(z => z !== q); if (mmWho(q.r) && vitaSpawn('mm_grave', { r: q.r, k: q.k, mor: q.mor, ric: 1 })) return; } }
  if (!F) return;
  // un periodo buio tuo: arriva quando la serenità resta bassa a lungo
  v.mmB = v.ser < 36 ? (v.mmB || 0) + n : Math.max(0, (v.mmB || 0) - n);
  if (!v.psi && a >= 14 && ok('mm_testa', 104) && go('mm_testa', (v.mmB >= 6 ? 0.12 : mmPeso() > 0.6 && v.ser < 48 ? 0.012 : 0.0004) * F)) { v.mmB = 0; return; }
  // gli addii: i genitori solo da quando sei adulto
  if (a >= 18) for (const g of v.fam.gen.concat(v.fam.fr, v.amici)) {
    const t = v.fam.gen.includes(g) ? 'gen' : v.fam.fr.includes(g) ? 'fr' : 'am', r = { t, id: g.id }, e = t === 'am' ? affAge(g) : vaAge(g.nato), h = mmGompertz(e) * F * n * (t === 'gen' ? 1 : e < 66 ? 0 : 0.6); if (!h || R() >= h * 1.9 || (v.mal || []).some(m => m.r.id === g.id)) continue;
    if (v.lut && now - v.lut.at < 26) continue;
    if (R() < 0.3) { if (mmMorte(r)) return; } else { const L = MM_GRAVI.filter(z => z.m && e >= z.a[0]); if (L.length && vitaSpawn('mm_grave', { r, k: pick(L).k, mor: 1 })) return; }
  }
  const nn = mmNonni(); if (nn.m + nn.f && a >= 7 && !v.lut && go('mm_nonno', (nn.m + nn.f) * (0.012 + Math.max(0, a - 8) * 0.0035) / 52 * F)) return; if (a > 40) { nn.m = 0; nn.f = 0; }
  // le malattie di chi ti è vicino
  if (ok('mm_lieve', 20) && R() < 0.011 * F * n) { const L = shuffle(mmLista()); for (const r of L) { const w = mmWho(r), q = MM_LIEVI.filter(z => w.eta >= z.a[0] && w.eta <= z.a[1]); if (q.length && vitaSpawn('mm_lieve', { r, k: pick(q).k })) return; } }
  if (ok('mm_grave', 60) && R() < 0.0011 * F * n) { const L = shuffle(mmLista().filter(r => r.t !== 'kid')); for (const r of L) { const w = mmWho(r), q = MM_GRAVI.filter(z => w.eta >= z.a[0] && w.eta <= z.a[1]); if (q.length && w.eta >= 18 && vitaSpawn('mm_grave', { r, k: pick(q).k, mor: 0 })) return; } }
  if (ok('mm_buio', 80) && a >= 15 && R() < 0.0016 * F * n) { const r = pick(mmLista().filter(z => { const w = mmWho(z); return w.eta >= 16 && (a >= 18 || z.t !== 'pa'); })); if (r && vitaSpawn('mm_buio', { r })) return; }
  if (ok('mm_io', 30) && go('mm_io', 0.006 * F)) return;
  if (ok('mm_comp', 110) && go('mm_comp', 0.0022 * F)) return;
  // le famiglie che cambiano
  if (v.fam.gen.length === 2 && !v.fam.sep && a >= 8 && a <= 34 && go('mm_sepgen', 0.0002 * F)) return;
  for (const g of v.fam.gen) if (!g.np && vaAge(g.nato) < 78 && (v.fam.gen.length === 2 ? v.fam.sep && now - v.fam.sep > 40 : v.fam.sol && now - v.fam.sol > 90) && go('mm_npgen', 0.0045 * F, { id: g.id })) return;
  if (a >= 18) for (const z of (v.ex || [])) if (!z.np && now - z.fine > 26 && v.figli.some(f => f.con === z.n && vitaAge(f.b) < 18) && go('mm_npex', 0.008 * F, { x: z.n })) return;
  if (pa && a >= 26 && !pa.am0 && !pa.fgk && now - pa.since >= 6) { pa.fgk = 1; const e = naEta(pa, pa.since); if (e >= 28 && !pa.ric && !mmFgOf(pa) && !lgOurs(pa).length && R() < (e >= 36 ? 0.35 : 0.18) && now - pa.since < 60 && vitaSpawn('mm_fgpa', {})) return; }
  if (pa && pa.conv && mmFgOf(pa) && ok('mm_fgpa2', 130) && go('mm_fgpa2', 0.012)) return;
}
{ const _vw = vitaWeek; vitaWeek = function () { const r = _vw.apply(this, arguments); try { mmWeek(); } catch (e) { console.error(e); } return r; }; }
if (typeof spawnEvent === 'function') { const _se = spawnEvent; spawnEvent = function (ev) {   // un nonno che non c'è più non scrive
  if (ev && ev.from === 'Nonno' && S.vita && V().nn && !V().nn.m) return false; return _se.apply(this, arguments); }; }
/* ---------- i testi quando resta un genitore solo ---------- */
function mmTxt(t) {
  if (typeof t !== 'string' || !S.vita || !S.vita.fam) return t; const G = S.vita.fam.gen, ma = G.some(x => x.id === 'ma'), pp = G.some(x => x.id === 'pa'); if (ma === pp) return t;
  const s = ma ? { S: 'La mamma', s: 'la mamma', da: 'dalla mamma', a: 'alla mamma', con: 'con la mamma', di: 'della mamma' } : { S: 'Papà', s: 'papà', da: 'da papà', a: 'a papà', con: 'con papà', di: 'di papà' }, no = '(?! (?:amic|compagn|figli|ragazz|collegh|risparmi|piatt|allenat|nonn|tifos))';
  t = ma ? t.replace(/\bil papà che\b/g, 'la mamma che').replace(/«Ci manchi\./g, '«Mi manchi.').replace(/\bda papà(?![a-zà-ù])/g, s.da).replace(/\ba papà(?![a-zà-ù])/g, s.a).replace(/\bcon papà(?![a-zà-ù])/g, s.con).replace(/\bdi papà(?![a-zà-ù])/g, s.di).replace(/\bPapà(?![a-zà-ù])/g, s.S).replace(/(?<!(?:mi|tu|su)o )\bpapà(?![a-zà-ù])/g, s.s)
    : t.replace(/\bil papà che\b/g, 'papà che').replace(/\bla nonna che nasconde\b/g, 'il nonno che nasconde').replace(/«Ci manchi\./g, '«Mi manchi.').replace(/\bdalla mamma\b/g, s.da).replace(/\balla mamma\b/g, s.a).replace(/\bcon la mamma\b/g, s.con).replace(/\bdella mamma\b/g, s.di).replace(/\bLa mamma\b/g, s.S).replace(/\bla mamma\b/g, s.s);
  return t.replace(/\bi nonni non vedono\b/g, ma ? 'la nonna non vede' : 'il nonno non vede').replace(/\b[Ii] tuoi genitori\b/g, m => m[0] === 'I' ? s.S : s.s).replace(new RegExp('\\bI tuoi ci aspettano\\b', 'g'), s.S + ' ci aspetta').replace(new RegExp('\\b([Dd])ai (?:tuoi|miei)\\b' + no, 'g'), (m, d) => d === 'D' ? affCap(s.da) : s.da).replace(new RegExp('\\b([Cc])on i (?:tuoi|miei)\\b' + no, 'g'), (m, d) => d === 'C' ? affCap(s.con) : s.con).replace(new RegExp('\\bai (?:tuoi|miei)\\b' + no, 'g'), s.a);
}
const MM_EVT = /^(ag_|fe_|va_|v_)/;
if (typeof addMsg === 'function') { const _am = addMsg; addMsg = function (from, title, body, extra) { if (extra && extra.type === 'event' && MM_EVT.test(extra.ev || '')) { title = mmTxt(title); body = mmTxt(body); if (extra.opts) extra.opts = extra.opts.map(mmTxt); } return _am.call(this, from, title, body, extra); }; }
if (typeof resolveEvent === 'function') { const _re = resolveEvent; resolveEvent = function (id) { const r = _re.apply(this, arguments), m = S.msgs.find(z => z.id === id); if (m && MM_EVT.test(m.ev || '') && typeof m.res === 'string') { m.res = mmTxt(m.res); return mmTxt(r); } return r; }; }
/* ---------- nella pagina Vita ---------- */
if (typeof vpDo === 'function') { const _vd = vpDo; vpDo = function () { return mmTxt(_vd.apply(this, arguments)); }; }
if (typeof FAM_ACT !== 'undefined' && FAM_ACT.nonni) Object.defineProperty(FAM_ACT.nonni, 't', { get: () => VF().fam.gen.length > 1 ? ['La nonna ha cucinato per un esercito; il nonno racconta le solite storie ai nipoti.', 'Tre generazioni allo stesso tavolo.'] : ['Tre generazioni allo stesso tavolo.', 'Una pentola enorme, le foto di famiglia e i nipoti che fanno mille domande.'] });
function mmFaccia(x) { return typeof uiFace === 'function' ? uiFace(faceOfPerson({ n: x.n, c: x.c, id: x.id, g: x.g, eta: x.eta }, x.r), 40) : ''; }
function mmHTML() {
  const v = VF(), now = bondNow(), M = (v.mal || []).filter(m => mmWho(m.r)), mem = (v.mem || []).slice().reverse(), K = [];
  const st = M.map(m => { const w = mmWho(m.r), x = mmMal(m.k); return `<div class="aff-l"><span><b>${esc(w.N)}</b><br><span class="mute">${m.lv === 3 ? 'sta attraversando un periodo buio' : esc(x.n) + ', ' + (m.lv === 1 ? 'si sta riprendendo' : 'si sta curando')}</span></span><button data-mm="a:${m.id}"${m.ul != null && now - m.ul < 3 ? ' disabled' : ''}>Stai vicino ${esc(w.a)}</button></div>`; }).join('');
  if (v.lut) K.push(`Stai affrontando la perdita di ${esc(v.lut.chi === 'la mamma' ? 'tua madre' : v.lut.chi === 'papà' ? 'tuo padre' : v.lut.chi)}. Ci vuole tempo, e si vede anche nel lavoro.`);
  if (v.psi) K.push(v.psi.h === 2 ? 'Stai seguendo un percorso con uno specialista: un passo alla volta.' : v.psi.h ? 'È un periodo buio, ma ne stai parlando con chi ti vuole bene.' : 'È un periodo buio, e non lo sa nessuno. <button data-mm="t">Chiedo aiuto</button>');
  if (v.fam.sep && v.fam.gen.length === 2) K.push('I tuoi genitori si sono separati.');
  v.fam.gen.forEach(g => { if (g.np) K.push(`${g.id === 'ma' ? 'La mamma' : 'Papà'} sta con ${esc(g.np.n)}.`); }); (v.ex || []).forEach(x => { if (x.np && lgFiglio(x).length) K.push(`${esc(x.n)} sta con ${esc(x.np.n)}.`); });
  if (v.casaG) K.push('La casa dove sei cresciuto è ancora vostra.');
  return `<div class="card" style="grid-column:1/-1"><h3>Famiglia: i momenti difficili</h3>${st}${K.map(t => `<p style="margin:8px 0">${t}</p>`).join('')}${mem.length ? `<h4>Chi porti con te</h4><div class="aff-ps">${mem.map(x => `<span class="aff-p mm-r">${mmFaccia(x)}<span>${esc(x.n)}<small>${esc(x.r)}, ${x.eta} anni · ${vtQuando(x.s, x.w)}</small></span></span>`).join('')}</div>` : ''}${st || K.length || mem.length ? '' : '<p class="mute" style="margin-top:0">Per ora va tutto bene.</p>'}
   <p class="mute" style="font-size:.85rem;margin:12px 0 6px">Malattie, lutti e separazioni fanno parte della vita. Decidi tu quanto spesso.</p><div class="aff-q">${MM_LIV.map((t, i) => `<button data-mm="l:${i}"${(v.mmo || 0) === i ? ' class="pri" aria-pressed="true"' : ' aria-pressed="false"'}>${t}</button>`).join('')}</div></div>`;
}
if (typeof tnRowHTML === 'function') { const _tr = tnRowHTML; tnRowHTML = function () { const f = mmFgOf(V().partner); return _tr.apply(this, arguments) + (f ? `<span>${f.g === 'f' ? 'Sua figlia' : 'Suo figlio'}</span><span>${esc(f.n)}, ${vitaAge(f.b)} anni <span class="mute">${f.v >= 60 ? 'con te sta bene' : f.v >= 40 ? 'vi state conoscendo' : 'tiene le distanze'}</span></span>${f.f2 ? `<span>${f.f2.g === 'f' ? 'Sua figlia' : 'Suo figlio'}</span><span>${esc(f.f2.n)}, ${vitaAge(f.f2.b)} anni</span>` : ''}` : ''); }; }
if (typeof vitaPage === 'function') { const _vp = vitaPage; vitaPage = function () { let h = _vp.apply(this, arguments); try { h += mmHTML(); } catch (e) { console.error(e); } return h; }; }
function mmDo(k) {
  const v = V(), [a, b] = k.split(':');
  if (a === 'l') { v.mmo = +b; return ['I momenti difficili arriveranno come nella vita', 'I momenti difficili saranno rari', 'Niente più malattie, lutti e separazioni'][+b]; }
  if (a === 't') { const p = v.psi; if (!p) return ''; const m = S.msgs.find(z => z.ev === 'mm_testa' && z.state === 'open'); if (m) return 'Guarda la Posta: ti hanno appena chiesto come stai'; p.h = 2; p.at = bondNow(); v.ser = clamp(v.ser + 5, 0, 100); return 'Hai chiesto aiuto. È la parte più difficile, ed è fatta (serenità +5)'; }
  const m = (v.mal || []).find(z => z.id === +b); if (!m) return ''; if (m.ul != null && bondNow() - m.ul < 3) return 'Ci sei stato da poco'; m.ul = bondNow(); mmAiuta(m.id, 1, 5); v.ser = clamp(v.ser + 1, 0, 100); const w = mmWho(m.r); return `Un pomeriggio ${w.con}: per qualche ora si parla d'altro (rapporto +5)`;
}
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('[data-mm]'); if (!b) return; const t = mmDo(b.dataset.mm); if (t) toast(t); saveLocal(); render(); });
