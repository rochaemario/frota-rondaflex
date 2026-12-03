// Item 62 (E de equivalentes nas linhas do plano da ficha, do Registrar preventiva e nas pecas da OS; lista so mostra; marca sem destaque).
// Uso: node item62.js [frota.html] [pasta dos prints]. Com a v446 tira os prints de ANTES (verificacoes falham de proposito).
const {chromium}=require('playwright');const fs=require('fs');
const SRC=process.argv[2]||'/home/claude/frota.html',OUT=process.argv[3]||'/tmp/i62';fs.mkdirSync(OUT,{recursive:true});
let html=fs.readFileSync(SRC,'utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');
html=html.replace('const OS_ON=true;','window.__T=()=>({S,formTroca,openEq,osDraftNovo,formOS,osPickEst});const OS_ON=true;');
const it=(id,o)=>({['estoque/'+id]:{un:'un',minimo:1,qtd:3,tipo:'filtro',...o}});
const pl=(pid,desc,st,o)=>({pid,desc,espec:'',estoqueId:st,qtd:1,un:'un',tipo:'filtro',ivSel:250,ultimaH:300,ultimaData:'2026-10-01',...o});
const seed=Object.assign({
 'equipamentos/EH-01':{codigo:'EH-01',tipo:'Escavadeira',modelo:'320',status:'ativo',intervaloPrev:250,horimetro:560,horimetroData:'2026-12-01',
   itens:[pl('f1','Filtro ar motor - externo','A'),pl('f2','Filtro do oleo','I'),pl('f3','Filtro do combustivel | Diesel separador de agua com elemento filtrante de alta eficiencia para motor','G1',{ultimaH:500}),pl('f4','Filtro separador de agua','F',{ultimaH:520})]},
 'config/equivalencias':{pares:[{a:'528-0585',b:'P528-0585',status:'eq'},{a:'P528-0585',b:'AF25',status:'eq'},
   {a:'FS1280',b:'FS1280-REFERENCIA-MUITO-LONGA-123456',status:'eq'},{a:'FS1280',b:'FF5052',status:'eq'},{a:'FS1280',b:'PL420',status:'eq'}]},
 'config/mecanicos':{lista:[{uid:'mec-1',nome:'Douglas',funcao:'Mecanico',mat:'101',ativo:true}]}},
 it('A',{codigo:'528-0585',ref:'528-0585',alm:'FIL-0011',desc:'Filtro ar motor - externo',marca:'CAT',qtd:0}),
 it('B',{ref:'P528-0585',alm:'FIL-0120',desc:'Filtro de ar primario | Motor',marca:'CAT',qtd:1,minimo:2}),
 it('C',{ref:'AF25',alm:'FIL-0087',desc:'Filtro de ar | Motor',marca:'Fleetguard',qtd:0}),
 it('F',{codigo:'WK1060/4',ref:'WK1060/4',alm:'FIL-0042',desc:'Filtro separador de agua',marca:'',qtd:12,minimo:2}),
 it('G1',{codigo:'FS1280',ref:'FS1280',alm:'FIL-0050',desc:'Filtro do combustivel | Diesel separador de agua com elemento filtrante de alta eficiencia para motor',marca:'Fleetguard Cummins Filtration do Brasil',qtd:0}),
 it('G2',{ref:'FS1280-REFERENCIA-MUITO-LONGA-123456',alm:'FIL-0051',desc:'Filtro combustivel separador',marca:'Mann',qtd:0}),
 it('G3',{ref:'FF5052',alm:'FIL-0052',desc:'Filtro do combustivel | Diesel',marca:'Tecfil',qtd:5}),
 it('G4',{ref:'PL420',alm:'FIL-0053',desc:'Filtro combustivel PL420 com nome comprido de segunda linha',marca:'Wega',qtd:1}),
 it('I',{codigo:'LF3349',ref:'LF3349',alm:'FIL-0012',desc:'Filtro do oleo',marca:'Fleetguard',qtd:4})
);
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
const ADM={uid:'adm',papel:'admin',nome:'Mario'},MEC={uid:'mec-1',papel:'mecanico',nome:'Douglas'};
let nok=0,nfa=0;const R=(k,v,ok)=>{if(ok===undefined)ok=!!v;ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(70),typeof v==='string'?v:JSON.stringify(v))};
// enquadramento das linhas com E (container = elemento com data-e61r): E 14 px, na direita da sua linha, na altura da 1a linha; nada passa da tela; sem frase amarela
const geo=(p,sel)=>p.evaluate(sel=>[...document.querySelectorAll(sel)].filter(r=>r.offsetParent).map(r=>{const R=r.getBoundingClientRect(),e=r.querySelector('.e61-e'),l=e&&e.parentElement,L=l&&l.getBoundingClientRect(),E=e&&e.getBoundingClientRect(),n=l&&l.firstElementChild,N=n&&n.getBoundingClientRect();
  return {t:r.innerText.replace(/\n/g,' ').slice(0,46),e:!!e,eok:!e||(Math.abs(E.width-14)<0.6&&Math.abs(E.height-14)<0.6&&Math.abs(L.right-E.right)<0.6&&E.top-N.top>=0&&E.top-N.top<=5&&E.left>=N.right-0.5),
   over:R.right>innerWidth+0.5||R.left<0||[...r.querySelectorAll("*")].some(y=>{const Y=y.getBoundingClientRect();return Y.width>0&&Y.right>R.right+0.5}),av:!!r.querySelector('.eqv-av'),nh:N?Math.round(N.height):0}}),sel);
const verif=(t,G,nE)=>{R(t+': linhas com E',G.filter(g=>g.e).map(g=>g.t.slice(0,24)),G.filter(g=>g.e).length===nE);
  R(t+': E 14 px na direita, altura da 1a linha',G.filter(g=>!g.eok).map(g=>g.t),!G.some(g=>!g.eok));
  R(t+': nada passa da tela',G.filter(g=>g.over).map(g=>g.t),!G.some(g=>g.over));
  R(t+': sem frase amarela',G.filter(g=>g.av).map(g=>g.t),!G.some(g=>g.av))};
// painel: toque no E abre resumo, Ver equivalentes = lista sem acao, toque na lista nao faz nada, toque de novo fecha
async function painel(p,t,rowSel,txt,sh){try{return await painel0(p,t,rowSel,txt,sh)}catch(e){R(t+': painel do E',e.message.split('\n')[0],false)}}
async function painel0(p,t,rowSel,txt,sh){const r0=await p.evaluate(([s,x])=>{const r=[...document.querySelectorAll(s)].find(y=>y.offsetParent&&y.innerText.includes(x));r.scrollIntoView({block:'center'});return Math.round(r.getBoundingClientRect().top)},[rowSel,txt]);
  const a=await p.evaluate(([s,x])=>{const r=[...document.querySelectorAll(s)].find(y=>y.offsetParent&&y.innerText.includes(x));const shB=document.querySelector('#sheet').innerHTML.length;r.querySelector('.e61-e').click();const n=r.nextElementSibling;
    return {p:n&&n.classList.contains('e61-p')?n.innerText:'',so:n&&n.hasAttribute('data-e61so'),top:Math.round(r.getBoundingClientRect().top),exp:r.getAttribute('aria-expanded')}},[rowSel,txt]);
  await p.waitForTimeout(200);await sh('a');
  R(t+': toque no E abre o resumo abaixo, tela nao pula',[a.p.replace(/\n/g,' '),r0,a.top],/Possui \d+ equivalentes? ·/.test(a.p)&&/Ver equivalentes/.test(a.p)&&a.so&&r0===a.top);
  const L=await p.evaluate(([s,x])=>{const r=[...document.querySelectorAll(s)].find(y=>y.offsetParent&&y.innerText.includes(x));r.nextElementSibling.querySelector('[data-e61v]').click();const n=r.nextElementSibling;
    return {rows:[...n.querySelectorAll('.e61-r')].map(y=>({t:y.innerText.replace(/\n/g,' | '),tag:y.tagName,ch:!!y.querySelector('.e61-ch'),i:y.hasAttribute('data-e61i'),over:y.scrollWidth>y.clientWidth+1||y.getBoundingClientRect().right>innerWidth+0.5})),top:Math.round(r.getBoundingClientRect().top)}},[rowSel,txt]);
  await p.waitForTimeout(200);await sh('b');
  R(t+': lista so mostra (sem ›, sem acao)',L.rows.map(x=>x.t.slice(0,30)),L.rows.length>0&&L.rows.every(x=>x.tag==='DIV'&&!x.ch&&!x.i)&&L.top===r0);
  R(t+': lista sem passar da tela',L.rows.filter(x=>x.over).map(x=>x.t),!L.rows.some(x=>x.over));
  const antes=await p.evaluate(()=>document.querySelector('#sheet').innerText.length);
  await p.evaluate(([s,x])=>{const r=[...document.querySelectorAll(s)].find(y=>y.offsetParent&&y.innerText.includes(x));r.nextElementSibling.querySelector('.e61-r').click()},[rowSel,txt]);await p.waitForTimeout(300);
  const dep=await p.evaluate(([s,x])=>{const r=[...document.querySelectorAll(s)].find(y=>y.offsetParent&&y.innerText.includes(x));return {len:document.querySelector('#sheet').innerText.length,p:!!(r.nextElementSibling&&r.nextElementSibling.classList.contains('e61-p')),mov:/Lancar movimentacao|Dados do item/.test(document.querySelector('#sheet').innerText)}},[rowSel,txt]);
  R(t+': tocar num equivalente nao faz nada',dep,dep.len===antes&&dep.p&&!dep.mov);
  const f=await p.evaluate(([s,x,ex])=>{const r=[...document.querySelectorAll(s)].find(y=>y.offsetParent&&y.innerText.includes(x));r.querySelector('.e61-e').click();return !(r.nextElementSibling&&r.nextElementSibling.classList.contains('e61-p'))&&r.getAttribute('aria-expanded')===ex},[rowSel,txt,a.exp]);
  R(t+': tocar de novo no E fecha (linha nao abre/fecha junto)',f,f)}
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
for(const w of [390,360]){
 const ctx=await b.newContext({viewport:{width:w,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(ADM)}));await p.goto('http://app.test/');await p.waitForTimeout(1600);
 const W=ms=>p.waitForTimeout(ms||350),shot=n=>p.screenshot({path:`${OUT}/${n}_${w}.png`});
 // A) ficha do equipamento › itens do plano
 await p.evaluate(()=>__T().openEq('EH-01'));await W(700);
 await W(600);await p.evaluate(()=>{const x=[...document.querySelectorAll('[data-lx]')].find(b=>/Oleos e filtros/.test(b.innerText));if(x&&x.getAttribute('aria-expanded')!=='true')x.click()});await W(300);await p.evaluate(()=>document.querySelectorAll('.ilist .ia-h').forEach(h=>{if(h.getAttribute('aria-expanded')!=='true')h.click()}));await W(400);
 await p.evaluate(()=>{const x=[...document.querySelectorAll('.ia-b>.s')].find(y=>y.offsetParent);x&&x.scrollIntoView({block:'center'})});await W(900);await p.evaluate(()=>{const x=[...document.querySelectorAll('.ia-h')].find(y=>y.offsetParent&&y.innerText.includes('externo'));x&&x.scrollIntoView({block:'start'})});await W(400);await shot('A1_ficha');
 let G=await geo(p,'.ia-b>.s');verif(`A ficha ${w}px`,G,2);
 R(`A ficha ${w}px: marca em texto simples na linha`,G.find(g=>/externo|estoque/.test(g.t))?.t,await p.evaluate(()=>[...document.querySelectorAll('.ia-b>.s')].some(x=>/estoque CAT /.test(x.innerText))));
 await painel(p,`A ficha ${w}px`,'.ia-b>.s','CAT',n=>shot('A2_ficha_'+n));
 await p.evaluate(()=>history.back());await W(500);
 // B) Registrar preventiva › itens do plano (os 4 entram no lancamento)
 await p.evaluate(()=>__T().formTroca('EH-01'));await W(800);
 await p.evaluate(()=>document.querySelectorAll('#t-items .tr-i').forEach(r=>{r.hidden=false;const c=r.querySelector('[data-pid]');if(c)c.checked=true}));await W(200);
 await p.evaluate(()=>document.querySelector('#t-items').scrollIntoView({block:'start'}));await W(200);await shot('B1_preventiva');
 G=await geo(p,'#t-items .tr-h');verif(`B preventiva ${w}px`,G,2);
 const bm=await p.evaluate(()=>[...document.querySelectorAll('#t-items .tr-h .s')].map(x=>x.innerText.replace(/\n/g,' ')));R(`B preventiva ${w}px: linha de baixo igual (codigo usado, sem marca)`,bm[0],bm.length>0&&!bm.some(x=>/CAT|Fleetguard/.test(x)));
 const qx=await p.evaluate(()=>[...document.querySelectorAll('#t-items .tr-h')].map(h=>{const q=h.querySelector('.q').getBoundingClientRect();return Math.round(q.right)}));R(`B preventiva ${w}px: quantidade no mesmo lugar em todas`,qx,new Set(qx).size===1);
 await painel(p,`B preventiva ${w}px`,'#t-items .tr-h','externo',n=>shot('B2_preventiva_'+n));
 await p.evaluate(()=>history.back());await W(500);
 // C) pecas lancadas na Nova OS
 await p.evaluate(()=>{const T=__T(),d=T.osDraftNovo('EH-01');d.tipo='corr';d.pecas=[{k:'est',id:'A',nome:'Filtro ar motor - externo',cod:'FIL-0011',un:'un',qtd:1},{k:'est',id:'G1',nome:'Filtro do combustivel | Diesel separador de agua com elemento filtrante de alta eficiencia para motor',cod:'FIL-0050',un:'un',qtd:2},{k:'est',id:'I',nome:'Filtro do oleo',cod:'FIL-0012',un:'un',qtd:1},{k:'sc',nome:'Abracadeira',qtd:1}];T.S.osDraft=d;T.formOS()});await W(800);
 await p.evaluate(()=>{const x=document.querySelector('.os-pc');x&&x.scrollIntoView({block:'start'});scrollBy(0,-40)});await W(200);await shot('C1_os');
 G=await geo(p,'.os-pc');verif(`C OS ${w}px`,G,2);
 const cx=await p.evaluate(()=>[...document.querySelectorAll('.os-pc')].map(h=>{const q=h.querySelector('[data-pq$=":1"]');return q?Math.round(q.getBoundingClientRect().right):0}));R(`C OS ${w}px: botoes − + no mesmo lugar`,cx,new Set(cx).size===1);
 R(`C OS ${w}px: linha de baixo em 1 linha, codigo inteiro`,'',await p.evaluate(()=>[...document.querySelectorAll('.os-pc small.e62-sm')].every(x=>x.getBoundingClientRect().height<20&&x.querySelector('.e62-cd').scrollWidth<=x.querySelector('.e62-cd').clientWidth+1&&x.querySelector('.e62-cd').getBoundingClientRect().right<=x.getBoundingClientRect().right+0.5)));
 R(`C OS ${w}px: marca em texto simples`,'',await p.evaluate(()=>[...document.querySelectorAll('.os-pc small')].some(x=>/Do estoque\W*CAT\W*FIL-0011/.test(x.textContent))));
 await painel(p,`C OS ${w}px`,'.os-pc','externo',n=>shot('C2_os_'+n));
 // + na linha com E continua somando (nao abre o painel)
 const mais=await p.evaluate(()=>{const r=[...document.querySelectorAll('.os-pc')].find(y=>y.innerText.includes('externo'));r.querySelector('[data-pq$=":1"]').click();const r2=[...document.querySelectorAll('.os-pc')].find(y=>y.innerText.includes('externo'));return r2.querySelector('.os-qn').innerText});
 R(`C OS ${w}px: + continua somando`,mais,mais==='2');
 // marca sem destaque no Estoque (item 61)
 await p.evaluate(()=>history.back());await W(500);
 await p.evaluate(()=>{const o=document.querySelector('.os-scr');o&&o.remove();const b=document.querySelector('[data-acc="estoque"]');b&&b.click()});await W(600);await p.fill('#esq','filtro');await W(600);await shot('D1_estoque');
 const mk=await p.evaluate(()=>[...document.querySelectorAll('.e61-mk')].filter(x=>x.offsetParent).map(x=>{const c=getComputedStyle(x),pc=getComputedStyle(x.parentElement);return {t:x.innerText,bg:c.backgroundColor,pad:c.paddingLeft,fw:c.fontWeight,col:c.color===pc.color,ff:c.fontFamily===pc.fontFamily}}));
 R(`D Estoque ${w}px: marca sem destaque (sem fundo, mesma letra e cor)`,mk.slice(0,2),mk.length>0&&mk.every(m=>m.bg==='rgba(0, 0, 0, 0)'&&m.pad==='0px'&&m.col&&m.ff&&m.fw!=='600'));
 await ctx.close()}
// mini app: Nova OS igual a antes (frase amarela, sem E)
{const ctx=await b.newContext({viewport:{width:360,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(MEC)}));await p.goto('http://app.test/');await p.waitForTimeout(1600);
 await p.evaluate(()=>{const T=__T(),d=T.osDraftNovo('EH-01');d.tipo='corr';d.pecas=[{k:'est',id:'A',nome:'Filtro ar motor - externo',cod:'FIL-0011',un:'un',qtd:1}];T.S.osDraft=d;T.formOS()});await p.waitForTimeout(800);
 await p.evaluate(()=>{const x=document.querySelector('.os-pc');x&&x.scrollIntoView({block:'start'})});await p.screenshot({path:`${OUT}/M_mini_app_360.png`});
 const m=await p.evaluate(()=>({e:document.querySelectorAll('.e61-e').length,av:document.querySelectorAll('.os-pc .eqv-av').length,sm:document.querySelector('.os-pc small').innerText}));
 R('mini app 360px: peca da OS igual (frase amarela, sem E, sem marca)',m,m.e===0&&m.av===1&&m.sm==='Do estoque · FIL-0011');await ctx.close()}
console.log(`\n${nok} ok, ${nfa} falhas, erros de pagina: ${errs.length?[...new Set(errs)].join(' / '):'nenhum'}`);await b.close()})();
