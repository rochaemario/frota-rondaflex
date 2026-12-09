// Item 85: registrar so pelo + e pela OS; "Equipamento novo (conta do zero)" so em + › Editar equipamento › Preventivas.
// Uso: node item85.js [frota.html] [largura]
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
html=html.replace('const OS_ON=true;','window.__T=()=>({S,render,formEq,openEq,openSemPrev,openPend});const OS_ON=true;');
const PO={pid:'e1',desc:'Filtro de oleo',espec:'',estoqueId:'FIL1',qtd:1,un:'un',ivSel:250,ultimaH:900,ultimaData:'2026-10-20'};
const seed={
 'equipamentos/EH-01':{codigo:'EH-01',tipo:'Escavadeira',status:'ativo',intervaloPrev:250,horimetro:1000,horimetroData:'2026-11-30',itens:[PO]},
 'equipamentos/CB-09':{codigo:'CB-09',tipo:'Caminhao basculante',status:'ativo',intervaloPrev:250,horimetro:100,horimetroData:'2026-11-30',itens:[{...PO,ultimaH:50,ultimaData:'2026-11-01'}]},
 'equipamentos/CB-10':{codigo:'CB-10',tipo:'Caminhao basculante',status:'ativo',intervaloPrev:'',horimetro:80,horimetroData:'2026-11-30',itens:[]},
 'estoque/FIL1':{ref:'LF3349',alm:'FIL-0001',desc:'Filtro de oleo',marca:'Fleet',tipo:'filtro',un:'un',minimo:1,qtd:10},
 'trocas/pv1':{equipId:'EH-01',data:'2026-10-20',horimetro:900,itens:[{...PO,qtd:1}],ajuste:true,resp:'',obs:''}};
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(62),JSON.stringify(v))};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const ctx=await b.newContext({viewport:{width:WD,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page({uid:'adm',papel:'admin',nome:'Mario'})}));await p.goto('http://app.test/');await p.waitForTimeout(1600);
const W=ms=>p.waitForTimeout(ms||400);const ev=f=>p.evaluate(f);
const vis=s=>ev(new Function(`const x=document.querySelector(${JSON.stringify(s)});return !!x&&!!x.offsetParent`));
const doc=x=>p.evaluate(async x=>{const d=await window.__db.doc(x).get();return JSON.parse(JSON.stringify(d.data()))},x);
const fecha=async()=>{await ev(()=>{const T=__T();if(document.querySelector('#sheet [data-back]'))document.querySelector('#sheet [data-back]').click()});await W(500)};
// (1) topo
await ev(()=>{const T=__T();T.S.focus='manut';T.render()});await W(500);
R('Preventivas: sem Registrar no topo, Relatorio fica',null,!(await ev(()=>!!document.querySelector('[data-a="new-tr"]')))&&await vis('[data-a="rel-pv"]'));
await ev(()=>{const T=__T();T.S.focus='far';T.render()});await W(500);
R('Filtros de ar: sem Registrar no topo, Relatorio fica',null,!(await ev(()=>!!document.querySelector('[data-a="new-far"]')))&&await vis('[data-a="rel-far"]'));
// tela pelo cronograma
await ev(()=>__T().openPend('EH-01',true));await W(600);
R('Tela do cronograma: rodape so "Ver ficha"',await ev(()=>document.querySelector('#sheet').innerText.includes('Registrar preventiva')),await vis('#sheet [data-k="fi"]')&&!(await ev(()=>!!document.querySelector('#sheet [data-k="rg"]'))));
await fecha();
// sem preventiva
await ev(()=>__T().openSemPrev('CB-09'));await W(600);
R('Sem preventiva: sem botao Registrar e sem "Equipamento novo"',null,!(await ev(()=>!!document.querySelector('#sp-go,#sheet [data-nv]'))));
R('Sem preventiva: "Informar ultima preventiva" continua',null,await vis('#sheet [data-ultp]'));
await fecha();
await ev(()=>__T().openEq('CB-09'));await W(600);
R('Ficha: sem "Equipamento novo"; "Informar ultima" continua',null,!(await ev(()=>!!document.querySelector('#sheet [data-nv]')))&&await vis('#sheet [data-ultp]'));
await fecha();
// (2) Editar equipamento
await ev(()=>__T().formEq('EH-01'));await W(600);
R('Editar (com preventiva): sem a opcao',null,!(await vis('#e-novo')));await fecha();
await ev(()=>__T().formEq('CB-10'));await W(600);
R('Editar (sem intervalo): opcao escondida',null,!(await vis('#e-novo')));
await ev(()=>document.querySelector('#sheet [data-ivb="250"]').click());await W();
R('Editar: escolher intervalo mostra a opcao',null,await vis('#e-novo'));await ev(()=>document.querySelector('#sheet [data-ivb="250"]').click());await W();
R('Editar: tirar o intervalo esconde de novo',null,!(await vis('#e-novo')));await fecha();
await ev(()=>__T().formEq('CB-09'));await W(600);
R('Editar (sem preventiva, com intervalo): opcao visivel e desmarcada',await ev(()=>document.querySelector('#e-novon').innerText),await vis('#e-novo')&&!(await ev(()=>document.querySelector('#e-novo').checked)));
await p.screenshot({path:`/tmp/t85-edit-${WD}.png`,fullPage:false});
await ev(()=>{const c=document.querySelector('#e-novo');c.checked=true;c.dispatchEvent(new Event('change'))});await W();
R('Editar: marcar mostra "Primeira preventiva em 250 h"',await ev(()=>document.querySelector('#e-novon').innerText),await ev(()=>/Primeira preventiva em 250 h \(faltam 150 h\)/.test(document.querySelector('#e-novon').innerText)));
await ev(()=>document.querySelector('#fe').requestSubmit());await W(900);
let d=await doc('equipamentos/CB-09');
R('Salvar: novo0 ligado e itens zerados (mesmo efeito de antes)',[d.novo0,d.itens[0].ultimaH,d.itens[0].ultimaData],d.novo0===true&&d.itens[0].ultimaH===''&&d.itens[0].ultimaData==='');
await ev(()=>{document.querySelectorAll('#sheet [data-back]').forEach(x=>x.click())});await W(500);
await ev(()=>__T().openEq('CB-09'));await W(600);
R('Ficha com novo ligado: sem caixa e sem "Informar ultima" (como antes)',null,!(await ev(()=>!!document.querySelector('#sheet [data-nv],#sheet [data-ultp]'))));await fecha();
await ev(()=>__T().formEq('CB-09'));await W(600);
R('Editar de novo: opcao marcada',null,await ev(()=>document.querySelector('#e-novo').checked));
await ev(()=>{const c=document.querySelector('#e-novo');c.checked=false;c.dispatchEvent(new Event('change'))});await ev(()=>document.querySelector('#fe').requestSubmit());await W(900);
d=await doc('equipamentos/CB-09');R('Desmarcar e Salvar = Desfazer (novo0 desligado)',d.novo0,d.novo0===false);
R('Sem erros na pagina',errs,errs.length===0);
console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})();
