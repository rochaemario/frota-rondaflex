// Item 80: Painel › Estoque com a linha padrao do estoque (nome; codigo · marca · referencia).
// Uso: node item80.js [frota.html] [largura]
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
html=html.replace('const OS_ON=true;','window.__T=()=>({S,render,vPainel,esRow});const OS_ON=true;');
const seed={'estoque/VOE':{ref:'VOE962500',alm:'FIL-0962',desc:'Filtro do combustivel',marca:'Volvo',tipo:'filtro',un:'un',minimo:5,qtd:1},
 'estoque/OK':{ref:'LF3349',alm:'FIL-3349',desc:'Filtro do oleo',marca:'Fleetguard',tipo:'filtro',un:'un',minimo:1,qtd:9}};
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(60),JSON.stringify(v))};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const ctx=await b.newContext({viewport:{width:WD,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page({uid:'adm',papel:'admin',nome:'Mario'})}));await p.goto('http://app.test/');await p.waitForTimeout(1600);
const r=await p.evaluate(()=>{const T=__T();T.S.pnTab='st';const d=document.createElement('div');d.innerHTML=T.vPainel();document.body.appendChild(d);
  const row=d.querySelector('.pn-st .es-r');if(!row)return null;const sub=row.querySelector('.es-t').children[1];
  return {n:row.querySelector('.es-n').innerText,sub:sub&&sub.innerText,cls:sub&&sub.className,mono:sub&&getComputedStyle(sub).fontFamily}});
R('Painel › Estoque: nome',r&&r.n,!!r&&r.n==='Filtro do combustivel');
R('Linha 2: codigo · marca · referencia',r&&r.sub,!!r&&/^FIL-0962\s*·\s*Volvo\s*·\s*VOE962500$/.test(r.sub.replace(/\s+/g,' ').trim()));
// mesma linha da listagem do Estoque
const ref=await p.evaluate(()=>{const d=document.createElement('div');const T=__T();d.innerHTML=T.esRow(T.S.estoque.find(s=>s.id==='VOE'));const sub=d.querySelector('.es-t').children[1];return {sub:sub.innerText,cls:sub.className}});
const nz=t=>String(t||'').replace(/\s+/g,' ').trim();R('Igual a linha da listagem do Estoque',[r&&nz(r.sub),nz(ref.sub)],!!r&&nz(r.sub)===nz(ref.sub)&&r.cls===ref.cls);
R('Sem erros na pagina',errs,errs.length===0);
console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})();
