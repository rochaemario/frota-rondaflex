// Item 94: plano de preventiva so mexe em preventiva (Qtd, Intervalo, Reprogramar, Remover); origem obrigatoria (estoque ou catalogo do equipamento).
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
html=html.replace('const OS_ON=true;','window.__T=()=>({S,eqById,formEq,NAV});const OS_ON=true;');
const it=(pid,o)=>({pid,qtd:1,un:'un',ivSel:250,ultimaH:'',ultimaData:'',proxH:'',...o});
const seed={'config/mecanicos':{lista:[]},
 'estoque/a':{desc:'Filtro de oleo',ref:'WK7230',codigo:'WK7230',alm:'FIL-0001',marca:'Mann',qtd:4,un:'un',tipo:'Filtro'},
 'estoque/b':{desc:'Filtro de ar primario',ref:'C25710',codigo:'C25710',alm:'FIL-0002',marca:'Mann',qtd:0,un:'un',tipo:'Filtro'},
 'estoque/c':{desc:'Correia do alternador',ref:'8PK1500',codigo:'8PK1500',alm:'COR-0001',marca:'Gates',qtd:2,un:'un',tipo:'Correia'},
 'equipamentos/CB-14':{codigo:'CB-14',tipo:'Caminhao basculante',marca:'MB',modelo:'Axor',status:'ativo',intervaloPrev:250,horimetro:500,horimetroData:'2026-12-09',
   catalogo:[{k:'k1',desc:'Correia do ventilador',ref:'6PK2000',marca:'Dayco',orig:true},{k:'k2',desc:'Correia do alternador',ref:'8PK1500',marca:'Gates',orig:true,est:'c'}],
   itens:[it('p1',{desc:'Filtro combustivel',tipo:'filtro',espec:'PSC72/2',estoqueId:'a'}),it('p2',{desc:'Filtro antigo livre',tipo:'filtro',espec:'XX-1'})]},
 'equipamentos/CB-15':{codigo:'CB-15',tipo:'Caminhao basculante',marca:'MB',modelo:'Axor',status:'ativo',intervaloPrev:250,horimetro:100,catalogo:[{k:'z9',desc:'Correia do ventilador',ref:'6PK2000',marca:'Dayco'}],
   itens:[it('q1',{desc:'Correia do ventilador',tipo:'outro',espec:'6PK2000',catK:'z9'}),it('q2',{desc:'Filtro de ar primario',tipo:'filtro',espec:'C25710',estoqueId:'b'})]}};
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(62),JSON.stringify(v))};const igual=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const ctx=await b.newContext({viewport:{width:WD,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page({uid:'adm',papel:'admin',nome:'Mario'})}));await p.goto('http://app.test/');await p.waitForTimeout(1600);
const W=ms=>p.waitForTimeout(ms||400);
const rows=()=>p.evaluate(()=>[...document.querySelectorAll('#sheet .pe2')].map(r=>[r.querySelector('[data-pn]').innerText,r.querySelector('[data-pc]').innerText.replace(/\s+/g,' '),r.querySelector('[data-pq]').innerText]));
const abre=nm=>p.evaluate(nm=>{const r=[...document.querySelectorAll('#sheet .pe2')].find(x=>x.querySelector('[data-pn]').innerText.includes(nm));r.querySelector('[data-trh]').click();r.scrollIntoView({block:'center'})},nm);
const salvar=()=>p.evaluate(()=>{/* item 105 */document.querySelectorAll('select.ivs').forEach(s=>{if(s.value==='__'){s.value='500';s.dispatchEvent(new Event('change',{bubbles:true}))}});document.querySelector('#sheet .hd-pri').click()});
const itens=id=>p.evaluate(id=>JSON.parse(JSON.stringify(__T().eqById(id).itens)),id);
await p.evaluate(()=>__T().formEq('CB-14'));await W(700);
let L=await rows();
R('Linha fechada no padrao do item (nome; codigo · marca · referencia), nunca a Especificacao',L,L.some(x=>x[0]==='Filtro de oleo'&&/FIL-0001 · Mann · WK7230/.test(x[1])&&!/PSC72/.test(x[1])));
R('Item antigo sem origem: aviso "Sem item do estoque" na linha',L,L.some(x=>x[0]==='Filtro antigo livre'&&/Sem item do estoque/.test(x[1])));
await abre('Filtro de oleo');await W(300);
const campos=await p.evaluate(()=>{const r=[...document.querySelectorAll('#sheet .pe2')].find(x=>x.querySelector('[data-pn]').innerText==='Filtro de oleo');
  return {inputs:[...r.querySelectorAll('.pe-b input,.pe-b select')].filter(i=>i.offsetParent).map(i=>i.dataset.p||i.className||i.tagName),botoes:[...r.querySelectorAll('.pe-b button')].filter(x=>x.offsetParent).map(x=>x.innerText.trim()),peca:r.querySelector('.pe-pc').innerText.replace(/\s+/g,' '),lbl:[...r.querySelectorAll('.pe-b label')].map(l=>l.innerText.split('\n')[0])}});
R('Aberto: editaveis so Qtd, Intervalo, Reprogramar e Remover',campos,igual(campos.inputs,['qtd','SELECT','ivs'])/* item 100: + Compartimento */&&campos.botoes.includes('Remover do plano')&&!campos.lbl.some(l=>/Descricao|Tipo|Especificacao|Unid|Estoque/.test(l)));
R('Peca so para leitura com os dados atuais do estoque',campos.peca,/Filtro de oleo/.test(campos.peca)&&/FIL-0001 · Mann · WK7230/.test(campos.peca));
await p.screenshot({path:`/tmp/t94-aberto-${WD}.png`});
// adicionar: sem "sem ligar"; estoque + grupo Catalogo CB-14 (so o que nao esta no estoque)
await p.fill('#p-q','correia');await W(300);
const sug=await p.evaluate(()=>({livre:!!document.querySelector('#p-livre'),st:[...document.querySelectorAll('#p-qh [data-pk]')].map(b=>b.dataset.pk),cg:(document.querySelector('#p-qh .pe-cg')||{}).innerText,cat:[...document.querySelectorAll('#p-qh [data-pck]')].map(b=>b.dataset.pck)}));
R('Busca: sem o botao "sem ligar ao estoque"',sug.livre,!sug.livre);
R('Busca: itens do estoque + grupo "Catalogo CB-14" so com pecas fora do estoque',sug,igual(sug.st,['c'])&&/Catalogo CB-14/i.test(sug.cg||'')&&igual(sug.cat,['k1']));
await p.screenshot({path:`/tmp/t94-busca-${WD}.png`});
await p.evaluate(()=>document.querySelector('#p-qh [data-pck="k1"]').click());await W(400);
await p.fill('#p-q','8pk');await W(300);await p.evaluate(()=>document.querySelector('#p-qh [data-pk="c"]').click());await W(400);
await p.fill('#p-q','zzzz-nada');await W(300);
R('Nada encontrado: mensagem curta',await p.evaluate(()=>document.querySelector('#p-qh').innerText),await p.evaluate(()=>/Nada encontrado\. Cadastre a peca em \+ › Estoque ou no Catalogo de pecas\./.test(document.querySelector('#p-qh').innerText)));
await p.fill('#p-q','');
// Escolher no item antigo
await abre('Filtro antigo livre');await W(300);
await p.evaluate(()=>{const r=[...document.querySelectorAll('#sheet .pe2')].find(x=>x.querySelector('[data-pn]').innerText==='Filtro antigo livre');r.querySelector('[data-pesc]').click()});await W(300);
await p.evaluate(()=>{const i=document.querySelector('#sheet [data-pescq]');i.value='C25710';i.dispatchEvent(new Event('input'))});await W(300);
await p.evaluate(()=>document.querySelector('#sheet .pe-esc [data-pk="b"]').click());await W(400);
L=await rows();R('Escolher liga o item antigo ao estoque',L.map(x=>x[0]),L.some(x=>x[0]==='Filtro de ar primario')&&!L.some(x=>x[0]==='Filtro antigo livre'));
await salvar();await W(800);
let I=await itens('CB-14');const g=pid=>I.find(x=>x.pid===pid);
R('Salvo: p1 continua ligado ao WK7230 (campos antigos gravados)',g('p1')&&[g('p1').estoqueId,g('p1').espec,g('p1').desc],g('p1')&&g('p1').estoqueId==='a'&&g('p1').espec==='PSC72/2');
R('Salvo: antigo ligado (estoqueId b, intervalo mantido)',g('p2')&&[g('p2').estoqueId,g('p2').desc,g('p2').ivSel],g('p2')&&g('p2').estoqueId==='b'&&g('p2').desc==='Filtro de ar primario'&&g('p2').ivSel===250);
const k1=I.find(x=>x.catK==='k1'),c3=I.find(x=>x.estoqueId==='c');
R('Salvo: peca do catalogo sem estoque (catK, sem baixa, un)',k1&&[k1.catK,k1.estoqueId,k1.un,k1.desc],!!k1&&!k1.estoqueId&&k1.un==='un');
R('Salvo: peca do estoque (8PK1500)',c3&&[c3.estoqueId,c3.desc],!!c3);
// catalogo ligado ao estoque conta como item do estoque: buscar k2 nao aparece no grupo do catalogo (aparece como estoque c)
await p.evaluate(()=>__T().formEq('CB-14'));await W(700);await p.fill('#p-q','alternador');await W(300);
R('Peca do catalogo ligada ao estoque aparece como item do estoque',await p.evaluate(()=>[[...document.querySelectorAll('#p-qh [data-pk]')].map(b=>b.dataset.pk),[...document.querySelectorAll('#p-qh [data-pck]')].map(b=>b.dataset.pck)]),await p.evaluate(()=>!document.querySelector('#p-qh [data-pck="k2"]')&&!!document.querySelector('#p-qh [data-pk="c"]')));
await p.evaluate(()=>document.querySelector('#p-qh [data-pk="c"]').click());await W(400);
R('Repetido nao entra (ja esta no plano)',(await rows()).filter(x=>/Correia do alternador/.test(x[0])).length,(await rows()).filter(x=>/Correia do alternador/.test(x[0])).length===1);
await p.fill('#p-q','');
// item do estoque renomeado: plano acompanha
await p.evaluate(async()=>{await __db.doc('estoque/a').update({desc:'Filtro lubrificante',marca:'Fleetguard'})});await W(500);
await p.evaluate(()=>{__T().NAV.length=0;__T().formEq('CB-14')});await W(700);L=await rows();
R('Item do estoque renomeado: plano acompanha',L,L.some(x=>x[0]==='Filtro lubrificante'&&/Fleetguard/.test(x[1])));
// Qtd muda e salva; nada mais
await abre('Filtro lubrificante');await W(200);
await p.evaluate(()=>{const r=[...document.querySelectorAll('#sheet .pe2')].find(x=>x.querySelector('[data-pn]').innerText==='Filtro lubrificante');const q=r.querySelector('[data-p="qtd"]');q.value='2';q.dispatchEvent(new Event('input',{bubbles:true}))});await W(200);
R('Qtd atualiza a linha',(await rows()).find(x=>x[0]==='Filtro lubrificante')[2],/^2 un$/.test((await rows()).find(x=>x[0]==='Filtro lubrificante')[2]));
await salvar();await W(800);I=await itens('CB-14');
R('Qtd salva',g('p1')&&I.find(x=>x.pid==='p1').qtd,I.find(x=>x.pid==='p1').qtd===2);
// copiar de outro equipamento (CB-15 tem peca do catalogo z9 = mesma chave de k1 aqui) 
await p.evaluate(()=>{__T().NAV.length=0;__T().formEq('CB-14')});await W(700);
// remove k1 pra testar mapeamento
await p.evaluate(()=>{const r=[...document.querySelectorAll('#sheet .pe2')].find(x=>x.dataset.catk==='k1');r.querySelector('[data-trh]').click();r.querySelector('[data-rm]').click()});await W(300);
await p.evaluate(()=>document.querySelector('#p-copy').click());await W(300);
await p.evaluate(()=>{const s=document.querySelector('#p-src');s.value='CB-15';s.dispatchEvent(new Event('change'))});await W(500);
L=await rows();R('Copiar de outro equipamento: peca do catalogo liga a do catalogo deste',L,L.some(x=>x[0]==='Correia do ventilador'&&/Dayco · 6PK2000/.test(x[1])));
await p.screenshot({path:`/tmp/t94-lista-${WD}.png`});
const fit=await p.evaluate(()=>document.querySelector('#sheet .sh-body').scrollWidth<=document.querySelector('#sheet .sh-body').clientWidth+1);R(`Nada sai da tela (${WD} px)`,fit,fit);
R('Sem erros na pagina',errs,errs.length===0);
console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})();
