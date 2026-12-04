// Item 64: linha de baixo dos itens do estoque "codigo · marca · referencia" (so a marca encolhe com "…").
// Uso: node item64.js [frota.html] [pasta dos prints]. Com a v451 tira os prints de ANTES (verificacoes falham de proposito).
const {chromium}=require('playwright');const fs=require('fs');
const SRC=process.argv[2]||'/home/claude/frota.html',OUT=process.argv[3]||'/tmp/i64';fs.mkdirSync(OUT,{recursive:true});
let html=fs.readFileSync(SRC,'utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');
html=html.replace('const OS_ON=true;','window.__T=()=>({S,render,openEq,osDraftNovo,formOS,openRelEstoque,osPickEst:typeof osPickEst==="function"?osPickEst:null});const OS_ON=true;');
const it=(id,o)=>({['estoque/'+id]:{un:'un',minimo:1,qtd:3,tipo:'filtro',...o}});
const pl=(pid,desc,st,o)=>({pid,desc,espec:'',estoqueId:st,qtd:1,un:'un',tipo:'filtro',ivSel:250,ultimaH:300,ultimaData:'2026-10-01',...o});
const seed=Object.assign({
 'equipamentos/EH-01':{codigo:'EH-01',tipo:'Escavadeira',modelo:'320',status:'ativo',intervaloPrev:250,horimetro:560,horimetroData:'2026-12-01',
   itens:[pl('f1','Filtro de oleo','A'),pl('f2','Filtro combustivel','G1'),pl('f3','Correia','N')]},
 'config/equivalencias':{pares:[{a:'211-2660',b:'LF3349',status:'eq'},{a:'FS1280-REFERENCIA-MUITO-LONGA-1',b:'FF5052',status:'eq'}]}},
 it('A',{codigo:'FIL-0003',alm:'FIL-0003',ref:'211-2660',desc:'Filtro de oleo motor',marca:'Cat',qtd:0}),
 it('B',{codigo:'FIL-0012',alm:'FIL-0012',ref:'LF3349',desc:'Filtro do oleo lubrificante',marca:'Fleetguard Cummins Filtration do Brasil Ltda',qtd:1,minimo:2}),
 it('G1',{codigo:'FIL-0050',alm:'FIL-0050',ref:'FS1280-REFERENCIA-MUITO-LONGA-1',desc:'Filtro do combustivel separador de agua com elemento de alta eficiencia',marca:'Fleetguard Cummins Filtration',qtd:0}),
 it('G2',{codigo:'FIL-0051',alm:'FIL-0051',ref:'FF5052',desc:'Filtro combustivel',marca:'Tecfil',qtd:5}),
 it('N',{codigo:'FIL-0100',alm:'FIL-0100',ref:'9423',desc:'Correia ar condicionado',marca:'Gates',qtd:4}),
 it('S',{codigo:'FIL-0101',alm:'FIL-0101',ref:'P550',desc:'Filtro sem marca',marca:'',qtd:2}),
 it('R',{codigo:'FIL-0102',alm:'FIL-0102',ref:'FIL-0102',desc:'Filtro ref igual codigo',marca:'Wega',qtd:2})
);
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
const ADM={uid:'adm',papel:'admin',nome:'Mario'},MEC={uid:'mec-1',papel:'mecanico',nome:'Douglas'};
let nok=0,nfa=0;const R=(k,v,ok)=>{if(ok===undefined)ok=!!v;ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(66),typeof v==='string'?v:JSON.stringify(v))};
// linhas .e64 visiveis: texto, codigo e referencia inteiros, so a marca cortada, uma linha, dentro da linha do item
const lin=p=>p.evaluate(()=>[...document.querySelectorAll('.e64')].filter(x=>x.offsetParent&&x.getBoundingClientRect().height>0).map(x=>{const q=c=>x.querySelector(c),cut=e=>!!e&&e.scrollWidth>e.clientWidth+1,X=x.getBoundingClientRect(),row=x.closest('.es-r,.e61-r,.os-pc,.ia-b')||x.parentElement,RW=row.getBoundingClientRect();
  const M=q('.e64-m');return {t:x.textContent,cod:cut(q('.e64-c')),ref:!x.classList.contains('e64x')&&cut(q('.e64-r'))&&!x.classList.contains('rx'),nm:x.classList.contains('nm'),mk:cut(q('.e64-m')),h:Math.round(X.height),fora:X.right>RW.right+0.5||X.right>innerWidth+0.5}}));
function conf(t,L,esp){
  R(t+': linhas com codigo · marca · referencia',L.length,L.length>0);
  const ok=L.filter(l=>!esp.some(r=>r.test(l.t)));R(t+': ordem certa',ok.map(l=>l.t).slice(0,3),!L.some(l=>/^(Do estoque · )?(Cat|Gates|Tecfil|Wega|Fleetguard)/.test(l.t)));
  R(t+': codigo e referencia inteiros, uma linha, dentro',L.filter(l=>l.cod||l.ref||l.h>22||l.fora).map(l=>l.t),!L.some(l=>l.cod||l.ref||l.h>22||l.fora))}
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
for(const w of [390,360]){
 const ctx=await b.newContext({viewport:{width:w,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(ADM)}));await p.goto('http://app.test/');await p.waitForTimeout(1600);
 const W=ms=>p.waitForTimeout(ms||400),shot=n=>p.screenshot({path:`${OUT}/${n}_${w}.png`});
 // Estoque
 await p.evaluate(()=>{const b=document.querySelector('[data-acc="estoque"]');b&&b.click()});await W(600);await p.fill('#esq','fil');await W(700);await shot('1_estoque');
 let L=await lin(p);conf(`Estoque ${w}px`,L,[]);
 const tx=await p.evaluate(()=>[...document.querySelectorAll('.es-r .es-c')].filter(x=>x.offsetParent).map(x=>x.textContent));
 R(`Estoque ${w}px: Gates`,tx.find(x=>/0100/.test(x)),tx.includes('FIL-0100 · Gates · 9423'));
 R(`Estoque ${w}px: Cat`,tx.find(x=>/0003/.test(x)),tx.includes('FIL-0003 · Cat · 211-2660'));
 R(`Estoque ${w}px: sem marca`,tx.find(x=>/0101/.test(x)),tx.includes('FIL-0101 · P550'));
 R(`Estoque ${w}px: referencia igual ao codigo`,tx.find(x=>/0102/.test(x)),tx.includes('FIL-0102 · Wega'));
 const lg=L.find(l=>/FIL-0012/.test(l.t));R(`Estoque ${w}px: marca longa cortada so ela`,lg,!!lg&&lg.mk&&!lg.cod&&!lg.ref);
 // Ver equivalentes
 await p.evaluate(()=>{const r=[...document.querySelectorAll('.es-r[data-e61r]')].find(x=>x.offsetParent&&/0003/.test(x.textContent));r.scrollIntoView({block:'center'});r.querySelector('.e61-e').click()});await W(200);
 await p.evaluate(()=>document.querySelector('.e61-p [data-e61v]').click());await W(300);await shot('2_equivalentes');
 L=(await lin(p)).filter(l=>/0012/.test(l.t));R(`Ver equivalentes ${w}px: FIL-0012 · Fleetgu… · LF3349`,L.map(l=>l.t),L.length>0&&L.every(l=>/^FIL-0012 · Fleetguard.* · LF3349$/.test(l.t)&&!l.cod&&!l.ref&&l.h<=22));
 // Relatorio do estoque (tela)
 await p.evaluate(()=>__T().openRelEstoque());await W(700);await shot('3_relatorio');
 L=await lin(p);conf(`Relatorio do estoque ${w}px`,L,[]);
 const rx=await p.evaluate(()=>[...document.querySelectorAll('#sheet .e64')].map(x=>x.textContent).find(x=>/0100/.test(x)));R(`Relatorio ${w}px: codigo · marca · resto`,rx,/^FIL-0100 · Gates · /.test(rx||''));
 await p.evaluate(()=>history.back());await W(500);
 // Ficha do equipamento
 await p.evaluate(()=>__T().openEq('EH-01'));await W(800);
 await p.evaluate(()=>{const x=[...document.querySelectorAll('[data-lx]')].find(b=>/Oleos e filtros/.test(b.innerText));if(x&&x.getAttribute('aria-expanded')!=='true')x.click()});await W(300);
 await p.evaluate(()=>document.querySelectorAll('.ilist .ia-h').forEach(h=>{if(h.getAttribute('aria-expanded')!=='true')h.click()}));await W(400);
 await p.evaluate(()=>{const x=[...document.querySelectorAll('.ia-h')].find(y=>y.offsetParent&&/Filtro de oleo/.test(y.innerText));x&&x.scrollIntoView({block:'start'})});await W(400);await shot('4_ficha');
 const fx=await p.evaluate(()=>[...document.querySelectorAll('.ia-b>.s')].filter(x=>x.offsetParent).map(x=>x.innerText.replace(/\n/g,' ')));
 R(`Ficha ${w}px: estoque codigo · marca`,fx,fx.some(x=>/estoque FIL-0003 · Cat/.test(x))&&fx.some(x=>/estoque FIL-0100 · Gates/.test(x)));
 const fq=await p.evaluate(()=>[...document.querySelectorAll('.ia-b .e62-nw')].filter(x=>x.offsetParent).every(x=>x.getClientRects().length===1));R(`Ficha ${w}px: codigo nao quebra`,fq,fq);
 await p.evaluate(()=>history.back());await W(500);
 // Pecas da OS
 await p.evaluate(()=>{const T=__T(),d=T.osDraftNovo('EH-01');d.tipo='corr';d.pecas=[{k:'est',id:'A',nome:'Filtro de oleo motor',cod:'FIL-0003',un:'un',qtd:1},{k:'est',id:'B',nome:'Filtro do oleo lubrificante',cod:'FIL-0012',un:'un',qtd:1},{k:'est',id:'S',nome:'Filtro sem marca',cod:'FIL-0101',un:'un',qtd:1},{k:'sc',nome:'Abracadeira',qtd:1}];T.S.osDraft=d;T.formOS()});await W(800);
 await p.evaluate(()=>{const x=document.querySelector('.os-pc');x&&x.scrollIntoView({block:'start'})});await W(300);await shot('5_os');
 L=await lin(p);const ot=L.map(l=>l.t);
 R(`OS ${w}px: FIL-0003 · Cat · 211-2660`,ot,ot.includes('FIL-0003 · Cat · 211-2660'));
 R(`OS ${w}px: sem marca = codigo · referencia, sem "Do estoque"`,ot,ot.includes('FIL-0101 · P550')&&!ot.some(x=>/^Do estoque/.test(x)));
 R(`OS ${w}px: codigo e referencia inteiros, uma linha`,L.filter(l=>l.cod||l.ref||l.h>22).map(l=>l.t),!L.some(l=>l.cod||l.ref||l.h>22));
 R(`OS ${w}px: sem cadastro igual`,'',await p.evaluate(()=>[...document.querySelectorAll('.os-pc small')].some(x=>x.textContent==='Sem cadastro')));
 // Peca do estoque (busca da OS)
 await p.evaluate(()=>{const b=document.querySelector('[data-pest]');b&&b.click()});await W(700);
 const bq=await p.$('.os-scr input[type=search],.os-scr input');if(bq){await bq.fill('fil');await W(600)}await shot('6_busca_os');
 L=(await p.evaluate(()=>[...document.querySelectorAll('.os-pc .e64')].length),await lin(p));R(`Busca da OS ${w}px: linhas na ordem nova`,L.filter(l=>!/^FIL-\d{4}( · |$)/.test(l.t)||l.cod||l.ref||l.h>22).map(l=>l),L.length>0&&L.every(l=>/^FIL-\d{4}( · |$)/.test(l.t)&&!l.cod&&!l.ref&&l.h<=22));
 await ctx.close()}
// mini app: nada muda (sem marca)
{const ctx=await b.newContext({viewport:{width:360,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(MEC)}));await p.goto('http://app.test/');await p.waitForTimeout(1600);
 await p.evaluate(()=>{const T=__T(),d=T.osDraftNovo('EH-01');d.tipo='corr';d.pecas=[{k:'est',id:'A',nome:'Filtro de oleo motor',cod:'FIL-0003',un:'un',qtd:1}];T.S.osDraft=d;T.formOS()});await p.waitForTimeout(800);
 await p.screenshot({path:`${OUT}/7_mini_app_360.png`});
 const m=await p.evaluate(()=>({e64:document.querySelectorAll('.e64').length,sm:document.querySelector('.os-pc small').textContent}));
 R('mini app 360px: peca da OS igual (sem marca)',m,m.e64===0&&m.sm==='Do estoque · FIL-0003');await ctx.close()}
console.log(`\n${nok} ok, ${nfa} falhas, erros de pagina: ${errs.length?[...new Set(errs)].join(' / '):'nenhum'}`);await b.close()})();
