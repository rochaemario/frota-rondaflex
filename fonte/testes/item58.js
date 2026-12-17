// Item 58: proteger o plano do equipamento (Editar preventiva: Substituir / Remover / Ligar ao plano; Registrar preventiva; Trocar item).
// Uso: node item58.js [frota.html] [largura]  (padrao /home/claude/frota.html, 390)
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
html=html.replace('const OS_ON=true;','window.__T=()=>({S,render,osRegistrar,formTroca,formEditTroca});const OS_ON=true;');
const TS=new Date('2026-11-30T10:00').getTime();
// CB-20: plano com Filtro lubrificante (FLB = HU12110X) e Oleo do motor sem estoque (so especificacao)
const FL={pid:'fl',desc:'Filtro lubrificante',espec:'',estoqueId:'FLB',qtd:1,un:'un',tipo:'filtro',ivSel:300,ultimaH:231,ultimaData:'2026-12-01'};
const OM={pid:'om',desc:'Oleo do motor',espec:'15W40 SINTETICO',estoqueId:'',qtd:38,un:'L',tipo:'oleo',ivSel:300,ultimaH:100,ultimaData:'2026-10-08'};
const F1={pid:'f1',desc:'Filtro de oleo',espec:'',estoqueId:'FIL1',qtd:1,un:'un',tipo:'filtro',ivSel:250,ultimaH:500,ultimaData:'2026-11-20'};
const F2={pid:'f2',desc:'Filtro combustivel',espec:'',estoqueId:'FCB',qtd:1,un:'un',tipo:'filtro',ivSel:250,ultimaH:500,ultimaData:'2026-11-20'};
const seed={
 'equipamentos/CB-20':{codigo:'CB-20',tipo:'Caminhao basculante',status:'ativo',intervaloPrev:300,horimetro:240,horimetroData:'2026-12-01',itens:[FL,OM]},
 'equipamentos/EH-01':{codigo:'EH-01',tipo:'Escavadeira',status:'ativo',intervaloPrev:250,horimetro:510,horimetroData:'2026-11-30',itens:[F1,F2]},
 'equipamentos/EH-02':{codigo:'EH-02',tipo:'Escavadeira',status:'ativo',intervaloPrev:250,horimetro:600,horimetroData:'2026-11-30',itens:[{...F1,ultimaH:300},{...F2,ultimaH:300},{...OM,ultimaH:300,ultimaData:'2026-10-01'}]},
 'equipamentos/EH-09':{codigo:'EH-09',tipo:'Escavadeira',status:'ativo',intervaloPrev:250,horimetro:600,horimetroData:'2026-11-30',itens:[{...F1,ultimaH:300,ultimaData:'2026-09-01'}]},
 'estoque/FLB':{ref:'HU12110X',alm:'FIL-0050',desc:'Filtro lubrificante',marca:'Mann',tipo:'filtro',un:'un',minimo:1,qtd:10},
 'estoque/LUB10':{ref:'15W40',alm:'LUB-0010',desc:'Ursa Premium TDX 15W-40',marca:'Texaco',tipo:'oleo',un:'L',minimo:1,qtd:500},
 'estoque/FIL1':{ref:'LF3349',alm:'FIL-0001',desc:'Filtro de oleo',marca:'Fleet',tipo:'filtro',un:'un',minimo:1,qtd:10},
 'estoque/FIL2':{ref:'PH8A',alm:'FIL-0012',desc:'Filtro de oleo Fram',marca:'Fram',tipo:'filtro',un:'un',minimo:1,qtd:10},
 'estoque/FCB':{ref:'FF5052',alm:'FIL-0020',desc:'Filtro combustivel',marca:'Fleet',tipo:'filtro',un:'un',minimo:1,qtd:10},
 'config/equivalencias':{pares:[{a:'LF3349',b:'PH8A',status:'eq'}]},
 'trocas/pv19':{equipId:'CB-20',data:'2026-10-08',horimetro:100,itens:[{pid:'fl',desc:'Filtro lubrificante',espec:'FIL-0050',qtd:1,un:'un',estoqueId:'FLB'},{pid:'om',desc:'Oleo do motor',espec:'15W40',qtd:38,un:'L',estoqueId:''}],ajuste:true,resp:'',obs:''},
 // caso real: Ursa gravado na linha do Filtro lubrificante; HU12110X adicionado depois (sem ligacao com o plano)
 'trocas/pv20':{equipId:'CB-20',data:'2026-12-01',horimetro:231,itens:[{pid:'fl',desc:'Filtro lubrificante',espec:'LUB-0010',qtd:38,un:'un',estoqueId:'LUB10'},{pid:'',desc:'Filtro lubrificante',espec:'FIL-0050',qtd:1,un:'un',estoqueId:'FLB'}],ajuste:false,resp:'',obs:''},
 'trocas/pa0':{equipId:'EH-01',data:'2026-10-01',horimetro:300,itens:[{pid:'f1',desc:'Filtro de oleo',espec:'FIL-0001',qtd:1,un:'un',estoqueId:'FIL1'},{pid:'f2',desc:'Filtro combustivel',espec:'FIL-0020',qtd:1,un:'un',estoqueId:'FCB'}],ajuste:true,resp:'',obs:''},
 'trocas/pa1':{equipId:'EH-01',data:'2026-11-20',horimetro:500,itens:[{pid:'f1',desc:'Filtro de oleo',espec:'FIL-0001',qtd:1,un:'un',estoqueId:'FIL1'},{pid:'f2',desc:'Filtro combustivel',espec:'FIL-0020',qtd:1,un:'un',estoqueId:'FCB'}],ajuste:false,resp:'',obs:''},
 'os/o95':{num:95,o:{por:'mec-1',porNome:'Douglas',ts:TS,data:'2026-11-30',fotos:[],resp:[],vinc:'',estado:'operando',concl:true,tipo:'prev',eq:'EH-09',hor:'610',aconteceu:'Preventiva',feito:'Troca',pecas:[{k:'est',id:'LUB10',nome:'Ursa Premium TDX 15W-40',cod:'LUB-0010',un:'L',qtd:20}]}},
 'config/mecanicos':{lista:[{uid:'mec-1',nome:'Douglas',funcao:'Mecanico',mat:'101',ativo:true}]}};
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
const ADM={uid:'adm',papel:'admin',nome:'Mario'},EDT={uid:'ed',papel:'editor',nome:'Gabriel'};
let nok=0,nfa=0;const R=(k,v,ok)=>{if(ok===undefined)ok=!!v;ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(66),typeof v==='string'?v:JSON.stringify(v))};
const OUT='/tmp/i58';fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const abre=async(eu,w)=>{const ctx=await b.newContext({viewport:{width:w||WD,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(eu)}));await p.goto('http://app.test/');await p.waitForTimeout(1600);return p};
const W=(p,ms)=>p.waitForTimeout(ms||400);
const ck=(p,s)=>p.evaluate(s=>{const x=document.querySelector(s);if(!x)return false;x.click();return true},s);
const doc=(p,path)=>p.evaluate(async x=>{const d=await window.__db.doc(x).get();return d.exists?JSON.parse(JSON.stringify(d.data())):null},path);
const col=(p,c)=>p.evaluate(async c=>(await window.__db.collection(c).get()).docs.map(d=>({id:d.id,...d.data()})),c);
const shot=(p,n)=>p.screenshot({path:`${OUT}/${n}.png`});
const it=(d,pid)=>{const i=(d.itens||[]).find(x=>x.pid===pid);return i&&[i.ultimaH,i.ultimaData,i.proxH]};
const linhas=p=>p.evaluate(()=>[...document.querySelectorAll('#et-l .et-h')].map(r=>r.innerText.replace(/\s+/g,' ').trim()));
const box=(p,s)=>p.evaluate(s=>{const x=document.querySelector(s);return x?x.innerText.replace(/\s+/g,' ').trim():''},s);
const scY=p=>p.evaluate(()=>{const b=document.querySelector('#sheet .sh-body');return b?b.scrollTop:-1});
const abreL=async(p,k,md)=>{await ck(p,`#et-l [data-k="${k}"]`);await W(p,250);if(md){await ck(p,`#et-l [data-md="${md}"]`);await W(p,250)}};
const env=async p=>{await ck(p,'button[form="ft"]');await W(p,700);if(await ck(p,'#t-eqv [data-skip]'))await W(p,700)};
const salva=async p=>{await ck(p,'button[form="fet"]');await W(p,500)};
let p=await abre(ADM);

// 1) caso real CB-20: Ursa na linha do Filtro lubrificante
await p.evaluate(()=>__T().formEditTroca('pv20'));await W(p,700);
let L=await linhas(p);
R('CB-20: Ursa mostra "nao confere com o plano"',L,/Ursa .*nao confere com o plano: Filtro lubrificante/.test(L[0]));
R('CB-20: HU12110X adicionado aparece "fora do plano"',L,/Filtro lubrificante .*fora do plano/.test(L[1]));
await abreL(p,0);
let bts=await p.evaluate(()=>[...document.querySelectorAll('#et-l .et-a button')].map(b=>b.innerText.trim()));
R('CB-20: botoes Ligar ao plano e Tirar do plano',bts,bts.includes('Ligar ao plano')&&bts.includes('Tirar do plano'));
await shot(p,'1_cb20_linha');
await ck(p,'#et-l [data-md="lg"]');await W(p,250);
let cand=await p.evaluate(()=>[...document.querySelectorAll('#et-l [data-lgp]')].map(b=>b.dataset.lgp));
R('CB-20: Ursa pode ligar so ao Oleo do motor (sem estoque, mesmo tipo)',cand,JSON.stringify(cand)==='["om"]');
await ck(p,'#et-l [data-lgp="om"]');await W(p,250);
await abreL(p,1,'lg');
cand=await p.evaluate(()=>[...document.querySelectorAll('#et-l [data-lgp]')].map(b=>b.dataset.lgp));
R('CB-20: HU12110X pode ligar ao Filtro lubrificante',cand,JSON.stringify(cand)==='["fl"]');
await ck(p,'#et-l [data-lgp="fl"]');await W(p,250);
L=await linhas(p);
R('CB-20: linhas mostram "liga ao plano" e a unidade L do Ursa',L,/Ursa .*liga ao plano: Oleo do motor .*38 L/.test(L[0])&&/liga ao plano: Filtro lubrificante/.test(L[1]));
await salva(p);let bx=await box(p,'#et-conf');
R('Salvar: aviso amarelo "O plano da CB-20 vai mudar"',bx,/O plano da CB-20 vai mudar:/.test(bx)&&/Oleo do motor passa a contar a troca de 01\/12: ultima troca 100 h \(08\/10\) → 231 h \(01\/12\)/.test(bx)&&/Filtro lubrificante fica ligado a esta troca; ultima troca continua 231 h \(01\/12\)/.test(bx)&&!/Filtro lubrificante: ultima troca/.test(bx));
await p.evaluate(()=>document.querySelector('#et-conf').scrollIntoView({block:'center'}));await shot(p,'2_cb20_aviso');
await ck(p,'#et-conf [data-plx]');await W(p,300);
let eq=await doc(p,'equipamentos/CB-20');
R('Cancelar: plano nao muda',[it(eq,'om'),it(eq,'fl')],it(eq,'om')[0]===100&&it(eq,'fl')[0]===231);
await salva(p);await ck(p,'#et-conf [data-plok]');await W(p,1200);
eq=await doc(p,'equipamentos/CB-20');let tr=await doc(p,'trocas/pv20');
R('Confirmar: Oleo do motor 231 h, 01/12, proxima pelo intervalo',it(eq,'om'),JSON.stringify(it(eq,'om'))==='[231,"2026-12-01",531]');
R('Confirmar: Filtro lubrificante continua 231 h (01/12)',it(eq,'fl'),it(eq,'fl')[0]===231&&it(eq,'fl')[1]==='2026-12-01');
R('Registro: Ursa na linha do oleo (pid om, L, nome do estoque)',tr.itens.map(i=>[i.pid,i.desc,i.un,i.estoqueId].join('|')),tr.itens.some(i=>i.pid==='om'&&i.estoqueId==='LUB10'&&i.un==='L'&&/Ursa/.test(i.desc))&&tr.itens.some(i=>i.pid==='fl'&&i.estoqueId==='FLB'));
R('Estoque nao mudou (LUB10 500, FLB 10)',[(await doc(p,'estoque/LUB10')).qtd,(await doc(p,'estoque/FLB')).qtd],(await doc(p,'estoque/LUB10')).qtd===500&&(await doc(p,'estoque/FLB')).qtd===10);

// 2) Substituir por equivalente: sem aviso, plano igual
await p.evaluate(()=>__T().formEditTroca('pa1'));await W(p,700);
await abreL(p,0,'sb');await p.fill('#et-sq','PH8A');await p.dispatchEvent('#et-sq','input');await W(p,300);await ck(p,'#et-sh [data-pk="FIL2"]');await W(p,300);
L=await linhas(p);R('Substituir por equivalente: nome do item novo, sem "sai do plano"',L,/^Filtro de oleo Fram /.test(L[0])&&!/sai do plano/.test(L[0]));
await salva(p);bx=await box(p,'#et-conf');
R('Substituir por equivalente: sem aviso do plano',bx,!/O plano da/.test(bx));
await ck(p,'#et-conf [data-y]');await W(p,300);await ck(p,'#et-conf [data-y]');await W(p,1200);
eq=await doc(p,'equipamentos/EH-01');tr=await doc(p,'trocas/pa1');
R('Substituir por equivalente: plano igual (500) e linha com pid f1',[it(eq,'f1'),tr.itens[0].pid,tr.itens[0].desc],it(eq,'f1')[0]===500&&tr.itens[0].pid==='f1'&&tr.itens[0].desc==='Filtro de oleo Fram');

// 3) Substituir por outro tipo (oleo no lugar do filtro combustivel): aviso e volta
await p.evaluate(()=>__T().formEditTroca('pa1'));await W(p,700);
await abreL(p,1,'sb');await p.fill('#et-sq','LUB-0010');await p.dispatchEvent('#et-sq','input');await W(p,300);await ck(p,'#et-sh [data-pk="LUB10"]');await W(p,300);
L=await linhas(p);R('Substituir por outro tipo: linha com nome/unidade do oleo e "sai do plano"',L,/^Ursa .*sai do plano .*1 L/.test(L[1]));
await shot(p,'3_substituir_outro');
const y0=await scY(p);await salva(p);bx=await box(p,'#et-conf');
R('Substituir por outro tipo: aviso com a volta do plano',bx,/O plano da EH-01 vai mudar:/.test(bx)&&/Filtro combustivel: ultima troca 500 h \(20\/11\) → 300 h \(01\/10\)/.test(bx));
await ck(p,'#et-conf [data-plok]');await W(p,300);
bx=await box(p,'#et-conf');R('depois de confirmar: perguntas de estoque de sempre',bx,/Devolver ao estoque\?/.test(bx));
await ck(p,'#et-conf [data-y]');await W(p,300);await ck(p,'#et-conf [data-y]');await W(p,1200);
eq=await doc(p,'equipamentos/EH-01');tr=await doc(p,'trocas/pa1');
R('Substituir por outro tipo: plano volta (300, 01/10)',it(eq,'f2'),it(eq,'f2')[0]===300&&it(eq,'f2')[1]==='2026-10-01');
R('Substituir por outro tipo: linha sai do plano (pid vazio, L)',tr.itens[1],tr.itens[1].pid===''&&tr.itens[1].un==='L'&&tr.itens[1].estoqueId==='LUB10');

// 4) Remover linha: aviso
await p.evaluate(()=>__T().formEditTroca('pa1'));await W(p,700);
await abreL(p,0,'rm');await ck(p,'#et-l [data-rmok]');await W(p,300);await salva(p);bx=await box(p,'#et-conf');
R('Remover: aviso com a volta do Filtro de oleo',bx,/O plano da EH-01 vai mudar:/.test(bx)&&/Filtro de oleo: ultima troca 500 h \(20\/11\) → 300 h \(01\/10\)/.test(bx));
await ck(p,'#et-conf [data-plx]');await W(p,300);eq=await doc(p,'equipamentos/EH-01');
R('Remover + Cancelar: plano nao muda',it(eq,'f1'),it(eq,'f1')[0]===500);
await p.evaluate(()=>document.querySelector('#scrim')&&document.querySelector('#scrim').click());await W(p,500);

// 5) Registrar pelo +: oleo no lugar do filtro (plano do filtro nao anda)
const add=async q=>{await p.fill('#t-q',q);await p.dispatchEvent('#t-q','input');await W(p,400);await ck(p,'#t-qh [data-tk]');await W(p,300)};
const reg=async(eqId,hm,dt)=>{await p.evaluate(e=>__T().formTroca(e),eqId);await W(p,700)};
await reg('EH-01');await add('LUB-0010');
await p.fill('#t-dt','2026-12-02');await p.fill('#t-hm','520');await p.dispatchEvent('#t-hm','input');await W(p,200);await p.evaluate(()=>{/* item 105 */document.querySelectorAll('select.ivs').forEach(s=>{if(s.value==='__'){s.value='500';s.dispatchEvent(new Event('change',{bubbles:true}))}})});
let n0=(await col(p,'trocas')).length;await ck(p,'button[form="ft"]');await W(p,700);
bx=await box(p,'#t-eqv');
R('Registrar com oleo (fora do plano): aviso "entra no plano"',bx,/O plano da EH-01 vai mudar:/.test(bx)&&/Ursa Premium TDX 15W-40 entra no plano/.test(bx));
await p.evaluate(()=>document.querySelector('#t-eqv').scrollIntoView({block:'center'}));await shot(p,'4_registrar_aviso');
await ck(p,'#t-eqv [data-plx]');await W(p,500);
R('Cancelar: nada gravado',(await col(p,'trocas')).length,(await col(p,'trocas')).length===n0);
await ck(p,'button[form="ft"]');await W(p,500);await ck(p,'#t-eqv [data-plok]');await W(p,1500);
eq=await doc(p,'equipamentos/EH-01');
R('Confirmar: filtros do plano nao andaram, oleo entrou no plano',[it(eq,'f1'),it(eq,'f2'),eq.itens.length],it(eq,'f1')[0]===500&&it(eq,'f2')[0]===300&&eq.itens.length===3);

// 6) Registrar pelo + com equivalente: anda sem aviso, baixa do equivalente
await reg('EH-02');await add('PH8A');
let lin=await p.evaluate(()=>[...document.querySelectorAll('#t-items [data-row]:not([hidden])')].map(r=>r.dataset.row));
R('Equivalente vai para a linha do Filtro de oleo do plano',lin,JSON.stringify(lin)==='["f1"]');
await p.fill('#t-dt','2026-12-02');await p.fill('#t-hm','610');await p.dispatchEvent('#t-hm','input');await W(p,200);
const fil1=(await doc(p,'estoque/FIL1')).qtd,fil2=(await doc(p,'estoque/FIL2')).qtd;await env(p);await W(p,800);bx=await box(p,'#t-eqv');
R('Equivalente: sem aviso',bx,!/O plano da/.test(bx)&&!/Confirme/.test(bx));
eq=await doc(p,'equipamentos/EH-02');
R('Equivalente: plano do Filtro de oleo andou (610)',it(eq,'f1'),it(eq,'f1')[0]===610);
R('Equivalente: baixa do item usado (FIL2 -1, FIL1 igual)',[(await doc(p,'estoque/FIL2')).qtd,(await doc(p,'estoque/FIL1')).qtd],(await doc(p,'estoque/FIL2')).qtd===fil2-1&&(await doc(p,'estoque/FIL1')).qtd===fil1);

// 7) Item do plano sem estoque (Oleo do motor) com oleo do estoque: aviso
await reg('EH-02');await add('LUB-0010');
lin=await p.evaluate(()=>[...document.querySelectorAll('#t-items [data-row]:not([hidden])')].map(r=>r.dataset.row));
R('Oleo do estoque vai para a linha do Oleo do motor (sem estoque)',lin,JSON.stringify(lin)==='["om"]');
await p.fill('#t-dt','2026-12-03');await p.fill('#t-hm','620');await p.dispatchEvent('#t-hm','input');await W(p,200);
await env(p);bx=await box(p,'#t-eqv');
R('Sem estoque + mesmo tipo: aviso "passa a contar ... com Ursa"',bx,/Oleo do motor passa a contar a troca de 03\/12 com Ursa Premium TDX 15W-40: ultima troca 300 h \(01\/10\) → 620 h \(03\/12\)/.test(bx));
await ck(p,'#t-eqv [data-plok]');await W(p,1500);eq=await doc(p,'equipamentos/EH-02');
R('Confirmar: Oleo do motor andou (620)',it(eq,'om'),it(eq,'om')[0]===620);

// 8) OS: "Trocado por" com peca de outro tipo pede confirmacao
await p.evaluate(()=>__T().osRegistrar('o95'));await W(p,900);
await ck(p,'#t-conc [data-cctp="f1"]');await W(p,300);await ck(p,'#t-conc [data-cclk]');await W(p,300);
await ck(p,'button[form="ft"]');await W(p,700);bx=await box(p,'#t-eqv');
R('OS: Trocado por oleo no filtro: aviso',bx,/O plano da EH-09 vai mudar:/.test(bx)&&/Filtro de oleo passa a contar a troca de 30\/11 com Ursa/.test(bx));
await ck(p,'#t-eqv [data-plx]');await W(p,300);eq=await doc(p,'equipamentos/EH-09');
R('OS + Cancelar: plano nao muda',it(eq,'f1'),it(eq,'f1')[0]===300);
await p.evaluate(()=>document.querySelector('#scrim')&&document.querySelector('#scrim').click());await W(p,500);

// 9) Trocar item (Editar preventiva) com o mesmo formato do aviso
await p.evaluate(()=>__T().formEditTroca('pa1'));await W(p,700);
await abreL(p,0,'tk');await p.fill('#et-tsq','FF5052');await p.dispatchEvent('#et-tsq','input');await W(p,300);await ck(p,'#et-tsr [data-tks]');await W(p,300);
bx=await box(p,'#et-tkc');R('Trocar item: confirmacao com "O plano da EH-01 vai mudar"',bx,/O plano da EH-01 vai mudar: Filtro de oleo: ultima troca 500 h \(20\/11\) → 300 h \(01\/10\)/.test(bx));
await p.evaluate(()=>document.querySelector('#scrim')&&document.querySelector('#scrim').click());await W(p,500);

// 10) editor: so registra sem mudar o plano
const pe=await abre(EDT);p=pe;
await reg('EH-09');await add('LUB-0010');
lin=await p.evaluate(()=>[...document.querySelectorAll('#t-items [data-row]:not([hidden])')].map(r=>r.dataset.row));
await p.fill('#t-dt','2026-12-04');await p.fill('#t-hm','630');await p.dispatchEvent('#t-hm','input');await W(p,200);
await env(p);bx=await box(p,'#t-eqv');
R('Editor: aviso sem Confirmar, com "Registrar sem mudar o plano"',bx,/So o administrador confirma/.test(bx)&&/Registrar sem mudar o plano/.test(bx)&&!(await p.evaluate(()=>!!document.querySelector('#t-eqv [data-plok]'))));
await ck(p,'#t-eqv [data-plsem]');await W(p,1500);
eq=await doc(p,'equipamentos/EH-09');tr=(await col(p,'trocas')).filter(t=>t.equipId==='EH-09'&&t.data==='2026-12-04');
R('Editor: registrou sem mudar o plano (sem item novo; linha fora do plano)',[eq.itens.length,tr.length&&tr[0].itens.map(i=>i.pid)],eq.itens.length===1&&tr.length===1&&tr[0].itens.every(i=>!i.pid));
R('Editor: baixa normal (LUB10 baixou 1)',(await doc(p,'estoque/LUB10')).qtd,(await doc(p,'estoque/LUB10')).qtd<500);
await p.evaluate(()=>__T().formEditTroca('pa1'));await W(p,700);await abreL(p,0);
bts=await p.evaluate(()=>[...document.querySelectorAll('#et-l .et-a button')].map(b=>b.innerText.trim()));
R('Editor: sem Ligar/Tirar do plano',bts,!bts.includes('Ligar ao plano')&&!bts.includes('Tirar do plano'));
R('sem erros na pagina',errs,errs.length===0);
console.log(`\n${nok} ok, ${nfa} falha(s)`);await b.close()})();
