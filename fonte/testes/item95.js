// Item 95: OS aberta com a referencia inteira na 3a linha (caso real OS 0236 PC-03, VOE15050...).
// Uso: node item95.js [frota.html] (padrao /home/claude/frota.html)
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');
html=html.replace('const OS_ON=true;','window.__T=()=>({S,render,openOS,formOS,osDraftNovo});const OS_ON=true;');
const TS=new Date('2026-12-11T08:00').getTime();
const st=(ref,alm,desc,marca)=>({ref,alm,desc,marca,tipo:'filtro',un:'un',minimo:0,qtd:5});
const pc=(id,nome,cod,q)=>({k:'est',id,nome,cod,un:'un',qtd:q});
const seed={'equipamentos/PC-03':{codigo:'PC-03',tipo:'Pa carregadeira',status:'ativo',horimetro:4900,itens:[]},
 'estoque/A':st('VOE15050150000123456','FIL-0008','Filtro hidraulico VOE15050150000123456','Volvo'),
 'estoque/B':st('','FIL-0009','Abracadeira 2 pol','Generica'),
 'estoque/C':st('P550148','FIL-0010','Filtro do oleo','Donaldson Industrial Filtration'),
 'os/o236':{num:236,o:{tipo:'cor',eq:'PC-03',hor:'4900',por:'adm',porNome:'Mario',ts:TS,data:'2026-12-11',fotos:[],resp:[],vinc:'',estado:'operando',concl:true,aconteceu:'x',feito:'y',
  pecas:[pc('A','Filtro hidraulico VOE15050150000123456','FIL-0008',1),pc('B','Abracadeira 2 pol','FIL-0009',2),pc('C','Filtro do oleo','FIL-0010',1),{k:'sc',nome:'Mangueira 1/2',un:'un',qtd:1}]}},
 'config/mecanicos':{lista:[{uid:'mec-1',nome:'Douglas',funcao:'Mecanico',mat:'101',ativo:true}]}};
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(66),JSON.stringify(v))};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
for(const [eu,w] of [[{uid:'adm',papel:'admin',nome:'Mario'},360],[{uid:'adm',papel:'admin',nome:'Mario'},390],[{uid:'mec-1',papel:'mecanico',nome:'Douglas'},360]]){
 const ctx=await b.newContext({viewport:{width:w,height:800},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(eu)}));await p.goto('http://app.test/');await p.waitForTimeout(1500);
 await p.evaluate(()=>__T().openOS('o236'));await p.waitForTimeout(700);
 const L=await p.evaluate(()=>[...document.querySelectorAll('#sheet .os-pr .d')].map(d=>({t:[d.childNodes[0].textContent.trim(),...[...d.children].map(c=>c.innerText.replace(/\s+/g," ").trim())],cut:[...d.querySelectorAll('.i95r')].some(x=>x.scrollWidth>x.clientWidth+1),h:d.getBoundingClientRect().height})));
 const t=eu.papel+' '+w+'px';
 if(eu.papel==='mecanico'){R(t+': mini app como antes (sem 3a linha)',L.map(x=>x.t),!L.some(x=>x.t.length>2));await p.screenshot({path:`/tmp/i95_mec.png`});await ctx.close();continue}
 const A=L.find(x=>/Filtro hidraulico|^Filtro hidraulico/.test(x.t[0])),B=L.find(x=>/Abracadeira/.test(x.t[0])),C=L.find(x=>/Filtro do oleo/.test(x.t[0])),S=L.find(x=>/Mangueira/.test(x.t[0]));
 R(t+': VOE: nome / FIL-0008 · Volvo / referencia inteira',A&&A.t,!!A&&A.t[1]==='FIL-0008 · Volvo'&&A.t[2]==='VOE15050150000123456'&&!A.cut);
 R(t+': sem referencia: so 2 linhas',B&&B.t,!!B&&B.t.length===2&&B.t[1]==='FIL-0009 · Generica');
 R(t+': marca longa: linha 2 codigo · marca, linha 3 P550148',C&&C.t,!!C&&C.t[2]==='P550148');
 R(t+': sem cadastro como antes',S&&S.t,!!S&&S.t[1]==='sem cadastro');
 await p.screenshot({path:`/tmp/i95_${w}.png`});await ctx.close()}
R('Sem erros',errs,errs.length===0);console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})();
