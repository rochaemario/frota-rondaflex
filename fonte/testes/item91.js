// Item 91: listas de escolha em ordem alfabetica ("Outros"/"Sem tipo"/"Sem categoria" por ultimo); a ordem gravada nao muda.
// Uso: node item91.js [frota.html] [largura]
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
html=html.replace('const OS_ON=true;','window.__T=()=>({S,render,formEq,formLista,formStock,cfgNow,optList,catOpts,frentesDe,AREAS_DM,TIPOS,CATS});const OS_ON=true;');
const LST={donos:['Serginho','Polidoro','Rondaflex','Alfa Locacoes'],locais:['DM1','PQ','Outros'],areas:['Planta','Mina'],frentes:['Britador','Geral','PDR II','Manutencao','UG'],
 cats:['Filtro','Oleo','Aditivo','Graxa','Outros','Correia'],tipos:['Pa carregadeira','Motoniveladora','Manipulador telescopico','Retroescavadeira','Escavadeira hidraulica','Caminhao basculante','Rompedor hidraulico'],impl:['Rompedor hidraulico']};
const seed={'config/listas':LST,'equipamentos/CB-01':{codigo:'CB-01',tipo:'Caminhao basculante',status:'ativo',alocacao:'DM1',area:'Mina',frente:'UG',itens:[]},
 'estoque/s1':{desc:'Filtro de oleo',tipo:'Filtro',ref:'W950',marca:'Mann',qtd:2,alm:'FIL-0001'}};
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(62),JSON.stringify(v))};
const az=(l,fim)=>{const f=x=>/^(outros?|sem tipo|sem categoria)$/i.test(x);const c=new Intl.Collator('pt-BR',{numeric:true,sensitivity:'base'});return l.slice().sort((a,b)=>(f(a)-f(b))||c.compare(a,b))};
const igual=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const ctx=await b.newContext({viewport:{width:WD,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page({uid:'adm',papel:'admin',nome:'Mario'})}));await p.goto('http://app.test/');await p.waitForTimeout(1600);
const W=ms=>p.waitForTimeout(ms||400);
const opts=sel=>p.evaluate(sel=>[...document.querySelectorAll(sel+' option')].map(o=>o.textContent).filter(t=>t&&!/Escolha/.test(t)),sel);
await p.evaluate(()=>__T().formEq('CB-01'));await W(700);
const tp=await opts('#e-tipo');R('Tipo de equipamento em ordem alfabetica',tp,igual(tp,az(LST.tipos)));
const lc=await opts('#e-aloc');R('Alocado em: alfabetica, Outros por ultimo',lc,igual(lc,['DM1','PQ','Outros']));
const ar=await opts('#e-area');R('Area: alfabetica (Reserva por ultimo)',ar,igual(ar,['Mina','Planta','Reserva']));
const fr=await opts('#e-frente');R('Frente (Mina): alfabetica',fr,igual(fr,['Geral','UG']));
const dn=await opts('#e-locador');R('Proprietario: alfabetica',dn,igual(dn,az(LST.donos)));
await p.evaluate(()=>{const s=document.querySelector('#e-area');s.value='Planta';s.dispatchEvent(new Event('change'))});await W(200);
const fr2=await opts('#e-frente');R('Frente (Planta): alfabetica',fr2,igual(fr2,az(LST.frentes.filter(f=>f!=='UG'))));
await p.screenshot({path:`/tmp/t91-eq-${WD}.png`});
await p.evaluate(()=>document.querySelector('#sheet [data-back]').click());await W(400);
const ct=await p.evaluate(()=>{const d=document.createElement('select');d.innerHTML=__T().catOpts('');return [...d.options].map(o=>o.textContent).filter(t=>!/Escolha/.test(t))});
R('Categoria do estoque: alfabetica, Outros por ultimo',ct,igual(ct,az(LST.cats)));
for(const k of ['tipos','donos','cats','locais']){await p.evaluate(k=>__T().formLista(k,'tudo'),k);await W(500);
  const l=await p.evaluate(()=>[...document.querySelectorAll('#sheet .lst-row span')].map(x=>x.textContent));
  R(`Ajustes › ${k}: alfabetica, Outros por ultimo`,l,igual(l,az(LST[k])));
  await p.evaluate(()=>document.querySelector('#sheet [data-back]').click());await W(300)}
// a ordem gravada nao muda; adicionar entra no fim como antes
await p.evaluate(()=>__T().formLista('tipos','tudo'));await W(500);
await p.fill('#l-v','Betoneira');await p.evaluate(()=>document.querySelector('#fl .btn.pri').click());await W(700);
const gr=await p.evaluate(async()=>(await window.__db.doc('config/listas').get()).data());
R('Banco: ordem gravada igual + novo no fim (nada reordenado)',gr.tipos,igual(gr.tipos,[...LST.tipos,'Betoneira'])&&igual(gr.donos,LST.donos)&&igual(gr.cats,LST.cats));
const l2=await p.evaluate(()=>[...document.querySelectorAll('#sheet .lst-row span')].map(x=>x.textContent));
R('Tela depois de adicionar: continua alfabetica',l2,igual(l2,az([...LST.tipos,'Betoneira'])));
R('Rompedor continua implemento',gr.impl,igual(gr.impl,['Rompedor hidraulico']));
R('Sem erros na pagina',errs,errs.length===0);
console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})();
