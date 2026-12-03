// Item 61: prints estaticos para comparar antes/depois. Uso: node item61_prints.js <frota.html> <pasta>
// Com o frota.html da v444 serve para tirar os prints de ANTES (as verificacoes falham, de proposito).
const {chromium}=require('playwright');const fs=require('fs');
const SRC=process.argv[2]||'/home/claude/frota.html',OUT=process.argv[3]||'/tmp/i61';fs.mkdirSync(OUT,{recursive:true});
let html=fs.readFileSync(SRC,'utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');
html=html.replace('const OS_ON=true;','window.__T=()=>({S,formTroca,formEditTroca,formKit:typeof formKit!=="undefined"?formKit:null,osPickEst,osPickPrev,osDraftNovo,formOS});const OS_ON=true;');
const it=(id,o)=>({['estoque/'+id]:{un:'un',minimo:1,qtd:3,tipo:'filtro',...o}});
const seed=Object.assign({
 'equipamentos/EH-01':{codigo:'EH-01',tipo:'Escavadeira',modelo:'320',status:'ativo',intervaloPrev:250,horimetro:560,horimetroData:'2026-12-01',
   itens:[{pid:'f1',desc:'Filtro ar motor - externo',espec:'',estoqueId:'A',qtd:1,un:'un',tipo:'filtro',ivSel:250,ultimaH:300,ultimaData:'2026-10-01'}]},
 'trocas/t1':{equipId:'EH-01',data:'2026-12-01',horimetro:560,itens:[{pid:'f1',desc:'Filtro ar motor - externo',espec:'FIL-0011',qtd:1,un:'un',estoqueId:'A'}],ajuste:false,resp:'',obs:''},
 'config/equivalencias':{pares:[{a:'528-0585',b:'P528-0585',status:'eq'},{a:'P528-0585',b:'AF25',status:'eq'},
   {a:'FS1280',b:'FS1280-REFERENCIA-MUITO-LONGA-123456',status:'eq'},{a:'FS1280',b:'FF5052',status:'eq'},{a:'FS1280',b:'PL420',status:'eq'},
   {a:'MH-12-1500',b:'MH-12-1500B',status:'eq'}]},
 'config/mecanicos':{lista:[{uid:'mec-1',nome:'Douglas',funcao:'Mecanico',mat:'101',ativo:true}]}},
 it('A',{ref:'528-0585',alm:'FIL-0011',desc:'Filtro ar motor - externo',marca:'CAT',qtd:0}),
 it('B',{ref:'P528-0585',alm:'FIL-0120',desc:'Filtro de ar primario | Motor',marca:'CAT',qtd:1,minimo:2}),
 it('C',{ref:'AF25',alm:'FIL-0087',desc:'Filtro de ar | Motor',marca:'Fleetguard',qtd:0}),
 it('D',{ref:'85W140',alm:'LUB-0005',desc:'Oleo lubrificante | Diferencial',marca:'Ipiranga',qtd:0,un:'L',tipo:'oleo'}),
 it('F',{ref:'WK1060/4',alm:'FIL-0042',desc:'Filtro separador de agua',marca:'',qtd:12,minimo:2}),
 it('G1',{ref:'FS1280',alm:'FIL-0050',desc:'Filtro do combustivel | Diesel separador de agua com elemento filtrante de alta eficiencia para motor',marca:'Fleetguard Cummins Filtration do Brasil',qtd:2}),
 it('G2',{ref:'FS1280-REFERENCIA-MUITO-LONGA-123456',alm:'FIL-0051',desc:'Filtro combustivel separador',marca:'Mann',qtd:0}),
 it('G3',{ref:'FF5052',alm:'FIL-0052',desc:'Filtro do combustivel | Diesel',marca:'Tecfil',qtd:5}),
 it('G4',{ref:'PL420',alm:'FIL-0053',desc:'Filtro combustivel PL420 com nome comprido de segunda linha',marca:'Wega',qtd:1}),
 it('H',{ref:'MH-12-1500',alm:'MAN-0007',desc:'Mangueira hidraulica 1/2 x 1500 mm',marca:'Parker',qtd:2,tipo:'Mangueiras'}),
 it('H2',{ref:'MH-12-1500B',alm:'MAN-0008',desc:'Mangueira hidraulica 1/2 x 1500 mm segunda',marca:'Gates',qtd:0,tipo:'Mangueiras'}),
 it('I',{ref:'LF3349',alm:'FIL-0012',desc:'Filtro do oleo',marca:'Fleetguard',qtd:4})
);
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
const ADM={uid:'adm',papel:'admin',nome:'Mario'},MEC={uid:'mec-1',papel:'mecanico',nome:'Douglas'};
const ADM2=ADM;(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
for(const w of [390,360]){const ctx=await b.newContext({viewport:{width:w,height:844},deviceScaleFactor:2});const p=await ctx.newPage();
 await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(ADM)}));await p.goto('http://app.test/');await p.waitForTimeout(1600);const W=ms=>p.waitForTimeout(ms||400),sh=n=>p.screenshot({path:`${OUT}/${n}_${w}.png`});
 await p.evaluate(()=>{const b=document.querySelector('[data-acc="estoque"]');b&&b.click()});await W(600);await p.fill('#esq','filtro');await W(600);
 await p.evaluate(()=>{const r=[...document.querySelectorAll('.es-r')].find(x=>/Filtro ar motor/.test(x.innerText));r&&r.scrollIntoView({block:'start'})});await W();await sh('1_estoque');
 await p.evaluate(()=>{window.__pk=null;__T().osPickEst(()=>{})});await W();await p.evaluate(()=>{const q=document.querySelector('#pe-q');q.value='filtro';q.dispatchEvent(new Event('input'))});await W();await sh('6_os_peca');
 await p.evaluate(()=>{const o=document.querySelector('.os-scr');o&&o.remove()});
 await p.evaluate(()=>__T().formTroca('EH-01'));await W(700);await p.evaluate(()=>{const q=document.querySelector('#t-q');q.value='filtro';q.dispatchEvent(new Event('input'));q.scrollIntoView({block:'start'})});await W(500);await sh('8_preventiva_busca');
 await p.evaluate(()=>history.back());await W(500);
 await p.evaluate(()=>__T().formEditTroca('t1'));await W(700);await p.evaluate(()=>{const b=[...document.querySelectorAll('#sheet button')].find(x=>/Adicionar item/.test(x.innerText));b&&b.click()});await W(300);
 await p.evaluate(()=>{const q=document.querySelector('#et-add');if(!q)return;q.value='filtro';q.dispatchEvent(new Event('input'));q.scrollIntoView({block:'start'})});await W(500);await sh('9_editar_preventiva');await ctx.close()}
{const ctx=await b.newContext({viewport:{width:360,height:844},deviceScaleFactor:2});const p=await ctx.newPage();await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(MEC)}));await p.goto('http://app.test/');await p.waitForTimeout(1600);
 await p.evaluate(()=>__T().osPickEst(()=>{}));await p.waitForTimeout(400);await p.evaluate(()=>{const q=document.querySelector('#pe-q');q.value='filtro';q.dispatchEvent(new Event('input'))});await p.waitForTimeout(400);await p.screenshot({path:`${OUT}/10_mini_app_360.png`});
 fs.writeFileSync(OUT+'/mini.html',await p.evaluate(()=>document.querySelector('#pe-l').innerHTML));await ctx.close()}
await b.close()})();
