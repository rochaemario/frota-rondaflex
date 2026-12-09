// Item 83: OS de filtro de ar com Motor e Ar condicionado juntos.
// Uso: node item83.js [frota.html] [largura]  (padrao /home/claude/frota.html, 390)
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
html=html.replace('const OS_ON=true;','window.__T=()=>({S,render,osTpTx,AR_AMB,formOS,formOSAdendo,osDraftNovo,osRegistrar,osById,osEdApos,osEvento,trExcluir});const OS_ON=true;');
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

seed['estoque/CAB']={ref:'AC100',alm:'FIL-0100',desc:'Filtro de ar condicionado cabine AC100',marca:'X',tipo:'filtro',un:'un',minimo:0,qtd:5};
seed['os/o208']={num:208,o:{tipo:'ar',arSub:'Motor e Ar condicionado',arSv:'Limpeza',eq:'CB-05',hor:'3300',por:'mec-1',porNome:'Douglas',ts:TS,data:'2026-12-08',fotos:[],resp:[],vinc:'',estado:'operando',concl:true,aconteceu:'Filtro de ar do motor e do ar condicionado',feito:'Troca',
  pecas:[pc('C278','Filtro de ar do motor C27830/1','FIL-2783','un',1),pc('CAB','Filtro de ar condicionado cabine AC100','FIL-0100','un',1),pc('PU','Filtro PU 4329011002','FIL-4329','un',1)]}};
const page=(eu,sd)=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(sd||seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
const ADM={uid:'adm',papel:'admin',nome:'Mario'},MEC={uid:'mec-1',papel:'mecanico',nome:'Douglas'};
let nok=0,nfa=0;const R=(k,v,ok)=>{if(ok===undefined)ok=!!v;ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(72),typeof v==='string'?v:JSON.stringify(v))};
const OUT='/tmp/t83';fs.mkdirSync(OUT,{recursive:true});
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


for(const eu of [ADM,MEC]){const t=eu.papel;let p=await abre(eu);
  await p.evaluate(()=>{const T=__T();T.S.osDraft={...T.osDraftNovo('CB-05'),tipo:'ar',hor:'3300'};T.formOS()});await W(p,600);
  const st=()=>p.evaluate(()=>({on:[...document.querySelectorAll('#sheet [data-arsb].on')].map(b=>b.dataset.arsb),sv:!!document.querySelector('#sheet [data-arsv]'),ac:(document.querySelector('#sheet #of-ac')||document.querySelector('#sheet textarea')||{}).value||''}));
  await ck(p,'#sheet [data-arsb="Motor"]');await W(p,250);await ck(p,'#sheet [data-arsb="Ar condicionado"]');await W(p,250);let s1=await st();
  R(t+': marca Motor e Ar condicionado juntos; Servico aparece',s1,s1.on.length===2&&s1.sv);
  const d=await p.evaluate(()=>({a:__T().S.osDraft.arSub,ac:__T().S.osDraft.aconteceu}));R(t+': texto "Filtro de ar do motor e do ar condicionado"',d,d.a==='Motor e Ar condicionado'&&d.ac==='Filtro de ar do motor e do ar condicionado');
  await ck(p,'#sheet [data-arsb="Motor"]');await W(p,250);s1=await st();R(t+': desmarca Motor = so Ar condicionado',s1,s1.on.length===1&&s1.on[0]==='Ar condicionado'&&s1.sv);
  await ck(p,'#sheet [data-arsb="Ar condicionado"]');await W(p,250);s1=await st();R(t+': desmarca os dois = nenhum (pede ao salvar)',s1,s1.on.length===0&&!s1.sv);
  await ck(p,'#sheet [data-arsb="Motor"]');await W(p,250);s1=await st();R(t+': so Motor sem Servico (como antes)',s1,s1.on.length===1&&!s1.sv);
  await shot(p,'form_'+t);}
{let p=await abre(ADM);
  const tx=await p.evaluate(()=>{const T=__T();return T.osTpTx(T.osById('o208'))});R('Tela da OS: "Filtro de ar do motor e do ar condicionado · ar condicionado: limpeza"',tx,tx==='Filtro de ar do motor e do ar condicionado · ar condicionado: limpeza');
  await p.evaluate(()=>__T().osRegistrar('o208'));await W(p,900);const G=await grp(p);
  const dup=await p.evaluate(()=>document.querySelector('#c74-dup').innerText.trim());
  R('Conciliacao: C27830/1 Plano ✓, AC100 filtro de ar, PU no Conferir; sem aviso de repetido',[G,dup],Object.values(G).flat().some(x=>/C27830\/1.*Plano ✓/.test(x))&&dup==='');
  await shot(p,'conc');
  await lin(p,'Filtro PU');await W(p,150);await btn(p,'So baixa');await W(p,200);
  await ck(p,'#sheet .hd-pri');await W(p,1600);
  const T=(await col(p,'trocas')).filter(x=>x.os==='o208'),M=T.find(x=>x.sub==='Motor'),A=T.find(x=>x.sub==='Ar condicionado');
  R('Dois registros de filtro de ar (Motor e Ar condicionado), mesma OS, data e horimetro',T.map(x=>[x.tipo,x.sub,x.servico,x.data,x.horimetro]),T.length===2&&!!M&&!!A&&M.tipo==='filtro_ar'&&A.tipo==='filtro_ar'&&M.servico==='Troca'&&A.servico==='Limpeza'&&M.data===A.data&&M.horimetro===A.horimetro);
  R('Cada peca no registro do seu filtro (C27830/1 e PU no Motor; AC100 no Ar condicionado)',[M&&M.itens.map(i=>i.estoqueId),A&&A.itens.map(i=>i.estoqueId)],JSON.stringify(M.itens.map(i=>i.estoqueId).sort())==='["C278","PU"]'&&JSON.stringify(A.itens.map(i=>i.estoqueId))==='["CAB"]');
  R('Baixa uma vez de cada (C278 4, CAB 4, PU -1)',[await qt(p,'C278'),await qt(p,'CAB'),await qt(p,'PU')],(await qt(p,'C278'))===4&&(await qt(p,'CAB'))===4&&(await qt(p,'PU'))===-1);
  const eq=await doc(p,'equipamentos/CB-05');R('Plano do filtro de ar do motor andou',eq.itens.find(i=>i.pid==='far').ultimaH,eq.itens.find(i=>i.pid==='far').ultimaH===3300);
  R('OS some dos "a registrar" (registrada)',await p.evaluate(()=>!!__T().osById('o208')&&!document.querySelector('[data-osreg="o208"]')),true);
  // OS antiga com um filtro so continua igual
  const t6=await p.evaluate(()=>{const T=__T();return T.osTpTx(T.osById('o206'))});R('OS antiga (so Motor) com o texto de antes',t6,t6==='Filtro de ar · Motor');}
R('Sem erros na pagina',errs,errs.length===0);
console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})();
