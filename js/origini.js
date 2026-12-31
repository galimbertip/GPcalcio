/* GPverse · Novanta — le origini (V.0.142.0): da dove vieni, dove cresci, che passaporti hai */
'use strict';
/* - Alla creazione, in ogni modalità: paese e città dove vivi (anche all'estero, fra i paesi con i campionati nel gioco), paese e luogo
     di nascita, nazionalità ed eventuale seconda nazionalità.
     p.naz, p.naz2 = codici a tre lettere (NT in nations.js); p.casaN = paese dove cresci (null = Italia); p.luogoN = paese di nascita.
   - Le società estere non hanno coordinate: la posizione viene da js/citta.js o dal centro del loro girone (orPos), nella stessa scala
     dell'Italia (geo = nord-sud, lon in gradi).
   - Contesto: itc(), ytc() e cityDist() parlano dell'Italia; dentro orCtx(paese, funzione) parlano di quel paese. Così provini, tornei,
     offerte e campionati giovanili sono gli stessi ovunque si cresca.
   - Calciatore: la Nazionale è quella del passaporto, con due si sceglie finché non si gioca con la maggiore; le regole sui minorenni,
     sugli extracomunitari e sui permessi di lavoro inglesi; dopo anni nello stesso paese si può chiedere la cittadinanza (tutte le modalità). */
const OR_ITA = { nat: 'ITA', paese: 'Italia', lingua: 'italiano', ue: true };
const OR_UE = new Set('ITA FRA ESP POR GER NED BEL CRO SUI DEN AUT NOR SWE POL CZE HUN SVK GRE ROU SLO IRL ISL FIN BUL LUX CYP EST LVA LTU MLT LIE SMR AND'.split(' '));   // Unione Europea, Spazio economico europeo, Svizzera e chi è equiparato
const OR_UK = new Set(['ENG', 'SCO', 'WAL', 'NIR', 'IRL']);
const OR_LAT = 'ESP ARG MEX URU COL ECU PAR CHI PER VEN BOL PAN CRC HON'.split(' ');
const OR_LING = { italiano: ['SMR'], spagnolo: OR_LAT, francese: 'FRA SEN CIV CMR MLI BFA GUI COD LUX ALG TUN MAR'.split(' '), inglese: 'ENG SCO WAL NIR IRL USA CAN AUS NGA GHA JAM ZAM RSA MLT GIB'.split(' '),
  portoghese: ['POR', 'BRA', 'CPV'], tedesco: ['GER', 'AUT', 'SUI', 'LIE'], arabo: 'KSA EGY QAT IRQ JOR UAE ALG TUN MAR'.split(' ') };
const OR_ANNI = { ITA: 10, ESP: 10, SUI: 10, AUT: 10, DEN: 9, NOR: 8, SWE: 8, POL: 8, CRO: 8, ROU: 8, GRE: 7, ENG: 6, SCO: 6, KSA: 99 };   // anni di residenza per la cittadinanza (gli altri 5)
// i più piccoli all'estero: Piccoli Amici, Primi Calci, Pulcini, Esordienti, Giovanissimi
const OR_BASE = { ESP: ['Debutantes', 'Prebenjamín', 'Benjamín', 'Alevín', 'Infantil'], GER: ['Bambini', 'F-Jugend', 'E-Jugend', 'D-Jugend', 'C-Jugend'], AUT: ['Bambini', 'U8', 'U10', 'U12', 'U14'],
  POR: ['Petizes', 'Traquinas', 'Benjamins', 'Infantis', 'Iniciados'], NED: ['Mini\'s', 'JO8', 'JO10', 'JO12', 'JO14'], SUI: ['Kinderfussball G', 'Kinderfussball F', 'Junioren E', 'Junioren D', 'Junioren C'],
  ARG: ['Escuelita', 'Prebenjamín', 'Preinfantil', 'Infantiles', 'Novena'], BRA: ['Chupetinha', 'Fraldinha', 'Pré-mirim', 'Mirim', 'Infantil'], CZE: ['Minipřípravka', 'Mladší přípravka', 'Starší přípravka', 'Mladší žáci', 'Starší žáci'] };
// nomi di donna dei paesi che non li avevano (life.js ha Inghilterra, Spagna, Germania, Francia, Portogallo, Olanda)
Object.entries({ SCO: 'Isla Eilidh Kirsty Fiona Ailsa Catriona Morag Skye Iona Heather', BEL: 'Emma Louise Marie Elise Lotte Camille Julie Charlotte Noor Manon', TUR: 'Zeynep Elif Ayşe Fatma Merve Esra Selin Defne Ebru Derya',
  SUI: 'Lara Nina Sara Chiara Céline Laura Anja Livia Noemi Seraina', AUT: 'Anna Lena Katharina Magdalena Theresa Johanna Eva Sophie Lisa Julia', GRE: 'Maria Eleni Katerina Sofia Dimitra Ioanna Georgia Anastasia Christina Despina',
  CZE: 'Tereza Eliška Kateřina Lucie Klára Barbora Veronika Jana Petra Markéta', DEN: 'Freja Ida Emma Sofie Mathilde Caroline Laura Signe Astrid Maja', CRO: 'Ana Ivana Petra Marija Lucija Iva Marta Nikolina Dora Tea',
  UKR: 'Olena Oksana Natalija Iryna Julija Sofija Anastasija Kateryna Daryna Marija', POL: 'Anna Katarzyna Zofia Julia Magdalena Agnieszka Maja Aleksandra Natalia Karolina', SRB: 'Milica Jelena Jovana Ana Marija Teodora Ivana Dragana Katarina Sara',
  NOR: 'Ingrid Nora Emma Sofie Ida Maren Kristin Silje Astrid Thea', SWE: 'Elsa Astrid Linnéa Maja Ebba Klara Karin Sofia Emma Johanna', ROU: 'Andreea Maria Elena Ioana Alexandra Cristina Mihaela Gabriela Ana Raluca',
  BRA: 'Ana Júlia Beatriz Larissa Camila Fernanda Letícia Mariana Gabriela Bruna', ARG: 'Sofía Valentina Martina Camila Lucía Florencia Agustina Julieta Victoria Micaela', MEX: 'Ximena Valeria Fernanda Daniela Guadalupe Mariana Regina Alejandra Paola Renata',
  USA: 'Emily Ashley Madison Olivia Hannah Abigail Lauren Taylor Megan Brooke', JPN: 'Yui Sakura Aoi Hina Haruka Misaki Rin Yuna Mei Ayaka', GEO: 'Nino Mariam Ana Tamar Salome Natia Ketevan Elene Lika Tekla', ARM: 'Anahit Mariam Ani Lilit Narine Gayane Sona Astghik Hasmik Nare', AZE: 'Aysel Leyla Nigar Günel Sevda Aynur Fidan Nargiz Lala Zahra', KAZ: 'Aigerim Dana Aliya Madina Ainur Zhanna Saule Kamila Aruzhan Dinara',
  ISR: 'Noa Tamar Maya Yael Shira Adi Michal Rotem Hila Lior', MKD: 'Elena Marija Ana Ivana Simona Aleksandra Biljana Sara Teodora Katerina', EST: 'Anna Laura Liis Kadri Maria Triin Kristiina Eliise Hanna Karin', LVA: 'Anna Līga Ilze Kristīne Laura Elīna Marta Zane Inese Santa',
  LTU: 'Austėja Gabija Emilija Eglė Rūta Ieva Lina Kotryna Greta Ugnė', MLT: 'Maria Martina Claire Francesca Rebecca Sarah Nicole Bettina Kristina Michela', FRO: 'Anna Rebekka Bára Marjun Sólrun Katrin Durita Rannvá Elin Vár', AND: 'Laia Marta Clàudia Núria Laura Anna Júlia Carla Aina Mireia',
  GIB: 'Emma Kayleigh Jasmine Sophie Nicole Sarah Gemma Chloe Louise Janice', KOS: 'Elira Arta Besa Drita Blerta Fjolla Teuta Vjosa Era Rina', IRL: 'Aoife Ciara Niamh Saoirse Sinéad Orla Róisín Emma Caoimhe Gráinne', WAL: 'Megan Cerys Ffion Carys Bethan Seren Sian Nia Lowri Catrin',
  KSA: 'Fatima Noura Sara Reem Lama Amal Hanan Maha Layla Huda', MAR: 'Fatima Khadija Salma Imane Nadia Amina Samira Hajar Zineb Yasmine',
  SEN: 'Awa Fatou Aminata Mariama Khady Ndeye Aïssatou Coumba Binta Astou', HUN: 'Anna Eszter Katalin Zsófia Réka Judit Ágnes Dóra', BUL: 'Marija Elena Desislava Ivana Gergana Radost Viktorija Nevena', FIN: 'Aino Emilia Helmi Sofia Kaisa Laura Sanna Ilona', NGA: 'Ngozi Chioma Adaeze Blessing Funmilayo Amaka Folake Ifeoma Grace Joy', ALB: 'Elira Arta Besa Drita Ariana Mirela Teuta Vjosa Klea Era' })
  .forEach(([k, l]) => { if (!VITA_FX_F[k]) VITA_FX_F[k] = l.split(' '); });
const OR_F = { ALG: 'MAR', TUN: 'MAR', EGY: 'KSA', IRQ: 'KSA', JOR: 'KSA', QAT: 'KSA', UAE: 'KSA', KOS: 'ALB', GHA: 'NGA', CMR: 'SEN', BFA: 'SEN', COD: 'SEN', RSA: 'NGA', ZAM: 'NGA', JAM: 'ENG', MLI: 'SEN', GUI: 'SEN', CIV: 'SEN', BIH: 'SRB', MNE: 'SRB', SLO: 'CRO', SVK: 'CZE', IRL: 'ENG', WAL: 'ENG', NIR: 'ENG', CAN: 'USA', AUS: 'ENG', CPV: 'POR', LUX: 'FRA', LIE: 'AUT', SMR: 'ITA', ISL: 'NOR', CYP: 'GRE' };
OR_LAT.forEach(k => { if (!VITA_FX_F[k]) OR_F[k] = 'ARG'; });

/* ---------- i paesi in italiano: articolo e aggettivo ---------- */
const OR_IL = new Set('BEL POR WAL KOS MNE LUX LIE KAZ BRA PAR CHI PER VEN MAR SEN CMR MLI GHA BFA RSA MEX CAN JPN QAT'.split(' ')), OR_NUDO = new Set('ISR CYP MLT AND GIB SMR PAN CPV'.split(' ')), OR_GLI = new Set(['USA', 'UAE']);
function orArt(c) { const n = nazName(c); return OR_NUDO.has(c) ? n : OR_GLI.has(c) ? 'gli ' + n : c === 'FRO' ? 'le ' + n : c === 'ZAM' ? 'lo ' + n : /^([AEIOU]|Hon)/.test(n) ? 'l\'' + n : (OR_IL.has(c) ? 'il ' : 'la ') + n; }
const OR_FEDA = {}; ('FRA francese ENG inglese SCO scozzese BEL belga CRO croata SUI svizzera DEN danese AUT austriaca TUR turca SRB serba UKR ucraina POL polacca NOR norvegese SWE svedese CZE ceca HUN ungherese WAL gallese SVK slovacca GRE greca ROU rumena GEO georgiana ' +
  'SLO slovena IRL irlandese ALB albanese BIH bosniaca ISL islandese FIN finlandese MKD macedone ISR israeliana MNE montenegrina KOS kosovara NIR nordirlandese BUL bulgara ARM armena KAZ kazaka LUX lussemburghese AZE azera CYP cipriota EST estone LVA lettone LTU lituana ' +
  'FRO faroese MLT maltese AND andorrana GIB gibilterrina SMR sammarinese URU uruguaiana COL colombiana ECU ecuadoriana PAR paraguaiana CHI cilena PER peruviana VEN venezuelana BOL boliviana MAR marocchina SEN senegalese NGA nigeriana CIV ivoriana EGY egiziana ALG algerina ' +
  'CMR camerunese TUN tunisina MLI maliana GHA ghanese COD congolese BFA burkinabé RSA sudafricana CPV capoverdiana GUI guineana ZAM zambiana USA statunitense MEX messicana CAN canadese PAN panamense CRC costaricana JAM giamaicana HON honduregna JPN giapponese KOR sudcoreana ' +
  'IRN iraniana AUS australiana UZB uzbeka KSA saudita QAT qatariota IRQ irachena JOR giordana UAE emiratina CHN cinese').split(' ').forEach((x, i, l) => { if (i % 2) OR_FEDA[l[i - 1]] = x; });
{ const _fn = fedName; fedName = function (c) { return FED_FIX[c] || !OR_FEDA[c] ? _fn(c) : 'Federazione ' + OR_FEDA[c]; }; }

/* ---------- nomi ---------- */
function orNomi(nat, g, old) {   // i nomi di battesimo di un paese (null se il gioco non li ha)
  const n = OR_F[nat] && !(g === 'f' ? VITA_FX_F[nat] : orNomiM(nat)) ? OR_F[nat] : nat;
  if (n === 'ITA' || n === 'SMR') return g === 'f' ? (old ? VITA_NF_OLD : VITA_NF.concat(VITA_NF_MORE)) : (old ? VITA_NM_OLD : VITA_NM.concat(VITA_NM_MORE));
  if (g === 'f') return VITA_FX_F[n] || null;
  return orNomiM(n);
}
function orNomiM(n) { return (FXN[n] && FXN[n].nomi) || (typeof DS_NOMI !== 'undefined' && DS_NOMI[n]) || (typeof NT_NOMI !== 'undefined' && NT_NOMI[n]) || null; }
const OR_ALB = 'Hoxha Shehu Krasniqi Gashi Berisha Leka Prifti Dervishi Kola Marku Gjoni Çela'.split(' ');
function orCogn(nat) { const f = n => n === 'ITA' || n === 'SMR' ? COGNOMI : n === 'ALB' ? OR_ALB : (FXN[n] && FXN[n].cogn) || (typeof DS_COGN !== 'undefined' && DS_COGN[n]) || (typeof NAT_COGN !== 'undefined' && NAT_COGN[n]) || null; return f(nat) || (OR_F[nat] ? f(OR_F[nat]) : null); }
function orNome(nat) { const n = nat === 'ITA' ? NOMI : orNomi(nat, 'm'), c = orCogn(nat); return n && c ? [pick(n), pick(c)] : null; }
{ const _vn = vitaName; vitaName = function (g, age, local) {
  const p = S.player, cl = typeof vitaClubNow === 'function' ? vitaClubNow() : null, c = cl != null ? S.clubs[cl] : null;
  let n = local !== false && c ? c.nat || 'ITA' : orHome();
  if (local === false && age <= 6 && p && p.naz && p.naz !== 'ITA' && R() < 0.7) n = p.naz;   // ai figli si danno spesso i nomi di casa
  if (n === 'ITA' || (local !== false && c && c.nat && orHome() === 'ITA')) return _vn.call(this, g, age, n === 'ITA' ? false : local);
  const l = orNomi(n, g, age >= 45); if (!l) return _vn.apply(this, arguments);
  const used = vitaUsedNames(), ok = l.filter(x => !used.has(x)); return pick(ok.length ? ok : l); }; }
{ const _nf = vaNewFriend; vaNewFriend = function () { const a = _nf.apply(this, arguments), n = orHome(), l = n !== 'ITA' && orCogn(n); if (a && l) a.c = pick(l); return a; }; }
{ const _vf = VF; VF = function () { const had = !!(S.vita && S.vita.fam), v = _vf.apply(this, arguments); if (!had && v && v.fam) orFam(v.fam); return v; }; }
function orFam(f) {   // la famiglia ha i nomi del suo paese; con due nazionalità un genitore viene dalla seconda
  const p = S.player, a = p.naz || 'ITA', b = p.naz2 || a; if (a === 'ITA' && b === 'ITA') return;
  const set = (x, nat, g, old) => { const l = orNomi(nat, g, old), used = f.gen.concat(f.fr).filter(z => z !== x).map(z => z.n).concat([p.nome]); if (l) { const ok = l.filter(n => !used.includes(n)); x.n = pick(ok.length ? ok : l); } x.naz = nat; };
  f.gen.forEach(x => set(x, x.id === 'ma' ? b : a, x.id === 'ma' ? 'f' : 'm', true)); f.fr.forEach(x => set(x, a, x.g, false));
}

/* ---------- dove sono le città ---------- */
const OR_POS = {};
function orGeo(lat, lon) { return { geo: Math.round((12 + (45.46 - lat) * 10.76) * 10) / 10, lon: Math.round(lon * 100) / 100 }; }
function orTab(nat) {   // città → posizione, per paese (una volta sola)
  if (OR_POS[nat]) return OR_POS[nat]; const m = new Map(), n = FXN[nat];
  if (typeof OR_CITTA !== 'undefined' && OR_CITTA[nat]) OR_CITTA[nat].split(';').forEach(r => { const a = r.split(','), lon = +a.pop(), lat = +a.pop(); m.set(a.join(','), orGeo(lat / 10, lon / 10)); });
  const vere = new Set(m.keys());   // V.0.162.0: per le altre vale il centro del girone più locale (l'ultimo), non quello di un girone largo mezza nazione
  if (n) n.lg.forEach(l => { if (l.at) l.clubs.forEach(c => { if (!vere.has(c[1])) m.set(c[1], orGeo(l.at[0], l.at[1])); }); });
  let g = 0, l = 0; m.forEach(p => { g += p.geo; l += p.lon; }); m.mid = m.size ? { geo: g / m.size, lon: l / m.size } : { geo: 12, lon: 9 };
  return OR_POS[nat] = m;
}
function orPos(x) {   // società o luogo → { geo, lon }
  if (!x) return null; if (x.geo != null) return x;
  const n = x.nat; if (typeof n !== 'string' || !FXN[n]) return null; const t = orTab(n), L = x.lg && FXL[x.lg];
  return t.get(x.city) || (L && L.at ? orGeo(L.at[0], L.at[1]) : t.mid);
}
function orKm(a, b) { const p = orPos(a), q = orPos(b); if (!p || !q) return null; const d = Math.round(orCD(p, q) * 11); return isFinite(d) ? d : null; }
function orCittaL(nat) {   // le città di un paese dove c'è almeno una società
  return nat === 'ITA' ? CITIES.map(c => c[0]) : FXN[nat] ? [...new Set(FXN[nat].lg.flatMap(l => l.clubs.map(c => c[1])).filter(Boolean))] : [];
}
function orCapo(nat) {   // la città con più società: quella proposta per prima
  const m = {}; let b = ''; if (FXN[nat]) FXN[nat].lg.forEach(l => l.clubs.forEach(c => { if (c[1]) { m[c[1]] = (m[c[1]] || 0) + (l.lv === 0 ? 4 : 1); if (!b || m[c[1]] > m[b]) b = c[1]; } })); return b;
}
function orPaesi() { return ['ITA'].concat(FX.map(n => n.nat).sort((a, b) => FXN[a].paese.localeCompare(FXN[b].paese, 'it'))); }
function orCity(cfg) {   // la città di casa all'estero, nella forma [nome, geo, lon]; null = Italia
  const n = cfg && cfg.casaN; if (!n || n === 'ITA' || !FXN[n]) return null;
  const l = orCittaL(n), k = cityKey(cfg.citta || ''), c = l.find(x => x === cfg.citta) || l.find(x => cityKey(x) === k) || l[0], p = orPos({ nat: n, city: c }); return [c, p.geo, p.lon];
}

/* ---------- il contesto: di che paese si parla ---------- */
let OR_CTX = null, OR_NOB = false, OR_SEC = null;
function orSeconda(c) {   // le seconde squadre estere («Bilbao B», «Lustenau 2») non hanno un vivaio: è quello della prima squadra
  if (!OR_SEC || OR_SEC.c !== S.clubs || OR_SEC.n !== S.clubs.length) { const nm = new Set(S.clubs.filter(x => x.nat).map(x => x.nat + x.name)); OR_SEC = { c: S.clubs, n: S.clubs.length, s: new Set(S.clubs.filter(x => { const m = x.nat && / (?:[B-F]|I{2,3}|IV|V|[2-9])$/.exec(x.name); return m && nm.has(x.nat + x.name.slice(0, m.index)); }).map(x => x.id)) }; }
  return OR_SEC.s.has(c.id);
}
const orCD = cityDist, orITC = itc, orYTC = ytc;
itc = function () { return OR_CTX ? OR_NOB ? ytc() : S.clubs.filter(c => c.nat === OR_CTX) : orITC(); };
ytc = function () { return OR_CTX ? S.clubs.filter(c => c.nat === OR_CTX && c.parent == null && !orSeconda(c)) : orYTC(); };
cityDist = function (a, b) { if (!OR_CTX) return orCD(a, b); const p = orPos(a), q = orPos(b); return p && q ? orCD(p, q) : NaN; };
function orCtx(nat, fn) { const o = OR_CTX; OR_CTX = nat && nat !== 'ITA' && FXN[nat] ? nat : null; try { return fn(); } finally { OR_CTX = o; } }
function orHome() { const p = S.player, h = S.vita && S.vita.home; return (h ? typeof h.nat === 'string' && h.nat : p && p.casaN) || 'ITA'; }   // dove abiti
function orLand() { const c = !S.mode || S.mode === 'player' ? myClub() : null; return c ? c.nat || 'ITA' : orHome(); }             // dove giochi
function orDom(c) { return (c.nat || 'ITA') === orHome(); }                       // una società del paese dove abiti
function orSoc() { return orCtx(orLand(), itc); }                                  // le società del paese dove giochi
function orSocY() { return orCtx(orLand(), ytc); }
function orCasa() { return orCtx(orHome(), ytc); }                                 // quelle del paese dove abiti
function orVac() { const h = orHome(); return h === 'ITA' || R() < 0.3 ? orITC() : orCtx(h, itc); }   // panchine e scrivanie: soprattutto nel paese di casa
function orNear(p, d) { const h = orHome(); if (h === 'ITA') return p.casaN ? orITC().filter(c => orCD(c, V().home) < d) : orITC().filter(c => orCD(c, p) < d); const q = V().home; return orCtx(h, () => ytc().filter(c => cityDist(c, q) < d)); }
['buildTorneo', 'provinoInvite', 'youthConfirm', 'applyCut', 'firstTeamDecision', 'nearPro'].forEach(k => { const f = { buildTorneo, provinoInvite, youthConfirm, applyCut, firstTeamDecision, nearPro }[k];
  const w = function () { const a = arguments; return orCtx(orLand(), () => f.apply(this, a)); };
  if (k === 'buildTorneo') buildTorneo = w; else if (k === 'provinoInvite') provinoInvite = w; else if (k === 'youthConfirm') youthConfirm = w; else if (k === 'applyCut') applyCut = w; else if (k === 'firstTeamDecision') firstTeamDecision = w;
  else nearPro = function (mt) { const l = w(mt); return l.length || orLand() === 'ITA' ? l : orCtx(orLand(), () => ytc().sort((a, b) => a.tier - b.tier || b.str - a.str).slice(0, 6)); }; });
{ const _yc = youthCompFor; youthCompFor = function (c, cat) { return orCtx(c.nat, () => _yc.call(this, c, cat)); }; }
function orYouthIta(c, cat) { return cat.d <= 14 || !TIERS[c.tier].pro; }          // i piccoli e i dilettanti giocano vicino a casa anche all'estero; il campionato nazionale è dei professionisti
{ const _fy = fxYouthCat; fxYouthCat = function (c, d) {
  if (d > 14) return _fy(c, d) || (d <= 16 ? { key: 'xu17', name: 'Under 17', u: 'U17', base: false, d } : d <= 19 ? { key: 'xu19', name: 'Under 19', u: 'U19', base: false, d } : null);
  const i = d <= 6 ? 0 : d <= 8 ? 1 : d <= 10 ? 2 : d <= 12 ? 3 : 4, u = ['U6/U7', 'U8/U9', 'U10/U11', 'U12/U13', 'U14/U15'][i], l = OR_BASE[c.nat];
  return { key: ['pa', 'pc', 'pu', 'es', 'gi'][i], name: l ? l[i] : 'Under ' + [7, 9, 11, 13, 15][i], u, base: i < 4, d }; }; }
{ const _sc = startingClubs; startingClubs = function () { const n = S.player.casaN; if (!n) return _sc.apply(this, arguments);
  OR_NOB = yearsFromBirth() <= 19; try { return orCtx(n, () => { const r = _sc.apply(this, arguments); if (!r.list.length) r.list = ytc().sort((a, b) => a.str - b.str).slice(0, 3); return r; }); } finally { OR_NOB = false; } }; }
// le offerte: soprattutto dal paese dove giochi; da grande, ogni tanto, anche dall'Italia
{ const _go = genOffers; genOffers = function () { const l = orLand(), a = arguments; if (l === 'ITA') return _go.apply(this, a);
  return orCtx(ageFloat() >= 16 && R() < 0.35 ? 'ITA' : l, () => _go.apply(this, a)); }; }
{ const _az = agZoneOk; agZoneOk = function (c, z) {
  const l = c && c.nat && !(z && typeof z === 'object' && z.naz && z.naz.length) ? (!S.mode || S.mode === 'player' ? orLand() : orHome()) : null; if (!l || c.nat !== l) return _az.apply(this, arguments);
  const k = z && typeof z === 'object' ? z.z : z; if (k !== 'casa') return k !== 'solo';
  const h = (S.vita && (S.vita.seek || S.vita.home)) || S.player, km = orKm(c, h); return km != null && km <= (S.vita && S.vita.seek && S.vita.seek.km || 60); }; }
{ const _jo = fxJobOk; fxJobOk = function (c) { return _jo(c) || !!(c && c.nat && c.parent == null && c.nat === orHome()); }; }   // nel tuo paese la rosa nasce quando arrivi, come nei dilettanti italiani

/* ---------- casa, distanze, famiglia ---------- */
function orVia(a, b) { const km = orKm(a, b); return km == null ? null : (a.nat || null) !== (b.nat || null) ? Math.max(km, 150) : km; }   // cambiare paese è sempre un trasloco
vitaKm = function (cid) { const c = S.clubs[cid], h = V().home; if (!c || !h) return 0; if (h.city === c.city && (h.nat || null) === (c.nat || null)) return 0; const k = orVia(c, h); return k == null ? 1500 : k; };
vgHere = function () { const cl = vitaClubNow(), c = cl != null ? S.clubs[cl] : null, v = V(), p = S.player;
  if (c && ((c.nat || 'ITA') !== orHome() || vitaKm(cl) > 80)) { const q = orPos(c) || {}; return { city: c.city, geo: q.geo, lon: q.lon, nat: c.nat || null }; } return v.home || { city: p.citta, geo: p.geo, lon: p.lon, nat: p.casaN || null }; };
vaWhere = function () { return vgHere().city; };
vgHomeTown = function () { const p = S.player; return p && p.geo != null ? { city: p.citta, geo: p.geo, lon: p.lon, nat: p.casaN || null } : V().home; };
{ const _vk = vgKm; vgKm = function (pl) { const h = vgHere(); if (!pl || !h) return 0; if (pl.nat === true || h.nat === true) return _vk.apply(this, arguments); const k = orVia(pl, h); return k == null ? 0 : k; }; }
vaParKm = function () { const p = S.player; return !p || p.geo == null ? 0 : orVia(vgHere(), vgHomeTown()) || 0; };
{ const _co = vitaCityObj; vitaCityObj = function (n) { const p = S.player; return p && p.casaN && n === p.citta ? { city: n, geo: p.geo, lon: p.lon, nat: p.casaN } : _co.apply(this, arguments); }; }
{ const _nc = vitaNearCity; vitaNearCity = function (cen, km) { const n = cen && typeof cen.nat === 'string' && cen.nat; if (!n) return _nc.apply(this, arguments); const o = orPos(cen), l = [];
  orTab(n).forEach((p, c) => { if (orCD(p, o) * 11 <= km) l.push([c, p]); }); const x = l.length ? pick(l) : [cen.city, o]; return { city: x[0], geo: x[1].geo, lon: x[1].lon, nat: n }; }; }
{ const _fc = vitaFarCity; vitaFarCity = function (cen) { const n = cen && typeof cen.nat === 'string' && cen.nat; if (!n) return _fc.apply(this, arguments); const o = orPos(cen);
  const l = [...new Set(S.clubs.filter(c => c.nat === n && c.tier <= 2).map(c => c.city))].map(c => { const p = orPos({ nat: n, city: c }); return { city: c, geo: p.geo, lon: p.lon, nat: n }; }).filter(x => x.city !== cen.city), f = l.filter(x => orCD(x, o) * 11 > 160);
  return f.length ? pick(f) : l.length ? pick(l) : { city: cen.city, geo: o.geo, lon: o.lon, nat: n }; }; }
vitaNearSeek = function (x) { const sk = S.vita && S.vita.seek; if (!sk || !x || x.parent != null || (x.nat || null) !== (sk.nat || null)) return false; const k = orKm(x, sk); return k != null && k <= vitaSeekKm(sk) && (sk.down !== 0 || x.tier <= sk.tier); };
{ const _jg = jobGeo; jobGeo = function (c) { const h = jobHome(), n = h && (typeof h.nat === 'string' ? h.nat : h === S.player ? h.casaN : null); if (!n && !c.nat) return _jg.apply(this, arguments);
  const reg = c.nat ? (FXN[c.nat] && FXN[c.nat].paese) || c.nat : cityReg(c.city);
  if ((c.nat || 'ITA') !== (n || 'ITA')) return { city: c.city, reg, km: 9999, mv: 'estero', mvT: 'trasferimento ' + (c.nat ? 'all\'estero' : 'in Italia') };
  const km = orKm(c, h); return { city: c.city, reg, km, mv: km <= 60 ? 'casa' : km <= 150 ? 'pend' : 'tras', mvT: km <= 60 ? 'da casa' : km <= 150 ? 'pendolare' : 'serve trasferirsi' }; }; }
{ const _rn = rapNata; rapNata = function () { return S.player.casaN ? '' : _rn.apply(this, arguments); }; }
{ const _cu = cuoreId; cuoreId = function () { const p = S.player; if (!p || p.noCuore || !p.casaN || (p.cuore != null && S.clubs[p.cuore])) return _cu.apply(this, arguments);
  const l = S.clubs.filter(c => c.nat === p.casaN && c.parent == null), loc = l.filter(c => c.city === p.citta && c.tier <= 4).sort((a, b) => a.tier - b.tier || b.str - a.str)[0];
  const x = loc || l.filter(c => FXL[c.lg] && FXL[c.lg].lv <= 1).sort((a, b) => orKm(a, p) - orKm(b, p))[0]; if (x) { p.cuore = x.id; p.cuoreAuto = 1; } return p.cuore != null ? p.cuore : null; }; }
// ambientarsi: fuori dai paesi tuoi (passaporto o infanzia), Italia compresa; con la stessa lingua si parte più avanti
function orMia(n) { const p = S.player; return n === (p.naz || 'ITA') || n === p.naz2 || n === (p.casaN || 'ITA'); }
abroad = function () { const c = myClub(); if (!c || orMia(c.nat || 'ITA')) return null; return c.nat ? natOf(c) : OR_ITA; };
function orParla(ling) { const p = S.player, L = String(ling).split(' e '), mia = n => n && L.some(k => (OR_LING[k] || []).includes(n) || (n === 'ITA' ? 'italiano' : FXN[n] ? FXN[n].lingua : '').split(' e ').includes(k)); return mia(p.naz) || mia(p.naz2) || mia(p.casaN || 'ITA'); }
{ const _fw = fxWeek; fxWeek = function () { const p = S.player, was = p.adapt != null ? p.adaptNat : null, r = _fw.apply(this, arguments), n = abroad(); if (n && p.adapt != null && p.adaptNat !== was && orParla(n.lingua)) p.adapt = Math.max(p.adapt, 60); return r; }; }
{ const _aj = ambJobClub; ambJobClub = function () { const c = _aj.apply(this, arguments); return c && c.nat && orMia(c.nat) ? null : c; }; }

/* ---------- passaporti ---------- */
function orPass() { const p = S.player; return [p.naz || 'ITA', p.naz2].filter(Boolean); }
function orLibero(land) {   // puoi giocare in quel paese senza posti riservati o permessi?
  const P = orPass(), p = S.player; if (P.includes(land)) return true;
  if (OR_UE.has(land) && P.some(x => OR_UE.has(x))) return true; if (OR_UK.has(land) && P.some(x => OR_UK.has(x))) return true;
  return (p.casaN || 'ITA') === land || !!(p.res && p.res.n === land && bondNow() - p.res.w >= 104);   // ci sei cresciuto o ci abiti da due anni: sei già tesserato lì
}
function orStatus() { const P = orPass(), ue = P.some(x => OR_UE.has(x)); return ue ? 'comunitario' : 'extracomunitario'; }
// da un paese all'altro: '' = si può, altrimenti il motivo
function orVieto(x) {
  const p = S.player, land = x.nat || 'ITA', here = orLand(); if (land === here) return ''; const age = ageFloat(), lib = orLibero(land);
  if (age < 18) return age < 16 || !OR_UE.has(land) || !OR_UE.has(here) || !lib ? 'min' : '';                       // art. 19 FIFA
  if (lib) return ''; const o = ovr(), A = (p.azz && p.azz.A && p.azz.A.pres) || 0, pro = TIERS[x.tier].pro, h = Math.abs(Math.sin(x.id * 12.9898 + S.season * 78.233) * 43758.5453) % 1;
  if (OR_UK.has(land)) return pro && (o >= 68 || A >= 8 || (land === 'SCO' && o >= 60)) ? '' : 'uk';
  const lv = x.nat && FXL[x.lg] ? FXL[x.lg].lv : x.tier;
  const q = land === 'ITA' ? (x.tier === 0 ? 0.5 : x.tier <= 2 ? 0 : 0.25) : ['GER', 'POR', 'NED', 'BEL'].includes(land) ? (pro ? 0.85 : 0.35) : land === 'FRA' ? (lv <= 1 ? 0.65 : 0.25) : land === 'ESP' ? (lv === 0 ? 0.55 : lv === 1 ? 0.4 : 0.2) : pro ? 0.7 : 0.4;
  return h < q ? '' : 'ext';                                                                                         // i posti cambiano ogni stagione, società per società
}
function orNo(x) {   // vero se il trasferimento non si può fare; ogni tanto lo si viene a sapere
  if (S.mode && S.mode !== 'player') return false; const w = orVieto(x); if (!w) return false;
  const now = bondNow(); if (w !== 'min' && (S.orNo == null || now - S.orNo >= 14)) { S.orNo = now;
    addMsg('Notizie di mercato', x.name + ': niente da fare', w === 'uk' ? `${x.name} (${lgName(x)}) aveva fatto il tuo nome, ma senza passaporto britannico o irlandese serve il permesso di lavoro, e per averlo ci vogliono presenze in Nazionale o un altro livello.`
      : `${x.name} (${lgName(x)}) ti voleva, ma ${!x.nat && x.tier > 0 && x.tier <= 2 ? 'in Serie B e in Serie C non si può tesserare un extracomunitario che arriva dall\'estero' : 'i posti per gli extracomunitari sono già tutti occupati'}. Con un passaporto comunitario sarebbe un\'altra storia.`); }
  return true;
}
{ const _am = addMsg; addMsg = function (from, title, body, extra) { try { const of = extra && extra.type === 'offer' && extra.offer; if (of && !of.re && of.kind !== 'renew' && !of.renew && S.clubs[of.clubId] && S.player && S.player.status !== 'retired' && orNo(S.clubs[of.clubId])) return null; } catch (e) { console.error(e); } return _am.apply(this, arguments); }; }
{ const _or = pOfferRoute; pOfferRoute = function (x) { return orNo(x) || _or.apply(this, arguments); }; }

/* ---------- la Nazionale del calciatore ---------- */
function orNaz() { const p = S.player, n = p && (p.nt || p.naz); return n && NT[n] ? n : 'ITA'; }
function orDef() { const a = S.player.azz; return !!(a && a.A && a.A.pres > 0); }            // con la maggiore la scelta è definitiva
function orAltra() { const n = orNaz(); return orPass().find(x => x !== n && NT[x]) || null; }
function orCambia(c) { const p = S.player, old = orNaz(); if (orDef() || c === old || !orPass().includes(c)) return false;
  if (p.azz && Object.keys(p.azz).some(k => p.azz[k] && p.azz[k].conv)) (p.azzO = p.azzO || []).push({ c: old, a: p.azz }); const k = (p.azzO || []).findIndex(x => x.c === c); p.azz = k >= 0 ? p.azzO.splice(k, 1)[0].a : {}; p.nt = c; return true; }
{ const _nn = nazNeed; nazNeed = function (age, n) { const b = _nn(age); n = n || orNaz(); return n === 'ITA' ? b : b + (NT[n][2] - 80) * 0.6 * interp(AGE_CURVE, Math.min(age, 26)) / interp(AGE_CURVE, 26); }; }
function orMarg(n, age, r) { const p = S.player, o = ovr() * (p.status === 'free' ? 0.97 : 1), played = S.ss.team ? S.ss.pres / S.ss.team : 0.5; return o + (perf() - 6.3) * 2 + (played - 0.6) * 3 + (r && r.conv ? 1.5 : 0) - nazNeed(age, n); }   // quanto sei sopra (o sotto) il livello che serve
nazWeek = function () {
  const p = S.player; if (!p || p.status === 'retired' || !NAZ_W.includes(S.week)) return;
  const age = ageFloat(), cat = nazCatNow(); if (!cat || p.injury > 1) return; const nz = orNaz(), alt = orAltra(), nome = NAZ_NAME[cat], art = cat === 'A' ? 'la ' : 'l\'', del = cat === 'A' ? 'della ' : 'dell\'';
  // l'altra federazione si fa viva: l'annuncio arriva una volta ogni due stagioni, finché la scelta è aperta
  if (alt && !orDef() && !S.msgs.some(m => m.ev === 'or_fed' && m.state === 'open') && (p.fedW == null || bondNow() - p.fedW >= 104) && orMarg(alt, age) > -0.5 && R() < 0.55) { p.fedW = bondNow(); spawnEvent(EVENTS.find(e => e.k === 'or_fed'), { c: alt, n: orArt(alt), o: orArt(nz), cat: nome, su: orMarg(nz, age) > -0.5 ? 1 : 0 }); }
  if (cat === 'A') return;                                                       // la maggiore gioca le partite vere (nations.js)
  const N = p.azz || (p.azz = {}), r = N[cat] || (N[cat] = { pres: 0, gol: 0, conv: 0 }), from = fedName(nz) + ' — ' + nome, m = orMarg(nz, age, r);
  if (m < -1.5 || R() > clamp(0.35 + m * 0.18, 0, 0.95)) { if (r.conv && m < -2 && R() < 0.5) addMsg(from, 'Non sei tra i convocati', `Per questa sosta il commissario tecnico ${del}${nome} ha fatto altre scelte. Gioca con continuità e tornerà a chiamarti.`); return; }
  r.conv++; const first = r.pres === 0, lines = [], opp = shuffle(ntConf(NT[nz][1]).filter(c => c !== nz && Math.abs(NT[c][2] - NT[nz][2]) < 22)).slice(0, 2); let pres = 0, gol = 0;
  opp.forEach(o => { const [a, b] = simMatch(NT[nz][2] + 2, NT[o][2] + rnd(-3, 3)), plays = R() < clamp(0.45 + m * 0.12, 0.2, 0.95); let g = 0; if (plays) { for (let k = 0; k < a; k++) if (R() < ROLES[p.ruolo].gShare * 0.8) g++; pres++; gol += g; }
    lines.push(`${ntName(nz)} – ${ntName(o)} ${a}-${b}${plays ? ' · hai giocato' + (g ? ', ' + g + ' gol' : '') : ' · in panchina'}`); });
  r.pres += pres; r.gol += gol; p.rep = clamp(p.rep + 1 + gol, 0, 100); p.morale = clamp(p.morale + 6, 0, 100);
  addMsg(from, first ? 'Convocato in Nazionale!' : 'Convocato: ' + nome, `${first ? `Prima convocazione con ${art}${nome}${nz === 'ITA' ? '' : ' (' + ntName(nz) + ')'}! ` : ''}Il commissario tecnico ti ha chiamato per la sosta.${cat === 'U21' && age >= 21 ? ` (Possono giocare i nati dal ${u21Cycle().born} in poi: a ${Math.floor(age)} anni sei ancora in età.)` : ''}\n${lines.join('\n')}${first && pres ? (nz === 'ITA' ? '\n\nEsordio in azzurro: una maglia da incorniciare.' : '\n\nIl tuo esordio in Nazionale: una maglia da incorniciare.') : ''}\n\n${nz === 'ITA' ? 'In azzurro' : 'In Nazionale'}: ${r.pres} presenze, ${r.gol} gol con ${art}${nome}.`);
};
EVENTS.push({ k: 'or_fed', once: 99, when: () => false, from: (c, d) => fedName(d.c), t: (c, d) => 'Ti vuole ' + d.n,
  b: (c, d) => `Hai due passaporti, e un osservatore della federazione ti segue da mesi: nella loro ${d.cat} saresti fra i primi della lista. ${d.su ? `Anche con ${d.o} te la giochi, quindi devi pensarci bene.` : `Con ${d.o}, a dirla tutta, per ora non sei nei piani.`}\n\nFinché non giochi con una Nazionale maggiore si può ancora cambiare idea; dopo no.`,
  o: [[(c, d) => 'Accetto: gioco per ' + d.n, (c, m) => { const d = m.data; return orCambia(d.c) ? { morale: 6, _r: `Da oggi giochi per ${d.n}. In famiglia qualcuno si è commosso.` } : { _r: 'La scelta non si può più cambiare.' }; }],
    [(c, d) => 'No, il mio posto è con ' + d.o, () => ({ morale: 2, _r: 'Ringrazi e saluti. Il numero però te lo sei tenuto.' })]], def: 1 });
EVENTS.push({ k: 'or_citt', once: 99, when: () => false, from: 'Ufficio immigrazione', t: (c, d) => 'Puoi chiedere la cittadinanza: ' + d.n,
  b: (c, d) => `${d.g ? `Sei cresciuto qui, e adesso che sei maggiorenne` : `Vivi qui da ${d.a} anni:`} hai i requisiti per la seconda cittadinanza (${d.n}). Servono i documenti, un esame di lingua e un po' di pazienza.${d.x ? ' Con quel passaporto non occuperesti più un posto da extracomunitario.' : ''}`,
  o: [['Faccio domanda', (c, m) => { const p = S.player, d = m.data; p.naz2 = d.c; p.money -= 450; const v = V(); v.ser = clamp(v.ser + 4, 0, 100); return { _r: `Dopo mesi di uffici arriva il giuramento: adesso hai due passaporti, ${nazName(p.naz)} e ${d.n}.` }; }],
    ['No, sto bene così', () => { S.player.noCitt = 1; return { _r: 'Un passaporto ti basta.' }; }]], def: 1 });
function orWeek() {   // da quanto vivi in questo paese (tutte le modalità)
  const p = S.player; if (!p) return; const cl = vitaClubNow(), c = cl != null ? S.clubs[cl] : null, n = c ? c.nat || 'ITA' : orHome(), now = bondNow();
  if (!p.res || p.res.n !== n) p.res = { n, w: !p.res && n === (p.casaN || 'ITA') ? now - Math.round(ageFloat() * 52) : now };
  if (p.naz2 || p.noCitt || p.naz === n || S.week % 13 !== 5 || ageNow() < 18 || vitaOpen()) return;
  const a = Math.floor((now - p.res.w) / 52), g = (p.casaN || 'ITA') === n && a >= 10 && ageNow() < 21, need = n === 'ITA' && OR_UE.has(p.naz) ? 5 : n === 'ESP' && (OR_LAT.includes(p.naz) || p.naz === 'BRA' || p.naz === 'POR') ? 5 : OR_ANNI[n] || 5;
  if (a >= need && need < 99) vitaSpawn('or_citt', { c: n, n: nazName(n), a, g: g ? 1 : 0, x: OR_UE.has(n) && orStatus() !== 'comunitario' ? 1 : 0 });
}
{ const _vw = vitaWeek; vitaWeek = function () { const r = _vw.apply(this, arguments); try { orWeek(); } catch (e) { console.error(e); } return r; }; }

/* ---------- partite nuove e partite di prima ---------- */
const OR_AGG = 'ital:ITA spagn:ESP frances:FRA tedesc:GER ingles:ENG portogh:POR olandes:NED argentin:ARG brasil:BRA marocch:MAR albanes:ALB rumen:ROU svizzer:SUI american:USA statunit:USA senegal:SEN nigerian:NGA egizian:EGY ucrain:UKR polacc:POL croat:CRO serb:SRB grec:GRE turc:TUR belg:BEL austriac:AUT scozz:SCO gallese:WAL irlandes:IRL tunisin:TUN algerin:ALG ghan:GHA ivorian:CIV camerun:CMR giappon:JPN cines:CHN uruguai:URU uruguay:URU colombian:COL peruvian:PER ecuadorian:ECU messican:MEX cilen:CHI danes:DEN svedes:SWE norveg:NOR finland:FIN ungheres:HUN bulgar:BUL slovac:SVK sloven:SLO bosniac:BIH macedon:MKD sammarin:SMR'.split(' ').map(x => x.split(':'));
function orNazCode(s) { if (!s) return 'ITA'; if (NT[s]) return s; const k = String(s).toLowerCase().trim(), n = Object.keys(NT).find(c => NT[c][0].toLowerCase() === k); if (n) return n; const a = OR_AGG.find(x => k.startsWith(x[0])); return a ? a[1] : 'ITA'; }
function orMigra() {   // la nazionalità scritta a mano diventa un paese
  const p = S.player; if (!p) return; const old = p.naz; p.naz = orNazCode(p.naz); if (p.naz2) { p.naz2 = orNazCode(p.naz2); if (p.naz2 === p.naz) p.naz2 = null; }
  if (p.naz !== 'ITA' && old !== p.naz && !p.naz2) { p.naz2 = 'ITA'; if (p.azz && Object.keys(p.azz).some(k => p.azz[k] && p.azz[k].conv)) p.nt = 'ITA'; }   // chi giocava per l'Italia continua a farlo
}
{ const _ng = newGame; newGame = function (cfg) {
  const n = cfg && cfg.casaN && cfg.casaN !== 'ITA' && FXN[cfg.casaN] ? cfg.casaN : null, job = cfg && cfg.modo && cfg.modo !== 'calciatore';
  if (n && typeof LG_NEW !== 'undefined' && LG_NEW) { if (LG_NEW[n] === 'off' || !LG_NEW[n]) LG_NEW[n] = 'view'; if (job && LG_NEW[n] === 'view') LG_NEW[n] = fxLevels(FXN[n]).length > 2 ? 'top2' : 'play'; }   // il campionato di casa c'è sempre
  const r = _ng.apply(this, arguments); if (typeof NTV !== 'undefined') NTV.c = orNaz(); return r; }; }
{ const _nn = nazName; nazName = function (c) { const n = _nn(c); return n === c && NT[c] ? NT[c][0] : n; }; }
Object.entries({ WAL: 'GB', CHI: 'CL', PER: 'PE', VEN: 'VE', BOL: 'BO', EGY: 'EG', COD: 'CD', BFA: 'BF', RSA: 'ZA', GUI: 'GN', ZAM: 'ZM', CAN: 'CA', PAN: 'PA', CRC: 'CR', HON: 'HN', IRN: 'IR', AUS: 'AU', UZB: 'UZ', QAT: 'QA', IRQ: 'IQ', JOR: 'JO', UAE: 'AE', CHN: 'CN',
  MNE: 'ME', KOS: 'XK', LUX: 'LU', EST: 'EE', LVA: 'LV', LTU: 'LT', FRO: 'FO', MLT: 'MT', AND: 'AD', LIE: 'LI', GIB: 'GI', SMR: 'SM' }).forEach(([k, v]) => { if (!ISO2[k]) ISO2[k] = v; });
{ const _pn = plNat; plNat = function (x) { return x && x.me ? [S.player.naz || 'ITA', S.player.naz2 || null] : _pn.apply(this, arguments); }; }

/* ---------- interfaccia ---------- */
function orNazTxt() { return orPass().map(n => (flagOf(n) + ' ' + nazName(n)).trim()).join(' e '); }
function orDatiHTML() {   // righe per «Dati personali»
  const p = S.player, f = S.vita && S.vita.fam, ma = f && f.gen.find(x => x.id === 'ma' && x.naz && p.naz2), k = orStatus();
  return `<span>Nazionalità</span><span>${esc(orNazTxt())}${ma ? ` <span class="mute" style="font-size:.8rem">(mamma ${esc(ma.n)}: ${esc(nazName(ma.naz))})</span>` : ''}</span><span>Passaporto</span><span>${k === 'comunitario' ? 'Comunitario' : 'Extracomunitario <span class="mute" style="font-size:.8rem">(nell\'Unione Europea occupi un posto riservato)</span>'}</span>`;
}
{ const _nh = nazHTML; nazHTML = function () {
  const p = S.player, alt = orAltra(), n = orNaz(), old = (p.azzO || []).map(o => `<div class="mute" style="font-size:.82rem">Prima con ${esc(ntName(o.c))}: ${Object.keys(o.a).filter(k => o.a[k] && o.a[k].conv).map(k => `${NAZ_NAME[k]} ${o.a[k].pres} presenze, ${o.a[k].gol} gol`).join(' · ')}</div>`).join('');
  const h = _nh.apply(this, arguments); if (!alt && n === 'ITA' && !old) return h;
  const x = `<p style="margin:8px 0 4px">Giochi per <b>${esc(orArt(n))}</b> ${flagOf(n)}${alt ? orDef() ? '. Hai giocato con la maggiore: la scelta è definitiva.' : ', ma puoi ancora scegliere.' : '.'}</p>${alt && !orDef() && p.status !== 'retired' ? `<button data-ornaz="${alt}">Scegli ${esc(orArt(alt))}</button>` : ''}${old}`;
  return h ? h.replace(/<\/div>\s*$/, x + '</div>') : `<div class="card"><h3>Nazionale</h3>${x}</div>`; }; }
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('[data-ornaz]'); if (!b) return;
  if (orCambia(b.dataset.ornaz)) { saveLocal(); render(); toast('Adesso giochi per ' + orArt(orNaz())); } });
// la parte della creazione del personaggio
function orOpt(l, sel) { return l.map(n => `<option value="${n}" ${n === sel ? 'selected' : ''}>${esc(nazName(n))}</option>`).join(''); }
function orNazL() { return Object.keys(NT).sort((a, b) => nazName(a).localeCompare(nazName(b), 'it')); }
function orCreaHTML(c) {
  const N = orNazL();
  return `<div class="f3">
       <div><label>Paese dove vivi</label><select id="casaN">${orOpt(orPaesi(), c.casaN || 'ITA')}</select></div>
       <div><label>${(c.casaN || 'ITA') === 'ITA' ? 'Comune' : 'Città'} dove vivi</label><input id="citta" list="cittaL" value="${esc(c.citta)}" placeholder="scrivi e scegli dall'elenco" autocomplete="off"><datalist id="cittaL">${orCittaL(c.casaN || 'ITA').sort((a, b) => a.localeCompare(b, 'it')).map(n => `<option value="${esc(n)}">`).join('')}</datalist></div>
       <div><label>Nazionalità</label><select id="naz">${orOpt(N, c.naz)}</select></div>
     </div>
     <div class="f3">
       <div><label>Seconda nazionalità</label><select id="naz2"><option value="">nessuna</option>${orOpt(N, c.naz2)}</select></div>
       <div><label>Paese di nascita</label><select id="luogoN">${orOpt(N, c.luogoN || c.casaN || 'ITA')}</select></div>
       <div><label>Luogo di nascita</label><input id="luogo" value="${esc(c.luogo)}" placeholder="come la città" maxlength="30"></div>
     </div>
     <div class="mute" id="orHint" style="font-size:.8rem;margin:2px 0 6px"></div>`;
}
function orCreaBind(c, redo) {   // redo: rilegge i campi e ridisegna
  const hint = () => { const P = [$('#naz').value, $('#naz2').value].filter(Boolean), ue = P.some(x => OR_UE.has(x)), h = $('#casaN').value;
    $('#orHint').textContent = `${P.length > 1 ? `Due passaporti: potrai giocare per ${orArt(P[0])} o ${orArt(P[1])}. ` : `Potrai giocare per ${orArt(P[0])}. `}${ue ? '' : 'Da extracomunitario ogni trasferimento in un paese dell\'Unione Europea sarà più difficile. '}${h === 'ITA' ? '' : `Cominci da una società vicino a casa (${nazName(h)}).`}`; };
  const nome = n => { const x = orNome(n); if (c.nomeAuto && x) { $('#nome').value = x[0]; $('#cognome').value = x[1]; } };
  $('#nome').oninput = $('#cognome').oninput = () => { c.nomeAuto = 0; };
  $('#casaN').onchange = () => { const n = $('#casaN').value, was = c.casaN || 'ITA'; if ($('#naz').value === was) { $('#naz').value = n; nome(n); } if ($('#luogoN').value === was) $('#luogoN').value = n;
    $('#citta').value = n === 'ITA' ? 'Milano' : orCapo(n); $('#cuore').value = ''; redo(); };
  $('#naz').onchange = () => { nome($('#naz').value); if ($('#naz2').value === $('#naz').value) $('#naz2').value = ''; hint(); };
  $('#naz2').onchange = () => { if ($('#naz2').value === $('#naz').value) $('#naz2').value = ''; hint(); };
  hint();
}
