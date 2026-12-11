// Item 93: Catalogo de pecas: escolher a peca do estoque (ligada), ou digitar a mao.
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
html=html.replace('function rdOpen(o){','function rdOpen(o){if(window.__rdStub)return window.__rdStub(o);').replace('const OS_ON=true;','window.__T=()=>({S,eqById,catLista,catForm,NAV,openEq});const OS_ON=true;');
const eq=(c,x)=>({codigo:c,tipo:'Caminhao basculante',marca:'Mercedes-Benz',modelo:'Axor 3344',status:'ativo',alocacao:'DM1',area:'Mina',horimetro:100,itens:[],...(x||{})});
const seed={'config/mecanicos':{lista:[]},'equipamentos/CB-03':eq('CB-03',{catalogo:[{k:'c0',desc:'Correia ventilador antiga',ref:'XYZ-9',marca:'Dayco',orig:true,obs:''}]}),'equipamentos/CB-04':eq('CB-04'),'equipamentos/CB-05':eq('CB-05'),
 'estoque/a':{desc:'Correia do alternador',ref:'8PK1500',codigo:'8PK1500',alm:'COR-0001',marca:'Gates',qtd:3,un:'un',tipo:'Correia'},
 'estoque/b':{desc:'Filtro de oleo',ref:'W950',codigo:'W950',alm:'FIL-0012',marca:'Mann',qtd:0,un:'un',tipo:'Filtro'},
 'estoque/k':{desc:'Kit preventiva',kit:true,alm:'KIT-CB-AXOR-250H',qtd:1,itens:[]}};
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>window.__PWA=true;${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(62),JSON.stringify(v))};const igual=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const ctx=await b.newContext({viewport:{width:WD,height:844},deviceScaleFactor:2,ignoreHTTPSErrors:true});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await ctx.route('https://app.test/**',r=>r.fulfill({contentType:'text/html',body:page({uid:'adm',papel:'admin',nome:'Mario'})}));await p.goto('https://app.test/');await p.waitForTimeout(1600);
const W=ms=>p.waitForTimeout(ms||400);const tt=()=>p.evaluate(()=>((document.querySelector('#sheet .sh-tt')||{}).innerText||'').replace(/\s+/g,' '));
const cat=id=>p.evaluate(id=>JSON.parse(JSON.stringify(__T().eqById(id).catalogo||[])),id);
const val=()=>p.evaluate(()=>['d','r','m'].map(k=>{const i=document.querySelector('#sheet #cat-'+k);return [i.value,i.readOnly]}));
await p.evaluate(()=>__T().catLista('CB-03'));await W(500);
await p.evaluate(()=>document.querySelector('#cat-add').click());await W(500);
R('Formulario: primeiro campo "Do estoque"',await p.evaluate(()=>document.querySelector('#cat-f .f').innerText.split('\n')[0]),await p.evaluate(()=>/^Do estoque/.test(document.querySelector('#cat-f .f').innerText)&&!!document.querySelector('#cat-eb')));
await p.fill('#cat-o','obs teste');await p.evaluate(()=>document.querySelector('#cat-eqs [data-ceq="CB-04"]').click());
await p.screenshot({path:`/tmp/t93-form-${WD}.png`});
await p.evaluate(()=>document.querySelector('#cat-eb').click());await W(500);
R('Tela propria "Do estoque · CB-03"',await tt(),/Do estoque · CB-03/.test(await tt()));
const lst=await p.evaluate(()=>[...document.querySelectorAll('#cp-l [data-cpk]')].map(b=>b.dataset.cpk));
R('Lista do estoque, kits fora',lst,igual(lst.sort(),['a','b']));
R('Leitor QR ao lado da busca',null,await p.evaluate(()=>{const q=document.querySelector('.cat-ps .search'),c=document.querySelector('#cp-cam');return !!c&&Math.abs(q.getBoundingClientRect().top-c.getBoundingClientRect().top)<4}));
R('"Nao esta no estoque · digitar a mao" no fim',null,await p.evaluate(()=>{const m=document.querySelector('#cp-man'),l=document.querySelector('#cp-l');return !!m&&m.getBoundingClientRect().top>=l.getBoundingClientRect().bottom-1}));
await p.fill('#cp-q','12');await W(300);
R('Busca pelo codigo almoxarifado sem zeros (12 = FIL-0012)',await p.evaluate(()=>[...document.querySelectorAll('#cp-l [data-cpk]')].map(b=>b.dataset.cpk)),await p.evaluate(()=>(document.querySelector('#cp-l [data-cpk]')||{}).dataset.cpk==='b'));
await p.screenshot({path:`/tmp/t93-busca-${WD}.png`});
await p.fill('#cp-q','alternador');await W(300);
await p.evaluate(()=>document.querySelector('#cp-l [data-cpk="a"]').click());await W(600);
R('Escolhido: volta ao formulario',await tt(),/Peca · CB-03/.test(await tt()));
let v=await val();R('Descricao, Codigo e Marca do item e travados',v,igual(v,[['Correia do alternador',true],['8PK1500',true],['Gates',true]]));
R('Campo mostra o item com ✕',await p.evaluate(()=>document.querySelector('.cat-ei')&&document.querySelector('.cat-ei').innerText.replace(/\s+/g,' ')),await p.evaluate(()=>!!document.querySelector('.cat-ei #cat-ex')&&/Correia do alternador/.test(document.querySelector('.cat-ei').innerText)));
R('O que foi digitado/marcado antes continua',await p.evaluate(()=>[document.querySelector('#cat-o').value,document.querySelector('#cat-eqs [data-ceq="CB-04"]').checked]),await p.evaluate(()=>document.querySelector('#cat-o').value==='obs teste'&&document.querySelector('#cat-eqs [data-ceq="CB-04"]').checked));
await p.screenshot({path:`/tmp/t93-ligado-${WD}.png`});
await p.evaluate(()=>document.querySelector('#sheet .hd-pri, #sheet .sh-foot .btn.pri').click());await W(700);
let c3=await cat('CB-03'),c4=await cat('CB-04');const lig=c3.find(x=>x.est==='a');
R('Salvo ligado ao item (campo est) + copia em CB-04 ligada',[lig&&[lig.desc,lig.ref,lig.marca,lig.est,lig.obs],c4.map(x=>x.est)],!!lig&&lig.obs==='obs teste'&&igual(c4.map(x=>x.est),['a']));
// repetido bloqueia na tela de escolha
await p.evaluate(()=>{__T().NAV.length=0;__T().catLista('CB-03')});await W(400);await p.evaluate(()=>document.querySelector('#cat-add').click());await W(400);
await p.evaluate(()=>document.querySelector('#cat-eb').click());await W(400);await p.evaluate(()=>document.querySelector('#cp-l [data-cpk="a"]').click());await W(400);
R('Repetido: bloqueia com aviso na tela onde se escolhe',[await tt(),await p.evaluate(()=>(document.querySelector('#cp-av')||{}).innerText)],/Do estoque/.test(await tt())&&await p.evaluate(()=>/Ja esta no catalogo da CB-03/.test(document.querySelector('#cp-av').innerText)));
// nao esta no estoque: texto vai para codigo
await p.fill('#cp-q','CORR-777');await W(300);await p.evaluate(()=>document.querySelector('#cp-man').click());await W(500);
v=await val();R('"Nao esta no estoque": formulario vazio, texto em Codigo, livre',v,igual(v,[['',false],['CORR-777',false],['',false]]));
// escolher por QR (leitor simulado)
await p.evaluate(()=>{window.__rdStub=o=>{o.use({item:__T().S.estoqueAll.find(x=>x.id==='b')})}});
await p.evaluate(()=>document.querySelector('#cat-eb').click());await W(400);await p.evaluate(()=>document.querySelector('#cp-cam').click());await W(600);
v=await val();R('Escolher pelo QR liga o item',v,igual(v,[['Filtro de oleo',true],['W950',true],['Mann',true]]));
// ✕ destrava mantendo os valores
await p.evaluate(()=>document.querySelector('#cat-ex').click());await W(500);
v=await val();R('✕ desfaz a escolha e mantem os valores para editar',v,igual(v,[['Filtro de oleo',false],['W950',false],['Mann',false]])&&await p.evaluate(()=>!!document.querySelector('#cat-eb')));
await p.fill('#cat-d','Filtro oleo (digitado)');await p.evaluate(()=>document.querySelector('#sheet .hd-pri').click());await W(600);
c3=await cat('CB-03');const dig=c3.find(x=>x.desc==='Filtro oleo (digitado)');R('Peca digitada salva sem ligacao',dig&&[dig.ref,dig.est],!!dig&&!('est' in dig));
// renomear o item do estoque: catalogo acompanha (lista e ficha)
await p.evaluate(async()=>{await __db.doc('estoque/a').update({desc:'Correia alternador 8PK',marca:'Contitech'})});await W(500);
await p.evaluate(()=>{__T().NAV.length=0;__T().catLista('CB-03')});await W(400);
const ln=await p.evaluate(()=>[...document.querySelectorAll('#cat-l .cat-r')].map(r=>r.innerText.replace(/\s+/g,' ')));
R('Item renomeado: lista do catalogo acompanha (nome, marca, saldo)',ln,ln.some(x=>/Correia alternador 8PK/.test(x)&&/Contitech/.test(x)&&/COR-0001/.test(x)&&/saldo 3/.test(x)));
await p.screenshot({path:`/tmp/t93-lista-${WD}.png`});
await p.evaluate(()=>{__T().NAV.length=0;__T().openEq('CB-03')});await W(600);await p.evaluate(()=>{const b=[...document.querySelectorAll('#sheet [data-lx]')].find(x=>/Catalogo/.test(x.innerText));b&&b.click()});await W(300);
const fc=await p.evaluate(()=>[...document.querySelectorAll('#sheet .cat-r')].map(r=>r.innerText.replace(/\s+/g,' ')));
R('Ficha acompanha tambem',fc,fc.some(x=>/Correia alternador 8PK/.test(x)));
// editar peca ligada: abre ligada
await p.evaluate(()=>{__T().NAV.length=0;__T().catLista('CB-03')});await W(400);
await p.evaluate(()=>{const b=[...document.querySelectorAll('#cat-l [data-catk]')].find(x=>/8PK/.test(x.innerText));b.click()});await W(500);
v=await val();R('Editar peca ligada: mostra dados atuais, travados',v,igual(v,[['Correia alternador 8PK',true],['8PK1500',true],['Contitech',true]]));
// item excluido
await p.evaluate(async()=>{await __db.doc('estoque/a').delete()});await W(500);
await p.evaluate(()=>{__T().NAV.length=0;__T().catLista('CB-03')});await W(400);
const ln2=await p.evaluate(()=>[...document.querySelectorAll('#cat-l .cat-r')].map(r=>r.innerText.replace(/\s+/g,' ')));
R('Item excluido: fica com os ultimos dados copiados',ln2,ln2.some(x=>/Correia do alternador/.test(x)&&/Gates/.test(x)));
const fit=await p.evaluate(()=>document.querySelector('#sheet .sh-body').scrollWidth<=document.querySelector('#sheet .sh-body').clientWidth+1);R(`Nada sai da tela (${WD} px)`,fit,fit);
R('Sem erros na pagina',errs,errs.length===0);
console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})();
