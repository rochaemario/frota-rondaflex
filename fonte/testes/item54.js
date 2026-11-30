// Item 54 (tirar a correcao antiga fixRE04). Uso: node item54.js [arquivo frota.html] (padrao /home/claude/frota.html)
// Abre o app como aparelho novo (localStorage vazio) com a RE-04 sem preventiva e novo0 falso e confere, depois de 7 s, se o cadastro dela mudou.
const {chromium}=require('playwright');const fs=require('fs');
const SRC=process.argv[2]||'/home/claude/frota.html';
const html=fs.readFileSync(SRC,'utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');
const itens=[{id:'i1',nome:'Filtro do oleo',intervalo:250,ultimaH:1200,ultimaData:'2026-11-10',proxH:1450},{id:'i2',nome:'Oleo motor',intervalo:250,ultimaH:1200,ultimaData:'2026-11-10',proxH:1450}];
const seed={'equipamentos/RE-04':{codigo:'RE-04',tipo:'Retroescavadeira',status:'ativo',horimetro:1300,novo0:false,itens},
 'equipamentos/RE-03':{codigo:'RE-03',tipo:'Retroescavadeira',status:'ativo',horimetro:500,itens:[]}};
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(52),JSON.stringify(v))};
(async()=>{const b=await chromium.launch({executablePath:fs.existsSync('/usr/bin/google-chrome')?'/usr/bin/google-chrome':undefined});const errs=[];
for(const eu of [{uid:'adm',papel:'admin',nome:'Mario'},{uid:'mec-1',papel:'mecanico',nome:'Douglas'}]){
 const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(eu)}));await p.goto('http://app.test/');await p.waitForTimeout(7000);
 const r=await p.evaluate(async()=>{const d=await window.__db.doc('equipamentos/RE-04').get();const x=d.data();return {novo0:!!x.novo0,ult:x.itens.map(i=>i.ultimaH),flag:localStorage.getItem('frota.fixRE04')}});
 R(eu.papel+': RE-04 nao recebeu novo0',r.novo0,!r.novo0);
 R(eu.papel+': ultima troca dos itens mantida (1200)',r.ult,r.ult.every(v=>v===1200));
 R(eu.papel+': marca frota.fixRE04 nao gravada',r.flag,r.flag===null);
 await ctx.close()}
R('sem erros na pagina',errs,errs.length===0);
console.log(`\n${nok} ok, ${nfa} falha(s)`);await b.close();process.exit(nfa?1:0)})();
