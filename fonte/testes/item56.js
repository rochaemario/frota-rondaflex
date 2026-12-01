// Item 56: filtro de ar lancado numa preventiva conta como troca de filtro de ar (historico, relatorio e plano).
// Uso: node item56.js [frota.html]  (padrao /home/claude/frota.html)
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');
html=html.replace('const OS_ON=true;','window.__T=()=>({S,render,osRegistrar,formTroca,formEditTroca,openHistEq,farRelDados,ehFiltroAr,farSub});const OS_ON=true;');
const TS=new Date('2026-11-30T10:00').getTime();
const os=(num,o)=>({num,o:{por:'mec-1',porNome:'Douglas',ts:TS,data:'2026-11-30',fotos:[],resp:[],vinc:'',estado:'operando',concl:true,...o}});
const PO={pid:'e1',desc:'Filtro de oleo',espec:'',estoqueId:'FIL1',qtd:1,un:'un',ivSel:250,ultimaH:900,ultimaData:'2026-10-20'};
const PA={pid:'ea',desc:'Filtro de ar motor',espec:'',estoqueId:'FAR1',qtd:1,un:'un',ivSel:'aval',ultimaH:700,ultimaData:'2026-09-15'};
const PC={pid:'ec',desc:'Filtro da cabine',espec:'',estoqueId:'FAC',qtd:1,un:'un',ivSel:'aval',ultimaH:700,ultimaData:'2026-09-15'};
const seed={
 'equipamentos/EH-01':{codigo:'EH-01',tipo:'Escavadeira',status:'ativo',intervaloPrev:250,horimetro:1000,horimetroData:'2026-11-30',itens:[PO,PA,PC]},
 'equipamentos/EH-02':{codigo:'EH-02',tipo:'Escavadeira',status:'ativo',intervaloPrev:250,horimetro:2000,horimetroData:'2026-11-30',itens:[{...PO,ultimaH:1900},{...PA}]},
 'equipamentos/CB-01':{codigo:'CB-01',tipo:'Caminhao basculante',status:'ativo',intervaloPrev:250,horimetro:500,horimetroData:'2026-11-30',itens:[{...PO,ultimaH:450}]},
 'estoque/FIL1':{ref:'LF3349',alm:'FIL-0001',desc:'Filtro de oleo',marca:'Fleet',tipo:'filtro',un:'un',minimo:1,qtd:10},
 'estoque/FAR1':{ref:'AF25',alm:'FIL-0003',desc:'Filtro de ar motor',marca:'Fleet',tipo:'filtro',un:'un',minimo:1,qtd:10},
 'estoque/FAR2':{ref:'P181',alm:'FIL-0013',desc:'Elemento primario',marca:'Donaldson',tipo:'filtro',un:'un',minimo:1,qtd:10},
 'estoque/FAC':{ref:'CAB1',alm:'FIL-0004',desc:'Filtro da cabine',marca:'Fleet',tipo:'filtro',un:'un',minimo:1,qtd:10},
 'estoque/FAX':{ref:'AC77',alm:'FIL-0020',desc:'Filtro A/C',marca:'Fleet',tipo:'filtro',un:'un',minimo:1,qtd:10},
 'estoque/RES':{ref:'R1',alm:'FIL-0030',desc:'Filtro do ar respiro do tanque',marca:'Fleet',tipo:'filtro',un:'un',minimo:1,qtd:10},
 'config/equivalencias':{pares:[{a:'AF25',b:'P181',status:'eq'}]},
 'trocas/fr1':{tipo:'filtro_ar',sub:'Motor',servico:'Troca',equipId:'EH-01',data:'2026-09-15',horimetro:700,itens:[],ajuste:true,resp:'',obs:''},
 'trocas/pv1':{equipId:'EH-01',data:'2026-10-01',horimetro:800,itens:[{pid:'',desc:'Filtro de ar motor',espec:'FIL-0003',qtd:1,un:'un',estoqueId:'FAR1'}],ajuste:true,resp:'',obs:''},
 'trocas/pv2':{equipId:'EH-01',data:'2026-10-20',horimetro:900,itens:[{...PO,qtd:1},{pid:'',desc:'Filtro da cabine',espec:'FIL-0004',qtd:1,un:'un',estoqueId:'FAC'},{pid:'',desc:'Filtro do ar respiro do tanque',espec:'FIL-0030',qtd:1,un:'un',estoqueId:'RES'}],ajuste:true,resp:'',obs:''},
 'trocas/fr2':{tipo:'filtro_ar',sub:'Motor',servico:'Troca',equipId:'CB-01',data:'2026-11-01',horimetro:450,itens:[],ajuste:true,resp:'',obs:''},
 'trocas/pv3':{equipId:'CB-01',data:'2026-11-01',horimetro:450,itens:[{...PO,qtd:1},{pid:'',desc:'Filtro de ar motor',espec:'FIL-0003',qtd:1,un:'un',estoqueId:'FAR1'}],ajuste:true,resp:'',obs:''},
 'os/o90':os(90,{tipo:'prev',eq:'EH-02',hor:'2010',aconteceu:'Preventiva 250 h',feito:'Troca de oleos e filtros',pecas:[{k:'est',id:'FIL1',nome:'Filtro de oleo',cod:'FIL-0001',un:'un',qtd:1},{k:'est',id:'FAR1',nome:'Filtro de ar motor',cod:'FIL-0003',un:'un',qtd:1},{k:'est',id:'FAX',nome:'Filtro A/C',cod:'FIL-0020',un:'un',qtd:1}]}),
 'config/mecanicos':{lista:[{uid:'mec-1',nome:'Douglas',funcao:'Mecanico',mat:'101',ativo:true}]}};
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
const ADM={uid:'adm',papel:'admin',nome:'Mario'};
let nok=0,nfa=0;const R=(k,v,ok)=>{if(ok===undefined)ok=!!v;ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(64),typeof v==='string'?v:JSON.stringify(v))};
const OUT='/tmp/i56';fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const abre=async(eu,w)=>{const ctx=await b.newContext({viewport:{width:w||390,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(eu)}));await p.goto('http://app.test/');await p.waitForTimeout(1600);return p};
const W=(p,ms)=>p.waitForTimeout(ms||400);
const ck=(p,s)=>p.evaluate(s=>{const x=document.querySelector(s);if(!x)return false;x.click();return true},s);
const doc=(p,path)=>p.evaluate(async x=>{const d=await window.__db.doc(x).get();return d.exists?JSON.parse(JSON.stringify(d.data())):null},path);
const col=(p,c)=>p.evaluate(async c=>(await window.__db.collection(c).get()).docs.map(d=>({id:d.id,...d.data()})),c);
const shot=(p,n)=>p.screenshot({path:`${OUT}/${n}.png`});
const farRows=p=>p.evaluate(()=>[...document.querySelectorAll('[data-farh]')].map(r=>r.innerText.replace(/\s+/g,' ').trim()));
const it=(d,pid)=>{const i=(d.itens||[]).find(x=>x.pid===pid);return i&&[i.ultimaH,i.ultimaData,i.proxH]};
let p=await abre(ADM);
// reconhecimento
R('reconhece nomes',await p.evaluate(()=>{const T=__T();return ['Filtro de ar motor','FILTRO AR PRIMARIO','Filtro do ar','Filtro A/C','Filtro da cabine','Filtro ar condicionado','Filtro do ar respiro','Filtro de oleo','Filtro hidraulico','Correia ar condicionado'].map(n=>n+'='+(T.ehFiltroAr(n)?T.farSub(n):'nao'))}),
  await p.evaluate(()=>{const T=__T();return T.ehFiltroAr('Filtro de ar motor')&&T.farSub('Filtro de ar motor')==='Motor'&&T.ehFiltroAr('FILTRO AR PRIMARIO')&&T.farSub('Filtro A/C')==='Ar condicionado'&&T.farSub('Filtro da cabine')==='Ar condicionado'&&!T.ehFiltroAr('Filtro do ar respiro')&&!T.ehFiltroAr('Filtro de oleo')&&!T.ehFiltroAr('Correia ar condicionado')}));
// historico (Filtros de ar)
await p.evaluate(()=>{const T=__T();T.S.focus='far';T.render()});await W(p,500);
let rows=await farRows(p);
R('historico: EH-01 ultima = cabine via preventiva 20/10',rows,rows.some(r=>/EH-01 Ar cond\. · via preventiva 20\/10\/2026/.test(r)));
R('historico: CB-01 sem repetir (registro de filtro de ar no mesmo dia)',rows.filter(r=>/CB-01/.test(r)),rows.some(r=>/^CB-01 Motor 01\/11\/2026$/.test(r)));
R('historico: contagem 2',await p.evaluate(()=>document.querySelector('.tsec-h em').innerText),await p.evaluate(()=>document.querySelector('.tsec-h em').innerText==='2'));
await shot(p,'1_historico');
await ck(p,'[data-farh="EH-01"]');await W(p,600);
let lt=await p.evaluate(()=>[...document.querySelectorAll('#sheet [data-tr]')].map(r=>r.dataset.tr+' '+r.innerText.replace(/\s+/g,' ').trim()));
R('lista da TAG: 3 trocas, via preventiva abrem a preventiva',lt,lt.length===3&&/^pv2 20\/10\/2026 via preventiva/.test(lt[0])&&/^pv1 01\/10\/2026 via preventiva/.test(lt[1])&&/^fr1 15\/09/.test(lt[2]));
await shot(p,'2_lista_tag');
await ck(p,'#sheet [data-tr="pv2"]');await W(p,600);
R('tocar abre o registro da preventiva',await p.evaluate(()=>document.querySelector('#sheet .sh-tt').innerText),await p.evaluate(()=>/Preventiva de 20\/10\/2026/.test(document.querySelector('#sheet .sh-tt').innerText)));
await p.evaluate(()=>document.querySelector('#scrim').click());await W(p,500);await p.evaluate(()=>document.querySelector('#scrim')&&document.querySelector('#scrim').click());await W(p,500);
// relatorio
const rel=await p.evaluate(()=>{const d=__T().farRelDados({v:'int',de:'2026-01-01',ate:'2026-12-31',eqT:'todos',eqs:[],fsub:'todos',itens:true});return {K:d.K,rows:d.blocks[0].rows.map(r=>r.c.join(' | '))}});
R('relatorio: 4 registros (2 do filtro de ar + 2 via preventiva)',rel.K,JSON.stringify(rel.K[0])==='["Registros","4"]'&&JSON.stringify(rel.K[2])==='["Motor","3"]'&&JSON.stringify(rel.K[3])==='["Ar condicionado","1"]');
R('relatorio: linha via preventiva com o filtro aplicado',rel.rows,rel.rows.some(r=>/20\/10\/2026 \| EH-01 .*\| Ar cond\. \| Via preventiva \| 900/.test(r))&&rel.rows.some(r=>/Filtro da cabine/.test(r))&&!rel.rows.some(r=>/respiro/i.test(r)));
const relAC=await p.evaluate(()=>__T().farRelDados({v:'int',de:'2026-01-01',ate:'2026-12-31',eqT:'todos',eqs:[],fsub:'Ar condicionado',itens:false}).blocks[0].rows.length);
R('relatorio: Ar condicionado = 1',relAC,relAC===1);
// registrar preventiva pelo +, com filtro de ar equivalente ao do plano (P181 = AF25)
await p.evaluate(()=>__T().formTroca('EH-01'));await W(p,700);
const add=async q=>{await p.fill('#t-q',q);await p.dispatchEvent('#t-q','input');await W(p,400);await ck(p,'#t-qh [data-tk]');await W(p,300)};
await add('LF3349');await add('P181');
await p.fill('#t-dt','2026-12-01');await p.fill('#t-hm','1010');await p.dispatchEvent('#t-hm','input');await W(p,200);
let n0=(await col(p,'trocas')).length;await ck(p,'button[form="ft"]');await W(p,1500);
let tr=(await col(p,'trocas')).filter(t=>t.equipId==='EH-01'&&t.data==='2026-12-01');
R('registrou a preventiva',tr.length,tr.length===1);
let eq=await doc(p,'equipamentos/EH-01');
R('plano: filtro de ar motor andou (1010, sem proxima)',it(eq,'ea'),JSON.stringify(it(eq,'ea'))==='[1010,"2026-12-01",""]');
R('plano: cabine nao mudou',it(eq,'ec'),JSON.stringify(it(eq,'ec'))==='[700,"2026-09-15",""]'||(it(eq,'ec')[0]===700));
R('plano: nao entrou item novo',eq.itens.map(i=>i.pid),eq.itens.length===3);
R('registro guarda o filtro ligado ao item do plano',tr[0]&&tr[0].itens.map(i=>i.pid+':'+i.estoqueId),!!tr[0]&&tr[0].itens.some(i=>i.pid==='ea'&&i.estoqueId==='FAR2'));
R('estoque: baixa normal do equivalente (10 -> 9)',(await doc(p,'estoque/FAR2')).qtd,(await doc(p,'estoque/FAR2')).qtd===9);
await p.evaluate(()=>{const T=__T();T.S.focus='far';T.render()});await W(p,500);rows=await farRows(p);
R('historico: EH-01 ultima = via preventiva 01/12',rows,rows.some(r=>/EH-01 Motor · via preventiva 01\/12\/2026/.test(r)));
await shot(p,'3_historico_depois');
// excluir a preventiva: plano volta
await p.evaluate(id=>__T().formEditTroca(id),tr[0].id);await W(p,700);await ck(p,'#et-del');await W(p,300);await ck(p,'#et-delc [data-yes]');await W(p,1500);
eq=await doc(p,'equipamentos/EH-01');
R('excluir: plano do filtro de ar volta (700, 15/09)',it(eq,'ea'),it(eq,'ea')[0]===700&&it(eq,'ea')[1]==='2026-09-15');
R('excluir: estoque volta (9 -> 10)',(await doc(p,'estoque/FAR2')).qtd,(await doc(p,'estoque/FAR2')).qtd===10);
// preventiva pelo + com filtro de ar fora do plano (A/C no CB-01): so baixa
await p.evaluate(()=>__T().formTroca('CB-01'));await W(p,700);await add('LF3349');await add('AC77');
await p.fill('#t-dt','2026-12-01');await p.fill('#t-hm','510');await p.dispatchEvent('#t-hm','input');await W(p,200);await ck(p,'button[form="ft"]');await W(p,1500);
eq=await doc(p,'equipamentos/CB-01');
R('fora do plano: plano nao ganha item (so baixa)',eq.itens.map(i=>i.pid),eq.itens.length===1);
R('fora do plano: estoque baixou (10 -> 9)',(await doc(p,'estoque/FAX')).qtd,(await doc(p,'estoque/FAX')).qtd===9);
await p.evaluate(()=>{const T=__T();T.S.focus='far';T.render()});await W(p,500);rows=await farRows(p);
R('fora do plano: aparece no historico (CB-01 Ar cond. via preventiva)',rows,rows.some(r=>/CB-01 Ar cond\. · via preventiva 01\/12\/2026/.test(r)));
// OS de preventiva (EH-02): filtro do plano e filtro fora do plano
await p.evaluate(()=>__T().osRegistrar('o90'));await W(p,900);
let cc=await p.evaluate(()=>[...document.querySelectorAll('#t-conc .cc-r')].map(r=>r.innerText.replace(/\s+/g,' ').trim()));
R('OS: conciliacao "✓ ... filtro de ar"',cc,cc.some(r=>/^✓ Filtro de ar motor .*filtro de ar/.test(r)));
R('OS: A/C sem item no plano = fora do plano · so baixa',cc,cc.some(r=>/Filtro A\/C .*fora do plano · so baixa no estoque/.test(r)));
await p.evaluate(()=>{const c=document.querySelector('#t-conc');c&&c.scrollIntoView({block:'start'})});await shot(p,'4_os_conciliacao');
await ck(p,'button[form="ft"]');await W(p,1500);
eq=await doc(p,'equipamentos/EH-02');
R('OS: plano do filtro de ar andou (2010, sem proxima)',it(eq,'ea'),JSON.stringify(it(eq,'ea'))==='[2010,"2026-11-30",""]');
R('OS: plano nao ganhou o A/C',eq.itens.map(i=>i.pid),eq.itens.length===2);
// tela estreita
const p2=await abre(ADM,360);await p2.evaluate(()=>{const T=__T();T.S.focus='far';T.render()});await W(p2,500);
R('360 px: linha sem quebrar',await p2.evaluate(()=>[...document.querySelectorAll('[data-farh]')].map(r=>r.offsetHeight)),await p2.evaluate(()=>[...document.querySelectorAll('[data-farh]')].every(r=>r.scrollWidth<=r.clientWidth+1)));
await p2.screenshot({path:`${OUT}/5_historico_360.png`});
R('sem erros na pagina',errs,errs.length===0);
console.log(`\n${nok} ok, ${nfa} falha(s)`);await b.close()})();
