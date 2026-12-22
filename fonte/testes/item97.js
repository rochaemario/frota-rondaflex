// Item 97: contadores de quantidade iguais: botoes − e + de 1 em 1, minimo 1, podendo digitar; litros/metros/kg aceitam decimal. Uso: node item97.js [frota.html] [largura]
const {chromium}=require('playwright');const fs=require('fs');
const src=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8'),fake=fs.readFileSync(__dirname+'/fakedb.js','utf8'),WD=Number(process.argv[3])||390,SO=process.env.SO;
const html=src.replace('const OS_ON=true;','window.__T=()=>({S,NAV,render,kitView,formKit,formMovEst,formEq,formFiltroAr,formTroca,formEditTroca,osConf,osById,openCart,openListaNova,formBat:typeof formBat==="undefined"?null:formBat,stById});const OS_ON=true;');
const it=o=>({un:'un',minimo:0,qtd:9,tipo:'filtro',marca:'Tecfil',encaixe:['CB-05'],...o}),D='2026-12-20',ts=Date.now();
const seed={'config/mecanicos':{lista:[{uid:'mec-1',nome:'Ana',funcao:'Mecanico',mat:'1',ativo:true}]},'config/equivalencias':{pares:[]},
'equipamentos/CB-05':{codigo:'CB-05',tipo:'Caminhao basculante',marca:'Volvo',modelo:'VM-270',status:'ativo',serie:'SR-77/1',placa:'ABC-1D23',intervaloPrev:500,horimetro:1000,horimetroData:D,alocacao:'DM1',area:'Mina',frente:'Geral',
 itens:[{pid:'p1',desc:'Peca antiga sem ligacao',espec:'ZZ1',tipo:'outro',qtd:1,un:'un',ivSel:500},{pid:'p2',desc:'Oleo Mobil 15W-40',espec:'LUB-0006',estoqueId:'OL',tipo:'oleo',qtd:12,un:'l',ivSel:500},{pid:'p3',desc:'Filtro de ar primario | Motor',espec:'FIL-0009',estoqueId:'FA',tipo:'filtro',qtd:1,un:'un',ivSel:500}],catalogo:[]},
'equipamentos/EH-10':{codigo:'EH-10',tipo:'Escavadeira hidraulica',marca:'CAT',modelo:'336',status:'ativo',horimetro:500,horimetroData:D,alocacao:'DM1',area:'Mina',frente:'Geral',itens:[]},
'equipamentos/PC-01':{codigo:'PC-01',tipo:'Pa carregadeira',marca:'CAT',modelo:'966',status:'ativo',horimetro:500,horimetroData:D,alocacao:'DM1',area:'Mina',frente:'Geral',itens:[]},
'estoque/OL':it({alm:'LUB-0006',codigo:'LUB-0006',ref:'DELVAC',desc:'Oleo Mobil 15W-40',tipo:'oleo',un:'l',marca:'Mobil'}),
'estoque/O2':it({alm:'LUB-0040',codigo:'LUB-0040',ref:'TITAN',desc:'Oleo Mobil 15W-30',tipo:'oleo',un:'l',marca:'Mobil'}),
'estoque/HD':it({alm:'LUB-0011',codigo:'LUB-0011',ref:'RANDO',desc:'Oleo hidraulico 68',tipo:'oleo',un:'l',marca:'Ursa'}),
'estoque/FA':it({alm:'FIL-0009',codigo:'FIL-0009',ref:'PA-2840/1',desc:'Filtro de ar primario | Motor'}),
'estoque/FB':it({alm:'FIL-0013',codigo:'FIL-0013',ref:'AR-900',desc:'Filtro de ar secundario | Motor'}),
'estoque/K1':{alm:'',codigo:'KIT-CB-VM270-500H',desc:'KIT-CB-VM270-500H',kit:true,tipo:'kit',un:'kit',qtd:1,minimo:0,encaixe:[],kRot:'500H',comps:[{id:'FA',q:1},{id:'OL',q:2}]},
'estoque/K2':{alm:'',codigo:'KIT-EH-336-500H',desc:'KIT-EH-336-500H',kit:true,tipo:'kit',un:'kit',qtd:1,minimo:0,encaixe:[],kRot:'500H',comps:[{id:'HD',q:1}]},
'trocas/t1':{equipId:'CB-05',tipo:'preventiva',data:D,horimetro:900,itens:[{pid:'p2',desc:'Oleo Mobil 15W-40',espec:'LUB-0006',estoqueId:'OL',qtd:12,un:'l'}],ts},'trocas/t2':{equipId:'EH-10',tipo:'preventiva',data:D,horimetro:400,itens:[],ts},
'baterias/b1':{cod:'BAT-001',serie:'G-121224/A1',marca:'Moura',sit:'apl',perc:[{loc:{eq:'CB-05'},de:D}]},
'config/compras':{itens:[{k:'s:OL',estoqueId:'OL',qtd:3,un:'l'},{k:'s:FA',estoqueId:'FA',qtd:1,un:'un'}]},
'os/p1':{num:43,o:{tipo:'prev',eq:'CB-05',hor:'1000',ts,data:D,fotos:[],resp:[],vinc:'',estado:'operando',concl:true,aconteceu:'Preventiva',feito:'x',pecas:[{k:'est',pk:'k5',id:'OL',nome:'Oleo Mobil 15W-40',qtd:12,un:'l'},{k:'est',pk:'k6',id:'FB',nome:'Filtro de ar secundario',qtd:1,un:'un'}],por:'mec-1',porNome:'Ana'}},
'os/a1':{num:41,o:{tipo:'cor',eq:'CB-05',hor:'1000',ts,data:D,fotos:[],resp:[],vinc:'',estado:'operando',concl:true,aconteceu:'Vazou oleo 15W-40',feito:'x',pecas:[{k:'est',pk:'k1',id:'OL',nome:'Oleo Mobil 15W-40',qtd:2,un:'l'},{k:'est',pk:'k2',id:'FB',nome:'Filtro de ar secundario',qtd:1,un:'un'}],por:'mec-1',porNome:'Ana'}},
'os/a2':{num:42,o:{tipo:'cor',eq:'CB-05',hor:'1000',ts,data:D,fotos:[],resp:[],vinc:'',estado:'operando',concl:true,aconteceu:'Pneu furado',feito:'x',pecas:[],por:'mec-1',porNome:'Ana'}}};
const page=`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu={uid:'adm',papel:'admin',nome:'Mario'}</script></head><body>${html}</body></html>`;

let nok=0,nfa=0;const R=(k,ok,v)=>{ok?nok++:nfa++;console.log((ok?'ok    ':'FALHA ')+k.padEnd(66),ok?'':JSON.stringify(v??null).slice(0,500))};
const OUT='/tmp/t97';fs.mkdirSync(OUT,{recursive:true});
// nome, abrir, campo, unidade decimal?, pode ficar em branco?
const mv=(d,id)=>`T.formMovEst("${d}");setTimeout(()=>{const c=document.querySelector("#mv-c");c.value="${id}";c.dispatchEvent(new Event("input",{bubbles:true}));setTimeout(()=>document.querySelector("#mv-hit [data-pk]").click(),60)},120)`;
const B=[['Kit: Montar/Desmontar','T.kitView(T.stById("K1"))','#km-q',0],['Kit: por kit (un)','T.formKit("K1")','[data-kq="0"]',0],['Kit: por kit (litros)','T.formKit("K1")','[data-kq="1"]',1],
['Nova entrada (un)',mv('entrada','FIL-0009'),'#mv-q',0,1],['Nova entrada (litros)',mv('entrada','LUB-0006'),'#mv-q',1,1],['Nova saida (un)',mv('saida','FIL-0009'),'#mv-q',0,1],
['Plano (litros)','T.formEq("CB-05",1);setTimeout(()=>document.querySelector(\'[data-pid="p2"] [data-trh]\').click(),200)','[data-pid="p2"] [data-p="qtd"]',1,1],['Plano (un)','T.formEq("CB-05",1);setTimeout(()=>document.querySelector(\'[data-pid="p3"] [data-trh]\').click(),200)','[data-pid="p3"] [data-p="qtd"]',0,1],
['Registrar: item do plano','T.formTroca("CB-05");setTimeout(()=>document.querySelector(\'[data-tp="p2"]\').click(),300)','[data-q="p2"]',1,1],
['Registrar: item avulso','T.formTroca("CB-05");setTimeout(()=>{const q=document.querySelector("#t-q");q.value="hidraulico";q.dispatchEvent(new Event("input",{bubbles:true}));setTimeout(()=>document.querySelector("#t-qh [data-tk]").click(),300)},300)','[data-xq="0"]',1],
['Registrar pela OS: Trocar item','T.formTroca("CB-05","p1");setTimeout(()=>{document.querySelector("[data-ccm]").click();setTimeout(()=>document.querySelector("[data-cctk]").click(),150)},600)','#cc-tq',null],
['Registrar filtro de ar','T.formFiltroAr("CB-05","Motor");setTimeout(()=>{const q=document.querySelector("#a-q");q.value="secundario";q.dispatchEvent(new Event("input",{bubbles:true}));setTimeout(()=>document.querySelector("#a-qh [data-ap2]").click(),300)},300)','[data-aq="0"]',0],
['Editar preventiva: Trocar item','T.formEditTroca("t1");setTimeout(()=>{document.querySelector(".et-h[data-k]").click();setTimeout(()=>document.querySelector("[data-md=tk]").click(),150)},300)','#et-tq',1],
['OS: quantidade da baixa (litros)','const v=T.osById("a1");T.osConf(v,v.pecas[0])','#cf-q',1],['OS: quantidade da baixa (un)','const v=T.osById("a1");T.osConf(v,v.pecas[1])','#cf-q',0],
['Lista de compra (litros)','T.openCart()','[data-ctq="0"]',1],['Lista de compra (un)','T.openCart()','[data-ctq="1"]',0],
['Nova lista','T.openListaNova.its=[{k:"s:FA",estoqueId:"FA",qtd:1,un:"un"}];T.openListaNova()','[data-ctq="0"]',0],
['Bateria: quantas iguais','T.formBat();setTimeout(()=>document.querySelector("[data-lx]").click(),200)','#bt-vq',0]];
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const ctx=await b.newContext({viewport:{width:WD,height:844},deviceScaleFactor:1.5,hasTouch:true,timezoneId:'America/Manaus'});const errs=[];
await ctx.route('**/*',r=>r.request().url().startsWith('http://app.test')?r.fulfill({contentType:'text/html',body:page}):r.abort());
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));let n=0;
const abre=async a=>{await p.goto('http://app.test/');await p.evaluate(()=>{try{localStorage.clear();sessionStorage.clear()}catch(e){}});await p.reload();await p.waitForFunction(()=>window.__T&&__T().S.estoque&&__T().S.estoque.length>4,null,{timeout:9000}).catch(()=>{});await p.waitForTimeout(250);await p.evaluate(a=>{const T=__T();return (async()=>{eval(a)})()},a);await p.waitForTimeout(1150)};
for(const [nome,ab,s,dec,vz] of B){if(SO&&!new RegExp(SO).test(nome))continue;
  try{await abre(ab)}catch(e){R(nome,false,'nao abriu: '+e.message.slice(0,200));continue}
  if(!await p.$(s)){await p.screenshot({path:`${OUT}/erro-${++n}.png`});R(nome,false,'campo nao achado '+s);continue}
  await p.locator(s).scrollIntoViewIfNeeded();
  const c=p.locator(s).locator('xpath=..'),mais=c.locator('[data-qd="1"]'),menos=c.locator('[data-qd="-1"]'),i=p.locator(s),V=()=>i.inputValue(),W=()=>p.waitForTimeout(60);
  await p.screenshot({path:`${OUT}/${String(++n).padStart(2,'0')}-${WD}.png`});const e=[];
  const poe=async v=>{await i.click();await i.fill(v);await i.blur();await W();return V()};
  if(!await poe('1'))e.push('vazio');if(!await menos.isDisabled())e.push('− ligado no 1');
  await mais.click();await W();await mais.click();await W();if(await V()!=='3')e.push('+ + deu '+await V());
  await menos.click();await W();if(await V()!=='2')e.push('− deu '+await V());await menos.click();await W();if(await V()!=='1'||!await menos.isDisabled())e.push('minimo '+await V());
  const d=await i.evaluate(x=>x.hasAttribute('data-dec'));if(dec!==null&&d!==!!dec)e.push('decimal='+d);
  const x=await poe('2.5');if(x!==(d?'2.5':'2'))e.push('digitou 2.5: '+x);if(d){await mais.click();await W();if(await V()!=='3.5')e.push('2.5 + deu '+await V())}
  if(await poe('0')!=='1')e.push('0 virou '+await V());if(await poe('')!==(vz?'':'1'))e.push('vazio virou '+await V());await mais.click();await W();if(await V()!==(vz?'1':'2'))e.push('vazio e + deu '+await V());await poe('4');
  const g=await p.evaluate(s=>{const q=document.querySelector(s).closest('.qt97'),r=q.getBoundingClientRect(),fora=[...(document.querySelector('.sheet')||document.body).querySelectorAll('*')].filter(e=>{const b=e.getBoundingClientRect();return b.width&&b.right>innerWidth+1&&getComputedStyle(e).position!=='fixed'}).length;return {ok:r.left>=0&&r.right<=innerWidth,fora,i:document.querySelector(s).getBoundingClientRect().width}},s);if(!g.ok||g.i<26)e.push(g);
  R(nome,!e.length,e)}
if(!SO){
 await abre('T.openCart()');await p.locator('[data-ctq="0"]').fill('2.5');await p.locator('[data-ctq="0"]').blur();await p.locator('.qt97:has([data-ctq="1"]) [data-qd="1"]').click();await p.waitForTimeout(150);
 R('Lista de compra gravou 2,5 l e 2 un',JSON.stringify(await p.evaluate(()=>window.__store['config/compras'].itens.map(x=>x.qtd)))==='[2.5,2]',await p.evaluate(()=>window.__store['config/compras'].itens));
 await abre(mv('entrada','LUB-0006'));await p.locator('#mv-q').fill('2.5');await p.locator('#sheet .hd-pri').click();await p.waitForTimeout(700);R('Nova entrada de 2,5 l: saldo 9 -> 11,5',await p.evaluate(()=>window.__store['estoque/OL'].qtd)===11.5,await p.evaluate(()=>window.__store['estoque/OL'].qtd));
 await abre('T.formEq("CB-05",1);setTimeout(()=>document.querySelector(\'[data-pid="p2"] [data-trh]\').click(),200)');await p.locator('[data-pid="p2"] [data-qd="1"]').click();await p.waitForTimeout(80);R('Plano: linha fechada mostra a quantidade nova',/^13 l/.test(await p.locator('[data-pid="p2"] [data-pq]').innerText()));
 await p.locator('#sheet .hd-pri').click();await p.waitForTimeout(700);R('Plano gravou 13',await p.evaluate(()=>window.__store['equipamentos/CB-05'].itens.find(x=>x.pid==='p2').qtd)==13,await p.evaluate(()=>window.__store['equipamentos/CB-05'].itens));
 await abre('T.formTroca("CB-05");setTimeout(()=>document.querySelector(\'[data-tp="p2"]\').click(),300)');const op=()=>p.evaluate(()=>document.querySelector('[data-row="p2"] .tr-b').hidden);await p.locator('[data-row="p2"] [data-qd="1"]').click();R('Registrar: tocar no + nao abre a linha',await op());
}
R('sem erros de JavaScript',!errs.length,errs.slice(0,4));console.log(`\n${nok} ok, ${nfa} falhas`);await b.close()})();
