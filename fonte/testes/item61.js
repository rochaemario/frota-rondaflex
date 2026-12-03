// Item 61 (marca e "E" de equivalentes nas linhas de item do estoque). Uso: node item61.js [frota.html] [pasta dos prints]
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
let nok=0,nfa=0;const R=(k,v,ok)=>{if(ok===undefined)ok=!!v;ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(66),typeof v==='string'?v:JSON.stringify(v))};
// enquadramento de todas as linhas visiveis: nada passa da linha, quadro do saldo igual, E dentro do nome e alinhado ao texto, linha de baixo em 1 linha
const geo=p=>p.evaluate(()=>[...document.querySelectorAll('.es-r')].filter(r=>r.offsetParent&&r.getBoundingClientRect().height>0).map(r=>{const R=r.getBoundingClientRect(),b=r.querySelector('.es-b').getBoundingClientRect(),n=r.querySelector('.es-n'),N=n.getBoundingClientRect(),c=r.querySelector('.es-c'),C=c.getBoundingClientRect(),e=r.querySelector('.e61-e'),mk=r.querySelector('.e61-mk');
  let eok=true,ein=null;if(e){const E=e.getBoundingClientRect();const rg=document.createRange();rg.selectNodeContents(n);const rs=[...rg.getClientRects()].filter(x=>x.width>0&&x.right<=E.left+1&&Math.abs((x.top+x.bottom)/2-(E.top+E.bottom)/2)<9);
    ein={l:E.left-N.left,r:N.right-E.right,t:E.top-N.top,bt:N.bottom-E.bottom,w:E.width,h:E.height};eok=E.left>=N.left-0.5&&E.right<=N.right+0.5&&E.top>=N.top-0.5&&E.bottom<=N.bottom+0.5&&Math.abs(E.width-14)<0.6&&Math.abs(E.height-14)<0.6&&rs.length>0}
  const lh=parseFloat(getComputedStyle(n).lineHeight)||18;
  return {t:n.innerText.replace(/\n/g,' ').slice(0,40),over:r.scrollWidth>r.clientWidth+1||R.right>innerWidth+0.5,bw:Math.round(b.width),bh:Math.round(b.height),lines:Math.round(N.height/lh),sub1:C.height<20,subOver:c.scrollWidth>c.clientWidth+1&&!(getComputedStyle(c).textOverflow==='ellipsis'),
    mk:mk?mk.innerText:'',mkOk:!mk||(mk.getBoundingClientRect().right<=C.right+0.5&&mk.getBoundingClientRect().height<=17),e:!!e,eok,ein,txt:c.innerText,ov:r.getBoundingClientRect().left<0}}));
const verif=(t,G,minE)=>{R(t+': nenhuma linha passa da tela/da linha',G.filter(g=>g.over||g.ov).map(g=>g.t),G.length>0&&!G.some(g=>g.over||g.ov));
  R(t+': quadro do saldo sempre do mesmo tamanho',[...new Set(G.map(g=>g.bw+'x'+g.bh))],new Set(G.map(g=>g.bw+'x'+g.bh)).size===1);
  R(t+': nome em ate 2 linhas',G.filter(g=>g.lines>2).map(g=>g.t),!G.some(g=>g.lines>2));
  R(t+': marca/codigo em 1 linha',G.filter(g=>!g.sub1||g.subOver||!g.mkOk).map(g=>g.t),!G.some(g=>!g.sub1||g.subOver||!g.mkOk));
  R(t+': E dentro do nome, 14 px (igual ao Ajuste), ao lado do texto',G.filter(g=>g.e&&!g.eok).map(g=>[g.t,g.ein]),G.filter(g=>g.e).length>=minE&&!G.some(g=>g.e&&!g.eok));
  R(t+': sem "min" e sem frase amarela',G.filter(g=>/ min /.test(g.txt)).map(g=>g.t),!G.some(g=>/ · min /.test(g.txt))&&!(G.some(g=>g.av)))};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
for(const w of [390,360]){
 const ctx=await b.newContext({viewport:{width:w,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(ADM)}));await p.goto('http://app.test/');await p.waitForTimeout(1600);
 const W=ms=>p.waitForTimeout(ms||350),sh=n=>p.screenshot({path:`${OUT}/${n}_${w}.png`,fullPage:false});
 // 1) lista do Estoque
 await p.evaluate(()=>{const b=document.querySelector('[data-acc="estoque"]');b&&b.click()});await W(600);await p.fill('#esq','filtro');await W(600);
 await p.evaluate(()=>{const r=[...document.querySelectorAll('.es-r')].find(x=>/Filtro ar motor/.test(x.innerText));r&&r.scrollIntoView({block:'start'});scrollBy(0,-90)});await W(300);await sh('1_estoque');
 let G=await geo(p);verif(`Estoque ${w}px`,G,5);
 R(`Estoque ${w}px: marca CAT e "FIL-0011 · 528-0585"`,G.find(g=>/Filtro ar motor/.test(g.t))?.txt,/CAT\s*FIL-0011 · 528-0585/.test(G.find(g=>/Filtro ar motor/.test(g.t))?.txt||''));
 R(`Estoque ${w}px: sem marca = sem etiqueta`,G.find(g=>/separador de agua$/.test(g.t))?.mk,G.find(g=>/separador de agua$/.test(g.t))?.mk==='');
 R(`Estoque ${w}px: E so em quem tem equivalente`,G.filter(g=>g.e).map(g=>g.t.slice(0,18)),!G.find(g=>/Oleo lubrificante/.test(g.t))?.e&&!!G.find(g=>/Filtro ar motor/.test(g.t))?.e&&!G.find(g=>/^Filtro do oleo/.test(g.t))?.e);
 // 2) 1o toque no E
 const y0=await p.evaluate(()=>{const r=[...document.querySelectorAll('.es-r')].find(x=>/Filtro ar motor/.test(x.innerText));return Math.round(r.getBoundingClientRect().top)});
 const abriu=await p.evaluate(()=>{const r=[...document.querySelectorAll('.es-r')].find(x=>/Filtro ar motor/.test(x.innerText));const e=r.querySelector('.e61-e');if(!e)return null;const a=document.querySelector('#sheet.open,#sheet:not([hidden]) .sh-body');e.click();
   const p=r.nextElementSibling;return {p:p&&p.classList.contains('e61-p')?p.innerText:'',on:e.classList.contains('on'),sheet:!!document.querySelector('#sheet .sh-body')&&document.querySelector('#sheet').getBoundingClientRect().height>100}});
 await W(250);await sh('2_toque_E');
 const y1=await p.evaluate(()=>{const r=[...document.querySelectorAll('.es-r')].find(x=>/Filtro ar motor/.test(x.innerText));return Math.round(r.getBoundingClientRect().top)});
 R(`Estoque ${w}px: toque no E abre o resumo abaixo da linha`,abriu&&abriu.p,!!abriu&&/Possui 2 equivalentes · 1 un em estoque/.test(abriu.p)&&/Ver equivalentes/.test(abriu.p)&&abriu.on);
 R(`Estoque ${w}px: E nao abre a ficha e a tela nao pula`,[y0,y1],abriu&&y0===y1&&!(await p.evaluate(()=>/Movimentacoes|Dados do item/.test((document.querySelector('#sheet')||{}).innerText||''))));
 // 3) Ver equivalentes
 await p.evaluate(()=>document.querySelector('.e61-p [data-e61v]').click());await W(250);await sh('3_ver_equivalentes');
 const L=await p.evaluate(()=>[...document.querySelectorAll('.e61-p .e61-r')].map(r=>{const R=r.getBoundingClientRect(),q=r.querySelector('.e61-rq');return {t:r.innerText.replace(/\n/g,' | '),cls:q.className,over:r.scrollWidth>r.clientWidth+1||R.right>innerWidth}}));
 R(`Estoque ${w}px: lista dos equivalentes em ordem, saldo verde/vermelho`,L.map(x=>x.t),L.length===2&&/^Filtro de ar \| Motor/.test(L[0].t)&&/bad/.test(L[0].cls)&&/ok/.test(L[1].cls)&&/Fleetguard/.test(L[0].t)&&!L.some(x=>x.over));
 const y2=await p.evaluate(()=>{const r=[...document.querySelectorAll('.es-r')].find(x=>/Filtro ar motor/.test(x.innerText));return Math.round(r.getBoundingClientRect().top)});R(`Estoque ${w}px: Ver equivalentes nao pula`,y2,y2===y0);
 // 4) tocar no equivalente abre a ficha dele
 await p.evaluate(()=>document.querySelector('.e61-p [data-e61i="B"]').click());await W(600);
 const fic=await p.evaluate(()=>(document.querySelector('#sheet')||{}).innerText||'');R(`Estoque ${w}px: tocar no equivalente abre a ficha dele`,fic.slice(0,60).replace(/\n/g,' '),/primario/.test(fic));await sh('4_ficha_equivalente');
 await p.evaluate(()=>history.back());await W(500);
 // 5) fechar com novo toque no E
 const fechou=await p.evaluate(()=>{const r=[...document.querySelectorAll('.es-r')].find(x=>/Filtro ar motor/.test(x.innerText));const e=r.querySelector('.e61-e');if(!r.nextElementSibling||!r.nextElementSibling.classList.contains('e61-p'))e.click();e.click();return !(r.nextElementSibling&&r.nextElementSibling.classList.contains('e61-p'))&&!e.classList.contains('on')});
 R(`Estoque ${w}px: tocar de novo no E fecha`,fechou,fechou);
 // tocar na linha (fora do E) continua abrindo a ficha
 await p.evaluate(()=>{const r=[...document.querySelectorAll('.es-r')].find(x=>/Filtro ar motor/.test(x.innerText));r.querySelector('.es-b').click()});await W(500);
 R(`Estoque ${w}px: tocar na linha abre a ficha (como antes)`,'',/externo/.test(await p.evaluate(()=>(document.querySelector('#sheet')||{}).innerText||'')));await p.evaluate(()=>history.back());await W(500);
 // grupo com 3+ equivalentes, nomes/marcas/referencias longos
 await p.evaluate(()=>{const r=[...document.querySelectorAll('.es-r')].find(x=>/Diesel separador/.test(x.innerText));r.scrollIntoView({block:'start'});scrollBy(0,-90);r.querySelector('.e61-e').click();document.querySelector('.e61-p [data-e61v]').click()});await W(300);await sh('5_longos');
 const L2=await p.evaluate(()=>[...document.querySelectorAll('.e61-p .e61-r')].map(r=>({t:r.innerText.replace(/\n/g,' | '),over:r.scrollWidth>r.clientWidth+1,rn:r.querySelector('.e61-rn').getBoundingClientRect().height<=36})));
 R(`Estoque ${w}px: 3 equivalentes longos sem passar da linha`,L2.length,L2.length===3&&!L2.some(x=>x.over||!x.rn));
 G=await geo(p);verif(`Estoque longos ${w}px`,G,5);
 // 6) Nova OS › Peca do estoque (app)
 let pk=null;await p.evaluate(()=>{window.__pk=null;__T().osPickEst(s=>{window.__pk=s&&s.id})});await W(400);
 await p.evaluate(()=>{const q=document.querySelector('#pe-q');q.value='filtro';q.dispatchEvent(new Event('input'))});await W(300);await sh('6_os_peca');
 G=await geo(p);verif(`OS peca do estoque ${w}px`,G,3);
 await p.evaluate(()=>{const r=[...document.querySelectorAll('[data-st]')].find(x=>/Filtro ar motor/.test(x.innerText));r.querySelector('.e61-e').click();document.querySelector('.e61-p [data-e61v]').click()});await W(300);await sh('7_os_ver');
 await p.evaluate(()=>document.querySelector('.e61-p [data-e61i="C"]').click());await W(300);pk=await p.evaluate(()=>window.__pk);
 R(`OS peca do estoque ${w}px: tocar no equivalente escolhe o equivalente`,pk,pk==='C');
 // 7) Registrar preventiva: busca de peca
 await p.evaluate(()=>{const o=document.querySelector('.os-scr');o&&o.remove()});
 await p.evaluate(()=>__T().formTroca('EH-01'));await W(700);
 await p.evaluate(()=>{const q=document.querySelector('#t-q');q.value='filtro';q.dispatchEvent(new Event('input'))});await W(500);
 await p.evaluate(()=>{const q=document.querySelector('#t-q');q.scrollIntoView({block:'start'})});await W(200);await sh('8_preventiva_busca');
 G=await geo(p);verif(`Registrar preventiva ${w}px`,G,3);
 await p.evaluate(()=>{const r=[...document.querySelectorAll('[data-tk]')].find(x=>/Diesel separador/.test(x.innerText))||[...document.querySelectorAll('[data-tk]')].find(x=>x.querySelector('.e61-e')&&/combustivel/i.test(x.innerText));if(!r)return;r.querySelector('.e61-e').click();document.querySelector('.e61-p [data-e61v]').click()});await W(250);
 await p.evaluate(()=>{const x=document.querySelector('.e61-p [data-e61i="G3"]');x&&x.click()});await W(400);
 R(`Registrar preventiva ${w}px: equivalente entra no lancamento`,'',await p.evaluate(()=>/FIL-0052|FF5052/.test(document.querySelector('#sheet').innerText)));
 await p.evaluate(()=>history.back());await W(500);
 // 8) Editar preventiva: Adicionar item
 await p.evaluate(()=>__T().formEditTroca('t1'));await W(700);
 const addOk=await p.evaluate(()=>{const b=[...document.querySelectorAll('#sheet button')].find(x=>/Adicionar item/.test(x.innerText));b&&b.click();return !!document.querySelector('#et-add')});await W(300);
 if(addOk){await p.evaluate(()=>{const q=document.querySelector('#et-add');q.value='filtro';q.dispatchEvent(new Event('input'))});await W(400);
  await p.evaluate(()=>document.querySelector('#et-add').scrollIntoView({block:'start'}));await W(200);await sh('9_editar_preventiva');G=await geo(p);verif(`Editar preventiva ${w}px`,G,3)}
 else R(`Editar preventiva ${w}px: campo Adicionar item`,addOk,false);
 await p.evaluate(()=>history.back());await W(500);
 await ctx.close()}
// mini app: Peca do estoque igual a v444 (linha antiga, sem E)
{const ctx=await b.newContext({viewport:{width:360,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(MEC)}));await p.goto('http://app.test/');await p.waitForTimeout(1600);
 await p.evaluate(()=>__T().osPickEst(()=>{}));await p.waitForTimeout(400);
 await p.evaluate(()=>{const q=document.querySelector('#pe-q');q.value='filtro';q.dispatchEvent(new Event('input'))});await p.waitForTimeout(300);await p.screenshot({path:`${OUT}/10_mini_app_360.png`});
 const m=await p.evaluate(()=>({os:document.querySelectorAll('.os-lk[data-st]').length,es:document.querySelectorAll('.es-r').length,e:document.querySelectorAll('.e61-e').length,av:document.querySelectorAll('.eqv-av').length}));
 R('mini app 360px: Peca do estoque igual (linha antiga, sem E)',m,m.os>3&&m.es===0&&m.e===0);
 const ml=await p.evaluate(()=>{try{return __T().S&&document.body.innerHTML.includes('e61-')}catch(e){return 'x'}});await ctx.close()}
console.log(`\n${nok} ok, ${nfa} falhas, erros de pagina: ${errs.length?[...new Set(errs)].join(' / '):'nenhum'}`);await b.close()})();
