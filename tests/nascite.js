/* GPverse · Novanta — data e luogo di nascita: anagrafe intera, salvataggio di prima e di adesso, famiglia e amici per alcuni anni (V.0.161.0)
   Uso: node tests/nascite.js [ETÀ] [PAESE CITTÀ]   → atteso: problemi 0 */
const fs=require('fs'),vm=require('vm');
const errsC=[]; const con={...console, error:(...a)=>errsC.push(a.join(' ').slice(0,200)), warn:(...a)=>errsC.push('warn '+a.join(' ').slice(0,200))};
const ctx={console:con,Math,Date,JSON,Object,Array,String,Number,Set,Map,localStorage:{getItem(){},setItem(){}},setTimeout:()=>0,clearTimeout:()=>0};
vm.createContext(ctx);const D=require('path').join(__dirname,'..','js')+'/';
vm.runInContext(['data.js','engine.js','db.js','market.js','events.js','cups.js','coach.js','requests.js','life.js','match2d.js','cmarket.js','wnames.js','wdata.js','abroad.js','tactics.js','condition.js','scouts.js','coachdb.js','bteams.js','growth.js','staff.js','stats.js','ds.js','people.js','world.js','nations.js','youth.js','exec.js','pres.js','agenda.js','web.js','tactix.js','biz.js','school.js','bizlife.js','staffwork.js','org.js','owner.js','media.js','nat2d.js','ynt.js','consegne.js','partitella.js','giovani.js','schemi.js','futjob.js','crescere.js','minuti.js','fnat.js','rivale.js','campo.js','trattative.js','patrimonio.js','panchine.js','comune.js','letture.js','volto.js','dati.js','hof.js','merch.js','conti.js','affetti.js','ragazzi.js','legami.js','persone.js','pesi.js','citta.js','origini.js','forza.js','tentazioni.js','momenti.js','scheda.js','gemelli.js','aspetto.js','nascita.js','radici.js','regioni.js','dove.js','passaggi.js','tessere.js','finestre.js','insieme.js','mandato.js','fiamme.js','storia.js','cerchia.js','segreto.js','flow.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+
 ';var esc=typeof esc==="function"?esc:(s=>String(s));this.E={get S(){return S},get DB(){return DB},newGame,newCoachGame,newExecGame,newPresGame,startJob,execStartJob,startingClubs,joinStartingClub,advanceWeek,advanceExecWeek:typeof advanceExecWeek==="function"?advanceExecWeek:null,resolveEvent,presChoice:typeof presChoice==="function"?presChoice:null,clubsForSale,buyClub,clubValue,club,TIERS,END_WEEK};',ctx);
const E=ctx.E, ET=+process.argv[2]||9;
const run=f=>vm.runInContext(f,ctx), bad=[], no=(k,x)=>bad.push(k+': '+x), nat=process.argv[3]||'ITA', city=process.argv[4]||'Bergamo';
E.newGame({nome:'Mario',cognome:'Rossi',piede:'destro',altezza:180,ruolo:'C',numero:10,destino:'casuale',studio:'diploma',nascita:(2026-ET)+'-03-10',citta:city,casaN:nat,naz:nat,luogoN:nat,luogo:city,eta:ET});
const s0=E.startingClubs(); if(s0.list[0]) E.joinStartingClub(s0.list[0].id,s0.kind);
ctx.__no=no;
// 1) anagrafe: completare non cambia l'età, le righe tornano uguali, quelle di prima si leggono
console.log(run(`(()=>{const P=Object.values(DB.pl),C=Object.values(DB.co),e0=P.map(plEta),c0=C.map(z=>Math.floor(ageAtNato(z.nato)+1e-6)),t=Date.now(),vecchia=JSON.stringify([P[5].id,P[5].nome,P[5].cognome,P[5].ruolo,P[5].lato,Math.round(P[5].nato*100)]);
 P.forEach(nsFill);C.forEach(nsFill);const ms=Date.now()-t;let d=0;P.forEach((x,i)=>{if(Math.abs(plEta(x)-e0[i])>0)d++;if(!x.lu||!(x.dn>10000&&x.dn<60000))__no('giocatore senza dati',x.id);if(/undefined|null|NaN/.test(nsTxt(x)))__no('testo',nsTxt(x));if(Math.abs(ageAtNato(x.nato)-plEta(x)-0.5)>0.53)__no('nato e dn diversi',x.id+' '+x.nato+' '+nsTxt(x)+' '+plEta(x));});
 if(d>P.length*0.03)__no('età cambiate',d);C.forEach((z,i)=>{if(nsEta(z.dn)!==c0[i])__no('allenatore con un\\'altra età',z.id+' '+c0[i]+' '+nsTxt(z));if(!z.lu)__no('allenatore senza luogo',z.id);});
 const m=new Set(C.map(z=>nsGiorno(z.dn))).size;if(m<300)__no('allenatori con pochi compleanni diversi',m);
 const enc=dbEncode(),D=dbDecode(enc);for(const x of P){const y=D.pl[x.id];if(!y||y.dn!==x.dn||y.lu!==x.lu||Math.abs(y.nato-x.nato)>1e-9){__no('riga diversa',x.id);break;}}for(const x of C){const y=D.co[x.id];if(!y||y.dn!==x.dn||y.lu!==x.lu){__no('riga allenatore diversa',x.id);break;}}
 const v=dbNato({},200041);if(v.nato!==2000.41||v.dn!=null)__no('riga di prima',JSON.stringify(v));
 const q=P.filter((x,i)=>i%9001===0).concat(P.filter(x=>x.naz==='SEN').slice(0,2),C.slice(0,3));return P.length+' giocatori e '+C.length+' allenatori in '+ms+' ms, età cambiate di chi compie gli anni questa settimana: '+d+', anagrafe '+enc.length+' caratteri, compressa '+lzwPack(enc).length+'\\n  '+q.map(x=>(x.name||x.nome+' '+x.cognome)+' ('+(x.cl>=0?S.clubs[x.cl].name:'—')+') '+nsTxt(x)+', '+nsEta(x.dn)).join('\\n  ');})()`));
// 2) famiglia e amici, settimana per settimana per sei anni
console.log(run(`(()=>{VF();nsSync();const pr=new Map(),out=[],bd={};let n=0;pgAll();
 for(let i=0;i<312;i++){S.week++;if(S.week>52){S.week=1;S.season++;}S.msgs=[];try{vitaWeek();}catch(e){__no('eccezione',e.message);}
  for(const p of pgAll()){const o=p.o,k=p.ty+o.n+p.g,q0=o.n+p.g+(p.ty==='fr'||p.ty==='gen'||p.ty==='kid'?p.ty:'');n++;if(o.dn==null||!o.lu){__no('persona senza dati',k);continue;}
   const e=nsEta(o.dn);if(e!==p.eta&&nsEta(o.dn-13)!==p.eta&&nsEta(o.dn+13)!==p.eta)__no('età e data',k+' '+p.eta+' '+nsTxt(o)+' '+S.season+':'+S.week);
   const q=pr.get(q0);if(q&&Math.abs(q[0]-o.dn)>8&&!o.gm)__no('data cambiata',k+' '+nsTxt(o));if(q&&p.eta<q[1])__no('ringiovanito',k);pr.set(q0,[o.dn,p.eta]);}
  S.msgs.forEach(m=>{if(m.ev==='va_compgen'||m.ev==='va_compl'){out.push(S.season+':'+S.week+' '+m.body.slice(0,75));const id=m.data.id;if(bd[id]&&i-bd[id]<50)__no('due compleanni',m.title);bd[id]=i;}if(m.state==='open')try{resolveEvent(m.id,0)}catch(e){__no('evento',m.ev+' '+e.message)}});}
 return n+' controlli su persone; '+pgAll().slice(0,7).map(p=>p.leg+' '+p.n+' '+p.eta+': '+nsTxt(p.o)).join(' | ')+'\\n  '+out.slice(0,8).join('\\n  ');})()`));
console.log('problemi '+bad.length+' | console.error '+errsC.length); [...new Set(bad)].slice(0,15).forEach(x=>console.log('  '+x)); [...new Set(errsC)].slice(0,5).forEach(x=>console.log('  '+x)); process.exitCode=bad.length||errsC.length?1:0;
