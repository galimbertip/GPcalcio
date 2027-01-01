/* GPverse · Novanta — provarci con qualcun altro, ex che tornano, chi ci prova con chi ami (V.0.166.0)
   Uso: node tests/fiamme.js [testi]   → atteso: problemi 0 (con «testi» stampa ogni situazione) */
const fs=require('fs'),vm=require('vm');
const errsC=[]; const con={...console, error:(...a)=>errsC.push(a.join(' ').slice(0,200)), warn:(...a)=>errsC.push('warn '+a.join(' ').slice(0,200))};
const ctx={console:con,Math,Date,JSON,Object,Array,String,Number,Set,Map,localStorage:{getItem(){},setItem(){}},setTimeout:()=>0,clearTimeout:()=>0};
vm.createContext(ctx);const D=require('path').join(__dirname,'..','js')+'/';
vm.runInContext(['data.js','engine.js','db.js','market.js','events.js','cups.js','coach.js','requests.js','life.js','match2d.js','cmarket.js','wnames.js','wdata.js','abroad.js','tactics.js','condition.js','scouts.js','coachdb.js','bteams.js','growth.js','staff.js','stats.js','ds.js','people.js','world.js','nations.js','youth.js','exec.js','pres.js','agenda.js','web.js','tactix.js','biz.js','school.js','bizlife.js','staffwork.js','org.js','owner.js','media.js','nat2d.js','ynt.js','consegne.js','partitella.js','giovani.js','schemi.js','futjob.js','crescere.js','minuti.js','fnat.js','rivale.js','campo.js','trattative.js','patrimonio.js','panchine.js','comune.js','letture.js','volto.js','dati.js','hof.js','merch.js','conti.js','affetti.js','ragazzi.js','legami.js','persone.js','pesi.js','citta.js','origini.js','forza.js','tentazioni.js','momenti.js','scheda.js','gemelli.js','aspetto.js','nascita.js','radici.js','regioni.js','dove.js','passaggi.js','tessere.js','finestre.js','insieme.js','mandato.js','fiamme.js','storia.js','cerchia.js','segreto.js','flow.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+
 ';var esc=typeof esc==="function"?esc:(s=>String(s));this.E={get S(){return S},get DB(){return DB},newGame,newCoachGame,newExecGame,newPresGame,startJob,execStartJob,startingClubs,joinStartingClub,advanceWeek,advanceExecWeek:typeof advanceExecWeek==="function"?advanceExecWeek:null,resolveEvent,presChoice:typeof presChoice==="function"?presChoice:null,clubsForSale,buyClub,clubValue,club,TIERS,END_WEEK};',ctx);
const E=ctx.E;
const run=f=>vm.runInContext(f,ctx), bad=[]; ctx.__no=(k,x)=>bad.push(k+': '+x);
const tx=process.argv[2]==='testi';ctx.__p=x=>tx&&console.log(x);
const P={nome:'Luca',cognome:'Rossi',piede:'destro',altezza:180,ruolo:'C',numero:10,destino:'promettente',studio:'laurea',passato:'pro',citta:'Bergamo'};
const MODI={pl(){E.newGame({...P,nascita:'1996-03-10',eta:30});const l=E.startingClubs();E.joinStartingClub(l.list[0].id,'senior');run('lgWake(S.player.clubId)');},
 co(){E.newCoachGame({...P,nascita:'1984-03-10',eta:42});E.S.coach.job=null;E.startJob(E.S.clubs.find(c=>c.tier===2&&!c.nat&&c.parent==null).id,'S','capo',3,90000);},
 ds(){E.newExecGame({...P,nascita:'1984-03-10',eta:42});E.S.exec.dip={season:2025,voto:100,via:'Coverciano'};E.execStartJob(E.S.clubs.find(c=>c.tier===2&&!c.nat&&c.parent==null).id,'ds',3,80000);}};
for(const M in MODI){MODI[M]();ctx.__m=M;console.log(M,run(`(()=>{let n=0;const v=VF(),esiti={};S.week=12;
 const set=(pg,kids,cv,vv,why,np)=>{S.msgs=[];v.cd={};v.tra=v.flt=v.avv=v.cri=v.cotta=null;v.cerca=pg;v.metN=[];const a=ageNow();
  v.partner={n:pg==='f'?'Hannah':'Stefano',g:pg,job:'infermier'+(pg==='f'?'a':'e'),eta:a-2,since:bondNow()-200,v:vv,conv:cv,sp:cv,tp:[]};
  v.figli=kids?[{n:'Leo',g:'m',b:bondNow()-52*9-3,con:v.partner.n,v:70},{n:'Mia',g:'f',b:bondNow()-52*15-3,con:v.partner.n,v:70}]:[];
  v.ex=[{n:pg==='f'?'Giulia':'Andrea',g:pg,eta:a-5,job:'avvocato',fine:bondNow()-210,dur:90,s:S.season-5,v:45,lg:1,why,tp:[],np:np?{n:'Paolo',g:'m',at:1}:null}];
  if(why==='figlio')v.figli.push({n:'Nina',g:'f',b:bondNow()-52*7-3,con:v.ex[0].n,v:70});v.paX=null;lgSync();
  v.amici.forEach(x=>{x.v=70;x.lite=null;x.g='m';x.b=bondNow();x.eta=a;x.dn=null;x.sp=false;x.fid=null;x.how='amico di sempre'});};
 const nota=(k,t)=>{if(/undefined|\\bnull\\b|NaN|\\[object|\\*|  |\\$\\{/.test(t))__no(k,t.slice(0,260));};
 for(const pg of ['f','m'])for(const kids of [0,1])for(const cv of [false,true])for(const vv of [30,80])for(const why of ['lei','tra','figlio',''])for(const np of [0,1]){
  const ex=pg==='f'?'Giulia':'Andrea',K=[['ff_prova',{}],['ff_torna',{}],['ff_cerca',{x:ex}],['ff_scelta',{}],['ff_scelta',{},1],['ff_corte',{ty:'am'}],['ff_corte',{ty:'ex'}],['ff_corte',{ty:'col'}],['ff_ceduto',{}],['tn_chat2',{}],['lg_scop',{}]].concat(__m==='pl'?[['ff_corte',{ty:'mate'}]]:[]);
  for(const [k,d,due] of K){const nopt=3;for(let i=0;i<nopt;i++){set(pg,kids,cv,vv,why,np);
   if(k==='ff_scelta'||k==='lg_scop'){tnTra(i%2||due?{n:ex,g:pg}:{n:pg==='f'?'Sara':'Marco',g:pg,eta:ageNow()-3,job:'grafica'});if(due)v.tra.sc=bondNow()-9;if(k==='lg_scop')v.tra.det=v.tra.pub=1;}
   if(k==='tn_chat2')v.flt={n:ex,g:pg,ex:1,at:bondNow()-4};if(k==='ff_ceduto')ffAvv(ffRivale(v.partner,i?'col':'am'),0);
   const pa=v.partner,e=EVENTS.find(z=>z.k===k);if(!spawnEvent(e,Object.assign({},d))){__no('non parte '+k,[pg,kids,cv,vv,why,np,JSON.stringify(d)].join());continue;}
   const m=S.msgs[0];n++;if(m.ev!==k)continue;const r=resolveEvent(m.id,i);const T=[m.from,m.title,m.body].concat(m.opts,r).join(' | ');nota(k,T);__p('\\n['+k+' '+pg+(kids?' figli':'')+(cv?' casa':'')+' '+why+'] '+m.from+' · '+m.title+'\\n  '+m.body+'\\n   '+(i+1)+') '+r);S.msgs.filter(z=>z!==m).forEach(z=>{nota('dopo '+k,z.from+z.title+z.body);__p('   > '+z.from+' · '+z.title+': '+z.body)});lgSync();
   if(k==='ff_scelta'&&i===0){const solo=/perso tutti e due/.test(r);if(solo?!!v.partner||!v.ex.some(x=>x.n===pa.n):!v.partner||v.partner.n===pa.n||!v.ex.some(x=>x.n===pa.n)||v.ex.some(x=>x.n===v.partner.n))__no('scelta','coppia sbagliata');if(v.tra)__no('scelta','segreto rimasto');if(kids&&kidV(v.figli[0])>=70)__no('figli','nessuna conseguenza');}
   if(k==='ff_ceduto'&&i===1&&(v.partner||v.avv))__no('ceduto','ancora insieme');if(k==='ff_corte'&&!v.avv)__no('corte','nessun seguito');}}}
 // da minorenni e da single non succede niente
 {set('f',0,true,70,'',0);const _a=ageNow;ageNow=()=>17;for(const k of ['ff_prova','ff_torna','ff_corte'])if(spawnEvent(EVENTS.find(z=>z.k===k),{}))__no('minorenne',k);ageNow=_a;v.partner=null;for(const k of ['ff_prova','ff_torna','ff_corte'])if(spawnEvent(EVENTS.find(z=>z.k===k),{}))__no('single',k);}
 // i pulsanti
 {set('f',0,true,70,'',0);const r=ffGo('ff_prova');if(r!==1)__no('pulsante',r);if(ffGo('ff_prova')===1)__no('pulsante','due volte');S.msgs=[];const t=lgExDo('cerca',0);if(!/Posta/.test(t))__no('scrivi all\\'ex',t);if(!/data-ff/.test(tnBtnHTML()))__no('pulsante','non si vede');}
 // quanto spesso: dieci anni per trecento coppie, solo il giro settimanale
 const C={},s0=S.season;for(const f of [0,2]){C[f]={};for(let g=0;g<300;g++){set('f',0,true,65,'',0);v.mmo=f;S.season=s0;for(let w=0;w<520;w++){S.week++;if(S.week>52){S.week=1;S.season++;}v.partner.v=65;v.partner.since=Math.min(v.partner.since,bondNow()-200);ffWeek();S.msgs.forEach(m=>{if(m.type==='event'&&m.state==='open'){C[f][m.ev]=(C[f][m.ev]||0)+1;if(m.ev==='ff_corte')ffAvv(m.data,0);m.state='done'}});S.msgs=[];if(!v.partner)break;}}}S.season=s0;
 v.mmo=0;return 'situazioni '+n+' | in dieci anni: '+Object.entries(C[0]).map(([k,x])=>k+' '+(x/300).toFixed(1)).join(', ')+' | spenti: '+JSON.stringify(C[2])})()`));}
console.log('problemi '+bad.length+' | console.error '+errsC.length);[...new Set(bad.concat(errsC))].slice(0,15).forEach(x=>console.log('  '+x));process.exitCode=bad.length||errsC.length?1:0;
