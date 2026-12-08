// Item 79: Encaixe de fabrica acha tambem os implementos ativos (caso real: MEC-0008 U801-K, busca "RHD"); sigla do Rompedor hidraulico RH -> RHD.
// Uso: node item79.js [frota.html] [largura]  (padrao /home/claude/frota.html, 390)
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
html=html.replace('const OS_ON=true;','window.__T=()=>({S,formStock,eqSig,KIT_TAB,closeSheet});const OS_ON=true;');
const seed={
 'equipamentos/EH-03':{codigo:'EH-03',tipo:'Escavadeira hidraulica',marca:'CAT',modelo:'320',status:'ativo',intervaloPrev:250,horimetro:3400,horimetroData:'2026-12-07',itens:[]},
 'equipamentos/RHD':{codigo:'RHD',tipo:'Rompedor hidraulico',desc:'Rompedor',marca:'Furukawa',modelo:'HB20G',serie:'FX123',status:'ativo',aplicadoEm:'EH-03',aplicHist:[]},
 'equipamentos/RHD-02':{codigo:'RHD-02',tipo:'Rompedor hidraulico',marca:'Furukawa',modelo:'HB30G',serie:'FX999',status:'inativo',aplicHist:[]},
 'estoque/MEC8':{ref:'U801-K',alm:'MEC-0008',desc:'Ponteira U801-K',marca:'X',tipo:'outro',un:'un',minimo:0,qtd:2,encaixe:[]},
 'estoque/MEC9':{ref:'U802',alm:'MEC-0009',desc:'Bucha U802',marca:'X',tipo:'outro',un:'un',minimo:0,qtd:2,encaixe:['RHD','EH-03']}};
const page=(eu,sd)=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(sd||seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
const ADM={uid:'adm',papel:'admin',nome:'Mario'};
let nok=0,nfa=0;const R=(k,v,ok)=>{if(ok===undefined)ok=!!v;else if(typeof ok!=='boolean')ok=v===ok;else if(typeof v==='boolean')ok=v===ok;ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(72),typeof v==='string'?v:JSON.stringify(v))};
const OUT='/tmp/t79';fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const ctx=await b.newContext({viewport:{width:WD,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(ADM)}));await p.goto('http://app.test/');await p.waitForTimeout(1800);
// (2) sigla
R('Sigla do Rompedor hidraulico = RHD',await p.evaluate(()=>__T().eqSig({tipo:'Rompedor hidraulico'})),'RHD');
R('KIT_TAB sem RH',await p.evaluate(()=>!__T().KIT_TAB.some(k=>k.s==='RH')));
R('Outras siglas iguais',await p.evaluate(()=>__T().KIT_TAB.map(k=>k.s).join(',')),'RE,TE,MN,RC,EH,RHD,PC,MT,CB,CP,CL');
// (1) busca do Encaixe de fabrica
await p.evaluate(()=>__T().formStock('MEC8'));await p.waitForTimeout(500);
const busca=async q=>{await p.fill('#s-encq',q);await p.waitForTimeout(250);return p.evaluate(()=>[...document.querySelectorAll('#s-encr [data-encadd]')].map(b=>b.dataset.encadd+'|'+b.querySelector('.tq-m').textContent))};
let h=await busca('RHD');R('Busca "RHD" acha o rompedor ativo (TAG + marca/modelo)',h,JSON.stringify(h)==='["RHD|Furukawa HB20G"]');
R('Rompedor inativo (RHD-02) nao aparece',!h.some(x=>x.startsWith('RHD-02')));
h=await busca('HB20');R('Busca pelo modelo acha o rompedor',h.map(x=>x.split('|')[0]),JSON.stringify(h.map(x=>x.split('|')[0]))==='["RHD"]');
h=await busca('FX123');R('Busca pelo no de serie acha o rompedor',h.map(x=>x.split('|')[0]),JSON.stringify(h.map(x=>x.split('|')[0]))==='["RHD"]');
h=await busca('EH');R('Equipamento comum continua aparecendo',h.map(x=>x.split('|')[0]).includes('EH-03'));
await busca('RHD');await p.click('#s-encr [data-encadd="RHD"]');await p.waitForTimeout(200);
R('Adicionado na lista do encaixe',await p.evaluate(()=>[...document.querySelectorAll('#s-enc .tq-c')].map(x=>x.textContent).join(',')),'RHD');
await p.screenshot({path:OUT+'/encaixe-'+WD+'.png'});
await p.evaluate(()=>document.querySelector('#fs').requestSubmit());await p.waitForTimeout(800);
R('Salvo: encaixe do MEC-0008 = [RHD]',await p.evaluate(async()=>{const d=await window.__db.doc('estoque/MEC8').get();return JSON.stringify(d.data().encaixe)}),'["RHD"]');
// encaixe ja gravado com implemento continua aparecendo
await p.evaluate(()=>{__T().closeSheet();__T().formStock('MEC9')});await p.waitForTimeout(500);
R('Encaixe ja gravado (RHD, EH-03) aparece',await p.evaluate(()=>[...document.querySelectorAll('#s-enc .tq-c')].map(x=>x.textContent).join(',')),'RHD,EH-03');
const larg=await p.evaluate(()=>[...document.querySelectorAll('.sheet *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>innerWidth+1}).length);
R('Nada passa da largura da tela ('+WD+' px)',larg===0);
R('Sem erros de JavaScript',errs.length===0||errs.join(' | '),true);
console.log(`\n${nok} ok, ${nfa} falha(s)`);await b.close();process.exit(nfa?1:0)})();
