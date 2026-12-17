// Item 105: intervalo e de cada item (lista ate 2000 h, Outro, Sugerido, escolha obrigatoria). Caso PC-06 (966L): Correia-V MEC-0003 e FIL-0026 de 1000 h.
// Uso: node item105.js [frota.html] [largura]
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
html=html.replace('const OS_ON=true;','window.__T=()=>({S,NAV,eqById,formEq,formTroca,osRegistrar,ivSug,ivNum,itemRows,itemStatus,C74});const OS_ON=true;');
const st=(desc,ref,alm,o)=>({desc,ref,codigo:'',alm,marca:'Cat',qtd:20,un:'un',tipo:'filtro',cat:'FIL',...o});
const it=(pid,est,desc,ivSel,o)=>({pid,desc,tipo:'filtro',espec:'',estoqueId:est,qtd:1,un:'un',ivSel,ultimaH:1000,ultimaData:'2026-10-01',proxH:'',...o});
const eq=(c,m,itens,o)=>({codigo:c,tipo:'Pa carregadeira',marca:'Caterpillar',modelo:m,status:'ativo',intervaloPrev:500,horimetro:1400,horimetroData:'2026-12-10',itens,...o});
const pc=(id,nome,cod)=>({k:'est',id,nome,cod,un:'un',qtd:1});
const seed={'config/mecanicos':{lista:[]},'config/equivalencias':{pares:[]},
 'estoque/cor':st('Correia-V','C-100','MEC-0003',{tipo:'Peca mecanica',cat:'MEC'}),'estoque/res':st('Filtro respiro do eixo','R-200','FIL-0026'),'estoque/ole':st('Filtro do oleo','O-300','FIL-0001'),
 'estoque/kit':st('Filtro do kit','K-400','FIL-0050'),'estoque/sem':st('Filtro sem historico','S-500','FIL-0060'),'estoque/dif':st('Filtro outro modelo','D-600','FIL-0070'),
 'estoque/k1':{desc:'KIT-PC-966L-1000H',codigo:'KIT-PC-966L-1000H',kit:true,tipo:'kit',kTipo:'PC',kMarca:'Caterpillar',kModelo:'966L',kRot:'1000H',comps:[{id:'kit',qtd:1},{id:'ole',qtd:1}],qtd:0},
 'estoque/k2':{desc:'KIT-PC-966L-2000H',codigo:'KIT-PC-966L-2000H',kit:true,tipo:'kit',kTipo:'PC',kMarca:'Caterpillar',kModelo:'966L',kRot:'2000H',comps:[{id:'kit',qtd:1},{id:'ole',qtd:1}],qtd:0},
 'equipamentos/PC-06':eq('PC-06','966L',[it('a1','ole','Filtro do oleo',''),it('a2','dif','Filtro outro modelo',750)]),
 'equipamentos/PC-07':eq('PC-07','966L',[it('b1','cor','Correia-V',1000),it('b2','res','Filtro respiro do eixo',1000),it('b3','sem','Filtro sem historico','')]),
 'equipamentos/PC-09':eq('PC-09','950H',[it('c1','sem','Filtro sem historico',300)]),
 'os/o1':{num:1,o:{tipo:'prev',eq:'PC-06',hor:'1500',por:'adm',porNome:'Mario',ts:Date.now()-9e6,data:'2026-12-15',fotos:[],resp:[],vinc:'',estado:'operando',concl:true,aconteceu:'Preventiva',feito:'Troca',pecas:[pc('cor','Correia-V','MEC-0003'),pc('res','Filtro respiro do eixo','FIL-0026'),pc('sem','Filtro sem historico','FIL-0060'),pc('ole','Filtro do oleo','FIL-0001')]}}};
const page=`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu={uid:'adm',papel:'admin',nome:'Mario'}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const J=JSON.stringify,R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(70),ok?'':J(v))};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const abre=async()=>{const ctx=await b.newContext({viewport:{width:WD,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await ctx.route('**/*',r=>r.request().url().startsWith('http://app.test/')?r.fulfill({contentType:'text/html',body:page}):r.abort());await p.goto('http://app.test/');await p.waitForTimeout(1600);return p};
let p=await abre();const W=ms=>p.waitForTimeout(ms||350),ev=(f,a)=>p.evaluate(f,a);
const shot=n=>p.screenshot({path:`/tmp/t105-${n}-${WD}.png`}),fit=async n=>{const x=await ev(()=>{const b=document.querySelector('#sheet .sh-body');return b.scrollWidth<=b.clientWidth+1});R('Nada sai da tela: '+n,x,x)};
const eqd=c=>ev(c=>__store['equipamentos/'+c],c),ops=s=>ev(s=>{const x=document.querySelector(s);return x?[...x.options].map(o=>o.textContent+(o.selected?' *':'')):null},s);
const toast=()=>ev(()=>[...document.querySelectorAll('.toast,#toast')].map(x=>x.innerText).join('|'));
// ===== Conciliacao (OS)
await ev(()=>{__T().NAV.length=0;__T().osRegistrar('o1')});await W(700);
const lin=t=>ev(t=>{const r=[...document.querySelectorAll('#c74-l .c74-r')].find(x=>x.innerText.includes(t));r&&r.click();return !!r},t),btn=t=>ev(t=>{const b=[...document.querySelectorAll('#c74-l .c74-op button')].find(x=>x.innerText.trim().startsWith(t));b&&b.click();return !!b},t),bts=()=>ev(()=>[...document.querySelectorAll('#c74-l .c74-op .c74-bt button')].map(x=>x.innerText.trim()+(x.classList.contains('pri')?' *':'')));
const reg=()=>ev(()=>document.querySelector('#fc74').requestSubmit()),al=s=>ev(s=>{const x=document.querySelector(s);return x&&!x.hidden?x.textContent:''},s);
await lin('Correia-V');await W();await btn('Acrescentar');await W();let B=await bts();
R('Correia-V: sugerido da PC-07 em destaque e lista nova, sem "Do equipamento"',B,J(B)===J(['Sugerido: 1.000 h (PC-07) *','A cada 250 h','A cada 300 h','A cada 350 h','A cada 400 h','A cada 500 h','A cada 2.000 h','Outro','Sob avaliacao','‹ Voltar']));
let t=await ev(()=>document.querySelector('.c74-op .c74-sg').innerText);R('Intervalo do equipamento so como referencia',t,/Equipamento: 500 h/i.test(t));await shot('conc');await fit('conciliacao');
await btn('Sugerido');await W();await lin('respiro');await W();await btn('Acrescentar');await W();await btn('Sugerido');await W();
await lin('sem historico');await W();await btn('Acrescentar');await W();B=await bts();R('Sem sugestao: nenhuma opcao marcada (outro modelo e "do equipamento" nao contam)',B,!B.some(x=>/\*|Sugerido/.test(x)));
await reg();await W();R('Registrar sem escolher: alerta na propria tela',await al('#c74-iva'),await al('#c74-iva')==='Escolha o intervalo'&&!Object.keys(await ev(()=>__store)).some(k=>k.startsWith('trocas/')));await shot('conc-alerta');
await btn('Outro');await W();await p.fill('#c74-ivo','7,5');R('Outro: so horas inteiras',await al('#c74-iva'),/inteiras/.test(await al('#c74-iva')));await btn('Usar');await W();R('Outro invalido nao passa',0,await ev(()=>!!document.querySelector('#c74-ivo')));
await shot('conc-outro');await p.fill('#c74-ivo','750');await btn('Usar');await W();R('Outro 750 entra no plano',0,await ev(()=>/a cada 750 h/.test(document.querySelector('#c74-l').innerText)));
await reg();await W(1200);let E=await eqd('PC-06');const iv=d=>(E.itens.find(i=>i.desc===d)||{});
R('Gravado: Correia e respiro 1000 h, outro 750 h',E.itens.map(i=>[i.desc,i.ivSel,i.proxH]),iv('Correia-V').ivSel===1000&&iv('Correia-V').proxH===2500&&iv('Filtro respiro do eixo').ivSel===1000&&iv('Filtro sem historico').ivSel===750&&iv('Filtro sem historico').proxH===2250);
R('Linha antiga "do equipamento" continua igual',iv('Filtro do oleo'),iv('Filtro do oleo').ivSel===''&&await ev(()=>{const e=__T().eqById('PC-06'),i=e.itens.find(x=>x.pid==='a1');return __T().itemStatus(e,i).prox===2000}));
await p.context().close();
// ===== Plano (Editar equipamento)
p=await abre();await ev(()=>{__T().NAV.length=0;__T().formEq('PC-06',1)});await W(800);
let o=await ops('[data-pid="a1"] [data-piv]');R('Plano, linha antiga: "Do equipamento (500 h)" marcado, com a lista nova',o,o[0]==='Do equipamento (500 h) *'&&o.includes('A cada 2.000 h')&&o.includes('Outro'));
o=await ops('[data-pid="a2"] [data-piv]');R('Valor gravado fora da lista continua marcado; sem "Do equipamento"',o,o.includes('A cada 750 h *')&&!o.some(x=>/Do equip/.test(x)));
const add=async q=>{await p.fill('#p-q',q);await W();await ev(()=>document.querySelector('#p-qh [data-pk]').click());await W()};const ult='#plan .pe2:last-child ';
await add('MEC-0003');o=await ops(ult+'[data-piv]');R('Item novo: sugerido ja marcado',o,o[0]==='Sugerido: 1.000 h (PC-07) *');
await add('FIL-0050');o=await ops(ult+'[data-piv]');R('Sem outro equipamento: sugerido pelo menor kit',o,o[0]==='Sugerido: 1.000 h (kit) *');
await add('FIL-0060');o=await ops(ult+'[data-piv]');R('Sem sugestao: "Escolha o intervalo", linha aberta e aviso',o,o[0]==='Escolha o intervalo *'&&await ev(u=>{const r=document.querySelector(u);return !r.querySelector('.tr-b').hidden&&!r.querySelector('.iv-fl').hidden},ult));
await p.evaluate(u=>document.querySelector(u+' .ivw').scrollIntoView({block:'center'}),ult);await W(200);await shot('plano');await fit('plano');
const salva=()=>ev(()=>document.querySelector('#fe').requestSubmit());await salva();await W(900);R('Salvar sem escolher: alerta na linha e nada gravado',0,await al(ult+'.iv-al')==='Escolha o intervalo'&&(await eqd('PC-06')).itens.length===2);await shot('plano-alerta');
await p.selectOption(ult+'[data-piv]','outro');await W();R('Outro abre o campo de horas',0,await ev(u=>!document.querySelector(u+' .ivo').hidden&&document.activeElement===document.querySelector(u+' .ivo'),ult));
await salva();await W();R('Outro vazio nao salva',0,await al(ult+'.iv-al')==='Digite as horas');await p.fill(ult+'.ivo','0');R('Outro 0: invalido',0,/inteiras/.test(await al(ult+'.iv-al')));
await p.fill(ult+'.ivo','1.500');await shot('plano-outro');R('Outro valido apaga os avisos',0,await al(ult+'.iv-al')===''&&await ev(u=>document.querySelector(u+' .iv-fl').hidden,ult));
// intervalo da ficha: botoes
let C=await ev(()=>[...document.querySelectorAll('#fe .ivp-n')].length&&[...document.querySelectorAll('#fe .iv8 button')].map(x=>x.innerText+(x.getAttribute('aria-pressed')==='true'?' *':'')));R('Ficha: botoes 250 a 2000 + Outro',C,J(C)===J(['250 h','300 h','350 h','400 h','500 h *','1.000 h','2.000 h','Outro']));
await ev(()=>document.querySelector('#fe [data-ivco]').click());await p.fill('#fe .ivco','600');await ev(()=>document.querySelector('#fe .iv8').scrollIntoView({block:'center'}));await W(200);await shot('ficha');R('Ficha: Outro 600',0,await ev(()=>document.querySelector('#e-ivp').value==='600'&&/600 h/.test(document.querySelector('#e-ivpn').textContent)));
await ev(()=>document.querySelector('#fe [data-ivb="500"]').click());R('Ficha: voltar a 500 fecha o Outro',0,await ev(()=>document.querySelector('#e-ivp').value==='500'&&document.querySelector('#fe .ivco').hidden));
await salva();await W(1200);E=await eqd('PC-06');R('Plano gravado: 1000, 1000 (kit) e 1500; antigas iguais',E.itens.map(i=>[i.desc,i.ivSel]),J(E.itens.map(i=>i.ivSel).sort())===J(['',1000,1000,1500,750]));
await p.context().close();
// ===== Registrar direto
p=await abre();await ev(()=>{__T().NAV.length=0;__T().formTroca('PC-06')});await W(700);
C=await ev(()=>[...document.querySelectorAll('#t-ivc button')].map(x=>x.innerText));R('Registrar: botoes 250 a 2000 + Outro',C,C.length===8&&C[6]==='2.000 h'&&C[7]==='Outro');await shot('reg');await fit('registrar');
const addT=async q=>{await p.fill('#t-q',q);await W();await ev(()=>document.querySelector('#t-qh [data-tk]').click());await W()};await addT('MEC-0003');o=await ops('[data-xiv="0"]');R('Registrar: item novo com o sugerido',o,o[0]==='Sugerido: 1.000 h (PC-07) *');
await addT('FIL-0060');o=await ops('[data-xiv="1"]');R('Registrar: sem sugestao precisa escolher',o,o[0]==='Escolha o intervalo *');
await ev(()=>{const i=document.querySelector('#t-hm');i.value='1500';i.dispatchEvent(new Event('input',{bubbles:true}))});const rg=()=>ev(()=>document.querySelector('#ft').requestSubmit());await rg();await W();
R('Registrar sem escolher: alerta na linha',0,await al('[data-xrow="1"] .iv-al')==='Escolha o intervalo');await shot('reg-alerta');
await p.selectOption('[data-xiv="1"]','outro');await p.fill('[data-xrow="1"] .ivo','1250');await rg();await W(500);
for(let i=0;i<4;i++){await ev(()=>{const b=[...document.querySelectorAll('#t-eqv button')].find(x=>/Confirmar|Nao reprogramar|Registrar/.test(x.innerText)&&!x.disabled&&!/sem mudar/.test(x.innerText));b&&b.click()});await W(700)}
E=await eqd('PC-06');R('Registrar gravou 1000 e 1250',E.itens.map(i=>[i.desc,i.ivSel,i.proxH]),iv('Correia-V').ivSel===1000&&iv('Filtro sem historico').ivSel===1250&&iv('Filtro sem historico').proxH===2750);
// ===== Intervalo no cronograma
await ev(()=>{const T=__T(),e=T.eqById('PC-07'),d=document.createElement('div');d.id='zz';d.innerHTML=T.itemRows(e,e.itens.map(i=>({it:i,st:T.itemStatus(e,i)})),'cr');document.body.appendChild(d);d.querySelectorAll('.ia-b').forEach(x=>x.hidden=false);d.querySelector('[data-ivd$="b3"]').click()});await W();
o=await ops('#zz [data-ivdv]');R('Cronograma: linha antiga e lista nova',o,o[0]==='Do equipamento (500 h) *'&&o.some(x=>/1\.250 h/.test(x)));
await p.selectOption('#zz [data-ivdv]','outro');await ev(()=>document.querySelector('#zz [data-ivok]').click());await W();E=await eqd('PC-07');R('Cronograma: Outro vazio nao grava',iv('Filtro sem historico'),iv('Filtro sem historico').ivSel==='');
await p.fill('#zz .ivo','900');await ev(()=>document.querySelector('#zz [data-ivok]').click());await W(700);E=await eqd('PC-07');R('Cronograma: grava 900',iv('Filtro sem historico').ivSel,iv('Filtro sem historico').ivSel===900);
// ===== Editor: nao muda o plano, nao e obrigado a escolher
await ev(()=>{window.__frotaEu.papel='editor';document.querySelector('#zz').remove();__T().NAV.length=0;__T().formTroca('PC-07')});await W(700);await addT('FIL-0070');
R('Editor: item fora do plano sem pedir intervalo',0,await ev(()=>!document.querySelector('[data-xiv]')&&!document.querySelector('#t-extra .iv-fl')));
R("Sem erros na pagina",errs,!errs.length);console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})().catch(e=>{console.log('ERRO',e.message);process.exit(2)});
