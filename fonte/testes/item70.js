// Item 70: lista de Equivalentes da ficha do item (formMov): descricao em cima, "codigo · marca · referencia" embaixo, mesma margem esquerda, saldo a direita.
// Uso: node item70.js [frota.html] [pasta dos prints]. Com a v455 tira os prints de ANTES (verificacoes falham de proposito).
const {chromium}=require('playwright');const fs=require('fs');
const SRC=process.argv[2]||'/home/claude/frota.html',OUT=process.argv[3]||'/tmp/i70';fs.mkdirSync(OUT,{recursive:true});
let html=fs.readFileSync(SRC,'utf8');const fake=fs.readFileSync((process.env.FAKE||__dirname)+'/fakedb.js','utf8');
html=html.replace('const OS_ON=true;','window.__T=()=>({S,formMov});const OS_ON=true;');
const it=(id,o)=>({['estoque/'+id]:{un:'un',minimo:1,qtd:3,tipo:'filtro',...o}});
const seed=Object.assign({
 'config/equivalencias':{pares:[{a:'FCD-2240',b:'PL121',status:'eq'},{a:'FCD-2240',b:'FS1280-REFERENCIA-MUITO-LONGA-1',status:'eq'},{a:'FCD-2240',b:'P550',status:'eq'},{a:'FCD-2240',b:'FF5052',status:'eq'}]}},
 it('W',{codigo:'FCD-2240',ref:'FCD-2240',desc:'Filtro do Combustivel | Diesel',marca:'Wega',qtd:2}),
 it('M',{codigo:'FIL-0080',alm:'FIL-0080',ref:'PL121',desc:'Filtro do combustivel | Diesel',marca:'Mann',qtd:0}),
 it('L',{codigo:'FIL-0050',alm:'FIL-0050',ref:'FS1280-REFERENCIA-MUITO-LONGA-1',desc:'Filtro do combustivel separador de agua com elemento de alta eficiencia e dreno',marca:'Fleetguard Cummins Filtration do Brasil Ltda',qtd:12.5}),
 it('S',{codigo:'FIL-0101',alm:'FIL-0101',ref:'P550',desc:'Filtro sem marca',marca:'',qtd:2}),
 it('T',{codigo:'FIL-0051',alm:'FIL-0051',ref:'FF5052',desc:'Filtro combustivel',marca:'Tecfil',qtd:150,un:'un'})
);
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
const ADM={uid:'adm',papel:'admin',nome:'Mario'};
let nok=0,nfa=0;const R=(k,v,ok)=>{if(ok===undefined)ok=!!v;ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(62),typeof v==='string'?v:JSON.stringify(v))};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
for(const w of [390,360]){
 const ctx=await b.newContext({viewport:{width:w,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(ADM)}));await p.goto('http://app.test/');await p.waitForTimeout(1600);
 await p.evaluate(()=>__T().formMov('W'));await p.waitForTimeout(700);
 await p.evaluate(()=>{const x=[...document.querySelectorAll('[data-lx]')].find(b=>/Equivalentes/.test(b.innerText));x.click();x.scrollIntoView({block:'start'})});await p.waitForTimeout(500);
 await p.screenshot({path:`${OUT}/ficha_equivalentes_${w}.png`});
 const L=await p.evaluate(()=>[...document.querySelectorAll('.eqv-r')].filter(x=>x.offsetParent).map(r=>{const t=r.querySelector('.eqv-t'),n=r.querySelector('.eqv-n'),c=r.querySelector('.es-c'),q=r.querySelector(':scope>b'),R=r.getBoundingClientRect();
   const nr=n&&n.getBoundingClientRect(),cr=c&&c.getBoundingClientRect(),qr=q.getBoundingClientRect(),cut=e=>!!e&&e.scrollWidth>e.clientWidth+1;
   return {n:n&&n.textContent,c:c&&c.textContent,q:q.textContent,qc:q.className,nx:nr&&Math.round(nr.left),cx:cr&&Math.round(cr.left),
     ch:cr&&Math.round(cr.height),nh:nr&&Math.round(nr.height),cod:c&&cut(c.querySelector('.e64-c')),ref:c&&!!c.querySelector('.e64-r')&&cut(c.querySelector('.e64-r'))&&!c.classList.contains('rx'),
     qin:qr.right<=R.right+0.5&&qr.left>=(cr?cr.right:0)-0.5,qmid:Math.abs((qr.top+qr.bottom)/2-(R.top+R.bottom)/2)<3,fora:R.right>innerWidth+0.5||(cr&&cr.right>R.right+0.5)}}));
 const f=x=>L.find(l=>l.c&&l.c.startsWith(x));
 const m=f('FIL-0080');R(`${w}px: FIL-0080 nome = descricao`,m&&m.n,m&&m.n==='Filtro do combustivel | Diesel');
 R(`${w}px: FIL-0080 linha de baixo codigo · marca · referencia`,m&&m.c,m&&m.c==='FIL-0080 · Mann · PL121');
 R(`${w}px: FIL-0080 saldo vermelho 0 un`,m&&m.q+' '+m.qc,m&&m.q==='0 un'&&/eqv-z/.test(m.qc));
 R(`${w}px: nome e linha de baixo na mesma margem`,L.map(l=>[l.nx,l.cx]),L.length===4&&L.every(l=>l.nx===l.cx));
 R(`${w}px: margem igual em todas as linhas`,[...new Set(L.map(l=>l.nx))],new Set(L.map(l=>l.nx)).size===1);
 const s=f('FIL-0101');R(`${w}px: sem marca = codigo · referencia`,s&&s.c,s&&s.c==='FIL-0101 · P550');
 const lg=f('FIL-0050');R(`${w}px: longo: nome ate 2 linhas, codigo e ref inteiros, 1 linha`,lg,!!lg&&lg.nh<=40&&!lg.cod&&!lg.ref&&lg.ch<=22);
 R(`${w}px: saldo a direita, sem sobrepor, nada fora`,L.filter(l=>!l.qin||l.fora).map(l=>l.c),L.every(l=>l.qin&&!l.fora));
 R(`${w}px: saldo verde com saldo`,f('FIL-0051')&&f('FIL-0051').qc,/eqv-ok/.test((f('FIL-0051')||{}).qc||''));
 // toque continua abrindo a ficha do equivalente
 await p.evaluate(()=>[...document.querySelectorAll('.eqv-r')].find(x=>/FIL-0080/.test(x.textContent)).click());await p.waitForTimeout(600);
 const t=await p.evaluate(()=>document.querySelector('#sheet .sh-title, #sheet h2, #sheet .sh-h')?.textContent||document.querySelector('#sheet').innerText.slice(0,60));
 R(`${w}px: toque abre a ficha do FIL-0080`,t,/combustivel \| Diesel/i.test(t)&&await p.evaluate(()=>/PL121/.test(document.querySelector('#sheet').innerText)));
 // outras listas: Ver equivalentes (E) no Estoque
 await p.goto('http://app.test/');await p.waitForTimeout(1600);
 await p.evaluate(()=>{const b=document.querySelector('[data-acc="estoque"]');b&&b.click()});await p.waitForTimeout(600);await p.fill('#esq','fcd');await p.waitForTimeout(700);
 await p.evaluate(()=>{const r=[...document.querySelectorAll('.es-r[data-e61r]')].find(x=>x.offsetParent&&/FCD-2240/.test(x.textContent));r.scrollIntoView({block:'center'});r.querySelector('.e61-e').click()});await p.waitForTimeout(250);
 await p.evaluate(()=>document.querySelector('.e61-p [data-e61v]').click());await p.waitForTimeout(400);await p.screenshot({path:`${OUT}/estoque_ver_equivalentes_${w}.png`});
 const V=await p.evaluate(()=>[...document.querySelectorAll('.e61-p .e61-r')].map(r=>{const n=r.querySelector('.e61-rn'),c=r.querySelector('.es-c');return {n:n.textContent,c:c.textContent,nx:Math.round(n.getBoundingClientRect().left),cx:Math.round(c.getBoundingClientRect().left)}}));
 const v=V.find(x=>/FIL-0080/.test(x.c));R(`${w}px: Estoque › Ver equivalentes ja no padrao`,v,!!v&&v.n==='Filtro do combustivel | Diesel'&&v.c==='FIL-0080 · Mann · PL121'&&V.every(x=>x.nx===x.cx));
 await ctx.close()}
R('sem erros de pagina',errs,errs.length===0);console.log(`\n${nok} ok, ${nfa} falhas`);await b.close()})();
