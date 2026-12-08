// Item 75: item listado no padrao do estoque (nome; codigo · marca · referencia; situacao so quando houver), app e mini app. Base: OS 0205 (CB-04) do item 74.
// Uso: node item75.js [frota.html] [largura]
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
html=html.replace('const OS_ON=true;','window.__T=()=>({openEq,S,render,formOS,formOSAdendo,osDraftNovo,osRegistrar,osById,osEdApos,osEvento,trExcluir});const OS_ON=true;');
const TS=new Date('2026-12-08T13:00').getTime(),OLD=new Date('2026-12-05T10:00').getTime();
const it=(pid,desc,st,q,un,o)=>({pid,desc,espec:'',estoqueId:st,qtd:q,un,tipo:'filtro',ivSel:300,ultimaH:3000,ultimaData:'2026-10-20',...(o||{})});
// plano da CB-04: dois "Filtro do combustivel" (PSC72/2 e WK947/3X), filtro do oleo OC304, oleo Mobil 15W-40 18 L, filtro de ar do motor C27830/1, hidraulico (nao vence)
const PLAN=[it('psc','Filtro do combustivel','PSC',1,'un'),it('wk9','Filtro do combustivel','WK947',1,'un'),it('oc','Filtro do oleo','OC304',1,'un'),
  it('mob','Oleo do motor','MOB',18,'L',{tipo:'oleo'}),it('far','Filtro de ar do motor','C278',1,'un',{ivSel:'aval',ultimaH:2500}),it('hid','Oleo hidraulico','HID',20,'L',{tipo:'oleo',ivSel:2000})];
const S_=(id,ref,alm,desc,tipo,un,qtd)=>({ref,alm,desc,marca:'X',tipo,un,minimo:0,qtd});
const pc=(id,nome,cod,un,q)=>({k:'est',id,nome,cod,un,qtd:q});
const OS0205=[pc('OC304','Filtro do oleo OC304','FIL-0304','un',1),pc('B12','Filtro secador B12','FIL-0012','un',1),pc('URSA','Ursa Premium TDX 15W-40','LUB-0010','L',18),pc('WK7230','Filtro combustivel WK7230','FIL-7230','un',1),
  pc('C278','Filtro de ar do motor C27830/1','FIL-2783','un',1),pc('CF1552','Filtro de ar secundario CF1552','FIL-1552','un',1),pc('PU','Filtro PU 4329011002','FIL-4329','un',1)];
const seed={
 'equipamentos/CB-04':{codigo:'CB-04',tipo:'Caminhao basculante',status:'ativo',intervaloPrev:300,horimetro:3296,horimetroData:'2026-12-07',itens:PLAN},
 'equipamentos/CB-05':{codigo:'CB-05',tipo:'Caminhao basculante',status:'ativo',intervaloPrev:300,horimetro:3296,horimetroData:'2026-12-07',itens:PLAN.map(x=>({...x}))},
 'estoque/PSC':S_('PSC','PSC72/2','FIL-0072','Filtro combustivel PSC72/2','filtro','un',5),'estoque/WK947':S_('WK947','WK947/3X','FIL-0947','Filtro combustivel WK947/3X','filtro','un',5),
 'estoque/OC304':S_('OC304','OC304','FIL-0304','Filtro do oleo OC304','filtro','un',5),'estoque/MOB':S_('MOB','15W40','LUB-0011','Oleo Mobil 15W-40','oleo','L',300),
 'estoque/URSA':S_('URSA','15W40','LUB-0010','Ursa Premium TDX 15W-40','oleo','L',500),'estoque/B12':S_('B12','B12','FIL-0012','Filtro secador B12','filtro','un',5),
 'estoque/WK7230':S_('WK7230','WK7230','FIL-7230','Filtro combustivel WK7230','filtro','un',5),'estoque/C278':S_('C278','C27830/1','FIL-2783','Filtro de ar do motor C27830/1','filtro','un',5),
 'estoque/CF1552':S_('CF1552','CF1552','FIL-1552','Filtro de ar secundario CF1552','filtro','un',5),'estoque/PU':S_('PU','4329011002','FIL-4329','Filtro PU 4329011002','filtro','un',0),
 'estoque/HID':S_('HID','AW68','LUB-0068','Oleo hidraulico AW68','oleo','L',100),
 'config/equivalencias':{pares:[]},
 'os/o205':{num:205,o:{tipo:'prev',eq:'CB-04',hor:'3296',por:'adm',porNome:'Mario',ts:OLD,data:'2026-12-07',fotos:[],resp:[],vinc:'',estado:'operando',concl:true,aconteceu:'Preventiva 300 h',feito:'Troca de oleos e filtros',pecas:OS0205}},
 'os/o206':{num:206,o:{tipo:'ar',arSub:'Motor',arSv:'Troca',eq:'CB-05',hor:'3300',por:'mec-1',porNome:'Douglas',ts:OLD,data:'2026-12-07',fotos:[],resp:[],vinc:'',estado:'operando',concl:true,aconteceu:'Filtro de ar do motor',feito:'Troca',pecas:[pc('C278','Filtro de ar do motor C27830/1','FIL-2783','un',1)]}},
 // OS aberta depois da v460: abertura com OC304; conclusao lanca OC304 de novo -> uma linha com 2
 'os/o207':{num:207,o:{tipo:'cor',eq:'CB-05',hor:'3300',por:'mec-1',porNome:'Douglas',ts:TS,data:'2026-12-08',fotos:[],resp:[],vinc:'',estado:'operando',concl:false,aconteceu:'vazamento',feito:'',pecas:[pc('OC304','Filtro do oleo OC304','FIL-0304','un',1)]}},
 'ose/c207':{os:'o207',tipo:'concluir',por:'mec-1',porNome:'Douglas',ts:TS+60000,feito:'x',estado:'operando',pecas:[pc('OC304','Filtro do oleo OC304','FIL-0304','un',1),pc('B12','Filtro secador B12','FIL-0012','un',1)]},
 // OS antiga (antes da v460) com a mesma peca em dois lancamentos: fica como estava (2 linhas)
 'os/o196':{num:196,o:{tipo:'cor',eq:'CB-05',hor:'3300',por:'mec-1',porNome:'Douglas',ts:OLD,data:'2026-12-05',fotos:[],resp:[],vinc:'',estado:'operando',concl:false,aconteceu:'x',feito:'',pecas:[pc('OC304','Filtro do oleo OC304','FIL-0304','un',1)]}},
 'ose/c196':{os:'o196',tipo:'concluir',por:'mec-1',porNome:'Douglas',ts:OLD+60000,feito:'x',estado:'operando',pecas:[pc('OC304','Filtro do oleo OC304','FIL-0304','un',1)]},
 'config/mecanicos':{lista:[{uid:'mec-1',nome:'Douglas',funcao:'Mecanico',mat:'101',ativo:true}]}};
const page=(eu,sd)=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(sd||seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
const ADM={uid:'adm',papel:'admin',nome:'Mario'},MEC={uid:'mec-1',papel:'mecanico',nome:'Douglas'};
let nok=0,nfa=0;const R=(k,v,ok)=>{if(ok===undefined)ok=!!v;ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(72),typeof v==='string'?v:JSON.stringify(v))};
const OUT='/tmp/t75';fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const abre=async(eu,w,sd)=>{const ctx=await b.newContext({viewport:{width:w||WD,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(eu,sd)}));await p.goto('http://app.test/');await p.waitForTimeout(1600);return p};
const W=(p,ms)=>p.waitForTimeout(ms||350);
const ck=(p,s)=>p.evaluate(s=>{const x=document.querySelector(s);if(!x)return false;x.click();return true},s);
const shot=(p,n)=>p.screenshot({path:`${OUT}/${n}.png`});
const doc=(p,path)=>p.evaluate(async x=>{const d=await window.__db.doc(x).get();return d.exists?JSON.parse(JSON.stringify(d.data())):null},path);
const col=(p,c)=>p.evaluate(async c=>(await window.__db.collection(c).get()).docs.map(d=>({id:d.id,...d.data()})),c);
const qt=async(p,id)=>(await doc(p,'estoque/'+id)).qtd;
const osL=p=>p.evaluate(()=>[...document.querySelectorAll('#sheet .os-pc')].map(r=>r.innerText.replace(/\s+/g,' ').trim()));
const grp=p=>p.evaluate(()=>{const o={};let g='';document.querySelectorAll('#c74-l .c74-g, #c74-l .c74-r').forEach(x=>{if(x.classList.contains('c74-g')){g=x.innerText.trim();o[g]=[]}else o[g].push(x.innerText.replace(/\s+/g,' ').trim())});return o});
const lin=(p,txt)=>p.evaluate(t=>{const r=[...document.querySelectorAll('#c74-l .c74-r')].find(x=>x.innerText.includes(t));if(!r)return false;r.click();return true},txt);
const btn=(p,txt)=>p.evaluate(t=>{const b=[...document.querySelectorAll('#c74-l .c74-op button')].find(x=>x.innerText.replace(/\s+/g,' ').trim()===t||x.innerText.includes(t));if(!b)return false;b.click();return true},txt);
const scY=p=>p.evaluate(()=>{const b=document.querySelector('#sheet .sh-body');return b?b.scrollTop:-1});

const l2=(p,sel)=>p.evaluate(s=>[...document.querySelectorAll(s)].map(r=>{const n=r.querySelector('.i75,.es-c');return n?n.innerText.replace(/\s+/g,' ').trim():'SEM'}),sel);
const lin3=(p,txt)=>p.evaluate(t=>{const r=[...document.querySelectorAll('#c74-l .c74-r')].find(x=>x.innerText.includes(t));return r?[...r.querySelectorAll('.c74-m small')].map(x=>x.innerText):null},txt);
const larg=p=>p.evaluate(()=>{const W=document.documentElement.clientWidth;return [...document.querySelectorAll('.i75')].filter(x=>x.offsetParent&&x.getBoundingClientRect().right>W+1).length});
// ===== A) conciliacao do Registrar preventiva =====
{let p=await abre(ADM);await p.evaluate(()=>__T().osRegistrar('o205'));await W(p,900);
  const L=await l2(p,'#c74-l .c74-r');R('Conciliacao: toda linha com codigo · marca · referencia',L,L.length===9&&L.every(x=>/^[A-Z]{3}-\d{4} · X · \S/.test(x)));
  R('PSC72/2 e WK947/3X distinguiveis pela referencia',L.filter(x=>/PSC72\/2|WK947\/3X/.test(x)),L.some(x=>/FIL-0072 · X · PSC72\/2/.test(x))&&L.some(x=>/FIL-0947 · X · WK947\/3X/.test(x)));
  R('WK7230 com referencia',L.find(x=>/7230/.test(x)),L.some(x=>x==='FIL-7230 · X · WK7230'));
  const cf=await lin3(p,'CF1552');R('Filtro de ar (CF1552) sem linha 3',cf,Array.isArray(cf)&&cf.length===0);
  const tx=await p.evaluate(()=>document.querySelector('#c74-l').innerText);R('Sem "Filtro de ar · registro de troca"',/registro de troca/.test(tx)?'tem':'nao tem',!/registro de troca/.test(tx));
  const oc=await lin3(p,'OC304');R('OC304: linha 3 = "Plano ✓"',oc,oc&&oc[0]==='Plano ✓');
  const b12=await lin3(p,'B12');R('B12: linha 3 = "Diferente do plano · escolha"',b12,b12&&b12[0]==='Diferente do plano · escolha');
  await shot(p,'conc-'+WD);
  await lin(p,'WK7230');await W(p);await btn(p,'E equivalente de');await W(p);
  const E=await l2(p,'#c74-l .c74-pi');R('"E equivalente de...": codigo · marca · referencia de cada item do plano',E,E.length>0&&E.every(x=>/^[A-Z]{3}-\d{4} · X · \S/.test(x)));
  await shot(p,'eqv-'+WD);{const n=await larg(p);R('Nada passa da largura da tela',n,n===0)};await p.close()}
// ===== B) OS aberta (lista de pecas) =====
for(const eu of [ADM,MEC]){let p=await abre(eu);await p.evaluate(()=>{const T=__T();T.S.osDraft={...T.osDraftNovo('CB-04'),tipo:'cor',hor:'3296'};T.formOS()});await W(p,600);
  await ck(p,'#sheet [data-pest]');await W(p,300);await p.fill('.os-scr #pe-q','combustivel');await W(p,300);
  const P=await l2(p,'.os-scr [data-st]');R(eu.papel+': Adicionar item (estoque) com codigo · marca · referencia',P,P.length>=2&&P.every(x=>/^[A-Z]{3}-\d{4} · X · \S/.test(x)));
  await shot(p,'pick-'+eu.papel+'-'+WD);await ck(p,'.os-scr [data-st="WK7230"]');await W(p,400);
  const O=await l2(p,'#sheet .os-pc');R(eu.papel+': peca na OS com codigo · marca · referencia',O,O.length===1&&O[0]==='FIL-7230 · X · WK7230');
  {const n=await larg(p);R(eu.papel+': nada passa da largura',n,n===0)};await p.close()}
// ===== D) ficha do equipamento (plano) =====
{let p=await abre(ADM);await p.evaluate(()=>__T().openEq('CB-04'));await W(p,800);
  await p.evaluate(()=>{const x=[...document.querySelectorAll('[data-lx]')].find(b=>/Oleos e filtros/.test(b.innerText));if(x&&x.getAttribute('aria-expanded')!=='true')x.click()});await W(p,400);
  const F=await l2(p,'.ia-h');R('Ficha › Oleos e filtros: codigo · marca · referencia abaixo do nome',F,F.filter(x=>x!=='SEM').length===6&&F.filter(x=>x!=='SEM').every(x=>/^[A-Z]{3}-\d{4} · X · \S/.test(x)));
  {const n=await larg(p);R('Ficha: nada passa da largura',n,n===0)}await p.evaluate(()=>{const x=document.querySelector('.ia-h .i75');x&&x.closest('.ilist').scrollIntoView({block:'start'})});await W(p,300);await shot(p,'ficha-'+WD);await p.close()}
// ===== C) mini app: estoque do mecanico =====
{let p=await abre(MEC);const ok=await ck(p,'[data-mest]');await W(p,700);
  const M=await l2(p,'.me-r');R('Mini app › Estoque: codigo · marca · referencia',M.slice(0,4),ok&&M.length>5&&M.every(x=>/^[A-Z]{3}-\d{4} · X · \S/.test(x)));await shot(p,'mest-'+WD);await p.close()}
R('Sem erros na pagina',errs,errs.length===0);
await b.close();console.log(`\n${nok} ok, ${nfa} falhas`);process.exit(nfa?1:0)})();
