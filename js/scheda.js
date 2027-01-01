/* GPverse · Novanta — la scheda di ogni persona (V.0.158.0) */
'use strict';
/* Una scheda sola per chiunque faccia parte della tua vita, in tutte le modalità: chi è per te, età, dove vive e con chi, cosa fa,
   con chi sta, come sta, com'è il rapporto. pgOf(tipo, o) la compone nel momento in cui serve, così non può restare indietro;
   ciò che non si può ricavare sta sulla persona e lo aggiorna pgSync: o.res 'miei' vive con i genitori, 'sua' ha una casa sua.
   Tipi: gen genitori, fr fratelli, kid figli, pa chi ami, co cotta, am amici, ps persi di vista, ex.
   Chi scrive un evento chiede qui: pgConTe (vivete insieme?), pgOcc (cosa fa), pgNo (perché non viene).
   pgOk è il controllo: una situazione che contraddice la scheda non parte. Prova: node tests/schede.js */

const PG_RIF = [];   // situazioni fermate dal controllo (lo legge la prova)
function pgEta(ty, o) { return ty === 'gen' || ty === 'fr' ? vaAge(o.nato) : ty === 'kid' ? vitaAge(o.b) : ty === 'pa' ? naEta(o, o.since) : ty === 'co' ? naEta(o, o.at) : ty === 'ex' ? lgAge(o) : affAge(o); }
function pgG(ty, o) { return ty === 'gen' ? (o.id === 'ma' ? 'f' : 'm') : o.g === 'f' ? 'f' : 'm'; }
function pgVia(ty, o) { return 20 + affH('via' + (o.id || '') + o.n + (o.b || '')) % 9; }   // a che età lascia la casa dei genitori: sempre la stessa
function pgRes(ty, o) { if (ty === 'gen') return 'sua'; if (o.res) return o.res; return pgEta(ty, o) < pgVia(ty, o) && !o.sp && !o.conv ? 'miei' : 'sua'; }
/* vivete sotto lo stesso tetto? */
function pgConTe(ty, o) {
  if (ty === 'gen') return vaAtHome() && !(o.id === 'pa' && V().fam.sep && VF().fam.gen.length > 1);
  if (ty === 'fr') return vaAtHome() && pgRes('fr', o) === 'miei';
  if (ty === 'kid') return pgRes('kid', o) === 'miei' && lgConTe(o);
  return ty === 'pa' && !!o.conv && !o.dist;
}
function pgCitta(ty, o) {
  const v = V(), h = v.home || {}, me = vaAtHome() ? h.city : vgHomeTown().city;
  return ty === 'gen' || ty === 'fr' ? (vaAtHome() ? h.city : o.city || me) : ty === 'kid' ? o.city || h.city : ty === 'pa' ? (vitaPaHome(o) || h).city : ty === 'ex' ? '' : o.lontano || (o.pl && o.pl.city) || o.city || me;
}
function pgCasa(ty, o) {   // dove vive, a parole
  const c = pgCitta(ty, o) || '', a = c ? ' a ' + c : '', x = ty === 'kid' && o.con && lgExBy(o.con);
  if (ty === 'kid' && pgRes('kid', o) === 'miei' && x && o.sta && o.sta !== 'me' && vitaAge(o.b) < 18) return o.sta === 'alt' ? `una settimana con te, una con ${o.con}` : `con ${o.con}`;
  if (pgConTe(ty, o)) return 'con te' + a;
  if (ty === 'gen') return (V().fam.sep && VF().fam.gen.length > 1 ? 'per conto suo' : 'nella casa di famiglia') + a;
  if (ty === 'fr' && pgRes(ty, o) === 'miei') return 'con i vostri genitori' + a;
  if (ty === 'ex' && !c) return 'a casa sua'; if (o.lontano) return 'lontano,' + a;
  return (ty !== 'ex' && pgRes(ty, o) === 'miei' ? 'con la sua famiglia' : 'a casa sua') + a;
}
/* cosa fa: k = casa | nido | asilo | scuola | studia | lavora | pens */
function pgOcc(ty, o) {
  const e = pgEta(ty, o), g = pgG(ty, o); if (e < 1) return { k: 'casa', t: affO('neonat*', g) }; if (e < 3) return { k: 'nido', t: 'al nido' }; if (e < 6) return { k: 'asilo', t: 'all\'asilo' };
  if (e < 14) return { k: 'scuola', t: 'va a scuola' }; if (e < 19) return { k: 'studia', t: 'studia alle superiori' }; if (e >= 67) return { k: 'pens', t: 'in pensione' };
  const j = pgJobA(ty === 'gen' || ty === 'fr' ? vaJobOf(o) : ty === 'kid' ? pgKidJob(o, e) : o.job || '', e, g); if (!j) return { k: 'lavora', t: '' };
  return { k: /student|studia/.test(j) ? 'studia' : /pension/.test(j) ? 'pens' : /casaling/.test(j) ? 'casa' : 'lavora', t: j };
}
function pgKidJob(f, e) { if (e < 23 && !f.job) return 'studia all\'università'; if (!f.job) { const L = (f.g === 'f' ? VA_JOB_F : VA_JOB).filter(j => !/student/.test(j)); f.job = L[affH(f.n + f.b) % L.length]; } return f.job; }
const PG_LAU = /avvocat|medic[oa]|farmacist|architett|ingegner|insegnant|commercialist|geometra|programmat|fisioterapist/;   // mestieri che chiedono anni di studio: prima dei 25 si studia
function pgJobA(j, e, g) { return e < 25 && e >= 19 && PG_LAU.test(j || '') ? (g === 'f' ? 'studentessa universitaria' : 'studente universitario') : j; }
function pgLeg(ty, o) {   // chi è per te
  const g = pgG(ty, o), e = ty === 'fr' ? pgEta(ty, o) : 0; if (ty === 'gen') return o.r; if (ty === 'fr') return e === ageNow() ? (g === 'f' ? 'sorella' : 'fratello') : (g === 'f' ? 'sorella ' : 'fratello ') + (e > ageNow() ? 'maggiore' : 'minore');
  return ty === 'kid' ? (g === 'f' ? 'figlia' : 'figlio') : ty === 'pa' ? vitaStato(o) : ty === 'co' ? rgStato(o) : ty === 'ex' ? (o.nt ? 'non siete mai stati insieme' : 'siete stati insieme') : ty === 'ps' ? 'persi di vista' : o.lite ? 'avete litigato' : affO(AFF_ST[o.st] || 'amic*', g);
}
function pgSta(ty, o) {   // con chi sta
  if (ty === 'gen') return o.np ? o.np.n : V().fam.sep || VF().fam.gen.length < 2 ? '' : (VF().fam.gen.find(x => x !== o) || {}).n || '';
  if (ty === 'ex') return o.np ? o.np.n : ''; const b = o.fid && V().amici.find(z => z.id === o.fid); return b ? b.n : o.sp && ty !== 'pa' ? affO('sposat*', pgG(ty, o)) : '';
}
function pgMal(ty, o) { const id = ty === 'pa' || ty === 'kid' ? o.n : o.id, m = (V().mal || []).find(z => z.r.t === ty && z.r.id === id); return m || null; }
function pgOf(ty, o) {
  const m = pgMal(ty, o), x = m && typeof mmMal === 'function' && mmMal(m.k);
  return { ty, o, n: o.n, c: ty === 'kid' ? S.player.cognome || '' : o.c || (ty === 'gen' ? '' : pnReg(o.n, o.g)[0]), g: pgG(ty, o), eta: pgEta(ty, o), leg: pgLeg(ty, o), conTe: pgConTe(ty, o), casa: pgCasa(ty, o), citta: pgCitta(ty, o), occ: pgOcc(ty, o), sta: pgSta(ty, o), mal: m ? (m.lv === 3 ? 'un periodo buio' : x ? x.n : 'non sta bene') : '', v: Math.round(ty === 'kid' ? kidV(o) : o.v == null ? 0 : o.v),
    w: ty === 'pa' ? 'v:' + pnK(o.n, o.g) : ty === 'kid' ? 'k:' + o.n : ty === 'co' || ty === 'ex' ? 'v:' + pnK(o.n, o.g) : 'v:' + o.id };
}
function pgAll() {
  const v = VF(), L = []; if (v.partner) L.push(['pa', v.partner]); if (v.cotta) L.push(['co', v.cotta]); v.figli.forEach(f => L.push(['kid', f])); v.fam.gen.forEach(g => L.push(['gen', g])); v.fam.fr.forEach(g => L.push(['fr', g]));
  v.amici.slice().sort((a, b) => b.st - a.st || b.v - a.v).forEach(a => L.push(['am', a])); (v.ex || []).forEach(x => { if (x.g && x.fine != null && !lgAm(x)) L.push(['ex', x]); }); (v.persi || []).forEach(a => { if (!L.some(z => z[0] === 'ex' && z[1].n === a.n)) L.push(['ps', a]); });
  return L.map(([t, o]) => pgOf(t, o));
}
/* di chi parla una situazione */
function pgChi(d) {
  if (!d) return null; const v = S.vita && V(); if (!v || !v.fam) return null;
  if (d.r && d.r.t) { const w = typeof mmWho === 'function' && mmWho(d.r); return w ? pgOf(d.r.t, w.o) : null; }
  const id = d.id; if (id == null) return null; const i = l => (l || []).find(z => z.id === id); let o;
  return (o = i(v.fam.gen)) ? pgOf('gen', o) : (o = i(v.fam.fr)) ? pgOf('fr', o) : (o = i(v.amici)) ? pgOf('am', o) : null;
}

/* ---------- la scheda segue la vita ---------- */
function pgSync() {
  const v = S && S.vita; if (!v || !v.fam || !v.amici) return; const now = bondNow();
  if (!v.pg158) {   // partite iniziate prima: chi ha la tua età è il tuo gemello, «maggiore» vuol dire più grande, e a trent'anni non si è in pensione
    v.pg158 = 1; const me = Math.floor(ageFloat() * 52);
    v.fam.fr.forEach(f => { const e = now - f.nato; if (f.gm || f.gf) return; if (typeof gmFai === 'function' && !gmMio() && (vaAge(f.nato) === ageNow() || Math.abs(e - me) < 40)) return gmFai(f, 0);   // stessa età: siete gemelli
      if (/maggiore/.test(f.r) && e < me + 78) f.nato = now - me - 104; else if (/minore/.test(f.r) && e > me - 78) f.nato = now - Math.max(52, me - 104); });
    v.fam.gen.forEach(g => { if (g.job === 'operaio in pensione' && vaAge(g.nato) < 62) g.job = 'operaio'; });
  }
  const go = (ty, o) => {
    const e = pgEta(ty, o), was = o.res, r = was === 'sua' || o.sp || o.conv || e >= pgVia(ty, o) ? 'sua' : 'miei'; if (was === r) return; o.res = r; if (!was || r !== 'sua') return;
    if (ty === 'fr') { affTp(o, 'Va a vivere per conto suo', 'via'); addMsg(o.n, 'Una casa tutta sua', `${o.n} (${o.g === 'f' ? 'tua sorella' : 'tuo fratello'}): «Ho trovato un appartamento, il mese prossimo mi trasferisco. ${vaAtHome() ? 'La mia stanza è tua, ma non toccare i dischi.' : 'La prima cena la facciamo da me, e cucino io.'}»`); }
    else if (ty === 'kid') { affTp(o, 'Va a vivere per conto suo', 'via'); addMsg(o.n, 'Una casa tutta sua', `${o.n}: «Ho firmato: da sabato ho le chiavi di casa mia.» La sua stanza resta com'era, con la porta aperta. Per qualche giorno, a tavola, si apparecchia ancora per uno in più.`); v.ser = clamp(v.ser - 2, 0, 100); }
  };
  v.fam.fr.forEach(o => go('fr', o)); v.figli.forEach(o => go('kid', o)); [['am', v.amici], ['fr', v.fam.fr], ['pa', v.partner ? [v.partner] : []]].forEach(([t, l]) => l.forEach(o => { if (o.job) o.job = pgJobA(o.job, pgEta(t, o), pgG(t, o)); }));
  v.amici.forEach(o => { go('am', o); const e = affAge(o); if (e >= 14 && e < 19 && !/student/.test(o.job || '')) o.job = o.g === 'f' ? 'studentessa' : 'studente'; });
}
if (typeof vitaJob === 'function') { const _vj = vitaJob; vitaJob = function (g, e) { return pgJobA(_vj.apply(this, arguments), e, g); }; }
if (typeof lgConTe === 'function') { const _lc = lgConTe; lgConTe = function (f) { return f && f.res === 'sua' ? false : _lc.apply(this, arguments); }; }
if (typeof vitaWeek === 'function') { const _vw = vitaWeek; vitaWeek = function () { try { pgSync(); } catch (e) { console.error(e); } return _vw.apply(this, arguments); }; }
if (typeof pnMigra === 'function') { const _pm = pnMigra; pnMigra = function () { const r = _pm.apply(this, arguments); try { pgSync(); } catch (e) { console.error(e); } return r; }; }

/* ---------- perché qualcuno non viene: dipende da chi è ---------- */
function pgNo(x) {
  const p = pgOf(x.ty, x.o), g = p.g, e = p.eta, o = t => affO(t, g); if (p.mal && p.mal !== 'un periodo buio' && R() < 0.7) return 'non sta ancora bene';
  if (e < 3) return o('si è addormentat*'); const L = [];
  if (e < 6) L.push(o('è stanc* e ha sonno')); else if (e < 14) L.push('ha i compiti da finire', o('è stanc*')); else if (e < 19) L.push('deve studiare', 'ha già un impegno', 'ha allenamento'); else if (p.occ.k === 'studia') L.push('ha un esame', 'ha già un impegno'); else if (p.occ.k === 'lavora') L.push('lavora', 'ha già un impegno', 'torna tardi dal lavoro'); else L.push('ha già un impegno', 'oggi ha da fare');
  if (!p.conTe && e < 14) L.push(o('i suoi non possono accompagnarl*'), 'è dai nonni', 'ha un po\' di febbre'); else if (!p.conTe) L.push('non si sente bene', 'questa volta non può');
  return pick(L);
}
/* ---------- il controllo ---------- */
function pgOk(ev, d, t, b, opts) {
  try {
    const p = pgChi(d); if (!p) return true; const T = [t, b].concat(opts || []).join(' | '), a = ageNow(); let no = '';
    if (p.conTe && /telefonata|al telefono|passo a trovar|vado a trovar|vai a trovar|ti scrive\b|ti telefona|gli scrivo|le scrivo/i.test(T)) no = 'vivete insieme';
    else if (p.eta < 15 && /\blavora\b|in ufficio|collegh|stipendio|la patente|si sposa/i.test(T)) no = 'ha ' + p.eta + ' anni';
    else if (p.ty === 'am' && a < 13 && /ti scrive\b|ti chiama |al telefono|fila alla cassa|un messaggio|stasera|è tardi/i.test(T)) no = 'tu hai ' + a + ' anni';
    if (no) { PG_RIF.push(ev.k + ': ' + no); if (PG_RIF.length > 40) PG_RIF.shift(); } return !no;
  } catch (e) { console.error(e); return true; }
}

/* ---------- da vedere ---------- */
function pgSub(ty, o) { return `<span class="only-m"> · </span><br><span class="mute" style="font-size:.78rem">vive ${esc(pgCasa(ty, o))}</span>`; }
function pgKV(p) { return [['Dove vive', p.casa], ['Cosa fa', p.occ.t]].concat(p.sta ? [['Sta con', p.sta]] : [], p.mal ? [['Salute', p.mal]] : []).filter(x => x[1]); }
function pgHTML() {
  const L = pgAll(); if (!L.length) return '';
  return `<div class="card" style="grid-column:1/-1"><h3>Anagrafe: famiglia, amori e amici</h3><details><summary>Le schede di ${L.length} persone: chi sono, dove vivono, cosa fanno</summary><table class="nostack rel" style="margin-top:8px"><tr><th>Chi</th><th class="n">Età</th><th class="hide-m">Data e luogo di nascita</th><th>Cosa fa</th><th>Rapporto</th><th>Dove vive</th></tr>${L.map(p =>
    `<tr><td>${pnLnk(p.w, (p.n + ' ' + p.c).trim())}<br><span class="mute" style="font-size:.78rem">${esc(p.leg)}${p.mal ? ' · ' + esc(p.mal) : ''}</span></td><td class="n">${p.eta}<span class="only-m"> ann${p.eta === 1 ? 'o' : 'i'}</span></td><td class="hide-m">${esc(nsTxt(p.o, 1))}</td><td>${esc(p.occ.t)}${p.sta && p.ty !== 'gen' ? `<br><span class="mute">${/^sposat/.test(p.sta) ? esc(p.sta) : 'sta con ' + esc(p.sta)}</span>` : ''}</td><td style="white-space:nowrap">${vaBar(p.v)}</td><td>${esc(p.casa)}</td></tr>`).join('')}</table></details></div>`;
}
if (typeof vitaPage === 'function') { const _vp = vitaPage; vitaPage = function () { try { pgSync(); } catch (e) { console.error(e); } let h = _vp.apply(this, arguments); try { h += pgHTML(); } catch (e) { console.error(e); } return h; }; }
