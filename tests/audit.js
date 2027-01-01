// V.0.31.3: giro di debug totale. Uso: node audit.js <scenario> [stagioni]
const fs=require('fs'),vm=require('vm');
const errsC=[]; const con={...console, error:(...a)=>errsC.push(a.join(' ').slice(0,200)), warn:(...a)=>errsC.push('warn '+a.join(' ').slice(0,200))};
const ctx={console:con,Math,Date,JSON,Object,Array,String,Number,Set,Map,localStorage:{getItem(){},setItem(){}},setTimeout:()=>0,clearTimeout:()=>0};
vm.createContext(ctx);const D=require('path').join(__dirname,'..','js')+'/';
vm.runInContext(['data.js','engine.js','db.js','market.js','events.js','cups.js','coach.js','requests.js','life.js','match2d.js','cmarket.js','wnames.js','wdata.js','abroad.js','tactics.js','condition.js','scouts.js','coachdb.js','bteams.js','growth.js','staff.js','stats.js','ds.js','people.js','world.js','nations.js','youth.js','exec.js','pres.js','agenda.js','web.js','tactix.js','biz.js','school.js','bizlife.js','staffwork.js','org.js','owner.js','media.js','nat2d.js','ynt.js','consegne.js','partitella.js','giovani.js','schemi.js','futjob.js','crescere.js','minuti.js','fnat.js','rivale.js','campo.js','trattative.js','patrimonio.js','panchine.js','comune.js','letture.js','volto.js','dati.js','hof.js','merch.js','conti.js','affetti.js','ragazzi.js','legami.js','persone.js','pesi.js','citta.js','origini.js','forza.js','tentazioni.js','momenti.js','scheda.js','gemelli.js','aspetto.js','nascita.js','radici.js','regioni.js','dove.js','passaggi.js','tessere.js','finestre.js','insieme.js','mandato.js','fiamme.js','storia.js','cerchia.js','segreto.js','flow.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+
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
const out=[], dup={}, add=s=>{ if(out.length<60) out.push(s); };
const chkComps=(lbl)=>{ const S=E.S; const all=[...(S.comps||[]),...((S.yt&&S.yt.comps)||[]),...(S.youth&&S.youth.rounds?[S.youth]:[])];
  let bad=0; all.forEach(c=>{ if(!c.rounds||!c.table) return; const exp={}; c.rounds.forEach(r=>r.forEach(m=>{ if(Array.isArray(m)) m.forEach(t=>{ if(t!=null&&t!==-1) exp[t]=(exp[t]||0)+1; }); }));
    const ws=new Set(c.weeks); if(ws.size!==c.weeks.length){ S._dw=(S._dw||0)+1; if(S._dw<4) add(`${lbl} ${c.name}: due giornate nella stessa settimana (${c.rounds.length} giornate)`); }
    for(const t in c.table){ const g=c.table[t].g; if(exp[t]!=null&&g!==exp[t]){ bad++; if(bad<10) add(`${lbl} ${c.name}: ${E.club(+t)?E.club(+t).name:t} ${g}/${exp[t]} partite`); } } });
  return {n:all.length,bad}; };
let ex=0, w=0, last={}, maxOpen=0;
const N=Math.round(52*seasons);
for(w=0;w<N;w++){
  const S=E.S, key=S.season+':'+S.week, m0=S.msgs.length;
  try{ adv(); }catch(e){ ex++; add(`ECCEZIONE ${key}: ${e.message} @ ${(e.stack||'').split('\n')[1]}`); if(ex>3) break; }
  const nm=E.S.msgs.slice(0, Math.max(0,E.S.msgs.length-m0)), seen={};
  nm.forEach(m=>{ const k=m.title.replace(/\d+/g,'#'); seen[k]=(seen[k]||0)+1; if(seen[k]===2) dup[k]=(dup[k]||0)+1; });
  E.S.msgs.filter(m=>m.type==='event'&&m.state==='open').forEach(m=>{ try{ E.resolveEvent(m.id, w%3); }catch(e){ ex++; add(`ECCEZIONE evento ${m.ev}: ${e.message}`);} });
  if(E.presChoice) E.S.msgs.filter(m=>m.type==='pres'&&m.state==='open').forEach(m=>{ try{ const k=m.opts[0][1]; E.presChoice(m.id,k==='sell'?'no':k); }catch(e){ ex++; add('ECCEZIONE pres '+e.message);} });
  const open=E.S.msgs.filter(m=>m.state==='open').length; if(open>maxOpen) maxOpen=open;
  if(E.S.week===E.END_WEEK){ const r=chkComps('fine '+E.S.season); last=r; }
  const p=E.S.player; for(const k of ['money','cond','morale']) if(p&&p[k]!=null&&!isFinite(p[k])) add(`${key} player.${k} rotto`);
  E.S.clubs.forEach(c=>{ if(!isFinite(c.str)) add(`${key} forza rotta ${c.name}`); });
}
// coerenza anagrafe: nessun giocatore in due posti, rose plausibili
if(E.DB&&E.DB.pl){ const cnt={}; for(const id in E.DB.pl){ const x=E.DB.pl[id]; if(x.cl>=0){ cnt[x.cl]=(cnt[x.cl]||0)+1; if(!E.club(x.cl)) add('giocatore in club inesistente '+x.id); } }
  const live=E.S.clubs.filter(c=>cnt[c.id]); const small=live.filter(c=>cnt[c.id]<14&&!c.nat).length, big=live.filter(c=>cnt[c.id]>34).length; if(small||big) add(`rose anomale: ${small} sotto 14, ${big} sopra 34`); }
console.log(`== ${sc}: ${w} sett. | eccezioni ${ex} | console.error ${errsC.length} | messaggi aperti max ${maxOpen} | comp ${last.n||'-'} con errori ${last.bad||0}`);
console.log('rinvii', E.S.comps.reduce((n,c)=>n+Object.keys(c.ppd||{}).length,0), 'messaggi rinvio', E.S.msgs.filter(m=>/^Rinviata/.test(m.title)).length, 'recuperi giocati', E.S.comps.reduce((n,c)=>n+Object.keys(c.ppx||{}).length,0));
const d=Object.entries(dup).sort((a,b)=>b[1]-a[1]).slice(0,8); if(d.length) console.log('  doppioni nella stessa settimana:', d.map(([k,v])=>k+' ×'+v).join(' | '));
out.forEach(s=>console.log('  '+s)); [...new Set(errsC)].slice(0,8).forEach(s=>console.log('  console: '+s));
