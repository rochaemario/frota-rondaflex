// Item 66 (Importar VisionLink). Uso: node item66.js [frota.html]. SHOTS=<pasta>
const {chromium}=require('playwright');const fs=require('fs');
const T='/home/claude/repo/fonte/testes';
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(T+'/fakedb.js','utf8');
html=html.replace('const OS_ON=true;','window.__T=()=>({S,formLeituras,vlkConf,vlkLer,vlkCsv,vlkSet,vlkGet,eqById,goBack});const OS_ON=true;');
const eq=(c,serie,h,dt,x)=>({codigo:c,tipo:'Retroescavadeira',modelo:'416F2',marca:'Cat',serie,status:'ativo',alocacao:'DM1',area:'Mina',horimetro:h,horimetroData:dt,itens:[],...(x||{})});
const seed={'config/mecanicos':{lista:[]},
 'equipamentos/RC-02':eq('RC-02','74200106',2190,'2026-11-28'),
 'equipamentos/RC-03':eq('RC-03','74200107',452.4,'2026-12-06'),
 'equipamentos/RE-07':eq('RE-07','JPA06599',3000,'2026-06-01'),
 'equipamentos/TE-01':eq('TE-01','CAT0D6K2',8000,'2026-12-01'),
 'equipamentos/TE-02':eq('TE-02','CAT0D6K3',5000,'2026-12-05'),
 'equipamentos/PC-04':eq('PC-04','KMZ1234',1200,'2026-12-10'),
 'equipamentos/MN-03':eq('MN-03','',900,'2026-11-01',{status:'inativo'}),
 'equipamentos/CB-01':eq('CB-01','9BM1',100,'2026-12-01',{tipo:'Caminhao basculante'})};
const csv=`"Nome do ativo","Número de série do ativo","Fabricante","Último Valor Conhecido do Horímetro","Última Unidade Conhecida do Horímetro","Hora do Último Relatório Conhecido do Horímetro"
"RC 02, retro","74200106","CAT","2142.49361111","h","2026-12-06T23:35:55-04:00"
"RC 03","74200107","CAT","452.0","h","2026-12-06T10:00:00-04:00"
"RE 07","JPA06599","CAT","3050.2","h","2026-06-30T08:00:00-04:00"
"TE 01","CAT0D6K2","CAT","8030.75","h","2026-12-06T18:00:00-04:00"
"TE 02","CAT0D6K3","CAT","5300","h","2026-12-06T18:00:00-04:00"
"PC 04","KMZ1234","CAT","1250","h","2026-12-06T18:00:00-04:00"
"Novo","SEMTAG01","CAT","915.3","h","2026-12-06T18:00:00-04:00"
"Odom","X1","CAT","10","km","2026-12-06T18:00:00-04:00"
"Vazio","","CAT","10","h","2026-12-06T18:00:00-04:00"`;
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,v,ok)=>{if(ok===undefined)ok=!!v;ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(60),typeof v==='string'?v:JSON.stringify(v))};
const OUT=process.env.SHOTS||'/tmp/i66';fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const abrir=async(wd,eu)=>{const ctx=await b.newContext({viewport:{width:wd,height:800},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(eu)}));await p.goto('http://app.test/');await p.waitForTimeout(1500);
  await p.evaluate(()=>{const d=new Date('2026-12-07T12:00:00');const D=Date;window.Date=class extends D{constructor(...a){super(...(a.length?a:[d.getTime()]))}static now(){return d.getTime()+(performance.now()|0)}}});return {ctx,p}};
const W=(p,ms)=>p.waitForTimeout(ms||300);
const rows=p=>p.evaluate(()=>[...document.querySelectorAll('#sheet [data-vr],#sheet [data-vti]')].map(r=>r.className.replace('vlk-r ','').replace(' ab','')+':'+r.querySelector('b').textContent));
for(const wd of [390,360]){
 const {ctx,p}=await abrir(wd,{uid:'adm',papel:'admin',nome:'Mario'});
 const L=await p.evaluate(c=>{const T=__T();return T.vlkLer(T.vlkCsv(c))},csv);
 R(wd+' leitura: 7 linhas, 2 ignoradas (km e sem serie)',{n:L.rows.length,ign:L.ign,rc:L.rows[0]},L.rows.length===7&&L.ign===2&&L.rows[0].h===2142.5&&L.rows[0].dt==='2026-12-06'&&L.rows[0].hr==='23:35');
 await p.evaluate(()=>__T().formLeituras());await W(p,500);
 const mb=await p.evaluate(()=>{const b=document.querySelector('#sheet .cbx-mb'),s=document.querySelector('#sheet .hd-pri');return {mb:!!b,antes:!!b&&b.nextElementSibling===s}});
 R(wd+' Lancar horimetros: … ao lado do Salvar',mb,mb.mb&&mb.antes);
 await p.evaluate(()=>document.querySelector('#sheet .cbx-mb').click());await W(p,200);
 let pop=await p.evaluate(()=>[...document.querySelectorAll('#sheet .cbx-pop button')].map(b=>b.innerText.replace(/\s+/g,' ')).join('|'));
 R(wd+' menu: so Importar VisionLink (unico item)',pop,pop==='Importar VisionLink');
 await p.evaluate(()=>document.querySelector('#sheet .cbx-mb').click());
 await p.evaluate(c=>{const T=__T(),r=T.vlkLer(T.vlkCsv(c));T.vlkSet({rows:r.rows,arq:'a.csv',ts:Date.now()});T.vlkConf()},csv);await W(p,500);
 let rs=await rows(p);
 R(wd+' ordem: vermelha, amarela(s), sem TAG, prontas, ja',rs.join(),rs.join()==='bad:RC-02,av:RE-07,av:TE-02,sem:Sem TAG,ok:TE-01,ja:PC-04,ja:RC-03');
 const tx=await p.evaluate(()=>document.querySelector('#sheet .sh-body').innerText);
 R(wd+' sem pilulas de resumo nem textos',tx.split('\n').slice(0,2).join(' / '),!/\d+ linhas?\b|amarelas \d|Menor que/.test(tx)&&!(await p.evaluate(()=>!!document.querySelector('#sheet .cbx-tag,#sheet .cpl-sm'))));
 const msgs=await p.evaluate(()=>[...document.querySelectorAll('#sheet .vlk-m')].map(x=>x.textContent).join('|'));
 R(wd+' amarelas: so mensagens curtas',msgs,msgs==='160 dias|+300 h em 1 dia');
 const lk=await p.evaluate(()=>{const r=document.querySelector('#sheet .vlk-r.bad');return r.innerText.replace(/\s+/g,' ')});
 R(wd+' vermelha: so os 2 links',lk,/Leitura anterior errada\?/.test(lk)&&/Trocou o relogio\?/.test(lk)&&!/Menor/.test(lk));
 const go=await p.evaluate(()=>document.querySelector('#sheet .hd-pri').title);R(wd+' Lancar 3 no topo',go,go==='Lancar 3');
 const lay=await p.evaluate(()=>{const bd=document.querySelector('#sheet .sh-body');let bad=[];document.querySelectorAll('#sheet .vlk-r').forEach(r=>{const rr=r.getBoundingClientRect();r.querySelectorAll('b,small,span,button').forEach(x=>{const q=x.getBoundingClientRect();if(q.width&&(q.right>rr.right+0.5||q.left<rr.left-0.5))bad.push(x.textContent)})});return {lat:bd.scrollWidth<=bd.clientWidth+1,bad}});
 R(wd+' enquadramento: nada sai da linha, sem rolagem lateral',lay,lay.lat&&!lay.bad.length);
 await p.screenshot({path:OUT+'/conf_'+wd+'.png',fullPage:false});
 // sem TAG: abrir e ligar
 const y0=await p.evaluate(()=>document.querySelector('#sheet .sh-body').scrollTop);
 await p.evaluate(()=>document.querySelector('#sheet .vlk-r.sem').click());await W(p);
 await p.fill('#sheet [data-vq]','mn03');await W(p);
 const hit=await p.evaluate(()=>[...document.querySelectorAll('#sheet [data-veq]')].map(b=>b.dataset.veq).join());R(wd+' Ligar: busca acha MN-03 (inativo)',hit,hit.startsWith('MN-03'));
 await p.screenshot({path:OUT+'/ligar_'+wd+'.png'});
 await p.evaluate(()=>document.querySelector('#sheet [data-veq="MN-03"]').click());await W(p,400);
 rs=await rows(p);const s=await p.evaluate(()=>__T().eqById('MN-03').serie);
 R(wd+' Ligar: grava serie e MN-03 vira pronta',{s,rs:rs.join()},s==='SEMTAG01'&&rs.includes('ok:MN-03'));
 // Leitura anterior errada
 await p.evaluate(()=>document.querySelector('#sheet .vlk-r.bad [data-vcor]').click());await W(p);
 const cf=await p.evaluate(()=>document.querySelector('#sheet .vlk-r.bad .vlk-dc').innerText.replace(/\s+/g,' '));R(wd+' correcao: confirmacao na linha',cf,/2\.190 h.*2\.142,5 h/.test(cf));
 await p.screenshot({path:OUT+'/corr_'+wd+'.png'});
 await p.evaluate(()=>document.querySelector('#sheet .vlk-r.bad [data-yes]').click());await W(p,400);
 const rc=await p.evaluate(()=>{const e=__T().eqById('RC-02');return {h:e.horimetro,dt:e.horimetroData,c:(e.hmCorr||[]).length}});rs=await rows(p);
 R(wd+' correcao: RC-02 = 2.142,5 (06/12), na ficha, linha ja lancada',{rc,rs:rs.join()},rc.h===2142.5&&rc.dt==='2026-12-06'&&rc.c===1&&rs.includes('ja:RC-02'));
 // tirar da lista
 await p.evaluate(()=>[...document.querySelectorAll('#sheet .vlk-r')].find(r=>r.querySelector('b').textContent==='TE-02').click());await W(p);
 await p.evaluate(()=>document.querySelector('#sheet .vlk-r.ab [data-vt]').click());await W(p);rs=await rows(p);
 R(wd+' Tirar da lista: TE-02 em tiradas',rs.join(),rs.includes('ti:TE-02'));
 // lancar
 await p.evaluate(()=>document.querySelector('#sheet .hd-pri').click());await W(p,700);
 const st=await p.evaluate(()=>{const T=__T(),g=id=>{const e=T.eqById(id);return e.horimetro+'@'+e.horimetroData};return {re:g('RE-07'),te1:g('TE-01'),mn:g('MN-03'),te2:g('TE-02'),pc:g('PC-04'),fica:(T.vlkGet()||{rows:[]}).rows.length,tit:document.querySelector('#sheet h2').innerText}});
 R(wd+' Lancar: RE-07, TE-01, MN-03 gravados; TE-02 e PC-04 nao',st,st.re==='3050.2@2026-06-30'&&st.te1==='8030.8@2026-12-06'&&st.mn==='915.3@2026-12-06'&&st.te2==='5000@2026-12-05'&&st.pc==='1200@2026-12-10');
 R(wd+' Lancar: volta ao Lancar horimetros; fica so a tirada',st,st.fica===1&&/Lancar horimetros/.test(st.tit));
 await p.evaluate(()=>document.querySelector('#sheet .cbx-mb').click());await W(p,200);
 pop=await p.evaluate(()=>[...document.querySelectorAll('#sheet .cbx-pop button')].map(b=>b.innerText.replace(/\s+/g,' ')).join('|'));
 R(wd+' menu: Em conferencia · 1 linha (sem Desfazer)',pop,/Em conferencia · 1 linha/.test(pop)&&!/Desfazer/.test(pop));
 await p.screenshot({path:OUT+'/menu_'+wd+'.png'});await p.evaluate(()=>document.querySelector('#sheet .cbx-mb').click());
 const tt=await p.evaluate(()=>{const x=document.querySelector('#sheet .sh-head h2'),y=document.querySelector('#sheet .tt-x');return x.scrollWidth<=x.clientWidth+1&&y.scrollWidth<=y.clientWidth+1});R(wd+' titulo Lancar horimetros inteiro',tt);
 // tela da tirada + Excluir todos
 await p.evaluate(()=>__T().vlkConf());await W(p,400);await p.evaluate(()=>document.querySelector('#sheet .cbx-mb').click());await W(p,150);
 await p.evaluate(()=>[...document.querySelectorAll('#sheet .cbx-pop button')].find(b=>/Excluir todos/.test(b.innerText)).click());await W(p,200);
 const ex=await p.evaluate(()=>!!document.querySelector('#sheet #vlk-ask [data-yes]'));await p.evaluate(()=>document.querySelector('#sheet #vlk-ask [data-yes]').click());await W(p,300);
 R(wd+' Excluir todos com confirmacao',{ex,v:await p.evaluate(()=>__T().vlkGet())},ex&&!(await p.evaluate(()=>__T().vlkGet())));
 await ctx.close()}
for(const k of ['consulta']){const {ctx,p}=await abrir(390,{uid:'c',papel:'consulta',nome:'V'});await p.evaluate(()=>__T().formLeituras());await W(p,400);
 R('consulta: sem …',await p.evaluate(()=>!document.querySelector('#sheet .cbx-mb')));await ctx.close()}
R('sem erros',errs.join('|'),!errs.length);console.log(`\n${nok} ok, ${nfa} falhas`);await b.close()})();
