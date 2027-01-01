/* Novanta — giocatori più ricchi (V.0.20.2)
   - Stile di gioco oltre alla posizione (difensore che marca o che imposta, regista, incursore, punta di peso…),
     ricavato dagli attributi: in Cerca giocatori (anche come filtro), in Tattica, in Squadra, nelle schede.
   - Prima e seconda nazionalità, con la bandiera; stranieri nelle squadre italiane (soprattutto in Serie A e B).
   - Carriera più ricca per tutti: stagione per stagione presenze, gol, assist, media voto; trasferimenti; trofei.
   - Notizie quando ritrovi un ex compagno o un ex allenatore con cui hai passato almeno due stagioni. */

/* ---------- stile di gioco ---------- */
const STY = {   // V.0.25.6: più interpretazioni per ogni posizione
  P: [['tra i pali', { rif: 2, pre: 2 }], ['di movimento', { pas: 2, vel: 1, dec: 1 }], ['dominatore dell\'area', { pos: 2, for: 1.5 }], ['portiere-libero', { vel: 1.5, dec: 1.5, pas: 1 }], ['para-rigori', { rif: 2.5, det: 1 }]],
  DC: [['marcatore', { mar: 2, con: 1.5 }], ['impostatore', { pas: 2, tec: 1, dec: 1 }], ['colosso aereo', { for: 2, pos: 1 }], ['veloce in copertura', { vel: 2, pos: 1 }], ['libero', { pos: 2, dec: 1.5, pas: 1 }], ['braccetto della difesa a tre', { vel: 1, pas: 1, con: 1, res: 1 }], ['leader della difesa', { det: 2, pos: 1.5, mar: 1 }]],
  T: [['di spinta', { vel: 1.5, res: 1, dri: 1 }], ['difensivo', { mar: 1.5, con: 1, pos: 1 }], ['crossatore', { pas: 2, tec: 1 }], ['a tutta fascia', { res: 2, vel: 1.5 }], ['che entra nel campo', { pas: 1.5, dec: 1.5, tec: 1 }], ['terzino bloccato', { mar: 2, pos: 1.5 }]],
  MED: [['incontrista', { con: 2, mar: 1, res: 1 }], ['regista basso', { pas: 2, dec: 1, tec: 1 }], ['schermo davanti alla difesa', { pos: 2, con: 1.5 }], ['mediano di corsa', { res: 2, con: 1 }]],
  CC: [['box to box', { res: 2, tir: 1, con: 1 }], ['regista', { pas: 2, dec: 1.5, tec: 1 }], ['tuttocampista', { dec: 1, res: 1, pas: 1, con: 1 }], ['centrocampista difensivo', { con: 1.5, pos: 1.5, mar: 1 }], ['metronomo', { pas: 2.5, tec: 1 }]],
  MEZ: [['incursore', { tir: 1.5, res: 1, vel: 1 }], ['mezzala di qualità', { tec: 1.5, pas: 1, dri: 1 }], ['mezzala di corsa', { res: 2, con: 1 }], ['mezzala offensiva', { tir: 1, dri: 1, pas: 1 }]],
  TRQ: [['fantasista', { dri: 2, tec: 1.5 }], ['rifinitore', { pas: 2, dec: 1 }], ['seconda punta', { tir: 2, vel: 1 }], ['trequartista d\'inserimento', { tir: 1.5, res: 1, pos: 1 }], ['regista avanzato', { pas: 2, tec: 1.5, dec: 1 }]],
  E: [['tornante', { res: 1.5, con: 1 }], ['dribblatore', { dri: 2, vel: 1 }], ['crossatore', { pas: 2, tec: 1 }], ['a tutta fascia', { res: 2, vel: 1 }], ['esterno che accentra', { tir: 1.5, dri: 1 }]],
  A: [['ala dribblatrice', { dri: 2, vel: 1 }], ['ala che accentra e tira', { tir: 2, dri: 1 }], ['velocista', { vel: 2.5 }], ['ala classica da cross', { pas: 2, vel: 1 }], ['attaccante esterno', { tir: 1.5, pos: 1, vel: 1 }], ['ala di lavoro', { res: 1.5, con: 1, pas: 1 }]],
  PC: [['punta di peso', { for: 2, tir: 1 }], ['rapace d\'area', { tir: 2, pos: 1, dec: 1 }], ['falso nove', { tec: 1.5, pas: 1.5, dri: 1 }], ['attaccante di profondità', { vel: 2, tir: 1 }], ['centravanti', { tir: 1.5, for: 1, pos: 1 }], ['attaccante boa', { for: 2.5, tec: 1, pas: 0.5 }], ['seconda punta', { tir: 1.5, dri: 1, pas: 1 }], ['punta di manovra', { pas: 1.5, tec: 1.5, dec: 1 }], ['bomber', { tir: 2.5, det: 1 }]]
};
// quanto ogni interpretazione segna e fa segnare (calciatore)
const STY_FX = { 'rapace d\'area': [1.3, 0.8], 'bomber': [1.35, 0.75], 'attaccante boa': [0.85, 1.35], 'falso nove': [0.8, 1.45], 'seconda punta': [1, 1.25], 'punta di manovra': [0.85, 1.35], 'centravanti': [1.1, 0.95],
  'attaccante di profondità': [1.15, 0.9], 'punta di peso': [1.1, 1], 'fantasista': [1, 1.25], 'rifinitore': [0.8, 1.45], 'trequartista d\'inserimento': [1.25, 0.9], 'regista avanzato': [0.75, 1.4],
  'ala che accentra e tira': [1.25, 0.9], 'ala classica da cross': [0.75, 1.4], 'attaccante esterno': [1.2, 0.9], 'incursore': [1.3, 0.9], 'mezzala offensiva': [1.1, 1.15], 'esterno che accentra': [1.2, 0.9],
  'crossatore': [0.8, 1.35], 'di spinta': [1, 1.2], 'a tutta fascia': [1, 1.15], 'regista': [0.8, 1.3], 'metronomo': [0.7, 1.3], 'box to box': [1.15, 1] };

const STY_G = { P: 'P', DC: 'DC', TS: 'T', TD: 'T', MED: 'MED', CC: 'CC', MEZ: 'MEZ', TRQ: 'TRQ', ES: 'E', ED: 'E', AS: 'A', AD: 'A', PC: 'PC' };
function styleOf(x) {
  if (!x || typeof bestPos !== 'function') return null;
  const g = STY_G[bestPos(x)] || (x.ruolo === 'P' ? 'P' : x.ruolo === 'D' ? 'DC' : x.ruolo === 'C' ? 'CC' : 'PC');
  const at = x.at || (typeof cmAt === 'function' ? cmAt(x) : null); if (!at) return null;
  const l = STY[g]; let best = l[0], bv = -1e9;
  l.forEach(s => { const w = s[1], tot = Object.values(w).reduce((a, b) => a + b, 0), v = Object.entries(w).reduce((a, [k, q]) => a + (at[k] || 8) * q, 0) / tot; if (v > bv) { bv = v; best = s; } });
  return { k: g + ':' + best[0], n: best[0], g };
}
// l'interpretazione del ruolo del calciatore: scelta da lui o, se non sceglie, quella che gli viene meglio
function myStyle() {
  const p = S.player, g = STY_G[typeof myNat === 'function' ? myNat() : 'PC'] || 'PC';
  if (p.sty && p.sty.startsWith(g + ':') && STY[g].some(s => g + ':' + s[0] === p.sty)) return { k: p.sty, n: p.sty.slice(g.length + 1), g };
  const at = p.attrs, l = STY[g]; let best = l[0], bv = -1e9;
  l.forEach(s => { const w = s[1], tot = Object.values(w).reduce((a, b) => a + b, 0), v = Object.entries(w).reduce((a, [k, q]) => a + (at[k] || 8) * q, 0) / tot; if (v > bv) { bv = v; best = s; } });
  return { k: g + ':' + best[0], n: best[0], g, auto: true };
}
function myStyleFx() { const s = myStyle(); return STY_FX[s.n] || [1, 1]; }
function myStyleSel() {
  const p = S.player, s = myStyle(), g = s.g, auto = (() => { const q = p.sty; p.sty = null; const r = myStyle(); p.sty = q; return r.n; })();
  return `<select id="stySel" style="width:auto;max-width:100%">${STY[g].map(([n]) => `<option value="${g}:${esc(n)}" ${s.n === n ? 'selected' : ''}>${esc(n)}${n === auto ? ' (ti viene meglio)' : ''}</option>`).join('')}</select>`;
}
function styTag(x) { const s = styleOf(x); return s ? `<span class="mute" style="font-size:.75rem;font-style:italic">${esc(s.n)}</span>` : ''; }
function styOptions(sel) { return Object.entries(STY).map(([g, l]) => `<optgroup label="${({ P: 'Portiere', DC: 'Difensore centrale', T: 'Terzino', MED: 'Mediano', CC: 'Centrocampista centrale', MEZ: 'Mezzala', TRQ: 'Trequartista', E: 'Esterno', A: 'Ala', PC: 'Punta' })[g]}">${l.map(s => `<option value="${g}:${s[0]}" ${sel === g + ':' + s[0] ? 'selected' : ''}>${s[0]}</option>`).join('')}</optgroup>`).join(''); }

/* ---------- nazionalità ---------- */
const ISO2 = { MEX: 'MX', KSA: 'SA', ITA: 'IT', ENG: 'GB', SCO: 'GB', ESP: 'ES', GER: 'DE', FRA: 'FR', POR: 'PT', NED: 'NL', BRA: 'BR', ARG: 'AR', URU: 'UY', COL: 'CO', ECU: 'EC', PAR: 'PY', SEN: 'SN', CIV: 'CI', NGA: 'NG', GHA: 'GH', MAR: 'MA', CMR: 'CM', MLI: 'ML',
  CRO: 'HR', SRB: 'RS', POL: 'PL', CZE: 'CZ', UKR: 'UA', HUN: 'HU', ROU: 'RO', SLO: 'SI', NOR: 'NO', SWE: 'SE', DEN: 'DK', FIN: 'FI', BEL: 'BE', SUI: 'CH', AUT: 'AT', IRL: 'IE', TUR: 'TR', GRE: 'GR', ALB: 'AL', SVK: 'SK', BUL: 'BG', BIH: 'BA', MKD: 'MK', ISL: 'IS', CYP: 'CY', ISR: 'IL', ALG: 'DZ', TUN: 'TN', USA: 'US', JPN: 'JP', KOR: 'KR', SUR: 'SR', CPV: 'CV', JAM: 'JM', GEO: 'GE', ARM: 'AM', AZE: 'AZ', KAZ: 'KZ', NIR: 'GB', WAL: 'GB', KOS: 'XK', MNE: 'ME', MLT: 'MT', LUX: 'LU', EST: 'EE', LVA: 'LV', LTU: 'LT', FRO: 'FO', AND: 'AD', GIB: 'GI', SMR: 'SM' };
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
function exNote(k, title, body, pre) {
  const key = k + ':' + S.season; S.exSeen = S.exSeen || []; if (S.exSeen.includes(key)) return; S.exSeen.push(key); if (S.exSeen.length > 300) S.exSeen.shift();
  const m = addMsg('Spogliatoio', title, body); if (m && pre) m.pre = 1;   // V.0.44.0: le notizie della vigilia arrivano prima della partita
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
    const per = s[0] + (s.length > 1 ? '–' + (s[s.length - 1] + 1) : '/' + String(s[0] + 1).slice(2)), r = [...b.r];
    const how = r.map(q => q === 'calciatore' ? 'compagni di squadra' : /allenator|vice|collaborator|tecnico|preparator|mister/.test(q) ? (/vice|collaborator|preparator/.test(q) ? `lo hai allenato da ${q}` : 'lo hai allenato') : `eri ${/^[aeiou]/.test(q) ? "l'" : 'il '}${q} della società`).filter((v, i, a) => a.indexOf(v) === i).join(', poi ');
    return `${c ? c.name : '?'}, ${per}: ${how}${pos ? ` (lui ${pos})` : ''}`; }).join('; ');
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
    (out.length ? out.map(([x, n]) => `${x.nome} ${x.cognome}: ${n} stagioni insieme — ${exWhere(x)}`).join('\n') + '\n' : '') + (zn >= 2 ? `In panchina c'è ${z.name}: ${zn} stagioni nello stesso club.\n` : '') + '\nSarà una partita particolare.', 1);
  return out.map(([x]) => x.id);
}
// un ex compagno arriva nella tua squadra
function exArrive(x, to) {
  if (to == null || to < 0 || to !== myClubNow()) return;
  const n = sharedSeasons(x); if (n < 2) return;
  exNote('a' + x.id, 'Ritrovi ' + x.nome + ' ' + x.cognome, `${x.nome} ${x.cognome} arriva da noi: avete passato ${n} stagioni nello stesso club (${exWhere(x)}). Una faccia amica nello spogliatoio.`);
}

/* ---------- V.0.25.4: le figure della società, le stesse in tutte le modalità ----------
   Presidente (con il suo mestiere e il suo carattere), amministratore delegato, direttore sportivo, segretario,
   team manager, addetto stampa, responsabile del settore giovanile, magazziniere: con nome, età, da quando ci sono.
   Firmano i messaggi della società; da allenatore ci parli e il carattere del presidente pesa su fiducia ed esonero. */
const FIG_R = { pres: 'Presidente', ad: 'Amministratore delegato', ds: 'Direttore sportivo', seg: 'Segretario', tm: 'Team manager', stampa: 'Addetto stampa', rsg: 'Responsabile del settore giovanile', mag: 'Magazziniere' };
const FIG_CAR = { paz: ['paziente', 'aspetta prima di cambiare allenatore'], imp: ['impulsivo', 'reagisce subito alle sconfitte'], amb: ['ambizioso', 'vuole sempre di più'], avaro: ['attento ai conti', 'difficile strappargli soldi'], pass: ['tifoso appassionato', 'vive le partite come in curva'], cal: ['calmo e riservato', 'parla poco, decide con la testa'] };
const FIG_JOB = ['imprenditore edile', 'industriale del mobile', 'commercialista', 'titolare di una catena di supermercati', 'avvocato', 'produttore di vino', 'concessionario d\'auto', 'farmacista', 'imprenditore dei trasporti', 'ristoratore', 'imprenditore agricolo', 'notaio', 'industriale tessile', 'titolare di un\'impresa di pulizie', 'imprenditore del turismo'];
function figRoles(c) {
  if (!c) return [];
  if (c.nat || c.tier <= 2) return ['pres', c.tier <= 1 || c.nat ? 'ad' : null, 'ds', 'seg', 'tm', 'stampa', 'rsg', 'mag'].filter(Boolean);
  return c.tier <= 5 ? ['pres', 'ds', 'seg', 'tm', 'rsg', 'mag'] : ['pres', 'ds', 'seg', 'mag'];
}
function figMake(c, r) {
  const big = c.nat || c.tier <= 1;
  return { n: (c.nat && typeof natPerson === 'function' && natPerson(c.nat)) || pick(NOMI) + ' ' + pick(COGNOMI), eta: r === 'pres' ? rint(42, 79) : r === 'mag' ? rint(38, 74) : rint(29, 66), car: pick(Object.keys(FIG_CAR)),
    job: r === 'pres' ? (big && R() < 0.4 ? pick(['fondo d\'investimento americano', 'gruppo industriale', 'imprenditore della moda', 'famiglia di industriali']) : pick(FIG_JOB)) : null, since: S.season - rint(0, r === 'mag' ? 25 : 12), rel: 50 };
}
function figsOf(cid) {
  const c = club(cid); if (!c || c.parent != null && club(c.parent)) return c && c.parent != null ? figsOf(c.parent) : {};
  const F = S.figs || (S.figs = {}), f = F[cid] || (F[cid] = {});
  figRoles(c).forEach(r => { if (!f[r]) f[r] = figMake(c, r); });
  if (f.ds && typeof cmDS === 'function') f.ds.n = cmDS(c);
  return f;
}
// chi sei tu, se sei una figura della società (DS, direttore tecnico, presidente)
function figMe(cid) {
  if (S.mode !== 'exec' || !S.exec || !S.exec.job || S.exec.job.clubId !== cid) return null;
  const r = S.exec.job.role; return r === 'pres' ? 'pres' : r === 'ds' || r === 'dt' ? 'ds' : r === 'rsg' ? 'rsg' : null;
}
function figName(cid, r) { if (figMe(cid) === r) return S.player.nome + ' ' + S.player.cognome; const f = figsOf(cid)[r]; return f ? f.n : ''; }
// i messaggi della società hanno la firma della persona
let FIG_IDX = null;
function figSign(from) {
  if (typeof from !== 'string' || !S || !S.clubs) return from;
  const m = /^(Presidente|Direttore sportivo|DS|Segreteria|Società) — (.+)$/.exec(from); if (!m) return from;
  if (!FIG_IDX || FIG_IDX.n !== S.clubs.length) { FIG_IDX = new Map(); S.clubs.forEach(c => { if (!FIG_IDX.has(c.name)) FIG_IDX.set(c.name, c); }); FIG_IDX.n = S.clubs.length; }
  const c = FIG_IDX.get(m[2]); if (!c || c.nat) return from;
  const r = { Presidente: 'pres', 'Direttore sportivo': 'ds', DS: 'ds', Segreteria: 'seg', Società: null }[m[1]];
  if (!r) return from;
  if (figMe(c.id) === r) return from;
  const f = figsOf(c.id)[r]; if (!f) return from;
  return (r === 'pres' ? 'Presidente ' : r === 'ds' ? 'DS ' : 'Segretario ') + f.n + ' — ' + m[2];
}
function figsHTML(cid, actions) {
  const c = club(cid), f = figsOf(cid), me = figMe(cid);
  const rows = figRoles(c).filter(r => f[r]).map(r => { const x = f[r], mine = me === r;
    return `<tr><td><b>${esc(FIG_R[r])}</b></td><td>${mine ? '<b>tu</b>' : esc(x.n) + ` <span class="mute">${x.eta + (S.season - 2026)} anni</span>`}</td>
      <td style="font-size:.85rem">${mine ? '' : (x.job ? esc(x.job) + ' · ' : '') + (['pres', 'ad', 'ds'].includes(r) ? esc(FIG_CAR[x.car][0]) + ' · ' : '') + (x.since < S.season ? `in società dal ${x.since}` : 'nuovo')}</td>
      ${actions ? `<td style="white-space:nowrap">${figRelBar(cid, r)}</td><td class="n">${figActBtn(cid, r)}</td>` : ''}</tr>`; }).join('');
  return `<table class="stack">${rows}</table>`;
}
function figRelBar(cid, r) {
  const v = figRel(cid, r); if (v == null) return '';
  return uiBar(v, { w: 90, title: 'Rapporto con te: ' + Math.round(v) + '/100' });
}
function figRel(cid, r) {
  const co = S.coach; if (S.mode !== 'coach' || !co || !co.job || co.job.clubId !== cid) return null;
  if (r === 'pres' && co.board && co.job.role === 'capo') return co.board.conf;
  const f = figsOf(cid)[r]; return f ? f.rel : null;
}
/* da allenatore: parlare con le figure della società (una volta ogni qualche settimana) */
const FIG_ACT = {
  pres: ['Parla con il presidente', 6], ds: ['Confronto con il DS', 4], tm: ['Chiedi al team manager di curare il gruppo', 5],
  rsg: ['Fatti segnalare i migliori del vivaio', 8], stampa: ['Prepara con l\'addetto stampa la comunicazione', 6], seg: ['Passa in segreteria', 8], mag: ['Un caffè con il magazziniere', 8], ad: ['Incontro con l\'amministratore delegato', 8]
};
function figActBtn(cid, r) {
  const co = S.coach; if (S.mode !== 'coach' || !co || !co.job || co.job.clubId !== cid || co.job.role !== 'capo' || !FIG_ACT[r]) return '';
  const cd = (co.figCd || {})[r] || 0, now = S.season * 60 + S.week;
  return cd > now ? `<span class="mute" style="font-size:.8rem">tra ${cd - now} sett.</span>` : `<button data-fig="${r}">${esc(FIG_ACT[r][0])}</button>`;
}
function figAct(r) {
  const co = S.coach, j = co && co.job; if (!j || j.role !== 'capo') return '';
  const c = club(j.clubId), f = figsOf(c.id)[r], now = S.season * 60 + S.week; if (!f) return '';
  co.figCd = co.figCd || {}; if ((co.figCd[r] || 0) > now) return 'Ne avete parlato da poco';
  co.figCd[r] = now + FIG_ACT[r][1];
  const b = co.board, t = co.team, pos = b && b.exp && typeof teamPosition === 'function' ? teamPosition() : null, good = pos != null && b.exp ? pos <= b.exp : true;
  const from = (r === 'ds' ? 'DS' : FIG_R[r]) + ' ' + f.n + ' — ' + c.name; let txt = '';
  if (r === 'pres') {
    if (b) { const d = good ? (f.car === 'amb' ? 2 : 4) : f.car === 'imp' ? -2 : f.car === 'paz' ? 3 : 1; b.conf = clamp(b.conf + d, 0, 100);
      txt = good ? `«Mister, si vede il lavoro. ${f.car === 'amb' ? 'Però non accontentiamoci: voglio di più.' : 'Andiamo avanti così.'}»` : f.car === 'imp' ? '«Le chiacchiere non mi interessano: voglio i risultati, e subito.»' : f.car === 'paz' ? '«Lo so che è un momento difficile. Ho fiducia in lei, ma serve una svolta.»' : '«Capisco. Vediamo le prossime partite.»'; }
  } else if (r === 'ds') {
    f.rel = clamp(f.rel + 6, 0, 100); const m = co.cm, open = typeof mkSess === 'function' && mkSess(c.tier).open;
    if (m && open && f.rel >= 60) { const add = Math.round((m.budget || 0) * 0.05 / 500) * 500; if (add > 0) { m.budget += add; txt = `«Ho parlato con la proprietà: per il mercato ci sono altri ${eur(add)}. Usiamoli bene.»`; } }
    if (!txt) txt = '«Ci sentiamo spesso, mister: sui nomi del mercato ragioniamo insieme.» Il rapporto con il DS migliora.';
  } else if (r === 'tm') { f.rel = clamp(f.rel + 5, 0, 100); if (t) t.morale = clamp(t.morale + 3, 10, 100); txt = 'Trasferte, orari, cene: il team manager sistema tutto. Il gruppo è più sereno (morale +3).'; }
  else if (r === 'rsg') { f.rel = clamp(f.rel + 5, 0, 100); const l = typeof cmViv === 'function' ? cmViv(typeof cmState === 'function' ? cmState() : {}) : [];
    const best = l.slice().sort((a, b2) => (b2.pot || b2.ovr) - (a.pot || a.ovr)).slice(0, 3);
    txt = best.length ? '«I ragazzi da tenere d\'occhio: ' + best.map(x => `${x.nome} ${x.cognome} (${x.eta} anni, ${ROLES[x.ruolo] ? ROLES[x.ruolo].name.toLowerCase() : x.ruolo})`).join(', ') + '. Li può aggregare quando vuole.»' : '«In questo momento nel vivaio non c\'è nessuno pronto per la prima squadra.»'; }
  else if (r === 'stampa') { f.rel = clamp(f.rel + 5, 0, 100); if (b) b.conf = clamp(b.conf + 1, 0, 100); txt = 'Conferenze e interviste preparate insieme: i giornali ti trattano meglio (fiducia della società +1).'; }
  else if (r === 'mag') { f.rel = clamp(f.rel + 8, 0, 100); if (t) t.morale = clamp(t.morale + 1, 10, 100); txt = pick(['«Mister, qui sono passati tanti allenatori. Quelli bravi ascoltavano lo spogliatoio: i ragazzi la stimano.»', '«Le dico una cosa: il capitano ha qualche problema a casa. Gli stia vicino.»', '«Le maglie della domenica sono pronte. E il caffè è sempre caldo, quando vuole.»']); }
  else if (r === 'seg') { f.rel = clamp(f.rel + 4, 0, 100); txt = 'Tesseramenti, visite mediche, rimborsi: tutto in ordine. Il segretario ti ringrazia per l\'attenzione.'; }
  else if (r === 'ad') { if (b) b.conf = clamp(b.conf + (good ? 3 : 0), 0, 100); txt = good ? '«I conti tornano e la squadra va: così si lavora bene.»' : '«I risultati pesano anche sul bilancio, mister.»'; }
  addMsg(from, FIG_ACT[r][0], txt);
  return 'Fatto: la risposta è in Posta';
}
// il carattere del presidente pesa sulla fiducia e sull'esonero (allenatore)
function figPresCar(cid) { const f = figsOf(cid).pres; return f ? f.car : null; }
function figSackAt(cid) { const k = figPresCar(cid); return k === 'imp' ? 18 : k === 'paz' ? 7 : 12; }
function figConfMul(cid) { const k = figPresCar(cid); return k === 'imp' ? 1.3 : k === 'paz' || k === 'cal' ? 0.8 : 1; }

/* ---------- V.0.26.0: legami che durano negli anni e scelte che hanno conseguenze ----------
   Legami: amici, rivali, mentori, allenatori, presidenti e DS con cui hai avuto un rapporto forte. Restano quando le strade
   si dividono: si consumano se non li curi, si rinforzano se ti fai sentire. Portano conseguenze vere: un amico ti segnala
   alla sua nuova società, il vecchio mister ti vuole, il presidente che ti stimava ti richiama; un rivale ti provoca,
   l'allenatore con cui è finita male ti chiude la porta. Scelte: alcune decisioni lasciano un ricordo che torna dopo. */
const BOND_T = { amico: ['Amico', '🤝'], rivale: ['Rivale', '⚡'], mentore: ['Mentore', '🎓'], mister: ['Allenatore', '📋'], pres: ['Presidente', '🏛'], ds: ['Direttore sportivo', '💼'], allievo: ['Giocatore che hai allenato', '⭐'] };
function bonds() { return S.bond || (S.bond = {}); }
function bondNow() { return S.season * 52 + S.week; }
function bondSet(key, o, v) {
  const B = bonds(), b = B[key] || (B[key] = Object.assign({ v: 0, s: S.season, lc: bondNow() }, o));
  Object.assign(b, o, { k: key }); if (v != null) b.v = clamp(Math.round(v), -100, 100);
  return b;
}
function bondAdd(key, d) { const b = bonds()[key]; if (!b) return null; b.v = clamp(Math.round(b.v + d), -100, 100); b.lc = bondNow(); return b; }
function bondOfDb(id) { return bonds()['p' + id] || null; }
function bondCoach(id) { return bonds()['c' + id] || null; }
function bondClubBlock(cid) {   // chi ti chiude la porta: un allenatore o un presidente con cui è finita male
  const B = bonds(); const z = typeof coachOfClub === 'function' && typeof dbOn === 'function' && dbOn() ? coachOfClub(cid, 'S') : null;
  if (z && B['c' + z.id] && B['c' + z.id].v <= -40) return B['c' + z.id];
  const pb = B['pres' + cid]; if (pb && pb.v <= -40) return pb;
  return typeof bondDsBlock === 'function' ? bondDsBlock(cid) : null;
}
// ogni settimana: nascono e si aggiornano i legami (calciatore, allenatore, dirigente)
function bondWeek() {
  const now = bondNow();
  // il tempo consuma i legami che non curi (non con chi hai vicino)
  Object.values(bonds()).forEach(b => { if (now - (b.lc || 0) > 8) b.v = Math.round(b.v * 0.996 * 10) / 10; });
  for (const [k, b] of Object.entries(bonds())) if (Math.abs(b.v) < 8 && now - (b.lc || 0) > 104) delete bonds()[k];
  const who = !S.mode || S.mode === 'player' ? 'player' : S.mode;
  if (who === 'player') bondWeekPlayer(now); else if (who === 'coach') bondWeekCoach(now); else bondWeekExec(now);
  bondConseq(now, who);
  if (typeof rulesWeek === 'function') rulesWeek();   // V.0.41.0: riforme dei campionati
  if (typeof ivWeek === 'function') ivWeek();   // V.0.46.0: le interviste
  if (typeof vitaWeek === 'function') vitaWeek();   // V.0.27.0: la vita fuori dal campo
  fwWeek();   // V.0.27.1: i saluti
  if (typeof ambWeek === 'function') ambWeek();   // V.0.28.0: la lingua all'estero (allenatore e dirigente)
  if (typeof langWeek === 'function') langWeek();   // V.0.28.2: il corso di lingua
  S.bondCd = S.bondCd || {};
  if (typeof bondLife === 'function') bondLife(now, who);
  if (typeof cMemRun === 'function') cMemRun(now, who);
}
function bondWeekPlayer(now) {
  const p = S.player, c = myClub(); if (!c || p.status === 'retired') return;
  // compagni: amici e rivali (con il nome, la società, la stagione)
  (typeof mates === 'function' ? mates() : []).forEach(x => {
    const v = relOf(x), id = typeof x.id === 'number' && DB && DB.pl && DB.pl[x.id] ? x.id : x.db != null ? x.db : null, key = id != null ? 'p' + id : 'm' + x.id;
    if (v >= 45 || v <= -35 || bonds()[key]) {
      const tag = relTag(x)[0], t = v <= -35 ? 'rivale' : tag === 'mentore' ? 'mentore' : 'amico';
      const b = bondSet(key, { n: x.nome + ' ' + x.cognome, t, c: c.id, db: id }); b.v = Math.round(v); b.lc = now;
    }
  });
  // l'allenatore: com'è finita
  const m = typeof myMister === 'function' ? myMister() : null, prev = S.bondMis;
  if (prev && (!m || m.id !== prev.id || prev.club !== c.id)) {
    if (prev.fid >= 72 || prev.fid <= 22) bondSet(prev.id != null ? 'c' + prev.id : 'cm' + prev.n, { n: prev.n, t: 'mister', c: prev.club, co: prev.id }, prev.fid >= 72 ? 45 + (prev.fid - 72) : -40 - (22 - prev.fid));
    if (m) { const b = m.id != null ? bondCoach(m.id) : null;   // ritrovi un allenatore che conosci
      if (b && Math.abs(b.v) >= 30) { p.fid = clamp(p.fid + (b.v > 0 ? 18 : -18), 0, 100); bondAdd(b.k, b.v > 0 ? 5 : -3);
        addMsg('Mister ' + m.name, b.v > 0 ? 'Ci ritroviamo!' : 'Di nuovo insieme…', b.v > 0 ? `Il nuovo allenatore è ${m.name}: ti conosce e ti stima. Si riparte con la sua fiducia.` : `Il nuovo allenatore è ${m.name}: tra voi non era finita bene. Dovrai riconquistarlo.`); } }
  }
  if (m) S.bondMis = { id: m.id, n: m.name, fid: p.fid, club: c.id };
}
function bondWeekCoach(now) {
  const co = S.coach, j = co && co.job, prev = S.bondJob;
  if (prev && (!j || j.clubId !== prev.club)) {   // fine di un incarico: il presidente e i giocatori
    if (prev.conf >= 72 || prev.conf <= 20) bondSet('pres' + prev.club, { n: prev.pres, t: 'pres', c: prev.club }, prev.conf >= 72 ? 50 : -50);
    (prev.fans || []).forEach(f => bondSet('p' + f.db, { n: f.n, t: 'allievo', c: prev.club, db: f.db }, f.v));
  }
  if (j && co.team) {
    const fans = co.team.roster.filter(x => x.db != null && x.um != null && (x.um >= 85 || x.um <= 12)).slice(0, 6).map(x => ({ db: x.db, n: x.nome + ' ' + x.cognome, v: x.um >= 85 ? 45 : -40 }));
    S.bondJob = { club: j.clubId, conf: co.board ? co.board.conf : 55, pres: typeof figName === 'function' ? figName(j.clubId, 'pres') : 'il presidente', fans };
  } else S.bondJob = null;
}
function bondWeekExec(now) {
  const e = S.exec, j = e && e.job, prev = S.bondJob;
  if (prev && (!j || j.clubId !== prev.club)) {
    if (prev.rel >= 75 || prev.rel <= 25) bondSet(prev.co != null ? 'c' + prev.co : 'cm' + prev.mis, { n: prev.mis, t: 'mister', c: prev.club, co: prev.co }, prev.rel >= 75 ? 45 : -40);
    if (prev.role !== 'pres' && (prev.conf >= 72 || prev.conf <= 20)) bondSet('pres' + prev.club, { n: prev.pres, t: 'pres', c: prev.club }, prev.conf >= 72 ? 50 : -50);
  }
  if (j && j.role !== 'pres') { const z = typeof coachOfClub === 'function' && dbOn() ? coachOfClub(j.clubId, 'S') : null, st = typeof dsSt === 'function' && e.cl ? dsSt() : null;
    S.bondJob = { club: j.clubId, role: j.role, rel: st ? st.rel : 55, co: z ? z.id : null, mis: z ? z.name : 'l\'allenatore', conf: e.board ? e.board.conf : 55, pres: typeof figName === 'function' ? figName(j.clubId, 'pres') : 'il presidente' }; }
  else S.bondJob = null;
}
// le conseguenze dei legami
function bondConseq(now, who) {
  const B = Object.values(bonds()); if (!B.length) return;
  S.bondCd = S.bondCd || {};
  const cd = (k, w) => { if (S.bondCd[k] && now - S.bondCd[k] < w) return false; S.bondCd[k] = now; return true; };
  // 1) ci si sente (al massimo un contatto ogni 10 settimane)
  if (R() < 0.12 && cd('contact', 10)) {
    const far = B.filter(b => Math.abs(b.v) >= 35 && !bondIsNear(b) && now - (b.lc || 0) >= 12 && !(S.bondCd['k' + b.k] && now - S.bondCd['k' + b.k] < 30));
    const b = far.length ? pick(far) : null;
    const cn = b && b.c != null && club(b.c) ? club(b.c).name : '';
    if (b) S.bondCd['k' + b.k] = now;
    if (b && who === 'player' && typeof spawnEvent === 'function' && !S.msgs.some(m => m.type === 'event' && m.state === 'open')) spawnEvent(EVENTS.find(e => e.k === (b.v > 0 ? 'legame' : 'legameNeg')), { key: b.k, name: b.n, club: cn, t: b.t, same: !!(myClub() && b.c === myClub().id) });
    else if (b && who !== 'player') { bondAdd(b.k, b.v > 0 ? 4 : -2); addMsg(b.n, b.v > 0 ? 'Un saluto da ' + b.n : b.n + ' parla di te', b.v > 0 ? `${b.n}, che hai conosciuto al ${cn}, ti scrive per sapere come va. Se vuoi, rispondi dalla pagina Carriera (Legami).` : `In un'intervista ${b.n} (al ${cn} non era finita bene) ti tira una frecciata. Puoi provare a chiarire dalla pagina Carriera (Legami).`); }
  }
  // 2) un amico ti segnala alla sua società; il vecchio mister ti vuole (calciatore)
  if (who === 'player' && S.player.status !== 'youth' && R() < 0.08 && cd('segnala', 16)) {
    const l = B.filter(b => b.v >= 50 && ((b.db != null && DB && DB.pl && DB.pl[b.db] && DB.pl[b.db].cl >= 0 && DB.pl[b.db].cl !== S.player.clubId) || (b.co != null && coachById(b.co) && coachById(b.co).cl >= 0 && coachById(b.co).cl !== S.player.clubId)));
    const b = l.length ? pick(l) : null;
    if (b) { const cid = b.co != null ? coachById(b.co).cl : DB.pl[b.db].cl, x = club(cid);
      if (x && !x.nat && Math.abs(x.str - ovr()) <= 7) { const sc = S.player.scouts || (S.player.scouts = {}), e = sc[cid] || (sc[cid] = { i: 0, n: 0 }); e.i = clamp(e.i + 30, 0, 100);
        addMsg(b.n, b.t === 'mister' ? 'Il tuo vecchio mister ti vuole' : 'Ho parlato di te', b.t === 'mister' ? `Ciao, sono ${b.n}. Al ${x.name} cerchiamo uno come te: ho fatto il tuo nome alla società. Se si apre qualcosa, ci pensi?` : `Ehi! Qui al ${x.name} ho parlato bene di te al direttore sportivo: ti seguono. Sarebbe bello tornare a giocare insieme.`); bondAdd(b.k, 3); } }
  }
  // 3) allenatore e dirigente senza lavoro (o a fine stagione): il presidente che ti stimava ti richiama
  if ((who === 'coach' || who === 'exec') && R() < 0.06 && cd('richiamo', 20)) {
    const h = who === 'coach' ? S.coach : S.exec, free = !h.job;
    const l = B.filter(b => b.t === 'pres' && b.v >= 45 && b.c != null && (!h.job || h.job.clubId !== b.c));
    const b = l.length && (free || S.week > END_WEEK) ? pick(l) : null;
    if (b) { const x = club(b.c), body = `Sono ${b.n}. Non ci siamo dimenticati di quello che hai fatto qui: vorremmo riaverti con noi.`;
      if (who === 'coach' && typeof jobOffer === 'function' && typeof qualified === 'function' && qualified(x.id, 'S', 'capo')) jobOffer(x.id, 'S', 'capo', body);
      else if (who === 'exec' && typeof execOffer === 'function') execOffer(x.id, (h.job && h.job.role !== 'pres') ? h.job.role : 'ds', body);
      bondAdd(b.k, 4); }
  }
}
function bondIsNear(b) {
  if (b.db != null && typeof mates === 'function' && (!S.mode || S.mode === 'player')) return mates().some(x => x.id === b.db || x.db === b.db);
  if (b.t === 'mister' && (!S.mode || S.mode === 'player') && myClub()) return misterName() === b.n;   // ti allena ancora lui
  if (b.t === 'pres' || b.t === 'ds') { const h = S.mode === 'coach' ? S.coach : S.exec; return h && h.job && h.job.clubId === b.c; }
  return false;
}
// partita contro un amico o un rivale (calciatore): chiamata dopo la partita
function bondMatch(oppId, played) {
  if (typeof oppId !== 'number' || !DB || !DB.pl) return;
  const l = Object.values(bonds()).filter(b => b.db != null && DB.pl[b.db] && DB.pl[b.db].cl === oppId && Math.abs(b.v) >= 30);
  if (!l.length) return; const b = pick(l), x = club(oppId);
  if (b.v > 0) { bondAdd(b.k, 4); S.player.morale = clamp(S.player.morale + 2, 0, 100); exNote('bm' + b.k, 'Di nuovo contro ' + b.n, `A fine partita contro il ${x.name} vi siete abbracciati con ${b.n}: due battute, la promessa di una pizza. Certe amicizie non passano.`); }
  else { bondAdd(b.k, -3); exNote('bm' + b.k, 'Il duello con ' + b.n, `Contro il ${x.name} c'era ${b.n}: ${played ? 'qualche scintilla in campo, nessuno dei due ha mollato un centimetro' : 'dalla panchina vi siete guardati storto'}.`); }
}
// i legami in Carriera (tutte le modalità)
function bondsHTML() {
  const l = Object.values(bonds()).filter(b => Math.abs(b.v) >= 15).sort((a, b) => Math.abs(b.v) - Math.abs(a.v)); if (!l.length) return '';
  const now = bondNow();
  return `<div class="card" style="grid-column:1/-1"><h3>Legami (${l.length})</h3><table class="stack"><tr><th>Chi</th><th>Rapporto</th><th>Dove vi siete conosciuti</th><th>Oggi</th><th>Ultimo contatto</th><th></th></tr>
    ${l.slice(0, 30).map(b => { const x = b.db != null && DB && DB.pl ? DB.pl[b.db] : null, z = b.co != null ? coachById(b.co) : null, oggi = x ? (x.cl >= 0 && club(x.cl) ? club(x.cl).name : x.cl === -2 ? 'ritirato' : 'svincolato') : z ? (z.cl >= 0 && club(z.cl) ? 'allena il ' + club(z.cl).name : 'senza panchina') : '';
      const w = Math.round((now - (b.lc || now)) / 52 * 10) / 10, v = b.v;
      return `<tr><td>${BOND_T[b.t] ? BOND_T[b.t][1] : ''} <b>${esc(b.n)}</b> <span class="mute">${esc(BOND_T[b.t] ? BOND_T[b.t][0].toLowerCase() : '')}</span></td>
        <td style="white-space:nowrap"><div class="bar" style="width:90px;display:inline-block;vertical-align:middle"><i style="width:${Math.abs(v)}%;background:${v < 0 ? 'var(--bad)' : 'var(--ok)'}"></i></div> <span class="${v < 0 ? 'bad-t' : 'ok-t'}">${v > 0 ? (v >= 70 ? 'fortissimo' : v >= 45 ? 'forte' : 'buono') : (v <= -60 ? 'pessimo' : 'teso')}</span></td>
        <td>${b.c != null && club(b.c) ? esc(club(b.c).name) : '—'}${b.s ? ', ' + b.s + '/' + String(b.s + 1).slice(2) : ''}</td><td>${esc(oggi)}</td><td class="mute">${w < 0.2 ? 'di recente' : w < 1 ? 'qualche mese fa' : w.toFixed(0) + (w >= 1.5 ? ' anni fa' : ' anno fa')}</td>
        <td>${bondIsNear(b) ? '' : `<button data-bond="${esc(b.k)}">${v > 0 ? 'Fatti sentire' : 'Prova a chiarire'}</button>`}</td></tr>`; }).join('')}</table>
    <p class="mute" style="font-size:.8rem">I legami restano quando le strade si dividono, ma si consumano se non li curi. Un amico può segnalarti alla sua società, il vecchio mister o il presidente che ti stimava possono richiamarti; un rivale o chi ti ha visto andare via male può chiuderti una porta.</p></div>`;
}
function bondCall(k) {
  const b = bonds()[k]; if (!b) return '';
  S.bondCd = S.bondCd || {}; const now = bondNow(); if (S.bondCd['call' + k] && now - S.bondCd['call' + k] < 6) return 'Vi siete sentiti da poco';
  S.bondCd['call' + k] = now;
  if (b.v > 0) { bondAdd(k, 6); return `${b.n} ti risponde subito: «Che piacere sentirti!»`; }
  if (R() < 0.35) { bondAdd(k, 25); return `Con ${b.n} vi siete chiariti: acqua passata.`; }
  bondAdd(k, -4); return `${b.n} non ha voglia di parlarti.`;
}
function bondBind() { document.querySelectorAll('[data-bond]').forEach(bt => bt.onclick = () => { toast(bondCall(bt.dataset.bond)); saveLocal(); render(); }); }

/* ---------- le scelte lasciano un ricordo che torna ---------- */
// [evento:scelta] → [settimane dopo (min, max), conseguenza]
const MEMO = { 'lite:0': [4, 9, 'liteOk'], 'lite:1': [3, 8, 'liteKo'], 'intervista:1': [2, 5, 'giornalista'], 'intervista:0': [3, 6, 'misterGrato'],
  'sponsor:0': [10, 20, 'sponsorEsito'], 'combine:0': [5, 10, 'combineEroe'], 'combine:2': [8, 20, 'combineIndagine'], 'tifosi:0': [2, 4, 'tifosiCoro'],
  'cena:1': [3, 6, 'cenaEsclusione'], 'panchina:1': [4, 8, 'panchinaPremio'], 'serata:0': [1, 3, 'serataFoto'], 'derby:0': [1, 2, 'derbyRivale'], 'capitano:0': [6, 12, 'capitanoGruppo'],
  // V.0.29.1: altre scelte che tornano
  'nuovo:0': [6, 12, 'nuovoAmico'], 'nuovo:1': [5, 10, 'nuovoSolo'], 'verifica:0': [6, 12, 'pagellaKo'], 'verifica:2': [6, 12, 'pagellaOk'],
  'dolore:0': [3, 6, 'doloreTorna'], 'porta:0': [2, 5, 'portaGrato'], 'ritardo:1': [3, 6, 'multaCaso'], 'festa:1': [1, 2, 'festaPanchina'],
  'diluvio:0': [1, 3, 'diluvioPremio'], 'preparatore:0': [4, 8, 'preparatoreForma'], 'papa:0': [3, 8, 'papaTribuna'],
  'v_recita:1': [8, 16, 'vRecita'], 'v_suoceri:1': [10, 20, 'vSuoceri'], 'v_anniv:1': [2, 4, 'vAnniv'], 'v_lavlei:1': [15, 30, 'vLavlei'] };
const MEMO_FREE = ['combineIndagine', 'sponsorEsito', 'vRecita', 'vSuoceri', 'vAnniv', 'vLavlei', 'pagellaKo', 'pagellaOk'];   // non serve una squadra
function memOnChoice(evk, idx, d) {
  const M = MEMO[evk + ':' + idx]; if (!M || typeof evLater !== 'function') return;
  if (evk === 'festa' && d && d.out) return;   // la partita non l'avresti giocata comunque
  evLater(rint(M[0], M[1]), 'mem:' + M[2], Object.assign({}, d || {}));
  if (evk === 'lite' && d && d.id != null && typeof mateById === 'function') { const x = mateById(d.id); if (x) relAdd(x, idx === 0 ? 12 : idx === 1 ? -25 : -5); }
}
function memLater(x) {
  if (!x.k.startsWith('mem:')) return false;
  const k = x.k.slice(4), d = x.d || {}, p = S.player, c = myClub(); if (!c && !MEMO_FREE.includes(k)) return true;
  if (/^v[A-Z]/.test(k) && !(S.vita && S.vita.partner) && k !== 'vRecita') return true;   // la storia nel frattempo è finita
  if (k === 'vRecita' && !(S.vita && S.vita.figli && S.vita.figli.length)) return true;
  const mate = d.id != null && typeof mateById === 'function' ? mateById(d.id) : null;
  const ev = EVENTS.find(e => e.k === 'mem_' + k);
  if (ev) { if (k === 'liteKo' && !mate) return true; spawnEvent(ev, d); return true; }
  return true;
}
// gli eventi dei legami e delle conseguenze (non escono a caso: li fanno partire i legami e le scelte)
if (typeof EVENTS !== 'undefined') EVENTS.push(
  { k: 'legame', once: 99, from: (c, d) => d.name, when: () => false, t: (c, d) => (d.t === 'mister' ? 'Il tuo vecchio mister' : d.t === 'pres' ? 'Una telefonata dal ' + (d.club || 'passato') : 'Ti scrive ' + d.name),
    b: (c, d) => d.t === 'mister' ? `${d.name} ti chiama per sapere come va: «Ti seguo sempre, sai? Quando eravamo al ${d.club} eri uno dei miei.»` : d.t === 'pres' ? `${d.name}, che hai conosciuto al ${d.club}, ti chiama per un saluto e per sapere come stai.` : `${d.name} (eravate insieme al ${d.club}) ti scrive: «Quanto tempo! Ci vediamo una sera?»`, def: 1,
    o: [['Ci vediamo di persona', (c, m) => { bondAdd(m.data.key, 12); return { morale: 3, money: -40 }; }, 'Una bella serata: sembra ieri.'],
        ['Rispondo con un messaggio', (c, m) => { bondAdd(m.data.key, 3); return {}; }, 'Due battute e un «ci sentiamo».'],
        ['Lascio stare', (c, m) => { bondAdd(m.data.key, -10); return {}; }, 'Non hai risposto: ci è rimasto male.']] },
  { k: 'legameNeg', once: 99, from: (c, d) => d.name, when: () => false, t: (c, d) => d.name + ' parla di te',
    b: (c, d) => d.t === 'mister' || d.t === 'pres' ? `In un'intervista ${d.name} (al ${d.club} non era finita bene tra voi) ti tira una frecciata: «Certi giocatori pensano solo a sé stessi.»` : `${d.name}, il tuo rivale ai tempi del ${d.club}, ti provoca sui social.`, def: 1,
    o: [['Rispondo pubblicamente', (c, m) => { bondAdd(m.data.key, -10); return R() < 0.5 ? { rep: 2, morale: 2 } : { rep: -2, fid: -2, _r: 'La polemica è finita sui giornali: alla società non è piaciuto.' }; }, 'Botta e risposta: se ne parla.'],
        ['Ignoro', (c, m) => { bondAdd(m.data.key, 2); return { attr: { det: 0.1 } }; }, 'Non ti abbassi: chi ti conosce apprezza.'],
        ['Lo chiamo per chiarire', (c, m) => { if (R() < 0.4) { bondAdd(m.data.key, 40); return { morale: 4, _r: 'Una lunga telefonata: vi siete chiariti, finalmente.' }; } bondAdd(m.data.key, -5); return { morale: -2, _r: 'Non ha voluto sentire ragioni.' }; }, '']] },
  { k: 'mem_liteOk', once: 99, from: (c, d) => d.name, when: () => false, t: (c, d) => d.name + ' è dalla tua parte',
    b: (c, d) => `Ricordi la lite con ${d.name}? Da quando vi siete chiariti è cambiato tutto: oggi, quando un compagno ti ha criticato davanti a tutti, ti ha difeso lui.`, def: 0,
    o: [['Lo ringrazio', (c, m) => { const x = mateById(m.data.id); if (x) relAdd(x, 10); return { sp: 3, morale: 3 }; }, 'Un\'amicizia vera, nata da una lite.'], ['Faccio da me', { sp: 1 }, 'Ognuno per la sua strada, ma con rispetto.']] },
  { k: 'mem_liteKo', once: 99, from: 'Spogliatoio', when: () => false, t: (c, d) => d.name + ' non ha dimenticato',
    b: (c, d) => `Dopo la lite, ${d.name} non ti passa più la palla in partitella e parla male di te con i compagni. Lo spogliatoio si sta dividendo.`, def: 1,
    o: [['Lo affronto a quattr\'occhi', (c, m) => { const x = mateById(m.data.id); if (R() < 0.45) { if (x) relAdd(x, 30); return { sp: 3, _r: 'Vi siete detti tutto: da oggi si riparte.' }; } if (x) relAdd(x, -10); return { sp: -3, fid: -2, _r: 'È finita peggio: il mister ha dovuto separarvi.' }; }, ''],
        ['Ne parlo con il capitano', { sp: 2, fid: 1 }, 'Il capitano media: la tensione cala.'], ['Lo ignoro', { sp: -2, morale: -2 }, 'Il clima resta pesante.']] },
  { k: 'mem_giornalista', once: 99, from: 'Giornale locale', when: () => false, t: 'Il giornalista non ha dimenticato',
    b: 'Dopo la tua intervista polemica, lo stesso giornalista scrive un pezzo durissimo su di te: «Tante parole, pochi fatti».', def: 1,
    o: [['Replico sui social', () => R() < 0.4 ? { rep: 2, morale: 2 } : { rep: -3, fid: -3, _r: 'Peggio di prima: la società ti chiede di tacere.' }, 'Botta e risposta.'], ['Rispondo in campo', { attr: { det: 0.2 }, morale: -1 }, 'Niente parole: solo lavoro.']] },
  { k: 'mem_misterGrato', once: 99, from: c => 'Mister ' + c.coach, when: () => false, t: 'Il mister si ricorda',
    b: 'Il mister ha letto che, dopo la sconfitta, lo hai difeso davanti ai giornalisti: «Queste cose non si dimenticano.»', def: 0,
    o: [['Ringrazio', { fid: 6, morale: 2 }, 'La prossima partita importante la giochi tu.']] },
  { k: 'mem_sponsorEsito', once: 99, from: 'Lo sponsor', when: () => false, t: 'Lo sponsor fa il bilancio',
    prep: (c, d) => Object.assign(d, { good: c.form >= 6.4 || c.rep >= 30 }),
    b: (c, d) => d.good ? 'L\'azienda che ti sponsorizza è contentissima: le vendite vanno bene e vogliono rinnovare con un premio.' : 'L\'azienda che ti sponsorizza è delusa: poche partite, poca visibilità. Vogliono chiudere il contratto.', def: 0,
    o: [[(c, d) => d.good ? 'Rinnovo' : 'Accetto la chiusura', (c, m) => m.data.good ? { money: Math.round(500 + c.rep * c.rep * 8), rep: 2 } : { morale: -3 }, ''], [(c, d) => d.good ? 'Chiedo di più' : 'Provo a convincerli', (c, m) => m.data.good ? (R() < 0.5 ? { money: Math.round(900 + c.rep * c.rep * 12), _r: 'Hanno accettato: premio raddoppiato.' } : { _r: 'Hanno preferito un altro testimonial.' }) : (R() < 0.3 ? { money: 200, _r: 'Ti danno un\'ultima possibilità.' } : { morale: -4, _r: 'Niente da fare.' }), '']] },
  { k: 'mem_combineEroe', once: 99, from: 'Federazione', when: () => false, t: 'Grazie alla tua segnalazione',
    b: 'La procura federale ha chiuso un\'inchiesta sulle partite truccate partita anche dalla tua segnalazione. I giornali ne parlano: sei un esempio.', def: 0,
    o: [['Accetto l\'invito alla premiazione del fair play', { rep: 6, fid: 3, sp: 3 }, 'Un riconoscimento che conta.'], ['Preferisco restare in disparte', { rep: 2, sp: 2 }, 'Chi deve sapere, sa.']] },
  { k: 'mem_combineIndagine', once: 99, from: 'Procura federale', when: () => false, t: 'Un\'indagine bussa alla tua porta',
    b: 'La procura federale indaga su vecchie partite sospette. Il tuo nome è nei tabulati di quel numero sconosciuto.', def: 1,
    o: [['Confesso e collaboro', { squal: 6, rep: -10, fid: -10, _r: 'Pena ridotta per la collaborazione, ma la tua immagine è rovinata.' }, ''], ['Nego tutto', () => R() < 0.5 ? { rep: -3, _r: 'Le prove non bastano: archiviato, ma qualcuno sospetta.' } : { squal: 12, rep: -20, fid: -25, sp: -20, _r: 'Le prove c\'erano: squalifica pesante.' }, '']] },
  { k: 'mem_tifosiCoro', once: 99, from: 'Curva', when: () => false, t: 'La curva si ricorda',
    b: 'Dopo che sei andato a parlare con loro a nome della squadra, alla partita di casa la curva ha intonato un coro con il tuo nome.', def: 0,
    o: [['Vado sotto la curva a fine partita', { rep: 3, morale: 5 }, 'Pelle d\'oca.'], ['Un applauso da centrocampo', { rep: 1, morale: 3 }, 'Rispetto reciproco.']] },
  { k: 'mem_cenaEsclusione', once: 99, from: 'Spogliatoio', when: () => false, t: 'Fuori dal giro',
    b: 'Dalla cena di squadra che hai saltato si sono formati nuovi gruppi: nel gruppo WhatsApp si organizzano cose e tu lo scopri dopo.', def: 0,
    o: [['Organizzo io la prossima', { sp: 4, money: -50 }, 'Ti rimetti al centro del gruppo.'], ['Pazienza', { sp: -2 }, 'Un po\' isolato.']] },
  { k: 'mem_panchinaPremio', once: 99, from: c => 'Mister ' + c.coach, when: () => false, t: 'Il lavoro in silenzio paga',
    b: 'Il mister ti prende da parte: «Ho visto come ti sei allenato in queste settimane senza lamentarti. Domenica tocca a te.»', def: 0,
    o: [['Non la deluderò', { fid: 8, morale: 5 }, 'Ti sei guadagnato la maglia.']] },
  { k: 'mem_serataFoto', once: 99, from: 'Social', when: () => false, t: 'La foto della serata',
    b: 'Gira una tua foto della serata prima della partita. I tifosi la commentano dopo la prestazione.', def: 0,
    o: [['Chiedo scusa pubblicamente', { rep: -1, fid: 1 }, 'Scuse accettate, a metà.'], ['Faccio finta di niente', { rep: -3, fid: -3 }, 'Il mister non è contento.']] },
  { k: 'mem_derbyRivale', once: 99, from: 'Social', when: () => false, t: 'Quello dei social era in campo',
    b: 'L\'avversario che ti aveva provocato sui social ti ha cercato per tutta la partita: entrate al limite e parole.', def: 0,
    o: [['A fine partita gli stringo la mano', { rep: 2, sp: 1 }, 'Stile.'], ['Gliela faccio pagare al ritorno', { hot: 1, morale: 2 }, 'La rivalità continua.']] },
  { k: 'mem_capitanoGruppo', once: 99, from: 'Spogliatoio', when: () => false, t: 'La fascia ti ha cambiato',
    b: 'Da quando hai la fascia, i più giovani vengono da te per un consiglio. Ti chiedono di organizzare qualcosa per il gruppo.', def: 0,
    o: [['Organizzo una cena', { sp: 5, money: -60, morale: 3 }, 'Il capitano c\'è.'], ['Do qualche consiglio in campo', { sp: 2, attr: { dec: 0.1 } }, 'Leader con l\'esempio.']] }
);
// i pulsanti dei legami valgono in ogni pagina (Carriera di tutte le modalità)
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('[data-bond]'); if (!b) return; toast(bondCall(b.dataset.bond)); saveLocal(); render(); });

/* ---------- V.0.26.1: matrimoni e testimoni, ex compagni che diventano direttori sportivi o allenatori,
   conseguenze delle scelte anche per l'allenatore (conferenze stampa) e per il DS (cessioni) ---------- */
function bondLife(now, who) {
  const B = Object.values(bonds()), age = typeof ageNow === 'function' ? ageNow() : 30;
  // 1) il matrimonio di un amico: invito o la richiesta di fare da testimone
  const w = B.filter(b => b.v >= 50 && !b.wed && ['amico', 'mentore', 'allievo'].includes(b.t) && age >= 22);
  if (w.length && R() < 0.02 && !(S.bondCd.wed && now - S.bondCd.wed < 30)) {
    const b = pick(w); b.wed = now; S.bondCd.wed = now;
    if (who === 'player' && typeof spawnEvent === 'function' && !S.msgs.some(m => m.type === 'event' && m.state === 'open')) spawnEvent(EVENTS.find(e => e.k === (b.v >= 75 ? 'testimone' : 'matrimonio')), { key: b.k, name: b.n });
    else { bondAdd(b.k, b.v >= 75 ? 15 : 8); S.player.money -= b.v >= 75 ? 400 : 200; addMsg(b.n, b.v >= 75 ? 'Mi fai da testimone?' : 'Ci sposiamo!', b.v >= 75 ? `${b.n} si sposa e ha scelto te come testimone. Hai detto sì: discorso al pranzo, regalo importante (400 €) e un legame che non si scioglie più.` : `${b.n} si sposa e ti ha invitato: ci sei andato (regalo 200 €). Una giornata bellissima.`); }
  }
  // 2) un ex compagno smette di giocare… e dopo un po' diventa direttore sportivo o allenatore
  B.forEach(b => {
    if (b.db == null || !DB || !DB.pl) return; const x = DB.pl[b.db];
    if (x && x.cl === -2 && !b.ret) { b.ret = now; b.next = now + rint(40, 110); if (Math.abs(b.v) >= 30) addMsg('Notizie', b.n + ' smette di giocare', `${b.n}${b.v > 0 ? ', il tuo amico' : ', il tuo vecchio rivale'}, ha appeso le scarpe al chiodo. ${b.v > 0 ? 'Ti ha mandato un messaggio: «Adesso tocca a me guardarti dalla tribuna.»' : ''}`); }
    if (b.ret && !b.job && b.next && now >= b.next) {
      const pool = itc().filter(c => c.parent == null && c.tier >= 2 && c.tier <= 7), c = pool.length ? pick(pool) : null; if (!c) { b.job = { t: 'nulla' }; return; }
      if (R() < 0.55) { b.job = { t: 'ds', c: c.id }; c.dsN = b.n; c.dsQ = rint(6, 14); if (S.figs && S.figs[c.id] && S.figs[c.id].ds) S.figs[c.id].ds.n = b.n;
        if (Math.abs(b.v) >= 30) addMsg('Notizie', b.n + ' è il nuovo DS del ' + c.name, `${b.n} ha fatto il corso a Coverciano e ora è il direttore sportivo del ${c.name} (${lgName(c)}).${b.v > 0 ? ' Un amico in una scrivania che conta.' : ' Meglio non incrociarlo al mercato.'}`); }
      else { const t = c.tier <= 2 ? pick(['Primavera', 'Under 17', 'Under 15']) : pick(['Juniores', 'Allievi', 'Giovanissimi']); b.job = { t: 'all', c: c.id, team: t };
        if (Math.abs(b.v) >= 30) addMsg('Notizie', b.n + ' allena', `${b.n} ha preso il patentino e ora allena la ${t} del ${c.name}.`); }
    }
  });
  // 3) l'amico DS ti vuole (calciatore: la sua società ti segue; allenatore: ti offre la panchina)
  const ds = B.filter(b => b.job && b.job.t === 'ds' && b.v >= 45 && club(b.job.c));
  if (ds.length && R() < 0.05 && !(S.bondCd.dsf && now - S.bondCd.dsf < 26)) {
    const b = pick(ds), c = club(b.job.c); S.bondCd.dsf = now;
    if (who === 'player' && S.player.status === 'senior' && c.id !== S.player.clubId && Math.abs(c.str - ovr()) <= 8) { const sc = S.player.scouts || (S.player.scouts = {}), e = sc[c.id] || (sc[c.id] = { i: 0, n: 0 }); e.i = clamp(e.i + 40, 0, 100);
      addMsg('DS ' + b.n + ' — ' + c.name, 'Il tuo amico ora fa il DS', `Ciao! Da direttore sportivo del ${c.name} ti seguo: appena si apre il mercato ne parliamo seriamente.`); }
    else if (who === 'coach' && (!S.coach.job || S.week > END_WEEK) && typeof jobOffer === 'function' && (!S.coach.job || S.coach.job.clubId !== c.id)) jobOffer(c.id, 'S', typeof qualified === 'function' && qualified(c.id, 'S', 'capo') ? 'capo' : 'collab', `Sono ${b.n}, il direttore sportivo: ci conosciamo da una vita e ti voglio qui.`);
  }
}
function bondDsBlock(cid) { return Object.values(bonds()).find(b => b.job && b.job.t === 'ds' && b.job.c === cid && b.v <= -40) || null; }
// i ricordi dell'allenatore (conferenze stampa) e del DS (cessioni)
function cMem(k, d) { if ((S.cmem || []).some(x => x.k === k && k !== 'cessione')) return; /* V.0.32.0: un ricordo per tipo alla volta (niente doppioni nella stessa settimana) */ (S.cmem = S.cmem || []).push(Object.assign({ k, at: bondNow() + rint(2, 5), w0: (S.myRes || []).length }, d || {})); }
function cMemRun(now, who) {
  const due = (S.cmem || []).filter(x => x.at <= now); if (!due.length) return;
  S.cmem = S.cmem.filter(x => x.at > now);
  due.forEach(x => {
    if (who === 'coach') {
      const co = S.coach, t = co && co.team, j = co && co.job; if (!t || !j) return;
      const since = (S.myRes || []).slice(x.w0), wins = since.filter(r => r.gf > r.ga).length;
      const top = t.roster.slice().sort((a, b) => b.ovr - a.ovr).slice(0, 3);
      if (x.k === 'critica') {
        if (wins >= 2) { t.morale = clamp(t.morale + 3, 10, 100); addMsg('Spogliatoio', 'La scossa ha funzionato', `Dopo le tue parole dure in conferenza la squadra ha reagito: ${wins} vittorie. Anche i più critici ti danno ragione.`); }
        else { t.morale = clamp(t.morale - 3, 10, 100); top.forEach(z => { if (z.um != null) z.um = clamp(z.um - 6, 0, 100); }); addMsg('Spogliatoio', 'Lo sfogo pesa ancora', `Le critiche pubbliche dopo la sconfitta non sono andate giù: ${top.map(z => z.cognome).join(', ')} si sono sentiti tirati in mezzo. Il capitano ti chiede un chiarimento a porte chiuse.`); }
      } else if (x.k === 'difesa') { t.roster.forEach(z => { if (z.um != null) z.um = clamp(z.um + 4, 0, 100); }); t.morale = clamp(t.morale + 2, 10, 100); addMsg('Spogliatoio', 'I ragazzi non dimenticano', 'Il capitano, a nome di tutti: «Mister, quando le cose andavano male ci ha difesi davanti ai giornalisti. Adesso tocca a noi.»'); }
      else if (x.k === 'arbitro') { if (R() < 0.4) { S.player.money = Math.max(0, S.player.money - 3000); if (co.board) co.board.conf = clamp(co.board.conf - 2, 0, 100); addMsg('Giudice sportivo', 'Deferito per le tue parole', 'La procura federale ha esaminato le tue dichiarazioni sugli arbitri: multa di 3.000 € e un richiamo ufficiale. La società non è contenta.'); }
        else addMsg('Ufficio stampa', 'Gli arbitri si ricordano', 'Dopo le tue polemiche, il designatore ha mandato per la prossima partita uno degli arbitri più severi della categoria. In tribuna stampa se ne parla.'); }
      else if (x.k === 'promessa') { const pos = typeof teamPosition === 'function' ? teamPosition() : null, exp = co.board && co.board.exp;
        if (pos && exp && pos > exp) { if (co.board) co.board.conf = clamp(co.board.conf - 4, 0, 100); addMsg('Presidente — ' + club(j.clubId).name, 'Avevi detto di puntare in alto', `Qualche settimana fa in conferenza hai detto che potevamo puntare in alto. Oggi siamo ${pos}°: i tifosi se lo ricordano, e anch'io.`); }
        else if (pos) { if (co.board) co.board.conf = clamp(co.board.conf + 2, 0, 100); addMsg('Presidente — ' + club(j.clubId).name, 'Le tue parole erano giuste', `Avevi detto di puntare in alto, e siamo ${pos}°. Continuiamo così.`); } }
      else if (x.k === 'resp') { if (co.board) co.board.conf = clamp(co.board.conf + 3, 0, 100); addMsg('Presidente — ' + club(j.clubId).name, 'Il presidente si ricorda', 'Quando le cose andavano male ti sei preso le responsabilità davanti a tutti, senza cercare alibi. Lo apprezzo: hai la mia fiducia.'); }
    } else if (who === 'exec' && x.k === 'cessione') {
      const e = S.exec; if (!e.job) return; if (e.board) e.board.conf = clamp(e.board.conf - (x.cap ? 4 : 2), 0, 100);
      addMsg('Curva', 'La curva contesta la cessione di ' + x.n, `Striscione davanti alla sede: «${x.cap ? 'Il capitano non si vende' : x.n + ' era uno di noi'}». ${x.cap ? 'Il presidente ti chiede di spiegare la scelta ai tifosi.' : 'Qualche fischio alla prossima partita in casa.'}`);
    }
  });
}
if (typeof EVENTS !== 'undefined') EVENTS.push(
  { k: 'matrimonio', once: 99, from: (c, d) => d.name, when: () => false, t: (c, d) => d.name + ' si sposa',
    b: (c, d) => `${d.name} ti manda la partecipazione: si sposa a fine mese e ci tiene che tu ci sia.${c.matchSoon ? ' Il giorno dopo però hai la partita.' : ''}`, def: 0,
    o: [['Ci vado, con un bel regalo', (c, m) => { bondAdd(m.data.key, 12); return Object.assign({ money: -200, morale: 4 }, c.matchSoon ? { cond: -6 } : {}); }, 'Pranzo infinito, balli fino a sera: una giornata bellissima.'],
        ['Mando il regalo ma non vado', (c, m) => { bondAdd(m.data.key, -4); return { money: -150 }; }, 'Ti ha ringraziato, ma un po\' ci è rimasto male.'],
        ['Non rispondo', (c, m) => { bondAdd(m.data.key, -15); return {}; }, 'Non l\'ha presa bene.']] },
  { k: 'testimone', once: 99, from: (c, d) => d.name, when: () => false, t: (c, d) => d.name + ' ti chiede di fargli da testimone',
    b: (c, d) => `${d.name} si sposa e ha pensato a te: «Sei come un fratello: mi fai da testimone?» Ci sono l'addio al celibato, il discorso al pranzo e un regalo importante.`, def: 0,
    o: [['Sì, con onore', (c, m) => { bondAdd(m.data.key, 22); return Object.assign({ money: -400, morale: 8 }, c.matchSoon ? { cond: -8, fid: -2 } : {}); }, 'Il tuo discorso ha fatto piangere mezza sala. Un legame per la vita.'],
        ['Sì, ma salto l\'addio al celibato (ho la partita)', (c, m) => { bondAdd(m.data.key, 12); return { money: -350, morale: 5, fid: 1 }; }, 'Capisce, e ti aspetta al pranzo.'],
        ['Non me la sento', (c, m) => { bondAdd(m.data.key, -20); return { morale: -3 }; }, 'Ha chiesto a un altro. Qualcosa si è incrinato.']] }
);

/* ---------- V.0.27.1: i saluti ----------
   A fine carriera da calciatore: la curva della società dove sei stato un idolo, la partita d'addio, gli amici e i
   vecchi allenatori che ti scrivono, chi ti è stato vicino. Quando lasci una società dopo tante stagioni (calciatore,
   allenatore, dirigente), ti salutano la curva, il capitano o il presidente. */
function fwBondMsgs(mode) {
  const L = Object.values(bonds()), out = [];
  L.filter(b => b.v >= 40 && (b.t === 'amico' || b.t === 'mentore')).sort((a, b) => b.v - a.v).slice(0, 2).forEach(b => out.push([b.n, mode === 'player' ? 'Mi mancherai in campo' : 'Che carriera', mode === 'player' ? `${b.n}: «Ho saputo. Quante ne abbiamo passate insieme… Mi mancherai in campo. Ma adesso ci vediamo più spesso, promesso?»` : `${b.n}: «Che carriera, amico mio. Sono orgoglioso di averne fatto un pezzo con te.»`]));
  L.filter(b => b.v >= 35 && (b.t === 'mister' || b.t === 'pres' || b.t === 'ds')).sort((a, b) => b.v - a.v).slice(0, 1).forEach(b => out.push([b.n, 'Grazie di tutto', `${b.n}: «Ho visto che hai smesso. È stato un piacere lavorare con te: persone così nel calcio ce ne sono poche.»`]));
  L.filter(b => b.v <= -40 && b.t === 'rivale').sort((a, b) => a.v - b.v).slice(0, 1).forEach(b => out.push([b.n, 'Rispetto', `${b.n}: «Non ci siamo mai presi, lo sai. Ma in campo non ti tiravi mai indietro. Rispetto.»`]));
  return out;
}
function fwPlayerRetire() {
  const p = S.player, cs = Object.entries(S.clubStats || {}).sort((a, b) => b[1].pres - a[1].pres), tot = cs.reduce((a, [, v]) => ({ pres: a.pres + v.pres, gol: a.gol + v.gol }), { pres: 0, gol: 0 });
  const top = cs[0] && S.clubs[cs[0][0]] ? { c: S.clubs[cs[0][0]], v: cs[0][1] } : null;
  addMsg('GPverse', 'La tua carriera da calciatore', `${tot.pres} presenze e ${tot.gol} gol con ${cs.filter(([, v]) => v.pres > 0).length} società${(p.trofei || []).length ? ', ' + p.trofei.length + ' trofei' : ''}. ${top ? 'La maglia che hai indossato di più: ' + top.c.name + ' (' + top.v.pres + ' presenze).' : ''}`);
  if (top && top.v.pres >= 80) { p.rep = clamp(p.rep + 2, 0, 100); addMsg('Curva — ' + top.c.name, 'Grazie, ' + p.cognome, `Domenica, prima della partita, la curva del ${top.c.name} ha srotolato uno striscione lungo tutto il settore: «${top.v.pres} volte con noi. Grazie ${p.nome}». Applausi da tutto lo stadio.`); }
  if (top && (p.rep >= 55 || tot.pres >= 300)) { p.fwm = { cid: top.c.id, st: 'open', pres: top.v.pres }; addMsg('Presidente — ' + top.c.name, 'La tua partita d\'addio', `Il ${top.c.name} organizza la tua partita d'addio: i tuoi vecchi compagni contro le glorie del club, stadio aperto e incasso in beneficenza. Scegli tu chi invitare: lo trovi nella pagina Panoramica, prima di scegliere il prossimo capitolo.`); }
  fwBondMsgs('player').forEach(([f, t, b]) => addMsg(f, t, b));
  const v = S.vita; if (v && v.partner) addMsg(v.partner.n, 'Le domeniche sono nostre', `${v.partner.n}: «Sono ${v.partner.g === 'm' ? 'fiero' : 'fiera'} di te. E adesso le domeniche sono finalmente nostre.»${v.figli.length ? ' ' + v.figli.map(f => f.n).join(' e ') + ' ti hanno disegnato una coppa enorme.' : ''}`);
}
// lasciare una società dopo tante stagioni
function fwWeek() {
  const who = !S.mode || S.mode === 'player' ? 'player' : S.mode;
  const cur = who === 'player' ? (S.player.status === 'senior' ? S.player.clubId : null) : who === 'coach' ? (S.coach && S.coach.job ? S.coach.job.clubId : null) : (S.exec && S.exec.job ? S.exec.job.clubId : null);
  const f = S.fwJ;
  if (!f || f.m !== who) { S.fwJ = cur != null ? { cl: cur, s0: S.season, m: who } : null; return; }
  if (cur === f.cl) return;
  const yrs = S.season - f.s0, c = S.clubs[f.cl];
  if (c && yrs >= 3 && !(who === 'player' && S.player.status === 'retired')) {
    if (who === 'player') addMsg('Curva — ' + c.name, 'Il saluto della curva', `Dopo ${yrs} stagioni con la maglia del ${c.name}, la curva ti saluta con un coro e uno striscione: «Ovunque andrai, qui sarai sempre a casa». Il capitano ti ha regalato la maglia firmata da tutti.`);
    else if (who === 'coach') addMsg('Capitano — ' + c.name, 'Grazie, mister', `Il capitano, a nome di tutta la squadra: «${yrs} stagioni insieme. Ci ha insegnato tanto, mister. In bocca al lupo.» I tifosi ti hanno salutato con un applauso all'ultimo allenamento aperto.`);
    else addMsg('Presidente — ' + c.name, 'Un saluto dalla società', `${yrs} stagioni insieme. Il presidente ti ha voluto salutare con una cena con tutta la società: «Qui la porta resta sempre aperta».`);
  }
  S.fwJ = cur != null ? { cl: cur, s0: S.season, m: who } : null;
}

// V.0.29.1: le scelte che tornano, seconda parte (calciatore e vita fuori dal campo, in tutte le modalità)
if (typeof EVENTS !== 'undefined') EVENTS.push(
  { k: 'mem_nuovoAmico', once: 99, from: (c, d) => d.name, when: () => false, t: (c, d) => d.name + ' non ha dimenticato',
    b: (c, d) => `Quando ${d.name} è arrivato non conosceva nessuno e tu sei stato il primo a fargli spazio. Oggi, dopo un tuo errore in partita, è stato il primo a correre da te: «Tranquillo, la prossima la sistemi tu.»`, def: 0,
    o: [['Lo ringrazio', (c, m) => { const x = mateById(m.data.id); if (x) { relAdd(x, 15); x.amico = true; } return { sp: 3, morale: 4 }; }, 'Un amico vero, nato da un gesto semplice.']] },
  { k: 'mem_nuovoSolo', once: 99, from: 'Spogliatoio', when: () => false, t: (c, d) => d.name + ' si è fatto il suo gruppo',
    b: (c, d) => `${d.name}, il nuovo arrivato che nessuno considerava, adesso ha il suo giro di amici nello spogliatoio. Con te è cordiale, ma niente di più: ricorda chi gli ha dato una mano all'inizio e chi no.`, def: 0,
    o: [['Provo a recuperare', (c, m) => { const x = mateById(m.data.id); if (x) relAdd(x, 8); return { sp: 1 }; }, 'Una chiacchierata: il ghiaccio si scioglie un po\'.'], ['Pazienza', { sp: -1 }, 'Ognuno per la sua strada.']] },
  { k: 'mem_pagellaKo', once: 99, from: 'Mamma e papà', when: () => false, t: 'La pagella',
    b: 'È arrivata la pagella: quella verifica è andata male e la media è scesa. I tuoi genitori sono arrabbiati: «Se non recuperi a scuola, il calcio si ferma.»', def: 0,
    o: [['Prometto di recuperare', { morale: -2, cond: -4, attr: { det: 0.15 } }, 'Pomeriggi sui libri dopo l\'allenamento: stanco, ma i voti risalgono.'],
        ['Mi lamento: il calcio è più importante', { morale: -4, bench: 1 }, 'Punizione: salti la partita della domenica.']] },
  { k: 'mem_pagellaOk', once: 99, from: 'Mamma e papà', when: () => false, t: 'La pagella',
    b: 'Pagella ottima: lo studio fino a tardi è servito. Papà è orgoglioso: «Allenamento e scuola, così si fa.»', def: 0,
    o: [['Grazie!', { morale: 5, money: 60, _r: 'Per premio, scarpini nuovi.' }, '']] },
  { k: 'mem_doloreTorna', once: 99, from: 'Staff medico', when: () => false, t: 'Il fastidio è tornato',
    b: 'Quel fastidio alla coscia, su cui avevi stretto i denti, si fa sentire di nuovo. Il medico è chiaro: «Stavolta fermati.»', def: 1,
    o: [['Gioco lo stesso', () => R() < 0.5 ? (injure(), { _r: 'Il muscolo ha ceduto: ' + S.player.injuryName + '. Dovevi ascoltare il medico.' }) : { cond: -8, fid: 1, _r: 'Hai retto ancora. Ma fino a quando?' }, ''],
        ['Questa volta mi fermo', { bench: 1, cond: 18 }, 'Una settimana di terapia: il muscolo ringrazia.']] },
  { k: 'mem_portaGrato', once: 99, from: c => 'Mister ' + c.coach, when: () => false, t: 'Il mister si ricorda',
    b: 'Il mister, davanti a tutti: «Quando mancava il portiere uno solo si è offerto. Sono quelli come lui che fanno una squadra.»', def: 0,
    o: [['Grazie, mister', { fid: 5, sp: 3 }, 'Ti sei guadagnato la sua fiducia.']] },
  { k: 'mem_multaCaso', once: 99, from: 'Segreteria', when: () => false, t: 'La multa contestata',
    b: 'Avevi contestato la multa per il ritardo. Il direttore ne fa una questione di principio e ti convoca: «Le regole valgono per tutti.»', def: 1,
    o: [['Chiedo scusa e pago', { fid: 1, money: -150 }, 'Caso chiuso.'], ['Tengo il punto', () => R() < 0.35 ? { rep: 1, _r: 'Avevi ragione tu: la multa viene annullata.' } : { fid: -4, money: -300, _r: 'Multa raddoppiata e il mister ti tiene fuori dal gruppo per un giorno.' }, '']] },
  { k: 'mem_festaPanchina', once: 99, from: c => 'Mister ' + c.coach, when: () => false, t: 'Il mister ha preso nota',
    b: 'La settimana scorsa hai saltato la partita per la festa. Il mister non dice niente, ma nella lavagna della formazione il tuo nome è tra le riserve.', def: 0,
    o: [['Chiedo scusa', { bench: 1, fid: 2 }, 'Il mister apprezza: dalla prossima si riparte alla pari.'], ['Ci resto male', { bench: 1, morale: -3 }, 'Una domenica in panchina.']] },
  { k: 'mem_diluvioPremio', once: 99, from: c => 'Mister ' + c.coach, when: () => false, t: 'Sotto il diluvio',
    b: 'Il mister racconta ai compagni dell\'allenamento sotto il diluvio: «Eravate in pochi, e lui c\'era.»', def: 0,
    o: [['Sorrido', { fid: 5, sp: 2 }, 'Le piccole cose contano.']] },
  { k: 'mem_preparatoreForma', once: 99, from: 'Preparatore atletico', when: () => false, t: 'Il lavoro extra paga',
    b: 'I test atletici parlano chiaro: dopo il lavoro extra con il preparatore sei tra i più in forma della squadra.', def: 0,
    o: [['Bene così', { cond: 10, attr: { res: 0.3, vel: 0.15 } }, 'Più fiato nei finali di partita.']] },
  { k: 'mem_papaTribuna', once: 99, from: 'Papà', when: () => false, t: 'Papà in tribuna',
    b: 'Dopo la vostra chiacchierata, papà in tribuna è un altro: niente urla all\'arbitro, solo applausi. A fine partita: «Mi sono divertito.»', def: 0,
    o: [['Lo abbraccio', { morale: 5 }, 'Anche gli altri genitori l\'hanno notato.']] },
  { k: 'mem_vRecita', once: 99, from: 'Famiglia', when: () => false, t: 'Un disegno sul frigo',
    b: () => { const f = S.vita.figli[0]; return `Sul frigo c'è un disegno di ${f.n}: la recita, la maestra, i compagni… e una sedia vuota in prima fila. «Quella è la tua», ti spiega.`; }, def: 0,
    o: [['Domenica siamo solo noi due', () => vitaFx({ ser: 8, money: -60, _r: 'Una giornata al parco, solo voi due.' }), ''],
        ['Gli spiego che è il mio lavoro', () => vitaFx({ ser: -4, _r: 'Ha annuito. Ma ci pensa ancora.' }), '']] },
  { k: 'mem_vSuoceri', once: 99, from: () => S.vita.partner.n, when: () => false, t: 'I miei se la sono presa',
    b: () => `${S.vita.partner.n}: «Mio padre ancora parla di quel pranzo saltato. Ogni volta che ti nomina fa una smorfia.»`, def: 0,
    o: [['Lo invito allo stadio, in tribuna', () => vitaFx({ v: 7, money: -80, _r: 'Tuo suocero ha cantato più dei tifosi. Pace fatta.' }), ''],
        ['Gli passerà', () => vitaFx({ v: -4, _r: 'Non gli è passata.' }), '']] },
  { k: 'mem_vAnniv', once: 99, from: () => S.vita.partner.n, when: () => false, t: 'La cena rimandata',
    b: () => `${S.vita.partner.n}: «Avevamo detto che avremmo festeggiato dopo la partita. Sono passate settimane.»`, def: 0,
    o: [['Weekend fuori, solo noi', () => vitaFx({ v: 10, money: -400, _r: 'Due giorni al lago. Recuperato tutto.' }), ''],
        ['Sono pieno di impegni', () => vitaFx({ v: -8, ser: -3, _r: 'Silenzio a cena.' }), '']] },
  { k: 'mem_vLavlei', once: 99, from: () => S.vita.partner.n, when: () => false, t: 'Quel lavoro',
    b: () => `${S.vita.partner.n} ripensa all'offerta di lavoro che aveva rifiutato per restare con te: «A volte mi chiedo come sarebbe andata.»`, def: 0,
    o: [['La prossima volta tocca a te', () => vitaFx({ v: 8, _r: 'Una promessa. Le sorride.' }), ''], ['Hai fatto la scelta giusta', () => vitaFx({ v: -5, _r: 'Non era quello che voleva sentirsi dire.' }), '']] }
);

/* ================= V.0.36.0: social, stampa locale, matchday, la curva =================
   Un feed per tutte le modalità: il profilo della società (formazione, gol, risultato), i tifosi, la stampa locale
   (anche nei dilettanti, con la pagella), gli ex compagni. Il calciatore e l'allenatore hanno i loro follower e pubblicano.
   La curva: un rapporto da 0 a 100 (calciatore e allenatore; per il presidente è l'umore dei tifosi che c'era già). */
const SOC_FN = ['marco', 'giuli', 'ale', 'fede', 'luca', 'sara', 'dave', 'chiara', 'mattia', 'ste', 'paolo', 'nico', 'franci', 'gabri', 'simo'];
function SOC() { return S.soc || (S.soc = { feed: [], fol: 0, cur: 55, cd: {}, last: 0 }); }
function socWho() { return vitaWho(); }
function socClub() { const id = typeof cupMyClub === 'function' ? cupMyClub() : null; return id != null ? S.clubs[id] : (S.player && S.player.clubId != null ? S.clubs[S.player.clubId] : null); }
function socSlug(t) { return String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ''); }
function socPress(c) { if (!c) return 'La Gazzetta'; if (c.nat) return 'Stampa locale'; return c.tier <= 2 ? 'Corriere di ' + c.city : c.tier === 3 ? 'Il Giornale di ' + c.city : 'Calcio' + c.city.replace(/[^A-Za-zÀ-ú]/g, '') + '.it'; }
function socFan(c) { return '@' + pick(SOC_FN) + '_' + socSlug(c ? c.city : 'calcio').slice(0, 10) + (R() < 0.5 ? rint(70, 99) : ''); }
function socAdd(k, a, t, o) { const s = SOC(); s.feed.unshift(Object.assign({ k, a, t, s: S.season, w: S.week, l: rint(3, 40) }, o || {})); if (s.feed.length > 150) s.feed.length = 150; }
function socCurOn() { const w = socWho(), p = S.player; return (w === 'player' && p.status === 'senior' && ageNow() >= 16) || (w === 'coach' && S.coach.job && S.coach.job.role === 'capo'); }
function socCur(d) { if (!socCurOn()) return; const s = SOC(); s.cur = clamp(s.cur + d, 0, 100); }
function socFolTarget() { const c = socClub(), w = socWho(); if (!c) return 30; const rep = w === 'player' ? (S.player.rep || 0) : w === 'coach' ? (S.coach.rep || 0) : 0; return Math.round(40 * Math.pow(2.6, Math.max(0, 8 - Math.min(c.tier, 8))) * (1 + rep / 20) * (c.nat ? 1.4 : 1)); }
function socWeek() {
  const s = SOC(), c = socClub(), w = socWho(); if (!c) return;
  if (w !== 'exec' && (w !== 'player' || ageNow() >= 14)) s.fol = Math.round(s.fol + (socFolTarget() - s.fol) * 0.04);
  const mine = (S.weekMatches || []).filter(x => x.week === S.week && x.season === S.season && !x._soc);
  mine.forEach(LM => { LM._soc = 1; try { socMatch(LM); } catch (e) { } });
  // la curva pesa: sul morale del calciatore, sul gruppo e sulla società per l'allenatore
  if (socCurOn()) { const d = (s.cur - 50) / 220; if (w === 'player') S.player.morale = clamp(S.player.morale + d, 0, 100); else { if (S.coach.team) S.coach.team.morale = clamp(S.coach.team.morale + d, 0, 100); if (S.coach.board) S.coach.board.conf = clamp(S.coach.board.conf + d / 2, 0, 100); } }
  // la curva si fa sentire
  const now = bondNow(), ok = (k, g) => !s.cd[k] || now - s.cd[k] >= g;
  if (socCurOn() && inSeason()) {
    if (s.cur < 30 && ok('cu_inc', 20) && R() < 0.2) { s.cd.cu_inc = now; spawnEvent(EVENTS.find(e => e.k === 'cu_inc'), {}); }
    else if (s.cur >= 82 && ok('cu_str', 52) && R() < 0.15) { s.cd.cu_str = now; const who = w === 'player' ? S.player.cognome.toUpperCase() : 'MISTER ' + S.player.cognome.toUpperCase();
      socAdd('curva', 'Curva ' + c.name, `Striscione in curva: «${pick([who + ' UNO DI NOI', who + ' NON MOLLARE MAI', 'GRAZIE ' + who, who + ' SEI LA NOSTRA BANDIERA'])}»`, { l: rint(300, 2000) });
      addMsg('Curva — ' + c.name, 'Uno striscione per te', `Domenica in curva è comparso uno striscione per te. Ti hanno anche dedicato un coro a fine partita.`); if (w === 'player') S.player.morale = clamp(S.player.morale + 5, 0, 100); }
    else if (s.cur <= 15 && ok('cu_contro', 30) && R() < 0.2) { s.cd.cu_contro = now; socAdd('curva', 'Curva ' + c.name, `Striscione fuori dal campo: «${w === 'player' ? S.player.cognome.toUpperCase() + ' MERCENARIO' : 'MISTER VATTENE'}». ${pick(['La società lo ha fatto rimuovere.', 'È rimasto lì tutta la mattina.'])}`);
      addMsg('Curva — ' + c.name, 'Uno striscione contro di te', 'Fuori dal campo è comparso uno striscione contro di te. Si respira un\'aria pesante.'); if (w === 'player') S.player.morale = clamp(S.player.morale - 5, 0, 100); else if (S.coach.board) S.coach.board.conf = clamp(S.coach.board.conf - 3, 0, 100); }
    else if (c.tier >= 3 && ok('gl_int', 14) && R() < 0.08 && (w !== 'player' || S.player.status === 'senior')) { s.cd.gl_int = now; spawnEvent(EVENTS.find(e => e.k === 'gl_int'), {}); }
  }
  // ogni tanto: notizie di mercato della tua società
  if (typeof DB !== 'undefined' && DB && DB.tr) DB.tr.filter(r => r[1] === S.week && (r[7] === c.id || r[6] === c.id) && (r[0] === S.season || r[0] === S.season + 1)).slice(-3).forEach(r => {
    const inn = r[7] === c.id; socAdd('club', '@' + socSlug(c.name), inn ? `✍️ UFFICIALE | ${r[3]} è un nuovo giocatore ${c.name.split(' ')[0] === c.name ? 'del ' + c.name : 'della ' + c.name}. Benvenuto!` : `👋 Grazie di tutto, ${r[3]}. In bocca al lupo per il futuro.`, { l: rint(40, 600) });
    if (inn && R() < 0.5) socAdd('tifoso', socFan(c), pick(['Colpo! 🔥', 'Chi è? Mai sentito 😅', 'Finalmente un rinforzo', 'Speriamo bene...']));
  });
}
function socMatch(LM) {
  const c = socClub(); if (!c) return; const w = socWho(), side = LM.h === c.id ? 0 : LM.a === c.id ? 1 : -1; if (side < 0) return;
  const st = lmStats(LM, LM.M.len), gf = st[side].g, ga = st[1 - side].g, opp = lmClub(side ? LM.h : LM.a, LM), res = gf > ga ? 'v' : gf < ga ? 'p' : 'n', hdl = '@' + socSlug(c.name);
  const sc = LM.M.ev.filter(e => e.t === 'gol' && e.s === side).map(e => typeof lmPName === 'function' ? String(lmPName(LM, e.s, e.p, e.k)).replace(/<[^>]+>/g, '') : '').filter(Boolean);
  const T = LM.T[side].map(q => q.me ? S.player.cognome : q.n);
  socAdd('club', hdl, `📋 La formazione per ${side ? opp.name + ' – ' + c.name : c.name + ' – ' + opp.name}: ${T.join(', ')}. #ForzaRagazzi`, { pm: 1, l: rint(20, 300) });
  socAdd('club', hdl, `${res === 'v' ? '✅' : res === 'p' ? '❌' : '🤝'} FINALE | ${side ? opp.name + ' ' + ga + '-' + gf + ' ' + c.name : c.name + ' ' + gf + '-' + ga + ' ' + opp.name}${sc.length ? ' · ⚽ ' + sc.join(', ') : ''}`, { pm: 1, l: rint(30, 900) });
  const rec = w === 'player' ? LM.rec : null, me = rec && rec.played, v = me ? rec.voto : null, myG = me ? rec.g : 0;
  const fanL = res === 'v' ? ['Grandi ragazzi! 💪', 'Tre punti d\'oro', 'Avanti così! 🔥', 'Che squadra ❤️'] : res === 'p' ? ['Così non va...', 'Svegliatevi!', 'Che delusione oggi', 'Testa alla prossima, ma serve di più'] : ['Un punto è un punto', 'Potevamo vincerla', 'Meglio di niente'];
  shuffle(fanL.slice()).slice(0, rint(1, 3)).forEach(t => socAdd('tifoso', socFan(c), t, { pm: 1 }));
  if (me && (myG || v >= 7.2)) socAdd('tifoso', socFan(c), myG ? pick([`${S.player.cognome} che gol!!! 🚀`, `${S.player.cognome} fenomeno`, `Con ${S.player.cognome} si vola`]) : `${S.player.cognome} oggi migliore in campo`, { pm: 1 });
  if (me && v != null && v < 5.6) socAdd('tifoso', socFan(c), pick([`${S.player.cognome} oggi non pervenuto`, `Ma ${S.player.cognome} dov'era?`, `${S.player.cognome} in panchina la prossima`]), { pm: 1 });
  // la stampa locale (anche nei dilettanti) con la pagella
  const pv = v == null ? '' : v >= 7.5 ? 'trascinatore' : v >= 7 ? 'ottima prova' : v >= 6.5 ? 'buona partita' : v >= 6 ? 'sufficiente' : v >= 5.5 ? 'opaco' : 'da dimenticare';
  const head = res === 'v' ? pick([`${c.name}, che vittoria`, `${c.name} corsara`, `Tre punti per ${c.name}`]) : res === 'p' ? pick([`${c.name}, passo falso`, `Ko per ${c.name}`, `${c.name}, serve una scossa`]) : pick([`${c.name}, pari con ${opp.name}`, 'Un punto a testa']);
  socAdd('stampa', socPress(c), `📰 ${head}. ${sc.length ? 'In gol ' + sc.join(', ') + '.' : ''}${me ? ` Le pagelle: ${S.player.cognome} ${v.toFixed(1)}, ${pv}.` : w === 'coach' ? ` Il mister: ${res === 'v' ? 'scelte azzeccate' : res === 'p' ? 'qualche dubbio sulle scelte' : 'squadra ordinata'}.` : ''}`, { pm: 1, l: rint(10, 200) });
  // curva e follower
  socCur(res === 'v' ? 2 : res === 'p' ? -2.5 : 0); if (me) socCur((myG ? 2.5 * Math.min(2, myG) : 0) + (v >= 7 ? 1.5 : v < 5.6 ? -1.5 : 0));
  const s = SOC(); if (me && w === 'player' && ageNow() >= 14) s.fol += Math.round((myG * 0.02 + (v >= 7.5 ? 0.02 : 0)) * Math.max(100, s.fol));
}
// i tuoi post (calciatore dai 14 anni e allenatore)
const SOC_POST = {
  allen: { n: 'Foto dall\'allenamento', cd: 2, t: () => pick(['Lavoro, sudore, ripeti. 💪', 'Un altro giorno al campo.', 'Si lavora per domenica.']), fx: { fol: 0.01 } },
  grazie: { n: 'Grazie ai tifosi', cd: 3, t: () => pick(['Grazie per il sostegno, sempre! ❤️', 'Senza di voi non sarebbe lo stesso.', 'Che tifo oggi, grazie!']), fx: { cur: 3, fol: 0.005 } },
  fam: { n: 'Una foto con famiglia o amici', cd: 3, t: () => pick(['La mia squadra più importante. ❤️', 'Domenica in famiglia.', 'Gli amici di sempre.']), fx: { ser: 2, fol: 0.008 } },
  squadra: { n: 'Sostegno alla squadra', cd: 4, t: () => pick(['Uniti si vince. Avanti insieme. 🔥', 'Fiero di questo gruppo.', 'Testa alta, ragazzi.']), fx: { sp: 2, cur: 1 } },
  critici: { n: 'Rispondi ai critici', cd: 6, t: () => pick(['Chi parla da fuori non sa cosa succede dentro.', 'Le critiche le leggo, le risposte le do in campo.', 'Rispetto per chi suda questa maglia.']), fx: { fol: 0.03, risk: 1 } },
  sponsor: { n: 'Post sponsorizzato', cd: 6, t: () => pick(['Con le mie nuove scarpe da allenamento. #adv', 'Il mio integratore di fiducia. #adv', 'Pronto per la stagione con il mio sponsor. #adv']), fx: { money: 1 }, need: () => SOC().fol >= 3000 }
};
function socPostDo(k) {
  const s = SOC(), P = SOC_POST[k], w = socWho(), now = bondNow(); if (!P || w === 'exec') return '';
  if (w === 'player' && ageNow() < 14) return 'Sei ancora troppo piccolo per i social';
  if (P.need && !P.need()) return 'Hai ancora pochi follower per uno sponsor';
  if (s.cd['p' + k] && now - s.cd['p' + k] < P.cd) return 'Hai già pubblicato qualcosa del genere da poco';
  s.cd['p' + k] = now; const t = P.t(), f = P.fx, me = '@' + socSlug(S.player.nome + S.player.cognome) + (w === 'coach' ? '_mister' : '');
  socAdd('tu', me, t, { l: Math.round(Math.max(5, s.fol) * rnd(0.03, 0.12)) });
  let r = 'Pubblicato.'; if (f.fol) s.fol = Math.round(s.fol * (1 + f.fol)); if (f.cur) socCur(f.cur);
  if (f.ser && S.vita) S.vita.ser = clamp(S.vita.ser + f.ser, 0, 100);
  if (f.sp && w === 'player' && typeof spAdd === 'function') spAdd(f.sp); if (f.sp && w === 'coach' && S.coach.team) S.coach.team.morale = clamp(S.coach.team.morale + f.sp, 0, 100);
  if (f.money) { const m = Math.round(s.fol / 60 / 10) * 10; S.player.money += m; r += ` Lo sponsor ti paga ${eur(m)}.`; }
  if (f.risk) { if (R() < 0.45) { if (w === 'player') S.player.fid = clamp(S.player.fid - 3, 0, 100); else if (S.coach.board) S.coach.board.conf = clamp(S.coach.board.conf - 3, 0, 100); socCur(-2); r += ' La società non ha gradito: ti chiedono più prudenza.'; socAdd('stampa', socPress(socClub()), `📰 Polemica social: ${S.player.cognome} risponde ai critici.`); } else { socCur(2); r += ' I tifosi sono con te.'; } }
  return r;
}
if (typeof EVENTS !== 'undefined') EVENTS.push(
  { k: 'cu_inc', once: 999, from: 'Curva', when: () => false, t: 'Il direttivo della curva vuole parlarti',
    b: () => `Dopo le ultime partite in curva c'è malumore. I capi del tifo organizzato chiedono un incontro ${socWho() === 'coach' ? 'con il mister' : 'con te'}, fuori dal centro sportivo.`, def: 2,
    o: [['Ci vado e ascolto, senza promettere niente', () => { socCur(10); return { morale: 1, _r: 'Un\'ora di discorsi duri, ma rispettosi. Ti hanno stretto la mano.' }; }],
        ['Ci vado e dico come la penso', () => { if (R() < 0.5) { socCur(14); return { rep: 1, _r: 'Li hai convinti: «Così ci piaci».' }; } socCur(-8); return { morale: -3, _r: 'È finita male: urla e minacce. La società ti chiede di non farlo più.' }; }],
        ['Non ci vado: parla il campo', () => { socCur(-5); return { _r: 'In curva l\'hanno presa come una mancanza di rispetto.' }; }]] },
  { k: 'gl_int', once: 999, from: () => socPress(socClub()), when: () => false, t: 'Il giornale locale vuole intervistarti',
    b: () => `${socPress(socClub())} vuole un'intervista: la stagione, la squadra, i tuoi obiettivi.`, def: 0,
    o: [['Parlo della squadra e del gruppo', () => { socCur(3); socAdd('stampa', socPress(socClub()), `📰 Intervista a ${S.player.cognome}: «Questo gruppo può fare grandi cose».`); return { sp: 2, _r: 'Bell\'articolo: i compagni l\'hanno condiviso nel gruppo.' }; }],
        ['Parlo di me e dei miei obiettivi', () => { SOC().fol = Math.round(SOC().fol * 1.05); socAdd('stampa', socPress(socClub()), `📰 ${S.player.cognome} si racconta: «Voglio arrivare in alto».`); return { rep: 2, sp: -1, _r: 'Articolo letto da tanti. Qualche compagno ha storto il naso.' }; }],
        ['Preferisco di no', () => ({ _r: 'Il giornalista ha capito. Per ora.' })]] }
);
function socView() {
  const s = SOC(), w = socWho(), c = socClub(), f = S.flow, hideNow = f && f.match && !f.done;
  const feed = s.feed.filter(x => !(hideNow && x.pm && x.s === S.season && x.w === S.week)).slice(0, 60);
  const ico = { club: '🛡️', tifoso: '💬', stampa: '📰', tu: '👤', curva: '🏳️', ex: '🤝' };
  const prof = w === 'exec' ? (S.exec.job && S.exec.job.role === 'pres' && typeof P_ === 'function' && P_() ? `<div class="kv"><span>Umore dei tifosi</span><span>${typeof effBar === 'function' ? effBar(P_().fans) : Math.round(P_().fans)}</span></div>` : '<p class="mute">Il dirigente non ha un profilo pubblico: qui segui la società e i tifosi.</p>')
    : w === 'player' && ageNow() < 14 ? '<p class="mute">Sei ancora piccolo per i social: qui vedi la pagina della tua squadra.</p>'
    : `<div class="kv"><span>Follower</span><span><b>${s.fol.toLocaleString('it-IT')}</b></span>${socCurOn() ? `<span>La curva</span><span>${typeof effBar === 'function' ? effBar(s.cur) : Math.round(s.cur)} <span class="mute" style="font-size:.8rem">${s.cur >= 80 ? 'sei un idolo' : s.cur >= 60 ? 'ti vogliono bene' : s.cur >= 40 ? 'ti stanno a guardare' : s.cur >= 25 ? 'malumore' : 'contestazione'}</span></span>` : ''}</div>
       <h3 style="margin-top:12px">Pubblica</h3><div class="row" style="gap:6px;flex-wrap:wrap">${Object.entries(SOC_POST).filter(([k, P]) => !(k === 'sponsor' && w !== 'player')).map(([k, P]) => `<button data-socp="${k}" ${P.need && !P.need() ? 'disabled title="Servono almeno 3.000 follower"' : ''}>${P.n}</button>`).join('')}</div>
       <p class="mute" style="font-size:.8rem">I follower crescono con la categoria, la reputazione e i gol. La curva segue i risultati, le prestazioni e quello che dici: un idolo della curva gioca più sereno, una curva contro pesa.</p>`;
  return `<div class="grid"><div class="card"><h3>${w === 'exec' ? 'La società sui social' : 'Il tuo profilo'}</h3>${prof}</div>
    <div class="card" style="grid-column:1/-1"><h3>Il feed${c ? ' · ' + esc(c.name) : ''}</h3>${feed.length ? feed.map(x => `<div style="padding:8px 0;border-bottom:1px solid var(--line)"><div style="font-size:.8rem" class="mute">${ico[x.k] || '•'} <b style="color:var(--txt)">${esc(x.a)}</b> · ${x.s === S.season && x.w === S.week ? 'questa settimana' : x.s === S.season ? (S.week - x.w) + ' sett. fa' : seasonLabel(x.s)}</div><div style="margin-top:3px">${esc(x.t)}</div><div class="mute" style="font-size:.75rem;margin-top:2px">♥ ${x.l}</div></div>`).join('') : '<p class="mute">Ancora niente: dopo la prossima partita qui trovi la società, i tifosi e il giornale.</p>'}${hideNow ? '<p class="mute" style="font-size:.8rem">I post sulla partita di questa settimana compaiono dopo averla giocata.</p>' : ''}</div></div>`;
}
function socBind() { document.querySelectorAll('[data-socp]').forEach(b => b.onclick = () => { toast(socPostDo(b.dataset.socp)); saveLocal(); render(); }); }

/* ================= V.0.46.0 — interviste vere =================
   Domande che nascono da quello che succede (voci di mercato, panchina, Nazionale, rinnovo, fischi, derby, obiettivi, il futuro dell'allenatore).
   Ogni risposta ha effetti subito e alcune tornano dopo (S.ivMem). Lo storico è nella pagina Social. */
function ivPaper() { const w = socWho(), c = typeof socClub === 'function' ? socClub() : null; const r = typeof socPress === 'function' ? socPress(c) : 'La stampa'; return c && !c.nat && c.tier <= 2 && R() < 0.4 ? pick(['Sky Sport', 'DAZN', 'Il Corriere dello Sport', 'La Gazzetta dello Sport', 'Tuttosport']) : r; }
function ivLog(t, a, m) { const d = (m && m.data) || {}; (S.ivLog = S.ivLog || []).unshift({ s: S.season, w: S.week, t, a, p: d.p || S._ivP || '', j: d.j || null }); if (S.ivLog.length > 40) S.ivLog.pop();
  if (d.j && typeof pressRap === 'function') { const x = String(a); pressRap(d.j, /procuratore|no comment|non parlo|polemic|basta|ridicol|lasciatemi/i.test(x) ? -8 : /squadra|gruppo|lavoro|rispett|grazie|tifosi/i.test(x) ? 5 : 2); } }
function ivMem(k, wk, d) { (S.ivMem = S.ivMem || []).push(Object.assign({ k, at: bondNow() + wk }, d || {})); }
function ivCur(x) { const s = SOC(); s.cur = clamp((s.cur || 55) + x, 0, 100); }
function ivOpt(lab, fx, log) { return [lab, (c, m) => { const r = typeof fx === 'function' ? fx(c, m) : Object.assign({}, fx); ivLog((m && m.title) || 'Intervista', typeof lab === 'function' ? lab(c, m && m.data) : lab, m); return r; }]; }
const IV_FROM = (c, d) => (d && d.p) || 'Ufficio stampa';
if (typeof EVENTS !== 'undefined') EVENTS.push(
  { k: 'iv_merc', from: IV_FROM, when: () => false, t: 'Intervista: le voci di mercato', b: (c, d) => `${d.p}: «Si parla molto di te: ${d.cl ? 'il ' + d.cl + ' ti segue da settimane' : 'diverse società ti seguono'}. Resti o vai via?»`, def: 0,
    o: [ivOpt('«Sto bene qui, penso solo alla squadra»', (c, m) => { const sc = S.player.scouts || {}; Object.values(sc).forEach(e => e.i = Math.max(0, e.i - 10)); ivCur(4); return { fid: 2, sp: 1, _r: 'I tifosi apprezzano. Chi ti seguiva rallenta un po\'.' }; }),
        ivOpt('«Mai dire mai: nel calcio succede di tutto»', (c, m) => { const sc = S.player.scouts || {}; Object.values(sc).forEach(e => e.i = Math.min(100, e.i + 12)); ivCur(-5); return { fid: -3, rep: 1, _r: 'Il titolo fa il giro dei siti. Il mister non ha gradito, le altre società sì.' }; }),
        ivOpt('«Parlate con il mio procuratore»', (c, m) => { const sc = S.player.scouts || {}; Object.values(sc).forEach(e => e.i = Math.min(100, e.i + 6)); ivCur(-2); return { fid: -1, rep: 1, _r: 'Risposta da professionista navigato.' }; })] },
  { k: 'iv_mister', from: IV_FROM, when: () => false, t: 'Intervista: poco spazio', b: (c, d) => `${d.p}: «Ultimamente giochi poco. Sei deluso dalle scelte di ${c.coach || 'mister'}?»`, def: 0,
    o: [ivOpt('«Rispetto le scelte, lavoro per farmi trovare pronto»', { fid: 4, sp: 2, _r: 'Il mister lo legge e lo apprezza.' }),
        ivOpt('«Credo di meritare più spazio»', () => { ivMem('ivm', 4); return { fid: -6, morale: 2, rep: 1, _r: 'Il titolo è grosso. Vedremo come la prende il mister.' }; }),
        ivOpt('«Ne parlerò con lui, non con i giornali»', { fid: 1, _r: 'Una risposta che chiude la questione.' })] },
  { k: 'iv_naz', from: IV_FROM, when: () => false, t: 'Intervista: la Nazionale', b: (c, d) => `${d.p}: «Stai facendo una grande stagione. Pensi alla Nazionale?»`, def: 0,
    o: [ivOpt('«È il sogno di ogni bambino. Lavoro per meritarla»', { morale: 2, rep: 1, _r: 'Parole giuste: in federazione le hanno lette.' }),
        ivOpt('«Penso al club, il resto verrà»', { fid: 2, _r: 'Il mister apprezza.' }),
        ivOpt('«Il CT dovrebbe guardare chi gioca davvero»', () => { const a = S.player.azz || (S.player.azz = {}); a.pol = S.season; return { rep: 2, _r: 'I tifosi ti danno ragione. A Coverciano un po\' meno.' }; })] },
  { k: 'iv_rinn', from: IV_FROM, when: () => false, t: 'Intervista: il contratto in scadenza', b: (c, d) => `${d.p}: «Il tuo contratto scade a giugno. Rinnovi?»`, def: 0,
    o: [ivOpt('«Vorrei restare: qui sto bene»', () => { ivCur(5); S.player.rinnOk = S.season; return { fid: 2, _r: 'La società ne prende nota: il rinnovo si avvicina.' }; }),
        ivOpt('«Vedremo a fine stagione»', { _r: 'Nessun titolo, nessun problema.' }),
        ivOpt('«Ascolterò tutte le offerte»', () => { ivCur(-6); return { fid: -2, offers: 1.5, _r: 'Il telefono del procuratore comincia a squillare. In società non sorridono.' }; })] },
  { k: 'iv_tif', from: IV_FROM, when: () => false, t: 'Intervista: i fischi', b: (c, d) => `${d.p}: «Dopo le ultime sconfitte lo stadio ha fischiato. Cosa dici ai tifosi?»`, def: 0,
    o: [ivOpt('«Hanno ragione: dobbiamo dare di più»', () => { ivCur(5); return { sp: -1, _r: 'La curva apprezza l\'onestà. Qualche compagno meno.' }; }),
        ivOpt('«Ora serve il loro sostegno»', () => { ivCur(1); return { sp: 1, _r: 'Un appello che divide.' }; }),
        ivOpt('«I fischi non aiutano nessuno»', () => { ivCur(-8); return { sp: 2, morale: -1, _r: 'Il gruppo è con te. La curva molto meno: alla prossima ti aspetta.' }; })] },
  { k: 'iv_derby', from: IV_FROM, when: () => false, t: (c, d) => 'Intervista: verso il derby con il ' + d.opp, b: (c, d) => `${d.p}: «Domenica c'è il derby con il ${d.opp}. Che partita sarà?»`, def: 0,
    o: [ivOpt('«Una partita come le altre: tre punti in palio»', { fid: 1, _r: 'Risposta prudente.' }),
        ivOpt('«La vinciamo noi, e la città lo sa»', (c, m) => { ivCur(6); ivMem('derby', 1, { opp: m.data.oid }); return { morale: 3, _r: 'La curva canta il tuo nome. Adesso però bisogna vincerla.' }; }),
        ivOpt('«Massimo rispetto per loro»', { rep: 1, _r: 'Fair play.' })] },
  { k: 'iv_obj', from: IV_FROM, when: () => false, t: 'Intervista: gli obiettivi della stagione', b: (c, d) => `${d.p}: «Comincia la stagione. ${d.att ? 'Quanti gol ti dai come obiettivo?' : 'Che obiettivo ti dai?'}»`, def: 0,
    o: [ivOpt((c, d) => d && d.att ? `«Almeno ${d.n} gol»` : '«Giocare tutte le partite e crescere»', (c, m) => { ivMem('obj', 18, { n: m.data.n, att: m.data.att, g0: S.ss.gol, p0: S.ss.pres }); return { morale: 2, _r: 'L\'obiettivo è scritto sul giornale: a metà stagione qualcuno farà i conti.' }; }),
        ivOpt('«L\'obiettivo è quello della squadra»', { fid: 1, sp: 1, _r: 'Il mister approva.' })] },
  // allenatore
  { k: 'ic_fut', from: IV_FROM, when: () => false, t: 'Intervista: il tuo futuro', b: (c, d) => `${d.p}: «Si dice che ${d.cl ? 'il ' + d.cl : 'qualche società più grande'} abbia chiesto di te. Resti?»`, def: 0,
    o: [ivOpt('«Sono felice qui, ho un progetto da finire»', () => { const b = S.coach.board; if (b) b.conf = clamp(b.conf + 4, 0, 100); ivCur(4); return { _r: 'Il presidente ti chiama per ringraziarti.' }; }),
        ivOpt('«Nel calcio non si sa mai»', () => { const b = S.coach.board; if (b) b.conf = clamp(b.conf - 5, 0, 100); return { _r: 'In società non hanno gradito.' }; }),
        ivOpt('«Penso solo alla prossima partita»', { _r: 'Nessun titolo.' })] },
  { k: 'ic_giov', from: IV_FROM, when: () => false, t: 'Intervista: i giovani', b: (c, d) => `${d.p}: «Il settore giovanile sforna talenti. Quando li vedremo in campo?»`, def: 0,
    o: [ivOpt('«Presto: chi merita gioca, a qualsiasi età»', () => { ivMem('giov', 8, { w0: S.week }); ivCur(3); return { _r: 'Promessa fatta: i giornali la ricorderanno.' }; }),
        ivOpt('«Devono crescere con calma»', { _r: 'Risposta prudente.' }),
        ivOpt('«Qui si gioca per vincere, non per fare esperimenti»', () => { ivCur(-2); return { _r: 'Il responsabile del vivaio storce il naso.' }; })] },
  { k: 'ic_merc', from: IV_FROM, when: () => false, t: 'Intervista: cosa chiedi al mercato', b: (c, d) => `${d.p}: «Il mercato è aperto. Cosa manca alla tua squadra?»`, def: 0,
    o: [ivOpt('«Questa rosa mi piace così»', () => { S.coach.team.morale = clamp(S.coach.team.morale + 3, 0, 100); return { _r: 'I giocatori apprezzano la fiducia.' }; }),
        ivOpt('«Serve qualcosa in più, la società lo sa»', () => { const b = S.coach.board; if (b) b.conf = clamp(b.conf - 2, 0, 100); if (typeof cmState === 'function') { const st = cmState(); if (st && st.bud != null) st.bud = Math.round(st.bud * 1.08); } return { _r: 'Il presidente non ama le richieste pubbliche, ma qualche soldo in più per il mercato salta fuori.' }; }),
        ivOpt('«Del mercato parla il direttore sportivo»', { _r: 'Diplomatico.' })] },
  // Deadline Day: a fine giornata
  { k: 'dd_int', from: IV_FROM, when: () => false, t: 'Deadline Day: l\'ultima domanda', b: (c, d) => d.who === 'coach' ? `${d.p}: «Il mercato è chiuso. Hai la squadra che volevi?»` : `${d.p}: «Il mercato è chiuso${d.hot ? ' e tu sei rimasto, nonostante l\'interesse di altre squadre' : ''}. Come la vivi?»`, def: 0,
    o: [ivOpt((c, d) => d && d.who === 'coach' ? '«Sì: siamo pronti»' : '«Felice di restare, ora testa al campo»', (c, m) => { if (m.data.who === 'coach') { const b = S.coach.board; if (b) b.conf = clamp(b.conf + 3, 0, 100); ivMem('ddok', 10); } else ivCur(3); return m.data.who === 'coach' ? { _r: 'Il presidente apprezza. Fra qualche settimana si vedrà se avevi ragione.' } : { fid: 2, _r: 'Parole giuste.' }; }),
        ivOpt((c, d) => d && d.who === 'coach' ? '«Ci manca qualcosa, ma lavoreremo con quello che abbiamo»' : '«Ci ho pensato, non lo nego»', (c, m) => m.data.who === 'coach' ? (S.coach.team.morale = clamp(S.coach.team.morale - 1, 0, 100), { _r: 'Sincero. Qualche giocatore si è sentito in discussione.' }) : { fid: -2, rep: 1, _r: 'Onesto, ma il mister non è contento.' }),
        ivOpt('«Nessun commento»', { _r: 'Si chiude qui.' })] }
);
// i ricordi delle interviste: tornano dopo qualche settimana
function ivMemRun() {
  const now = bondNow(), due = (S.ivMem || []).filter(x => x.at <= now); if (!due.length) return; S.ivMem = S.ivMem.filter(x => x.at > now);
  const P = ivPaper();
  due.forEach(x => {
    if (x.k === 'obj' && S.player && S.mode !== 'coach' && S.mode !== 'exec') { const g = S.ss.gol - (x.g0 || 0), pr = S.ss.pres - (x.p0 || 0);
      if (x.att) { if (g >= x.n * 0.45) { S.player.rep = clamp(S.player.rep + 2, 0, 100); ivCur(4); addMsg(P, 'Sulla strada giusta', `A inizio stagione avevi detto «almeno ${x.n} gol». A metà strada sei a ${g}: il giornale ti dà ragione.`); } else { ivCur(-4); addMsg(P, 'L\'obiettivo si allontana', `Avevi promesso almeno ${x.n} gol: per ora sono ${g}. In curva qualcuno te lo ricorda.`); } }
      else if (pr >= 12) addMsg(P, 'Promessa mantenuta', `Avevi detto di voler giocare tutte le partite: ${pr} presenze finora. Continuità.`); }
    if (x.k === 'ivm' && S.player) { if ((S.player.fid || 0) < 40) { S.player.fid = clamp(S.player.fid - 3, 0, 100); addMsg('Spogliatoio', 'Il mister non ha dimenticato', 'Le tue parole sui giornali non gli sono piaciute: in allenamento il clima è freddo.'); } else addMsg('Spogliatoio', 'Chiarito tutto', 'Dopo l\'intervista vi siete parlati: tutto chiarito, si guarda avanti.'); }
    if (x.k === 'derby') { const r = (S.myRes || []).slice(-2).find(z => z.opp && club(x.opp) && z.opp === club(x.opp).name); if (r) { if (r.gf > r.ga) { ivCur(8); addMsg('Social', 'Promessa mantenuta: derby vinto', 'Avevi detto «la vinciamo noi». L\'hai vinta: in città non si parla d\'altro.'); } else { ivCur(-8); addMsg('Social', 'Le parole del derby', 'Avevi detto «la vinciamo noi». Non è andata così: i tifosi avversari te lo ricordano sui social.'); } } }
    if (x.k === 'giov' && S.coach && S.coach.team) { const yg = S.coach.team.roster.filter(z => z.eta <= 20 && (z.pres || 0) > 0).length; const b = S.coach.board;
      if (yg >= 2) { ivCur(4); if (b) b.conf = clamp(b.conf + 2, 0, 100); addMsg(P, 'I giovani in campo', `Avevi promesso spazio ai giovani: ${yg} ragazzi hanno già esordito. Il vivaio ringrazia.`); } else { ivCur(-3); addMsg(P, 'E i giovani?', 'Avevi promesso spazio ai ragazzi del vivaio. Finora non se n\'è visto nessuno.'); } }
    if (x.k === 'ddok' && S.coach && S.coach.board) { const pos = typeof teamPosition === 'function' ? teamPosition() : null, exp = S.coach.board.exp; if (pos && exp) { if (pos <= exp) { S.coach.board.conf = clamp(S.coach.board.conf + 2, 0, 100); addMsg(P, 'Avevi ragione', `Avevi detto che la squadra era pronta: oggi siete ${pos}°.`); } else { S.coach.board.conf = clamp(S.coach.board.conf - 3, 0, 100); addMsg(P, 'Pronta?', `A fine mercato avevi detto che la squadra era pronta. Oggi siete ${pos}°: il presidente se lo ricorda.`); } } }
  });
}
function ivSpawn(k, d) { const ev = EVENTS.find(e => e.k === k); if (!ev) return false; S._ivP = d.p; const ok = spawnEvent(ev, d); if (ok) { S.ivCd = bondNow(); (S.ivK = S.ivK || {})[k] = bondNow(); } return ok; }
function ivWeek() {
  ivMemRun();
  const now = bondNow(), w = socWho(); if (S.week < 2 || S.week >= END_WEEK || (S.ivCd && now - S.ivCd < 5) || S.msgs.some(m => m.type === 'event' && m.state === 'open')) return;
  const cdk = (k, n) => !(S.ivK && S.ivK[k] && now - S.ivK[k] < n), p = S.player, d = { p: ivPaper() }, L = [];
  if (w === 'player') {
    const c = myClub(); if (!c || p.status !== 'senior' || ageNow() < 16) return;
    const ctx = typeof evCtx === 'function' ? evCtx() : {};
    if (S.week <= 6 && cdk('iv_obj', 40)) { const att = ['A', 'C'].includes(p.ruolo); L.push(['iv_obj', { att, n: att ? Math.max(3, Math.round((p.ruolo === 'A' ? 0.45 : 0.18) * 34 * (S.ss.team ? S.ss.pres / Math.max(1, S.ss.team) : 0.8))) : 0 }]); }
    const sc = Object.entries(p.scouts || {}).filter(([id, e]) => e.i >= 50 && S.clubs[+id]).sort((a, b) => b[1].i - a[1].i)[0];
    if (sc && cdk('iv_merc', 12)) L.push(['iv_merc', { cl: S.clubs[+sc[0]].name }]);
    if ((ctx.benchRun >= 2 || p.fid < 35) && cdk('iv_mister', 10)) L.push(['iv_mister', {}]);
    if (typeof nazCatNow === 'function' && nazCatNow() === 'A' && p.rep >= 55 && cdk('iv_naz', 20)) L.push(['iv_naz', {}]);
    if (p.contract && p.contract.years <= 1 && S.week >= 18 && cdk('iv_rinn', 26)) L.push(['iv_rinn', {}]);
    const lr = (S.myRes || []).slice(-3); if (lr.length === 3 && lr.filter(r => r.gf < r.ga).length >= 2 && cdk('iv_tif', 8)) L.push(['iv_tif', {}]);
    const nx = typeof dashNext === 'function' ? dashNext(compOfClub(c.id), c.id) : null, oc = nx ? S.clubs[nx.opp] : null;
    if (oc && c.geo != null && oc.geo != null && cityDist(c, oc) * 11 <= 30 && nx.w <= S.week + 1 && cdk('iv_derby', 15)) L.push(['iv_derby', { opp: oc.name, oid: oc.id }]);
  } else if (w === 'coach') {
    const co = S.coach, j = co.job; if (!j || j.role !== 'capo' || j.team !== 'S') return; const c = club(j.clubId);
    if ((S.coach.rep || 0) >= 40 && cdk('ic_fut', 20)) { const big = S.clubs.filter(z => !z.nat && z.tier < c.tier && z.tier >= c.tier - 1); L.push(['ic_fut', { cl: big.length ? pick(big).name : null }]); }
    if (S.week >= 6 && cdk('ic_giov', 30)) L.push(['ic_giov', {}]);
    if (typeof mkSess === 'function' && mkSess(c.tier).open && cdk('ic_merc', 20)) L.push(['ic_merc', {}]);
  } else return;
  if (!L.length || R() > 0.4) return;
  const [k, x] = pick(L); ivSpawn(k, Object.assign(d, x));
}
// lo storico nella pagina Social
function ivLogHTML() { const l = S.ivLog || []; if (!l.length) return ''; return `<div class="card"><h3>Le tue interviste</h3><table class="nosort">${l.slice(0, 12).map(x => `<tr><td class="mute" style="white-space:nowrap">${seasonLabel(x.s)} · sett. ${x.w}</td><td>${esc(x.p || '')}</td><td>${esc(String(x.t).replace(/^Intervista: /, ''))}</td><td><i>${esc(x.a)}</i></td></tr>`).join('')}</table></div>`; }
{ const _sv = socView; socView = function () { return _sv.apply(this, arguments) + ivLogHTML(); }; }

/* ================= V.0.47.0 — le testate e le loro redazioni =================
   Ogni paese ha i suoi giornali sportivi e la sua tv; ogni città il suo giornale locale (socPress).
   Ogni testata ha un organigramma (direttore, vice, caporedattore calcio, inviati, opinionista) che cambia di stagione in stagione:
   si invecchia, si va in pensione, si cambia giornale, si fa carriera. Le interviste le fa una persona vera, che si ricorda di te. */
const PRESS_NAT = {
  ITA: [['Gazzetta Sportiva', 'q'], ['Corriere dello Stadio', 'q'], ['Tutto il Calcio', 'q'], ['Calcio TV', 'tv'], ['Pallone24', 'web']],
  ENG: [['The Daily Pitch', 'q'], ['Football Herald', 'q'], ['Goal Channel', 'tv']], ESP: [['Diario Marcador', 'q'], ['Sport Ibérico', 'q'], ['Canal Gol', 'tv']],
  GER: [['Sportblatt', 'q'], ['Fußball Kurier', 'q'], ['Kick TV', 'tv']], FRA: [['Le Quotidien du Sport', 'q'], ['Le Ballon Rond', 'q'], ['Canal Foot', 'tv']],
  POR: [['Jornal da Bola', 'q'], ['Diário Desportivo', 'q'], ['Bola TV', 'tv']], NED: [['Voetbal Dagblad', 'q'], ['Sportkrant', 'q'], ['Oranje Sport TV', 'tv']],
  BEL: [['Sport Belge', 'q'], ['Het Voetbalblad', 'q'], ['Foot TV', 'tv']], SCO: [['The Scottish Terrace', 'q'], ['Glasgow Football Times', 'q'], ['Pitchside TV', 'tv']],
  TUR: [['Futbol Gazetesi', 'q'], ['Spor Haber', 'q'], ['Saha TV', 'tv']], SUI: [['Sportzeitung Schweiz', 'q'], ['Le Matin Sportif', 'q'], ['Swiss Goal', 'tv']],
  AUT: [['Wiener Sportblatt', 'q'], ['Fußball Österreich', 'q'], ['Anstoß TV', 'tv']], GRE: [['Athlitiki Ora', 'q'], ['Gipedo', 'q'], ['Gol Hellas', 'tv']],
  CZE: [['Sportovní Deník', 'q'], ['Fotbal Plus', 'q'], ['Gól TV', 'tv']], DEN: [['Boldbladet', 'q'], ['Sporten', 'q'], ['Mål TV', 'tv']],
  CRO: [['Sportski Dnevnik', 'q'], ['Nogomet Danas', 'q'], ['Gol Hrvatska', 'tv']], UKR: [['Futbol Ukraina', 'q'], ['Sport Ekspres', 'q'], ['Gol TV Kyiv', 'tv']],
  POL: [['Przegląd Piłkarski', 'q'], ['Dziennik Sportowy', 'q'], ['Gol Polska', 'tv']], SRB: [['Fudbal Danas', 'q'], ['Sportske Vesti', 'q'], ['Gol Srbija', 'tv']],
  NOR: [['Fotballavisa', 'q'], ['Sportsdagbladet', 'q'], ['Mål Norge', 'tv']], SWE: [['Fotbollsbladet', 'q'], ['Sportdagen', 'q'], ['Mål Sverige', 'tv']],
  ROU: [['Gazeta Fotbalului', 'q'], ['Ziarul Sportiv', 'q'], ['Gol România', 'tv']], BRA: [['Diário do Gol', 'q'], ['Lance Final', 'q'], ['Canal Bola', 'tv']],
  ARG: [['Diario Gambeta', 'q'], ['La Hinchada', 'q'], ['Canal Gol Argentina', 'tv']], MEX: [['Diario Cancha', 'q'], ['La Afición Hoy', 'q'], ['Gol México', 'tv']],
  USA: [['Soccer Daily', 'q'], ['The Pitch Report', 'q'], ['Kickoff Network', 'tv']], JPN: [['Sakkā Shinbun', 'q'], ['Nippon Sports Daily', 'q'], ['J-Goal TV', 'tv']],
  KSA: [['Al-Malaab', 'q'], ['Al-Riyadi Daily', 'q'], ['Goal Arabia', 'tv']],
  IRL: [['The Irish Terrace', 'q'], ['Gaelic Football Post', 'q'], ['Emerald Goal TV', 'tv']], NIR: [['Belfast Sports Gazette', 'q'], ['The Ulster Pitch', 'q'], ['Lagan Goal TV', 'tv']], WAL: [['The Welsh Terrace', 'q'], ['Y Bêl', 'q'], ['Gôl Cymru', 'tv']],
  SVK: [['Futbalový Denník', 'q'], ['Šport Dnes', 'q'], ['Gól TV Slovensko', 'tv']], SLO: [['Nogometni Dnevnik', 'q'], ['Šport Danes', 'q'], ['Gol Slovenija', 'tv']], HUN: [['Futball Napló', 'q'], ['Magyar Sportlap', 'q'], ['Gól Magyarország', 'tv']],
  BUL: [['Futbolen Vestnik', 'q'], ['Sport Dnes', 'q'], ['Gol Balgaria', 'tv']], ALB: [['Gazeta e Futbollit', 'q'], ['Sporti Sot', 'q'], ['Gol Shqipëria', 'tv']], KOS: [['Futbolli Ditor', 'q'], ['Sporti i Kosovës', 'q'], ['Gol Prishtina', 'tv']],
  MKD: [['Fudbalski Vesnik', 'q'], ['Sport Denes', 'q'], ['Gol Makedonija', 'tv']], MNE: [['Fudbal Crne Gore', 'q'], ['Sportske Novine', 'q'], ['Gol Podgorica', 'tv']], BIH: [['Sportski Glas', 'q'], ['Fudbalski List', 'q'], ['Gol BiH', 'tv']],
  CYP: [['Kypriaki Mpala', 'q'], ['Athlitika Nea', 'q'], ['Gol Kypros', 'tv']], MLT: [['The Malta Pitch', 'q'], ['Il-Ballun', 'q'], ['Goal Malta', 'tv']], LUX: [['Lëtzebuerger Fussball', 'q'], ['Le Sport du Grand-Duché', 'q'], ['Goal Lëtzebuerg', 'tv']],
  ISL: [['Fótboltablaðið', 'q'], ['Íþróttafréttir', 'q'], ['Mark Ísland', 'tv']], FIN: [['Jalkapallolehti', 'q'], ['Urheilu Tänään', 'q'], ['Maali TV', 'tv']], EST: [['Jalgpallileht', 'q'], ['Spordi Päevik', 'q'], ['Värav TV', 'tv']],
  LVA: [['Futbola Avīze', 'q'], ['Sporta Diena', 'q'], ['Vārti TV', 'tv']], LTU: [['Futbolo Žinios', 'q'], ['Sporto Diena', 'q'], ['Vartai TV', 'tv']], GEO: [['Pekhburti Dghes', 'q'], ['Sport Tbilisi', 'q'], ['Goli TV', 'tv']],
  ARM: [['Futbol Hayastan', 'q'], ['Marzakan Or', 'q'], ['Gol Yerevan', 'tv']], AZE: [['Futbol Günü', 'q'], ['İdman Xəbər', 'q'], ['Qol TV Bakı', 'tv']], KAZ: [['Futbol Qazaqstan', 'q'], ['Sport Kün', 'q'], ['Gol TV Almaty', 'tv']],
  ISR: [['HaKaduregel', 'q'], ['Sport HaYom', 'q'], ['Shaar TV', 'tv']], FRO: [['Fótbóltsblaðið', 'q'], ['Ítróttartíðindi', 'q'], ['Mál Føroyar', 'tv']], AND: [['El Diari de la Pilota', 'q'], ['Esport Pirineu', 'q'], ['Gol Andorra', 'tv']],
  GIB: [['The Rock Pitch', 'q'], ['Gibraltar Sports Post', 'q'], ['Rock Goal TV', 'tv']], SMR: [['Il Titano Sportivo', 'q'], ['Calcio del Titano', 'q'], ['Tele Titano Sport', 'tv']]
};
const PRESS_ROLE = { dir: 'Direttore', vice: 'Vicedirettore', capo: 'Caporedattore calcio', inv: 'Inviato', op: 'Opinionista' };
const PRESS_TONO = ['velenoso', 'critico', 'equilibrato', 'tifoso', 'amico dei calciatori'];
function PRESS() { if (!S.press || !S.press.T) S.press = { s: S.season, T: {}, log: [], n: 0 }; return S.press; }
function pressNat(c) { return c && c.nat ? c.nat : 'ITA'; }
function pressMkName(nat) {
  const f = R() < (nat === 'ITA' ? 0.25 : 0.18);
  if (nat === 'ITA' || typeof FXN === 'undefined' || !FXN[nat]) return (f ? pick(VITA_NF) : pick(NOMI)) + ' ' + pick(COGNOMI);
  const n = FXN[nat], ff = f && typeof VITA_FX_F !== 'undefined' && VITA_FX_F[nat];
  return (ff ? pick(VITA_FX_F[nat]) : pick(n.nomi)) + ' ' + pick(n.cogn);
}
function pressMkPerson(nat, a0, a1) { const P = PRESS(); return { id: ++P.n, n: pressMkName(nat), eta: rint(a0, a1), nat, tono: rint(0, 4), rap: 50, since: S.season, sy: 0 }; }
function pressMk(id, name, nat, tipo, city) {
  const big = tipo !== 'loc', T = { id, n: name, nat, tipo, city: city || null, born: S.season, st: {}, hist: [] };
  T.st.dir = pressMkPerson(nat, 48, 64); T.st.vice = big ? pressMkPerson(nat, 40, 56) : null; T.st.capo = pressMkPerson(nat, 34, 55);
  T.st.inv = Array.from({ length: big ? rint(2, 3) : 1 }, () => pressMkPerson(nat, 24, 45)); T.st.op = big ? pressMkPerson(nat, 50, 72) : null;
  if (T.st.op && R() < 0.4) T.st.op.ex = 1;   // un ex calciatore in studio
  pressStaff(T).forEach(([, x]) => { x.sy = rint(0, 7); });   // chi c'è già quando apri il giornale è lì da qualche anno
  return T;
}
function pressGet(id) {
  const P = PRESS(); if (P.T[id]) return P.T[id];
  let T = null;
  if (id.startsWith('N:')) { const [, nat, i] = id.split(':'), d = (PRESS_NAT[nat] || [])[+i]; if (d) T = pressMk(id, d[0], nat, d[1]); }
  else if (id.startsWith('L:')) { const c = S.clubs[+id.slice(2)]; if (c) T = pressMk(id, socPress(c), pressNat(c), 'loc', c.city); }
  if (T) P.T[id] = T; return T;
}
function pressLocId(c) { return 'L:' + c.id; }
/** le testate che seguono chi sei adesso: il giornale della città, poi i nazionali del paese (dalla terza serie in su, o all'estero in prima e seconda) */
function pressFor() {
  const c = socClub(); if (!c) return [];
  const nat = pressNat(c), L = [pressGet(pressLocId(c))], nb = (PRESS_NAT[nat] || []).length;
  const big = c.nat ? (c.lg ? (parseInt(String(c.lg).slice(3), 10) || 9) <= 2 : true) : c.tier <= 3;
  if (big) for (let i = 0; i < nb; i++) { if (!c.nat && c.tier === 3 && i >= 2) break; L.push(pressGet('N:' + nat + ':' + i)); }
  return L.filter(Boolean);
}
function pressStaff(T) { const s = T.st; return [['dir', s.dir], ['vice', s.vice], ['capo', s.capo]].concat(s.inv.map(x => ['inv', x]), [['op', s.op]]).filter(x => x[1]); }
function pressFind(pid) { for (const T of Object.values(PRESS().T)) for (const [r, x] of pressStaff(T)) if (x.id === pid) return [T, r, x]; return null; }
/** chi ti fa la domanda: l'inviato (o il caporedattore) di una delle testate che ti seguono */
function pressPick() {
  const L = pressFor(); if (!L.length) return null;
  const T = L.length > 1 && R() < 0.55 ? pick(L.slice(1)) : L[0];
  const cand = T.st.inv.concat(R() < 0.3 ? [T.st.capo] : []), x = pick(cand); return x ? [T, x] : null;
}
function pressRap(pid, d) { const f = pid && pressFind(pid); if (f) f[2].rap = clamp(f[2].rap + d, 0, 100); }
function pressLog(T, t) { const P = PRESS(); T.hist.unshift({ s: S.season, t }); if (T.hist.length > 20) T.hist.pop(); P.log.unshift({ s: S.season, tid: T.id, t }); if (P.log.length > 60) P.log.pop(); }
/* V.0.75.0: un freno ai cambi. Nessuno cambia prima di 3 stagioni nel ruolo; poi la probabilità cresce piano con gli anni
   (un direttore resta di solito 7-10 anni). Per chi c'era già all'inizio della partita, gli anni nel ruolo sono sparsi (sy).
   V.0.160.0: chi è appena arrivato parte da zero (prima riceveva anni finti e il freno non valeva), servono quattro stagioni,
   e in ogni redazione se ne va al massimo una persona all'anno, pensioni a parte. */
let PRESS_ONE = 0;
function pressGo(x, top, k) { if (x.sy == null) x.sy = 0; const y = S.season - (x.since != null ? x.since : S.season) + x.sy; if (y < 4 || PRESS_ONE) return false; if (R() >= Math.min(top, (0.015 + (y - 4) * 0.012) * (k || 1))) return false; PRESS_ONE = 1; return true; }
function pressIn(x) { x.since = S.season; x.sy = 0; return x; }   // un incarico nuovo: gli anni ripartono
// in Rassegna stampa solo i cambi di chi conta per te: direttori e caporedattori delle testate che ti seguono, chi ha un rapporto con te
function pressMatters(x) { return x && Math.abs((x.rap != null ? x.rap : 50) - 50) >= 12; }
/** il cambio di stagione nelle redazioni */
function pressYear() {
  const P = PRESS(), Ts = Object.values(P.T), news = [], mine = new Set(pressFor().map(t => t.id).concat(P.last || []));
  const pool = nat => Ts.filter(t => t.nat === nat);
  if (!P.v160) { P.v160 = 1; Ts.forEach(T => pressStaff(T).forEach(([, x]) => { x.sy = x.since > T.born ? 0 : x.sy != null ? x.sy : rint(0, 7); })); }
  Ts.forEach(T => {
    PRESS_ONE = 0; pressStaff(T).forEach(([, x]) => x.eta++);
    const s = T.st, out = (x, why) => { pressLog(T, `${x.n} lascia: ${why}.`); if (mine.has(T.id) && pressMatters(x)) news.push(`${T.n}: ${x.n} lascia (${why}).`); };
    // la direzione
    if (s.dir.eta >= 67 || pressGo(s.dir, 0.25, 2.5)) {
      const old = s.dir, why = old.eta >= 67 ? 'va in pensione' : pick(['cambia editore', 'si dimette dopo un anno difficile', 'passa alla televisione', 'lo ha deciso l\'editore']);
      const others = pool(T.nat).filter(t => t !== T && t.tipo !== 'loc' && t.st.capo && t.st.capo.eta < 60), ext = T.tipo !== 'loc' && others.length && R() < 0.35 ? pick(others) : null;
      if (ext) { s.dir = pressIn(ext.st.capo); ext.st.capo = pressMkPerson(T.nat, 34, 52); pressLog(ext, `${s.dir.n} lascia per dirigere ${T.n}; nuovo caporedattore ${ext.st.capo.n}.`); }
      else if (s.vice && R() < 0.6) { s.dir = pressIn(s.vice); s.vice = pressMkPerson(T.nat, 38, 54); }
      else { s.dir = (R() < 0.5 && s.capo) ? s.capo : pressMkPerson(T.nat, 45, 60); pressIn(s.dir); if (s.dir === s.capo) s.capo = pressMkPerson(T.nat, 32, 52); }
      pressLog(T, `Nuovo direttore: ${s.dir.n} (prende il posto di ${old.n}, che ${why}).`);
      if (mine.has(T.id)) news.push(`${T.n}: il nuovo direttore è ${s.dir.n}. ${old.n} ${why}.`);
    }
    if (s.vice && (s.vice.eta >= 66 || pressGo(s.vice, 0.07))) { out(s.vice, s.vice.eta >= 66 ? 'pensione' : 'nuovo incarico'); s.vice = pressMkPerson(T.nat, 38, 54); pressLog(T, `Vicedirettore: ${s.vice.n}.`); }
    if (s.capo.eta >= 65 || pressGo(s.capo, 0.08)) {
      const old = s.capo, up = s.inv.filter(x => x.eta >= 30).sort((a, b) => b.eta - a.eta)[0];
      out(old, old.eta >= 65 ? 'pensione' : pick(['passa a un altro giornale', 'va a fare l\'ufficio stampa di un club', 'apre un sito tutto suo']));
      if (up && R() < 0.6) { s.capo = pressIn(up); s.inv = s.inv.filter(x => x !== up); pressLog(T, `${up.n} promosso caporedattore calcio.`); if (mine.has(T.id) && (pressMatters(up) || pressMatters(old))) news.push(`${T.n}: ${up.n} diventa caporedattore calcio.`); }
      else { s.capo = pressMkPerson(T.nat, 32, 52); pressLog(T, `Arriva ${s.capo.n} come caporedattore calcio.`); }
    }
    // gli inviati: chi se ne va, chi cambia testata
    s.inv = s.inv.filter(x => { if (x.eta >= 64 || pressGo(x, 0.08)) { const dest = pool(T.nat).filter(t => t !== T && t.st.inv.length < 4); if (dest.length && x.eta < 60 && R() < 0.6) { const d = pick(dest); d.st.inv.push(pressIn(x)); pressLog(d, `Arriva ${x.n} da ${T.n}.`); pressLog(T, `${x.n} passa a ${d.n}.`); if ((mine.has(T.id) || mine.has(d.id)) && pressMatters(x)) news.push(`${x.n} passa da ${T.n} a ${d.n}${x.rap >= 65 ? ' (ti conosce bene)' : x.rap <= 30 ? ' (con te non è mai andata bene)' : ''}.`); } else out(x, x.eta >= 64 ? 'pensione' : 'cambia mestiere'); return false; } return true; });
    const want = T.tipo === 'loc' ? 1 : 2; while (s.inv.length < want) { const x = pressMkPerson(T.nat, 23, 32); s.inv.push(x); pressLog(T, `Assunto ${x.n}, ${x.eta} anni.`); }
    if (s.op && (s.op.eta >= 78 || pressGo(s.op, 0.1))) { out(s.op, 'l\'opinionista cambia'); s.op = pressMkPerson(T.nat, 45, 70); if (R() < 0.4) s.op.ex = 1; pressLog(T, `Nuovo opinionista: ${s.op.n}${s.op.ex ? ', ex calciatore' : ''}.`); }
  });
  P.s = S.season;
  if (news.length) addMsg('Rassegna stampa', 'Cambi nelle redazioni', 'Nuova stagione, nuove firme nei giornali che ti seguono:\n• ' + news.slice(0, 4).join('\n• '));
}
/** ogni settimana: il cambio di stagione e, ogni tanto, un pezzo di chi ti stima o di chi non ti sopporta */
function pressWeek() {
  const P = PRESS(); if (P.s !== S.season) { try { pressYear(); } catch (e) { P.s = S.season; } }
  const w = socWho(), L = pressFor(); if (L.length) P.last = L.map(t => t.id);
  if (!L.length || S.week < 3 || S.week >= END_WEEK || R() > 0.04) return;
  const all = []; L.forEach(T => pressStaff(T).forEach(([r, x]) => all.push([T, r, x])));
  const name = w === 'player' ? S.player.cognome : 'te', gd = all.filter(z => z[2].rap >= 72 || (z[2].tono >= 3 && z[2].rap >= 62)), bd = all.filter(z => z[2].rap <= 28 || (z[2].tono === 0 && z[2].rap <= 40));
  if (gd.length && R() < 0.6) { const [T, r, x] = pick(gd); socAdd('stampa', T.n, `📰 ${x.n} (${PRESS_ROLE[r].toLowerCase()}): ritratto di ${name}, «uno che il calcio lo vive davvero».`, { l: rint(40, 400) }); SOC().fol = Math.round(SOC().fol * 1.02); if (w === 'player') S.player.rep = clamp((S.player.rep || 0) + 1, 0, 100); else if (w === 'coach') S.coach.rep = clamp((S.coach.rep || 0) + 1, 0, 100); }
  else if (bd.length) { const [T, r, x] = pick(bd); socAdd('stampa', T.n, `📰 ${x.n} (${PRESS_ROLE[r].toLowerCase()}) attacca: «${w === 'player' ? name + ' è sopravvalutato' : w === 'coach' ? 'questa squadra non ha un\'idea di gioco' : 'questa società naviga a vista'}».`, { l: rint(40, 400) }); socCur(-2); if (w === 'player') S.player.fid = clamp(S.player.fid - 1, 0, 100); }
}
function pressBar(v) { return `<span title="Rapporto ${v}/100" style="display:inline-block;width:54px;height:6px;border-radius:3px;background:var(--line);vertical-align:middle;margin-left:6px"><span style="display:block;height:100%;width:${v}%;border-radius:3px;background:${v >= 65 ? 'var(--ok, #3c9)' : v <= 35 ? 'var(--bad, #e55)' : 'var(--mute, #888)'}"></span></span>`; }
function pressHTML() {
  const L = pressFor(); if (!L.length) return '';
  const tipo = { q: 'quotidiano sportivo', tv: 'televisione', web: 'sito', loc: 'giornale locale' };
  const card = T => `<div class="card"><h3>📰 ${esc(T.n)}</h3><div class="mute" style="font-size:.8rem;margin-bottom:6px">${tipo[T.tipo] || ''}${T.city ? ' · ' + esc(T.city) : ''} · ${esc(typeof nazName === 'function' ? nazName(T.nat) : T.nat)}</div>
    ${pressStaff(T).map(([r, x]) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid var(--line);font-size:.88rem"><span><span class="mute">${PRESS_ROLE[r]}</span> · <b>${esc(x.n)}</b> <span class="mute">${x.eta} anni${x.ex ? ', ex calciatore' : ''} · ${PRESS_TONO[x.tono]}</span></span><span style="white-space:nowrap">${pressBar(x.rap)}</span></div>`).join('')}
    ${T.hist.length ? `<div class="mute" style="font-size:.78rem;margin-top:6px">${T.hist.slice(0, 3).map(h => seasonLabel(h.s) + ': ' + esc(h.t)).join('<br>')}</div>` : ''}</div>`;
  return `<div class="card" style="grid-column:1/-1"><h3>Le redazioni che ti seguono</h3><p class="mute" style="font-size:.85rem;margin:0">La barra è il tuo rapporto con ciascun giornalista: si muove con le interviste. Chi ti stima ogni tanto ti dedica un pezzo, chi non ti sopporta ti attacca. Le redazioni cambiano ogni stagione.</p></div>` + L.map(card).join('');
}
// le interviste le fa una persona: nome, testata, e il rapporto che si muove con le risposte
ivPaper = function () { const z = pressPick(); if (!z) return 'La stampa'; S._ivJ = z[1].id; return `${z[1].n} (${z[0].n})`; };
(function () {
  const sp = ivSpawn; ivSpawn = function (k, d) { if (d && !d.j) d.j = S._ivJ; return sp(k, d); };
  const iw = ivWeek; ivWeek = function () { try { pressWeek(); } catch (e) { } return iw(); };
  const sv = socView; socView = function () { let h = sv(); try { const x = pressHTML(), k = h.indexOf('<div class="card" style="grid-column:1/-1"><h3>Il feed'); h = k >= 0 ? h.slice(0, k) + x + h.slice(k) : h + x; } catch (e) { } return h; };
})();

/* ================= V.0.49.0 — rivalità, derby e la squadra del cuore =================
   Ogni città ha i suoi nemici storici (Monza e Como, Pisa e Livorno, Verona e Vicenza…) e i suoi derby. Il personaggio ha una
   squadra del cuore: un'offerta delle rivali pesa (in famiglia, sui tifosi, su di te) e puoi dire «mai con loro».
   Le partite di rivalità valgono doppio per la curva, la società e il morale. */
const RIV_IT = [
  ['Monza', 'Como', 3], ['Pisa', 'Livorno', 3], ['Verona', 'Vicenza', 2], ['Bergamo', 'Brescia', 3], ['Bari', 'Lecce', 2], ['Catania', 'Palermo', 3], ['Messina', 'Reggio Calabria', 3],
  ['Cosenza', 'Catanzaro', 3], ['Salerno', 'Avellino', 3], ['Modena', 'Reggio Emilia', 3], ['Parma', 'Reggio Emilia', 2], ['Modena', 'Bologna', 2], ['Cesena', 'Rimini', 3],
  ['Ascoli Piceno', 'San Benedetto del Tronto', 3], ['Venezia', 'Padova', 2], ['Padova', 'Vicenza', 2], ['Udine', 'Trieste', 2], ['La Spezia', 'Carrara', 2], ['Lucca', 'Pisa', 2],
  ['Terni', 'Perugia', 3], ['Cremona', 'Piacenza', 2], ['Mantova', 'Verona', 1], ['Taranto', 'Bari', 2], ['Taranto', 'Lecce', 2], ['Foggia', 'Bari', 2], ['Ancona', 'Ascoli Piceno', 2],
  ['Pescara', 'Ascoli Piceno', 1], ['Firenze', 'Torino', 1], ['Firenze', 'Bologna', 2], ['Napoli', 'Roma', 2], ['Napoli', 'Verona', 1], ['Torino', 'Milano', 1], ['Novara', 'Vercelli', 3],
  ['Alessandria', 'Asti', 2], ['Varese', 'Como', 2], ['Lecco', 'Como', 2], ['Empoli', 'Pisa', 1], ['Arezzo', 'Siena', 2], ['Siena', 'Firenze', 2], ['Cagliari', 'Sassari', 1],
  ['Genova', 'La Spezia', 1], ['Brescia', 'Verona', 1], ['Sassuolo', 'Modena', 2], ['Frosinone', 'Latina', 2], ['Benevento', 'Avellino', 3], ['Crotone', 'Catanzaro', 2]
];
const RIV_FX = [['Madrid', 'Barcellona', 3], ['Liverpool', 'Manchester', 3], ['Dortmund', 'Gelsenkirchen', 3], ['Lisbona', 'Porto', 3], ['Amsterdam', 'Rotterdam', 3], ['Marsiglia', 'Parigi', 3],
  ['Monaco di Baviera', 'Dortmund', 2], ['Atene', 'Pireo', 3], ['Rio de Janeiro', 'San Paolo', 1], ['Glasgow', 'Edimburgo', 1]];
let RIV_M = null;
function rivMain(c) {   // la squadra principale della città (quella storica, la più in alto)
  if (!c) return null;
  if (!RIV_M || RIV_M.s !== S.season || RIV_M.n !== S.clubs.length) { const m = {}; S.clubs.forEach(x => { if (x.parent != null) return; const k = (x.nat || 'ITA') + ':' + x.city, y = m[k]; if (!y || (x.nat ? x.str > y.str : x.tier < y.tier || (x.tier === y.tier && x.str > y.str))) m[k] = x; }); RIV_M = { s: S.season, n: S.clubs.length, m }; }
  return RIV_M.m[(c.nat || 'ITA') + ':' + c.city] || null;
}
function rivPair(a, b, L) { for (const [x, y, n] of L) if ((a === x && b === y) || (a === y && b === x)) return n; return 0; }
function rivTop(c) { return c.nat ? +(String(c.lg || '').replace(/\D/g, '').charAt(0) || 9) <= 2 : c.tier <= 4; }
/** 0 nessuna, 1 sfida di campanile, 2 rivalità, 3 derby o odio storico */
function rivLevel(a, b) {
  if (!a || !b || a.id === b.id || (a.nat || 'ITA') !== (b.nat || 'ITA')) return 0;
  if (a.city === b.city) return rivTop(a) && rivTop(b) ? 3 : 2;
  const ma = rivMain(a) === a, mb = rivMain(b) === b;
  if (ma && mb) { const n = rivPair(a.city, b.city, a.nat ? RIV_FX : RIV_IT); if (n) return n; }
  if (!a.nat && a.geo != null && b.geo != null && cityDist(a, b) * 11 <= 25 && a.tier >= 3 && b.tier >= 3) return 1;
  return 0;
}
function rivName(n) { return ['', 'sfida di campanile', 'rivalità', 'derby'][n] || ''; }
// la squadra del cuore: scelta alla creazione o, nei salvataggi di prima, quella della tua città
function cuoreId() {
  const p = S.player; if (!p || p.noCuore) return null; if (p.cuore != null && S.clubs[p.cuore]) return p.cuore;
  const home = p.geo != null ? { geo: p.geo, lon: p.lon } : null; let best = null;
  const loc = S.clubs.find(c => !c.nat && c.parent == null && c.city === p.citta && c.tier <= 4); if (loc) best = rivMain(loc);
  if (!best && home) best = S.clubs.filter(c => !c.nat && c.parent == null && c.tier <= 1 && c.geo != null).sort((a, b) => cityDist(a, home) - cityDist(b, home))[0];
  if (best) { p.cuore = best.id; p.cuoreAuto = 1; } return p.cuore != null ? p.cuore : null;
}
function cuoreClub() { const id = cuoreId(); return id != null ? S.clubs[id] : null; }
function rivTag(c) {
  const h = cuoreClub(); if (!c || !h) return null;
  if (c.id === h.id || rivMain(c) === h && c.city === h.city && c.tier === h.tier) return { good: 1, txt: `${h.name}: la tua squadra del cuore` };
  const n = rivLevel(c, h); if (n >= 2) return { good: 0, n, txt: `${c.name} è ${n >= 3 ? 'la nemica di sempre' : 'una rivale storica'} di ${h.name}, la tua squadra del cuore` };
  return null;
}
// «mai con loro»: le offerte delle rivali non arrivano più (neanche dal procuratore)
{ const _am = addMsg; addMsg = function (from, title, body, extra) {
  try { const of = extra && extra.offer; if (of && !of.re && of.clubId != null && ['offer', 'joboffer', 'execjob'].includes(extra.type) && !of.renew && of.kind !== 'renew') {
    if (S.player && S.player.noRiv) { const t = rivTag(S.clubs[of.clubId]); if (t && !t.good) return null; }
    // V.0.57.0: appena firmato, niente offerte per qualche settimana (a meno che tu sia senza squadra)
    const cl = typeof vitaClubNow === 'function' ? vitaClubNow() : null; if (cl != null && S.joinedW != null && bondNow() - S.joinedW < 12 && of.clubId !== cl) return null; } } catch (e) { }
  return _am.apply(this, arguments); }; }
// il cambio di squadra: cosa dicono i tifosi
function rivWeek() {
  const cl = vitaClubNow(), prev = S.rivCl; if (cl === prev) return; S.rivCl = cl; if (cl != null && prev !== undefined) S.joinedW = bondNow(); if (cl == null || prev === undefined) return;
  const c = club(cl), t = rivTag(c), w = socWho(); if (!t) return; const s = SOC(), h = cuoreClub();
  if (t.good) { s.cur = Math.max(s.cur || 55, 78); if (w === 'player') S.player.morale = clamp(S.player.morale + 8, 0, 100); addMsg('Social', 'Il sogno di quando eri bambino', `${c.name}, la squadra per cui tifavi da bambino. La curva lo sa e ti ha già fatto lo striscione.`); socAdd('curva', 'Curva ' + c.name, `Bentornato a casa. Uno di noi.`, { l: rint(800, 3000) }); }
  else { s.cur = Math.min(s.cur || 55, t.n >= 3 ? 22 : 34); if (w === 'player') S.player.morale = clamp(S.player.morale - 4, 0, 100); addMsg('Social', 'Traditore?', `Tutti sanno che tifi ${h.name}. Gli amici di sempre ti scrivono «traditore», i tifosi di ${c.name} non si fidano: dovrai conquistarli in campo.`); socAdd('curva', 'Curva ' + c.name, `Uno del ${h.name} con la nostra maglia? Vedremo.`, { l: rint(500, 2500) }); }
}
// le partite di rivalità: contano doppio
{ const _sm = socMatch; socMatch = function (LM) {
  _sm.apply(this, arguments);
  try { const c = socClub(); if (!c) return; const side = LM.h === c.id ? 0 : LM.a === c.id ? 1 : -1; if (side < 0) return;
    const opp = S.clubs[side ? LM.h : LM.a]; if (!opp) return; const n = rivLevel(c, opp), h = cuoreClub(), vsHeart = h && opp.id === h.id;
    if (!n && !vsHeart) return;
    const st = lmStats(LM, LM.M.len), gf = st[side].g, ga = st[1 - side].g, r = gf > ga ? 1 : gf < ga ? -1 : 0, w = socWho(), k = n >= 3 ? 1.6 : n >= 2 ? 1.2 : 0.6;
    if (n) { socCur(r * 4 * k); socAdd('curva', 'Curva ' + c.name, r > 0 ? (n >= 3 ? `Il ${rivName(n)} è nostro! La città è nostra! 🔥` : `Battuti quelli di ${opp.city}: la settimana è bellissima.`) : r < 0 ? `Perdere con ${opp.name} no. Non si fa.` : `Pari con ${opp.name}: si poteva fare di più.`, { pm: 1, l: rint(400, 3000) });
      if (w === 'player') S.player.morale = clamp(S.player.morale + r * 3 * k, 0, 100);
      else if (w === 'coach' && S.coach.board) S.coach.board.conf = clamp(S.coach.board.conf + r * 3 * k, 0, 100);
      else if (S.exec && S.exec.board) S.exec.board.conf = clamp(S.exec.board.conf + r * 2 * k, 0, 100);
      S.rivRec = S.rivRec || {}; const key = opp.id, z = S.rivRec[key] || (S.rivRec[key] = { v: 0, n: 0, p: 0 }); z[r > 0 ? 'v' : r < 0 ? 'p' : 'n']++;
      if (!S.rivSeason || S.rivSeason.s !== S.season) S.rivSeason = { s: S.season, v: 0, n: 0, p: 0 }; if (n >= 2) S.rivSeason[r > 0 ? 'v' : r < 0 ? 'p' : 'n']++; }
    if (vsHeart && w === 'player' && LM.rec && LM.rec.played && LM.rec.g) socAdd('tifoso', socFan(h), `${S.player.cognome} che segna al ${h.name}… lui che tifava per noi. Non ha esultato, almeno.`, { pm: 1 });
  } catch (e) { } }; }
{ const _iw = ivWeek; ivWeek = function () { try { rivWeek(); } catch (e) { } return _iw.apply(this, arguments); }; }
// Vita: la squadra del cuore
function rivVitaHTML() {
  const h = cuoreClub(), p = S.player; if (!h) return '';
  const rv = S.clubs.filter(c => c.parent == null && c.id !== h.id && rivLevel(c, h) >= 2 && rivMain(c) === c).slice(0, 6);
  const big = S.clubs.filter(c => !c.nat && c.parent == null && c.tier <= 2 && rivMain(c) === c).sort((a, b) => a.name.localeCompare(b.name));
  const rec = Object.entries(S.rivRec || {}).map(([id, z]) => [S.clubs[id], z]).filter(x => x[0]).slice(0, 5);
  return `<div class="card"><h3>❤️ La squadra del cuore</h3><div class="row" style="align-items:center;gap:10px">${typeof crest === 'function' ? crest(h, true) : ''}<div><b>${esc(h.name)}</b><br><span class="mute">${esc(lgName(h))}</span></div></div>
    ${rv.length ? `<p style="font-size:.88rem;margin:8px 0 4px">Le rivali: ${rv.map(c => `${esc(c.name)} <span class="mute">(${rivName(rivLevel(c, h))})</span>`).join(', ')}</p>` : ''}
    <label style="display:flex;gap:6px;align-items:center;font-size:.9rem;margin-top:6px"><input type="checkbox" id="rivNo" ${p.noRiv ? 'checked' : ''}> Con le rivali mai: non accetto (e non ricevo) offerte da loro</label>
    ${p.cuoreAuto ? `<div style="margin-top:8px;font-size:.85rem" class="mute">Tifi per un'altra squadra? <select id="cuoreSel" style="width:auto"><option value="">scegli…</option>${big.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select> (si sceglie una volta)</div>` : ''}
    ${rec.length ? `<p class="mute" style="font-size:.82rem;margin-top:8px">Le tue sfide di rivalità: ${rec.map(([c, z]) => `${esc(c.name)} ${z.v}V ${z.n}N ${z.p}P`).join(' · ')}</p>` : ''}</div>`;
}
{ const _vp2 = vitaPage; vitaPage = function () { let h = _vp2.apply(this, arguments); try { const x = rivVitaHTML(); if (x) { const k = h.indexOf('<div class="card">'); h = k >= 0 ? h.slice(0, k) + x + h.slice(k) : x + h; } } catch (e) { } return h; }; }
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('change', e => {
  const t = e.target; if (!t) return;
  if (t.id === 'rivNo') { S.player.noRiv = t.checked; saveLocal(); toast(t.checked ? 'Con le rivali mai' : 'Valuterai ogni offerta'); }
  if (t.id === 'cuoreSel' && t.value) { S.player.cuore = +t.value; S.player.cuoreAuto = 0; saveLocal(); render(); toast('Squadra del cuore: ' + club(+t.value).name); }
});

/* V.0.56.0 — la partita d'addio: scegli chi invitare, poi si gioca */
const FWM_G = [['comp', 'I compagni di sempre', 'gli amici dello spogliatoio, quelli con cui hai vinto e perso'], ['glorie', 'Le glorie del club', 'i grandi ex della società, quelli dei poster'], ['mister', 'I tuoi allenatori', 'chi ti ha fatto crescere, in panchina per un giorno'], ['fam', 'La famiglia in campo', 'i figli che entrano con te, un tempo con la tua maglia'], ['rivali', 'I rivali di una vita', 'quelli contro cui hai lottato per anni']];
function fwmNames(g) {
  const B = Object.values(typeof bonds === 'function' ? bonds() : {}), v = S.vita;
  if (g === 'comp') return B.filter(b => (b.t === 'amico' || b.t === 'compagno' || b.t === 'mentore') && b.v >= 20).sort((a, b) => b.v - a.v).slice(0, 4).map(b => b.n);
  if (g === 'mister') return B.filter(b => b.t === 'mister').sort((a, b) => b.v - a.v).slice(0, 2).map(b => b.n);
  if (g === 'rivali') return B.filter(b => b.t === 'rivale').slice(0, 2).map(b => b.n);
  if (g === 'fam') return v ? v.figli.filter(f => vitaAge(f.b) >= 4).map(f => f.n) : [];
  return [];
}
function fwmHTML() {
  const p = S.player;
  if (!p.fwm) { const m = S.msgs.find(z => z.title === 'La tua partita d\'addio'), c = m && S.clubs.find(x => String(m.from).endsWith(' — ' + x.name)); if (c) p.fwm = { cid: c.id, st: 'open', pres: (S.clubStats[c.id] || {}).pres || 100 }; }
  const f = p.fwm; if (!f || f.st === 'done' && !f.res) return '';
  const c = club(f.cid);
  if (f.st === 'done') return `<div class="card" style="margin-top:16px"><h3>🏟️ La partita d'addio</h3><p>${esc(f.res)}</p></div>`;
  const sel = f.sel || [];
  return `<div class="card" style="margin-top:16px;background:var(--panel2)"><h3>🏟️ La tua partita d'addio — ${esc(c ? c.name : '')}</h3><p class="mute" style="margin-top:0">Scegli fino a tre gruppi da invitare, poi si gioca. Stadio aperto, incasso in beneficenza.</p>
    ${FWM_G.map(([k, n, d]) => { const nm = fwmNames(k); return `<label style="display:flex;gap:8px;align-items:flex-start;padding:4px 0"><input type="checkbox" data-fwm="${k}" ${sel.includes(k) ? 'checked' : ''}><span><b>${n}</b> <span class="mute" style="font-size:.84rem">— ${d}${nm.length ? ': ' + esc(nm.join(', ')) : ''}</span></span></label>`; }).join('')}
    <button class="pri" data-fwmgo="1" style="margin-top:8px">Gioca la partita d'addio</button></div>`;
}
function fwmPlay() {
  const p = S.player, f = p.fwm; if (!f || f.st !== 'open') return '';
  const sel = (f.sel || []).slice(0, 3), c = club(f.cid), g1 = rint(3, 6), g2 = rint(2, g1 + 1), mine = rint(1, 3), inc = Math.round((8000 + (p.rep || 0) * 900 + f.pres * 60) * (1 + sel.length * 0.15) / 100) * 100;
  const who = sel.map(k => { const nm = fwmNames(k); return k === 'glorie' ? 'le glorie del club' : nm.length ? nm.join(', ') : FWM_G.find(z => z[0] === k)[1].toLowerCase(); });
  const fam = sel.includes('fam') && fwmNames('fam').length ? ` Al ${rint(60, 75)}' entrano ${fwmNames('fam').join(' e ')} con la tua maglia: l'ultimo gol lo segnate insieme.` : '';
  const riv = sel.includes('rivali') ? ' I rivali di una vita ti fanno il corridoio d\'onore.' : '';
  f.res = `Stadio ${c ? 'del ' + c.name : ''} pieno. In campo con te: ${who.join('; ') || 'gli amici di sempre'}. Finisce ${g1}-${g2}, segni ${mine === 1 ? 'un gol' : mine + ' gol'}.${fam}${riv} Al fischio finale il giro di campo, i cori, la maglia appesa. Incasso in beneficenza: ${eur(inc)}.`;
  f.st = 'done'; p.rep = clamp((p.rep || 0) + 2 + sel.length, 0, 100);
  if (S.vita) S.vita.ser = clamp(S.vita.ser + 10, 0, 100);
  if (typeof bonds === 'function') Object.values(bonds()).forEach(b => { if (sel.includes('comp') && (b.t === 'amico' || b.t === 'compagno')) b.v = clamp(b.v + 6, -100, 100); if (sel.includes('rivali') && b.t === 'rivale') b.v = clamp(b.v + 20, -100, 100); if (sel.includes('mister') && b.t === 'mister') b.v = clamp(b.v + 8, -100, 100); });
  addMsg('Presidente — ' + (c ? c.name : ''), 'La partita d\'addio', f.res);
  return 'Che giornata.';
}
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('change', e => { const t = e.target; if (!t || !t.dataset || !t.dataset.fwm) return; const f = S.player.fwm; if (!f) return; f.sel = f.sel || []; const k = t.dataset.fwm;
    if (t.checked) { if (f.sel.length >= 3) { t.checked = false; toast('Al massimo tre gruppi'); return; } f.sel.push(k); } else f.sel = f.sel.filter(x => x !== k); saveLocal(); });
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-fwmgo]'); if (!t) return; toast(fwmPlay()); saveLocal(); render(); });
}

/* ================= V.0.58.0 — rifiutare con una motivazione =================
   Quando rifiuti un'offerta (da calciatore, allenatore o dirigente) scegli perché. Le motivazioni dipendono dall'offerta
   (distanza, famiglia, categoria, ruolo, estero, rivalità, età) e hanno conseguenze: la società può rilanciare, le offerte
   simili smettono di arrivare per un po', chi ti vuole bene (famiglia, la tua società, i tifosi) lo apprezza. */
function PREFD() { return S.prefD || (S.prefD = {}); }
function prefOn(k) { const p = PREFD()[k]; return p && bondNow() <= p.until ? p : null; }
function prefSet(k, v, weeks) { PREFD()[k] = Object.assign({ until: bondNow() + (weeks || 40) }, v || {}); }
function declCtx(m) {
  const o = m.offer, c = club(o.clubId), cl = typeof vitaClubNow === 'function' ? vitaClubNow() : null, cc = cl != null ? club(cl) : null, v = S.vita;
  const km = typeof vitaKm === 'function' ? vitaKm(c.id) : 0, pa = v && v.partner, kids = v ? v.figli.filter(f => vitaAge(f.b) >= 6 && vitaAge(f.b) <= 18) : [];
  const tierOf = x => x.nat ? (+(String(x.lg || '').replace(/\D/g, '').charAt(0)) || 3) - 1 : x.tier;
  const down = cc && tierOf(c) > tierOf(cc), w = socWho(), sal = o.salary || 0, s0 = typeof famCurSal === 'function' ? famCurSal() : 0;
  let er = null; try { if (m.type === 'offer' && o.kind !== 'renew' && typeof expectedRole === 'function') er = expectedRole(c.id, o.kind === 'youth' ? 'youth' : 'senior'); } catch (e) { }
  return { o, c, cc, km, pa, kids, down, w, sal, s0, er, rt: typeof rivTag === 'function' ? rivTag(c) : null, age: ageNow() };
}
function declReasons(m) {
  const x = declCtx(m), L = [];
  L.push(['soldi', x.sal && x.s0 && x.sal <= x.s0 * 1.1 ? 'Non guadagnerei di più: così non vale la pena' : 'L\'offerta economica non mi convince']);
  if (x.km > 150 && (x.pa || x.kids.length)) L.push(['fam', 'Non voglio trasferire la mia famiglia']);
  if (x.km > 150 && x.pa && x.pa.job && !/studente/.test(x.pa.job)) L.push(['moglie', `${x.pa.n} ha il suo lavoro qui`]);
  if (x.km > 150 && x.kids.length) L.push(['figli', `${x.kids.map(f => f.n).join(' e ')} ${x.kids.length > 1 ? 'vanno' : 'va'} a scuola qui`]);
  if (x.down) L.push(['cat', 'Non voglio scendere di categoria']);
  if (x.er && x.er.k < 0) L.push(['ruolo', 'Lì giocherei poco']);
  if (x.c.nat && dvFuori(x.c)) L.push(['estero', 'Non voglio andare all\'estero']);
  if (!x.c.nat && dvFuori(x.c)) L.push(['fuori', 'Mi trovo bene qui: per ora non voglio andare in Italia']);
  if (x.rt && !x.rt.good) L.push(['rivale', `Non vestirò mai quella maglia: tifo ${cuoreClub().name}`]);
  if (x.cc && x.cc.id !== x.c.id) L.push(['resto', `Sto bene dove sono: voglio restare al ${x.cc.name}`]);
  if (!x.down && x.cc) L.push(['big', 'Aspetto una squadra più importante']);
  L.push(['progetto', x.w === 'player' ? 'Il progetto tecnico non mi convince' : x.w === 'coach' ? 'Non mi danno garanzie sulla squadra' : 'Non vedo un progetto serio']);
  if (x.w === 'player' && x.age >= 33 && x.cc) L.push(['chiudo', `Voglio chiudere la carriera qui`]);
  L.push(['no', 'Nessuna motivazione: grazie, no']);
  return L;
}
function declWhy(m, k) {
  const x = declCtx(m), c = x.c, v = S.vita, w = x.w, out = [];
  const fid = d => { if (w === 'player') S.player.fid = clamp((S.player.fid || 50) + d, 0, 100); else if (w === 'coach' && S.coach.board) S.coach.board.conf = clamp(S.coach.board.conf + d, 0, 100); else if (S.exec && S.exec.board) S.exec.board.conf = clamp(S.exec.board.conf + d, 0, 100); };
  const reply = t => addMsg(m.from || c.name, 'Re: ' + m.title, t);
  switch (k) {
    case 'soldi': if (R() < 0.38 && m.type !== 'sellofer') { (S.declLater = S.declLater || []).push({ at: bondNow() + 1, mid: m.id, up: rnd(1.12, 1.3), cl: typeof vitaClubNow === 'function' ? vitaClubNow() : null, m: { from: m.f0 || m.from, type: m.type, offer: Object.assign({}, m.offer) } }); reply(`«Capiamo. Ci pensiamo e ci risentiamo.»`); } else reply(`«Peccato: più di così non possiamo fare. In bocca al lupo.»`); break;
    case 'fam': case 'moglie': case 'figli': prefSet('near', {}, 52); if (v && v.partner) v.partner.v = clamp(v.partner.v + (k === 'moglie' ? 5 : 3), 0, 100); if (v) { v.ser = clamp(v.ser + 2, 0, 100); if (k === 'figli') v.figli.forEach(f => f.v = clamp((f.v || 70) + 2, 0, 100)); } reply(`«La famiglia viene prima: lo capiamo.»`); out.push('Per un anno le offerte lontane da casa saranno molte meno.'); break;
    case 'cat': prefSet('minTier', { t: x.cc ? (x.cc.nat ? 1 : x.cc.tier) : 9 }, 52); reply(`«Peccato. Ma ci rivedremo, magari più su.»`); out.push('Il procuratore e le società lo sanno: niente offerte dalle categorie inferiori per un anno.'); break;
    case 'ruolo': prefSet('tit', {}, 40); reply(`«Il posto te lo devi conquistare ovunque, ma rispettiamo la scelta.»`); break;
    case 'estero': prefSet('noAbroad', {}, 78); out.push('Niente più offerte dall\'estero per un bel po\'.'); reply(`«Capito. Casa è casa.»`); break;
    case 'fuori': prefSet('stayAbroad', {}, 40); reply(`«Se un giorno vuoi tornare, chiamaci.»`); break;
    case 'rivale': S.player.noRiv = true; if (typeof socCur === 'function') socCur(3); if (typeof socAdd === 'function') socAdd('tifoso', socFan(cuoreClub()), `Ha detto no al ${c.name} perché tifa per noi. Rispetto infinito. ❤️`, { l: rint(300, 2500) }); out.push('La notizia esce: i tifosi della tua squadra del cuore apprezzano. E le rivali non ti cercheranno più.'); break;
    case 'resto': fid(3); if (typeof socCur === 'function') socCur(2); if (x.cc && typeof socAdd === 'function') socAdd('tifoso', socFan(x.cc), `Ha rifiutato il ${c.name} per restare con noi. Uno di noi.`, { l: rint(200, 1500) }); out.push(`Al ${x.cc ? x.cc.name : ''} lo hanno saputo: la società e i tifosi apprezzano.`); break;
    case 'big': prefSet('big', {}, 40); if (typeof agOf === 'function' && agOf() && typeof agStart === 'function' && w === 'player') { try { out.push('Il procuratore: ' + agStart({ k: 'trasf', m: 'disc', z: 'any', cat: 1 }) + '.'); } catch (e) { } } reply(`«Ambizioso. Ci sta.»`); break;
    case 'chiudo': fid(4); if (typeof socCur === 'function') socCur(3); prefSet('chiudo', {}, 104); out.push('Il messaggio è chiaro: chiuderai qui. Le offerte si fermano.'); break;
    case 'progetto': reply(`«Peccato, ci credevamo. Buona fortuna.»`); break;
    default: break;
  }
  S.declH = (S.declH || []).concat([{ s: S.season, w: S.week, c: c.id, k }]).slice(-30);
  return out.join(' ');
}
// i filtri: le offerte che hai detto di non volere arrivano molto meno
function declBlocks(extra) {
  const of = extra && extra.offer; if (!of || of.clubId == null || !['offer', 'joboffer', 'execjob'].includes(extra.type) || of.kind === 'renew' || of.renew || of.re) return false;   // re (V.0.149.0): risposta a una trattativa già aperta, i filtri valgono solo per le offerte nuove
  const c = S.clubs[of.clubId], cl = typeof vitaClubNow === 'function' ? vitaClubNow() : null; if (!c || of.clubId === cl) return false;
  if (prefOn('chiudo')) return true;
  if (prefOn('noAbroad') && c.nat && dvFuori(c)) return R() < 0.92;
  if (prefOn('stayAbroad') && !c.nat && dvFuori(c)) return R() < 0.7;
  if (prefOn('near') && typeof vitaKm === 'function' && vitaKm(c.id) > 150) return R() < 0.8;
  const mt = prefOn('minTier'); if (mt && !c.nat && c.tier > mt.t) return R() < 0.9;
  if (prefOn('big') && cl != null && c.str < club(cl).str) return R() < 0.7;
  return false;
}
{ const _am2 = addMsg; addMsg = function (from, title, body, extra) { try { if (declBlocks(extra)) return null; } catch (e) { } return _am2.apply(this, arguments); }; }
// il rilancio della società
function declWeek() {
  const L = S.declLater; if (!L || !L.length) return; const now = bondNow(), due = L.filter(z => z.at <= now); S.declLater = L.filter(z => z.at > now);
  due.forEach(z => { const m = S.msgs.find(q => q.id === z.mid) || z.m; if (!m || !m.offer) return; const o = Object.assign({}, m.offer, { salary: Math.round(m.offer.salary * z.up / 100) * 100, re: 1 }), c = club(o.clubId);
    const mv = z.cl !== undefined && z.cl !== vitaClubNow(), sh = t => addMsg(m.from || c.name, 'Nessun rilancio: ' + c.name, t);   // V.0.149.0: avevano promesso di risentirsi, una risposta arriva sempre
    if (mv || (m.type === 'offer' && S.player && S.player.loan)) { sh('«Abbiamo saputo che nel frattempo hai cambiato squadra. In bocca al lupo.»'); return; }
    const r = addMsg(m.from || c.name, 'Il rilancio: ' + c.name, `«Ci abbiamo ripensato: ${eur(o.salary)} a stagione (prima ${eur(m.offer.salary)}). È la nostra ultima parola.»`, { type: m.type, state: 'open', offer: o, exp: Math.min(52, S.week + 2) });
    if (r) r.rilancio = 1; else sh('«Ci abbiamo ripensato, ma più di così non possiamo fare. In bocca al lupo.»'); });
}
{ const _iw2 = ivWeek; ivWeek = function () { try { declWeek(); } catch (e) { } return _iw2.apply(this, arguments); }; }
