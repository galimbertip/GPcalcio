/* GPverse · Novanta — i dati dei dilettanti (V.0.95.0)
   I club dilettanti reali ora hanno il loro paese vero (vedi tools/fix_ama_towns.py): prima molti avevano come città il
   capoluogo di regione. Nei salvataggi di prima si corregge alla prima apertura: città, posizione e distanze. */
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
    if (S && S.clubs && !S.mig0970 && typeof fxAddLower === 'function') {   // V.0.96.0-0.97.0: categorie inferiori all'estero (idempotente)
      S.mig0970 = 1; const k = fxAddLower(); if (k && typeof DB !== 'undefined' && DB) DB._idx = null;
    }
  } catch (e) { console.error(e); }
  return r; }; }
