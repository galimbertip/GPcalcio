/* GP Calcio — giocatori più ricchi (V.0.20.2)
   - Stile di gioco oltre alla posizione (difensore che marca o che imposta, regista, incursore, punta di peso…),
     ricavato dagli attributi: in Cerca giocatori (anche come filtro), in Tattica, in Squadra, nelle schede.
   - Prima e seconda nazionalità, con la bandiera; stranieri nelle squadre italiane (soprattutto in Serie A e B).
   - Carriera più ricca per tutti: stagione per stagione presenze, gol, assist, media voto; trasferimenti; trofei.
   - Notizie quando ritrovi un ex compagno o un ex allenatore con cui hai passato almeno due stagioni. */

/* ---------- stile di gioco ---------- */
const STY = {
  P: [['tra i pali', { rif: 2, pre: 2 }], ['di movimento', { pas: 2, vel: 1, dec: 1 }], ['dominatore dell\'area', { pos: 2, for: 1.5 }]],
  DC: [['marcatore', { mar: 2, con: 1.5 }], ['impostatore', { pas: 2, tec: 1, dec: 1 }], ['colosso aereo', { for: 2, pos: 1 }], ['veloce in copertura', { vel: 2, pos: 1 }]],
  T: [['di spinta', { vel: 1.5, res: 1, dri: 1 }], ['difensivo', { mar: 1.5, con: 1, pos: 1 }], ['crossatore', { pas: 2, tec: 1 }]],
  MED: [['incontrista', { con: 2, mar: 1, res: 1 }], ['regista basso', { pas: 2, dec: 1, tec: 1 }]],
  CC: [['box to box', { res: 2, tir: 1, con: 1 }], ['regista', { pas: 2, dec: 1.5, tec: 1 }], ['tuttocampista', { dec: 1, res: 1, pas: 1, con: 1 }]],
  MEZ: [['incursore', { tir: 1.5, res: 1, vel: 1 }], ['mezzala di qualità', { tec: 1.5, pas: 1, dri: 1 }]],
  TRQ: [['fantasista', { dri: 2, tec: 1.5 }], ['rifinitore', { pas: 2, dec: 1 }], ['seconda punta', { tir: 2, vel: 1 }]],
  E: [['tornante', { res: 1.5, con: 1 }], ['dribblatore', { dri: 2, vel: 1 }], ['crossatore', { pas: 2, tec: 1 }]],
  A: [['ala dribblatrice', { dri: 2, vel: 1 }], ['ala che accentra e tira', { tir: 2, dri: 1 }], ['velocista', { vel: 2.5 }]],
  PC: [['punta di peso', { for: 2, tir: 1 }], ['rapace d\'area', { tir: 2, pos: 1, dec: 1 }], ['falso nove', { tec: 1.5, pas: 1.5, dri: 1 }], ['attaccante di profondità', { vel: 2, tir: 1 }]]
};
const STY_G = { P: 'P', DC: 'DC', TS: 'T', TD: 'T', MED: 'MED', CC: 'CC', MEZ: 'MEZ', TRQ: 'TRQ', ES: 'E', ED: 'E', AS: 'A', AD: 'A', PC: 'PC' };
function styleOf(x) {
  if (!x || typeof bestPos !== 'function') return null;
  const g = STY_G[bestPos(x)] || (x.ruolo === 'P' ? 'P' : x.ruolo === 'D' ? 'DC' : x.ruolo === 'C' ? 'CC' : 'PC');
  const at = x.at || (typeof cmAt === 'function' ? cmAt(x) : null); if (!at) return null;
  const l = STY[g]; let best = l[0], bv = -1e9;
  l.forEach(s => { const w = s[1], tot = Object.values(w).reduce((a, b) => a + b, 0), v = Object.entries(w).reduce((a, [k, q]) => a + (at[k] || 8) * q, 0) / tot; if (v > bv) { bv = v; best = s; } });
  return { k: g + ':' + best[0], n: best[0], g };
}
function styTag(x) { const s = styleOf(x); return s ? `<span class="mute" style="font-size:.75rem;font-style:italic">${esc(s.n)}</span>` : ''; }
function styOptions(sel) { return Object.entries(STY).map(([g, l]) => `<optgroup label="${({ P: 'Portiere', DC: 'Difensore centrale', T: 'Terzino', MED: 'Mediano', CC: 'Centrocampista centrale', MEZ: 'Mezzala', TRQ: 'Trequartista', E: 'Esterno', A: 'Ala', PC: 'Punta' })[g]}">${l.map(s => `<option value="${g}:${s[0]}" ${sel === g + ':' + s[0] ? 'selected' : ''}>${s[0]}</option>`).join('')}</optgroup>`).join(''); }

/* ---------- nazionalità ---------- */
const ISO2 = { MEX: 'MX', KSA: 'SA', ITA: 'IT', ENG: 'GB', SCO: 'GB', ESP: 'ES', GER: 'DE', FRA: 'FR', POR: 'PT', NED: 'NL', BRA: 'BR', ARG: 'AR', URU: 'UY', COL: 'CO', ECU: 'EC', PAR: 'PY', SEN: 'SN', CIV: 'CI', NGA: 'NG', GHA: 'GH', MAR: 'MA', CMR: 'CM', MLI: 'ML',
  CRO: 'HR', SRB: 'RS', POL: 'PL', CZE: 'CZ', UKR: 'UA', HUN: 'HU', ROU: 'RO', SLO: 'SI', NOR: 'NO', SWE: 'SE', DEN: 'DK', FIN: 'FI', BEL: 'BE', SUI: 'CH', AUT: 'AT', IRL: 'IE', TUR: 'TR', GRE: 'GR', ALB: 'AL', SVK: 'SK', BUL: 'BG', BIH: 'BA', MKD: 'MK', ISL: 'IS', CYP: 'CY', ISR: 'IL', ALG: 'DZ', TUN: 'TN', USA: 'US', JPN: 'JP', KOR: 'KR', SUR: 'SR', CPV: 'CV', JAM: 'JM', GEO: 'GE', ARM: 'AM', AZE: 'AZ', KAZ: 'KZ', NIR: 'GB' };
const NAZ_N = { ITA: 'Italia', ENG: 'Inghilterra', SCO: 'Scozia', ESP: 'Spagna', GER: 'Germania', FRA: 'Francia', POR: 'Portogallo', NED: 'Olanda', ALB: 'Albania', ALG: 'Algeria', TUN: 'Tunisia', USA: 'Stati Uniti', JPN: 'Giappone', SUR: 'Suriname', CPV: 'Capo Verde', JAM: 'Giamaica', GEO: 'Georgia', IRL: 'Irlanda', TUR: 'Turchia', GRE: 'Grecia' };
function nazName(c) { return NAZ_N[c] || (typeof DS_PAESE !== 'undefined' && DS_PAESE[c]) || (typeof FXN !== 'undefined' && FXN[c] && FXN[c].paese) || c; }
function flagOf(c) { const i = ISO2[c]; return i ? String.fromCodePoint(...[...i].map(ch => 0x1F1E6 + ch.charCodeAt(0) - 65)) : ''; }
function hashId(x) { const s = String(x.db != null ? x.db : x.id) + (x.cognome || ''); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
// la seconda nazionalità: oriundi e figli di famiglie arrivate da fuori (sempre la stessa per lo stesso giocatore)
const NAZ2 = { ITA: ['ARG', 'BRA', 'URU', 'FRA', 'GER', 'SUI', 'MAR', 'SEN', 'ALB', 'NGA', 'ROU', 'BEL', 'USA'], FRA: ['SEN', 'CIV', 'MAR', 'ALG', 'CMR', 'MLI', 'POR'], ENG: ['IRL', 'JAM', 'NGA', 'GHA'], ESP: ['ARG', 'MAR', 'COL'], GER: ['TUR', 'POL', 'GHA', 'CRO'], NED: ['SUR', 'MAR', 'CPV'], POR: ['BRA', 'CPV'], BRA: ['ITA', 'POR', 'ESP'], ARG: ['ITA', 'ESP'], URU: ['ITA', 'ESP'], BEL: ['MAR', 'CMR'], SUI: ['ITA', 'SRB', 'ALB'] };
function plNat(x) {
  const d = x && x.db != null && typeof DB !== 'undefined' && DB && DB.pl[x.db] ? DB.pl[x.db] : x;
  const n1 = d.naz && ISO2[d.naz] ? d.naz : d.naz && typeof d.naz === 'string' && d.naz.length === 3 ? d.naz : 'ITA';
  let n2 = d.naz2 || null;
  if (n2 == null) { const h = hashId(d), l = NAZ2[n1]; if (l && h % 100 < (n1 === 'ITA' ? 6 : 10)) n2 = l[(h >> 8) % l.length]; if (n2 === n1) n2 = null; }
  return [n1, n2];
}
function natTag(x) { const [a, b] = plNat(x); return `<span class="mute" style="font-size:.78rem;white-space:nowrap" title="${esc(nazName(a))}${b ? ' e ' + esc(nazName(b)) : ''}">${flagOf(a)} ${a}${b ? ' · ' + flagOf(b) + ' ' + b : ''}</span>`; }
// stranieri nelle squadre italiane (nuovi giocatori dell'anagrafe): più nelle categorie alte
const FOR_P = [0.55, 0.32, 0.12, 0.06, 0.03, 0.02, 0.015, 0.01, 0.01];
const FOR_NAT = ['FRA', 'BRA', 'ARG', 'ESP', 'POR', 'NED', 'SRB', 'CRO', 'NGA', 'SEN', 'DEN', 'POL', 'BEL', 'GER', 'SUI', 'URU', 'COL', 'MAR', 'CIV', 'GHA', 'ALB', 'ROU', 'SWE', 'NOR', 'ENG', 'AUT', 'SVK', 'SLO', 'GRE', 'TUR'];
function dbForeignize(x, c) {
  if (!x || !c || c.nat || x.naz || R() > FOR_P[clamp(c.tier, 0, 8)]) return;
  const nat = pick(FOR_NAT), fx = typeof FXN !== 'undefined' && FXN[nat];
  if (fx) { x.nome = pick(fx.nomi); x.cognome = pick(fx.cogn); }
  else if (typeof dsExtName === 'function') { const [n, cg] = dsExtName(nat); x.nome = n; x.cognome = cg; }
  x.naz = nat;
}

/* ---------- carriera e trofei ---------- */
// a fine stagione (prima che le statistiche si azzerino): assist, media e titolarità della stagione
function pcSeasonSave(x) {
  const s = x.ss && x.ss[0] === S.season ? x.ss : null; if (!s || !s[1]) return;
  (x.hx = x.hx || []).push([S.season, s[3], s[5] ? Math.round(s[4] / s[5]) : 0, s[8]]); if (x.hx.length > 25) x.hx.shift();
}
function pcTrophy(cid, label, min) {
  if (typeof cid !== 'number' || typeof DB === 'undefined' || !DB || typeof rosterOf !== 'function') return;
  rosterOf(cid).forEach(x => { const s = x.ss && x.ss[0] === S.season ? x.ss : null; if (s && s[1] >= (min || 5)) { (x.tro = x.tro || []).push(seasonLabel(S.season) + ' · ' + label); if (x.tro.length > 30) x.tro.shift(); } });
}
// i campionati vinti (chiamata a fine stagione, con le classifiche ancora intere)
function pcLeagueTrophies() {
  if (typeof psOn !== 'function' || !psOn()) return;
  S.comps.forEach(comp => { if (comp.kind !== 'senior') return; const t = sortedTable(comp); if (!t.length) return;
    const nm = comp.nat ? comp.name : comp.tier === 0 ? 'Scudetto' : 'Campionato di ' + comp.name; pcTrophy(t[0].id, nm, 8); });
}
function pcCareerHTML(x) {
  const hx = {}; (x.hx || []).forEach(r => hx[r[0]] = r);
  const hist = x.h.slice().reverse(), tr = (DB.tr || []).filter(r => r[2] === x.id).slice(-12).reverse();
  const cur = typeof psSeason === 'function' ? psSeason(x) : null;
  const rows = (cur && x.cl >= 0 ? [[S.season, x.cl, cur[1], cur[2], true]] : []).concat(hist).map(h => { const z = club(h[1]), e = h[4] ? [0, cur[3], cur[5] ? Math.round(cur[4] / cur[5]) : 0, cur[8]] : hx[h[0]];
    return `<tr><td>${seasonLabel(h[0])}${h[4] ? ' <span class="mute">(in corso)</span>' : ''}</td><td>${z ? `<a class="lnk" data-lc="${z.id}">${esc(z.name)}</a>` : '—'}</td><td>${z && z.hist && z.hist.find(q => q.s === h[0]) ? TIERS[z.hist.find(q => q.s === h[0]).t].short : z ? lgName(z) : ''}</td><td class="n">${h[2]}</td><td class="n">${h[3]}</td><td class="n">${e ? e[1] : '—'}</td><td class="n">${e && e[2] ? (e[2] / 10).toFixed(2) : '—'}</td></tr>`; }).join('');
  const nm = id => id >= 0 ? `<a class="lnk" data-lc="${id}">${esc(club(id).name)}</a>` : id === -2 ? 'ritiro' : 'svincolati';
  return `<h3 style="margin-top:14px">Carriera</h3>${rows ? `<table><tr><th>Stagione</th><th>Squadra</th><th>Cat.</th><th class="n">Pres.</th><th class="n">Gol</th><th class="n">Assist</th><th class="n">Media</th></tr>${rows}</table>` : '<p class="mute">Nessuna stagione registrata.</p>'}
    ${tr.length ? `<h3 style="margin-top:14px">Trasferimenti</h3><table>${tr.map(r => `<tr><td>${seasonLabel(r[0])}</td><td>${nm(r[6])} → ${nm(r[7])}</td><td class="mute">${esc(String(r[8]))}</td><td class="n">${r[9] ? eur(r[9]) : ''}</td></tr>`).join('')}</table>` : ''}
    ${x.tro && x.tro.length ? `<h3 style="margin-top:14px">Trofei</h3><div>${x.tro.slice().reverse().map(t => '🏆 ' + esc(t)).join('<br>')}</div>` : ''}`;
}

/* ---------- ex compagni e ex allenatori ---------- */
function myStints() {
  const set = new Set(), add = (lab, cid) => { if (cid == null || !lab) return; set.add(+String(lab).slice(0, 4) + ':' + cid); };
  (S.hist || []).forEach(h => add(h.stagione, h.clubId));
  ((S.coach && S.coach.hist) || []).forEach(h => add(h.stagione, h.clubId));
  ((S.exec && S.exec.hist) || []).forEach(h => add(h.stagione, h.clubId));
  return set;
}
function myClubNow() {
  if (S.mode === 'coach') return S.coach && S.coach.job ? S.coach.job.clubId : null;
  if (S.mode === 'exec') return S.exec && S.exec.job ? S.exec.job.clubId : null;
  return S.player && S.player.clubId != null && S.player.status !== 'retired' ? S.player.clubId : null;
}
function sharedSeasons(x, set) { set = set || myStints(); return (x.h || []).filter(h => (h[2] == null || h[2] > 0 || h.length === 3) && set.has(h[0] + ':' + h[1])).length; }
function exNote(k, title, body) {
  const key = k + ':' + S.season; S.exSeen = S.exSeen || []; if (S.exSeen.includes(key)) return; S.exSeen.push(key); if (S.exSeen.length > 300) S.exSeen.shift();
  addMsg('Spogliatoio', title, body);
}
// V.0.25.3: dove e in che ruoli siete stati insieme
function myStintRoles() {
  const m = new Map(), add = (lab, cid, r) => { if (cid == null || !lab) return; const k = +String(lab).slice(0, 4) + ':' + cid; if (!m.has(k)) m.set(k, r); };
  (S.hist || []).forEach(h => add(h.stagione, h.clubId, 'calciatore'));
  ((S.coach && S.coach.hist) || []).forEach(h => add(h.stagione, h.clubId, String(h.ruolo || 'allenatore').toLowerCase()));
  ((S.exec && S.exec.hist) || []).forEach(h => add(h.stagione, h.clubId, String(h.ruolo || 'dirigente').toLowerCase()));
  return m;
}
function exWhere(x, roles) {
  roles = roles || myStintRoles();
  const by = {};
  (x.h || []).forEach(h => { const k = h[0] + ':' + h[1]; if (!roles.has(k)) return; const b = by[h[1]] || (by[h[1]] = { s: [], r: new Set() }); b.s.push(h[0]); b.r.add(roles.get(k)); });
  const pos = typeof bestPos === 'function' && typeof PG !== 'undefined' ? (PG[bestPos(x)] || '').toLowerCase() : '';
  return Object.entries(by).map(([cid, b]) => { const s = b.s.sort(), c = club(+cid);
    return `${c ? c.name : '?'} (${s[0]}${s.length > 1 ? '–' + (s[s.length - 1] + 1) : '/' + String(s[0] + 1).slice(2)}): tu ${[...b.r].join(' e ')}, lui ${pos || 'giocatore'}`; }).join('; ');
}
function exMatesHTML() {
  if (typeof DB === 'undefined' || !DB || !DB.pl) return '';
  const roles = myStintRoles(); if (!roles.size) return '';
  const set = new Set(roles.keys()), l = [];
  for (const id in DB.pl) { const x = DB.pl[id], n = sharedSeasons(x, set); if (n >= 1) l.push([x, n]); }
  if (!l.length) return '';
  l.sort((a, b) => b[1] - a[1] || b[0].ovr - a[0].ovr);
  const now = myClubNow();
  return `<div class="card" style="grid-column:1/-1"><h3>Vecchie conoscenze (${l.length})</h3><table class="stack"><tr><th>Chi</th><th class="n">Stagioni insieme</th><th>Dove e in che ruoli</th><th>Oggi</th></tr>
    ${l.slice(0, 40).map(([x, n]) => `<tr><td>${typeof mkPlLink === 'function' ? mkPlLink(x) : esc(x.nome + ' ' + x.cognome)}</td><td class="n">${n}</td><td style="font-size:.85rem">${esc(exWhere(x, roles))}</td><td>${x.cl >= 0 && club(x.cl) ? esc(club(x.cl).name) + (x.cl === now ? ' <span class="pill">con te</span>' : '') : x.cl === -2 ? 'ritirato' : 'svincolato'}</td></tr>`).join('')}</table>
    <p class="mute" style="font-size:.78rem">Compagni, giocatori allenati e giocatori delle società dove hai lavorato, dalle stagioni concluse.</p></div>`;
}
const exRole = () => S.mode === 'coach' ? 'allenato' : S.mode === 'exec' ? 'avuto in squadra' : 'giocato insieme a';
// prima di una partita: chi ritrovi nella squadra avversaria (giocatori e allenatore)
function exMatch(oppId, ids) {
  if (typeof DB === 'undefined' || !DB || typeof oppId !== 'number') return [];
  const set = myStints(); if (!set.size) return [];
  const out = [];
  ids.forEach(id => { const x = typeof psDbOf === 'function' ? psDbOf(id) : null; if (!x) return; const n = sharedSeasons(x, set); if (n >= 2) out.push([x, n]); });
  const z = typeof coachOfClub === 'function' ? coachOfClub(oppId, 'S') : null, zn = z ? (z.h || []).filter(h => h[2] && set.has(h[0] + ':' + h[1])).length : 0;
  if (out.length || zn >= 2) exNote('m' + oppId + ':' + S.week, 'Contro ' + club(oppId).name + ' ritrovi delle vecchie conoscenze',
    (out.length ? out.map(([x, n]) => `${x.nome} ${x.cognome}: ${n} stagioni insieme — ${exWhere(x)}`).join('\n') + '\n' : '') + (zn >= 2 ? `In panchina c'è ${z.name}: ${zn} stagioni nello stesso club.\n` : '') + '\nSarà una partita particolare.');
  return out.map(([x]) => x.id);
}
// un ex compagno arriva nella tua squadra
function exArrive(x, to) {
  if (to == null || to < 0 || to !== myClubNow()) return;
  const n = sharedSeasons(x); if (n < 2) return;
  exNote('a' + x.id, 'Ritrovi ' + x.nome + ' ' + x.cognome, `${x.nome} ${x.cognome} arriva da noi: avete passato ${n} stagioni nello stesso club (${exWhere(x)}). Una faccia amica nello spogliatoio.`);
}
