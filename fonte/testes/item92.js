// Item 92: Frota › Equipamentos com todos os tipos abertos (modelo do Editar equipamento); inativos so pelo Filtrar › Situacao.
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
html=html.replace('const OS_ON=true;','window.__T=()=>({S,render,NAV});const OS_ON=true;');
const E=(c,t,o={})=>({codigo:c,tipo:t,status:'ativo',marca:'M',modelo:'X',horimetro:10,itens:[],...o});
const seed={'equipamentos/PC-01':E('PC-01','Pa carregadeira'),'equipamentos/CB-02':E('CB-02','Caminhao basculante'),'equipamentos/CB-01':E('CB-01','Caminhao basculante'),
 'equipamentos/MN-01':E('MN-01','Motoniveladora'),'equipamentos/XX-1':E('XX-1',''),'equipamentos/RHD-01':E('RHD-01','Rompedor hidraulico',{serie:'S1'}),
 'equipamentos/CB-09':E('CB-09','Caminhao basculante',{status:'inativo'}),'equipamentos/EH-09':E('EH-09','Escavadeira hidraulica',{status:'inativo'}),'config/mecanicos':{lista:[]}};
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(62),JSON.stringify(v))};const igual=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const ctx=await b.newContext({viewport:{width:WD,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page({uid:'adm',papel:'admin',nome:'Mario'})}));await p.goto('http://app.test/');await p.waitForTimeout(1600);
const W=ms=>p.waitForTimeout(ms||400);
await p.evaluate(()=>{const T=__T();T.S.focus='equip';T.render()});await W(500);
const lst=()=>p.evaluate(()=>[...document.querySelectorAll('#app .eqv-l .tsec-h')].map(h=>[h.querySelector('span').textContent,h.querySelector('em').textContent,[...h.nextElementSibling.querySelectorAll('.tq-c')].map(x=>x.textContent),!h.nextElementSibling.hidden&&h.nextElementSibling.offsetHeight>0]));
let L=await lst();
R('Todos os tipos abertos, em ordem alfabetica, Sem tipo por ultimo',L.map(x=>x[0]),igual(L.map(x=>x[0]),['Caminhao basculante','Motoniveladora','Pa carregadeira','Rompedor hidraulico','Sem tipo'])&&L.every(x=>x[3]));
R('Contagem no titulo e equipamentos pela TAG',L.map(x=>[x[1],x[2]]),igual(L[0][2],['CB-01','CB-02'])&&L[0][1]==='2');
R('Inativos fora da lista (sem grupo Inativos)',L.flatMap(x=>x[2]),!L.flatMap(x=>x[2]).some(c=>/09/.test(c))&&!(await p.evaluate(()=>/Inativos/.test(document.querySelector('#app').innerText))));
await p.evaluate(()=>document.querySelector('#app .eqv-l .tsec-h').click());await W(300);
R('Tocar no titulo nao recolhe',(await lst())[0][3],(await lst())[0][3]&&!(await p.evaluate(()=>!!document.querySelector('#sheet.open,#sheet .sh-tt'))));
await p.screenshot({path:`/tmp/t92-lista-${WD}.png`});
const res=await p.evaluate(()=>document.querySelector('.subbar .sb-sub,.tb .sub')&&(document.querySelector('.subbar .sb-sub')||{}).textContent);
R('Resumo do topo igual (equipamentos, implementos, tipos)',res,/5 equipamentos · 1 implemento · 5 tipos/.test(res||''));
// abrir ficha
await p.evaluate(()=>document.querySelector('#app [data-eq="PC-01"]').click());await W(700);
R('Tocar no equipamento abre a ficha',await p.evaluate(()=>(document.querySelector('#sheet .sh-tt')||{}).innerText),await p.evaluate(()=>/PC-01/.test((document.querySelector('#sheet .sh-tt')||{}).innerText||'')));
await p.evaluate(()=>{__T().NAV.length=0;document.querySelector('#scrim').click()});await W(500);
// Filtrar Situacao: Inativos
await p.evaluate(()=>document.querySelector('[data-eqff]').click());await W(500);
const crit=await p.evaluate(()=>[...document.querySelectorAll('#sheet [data-gr]')].map(b=>b.innerText.replace(/\s+/g,' ').trim()));
R('Filtrar tem o criterio Situacao (sem escolha = Ativos)',crit,crit.some(x=>/^Situacao Ativos ›$/.test(x))&&crit.some(x=>/^Implementos Todos ›$/.test(x)));
await p.evaluate(()=>document.querySelector('#sheet [data-gr="sit"]').click());await W(200);
await p.evaluate(()=>document.querySelector('#sheet [data-go="sit"] [data-gv="in"]').click());await W(200);
R('Contagem do Filtrar com Inativos',await p.evaluate(()=>document.querySelector('#eqff-n').textContent),await p.evaluate(()=>document.querySelector('#eqff-n').textContent==='2 equipamentos'));
await p.evaluate(()=>document.querySelector('#eqff').requestSubmit());await W(600);
L=await lst();R('Com Inativos: inativos agrupados por tipo',L.map(x=>[x[0],x[2]]),igual(L.map(x=>[x[0],x[2]]),[['Caminhao basculante',['CB-09']],['Escavadeira hidraulica',['EH-09']]]));
R('Pilula azul "Inativos ✕"',await p.evaluate(()=>[...document.querySelectorAll('.eqf-pl button')].map(b=>b.textContent)),await p.evaluate(()=>[...document.querySelectorAll('.eqf-pl button')].some(b=>b.textContent==='Inativos ✕')));
await p.screenshot({path:`/tmp/t92-inativos-${WD}.png`});
// Ativos + Inativos
await p.evaluate(()=>document.querySelector('[data-eqff]').click());await W(500);
await p.evaluate(()=>document.querySelector('#sheet [data-gr="sit"]').click());await W(200);await p.evaluate(()=>document.querySelector('#sheet [data-go="sit"] [data-gv="at"]').click());await W(200);
await p.evaluate(()=>document.querySelector('#eqff').requestSubmit());await W(600);
L=await lst();R('Ativos e Inativos: todos',L.flatMap(x=>x[2]).length,L.flatMap(x=>x[2]).length===8);
// tirar pilulas
await p.evaluate(()=>[...document.querySelectorAll('.eqf-pl button')].forEach(b=>b.click()));await W(400);await p.evaluate(()=>[...document.querySelectorAll('.eqf-pl button')].forEach(b=>b.click()));await W(400);
L=await lst();R('Sem filtro: volta so ativos',L.flatMap(x=>x[2]).length,L.flatMap(x=>x[2]).length===6);
// Implementos e busca continuam
await p.evaluate(()=>{const T=__T();T.S.eqF={q:'',imp:['so'],sit:[]};T.render()});await W(400);L=await lst();
R('Filtrar › So implementos continua',L.map(x=>x[2]),igual(L.flatMap(x=>x[2]),['RHD-01']));
await p.evaluate(()=>{const T=__T();T.S.eqF={q:'pa',imp:[],sit:[]};T.render()});await W(400);L=await lst();
R('Busca continua',L.flatMap(x=>x[2]),L.flatMap(x=>x[2]).includes('PC-01')&&!L.flatMap(x=>x[2]).includes('CB-01'));
const fit=await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);R(`Nada sai da tela (${WD} px)`,fit,fit);
R('Sem erros na pagina',errs,errs.length===0);
console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})();
