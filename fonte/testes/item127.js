// Item 127: fila de etiquetas com a busca fixa no topo, resultados na tela e a mais recente em cima.
// Uso: node item127.js [frota.html] [largura]
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
html=html.replace('const OS_ON=true;','window.__T=()=>({S,NAV,openEtq,etqAdd,saveEtq,closeSheet,formMov,stById});const OS_ON=true;');
const seed={'config/etiquetas':{itens:[]}};
for(let k=1;k<=24;k++){const c=String(k).padStart(4,'0');seed['estoque/i'+k]={cat:'FIL',alm:'FIL-'+c,desc:'Filtro numero '+k+(k===3?' com nome bem comprido para cortar':''),ref:'REF'+k,marca:'Cat',tipo:'filtro',un:'un',minimo:0,qtd:1}}
seed['estoque/m1']={cat:'MAN',alm:'MAN-0001',desc:'Mangueira hidraulica',ref:'',marca:'Oficina',tipo:'outro',un:'un',minimo:0,qtd:1};
const page=`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu={uid:'adm',papel:'admin',nome:'Mario'}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,v,exp)=>{const ok=JSON.stringify(v)===JSON.stringify(exp);ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(66),JSON.stringify(v)+(ok?'':'  esperado '+JSON.stringify(exp)))};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];const ctx=await b.newContext({viewport:{width:WD,height:844},deviceScaleFactor:2});
await ctx.route('**/*',r=>r.request().url().startsWith('http://app.test')?r.fulfill({contentType:'text/html',body:page}):r.abort());const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://app.test/');await p.waitForTimeout(1500);
const E=f=>p.evaluate(f),W=t=>p.waitForTimeout(t||300);
const ord=()=>E(()=>[...document.querySelectorAll('#sheet .etq-cds .etq-cod')].map(x=>x.textContent));
const fila=()=>E(()=>__store['config/etiquetas'].itens.map(e=>__T().stById(e.id).alm+'x'+e.q));
const vis=()=>E(()=>{const vh=innerHeight,ok=el=>{if(!el)return false;const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=vh&&r.height>0},hit=document.querySelector('#etq-pick .ct-hit');
  const c=document.querySelector('.etq-cds .etq-r'),top=document.elementFromPoint(innerWidth/2,c?c.querySelector('.etq-cod').getBoundingClientRect().top+4:0);
  return {busca:ok(document.querySelector('#etq-pick .ct-c')),res:hit.children.length?ok(hit):null,cod:c?ok(c.querySelector('.etq-cod'))&&ok(c.querySelector('.etq-l2')):null,naoCoberto:c?!!(top&&c.contains(top)):null}});
const busca=async(t,enter)=>{await p.fill('#etq-pick .ct-c',t);await W(350);if(enter){await p.press('#etq-pick .ct-c','Enter')}else await p.click('#etq-pick [data-ad]');await W(500)};
// vazia
await E(()=>__T().openEtq());await W();
R('Fila vazia: busca no topo e texto novo',await E(()=>[document.querySelector('#sheet .sh-body').firstElementChild.className,document.querySelector('#sheet .empty').textContent]),['etq-top','Ponha itens na fila pela busca, pela tela do item ou pelo relatorio do estoque.']);
await busca('ref5');R('Busca por toque: entra',await ord(),['FIL-0005']);
R('Depois de adicionar: busca limpa, com foco, sem resultados',await E(()=>{const c=document.querySelector('#etq-pick .ct-c');return [c.value,document.activeElement===c,document.querySelector('#etq-pick .ct-hit').children.length]}),['',true,0]);
await busca('ref2',true);R('Enter: entra em cima',await ord(),['FIL-0002','FIL-0005']);
// 20 etiquetas
await E(()=>{const L=[];for(let k=24;k>=7;k--)if(k!==20)L.push({id:'i'+k,w:100,h:60,q:1});return __T().saveEtq([...__store['config/etiquetas'].itens,...L])});await E(()=>{__T().closeSheet();__T().openEtq()});await W();
R('Fila ja gravada: a ultima gravada em cima',(await ord()).slice(0,3),['FIL-0007','FIL-0008','FIL-0009']);
// rolar ate o fim: busca continua a mostra
await E(()=>{const b=document.querySelector('#sheet .sh-body');b.scrollTop=b.scrollHeight});await W(200);R('Rolando a fila: busca fixa no topo',(await vis()).busca,true);
await busca('ref20');R('Novo com 20 na fila: vai para cima e a fila volta ao topo',[(await ord())[0],(await ord()).length,await E(()=>document.querySelector('#sheet .sh-body').scrollTop)],['FIL-0020',20,0]);
R('Cartao novo logo abaixo da busca',(await vis()).cod,true);
// repetido sobe e soma
await busca('ref5');R('Repetido: soma 1 copia e sobe',[(await ord())[0],(await ord()).length,(await fila()).slice(-1)[0]],['FIL-0005',20,'FIL-0005x2']);
// teclado aberto (tela menor)
for(const H of [WD===360?440:520]){await p.setViewportSize({width:WD,height:H});await W(300);await p.fill('#etq-pick .ct-c','filtro');await W(400);
  R(`Teclado aberto (${WD}x${H}): busca, resultados e o cartao mais recente a mostra`,await vis(),{busca:true,res:true,cod:true,naoCoberto:true});
  R('Resultados rolam dentro do quadro (~3 linhas)',await E(()=>{const h=document.querySelector('#etq-pick .ct-hit');return [h.scrollHeight>h.clientHeight,h.clientHeight<=170&&h.clientHeight>=90]}),[true,true]);
  await p.screenshot({path:`/tmp/t127-kb-${WD}.png`});await p.fill('#etq-pick .ct-c','');await p.setViewportSize({width:WD,height:844});await W(300)}
// tirar do meio
const meio=(await ord())[5];await p.evaluate(m=>{const r=[...document.querySelectorAll('#sheet .etq-cds .etq-r')].find(x=>x.querySelector('.etq-cod').textContent===m);r.querySelector('[data-rm]').click()},meio);await W(200);await p.click('#sheet .etq-rm [data-yes], #sheet .etq-rm .btn.danger');await W(500);
R('Tirar do meio: sai so ele, ordem igual',[(await ord()).length,(await ord()).includes(meio),(await ord()).slice(0,2)],[19,false,['FIL-0005','FIL-0020']]);
// copias e chave nao mudam de lugar
const o1=await ord();await E(()=>{const r=document.querySelectorAll('#sheet .etq-cds .etq-r')[3];r.querySelector('.ct-b[data-d="1"]').click()});await W(400);R('Mudar copias nao muda o lugar',await ord(),o1);
// tamanho que junta duas linhas: FIL-0005 em 10x6 (2) + nova FIL-0005 em outro tamanho
await E(()=>__T().etqAdd([{id:'i5',w:50,h:30,q:1}]));await E(()=>{__T().closeSheet();__T().openEtq()});await W();
R('Mesmo item em outro tamanho: linha nova em cima',[(await ord()).slice(0,2),(await ord()).length],[['FIL-0005','FIL-0005'],20]);
const o2=await ord();await E(()=>{const s=document.querySelectorAll('#sheet .etq-cds .etq-r')[0].querySelector('[data-sz]');s.value='100x60';s.dispatchEvent(new Event('change'))});await W(500);
R('Tamanho que junta duas linhas: vira uma, demais no lugar',[await ord(),(await fila()).filter(x=>x.startsWith('FIL-0005'))],[o2.slice(1),['FIL-0005x3']]);
// pela ficha, pelo cadastro novo (etqAdd) e pelo relatorio (varios)
await E(()=>__T().closeSheet());await E(()=>__T().etqAdd([{id:'i3',w:100,h:60,q:1}]));await E(()=>__T().etqAdd([{id:'i1',w:100,h:60,q:1},{id:'m1',w:100,h:60,q:1},{id:'i4',w:100,h:60,q:1}]));
await E(()=>__T().openEtq());await W();R('Relatorio (varios): grupo em cima, em ordem de codigo; antes o da ficha',(await ord()).slice(0,4),['FIL-0001','FIL-0004','MAN-0001','FIL-0003']);
R('Nada fora da tela',await E(()=>[...document.querySelectorAll('#sheet *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)}).length),0);
await p.screenshot({path:`/tmp/t127-${WD}.png`});
// impressao: mesmo total
R('Gerar etiquetas continua (folhas)',await E(()=>/folha/.test(document.querySelector('#sheet .sh-tt .sub').textContent)),true);
R('Sem erros de JavaScript',errs,[]);console.log(`\n${nok} ok, ${nfa} falha(s)`);await b.close();process.exit(nfa?1:0)})().catch(e=>{console.error(e);process.exit(1)});
