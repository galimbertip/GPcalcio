/* GPverse · Novanta — crescere in un altro paese: distanze, nomi, amici, alloggio e notizie (V.0.162.0)
   Uso: node tests/estero.js ETÀ PAESE CITTÀ [PASSAPORTO2]   → atteso: problemi 0 */
const fs=require('fs'),vm=require('vm');
const errsC=[]; const con={...console, error:(...a)=>errsC.push(a.join(' ').slice(0,200)), warn:(...a)=>errsC.push('warn '+a.join(' ').slice(0,200))};
const ctx={console:con,Math,Date,JSON,Object,Array,String,Number,Set,Map,localStorage:{getItem(){},setItem(){}},setTimeout:()=>0,clearTimeout:()=>0};
vm.createContext(ctx);const D=require('path').join(__dirname,'..','js')+'/';
vm.runInContext(['data.js','engine.js','db.js','market.js','events.js','cups.js','coach.js','requests.js','life.js','match2d.js','cmarket.js','wnames.js','wdata.js','abroad.js','tactics.js','condition.js','scouts.js','coachdb.js','bteams.js','growth.js','staff.js','stats.js','ds.js','people.js','world.js','nations.js','youth.js','exec.js','pres.js','agenda.js','web.js','tactix.js','biz.js','school.js','bizlife.js','staffwork.js','org.js','owner.js','media.js','nat2d.js','ynt.js','consegne.js','partitella.js','giovani.js','schemi.js','futjob.js','crescere.js','minuti.js','fnat.js','rivale.js','campo.js','trattative.js','patrimonio.js','panchine.js','comune.js','letture.js','volto.js','dati.js','hof.js','merch.js','conti.js','affetti.js','ragazzi.js','legami.js','persone.js','pesi.js','citta.js','origini.js','forza.js','tentazioni.js','momenti.js','scheda.js','gemelli.js','aspetto.js','nascita.js','radici.js','regioni.js','dove.js','passaggi.js','tessere.js','finestre.js','insieme.js','mandato.js','fiamme.js','storia.js','cerchia.js','segreto.js','flow.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+
 ';var esc=typeof esc==="function"?esc:(s=>String(s));this.E={get S(){return S},get DB(){return DB},newGame,newCoachGame,newExecGame,newPresGame,startJob,execStartJob,startingClubs,joinStartingClub,advanceWeek,advanceExecWeek:typeof advanceExecWeek==="function"?advanceExecWeek:null,resolveEvent,presChoice:typeof presChoice==="function"?presChoice:null,clubsForSale,buyClub,clubValue,club,TIERS,END_WEEK};',ctx);
const E=ctx.E;
const run=f=>vm.runInContext(f,ctx), bad=[]; ctx.__no=(k,x)=>bad.push(k+': '+x);
const et=+process.argv[2]||16, nat=process.argv[3]||'GER', city=process.argv[4]||'Augsburg', p2=process.argv[5]||'ITA';
E.newGame({nome:'Luca',cognome:'Rossi',piede:'destro',altezza:180,ruolo:'C',numero:10,destino:'promettente',studio:'diploma',nascita:(2026-et)+'-03-10',citta:city,casaN:nat,naz:nat,naz2:p2,luogoN:nat,luogo:city,eta:et});
const s0=E.startingClubs(); E.joinStartingClub(s0.list[0].id,s0.kind);
console.log(run(`(()=>{const h=V().home,l=startingClubs().list;l.forEach(c=>{if(orKm(c,h)==null)__no('società senza distanza',c.name)});const m=VF().fam.gen.find(g=>g.id==='ma');if(m){pgKV(pgOf('gen',m));if(!m.cn||m.cn===m.c)__no('mamma senza cognome da nubile',m.n);}
 return 'vicine: '+l.map(c=>c.name+' '+orKm(c,h)+' km').join(', ')+'\\n'+VF().fam.gen.map(g=>pgKV(pgOf('gen',g)).map(x=>x.join(' ')).join(', ')).join('\\n');})()`));
// si va a giocare lontano
run(`{const h=V().home,c=S.clubs.filter(c=>c.nat==='${nat}'&&c.parent==null&&orKm(c,h)>150&&c.tier<=2).sort((a,b)=>a.str-b.str)[0],y=S.player.status==='youth';joinStartingClub(c.id,y?'youth':'senior');if(!y)S.player.contract={years:3,salary:40000};S.rosters={};S.mister={};ensureRosters();}`);
let home=run('myClub().id');
console.log(run(`(()=>{const z=lgCasa(),c=myClub();if(z.k==='miei'||z.city!==c.city||!z.d)__no('alloggio',JSON.stringify(z));if(vaAtHome())__no('a casa con i suoi',c.city);return c.name+', '+vitaKm(c.id)+' km → '+z.city+', '+z.t+'. '+z.d;})()`));
const news=[]; for(let i=0;i<60;i++){E.advanceWeek();if(run('!myClub()||myClub().id')!==home){run(`{S.player.clubId=${home};S.player.status=S.player.status==='free'?'senior':S.player.status;S.player.contract=S.player.contract||{years:3,salary:40000};}`);}
 E.S.msgs.filter(m=>m.type==='event'&&m.state==='open').forEach(m=>{try{E.resolveEvent(m.id,0)}catch(e){bad.push('evento '+m.ev+' '+e.message)}}); if(i%5===4)run("vaPartnerAct('esci')");
 E.S.msgs.forEach(m=>{if(!m.__v){m.__v=1;if(/^(Notizie|Federazione|Stampa)$/.test(m.f0||m.from))news.push(m.title);}});}
console.log(run(`(()=>{const a=V().amici,n=a.filter(x=>x.pl);if(!n.length)__no('nessun amico del posto',a.map(x=>x.n+' '+x.city));n.forEach(x=>{if(x.pl.city===rdQui().city&&vgFriendKm(x)>60)__no('amico del posto lontano',x.n)});
 const L=mates().filter(x=>!x.me),it=L.filter(x=>plNat(x)[0]==='ITA'),mis=myMister();if(it.length>3)__no('troppi compagni italiani',it.map(mateName));L.forEach(x=>{if(!plNat(x)[0])__no('compagno senza nazionalità',mateName(x))});
 return 'amici: '+a.map(x=>x.n+' '+x.c+' ('+pgCitta('am',x)+', '+vgFriendKm(x)+' km)').join(', ')+'\\ncompagni: '+L.slice(0,40).map(x=>mateName(x)+' '+plNat(x).filter(Boolean).join('/')).join(', ')+'\\nmister '+(mis&&mis.name+' '+mis.naz);})()`));
const ita=news.filter(t=>/Serie [A-D]\b|Verdetti di fine|Coppa Italia|Supercoppa Italiana|proprietà|riform/i.test(t)); if(ita.length)bad.push('notizie italiane: '+ita.join(', ')); console.log('notizie: '+news.join(' | '));
console.log('problemi '+bad.length+' | console.error '+errsC.length); [...new Set(bad.concat(errsC))].slice(0,12).forEach(x=>console.log('  '+x)); process.exitCode=bad.length||errsC.length?1:0;
