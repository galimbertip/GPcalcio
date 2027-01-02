/* Novanta — altri paesi e nazionale (V.0.13.0)
   - Campionati esteri simulati settimana per settimana con le loro regole: Inghilterra (Premier League, Championship),
     Spagna (LaLiga, Segunda División), Germania (Bundesliga, 2. Bundesliga), Francia (Ligue 1, Ligue 2),
     Portogallo (Liga Portugal), Olanda (Eredivisie). Club con nomi di fantasia come quelli italiani, rose vere nell'anagrafe
     con nomi del paese, promozioni e retrocessioni, posti nelle coppe europee.
   - Trasferimenti all'estero per il calciatore: dai 18 anni ovunque; tra i 16 e i 17 anni solo nell'Unione Europea
     (regola FIFA sui minori: niente Inghilterra), nei settori giovanili con le categorie del paese.
   - Una volta all'estero: lingua e ambientamento, stipendi del campionato, rientro in Italia con le offerte.
   - Nazionale italiana: dall'Under 15 alla Nazionale maggiore, convocazioni nelle soste FIFA, presenze e gol,
     Europei e Mondiali d'estate. */

const FX_OLD = [
  { nat: 'ENG', paese: 'Inghilterra', lingua: 'inglese', ue: false, lg: [{ id: 'ENG1', name: 'Premier League', size: 20, base: 81, eq: 0, sal: 2.2 }, { id: 'ENG2', name: 'Championship', size: 24, base: 69, eq: 1, sal: 1.1 }],
    city: ['Londra', 'Manchester', 'Liverpool', 'Birmingham', 'Leeds', 'Newcastle', 'Sheffield', 'Bristol', 'Nottingham', 'Leicester', 'Southampton', 'Brighton', 'Norwich', 'Ipswich', 'Derby', 'Stoke', 'Hull', 'Coventry', 'Sunderland', 'Middlesbrough', 'Preston', 'Blackburn', 'Burnley', 'Reading', 'Watford', 'Swansea', 'Cardiff', 'Plymouth', 'Portsmouth', 'Wolverhampton', 'Bournemouth', 'Luton'],
    suf: ['Rovers', 'Town', 'City', 'Athletic', 'Wanderers', 'Albion', 'County', 'Rangers', 'Argyle', 'Villa'],
    nomi: ['Harry', 'Jack', 'Oliver', 'George', 'Charlie', 'Jacob', 'Thomas', 'James', 'William', 'Joshua', 'Kyle', 'Jordan', 'Mason', 'Declan', 'Reece', 'Bukayo', 'Marcus', 'Callum', 'Ben', 'Conor'],
    cogn: ['Smith', 'Jones', 'Taylor', 'Brown', 'Walker', 'Wright', 'Robinson', 'Thompson', 'White', 'Hughes', 'Edwards', 'Green', 'Hall', 'Wood', 'Clarke', 'Jackson', 'Turner', 'Hill', 'Cooper', 'Ward', 'Baker', 'Harris', 'Morris', 'Bennett'] },
  { nat: 'ESP', paese: 'Spagna', lingua: 'spagnolo', ue: true, lg: [{ id: 'ESP1', name: 'LaLiga', size: 20, base: 79, eq: 0, sal: 1.3 }, { id: 'ESP2', name: 'Segunda División', size: 22, base: 67, eq: 1, sal: 0.75 }],
    city: ['Madrid', 'Barcellona', 'Valencia', 'Siviglia', 'Bilbao', 'Saragozza', 'Malaga', 'Murcia', 'Palma', 'Las Palmas', 'Valladolid', 'Vigo', 'Gijón', 'Oviedo', 'Granada', 'Alicante', 'Cordova', 'Santander', 'Pamplona', 'Elche', 'Cadice', 'Almería', 'Huesca', 'Burgos', 'Leganés', 'Getafe', 'Tenerife', 'Albacete'],
    suf: ['Club de Fútbol', 'Deportivo', 'Real Club', 'Atlético', 'Unión Deportiva', 'Sporting', 'Racing', 'Club Deportivo'],
    nomi: ['Pablo', 'Sergio', 'Álvaro', 'Hugo', 'Daniel', 'Javier', 'Adrián', 'Diego', 'Iker', 'Marcos', 'Rodrigo', 'Pedro', 'Gonzalo', 'Raúl', 'Carlos', 'Unai', 'Mikel', 'Íñigo', 'Fran', 'Jesús'],
    cogn: ['García', 'Fernández', 'González', 'Rodríguez', 'López', 'Martínez', 'Sánchez', 'Pérez', 'Gómez', 'Martín', 'Jiménez', 'Ruiz', 'Hernández', 'Díaz', 'Moreno', 'Muñoz', 'Álvarez', 'Romero', 'Navarro', 'Torres', 'Domínguez', 'Gil', 'Iglesias', 'Ortega'] },
  { nat: 'GER', paese: 'Germania', lingua: 'tedesco', ue: true, lg: [{ id: 'GER1', name: 'Bundesliga', size: 18, base: 78, eq: 0, sal: 1.35 }, { id: 'GER2', name: '2. Bundesliga', size: 18, base: 68, eq: 1, sal: 0.8 }],
    city: ['Berlino', 'Amburgo', 'Monaco', 'Colonia', 'Francoforte', 'Stoccarda', 'Düsseldorf', 'Dortmund', 'Essen', 'Brema', 'Hannover', 'Norimberga', 'Kaiserslautern', 'Karlsruhe', 'Bochum', 'Schalke', 'Darmstadt', 'Paderborn', 'Magdeburgo', 'Rostock', 'Kiel', 'Fürth', 'Ratisbona', 'Elversberg', 'Augusta', 'Brunswick', 'Bielefeld', 'Münster'],
    suf: ['SV', 'FC', 'VfL', 'SC', 'TSV', 'Borussia', 'Eintracht', 'Fortuna', 'Union', 'Hertha'],
    nomi: ['Lukas', 'Leon', 'Jonas', 'Niklas', 'Felix', 'Maximilian', 'Paul', 'Tim', 'Florian', 'Jan', 'Kai', 'Florian', 'Leroy', 'Joshua', 'Thomas', 'Mats', 'Marco', 'Julian', 'Serge', 'Manuel'],
    cogn: ['Müller', 'Schmidt', 'Schneider', 'Fischer', 'Weber', 'Meyer', 'Wagner', 'Becker', 'Schulz', 'Hoffmann', 'Koch', 'Richter', 'Klein', 'Wolf', 'Neumann', 'Schwarz', 'Zimmermann', 'Braun', 'Krüger', 'Hartmann', 'Werner', 'Lange', 'Krause', 'Kimmich'] },
  { nat: 'FRA', paese: 'Francia', lingua: 'francese', ue: true, lg: [{ id: 'FRA1', name: 'Ligue 1', size: 18, base: 76, eq: 0, sal: 1.05 }, { id: 'FRA2', name: 'Ligue 2', size: 18, base: 65, eq: 1, sal: 0.55 }],
    city: ['Parigi', 'Marsiglia', 'Lione', 'Tolosa', 'Nizza', 'Nantes', 'Strasburgo', 'Montpellier', 'Bordeaux', 'Lilla', 'Rennes', 'Reims', 'Saint-Étienne', 'Le Havre', 'Grenoble', 'Digione', 'Angers', 'Nîmes', 'Brest', 'Lorient', 'Metz', 'Caen', 'Amiens', 'Guingamp', 'Troyes', 'Ajaccio', 'Bastia', 'Auxerre'],
    suf: ['Olympique', 'Stade', 'Racing', 'Football Club', 'AS', 'En Avant', 'Union Sportive', 'Girondins'],
    nomi: ['Lucas', 'Hugo', 'Théo', 'Antoine', 'Kylian', 'Raphaël', 'Ousmane', 'Adrien', 'Benjamin', 'Jules', 'Mathis', 'Nathan', 'Louis', 'Enzo', 'Clément', 'Moussa', 'Youssouf', 'Aurélien', 'Kingsley', 'Randal'],
    cogn: ['Martin', 'Bernard', 'Dubois', 'Thomas', 'Robert', 'Richard', 'Petit', 'Durand', 'Leroy', 'Moreau', 'Simon', 'Laurent', 'Lefebvre', 'Michel', 'Garcia', 'David', 'Bertrand', 'Roux', 'Vincent', 'Fournier', 'Diallo', 'Camara', 'Koné', 'Mendy'] },
  { nat: 'POR', paese: 'Portogallo', lingua: 'portoghese', ue: true, lg: [{ id: 'POR1', name: 'Liga Portugal', size: 18, base: 71, eq: 1, sal: 0.55 }],
    city: ['Lisbona', 'Porto', 'Braga', 'Guimarães', 'Coimbra', 'Funchal', 'Faro', 'Aveiro', 'Setúbal', 'Leiria', 'Viseu', 'Famalicão', 'Barcelos', 'Arouca', 'Estoril', 'Vizela', 'Chaves', 'Moreira'],
    suf: ['Sporting', 'Futebol Clube', 'Vitória', 'Desportivo', 'Académica', 'União', 'Clube'],
    nomi: ['João', 'Rúben', 'Bruno', 'Diogo', 'Rafael', 'Gonçalo', 'Bernardo', 'Pedro', 'Tiago', 'Nuno', 'André', 'Ricardo', 'Vitinha', 'Francisco', 'Miguel', 'Rui'],
    cogn: ['Silva', 'Santos', 'Ferreira', 'Pereira', 'Oliveira', 'Costa', 'Rodrigues', 'Martins', 'Sousa', 'Fernandes', 'Gonçalves', 'Gomes', 'Lopes', 'Marques', 'Alves', 'Ribeiro', 'Carvalho', 'Neves'] },
  { nat: 'NED', paese: 'Olanda', lingua: 'olandese', ue: true, lg: [{ id: 'NED1', name: 'Eredivisie', size: 18, base: 72, eq: 1, sal: 0.65 }],
    city: ['Amsterdam', 'Rotterdam', 'Eindhoven', 'L\'Aia', 'Utrecht', 'Groninga', 'Enschede', 'Alkmaar', 'Heerenveen', 'Nimega', 'Arnhem', 'Tilburg', 'Breda', 'Zwolle', 'Almelo', 'Sittard', 'Waalwijk', 'Deventer'],
    suf: ['FC', 'Vitesse', 'Sparta', 'Go Ahead', 'NAC', 'Willem', 'Fortuna', 'Excelsior'],
    nomi: ['Daan', 'Sem', 'Lucas', 'Milan', 'Levi', 'Luuk', 'Bram', 'Jesse', 'Thijs', 'Frenkie', 'Virgil', 'Matthijs', 'Denzel', 'Cody', 'Xavi', 'Ryan'],
    cogn: ['de Jong', 'Jansen', 'de Vries', 'van den Berg', 'van Dijk', 'Bakker', 'Visser', 'Smit', 'Meijer', 'de Boer', 'Mulder', 'de Groot', 'Bos', 'Vos', 'Peters', 'Hendriks', 'van Leeuwen', 'Dekker'] }];
/* V.0.24.0 — i campionati esteri dai dati veri (js/wdata.js): tutte le categorie raccolte, con i gironi.
   Ogni girone è un campionato a sé (id: paese + livello + lettera, es. ESP3A); lv = livello (0 = prima divisione). */
const FX_EQ = b => { let k = 0; TIERS.forEach((t, i) => { if (Math.abs(t.base - b) < Math.abs(TIERS[k].base - b)) k = i; }); return k; };
const FX_GRP = (g, t, L) => { const n = (g || '').trim(); if (!n || n === t) return 'Girone ' + L; if (n.startsWith(t + ' — ')) return n.slice(t.length + 3); return n.replace(/^Group\s*/i, 'Gruppo ').replace(/^Grupo\s*/i, 'Gruppo ').replace(/^Zone\s*/i, 'Zona '); };
const FX = (typeof WD !== 'undefined' ? WD : []).map(w => {
  const o = FX_OLD.find(n => n.nat === w.nat), nm = typeof WN !== 'undefined' ? WN[w.nat] : null, lg = [];
  w.t.forEach((t, ti) => t.g.forEach((g, gi) => { const many = t.g.length > 1, L = String.fromCharCode(65 + gi % 26) + (gi >= 26 ? Math.floor(gi / 26) : '');
    lg.push({ id: w.nat + (ti + 1) + (many ? L : ''), name: t.n + (many ? ' — ' + FX_GRP(g[0], t.n, L) : ''), lvName: t.n, size: g[1].length, base: t.b, eq: FX_EQ(t.b), sal: t.s, lv: ti, grp: gi, ng: t.g.length, rule: t.r, pro: t.pro, clubs: g[1], gen: g[2] ? 1 : 0, rv: t.rv ? 1 : 0, at: g[3] || null, z: g[4] ? g[4][0] : null, rel: g[4] ? g[4][1] : null, fam: g[4] ? g[4][2] : null, old: g[4] && g[4][3] ? 1 : 0 }); }));
  return { nat: w.nat, paese: w.paese, lingua: w.lingua, ue: w.ue, eu: w.eu, rv: w.rv || 0, nw: w.nw || 0, ren: w.ren || null, lg, city: o ? o.city : lg.flatMap(l => l.clubs.map(c => c[1])).filter(Boolean),
    suf: o ? o.suf : ['FC'], nomi: o ? o.nomi : nm ? nm[0] : ['Alex'], cogn: o ? o.cogn : nm ? nm[1] : ['Smith'] };
}).filter(n => n.lg.length);
// V.0.96.0: le categorie inferiori aggiunte (gen) vanno in fondo all'elenco, così l'indice dei gironi dei salvataggi di prima non cambia
const FXL = {}; [0, 1, 2].forEach(G => FX.forEach(n => n.lg.forEach(l => { if ((n.nw ? 2 : l.gen || 0) === G) FXL[l.id] = Object.assign({ nat: n.nat, paese: n.paese }, l); })));
const fxLevels = n => { const L = []; n.lg.forEach(l => (L[l.lv] = L[l.lv] || []).push(l)); return L; };
const FXN = {}; FX.forEach(n => FXN[n.nat] = n);
function fxBase(c) { return c.nat && FXL[c.lg] ? FXL[c.lg].base : TIERS[c.tier].base; }
function fxSal(c) { return c && c.nat && FXL[c.lg] ? FXL[c.lg].sal : 1; }
function natOf(c) { return c && c.nat ? FXN[c.nat] : null; }

/* ---------- i club esteri: creati una volta, poi vivono come gli altri ---------- */
function fxEnsure() {
  if (S.clubs.some(c => c.nat)) return false;
  const names = new Set(S.clubs.map(c => c.name)); S.fxRv = S.fxRv || {};
  FX.forEach(n => {
    if (n.rv) S.fxRv[n.nat] = n.rv;
    if (S.lg && S.lg[n.nat] === 'off') return;   // campionato ignorato
    n.lg.forEach(l => fxMakeClubs(n, l, names));
  });
  return true;
}
function fxMakeClubs(n, l, names) {
  l.clubs.forEach(([nm, city, dz, col]) => {
    let name = nm; if (names.has(name)) name += ' (' + n.paese + ')'; names.add(name);
    const str = l.base + (dz || 0) * 0.85 + gauss() * 1.2;
    const c = { id: S.clubs.length, name, city: city || name.split(' ')[0], tier: l.eq, girone: 100 + Object.keys(FXL).indexOf(l.id), nat: n.nat, lg: l.id,
      str: Math.round(str * 10) / 10, youth: Math.round((str + 1 + gauss() * 3) * 10) / 10, col: col || pick(COLORI), founded: rint(l.gen ? 1900 : 1870, l.gen ? 1990 : 1960), trophies: [], fx: 1 };
    S.clubs.push(c);
    if (typeof DB !== 'undefined' && DB && typeof dbGenRoster === 'function') fxRoster(c);
  });
}
// V.0.96.0 — nei salvataggi di prima nascono i club delle categorie inferiori nuove; giocano dalla stagione dopo
function fxAddLower() {
  if (!S || !S.clubs || !S.clubs.some(c => c.nat)) return 0;
  const has = new Set(S.clubs.filter(c => c.nat).map(c => c.lg)), names = new Set(S.clubs.map(c => c.name)), n0 = S.clubs.length;
  FX.forEach(n => {
    if (S.lg && S.lg[n.nat] === 'off') return;
    if (!S.clubs.some(c => c.nat === n.nat)) return;
    n.lg.forEach(l => { if (l.gen && !has.has(l.id)) fxMakeClubs(n, l, names); });
  });
  return S.clubs.length - n0;
}
/* V.0.125.0 — un paese passa dai club inventati a quelli veri (livelli con rv in js/wdata.js): nelle partite già iniziate i club
   inventati di quei livelli prendono l'identità di quelli veri (restano rosa, punti e storia), i gironi che mancano nascono adesso e
   giocano dalla stagione dopo. La squadra in cui sei non cambia nome. Si ripete solo quando cresce il numero rv del paese. */
function fxRealize() {
  if (!S || !S.clubs || !S.clubs.some(c => c.nat)) return 0;
  S.fxRv = S.fxRv || {}; let n = 0; const mine = typeof vitaClubNow === 'function' ? vitaClubNow() : null;
  FX.forEach(w => {
    if (!w.rv || S.fxRv[w.nat] === w.rv) return; const was = S.fxRv[w.nat]; S.fxRv[w.nat] = w.rv;
    if (!S.clubs.some(c => c.nat === w.nat)) return;
    if (w.ren) S.clubs.forEach(c => { if (c.nat === w.nat && c.id !== mine && w.ren[c.name]) c.name = w.ren[c.name]; });   // V.0.128.0: seconde squadre che portavano il nome del club sbagliato
    // V.0.175.0: il girone in cui sei diventa quello della tua regione (se eri a Salvador, la Bahia), non quello che capita allo stesso posto nell'elenco
    { const m = mine != null && !was ? S.clubs[mine] : null, a = m && m.nat === w.nat && FXL[m.lg], r = a && a.rv && a.z ? fxZona(m, w) : null;
      const b = r && r.z !== a.z ? w.lg.filter(l => l.rv && l.z === r.z).sort((x, y) => Math.abs(x.lv - a.lv) - Math.abs(y.lv - a.lv) || fxKm(x.at, r.at) - fxKm(y.at, r.at))[0] : a && a.rv && !a.z && a.at && fxPosto(m, w) ? (P => w.lg.filter(l => l.lv === a.lv && l.rv && l.at).sort((x, y) => fxKm(x.at, P) - fxKm(y.at, P))[0])(fxPosto(m, w)) : null;   // V.0.181.0: anche nei gironi nazionali, quello più vicino
      if (b && b !== a) { const sw = k => k === a.id ? b.id : k === b.id ? a.id : k; S.clubs.forEach(c => { const k = sw(c.lg); if (k !== c.lg) { c.lg = k; c.tier = FXL[k].eq; } }); [S.comps, S.nextComps].forEach(L => (L || []).forEach(x => { if (x && x.lg && sw(x.lg) !== x.lg) { x.lg = sw(x.lg); if (x.kind === 'senior') x.tier = FXL[x.lg].eq; } })); } }
    // le squadre vere dei campionati nazionali già retrocesse in questa partita tornano nella loro regione, al posto di una inventata
    { const reg = was ? null : fxLevels(w).find(ls => ls.every(l => l.rv && l.z)), H = new Map(); if (reg) { w.lg.forEach(l => { if (!l.rv) l.clubs.forEach(x => { if (x[5] != null && reg[x[5]]) H.set(x[0], [reg[x[5]].z, x[1]]); }); });
      S.clubs.forEach(c => { const h = c.nat === w.nat && H.get(c.name), l = h && FXL[c.lg]; if (!h) return; c.city = h[1] || c.city; if (c.id === mine || !l || !l.rv || !l.z || l.z === h[0]) return;
        const q = w.lg.filter(k => k.rv && k.z === h[0]).sort((x, y) => Math.abs(x.lv - l.lv) - Math.abs(y.lv - l.lv))[0], o = q && S.clubs.find(z => z.lg === q.id && z.id !== mine && !H.has(z.name)); if (!q) return;
        if (o) { o.lg = l.id; o.tier = l.eq; } c.lg = q.id; c.tier = q.eq; }); } }
    // alla prima raccolta sono veri solo i club dei livelli già raccolti (un nome inventato può coincidere con uno vero di un'altra categoria)
    // omonimi di club di altri paesi: portano il paese accanto, come in fxMakeClubs
    const abroad = new Set(S.clubs.filter(c => c.nat !== w.nat).map(c => c.name)), X = x => abroad.has(x[0]) ? [x[0] + ' (' + w.paese + ')', ...x.slice(1)] : x;
    /* old: girone già vero prima della raccolta */ const known = new Set(w.lg.flatMap(l => was || !l.rv || l.old ? l.clubs.map(x => X(x)[0]) : [])), names = new Set(S.clubs.map(c => c.name)), old = c => c.nat === w.nat && c.id !== mine && !known.has(c.name) && (FXL[c.lg] ? FXL[c.lg].rv : 1);
    const todo = new Set(S.clubs.filter(old).map(c => { names.delete(c.name); return c.id; }));
    const be = (c, x) => { todo.delete(c.id); names.add(x[0]); c.name = x[0]; c.city = x[1] || c.city; if (x[3]) c.col = x[3]; n++; }, open = [];
    w.lg.forEach(l => { if (!l.rv) return;
      const now = S.clubs.filter(c => c.nat === w.nat && c.lg === l.id), free = l.clubs.map(X).filter(x => !names.has(x[0]));
      now.forEach(c => { if (todo.has(c.id) && free.length) be(c, free.shift()); });
      const left = free.slice(0, Math.max(0, l.size - now.filter(c => !todo.has(c.id)).length)); if (left.length) open.push([l, left]);
    });
    // i club inventati che avanzano (gironi di prima più grandi o che non ci sono più) riempiono i gironi nuovi; se non bastano, nascono club
    const pool = [...todo].map(id => S.clubs[id]).sort((a, b) => (FXL[a.lg] ? a.str : 999) < (FXL[b.lg] ? b.str : 999) ? 1 : -1);
    open.forEach(([l, left]) => { while (left.length && pool.length) { const c = pool.shift(); c.lg = l.id; c.tier = l.eq; be(c, left.shift()); } if (left.length) { fxMakeClubs(w, Object.assign({}, l, { clubs: left }), names); n += left.length; } });
    todo.forEach(id => { const c = S.clubs[id]; if (names.has(c.name)) c.name += ' (' + c.city + ')'; names.add(c.name); });   // avanzati (gironi veri più piccoli): restano, senza omonimi
    const lv = fxLevels(w);   // un girone che non c'è più: i suoi club passano a quello meno pieno dello stesso livello
    S.clubs.forEach(c => { if (c.nat !== w.nat || FXL[c.lg]) return; const L = lv[Math.min(lv.length, parseInt(String(c.lg).slice(3), 10) || 1) - 1]; const q = L.map(l => [S.clubs.filter(z => z.lg === l.id).length, l]).sort((a, b) => a[0] - b[0])[0][1]; c.lg = q.id; c.tier = q.eq; });
  });
  // l'elenco dei campionati è cambiato: gli indici dei gironi si rifanno per tutti
  const ix = {}; Object.keys(FXL).forEach((k, i) => ix[k] = 100 + i);
  S.clubs.forEach(c => { if (c.nat && ix[c.lg]) c.girone = ix[c.lg]; });
  [S.comps, S.nextComps].forEach(L => (L || []).forEach(x => { if (x && x.lg && ix[x.lg] && x.kind === 'senior') { x.girone = ix[x.lg]; x.name = FXL[x.lg].name; } else if (x && x.lg && !FXL[x.lg]) x.girone = -1; }));
  return n;
}
/* V.0.145.0 — i paesi aggiunti dopo (nw): nelle partite già iniziate nascono adesso, «solo risultati», e giocano dalla stagione dopo.
   Si ripete da sola quando arriva un paese nuovo. Prima si sistemano i nomi con dentro una nota della raccolta («Pitești (plays in Mioveni)»). */
function fxNew() {
  if (!S || !S.clubs || !S.clubs.some(c => c.nat)) return 0; const n0 = S.clubs.length, has = new Set(S.clubs.map(c => c.nat));
  if (!S.mig1450) { S.mig1450 = 1; const names = new Set(S.clubs.map(c => c.name)), ok = s => String(s).replace(/ community \(displaced\)| \((plays|displaced) [^)]*\)/, '').replace(/^Brussels( \([^)]*\)|$)/, 'Bruxelles').replace(/^Kyiv\b/, 'Kiev');
    S.clubs.forEach(c => { if (!c.nat || !/\((plays|displaced)|^Brussels \(|\|Brussels/.test(c.name + '|' + c.city)) return; c.city = ok(c.city); const n = ok(c.name); if (n !== c.name && !names.has(n)) { names.delete(c.name); names.add(n); c.name = n; } }); }
  const todo = FX.filter(w => w.nw && !has.has(w.nat) && !(S.lg && S.lg[w.nat] === 'off')), names = new Set(S.clubs.map(c => c.name)), lgs = new Set(S.clubs.map(c => c.lg));
  // V.0.147.0: un paese piccolo che c'è già riceve i livelli raccolti dopo; chi in questa partita gioca già in un altro livello non raddoppia
  let add = 0; FX.forEach(w => { if (!w.nw || !has.has(w.nat)) return; const mine = new Set(S.clubs.filter(c => c.nat === w.nat).map(c => c.name)); w.lg.forEach(l => { if (lgs.has(l.id)) return; const cl = l.clubs.filter(x => !mine.has(x[0]) && !mine.has(x[0] + ' (' + w.paese + ')')); if (cl.length >= 4) { fxMakeClubs(w, Object.assign({}, l, { clubs: cl }), names); add++; } }); });
  if (add) { const ix = {}; Object.keys(FXL).forEach((k, i) => ix[k] = 100 + i); S.clubs.forEach(c => { if (c.nat && ix[c.lg]) c.girone = ix[c.lg]; }); [S.comps, S.nextComps].forEach(L => (L || []).forEach(x => { if (x && x.lg && ix[x.lg] && x.kind === 'senior') x.girone = ix[x.lg]; })); }
  if (!todo.length) return S.clubs.length - n0; todo.forEach(w => { if (S.lg && !S.lg[w.nat]) S.lg[w.nat] = 'view'; w.lg.forEach(l => fxMakeClubs(w, l, names)); });
  return S.clubs.length - n0;
}
// le coppe europee dei paesi piccoli: i campioni più forti prendono i posti liberi (come se passassero i preliminari), poi le seconde
function fxEuroSmall() {
  const A = [], B = []; FX.forEach(n => { if (!n.nw) return; const l = n.lg[0], cl = S.clubs.filter(c => c.lg === l.id); if (cl.length < 4) return;
    const rk = c => { const h = (c.hist || []).find(x => x.s === S.season - 1 && x.lg === l.id); return h ? h.p : 50 - c.str / 10; }, o = cl.sort((a, b) => rk(a) - rk(b)); A.push(o[0]); B.push(o[1]); });
  const by = l => l.map(c => [c.id, c.str + gauss() * 2.5]).sort((a, b) => b[1] - a[1]).map(x => x[0]); return by(A).concat(by(B));
}
function fxRoster(c) {
  const n = FXN[c.nat]; if (typeof DB === 'undefined' || !DB || (typeof lgLive === 'function' && !lgLive(c))) return;
  dbGenRoster(c);
  rosterOf(c.id).forEach(x => fxName(x, n));
  DB._idx = null;
}
function fxNameAll() { S.clubs.forEach(c => { if (c.nat) rosterOf(c.id).forEach(x => fxName(x, FXN[c.nat])); }); }
function fxName(x, n) { if (x.naz) return; x.nome = pick(n.nomi); x.cognome = pick(n.cogn); x.naz = n.nat; }
// i giocatori nuovi dei club esteri (vivaio, svincolati) prendono un nome del paese
function fxFixNames() {
  if (typeof DB === 'undefined' || !DB) return;
  S.clubs.forEach(c => { if (!c.nat) return; const n = FXN[c.nat]; rosterOf(c.id).forEach(x => { if (x.js === S.season && !x.naz && !x.h.length) fxName(x, n); }); });
}
function fxComps() {
  const by = {}, ix = {}; S.clubs.forEach(c => { if (c.lg) (by[c.lg] = by[c.lg] || []).push(c.id); }); Object.keys(FXL).forEach((k, i) => ix[k] = 100 + i);   // V.0.139.2: un giro solo su tutti i club
  FX.forEach(n => n.lg.forEach(l => {
    const teams = by[l.id] || []; if (teams.length < 4) return;
    const gi = ix[l.id]; teams.forEach(id => S.clubs[id].girone = gi);
    S.comps.push(makeComp(l.id, l.name, teams, 2, teams.length >= 20 ? 40 : 38, 'senior', { tier: l.eq, girone: gi, nat: n.nat, lg: l.id, legs: teams.length <= 10 ? 4 : 2,
      skip: n.nat === 'GER' && l.lv === 0 ? FIFA_W.concat(XMAS_W) : n.nat === 'ENG' && l.lv > 0 ? [] : l.lv >= 2 ? [] : FIFA_W }));
  }));
}
/* V.0.167.0 — gironi vicini: ogni club ha una posizione (la sua città; se la città è un'omonima lontana, il girone vero da cui è partito).
   A fine stagione chi è finito in un girone lontano, o di un'altra regione, passa in quello giusto: il girone può avere due squadre in più
   o in meno (quattro per tornare nella propria regione), altrimenti due club si scambiano il posto. */
const FX_POSTI = {}, fxKm = (a, b) => Math.hypot((a[0] - b[0]) * 111, (a[1] - b[1]) * 70);
function fxPosti(n) {   // nome del club → [lat, lon], dai dati veri
  if (FX_POSTI[n.nat]) return FX_POSTI[n.nat]; const m = FX_POSTI[n.nat] = new Map(), lv = fxLevels(n), cit = typeof orTab === 'function' ? orTab(n.nat) : null;
  n.lg.forEach(l => { const ls = lv[l.lv].filter(q => q.at); l.clubs.forEach(x => { const q = cit && cit.get(x[1]); let p = q ? [45.46 - (q.geo - 12) / 10.76, q.lon] : null; if (p && l.at && fxKm(p, l.at) - Math.min(...ls.map(z => fxKm(p, z.at))) > 100) p = null; p = p || l.at; if (p) { m.set(x[0], p); m.set(x[0] + ' (' + n.paese + ')', p); } }); });
  return m;
}
function fxPosto(c, n) { const p = fxPosti(n).get(c.name); if (p) return p; const q = typeof orTab === 'function' && orTab(n.nat).get(c.city); return q ? [45.46 - (q.geo - 12) / 10.76, q.lon] : null; }
// V.0.175.0: la zona di casa di un club che non è nei dati veri (Brasile: lo Stato): quella del club vero più vicino alla sua città
const FX_ZONE = {};
function fxZona(c, n) {
  const reg = fxLevels(n).find(ls => ls.every(l => l.rv && l.z)), p = reg && fxPosto(c, n); if (!p) return null;
  const t = FX_ZONE[n.nat] = FX_ZONE[n.nat] || {}, k = c.city || c.name; if (t[k] !== undefined) return t[k];
  let b = null, g = 150; const P = fxPosti(n); n.lg.forEach(l => l.clubs.forEach(x => { const r = x[5] != null ? reg[x[5]] : l.rv && l.z ? l : null, q = r && P.get(x[0]), d = q ? fxKm(p, q) - (x[1] === c.city ? 9 : 0) : 1e9; if (d < g) { g = d; b = r.z; } }));
  return t[k] = b && reg.filter(l => l.z === b).sort((x, y) => fxKm(p, x.at) - fxKm(p, y.at))[0];
}
function fxRiordina(n, lv, from, split, ix) {
  let mossi = 0; lv.forEach((ls, L) => {
    const G = ls.filter(l => l.at); if (!L || G.length < 2 || G.length < ls.length) return; const In = {}; G.forEach(l => In[l.id] = []);
    const D = new Map(); S.clubs.forEach(c => { if (c.nat !== n.nat || !In[c.lg]) return; const p = fxPosto(c, n); In[c.lg].push(c); if (p) D.set(c.id, [p, from(c.id)]); });
    const no = (c, l) => { const o = D.get(c.id)[1]; return (o.z && l.z && o.z !== l.z) || split(o, l); }, cost = (c, l) => { const d = D.get(c.id); return fxKm(d[0], l.at) + (no(c, l) ? 3000 : d[1].fam && l.fam && d[1].fam !== l.fam ? 150 : 0); };
    const go = (c, a, b) => { In[a.id].splice(In[a.id].indexOf(c), 1); In[b.id].push(c); c.lg = b.id; c.tier = b.eq; c.girone = ix[b.id]; mossi++; };
    const bad = []; G.forEach(l => In[l.id].forEach(c => { if (!D.has(c.id)) return; const now = cost(c, l); if (now < 60) return; let m = now; G.forEach(q => { const k = cost(c, q); if (k < m) m = k; }); if (now - m > 60) bad.push([now - m, c]); }));
    bad.sort((a, b) => b[0] - a[0]).slice(0, 400).forEach(([, c]) => {
      const a = FXL[c.lg], now = cost(c, a), far = no(c, a), sl = far ? 4 : 2, opt = G.map(l => [cost(c, l), l]).filter(x => now - x[0] > 60 && !no(c, x[1])).sort((x, y) => x[0] - y[0]).slice(0, 4);
      for (const [k, b] of opt) {
        if (In[b.id].length < b.size + sl && In[a.id].length > Math.max(6, a.size - sl)) { go(c, a, b); return; }
        let best = null, g = now - k - 40; In[b.id].forEach(q => { if (!D.has(q.id) || (no(q, a) && !no(q, b))) return; const e = cost(q, a) - cost(q, b); if (e < g) { g = e; best = q; } }); if (best) { go(c, a, b); go(best, b, a); return; }
      }
    });
  });
  return mossi;
}
// fine stagione all'estero: promozioni e retrocessioni con le regole del paese
function fxPromote(tabs, notes) {
  const tie = (a, b, legs, nm) => koTie(a, b, { comp: nm, round: 'finale', legs, tie: 'pens', post: 1 });
  FX.forEach(n => {
    const lv = fxLevels(n), moves = [];
    // V.0.126.0: piramidi separate per zona (Scozia: Nord, Est, Ovest): ognuna promuove e retrocede per conto suo; rel = retrocesse di quel girone
    // V.0.132.0: ali separate anche nei livelli nazionali (Belgio: fiamminga e vallona): le province sotto stanno ognuna in un'ala
    const wing = lv.some(ls => ls.every(l => !l.z && l.fam));
    const steps = []; for (let L = 0; L < lv.length - 1; L++) { const u = lv[L], d = lv[L + 1]; if (u.every(l => l.z) && d.every(l => l.z)) [...new Set(u.map(l => l.z))].forEach(z => steps.push([L, u.filter(l => l.z === z), d.filter(l => l.z === z)]));
      else if (wing && u.every(l => l.fam) && d.every(l => l.fam)) [...new Set(u.map(l => l.fam))].forEach(f => steps.push([L, u.filter(l => l.fam === f), d.filter(l => l.fam === f)])); else steps.push([L, u, d]); }
    // le squadre riserve non salgono nella categoria della prima squadra (o sopra)
    const fall = new Map(), byName = new Map(), stuck = (id, L) => { const c = S.clubs[id], m = /^(.*) (Reserves|TDP|Development|Colts|U2\d|II|III|1[b-e]|[A-F2-6])$/.exec(c.name); if (!m) return false; if (!byName.size) S.clubs.forEach(z => { if (z.nat === n.nat) byName.set(z.name, z); }); const p = byName.get(m[1]); return !!p && (fall.has(p.id) ? fall.get(p.id) : (FXL[p.lg] || {}).lv) >= L; };
    // V.0.129.0: conta anche la prima squadra appena retrocessa (fall): se scende nella categoria della seconda, è la seconda a retrocedere
    const last = (t, k, L) => { const f = t.filter(x => stuck(x.id, L)).slice(-k).map(x => x.id); for (let i = t.length - 1; i >= 0 && f.length < k; i--) if (!f.includes(t[i].id)) f.push(t[i].id); return f; };
    // V.0.127.0: nei paesi divisi per zone ogni club ha un girone «di casa» (il suo Land): quando cambia categoria torna lì, non dove l'ha portato l'ultimo posto libero
    const home = new Map(), reg = lv.find(ls => ls.every(l => l.rv && l.z)) || [];
    n.lg.forEach(l => l.clubs.forEach(x => { const h = x[5] != null ? reg[x[5]] : l.rv && l.z ? l : null; if (h && h.at) { home.set(x[0], h); home.set(x[0] + ' (' + n.paese + ')', h); } }));   /* con il paese: omonimi di club di altri paesi */
    const near = lv.some(ls => ls.length > 1);   // V.0.148.0: paesi piccoli, livelli a gironi: conta dov'è la città del club
    const flex = lv.some((ls, i) => i && ls.every(l => l.z) && lv[i - 1].every(l => !l.z && l.rel != null));
    const from = id => { const c = S.clubs[id], o = home.get(c.name) || (flex && fxZona(c, n)) || FXL[c.lg] || {}; if (!near || n.nw && o.at && o.z) return o; const p = fxPosto(c, n); return p ? Object.assign({}, o, { at: p }) : o; };
    // V.0.128.0: comunità chiuse sotto un livello nazionale (Spagna): se a una comunità ne arrivano più di quante ne salgono, ne retrocedono altrettante in più (e viceversa)
    const bal = {};
    const quota = (b, i, n) => Math.trunc(b / n) + (i < Math.abs(b % n) ? Math.sign(b) : 0);   // V.0.129.0: una regione con più gironi (Francia) divide tra loro le retrocesse in più o in meno
    const side = (id, ls) => { const h = from(id); if (h.z && ls.every(l => l.z)) return h.z; return ls.some(l => l.fam === h.fam) ? h.fam : ls[0].fam; };
    for (const [L, up, dn] of steps) {
      const key = flex && (up.every(l => l.z === up[0].z) && up[0].z || (wing && up[0].fam)) || null;   // V.0.139.0: sotto le zone un livello comune (Cechia): lì niente conti di zona
      if (key) {   // la zona (o l'ala) torna alla misura giusta: quante squadre ha in più o in meno, contati i passaggi già decisi con la categoria sopra e i gironi rimasti storti
        const now = id => FXL[S.clubs[id].lg] || {}, mine = new Set(up.map(l => l.id));
        bal[key] = S.clubs.filter(c => mine.has(c.lg)).length - up.reduce((s, l) => s + l.size, 0)
          + moves.filter(m => m[1] === L && now(m[0]).lv < L && side(m[0], lv[L]) === key).length - moves.filter(m => m[1] === L - 1 && mine.has(S.clubs[m[0]].lg)).length;
      }
      const rule = up[0].rule; if (!rule || !rule[0] || !dn.length) continue;
      const own = l => tabs[l.id] && tabs[l.id].filter(r => (S.clubs[r.id] || {}).lg === l.id);   // nell'anno di una raccolta nuova un club può essere già passato altrove
      const T = up.map(own), B = dn.map(own).filter(t => t && t.length);
      if (T.some(t => !t || !t.length) || !B.length) continue;           // salvataggi di prima: la categoria sotto non c'è
      const per = B.length < dn.length ? Math.min(rule[0], Math.max(1, Math.floor(3 * B.length / T.length))) : rule[0], kind = rule[1], Ln = up[0].lvName || up[0].name, Dn = dn[0].lvName || dn[0].name;
      const agg = key || !up.every(l => l.at) ? null : T.map((t, i) => clamp(t.length - up[i].size, -2, 2)), resto = agg ? agg.reduce((a, b) => a + b, 0) : 0;   // V.0.167.0: un girone allargato ne fa scendere di più, uno ridotto di meno
      const down = T.flatMap((t, i) => { const k0 = up[i].rel == null ? per : key ? Math.max(0, up[i].rel + quota(bal[key] || 0, i, up.length)) : Math.min(per, up[i].rel), kk = agg ? Math.max(0, k0 + agg[i] - quota(resto, i, up.length)) : k0, k = Math.min(kk, t.length - 2); return k > 0 ? last(t, k, L) : []; }), need = key ? Math.max(0, down.length - (bal[key] || 0)) : down.length;
      const rank = []; B.forEach(t => t.forEach((r, i) => rank.push({ id: r.id, pos: i, ppg: r.pt / Math.max(1, r.g), dr: r.gf - r.gs })));
      // V.0.138.0: da un livello tutto a zone chiuse a uno nazionale (Grecia: 53 federazioni, 30 promosse) salgono prima le zone con squadre in più e per ultime quelle che si stanno svuotando
      const zg = {}; if (flex && !key && dn.every(l => l.z)) { lv.forEach(ls => ls.forEach(l => { if (l.z) zg[l.z] = (zg[l.z] || 0) - l.size; })); S.clubs.forEach(c => { const l = FXL[c.lg]; if (c.nat === n.nat && l && l.z) zg[l.z]++; }); down.forEach(id => { const z = from(id).z; if (z in zg) zg[z]++; }); }
      // V.0.167.0: a parità di piazzamento sale prima chi viene da una regione (o da un girone) con squadre in più, contando chi sta per arrivarci dall'alto
      let pieno = null; if (!flex && dn.length > 1 && dn.every(l => l.at)) { const kz = l => l.z || l.id, q = {}; dn.forEach((l, i) => q[kz(l)] = (q[kz(l)] || 0) - l.size + (B[i] && dn.length === B.length ? B[i].length : l.size)); down.forEach(id => { const o = from(id), p = o.at; if (!p) return; const l = dn.filter(d => !o.z || !d.z || d.z === o.z).sort((a, b) => fxKm(p, a.at) - fxKm(p, b.at))[0]; if (l) q[kz(l)]++; }); const u = need / Object.keys(q).length; pieno = id => { const g = q[kz(FXL[S.clubs[id].lg] || {})] - u; return g > 1 ? 1 : g < -1 ? -1 : 0; }; }
      rank.forEach(x => { const g = zg[(FXL[S.clubs[x.id].lg] || {}).z] || 0; x.zg = g > 0 ? 1 : g < 0 ? -1 : 0; if (pieno) x.zg = pieno(x.id); });
      rank.sort((a, b) => a.pos - b.pos || b.zg - a.zg || b.ppg - a.ppg || b.dr - a.dr);
      for (let i = rank.length - 1; i >= 0; i--) if (stuck(rank[i].id, L)) rank.splice(i, 1);
      let ups = rank.slice(0, need).map(x => x.id);
      if (kind === 'ko4' && B.length === 1 && B[0].length >= need + 3 && need >= 2) {
        // playoff: le quattro dopo le promosse dirette, semifinali andata e ritorno e finale secca
        const t = B[0].filter(r => !stuck(r.id, L)), c = t.slice(need - 1, need + 3).map(r => r.id); ups = t.slice(0, need - 1).map(r => r.id);
        const s1 = tie(c[0], c[3], 2, 'Playoff ' + Dn), s2 = tie(c[1], c[2], 2, 'Playoff ' + Dn);
        const f = koTie(s1.w, s2.w, { comp: 'Playoff ' + Dn, round: 'finale', legs: 1, neutral: n.nat === 'ENG', tie: n.nat === 'ESP' ? 'better' : 'pens', post: 1 });
        ups.push(f.w); notes[f.w] = 'Promossa in ' + Ln + ' vincendo i playoff';
      }
      if (kind === 'bar' && B.length === 1 && T.length === 1 && T[0].length > per + 1 && B[0].length > per) {
        // spareggio andata e ritorno tra la prima delle salve e la prima delle non promosse
        const a = T[0].filter(r => !down.includes(r.id)).pop().id, b = (rank[need] || B[0][need]).id, s = tie(a, b, 2, 'Spareggio ' + Ln + '/' + Dn);
        if (s.w === b) { down.push(a); ups.push(b); notes[b] = 'Promossa in ' + Ln + ' vincendo lo spareggio'; notes[a] = 'Retrocessa in ' + Dn + ' dopo lo spareggio'; }
        else notes[a] = 'Salva allo spareggio';
      }
      down.forEach(id => { fall.set(id, L + 1); moves.push([id, L + 1]); notes[id] = notes[id] || 'Retrocessa in ' + Dn; });
      ups.forEach(id => { moves.push([id, L]); notes[id] = notes[id] || 'Promossa in ' + Ln; });
    }
    // i club che cambiano categoria vanno nei gironi rimasti scoperti (le dimensioni dei gironi restano quelle)
    // V.0.125.0: dove si conosce la zona del girone (at) si va nel più vicino con un posto libero, partendo dagli abbinamenti più corti
    const moving = new Set(moves.map(m => m[0])), cnt = {}, ix = {}; Object.keys(FXL).forEach((k, i) => ix[k] = 100 + i);
    S.clubs.forEach(z => { if (z.nat === n.nat && !moving.has(z.id)) cnt[z.lg] = (cnt[z.lg] || 0) + 1; });
    const put = (id, L, l) => { const c = S.clubs[id], wasUp = (FXL[c.lg] || {}).lv > L; c.lg = l.id; c.tier = l.eq; c.girone = ix[l.id];
      const h = c.hist && c.hist[c.hist.length - 1]; if (h) h.e = wasUp ? 'P' : 'R'; };
    const split = (a, b) => wing && a.fam && b.fam && a.fam !== b.fam;
    const far = (a, b) => (a.fam && a.fam === b.fam ? 0.01 : 1) * (((a.at[0] - b.at[0]) * 111) ** 2 + ((a.at[1] - b.at[1]) * 70) ** 2) + ((a.z && b.z && a.z !== b.z) || split(a, b) ? 1e7 : 0), late = [];
    lv.forEach((ls, L) => {
      const mv = moves.filter(m => m[1] === L); if (!mv.length) return;
      const pr = []; if (ls.length > 1) mv.forEach(([id]) => { const o = from(id); if (o.at) ls.forEach(l => { if (l.at && !(flex && o.z && l.z && o.z !== l.z) && !split(o, l)) pr.push([far(o, l), id, l]); }); });
      const done = new Set(); pr.sort((a, b) => a[0] - b[0]).forEach(([, id, l]) => { if (done.has(id) || (cnt[l.id] || 0) >= l.size) return; done.add(id); late.push([id, L, l]); cnt[l.id] = (cnt[l.id] || 0) + 1; });
      mv.forEach(([id]) => { if (done.has(id)) return; const z = flex && from(id).z, own = z ? ls.filter(l => l.z === z) : [], in_ = own.length || !wing ? own : ls.filter(l => !split(from(id), l)), l = (in_.length ? in_ : ls).slice().sort((a, b) => ((cnt[a.id] || 0) - a.size) - ((cnt[b.id] || 0) - b.size))[0]; late.push([id, L, l]); cnt[l.id] = (cnt[l.id] || 0) + 1; });
    });
    // scambi a due finché i viaggi si accorciano (niente club dello Yorkshire in Cornovaglia)
    const pos = late.map(([id]) => from(id)), km = (i, l) => pos[i].at && l.at ? far(pos[i], l) : 0;
    for (let turn = 0, ch = 1; ch && turn < 12; turn++) { ch = 0; for (let i = 0; i < late.length; i++) for (let j = i + 1; j < late.length; j++) { const a = late[i], b = late[j]; if (a[1] !== b[1] || a[2] === b[2]) continue;
      if (km(i, b[2]) + km(j, a[2]) < km(i, a[2]) + km(j, b[2]) - 1) { const l = a[2]; a[2] = b[2]; b[2] = l; ch = 1; } } }
    late.forEach(([id, L, l]) => put(id, L, l));
    // V.0.133.0: nelle zone chiuse i gironi dell'ultimo livello restano pari tra loro (Turchia: una provincia con due gironi non ne ha uno mezzo vuoto)
    // V.0.136.0: ogni zona ha il suo ultimo livello (Austria: Vienna si ferma al settimo, il Vorarlberg arriva all'undicesimo)
    if (flex) { const lz = {}, me = typeof vitaClubNow === 'function' ? vitaClubNow() : null, gap = l => (cnt[l.id] || 0) - l.size;
      lv.forEach(ls => ls.forEach(l => { if (l.z) lz[l.z] = l.lv; }));
      Object.keys(lz).forEach(z => { const g = lv[lz[z]].filter(l => l.z === z); for (let k = 0; z && g.length > 1 && k < 9; k++) { g.sort((x, y) => gap(x) - gap(y)); const lo = g[0], hi = g[g.length - 1]; if (gap(hi) - gap(lo) < 2) break;
        const c = S.clubs.filter(q => q.lg === hi.id && q.id !== me).pop(); if (!c) break; c.lg = lo.id; c.tier = lo.eq; c.girone = ix[lo.id]; cnt[lo.id] = (cnt[lo.id] || 0) + 1; cnt[hi.id]--; } }); }
    fxRiordina(n, lv, from, split, ix);
  });
  FX.forEach(n => { const t = tabs[n.lg[0].id]; if (t && t.length && n.lg[0].ng === 1) notes[t[0].id] = 'Campione di ' + n.paese; });
  // forza dei club esteri senza rosa: tornano piano verso il livello del loro campionato
  S.clubs.forEach(c => { if (!c.nat || (typeof dbOn === 'function' && dbOn() && (typeof lgLive !== 'function' || lgLive(c)))) return; c.str = Math.round((c.str + (fxBase(c) - c.str) * 0.25 + gauss() * 1.4) * 10) / 10; });
}
// quanti posti nelle coppe europee per paese (Champions, Europa League, Conference)
function fxEuroTeams() {
  const out = { UCL: [], UEL: [], UECL: [] };
  FX.forEach(n => {
    const l = n.lg[0], cl = S.clubs.filter(c => c.lg === l.id);
    if (!cl.length) return;
    const rk = c => { const h = (c.hist || []).find(x => x.s === S.season - 1 && x.lg === l.id); return h ? h.p : 50 - c.str / 10; };
    const q = n.eu; if (!q) return;
    const ord = cl.slice().sort((a, b) => rk(a) - rk(b)).map(c => c.id);
    out.UCL.push(...ord.slice(0, q[0])); out.UEL.push(...ord.slice(q[0], q[0] + q[1])); out.UECL.push(...ord.slice(q[0] + q[1], q[0] + q[1] + q[2]));
  });
  return out;
}

/* ---------- il calciatore all'estero ---------- */
function abroad() { const c = myClub(); return c && c.nat ? natOf(c) : null; }
// categorie giovanili all'estero (dai 16 anni si può andare solo nell'Unione Europea)
const FX_YCAT = {
  ESP: [[16, 'cad', 'Cadete', 'U16'], [19, 'juv', 'Juvenil', 'U19']], GER: [[16, 'bj', 'B-Jugend', 'U17'], [19, 'aj', 'A-Jugend', 'U19']],
  FRA: [[16, 'u17', 'U17 Nationaux', 'U17'], [19, 'u19', 'U19 Nationaux', 'U19']], POR: [[16, 'juve', 'Juvenis', 'U17'], [19, 'jun', 'Juniores', 'U19']],
  NED: [[16, 'jo17', 'Onder 17', 'JO17'], [19, 'jo19', 'Onder 19', 'JO19']], ENG: [[16, 'u16', 'Under 16', 'U16'], [19, 'u18', 'Under 18 Premier League', 'U18']] };
function fxYouthCat(c, d) {
  const l = FX_YCAT[c.nat]; if (!l) return null;
  for (const [mx, key, name, u] of l) if (d <= mx) return { key: 'x' + key, name, u, base: false, d };
  return null;
}
function fxYouthComp(c, cat) {
  const pool = shuffle(S.clubs.filter(x => x.nat === c.nat && x.id !== c.id && x.parent == null)).sort((a, b) => b.youth - a.youth).slice(0, 15);
  const teams = [c.id].concat(pool.map(x => x.id)), age = cat.d - 0.6, str = {};
  teams.forEach(id => str[id] = Math.round(S.clubs[id].youth * interp(AGE_CURVE, age) * 10) / 10);
  return makeComp('Y', cat.name + ' ' + cat.u + ' · Campionato nazionale (' + natOf(c).paese + ')', teams, 4, 34, 'youth', { str, base: false, cat: cat.name, catKey: cat.key, age0: age, season: S.season });
}
// offerte dall'estero (chiamata da genOffers)
function fxOffers(intensity, has) {
  const p = S.player, o = ovr(), age = ageFloat(), c = myClub(), pf = perf();
  if (!S.clubs.some(x => x.nat)) return;
  if (openOffers().filter(m => m.type === 'offer').length >= 3) return;
  // settori giovanili europei: solo dai 16 anni, solo Unione Europea, solo i ragazzi molto forti
  if (p.status === 'youth' && age >= 16 && age < 18.5) {
    const cur = youthStrAt(c, age);
    const l = S.clubs.filter(x => x.nat && !(c && c.nat === x.nat) && FXN[x.nat].ue && FX_YCAT[x.nat] && FXL[x.lg] && FXL[x.lg].lv === 0 && !has(x.id) && youthStrAt(x, age) > cur + 1 && youthStrAt(x, age) < o + 1.5);
    if (l.length && R() < 0.012 * intensity * clamp(1 + (pf - 6.5), 0.5, 2.5)) {
      const x = pick(l), n = natOf(x);
      addMsg('Osservatori — ' + x.name, 'Dall\'estero: ' + x.name, `Gli osservatori di ${x.name} (${lgName(x)}, ${n.paese}) ti seguono da mesi e ti vorrebbero nel loro settore giovanile. A 16-17 anni si può andare solo in un paese dell'Unione Europea: vivresti nella loro residenza per i ragazzi, a scuola in ${n.lingua}.`,
        { type: 'offer', state: 'open', offer: { clubId: x.id, kind: 'youth' }, exp: S.week + 4 });
    }
    return;
  }
  if (!(p.status === 'senior' || p.status === 'free') || age < 18) return;
  if (typeof wlOffer === 'function') wlOffer(intensity, has);   // V.0.143.0: prima squadra, con il peso dei campionati (js/forza.js)
}
// ambientamento: lingua, città, compagni (sale con il tempo, più veloce se sei giovane e se lo spogliatoio ti accoglie)
function fxWeek() {
  const p = S.player, n = abroad();
  if (!n) { if (p.adapt != null && p.adapt < 100) p.adapt = null; return; }
  if (p.adapt == null) { p.adapt = 15; p.adaptNat = n.nat; }
  if (p.adaptNat !== n.nat) { p.adapt = 15; p.adaptNat = n.nat; }
  const was = p.adapt;
  p.adapt = clamp(p.adapt + (ageNow() < 22 ? 2.4 : 1.7) + ((p.sp || 50) - 50) / 60 + (S.week > END_WEEK ? -0.5 : 0), 0, 100);
  if (p.adapt < 50) p.morale = clamp(p.morale - 0.6, 0, 100);
  const c = myClub();
  if (was < 40 && p.adapt >= 40) addMsg('Vita in ' + n.paese, 'Cominci a capire tutto', `Ormai segui le riunioni tecniche in ${n.lingua} senza traduttore e in città hai i tuoi posti. In campo ti si capisce meglio.`);
  if (was < 85 && p.adapt >= 85) addMsg('Vita in ' + n.paese, 'Ti senti a casa', `${c.name} è casa tua: i tifosi ti fermano per strada e parli ${n.lingua} come uno del posto.`);
}
// in partita: chi non si è ambientato rende un po' meno
function fxAdaptMul() { const p = S.player; return p.adapt == null ? 1 : 0.94 + 0.06 * p.adapt / 100; }

/* ---------- nazionale italiana ---------- */
const NAZ_W = [1, 6, 11, 30, 41];                  // soste FIFA: settembre, ottobre, novembre, marzo, giugno (settimane)
const NAZ_OPP = ['Spagna', 'Germania', 'Francia', 'Inghilterra', 'Portogallo', 'Olanda', 'Belgio', 'Croazia', 'Svizzera', 'Austria', 'Polonia', 'Danimarca', 'Svezia', 'Norvegia', 'Serbia', 'Turchia', 'Ucraina', 'Repubblica Ceca', 'Scozia', 'Galles', 'Grecia', 'Ungheria', 'Romania', 'Slovenia', 'Slovacchia', 'Albania', 'Georgia', 'Islanda', 'Irlanda', 'Finlandia', 'Bosnia', 'Macedonia del Nord', 'Montenegro', 'Lituania', 'Lettonia', 'Estonia', 'Cipro', 'Malta', 'San Marino', 'Liechtenstein'];
// V.0.37.0: l'Under 21 va per anno di nascita, come per l'Europeo di categoria: per il ciclo che finisce con l'Europeo
// dell'anno F (dispari) giocano i nati dal 1° gennaio F-23 in poi. A 22 anni (a volte a 23) si può ancora essere convocati.
function u21Cycle() { const d = curDate(), y = d.getFullYear(), m = d.getMonth(); const F = y % 2 ? (m <= 5 ? y : y + 2) : y + 1; return { F, born: F - 23 }; }
function nazCatNow() { const age = ageFloat(), c = nazCat(age); if (c !== 'U21' && c !== 'A') return c; const by = +String(S.player.nascita || '').slice(0, 4); if (!by) return c; return age >= 20 && by >= u21Cycle().born ? 'U21' : age < 21 ? c : 'A'; }
function nazCat(age) { return age < 15 ? null : age < 16 ? 'U15' : age < 17 ? 'U16' : age < 18 ? 'U17' : age < 19 ? 'U18' : age < 20 ? 'U19' : age < 21 ? 'U20' : age < 23 ? 'U21' : 'A'; }
const NAZ_NAME = { U15: 'Under 15', U16: 'Under 16', U17: 'Under 17', U18: 'Under 18', U19: 'Under 19', U20: 'Under 20', U21: 'Under 21', A: 'Nazionale maggiore' };
// il livello che serve per essere tra i migliori italiani della tua età
function nazNeed(age) {
  const top = itc().filter(c => c.tier === 0).map(c => c.str).sort((a, b) => b - a);
  const best = top.slice(0, 6).reduce((a, b) => a + b, 0) / Math.max(1, Math.min(6, top.length));
  if (age >= 23) return best - 1;                                 // titolare in una big di Serie A
  return best * interp(AGE_CURVE, age) / interp(AGE_CURVE, 26) + 2;
}
function nazWeek() {
  const p = S.player; if (!p || p.status === 'retired' || !NAZ_W.includes(S.week)) return;
  const age = ageFloat(), cat = nazCatNow(); if (!cat) return;
  if (cat === 'A' && typeof natWeekAll === 'function') return;   // V.0.23.1: la Nazionale maggiore gioca le partite vere (nations.js)
  const N = p.azz || (p.azz = {}), r = N[cat] || (N[cat] = { pres: 0, gol: 0, conv: 0 });
  if (p.injury > 1) return;
  const o = ovr() * (p.status === 'free' ? 0.97 : 1), need = nazNeed(age), form = (perf() - 6.3) * 2, played = S.ss.team ? S.ss.pres / S.ss.team : 0.5;
  const m = o + form + (played - 0.6) * 3 + (r.conv ? 1.5 : 0) - need;   // chi è già nel giro ha un piccolo vantaggio
  if (m < -1.5 || R() > clamp(0.35 + m * 0.18, 0, 0.95)) { if (r.conv && m < -2 && R() < 0.5) addMsg('FIGC — ' + NAZ_NAME[cat], 'Non sei tra i convocati', `Per questa sosta il commissario tecnico dell'${NAZ_NAME[cat]} ha fatto altre scelte. Gioca con continuità e tornerà a chiamarti.`); return; }
  r.conv++;
  const opps = shuffle(NAZ_OPP.slice()).slice(0, 2), lines = [], first = r.pres === 0;
  let pres = 0, gol = 0;
  opps.forEach((opp, i) => {
    const os = rnd(-6, 8) - (NAZ_OPP.indexOf(opp) > 25 ? 8 : 0), [a, b] = simMatch(70 + 3, 70 - os * 0.6);
    const plays = R() < clamp(0.45 + m * 0.12, 0.2, 0.95), role = ROLES[p.ruolo];
    let g = 0; if (plays) for (let k = 0; k < a; k++) if (R() < role.gShare * 0.8) g++;
    if (plays) { pres++; gol += g; }
    lines.push(`Italia – ${opp} ${a}-${b}${plays ? ' · hai giocato' + (g ? ', ' + g + (g > 1 ? ' gol' : ' gol') : '') : ' · in panchina'}`);
  });
  r.pres += pres; r.gol += gol;
  p.rep = clamp(p.rep + (cat === 'A' ? 3 : 1) + gol, 0, 100);
  p.morale = clamp(p.morale + 6, 0, 100);
  addMsg('FIGC — ' + NAZ_NAME[cat], first ? 'Convocato in Nazionale!' : 'Convocato: ' + NAZ_NAME[cat], `${first ? 'Prima convocazione con l\'' + NAZ_NAME[cat] + '! ' : ''}Il commissario tecnico ti ha chiamato per la sosta.${cat === 'U21' && age >= 21 ? ` (Per l'Europeo Under 21 del ${u21Cycle().F} possono giocare i nati dal ${u21Cycle().born} in poi: a ${Math.floor(age)} anni sei ancora in età.)` : ''}\n${lines.join('\n')}${first && pres ? '\n\nEsordio in azzurro: una maglia da incorniciare.' : ''}\n\nIn azzurro: ${r.pres} presenze, ${r.gol} gol con l'${NAZ_NAME[cat]}.`);
}
// Europei e Mondiali d'estate (anni pari): ci vai se sei nel giro della Nazionale maggiore
function nazTournament() {
  if (typeof natWeekAll === 'function') return;   // V.0.23.1: i tornei veri sono in nations.js
  const p = S.player; if (!p || p.status === 'retired' || S.week !== 43) return;
  const yr = S.season + 1, kind = yr % 4 === 0 ? 'Europeo' : yr % 4 === 2 ? 'Mondiale' : null; if (!kind) return;
  const r = p.azz && p.azz.A; if (!r || r.conv < 2 || nazCatNow() !== 'A') return;
  const host = kind === 'Mondiale' ? { 2026: 'Stati Uniti, Canada e Messico', 2030: 'Spagna, Portogallo e Marocco', 2034: 'Arabia Saudita' }[yr] || 'da definire' : { 2028: 'Regno Unito e Irlanda', 2032: 'Italia e Turchia' }[yr] || 'da definire';
  const opp = shuffle(NAZ_OPP.slice(0, 20).concat(kind === 'Mondiale' ? ['Brasile', 'Argentina', 'Uruguay', 'Messico', 'Stati Uniti', 'Giappone', 'Marocco', 'Senegal', 'Corea del Sud', 'Colombia'] : []));
  const lines = [], g = [0, 0]; let pts = 0, out = false, ko = 0, myP = 0, myG = 0;
  const play = (o, ko) => {
    const st = 74 + rnd(-6, 8), [a, b] = simMatch(76, st); let res = a > b ? 1 : a < b ? -1 : 0, extra = '';
    if (ko && res === 0) { res = R() < 0.5 + (76 - st) / 40 ? 1 : -1; extra = res > 0 ? ' (vinta ai rigori)' : ' (persa ai rigori)'; }
    const pl = R() < 0.75; let gg = 0; if (pl) for (let k = 0; k < a; k++) if (R() < ROLES[p.ruolo].gShare * 0.8) gg++;
    if (pl) { myP++; myG += gg; }
    lines.push(`Italia – ${o} ${a}-${b}${extra}${pl ? ' · hai giocato' + (gg ? ', ' + gg + ' gol' : '') : ''}`); return res; };
  for (let i = 0; i < 3; i++) { const x = play(opp[i], false); pts += x > 0 ? 3 : x === 0 ? 1 : 0; }
  if (pts < 4 && !(pts === 4 && R() < 0.5)) { out = true; lines.push('Eliminati nella fase a gironi.'); }
  const rounds = kind === 'Mondiale' ? ['Sedicesimi', 'Ottavi', 'Quarti', 'Semifinale', 'Finale'] : ['Ottavi', 'Quarti', 'Semifinale', 'Finale'];
  if (!out) for (let i = 0; i < rounds.length; i++) { lines.push(rounds[i] + ':'); if (play(opp[3 + i], true) <= 0) { out = true; lines.push('Eliminati: ' + rounds[i].toLowerCase() + '.'); break; } ko++; }
  const won = !out;
  r.pres += myP; r.gol += myG;
  if (won) { p.trofei.push(seasonLabel(S.season) + ' — ' + kind + ' ' + yr + ' (Italia)'); p.rep = clamp(p.rep + 15, 0, 100); }
  else p.rep = clamp(p.rep + 2 + ko * 2, 0, 100);
  addMsg('FIGC — Nazionale', `${kind} ${yr} (${host})`, `Sei nella lista dei convocati per il ${kind} ${yr}.\n\n${lines.join('\n')}\n\n${won ? '🏆 L\'ITALIA È CAMPIONE! Notte magica.' : 'Si torna a casa.'}`);
}
function nazHTML() {
  const N = S.player.azz || {}, rp = S.player.rap;
  const ord = ['U15', 'U16', 'U17', 'U18', 'U19', 'U20', 'U21', 'A'];
  const rows = (rp && rp.conv ? `<tr><td>Rappresentativa regionale</td><td class="n">${rp.conv}</td><td class="n">${rp.pres}</td><td class="n">${rp.gol}</td></tr>` : '') + ord.filter(k => N[k] && N[k].conv).map(k => `<tr><td>${NAZ_NAME[k]}</td><td class="n">${N[k].conv}</td><td class="n">${N[k].pres}</td><td class="n">${N[k].gol}</td></tr>`).join('');
  return rows ? `<div class="card"><h3>Nazionale</h3><table><tr><th>Squadra</th><th class="n">Convocazioni</th><th class="n">Presenze</th><th class="n">Gol</th></tr>${rows}</table></div>` : '';
}

/* ---------- classifiche estere: zone ---------- */
// zone della classifica secondo le regole del paese (V.0.24.0: per tutte le categorie e i gironi)
function fxZoneInfo(comp) {
  const L = FXL[comp.lg], n = FXN[comp.nat], lv = fxLevels(n), up = L.lv > 0 ? lv[L.lv - 1] : null, below = lv[L.lv + 1], own = L.rule;
  const live = l => S.clubs.some(c => c.lg === l.id);
  const o = { eu: L.lv === 0 && L.ng === 1 ? (n.eu || [0, 0, 0]) : [0, 0, 0], dn: 0, bar: false, upd: 0, po: 0, poBar: false };
  if (own && own[0] && below && below.some(live)) { o.dn = own[0]; o.bar = own[1] === 'bar'; }
  if (up && up[0].rule && up[0].rule[0] && up.every(live)) {
    const need = up[0].rule[0] * up.length, k = up[0].rule[1];
    if (k === 'ko4' && L.ng === 1) { o.upd = need - 1; o.po = 4; } else { o.upd = Math.ceil(need / L.ng); if (k === 'bar' && L.ng === 1) o.poBar = true; }
  }
  return o;
}
function fxZone(comp, i, n) {
  const z = fxZoneInfo(comp), pos = i + 1, q = z.eu;
  if (FXL[comp.lg].lv === 0 && pos === 1) return 'zone-up';
  if (pos <= q[0]) return 'zone-cl';
  if (pos <= q[0] + q[1] + q[2]) return 'zone-eu';
  if (pos <= z.upd) return 'zone-up';
  if (z.po && pos <= z.upd + z.po) return 'zone-po';
  if (z.poBar && pos === z.upd + 1) return 'zone-po';
  if (z.dn && pos > n - z.dn) return 'zone-dn';
  if (z.bar && pos === n - z.dn) return 'zone-pl';
  return '';
}
function fxLegend(comp) {
  const z = fxZoneInfo(comp), top = FXL[comp.lg].lv === 0, it = (c, t) => `<span><i style="background:${c}"></i>${t}</span>`, l = [];
  if (top) l.push(it('var(--ok)', 'Campione'));
  if (z.eu[0]) l.push(it('#3b82f6', 'Champions League'), it('#f59e0b', 'Europa e Conference League'));
  if (z.upd) l.push(it('var(--ok)', 'Promozione'));
  if (z.po) l.push(it('#86efac', 'Playoff promozione')); if (z.poBar) l.push(it('#86efac', 'Spareggio promozione'));
  if (z.bar) l.push(it('#fca5a5', 'Spareggio salvezza')); if (z.dn) l.push(it('var(--bad)', 'Retrocessione'));
  return `<div class="zleg">${l.join('')}</div>`;
}

/* ---------- cognomi dei paesi che non hanno un campionato nel gioco (avversari delle coppe europee) ---------- */
const NAT_COGN = {
  NOR: ['Hansen', 'Johansen', 'Olsen', 'Larsen', 'Andersen', 'Pedersen', 'Nilsen', 'Kristiansen', 'Jensen', 'Karlsen', 'Berg', 'Haugen', 'Solberg', 'Bakke', 'Strand', 'Eriksen', 'Dahl', 'Moe'],
  SWE: ['Andersson', 'Johansson', 'Karlsson', 'Nilsson', 'Eriksson', 'Larsson', 'Olsson', 'Persson', 'Svensson', 'Gustafsson', 'Lindberg', 'Lindqvist', 'Berglund', 'Holm', 'Sandberg', 'Ekström'],
  DEN: ['Nielsen', 'Jensen', 'Hansen', 'Pedersen', 'Andersen', 'Christensen', 'Larsen', 'Sørensen', 'Rasmussen', 'Jørgensen', 'Madsen', 'Kristensen', 'Mortensen', 'Poulsen', 'Thomsen'],
  FIN: ['Korhonen', 'Virtanen', 'Mäkinen', 'Nieminen', 'Mäkelä', 'Hämäläinen', 'Laine', 'Heikkinen', 'Koskinen', 'Järvinen', 'Lehtonen', 'Saarinen'],
  ISL: ['Jónsson', 'Sigurðsson', 'Guðmundsson', 'Gunnarsson', 'Ólafsson', 'Einarsson', 'Kristjánsson', 'Magnússon', 'Stefánsson', 'Björnsson'],
  BEL: ['Peeters', 'Janssens', 'Maes', 'Jacobs', 'Mertens', 'Willems', 'Claes', 'Goossens', 'Wouters', 'De Smet', 'Dubois', 'Lambert', 'Dupont', 'Vermeulen', 'Hermans', 'Lemaire'],
  SCO: ['Smith', 'Brown', 'Wilson', 'Campbell', 'Stewart', 'Thomson', 'Robertson', 'Anderson', 'MacDonald', 'Scott', 'Reid', 'Murray', 'Taylor', 'Clark', 'Ross', 'McLean', 'Fraser', 'McKenzie'],
  IRL: ['Murphy', 'Kelly', 'O\'Sullivan', 'Walsh', 'Byrne', 'Ryan', 'O\'Brien', 'Doyle', 'McCarthy', 'O\'Connor', 'Lynch', 'Doherty', 'Kennedy', 'Duffy'],
  NIR: ['Wilson', 'Campbell', 'Kelly', 'Johnston', 'Moore', 'Thompson', 'Smyth', 'McCann', 'Robinson', 'Graham', 'Boyd', 'Hamilton'],
  TUR: ['Yılmaz', 'Kaya', 'Demir', 'Şahin', 'Çelik', 'Yıldız', 'Yıldırım', 'Öztürk', 'Aydın', 'Özdemir', 'Arslan', 'Doğan', 'Kılıç', 'Aslan', 'Çetin', 'Kara', 'Koç', 'Kurt'],
  GRE: ['Papadopoulos', 'Vlachos', 'Angelopoulos', 'Nikolaidis', 'Georgiou', 'Karagiannis', 'Oikonomou', 'Dimitriou', 'Pappas', 'Makris', 'Christodoulou', 'Ioannou', 'Konstantinou', 'Alexiou'],
  CYP: ['Georgiou', 'Charalambous', 'Constantinou', 'Ioannou', 'Christodoulou', 'Andreou', 'Nicolaou', 'Panayiotou', 'Kyriakou', 'Michael', 'Savva', 'Demetriou'],
  AUT: ['Gruber', 'Huber', 'Bauer', 'Wagner', 'Müller', 'Pichler', 'Steiner', 'Moser', 'Mayer', 'Hofer', 'Leitner', 'Berger', 'Fuchs', 'Eder', 'Fischer', 'Schmid'],
  SUI: ['Müller', 'Meier', 'Schmid', 'Keller', 'Weber', 'Huber', 'Schneider', 'Meyer', 'Steiner', 'Fischer', 'Gerber', 'Brunner', 'Baumann', 'Frei', 'Zimmermann', 'Favre', 'Rochat'],
  POL: ['Nowak', 'Kowalski', 'Wiśniewski', 'Wójcik', 'Kowalczyk', 'Kamiński', 'Lewandowski', 'Zieliński', 'Szymański', 'Woźniak', 'Dąbrowski', 'Kozłowski', 'Jankowski', 'Mazur', 'Krawczyk'],
  CZE: ['Novák', 'Svoboda', 'Novotný', 'Dvořák', 'Černý', 'Procházka', 'Kučera', 'Veselý', 'Horák', 'Němec', 'Pokorný', 'Marek', 'Pospíšil', 'Hájek', 'Král'],
  SVK: ['Horváth', 'Kováč', 'Varga', 'Tóth', 'Nagy', 'Baláž', 'Szabó', 'Molnár', 'Lukáč', 'Kollár', 'Hudák', 'Švec'],
  HUN: ['Nagy', 'Kovács', 'Tóth', 'Szabó', 'Horváth', 'Varga', 'Kiss', 'Molnár', 'Németh', 'Farkas', 'Balogh', 'Papp', 'Takács', 'Juhász', 'Lakatos'],
  ROU: ['Popescu', 'Ionescu', 'Popa', 'Pop', 'Radu', 'Dumitru', 'Stan', 'Stoica', 'Gheorghe', 'Matei', 'Ciobanu', 'Constantin', 'Munteanu', 'Rusu', 'Marin', 'Moldovan'],
  BUL: ['Ivanov', 'Georgiev', 'Dimitrov', 'Petrov', 'Nikolov', 'Hristov', 'Stoyanov', 'Todorov', 'Iliev', 'Vasilev', 'Atanasov', 'Petkov', 'Angelov', 'Kolev'],
  CRO: ['Horvat', 'Kovačević', 'Babić', 'Marić', 'Jurić', 'Novak', 'Kovačić', 'Knežević', 'Vuković', 'Marković', 'Petrović', 'Matić', 'Tomić', 'Pavlović', 'Božić', 'Perić'],
  SRB: ['Jovanović', 'Petrović', 'Nikolić', 'Marković', 'Đorđević', 'Stojanović', 'Ilić', 'Stanković', 'Pavlović', 'Milošević', 'Popović', 'Kostić', 'Mitrović', 'Živković'],
  SLO: ['Novak', 'Horvat', 'Kovačič', 'Krajnc', 'Zupančič', 'Potočnik', 'Kovač', 'Mlakar', 'Kos', 'Vidmar', 'Golob', 'Turk', 'Božič', 'Kralj'],
  BIH: ['Hodžić', 'Hadžić', 'Begić', 'Delić', 'Kovačević', 'Mehmedović', 'Husić', 'Ibrahimović', 'Alić', 'Salihović', 'Šehić', 'Muratović'],
  MKD: ['Stojanovski', 'Nikolovski', 'Trajkovski', 'Petrovski', 'Ristovski', 'Jovanovski', 'Dimovski', 'Angelovski', 'Kostovski', 'Pandev'],
  UKR: ['Melnyk', 'Shevchenko', 'Boyko', 'Kovalenko', 'Bondarenko', 'Tkachenko', 'Kravchenko', 'Oliynyk', 'Shevchuk', 'Polishchuk', 'Lysenko', 'Marchenko', 'Rudenko', 'Savchenko'],
  ARM: ['Grigoryan', 'Sargsyan', 'Harutyunyan', 'Hovhannisyan', 'Khachatryan', 'Petrosyan', 'Vardanyan', 'Avetisyan', 'Mkrtchyan', 'Ghazaryan'],
  AZE: ['Mammadov', 'Aliyev', 'Hasanov', 'Huseynov', 'Guliyev', 'Ismayilov', 'Abdullayev', 'Rzayev', 'Babayev', 'Jafarov'],
  KAZ: ['Akhmetov', 'Seitkali', 'Nurlanov', 'Ospanov', 'Zhakupov', 'Tuleuov', 'Bekov', 'Abenov', 'Ivanov', 'Kuznetsov', 'Sadykov'],
  ISR: ['Cohen', 'Levi', 'Mizrahi', 'Peretz', 'Biton', 'Dahan', 'Avraham', 'Friedman', 'Malka', 'Azulay', 'Katz', 'Yosef', 'Ohana', 'Golan'],
};
// cognome di un paese (con qualche straniero, come nelle squadre vere)
// V.0.25.7: nome e cognome di una persona del paese (allenatori, staff, dirigenti all'estero)
function natPerson(nat) { const n = typeof FXN !== 'undefined' && FXN[nat]; return n && n.nomi && n.cogn ? pick(n.nomi) + ' ' + pick(n.cogn) : null; }
// gli allenatori dei club esteri sono (quasi sempre) del paese
function fxCoachFix() {
  if (typeof DB === 'undefined' || !DB || !DB.co) return;
  for (const id in DB.co) { const z = DB.co[id]; if (z.naz || z.cl == null || z.cl < 0) continue; const c = S.clubs[z.cl]; if (!c) continue;
    if (!c.nat) { z.naz = 'ITA'; continue; }
    if (R() < 0.12) { z.naz = 'ITA'; continue; }   // qualche italiano all'estero c'è
    const n = natPerson(c.nat); if (n) { z.name = n; z.naz = c.nat; if (z.job === 'S') c.coach = n; } }
}
function natSurname(nat, rng) {
  rng = rng || R;
  const pool = nat && FXN[nat] ? FXN[nat].cogn : nat && NAT_COGN[nat] ? NAT_COGN[nat] : null;
  if (!pool) return null;
  if (rng() < 0.18) { const all = Object.values(NAT_COGN).concat(FX.map(n => n.cogn)); const l = all[Math.floor(rng() * all.length)]; return l[Math.floor(rng() * l.length)]; }
  return pool[Math.floor(rng() * pool.length)];
}

/* ---------- V.0.28.0: panchine e scrivanie all'estero ----------
   Solo i campionati giocati (con le rose) e solo la prima squadra. Stipendi del campionato, lingua da imparare:
   all'inizio il gruppo ti capisce a metà (allenatore) e le trattative sono più lente (dirigente). */
function fxJobOk(c) { return !!(c && c.nat && c.parent == null && (typeof lgLive !== 'function' || lgLive(c)) && typeof rosterOf === 'function' && rosterOf(c.id).length >= 14); }
function fxJobClubs() { const L = S.fxJobL && S.fxJobL.s === S.season && S.fxJobL.w + 4 > S.week ? S.fxJobL.l : null; if (L) return L.map(id => S.clubs[id]).filter(Boolean);
  const l = S.clubs.filter(c => c.nat && c.parent == null && (typeof lgLive !== 'function' || lgLive(c))).filter(fxJobOk); S.fxJobL = { s: S.season, w: S.week, l: l.map(c => c.id) }; return l; }
const AMB_FAST = { ESP: 0.075, POR: 0.07, ARG: 0.075, BRA: 0.065, FRA: 0.06, MEX: 0.075, SUI: 0.06 };
function ambJobClub() { const m = S.mode; if (m === 'coach') return S.coach && S.coach.job ? club(S.coach.job.clubId) : null; if (m === 'exec') return S.exec && S.exec.job ? club(S.exec.job.clubId) : null; return null; }
function ambLv() { const c = ambJobClub(); return c && c.nat && S.amb && S.amb.nat === c.nat ? S.amb.lv : 1; }
function ambWeek() {
  const c = ambJobClub(); if (!c) return;
  if (!c.nat) { S.amb = null; return; }
  const n = FXN[c.nat] || { paese: c.nat, lingua: 'la lingua del posto' };
  if (!S.amb || S.amb.nat !== c.nat) {
    const was = S.ambDone && S.ambDone[c.nat];
    S.amb = { nat: c.nat, lv: was ? 0.85 : 0.08, m: was ? 2 : 0 };
    addMsg('Ufficio stampa — ' + c.name, 'Benvenuto in ' + n.paese, was ? `Torni in ${n.paese}: la lingua la ricordi, ti rimetti in pari in fretta.` : `Prima conferenza stampa con l'interprete. In ${n.paese} si parla ${n.lingua}: all'inizio ${S.mode === 'coach' ? 'i giocatori capiscono metà di quello che dici e la squadra rende un po\' meno' : 'le trattative passano dall\'interprete e vanno più piano'}. Con le settimane migliorerà (corso di lingua, città, abitudini).`);
    if (S.vita) S.vita.ser = clamp(S.vita.ser - 5, 0, 100);
    return;
  }
  const a = S.amb; if (a.lv >= 1) return;
  const age = typeof ageNow === 'function' ? ageNow() : 45;
  a.lv = clamp(a.lv + (AMB_FAST[c.nat] || 0.045) * (age < 40 ? 1.15 : age > 58 ? 0.8 : 1), 0, 1);
  if (a.m < 1 && a.lv >= 0.5) { a.m = 1; addMsg('Vita all\'estero', 'Cominci a capire tutto', `Ormai segui le conversazioni in ${n.lingua} e in ${S.mode === 'coach' ? 'allenamento parli senza interprete' : 'riunione non serve più l\'interprete'}.`); }
  if (a.m < 2 && a.lv >= 1) { a.m = 2; (S.ambDone = S.ambDone || {})[c.nat] = 1; addMsg('Vita all\'estero', 'Ti senti a casa', `${affCap(orArt(c.nat))} non ${/^(gli|le) /.test(orArt(c.nat)) ? 'sono' : 'è'} più "l'estero": parli ${n.lingua}, hai le tue abitudini e i tuoi posti in città.`); }
}
// effetti: forza della squadra dell'allenatore e trattative del dirigente finché non capisci la lingua
function ambMul() { const l = ambLv(); return l >= 1 ? 1 : 0.97 + 0.03 * l; }

// V.0.28.1: panchine nei settori giovanili esteri (U17 e U19 con le categorie del paese) nei club di prima e seconda divisione
function fxYouthOk(c) { return !!(c && c.nat && typeof FX_YCAT !== 'undefined' && FX_YCAT[c.nat] && FXL[c.lg] && (FXL[c.lg].lv == null || FXL[c.lg].lv <= 1)); }

/* ---------- V.0.28.2: il corso di lingua (tutte le modalità) ----------
   Quando vivi in un paese che non è il tuo puoi iscriverti a un corso: base (due sere a settimana, 12 settimane) o
   intensivo (ogni giorno dopo il lavoro, 6 settimane: impari molto più in fretta, ma costa di più e stanca). */
const LANG_C = {
  base: { n: 'Corso base', w: 12, cost: 40, gain: 1.6, d: 'due sere a settimana per 12 settimane' },
  int: { n: 'Corso intensivo', w: 6, cost: 190, gain: 4.5, d: 'lezioni ogni giorno dopo il lavoro per 6 settimane: si impara in fretta, ma stanca' }
};
function langCtx() {
  if (!S.mode || S.mode === 'player') { const p = S.player, n = typeof abroad === 'function' ? abroad() : null; if (!n || p.adapt == null || p.adaptNat !== n.nat) return null;
    return { nat: n.nat, lingua: n.lingua, paese: n.paese, lv: p.adapt, add: g => { const was = p.adapt; p.adapt = clamp(p.adapt + g, 0, 100);
      if (was < 40 && p.adapt >= 40) addMsg('Vita in ' + n.paese, 'Cominci a capire tutto', `Grazie anche al corso, ormai segui le riunioni tecniche in ${n.lingua} senza traduttore.`);
      if (was < 85 && p.adapt >= 85) addMsg('Vita in ' + n.paese, 'Ti senti a casa', `Parli ${n.lingua} come uno del posto: ${n.paese} è casa tua.`); } }; }
  const c = typeof ambJobClub === 'function' ? ambJobClub() : null; if (!c || !c.nat || !S.amb || S.amb.nat !== c.nat) return null;
  const n = FXN[c.nat] || { paese: c.nat, lingua: 'la lingua del posto' };
  return { nat: c.nat, lingua: n.lingua, paese: n.paese, lv: S.amb.lv * 100, add: g => { S.amb.lv = clamp(S.amb.lv + g / 100, 0, 1); } };
}
function langStart(k) {
  const L = langCtx(), C = LANG_C[k]; if (!L || !C) return '';
  if (S.lang && S.lang.nat === L.nat && bondNow() < S.lang.end) return 'Stai già frequentando un corso';
  if (L.lv >= 100) return 'Parli già ' + L.lingua + ' come uno del posto';
  S.lang = { nat: L.nat, k, end: bondNow() + C.w };
  return `Iscritto: ${C.n.toLowerCase()} di ${L.lingua} (${C.d}, ${eur(C.cost)} a settimana)`;
}
function langWeek() {
  const g = S.lang; if (!g) return;
  const L = langCtx(), C = LANG_C[g.k];
  if (!L || L.nat !== g.nat) { S.lang = null; return; }
  if (bondNow() >= g.end || L.lv >= 100) { S.lang = null; addMsg('Scuola di lingue', 'Corso finito', `Hai finito il ${C.n.toLowerCase()} di ${L.lingua}. Livello attuale: ${Math.round(L.lv)}/100.`); return; }
  L.add(C.gain); S.player.money = Math.max(0, S.player.money - C.cost);
  if (g.k === 'int') { if (!S.mode || S.mode === 'player') S.player.cond = clamp(S.player.cond - 2.5, 30, 100); else if (S.vita) S.vita.ser = clamp(S.vita.ser - 1, 0, 100); }
}
function langHTML() {
  const L = langCtx(); if (!L || L.lv >= 100) return '';
  const g = S.lang && S.lang.nat === L.nat ? S.lang : null;
  return `<span>Lingua</span><span>${esc(L.lingua)}: ${Math.round(L.lv)}/100 ${g ? `· <b>${LANG_C[g.k].n}</b> fino alla settimana ${((g.end - 1) % 52) + 1}` : `<button data-lang="base" style="margin-left:6px">Corso base</button> <button data-lang="int">Corso intensivo</button><br><span class="mute" style="font-size:.8rem">Base: ${LANG_C.base.d}, ${eur(LANG_C.base.cost)} a settimana. Intensivo: ${LANG_C.int.d}, ${eur(LANG_C.int.cost)} a settimana.</span>`}</span>`;
}
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('[data-lang]'); if (!b) return; toast(langStart(b.dataset.lang)); saveLocal(); render(); });
