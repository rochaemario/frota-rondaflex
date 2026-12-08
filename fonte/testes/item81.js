// Item 81: linha compacta do item (altura minima 52 px, saldo menor, linha 2 na fonte normal, marca nunca cortada, lista encostada no cartao). Mini app igual.
// Uso: node item81.js [frota.html] [largura]
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;const OUT='/tmp/t81';fs.mkdirSync(OUT,{recursive:true});
html=html.replace('const OS_ON=true;','window.__T=()=>({S,render,vPainel,esRow,go:typeof go!=="undefined"?go:null});const OS_ON=true;');
const MK=['Volvo Penta','Dayco','Fleetguard','Mann Filter','Tecfil','Wega','Donaldson','Baldwin','Caterpillar','Mahle'];
const seed={};for(let i=0;i<22;i++){const m=MK[i%MK.length];seed['estoque/I'+i]={ref:(i===0?'VOE21707133-ABCDEF-XYZ':'')+(['VOE','DAY','LF','W','PSL','WO','P','BF','1R','OC'][i%10])+(1000+i*37)+'/'+(i%3+1),alm:'FIL-'+String(100+i).padStart(4,'0'),desc:['Filtro do combustivel','Correia do alternador','Filtro do oleo do motor','Filtro de ar primario externo','Filtro separador de agua','Filtro hidraulico de retorno'][i%6],marca:m,tipo:'filtro',un:'un',minimo:5,qtd:i%4}}
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(60),JSON.stringify(v))};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const abre=async eu=>{const ctx=await b.newContext({viewport:{width:WD,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(eu)}));await p.goto('http://app.test/');await p.waitForTimeout(1600);return p};
const med=(p,sel)=>p.evaluate(s=>{const W=document.documentElement.clientWidth;const rs=[...document.querySelectorAll(s)].filter(r=>r.offsetParent);
  return rs.map(r=>{const b=r.getBoundingClientRect(),q=r.querySelector('.es-b'),sub=r.querySelector('.es-t>.e64,.es-t>.es-c'),m=r.querySelector('.e64-m');
    return {h:Math.round(b.height),qw:q?Math.round(q.getBoundingClientRect().width):0,qf:q?getComputedStyle(q.querySelector('b')).fontSize:'',mono:sub?/mono/i.test(getComputedStyle(sub).fontFamily)||getComputedStyle(sub).fontFamily===getComputedStyle(document.documentElement).getPropertyValue('--mono'):null,fs:sub?getComputedStyle(sub).fontSize:'',
      mk:m?(m.scrollWidth<=m.clientWidth+1&&getComputedStyle(m).display!=='none'):true,fora:b.right>W+1||b.left<-1,L:Math.round(b.left),Rr:Math.round(W-b.right)}})},sel);
// A) Painel › Estoque
{const p=await abre({uid:'adm',papel:'admin',nome:'Mario'});
  await p.evaluate(()=>{const T=__T();T.S.pnTab='st';T.render()});await p.waitForTimeout(600);
  const M=await med(p,'.pn-st .es-r');
  R('Painel: linhas com altura >= 52 px',M.map(x=>x.h).slice(0,4),M.length>3&&M.every(x=>x.h>=52));
  R('Painel: quadro do saldo ~40 px, numero ~15 px',[M[0]&&M[0].qw,M[0]&&M[0].qf],M.length&&M.every(x=>x.qw>=38&&x.qw<=42&&x.qf==='15px'));
  R('Painel: linha 2 na fonte normal, 12-13 px',[M[0]&&M[0].mono,M[0]&&M[0].fs],M.length&&M.every(x=>x.mono===false&&parseFloat(x.fs)>=12&&parseFloat(x.fs)<=13));
  R('Painel: marca nunca cortada',M.filter(x=>!x.mk).length,M.every(x=>x.mk));
  R('Painel: nada sai da tela',M.filter(x=>x.fora).length,M.every(x=>!x.fora));
  const bd=await p.evaluate(()=>{const r=document.querySelector('.pn-st .es-r');let el=r.parentElement,n=0,out=[];while(el&&el.id!=='sec-painel'){const cs=getComputedStyle(el);if(cs.borderTopWidth!=='0px'||cs.boxShadow!=='none'&&!/inset/.test(cs.boxShadow))out.push(el.className);if(parseFloat(cs.paddingLeft)>0||parseFloat(cs.marginLeft)>0)n+=parseFloat(cs.paddingLeft)+parseFloat(cs.marginLeft);el=el.parentElement}return {out,n}});
  const ed=await p.evaluate(()=>{const c=document.querySelector('#sec-painel').getBoundingClientRect(),l=document.querySelector('#sec-painel .pn-list').getBoundingClientRect();return [Math.round(l.left-c.left),Math.round(c.right-l.right)]});
  R('Painel: lista sem borda dupla e encostada nas bordas do cartao',[bd.out,ed],bd.out.length<=1&&ed[0]===0&&ed[1]===0);
  await p.screenshot({path:`${OUT}/painel-${WD}.png`});await p.close()}
// B) Estoque (lista) e quantos cabem
{const p=await abre({uid:'adm',papel:'admin',nome:'Mario'});
  await p.evaluate(()=>{const T=__T();const d=document.createElement('div');d.className='es-l';d.innerHTML=T.S.estoque.map(s=>T.esRow(s)).join('');document.querySelector('#app').innerHTML='';document.querySelector('#app').appendChild(d)});await p.waitForTimeout(400);
  const M=await med(p,'.es-l .es-r');const hm=M.reduce((a,x)=>a+x.h,0)/M.length;
  R('Estoque: altura media da linha (meta 10-11 itens em ~600 px)',Math.round(hm),hm<=60&&M.every(x=>x.h>=52));
  R('Estoque: marca nunca cortada e nada sai da tela',M.filter(x=>!x.mk||x.fora).length,M.every(x=>x.mk&&!x.fora));
  await p.screenshot({path:`${OUT}/estoque-${WD}.png`});await p.close()}
// C) mini app igual
{const p=await abre({uid:'m1',papel:'mecanico',nome:'Douglas'});
  await p.evaluate(()=>{const T=__T();document.body.classList.add('mec');const d=document.createElement('div');d.className='es-l';d.innerHTML=T.S.estoque.slice(0,6).map(s=>T.esRow(s)).join('');document.querySelector('#app').innerHTML='';document.querySelector('#app').appendChild(d)});await p.waitForTimeout(400);
  const M=await med(p,'.es-l .es-r');R('Mini app: linha como antes (saldo 46 px, fonte mono)',[M[0]&&M[0].qw,M[0]&&M[0].mono],M.length&&M[0].qw===46&&M[0].mono===true);await p.close()}
R('Sem erros na pagina',errs,errs.length===0);
console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})();
