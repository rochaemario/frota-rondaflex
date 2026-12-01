// Item 57 (Preventivas em abas). Uso: node item57.js [frota.html] (le /home/claude/frota.html)
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');
html=html.replace('const OS_ON=true;','window.__T=()=>({S,render,planosACompletar});const OS_ON=true;');
const it=(pid,desc,iv,uh)=>({pid,desc,espec:'',qtd:1,un:'un',ivSel:iv,ultimaH:uh,ultimaData:'2026-09-01'});
const seed={'config/mecanicos':{lista:[]}};
for(let n=1;n<=40;n++){const c='CB-'+String(n).padStart(2,'0');
  seed['equipamentos/'+c]={codigo:c,tipo:'Caminhao basculante',status:'ativo',intervaloPrev:250,horimetro:3000+n*7,horimetroData:'2026-11-25',
    itens:n%4===0?[it(c+'a','Filtro de oleo','',2900)]:[it(c+'a','Filtro de oleo',250,2900+n*3)]};
  if(n<=30)seed['trocas/t'+n]={equipId:c,tipo:'preventiva',data:'2026-11-'+String(1+n%27).padStart(2,'0'),horimetro:2900+n*3,itens:[],pecasUsadas:[]}}
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,v,ok)=>{if(ok===undefined)ok=!!v;ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(58),typeof v==='string'?v:JSON.stringify(v))};
const OUT=process.env.SHOTS||'/tmp/i57';fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
for(const wd of [390,360]){
const ctx=await b.newContext({viewport:{width:wd,height:800},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page({uid:'adm',papel:'admin',nome:'Mario'})}));await p.goto('http://app.test/');await p.waitForTimeout(1600);
const W=ms=>p.waitForTimeout(ms||400);const shot=n=>p.screenshot({path:`${OUT}/${wd}_${n}.png`});
await p.evaluate(()=>{const T=__T();T.S.focus='manut';T.render()});await W(500);
const st=()=>p.evaluate(()=>{const sg=document.querySelector('.seg.pvt');return {tabs:[...sg.querySelectorAll('[data-pvt]')].map(x=>x.innerText.replace(/\s+/g,' ').trim()+(x.getAttribute('aria-pressed')==='true'?'*':'')),
  vis:[...document.querySelectorAll('[data-pvp]')].filter(x=>!x.hidden).map(x=>x.dataset.pvp),one:[...sg.querySelectorAll('[data-pvt]')].every(x=>x.scrollWidth<=x.clientWidth+1&&x.getBoundingClientRect().height<46),
  red:!!sg.querySelector('[data-pvt="si"] .pvt-n.bad'),segW:sg.scrollWidth<=sg.clientWidth+1,hx:document.documentElement.scrollWidth<=innerWidth,
  tsec:document.querySelectorAll('#app .tsec-h').length,note:document.querySelectorAll('#app .pv-note').length,rows:{c:document.querySelectorAll('[data-cron]').length,h:document.querySelectorAll('[data-hist]').length,s:document.querySelectorAll('[data-sif]').length}}});
let s=await st();
R(wd+' abas e contagens',s.tabs,JSON.stringify(s.tabs)==='["Cronograma 40*","Historico 30","A completar 10"]'||JSON.stringify(s.tabs)==='["Cronograma 40*","Historico 30","Completar 10"]');
R(wd+' abre no Cronograma (so ele visivel)',s.vis,s.vis.join()==='cron');
R(wd+' numero de A completar em vermelho',null,s.red);
R(wd+' abas numa linha so, sem rolagem lateral',null,s.one&&s.segW&&s.hx);
R(wd+' sem faixas azuis nem frases',{t:s.tsec,n:s.note},s.tsec===0&&s.note===0);
R(wd+' linhas iguais (40 cron, 30 hist, 10 completar)',s.rows,s.rows.c===40&&s.rows.h===30&&s.rows.s===10);
await shot('cron');
// rolar e trocar: abas ficam no mesmo lugar, sem render
await p.evaluate(()=>{window.__mk=document.querySelector('.seg.pvt');scrollTo(0,document.querySelector('.seg.pvt').getBoundingClientRect().top+scrollY-120)});await W(200);
const y0=await p.evaluate(()=>document.querySelector('.seg.pvt').getBoundingClientRect().top);
await p.evaluate(()=>document.querySelector('[data-pvt="si"]').click());await W(250);
const y1=await p.evaluate(()=>({y:document.querySelector('.seg.pvt').getBoundingClientRect().top,same:window.__mk===document.querySelector('.seg.pvt')}));s=await st();
R(wd+' A completar: so ela visivel',s.tabs,s.vis.join()==='si'&&/\*$/.test(s.tabs[2]));
R(wd+' trocar de aba nao pula (abas no mesmo lugar, sem redesenhar)',{y0,y1},Math.abs(y0-y1.y)<1&&y1.same);
await shot('completar');
await p.evaluate(()=>document.querySelector('[data-pvt="hist"]').click());await W(250);s=await st();
const y2=await p.evaluate(()=>document.querySelector('.seg.pvt').getBoundingClientRect().top);
R(wd+' Historico: so ele visivel, sem pular',{vis:s.vis,y2},s.vis.join()==='hist'&&Math.abs(y2-y0)<1);
await shot('historico');
// lembra enquanto o app esta aberto (sair e voltar)
await p.evaluate(()=>{const T=__T();T.S.focus='';T.render();T.S.focus='manut';T.render()});await W(300);s=await st();
R(wd+' sair e voltar: continua no Historico',s.vis,s.vis.join()==='hist');
// toques continuam
await p.evaluate(()=>document.querySelector('[data-hist]').click());await W(500);
const sh1=await p.evaluate(()=>!!document.querySelector('#sheet:not([hidden]) .sh-head, #sheet .sh-head'));R(wd+' tocar no historico abre a lista',null,sh1);
await p.evaluate(()=>document.querySelector('#scrim').click());await W(400);
// zerou com A completar aberta → volta ao Cronograma; aba some
await p.evaluate(()=>{document.querySelector('[data-pvt="si"]').click()});await W(200);
await p.evaluate(()=>{const T=__T();T.S.eqCtl.forEach(e=>(e.itens||[]).forEach(i=>{if(!i.ivSel)i.ivSel=250}));T.render()});await W(300);s=await st();
R(wd+' zerou com A completar aberta: volta ao Cronograma, aba some',s.tabs,s.vis.join()==='cron'&&s.tabs.length===2&&s.one);
await shot('sem_completar');
await ctx.close();
// abrir o app de novo: sempre no Cronograma
const ctx2=await b.newContext({viewport:{width:wd,height:800}});const p2=await ctx2.newPage();p2.on('pageerror',e=>errs.push(e.message));
await ctx2.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page({uid:'adm',papel:'admin',nome:'Mario'})}));await p2.goto('http://app.test/');await p2.waitForTimeout(1400);
await p2.evaluate(()=>{const T=__T();T.S.focus='manut';T.render();document.querySelector('[data-pvt="hist"]').click()});await p2.waitForTimeout(200);
await p2.reload();await p2.waitForTimeout(1400);await p2.evaluate(()=>{const T=__T();T.S.focus='manut';T.render()});await p2.waitForTimeout(300);
const v2=await p2.evaluate(()=>[...document.querySelectorAll('[data-pvp]')].filter(x=>!x.hidden).map(x=>x.dataset.pvp).join());
R(wd+' abrir o app de novo: Cronograma',v2,v2==='cron');
await ctx2.close()}
// texto curto quando nao cabe (simula tela estreita)
{const ctx=await b.newContext({viewport:{width:300,height:700}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page({uid:'adm',papel:'admin',nome:'Mario'})}));await p.goto('http://app.test/');await p.waitForTimeout(1400);
await p.evaluate(()=>{const T=__T();T.S.focus='manut';T.render()});await p.waitForTimeout(300);
const t=await p.evaluate(()=>[...document.querySelectorAll('.seg.pvt [data-pvt]')].map(x=>x.innerText.replace(/\s+/g,' ').trim()));
R('300 px: encurta para "Completar N" se nao couber',t,/Completar 10/.test(t[2]));await p.screenshot({path:OUT+'/300.png'});await ctx.close()}
R('sem erros',errs,!errs.length);console.log(`\n${nok} ok, ${nfa} falha(s)`);await b.close()})();
