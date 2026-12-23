/* V.0.69.0 — La tattica come in FM27: istruzioni di squadra, portiere, calci piazzati, ruoli con e senza palla.
   Oltre ai due moduli (con e senza palla), alla mentalità e ai battitori c'erano solo pochi comandi in partita.
   Adesso l'allenatore decide:
   - in possesso: ampiezza, ritmo, passaggi, zona d'attacco, cross, tiri, costruzione dal basso;
   - in transizione: cosa fare quando si recupera e quando si perde il pallone;
   - senza palla: linea difensiva, linea e intensità del pressing, fuorigioco, marcatura, contrasti, dove spingere l'avversario;
   - il portiere: rinvio, ritmo delle rimesse, portiere libero;
   - i calci piazzati: schema sugli angoli, punizioni laterali, rimesse, marcatura sugli angoli contro, chi resta dietro;
   - per ogni titolare un ruolo con la palla e un compito senza palla.
   Tutto pesa: sulla forza (se le istruzioni si adattano ai giocatori che hai), sulla partita minuto per minuto (gol fatti e
   subiti, angoli, gol da palla inattiva, falli e cartellini, partite più aperte o più chiuse), sulla stanchezza e
   sull'intesa (le istruzioni nuove vanno imparate). */

// ogni opzione: a = quanto attacchi (moltiplica i tuoi gol attesi), d = quanto concedi (moltiplica i loro),
// ang = angoli, sq = gol da calcio piazzato, foul = falli, fat = fatica, rq = cosa serve ai giocatori (gruppo: attributi)
const TI = {
  pos: { n: 'In possesso', l: {
    amp: { n: 'Ampiezza', o: { str: { n: 'Stretta', a: 0.98, d: 0.98, ang: 0.85, rq: { C: { pas: 1, tec: 1 } } }, nor: { n: 'Normale' }, lar: { n: 'Larga', a: 1.03, d: 1.02, ang: 1.2, rq: { F: { vel: 1, dri: 1 } } } } },
    rit: { n: 'Ritmo', o: { bas: { n: 'Basso, si gestisce', a: 0.95, d: 0.93, fat: 0.92, rq: { C: { pas: 1, dec: 1 } } }, nor: { n: 'Normale' }, alt: { n: 'Alto', a: 1.06, d: 1.05, fat: 1.12, rq: { T: { res: 1 } } } } },
    pas: { n: 'Passaggi', o: { cor: { n: 'Corti, palla a terra', a: 1.0, d: 0.97, rq: { T: { pas: 1, tec: 1 } } }, mis: { n: 'Misti' }, dir: { n: 'Diretti, in verticale', a: 1.04, d: 1.02, rq: { C: { pas: 1, dec: 1 }, A: { vel: 1 } } }, lun: { n: 'Lanci lunghi', a: 1.01, d: 1.0, rq: { A: { for: 2, vel: 1 } } } } },
    zon: { n: 'Dove si attacca', o: { cen: { n: 'Per vie centrali', ang: 0.9, rq: { C: { pas: 1, tec: 1 }, A: { dri: 1 } } }, mis: { n: 'Dappertutto' }, fas: { n: 'Sulle fasce', ang: 1.2, rq: { F: { vel: 1, pas: 1 } } } } },
    cro: { n: 'Cross', o: { bas: { n: 'Bassi e tesi', rq: { F: { vel: 1, tec: 1 } } }, mis: { n: 'Misti' }, alt: { n: 'Alti in area', ang: 1.1, sq: 1.05, rq: { A: { for: 2 } } }, no: { n: 'Pochi cross', ang: 0.85 } } },
    tir: { n: 'Tiri', o: { paz: { n: 'Pazienza: si entra in area', a: 0.98, d: 0.97, rq: { T: { tec: 1, dec: 1 } } }, nor: { n: 'Normale' }, fuo: { n: 'Tira da fuori', a: 1.01, far: 1.6, rq: { C: { tir: 2 } } } } },
    cos: { n: 'Costruzione', o: { bas: { n: 'Dal basso', a: 1.01, d: 1.04, rq: { D: { pas: 1, tec: 1 }, P: { pas: 1 } } }, mis: { n: 'Mista' }, sal: { n: 'Salta il centrocampo', a: 0.99, d: 0.98, rq: { A: { for: 1, vel: 1 } } } } }
  } },
  tra: { n: 'Transizioni', l: {
    rec: { n: 'Palla recuperata', o: { con: { n: 'Contropiede subito', a: 1.05, d: 1.02, rq: { A: { vel: 2 }, C: { pas: 1 } } }, nor: { n: 'Come viene' }, rio: { n: 'Riorganizzarsi', a: 0.97, d: 0.96 } } },
    per: { n: 'Palla persa', o: { cpr: { n: 'Contropressing', a: 1.03, d: 0.98, fat: 1.08, foul: 1.1, rq: { T: { res: 1, det: 1 } } }, nor: { n: 'Come viene' }, rip: { n: 'Ripiegare', a: 0.97, d: 0.95 } } }
  } },
  def: { n: 'Senza palla', l: {
    lin: { n: 'Linea difensiva', o: { bas: { n: 'Bassa', a: 0.96, d: 0.93, rq: { D: { mar: 1, pos: 1 } } }, med: { n: 'Media' }, alt: { n: 'Alta', a: 1.04, d: 1.04, rq: { D: { vel: 2, pos: 1 } } } } },
    pre: { n: 'Linea di pressione', o: { bas: { n: 'Bassa (blocco basso)', a: 0.95, d: 0.94 }, med: { n: 'Di metà campo' }, alt: { n: 'Alta', a: 1.05, d: 1.02, fat: 1.06, rq: { A: { res: 1, det: 1 } } } } },
    int: { n: 'Intensità del pressing', o: { bas: { n: 'Bassa', d: 1.02, fat: 0.94 }, nor: { n: 'Normale' }, alt: { n: 'Alta', a: 1.03, d: 0.97, fat: 1.12, foul: 1.15, rq: { T: { res: 2, det: 1 } } } } },
    off: { n: 'Trappola del fuorigioco', o: { no: { n: 'No' }, si: { n: 'Sì', d: 0.97, rq: { D: { pos: 2, dec: 1 } } } } },
    mar: { n: 'Marcatura', o: { zon: { n: 'A zona', rq: { D: { pos: 1 } } }, mis: { n: 'Mista' }, uom: { n: 'A uomo', d: 0.98, foul: 1.1, fat: 1.04, rq: { D: { mar: 2, con: 1 } } } } },
    con: { n: 'Contrasti', o: { cal: { n: 'Restare in piedi', d: 1.02, foul: 0.8 }, nor: { n: 'Normali' }, dur: { n: 'Duri', d: 0.98, foul: 1.3, rq: { T: { con: 1, for: 1 } } } } },
    fas: { n: 'Dove spingere l\'avversario', o: { est: { n: 'Verso l\'esterno', d: 0.98, ang: 1, rq: { D: { for: 1 } } }, nor: { n: 'Indifferente' }, cen: { n: 'Verso il centro', d: 0.99, rq: { C: { con: 1, pos: 1 } } } } }
  } },
  gk: { n: 'Portiere', l: {
    rin: { n: 'Rinvio', o: { cor: { n: 'Corto ai difensori', a: 1.01, d: 1.03, rq: { D: { pas: 1 } } }, mis: { n: 'Misto' }, lun: { n: 'Lungo agli attaccanti', a: 0.99, d: 0.99, rq: { A: { for: 2 } } } } },
    tem: { n: 'Rimesse', o: { cal: { n: 'Con calma', a: 0.99, d: 0.98 }, nor: { n: 'Normali' }, vel: { n: 'Veloci', a: 1.03, d: 1.01 } } },
    lib: { n: 'Portiere', o: { tra: { n: 'Tradizionale, tra i pali' }, lib: { n: 'Libero: esce e accorcia', d: 0.98, rq: { P: { vel: 2, dec: 1 } } } } }
  } },
  sp: { n: 'Calci piazzati', l: {
    ang: { n: 'Angoli a favore', o: { pri: { n: 'Primo palo, spizzata', sq: 1.08, rq: { A: { for: 1 }, D: { for: 1 } } }, sec: { n: 'Secondo palo', sq: 1.08, rq: { D: { for: 2 } } }, dis: { n: 'Sul dischetto, a rimorchio', sq: 1.05, rq: { C: { tir: 2 } } }, cor: { n: 'Corto e cross', sq: 1.02, rq: { C: { pas: 1, tec: 1 } } }, mis: { n: 'Variare' } } },
    pun: { n: 'Punizioni laterali', o: { cro: { n: 'Cross in area', sq: 1.04, rq: { D: { for: 1 } } }, sch: { n: 'Schema', sq: 1.03, rq: { C: { pas: 1, dec: 1 } } }, mis: { n: 'Variare' } } },
    rim: { n: 'Rimesse laterali', o: { cor: { n: 'Corte' }, lun: { n: 'Lunghe in area', sq: 1.04, rq: { D: { for: 2 } } } } },
    dif: { n: 'Angoli contro', o: { zon: { n: 'A zona', rq: { D: { pos: 2 } } }, uom: { n: 'A uomo', rq: { D: { mar: 2 } } }, mis: { n: 'Mista' } } },
    die: { n: 'Chi resta dietro sui nostri angoli', o: { uno: { n: 'Uno', sq: 1.04, d: 1.02 }, due: { n: 'Due' }, tre: { n: 'Tre', sq: 0.95, d: 0.98 } } }
  } }
};
const TI_DEF = { amp: 'nor', rit: 'nor', pas: 'mis', zon: 'mis', cro: 'mis', tir: 'nor', cos: 'mis', rec: 'nor', per: 'nor', lin: 'med', pre: 'med', int: 'nor', off: 'no', mar: 'mis', con: 'nor', fas: 'nor', rin: 'mis', tem: 'nor', lib: 'tra', ang: 'mis', pun: 'mis', rim: 'cor', dif: 'mis', die: 'due' };
const TI_MENT = { dif: { n: 'Difensiva', a: 0.85, d: 0.85 }, cau: { n: 'Cauta', a: 0.93, d: 0.92 }, eq: { n: 'Equilibrata' }, pos: { n: 'Propositiva', a: 1.06, d: 1.04 }, off: { n: 'Offensiva', a: 1.14, d: 1.12 } };
// combinazioni che non stanno in piedi
const TI_BAD = [[{ lin: 'alt', int: 'bas' }, 'Linea alta senza pressione sul pallone: lanci alle spalle facili per loro'], [{ lin: 'bas', pre: 'alt' }, 'Pressing alto e linea bassa: la squadra si allunga'],
  [{ cos: 'bas', rin: 'lun' }, 'Costruzione dal basso con il portiere che lancia lungo: si contraddice'], [{ pas: 'cor', cos: 'sal' }, 'Passaggi corti e centrocampo saltato: non si capisce come giocare'],
  [{ rec: 'con', rit: 'bas' }, 'Contropiede con il ritmo basso: le ripartenze muoiono'], [{ per: 'cpr', pre: 'bas' }, 'Contropressing con il blocco basso: corse a vuoto'], [{ off: 'si', lin: 'bas' }, 'Fuorigioco con la linea bassa: non serve a niente']];

/* ——— ruoli: con la palla (cosa fa) e senza (che compito ha) ——— */
const ROLE_A = {
  P: { tra: ['Portiere', { rif: 2, pre: 2, pos: 1 }], cos: ['Portiere costruttore', { pas: 2, tec: 1, dec: 1, rif: 1 }, { a: 1.01 }], lib: ['Portiere libero', { vel: 2, dec: 1, rif: 1 }, { d: 0.99 }] },
  DC: { dc: ['Difensore centrale', { mar: 2, con: 2, pos: 1 }], sto: ['Stopper', { con: 2, for: 2, det: 1 }, { foul: 1.04 }], cop: ['Centrale di copertura', { pos: 2, vel: 2, dec: 1 }, { d: 0.99 }], cos: ['Centrale costruttore', { pas: 2, tec: 1, pos: 1 }, { a: 1.01 }], lbr: ['Libero che avanza', { pas: 1, tec: 1, dri: 1, pos: 1 }, { a: 1.015, d: 1.01 }] },
  T: { ter: ['Terzino', { mar: 1, vel: 1, res: 1, pas: 1 }], spi: ['Terzino di spinta', { vel: 2, res: 2, pas: 1 }, { a: 1.015, d: 1.01, ang: 1.04 }], blo: ['Terzino bloccato', { mar: 2, pos: 2 }, { d: 0.99 }], inv: ['Terzino che entra in mezzo', { pas: 2, tec: 1, dec: 1 }, { a: 1.01 }] },
  MED: { med: ['Mediano', { con: 2, pos: 2, res: 1 }, { d: 0.99 }], reg: ['Regista arretrato', { pas: 2, tec: 1, dec: 2 }, { a: 1.015 }], inc: ['Incontrista', { con: 2, res: 2, det: 1 }, { d: 0.985, foul: 1.04 }], mez: ['Centrale tra i difensori', { pos: 2, pas: 1, mar: 1 }, { d: 0.99 }] },
  C: { bxb: ['Box to box', { res: 2, pas: 1, tir: 1, con: 1 }, { a: 1.01 }], mez: ['Mezzala', { pas: 1, dri: 1, tec: 1, res: 1 }, { a: 1.01 }], reg: ['Regista', { pas: 2, dec: 2, tec: 1 }, { a: 1.015 }], inc: ['Incursore', { tir: 2, vel: 1, dec: 1 }, { a: 1.02, d: 1.005 }], dif: ['Centrocampista difensivo', { con: 2, pos: 2 }, { d: 0.99 }] },
  TRQ: { trq: ['Trequartista', { tec: 2, pas: 2, dri: 1 }, { a: 1.015 }], rif: ['Rifinitore', { pas: 2, dec: 2 }, { a: 1.015 }], sec: ['Seconda punta', { tir: 2, dri: 1, vel: 1 }, { a: 1.02 }], inc: ['Incursore', { tir: 1, vel: 1, res: 1 }, { a: 1.01 }] },
  E: { est: ['Esterno', { vel: 1, res: 2, pas: 1 }], tor: ['Ala tornante', { res: 2, mar: 1, vel: 1 }, { d: 0.99 }], inv: ['Esterno a piede invertito', { dri: 2, tir: 1, tec: 1 }, { a: 1.015 }] },
  W: { ala: ['Ala', { vel: 2, dri: 2, pas: 1 }, { ang: 1.05 }], inv: ['Ala invertita', { dri: 2, tir: 2, tec: 1 }, { a: 1.02 }], att: ['Attaccante esterno', { tir: 2, vel: 2 }, { a: 1.02, d: 1.005 }], rac: ['Ala di raccordo', { pas: 2, tec: 1, dec: 1 }, { a: 1.01 }] },
  PC: { cen: ['Centravanti', { tir: 2, for: 1, pos: 1 }], pes: ['Punta di peso', { for: 3, tir: 1 }, { sq: 1.03 }], mob: ['Punta mobile', { vel: 2, dri: 1, tir: 1 }, { a: 1.01 }], fal: ['Falso nueve', { pas: 2, tec: 2, dec: 1 }, { a: 1.01 }], are: ['Attaccante d\'area', { tir: 3, pos: 1 }, { a: 1.01 }], pre: ['Punta che pressa', { res: 2, det: 2, vel: 1 }, { d: 0.99, fat: 1.01 }] }
};
const ROLE_D = {
  P: { pal: ['Tra i pali', {}], esc: ['Esce alto', { vel: 1, dec: 1 }, { d: 0.995 }] },
  DC: { cop: ['Copre lo spazio', { pos: 2 }], ant: ['Esce in anticipo', { con: 1, vel: 1, dec: 1 }, { d: 0.995, foul: 1.02 }], mar: ['Marcatura stretta', { mar: 2 }, { d: 0.995 }] },
  T: { rie: ['Rientra sempre', { res: 1, pos: 1 }, { d: 0.99 }], lar: ['Resta largo', {}, { a: 1.005 }], str: ['Stringe al centro', { pos: 1, mar: 1 }, { d: 0.995 }] },
  C: { sch: ['Schermo davanti alla difesa', { pos: 2 }, { d: 0.99 }], pre: ['Pressa in avanti', { res: 2, det: 1 }, { d: 0.995, fat: 1.01 }], zon: ['Copre la zona', { pos: 1, dec: 1 }], uom: ['Segue l\'uomo', { mar: 2, res: 1 }, { d: 0.995, foul: 1.02 }] },
  W: { rie: ['Rientra a dare una mano', { res: 2 }, { d: 0.99, a: 0.995 }], pre: ['Pressa il terzino', { res: 1, det: 1 }, { fat: 1.01 }], alt: ['Resta alto per ripartire', { vel: 1 }, { a: 1.01, d: 1.01 }] },
  A: { pre: ['Pressa i centrali', { res: 2, det: 1 }, { fat: 1.01, d: 0.995 }], sch: ['Schermo sul loro regista', { pos: 1, dec: 1 }, { d: 0.995 }], alt: ['Resta alto per la ripartenza', { vel: 1 }, { a: 1.01, d: 1.005 }] }
};
function roleGrpA(code) { const g = SLOT_G[code] || code; return g === 'P' ? 'P' : g === 'DC' ? 'DC' : g === 'TS' || g === 'TD' ? 'T' : g === 'MED' ? 'MED' : g === 'CC' || g === 'MEZ' ? 'C' : g === 'TRQ' ? 'TRQ' : g === 'ES' || g === 'ED' ? 'E' : g === 'AS' || g === 'AD' ? 'W' : 'PC'; }
function roleGrpD(code) { const g = SLOT_G[code] || code; return g === 'P' ? 'P' : g === 'DC' ? 'DC' : g === 'TS' || g === 'TD' ? 'T' : g === 'MED' || g === 'CC' || g === 'MEZ' || g === 'TRQ' ? 'C' : g === 'ES' || g === 'ED' || g === 'AS' || g === 'AD' ? 'W' : 'A'; }
function roleOf(tc, s, ph) { const G = ph === 'a' ? ROLE_A[roleGrpA(s.ca)] : ROLE_D[roleGrpD(s.cd)], k = (tc[ph === 'a' ? 'ra' : 'rd'] || {})[s.i]; return G[k] ? k : Object.keys(G)[0]; }
function roleScore(x, w) { const at = cmAt(x), ks = Object.keys(w); if (!ks.length) return 11; const tot = ks.reduce((a, k) => a + w[k], 0); return ks.reduce((a, k) => a + (at[k] || 10) * w[k], 0) / tot; }

/* ——— lettura delle istruzioni ——— */
function tiOf(t) { const tc = tacOf(t); if (!tc.ti) tc.ti = Object.assign({}, TI_DEF); Object.keys(TI_DEF).forEach(k => { if (!tc.ti[k]) tc.ti[k] = TI_DEF[k]; }); if (!TI_MENT[tc.ment]) tc.ment = 'eq'; if (tc.tiFam == null) tc.tiFam = 60; return tc.ti; }
function tiOpt(k, v) { for (const g of Object.values(TI)) if (g.l[k]) return g.l[k].o[v] || null; return null; }
function tiGrpAvg(xi, sl, g, at) {
  const L = xi.map((x, i) => [x, sl[i]]).filter(([x, s]) => x && s).filter(([x, s]) => { const p = SLOT_G[s.ca] || s.ca, r = PG_R[p];
    return g === 'T' ? p !== 'P' : g === 'F' ? /^(TS|TD|ES|ED|AS|AD)$/.test(p) : g === r; });
  if (!L.length) return null; const tot = Object.values(at).reduce((a, b) => a + b, 0);
  return L.reduce((a, [x]) => a + Object.entries(at).reduce((q, [k, w]) => q + (cmAt(x)[k] || 10) * w, 0) / tot, 0) / L.length;
}
// il profilo: quanto attacchi, quanto concedi, angoli, palle inattive, falli, fatica, coerenza (−1…+1) e note
function tiProfile(t, xi) {
  const tc = tacOf(t), ti = tiOf(t), sl = tacSlots(t); xi = xi || tacXI(t, false);
  const P = { a: 1, d: 1, ang: 1, sq: 1, foul: 1, fat: 1, far: 1, fit: 0, notes: [], good: [] };
  const mul = o => { if (!o) return; ['a', 'd', 'ang', 'sq', 'foul', 'fat', 'far'].forEach(k => { if (o[k]) P[k] *= o[k]; }); };
  mul(TI_MENT[tc.ment]);
  let fs = 0, fn = 0;
  Object.entries(ti).forEach(([k, v]) => { const o = tiOpt(k, v); if (!o) return; mul(o);
    if (o.rq) Object.entries(o.rq).forEach(([g, at]) => { const avg = tiGrpAvg(xi, sl, g, at); if (avg == null) return; const sc = clamp((avg - 11) / 4, -1, 1); fs += sc; fn++;
      const lab = TI_LAB[k] ? TI_LAB[k] : ''; if (sc <= -0.5) P.notes.push(`${tiName(k)} «${o.n.toLowerCase()}»: ${TI_GRP[g]} non ${TI_GRP[g].endsWith('e') ? 'hanno' : 'hanno'} le qualità (${Object.keys(at).map(z => AT_S[z]).join(', ')})`); else if (sc >= 0.6) P.good.push(`${tiName(k)} «${o.n.toLowerCase()}»`); void lab; }); });
  // i ruoli: quanto il giocatore è adatto a quello che gli chiedi
  let rs = 0, rn = 0;
  sl.forEach((s, i) => { const x = xi[i]; if (!x) return;
    ['a', 'd'].forEach(ph => { const G = ph === 'a' ? ROLE_A[roleGrpA(s.ca)] : ROLE_D[roleGrpD(s.cd)], r = G[roleOf(tc, s, ph)]; if (!r) return; if (roleOf(tc, s, ph) !== Object.keys(G)[0]) mul(r[2]);   // il ruolo di base non sposta niente
      if (Object.keys(r[1]).length) { const sc = clamp((roleScore(x, r[1]) - roleScore(x, { tec: 1, pas: 1, pos: 1, dec: 1, vel: 1, res: 1, for: 1, mar: 1, con: 1, tir: 1 })) / 3, -1, 1); rs += sc; rn++;
        if (sc <= -0.6 && (tc[ph === 'a' ? 'ra' : 'rd'] || {})[s.i]) P.notes.push(`${x.cognome} come «${r[0].toLowerCase()}»: non è il suo`); } }); });
  let bad = 0; TI_BAD.forEach(([c, txt]) => { if (Object.entries(c).every(([k, v]) => ti[k] === v)) { P.notes.unshift(txt); bad++; } });
  P.fit = clamp((fn ? fs / fn : 0) * 0.7 + (rn ? rs / rn : 0) * 0.3 - bad * 0.2, -1, 1);
  if (bad) { P.d *= Math.pow(1.05, bad); P.a *= Math.pow(0.98, bad); }
  // le istruzioni spostano gli equilibri, non li ribaltano
  const cmp = (v, f, lo, hi) => clamp(1 + (v - 1) * f, lo, hi);
  P.a = cmp(P.a, 0.55, 0.78, 1.25); P.d = cmp(P.d, 0.55, 0.78, 1.25); P.fat = cmp(P.fat, 0.6, 0.85, 1.25); P.foul = cmp(P.foul, 0.8, 0.7, 1.5); P.ang = cmp(P.ang, 0.8, 0.7, 1.4); P.sq = cmp(P.sq, 0.9, 0.85, 1.2);
  P.d *= 1 + Math.max(0, -P.fit) * 0.06; P.a *= 1 + P.fit * 0.04;   // istruzioni che non stanno in piedi costano gol
  return P;
}
const TI_GRP = { D: 'i difensori', C: 'i centrocampisti', A: 'gli attaccanti', P: 'il portiere', F: 'gli esterni', T: 'i giocatori' };
const TI_LAB = {};
function tiName(k) { for (const g of Object.values(TI)) if (g.l[k]) return g.l[k].n; return k; }

/* ——— 1) la forza: coerenza e intesa ——— */
{ const _ts = tacStrength; tacStrength = function (t, xi) { const v = _ts.apply(this, arguments); try { if (!v || !t || !t.tac) return v; const P = tiProfile(t, xi), f = tacOf(t).tiFam;
    return v + P.fit * 1.2 * (0.5 + f / 200) - (100 - f) / 100 * 0.4; } catch (x) { return v; } }; }
// l'intesa sulle istruzioni: cresce ogni settimana, cala quando le cambi
function tiSig(t) { const tc = tacOf(t); return JSON.stringify([tc.ti, tc.ment, tc.ra, tc.rd]); }
{ const _tw = tacWeek; tacWeek = function () { const r = _tw.apply(this, arguments); try { const co = S.coach, t = co && co.team; if (t && co.job && co.job.role === 'capo' && t.tac) { tiOf(t); const tc = t.tac, a = co.attrs || {};
      tc.tiFam = clamp(tc.tiFam + 4 + ((a.tat || 10) - 10) / 3 + (typeof weekFocus === 'function' ? Math.min(2, (weekFocus().sch || 0) + (weekFocus().pal || 0)) : 0), 0, 100); } } catch (x) { console.error(x); } return r; }; }
function tiChanged(t, before) { const tc = tacOf(t); if (tiSig(t) !== before) tc.tiFam = Math.max(25, tc.tiFam - 12); }

/* ——— 2) la partita minuto per minuto ——— */
let TI_CTX = null;   // la partita in corso della tua squadra: { cid }
function tiMine() { const co = S.coach; return S.mode === 'coach' && co && co.job && co.job.role === 'capo' && co.job.team === 'S' && co.team && co.team.tac && typeof jobFormat === 'function' && jobFormat().n === 11 ? co.team : null; }
function tiOppStyle(cid) { try { const z = typeof dbOn === 'function' && dbOn() && typeof coachOfClub === 'function' ? coachOfClub(cid, 'S') : null; return z ? z.style : ['tec', 'fis', 'tat'][Math.abs(cid * 7) % 3]; } catch (x) { return 'tat'; } }
function tiMatchMods(t, oppId) {
  const P = tiProfile(t), ti = tiOf(t), st = tiOppStyle(oppId); let a = P.a, d = P.d;
  // contro chi giochi: la linea alta soffre le squadre fisiche e veloci, il pressing alto disturba chi gioca palla a terra
  if (st === 'fis' && ti.lin === 'alt') d *= 1.05; if (st === 'fis' && ti.mar === 'uom') d *= 0.98;
  if (st === 'tec' && (ti.int === 'alt' || ti.pre === 'alt')) a *= 1.03; if (st === 'tec' && ti.lin === 'bas') d *= 1.02;
  if (st === 'tat' && ti.rec === 'con') a *= 1.02;
  return { a, d, ang: P.ang, sq: P.sq, foul: P.foul, fat: P.fat, far: P.far, st };
}
{ const _sr = simRound; simRound = function (comp, wk, pm) { const t = tiMine(); TI_CTX = t && pm && pm.clubId === S.coach.job.clubId ? { comp, wk, cid: pm.clubId } : null; try { return _sr.apply(this, arguments); } finally { TI_CTX = null; } }; }
{ const _cg = lmCupGame; lmCupGame = function (h, a, o) { const t = tiMine(), cid = t ? S.coach.job.clubId : null; TI_CTX = t && (h === cid || a === cid) ? { cup: 1, my: h === cid ? 0 : 1, opp: h === cid ? a : h } : null; try { return _cg.apply(this, arguments); } finally { TI_CTX = null; } }; }
{ const _lm = liveMatch; liveMatch = function (sh, sa, neutral, tl) {
    const M = _lm.apply(this, arguments); const t = tiMine(); if (!t || tl || !TI_CTX) return M;
    try { let my = null, opp = null;
      if (TI_CTX.cup) { my = TI_CTX.my; opp = TI_CTX.opp; }
      else { const c = TI_CTX.comp, r = c.weeks.indexOf(TI_CTX.wk), pair = r >= 0 && c.rounds[r] ? c.rounds[r].find(p => p[0] === TI_CTX.cid || p[1] === TI_CTX.cid) : null; if (!pair) return M; my = pair[0] === TI_CTX.cid ? 0 : 1; opp = pair[1 - my]; }
      M.ti = Object.assign({ my }, tiMatchMods(t, opp)); lmPlay(M, 0); } catch (x) { console.error(x); }
    return M; }; }
// le istruzioni pesano su ogni minuto giocato da qui in avanti (anche dopo un cambio in partita)
{ const _lp = lmPlay; lmPlay = function (M, from, rr) {
    if (!M || !M.ti) return _lp.apply(this, arguments);
    const T = M.ti, my = T.my, op = 1 - my, m0 = M.mod.slice(); M.mod = m0.slice(); M.mod[my] *= T.a; M.mod[op] *= T.d;
    try { _lp.apply(this, arguments); } finally { M.mod = m0; }
    rr = lmRng(M.seed + from * 13 + 991); const add = [];
    M.ev.forEach(e => { if (e.k < from) return;
      // angoli in più o in meno e gol da palla inattiva
      if (e.t === 'ang' && e.s === my && T.sq > 1 && rr() < (T.sq - 1) * 0.45) add.push({ k: e.k, s: my, t: 'gol', sp: 1 });
      if (e.t === 'ang' && e.s === op && T.sq < 1 && rr() < (1 - T.sq) * 0.3) add.push({ k: e.k, s: op, t: 'gol', sp: 1 });
      if (e.t === 'fuori' && e.s === my && T.far > 1 && rr() < 0.25) e.far = 1;
    });
    for (let k = from; k < M.len; k++) {
      if (T.ang > 1 && rr() < 0.055 * (T.ang - 1)) add.push({ k, s: my, t: 'ang' });
      if (T.foul > 1 && rr() < 0.13 * (T.foul - 1)) { const e = { k, s: my, t: 'fallo' }; if (rr() < 0.18) e.c = rr() < 0.05 ? 'r' : 'y'; add.push(e); }
    }
    if (T.ang < 1) M.ev = M.ev.filter(e => !(e.k >= from && e.t === 'ang' && e.s === my && rr() < 1 - T.ang));
    if (T.foul < 1) M.ev = M.ev.filter(e => !(e.k >= from && e.t === 'fallo' && e.s === my && !e.c && rr() < 1 - T.foul));
    // FC 27: chi perde cambia atteggiamento nell'ultima mezz'ora (partita più aperta, da tutte e due le parti)
    if (from < M.len) { let g = [0, 0]; M.ev.concat(add).filter(e => e.t === 'gol' && e.k < 60).forEach(e => g[e.s]++);
      const lose = g[op] < g[my] ? op : g[my] < g[op] ? -1 : null;
      if (lose === op) { for (let k = Math.max(from, 60); k < M.len; k++) { if (rr() < 0.006) add.push({ k, s: op, t: 'gol', ch: 1 }); if (rr() < 0.005) add.push({ k, s: my, t: 'gol', ch: 1 }); } M.chase = 1; } }
    if (add.length) { M.ev = M.ev.concat(add).sort((a, b) => a.k - b.k); add.forEach(e => { if (e.t === 'gol' && e.sp) M.ev.push({ k: e.k, s: e.s, t: 'ang', dup: 1 }); }); M.ev.sort((a, b) => a.k - b.k); }
    lmScore(M);
  }; }
// la cronaca racconta lo schema
const TI_ANG_TXT = { pri: ['schema sul primo palo: spizzata e deviazione vincente', 'angolo sul primo palo, sponda di testa e tap-in'], sec: ['palla sul secondo palo, stacco imperioso del difensore salito', 'traiettoria a uscire sul secondo palo: colpo di testa all\'angolino'], dis: ['angolo basso al limite, tiro al volo a rimorchio dal dischetto', 'schema a rimorchio: palla indietro e conclusione dal dischetto'], cor: ['angolo battuto corto, triangolo e cross basso: il più lesto la spinge dentro', 'corto, uno-due e cross dal fondo: gol'] };
{ const _gt = lmGoalTxt; lmGoalTxt = function (LM, e) { const T = LM.M && LM.M.ti, s = _gt.apply(this, arguments);
    if (T && e.s === T.my && /calcio d'angolo|angolo|l'angolo/.test(s)) { const tc = S.coach && S.coach.team && S.coach.team.tac, k = tc && tc.ti ? tc.ti.ang : 'mis'; const L = TI_ANG_TXT[k]; if (L) return pick2(lmRng(LM.M.seed + e.k)(), L); }
    if (T && e.s === T.my && S.coach && S.coach.team && !/angolo|rigore|punizione/.test(s) && tiOf(S.coach.team).rec === 'con' && lmRng(LM.M.seed + e.k * 3)() < 0.35) return 'ripartenza fulminea dopo il recupero palla: tre passaggi e tiro';
    if (T && e.s === T.my && S.coach && S.coach.team && !/angolo|rigore|punizione/.test(s) && (tiOf(S.coach.team).per === 'cpr' || tiOf(S.coach.team).pre === 'alt') && lmRng(LM.M.seed + e.k * 5)() < 0.3) return 'pressione alta, palla rubata al limite della loro area e conclusione immediata';
    return s; }; }
{ const _hp = lmHowPlays; lmHowPlays = function (LM, s) { const r = _hp.apply(this, arguments); try { const T = LM.M && LM.M.ti; if (T && s === T.my) { const t = S.coach.team, ti = tiOf(t), tc = t.tac;
      return r + ` · ${TI_MENT[tc.ment].n.toLowerCase()}, ${tiOpt('pas', ti.pas).n.toLowerCase()}, pressing ${{ bas: 'basso', nor: 'normale', alt: 'alto' }[ti.int]}, linea ${{ bas: 'bassa', med: 'media', alt: 'alta' }[ti.lin]}`; } } catch (x) {} return r; }; }
// pressing alto e ritmo pagano in fatica
{ const _ct = condTeam; condTeam = function (list, cid) { const t = tiMine(), r = _ct.apply(this, arguments);
    try { if (t && S.coach.job.clubId === cid && list === t.roster) { const P = tiProfile(t); if (Math.abs(P.fat - 1) > 0.01) { const mins = condPlayed(cid), md = dayMatch(); list.forEach(x => { const m = mins[String(x.id)] || 0; if (m > 0 && x.ruolo !== 'P') x.fat = Math.round(clamp((x.fat || 0) + 24 * m * (P.fat - 1), 0, 100) * 10) / 10; }); } } } catch (x) { console.error(x); } return r; }; }

/* ——— 3) la pagina Tattica: istruzioni e ruoli ——— */
const TIV = { g: 'pos' };
function tiHTML(t) {
  const tc = tacOf(t), ti = tiOf(t), capo = S.coach.job && S.coach.job.role === 'capo', P = tiProfile(t), G = TI[TIV.g], dis = capo ? '' : 'disabled';
  const pct = v => { const p = Math.round((v - 1) * 100); return p === 0 ? '<span class="mute">=</span>' : `<span class="${p > 0 ? 'ok-t' : 'bad-t'}">${p > 0 ? '+' : ''}${p}%</span>`; };
  const pctD = v => { const p = Math.round((v - 1) * 100); return p === 0 ? '<span class="mute">=</span>' : `<span class="${p < 0 ? 'ok-t' : 'bad-t'}">${p > 0 ? '+' : ''}${p}%</span>`; };
  return `<div class="card" style="grid-column:1/-1"><h3>Istruzioni di squadra</h3>
    <div class="row" style="gap:6px;flex-wrap:wrap">${Object.entries(TI).map(([k, g]) => `<button class="${TIV.g === k ? 'pri' : ''}" data-tig="${k}">${g.n}</button>`).join('')}</div>
    <div class="kv" style="margin-top:10px">${TIV.g === 'pos' ? `<span>Mentalità</span><span><select data-tim="1" ${dis} style="width:auto">${Object.entries(TI_MENT).map(([k, o]) => `<option value="${k}" ${tc.ment === k ? 'selected' : ''}>${o.n}</option>`).join('')}</select></span>` : ''}
      ${Object.entries(G.l).map(([k, l]) => `<span>${l.n}</span><span><select data-ti="${k}" ${dis} style="width:auto">${Object.entries(l.o).map(([v, o]) => `<option value="${v}" ${ti[k] === v ? 'selected' : ''}>${o.n}</option>`).join('')}</select></span>`).join('')}</div>
    <div class="kv" style="margin-top:10px"><span>Coerenza con la rosa</span><span>${confBar(Math.round(50 + P.fit * 50))}</span><span>Intesa sulle istruzioni</span><span>${confBar(Math.round(tc.tiFam))} <span class="mute" style="font-size:.8rem">cresce in settimana (sedute di schemi e palle inattive aiutano), cala quando cambi</span></span>
      <span>Effetto previsto</span><span style="font-size:.85rem">gol fatti ${pct(P.a)} · gol subiti ${pctD(P.d)} · angoli ${pct(P.ang)} · palle inattive ${pct(P.sq)} · falli ${pctD(P.foul)} · fatica ${pctD(P.fat)}</span></div>
    ${P.notes.length ? `<p class="bad-t" style="font-size:.84rem;margin:8px 0 0">⚠ ${P.notes.slice(0, 5).map(esc).join('<br>⚠ ')}</p>` : ''}${P.good.length ? `<p class="ok-t" style="font-size:.84rem;margin:6px 0 0">✓ Adatte alla rosa: ${P.good.slice(0, 5).map(esc).join(', ')}</p>` : ''}
    <p class="mute" style="font-size:.8rem;margin-bottom:0">Contro chi gioca fisico la linea alta soffre; contro chi gioca palla a terra il pressing alto disturba. Se le istruzioni chiedono qualità che i giocatori non hanno, si prendono gol.</p></div>
  <div class="card" style="grid-column:1/-1"><h3>Ruoli e compiti</h3><p class="mute" style="font-size:.82rem;margin-top:0">Per ogni titolare cosa fa con la palla e che compito ha senza. Il numero dice quanto è adatto (sopra 13 bene, sotto 9 male).</p>
    <div style="overflow-x:auto"><table><tr><th>Posto</th><th>Giocatore</th><th>Con la palla</th><th class="n"></th><th>Senza palla</th><th class="n"></th></tr>${tacSlots(t).map((s, i) => { const x = tacXI(t, false)[i]; if (!x) return '';
      const GA = ROLE_A[roleGrpA(s.ca)], GD = ROLE_D[roleGrpD(s.cd)], ka = roleOf(tc, s, 'a'), kd = roleOf(tc, s, 'd'), va = roleScore(x, GA[ka][1]), vd = Object.keys(GD[kd][1]).length ? roleScore(x, GD[kd][1]) : null, cl = v => v >= 13 ? 'ok-t' : v < 9 ? 'bad-t' : '';
      return `<tr><td class="mute">${s.ca}${s.cd !== s.ca ? '/' + s.cd : ''}</td><td><b>${esc(x.cognome)}</b></td><td><select data-ra="${i}" ${dis} style="width:auto">${Object.entries(GA).map(([k, r]) => `<option value="${k}" ${k === ka ? 'selected' : ''}>${r[0]}</option>`).join('')}</select></td><td class="n ${cl(va)}">${Math.round(va)}</td>
        <td><select data-rd="${i}" ${dis} style="width:auto">${Object.entries(GD).map(([k, r]) => `<option value="${k}" ${k === kd ? 'selected' : ''}>${r[0]}</option>`).join('')}</select></td><td class="n ${vd == null ? '' : cl(vd)}">${vd == null ? '—' : Math.round(vd)}</td></tr>`; }).join('')}</table></div></div>`;
}
{ const _tv = tacticView; tacticView = function () { let h = _tv.apply(this, arguments); try { const co = S.coach, t = co && co.team; if (t && co.job && jobFormat().n === 11) { const add = tiHTML(t), i = h.lastIndexOf('</div>'); h = h.slice(0, i) + add + h.slice(i); } } catch (x) { console.error(x); } return h; }; }
{ const _tb = tacBind; tacBind = function () { const r = _tb.apply(this, arguments); const t = S.coach && S.coach.team; if (!t) return r; const tc = tacOf(t), ch = fn => () => { const b = tiSig(t); fn(); tiChanged(t, b); saveLocal(); render(); };
    document.querySelectorAll('[data-tig]').forEach(b => b.onclick = () => { TIV.g = b.dataset.tig; render(); });
    document.querySelectorAll('[data-ti]').forEach(s => s.onchange = ch(() => { tiOf(t)[s.dataset.ti] = s.value; }));
    document.querySelectorAll('[data-tim]').forEach(s => s.onchange = ch(() => { tc.ment = s.value; }));
    document.querySelectorAll('[data-ra]').forEach(s => s.onchange = ch(() => { (tc.ra = tc.ra || {})[s.dataset.ra] = s.value; }));
    document.querySelectorAll('[data-rd]').forEach(s => s.onchange = ch(() => { (tc.rd = tc.rd || {})[s.dataset.rd] = s.value; }));
    return r; }; }
