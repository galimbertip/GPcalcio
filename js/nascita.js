/* GPverse · Novanta — data e luogo di nascita di ogni personaggio (V.0.161.0) */
'use strict';
/* Due colonne per tutti: o.dn = giorno di nascita (giorni dal 1° gennaio 1900), o.lu = luogo («Bergamo», all'estero «Lione|FRA»).
   - Anagrafe (DB.pl, DB.co): nsFill le completa quando servono (al primo salvataggio, o aprendo la scheda) e si salvano nelle righe (js/db.js).
     Da allora x.nato è ricavato da dn e l'età (plEta) è quella del calendario: ognuno compie gli anni il suo giorno, non il 1° settembre.
   - Persone della tua vita: nsVita. L'età si conta sulla settimana di nascita: o.nato (genitori, fratelli), o.b (figli), o.nb (tutti gli altri).
     Chi passa da amico ad amore a ex resta la stessa persona: v.nas['nome|sesso'] ricorda settimana e luogo.
   - Dirigenti e uffici: nsUff. Compagni delle giovanili che non sono in anagrafe: nsMate.
   Completare non cambia l'età che uno ha oggi. Il luogo e il giorno dipendono da chi è, non dal caso. Prova: node tests/nascite.js */

const NS_0 = 25567, NS_MESI = 'gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre'.split(' ');
function nsInt(d) { return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) + NS_0; }
function nsDate(n) { return new Date((n - NS_0) * 864e5); }   // da leggere con getUTC…
function nsNato(n) { const y = nsDate(n).getUTCFullYear(), a = Date.UTC(y, 0, 1) / 864e5 + NS_0; return y + (n - a) / 365.25; }
let NS_T = 0, NS_K = '';
function nsOggi() { const k = S.season + ':' + S.week; if (k !== NS_K) { NS_K = k; NS_T = nsInt(curDate()); } return NS_T; }
function nsEta(dn) {   // anni compiuti oggi; le date vere si guardano solo vicino al compleanno
  const t = nsOggi(), f = (t - dn) / 365.2425, k = Math.round(f); if (Math.abs(f - k) > 0.006) return Math.floor(f);
  const a = nsDate(dn), b = nsDate(t); let e = b.getUTCFullYear() - a.getUTCFullYear(); if (b.getUTCMonth() < a.getUTCMonth() || (b.getUTCMonth() === a.getUTCMonth() && b.getUTCDate() < a.getUTCDate())) e--; return e;
}
function nsDaEta(eta, h) { let n = nsOggi() - Math.floor(eta * 365.2425) - 2 - h % 361; while (nsEta(n) > eta) n++; while (nsEta(n) < eta) n--; return n; }   // un giorno qualunque dell'anno giusto
function nsGiorno(dn) { const d = nsDate(dn), g = d.getUTCDate(); return (g === 8 || g === 11 ? 'l\'' : 'il ') + (g === 1 ? '1°' : g) + ' ' + NS_MESI[d.getUTCMonth()]; }
function nsLuogo(lu) { if (!lu) return ''; const [c, n] = lu.split('|'); return c + (n ? ' (' + nazName(n) + ')' : ''); }
function nsTxt(o, breve) { if (!o || o.dn == null) return ''; const d = nsDate(o.dn), l = nsLuogo(o.lu); return breve ? d.getUTCDate() + '/' + (d.getUTCMonth() + 1) + '/' + d.getUTCFullYear() + (l ? ', ' + l : '') : d.getUTCDate() + ' ' + NS_MESI[d.getUTCMonth()] + ' ' + d.getUTCFullYear() + (l ? ' ' + aCity(l) : ''); }

/* ---------- dove si nasce ---------- */
// i paesi senza campionati nel gioco: le città più grandi, dalla prima
const NS_CITTA = {
  LIE: 'Vaduz,Schaan,Balzers', URU: 'Montevideo,Salto,Paysandú,Maldonado,Rivera,Tacuarembó', COL: 'Bogotá,Medellín,Cali,Barranquilla,Cartagena,Bucaramanga,Pereira,Santa Marta', ECU: 'Guayaquil,Quito,Cuenca,Esmeraldas,Machala,Manta', PAR: 'Asunción,Ciudad del Este,Luque,Encarnación,San Lorenzo',
  CHI: 'Santiago,Valparaíso,Concepción,Antofagasta,Viña del Mar,Temuco,Rancagua', PER: 'Lima,Arequipa,Trujillo,Callao,Chiclayo,Cusco,Piura', VEN: 'Caracas,Maracaibo,Valencia,Barquisimeto,Mérida,San Cristóbal', BOL: 'Santa Cruz de la Sierra,La Paz,Cochabamba,Sucre,Oruro',
  MAR: 'Casablanca,Rabat,Fès,Marrakech,Tangeri,Agadir,Meknès,Oujda', SEN: 'Dakar,Thiès,Saint-Louis,Ziguinchor,Kaolack,Rufisque', NGA: 'Lagos,Kano,Ibadan,Abuja,Port Harcourt,Benin City,Enugu,Jos,Kaduna', CIV: 'Abidjan,Bouaké,Yamoussoukro,Daloa,San-Pédro,Korhogo', EGY: 'Il Cairo,Alessandria d\'Egitto,Giza,Port Said,Tanta,Ismailia',
  ALG: 'Algeri,Orano,Costantina,Annaba,Sétif,Tizi Ouzou', CMR: 'Douala,Yaoundé,Bafoussam,Garoua,Bamenda,Limbe', TUN: 'Tunisi,Sfax,Sousse,Biserta,Monastir,Gabès', MLI: 'Bamako,Sikasso,Ségou,Kayes,Mopti', GHA: 'Accra,Kumasi,Tamale,Tema,Cape Coast,Obuasi', COD: 'Kinshasa,Lubumbashi,Mbuji-Mayi,Goma,Kisangani',
  BFA: 'Ouagadougou,Bobo-Dioulasso,Koudougou,Banfora', RSA: 'Johannesburg,Città del Capo,Durban,Pretoria,Soweto,Bloemfontein', CPV: 'Praia,Mindelo,Assomada,Espargos', GUI: 'Conakry,Kankan,Labé,Kindia,Nzérékoré', ZAM: 'Lusaka,Kitwe,Ndola,Livingstone,Kabwe',
  CAN: 'Toronto,Montréal,Vancouver,Calgary,Edmonton,Ottawa,Winnipeg', PAN: 'Panama,Colón,David,San Miguelito', CRC: 'San José,Alajuela,Cartago,Heredia,Limón', JAM: 'Kingston,Montego Bay,Spanish Town,Portmore', HON: 'Tegucigalpa,San Pedro Sula,La Ceiba,Tela',
  KOR: 'Seul,Busan,Incheon,Daegu,Daejeon,Gwangju,Suwon,Ulsan', IRN: 'Teheran,Mashhad,Isfahan,Tabriz,Shiraz,Ahvaz', AUS: 'Sydney,Melbourne,Brisbane,Perth,Adelaide,Newcastle', UZB: 'Tashkent,Samarcanda,Bukhara,Namangan,Andijan', QAT: 'Doha,Al Rayyan,Al Wakrah,Al Khor',
  IRQ: 'Baghdad,Bassora,Mosul,Erbil,Najaf,Kirkuk', JOR: 'Amman,Zarqa,Irbid,Aqaba', UAE: 'Dubai,Abu Dhabi,Sharja,Al Ain,Ajman', CHN: 'Shanghai,Pechino,Canton,Shenzhen,Wuhan,Dalian,Chengdu,Tianjin' };
const NS_L = {};
function nsCitta(nat) { return NS_L[nat] || (NS_L[nat] = nat === 'ITA' ? CITIES.map(c => c[0]) : NS_CITTA[nat] ? NS_CITTA[nat].split(',') : orCittaL(nat)); }
function nsLu(city, nat) { return nat && nat !== 'ITA' ? city + '|' + nat : city; }
function nsPosto(h, nat, vicino, p) {   // vicino = città del paese giusto, p = quante volte su cento si nasce lì; per il resto soprattutto nelle città più importanti
  if (vicino && h % 100 < p) return nsLu(vicino, nat); const l = nsCitta(nat); if (!l.length) return vicino ? nsLu(vicino, nat) : nsLu(nazName(nat), nat);
  const u = (h >>> 7) % 9973 / 9973, n = nat === 'ITA' && (h >>> 3) % 4 ? CITIES_BASE : l.length; return nsLu(l[Math.floor(u * u * n)], nat);
}

/* ---------- anagrafe: giocatori e allenatori ---------- */
function nsMix(h) { h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h = Math.imul(h ^ h >>> 12, 0x297a2d39); return (h ^ h >>> 15) >>> 0; }
function nsFill(x) {
  if (!x || (x.dn != null && x.lu)) return x; const co = x.name != null, h = nsMix(affH(x.id + (co ? x.name : x.nome + x.cognome))), c = x.cl >= 0 && S.clubs[x.cl];
  if (x.dn == null) {
    if (co && Math.abs(x.nato % 1 - 0.67) < 0.006) x.dn = nsDaEta(Math.floor(ageAtNato(x.nato) + 1e-6), h);   // gli allenatori erano nati tutti il 1° settembre
    else { const y = Math.floor(x.nato + 1e-6), f = x.nato - y; x.dn = Math.round(Date.UTC(y, 0, 1) / 864e5) + NS_0 + Math.min(364, Math.max(0, Math.round(f * 365.25) + h % 4)); }
    x.nato = nsNato(x.dn);
  }
  if (!x.lu) { const cn = c && c.nat || 'ITA', nat = co ? x.naz || cn : plNat(x)[0]; x.lu = nsPosto(nsMix(h), nat, c && nat === cn ? c.city : null, c && c.tier >= 4 ? 65 : c && c.tier >= 2 ? 35 : 20); }
  return x;
}
plEta = function (x) { return x.dn != null ? nsEta(x.dn) : Math.floor(ageAtNato(x.nato)); };

/* ---------- le persone della tua vita ---------- */
function naEta(o, da) { return o.nb != null ? vaAge(o.nb) : o.eta + Math.floor((bondNow() - da) / 52); }   // da = quando aveva o.eta anni
function nsSett(i, h) { return nsInt(weekDate(Math.floor((i - 1) / 52), (i - 1) % 52 + 1)) + h % 7; }       // un giorno di quella settimana
function nsVita(ty, o) {
  const v = V(), p = S.player, now = bondNow(), g = pgG(ty, o), h = nsMix(affH(o.n + '|' + g + '|' + (o.c || '') + (ty === 'gen' || ty === 'fr' ? o.id : ''))), qui = v.home || {}, hn = qui.nat || 'ITA';
  if (ty === 'gen' || ty === 'fr') {
    if (o.gm) { o.nato = gmNato(); o.dn = nsInt(new Date(p.nascita)); o.lu = nsLu(p.luogo || p.citta, p.luogoN); return; }
    const z = ty === 'fr' && gmDi('fr', o); if (z && z.lu) { o.nato = z.nato; o.dn = z.dn; o.lu = z.lu; return; }
    if (!o.lu) {
      const e = vaAge(o.nato), me = gmNato(), b = i => now - e * 52 - (h + i * 7) % 52; let i = 0;
      if (ty === 'fr') while (i < 52 && Math.abs(b(i) - me) < 54) i++; if (i < 52) o.nato = b(i);   // fra fratelli passa almeno un anno
      const nat = ty === 'gen' ? o.naz || 'ITA' : p.luogoN || 'ITA', casa = ty === 'fr' ? p.luogo || p.citta : nat === (p.casaN || 'ITA') ? p.citta : null; o.lu = nsPosto(h, nat, casa, ty === 'fr' ? 85 : 60);
    }
    o.dn = nsSett(o.nato, h); return;
  }
  if (ty === 'kid') { const z = gmDi('kid', o); if (!o.lu) o.lu = z && z.lu || (o.ad ? nsPosto(h, hn, null, 0) : nsLu(qui.city || p.citta, hn)); o.dn = z && z.dn != null && z.b === o.b ? z.dn : nsSett(o.b, h); return; }
  if (o.nb == null) {
    const e = pgEta(ty, o), R0 = v.nas = v.nas || {}, k = o.n + '|' + g, r = R0[k];
    if (r && Math.abs(vaAge(r[0]) - e) <= 1) { o.nb = r[0]; o.lu = r[1]; }
    else { o.nb = now - e * 52 - h % 52; o.lu = nsPosto(h, hn, qui.city, 70); R0[k] = [o.nb, o.lu]; }
  }
  o.dn = nsSett(o.nb, h);
}
function nsSync() {
  const v = S && S.vita; if (!v || !v.fam || !v.amici || !S.player || !S.player.nascita) return;
  const go = (ty, l) => (l || []).forEach(o => { if (o && o.n) nsVita(ty, o); });
  go('gen', v.fam.gen); go('fr', v.fam.fr); go('kid', v.figli); go('am', v.amici); go('ps', v.persi); go('pa', [v.partner]); go('co', [v.cotta]); go('ex', (v.ex || []).filter(x => x.g && x.fine != null));
  if (S.rosters && S.rosters.Y) S.rosters.Y.list.forEach(x => { if (!x.me && x.db == null && typeof x.id !== 'number') { nsMate(x); x.eta = nsEta(x.dn); } });
}
if (typeof pgSync === 'function') { const _ps = pgSync; pgSync = function () { const r = _ps.apply(this, arguments); nsSync(); return r; }; }
if (typeof pgAll === 'function') { const _pa = pgAll; pgAll = function () { nsSync(); return _pa.apply(this, arguments); }; }
if (typeof pgOf === 'function') { const _po = pgOf; pgOf = function (ty, o) { if (S.vita && S.vita.fam && o && (o.dn == null || !o.lu) && S.player.nascita) nsVita(ty, o); return _po.apply(this, arguments); }; }
if (typeof pgKV === 'function') { const _pk = pgKV; pgKV = function (p) { const t = nsTxt(p.o); return (t ? [[p.g === 'f' ? 'Nata il' : 'Nato il', t]] : []).concat(_pk.apply(this, arguments)); }; }

/* ---------- compagni fuori anagrafe, dirigenti, uffici ---------- */
function nsMate(x) {   // un compagno: se è in anagrafe vale la sua riga
  const d = typeof DB !== 'undefined' && DB && DB.pl[x.db != null ? x.db : x.id]; if (d) return nsFill(d);
  if (x.dn == null || !x.lu) { const h = nsMix(affH(x.id + x.nome + x.cognome)), c = S.mode === 'coach' && S.coach.job ? club(S.coach.job.clubId) : myClub(), cn = c && c.nat || 'ITA', nat = plNat(x)[0]; x.dn = nsDaEta(x.eta, h); x.lu = nsPosto(nsMix(h), nat, c && nat === cn ? c.city : null, 65); }
  return x;
}
function nsUff(o, eta, nat, city) { if (o.dn == null || !o.lu) { const h = nsMix(affH(o.n + '|' + (o.since || o.s))); o.dn = nsDaEta(eta, h); o.lu = nsPosto(nsMix(h), nat || 'ITA', city, 50); } return o; }

/* ---------- le schede ---------- */
{ const nel = (h, o, f) => { const t = nsTxt(o); return t ? h.replace(/<span>Età<\/span><span>(\d+)( anni)?<\/span>/, () => `<span>${f ? 'Nata' : 'Nato'} il</span><span>${esc(t)}</span><span>Età</span><span>${nsEta(o.dn)} anni</span>`) : h; };
  if (typeof dsPlayerCard === 'function') { const _f = dsPlayerCard; dsPlayerCard = function (id) { const x = DB.pl[id]; return nel(_f.apply(this, arguments), nsFill(x), x && x.yk === 'fem'); }; }
  if (typeof playerCard === 'function') { const _f = playerCard; playerCard = function (id) { const x = DB.pl[id], h = _f.apply(this, arguments); return h.includes(' il</span>') ? h : nel(h, nsFill(x), x && x.yk === 'fem'); }; }
  if (typeof coachCard === 'function') { const _f = coachCard; coachCard = function (id) { return nel(_f.apply(this, arguments), nsFill(coachById(id))); }; }
  if (typeof mateCard === 'function') { const _f = mateCard; mateCard = function (id) { let x = null; if (S.rosters) for (const k in S.rosters) x = (S.rosters[k] && S.rosters[k].list || []).find(z => z.id === id) || x; const h = _f.apply(this, arguments); return x && !h.includes(' il</span>') ? nel(h, x.me ? null : nsMate(x)) : h; }; }
  if (typeof coachMateCard === 'function') { const _f = coachMateCard; coachMateCard = function (id) { const t = S.coach && S.coach.team, x = t && t.roster.find(z => z.id === id), h = _f.apply(this, arguments); return x ? nel(h, nsMate(x)) : h; }; }
}
