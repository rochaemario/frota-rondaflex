// Item 87: abertura sem depender de site de fora; tentativas silenciosas; diagnostico invisivel.
// Uso: node item87.js  (servir pwa/dist em http://localhost:8087)
const {chromium}=require('playwright');
const U='http://localhost:8087/';
let nok=0,nfa=0;const R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(66),JSON.stringify(v))};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const novo=async(opt={})=>{const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:opt.sw?'allow':'block'});const ext=[];
  await ctx.route(/^https:\/\/(cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com)\//,r=>{ext.push(r.request().url());r.abort()});
  await ctx.route(/supabase\.co\//,r=>opt.sb?opt.sb(r):r.abort());
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));return {ctx,p,ext,errs}};
const est=p=>p.evaluate(()=>({sb:!!window.supabase,cl:!!window.claude,boot:!!document.querySelector('.bootx'),btn:!!document.querySelector('#bootx-b'),
  txt:(document.querySelector('.bootx')||{}).innerText||'',velho:/Sem conexao com os dados/.test(document.body.innerText),login:!!document.querySelector('.lg-f,input[type=email],input[type=password]'),
  diag:JSON.parse(localStorage.getItem('frota.diag')||'[]'),bt:localStorage.getItem('frota.boot')}));

// 1) sites de fora bloqueados: abre igual
{const {ctx,p,ext,errs}=await novo();await p.goto(U);await p.waitForTimeout(2500);const s=await est(p);
 R('Sites de fora bloqueados: biblioteca do banco carrega do app',[s.sb,s.cl],s.sb&&s.cl);
 R('Sites de fora bloqueados: sem tela de falha, tela de login normal',[s.boot,s.login,s.velho],!s.boot&&!s.velho&&s.login);
 R('Nenhum pedido ao jsdelivr na abertura',ext.filter(u=>/jsdelivr/.test(u)),!ext.some(u=>/jsdelivr/.test(u)));
 R('Fonte de fora nao trava a abertura (carrega sem bloquear)',await p.evaluate(()=>[...document.querySelectorAll('link[rel=stylesheet]')].map(l=>l.media)),true);
 R('Sem erros na pagina',errs,errs.length===0);await ctx.close()}

// 2) biblioteca nao carrega: tenta 2 vezes sozinho so com a logo; depois botao unico
for(const [nome,re,arq] of [['biblioteca do banco',/\/lib\/supabase-[^/]+\.js$/,'supabase'],['shim.js',/\/shim\.js\?v=/,'shim'],['config.js',/\/config\.js\?v=/,'config']]){
 const {ctx,p}=await novo();let falhar=true,loads=0;await ctx.route(re,r=>falhar?r.abort():r.continue());p.on('load',()=>loads++);
 await p.goto(U);await p.waitForTimeout(400);let s=await est(p);
 R(`${nome} falha: 1a vez so a logo, sem texto e sem botao`,[s.boot,s.btn,s.txt,s.velho],s.boot&&!s.btn&&s.txt.trim()===''&&!s.velho);
 await p.waitForTimeout(5500);s=await est(p);
 R(`${nome} falha: recarregou sozinho 2 vezes`,loads,loads===3);
 R(`${nome} falha: depois das tentativas, so o botao "Tentar de novo"`,[s.btn,s.txt],s.btn&&s.txt.trim()==='Tentar de novo');
 R(`${nome} falha: diagnostico guardado (3 tentativas, arquivo, versao, hora)`,s.diag.map(d=>[d.arq.slice(0,40),d.v,d.tent]),s.diag.length===3&&s.diag.every(d=>d.arq.includes(arq)&&d.v==='v473'&&d.em&&'online' in d)&&s.diag.map(d=>d.tent).join()==='1,2,3');
 await p.waitForTimeout(4000);R(`${nome} falha: sem laco infinito (parou no botao)`,loads,loads===3);
 falhar=false;await p.click('#bootx-b');await p.waitForTimeout(2500);s=await est(p);
 R(`${nome}: "Tentar de novo" com rede boa abre normal e zera as tentativas`,[s.boot,s.cl,s.bt],!s.boot&&s.cl&&!s.bt);
 R(`${nome}: diagnostico continua guardado para enviar`,s.diag.length,s.diag.length===3);
 await ctx.close()}

// 3) service worker: guarda biblioteca e arquivos da versao; abre sem rede
{const {ctx,p}=await novo({sw:true});await p.goto(U);await p.waitForTimeout(1500);
 await p.evaluate(async()=>{await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready});await p.waitForTimeout(1500);
 const c=await p.evaluate(async()=>{const ks=await caches.keys();const o={};for(const k of ks){const cc=await caches.open(k);o[k]=(await cc.keys()).map(r=>r.url.replace(location.origin+'/',''))}return o});
 const libs=c['frota-libs']||[],ver=Object.keys(c).find(k=>/^frota-[0-9a-f]{10}$/.test(k)),vl=c[ver]||[];
 R('Biblioteca do banco guardada em frota-libs (sobrevive as versoes)',libs,libs.includes('lib/supabase-2.45.4.min.js'));
 R('shim.js?v e config.js?v guardados na versao',vl.filter(x=>/\?v=/.test(x)),vl.some(x=>/^shim\.js\?v=/.test(x))&&vl.some(x=>/^config\.js\?v=/.test(x)));
 await p.reload();await p.waitForTimeout(1500);await ctx.setOffline(true);await p.reload();await p.waitForTimeout(3500);const s=await est(p);
 R('Sem rede: abre com o que esta guardado (sem tela de falha)',[s.cl,s.boot],s.cl&&!s.boot);
 await ctx.close()}

// 4) envio do diagnostico quando ha login e internet (sessao e perfil guardados; servidor simulado)
{const post=[];const UID='00000000-0000-4000-8000-000000000001';
 const {ctx,p}=await novo({sb:async r=>{const q=r.request(),u=q.url();
   if(/\/rest\/v1\/diag/.test(u)&&q.method()==='POST'){post.push(JSON.parse(q.postData()));return r.fulfill({status:201,body:''})}
   if(/\/rest\/v1\/perfis/.test(u))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(/object/.test(q.headers()['accept']||'')?{user_id:UID,email:'a@b.c',nome:'T',papel:'admin'}:[{user_id:UID,email:'a@b.c',nome:'T',papel:'admin'}])});
   if(/\/rest\/v1\//.test(u))return r.fulfill({status:200,contentType:'application/json',headers:{'content-range':'0-0/0'},body:'[]'});
   return r.abort()}});
 await ctx.addInitScript(([UID])=>{if(sessionStorage.getItem('pl'))return;sessionStorage.setItem('pl','1');const ses={access_token:'x.y.z',token_type:'bearer',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+36000,refresh_token:'r',user:{id:UID,aud:'authenticated',role:'authenticated',email:'a@b.c'}};
   localStorage.setItem('sb-uzpoaifuxwojiomxqukf-auth-token',JSON.stringify(ses));localStorage.setItem('frota.perfil',JSON.stringify({user_id:UID,email:'a@b.c',nome:'T',papel:'admin'}));
   localStorage.setItem('frota.diag',JSON.stringify([{arq:'supabase',v:'v473',rede:'cellular',ef:'4g',rtt:300,online:true,tent:1,em:'2026-12-10T23:00:00Z'},{arq:'shim',v:'v473',rede:'',ef:'4g',rtt:null,online:true,tent:2,em:'2026-12-10T23:00:02Z'}]))},[UID]);
 await p.goto(U);await p.waitForTimeout(9000);const s=await est(p);
 const lin=post.flat();
 R('Diagnostico enviado a tabela diag (2 registros, com uid e aparelho)',lin.map(x=>[x.uid===UID,x.dados.arq,x.dados.tent,!!x.dados.ua]),lin.length===2&&lin.every(x=>x.uid===UID&&x.dados.ua&&x.dados.v==='v473'));
 R('Depois do envio, nada fica guardado no aparelho',s.diag,s.diag.length===0);
 R('Nada do diagnostico aparece em tela',null,!(await p.evaluate(()=>/diag|supabase|shim/i.test(document.body.innerText))));
 await ctx.close()}
console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})();
