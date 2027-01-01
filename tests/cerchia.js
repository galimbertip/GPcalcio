/* GPverse · Novanta — i figli non cercati, e chi ami e i figli con i tuoi amici (V.0.169.0)
   Uso: node tests/cerchia.js [testi]   → atteso: problemi 0 (con «testi» stampa ogni situazione) */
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
for(const M in MODI){MODI[M]();ctx.__m=M;console.log(M,run(`(()=>{let n=0;const v=VF(),s0=S.season;S.week=12;
 const set=(pa,kids)=>{S.msgs=[];v.cd={};v.att=v.trying=v.adoz=v.tra=v.flt=v.avv=v.cri=v.cotta=v.ntt=null;v.cerca='f';v.trio={};v.figli=[];v.paX=null;v.persi=[];const a=ageNow();
  v.partner=pa?{n:'Hannah',g:pa==='m'?'m':'f',job:'infermiera',eta:a-4,since:bondNow()-200,v:70,conv:pa==='casa',sp:false,tp:[]}:null;
  v.ex=[{n:'Giulia',g:'f',eta:a-5,job:'avvocata',fine:bondNow()-8,dur:90,s:S.season,v:50,lg:1,tp:[]}];if(v.partner)v.partner.eta=Math.min(v.partner.eta,33);v.ex[0].eta=Math.min(v.ex[0].eta,33);
  (kids||[]).forEach(([k,e])=>v.figli.push({n:k,g:k==='Leo'?'m':'f',b:bondNow()-Math.round(52*e)-3,con:v.partner?v.partner.n:'Giulia',sta:v.partner?undefined:'me',v:70}));
  while(v.amici.length<3)v.amici.push(vaNewFriend());v.amici.forEach((x,i)=>{x.v=75;x.st=3;x.lite=null;x.chP=null;x.b=bondNow();x.eta=Math.min(a,40);x.dn=null;x.sp=false;x.fid=null;x.lontano=0;x.pl=null;x.how='amico di sempre';});lgSync();};
 const nota=(k,t)=>{if(/undefined|\\bnull\\b|NaN|\\[object|\\*|  |\\$\\{/.test(t))__no(k,t.slice(0,260));};
 const via=(k,d,i)=>{const e=EVENTS.find(z=>z.k===k);if(!spawnEvent(e,Object.assign({},d))){__no('non parte',k+' '+JSON.stringify(d));return null;}const m=S.msgs[0];n++;const r=resolveEvent(m.id,i);nota(k,[m.from,m.title,m.body].concat(m.opts,r).join(' | '));__p('\\n['+k+'] '+m.from+' · '+m.title+'\\n  '+m.body+'\\n   '+(i+1)+') '+m.opts[i]+'\\n      '+r);S.msgs.filter(z=>z!==m).forEach(z=>nota('dopo '+k,z.from+z.title+z.body));lgSync();return m;};
 const lun=w=>{S.week+=w;while(S.week>52){S.week-=52;S.season++;}};
 // l'attesa fino alla nascita, con chi non hai accanto
 const nasce=(chi)=>{for(let w=0;w<40&&v.att;w++){lun(1);S.msgs=[];vitaWeek();S.msgs.forEach(m=>{nota('attesa',m.from+' '+m.title+' '+m.body);__p('   > '+m.from+' · '+m.title+': '+m.body)});S.msgs.filter(m=>m.type==='event'&&m.state==='open').forEach(m=>{const r=resolveEvent(m.id,w%2);nota(m.ev,[m.from,m.title,m.body].concat(m.opts,r).join(' | '));__p('      '+r)});if(chi&&v.partner&&v.partner.n===chi){v.partner.v=80}}
  const f=v.figli.find(z=>z.con===chi&&z.sorK);if(v.att||!f)return __no('nascita','non è nato '+chi);if(!(v.partner&&v.partner.n===chi)&&!lgExBy(chi))__no('nascita','madre sparita '+chi);};
 for(const pa of ['casa','sola'])for(const kids of [0,1])for(const pos of [0,1])for(let i=0;i<3;i++){set(pa,kids?[['Leo',5],['Mia',9]]:0);via('ch_ritardo',{pos},i);if(!!v.att!==!!pos)__no('ritardo','attesa sbagliata');if(pos&&i===0&&!kids)nasce('Hannah');}
 for(const pa of ['casa',''])for(let i=0;i<3;i++)for(let k=0;k<4;k++){set(pa);via('ch_ex',{n:'Giulia'},i);if(!v.att||v.att.con!=='Giulia')__no('ex','attesa');if(!k)nasce('Giulia');}
 for(const pa of ['casa',''])for(let i=0;i<3;i++)for(let k=0;k<4;k++){set(pa);if(pa)v.tra={n:'Sara',g:'f',at:bondNow()-8,p:'Hannah'};via('ch_notte',{n:'Sara',eta:28,job:'grafica'},i);if(!v.att||v.att.con!=='Sara')__no('notte','attesa');if(!(v.partner&&v.partner.n==='Sara')&&!lgExBy('Sara'))__no('notte','madre sparita');if(!k)nasce('Sara');if(ffExOk(lgExBy('Sara')))__no('notte','trattata come un ex');}
 // mai quando non può essere
 {set('m');if(spawnEvent(EVENTS.find(z=>z.k==='ch_ritardo'),{}))__no('coppia','due uomini');set('casa');v.partner.eta=52;v.partner.dn=null;if(spawnEvent(EVENTS.find(z=>z.k==='ch_ritardo'),{}))__no('età','52 anni');set('casa');const _a=ageNow;ageNow=()=>17;if(spawnEvent(EVENTS.find(z=>z.k==='ch_ritardo'),{}))__no('minorenne','');ageNow=_a;set('casa',[['Leo',0.3]]);if(spawnEvent(EVENTS.find(z=>z.k==='ch_ritardo'),{}))__no('neonato','');}
 // la cerchia
 const lega=(k,p)=>v.amici.forEach(a=>{const L=affAll(),x=L.find(z=>z.id===a.id);L.filter(z=>z.ty===k).forEach(y=>{v.trio[[x.id,y.id].sort().join('|')]=p;});});
 for(const pa of ['casa',''])for(let i=0;i<3;i++){const K=[['Leo',5],['Mia',15]];
  set(pa,[['Leo',0.3]]);via('ch_pad',{},i);if(i<2){const f=v.figli[0];if(!f.pad||!f.pad.id)__no('padrino','non segnato');else{const q=v.amici.find(a=>a.id===f.pad.id);if(q){chLegami();if(affPair({id:q.id,ty:'am',o:q},{id:'K0Leo',ty:'kid',o:f})<70)__no('padrino','non affezionato');}}}
  set(pa,K);lega('kid',70);via('ch_zio',{},i);set(pa,K);lega('kid',70);via('ch_segreto',{},i);
  if(pa){set(pa,K);lega('kid',70);via('ch_tieni',{},i);for(let j=0;j<3;j++){set(pa,K);lega('pa',25);via('ch_tavola',{},i);}set(pa,K);lega('pa',80);v.ser=30;via('ch_complici',{},i%2);set(pa,K);lega('pa',80);v.ser=80;via('ch_complici',{},i%2);}}
 {set('casa',[['Leo',6]]);lega('kid',80);v.amici[0].lite=bondNow()-4;S.chW=null;chWeek();if(!S.msgs.some(m=>/non viene più/.test(m.title)))__no('lite','il figlio non chiede');S.msgs.forEach(m=>nota('lite',m.title+m.body));}
 // col tempo i legami cambiano e non sono tutti uguali
 {set('casa',[['Leo',2]]);for(let w=0;w<200;w++){lun(1);chLegami();}const q=Object.values(v.trio);if(!q.length||q.some(x=>!(x>=0&&x<=100)))__no('legami',JSON.stringify(v.trio));if(new Set(q.map(Math.round)).size<3)__no('legami','tutti uguali');__p(JSON.stringify(v.trio));}
 if(!/Con i tuoi amici/.test(chCon({ty:'pa',o:v.partner}))||!/Con i tuoi amici/.test(chCon({ty:'kid',o:v.figli[0]})))__no('scheda','amici non si vedono');nota('scheda',chCon({ty:'kid',o:v.figli[0]})+chRiga(v.amici[0]));
 // quanto spesso: dieci anni per trecento coppie
 const C={};S.season=s0;for(let g=0;g<300;g++){set('casa',[['Leo',4]]);S.season=s0;for(let w=0;w<520;w++){lun(1);v.partner.v=70;v.partner.since=bondNow()-200;v.partner.eta=30;v.partner.dn=null;v.att=null;chWeek();S.msgs.forEach(m=>{if(m.type==='event'&&m.state==='open'){C[m.ev]=(C[m.ev]||0)+1;m.state='done';}});S.msgs=[];}}S.season=s0;
 return 'situazioni '+n+' | in dieci anni: '+Object.entries(C).map(([k,x])=>k+' '+(x/300).toFixed(2)).join(', ')})()`));}
console.log('problemi '+bad.length+' | console.error '+errsC.length);[...new Set(bad.concat(errsC))].slice(0,15).forEach(x=>console.log('  '+x));process.exitCode=bad.length||errsC.length?1:0;
