// Item 87b: versao nova publicada e rede cai na abertura (shim.js?v novo falha 1 vez): abre sozinho na tentativa seguinte.
const {chromium}=require('playwright');const {execSync}=require('child_process');
const U='http://localhost:8087/';let nok=0,nfa=0;const R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(66),JSON.stringify(v))};
(async()=>{execSync('cd /home/claude/pwa && FROTA_V=v473 python3 build.py');
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const ctx=await b.newContext({viewport:{width:390,height:844}});
await ctx.route(/^https:\/\//,r=>r.abort());const p=await ctx.newPage();let loads=0;p.on('load',()=>loads++);
await p.goto(U);await p.evaluate(async()=>{await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready});await p.reload();await p.waitForTimeout(1500);
const v1=await p.evaluate(()=>[...document.scripts].map(s=>s.src).find(s=>/shim\.js\?v=/.test(s)));
execSync('cd /home/claude/pwa && FROTA_V=v474 python3 build.py');
let n=0;await ctx.route(/\/shim\.js\?v=/,r=>{if(r.request().url()!==v1&&n++===0)return r.abort();return r.continue()});
loads=0;await p.reload();await p.waitForTimeout(9000);
const s=await p.evaluate(()=>({cl:!!window.claude,boot:!!document.querySelector('.bootx'),v:window.__APPV,d:JSON.parse(localStorage.getItem('frota.diag')||'[]').map(x=>[x.arq,x.v])}));
R('Versao nova + shim.js falha 1 vez: abriu sozinho, sem botao',[s.cl,s.boot,s.v,loads],s.cl&&!s.boot&&s.v==='v474');
R('Diagnostico guardou a falha da abertura',s.d,s.d.length===1&&/shim/.test(s.d[0][0]));
console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})();
