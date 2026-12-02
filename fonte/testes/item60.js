// Item 60 (linhas que nao abriam depois do Registrar preventiva). Uso: node item60.js [frota.html] (le /home/claude/frota.html)
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');
html=html.replace('const OS_ON=true;','window.__T=()=>({S,formEq,closeSheet,formOS,formOSAdendo,formOSEdit,osDraftNovo,osRegistrar,formTroca,formFiltroAr,formEditTroca});const OS_ON=true;');
const TS=new Date('2026-12-01T10:00').getTime();
const F1={pid:'f1',desc:'Filtro de oleo',espec:'',estoqueId:'FIL1',qtd:1,un:'un',tipo:'filtro',ivSel:250,ultimaH:300,ultimaData:'2026-10-01'};
const F2={pid:'f2',desc:'Filtro combustivel',espec:'',estoqueId:'FCB',qtd:1,un:'un',tipo:'filtro',ivSel:250,ultimaH:300,ultimaData:'2026-10-01'};
const AR={pid:'ar',desc:'Filtro de ar do motor',espec:'',estoqueId:'FAR',qtd:1,un:'un',tipo:'filtro',ultimaH:300,ultimaData:'2026-10-01'};
const pc=(id,nome,cod,un,q)=>({k:'est',id,nome,cod,un,qtd:q});
const seed={
 'equipamentos/EH-01':{codigo:'EH-01',tipo:'Escavadeira',status:'ativo',intervaloPrev:250,horimetro:560,horimetroData:'2026-11-30',itens:[F1,F2,AR]},
 'estoque/FIL1':{ref:'LF3349',alm:'FIL-0001',desc:'Filtro de oleo',marca:'Fleet',tipo:'filtro',un:'un',minimo:1,qtd:10},
 'estoque/FIL2':{ref:'LF3349',alm:'FIL-0002',desc:'Filtro de oleo segunda linha',marca:'Tecfil',tipo:'filtro',un:'un',minimo:1,qtd:10},
 'estoque/FCB':{ref:'FF5052',alm:'FIL-0020',desc:'Filtro combustivel',marca:'Fleet',tipo:'filtro',un:'un',minimo:1,qtd:10},
 'estoque/FAR':{ref:'AF25',alm:'FIL-0030',desc:'Filtro de ar do motor',marca:'Fleet',tipo:'filtro',un:'un',minimo:1,qtd:10},
 'estoque/LUB10':{ref:'15W40',alm:'LUB-0010',desc:'Ursa Premium TDX 15W-40',marca:'Texaco',tipo:'oleo',un:'L',minimo:1,qtd:500},
 'estoque/MAN':{ref:'',alm:'MAN-0003',desc:'Mangueira 1/2',marca:'Parker',tipo:'Mangueiras',un:'un',minimo:0,qtd:10},
 'trocas/pa1':{equipId:'EH-01',data:'2026-10-01',horimetro:300,itens:[{pid:'f1',desc:'Filtro de oleo',espec:'FIL-0001',qtd:1,un:'un',estoqueId:'FIL1'},{pid:'f2',desc:'Filtro combustivel',espec:'FIL-0020',qtd:1,un:'un',estoqueId:'FCB'}],ajuste:false,resp:'',obs:''},
 // OS aberta do Douglas (mecanico) com FIL1 ja gravado e MAN conferida (OS fechada abaixo)
 'os/o130':{num:130,o:{tipo:'cor',eq:'EH-01',hor:'560',por:'mec-1',porNome:'Douglas',ts:TS,data:'2026-12-01',fotos:[],resp:['mec-1'],vinc:'',estado:'operando',concl:false,aconteceu:'vazamento',feito:'',pecas:[pc('FIL1','Filtro de oleo','FIL-0001','un',1)]}},
 'os/o131':{num:131,o:{tipo:'cor',eq:'EH-01',hor:'560',por:'mec-1',porNome:'Douglas',ts:TS,data:'2026-12-01',fotos:[],resp:['mec-1'],vinc:'',estado:'operando',concl:true,aconteceu:'x',feito:'y',pecas:[pc('MAN','Mangueira 1/2','MAN-0003','un',1),pc('FCB','Filtro combustivel','FIL-0020','un',1)]}},
 'ose/e1':{os:'o131',tipo:'conf',pk:'o131:0',acao:'baixa',qtd:1,nome:'Mangueira 1/2',por:'adm',porNome:'Mario',ts:TS+1000,adm:true},
 // OS de preventiva concluida com o mesmo item em duas linhas (registro vindo da OS)
 'os/o132':{num:132,o:{tipo:'prev',eq:'EH-01',hor:'570',por:'mec-1',porNome:'Douglas',ts:TS,data:'2026-12-01',fotos:[],resp:['mec-1'],vinc:'',estado:'operando',concl:true,aconteceu:'Preventiva',feito:'Troca',
   pecas:[pc('FIL1','Filtro de oleo','FIL-0001','un',1),pc('FIL1','Filtro de oleo','FIL-0001','un',1),pc('LUB10','Ursa Premium TDX 15W-40','LUB-0010','L',20),pc('LUB10','Ursa Premium TDX 15W-40','LUB-0010','L',5)]}},
 // OS de filtro de ar concluida com o mesmo filtro em duas linhas
 'os/o133':{num:133,o:{tipo:'ar',arSub:'Motor',arSv:'Troca',eq:'EH-01',hor:'575',por:'mec-1',porNome:'Douglas',ts:TS,data:'2026-12-01',fotos:[],resp:['mec-1'],vinc:'',estado:'operando',concl:true,aconteceu:'Filtro de ar',feito:'Troca',
   pecas:[pc('FAR','Filtro de ar do motor','FIL-0030','un',1),pc('FAR','Filtro de ar do motor','FIL-0030','un',1)]}},
 'config/mecanicos':{lista:[{uid:'mec-1',nome:'Douglas',funcao:'Mecanico',mat:'101',ativo:true}]}};
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
const ADM={uid:'adm',papel:'admin',nome:'Mario'},MEC={uid:'mec-1',papel:'mecanico',nome:'Douglas'};
let nok=0,nfa=0;const R=(k,v,ok)=>{if(ok===undefined)ok=!!v;ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(70),typeof v==='string'?v:JSON.stringify(v))};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const abre=async(eu,w)=>{const ctx=await b.newContext({viewport:{width:w,height:844}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(eu)}));await p.goto('http://app.test/');await p.waitForTimeout(1600);return p};
const W=(p,ms)=>p.waitForTimeout(ms||300);
// toca a 1a linha [data-trh] da janela e devolve se ficou aberta (antes, depois de 1 toque, depois de 2 toques)
const toque=async(p,sel)=>p.evaluate(async sel=>{const h=document.querySelector(sel);if(!h)return 'sem linha';const r=h.closest('.tr-i'),bx=r.querySelector('.tr-b'),st=()=>!bx.hidden;
  const a=st();h.click();await new Promise(r=>setTimeout(r,80));const c=st();h.click();await new Promise(r=>setTimeout(r,80));const d=st();return [a,c,d]},sel);
const p=await abre(ADM,390);
for(const n of [0,1,2,3]){
  for(let i=0;i<n;i++){await p.evaluate(()=>{__T().closeSheet();__T().formTroca('EH-01')});await W(p,700)}
  await p.evaluate(()=>{__T().closeSheet();__T().formEq('EH-01')});await W(p,700);
  const r=await toque(p,'#sheet #plan [data-trh]');
  R(`Editar equipamento depois de ${n} Registrar preventiva: linha abre e fecha`,r,JSON.stringify(r)==='[false,true,false]');
  // teclado (Enter) tambem
  const k=await p.evaluate(async()=>{const h=document.querySelector('#sheet #plan [data-trh]');const bx=h.closest('.tr-i').querySelector('.tr-b');h.focus();h.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));await new Promise(r=>setTimeout(r,80));const a=!bx.hidden;h.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));await new Promise(r=>setTimeout(r,80));return [a,!bx.hidden]});
  R(`  Enter na linha (depois de ${n}): abre e fecha`,k,JSON.stringify(k)==='[true,false]');
}
// o proprio Registrar preventiva aberto varias vezes: linha do plano abre e fecha uma vez por toque
await p.evaluate(()=>__T().closeSheet());
for(let i=1;i<=3;i++){await p.evaluate(()=>{__T().closeSheet();__T().formTroca('EH-01')});await W(p,700);
  const r=await toque(p,'#sheet .tr-i [data-trh]');R(`Registrar preventiva aberto pela ${i}a vez: linha abre e fecha`,r,JSON.stringify(r)==='[false,true,false]')}
// Registrar preventiva -> Voltar para outra janela no mesmo #sheet (sem fechar) -> Editar equipamento
await p.evaluate(()=>{__T().closeSheet();__T().formTroca('EH-01')});await W(p,700);await p.evaluate(()=>__T().formEq('EH-01'));await W(p,700);
let r=await toque(p,'#sheet #plan [data-trh]');R('Registrar preventiva → Editar equipamento sem fechar: linha abre e fecha',r,JSON.stringify(r)==='[false,true,false]');
// Registrar vindo da OS e depois Editar equipamento
await p.evaluate(()=>__T().osRegistrar('o132'));await W(p,900);await p.evaluate(()=>{__T().closeSheet();__T().formEq('EH-01')});await W(p,700);
r=await toque(p,'#sheet #plan [data-trh]');R('Registro vindo da OS → Editar equipamento: linha abre e fecha',r,JSON.stringify(r)==='[false,true,false]');
// nenhum ouvinte de clique de linha no #sheet: depois de 5 Registrar, um clique num [data-trh] falso dentro do #sheet (fora do corpo) nao faz nada
const qtd=await p.evaluate(async()=>{for(let i=0;i<5;i++){__T().closeSheet();__T().formTroca('EH-01');await new Promise(r=>setTimeout(r,200))}__T().closeSheet();
  const sh=document.getElementById('sheet');sh.innerHTML='<div class="tr-i"><div data-trh>x</div><div class="tr-b" hidden></div></div>';sh.querySelector('[data-trh]').click();return sh.querySelector('.tr-b').hidden});
R('#sheet sem ouvinte de linha pendurado (5 aberturas)',qtd,qtd===true);
await p.evaluate(()=>__T().closeSheet());
console.log(`\n${nok} ok, ${nfa} falhas, erros de pagina: ${errs.length?errs.join(' / '):'nenhum'}`);await b.close()})();
