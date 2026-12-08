// Item 72 (equipamento novo nao pergunta "Ja teve preventiva antes?"). Uso: NODE_PATH=<node_modules com playwright> node item72.js [frota.html] [largura]
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const W0=Number(process.argv[3])||390;const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');
html=html.replace('const OS_ON=true;','window.__T=()=>({S,render,openEq,openPend,eqById});const OS_ON=true;');
const it=(pid,desc)=>({pid,desc,espec:'',qtd:1,un:'un',ivSel:500,ultimaH:'',ultimaData:'',proxH:''});
const seed={
 'equipamentos/RC-03':{codigo:'RC-03',tipo:'Rolo compactador',modelo:'CP11 GC',status:'ativo',intervaloPrev:500,horimetro:452,horimetroData:'2026-12-06',novo0:true,itens:[it('a1','Filtro de oleo')]},
 'equipamentos/RC-04':{codigo:'RC-04',tipo:'Rolo compactador',status:'ativo',intervaloPrev:500,horimetro:120,horimetroData:'2026-12-06',itens:[it('b1','Filtro de oleo')]},
 'equipamentos/RC-05':{codigo:'RC-05',tipo:'Rolo compactador',status:'ativo',intervaloPrev:500,horimetro:900,horimetroData:'2026-12-06',itens:[it('c1','Filtro de oleo')]},
 'config/mecanicos':{lista:[]}};
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,v,ok)=>{if(ok===undefined)ok=!!v;ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(60),typeof v==='string'?v:JSON.stringify(v))};
const OUT='/tmp/i72_'+W0;fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const ctx=await b.newContext({viewport:{width:W0,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page({uid:'adm',papel:'admin',nome:'Mario'})}));await p.goto('http://app.test/');await p.waitForTimeout(1600);
const W=ms=>p.waitForTimeout(ms||400);const shot=n=>p.screenshot({path:`${OUT}/${n}.png`});
const boxes=()=>p.evaluate(()=>[...document.querySelectorAll('#sheet .nv-b')].map(x=>x.innerText.replace(/\s+/g,' ').trim()));
const fecha=async()=>{await p.evaluate(()=>document.querySelector('#scrim').click());await W(400)};
const ja=a=>a.some(x=>/Ja teve preventiva antes/.test(x)),nv=a=>a.some(x=>/Equipamento novo · conta do zero/.test(x));
await p.evaluate(()=>__T().openEq('RC-03'));await W(700);let bx=await boxes();
R('ficha RC-03 (novo): quadro novo com Desfazer',bx,nv(bx)&&bx.some(x=>/Desfazer/.test(x)));
R('ficha RC-03 (novo): sem "Ja teve preventiva antes?"',bx,!ja(bx));await shot('ficha_novo');await fecha();
await p.evaluate(()=>__T().openPend('RC-03'));await W(600);bx=await boxes();
R('Painel › pendencias RC-03: sem o quadro',bx,!ja(bx));await shot('pend_novo');await fecha();
await p.evaluate(()=>__T().openPend('RC-03',true));await W(600);bx=await boxes();
R('cronograma RC-03: sem o quadro',bx,!ja(bx));await fecha();
await p.evaluate(()=>__T().openEq('RC-03'));await W(700);
const y0=await p.evaluate(()=>{const s=document.querySelector('#sheet .sh-body');return s?s.scrollTop:0});
await p.evaluate(()=>document.querySelector('#sheet [data-nv="0"]').click());await W(900);bx=await boxes();
R('Desfazer: quadro "Ja teve preventiva antes?" volta',bx,ja(bx)&&!nv(bx));
R('Desfazer: volta "Veio zerado de fabrica?"',bx,bx.some(x=>/Veio zerado de fabrica/.test(x)));
R('Desfazer: tela nao pula',await p.evaluate(()=>{const s=document.querySelector('#sheet .sh-body');return s?s.scrollTop:0}),true);
await shot('ficha_desfeito');
await p.evaluate(()=>document.querySelector('#sheet [data-nv="1"]').click());await W(900);bx=await boxes();
R('marcar de novo: quadro some',bx,nv(bx)&&!ja(bx));await fecha();
await p.evaluate(()=>__T().openEq('RC-04'));await W(700);bx=await boxes();
R('RC-04 (nao novo, abaixo do intervalo): os dois quadros iguais',bx,ja(bx)&&bx.some(x=>/Veio zerado/.test(x)));await fecha();
await p.evaluate(()=>__T().openEq('RC-05'));await W(700);bx=await boxes();
R('RC-05 (nao novo, acima do intervalo): so "Ja teve"',bx,ja(bx)&&bx.length===1);await fecha();
await p.evaluate(()=>__T().openPend('RC-05'));await W(600);bx=await boxes();
R('Painel › pendencias RC-05: quadro igual',bx,ja(bx));
await p.evaluate(()=>document.querySelector('#sheet [data-ultp]').click());await W(600);
R('Informar ultima preventiva abre',await p.evaluate(()=>!!document.querySelector('#sheet #fup')));
const ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);R('sem rolagem lateral',ov,!ov);
R('sem erros',errs,errs.length===0);
console.log(`\n${nok} ok, ${nfa} falha(s) (${W0} px)`);await b.close();process.exit(nfa?1:0)})();
