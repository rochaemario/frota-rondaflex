// Item 125: Ficha tecnica no lugar de Baterias; Baterias dentro do Extras. Uso: node item125.js [frota.html] [largura]   (PAPEL=admin|editor|consulta)
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
html=html.replace('const OS_ON=true;','window.__T=()=>({S,NAV,render,goHome});const OS_ON=true;');
const PAP=process.env.PAPEL||'admin';
const seed={'config/categorias':{},'equipamentos/CB-01':{codigo:'CB-01',tipo:'Caminhao basculante',marca:'M',modelo:'X',status:'ativo',horimetro:100,itens:[],alocacao:'DM1',area:'Mina',frente:'Geral'}};
const page=`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__PWA=true;window.__db=__mkdb(${JSON.stringify(seed)});
window.__up=0;window.__remoteUrl=id=>'http://fotos.test/'+id;window.__assetPronto=async()=>{};
window.claude={use:async n=>n==="db"?window.__db:n==="assets"?{upload:async()=>({id:'f'+(++window.__up)}),delete:async()=>{}}:null};window.__frotaEu={uid:'u1',papel:'${PAP}',nome:'Mario'}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,v,exp)=>{const ok=exp===undefined?v===true:JSON.stringify(v)===JSON.stringify(exp);ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(60),ok?'':JSON.stringify(v)+'  esperado '+JSON.stringify(exp))};
const OUT='/tmp/t125';fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const ctx=await b.newContext({viewport:{width:WD,height:844},deviceScaleFactor:2,hasTouch:true,timezoneId:'America/Manaus',locale:'pt-BR'});
await ctx.route('**/*',r=>{const u=r.request().url();return u.startsWith('http://app.test')?r.fulfill({contentType:'text/html',body:page}):u.startsWith('https://lens.google.com')?r.fulfill({contentType:'text/html',body:'lens'}):r.abort()});
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://app.test/');await p.waitForTimeout(1500);
const W=t=>p.waitForTimeout(t||250),E=(f,a)=>p.evaluate(f,a),foto=n=>p.screenshot({path:`${OUT}/${n}-${PAP}-${WD}.png`});
const cards=()=>E(()=>[...document.querySelectorAll('#app [data-acc] h2')].map(x=>x.textContent));
const tit=()=>E(()=>document.querySelector('.subbar h2').textContent.trim());
const bts=()=>E(()=>[...document.querySelectorAll('#app [data-fr] h2')].map(x=>x.textContent));
const fora=()=>E(()=>[...document.querySelectorAll('#app *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)}).length);
R('Tela principal: Ficha tecnica no lugar de Baterias',await cards(),['Frota','Estoque','Ficha tecnica','Extras']);
R('Ficha tecnica com o mesmo tamanho dos outros cartoes',await E(()=>{const h=s=>Math.round(document.querySelector(s).getBoundingClientRect().height);return h('[data-acc="ftec"]')===h('[data-acc="estoque"]')}));await foto('home');
await p.click('[data-acc="ftec"]');await W();/* item 131: a lista da frota entrou no lugar do "Em construcao"; sem + */
R('Ficha tecnica: titulo e lista',[await tit(),await E(()=>document.querySelectorAll('.ft-c').length)],['Ficha tecnica',1]);R('Sem + na Ficha tecnica',await E(()=>document.querySelector('#fab').hidden));R('Nada fora',await fora(),0);await foto('ftec');
await p.click('[data-a="up"]');await W();R('Voltar volta ao inicio',await cards(),['Frota','Estoque','Ficha tecnica','Extras']);
await p.click('[data-acc="extras"]');await W();R('Extras: Baterias e Identificar',await bts(),['Baterias','Identificar']);await foto('extras');
R('Botoes iguais aos da Frota',await E(()=>{const a=[...document.querySelectorAll('#app [data-fr]')].map(e=>Math.round(e.getBoundingClientRect().height));return a[0]===a[1]&&!!document.querySelector('[data-fr="bat"] .ic svg')}));
await p.click('[data-fr="bat"]');await W();R('Baterias abre a lista de sempre',[await tit(),await E(()=>[...document.querySelectorAll('[data-btt]')].length),await E(()=>document.querySelector('#fab').hidden)],['Extras › Baterias',3,true]);
if(PAP!=='consulta'){R('Circulos do topo',await E(()=>[...document.querySelectorAll('.sb-rel-t')].map(x=>x.textContent)),['Etiquetas','Dashboard','Nova'])}
await p.click('[data-a="bat-dash"]');await W();R('Dashboard',await tit(),'Baterias › Dashboard');await p.click('[data-a="up"]');await W();R('Voltar do Dashboard volta a lista',await tit(),'Extras › Baterias');
await p.click('[data-a="up"]');await W();R('Voltar da lista volta ao Extras',await tit(),'Extras');
await p.click('[data-fr="bat"]');await W();R('Abrir de novo comeca na lista',await E(()=>__T().S.batV),'');await foto('bat');R('Nada fora (baterias)',await fora(),0);
await p.reload();await p.waitForTimeout(1500);R('Reabrir o app volta na mesma tela',await tit(),'Extras › Baterias');
R('Sem erros de JavaScript',errs,[]);console.log(`\n${nok} ok, ${nfa} falha(s)`);await b.close();process.exit(nfa?1:0)})().catch(e=>{console.error(e);process.exit(1)});
