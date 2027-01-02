/* V.0.83.0 — Crescere: le prime cotte, la scuola e la cronaca della tua partita.
   - Le prime cotte (dai 13 ai 16 anni, per chi piace a te): un messaggio, un gelato, il cinema il sabato che coincide con
     l'allenamento, la storia che finisce come finiscono a quell'età. Dai 17 anni ci sono gli incontri da grandi.
   - La scuola: da ragazzo il tempo libero «studio» è per la scuola (media, poi superiori); il diploma arriva a 19 anni.
   - Il vecchio mister che ti chiama, da bambino, diventa il tuo vecchio istruttore che ti incontra al parco.
   - A fine partita la cronaca delle azioni, con quelle del tuo giocatore per cognome: i tuoi tiri, gli assist, le parate,
     le chiusure in difesa, le azioni che fai partire. */

/* ——— il vecchio mister, da bambino ——— */
{ const ev = EVENTS.find(e => e.k === 'legame'); if (ev) {
  const kid = d => (!S.mode || S.mode === 'player') && typeof ageNow === 'function' && ageNow() < 12 && d.t === 'mister';
  const t0 = ev.t, b0 = ev.b; ev.t = (c, d) => kid(d) ? 'Il tuo vecchio istruttore' : t0(c, d);
  ev.b = (c, d) => kid(d) ? `${d.name}, ${d.same ? 'che ti allenava prima' : 'il tuo istruttore ai tempi del ' + d.club}, ti incontra ${pick(['al parco', 'fuori da scuola', 'al supermercato con la mamma'])}: «Ciao campione! Ti diverti ancora con il pallone?»`
    : b0(c, d).replace('eri uno dei miei.»', ageNow() < 18 ? 'eri uno dei ragazzi più bravi che ho allenato.»' : 'eri uno dei giocatori su cui contavo di più.»');
  const o = ev.o.map(x => x.slice());
  ev.o = [[(c, d) => kid(d) ? (d.same ? 'Gli racconti come va quest\'anno' : 'Gli racconti della tua squadra nuova') : o[0][0], (c, m) => kid(m.data) ? (bondAdd(m.data.key, 8), { morale: 3, _r: 'Ti ascolta tutto, poi ti scompiglia i capelli: «Bravo, continua così.»' }) : o[0][1](c, m), o[0][2]],
    [(c, d) => kid(d) ? 'Lo saluti, un po\' timido' : o[1][0], (c, m) => kid(m.data) ? (bondAdd(m.data.key, 2), { _r: '«Ciao!» e poi via di corsa.' }) : o[1][1](c, m), o[1][2]],
    [(c, d) => kid(d) ? 'Fai finta di non vederlo' : o[2][0], (c, m) => kid(m.data) ? (bondAdd(m.data.key, -2), { _r: 'Ti ha visto lo stesso, e sorride.' }) : o[2][1](c, m), o[2][2]]]; } }

/* ——— la scuola: la maturità a luglio dell'anno in cui compi 19 anni ——— */
function crScuolaFine() { const y = birthYear() + 18; return S.season > y || (S.season === y && S.week >= JULY_W); }
function crSchoolWeek() { const p = S.player; if (!p || (S.mode && S.mode !== 'player') || typeof birthYear !== 'function') return; const fine = crScuolaFine();
  if (!fine && p.studio === 'diploma' && !p.stK) { p.studio = 'media'; p.stK = 1; }
  if (fine && p.stK === 1 && p.studio === 'media') { p.stK = 2; p.studio = 'diploma'; addMsg('Scuola', 'Il diploma', 'Maturità superata, tra un allenamento e l\'altro. A casa festeggiano: il diploma è tuo.'); } }

/* ——— le prime cotte ——— */
function crG() { const v = V(); return v.cerca === 'b' ? (R() < 0.5 ? 'f' : 'm') : v.cerca === 'm' ? 'm' : 'f'; }
const CR_WHERE = ['in classe', 'all\'intervallo, nel corridoio della scuola', 'alla fermata dell\'autobus', 'al campo, alla partita delle ragazze', 'in oratorio', 'nella compagnia del sabato pomeriggio'];
EVENTS.push(
  { k: 'cr_cotta', once: 26, from: 'Vita', when: () => false, def: 2,
    prep: (c, d) => { const g = d.g || crG(), a = ageNow(); return Object.assign(d, { g, n: d.n || vitaName(g, a), w: d.w || pick(CR_WHERE) }); },
    t: () => 'Una cotta',
    b: (c, d) => `C'è ${d.g === 'f' ? 'una ragazza' : 'un ragazzo'} che vedi ${d.w}: si chiama ${d.n}. Quando ${d.g === 'f' ? 'la' : 'lo'} incroci ti dimentichi perfino della partita di domenica.`,
    o: [[(c, d) => (d.g === 'f' ? 'Le' : 'Gli') + ' scrivo un messaggio', (c, m) => { const v = V(), d = m.data;
        if (R() < 0.55) { v.cotta = { n: d.n, g: d.g, at: bondNow() }; return vitaFx({ ser: 5, _r: `${d.n} risponde dopo dieci minuti che sembrano un\'ora. Il giorno dopo andate a prendere un gelato insieme.` }); }
        return vitaFx({ ser: -2, morale: -1, _r: 'Visualizzato, nessuna risposta. Ci rimani male per qualche giorno, poi passa.' }); }],
      ['Ne parlo con il mio migliore amico', () => vitaFx({ ser: 2, _r: 'Ti prende in giro per mezz\'ora, poi ti dà un consiglio che non seguirai.' })],
      ['Faccio finta di niente e penso al calcio', () => vitaFx({ attr: { det: 0.5 }, _r: 'Ti alleni come un matto. Però ci pensi lo stesso.' })]] },
  { k: 'cr_uscita', once: 8, from: () => (V().cotta || {}).n || 'Vita', when: () => false, def: 1,
    t: () => 'Sabato al cinema?',
    b: () => { const c = V().cotta; return `${c.n}: «Sabato pomeriggio andiamo al cinema? Vengono anche gli altri.» Solo che sabato c'è ${S.player.status === 'youth' ? 'l\'allenamento della rifinitura' : 'la rifinitura'}.`; },
    o: [['Salto l\'allenamento e vado', () => { S.player.fid = clamp(S.player.fid - 3, 0, 100); return vitaFx({ ser: 6, _r: 'Il film non lo ricordi, il resto sì. Il mister invece si ricorda che non c\'eri.' }); }],
      ['Vengo dopo l\'allenamento, per la pizza', () => vitaFx({ ser: 3, _r: 'Arrivi con i capelli ancora bagnati. Ti hanno tenuto il posto.' })],
      ['Non posso, c\'è il calcio', () => { const c = V().cotta; if (c) c.v = (c.v || 0) - 1; return vitaFx({ ser: -2, _r: '«Ah. Va bene.» Non sembra andare benissimo.' }); }]] }
);
function crCottaWeek() {
  const p = S.player; if (!p || (S.mode && S.mode !== 'player') || typeof V !== 'function') return; const v = V(), a = ageNow(), now = bondNow(); if (!v || !v.cd) return;
  if (a >= 17) { if (v.cotta) v.cotta = null; return; } if (a < 13 || v.cerca === '?' || (typeof vitaOpen === 'function' && vitaOpen()) || S.msgs.some(m => /^cr_/.test(m.ev || '') && m.state === 'open')) return;
  const c = v.cotta;
  if (!c) { if ((!v.cd.cr_cotta || now - v.cd.cr_cotta >= 30) && R() < 0.03) { v.cd.cr_cotta = now; vitaSpawn('cr_cotta', {}); } return; }
  if (!c.out && now - c.at >= 4 && S.week <= END_WEEK && R() < 0.12) { c.out = 1; vitaSpawn('cr_uscita', {}); return; }
  if (now - c.at >= 12 && R() < ((c.v || 0) < 0 ? 0.08 : 0.03)) { v.cotta = null; addMsg('Vita', 'Finisce così', `Con ${c.n} finisce come finiscono le storie a ${a} anni: un messaggio, qualche giorno di musone, ${pick(['una canzone ascoltata cento volte', 'la playlist triste', 'un pomeriggio intero sul divano'])}. Poi torna la voglia di giocare.`); v.ser = clamp(v.ser - 3, 0, 100); }
}
{ const _aw = advanceWeek; advanceWeek = function () { const r = _aw.apply(this, arguments); try { if (S && (!S.mode || S.mode === 'player')) { crSchoolWeek(); crCottaWeek(); } } catch (x) { console.error(x); } return r; }; }

/* ——— la cronaca della partita, con le azioni del tuo giocatore ——— */
function lmCronaca(LM) {
  const ev = LM.M.ev, my = LM.mySide, ml = k => lmMinLab(LM.M, k), cl = s => lmClub(s === 0 ? LM.h : LM.a, LM).name, nm = (s, i, k) => lmPName(LM, s, i, k);
  const slot = LM.T[my] ? LM.T[my].findIndex(q => q.me || (q.hist || []).some(h => h.me)) : -1, onMe = k => slot >= 0 && slotAt(LM.T[my][slot], k).me;
  const cog = S.player ? S.player.cognome : '', role = S.player ? S.player.ruolo : 'C', rng = lmRng((LM.M.seed || 7) + 333), out = [];
  ev.forEach(e => { const mine = e.s === my;
    if (e.x) { if (e.txt) out.push([e.k, `${e.ic || '🔄'} <b>${ml(e.k)}</b> ${e.s != null ? '<b>' + esc(cl(e.s)) + '</b>: ' : ''}${esc(e.txt)}`, 1]); return; }   // V.0.88.0: tattiche che cambiano, meteo, carattere
    if (e.t === 'gol') { if (mine && onMe(e.k) && e.p === slot) out.push([e.k, `⚽ <b>${ml(e.k)}</b> <b>${esc(cog)}</b> segna! ${lmGoalTxt(LM, e)}`, 2]);
      else if (mine && onMe(e.k) && e.as === slot) out.push([e.k, `🅰 <b>${ml(e.k)}</b> <b>${esc(cog)}</b> mette il pallone giusto: ${esc(nm(e.s, e.p, e.k))} fa gol.`, 2]);
      else if (mine && onMe(e.k) && role === 'C' && rng() < 0.5) out.push([e.k, `⚽ <b>${ml(e.k)}</b> gol di ${esc(nm(e.s, e.p, e.k))} (${esc(cl(e.s))}). L'azione parte da un recupero di <b>${esc(cog)}</b>.`, 2]);
      else if (!mine && onMe(e.k) && role === 'P') out.push([e.k, `⚽ <b>${ml(e.k)}</b> gol di ${esc(nm(e.s, e.p, e.k))} (${esc(cl(e.s))}): <b>${esc(cog)}</b> si allunga, ma non ci arriva.`, 1]);
      else out.push([e.k, `⚽ <b>${ml(e.k)}</b> gol di ${esc(nm(e.s, e.p, e.k))} (${esc(cl(e.s))})${e.why ? ', ' + esc(e.why) : ''}${e.as != null ? ', assist di ' + esc(nm(e.s, e.as, e.k)) : ''}.`, 1]); return; }
    if (e.t === 'fallo' && e.c) { if (mine && onMe(e.k) && e.p === slot) out.push([e.k, `${e.c === 'r' ? '🟥' : '🟨'} <b>${ml(e.k)}</b> <b>${esc(cog)}</b> ${e.c === 'r' ? 'viene espulso' : 'si prende un giallo'}.`, 2]); else if (e.c === 'r') out.push([e.k, `🟥 <b>${ml(e.k)}</b> espulso ${esc(nm(e.s, e.p, e.k))} (${esc(cl(e.s))}).`, 1]); return; }
    if (/^(parata|palo|fuori)$/.test(e.t)) {
      if (mine && onMe(e.k) && e.p === slot) out.push([e.k, `${e.t === 'palo' ? '🥅' : '👟'} <b>${ml(e.k)}</b> <b>${esc(cog)}</b> ${e.t === 'palo' ? 'colpisce il palo!' : e.t === 'parata' ? 'calcia forte: il portiere para.' : pick(['ci prova da fuori: alto.', 'calcia di prima: fuori di poco.', 'tira, ma la palla esce.'])}`, 2]);
      else if (!mine && onMe(e.k) && role === 'P' && e.t === 'parata') out.push([e.k, `🧤 <b>${ml(e.k)}</b> <b>${esc(cog)}</b> ${pick(['vola e respinge', 'blocca a terra', 'devia in angolo'])} il tiro di ${esc(nm(e.s, e.p, e.k))}.`, 2]);
      else if (!mine && onMe(e.k) && role === 'D' && rng() < 0.45) out.push([e.k, `🛡 <b>${ml(e.k)}</b> <b>${esc(cog)}</b> chiude su ${esc(nm(e.s, e.p, e.k))}: il tiro ${e.t === 'fuori' ? 'finisce fuori' : 'è debole'}.`, 2]);
      else if (e.t === 'palo') out.push([e.k, `🥅 <b>${ml(e.k)}</b> palo di ${esc(nm(e.s, e.p, e.k))} (${esc(cl(e.s))}).`, 0]); }
  });
  (LM.subs || []).forEach(x => { if (x.inMe) out.push([x.k, `🔁 <b>${ml(x.k)}</b> entra <b>${esc(cog)}</b> al posto di ${esc(x.out || '')}.`, 2]); else if (x.outMe) out.push([x.k, `🔁 <b>${ml(x.k)}</b> esce <b>${esc(cog)}</b>, entra ${esc(x.inN || '')}.`, 2]); });
  return out.sort((a, b) => a[0] - b[0]);
}
if (typeof lmPostHTML === 'function') { const _ph = lmPostHTML; lmPostHTML = function (LM) { let h = _ph.apply(this, arguments); try { if (LM.fx5 || LM.pt) return h; const L = lmCronaca(LM); if (!L.length) return h;
  const me = L.filter(x => x[2] === 2).length, rows = L.filter(x => x[2] >= 1 || L.length <= 14).slice(0, 18);
  h += `<div class="lm-post" style="margin-top:10px"><h4 style="margin:0 0 6px">Cronaca delle azioni${me && S.player && LM.rec ? ' · la partita di ' + esc(S.player.cognome) : ''}</h4><div style="font-size:.86rem;line-height:1.5">${rows.map(x => `<div${x[2] === 2 ? ' style="background:rgba(255,212,59,.12);border-radius:6px;padding:1px 6px"' : ''}>${x[1]}</div>`).join('')}</div></div>`; } catch (x) { console.error(x); } return h; }; }
