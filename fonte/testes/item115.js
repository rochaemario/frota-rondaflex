// Item 115: nome na etiqueta sem a "|" (so um espaco entre as palavras); cadastro, telas e QR iguais.
// Uso: node item115.js [frota.html] [largura]
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
html=html.replace('const OS_ON=true;','window.__T=()=>({S,NAV,openEtq,etqDados,etqLista,etqOps,etqMontar,etqPv,formMov,closeSheet,stById});const OS_ON=true;');
const I=(alm,desc,ref)=>({cat:alm.slice(0,3),alm,desc,ref,marca:'Cat',tipo:'filtro',un:'un',minimo:0,qtd:1});
const seed={'estoque/A':I('FIL-0001','FILTRO DO OLEO | MOTOR','1R-1808'),'estoque/B':I('FIL-0002','| Filtro|de ar  |  cabine |','AF25'),'estoque/C':I('FIL-0003','Filtro comum','X1'),'estoque/M':I('MAN-0001','Mangueira hidraulica | cilindro',''),
 'config/etiquetas':{itens:['A','B','C','M'].map(id=>({id,w:100,h:60,q:1}))}};
const page=`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu={uid:'adm',papel:'admin',nome:'Mario'}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,v,exp)=>{const ok=JSON.stringify(v)===JSON.stringify(exp);ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(60),JSON.stringify(v)+(ok?'':'  esperado '+JSON.stringify(exp)))};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];const ctx=await b.newContext({viewport:{width:WD,height:844},deviceScaleFactor:2});
await ctx.route('**/*',r=>r.request().url().startsWith('http://app.test')?r.fulfill({contentType:'text/html',body:page}):r.abort());const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://app.test/');await p.waitForTimeout(1500);const E=f=>p.evaluate(f);
R('Nomes na etiqueta',await E(()=>__T().etqLista().map(x=>x.d.desc).sort()),['FILTRO COMUM','FILTRO DE AR CABINE','FILTRO DO OLEO MOTOR','MANGUEIRA HIDRAULICA CILINDRO']);
R('Codigo (QR) e referencia iguais',await E(()=>{const d=__T().etqDados(__T().stById('A'));return [d.cod,d.ref]}),['FIL-0001','1R-1808']);
R('Nada com "|" no desenho impresso',await E(()=>__T().etqLista().some(x=>JSON.stringify(__T().etqOps(x,'qr')).includes('|'))),false);
await E(()=>__T().openEtq());await p.waitForTimeout(600);await E(()=>document.querySelectorAll('#sheet [aria-expanded="false"]').forEach(x=>x.click()));await p.waitForTimeout(500);
R('Nada com "|" na fila e na pre-visualizacao',await E(()=>document.querySelector('#sheet').textContent.includes('|')),false);await p.screenshot({path:`/tmp/t115-${WD}.png`});
R('Cadastro igual',await E(()=>__store['estoque/A'].desc),'FILTRO DO OLEO | MOTOR');
await E(()=>{__T().closeSheet();__T().formMov('A')});await p.waitForTimeout(400);R('Ficha do item igual',await E(()=>document.querySelector('#sheet h2').textContent.trim()),'FILTRO DO OLEO | MOTOR');
R('Sem erros de JavaScript',errs,[]);console.log(`\n${nok} ok, ${nfa} falha(s)`);await b.close();process.exit(nfa?1:0)})().catch(e=>{console.error(e);process.exit(1)});
