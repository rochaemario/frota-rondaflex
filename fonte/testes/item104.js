// Item 104: kits por equipamento (+ › Editar equipamento › Kits; ficha › Kit so com os marcados). Uso: node item104.js [frota.html] [largura]
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
html=html.replace('const OS_ON=true;','window.__T=()=>({S,NAV,eqById,formEq,openEq,openKitGrupo,openKitEq,kitsDoEq});const OS_ON=true;');
const f=(desc,alm)=>({desc,ref:alm,codigo:'',alm,marca:'Cat',qtd:5,un:'un',tipo:'filtro',cat:'FIL'});
const kit=(c,rot,o)=>({desc:c,codigo:c,kit:true,tipo:'kit',kTipo:'PC',kMarca:'Caterpillar',kModelo:'966L',kRot:rot,comps:[{id:'a',qtd:1},{id:'b',qtd:1}],qtd:0,...o});
const eq=(c,o)=>({codigo:c,tipo:'Pa carregadeira',marca:'Caterpillar',modelo:'966L',status:'ativo',intervaloPrev:500,horimetro:1000,horimetroData:'2026-12-10',itens:[],...o});
const seed={'config/mecanicos':{lista:[]},'config/equivalencias':{pares:[]},'estoque/a':f('Filtro A','FIL-0001'),'estoque/b':f('Filtro B','FIL-0002'),
 'estoque/k5':kit('KIT-PC-966L-500H','500H'),'estoque/k1':kit('KIT-PC-966L-1000H','1000H'),'estoque/kx':{...kit('KIT-ESPECIAL-PC06','',{kTipo:'',kModelo:'',kMarca:''})},
 'equipamentos/PC-06':eq('PC-06'),'equipamentos/PC-07':eq('PC-07',{kitProprio:true})};
const page=`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu={uid:'adm',papel:'admin',nome:'Mario'}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const J=JSON.stringify,R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(66),ok?'':J(v))};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];const ctx=await b.newContext({viewport:{width:WD,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await ctx.route('**/*',r=>r.request().url().startsWith('http://app.test/')?r.fulfill({contentType:'text/html',body:page}):r.abort());await p.goto('http://app.test/');await p.waitForTimeout(1600);
const W=ms=>p.waitForTimeout(ms||350),ev=(fn,a)=>p.evaluate(fn,a),shot=n=>p.screenshot({path:`/tmp/t104-${n}-${WD}.png`});
const fit=async n=>{const x=await ev(()=>{const b=document.querySelector('#sheet .sh-body');return b.scrollWidth<=b.clientWidth+1});R('Nada sai da tela: '+n,x,x)};
const rows=()=>ev(()=>[...document.querySelectorAll('#e-kits .kq-r')].map(r=>r.innerText.replace(/\s+/g,' ').trim()+(r.querySelector('input').checked?' [x]':'')));
const ficha=()=>ev(()=>[...document.querySelectorAll('#sheet .km-l .km-k')].map(x=>x.innerText.replace(/\s+/g,' ').trim()));
await ev(()=>{__T().NAV.length=0;__T().formEq('PC-06',1)});await W(800);
let L=await rows();R('Kits: 250 a 2000 h, nada marcado',L,J(L)===J(['250 h','350 h','500 h','1.000 h','2.000 h']));
R('Caixa "Kit proprio" antiga saiu',0,await ev(()=>!document.querySelector('#e-kprop')));
const marca=rt=>ev(rt=>{const c=document.querySelector(`[data-kqr="${rt}"]`);c.checked=!c.checked;c.dispatchEvent(new Event('change'))},rt);
await marca('500H');await marca('1000H');await marca('2000H');L=await rows();
R('Marcado mostra o kit do modelo ou "Sem kit"',L,/KIT-PC-966L-500H do modelo Outro kit/.test(L[2])&&/KIT-PC-966L-1000H do modelo/.test(L[3])&&/2.000 h Sem kit Outro kit/.test(L[4]));
await ev(()=>document.querySelector('[data-kqo="2000H"]').click());await W();await p.fill('#kq-q','especial');await W();
await ev(()=>document.querySelector('#kq-pl [data-kqk]').scrollIntoView({block:'center'}));await shot('pick');await fit('outro kit');
await ev(()=>document.querySelector('#kq-pl [data-kqk="kx"]').click());await W();L=await rows();R('Outro kit: proprio, botao Trocar',L[4],/KIT-ESPECIAL-PC06 proprio Trocar/.test(L[4]));
await ev(()=>document.querySelector('#kq-add').click());await p.fill('#kq-iv','0');await ev(()=>document.querySelector('#kq-ivok').click());R('Outro intervalo invalido avisa',0,await ev(()=>!document.querySelector('#kq-ival').hidden));
await p.fill('#kq-iv','750');await ev(()=>document.querySelector('#kq-ivok').click());await W();L=await rows();R('Outro intervalo 750 h entra marcado, em ordem',L,/^750 h Sem kit/.test(L[3])&&/\[x\]/.test(L[3]));
await ev(()=>document.querySelector('#e-kits').scrollIntoView({block:'start'}));await W(200);await shot('editar');await fit('editar');
await ev(()=>document.querySelector('#fe').requestSubmit());await W(1000);
let E=await ev(()=>__store['equipamentos/PC-06']);R('Gravado: kitsEq e kitProprio',[E.kitsEq,E.kitProprio],J(E.kitsEq)===J({'500H':'','750H':'','1000H':'','2000H':'kx'})&&E.kitProprio===true);
R('Kits do equipamento (Registrar) = so os marcados',await ev(()=>__T().kitsDoEq(__T().eqById('PC-06')).map(k=>k.codigo)),await ev(()=>JSON.stringify(__T().kitsDoEq(__T().eqById('PC-06')).map(k=>k.codigo))===JSON.stringify(['KIT-ESPECIAL-PC06','KIT-PC-966L-500H','KIT-PC-966L-1000H'])));
// ficha
await ev(()=>{__T().NAV.length=0;__T().openEq('PC-06')});await W(700);let bt=await ev(()=>document.querySelector('[data-ekq]').innerText);R('Ficha: botao com 4 kits (proprio)',bt,bt==='4 kits (proprio)');
await ev(()=>document.querySelector('[data-ekq]').click());await W(700);L=await ficha();
R('Tela do kit: so os marcados, sem kit tracejado',L,L.length===4&&/500 h KIT-PC-966L-500H/.test(L[0])&&/750 h Sem kit/.test(L[1])&&/2.000 h KIT-ESPECIAL/.test(L[3])&&/proprio/.test(L[3]));
R('Sem o botao "Novo kit deste modelo"',0,await ev(()=>!document.querySelector('#km-novo')));await shot('ficha');await fit('ficha kit');
// modelo e outro equipamento iguais
await ev(()=>{__T().NAV.length=0;__T().openKitGrupo('PC|'+'CATERPILLAR|966L')});await W(600);R('Estoque › Kits do modelo continua com "Novo kit deste modelo"',0,await ev(()=>!!document.querySelector('#km-novo')));
R('PC-07 (kit proprio antigo, nada marcado) igual a antes',0,await ev(()=>__T().kitsDoEq(__T().eqById('PC-07')).length===0));
await ev(()=>{__T().NAV.length=0;__T().openKitEq('PC-07')});await W(500);R('Sem nada marcado: tela sem kits',0,await ev(()=>!document.querySelector('#sheet .km-k')));
// desmarcar tudo volta como antes
await ev(()=>{__T().NAV.length=0;__T().formEq('PC-06',1)});await W(800);for(const r of ['500H','750H','1000H','2000H'])await marca(r);await ev(()=>document.querySelector('#fe').requestSubmit());await W(1000);
E=await ev(()=>__store['equipamentos/PC-06']);R('Desmarcar tudo: volta a usar o modelo',[E.kitsEq,E.kitProprio],J(E.kitsEq)==='{}'&&await ev(()=>__T().kitsDoEq(__T().eqById('PC-06')).length===2));
R('Sem erros na pagina',errs,!errs.length);console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})().catch(e=>{console.log('ERRO',e.message);process.exit(2)});
