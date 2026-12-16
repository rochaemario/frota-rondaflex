// Item 106: oleo dividido por compartimento na OS (caso real OS 0274 MT-01, 10W30 LUB-0011: eixo traseiro 18, eixo dianteiro 16, cubos 4 x 1,5, transmissao 12 = 52 L).
// Uso: node item106.js [frota.html]
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');
html=html.replace('const OS_ON=true;','window.__T=()=>({S,render,formOS,formOSEdit,osDraftNovo,osRegistrar,osById,openOS,osInforme,openOSInf});const OS_ON=true;');
const OLD=new Date('2026-12-15T10:00').getTime();
const it=(pid,desc,st,q,comp,o)=>({pid,desc,espec:'',estoqueId:st,qtd:q,un:'L',tipo:'oleo',ivSel:500,ultimaH:1000,ultimaData:'2026-10-01',...(comp?{comp}:{}),...(o||{})});
const PLAN=[it('m1','Oleo do motor','MOB',20,'Motor'),it('et','Oleo','W30',18,'Eixo traseiro',{ivSel:1000}),it('ed','Oleo','W30',16,'Eixo dianteiro',{ivSel:1000}),it('cu','Oleo','W30',6,'Cubos',{ivSel:1000}),it('tr','Oleo','W30',12,'Transmissao',{ivSel:1000}),it('hi','Oleo','HID',60,'Hidraulico',{ivSel:2000})];
const S_=(ref,alm,desc,tipo,un,qtd)=>({ref,alm,desc,marca:'X',tipo,un,minimo:0,qtd});
const pc=(id,nome,cod,un,q,x)=>({k:'est',id,nome,cod,un,qtd:q,...(x||{})});
const seed={'equipamentos/MT-01':{codigo:'MT-01',tipo:'Motoniveladora',status:'ativo',intervaloPrev:500,horimetro:2000,horimetroData:'2026-12-15',itens:PLAN},
 'estoque/MOB':S_('15W40','LUB-0006','Oleo Mobil 15W-40','oleo','L',300),'estoque/W30':S_('10W30','LUB-0011','Oleo 10W30','oleo','L',200),'estoque/HID':S_('AW68','LUB-0068','Oleo hidraulico AW68','oleo','L',100),
 'estoque/FIL':S_('P550148','FIL-0010','Filtro do oleo','filtro','un',5),
 'config/equivalencias':{pares:[]},
 'os/o274':{num:274,o:{tipo:'prev',eq:'MT-01',hor:'2000',por:'adm',porNome:'Mario',ts:OLD,data:'2026-12-15',fotos:[],resp:[],vinc:'',estado:'operando',concl:true,aconteceu:'Preventiva',feito:'Troca de oleos',
   pecas:[pc('W30','Oleo 10W30','LUB-0011','L',52,{cmp:[{c:'Eixo traseiro',q:18},{c:'Eixo dianteiro',q:16},{c:'Cubos',q:6,n:4,u:1.5},{c:'Transmissao',q:12}]}),pc('FIL','Filtro do oleo','FIL-0010','un',1)]}},
 'os/o275':{num:275,o:{tipo:'cor',eq:'MT-01',hor:'2000',por:'adm',porNome:'Mario',ts:OLD,data:'2026-12-15',fotos:[],resp:[],vinc:'',estado:'operando',concl:true,aconteceu:'x',feito:'y',pecas:[pc('W30','Oleo 10W30','LUB-0011','L',10)]}},
 'config/mecanicos':{lista:[{uid:'mec-1',nome:'Douglas',funcao:'Mecanico',mat:'101',ativo:true}]}};
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
const ADM={uid:'adm',papel:'admin',nome:'Mario'},MEC={uid:'mec-1',papel:'mecanico',nome:'Douglas'};
let nok=0,nfa=0;const R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(70),JSON.stringify(v))};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const abre=async(eu,w)=>{const ctx=await b.newContext({viewport:{width:w||390,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(eu)}));await p.goto('http://app.test/');await p.waitForTimeout(1500);return p};
const W=(p,ms)=>p.waitForTimeout(ms||300);const ck=(p,s)=>p.evaluate(s=>{const x=document.querySelector(s);if(!x)return false;x.click();return true},s);
const typ=async(p,s,v)=>{await p.evaluate(([s,v])=>{const x=document.querySelector(s);x.value=v;x.dispatchEvent(new Event('input',{bubbles:true}))},[s,v])};
const chg=async(p,s,v)=>{await p.evaluate(([s,v])=>{const x=document.querySelector(s);x.value=v;x.dispatchEvent(new Event('input',{bubbles:true}));x.dispatchEvent(new Event('change',{bubbles:true}))},[s,v])};
const col=(p,c)=>p.evaluate(async c=>(await window.__db.collection(c).get()).docs.map(d=>({id:d.id,...d.data()})),c);
const doc=(p,x)=>p.evaluate(async x=>{const d=await window.__db.doc(x).get();return d.exists?JSON.parse(JSON.stringify(d.data())):null},x);
for(const w of [390,360]){const t=w+'px';let p=await abre(ADM,w);
  await p.evaluate(()=>{const T=__T();T.S.osDraft={...T.osDraftNovo('MT-01'),tipo:'prev',hor:'2010',aconteceu:'Preventiva 2000',concl:true,feito:'Troca de oleos',estado:'operando',pecas:[{k:'est',id:'W30',nome:'Oleo 10W30',cod:'LUB-0011',un:'L',qtd:1},{k:'est',id:'FIL',nome:'Filtro do oleo',cod:'FIL-0010',un:'un',qtd:1}]};T.formOS()});await W(p,600);
  const btns=await p.evaluate(()=>[...document.querySelectorAll('#sheet [data-ca]')].map(b=>b.dataset.ca));R(t+': "+ Compartimento" so no oleo',btns,btns.length===1&&btns[0]==='0');
  await ck(p,'#sheet [data-ca="0"]');await W(p);await chg(p,'#sheet [data-cc="0:0"]','eixo traseiro');await W(p);await typ(p,'#sheet [data-cq="0:0"]','18');
  for(const [c,q] of [['Eixo dianteiro','16'],['cubos','4 x 1,5'],['Transmissao','12']]){await ck(p,'#sheet [data-ca="0"]');await W(p);const j=await p.evaluate(()=>document.querySelectorAll('#sheet [data-cc^="0:"]').length-1);await chg(p,`#sheet [data-cc="0:${j}"]`,c);await W(p);await typ(p,`#sheet [data-cq="0:${j}"]`,q);await W(p,150)}
  let tot=await p.evaluate(()=>document.querySelector('#sheet [data-ct="0"]').textContent);R(t+': total = soma das partes (52), sem − e +',tot,tot==='52'&&!(await p.evaluate(()=>!!document.querySelector('#sheet [data-pq="0:1"]'))));
  const nomes=await p.evaluate(()=>[...document.querySelectorAll('#sheet [data-cc^="0:"]')].map(i=>i.value));R(t+': compartimentos da lista (Cubos com maiuscula)',nomes,JSON.stringify(nomes)==='["Eixo traseiro","Eixo dianteiro","Cubos","Transmissao"]');
  // repetido
  await ck(p,'#sheet [data-ca="0"]');await W(p);await chg(p,'#sheet [data-cc="0:4"]','Cubos');await W(p);await typ(p,'#sheet [data-cq="0:4"]','2');
  const rep=await p.evaluate(()=>!!document.querySelector('#sheet .cmp6-e'));R(t+': mesmo compartimento avisa',rep,rep);
  await ck(p,'#sheet .hd-pri');await W(p,500);let tt=await p.evaluate(()=>[...document.querySelectorAll('.toast')].map(x=>x.innerText).join('|'));R(t+': nao salva com repetido',tt,/repetido/.test(tt));
  await ck(p,'#sheet [data-cx="0:4"]');await W(p);tot=await p.evaluate(()=>document.querySelector('#sheet [data-ct="0"]').textContent);R(t+': tirar parte volta o total',tot,tot==='52');
  await p.screenshot({path:`/tmp/i106_form_${w}.png`,fullPage:false});
  if(w!==390){await p.context().close();continue}
  await ck(p,'#sheet .hd-pri');await W(p,1200);
  const os=(await col(p,'os')).find(x=>x.o&&x.o.hor==='2010');const pw=os&&os.o.pecas.find(x=>x.id==='W30');
  R('OS salva: uma linha do 10W30 com 52 L e 4 compartimentos',pw,!!pw&&pw.qtd===52&&pw.cmp.length===4&&pw.cmp[2].n===4&&pw.cmp[2].u===1.5&&pw.cmp[2].q===6&&!pw.cmp.some(c=>'t' in c));
  await p.context().close()}
// mini app: nada muda
{let p=await abre(MEC,390);await p.evaluate(()=>{const T=__T();T.S.osDraft={...T.osDraftNovo('MT-01'),tipo:'prev',hor:'2010',concl:true,pecas:[{k:'est',id:'W30',nome:'Oleo 10W30',cod:'LUB-0011',un:'L',qtd:1}]};T.formOS()});await W(p,600);
  const n=await p.evaluate(()=>document.querySelectorAll('#sheet [data-ca]').length);R('Mini app: sem "+ Compartimento"',n,n===0);await p.context().close()}
// OS aberta e informe
{let p=await abre(ADM,360);await p.evaluate(()=>__T().openOS('o274'));await W(p,700);
  const tx=await p.evaluate(()=>[...document.querySelectorAll('#sheet .cmp6-v')].map(x=>x.innerText));R('OS aberta mostra a divisao embaixo do item',tx,tx.length===1&&tx[0]==='Eixo traseiro 18 L · Eixo dianteiro 16 L · Cubos 4 × 1,5 = 6 L · Transmissao 12 L');
  await p.screenshot({path:'/tmp/i106_os.png'});
  const e0=errs.length;await p.evaluate(()=>__T().openOSInf('o274','share'));await W(p,2500);R('Informe da OS abre sem erro (divisao embaixo do item)',errs.slice(e0),errs.length===e0);await p.screenshot({path:'/tmp/i106_inf.png'});await p.evaluate(()=>{const b=document.querySelector('#sheet [data-back]')||document.querySelector('.os-mx');if(b)b.click()});await W(p,300);
  // Editar OS: linha gravada vira editavel
  await p.evaluate(()=>{__T().S.osDraft=null;__T().formOSEdit('o275')});await W(p,700);const eb=await p.evaluate(()=>[...document.querySelectorAll('#sheet [data-cedit]')].map(b=>b.innerText));
  R('Editar OS: "+ Compartimento" na linha gravada do oleo',eb,eb.length===1&&eb[0]==='+ Compartimento');
  await ck(p,'#sheet [data-cedit]');await W(p,500);const q0=await p.evaluate(()=>({n:document.querySelectorAll('#sheet [data-cc]').length,q:document.querySelector('#sheet [data-cq="0:0"]').value}));R('Editar OS: abre a divisao com os 10 L na 1a parte',q0,q0.n===1&&q0.q==='10');
  await p.context().close()}
// Registrar / conciliacao
{let p=await abre(ADM,390);await p.evaluate(()=>__T().osRegistrar('o274'));await W(p,900);
  const G=await p.evaluate(()=>{const o={};let g='';document.querySelectorAll('#c74-l .c74-g, #c74-l .c74-r').forEach(x=>{if(x.classList.contains('c74-g')){g=x.innerText.trim();o[g]=[]}else o[g].push(x.innerText.replace(/\s+/g,' ').trim())});return o});
  const all=Object.values(G).flat();R('Conciliacao: uma linha por compartimento, cada uma "Plano ✓"',all,all.filter(x=>/Plano ✓/.test(x)).length>=4&&all.some(x=>/18 L/.test(x))&&all.some(x=>/16 L/.test(x))&&all.some(x=>/ 6 L/.test(x))&&all.some(x=>/12 L/.test(x)));
  await p.screenshot({path:'/tmp/i106_conc.png'});
  const conf=Object.keys(G)[0];if(/CONFERIR/i.test(conf)){await p.evaluate(()=>{for(const r of [...document.querySelectorAll('#c74-l .c74-r.cf')]){r.click();const b=[...document.querySelectorAll('#c74-l .c74-op button')].find(x=>/Nao trocou|So baixa/.test(x.innerText));if(b)b.click()}});await W(p,400)}
  await ck(p,'#sheet .hd-pri');await W(p,1500);
  const T=await col(p,'trocas'),pr=T.find(x=>x.os==='o274');
  R('Registro: uma linha por compartimento com o item usado',pr&&pr.itens.filter(i=>i.estoqueId==='W30').map(i=>i.pid+':'+i.comp+':'+i.qtd),!!pr&&['et:Eixo traseiro:18','ed:Eixo dianteiro:16','cu:Cubos:6','tr:Transmissao:12'].every(k=>pr.itens.some(i=>i.pid+':'+i.comp+':'+i.qtd===k)));
  const eq=await doc(p,'equipamentos/MT-01'),I=x=>eq.itens.find(i=>i.pid===x);
  R('Plano: so os compartimentos trocados andaram (motor e hidraulico iguais)',['et','ed','cu','tr','m1','hi'].map(x=>I(x).ultimaH),['et','ed','cu','tr'].every(x=>I(x).ultimaH===2000)&&I('m1').ultimaH===1000&&I('hi').ultimaH===1000);
  const mv=(await col(p,'movs')).filter(m=>m.estoqueId==='W30');R('Estoque: uma baixa so, pelo total (52)',mv.map(m=>m.qtd),mv.length===1&&Math.abs(mv[0].qtd)===52&&(await doc(p,'estoque/W30')).qtd===148);
  await p.context().close()}
R('Sem erros na pagina',errs,errs.length===0);console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})();
