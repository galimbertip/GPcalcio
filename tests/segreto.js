/* GPverse · Novanta — la relazione segreta: la scheda in Vita, i pulsanti, i rischi e come va a finire (V.0.170.0)
   Uso: node tests/segreto.js [testi]   → atteso: problemi 0 */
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
run('uiBar=(x)=>"["+x+"]";uiIcon=()=>""');
for(const M in MODI){MODI[M]();ctx.__m=M;console.log(M,run(`(()=>{let n=0;const v=VF();S.week=12;
 const ok=(k,z,x)=>{n++;if(!z)__no(k,x);},nota=(k,t)=>{n++;if(/undefined|\\bnull\\b|NaN|\\[object|  |\\$\\{|\\bgli chiam/.test(t))__no(k,String(t).slice(0,260));__p('['+k+'] '+t);};
 const _sl=sgLei;let LE=null;sgLei=t=>{if(LE&&!t.le)t.le=JSON.parse(JSON.stringify(LE));return _sl(t);};LE={s:'si',k:[]};
 const set=(pg,ex,vv)=>{S.msgs=[];v.cd={};v.tra=v.flt=v.avv=v.cri=v.cotta=v.dopo=v.att=null;v.cerca=pg;v.metN=[];v.figli=[];S.sgW=null;const a=ageNow();S.player.money=5000;
  v.partner={n:pg==='f'?'Hannah':'Stefano',g:pg,job:'avvocato',eta:a-2,since:bondNow()-200,v:vv||70,conv:true,sp:true,tp:[]};
  v.ex=ex?[{n:pg==='f'?'Giulia':'Andrea',g:pg,eta:a-5,job:'avvocato',fine:bondNow()-210,dur:90,s:S.season-5,v:45,lg:1,why:'',tp:[]}]:[];v.paX=null;lgSync();return ex?{n:v.ex[0].n,g:pg}:{n:pg==='f'?'Sara':'Marco',g:pg,eta:a-3,job:'grafica'};};
 for(const pg of ['f','m'])for(const ex of [0,1]){let d=set(pg,ex);ok('niente scheda',sgHTML()==='');
  // messaggi
  v.flt=Object.assign({at:bondNow()-4},d);let h=sgHTML();ok('scheda messaggi',/Messaggi di nascosto/.test(h)&&h.includes(d.n));nota('html',h.replace(/<[^>]+>/g,' ').replace(/ +/g,' '));nota('scrivi',sgDo('scrivi'));ok('una volta a settimana',/questa settimana/.test(sgDo('scrivi')));ok('non da qui',sgDo('vedi')==='');
  const q=v.flt.v;ok('in Posta',sgPasso('incontro')===1&&S.msgs[0].ev==='tn_chat2');const r0=resolveEvent(S.msgs[0].id,0);nota('ci vado',r0);ok('la stessa persona',v.tra&&v.tra.v===q&&v.tra.eta!=null&&v.tra.job&&v.tra.tp.length>=2,JSON.stringify(v.tra));ok('scheda relazione',/Una relazione segreta/.test(vitaPage()));
  for(const k in SG_ACT){if(k==='scrivi')v.tra.cd={};const t0=v.tra.v,r=sgDo(k);nota(k,r);ok('effetto '+k,v.tra.v!==t0,r);ok('attesa '+k,/troppo poco|questa settimana/.test(sgDo(k)));}
  S.player.money=10;v.tra.cd={};ok('senza soldi',/soldi/.test(sgDo('vedi')));S.player.money=5000;nota('html',sgHTML().replace(/<[^>]+>/g,' ').replace(/ +/g,' '));
  // gli eventi, tutte le risposte
  for(const k of ['sg_chiama','sg_sospetto'])for(let j=0;j<12;j++){d=set(pg,ex);tnTra(d);v.tra.r=j*8;if(!vitaSpawn(k,{})){__no('non parte',k);continue;}const m=S.msgs[0];nota(k,m.title+' | '+m.body+' | '+m.opts.join(' / ')+' → '+resolveEvent(m.id,j%3));}
  // scegliere, chiudere, dire la verità
  for(let j=0;j<8;j++){d=set(pg,ex);tnTra(d);sgT().v=75;ok('scelta',sgPasso('scegli')===1&&/Adesso si decide/.test(S.msgs[0].title));const pn=v.partner.n;nota('scelta',S.msgs[0].body+' → '+resolveEvent(S.msgs[0].id,0));ok('la persona giusta',v.partner&&v.partner.n===d.n&&v.partner.v===75&&!v.tra&&!v.dopo&&v.ex.some(x=>x.n===pn),JSON.stringify(v.partner));ok('ricordi in ordine',v.partner.tp.every((x,i,l)=>!i||l[i-1].q||x.s==null||l[i-1].s==null||x.s*52+x.w>=l[i-1].s*52+l[i-1].w),JSON.stringify(v.partner.tp));
   d=set(pg,ex);tnTra(d);nota('chiudi',sgPasso('chiudi'));ok('resta il segreto',v.tra&&(v.tra.fin&&!v.tra.pub||v.tra.det&&v.tra.st)&&/Un (?:segreto che resta|a relazione)|Una relazione|Un segreto che resta/.test(sgHTML()),JSON.stringify(v.tra));nota('html',sgHTML().replace(/<[^>]+>/g,' ').replace(/ +/g,' '));nota('dillo',sgPasso('dillo'));ok('detto',!v.tra);}
  // una notte sola
  d=set(pg,ex);v.tra={n:d.n,g:d.g,at:bondNow(),p:v.partner.n};ok('notte',/nessuno sa/.test(sgHTML()));nota('inizia',sgPasso('inizia'));ok('ora è una storia',v.tra.st===1);
  // la storia ufficiale finisce: chi aspettava si fa avanti
  for(const i of [0,1]){d=set(pg,ex);tnTra(d);sgT().v=66;lgBreak('fin');ok('ti aspetta',v.dopo&&v.dopo.n===d.n);v.dopo.q-=3;ok('si fa avanti',vitaSpawn('sg_liberi',{}));nota('liberi',S.msgs[0].body+' → '+resolveEvent(S.msgs[0].id,i));ok('esito',i?!v.partner:v.partner&&v.partner.n===d.n,JSON.stringify(v.partner));ok('chiuso',!v.dopo);}}
 // la vita di chi frequenti: single, in coppia, sposata, separata, con o senza figli, detto o taciuto
 const bn=bondNow(),K=[{n:'Nina',g:'f',b:bn-52*6},{n:'Elia',g:'m',b:bn-52*3}];
 for(const pg of ['f','m'])for(const s of ['cop','spo','sep','si'])for(const k of [0,1,2])for(const h of (s==='cop'||s==='spo')?[0,1]:[0]){LE={s,k:K.slice(0,k)};if(s==='cop'||s==='spo'){LE.n=pg==='f'?'Davide':'Marta';LE.g=pg==='f'?'m':'f';if(h)LE.h=1;}
  let d=set(pg,0);tnTra(d);const H=sgHTML().replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ');nota('vita',H);ok('situazione',h?/dice di essere single/.test(H)&&!/Nina/.test(H):s==='si'?/single/.test(H):s==='sep'?/separat/.test(H):H.includes(LE.n),H);if(k&&!h)ok('figli',/Nina, 6 anni/.test(H),H);
  const imp=s==='cop'||s==='spo',go=(e,q,f)=>{for(let j=0;j<q;j++){d=set(pg,0);tnTra(d);sgT().v=f||70;if(!vitaSpawn(e,e==='ff_scelta'?{io:j%2}:{})){__no('non parte '+e,s+k+h);return;}const m=S.msgs[0],i=e==='ff_scelta'?0:j%3,r=resolveEvent(m.id,i);nota(e,m.title+' | '+m.body+' → '+r);S.msgs.filter(z=>z!==m).forEach(z=>nota('dopo',z.title+' '+z.body));
    if(e==='ff_scelta'||(e==='sg_lascia'&&i===2)){if(v.partner){ok('ora sta con te',v.partner.n===d.n&&!v.tra&&!v.dopo,JSON.stringify(v.partner));const f2=mmFgOf(v.partner);ok('porta i figli',k?f2&&(k<2||f2.f2):!f2,s+k);nota('riga',tnRowHTML().replace(/<[^>]+>/g,' ').replace(/ +/g,' '));v.fgm={};C2.si++;}else{ok('solo se era impegnata',imp&&!v.tra&&!v.dopo);C2.no++;}}}};
  const C2={si:0,no:0};go('ff_scelta',12,40);if(imp)ok('a volte non viene',C2.no>0&&C2.si>0,JSON.stringify(C2));else ok('libera: viene sempre',!C2.no);go('sg_chiama',6);
  if(h)go('sg_scopre',3);else if(imp){go('sg_altro',12);go('sg_lascia',3);d=set(pg,0);tnTra(d);sgT();v.tra.alt=v.tra.pub=1;vitaSpawn('lg_scop',{});nota('scop',S.msgs[0].body);}
  for(const q of [45,80]){d=set(pg,0);tnTra(d);sgT().v=q;lgBreak('fin');S.msgs.forEach(z=>nota('fine',z.title+' '+z.body));ok('si fa avanti solo se libera',!!v.dopo===(!imp||q===80),s+q);if(v.dopo){v.dopo.q-=3;vitaSpawn('sg_liberi',{});nota('liberi',S.msgs[0].body+' → '+resolveEvent(S.msgs[0].id,0));v.fgm={};}}}
 // chi si incontra davvero: quante persone libere, quanti figli, mai più figli che anni
 LE=null;const Q={};for(let i=0;i<600;i++){const d=set('f',0);d.eta=20+i%35;tnTra(d);const L=sgT().le;Q[L.s]=(Q[L.s]||0)+1;if(L.k.length)Q.figli=(Q.figli||0)+1;if(L.h)Q.taciuto=(Q.taciuto||0)+1;L.k.forEach(f=>ok('età dei figli',d.eta-vitaAge(f.b)>=20,d.eta+' '+vitaAge(f.b)));ok('nomi diversi',L.n!==d.n&&L.n!==v.partner.n);}
 LE={s:'si',k:[]};
 // minorenni e single: niente
 {const d=set('f',0);v.tra={n:d.n,g:'f',at:bondNow(),p:v.partner.n};const _a=ageNow;ageNow=()=>17;ok('minorenne',sgHTML()===''&&sgDo('vedi')==='');ageNow=_a;}
 // un anno: chi la trascura la perde, chi esagera viene scoperto
 const s0=S.season,C={trascura:{},esagera:{}};for(const c in C)for(let g=0;g<80;g++){const d=set('f',0);S.season=s0;S.week=12;tnTra(d);let w=0;for(;w<52&&v.tra&&!v.tra.fin;w++){S.week++;if(S.week>52){S.week=1;S.season++;}v.partner.since=Math.min(v.partner.since,bondNow()-200);if(c==='esagera'){S.player.money=9999;for(const k of ['scrivi','vedi','regalo','notte'])sgDo(k);}S.sgW=null;sgWeek();const m=S.msgs.find(z=>z.type==='event'&&z.state==='open');if(m){C[c][m.ev]=(C[c][m.ev]||0)+1;if(m.ev==='lg_scop'){m.state='done';break;}m.state='done';}S.msgs.forEach(z=>{if(z.title==='Io mi fermo qui'&&!z.z){z.z=1;C[c].fine=(C[c].fine||0)+1;}});}C[c].sett=(C[c].sett||0)+w/80;}
 ok('chi trascura la perde',C.trascura.fine>40,JSON.stringify(C.trascura));ok('chi esagera rischia',C.esagera.lg_scop>20,JSON.stringify(C.esagera));set('f',0);
 sgLei=_sl;return 'controlli '+n+' | '+JSON.stringify(Q)+' | '+JSON.stringify(C)})()`));}
console.log('problemi '+bad.length+' | console.error '+errsC.length);[...new Set(bad.concat(errsC))].slice(0,15).forEach(x=>console.log('  '+x));process.exitCode=bad.length||errsC.length?1:0;
