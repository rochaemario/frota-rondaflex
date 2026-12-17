// Item 111 (3): digital nao e pedida de novo se o app foi fechado com formulario aberto ha menos de 5 min. Usa pwa/dist (rodar build antes).
const {chromium}=require('playwright');const fs=require('fs');
const D='/home/claude/pwa/dist/';const mock=fs.readFileSync('sbmock.js','utf8');
const seed={'equipamentos/MT-01':{codigo:'MT-01',tipo:'Motoniveladora',status:'ativo',horimetro:10,itens:[]},'estoque/FIL':{cat:'FIL',ref:'P1',alm:'FIL-0010',desc:'Filtro',marca:'X',tipo:'filtro',un:'un',minimo:0,qtd:5},'trocas/t1':{equipId:'MT-01',tipo:'preventiva',data:'2026-12-01',horimetro:5,itens:[]},'config/listas':{}};
let nok=0,nfa=0;const R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(66),JSON.stringify(v))};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const errs=[];
const monta=async()=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));const cdp=await ctx.newCDPSession(p);await cdp.send('WebAuthn.enable');
 const {authenticatorId}=await cdp.send('WebAuthn.addVirtualAuthenticator',{options:{protocol:'ctap2',transport:'internal',hasResidentKey:true,hasUserVerification:true,isUserVerified:true,automaticPresenceSimulation:true}});p.cdp=cdp;p.aid=authenticatorId;
 await p.addInitScript(([s])=>{window.__SEED=s;if(!localStorage.getItem('frota.email'))localStorage.setItem('frota.email','mario@x.com');window.__PAPEL='admin';const off=localStorage.getItem('T_OFF');window.__ON=!off;Object.defineProperty(Navigator.prototype,'onLine',{get:()=>window.__ON,configurable:true});if(off)window.__FAIL=true;if(localStorage.getItem('T_L'))window.__LOGGED=1},[seed]);
 await p.route('**/*',r=>{const u=new URL(r.request().url());if(/supabase/.test(u.pathname)&&/\.js$/.test(u.pathname))return r.fulfill({contentType:'text/javascript',body:mock});
  if(u.hostname==='localhost'){const fp=D+(u.pathname.replace(/^\//,'')||'index.html');if(fs.existsSync(fp))return r.fulfill({body:fp.endsWith('index.html')?fs.readFileSync(fp,'utf8').replace('const OS_ON=true;','window.__FS=(...a)=>formStock(...a);const OS_ON=true;'):fs.readFileSync(fp),contentType:fp.endsWith('.html')?'text/html; charset=utf-8':fp.endsWith('.js')?'text/javascript':fp.endsWith('.png')?'image/png':'application/json'});return r.fulfill({status:404})}return r.abort()});return p};
const est=p=>p.evaluate(()=>({trava:!!document.querySelector('.lk'),login:!!document.querySelector('#lg-m'),desc:(document.querySelector('#s-desc')||{}).value}));
let p=await monta();await p.goto('http://localhost/');await p.waitForTimeout(1500);if(!await p.$('#lg-m'))console.log('TELA',errs,(await p.evaluate(()=>[typeof supabase,typeof claude,document.body.innerText.slice(0,200)])));await p.fill('#lg-m','mario@x.com');await p.fill('#lg-p','ok');await p.click('#lg-b');await p.waitForTimeout(1800);
await p.evaluate(()=>document.getElementById('sync').click());await p.waitForTimeout(400);await p.click('#ac-dg .sw');await p.waitForTimeout(800);R('digital ligada',0,await p.evaluate(()=>!!localStorage.getItem('frota.dg')));
await p.evaluate(()=>localStorage.setItem('T_L','1'));
const uid=await p.evaluate(()=>JSON.parse(localStorage.getItem('frota.dg')).uid);const K='frota.cadRasc.'+uid;
const nega=async()=>p.cdp.send('WebAuthn.setUserVerified',{authenticatorId:p.aid,isUserVerified:false});
const re=async()=>{await nega();await p.reload();await p.waitForTimeout(2200);return est(p)};
let s=await re();R('sem rascunho: pede a digital',s,s.trava);
await p.cdp.send('WebAuthn.setUserVerified',{authenticatorId:p.aid,isUserVerified:true});await p.click('#lk-b').catch(()=>{});await p.waitForTimeout(1500);
/* abre item novo e digita pela tela */
await p.evaluate(()=>{const c=document.querySelector('.lg-x,#ac-x');c&&c.click()});await p.evaluate(()=>__FS(null,{ref:'ZZ-1'}));await p.waitForTimeout(300);await p.fill('#s-desc','Peca teste');await p.waitForTimeout(500);R('rascunho guardado',0,await p.evaluate(k=>!!localStorage.getItem(k),K));
s=await re();R('rascunho recente, com internet: abre direto no formulario',s,!s.trava&&!s.login&&s.desc==='Peca teste');
await p.evaluate(()=>localStorage.setItem('T_OFF','1'));s=await re();R('rascunho recente, sem internet: abre direto no formulario',s,!s.trava&&!s.login&&s.desc==='Peca teste');
const velho=async min=>{await p.addInitScript(([k,m])=>{const r=JSON.parse(localStorage.getItem(k)||'null');if(r){r.t=Date.now()-m*60000;localStorage.setItem(k,JSON.stringify(r))}},[K,min])};
await velho(6);s=await re();R('rascunho com mais de 5 min, sem internet: pede a digital',s,s.trava);await p.evaluate(()=>localStorage.removeItem('T_OFF'));s=await re();R('rascunho com mais de 5 min, com internet: pede a digital',s,s.trava);
/* demorar 22 s na digital nao perde o rascunho */
await p.waitForTimeout(22000);await p.cdp.send('WebAuthn.setUserVerified',{authenticatorId:p.aid,isUserVerified:true});await p.click('#lk-b');await p.waitForTimeout(2000);s=await est(p);R('demorou 22 s para desbloquear: volta no formulario',s,!s.trava&&s.desc==='Peca teste');
/* sem sessao com internet: pede e-mail e senha mesmo com rascunho recente */
const p2=await monta();await p2.addInitScript(k=>{const r=JSON.parse(localStorage.getItem(k)||'null');if(r){r.t=Date.now();localStorage.setItem(k,JSON.stringify(r))}localStorage.removeItem('T_L');Object.keys(localStorage).filter(x=>/^sb-/.test(x)).forEach(x=>localStorage.removeItem(x));window.__LOGGED=0},K);await p2.goto('http://localhost/');await p2.waitForTimeout(2200);s=await est(p2);R('sem sessao: pede e-mail e senha, nunca pula',s,s.login);
console.log('erros de pagina:',errs.length?errs:'nenhum');console.log(`${nok} ok, ${nfa} falhas`);await b.close()})();
