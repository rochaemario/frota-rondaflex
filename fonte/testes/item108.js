// Item 108: registrar direto o oleo de um compartimento nao tira do plano os outros com a mesma viscosidade.
// Uso: node item108.js [frota.html] [largura]
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
html=html.replace('const OS_ON=true;','window.__T=()=>({S,formTroca,NAV});const OS_ON=true;');
const O=(pid,est,comp,ult,iv)=>({pid,desc:'x',tipo:'oleo',espec:'',estoqueId:est,qtd:10,un:'L',ivSel:iv,ultimaH:ult,ultimaData:'2026-06-01',proxH:'',...(comp?{comp}:{})});
const st=(desc,ref,alm,marca)=>({desc,ref,codigo:'',alm,marca,qtd:300,un:'L',tipo:'oleo',cat:'LUB'});
const eq=(codigo,itens)=>({codigo,tipo:'Manipulador telescopico',marca:'JCB',modelo:'540',status:'ativo',intervaloPrev:400,horimetro:1300,horimetroData:'2026-12-10',itens});
const seed={'config/mecanicos':{lista:[]},'config/equivalencias':{pares:[]},
 'estoque/w':st('OLEO 10W30','10W30','LUB-0011','Mobil'),'estoque/a':st('OLEO 15W-40','15W-40','LUB-0001','Lubrax'),'estoque/b':st('OLEO MOBIL 15W-40','15W-40','LUB-0006','Mobil'),
 'equipamentos/MT-01':eq('MT-01',[O('t','w','Transmissao',1010,500),O('ed','w','Eixo dianteiro',1020,500),O('et','w','Eixo traseiro',1030,1000),O('cb','w','Cubos',1040,'aval')]),
 'equipamentos/PC-07':eq('PC-07',[O('m','a','Motor',1050,400),O('h','a','Hidraulico',1060,3000)]),
 'equipamentos/SC-01':eq('SC-01',[O('s1','a','',1000,''),O('s2','b','',1100,600)]),
 'equipamentos/MX-01':eq('MX-01',[O('x1','a','Motor',1000,400),O('x2','b','',1100,600)]),
 'equipamentos/IG-01':eq('IG-01',[O('g1','a','Motor',1000,400),O('g2','b','MOTOR ',1100,600)])};
const page=`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu={uid:'adm',papel:'admin',nome:'Mario'}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(60),ok?'':JSON.stringify(v))};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const ctx=await b.newContext({viewport:{width:WD,height:844}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page}));await p.goto('http://app.test/');await p.waitForTimeout(1600);const W=ms=>p.waitForTimeout(ms||500);
const reg=async(tag,pid)=>{const an=await p.evaluate(t=>JSON.parse(JSON.stringify(__store['equipamentos/'+t].itens)),tag);
 await p.evaluate(t=>{__T().NAV.length=0;__T().formTroca(t)},tag);await W(700);await p.evaluate(x=>document.querySelector(`#t-plan [data-tp="${x}"]`).click(),pid);await W(300);await p.evaluate(()=>document.querySelector('#ft').requestSubmit());await W(900);
 if(await p.evaluate(()=>{const s=document.querySelector('#t-eqv [data-skip]');if(s)s.click();return !!s}))await W(900);
 const av=await p.evaluate(()=>{const x=document.querySelector('#t-eqv');return x?x.innerText:''});if(await p.evaluate(()=>{const s=document.querySelector('#t-eqv [data-plok]');if(s)s.click();return !!s}))await W(1000);
 const de=await p.evaluate(t=>[__store['equipamentos/'+t].itens,Object.values(__store).filter(v=>v&&v.equipId===t&&!v.tipo).length],tag);return {an,av,de:de[0],n:de[1]}};
const iguais=(r,ids)=>ids.every(i=>{const a=r.an.find(x=>x.pid===i),d=r.de.find(x=>x.pid===i);return d&&['ultimaH','ultimaData','ivSel','comp','qtd'].every(k=>a[k]===d[k])});
const andou=(r,i)=>r.n===1&&(r.de.find(x=>x.pid===i)||{}).ultimaH===1300;
let r=await reg('MT-01','ed');R('MT-01 so eixo dianteiro: sem aviso',r.av,!/sai do plano/.test(r.av));R('MT-01: registrou e o eixo dianteiro andou',r,andou(r,'ed'));R('MT-01: os outros 3 iguais no plano',r.de,r.de.length===4&&iguais(r,['t','et','cb']));
r=await reg('PC-07','m');R('PC-07 so Motor: Hidraulico fica igual, sem aviso',r,!/sai do plano/.test(r.av)&&andou(r,'m')&&iguais(r,['h']));
r=await reg('SC-01','s1');R('Dois sem compartimento: aviso como hoje',r.av,/sai do plano/.test(r.av));R('Dois sem compartimento: sai e passa o intervalo',r.de,andou(r,'s1')&&r.de.length===1&&r.de[0].ivSel===600);
r=await reg('MX-01','x1');R('Um com e outro sem: nenhum sai',r,!/sai do plano/.test(r.av)&&andou(r,'x1')&&iguais(r,['x2']));
r=await reg('IG-01','g1');R('Mesmo compartimento (maiusculas/espaco): substitui',r,/sai do plano/.test(r.av)&&r.de.length===1);
R('Sem erros na pagina',errs,!errs.length);console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})();
