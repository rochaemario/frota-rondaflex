// Item 135: ficha do equipamento com Situacao e Estoque numa linha so. Uso: node item135.js [frota.html] [largura]
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
html=html.replace('const OS_ON=true;','window.__T=()=>({S,NAV,openEq,eqSituacao});const OS_ON=true;');
const st=(desc,alm,qtd,o)=>({desc,ref:'R'+alm,codigo:'',alm,marca:'Cat',qtd,minimo:2,un:'un',tipo:'filtro',cat:'FIL',...o});
const it=(pid,est,ivSel,ult,o)=>({pid,desc:'x',tipo:'filtro',espec:'',estoqueId:est,qtd:1,un:'un',ivSel,ultimaH:ult,ultimaData:'2026-10-01',proxH:'',...o});
const eq=(c,itens,o)=>({codigo:c,tipo:'Escavadeira hidraulica',marca:'Caterpillar',modelo:'320',status:'ativo',intervaloPrev:500,horimetro:1000,horimetroData:'2026-12-20',itens,...o});
const seed={'config/mecanicos':{lista:[]},'config/equivalencias':{pares:[]},
 'estoque/z':st('Filtro vencido zerado','FIL-0001',0),'estoque/i':st('Filtro vencido insuficiente','FIL-0002',1),'estoque/c':st('Filtro vencido com saldo','FIL-0003',9),
 'estoque/m':st('Filtro abaixo do minimo','FIL-0004',1),'estoque/a':st('Filtro de ar sob avaliacao','FIL-0005',0),'estoque/o':st('Oleo 15W-40 com nome bem comprido para ver se quebra a linha','LUB-0001',10,{un:'L',tipo:'oleo',cat:'LUB',minimo:0}),'estoque/ok':st('Filtro tranquilo','FIL-0006',9),
 'equipamentos/EH-07':eq('EH-07',[it('p1','z',500,400),it('p2','i',500,450,{qtd:2}),it('p3','c',500,480),it('p4','m',500,900),it('p5','a','aval',100),it('p6','o',500,900,{qtd:25,comp:'Motor'}),it('p7','o',500,900,{qtd:5,comp:'Transmissao'})]),
 'equipamentos/EH-08':eq('EH-08',[it('q1','ok',500,900)]),'equipamentos/EH-09':eq('EH-09',[it('r1','z',500,900)],{horimetro:''}),'equipamentos/EH-10':eq('EH-10',[],{intervaloPrev:''})};
const page=`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu={uid:'adm',papel:'admin',nome:'Mario'}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const J=JSON.stringify,R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(64),ok?'':J(v))};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];const ctx=await b.newContext({viewport:{width:WD,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await ctx.route('**/*',r=>r.request().url().startsWith('http://app.test/')?r.fulfill({contentType:'text/html',body:page}):r.abort());await p.goto('http://app.test/');await p.waitForTimeout(1600);
const W=ms=>p.waitForTimeout(ms||350),ev=(fn,a)=>p.evaluate(fn,a);
const abre=async c=>{await ev(c=>{__T().NAV.length=0;__T().openEq(c)},c);await W(600)};
const cab=()=>ev(()=>{const h=document.querySelector('#sheet .sit-h');return h?{tx:h.innerText.replace(/\s+/g,' ').trim(),bt:h.tagName==='BUTTON',chev:!!h.querySelector('svg'),ab:h.getAttribute('aria-expanded')}:null});
const rows=()=>ev(()=>[...document.querySelectorAll('#sheet .sit-b .es-r')].map(r=>r.innerText.replace(/\s+/g,' ').trim()));
const tit=()=>ev(()=>{const t=document.querySelector('#sheet .sit-st');return t?t.textContent:''});
const vis=()=>ev(()=>{const b=document.querySelector('#sheet .sit-b');return !!b&&!b.hidden});
await abre('EH-07');let c=await cab();R('EH-07: uma linha "Situacao Critico", fechada, com seta',c,c&&c.tx==='Situacao Critico'&&c.bt&&c.chev&&!(await vis()));
R('Sem o quadro Estoque antigo',0,await ev(()=>!document.querySelector('#sheet .sit-e')));
await p.screenshot({path:`/tmp/t135-fechada-${WD}.png`});
await ev(()=>document.querySelector('#sheet .sit-h .sit-hr').click());await W();R('Tocar abre na propria tela',0,await vis());
let L=await rows();
R('Vencidos em cima, mais vencido primeiro, com Zerado e Insuficiente',L.slice(0,3),/zerado.*Zerado$/i.test(L[0])&&/insuficiente.*Insuficiente$/i.test(L[1])&&/com saldo/.test(L[2])&&!/Zerado|Insuficiente|minimo/.test(L[2]));
R('Titulo "Falta no estoque, sem vencer"',await tit(),await tit()==='Falta no estoque, sem vencer');
const fa=L.slice(3);R('Falta sem vencer: minimo, sob avaliacao zerado e oleo insuficiente, em ordem',fa,fa.length===3&&/abaixo do minimo.*Abaixo do minimo$/i.test(fa[0])&&/sob avaliacao.*Zerado$/i.test(fa[1])&&/15W-40.*Insuficiente$/.test(fa[2]));
R('Oleo em 2 compartimentos: uma linha so (soma 30 L x saldo 10)',0,L.filter(x=>/15W-40/.test(x)).length===1);
R('Nada sai da tela',0,await ev(()=>{const b=document.querySelector('#sheet .sh-body');return b.scrollWidth<=b.clientWidth+1}));
await ev(()=>document.querySelector('#sheet .sit-h').scrollIntoView({block:'start'}));await W(200);await p.screenshot({path:`/tmp/t135-aberta-${WD}.png`});
// redesenho mantem aberta
await ev(()=>{__T().NAV.length=0;__T().openEq('EH-07')});await W(600);R('Redesenho mantem aberta',0,await vis());
await ev(()=>document.querySelector('#sheet .sit-h').click());await W();R('Tocar de novo fecha',0,!(await vis()));
// oleo insuficiente (2 compartimentos somam 30 L, saldo 10) quando nao vence
await ev(()=>{__store['estoque/o'].qtd=10;});
await abre('EH-08');c=await cab();R('Regular sem nada: sem seta e sem toque',c,c&&c.tx==='Situacao Regular'&&!c.bt&&!c.chev);
await abre('EH-09');c=await cab();await ev(()=>document.querySelector('#sheet .sit-h').click());await W();
R('Sem leitura: so a falta, titulo "Falta no estoque"',[c,await tit(),await rows()],/Sem leitura/.test(c.tx)&&await tit()==='Falta no estoque'&&(await rows()).length===1);
await abre('EH-10');c=await cab();R('Sem plano: sem seta',c,c&&/Sem plano/.test(c.tx)&&!c.chev);
R('Sem erros na pagina',errs,!errs.length);console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})().catch(e=>{console.log('ERRO',e.message);process.exit(2)});
