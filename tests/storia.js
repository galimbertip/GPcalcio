/* GPverse · Novanta — la storia con chi ami e gli studi che finiscono (V.0.168.0)
   Uso: node tests/storia.js [testi]   → atteso: problemi 0 */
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
for(const M in MODI){MODI[M]();console.log(M,run(`(()=>{const v=VF(),now0=bondNow(),vedi=(n,o)=>__p(n+'\\n'+o.tp.map(x=>'   '+(x.q||vtQuando(x.s,x.w))+' · '+x.t).join('\\n'));
 const ordine=(n,o,am)=>{const c=o.tp.filter(x=>/^Vi siete conosciut/.test(x.t)),t=o.tp.filter(x=>x.s!=null).map(x=>x.s*52+(x.w==null?26:x.w));if(c.length!==1)__no(n,'conosciuti '+c.length);if(o.tp[0]!==c[0])__no(n,'non comincia da quando vi siete conosciuti');for(let i=1;i<t.length;i++)if(t[i]<t[i-1])__no(n,'fuori ordine '+o.tp[i].t);const a=JSON.stringify(o.tp);stStoria(o,am);if(JSON.stringify(o.tp)!==a)__no(n,'cambia a ogni giro')};
 const passa=k=>{for(let i=0;i<k;i++){S.week++;if(S.week>52){S.week=1;S.season++}}};
 S.week=5;S.season=2043;v.cotta=v.tra=v.flt=v.paX=v.paS=null;v.ex=[];
 // la partita di Paolo: due volte «conosciuti», la seconda in fondo
 const A={id:'aH',n:'Hannah',c:'Schmidt',g:'f',how:'vicino di casa',b:2026*52+1,eta:5,job:'studentessa',st:3,v:70,v0:70,pt:0,lc:bondNow()};
 v.figli=[{n:'Jan',g:'m',b:2042*52-30,con:'Hannah',v:70}];
 v.partner={n:'Hannah',g:'f',eta:22,job:'studentessa',since:bondNow()-20,v:70,am0:A,tpK:1,tp:[{s:2036,w:6,t:'Vi siete conosciuti: vicina di casa',k:'con'},{s:2036,w:6,t:'Da amici a qualcosa di più',k:'ins'},{s:2038,w:10,t:'Siete diventati grandi insieme',k:'gr'},{s:2038,w:30,t:'A vivere insieme',k:'conv'},{s:2041,w:24,t:'È nato Jan',k:'fJan'},{s:2026,w:1,t:'Vi siete conosciuti: vicina di casa',k:'con'},{s:2042,w:37,t:'Da amici a qualcosa di più',k:'ins'}]};
 stSync();vedi('partita di Paolo, '+v.partner.job,v.partner);ordine('partita di Paolo',v.partner);if(v.partner.tp[0].s!==2026)__no('partita di Paolo','anno '+v.partner.tp[0].s);if(v.partner.job==='studentessa')__no('partita di Paolo','sempre studentessa');
 // compagni di classe, poi amici, poi insieme, lasciati, di nuovo insieme
 v.partner=null;v.paX=v.paS=null;v.ex=[];v.figli=[];
 const a=affFix({id:'aC',n:'Clara',c:'Weber',g:'f',how:'compagno di classe',b:bondNow()-52*6,eta:ageNow()-6,job:'',st:2,v:90,v0:90,pt:10,am:90,at:1,lc:bondNow(),tp:[{s:S.season-4,w:20,t:'Amica'}]});v.amici.push(a);
 affDeclare('aC',true);const p=v.partner;if(!p||p.n!=='Clara')__no('amica','non parte');else{lgSync();stSync();vedi('dopo la dichiarazione',p);ordine('amica',p);if(!p.tp.some(x=>x.t==='Amica'))__no('amica','sparita l\\'amicizia');
  passa(60);affLove();lgSync();stSync();lgBreak('');passa(1);affLove();lgSync();stSync();const am=v.amici.find(x=>x.n==='Clara');if(am){vedi('di nuovo amici',am);ordine('di nuovo amici',am,am)}
  passa(40);const x=v.ex.find(z=>z.n==='Clara');if(!x)__no('ex','sparita');else{x.v=100;let k=0;while(!v.partner&&k++<60){x.cd={};if(lgAm(x))lgAm(x).v=100;x.v=100;lgExDo('torna',v.ex.indexOf(x))}if(v.partner){passa(2);affLove();lgSync();pnSync();stSync();vedi('tornati insieme',v.partner);ordine('tornati insieme',v.partner);if(v.partner.tp.filter(z=>/finita|lasciati/.test(z.t)).length!==1)__no('tornati insieme','manca quando vi siete lasciati')}else __no('ex','non torna')}}
 // gli studi: duecento persone dai 18 ai 30 anni
 const fine={};let lunghi=0;for(let i=0;i<200;i++){const g=i%2?'f':'m',o={n:'N'+i,c:'C'+i*7,g,job:g==='f'?'studentessa':'studente',tp:[]};S.msgs=[];let prima=null;for(let e=18;e<=30;e++)for(let w=0;w<4;w++){const z=o.job;o.job=pgJobA(o.job,e,g);stStudi(o,e,1);if(prima==null&&e>18&&!/^student/.test(o.job))prima=e;if(prima!=null&&/^student/.test(o.job))__no('studi',o.n+' torna a studiare a '+e+': '+z)}if(prima==null)lunghi++;fine[prima]=(fine[prima]||0)+1;if(S.msgs.length!==1)__no('studi','messaggi '+S.msgs.length);if(!/student|^$/.test(o.job)&&o.tp.length!==1)__no('studi','ricordo '+o.tp.length)}
 if(lunghi)__no('studi','studenti a vita '+lunghi);__p(JSON.stringify(S.msgs[0]&&[S.msgs[0].title,S.msgs[0].body]));
 return 'finiscono a '+JSON.stringify(fine)})()`));}
console.log('problemi '+bad.length+' | console.error '+errsC.length);[...new Set(bad.concat(errsC))].slice(0,15).forEach(x=>console.log('  '+x));process.exitCode=bad.length||errsC.length?1:0;
