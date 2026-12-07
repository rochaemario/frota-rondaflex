// Item 69: o item informado e sempre o item usado (equivalente so por par ligado; "mesmo item" so pelo mesmo id; baixa sempre do item informado).
// Uso: node item69.js [frota.html] [largura]  (padrao /home/claude/frota.html, 390)
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
html=html.replace('const OS_ON=true;','window.__T=()=>({S,render,osRegistrar,formTroca,formEditTroca,eqvGrupo,stById,itensInforme,openEqv,formMov,plCmp});const OS_ON=true;');
const TS=new Date('2026-12-07T10:00').getTime();
// CB-03: plano com Oleo Mobil 15W-40 (MOB) e Filtro do oleo Cat LF3349 (CAT)
const OL={pid:'ol',desc:'Oleo Mobil 15W-40',espec:'',estoqueId:'MOB',qtd:22,un:'L',tipo:'oleo',ivSel:300,ultimaH:300,ultimaData:'2026-11-01'};
const FO={pid:'fo',desc:'Filtro do oleo',espec:'',estoqueId:'CAT',qtd:1,un:'un',tipo:'filtro',ivSel:300,ultimaH:300,ultimaData:'2026-11-01'};
const base={
 'equipamentos/CB-03':{codigo:'CB-03',tipo:'Caminhao basculante',status:'ativo',intervaloPrev:300,horimetro:590,horimetroData:'2026-12-06',itens:[OL,FO]},
 'equipamentos/CB-04':{codigo:'CB-04',tipo:'Caminhao basculante',status:'ativo',intervaloPrev:300,horimetro:590,horimetroData:'2026-12-06',itens:[{...OL},{...FO}]},
 'equipamentos/EH-05':{codigo:'EH-05',tipo:'Escavadeira',status:'ativo',intervaloPrev:250,horimetro:900,horimetroData:'2026-12-06',itens:[]},
 'estoque/URSA':{ref:'15W40',alm:'LUB-0010',desc:'Ursa Premium TDX 15W-40',marca:'Texaco',tipo:'oleo',un:'L',minimo:1,qtd:500},
 'estoque/MOB':{ref:'15W40',alm:'LUB-0011',desc:'Oleo Mobil 15W-40',marca:'Mobil',tipo:'oleo',un:'L',minimo:1,qtd:300},
 'estoque/CAT':{ref:'LF3349',alm:'FIL-0011',desc:'Filtro do oleo',marca:'Cat',tipo:'filtro',un:'un',minimo:1,qtd:10},
 'estoque/SEG':{ref:'LF3349',alm:'FIL-0090',desc:'Filtro do oleo segunda linha',marca:'Tecfil',tipo:'filtro',un:'un',minimo:1,qtd:10},
 'estoque/FRA':{ref:'PH8A',alm:'FIL-0012',desc:'Filtro do oleo Fram',marca:'Fram',tipo:'filtro',un:'un',minimo:1,qtd:10},
 'config/equivalencias':{pares:[]},
 'trocas/old1':{equipId:'CB-03',data:'2026-11-01',horimetro:300,itens:[{pid:'ol',desc:'Oleo Mobil 15W-40',espec:'15W40',qtd:22,un:'L',estoqueId:'URSA'}],ajuste:true,resp:'',obs:''},
 'os/o196':{num:196,o:{por:'mec-1',porNome:'Maikon',ts:TS,data:'2026-12-07',fotos:[],resp:[],vinc:'',estado:'operando',concl:true,tipo:'prev',eq:'CB-03',hor:'600',aconteceu:'Preventiva 300 h',feito:'Troca',pecas:[{k:'est',id:'URSA',nome:'Ursa Premium TDX 15W-40',cod:'LUB-0010',un:'L',qtd:22},{k:'est',id:'SEG',nome:'Filtro do oleo segunda linha',cod:'FIL-0090',un:'un',qtd:1}]}},
 'os/o197':{num:197,o:{por:'mec-1',porNome:'Maikon',ts:TS,data:'2026-12-07',fotos:[],resp:[],vinc:'',estado:'operando',concl:true,tipo:'prev',eq:'CB-04',hor:'600',aconteceu:'Preventiva 300 h',feito:'Troca',pecas:[{k:'est',id:'URSA',nome:'Ursa Premium TDX 15W-40',cod:'LUB-0010',un:'L',qtd:22},{k:'est',id:'FRA',nome:'Filtro do oleo Fram',cod:'FIL-0012',un:'un',qtd:1}]}},
 'config/mecanicos':{lista:[{uid:'mec-1',nome:'Maikon',funcao:'Mecanico',mat:'101',ativo:true}]}};
const page=(eu,seed)=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
const ADM={uid:'adm',papel:'admin',nome:'Mario'},EDT={uid:'ed',papel:'editor',nome:'Gabriel'};
let nok=0,nfa=0;const R=(k,v,ok)=>{if(ok===undefined)ok=!!v;ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(70),typeof v==='string'?v:JSON.stringify(v))};
const OUT='/tmp/i69';fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const abre=async(eu,seed,w)=>{const ctx=await b.newContext({viewport:{width:w||WD,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(eu,seed)}));await p.goto('http://app.test/');await p.waitForTimeout(1600);return p};
const W=(p,ms)=>p.waitForTimeout(ms||400);
const ck=(p,s)=>p.evaluate(s=>{const x=document.querySelector(s);if(!x)return false;x.click();return true},s);
const doc=(p,path)=>p.evaluate(async x=>{const d=await window.__db.doc(x).get();return d.exists?JSON.parse(JSON.stringify(d.data())):null},path);
const col=(p,c)=>p.evaluate(async c=>(await window.__db.collection(c).get()).docs.map(d=>({id:d.id,...d.data()})),c);
const shot=(p,n)=>p.screenshot({path:`${OUT}/${n}.png`});
const it=(d,pid)=>{const i=(d.itens||[]).find(x=>x.pid===pid);return i&&[i.ultimaH,i.ultimaData,i.proxH]};
const box=(p,s)=>p.evaluate(s=>{const x=document.querySelector(s);return x?x.innerText.replace(/\s+/g,' ').trim():''},s);
const rows=p=>p.evaluate(()=>[...document.querySelectorAll('#t-items [data-row]:not([hidden]) .tr-h')].map(r=>r.innerText.replace(/\s+/g,' ').trim()));
const conc=p=>p.evaluate(()=>[...document.querySelectorAll('#t-conc .cc-r')].map(r=>r.innerText.replace(/\s+/g,' ').trim()));
const grp=(p,id)=>p.evaluate(id=>__T().eqvGrupo(__T().stById(id)).map(x=>x.id),id);
const qt=async(p,id)=>(await doc(p,'estoque/'+id)).qtd;
const nova=t=>(t||[]).filter(x=>!['old1'].includes(x.id)).sort((a,b)=>(b.ts||0)-(a.ts||0));

// 1) Equivalentes: referencia igual nao faz equivalente
let p=await abre(ADM,base);
R('Ursa e Mobil (mesma referencia) continuam equivalentes',await grp(p,'URSA'),JSON.stringify(await grp(p,'URSA'))==='["MOB"]');
R('Filtro de segunda linha (mesma referencia) continua equivalente',await grp(p,'CAT'),JSON.stringify(await grp(p,'CAT'))==='["SEG"]');
R('plCmp Ursa x linha do Mobil = ok (equivalente)',await p.evaluate(()=>__T().plCmp(__T().S.equips.find(e=>e.id==='CB-03').itens[0],__T().stById('URSA'))),await p.evaluate(()=>__T().plCmp(__T().S.equips.find(e=>e.id==='CB-03').itens[0],__T().stById('URSA')))==='ok');
// informe/relatorio: registro antigo gravado com nome do plano e baixa do Ursa mostra o Ursa
let inf=await p.evaluate(async()=>{const t=(await window.__db.doc('trocas/old1').get()).data();return __T().itensInforme(t).map(i=>i.desc+'|'+i.un)});
R('Informe/relatorio de registro antigo mostra o item que saiu (Ursa)',inf,JSON.stringify(inf)==='["Ursa Premium TDX 15W-40|L"]');

// 2) OS 0196: Ursa no lugar do Mobil, segunda linha no lugar do Cat (equivalentes pela referencia): linha e baixa do item aplicado
await p.evaluate(()=>__T().osRegistrar('o196'));await W(p,1000);
let L=await rows(p);
R('Registrar da OS: linha do oleo mostra Ursa com "equivalente" (nunca Mobil)',L,L.some(r=>/^Ursa Premium TDX 15W-40 .*saldo 500 L/.test(r))&&!L.some(r=>/^Oleo Mobil/.test(r)));
R('Registrar da OS: linha do filtro mostra a segunda linha com "equivalente"',L,L.some(r=>/^Filtro do oleo segunda linha .*saldo 10 un/.test(r)));
let C=await conc(p);
R('Plano do CB-03: "✓ Ursa ... equivalente de Oleo Mobil" (nunca "mesmo item")',C,C.some(r=>/^✓ Ursa Premium TDX 15W-40 15W40 · equivalente de Oleo Mobil 15W-40$/.test(r))&&!C.some(r=>/mesmo item/.test(r)));
await p.evaluate(()=>document.querySelector('#t-items').scrollIntoView({block:'start'}));await W(p,300);await shot(p,'1_os196');
let pos=await p.evaluate(()=>[...document.querySelectorAll('#t-items [data-row]:not([hidden]) .tr-h')].map(h=>{const e=h.querySelector('.e61-e'),b=h.querySelector('.e61-l>b'),m=h.querySelector('.main');if(!e||!b)return null;const E=e.getBoundingClientRect(),B=b.getBoundingClientRect(),M=m.getBoundingClientRect(),lh=parseFloat(getComputedStyle(b).lineHeight)||22,r=document.createRange();r.selectNodeContents(b);const R=[...r.getClientRects()];
  return {dr:Math.round(M.right-E.right),dt:Math.round(E.top-B.top),lh:Math.round(lh),w:E.width,sobre:R.some(x=>x.right>E.left&&x.top<E.bottom&&x.bottom>E.top),lin:Math.round(B.height/lh)}}));
R('E no fim da 1a linha do nome, mesma coluna, sem cobrir o nome, nome em ate 2 linhas',pos,pos.every(x=>x&&x.dr===0&&x.dt>=0&&x.dt+14<=x.lh&&!x.sobre&&x.lin<=2)&&new Set(pos.map(x=>x.dr)).size===1);
await ck(p,'button[form="ft"]');await W(p,900);if(await ck(p,'#t-eqv [data-skip]'))await W(p,900);let bx=await box(p,'#t-eqv');
R('Registrar: equivalente nao pede confirmacao do plano',bx,!/O plano da/.test(bx));await W(p,1200);
let eq=await doc(p,'equipamentos/CB-03'),tr=nova(await col(p,'trocas'))[0];
R('Plano do Mobil e do filtro andaram (600)',[it(eq,'ol'),it(eq,'fo')],it(eq,'ol')[0]===600&&it(eq,'fo')[0]===600);
R('Plano continua com o item dele (Mobil, Cat)',[eq.itens[0].estoqueId,eq.itens[1].estoqueId],eq.itens[0].estoqueId==='MOB'&&eq.itens[1].estoqueId==='CAT');
R('Registro: id, nome e unidade do Ursa e da segunda linha (pid do plano)',tr&&tr.itens.map(i=>[i.pid,i.desc,i.espec,i.un,i.estoqueId].join('|')),!!tr&&tr.itens.some(i=>i.pid==='ol'&&i.estoqueId==='URSA'&&/^Ursa/.test(i.desc)&&i.un==='L')&&tr.itens.some(i=>i.pid==='fo'&&i.estoqueId==='SEG'&&/segunda linha/.test(i.desc))&&!tr.itens.some(i=>['MOB','CAT'].includes(i.estoqueId)));
R('Baixa: Ursa 500 → 478, Mobil 300 igual; segunda linha 9, Cat 10 igual',[await qt(p,'URSA'),await qt(p,'MOB'),await qt(p,'SEG'),await qt(p,'CAT')],(await qt(p,'URSA'))===478&&(await qt(p,'MOB'))===300&&(await qt(p,'SEG'))===9&&(await qt(p,'CAT'))===10);
let mv=(await col(p,'movs')).map(m=>m.estoqueId+':'+m.qtd);
R('Movimentacoes: saida do Ursa e da segunda linha',mv,mv.includes('URSA:22')&&mv.includes('SEG:1')&&!mv.some(m=>/^MOB|^CAT/.test(m)));

// 4) Par ligado a mao (Ursa = Mobil, Fram = Cat): plano anda sem aviso, linha com o nome do usado e "equivalente", baixa do usado
const sP={...base,'config/equivalencias':{pares:[{a:'LUB0010',b:'LUB0011',status:'eq',item:true},{a:'LF3349',b:'PH8A',status:'eq'}]}};
let pq=await abre(ADM,sP);
R('Par manual: Ursa e Mobil equivalentes',await grp(pq,'URSA'),JSON.stringify(await grp(pq,'URSA'))==='["MOB"]');
await pq.evaluate(()=>__T().osRegistrar('o197'));await W(pq,1000);
L=await rows(pq);C=await conc(pq);
R('Equivalente: linha com o nome do Ursa e "equivalente"',L,L.some(r=>/^Ursa Premium TDX 15W-40 /.test(r))&&!L.some(r=>/equivalente|no lugar/.test(r)));
R('Equivalente: plano "✓ Ursa ... equivalente de Oleo Mobil"',C,C.some(r=>/^✓ Ursa Premium TDX 15W-40 15W40 · equivalente de Oleo Mobil 15W-40$/.test(r))&&C.some(r=>/^✓ Filtro do oleo Fram PH8A · equivalente de Filtro do oleo$/.test(r)));
await pq.evaluate(()=>document.querySelector('#t-items').scrollIntoView({block:'start'}));await W(pq,300);await shot(pq,'3_equivalente');
await ck(pq,'button[form="ft"]');await W(pq,900);bx=await box(pq,'#t-eqv');
if(await ck(pq,'#t-eqv [data-skip]'))await W(pq,900);
bx=await box(pq,'#t-eqv');
R('Equivalente: sem aviso do plano',bx,!/O plano da/.test(bx));await W(pq,900);
eq=await doc(pq,'equipamentos/CB-04');tr=nova(await col(pq,'trocas'))[0];
R('Equivalente: plano andou (600) sem confirmar',[it(eq,'ol'),it(eq,'fo')],it(eq,'ol')[0]===600&&it(eq,'fo')[0]===600);
R('Equivalente: registro com o nome do usado e baixa do usado',tr&&tr.itens.map(i=>[i.pid,i.desc,i.estoqueId].join('|')),!!tr&&tr.itens.some(i=>i.pid==='ol'&&i.estoqueId==='URSA'&&/^Ursa/.test(i.desc))&&tr.itens.some(i=>i.pid==='fo'&&i.estoqueId==='FRA'&&/Fram/.test(i.desc)));
R('Equivalente: saldo do item do plano nao muda (Mobil 300, Cat 10); Ursa 478, Fram 9',[await qt(pq,'MOB'),await qt(pq,'CAT'),await qt(pq,'URSA'),await qt(pq,'FRA')],(await qt(pq,'MOB'))===300&&(await qt(pq,'CAT'))===10&&(await qt(pq,'URSA'))===478&&(await qt(pq,'FRA'))===9);

// 5) Pelo +: Ursa na CB-03 vai para a linha do Mobil com o proprio nome; segunda linha idem
p=await abre(ADM,base);
const add=async(p,q)=>{await p.fill('#t-q',q);await p.dispatchEvent('#t-q','input');await W(p,400);await ck(p,'#t-qh [data-tk]');await W(p,400)};
await p.evaluate(()=>__T().formTroca('CB-03'));await W(p,800);
await add(p,'LUB-0010');L=await rows(p);
R('Pelo +: Ursa na linha do Mobil com o nome e saldo do Ursa e "equivalente"',L,L.length===1&&/^Ursa Premium TDX 15W-40 .*saldo 500 L/.test(L[0]));
await add(p,'LUB-0011');L=await rows(p);let X0=await p.evaluate(()=>[...document.querySelectorAll('#t-extra [data-xrow] .tr-h')].map(r=>r.innerText.replace(/\s+/g,' ').trim()));
R('Pelo +: Mobil depois do Ursa nao troca nem soma o Ursa (entra em outra linha)',[L,X0],L.length===1&&/^Ursa/.test(L[0])&&X0.length===1&&/^Oleo Mobil/.test(X0[0]));
await shot(p,'4_pelo_mais');
await p.evaluate(()=>{const r=document.querySelector('#t-extra [data-xr]');r&&r.click()});await W(p,300);
await p.fill('#t-dt','2026-12-07');await p.fill('#t-hm','600');await p.dispatchEvent('#t-hm','input');await W(p,200);
await ck(p,'button[form="ft"]');await W(p,900);if(await ck(p,'#t-eqv [data-skip]'))await W(p,900);await W(p,900);
tr=nova(await col(p,'trocas'))[0];
R('Pelo +: registro e baixa do Ursa (Mobil 300 igual)',tr&&tr.itens.map(i=>[i.pid,i.desc,i.estoqueId].join('|')),!!tr&&tr.itens.some(i=>i.pid==='ol'&&i.estoqueId==='URSA'&&/^Ursa/.test(i.desc))&&(await qt(p,'URSA'))===478&&(await qt(p,'MOB'))===300);
await p.evaluate(()=>document.querySelector('#scrim')&&document.querySelector('#scrim').click());await W(p,500);

// 6) Pelo +: Mobil e Ursa num equipamento sem plano = duas linhas (nao soma pela referencia)
await p.evaluate(()=>__T().formTroca('EH-05'));await W(p,800);
await add(p,'LUB-0011');await add(p,'LUB-0010');
let X=await p.evaluate(()=>[...document.querySelectorAll('#t-extra [data-xrow] .tr-h')].map(r=>r.innerText.replace(/\s+/g,' ').trim()));
R('Sem plano: Mobil e Ursa ficam em duas linhas',X,X.length===2&&/Oleo Mobil/.test(X[0])&&/Ursa/.test(X[1]));
await p.evaluate(()=>document.querySelector('#scrim')&&document.querySelector('#scrim').click());await W(p,500);

// 7) Estoque › Equivalentes: ligar a mao usa o codigo almoxarifado; ficha do item sem grupo por referencia
await p.evaluate(()=>__T().formMov('CAT'));await W(p,700);
let tx=await box(p,'#sheet');R('Ficha do Cat: Equivalentes continua (segunda linha)',tx.slice(0,120),/Equivalentes/.test(tx));
await p.evaluate(()=>document.querySelector('#scrim')&&document.querySelector('#scrim').click());await W(p,500);
await p.evaluate(()=>__T().openEqv('CAT'));await W(p,700);
await ck(p,'#eqv-ad');await W(p,300);await p.fill('#eqv-pk .ct-c','FIL-0012');await p.dispatchEvent('#eqv-pk .ct-c','input');await W(p,400);await ck(p,'#eqv-pk [data-eqp="FRA"]');await W(p,1200);
let pr=(await doc(p,'config/equivalencias')).pares;
R('Ligar a mao: par gravado pelos codigos almoxarifado (fil0011 | fil0012)',pr,pr.some(x=>[x.a,x.b].sort().join('|')==='fil0011|fil0012'&&x.status==='eq'));
R('Ligar a mao: Cat com Fram e segunda linha',await grp(p,'CAT'),[...(await grp(p,'CAT'))].sort().join()==='FRA,SEG');

R('Sem erros de JavaScript',errs,errs.length===0);
console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})().catch(e=>{console.error(e);process.exit(2)});
