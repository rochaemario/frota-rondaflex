// Item 110: editar a OS concluida sem reabrir; Editar e Informe em circulos no topo; Concluir pelo Editar; editor nao edita.
// Uso: node item110.js [frota.html] [frota_antiga.html]
const {chromium}=require('playwright');const fs=require('fs');
const H=f=>fs.readFileSync(f,'utf8').replace('const OS_ON=true;','window.__T=()=>({S,render,formOS,formOSEdit,openOS,osById,osMenuAcao,osEvento});const OS_ON=true;');
let html=H(process.argv[2]||'/home/claude/frota.html');const velho=process.argv[3]?H(process.argv[3]):null;const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');
const OLD=new Date('2026-12-15T10:00').getTime();
const pc=(id,nome,cod,un,q)=>({k:'est',id,nome,cod,un,qtd:q});
const os=(num,o)=>({num,o:{tipo:'cor',eq:'MT-01',hor:'2000',ts:OLD,data:'2026-12-15',fotos:[],resp:[],vinc:'',estado:'',concl:false,aconteceu:'Vazamento',feito:'',pecas:[],...o}});
const seed0={'equipamentos/MT-01':{codigo:'MT-01',tipo:'Motoniveladora',status:'ativo',intervaloPrev:500,horimetro:2000,horimetroData:'2026-12-15',itens:[]},
 'estoque/FIL':{ref:'P550148',alm:'FIL-0010',desc:'Filtro do oleo',marca:'X',tipo:'filtro',un:'un',minimo:0,qtd:5},
 'estoque/MAN':{ref:'R2-12',alm:'MEC-0020',desc:'Mangueira',marca:'X',tipo:'outro',un:'un',minimo:0,qtd:5},
 'config/equivalencias':{pares:[]},
 'os/o301':os(301,{por:'mec-1',porNome:'Douglas'}),
 'os/o302':os(302,{por:'mec-1',porNome:'Douglas',concl:true,feito:'Troca da mangueira',estado:'operando',pecas:[pc('MAN','Mangueira','MEC-0020','un',1),pc('FIL','Filtro do oleo','FIL-0010','un',1)]}),
 'os/o303':os(303,{por:'ed1',porNome:'Gabriel'}),
 'os/o304':os(304,{tipo:'prev',por:'mec-1',porNome:'Douglas',concl:true,feito:'Troca de oleos',estado:'operando',aconteceu:'Preventiva'}),
 'trocas/t1':{os:'o304',equipId:'MT-01',tipo:'preventiva',data:'2026-12-15',horimetro:2000,itens:[]},
 'ose/c1':{os:'o302',tipo:'conf',pk:'o302:0',acao:'ok',estoqueId:'MAN',qtd:1,nome:'Mangueira',adm:true,por:'adm',porNome:'Mario',ts:OLD+1000},
 'config/mecanicos':{lista:[{uid:'mec-1',nome:'Douglas',funcao:'Mecanico',mat:'101',ativo:true},{uid:'mec-2',nome:'Maikon',funcao:'Mecanico',mat:'102',ativo:true}]}};
const page=(h,eu,seed)=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${h}</body></html>`;
const ADM={uid:'adm',papel:'admin',nome:'Mario'},MEC={uid:'mec-1',papel:'mecanico',nome:'Douglas'},MEC2={uid:'mec-2',papel:'mecanico',nome:'Maikon'},ED={uid:'ed1',papel:'editor',nome:'Gabriel'},CON={uid:'c1',papel:'consulta',nome:'Ana'};
let nok=0,nfa=0;const R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(72),JSON.stringify(v))};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const abre=async(eu,w,seed,h)=>{const ctx=await b.newContext({viewport:{width:w||390,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(h||html,eu,seed||seed0)}));await p.goto('http://app.test/');await p.waitForTimeout(1500);return p};
const W=(p,ms)=>p.waitForTimeout(ms||350);const ck=(p,s)=>p.evaluate(s=>{const x=document.querySelector(s);if(!x)return false;x.click();return true},s);
const has=(p,s)=>p.evaluate(s=>!!document.querySelector(s),s);
const typ=(p,s,v)=>p.evaluate(([s,v])=>{const x=document.querySelector(s);x.value=v;x.dispatchEvent(new Event('input',{bubbles:true}))},[s,v]);
const V=(p,id)=>p.evaluate(id=>{const v=__T().osById(id);return {sit:v.sit,concTs:v.concTs,feito:v.feito,aconteceu:v.aconteceu,estado:v.estado,hist:v.hist.map(h=>h.txt),pecas:v.pecas.map(x=>x.nome)}},id);
const evs=(p,id)=>p.evaluate(async id=>(await window.__db.collection('ose').get()).docs.map(d=>({id:d.id,...d.data()})).filter(e=>e.os===id),id);
const topo=p=>p.evaluate(()=>{const hd=document.querySelector('#sheet .sh-head'),r=x=>x&&x.getBoundingClientRect();const i=hd.querySelector('.os110-i'),e=hd.querySelector('.os110-e'),bk=hd.querySelector('[data-back]'),tt=hd.querySelector('.sh-tt');
  return {inf:!!i,ed:!!e,sub:(hd.querySelector('.sub')||{}).textContent,big:document.querySelectorAll('#sheet .os-ad').length,reab:!!document.querySelector('#sheet [data-a="reabrir"]'),conc:!!document.querySelector('#sheet [data-a="concluir"]'),
   lk:[...document.querySelectorAll('#sheet .os110-l')].map(x=>x.textContent),fora:hd.scrollWidth>hd.clientWidth+1||(e&&r(e).right>innerWidth)||(i&&r(i).right>innerWidth),edDir:e&&i?r(i).right<=r(e).left:null,edW:e?Math.round(r(e).width):0,bkH:Math.round(r(bk).height),ttOk:r(tt).width>40}});
for(const w of [390,360]){const t=w+'px ';
  // 1) mecanico responsavel, OS concluida
  let p=await abre(MEC,w);await p.evaluate(()=>__T().openOS('o302'));await W(p,500);let T=await topo(p);
  R(t+'mec resp concluida: Informe + Editar no topo, sem botoes grandes',T,T.inf&&T.ed&&T.edDir&&T.big===0&&!T.reab&&!T.conc&&!T.fora&&T.ttOk);
  R(t+'subtitulo "MT-01 · Concluida"',T.sub,T.sub==='MT-01 · Concluida');R(t+'textos discretos: Cancelar OS',T.lk,T.lk.join('|')==='Cancelar OS');
  if(w===360)await p.screenshot({path:'/tmp/OS_concluida_topo_360px.png'});
  const lkS=await p.evaluate(()=>{const x=document.querySelector('.os110-l');const c=getComputedStyle(x);return {fs:c.fontSize,h:x.getBoundingClientRect().height,bg:c.backgroundColor,bd:c.borderTopWidth}});R(t+'texto discreto 14 px, 44 px, sem fundo/borda',lkS,lkS.fs==='14px'&&lkS.h>=44&&lkS.bd==='0px');
  await ck(p,'#sheet [data-a="informe"]');await W(p,500);R(t+'Informe abre a pre-visualizacao',0,await has(p,'canvas, .inf-pv, #sheet img, .osinf, [data-inf]')||await p.evaluate(()=>/Compartilhar|Imprimir/.test(document.body.innerText)));
  await p.evaluate(()=>__T().openOS('o302'));await W(p,400);await ck(p,'#sheet [data-a="editar"]');await W(p,500);
  const fe=await p.evaluate(()=>({salvar:!!document.querySelector('#sheet .sh-head .hd-pri'),txt:(document.querySelector('#sheet .sh-head .hd-pri')||{}).textContent,editar:!!document.querySelector('#sheet [data-a="editar"]'),q:!!document.querySelector('#sheet [data-ccl]'),xs:[...document.querySelectorAll('#sheet [data-rpk]')].map(b=>b.dataset.rpk)}));
  R(t+'Editar abre o formulario com Salvar no mesmo lugar (sem Editar)',fe,fe.salvar&&fe.txt==='Salvar'&&!fe.editar);R(t+'concluida: pergunta presente (item 121, comeca em Sim)',fe.q,fe.q);
  R(t+'peca conferida (Mangueira) sem ×; a outra com ×',fe.xs,fe.xs.length===1&&fe.xs[0]==='o302:1');
  const v0=await V(p,'o302');await typ(p,'#ed-feito','Troca da mangueira e do filtro');await ck(p,'#sheet .sh-head .hd-pri');await W(p,800);const v1=await V(p,'o302');
  R(t+'mec edita concluida: continua concluida, mesma data',{a:v0.concTs,b:v1.concTs,sit:v1.sit},v1.sit==='fechada'&&v1.concTs===v0.concTs);
  R(t+'feito mudou e historico "Editou" sem reabriu/concluiu',v1.hist.slice(-2),v1.feito==='Troca da mangueira e do filtro'&&v1.hist.some(h=>/^Editou/.test(h))&&!v1.hist.some(h=>/Reabriu|^Concluiu/.test(h)));
  const E=await evs(p,'o302');R(t+'eventos: reabrir w110, edit, concluir w110 (mec:true)',E.filter(e=>e.tipo!=='conf').map(e=>e.tipo+(e.w110?'*':'')+(e.mec?'m':'')),E.some(e=>e.tipo==='reabrir'&&e.w110&&e.mec)&&E.some(e=>e.tipo==='concluir'&&e.w110)&&E.some(e=>e.tipo==='edit'&&e.campo==='feito'));
  T=await topo(p);R(t+'volta para a OS com os circulos',T,T.inf&&T.ed);
  if(velho&&w===390){const docs=await p.evaluate(async()=>{const o={};for(const c of ['os','ose']){(await window.__db.collection(c).get()).docs.forEach(d=>{o[c+'/'+d.id]=d.data()})}return o});
    const pv=await abre(ADM,w,{...seed0,...docs},velho);const vv=await V(pv,'o302');R(t+'versao antiga (v486): dado certo e concluida',{feito:vv.feito,sit:vv.sit},vv.feito==='Troca da mangueira e do filtro'&&vv.sit==='fechada');await pv.context().close()}
  // 2) mecanico responsavel, OS em andamento: Concluir pelo Editar
  await p.evaluate(()=>__T().openOS('o301'));await W(p,500);T=await topo(p);
  R(t+'em andamento: so Editar (sem Informe, sem Concluir)',T,!T.inf&&T.ed&&T.big===0&&!T.conc&&T.sub==='MT-01 · Em andamento');
  await ck(p,'#sheet [data-a="editar"]');await W(p,500);
  const q=await p.evaluate(()=>{const a=[...document.querySelectorAll('#sheet .os-f>span')].map(s=>s.textContent);return {a,on:(document.querySelector('#sheet [data-ccl].on')||{}).textContent}});
  R(t+'pergunta antes de "O que foi feito", comeca em Nao',q,q.on==='Nao, deixar aberta'&&q.a.indexOf('O servico ja foi concluido?')===q.a.indexOf('O que foi feito')-1);
  await ck(p,'#sheet [data-ccl="1"]');await W(p);await ck(p,'#sheet .sh-head .hd-pri');await W(p,500);
  R(t+'Sim sem "o que foi feito": nao salva',(await V(p,'o301')).sit,(await V(p,'o301')).sit==='aberta');
  await typ(p,'#ed-feito','Troca do reparo');await ck(p,'#sheet .sh-head .hd-pri');await W(p,500);R(t+'Sim sem Liberado/Parado: nao salva',(await V(p,'o301')).sit,(await V(p,'o301')).sit==='aberta');
  await ck(p,'#sheet [data-es="operando"]');await W(p);await ck(p,'#sheet .sh-head .hd-pri');await W(p,800);const v3=await V(p,'o301');
  R(t+'um Salvar grava e conclui',{sit:v3.sit,feito:v3.feito,estado:v3.estado},v3.sit==='fechada'&&v3.feito==='Troca do reparo'&&v3.estado==='operando');
  await p.context().close();
  // 3) mecanico nao responsavel
  p=await abre(MEC2,w);await p.evaluate(()=>__T().openOS('o302'));await W(p,500);T=await topo(p);
  R(t+'mec nao resp: Informe, sem Editar, "+ Adendo" discreto',T,T.inf&&!T.ed&&T.lk.includes('+ Adendo'));
  await p.evaluate(()=>{__T().S.osEd=null;__T().formOSEdit('o302')});await W(p,400);R(t+'mec nao resp: formulario recusa',0,!(await has(p,'#oed')));await p.context().close();
  // 4) editor
  p=await abre(ED,w);await p.evaluate(()=>__T().openOS('o303',true));await W(p,500);T=await topo(p);R(t+'editor responsavel: sem Editar',T,!T.ed&&!T.conc);
  await p.evaluate(()=>{__T().S.osEd=null;__T().formOSEdit('o303')});await W(p,400);R(t+'editor: formulario recusa',0,!(await has(p,'#oed')));
  await p.evaluate(()=>__T().osEvento('o303','edit',{campo:'aconteceu',para:'EDITOR MUDOU'}));await W(p,400);R(t+'editor: gravacao recusada no osFold',(await V(p,'o303')).aconteceu,(await V(p,'o303')).aconteceu==='Vazamento');
  await p.evaluate(()=>__T().osMenuAcao('ab','o303'));await W(p,500);R(t+'editor: + › Concluir OS abre o formulario de conclusao',0,await p.evaluate(()=>!!document.querySelector('#osf')&&/Concluir|O que foi feito/.test(document.querySelector('#sheet').innerText)));
  await p.context().close();
  // 5) consulta
  p=await abre(CON,w);await p.evaluate(()=>__T().openOS('o302'));await W(p,500);T=await topo(p);R(t+'consulta: so Informe',T,T.inf&&!T.ed);await p.context().close();
  // 6) admin: qualquer OS
  p=await abre(ADM,w);await p.evaluate(()=>__T().openOS('o301'));await W(p,500);T=await topo(p);R(t+'admin, OS de outro em andamento: Editar',T,T.ed&&!T.inf&&T.lk.includes('Detalhes'));
  await ck(p,'#sheet [data-a="editar"]');await W(p,500);R(t+'admin nao resp: pergunta presente (item 121)',0,await has(p,'#sheet [data-ccl]'));
  await typ(p,'#ed-aconteceu','Vazamento no cilindro');await ck(p,'#sheet .sh-head .hd-pri');await W(p,800);let va=await V(p,'o301');R(t+'admin edita OS em andamento de outro',va.aconteceu,va.aconteceu==='Vazamento no cilindro'&&va.sit==='aberta');
  await p.evaluate(()=>__T().openOS('o302'));await W(p,500);T=await topo(p);R(t+'admin concluida: Informe + Editar, Detalhes',T,T.inf&&T.ed&&T.lk.includes('Detalhes'));
  await ck(p,'#sheet [data-a="editar"]');await W(p,500);await typ(p,'#ed-hor','2001');await ck(p,'#sheet .sh-head .hd-pri');await W(p,800);va=await V(p,'o302');
  let E2=await evs(p,'o302');R(t+'admin concluida: edicao direta (sem reabrir)',E2.map(e=>e.tipo),!E2.some(e=>e.tipo==='reabrir')&&va.sit==='fechada');
  await p.evaluate(()=>__T().openOS('o304'));await W(p,400);await ck(p,'#sheet [data-a="editar"]');await W(p,500);R(t+'preventiva registrada: tipo travado na edicao',0,!(await p.evaluate(()=>/Tipo de servico|Corretiva/.test(document.querySelector('#oed').innerText))));
  // 7) Ver o app como (Douglas)
  await p.evaluate(()=>{__T().S.osComo={uid:'mec-1',nome:'Douglas'};document.body.classList.add('mec')});await p.evaluate(()=>__T().openOS('o304'));await W(p,500);T=await topo(p);R(t+'Ver o app como: mesmos botoes',T,T.inf&&T.ed&&T.big===0);
  const c0=(await V(p,'o304')).concTs;await ck(p,'#sheet [data-a="editar"]');await W(p,500);await typ(p,'#ed-feito','Troca de oleos e filtros');await ck(p,'#sheet .sh-head .hd-pri');await W(p,800);
  await p.evaluate(()=>{__T().S.osComo=null;document.body.classList.remove('mec')});const v7=await V(p,'o304');R(t+'Ver o app como: gravou de verdade, segue concluida',{f:v7.feito,s:v7.sit},v7.feito==='Troca de oleos e filtros'&&v7.sit==='fechada'&&v7.concTs===c0);
  await p.context().close()}
console.log('\nerros de pagina:',errs.length?errs:'nenhum');console.log(`\n${nok} ok, ${nfa} falhas`);await b.close()})();
