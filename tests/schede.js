/* GPverse · Novanta — le schede delle persone: una vita intera di eventi, settimana per settimana, senza simulare il calcio (V.0.158.0)
   Uso: node tests/schede.js ETÀ_INIZIO ETÀ_FINE VITE [GEMELLI 0-1]   (es. 5 12 25). Stampa i testi usciti e in fondo: fermate 0, incongruenze 0, errori 0. */
const fs=require('fs'),vm=require('vm');
const errsC=[]; const con={...console, error:(...a)=>errsC.push(a.join(' ').slice(0,200)), warn:(...a)=>errsC.push('warn '+a.join(' ').slice(0,200))};
const ctx={console:con,Math,Date,JSON,Object,Array,String,Number,Set,Map,localStorage:{getItem(){},setItem(){}},setTimeout:()=>0,clearTimeout:()=>0};
vm.createContext(ctx);const D=require('path').join(__dirname,'..','js')+'/';
vm.runInContext(['data.js','engine.js','db.js','market.js','events.js','cups.js','coach.js','requests.js','life.js','match2d.js','cmarket.js','wnames.js','wdata.js','abroad.js','tactics.js','condition.js','scouts.js','coachdb.js','bteams.js','growth.js','staff.js','stats.js','ds.js','people.js','world.js','nations.js','youth.js','exec.js','pres.js','agenda.js','web.js','tactix.js','biz.js','school.js','bizlife.js','staffwork.js','org.js','owner.js','media.js','nat2d.js','ynt.js','consegne.js','partitella.js','giovani.js','schemi.js','futjob.js','crescere.js','minuti.js','fnat.js','rivale.js','campo.js','trattative.js','patrimonio.js','panchine.js','comune.js','letture.js','volto.js','dati.js','hof.js','merch.js','conti.js','affetti.js','ragazzi.js','legami.js','persone.js','pesi.js','citta.js','origini.js','forza.js','tentazioni.js','momenti.js','scheda.js','gemelli.js','aspetto.js','nascita.js','radici.js','regioni.js','dove.js','passaggi.js','tessere.js','finestre.js','insieme.js','mandato.js','fiamme.js','storia.js','cerchia.js','segreto.js','flow.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+
 ';var esc=typeof esc==="function"?esc:(s=>String(s));this.E={get S(){return S},get DB(){return DB},newGame,newCoachGame,newExecGame,newPresGame,startJob,execStartJob,startingClubs,joinStartingClub,advanceWeek,advanceExecWeek:typeof advanceExecWeek==="function"?advanceExecWeek:null,resolveEvent,presChoice:typeof presChoice==="function"?presChoice:null,clubsForSale,buyClub,clubValue,club,TIERS,END_WEEK};',ctx);
const E=ctx.E;
const run=f=>vm.runInContext(f,ctx);
const A0=+process.argv[2]||5, A1=+process.argv[3]||13, N=+process.argv[4]||12;
E.newGame({nome:'Paolo',cognome:'Galimberti',piede:'destro',altezza:115,ruolo:'C',numero:10,destino:'casuale',studio:'laurea',passato:'pro',nascita:(2026-A0)+'-03-10',citta:'Bergamo',eta:A0});
const s=E.startingClubs(); if(s.list[0]) E.joinStartingClub(s.list[0].id,s.kind);
if(process.argv[5])run('GM_P='+(+process.argv[5]));   // probabilità dei gemelli, per provarli apposta
run('var __L=new Map();{const _a=addMsg;addMsg=function(f,t,b,x){const r=_a.apply(this,arguments);const m=S.msgs[0];if(m)__M(m);return r;}}function __M(m){}');

// incongruenze fra le schede: ogni settimana, per ogni persona
run(`function __CHK(inc){const no=(k,x)=>{inc.set(k,(inc.get(k)||[]).concat([x]));};const a=ageNow(),v=VF(),h=vaAtHome();if(!pgAll)return;
 for(const p of pgAll()){const id=p.n+' '+p.eta+' ('+p.leg+', tu '+a+')';
  if(!p.casa||/undefined|null/.test(p.casa+p.leg+p.occ.t))no('scheda incompleta',id+' '+p.casa);
  if(p.eta<14&&/^(lavora|pens|studia)$/.test(p.occ.k))no('bambino che lavora',id+' '+p.occ.t);
  if(p.eta<25&&PG_LAU.test(p.occ.t))no('laureato troppo giovane',id+' '+p.occ.t);
  if(p.eta<62&&/pension/.test(p.occ.t))no('pensionato giovane',id+' '+p.occ.t);
  if(p.eta<18&&pgRes(p.ty,p.o)==='sua')no('minorenne in casa sua',id);
  if(p.o.gm&&(p.eta!==a||!/gemell/.test(p.leg)))no('gemello con un\\'altra età',id);if(p.o.gf&&(!gmDi(p.ty,p.o)||pgEta(p.ty,gmDi(p.ty,p.o))!==p.eta))no('gemelli con età diverse',id);if(p.ty==='fr'&&!p.o.gm&&(/maggiore/.test(p.leg)?p.eta<=a:/minore/.test(p.leg)?p.eta>=a:true))no('maggiore o minore sbagliato',id);
  if(p.ty==='gen'&&p.eta-a<18)no('genitore troppo giovane',id);
  if(p.ty==='gen'&&h&&!p.conTe&&!v.fam.sep)no('genitore non in casa',id);
  if(p.eta<14)for(let i=0;i<3;i++){const s=pgNo({ty:p.ty,o:p.o});if(/lavor|esame|allenamento/.test(s))no('scusa non da bambino',id+' '+s);}
 }}`);

console.log(run(`(()=>{const out=new Map(),inc=new Map(),seen=new Set(),snap=JSON.stringify([S.vita||null,S.player,S.season,S.week]);let err=new Set();
 const norm=t=>String(t);
 for(let n=0;n<${N};n++){const o=JSON.parse(snap);S.vita=o[0]||undefined;S.player=o[1];S.season=o[2];S.week=o[3];S.msgs=[];S.evCount={};S.evFlags={};S.mmW=null;
  while(ageNow()<${A1}){S.week++;if(S.week>52){S.week=1;S.season++;}
   const a=ageNow();const m0=S.msgId;__CHK(inc);
   for(const f of ['vitaWeek','playerEvents','lifeWeek','famWeek'])try{if(typeof globalThis[f]==='function'||eval('typeof '+f)==='function')eval(f)();}catch(e){err.add(f+': '+e.message);}
   S.msgs.filter(m=>m.id>=m0-40&&m.state==='open'&&m.type==='event').forEach(m=>{const res=[];const i=Math.floor(Math.random()*(m.opts||[]).length);const opts=(m.opts||[]).join(' / ');try{res.push(resolveEvent(m.id,i));}catch(e){err.add(m.ev+': '+e.message);}
     const L=out.get(m.ev)||out.set(m.ev,{n:0,a0:99,a1:0,v:[],R:new Set()}).get(m.ev);L.n++;L.a0=Math.min(L.a0,a);L.a1=Math.max(L.a1,a);if(L.v.length<3)L.v.push('['+m.from+'] '+m.title+' — '+m.body.replace(/\\n+/g,' ')+' {'+opts+'}');res.forEach(r=>L.R.size<4&&L.R.add(r));});
   S.msgs.filter(m=>m.type!=='event').forEach(m=>{const k='msg:'+m.title.replace(/[A-ZÀ-Ý][a-zà-ÿ]+/g,'X');const L=out.get(k)||out.set(k,{n:0,a0:99,a1:0,v:[],R:new Set()}).get(k);L.n++;L.a0=Math.min(L.a0,a);L.a1=Math.max(L.a1,a);if(L.v.length<2)L.v.push('['+m.from+'] '+m.title+' — '+m.body.replace(/\\n+/g,' '));});
   S.msgs=S.msgs.filter(m=>m.state==='open'&&m.type==='event');S.player.cond=80;
  }}
 return [...out].map(([k,L])=>k+' ×'+L.n+' età '+L.a0+'-'+L.a1+'\\n   '+L.v.join('\\n   ')+([...L.R].length?'\\n   → '+[...L.R].join('\\n   → '):'')).join('\\n')+'\\nFERMATE DAL CONTROLLO '+(PG_RIF.join(' | ')||'0')+'\\nINCONGRUENZE '+(inc.size?[...inc].map(([k,l])=>k+' ×'+l.length+': '+[...new Set(l)].slice(0,4).join('; ')).join('\\n  '):'0')+'\\nERRORI '+([...err].join(' | ')||'0');})()`));
