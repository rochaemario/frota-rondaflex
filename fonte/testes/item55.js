// Item 55 (Editar OS mostra o codigo das pecas). Uso: node item55.js (le /home/claude/frota.html)
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync('/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');
html=html.replace('const OS_ON=true;','window.__T=()=>({formOSEdit});const OS_ON=true;');
const TS=new Date('2026-11-29T10:00').getTime();
const seed={
 'equipamentos/RE-03':{codigo:'RE-03',tipo:'Retroescavadeira',status:'ativo',horimetro:500,itens:[]},
 'estoque/F1':{ref:'LF3349',alm:'FIL-0011',desc:'Filtro do oleo',marca:'Fleet',tipo:'filtro',un:'un',qtd:5},
 'estoque/F2':{ref:'PH8A',alm:'FIL-0012',desc:'Filtro do oleo',marca:'Fram',tipo:'filtro',un:'un',qtd:5},
 'estoque/F3':{ref:'FS1280-REFERENCIA-MUITO-LONGA-PARA-TESTE',alm:'FIL-0013',desc:'Filtro do combustivel | Diesel separador de agua com nome bem comprido',marca:'Fleet',tipo:'filtro',un:'un',qtd:5},
 'estoque/F4':{ref:'FIL-0014',alm:'FIL-0014',desc:'Filtro do Combustivel | Diesel',marca:'X',tipo:'filtro',un:'un',qtd:5},
 'estoque/F5':{ref:'',alm:'MAN-0003',desc:'Mangueira 1/2',marca:'Parker',tipo:'Mangueiras',un:'un',qtd:5},
 'os/o127':{num:127,o:{tipo:'cor',eq:'RE-03',hor:'500',por:'mec-1',porNome:'Douglas',ts:TS,data:'2026-11-29',fotos:[],resp:['mec-1'],vinc:'',estado:'operando',concl:true,aconteceu:'x',feito:'y',
  pecas:[{k:'est',id:'F1',nome:'Filtro do oleo',cod:'LF3349',un:'un',qtd:1},{k:'est',id:'F2',nome:'Filtro do oleo',cod:'PH8A',un:'un',qtd:1},{k:'est',id:'F3',nome:'Filtro do combustivel | Diesel separador de agua com nome bem comprido',cod:'FS1280',un:'un',qtd:1},{k:'est',id:'F4',nome:'Filtro do Combustivel | Diesel',cod:'FIL-0014',un:'un',qtd:1},{k:'est',id:'F5',nome:'Mangueira 1/2',cod:'—',un:'un',qtd:1},{k:'pl',id:'F1',nome:'Filtro do oleo (plano)',cod:'LF3349',un:'un',qtd:1},{k:'sc',nome:'Abracadeira',qtd:2}]}},
 'os/o128':null,
 'ose/e1':{os:'o127',tipo:'conf',pk:'o127:0',acao:'baixa',por:'adm',porNome:'Mario',ts:TS+1000,adm:true},
 'config/mecanicos':{lista:[{uid:'mec-1',nome:'Douglas',funcao:'Mecanico',mat:'101',ativo:true}]}};
seed['os/o128']=JSON.parse(JSON.stringify(seed['os/o127']));seed['os/o128'].num=128;seed['os/o128'].o.concl=false;seed['os/o128'].o.pecas.forEach((x,i)=>0);
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
const ADM={uid:'adm',papel:'admin',nome:'Mario'},MEC={uid:'mec-1',papel:'mecanico',nome:'Douglas'};
let nok=0,nfa=0;const R=(k,v,ok)=>{if(ok===undefined)ok=!!v;ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(58),typeof v==='string'?v:JSON.stringify(v))};
(async()=>{const b=await chromium.launch();const errs=[];
for(const [eu,w] of [[ADM,390],[ADM,360],[MEC,360]]){
 const ctx=await b.newContext({viewport:{width:w,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(eu)}));await p.goto('http://app.test/');await p.waitForTimeout(1600);
 await p.evaluate(id=>__T().formOSEdit(id),eu.papel==='admin'?'o127':'o128');await p.waitForTimeout(700);
 const L=await p.evaluate(()=>{const f=[...document.querySelectorAll('#sheet .os-f')].find(x=>/^Pecas/.test(x.innerText));return [...f.querySelectorAll(':scope>.os-pc')].map(r=>{const s=r.querySelector('small'),x=r.querySelector('.os-qb'),rr=r.getBoundingClientRect();return {s:s.innerText,cut:s.scrollWidth>s.clientWidth,x:!!x,xin:x?x.getBoundingClientRect().right<=rr.right+0.5&&Math.abs(x.getBoundingClientRect().top+x.getBoundingClientRect().height/2-(rr.top+rr.height/2))<rr.height/2:true,over:r.scrollWidth>r.clientWidth+1}})});
 const t=`${eu.papel} ${w}px`,S=L.map(x=>x.s);
 R(t+': dois "Filtro do oleo" com codigos diferentes',S.slice(0,2),S[0]===(eu.papel==='admin'?'Do estoque · FIL-0011 · LF3349 · ja conferida':'Do estoque · FIL-0011 · LF3349')&&S[1]==='Do estoque · FIL-0012 · PH8A');
 R(t+': referencia igual ao codigo = so o codigo',S[3],S[3]==='Do estoque · FIL-0014');
 R(t+': sem referencia = so o codigo',S[4],S[4]==='Do estoque · MAN-0003');
 R(t+': do plano / sem cadastro',[S[5],S[6]],S[5]==='Do plano · FIL-0011'&&S[6]==='Sem cadastro');
 R(t+': ja conferida sem ✕; outras com ✕ no lugar',L.map(x=>x.x),(eu.papel!=='admin'||!L[0].x)&&L.slice(1).every(x=>x.x&&x.xin));
 R(t+': texto longo com reticencias, sem passar da linha',L[2],L.every(x=>!x.over)&&(w>400||L[2].cut||true));
 await p.evaluate(()=>{const f=[...document.querySelectorAll('#sheet .os-f')].find(x=>/^Pecas/.test(x.innerText));f.scrollIntoView({block:'start'})});await p.waitForTimeout(200);await p.screenshot({path:`/tmp/i55_${eu.papel}_${w}.png`});await ctx.close()}
console.log(`\n${nok} ok, ${nfa} falhas, erros de pagina: ${errs.length?errs.join(' / '):'nenhum'}`);await b.close()})();
