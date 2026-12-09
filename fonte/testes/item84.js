// Item 84: data discreta no centro da linha (Preventivas › Historico e Filtros de ar), horimetro a direita; Limpeza pequeno antes do horimetro.
// Uso: node item84.js [frota.html] [largura]
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
html=html.replace('const OS_ON=true;','window.__T=()=>({S,render});const OS_ON=true;');
const PO={pid:'e1',desc:'Filtro de oleo',espec:'',estoqueId:'FIL1',qtd:1,un:'un',ivSel:250,ultimaH:900,ultimaData:'2026-10-20'};
const PA={pid:'ea',desc:'Filtro de ar motor',espec:'',estoqueId:'FAR1',qtd:1,un:'un',ivSel:'aval',ultimaH:700,ultimaData:'2026-09-15'};
const seed={
 'equipamentos/EH-01':{codigo:'EH-01',tipo:'Escavadeira',marca:'Volvo',modelo:'EC220',status:'ativo',intervaloPrev:250,horimetro:1000,horimetroData:'2026-11-30',itens:[PO,PA]},
 'equipamentos/EH-02':{codigo:'EH-02',tipo:'Escavadeira',marca:'Volvo',modelo:'EC220',status:'ativo',intervaloPrev:250,horimetro:21400,horimetroData:'2026-11-30',itens:[{...PO,ultimaH:1900}]},
 'equipamentos/CB-01':{codigo:'CB-01',tipo:'Caminhao basculante',marca:'Ford',modelo:'Cargo 2622',status:'ativo',intervaloPrev:250,horimetro:500,horimetroData:'2026-11-30',itens:[{...PO,ultimaH:450}]},
 'estoque/FIL1':{ref:'LF3349',alm:'FIL-0001',desc:'Filtro de oleo',marca:'Fleet',tipo:'filtro',un:'un',minimo:1,qtd:10},
 'estoque/FAR1':{ref:'AF25',alm:'FIL-0003',desc:'Filtro de ar motor',marca:'Fleet',tipo:'filtro',un:'un',minimo:1,qtd:10},
 'estoque/FAC':{ref:'CAB1',alm:'FIL-0004',desc:'Filtro da cabine',marca:'Fleet',tipo:'filtro',un:'un',minimo:1,qtd:10},
 'trocas/fr1':{tipo:'filtro_ar',sub:'Motor',servico:'Troca',equipId:'EH-01',data:'2026-09-15',horimetro:700,itens:[],ajuste:true,resp:'',obs:''},
 'trocas/pv1':{equipId:'EH-01',data:'2026-10-01',horimetro:800,itens:[{pid:'',desc:'Filtro de ar motor',espec:'FIL-0003',qtd:1,un:'un',estoqueId:'FAR1'}],ajuste:true,resp:'',obs:''},
 'trocas/pv2':{equipId:'EH-01',data:'2026-10-20',horimetro:900,itens:[{pid:'',desc:'Filtro da cabine',espec:'FIL-0004',qtd:1,un:'un',estoqueId:'FAC'}],ajuste:true,resp:'',obs:''},
 'trocas/fr2':{tipo:'filtro_ar',sub:'Motor',servico:'Troca',equipId:'CB-01',data:'2026-11-01',horimetro:450,itens:[],ajuste:true,resp:'',obs:''},
 'trocas/pv3':{equipId:'CB-01',data:'2026-11-01',horimetro:450,itens:[{pid:'',desc:'Filtro de ar motor',espec:'FIL-0003',qtd:1,un:'un',estoqueId:'FAR1'}],ajuste:true,resp:'',obs:''},
 'trocas/pv4':{equipId:'EH-02',data:'2026-11-12',horimetro:21345.7,itens:[{pid:'',desc:'Filtro de oleo',espec:'FIL-0001',qtd:1,un:'un',estoqueId:'FIL1'}],ajuste:true,resp:'',obs:''},
 'trocas/fr4':{tipo:'filtro_ar',sub:'Ar condicionado',servico:'Troca',equipId:'CB-01',data:'2026-11-05',horimetro:460,itens:[],ajuste:true,resp:'',obs:''},
 'trocas/fr3':{tipo:'filtro_ar',sub:'Ar condicionado',servico:'Limpeza',equipId:'EH-02',data:'2026-11-10',horimetro:21345.7,itens:[],ajuste:true,resp:'',obs:''}};
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(62),JSON.stringify(v))};
const OUT='/tmp/t84';fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const ctx=await b.newContext({viewport:{width:WD,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page({uid:'adm',papel:'admin',nome:'Mario'})}));await p.goto('http://app.test/');await p.waitForTimeout(1600);
const W=ms=>p.waitForTimeout(ms||400);
const med=sel=>p.evaluate(sel=>{const Wd=document.documentElement.clientWidth;return [...document.querySelectorAll(sel)].filter(r=>r.offsetParent).map(r=>{const d=r.querySelector('.d84'),q=r.querySelector('.r84'),db=d.getBoundingClientRect(),qb=q.getBoundingClientRect(),rr=r.getBoundingClientRect();
  const t=document.createRange();t.selectNodeContents(d);const tb=t.getBoundingClientRect();
  return {tx:r.innerText.replace(/\s+/g,' ').trim(),dc:Math.round(tb.left+tb.width/2-(db.left+db.width/2)),dx:Math.round(tb.left),dfs:getComputedStyle(d).fontSize,dcut:d.scrollWidth>d.clientWidth+1,qw:Math.round(qb.width),qcut:q.scrollWidth>q.clientWidth+1,fora:rr.right>Wd+1||qb.right>rr.right+1,h:Math.round(rr.height)}})},sel);
// Preventivas › Historico
await p.evaluate(()=>{const T=__T();T.S.focus='manut';T.S.pvTab='hist';T.render()});await W(500);
let M=await med('[data-pvp="hist"] [data-hist]');
R('Historico: TAG · data · "Ultima N h" (sem "com")',M.map(x=>x.tx),M.length===3&&M.every(x=>/^[A-Z]{2}-\d\d \d\d\/\d\d\/\d{4} Ultima [\d.,]+ h$/.test(x.tx))&&M.some(x=>/EH-02 12\/11\/2026 Ultima 21\.345,7 h/.test(x.tx)));
R('Historico: data centralizada, ~12 px, sem cortar',M.map(x=>[x.dc,x.dfs,x.dcut]),M.every(x=>Math.abs(x.dc)<=1&&x.dfs==='12px'&&!x.dcut));
R('Historico: coluna da direita >= 118 px e datas alinhadas',M.map(x=>[x.qw,x.dx]),M.every(x=>x.qw>=118)&&new Set(M.map(x=>x.dx)).size===1);
R('Historico: nada corta nem sai da tela',M.filter(x=>x.qcut||x.fora).length,M.every(x=>!x.qcut&&!x.fora));
await p.screenshot({path:`${OUT}/hist-${WD}.png`});
await p.evaluate(()=>document.querySelector('[data-hist="EH-02"]').click());await W(600);
R('Historico: tocar abre o mesmo de hoje (preventivas do equipamento)',await p.evaluate(()=>document.querySelector('#sheet .sh-tt').innerText.replace(/\s+/g,' ')),await p.evaluate(()=>/EH-02.*Preventivas realizadas/.test(document.querySelector('#sheet .sh-tt').innerText.replace(/\s+/g,' '))));
await p.evaluate(()=>document.querySelector('#sheet [data-back]').click());await W(600);
await p.evaluate(()=>{const T=__T();T.S.pvTab='cron';T.render()});await W();
R('Cronograma sem mudanca (sem d84/r84)',null,await p.evaluate(()=>!document.querySelector('[data-pvp="cron"] .d84,[data-pvp="cron"] .r84')&&!!document.querySelector('[data-pvp="cron"] [data-cron]')));
// Filtros de ar
await p.evaluate(()=>{const T=__T();T.S.focus='far';T.S.farTab='mot';T.render()});await W(500);
M=await med('[data-pvp="mot"] [data-fart]');
R('Motor: TAG · data · horimetro, sem "Troca" e sem "via preventiva"',M.map(x=>x.tx),M.length===3&&M.every(x=>/^[A-Z]{2}-\d\d \d\d\/\d\d\/\d{4} [\d.,]+ h$/.test(x.tx)));
R('Motor: data centralizada e alinhada, coluna >= 118 px',M.map(x=>[x.dc,x.dx,x.qw]),M.every(x=>Math.abs(x.dc)<=1&&x.qw>=130&&x.dfs==='12px')&&new Set(M.map(x=>x.dx)).size===1);
await p.evaluate(()=>document.querySelector('[data-pvt="ac"]').click());await W();
M=await med('[data-pvp="ac"] [data-fart]');
R('Ar cond.: Limpeza pequeno antes do horimetro so na limpeza',M.map(x=>x.tx),M.length===3&&/^EH-02 10\/11\/2026 Limpeza ?21\.345,7 h$/.test(M[0].tx)&&/^CB-01 05\/11\/2026 460 h$/.test(M[1].tx)&&/^EH-01 20\/10\/2026 900 h$/.test(M[2].tx));
R('Ar cond.: horimetro longo + Limpeza sem cortar; datas alinhadas',M.map(x=>[x.qw,x.dx,x.qcut,x.dcut,x.fora]),M.every(x=>!x.qcut&&!x.dcut&&!x.fora)&&new Set(M.map(x=>x.dx)).size===1);
R('Ar cond.: "Limpeza" menor que o horimetro',null,await p.evaluate(()=>{const l=document.querySelector('.l84'),h=l.parentNode.querySelector('b');return parseFloat(getComputedStyle(l).fontSize)<parseFloat(getComputedStyle(h).fontSize)&&l.getBoundingClientRect().right<=h.getBoundingClientRect().left}));
await p.screenshot({path:`${OUT}/ac-${WD}.png`});
await p.evaluate(()=>document.querySelector('[data-fart="fr3"]').click());await W(600);
R('Filtros: tocar abre aquela troca',null,await p.evaluate(()=>/Filtro de ar · Ar condicionado/.test(document.querySelector('#sheet .sh-tt').innerText)));
await p.evaluate(()=>document.querySelector('#sheet [data-back]').click());await W(600);
await p.evaluate(()=>document.querySelector('[data-fart="pv2"]').click());await W(600);
R('Filtros: via preventiva abre a preventiva',null,await p.evaluate(()=>/Preventiva de 20\/10\/2026/.test(document.querySelector('#sheet .sh-tt').innerText)));
R('Sem erros na pagina',errs,errs.length===0);
console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})();
