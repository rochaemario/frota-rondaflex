// Itens 98 e 99: Kit > Comprar com "Quantos kits?" (Kit pronto / Itens para montar) e itens da lista com nome, codigo, marca e unidade; "Concluir" no topo da Lista de compra.
// Uso: node item98.js [frota.html] [largura]  (padrao /home/claude/frota.html, 390)
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
html=html.replace('const OS_ON=true;','window.__T=()=>({S,formMov,openCart,closeSheet,NAV});const OS_ON=true;');
const S_=(ref,alm,desc,un,qtd)=>({ref,alm,desc,marca:'Fleetguard',tipo:'filtro',un,minimo:0,qtd});
const seed={
 'estoque/A':S_('LF3000','FIL-0001','Filtro do oleo','un',1),   // 1 por kit, tem 1
 'estoque/B':S_('FS1000','FIL-0002','Filtro combustivel','un',0), // 2 por kit, tem 0
 'estoque/C':{...S_('15W40','LUB-0005','Oleo 15W-40','L',10),tipo:'oleo'}, // 18 L por kit, tem 10
 'estoque/D':S_('AF25','FIL-0003','Filtro de ar','un',5),        // 1 por kit, tem 5
 'estoque/K':{kit:true,alm:'KIT-0001',codigo:'KIT-0001',desc:'KIT-PC-966L-500H',marca:'Rondaflex',un:'kit',qtd:0,minimo:1,kTipo:'PC',kRot:'500H',kModelo:'966L',comps:[{id:'A',qtd:1},{id:'B',qtd:2},{id:'C',qtd:18},{id:'D',qtd:1}]},
 'estoque/K2':{kit:true,alm:'KIT-0002',codigo:'KIT-0002',desc:'KIT-PC-966L-250H',marca:'Rondaflex',un:'kit',qtd:0,minimo:1,comps:[{id:'D',qtd:1}]},
 'config/compras':{itens:[]}};
const page=(eu,sd)=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(sd||seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
const ADM={uid:'adm',papel:'admin',nome:'Mario'};
let nok=0,nfa=0;const R=(k,v,exp)=>{const ok=exp===undefined?v===true:v===exp;ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(70),typeof v==='string'?v:JSON.stringify(v))};
const OUT='/tmp/t98';fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const ctx=await b.newContext({viewport:{width:WD,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(ADM)}));await p.goto('http://app.test/');await p.waitForTimeout(1800);
const W=t=>p.waitForTimeout(t||300);
const tx=sel=>p.evaluate(s=>{const e=document.querySelector(s);return e?e.textContent.trim():null},sel);
const cart=()=>p.evaluate(()=>__T().S.cart.map(c=>({k:c.k,q:c.qtd,un:c.un,pr:!!c.kitPronto,kit:c.kit||''})));
const abreKit=async id=>{await p.evaluate(i=>{__T().NAV.length=0;__T().formMov(i)},id);await W(500)};
await abreKit('K');
R('Tela do kit tem Comprar',await tx('#km-l'),'Comprar');
await p.click('#km-l');await W();
R('Abre "Comprar" com subtitulo = nome do kit',await p.evaluate(()=>document.querySelector('.sh-head h2').textContent+' | '+document.querySelector('.sh-head .sub').textContent),'Comprar | KIT-PC-966L-500H');
R('Comeca em 1 kit, − desligado',await p.evaluate(()=>document.querySelector('#kc-q').value+'|'+document.querySelector('.kc98-n [data-d="-1"]').disabled),'1|true');
R('Kit pronto: "1 × KIT-..."',await tx('#kc-kl'),'1 × KIT-PC-966L-500H');
R('Itens para montar (1 kit): 2 faltando (B e C)',await tx('#kc-il'),'2 itens faltando');
await p.click('.kc98-n [data-d="1"]');await p.click('.kc98-n [data-d="1"]');await W(100);
R('+ duas vezes = 3; linhas mudam na hora',await p.evaluate(()=>[document.querySelector('#kc-q').value,document.querySelector('#kc-kl').textContent,document.querySelector('#kc-il').textContent].join(' | ')),'3 | 3 × KIT-PC-966L-500H | 3 itens faltando');
await p.fill('#kc-q','5');await W(100);
R('Digitar 5 atualiza',await tx('#kc-kl'),'5 × KIT-PC-966L-500H');
await p.screenshot({path:OUT+'/comprar-'+WD+'.png'});
const larg=await p.evaluate(()=>[...document.querySelectorAll('.sheet *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>innerWidth+1}).length);
R('Nada passa da largura da tela ('+WD+' px)',larg===0);
await p.fill('#kc-q','3');await W(100);
await p.click('#kc-its');await W(600);
R('Itens para montar volta para a tela do kit',await p.evaluate(()=>!!document.querySelector('#km-l')));
let c=await cart();
R('Lista: B 6 un, C 44 L, A 2 un (3 kits − estoque), D fora',c.map(x=>x.k+':'+x.q+x.un).sort().join(','),'s:A:2un,s:B:6un,s:C:44L');
R('Itens do kit ligados ao kit (agrupados)',c.every(x=>x.kit==='K'));
// Kit pronto
await p.click('#km-l');await W();await p.click('.kc98-n [data-d="1"]');await W(100);
await p.click('#kc-kit');await W(600);c=await cart();
R('Kit pronto entra como 1 linha do kit, qtd 2',JSON.stringify(c.find(x=>x.k==='s:K')),JSON.stringify({k:'s:K',q:2,un:'kit',pr:true,kit:''}));
// mesmo kit pronto com mais kits sobe a quantidade
await p.click('#km-l');await W();await p.fill('#kc-q','4');await W(100);await p.click('#kc-kit');await W(600);c=await cart();
R('De novo com 4: a linha sobe para 4 (sem duplicar)',c.filter(x=>x.k==='s:K').map(x=>x.q).join(','),'4');
// nada faltando
await abreKit('K2');await p.click('#km-l');await W();
R('Kit com estoque: 1 kit = Nada faltando, opcao apagada',await p.evaluate(()=>document.querySelector('#kc-il').textContent+'|'+document.querySelector('#kc-its').disabled),'Nada faltando|true');
await p.fill('#kc-q','6');await W(100);
R('6 kits: passa a faltar (1 item)',await p.evaluate(()=>document.querySelector('#kc-il').textContent+'|'+document.querySelector('#kc-its').disabled),'1 item faltando|false');
// Lista de compra: kit pronto continua 1 linha; itens com nome, codigo, marca e unidade; Concluir no topo
await p.evaluate(()=>{__T().NAV.length=0;__T().openCart()});await W(600);c=await cart();
R('Ao abrir a lista o kit pronto nao vira itens',c.filter(x=>x.k==='s:K').length===1&&c.length===4);
const rows=await p.evaluate(()=>[...document.querySelectorAll('.ct-r .ct-i')].map(e=>e.innerText.replace(/\s+/g,' ').trim()));
R('Linhas com nome, codigo e marca (nenhum "Item")',rows.every(r=>!/^Item\b/.test(r))&&rows.some(r=>r.includes('Filtro combustivel')&&r.includes('FS1000')&&r.includes('Fleetguard')));
R('Linha do kit pronto',rows.some(r=>r.startsWith('KIT-PC-966L-500H')));
R('Unidades na lista',await p.evaluate(()=>[...document.querySelectorAll('.ct-v')].map(e=>e.value+(e.nextElementSibling.className==='qt97-u'?e.nextElementSibling.textContent:'')).sort().join(',')),'2un,44L,4kit,6un');
R('"Concluir" no topo, ao lado do titulo',await p.evaluate(()=>{const b=document.querySelector('.sh-head #ct-ok');return b?b.textContent.trim()+'|'+!document.querySelector('.sh-foot #ct-ok'):'nao'}),'Concluir|true');
await p.screenshot({path:OUT+'/lista-'+WD+'.png'});
await p.click('#ct-ok');await W(800);
const ls=await p.evaluate(async()=>{const q=await window.__db.collection('listas').get();return q.docs.map(d=>d.data().itens.map(i=>i.desc+'|'+i.cod+'|'+i.marca+'|'+i.qtd+i.un))[0]});
R('Lista concluida guarda nome, codigo, marca, unidade (4 linhas)',ls&&ls.length===4&&ls.includes('Oleo 15W-40|15W40|Fleetguard|44L')&&ls.includes('KIT-PC-966L-500H|KIT-0001|Rondaflex|4kit'));
R('Sem erros de JavaScript',errs.length===0||errs.join(' | '),true);
console.log(`\n${nok} ok, ${nfa} falha(s)`);await b.close();process.exit(nfa?1:0)})();
