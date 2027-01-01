/* GPverse · Novanta — le date di mercato di ogni paese (V.0.170.0)
   Uso: node tests/finestre.js [testi]   → atteso: problemi 0 */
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
MODI.pl();
console.log(run(`(()=>{let n=0;const s0=S.season,ok=(k,v,x)=>{n++;if(!v)__no(k,x);},aperte={};
 const paesi=FX.map(f=>f.nat).filter(z=>z!=='ITA');for(const nat of paesi)if(!FN_WIN[nat]&&nat!=='KOS')__no('senza date',nat);
 // settimana per settimana: aperto solo fra le date, chiuso fuori, e tutte e due le finestre si incontrano
 for(const nat of paesi)for(const tier of [0,5]){const w=fnDate(nat,tier>2),vis={};for(S.week=1;S.week<=52;S.week++){const s=mkSess({nat,tier}),a=curDate(),b=new Date(a);b.setDate(b.getDate()+6);
   const in1=(d,e)=>[a,b].some(z=>{const k=z.getMonth()*100+z.getDate(),p=(d[0]-1)*100+d[1],q=(e[0]-1)*100+e[1];return p<=q?k>=p&&k<=q:k>=p||k<=q;});
   ok('aperta',!!s.open===(in1(w[0],w[1])||in1(w[2],w[3]))||w[1][0]===w[0][0],nat+tier+' sett. '+S.week);if(s.open)vis[s.open.k]=(vis[s.open.k]||0)+1;ok('riapre',s.next&&s.next.a>b,nat+S.week);
   ok('testo',!/undefined|NaN|null/.test(mkSessTxt(tier,{nat,tier})),nat);}
  ok('due finestre',vis.est&&vis.inv,nat+tier+JSON.stringify(vis));if(tier===0)aperte[nat]=vis.est+'+'+vis.inv;}
 // l'Italia
 S.week=18;ok('Italia dal 28 dicembre',!!mkSess(0).open,1);S.week=24;ok('Italia chiusa a febbraio',!mkSess(0).open,1);S.week=15;ok('dilettanti italiani a dicembre',!!mkSess(5).open&&!mkSess(0).open,1);
 // la stessa categoria, due paesi: una data diversa (e la cache non li confonde)
 S.week=25;ok('febbraio',!mkSess(0).open&&mkSess({nat:'POL',tier:0}).open&&!mkSess({nat:'ENG',tier:0}).open&&mkSess({nat:'UKR',tier:0}).open,'POL, ENG, UKR');ok('qualcuno',fnQualcuno(),25);S.week=38;ok('a maggio nessuno',!fnQualcuno(),38);
 // il mercato delle altre squadre segue le date
 const per=()=>{const p0={},C={};for(const k in DB.pl)p0[k]=DB.pl[k].cl;genAll(dbMarketG());for(const k in DB.pl){const x=DB.pl[k];if(x.cl===p0[k]||x.cl<0||!(p0[k]>=0))continue;const c=S.clubs[x.cl];if(c.parent!=null||S.clubs[p0[k]].parent!=null)continue;C[c.nat||'ITA']=(C[c.nat||'ITA']||0)+1;ok('acquisto a mercato chiuso',mkSess(c).open,S.week+' '+c.name);}return C;};
 const gen={};for(S.week=18;S.week<=23;S.week++){const q=per();for(const k in q)gen[k]=(gen[k]||0)+q[k];}const feb={};for(const w of [24,25,26,24,25,26]){S.week=w;const q=per();for(const k in q)feb[k]=(feb[k]||0)+q[k];}S.week=46;const t0=Date.now(),lug=per(),ms=Date.now()-t0;ok('a febbraio niente Italia',!feb.ITA&&Object.keys(feb).length>0,JSON.stringify(feb));ok('a luglio si compra',lug.ITA>0&&lug.ENG>0,JSON.stringify(lug));
 // calciatore: un'offerta accettata in febbraio vale subito dove è aperto, altrimenti aspetta
 S.week=26;const P=S.clubs.find(c=>c.nat==='POL'&&c.tier===0)||S.clubs.find(c=>c.nat==='POL'),I=S.clubs.find(c=>c.nat==='ENG');ok('subito in Polonia',!trfWait({clubId:P.id},P),P.name);ok('in Inghilterra si aspetta',!!trfWait({clubId:I.id},I),I.name);
 for(const nat of ['ITA','ENG','TUR','IRL'])__p(nat+': '+fnTxt(nat));
 return 'controlli '+n+' | settimane aperte '+Object.entries(aperte).slice(0,12).map(x=>x.join(' ')).join(', ')+' | gennaio '+JSON.stringify(gen)+' | febbraio '+JSON.stringify(feb)+' | luglio '+JSON.stringify(lug)+' in '+ms+' ms';})()`));
console.log('problemi '+bad.length+' | console.error '+errsC.length);[...new Set(bad.concat(errsC))].slice(0,15).forEach(x=>console.log('  '+x));process.exitCode=bad.length||errsC.length?1:0;
