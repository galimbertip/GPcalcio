/* GPverse · Novanta — prova delle firme in Posta: una carriera come in audit.js, poi chi scrive senza avere un nome (V.0.146.0)
   Uso: node tests/firme.js pl_A 1.1   → atteso: «senza nome 0 | errori 0». Con TUTTE=1 stampa ogni firma. */
const FS = require('fs'), src = FS.readFileSync(__dirname + '/audit.js', 'utf8'), at = src.indexOf("const [mode,arg]=sc.split('_')");
const hook = `
vm.runInContext("var __F=[];{const _a=addMsg;addMsg=function(){const n0=S.msgId;const r=_a.apply(this,arguments);if(S.msgId!==n0){const m=S.msgs[0];__F.push([m.f0||'',m.from,m.title]);}return r;}}",ctx);
process.on('exit',()=>{const F=JSON.parse(vm.runInContext('JSON.stringify(__F)',ctx)),V=vm.runInContext('PN_VOCI',ctx),C=new Set(vm.runInContext('S.clubs.map(c=>c.name)',ctx)),seen=new Map();
  F.forEach(([f0,f,t])=>{const k=f0+' => '+f+' | '+t;seen.set(k,(seen.get(k)||0)+1);});
  const no=[...seen].filter(([k])=>{const f=k.split(' => ')[1].split(' | ')[0].replace(/^(Allenatore|Procuratore) — /,'').split(' — ')[0];return !V.test(f)&&!f.startsWith('@')&&!/[\\p{Lu}][\\p{L}\\d_'’]+ (e |(?:(?:van|von|de|den|der|del|da|di|dos|ten|ter|zu|el|al|bin) )*[\\p{Lu}][\\p{L}\\d_'’]*)/u.test(f);});
  if(process.env.TUTTE)[...seen].forEach(([k,n])=>console.log(n,k)); no.forEach(([k,n])=>console.log('SENZA NOME',n,k));
  console.log('firme',sc,'| messaggi',F.length,'| senza nome',no.length,'| errori',errsC.length,errsC.slice(0,3));});
`;
new Function('require', '__dirname', 'process', src.slice(0, at) + hook + src.slice(at))(require, __dirname, process);
