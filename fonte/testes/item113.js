// Item 113: Importar plano: kits com caixa, nomes como na planilha, compartimento sem repetir. Caso EH-07 (320).
// Uso: node item113.js [frota.html] [largura]
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
html=html.replace('const OS_ON=true;','window.__T=()=>({S,iplAbrir,NAV,eqById,plNome,itNome,openPend,formEq});const OS_ON=true;');
const f=(desc,ref,alm)=>({desc,ref,codigo:'',alm,marca:'Cat',qtd:2,un:'un',tipo:'filtro',cat:'FIL'});
const it=(pid,est,desc,espec)=>({pid,desc,tipo:'filtro',espec,estoqueId:est,qtd:1,un:'un',ivSel:500,ultimaH:100,ultimaData:'2026-10-01',proxH:''});
const seed={'config/mecanicos':{lista:[]},'config/equivalencias':{pares:[]},
 'estoque/a':f('Separador agua/combustivel','523-4987','FIL-0069'),'estoque/b':f('Filtro combustivel secundario','509-5694','FIL-0019'),'estoque/c':f('Filtro ar motor externo','479-8989','FIL-0009'),'estoque/d':f('Filtro ar motor interno','479-8991','FIL-0013'),
 'estoque/e':f('Filtro do oleo | Motor','610-0035','FIL-0001'),'estoque/g':f('Filtro hidraulico','590-9787','FIL-0057'),
 'equipamentos/EH-07':{codigo:'EH-07',tipo:'Escavadeira hidraulica',marca:'Caterpillar',modelo:'320',status:'ativo',intervaloPrev:500,horimetro:900,horimetroData:'2026-12-10',itens:[it('p1','e','x','610-0035'),it('p2','b','x','509-5694')]}};
const page=`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu={uid:'adm',papel:'admin',nome:'Mario'}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(62),ok?'':JSON.stringify(v))};const J=JSON.stringify;
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];const ctx=await b.newContext({viewport:{width:WD,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await ctx.route('**/*',r=>r.request().url().startsWith('http://app.test/')?r.fulfill({contentType:'text/html',body:page}):r.abort());await p.goto('http://app.test/');await p.waitForTimeout(1600);const W=ms=>p.waitForTimeout(ms||500);
const fit=async n=>{const x=await p.evaluate(()=>{const b=document.querySelector('#sheet .sh-body');return b.scrollWidth<=b.clientWidth+1});R('Nada sai da tela: '+n,x,x)};
await p.evaluate(()=>{__T().NAV.length=0;__T().iplAbrir()});await W();const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.evaluate(()=>document.querySelector('#ipl-esc').click())]);await fc.setFiles(__dirname+'/plano-eh07.csv');await W(900);
const sub=await p.evaluate(()=>[...document.querySelectorAll('#ipl-rows [data-ir]')].map(x=>(x.querySelector('.ipl-s')||{}).innerText));
R('Conferencia: nome como na planilha, sem repetir o compartimento',sub,sub[5]==='Junta da tampa de valvulas | Motor'&&sub[0]==='Separador de agua | Combustivel · Motor'&&sub[8]==='Filtro hidraulico de retorno | Hidraulico'&&sub[7]==='Anel o-ring');await fit('conferencia');
await p.evaluate(()=>document.querySelectorAll('#ipl-rows [data-idec="t"]').forEach((x,i,l)=>document.querySelectorAll('#ipl-rows [data-idec="t"]')[i].click()));await W(200);
await p.evaluate(()=>document.querySelector('#sheet .hd-pri').click());await W(300);
/* o mais rapido possivel: le a lista no instante em que a tela aparece */
const L0=await p.evaluate(()=>new Promise(ok=>{document.querySelector('#ipl-ask [data-yes]').click();const t=setInterval(()=>{const b=document.querySelector('#ipl-kits');if(b){clearInterval(t);ok({l:[...document.querySelectorAll('.ipl-kc')].map(x=>x.innerText.replace(/\s+/g,' ').trim()),m:document.querySelectorAll('[data-ipkc]:checked').length,t:b.textContent,d:b.disabled})}},1)}));
R('Lista completa logo apos importar',L0.l,J(L0.l)===J(['KIT-EH-320-500H 5 itens','KIT-EH-320-1000H 6 itens','KIT-EH-320-2000H 8 itens','KIT-EH-320-3000H 7 itens']));
R('Todos desmarcados e botao apagado',L0,L0.m===0&&L0.t==='Criar marcados (0)'&&L0.d);
await W(600);for(const h of ['500H','1000H'])await p.evaluate(h=>document.querySelector(`[data-ipkc$="-${h}"]`).closest('label').click(),h);
R('Botao conta os marcados',0,await p.evaluate(()=>document.querySelector('#ipl-kits').textContent==='Criar marcados (2)'&&!document.querySelector('#ipl-kits').disabled));
await W(2500);await p.evaluate(()=>document.querySelector('#ipl-kits').scrollIntoView({block:'center'}));await p.screenshot({path:`/tmp/t113-${WD}.png`});await fit('kits');
await p.evaluate(()=>document.querySelector('#ipl-kits').click());await W(900);
const K=()=>p.evaluate(()=>Object.values(__store).filter(x=>x&&x.kit).map(x=>[x.codigo,x.comps.length]).sort()),SG=()=>p.evaluate(()=>[...document.querySelectorAll('[data-ipkc]')].map(x=>x.dataset.ipkc));
R('So os marcados foram criados',await K(),J(await K())===J([['KIT-EH-320-1000H',6],['KIT-EH-320-500H',5]]));
R('Os nao marcados seguem sugeridos',await SG(),J(await SG())===J(['KIT-EH-320-2000H','KIT-EH-320-3000H']));
await p.evaluate(async()=>{const k=Object.keys(__store).find(k=>__store[k]&&__store[k].codigo==='KIT-EH-320-1000H');await __db.doc(k).delete()});await W(600);await p.evaluate(()=>{__T().NAV.length=0;__T().iplAbrir()});await W(700);
R('Kit excluido volta a ser sugerido',await SG(),(await SG()).includes('KIT-EH-320-1000H'));
await p.evaluate(()=>{document.querySelector('[data-ipkc$="-1000H"]').click();document.querySelector('#ipl-kits').click()});await W(900);R('e pode ser criado de novo',await K(),(await K()).length===2);
const n=await p.evaluate(()=>{const s=Object.values(__store).find(x=>x&&x.ref==='527-1641'),i=__T().eqById('EH-07').itens.find(x=>x.espec==='527-1641');return [s.desc,i.desc,i.comp,__T().itNome(i),__T().plNome(i),s.ref]});
R('Item gravado como na planilha; compartimento gravado, nao repetido',n,J(n)===J(['Junta da tampa de valvulas | Motor','Junta da tampa de valvulas | Motor','Motor','Junta da tampa de valvulas | Motor','Junta da tampa de valvulas | Motor','527-1641']));
const o=await p.evaluate(()=>{const f=__T().itNome;return [f({desc:'CORREIA | MOTOR',comp:'Motor'}),f({desc:'Anel o-ring',comp:'Motor'}),f({desc:'Filtro do motor externo',comp:'Motor'}),f({desc:'Retentor eixo dianteiro',comp:'Eixo dianteiro'}),f({desc:'Retentor dianteiro',comp:'Eixo dianteiro'}),f({desc:'Anel'})]});
R('Regra do final do nome',o,J(o)===J(['CORREIA | MOTOR','Anel o-ring · Motor','Filtro do motor externo · Motor','Retentor eixo dianteiro','Retentor dianteiro · Eixo dianteiro','Anel']));
await p.evaluate(()=>{__T().NAV.length=0;__T().formEq('EH-07',1)});await W(800);const pl=()=>p.evaluate(()=>[...document.querySelectorAll('#sheet .pe2 [data-pn]')].map(x=>x.textContent));
let P=await pl();R('Plano (Editar equipamento) sem repetir',P,P.includes('Junta da tampa de valvulas | Motor'));
await p.evaluate(()=>{const r=[...document.querySelectorAll('#sheet .pe2')].find(x=>/Junta/.test(x.textContent)),s=r.querySelector('[data-pcs]');s.value='Cabine';s.dispatchEvent(new Event('change'))});P=await pl();R('Mudar o compartimento atualiza o nome',P,P.includes('Junta da tampa de valvulas | Motor · Cabine'));
/* desfazer */
await p.evaluate(()=>{__T().NAV.length=0;__T().iplAbrir()});await W(700);await p.evaluate(()=>document.querySelector('#ipl-dz').click());await W(300);await p.evaluate(()=>document.querySelector('#ipl-ask [data-yes]').click());await W(1200);
const z=await p.evaluate(()=>[Object.values(__store).filter(x=>x&&x.kit).length,Object.values(__store).some(x=>x&&x.ref==='527-1641'),__store['equipamentos/EH-07'].itens.length]);R('Desfazer importacao tira kits, itens novos e linhas',z,J(z)==='[0,false,2]');
R('Sem erros na pagina',errs,!errs.length);console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})();
