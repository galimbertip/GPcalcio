/* GPverse · Novanta — cambiare squadra: i rifiuti, gli accordi a mercato chiuso e dove sta ogni società (V.0.163.0)
   Uso: node tests/passaggi.js PARTE   (1 ragazzo non confermato in Italia, 2 in Germania, 3 a stagione in corso, 4 rimedio e luoghi; si lanciano insieme)   → atteso: problemi 0 */
const fs=require('fs'),vm=require('vm');
const errsC=[]; const con={...console, error:(...a)=>errsC.push(a.join(' ').slice(0,200)), warn:(...a)=>errsC.push('warn '+a.join(' ').slice(0,200))};
const ctx={console:con,Math,Date,JSON,Object,Array,String,Number,Set,Map,localStorage:{getItem(){},setItem(){}},setTimeout:()=>0,clearTimeout:()=>0};
vm.createContext(ctx);const D=require('path').join(__dirname,'..','js')+'/';
vm.runInContext(['data.js','engine.js','db.js','market.js','events.js','cups.js','coach.js','requests.js','life.js','match2d.js','cmarket.js','wnames.js','wdata.js','abroad.js','tactics.js','condition.js','scouts.js','coachdb.js','bteams.js','growth.js','staff.js','stats.js','ds.js','people.js','world.js','nations.js','youth.js','exec.js','pres.js','agenda.js','web.js','tactix.js','biz.js','school.js','bizlife.js','staffwork.js','org.js','owner.js','media.js','nat2d.js','ynt.js','consegne.js','partitella.js','giovani.js','schemi.js','futjob.js','crescere.js','minuti.js','fnat.js','rivale.js','campo.js','trattative.js','patrimonio.js','panchine.js','comune.js','letture.js','volto.js','dati.js','hof.js','merch.js','conti.js','affetti.js','ragazzi.js','legami.js','persone.js','pesi.js','citta.js','origini.js','forza.js','tentazioni.js','momenti.js','scheda.js','gemelli.js','aspetto.js','nascita.js','radici.js','regioni.js','dove.js','passaggi.js','flow.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+
 ';var esc=typeof esc==="function"?esc:(s=>String(s));this.E={get S(){return S},get DB(){return DB},newGame,newCoachGame,newExecGame,newPresGame,startJob,execStartJob,startingClubs,joinStartingClub,advanceWeek,advanceExecWeek:typeof advanceExecWeek==="function"?advanceExecWeek:null,resolveEvent,presChoice:typeof presChoice==="function"?presChoice:null,clubsForSale,buyClub,clubValue,club,TIERS,END_WEEK};',ctx);
const E=ctx.E;
const run=f=>vm.runInContext(f,ctx), bad=[]; ctx.__no=(k,x)=>bad.push(k+': '+x);
const et=+process.argv[2]||16, nat=process.argv[3]||'GER', city=process.argv[4]||'Augsburg', p2=process.argv[5]||'ITA';
let n=0; const ok=(k,v,x)=>{n++; if(!v)bad.push(k+(x!==undefined?': '+x:''));};
const nuovo=(et,nat,city)=>{const it=nat==='ITA';E.newGame({nome:'Luca',cognome:'Rossi',piede:'destro',altezza:180,ruolo:'C',numero:10,destino:'promettente',studio:'diploma',nascita:(2026-et)+'-03-10',citta:city,casaN:it?null:nat,naz:nat,luogoN:it?null:nat,luogo:city,eta:et});const l=E.startingClubs();E.joinStartingClub(l.list[0].id,l.kind);};
const vai=w=>{let k=0;while(run('S.week')!==w&&k++<60)E.advanceWeek();};
// il ragazzo non confermato: si forza la decisione della società
const taglia=()=>{for(let i=0;i<8;i++){const r=taglia1();if(aperte().length)return r;run("{const x=orSoc().filter(z=>z.parent==null&&z.id!==S.player.clubId&&orKm(z,S.player)<40).sort((a,b)=>b.youth-a.youth)[0];moveTo(x.id,'youth')}");}};
const taglia1=()=>run(`(()=>{S.week=37;S.player.acc=null;S.msgs.forEach(m=>{if(m.type==='offer'&&m.state==='open')m.state='expired'});const o=ovr(),_y=youthStrAt;youthStrAt=function(c,a){return c.id===S.player.clubId?o+20:_y(c,a)};try{for(let i=0;i<60&&!S.cut;i++)youthConfirm()}finally{youthStrAt=_y}return S.cut&&JSON.stringify(S.cut)})()`);
const aperte=()=>run(`S.msgs.filter(m=>m.type==='offer'&&m.state==='open'&&m.offer.kind==='youth').map(m=>m.id)`);
const P=+process.argv[2]||1;
if(P<3){const [nat,city]=[['ITA','Bergamo'],['GER','Herne']][P-1];
  nuovo(14,nat,city); const c0=run('myClub().id'); taglia(); ok(nat+' non confermato',run('!!S.cut')&&aperte().length>0,run('JSON.stringify(S.cut)+orSoc().length+" "+ovr()+" "+myClub().name')); let giri=0,no=[];
  while(aperte().length&&giri++<6)for(const id of [...aperte()]){no.push(run(`S.msgs.find(m=>m.id===${id}).offer.clubId`));E.S&&run(`declineOffer(${id})`);}
  ok(nat+' resta segnato',run('S.cut&&S.cut.stay')===1,run('JSON.stringify(S.cut)')); const nomi=no.map(i=>run(`club(${i}).name`)).join(', ');
  run('{const _g=genOffers;globalThis.__g=_g;genOffers=()=>{}}'); let k=0; while(run('S.week')!==1&&k++<20)E.advanceWeek(); run('genOffers=globalThis.__g');
  ok(nat+' trasferito dopo il rifiuto',run('S.player.clubId')===c0,run('myClub()&&myClub().name')); console.log(nat+': rifiutate '+nomi+' → resta a '+run('dvTxt(myClub())')+' ('+run('dvKm(myClub())')+')');
  nuovo(14,nat,city); taglia(); if(aperte().length){const id=aperte()[0],to=run(`S.msgs.find(m=>m.id===${id}).offer.clubId`),da=run('myClub().id');run(`acceptOffer(${id})`);
    ok(nat+' trasferito prima di luglio',run('S.player.clubId')===da&&run('!!S.player.acc'));vai(43);ok(nat+' a fine giugno è ancora lì',run('S.player.clubId')===da);vai(45);ok(nat+' a luglio non si è trasferito',run('S.player.clubId')===to&&run('S.player.acc')==null,run('S.week')); console.log('   accettata a maggio → '+run(`S.msgs.find(m=>/^Accordo firmato/.test(m.title)).body`)); }
  else bad.push(nat+' nessuna proposta');
  nuovo(14,nat,city); taglia(); const t2=run('S.cut.to'); run('genOffers=()=>{}'); k=0; while(run('S.week')!==1&&k++<20)E.advanceWeek(); run('genOffers=globalThis.__g'); ok(nat+' chi non risponde va nella prima',run('S.player.clubId')===t2,run('S.player.clubId')+' '+t2);
}
// a stagione in corso
const offri=(kind,extra)=>run(`(()=>{const c=myClub(),L=orSoc().filter(z=>(c?z.tier===c.tier&&z.id!==c.id:z.tier===6)&&z.parent==null).slice(0,12);for(const x of L){const m=addMsg('Direttore sportivo — '+x.name,'Offerta di contratto: '+x.name,'x',{type:'offer',state:'open',offer:Object.assign({clubId:x.id,kind:'${kind}',years:3,salary:9000,re:1},${JSON.stringify(extra||{})}),exp:60});if(m)return [m.id,x.id]}throw Error('nessuna offerta passa: '+[L.length,S.week,c&&c.name,S.player.status,JSON.stringify(S.player.acc)])})()`);
let id,to,da;
if(P===3){nuovo(15,'ITA','Bergamo'); vai(2); [id,to]=offri('youth'); run(`acceptOffer(${id})`); ok('a mercato aperto è subito',run('S.player.clubId')===to);
vai(8); da=run('S.player.clubId'); [id,to]=offri('youth'); run(`acceptOffer(${id})`); ok('a ottobre non ci si sposta',run('S.player.clubId')===da&&run('!!S.player.acc'),run('mkSess(myClub().tier).open&&1'));
ok('con un accordo non arrivano altre offerte',run(`addMsg('X','y','z',{type:'offer',state:'open',offer:{clubId:${da},kind:'youth'}})`)===null); vai(19); ok('a gennaio (o a dicembre) sì',run('S.player.clubId')===to,run('S.week'));
nuovo(24,'ITA','Bergamo'); run(`{const p=S.player;p.status='senior';p.contract={years:2,salary:8000}}`); vai(6); vai(9); da=run('S.player.clubId'); run('S.player.loan=null'); [id,to]=offri('senior',{cc:{gol:500},fee:20000}); run(`S.stayGo=${id};acceptOffer(${id})`); ok('adulto: accordo',run('S.player.clubId')===da&&run('!!S.player.acc'),run('S.player.status')); ok('adulto: il contratto di adesso resta',run('S.player.contract&&S.player.contract.salary')===8000);
if(run('typeof cnData')==='function')console.log('contratto: '+run(`cnData().L.map(x=>x.join(' ')).join(' | ')`).replace(/<[^>]+>/g,'')); vai(19); ok('adulto: nuovo contratto',run('S.player.clubId')===to&&run('S.player.contract.salary')===9000&&run('S.player.contract.cc&&S.player.contract.cc.gol')===500,run('JSON.stringify(S.player.contract)'));
run(`{const p=S.player;p.status='free';p.clubId=null;p.contract=null;p.loan=null;S.week=33;S.msgs.forEach(m=>{if(m.state==='open')m.state='expired'})}`); [id,to]=offri('senior'); run(`acceptOffer(${id})`); ok('svincolato ad aprile aspetta luglio',run('S.player.clubId')==null&&run('!!S.player.acc')); vai(45); ok('svincolato: a luglio firma',run('S.player.clubId')===to);
}
// la partita già iniziata: trasferito nonostante il rifiuto
if(P===4){nuovo(14,'GER','Herne'); da=run('S.player.clubId'); [id,to]=offri('youth'); run(`declineOffer(${id});moveTo(${to},'youth');S.mig1630=0;S.week=10;migrate()`); let m=run(`S.msgs.find(m=>m.title==='Se vuoi, torna da noi'&&m.state==='open')`); ok('rimedio',!!m); if(m){run(`acceptOffer(${m.id})`);ok('rimedio: torna subito',run('S.player.clubId')===da);} run('S.mig1630=0;migrate()'); ok('rimedio una volta sola',run(`S.msgs.filter(m=>m.title==='Se vuoi, torna da noi').length`)===1);
// dove sta ogni squadra, e «all'estero» rispetto a dove vivi
console.log(run(`(()=>{const x=S.clubs.find(c=>/Wanne-Eickel/.test(c.name))||S.clubs.find(c=>c.nat==='GER'&&c.city==='Herne'),i=S.clubs.find(c=>!c.nat&&c.tier===0);if(dvFuori(x))__no('la Germania è estero per chi ci vive',x.name);if(!dvFuori(i))__no('l\\'Italia non è estero per chi vive in Germania',i.name);if(!dvReg(x))__no('senza regione',x.name);
 let n=0,s=0;S.clubs.forEach(c=>{const t=dvTxt(c);if(!t||/undefined|null/.test(t))__no('dove?',c.name+' '+t);n++;if(!dvReg(c)&&(!c.nat||OR_REG[c.nat]))s++});
 const e=EVENTS.find(z=>z.k==='v_trasf');V().partner={n:'Hannah',c:'Schmidt',g:'f',job:'studentessa',v:70,since:0};const b=e.b(myClub(),{cn:x.name,city:x.city,km:240,nat:dvFuori(x),dove:dvTxt(x)});if(/estero|lavora/.test(b))__no('testo di Hannah',b);
 return dvTxt(x)+' · '+dvTxt(i)+' · '+n+' società, '+s+' senza regione\\n'+b+'\\n'+jobGeo(x).reg})()`));
}
console.log('prove '+n+' | problemi '+bad.length+' | console.error '+errsC.length); [...new Set(bad.concat(errsC))].slice(0,15).forEach(x=>console.log('  '+x)); process.exitCode=bad.length||errsC.length?1:0;
