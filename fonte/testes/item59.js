// Item 59 (sem item duplicado nas listas de pecas). Uso: node item59.js [frota.html] (le /home/claude/frota.html)
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');
html=html.replace('const OS_ON=true;','window.__T=()=>({S,formOS,formOSAdendo,formOSEdit,osDraftNovo,osRegistrar,formTroca,formFiltroAr,formEditTroca});const OS_ON=true;');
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
const OUT='/tmp/i59';fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const abre=async(eu,w)=>{const ctx=await b.newContext({viewport:{width:w,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(eu)}));await p.goto('http://app.test/');await p.waitForTimeout(1600);return p};
const W=(p,ms)=>p.waitForTimeout(ms||350);
const ck=(p,s)=>p.evaluate(s=>{const x=document.querySelector(s);if(!x)return false;x.click();return true},s);
const shot=(p,n)=>p.screenshot({path:`${OUT}/${n}.png`});
const scY=p=>p.evaluate(()=>{const b=document.querySelector('#sheet .sh-body');return b?b.scrollTop:-1});
const ja=p=>p.evaluate(()=>[...document.querySelectorAll('.pc-ja')].map(x=>{const r=x.getBoundingClientRect();return {t:x.innerText,vis:r.top>=0&&r.bottom<=innerHeight,w:r.right<=innerWidth}}));
const osL=p=>p.evaluate(()=>[...document.querySelectorAll('#sheet .os-pc')].map(r=>r.innerText.replace(/\s+/g,' ').trim()));
const doc=(p,path)=>p.evaluate(async x=>{const d=await window.__db.doc(x).get();return d.exists?JSON.parse(JSON.stringify(d.data())):null},path);
const col=(p,c)=>p.evaluate(async c=>(await window.__db.collection(c).get()).docs.map(d=>({id:d.id,...d.data()})),c);
const pickEst=async(p,id)=>{await ck(p,'#sheet [data-pest]');await W(p,300);await ck(p,`.os-scr [data-st="${id}"]`);await W(p,350)};
const busca=async(p,inp,box,attr,q,id)=>{await p.fill(inp,q);await W(p,350);const ok=await ck(p,`${box} [${attr}="${id}"]`);await W(p,400);return ok};

for(const [eu,w] of [[ADM,390],[ADM,360],[MEC,360]]){const t=`${eu.papel} ${w}px`;
 let p=await abre(eu,w);
 // 1) Nova OS corretiva: mesmo item duas vezes -> uma linha com quantidade 2
 await p.evaluate(()=>{const T=__T();T.S.osDraft={...T.osDraftNovo('EH-01'),tipo:'cor'};T.formOS()});await W(p,600);
 await pickEst(p,'FIL1');await pickEst(p,'MAN');
 await p.evaluate(()=>{const b=document.querySelector('#sheet .sh-body'),r=document.querySelector('#sheet .os-pc');b.scrollTop+=r.getBoundingClientRect().top-300});await W(p,150);const y0=await scY(p);
 await pickEst(p,'FIL1');let L=await osL(p),J=await ja(p);const y1=await scY(p);
 R(t+': Nova OS · 2x FIL-0001 = 1 linha',L,L.length===2&&L.filter(x=>/Filtro de oleo/.test(x)).length===1&&/\b2\b/.test(L.find(x=>/Filtro de oleo/.test(x))));
 R(t+': aviso "Ja na lista · quantidade 2" na linha',J,J.length===1&&J[0].t==='Ja na lista · quantidade 2'&&J[0].vis&&J[0].w);
 R(t+': tela nao pula ao somar',[y0,y1],y0===y1);
 await shot(p,`nova_${eu.papel}_${w}`);
 // linha fora da tela (rolada para cima): aviso por toast, rolagem nao muda
 await p.evaluate(()=>{const b=document.querySelector('#sheet .sh-body'),r=document.querySelector('#sheet .os-pc');b.scrollTop=0});await W(p,150);const y2=await scY(p),fora=await p.evaluate(()=>document.querySelector('#sheet .os-pc').getBoundingClientRect().top>innerHeight);
 await pickEst(p,'FIL1');const y3=await scY(p),tt=await p.evaluate(()=>[...document.querySelectorAll('.toast')].map(x=>x.innerText).join('|'));
 R(t+': linha fora da tela = toast "Ja na lista · quantidade 3", sem rolar',[fora,y2,y3,tt],fora&&y2===y3&&/Ja na lista · quantidade 3/.test(tt));
 // outro item com a mesma referencia (segunda linha, outra marca) = linha propria
 await pickEst(p,'FIL2');L=await osL(p);R(t+': mesma referencia e outra marca = outro item (linha propria)',L.length,L.length===3);
 // sem cadastro com o mesmo nome fica de fora
 for(let i=0;i<2;i++){await ck(p,'#sheet [data-psc]');await W(p,250);await p.fill('#sc-n','Abracadeira do mangote');await ck(p,'#sc-ok');await W(p,350)}
 L=await osL(p);R(t+': sem cadastro com o mesmo nome = 2 linhas (fica de fora)',L.filter(x=>/Abracadeira/.test(x)).length,L.filter(x=>/Abracadeira/.test(x)).length===2);
 // mexer na quantidade tira o aviso
 await pickEst(p,'FIL1');J=await ja(p);await p.evaluate(()=>document.querySelector('#sheet [data-pq="0:1"]').click());await W(p,300);const J2=await ja(p);
 R(t+': aviso some ao mexer na tela',[J.length,J2.length],J.length===1&&J2.length===0);
 // 2) Nova OS preventiva: Adicionar item com item do plano ja na lista; Trocar por outro que ja esta na lista junta
 await p.evaluate(()=>{const T=__T();T.S.osDraft={...T.osDraftNovo('EH-01'),tipo:'prev',hor:'570'};T.formOS()});await W(p,600);
 L=await osL(p);const n0=L.length;
 await ck(p,'#sheet [data-pprev]');await W(p,300);await p.fill('.os-scr #pp-q','LF3349');await W(p,300);const okSt=await ck(p,'.os-scr [data-st="FIL2"]');await W(p,300);
 await ck(p,'#sheet [data-pprev]');await W(p,300);await p.fill('.os-scr #pp-q','LUB');await W(p,300);await ck(p,'.os-scr [data-st="LUB10"]');await W(p,300);
 await ck(p,'#sheet [data-pprev]');await W(p,300);await p.fill('.os-scr #pp-q','LUB');await W(p,300);await ck(p,'.os-scr [data-st="LUB10"]');await W(p,300);
 L=await osL(p);J=await ja(p);
 R(t+': preventiva · Adicionar item 2x oleo = 1 linha com 2',L,L.filter(x=>/Ursa/.test(x)).length===1&&/\b2\b/.test(L.find(x=>/Ursa/.test(x)))&&J.length===1);
 // Trocar por outro: linha FIL-0002 vira FIL-0001 (que ja esta na lista pelo plano?) -> junta
 const iF2=L.findIndex(x=>/segunda linha/.test(x)),iF1=L.findIndex(x=>/^Filtro de oleo /.test(x)||/^Filtro de oleo$/.test(x.split(' Do ')[0]));
 if(iF2>=0&&iF1>=0){await ck(p,`#sheet [data-psub="${iF2}"]`);await W(p,300);await p.fill('.os-scr #pe-q','FIL-0001');await W(p,300);await ck(p,'.os-scr [data-st="FIL1"]');await W(p,400);L=await osL(p);J=await ja(p);
  R(t+': Trocar por outro ja na lista = junta na linha existente',L,L.filter(x=>/Filtro de oleo/.test(x)).length===1&&J.length===1&&/quantidade 2/.test(J[0].t))}
 else R(t+': Trocar por outro (montagem)',[n0,okSt,L],false);
 await shot(p,`prev_${eu.papel}_${w}`);
 if(eu.papel==='mecanico'){
  // 3) Editar OS aberta (mecanico responsavel): FIL1 ja gravado -> uma linha com 2
  await p.evaluate(()=>__T().formOSEdit('o130'));await W(p,700);await pickEst(p,'FIL1');L=await osL(p);J=await ja(p);
  R(t+': Editar OS · item ja gravado = 1 linha com 2',L,L.filter(x=>/Filtro de oleo/.test(x)).length===1&&/\b2\b/.test(L.find(x=>/Filtro de oleo/.test(x)))&&J.length===1);
  await shot(p,`editos_${eu.papel}_${w}`);
  await ck(p,'#sheet button[form="oed"]');await W(p,900);
  const ev=(await col(p,'ose')).filter(e=>e.os==='o130');
  R(t+': Editar OS salvo: tira a linha antiga e grava uma com 2',ev.map(e=>e.tipo+':'+JSON.stringify(e.pks||(e.pecas||[]).map(x=>x.id+'='+x.qtd))),ev.some(e=>e.tipo==='pcrm'&&e.pks.includes('o130:0'))&&ev.some(e=>e.tipo==='pcadd'&&e.pecas.length===1&&e.pecas[0].id==='FIL1'&&e.pecas[0].qtd===2));
  const v=await p.evaluate(()=>__T().S&&null);
  await p.evaluate(()=>__T().formOSEdit('o130'));await W(p,700);L=await osL(p);
  R(t+': OS depois de salvar = 1 linha FIL-0001 com 2',L,L.filter(x=>/Filtro de oleo/.test(x)).length===1&&/· 2\b/.test(L.find(x=>/Filtro de oleo/.test(x))));
 }
 await p.context().close();
}
// admin: Editar OS fechada (peca conferida nao junta), adendo, registros
let p=await abre(ADM,390);const t='admin 390px';
await p.evaluate(()=>__T().formOSEdit('o131'));await W(p,700);
await pickEst(p,'MAN');let L=await osL(p);
R(t+': Editar OS · peca ja conferida nao junta (linha nova)',L,L.filter(x=>/Mangueira/.test(x)).length===2);
await pickEst(p,'FCB');L=await osL(p);let J=await ja(p);
R(t+': Editar OS fechada · item nao conferido junta',L,L.filter(x=>/Filtro combustivel/.test(x)).length===1&&J.length===1);
// adendo (outro usuario na OS fechada: admin nao e responsavel)
await p.evaluate(()=>{const T=__T();T.S.osDraft={modo:'adendo',osId:'o131',obs:'',corr:[],pecas:[],fotos:[]};T.formOSAdendo()});await W(p,600);
await pickEst(p,'LUB10');await pickEst(p,'LUB10');L=await osL(p);J=await ja(p);
R(t+': adendo · 2x oleo = 1 linha com 2',L,L.length===1&&/\b2\b/.test(L[0])&&J.length===1);
await shot(p,'adendo_admin_390');
// 4) Registrar preventiva pelo +: FIL1 2x (linha do plano) e oleo 2x (item adicionado)
await p.evaluate(()=>__T().formTroca('EH-01'));await W(p,800);
await busca(p,'#t-q','#t-qh','data-tk','FIL-0001','FIL1');await busca(p,'#t-q','#t-qh','data-tk','FIL-0001','FIL1');
let q1=await p.evaluate(()=>document.querySelector('[data-q="f1"]').value);J=await ja(p);
R(t+': Registrar + · filtro do plano 2x = quantidade 2 na linha',[q1,J],Number(q1)===2&&J.length===1&&J[0].t==='Ja na lista · quantidade 2');
await busca(p,'#t-q','#t-qh','data-tk','LUB-0010','LUB10');await busca(p,'#t-q','#t-qh','data-tk','LUB-0010','LUB10');
let xs=await p.evaluate(()=>[...document.querySelectorAll('[data-xrow]')].map(r=>r.querySelector('[data-xq]').value));J=await ja(p);
R(t+': Registrar + · item adicionado 2x = 1 linha com 2',[xs,J],xs.length===1&&Number(xs[0])===2&&J.length===1);
await shot(p,'troca_admin_390');
// 5) Registrar preventiva vindo da OS com o mesmo item em 2 linhas
await p.evaluate(()=>__T().osRegistrar('o132'));await W(p,1000);
q1=await p.evaluate(()=>{const c=document.querySelector('input[type=checkbox][data-pid="f1"]');return [c&&c.checked,(document.querySelector('[data-q="f1"]')||{}).value]});
xs=await p.evaluate(()=>[...document.querySelectorAll('[data-xrow]')].map(r=>r.innerText.split('\n')[0]+'='+r.querySelector('[data-xq]').value));
R(t+': registro da OS · 2 linhas FIL-0001 = linha do plano com 2',q1,q1[0]===true&&Number(q1[1])===2);
R(t+': registro da OS · 2 linhas de oleo = 1 linha com 25',xs,xs.length===1&&/=25$/.test(xs[0]));
await shot(p,'troca_os_admin_390');
// 6) Filtro de ar pelo + e vindo da OS
await p.evaluate(()=>__T().formFiltroAr('EH-01','Motor'));await W(p,800);
await busca(p,'#a-q','#a-qh','data-ap2','FIL-0030','FAR');await busca(p,'#a-q','#a-qh','data-ap2','FIL-0030','FAR');
let al=await p.evaluate(()=>[...document.querySelectorAll('#a-its [data-aq]')].map(x=>x.value));J=await ja(p);
R(t+': Filtro de ar + · 2x = 1 linha com 2',[al,J],al.length===1&&Number(al[0])===2&&J.length===1);
await shot(p,'ar_admin_390');
await p.evaluate(()=>__T().osRegistrar('o133'));await W(p,1000);
al=await p.evaluate(()=>[...document.querySelectorAll('#a-its [data-aq]')].map(x=>x.value));
R(t+': Filtro de ar da OS · 2 linhas = 1 linha com 2',al,al.length===1&&Number(al[0])===2);
// 7) Editar preventiva: item ja na lista soma
for(const w of [390,360]){const p2=w===390?p:await abre(ADM,360);
 await p2.evaluate(()=>__T().formEditTroca('pa1'));await W(p2,800);
 await busca(p2,'#et-add','#et-addh','data-ea','FIL-0001','FIL1');
 const ln=await p2.evaluate(()=>[...document.querySelectorAll('#et-l .et-h')].map(r=>r.innerText.replace(/\s+/g,' ').trim()));J=await ja(p2);
 R(`admin ${w}px: Editar preventiva · item ja na lista soma 1`,[ln,J],ln.length===2&&/2 un/.test(ln[0])&&J.length===1&&J[0].t==='Ja na lista · quantidade 2'&&J[0].w);
 await shot(p2,`edprev_admin_${w}`)}
console.log(`\n${nok} ok, ${nfa} falhas, erros de pagina: ${errs.length?errs.join(' / '):'nenhum'}`);await b.close()})();
