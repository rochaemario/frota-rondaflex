// Item 63R (Reprogramar tambem no laranja e fora da ficha). Uso: node item63R.js [frota.html] (le /home/claude/frota.html). SHOTS=<pasta> para prints.
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');
html=html.replace('const OS_ON=true;','window.__T=()=>({S,render,openEq,openPend,formEq,formRegistrar,itemStatus,eqById});const OS_ON=true;');
const it=(pid,desc,iv,uh)=>({pid,desc,tipo:'filtro',espec:'',qtd:1,un:'un',ivSel:iv,ultimaH:uh,ultimaData:'2026-10-01'});
const seed={'config/mecanicos':{lista:[]},
 'equipamentos/CB-25':{codigo:'CB-25',tipo:'Caminhao basculante',status:'ativo',intervaloPrev:250,horimetro:1000,horimetroData:'2026-12-01',alocacao:'DM1',area:'Mina',
  itens:[it('a','Filtro do oleo',250,900),it('b','Filtro do combustivel | Diesel muito longo para conferir a linha',250,780),it('c','Filtro de ar primario',250,700),it('d','Filtro hidraulico',  'aval',600)]},
 'trocas/t1':{equipId:'CB-25',tipo:'preventiva',data:'2026-10-01',horimetro:900,itens:[],pecasUsadas:[]}};
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,v,ok)=>{if(ok===undefined)ok=!!v;ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(62),typeof v==='string'?v:JSON.stringify(v))};
const OUT=process.env.SHOTS||'/tmp/i63r';fs.mkdirSync(OUT,{recursive:true});
const EUS={admin:{uid:'adm',papel:'admin',nome:'Mario'},editor:{uid:'ed',papel:'editor',nome:'Gabriel'},consulta:{uid:'co',papel:'consulta',nome:'Visita'}};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const abrir=async(wd,eu)=>{const ctx=await b.newContext({viewport:{width:wd,height:800},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(eu)}));await p.goto('http://app.test/');await p.waitForTimeout(1500);return {ctx,p}};
const cnt=(p,sel)=>p.evaluate(s=>document.querySelectorAll('#sheet '+s).length,sel);
const rpPids=p=>p.evaluate(()=>[...document.querySelectorAll('#sheet [data-rp]')].map(x=>x.dataset.rp.split('|')[1]).sort().join());
for(const wd of [390,360]){
 const {ctx,p}=await abrir(wd,EUS.admin);const W=ms=>p.waitForTimeout(ms||350);
 const sts=await p.evaluate(()=>{const T=__T(),e=T.eqById('CB-25');return e.itens.map(i=>i.pid+':'+T.itemStatus(e,i).cls).join()});
 R(wd+' dados: a verde, b laranja, c vermelho, d sob avaliacao',sts,sts==='a:ok,b:warn,c:bad,d:mut');
 // 1) ficha so mostra
 await p.evaluate(()=>__T().openEq('CB-25'));await W(500);
 R(wd+' ficha: sem Reprogramar e sem Intervalo',{rp:await cnt(p,'[data-rp]'),iv:await cnt(p,'[data-ivd]')},(await cnt(p,'[data-rp]'))===0&&(await cnt(p,'[data-ivd]'))===0);
 await p.evaluate(()=>{document.querySelector('#sheet [data-lx]').click();document.querySelector('#sheet [data-ia]').click()});await W(200);
 if(wd===390)await p.screenshot({path:OUT+'/ficha_'+wd+'.png'});
 // 2) Painel: laranja e vermelho
 await p.evaluate(()=>__T().openPend('CB-25'));await W(500);
 let r=await rpPids(p);R(wd+' Painel: Reprogramar no laranja (b) e no vermelho (c)',r,r==='b,c');
 R(wd+' Painel: Intervalo continua',await cnt(p,'[data-ivd]'),(await cnt(p,'[data-ivd]'))>=2);
 await p.evaluate(()=>document.querySelector('#sheet [data-rp$="|b"]').closest('.ia').querySelector('[data-ia]').click());await W(200);
 if(wd===390)await p.screenshot({path:OUT+'/painel_'+wd+'.png'});
 await p.evaluate(()=>document.querySelector('#sheet [data-rp$="|b"]').click());await W(400);
 const t=await p.evaluate(()=>({t:document.querySelector('#sheet .sh-head')?.innerText||'',x:document.querySelector('#sheet')?.innerText.includes('Proxima')}));
 R(wd+' Painel: laranja abre o Reprogramar (Proxima)',t.t.replace(/\s+/g,' ').slice(0,60),/Reprogramar/.test(t.t)&&t.x);
 // 3) cronograma igual (so vermelho)
 await p.evaluate(()=>__T().openPend('CB-25',true));await W(500);r=await rpPids(p);R(wd+' Cronograma igual: Reprogramar so no vermelho',r,r==='c');
 // 4) Editar equipamento
 await p.evaluate(()=>__T().formEq('CB-25'));await W(600);
 const rows=await p.evaluate(()=>[...document.querySelectorAll('#sheet .pe2')].map(r=>r.querySelector('[data-pn]').textContent.slice(0,14)+':'+(!!r.querySelector('[data-perp]'))).join());
 R(wd+' Editar: Reprogramar em verde, laranja e vermelho; nao em sob avaliacao',rows,rows==='Filtro de ar p:true,Filtro do comb:true,Filtro do oleo:true,Filtro hidraul:false');
 // abrir a linha do laranja e conferir enquadramento
 await p.evaluate(()=>{const r=[...document.querySelectorAll('#sheet .pe2')].find(x=>/combustivel/.test(x.textContent));r.querySelector('[data-trh]').click();r.scrollIntoView({block:'center'})});await W(250);
 const lay=()=>p.evaluate(()=>{const r=[...document.querySelectorAll('#sheet .pe2')].find(x=>/combustivel/.test(x.textContent)),w=r.querySelector('.pe-ivr'),bt=w.querySelector('[data-perp]'),se=w.querySelector('select'),bw=w.getBoundingClientRect(),bb=bt.getBoundingClientRect(),sb=se.getBoundingClientRect(),body=document.querySelector('#sheet .sh-body');
   return {mesmaLinha:Math.abs((bb.top+bb.bottom)/2-(sb.top+sb.bottom)/2)<3,dentro:bb.right<=bw.right+0.5&&sb.left>=bw.left-0.5,umaLinha:bt.scrollWidth<=bt.clientWidth+1&&bb.height<46,sel:Math.round(sb.width),semLateral:body.scrollWidth<=body.clientWidth+1}});
 let L=await lay();R(wd+' Editar: Reprogramar ao lado do Intervalo, uma linha, sem cortar',L,L.mesmaLinha&&L.dentro&&L.umaLinha&&L.semLateral&&L.sel>=120);
 const y0=await p.evaluate(()=>[...document.querySelectorAll('#sheet .pe2')].find(x=>/combustivel/.test(x.textContent)).querySelector('[data-perp]').getBoundingClientRect().top);
 await p.evaluate(()=>[...document.querySelectorAll('#sheet .pe2')].find(x=>/combustivel/.test(x.textContent)).querySelector('[data-perp]').click());await W(250);
 const op=await p.evaluate(()=>{const r=[...document.querySelectorAll('#sheet .pe2')].find(x=>/combustivel/.test(x.textContent)),bx=r.querySelector('.pe-rp'),body=document.querySelector('#sheet .sh-body');return {aberto:!bx.hidden,txt:bx.querySelector('.pe-rpi').innerText,y:r.querySelector('[data-perp]').getBoundingClientRect().top,lat:body.scrollWidth<=body.clientWidth+1,mot:bx.querySelectorAll('[data-rpm]').length}});
 R(wd+' Editar: abre os campos logo abaixo, sem pular',op,op.aberto&&/Proxima 1.030 h/.test(op.txt)&&op.mot===4&&op.lat&&Math.abs(op.y-y0)<2);
 if(wd===390||wd===360)await p.screenshot({path:OUT+'/editar_'+wd+'.png'});
 await p.evaluate(()=>document.querySelector('#sheet .pe-rp:not([hidden])').scrollIntoView({block:'center'}));await W(200);await p.screenshot({path:OUT+'/editar_caixa_'+wd+'.png'});
 // validacao: sem valor / menor que horimetro / sem motivo
 const salvar=()=>p.evaluate(()=>document.querySelector('#sheet [form="fe"]').click());
 const toastTx=()=>p.evaluate(()=>(document.querySelector('.toast')||{}).innerText||'');
 await salvar();await W(300);R(wd+' Salvar sem nova proxima: avisa e nao grava',await toastTx(),/maior que 1.000/.test(await toastTx()));
 await p.evaluate(()=>{const i=document.querySelector('#sheet .pe-rp:not([hidden]) [data-perv]');i.value='1200'});await salvar();await W(300);
 R(wd+' Salvar sem motivo: avisa',await toastTx(),/motivo/.test(await toastTx()));
 let db=await p.evaluate(()=>({b:window.__db.__store?null:null,eq:__T().eqById('CB-25').itens.find(i=>i.pid==='b').proxH??'',n:__T().S.trocas.filter(t=>t.tipo==='reprog').length}));
 R(wd+' nada gravado antes de salvar certo',db,!db.eq&&db.n===0);
 await p.evaluate(()=>{const bx=document.querySelector('#sheet .pe-rp:not([hidden])');bx.querySelector('[data-rpm][data-v="Avaliado em bom estado"]').click();bx.querySelector('[data-perr]').value='Douglas'});
 // Voltar sem salvar nao grava
 if(wd===390){await p.evaluate(()=>document.querySelector('#sheet .sh-back, #sheet [data-back]')?.click());await W(400);
   db=await p.evaluate(()=>({eq:__T().eqById('CB-25').itens.find(i=>i.pid==='b').proxH??'',n:__T().S.trocas.filter(t=>t.tipo==='reprog').length}));
   R(wd+' Voltar sem salvar: nada gravado',db,!db.eq&&db.n===0);
   await p.evaluate(()=>__T().formEq('CB-25'));await W(600);
   await p.evaluate(()=>{const r=[...document.querySelectorAll('#sheet .pe2')].find(x=>/combustivel/.test(x.textContent));r.querySelector('[data-trh]').click();r.querySelector('[data-perp]').click();const bx=r.querySelector('.pe-rp');bx.querySelector('[data-perv]').value='1200';bx.querySelector('[data-rpm][data-v="Avaliado em bom estado"]').click();bx.querySelector('[data-perr]').value='Douglas'});await W(150)}
 // fechar e abrir de novo a caixa: nao reprograma
 await p.evaluate(()=>{const r=[...document.querySelectorAll('#sheet .pe2')].find(x=>/oleo/.test(x.textContent));r.querySelector('[data-trh]').click();const b=r.querySelector('[data-perp]');b.click();b.click()});
 await salvar();await W(700);
 db=await p.evaluate(()=>{const T=__T(),e=T.eqById('CB-25'),i=e.itens.find(i=>i.pid==='b'),a=e.itens.find(i=>i.pid==='a'),rs=T.S.trocas.filter(t=>t.tipo==='reprog');
   return {prox:i.proxH,rep:i.reprog,st:T.itemStatus(e,i),aRep:a.reprog||'',n:rs.length,r:rs[0]&&{resp:rs[0].resp,de:rs[0].itens[0].de,para:rs[0].itens[0].para,mot:rs[0].itens[0].motivo,proxAnt:rs[0].itens[0].proxAnt}}});
 R(wd+' Salvar: grava a nova proxima no item laranja',{prox:db.prox,st:db.st.cls+' '+db.st.prox},db.prox===1200&&db.rep&&db.rep.de===1030&&db.st.prox===1200&&db.st.cls==='ok');
 R(wd+' Salvar: registro de reprogramacao no historico',db.r,db.n===1&&db.r.resp==='Douglas'&&db.r.de===1030&&db.r.para===1200&&db.r.mot==='Avaliado em bom estado');
 R(wd+' caixa fechada nao reprograma (verde)',db.aRep,!db.aRep);
 // voltar o dado para a proxima largura
 await ctx.close()}
// papeis
for(const k of ['editor','consulta']){const {ctx,p}=await abrir(390,EUS[k]);
 await p.evaluate(()=>__T().openPend('CB-25'));await p.waitForTimeout(500);const r=await rpPids(p);
 R(k+': Painel '+(k==='editor'?'com':'sem')+' Reprogramar',r,k==='editor'?r==='b,c':r==='');
 await p.evaluate(()=>__T().formEq('CB-25'));await p.waitForTimeout(500);const n=await cnt(p,'[data-perp]');
 R(k+': Editar equipamento '+(k==='editor'?'com':'sem')+' Reprogramar',n,k==='editor'?n===3:n===0);
 await ctx.close()}
// Registrar preventiva sem Reprogramar
{const {ctx,p}=await abrir(390,EUS.admin);await p.evaluate(()=>__T().formRegistrar('CB-25'));await p.waitForTimeout(600);
 const n=await p.evaluate(()=>document.querySelectorAll('#sheet [data-perp],#sheet [data-rp]').length);R('Registrar preventiva: sem Reprogramar',n,n===0);await ctx.close()}
R('sem erros',errs,!errs.length);console.log(`\n${nok} ok, ${nfa} falha(s)`);await b.close()})();
