// Item 77: implementos (Rompedor hidraulico). Cadastro, ficha, Aplicado em + historico, Filtrar, OS (app e mini app), fora de horimetro/diesel/preventivas.
// Uso: node item77.js [frota.html] [largura]
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
html=html.replace('const OS_ON=true;','window.__T=()=>({openEq,S,render,formEq,formOS,osDraftNovo,osNova,formAbast,formLeituras,eqfFiltra,allItems,eqComb,formLista,abreCard,formMovEst,ehImpl,IMPL,NAV,closeSheet});const OS_ON=true;');
const it=(pid,desc,q,un)=>({pid,desc,espec:'',qtd:q,un,tipo:'filtro',ivSel:250,ultimaH:3000,ultimaData:'2026-10-20'});
const seed={
 'equipamentos/EH-03':{codigo:'EH-03',tipo:'Escavadeira hidraulica',marca:'CAT',modelo:'320',status:'ativo',intervaloPrev:250,horimetro:3400,horimetroData:'2026-12-07',alocacao:'DM1',area:'Mina',itens:[it('oc','Filtro do oleo',1,'un')]},
 'equipamentos/CB-04':{codigo:'CB-04',tipo:'Caminhao basculante',marca:'VW',modelo:'31.320',status:'ativo',intervaloPrev:300,horimetro:3296,horimetroData:'2026-12-07',itens:[it('oc','Filtro do oleo',1,'un')]},
 'config/listas':{tipos:['Caminhao basculante','Escavadeira hidraulica','Veiculo leve']},
 'config/mecanicos':{lista:[{uid:'mec-1',nome:'Douglas',funcao:'Mecanico',mat:'101',ativo:true}]}};
const page=(eu,sd)=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(sd||seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
const ADM={uid:'adm',papel:'admin',nome:'Mario'},MEC={uid:'mec-1',papel:'mecanico',nome:'Douglas'};
let nok=0,nfa=0;const R=(k,v,ok)=>{if(ok===undefined)ok=!!v;ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(72),typeof v==='string'?v:JSON.stringify(v))};
const OUT='/tmp/t77';fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const abre=async(eu,w,sd)=>{const ctx=await b.newContext({viewport:{width:w||WD,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(eu,sd)}));await p.goto('http://app.test/');await p.waitForTimeout(1600);return p};
const W=(p,ms)=>p.waitForTimeout(ms||400);
const ck=(p,s)=>p.evaluate(s=>{const x=document.querySelector(s);if(!x)return false;x.click();return true},s);
const shot=(p,n)=>p.screenshot({path:`${OUT}/${n}-${WD}.png`});
const col=(p,c)=>p.evaluate(async c=>(await window.__db.collection(c).get()).docs.map(d=>({id:d.id,...d.data()})),c);
const vis=(p,s)=>p.evaluate(s=>{const x=document.querySelector(s);return !!x&&!!x.offsetParent},s);
const txt=p=>p.evaluate(()=>{const s=document.querySelector('#sheet');return s?s.innerText.replace(/\s+/g,' '):''});
const larg=p=>p.evaluate(()=>{const W=document.documentElement.clientWidth;return [...document.querySelectorAll('#sheet *')].filter(x=>x.offsetParent&&x.getBoundingClientRect().right>W+1).length});
let rhId='';
// A) cadastro pelo + (Novo equipamento) com o tipo Rompedor hidraulico
{const p=await abre(ADM);
  const tp=await p.evaluate(()=>__T().S&&[...document.querySelectorAll('x')].length===0&&window.__T().IMPL);R('Tipo Rompedor hidraulico marcado como implemento (padrao)',tp,JSON.stringify(tp)==='["Rompedor hidraulico"]');
  await p.evaluate(()=>__T().formEq());await W(p);
  const opts=await p.evaluate(()=>[...document.querySelectorAll('#e-tipo option')].map(o=>o.value));R('Tipo novo aparece na lista do cadastro',opts.includes('Rompedor hidraulico'));
  await p.selectOption('#e-tipo','Rompedor hidraulico');await W(p,200);
  R('Implemento: sem horimetro/operacao, preventivas e plano',!(await vis(p,'#e-horimetro'))&&!(await vis(p,'#fe-prev'))&&!(await vis(p,'#p-q'))&&!(await vis(p,'#e-motor'))&&!(await vis(p,'#e-placa')));
  R('Implemento: descricao, fabricante e Aplicado em visiveis',(await vis(p,'#e-desc'))&&(await vis(p,'#e-descfab'))&&(await vis(p,'#e-apl')));
  R('Documentos: so a nota fiscal',await p.evaluate(()=>[...document.querySelectorAll('#e-docs .doc-ed')].filter(x=>x.offsetParent).map(x=>x.innerText.split('\n')[0])),);
  const ord=await p.evaluate(()=>[...document.querySelectorAll('#fe .fset')].filter(x=>x.offsetParent).map(x=>x.querySelector('h3').textContent));R('Ordem: foto perto do fim',ord,ord.indexOf('Foto (opcional)')>ord.indexOf('Aplicado em'));
  const apo=await p.evaluate(()=>[...document.querySelectorAll('#e-apl option')].map(o=>o.textContent));R('Aplicado em lista os equipamentos (sem implementos)',apo,apo[0]==='Nenhum'&&apo.some(x=>x.startsWith('EH-03')));
  await p.fill('#e-codigo','RH-01');await p.fill('#e-desc','Rompedor da escavadeira');await p.fill('#e-marca','Furukawa');await p.fill('#e-modelo','HB20G');await p.fill('#e-serie','FX123');
  await p.selectOption('#e-apl','EH-03');await W(p,150);R('Data da troca aparece ao escolher',await vis(p,'#e-apld'));
  await shot(p,'a-cadastro');R('Cadastro sem nada fora da tela',await larg(p),(await larg(p))===0);
  await ck(p,'#sheet button[form="fe"]');await W(p,900);
  const E=(await col(p,'equipamentos')).find(e=>e.codigo==='RH-01');rhId=E&&E.id;
  R('Gravado: tipo, descricao, aplicado em, historico',E&&{tipo:E.tipo,desc:E.desc,ap:E.aplicadoEm,h:E.aplicHist},!!E&&E.tipo==='Rompedor hidraulico'&&E.desc==='Rompedor da escavadeira'&&E.aplicadoEm==='EH-03'&&E.aplicHist.length===1&&E.aplicHist[0].para==='EH-03'&&E.aplicHist[0].de==='');
  const t=await txt(p);R('Ficha do implemento: aplicado em, historico, sem horimetro',t,/Ficha do implemento/i.test(t)&&/Aplicado em EH-03/.test(t)&&/nenhum → EH-03/.test(t)&&!/Horimetro/.test(t)&&!/Intervalo/.test(t)&&/Ordens de Servico/i.test(t));
  await shot(p,'b-ficha');
  // fora dos controles
  const f=await p.evaluate(id=>{const T=__T();return {ctl:T.S.eqCtl.some(e=>e.id===id),cron:T.allItems().some(x=>x.eq.id===id),comb:T.eqComb().some(e=>e.id===id),todos:T.S.equips.some(e=>e.id===id)}},rhId);
  R('Fora de cronograma, horimetro e combustivel; dentro de Equipamentos',f,!f.ctl&&!f.cron&&!f.comb&&f.todos);
  await p.evaluate(()=>{__T().formAbast()});await W(p);const ab=await p.evaluate(()=>document.querySelector('#sheet').innerHTML.includes('RH-01'));R('Abastecimento nao oferece o RH-01',!ab);
  await p.evaluate(()=>{__T().formLeituras()});await W(p);const hm=await p.evaluate(()=>document.querySelector('#sheet').innerText.includes('RH-01'));R('Lancar horimetros nao mostra o RH-01',!hm);
  await p.evaluate(()=>{__T().formMovEst('saida')});await W(p);const sa=await p.evaluate(()=>[...document.querySelectorAll('#mv-eq option')].map(o=>o.textContent));R('Saida do estoque pode ir para o RH-01',sa,sa.includes('RH-01'));
  // ficha da EH-03 mostra o implemento
  await p.evaluate(()=>__T().openEq('EH-03'));await W(p);const te=await txt(p);R('Ficha da EH-03 mostra Implementos RH-01',/Implementos RH-01/.test(te));
  // trocar de equipamento
  await p.evaluate(id=>__T().formEq(id,1),rhId);await W(p);R('Editar: abre como implemento',await p.evaluate(()=>document.querySelector('#sheet').innerText.includes('Editar implemento'))&&!(await vis(p,'#e-horimetro')));
  await p.selectOption('#e-apl','CB-04');await ck(p,'#sheet button[form="fe"]');await W(p,900);
  const E2=(await col(p,'equipamentos')).find(e=>e.id===rhId);R('Troca: historico com 2 linhas (EH-03 → CB-04)',E2.aplicHist,E2.aplicHist.length===2&&E2.aplicHist[1].de==='EH-03'&&E2.aplicHist[1].para==='CB-04'&&E2.aplicadoEm==='CB-04'&&E2.horimetro==='');
  // lista de equipamentos + Filtrar
  await p.evaluate(()=>{const T=__T();T.S.eqF={q:'',imp:['so']};T.NAV.length=0;T.closeSheet();T.abreCard('equip')});await W(p,600);
  const lst=await p.evaluate(()=>[...document.querySelectorAll('.tsec-h span')].map(x=>x.innerText));R('Filtrar So implementos: so Rompedor hidraulico',lst,lst.length===1&&lst[0]==='Rompedor hidraulico');
  const pil=await p.evaluate(()=>[...document.querySelectorAll('[data-eqfx]')].map(x=>x.innerText));R('Pilula do filtro',pil,pil[0]==='So implementos ✕');
  await shot(p,'c-lista');
  await ck(p,'[data-eqff]');await W(p);R('Janela Filtrar com criterio Implementos',await p.evaluate(()=>document.querySelector('#sheet').innerText.includes('Implementos')));
  await shot(p,'d-filtrar');await ck(p,'[data-gl]');await ck(p,'#sheet button[form="eqff"]');await W(p,600);
  await shot(p,'c2-lista-toda');const lst2=await p.evaluate(()=>[...document.querySelectorAll('.tsec-h span')].map(x=>x.innerText));R('Limpar: volta a lista completa',lst2,lst2.length>=3);
  // tipos de equipamento
  await p.evaluate(()=>__T().formLista('tipos'));await W(p);R('Tipos: Rompedor hidraulico com a marca implemento',await p.evaluate(()=>[...document.querySelectorAll('.lst-row')].some(x=>/Rompedor hidraulico/.test(x.innerText)&&/implemento/.test(x.innerText))));
  // OS no app
  await p.evaluate(id=>{const T=__T();T.S.osDraft=T.osDraftNovo(id);T.formOS()},rhId);await W(p);
  const tps=await p.evaluate(()=>[...document.querySelectorAll('[data-tp]')].map(x=>x.innerText));R('OS do implemento: so Corretiva',tps,tps.length===1&&tps[0]==='Corretiva');
  R('OS do implemento: sem horimetro',!(await vis(p,'#of-hor')));
  const sub=await p.evaluate(()=>document.querySelector('.os-eq span').innerText);R('OS: linha de baixo marca · modelo · serie',sub,sub==='Furukawa · HB20G · FX123');
  await shot(p,'e-os-app');
  await p.fill('#of-aco','vazamento no cilindro');await ck(p,'[data-cc="0"]');await W(p,300);await ck(p,'#sheet button[form="osf"]');await W(p,900);
  const os=(await col(p,'os')).find(v=>(v.o||v).eq===rhId);const o=os&&(os.o||os);R('OS gravada: corretiva sem horimetro',o&&{t:o.tipo,h:o.hor},!!o&&o.tipo==='cor'&&o.hor==='');
  await p.close()}
// B) mini app (mecanico): abre OS de implemento
{const sd=JSON.parse(JSON.stringify(seed));sd['equipamentos/RH-01']={codigo:'RH-01',tipo:'Rompedor hidraulico',desc:'Rompedor',marca:'Furukawa',modelo:'HB20G',serie:'FX123',status:'ativo',aplicadoEm:'EH-03',aplicHist:[]};
  const p=await abre(MEC,WD,sd);await p.evaluate(()=>__T().osNova());await W(p);
  const l=await p.evaluate(()=>[...document.querySelectorAll('[data-eqp]')].map(x=>x.innerText.replace(/\s+/g,' ')));R('Mini app: Nova OS lista o RH-01 (marca · modelo · serie)',l,l.some(x=>/RH-01 Furukawa · HB20G · FX123/.test(x)));
  await ck(p,'[data-eqp="RH-01"]');await W(p);
  const tps=await p.evaluate(()=>[...document.querySelectorAll('[data-tp]')].map(x=>x.innerText));R('Mini app: so Corretiva e sem horimetro',tps,tps.length===1&&!(await vis(p,'#of-hor')));
  await shot(p,'f-os-mini');
  await p.fill('#of-aco','ponteira gasta');await ck(p,'[data-cc="0"]');await W(p,300);await ck(p,'#sheet button[form="osf"]');await W(p,900);
  const os=(await col(p,'os')).find(v=>(v.o||v).eq==='RH-01');R('Mini app: OS do implemento gravada',!!os);
  await p.close()}
R('Sem erros na pagina',errs,errs.length===0);
console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})();
