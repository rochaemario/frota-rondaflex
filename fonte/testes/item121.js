// Item 121: qualquer mecanico da andamento na OS em andamento (entra nos responsaveis); concluida liberada so quem abriu e admin; parada todo mecanico; reabrir pelo Editar.
// Uso: node item121.js [frota.html]
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8').replace('const OS_ON=true;','window.__T=()=>({S,formOSEdit,openOS,osById,osEvento,osEdApos});const OS_ON=true;');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');
const OLD=new Date('2026-12-20T10:00').getTime();
const os=(num,o)=>({num,o:{tipo:'cor',eq:'MT-01',hor:'2000',ts:OLD,data:'2026-12-20',fotos:[],resp:[],vinc:'',estado:'',concl:false,aconteceu:'Vazamento',feito:'',pecas:[],por:'mec-1',porNome:'Ana',...o}});
const seed={'equipamentos/MT-01':{codigo:'MT-01',tipo:'Motoniveladora',status:'ativo',intervaloPrev:500,horimetro:2000,horimetroData:'2026-12-20',itens:[]},'config/equivalencias':{pares:[]},
 'os/o401':os(401,{}),'os/o402':os(402,{concl:true,feito:'Troca',estado:'operando'}),'os/o403':os(403,{concl:true,feito:'Paliativo',estado:'parado'}),
 'os/o404':os(404,{tipo:'prev',concl:true,feito:'Troca de oleos',estado:'operando',aconteceu:'Preventiva'}),
 'trocas/t1':{os:'o404',equipId:'MT-01',tipo:'preventiva',data:'2026-12-20',horimetro:2000,itens:[],regTs:OLD+5000},
 'config/mecanicos':{lista:[{uid:'mec-1',nome:'Ana',funcao:'Mecanico',mat:'1',ativo:true},{uid:'mec-2',nome:'Bruno',funcao:'Mecanico',mat:'2',ativo:true},{uid:'mec-3',nome:'Caio',funcao:'Mecanico',mat:'3',ativo:true},{uid:'mec-4',nome:'Davi',funcao:'Mecanico',mat:'4',ativo:false}]}};
const page=(eu)=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
const M=(uid,nome)=>({uid,papel:'mecanico',nome}),A=M('mec-1','Ana'),B=M('mec-2','Bruno'),C=M('mec-3','Caio'),D=M('mec-4','Davi'),ADM={uid:'adm',papel:'admin',nome:'Mario'},ED={uid:'ed1',papel:'editor',nome:'Gabriel'};
let nok=0,nfa=0;const R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(74),JSON.stringify(v))};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
 for(const w of [390,360]){const t=w+'px ';const ctx=await b.newContext({viewport:{width:w,height:844},deviceScaleFactor:2});let eu=ADM;
  await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(eu)}));const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  // troca de usuario sem perder o banco: muda __frotaEu e o S.osComo nao e usado; reabre a pagina mantendo o banco em sessionStorage
  const W=ms=>p.waitForTimeout(ms||350);
  await p.goto('http://app.test/');await W(1500);
  const como=async u=>{await p.evaluate(u=>{window.__frotaEu=u;const T=__T();if(T.S.eu)T.S.eu=u},u);};
  const ed=id=>p.evaluate(id=>!!(document.querySelector('#sheet .os110-e')),id);
  const abre=async(u,id)=>{await p.evaluate(([u,id])=>{const T=__T();T.S.osComo=u.papel==='mecanico'?{uid:u.uid,nome:u.nome}:null;document.body.classList.toggle('mec',u.papel==='mecanico');T.S.osEd=null;T.openOS(id)},[u,id]);await W(450)};
  const V=id=>p.evaluate(id=>{const v=__T().osById(id);return {sit:v.sit,concTs:v.concTs,concPor:v.concPor,feito:v.feito,aconteceu:v.aconteceu,resp:v.resp.slice(),hist:v.hist.map(h=>h.txt+'/'+h.nome)}},id);
  const typ=(s,v)=>p.evaluate(([s,v])=>{const x=document.querySelector(s);x.value=v;x.dispatchEvent(new Event('input',{bubbles:true}))},[s,v]);
  const ck=s=>p.evaluate(s=>{const x=document.querySelector(s);if(x)x.click();return !!x},s);
  const q=()=>p.evaluate(()=>({tem:!!document.querySelector('#sheet [data-ccl]'),on:(document.querySelector('#sheet [data-ccl].on')||{}).textContent}));
  const salva=async()=>{await ck('#sheet .sh-head .hd-pri');await W(800)};
  // admin entra como admin: osComo so funciona com EU admin; o fakedb usa __frotaEu admin
  await como(ADM);await p.reload();await W(1500);
  // 1) B da andamento na OS de A, deixa aberta
  await abre(B,'o401');R(t+'em andamento: B (nao responsavel) ve Editar',0,await ed());
  R(t+'sem o aviso "Voce nao e responsavel"',0,!(await p.evaluate(()=>/Voce nao e responsavel/.test(document.querySelector('#sheet').innerText))));
  await ck('#sheet [data-a="editar"]');await W(500);let Q=await q();R(t+'pergunta comeca em Nao',Q,Q.tem&&Q.on==='Nao, deixar aberta');
  await typ('#ed-feito','Bruno trocou a mangueira');await salva();let v=await V('o401');
  R(t+'B salvou: segue aberta, B entrou nos responsaveis, A continua',{sit:v.sit,resp:v.resp},v.sit==='aberta'&&v.resp[0]==='mec-1'&&v.resp.includes('mec-2'));
  R(t+'historico: Entrou na OS e Editou, com o nome',v.hist.slice(-2),v.hist.some(h=>h==='Entrou na OS/Bruno')&&v.hist.some(h=>/^Editou o que foi feito\/Bruno/.test(h)));
  // 2) C conclui
  await abre(C,'o401');await ck('#sheet [data-a="editar"]');await W(500);await ck('#sheet [data-ccl="1"]');await W();await ck('#sheet [data-es="operando"]');await W();await typ('#ed-feito','Bruno trocou a mangueira; Caio testou');await salva();v=await V('o401');
  R(t+'C concluiu (Sim): fechada, C responsavel, concPor C',{sit:v.sit,resp:v.resp,c:v.concPor},v.sit==='fechada'&&v.resp.includes('mec-3')&&v.concPor==='mec-3');
  // 3) inativo
  await abre(D,'o401');R(t+'mecanico inativo: sem Editar',0,!(await ed()));
  // 4) concluida liberada
  await abre(B,'o402');R(t+'concluida liberada: outro mecanico sem Editar',0,!(await ed()));
  await p.evaluate(()=>{__T().S.osEd=null;__T().formOSEdit('o402')});await W(400);R(t+'concluida liberada: formulario recusa outro mecanico',0,!(await p.evaluate(()=>!!document.querySelector('#oed'))));
  await p.evaluate(()=>__T().osEvento('o402','reabrir',{}));await W(400);R(t+'concluida liberada: reabrir do outro mecanico recusado',(await V('o402')).sit,(await V('o402')).sit==='fechada');
  await abre(ADM,'o402');R(t+'concluida liberada: admin ve Editar',0,await ed());
  await abre(A,'o402');R(t+'concluida liberada: quem abriu ve Editar',0,await ed());
  const c0=(await V('o402')).concTs;await ck('#sheet [data-a="editar"]');await W(500);Q=await q();R(t+'concluida: pergunta ja marcada "Sim, ja fiz"',Q,Q.tem&&Q.on==='Sim, ja fiz');
  await typ('#ed-aconteceu','Vazamento no cilindro');await salva();v=await V('o402');R(t+'Sim: segue concluida com a mesma data',{sit:v.sit,a:v.aconteceu},v.sit==='fechada'&&v.concTs===c0&&v.aconteceu==='Vazamento no cilindro');
  // 5) reabrir e concluir de novo
  await abre(A,'o402');await ck('#sheet [data-a="editar"]');await W(500);await ck('#sheet [data-ccl="0"]');await W();await salva();v=await V('o402');
  R(t+'Nao: volta para Em andamento, historico Reabriu com nome',{sit:v.sit,h:v.hist.slice(-1)},v.sit==='aberta'&&v.hist.some(h=>h==='Reabriu a OS/Ana'));
  await W(30);await abre(A,'o402');await ck('#sheet [data-a="editar"]');await W(500);await ck('#sheet [data-ccl="1"]');await W();await ck('#sheet [data-es="operando"]');await W();await salva();v=await V('o402');
  R(t+'concluir de novo: nova data de conclusao',{a:c0,b:v.concTs},v.sit==='fechada'&&v.concTs>c0);
  // 6) concluida parada: todo mecanico
  await abre(B,'o403');R(t+'concluida parada: outro mecanico ve Editar',0,await ed());
  const c3=(await V('o403')).concTs;await ck('#sheet [data-a="editar"]');await W(500);await typ('#ed-feito','Paliativo; Bruno trocou a bomba');await salva();v=await V('o403');
  R(t+'parada: B edita, segue concluida mesma data, B entrou',{sit:v.sit,resp:v.resp},v.sit==='fechada'&&v.concTs===c3&&v.resp.includes('mec-2')&&v.feito==='Paliativo; Bruno trocou a bomba');
  // 8) preventiva registrada reaberta: aviso no Painel
  R(t+'antes: preventiva registrada sem aviso',0,!(await p.evaluate(()=>__T().osEdApos().some(v=>v.id==='o404'))));
  await abre(A,'o404');await ck('#sheet [data-a="editar"]');await W(500);await ck('#sheet [data-ccl="0"]');await W();await salva();
  R(t+'preventiva registrada reaberta: aviso do Painel acende',(await V('o404')).sit,(await V('o404')).sit==='aberta'&&await p.evaluate(()=>__T().osEdApos().some(v=>v.id==='o404')));
  // 9) topo sem estourar
  await abre(B,'o403');const fora=await p.evaluate(()=>{const hd=document.querySelector('#sheet .sh-head');return hd.scrollWidth>hd.clientWidth+1});R(t+'topo sem estourar',fora,!fora);
  if(w===360){await ck('#sheet [data-a="editar"]');await W(500);await p.evaluate(()=>document.querySelector('#sheet [data-ccl]').scrollIntoView({block:'center'}));await W(200);await p.screenshot({path:'/tmp/OS_editar_concluida_360px.png'})}
  await ctx.close()}
 console.log('\nerros de pagina:',errs.length?errs:'nenhum');console.log(`\n${nok} ok, ${nfa} falhas`);await b.close()})();
