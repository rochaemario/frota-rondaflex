// Item 112: celular com a v488 (que perdeu o item 87) atualiza para a versao nova e depois abre sem internet e com sites de fora bloqueados.
// Uso: node item112.js <pasta da v488> <pasta da nova> <vNNN nova>
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
let D=process.argv[2];const N=process.argv[3],V=process.argv[4];const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.png':'image/png','.webmanifest':'application/json'};
const sv=http.createServer((q,r)=>{const f=path.join(D,decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/\/$/,'/index.html'));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':T[path.extname(f)]||'text/plain','Cache-Control':'max-age=600'});r.end(fs.readFileSync(f))}).listen(8112);
let nok=0,nfa=0;const R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(66),JSON.stringify(v))};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const ctx=await b.newContext({viewport:{width:390,height:844}});let cdn=true;const ext=[];
const lib=fs.readFileSync(path.join(N,'lib/supabase-2.45.4.min.js'));
await ctx.route(/^https:\/\//,r=>{const u=r.request().url();if(/jsdelivr/.test(u)){ext.push(u);if(cdn)return r.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:lib})}return r.abort()});
let p=await ctx.newPage();const est=()=>p.evaluate(()=>({v:window.__APPV,sb:!!window.supabase,cl:!!window.claude,boot:!!document.querySelector('.bootx'),login:!!document.querySelector('.lg')}));
await p.goto('http://localhost:8112/');await p.evaluate(async()=>{await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready});await p.reload();await p.waitForTimeout(1500);
await p.evaluate(()=>localStorage.setItem('frota.cadRasc.zz','x'));let s=await est();R('celular com a v488',s,s.v==='v488'&&s.cl);
D=N;cdn=false;await p.reload();await p.waitForTimeout(6000);s=await est();R('versao nova publicada, jsdelivr fora do ar: atualiza e abre',s,s.v===V&&s.sb&&s.cl&&!s.boot);
R('guardado no celular nao foi apagado',0,await p.evaluate(()=>localStorage.getItem('frota.cadRasc.zz')==='x'));
await p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update().catch(()=>{})});await p.waitForTimeout(2500);ext.length=0;
await new Promise(r=>{sv.closeAllConnections();sv.close(r)});await p.close();p=await ctx.newPage();await p.goto('http://localhost:8112/');await p.waitForTimeout(4000);s=await est();R('depois, sem internet nenhuma: abre',s,s.v===V&&s.sb&&s.cl&&!s.boot);R('nenhum pedido ao jsdelivr',ext,ext.length===0);
console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})();
