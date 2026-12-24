/* V.0.76.0 — TV e social network più veri.
   TV
   - Oltre alla tv nazionale c'è la tv regionale (in Italia: dalla Serie C ai dilettanti), con le sue trasmissioni.
   - Nelle tv i ruoli sono quelli della tv: direttore, conduttore, inviato a bordocampo, opinionista in studio.
   - Ogni tv ha le sue trasmissioni (il talk del lunedì, la domenica dei gol, il sabato dei dilettanti…).
   - Inviti in studio, l'opinionista che ti attacca in diretta, la telecronaca del tuo gol che diventa virale:
     pesano su reputazione, fiducia, curva, follower e sul rapporto con le persone della tv.
   SOCIAL
   - Per ogni club: la pagina dei tifosi, lo youtuber che fa le analisi, il podcast; con il loro seguito e il loro tono.
     Postano dopo le partite e su di te; ci puoi collaborare (follower), rispondere o ignorarli.
   - I giornalisti hanno un profilo: scrivono come scrivono sul giornale, e il rapporto con te si vede.
   - Le tendenze della settimana (#hashtag) e il fantacalcio.
   - Le polemiche: un post frainteso diventa un caso, e la ragnatela se lo ricorda. */

/* ——— TV ——— */
const TV_ROLE = { dir: 'Direttore', vice: 'Vicedirettore', capo: 'Conduttore', inv: 'Inviato a bordocampo', op: 'Opinionista in studio' };
const TV_SHOW_N = ['Lunedì in Campo', 'La Domenica dei Gol', 'Novanta Minuti e Oltre', 'Il Processo del Pallone', 'Zona Mista'];
const TV_SHOW_R = ['Il Sabato dei Dilettanti', 'Gol in Regione', 'Calcio Nostro', 'Bordocampo'];
function tvRegId(c) { const r = typeof cityReg === 'function' ? cityReg(c.city) : ''; return r ? 'R:' + r : null; }
{ const _pg = pressGet; pressGet = function (id) { const P = PRESS(); if (P.T[id]) return P.T[id]; if (id.startsWith('R:')) { const reg = id.slice(2); const T = pressMk(id, 'Tele' + reg.replace(/\s+/g, '').replace(/['’]/g, ''), 'ITA', 'tvr', reg); P.T[id] = T; return T; } return _pg.apply(this, arguments); }; }
{ const _pf = pressFor; pressFor = function () { const L = _pf.apply(this, arguments); try { const c = socClub(); if (c && !c.nat && c.tier >= 2 && c.tier <= 6) { const id = tvRegId(c); if (id) { const T = pressGet(id); if (T && !L.includes(T)) L.splice(1, 0, T); } } } catch (x) {} return L; }; }
function tvIs(T) { return T && (T.tipo === 'tv' || T.tipo === 'tvr'); }
function tvShows(T) { if (!T.shows) { const pool = T.tipo === 'tvr' ? TV_SHOW_R : TV_SHOW_N; T.shows = shuffle(pool.slice()).slice(0, 2); } return T.shows; }
function tvMine() { return pressFor().filter(tvIs); }
pressHTML = function () {
  const L = pressFor(); if (!L.length) return '';
  const tipo = { q: 'quotidiano sportivo', tv: 'televisione nazionale', tvr: 'televisione regionale', web: 'sito', loc: 'giornale locale' };
  const card = T => { const tv = tvIs(T), RL = tv ? TV_ROLE : PRESS_ROLE;
    return `<div class="card"><h3>${uiIcon(tv ? 'eye' : 'doc')} ${esc(T.n)}</h3><div class="mute" style="font-size:.8rem;margin-bottom:6px">${tipo[T.tipo] || ''}${T.city && T.tipo !== 'tvr' ? ' · ' + esc(T.city) : ''}${T.tipo === 'tvr' ? ' · ' + esc(T.city) : ''} · ${esc(typeof nazName === 'function' ? nazName(T.nat) : T.nat)}${tv ? ' · in onda: ' + tvShows(T).map(esc).join(', ') : ''}</div>
    ${pressStaff(T).map(([r, x]) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid var(--line);font-size:.88rem"><span><span class="mute">${RL[r]}</span> · <b>${esc(x.n)}</b> <span class="mute">${x.eta} anni${x.ex ? ', ex calciatore' : ''} · ${PRESS_TONO[x.tono]}</span></span><span style="white-space:nowrap">${pressBar(x.rap)}</span></div>`).join('')}
    ${T.hist.length ? `<div class="mute" style="font-size:.78rem;margin-top:6px">${T.hist.slice(0, 3).map(h => seasonLabel(h.s) + ': ' + esc(h.t)).join('<br>')}</div>` : ''}</div>`; };
  return `<div class="card" style="grid-column:1/-1"><h3>Giornali e televisioni che ti seguono</h3><p class="mute" style="font-size:.85rem;margin:0">La barra è il tuo rapporto con ciascuna persona: si muove con le interviste, gli inviti in studio e quello che scrivi sui social. Chi ti stima ti dedica un pezzo, chi non ti sopporta ti attacca. Nelle redazioni si resta per anni.</p></div>` + L.map(card).join('');
};
function mdWho() { const w = socWho(); return w === 'player' ? (S.player.status === 'senior' && ageNow() >= 17) : w === 'coach' ? !!(S.coach.job && S.coach.job.role === 'capo') || !!(S.coach.ct) : !!(S.exec && S.exec.job && ['pres', 'ds', 'dt'].includes(S.exec.job.role)); }
function mdFx(o) { const w = socWho(), out = [];
  if (o.rep) { const h = w === 'player' ? S.player : w === 'coach' ? S.coach : S.exec; h.rep = clamp((h.rep || 0) + o.rep, 0, 100); out.push('reputazione ' + (o.rep > 0 ? '+' : '') + o.rep); }
  if (o.conf) { const b = w === 'coach' ? S.coach.board : w === 'exec' ? S.exec.board : null; if (b) { b.conf = clamp(b.conf + o.conf, 0, 100); out.push('fiducia della società ' + (o.conf > 0 ? '+' : '') + o.conf); } else if (w === 'player') { S.player.fid = clamp(S.player.fid + o.conf, 0, 100); out.push('fiducia del mister ' + (o.conf > 0 ? '+' : '') + o.conf); } }
  if (o.cur) { socCur(o.cur); out.push('curva ' + (o.cur > 0 ? '+' : '') + o.cur); }
  if (o.fol) { const s = SOC(); s.fol = Math.round(s.fol * (1 + o.fol)); out.push('follower ' + (o.fol > 0 ? '+' : '') + Math.round(o.fol * 100) + '%'); }
  if (o.money) { S.player.money += o.money; out.push('gettone ' + eur(o.money)); }
  if (o.mor && w === 'player') { S.player.morale = clamp(S.player.morale + o.mor, 0, 100); out.push('morale ' + (o.mor > 0 ? '+' : '') + o.mor); }
  return out.length ? ' (' + out.join(', ') + ')' : ''; }
EVENTS.push(
  { k: 'tv_studio', from: (c, d) => d.tv, when: () => false, t: (c, d) => 'Invito in studio: ' + d.show, def: 2,
    b: (c, d) => `${d.cn}, che conduce «${d.show}» su ${d.tv}, ti invita in studio ${d.bad ? 'dopo il periodo difficile della squadra' : 'per parlare del bel momento'}. In studio c'è anche ${d.op}, opinionista ${d.opT}.`,
    o: [['Vado e difendo la squadra', (c, m) => { pressRap(m.data.cid, 6); return { _r: 'Una bella figura: sereno, preciso, mai sopra le righe.' + mdFx({ rep: 2, conf: 2, cur: 2, money: m.data.fee }) }; }],
        ['Vado e rispondo all\'opinionista', (c, m) => { pressRap(m.data.oid, -8); pressRap(m.data.cid, 3); const ok = R() < 0.55; return { _r: ok ? 'Il botta e risposta fa il pieno di ascolti: sui social si parla solo di te.' + mdFx({ rep: 2, fol: 0.06, money: m.data.fee }) : 'Ti scaldi troppo: la clip gira, e non è una bella clip.' + mdFx({ rep: -2, conf: -3, fol: 0.04, money: m.data.fee }) }; }],
        ['Declino, preferisco il campo', (c, m) => { pressRap(m.data.cid, -3); return { _r: 'Il conduttore ci resta male, ma rispetta la scelta.' }; }]] },
  { k: 'tv_attack', from: (c, d) => d.tv, when: () => false, t: (c, d) => d.op + ' ti attacca in diretta', def: 2,
    b: (c, d) => `A «${d.show}» ${d.op} (${d.tv}) ti ha fatto a pezzi: «${pick(d.coach ? ['Questa squadra non ha un gioco. Il mister è confuso.', 'Cambi sbagliati, idee poche: così non si va da nessuna parte.'] : d.exec ? ['Un mercato senza senso. Chi ha fatto queste scelte?', 'La società ha sbagliato tutto quest\'estate.'] : ['Non lo vedo da questa categoria. Sopravvalutato.', 'Corre poco e sbaglia tanto: è il primo da cambiare.'])}» La clip gira sui social.`,
    o: [['Rispondo sui social', (c, m) => { pressRap(m.data.oid, -10); const ok = R() < 0.5; return { _r: ok ? 'La tua risposta, ironica e misurata, piace ai tifosi.' + mdFx({ cur: 4, fol: 0.04 }) : 'La risposta è sembrata stizzita: la polemica cresce.' + mdFx({ rep: -1, conf: -2, fol: 0.03 }) }; }],
        ['Chiamo in trasmissione e spiego', (c, m) => { pressRap(m.data.oid, 4); return { _r: 'La telefonata in diretta chiarisce: anche l\'opinionista abbassa i toni.' + mdFx({ rep: 1 }) }; }],
        ['Ignoro: risponde il campo', (c, m) => ({ _r: 'Silenzio. La clip si spegne in qualche giorno.' + mdFx({ mor: -1 }) })]] },
  { k: 'tv_viral', from: (c, d) => d.tv, when: () => false, t: 'La telecronaca del tuo gol è virale', def: 0,
    b: (c, d) => `La telecronaca di ${d.tel} sul tuo gol («${pick(['INCREDIBILE! L\'HA FATTO DAVVERO!', 'MA COSA HA INVENTATO!', 'GOOOL! UNA PERLA!'])}») è diventata virale: ${(() => { const c = typeof myClub === 'function' && myClub(); const t = c ? c.tier : 5; return t <= 1 ? 'milioni di visualizzazioni' : t <= 3 ? 'centinaia di migliaia di visualizzazioni' : 'decine di migliaia di visualizzazioni, un record per la tv della zona'; })()}.`,
    o: [['La ricondivido ringraziando', (c, m) => { pressRap(m.data.tid, 6); return { _r: 'Il telecronista ti ringrazia in diretta la settimana dopo.' + mdFx({ fol: 0.12, cur: 2 }) }; }],
        ['Testa bassa e lavorare', () => ({ _r: 'Niente social: i compagni apprezzano.' + mdFx({ fol: 0.05 }) })]] }
);
function tvWeek() {
  if (!mdWho() || vitaOpen()) return; const L = tvMine(); if (!L.length) return; const s = SOC(), now = bondNow(); s.cd = s.cd || {};
  const T = pick(L), show = pick(tvShows(T)), op = T.st.op || T.st.capo, con = T.st.capo, w = socWho();
  const bad = typeof teamPosition === 'function' && w === 'coach' && S.coach.job ? (teamPosition() > 10) : S.myRes && S.myRes.length >= 3 ? S.myRes.slice(-3).filter(r => r.gf < r.ga).length >= 2 : false;
  const fee = T.tipo === 'tvr' ? 0 : Math.round(300 + (w === 'player' ? S.player.rep : 30) * 20);
  if ((!s.cd.tvs || now - s.cd.tvs >= 14) && R() < 0.06) { s.cd.tvs = now; spawnEvent(EVENTS.find(e => e.k === 'tv_studio'), { tv: T.n, show, cn: con.n, cid: con.id, op: op.n, oid: op.id, opT: PRESS_TONO[op.tono], bad: bad ? 1 : 0, fee }); return; }
  if (bad && (op.tono <= 1 || op.rap < 40) && (!s.cd.tva || now - s.cd.tva >= 12) && R() < 0.12) { s.cd.tva = now; pressRap(op.id, -2); spawnEvent(EVENTS.find(e => e.k === 'tv_attack'), { tv: T.n, show, op: op.n, oid: op.id, coach: w === 'coach' ? 1 : 0, exec: w === 'exec' ? 1 : 0 }); }
}
// il tuo gol (calciatore): a volte la telecronaca diventa virale
{ const _sm = socMatch; socMatch = function (LM) { const r = _sm.apply(this, arguments); try { const w = socWho(), rec = w === 'player' ? LM.rec : null; if (rec && rec.played && rec.g >= 1) { const s = SOC(), now = bondNow(); if ((!s.cd.tvv || now - s.cd.tvv >= 20) && R() < 0.06 * rec.g && !vitaOpen()) { const T = tvMine()[0]; if (T) { s.cd.tvv = now; const tel = T.st.inv[0] || T.st.capo; spawnEvent(EVENTS.find(e => e.k === 'tv_viral'), { tv: T.n, tel: tel.n, tid: tel.id }); } } } } catch (x) { console.error(x); } return r; }; }

/* ——— SOCIAL: creator, giornalisti, tendenze, polemiche ——— */
function mdCreators(c) { const s = SOC(); s.cr = s.cr || {}; if (!s.cr[c.id]) { const sl = socSlug(c.name).slice(0, 12), big = Math.max(0.2, 9 - c.tier) / 9;
    s.cr[c.id] = [
      { k: 'fan', n: '@' + pick(['curva_', 'ultras_', 'forza']) + sl, d: 'pagina dei tifosi', fol: Math.round(3000 * big * big * rnd(0.5, 1.5) * 10), tono: rint(1, 3), rap: 50 },
      { k: 'yt', n: pick(['Il Tattico', 'Lavagna', 'Calcio Spiegato', 'Zona Tattica']) + ' ' + c.city, d: 'youtuber di analisi', fol: Math.round(800 * big * rnd(0.5, 2) * 10), tono: rint(0, 4), rap: 50 },
      { k: 'pod', n: pick(['Bar Sport', 'Terzo Tempo', 'Fuorigioco', 'Panchina Lunga']) + ' Podcast', d: 'podcast dei tifosi', fol: Math.round(400 * big * rnd(0.5, 2) * 10), tono: rint(1, 4), rap: 50 }
    ].filter(z => z.fol >= 200); }
  return s.cr[c.id]; }
const MD_TONE_POST = { 0: ['Lo dico da mesi: così non si va da nessuna parte.', 'Bocciati tutti, a partire da chi decide.'], 1: ['Qualcosa non funziona, inutile girarci intorno.', 'Serve di più, e serve subito.'], 2: ['Analisi lucida: luci e ombre.', 'Né drammi né trionfi: si lavora.'], 3: ['Che orgoglio questa squadra! 💪', 'Si sogna, e fa bene sognare.'], 4: ['Il gruppo è con te, sempre. ❤️', 'Chi critica non ha capito niente.'] };
function mdSocialWeek() {
  const c = socClub(); if (!c) return; const s = SOC(), w = socWho(), now = bondNow(); s.cd = s.cd || {};
  // i creator della città postano (dopo le partite e ogni tanto su di te)
  const CR = mdCreators(c); if (CR.length && R() < 0.45) { const z = pick(CR), mine = (S.myRes || []).slice(-1)[0], res = mine ? (mine.gf > mine.ga ? 3 : mine.gf < mine.ga ? 1 : 2) : 2, tone = clamp(Math.round((z.tono + res) / 2 + (z.rap - 50) / 25), 0, 4);
    const me = mdWho() && R() < 0.35 ? ` ${w === 'player' ? S.player.cognome : w === 'coach' ? 'Il mister' : 'La società'}: ${tone >= 3 ? 'promosso.' : tone <= 1 ? 'bocciato.' : 'rimandato.'}` : '';
    socAdd('tifoso', z.n, pick(MD_TONE_POST[tone]) + me + (z.k === 'yt' ? ' (nuovo video: ' + pick(['analisi della partita', 'le pagelle', 'la lavagna tattica']) + ')' : z.k === 'pod' ? ' 🎙️ nuova puntata' : ''), { l: Math.round(z.fol * rnd(0.02, 0.1)) }); }
  // i giornalisti sui loro profili
  const PL = pressFor(); if (PL.length && R() < 0.3) { const T = pick(PL), x = pick(pressStaff(T).map(z => z[1])), tone = clamp(x.tono + Math.round((x.rap - 50) / 25), 0, 4);
    socAdd('stampa', '@' + socSlug(x.n).slice(0, 14) + ' · ' + T.n, pick(MD_TONE_POST[tone]) + (mdWho() && R() < 0.4 ? ` Su ${w === 'player' ? S.player.cognome : w === 'coach' ? 'il mister ' + S.player.cognome : S.player.cognome}: ${tone >= 3 ? 'lo stimo.' : tone <= 1 ? 'ho più di un dubbio.' : 'vediamo.'}` : ''), { l: rint(20, 400) }); }
  // le tendenze della settimana
  s.trend = mdTrends(c);
  if (!mdWho() || vitaOpen() || !inSeason()) return;
  // collaborazioni, polemiche, fantacalcio, messaggi
  const fol = s.fol || 0;
  if (CR.length && fol >= 500 && (!s.cd.mdc || now - s.cd.mdc >= 16) && R() < 0.05) { s.cd.mdc = now; const z = pick(CR); return spawnEvent(EVENTS.find(e => e.k === 'so_collab'), { cn: z.n, cd: z.d, cf: z.fol }); }
  if (fol >= 1500 && (!s.cd.mds || now - s.cd.mds >= 30) && R() < 0.03) { s.cd.mds = now; return spawnEvent(EVENTS.find(e => e.k === 'so_storm'), {}); }
  if (w === 'player' && c.tier <= 1 && (!s.cd.mdf || now - s.cd.mdf >= 26) && R() < 0.04) { s.cd.mdf = now; const hot = S.myRes && S.myRes.slice(-3).length && S.player.morale > 60; socAdd('tifoso', '@fantacalcio_' + socSlug(c.name).slice(0, 8), hot ? `🔥 ${S.player.cognome} è il più acquistato della settimana al fantacalcio!` : `❄️ ${S.player.cognome} tra i più svincolati al fantacalcio. Ripensaci?`, { l: rint(500, 5000) }); }
  if (fol >= 800 && (!s.cd.mdd || now - s.cd.mdd >= 24) && R() < 0.03) { s.cd.mdd = now; return spawnEvent(EVENTS.find(e => e.k === 'so_dm'), {}); }
}
function mdTrends(c) { const L = ['#' + socSlug(c.name).slice(0, 14)], last = (S.myRes || []).slice(-1)[0];
  if (last) L.push(last.gf > last.ga ? '#vittoria' : last.gf < last.ga ? '#crisi' : '#pareggio'); if (S.week >= 21 && S.week <= 23 || S.week >= 48) L.push('#calciomercato'); if (typeof NT_WIN !== 'undefined' && NT_WIN.includes(S.week)) L.push('#nazionale');
  if (S.player && mdWho()) L.push('#' + socSlug(S.player.cognome)); L.push(pick(['#fantacalcio', '#var', '#moviola', '#derby', '#arbitri', '#giovani'])); return L.slice(0, 5); }
EVENTS.push(
  { k: 'so_collab', from: (c, d) => d.cn, when: () => false, t: (c, d) => d.cn + ' ti propone un contenuto insieme', def: 1,
    b: (c, d) => `${d.cn} (${d.cd}, ${Number(d.cf).toLocaleString('it-IT')} follower) ti propone un contenuto insieme: ${pick(['una chiacchierata a ruota libera', 'una sfida di tiri al campetto', 'il racconto della tua carriera', 'le domande dei tifosi'])}.`,
    o: [['Facciamolo', (c, m) => { const s = SOC(); (s.cr && Object.values(s.cr).flat().find(z => z.n === m.data.cn) || {}).rap = 70; return { _r: 'Viene benissimo: commenti affettuosi, e tanti nuovi follower.' + mdFx({ fol: 0.1, cur: 3 }) }; }],
        ['No, grazie', () => ({ _r: 'Rispondi con un messaggio gentile.' })]] },
  { k: 'so_storm', from: 'Social', when: () => false, t: 'Un tuo post è diventato un caso', def: 0,
    b: () => `Un tuo vecchio post (${pick(['una battuta su una squadra rivale', 'una foto in discoteca il giorno prima della partita', 'un like a un commento contro un compagno', 'una frase tagliata e ripresa fuori contesto'])}) è finito sulle pagine di tifosi e sui siti. I commenti si moltiplicano.`,
    o: [['Chiedo scusa pubblicamente', () => { if (typeof webAdd === 'function') webAdd('silenzio', { ttl: 'Polemica social' }); return { _r: 'Scuse chiare e brevi: la polemica si spegne in due giorni.' + mdFx({ rep: -1, cur: 1 }) }; }],
        ['Spiego che è stato frainteso', () => { const ok = R() < 0.5; return { _r: ok ? 'La spiegazione regge: molti tifosi si schierano con te.' + mdFx({ fol: 0.03 }) : 'La spiegazione non convince: se ne parla per una settimana.' + mdFx({ rep: -2, conf: -3, cur: -3 }) }; }],
        ['Cancello tutto e sto zitto', () => ({ _r: 'Gli screenshot girano lo stesso. Prima o poi si dimentica.' + mdFx({ rep: -1, cur: -2 }) })]] },
  { k: 'so_dm', from: 'Social', when: () => false, t: 'Un messaggio pesante in privato', def: 0,
    b: () => `Un utente ti scrive in privato: insulti dopo l'ultima partita, e qualche riferimento alla tua famiglia. Non è la prima volta.`,
    o: [['Lo segnalo e lo blocco', () => ({ _r: 'Segnalato e bloccato. La società ti mette a disposizione l\'avvocato.' + mdFx({ mor: -1 }) })],
        ['Pubblico lo screenshot', () => { const ok = R() < 0.6; return { _r: ok ? 'Solidarietà da compagni, tifosi e avversari: il tuo gesto diventa una campagna contro gli insulti.' + mdFx({ rep: 2, cur: 4, fol: 0.05 }) : 'Il caso esplode e ti espone ancora di più.' + mdFx({ mor: -3 }) }; }]] }
);
{ const _sw = socWeek; socWeek = function () { const r = _sw.apply(this, arguments); try { tvWeek(); mdSocialWeek(); } catch (x) { console.error(x); } return r; }; }
// nella pagina Social: i creator della città e le tendenze
{ const _sv = socView; socView = function () { let h = _sv.apply(this, arguments); try { const c = socClub(); if (!c) return h; const s = SOC(), CR = mdCreators(c);
    const card = `<div class="card"><h3>Chi parla della squadra</h3>${CR.map(z => `<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid var(--line);font-size:.88rem"><span><b>${esc(z.n)}</b> <span class="mute">${esc(z.d)} · ${z.fol.toLocaleString('it-IT')} follower · ${PRESS_TONO[z.tono]}</span></span><span>${pressBar(z.rap)}</span></div>`).join('') || '<p class="mute">In questa categoria nessuno fa contenuti sulla squadra.</p>'}
      ${s.trend && s.trend.length ? `<p style="margin:8px 0 0"><b>Tendenze:</b> ${s.trend.map(t => `<span class="pill">${esc(t)}</span>`).join(' ')}</p>` : ''}</div>`;
    const k = h.indexOf('<div class="card" style="grid-column:1/-1"><h3>Il feed'); return k >= 0 ? h.slice(0, k) + card + h.slice(k) : h + card; } catch (x) { return h; } }; }
