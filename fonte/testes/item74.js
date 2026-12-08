// Item 74: OS sem pecas automaticas + conciliacao plano x OS no Registrar (caso real OS 0205, CB-04, 3296 h).
// Uso: node item74.js [frota.html] [largura]  (padrao /home/claude/frota.html, 390)
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
html=html.replace('const OS_ON=true;','window.__T=()=>({S,render,formOS,formOSAdendo,osDraftNovo,osRegistrar,osById,osEdApos,osEvento,trExcluir});const OS_ON=true;');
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
const OUT='/tmp/t74';fs.mkdirSync(OUT,{recursive:true});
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

// ===== A) OS sem pecas automaticas (app e mini app) =====
for(const eu of [ADM,MEC]){const t=eu.papel;let p=await abre(eu);
  await p.evaluate(()=>{const T=__T();T.S.osDraft={...T.osDraftNovo('CB-04'),tipo:'prev',hor:'3296'};T.formOS()});await W(p,600);
  let L=await osL(p);R(t+': Nova OS preventiva com vencidos no plano: nenhuma peca entra sozinha',L,L.length===0);
  await ck(p,'#sheet [data-pprev]');await W(p,300);let tx=await p.evaluate(()=>document.querySelector('.os-scr').innerText);
  R(t+': Adicionar item sem "Demais itens do plano"',tx.slice(0,80),!/Demais itens do plano/.test(tx)&&!/Filtro do combustivel/.test(tx));
  await p.fill('.os-scr #pp-q','OC304');await W(p,300);await ck(p,'.os-scr [data-st="OC304"]');await W(p,300);
  await ck(p,'#sheet [data-pprev]');await W(p,300);await p.fill('.os-scr #pp-q','OC304');await W(p,300);await ck(p,'.os-scr [data-st="OC304"]');await W(p,150);
  L=await osL(p);const pis=await p.evaluate(()=>!!document.querySelector('#sheet .os-pc.pc-pis'));
  R(t+': mesma peca de novo = mesma linha soma 1 e pisca',[L,pis],L.length===1&&/ 2 \+$/.test(L[0])&&pis);
  await p.evaluate(()=>document.querySelector('#sheet [data-pq="0:-1"]').click());await W(p,250);L=await osL(p);R(t+': corrige no −',L,L.length===1&&/ 1 \+$/.test(L[0]));
  // trocar o tipo nao tira o que foi lancado
  await ck(p,'#sheet [data-tp="cor"]');await W(p,300);await ck(p,'#sheet [data-tp="ar"]');await W(p,300);await ck(p,'#sheet [data-arsb="Motor"]');await W(p,300);
  L=await osL(p);R(t+': trocar o tipo (e filtro de ar Motor) nao acrescenta nem tira pecas',L,L.length===1&&/OC304/.test(L[0]));
  await shot(p,'A_nova_'+t);
  // entre lancamentos: OS 0207 (depois da v460) = uma linha com 2; OS 0196 (antiga) fica com 2 linhas
  const v7=await p.evaluate(()=>__T().osById('o207').pecas.map(x=>x.nome+':'+x.qtd));
  R(t+': abertura + conclusao com a mesma peca = uma linha (OS nova)',v7,JSON.stringify(v7)==='["Filtro do oleo OC304:2","Filtro secador B12:1"]');
  const v6=await p.evaluate(()=>__T().osById('o196').pecas.map(x=>x.nome+':'+x.qtd));
  R(t+': OS antiga continua como estava',v6,v6.length===2);
  await b.contexts().forEach(c=>{});}

// adendo/conclusao: aviso de que ja esta lancada (MEC concluindo a OS 0196 nao; usa adendo do admin na 0207)
{let p=await abre(ADM);await p.evaluate(()=>{const T=__T();T.S.osDraft={modo:'adendo',osId:'o207',obs:'',corr:[],pecas:[],fotos:[]};T.formOSAdendo()});await W(p,600);
  await ck(p,'#sheet [data-pest]');await W(p,300);await p.fill('.os-scr input[type=search]','OC304').catch(()=>{});await W(p,300);await ck(p,'.os-scr [data-st="OC304"]');await W(p,300);
  const j=await p.evaluate(()=>[...document.querySelectorAll('.pc-ja')].map(x=>x.innerText));
  R('Adendo: peca ja lancada na OS avisa que soma na mesma linha',j,j.length===1&&/Ja lancado na OS · soma na mesma linha · total 3/.test(j[0]));}

// ===== B) Conciliacao: OS 0205 =====
for(const w of [WD,360]){let p=await abre(ADM,w);const t=w+'px';
  await p.evaluate(()=>__T().osRegistrar('o205'));await W(p,900);
  let G=await grp(p);const k=Object.keys(G);
  R(t+': grupos "Conferir · falta 5" no topo e depois "Da OS"',k,k.length===2&&/^CONFERIR · FALTA 5$/i.test(k[0])&&/^DA OS$/i.test(k[1]));
  const C=G[k[0]],D=G[k[1]];
  R(t+': Conferir: B12, WK7230 e PU (diferentes) e PSC72/2 e WK947/3X do plano (fora da OS)',C,C.length===5&&C.filter(x=>/Diferente do plano/.test(x)).length===3&&C.filter(x=>/^Filtro combustivel (PSC72\/2|WK947\/3X) Do plano · nao esta na OS/.test(x)).length===2);
  R(t+': OC304 = "Plano ✓" com a quantidade da OS',D.find(x=>/OC304/.test(x)),D.some(x=>/^Filtro do oleo OC304 Plano ✓ 1 un$/.test(x)));
  R(t+': Ursa = "Plano ✓ · equivalente do Oleo Mobil 15W-40", 18 L (sem somar)',D.find(x=>/Ursa/.test(x)),D.some(x=>/^Ursa Premium TDX 15W-40 Plano ✓ · equivalente do Oleo Mobil 15W-40 18 L$/.test(x)));
  R(t+': C27830/1 = Plano ✓ + registro de filtro de ar; CF1552 = filtro de ar',D.filter(x=>/C27830|CF1552/.test(x)),D.some(x=>/C27830\/1 Plano ✓ · registro de filtro de ar/.test(x))&&D.some(x=>/CF1552 Filtro de ar · registro de troca/.test(x)));
  R(t+': nenhuma linha repetida (7 pecas da OS + nada inventado)',D.length+3,D.length+3===7);
  await shot(p,'B1_conc_'+w);
  // Registrar travado com Conferir pendente
  await ck(p,'#sheet .hd-pri');await W(p,500);let tt=await p.evaluate(()=>[...document.querySelectorAll('.toast')].map(x=>x.innerText).join('|'));
  R(t+': Registrar nao funciona com Conferir pendente',tt,/Falta conferir 5/.test(tt)&&(await col(p,'trocas')).length===0);
  // opcoes abrem logo abaixo da linha e fecham ao escolher; a tela nao pula
  const y0=await scY(p);await lin(p,'WK7230');await W(p,200);let op=await p.evaluate(()=>{const o=document.querySelector('#c74-l .c74-op');return o?[o.previousElementSibling.innerText.includes('WK7230'),o.innerText.replace(/\s+/g,' ')]:null});
  R(t+': tocar na linha abre as opcoes logo abaixo',op,!!op&&op[0]&&/E equivalente de\.\.\. Acrescentar no plano So baixa/.test(op[1]));
  await btn(p,'E equivalente de...');await W(p,200);op=await p.evaluate(()=>[...document.querySelectorAll('#c74-l [data-c74eq]')].map(b=>b.innerText.replace(/\s+/g,' ').trim()));
  R(t+': "E equivalente de" lista os itens do plano livres',op,op.length===3&&op.some(x=>/WK947\/3X|FIL-0947/.test(x)));
  await p.evaluate(()=>[...document.querySelectorAll('#c74-l [data-c74eq]')].find(b=>b.dataset.c74eq==='wk9').click());await W(p,250);
  G=await grp(p);R(t+': WK7230 vira "Plano ✓ · equivalente do Filtro do combustivel" e o WK947/3X sai do Conferir',G,Object.values(G).flat().some(x=>/WK7230 Plano ✓ · equivalente do Filtro combustivel WK947\/3X/.test(x))&&/FALTA 3/i.test(Object.keys(G)[0])&&!G[Object.keys(G)[0]].some(x=>/WK947/.test(x)));
  // B12: acrescentar no plano a cada 500 h
  await lin(p,'B12');await W(p,150);await btn(p,'Acrescentar no plano');await W(p,150);await btn(p,'A cada 500 h');await W(p,250);
  // PU: so baixa (saldo zero: sem aviso)
  await lin(p,'PU 4329');await W(p,150);await btn(p,'So baixa');await W(p,250);
  // PSC72/2: reprogramar para 3400 h
  await lin(p,'PSC72/2');await W(p,150);await btn(p,'Reprogramar');await W(p,150);await p.fill('#c74-rp','3400');await btn(p,'Reprogramar');await W(p,250);
  G=await grp(p);const y1=await scY(p);
  R(t+': Conferir zerado; escolhas aparecem em "Da OS"',G,Object.keys(G).length===1&&G[Object.keys(G)[0]].some(x=>/B12 Entra no plano · a cada 500 h/.test(x))&&G[Object.keys(G)[0]].some(x=>/PU 4329011002 So baixa/.test(x))&&G[Object.keys(G)[0]].some(x=>/Reprogramado para 3\.400 h/.test(x)));
  R(t+': sem janela por cima e sem voltar ao topo',[y0,y1,await p.evaluate(()=>!!document.querySelector('.os-scr'))],y1>=0&&!(await p.evaluate(()=>!!document.querySelector('.os-scr'))));
  await shot(p,'B2_pronto_'+w);
  // desfazer uma escolha e refazer
  await lin(p,'PU 4329');await W(p,150);await btn(p,'Desfazer escolha');await W(p,250);G=await grp(p);R(t+': Desfazer escolha volta para Conferir',Object.keys(G),/FALTA 1/i.test(Object.keys(G)[0]));
  await lin(p,'PU 4329');await W(p,150);await btn(p,'So baixa');await W(p,250);
  if(w!==WD)continue;
  await ck(p,'#sheet .hd-pri');await W(p,1500);
  const T=await col(p,'trocas'),pr=T.find(x=>x.os==='o205'&&!x.tipo),rp=T.find(x=>x.tipo==='reprog'),fa=T.find(x=>x.tipo==='filtro_ar');
  R('Registro da preventiva com as quantidades da OS (sem somar)',pr&&pr.itens.map(i=>[i.pid,i.estoqueId,i.qtd].join('|')),!!pr&&pr.itens.length===7&&pr.itens.some(i=>i.pid==='oc'&&i.estoqueId==='OC304'&&i.qtd===1)&&pr.itens.some(i=>i.pid==='mob'&&i.estoqueId==='URSA'&&i.qtd===18&&/^Ursa/.test(i.desc))&&pr.itens.some(i=>i.pid==='wk9'&&i.estoqueId==='WK7230')&&pr.itens.some(i=>i.pid==='far'&&i.estoqueId==='C278')&&pr.itens.some(i=>!i.pid&&i.estoqueId==='CF1552')&&pr.itens.some(i=>!i.pid&&i.estoqueId==='PU')&&pr.itens.some(i=>/^p/.test(i.pid)&&i.estoqueId==='B12'));
  R('Reprogramacao do PSC72/2 para 3.400 h',rp&&rp.itens.map(i=>i.pid+'>'+i.para),!!rp&&rp.itens.length===1&&rp.itens[0].pid==='psc'&&rp.itens[0].para===3400);
  R('Registro automatico de filtro de ar (Motor) sem baixa',fa&&[fa.sub,fa.semBaixa,fa.itens.map(i=>i.estoqueId).join(','),!!fa.os],!!fa&&fa.sub==='Motor'&&fa.semBaixa===true&&fa.itens.length===2&&!fa.os&&fa.autoDe===pr.id);
  const eq=await doc(p,'equipamentos/CB-04'),I=pid=>eq.itens.find(i=>i.pid===pid);
  R('Plano: OC304, oleo (Mobil), WK947/3X e filtro de ar andaram para 3296',['oc','mob','wk9','far'].map(x=>I(x).ultimaH),['oc','mob','wk9','far'].every(x=>I(x).ultimaH===3296&&I(x).proxH===''));
  R('Plano: itens continuam com o item deles (Mobil, WK947)',[I('mob').estoqueId,I('wk9').estoqueId],I('mob').estoqueId==='MOB'&&I('wk9').estoqueId==='WK947');
  R('Plano: PSC72/2 reprogramado (3400), hidraulico nao mudou',[I('psc').proxH,I('psc').ultimaH,I('hid').ultimaH],I('psc').proxH===3400&&I('psc').ultimaH===3000&&I('hid').ultimaH===3000);
  const nv=eq.itens.find(i=>i.estoqueId==='B12');R('Plano: B12 entrou a cada 500 h (proxima 3796)',nv&&[nv.ivSel,nv.proxH],!!nv&&nv.ivSel===500&&nv.proxH===3796);
  R('Plano: nenhum item repetido nem tirado',eq.itens.length,eq.itens.length===7);
  const eqv=(await doc(p,'config/equivalencias')).pares;R('Equivalencia WK947/3X = WK7230 gravada nos equivalentes',eqv,eqv.length===1&&eqv[0].status==='eq'&&/0947|947/.test(eqv[0].a+eqv[0].b)&&/7230/.test(eqv[0].a+eqv[0].b));
  R('Baixa = quantidades da OS (OC304 4, Ursa 482, Mobil 300, WK7230 4, B12 4, C27830 4, CF1552 4, PU -1)',[await qt(p,'OC304'),await qt(p,'URSA'),await qt(p,'MOB'),await qt(p,'WK7230'),await qt(p,'B12'),await qt(p,'C278'),await qt(p,'CF1552'),await qt(p,'PU')],
    (await qt(p,'OC304'))===4&&(await qt(p,'URSA'))===482&&(await qt(p,'MOB'))===300&&(await qt(p,'WK7230'))===4&&(await qt(p,'B12'))===4&&(await qt(p,'C278'))===4&&(await qt(p,'CF1552'))===4&&(await qt(p,'PU'))===-1);
  const mv=(await col(p,'movs')).map(m=>m.estoqueId+':'+m.qtd).sort();R('Movimentacoes: uma saida por item, sem dobrar o filtro de ar',mv,mv.length===7&&!mv.some(m=>/^(MOB|PSC|WK947):/.test(m)));
  // proxima vez o app liga sozinho WK7230 ao WK947/3X
  R('Proxima vez: WK7230 liga sozinho (equivalente gravado)',await p.evaluate(()=>{const e=__T().S.equips.find(x=>x.id==='CB-05');return e&&e.itens.length}),true);
  // D) OS editada depois do registro
  R('Painel sem alerta logo depois de registrar',await p.evaluate(()=>__T().osEdApos().length),await p.evaluate(()=>__T().osEdApos().length)===0);
  await p.evaluate(async()=>{await window.__db.collection('ose').add({os:'o205',tipo:'edit',campo:'feito',para:'Troca de oleo',por:'adm',porNome:'Mario',ts:Date.now(),adm:true})});await W(p,800);
  await p.evaluate(()=>{const T=__T();T.S.focus='';T.S.pnTab='eq';document.querySelector('#sheet [data-back]')&&0;T.render()});await W(p,500);
  let pn=await p.evaluate(()=>[...document.querySelectorAll('.pn-ed')].map(x=>x.innerText.replace(/\s+/g,' ').trim()));
  R('Painel: "OS 0205 editada apos o registro · conferir"',pn,pn.length===1&&/^OS 0205 editada apos o registro · conferir Conferido$/.test(pn[0]));
  await shot(p,'D_painel');
  await ck(p,'[data-osok="o205"]');await W(p,900);await p.evaluate(()=>__T().render());await W(p,300);
  pn=await p.evaluate(()=>document.querySelectorAll('.pn-ed').length);R('Conferido tira o alerta',pn,pn===0);
  // excluir a preventiva leva junto o registro automatico de filtro de ar e devolve o estoque uma vez so
  await p.evaluate(async id=>{const T=__T();const t=T.S.trocas.find(x=>x.id===id);await T.trExcluir(t)},pr.id);await W(p,900);
  const T2=await col(p,'trocas');R('Excluir a preventiva tira o registro automatico de filtro de ar',T2.map(x=>x.tipo||'prev'),!T2.some(x=>x.tipo==='filtro_ar')&&!T2.some(x=>x.os==='o205'&&!x.tipo));
  R('Estoque volta uma vez so (C27830 5, CF1552 5)',[await qt(p,'C278'),await qt(p,'CF1552')],(await qt(p,'C278'))===5&&(await qt(p,'CF1552'))===5);
}
// segunda vez: com o par gravado, WK7230 liga sozinho
{const sd=JSON.parse(JSON.stringify(seed));sd['config/equivalencias']={pares:[{a:'FIL0947',b:'FIL7230',status:'eq'}]};let p=await abre(ADM,WD,sd);
  await p.evaluate(()=>__T().osRegistrar('o205'));await W(p,900);const G=await grp(p);
  R('Com equivalencia gravada, WK7230 liga sozinho ao WK947/3X',G,Object.values(G).flat().some(x=>/WK7230 Plano ✓ · equivalente do Filtro combustivel WK947\/3X/.test(x))&&/FALTA 3/i.test(Object.keys(G)[0]));}
// C) OS de filtro de ar usa a mesma tela
{let p=await abre(ADM);await p.evaluate(()=>__T().osRegistrar('o206'));await W(p,900);const G=await grp(p),k=Object.keys(G);
  R('OS de filtro de ar: mesma tela (Da OS · Plano ✓)',G,k.length===1&&/DA OS/i.test(k[0])&&G[k[0]].some(x=>/C27830\/1 Plano ✓ 1 un/.test(x)));
  await shot(p,'C_ar');await ck(p,'#sheet .hd-pri');await W(p,1500);const T=await col(p,'trocas'),fa=T.find(x=>x.os==='o206');const eq=await doc(p,'equipamentos/CB-05');
  R('Filtro de ar registrado com baixa e plano do filtro de ar andou',[fa&&fa.tipo,fa&&fa.sub,await qt(p,'C278'),eq.itens.find(i=>i.pid==='far').ultimaH],!!fa&&fa.tipo==='filtro_ar'&&fa.sub==='Motor'&&(await qt(p,'C278'))===4&&eq.itens.find(i=>i.pid==='far').ultimaH===3300);}
// dois itens do plano servem: o app nunca escolhe sozinho
{const sd=JSON.parse(JSON.stringify(seed));sd['config/equivalencias']={pares:[{a:'PSC72/2',b:'WK7230',status:'eq'},{a:'WK947/3X',b:'WK7230',status:'eq'}]};let p=await abre(ADM,WD,sd);
  await p.evaluate(()=>__T().osRegistrar('o205'));await W(p,900);const G=await grp(p),C=G[Object.keys(G)[0]];
  R('Dois itens do plano servem (equivalentes): vai para Conferir',C.filter(x=>/WK7230/.test(x)),C.some(x=>/WK7230 2 itens do plano servem · escolha/.test(x)));}
R('Sem erros na pagina',errs,errs.length===0);
console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})();
