// Item 67 (Catalogo de pecas). Uso: node item67.js [frota.html]. SHOTS=<pasta>
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');
html=html.replace('const OS_ON=true;','window.__T=()=>({S,openEq,eqById,openMenu:typeof openMenu==="function"?openMenu:null,goBack});const OS_ON=true;');
const eq=(c,tipo,marca,modelo,x)=>({codigo:c,tipo,marca,modelo,status:'ativo',alocacao:'DM1',area:'Mina',horimetro:100,horimetroData:'2026-12-01',itens:[],...(x||{})});
const seed={'config/mecanicos':{lista:[]},
 'equipamentos/CB-03':eq('CB-03','Caminhao basculante','Mercedes-Benz','Axor 3344'),
 'equipamentos/CB-04':eq('CB-04','Caminhao basculante','Mercedes-Benz','Axor 3344'),
 'equipamentos/CB-05':eq('CB-05','Caminhao basculante','Mercedes-Benz','Axor 3344'),
 'equipamentos/CB-09':eq('CB-09','Caminhao basculante','Volkswagen','Constellation 31.280'),
 'equipamentos/RE-02':eq('RE-02','Retroescavadeira','Cat','416F2'),
 'estoque/a':{desc:'Correia do alternador',ref:'8PK1500',codigo:'8PK1500',alm:'COR-0001',marca:'Gates',qtd:3,un:'un',cat:'COR'},
 'estoque/b':{desc:'Correia ventilador',ref:'6PK2000',codigo:'6PK2000',alm:'COR-0002',marca:'Gates',qtd:0,un:'un',cat:'COR'}};
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,v,ok)=>{if(ok===undefined)ok=!!v;ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(62),typeof v==='string'?v:JSON.stringify(v))};
const OUT=process.env.SHOTS||'/tmp/i67';fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const abrir=async(wd,eu)=>{const ctx=await b.newContext({viewport:{width:wd,height:800},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(eu)}));await p.goto('http://app.test/');await p.waitForTimeout(1500);return {ctx,p}};
const W=(p,ms)=>p.waitForTimeout(ms||300);
const cat=(p,id)=>p.evaluate(id=>(__T().eqById(id).catalogo||[]).map(x=>[x.desc,x.ref,x.marca,x.orig?'O':'A',x.obs].join('|')),id);
const menu=async(p,path)=>{await p.evaluate(()=>document.querySelector('#fab').click());await W(p,250);for(const m of path){await p.evaluate(m=>document.querySelector(`#sheet [data-m="${m}"]`).click(),m);await W(p,300)}};
const fill=async(p,o)=>{for(const [k,v] of Object.entries(o))await p.fill('#sheet #cat-'+k,v)};
const salvar=p=>p.evaluate(()=>document.querySelector('#sheet .hd-pri').click());
const titulo=p=>p.evaluate(()=>document.querySelector('#sheet h2').innerText);
for(const wd of [390,360]){
 const {ctx,p}=await abrir(wd,{uid:'adm',papel:'admin',nome:'Mario'});
 await p.evaluate(()=>__db.doc('equipamentos/CB-03').update({catalogo:null}));
 await menu(p,['frota']);
 const has=await p.evaluate(()=>!!document.querySelector('#sheet [data-m="catp"]'));R(wd+' + › Frota › Catalogo de pecas',has);
 await p.evaluate(()=>document.querySelector('#sheet [data-m="catp"]').click());await W(p);
 R(wd+' escolher TAG',await titulo(p),(await titulo(p))==='Catalogo de pecas');
 await p.fill('#sheet #pe-q','cb03');await W(p,500);
 await p.evaluate(()=>document.querySelector('#sheet [data-pe="CB-03"]').click());await W(p);
 R(wd+' tela Catalogo · CB-03 vazia com + Adicionar no topo',await titulo(p),(await titulo(p))==='Catalogo · CB-03'&&await p.evaluate(()=>!!document.querySelector('#sheet .sh-head #cat-add')));
 await p.evaluate(()=>document.querySelector('#sheet #cat-add').click());await W(p);
 const tf=await p.evaluate(()=>({t:document.querySelector('#sheet h2').innerText,eqs:[...document.querySelectorAll('#sheet .cat-eqs .rl-ck')].map(x=>x.innerText.replace(/\s+/g,' ').trim()),ck:[...document.querySelectorAll('#sheet .cat-eqs input')].some(x=>x.checked)}));
 R(wd+' Peca · CB-03: Todos do modelo + CB-04/CB-05 desmarcados',tf,tf.t==='Peca · CB-03'&&tf.eqs.length===3&&/^Todos Axor 3344 · 2/.test(tf.eqs[0])&&!tf.ck);
 await p.screenshot({path:OUT+'/novo_'+wd+'.png'});
 // obrigatorios
 await salvar(p);await W(p);R(wd+' descricao obrigatoria',await cat(p,'CB-03'),(await cat(p,'CB-03')).length===0);
 await fill(p,{d:'Correia do alternador',r:'8PK-1500',m:'Gates'});
 await p.evaluate(()=>document.querySelector('#sheet [data-call]').click());
 await p.fill('#sheet #cat-q','re02');await W(p,300);await p.evaluate(()=>document.querySelector('#sheet [data-cadd="RE-02"]').click());await W(p);
 const mk=await p.evaluate(()=>[...document.querySelectorAll('#sheet [data-ceq]')].filter(x=>x.checked).map(x=>x.dataset.ceq).join());
 R(wd+' Todos marca 2 e RE-02 pela busca entra marcado',mk,mk==='CB-04,CB-05,RE-02');
 await p.screenshot({path:OUT+'/marcados_'+wd+'.png'});
 await salvar(p);await W(p,600);
 const c3=await cat(p,'CB-03'),c4=await cat(p,'CB-04'),c9=await cat(p,'CB-09'),re=await cat(p,'RE-02');
 R(wd+' salvo na CB-03 e copiado p/ CB-04, CB-05, RE-02 (nao CB-09)',{c3,c4,c9,re},c3.length===1&&c4.length===1&&re.length===1&&!c9.length&&c3[0]==='Correia do alternador|8PK-1500|Gates|O|');
 R(wd+' volta para a lista',await titulo(p),(await titulo(p))==='Catalogo · CB-03');
 const ln=await p.evaluate(()=>document.querySelector('#sheet .cat-r').innerText.replace(/\s+/g,' '));
 R(wd+' linha: descricao, marca · codigo, estoque verde',ln,/Correia do alternador Gates · 8PK-1500.· COR-0001 3 un/.test(ln)&&await p.evaluate(()=>!!document.querySelector('#sheet .cat-s.ok')));
 // repetido
 await p.evaluate(()=>document.querySelector('#sheet #cat-add').click());await W(p);
 await fill(p,{d:'Outra',r:'8pk1500',m:'gates'});await W(p);
 const av=await p.evaluate(()=>document.querySelector('#sheet #cat-w').innerText);R(wd+' repetido: aviso ao digitar',av,/Ja existe no catalogo da CB-03/.test(av));
 await salvar(p);await W(p,400);R(wd+' repetido: nao grava',(await cat(p,'CB-03')).length,(await cat(p,'CB-03')).length===1);
 // alternativa com saldo zero, so na TAG
 await fill(p,{d:'Correia ventilador',r:'6PK2000',m:'Dayco',o:'serve no lugar da Gates'});
 await p.evaluate(()=>document.querySelector('#sheet [data-cto="0"]').click());await salvar(p);await W(p,600);
 const c3b=await cat(p,'CB-03');R(wd+' alternativa so na CB-03',{c3b,c4:await cat(p,'CB-04')},c3b.length===2&&c3b.some(x=>x==='Correia ventilador|6PK2000|Dayco|A|serve no lugar da Gates')&&(await cat(p,'CB-04')).length===1);
 const ord=await p.evaluate(()=>[...document.querySelectorAll('#sheet .cat-r b')].map(x=>x.textContent).join('|'));
 R(wd+' ordem alfanumerica; zerado vermelho; sem pilula Original',ord,ord==='Correia do alternador|Correia ventilador'&&await p.evaluate(()=>!!document.querySelector('#sheet .cat-s.z')&&!/Original|Alternativa/.test(document.querySelector('#sheet #cat-l').innerText)));
 await p.screenshot({path:OUT+'/lista_'+wd+'.png'});
 // editar (copias independentes)
 await p.evaluate(()=>document.querySelector('#sheet [data-catk]').click());await W(p);
 const ed=await p.evaluate(()=>({d:document.querySelector('#sheet #cat-d').value,sem:!document.querySelector('#sheet #cat-eqs'),del:!!document.querySelector('#sheet #cat-del')}));
 R(wd+' editar: preenchido, sem Adicionar tambem em, com Excluir',ed,ed.d==='Correia do alternador'&&ed.sem&&ed.del);
 await p.screenshot({path:OUT+'/editar_'+wd+'.png'});
 await fill(p,{d:'Correia do alternador 2'});await salvar(p);await W(p,600);
 R(wd+' editar vale so na CB-03',{c3:await cat(p,'CB-03'),c4:await cat(p,'CB-04')},(await cat(p,'CB-03')).some(x=>x.startsWith('Correia do alternador 2|'))&&(await cat(p,'CB-04'))[0].startsWith('Correia do alternador|'));
 // excluir
 await p.evaluate(()=>[...document.querySelectorAll('#sheet [data-catk]')].find(x=>/ventilador/.test(x.innerText)).click());await W(p);
 await p.evaluate(()=>document.querySelector('#sheet #cat-del').click());await W(p);
 const cf=await p.evaluate(()=>!!document.querySelector('#sheet #cat-dx [data-yes]'));R(wd+' excluir pede confirmacao',cf);
 await p.evaluate(()=>document.querySelector('#sheet #cat-dx [data-yes]').click());await W(p,600);
 R(wd+' excluido e volta para a lista',{c:await cat(p,'CB-03'),t:await titulo(p)},(await cat(p,'CB-03')).length===1&&(await titulo(p))==='Catalogo · CB-03');
 // enquadramento
 const lay=await p.evaluate(()=>{const bd=document.querySelector('#sheet .sh-body'),h=document.querySelector('#sheet .sh-head h2'),x=document.querySelector('#sheet .tt-x')||h;return {lat:bd.scrollWidth<=bd.clientWidth+1,tt:h.scrollWidth<=h.clientWidth+1&&x.scrollWidth<=x.clientWidth+1}});
 R(wd+' sem rolagem lateral; titulo inteiro',lay,lay.lat&&lay.tt);
 // ficha so mostra
 await p.evaluate(()=>{document.querySelector('#sheet [data-back]').click()});await W(p);
 await p.evaluate(()=>__T().openEq('CB-03'));await W(p,500);
 const fi=await p.evaluate(()=>{const b=[...document.querySelectorAll('#sheet [data-lx]')].find(x=>/Catalogo/.test(x.innerText));if(!b)return null;b.click();const w=b.nextElementSibling;return {txt:b.innerText.replace(/\s+/g,' '),btn:w.querySelectorAll('button').length,div:w.querySelectorAll('div.cat-r').length,ab:!w.hidden}});
 R(wd+' ficha: Catalogo 1 expansivel, linhas sem botao',fi,fi&&/Catalogo 1/.test(fi.txt)&&fi.btn===0&&fi.div===1&&fi.ab);
 await p.evaluate(()=>{const b=[...document.querySelectorAll('#sheet [data-lx]')].find(x=>/Catalogo/.test(x.innerText));b.scrollIntoView({block:'center'})});await W(p,200);await p.screenshot({path:OUT+'/ficha_'+wd+'.png'});
 const sem=await p.evaluate(()=>{__T().openEq('CB-09');return [...document.querySelectorAll('#sheet [data-lx]')].some(x=>/Catalogo/.test(x.innerText))});R(wd+' ficha sem pecas: sem secao',!sem);
 // nenhum caminho fora do +: Editar equipamento sem catalogo
 await ctx.close()}
{seed['equipamentos/CB-04'].catalogo=[{k:'x',desc:'Correia',ref:'8PK1500',marca:'Gates',orig:true}];const {ctx,p}=await abrir(390,{uid:'c',papel:'consulta',nome:'V'});
 await menu(p,['frota']);R('consulta: sem Catalogo de pecas no +',await p.evaluate(()=>!document.querySelector('#sheet [data-m="catp"]')));
 await p.evaluate(()=>__T().goBack&&document.querySelector('#scrim').click());await W(p,200);await p.evaluate(()=>__T().openEq('CB-04'));await W(p,400);R('consulta: ve na ficha',await p.evaluate(()=>[...document.querySelectorAll('#sheet [data-lx]')].some(x=>/Catalogo 1/.test(x.innerText.replace(/\s+/g,' ')))));await ctx.close()}
R('sem erros',errs.join('|'),!errs.length);console.log(`\n${nok} ok, ${nfa} falhas`);await b.close()})();
