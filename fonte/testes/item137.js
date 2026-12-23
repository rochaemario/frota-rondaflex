// Itens 137 (horimetro confere ao salvar a OS) e 138 (admin troca o equipamento no Editar OS).
// Uso: node item137.js [frota.html]
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');
html=html.replace('const OS_ON=true;','window.__T=()=>({S,formOS,formOSEdit,osDraftNovo,osById,openOS,osParaTroca,eqById,osParado,today});const OS_ON=true;');
const iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const HOJE=iso(new Date()),D=n=>iso(new Date(Date.now()-n*864e5));
const EQ=(codigo,tipo,h,dt,x)=>({codigo,tipo,status:'ativo',intervaloPrev:500,horimetro:h,horimetroData:dt,itens:[],...(x||{})});
const OLD=Date.now()-3*864e5;
const seed={'equipamentos/EH-07':EQ('EH-07','Escavadeira hidraulica',1000,D(3)),
 'equipamentos/EH-05':EQ('EH-05','Escavadeira hidraulica',5000,D(3),{itens:[{pid:'p5',estoqueId:'FIL',desc:'Filtro',tipo:'filtro',qtd:1,ivSel:500}]}),
 'equipamentos/EH-08':EQ('EH-08','Escavadeira hidraulica',50,D(2)),
 'equipamentos/EH-99':EQ('EH-99','Escavadeira hidraulica','',''),
 'equipamentos/VL-01':EQ('VL-01','Veiculo leve',100,D(3)),
 'equipamentos/RHD-01':EQ('RHD-01','Rompedor hidraulico','',''),
 'trocas/hm8':{tipo:'hmtroca',equipId:'EH-08',data:D(2),horimetro:50,antigo:1000,delta:-950,ts:OLD,itens:[]},
 'estoque/FIL':{ref:'P550148',alm:'FIL-0010',desc:'Filtro do oleo',marca:'Donaldson',tipo:'filtro',un:'un',minimo:0,qtd:5},
 'config/equivalencias':{pares:[]},
 'os/oA':{num:301,o:{tipo:'cor',eq:'EH-07',por:'mec-1',porNome:'Douglas',ts:OLD,data:D(1),hor:'1010',aconteceu:'Vazamento',concl:false,feito:'',estado:'',pecas:[],fotos:[],resp:[],vinc:''}},
 'os/oE':{num:306,o:{tipo:'cor',eq:'EH-07',por:'mec-1',porNome:'Douglas',ts:OLD,data:D(1),hor:'1010',aconteceu:'Ruido',concl:false,feito:'',estado:'parado',pecas:[],fotos:[],resp:[],vinc:''}},
 'os/oB':{num:302,o:{tipo:'prev',eq:'EH-07',por:'mec-1',porNome:'Douglas',ts:OLD,data:D(1),hor:'5010',aconteceu:'Preventiva',concl:true,feito:'Troca',estado:'operando',pecas:[{k:'est',id:'FIL',nome:'Filtro do oleo',cod:'FIL-0010',un:'un',qtd:1}],fotos:[],resp:[],vinc:'',hmChk:1}},
 'os/oR':{num:303,o:{tipo:'prev',eq:'EH-07',por:'mec-1',porNome:'Douglas',ts:OLD,data:D(2),hor:'990',aconteceu:'Prev',concl:true,feito:'x',estado:'operando',pecas:[],fotos:[],resp:[],vinc:''}},
 'trocas/rg':{tipo:'preventiva',equipId:'EH-07',os:'oR',data:D(2),horimetro:990,itens:[],ts:OLD},
 'os/oC':{num:304,o:{tipo:'cor',eq:'EH-07',por:'mec-1',porNome:'Douglas',ts:OLD,data:D(2),hor:'995',aconteceu:'Corr',concl:true,feito:'x',estado:'operando',pecas:[{k:'est',id:'FIL',nome:'Filtro do oleo',cod:'FIL-0010',un:'un',qtd:1}],fotos:[],resp:[],vinc:''}},
 'ose/c1':{os:'oC',tipo:'conf',pk:'oC:0',acao:'ok',estoqueId:'FIL',qtd:1,nome:'Filtro',por:'adm',adm:true,ts:OLD+1000},
 'os/oV':{num:305,o:{tipo:'cor',eq:'EH-07',por:'mec-1',porNome:'Douglas',ts:OLD,data:D(2),hor:'996',aconteceu:'Vinc',concl:false,feito:'',estado:'',pecas:[],fotos:[],resp:[],vinc:'oA'}},
 'config/mecanicos':{lista:[{uid:'mec-1',nome:'Douglas',funcao:'Mecanico',mat:'101',ativo:true}]}};
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
const ADM={uid:'adm',papel:'admin',nome:'Mario'},MEC={uid:'mec-1',papel:'mecanico',nome:'Douglas'},EDI={uid:'ed',papel:'editor',nome:'Gabriel'};
let nok=0,nfa=0;const R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(78),JSON.stringify(v))};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const abre=async(eu,w)=>{const ctx=await b.newContext({viewport:{width:w||390,height:844},deviceScaleFactor:2,hasTouch:true});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(eu)}));await p.goto('http://app.test/');await p.waitForTimeout(1500);return p};
const W=(p,ms)=>p.waitForTimeout(ms||300);const ck=(p,s)=>p.evaluate(s=>{const x=document.querySelector(s);if(!x)return false;x.click();return true},s);
const col=(p,c)=>p.evaluate(async c=>(await window.__db.collection(c).get()).docs.map(d=>({id:d.id,...d.data()})),c);
const nova=(p,eq,hor,dia,outra,tipo)=>p.evaluate(([eq,hor,dia,outra,tipo])=>{const T=__T();T.S.osDraft={...T.osDraftNovo(eq),tipo:tipo||'cor',hor,dia:dia||'hoje',outra:outra||'',aconteceu:'Teste 137 '+eq+' '+hor,concl:false};T.formOS()},[eq,hor,dia,outra,tipo]);
const aviso=p=>p.evaluate(()=>{const b=document.querySelector('#sheet #hm137');if(!b)return null;const r=b.getBoundingClientRect();return {t:b.textContent.trim(),vis:r.height>0,dentro:r.left>=0&&r.right<=innerWidth}});
const salva=async p=>{await ck(p,'#sheet .hd-pri');await W(p,900)};
const acha=async(p,txt)=>(await col(p,'os')).find(x=>x.o&&x.o.aconteceu===txt.trim());
const lat=p=>p.evaluate(()=>{const s=document.querySelector('#sheet .sh-body');return s?s.scrollWidth>s.clientWidth+1:false});
for(const w of [390,360]){const t=w+'px ';
 for(const [eu,qm] of [[ADM,'app'],[MEC,'mini app']]){const k=t+qm+': ';const p=await abre(eu,w);
  // caso 1: menor que a ultima leitura
  await nova(p,'EH-07','900');await W(p,500);await salva(p);let a=await aviso(p);
  R(k+'menor que a ultima leitura: aviso amarelo com a TAG',a,!!a&&a.vis&&/O horimetro nao confere com a EH-07\. Confira o equipamento e o horimetro\./.test(a.t));
  R(k+'aviso nao informa a ultima leitura',a&&a.t,!!a&&!/1\.?000/.test(a.t));
  R(k+'nada salvo ainda',null,!(await acha(p,'Teste 137 EH-07 900')));
  await ck(p,'#sheet [data-hmr]');await W(p);let st=await p.evaluate(()=>({b:!!document.querySelector('#sheet #hm137'),h:document.querySelector('#sheet #of-hor').value}));
  R(k+'Revisar fecha o aviso e nada se perde',st,!st.b&&st.h==='900');
  await salva(p);await W(p);await ck(p,'#sheet [data-hms]');await W(p,1200);let os=await acha(p,'Teste 137 EH-07 900');
  R(k+'Salvar assim grava a OS com a marca',os&&os.o.hmChk,!!os&&os.o.hmChk===1);
  // caso 2: subiu mais de 24 h por dia
  await nova(p,'EH-07','1200');await W(p,500);await salva(p);a=await aviso(p);R(k+'subiu mais de 24 h por dia: aviso',!!a,!!a);
  // mudar o horimetro esconde o aviso; valor que confere salva sem marca
  await p.fill('#sheet #of-hor','1050');await W(p,150);R(k+'mudar o horimetro tira o aviso',await aviso(p),!(await aviso(p)));
  await salva(p);os=await acha(p,'Teste 137 EH-07 1200');R(k+'horimetro que confere salva sem aviso e sem marca',os&&os.o,!!os&&!os.o.hmChk&&os.o.hor==='1050');
  // caso 3: maior que leitura de data mais nova (outra data)
  await nova(p,'EH-07','1100','outra',D(5));await W(p,500);await salva(p);R(k+'maior que leitura mais nova (outra data): aviso',!!(await aviso(p)),!!(await aviso(p)));
  // ontem que confere
  await nova(p,'EH-07','1010','ontem');await W(p,500);await salva(p);R(k+'ontem que confere: salva direto',null,!!(await acha(p,'Teste 137 EH-07 1010')));
  // troca de relogio: leitura antiga do relogio velho antes da troca
  await nova(p,'EH-08','990','outra',D(4));await W(p,500);await salva(p);R(k+'troca de relogio: sem aviso',null,!(await aviso(p))&&!!(await acha(p,'Teste 137 EH-08 990')));
  // sem leitura, veiculo leve, implemento
  await nova(p,'EH-99','12345');await W(p,500);await salva(p);R(k+'sem leitura anterior: sem aviso',null,!!(await acha(p,'Teste 137 EH-99 12345')));
  await nova(p,'VL-01','1000');await W(p,500);await salva(p);R(k+'veiculo leve com salto: sem aviso',null,!!(await acha(p,'Teste 137 VL-01 1000')));
  await nova(p,'RHD-01','');await W(p,500);await salva(p);R(k+'implemento: sem horimetro e sem aviso',null,!!(await acha(p,'Teste 137 RHD-01 ')));
  // preventiva concluida tambem confere; trocar equipamento na Nova OS confere de novo
  await p.evaluate(()=>{const T=__T();T.S.osDraft={...T.osDraftNovo('EH-07'),tipo:'prev',hor:'5010',aconteceu:'Teste 137 prev',concl:true,feito:'Troca',estado:'operando'};T.formOS()});await W(p,500);
  await salva(p);R(k+'preventiva: aviso',!!(await aviso(p)),!!(await aviso(p)));
  if(w===390){await p.screenshot({path:`/tmp/i137_${qm.replace(' ','')}.png`})}
  R(k+'sem rolagem lateral com o aviso',null,!(await lat(p)));
  await ck(p,'#sheet [data-troca]');await W(p,400);await p.evaluate(()=>{const x=document.querySelector('[data-eqp="EH-05"]');x&&x.click()});await W(p,500);
  R(k+'trocou para a maquina certa: aviso some',null,!(await aviso(p)));await salva(p);const tz=await p.evaluate(()=>{const t=document.querySelector('.toast');return t&&t.textContent});os=(await col(p,'os')).find(x=>x.o&&x.o.tipo==='prev'&&x.o.hor==='5010');if(!os)console.log('toast:',tz,await aviso(p));
  R(k+'salva na maquina certa sem marca',os&&os.o.eq,!!os&&os.o.eq==='EH-05'&&!os.o.hmChk);
  await p.context().close()}
 // marca "Conferir horimetro": so admin
 for(const [eu,nm,esp] of [[ADM,'admin',true],[EDI,'editor',false],[MEC,'mecanico',false]]){const p=await abre(eu,w);
  await p.evaluate(()=>__T().openOS('oB'));await W(p,600);const m=await p.evaluate(()=>!!document.querySelector('#sheet .os-hmc'));R(t+nm+': "Conferir horimetro" '+(esp?'aparece':'nao aparece'),m,m===esp);await p.context().close()}
 // Editar OS (admin)
 {const p=await abre(ADM,w);const k=t+'Editar OS (admin): ';
  await p.evaluate(()=>{__T().S.osEd=null;__T().formOSEdit('oA')});await W(p,600);
  let g=await p.evaluate(()=>({tr:!!document.querySelector('#sheet [data-troca]'),eq:(document.querySelector('#sheet .os-eq b')||{}).textContent}));R(k+'linha do equipamento com Trocar',g,g.tr&&g.eq==='EH-07');
  await p.fill('#sheet #ed-aconteceu','Vazamento grande');await salva(p);let v=await p.evaluate(()=>__T().osById('oA'));
  R(k+'so texto mudou: sem conferir horimetro',v.aconteceu,v.aconteceu==='Vazamento grande');
  // trocar para EH-05: 1010 nao confere -> aviso na hora
  await p.evaluate(()=>{__T().S.osEd=null;__T().formOSEdit('oE')});await W(p,600);await ck(p,'#sheet [data-troca]');await W(p,400);
  await p.evaluate(()=>{const x=document.querySelector('[data-eqp="EH-05"]');x&&x.click()});await W(p,600);let a=await aviso(p);
  R(k+'trocou para EH-05: aviso na hora, com a TAG nova',a&&a.t,!!a&&/EH-05/.test(a.t));
  g=await p.evaluate(()=>({eq:document.querySelector('#sheet .os-eq b').textContent,h:document.querySelector('#sheet #ed-hor').value}));R(k+'horimetro continua no campo',g,g.eq==='EH-05'&&g.h==='1010');
  v=await p.evaluate(()=>__T().osById('oE').eq);R(k+'nada muda antes do Salvar',v,v==='EH-07');
  if(w===390)await p.screenshot({path:'/tmp/i138_trocar.png'});
  await ck(p,'#sheet [data-hms]');await W(p,1200);v=await p.evaluate(()=>{const v=__T().osById('oE');return {eq:v.eq,hm:v.hmChk,h:v.hist.filter(x=>/equipamento/.test(x.txt)).map(x=>x.txt+' · '+x.d)}});
  R(k+'Salvar assim: equipamento trocado e historico',v,v.eq==='EH-05'&&v.hm===1&&v.h.some(x=>/Editou equipamento · EH-07 → EH-05/.test(x)));
  g=await p.evaluate(()=>({p7:!!__T().osParado('EH-07'),p5:!!__T().osParado('EH-05')}));R(k+'Parado passa para a maquina certa',g,!g.p7&&g.p5);
  await p.evaluate(()=>__T().openOS('oE'));await W(p,500);g=await p.evaluate(()=>({eq:(document.querySelector('#sheet .os-we b')||document.querySelector('#sheet .os-eq b')||{}).textContent,m:!!document.querySelector('#sheet .os-hmc')}));
  R(k+'tela da OS mostra o equipamento certo e a marca',g,g.eq==='EH-05'&&g.m);
  // corrigir o horimetro: marca some
  await p.evaluate(()=>{__T().S.osEd=null;__T().formOSEdit('oE')});await W(p,600);await p.fill('#sheet #ed-hor','5020');await salva(p);
  v=await p.evaluate(()=>__T().osById('oE').hmChk);R(k+'horimetro corrigido: marca some',v,v===0);
  // OS de preventiva concluida (hmChk) trocada para a maquina certa: confere e tira a marca; Registrar usa o plano da maquina certa
  await p.evaluate(()=>{__T().S.osEd=null;__T().formOSEdit('oB')});await W(p,600);await ck(p,'#sheet [data-troca]');await W(p,400);
  const imp=await p.evaluate(()=>[...document.querySelectorAll('[data-eqp]')].map(x=>x.dataset.eqp));R(k+'preventiva: lista sem implementos',imp,!imp.includes('RHD-01')&&imp.includes('EH-05'));
  await p.evaluate(()=>{const x=document.querySelector('[data-eqp="EH-05"]');x&&x.click()});await W(p,600);R(k+'5010 confere com a EH-05: sem aviso',null,!(await aviso(p)));
  await salva(p);v=await p.evaluate(()=>{const T=__T(),v=T.osById('oB'),r=T.osParaTroca(v,T.eqById(v.eq));return {eq:v.eq,hm:v.hmChk,reg:r.eq,chk:r.chk.map(c=>c[0])}});
  R(k+'preventiva na maquina certa; Registrar liga ao plano dela',v,v.eq==='EH-05'&&v.hm===0&&v.reg==='EH-05'&&v.chk.includes('p5'));
  // bloqueios
  for(const [id,msg] of [['oR','OS ja registrada'],['oC','Peca ja conferida'],['oV','OS vinculada'],['oA','OS vinculada']]){
   await p.evaluate(id=>{__T().S.osEd=null;__T().formOSEdit(id)},id);await W(p,500);await ck(p,'#sheet [data-troca]');await W(p,250);
   const tx=await p.evaluate(()=>{const t=document.querySelector('.toast');return {t:t&&t.textContent,m:!!document.querySelector('#te-l')}});R(k+'bloqueio '+id+': '+msg,tx,!!tx.t&&tx.t.includes(msg)&&!tx.m)}
  // cancelar no meio: nada muda
  await p.evaluate(()=>{__T().S.osEd=null;__T().formOSEdit('oC')});await W(p,400);
  R(k+'sem rolagem lateral',null,!(await lat(p)));await p.context().close()}
 // mecanico ve o equipamento, sem Trocar
 {const p=await abre(MEC,w);await p.evaluate(()=>{__T().S.osEd=null;__T().formOSEdit('oV')});await W(p,600);
  const g=await p.evaluate(()=>({eq:!!document.querySelector('#sheet .os-eq b'),tr:!!document.querySelector('#sheet [data-troca]')}));R(t+'mecanico no Editar OS: ve o equipamento, sem Trocar',g,g.eq&&!g.tr);await p.context().close()}}
R('Sem erros na pagina',errs,errs.length===0);console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})();
