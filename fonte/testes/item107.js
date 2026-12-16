// Item 107: nome do oleo pelo compartimento (cronograma, Painel, ficha e Registrar). Caso real MT-01.
// Uso: node item107.js [frota.html] [largura]
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
html=html.replace('const OS_ON=true;','window.__T=()=>({S,eqById,formEq,formTroca,formConc,openEq,openPend,NAV,itNome,plNome,plTx,stById,CMP_L,formReprog});const OS_ON=true;');
const O=(pid,est,comp,qtd,ult,iv)=>({pid,desc:'x',tipo:'oleo',espec:'',estoqueId:est,qtd,un:'L',ivSel:iv,ultimaH:ult,ultimaData:'2026-06-01',proxH:'',...(comp?{comp}:{})});
const F=(pid,est,comp,ult)=>({pid,desc:'x',tipo:'filtro',espec:'',estoqueId:est,qtd:1,un:'un',ivSel:400,ultimaH:ult,ultimaData:'2026-06-01',proxH:'',...(comp?{comp}:{})});
const PL=[O('m','u','Motor',15,1000,400),O('t','w','Transmissao',12,1010,400),O('ed','w','Eixo dianteiro',16,1020,400),O('et','w','Eixo traseiro',18,1030,400),O('cb','w','Cubos',6,1040,400),O('h','hd','Hidraulico',90,1050,400),O('rg','w','Redutor de giro',3,1060,400),O('sc','hd','',5,1070,400),
 F('f1','ft','Transmissao',1080),F('f2','fl','Motor',1090),{...F('l1','el','Arrefecimento',1095),tipo:'Fluido',un:'L',qtd:20}];
const OLD=Date.parse('2026-12-14T12:00:00Z');
const st=(desc,ref,alm,marca,tipo,cat,un)=>({desc,ref,codigo:'',alm,marca,qtd:300,un,tipo,cat});
const seed={'config/mecanicos':{lista:[]},'config/equivalencias':{pares:[]},
 'estoque/u':st('OLEO URSA PREMIUM TDX 15W-40','15W-40','LUB-0010','Texaco','oleo','LUB','L'),'estoque/w':st('OLEO 10W30','10W30','LUB-0011','Mobil','oleo','LUB','L'),
 'estoque/hd':st('OLEO HIDRAULICO RANDO HD PREMIUM LONGA DURACAO 68','ISO 68','LUB-0012','Texaco','oleo','LUB','L'),'estoque/m2':st('OLEO MOBIL DELVAC 15W-40','15W-40','LUB-0006','Mobil','oleo','LUB','L'),
 'estoque/ft':st('FILTRO DE TRANSMISSAO','581/18076','FIL-0081','JCB','filtro','FIL','un'),'estoque/fl':st('FILTRO LUBRIFICANTE','320/04133','FIL-0082','JCB','filtro','FIL','un'),
 'estoque/el':st('LIQUIDO DE ARREFECIMENTO','ELC','LUB-0003','CAT','Fluido','LUB','L'),
 'equipamentos/MT-01':{codigo:'MT-01',tipo:'Manipulador telescopico',marca:'JCB',modelo:'540',status:'ativo',intervaloPrev:400,horimetro:1500,horimetroData:'2026-12-10',itens:PL},
 'os/o274':{num:274,o:{tipo:'prev',eq:'MT-01',hor:'1500',por:'adm',porNome:'Mario',ts:OLD,data:'2026-12-14',fotos:[],resp:[],vinc:'',estado:'operando',concl:true,aconteceu:'Preventiva',feito:'Troca',pecas:[{pk:'1',k:'est',id:'u',nome:'OLEO URSA PREMIUM TDX 15W-40',cod:'LUB-0010',qtd:15,un:'L'},{pk:'2',k:'est',id:'w',nome:'OLEO 10W30',cod:'LUB-0011',qtd:52,un:'L'}]}}};
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(60),ok?'':JSON.stringify(v))};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const abre=async eu=>{const ctx=await b.newContext({viewport:{width:WD,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(eu)}));await p.goto('http://app.test/');await p.waitForTimeout(1600);return p};
const p=await abre({uid:'adm',papel:'admin',nome:'Mario'});const W=ms=>p.waitForTimeout(ms||500);
const shot=n=>p.screenshot({path:`/tmp/t107-${n}-${WD}.png`});
const fit=async nm=>{const f=await p.evaluate(()=>{const b=document.querySelector('#sheet .sh-body')||document.body;return b.scrollWidth<=b.clientWidth+1});R('Nada sai da tela: '+nm,f,f);
 const c=await p.evaluate(()=>[...document.querySelectorAll('.pl2')].filter(x=>x.offsetParent).filter(x=>{const r=x.querySelector('.pl2-r');return (r&&r.scrollWidth>r.clientWidth+1)||x.getBoundingClientRect().right>innerWidth}).map(x=>x.innerText));R('Viscosidade inteira: '+nm,c,!c.length)};
const ESP=[['Oleo do motor','URSA PREMIUM TDX · 15W-40'],['Oleo da transmissao','Mobil · 10W30'],['Oleo do eixo dianteiro','Mobil · 10W30'],['Oleo do eixo traseiro','Mobil · 10W30'],['Oleo dos cubos','Mobil · 10W30'],['Oleo hidraulico',null],['Oleo · Redutor de giro','Mobil · 10W30']];
const confere=(nm,L)=>{ESP.forEach(([a,c])=>R(`${nm}: ${a}`,L,L.some(x=>x[0]===a&&(c==null?/ISO 68$/.test(x[1]):x[1]===c))));R(nm+': sem codigo LUB nos oleos',L,!L.some(x=>/^Oleo/.test(x[0])&&/LUB-/.test(x[1])));
 R(nm+': oleo sem compartimento como hoje',L,L.some(x=>/^OLEO HIDRAULICO RANDO/.test(x[0])));R(nm+': filtro de transmissao sem repetir',L,L.some(x=>x[0]==='FILTRO DE TRANSMISSAO'));R(nm+': filtro lubrificante mantem Motor',L,L.some(x=>x[0]==='FILTRO LUBRIFICANTE · Motor'));R(nm+': liquido como hoje',L,L.some(x=>x[0]==='LIQUIDO DE ARREFECIMENTO · Arrefecimento'))};
const tx=(row,a,c)=>p.evaluate(([row,a,c])=>[...document.querySelectorAll(row)].map(r=>[(r.querySelector(a)||{}).textContent||'',((r.querySelector(c)||{}).textContent||'').trim()]),[row,a,c]);
R('Cubos na lista',0,await p.evaluate(()=>__T().CMP_L.join()==='Arrefecimento,Cabine,Cubos,Eixo dianteiro,Eixo traseiro,Hidraulico,Motor,Transmissao'));
/* Painel */
confere('Painel',await tx('.pn-esl .es-r','.es-n','.es-c'));
await p.evaluate(()=>document.querySelector('[data-pnx]').click());await W();await shot('painel');await fit('Painel');
/* pendencias e cronograma */
for(const [nm,all] of [['Pendencias',0],['Cronograma',1]]){await p.evaluate(a=>{__T().NAV.length=0;__T().openPend('MT-01',!!a)},all);await W();confere(nm,await tx('#sheet .ilist .ia','.ia-t','.es-c'));
 const ab=await p.evaluate(()=>{const r=[...document.querySelectorAll('#sheet .ilist .ia')].find(x=>x.querySelector('.ia-t').textContent==='Oleo do motor');r.querySelector('[data-ia]').click();return r.querySelector('.ia-b').innerText});R(nm+': codigo ao tocar',ab,/LUB-0010 · 15 L/.test(ab));await shot(nm);await fit(nm)}
/* ficha */
await p.evaluate(()=>{__T().NAV.length=0;__T().openEq('MT-01')});await W();confere('Ficha Situacao',await tx('#sheet .sit-l .es-r','.es-n','.es-c'));
await p.evaluate(()=>[...document.querySelectorAll('#sheet [data-lx]')].find(x=>/Oleos e filtros/.test(x.innerText)).click());await W(200);confere('Ficha Oleos e filtros',await tx('#sheet .ilist .ia','.ia-t','.es-c'));
await shot('ficha');await fit('Ficha');
/* registrar manual */
await p.evaluate(()=>{__T().NAV.length=0;__T().formTroca('MT-01')});await W(700);
let L=await tx('#t-plan .kt-r','b','small');R('Registrar: lista do plano',L,L.some(x=>x[0]==='Oleo do motor'&&x[1]==='URSA PREMIUM TDX · 15W-40 · 15 L')&&!L.some(x=>/LUB-/.test(x.join())));await shot('reg0');
for(const q of ['m','ed']){await p.evaluate(q=>document.querySelector(`#t-plan [data-tp="${q}"]`).click(),q);await W(200)}
const lin=q=>p.evaluate(q=>{const r=document.querySelector(`#t-items [data-row="${q}"]`),v=r.querySelector('[data-cdv]');return [r.querySelector('[data-trn]').textContent,r.querySelector('[data-trl]').textContent,v.hidden?'':v.textContent,r.querySelector('[data-trc]').textContent]},q);
R('Registrar: linha do motor',await lin('m'),(await lin('m')).join('|')==='Oleo do motor|URSA PREMIUM TDX · 15W-40||LUB-0010');
R('Registrar: linha do eixo',await lin('ed'),(await lin('ed')).join('|')==='Oleo do eixo dianteiro|Mobil · 10W30||LUB-0011');
await p.evaluate(()=>document.querySelector('#t-items [data-row="m"] [data-trh]').click());await W(200);await p.evaluate(()=>document.querySelector('#t-items').scrollIntoView());await shot('reg1');await fit('Registrar');
await p.fill('#t-items [data-cd="m"]','XPTO1');R('Registrar: codigo digitado a mao aparece',await lin('m'),(await lin('m'))[2]==='XPTO1');await p.fill('#t-items [data-cd="m"]','');
/* grava: dados iguais (nome do produto, nao o compartimento) */
await p.evaluate(()=>{for(const i of ['t','et','cb','h','rg','sc','f1','f2','l1']){const b=document.querySelector(`#t-plan [data-tp="${i}"]`);b&&b.click()}});await W(300);
await p.evaluate(()=>document.querySelector('#ft').requestSubmit());await W(1200);
const tr=await p.evaluate(()=>Object.entries(__store).filter(([k])=>k.startsWith('trocas/')).map(x=>x[1]));R('Gravado com o nome do produto e o compartimento',tr,tr.length===1&&tr[0].itens.length===11&&!tr[0].itens.some(i=>/^Oleo/.test(i.desc))&&tr[0].itens.find(i=>i.pid==='m').comp==='Motor');
/* registrar vindo da OS */
const p2=p;await p.evaluate(()=>{for(const k of Object.keys(__store))if(k.startsWith('trocas/'))delete __store[k]});await p.evaluate(async pl=>{await __db.doc('equipamentos/MT-01').update({itens:pl})},PL);await W();
await p.evaluate(()=>{__T().NAV.length=0;__T().formConc('o274')});await W(700);
L=await tx('#c74-l .c74-r','b','.es-c');R('OS: peca ligada = Oleo do motor + produto',L,L.some(x=>x[0]==='Oleo do motor'&&x[1]==='URSA PREMIUM TDX · 15W-40'));
R('OS: peca sem ligacao segue com o nome do estoque',L,L.some(x=>/^OLEO/.test(x[0])&&/LUB-0011/.test(x[1])));
R('OS: pendentes do plano pelo compartimento',L,['Oleo dos cubos','Oleo do eixo traseiro','Oleo hidraulico'].every(n=>L.some(x=>x[0]===n&&!/LUB-/.test(x[1]))));
const ab=await p.evaluate(()=>{[...document.querySelectorAll('#c74-l [data-c74]')].find(x=>x.querySelector('b').textContent==='Oleo dos cubos').click();return (document.querySelector('.c74-cod')||{}).textContent});R('OS: codigo ao tocar',ab,ab==='LUB-0011');
await p.evaluate(()=>document.querySelector('#c74-l').scrollIntoView());await shot('os');await fit('Registrar da OS');
R('itNome (OS, estoque, compras, relatorios) nao mudou',0,await p.evaluate(()=>__T().itNome(__T().eqById('MT-01').itens[0])==='OLEO URSA PREMIUM TDX 15W-40 · Motor'));
/* mecanico: nada muda */
const pm=await abre({uid:'m1',papel:'mecanico',nome:'Teste'});const mm=await pm.evaluate(()=>[...document.querySelectorAll('body')].length&&__T().plNome({desc:'OLEO 10W30',tipo:'oleo',comp:'Motor'}));R('Mini app: nome como antes',mm,mm==='OLEO 10W30 · Motor');
R('Sem erros na pagina',errs,!errs.length);console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})();
