// Itens 129 e 130 (visual da v508 numa linha so, × no canto): OS com × de excluir e quantidade digitavel em toda linha de peca (Nova, Concluir e Editar OS, adendo, app e mini app, Peca sem cadastro).
// Uso: node item129.js [frota.html]
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');
html=html.replace('const OS_ON=true;','window.__T=()=>({S,formOS,formOSEdit,formOSAdendo,osDraftNovo,osById,openOS});const OS_ON=true;');
const OLD=new Date('2026-12-15T10:00').getTime();
const S_=(ref,alm,desc,tipo,un,qtd)=>({ref,alm,desc,marca:'Mobil Delvac',tipo,un,minimo:0,qtd});
const pc=(id,nome,cod,un,q,x)=>({k:'est',id,nome,cod,un,qtd:q,...(x||{})});
const seed={'equipamentos/MT-01':{codigo:'MT-01',tipo:'Motoniveladora',status:'ativo',intervaloPrev:500,horimetro:2000,horimetroData:'2026-12-15',itens:[]},
 'estoque/W30':S_('10W30','LUB-0011','Oleo 10W30','oleo','L',200),'estoque/FIL':S_('P550148','FIL-0010','Filtro do oleo do motor lado direito','filtro','un',5),
 'config/equivalencias':{pares:[]},
 'os/o280':{num:280,o:{tipo:'cor',eq:'MT-01',hor:'2000',por:'mec-1',porNome:'Douglas',ts:OLD,data:'2026-12-15',fotos:[],resp:[],vinc:'',estado:'',concl:false,aconteceu:'Vazamento',feito:'',
   pecas:[pc('FIL','Filtro do oleo do motor lado direito','FIL-0010','un',2),pc('W30','Oleo 10W30','LUB-0011','L',12,{cmp:[{c:'Transmissao',q:12}]})]}},
 'config/mecanicos':{lista:[{uid:'mec-1',nome:'Douglas',funcao:'Mecanico',mat:'101',ativo:true}]}};
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
const ADM={uid:'adm',papel:'admin',nome:'Mario'},MEC={uid:'mec-1',papel:'mecanico',nome:'Douglas'};
let nok=0,nfa=0;const R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(72),JSON.stringify(v))};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const abre=async(eu,w)=>{const ctx=await b.newContext({viewport:{width:w||390,height:844},deviceScaleFactor:2,hasTouch:true});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(eu)}));await p.goto('http://app.test/');await p.waitForTimeout(1500);return p};
const W=(p,ms)=>p.waitForTimeout(ms||300);const ck=(p,s)=>p.evaluate(s=>{const x=document.querySelector(s);if(!x)return false;x.click();return true},s);
const col=(p,c)=>p.evaluate(async c=>(await window.__db.collection(c).get()).docs.map(d=>({id:d.id,...d.data()})),c);
const draft=pecas=>p=>p.evaluate(pecas=>{const T=__T();T.S.osDraft={...T.osDraftNovo('MT-01'),tipo:'cor',hor:'2010',aconteceu:'Teste 129',concl:true,feito:'Troca',estado:'operando',pecas};T.formOS()},pecas);
const linhas=p=>p.evaluate(()=>[...document.querySelectorAll('#sheet .os-pc.q129r')].map(r=>{const i=r.querySelector('[data-pqi]'),m=r.querySelector('[data-pq$=":-1"]');return {v:i?i.value:null,im:i?i.inputMode:null,menos:m?m.disabled:null,x:!!r.querySelector('[data-prm]'),tot:(r.querySelector('.cmp6-t')||{}).textContent||null}}));
// enquadramento: nada sai da linha, × dentro do cartao, nome sem cortar a marca
const enq=p=>p.evaluate(()=>{const out=[];document.querySelectorAll('#sheet .os-pc.q129r').forEach((r,k)=>{const R=r.getBoundingClientRect();r.querySelectorAll('.os-qb,.os-qi,.t').forEach(e=>{const E=e.getBoundingClientRect();if(E.left<R.left-0.5||E.right>R.right+0.5||E.top<R.top-0.5||E.bottom>R.bottom+0.5)out.push(k+':'+e.className)});
  const x=r.querySelector('.x129'),q=r.querySelector('.q129,.cmp6-t'),t=r.querySelector('.t');if(x&&t){const X=x.getBoundingClientRect(),T=t.getBoundingClientRect();if(X.left<T.right-0.5&&X.top<T.bottom-0.5&&X.bottom>T.top)out.push(k+':x sobre o nome')}
  if(x&&q){const X=x.getBoundingClientRect(),Q=q.getBoundingClientRect();if(X.left<Q.right-0.5&&X.right>Q.left+0.5&&X.top<Q.bottom-0.5&&X.bottom>Q.top+0.5)out.push(k+':x sobre a quantidade')}
  if(x&&x.getBoundingClientRect().width>34)out.push(k+':x grande');if(x){const X=x.getBoundingClientRect();if(X.right>innerWidth-1||X.top>R.top+4||X.right<R.right-4)out.push(k+':x fora do canto')}
  if(q&&t&&!r.classList.contains('cmp6p')){const Q=q.getBoundingClientRect(),T=t.getBoundingClientRect();if(Q.top>T.top+40)out.push(k+':quantidade fora da linha do nome')}});const sb=document.querySelector('#sheet .sh-body');if(sb&&sb.scrollWidth>sb.clientWidth+1)out.push('rolagem lateral');return out});
for(const w of [390,360]){const t=w+'px ';
 for(const [eu,qm] of [[ADM,'app'],[MEC,'mini app']]){const k=t+qm+': ';let p=await abre(eu,w);
  await draft([pc('W30','Oleo 10W30','LUB-0011','L',1),pc('FIL','Filtro do oleo do motor lado direito','FIL-0010','un',1)])(p);await W(p,600);
  let L=await linhas(p);R(k+'Nova OS: as 2 linhas com numero digitavel e ×',L,L.length===2&&L.every(x=>x.v==='1'&&x.x));
  R(k+'teclado: oleo (L) decimal, filtro (un) numerico',L.map(x=>x.im),L[0].im==='decimal'&&L[1].im==='numeric');
  R(k+'− parado no 1',L.map(x=>x.menos),L.every(x=>x.menos===true));
  await ck(p,'#sheet [data-pq="1:-1"]');await W(p);L=await linhas(p);R(k+'tocar − no 1 nao tira a linha',L.length,L.length===2&&L[1].v==='1');
  // caso 52 L digitado (tocar no numero seleciona; digitar troca)
  await p.tap('#sheet [data-pqi="0"]');await W(p,150);const sel=await p.evaluate(()=>{const i=document.querySelector('#sheet [data-pqi="0"]');return document.activeElement===i&&window.getSelection().toString()!==null&&(i.selectionStart===null||i.selectionEnd-i.selectionStart===i.value.length)});
  R(k+'tocar no numero abre o campo com o valor selecionado',sel,sel);
  await p.keyboard.type('52');await p.tap('#sheet [data-pq="1:1"]');await W(p,400);L=await linhas(p);
  R(k+'52 L digitado fica; + do filtro continua de 1 em 1',L.map(x=>x.v),L[0].v==='52'&&L[1].v==='2'&&L[1].menos===false);
  await p.fill('#sheet [data-pqi="0"]','2.5');await p.evaluate(()=>document.querySelector('#sheet [data-pqi="0"]').blur());await W(p);
  await p.fill('#sheet [data-pqi="1"]','3.7');await p.evaluate(()=>document.querySelector('#sheet [data-pqi="1"]').blur());await W(p);
  let dd=await p.evaluate(()=>__T().S.osDraft.pecas.map(x=>x.qtd));R(k+'litro aceita 2,5; unidade vira inteiro (3,7 -> 3)',dd,dd[0]===2.5&&dd[1]===3);
  await p.fill('#sheet [data-pqi="1"]','0');await p.evaluate(()=>document.querySelector('#sheet [data-pqi="1"]').blur());await W(p);
  dd=await p.evaluate(()=>[__T().S.osDraft.pecas[1].qtd,document.querySelector('#sheet [data-pqi="1"]').value]);R(k+'digitar 0 vira 1 (minimo 1, sem tirar)',dd,dd[0]===1&&dd[1]==='1');
  await ck(p,'#sheet [data-pq="0:1"]');await W(p);dd=await p.evaluate(()=>__T().S.osDraft.pecas[0].qtd);R(k+'+ no 2,5 vai a 3,5',dd,dd===3.5);
  await p.fill('#sheet [data-pqi="0"]','52');await p.evaluate(()=>document.querySelector('#sheet [data-pqi="0"]').dispatchEvent(new Event('input',{bubbles:true})));
  let E=await enq(p);R(k+'enquadramento das linhas',E,E.length===0);
  await p.screenshot({path:`/tmp/i129_${qm.replace(' ','')}_${w}.png`});
  // × tira a linha
  await ck(p,'#sheet [data-prm="1"]');await W(p);L=await linhas(p);R(k+'× tira a linha nova',L,L.length===1&&L[0].v==='52');
  // Peca sem cadastro: quantidade digitavel
  await ck(p,'#sheet [data-psc]');await W(p,400);await p.fill('#sc-n','abracadeira do mangote');await p.tap('#sc-q');await p.keyboard.type('4');
  const scm=await p.evaluate(()=>document.querySelector('[data-q="-1"]').disabled);await ck(p,'#sc-ok');await W(p,400);
  dd=await p.evaluate(()=>__T().S.osDraft.pecas.map(x=>[x.k,x.qtd]));R(k+'Peca sem cadastro: 4 digitado entra com 4',{dd,scm},dd.length===2&&dd[1][0]==='sc'&&dd[1][1]===4&&scm===false);
  E=await enq(p);R(k+'enquadramento com peca sem cadastro (foto)',E,E.length===0);
  if(w===390&&qm==='app'){await ck(p,'#sheet .hd-pri');await W(p,1200);const os=(await col(p,'os')).find(x=>x.o&&x.o.aconteceu==='Teste 129');
    R(k+'OS salva com 52 L digitado e a sem cadastro com 4',os&&os.o.pecas.map(x=>x.qtd),!!os&&os.o.pecas.length===2&&os.o.pecas[0].qtd===52&&os.o.pecas[1].qtd===4)}
  await p.context().close()}
 // Concluir (OS em andamento do mecanico) e Editar OS (linha gravada x linha nova, oleo dividido)
 {let p=await abre(MEC,w);const k=t+'mini app: ';
  await p.evaluate(()=>{__T().S.osDraft=null;__T().formOSEdit('o280')});await W(p,700);
  const g=await p.evaluate(()=>({rpk:document.querySelectorAll('#sheet [data-rpk]').length,ce:!!document.querySelector('#sheet [data-cedit]')}));R(k+'Editar OS: linha gravada com × (o oleo vira linha editavel, item 109)',g,g.rpk===1&&!g.ce);
  await ck(p,'#sheet [data-pest]');await W(p,500);await p.evaluate(()=>{const b=document.querySelector('[data-st="FIL"]');b&&b.click()});await W(p,500);
  let L=await linhas(p);R(k+'Editar OS: mesmo filtro vira uma linha so com a soma (2+1), digitavel',L,L.length===2&&L[0].v==='12'&&L[1].v==='3'&&L[1].x);
  await p.fill('#sheet [data-pqi="1"]','5');await p.evaluate(()=>document.querySelector('#sheet [data-pqi="1"]').blur());await W(p);
  let E=await enq(p);R(k+'Editar OS: enquadramento',E,E.length===0);await p.screenshot({path:`/tmp/i129_editar_${w}.png`});
  await ck(p,'#sheet .hd-pri');await W(p,1200);const v=await p.evaluate(()=>__T().osById('o280').pecas.map(x=>[x.id,x.qtd]));
  R(k+'Editar OS salvo: filtro 5, oleo dividido igual',v,v.some(x=>x[0]==='FIL'&&x[1]===5)&&v.some(x=>x[0]==='W30'&&x[1]===12)&&v.filter(x=>x[0]==='FIL').length===1);
  await p.context().close()}
 {let p=await abre(ADM,w);const k=t+'app: ';
  await p.evaluate(()=>{__T().S.osDraft=null;__T().formOSEdit('o280')});await W(p,700);
  let L=await linhas(p);R(k+'Editar OS: oleo dividido vira linha por compartimento, digitavel, com × (item 109)',L,L.length===1&&L[0].v==='12'&&L[0].x);
  let E=await enq(p);R(k+'Editar OS (compartimentos): enquadramento',E,E.length===0);await p.screenshot({path:`/tmp/i129_cmp_${w}.png`});
  // adendo
  await p.evaluate(()=>{const T=__T();T.S.osDraft={modo:'adendo',osId:'o280',obs:'',corr:[],pecas:[{k:'est',id:'FIL',nome:'Filtro',cod:'FIL-0010',un:'un',qtd:1}],fotos:[]};T.formOSAdendo()});await W(p,600);
  L=await linhas(p);R(k+'Adendo: linha com numero digitavel e ×',L,L.length===1&&L[0].v==='1'&&L[0].x);
  await p.context().close()}}
R('Sem erros na pagina',errs,errs.length===0);console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})();
