/* GPverse · Novanta — i dati dei dilettanti (V.0.95.0)
   I club dilettanti reali ora hanno il loro paese vero (vedi tools/fix_ama_towns.py): prima molti avevano come città il
   capoluogo di regione. Nei salvataggi di prima si corregge alla prima apertura: città, posizione e distanze. */
/* Paesi sbagliati corretti nelle versioni dopo la V.0.95.0: { flag: { club: [paese sbagliato, paese giusto] } }.
   Il club si sposta solo se ha ancora il paese sbagliato. */
const AMA_FIX = {
  mig1010: { 'Caselle': ['Verona', 'Sommacampagna'], 'PGS Concordia': ['Concordia sulla Secchia', 'Verona'], 'Consolini': ['Verona', 'Costermano sul Garda'], 'Lugagnano': ['Verona', 'Sona'],
    'Sona': ['Verona', 'Sona'], 'Olimpica Dossobuono': ['Verona', 'Villafranca di Verona'], 'Alpo Club 98': ['Verona', 'Villafranca di Verona'], 'Alte Ceccato': ['Verona', 'Montecchio Maggiore'],
    'Sambonifacese': ['Verona', 'San Bonifacio'], 'Provese': ['Verona', 'San Bonifacio'], 'Valdalpone': ['Verona', 'Roncà'], 'Virtus Borgo Venezia': ['Venezia', 'Verona'] },
  mig1020: { 'Calcio Teor': ['Udine', 'Rivignano Teor'], 'Forum Julii': ['Udine', 'Cividale del Friuli'], 'Juventina S. Andrea': ['Udine', 'Gorizia'], 'Kras Repen': ['Udine', 'Monrupino'],
    'Tamai': ['Udine', 'Brugnera'], 'San Luigi': ['Udine', 'Trieste'], 'Sanvitese': ['San Vito di Fagagna', 'San Vito al Tagliamento'], 'Ancona Lumignacco': ['Ancona', 'Pavia di Udine'],
    'Bujese': ['Udine', 'Buja'], 'Centro Sedia Natisone': ['Udine', 'San Giovanni al Natisone'], 'Corno': ['Udine', 'Corno di Rosazzo'], 'Corva': ['Udine', 'Azzano Decimo'],
    "Sant'Andrea San Vito": ['Udine', 'Trieste'], 'Sistiana Sesljan': ['Udine', 'Duino Aurisina'] },
  mig1030: { 'Berton Bolzano Vicentino': ['Bolzano', 'Bolzano Vicentino'] },
};
function amaFixTowns(fix) {
  S.clubs.forEach(c => {
    const f = !c.nat && !c.real && Object.prototype.hasOwnProperty.call(fix, c.name) && fix[c.name]; if (!f || c.city !== f[0]) return;
    const cg = cityOf(f[1]); if (!cg) return;
    c.city = f[1]; c.geo = cg[1] + (R() - 0.5) * 0.6; c.lon = (LON[c.city] || c.lon); delete c.comTown;
  });
}
{ const _mg = migrate; migrate = function () {
  const r = _mg.apply(this, arguments);
  try {
    if (S && S.clubs && !S.mig0950 && typeof AMA_CLUBS !== 'undefined') {
      S.mig0950 = 1; const map = {};
      for (const t in AMA_CLUBS) AMA_CLUBS[t].forEach(x => { map[x[0]] = x[1]; });
      S.clubs.forEach(c => {
        if (c.nat || c.real || !map[c.name] || map[c.name] === c.city) return;
        const cg = typeof cityOf === 'function' ? cityOf(map[c.name]) : null; if (!cg) return;
        c.city = map[c.name]; c.geo = cg[1] + (R() - 0.5) * 0.6; c.lon = (LON[c.city] || c.lon); delete c.comTown;
      });
    }
    if (S && S.clubs) for (const [k, fix] of Object.entries(AMA_FIX)) if (!S[k]) { S[k] = 1; amaFixTowns(fix); }
    if (S && S.clubs && !S.mig0970 && typeof fxAddLower === 'function') {   // V.0.96.0-0.97.0: categorie inferiori all'estero (idempotente)
      S.mig0970 = 1; const k = fxAddLower(); if (k && typeof DB !== 'undefined' && DB) DB._idx = null;
    }
  } catch (e) { console.error(e); }
  return r; }; }
