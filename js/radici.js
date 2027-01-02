/* GPverse · Novanta — crescere e giocare in un altro paese: nomi, cognomi, amici, alloggio e notizie del posto (V.0.162.0) */
'use strict';
/* - orPers(club): nome e cognome di una persona nuova del paese della società (senza società: del paese dove abiti). Mai pick(NOMI) + pick(COGNOMI) fuori dall'Italia.
   - rdStran(x, nat): nei vivai esteri i ragazzi con origini straniere hanno una nazionalità vera (di solito sono nati lì).
   - La mamma ha il cognome da nubile (o.cn) e ogni parente la sua nazionalità.
   - Gli amici che trovi lontano da casa abitano dove vivi adesso (o.pl).
   - rdCasa(): dove dormi, con indirizzo e distanza dai tuoi (V().all).
   - rdMsg: fuori dall'Italia le notizie parlano del paese dove giochi e di quelli dei tuoi passaporti. */

/* ---------- nomi ---------- */
function rdPaese() { const c = socClub(); return c ? c.nat || 'ITA' : orHome(); }   // il paese di cui parlano i giornali
function orPers(c) { const n = c ? c.nat || 'ITA' : rdPaese(); return (n !== 'ITA' && natPerson(n)) || pick(NOMI) + ' ' + pick(COGNOMI); }
const RD_ORIG = { GER: ['TUR', 'TUR', 'ITA', 'POL', 'CRO', 'SRB', 'GRE', 'GHA', 'MAR'], SUI: ['ITA', 'SRB', 'ALB', 'POR', 'KOS', 'TUR'], AUT: ['TUR', 'SRB', 'CRO', 'BIH', 'ROU'], BEL: ['MAR', 'ITA', 'TUR', 'COD', 'CMR'], FRA: ['ALG', 'MAR', 'SEN', 'CIV', 'MLI', 'POR', 'TUN', 'ITA'], ENG: ['NGA', 'GHA', 'JAM', 'IRL', 'POL'], NED: ['MAR', 'TUR', 'CPV', 'GHA', 'POL'], ESP: ['MAR', 'ROU', 'COL', 'ARG', 'SEN'], DEN: ['TUR', 'IRQ', 'BIH', 'POL'], SWE: ['IRQ', 'BIH', 'SRB', 'TUR', 'FIN'], NOR: ['POL', 'IRQ', 'SWE', 'NGA'] };
function rdOrig(nat) { const l = (RD_ORIG[nat] || NAZ2[nat] || FOR_NAT).filter(n => n !== nat && (orNome(n) || DS_NOMI[n])); return l.length ? pick(l) : pick(FOR_NAT); }
function rdNome(n) { return orNome(n) || dsExtName(n); }
function rdStran(x, nat) { const o = rdOrig(nat), q = rdNome(o); x.nome = q[0]; x.cognome = q[1]; if (R() < 0.75) { x.naz = nat; x.naz2 = o; } else x.naz = o; return x; }   // tre su quattro sono nati qui
{ const _np = dbNewPlayer; dbNewPlayer = function (o) { const x = _np.apply(this, arguments), c = o && !o.nome && x.cl >= 0 && S.clubs[x.cl]; if (c && c.nat && FXN[c.nat]) fxName(x, FXN[c.nat]); return x; }; }

/* ---------- la famiglia: cognome da nubile e nazionalità ---------- */
function rdNaz(ty, o) { return o.naz || (ty === 'gen' || ty === 'fr' || ty === 'kid' ? S.player.naz || 'ITA' : ''); }
function rdNub(o) { return o.id === 'ma' && !o.cn && (o.cn = pickNon(orCogn(rdNaz('gen', o)) || COGNOMI, o.c)), o.cn; }
function pickNon(l, no) { const k = l.filter(x => x !== no); return pick(k.length ? k : l); }
if (typeof pgKV === 'function') { const _pk = pgKV; pgKV = function (p) { const o = p.o, n = rdNaz(p.ty, o), L = []; if (p.ty === 'gen' && rdNub(o)) L.push(['Da nubile', o.cn]);
  if (n) L.push(['Nazionalità', [n].concat(o.naz2 && o.naz2 !== n ? [o.naz2] : (p.ty === 'fr' || p.ty === 'kid') && S.player.naz2 && !o.naz ? [S.player.naz2] : (p.ty === 'fr') && S.player.naz2 ? [S.player.naz2] : []).map(nazName).join(' e ')]); return L.concat(_pk.apply(this, arguments)); }; }

/* ---------- gli amici: dove vivi adesso, e non tutti con lo stesso cognome ---------- */
function rdQui() { const h = vgHere(), t = vgHomeTown(); return ageNow() >= 14 && h && t && h.city !== t.city && vgKm(t) > 60 ? { city: h.city, geo: h.geo, lon: h.lon, nat: typeof h.nat === 'string' ? h.nat : null } : null; }
{ const _nf = vaNewFriend; vaNewFriend = function () {
  const a = _nf.apply(this, arguments), nuovo = !!(S.vita && S.vita.amici), q = nuovo && rdQui(), n = q ? q.nat || 'ITA' : orHome(), age = a.eta; if (q) { a.pl = q; a.city = q.city; }
  const mie = [S.player.naz, S.player.naz2].filter(x => x && x !== n), str = n !== 'ITA' && R() < 0.22, o = str ? (mie.length && R() < 0.5 ? pick(mie) : rdOrig(n)) : n;
  if (str || (q && n !== orHome())) { const used = vitaUsedNames(), l = (orNomi(o, a.g, age >= 45) || []).filter(x => !used.has(x)), k = orCogn(o); if (l.length && k) { a.n = pick(l); a.c = pick(k); } }
  const casa = S.vita ? [].concat(S.vita.amici || [], S.vita.persi || [], S.vita.figli || [], S.vita.fam ? S.vita.fam.gen.concat(S.vita.fam.fr) : [], S.vita.partner || [], S.vita.cotta || []).map(x => x.n) : [];
  if (casa.includes(a.n)) { const l = (orNomi(o, a.g, age >= 45) || []).filter(x => !casa.includes(x)); if (l.length) a.n = pick(l); }   // mai due persone vicine con lo stesso nome
  a.naz = n; if (str) a.naz2 = o; return a; }; }
function rdVicini() { return VF().amici.filter(a => !a.lontano && vgFriendKm(a) <= 60).length; }
function rdConosci() { return rdQui() && !vitaOpen() && rdVicini() < 4 && R() < 0.5 && vaSpawn('va_nuovo') ? 'Una bella serata, e una faccia nuova: guarda la Posta.' : ''; }   // chi esce lontano da casa conosce gente del posto
if (typeof vaPartnerAct === 'function') { const _pa = vaPartnerAct; vaPartnerAct = function (k) { const p = V().cd.esci, r = _pa.apply(this, arguments); return k === 'esci' && V().cd.esci !== p && rdConosci() || r; }; }
if (typeof rgEsci === 'function') { const _re = rgEsci; rgEsci = function () { const p = V().cd.esci, r = _re.apply(this, arguments); return V().cd.esci !== p && rdConosci() || r; }; }

/* ---------- dove dormi ---------- */
const RD_VIE = { ITA: 'Via Garibaldi,Via Mazzini,Via Roma,Via Verdi,Via Dante,Via Manzoni,Viale dello Sport,Via dei Tigli'.split(','), GER: 'Bahnhofstraße,Schulstraße,Gartenstraße,Hauptstraße,Lindenstraße,Goethestraße,Schillerstraße,Am Sportplatz'.split(','), FRA: 'Rue de la Gare,Rue Victor Hugo,Rue des Écoles,Avenue du Stade,Rue Pasteur,Rue des Lilas'.split(','),
  ESP: 'Calle Mayor,Calle Real,Calle del Sol,Avenida del Deporte,Calle Cervantes,Calle Nueva'.split(','), ENG: 'Station Road,Church Street,Victoria Road,Park Avenue,Mill Lane,Queen Street'.split(','), POR: 'Rua Direita,Rua da Escola,Rua do Sol,Avenida da Liberdade,Rua Nova'.split(','), NED: 'Stationsstraat,Kerkstraat,Schoolstraat,Molenweg,Sportlaan,Dorpsstraat'.split(',') };
Object.assign(RD_VIE, { AUT: RD_VIE.GER, SUI: RD_VIE.GER, BEL: RD_VIE.NED, SCO: RD_VIE.ENG, IRL: RD_VIE.ENG, WAL: RD_VIE.ENG, NIR: RD_VIE.ENG, USA: RD_VIE.ENG, ARG: RD_VIE.ESP, MEX: RD_VIE.ESP, BRA: RD_VIE.POR, SMR: RD_VIE.ITA });
function rdVia(nat, h) { const l = RD_VIE[nat]; return l ? l[h % l.length] + (/^(Via|Rua|Calle|Avenida|Viale)/.test(l[h % l.length]) ? ', ' : ' ') + (1 + (h >>> 5) % 60) : ''; }
function rdAll(k, city, nat) {   // l'alloggio resta lo stesso finché non cambi città o sistemazione
  const v = V(), key = k + '|' + city; if (!v.all || v.all.key !== key) { const h = affH(key + S.player.cognome), c = orCogn(nat) || COGNOMI; v.all = { key, via: rdVia(nat, h), min: 5 + h % 16, st: 1 + (h >>> 4) % 28, fam: c[(h >>> 6) % c.length] }; }
  const a = v.all; if (k === 'conv' && (!a.mate || a.s !== S.season)) { a.s = S.season; const l = mates().filter(x => !x.me && Math.abs((x.eta || 0) - ageNow()) <= 2), m = l.length ? l[affH(key + S.season) % l.length] : null; a.mate = m ? mateName(m) : ''; }
  return a;
}
function rdReddito() {   // V.0.166.0: quanto puoi spendere per la casa; fuori dal campo contano lo stipendio di adesso e i risparmi
  const p = S.player, w = vitaWho(); if (w === 'player') return p.contract ? p.contract.salary : 0;
  const h = w === 'coach' ? S.coach : S.exec, j = h && (h.job || h.exo); return Math.max((j && j.salary) || 0, (p.money || 0) / 10);
}
function rdCasa(z) {   // aggiunge i dettagli a lgCasa()
  const p = S.player, c = vitaWho() === 'player' ? myClub() : null, here = vgHere(), lontano = z.k !== 'miei' && z.city && here && here.city === z.city, nat = z.k === 'miei' || !lontano ? orHome() : (typeof here.nat === 'string' ? here.nat : c && c.nat) || 'ITA';
  const a = rdAll(z.k, z.city || '', nat), t = vgHomeTown(), km = lontano ? vgKm(t) : 0, D = [];
  if (z.k === 'conv' && c && TIERS[c.tier].pro) D.push(`Dormi nella stanza ${a.st}${a.mate ? ' con ' + a.mate : ''}${a.via ? ', in ' + a.via : ''}: il campo è a ${a.min} minuti a piedi.`);
  else if (z.k === 'conv') { z.t = `dalla famiglia ${a.fam}, che ospita i ragazzi della società`; D.push(`Hai una camera tua${a.via ? ' in ' + a.via : ''}: il campo è a ${a.min} minuti a piedi.`); }
  else if (z.k === 'solo' && /affitto/.test(z.t)) { const w = rdReddito(); z.t = `in affitto, in un ${w > 250000 ? 'attico' : w > 60000 ? 'trilocale' : w > 20000 ? 'bilocale' : 'monolocale'}`; if (a.via) D.push(`L'indirizzo è ${a.via}${vitaClubNow() != null ? `, a ${a.min} minuti dal campo` : ''}.`); }
  else if (a.via) D.push(`L'indirizzo è ${a.via}.`);
  if (z.d) D.push(z.d); else if (km > 60 && t.city !== z.city && VF().fam.gen.length) D.push(`I tuoi sono ${aCity(t.city)}.`);
  if (km > 60) D[D.length - 1] = D[D.length - 1].replace(new RegExp(t.city.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=[.:])'), `${t.city}, a ${km} km`);
  z.d = D.join(' '); return z;
}
if (typeof lgCasa === 'function') { const _lc = lgCasa; lgCasa = function () { const z = _lc.apply(this, arguments); try { return rdCasa(z); } catch (e) { console.error(e); return z; } }; }
if (typeof VIEWS !== 'undefined') { const _h = VIEWS.home; VIEWS.home = function () { const h = _h.apply(this, arguments); if (S.player.status === 'retired') return h; try { const z = lgCasa(); return h.replace('<span>Categoria</span>', () => `<span>Dove vivi</span><span>${esc(z.city || '')}, ${esc(z.t)}</span><span>Categoria</span>`); } catch (e) { console.error(e); return h; } }; }

/* ---------- le notizie del paese dove giochi ---------- */
function rdNaz3() { return [...new Set([rdPaese(), orHome()].concat(orPass()))]; }   // le nazionali che ti interessano
const RD_SOLO_ITA = /^(Verdetti di fine stagione|Cambi di proprietà|Penalizzazioni per stipendi|Non iscritte: |Giovanili: i titoli|Seconde squadre|Approvate \d+ riforme|Riforma approvata|Da oggi in vigore|(?:Il |L').+ cambia proprietà$|Supercoppa Italiana: |Coppa Italia\b.*: vince )/;
if (typeof addMsg === 'function') { const _am = addMsg; addMsg = function (from, title, body, extra) {
  try { if (/^(Notizie|Stampa|Federazione|FIGC|Lega)/.test(from || '') && !(extra && extra.type) && RD_SOLO_ITA.test(title || '') && rdPaese() !== 'ITA') {
    if (orPass().includes('ITA') && /^(Supercoppa Italiana|Coppa Italia): /.test(title)) (S.rdIta = S.rdIta || []).push(body); return null; } } catch (e) { console.error(e); }
  return _am.apply(this, arguments); }; }
function rdLeghe(n, lv) { return (S.comps || []).filter(c => c.kind === 'senior' && c.nat === n && FXL[c.lg] && FXL[c.lg].lv <= lv && c.table); }
function rdWeek() {   // la stampa del posto: classifiche durante l'anno, verdetti alla fine
  const n = rdPaese(); if (n === 'ITA' || !FXN[n]) return; const w = S.week, P = FXN[n].paese, nm = r => club(r.id).name, my = socClub(), k = S.season * 60 + w; if (S.rdW === k) return; S.rdW = k;
  if ([9, 18, 27, 34].includes(w)) { const L = rdLeghe(n, 0)[0], t = L && sortedTable(L); if (t && t.length > 5) { addMsg('Notizie', `${L.name}: la classifica`, t.slice(0, 5).map((r, i) => `${i + 1}. ${nm(r)}, ${r.pt} punti`).join('\n') + `\n\nIn fondo: ${t.slice(-3).map(r => `${nm(r)} (${r.pt})`).join(', ')}.`); }
    const M = my && rdLeghe(n, 9).find(c => c.teams.includes(my.id)); if (M && M !== L) { const q = sortedTable(M), i = q.findIndex(r => r.id === my.id); if (i >= 0) addMsg('Notizie', `${M.name.split(" — ").pop()}: come va il ${my.name}`, `In testa c'è ${nm(q[0])} con ${q[0].pt} punti. Il ${my.name} è al ${i + 1}° posto su ${q.length}, con ${q[i].pt} punti.`); } }
  if (w === 41) { const l = rdLeghe(n, 2).map(c => [c, sortedTable(c)]).filter(x => x[1].length > 1); if (l.length) addMsg('Notizie', `${P}: i verdetti della stagione`, l.slice(0, 10).map(([c, t]) => `• ${c.name}: ${FXL[c.lg].lv === 0 ? 'campione' : 'primo posto per'} ${nm(t[0])} (${t[0].pt} punti), secondo ${nm(t[1])}`).join('\n')); }
  if (w === 41 && orPass().includes('ITA')) { const A = (S.comps || []).find(c => c.kind === 'senior' && !c.nat && c.tier === 0 && c.table), t = A && sortedTable(A), l = (t && t.length ? [`${nm(t[0])} è campione d'Italia con ${t[0].pt} punti.`] : []).concat(S.rdIta || []); S.rdIta = null; if (l.length) addMsg('Notizie', 'Dall\'Italia, in breve', l.join('\n')); }
}
if (typeof vitaWeek === 'function') { const _vw = vitaWeek; vitaWeek = function () { const r = _vw.apply(this, arguments); try { rdMigraDB(); rdWeek(); } catch (e) { console.error(e); } return r; }; }

/* ---------- partite già iniziate ---------- */
function rdMigra() {
  const p = S.player, v = S.vita, fix = (x, n) => { if (!x || !x.city || typeof n !== 'string' || !FXN[n]) return; const q = orPos({ nat: n, city: x.city }); if (q) { x.geo = q.geo; x.lon = q.lon; } };   // le posizioni corrette delle città estere
  if (p.casaN) { const q = { city: p.citta }; fix(q, p.casaN); if (q.geo != null) { p.geo = q.geo; p.lon = q.lon; } }
  if (v) { fix(v.home, v.home && v.home.nat); const a = v.partner; if (a) [a.home, a.orig].forEach(h => h && fix(h, h.nat)); }
  const q = v && v.amici && v.fam && rdQui(), s = S.spell && parseInt(S.spell.from); if (q && s) { const b0 = Math.min(...v.amici.map(a => a.b)); v.amici.forEach(a => { if (!a.pl && !a.lontano && a.b > b0 && a.b >= s * 52 + 1) { a.pl = q; a.city = q.city; } }); }   // gli amici fatti da quando giochi qui
}
function rdMigraDB() {   // l'anagrafe a volte si apre dopo la partita
  if (S.mig1620d || typeof DB === 'undefined' || !DB || !DB.pl) return; S.mig1620d = 1; let n = 0; for (const id in DB.pl) { const x = DB.pl[id]; if (x.cl !== -3 || x.naz || x.yc == null) continue; const c = S.clubs[x.yc]; if (!c || !c.nat || !FXN[c.nat]) continue;
    if (x.amico || x.mate) { x.naz = c.nat; x.naz2 = 'ITA'; } else if (x.yk === 'fem') continue; else if (R() < 0.6) rdStran(x, c.nat); else fxName(x, FXN[c.nat]); x.lu = null; n++; } if (n) dbTouch();   // chi conosci tiene il nome: ha origini italiane
}
{ const _mg = migrate; migrate = function () { const r = _mg.apply(this, arguments); try { if (S && S.player && S.clubs && S.clubs.some(c => c.nat) && !S.mig1620) { S.mig1620 = 1; rdMigra(); } if (S && S.clubs && S.player) rdMigraDB(); } catch (e) { console.error(e); } return r; }; }
if (typeof bootGame === 'function') { const _bg = bootGame; bootGame = function () { try { if (S && S.player) rdMigraDB(); } catch (e) { console.error(e); } return _bg.apply(this, arguments); }; }
