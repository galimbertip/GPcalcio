/* GP Calcio — altri paesi e nazionale (V.0.13.0)
   - Campionati esteri simulati settimana per settimana con le loro regole: Inghilterra (Premier League, Championship),
     Spagna (LaLiga, Segunda División), Germania (Bundesliga, 2. Bundesliga), Francia (Ligue 1, Ligue 2),
     Portogallo (Liga Portugal), Olanda (Eredivisie). Club con nomi di fantasia come quelli italiani, rose vere nell'anagrafe
     con nomi del paese, promozioni e retrocessioni, posti nelle coppe europee.
   - Trasferimenti all'estero per il calciatore: dai 18 anni ovunque; tra i 16 e i 17 anni solo nell'Unione Europea
     (regola FIFA sui minori: niente Inghilterra), nei settori giovanili con le categorie del paese.
   - Una volta all'estero: lingua e ambientamento, stipendi del campionato, rientro in Italia con le offerte.
   - Nazionale italiana: dall'Under 15 alla Nazionale maggiore, convocazioni nelle soste FIFA, presenze e gol,
     Europei e Mondiali d'estate. */

const FX = [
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
const FXL = {}; FX.forEach(n => n.lg.forEach((l, i) => { FXL[l.id] = Object.assign({ nat: n.nat, lv: i, paese: n.paese }, l); }));
const FXN = {}; FX.forEach(n => FXN[n.nat] = n);
function fxBase(c) { return c.nat && FXL[c.lg] ? FXL[c.lg].base : TIERS[c.tier].base; }
function fxSal(c) { return c && c.nat && FXL[c.lg] ? FXL[c.lg].sal : 1; }
function natOf(c) { return c && c.nat ? FXN[c.nat] : null; }

/* ---------- i club esteri: creati una volta, poi vivono come gli altri ---------- */
function fxEnsure() {
  if (S.clubs.some(c => c.nat)) return false;
  const usedF = new Set();
  FX.forEach(n => n.lg.forEach((l, li) => {
    if (S.lg && S.lg[n.nat] === 'off') return;   // campionato ignorato
    // in prima divisione prima i nomi già noti delle coppe europee, poi nomi inventati del paese
    const known = li === 0 && typeof FOREIGN !== 'undefined' ? FOREIGN.map((f, i) => ({ f, i })).filter(o => o.f[1] === n.nat) : [];
    const cities = shuffle(n.city.slice()), out = [];
    for (let k = 0; k < l.size; k++) {
      let name, str;
      if (known[k]) { name = known[k].f[0]; str = known[k].f[2] - 2; usedF.add(known[k].i); }
      else { const ct = cities.pop() || pick(n.city), s = pick(n.suf); name = R() < 0.5 ? s + ' ' + ct : ct + ' ' + s; str = l.base + gauss() * 2.6 - (k > l.size * 0.6 ? 1.5 : 0); }
      if (out.includes(name) || S.clubs.some(c => c.name === name)) name += ' ' + (1900 + rint(1, 99));
      out.push(name);
      const c = { id: S.clubs.length, name, city: name.split(' ')[0], tier: l.eq, girone: 100 + Object.keys(FXL).indexOf(l.id), nat: n.nat, lg: l.id,
        str: Math.round(str * 10) / 10, youth: Math.round((str + 1 + gauss() * 3) * 10) / 10, col: pick(COLORI), founded: rint(1870, 1960), trophies: [], fx: 1 };
      S.clubs.push(c);
      if (typeof DB !== 'undefined' && DB && typeof dbGenRoster === 'function') fxRoster(c);
    }
  }));
  return true;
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
  FX.forEach(n => n.lg.forEach(l => {
    const teams = S.clubs.filter(c => c.lg === l.id).map(c => c.id); if (teams.length < 4) return;
    S.comps.push(makeComp(l.id, l.name, teams, 2, l.size >= 20 ? 40 : 38, 'senior', { tier: l.eq, girone: 100 + Object.keys(FXL).indexOf(l.id), nat: n.nat, lg: l.id, skip: n.nat === 'GER' ? FIFA_W.concat(XMAS_W) : n.nat === 'ENG' && l.eq > 0 ? [] : FIFA_W }));
  }));
}
// fine stagione all'estero: promozioni e retrocessioni con le regole del paese
function fxPromote(tabs, notes) {
  FX.forEach(n => {
    if (n.lg.length < 2) return;
    const t1 = tabs[n.lg[0].id], t2 = tabs[n.lg[1].id]; if (!t1 || !t2 || !t1.length || !t2.length) return;
    const L1 = n.lg[0].name, L2 = n.lg[1].name, down = [], up = [];
    const tie = (a, b, legs, nm) => koTie(a, b, { comp: nm, round: 'finale', legs, tie: 'pens', post: 1 });
    if (n.nat === 'ENG' || n.nat === 'ESP') {
      down.push(...t1.slice(-3).map(r => r.id)); up.push(t2[0].id, t2[1].id);
      // playoff 3ª-6ª: semifinali andata e ritorno, finale secca (a Wembley in Inghilterra)
      const s1 = tie(t2[2].id, t2[5].id, 2, 'Playoff ' + L2), s2 = tie(t2[3].id, t2[4].id, 2, 'Playoff ' + L2);
      const f = koTie(s1.w, s2.w, { comp: 'Playoff ' + L2, round: 'finale', legs: 1, neutral: n.nat === 'ENG', tie: n.nat === 'ESP' ? 'better' : 'pens', post: 1 });
      up.push(f.w); notes[f.w] = 'Promossa in ' + L1 + ' vincendo i playoff';
    } else {
      // Germania e Francia: due retrocessioni dirette e lo spareggio tra la terzultima e la terza della seconda divisione
      down.push(...t1.slice(-2).map(r => r.id)); up.push(t2[0].id, t2[1].id);
      const a = t1[t1.length - 3].id, b = t2[2].id, s = tie(a, b, 2, 'Spareggio ' + L1 + '/' + L2);
      if (s.w === b) { down.push(a); up.push(b); notes[b] = 'Promossa in ' + L1 + ' vincendo lo spareggio'; notes[a] = 'Retrocessa in ' + L2 + ' dopo lo spareggio'; }
      else notes[a] = 'Salva allo spareggio';
    }
    down.forEach(id => { const c = S.clubs[id]; c.tier = n.lg[1].eq; c.lg = n.lg[1].id; c.girone = 100 + Object.keys(FXL).indexOf(c.lg); notes[id] = notes[id] || 'Retrocessa in ' + L2; const h = c.hist && c.hist[c.hist.length - 1]; if (h) h.e = 'R'; });
    up.forEach(id => { const c = S.clubs[id]; c.tier = n.lg[0].eq; c.lg = n.lg[0].id; c.girone = 100 + Object.keys(FXL).indexOf(c.lg); notes[id] = notes[id] || 'Promossa in ' + L1; const h = c.hist && c.hist[c.hist.length - 1]; if (h) h.e = 'P'; });
  });
  FX.forEach(n => { const t = tabs[n.lg[0].id]; if (t && t.length) notes[t[0].id] = 'Campione di ' + n.paese; });
  // forza dei club esteri senza anagrafe: tornano piano verso il livello del loro campionato
  S.clubs.forEach(c => { if (!c.nat || (typeof dbOn === 'function' && dbOn())) return; c.str = Math.round((c.str + (fxBase(c) - c.str) * 0.25 + gauss() * 1.4) * 10) / 10; });
}
// quanti posti nelle coppe europee per paese (Champions, Europa League, Conference)
const FX_EU = { ENG: [4, 2, 1], ESP: [4, 2, 1], GER: [4, 2, 1], FRA: [3, 2, 1], POR: [2, 1, 1], NED: [2, 1, 1] };
function fxEuroTeams() {
  const out = { UCL: [], UEL: [], UECL: [] };
  FX.forEach(n => {
    const l = n.lg[0], cl = S.clubs.filter(c => c.lg === l.id);
    if (!cl.length) return;
    const rk = c => { const h = (c.hist || []).find(x => x.s === S.season - 1 && x.lg === l.id); return h ? h.p : 50 - c.str / 10; };
    const ord = cl.slice().sort((a, b) => rk(a) - rk(b)).map(c => c.id), q = FX_EU[n.nat];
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
  const pool = shuffle(S.clubs.filter(x => x.nat === c.nat && x.id !== c.id)).sort((a, b) => b.youth - a.youth).slice(0, 15);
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
    const l = S.clubs.filter(x => x.nat && FXN[x.nat].ue && x.tier === 0 && !has(x.id) && youthStrAt(x, age) > cur + 1 && youthStrAt(x, age) < o + 1.5);
    if (l.length && R() < 0.012 * intensity * clamp(1 + (pf - 6.5), 0.5, 2.5)) {
      const x = pick(l), n = natOf(x);
      addMsg('Osservatori — ' + x.name, 'Dall\'estero: ' + x.name, `Gli osservatori di ${x.name} (${lgName(x)}, ${n.paese}) ti seguono da mesi e ti vorrebbero nel loro settore giovanile. A 16-17 anni si può andare solo in un paese dell'Unione Europea: vivresti nella loro residenza per i ragazzi, a scuola in ${n.lingua}.`,
        { type: 'offer', state: 'open', offer: { clubId: x.id, kind: 'youth' }, exp: S.week + 4 });
    }
    return;
  }
  if (!(p.status === 'senior' || p.status === 'free') || age < 18) return;
  // prima squadra: chi gioca bene e ha il livello per quel campionato
  const l = S.clubs.filter(x => x.nat && !has(x.id) && x.id !== c?.id && x.str <= o + 3 && x.str >= o - 6);
  if (!l.length) return;
  const chance = 0.018 * intensity * clamp(1 + (pf - 6.4) * 1.5, 0.3, 3) * (p.rep > 40 ? 1.5 : 1) * (c && c.nat ? 2.5 : 1);
  if (R() >= chance) return;
  const x = pick(l), n = natOf(x), sal = Math.round(salaryFor(Math.min(x.tier, 2), o) * fxSal(x) * rnd(0.9, 1.3) / 100) * 100, years = age < 24 ? rint(2, 4) : age > 32 ? 1 : rint(1, 3);
  if (typeof pOfferRoute === 'function' && pOfferRoute(x, years, sal)) return;   // sotto contratto: prima si accordano le società
  addMsg('Direttore sportivo — ' + x.name, 'Offerta dall\'estero: ' + x.name, `${x.name} (${lgName(x)}, ${n.paese}) ti offre un contratto di ${years} ${years > 1 ? 'anni' : 'anno'} a ${eur(sal)} lordi a stagione. Cambieresti paese: nuova lingua (${n.lingua}), nuova città, e all'inizio servirà tempo per ambientarsi.`,
    { type: 'offer', state: 'open', offer: { clubId: x.id, kind: 'senior', salary: sal, years, k: rnd(0.95, 1.1) }, exp: S.week + 3 });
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
  const age = ageFloat(), cat = nazCat(age); if (!cat) return;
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
  addMsg('FIGC — ' + NAZ_NAME[cat], first ? 'Convocato in Nazionale!' : 'Convocato: ' + NAZ_NAME[cat], `${first ? 'Prima convocazione con l\'' + NAZ_NAME[cat] + '! ' : ''}Il commissario tecnico ti ha chiamato per la sosta.\n${lines.join('\n')}${first && pres ? '\n\nEsordio in azzurro: una maglia da incorniciare.' : ''}\n\nIn azzurro: ${r.pres} presenze, ${r.gol} gol con l'${NAZ_NAME[cat]}.`);
}
// Europei e Mondiali d'estate (anni pari): ci vai se sei nel giro della Nazionale maggiore
function nazTournament() {
  if (typeof natWeekAll === 'function') return;   // V.0.23.1: i tornei veri sono in nations.js
  const p = S.player; if (!p || p.status === 'retired' || S.week !== 43) return;
  const yr = S.season + 1, kind = yr % 4 === 0 ? 'Europeo' : yr % 4 === 2 ? 'Mondiale' : null; if (!kind) return;
  const r = p.azz && p.azz.A; if (!r || r.conv < 2 || nazCat(ageFloat()) !== 'A') return;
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
function fxZone(comp, i, n) {
  const L = FXL[comp.lg], nat = comp.nat, pos = i + 1, q = FX_EU[nat] || [0, 0, 0], two = FXN[nat].lg.length > 1;
  if (L.lv === 0) {
    if (pos === 1) return 'zone-up';
    if (pos <= q[0]) return 'zone-cl';
    if (pos <= q[0] + q[1] + q[2]) return 'zone-eu';
    if (two && (nat === 'ENG' || nat === 'ESP') && pos > n - 3) return 'zone-dn';
    if (two && pos > n - 2) return 'zone-dn';
    if (two && pos === n - 2) return 'zone-pl';
    return '';
  }
  if (pos <= 2) return 'zone-up';
  if ((nat === 'ENG' || nat === 'ESP') && pos <= 6) return 'zone-po';
  if (pos === 3) return 'zone-po';
  return '';
}
function fxLegend(comp) {
  const L = FXL[comp.lg], it = (c, t) => `<span><i style="background:${c}"></i>${t}</span>`, two = FXN[comp.nat].lg.length > 1, eng = comp.nat === 'ENG' || comp.nat === 'ESP';
  const l = L.lv === 0 ? [it('var(--ok)', 'Campione'), it('#3b82f6', 'Champions League'), it('#f59e0b', 'Europa e Conference League')].concat(two ? (eng ? [it('var(--bad)', 'Retrocessione')] : [it('#fca5a5', 'Spareggio'), it('var(--bad)', 'Retrocessione')]) : [])
    : [it('var(--ok)', 'Promozione diretta'), it('#86efac', eng ? 'Playoff' : 'Spareggio con la terzultima')];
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
function natSurname(nat, rng) {
  rng = rng || R;
  const pool = nat && FXN[nat] ? FXN[nat].cogn : nat && NAT_COGN[nat] ? NAT_COGN[nat] : null;
  if (!pool) return null;
  if (rng() < 0.18) { const all = Object.values(NAT_COGN).concat(FX.map(n => n.cogn)); const l = all[Math.floor(rng() * all.length)]; return l[Math.floor(rng() * l.length)]; }
  return pool[Math.floor(rng() * pool.length)];
}
