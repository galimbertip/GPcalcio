/* GPverse · Novanta — il procuratore e il mandato nel paese dove vivi (V.0.165.0)
   Uso: node tests/mandato.js PARTE   (1 e 2 in Germania, 3 in Austria, 4 in Italia, 5 rimedi, rose e filtri; si lanciano insieme)   → atteso: problemi 0 */
const fs=require('fs'),vm=require('vm');
const errsC=[]; const con={...console, error:(...a)=>errsC.push(a.join(' ').slice(0,200)), warn:(...a)=>errsC.push('warn '+a.join(' ').slice(0,200))};
const ctx={console:con,Math,Date,JSON,Object,Array,String,Number,Set,Map,localStorage:{getItem(){},setItem(){}},setTimeout:()=>0,clearTimeout:()=>0};
vm.createContext(ctx);const D=require('path').join(__dirname,'..','js')+'/';
vm.runInContext(['data.js','engine.js','db.js','market.js','events.js','cups.js','coach.js','requests.js','life.js','match2d.js','cmarket.js','wnames.js','wdata.js','abroad.js','tactics.js','condition.js','scouts.js','coachdb.js','bteams.js','growth.js','staff.js','stats.js','ds.js','people.js','world.js','nations.js','youth.js','exec.js','pres.js','agenda.js','web.js','tactix.js','biz.js','school.js','bizlife.js','staffwork.js','org.js','owner.js','media.js','nat2d.js','ynt.js','consegne.js','partitella.js','giovani.js','schemi.js','futjob.js','crescere.js','minuti.js','fnat.js','rivale.js','campo.js','trattative.js','patrimonio.js','panchine.js','comune.js','letture.js','volto.js','dati.js','hof.js','merch.js','conti.js','affetti.js','ragazzi.js','legami.js','persone.js','pesi.js','citta.js','origini.js','forza.js','tentazioni.js','momenti.js','scheda.js','gemelli.js','aspetto.js','nascita.js','radici.js','regioni.js','dove.js','passaggi.js','tessere.js','finestre.js','insieme.js','mandato.js','fiamme.js','storia.js','cerchia.js','segreto.js','flow.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+
 ';var esc=typeof esc==="function"?esc:(s=>String(s));this.E={get S(){return S},get DB(){return DB},newGame,newCoachGame,newExecGame,newPresGame,startJob,execStartJob,startingClubs,joinStartingClub,advanceWeek,advanceExecWeek:typeof advanceExecWeek==="function"?advanceExecWeek:null,resolveEvent,presChoice:typeof presChoice==="function"?presChoice:null,clubsForSale,buyClub,clubValue,club,TIERS,END_WEEK};',ctx);
const E=ctx.E;
const run=f=>vm.runInContext(f,ctx), bad=[]; ctx.__no=(k,x)=>bad.push(k+': '+x);
let n=0; const ok=(k,v,x)=>{n++; if(!v)bad.push(k+(x!==undefined?': '+x:''));};
const nuovo=(et,nat,city)=>{const it=nat==='ITA';E.newGame({nome:'Luca',cognome:'Rossi',piede:'destro',altezza:180,ruolo:'C',numero:10,destino:'promettente',studio:'diploma',nascita:(2026-et)+'-03-10',citta:city,casaN:it?null:nat,naz:nat,luogoN:it?null:nat,luogo:city,eta:et});const l=E.startingClubs();E.joinStartingClub(l.list[0].id,l.kind);};
const vai=w=>{let k=0;while(run('S.week')!==w&&k++<60)E.advanceWeek();};
run("if(typeof starStr==='undefined')starStr=x=>x+' stelle'");
// quello che si legge nel pannello del procuratore
const testo=()=>run('agPanelHTML()').replace(/<datalist[^]*?<\/datalist>/,'').replace(/<option/g,' | <option').replace(/<[^>]+>/g,' ').replace(/ +/g,' ');
const ITA=/tutta Italia|Nord Italia|Centro Italia|Sud e isole|Serie [ABCD]\b|Eccellenza|Promozione|Terza Categoria|Seconda Categoria/;
const PARTE=+process.argv[2]||1;
for(const [et,nat,city] of [[19,'GER','Potsdam'],[17,'GER','Potsdam'],[22,'AUT','Linz'],[20,'ITA','Bergamo']].slice(PARTE-1,PARTE)){
  nuovo(et,nat,city); const it=nat==='ITA', q=et+' '+nat;
  run(`{const h=V().home,L=orSoc().filter(c=>c.parent==null&&orKm(c,h)!=null).sort((a,b)=>orKm(a,h)-orKm(b,h)),c=L.find(c=>c.str<=ovr()+4&&c.str>=ovr()-6)||L[0];joinStartingClub(c.id,${et<18}?'youth':'senior');S.player.contract=${et<18}?null:{years:2,salary:9000};S.player.status=${et<18}?'youth':'senior';}`);
  const L=JSON.parse(run('JSON.stringify(agentCands())')); ok(q+': quattro procuratori',L.length===4);
  L.forEach(a=>{ok(q+': senza paese',a.nz&&a.ld===nat,JSON.stringify([a.n,a.nz,a.ld]));if(!it)ok(q+': agenzia italiana',!/Tricolore|Calcio|Porta|Fuorigioco|Panchina/.test(a.ag),a.ag);});
  if(!it)ok(q+': procuratori del posto',run(`(()=>{let k=0;for(let i=0;i<60;i++)if(agMake(20,1,'player').nz==='${nat}')k++;return k})()`)>38);
  run('hireAgent(0)'); const t=testo(); if(it)ok(q+': in Italia tutto come prima',/tutta Italia/.test(t)&&/Serie C/.test(t)); else ok(q+': testi italiani',!ITA.test(t),(ITA.exec(t)||[])[0]); ok(q+': testo rotto',!/undefined|NaN|null/.test(t));
  console.log(q+': '+t.slice(0,it?500:1500)+'\n');
  for(const w of [1,12,20,30,45]){const s=run(`(()=>{const w0=S.week;S.week=${w};try{return [0,1].map(i=>mkSessTxt(myClub().tier,myClub(),i)).join(' ')}finally{S.week=w0}})()`);if(!it)ok(q+': mercato all\'italiana',!/Serie [ABCD]\b|LND|undefined|Invalid/.test(s),s);}
  const cats=JSON.parse(run("JSON.stringify([...agCatOpts().matchAll(/value=\"([^\"]+)\"/g)].map(x=>x[1]))"));
  for(const z of Object.keys(run('agZones()')))for(const cat of [cats[0],cats[Math.min(3,cats.length-1)],'9']){
    run(`{delete S.player.mand;agStart({k:'trasf',m:'evid',z:'${z}',cat:'${cat}',naz:[],pref:[]})}`);
    const r=run(`(()=>{const M=S.player.mand,L=S.clubs.filter(c=>c.parent==null&&agCatOk(c,M)&&agZoneOk(c,M));return {n:L.length,f:L.filter(c=>(c.nat||'ITA')!=='${nat}').length,l:Math.max(-1,...L.filter(c=>c.nat==='${nat}'&&c.nat).map(c=>FXL[c.lg].lv)),t:agZonaTxt(M.z)+' · '+agCatTxt(M)}})()`);
    if(!it)ok(q+': mandato in italiano',!ITA.test(r.t),r.t); if(['any','reg'].includes(z))ok(q+': '+z+' solo nel paese',r.f===0,r.f+' fuori'); if(z==='solo'){ok(q+': solo estero',r.n===r.f);} if(z==='estero'&&cat==='9')ok(q+': estero vuoto',r.f>0&&r.n>r.f);
    if(cat==='9'&&z==='any')ok(q+': nessuna società',r.n>50,r.n); if(cat[0]==='L')ok(q+': categoria sotto il minimo',r.l<=+cat.slice(1),r.l+' '+cat);
  }
  if(!it){run("{delete S.player.mand;agStart({k:'trasf',m:'evid',z:'any',cat:'9',naz:['ITA'],pref:[]})}");ok(q+': Italia fra i paesi',run("agNats().includes('ITA')&&!agNats().includes('"+nat+"')&&agZoneOk(S.clubs.find(c=>!c.nat),S.player.mand)&&!agZoneOk(S.clubs.find(c=>c.nat==='"+nat+"'),S.player.mand)"));}
  run("{delete S.player.mand;agStart({k:'trasf',m:'evid',z:'any',cat:'9',naz:[],pref:[]})}");
  const hits=JSON.parse(run(`(()=>{const a=agentOf(),h=new Set();for(let i=0;i<25;i++){const M=S.player.mand;M.w=i;M.lastOff=i;M.hits=[];${et<18?'agTrasfYouth':'agTrasfPlayer'}(a,M,'x');M.hits.forEach(z=>h.add(club(z.id).nat||'ITA'))}return JSON.stringify([...h])})()`)); ok(q+': società sentite',(hits.length===1&&hits[0]===nat)||(!hits.length&&run("(()=>{const o=ovr();return !orSocY().some(c=>c.parent==null&&(S.player.status==='youth'?youthStrAt(c,ageFloat())<=o+9:c.str<=o+12))})()")),   /* troppo debole per chiunque nel paese: giusto che nessuno lo cerchi */
   hits.join()+' '+run("(()=>{const a=ageFloat(),y=agYouthPool(S.player.mand).map(c=>youthStrAt(c,a)).sort((x,y)=>x-y);return ['ovr',ovr(),myClub().name,youthStrAt(myClub(),a),'vivai',y.length,y[0],y[y.length-1]].join(' ')})()"));
}
if(PARTE===5){
// una partita già iniziata: il procuratore con il nome italiano diventa del posto, anche nei messaggi
nuovo(19,'GER','Potsdam'); run(`{const c=orSoc()[0];joinStartingClub(c.id,'senior');S.player.agent={n:NOMI[0]+' '+COGNOMI[0],q:11,c:7,eta:32,ag:'Tricolore Sport',sp:'top',st:'dipl',cl:[],nAss:20,rv:[{s:4,t:'x',by:'Jacopo B.'}]};addMsg('Procuratore — '+S.player.agent.n,'Resoconto','Ciao, sono '+S.player.agent.n);S.mig1650=0;migrate();}`);
const a=run('S.player.agent'); ok('rimedio',a.nz==='GER'&&a.q===11&&a.ag!=='Tricolore Sport'&&!run("S.msgs.some(m=>JSON.stringify(m).includes(NOMI[0]+' '+COGNOMI[0]))"),JSON.stringify(a)); console.log('rimedio: '+a.n+', '+a.ag+', '+run('agDove(S.player.agent)')+', '+a.rv[0].by);
// arrivare in una squadra «solo risultati», in una partita vecchia senza la scelta dei campionati: i compagni ci sono subito
for(const [nat,city] of [['GER','Potsdam'],['ITA','Bergamo']]){ nuovo(19,nat,city); run(`{const L=orSoc().filter(c=>c.parent==null),a=L.find(c=>c.str<60&&c.tier<=2)||L[0];joinStartingClub(a.id,'senior');S.player.contract={years:1,salary:9000};delete S.lg;const d=orSoc().filter(c=>c.parent==null&&lgDeep(c)&&!rosterOf(c.id).length)[3];globalThis.D=d.id;}`);
  ok(nat+': squadra senza rosa prima',run('rosterOf(D).length')===0); run("moveTo(D,'senior',{years:1,salary:9000});ensureRosters()"); const q=run("JSON.stringify([rosterOf(D).length,S.rosters.S.list.length,compOfClub(D).teams.filter(t=>typeof t==='number'&&rosterOf(t).length<14).length,mates().filter(x=>!x.me).length])"); ok(nat+': rosa vuota',JSON.parse(q)[0]>=18&&JSON.parse(q)[1]>=18&&JSON.parse(q)[2]===0,q); console.log(nat+' rosa/lista/avversari senza rosa/compagni '+q);
  // il salvataggio com'è oggi: sei già lì e la rosa è vuota (o c'è un giocatore solo)
  run("{const l=rosterOf(D);l.slice(1).forEach(x=>delete DB.pl[x.id]);DB._idx=null;dbTouch();S.rosters={};}"); E.advanceWeek(); ok(nat+': rosa vuota dopo una settimana',run('rosterOf(D).length')>=18,run('rosterOf(D).length')); if(nat==='GER')ok('nomi del posto',run("rosterOf(D).filter(x=>x.naz).length")>=16);
}
nuovo(19,'GER','Potsdam');
// allenatore e dirigente che abitano fuori: filtri dei posti e ricerche
run("S.coach=S.coach||{};S.coach.job=null");
{const h=run("jobFiltHTML({},1,2)"); ok('filtri dei posti',!/Nord Italia|Lombardia/.test(h)&&/Solo Germania/.test(h)&&/Brandeburgo/.test(h),h.replace(/<[^>]+>/g,' ').slice(0,300));
 const r=run("(()=>{const L=S.clubs.filter(c=>jobOk(c,{z:'Brandeburgo'}));return [L.length,L.filter(c=>c.nat!=='GER').length]})()"); ok('regione',r[0]>0&&r[1]===0,r.join());}
run("S.coach.job={clubId:S.clubs.find(c=>c.nat==='GER').id}"); ok('osservatori',run("Object.values(cmZones()).join()")==='Germania, tutto il paese,estero'&&run("cmZone(S.clubs.find(c=>!c.nat))")==='est'&&run("cmZoneN('nord')")==='Germania, tutto il paese');
}
console.log('prove '+n+' | problemi '+bad.length+' | console.error '+errsC.length); [...new Set(bad.concat(errsC))].slice(0,14).forEach(x=>console.log('  '+x)); process.exitCode=bad.length||errsC.length?1:0;
