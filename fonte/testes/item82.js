// Item 82: tela Filtros de ar no modelo das Preventivas (busca, abas Motor / Ar condicionado com todos os registros, tocar abre a troca).
// Uso: node item82.js [frota.html] [largura]
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
html=html.replace('const OS_ON=true;','window.__T=()=>({S,render});const OS_ON=true;');
const PO={pid:'e1',desc:'Filtro de oleo',espec:'',estoqueId:'FIL1',qtd:1,un:'un',ivSel:250,ultimaH:900,ultimaData:'2026-10-20'};
const PA={pid:'ea',desc:'Filtro de ar motor',espec:'',estoqueId:'FAR1',qtd:1,un:'un',ivSel:'aval',ultimaH:700,ultimaData:'2026-09-15'};
const seed={
 'equipamentos/EH-01':{codigo:'EH-01',tipo:'Escavadeira',marca:'Volvo',modelo:'EC220',status:'ativo',intervaloPrev:250,horimetro:1000,horimetroData:'2026-11-30',itens:[PO,PA]},
 'equipamentos/EH-02':{codigo:'EH-02',tipo:'Escavadeira',marca:'Volvo',modelo:'EC220',status:'ativo',intervaloPrev:250,horimetro:2100,horimetroData:'2026-11-30',itens:[{...PO,ultimaH:1900}]},
 'equipamentos/CB-01':{codigo:'CB-01',tipo:'Caminhao basculante',marca:'Ford',modelo:'Cargo 2622',status:'ativo',intervaloPrev:250,horimetro:500,horimetroData:'2026-11-30',itens:[{...PO,ultimaH:450}]},
 'estoque/FIL1':{ref:'LF3349',alm:'FIL-0001',desc:'Filtro de oleo',marca:'Fleet',tipo:'filtro',un:'un',minimo:1,qtd:10},
 'estoque/FAR1':{ref:'AF25',alm:'FIL-0003',desc:'Filtro de ar motor',marca:'Fleet',tipo:'filtro',un:'un',minimo:1,qtd:10},
 'estoque/FAC':{ref:'CAB1',alm:'FIL-0004',desc:'Filtro da cabine',marca:'Fleet',tipo:'filtro',un:'un',minimo:1,qtd:10},
 'trocas/fr1':{tipo:'filtro_ar',sub:'Motor',servico:'Troca',equipId:'EH-01',data:'2026-09-15',horimetro:700,itens:[],ajuste:true,resp:'',obs:''},
 'trocas/pv1':{equipId:'EH-01',data:'2026-10-01',horimetro:800,itens:[{pid:'',desc:'Filtro de ar motor',espec:'FIL-0003',qtd:1,un:'un',estoqueId:'FAR1'}],ajuste:true,resp:'',obs:''},
 'trocas/pv2':{equipId:'EH-01',data:'2026-10-20',horimetro:900,itens:[{pid:'',desc:'Filtro da cabine',espec:'FIL-0004',qtd:1,un:'un',estoqueId:'FAC'}],ajuste:true,resp:'',obs:''},
 'trocas/fr2':{tipo:'filtro_ar',sub:'Motor',servico:'Troca',equipId:'CB-01',data:'2026-11-01',horimetro:450,itens:[],ajuste:true,resp:'',obs:''},
 'trocas/pv3':{equipId:'CB-01',data:'2026-11-01',horimetro:450,itens:[{pid:'',desc:'Filtro de ar motor',espec:'FIL-0003',qtd:1,un:'un',estoqueId:'FAR1'}],ajuste:true,resp:'',obs:''},
 'trocas/fr3':{tipo:'filtro_ar',sub:'Ar condicionado',servico:'Limpeza',equipId:'EH-02',data:'2026-11-10',horimetro:2050.5,itens:[],ajuste:true,resp:'',obs:''}};
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(62),JSON.stringify(v))};
const OUT='/tmp/t82';fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const ctx=await b.newContext({viewport:{width:WD,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page({uid:'adm',papel:'admin',nome:'Mario'})}));await p.goto('http://app.test/');await p.waitForTimeout(1600);
const W=ms=>p.waitForTimeout(ms||400);
const rows=()=>p.evaluate(()=>[...document.querySelectorAll('[data-pvp]:not([hidden]) [data-fart]')].filter(r=>!r.hidden).map(r=>r.dataset.fart+' '+r.innerText.replace(/\s+/g,' ').trim()));
const tabs=()=>p.evaluate(()=>[...document.querySelectorAll('.seg.pvt [data-pvt]')].map(x=>x.innerText.replace(/\s+/g,' ').trim()+(x.getAttribute('aria-pressed')==='true'?'*':'')));
await p.evaluate(()=>{const T=__T();T.S.focus='far';T.render()});await W(500);
const tx=await p.evaluate(()=>document.querySelector('#app').innerText);
R('topo: Registrar filtro de ar e Relatorio',null,/Registrar filtro de ar/.test(tx)&&/Relatorio/.test(tx));
R('busca com o texto das Preventivas',await p.evaluate(()=>document.querySelector('#fq')&&document.querySelector('#fq').placeholder),await p.evaluate(()=>document.querySelector('#fq').placeholder==='Buscar equipamento: TAG, tipo ou modelo'&&!!document.querySelector('#fq').closest('.finder .search')));
R('sem o texto "Ultima troca de cada equipamento"',null,!/Ultima troca/.test(tx)&&!(await p.evaluate(()=>!!document.querySelector('[data-farh]'))));
let t=await tabs();R('abas Motor 3 (aberta) e Ar condicionado 2',t,t[0]==='Motor 3*'&&/^Ar cond(icionado|\.) 2$/.test(t[1]));
let r=await rows();R('Motor: todos os registros, mais recentes primeiro',r,r.length===3&&r[0].startsWith('fr2 CB-01')&&r[1].startsWith('pv1 EH-01 via preventiva')&&r[2].startsWith('fr1 EH-01'));
R('linha: TAG, data e horimetro',r[0],/CB-01 01\/11\/2026 450(,00)? h/.test(r[0]));
await p.screenshot({path:`${OUT}/motor-${WD}.png`});
await p.evaluate(()=>document.querySelector('[data-pvt="ac"]').click());await W();
t=await tabs();r=await rows();
R('aba Ar condicionado: Limpeza e via preventiva',r,t[1].endsWith('*')&&r.length===2&&/^fr3 EH-02 Limpeza 10\/11\/2026 2\.050,5/.test(r[0])&&/^pv2 EH-01 via preventiva 20\/10\/2026/.test(r[1]));
await p.screenshot({path:`${OUT}/ac-${WD}.png`});
const fora=await p.evaluate(()=>[...document.querySelectorAll('[data-fart],.seg.pvt [data-pvt]')].filter(x=>x.offsetParent&&(x.scrollWidth>x.clientWidth+1||x.getBoundingClientRect().right>document.documentElement.clientWidth+1)).length);
R('nada corta nem sai da tela',fora,fora===0);
await p.evaluate(()=>document.querySelector('[data-fart="fr3"]').click());await W(600);
let st=await p.evaluate(()=>document.querySelector('#sheet .sh-tt').innerText.replace(/\s+/g,' '));
R('tocar abre aquela troca (fr3)',st,/Filtro de ar · Ar condicionado/.test(st)&&/EH-02/.test(st)&&/Limpeza em 10\/11\/2026/.test(st));
await p.evaluate(()=>document.querySelector('#sheet [data-back]').click());await W(600);
await p.evaluate(()=>document.querySelector('[data-pvt="mot"]').click());await W();
await p.evaluate(()=>document.querySelector('[data-fart="pv1"]').click());await W(600);
st=await p.evaluate(()=>document.querySelector('#sheet .sh-tt').innerText.replace(/\s+/g,' '));
R('via preventiva abre a preventiva',st,/Preventiva de 01\/10\/2026/.test(st));
await p.evaluate(()=>document.querySelector('#sheet [data-back]').click());await W(600);
await p.fill('#fq','eh-01');await W();
t=await tabs();r=await rows();R('busca EH-01: Motor so EH-01 e contagens acertadas',[t,r],r.length===2&&r.every(x=>/EH-01/.test(x))&&t[0]==='Motor 2*'&&/ 1$/.test(t[1]));
await p.evaluate(()=>document.querySelector('[data-pvt="ac"]').click());await W();r=await rows();
R('busca vale na outra aba',r,r.length===1&&/^pv2/.test(r[0]));
await p.fill('#fq','cb-01');await W();
const vz=await p.evaluate(()=>{const z=document.querySelector('[data-pvp="ac"] .far82-0');return z&&!z.hidden?z.innerText:''});
R('aba sem registro do equipamento: mensagem curta',vz,vz==='Nenhum registro deste equipamento.');
await p.fill('#fq','cargo');await W();await p.evaluate(()=>document.querySelector('[data-pvt="mot"]').click());await W();r=await rows();
R('busca por modelo',r,r.length===1&&/CB-01/.test(r[0]));
await p.evaluate(()=>{const T=__T();T.render()});await W();r=await rows();
R('busca e aba ficam depois de atualizar a tela',[await p.evaluate(()=>document.querySelector('#fq').value),r.length],r.length===1&&await p.evaluate(()=>document.querySelector('#fq').value==='cargo'));
await p.fill('#fq','');await W();t=await tabs();R('limpar a busca volta tudo',t,t[0]==='Motor 3*');
// Preventivas continuam com as abas
await p.evaluate(()=>{const T=__T();T.S.focus='manut';T.render()});await W(500);
await p.evaluate(()=>document.querySelector('[data-pvt="hist"]').click());await W();
R('Preventivas: abas continuam funcionando',await p.evaluate(()=>__T().S.pvTab),await p.evaluate(()=>__T().S.pvTab==='hist'&&!document.querySelector('[data-pvp="hist"]').hidden));
R('Sem erros na pagina',errs,errs.length===0);
console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})();
