// V.0.31.3: giro di debug totale. Uso: node audit.js <scenario> [stagioni]
const fs=require('fs'),vm=require('vm');
const errsC=[]; const con={...console, error:(...a)=>errsC.push(a.join(' ').slice(0,200)), warn:(...a)=>errsC.push('warn '+a.join(' ').slice(0,200))};
const ctx={console:con,Math,Date,JSON,Object,Array,String,Number,Set,Map,localStorage:{getItem(){},setItem(){}},setTimeout:()=>0,clearTimeout:()=>0};
vm.createContext(ctx);const D=require('path').join(__dirname,'..','js')+'/';
vm.runInContext(['data.js','engine.js','db.js','market.js','events.js','cups.js','coach.js','requests.js','life.js','match2d.js','cmarket.js','wnames.js','wdata.js','abroad.js','tactics.js','condition.js','scouts.js','coachdb.js','bteams.js','growth.js','staff.js','stats.js','ds.js','people.js','world.js','nations.js','youth.js','exec.js','pres.js','agenda.js','web.js','tactix.js','biz.js','school.js','bizlife.js','staffwork.js','org.js','owner.js','media.js','nat2d.js','ynt.js','consegne.js','partitella.js','giovani.js','schemi.js','futjob.js','crescere.js','minuti.js','fnat.js','rivale.js','campo.js','trattative.js','patrimonio.js','panchine.js','comune.js','letture.js','volto.js','dati.js','hof.js','merch.js','conti.js','affetti.js','ragazzi.js','legami.js','persone.js','pesi.js','citta.js','origini.js','forza.js','tentazioni.js','momenti.js','scheda.js','gemelli.js','aspetto.js','nascita.js','radici.js','regioni.js','dove.js','passaggi.js','tessere.js','insieme.js','mandato.js','fiamme.js','storia.js','cerchia.js','flow.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+
 ';var esc=typeof esc==="function"?esc:(s=>String(s));this.E={get S(){return S},get DB(){return DB},newGame,newCoachGame,newExecGame,newPresGame,startJob,execStartJob,startingClubs,joinStartingClub,advanceWeek,advanceExecWeek:typeof advanceExecWeek==="function"?advanceExecWeek:null,resolveEvent,presChoice:typeof presChoice==="function"?presChoice:null,clubsForSale,buyClub,clubValue,club,TIERS,END_WEEK};',ctx);
const E=ctx.E, sc=process.argv[2]||'pl_A', seasons=+(process.argv[3]||1.3);
const P={nome:'Mario',cognome:'Rossi',piede:'destro',altezza:180,ruolo:'C',numero:10,destino:'casuale',studio:'laurea',passato:'pro'};
const pickClub=(tier,f)=>E.S.clubs.find(c=>c.tier===tier&&!c.nat&&c.parent==null&&(!f||f(c)));
const [mode,arg]=sc.split('_'); let adv=()=>E.advanceWeek();
if(mode==='pl'){ const age={y10:10,y15:15,A:24,C:24,D:24,ecc:24,ter:24,fx:24}[arg]||24; E.newGame({...P,nascita:(2026-age)+'-03-10',citta:arg==='ter'?'Lecce':'Bergamo',eta:age});
  if(arg.startsWith('y')){ const s=E.startingClubs(); E.joinStartingClub(s.list[0].id,s.kind); }
  else { const tier={A:0,C:2,D:3,ecc:4,ter:8}[arg]; const c=arg==='fx'?E.S.clubs.find(c=>c.nat==='ESP'&&c.tier===0):pickClub(tier); const s=E.startingClubs(); E.joinStartingClub(s.list[0].id,s.kind); if(c){ E.S.player.clubId=c.id; E.S.player.status='senior'; } } }
else if(mode==='co'){ E.newCoachGame({...P,nascita:'1980-03-10',citta:'Bergamo',eta:46}); const tier={B:1,pro:5,D:3}[arg]; const c=pickClub(tier); E.S.coach.job=null; E.startJob(c.id,'S','capo',9,40000); }
else if(mode==='ds'){ E.newExecGame({...P,nascita:'1975-03-10',citta:'Torino',eta:51}); const c=pickClub({C:2,A:0}[arg]); E.S.exec.dip=true; E.execStartJob(c.id,'ds',3,80000); adv=()=>E.advanceExecWeek(); }
else if(mode==='pr'){ E.newPresGame({...P,nascita:'1970-03-10',citta:'Bergamo',eta:56,patr:'ind'}); E.clubsForSale(); const c=E.S.clubs.find(c=>c.tier===({ecc:4,prima:6}[arg])&&!c.nat&&E.clubValue(c)<E.S.player.money); E.S.exec.forSale.l.push({id:c.id,price:Math.round(E.clubValue(c)*0.9),debt:0}); E.buyClub(c.id); adv=()=>E.advanceExecWeek(); }
const run=f=>vm.runInContext(f,ctx);
const res=()=>{ E.S.msgs.filter(m=>m.type==='event'&&m.state==='open').forEach(m=>{ try{E.resolveEvent(m.id,Math.floor(Math.random()*2));}catch(e){console.log('ERR',m.ev,e.message)} }); };
let dd=null;
const seen=new Set(); let n=0, tat=0, wx={}, why=0, g=0, mism=0; const notes={};
for(let i=0;i<40;i++){ adv(); res(); (E.S.weekMatches||[]).forEach(L=>{ if(seen.has(L)) return; seen.add(L); n++; const M=L.M; g+=M.gh+M.ga; (M.ev||[]).forEach(e=>{ if(e.x&&e.t==='tat'){tat++; notes[e.txt]=(notes[e.txt]||0)+1;} if(e.why) why++; }); if(M.wx) wx[M.wx]=(wx[M.wx]||0)+1; const r=E.S.myRes.find(x=>x.week===L.week&&x.season===L.season); if(r&&L.rec&&(r.gf!==(L.mySide?M.ga:M.gh))) mism++; }); }
console.log('partite',n,'gol/p',(g/n).toFixed(2),'cambi',tat,'why',why,'mism',mism, JSON.stringify(wx)); console.log(Object.entries(notes).slice(0,6)); console.log(errsC.slice(0,3));
